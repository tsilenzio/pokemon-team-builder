# TICKETS

IDs: TKT-###

The single active file (engrata/0017): every open item is a row, and row order is
the fine-grained rank. The order rows appear in is the order to work them.

Type is a mutable classification and never part of the ID, because a prefix
freezes a mint-time guess into the identifier, and a wrong one either breaks
every reference on rename or lies forever. The charters below are the binding
filing test:

- `bug`: behavior diverges from intended. Implies reproduce-verify semantics, a
  defect-site Location at resolution, and regression handling.
- `feature`: a capability that should exist and does not. The specification grows
  when it lands.
- `chore`: changes neither externally-observable behavior nor capability.

Commit-family hints, guidance and never rule: a `bug` typically resolves as a
`fix` commit, a `feature` as `feat`, a `chore` as `chore`, `refactor`, `docs`, or
`build`. The charters are the test, and the inbox absorbs the genuinely unclear.
There is no fourth Type. A value is added only when agents genuinely handle the
category differently, it recurs enough that ad-hoc handling keeps failing, and a
description keyword cannot express it. Descriptions are greppable, and enum
values exist for behavioral branching rather than findability.

P is importance-now, a coarse class set at triage and re-rankable by editing the
file. It is not urgency, which is the inbox-only U scale, and not eligibility,
which is Blocked-by.

- P0: work it before everything, interrupts current work, rare.
- P1: next up once P0s clear.
- P2: the normal queue, the default.
- P3: opportunistic, may sit indefinitely.

Rules of the file:

- **Insertion**: a new row enters at its ranked position within its P band, and
  at the bottom of the band when unsure. Bands sort P0 first, and row order is
  the fine rank both within and across bands. Reordering is editing the file,
  including mid-session.
- **Eligibility**: a row is workable when Blocked-by is empty, or every listed
  TKT appears in `<instance>/work/RESOLVED.md`, and never while it carries an
  `ext` token. `ext:<slug>` names any blocker this project's own queue cannot
  resolve: a vendor, an upstream release, another project, or a project that does
  not exist yet. No space after the colon, so the token greps as one unbroken
  word. Bare `ext` is the legal unnamed form. A row with two distinct external
  waits splits them into two named tokens, because one anonymous flag covering
  two waits leaves the row blocked after half its reason has died.
- **No token without its paragraph**: adding an `ext` token obligates an entry in
  the blocked ticket's item file, written by the session that adds it, stating
  what the named thing is, why it blocks this ticket, and the condition that
  unblocks it. A named token whose slug resolves nowhere strands a future session.
- **Unblocking is mechanical**: any tombstone unblocks, including `wontfix` and
  `abandoned`, with zero edits to the dependent row. The session picking up the
  newly eligible dependent judges whether the dependency was real and flags at
  need rather than inferring. Blocked rows hold rank rather than sinking, because
  row order encodes importance while blockedness is eligibility, and next work is
  the topmost eligible row. A P0 blocked by a P2 flags at triage and is never
  auto-fixed.
- **Minting**: the next ID is the maximum across this file and
  `<instance>/work/RESOLVED.md` plus one, then grep the candidate across
  `<instance>/work/` immediately before inserting the row, which closes the
  window where two live sessions both read the same maximum. Any project-context
  session filing a row mints. Context-free capturers never do, they write inbox
  captures.
- **Detail pointer**: a row whose item file already exists ends its Description
  with ` (detail: <session-dir>)`, naming the most recent directory holding
  `<instance>/sessions/<dir>/work/<ID>.md`. It goes in Description and never in
  Owner, which carries claim state the session-start check reads. This file needs
  the clause and `<instance>/work/RESOLVED.md` does not, because a tombstone's
  Owner is populated and already resolves the address, while an open row's Owner
  is empty by design.
- **Owner**: empty means unclaimed. `wip:<full-session-uuid>` means claimed by a
  live session. A session directory name means a paused mid-flight branch whose
  `HANDOFF.md` is the baton, and consuming that handoff implies re-claiming the
  row. A wrapping session that filed everything and owes nothing clears the cell.
- **Closing**: delete the row, append the tombstone to
  `<instance>/work/RESOLVED.md` with Owner set to the resolving session's
  directory name, and finalize the change record in that session's item file. For
  `duplicate` and `superseded` resolutions the tombstone Description names the
  target TKT. A found-and-fixed item mints straight into a tombstone and its row
  here never exists, so the open state was instantaneous and this file's history
  stays deterministic.

| ID | P# | Type | Description | Blocked-by | Owner |
|---|---|---|---|---|---|
| TKT-006 | P1 | bug | `handleSubmit` writes the outgoing profile's team onto the incoming one while `handleSelectProfile`'s `getTeam` is in flight: `profileId` advances at once, `team` is never cleared, and Save stays enabled. The `teamRequestRef` comment overclaims a guard that covers responses and not request formation | | wip:506c78c1-a802-42ae-95ac-060967861ca0 |
| TKT-007 | P1 | chore | Pre-submission documentation corrections: `LLM_TRANSCRIPT.md` export provenance and a third session, the deleted `pokemon-user-backend-e2e` in the AGENTS.md packages list, the audience convention that five files in this layer break, `.engrata/README.md`'s reading order describing the pre-rewrite root README, the Nx scaffold page title, and the README's CI trigger claim | | wip:506c78c1-a802-42ae-95ac-060967861ca0 |
