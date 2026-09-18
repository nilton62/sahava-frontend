# Plan: Recuperación de contraseña por email (segura)

> **Estado:** implementado (2026-09-17).
> Complementa `05-security/02-auth-authorization.md`, `05-security/01-security-architecture.md`, `05-security/03-security-checklist.md` (ítem "Recovery probado"), `07-frontend/04-frontend-security.md`, `06-api/01-api-contracts.md` y `09-integrations/01-integrations.md`.

> **Implementación (2026-09-17):** `AuthContextValue` con `requestPasswordReset`/`updatePassword` (`AuthProvider`), páginas `/recuperar` y `/restablecer`, enlace desde `/login`, `minimum_password_length = 8` y redirects en `supabase/config.toml`, tests (`RecuperarPage`, `RestablecerPage`, `AuthProvider`). `lint` + `build` + `test` en verde. Pendiente de verificación manual con SMTP real (blockers §12).

## 1. Objetivo

Permitir que un usuario restablezca su contraseña por email de forma **segura**:
- Sin revelar si un correo está registrado (anti-enumeración).
- Sin manejar tokens propios en el frontend ni en la base.
- Con el flujo nativo de Supabase Auth (enlace de recuperación de un solo uso, con expiración y rate limiting).
- Cerrando el ítem "Recovery probado" del checklist de seguridad.

## 2. Estado actual

- `/login` tiene un enlace "¿Olvidaste tu contraseña?" que hoy **solo muestra un toast** placeholder (`src/pages/LoginPage.tsx:115`).
- No existen rutas `/recuperar` ni `/restablecer` (`src/App.tsx`).
- `AuthProvider` ya usa `supabase.auth` (`signInWithPassword`, `signUp`, `signOut`, `onAuthStateChange`) pero no expone recovery (`src/state/AuthProvider.tsx`).
- **BLOCKER:** proveedor SMTP transaccional sin definir (`09-integrations/01-integrations.md`). El SMTP por defecto de Supabase es solo para pruebas y con rate limit muy bajo (2 emails/hora).

## 3. Decisión de diseño (seguridad primero)

Usar el **flujo nativo de Supabase Auth**:

1. `supabase.auth.resetPasswordForEmail(email, { redirectTo: '<origin>/restablecer' })`.
2. El usuario recibe un email con un enlace de recuperación (**token de un solo uso**, expira según `otp_expiry`, por defecto 1 hora).
3. El enlace redirige a `/restablecer`; `supabase-js` detecta la sesión de recuperación (evento `PASSWORD_RECOVERY`, `detectSessionInUrl: true` por defecto).
4. `supabase.auth.updateUser({ password })` fija la nueva contraseña.

**No se implementan** tokens propios, ni tabla de `password_resets`, ni Edge Function de recovery. Supabase gestiona hashing, expiración, revocación y rate limiting: menos superficie de ataque y menos código que auditar.

**Alternativas descartadas:**
- *Token propio en tabla + Edge Function*: hay que hashear, expirar, revocar y proteger con RLS; más superficie y más riesgo.
- *OTP de 6 dígitos por email*: más pasos para el usuario sin ganancia de seguridad frente al enlace nativo.

## 4. Rutas y flujo

| Ruta | Propósito |
| --- | --- |
| `/recuperar` | Solicitar el enlace de recuperación (email). |
| `/restablecer` | Fijar la nueva contraseña (se llega desde el email). |
| `/login` | El enlace "¿Olvidaste tu contraseña?" navega a `/recuperar` (deja de ser toast). |

```
/login → /recuperar → (email) → /restablecer → /login
```

La sesión de recuperación es **temporal**: tras `updateUser` se cierra sesión y se fuerza re-login.

## 5. Contratos / API

Añadir a `AuthContextValue` (`src/state/auth-context.ts`) e implementar en `AuthProvider`:

| Contrato | Implementación | Notas |
| --- | --- | --- |
| `requestPasswordReset(email)` | `supabase.auth.resetPasswordForEmail(email, { redirectTo })` | `redirectTo` = `<origin>/restablecer` (fijo, nunca de query). |
| `updatePassword(password)` | `supabase.auth.updateUser({ password })` | Requiere sesión de recovery activa. |

Actualizar `06-api/01-api-contracts.md` (Mutations: `requestPasswordReset`, `updatePassword`) definiendo input, output, auth, errors y side effects.

## 6. UI

Ambas páginas reutilizan el patrón visual de `/login` y `/registro` (`Container`, `Logo`, `Kicker`, `Field`, `Input`, `Button`, `useDocumentMeta`).

- **`RecuperarPage.tsx`** (`/recuperar`): card centrada, campo email, botón "Enviar enlace". Estado de éxito **genérico** ("Si el correo existe, te enviamos un enlace para restablecer tu contraseña"). Link de vuelta a `/login`.
- **`RestablecerPage.tsx`** (`/restablecer`): campos "Nueva contraseña" y "Confirmar contraseña" (Zod: mín. 8, coincidencia). Estados: verificando enlace, enlace inválido/expirado (con opción de reenviar), éxito → redirige a `/login`.

## 7. Seguridad (requisitos no negociables)

1. **Anti-enumeración:** `requestPasswordReset` siempre responde el mismo mensaje, exista o no el correo. Nunca propagar errores que revelen existencia (Supabase ya devuelve 200 para emails desconocidos).
2. **Sin tokens en el cliente:** no leer ni guardar el token de recuperación en `localStorage`/`sessionStorage`; dejar que `supabase-js` procese la URL.
3. **Redirect allowlist (anti open redirect):** `redirectTo` debe ser el origin de la app (`<origin>/restablecer`); nunca aceptar `redirectTo` desde query string ni `location.state`. Configurar `site_url` + `additional_redirect_urls` por entorno.
4. **Expiración:** enlace de un solo uso con `otp_expiry` (1h). Manejar expirado/reusado con mensaje claro y opción de reenviar.
5. **Rate limiting:** `auth.rate_limit.email_sent` y `max_frequency` en Supabase; en UI, botón deshabilitado durante el envío y cooldown (p. ej. 60 s). Considerar CAPTCHA (`auth.captcha`) si aparece abuso.
6. **Política de contraseñas:** mínimo 8 caracteres (alineado con `/registro`), `minimum_password_length = 8`; opcional `password_requirements = letters_digits`. Validación Zod en cliente; la política fuerte vive en Supabase.
7. **Sesiones:** tras `updateUser`, cerrar otras sesiones (`supabase.auth.signOut({ scope: 'others' })`) y forzar re-login. Activar la notificación de cambio de contraseña (`auth.email.notification.password_changed`) para alertar al usuario.
8. **No loggear** emails, tokens ni contraseñas; nada de `console.log` del token ni de tokens en analítica.
9. **SMTP propio en producción:** no usar el SMTP de Supabase (límite 2/h). Requiere proveedor transaccional y remitente verificado del dominio (**BLOCKER**).
10. **Plantillas de email:** asunto y HTML con marca, remitente verificado y sin datos sensibles más allá del enlace.
11. **Reautenticación (opcional):** `secure_password_change = true` para cambios de contraseña de usuarios logueados; no aplica al flujo de recovery.

## 8. Configuración Supabase

| Dónde | Cambio |
| --- | --- |
| Dashboard → Authentication → URL Configuration | `Site URL` + `Redirect URLs` (`/restablecer`) para local/staging/prod. |
| Dashboard → Authentication → Email Templates | Personalizar "Reset password" (asunto + HTML de marca). |
| Dashboard → Authentication → Email | `minimum_password_length = 8`; opcional `password_requirements`. |
| Dashboard → Authentication → Rate Limits | Ajustar `email_sent`. |
| Dashboard → Authentication → SMTP | Configurar proveedor propio (producción) — **BLOCKER**. |
| `supabase/config.toml` (local) | `site_url`, `additional_redirect_urls`, `minimum_password_length = 8`. |

## 9. Archivos a crear / modificar

| Archivo | Acción |
| --- | --- |
| `src/pages/RecuperarPage.tsx` | **crear** |
| `src/pages/RestablecerPage.tsx` | **crear** |
| `src/App.tsx` | modificar — rutas `/recuperar`, `/restablecer` |
| `src/state/auth-context.ts` | modificar — añadir `requestPasswordReset`, `updatePassword` |
| `src/state/AuthProvider.tsx` | modificar — implementar ambos contratos |
| `src/pages/LoginPage.tsx` | modificar — enlace a `/recuperar` (quitar el toast placeholder) |
| `supabase/config.toml` | modificar — redirects y longitud de contraseña |
| `docs/06-api/01-api-contracts.md` | modificar — contratos de recovery |
| `docs/07-frontend/01-information-architecture.md` | modificar — rutas nuevas |
| `docs/05-security/03-security-checklist.md` | modificar — marcar "Recovery probado" al verificar |
| `docs/MANIFEST.json` | modificar — conteo de md |

No requiere migración SQL (no hay tablas nuevas) ni Edge Functions.

## 10. Tests

- Unit (mock de `@/lib/supabase/client`): `requestPasswordReset` no revela existencia (mismo resultado con email existente/inexistente); `updatePassword` valida mínimo 8; mapeo de errores.
- Render (RTL): `/recuperar` envía y muestra mensaje genérico; `/restablecer` valida coincidencia y mínimo 8, y muestra estado de enlace inválido.
- `npm run lint`, `npm run build`, `npm run test` en verde.

## 11. Verificación manual

1. Email existente → llega el correo (en local, ver Mailpit en `http://localhost:54324`).
2. Email inexistente → **mismo** mensaje, sin error visible.
3. Abrir el enlace → `/restablecer` con sesión de recovery → guardar nueva contraseña → login con la nueva.
4. Enlace expirado o reusado → mensaje de error claro + opción de reenviar.
5. Probar `?redirectTo=https://evil.com` → ignorado (se usa el origin).
6. Tras el cambio, otras sesiones quedan cerradas.
7. DevTools: el token no aparece en `localStorage`, `sessionStorage` ni en logs.

## 12. Blockers

- **BLOCKER: proveedor SMTP transaccional** + remitente verificado del dominio para producción.
- **BLOCKER: URLs/dominios finales** de staging y producción para la allowlist de redirects.
- **BLOCKER: plantilla y textos** del email (marca y canal de soporte).

## 13. Fuera de alcance

- MFA/2FA.
- Cambio de contraseña desde `/cuenta/perfil` (puede reusar `updatePassword`; follow-up).
- Login social / OAuth.
- Recuperación por SMS.
