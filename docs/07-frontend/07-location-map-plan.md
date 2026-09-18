# Plan: Mapa de ubicación en `/contacto`

> **Estado:** implementado (2026-09-14).
> Complementa `07-frontend/05-design-plan.md` y `07-frontend/01-information-architecture.md`.

## 1. Estrategia

El mapa de Google Maps se integra en la **página de contacto** (`/contacto`), debajo de los canales de comunicación. Es la ubicación más natural: el usuario busca "¿dónde están?" → Contacto.

> **Actualización (2026-09-17):** se eliminó el formulario de contacto. `/contacto` pasó a ser una página **estática y moderna** con hero, canales (WhatsApp `+51 939 674 723`, planta y horario) y el mapa. Ya no hay email de contacto; el canal único es WhatsApp.

**¿Por qué no `/nosotros`?** La página de origen ya tiene 7 secciones (hero, marquee, origen, proceso, valores, cita, visita). Agregar un mapa la sobrecarga. Contacto es conciso y el mapa complementa los canales existentes.

**¿Por qué no `/ubicacion` (nueva)?** Una página nueva fragmenta la información de contacto. Mejor consolidar todo (formulario, canales, mapa) en un solo lugar.

## 2. Ubicación mostrada

El iframe embebe la **Planta de proceso de Chocolate** en Junín:

| Dato | Valor |
| --- | --- |
| Nombre | Planta de proceso de Chocolate |
| Coordenadas | -11.2533, -74.6368 |
| Región | Junín, Perú |
| iframe src | `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3913.1100725426095!2d-74.63681249999999!3d-11.2533125!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x910bc1a51271ac0d%3A0x6e56f85ea55275f9!2sPlanta%20de%20proceso%20de%20Chocolate!5e0!3m2!1ses!2spe!4v1789612086869!5m2!1ses!2spe` |

**Nota:** la dirección anterior (`Av. El Derby 254, Surco, Lima`) fue reemplazada por la planta en Junín.

## 3. Diseño de la sección del mapa

Debajo de la grid actual (formulario + canales), se agrega una sección full-width dentro del `Container`:

```
┌──────────────────────────────────────────────┐
│  Formulario          │  Canales (cards)       │
│  ...                 │  Dirección / Tel / Mail │
├──────────────────────────────────────────────┤
│  ┌─ Kicker ────────────────────────────────┐ │
│  │  06 / ENCONTRANOS                       │ │
│  │  Nuestra planta en Junín            │ │
│  │                                          │ │
│  │  ┌────────────────────────────────────┐  │ │
│  │  │                                    │  │ │
│  │  │        Google Maps iframe          │  │ │
│  │  │        rounded-2xl, border-line    │  │ │
│  │  │        aspect-[16/9] sm:aspect[21/9]│  │ │
│  │  │                                    │  │ │
│  │  └────────────────────────────────────┘  │ │
│  │                                          │ │
│  │  ┌──────────────┐ ┌──────────────────┐   │ │
│  │  │ Planta de    │ │ Link a Google    │   │ │
│  │  │ proceso de   │ │ Maps (fallback)  │   │ │
│  │  │ Chocolate    │ │                  │   │ │
│  │  └──────────────┘ └──────────────────┘   │ │
│  └──────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

**Estilo:**
- `Section` con `number="06" tone="sand"` y `pattern` (coherente con Home/Nosotros).
- Kicker: `ENCONTRANOS`.
- Título: `Nuestra planta` + emphasis `en Junín`.
- iframe: `rounded-2xl border border-line shadow-sm`, responsive con `aspect-[16/9]` mobile / `aspect-[21/9]` desktop.
- Debajo del mapa: dos tiles (`bg-white rounded-2xl border border-line p-5`):
  - Izquierda: nombre + dirección + coordenadas.
  - Derecha: link "Abrir en Google Maps" (`target="_blank"`, `rel="noopener noreferrer"`).

## 4. Responsive

| Breakpoint | Layout del mapa |
| --- | --- |
| `< sm` | `aspect-[16/9]`, ancho completo |
| `≥ sm` | `aspect-[21/9]`, ancho completo |

El mapa siempre es full-width dentro del `Container`. No se rompe en dos columnas.

## 5. Accesibilidad

- `title` obligatorio en el `<iframe>`: `"Ubicación de Sahava en Google Maps"`.
- Fallback: link "Abrir en Google Maps" con `target="_blank"` para usuarios sin JS o blockeadores de iframes.
- `loading="lazy"` en el iframe (ya viene en el embed).
- `allowfullscreen=""` y `referrerpolicy` (ya vienen en el embed).

## 6. Seguridad

- El iframe carga contenido de `google.com/maps` (dominio externo). No requiere CSP adicional (el sitio no tiene CSP estricto aún; ver `05-security/03-security-checklist.md`).
- `sandbox` no aplica porque necesitamos interacción completa del mapa.
- `referrerpolicy="strict-origin-when-cross-origin"` ya está en el embed.

## 7. Archivos a crear / modificar

| Archivo | Acción | Descripción |
| --- | --- | --- |
| `src/pages/ContactoPage.tsx` | modificar | Agregar sección del mapa con iframe, kicker, título y tiles informativos |
| `docs/07-frontend/07-location-map-plan.md` | crear | Este plan |
| `docs/MANIFEST.json` | modificar | Conteo de md |

**No se crea componente nuevo** — el mapa es estático y específico de `/contacto`. Si en el futuro se necesita en otra página, se extrae a `src/components/ui/GoogleMapEmbed.tsx`.

## 8. Verificación

1. `npm run lint` — sin errores.
2. `npm run build` — build exitoso.
3. `npm run test` — tests existentes pasan.
4. Verificar en browser:
   - Mapa visible debajo del formulario en `/contacto`.
   - Responsive: 16:9 en mobile, 21:9 en desktop.
   - Click en "Abrir en Google Maps" → nueva pestaña con coordinates correctas.
   - iframe carga (no bloqueado por extensiones en dev).
   - Foco visible en el link de fallback.
5. Verificar `title` del iframe en DevTools.

## 9. Dependencias

- Ninguna. El iframe es standalone (no requiere API key de Google Maps).

## 10. Siguientes pasos después de este plan
1. Modificar `ContactoPage.tsx` con la sección del mapa.
2. Lint + build + test.
3. Commit.
