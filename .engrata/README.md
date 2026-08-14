# <project-name> working layer

Layout: v1

**Last Updated**: <YYYY-MM-DD> (<one sentence on the latest change>)

<One or two sentences: what this project is, in enough detail that a session
landing here cold knows what it is working on.> Design records, work queue,
session history, and this project's cross-project registry live here.
`AGENTS.md` carries the working rules and loads into every session. This file is
the index and the lifecycle reference.

The `Layout: v1` line is a machine-read marker for `engrata status`
(engrata/0020). It names the layer's structural generation, not this project's
version.

<!-- REQUIRED WHERE THIS LAYER SHIPS IN A PUBLIC REPOSITORY. This file is the one
     document in the layer written for a reader. Everything behind it is a
     record and addresses nobody.

     Three ways to handle the `engrata/NNNN` citations, in descending order of
     what they are worth to an outside reader:

     1. RESOLVE THEM. Ship a reference file carrying the cited rules, one short
        entry per record, and the citations become live. This is the only option
        under which they earn their place, and only the cited records are needed
        rather than the whole corpus.
     2. STRIP THEM. They are provenance for the owner and carry nothing outside
        the fleet. A convention stated plainly, with no citation, loses nothing a
        stranger could have used.
     3. EXPLAIN THEM, with the paragraph below.

     Decide once, here, and apply it to every file. Option 3 is the fallback,
     not the default: a paragraph explaining that sixty references are dead on
     purpose draws attention to them rather than settling them. Do not print a
     local filesystem path under any option. -->

<Citations of the form `engrata/NNNN` name records of engrata, the working-layer
convention this project follows, and each one says which rule a convention came
from. The standard itself lives in a separate repository which is not public.>


## Where this layer sits

**Collapsed residency.** This layer lives at `<project-repo>/.engrata/`, has no
git repository of its own, and is committed to the project's own history.
`~/.engrata/instances/<id>` is a symlink pointing here, and the project's root
`CLAUDE.md` is a symlink to `<instance>/AGENTS.md`. Entered only on the owner's
explicit request (engrata/0032 clause 4).

To commit anything in this layer under normal residency, `cd` into it first. The
project's repository ignores it and committing from there does nothing.

## Index

Root files:

- **`AGENTS.md`**: working rules for LLM sessions. Metadata block, authority
  tiers, the session protocol. Loaded every session.
- **`README.md`**: this file. Index, reading order, lifecycle rules.
- **`CHANGES.md`**: append-only structural changelog for this layer itself
  (engrata/0012). Scope rule below.
- **`INCIDENTS.md`**: append-only incident notes from the postmortem loop
  (engrata/0021). Declined-rule one-liners that make a second strike countable.
- **`.version`**: the engrata release hash this layer last synced against
  (engrata/0028). One hash on one line, `#` comments permitted.

Directories:

- **`work/`**: the tracker. `<instance>/work/TICKETS.md` is the single active
  file, every open item a row, row order the execution rank. Its header block
  carries the ID declaration, the Type charters, the priority classes, and the
  filing rules, and that header is load-bearing rather than decoration.
  `<instance>/work/RESOLVED.md` is the append-only tombstone index.
  `<instance>/work/inbox/` holds untriaged captures one file each, and
  `<instance>/work/inbox/README.md` teaches the capture format to context-free
  sessions.
- **`sessions/`**: one directory per session, `sessions/<stamp>_<slug>/`, holding
  `NOTES.md`, per-item `work/TKT-###.md` files, and freeform artifacts.
  Non-authoritative, frozen at wrap. Conventions in
  `<instance>/sessions/README.md`. Nothing is ever pre-created here, so an empty
  `sessions/` means no session has produced durable content yet.
- **`decisions/`**: this project's own decision records, `NNNN-title.md`, in its
  own sequence starting at 0001. Status is the mutability switch: `proposed`
  records are edited in place, `accepted` and `rejected` records freeze and are
  extended only by dated addendum or a superseding record (engrata/0016). The
  engrata standard's own records are never copied here. They are cited as
  `engrata/NNNN`.
- **`registry/`**: what this project publishes about itself and how it relates to
  others (engrata/0032). `self.yaml` is the projection. `usedBy/<peer>/` holds
  inbound claims and this project's verdicts on them. `uses/<peer>/` holds
  outbound edges. `packages/<package>/uses/<target>/` holds internal edges where
  the project is a monorepo.
- **`library/`**: flat reference shelf for non-actionable material worth keeping
  visible (engrata/0023). Self-describing filenames are the live index, and
  `<instance>/library/CATALOG.md` records removals only.

Created at first need, absent until then: `RELATED.md` (engrata/0015),
`archive/` (engrata/0023), `SPEC/` (engrata/0022). Their absence is a fact rather
than an omission (engrata/0014).

## Reading order

For a session picking this project up cold:

1. `AGENTS.md` loads automatically and carries the session-start checklist. Run it.
2. This file for the map.
3. `<instance>/work/TICKETS.md` for the queue. The topmost eligible row is the
   next work.
4. `<instance>/registry/self.yaml` for what this project is and what it contains,
   then any `notes.md` under `<instance>/registry/` for relationships a build
   tool cannot see.
5. <The project's own authoritative documents, named here. A `SPEC/current/`
   directory, an `ARCHITECTURE.md`, or the codebase's own docs tree. Say which,
   and say whether they belong to this layer or to the project.>
6. The most recent `<instance>/sessions/*/NOTES.md` for where the last session
   stopped. Non-authoritative: verify before relying on it.

## Where things go

| You would... | It goes to |
|---|---|
| act on it | `<instance>/work/inbox/`, or straight to a `<instance>/work/TICKETS.md` row with project context |
| decide on it | `<instance>/decisions/` |
| consult it someday | `<instance>/library/` |
| nothing, it is done | `<instance>/archive/` or a `<instance>/work/RESOLVED.md` tombstone |
| record that this project depends on something | `<instance>/registry/uses/<peer>/` |
| change the engrata standard itself | a capture in engrata's own inbox, never an edit there |

## Lifecycle rules

**Last Updated headers** (engrata/0009): one line, replaced wholesale by each
session that edits the file, shaped
`**Last Updated**: <date> (<one sentence on the latest change>)`. Never prepend,
never accumulate "Prior" connectors. Git holds the history. `TICKETS.md`,
`RESOLVED.md`, `CHANGES.md`, `INCIDENTS.md`, and `library/CATALOG.md` carry no
such header at all, because their content is dated rows and a header would
duplicate what the newest entry says.

**The CHANGES.md scope rule** (engrata/0012): one name, one rule. A `CHANGES.md`
records post-hoc changes to whatever its location scopes.

- `<instance>/CHANGES.md`: changes to this layer's own identity, meaning its
  structure, file types, naming, and conventions. Never the content those files
  carry about the codebase.
- `<instance>/sessions/<dir>/CHANGES.md`: post-wrap mutations of that session's
  frozen artifacts (engrata/0013).
- `<instance>/SPEC/<version>/CHANGES.md`: drift against that spec version, once a
  spec exists (engrata/0022).

Entries are dated one-line pointers appended at the bottom, newest last, in write
order. A rename entry carries the literal old and new names rather than a
paraphrase, because the recovery move is grep and grep does not do fuzzy. No
redirect tables.

**Casing** (engrata/0006): UPPERCASE names are files you read, lowercase names are
containers you navigate. The rule governs root-level documents and containers.
Structured filenames inside containers follow their own stated patterns: ID-cased
item files, numbered decision records, U-prefixed captures, stamp-slugged session
directories, and the registry's lowercase YAML.

**Single writer** (engrata/0032 clause 9): every file under
`<instance>/registry/` belongs to this project except
`usedBy/<peer>/claim.yaml`, which the claiming project writes and only it may
edit or withdraw. A claim and its verdict stay separate files in one peer
directory, so an unanswered claim is visible rather than computed: a peer
directory holding `claim.yaml` with no `verdict.yaml` beside it has not been
answered.

**Public and private references** (engrata/0024): under normal residency this
layer is private and no published surface of the project may cite it, not its
paths, not its item IDs, not its session directories. Private may cite public and
never the reverse. Under collapsed residency the layer is published on purpose,
the invariant has no subject, and what survives is the secrets rule: nothing
sensitive anywhere in this tree, because all of it ships.
