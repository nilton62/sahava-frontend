# Integrations

## Payments
Sin pasarela de pago en el MVP: la tienda no cobra ni almacena datos de tarjeta (ADR-011). El pedido es una solicitud (`pending`); el pago se registra internamente por la operación (Yape/Plin/transferencia/efectivo) vía `admin_register_offline_payment`. Ver `06-api/05-manual-order-flow-plan.md`.

## WhatsApp
Canal de contacto/confirmación y notificaciones opcionales. No es fuente de verdad. El agente abre un enlace `wa.me` con el teléfono del cliente; el estado vive en `orders`/`payments`.

## Email
Proveedor transaccional mediante Edge Functions. Pendiente de definir proveedor (BLOCKER).

## Analytics
view_product, add_to_cart, begin_checkout, order_submitted, reservation_created.
No enviar datos sensibles.

