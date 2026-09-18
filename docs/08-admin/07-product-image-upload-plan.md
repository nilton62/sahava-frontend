# Product Image Upload (Supabase Storage) Plan

## Objetivo
Permitir subir archivos de imagen desde `/admin` al crear/editar un producto, en lugar de pegar solo URLs. Las imágenes se almacenan en **Supabase Storage** y su URL pública se persiste en `product_images` vía el RPC existente `catalog_admin_set_product_images`.

## Contexto actual (gap)
- `AdminProductosPage` ya permite editar imágenes como `{ url, alt }` (URLs manuales) y persiste con `catalog_admin_set_product_images`.
- **No existe** bucket de Storage ni policies; no hay forma de subir archivos.
- `docs/05-security/03-security-checklist.md` marca "Storage policies" pendiente.

## Diseño

### 1. Backend (migración `0023_product_images_storage.sql`)
- Bucket `product-images`, **público para lectura** (storefront necesita mostrar imágenes sin auth), con límites:
  - `file_size_limit = 5 MB`
  - `allowed_mime_types = {image/jpeg, image/png, image/webp, image/avif}`
- Policies en `storage.objects`:
  - `select` público (bucket `product-images`).
  - `insert`/`update`/`delete` solo `authenticated` con `has_role(auth.uid(),'admin')`.
- Sin lógica de negocio en el cliente: la autoridad es la policy (Storage) + RPC (tabla `product_images`).

### 2. Data layer (`src/data/storage.ts`, nuevo)
- `validateImageFile(file)`: formato (JPG/PNG/WebP/AVIF) y tamaño (≤ 5 MB).
- `uploadProductImage(file)`: sube a `product-images/<timestamp>-<uuid>-<nombre-sanitizado>` y devuelve la URL pública.
- `removeProductImageByUrl(url)`: borra el objeto a partir de su URL pública (solo si pertenece al bucket).

### 3. UI (`AdminProductosPage`)
- Bloque "Imágenes" mejorado:
  - Botón **"Subir imágenes"** (input file múltiple, `accept` de imágenes).
  - Al seleccionar: valida, sube cada archivo y **agrega** `{ url, alt }` al field array (funciona en create y edit).
  - **Preview** (miniatura) por fila usando la URL.
  - Se mantiene el campo URL editable (fallback manual) y el botón quitar.
- Estados: `uploading` (deshabilita el botón y muestra spinner), errores por toast.
- La primera imagen es la portada (orden del array).

### 4. Flujo
1. Admin elige archivo(s) → validación cliente (UX) → `uploadProductImage` → URL pública.
2. La URL se agrega al formulario.
3. Al guardar: `create/updateProduct` → `setProductImages(productId, images)` (RPC existente).
4. El storefront lee `product_images.url` (pública) como hoy.

## Decisiones / límites
- **No** se borra el objeto de Storage al quitar una imagen del formulario antes de guardar, para no romper imágenes ya persistidas si el admin cancela. Limpieza de huérfanos = tarea de mantenimiento futura (BLOCKER).
- El path no depende del `product_id` (permite subir antes de crear el producto).
- Sin transformaciones de imagen (resize) en el MVP.

## Acceptance Criteria
- [ ] Crear producto subiendo imagen(es) desde el form persiste y se ve en storefront.
- [ ] Editar producto agrega/quita imágenes y persiste.
- [ ] Formatos/tamaño inválidos se rechazan con mensaje claro (cliente y bucket).
- [ ] `anon` no puede subir/borrar; solo `admin` (verificado).
- [ ] `npm run lint`, `npm run build`, `npm run test` en verde.

## Verificación
- DB: insertar/borrar objeto como `anon` → denegado; como `admin` → OK.
- Manual: crear producto con imagen y comprobar URL pública accesible.
