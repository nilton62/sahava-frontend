# Stock Display en Admin Productos

**Objetivo:** mostrar la cantidad de stock disponible de cada producto en `/admin` (Productos) para que el admin pueda ver el inventario sin cambiar de página.

## Contexto actual
- `AdminInventarioPage` ya muestra stock completo (disponible, reservado, físico, umbral, control, historial).
- `AdminProductosPage` NO muestra stock; solo: Producto, Categoría, Precio, Rol, Estado, Acciones.
- `useInventory()` retorna `InventoryEntry[]` con `stockQuantity`, `reservedQuantity`, `trackInventory`, `lowStockThreshold` — vinculado a cada producto por `productId`.

## Cambio propuesto

### 1. Nueva columna "Stock" en AdminProductosPage
- Importar `useInventory` y crear un mapa `inventoryByProductId` (productId → entry).
- Columna entre Precio y Rol, alineada a la derecha:
  - Si `trackInventory = true`: mostrar número disponible (`stockQuantity - reservedQuantity`) con color:
    - Rojo si ≤ 0 (sin stock).
    - Ámbar si ≤ `lowStockThreshold` (stock bajo).
    - Verde si > `lowStockThreshold` (OK).
  - Si `trackInventory = false` o sin entrada de inventario: mostrar "—" en gris.
- Ordenable por valor numérico (sin inventario = -1 para que quede al final).
- Badge del estado: "Stock bajo", "Sin stock", "OK" debajo del número.

### 2. Stat "Stock bajo" en el grid
- Nuevo stat con tono `danger` que cuente productos con `trackInventory = true` y `stockQuantity ≤ lowStockThreshold`.

### 3. Filtro "Stock bajo"
- Botón toggle "Stock bajo" en los filtros del PageToolbar (similar a AdminInventarioPage).

### 4. Stats actualizados
```
Productos | Activos | Sin precio | Destacados | Stock bajo
```

## No se modifica
- `AdminInventarioPage` — ya completo.
- `Product` type — no se añade campo; el stock se cruza con `useInventory`.
- Backend — sin cambios; `useInventory` ya retorna todo lo necesario.

## Verificación
- `npm run lint` limpio.
- `npm run build` sin errores.
- `npm run test` todos pasando.
