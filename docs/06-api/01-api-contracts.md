# API Contracts

## Queries
listProducts, getProductBySlug, listCategories, getCurrentUser, listMyOrders, getOrder, getReservation.

## Mutations
addCartItem, updateCartItem, removeCartItem, createOrder, createReservation, updateProfile, createAddress, requestPasswordReset, updatePassword.

## Auth recovery
- `requestPasswordReset(email)`: `supabase.auth.resetPasswordForEmail` con `redirectTo` fijo a `<origin>/restablecer`. Respuesta **genérica** (no revela si el correo existe).
- `updatePassword(password)`: `supabase.auth.updateUser({ password })`; requiere sesión de recuperación activa. Cierra la sesión tras el cambio. Ver `05-security/05-password-recovery-plan.md`.

## Admin
createProduct, updateProduct, updatePrice, updateInventory, updateOrderStatus, updateReservationStatus.

Cada contrato define input, output, auth, errors, idempotency y side effects.
