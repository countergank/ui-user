# Feature 47 — Construir el visor de auditoría

Issue: countergank/ui-user#47 (ui, feature, Estimate 5) · Branch: `feature/47-visor-auditoria`
Base: `origin/develop` (`cc39ef5`, ya incluye el módulo `src/features/audit/` de #124) · Backend: `countergank/api-user` `GET /admin/audit-logs`

## Specs

Source: criterios de aceptación del issue, citados literalmente.

- **S1** — «Los filtros, incluido el rango de fechas, se reflejan en la URL.»
- **S2** — «El detalle muestra la metadata formateada y el `correlationId`.»
- **S3** — «Paginación server-side funcional.»
- **S4** — «Respeta el permiso `audit:read`.»
- **S5** — «Test con MSW (con y sin resultados) y test axe.»
- **S6** — «Claves presentes en los tres idiomas.»

Source: estándares del repo.

- **S7** — Paridad de copy en es, en y pt para las claves nuevas (`src/lib/i18n/parity.test.ts`).
- **S8** — Gate local `make ci` en verde.

No-objetivos / alcance citados del issue: ruta `/admin/audit-logs`; tabla paginada con filtros; detalle del registro con metadata. Diseño pedido: `Table` con header sticky y columnas **Fecha**, **Usuario**, **Acción**, **Recurso**, **Método + Endpoint**, **Status**, **Duración**, **IP**; filtros de rango de fechas (date-picker), acción, recurso, usuario e IP; detalle en `Sheet` con metadata formateada y `correlationId` copiable; i18n en namespace `ops` (`ops.audit.title`, `ops.audit.columns.*`, `ops.audit.filters.from|to|action|resource|user|ip|clear`, `ops.audit.detail.*`, `ops.audit.empty`).

## Tasks

- **T1** — S1, S3 · cliente de auditoría extendido (filtros `action`, `resource`, `from`, `to`, `ipAddress` y `page`) + ruta `/admin/audit-logs` con tabla paginada server-side y filtros en URL · commit: pendiente de autorización humana
- **T2** — S2 · `Sheet` de detalle con metadata formateada y `correlationId` copiable · commit: pendiente de autorización humana
- **T3** — S4 · guarda `audit:read` en la ruta y en las consultas · commit: pendiente de autorización humana
- **T4** — S6, S7 · namespace i18n `ops` en es, en y pt · commit: pendiente de autorización humana
- **T5** — S5, S8 · tests MSW (con y sin resultados) + axe, gate local `make ci` · commit: pendiente de autorización humana

## Log

- **L1** — Invocación de la skill `kickoff` con el pedido «ok vamos» tras el cierre de #123 (ofrecido como siguiente ticket en la línea de auditoría).
- **L2** — Elección del humano: «#47 Visor de auditoría», con Estimate confirmado en «5 — recomendado». Cuerpo del issue citado como requisito:

  ```
  ## Contexto

  Contrato: `GET /admin/audit-logs` con filtros `userId`, `action`, `resource`, `from`, `to`, `ipAddress`, `page` y `limit`. Devuelve `PaginatedAuditLogResponseDTO`.

  Los registros incluyen `correlationId`, `action`, `resource`, `resourceId`, `ipAddress`, `userAgent`, `httpMethod`, `endpoint`, `statusCode`, `duration`, `businessContext`, `metadata` y `createdAt` (`src/common/audit/audit.controller.ts`).

  ## Scope

  * Ruta `/admin/audit-logs`.
  * Tabla paginada con filtros.
  * Detalle del registro con metadata.

  ## Diseño

  * `Table` con header sticky; columnas: **Fecha**, **Usuario**, **Acción**, **Recurso**, **Método + Endpoint**, **Status**, **Duración**, **IP**.
  * Filtros: rango de fechas (date-picker), acción, recurso, usuario, IP.
  * Detalle en `Sheet` con metadata formateada y `correlationId` copiable.

  ## i18n (namespace `ops`)

  `ops.audit.title`, `ops.audit.columns.*`, `ops.audit.filters.from|to|action|resource|user|ip|clear`, `ops.audit.detail.*`, `ops.audit.empty`.

  ## Criterios de aceptación

  - [ ] Los filtros, incluido el rango de fechas, se reflejan en la URL.
  - [ ] El detalle muestra la metadata formateada y el `correlationId`.
  - [ ] Paginación server-side funcional.
  - [ ] Respeta el permiso `audit:read`.
  - [ ] Test con MSW (con y sin resultados) y test axe.
  - [ ] Claves presentes en los tres idiomas.

  ## Convenciones

  Cumple CV1-CV10. Depende de U06, U07, U09 y U10.

  ---

  > [!NOTE]
  > Migrated from Linear: **COU-301** — https://linear.app/countergank/issue/COU-301/construir-el-visor-de-auditoria
  > State: Backlog · Estimate: — · Assignee: Leandro Javier Cepeda
  > Original labels: feature, ui
  ```
- **L3** — Bootstrap: board `ui-user` #6 → `In Progress` (`PVTI_lADOBxekRc4Bpt0OzhFLffg`), `Estimate=5` escrito tras la confirmación humana, assignee `leandrojaviercepeda`; rama `feature/47-visor-auditoria` creada desde `origin/develop` (`cc39ef5`) con `--no-track`, 0 commits sobre la base, árbol limpio.
