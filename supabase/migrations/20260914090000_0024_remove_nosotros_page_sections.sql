-- migracion: 0024 remover secciones de la pagina `nosotros`
-- El contenido de /nosotros ahora es estatico en codigo (src/content/nosotros.ts).
-- Ver ADR-012 y docs/07-frontend/06-nosotros-page-plan.md.

delete from public.page_sections
where page_id in (select id from public.pages where slug = 'nosotros');

delete from public.pages
where slug = 'nosotros';
