# Admin Workflows

## Product publish
draft → validation → image/price validation → publish.

## Inventory
input → permission → transaction → stock movement → inventory update → audit.

## Order status
input → permission → valid transition → update → audit → notification.

## Order confirmation (sin pasarela)
nuevo pedido (`pending`) → agente contacta (WhatsApp/llamada, registra intento) → confirmar (`confirmed`) → preparar → registrar pago interno (`paid`) → despachar/entregar. Si no se confirma, expira y libera stock.

