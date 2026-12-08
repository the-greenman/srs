> **GitHub issue**: [the-greenman/srs#1085](https://github.com/the-greenman/srs/issues/1085)

# RFC-061: Declared unique keys on a Type

**Status**: Draft (Revision 5)
**Affects**: `ext:cross-field-validation` (a fifth `CrossFieldRule` kind, `unique-key`, and new rules RFC-019 [R12]–[R21]; RFC-019 Change D table, [R2], [R9], [R10]; invariants I-11, I-95, I-96, plus new invariant records for [R14]–[R21]), `docs/schema/2.0/type.json` (the kind enum, the `fieldIds` lower bound and description, through the metamodel generator), `docs/schema/2.0/metamodel-fidelity.md` (the new kind has no JSON Schema projection), the write operations and `repo validate` of conforming implementations (one new error diagnostic, and refusal of writes that introduce a duplicate), `dataModelRevision` (one stamp-only bump). **No change to `Type.identityFieldId`, to Containers, to the Relation or Record shapes, or to any stored record.**
**Builds on**: RFC-019 (Accepted, Revision 7; the rule machinery), RFC-029 (Accepted; the core `supersedes` and `derived-from` definitions), RFC-032 (Accepted; `fieldType` datatype, cardinality and `mode`), RFC-033 (Accepted; `dataModelRevision`), RFC-038 (Accepted; the catalog is the member list; canonical lowercase UUIDs), RFC-039 (Accepted; `fieldValues` keyed by `Field.name`; a reference-mode value is an instance-id string), RFC-049 (Accepted; one repository is the resolution boundary), RFC-055 (Accepted; LINEAGE resolves to the highest installed version, so a `fieldId` names one Field version for every record), RFC-022 (Accepted; a lifecycle successor is linked by the relation its `requiresRelation` names, `supersedes` or `refines`). **Context only, not depended on:** RFC-020 (Accepted; `identityFieldId`), RFC-046 (Accepted; `createdBy`, not read here), RFC-048 (Draft; ruling 2 deferred uniqueness-within-scope for relation types, and it stays deferred), RFC-058, RFC-059, RFC-060 (Draft; scope, the container model, relation attributes).
**Amends (Door 3, at acceptance, in the fold PR):** **RFC-019** takes a revision whose text is given in full in Change E. I-11, I-95 and I-96 are updated to match.
**Author**: RFC drafter (agent:rfc-drafter), from the exploration on the-greenman/srs#1012
**Date**: 2026-12-02

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-12-02 | Initial draft from srs#1012 and the builder's exploration comment there (2026-12-01). Departs from the exploration on scope (repository, not container) and on shape (a rule kind, not a Type property), for the evidence and layer test in Charter alignment. |
| 2 | 2026-12-02 | Review round 1 (Spec Integrity 2 blocking, 9 should-fix; Completeness 7 blocking, 11 should-fix). **Write-time rule rewritten** ([R20]): a write is refused when it would *introduce* a duplicate pair, whichever record it writes, so writes to unbound records and Relation deletes are covered, an update to a record already in a pair is not blocked, and an operation that writes a record and its linking Relation together is judged as a whole. **Cross-version reading fixed** ([R15]): a compared record's values are found by the rule's field ids in that record's own pinned version; different datatypes are never equal. **Lineage narrowed** ([R17]): a `supersedes` chain, or one direct `derived-from` edge; siblings are not exempt (all 168 srs-programme pairs are direct edges and no problem has two forks, so this costs nothing today). Numeric and id equality made exact; empty values cited to RFC-019's non-empty definition; effective-single aligned with RFC-019 [R6]; unresolved Type versions and dangling Relations covered; diagnostic carries the declaring `typeVersion`. New rules numbered RFC-019 [R12]–[R21]. RFC-019 amendment text written out (Change E). Same-form check widened to the other uniqueness forms. Alternatives G–I added. The six decisions (a sixth, lifecycle exemption, added from the RFC-006 V5 precedent) now carry their options and consequences in this document. Alt E's reason rewritten. |
| 3 | 2026-12-02 | Review round 2 (Spec Integrity 1 blocking, 7 should-fix; Completeness 1 blocking, 6 should-fix). **Lineage** is now `supersedes` classes joined by a direct `derived-from` between members, so a fork's successor stays in its lineage while sibling forks are still caught ([R17]). **Write** defined as one request applied atomically and judged before and after as a whole; record delete and Relation re-pointing named; definition and package installs reported, not refused ([R20], [R21]). **Duplicate pair** defined, and identified by `typeId` and the set of `fieldIds`, so moving a record between versions that declare the same key adds no pair ([R18]). The false sentence "deleting a record never introduces a pair" removed. **Field resolution corrected**: a `fieldId` is a LINEAGE reference (RFC-055), so every record reads it through one Field version; the pinned Type version decides only whether it is assigned ([R13], [R15]); Revision 2's history row wrongly said "different datatypes", the test is JSON type. Adopting a key on data with duplicates is described (moves are refused, not reported). RFC-022 `refines` successors and `record duplicate` named as costs and in Decision 3. RFC-019 [R2] amendment text made consistent with [R20]. `metamodel-fidelity.md` row amended rather than a new status. Decision 5 options corrected. Nits: other JSON types never equal; the refusal names the written instance; canonical lowercase for `fieldIds`; the fold's manifest tokens listed. |
| 4 | 2026-12-02 | Review round 3 (1 blocking, 2 should-fix, 5 nit). **Lineage made directed ancestry** ([R17]): `derived-from` is followed from derived to source any number of hops between succession classes, so a revision of an affirmed problem (a suggestion derived from the affirmed record, then its fork) stays in the lineage, while sibling forks and two unrelated sources of one record are still not joined to each other. The `field_ids` minimum change is located on the metamodel Field and routed as a choice (in place or new Field version, Decision 7). Any Type-level error on a `unique-key` rule means it binds nothing and refuses nothing. Non-empty cited to I-132 / RFC-039 [R5]; RFC-019's stale Definitions block is rewritten in the amendment. Alt E aligned with Decision 6; refusal payload names only the written instances in a new pair; two rules with the same field set are one rule. |
| 5 | 2026-12-02 | Review round 4: **0 blocking**, 4 should-fix, 4 nit, all taken. Rationale, Abstract and the Succession bullet no longer say "direct" derivation. [R17] states that a `derived-from` chain may continue from any member of the class it reached. The Schema changes row now gives the concrete edits of Decision 7's recommended option (a new `field_ids` Field version; the `cross-field-rule` Type and its `$defs` key unchanged). [R12] names the later of two same-set rules as the one in error. Decision 3's options relettered. Change A's note on where the two-entry minimum is enforced corrected. |

---

## Charter alignment

**Cell(s):** cell:identity, cell:conformance, cell:succession, cell:containment, cell:repository, cell:portability
**Decision mode:** complex

**Why complex.** "Where does a uniqueness rule live, and over what set does it hold" touches six cells. The obvious answer for one cell (container scope, Containment's everyday reading) fails another cell's rule: the Container is on the EXPRESSION plane and closed to meaning (`rfc-decision-0750c62f`, `rfc-decision-0118e938`). Two standing rulings deferred the neighbouring question (RFC-048 ruling 2, uniqueness-within-scope for relation types) or reserved its boundary (RFC-048 ruling 11, bounded rules to a Blueprint rework). A single-cell citation would be the premature-classification pathology `rfc-decision-7caca3a1` names. The consequence map below plots the options. The draft specifies the option the map favours and routes the seven choices to the owner as rulings (Open Questions, and the PR's "Decisions you need to make"). The acceptance decision record is the decision that states the reversal in the Reversal paragraph below.

**Governing cell preferences:**
- **Identity: identifier over label** (`rfc-decision-cce3c00e`, `rfc-decision-53635966`, `rfc-decision-b2ff7c91`). Primary cell. Aligned: a unique key is an identifier declared by the Type author. It is kept apart from `identityFieldId`, which RFC-020 defines as the record's display and heading field (a label). The diagnostic carries ids and field ids as typed members (`rfc-decision-b2ff7c91`).
- **Conformance: one way over many** (`rfc-decision-cce3c00e`). Aligned: a Type already has one home for validity rules over its records, `validationRules`. The key is a fifth kind there, not a second home.
- **Succession: successor over overwrite** (`rfc-decision-cce3c00e`). Aligned: a successor (`supersedes`) or a derivation (`derived-from`, directly or through earlier derivations) keeps the key of what it replaces or adopts. The rule treats such records as one line, never as duplicates.
- **Containment: declaration over location** (`rfc-decision-cce3c00e`, `rfc-decision-8948e43f`). Aligned by not depending on it: where a record is filed does not decide whether its key is unique. A bounded key is declared in the record's own data, by putting a reference-mode Field that names the bounding record into the key (Change B, consequence 3).
- **Repository: catalog over circumstance** (`rfc-decision-cce3c00e`). Aligned: the records compared are the repository's catalog (RFC-038 [R1]), not whatever a view, slice or container selects.
- **Portability: preserve over recognize** (`rfc-decision-cce3c00e`, `rfc-decision-8948e43f`). Aligned, and the motivating cell: the rule is a property of the Type definition, so it travels in the package and every engine that reads the package can read it. Today the rule lives only in a third party's engine, where the next engine cannot see it (srs#1012).

**Axis preferences:**
- **2–8 Identity↔Assertion: Evolution over Continuity**, default pole taken. A new rule kind is added before the first public release; nothing is renamed or removed.
- **5–11 Succession↔Conformance: Reliability over Renewal**, default pole taken. Boundary clause: *"Standing contracts hold; renewal only as explicit supersession at a declared boundary."* No existing record becomes invalid: a key binds only records that pin a Type version which declares it ([R14], [R18]). Declaring a key is a new Type version (the declared boundary), and records pinned to earlier versions are never reported.
- **3–9 Description↔Governance: Shared Coherence over Local Autonomy**, default pole taken. The rule is declared in shared definitions, not left to repository-local engine policy.
- **6–12 Containment↔Portability: Portability over Possession**, default pole taken. Boundary clause: *"A capability that exists only in place is captivity."* A uniqueness rule kept in an engine's database indexes is a capability that exists only in place.

**Decisions consulted:** `rfc-decision-cce3c00e`, `rfc-decision-9ee14517`, `rfc-decision-0118e938`, `rfc-decision-0750c62f`, `rfc-decision-7caca3a1`, `rfc-decision-c20fcff8`, `rfc-decision-093f995d`, `rfc-decision-ff8d06ee`, `rfc-decision-2ac33212`, `rfc-decision-2e627ab1`, `rfc-decision-5f8204bc`, `rfc-decision-1e7c0c8e`, `rfc-decision-16b20c56`, `rfc-decision-8948e43f`, `rfc-decision-53635966`, `rfc-decision-b2ff7c91`, `rfc-decision-628cf6c4`, `rfc-decision-2a1e1590`, `rfc-decision-e99a9437`; RFC-048's owner rulings 2, 3, 9 and 11 (a Draft RFC; the rulings are recorded in its revision history, not yet as decision records). No decision record mentions uniqueness of record field values. The search covered `srs/records/tier-2/rfc-decision-*.json` and `docs/spec/rfcs/rfc-decision-log.md` for "unique", "identityFieldId", "identity key" and "fork".

**Contradictions found:** None with a decision record. Two tensions with RFC-048's rulings, which are not yet decision records, are named so the owner can rule on them:
1. RFC-048 ruling 3 makes relation-type constraint violations **warnings first**. This draft makes a key violation an **error**, as every other `CrossFieldRule` kind is (RFC-019 [R3]–[R5]) and as the Earth column principle requires of identity conflicts (*"identity conflicts are fatal, never resolved by precedence"*, `rfc-decision-cce3c00e`). Routed as Decision 4.
2. RFC-048 rulings 9 and 11 put bounded rules (rules that need a boundary) in a Blueprint rework. This draft adds no bounded scope: a key holds over the repository, and boundedness is expressed in the key's own fields. So it neither claims the Blueprint's territory nor waits for it. Routed as Decision 2.

**One-way-per-goal:** Two existing mechanisms are near the goal. The proposal collapses onto one and stays clear of the other.
- `validationRules` (`ext:cross-field-validation`, RFC-019) already serves "a Type declares a validity rule over its records". The key is added there as a fifth kind, so the goal keeps one mechanism, one Type-level error path (RFC-019 [R1], [R9], [R10]) and one inheritance rule (RFC-019 [R11]). A separate `Type.uniqueKeys` property would be a second home for record validity rules: rejected (Alt A), and routed as Decision 1 because the kind reads other records, which no existing kind does.
- `Type.identityFieldId` (RFC-020) serves a different goal: which field heads the record when it is rendered. It is a label, not an identifier, and the evidence shows it cannot carry uniqueness: in the srs spec corpus two `concept` titles are each held by more than one record (5 records), and one `mechanism` title by 2 records, all correctly. `identityFieldId` is unchanged.

**Layer test:**
- Which layer owns this? MEANING plane, definition layer (the rule is declared on a Type version), with enforcement in the core service (`capability-layering.md`): `repo validate` and the write operations, behind CLI, WASM and MCP.
- Consume or clone downward? Consumes. The rule names Fields by `fieldId` (as every `CrossFieldRule` does), reads values by `Field.name` (RFC-039), resolves datatypes through `fieldType` (RFC-032), and reads `supersedes` and `derived-from` Relations, which are MEANING-plane instances governed by their core definitions (RFC-029). It reads nothing on the EXPRESSION plane: no Container, Composition, view or selection decides the outcome ([R18]).
- Does the layer below stand alone without this? Yes. Records, Relations and Types are complete and valid with no key declared, and a Type that declares none behaves exactly as today. Removing every key declaration leaves every repository valid.

**Axis test (`rfc-decision-093f995d`).** The declaration sits on the pole every record shares, the Type, as `validationRules` already does. The verdict belongs to the motion between two records (whether they claim one identity) and is computed, never stored. The exemption reads the objects between records, the `supersedes` and `derived-from` Relations. No property is added to a record or a Relation, and no scope property is stored on the Type.

**Same-form check (`rfc-decision-ff8d06ee`).** Two forms are in play.
- *Record validity rules* have one form, a `CrossFieldRule` in `validationRules`. The key takes it. One difference is stated rather than left to inference: this kind's check reads other records (RFC-019 [R2] amended, Change E).
- *Uniqueness* already appears at four other levels. Definitions are unique by `id` and `version` (RFC-038 [R12], fatal); `Field.name` is unique within a Type's effective field set (I-131); a section `name` is unique within a Note (I-18); a Term key (with its aliases) is unique within a closed Vocabulary's effective entry set (RFC-006 V5). Each is declared by the construct that encloses the set, holds over that enclosing set, compares exactly, and is an error. `unique-key` takes the same form: declared by the Type, over the Type's records in the repository, exact equality ([R16]), error ([R18]). Two differences are stated. The lineage exemption is a reversal (below). And RFC-006 V5 removes `retired` Terms *before* checking uniqueness, so a retired key is free for reuse; `unique-key` does not exempt by lifecycle state, for the reason in Alt E. That difference is Decision 6. RFC-048's deferred uniqueness of relations within a scope stays deferred and is not decided here; when it is taken up, this is the form it would be checked against.

**Reversal rule (`rfc-decision-2ac33212`).** One nested level takes the opposite pole and says so: within a lineage (records joined by `supersedes`, and classes that descend from one another by `derived-from`, followed from derived to source), equal keys are expected, not forbidden ([R17]). The test is exact ([R17]). The consequence: a fork, a successor, or any later fork or successor of them never reports a duplicate against what it came from, and two forks of one parent still do.

**Level test (`rfc-decision-c20fcff8`).** Passes: a repository declares the rule in its own package data, and an implementation can check it from the repository alone.

### Consequence map

"+" means the option honours the cell's preference, "−" means it works against it, "0" means the cell is not engaged.

| Option | Identity | Conformance | Succession | Containment | Repository | Portability | Layer test |
|---|---|---|---|---|---|---|---|
| **S1. Repository scope, lineage exempt (specified)** | + identifier, declared | + one home (`validationRules`) | + successors and forks are one line | + location decides nothing | + the catalog | + travels with the Type | passes |
| S2. Repository scope, no exemption | + | + | − a fork or successor is reported (336 srs-programme records if `problem_id` were keyed) | + | + | + | passes |
| S3. Container scope (the exploration's recommendation) | + | + | 0 | − meaning made to depend on filing | − circumstance over catalog | + | **fails**: a MEANING-plane rule reads an EXPRESSION-plane construct with no stated goal that one layer cannot meet (`rfc-decision-0118e938`); the Container is closed to meaning (`rfc-decision-0750c62f`) |
| S4. Blueprint or Protocol process rule | + | − a rule kept outside the Type's validity home | 0 | 0 | 0 | − a package carries no rule; the failure srs#1012 names | passes, but fails the level test where no Blueprint is bound to the records (RFC-048 ruling 11) |
| S5. Make `identityFieldId` unique | − a label made an identifier | + | − | + | + | + | passes, but breaks correct data (7 srs spec records today) |
| S6. Do nothing | 0 | 0 | 0 | 0 | 0 | − the rule stays in engines | passes |

**Column coherence.** The Earth column (Identity, Containment, Repository) reads: structure declared, never inferred; identity conflicts fatal. S1 is the only option coherent down the whole column: a declared key (Identity), not inferred from filing (Containment), over the declared member list (Repository), fatal on conflict (Decision 4, recommended error). S3 breaks the column at Containment and Repository.

**Emergence.** One property appears that no cell asked for. A key may include a reference-mode Field (one that holds another instance's id). So "card number, unique within its page" is declared as the pair (page reference, card number), over the repository. Boundedness becomes a statement in the record's own data rather than a consequence of where it is filed. The bounded case that motivated container scope is met inside the MEANING plane, and the Blueprint rework (RFC-048 ruling 11) keeps its own territory, which is completeness, not identity.

---

## Abstract

A Type can now declare that a field, or a combination of fields, identifies its records: no two records of the Type in one repository may hold the same values for those fields. The declaration is a fifth kind of `CrossFieldRule`, `unique-key`, in the Type's existing `validationRules`, so it travels with the package and every engine can read it. A record that succeeds another, or derives from it directly or through earlier derivations, keeps its key without being reported, so a new version, or a human's adoption of an agent's suggestion, stays valid. A duplicate is a validation error: a write that would introduce one is refused, and `repo validate` reports any that arrive another way, such as a git merge. No existing record changes, and no first-party Type declares a key today.

---

## Motivation

Counts in this RFC were taken on 2026-12-02 from the default branches of srs (`srs/`), srs-programme, srs-context (`context/`) and muDemocracy.org (`muSrs/`).

### Problem 1 — A package cannot say which fields identify its records

SRS depends on its own definitions being unique by `id` and `version`, and RFC-038 makes a clash fatal. A package author has no way to state the same kind of rule for the records of their own Types. Porting decision-logger's schema into SRS (lab srs-lab/interchange, 2026-11-08, cited by srs#1012) dropped three composite unique indexes because there was nowhere to put them. The rule then lives only in the engine that enforces it. A second engine reading the same package, or a person reading the package with no engine, cannot tell that two records holding the same key are a mistake.

The consequence is a misread, not only a missed check. In srs-programme, two unrelated `method/problem` records that both carry `problem_id` "SP-63" would be two different claims about what SP-63 names. A reader holding only the package would not know that this is wrong.

### Problem 2 — The only "identity" a Type declares is a label

`Type.identityFieldId` (RFC-020) names "the record's identity/display field" and heads the record when it is rendered. It says nothing about uniqueness, and it should not: identity fields hold repeated values correctly. In the srs spec corpus, two `concept` titles are each shared by more than one record (5 records in all), and one `mechanism` title by two. In srs-programme, `measurement-result.result_id` (its identity field) holds 15 values twice each, in the same container, because two working groups were measured over the same window. The word "identity" on a Type names a label, and the identifier the Identity cell prefers has no declaration at all.

### Problem 3 — The obvious scopes are wrong on first-party data

srs#1012 suggested repository scope as "the only safe default". The builder's exploration on the issue (2026-12-01) found repository scope wrong and recommended container scope. Both are wrong on the data, for opposite reasons:

- **srs-programme, `method/problem.problem_id`:** 372 records, 204 distinct values, 168 values held by exactly two records. Every one of the 168 pairs is joined directly by one `derived-from` Relation: the agent's suggestion in Suggestions and the human's `record fork` of it in Affirmed, which keeps the same `problem_id` by design (srs-programme CLAUDE.md, "Suggestions and the human layer"). No problem has been forked twice. Repository scope with no exemption would report 336 correct records.
- **The same 168 pairs under container scope:** the exploration reported that no pair shares a container. Seven do (SP-78 to SP-82, SP-86, SP-87): both records of each pair are entries of "Domain: Semantic records". Container scope would report 14 correct records, and would let a real duplicate through whenever the two records are filed in different containers.
- **muDemocracy, `argument/condition.causal_id`:** 16 records, 2 values held twice, each pair joined by `supersedes`. Version successors share a key by design.

So neither the repository nor a container is the right set by itself. The right set is the repository, minus the pairs that the data itself declares to be one identity line.

---

## Proposed Changes

### Change A — A fifth `CrossFieldRule` kind: `unique-key`

A Type's `validationRules` may hold a rule of kind `unique-key`. It names one or more Fields of the Type in `fieldIds`, in any order; the order carries no meaning. It may carry the optional `message` every rule may carry. It names no predicate, target or ordering effect.

Each named Field must hold one value that can be compared exactly. It must be effective-single in the sense RFC-019 [R6] already uses for `conditional-required` predicates (its `fieldType.cardinality` is absent or `single`, and until the srs#242 Phase-B cutover its effective `FieldAssignment.repeatable` is not `true`). Its datatype must be `string`, `integer`, `number`, `boolean`, `date` or `date-time`, or `ref` in `reference` mode, whose value is another instance's id. A list, a composite (`ref` in `inline` mode), a `dependent` or a `map` value cannot be in a key. Eligibility is judged against the Field version the `fieldId` resolves to (RFC-055: the highest installed). If a later Field version makes a key field ineligible (for example it becomes a list), the rule becomes a Type-level error, and a rule in error binds no record until its Type is corrected. A rule that names such a Field, names a Field twice (comparing canonical lowercase UUIDs, RFC-038), names no Field, or supplies a predicate, target or effect is a Type-level validation error, through the paths RFC-019 already defines (RFC-019 [R1], [R10]).

Any Type-level error on a `unique-key` rule means the rule binds no record and refuses no write until it is corrected. A Type may declare more than one `unique-key` rule, each with a different set of fields; two rules naming the same set are one rule, and the second is a Type-level error. Each is checked on its own: a record must be unique under every key its Type declares.

*Consequences.* A package can say, as data, "no two problems share a `problem_id`", "no two spec concepts share a `canonical_key`", or "a card number is unique within its page" (as a composite key, Change B). Every engine that reads the package reads the rule. An engine that does not implement `ext:cross-field-validation` ignores it, exactly as it ignores the four existing kinds (RFC-019 [R0]).

*What it costs to check.* A write of a record of a keyed Type must look at the other records of that `typeId` and at the `supersedes` and `derived-from` Relations between them. An implementation may index keys and lineages in any way, as long as the outcome is the one [R12]–[R21] define. srs-rust's ordinary write operations already read the checked catalog (srs-rust ADR-045), so the records are already in hand. At first-party sizes (372 problem records, the largest keyable set today) the work is small; the check stays a MUST at every size.

*Why `fieldIds` changes.* `fieldIds` requires at least two entries today, because its only user, `mutual-exclusion`, needs two. A one-field key is the common case, so the schema's lower bound becomes one. `mutual-exclusion` keeps its two-entry requirement through RFC-019 [R8], which states it as a Type-level error, and srs-rust enforces it in code; the schema no longer does, so no check is lost. How the metamodel Field changes is Decision 7.

### Change B — What is compared, and when two keys are equal

**The key of a record.** A Type version that declares a `unique-key` rule **binds** only the records that pin that version (`typeId` and `typeVersion`). A record whose pinned Type version does not resolve is already invalid (an unresolved Type) and is neither bound nor compared. A `fieldId` is a LINEAGE reference (RFC-055), so it resolves to one Field version, with one `name` and one `fieldType`, for every record in the repository. A record's **key** under a rule is the list of its values for the rule's `fieldIds`, each read from `fieldValues` under that resolved Field's `name`. The record's own pinned Type version decides only whether it takes part: a record has **no key** under the rule when its own version does not assign every one of the rule's field ids, or when any of those values is absent or the empty string (key absence is the only unset form, I-132 / RFC-039 [R5]; the empty string counts as unset here as it does for every `CrossFieldRule`). `false` and `0` are values, and I-132 already forbids a stored `null`. A record with no key is never a duplicate. This is the treatment of null in a SQL unique index, and it means a key does not make its fields required: `required` on the field assignment does that.

**The records compared.** A bound record is compared with every other record in the same repository that has the same `typeId`, at any `typeVersion`, and has a key under the rule. Records of earlier versions are compared, so declaring a key in version 3 still catches a version-3 record that repeats a version-1 record's key. Records of a subtype are not compared with records of the Type they extend: each `typeId` is its own set, and rules are not inherited (RFC-019 [R11]). A subtype that restates the rule gets its own set, so one key value may appear once among the supertype's records and once among the subtype's.

**Equality.** Two keys are equal when, for every field id of the rule, the two values are equal:
- The values must be of the same JSON type (both strings, both numbers, both booleans). Values of different JSON types are never equal. This guards against data written under an earlier Field version (a string `"1"` stored before the Field became an integer is not equal to `1`). Arrays and objects, which only such legacy data can hold in a key field, are never equal to anything. If a later Field version renames the field, records written under the old name hold no value under the new one, and so have no key.
- Strings, dates and date-times are equal when they are the same sequence of Unicode code points, with no case folding, trimming, Unicode normalisation or date normalisation. "SP-63" and "sp-63" are different keys, and so are "2026-12-02T00:00:00Z" and "2026-12-02T00:00:00+00:00".
- Reference-mode values are instance-id strings (RFC-039). They are compared after ASCII lower-casing, so an id written in upper case equals its canonical lowercase form (RFC-038).
- Numbers are equal when their exact decimal values are equal, with no rounding through 64-bit floating point: `100`, `1e2` and `100.0` are equal, `-0` equals `0`, and two integers beyond 2^53 that differ in their last digit are different.
- Booleans are equal by value.

**The lineage exemption.** Lineage is built in two steps over the records of one `typeId`:
1. A **succession class** is a set of records joined by `supersedes` Relations, each followed in either direction, with every instance on the way a record of the same `typeId`. A record with no such Relation is a class of its own.
2. A class **descends from** another when a `derived-from` Relation runs from a member of the first (the derived record, the Relation's source) to a member of the second (its target), or through any number of such steps, always from derived to source.
3. Two records are of **one lineage** when they are in the same succession class, or when one's class descends from the other's.

So a suggestion S, its fork F (`derived-from` S) and F's successor F2 (`supersedes` F) are one lineage. So is the method's revision cycle: an agent suggests a revision S′ `derived-from` F, and a human forks S′ into F′; S, F, S′ and F′ are one lineage. Two forks F and G of the same S are not: each descends from S, neither from the other. Nor are two unrelated records A and B that a third record C derives from: C is in lineage with each, A and B are not with each other.

"`supersedes`" and "`derived-from`" mean Relations whose `relationType` is the core relation-type key, governed by the core definition (RFC-029). A Relation whose source or target names no instance in the repository joins nothing. Records of one lineage are never compared with each other.

**The violation.** A bound record violates a rule when a compared record that is not of its lineage has an equal key. The pair is a **duplicate pair**. The violation is reported on the bound record. If the other record is bound too, it is reported too. If it pins an earlier version that does not declare the rule, it is not reported, because it was never bound.

*Consequences.*
1. **Forks and successors stay valid, and so do successors of forks.** All 168 srs-programme problem pairs are direct `derived-from` edges and both muDemocracy condition pairs are `supersedes` edges, so a key on `problem_id` or `causal_id` would report nothing on today's data. An affirmed problem later replaced by a new version, or revised through a new suggestion derived from it and forked again, stays in its suggestion's lineage.
2. **A real duplicate is caught wherever it is filed.** Two unrelated problems claiming SP-63 are reported whether they sit in one container or two.
3. **Bounded keys are declared, not inferred.** "Unique within its page" is the key (page reference, card number), where the page reference is a reference-mode Field. muDemocracy's `website/action-card` shows the case: 8 records, 3 distinct `card_key` values ("card-1" to "card-3"), each reused on several pages in different containers. A key on `card_key` alone would report all 8 records. The composite key reports none. Today the Type has no page reference Field, so its author would add one in the new Type version that declares the key.
4. **A key cannot be dodged by filing.** No Container, Composition or view changes the outcome ([R18]).
5. **Siblings are still caught.** Two forks of one suggestion that both keep its `problem_id` are not one lineage (each descends from the suggestion, neither from the other) and are reported. No problem in srs-programme has two forks today.
6. **The exemption is testimony anyone can add, and one built-in operation adds it.** A writer can exempt a new record from a duplicate by adding one `derived-from` to the record it repeats. srs-rust's `record duplicate` makes a copy `derived-from` its source, so a duplicated record that keeps the key is exempt without anyone choosing that; the copy is then a second record of the same identity. Tooling may ask for a new key value when the source's Type declares one, but that is outside the spec. The Relation is visible and carries its `createdBy` (RFC-046), so the claim "this record derives from that one" is on the record for review. The rule does not read `createdBy`: lineage is a structural fact, and attribution is testimony, never authority (`rfc-decision-16b20c56`).
7. **Successors linked by `refines`.** RFC-022 lets a lifecycle name `refines` instead of `supersedes` as the relation its successor state requires, and `record successor` then writes `refines`. `refines` does not join a lineage, so on a keyed Type with such a lifecycle a successor must change the key, and a successor that keeps it is refused ([R20]). Whether `refines` should count when it is used as succession is part of Decision 3.
8. **What it forecloses.** A key cannot say "unique within this container" except through a reference Field. A key cannot compare case-insensitively or after normalisation; a Type that wants that stores a normalised value in its own Field and keys on it. A key cannot span two Types (for example a `problem_id` shared between `method/problem` and an argument package's problem Type). Duplicates among records that all pin versions earlier than the declaring one are never reported. A key declared in an upstream package binds the records of each repository that installs it separately; two repositories may each hold "SP-63".

### Change C — Severity and when it is checked

A violation is a validation **error** with the diagnostic code `unique-key-duplicate`. `repo validate` reports every violation in the repository.

A **duplicate pair** is two records of one `typeId`, at least one of them bound by a rule, both with a key under it, the keys equal, and not of one lineage. A pair is identified by the two instance ids, the `typeId` and the set of the rule's `fieldIds`, not by which Type version declared the rule, so moving a record between two versions that declare the same key does not make an existing pair new.

A **write** is one request to a conforming implementation, applied atomically: a single command or tool call, however many records and Relations it touches (a fork of many records, an import, an archive or slice unpack into an existing repository, a registered migration). A write is refused when, comparing the repository before and after the whole request, a duplicate pair exists after that did not exist before. Any write can do that, including:
- creating or updating a record of the Type, bound or not (an unbound record can be the other half of a pair);
- moving a record to another Type version, including moving it onto the version that first declares the key;
- deleting a record that joined a succession class (deleting B from A–B–C splits it);
- deleting, retyping or re-pointing a `supersedes` or `derived-from` Relation.

A refused write changes nothing. A write that introduces no new pair is not refused, even if a record it touches is already in a pair. So a record that arrived in a pair by a git merge can still be edited, and the pair is resolved by changing one key or by adding the Relation that says one record derives from the other. Because a write is judged as a whole, swapping the keys of two records in one request is allowed. Installing or upgrading a package or a definition is not refused under this rule, though it can create pairs (a newly resolvable Type version binds its records; a Field rename changes what is read); `repo validate` reports them.

An operation that writes records and the Relations linking them in one request, such as a fork (a new record `derived-from` its source) or a successor (a new record that `supersedes` its predecessor), is judged with those Relations present. Doing the same in two separate requests, a record create and then a relation create, is two writes, and the first is refused if it repeats a key. srs-rust's `record fork` and successor operations already write both in one request.

The diagnostic names, as typed members, for each reported record: the `typeId`, the declaring `typeVersion`, the zero-based position of the rule in that version's `validationRules`, the rule's `fieldIds`, the key values, and the instance ids of the reported record and of every compared record with an equal key, sorted byte-wise ascending over their canonical lowercase form (as RFC-038 sorts ids). The human-readable message may say more, but no consumer has to parse it (`rfc-decision-b2ff7c91`). The refusal of a write carries the same members for each pair it would introduce, and also names the written instances that are in a new pair, one of which may be the unbound half.

*Consequences.* A key is an identity guarantee for everything written through an implementation: the same `problem_id` cannot be written twice through any adapter, by any route. Two branches that each create SP-200 offline merge in git without a conflict (the records are separate files) and then fail `repo validate`, so the gate stops the merge until one is renumbered or linked. That is the intended behaviour for an identity clash (the Earth column: fatal, never resolved by precedence). The cost: a Type author who declares a key on a field that is not really unique (the srs-programme `measurement-result.result_id` case, 15 values twice) will see errors, so a key should be declared only after the author has checked the data. Because a key binds only records pinning the declaring version, nothing is reported when the key is declared. Moving a colliding record onto the declaring version is then refused, not reported. So a corpus that adopts a key on data with duplicates must first resolve them (renumber, or add the `derived-from` or `supersedes` that says two records are one line); until then the colliding records stay on the earlier version. Errors from `repo validate` appear only for pairs that arrived outside an implementation, such as through a git merge.

### Change D — One stamp-only data-model revision

The new kind widens a closed enum in `type.json`, so a binary from before this RFC rejects a package that declares a `unique-key` rule with a schema error on a Type file. To make that refusal say what it is, the change takes a `dataModelRevision` bump whose migration only stamps the revision: an older binary then refuses the corpus with an [R9] diagnostic naming `dataModelRevision`. No record, definition or container is rewritten. Which revision, and whether it is shared, is Decision 5.

### Change E — The RFC-019 amendment, as it will read

RFC-019 takes a revision at acceptance. Its changed text, in full:

- **Change D table, new row:** `unique-key` | MUST supply: `fieldIds` (at least one UUID, none repeated) | MUST NOT supply: `predicateFieldId`, `predicateValue`, `targetFieldId`, `effect`.
- **[R2], replaced.** Today: *"A conforming implementation MUST evaluate each `CrossFieldRule` in `validationRules` against every Record of the Type at record-write time (create and update). Evaluation order within the array is implementation-defined; all rules MUST be evaluated regardless of earlier failures (fail-all, not fail-first)."* New: *"A conforming implementation MUST evaluate each `CrossFieldRule` in `validationRules` against every Record of the Type at record-write time (create and update). Evaluation order within the array is implementation-defined; all rules MUST be evaluated regardless of earlier failures (fail-all, not fail-first). Every kind except `unique-key` is evaluated against the written Record alone. A `unique-key` rule is evaluated over the Records of the Type and the Relations between them, by [R12]–[R21], and also at the other writes [R20] names. For `unique-key`, a write is refused only as [R20] states; a violation that already exists is reported, not refused."*
- **[R9], replaced.** The recognised list becomes `["conditional-required", "conditional-forbidden", "field-ordering", "mutual-exclusion", "unique-key"]`; the rest of the rule is unchanged.
- **[R10], extended.** Adds: *"a `unique-key` rule MUST NOT supply `predicateFieldId`, `predicateValue`, `targetFieldId` or `effect`."*
- **Definitions, replaced.** RFC-019's "Non-empty" definition still describes the retired `fieldValues` array and `entries`. New: *"A field is non-empty when its `Field.name` key is present in `fieldValues` (RFC-039 [R5], I-132) and its value is not the empty string."*
- **[R12]–[R21]** are appended as written in Conformance Rules below.
- **I-11** gains the `unique-key` row of the table (and the `conditional-forbidden` row it lacks today). **I-95** names the five kinds. **I-96** adds the `unique-key` clause of [R10]. [R14]–[R21] each get an invariant record at the fold, cited in the integration manifest. The fold's manifest will declare: `ext:cross-field-validation`, `schema:type.json`, `I-11`, `I-95`, `I-96`, and the new invariant numbers for [R14]–[R21].

---

## Conformance Rules

These rules join `ext:cross-field-validation` as RFC-019 [R12]–[R21] and bind implementations that declare that extension (RFC-019 [R0]). Rules cited as "RFC-019 [Rn]" are RFC-019's existing rules.

> **[R12]** A `CrossFieldRule` MAY have `type: "unique-key"`. It MUST supply `fieldIds` with at least one entry and no entry twice (compared in canonical lowercase form), and MUST NOT supply `predicateFieldId`, `predicateValue`, `targetFieldId` or `effect`. Two `unique-key` rules of one Type version MUST NOT name the same set of fields; where they do, the later one by array index is in error and the earlier one binds. A rule that breaks this MUST be reported as a Type-level validation error. A `unique-key` rule reported under this rule or [R13] binds no record and refuses no write.
>
> **[R13]** Each `fieldIds` entry of a `unique-key` rule MUST resolve, as a LINEAGE reference (RFC-055), to a Field in the Type's effective field set (I-10) that is effective-single as RFC-019 [R6] defines it and whose `fieldType.datatype` is `string`, `integer`, `number`, `boolean`, `date`, `date-time`, or `ref` with `mode: "reference"`. Any other Field MUST be reported as a Type-level validation error.
>
> **[R14]** A record is **bound** by a `unique-key` rule when it pins, by `typeId` and `typeVersion`, the resolved Type version that declares the rule. A record whose pinned Type version does not resolve is neither bound nor compared.
>
> **[R15]** A record's **key** under a `unique-key` rule is the list of its `fieldValues` entries for the rule's `fieldIds`, each read under the `name` of the Field version that field id resolves to (RFC-055). A record has no key under the rule when its own pinned Type version's effective field set does not assign every one of the rule's field ids, or when any of those entries is absent or the empty string. A record with no key under a rule MUST NOT be compared or reported under it.
>
> **[R16]** Two keys are equal when, for each field id of the rule, the two values have the same JSON type and are equal: strings by identical sequences of Unicode code points with no normalisation, except reference-mode values, which are compared after ASCII lower-casing; numbers by exact decimal value, with `-0` equal to `0` and no rounding through binary floating point; booleans by value. Values of any other JSON type are never equal.
>
> **[R17]** A **succession class** of a `typeId` is a maximal set of its records joined by Relations whose `relationType` is the core key `supersedes`, each followed in either direction, every instance on the way being a record of that `typeId`. A succession class **descends from** another when a chain of one or more Relations whose `relationType` is the core key `derived-from`, each followed from its source to its target only, runs from a member of the first to a member of the second, each step passing between succession classes of that `typeId`; each later Relation's source may be any member of the class that the previous Relation's target belongs to. Two records are of one **lineage** when they are in the same succession class, or when one's class descends from the other's. A Relation either of whose ends names no instance in the repository joins nothing.
>
> **[R18]** A bound record MUST be compared with every other record in the same repository that has the same `typeId`, at any `typeVersion`, and has a key under the rule, except records of its lineage. Records of any other `typeId`, including subtypes and supertypes under `ext:type-inheritance`, MUST NOT be compared, and no Container, Composition, view, selection or slice changes the records compared; no record in another repository (RFC-049) is compared. A **duplicate pair** is two such records with equal keys, at least one bound; it is identified by the two instance ids, the `typeId` and the set of the rule's `fieldIds`. Each bound record in a duplicate pair MUST be reported as a validation error with the diagnostic code `unique-key-duplicate`. A record that is not bound by a rule MUST NOT be reported under it.
>
> **[R19]** The diagnostic of [R18] MUST carry, as typed members, the `typeId`, the declaring `typeVersion`, the zero-based index of the rule in that version's `validationRules`, the rule's `fieldIds`, the key values, and the instance ids of the reported record and of every compared record with an equal key, sorted byte-wise ascending over their canonical lowercase form.
>
> **[R20]** A write is one request to a conforming implementation, applied atomically. A write that changes records or Relations MUST be refused, changing nothing, when a duplicate pair ([R18]) exists after the whole request that did not exist before it. This includes, and is not limited to, record creates, updates, deletes and changes of `typeVersion`, and creates, deletes, retypes and re-pointings of `supersedes` and `derived-from` Relations. A write that introduces no new duplicate pair MUST NOT be refused under this rule. Installing or upgrading a package or a definition is not refused under this rule; `repo validate` reports any pair it creates. The refusal MUST carry the members [R19] names for each new pair, and the ids of the written instances that are in a new pair.
>
> **[R21]** Records and Relations written in one request (for example a fork, a successor, or a multi-record fork) MUST be judged under [R20] together, with every Relation of the request present.

RFC-019's rules otherwise apply unchanged: fail-all evaluation (RFC-019 [R2]), no inheritance (RFC-019 [R11]), and the extension's opt-in (RFC-019 [R0]).

---

## Schema changes

| Schema file | Change |
|---|---|
| `type.json` | `$defs.com.semanticops.srs__cross-field-rule__v1.properties.type.enum` gains `unique-key`; `properties.fieldIds.minItems` becomes 1 (from 2). Both are made in `scripts/gen-metamodel-package.mjs`: the kind vocabulary of the `cross-field-rule` Type, and, under Decision 7's recommended option, a new version of the `field_ids` metamodel Field whose `fieldType` has `minItems: 1`. The `cross-field-rule` Type keeps its version, because its field assignment names `field_ids` by LINEAGE and resolves to the new Field version (RFC-055), so the `$defs.com.semanticops.srs__cross-field-rule__v1` key does not change. (Under option (a) the same Field is edited in place instead.) The `field_ids` description text, at its two generator sites (the Field, in its new version, and the assignment), changes from "Fields of which at most one may be non-empty (mutual-exclusion)" to "Fields the rule applies to: at most one non-empty (mutual-exclusion); the key (unique-key)"; it is not rendered into `type.json` (RFC-020 Revision 7, srs-rust#868). The frozen seed `type.json` and the generator change together, and `check-schema-regenerate-drift` proves they match. The `kind` vocabulary widens in place, as RFC-040 Change F and RFC-019 Revision 7 did for `conditional-forbidden`. Lowering `field_ids`'s minimum is a constraint change to a Field, which that precedent does not cover; whether it is made in place or as a new Field version is Decision 7. "No entry twice" is checked by [R12], not by a `uniqueItems` keyword, so no existing `mutual-exclusion` rule is newly refused by the schema. |
| `metamodel-fidelity.md` | the existing `CrossFieldRule` row (RFC-019) adds `unique-key` beside `field-ordering` as *approximated, left unprojected by design*: it compares records with each other, which JSON Schema over one document cannot express. No emitter changes: `projectValidationRules` already skips kinds it does not project. |
| `manifest.json`, `srsj-envelope.json`, `package-manifest.json`, `package-bundle.json` | the `dataModelRevision` description names the new revision (Decision 5). |

No new schema file. `field.json`, `record.json`, `relation.json`, `relation-type.json` and `container.json` do not change.

Schema changes sync to `srs-rust/crates/srs-schema/schemas/2.0/` and `srs-vscode/schemas/2.0/` through each repository's `sync-schemas-from-spec.sh` after the fold merges.

---

## What breaks

**No data breaks.** No first-party Type declares a `unique-key` rule today, because the kind does not exist, and a key binds only records that pin a Type version declaring it ([R14], [R18]). Lowering `fieldIds.minItems` to 1 admits no `mutual-exclusion` rule that was refused before: RFC-019 [R8] still refuses one with fewer than two entries.

**Readers break, once.** Binaries from before the revision refuse a corpus stamped with it. Each consumer pin advances once, after the release: srs, srs-web, muDemocracy.org, srs-context, srs-programme, semanticops.com and the clerk (the same seven RFC-060 lists).

**Which first-party Types could gain a key** (not required by this RFC; each is a later authoring change by that corpus's owner). Counts of 2026-12-02:

| Corpus | Type and field | Records | Duplicates today | Reported under this RFC |
|---|---|---|---|---|
| srs-programme | `method/problem.problem_id` | 372 | 168 values × 2, each pair a direct `derived-from` | 0 |
| srs | `spec/concept.canonical_key` | 69 | 0 | 0 |
| semanticops.com | `site/principle`, `concept`, `page`, `route-step`, `try-option` `.slug` | 67 | 0 | 0 |
| muDemocracy | `argument/condition.causal_id` | 16 | 2 values × 2, each pair `supersedes` | 0 |
| muDemocracy | `website/action-card.card_key` | 8 | 3 values over 8 records | 8 as a single-field key; 0 as (page reference, `card_key`) once a page Field is added |
| srs-programme | `argument/measurement-result.result_id` | 51 | 15 values × 2, unrelated | 30: not a key by itself; the working group that tells them apart is only in prose |
| srs-context (`context/`) | none: 7 Type lineages, none with an identifying field | 323 | n/a | n/a |

The last two rows are why a key is the Type author's declaration and never inferred.

---

## Rationale

**Why a rule kind and not a Type property.** A Type has one home for validity rules over its records. Putting the key there keeps one Type-level error path, one inheritance rule and one extension flag, and a reader looking for "what makes a record of this Type invalid" looks in one place. The cost is that `unique-key` is the first kind whose check reads other records; the RFC-019 amendment states it, so it is a declared difference (`rfc-decision-2ac33212`). The exploration on srs#1012 preferred a property beside `identityFieldId`. That would put two notions under the word "identity" on one Type, one a label and one an identifier (the Description cell's "one name over many"), and give record validity two homes.

**Why the repository, and not a container.** The Container is a declared selection on the EXPRESSION plane, and its plane assignment is closed: *"no future consumer may add semantic data to the Container schema by declaring the addition a crossing. Meaning that needs to sit on a scope sits on the scope's identity record, where Fields live."* (`rfc-decision-0118e938`, as the compass states it). A uniqueness rule whose outcome depends on filing would make a MEANING-plane validity verdict depend on an EXPRESSION-plane selection, and would break layer rule 5: removing every container would change which records are valid. The evidence shows container scope is also wrong in practice (7 of 168 correct pairs share a container). The compass's own remedy, meaning on the scope's identity record, is what a composite key with a reference Field does.

**Why `supersedes` classes and directed `derived-from` ancestry.** A `supersedes` chain is one record's history: version 1, its successor, that one's successor. All of them are the same thing, so the whole class is exempt. A `derived-from` says one history adopted another, so a class is in lineage with every class it descends from, at any distance: the method's suggest, fork, suggest-again, fork-again cycle stays one lineage. `derived-from` is general provenance (`rfc-decision-1e7c0c8e`): a record can derive from several, and several can derive from one. Following it in both directions would merge unrelated records into one group (two forks of one suggestion; two unrelated records that a third derives from). Following it only from derived to source keeps ancestry and leaves siblings and co-parents apart. The 168 srs-programme pairs are direct edges and are covered; following edges in one direction only costs nothing today, because no problem has two forks. `refines` says one statement narrows another, which is a different claim, usually between records that should have different keys; no first-party duplicate pair is joined by `refines`.

**Why an error, and why writes are refused.** Every other `CrossFieldRule` kind reports an error. A key is an identity claim, and the Earth column makes identity conflicts fatal. RFC-048's warnings-first ruling protected existing relations from constraints added to core relation types everyone already used. A key cannot surprise existing data, because it binds only records pinning a version that declares it, and that version is written by the Type's own author. Write refusal goes beyond what RFC-019 [R2] requires of the other kinds ("evaluate at record-write time"), and is stated for this kind alone ([R20]). It is needed because a duplicate can be introduced by writing a record that is not itself bound, or by deleting a Relation: a rule that only evaluated the written record would let those through and the guarantee would not hold. Refusing only writes that *introduce* a pair keeps a repository that already holds one (after a merge) editable.

**Why no normalisation.** Normalising (case, whitespace, Unicode form, date offsets) would make the outcome depend on choices every implementation would have to make identically, and the spec has no collation (RFC-019 already refuses string ordering for the same reason). A Type that needs a normalised key stores the normalised value. Reference ids are the one exception, because RFC-038 already fixes their canonical form.

**Why exact decimal equality for numbers.** JSON numbers have no fixed precision. Comparing through 64-bit floating point would make two different large integers equal in one implementation and different in another. Exact decimal comparison has one answer.

**Why one repository.** RFC-049 makes one repository the resolution boundary, and cross-repository relations are not current. Comparing across repositories would need every repository loaded, and the rule would hold or fail depending on which were present.

---

## Alternatives Considered

### Alt A — `Type.uniqueKeys` (or `identityKey`) beside `identityFieldId`

A new Type property, a list of keys, each a list of field ids. It reads naturally and is discoverable. Not chosen: record validity rules would then have two homes, with two inheritance rules to keep apart (`identityFieldId` cascades to subtypes, RFC-020 [N+34]; `validationRules` does not, RFC-019 [R11]), and naming it `identityKey` puts a label and an identifier under one word. Decision 1.

### Alt B — Make `identityFieldId` imply uniqueness

No new construct. Rejected: `identityFieldId` is a heading, and headings repeat correctly (7 srs spec records today; 15 duplicated `result_id` values in srs-programme). It would also allow only single-field keys.

### Alt C — Container scope

The exploration's recommendation. Rejected for the layer test and the evidence in Rationale. Decision 2.

### Alt D — Leave uniqueness to Blueprints or Protocols

No spec change. Rejected: a package then carries no rule, which is the failure srs#1012 names, and no Blueprint binding to records exists today (RFC-048 ruling 11). Uniqueness is validity (a prohibition), which RFC-048 ruling 9 places with the definition, not with a bounded process.

### Alt E — Exempt records by lifecycle state (for example retired or set aside)

A retired record could free its key, as a `retired` Term frees its key in a closed Vocabulary (RFC-006 V5), which is the precedent for this alternative. Rejected for now: a lifecycle transition on a keyed Type (already an update [R20] checks) could then be refused because of another record, for example un-retiring a record whose key has since been reused, which ties state (mutable in place, `rfc-decision-2a1e1590`) to identity. A successor that should take the key over is joined by `supersedes` and is exempt already. The difference from RFC-006 is real: a Term is a definition entry with one status, while a record's state moves in place under a Lifecycle, so a transition would carry an identity check. Decision 6.

### Alt F — Warning-level diagnostic

Matches RFC-048 ruling 3. Rejected as the default for the reasons in Rationale; offered as Decision 4.

### Alt G — Declare the key once per Type lineage, not per version

A key that binds every record of the Type at every version, wherever it is declared. It would close the gap that duplicates among earlier-version records are never reported. Rejected: a key added in version 3 would make version-1 records invalid without anyone writing them, which is the renewal-without-a-boundary the 5–11 axis forbids. Per-version binding keeps the declared boundary.

### Alt H — A separate extension for uniqueness

A new `ext:unique-keys` flag, so an implementation could support the four record-local kinds without loading other records. Rejected: it would give record validity rules two extensions and two opt-ins for one goal. An implementation that cannot see the repository on write cannot implement [R20], and should not declare `ext:cross-field-validation`; every first-party implementation can.

### Alt I — Keys that span Types

One key over records of several Types (for example `problem_id` across two problem Types). Rejected for now: no first-party case needs it, it would need a declaration outside any single Type (a package-level or shared-Field rule), and it crosses the per-Type validity home. If a case appears, it is a new RFC.

---

## Open Questions

Each is also in the PR's "Decisions you need to make", with a recommendation.

1. **Shape.** (a) A `unique-key` kind in `validationRules` (specified): one home for record validity, one inheritance rule, but the first kind that reads other records. (b) A `Type.uniqueKeys` property: easier to find, but record validity gets two homes and two inheritance rules. (c) Do nothing: the rule stays in engines. *Recommendation: (a).*
2. **Scope.** (a) The repository, with the lineage exemption (specified): 0 of today's correct pairs reported, any real duplicate caught wherever it is filed. (b) A container: 14 correct srs-programme records reported (the 7 pairs in "Domain: Semantic records"), real duplicates in different containers missed, and the layer test fails unless a crossing goal is stated. (c) Leave bounded uniqueness to the Blueprint rework: no bounded keys until it lands. *Recommendation: (a); a bounded key is a composite key with a reference Field.*
3. **What joins a lineage.** (a) `supersedes` classes and directed `derived-from` ancestry (specified): 0 of today's pairs reported; a fork's successor and the suggest-fork-again revision cycle stay in lineage; two forks of one parent are reported; a `record duplicate` copy is exempt; a successor linked by `refines` (RFC-022) is not, so it must change the key. (b) `supersedes` only: 336 srs-programme records reported if `problem_id` is keyed, so the method package could not declare its key. (c) `derived-from` followed in both directions, as Revision 1 had it: sibling forks and co-parents become one group and are never reported. (d) One direct `derived-from` hop only, as Revision 3 had it: the method's revision cycle (a suggestion derived from an affirmed record) is refused when it keeps the key. (e) Also count `refines` in succession classes: exempts no current pair, lets RFC-022 `refines` successors keep their key, but also exempts any narrowing statement that repeats a key. *Recommendation: (a).*
4. **Severity.** (a) Error, with writes that introduce a pair refused (specified): an identity guarantee; the SP-200 offline-merge case stops at the gate. (b) Warning: nothing is refused, the merge passes the gate, and duplicates accumulate until someone reads the warnings; consistent with RFC-048 ruling 3. *Recommendation: (a).*
5. **Revision.** (a) Join revision 13 with RFC-058 and RFC-059 (and RFC-060 if it goes there): no extra pin advance, but it widens a set already under review. (b) Share a revision after 13 with RFC-060, whose own recommendation is a revision of its own after 13: one round of seven consumer pin advances for both. (c) Its own stamp-only revision, the next free one: an extra round of seven pin advances for a kind no corpus uses yet. (d) No revision: older binaries fail with an unexplained schema error on a Type file once a package declares the kind. *Recommendation: (b) if RFC-060 is accepted in the same window, otherwise (c).*
6. **Lifecycle exemption.** (a) No exemption by state (specified): a retired record keeps its key; reuse goes through `supersedes`. (b) Exempt records in a final lifecycle state, as RFC-006 V5 frees retired Term keys: a key can be reused after retirement, but every lifecycle transition on a keyed Type becomes a write that can be refused because of another record. *Recommendation: (a), revisit if a corpus needs to reuse retired keys without succession.*
7. **The `field_ids` minimum.** (a) Lower it in place on the metamodel Field (one-entry keys are allowed; no record or definition changes, since only `mutual-exclusion` uses the Field today and RFC-019 [R8] keeps its minimum of two): Field semantics are immutable, so this is a stated exception. (b) A new version of the `field_ids` Field with minimum 1, and the `cross-field-rule` Type moves to it: no exception, one more definition version in the metamodel package. *Recommendation: (b), which follows the rule that Field semantics are immutable at a small cost.*
