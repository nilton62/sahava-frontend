# Content Model

Contenido editorial estructurado:
- pages
- page_sections
- faqs
- testimonials

Productos:
- descripción;
- origen;
- peso;
- atributos;
- imágenes;
- SEO.

No hardcodear contenido editable en JSX.

> **Excepción (ADR-012):** páginas editoriales de marca como `/nosotros` son **estáticas en código** (`src/content/*.ts`), no editables en runtime ni cargadas de Supabase. Ver `07-frontend/06-nosotros-page-plan.md`.
