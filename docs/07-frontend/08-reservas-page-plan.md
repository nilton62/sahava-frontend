# Plan: Página `/reservas` — landing de conversión

> **Estado:** implementado (2026-09-17).
> Complementa `07-frontend/05-design-plan.md` (sistema visual poster), `07-frontend/01-information-architecture.md` y `07-frontend/06-nosotros-page-plan.md` (patrón de contenido estático + `src/content/`).
> **Objetivo central:** convertir `/reservas` de un formulario con un párrafo introductorio en una **landing editorial de conversión** (estilo poster), que cuente la experiencia, use las fotos reales `*reserva*` de `public/img/` y maximice reservas completadas.

> **Implementación (2026-09-17):** `src/content/reservas.ts`, `ReservasPage.tsx` reescrita, `IMG.eventoReserva`/`IMG.eventoReservaAlt`, íconos `music`/`field`, tests `reservas.test.ts` + `ReservasPage.test.tsx`. Decisión aplicada: la landing es visible para anónimos y el **gating por sesión se movió al formulario** (antes reemplazaba toda la página), maximizando el impacto de conversión. `lint` + `build` + `test` en verde (73 tests).

## 1. Objetivo y KPIs

| Objetivo | Métrica (objetivo) |
| --- | --- |
| Aumentar reservas completadas | +30 % tasa de envío del formulario (visita → reserva) |
| Reducir fricción | ≤ 2 campos por fila, scroll al CTA ≤ 1 pantalla en móvil |
| Transmitir la experiencia | Tiempo en página ≥ 60 s; scroll ≥ 75 % en móvil |
| Coherencia de marca | 100 % de tokens del design plan; contraste AA |

La página debe responder en 5 segundos: **qué es** (un ritual de café y cacao con música en vivo), **por qué reservar** (plazas limitadas, experiencia íntima) y **cómo** (formulario visible y anclado).

## 2. Decisión: contenido estático + formulario funcional

- El **copy de marketing** (hero, beneficios, historia, experiencia, escasez) es **estático** en un módulo tipado `src/content/reservas.ts`, siguiendo el patrón de `src/content/nosotros.ts` (ver ADR-012). No se lee de `page_sections`.
- El **formulario de reserva sigue siendo funcional** (no es contenido): mantiene `createReservation` (`src/data/account.ts`), validación Zod, estados de carga/éxito/error, gating por sesión y confirmación. **No se toca la lógica de negocio ni la DB.**
- Consecuencia: se elimina el estado `Skeleton`/`ErrorState` del contenido editorial; el formulario conserva su propio estado.

## 3. Copy mejorado (conversion-oriented)

El texto base del dueño se reescribe con jerarquía de conversión (gancho → beneficio → prueba → urgencia → acción). Los emojis se reemplazan por `Icon` del design system para consistencia visual.

### 3.1 Hero
- **Kicker:** `Reservas · Experiencia Sahava`
- **Titular (`display-xl`):** `¿Un` **`café`** `?` — con `café` en itálica `accent-500` (gancho, estilo poster).
- **Subtítulo:** "Desde nuestra finca hasta tu mesa, llevamos el alma del café peruano directo a tu taza."
- **CTA primario:** `Reservar mi mesa` → ancla `#reservar` (scroll suave al formulario).
- **Microcopy de confianza (bajo el CTA):** "Confirmación en menos de 24 h · Plazas limitadas".

### 3.2 Marquee
`Música en vivo` · `Artistas locales` · `Cacao artesanal` · `Finca propia` · `Espacio íntimo` · `Postres exclusivos`

### 3.3 Ritual (propuesta de valor)
- **Kicker:** `La experiencia`
- **Titular:** `No es solo un café:` **`es un ritual`**
- **Cuerpo:** "Música tranquila, artistas locales y el mejor cacao del país. Un espacio cálido pensado para bajar el ritmo y disfrutar sin apuro."

### 3.4 Mucho más que un café (beneficios)
Grid de 5 tarjetas *mini-poster* (ícono + título + texto):

| Ícono | Título | Texto |
| --- | --- | --- |
| `music` | Música en vivo | Artistas locales tocando en un formato íntimo y cercano. |
| `bean` | Cacao artesanal | Bebidas de cacao y postres exclusivos, hechos en casa. |
| `leaf` | Espacio relajante | Un rincón cálido, ideal para desconectar de la rutina. |
| `field` | Directo de la finca | Producto propio, sin intermediarios: del productor a tu mesa. |
| `users` | Atención personalizada | Te acompañamos para que cada visita sea tu experiencia. |

> Si el design system no tiene `music`/`field`, agregarlos a `src/components/ui/Icon.tsx` (o reutilizar `coffee`, `bean`, `leaf`).

### 3.5 Historia (desde nuestra tierra, con amor)
- **Kicker:** `Nuestro origen`
- **Titular:** `Desde nuestra tierra,` **`con amor`**
- **Cuerpo:** "Somos Sahava Perú: cultivamos y procesamos nuestro propio cacao en la selva peruana. Cada taza cuenta una historia real, con raíces profundas en la tierra y notas suaves de tradición."
- **Imagen:** `Campo-cultivo.png` (finca) con `Seal` superpuesto.

### 3.6 Imagina la experiencia
- **Kicker:** `Vivilo`
- **Titular:** `Imagina sentarte` **`aquí`**
- **Cuerpo:** "Un espacio cálido, rodeado de aromas a cacao y música en vivo interpretada por artistas de verdad. Eso es Sahava."
- **Galería:** `evento-reserva.png` + `evento-1-reserva.png` (grid editorial, `rounded-3xl`, `loading="lazy"`).

### 3.7 Urgencia + formulario
- **Kicker:** `Tu mesa te espera`
- **Titular:** `Asegura` **`tu lugar`**
- **Cuerpo:** "Las reservas son limitadas para mantener la experiencia íntima y auténtica. Reservá hoy y disfrutá de una tarde de sabor, música y calma."
- **Formulario** (bloque `#reservar`): los campos actuales (fecha, horario, personas, nombre, email, teléfono, notas) + CTA `Reservar mi mesa`.

### 3.8 Cierre
- **Info práctica:** conservar los 4 tiles (fechas, duración, grupos, confirmación).
- **Dudas:** banda `brand-950` con WhatsApp (`WHATSAPP_PHONE`) y correo.
- **Banda CTA final** (opcional): "¿Todavía con dudas?" → WhatsApp.

## 4. Estructura de la landing (orden)

```
1. Page-cover poster   Breadcrumbs + Kicker + "¿Un café?" + intro + CTA + foto reserva header + Seal
2. Marquee             cinta con los diferenciales
3. Ritual              split: texto "es un ritual" + foto evento-reserva
4. Beneficios          grid 5 tarjetas mini-poster (íconos)
5. Historia            split: foto Campo-cultivo + "Desde nuestra tierra, con amor"
6. Imagina             galería 2 fotos evento + texto
7. Urgencia + Form     "Asegura tu lugar" + formulario #reservar
8. Info práctica       tiles + dudas (WhatsApp/correo)
9. CTA final           banda brand-950 (opcional)
```

Reglas del design plan: titular serif con `<em>` de acento, kickers indexados (`01 / RESERVAS`), numeración de sección translúcida, reglas `line`, `rounded-2xl/3xl`, `prefers-reduced-motion` respetado.

## 5. Imágenes

Se reutilizan los recursos existentes; se agregan a `IMG` (`src/lib/media.ts`) los tres con nombre `reserva`:

| Archivo | `IMG` key | Dimensiones | Uso |
| --- | --- | --- | --- |
| `reserva header.png` | `reservationHeader` *(ya existe)* | 375×666 (retrato) | Hero / page-cover |
| `evento-reserva.png` | `eventoReserva` *(nuevo)* | 600×600 | Sección Ritual + galería |
| `evento-1-reserva.png` | `eventoReservaAlt` *(nuevo)* | 600×600 | Galería "Imagina" |
| `Campo-cultivo.png` | `fieldCrop` *(ya existe)* | — | Sección Historia |
| `Eventos sahava.png` | `events` *(ya existe)* | — | Opcional galería/CTA |

Reglas: `object-cover`, `rounded-3xl`, `loading="lazy"` (excepto hero), `alt` descriptivo real, dimensiones/aspect fijos para evitar CLS.

## 6. Archivos a crear / modificar

| Archivo | Acción |
| --- | --- |
| `src/content/reservas.ts` | **crear** — copy tipado estático (`ReservasContent`) |
| `src/pages/ReservasPage.tsx` | **reescribir** — landing poster + formulario existente intacto |
| `src/lib/media.ts` | modificar — agregar `eventoReserva`, `eventoReservaAlt` |
| `src/components/ui/Icon.tsx` | modificar — agregar `music`/`field` si faltan |
| `src/content/reservas.test.ts` | **crear** — validar secciones no vacías |
| `docs/07-frontend/08-reservas-page-plan.md` | **crear** — este plan |
| `docs/MANIFEST.json` | modificar — recalcular `markdown_files` al total real |

`createReservation`, el schema Zod y el flujo de confirmación **no se modifican**.

## 7. SEO y accesibilidad

- `useDocumentMeta` con `title: 'Reservas'` y description orientada a conversión ("Reservá tu mesa para una experiencia de café y cacao con música en vivo. Plazas limitadas.").
- Un solo `<h1>`; cada sección con `<h2>`; CTA como `<a href="#reservar">` con foco visible.
- Contraste AA; `aria-hidden` en decorativos (marquee, sellos, numeración).
- `prefers-reduced-motion` desactiva marquee y scroll suave animado.
- Imágenes con `alt` real y `lazy` (hero no).
- Scroll a `#reservar` respeta `scroll-margin-top` por el header sticky.

## 8. Palancas de conversión (CRO)

1. **CTA único y repetido:** "Reservar mi mesa" en hero y en el formulario (mismo verbo).
2. **Ancla directa:** el CTA del hero salta al formulario (`#reservar`), sin recargar.
3. **Escasez honesta:** "plazas limitadas" respaldada por la experiencia íntima (no falsa urgencia).
4. **Prueba social / beneficio:** beneficios concretos antes del formulario.
5. **Microcopy de confianza:** confirmación < 24 h, sin costo de reserva.
6. **Mobile-first:** formulario a un scroll; campos táctiles y `inputmode` correctos (`tel`, `email`, `numeric`).
7. **Fricción mínima:** mantener 7 campos; evaluar mover `notes` a opcional colapsado (ver §11).

## 9. Tests

- `src/content/reservas.test.ts` — secciones presentes, arrays no vacíos, sin placeholders `TODO`.
- Test de render (RTL): el `h1` del hero y el botón "Reservar mi mesa" aparecen; el formulario sigue funcionando sin mocks nuevos de Supabase.
- `npm run lint`, `npm run build`, `npm run test` en verde.

## 10. Verificación

1. `/reservas` renderiza la landing completa en móvil y desktop.
2. CTA del hero hace scroll a `#reservar` (con header sticky, sin tapar el título).
3. El formulario crea reservas reales (login) y muestra confirmación.
4. Sin CLS por imágenes; `lazy` correcto.
5. Navegación por teclado y foco visible en todos los CTA.
6. Lighthouse a11y/perf ≥ 95 en móvil.

## 11. Blockers

- **BLOCKER: sede/venue de la reserva.** El copy actual dice "Surco, Lima"; el plan de ubicación (`07-location-map-plan.md`) fija la planta en **Junín** y el negocio en **Lurín**. El hero y "info práctica" deben usar la dirección real. Confirmar con el dueño.
- **BLOCKER: horarios reales.** Hoy "Lun a sáb, mañana y tarde" es un supuesto; confirmar días, franjas y capacidad por franja.
- **BLOCKER: testimonios reales.** La sección de prueba social (§3) requiere reseñas verificables; si no hay, omitir (no inventar).
- **BLOCKER: tarifa/costo de la experiencia.** Si la reserva tiene costo o consumo mínimo, debe indicarse antes del formulario (transparencia = conversión).
- **BLOCKER: correo de contacto.** Hoy `reservas@sahava.pe`; confirmar buzón operativo.

## 12. Pasos de implementación

1. Confirmar copy final y blockers §11 con el dueño.
2. Crear `src/content/reservas.ts` (tipado, estático).
3. Registrar `eventoReserva`/`eventoReservaAlt` en `IMG`; agregar íconos faltantes.
4. Reescribir `ReservasPage.tsx`: secciones poster + formulario existente bajo `#reservar`.
5. Ajustar `useDocumentMeta`.
6. Tests de contenido/render; `lint` + `build` + `test`.
7. Actualizar `MANIFEST.json`.

## 13. Fuera de alcance

- No se cambia el modelo de datos, RLS ni el flujo de reservas (`06-api/04-reservation-workflow.md`).
- No se agregan librerías nuevas (solo CSS/SVG/React Router existentes).
- No se rediseñan otras páginas.
- No se crea editor de contenido para `/reservas` (es estático, como `/nosotros`).
