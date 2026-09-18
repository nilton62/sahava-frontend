# AGENTS.md

## Proyecto

Rebuild greenfield de Sahava Perú (e-commerce, WordPress → React + TypeScript + Supabase). `docs/` es la **única especificación maestra** (50 md, ver `docs/README.md` y `docs/MANIFEST.json`).

- El `src/` actual es el boilerplate de Vite, no el layout real. La estructura objetivo está en `docs/03-architecture/02-repository-structure.md` (apps/web/src y supabase/). Todo el código de producción está por construir.
- El `README.md` raíz es el template genérico de Vite; la documentación real del proyecto está en `docs/README.md`.
- No portar WordPress ni copiar PHP/plugins/Elementor; usar el sitio actual solo como referencia de producto/visual.

## Antes de trabajar (reglas obligatorias de `docs/00-governance/00-master-agent-prompt.md`)

1. Leer `/docs` en orden: 00-governance → 01-product → 02-domain → 03-architecture → 04-database → 05-security → 06-api → 07-frontend → 08-admin → 09-integrations → 10-migration-data → 11-seo-content → 12-testing → 13-devops → 14-delivery.
2. Mantener `IMPLEMENTATION_STATUS.md` al día; registrar gaps como `BLOCKER: <dato>` y continuar con lo que no dependa de ellos.
3. Ante ambigüedad, decidir según ADRs (`docs/03-architecture/03-adr.md`); si una decisión cambia arquitectura, agregar ADR.

## Reglas duras (no negociables)

- RLS obligatorio en toda tabla; nunca desactivarlo para resolver un problema.
- Nunca exponer service-role keys ni secretos en frontend/repo; client secrets fuera de `.env*` rastreados.
- El browser nunca es autoridad de precios, stock, permisos ni estados; se impone en backend (PostgreSQL/Edge Functions).
- Operaciones críticas idempotentes; dinero en `numeric(12,2)` (nunca float); OrderItem con snapshot histórico.
- DB solo mediante migrations versionadas; nunca editar migrations ya aplicadas. Orden de migrations en `docs/04-database/02-migrations.md`.
- Sin lógica de negocio crítica solo en UI; sin mezclar SQL con JSX.

## Comandos

```sh
npm run dev      # dev server
npm run lint     # eslint
npm run build    # tsc -b && vite build  (typecheck incluido)
```

- No hay script de tests ni CI todavía (planeados: Vitest + React Testing Library + Playwright; pipeline en `docs/13-devops/02-ci-cd.md`). Si agregas tests, crea el script.

## Convenciones

- TypeScript strict: `verbatimModuleSyntax` exige `import type` para tipos; `erasableSyntaxOnly` prohíbe enums, namespaces y property parameters; `noUnusedLocals`/`noUnusedParameters` activos.
- Naming: componentes PascalCase, hooks `useX`, funciones/variables camelCase, DB snake_case, URLs kebab-case.
- Commits: `type(scope): description` con tipos feat, fix, refactor, test, docs, chore, security.
- Cada feature requiere tests y Definition of Done según `docs/00-governance/01-agent-charter.md` y `docs/14-delivery/02-definition-of-done.md`.