# State Machines

## Order
pending → confirmed → processing → shipped → delivered
Cancelación permitida desde pending/confirmed/processing.
`pending` (solicitud recibida) → `confirmed` solo tras la confirmación del agente (WhatsApp/llamada); los `pending` sin confirmar expiran y se cancelan.

## Payment
pending → paid
pending → failed
paid → partially_refunded/refunded

Sin pasarela: `authorized` no se usa. El pago se registra internamente (Yape/Plin/transferencia/efectivo) y el pedido queda `paid`.

## Reservation
requested → confirmed → attended
requested → rejected/cancelled/no_show

Las transiciones se validan en backend.

