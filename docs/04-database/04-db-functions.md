# Database Functions

Funciones sugeridas:
- `get_current_price(product_id)`
- `has_role(user_id, role)`
- `calculate_order_totals(...)`
- `reserve_inventory(...)`
- `create_order(...)`

Flujo manual de pedidos (sin pasarela):
- `create_order(...)` (solicitud con contacto/entrega; sin pago; totales server-side)
- `admin_confirm_order(order_id)`
- `admin_register_offline_payment(order_id, method, amount, reference, paid_at)`
- `admin_log_contact_attempt(order_id, channel, result)`
- `admin_cancel_order(order_id, reason)`
- `expire_stale_pending_orders(hours)` (mantenimiento, service_role)

Funciones críticas:
- validan argumentos;
- controlan permisos;
- son transaccionales;
- son testeables;
- soportan idempotencia cuando aplica.
