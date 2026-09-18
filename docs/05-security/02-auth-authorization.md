# Authentication & Authorization

Supabase Auth.

Inicialmente email/password + recovery.

`profiles.id = auth.users.id`

Roles:
- customer
- staff
- admin

La UI oculta acciones, pero la autorización real ocurre mediante RLS/backend.
