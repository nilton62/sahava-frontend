# Plan: Botón flotante de WhatsApp

## Objetivo
Agregar un botón flotante (FAB) de WhatsApp en la esquina inferior derecha del sitio público. El botón abre un enlace `wa.me` con un mensaje predefinido y el número de Sahava. Solo visible en páginas públicas (no en admin ni /cuenta).

## Contexto
- **Integración existente:** `docs/09-integrations/01-integrations.md` — WhatsApp es canal de contacto; el agente abre `wa.me`; el estado vive en `orders`.
- **Uso actual:** solo en `AdminPedidosPage.tsx` (links internos para contactar clientes).
- Número de WhatsApp de Sahava definido: `51939674723`; se parametriza como constante centralizada.

## Alcance

### 1. Icono WhatsApp
- **Archivo nuevo:** `public/img/whatsapp.svg`
- SVG inline del logo de WhatsApp (verde `#25D366`), viewBox `0 0 24 24`.
- Alternativa: usar el ícono de la librería de íconos existente (`name="message-circle"` o similar) con color verde si no se quiere un SVG externo. Pero el logo de WhatsApp es más reconocible.

### 2. Constante del número
- **Archivo:** `src/lib/constants.ts` (nuevo o existente)
- `WHATSAPP_PHONE` = `'51939674723'`
- `WHATSAPP_MESSAGE` = `'Hola, me interesa su café y cacao de especialidad. Quiero más información.'`
- Centralizar para que se pueda cambiar en un solo lugar.

### 3. Componente `WhatsAppButton`
- **Archivo nuevo:** `src/components/ui/WhatsAppButton.tsx`
- Renderiza un `<a>` con:
  - `href` = `https://wa.me/{WHATSAPP_PHONE}?text={encodeURIComponent(WHATSAPP_MESSAGE)}`
  - `target="_blank"` / `rel="noopener noreferrer"`
  - `aria-label="Contactar por WhatsApp"`
  - SVG del logo de WhatsApp o ícono `message-circle` con color `#25D366`
- Clases: `fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 sm:bottom-8 sm:right-8`
- `pointer-events-auto` (por si el padre tiene `pointer-events-none`)
- Oculto en admin/account (controlado por `RootLayout`, no por media query)

### 4. Integración en `RootLayout.tsx`
- **Archivo:** `src/components/layout/RootLayout.tsx`
- Agregar `<WhatsAppButton />` al final del `<div className="flex min-h-svh flex-col">`, después de `<Footer />`.
- Solo se renderiza en páginas públicas (ya que `RootLayout` solo envuelve rutas públicas).

### 5. No se modifica
- **No hay migración** (sin DB).
- **No hay cambios en admin** ni en `/cuenta`.
- **No hay cambios en Header/Footer**.

## Archivos a crear/modificar

| Archivo | Acción | Descripción |
|---|---|---|
| `public/img/whatsapp.svg` | crear | SVG logo WhatsApp verde |
| `src/lib/constants.ts` | crear (o agregar) | `WHATSAPP_PHONE`, `WHATSAPP_MESSAGE` |
| `src/components/ui/WhatsAppButton.tsx` | crear | Componente FAB |
| `src/components/layout/RootLayout.tsx` | modificar | Importar + renderizar `<WhatsAppButton />` |
| `docs/09-integrations/03-whatsapp-button-plan.md` | crear | Este plan |

## Verificación
1. `npm run lint` — sin errores.
2. `npm run build` — build exitoso.
3. `npm run test` — tests existentes pasan.
4. Verificar en browser:
   - Visibile en `/`, `/tienda`, `/producto/cafe-gourmet`, `/contacto`, etc.
   - No visible en `/admin/*` ni `/cuenta/*`.
   - Click → abre `wa.me/{phone}?text={message}` en nueva pestaña.
   - Focus visible con `Tab` → ring de enfoque accesible.
   - Responsive: tamaño adecuado en mobile y desktop.
   - Z-index: no superpuesto por toasts (z-[60]) ni modales (z-50).
5. Verificar `aria-label` para accesibilidad.

## Dependencias
- **Número WhatsApp:** `51939674723` (confirmado).

## Siguientes pasos después de este plan
1. Crear `public/img/whatsapp.svg` (SVG inline o archivo).
2. Crear/actualizar `src/lib/constants.ts` con los valores de WhatsApp.
3. Crear `src/components/ui/WhatsAppButton.tsx`.
4. Modificar `src/components/layout/RootLayout.tsx`.
5. Lint + build + test.
6. Commit.
