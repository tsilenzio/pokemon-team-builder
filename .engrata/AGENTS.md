# pokemon-team-builder: AI Assistant Notes

**Owner**: me
**Visibility**: public
**Strictness**: strict, public visibility forces the strict default and the owner has not pinned it otherwise
**Assistance**: solutions
**Reference projects**: none set
**Precedence**: if a public root agents-file ever coexists with this one, this file overrides it on conflict (engrata/0024).

## Ground rules

Standing rules from the owner, in force for every session here:

- This repository's full transcript and the `.engrata/` directory ship with the
  owner's submission, so nothing written here is private.
- Produce nothing until asked, one task then stop. Write complete files when
  writing code. Keep moving between the owner's checkpoints without stopping to
  ask permission. The owner makes the architecture decisions and reviews code
  before it goes in. The owner states positions before asking, reviews come
  back as findings with severity, and the owner makes the calls. Subagents read
  and search only, and never write code or decide anything.
- Conventional commits for code, `docs(engrata):` for engrata bookkeeping.
  Explicit paths and never `git add -A`. Commit in logical units as the work
  lands, one commit per coherent piece rather than one per phase, and engrata
  commits stay next to the code commits they narrate. Open the session
  directory and claim the ticket at session start, before the first commit,
  so the records are in place to sit beside the code they describe.

## Where this layer sits

**Collapsed residency**, entered only on the owner's explicit request
(engrata/0032 clause 4). This layer lives at `<project-repo>/.engrata/`, has no
git repository of its own, and is committed to the project's own history.
`~/.engrata/instances/<id>` is a symlink pointing here, and the project's root
`CLAUDE.md` is a symlink to `<instance>/AGENTS.md`, committed like everything
else. The mode exists to make the work visible inside the repository. What
follows from it: committing records means committing on the project's branches,
and a foreign claim landing in `<instance>/registry/usedBy/` enters the project's
history along with everything else.

**How much of `<project-repo>/.engrata/` is force-added is read off the
filesystem rather than off intent.** The machine-global ignore carries
`.engrata`, so nothing there is tracked by default and `git add -f` is what
tracks it. If `~/.engrata/instances/<id>/.git` is present, this layer versions
itself and only the identity files cross. If it is absent, this layer is being
versioned by the project, and the whole of `<project-repo>/.engrata/` is
force-added along with the root rules file. An ignore rule stops applying to a
file once it is tracked, so the force is needed only at that first add.

**Resolution is a read, not a search.** Take `project:` from
`<project-repo>/.engrata/config.local.yaml` if it exists, otherwise from
`<project-repo>/.engrata/config.yaml`, and this layer is
`~/.engrata/projects/<that value>`, a symlink whose target directory is named by
this project's identity. The local file wins so a repository whose committed
configuration the user does not control can still be overridden. The value in
`<project-repo>/.engrata/.id` is `keys.local`, the last-resort recovery key, and
the identity that names the instance directory is `id:` in
`<instance>/registry/self.yaml` (engrata/0032 clause 5).

If something seems off, check the respective CHANGES.md. "Respective" resolves by
location: a stale root-document name resolves through `<instance>/CHANGES.md`, a
mutated session artifact through `<instance>/sessions/<dir>/CHANGES.md`. Rename
entries carry the literal old and new names, so a grep for the stale string
terminates there.

A session whose rules file fails to load, through a broken symlink or a missing
target, says so loudly before doing anything else rather than proceeding
rule-less. If this file is ever renamed, repointing the project's symlink and the
rename are one operation, repoint stated first (engrata/0012 point 8).

## The conventions here are not this project's own

They come from the engrata standard, defined in a separate repository that is
not public, in the `docs/decisions/` directory at that repository's root. Amendments to the
standard land there and nowhere else. Anything this project wants changed goes to
that repository's inbox as a capture, never as an edit, because an edit made from
here amends the standard on behalf of every project that follows it without the
context to judge whether the amendment generalizes.

**Citing decision records.** Citations of the standard take the form
`engrata/NNNN`, resolved against the repository above, so `engrata/0016` means
that standard's record 0016. A bare `decisions/NNNN` means this project's own
record, in `<instance>/decisions/`. The two sequences overlap by construction and
the prefix is the only thing separating them (engrata/0026).

## Document authority tiers

Before editing or citing, confirm which tier a file sits in.

**1. Authoritative specification, read-only for working sessions**:
No versioned `<instance>/SPEC/` exists yet. The accepted decision record
`<instance>/decisions/0001-team-schema-and-api-semantics.md` governs the team
schema and API semantics and belongs to this layer. The project's root
`README.md`, originally the upstream exercise brief, was rewritten into the
project's own documentation at the owner's direction on 2026-08-14 and changes
only on that direction. The brief survives in git history. Working sessions do
not edit the decision record even when the implementation deviates. Record the deviation and leave the specification
untouched. Specification changes happen only in a session whose task is that
specification, with the `current` symlink flip as the owner's review gate.

**2. Active operational records, edited freely by working sessions**:
`<instance>/work/TICKETS.md`, `<instance>/work/inbox/`,
`<instance>/registry/`, and the shelved documents in `<instance>/library/`. Also
`<instance>/decisions/` records while their Status is `proposed`. Once a record
is `accepted` or `rejected` it freezes, and a dated addendum or a superseding
record are the only change paths, never a rewrite (engrata/0016).

**3. Session records, informational and non-authoritative**:
`<instance>/sessions/<stamp>_<slug>/`. Snapshots of what a session believed at the
time. If a session file disagrees with the code, the code is right. If it
disagrees with the specification, the specification is right. Directories freeze
at wrap. Another session mutating a frozen directory drops
`<instance>/sessions/<dir>/CHANGES.md` recording what changed and why
(engrata/0013). Two designed appends are exempt from that audit: a `HANDOFF.md`
`Spent:` stamp and a change record's `pr:` line.

**4. Append-only records**: `<instance>/work/RESOLVED.md`,
`<instance>/CHANGES.md`, `<instance>/INCIDENTS.md`, and
`<instance>/library/CATALOG.md`. Entries append at the bottom, newest last, and
are never edited once written. A regression of a closed item is a new item citing
the old ID, never a reopened row.

**Frozen history, outside the numbered tiers**: `<instance>/archive/`, created at
first need. Write-once per file: adding a file is its job, editing a file already
in it is forbidden.

`<instance>/registry/usedBy/` is the only directory anything outside this project
writes into. Everything else belongs to this project, which is what makes a stray
write structurally visible rather than something provenance has to establish
(engrata/0032 clause 9).

## Session workflow

### Session start

Run `engrata status`. It reports the counts below and what awaits action, and
it is the path rather than a convenience. The checklist that follows is the
fallback for a machine where the command is not installed, and it is also what
`engrata status` is checked against.

1. **Unspent handoffs**: `ls <instance>/sessions/*/HANDOFF.md`, minus any file
   containing a `Spent:` line. Each unspent handoff is a paused branch, a baton in
   the air. Consuming one implies claiming its branch, and after promoting
   anything durable it holds, append `Spent: <date>, <your-session-dir>`.
2. **Claims**: grep `wip:` in `<instance>/work/TICKETS.md`. Report every claim
   with its age. Liveness is adjudicated by the owner and never auto-detected: a
   claim you cannot verify is not presumed dead, and no agent declares a claim
   dead or recovers a branch on its own. On an adjudicated death, prefer resuming
   the dead session by its uuid so it wraps itself.
3. **Inbox**: if `<instance>/work/inbox/` is non-empty, surface it once, with the
   count and any U0 capture by name. A dismissal silences it for the session.
4. **Inbound claims**: a peer directory under `<instance>/registry/usedBy/`
   holding `claim.yaml` with no `verdict.yaml` beside it is unanswered. Surface
   those before digging into code. An unanswered claim is a lead rather than an
   edge, and is never counted as a dependant (engrata/0032 clause 10).
5. **Next work**: the topmost `<instance>/work/TICKETS.md` row whose Blocked-by is
   empty or lists only TKTs present in `<instance>/work/RESOLVED.md`, and carries
   no `ext` token.
6. **Standard skew**: `<instance>/.version` holds the release hash this layer last
   synced against. The skew check reports only. A session never applies an
   upgrade without an explicit yes, and silence is not a yes (engrata/0028
   clause 3).
7. **Law awaiting review**: report the count and names of engrata records in
   `proposed` or `candidate` status and any addendum headings matching
   `^## Addendum (proposed`, because a session executes what the records say and
   unreviewed law is unreviewed instruction (engrata/0016).
8. **Scratchpad**: the harness provides a per-session scratchpad at
   `/private/tmp/claude-<uid>/<project-slug>/<session-uuid>/scratchpad`. If it is
   missing or the path scheme has changed, raise that loudly in your first
   relevant response instead of improvising (engrata/0014), because child-session
   discovery and dead-session recovery both rest on the pattern.

### Staging and promotion

Nothing is ever pre-created inside `<instance>/sessions/`. Drafts destined for the
record live in the scratchpad's `notes-staging/` subdirectory, mirroring the
promoted layout, so an item draft is `notes-staging/work/TKT-###.md`. Real scratch
stays at the scratchpad root and never lands in this layer. At the first halt
point or wrap that produces durable content, promote: create
`<instance>/sessions/<stamp>_<slug>/` and move the staged contents in verbatim.
The slug is chosen at that first promotion and kept, and directories are never
renamed. A session with nothing durable never promotes and leaves no residue.

### Delegating to a subagent, and when not to

The split is between gathering and deciding, and it is not a preference.

**Delegate reading.** Surveying an unfamiliar codebase, scanning for candidate
strings, tracing call sites, checking a claim against several files at once, and
any other work whose output is a finding. Breadth is what a subagent is for, and
several running at once is the right shape when the searches are independent.

**Never delegate authorship or judgment.** The session itself writes every file
that lands in the repository, makes every design decision, and issues every
verdict on what a subagent found. Three reasons, and each holds on its own.

A subagent's conversation is stored apart from this session's and collapses to a
single line in any exported record: its name, its tool count, its token count.
Work authored inside one is therefore invisible to anyone reading the session
afterward, including a later session of this project.

A finding is worth little until someone weighs it. Accepting a subagent's output
because it arrived is the same failure as accepting an unreviewed diff, and the
weighing is the part that carries judgment.

Parallel authorship produces work no one has read. Reviewing it costs more than
writing it would have, and skipping the review is how it actually goes.

So the shape is: fan out to read, return to decide, and record the verdict here
where it can be seen. A subagent that is asked to decide something has been asked
the wrong question.

### Claiming and working

- To claim a ticket, write `Owner: wip:<full-session-uuid>` into its row in
  `<instance>/work/TICKETS.md`. Full uuid in any field a tool or grep resolves,
  since the 8-hex short form is legal in prose only.
- Minting: next ID is the maximum across `<instance>/work/TICKETS.md` and
  `<instance>/work/RESOLVED.md` plus one, then grep the candidate across
  `<instance>/work/` immediately before inserting, which closes the window where
  two live sessions both read the same maximum. Any project-context session filing
  a row mints. Context-free capturers never do.
- A found-and-fixed item mints straight into a `<instance>/work/RESOLVED.md`
  tombstone, and its `<instance>/work/TICKETS.md` row never exists.
- The item ID goes in the resolving commit's subject so a log grep by ID works
  under any merge strategy. Under normal residency the `change:` record in an
  item file always names the project's repository and never this layer's. Under
  collapsed residency the two are the same repository, which is the one place
  engrata/0010's wording does not transfer.
- On takeover after an adjudicated death, work in your own directory and never
  write into the dead session's. Overwrite the Owner cell with your own
  `wip:<uuid>`, record the displaced uuid in your item file, and open your
  `<instance>/sessions/<your-dir>/work/TKT-###.md` with
  `Prior owner: sessions/<dead-dir>/`.
- Under deliberate concurrency a session commits with explicit paths and never
  `git add -A`, so a stray write into `<instance>/registry/usedBy/` cannot ride
  along (engrata/0032 clause 7).

### Wrap-up

"Wrap up" runs the whole protocol mechanically. Criteria decide, and the owner
overrides verbally in exceptions.

1. Finalize `<instance>/sessions/<your-dir>/NOTES.md`: identity header per
   `<instance>/sessions/README.md`, the narrative, and a naming of every item and
   artifact the session created.
2. For each ticket resolved, delete its row from `<instance>/work/TICKETS.md`,
   append its tombstone to `<instance>/work/RESOLVED.md` with Owner set to your
   session directory name, and finalize the change record in
   `<instance>/sessions/<your-dir>/work/TKT-###.md`. Closure happens at wrap and
   does not wait on a merge. This project has no specification yet, so no
   impact declaration is owed.
3. Promote follow-ups: tickets minted with Type and provisional rank,
   transcript-only rationale into your own
   `<instance>/sessions/<your-dir>/work/TKT-###.md` files, decisions into
   `<instance>/decisions/`, incident notes into `<instance>/INCIDENTS.md`.
4. For a claimed ticket not resolved: if the branch pauses mid-flight with a
   handoff owed, replace `wip:<uuid>` with your session directory name, which
   becomes the baton pointer. If everything is filed and nothing is owed, clear
   the cell.
5. Write `<instance>/sessions/<your-dir>/HANDOFF.md` only when something is owed
   to a future session. Existence is the signal, and the template lives in
   `<instance>/sessions/README.md`. State, never work-ordering.
6. Postmortem check, below.
7. Commit. 

When context runs low mid-work, write the handoff then. An early handoff is a halt
point producing durable content, so it triggers promotion.

### Postmortem loop

Whenever a session must dig up transcript files, determine the point of failure
that made the dig necessary and the cheapest rule that would have prevented it
(engrata/0021). Pulling the owner's own words from unrelated sessions is
retrieval rather than failure. "No rule" is a valid outcome, because every rule
has a permanent read cost. A first occurrence of a coincidental-looking failure
gets a one-line note in `<instance>/INCIDENTS.md`, and a second occurrence is an
automatic rule candidate: the rule lands as a record in `<instance>/decisions/`
and this file cites it. An adopted rule names the mechanism it interrupts rather
than the incident that revealed it.

Failures whose blast radius crosses repositories go to `~/.engrata/INCIDENTS.md`
instead, which carries the fleet-scoped charter.

### Identity headers

Every `NOTES.md` opens with bolded `**Session**: <full uuid>` and
`**Transcript**: ~/.claude/projects/<project-slug>/<uuid>.jsonl` lines, written
tilde-rooted and never as a machine-absolute path, and a branched session adds the
`**Lineage**:` array, root first and direct parent last, which a root session
omits entirely. The same two lines go on decision records this project authors.
Machine-read artifacts, meaning `HANDOFF.md` and `TICKETS.md` rows, use unbolded
keys. Details in `<instance>/sessions/README.md`.

## Project context

A take-home interview exercise: a Pokemon team builder where a profile selects
an ordered team of up to six from the first 150 Pokemon. NestJS backend with
MikroORM 7 on Postgres, React 19 UI served by Vite, local environment driven by
Tilt onto a Docker Desktop Kubernetes cluster. The schema, seed, and API
semantics are governed by decision record 0001 and its review addendum, and the
migrations plus the committed PokeAPI capture are the load-bearing pieces: the
database rebuilds from them on any fresh clone.

This is an Nx monorepo, one engrata project with one identity, one queue, one
decision sequence, and one registry (engrata/0032 clause 12). Packages, declared
in `<instance>/registry/self.yaml` under `packages:`: `pokemon-user-backend` and
`pokemon-ui` (applications), `pokemon-api-types` (the shared request and
response types both apps consume), and `pokemon-ui-e2e` (test harness). An
internal edge lives under the package that has it, at
`<instance>/registry/packages/<package>/uses/<target>/`.

No `RELATED.md` exists, and no cross-project orientation is recorded.

## Conventions

- Conventional commits for code and `docs(engrata):` for layer bookkeeping,
  detailed under Ground rules above.
- Work-item IDs (`TKT-###`) in the resolving commit's subject.
- Prose in this layer follows the owner's global rules: no em-dashes, no
  semicolons as mid-sentence pauses, neutral factual voice in captured documents.
- No document in this layer is written to be read by whoever receives the
  submission. Records state what was decided and what was observed, and they
  carry no line whose work is to impress, to justify the layer's existence, or
  to anticipate a grader. Writing to a future session is not that, and neither
  is naming whoever maintains this later, so both are ordinary. Where the layer
  ships somewhere public, `<instance>/README.md` is the file that introduces it
  and nothing else takes that job.
- TypeScript throughout. Backend unit tests are vitest specs beside the code
  under test, mocking the EntityManager by hand. The build emits decorator
  metadata, checked empirically 2026-08-14 (`design:paramtypes` present in the
  bundle, a bare `@Body` validates against a global ValidationPipe live). An
  earlier premise here said the build strips it. Constructor injection keeps
  its explicit `@Inject` tokens as written, they are redundant now rather than
  load-bearing.
  Backend relative imports are extensionless except in `main.ts` and
  `app.module.ts`, which carry `.js`. The MikroORM CLI loads the config and
  the entity graph and its loader cannot map `.js` specifiers onto `.ts`
  files, so everything on that load path stays extensionless.
