> **GitHub issue**: [the-greenman/srs#1077](https://github.com/the-greenman/srs/issues/1077)

# RFC-060: Typed attributes on a Relation

**Status**: Draft (Revision 3)
**Affects**: Relation (`relation.json`), RelationTypeDefinition (`relation-type.json`, RFC-006 substrate), the RFC-033 metamodel Types `relation` and `relation-type-definition`, Relation design principles (design note 044: R1, R4, R9, R10, new R12), RFC-026 (slice package closure, [R15]: a Door 3 revision on acceptance), RFC-032 (the `mode` facet), RFC-039 (field values keyed by `Field.name`; [R19], no deleting a referenced Type version), RFC-046 (`createdBy`; its operation table), `rfc-decision-4f1e12e5` (removed relation provenance fields), `rfc-decision-6fc7e142` (the `meta` escape bag). Read beside RFC-058 (Draft: the relation filter and `x-srs-reference`) and RFC-056 (field filters on records).
**Author**: agent:rfc-drafter, from the-greenman/srs#1014
**Date**: 2026-11-30

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-11-30 | Initial draft |
| 2 | 2026-11-30 | Review round 1 (8 blocking, 13 should-fix). Diagnostics table added. The attribute Type is a PINNED reference site and a seed of the RFC-026 slice closure. Attribute Types may not hold reference-mode Fields. Lifecycle rule covers `lifecycleRef` and inheritance and is checked by validate. Turning a relation type's policy back to `none` is refused while edges carry attributes. Immutability is stated as a reversal with its consequences (Type bumped, retired, package removed). Substrate property renamed `attributePolicy`. [R8] narrowed so a later filter may read attributes. Write surface, pinned consumers, metamodel and revision schema text added. 4f1e12e5 quoted exactly. Decisions 2 and 4 restated; Open Question 6 moved to Not in scope. |
| 3 | 2026-11-30 | Review round 2 (0 blocking, 10 should-fix). Deleting a pinned attribute-Type version is refused (RFC-039 [R19] extended), not reported. The site is declared as a PINNED instance-to-definition reference, not added to RFC-003's definition table; amending RFC-026 [R15] is stated as a Door 3 revision. [R6] applies through composite `ref` range Types and to the pinned version only. [R5] names package install and upgrade as the writers and says a refused upgrade writes nothing. [R7] says an update carrying equal attributes is accepted. Pins for semanticops.com and the clerk handbook added; package schema revision text added. Level-test claim qualified. Review loop ends: no blocking finding. |

---

## Charter alignment

**Cell(s):** cell:assertion, cell:identity, cell:attribution, cell:conformance, cell:description
**Decision mode:** complex
**Door:** 2 (new normative meaning; no ruling covers it).

**Governing cell preference:** Assertion, *statement over side-effect*. Aligned: an attribute is part of what the edge states. It never changes either end, their lifecycle, or whether the edge is valid as an edge (design note 044 R4 is kept whole).
**Axis preference:** Axis 2–8 Identity↔Assertion, default pole Evolution over Continuity (formation phase). Taken: the change is additive and optional, and nothing that exists today becomes invalid. Axis 4–10 Office over Testimony: an attribute is testimony stated by whoever made the edge, recorded beside `createdBy`; no validation outcome depends on it except its own checks ([R9]).

**Decisions consulted:** rfc-decision-4f1e12e5, rfc-decision-16b20c56, rfc-decision-d5524758, rfc-decision-6fc7e142, rfc-decision-8aed3412, rfc-decision-c20fcff8, rfc-decision-093f995d, rfc-decision-ff8d06ee, rfc-decision-2ac33212, rfc-decision-2e627ab1, rfc-decision-9ee14517, rfc-decision-0118e938, rfc-decision-5dda6635, rfc-decision-5f8204bc, rfc-decision-cce3c00e, rfc-decision-7caca3a1. Also design note 044 (Relation design principles R1–R11) and the programme's proposed decision f3f7308e (relation list reads show `createdBy`).

**Contradictions found:**
- `rfc-decision-4f1e12e5` removed, as its item 1, "Relation provenance fields (assertedBy, confidence, status, createdBy, validFrom, validUntil) - 0 of 250 relations anywhere. Cell: Attribution ... Trigger: the attribution mechanism's return claimant." RFC-046 already returned `createdBy` under that trigger. This RFC does not restore any of the other five. It adds one general place for typed facts that belong to a link, of which strength (`confidence`) is one example. The removal was an Attribution-cell pruning of fields nobody used; this is a Description and Assertion change for facts corpora are already writing (Problem 2). Whether the owner reads this as a new mechanism, or as a return of `confidence` that needs 4f1e12e5's trigger to be met, is Decision 1.
- `rfc-decision-8aed3412` says "no field is added to Relation" for *context* (which telling an edge belongs to). Its reason: "every traversal in every consumer must learn a filter or silently read the wrong graph". This RFC adds a property to Relation for facts that are true of the link in every telling, and [R8] rules that an attribute never decides whether an edge is followed, so no traversal has to learn anything. The owner should confirm the ruling is not engaged: Decision 1.

**One-way-per-goal:** One mechanism already serves the goal: reification, a record that stands for the edge plus two relations to its ends. It is valid today and keeps edges binary. A second, untyped way exists in practice: `meta` on the Relation (61 first-party relations use it, Problem 2). This RFC makes typed attributes the place for facts about one edge, keeps reification for a link that is itself a thing, and states the test between them (Change D). Whether both forms may stand, each for its case, is the supersession question for the owner (`rfc-decision-2e627ab1`): Decision 4.

**Layer test:**
- Which layer owns this? MEANING plane. Attribute values are instance-layer data on the Relation, which is an instance. The Type describing them is a definition. Whether a relation type accepts attributes is a fact about a substrate entry (the RelationTypeDefinition); that entry names no definition.
- Consume or clone downward? Consume. Attribute values are validated by the machinery that validates a record's `fieldValues` (RFC-039), against an ordinary Type. Nothing re-implements field validation for edges.
- Does the layer below stand alone without this? Yes. No Type and no RelationTypeDefinition needs a Relation, or this RFC, to be valid. One option in Decision 2 (a substrate entry naming a Type) would make substrate depend on a definition, a crossing upward; it is not proposed.

**Axis test (`rfc-decision-093f995d`):** the facts belong to the object between two poles, the relation, not to either end. A membership's role is not a property of the person or of the group; a citation's anchor is not a property of the quote or of the claim. `attributePolicy` sits on the relation type, the definition of that between-object, not on a pole.

**Same-form check (`rfc-decision-ff8d06ee`):** typed facts on a record are `typeId` + `typeVersion` + `fieldValues`. Change A gives an edge that form under one property. Three record properties are left off on purpose: `typeNamespace`/`typeName` (the record-only readability hint of Invariant 28, a grandfathered crossing not to be copied), `fieldMeta` (per-value provenance; the edge's own `createdBy` already says who stated every value), and lifecycle state (Change C).

**Reversal (`rfc-decision-2ac33212`):** a record's `fieldValues` change in place and through type-version migration. An edge's attributes do not (Change E). This is a nested form taking the opposite pole (continuity of a statement over in-place edit), stated here with its test (an attribute is part of the claim, and a claim with other facts is another claim) and its consequence (an edge never moves to a newer attribute-Type version; it is replaced). Registered data-model migrations are the one exception, as for every stored shape.

**Level test (`rfc-decision-c20fcff8`):** every data rule below ([R1]–[R6]) is declarable (in a Type, a RelationTypeDefinition or a Relation) and checkable at write time and by `repo validate`. [R7] is checkable at write time only; [R8] and [R9] are testable negatives; [R10] is adapter conformance; Change D's R12 is a review test and claims no conformance force.

### Consequence map (complex mode)

| Option | Assertion (statement over side-effect) | Identity (identifier over label) | Attribution (stated over assumed) | Conformance (one way over many) | Description (one name over many) |
|---|---|---|---|---|---|
| **A. Do nothing**: facts on an edge stay in `meta` or are reified | facts stay unstated or untyped | no change | strength stays assumed by each reader | two ways stay (meta and reification), neither checked | `grade` is spelled per corpus, unchecked |
| **B. Typed attributes on the Relation, opt-in per relation type** (recommended) | the edge states its facts, checked | the edge keeps its id; a changed fact is a new edge with a new id | strength is stated, its author in `createdBy` | one typed way for facts on a link; reification kept for links that are things (Change D) | one name per fact, from a Field |
| **C. Restore named fields** (`confidence`, `status`) | partly | no change | one fixed meaning of strength for every corpus | a fixed spec vocabulary beside Types | names chosen by the spec, not the domain |
| **D. Reification only** | each fact is a record's statement | the link becomes a record with its own id; the binary edge is no longer the claim | stated | one way | one way |

Column coherence: the Water column principle is "connection is explicit and carried, never implied or dropped". A leaves a connection's own facts implied; C fixes them by the spec rather than the domain. B and D both carry them; B keeps the edge as the claim, D replaces it with a record. Emergence: relation-type packages will start to ship small Types for their edges. RFC-003 package export already carries Types, and Change F makes the attribute Type travel.

This is complex because the choice between B and D, and the reading of 4f1e12e5, are judgements about the model's future, not applications of a rule. The draft recommends B and leaves the rulings to the owner.

---

## Abstract

A Relation can say that two things are linked, and who said so, but not any typed fact about the link: a membership's role, a citation's anchor, how strongly a source supports a claim. Today such facts go into `meta`, where nothing checks them, or the edge is replaced by a record standing between its two ends. This RFC lets a Relation carry typed attributes, validated against an ordinary Type as a record's field values are. A relation type must opt in. Edges stay binary, traversal is unchanged, an edge's attributes are fixed when it is made, and nothing that exists today becomes invalid.

---

## Motivation

### Problem 1: the facts of a link have no checked home

A Relation holds `relationId`, `relationType`, `sourceInstanceId`, `targetInstanceId`, `createdAt`, `createdBy`, `notes`, `sourceRefs` and `meta`. None is typed by the repository's own definitions. `notes` is free text. `meta` is the escape bag (`rfc-decision-6fc7e142`): any object, never validated, indexed or rendered.

Some facts belong to the link and to neither end:

- how strongly a piece of evidence supports a claim, or what kind of support it is;
- the role someone had at a meeting they attended;
- the exact passage of a source a quotation is anchored to;
- the page range of a citation.

Put on the source record, the fact is wrong as soon as that record is linked a second time. Put on the target, the same. The axis test names this: the property belongs to the object between the two poles.

### Problem 2: corpora already store these facts, unchecked

Counted on 2026-11-30 across every first-party corpus (12,085 relations in all):

| Corpus | Relations | With `meta` | What `meta` holds |
|---|---|---|---|
| muDemocracy.org (muSrs) | 5,042 | 61, all `evidences` | 50 edges hold `grade` (`shown` 17, `implied` 29, `assumed` 4) and `org` (a text key naming the historical organisation the evidence was read from, e.g. `dorchester-town-meeting-1633`); 8 of those 50 also hold `readAgainst` (a short hash). The other 11 edges hold only `anchor` (`{exact, field}`: the quoted passage and the field it is in). |
| srs-programme | 5,684 | 0 | (593 carry `notes`) |
| srs (this spec) | 981 | 0 | |
| srs-context | 313 | 0 | |
| clerk handbook | 52 | 0 | |
| semanticops.com source | 13 | 0 | |

The muSrs `grade` is a closed vocabulary of three values, written by agents into `meta` and repeated in `notes` ("Dataset dorchester-town-meeting-1633/vote: shown/verified"). Nothing stops a fourth spelling. Nothing can filter on it. The relational projection (srs-rust#1603) can emit only a bare relation table, because there is nothing typed to project.

The programme finding *Use cases for weight on relations, 2026-11-22* (srs-programme 3c892101) lists eight cases from our own repositories. Most need no change: a count of independent relations, or `createdBy`, already serves them. Four (the strongest finding behind a problem, support and counter-support in an essay, loose cross-references, what matters most about a component) need one edge to state how strong it is.

### Problem 3: the workaround hides the edge

The working alternative is reification: a record that stands for the link, with one relation to each end. Tried on paper on the muSrs `grade` case:

- 61 `evidences` edges become 61 new records and 122 relations; the claim is two hops from its evidence instead of one.
- Every reader that asks "what evidences this claim?" (the `neighbours` read, the tree resource, RFC-058's walk, the site's evidence rendering) must learn that `evidences` now passes through a record of a particular Type: a convention per corpus, which design note 044 R5 forbids consumers to infer from names.
- The `evidences` relation type, kept on purpose by `rfc-decision-4f1e12e5`, stops being the claim; the record is.

Reification is right when the link is itself a thing with its own life: a contract, a membership that is renewed and ended, an attendance with its own minutes. It is heavy when the link is still a link with one or two facts.

---

## Proposed Changes

Terms: **attributes** are the typed facts an edge carries. The **attribute Type** is the ordinary Type that describes them.

### Change A: a Relation may carry attributes

A Relation gains one optional property, `attributes`, holding what a typed record holds, in the same form: the attribute Type's id (`typeId`), the version of that Type the values were written against (`typeVersion`), and the values (`fieldValues`), keyed by `Field.name` and shaped by each Field's `fieldType` (RFC-039).

The muSrs case would read (illustration only; moving `meta` into attributes is muSrs's own data change):

```json
"attributes": {
  "typeId": "<id of com.mudemocracy.evidence/evidence-grade>",
  "typeVersion": 1,
  "fieldValues": { "grade": "implied", "org": "connecticut-towns-fundamental-orders-1639" }
}
```

What becomes possible: an edge states typed facts, and they are checked on every write and by `repo validate`, with the same checks as a record's field values.

What it costs: a Relation can now be invalid because of its attributes, not only its ends or its type. A reader that ignores attributes still reads the edge correctly.

What it forbids: nothing that exists today.

### Change B: a relation type opts in

A RelationTypeDefinition gains one optional property, `attributePolicy`, with one of two values:

- `none` (the default when absent): a relation of this type may not carry attributes.
- `allowed`: a relation of this type may carry attributes, of any eligible attribute Type.

Consequences:

- A package author can keep a relation type deliberately bare. The method package's `leans-toward` says "No weights" in its description; with this change it can declare it and have it checked.
- Every existing RelationTypeDefinition defaults to `none`, so no relation type starts accepting attributes until its owner says so.
- Turning a type from `allowed` back to `none` is refused while any relation of that type carries attributes ([R5]). The owner of the type must first replace those edges. If a definition reaches that state another way (a package installed by hand), `repo validate` reports every offending edge.
- This does not say *which* Type an edge's attributes use. Two edges of one relation type may carry different attribute Types. Accepting this RFC commits to that. Requiring one Type per relation type is Decision 2 and is not specified here.

### Change C: what an attribute Type may be

An attribute Type is an ordinary Type and may also be used by records. When used for attributes:

- Its **effective field set** (own Fields plus those reached through `extendsTypeId`, as for records) is what `fieldValues` is checked against, required Fields included. Its `validationRules` apply. Its `identityFieldId` is ignored: an edge's identity is its `relationId`.
- It may not bind a Lifecycle, directly (`lifecycle`), by reference (`lifecycleRef`), or through an ancestor. Relations have no state; a lifecycle on an edge would be a second way to retire a claim beside deleting it.
- It may not hold a reference-mode Field (the RFC-032 `mode` facet set to `reference`, whose values RFC-039 [R14] requires to resolve to an instance), at any depth: the check follows composite (`ref`) Fields into their range Types, transitively, and applies the Lifecycle rule there too. An edge that needs to point at a third thing is not a binary link; reify it (Change D). This keeps design note 044 R1 (binary edges) true in substance, not only in shape.

### Change D: when to reify instead

Attributes are for facts about a link that is still a link. Reify (a record for the link, plus two relations) when any of these holds:

1. the link has its own lifecycle (it is proposed, ratified, ended);
2. other things need to point at the link (a comment on it, evidence for it);
3. the link joins more than two things.

This test becomes design note 044 principle R12, so the choice is made the same way in every corpus. It is a review test, not a check.

### Change E: an edge's attributes are fixed when it is made

Attributes are written by the operation that creates the Relation. No other operation changes them. RFC-046's operation table allows a relation update; such an update, wherever an implementation offers one, may not change `attributes`. Copy, archive, `.srsj` and slice operations preserve them like everything else. Registered data-model migrations are the one other writer, and only to keep a stored shape current.

Consequences, each stated so the owner knows what this forecloses:

- **A different fact is a different edge.** To change an edge's grade, delete it and create a new one. The new edge has a new `relationId`, a new `createdAt`, and the replacer's `createdBy`. The old value's history is in git, not in the repository.
- **The attribute Type is bumped.** Existing edges stay on the version they pin and stay valid, as a record pinned to an older Type version does. They are not migrated. Moving them to the new version means replacing them.
- **Deleting the attribute Type's version is refused** while any edge pins it. RFC-039 [R19] already says "A Type version referenced by any instance in the repository MUST NOT be deleted"; a Relation is an instance, so [R11] below extends that rule to `attributes`. Definitions retire by deletion (`rfc-decision-5f8204bc`), so the cost is plain: an attribute Type cannot be retired while any edge carries it. Its edges must be replaced or deleted first.
- **The attribute Type is missing anyway** (a package removed by hand, a corpus copied without it). No uninstall-time refusal exists in the spec today, so this state can arise; the edges then report `relation-attribute-type-unresolved` at validate, as a record reports its unresolved Type.
- **A later version of the attribute Type adds a Lifecycle or a reference-mode Field.** Edges pinning an earlier version are unaffected: [R6] is checked on the version an edge pins. New edges cannot use the new version.

Whether an in-place attribute update should exist instead is Decision 3.

### Change F: the attribute Type travels with the edge

`attributes.typeId` with `attributes.typeVersion` is a **PINNED** reference from an instance to a Type, the same strength as a record's `typeId` + `typeVersion`. Its strength is declared here and in `relation.json`, where the reference is defined (`rfc-decision-c8704763`). RFC-003's reference-site table lists references *in definitions* only and does not change, just as it does not list a record's `typeId`. Consequences:

- **Package export** (RFC-003) is unchanged: it exports definitions, and the attribute Type is a definition in some package.
- **Slices** (RFC-026 [R15]): the used package set is computed from the included records' Types, the included relations' relation types, and now the included relations' attribute Types. A slice carrying an edge also carries the package its attribute Type is in, so the slice validates. RFC-026 is Accepted, so this lands as an RFC-026 revision (Door 3) in the same change that folds this RFC: a revision row and the new [R15] text.
- **Archives and `.srsj`** carry relations whole and the repository's packages, so they need no change.
- RFC-058 (revision 13) will be in force when this lands (Decision 5). Under its A3, `attributes` carries the `x-srs-reference` annotation with strength `pinned` and target `type`, placed on the `attributes` object as a whole, as A4 annotates a record's Type reference as one value over its `typeId` and `typeVersion`.

### Change G: how attributes are written and read

- Every adapter's relation-create input (CLI `relation create`, the MCP `relation_create` tool, the WASM binding) accepts an optional `attributes` object of the shape in Change A, and refuses it under the rules below with the diagnostics in the table.
- Every read that returns a whole Relation (`relation get`, the MCP relation resource, the WASM binding) returns `attributes` when present.
- List reads (`relation list`, `neighbours`, the relations in a context read) are not required to carry attributes. What list reads carry is being ruled separately in the programme (proposed decision f3f7308e, `createdBy` only).
- No discovery, filter, walk, ordering or rendering reads attributes under this RFC.

### What does not change

- A Relation is still a binary, directed, typed edge between two instance ids (design note 044 R1).
- Asserting, deleting or reading a Relation never changes either end (R4).
- Every relation type keeps its meaning; an attribute never decides whether an edge is followed.
- `meta` stays the escape bag. A corpus may move its `meta` facts into attributes; nothing requires it.
- `notes` and `sourceRefs` stay.

---

## Conformance Rules

> **[R1]** A Relation MAY carry `attributes`, shaped as `relation.json` defines it: `typeId`, `typeVersion` and `fieldValues`, all three required, no other member.
>
> **[R2]** `attributes.typeId` at `attributes.typeVersion` MUST resolve to a Type in the repository's effective package set. If it does not, the Relation is invalid, with the severity a record whose Type does not resolve has (error).
>
> **[R3]** `attributes.fieldValues` MUST be valid against the attribute Type's effective field set and its `validationRules`, by RFC-039's rules for a record's `fieldValues` ([R1]–[R5]: keys are `Field.name`; required Fields present; values match `fieldType`; an unknown key is an error). The attribute Type's `identityFieldId` MUST be ignored.
>
> **[R4]** A RelationTypeDefinition MAY carry `attributePolicy` with the value `none` or `allowed`. Absent means `none`.
>
> **[R5]** A Relation whose relation type's `attributePolicy` is `none` MUST NOT carry `attributes`. A write creating one MUST be refused, and `repo validate` MUST report one that exists. An operation that would make the effective installed RelationTypeDefinition for a key declare `none` (a package install, a package upgrade, or a definition update) MUST be refused while any Relation of that type carries `attributes`; a refused install or upgrade writes nothing.
>
> **[R6]** An attribute Type MUST NOT bind a Lifecycle, by `lifecycle`, by `lifecycleRef`, or through any `extendsTypeId` ancestor, and MUST NOT have, in its effective field set or in the range Type of any composite (`ref`) Field reached from it, transitively, a Field in reference mode (RFC-032 `mode: reference`); the same Lifecycle rule applies to those range Types. Both are checked against the Type version the Relation pins. A write naming such a Type MUST be refused, and `repo validate` MUST report a Relation that carries one.
>
> **[R7]** Only the operation that creates a Relation may set its `attributes`. Every other operation that writes a Relation MUST preserve `attributes` exactly, including its absence, except a registered data-model migration, which MAY transform them as it transforms the same shape on records. An update request MAY carry `attributes` only when they are equal to the stored ones (as RFC-046 [R5] treats `createdBy`); otherwise it MUST be refused.
>
> **[R8]** No traversal, membership, ordering or lifecycle rule MAY depend on `attributes`: whether a Relation is followed, and what it means as an edge, depends only on its `relationType` and its two ends. (A later filter may select Relations by attribute values, as a filter selects records by field values; selecting is not following.)
>
> **[R9]** No validation outcome for either end of a Relation, or for any other Relation, MAY depend on the presence or value of `attributes`.
>
> **[R10]** Every adapter that creates a Relation MUST accept `attributes` in its create input, and every adapter read that returns a whole Relation MUST return `attributes` when present.
>
> **[R11]** RFC-039 [R19] applies to `attributes`: a Type version pinned by any Relation's `attributes` MUST NOT be deleted.

### Diagnostics

The names are the diagnostic identifiers an implementation reports; all are errors.

| Rule | Diagnostic | On write | By `repo validate` |
|---|---|---|---|
| [R1] | `relation-attributes-malformed` | refused | reported (schema) |
| [R2] | `relation-attribute-type-unresolved` | refused | reported |
| [R3] | `relation-attribute-value-invalid` (one per failing Field, naming it, as for records) | refused | reported |
| [R5] | `relation-attributes-not-allowed` | refused | reported |
| [R5] | `relation-type-policy-in-use` (policy turned to `none` while used) | refused | not separate: each edge reports `relation-attributes-not-allowed` |
| [R6] | `relation-attribute-type-ineligible` (names the Lifecycle or the reference-mode Field) | refused | reported |
| [R7] | `relation-attributes-immutable` | refused | not applicable |
| [R11] | the diagnostic an implementation already reports under RFC-039 [R19] (no new one) | refused | not applicable |

---

## Schema changes

| Schema file | Change |
|---|---|
| `relation.json` | add optional property `attributes`: object, `additionalProperties: false`, required `typeId` (string, uuid), `typeVersion` (integer, minimum 1), `fieldValues` (object) |
| `relation-type.json` | add optional property `attributePolicy`: string, enum `none`, `allowed`; description "absent means none" |
| `manifest.json`, `srsj-envelope.json`, `package-manifest.json`, `package-bundle.json` | the `dataModelRevision` description gains the new revision and its registry entry id (the package schemas too, because `attributePolicy` changes a definition that packages carry, and an old reader gates on the bundle stamp) |
| `package-bundle.json`, `package-manifest.json` (structure) | **no other change**: they carry relation-type definitions as whole objects or paths, so the new property travels without a structural change |

The RFC-033 metamodel Types `relation` and `relation-type-definition` (`com.semanticops.srs/metamodel`) gain the matching Fields. They are generated by `scripts/gen-metamodel-package.mjs`, which is edited, not the package.

Schema changes must be synced to `srs-rust/crates/srs-schema/schemas/2.0/` (via `scripts/sync-schemas-from-spec.sh`) and `srs-vscode/schemas/2.0/`.

Spec records touched on acceptance (not in this Draft): the Relation concept and its mechanism records, design note 044 (R12, from Change D), the RFC-006 RelationTypeDefinition records, RFC-039 [R19] (extended by [R11]), and RFC-026 [R15]'s used-set rule (an RFC-026 revision).

### What breaks

**Data: nothing.** 0 of 12,085 first-party relations carry `attributes`, and every RelationTypeDefinition defaults to `none`. The revision's migration is a stamp only; it rewrites no relation and no definition. A corpus that wants to move its `meta` facts (muSrs, 61 relations) does so as its own data change after the revision lands.

**Readers: every binary pinned below the revision.** `relation.json` and `relation-type.json` are `additionalProperties: false`, so a binary built before this change refuses a Relation carrying `attributes` and a definition carrying `attributePolicy`, and refuses any corpus stamped with the new revision. The change therefore takes a `dataModelRevision` and the four-step choreography. Each pin advances once, after the release, in the same change that migrates its corpus: srs (`SRS_RUST_CLI_TAG` in `release-drift.yml`), srs-web (`scripts/ensure-bindings.mjs`), muDemocracy.org (`scripts/ensure-srs-cli.mjs`), srs-context (`hooks/srs-pinned`), srs-programme (`validate.yml`), semanticops.com (the sha256-pinned binary `npm run source:check` downloads), and the clerk (`SRS_RUST_CLI_TAG` in its own `validate.yml`, which validates the handbook). The srs-vscode schema mirror follows the schema sync and reads no corpus. Until its pin advances, a corpus stays on the old revision and keeps working.

---

## Rationale

**Why a Type, not named fields on Relation.** The removed fields (`confidence`, `status`) were one vocabulary chosen by the spec. The real cases are domain-specific: a three-value grade, a role, a text anchor. A Type lets each domain state its own facts with Fields it already defines, and the spec adds nothing domain-shaped.

**Why the record form, under one property.** The same-form check: typed facts already have one form (`typeId`, `typeVersion`, `fieldValues`). Repeating it lets every implementation reuse its record validator and lets a reader who knows records read edges.

**Why opt-in on the relation type, and why not more.** Opt-in makes "this link carries no weight" declarable, and no existing relation type changes meaning. Naming the Type on the relation type would make a substrate entry depend on a definition (Alt C).

**Why the edge pins its Type version.** A record pins its Type version so a later version cannot invalidate it silently; an edge's facts need the same protection. A relation type is keyed and unversioned in instance data, so the pin cannot live there.

**Why attributes are fixed.** A relation is a claim (R4). "This evidence shows the claim" and "this evidence implies the claim" are two claims, possibly by two authors. Fixing attributes keeps `createdBy` and `createdAt` true of every value. The cost is in Change E.

**Why reference-mode Fields are excluded.** An attribute that must resolve to an instance is a third end. Allowing it would make every edge a possible hyperedge in disguise and make RFC-039 [R14]'s integrity check run on edges, so a deleted third record would invalidate a link between two others.

**Why not change traversal.** `rfc-decision-8aed3412` rejected a field on Relation because every traversal would have to learn to filter on it. [R8] closes that door.

---

## Alternatives Considered

### Alt A: do nothing

Facts stay in `meta` or edges are reified. `meta` is never validated or filtered; reification costs a record and two relations per edge and hides the edge from readers that do not know the corpus's convention (Problem 3). It is the right answer if the owner judges the need too thin.

### Alt B: restore `confidence` (and perhaps `status`) as named fields

Simple and familiar. Not recommended: it gives every corpus one meaning of strength (a number? a word?), while the real cases use a three-value grade, a role and a text anchor; and it revives exactly what 4f1e12e5 pruned rather than answering the need generally.

### Alt C: the relation type names its attribute Type

The RelationTypeDefinition carries a reference to a Type, and every relation of that type uses it. Uniform, but a substrate entry would name a definition, a crossing upward that `rfc-decision-0118e938` allows only for a goal that cannot be met inside one layer. Kept open as Decision 2, because uniformity per relation type is a real goal that could be met at the definition layer later.

### Alt D: reification only, made first-class

A "link record" whose Type declares that it stands for an edge between its two ends, with traversal taught to step through it. Gives links identity, lifecycle and n-ary ends in one form. Not recommended now: it changes R1, touches every traversal, and the cases in Motivation need none of identity, lifecycle or n-ary ends. Change D keeps ordinary reification for the cases that do.

### Alt E: validate `meta` against a Type

Rejected: `meta` is ruled the one unvalidated escape bag at every layer (`rfc-decision-6fc7e142`). Sometimes validating it gives one name two meanings.

### Alt F: attributes updatable in place

Cheaper edits and stable edge ids. Not recommended: `createdBy` would no longer say who stated the current value, and a second attribution field (`updatedBy`) was deferred by `rfc-decision-d5524758`. Kept as Decision 3.

---

## Open Questions

1. Is this a new mechanism, or a return of `confidence` that must meet `rfc-decision-4f1e12e5`'s trigger, and is `rfc-decision-8aed3412` engaged? (Decision 1.)
2. Should a relation type be able to require one attribute Type, and if so where is that declared? (Decision 2.)
3. Should attributes be updatable in place? (Decision 3.)
4. May reification and attributes both stand, by the Change D test? (Decision 4.)
5. Which `dataModelRevision`: 13, with RFC-058, RFC-059 and their two siblings, or its own later one? (Decision 5.)

### Not in scope

- Filtering on attributes. RFC-058's relation filter (`types`, `categories`, `direction`, `not`) cannot test attributes. The same-form check suggests RFC-056's field-filter test should later apply to them; [R8] permits that. It belongs to RFC-058 or a later RFC.
- Showing attributes in list reads (Change G).

## Decisions you need to make

1. **How should this RFC be read against 4f1e12e5 and 8aed3412?**
   - *A new general mechanism*: neither ruling is engaged; proceed. Consequence: Relation gains typed content, opt-in.
   - *A return of `confidence`*: 4f1e12e5's trigger ("the attribution mechanism's return claimant") must be met first; RFC-046 already used it for `createdBy`. Park until the owner judges it met.
   - *Do nothing*: close srs#1014 with this draft as the record of the exploration; muSrs keeps `grade` in `meta`.
   - Recommendation: **a new general mechanism.** It restores none of the pruned fields, and one corpus already writes a closed vocabulary into `meta` on 61 edges.
2. **Who chooses an edge's attribute Type?**
   - *(a) The Relation, under the relation type's opt-in*: what this RFC specifies; two edges of one type may differ.
   - *(b) The relation type names one Type* (Alt C): uniform; a declared upward crossing.
   - *(c) (a) now; a definition-layer way to require one Type per relation type later, only if corpora drift*: unscheduled, not part of this RFC.
   - *Do nothing*: no attributes at all (Decision 1).
   - Recommendation: **(a), with (c) as an unscheduled follow-up.**
3. **Can attributes change in place?**
   - *No, replace the edge* (this RFC): `createdBy` stays true; an edge never moves to a newer attribute-Type version.
   - *Yes*: cheaper edits and stable ids; `createdBy` no longer says who stated the current value.
   - Recommendation: **No.**
4. **Attributes and reification side by side?**
   - *Both, by the Change D test, as a review test in design note 044 R12* (this RFC): a reviewer judges which form fits.
   - *Both, with no stated test*: each corpus chooses; the same link may be modelled two ways in two corpora.
   - *Attributes only*: forbid reifying a link that has no lifecycle, no inbound links and two ends; this cannot be checked, so it fails the level test.
   - Recommendation: **both, by the Change D test.**
5. **Which revision?**
   - *Revision 13*, with RFC-058, RFC-059 and their two siblings: one migration and one pin advance, but it widens a set already under review.
   - *Its own revision after 13*: a stamp-only migration, landed on its own.
   - Recommendation: **its own revision after 13.**
