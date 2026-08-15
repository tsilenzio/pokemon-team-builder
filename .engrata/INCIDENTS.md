# INCIDENTS

Incident notes for the record system itself (engrata/0021). When a session has to
dig up transcript files, the record system failed to have something where it
belonged. That is the trigger, and the loop it starts asks two questions: what
was the point of failure, and what is the cheapest rule that would have prevented
it.

"No rule" is a valid outcome and often the right one. Every rule carries a
permanent read cost, so a loop obliged to produce rules is a clutter generator. A
one-off with no plausible recurrence lands here as a single line instead, and
that line is what makes a second strike countable later. Nobody estimates
probabilities. They write the note and a later session finds it.

An incident crosses from note into rule only when all three hold: a rule that
would plausibly have been followed would have prevented it, the trigger is part
of the normal workflow rather than a coincidence, and prevention is cheap at the
margin against the expected cost of recurrence. A second occurrence is an
automatic rule candidate, because two strikes is evidence of structure. When a
rule is adopted it lands as a record in `<instance>/decisions/` and
`<instance>/AGENTS.md` cites it, while both matching notes stay here and the
record cites them.

An adopted rule names the mechanism it interrupts rather than the incident that
revealed it. A rule that would only prevent a literal replay is scar tissue:
decline it and keep the note.

Scope is the record system, not project work. Pulling the owner's own words from
unrelated sessions is retrieval rather than failure and is not recorded here.
Failures whose blast radius crosses repositories belong in
`~/.engrata/INCIDENTS.md`, which carries the fleet-scoped charter. This file is
project-scoped, and the two sit beside each other rather than one replacing the
other.

Entries append at the bottom, newest last: the date, one line rich in mechanism
keywords, and a pointer to the observing session's directory. Keyword density is
load-bearing, because matching a second strike is a recall problem solved by
reading this file top to bottom, not a search problem solved by two sessions
months apart guessing the same grep term.

- 2026-08-14: engrata init's placeholder check swept only the registry YAML, so
  markdown template slots and instruction comments in README.md and AGENTS.md
  survived adoption unnoticed, along with an absolute machine path in
  registry/self.yaml. Caught at wrap, fixed forward.
  (sessions/2026-08-14_1137_environment-pass/)
- 2026-08-14: the AGENTS.md audience convention was adopted without being checked
  against the layer it governs, and five files contradicted it from the moment it
  was written, three of them uneditable by then (a frozen decision record, an
  append-only tombstone, and engrata instance-template files). New convention
  written, existing content never swept. Caught by the owner at pre-submission
  review, rule rewritten to fit rather than content edited to comply.
  (sessions/2026-08-14_2005_pre-submission-corrections/)
