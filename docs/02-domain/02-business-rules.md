# Business Rules

## Catalog
SKU y slug únicos. Producto activo/inactivo. Producto vendible requiere precio vigente.

## Pricing
Moneda explícita. `regular_amount >= 0`. `sale_amount <= regular_amount`.

## Orders
Al menos un item. Totales recalculados en backend. OrderItem conserva snapshot. Estados válidos.

## Inventory
No stock negativo salvo permiso explícito. Movimientos auditables. Checkout revalida stock.

## Reservations
Party size positivo. Fecha/horario válido. Capacidad respetada si existe.

## Security
Usuario solo accede a sus recursos. Roles se validan en backend/RLS.
