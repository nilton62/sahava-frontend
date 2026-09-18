# Order Workflow

1. authenticate
2. validate input
3. load cart
4. revalidate/lock inventory
5. load current prices
6. calculate totals (server-side)
7. create order (solicitud: `status='pending'`, `payment_status='pending'`)
8. create item snapshots
9. reserve/decrement stock
10. persist contact/delivery snapshot
11. commit
12. notify asynchronously (equipo)

No hay creación de payment intent: el MVP no integra pasarela de pago.

El total enviado por React nunca es autoridad.

Usar idempotency_key única para operaciones críticas.

## Confirmación asistida y pago
- Un agente contacta al cliente (WhatsApp/llamada) y confirma el pedido (`admin_confirm_order`).
- El pago se registra internamente al cobrar (`admin_register_offline_payment`: Yape/Plin/transferencia/efectivo).
- Los pedidos `pending` sin confirmar expiran y liberan stock (`expire_stale_pending_orders`).
- Detalle en `05-manual-order-flow-plan.md`.

