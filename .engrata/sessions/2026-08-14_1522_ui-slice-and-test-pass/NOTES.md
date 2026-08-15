# Session narrative: UI slice and test pass

**Trust model**: non-authoritative session note. If it disagrees with the code,
the code is right.

**Session**: d6c81573-61fe-4140-b7c0-f6df5e2d795c
**Transcript**: ~/.claude/projects/-Volumes-Code-workspace-repos-pokemon-team-builder/d6c81573-61fe-4140-b7c0-f6df5e2d795c.jsonl

## What happened

**Transcript export.** The session-one export was committed at the owner's
request as `a748b13`, a plain `docs:` commit because the transcript is a
submission requirement rather than layer bookkeeping.

**UI slice, commit `ee9ae30`.** The full team-builder UI in one commit, built
deliberately plain per the owner's direction: no router, no state library. The
pieces, all under `packages/pokemon-ui/src/app/`:

- `api.ts`, a fetch client over the five endpoints. Non-2xx responses throw an
  `ApiError` carrying the status and the Nest error body's message. Request and
  response types come from `@interview/pokemon-api-types`, including
  `MAX_TEAM_SIZE`.
- `profile-picker.tsx`, a select over profiles plus the one-field create form. A
  fresh database has no profiles, so creation sits beside the picker. Create is
  disabled on a blank name, the field clears only on success, and a 409 surfaces
  as an alert.
- `pokemon-grid.tsx`, the 150 as buttons with sprites from `/sprites/<id>.png`,
  the vendored assets rather than any remote host. Disabled until a profile is
  picked and while the team is full.
- `team-slots.tsx`, six slots always rendered. List keys and removal both go by
  slot number per decision record 0001's review addendum, so the same pokemon in
  two slots is representable and removing one leaves the other.
- `app.tsx` composes them and owns all state. Picking a profile GETs its team,
  save PUTs the ids in slot order and renders the response array, and save is
  disabled when nothing is selected, so an empty PUT (which wipes the saved
  team) stays reachable only through the API.
- `vite.config.ts` gained the `/api` dev proxy to `localhost:3000` per decision
  record 0001, backend CORS stays off.
- `nx-welcome.tsx` deleted, its coupled `app.spec.tsx` assertions replaced by
  the real suite.

Verification: `nx test pokemon-ui` passes 25/25 across five spec files. The
app-level suite mocks the api module and covers the six cap, slot-addressed
removal with a surviving duplicate, the disabled empty save, and the slot-order
round-trip through a mocked PUT. `nx lint` and `nx build` pass. App sources
typecheck under `tsc --noEmit` with `rootDir` overridden to the repo root.

Two pre-existing observations the owner ruled noted-and-left-alone: direct `tsc`
trips the TypeScript 6 `baseUrl` deprecation in `tsconfig.base.json`, and the
`test` key in `vite.config.ts` does not typecheck under Vitest 4's types, which
want `defineConfig` from `vitest/config`. Neither affects the runtime or the
test run.

**Queue cleanup.** TKT-001's environment scope was done and verified by the
prior session, so the row resolved to a tombstone instead of carrying on as a
catch-all. The test-pass remainder minted as TKT-003, claimed by this session.
TKT-004 minted for the docs and packaging phase. TKT-002 unchanged. No tickets
backfilled for the schema, API, and UI phases at the owner's direction, that
work is finished and the session notes carry it.

**Registry fix.** `registry/self.yaml` had `pokemon-api-types` at kind
`library`, which is not one of the standard's three values. Now `infrastructure`
per the owner's ruling: supporting code rather than something that runs.

**AGENTS.md commit rule tightened** at the owner's direction: logical units
committed as the work lands rather than one commit per phase, and the session
directory opened with the ticket claimed at session start, before the first
commit, so engrata commits stay next to the code they narrate.

**Fix pass.** The owner's two Tiltfile fixes committed verbatim, then the root
cause behind them: the backend build wrote `node_modules/.vite` into its own
package directory, which broke pnpm bin resolution from that cwd on second
runs. Workspace-root `cacheDir` is the fix, the Tiltfile bin paths the belt and
braces. Minted found-and-fixed as TKT-005, full analysis in `work/TKT-005.md`.
The test pass (TKT-003, `work/TKT-003.md`): backend e2e package and root jest
config deleted, the Playwright scaffold spec replaced by a live-stack smoke
test verified green on chromium against `tilt up`, and the promised e2e
concurrency test recorded designed-not-built in a decision 0001 addendum. The
README was rewritten from the assignment brief into project documentation and
`LLM_TRANSCRIPT.md` created, both under TKT-004.

**Correctness pass.** The build emits decorator metadata after all
(`design:paramtypes` in the bundle, confirmed live), so one global
ValidationPipe with `whitelist`, `forbidNonWhitelisted`, and `transform`
replaced the per-endpoint `expectedType` helpers, and every document carrying
the stripped-metadata premise was corrected, including this layer's AGENTS.md.
A request-generation guard closed the profile-switch race in `app.tsx`, with
creation bumping the same generation. Team ids capped at the seeded 150,
profile names trimmed and capped at 50, and save now submits an empty
selection so a saved team can be cleared, recorded as a decision 0001
addendum. Verified against a throwaway `postgres:16` with a ten-case curl
matrix plus both unit suites.

**Records and packaging batch.** The founding CHANGES row filled from the
registry and `.version`, the audience contradiction and backwards import
convention fixed in AGENTS.md, twelve fixes not thirteen in three places, and
the overturned pnpm verdict appended to the frozen environment-pass TKT-001
file with its engrata/0013 audit record. The owner's provenance paragraph
added to `LLM_TRANSCRIPT.md` verbatim. GitHub Actions CI added (lint, test,
build, deliberately no typecheck), `uncaughtException` exits 1, `.env`
gitignored. A coherence sweep of the README and decision 0001 against final
code surfaced five findings, all fixed at the owner's direction in `f1b786e`.

**Media.** `docs/media/` holds three screenshots generated from the live UI by
`packages/pokemon-ui-e2e/media/screenshots.spec.ts` under its own Playwright
config, run as `pnpm run media`, outside the default e2e run. The spec creates
its own profile, absorbs the rerun 409 by reloading and selecting the existing
profile, and strips leftover team state, so every run yields identical shots.
Embedded in the README with the regeneration command.

**Queue at wrap.** TKT-002 closed wontfix at the owner's direction
(`work/TKT-002.md`). TKT-004 stays open by the owner's ruling: the docs work
is done, the owner's final transcript export and the push remain, and the
owner closes it once the transcript is in. Its claim cell cleared at wrap,
everything filed, nothing owed to a future session, so no handoff exists.

## Items and artifacts this session created

- TKT-001 resolved, tombstoned with the remainder split to TKT-003, detail in
  `work/TKT-001.md` here.
- TKT-003 minted, claimed, worked, and resolved, detail in `work/TKT-003.md`.
- TKT-005 found-and-fixed straight to a tombstone, detail in `work/TKT-005.md`.
- TKT-002 closed wontfix at the owner's direction, detail in `work/TKT-002.md`.
- TKT-004 minted, worked through its docs scope, left open for the owner's
  export and push.
- Two decision 0001 addenda: the e2e concurrency test designed-not-built, and
  the UI submitting empty teams.
- A `CHANGES.md` audit record in `sessions/2026-08-14_1137_environment-pass/`
  for the two corrections made there.
- This directory and its contents.

## Known unknowns

- The GitHub Actions workflow has never run, it can only be verified once
  pushed. Its `nx run-many -t lint test build` command runs green locally.
- Firefox and webkit Playwright browsers were neither installed nor run here,
  chromium verified everything browser-shaped.
- The nvm branch of `scripts/setup.sh` and a cold-machine Playwright download
  remain unverified, carried from the prior session.
- The `tsc` `baseUrl` deprecation and the Vite config `test`-key typing stand
  as noted observations, ruled left-alone pending a project-references move.
