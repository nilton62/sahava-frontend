# Catalog CRUD & Admin UI Plan

## Objetivo
Rediseñar y completar el CRUD de las 4 interfaces de `/admin` — Productos, Categorías, Precios e Inventario — con formularios completos, acciones destructivas con confirmación y mejoras consistentes de diseño (toolbar, filtros, orden, paginación, estados y responsive). La autoridad de datos es la base de datos: la UI valida para UX pero toda mutación se revalida en backend (RLS/RPCs, ver `05-security/04-catalog-crud-security-plan.md`).

## Estado actual (gap analysis)
| Módulo | Hoy (C/R/U/D) | Gaps |
|---|---|---|
| **Productos** (`AdminProductosPage`) | C, R (tabla + búsqueda en memoria), U (modal), archive (toggle `active`) | Sin delete físico; sin gestionar imágenes, atributos ni SEO (generado: `seoTitle=name`); sin filtros por categoría/estado/destacado; sin paginación ni sort |
| **Categorías** (`AdminCategoriasPage`) | C, R (grid de cards), U | Sin delete ni toggle `active`; sin `sort_order` editable; no muestra conteo de productos |
| **Precios** (`AdminPreciosPage`) | R (por producto), U (una fila) | **Bug:** `updatePrice` solo hace `UPDATE`; producto sin fila de precio no puede recibir precio desde la UI (hack `id: "${id}-price"`); sin multi-fila por orden/currency, sin vigencia (`starts_at`/`ends_at`), sin delete, sin historial |
| **Inventario** (`AdminInventarioPage`) | R, ajuste **solo positivo** | Sin ajustes negativos (salidas); sin toggle `track_inventory`; sin crear fila de inventario si no existe; sin historial de `stock_movements`; sin filtro de stock bajo |

## Diseño objetivo
- Componentes reutilizables:
  - `PageToolbar`: buscador + filtros + botón principal (consistente en los 4 módulos).
  - `AdminTable`: columnas sortables, paginación (o "cargar más"), acciones en cada fila, mobile responsive (columnas priorizadas o card view).
  - `ConfirmDialog`: requerido en toda acción destructiva (delete físico, desactivar, ajuste negativo).
  - `StatsGrid`: tarjetas de resumen por encabezado (ej. productos totales/activos/sin precio; categorías con productos; inventario con stock bajo).
- Estados `Loading`/`Error`/`Empty` ya existentes (`Feedback.tsx`) se mantienen; añadir retry y CTA en vacíos.
- Toasts y Badges existentes; formato de moneda con `formatCurrency`.

## CRUD objetivo por módulo

### Productos
- **Create**: formulario completo — nombre, SKU, slug, categoría, descripciones, peso/presentación, origen, featured, active, imágenes (URL + alt + orden), atributos dinámicos clave/valor, SEO (con autocompletado editable), y precio inicial opcional (PEN/USD) + stock inicial (ver `08-product-create-with-price-stock-plan.md`).
- **Read**: tabla con búsqueda + filtros (categoría, estado, destacado), columnas sortables y paginación.
- **Update**: edición de todos los campos incl. imágenes y atributos (agregar/quitar/reordenar).
- **Delete**: archive (soft, `active=false`) por defecto con confirm; delete físico solo si no hay `order_items` ni `inventory`/`product_prices` problemáticos, vía RPC `catalog_admin_delete_product`.
- Nota: al borrar un producto con pedidos previos, los snapshots de `order_items` preservan el histórico (no afecta facturas).

### Categorías
- **Create**: nombre, slug, descripciones, SEO.
- **Read**: grid o tabla con conteo de productos y estado (activa/inactiva).
- **Update**: edición completa + `sort_order` (up/down en la UI).
- **Delete**: soft (toggle `active`) con confirm si tiene productos; físico solo si no está referenciada, vía RPC `catalog_admin_delete_category`.

### Precios
- **Fix bug**: `updatePrice` → `catalog_admin_upsert_price` (idempotente por `product_id + currency`, o el RPC inserta/edita la fila vigente).
- **Create**: agregar precio en cualquier moneda (PEN/USD) a productos sin fila o con fila inactiva; programar vigencia (`starts_at`/`ends_at`).
- **Read**: tabla de filas de precio (no solo por producto) con moneda, vigencia, estado; sort por producto/fecha.
- **Update**: regular/sale (con regla `sale_amount <= regular_amount`, no negativos) + vigencia.
- **Delete**: desactivar (soft) por defecto; delete físico solo para filas sin impacto en órdenes (snapshot ya las neutraliza) vía RPC.

### Inventario
- **Create**: asegurar fila de `inventory` para producto sin fila (al ajustar stock o toggle, se crea si falta).
- **Read**: tabla con disponible/reservado/físico, filtro por "sin control"/"stock bajo", sort por disponible.
- **Update**: ajustes **con delta signado** (ingresos positivos, salidas negativas) con motivo y tipo de movimiento; editable `track_inventory` y `low_stock_threshold`.
- **Delete**: no aplica (movimientos append-only en `stock_movements`); la "baja" es `track_inventory=false`.

## Backend / data layer (dependencias)
- Migración `00XX_catalog_admin` (nueva, versionada): RPCs transaccionales — `catalog_admin_delete_product`, `catalog_admin_delete_category`, `catalog_admin_upsert_price`, `catalog_admin_adjust_inventory` (delta signado, `SELECT ... FOR UPDATE`, valida disponible >= 0), `catalog_admin_set_inventory_tracking`, todos validando rol y escribiendo `audit_logs`.
- Frontend:
  - `src/data/catalog.ts`: reemplazar `updatePrice` por `upsertPrice`; añadir `deleteProduct`, `deleteCategory`, `toggleCategoryActive`, `createPrice`/`deletePrice`, `addProductImage`/`removeProductImage`/`reorderProductImages`, `updateAttributes`.
  - `src/data/admin.ts`: `adjustInventorySigned` (delta signado), `toggleInventoryTracking`, `listStockMovements`, `ensureInventoryRow` (o como side-effect de los RPCs).
  - `src/pages/admin/`: refactor a los componentes reutilizables (toolbar/table/confirm/stats). Sin tocar RLS desde el cliente (solo RPCs y queries de lectura).

## Tareas
1. Fix preexistente: `updatePrice` → upsert idempotente (producto sin precio recibe precio).
2. Componentes UI reutilizables (`PageToolbar`, `AdminTable`, `ConfirmDialog`, `StatsGrid`) y adopción en los 4 módulos.
3. Bug fix inventario: permitir delta negativo (hoy schema `positive` lo bloquea).
4. CRUD completo Productos (imágenes, atributos, SEO, delete RPC).
5. CRUD completo Categorías (toggle active, sort_order, delete RPC, conteo).
6. CRUD Precios (multi-fila, vigencia, upsert RPC, delete soft).
7. CRUD Inventario (ajuste signado, toggle tracking, crear fila, historial, filtro stock bajo).
8. Tests: unit (data layer con cliente mock + componentes) y casos manuales SQL para los RPCs.
9. Docs: `MANIFEST.json` e `IMPLEMENTATION_STATUS.md`; posible ADR si cambia rol de escritura de catálogo (ver plan de seguridad).

## Acceptance Criteria
- [ ] Producto sin precio puede recibir precio desde `/admin/precios` (bug resuelto).
- [ ] Crear/editar producto con imágenes y atributos persiste y se refleja en storefront.
- [ ] Toggle activar/desactivar, archive y delete físico con confirm; delete con referencias rechazado por RPC con mensaje claro.
- [ ] Categorías se pueden reordenar; conteo de productos visible; desactivar categoría la oculta en storefront (sin reaplicar RLS).
- [ ] Precios con vigencia programada se resuelven con `get_current_price` (o lógica equivalente) en storefront.
- [ ] Ajustes de inventario positivos y negativos registran `stock_movements`; no se permite negativo que deje disponible < 0.
- [ ] Producto sin fila de inventario crea su fila al primer ajuste/toggle.
- [ ] UI consistente: toolbar, tabla, confirmaciones, estados, responsive en los 4 módulos.
- [ ] `npm run lint`, `tsc -b`, `npm run test` y `npm run build` en verde.

## Tests
- Unit (Vitest + RTL): upsert de precio crea fila inexistente; ajuste negativo con disponible 0 rechazado (component + data layer mock); ConfirmDialog aparece antes de acciones destructivas; render/sort/filtros de `AdminTable`.
- RPCs (verificación manual SQL en Supabase): delete producto con `order_items` → rechazado; delete categoría vacía → OK; upsert con `sale > regular` → rechazado (validación server).
- E2E (Playwright, cuando haya CI): flujo completo de CRUD en staging. BLOCKER mientras no exista CI (`13-devops/02-ci-cd.md`).

## Security
- Toda mutación pasa por funciones/RPCs que revalidan rol (`has_role(uid,'admin')` o rol decidido) y registran auditoría. La UI nunca decide permisos. Detalle en `05-security/04-catalog-crud-security-plan.md`.
- Acciones destructivas siempre con confirm UX; la protección real es la DB, no el diálogo.

## Definition of Done
Según `14-delivery/02-definition-of-done.md`: typecheck + lint + tests + build en verde; ADR actualizado si cambia arquitectura; smoke test manual de los 4 flujos; docs actualizadas.