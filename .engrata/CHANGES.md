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

- <YYYY-MM-DD>: layer founded at `<instance>` under <normal | collapsed> residency (engrata/0032 clause 4). Identity `<uuid>` minted, `~/.engrata/instances/<uuid>` created, `~/.engrata/projects/<label>` created as a relative symlink to `../instances/<uuid>`, <the project's rules-file symlink created>. Skeleton stamped from the engrata instance template: `AGENTS.md`, `README.md`, `CHANGES.md`, `INCIDENTS.md`, `work/TICKETS.md`, `work/RESOLVED.md`, `work/inbox/README.md`, `sessions/README.md`, `decisions/`, `library/CATALOG.md`, `registry/self.yaml`. `RELATED.md`, `archive/`, and `SPEC/` deliberately not created (engrata/0014). Standard synced at release `<hash>`.
