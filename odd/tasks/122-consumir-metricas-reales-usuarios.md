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

## Tasks

- **T1** — S1, S2 · `src/features/users/types.ts` (`userMetricsSchema`), `api.ts` (`fetchUserMetrics`), `hooks/use-user-metrics.ts`, `users-page.tsx` (KPIs desde `total/active/locked/unverifiedEmail`), `roles-distribution-card.tsx` (barras desde `roleDistribution`) · commit: pendiente de autorización humana
- **T2** — S3 · `permissions.ts` (`fetchPermissionsTotal`), `hooks/use-permissions-total.ts` (habilitado solo con `permission:read`), `users-page.tsx` (subtítulo con `roles.length` y el total de permisos) · commit: pendiente de autorización humana
- **T3** — S4 · `users-page.tsx` (estado de carga y `ErrorView` con reintento para las métricas), `roles-distribution-card.tsx` (carga y mensaje de error sin segundo botón de reintento) · commit: pendiente de autorización humana
- **T4** — S5 · baja de `src/features/users/users-list-metrics.ts`; `es.ts`, `en.ts`, `pt.ts` con `users.list.metrics.loading` y `users.list.metrics.error` · commit: pendiente de autorización humana
- **T5** — S1-S4 · `users-page.integration.test.tsx` (6 tests nuevos + handlers MSW de `/admin/users/metrics` y `/permissions`) · commit: pendiente de autorización humana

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
