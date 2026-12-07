# Feature 147 — Baja y estado del segundo factor en el perfil

Issue: countergank/ui-user#147 (https://github.com/countergank/ui-user/issues/147)
Branch: feature/147-baja-estado-segundo-factor (base origin/develop)
Board: ui-user #6 · Status `In Progress` · Estimate 2 · Assignee `leandrojaviercepeda`

## Specs

Criterios de aceptación del ticket, citados verbatim.

S1. «El perfil muestra el estado del segundo factor (activo/inactivo) desde `/auth/me`.»
S2. «La baja pide contraseña actual y un código válido (TOTP o de recuperación) antes de confirmar.»
S3. «Confirmada la baja, la UI refleja el estado inmediatamente y menciona el email de aviso que envía el API.»
S4. «Los errores (UA-USR-003 password incorrecta, UA-AUTH-013 código inválido) se muestran con copy i18n.»
S5. «Tests de componente del flujo completo de baja y del rechazo por password incorrecta.»

No-objetivos (del issue #147): forzar enrolamiento desde el panel admin; la pantalla de enrolamiento
(espejo de #566).

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1 | Estado activo/inactivo explícito en `two-factor-card.tsx` desde `/auth/me` | — (sin commit) |
| T2 | S2 | `disableTwoFactor` en `api.ts` (guard de formato + schema de respuesta), `useDisableTwoFactor`, `disable-two-factor-dialog.tsx` | — (sin commit) |
| T3 | S3 | Reflejo inmediato del estado tras la baja + aviso del email de desactivación | — (sin commit) |
| T4 | S4 | Copys i18n es/en/pt del flujo de baja | — (sin commit) |
| T5 | S5 | Tests de componente del flujo completo y del rechazo por contraseña | — (sin commit) |

## Log

L1: «usa la skill kickoff» — arranque de sesión sin ticket nombrado; se resolvió por el ranking de la skill.
L2: Selección: #147 por continuidad con la familia 2FA cerrada (#143, #144, #145, #150, #151) y porque su
dependencia de backend (api-user #570) está CLOSED, mientras que #146 depende de api-user #569, todavía
OPEN. #124 quedó descartado por estar `In Progress` sin rastro de trabajo (`odd/tasks/` no lo menciona) y
por depender del visor de auditoría (#47, en `Todo`). Los issues #45–#56 no tienen `Estimate` y no son
tomables según la skill.
L3: Board verificado: `ui-user` #6, item `PVTI_lADOBxekRc4Bpt0OzhMMVsg`, Status movido de `Todo` a
`In Progress`, Estimate 2, assignee `leandrojaviercepeda`. Rama creada con `--no-track` desde
`origin/develop` (`d592e60`).
L4: Contrato verificado en api-user (post #570/#577): `POST /auth/2fa/disable` con body
`{ currentPassword, code }`, donde `code` es 6 dígitos TOTP **o** 10 caracteres Crockford base32
(`/^(\d{6}|[0-9A-HJKMNP-TV-Z]{10})$/i`); responde 200 `{ twoFactorEnabled: false }`; 400 `UA-AUTH-012`
si el segundo factor no está activo; 401 `UA-AUTH-002` (`INVALID_CREDENTIALS`) con contraseña incorrecta y
401 `UA-AUTH-013` con código inválido; throttle propio 5/60s.
L5: Discrepancia de contrato con el issue #147: el criterio S4 nombra `UA-USR-003` para la contraseña
incorrecta, pero api-user #570 responde `INVALID_CREDENTIALS` → `UA-AUTH-002` (documentado en
`ApplyDisableTwoFactorDoc`). Decisión: el diálogo de baja traduce `UA-AUTH-002` a una copia de contexto
(`twoFactor.disable.errors.passwordInvalid`) porque el copy de catálogo de esa familia habla de email y
contraseña del login; el resto de los errores siguen saliendo del catálogo común.
L6: Implementación T1–T5 con tests RED primero (8 casos nuevos fallando antes de escribir la
implementación: 3 de contrato en `api.test.ts`, 5 de componente en `two-factor-card.integration.test.tsx`),
luego GREEN. Archivos: `api.ts` (`disableTwoFactor` con guard `/^(\d{6}|[0-9A-HJKMNP-TV-Z]{10})$/i` y
schema `{ twoFactorEnabled: z.literal(false) }`), `hooks/use-profile.ts` (`useDisableTwoFactor` siembra
`/auth/me` con `twoFactorEnabled: false` y `recoveryCodesRemaining: 0` e invalida), `disable-two-factor-dialog.tsx`
(contraseña + código, ambos obligatorios, `UA-AUTH-002` con copia de contexto, resto por catálogo),
`two-factor-card.tsx` (línea de estado `two-factor-status`, bloque de baja, aviso del email, y
`enrollMutation.reset()` al desactivar para que un 409 `UA-AUTH-015` previo no deje la card en «activo»),
i18n es/en/pt (`twoFactor.status` y `twoFactor.disable`).
L7: Dos tests de protección añadidos después del GREEN, no antes: el caso `UA-AUTH-015 → baja` se verificó
revirtiendo el `enrollMutation.reset()` (RED observado: ese test falla, el test previo de `UA-AUTH-015`
sigue verde) y se restauró el fix; el caso `UA-AUTH-013` del diálogo ya pasaba por el camino genérico del
catálogo antes de escribirlo.
L8: Verificación: `make ci` exit 0 (Biome + ESLint + typecheck + suite completa + coverage sobre el piso de
80 + build). Sin commits: el repo exige autorización explícita por entrega exacta.
L9: Verificación independiente (`gentle-ai-verify`): S1–S5 PASS con evidencia `path:line`; corrió por su
cuenta `pnpm exec vitest run src/features/profile` (5 archivos / 93 tests, exit 0) y `tsc --noEmit` (exit 0).
Cobertura del repo: 125 archivos / 1175 tests, 97.8 % statements, 93.71 % branches, 93.95 % functions.
L10: Review nativo (lineage `review-b7fa10c89662cad7`, tier medium, lentes `review-risk` y
`review-reliability`, 10 archivos, 634 líneas cambiadas): aprobado y receipt quemado
(`gentle-ai.review-acknowledged/v1`). Único finding, informativo y no bloqueante — R3-001
(`src/features/profile/api.ts:152-157`): el ancla `$` del guard acepta un salto de línea final, así que
`123456\n` pasaría el guard; el diálogo hace `trim()` antes de llamar, por lo que no es alcanzable desde
la UI, pero la función exportada no cumple al pie de la letra su contrato documentado. Queda como
seguimiento aparte, junto con el mismo patrón en `two-factor-challenge-schema.ts`; no reabre esta review ni
se corrige en este candidato.
L11: Sin commits: pendiente la autorización explícita del humano para este diff exacto.
