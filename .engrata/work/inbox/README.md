# Inbox: untriaged captures

Drop-box for anything that should be acted on in this project but arrives without
project context: the owner mid-thought, or a session in another project pausing
to file something here (engrata/0018). Capture has to cost nearly nothing, so the
format below is the whole obligation. Triage happens later, performed by a
session that has project context, and turns captures into
`<instance>/work/TICKETS.md` rows.

## Capture format

One file per capture, in this directory:

```
U<n>_<YYYY-MM-DD>_<slug>.md
```

`<slug>` is a few hyphenated words. The body is free-form markdown:

```markdown
Source: <project or tool>, session <uuid if known>
Suggested-P: P2

Why this matters, in a sentence or two, plus whatever detail exists now.
```

- **Say why it matters.** Triage needs it, and it is the thing that decays
  fastest in the capturer's head.
- **`Source:`** is the provenance line, naming which project or external tool the
  capture came from. It survives triage into the resulting item file.
- **`Suggested-P:`** is optional and advisory. Triage always assigns the real
  priority fresh, and the suggestion is one input rather than a default.

## The U scale

U is perishability, meaning the rate at which the cost of delay accrues. It is
not importance, and it does not map to priority: a U0 capture can become a P3
ticket and the reverse. Its only consumer is triage order.

- **U0**: the value of acting decays irreversibly if delayed, as with evidence
  that has to be captured before logs rotate. Triaged first, and may interrupt
  current work.
- **U1**: decays within days.
- **U2**: decays over weeks. The default when unsure.
- **U3**: no meaningful decay, whenever.

U is the one judgment a capturer is positioned to make, because perishability is
visible at capture time and nothing else here is. Two things are not yours to
decide:

- **Never mint an ID.** No TKT number, and no edit to
  `<instance>/work/TICKETS.md`.
- **Never classify.** No Type, no real P. Those need project context.

## What happens to a capture

A project-context session surfaces a non-empty inbox once at session start, then
triages in U order: mints the TKT, assigns Type and P fresh, promotes the durable
body content into its own
`<instance>/sessions/<dir>/work/TKT-###.md` carrying the `Source:` line, and
deletes the capture file.

Deletion happens only after the capture exists in git history. If it arrived
uncommitted, the triaging session commits it first and then deletes, so the body
stays recoverable and deletion removes clutter rather than record. Discards pass
the same commit-first gate and additionally leave a one-line reason in the
discarding session's `NOTES.md`, which is what makes a discarded capture
distinguishable from a triaged one without archaeology.

There is no cold store here. Captures leave by being triaged or discarded, never
by resolution.

## If you are a session from another project

Write the one file above and stop. Do not classify it, do not mint an ID, and do
not edit any queue. A capture exists precisely so a session without project
context can file something in seconds without deciding anything it is not
positioned to decide.

On committing it: only a repository's own sessions commit to its branches. Keep a
committed copy of the capture's content in your own session record, which your
ordinary wrap commit covers, and leave the copy here uncommitted. That is safe,
because losing it costs nothing while it is re-derivable from your history, and
the triaging session's own commit-before-delete gate closes the other end.

## A note specific to this project

This layer runs collapsed residency, so it is committed to the project's own
repository rather than to a repository of its own. Committing a capture here
means committing on the project's branches, which raises the weight of the rule
above rather than changing it: a foreign session writes the file and stops.
