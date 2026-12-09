# Feature: Respaldo por email del segundo factor en el login (#146)

Branch: `feature/146-respaldo-email-segundo-factor` (base `origin/develop`)
Estimate: 2 · Assignee: leandrojaviercepeda · Board: In Progress (Project #6)

## Specs

S1. «La pantalla de challenge ofrece el link "no tengo mi dispositivo" que solicita el código por email.»
S2. «El envío respeta el throttle de 60 s con countdown visible; el reenvío temprano muestra el estado de espera sin romper el challenge.»
S3. «Un código de email válido se ingresa en el mismo input del challenge y completa la sesión.»
S4. «Los errores del API (código expirado, budget agotado, 2FA no activo) se muestran con copy i18n del mapeo UA-*.»
S5. «Tests de componente: solicitud, countdown, éxito y error.»

No-objetivos (del ticket, verbatim): «El challenge TOTP principal (espejo de #567).» · «Envío a emails no verificados (el API lo rechaza; la UI solo muestra el error).»

Contract (api-user #569, merged; verified in `countergank/api-user`):
- `POST /auth/2fa/email-code` body `{ challengeToken }` → 200 `{ message: string }`; no devuelve el destino ni enmascara el email.
- `UA-AUTH-014` 401 → challenge desconocido o expirado.
- `UA-AUTH-012` 400 → el factor se deshabilitó con el challenge pendiente.
- `UA-COM-005` 400 → reenvío dentro del throttle, **o** email sin verificar. Ambos casos comparten código: la UI no puede distinguirlos y usa un aviso neutro de espera.
- El código de email se valida por el **mismo** `POST /auth/2fa/challenge` con `{ challengeToken, code }`; `verifyChallenge` liquida `'email'` con 6 dígitos.
- `TWO_FACTOR_EMAIL_CODE_RESEND_INTERVAL_MS = 60 * 1000`; TTL 10 min; budget 5 intentos.

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1-S4 | inline: API layer — `requestTwoFactorEmailCode` en `src/features/auth/api.ts` + test de contrato | - |
| T2 | S1-S4 | inline: hooks — `use-request-two-factor-email-code` y `use-resend-countdown` (+ unit test del countdown) | - |
| T3 | S1-S4 | inline: UI — link, aviso de envío, countdown y estados de espera en `two-factor-challenge-form.tsx` | - |
| T4 | S4 | inline: i18n `challenge.*` en en/es/pt (paridad de tokens) | - |
| T5 | S5 | inline: tests de página (solicitud, countdown, éxito con código de email, UA-AUTH-012, UA-COM-005, UA-AUTH-014) | - |
| T6 | S4 | inline: corrección acotada de la review — precedencia de errores en `two-factor-challenge-form.tsx` + 2 tests de regresión | - |

## Log

L1 (2026-12-09): «Usa la skill kickoff» → kickoff completado: Project #6 (`ui-user`) localizado; issue #146 elegido por continuidad con la serie 2FA (#143 → #144 → #145 → #147 → #150 → #151), dependencia api-user #569 CLOSED y campos listos (project + Estimate 2 + assignee); #155 descartado por bloqueo de api-user #578 (OPEN). Board → In Progress; rama `feature/146-respaldo-email-segundo-factor` desde `origin/develop` con `--no-track`.
L2 (2026-12-09): «Sí, implementá #146 con ODD tracking» — autoriza la implementación con documento ODD. Exploración delegada (gentle-ai-explore): mapa del challenge del login (`login-page.tsx` máquina de estados, `two-factor-challenge-form.tsx`, `api.ts`, `use-verify-two-factor-challenge`, i18n `auth.challenge.*` + catálogo UA-*, `login-page.integration.test.tsx` con MSW). No existe precedente de countdown ni de toast en el flujo. Contrato del email-code extraído leyendo api-user (`auth.controller.ts:103`, `TwoFactorEmailCodeDTO`, `totp-challenge.ts:127-165`, `error-kind.ts:179-198`, `email-code.ts:23-26`).
L3 (2026-12-09): implementación inline T1-T5. RED observado antes del código: 6 tests de página + 1 de contrato de API fallando, módulo del countdown ausente. Decisiones: (a) `UA-COM-005` es ambiguo en el API (throttle de reenvío *o* email sin verificar) → aviso neutro de espera `challenge.emailWait`, no destructivo, y se rearma el countdown, porque la UI no puede distinguir los dos casos; (b) el countdown se calcula contra un deadline (`use-resend-countdown`), no con `setTimeout` encadenado, para no derivar y para ser determinista bajo batching de React — el primer intento con cadena de timeouts falló con 58/59 en vez de 0/30 y se reescribió; (c) el aviso de envío es `<output>` (rol status implícito) para no colisionar con el `role="alert"` destructivo que los tests existentes buscan con `findByRole("alert")`; (d) un solo `apiError = verifyMutation.error ?? emailCodeMutation.error` alimenta el Alert y la ruta de expiración, así `UA-AUTH-014` desde cualquiera de los dos POST vuelve al login. Error de lint corregido: `<p role="status">` rechazado por `lint/a11y/useSemanticElements` → `<output className="block …">`. Gate: lint ✅ · typecheck ✅ · 1187/1187 tests ✅ (126 archivos) · build ✅. Sin commit: pendiente de autorización humana.
L4 (2026-12-09): mirror en Engram no disponible en esta sesión (las herramientas `mem_save`/`mem_search` no están declaradas al orquestador): el rastro queda solo en este archivo y en el diff.
L5 (2026-12-09): review nativo (lineage `review-063261df9eb039b7`, tier high, lentes risk+resilience+reliability, 361 líneas, presupuesto de corrección 181). Consentimiento v3 otorgado por el humano tras relay. El refuter falló primero con `nan/glm5.3` a `reasoning: max`: agotó 32 768 tokens de salida razonando (`stopReason: length`, 0 bloques de texto) → `generation-invalid`, sin inferir nada del candidato. El humano reruteó `review-refuter` a `nan/deepseek-v4-pro` `high`; relanzado el mismo slot reofrecido, veredicto en 62 s. Resultado: `correction_required` con 3 hallazgos CRITICAL deterministas, todos introducidos por este cambio en `two-factor-challenge-form.tsx`:
- R3-error-suppression: `resendThrottled` gateaba todo mensaje de error, así que un código inválido posterior a un reenvío throttleado no mostraba alerta.
- R3-expired-email-masked / R4-error-precedence: `apiError = verifyMutation.error ?? emailCodeMutation.error` prefería el error de verify, así que un `UA-AUTH-014` del POST de email-code quedaba enmascarado y no se volvía al login.
Corrección T6 (RED primero: los 2 tests nuevos fallaban con «Unable to find role=alert» y sin el aviso de expiración): helpers `isExpiredChallenge`/`isThrottledResend`, expiración calculada desde **ambas** mutaciones y error visible con precedencia explícita (verify si no expiró, si no email-code salvo throttle). 64 líneas de diff, plan de corrección aceptado por el proveedor. Validación: `review-validator` (`nan/deepseek-v4-pro`) aprobó en 89 s. **Review aprobada y receipt quemado** (`gentle-ai.review-acknowledged/v1`, target `sha256:16a37082a436c0422a00a01d91c0a5ed124134125869101862e4fa396277b1d4`). Gate tras la corrección: lint ✅ · typecheck ✅ · 1189/1189 ✅.
L6 (2026-12-09): 3 advisories NO bloqueantes de la review aprobada, trabajo futuro separado (no reabren el review ni se tocan en este candidato porque editar invalidaría el receipt): R3-flaky-countdown-regex (el regex 60|59 puede ver 58 con timers reales en CI lento), R3-stale-wait-notice (el aviso de espera sobrevive al countdown en cero), R4-throttle-countdown (un `UA-COM-005` rearma 60 s completos aunque al servidor le quede menos ventana).
L7 (2026-12-09): «vamos sin commit con lo que falta» — el humano deja el commit fuera. Nada commiteado: el candidato aprobado vive en el worktree sobre `feature/146-respaldo-email-segundo-factor`. Board #146 queda en In Progress.
L8 (2026-12-09): «corregimos todo, commit y push de la rama + PR» — autoriza los tres advisories y la entrega. Correcciones: `retryAfterThrottle` en el hook (un `UA-COM-005` arma solo lo que resta de la ventana que este tab midió, no 60 s nuevos; tests de 30 s restantes, ventana vencida y sin envío previo), copy de `emailWait` sin promesa de un minuto para no contradecir al botón habilitado, y el regex del test aceptando cualquier segundo en vez de 60|59. Gate: lint ✅ · typecheck ✅ · 1192/1192 ✅ · build ✅. Commit autorizado y creado: `9dcf973` `feat(auth): add the emailed second-factor fallback to the login challenge` (11 archivos, +520/−6). Push a `origin/feature/146-respaldo-email-segundo-factor`. PR abierto: https://github.com/countergank/ui-user/pull/157 (base `develop`). Board #146 → In Review.
L9 (2026-12-09): aviso del harness sobre tamaño de slice — 526 líneas autoradas en un solo commit, por encima del corte de ~400. Decisión de entrega: un solo PR, porque el cambio es un feature cohesivo con una sola unidad de comportamiento (la opción de respaldo en el challenge); partirlo en PRs encadenados obligaría a uno dependiente del otro sin aislar riesgo real. Riesgo de carga de revisión declarado en el cuerpo del PR y al humano.
