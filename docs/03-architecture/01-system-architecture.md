# System Architecture

```text
Browser
  ↓
React + TypeScript
  ↓
Application / Use Cases
  ↓
Supabase
 ├─ PostgreSQL + RLS
 ├─ Auth
 ├─ Storage
 └─ Edge Functions
       ├─ orders
       ├─ payments
       ├─ webhooks
       └─ notifications
```

## Capas
presentation → application → domain → infrastructure.

Domain no conoce React ni Supabase.

## Edge Functions
Operaciones privilegiadas, pagos, webhooks, workflows y notificaciones.

## Principio
La seguridad debe imponerse en backend, no solo en la UI.
