# Environments

Local → Staging → Production.

Secrets diferentes por entorno.

Nunca copiar production secrets a local.

Production requiere acceso restringido.

## Secrets y `.gitignore`

- Solo `.env.example` se versiona (template sin valores reales). Todo `.env*` está excluido por `.gitignore` (`.env`, `.env*`, `!.env.example`).
- Nunca commitear: `.env*`, `*.pem`, `*.key`, `*.cert`, `*-service-account.json`, `supabase/.temp/`.
- El service-role key vive únicamente en el backend (Edge Functions / secrets de Supabase); jamás en el bundle del browser ni en el repo.
- Detalle completo en `04-gitignore-plan.md`.
