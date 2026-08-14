# Session narrative: environment pass, schema, and API build

**Trust model**: non-authoritative session note. If it disagrees with the code,
the code is right.

**Session**: cd55deaf-7e15-45ad-916d-17c939e6b325
**Transcript**: ~/.claude/projects/-Volumes-Code-workspace-repos-pokemon-team-builder/cd55deaf-7e15-45ad-916d-17c939e6b325.jsonl

## What happened

The session ran four phases, each gated by an owner checkpoint.

**Adoption.** `engrata init --collapsed --acknowledge` created this layer
(commit `edd8120`), the standard resolving to `release`.

**TKT-001, the environment pass.** Verified the owner's five suspected scaffold
breakages, refuted the `pnpm mikro-orm` half of one (pnpm walks up to the
workspace root manifest, the real failure was the Node 20 crash), swept for
other blockers with a read-only subagent, and rejected four of that sweep's
claims by direct test. Findings and disposition are in `work/TKT-001.md` in
this directory, filed before the first fix (`97ee5e9`). Thirteen accepted fixes
landed one commit each, `a6c7550` through `8adc1e3`, and `tilt ci` exited 0
with the backend answering `{"message":"Hello, World!"}` through the ClusterIP
service (outcome record: `ed28bc0`). The ticket stays open for the test pass:
the Jest e2e harness conversion and both scaffold-coupled UI specs.

**Schema and seed, per decision record 0001.** The owner dropped
`decisions/0001-team-schema-and-api-semantics.md` (committed verbatim,
`9eeda33`), took an adversarial review of it, and appended verdicts (`712e0d5`).
Implementation: entities plus hand-written schema migration
`Migration20260814131518` (`6753af2`), the committed PokeAPI capture and upsert
seed migration `Migration20260814131707` (`85089ed`, parameterized in
`6d45530`), and the 150 vendored sprites under
`packages/pokemon-ui/public/sprites/` (`3c8d3fb`). Every constraint in the
record was exercised against a live Postgres 16 before its commit: CHECK
bounds, key conflicts, cascade, FK restriction, migration down and up, seed
rerun safety over a dirty table.

**API phase.** ORM config unified into `mikro-orm.config.ts` with debug gated
on `DB_DEBUG` (`771e98e`), the `pokemon-api-types` shared lib (`8c4e7c4`, no
package.json on purpose, a workspace importer would break the Docker frozen
lockfile), unique profile names as their own migration because the 409 contract
requires the constraint (`a79ea1f`, recorded in the 0001 addendum, `2ea9ad5`),
then the endpoints with unit tests: pokemon list (`a83957e`), profiles
(`a17632c`), team read and replace (`e935c54`). The team replace was raced
live: ten rounds of two concurrent PUTs, twenty 200s, zero interleaved finals.

**Wrap cleanup.** Init's markdown template slots survived adoption (YAML-only
sweep), fixed in `5a3fb1b` with the incident noted in
`<instance>/INCIDENTS.md`. The owner's standing ground rules and the metadata
block now live in `<instance>/AGENTS.md`. Minted TKT-002 for the citation
extract.

## Items and artifacts this session created

- TKT-001, worked and left open, detail in `work/TKT-001.md` here.
- TKT-002, minted at wrap, unowned.
- `decisions/0001-team-schema-and-api-semantics.md` addendum entries (the base
  record is the owner's, drafted before the session).
- The INCIDENTS.md entry dated 2026-08-14.
- This directory and its contents.

## Known unknowns

- The nvm branch of `scripts/setup.sh` is unverified end to end, nvm does not
  load in this session's shell. The mise branch is exercised implicitly.
- `pnpm exec playwright install` in setup.sh is unverified on a cold machine.
- The backend Docker image was last built by `tilt ci` before the API phase
  landed. Nothing in the API phase touched the Tilt graph or Dockerfile, and
  the same bundle boots standalone, but no post-API `tilt ci` has run.
- The backend e2e package remains broken by design until the test pass
  (TKT-001 remainder).
