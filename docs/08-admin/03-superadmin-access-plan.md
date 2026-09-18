# Superadmin Access Plan

## Objetivo
Todo login exitoso con la cuenta `perusahava@gmail.com` termina en el panel de administración superadmin (`/admin`). Solo ese correo puede tener privilegios `admin`. El superadmin **no tiene cuenta ni acceso de cliente**: nunca llega al panel `/cuenta`; al pulsar el icono de cuenta en el frontend va a `/admin`. La autoridad es la base de datos, nunca la UI.

## Contexto
- Referencias: `05-security/02-auth-authorization.md`, `07-frontend/01-information-architecture.md`, `08-admin/01-admin-architecture.md`, `03-architecture/03-adr.md` (Server authority, RLS).
- **Ya impuesto en backend** (migrations `0013`→`0015`):
  - Triggers `protect_user_roles` + `protect_profile_email`: rol `admin` = singleton de `perusahava@gmail.com`; anon/navegador no gestiona roles; `profiles.email` inmutable.
  - `create_order`/`create_reservation` exigen owner = `auth.uid()`.
- Estado frontend actual:
  - `AuthProvider` deriva `role` desde `user_roles` (DB) tras login/restauración de sesión.
  - `AdminLayout` bloquea solo a anónimos y a `customer`. **Hoy un `staff` puede entrar al panel** (guarda no lo excluye).
  - `LoginPage` redirige siempre a `/cuenta` (o `from`).
  - No hay Vitest configurado ni CI (planeados).

## Decision (ADR a agregar en `03-adr.md`)
**Superadmin singleton**
- El rol `admin` existe únicamente para `perusahava@gmail.com`; se impone en DB (triggers), no en la UI.
- La UI decide el destino de navegación usando `role` (fuente: `user_roles`), no comparando el email como autoridad. El email en el frontend es informativo/UX, nunca una decisión de seguridad.

## Flujo objetivo
1. `login('perusahava@gmail.com', …)` → `signInWithPassword` OK → `loadUser` obtiene `profiles` + `user_roles` → `role = 'admin'`.
2. Redirección post-login: `admin` → `/admin` (o `from` solo si empieza con `/admin`); `customer`/`staff` → `/cuenta` o `from`.
3. Acceso a `/login` con sesión `admin` ya activa → redirige a `/admin` (evitar bounce).
4. Acceso directo a `/admin`: anónimo → `/login`; `customer` o `staff` → vista "sin permisos" (el `staff` queda fuera del panel hasta que exista módulo staff; hoy ni existe).
5. Icono de cuenta del header (desktop + menú móvil) y enlaces "Mi cuenta" del footer: `isSuperAdmin(user)` → `/admin`; caso contrario → `/cuenta` (o `/login` si anónimo).
6. Acceso directo a `/cuenta*` con rol `admin` → redirige a `/admin` (guard en `AccountLayout`). El superadmin nunca ve el panel de cliente.

## Cambios de código
- `src/lib/auth.ts` (nuevo): constante `SUPERADMIN_EMAIL = 'perusahava@gmail.com'` (no secreta: ya vive en el trigger de la DB) y helpers puros:
  - `isSuperAdmin(user): boolean` → `user.role === 'admin'` (la promesa del requerimiento la garantiza la DB).
  - `resolvePostLoginPath(user, from): string` → lógica de redirección post-login (función pura, testeable).
  - `accountPath(user): string` → `/admin` si `isSuperAdmin`, si no `/cuenta` (usado por icono de cuenta, footer y guard de `AccountLayout`).
- `src/state/auth-context.ts` / `src/state/AuthProvider.tsx`:
  - `login` pasa a devolver `Promise<AuthUser>` (construido por `loadUser`) para poder redirigir sin esperar re-render.
  - Exponer `user` como está; `isSuperAdmin` derivable por los consumers.
- `src/pages/LoginPage.tsx`:
  - `submit`: usar el `AuthUser` devuelto y navegar con `resolvePostLoginPath(user, from)`.
  - Guard: si `user?.role === 'admin'` y estoy en `/login` → `<Navigate to="/admin" replace />`.
- `src/components/layout/AdminLayout.tsx`:
  - Enforcamos `user.role !== 'admin'` → vista "Sin permisos" (nuevo componente `NotAuthorized` o inline). Anónimo sigue a `/login` con `from`.
- `src/components/layout/Header.tsx`:
  - Icono de cuenta (desktop, `ln 67-74`) y enlace "Mi cuenta" del menú móvil (`ln 124-130`): `to={`${accountPath(user)}`}` en lugar de `/cuenta`.
- `src/components/layout/Footer.tsx`:
  - Enlace "Mi cuenta": si `user && isSuperAdmin(user)` → `/admin`; caso contrario mantener comportamiento actual (requiere `useAuth` en el footer o validación por ruta).
- `src/components/layout/AccountLayout.tsx`:
  - Guard: si `user?.role === 'admin'` → `<Navigate to="/admin" replace />`. El superadmin jamás renderiza el layout de cliente.
- Sin cambios en `registro` (usuarios nuevos = `customer`).

## Tareas
1. Backend: verificación de administrador único post-deploy (`user_roles.role = 'admin'` → solo `perusahava@gmail.com`).
2. `src/lib/auth.ts` + helpers puros (`isSuperAdmin`, `resolvePostLoginPath`, `accountPath`).
3. `AuthProvider`/`auth-context`: `login` devuelve usuario.
4. `LoginPage`: redirección post-login + guard de sesión activa.
5. `AdminLayout`: solo `admin`; vista sin permisos para `customer`/`staff`.
6. `Header` + `Footer`: icono/enlaces de cuenta → `/admin` para superadmin.
7. `AccountLayout`: guard admin → `/admin` (sin panel de cliente para `admin`).
8. Configurar Vitest (`npm run test`) + tests unitarios (helpers + layouts).
9. Prueba de regresión: intentar setear rol `admin` a otro usuario (SQL directo) → los triggers rechazan (`ADMIN_SINGLETON` / `SOLO_SUPERADMIN_GESTIONA_ROLES`).
10. Data hardening (recomendado): migration que elimina el rol `customer` del superadmin (idempotente; RLS de cliente es por `auth.uid()`, no depende del rol; reduce la superficie de "cuenta de cliente").
11. Docs: ADR "Superadmin singleton", `MANIFEST.json`, e `IMPLEMENTATION_STATUS.md` (crear si no existe; AGENTS lo exige).

## Acceptance Criteria (verificable)
- [ ] Login con `perusahava@gmail.com` (contraseña real) termina en `/admin`.
- [ ] Refrescar `/admin` mantiene sesión y panel (singleton en DB).
- [ ] `customer`/`staff` nunca ven `/admin`, ni forzando la URL.
- [ ] Intentos de crear admin para otro usuario son rechazados por trigger.
- [ ] Ir a `/login` ya logueado como `admin` → `/admin` (no bounce).
- [ ] Suplantación por cambio de email imposible (`profiles.email` inmutable).
- [ ] Con sesión de `perusahava@gmail.com`, el icono de cuenta del header (desktop y móvil) y "Mi cuenta" del footer llevan a `/admin` (no a `/cuenta`).
- [ ] Acceso directo a `/cuenta*` con rol `admin` → redirige a `/admin` (sin panel de cliente).
- [ ] (hardening) `perusahava@gmail.com` no posee rol `customer` en `user_roles`.

## Tests
- Unit (Vitest):
  - `resolvePostLoginPath`: admin→`/admin`; admin con `from=/admin/pedidos` → respeta `from`; customer→`/cuenta`; staff→`/cuenta`.
  - `accountPath`: admin→`/admin`; customer/staff→`/cuenta`.
  - `AuthProvider` (mock `supabase` client): login como admin setea `role='admin'`; anónimo → null.
  - `AdminLayout`: anónimo→redirect `/login`; customer/staff→"Sin permisos"; admin→panel.
  - `Header` (mock `useAuth`): icono de cuenta con admin→`/admin`; con customer→`/cuenta`.
  - `AccountLayout`: admin→redirect `/admin`; customer→panel de cliente.
- E2E (Playwright, cuando haya CI): login real con credencial de staging → land en `/admin`; icono de cuenta → `/admin`.
- BLOCKER: no existe config de Vitest ni script de test; crearla como prerequisito de la task 8.

## Security
- No se exponen secretos nuevos; la comparación de email es UX informativa.
- El acceso real lo garantizan `has_role`/RLS/triggers en PostgreSQL; `AdminLayout` es presentación, no seguridad.
- Registrar en `IMPLEMENTATION_STATUS.md` cualquier gap detectado como `BLOCKER: <dato>`.

## Definition of Done
Según `14-delivery/02-definition-of-done.md`: typecheck + lint + tests + build en verde; ADR actualizado si cambia arquitectura; smoke test manual del flujo de login real; docs actualizadas.