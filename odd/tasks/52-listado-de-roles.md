# Feature 52 — Construir el listado de roles

Issue: countergank/ui-user#52 (ui, feature, Estimate 3) · Branch: `feature/52-construir-listado-de-roles`
Base: `origin/develop` (`74c06fd`) · Backend: `countergank/api-user` `GET /roles`, `GET /permissions`

## Specs

Source: cuerpo del issue #52, citado literalmente.

- **S1** — «Ruta `/admin/roles`.»
- **S2** — «Tabla de roles con su metadata.»
- **S3** — «Detalle expandible con los permisos del rol.»
- **S4** — (Reescrito por corrección L9, rige el diseño) Tarjetas por rol: nombre, descripción, pills `isSystem` / `isDefault`, «N permisos asignados» y la acción «Editar permisos»; en lugar de la tabla de columnas del texto original del issue.
- **S5** — «Fila expandible o `Sheet` con la lista de permisos.»
- **S6** — (Reescrito por corrección L9) i18n (namespace `rbac`) con las claves del diseño: `rbac.roles.title`, `rbac.roles.subtitle`, `rbac.roles.badges.system|default`, `rbac.roles.card.permissionsAssigned`, `rbac.roles.card.membersPending`, `rbac.roles.matrix.title`, `rbac.roles.matrix.endpoint`, `rbac.roles.matrix.permission`, `rbac.roles.matrix.categories.user|system`, `rbac.roles.matrix.groupCount`, `rbac.roles.empty`, `rbac.roles.error*`; en los tres idiomas.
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
- **L9** — (Corrección del humano, verbatim) «el abm de roles viene en otro ticket? note que no seguiste el design para la pantalla de roles y permisos /home/leandrojaviercepeda/countergank/ui-user/design/app/06-roles-permisos.html». Diagnóstico: no hay ticket de ABM de roles (revisados todos los issues de `ui-user`); el API ya expone `POST /roles` (`role:create`), `PATCH /roles/:id` (`role:update`) y `DELETE /roles/:id` (`role:delete`) en `api-user/src/rbac/controllers/role.controller.ts`; la entidad `Role` no tiene conteo de miembros y no hay endpoint que lo agregue; `GET /permissions` es solo lectura. La implementación anterior siguió el texto del issue (tabla) y no el artboard. Decisiones del humano: alinear la pantalla al diseño y crear los tickets faltantes; mostrar el conteo de miembros como pendiente.
- **L10** — Tickets creados: `ui-user#167` «Construir el ABM de roles en la consola» (feature, ui, Estimate 3, board `ui-user` #6, item `PVTI_lADOBxekRc4Bpt0OzhW1a0E`); `api-user#595` «Exponer la cantidad de miembros por rol» (feature, api, Estimate 2, board `api-user` #4, item `PVTI_lADOBxekRc4BptzMzhW1a3E`); `api-user#596` «Permitir el alta de permisos en el RBAC» (feature, api, Estimate 3, board `api-user` #4, item `PVTI_lADOBxekRc4BptzMzhW1a6w`). Los tres con assignee `leandrojaviercepeda`.

## Specs (corrección — ronda 2)

Source: artboard `design/app/06-roles-permisos.html` y decisiones del humano en L9.

- **S17** — «seguir el design para la pantalla de roles y permisos `design/app/06-roles-permisos.html`»: el artboard es la fuente de verdad del layout y reemplaza la tabla del texto original.
- **S18** — Cabecera con el título «Roles y permisos» y el subtítulo con los totales: «22 permisos en 2 categorías · 3 roles de sistema» (calculado: total de permisos, categorías distintas y roles `isSystem`).
- **S19** — Cada tarjeta de rol muestra nombre, descripción, pills `isSystem` / `isDefault` y «N permisos asignados». El conteo de miembros no tiene contrato en el API: se muestra como pendiente (`api-user#595`).
- **S20** — «Matriz de permisos por rol» (`PUT /roles/:id/permissions` como etiqueta), columnas PERMISO + una por rol, filas agrupadas por categoría con «N permisos» y la descripción de cada permiso, marca `✓` donde el rol tiene el permiso.
- **S21** — El comodín `*` de un rol marca todas las filas de la matriz (rol `admin`).
- **S22** — «Nuevo rol», «Nuevo permiso» y la acción «Editar permisos» quedan fuera de esta pantalla hasta que existan sus tickets (`ui-user#167`, `api-user#596`, `ui-user#51`).
- **S23** — Los permisos se leen de `GET /permissions?page=1&limit=100` (nombre, descripción, categoría), no del catálogo reducido de `users/permissions.ts`.

## Tasks (ronda 2)

- **T9** — S17, S18, S19 · `src/features/rbac/roles-page.tsx` + `roles-columns.tsx`: tarjetas por rol con pills, permisos asignados y conteo de miembros pendiente; subtítulo con totales; se retira la tabla de columnas · commit: pendiente de autorización humana
- **T10** — S5, S6, S20, S21, S23 · `src/features/rbac/api.ts`, `types.ts`, `hooks/`, `permissions-matrix.tsx`: `GET /permissions` con categoría y la matriz agrupada con `✓` (comodín `*` incluido) · commit: pendiente de autorización humana
- **T11** — S6, S12 · claves i18n nuevas del diseño en es/en/pt y poda de las claves que quedan sin uso · commit: pendiente de autorización humana
- **T12** — S11, S17-S22 · reescritura de `roles-page.integration.test.tsx` (tarjetas, subtítulo, matriz, comodín, pendiente de miembros, vacío, error, axe) y gate `make ci` bajo Node 22 · commit: pendiente de autorización humana
- **L11** — Ronda 2 implementada por `gentle-ai-worker` (T9-T12): `roles-page.tsx` reescrita (cabecera + subtítulo calculado, tarjetas, matriz, esqueletos de carga, vacío, error de roles con reintento y error del catálogo de permisos que no bloquea las tarjetas); `role-card.tsx` (nombre, «Miembros: pendiente», descripción, pills, permisos asignados con expansión del comodín `*`); `permissions-matrix.tsx` (grupos por categoría con «N permisos», columna por rol, `✓` con texto accesible y comodín `*` en todas las filas); `src/features/rbac/api.ts` y `types.ts` con `GET /permissions?page=1&limit=100` (categoría parseada con enum tolerante), hook `use-permissions-catalog.ts` con clave `["rbac","permissions"]`. Eliminados `roles-columns.tsx` y `role-permissions-sheet.tsx` (S4/S5/S22). i18n `rbac.roles.*` reconstruido en es/en/pt (paridad en verde). TDD: RED 10 fallidos / 2 pasados sobre la pantalla anterior → GREEN 12/12. `pnpm exec vitest run src/features/rbac src/lib/i18n src/routes`: 7 archivos, 52/52; `pnpm lint` exit 0 (420 archivos); `pnpm typecheck` exit 0; `make ci` bajo Node 22 **exit 0**. Desviación menor registrada: los rótulos de categoría se localizaron («Usuario» / «Sistema») en vez de los literales `USER` / `SYSTEM` del artboard.

