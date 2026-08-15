# Session narrative: pre-submission corrections

**Trust model**: non-authoritative session note. If it disagrees with the code,
the code is right.

**Session**: 506c78c1-a802-42ae-95ac-060967861ca0
**Transcript**: ~/.claude/projects/-Volumes-Code-workspace-repos-pokemon-team-builder/506c78c1-a802-42ae-95ac-060967861ca0.jsonl

## What happened

The owner opened with six suspected errors and asked for every one to be
verified against the code and the history before anything changed, with wrong
ones called out. All six held. One of the six was undercounted by the owner and
the correction was accepted.

**Verification, before any edit.** The `app.tsx` race was reproduced with a
throwaway vitest spec against the real component, which observed `replaceTeam`
called with `["id-blue",[7]]` inside the pending window, Red's team written onto
Blue. The spec was deleted after the run. The transcript-provenance claim was
settled against timestamps: session one wrapped at `d5ae287` 15:10, session two
opened at 15:22 by its directory stamp, and `a748b13` added session one's export
at 15:30, which session two's own `NOTES.md:12` and `work/TKT-004.md:20` claim.
The remaining four were checked by direct read: `AGENTS.md:309` against
`registry/self.yaml` and `packages/` on disk, `.engrata/README.md:96-98` against
the `dcbf6c8` README rewrite, `index.html:5` against `git log` showing it
untouched since `8c5602e`, and `README.md:117` against
`.github/workflows/ci.yml:3-6`.

**The audience-convention count.** The owner said three files broke the rule at
`AGENTS.md:322`. A sweep for second person and audience nouns across the layer
found five, and found that three of the five are not editable: `decisions/0001`
frozen at accepted, `work/RESOLVED.md` append-only, and three of the files
stamped from the engrata instance template in `edd8120`. The owner accepted the
count.

**The split.** The session raised that one ticket could not hold a behavioral
defect and five documentation corrections with a singular Location. The owner
split it: TKT-006 keeps the `app.tsx` race, TKT-007 takes the documentation
work (`296b638`).

**TKT-006.** A `teamLoading` flag to the owner's specification, plus one case the
specification did not name: `handleCreateProfile` bumps the request generation
on success, which orphans a pending select's `finally` and would strand the flag
at true, so it clears the flag directly. The `teamRequestRef` comment was
rewritten, since its paint claim was true and its save claim was not. Landed in
`379cf84` with a regression test. Detail in `work/TKT-006.md` here.

**TKT-007.** Five corrections across two commits, `e0b3dae` for the page title
and the CI trigger line, `4449f10` for the layer. The audience convention was the
substantive one: the session's first proposal, narrowing the rule to documents
this project authors, was rejected by the owner because it leaves the frozen
`decisions/0001` in breach. The rule was redirected at writing for whoever
receives the submission, and the new wording was checked against all five sites,
which all clear. `decisions/0001:131` clears by the thinnest margin and that is
recorded rather than left implicit. Detail in `work/TKT-007.md` here.

**Verification.** `pnpm exec nx run-many -t lint test build`, the command CI
runs, exited clean: 27 UI tests, 16 backend tests, lint and build green across
all projects.

## Items and artifacts this session created

- TKT-006, minted, split, resolved `fixed`. Detail in `work/TKT-006.md` here.
- TKT-007, minted at the split, resolved `fixed`. Detail in `work/TKT-007.md`
  here.
- The `<instance>/CHANGES.md` entry dated 2026-08-14 recording the audience
  convention's narrowing.
- The regression test `app.spec.tsx`, "locks save and the grid until the picked
  profile's team lands".
- `LLM-TRANSCRIPTS/session-03-pre-submission-corrections.md`, this session's
  export, added by the final commit.
- This directory and its contents.

## Raised, then acted on after the wrap

Written at wrap: `LLM_TRANSCRIPT.md:3` said the project was built with Claude
Fable 5, true of sessions one and two but not of this one, which ran Opus 5. It
was reported rather than fixed, because the owner had scoped the session to the
six corrections.

After the wrap the owner directed the fix, so line 3 now names the model per
session, verified against the three exports: sessions one and two open on a
Fable 5 banner with a `/model Fable` command, session three on an Opus 5 banner
with none. The owner also caught that the paragraph below it still opened on
"The full conversations" while every export collapses tool calls to summary
lines, 119, 101, and 20 `ctrl+o to expand` markers across the three files. That
paragraph now separates the two: prompts and responses in full, tool calls
collapsed. Both edits rode the session's final commit alongside the export.

This section and the appended section in `work/TKT-007.md` are this directory's
only post-wrap changes, made by the directory's own session.

## Known unknowns

- No `tilt ci` ran this session. The `app.tsx` change is verified by unit test
  and by lint, test, and build, and not against the live stack. The Playwright
  smoke test in `pokemon-ui-e2e` needs a running cluster and was not run.
- The page title change is unverified in a browser. Nothing renders it but the
  browser tab, and the committed screenshots do not capture browser chrome.
- Whether `decisions/0001:131` clears the narrowed audience convention is a
  judgment this session made and recorded. A later reading could land the other
  way.
