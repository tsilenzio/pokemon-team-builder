# CATALOG

Removal tombstones for `<instance>/library/`, the flat reference shelf
(engrata/0023). Material you would consult someday lives on the shelf. This file
records only what was removed and where it went. While a document lives, the
directory listing is its index, so there are no live catalog rows to drift.

Shelf conventions:

- Flat, with no subdirectories. Provenance is a header fact rather than a layout
  split.
- Self-describing filenames are mandatory. A name states its subject, so
  `nestjs-global-prefix-notes.md` and never `notes3.md`. An `ext_` prefix for
  incoming material is optional and never required.
- Every shelved file opens with `Source:`, naming the project and session or the
  external tool, and `Shelved:`, the date. The date is the staleness signal and
  tracks the content.
- Shelving begins with a shelf check: `ls <instance>/library/` plus a glance at
  the rows below for removed predecessors. An existing document on the topic is
  superseded in place rather than duplicated. Overwrite the canonical file,
  refresh `Shelved:` and refresh `Source:` if the tool changed, then commit. Git
  is the version keeper, so versioned siblings never accumulate.
- Removal: durable content promotes into the absorbing session's own
  `<instance>/sessions/<dir>/work/TKT-###.md` first, mirroring the inbox flow,
  then the file is deleted and one row appends below.
- Commit before delete. A shelved file is removed only after it exists in git
  history, and a session that shelved and absorbed in one sitting commits first,
  then deletes. This is what grounds the claim that deletion is never loss: the
  row names the recovery hash and the repository keeps the bytes.
- No secrets, ever. The shelf is agent-read territory, and a shelving session
  that spots secret material refuses and flags it rather than shelving it
  redacted.

Rows append at the bottom, newest last. The filename comes first because both the
shelf check and git recovery key on it, and a row without it cannot be
dereferenced. Disposition is `absorbed → TKT-###`, `absorbed → decisions/NNNN`,
or `abandoned`. Last commit is the last commit containing the file, which is the
recovery hash.

| Filename | Description | Disposition | Removed | Last commit |
|---|---|---|---|---|
