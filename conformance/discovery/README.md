# `ext:discovery` conformance fixture

Normative test data for the Discovery Contract. RFC-012 `[R11]`/`[R12]` bind `ext:discovery`
conformance to this fixture, so **every scenario here is contract, not a test convenience**: adding
one adds an obligation, and changing an expectation changes what conformance means.

- `fixture-repo/` — the repository under test: 10 instances across Tiers 0 and 2, four Types, 29
  Fields and 2 Vocabularies, spanning every RFC-032 `fieldType` classification I-120 rules on.
- `scenarios.json` — 88 scenarios, each a `DiscoveryQuery` plus its expected instance ids; one also
  carries an `expectedSegments` expectation (srs#483).

> **Open question before the exclusion scenarios can be relied on as conformance.** The 13
> content-match exclusion scenarios (`exactMatch: true`, empty expected set) sit awkwardly against
> the ratified rules, in two ways worth separating.
>
> *Which invariant binds them is ambiguous.* I-123 binds *"structured-filter conformance scenarios
> (`exactMatch: true`)"* and I-124 binds *"content-match conformance scenarios (`exactMatch: false`)"*
> as supersets. Read as definitional labels over an `exactMatch` partition — a natural reading —
> I-123 binds these 13 fully and there is no gap. Read as genuinely scoping to structured filters,
> these are content-match *and* `exactMatch: true`, and neither invariant reaches them. The wording
> does not settle it.
>
> *The substantive tension does not depend on that reading.* **I-115** says an implementation MAY
> return instances beyond the I-114 recall floor *"e.g. via stemming, phonetic matching, or
> **semantic similarity**"*, which by definition does not require the token in a segment. The
> soundness argument below holds against a Layer-1 substring index and **not** against the
> semantic-similarity case I-115 explicitly allows. Under the binding reading of I-123, an
> implementation could be required to fail these scenarios and permitted to fail them at once.
>
> #317 requires these assertions, so they are here. Landing them as conformance wants I-123/I-124
> scoped explicitly and reconciled with I-115 — a no-false-positive obligation over probe tokens.
> Raised on #317; the owner's call.

## RFC-056 additions (field filters, srs#1044)

The `fieldFilters` scenarios (`ff_*`, all `exactMatch: true`) needed these fixture additions. The
`article` Type gained the two new Fields in place, at version 1.

1. **A tenth instance, article `3400d14f-5404-45e4-9eaf-7e7b6851fc81`** ("Release Notes Summary"): no
   `status`, `topics: []`, no `publish_date`, `word_count`, `read_minutes`, `review_dates` or
   `section`, no tags, no lifecycle state and no container membership. Its text contains none of the
   `contentMatch` query strings, so no content scenario changes. It proves that `notIn` and `in` skip a
   record with no value and that an empty list is no value.
2. **`review_dates`** (`6c198349-4a71-43f3-8a8f-b263f0b0f659`): a list-of-dates Field on `article`,
   set on article 1 (`2026-03-10`, `2026-09-20`) and article 2 (`2025-12-01`).
3. **`section`** (`c8b7b8a5-832f-45a0-8bbf-1066028ef747`): a closed string Field bound to the
   `article-sections` Vocabulary (`ec7bab2a-d7b9-404f-9926-8d34615ab7c3`, two terms `feature` and
   `brief`, one alias `short-form` of `brief`). Set on article 1 (`feature`), article 2 (`brief`) and
   article 3 (`short-form`, the alias). Term keys and aliases are searchable text, so none contains a
   `contentMatch` probe. A second Vocabulary, `fixture-tags` (`2d8b2232-7d5f-4814-942f-165d5e3e5ffe`,
   open, no terms), exists only because `repo validate` rejects the fixture's free-form tags once a
   closed Vocabulary is declared unless an open one is declared too (srs-rust#702).
4. **`read_minutes`** set on article 4 (`4`) and article 5 (`12.0`, an integral value written with a
   decimal point; RFC-056 [R5] says it conforms). The pinned CLI before srs-rust#1240 reports
   `expected integer, got number` for the `12.0`; that error clears with the implementing build.
5. **Counts**: instances 9 to 10, Fields +2, Vocabularies +2 (the second only as the tag shim above).

Four existing expected sets gained the new article: `empty_query` (9 to 10), `tier_filter_record`
(8 to 9), `type_name_article` (5 to 6) and `type_namespace` (8 to 9).

## Two layers, now both migrated

This fixture sits at the intersection of two cutovers. Historically they resolved **differently**;
as of srs-rust#1024 (owner ruling, 2026-09-17) they do not.

| Layer | State | Authority |
|---|---|---|
| **Data model** (RFC-032 `fieldType`, RFC-039 name-keyed carrier) | **Migrated.** `dataModelRevision: 12` (rev 2 forward through the registry, srs#852 to revision 8, srs#948 to revision 10, srs#949 to revision 11, srs#1027 to revision 12, which changes only the stamp since the fixture has no lifecycle; containers hold RFC-043 entries, the root container is stored in `containers/` (RFC-052), and each container is a directory of a head and one entry file per member (RFC-051)); no Field carries the pre-RFC-032 `valueType`, no record carries the pre-RFC-039 pair-array. | #242 Phase B / #286 |
| **Storage** (RFC-038 tree-authoritative) | **Migrated.** `manifest.json` carries no `instanceIndex`/`containerIndex`/`relationsPath`; the (always-empty) `relations/relations.json` collection file is removed; the manifest names the root container by `rootContainerId` and the root is stored in `containers/` (RFC-013 I-79, RFC-052). | RFC-038 Revision 13, reversing Revision 7's disposition |

RFC-038 Rev 7 (2026-08-01) originally kept this repository as test data rather than inventing
repository identity for it, and named an `[R21]`-independent reader (`FileStore::with_rfc038_exemption`)
in `srs-rust` so the fixture could keep the pre-RFC-038 shape while everything else migrated. The
owner revisited that call on srs-rust#1024 (2026-09-17): keeping a normative conformance fixture on
a retired storage shape indefinitely was judged a bigger cost than the migration, so this fixture now
carries the same storage contract as every other first-party repository. RFC-038 Revision 13 records
the reversal and its two accepted, warning-level gaps:

- The root container's `identityInstanceId` (article-1, `00000001-…-000000000001`) resolves to
  `com.example.discovery/article`, not `com.semanticops.core/purpose` (RFC-029 I-87). Manufacturing a
  dedicated `purpose` record would pull a `com.semanticops.core` package reference into what is
  otherwise a minimal, discovery-only package — judged out of scope for a storage-shape migration.
  `repo validate` reports this as a **warning**, not an error, and does not block the release
  corpus-conformance gate (which only fails on errors or an empty load).
- Each of the other 8 members trips RFC-013 I-82 ("not the root of any container in the container
  set") — expected for this intentionally flat fixture, which has zero `contains`/nesting to test and
  zero non-root containers rooted on any of these 9 instances.

`srs repo validate` is now this fixture's oracle for storage-shape conformance, same as any other
repository:

```
$ srs repo validate --repo conformance/discovery/fixture-repo
{"ok": true, ..., "summary": {"checked": 10, "errors": 0, "warnings": 9}}
```

The 9 warnings are the two accepted gaps above (8 I-82 hits + 1 I-81 hit).
The scenario runner below is unaffected either way — it reads the tree directly and never depended
on `srs repo validate` passing.

The pre-RFC-038 load path this fixture used to exercise (`with_rfc038_exemption` loading a real
`instanceIndex`/`containerIndex` shape) is not lost: `migration_registry_service`'s
`indexed_srsj_store` fixture and `migration_ladder.rs`'s `rev2_fixture` in `srs-rust` already cover it
independently, with their own small synthetic fixtures, so no replacement fixture is carved out here.

## Running it

The runner lives in `srs-rust` and consumes this directory as external test data — never vendored,
never copied:

```bash
cd srs-rust && cargo test -p srs-repository --test discovery_conformance -- --nocapture
```

It locates the fixture by walking up from its own crate directory looking for a `srs/conformance/
discovery` sibling. **In a worktree that resolves to whichever `srs` checkout sits beside the
`srs-rust` you built** — which is usually the main clone, not your branch. To exercise a modified
fixture, put a checkout (or a symlink) named `srs` beside the `srs-rust` you run `cargo` from, or
your run will report a pass earned by data you did not change.

A failing scenario is a finding about `discovery_service`'s conformance, or about this fixture —
never something to be fixed by editing `scenarios.json` to match the implementation.

## Tier 1 retired (srs#448)

Tier 1 (`TypedField`/`TypedRecord`) is removed from the standard (rfc-decision-53635966): zero
instances in every corpus, ever. `records/typed-records/` and its two fixture instances are gone,
along with the `tier_filter_typed_record`, `i120_tier1_include_fieldtype_string`, and
`i120_tier1_exclude_integer` scenarios. This retires the #317 finding this section used to document
— the stale `TypedField.valueType` legacy-classification clause it centered on no longer has a
subject, in I-120 or in the `ext:discovery` extension record's Text Projection algorithm, both
updated in the same change.

## `format` predicates are allow-lists

Every `format` exclusion here is asserted against the enumerated positives — `plain`, `markdown`,
`uri` — never as a `format != "uri"` test. The two rules agree on `uuid` and `email` and disagree on
every format nobody has proposed yet, which is precisely why the erratum chose enumerated positives:
an unrecognised or future `format` is ineligible by default.

## How the exclusion scenarios are sound

The inclusion scenarios use `exactMatch: false`. RFC-012 lets a Layer-2 index recall *more* than the
Layer-1 floor, so a set equality would forbid conformant behaviour.

The exclusion scenarios use `exactMatch: true` with an empty expected set, which looks stricter than
the recall floor permits. Each probe token appears **only** inside the excluded Field, verified
across every string a conformant projection could emit at any tier — searchable Tier-2 values, tags,
`displayLabel`s, note titles and sections. So no Text Projection segment
anywhere in the fixture contains it, and a substring index has no path to it. A hit means an
excluded Field contributed a segment, which is what I-120 forbids. (The limit of that argument is
the I-115 tension at the top of this file.)

**Two of the thirteen are weaker than the rest, and it is worth knowing which.** Eleven use planted
tokens that exist for no other purpose. The other two reuse values the fixture already had, because
the datatypes they cover leave no room to plant one:

- `i120_exclude_date` probes article-4's `publish_date`, `"2025-01-01"` — unique today, but nothing
  structurally prevents a later edit from changing it and leaving the scenario green and vacuous.
  The Field's `aiGuidance` now says the value is load-bearing.
- `i120_exclude_boolean` probes the literal `"true"`. **A boolean carries no text**, so this asserts
  a *serialization convention* rather than the datatype rule: an implementation rendering booleans
  as `Yes`, `1`, or a `displayLabel` would evade it, and only `true` is probed — `is_published:
  false` on three records is not. It also reserves a common English substring (`construe`, `untrue`,
  `truest`) against all future fixture prose. It is the weakest scenario here, kept because #317
  requires boolean coverage and no stronger form exists.

The two halves need each other. Without the inclusion scenarios, a `contentMatch` implementation
that always returned nothing would pass all thirteen exclusions.

## Segment count and order (`expectedSegments`, srs#483)

I-120 says a list-cardinality Field "emits **one segment per array element in order**". The
`i120_include_list_element_first` / `_middle` / `_last` trio over `aliases` asserts only that each
element is independently recallable — it rules out a projection that drops elements or concatenates
them lossily, but does not pin segment *count* or *order*, because `expectedInstanceIds` can only say
a record matched. Nor does the hit shape help: `DiscoveryHit` carries `matched_fields`, but those are
distinct *field names*, so three `aliases` segments and one lossily concatenated `aliases` segment
both yield `["aliases"]`.

`expectedSegments` (RFC-012 `[R11]`, `docs/schema/2.0/discovery.json`) closes this: a scenario MAY
carry `{ instanceId, fieldName, segments: string[] }` naming the exact ordered `TextSegment` sequence
one field of one instance must project. `i120_list_segments_order` exercises it over the same
`aliases` field as the trio above, asserting `["zzaliasalpha", "zzaliasbeta", "zzaliasgamma"]` in that
order. Its runner is `scripts/check-discovery-conformance.mjs` (wired into `validate-all.mjs`) — it
projects only the named field of the named instance, using the one rule `expectedSegments` exists to
test (list → one segment per element in array order; scalar → one segment), and diffs it against
`segments` by count then by position. It does not reimplement the full Text Projection algorithm;
that oracle is still srs-rust's `discovery_conformance` test, which the `expectedInstanceIds`
scenarios exercise.

The srs-rust discovery runner does not yet understand `expectedSegments` — see the follow-up filed
against srs-rust at landing (referenced from srs#483).

Recursive Text Projection into inline composites is a separate, larger gap: `ref` is excluded in
both modes knowingly, and admitting it would need traversal, cycle and nested-segment-identity
semantics that no accepted RFC defines. `i120_exclude_ref_inline` asserts today's exclusion, and the
nested `display_name` being unfindable is a recorded accepted cost.
