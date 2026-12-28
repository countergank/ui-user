# Feature 124 — Consumir auditoría real en tarjetas de usuarios

Issue: countergank/ui-user#124 (ui, feature, Estimate 5) · Branch: `feature/124-auditoria-real-tarjetas-usuarios`
Base: `origin/develop` · Backend: `countergank/api-user` `GET /admin/audit-logs` (ya expuesto)

## Specs

Source: criterios de aceptación del issue, citados literalmente.

- **S1** — «`RecentAuditCard` consume `GET /admin/audit-logs` (últimos N con `limit`).»
- **S2** — «`ActivityCard` consume `GET /admin/audit-logs?userId=:id`.»
- **S3** — «"Ver todo" navega al visor (#47) o queda deshabilitado con mensaje claro hasta que exista.»
- **S4** — «Estado de carga y empty state (sin auditoría) visibles.»
- **S5** — «Sin `AUDIT_ROWS` hardcodeado en el código.»

No-objetivos citados: «El visor completo de auditoría: es #47; este ticket solo cubre las tarjetas.» · «Escritura en audit-logs (solo lectura).»

Source: estándar del repo `docs/error-handling.md:116-117` y `:139`, citado literalmente; las tarjetas hermanas (`sessions-card.tsx`) ya lo cumplen.

- **S6** — «Query/loading errors render `ErrorView` with a retry that refetches» · la tarjeta compacta muestra el error con reintento propio (mismo patrón de `sessions-card.tsx`).

Source: contrato del API confirmado en este repo y en `countergank/api-user`.

- **S7** — `GET /admin/audit-logs` → `{ data, total, page, limit, totalPages }`; cada entrada trae `id`, `action`, `resource`, `createdAt` y opcionales `userId`, `statusCode`, `duration`. El endpoint exige `audit:read`, así que sin ese permiso la consulta no se dispara.

Source: pedido del humano en la sesión, citado literalmente, con la aclaración de alcance que eligió en la misma ronda.

- **S8** — «le agregaria un boton de actualizar al card» — aclarado: «Las dos tarjetas de auditoría» (`RecentAuditCard` y `ActivityCard`) y «En el mismo PR #161». Cada tarjeta refresca su propia consulta (`refetch`) con `ListRefreshButton` reutilizado, el botón se oculta cuando la sesión no tiene `audit:read` y no gira en la carga inicial.

Source: hallazgos advisory no bloqueantes del linaje nativo `review-e9e52423001f24fd` (aprobado y con autoridad quemada), citados literalmente; el humano ordenó corregirlos todos.

- **S9** — R2-cn-single-arg-passthrough: «The new className passthrough wraps a single argument in cn(), which merges nothing here; combined with the doc comment claiming the default icon button size stays untouched, the wrapper suggests sizing conflict resolution happens at this call site when it actually depends on the Button component's internal class merging, misleading the next maintainer about where the override takes effect.»
- **S10** — R2-duplicate-audit-state-ladder: «The two audit cards introduced by this change each carry a near-identical copy of the forbidden/loading/error-with-retry/empty ladder and the refresh-plus-viewAll header, but their row rendering silently diverges: the list card color-codes statusCode via toneOf inside an AuditRow subcomponent that threads a language prop, while the detail card renders the same auditEntryMeta and formatRelative data inline with no status tone and reads the language directly. Nothing explains the asymmetry, so a maintainer who changes one card's states, retry wording, or tone semantics has no signal that the sibling card renders the same data differently and must be kept in step.»
- **S11** — R2-i18n-duplicated-pending-copy: «The new viewerPending, empty and forbidden strings are duplicated verbatim between the list-side audit namespace and the detail activity namespace in each of the three locales, so the identical pending-viewer sentence now lives in six places across the codebase; when the audit viewer ships, every copy must be located and updated separately instead of sharing one key.»
- **S12** — R2-toneof-unexplained-boundaries: «toneOf maps every statusCode below 400 — including 1xx informational and 3xx redirect responses such as 302 or 304 — to the success green, with no named constant or comment stating the boundary; a future reader cannot tell whether treating non-2xx statuses as success is intentional, and the same mapping is absent from the detail card's rendering of identical data.»
- **S13** — R3-createdAt-weak-validation: «createdAt is validated only as an arbitrary string, so a malformed timestamp that is still a string passes the API validation layer and reaches formatRelative in both cards; the failure path for a non-datetime createdAt is not covered.»
- **S14** — R3-permission-pending-forbidden: «The card renders the forbidden state whenever canRead is false, including while the permissions query is still loading, so an administrator who actually holds audit:read can see a transient false forbidden state before the audit request starts. The same branch exists in the activity card at src/features/users/users-detail/activity-card.tsx:63.»
- **S15** — Paridad de copy en es, en y pt para las claves nuevas o movidas.
- **S16** — Gate local `make ci` en verde.

## Tasks

- **T1** — S1, S2 · `src/features/audit/types.ts`, `api.ts`, `format.ts`, `hooks/use-audit-logs.ts` · commit: 4280ebf
- **T2** — S1, S3, S4, S5 · `src/features/users/recent-audit-card.tsx` · commit: 4280ebf
- **T3** — S2, S3, S4 · `src/features/users/users-detail/activity-card.tsx`, `users-detail-page.tsx` · commit: d5414cb
- **T4** — S4, S6, S7 · `src/lib/i18n/locales/{es,en,pt}.ts` · commit: 4280ebf
- **T5** — S1-S7 · tests: `src/features/audit/format.test.ts`, `src/features/users/recent-audit-card.integration.test.tsx`, `src/features/users/users-detail/activity-card.integration.test.tsx` y handlers MSW en los tests de página existentes · commit: 4280ebf (listado) + d5414cb (detalle)
- **T6** — S8 · `src/features/users/recent-audit-card.tsx`, `src/features/users/users-detail/activity-card.tsx`, `src/lib/i18n/locales/{es,en,pt}.ts` · commit: pendiente de autorización humana
- **T7** — S8 · tests de refresco en `recent-audit-card.integration.test.tsx` y `activity-card.integration.test.tsx` · commit: pendiente de autorización humana
- **T8** — S9, S12 · `src/components/data-list/list-refresh-button.tsx` (className directo al `Button`, sin `cn`), `src/features/audit/format.ts` (`auditStatusTone` como API exportada con los límites nombrados en su JSDoc) · commit: pendiente de autorización humana
- **T9** — S10, S11 · `src/features/audit/audit-feed.tsx` (estado único de la tarjeta + lista de entradas compartida), `recent-audit-card.tsx`, `users-detail/activity-card.tsx`, `src/lib/i18n/locales/{es,en,pt}.ts` (`common.audit.{viewerPending,empty,forbidden}` compartidas) · commit: pendiente de autorización humana
- **T10** — S13, S14 · `src/features/audit/types.ts` (`createdAt` como fecha ISO validada), ambas tarjetas (permisos cargando → estado de carga, no forbidden) · commit: pendiente de autorización humana
- **T11** — S9-S15 · tests: `src/features/audit/format.test.ts` (límites de `auditStatusTone`), `recent-audit-card.integration.test.tsx` y `activity-card.integration.test.tsx` (`createdAt` inválido → error; permisos cargando → carga), paridad i18n · commit: pendiente de autorización humana
- **T12** — S16 · gate local `make ci` y registro en el documento · commit: pendiente de autorización humana

## Log

- **L1** — Invocación de la skill `kickoff` sin tópico nombrado (`.agents/skills/kickoff/SKILL.md`).
- **L2** — Elección del humano entre los candidatos presentados: «#124 — auditoría real en tarjetas de usuarios». Cuerpo del issue citado como requisito:

  ```
  # Feature

  ## Contexto
  `RecentAuditCard` del listado muestra filas hardcodeadas (`recent-audit-card.tsx:5-12`) y `ActivityCard` del detalle muestra el cuerpo en `"—"` con "ver todo" deshabilitado. El backend ya expone `GET /admin/audit-logs` paginado con filtros (`userId`, `action`, `resource`, `from`, `to`).

  ## Objetivo
  Consumir auditoría real en ambas tarjetas del módulo usuarios.

  ## No-objetivos
  - El visor completo de auditoría: es #47; este ticket solo cubre las tarjetas.
  - Escritura en audit-logs (solo lectura).

  ## Criterios de aceptación
  - [ ] `RecentAuditCard` consume `GET /admin/audit-logs` (últimos N con `limit`).
  - [ ] `ActivityCard` consume `GET /admin/audit-logs?userId=:id`.
  - [ ] "Ver todo" navega al visor (#47) o queda deshabilitado con mensaje claro hasta que exista.
  - [ ] Estado de carga y empty state (sin auditoría) visibles.
  - [ ] Sin `AUDIT_ROWS` hardcodeado en el código.

  ## Links
  - Backend: `api-user/src/common/audit/audit.controller.ts:31`
  - Issue relacionado: #47 (visor de auditoría)
  ```
- **L3** — Bootstrap: board `ui-user` #6 → `In Progress` (`PVTI_lADOBxekRc4Bpt0OzhJ1U6U`), rama `feature/124-auditoria-real-tarjetas-usuarios` creada desde `origin/develop` con `--no-track`, 0 commits sobre la base. Issue con board, `Estimate 5` y assignee completos.
- **L4** — Exploración (delegada a `gentle-ai-explore`, tarea `my06bf89-1-4ybt`): `recent-audit-card.tsx:5-12` tiene `AUDIT_ROWS` fijo y se renderiza en `users-page.tsx:248`; `activity-card.tsx` renderiza `—` y se renderiza en `users-detail-page.tsx:77` sin `userId`. No existe nada de auditoría en `src/` (solo `PERMISSIONS.auditRead` y el ítem de nav `/app/audit`), no hay contrato en el repo; el patrón de tarjeta con consulta propia y estados forbidden/loading/error+retry/empty es `sessions-card.tsx`. Helpers de fecha en `users-detail/format.ts` (`formatRelative`).
- **L5** — Contrato del API confirmado en `countergank/api-user/src/common/audit/{audit.controller.ts,dto/audit-log-filter.dto.ts,dto/audit-log-response.dto.ts,api-docs/audit-logs.md}` y `common/dto/paginated-response.dto.ts`: `GET /admin/audit-logs` con `@RequirePermissions('audit:read')`, filtros `userId/action/resource/from/to/ipAddress/page/limit` y envelope `{ data, total, page, limit, totalPages }`.
- **L6** — TDD: se escribieron primero `src/features/audit/format.test.ts`, `src/features/users/recent-audit-card.integration.test.tsx` y `src/features/users/users-detail/activity-card.integration.test.tsx`; RED observado (3 archivos, 14 tests fallidos: la tarjeta del listado seguía mostrando `AUDIT_ROWS` y la del detalle `—`).
- **L7** — Implementación: módulo `src/features/audit/` (`types.ts` con `auditLogEntrySchema`/`paginatedAuditLogsSchema`, `api.ts` con `fetchAuditLogs`, `format.ts` con `auditEntryMeta`, `hooks/use-audit-logs.ts` con `AUDIT_LOGS_QUERY_KEY` y `enabled` por `audit:read`), `recent-audit-card.tsx` y `users-detail/activity-card.tsx` con estados forbidden/loading/error+retry/empty, `users-detail-page.tsx` pasando `userId`, y copy nuevo en `es/en/pt` con baja de `list.side.audit.m2..m45`.
- **L8** — GREEN: 94 tests en los 6 archivos de la zona; un test previo de `users-detail-page.integration.test.tsx` pinchaba el `—` de la tarjeta de actividad y se actualizó al nuevo contrato (sin `—`, con la entrada real de auditoría). Se agregaron handlers MSW de `/admin/audit-logs` en `users-detail-sessions` y `users-detail-two-factor` porque ambas páginas ahora consultan la auditoría.
- **L9** — Gate local `make ci` (lint + typecheck + test:coverage + build) en verde (exit 0). Dos pasadas previas fallaron solo por formato de Biome (arrow en una línea y `<output>` en una línea); se resolvió con `pnpm exec biome check --write src` y no se tocó ninguna regla. Suite completa: 133 archivos, 1251 tests en verde.
- **L10** — `Risk: none`: no hay datos irreversibles, ni seguridad (la consulta se habilita solo con `audit:read` y el endpoint ya exige ese permiso), ni contratos consumidos por otros (todo lo nuevo es aditivo: `src/features/audit/` y claves de i18n nuevas; se quitaron solo las claves `list.side.audit.m2..m45` que usaba la tarjeta hardcodeada), ni concurrencia, ni entrega; los tests nuevos pinchan cada criterio. Verificación inline: RED observado, GREEN y `make ci` exit 0.
- **L11** — Sin commit: AGENTS.md exige autorización humana explícita para el commit exacto después de ver el diff. Cierre pendiente de esa autorización.
- **L12** — RDD encendido (`assess` → `rddLine: on`, `risk: medium`, `nativeReviewOutcome: unknown`): el assess nativo no pudo evaluar el candidato porque hay archivos sin trackear y requieren declaración explícita (`gentle-ai review status --contract gentle-ai.review-integration`); la revisión nativa queda para cuando el humano autorice el commit de la unidad de trabajo.
- **L13** — Autorización humana: «Authorize the two commits as proposed». Slice 1 `4280ebf` (`feat(audit): consume audit logs in the users list card`, 12 archivos, +530 −52): módulo `audit`, tarjeta del listado, locales, tests de la tarjeta y handler MSW de `users-page`, más este documento. Slice 2 `d5414cb` (`feat(users): feed the detail activity card from audit logs`, 6 archivos, +296 −8): `activity-card`, `users-detail-page` y los tres tests de detalle. Frontera de slices: 582 + 304 líneas autoradas (886 en total sobre `origin/develop`), por encima de la guía de ~400 por commit; queda registrada acá y la forma de entrega (PR único o encadenado) se decide al publicar.
- **L14** — Pedido humano: «le agregaria un boton de actualizar al card». Aclaración de alcance en la misma ronda: «Las dos tarjetas de auditoría» y «En el mismo PR #161». Se agregan S8, T6 y T7; el commit del slice nuevo queda pendiente de autorización humana.
- **L15** — Revisión nativa: linaje `review-e9e52423001f24fd`, tier `medium`, 19 archivos, 1003 líneas, presupuesto de corrección 200, 4 lentes (`review-risk`, `review-resilience`, `review-readability`, `review-reliability`) corridos en un solo grupo bajo `pi_host_relay` (modelos `nan/deepseek-v4-pro` x3 y `nan/glm5.3` x1). Linaje **approved**; `acknowledge-approved` quemó la autoridad (`gentle-ai.review-acknowledged/v1`, revisión consumida `sha256:8830c00b754e4631b24b4f0884f8b4f4d405af738d0115609da7d146cb3b8522`). 6 hallazgos advisory no bloqueantes: R2-cn-single-arg-passthrough, R2-duplicate-audit-state-ladder (WARNING), R2-i18n-duplicated-pending-copy, R2-toneof-unexplained-boundaries, R3-createdAt-weak-validation, R3-permission-pending-forbidden (WARNING).
- **L16** — Orden humana: «resolvemos todos + commit push». Se agregan S9-S16 y T8-T12; la corrección se delega a un writer por backstop de contexto y el padre verifica, commitea y pushea.
