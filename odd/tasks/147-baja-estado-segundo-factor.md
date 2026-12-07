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
S6 (agregado, ver L12). «me gustaria mehorar la card de Autenticación de dos factores que queden mejor sivisadas las acciones de regenerar codigos y dar de baja»

No-objetivos (del issue #147): forzar enrolamiento desde el panel admin; la pantalla de enrolamiento
(espejo de #566).

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1 | Estado activo/inactivo explícito en `two-factor-card.tsx` desde `/auth/me` | 8bb681f |
| T2 | S2 | `disableTwoFactor` en `api.ts` (guard de formato + schema de respuesta), `useDisableTwoFactor`, `disable-two-factor-dialog.tsx` | 8bb681f |
| T3 | S3 | Reflejo inmediato del estado tras la baja + aviso del email de desactivación | 8bb681f |
| T4 | S4 | Copys i18n es/en/pt del flujo de baja | 8bb681f |
| T5 | S5 | Tests de componente del flujo completo y del rechazo por contraseña | 8bb681f |
| T6 | S6 | Agrupar «regenerar códigos» y «dar de baja» en una sección de acciones propia de la card, con jerarquía visual y tono destructivo para la baja | b680206 |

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
L12: «revisemos que paso con el ticket del board ... #124 ... y después si, vamos con commit de los cambios del ticket #147, un detalle, me gustaria mehorar la card de Autenticación de dos factores que queden mejor sivisadas las acciones de regenerar codigos y dar de baja». Tres cosas: (a) auditoría de #124 — ver L13; (b) autorización explícita del commit de #147; (c) cambio de requerimiento que agrega S6/T6 a esta feature (la card es la superficie de #147, no amerita ticket aparte).
L13: Commit de #147: `8bb681f` «feat(profile): turn off the second factor from the profile». Slice de 646 líneas autoradas (sobre el umbral de ~400): al publicar, decidir si va en un PR con ese commit o se separa en PRs encadenados.
L14: #124 «Consumir auditoría real en tarjetas de usuarios»: **nunca se empezó**. Evidencia: `src/features/users/recent-audit-card.tsx:5` sigue con `AUDIT_ROWS` hardcodeado y `src/features/users/users-detail/activity-card.tsx:24` sigue mostrando `NO_VALUE` con «ver todo» deshabilitado; sin rama, sin PR (`gh pr list --search 124` vacío), sin commit en `git log`, sin `odd/tasks/124-*` y sin comentarios en el issue. El `In Progress` del board es un estado viejo, no trabajo en curso.
L15: T6 ejecutado por `gentle-ai-worker` con superficies acotadas (card + test + 3 locales). Forma final:
una `<section aria-labelledby="two-factor-actions-title">` con `border-t` y `<h4>` en mono/uppercase agrupa los
dos bloques (test ids y labels intactos), cada acción con icono `aria-hidden` (`KeyRound` / `ShieldOff`) y
`h-10 px-4`; la baja queda `variant="outline"` con `text-destructive` y `border-destructive/60`, hover
destructivo. Los predicados de visibilidad salieron a `showRecoveryActions` / `showDisableAction` sin cambiar
semántica. Test RED propio (`groups the recovery and disable actions…`) observado fallando antes del cambio y
verde después. Verificación: `pnpm exec vitest run src/features/profile src/lib/i18n/parity.test.ts` 99 tests,
Biome limpio, `tsc -b --noEmit` exit 0; y `make ci` completo exit 0 con 125 archivos / 1176 tests y coverage
97.81 / 93.72 / 93.95.
L16: Segundo commit: `b680206` «feat(profile): group the second factor actions» (6 archivos, 102 inserciones).
Assess de RDD para ese segundo candidato: `reviewDue: false` (bajo el presupuesto, 131 líneas cambiadas) — no
requiere otra pasada de review nativo.
L17: Corte de slice: la rama acumula **752 líneas autoradas en 2 commits** sobre `origin/develop`, arriba del
umbral de ~400. Límite registrado: `8bb681f` = T1–T5 (baja + estado + i18n + tests), `b680206` = T6 (jerarquía
de acciones). Forma de entrega al publicar: un PR con los dos commits, o partirlo en PRs encadenados si la
revisión humana pide menos por pantalla.
L18: #124: el board pasó a `In Progress` el **2026-11-27T22:07:49Z**, movido a mano por `leandrojaviercepeda`
(antes, el 2026-11-18T13:11:57Z, lo había movido `github-project-automation[bot]` al entrar al proyecto). No hay
rama remota ni local con `124`, ningún commit en ninguna rama lo menciona, ningún PR mergeado lo menciona, y el
último cambio en `recent-audit-card.tsx` / `activity-card.tsx` en develop es `8557865` (rebrand COU-344, previo
al issue). Conclusión: se marcó en progreso y no se escribió una línea. Board corregido a `Todo` con
autorización del humano; queda como candidato para después.
L19: R3-001 era un **falso positivo**: en JavaScript el ancla `$` sin flag `m` sólo matchea al final del
string y NO antes de un salto de línea final (eso es semántica de Python/PCRE/Java). Evidencia ejecutada:
`node -e '/^(\d{6}|[0-9A-HJKMNP-TV-Z]{10})$/i.test("123456\n")'` → `false`, igual que con `"123456\r"` y con
espacios al inicio. El revisor aplicó el modelo de otra regex engine. Consecuencia: **no se toca el guard de
`api.ts`**; en cambio queda un test de regresión (`rejects a code with a trailing line terminator…`) que
pinnea el contrato que el revisor puso en duda, para que ningún cambio futuro introduzca el flag `m` sin
darse cuenta.
