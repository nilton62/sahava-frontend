# Security Architecture

## Threat actors
Visitante, cliente, staff, admin y atacante externo.

## Assets
Cuentas, pedidos, direcciones, catálogo, inventario, pagos, contactos y secretos.

## Controls
Auth, RLS, least privilege, validation, rate limiting, idempotency, audit logs, secure headers y secret management.

Nunca guardar CVV/datos completos de tarjetas.

Nunca loggear passwords, tokens o claves.
