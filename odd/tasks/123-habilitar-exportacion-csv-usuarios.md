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

Source: hallazgos advisory no bloqueantes del linaje nativo `review-21fb769d0f3d9611` (aprobado y con autoridad quemada), citados literalmente; el humano ordenó corregirlos todos después de abrir el PR.

- **S7** — R2-dead-revoke-stub: «The bare-path test assigns a vi.fn() to the URL.revokeObjectURL global but never asserts against it, leaving an unused stub that reads as if revocation were verified while the test only checks the request query string; either assert the revoke call the way the filters test does or drop the stub so the test does not imply coverage it does not provide.»
- **S8** — R2-inline-export-handler: «The export button's onClick inlines a 12-line fire-and-forget async IIFE that owns the isExporting busy-flag lifecycle and swallows the caught error without any logging, so a reader must reconstruct the state-flag transition, the untracked promise and the silent catch from a single JSX attribute; extracting a named handleExport callback (and logging the failure alongside the toast) would make the busy-flag lifecycle and the discarded error visible at the call site.»
- **S9** — R2-search-var-name: «The URLSearchParams builder in fetchUsersCsv is named `search`, which collides with the name of one of the three filters it serializes, so `search.set("search", query.search)` reads like self-assignment and the variable's real role as the shared query-string builder for search, role and isActive is obscured; a name such as `searchParams` would keep the three-branch serialization readable.»
- **S10** — R2-url-stub-leak: «The new export tests monkey-patch the URL.createObjectURL and URL.revokeObjectURL globals and then clean up by assigning undefined instead of saving and restoring the prior values, so the globals stay deleted for the rest of this test file; the deletion is masked only because the bare-path test re-stubs the globals before clicking and the error-path test never reaches a download. This hides an execution-order dependency: a maintainer adding or reordering a download-path test in this file will hit a confusing 'createObjectURL is not a function' failure whose cause lives in a different test's finally block.»
- **S11** — R3-download-anchor: «downloadTextFile clicks a detached anchor and revokes the object URL synchronously. The download path is only tested with a mocked HTMLAnchorElement.click, so a browser that requires the anchor to be in the document (or asynchronous revocation) can fail to deliver the CSV without a JavaScript error reaching the toast handler.»
- **S12** — R3-error-test-mock: «The export-error test does not mock URL.createObjectURL, so a regression where the HTTP error path resolved and downloadTextFile was reached would still show the same toast because URL.createObjectURL is undefined in this test. Mocking URL.createObjectURL would ensure the test proves the fetch-failure path rather than a download-helper failure.»
- **S13** — R3-export-date-boundary: «The date-stamped file name is computed after fetchUsersCsv resolves. An export that crosses UTC midnight therefore names the file with the later date rather than the date the user initiated the export; moving the date capture before the await would make the boundary deterministic.»
- **S14** — R4-object-url-revoke-race: «The blob object URL is revoked synchronously immediately after anchor.click(). If the browser has not yet consumed the blob URL for the download navigation, the download can be cancelled or blocked in affected browsers while exportUsersCsv has already resolved, so the user gets no file and no error toast.»
- **S15** — Gate local `make ci` en verde.

## Tasks

- **T1** — S1, S2 · capa de descarga (cliente HTTP con auth + nombre de archivo con fecha) · commit: pendiente de autorización humana
- **T2** — S1, S3 · `users-page.tsx`: botón habilitado, disparo de la descarga con los filtros activos, error visible · commit: pendiente de autorización humana
- **T3** — S4, S5 · `src/lib/i18n/locales/{es,en,pt}.ts`: baja de `list.pendingFeature` ("Espera COU-347") y claves nuevas · commit: pendiente de autorización humana
- **T4** — S1-S6 · tests MSW (éxito con filtros, nombre de archivo, error) y gate local · commit: pendiente de autorización humana
- **T5** — S8, S9, S13 · `src/features/users/users-page.tsx` (`handleExport` nombrado, sin IIFE inline), `src/features/users/api.ts` (`searchParams`), `src/features/users/users-export.ts` (nombre del archivo antes del await) · commit: 7032963
- **T6** — S11, S14 · `src/lib/download.ts` (ancla en el documento, `click`, remoción y revocación diferida del object URL) · commit: 7032963
- **T7** — S7, S10, S12 · `src/features/users/users-page.integration.test.tsx` (guardar/restaurar los statics de URL, aserción de revoke en el test de ruta pelada, `createObjectURL` espiado en el test de error) · commit: 7032963
- **T8** — S15 · gate local `make ci` y registro en el documento · commit: 7032963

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
- **L4** — Revisión nativa: linaje `review-21fb769d0f3d9611`, tier `high` (escalado ítem 3 por el cambio en `src/lib/http.ts`), 11 archivos, 396 líneas, presupuesto de corrección 198, lentes `review-risk`/`review-resilience`/`review-readability`/`review-reliability` bajo `pi_host_relay`. El refuter del proveedor levantó 1 hallazgo CRITICAL (`R4-csv-full-buffer-memory`), el plan de corrección se capturó con 60 líneas y se corrigió en `631aa6c` (`requestBlob` + `downloadBlobFile`, sin string UTF-16 intermedio); el validador dirigido aprobó y `acknowledge-approved` quemó la autoridad (`gentle-ai.review-acknowledged/v1`, revisión consumida `sha256:bdbce697e40e09b871d4cb9df3126bb1a0cca173eb03214d8b4dd3de8b1ad56d`). Quedaron 8 hallazgos advisory no bloqueantes: R2-dead-revoke-stub, R2-inline-export-handler, R2-search-var-name, R2-url-stub-leak (WARNING), R3-download-anchor (WARNING), R3-error-test-mock, R3-export-date-boundary, R4-object-url-revoke-race (WARNING). PR #162 abierto a `develop` y board `ui-user` #6 en `In Review`.
- **L5** — Orden humana: «despues que abras el pr, corregi todos los hallazgos enconrtados, commit y push». Se agregan S7-S15 y T5-T8; la corrección se delega a un writer por backstop de contexto y el padre verifica, commitea y pushea sobre la misma rama del PR #162.
- **L6** — Cierre del slice: PR #162 abierto a `develop` y board `ui-user` #6 en `In Review`; CI en rojo por un problema de realm entre Node 22 (CI) y Node 26 (local) en el helper del test (`FileReader` rechaza el Blob de MSW en Node 22 y en Node 26 el blob de jsdom no tiene `.text()`); reproducido con Node 22 local (`~/.nvm/versions/node/v22.23.4/bin`) y corregido con `blobText` dual en `3aa8579` (`test(users): read the export blob across realms`). `make ci` exit 0 con Node 22 y con Node 26; CI del PR #162 en verde para `3aa8579`: commitlint, quality-gates, Preview build y e2e. `assess` de los commits `7032963` y `3aa8579` dio `reviewDue: false` (medium, `under_budget`), sin linaje nuevo.
