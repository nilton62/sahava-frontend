# Plan: Producto completo al crear (precio + inventario en un solo formulario)

## Problema

Al crear un producto en `/admin/productos`, el formulario solo captura datos del catálogo (nombre, SKU, slug, categoría, descripciones, imágenes, atributos, SEO). **Precio e inventario se gestionan en páginas separadas** (`/admin/precios` y `/admin/inventario`) después de la creación. Esto fuerza al admin a navegar a 3 páginas diferentes para publicar un producto funcional.

## Objetivo

Un solo formulario de "Crear producto" que incluya:
1. Datos del catálogo (campos existentes)
2. Precio inicial (regular, opcionalmente con precio de oferta y moneda)
3. Stock inicial (cantidad, si aplica control de inventario)

El producto se crea **publicado y con precio + stock** en una sola operación, listo para vender.

## Estado actual

| Paso | Hoy | Después |
|---|---|---|
| Crear producto | Form en `/admin/productos` → `createProduct()` (insert directo) | Form con precio + stock → `createProduct()` + RPCs de precio/inventario |
| Asignar precio | Navegar a `/admin/precios` → `upsertPrice()` | Incluido en el form de creación |
| Asignar stock | Navegar a `/admin/inventario` → `setStockQuantity()` | Incluido en el form de creación |
| **Total páginas** | **3** | **1** |

## Diseño del formulario

Se mantiene el modal existente. Se agregan 2 secciones colapsables al final del form:

```
┌─────────────────────────────────────────────┐
│  Crear producto                             │
├─────────────────────────────────────────────┤
│  [Sección: Datos del producto]              │
│  Nombre, SKU, Slug, Categoría, etc.        │
│  (campos existentes — sin cambios)          │
├─────────────────────────────────────────────┤
│  [Sección: Imágenes y atributos]            │
│  (campos existentes — sin cambios)          │
├─────────────────────────────────────────────┤
│  ▶ Precio  [toggle expandir]                │
│  ┌──────────────────────────────────────┐   │
│  │ Moneda: [PEN ▾]                      │   │
│  │ Precio regular: S/ 0.00              │   │
│  │ Precio de oferta: S/ 0.00 (opcional) │   │
│  └──────────────────────────────────────┘   │
├─────────────────────────────────────────────┤
│  ▶ Inventario  [toggle expandir]            │
│  ┌──────────────────────────────────────┐   │
│  │ ☑ Controlar inventario               │   │
│  │ Stock inicial: [0]                   │   │
│  │ Umbral de stock bajo: [5]            │   │
│  └──────────────────────────────────────┘   │
├─────────────────────────────────────────────┤
│  ☑ Publicado (visible en la tienda)        │
│  ☐ Destacado                               │
├─────────────────────────────────────────────┤
│              [Cancelar]  [Crear producto]   │
└─────────────────────────────────────────────┘
```

### Comportamiento

- **Secciones colapsables**: Precio e Inventario arrancan colapsados. Al expandir, revelan los campos. Si se dejan colapsados, no se crea precio ni fila de inventario (comportamiento actual).
- **Validación client-side**: `sale_amount <= regular_amount`, `stock >= 0`, moneda requerida si se ingresa precio.
- **Moneda**: default `PEN`, toggle `PEN`/`USD`. Si se elige USD, el input muestra `$/` en lugar de `S/`.
- **Stock inicial = 0**: crea la fila de inventario con `stock_quantity = 0` y `track_inventory = true`.
- **Check "Controlar inventario"**: si está desactivado, no se crea fila de inventario (el producto no tiene control de stock).

## Flujo de ejecución (backend)

```
1. insertProduct()           → products table (directo, como hoy)
2. setProductImages()        → RPC catalog_admin_set_product_images (si hay imágenes)
3. IF precio ingresado:
   upsertPrice()             → RPC catalog_admin_upsert_price
4. IF "controlar inventario" checked:
   registerInventory()       → RPC catalog_admin_register_inventory (con stock_quantity)
```

**Si falla paso 3 o 4**: el producto ya fue creado (paso 1). Se muestra toast de error parcial: "Producto creado, pero no se pudo guardar el precio/inventario. Editá el producto para completarlo." El producto queda visible en la lista.

**Nota**: No se crea una transacción de RPCs. La creación del producto es el paso principal; precio e inventario son best-effort. Esto es aceptable porque:
- El admin puede editar el producto después
- No hay cobro en la web (pago offline)
- La alternativa (RPC transaccional única) requiere modificar `create_product` en DB, lo cual es un cambio mayor con más riesgo

## Cambios requeridos

### Frontend

#### `src/pages/admin/AdminProductosPage.tsx`
- Agregar campos de precio al form: `currency`, `regularAmount`, `saleAmount`
- Agregar campos de inventario al form: `trackInventory`, `stockQuantity`, `lowStockThreshold`
- Agregar estado `expandedPrice` / `expandedInventory` para los toggles colapsables
- Modificar `onSubmit`: después de `createProduct()`, llamar `upsertPrice()` y `registerInventory()` si corresponde
- Agregar feedback de éxito parcial (toast warning si precio/inventario fallan pero producto se creó)

#### `src/lib/validation/catalog-admin.ts`
- Extender `productSchema` con campos opcionales de precio e inventario:
  ```
  currency: 'PEN' | 'USD' (default 'PEN')
  regularAmount: number >= 0 (optional)
  saleAmount: number >= 0 (optional, validated <= regularAmount)
  trackInventory: boolean (default true)
  stockQuantity: integer >= 0 (default 0)
  lowStockThreshold: integer >= 0 (default 5)
  ```

#### `src/data/catalog.ts`
- No hay cambios necesarios: `upsertPrice()` y `registerInventory()` ya existen y están exportados.

### Backend

- **Sin cambios en DB**: los RPCs existentes (`catalog_admin_upsert_price`, `catalog_admin_register_inventory`) ya soportan lo necesario.
- `catalog_admin_upsert_price`: idempotente, crea o actualiza fila de precio por `product_id + currency`.
- `catalog_admin_register_inventory`: crea fila de inventario con valores iniciales (si la fila ya existe, el RPC actualiza — verificar).

### Docs

- Actualizar `docs/08-admin/04-catalog-crud-plan.md` línea 26: marcar "precio inicial opcional" como implementado.
- Actualizar `docs/06-api/01-api-contracts.md` si se añade algún parámetro nuevo.

## Acceptance Criteria

- [ ] Crear producto con precio regular ingresa la fila en `product_prices`
- [ ] Crear producto con precio de oferta valida `sale <= regular`
- [ ] Crear producto sin precio no crea fila en `product_prices` (comportamiento actual preservado)
- [ ] Crear producto con "controlar inventario" + stock inicial crea fila en `inventory`
- [ ] Crear producto sin "controlar inventario" no crea fila en `inventory`
- [ ] Stock inicial = 0 es válido
- [ ] Si precio/inventario fallan pero producto se creó, toast de warning (no error bloqueante)
- [ ] El form de edición (`updateProduct`) también puede modificar precio e inventario
- [ ] Moneda PEN/USD funciona correctamente en los campos de precio
- [ ] Responsive: secciones colapsables funcionan en mobile
- [ ] `npm run lint`, `npm run build`, `npm run test` en verde

## Tests

### Unit (Vitest + RTL)
- Validación: `saleAmount > regularAmount` muestra error
- Validación: `stockQuantity < 0` muestra error
- Submit con precio crea llamada a `upsertPrice`
- Submit con stock crea llamada a `registerInventory`
- Submit sin precio no llama a `upsertPrice`
- Submit sin "controlar inventario" no llama a `registerInventory`
- Toast de warning cuando precio/inventario fallan pero producto se creó

### Manual (Supabase)
- Verificar fila en `product_prices` después de crear con precio
- Verificar fila en `inventory` después de crear con stock
- Verificar que producto sin precio no tiene fila en `product_prices`

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Precio/inventario fallan después de crear producto | Toast warning + producto sigue editable |
| `registerInventory` falla si la fila ya existe | Verificar behavior del RPC; si inserta, usar `upsert` o catch el error |
| Form se vuelve demasiado largo | Secciones colapsables; precio e inventario son opcionales |
| performance de 3 llamadas en cascade | Secuencial (await), total < 2s esperado |

## Dependencias

- Ninguna migration nueva necesaria
- RPCs existentes: `catalog_admin_upsert_price` (0017), `catalog_admin_register_inventory` (0021)
- Componentes UI existentes: `Modal`, `Field`, `Input`, `Select`, `Button`, `useToast`

## Definition of Done

Según `14-delivery/02-definition-of-done.md`: typecheck + lint + tests + build en verde; smoke test manual de crear producto completo; docs actualizadas.
