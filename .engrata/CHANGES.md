# CHANGES

Structural changelog for this working layer itself (engrata/0012): renames,
convention adoptions, migrations. Never item content, and never code changes. The
test is whether the change altered this layer's own identity, meaning its
structure, file types, naming, or conventions. Adding a new root document is an
entry. What that document later records about the codebase is not.

Entries are dated one-line pointers, appended at the bottom, newest last, in
write order rather than event order, each carrying its own event date. An entry
points at the artifacts that hold the reasoning, naming a decision record first
where one exists and the session directory second.

A rename entry carries the literal old and new names rather than a paraphrase,
because the recovery move is a grep for the stale string and grep does not do
fuzzy. That is a rule about wording rather than structure: still one line, still
no table. A sweep-scale rename set satisfies both rules with one line citing the
commit and pointing at a mapping artifact in the session directory that performed
it. This file never carries redirect tables.

- 2026-08-14: layer founded at `<project-repo>/.engrata/` under collapsed residency (engrata/0032 clause 4). Identity `c767a8bb-51e0-4222-8493-439fc6c5dcf6` minted, `~/.engrata/instances/c767a8bb-51e0-4222-8493-439fc6c5dcf6` created as a symlink to this layer, `~/.engrata/projects/pokemon-team-builder` created as a relative symlink to `../instances/c767a8bb-51e0-4222-8493-439fc6c5dcf6`, the project's root `CLAUDE.md` symlinked to `.engrata/AGENTS.md`. Skeleton stamped from the engrata instance template: `AGENTS.md`, `README.md`, `CHANGES.md`, `INCIDENTS.md`, `work/TICKETS.md`, `work/RESOLVED.md`, `work/inbox/README.md`, `sessions/README.md`, `decisions/`, `library/CATALOG.md`, `registry/self.yaml`. `RELATED.md`, `archive/`, and `SPEC/` deliberately not created (engrata/0014). Standard synced at release `89c687cad5b940fed7a8ec61015fcfa74d59345e`. This entry sat as the raw template row until 2026-08-14, filled by session d6c81573-61fe-4140-b7c0-f6df5e2d795c from the registry and `.version`.
- 2026-08-14: the audience convention in `AGENTS.md` narrowed from "no document describes, addresses, or speculates about who will read it" to a ban on writing for whoever receives the submission, with instruction to a future session and naming a later maintainer stated as ordinary. The prior wording was adopted after the layer was populated and five files contradicted it, three of them uneditable: `decisions/0001-team-schema-and-api-semantics.md` frozen at accepted, `work/RESOLVED.md` append-only, and `sessions/README.md`, `work/inbox/README.md`, and `library/CATALOG.md` stamped from the engrata instance template. Rationale in `sessions/2026-08-14_2005_pre-submission-corrections/work/TKT-007.md` (TKT-007).
