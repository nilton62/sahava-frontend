# Sahava App — Master Specification

## Objetivo
Construir desde cero la nueva plataforma digital de Sahava Perú con React + TypeScript + Supabase, usando el WordPress/WooCommerce actual solo como referencia funcional, comercial, visual y de contenido.

**No portar WordPress. No copiar PHP/plugins/Elementor. Rebuild completo.**

## Stack
- React + TypeScript strict
- Vite + React Router
- TanStack Query
- React Hook Form + Zod
- Tailwind CSS + componentes accesibles
- Supabase PostgreSQL + Auth + Storage + Edge Functions + RLS
- Vitest + React Testing Library + Playwright
- ESLint + Prettier + GitHub Actions

## Principios
1. PostgreSQL es la fuente de verdad.
2. RLS es obligatorio.
3. El browser nunca es autoridad para precios, stock, permisos o estados.
4. Nunca exponer service-role keys.
5. Operaciones críticas idempotentes.
6. Migraciones SQL versionadas.
7. SEO, accesibilidad, responsive y observabilidad son requisitos.
8. Toda feature requiere tests.
9. Decisiones arquitectónicas deben quedar documentadas.
10. WordPress no debe ser dependencia de runtime.

## Orden de lectura del agente
00-governance → 01-product → 02-domain → 03-architecture → 04-database → 05-security → 06-api → 07-frontend → 08-admin → 09-integrations → 10-migration-data → 11-seo-content → 12-testing → 13-devops → 14-delivery.

## Resultado esperado
Una aplicación independiente, production-ready, segura, mantenible, responsive, testeada y preparada para evolucionar hacia B2B, maquila, CRM e inventario avanzado sin reconstruir la base.
