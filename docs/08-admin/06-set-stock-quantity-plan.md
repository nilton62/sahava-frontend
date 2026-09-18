# Editar Stock Directo

**Objetivo:** permitir al admin asignar una cantidad de stock exacta (no solo sumar/restar) desde `/admin/inventario`.

## Contexto actual
- `AdminInventarioPage` tiene "Ajustar stock" (delta signado: sumar/restar N unidades) y "Configurar control" (activar/desactivar tracking, umbral).
- No existe forma de **asignar** un stock directo (ej.: corregir a 50 unidades exactas).
- El admin tiene que calcular el delta manualmente (50 - actual), lo que es propenso a errores.

## Cambio propuesto

### 1. Nueva RPC: `catalog_admin_set_stock_quantity`
- `p_product_id uuid`, `p_new_quantity integer >= 0`, `p_reason text`
- Requiere rol admin (igual que las demás RPCs de catálogo)
- Calcula el delta internamente (`new_quantity - stock_quantity actual`)
- Si `stock_quantity - reserved_quantity + delta < 0`, rechaza (no puede bajar de lo reservado)
- Registra `stock_movement` con tipo `adjustment`
- Retorna fila de inventory actualizada

### 2. Frontend
- Nueva función `setStockQuantity(productId, newQuantity, reason)` en `data/admin.ts`
- Nueva schema `setStockSchema` en `validation/catalog-admin.ts` (quantity + reason)
- Botón "Editar stock" (icono `edit-3`) en acciones de `AdminInventarioPage`
- Modal con: stock actual, stock físico, reservado, campo para cantidad nueva, motivo

### 3. Migración
- `20260914050000_0020_set_stock_quantity.sql`: función `catalog_admin_set_stock_quantity` + permisos

## No se modifica
- `catalog_admin_adjust_inventory` (existente, para sumar/restar)
- `AdminProductosPage` (solo lectura de stock)
- Tipos existentes

## Verificación
- DB: service_role OK, anon ACCESO_DENEGADO
- `npm run lint` limpio, `npm run build` OK, `npm run test` verde
