# Catalog CRUD Security Plan

## Objetivo
Endurecer el CRUD de catálogo (`/admin`: productos, categorías, precios, inventario) para cumplir las reglas duras del proyecto: **autoridad en DB**, RLS obligatorio, validaciones server-side, idempotencia, sin exponer service-role y auditoría de toda mutación. Este plan es el complemento de seguridad de `08-admin/04-catalog-crud-plan.md`.

## Referencias
- `05-security/01-security-architecture.md`, `05-security/02-auth-authorization.md`, `05-security/03-security-checklist.md`.
- `04-database/01-schema-spec.md`, `04-database/03-rls-policies.md`, `04-database/04-db-functions.md`.
- `03-architecture/03-adr.md` (Server authority, RLS, Superadmin singleton).
- `12-testing/03-security-test-cases.md` (matriz de casos de seguridad).

## Estado actual de seguridad (gap analysis)
| Superficie | Hoy | Gap |
|---|---|---|
| Policies de catálogo (`categories_staff_all`, `products_staff_all`, `product_prices_staff_all`, `product_images_staff_all`, `inventory_staff_all`, `stock_movements_staff_insert/select`, `0010_rls.sql`) | Uso `has_staff_access` (staff **o** admin) | El modelo objetivo decide: CRUD de catálogo = **solo admin** (superadmin singleton). `staff` sin acceso a catálogo por ahora (no existe módulo staff). Hay que estrechar policies o mover toda escritura a RPCs admin-only |
| `updatePrice`/`adjustInventory` en cliente | Multi-query no transaccional (read → update → insert) | Condiciones de carrera en stock; sin validación central en DB; `adjustInventory` permite enteros positivos pero aplica `Math.max(0, …)` silencioso — un negativo no debería pasar |
| Delete | No existe delete físico (solo toggle `active`) | Al añadir delete físico debe ir por RPC con chequeo de integridad + audit |
| Precio | `numeric(12,2)` en schema | Falta verificar constraints DB (`sale_amount <= regular_amount`, `>= 0`) y `unique(product_id, currency)` en `product_prices`; server revalida en `create_order` |
| Auditoría | `audit_logs` existe + policy admin-read; hoy solo ciertos triggers | El CRUD de catálogo debe escribir `audit_logs` en cada mutación (crear/update/delete/ajustar/precio) |
| Inventario | `stock_movements` append-only (select+insert staff) | Reforzar que el ajuste se haga vía RPC transaccional con `SELECT … FOR UPDATE`; `movement_type` restringido |
| Service-role | Nunca en frontend/repo (verificado) | Mantener; RPCs nunca aceptan service keys del browser |

## Decisiones de seguridad (ADR a recorrer/agregar en `03-adr.md`)
1. **CRUD de catálogo = rol `admin` (superadmin singleton) exclusivamente.** `staff` no muta catálogo hasta que exista el módulo staff con permisos granulares (decisión de producto documentada aparte). La UI (`AdminLayout` ya solo-admin) es presentación; la DB impone.
2. **Toda mutación vía funciones/RPCs** (aún insert/update/delete directos desde el cliente quedan bloqueados por RLS para anon/customer; para admin se puede permitir, pero precios/inventario/delete pasan por RPCs para validación+idempotencia+audit centrales).
3. **Precio: authority en server.** El storefront nunca calcula totales ni descuentos; `get_current_price(product_id)`/`create_order` aplican vigencia y revalidan reglas (`sale <= regular`, moneda, snapshot en `order_items`).
4. **Inventario append-only e idempotente.** Ajustes con delta signado, `SELECT … FOR UPDATE`, precondición `available + delta >= 0`, y registro en `stock_movements` con `movement_type` validado y `reason` obligatorio.
5. **Auditoría completa.** Cada mutación de catálogo genera `audit_logs` (entity_type, entity_id, action, actor=`auth.uid()`, metadata). Preferir escribir dentro del RPC (más exacto) sobre triggers genéricos; documentar la elección en el ADR.

## Diseño de backend
Migración versionada `00XX_catalog_security` (anexa a `04-database/02-migrations.md`):
- **Policies**: estrechar `categories/products/product_prices/product_images/inventory/stock_movements` a `admin`:
  - Insert/update en tablas de catálogo: `using has_role(auth.uid(),'admin') with check has_role(auth.uid(),'admin')`.
  - Reads del módulo admin: `select … admin`.
  - `stock_movements`: insert solo admin; select solo admin (o staff si se decide luego); nunca update/delete.
- **Constraints** (si no existen): `check (regular_amount >= 0)`, `check (sale_amount is null or (sale_amount >= 0 and sale_amount <= regular_amount))`, `unique (product_id, currency)` en `product_prices`; `unique (slug)`/`unique (sku)` ya existentes o a verificar; `check (stock_quantity >= 0)` en `inventory` (`available = stock_quantity - reserved_quantity`).
- **RPCs** (todas `security definer`, `set search_path = ''` o explícito, validar rol al inicio, transaccionales, auditar al final):
  - `catalog_admin_upsert_price(p_product_id, p_currency, p_regular, p_sale, p_starts_at, p_ends_at, p_active)` → upsert idempotente, valida reglas de precio y vigencia (`starts_at <= ends_at`), retorna error descriptivo.
  - `catalog_admin_adjust_inventory(p_product_id, p_delta, p_reason, p_movement_type)` → `for update`, precondición `available + delta >= 0`, insert en `stock_movements`, actualiza `stock_quantity`, audita.
  - `catalog_admin_set_inventory_tracking(p_product_id, p_track, p_low_stock_threshold)` → idempotente, +audit.
  - `catalog_admin_delete_product(p_product_id)` → soft si tiene `order_items`/historial (archive `active=false`), hard solo si no hay referencias; +audit.
  - `catalog_admin_delete_category(p_product_id → p_category_id)` → rechaza si existen productos referenciando; +audit.
  - Errores con códigos/frases claros (`ERR_PRICE_INVALID`, `ERR_STOCK_NEGATIVE`, `ERR_CATEGORY_IN_USE`, `ERR_FORBIDDEN`, etc.) alineados con `06-api/02-error-model.md`.

## Amenazas y mitigaciones
| Amenaza | Mitigación |
|---|---|
| Anon o customer muta catálogo vía REST | RLS + RPCs admin-only; anon nunca reach policies de escritura |
| `staff` (futuro) toca precios/inventario sin permiso | Rol admin exigido en RPCs y policies; decisión granular futura |
| Carrera de concurrencia en stock (dos ajustes/reservas) | `SELECT … FOR UPDATE` en RPC de ajuste; `create_order`/`reserve_inventory` ya transaccionales |
| Precio manipulado en checkout | Server authority: `create_order` recalcula; snapshot en `order_items`; `get_current_price` aplica vigencia |
| Delete con referencias rompe histórico | RPC valida referencias; snapshots de `order_items` conservan histórico |
| Upsert de precio no idempotente por re-intentos | PK natural `(product_id, currency)` + upsert; sin duplicados |
| Exfiltración de filas de precio inactivas/históricas | UI admin solo; storefront lee precio vigente en DB |
| Auditoría manipulada | `audit_logs` solo insert; sin update/delete (verificar policies); admin tiene select |
| Service-role filtrado | Nunca en frontend; uso transitorio solo en CI/CLI (documentado) |
| Ataques: inyección SQL | RPCs parametrizados (plpgsql), nunca concatenación; validate input types en cliente (Zod) es UX, no seguridad |

## Data layer frontend
- `src/data/catalog.ts` y `src/data/admin.ts`: sustituir llamadas directas a `.insert/.update/.delete` destructivos por `.rpc(...)` de los RPCs admin; mantener queries de lectura actuales (RLS las acota).
- El cliente nunca envía `admin: true`, roles ni autoridad; solo opera con su sesión JWT (`auth.uid()` lo deriva el servidor).

## Tareas
1. Migración `00XX_catalog_security`: policies admin-only, constraints, RPCs con audit; `db push` y verificación remota.
2. Reemplazar `updatePrice` y `adjustInventory` del cliente por RPCs; añadir data functions de delete/toggle/upsert.
3. Verificar que `get_current_price`/`create_order` aplican vigencia (PRE/POST migration).
4. Actualizar UI para confirmaciones destructivas y mapeo de errores de RPC a toasts (mensajes descriptivos).
5. Tests de seguridad (unit + SQL manual): anon insert → denied; customer update → denied; ajuste negativo bajo cero → `ERR_STOCK_NEGATIVE`; upsert precio inválido → `ERR_PRICE_INVALID`; delete con referencias → rechazado con mensaje claro.
6. Revisar `03-security-checklist.md` y marcar cumplimiento; registrar gaps como `BLOCKER` en `IMPLEMENTATION_STATUS.md`.
7. Actualizar ADR (rol admin en catálogo, auditoría via RPC) en `03-architecture/03-adr.md`.

## Acceptance Criteria (seguridad)
- [ ] Polémico reforzado: anon y customer reciben error RLS/403 al intentar insert/update/delete de catálogo (verificado por REST).
- [ ] Precios: upsert idempotente; `sale > regular` o negativo rechazado en DB; vigencia aplicada en storefront.
- [ ] Inventario: ajuste negativo bajo cero rechazado; movimientos append-only; sin update/delete de `stock_movements`.
- [ ] Delete producto con `order_items` → archive (soft), no hard; delete categoría con productos → rechazado.
- [ ] Toda mutación de catálogo genera `audit_logs` con actor y metadata.
- [ ] Sin service-role en frontend/repo; scripts transitorios documentados.
- [ ] `npm run test/lint/build` y `tsc -b` en verde; casos de `12-testing/03-security-test-cases.md` cubiertos.

## Tests
- Unit: data layer con mock de `supabase.rpc` (upsert, ajuste, errores), componentes (confirm en destructivas, toasts de error).
- SQL/manual en Supabase: matriz de intentos anon/customer/admin para cada mutación; casos de inventario/precio/delete.
- E2E (Playwright, cuando exista CI): flujo admin CRUD + negativos. BLOCKER ver `13-devops/02-ci-cd.md`.

## Definition of Done
Según `14-delivery/02-definition-of-done.md`: typecheck + lint + tests + build en verde; ADR actualizado; checklist de seguridad (`05-security/03-security-checklist.md`) al día; smoke test SQL de negaciones; docs actualizadas.