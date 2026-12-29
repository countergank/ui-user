# Feature 123 — Habilitar exportación CSV de usuarios en el listado

Issue: countergank/ui-user#123 (ui, feature, Estimate 2) · Branch: `feature/123-exportacion-csv-usuarios`
Base: `origin/develop` (`cc39ef5`) · Backend: `countergank/api-user` `GET /admin/users/export.csv`

## Specs

Source: criterios de aceptación del issue, citados literalmente.

- **S1** — «El botón descarga el CSV respetando los filtros que el endpoint soporta (search/role/isActive).»
- **S2** — «Nombre de archivo con fecha (ej. `users-2026-11-18.csv`).»
- **S3** — «Manejo de error visible si la descarga falla.»
- **S4** — «El texto "Espera COU-347" se elimina del locale.»

No-objetivos citados: «Export en otros formatos.» · «Exportación desde el visor de auditoría (futuro).»

Source: estándares del repo.

- **S5** — Paridad de copy en es, en y pt para las claves nuevas o quitadas (`src/lib/i18n/parity.test.ts`).
- **S6** — Gate local `make ci` en verde.

## Tasks

- **T1** — S1, S2 · capa de descarga (cliente HTTP con auth + nombre de archivo con fecha) · commit: pendiente de autorización humana
- **T2** — S1, S3 · `users-page.tsx`: botón habilitado, disparo de la descarga con los filtros activos, error visible · commit: pendiente de autorización humana
- **T3** — S4, S5 · `src/lib/i18n/locales/{es,en,pt}.ts`: baja de `list.pendingFeature` ("Espera COU-347") y claves nuevas · commit: pendiente de autorización humana
- **T4** — S1-S6 · tests MSW (éxito con filtros, nombre de archivo, error) y gate local · commit: pendiente de autorización humana

## Log

- **L1** — Invocación de la skill `kickoff` con el pedido «vamos» tras cerrar #124.
- **L2** — Elección del humano entre los candidatos presentados: «#123 Exportación CSV del listado». Cuerpo del issue citado como requisito:

  ```
  # Feature

  ## Contexto
  El botón de exportar CSV del listado está deshabilitado con "Espera COU-347" (`users-page.tsx:71`). El backend ya sirve `GET /admin/users/export.csv` (StreamableFile text/csv) con `avatarUrl` incluido desde #548.

  ## Objetivo
  Habilitar la exportación descargando el CSV real del backend.

  ## No-objetivos
  - Export en otros formatos.
  - Exportación desde el visor de auditoría (futuro).

  ## Criterios de aceptación
  - [ ] El botón descarga el CSV respetando los filtros que el endpoint soporta (search/role/isActive).
  - [ ] Nombre de archivo con fecha (ej. `users-2026-11-18.csv`).
  - [ ] Manejo de error visible si la descarga falla.
  - [ ] El texto "Espera COU-347" se elimina del locale.

  ## Links
  - Backend: `api-user/src/user/controller/user.controller.ts:92`
  - Columnas del CSV: `ADMIN_USER_CSV_HEADERS` (api-user)
  ```
- **L3** — Bootstrap: board `ui-user` #6 → `In Progress` (`PVTI_lADOBxekRc4Bpt0OzhJ1UzM`), rama `feature/123-exportacion-csv-usuarios` creada desde `origin/develop` con `--no-track`, 0 commits sobre la base. Issue con board, `Estimate 2` y assignee completos; estado `OPEN`.
