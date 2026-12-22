# Feature 122 — Consumir métricas reales de usuarios en el listado

Issue: countergank/ui-user#122 (ui, feature, Estimate 3) · Branch: `feature/122-consumir-metricas-reales-usuarios`
Base: `origin/develop` · Backend: `countergank/api-user` `GET /admin/users/metrics` (ya expuesto)

## Specs

Source: criterios de aceptación del issue, citados literalmente.

- **S1** — «Los KPIs total/activos/bloqueados/no verificados muestran los valores de `metrics`.»
- **S2** — «La distribución de roles usa `metrics.roleDistribution`.»
- **S3** — «Los contadores de roles y permisos del subtítulo usan `GET /roles` y `GET /permissions`.»
- **S4** — «Estados de carga y error visibles (sin `"—"` permanente silencioso).»
- **S5** — «Sin referencias a `SIMULATED_METRICS` ni `ROLE_BARS` en el código.»

No-objetivos citados: «Gráficos nuevos ni cambios de layout.» · «Cambios en api-user (todo lo necesario ya existe).»

Source: hallazgos advisory no bloqueantes del linaje nativo `review-c7930d16d976d4a0` (aprobado y con autoridad quemada), citados literalmente; el humano ordenó corregirlos todos.

- **S6** — R2-duplicated-permissions-request: «The new fetchPermissionsTotal hand-builds the same "/permissions?page=1&limit=100" request that the pre-existing catalogue fetch in the same module performs, duplicating the endpoint path and the limit=100 API-maximum constant in two independent places with no shared definition». Una sola definición del request y una sola consulta de catálogo compartida por el contador y las etiquetas.
- **S7** — R2-permissions-total-placeholder-conflation y R4-permissions-error-silent: «`permissions: permissionsTotal ?? "…"` collapses three distinct query outcomes — unauthorized (query disabled), still loading, and request failed — into one indistinguishable "…" glyph with no error state and no retry» · «If GET /permissions fails, usePermissionsTotal returns undefined and the subtitle renders a permanent ellipsis with no visible error or retry.» · «If GET /roles or GET /permissions fails for an admin who can otherwise see the list, the subtitle silently shows 0 or "…" indefinitely with no retry or error signal» (R3-001). Un fallo de `GET /roles` o `GET /permissions` muestra error visible y reintento.
- **S8** — R2-unexplained-test-sentinels: «The S2 test pins the removal of the old simulated data with bare literals — getByText("3") for the role count and queryByText("1,106") as a regression sentinel — with no comment or derivation». Los valores se derivan del fixture o se nombran, sin literales sueltos.
- **S9** — R3-002: «`fetchUserMetrics` is written to fail on schema drift, but no test returns HTTP 200 with a malformed metrics payload.» Un 200 con payload inválido muestra el estado de error de métricas.
- **S10** — Paridad de copy en es, en y pt para las claves nuevas.
- **S11** — Gate local `make ci` en verde.

Source: hallazgos advisory de la segunda revisión nativa, linaje `review-3651cff741ec1d11` (aprobado y con autoridad quemada), citados literalmente; el humano ordenó corregirlos todos.

- **S12** — R2-catalog-key-placement: «The shared catalog identity PERMISSIONS_CATALOG_QUERY_KEY is declared inside the labels consumer hook and imported cross-hook by use-permissions-total, while the fetcher it belongs to (fetchPermissionsCatalog) and the URL constant live in permissions.ts. … placing the key beside fetchPermissionsCatalog would make the coupling visible.»
- **S13** — R2-counter-error-duplication: «The retry handler re-evaluates inline the same rolesCatalog.isError and permissions.isError predicates already captured in countersFailed, duplicating the failure logic in two places that can drift … and the single combined message list.countersError is rendered even when only one of the two queries failed, so neither the maintainer nor the admin can tell from the UI which count is broken». El reintento se deriva de la misma lista de fallos y el mensaje nombra el contador caído.
- **S14** — R2-total-hook-contract: «The hook keeps the name usePermissionsTotal but no longer returns a number: it returns {total, isError, refetch}. The name promises a count while the contract changed … a rename or a returned shape named after the catalog would keep the name honest.»
- **S15** — R3-single-permissions-request-coverage: «The visible changed tests do not assert the S6 de-duplication behavior: with permission:read granted, both label and total hooks should share one GET /permissions request».
- **S16** — Paridad de copy en es, en y pt para las claves nuevas.
- **S17** — Gate local `make ci` en verde.

Source: hallazgos advisory de la tercera revisión nativa, linaje `review-b2097de5eae0f9f9` (aprobado y con autoridad quemada), citados literalmente; el humano ordenó corregirlos.

- **S18** — R2-message-guard-duplication: «countersMessage re-encodes the countersFailed predicate as a null branch (!countersFailed ? null : ...) while the JSX at the render site independently re-checks countersFailed before rendering the alert, so the not-failed case is guarded in two coupled places». Una sola guarda gobierna el aviso.
- **S19** — R2-unreachable-fallback-branch: «The nested ternary that selects countersMessage uses optional chaining (failedCounters[0]?.key) and an else branch that returns list.countersErrorPermissions, implying failedCounters can be empty or start with an undefined entry when countersFailed is true; that state is unreachable …». Cada fallo lleva su propia clave de mensaje y no hay rama muerta.
- **S20** — Gate local `make ci` en verde.

## Tasks

- **T1** — S1, S2 · `src/features/users/types.ts` (`userMetricsSchema`), `api.ts` (`fetchUserMetrics`), `hooks/use-user-metrics.ts`, `users-page.tsx` (KPIs desde `total/active/locked/unverifiedEmail`), `roles-distribution-card.tsx` (barras desde `roleDistribution`) · commit: pendiente de autorización humana
- **T2** — S3 · `permissions.ts` (`fetchPermissionsTotal`), `hooks/use-permissions-total.ts` (habilitado solo con `permission:read`), `users-page.tsx` (subtítulo con `roles.length` y el total de permisos) · commit: pendiente de autorización humana
- **T3** — S4 · `users-page.tsx` (estado de carga y `ErrorView` con reintento para las métricas), `roles-distribution-card.tsx` (carga y mensaje de error sin segundo botón de reintento) · commit: pendiente de autorización humana
- **T4** — S5 · baja de `src/features/users/users-list-metrics.ts`; `es.ts`, `en.ts`, `pt.ts` con `users.list.metrics.loading` y `users.list.metrics.error` · commit: pendiente de autorización humana
- **T5** — S1-S4 · `users-page.integration.test.tsx` (6 tests nuevos + handlers MSW de `/admin/users/metrics` y `/permissions`) · commit: c73383d
- **T6** — S6 · `src/features/users/permissions.ts` (un solo `fetchPermissionsCatalog`), `hooks/use-permission-labels.ts`, `hooks/use-permissions-total.ts` (misma clave de consulta) · commit: ad064b7
- **T7** — S7, S10 · `users-page.tsx` (contadores del subtítulo con estado de error y reintento; subtítulo sin permisos cuando falta `permission:read`), `es.ts`, `en.ts`, `pt.ts` · commit: ad064b7
- **T8** — S8, S9 · `users-page.integration.test.tsx` (centinelas nombrados, handler de métricas inválidas, error y reintento de contadores) · commit: ad064b7
- **T9** — S11 · gate local `make ci` exit 0 y registro en el documento · commit: ad064b7
- **T10** — S12, S14 · `src/features/users/permissions.ts` (clave de catálogo junto al fetcher), `hooks/use-permission-labels.ts`, `hooks/use-permissions-catalog.ts` (reemplaza `use-permissions-total.ts`), `users-page.tsx` · commit: 5ee3e59
- **T11** — S13, S16 · `users-page.tsx` (reintentos derivados de la misma lista de fallos y mensaje por contador caído), `es.ts`, `en.ts`, `pt.ts` · commit: 5ee3e59
- **T12** — S15 · test de un solo `GET /permissions` compartido por ambos hooks · commit: 5ee3e59
- **T13** — S17 · gate local y registro en el documento · commit: 5ee3e59
- **T14** — S18, S19 · `src/features/users/users-page.tsx` (cada entrada de `failedCounters` con su `messageKey`, aviso gobernado por una sola guarda `countersMessage === null`, sin rama muerta) · commit: 703e089
- **T15** — S20 · gate local y registro en el documento · commit: 703e089

## Log

- **L1** — Invocación de la skill `kickoff` sin tópico nombrado (`.agents/skills/kickoff/SKILL.md`).
- **L2** — Elección del humano entre los candidatos presentados: «#122 Métricas reales del listado (est 3)».
- **L3** — Bootstrap: board `ui-user` #6 → `In Progress`, rama `feature/122-consumir-metricas-reales-usuarios` creada desde `origin/develop` con `--no-track`, 0 commits sobre la base. Issue con board, `Estimate 3` y assignee completos.
- **L4** — Exploración: el listado mostraba `"—"` en total/activos/bloqueados/sin verificar (`users-page.tsx:96`), `SIMULATED_METRICS = { roles: 3, permissions: 22 }` (`users-list-metrics.ts:7`) y `ROLE_BARS` fijos (`roles-distribution-card.tsx:7-11`); `GET /permissions` ya se pedía en `permissions.ts` con `limit=100` y `GET /roles` en `roles.ts`; el guard de `permission:read` para pedir el catálogo es el patrón de `permissions-card.tsx` (issue 126 S6) y `USERS_QUERY_KEY` (`["admin","users"]`) invalida por prefijo, así que la clave `["admin","users","metrics"]` se refresca con las mutaciones existentes.
- **L5** — Contrato del API confirmado en `countergank/api-user/src/user/dto/user-metrics.dto.ts` y `src/user/controller/user.controller.ts:103`: `GET /admin/users/metrics` → `{ total, active, locked, unverifiedEmail, newLast30Days, newPrevious30Days, roleDistribution }`.
- **L6** — TDD: los 6 tests nuevos se escribieron primero y se observó RED (6 fallos: sin `kpi-total`, sin `role-distribution-card`, subtítulo con valores fijos, sin estado de carga ni de error); después GREEN con 37/37 en `users-page.integration.test.tsx`.
- **L7** — Ajustes de gate: Biome `lint/a11y/useSemanticElements` pidió `<output>` en lugar de `role="status"`, ESLint `restrict-template-expressions` exigió `String(...)` en el ancho de la barra y `no-empty-function` en el diferido del test. `pnpm lint` y `pnpm typecheck` en verde.
- **L8** — Gate local `make ci` (lint + typecheck + test:coverage + build) en verde (exit 0). Suite completa: 129 archivos, 1230 tests (6 nuevos sobre los 1224 previos). `users-page.integration.test.tsx`: 37/37.
- **L9** — `Risk: none`: no hay datos irreversibles, ni seguridad, ni contratos consumidos por otros (los cambios en `api.ts`, `types.ts` y `permissions.ts` son exportaciones nuevas y aditivas), ni concurrencia, ni entrega; los tests nuevos pinchan cada criterio. Verificación inline: RED observado, GREEN, `make ci` exit 0.
- **L10** — Sin commit: AGENTS.md exige autorización humana explícita para el commit exacto después de ver el diff. Cierre pendiente de esa autorización.
- **L11** — Autorización humana: «ok perfecto, vamos con comit push y pr entonces». Commit `c73383d` (13 archivos, +381 −53) en `feature/122-consumir-metricas-reales-usuarios`, push con upstream y PR #160 a `develop`; board `ui-user` #6 → `In Review`.
- **L12** — CI del PR #160 en verde: `commitlint` 12s, `quality-gates` 2m7s, `e2e` 48s, `Preview build` 29s.
- **L13** — Revisión nativa (RDD encendido): linaje `review-c7930d16d976d4a0`, tier `medium`, 4 lentes (`review-risk`, `review-resilience`, `review-readability`, `review-reliability`), 13 archivos, 434 líneas, presupuesto de corrección 200. Primer intento de captura bloqueado por generación: `nan/glm5.3` agotó 32768 tokens de salida razonando en `review-readability` (`stopReason: length`, `prepared_reviewers: 0`, `submitted_reviewers: 0`, sin veredicto admitido, `mutation_performed: false`); STATUS fresca reofreció el mismo grupo y se relanzó una vez: los 4 revisores emitieron veredicto, el linaje quedó **approved** y el acknowledgement exacto quemó la autoridad (`gentle-ai.review-acknowledged/v1`, revisión consumida `sha256:30d5ba5b30ecafabb7254f35a6daae297dc001e389baa82e118b88b2bdf82e2e`). 6 hallazgos advisory no bloqueantes (R2-duplicated-permissions-request, R2-permissions-total-placeholder-conflation, R2-unexplained-test-sentinels, R3-001, R3-002, R4-permissions-error-silent).
- **L14** — Orden humana: «corregimos todos los hallazgos, commit y push». Se agregan S6-S11 y T6-T9; la corrección se delega a un writer por backstop de contexto, con verificación y commit a cargo del padre.
- **L15** — Writer `gentle-ai-worker` (tarea `mxytgdss-1-awd3`): S6 una sola `fetchPermissionsCatalog` con URL nombrada y clave `PERMISSIONS_CATALOG_QUERY_KEY` compartida por etiquetas y contador; S7/S10 subtítulo con error y reintento que refresca solo lo fallido; S8 centinelas derivados (`DISTRIBUTED_ROLE_COUNT`) y nombrados (`RETIRED_SIMULATED_ROLE_COUNT`); S9 test de 200 con payload de métricas inválido (ya pasaba antes: el defecto era falta de cobertura, no de comportamiento). RED observado en el test S7 (sin alerta para `/roles` + `/permissions` fallidos); GREEN 71/71 en `users-page` + `users-detail-page`.
- **L16** — Cierre del padre: se agregó el subtítulo sin permisos cuando la sesión no tiene `permission:read` (`list.subtitleNoPermissions` en es/en/pt), con lo que el caso «no autorizado» deja de mostrar «…». `pnpm lint` y `pnpm typecheck` en verde; `make ci` exit 0; commit `ad064b7` (`fix(users): show counter errors in list header`, 8 archivos, +123 −45). Slice acumulado: 554 líneas en 2 commits, publicados en el mismo PR #160 por pedido humano.
- **L17** — CI del PR #160 para `bf40b35` (run 51093911878) en verde: `commitlint` 11s, `quality-gates` 2m35s, `e2e` 3m29s, `Preview build` 24s.
- **L18** — Segunda revisión nativa: linaje `review-3651cff741ec1d11`, tier `medium`, 3 lentes (`review-resilience`, `review-readability`, `review-reliability`), 9 archivos, 189 líneas, presupuesto de corrección 95. Los 3 revisores emitieron veredicto en la primera pasada; linaje **approved** y autoridad quemada (`gentle-ai.review-acknowledged/v1`, revisión consumida `sha256:32ce5cf65cb1cbf34abdaa25c6b9ac2754d0dc64c461b6d10f182438ec41d29e`). 4 hallazgos advisory no bloqueantes, todos SUGGESTION: R2-catalog-key-placement, R2-counter-error-duplication, R2-total-hook-contract, R3-single-permissions-request-coverage.
- **L19** — Orden humana: «corregimos todos commit y push». Se agregan S12-S17 y T10-T13.
- **L20** — Writer `gentle-ai-worker` (tarea `mxyvg0mc-1-jp5f`): S12 clave en `permissions.ts` junto al fetcher; S14 `usePermissionsCatalog` reemplaza `usePermissionsTotal`; S13 lista única `failedCounters` que gobierna fallo, reintento y mensaje, con `countersErrorRoles` / `countersErrorPermissions` (S16 en es/en/pt); S15 test nuevo `hooks/use-permissions-catalog.test.tsx` que prueba un solo `GET /permissions` para ambos hooks. RED observado en los dos tests S13 y en la resolución del hook nuevo; GREEN 76/76 en los 4 archivos de la zona. Cierre del padre: `countersMessage` devuelve `null` cuando no hay fallos, `pnpm lint` y `pnpm typecheck` en verde, `make ci` exit 0; commit `5ee3e59` (`fix(users): name which list counter failed`, 9 archivos, +129 −16; renombre de `use-permissions-total.ts` a `use-permissions-catalog.ts`).
- **L21** — CI del PR #160 para `841cf92` (run 51111756350) en verde: `commitlint` 16s, `quality-gates` 2m43s, `e2e` 58s, `Preview build` 34s. Tercera revisión nativa: linaje `review-b2097de5eae0f9f9`, tier `medium`, 3 lentes, 11 archivos, 198 líneas, presupuesto 99; los 3 revisores emitieron veredicto en la primera pasada, linaje **approved** y autoridad quemada (`gentle-ai.review-acknowledged/v1`, revisión consumida `sha256:0ee578732cf8b2e92aea8598a031f8e4d102b2e8bea8e3c958518fa6fcac405a`). 2 hallazgos SUGGESTION: R2-message-guard-duplication y R2-unreachable-fallback-branch, los dos sobre el bloque `countersMessage` de la ronda anterior.
- **L22** — Orden humana: «corregimos, commit push». `failedCounters` pasa a llevar el `messageKey` de cada contador caído y el aviso se gobierna con una sola guarda (`countersMessage === null`), sin rama muerta ni fallback engañoso. Primer intento con destructuring y comparación contra `undefined` rechazado por ESLint `no-unnecessary-condition`; se resolvió con `failedCounters.length` (0, 1 o 2). `pnpm lint`, `pnpm typecheck`, 76/76 en los 4 archivos de la zona y `make ci` exit 0. Commit `703e089` (`refactor(users): single guard for counter alert`, 1 archivo, +20 −12).
