# Feature 151 — Recovery codes del 2FA en el perfil

Issue: countergank/ui-user#151 (https://github.com/countergank/ui-user/issues/151)
Branch: feature/151-gestion-codigos-recuperacion-2fa (base origin/develop)

## Specs

S1. Tras `POST /auth/2fa/activate`, la pantalla muestra los 10 códigos del array `recoveryCodes` de la respuesta, una única vez, con aviso de que no volverán a mostrarse y acción de copiar (individual y todo el set).
S2. El usuario debe confirmar que los guardó antes de poder cerrar la vista (incorporado de #145, cerrada como duplicada).
S3. El schema `twoFactorActivationSchema` valida `recoveryCodes: string[]` para que un drift de contrato falle en el parse y no silenciosamente.
S4. Botón/acción "Regenerar códigos" visible para usuarios con 2FA activo que llama a `POST /auth/2fa/recovery-codes/regenerate`, advierte que invalida todos los códigos anteriores (confirmación) y muestra el set nuevo una única vez.
S5. La cantidad restante (`recoveryCodesRemaining` de `/auth/me`) es visible en la sección de 2FA del perfil.
S6. El formulario del challenge del login (`two-factor-challenge-form.tsx`) acepta códigos de recuperación además de TOTP: patrón ampliado a 6 dígitos o 10 caracteres Crockford base32 (case-insensitive), con hint de ambos formatos.
S7. Copys de i18n en `es`, `en` y `pt` para todo lo nuevo.
S8. Tests de integración del flujo: activación muestra códigos una vez, regeneración invalida los viejos, challenge acepta recovery code.

No-objetivos (de #151): baja del segundo factor (api-user #570, ticket aparte), OTP por email (api-user #569), cambiar el challenge más allá de aceptar el formato de recovery code.

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S3 | Ampliar `twoFactorActivationSchema` con `recoveryCodes: string[]` y el schema de `/auth/me` con `recoveryCodesRemaining` | 64b1529, 587f96b |
| T2 | S1, S2 | Vista única de códigos tras activación: 10 códigos, aviso, copia individual y set, gate de confirmación | 587f96b |
| T3 | S4 | Regeneración con confirmación de invalidación, muestra el set nuevo una única vez | 587f96b |
| T4 | S5 | Contador `recoveryCodesRemaining` visible en la sección 2FA del perfil | 587f96b |
| T5 | S6 | Challenge del login acepta recovery codes (6 dígitos o 10 chars Crockford base32, case-insensitive) con hint | 64b1529 |
| T6 | S7 | Copys i18n es/en/pt | 64b1529, 587f96b |
| T7 | S8 | Tests de integración del flujo completo | 64b1529, 587f96b |

## Log

L1: «Usa la skill kickoff» — arranque de sesión; se tomó #151 por continuidad con #144 y backend #568 ya mergeado.
L2: «revisa esto que parece duplicado...» — análisis de duplicación #145/#151; decisión: cerrar #145 como duplicada (hecho, board Done), incorporar el criterio del gate de confirmación a #151 (editado en el issue).
L3: «ok vamos» — autorización para implementar #151.
L4: Contrato verificado en api-user develop (post #568): los recovery codes son 10 chars Crockford base32 (sin I, L, O, U); `POST /auth/2fa/recovery-codes/regenerate` exige body `{ currentPassword }` y devuelve `{ recoveryCodes: string[] }`; `/auth/me` expone `recoveryCodesRemaining` (0 si el 2FA no está activo) y aún NO expone `twoFactorEnabled` (es #570, abierto). Consecuencias: la UI de regeneración pide la contraseña actual; la visibilidad de "regenerar" se ancla en `recoveryCodesRemaining > 0` + estado activado en sesión.
L5: Implementación completa T1–T7 con test-first (RED observado en cada archivo antes del GREEN). Archivos: schemas `profile/api.ts` + `authorization/api.ts`, `regenerateRecoveryCodes` + `useRegenerateRecoveryCodes` (invalidan `/auth/me`), `recovery-codes-view.tsx` (vista única + gate), `regenerate-recovery-codes-dialog.tsx` (contraseña actual + UA-AUTH-002 inline), `two-factor-card.tsx` (wiring), `use-permissions.ts` (expone `recoveryCodesRemaining`), challenge (schema + guard + form aceptan 10 chars Crockford case-insensitive), i18n es/en/pt (bloque `twoFactor.recovery` + hints del challenge). Verificación: `make ci` exit 0 (Biome + ESLint + typecheck + 1152 tests + coverage 97.77/93.64/93.66 sobre piso 80 + build). Cero commits: pendiente autorización.
L6: Reporte del usuario tras prueba manual: con 2FA ya activo, el auto-enroll del mount recibe `409 UA-AUTH-015` ("Two-factor authentication is already active") y la card mostraba error genérico + Reintentar encima de la sección de códigos. Fix: `alreadyActive` (AppError UA-AUTH-015) alimenta `secondFactorActive`; la card renderiza estado activado sin error, y la sección de códigos/regeneración es visible también con `recoveryCodesRemaining === 0` cuando el segundo factor está activo. 2 tests RED→GREEN (`treats UA-AUTH-015…`, `offers regeneration… no codes left`). Nota: el auto-enroll en mount es deuda de #150 (fix completo cuando api-user #570 exponga `twoFactorEnabled`). Suite 1154/1154; fallas previas en `make ci` eran flakiness de paralelismo (aislados y re-run completo en verde); lint + build verdes.
L7: Review nativo aprobado (lineage review-a8d514cf38301d62, riesgo alto por hot path auth, receipt quemado). 7 findings informativos, ninguno bloqueante. Corregidos en cc8b57d (`fix(profile): harden recovery codes flow after review`): #4 schema `.min(1)` en ambos arrays recoveryCodes, #5 `regenerate.reset()` al cerrar el diálogo (error stale), #6 ref StrictMode-safe, #3 aria-label dinámico del botón de copia + tests del feedback copied. Quedan como seguimiento documentado en el PR: #1 limpieza de clipboard tras timeout, #2/#7 guard de pérdida de códigos ante unmount/salida de ruta. Suite 1158/1158, lint y typecheck verdes.
