# Migration Strategy

Orden:
1. extensions/types
2. identity
3. catalog
4. inventory
5. commerce
6. reservations
7. content
8. audit/notifications
9. indexes
10. RLS
11. functions/triggers
12. seed
13. enforce owner (create_order/crear_reservation exigen `auth.uid()`)
14. superadmin only (rol admin = singleton de `perusahava@gmail.com`)
15. protect roles via JWT context
16. superadmin sin rol customer
17. catalog admin hardening (policies admin-only, constraints de precio, RPCs transaccionales, auditoría de catálogo)
18. manual order flow (contacto/entrega persistidos, confirmación asistida, pago interno, expiración de pendientes)
19. set stock quantity directo (RPC `catalog_admin_set_stock_quantity` para asignar stock exacto sin calcular delta)
20. register inventory (RPC `catalog_admin_register_inventory` para crear registro inicial de inventario con stock)
21. fix calculate_order_totals (casts explícitos a numeric(12,2) para evitar 42804 "returned record type does not match expected record type" en checkout)
22. product images storage (bucket público de lectura `product-images` + policies: select público, insert/update/delete solo admin)
23. remove nosotros page_sections (contenido de `/nosotros` pasa a ser estático en código; ADR-012)
24. fix payment transition (permitir pending → paid directo en triggers para pagos offline manuales)
25. product full delete (stock_movements FK restrict → cascade; RPC siempre hard delete)
26. allow order_items product_id set null (trigger permite UPDATE solo cuando product_id → null por eliminación de producto)

Una migration por cambio lógico. Nunca editar migrations ya aplicadas.

Seed no contiene secretos ni datos de tarjetas.
