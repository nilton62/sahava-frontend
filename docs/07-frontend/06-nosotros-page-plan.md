# Plan: Página `/nosotros` — interfaz estática editorial

> **Estado:** implementado (2026-09-14).
> Complementa `07-frontend/05-design-plan.md` (sistema visual poster) y `07-frontend/02-ui-architecture.md`.
> **Decisión clave:** el contenido de `/nosotros` es **100% estático** (vive en el bundle, no se carga de Supabase). Ver **ADR-012**.

## 1. Objetivo

Rediseñar `/nosotros` como una página **editorial moderna** (estilo *poster* del design plan), con contenido **estático** en código (sin fetch a Supabase), fotos reales de `public/img/` y activos SVG nuevos generados para la marca.

Requisitos explícitos:
1. Todo el contenido es estático: **no** se lee de `page_sections` ni de ninguna tabla.
2. Interfaz **super moderna** y coherente con Home/Tienda (mismo lenguaje visual).
3. **Crear imágenes** (SVG generados en el proyecto) y usar las fotos reales existentes.

## 2. Decisión: contenido estático (ADR-012)

- `/nosotros` deja de usar `usePageSections('nosotros')` y `data/content.ts#listPageSections`.
- El copy se mueve a un módulo tipado `src/content/nosotros.ts` (no disperso en JSX).
- Se elimina de esta página todo estado de carga/error (`Skeleton`, `ErrorState`, `isLoading`).

**Consecuencia arquitectónica:** la regla de `11-seo-content/02-content-model.md` ("No hardcodear contenido editable en JSX") deja de aplicar a `/nosotros`, que pasa a ser **contenido no editable en runtime**. Se documenta como **ADR-012** y se anota la excepción en el content model. Las páginas que sí siguen siendo editables (p. ej. `home`, `faq`) no cambian.

**Impacto en admin:** `AdminContenidoPage` (pestaña "Secciones de página") ya no debe ofrecer `nosotros`. Opciones:
- **(Recomendada)** Migración `0024_remove_nosotros_page_sections.sql`: borrar las filas `page_sections` de la página `nosotros` (y la fila de `pages` si no tiene dependientes), y quitar `nosotros` de `PAGE_LABEL`.
- Alternativa sin migración: filtrar `pageKey === 'nosotros'` en la pestaña de secciones.

No se toca la tabla ni el admin de `faq`/`messages`.

## 3. Contenido: `src/content/nosotros.ts`

Módulo de datos puro, tipado, sin imports de Supabase:

```ts
import type { IconName } from '@/components/ui/Icon'

export interface NosotrosStat { value: string; label: string }
export interface NosotrosStep { index: string; title: string; text: string; icon: IconName }
export interface NosotrosValue { icon: IconName; title: string; text: string }

export interface NosotrosContent {
  hero: { kicker: string; title: string; emphasis: string; intro: string; image: string; imageAlt: string }
  marquee: string[]
  origin: { kicker: string; title: string; emphasis: string; body: string; image: string; imageAlt: string; stats: NosotrosStat[] }
  process: { kicker: string; title: string; emphasis: string; steps: NosotrosStep[] }
  values: { kicker: string; title: string; emphasis: string; items: NosotrosValue[] }
  quote: { text: string; author: string; image: string; imageAlt: string }
  visit: { title: string; text: string; image: string; imageAlt: string; cta: { label: string; to: string }[] }
}

export const NOSOTROS: NosotrosContent = { /* … */ }
```

- **Copy:** migrar el texto actual de las filas `page_sections` de `nosotros` (leerlas una vez) y/o reescribirlo con el dueño de marca. No inventar historia, fechas ni nombres (**BLOCKER**, ver §11).
- El módulo es la **única fuente** del contenido de la página; la página solo lo renderiza.

## 4. Interfaz propuesta (poster editorial)

Secciones, en orden, reutilizando `Container`, `Section`, `Kicker`, `Marquee`, `Seal`, `Button`, `Icon`:

1. **Page-cover poster** — `Breadcrumbs` + `Kicker index="01"` + `display-xl` con palabra en itálica (`<em>`), intro corta; a la derecha `IMG.fieldCrop` en `rounded-3xl` con `Seal` superpuesto y una card flotante de dato (como el hero de Home).
2. **Marquee** — cinta con `NOSOTROS.marquee` (p. ej. `Catuai 85+ · Amazonas · Piura · Comercio justo…`).
3. **Origen** (`Section number="02" pattern`) — split foto + texto; grid de 4 `stat` tiles (`10+ años`, `2 regiones`, `85+ SCA`, `100% peruano`) al estilo del bloque oscuro de Home.
4. **Proceso** (`Section tone="sand" number="03"`) — timeline horizontal/vertical de 4 pasos (cosecha selectiva → fermentado → secado al sol → tostado por lotes) con íconos + SVG de proceso; numeración translúcida de fondo.
5. **Valores** (`Section number="04"`) — grid de tarjetas *mini-poster* (Trazabilidad, Comercio justo, Calidad certificada, + uno nuevo) con ícono en tile `brand-900`/`accent-400`.
6. **Cita** — banda `rounded-3xl` con `IMG.quoteBanner` a sangre y `blockquote` en serif itálica superpuesto (texto en `cream` sobre overlay `brand-950/60`).
7. **CTA "¿Nos visitás?"** — bloque `brand-950` (como Home §06) con `IMG.events`/`IMG.businessCard`, botones a `/reservas` y `/tienda`.

Reglas del design plan: titular serif con `<em>` de acento, kickers indexados, numeración de sección translúcida, reglas `line` finas, `prefers-reduced-motion` respetado (marquee/sellos).

## 5. Imágenes

**Existentes (reutilizar, ya en `IMG`):** `fieldCrop`, `events`, `quoteBanner`, `businessCard`, `patternBeans`, `arcs`, `grain`, `sun`.

**Nuevas (SVG generados en el proyecto, se agregan a `IMG`):**

| Activo | Uso |
| --- | --- |
| `gen-origin-map.svg` | Mapa estilizado del Perú con puntos Amazonas/Piura (líneas finas `brand-800`/`accent`) — sección Origen |
| `gen-process-cherry.svg` | Ilustración cosecha selectiva — paso 1 del Proceso |
| `gen-process-ferment.svg` | Fermentación controlada — paso 2 |
| `gen-process-dry.svg` | Secado al sol — paso 3 |
| `gen-process-roast.svg` | Tostado por lotes — paso 4 |
| `gen-seal-altitude.svg` | Sello circular `1 200–1 900 msnm` (o texto de origen) para superponer |

Todos dibujados a mano (sin stock externo), `viewBox` limpio, `currentColor` cuando aplique, y servidos desde `public/img/`. Regla del design plan: fotos → `object-cover`, `loading="lazy"` (excepto hero), `alt` descriptivo real.

## 6. Archivos a crear / modificar

| Archivo | Acción |
| --- | --- |
| `src/content/nosotros.ts` | **crear** — contenido tipado estático |
| `src/pages/NosotrosPage.tsx` | **reescribir** — sin Supabase, sin loading/error; render del contenido |
| `src/lib/media.ts` | modificar — agregar los 6 SVG nuevos a `IMG` |
| `public/img/gen-origin-map.svg` | crear |
| `public/img/gen-process-*.svg` (4) | crear |
| `public/img/gen-seal-altitude.svg` | crear |
| `src/pages/admin/AdminContenidoPage.tsx` | modificar — quitar `nosotros` de `PAGE_LABEL` y de la pestaña de secciones |
| `supabase/migrations/2026…_0024_remove_nosotros_page_sections.sql` | crear — borrar secciones `nosotros` (opción recomendada) |
| `docs/03-architecture/03-adr.md` | modificar — agregar ADR-012 |
| `docs/00-governance/03-adr-index.md` | modificar — listar ADR-012 |
| `docs/11-seo-content/02-content-model.md` | modificar — anotar excepción `/nosotros` |
| `docs/MANIFEST.json` | modificar — conteo de md |

`src/data/content.ts` (`listPageSections`) y `usePageSections` **no se eliminan** (los usa el admin / otras páginas); solo se dejan de usar en `/nosotros`.

## 7. SEO y accesibilidad

- Mantener `useDocumentMeta` con `title`/`description` de marca.
- Opcional: JSON-LD `Organization` en la página (aprovecha que el contenido es estático; ver ADR-010).
- Jerarquía correcta: un solo `<h1>`, secciones con `<h2>`.
- Contraste AA con los tokens del design plan; foco visible `brand-600`; `aria-hidden` en decorativos (marquee, sellos, numeración).
- `prefers-reduced-motion` desactiva marquee/rotación de sellos.

## 8. Tests

- `src/content/nosotros.test.ts` — validar que el módulo tiene todas las secciones, arrays no vacíos y textos no vacíos (evita placeholders `TODO`).
- Test de render de `NosotrosPage` (RTL): renderiza el `h1` del hero y el CTA, **sin** mocks de Supabase (garantiza que no hay fetch). Reusar el patrón de los tests existentes.
- `npm run lint`, `npm run build`, `npm run test` en verde.

## 9. Verificación

1. `/nosotros` carga sin llamadas de red a Supabase (verificar en DevTools → Network: 0 requests a `page_sections`).
2. Responsive mobile/desktop; sin CLS por imágenes (dimensiones/aspect fijos).
3. Navegación por teclado y foco visible en CTAs.
4. `prefers-reduced-motion` respetado.
5. Lighthouse a11y/perf ≥ 95 en móvil (objetivo del design plan).

## 10. Pasos de implementación

1. Leer y fijar el copy real (o confirmarlo con el dueño) → `src/content/nosotros.ts`.
2. Crear los 6 SVG y registrarlos en `IMG`.
3. Reescribir `NosotrosPage.tsx` con el layout poster.
4. Ajustar `AdminContenidoPage` + migración `0024`.
5. ADR-012 + índices + content model + MANIFEST.
6. Tests, lint, build.

## 11. Blockers

- **BLOCKER: copy real de marca** (historia, fundador, fechas, cifras exactas). El plan define la estructura; los datos deben confirmarse. Las cifras actuales (`10+ años`, `2 regiones`, `85+ SCA`) provienen de Home y deben validarse.
- **BLOCKER: fotos propias del equipo/fundador** — hoy no existen; el diseño no depende de ellas (usa campo, eventos, tarjeta), pero sumarían autenticidad.

## 12. Fuera de alcance

- No se rediseñan otras páginas.
- No se elimina el modelo `pages`/`page_sections` ni el editor de `faq`.
- No se agregan animaciones pesadas ni librerías nuevas (solo CSS/SVG existentes).
