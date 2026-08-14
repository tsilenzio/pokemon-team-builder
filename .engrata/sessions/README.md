# Session records

**Purpose**: one directory per working session, holding that session's narrative,
its per-item work detail, and any freeform artifacts, so a later session can pick
up with useful context without mistaking any of it for the specification.

**Trust model**: non-authoritative. Everything in this tree is a snapshot of what
the authoring session believed at the time of writing. If a file here disagrees
with the code, the code is right. If it disagrees with an authoritative
specification, the specification is right.

## Directory shape (engrata/0008)

```
<instance>/sessions/<stamp>_<slug>/
    NOTES.md                # the narrative, frozen after wrap
    work/TKT-###.md         # one file per item this session owned or advanced
    HANDOFF.md              # only when something is owed to a future session
    CHANGES.md              # only when another session mutated this dir post-wrap
    <freeform artifacts>    # side documents, design records, off-topic captures
```

- `<stamp>` is the session start time, `YYYY-MM-DD_HHMM`, local clock. Two
  sessions colliding in the same minute means the later one bumps its stamp by a
  minute.
- `<slug>` is a free-form hyphenated topic description, independent of git branch
  names, chosen at first promotion and kept. Directories are never renamed, even
  when the slug ends up describing the work's beginning rather than its outcome.
  That cost is accepted deliberately, because an early promotion happens exactly
  when context is lowest.
- One session is one directory, never shared. A session can produce several halt
  notes over its life and they accumulate inside its one directory.
- `work/` is the only reserved subdirectory. The reserved filenames are
  `NOTES.md`, `HANDOFF.md`, and `CHANGES.md`, the list is closed, and the latter
  two are conditional. Freeform artifacts live in the directory root under
  self-describing names.
- Most directories hold only `NOTES.md`. That is the expected shape rather than
  an omission.

Nothing is ever pre-created here (engrata/0014). Sessions stage drafts in the
harness scratchpad's `notes-staging/` subdirectory, mirroring this layout so an
item draft is `notes-staging/work/TKT-###.md`, while real scratch stays at the
scratchpad root and never lands in this layer. Promotion happens at the first
halt point or wrap that produces durable content: create the session directory
and move the staged contents in verbatim. A session with nothing durable never
promotes and leaves no residue, which is what keeps an empty `sessions/`
meaningful.

## NOTES.md

Header, bolded keys, full uuids:

```markdown
# Session narrative: <topic>

**Trust model**: non-authoritative session note. If it disagrees with the code,
the code is right.

**Session**: <claude session uuid>
**Transcript**: ~/.claude/projects/<project-slug>/<uuid>.jsonl
**Lineage**:
  - <root uuid> (<dir if known>)
  - <direct parent uuid> (<dir if known>)
```

- The uuid is the durable key and the transcript path is best-effort, because a
  transcript can be moved and the id cannot.
- **Lineage** (engrata/0014) appears only on branched sessions. On branching, the
  child copies the parent's array verbatim and appends the parent's uuid, so the
  root is first and the direct parent last. A root session omits the field
  entirely. An unrecoverable ancestor is a literal `- unknown` entry, never
  silently dropped, so positions stay meaningful. Siblings share a last element,
  and every descendant of a given session is one grep.
- Body: the narrative, written so it names every item and artifact the session
  created, so the note alone reveals the directory's contents. Verify pointers on
  concrete claims, meaning a grep, a `file:line`, or a `git show` target.
  Observational language for mid-session conclusions. A "Known unknowns" section
  for what was not verified.
- Frozen at wrap.
- Identity is forward-only. A migrated note gets no fabricated uuid, because a
  wrong id is worse than none.

The same `**Session**:` and `**Transcript**:` lines go on decision records this
project authors. External sessions with no file-accessible transcript appear in
Deciders lines as attribution and carry no transcript line (engrata/0011).

## Item files: work/TKT-###.md

One file per item the session owned or advanced, holding that session's full
detail for it: what was found, what was done, and rationale that exists nowhere
else. Verbatim as the session left it, append-only.

- Open with the ID and a one-line title so the file is self-identifying. The body
  is free-form.
- A session extending an item another session owned writes its own file in its
  own directory, opening with the chain line `Prior owner: sessions/<dir>/`
  directly under the title. It names the immediately preceding owner, and chains
  link one step at a time. Placement is the file's head rather than its foot
  because these files are append-only, so a later halt point appends beneath and
  a foot-anchored line stops being last.
- The ownership chain is glob-discoverable without following pointers:
  `<instance>/sessions/*/work/TKT-014.md` lists every session that touched that
  item, and `<instance>/sessions/<dir>/work/*.md` lists everything one session
  touched.
- The resolving session's file carries the change record (engrata/0010):

```yaml
change:
  branch: <branch name, verbatim, whatever it is>
  base: <the default branch at branch point, the durable anchor>
  commit: <advisory, a squash can rewrite it>
  subject: <the resolving commit's subject line>
  date: <YYYY-MM-DD, the work window rather than merge time>
  pr: <number, only where PRs are used, appended once it exists>
```

  `subject:` sits beside the hash because commit subjects survive the history
  rewrites that kill hashes: the common rewrite tools rewrite trees, parentage,
  and author metadata while leaving messages alone. A reader hitting a dead hash
  recovers with `git log --all --format='%h %s' | grep -F "<subject>"`. It is a
  recovery aid beside the hash rather than a replacement, since a subject is not
  a unique key. A record describing its own commit never cites it by hash, and
  cites it by subject or declares itself self-identifying instead.

  <These fields name the project's repository rather than this layer's, which are
  two separate repositories under normal residency and one repository under
  collapsed residency.>

- The item ID goes in the resolving commit's subject, so a log grep by ID works
  under any merge strategy. Forge-native references take a prefix so their
  numbers never collide notationally with internal IDs, `GH-` for GitHub and
  `FJ-` for forgejo.
- Item files are never moved at resolution. The tombstone's Owner plus the ID is
  the address, `<instance>/sessions/<owner>/work/<ID>.md`.
- After an adjudicated dead-session takeover the claimant's item file also
  records the displaced `wip:` uuid, which for a session that died before its
  first promotion is the only surviving record that it existed.

## HANDOFF.md (engrata/0020)

Exists only when something is owed to a future session: a branch mid-flight, or
operational context that cannot be discharged anywhere else. A clean wrap with
everything filed writes no handoff. Existence is the signal, so a `HANDOFF.md`
that exists is a baton in the air.

- **State, never work-ordering.** Follow-ups are work and work lives in
  `<instance>/work/TICKETS.md`, and wrap promotes them there. Durable verbal
  context, meaning decisions, constraints, and rejected approaches, goes to its
  proper home at wrap. The handoff's actual cargo is operational context that
  passes the discoverability filter: transcript-only knowledge, nothing
  re-derivable from the repository, the specification, or git.
- Anchors rather than commit inventories: the base hash and the branch,
  annotating an individual commit only where its message alone misleads.
- Mid-flight requires an explicit known-broken list, which prevents both wasted
  rediscovery and the quiet disaster of a helpful session fixing something
  intentionally half-removed.
- `State: clean` with a handoff is the rare mergeable-but-context-owed case.
- The consuming session, after promoting anything durable it finds, appends the
  `Spent:` line. Appended, never deleted, so spent handoffs stay in the record
  for postmortems. Unstamped means live regardless of age. Consuming a handoff
  implies claiming its branch, so two sessions never consume one baton.
- No index file exists. The registry is `ls <instance>/sessions/*/HANDOFF.md`
  minus the Spent-stamped, chronological for free from directory naming, run at
  every session start.
- Abandoned work retires by tombstoning its tickets `Resolution: abandoned` and
  stamping the handoff spent, citing the tombstone.

Template, unbolded keys because it is machine-read:

```markdown
State: mid-flight            # or: clean
Branch: <branch>
Base: <hash>                 # the default branch at branch point
Broken:                      # required when mid-flight
  - <what is knowingly broken, and what it waits on>
Context:                     # discoverability-filtered, operational only
  - <transcript-only knowledge a future session could not re-derive>
Read-next: <where to start>
# appended by consumer at pickup:
Spent: <YYYY-MM-DD>, <consuming-session-dir>
```

## CHANGES.md in a session directory (engrata/0013)

Session directories freeze after wrap. When another session must mutate one
anyway, for a factual correction or a blessed migration, the mutating session
drops or appends `CHANGES.md` in the affected directory recording the commit, the
date, what changed, why, and which session did it. Its presence is itself the
signal that frozen contents were touched, which a reader sees at a glance without
running git commands.

The rule is uniform regardless of kinship, so a child session mutating its
parent's directory drops the file like anyone else. Under one-session-one-
directory a child normally never writes into its parent's at all, so the case is
rare by construction.

A global sweep touching many session directories at once gets one entry in
`<instance>/CHANGES.md` instead of per-directory files, because thirty identical
audit files saying the same thing are clutter that says nothing.

Exactly two appends to otherwise-frozen artifacts are designed lifecycles rather
than mutations and trigger no audit: the `HANDOFF.md` `Spent:` stamp and a change
record's `pr:` line.

## For a fresh session reading these

1. Read this file, then run the session-start checklist in `<instance>/AGENTS.md`.
2. Sort `<instance>/sessions/*/` by directory name, which is stamp-prefixed,
   descending. The most recent `NOTES.md` is the most-likely-useful orientation
   aid rather than a source of truth.
3. To trace a specific item, start from its `<instance>/work/RESOLVED.md`
   tombstone: Owner plus ID gives the detail file directly, and
   `<instance>/sessions/*/work/<ID>.md` gives every session that touched it.
4. When your session produces durable content, promote into your own directory
   following the conventions above. Never write into another session's directory.
