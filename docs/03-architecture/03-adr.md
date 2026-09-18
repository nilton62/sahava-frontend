# Architecture Decisions

## React + TypeScript
Tipado estricto y ecosistema.

## Supabase
PostgreSQL/Auth/Storage/Functions integrados.

## Rebuild
Evita heredar deuda técnica de WordPress.

## Server authority
Backend controla precio, stock, permisos y estados.

## RLS
Toda tabla expuesta tiene políticas.

## Money
PostgreSQL `numeric(12,2)`.

## Order snapshots
Históricos no deben cambiar cuando cambia el producto.

## Reservations
La DB es fuente de verdad; WhatsApp es canal de notificación.

## Superadmin singleton
`admin` existe solo para `perusahava@gmail.com`; se impone en DB (triggers `protect_user_roles`/`protect_profile_email`). La UI redirige según `role` (DB), no compara email como autoridad. Ver `08-admin/03-superadmin-access-plan.md`.

## Catalog admin-only
El CRUD de catálogo (`/admin`: productos, categorías, precios, inventario) es **solo rol `admin`** (superadmin singleton); `staff` no lo muta hasta que exista un módulo staff con permisos granulares. No hay UI que confíe en roles del cliente: las policies (`categories/products/product_prices/product_images/inventory` con `has_role(auth.uid(),'admin')`) y las RPCs (`catalog_admin_*` con chequeo de rol dentro de la función `security definer`, retorno `ACCESO_DENEGADO`) imponen la autoridad en DB.

## Catalog mutations via RPCs + audit
Las mutaciones críticas de catálogo pasan por funciones transaccionales idempotentes (`catalog_admin_upsert_price`, `catalog_admin_delete_price`, `catalog_admin_adjust_inventory`, `catalog_admin_set_inventory_tracking`, `catalog_admin_delete_product` soft/hard, `catalog_admin_delete_category` con rechazo `CATEGORIA_EN_USO`, `catalog_admin_set_product_images`). Toda mutación de las tablas de catálogo se audita automáticamente en `audit_logs` vía trigger `audit_catalog()` (append-only). `stock_movements` es append-only (sin update/delete).

## Sin pasarela de pago (pedido asistido)
El MVP **no integra pasarela de pago**: el checkout no cobra ni pide/almacena datos de tarjeta. `create_order` registra una **solicitud** (`orders.status='pending'`, `payment_status='pending'`) con contacto/entrega persistidos (snapshot en `orders`), sin crear fila de pago y con envío/IGV calculados en el servidor (el browser no es autoridad de totales). La confirmación es humana: un agente contacta al cliente por WhatsApp o llamada (`admin_confirm_order`) y el **pago se registra internamente** al cobrar (`admin_register_offline_payment` con método Yape/Plin/transferencia/efectivo). WhatsApp/correo son canales de contacto, nunca autoridad. Los pedidos `pending` sin confirmar expiran y liberan stock (`expire_stale_pending_orders`). Detalle en `06-api/05-manual-order-flow-plan.md`.

## Páginas editoriales estáticas
`/nosotros` es contenido **estático en código** (`src/content/nosotros.ts`), no editable en runtime ni cargado de Supabase: es una página de marca que prioriza SEO, velocidad (cero fetch, cero estados de carga) y control total del diseño editorial. Esto es una **excepción acotada** a la regla "no hardcodear contenido editable" de `11-seo-content/02-content-model.md`, que sigue vigente para el resto del contenido (`home`, `faq`, etc.). El admin deja de exponer `nosotros` en `AdminContenidoPage`. Detalle en `07-frontend/06-nosotros-page-plan.md`.
