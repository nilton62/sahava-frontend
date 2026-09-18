# Manual Order Flow Plan (sin pasarela de pago)

## Objetivo
Reemplazar el pago en línea del checkout (hoy simulado con datos de tarjeta demo en `src/pages/CheckoutPage.tsx`) por un flujo de **pedido solicitado + confirmación asistida**: la tienda recibe el pedido, un agente contacta al cliente por WhatsApp o llamada telefónica para confirmarlo, y el **pago se registra internamente** por la operación. La tienda **nunca procesa ni almacena datos de tarjeta** y **no hay pasarela de pago** en el MVP.

## Referencias
- `01-product/02-functional-scope.md`, `01-product/03-user-flows.md`.
- `02-domain/02-business-rules.md`, `02-domain/03-state-machines.md`.
- `06-api/02-error-model.md`, `06-api/03-order-workflow.md`.
- `08-admin/02-admin-workflows.md`.
- `09-integrations/01-integrations.md`.
- `04-database/01-schema-spec.md`, `04-database/02-migrations.md`, `04-database/04-db-functions.md`.
- `05-security/01-security-architecture.md`.
- `03-architecture/03-adr.md` (Server authority, Money, Order snapshots).

## Decisiones (ADR a agregar en `03-architecture/03-adr.md`)
1. **Sin pasarela de pago en el MVP.** La tienda no procesa pagos ni almacena datos de tarjeta.
2. **El checkout crea una solicitud de pedido**, no un pago: `orders.status='pending'` y `orders.payment_status='pending'`.
3. **Confirmación humana obligatoria.** Un agente contacta por WhatsApp o llamada para validar disponibilidad, entrega y forma de pago antes de confirmar.
4. **El pago se registra internamente** por el operador (Yape/Plin/transferencia/efectivo) dentro del admin; la web solo refleja el estado.
5. **`payment_status` no usa `authorized`** (no hay gateway). Flujo: `pending → paid` (cobrado) o `pending → failed` (anulado).
6. **WhatsApp/correo no son fuente de verdad**: son canales de contacto/notificación; el estado vive en `orders`/`payments` (DB).

## Estado actual (gap analysis)
| Superficie | Hoy | Gap |
|---|---|---|
| `CheckoutPage.tsx` | 3 pasos; paso "Pago" con tarjeta demo (`paymentMethod: 'tarjeta'\|'transferencia'`) y CVV/vencimiento que no se procesan ni guardan | Quitar el paso/campos de tarjeta; checkout de 2 pasos (contacto/entrega → revisión); copy "Enviar pedido" |
| Contacto/entrega | El checkout colecta nombre/email/teléfono/dirección pero `createOrder` **los descarta** (`p_address_id: null`) | Persistir el contacto y la dirección (address + snapshot) para que el agente pueda contactar/entregar |
| `create_order` (`0011_functions_triggers.sql`) | Reserva stock, recalcula precios, crea `order_items` snapshot y una fila `payments` (`provider='manual'`, `pending`) | No debe crear un "payment intent"; debe aceptar/persistir contacto; shipping/tax hoy llegan calculados desde el browser |
| `payments` | `provider` texto libre, `status`, `amount`, `reference`, `paid_at`; sin método interno | Registrar método de pago interno (Yape/Plin/transferencia/efectivo) de forma explícita |
| `AdminPedidosPage.tsx` | Lista + detalle; cambia estado con `admin_update_order_status` | Sin bandeja de "nuevos", sin SLA, sin botones de contacto (WhatsApp/llamada), sin registrar intentos ni pago interno |
| Confirmación al cliente | `PedidoConfirmadoPage.tsx` dice "¡Gracias por tu compra!" y "Estado: pago pendiente" | Copy correcto: "Pedido recibido, te contactaremos para confirmar y coordinar el pago" |
| Notificación | No hay aviso al equipo al crear pedido | Notificar al equipo (panel + email/WhatsApp) de forma asíncrona |
| `orders` | Sin campos de confirmación/intentos | Agregar `confirmed_at`, `confirmed_by`, `contact_attempts`, `last_contact_at`, `cancellation_reason` |

## Flujo objetivo
### 1. Tienda (cliente)
1. Carrito → checkout.
2. Paso 1: datos de contacto y entrega (nombre, email, teléfono, dirección).
3. Paso 2: revisión + notas + botón **"Enviar pedido"** (no "pagar").
4. Mensaje claro: *"Tu pedido quedó registrado. Te contactaremos por WhatsApp al {teléfono} para confirmar y coordinar el pago."*
5. Idempotencia: reenviar no duplica el pedido (`idempotency_key`).

### 2. Registro y notificación
- `create_order` crea la orden `pending` y **notifica al equipo** (asíncrono, no bloquea la respuesta).

### 3. Operación (agente)
1. Bandeja **"Pedidos nuevos"** ordenada por antigüedad, con SLA (ej. < 2 h hábiles) y contador de pendientes.
2. Acciones de contacto con el teléfono del cliente:
   - WhatsApp: `https://wa.me/<telefono>?text=<mensaje prellenado>`.
   - Llamada: `tel:<telefono>`.
3. Registrar intento y resultado (contactado / no responde).
4. **Confirmar pedido** → `orders.status='confirmed'` (+ `confirmed_at`, `confirmed_by`).
5. Si el cliente no responde o rechaza → **cancelar** con motivo → libera stock.

### 4. Pago interno
- Cuando el agente cobra (Yape/Plin/transferencia/efectivo), **registra el pago** en el admin: crea/actualiza `payments` (`provider='manual'`, `status='paid'`, `method`, `amount`, `reference`, `paid_at`) y setea `orders.payment_status='paid'`.
- Idempotente: no duplica pagos por reenvío.

### 5. Cierre
- `confirmed → processing → shipped → delivered` (flujo existente). Cancelación permitida desde `pending/confirmed/processing`.

## Estados objetivo
- **Order:** `pending` (recibido) → `confirmed` (agente confirmó) → `processing` → `shipped` → `delivered`; `cancelled` desde `pending/confirmed/processing`.
- **Payment:** `pending → paid` (registrado internamente); `pending → failed` (anulado). `authorized` queda sin uso.
- Regla: no se puede pasar a `processing` sin `confirmed`.

## Cambios de datos (migración nueva `00XX_manual_order_flow`)
- `orders`: `confirmed_at timestamptz`, `confirmed_by uuid references profiles(id)`, `contact_attempts integer not null default 0`, `last_contact_at timestamptz`, `cancellation_reason text`.
- `payments`: `method text` con `check (method is null or method in ('yape','plin','transferencia','efectivo','otro'))`.
- Persistir contacto/entrega: crear/reusar `addresses` y setear `orders.shipping_address_id`; además snapshot en `orders` (`contact_name`, `contact_phone`, `contact_email`, `shipping_address jsonb`) para que el agente conserve el dato aunque la dirección cambie.
- Anexar a `04-database/02-migrations.md`.

## RPCs (todas `security definer`, validan rol admin/staff, auditan)
- **`create_order` (ajustar)**: persistir contacto/entrega; **no** crear pago; mantener reserva de stock e idempotencia; mover `shipping_total`/`tax_total` a reglas server-side (el browser no es autoridad de totales).
- **`admin_confirm_order(p_order_id)`**: `pending → confirmed`, set `confirmed_at/by`, audit.
- **`admin_register_offline_payment(p_order_id, p_method, p_amount, p_reference, p_paid_at)`**: crea/actualiza `payments` `paid` + `orders.payment_status='paid'`, audit, idempotente.
- **`admin_log_contact_attempt(p_order_id, p_channel, p_result)`**: incrementa `contact_attempts`, `last_contact_at`, audit (opcional MVP).
- **`admin_cancel_order(p_order_id, p_reason)`**: cancelación con liberación de stock (trigger existente `orders_apply_inventory`) + audit.
- **`expire_stale_pending_orders()`** (job/SQL programado): pedidos `pending` sin confirmar tras N horas → `cancelled`, libera stock.
- Notificación: Edge Function `notify-new-order` (email/WhatsApp) o trigger según infra (`09-integrations/01-integrations.md`).

## Cambios de frontend
- `src/pages/CheckoutPage.tsx`: eliminar paso y campos de tarjeta; `paymentMethod` deja de existir (o único valor `'offline'`); copy "Enviar pedido"; enviar contacto/entrega completo.
- `src/data/account.ts`: `CreateOrderInput` sin `paymentMethod`; `createOrder` envía contacto/entrega; quitar cálculo de impuestos/envío en el cliente.
- `src/pages/PedidoConfirmadoPage.tsx`: copy "Pedido recibido" + instrucción de contacto; mostrar el WhatsApp/teléfono de Sahava y estado "Pendiente de confirmación".
- Analytics (`11-seo-content`): `order_submitted` en lugar de `purchase` (no hay pago en línea).

## Cambios de admin (`src/pages/admin/AdminPedidosPage.tsx`)
- Bandeja de nuevos + orden por estado/antigüedad + SLA.
- Botones de contacto WhatsApp (`wa.me`) y llamada (`tel:`) con el teléfono del cliente.
- Registrar intento de contacto; confirmar pedido; registrar pago interno (modal: método, monto por defecto `grand_total`, referencia, fecha); cancelar con motivo.
- Reusar `getNotificationsBadgeCount` para el badge de pedidos pendientes.

## Integraciones
- **WhatsApp:** solo contacto/notificación; el número de Sahava y el horario de atención van en config/env público.
- **Email:** acuse "pedido recibido" al cliente y aviso "nuevo pedido" al equipo (Edge Function).
- **Pagos:** ninguno (sin provider, sin webhooks).

## Reglas de negocio y edge cases
- Un pedido `pending` **reserva stock al crearse** (evita sobreventa). Los pendientes abandonados se liberan con `expire_stale_pending_orders()`.
- El browser nunca fija estados, montos ni permisos; todo pasa por RPC/RLS.
- Si el cliente no responde tras N intentos → cancelar (liberar stock).
- Reenvío del checkout no duplica (idempotencia); reenvío del registro de pago no duplica el pago.

## Tareas
1. ADR: "Sin pasarela; confirmación asistida + pago interno".
2. Migración `00XX_manual_order_flow`: columnas `orders`/`payments` + RPCs + permisos.
3. Ajustar `create_order` (contacto/entrega, sin pago, totales server-side).
4. Edge Function de notificación al equipo.
5. Storefront: checkout sin tarjeta + copy + persistencia de contacto.
6. Página de pedido confirmado con copy e instrucciones.
7. Admin: bandeja, contacto, confirmación, pago interno, cancelación, SLA.
8. Job de expiración de pendientes.
9. Tests (unit + SQL manual) y docs (`MANIFEST.json`, `IMPLEMENTATION_STATUS.md`).

## Acceptance Criteria
- [ ] El checkout no pide ni transmite datos de tarjeta; no existe ningún provider de pago.
- [ ] Al confirmar, se crea una orden `pending` con contacto/entrega persistidos y visible para el agente.
- [ ] El agente puede abrir WhatsApp/llamada con el teléfono del cliente desde el admin.
- [ ] Confirmar el pedido lo deja en `confirmed` con `confirmed_at/by` y audit.
- [ ] Registrar el pago interno deja `payments.status='paid'` y `orders.payment_status='paid'` (idempotente).
- [ ] Cancelar libera stock y no permite cancelar estados no cancelables.
- [ ] Pedidos `pending` vencidos se cancelan y liberan stock.
- [ ] La web nunca es autoridad de totales/estados (recalculado y validado en DB).
- [ ] `npm run lint`, `npm run test`, `npm run build` en verde.

## Tests
- Unit: checkout sin campos de tarjeta; `CreateOrderInput` sin `paymentMethod`; copy de confirmación; mapeo de estados.
- Data layer (mock de `supabase.rpc`): confirmar pedido, registrar pago (idempotente), cancelar.
- SQL/manual: `create_order` persiste contacto/address; `admin_register_offline_payment` no duplica; `admin_cancel_order` libera stock; RLS niega a anon/customer.
- E2E (Playwright, cuando exista CI): pedido → confirmación del agente → pago interno → entrega. BLOCKER: no hay CI (`13-devops/02-ci-cd.md`).

## Security
- Escrituras de estado/pago solo admin/staff (RLS + RPC con `has_role`), auditadas en `audit_logs`.
- Sin datos de tarjeta en frontend/DB/logs.
- WhatsApp/email como canales externos, nunca autoridad.
- `payments`/`orders` sin exponer a anon/customer más allá de lo propio.

## Definition of Done
Según `14-delivery/02-definition-of-done.md`: typecheck + lint + tests + build en verde; ADR actualizado; migraciones versionadas y anexadas en `04-database/02-migrations.md`; smoke test manual del flujo completo; `MANIFEST.json` e `IMPLEMENTATION_STATUS.md` al día.

## Blockers
- **BLOCKER:** número de WhatsApp de Sahava, horario de atención y SLA de contacto (dato operativo).
- **BLOCKER:** métodos de pago internos aceptados (Yape/Plin/transferencia/efectivo) y si habrá contra-entrega.
- **BLOCKER:** proveedor de email/WhatsApp para notificaciones (Edge Function) no definido.
- **BLOCKER:** no hay CI ni Playwright E2E.
- **Nota:** hoy solo existe el rol `admin` (superadmin singleton); el "agente" es ese admin hasta que se habiliten usuarios `staff` con permisos (`08-admin/03-superadmin-access-plan.md`).
