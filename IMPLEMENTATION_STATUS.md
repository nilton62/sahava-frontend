# Implementation Status

## Superadmin access (08-admin/03-superadmin-access-plan.md)
- **Estado:** Impuesto y verificado (backend y frontend).
- **Backend:** migrations `0013_enforce_owner`, `0014_superadmin_only`, `0015_protect_roles_jwt` y `0016_superadmin_no_customer` aplicadas en remoto. Admin único = `perusahava@gmail.com`; su rol `customer` eliminado (verificado: `user_roles` = `["admin"]`). Anon no gestiona roles; `profiles.email` inmutable; `handle_new_user` ya no crea `customer` para el superadmin.
- **Frontend:** `src/lib/auth.ts` (isSuperAdmin/resolvePostLoginPath/highestRole/accountPath), `AuthProvider.login` devuelve `AuthUser`, `LoginPage` redirige admin→`/admin` y guarda a admin en `/login`, `AdminLayout` solo admin (staff/customer → sin permisos), `Header`/`Footer` enlaces de cuenta→`/admin` para superadmin, `AccountLayout` guard admin→`/admin`.
- **Bug corregido:** `loadUser` usaba `.limit(1)` sobre `user_roles` (orden no determinístico) y podía tomar el rol `customer` a pesar de existir `admin`. Ahora se suman todos los roles y se elige el de mayor privilegio (`highestRole`).
- **Tests:** Vitest configurado (`npm run test`), 20 unit tests en verde (auth, AdminLayout, Header, AccountLayout). Lint y build en verde.
- **BLOCKER: no hay CI ni Playwright E2E**; el flujo de login real se validó manualmente a nivel DB, no browser.

## Planes de /admin catalog CRUD — IMPLEMENTADO (backend + frontend)
- **`docs/08-admin/04-catalog-crud-plan.md`**: rediseño + CRUD completo de Productos, Categorías, Precios e Inventario. Implementado.
- **`docs/05-security/04-catalog-crud-security-plan.md`**: CRUD de catálogo = solo rol `admin`; mutaciones vía RPCs transaccionales idempotentes + `audit_logs` en cada mutación; policies estrechadas a admin. Implementado.
- **Backend** (migración `20260914020000_0017_catalog_admin.sql`, aplicada y verificada en remoto):
  - Policies admin-only (`categories/products/product_prices/product_images/inventory` con `has_role(auth.uid(),'admin')`); `stock_movements` append-only admin (select/insert, sin update/delete). Policy `*_staff_all` de catálogo eliminadas.
  - RPCs `catalog_admin_*` `security definer` con chequeo de rol (`ACCESO_DENEGADO` si no es admin): `upsert_price`, `delete_price` (soft), `adjust_inventory` (`FOR UPDATE`, `STOCK_NEGATIVO`, delta signado), `set_inventory_tracking`, `delete_product` (soft `archived`/hard `deleted`), `delete_category` (rechazo `CATEGORIA_EN_USO`), `set_product_images` (jsonb).
  - Auditoría automática: función `audit_catalog()` + triggers en categorías, productos, precios, imágenes e inventario → `audit_logs` (append-only).
  - Constraint único `product_prices_window_uniq (product_id, currency, starts_at)`.
  - Verificado remoto (script temporal, borrado): anon → `permission denied`/RLS en writes y RPCs; service_role sin JWT → `ACCESO_DENEGADO`.
- **Frontend:**
  - Data layer: `catalog.ts` (`upsertPrice`, `deletePrice`, `setProductImages` vía RPC; `deleteProduct`, `deleteCategory`, `setCategoryActive`, `create/updateProduct` con attributes+weight, `create/updateCategory` con `sortOrder`, `listAllCategories`) y `admin.ts` (`adjustInventory` signado vía RPC, `setInventoryTracking`, `listStockMovements`, `listPrices` con id/active). Se eliminó `updatePriceRecord` (bypaseaba RPC y fijaba `starts_at=now()`, chocaba con el unique index).
  - Tipos: `Category.sortOrder/active`, `PriceRecord.id/active`, nueva interface `StockMovement`; mocks actualizados.
  - Componentes `src/components/admin/`: `PageToolbar`, `AdminTable` (orden + paginación), `ConfirmDialog`, `StatsGrid`.
  - Páginas reescritas: `AdminProductosPage` (CRUD completo con imágenes, atributos, SEO, delete soft/hard con ConfirmDialog, filtros por categoría/estado), `AdminCategoriasPage` (toggle active, delete con rechazo, `sort_order`, conteo de productos), `AdminPreciosPage` (quita el hack `${editing.id}-price`, usa `PriceRecord.id` real, vigencia, activo/inactivo, alta multi-moneda sin duplicados), `AdminInventarioPage` (ajuste signado ingreso/salida, control de stock + umbral, historial `stock_movements`, filtros stock bajo/sin control).
  - Schemas validación centralizados en `src/lib/validation/catalog-admin.ts`.
- **Tests:** 44 en verde (24 nuevos: schemas de validación del CRUD + AdminTable). Lint y build en verde.
- **ADR:** rol admin en catálogo + mutaciones vía RPC con auditoría documentado en `docs/03-architecture/03-adr.md`.
- **Bug crítico corregido (migración `20260914030000_0018_fix_audit_catalog.sql`):** el trigger `audit_catalog()` de `0017` referenciaba `name`/`slug`/`sku`/`active` en tablas que no las tienen (`product_prices`, `product_images`, `inventory`) y `NEW`/`OLD` no asignado en INSERT/DELETE → abortaba toda mutación de Precios, Inventario, imágenes y delete de categorías/productos. Reescrito con `to_jsonb(new) ->> '...'` (claves ausentes → NULL) y ramas por `tg_op`. Verificado remoto (service_role transitorio, script borrado): INSERT/UPDATE/DELETE en categorías, productos, precios, inventario e imágenes en verde y `audit_logs` registra `entity_type`/`action` correctos.
- **BLOCKER: sin CI ni Playwright E2E**; el flujo del CRUD admin se validó a nivel DB y unit test, no browser.

## Flujo manual de pedidos sin pasarela — IMPLEMENTADO (backend + frontend)
- **Plan:** `docs/06-api/05-manual-order-flow-plan.md`. **ADR-011** en `docs/03-architecture/03-adr.md`.
- **Decisión:** no hay pasarela; el checkout registra una solicitud (`pending`/`payment_status='pending'`), un agente confirma por WhatsApp/llamada y el pago se registra internamente (Yape/Plin/transferencia/efectivo).
- **Backend** (migración `20260914040000_0019_manual_order_flow.sql`, aplicada y verificada en remoto):
  - `orders`: `confirmed_at`, `confirmed_by`, `contact_attempts`, `last_contact_at`, `cancellation_reason`, snapshot `contact_name/contact_email/contact_phone` y `shipping_address jsonb`; índice `(status, created_at)`.
  - `payments.method` con check (`yape`/`plin`/`transferencia`/`efectivo`/`otro`).
  - `create_order` reescrita (firma nueva): deriva `auth.uid()`, persiste contacto/entrega, **no** crea pago y calcula envío/IGV en servidor (el browser no es autoridad); firma antigua `dropped`.
  - RPCs admin: `admin_confirm_order`, `admin_register_offline_payment` (idempotente), `admin_log_contact_attempt`, `admin_cancel_order` (libera stock por trigger). Mantenimiento: `expire_stale_pending_orders` (solo service_role).
  - Verificado remoto (service_role transitorio, script borrado): columnas nuevas, `method`, `expire_stale_pending_orders` callable, y las 4 RPCs admin deniegan sin rol (`ACCESO_DENEGADO`).
- **Frontend:**
  - `CheckoutPage` a 2 pasos (datos/entrega → revisión), sin tarjeta; botón "Enviar pedido"; aviso de coordinación de pago.
  - `data/account.ts`: `CreateOrderInput` con contacto/entrega (sin `paymentMethod`, sin cálculo de totales), `createOrder` con nueva firma y funciones `confirmOrder`/`registerOfflinePayment`/`logContactAttempt`/`cancelOrder`.
  - `PedidoConfirmadoPage`: copy "pedido recibido / te contactaremos"; `AdminPedidosPage`: bandeja con pendientes primero + SLA, botones WhatsApp/llamada (registran intento), confirmar, registrar pago interno y cancelar con motivo; muestra contacto/intentos.
  - Tipos: `PaymentMethod`, `Order` con contacto/confirmación/intentos; `paymentMethodLabel` y `PAYMENT_METHOD_LABEL`.
- **Tests:** 56 en verde (12 nuevos: flujo manual en `data/account.test.ts` y `lib/status.test.ts`). Lint y build en verde.
- **BLOCKER:** SLA, métodos aceptados y contra-entrega, proveedor de email/WhatsApp; no hay scheduler para `expire_stale_pending_orders`; sin CI/E2E.

## Bug crítico checkout — RESUELTO
- **Síntoma:** al enviar el pedido, el frontend mostraba "No se pudo enviar el pedido · The returned record type does not match the expected record type".
- **Causa raíz:** la RPC `calculate_order_totals` devuelve el tipo compuesto `public.order_totals`, pero plpgsql no preserva el typmod `numeric(12,2)` en parámetros (solo en variables), así que al materializar el tipo Postgres lanzaba `42804` ("Returned type numeric does not match expected type numeric(12,2) in column 2"). `create_order` la invoca, por lo que todo el checkout fallaba. Nunca se había ejercitado el camino exitoso (faltaba E2E browser).
- **Fix** (migración `20260914070000_0022_fix_order_totals_type.sql`, aplicada): casts explícitos `::numeric(12,2)` en las 5 columnas del `RETURN row(...)`.
- **Verificación remota (usuario de prueba creado y borrado vía admin API + REST):** `calculate_order_totals` → 200 con totales correctos; `create_order` → 200 creando `SAH-000001` (subtotal 25, envío 15, IGV 4.50, total 44.50, `pending`). Datos de prueba eliminados (pedido/movimientos/usuario) y secuencia de pedidos reseteada.
- **BLOCKER:** sin E2E automatizado; verificación fue manual vía API.

## Stock display en Admin Productos — IMPLEMENTADO
- **Plan:** `docs/08-admin/05-stock-display-plan.md`.
- **Cambio:** `AdminProductosPage` ahora cruza datos de `useInventory()` (Map por `productId`) para mostrar:
  - Nueva columna **Stock** (entre Precio y Rol): cantidad disponible (`stockQuantity - reservedQuantity`) con color (verde/ámbar/rojo), badge (OK/Stock bajo/Sin stock) y ordenable. Sin tracking → "—".
  - Stat **Stock bajo** (tono `danger`) en el grid de métricas.
  - Filtro toggle **Stock bajo** en PageToolbar.
- `AdminInventarioPage` ya mostraba stock completo (disponible, reservado, físico, umbral, control) — sin cambios.
- `MANIFEST.json` actualizado (57 md). Lint y build en verde, 56 tests pasando.

## Editar stock directo — IMPLEMENTADO
- **Plan:** `docs/08-admin/06-set-stock-quantity-plan.md`.
- **Backend** (migración `20260914050000_0020_set_stock_quantity.sql`, aplicada y verificada en remoto):
  - RPC `catalog_admin_set_stock_quantity(p_product_id, p_new_quantity, p_reason)`: requiere admin, valida cantidad ≥ 0 y motivo no vacío, calcula delta internamente (`new - actual`), rechaza si baja de lo reservado, registra `stock_movement` tipo `adjustment`, retorna inventory actualizada.
  - Permisos: REVOKE public/anon, GRANT authenticated.
- **Frontend:**
  - `data/admin.ts`: nueva función `setStockQuantity(productId, newQuantity, reason)`.
  - `lib/validation/catalog-admin.ts`: schema `setStockSchema` (quantity + reason).
  - `AdminInventarioPage`: botón "Editar stock" (icono `pencil`) + modal con stock actual/reservado/disponible, campo cantidad nueva y motivo. Toast confirmación.
- `MANIFEST.json` actualizado (58 md). Lint y build en verde, 56 tests pasando.

## Registrar inventario — IMPLEMENTADO
- **Plan:** `docs/08-admin/06-set-stock-quantity-plan.md` (extendido).
- **Backend** (migración `20260914060000_0021_register_inventory.sql`, aplicada y verificada en remoto):
  - RPC `catalog_admin_register_inventory(p_product_id, p_initial_stock, p_low_stock_threshold, p_track)`: requiere admin, crea fila `inventory` si no existe, registra `stock_movement` tipo `purchase` si `initial_stock > 0`, lanza `INVENTARIO_YA_EXISTE` si ya existe.
  - Permisos: REVOKE public/anon, GRANT authenticated.
- **Frontend:**
  - `data/admin.ts`: nueva función `registerInventory(productId, initialStock, threshold, track)`.
  - `lib/validation/catalog-admin.ts`: schema `registerInventorySchema` (productId, quantity, threshold, track).
  - `AdminInventarioPage`: botón "Registrar inventario" en PageToolbar (deshabilitado si no hay productos sin inventario), modal con selector de producto (solo activos sin inventario), cantidad inicial, umbral, tracking. EmptyState actualizado.
- `MANIFEST.json` actualizado (58 md). Lint y build en verde, 56 tests pasando.

## Product image upload (Supabase Storage) — IMPLEMENTADO
- **Plan:** `docs/08-admin/07-product-image-upload-plan.md`.
- **Backend** (migración `20260914080000_0023_product_images_storage.sql`, aplicada y verificada):
  - Bucket `product-images` **público para lectura**, `file_size_limit` 5 MB, `allowed_mime_types` = jpeg/png/webp/avif.
  - Policies `storage.objects`: `select` público; `insert`/`update`/`delete` solo `authenticated` con `has_role(uid,'admin')`.
  - Verificado: `anon` upload → 403 "row-level security policy"; admin (usuario temporal) upload → OK; lectura pública → 200 `image/png`.
- **Frontend:**
  - `src/data/storage.ts` (nuevo): `validateImageFile`, `uploadProductImage` (path `<timestamp>-<uuid>-<nombre>`, devuelve URL pública), `removeProductImageByUrl`.
  - `AdminProductosPage`: botón **"Subir imágenes"** (input múltiple, validación de formato/tamaño), **preview** por fila, y se mantiene la URL manual + "Agregar por URL". Funciona en crear y editar (sube y luego `setProductImages`).
  - Íconos `upload`/`image` agregados a `Icon`.
- **Tests:** 56 en verde; lint y build en verde.
- **BLOCKER:** limpieza de archivos huérfanos (no se borra el objeto al quitar la imagen antes de guardar); sin resize/optimización.

## Botón flotante de WhatsApp — IMPLEMENTADO
- **Plan:** `docs/09-integrations/03-whatsapp-button-plan.md`.
- **Número:** `51939674723` (definido, centralizado en `src/lib/constants.ts`).
- **Componente:** `src/components/ui/WhatsAppButton.tsx` — FAB `fixed bottom-6 right-6 z-40`, fondo `#25D366`, logo SVG de WhatsApp, `hover:scale-110`, `aria-label`, focus-visible ring. Solo en páginas públicas (via `RootLayout.tsx`).
- **No visible en** `/admin/*` ni `/cuenta/*`.
- **Archivos:** `public/img/whatsapp.svg`, `src/lib/constants.ts`, `src/components/ui/WhatsAppButton.tsx`, `src/components/layout/RootLayout.tsx`.
- Lint y build en verde. 56 tests pasando.

## Página `/nosotros` estática — IMPLEMENTADO
- **Plan:** `docs/07-frontend/06-nosotros-page-plan.md`. **ADR-012** (páginas editoriales estáticas).
- **Decisión:** `/nosotros` ya **no** carga contenido de Supabase; es estática en código (`src/content/nosotros.ts`), sin estados de carga/error. Excepción acotada a la regla del content model (documentada en `11-seo-content/02-content-model.md`).
- **Frontend:**
  - `src/content/nosotros.ts` (nuevo): contenido tipado (hero, marquee, origen + stats, proceso, valores, cita, visita).
  - `src/pages/NosotrosPage.tsx` reescrito: layout *poster editorial* (page-cover, marquee, origen con mapa + stats, timeline de 4 pasos, valores, cita y CTA oscura), coherente con `05-design-plan.md`. Sin `usePageSections`/`Skeleton`/`ErrorState`.
  - `src/components/ui/Icon.tsx`: ícono `sun` agregado.
  - `src/lib/media.ts`: 6 activos nuevos registrados.
  - `src/pages/admin/AdminContenidoPage.tsx`: `nosotros` excluido del editor de secciones + aviso de página estática.
- **Activos nuevos (SVG generados, `public/img/`):** `gen-origin-map.svg`, `gen-process-cherry.svg`, `gen-process-ferment.svg`, `gen-process-dry.svg`, `gen-process-roast.svg`, `gen-seal-altitude.svg`.
- **Backend** (migración `20260914090000_0024_remove_nosotros_page_sections.sql`, aplicada y verificada): elimina las `page_sections` y la fila `pages` de `nosotros` (0 filas restantes).
- **Tests:** 63 en verde (7 nuevos: `src/content/nosotros.test.ts` + `src/pages/NosotrosPage.test.tsx`). Lint y build en verde.
- **BLOCKER:** copy definitivo de marca (historia/fundador/fechas) y cifras (`10+ años`, `85+ SCA`) por validar con el dueño; fotos propias de equipo no disponibles.

## Mapa de ubicación en `/contacto` — IMPLEMENTADO
- **Plan:** `docs/07-frontend/07-location-map-plan.md`.
- **Cambio:** `ContactoPage` ahora incluye una sección completa de ubicación debajo del formulario y canales:
  - Sección `sand` con kicker `ENCONTRANOS` y título `Nuestra planta en Junín`.
  - iframe de Google Maps (Planta de Proceso de Chocolate, Junín, coords -11.2533, -74.6368) con `rounded-2xl`, responsive (`aspect-[16/9]` mobile, `aspect-[21/9]` desktop), `loading="lazy"`, `title` accesible.
  - Tiles informativos: nombre + ubicación + link "Abrir en Google Maps" (`target="_blank"`).
  - Canal de Dirección actualizado: "Planta de Proceso de Chocolate, Junín, Perú".
- Lint y build en verde. 63 tests pasando.

## Pendientes
- Login real (contraseña) de `perusahava@gmail.com` para cierre del flujo browser.
- Crear usuarios `staff` (solo el superadmin los gestiona) y decidir permisos granulares si se habilita `staff` para catálogo.
- Definir proveedor de notificaciones (email/WhatsApp) y programar `expire_stale_pending_orders`.
- E2E Playwright + CI cuando existan (`docs/13-devops/02-ci-cd.md`).