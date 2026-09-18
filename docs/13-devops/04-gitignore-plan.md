# Plan: .gitignore profesional

## Problema

El `.gitignore` actual solo cubre logs, `node_modules`, `dist` y archivos de editor. Faltan reglas críticas para archivos confidenciales y generados:

- Archivos `.env*` (excepto `.env.example`) no están excluidos
- No hay exclusión de archivos de cobertura de tests, build caches de TS, ni artifacts de OS
- Riesgo real de commitear secrets (API keys, service-role keys, SMTP credentials)

## Archivos que NUNCA deben ir al repo

| Archivo/patrón | Razón |
|---|---|
| `.env`, `.env.local`, `.env.*.local` | Secrets por entorno (Supabase keys, SMTP, etc.) |
| `*.pem`, `*.key`, `*.cert` | Certificados y claves privadas |
| `supabase/config.toml` local | Contiene `jwt_secret`, `anon_key`, `service_role_key` (aunque hoy use placeholders) |
| `supabase/seed.sql` local | Puede contener datos sensibles de desarrollo |
| Service account JSON (`*-service-account.json`) | Credenciales GCP/AWS |
| `*.tsbuildinfo` | Cache de TypeScript incremental |
| `coverage/` | Cobertura de tests |
| `*.local` | Archivos de configuración local (ya parcialmente cubierto) |

## Archivos que SÍ deben ir al repo

| Archivo | Razón |
|---|---|
| `.env.example` | Template para otros devs (sin valores reales) |
| `supabase/config.toml` | Config de Supabase (con placeholders seguros) |
| `supabase/migrations/*.sql` | Migraciones versionadas |
| `package.json`, `package-lock.json` | Dependencias |
| `tsconfig.json`, `vite.config.ts` | Config del proyecto |

## Diseño del `.gitignore`

Organizado por categorías (estándar profesional):

```gitignore
# Dependencies
node_modules/

# Build output
dist/
dist-ssr/
*.tsbuildinfo

# Environment variables (NUNCA commitear secrets)
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
.env*.local

# Supabase local
supabase/.temp/

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Testing
coverage/

# OS files
.DS_Store
Thumbs.db
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Editor directories
.vscode/*
!.vscode/extensions.json
.idea/

# Secrets & credentials (belt-and-suspenders)
*.pem
*.key
*.cert
*-service-account.json
```

## Cambios respecto al actual

| Sección | Antes | Después |
|---|---|---|
| `.env*` | No excluido | Excluido (excepto `.env.example` implícito) |
| `*.tsbuildinfo` | No excluido | Excluido |
| `coverage/` | No excluido | Excluido |
| `Thumbs.db` | No excluido | Excluido |
| `*.pem`, `*.key`, `*.cert` | No excluido | Excluido |
| `*-service-account.json` | No excluido | Excluido |
| `supabase/.temp/` | Excluido | Se mantiene |

## .env.example (template)

Crear `.env.example` con las variables necesarias (sin valores reales):

```bash
# Supabase
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# WhatsApp (opcional)
VITE_WHATSAPP_PHONE=51999999999
```

## Validación post-implementación

1. `git status` no muestra `.env*`, `node_modules/`, `coverage/`, etc.
2. `.env.example` sigue trackeado
3. `supabase/migrations/` sigue trackeado
4. Ningún secret aparece en `git diff --cached`

## Tareas

1. Actualizar `.gitignore` con las reglas del diseño
2. Verificar que `.env.example` exista y esté trackeado (ya existe)
3. Verificar que ningún `.env*` esté ya trackeado en el history (`git ls-files '*.env*'`)
4. Si algún `.env*` está trackeado, hacer `git rm --cached`
5. Docs: actualizar `13-devops/01-environments.md` con nota sobre .gitignore

## Definition of Done

- `.gitignore` actualizado con todas las categorías
- `git status` limpio (no muestra archivos que deban ignorarse)
- `.env.example` trackeado, `.env.local` ignorado
- `npm run lint`, `npm run build`, `npm run test` en verde
- Doc de environments actualizado
