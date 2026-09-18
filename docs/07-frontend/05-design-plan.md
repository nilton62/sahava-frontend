# Design Plan — Sistema visual poster (light)

> **Estado:** propuesto. Complementa `07-frontend/02-ui-architecture.md` (design system base).
> Es la especificación visual para ejecutar el rediseño: paleta clara, tipografía editorial y lenguaje tipo *poster* moderno, usando los recursos reales de `public/img/` y activos generados en SVG.

## 1. Objetivo

Definir un lenguaje visual único, moderno y en clave *poster editorial* sobre un fondo **claro** (papel crema), optimizado para legibilidad, contraste AA y carga rápida.

- La marca es café y cacao del Perú: el diseño debe sentirse **cálido, artesanal pero contemporáneo** (no "rústico"; sí **editorial**).
- Todo lo oscuro pasa a ser acento puntual (bandas, sellos, footer), no el fondo del sitio.
- Las fotos reales de `public/img/` son el corazón visual; el diseño se organiza para **darles protagonismo**.
- Se pueden generar activos complementarios (SVG/CSS) para texturas, patrones y sellos.

## 2. Concepto: "Poster de origen"

Analogía: cada sección es un **cartel** sobre papel claro con:

- **Jerarquía tipográfica grande** (titular serif, palabras en itálica de acento).
- **Kickers indexados** (`01 / Café · Amazonas`).
- **Numeración translúcida** de sección (números de poster gigantes).
- **Composición asimétrica** con elementos superpuestos (sello, photo, titular).
- **Sellos** (badge circular con texto rotado: `100% peruano · 85+ SCA`).
- **Reglas finas** (`1px`, `line`) y **aire** (spacing generoso).
- **Banda marquee** con nombres de productos en serif itálica.

Regla de oro: **el blanco/crema es el papel; cada card o bloque es un mini-poster.**

## 3. Fundamentos técnicos

| Aspecto | Decisión |
| --- | --- |
| Base | `cream #fbf7f0` (papel), alternancia de bandas `white` y `sand #f2e9dc` |
| Tinta | `ink #2b1d12`, texto secundario `ink-soft #4a3a2b`, terciario `mute #8a7a68` |
| Acordes de color | `brand` (marrón) como estructura, `accent` (ámbar) como acción/destacado, `green-50/red-50/blue-50` para estados semánticos |
| Oscuro | Solo `brand-950` en footer, sellos y micro-bandas (nunca > 25% de la pantalla) |
| Radio | `rounded-2xl` cards, `rounded-3xl` imágenes, botones `rounded-full` |
| Sombras | Muy suaves (`shadow-sm`), elevación marcada por bordes `line` |
| Marco | Reglas `line` `1px` + `outline` decorativa en sellos/multimedia |
| Tipografía display | Serif (Georgia/`--font-display`); opcional cargar *Fraunces* self-hosted |
| Tipografía de cuerpo | System sans (`--font-sans`) |

## 4. Paleta clara (tokens finales)

Se mantienen los tokens de `src/index.css` y se **fijan reglas de uso** para lograr el look claro:

```css
--color-cream:     #fbf7f0;  /* papel principal */
--color-sand:      #f2e9dc;  /* banda secundaria / cards sobre cream */
--color-white:     #ffffff;  /* cards, modales, tablas */
--color-ink:       #2b1d12;  /* titulares y text-primary */
--color-ink-soft:  #4a3a2b;  /* cuerpo */
--color-mute:      #8a7a68;  /* metadatos (mín. para texto pequeño ≥ 4.5:1 es AA en crema) */
--color-line:      #e6dbc9;  /* bordes y reglas */

--color-brand-800: #5f3f25;  /* CTA primario / enlaces */
--color-brand-950: #291a10;  /* bandas oscuras acotadas */
--color-accent-400:#e5b434;  /* destaque display (fondos claros) */
--color-accent-500:#d69a24;  /* CTA accent */
```

**Reglas de uso:**
1. `mute` solo para texto ≥ 14px en fondos claros; iconos decorativos sí.
2. `brand-800` > `brand-600` para enlaces (contraste AA sobre `cream`).
3. Estados semánticos siempre con fondo `*-50` (soft) y texto fuerte (`success #2f7d4f`, etc.).
4. Fondos de alta tonalidad (`brand-900/950`) solo en footer, CTA band y sellos.

## 5. Tipografía poster

Escala de titulares (display serif, medium tigh tracking):

| Rol | Tamaño | Uso |
| --- | --- | --- |
| `display-xl` | `clamp(3.25rem, 8vw, 5rem)` | Hero y page-cover |
| `display-lg` | `clamp(2.5rem, 6vw, 3.5rem)` | Título de sección |
| `display-md` | `clamp(2rem, 4vw, 2.5rem)` | Card poster / CTA |
| `kicker` | `0.75rem` uppercase, tracking `0.18em` | Kicker indexado `01 / Café` |
| `número de sección` | `6rem–10rem` translucent, `opacity 0.08` | Numeración de poster de fondo |

Trucos del estilo poster (usar con moderación):
- Palabra clave del titular en **itálica** con color `brand-700` o `accent-500`.
- Kicker con formato `01 / CAFÉ · AMAZONAS —` con regla horizontal.
- Marquee (banda en movimiento suave, `prefers-reduced-motion` respetado) con nombres `Catuai 85 · Chocolató · Nibs · Pergamino…`.
- Sellos circulares girando levemente sobre imágenes.

## 6. Layout / patrones de sección

Definir como templates reutilizables:

1. **Page-cover poster**: kicker + titular grande + texto corto a la izquierda; a la derecha imagen `rounded-3xl` con sello superpuesto (como el hero actual de Home).
2. **Banda alternada** `cream → white → sand` con numeración translúcida de fondo.
3. **Grid editorial de productos**: cards *poster* (imagen `aspect-square` arriba, nombre serif, price en tab `accent`, índice `01`).
4. **Split con estadísticas**: dos columnas con foto + 4 stat tiles.
5. **CTA band**: bloque `brand-950` acotado (footer visual del contenido) con imagen lateral.
6. **Marquee**: cinta superior/inferior entre secciones.

## 7. Mapa de recursos `public/img/` por sección

| Recurso | Sección | Uso |
| --- | --- | --- |
| `Sahava-logo-blanco-removebg-preview.png` | Header (menú), Footer, Login | Logotipo sobre fondos oscuros; en header mantener versión **clara** (dark/ink) |
| `Campo-cultivo.png` | Home hero, Nosotros | Foto principal de campo / portada |
| `Eventos sahava.png` | Home CTA degustación | Banda de reserva |
| `reserva header.png` | Reservas | Encabezado de página |
| `El-tiempo-…jpg` | Nosotros | Banner de cita (frase del campo) |
| `tarjeta-de-presentacion-black.jpg` | Nosotros CTA | Tarjeta de presentación |
| `Café Gourmet catuai… tostado medio` | Catuai 85 · 1kg | Foto de producto |
| `Café Gourmet catuai… achocolatado` | Tostado y molido 250g | Foto de producto |
| `Café Gourmet.png` | Caturra lavado | Foto de producto |
| `Café orgánico en pergamino 25 kilos.jpeg` | Pergamino 25kg | Foto de producto |
| `wmremove-transformed-4.png` | Café en grano 500g | Foto de producto (recorte transparente) |
| `Cacao criollo Orgánico.png` | Granos de cacao 1kg | Foto de producto |

> Regla: **toda foto → `object-cover`**, `rounded-2xl/3xl`, `loading="lazy"` (excepto el hero), y `alt` descriptivo real (no “imagen”).

## 8. Activos generados (SVG/CSS) para complementar

Si una sección necesita textura, sello o patrón, se **generan como SVG dentro del proyecto** (no fotos binarias), servidos desde `public/img/`:

| Activo (propuesto) | Formato | Uso |
| --- | --- | --- |
| `gen-grain.svg` | SVG noise (`feTurbulence`) | Textura de papel en hero/CTA band, `opacity 0.04` |
| `gen-pattern-beans.svg` | SVG seamless | Fondo decorativo translúcido de secciones de cacao/café |
| `gen-arcs.svg` | SVG geometría fina | Arcos concéntricos para sellos/hero |
| `gen-sun.svg` | SVG estilizado | Sol/semilla minimalista en footer o login |
| Monograma SVG | CSS-inline | Sello circular `100% PERUANO` con `textPath` |

Estos activos son dibujados a mano (stock no externo) y se referencian igual que las fotos:
`/img/gen-grain.svg`, etc.

## 9. Header / menú (logo)

- **Menú con logo**: en header claro usar el monograma `bean` + wordmark **Sahava** (texto serif); en estado **sticky** de scroll invertir a fondo `cream/80` + `backdrop-blur`.
- En footer y login: `Sahava-logo-blanco-removebg-preview.png`.
- Favicon / app icon: `/img/icon.png` (192×192) referenciado en `index.html` como `rel="icon"` y `apple-touch-icon`.

## 10. Accesibilidad y rendimiento

- **Contraste AA** (texto ≥ 4.5:1, grande ≥ 3:1) en toda paleta clara; verificar `mute` y `accent-300` solo decorativo.
- `prefers-reduced-motion`: desactivar marquee/rotaciones de sello.
- Imágenes: `alt` real, `loading="lazy"`, `sizes` en grids, formato `.png/jpeg` optimizado (paso a `avif/webp` en build).
- Foco visible `brand-600` ya definido; mantener.
- Objetivo de peso de imagen hero ≤ 350 KB y productos ≤ 150 KB por URL.

## 11. Prioridad de implementación

1. **Fundación**: aplicar reglas de paleta/tipografía (sección 4–6) al conjunto base.
2. **Header/footer** con logo + marquee intro.
3. **Hero poster** y **grid editorial de productos** (Home + Tienda).
4. **Page-cover** en Categoria/Producto (breadcrumbs + sello).
5. **CTA band y sellos** en Reservas/Nosotros/Contacto.
6. **Activos generados** SVG de la sección 8.
7. Auditoría de contraste con Lighthouse/axe.

## 12. Definition of Done del rediseño

- Todas las pantallas del IA (`07-frontend/01-information-architecture.md`) usan los tokens de las secciones 4–5.
- Cada foto del mapa (sección 7) está en su sección, con `alt` real y `lazy`.
- Contraste AA verificado; Lighthouse ≥ 95 en a11y y perf en móvil.
- Las reglas de "browser no autoridad" siguen intactas (es rediseño visual, no funcional).