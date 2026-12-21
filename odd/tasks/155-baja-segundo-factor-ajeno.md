# Feature 155 — Baja del segundo factor ajeno en el detalle admin

Issue: countergank/ui-user#155 (ui, feature, Estimate 2) · Branch: `feature/155-baja-segundo-factor-ajeno`
Base: `origin/develop` · Backend: countergank/api-user#578 `DELETE /admin/users/:id/2fa` (merged, permiso `user:two-factor-reset`)

## Specs

Source: criterios de aceptación del issue, citados literalmente.

- **S1** — El detalle admin muestra el estado del segundo factor (activo/inactivo) del usuario a partir de `twoFactorEnabled`, que `UserDTO` pasa a parsear.
- **S2** — La card de acciones administrativas ofrece «Quitar segundo factor» solo con el permiso dedicado y abre un diálogo de confirmación que explica el efecto y el aviso por email al afectado.
- **S3** — El diálogo pide la contraseña del administrador actor, obligatoria antes de habilitar la confirmación, y no envía códigos del afectado.
- **S4** — Confirmada la baja, el estado del detalle pasa a inactivo sin recargar la página y se anuncia el email de aviso que envía el API.
- **S5** — La acción aparece deshabilitada sobre la propia cuenta del administrador y sobre un usuario sin 2FA activo, con el motivo visible.
- **S6** — Los errores del API se muestran con copy i18n: permiso insuficiente, contraseña incorrecta, factor no activo y error de red con reintento.
- **S7** — Hay paridad de copy en es, en y pt.
- **S8** — Tests de componente cubren el flujo completo, el rechazo por contraseña incorrecta, el 403 por permiso, el caso sin 2FA activo y el bloqueo sobre la propia cuenta.

## Tasks

- **T1** — S1 · `src/features/users/types.ts` (userSchema parsea `twoFactorEnabled`), `src/features/users/users-detail/account-status-card.tsx` · commit: 4ff47b4
- **T2** — S2, S3, S5 · `src/features/authorization/permissions.ts` (`user:two-factor-reset`), `users-detail/admin-actions-card.tsx`, `components/remove-two-factor-dialog.tsx`, `hooks/use-reset-user-two-factor.ts` · commit: 4ff47b4
- **T3** — S4, S6 · `src/features/users/api.ts` (`resetUserTwoFactor`), `hooks/use-reset-user-two-factor.ts` (semilla del detalle), `components/remove-two-factor-dialog.tsx` (copy de error y aviso del email) · commit: 4ff47b4
- **T4** — S7 · `src/lib/i18n/locales/es.ts`, `en.ts`, `pt.ts` · commit: 4ff47b4
- **T5** — S8 · `remove-two-factor-dialog.integration.test.tsx` (13 tests), `users-detail-two-factor.integration.test.tsx` (8 tests) · commit: 4ff47b4

## Log

- **L1** — Invocación de la skill `kickoff` sin tópico nombrado (`.agents/skills/kickoff/SKILL.md`).
- **L2** — Elección del humano sobre los candidatos presentados: «Go with #155 (2FA reset in admin detail)».
- **L3** — Elección de continuidad: el eje de las últimas features cerradas es el segundo factor (#146, #147, #150, #151) y este ticket es su continuación administrativa; `countergank/api-user#578` está cerrado, así que el bloqueo del issue quedó liberado.
- **L4** — Bootstrap: board `ui-user` #6 → `In Progress`, rama `feature/155-baja-segundo-factor-ajeno` creada desde `origin/develop` con `--no-track`, 0 commits sobre la base.
- **L5** — Exploración delegada a `gentle-ai-explore`: `UserDTO` (`src/features/users/types.ts:3-20`) no parseaba `twoFactorEnabled` y zod lo descartaba; patrón de baja propia en `src/features/profile/disable-two-factor-dialog.tsx`; catálogo de errores sin `UA-AUTH-016` y con `UA-AUTH-012`/`UA-AUTH-002` con copy de otro contexto, así que el diálogo usa copy propia para esos casos.
- **L6** — Contrato del API confirmado en `countergank/api-user` (`src/user/controller/admin-two-factor.controller.ts`, `src/user/api-docs/admin-two-factor.decorator.ts`): `DELETE /admin/users/:id/2fa`, permiso `user:two-factor-reset`, body `{ adminPassword }`, 200 `{ twoFactorEnabled: false }`, 400 `UA-AUTH-012` (factor inactivo) y `UA-AUTH-016` (auto-target), 401 `UA-AUTH-002` (step-up), 403 (permiso).
- **L7** — TDD: los 19 tests nuevos de ese momento se escribieron primero y se observó RED (módulo del diálogo inexistente y filas ausentes); después GREEN. El total final es 20: el test del borde `twoFactorEnabled` ausente se sumó en L11.
- **L8** — `users-detail-page.integration.test.tsx` tenía una aserción `getByText(detail.status.inactive)` que pasó a ser ambigua al sumar la fila del segundo factor; se acotó al badge (`{ selector: "span" }`) sin perder la intención original.
- **L9** — Gate local `make ci` (lint + typecheck + test:coverage + build) en verde (exit 0). Suite completa observada antes del último ajuste de formato: 129 archivos, 1218 tests.
- **L10** — Risk: item 2 (acción de seguridad de cuenta con step-up de credencial y permiso dedicado) e item 3 (`userSchema` compartido con listado/edición/toggle, cambio aditivo y opcional). Verificación independiente encargada a `gentle-ai-verify`.
- **L11** — `gentle-ai-verify` dictaminó S1-S8 cubiertos y sin bloqueantes de commit; único advisory: faltaba un test del borde `twoFactorEnabled` ausente en el payload. Se agregó ese test (T5 pasa a 8 tests, 20 en total) y se re-verificó: 8/8, lint y typecheck en verde.
- **L12** — Revisión nativa: el linaje `review-9b482e07baa0ccc1` (tier medium) frenó en `correction_required` por el finding `R3-invalid-msw-listen-option`, que afirma que `onUnhandledFrame` es una opción inválida de MSW. Es un falso positivo: MSW 3.0.3 declara `onUnhandledFrame` en `SharedOptions` (`node_modules/msw/lib/_chunks/shared-options.d.ts:10-15`, con el ejemplo `server.listen({ onUnhandledFrame: 'error' })`), 8+ tests existentes la usan y `pnpm typecheck` sale 0. Por decisión explícita del humano se abandonó el linaje (`review abandon`, actor `leandrojaviercepeda`, reason `operator_disposition`, registro `gentle-ai.review-reclaim-record/v1` en cuarentena).
- **L13** — Linaje fresco `review-0c0fbf8e6a05f80d` (tier high por escalación de item 2, 4 lentes, consentimiento concedido por el humano con `consentBinding 92ed5e1d-9c5a-46a7-a0fe-b7f1d35b66b3`): los 4 revisores corrieron, no hubo refuter y el linaje quedó **approved**; el acknowledgement exacto se ejecutó y la autoridad quedó quemada (`gentle-ai.review-acknowledged/v1`). 4 hallazgos advisory no bloqueantes (quedan como trabajo posterior, no reabren esta revisión).
- **L14** — A pedido del humano se resolvieron los 4 advisory de L13: el test de doble envío ahora usa un `DELETE` demorado y verifica el botón deshabilitado en vuelo, se quitó la semilla de caché muerta, se unificó la clave `twoFactorReset.notActive` (se eliminó `errors.notActive` en es/en/pt) y L7 aclara el conteo. Gate `make ci` exit 0.
- **L15** — Tercer linaje `review-bb039a9db03a03c3` (tier high, mismos 4 lentes): el primer intento falló por generación del transporte (`nan/deepseek-v4-pro` agotó el razonamiento en `review-reliability`, `stopReason: length`, sin veredicto, `prepared_reviewers: 0`); STATUS reofreció el mismo grupo y se relanzó una vez: **approved** sin refuter, acknowledgement ejecutado (autoridad quemada). Advisory nuevos: `R2-blocked-reason-naming` y `R2-selector-change-context` (sugerencias de legibilidad) y `R4-remove-two-factor-inflight-close-duplicate` (WARNING: cerrar el diálogo en vuelo limpiaba el estado pendiente y permitía un segundo DELETE).
- **L16** — Se resolvieron `R2-blocked-reason-naming` (variable renombrada a `secondFactorBlockedReason`) y `R4-remove-two-factor-inflight-close-duplicate` (el diálogo ignora el cierre mientras la mutación está pendiente; el éxito cierra directo sin pasar por la guarda). `R2-selector-change-context` queda documentado en L8: en este repo los comentarios están prohibidos por AGENTS.md. Test nuevo: el diálogo no cierra con Escape mientras el DELETE está en vuelo. Total 21 tests.
- **L17** — Cierre de la implementación: commit `4ff47b4` en `feature/155-baja-segundo-factor-ajeno` con las 14 rutas de la feature (1069 inserciones, 4 borrados, ~600 de tests). Slice único por decisión de entrega: la feature es una sola unidad de comportamiento (la baja del 2FA ajeno), así que se publica junto en un PR a `develop`. Cuarto linaje `review-5c60f97679351502` (tier high, 4 lentes) quedó **approved** y su autoridad fue quemada con el acknowledgement exacto; el primer intento de captura se rechazó por un hash mal copiado y el segundo corrió con los bindings reofrecidos por STATUS. Advisory nuevos de esa pasada (no bloqueantes, trabajo posterior): `R2-remove-two-factor-dead-null-branches`, `R2-remove-two-factor-two-close-paths`, `R2-two-factor-active-rule-duplicated`, `R3-two-factor-absent-inactive`, `R4-001` (fallo de red después de que el servidor aplicó el DELETE).
