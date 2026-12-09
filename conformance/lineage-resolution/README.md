# `ext:lineage` resolution conformance fixture

Normative test data for RFC-055 (I-155): a LINEAGE reference resolves to the installed version with
the highest `version`, whatever order the packages, versions or files are listed in. RFC-055 [R1] to
[R3] bind conformance to this fixture, so **every case here is contract**.

- `fixture-repo/` lists version 1 of every definition before version 2.
- `fixture-repo-reversed/` is the same repository with version 2 listed first.
- `scenarios.json` names each case, the file it is read from and its expected result.
- `../../tests/lineage-resolution/run.mjs` runs them against the pinned CLI
  (`export $(node scripts/fetch-pinned-srs.mjs)`).

Every expectation for cases 1 to 5 is the same in both repositories. That is what tests [R2]: an
implementation that resolves by load order fails at least one case in one of them.

| # | Reached by | Installed | Expected |
|---|---|---|---|
| 1 | View `row-view`, by `renderViewId` and by `typeDispatch` | v1 labels its row `v1`, v2 `v2` | the Composition renders `v2`, never `v1` |
| 2 | Vocabulary `pick-terms`, by `vocabularyRef` | v1 has term `a`, v2 has `a` and `b` | a record holding `b` validates |
| 3 | Field `f_contract`, by a Type's `fieldId` | v1 is a string, v2 a number | the record `3` validates, the record `"x"` has a value-shape error |
| 4 | Lifecycle `flow`, by `lifecycleRef` | v1 has `draft`, `done`; v2 adds `review` | a record in `review` validates |
| 5 | a Field's `vocabularyRef` naming no Vocabulary | none | an unresolved-reference error |
| 6 | identity conflict (same `id` and `version`, different content) | two definitions | an error. **Owed**, below |

Besides the two errors cases 3 and 5 expect, validation reports nothing, in both repositories.

## How it was built, and what it cannot yet hold

Both repositories were written with the pinned CLI, never by hand. The build order is the manifest
order, so `fixture-repo-reversed/` was built by creating version 2 first. The CLI validates a
record when it writes one, against the build's own resolution, so a record that only the highest
version accepts could be written only into the repository where that version resolves. Those records
(cases 2, 3 `3`, and 4) were written in the reversed order and brought across with `repo merge-apply`;
the string `"x"` was written in the forward order and brought the other way.

- **Blocked on srs-rust#1660.** The pinned build (`v0.1.0-build.705`) resolves a Field, Vocabulary and
  Lifecycle by load order, so `fixture-repo/` fails cases 2, 3 and 4 against it. `fixture-repo-reversed/`
  passes, and so does case 1 in both (a View already resolves by highest version). The check is
  registered in the `pinned-cli` tier, so no gate runs it until a conforming build is pinned.
- **Case 3 is re-based** if srs#1030 rules that a Field version may not change its contract: use a
  change that rule allows.
- **Case 6 is owed.** The CLI refuses to write a second definition with the same `id` and `version`
  (`duplicate-id`, RFC-038 [R12]), so `fixture-repo-conflict/` cannot be built without hand-writing a
  package. It is left out until the CLI can express it.
