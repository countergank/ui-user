# Feature 52 — Construir el listado de roles

Issue: countergank/ui-user#52 (ui, feature, Estimate 3) · Branch: `feature/52-construir-listado-de-roles`
Base: `origin/develop` (`74c06fd`) · Backend: `countergank/api-user` `GET /roles`, `GET /permissions`

## Specs

Source: cuerpo del issue #52, citado literalmente.

- **S1** — «Ruta `/admin/roles`.»
- **S2** — «Tabla de roles con su metadata.»
- **S3** — «Detalle expandible con los permisos del rol.»
- **S4** — «`Table` con columnas: **Nombre**, **Descripción**, **Sistema** (`Badge`), **Por defecto** (`Badge`), **Permisos** (cantidad), **Acciones**.»
- **S5** — «Fila expandible o `Sheet` con la lista de permisos.»
- **S6** — «i18n (namespace `rbac`): `rbac.roles.title`, `rbac.roles.columns.name|description|system|default|permissions|actions`, `rbac.roles.badges.system|default`, `rbac.roles.empty`, `rbac.roles.detail.permissions`.»
- **S7** — «Muestra todos los roles con su metadata.»
- **S8** — «`isSystem` e `isDefault` se distinguen con `Badge`.»
- **S9** — «El detalle lista los permisos del rol.»
- **S10** — «La sección respeta el permiso `role:read`.»
- **S11** — «Test con MSW y test axe.»
- **S12** — «Claves presentes en los tres idiomas.»
- **S13** — Contrato citado: «`GET /roles`. Cada rol tiene `name`, `description`, `permissionIds`, `isSystem` y `isDefault` (`src/rbac/entities/role.entity.ts`).»
- **S14** — Dato citado: «Los roles de sistema son `admin` (permiso `*`), `user` (`user:read`, `user:update`) y `viewer` (`user:read`).»

Source: estándares del repo.

- **S15** — Gate local `make ci` en verde.
- **S16** — Sin comentarios de código (AGENTS.md): solo JSDoc de API exportada cuando aporta.

## Tasks

- **T1** — S1, S10 · `src/routes/roles-route.tsx`, `src/routes/index.tsx`, `src/routes/routes.test.tsx`: ruta `/app/roles` con `RequireSection` (el navegador ya declara la entrada con `role:read`) y orden de hijos actualizado · commit: 672cd1f
- **T2** — S2, S7, S13 · `src/features/rbac/types.ts`, `src/features/rbac/api.ts`, `src/features/rbac/hooks/use-roles.ts`: esquema zod del rol (`_id`, `name`, `description`, `permissionIds`, `isSystem`, `isDefault`), `GET /roles?page=1&limit=100` y query `["rbac","roles"]` · commit: 672cd1f
- **T3** — S4, S8 · `src/features/rbac/roles-columns.tsx`: seis columnas (Nombre, Descripción, Sistema, Por defecto, Permisos, Acciones), `Badge` para `isSystem`/`isDefault` y botón de acción con `aria-label` por rol · commit: 672cd1f
- **T4** — S3, S5, S9 · `src/features/rbac/role-permissions-sheet.tsx`: `Sheet` con la lista de `permissionIds` del rol · commit: 672cd1f
- **T5** — S2, S7 · `src/features/rbac/roles-page.tsx`: cabecera, `DataTable`, estados de carga/vacío/error con reintento · commit: 672cd1f
- **T6** — S6, S12 · `src/lib/i18n/locales/{en,es,pt}.ts`, `src/lib/i18n/resources.ts`: namespace `rbac` con `rbac.roles.*` en los tres idiomas, `RbacTranslationTree` y registro en `namespaces`/`bundles` · commit: 672cd1f
- **T7** — S11 · `src/features/rbac/roles-page.integration.test.tsx`: MSW inline para `GET /roles`, 9 tests (tabla, badges, estado vacío, error + reintento, detalle por rol, dos de axe) · commit: 672cd1f
- **T8** — S15, S16 · gate local `make ci` bajo Node 22 y registro en el documento · commit: 672cd1f

## Log

- **L4** — Mapa de exploración (`gentle-ai-explore`): el shell de consola ya declara `/app/roles` en `CONSOLE_NAV` con `requiredPermission: roleRead` y `nav.roles` en los tres locales; faltaban la ruta y la página. Sin precedente de filas expandibles en `src` (no hay `Collapsible`), sí de `Sheet` (`audit-log-detail-sheet.tsx`). `/roles` y `/permissions` ya se consumen desde `src/features/users/{roles,permissions}.ts` con `description` solamente; no existe DTO con `isSystem`/`isDefault`/`permissionIds`. Contrato del API: envoltura paginada `{data,total,page,limit,totalPages}` y rol `{_id,name,description?,permissionIds,isSystem,isDefault}`. El artboard `design/app/06-roles-permisos.html` muestra tarjetas y matriz, no la tabla del issue: rige el issue (S4, S5).
- **L5** — Decisiones de implementación: (a) la ruta es `/app/roles`, no `/admin/roles`, porque esta consola monta todo en `/app` y `/admin/*` son rutas del API; (b) el detalle va en `Sheet` (S5 permite «Fila expandible o `Sheet`») y la columna Acciones expone el botón que lo abre; (c) el conteo de permisos es `permissionIds.length`, sin enriquecer con `/permissions` (eso es de #56); (d) los dos casos de `src/routes/guards.test.tsx` que usaban `/app/roles` como sección sin construir pasan a `/app/settings/deliveries` (entrada `implemented: false` del navegador), porque `/app/roles` ya no cae en el placeholder.
- **L6** — TDD: el test de integración se escribió primero y falló por módulo inexistente (RED); tras T1–T6 quedó en 9/9 (GREEN). `pnpm lint` y `pnpm typecheck` en verde tras corregir formato, orden de imports y dos reglas de ESLint en el test.

- **L1** — Pedido del humano, verbatim: «/kickoff».
- **L2** — Bootstrap: board `ui-user` #6 (project `PVT_kwDOBxekRc4Bpt0O`) → issue #52 en `Todo`, sin `Estimate`, assignee `leandrojaviercepeda`, sin bloqueos por issues abiertos. Candidatos presentados: #52 (recomendado), #56, #49, #45. Elección del humano: «#52 Listado de roles — Estimate 3 (recomendado)» y confirmación del Estimate: «3 (recomendado para #52)».
- **L3** — Board actualizado: item `PVTI_lADOBxekRc4Bpt0OzhFLfQw`, `Estimate=3` (`PVTF_lADOBxekRc4Bpt0OzhoIIE8`), `Status=In Progress` (opción `47fc9ee4`). Verificado por GraphQL: `{'Status': 'In Progress', 'Estimate': 3.0}`. Rama `feature/52-construir-listado-de-roles` creada desde `origin/develop` con `--no-track`, 0 commits sobre la base.
- **L7** — T8: gate local `make ci` (lint + typecheck + test:coverage + build) **exit 0** bajo Node 22 (`~/.nvm/versions/node/v22.23.4`); 419 archivos revisados por Biome, bundle construido. `assess` de RDD: `rddLine: on`, `risk: medium`, `nativeReviewOutcome: unknown` porque el candidato tiene archivos sin trackear y todavía no hay commit (el repo exige autorización humana explícita por commit exacto); plan devuelto: `writerSelfVerification: true`, `independentVerifier: false`, `structuralReadbackOnly: false`. Sin commits: pendiente de autorización humana.
- **L8** — Slice entregado: commit `672cd1f` «feat(rbac): add the roles listing with permission detail» (16 archivos, 686 inserciones, 690 líneas de autor sobre `origin/develop` — por encima de la guía de ~400, registrado como límite del slice). Push de la rama, PR #166 abierto a `develop` (https://github.com/countergank/ui-user/pull/166). Board `ui-user` #6 verificado por GraphQL: `{'Status': 'In Review', 'Estimate': 3.0}`. `assess` del rango commiteado (`baseRef` = `74c06fd`, `committedOnly`): `risk: medium`, `changedPaths: 16`, `changedLines: 690`, `reviewDue: false` (`under_budget`), `rddLine: on`: no se inicia linaje nativo. `git rev-list --count origin/develop..HEAD` = 1.
