# RESOLVED

Append-only tombstone index, one row per completed item (engrata/0007). Rows
append at the bottom in resolution order and are never edited once written. Full
detail lives at `<instance>/sessions/<Owner>/work/<ID>.md`, an address that
resolves mechanically from the Owner cell plus the ID.

Column charters:

- **ID**: the item's `TKT-###`, from the single ID space shared with
  `<instance>/work/TICKETS.md`.
- **Description**: one clause, front-loaded with greppable nouns. Function names,
  error strings, table names. Enough to recognize "this happened before" during a
  regression hunt, and never a substitute for the pointer. Description quality is
  load-bearing, so a writing session spends the extra sentence.
- **Location**: the best single grep key for the defect site as of resolution.
  `file::function` when localized, the shared symbol or module when
  cross-cutting, and never a list. For `feature` and `chore` items with no defect
  site it holds the primary landing site of the work. A Location that cannot stay
  singular is a scope-creep signal that the item should have been several items.
  Location and Description are grep keys with different decay rates, since paths
  die in refactors faster than function names and function names faster than
  error strings, so both stay deliberately keyword-rich.
- **Resolution**: terminal disposition, one of `fixed`, `wontfix`, `duplicate`,
  `superseded`, or `abandoned`. Non-fixed outcomes live here too, and there is no
  separate rejected file. Resolution and Type are fully orthogonal, so every
  combination is legal.
- **Resolved**: the date, `YYYY-MM-DD`.
- **Owner**: the resolving session's bare directory name, or the named archive
  file for items with no owning session.

No commit hash goes in a row. Hashes are the one field a merge-strategy change
invalidates, since a squash rewrites branch commits, and commit identity lives in
the item file's change record instead (engrata/0010).

A regression of a closed item is filed as a new item citing the old ID in its
Description. Rows here are immutable, the chain stays append-only, and no ID is
ever simultaneously resolved-then and open-now.

| ID | Description | Location | Resolution | Resolved | Owner |
|---|---|---|---|---|---|
| TKT-001 | Environment pass: twelve scaffold fixes for a clean `tilt up`, verified by `tilt ci` exit 0. Test-pass remainder split to TKT-003 | .nvmrc, Tiltfile, Dockerfile, scripts/setup.sh, k8s/local/deployment.yaml, tilt/postgres/postgres.yaml, src/migrations | fixed | 2026-08-14 | 2026-08-14_1522_ui-slice-and-test-pass |
| TKT-003 | Test pass, split from TKT-001: backend e2e package and root jest config deleted, Playwright scaffold spec replaced with a live-stack smoke test, concurrency test recorded designed-not-built in decision 0001 | packages/pokemon-user-backend-e2e, jest.config.ts, jest.preset.js, packages/pokemon-ui-e2e/src/smoke.spec.ts | fixed | 2026-08-14 | 2026-08-14_1522_ui-slice-and-test-pass |
| TKT-005 | Found-and-fixed: backend build wrote node_modules/.vite into its own package directory, breaking pnpm bin resolution on second runs. Workspace-root cacheDir plus Tiltfiles resolving bins through the workspace root | packages/pokemon-user-backend/vite.config.ts, Tiltfile, packages/pokemon-user-backend/Tiltfile, packages/pokemon-ui/Tiltfile | fixed | 2026-08-14 | 2026-08-14_1522_ui-slice-and-test-pass |
| TKT-002 | Citations extract for `engrata/NNNN` references, not shipped: the layer's README already explains what the citation form means, and copying another project's records into this repo is scope that does not help its readers | .engrata/README.md, engrata citations, extract | wontfix | 2026-08-14 | 2026-08-14_1522_ui-slice-and-test-pass |
| TKT-004 | Docs and packaging phase: README rewrite, generated screenshots, CI workflow, LLM_TRANSCRIPT.md, and both session transcript exports | README.md, docs/media, .github/workflows/ci.yml, LLM_TRANSCRIPT.md, LLM-TRANSCRIPTS | fixed | 2026-08-14 | 2026-08-14_1522_ui-slice-and-test-pass |
| TKT-006 | Save during a pending profile switch wrote the outgoing profile's team onto the incoming one: `handleSelectProfile` advanced `profileId` without clearing `team`, Save stayed enabled, and the `teamRequestRef` generation guard checks responses rather than request formation. Fixed with a `teamLoading` flag gating Save and the grid | packages/pokemon-ui/src/app/app.tsx::handleSelectProfile | fixed | 2026-08-14 | 2026-08-14_2005_pre-submission-corrections |
| TKT-007 | Pre-submission documentation corrections: LLM_TRANSCRIPT.md export provenance and a third session, the deleted pokemon-user-backend-e2e in the AGENTS.md packages list, the audience convention narrowed after five files contradicted it, the layer README's reading order describing the pre-rewrite root README, the PokemonUi Nx scaffold page title, and the README's every-push CI claim | LLM_TRANSCRIPT.md, .engrata/AGENTS.md, .engrata/README.md, packages/pokemon-ui/index.html, README.md | fixed | 2026-08-14 | 2026-08-14_2005_pre-submission-corrections |
