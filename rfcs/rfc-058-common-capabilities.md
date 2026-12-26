> **GitHub issue**: [the-greenman/srs#1072](https://github.com/the-greenman/srs/issues/1072)

# RFC-058: Common capabilities: refer, filter, scope, walk, order

**Status**: Draft (Revision 4)
**Affects**: `ext:discovery` (RFC-012, RFC-056: `DiscoveryQuery`, `discovery.json`), `ext:views-l2` (RFC-011, RFC-027: `SectionSource`, `ordering`, `relationsPresentation`, `composition.json`), `ext:views-l1` (RFC-041 [R7]: row order, `view.json`), Container scope (RFC-034 [R8]), the Reference taxonomy (`rfc-decision-c8704763`), a new schema file `capabilities.json`. Builds on RFC-038, RFC-043, RFC-049, RFC-053, RFC-055 (all Accepted or Implemented). First of four RFCs that take effect together at `dataModelRevision` 13; the siblings are the container model (RFC 2), the section model (RFC 3), and documents, navigation and browsing (RFC 4).
**Author**: design dialogue draft, from the design approved by the owner on 2026-11-29 ("Containers and sections: one model", version 7, parts L and M)
**Date**: 2026-11-29

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-11-29 | Initial draft |
| 2 | 2026-11-29 | Review round 1 (6 blocking, 22 should-fix). Walk: one order of checks, so a step never owes two marks; the arriving Relation is not followed back; promote defined by replacement in place. Scope given a written form. Empty lists in stored queries are dropped by the migration, and the empty-list clause of RFC-056 [R1] is listed as withdrawn. [R1] and [R2] narrowed to the listed properties. `sequence` is computed before a filter. The lines of the approved list of differences that touch these capabilities are quoted. Unresolved values match by equality and warn. Worked examples and a list of terms added. Two more differences from standing decisions and one from the approved design routed to the owner. |
| 3 | 2026-11-29 | Review round 2 (2 blocking, 25 should-fix). Blocking: the tie-break is made transitive (entries first, then the rest); only depth-0 steps are exempt from `where`. Also: a walk's dangling ends, empty `from` and `depth: 0` stated; a scope argument without a scope word, or naming nothing, is refused; `lists` and `from` are never stored; every stored Relation is in `repository`; container entry `parent` and `containerId` declared; today's `ordering` mapped; the count a walk returns renamed `removedCount`. The review loop stops here by instruction, at two rounds; the should-fix items not taken are listed in the pull request. |
| 4 | 2026-12-10 | Executes `rfc-decision-67748880` (*A Presentation shows the current state*; owner session 2026-12-09, srs-programme#752) and part (a) of Open Question 1 as answered by `rfc-decision-da1785d7` (stored references name definitions by id). A Type reference in a filter is a bare id (lineage) only: the pinned object form leaves A4, [R4], [R11], the reference-site table, the `TypeReference` schema definition, Scenario 2 and the Rationale. A Record filter gains the test `typeVersions` (a list of `typeVersion` numbers, [R7], [R11]) for the migration and audit uses. Open Question 1 (a) and (b) are recorded as answered; (c) and Open Questions 2 to 6 stay open. The siblings and the migration are unchanged. Draft text only: nothing is in force. |

---

## Charter alignment

**Cell(s):** cell:conformance, cell:reference, cell:description, cell:containment, cell:assertion, cell:portability
**Decision mode:** complicated

The mode is complicated, not complex, because the complex decision was taken by the owner on 2026-11-29: one way to identify things, defined once for the whole system (design decision D14, "the system is put before the part", `rfc-decision-2e627ab1`). This RFC applies that ruling and the standing decisions below. Where it had to choose, the choice and its alternatives are in Rationale, and the questions that need the owner are in Open Questions.

**Governing cell preference:**

- Conformance, *one way over many*: aligned. Five record filters, four relation filters, three ways to name a Type and two ways to store order become one each.
- Reference, *declared strength over convenient reach*: aligned. Every reference between instances gets one of the four declared strengths. No fifth strength is added.
- Description, *one name over many*: aligned. One name per test (`types`, `tags`, `not`), the same in every filter.
- Containment, *declaration over location*: aligned. A scope is declared. "In this container" has one meaning.
- Assertion, *statement over side-effect*: aligned. A walk reads Relations. It never makes a thing a member of anything.
- Portability, *preserve over recognize*: aligned. Change G states how each definition travels.

**Axis preference:**

- Axis 1–7 Versioning↔Reference, default pole Semantic Integrity: taken, with one stated move to the other pole. A filter stores a Type by id and never by name. An adapter may accept the name `namespace/name` as typed input (rule [R5]). The boundary clause that allows it: the axis "moves toward Practical Expression when established meaning stays recoverable and a bounded presentation, authoring, diagnostic or review need would otherwise make correct information unusable". The need is bounded (typed input to one call), and the meaning stays recoverable (the adapter resolves the name to one id and reports the id).
- Axis 5–11 Succession↔Conformance, default pole Reliability: taken. The old forms are replaced once, at one declared boundary (revision 13), by one migration.
- Axis 3–9 Description↔Governance, default pole Shared Coherence: taken.
- Axis 6–12 Containment↔Portability, default pole Portability: taken.
- Axis 2–8 Identity↔Assertion, default pole Evolution: taken. This is a breaking change before the first full public release.

**Decisions consulted:** rfc-decision-cce3c00e, rfc-decision-c8704763, rfc-decision-4f1e12e5, rfc-decision-2e0cd70a, rfc-decision-5f8204bc, rfc-decision-1e7c0c8e, rfc-decision-8948e43f, rfc-decision-9ee14517, rfc-decision-0118e938, rfc-decision-0750c62f, rfc-decision-7255aecc, rfc-decision-7caca3a1, rfc-decision-e99a9437, rfc-decision-c20fcff8, rfc-decision-8cb73c61, rfc-decision-55267714, rfc-decision-b8f16d46, rfc-decision-093f995d, rfc-decision-ff8d06ee, rfc-decision-2ac33212, rfc-decision-2e627ab1, rfc-decision-5dda6635

**Contradictions found:** Three points, all on references, routed to the owner as Open Question 1 (points (a) and (b) are now answered, Revision 4). `rfc-decision-7255aecc` rules that a section selects a Type by a KEYED `namespace/name` string, and `rfc-decision-c8704763` lists `typeFilter` among the KEYED uses. The design the owner approved on 2026-11-29 (part L1) names a Type in a filter by id; its pinned form is withdrawn by `rfc-decision-67748880` (Revision 4). This RFC follows the approved design as that decision revises it. It does not change the taxonomy of `rfc-decision-c8704763` (four strengths, no fifth). It changes which strength one site uses, so `rfc-decision-7255aecc` needs a successor record when this RFC is accepted. Two smaller points against `rfc-decision-c8704763` went to the owner in the same question. Its corollary reads "instances PIN; presentation and dispatch follow LINEAGE or KEYED": since Revision 4 a filter stored in a Composition holds no pinned reference, so this RFC agrees with the corollary (`rfc-decision-67748880`). Its lineage form says "the effective package set resolves", where this RFC gives lineage a second resolving set, the repository's catalog, for references to instances and containers.

**One-way-per-goal:** Each goal here already has several mechanisms. This RFC collapses them and adds no parallel one. Naming a Type in a filter: three forms become one. Filtering records: `DiscoveryQuery`, `typeFilter`, the `record list` flags, the instance index query and the tree resource's type string become the record filter. Choosing relations: `relationsPresentation.include`, `neighbours`, `relation list` and the tree resource become the relation filter. Listing containers: the engine's own filter becomes the container filter. "In this container": `containerId`, `containerIds` with `containerScope`, and RFC-034's `direct(C)` and `effective(C)` become the scope. Going from a thing to connected things: the tree builder, `neighbours` and the hidden recursion over `contains` become the walk. Order of a stored list: `order` numbers become position.

**Layer test:**
- Which layer owns this? Filter, scope, walk and order are in the EXPRESSION plane, selection layer ("selection is the one query shape", `rfc-decision-9ee14517`). Refer is the reference taxonomy, which every layer uses to consume the layer below; its home is the definition of each referring property.
- Consume or clone downward? Consume. A filter reads Records, Relations and Containers through references of declared strength. The walk reads Relations and adds none. Nothing in the MEANING plane is re-implemented.
- Does the layer below stand alone without this? Yes. Records, Relations and Containers are complete and valid with no filter, scope, walk or order defined. The one change that touches the MEANING plane is a statement of what an instance id already is (a lineage reference); it adds no data.

Terms such as *walk*, *scope* and *the approved design* are defined at the start of Proposed Changes.

**The three reviewer questions of 2026-11-29:**
- Axis test (`rfc-decision-093f995d`). Order is a property of the object between two poles (an entry's position in its list), so the `order` number stored on a section or a View row (a pole) is removed. A scope's container is a property of the use, so it is not stored on the definition that holds the scope; the document part supplies it (RFC 4). `direction` is a property of a Relation as seen from one of its ends, so it is a test in the relation filter and is refused where there is no end to see from. No new property is stored on a pole.
- Same form (`rfc-decision-ff8d06ee`). This is the RFC's subject. Change F makes it a rule and lists the adopters.
- Reversal (`rfc-decision-2ac33212`). One place takes a different pole from the level that holds it, and this RFC states it: the adapter input of [R5], above. Its test is "typed input to one call"; its consequence is that the name never reaches a stored filter.
- Differences in form that are kept on purpose, each stated where it occurs and explained in Rationale: (1) a field filter keeps `notIn` (RFC-056), because `notIn` is not the negation of `in`; (2) `fields` is a list in which every item must hold, where every other list means "any"; (3) a call may leave the scope out and a stored definition may not; (4) an order's `direction` has the default `asc`, where `by` and every input of a walk have none; (5) the scope `given` reads as "the things that touch this instance": the instance itself, the Relations it is an end of, the containers it anchors; (6) the test `types` holds what names the kind of the thing filtered, by the strength that kind already has: a Type reference in the record and container filters, a relation type key in the relation filter; (7) `direction` is `forward` or `inverse` in a relation filter and `asc` or `desc` in an order, two properties with one everyday name; (8) the depth-0 steps of a walk are not tested by `where`, because the adopter chose them and the walk reports what is connected to them; (9) `filed` looks at every container of the repository whatever the scope, because it asks whether an instance is filed anywhere, and a scope that hid containers would make an unfiled record look filed or the reverse.

---

## Abstract

Compositions, `find`, `record list`, the tree resource, export and navigation each built their own way to name a thing, pick things, say where to look, follow relations and put results in order. This RFC defines each of those five capabilities once: **refer**, **filter**, **scope**, **walk** and **order**. Every other construct refers to the definition and does not restate it. The definitions replace `DiscoveryQuery`, `typeFilter` and `containerScope` at `dataModelRevision` 13, in the same migration as the three sibling RFCs. Until that revision nothing here is in force.

---

## Motivation

### Problem 1 — Records are filtered in five forms

| Where | Form today |
|---|---|
| `find`, discovery sections | `DiscoveryQuery`: one Type, tags that must all be present, lifecycle state in three properties, tier, text, field filters |
| Container sections | `typeFilter`: a list of `namespace/name` strings |
| `record list` | Type namespace and name, one container, one tag |
| The instance index | Tier and one tag |
| The tree resource | One `namespace/name` string |

Some tests take one value and others a list. A list means "all of" for tags and "any of" for lifecycle states. Exclusion exists for lifecycle states only (`excludeLifecycleStates`) and, in a different form, inside field filters. `composition.json` holds a second copy of `DiscoveryQuery`, kept equal to `discovery.json` by a script (`check-discovery-query-defs-identical.mjs`).

Relations have four more forms (`relationsPresentation.include`, `neighbours`, `relation list`, the tree resource), with direction written `forward`/`inverse`/`both` in one and `out`/`in` in another. Containers have one more.

### Problem 2 — A Type is named three ways, two of them at once

A `DiscoveryQuery` can carry `typeId` (an id) and `typeNamespace` with `typeName` (a name) together. Its schema says each is an "independent predicate; can be combined". So one query can name a Type at two strengths. Nothing in the shape prevents a disagreement, and a query whose id and name disagree silently selects nothing. `typeFilter` uses a third form, the string `namespace/name`. In this repository all 60 discovery sections name their Type by name, and all 10 type filters use the string form.

### Problem 3 — References between instances have no declared strength

`rfc-decision-c8704763` says every reference names its strength and that the taxonomy "governs every reference in the standard". It was applied to references between definitions. No reference between instances has a declared strength: not a Relation's two ends, not an outline entry's record, not a container's anchor, not the manifest's root. The sibling RFCs add more (a container's home, a document part's container and Composition, navigation entries). Without a declared strength nothing states what an export must carry, or what a reader does when the target is missing.

### Problem 4 — "In this container" has several meanings

`DiscoveryQuery.containerId` means the container and everything nested in it. A section's `containerScope` has three values, one of which (`repository`) ignores the container. `record list --container` and the `relation list` container option each test membership in their own way. A discovery section with an explicit scope and no container renders the whole repository (srs-rust#1732).

### Problem 5 — Following relations is built several times, and once in secret

The tree resource, `neighbours` and the renderer each follow relations with their own rules for depth, order and cycles. The renderer follows `contains` when a section sets a heading field, which no parameter names. RFC-057 tried to add one more traversal and was withdrawn on 2026-11-29 under the ruling "no hidden behaviour".

### Problem 6 — Order is stored two ways

Sections and View rows carry an `order` number. Outline entries carry no number: their position in the list is their order (RFC-043). Numbers must be unique, so a validation rule exists only to check them (RFC-041 [R7]).

---

## Proposed Changes

Terms used below.

- A **thing** is a Record, a Note, a Relation or a Container. An **instance** is a Record or a Note.
- An **adopter** is a construct that uses a capability defined here (a section, a tool, a resource).
- **Refused** means: the implementation reports an error and evaluates no part of the request.
- The **effective package set** is the set of package versions installed in a repository, against which a definition's id or name resolves (RFC-055).
- The **export closure** is the rule that decides which definitions a package bundle carries: those reached through pinned and lineage references (RFC-003).
- The **Text Projection** of an instance is the list of its searchable text segments (RFC-012).
- The **approved design** is "Containers and sections: one model", version 7, approved by the owner on 2026-11-29 and held in the srs-programme repository. "Part L1" and the like name its parts.
- The **rollout ledger** is the-greenman/srs#1060, which lists the units of work that bring revision 13 into force. Its **approved list of differences** is the closed list of ways rendered output may differ after the migration; the owner alone adds a line to it. The **comparison** is the rollout's tool that renders every corpus before and after and reports each difference.

### Change A — Refer: how one thing is named

**The four strengths stay as they are** (`rfc-decision-c8704763`): *pinned* (an id and a version: this thing, this version), *lineage* (a bare id: this thing, as the context holds it), *keyed* (a name in a stated set), *locator* (where to fetch bytes). No fifth strength is added.

**A1. A reference to an instance or a container is a lineage reference.** Its form is the bare UUID, or an Address where RFC-049 allows one. It resolves in the repository that holds the referring thing: an instance id against the repository's catalog (RFC-038 [R1]), a container id against the repository's set of containers. Where the reference is written as an Address with a `repositoryId` (RFC-049), it resolves in the repository the Address names; RFC-049 is unchanged.

Why lineage and not a new strength. Lineage means "this thing, whatever version the context installs". An instance or a container has an id and no version number. The context holds exactly one state of it, the current one, so "whatever version the context holds" is that state. The reference follows the thing through every edit, which is what every one of these sites already does. A pinned reference to an instance cannot be written, because there is no version to pin; a reader who needs an earlier statement refers to a different Record, the one the current Record supersedes.

Why it needs stating at all, when the ids "just work". Three behaviours follow from the strength and are undefined without it: what an export carries (the export closure follows pinned and lineage references and does not follow keyed ones); what a reader does when the target is missing (rule [R3]); and what may stand beside the id (a name next to a reference is a hint, and "hints never resolve").

**A2. The sites.** Each of these is a lineage reference. The right column names who defines the property; this RFC only declares its strength.

| Reference | Names | Defined by |
|---|---|---|
| A Relation's `sourceInstanceId` and `targetInstanceId` | an instance | core (unchanged) |
| An outline entry's `instanceId` | an instance | RFC-043 (unchanged) |
| A stored container entry's `parent` and `containerId` (`stored-container-entry.json`) | an instance; a container | RFC-051 (unchanged) |
| A walk step's `via.relationId` | a Relation | this RFC (Change D) |
| A container's `anchorInstanceId` | an instance | RFC-009; RFC 2 restates its one job |
| A container's `identityInstanceId` | an instance | RFC-013; RFC 2 decides whether it stays |
| A container's home (the container it is nested in) | a container | RFC 2 |
| A document part's container | a container | RFC 4 |
| A document part's Composition | a definition, resolved by RFC-055 to the highest installed version | RFC 4 |
| The manifest's `rootContainerId` | a container | RFC-052 (unchanged) |
| A navigation entry or an `open` entry that holds an id | an instance or a container | RFC 4 |

Two references in the same territory are not lineage, and stay as they are:

- A Record's `typeId` with `typeVersion` is **pinned** (instances pin their Type).
- A Relation's `relationType` is **keyed**: it is the `key` of an installed relation type definition, written exactly as that definition writes it (`contains`, or `com.semanticops.srs/explains`). A second spelling of a key does not resolve.

A container named inside a path by its `name` (RFC 2, RFC 4) is a **keyed** reference: the set it resolves in is the containers nested in the container named by the path so far.

**A3. The strength is written where a machine can read it.** Today a property's strength is stated in its schema description. From revision 13 each property listed in A2, and each reference property in the definitions of this RFC, carries the schema annotation `x-srs-reference` with two members: `strength` (`pinned`, `lineage`, `keyed` or `locator`) and `target` (`instance`, `relation`, `container`, or one of the definition kinds named in `package-manifest.json`, such as `type` or `field`). The Type reference (A4) has one form, so its annotation states one strength, lineage. A JSON Schema annotation does not change validation. Annotating the reference properties of the ten existing definition schemas is the open work of the-greenman/srs#873 and is not required by this RFC.

**A4. Naming a Type in a filter: one strength per reference.** A filter names a Type with a *Type reference*, which has one form: a UUID string, a **lineage** reference. It matches a Record whose `typeId` equals it, at any `typeVersion`. A Presentation shows the repository as it is now (`rfc-decision-67748880`), so a stored filter never pins a Type version: a pinned reference (an object with `typeId` and `typeVersion`) is not a Type reference and is refused in a filter. Where a reader needs to select records by the version they were written under (a migration, an audit), the record filter's test `typeVersions` (B2) does it, as a test on the record. A reference is therefore always a bare id, and every annotation states the one strength, lineage. The string `namespace/name` is not a Type reference and is never stored in a filter. It remains the display form (`rfc-decision-c8704763`).

Consequence: a stored filter survives the renaming of a Type and its move to another namespace. A stored filter can no longer be read by eye to see which Type it means; tools show the name beside the id as output. Every stored type name is rewritten to an id by the migration (Change H).

A Type that extends another Type (`ext:type-inheritance`) is a different Type. A Type reference matches only the Type it names. This is today's behaviour (`typeId` is compared for equality). A filter that should match a Type and the Types that extend it lists them.

**A5. A name typed by a person or an agent.** An adapter (a command-line flag, an MCP tool input) may accept `namespace/name` in a call where a lineage Type reference is expected. It must resolve the name against the effective package set to exactly one Type id before the filter is evaluated, and state the resolved id in its result. When the name resolves to no Type or to more than one, it must fail the call and name the Types found. The filter that is evaluated, stored or sent on holds the id.

### Change B — Filter: three filters, each one definition and one matcher

A **filter** is a JSON object. Each member is a **test**. A filter says which things match. It never says where to look (that is the scope, Change C).

**B1. The regular rules.** They hold for all three filters.

1. **A test whose name is plural takes a list of values and matches a thing that matches any one of them.** `types`, `typeVersions`, `tags`, `lifecycleStates`, `categories`, `anchorTypes`, `lists`. The one exception is `fields`, whose items are tests and must all hold (B2).
2. **A test whose name is singular takes one value.** `tier`, `text`, `direction`, `filed`, `placed`, `detached`. Each chooses between two values that exclude each other, or is one string, so there is nothing for a list to choose among.
3. **The tests of one filter are joined by "and".** A thing matches the filter when it passes every test present. A test that is absent tests nothing.
4. **The empty filter `{}` matches every thing in the scope.**
5. **Exclusion is always written with `not`.** `not` takes a list of filters of the same kind and matches a thing that matches **none** of them. A filter inside `not` is a whole filter and may itself hold `not`.
6. **An empty list is malformed.** `types: []`, `tags: []`, `fields: []` and `not: []` are refused. An empty list could be read as "match nothing" or "match everything"; neither is written by accident. A filter that matches nothing is written `{"not": [{}]}`.
7. **An unknown test is refused.** The set of tests is closed.

How `not` composes, exactly. A filter is the "and" of its positive tests and of "none of" the filters in its `not` list. So:

- "not superseded and not closed" is one test: `not` holding one filter whose `lifecycleStates` lists both states.
- "not of Type T, and not tagged x" is `not` holding two filters, one with `types`, one with `tags`. Each is excluded on its own.
- "not (of Type T and tagged x)" is `not` holding one filter with both tests. Only things that are both are excluded.
- "tagged a and also tagged b" cannot be written with one `tags` test, because a list means "any". It is written as `tags` holding `a`, and `not` holding a filter whose own `not` holds a filter with `tags` holding `b` (a double negation). With "and" and "none of", every combination of the tests can be written.

A worked example. "Records of Type T that are tagged `draft` or `review`, are not closed or superseded, and are filed nowhere" is written:

```json
{ "types": ["<id of T>"],
  "tags": ["draft", "review"],
  "filed": false,
  "not": [ { "lifecycleStates": ["closed", "superseded"] } ] }
```

**B2. The record filter.** It is evaluated against one instance.

| Test | Value | Matches an instance when |
|---|---|---|
| `types` | list of Type references (A4) | it is a Record and its Type matches one of them. A Note has no Type and never matches. |
| `typeVersions` | list of positive integers | it is a Record whose `typeVersion` equals one of them. A Note never matches. It tests the record, not the reference: `types` names which Type, `typeVersions` says which versions of it, and the two combine by "and" like any two tests (`types: [T]` with `typeVersions: [1]` matches a Record of T written at version 1). |
| `tags` | list of strings | its `tags` contain at least one of them. Tags are compared as RFC-012 compares them today (canonicalised through a declared Vocabulary, RFC-006). |
| `lifecycleStates` | list of state keys | it is a Record with a `lifecycleState` equal to one of them (case-sensitive). An instance with no state never matches. |
| `tier` | `0` or `2` | it is a Note (`0`) or a Record (`2`). There is no tier 1: it was removed (`rfc-decision-53635966`) and the numbers were kept. |
| `text` | one non-empty string | its Text Projection matches the string by RFC-012 [R2]–[R5] and [R8]–[R10], unchanged. This is today's `contentMatch`. |
| `fields` | list of field filters | every field filter in the list holds for it. A field filter is RFC-056's, unchanged: one `fieldId` and exactly one of `in` (the Field has a value equal to a listed value), `notIn` (it has a value and none equals a listed value), `range` (it has a value within the bounds, both included) or `missing` (`true`: it has no value). RFC-056 [R2]–[R8] give the details, including which test fits which datatype (a test that does not fit is a "misfit" and is refused). A field filter whose `fieldId` resolves to no installed Field holds for no instance. |
| `filed` | `true` or `false` | `true`: it is an entry of at least one container of the repository. `false`: it is an entry of none. The root container counts. The scope does not change this test. |
| `not` | list of record filters | it matches none of them. |

`fields` is a list in which every item must hold, as RFC-056 [R1] has it. Its items are tests, not values to choose among, so it is the stated exception to rule 1. One clause of RFC-056 [R1] is withdrawn: an empty `fieldFilters` list is valid there and changes nothing; an empty `fields` list is refused here, like every other empty list. The migration drops empty lists (Change H).

`text` must not appear inside `not`. RFC-012 [R3] lets an implementation return more than the required matches for a text test. Under `not` that would let it remove more than required, so the same filter would give different results in different implementations. A filter with `text` anywhere inside a `not` is refused. Consequence: "does not contain this text" cannot be asked. It cannot be asked today either.

**B3. The relation filter.** It is evaluated against one Relation, and, for `direction`, the instance the Relation is seen from.

| Test | Value | Matches a Relation when |
|---|---|---|
| `types` | list of relation type keys (keyed, A2) | its `relationType` equals one of them, compared as exact strings. |
| `categories` | list of category names, each one of the values of `category` in `relation-type.json` (`composition`, `refinement`, `dependency`, `sequence`, `derivation`, `evidence`, `governance`, `association`, `lifecycle`, `provenance`, `other`) | its `relationType` resolves to an installed relation type definition whose `category` is one of them. A Relation whose type does not resolve has no category and never matches. A value outside the list is malformed. |
| `direction` | `forward` or `inverse` | `forward`: the instance it is seen from is its source. `inverse`: that instance is its target. |
| `not` | list of relation filters | it matches none of them. |

With `direction` absent, a Relation is matched whichever end it is seen from. `forward` and `inverse` are the words of RFC-027; the engine's `out` and `in`, and RFC-027's `both`, go. A relation filter with `direction` is refused where no instance is given to see from (for example a list of all the Relations in a scope). A Relation whose two ends are the same instance is seen from it both as `forward` and as `inverse`.

**B4. The container filter.** It is evaluated against one Container.

| Test | Value | Matches a Container when |
|---|---|---|
| `anchorTypes` | list of Type references (A4) | it has an anchor, the anchor is a Record, and the Record's Type matches one of them. |
| `tags` | list of strings | its `tags` contain at least one of them, compared as the record filter compares tags. |
| `placed` | `true` or `false` | `true`: it is nested in a container that gives it a position. `false`: it is nested in a container that gives it none. A container nested in nothing matches neither. RFC 2 defines "position". |
| `detached` | `true` or `false` | `true`: it is nested in no container and is not the root container. `false`: it is nested in a container, or is the root. |
| `lists` | list of instance ids (lineage) | at least one of them is an entry of it. `lists` holds content ids, so it is allowed in a call and never in a filter stored in a definition (C4). |
| `not` | list of container filters | it matches none of them. |

This RFC fixes the names and the form of `placed` and `detached`. Their meaning rests on two terms that RFC 2 defines: "nested in" and "position". If RFC 2 changes those terms, the tests follow RFC 2.

**B5. One matcher.** A filter value gives the same result wherever it is evaluated: in a section, in `find`, in a tool. An adopter passes a filter to the one definition. It does not add tests, rename tests or change what a test means. An adopter may restrict which tests it accepts (a `follow` in RFC 3 takes exactly one relation type and one direction) and must refuse the others.

**B6. A value in a filter that names nothing.** `types`, `anchorTypes`, `lifecycleStates`, relation `types` and `lists` are matched by comparing stored values for equality, so matching never needs the named thing to exist. A value that names nothing (a Type id, or a Type version, that no installed Type has; a state key that no installed lifecycle defines; a relation type key with no installed definition; an instance id that names no instance) is still compared, and will normally equal nothing. The implementation reports a warning that names the value: at validation for a filter stored in a definition, and with the result for a filter given in a call. The warning matters most under `not`: a misspelt value there excludes nothing, so the result is wider than the author meant. (A `fieldId` that does not resolve is covered by RFC-056 [R6].)

**B7. What becomes of today's forms.**

| Today | Becomes |
|---|---|
| `DiscoveryQuery.typeId` | `types` with one lineage reference |
| `DiscoveryQuery.typeNamespace` + `typeName` | `types` with the lineage reference of the Type the name resolves to |
| `typeNamespace` alone, or `typeName` alone | `types` listing every installed Type in that namespace, or with that name; `{"not": [{}]}` when there is none. The migration report lists the section, because a Type added later is no longer matched. |
| `typeId` together with a type name | `types` with the id, when the name resolves to the same Type. Otherwise the query matches nothing today, and becomes `{"not": [{}]}`. |
| `SectionSource.typeFilter` (list of `namespace/name`) | `types` with one lineage reference per name |
| an empty list today (`tag: []`, `lifecycleStates: []`, `excludeLifecycleStates: []`, `fieldFilters: []`, `typeFilter: []`), each of which changes nothing today | the test is left out |
| the tree resource's `typeFilter` (one `namespace/name`) | the `where` of a walk (Change D), `types` with one reference |
| `record list` type namespace and name | `types` |
| `DiscoveryQuery.tag` with one value; `record list` and instance index `tag` | `tags` with that value |
| `DiscoveryQuery.tag` with several values (all must be present) | `tags` with the first, and one double negation per further tag (B1). This repository stores none. |
| `lifecycleState` (one value) | `lifecycleStates` with that value |
| `lifecycleStates` | `lifecycleStates`, unchanged |
| `excludeLifecycleStates` | `not` holding one filter whose `lifecycleStates` is that list |
| `tier` | `tier`, unchanged |
| `contentMatch` | `text` |
| `fieldFilters` | `fields` |
| `DiscoveryQuery.containerId` | not a filter test: the scope `tree` of that container (Change C) |
| `SectionSource.containerId`, `containerIds`, `containerScope` | not filter tests: a scope (Change C). RFC 3 and RFC 4 say which, section by section. |
| `relationsPresentation.include[].relationType` | relation filter `types` |
| `relationsPresentation.include[].directions: forward` or `inverse` | relation filter `direction` |
| `directions: both` | no `direction` test. RFC 3 decides whether a links entry is written once or twice. |
| `neighbours` `relationType`; `relation list` relation type; the tree resource's `relationType` | relation filter `types` with one key |
| `neighbours` `direction: out` / `in` | `direction: forward` / `inverse` |
| `relation list` source = X | scope `given` X, `direction: forward` |
| `relation list` target = Y | scope `given` Y, `direction: inverse` |
| `relation list` source and target together | removed. A caller lists the Relations seen from X and reads the other end. Consequence: "is there a Relation from X to Y" takes one call and a look through its result. |
| `relation list` container (both ends are members) | a scope of that container (C3). The caller writes `entries` or `tree`; the change note of the command says which word gives today's result. |
| `container list` by member instance | container filter `lists` |
| `container list` by anchor instance | not a filter test: the scope `given` over containers (C3) |
| `container list` by `containerType` | removed with `containerType` (RFC 2). `anchorTypes` is the test of what a container is. Consequence: a container with no anchor can be found by its tags, not by a kind. |

### Change C — Scope: where to look

A **scope** says which things are considered at all. A filter then says which of them match. They are separate values and are never mixed: no record filter test names a container to look in.

**C1. The four scopes, over instances.**

| Scope | Needs | The instances considered |
|---|---|---|
| `entries` | one container C | the instances named by C's own outline entries. This is RFC-034's `direct(C)`. |
| `tree` | one container C | the instances in `entries` of C, and in `entries` of every container nested in C, at any depth. This replaces RFC-034's `effective(C)`. |
| `repository` | nothing | every instance in the repository's catalog. |
| `given` | one instance | that instance. |

"In this container" has one meaning for each of the two words: `entries` is the container alone, `tree` is the container with everything nested in it.

**C2. "Nested in" is one edge, defined by RFC 2.** This RFC needs only this much of it: for a container D there is at most one container that D is nested in. RFC 2 defines that edge (a container's home) and guarantees it makes no loop. Today the edge is `childContainerIds`, declared by the parent (RFC-034); RFC 2 replaces it. The scope `tree` follows that one edge and no other: not anchors, not Relations. An implementation visits each container once while computing `tree`, so the computation ends even on data that validation would reject.

**C3. The same scopes over Relations and Containers.**

- Every stored Relation is in the scope `repository`, including one whose end names nothing. A Relation is in a scope `entries` or `tree` when both its ends are instances in that scope. A Relation is in the scope `given` X when X is one of its ends.
- A Container is in the scope `repository` always; in the scope `tree` of C when it is C or is nested in C at any depth; in the scope `given` X when its anchor is X. The scope `entries` is not defined over containers and is refused.

**C4. How a scope is written.** A scope is written as the member `scope`, holding one of the four words. Its argument is written in a member beside it: `containerId` for `entries` and `tree`, `instanceId` for `given`. Both are lineage references (A1). `repository` takes neither. So a call for everything in a container and the containers nested in it holds `"scope": "tree"` and `"containerId": "<id>"`. A member that the word does not take (an `instanceId` with `tree`, either with `repository`) is refused. So is a `containerId` or `instanceId` with no `scope` member: it would otherwise be read as the repository, which is the defect of srs-rust#1732 again. The filter is carried in a member the adopter names (`where` in a section, RFC 3).

- In a call (a tool input, a command) the argument is in the call. A call that gives a filter and no scope uses `repository`: the whole repository is where nothing has been narrowed, as an absent test narrows nothing.
- In a stored definition the scope word is always written; none is assumed. The argument is **not** stored in the definition, because a definition names no content (RFC-050, which RFC 3 absorbs). The construct that uses the definition supplies it: for a section, the container of the document part being rendered (RFC 3, RFC 4).

**C5. A scope with its argument missing, or naming nothing, is an error.** It is never widened to the repository, and never narrowed to "whatever container the caller happened to pass". A `containerId` that names no container, or an `instanceId` that names no instance, is refused. This closes srs-rust#1732.

**C6. What becomes of today's scope forms.**

| Today | Becomes |
|---|---|
| `containerScope: explicit` | `entries` |
| `containerScope: subtree` | `tree` |
| `containerScope: repository` | `repository` |
| `DiscoveryQuery.containerId`; `find` `containerId` | `tree` of that container (today it is `effective(C)`) |
| RFC-034 `direct(C)`, `effective(C)` | `entries` of C, `tree` of C |

Three cases have no row because the section model decides them: a section with no `containerScope` written (today that reads as `explicit`), `subtree` with no container (today a fallback with a diagnostic), and a section naming several containers in `containerIds` (a scope takes one). RFC 3 and RFC 4 say which word each migrated section gets and where its container id goes. Where the approved design gives a section a different word from this table, the difference is on the approved list (Change H).

### Change D — Walk: from things to connected things

A **walk** starts from a list of instances and follows Relations to other instances, level by level. It is the one definition of following relations.

**D1. What a walk is given.**

| Input | Value | Meaning |
|---|---|---|
| `from` | an ordered list of instances | where it starts. The adopter supplies it. |
| `relations` | a relation filter (B3) | which Relations it follows. The filter's `direction` test says which way; with no `direction` test it follows a Relation from either end. |
| `depth` | an integer of 0 or more, or `"all"` | how many Relations away from a starting instance it goes. `0` returns the starting instances alone. |
| `order` | an order (Change E) | the order of the instances reached from one instance. |
| `where` | a record filter (B2), optional | which reached instances are kept. The depth-0 steps are not tested. An instance of `from` that is reached again at depth 1 or more is tested like any other. |
| `removed` | `promote` or `drop`; required when `where` is present, and only then | what happens beneath an instance that `where` removes. |

`relations`, `depth` and `order` are required. None has a default, because each decides the shape of the result. `from` is supplied by the adopter at each use and is never stored in a definition. An empty `from` returns an empty tree and a count of 0. An instance listed twice in `from` gets two depth-0 steps.

A walk is not bounded by a scope. It follows matching Relations wherever they lead inside the repository, so a section that selects from one container can show, beneath a record, a record that is in no container. An adopter that wants a bound writes it in `where`. A walk does not leave the repository: a Relation whose other end names no instance in the repository (a dangling id, or an Address in another repository) gives no step, and a dangling id is reported under [R3].

**D2. What a walk does.** For each starting instance, in the order given, it makes a **step** at depth 0. A step is one place in the result: one instance, reached one way. When `depth` is 0, a depth-0 step from which a Relation would be taken (step 1 below) is marked `stop: "depth"`.

From a step at depth *d* for instance X, when *d* is less than `depth`, the walk works out the list of steps beneath it:

1. Take every Relation that has X as an end and matches `relations` as seen from X, except the Relation by which the walk arrived at X. Each one reaches the instance at its other end. (A Relation from X to X reaches X, once for each direction the filter allows.)
2. Put the instances reached in order: by `order`; two entries that reach the same instance are ordered by relation type key (by code point), then `forward` before `inverse`, then Relation id. `sequence` is computed over all the instances reached from X, before `where` is applied.
3. Take each entry in that order and apply the checks of D3 to D5, in that order. Each entry becomes one step, or no step, or is replaced by the entries beneath it.

**D3. First check: the open path.** If the instance reached is already on the path from the starting instance down to X (X included, removed instances included), it is "already open above", and the walk does not continue from it. If it passes `where`, or `where` is absent, or it is the starting instance, the walk makes a step for it marked `stop: "open-path"`, with no steps beneath. Otherwise it gets no step and is counted as removed. So a loop is shown once and ended with a step that says why.

An instance reached twice on two different branches is not on its own path, so it is walked in both places. The walk has one rule for loops and no rule for repeats (Open Question 4).

**D4. Second check: `where`.** If the instance does not pass `where`, it gets no step and is counted as removed. With `removed: drop`, nothing more happens. With `removed: promote`, and when its depth is less than `depth`, the walk works out the list beneath it by D2, as if it had a step, and puts that list in its place: the promoted steps stand where the removed instance would have stood, in their own order among themselves. Each promoted step keeps its true depth (depth counts Relations followed, not levels shown) and lists in `promotedFrom` the removed instances between it and the kept step it now sits beneath, the one nearest that kept step first. Its `via` is still the Relation that reached it; the other end of that Relation is the last instance in `promotedFrom`.

**D5. Third check: the depth limit.** The instance gets a step. If the step's depth is less than `depth`, the walk continues from it by D2. If its depth equals `depth` and at least one Relation would be taken from it by D2 step 1, the step is marked `stop: "depth"`; `where` is not consulted for this mark, and a Relation that leads to an instance already open above counts. No step is made past the limit. A step holds at most one mark: `open-path` is decided first, so a step marked `open-path` is never also marked `depth`.

One case ends without a mark: an instance removed by `where` at the depth limit. There is no step to mark. The count of removed instances reports it.

**D6. What a walk returns.** A tree of steps and one number.

- The tree: the list of depth-0 steps in `from` order, each with its list of steps beneath. Every step holds `instanceId`, `depth`, and `steps` (a list, possibly empty). A step below depth 0 also holds `via`: the Relation's `relationId`, `relationType` and `direction` (`forward` when the instance walked from is the Relation's source). A step may hold `stop` (`open-path` or `depth`) and `promotedFrom`.
- The number, `removedCount`: how many times an instance was reached and given no step because of `where`. It counts occurrences, not distinct instances.

The tree is the walk's report of paths through a graph. The same instance may appear in it many times. An adopter that needs the set of instances reached takes the distinct `instanceId`s of the tree.

A worked example. Relations of type `depends-on`: A→B, B→C, C→A, A→D. B is a Note; A, C and D are Records. Walk from A, `relations` holding `types: [depends-on]` and `direction: forward`, `depth: "all"`, `order` by `sequence` (which here gives B before D), `where` holding `tier: 2`, `removed: promote`. The result:

```
A            depth 0
  C          depth 2, via B→C forward, promotedFrom [B]
    A        depth 3, via C→A forward, stop: open-path
  D          depth 1, via A→D forward
removedCount: 1
```

B is reached and removed, so C takes B's place before D. From C the walk reaches A, which is open above and is the starting instance, so it gets a step marked `open-path`.

**D7. A walk is a read.** It changes nothing, and its result is not membership. No construct may define the entries of a container, or the starting items of a section, as the result of a walk. This keeps `rfc-decision-4f1e12e5`: the `relation-query` section source stays removed, and its return trigger ("a composition need neither live variant expresses") is unchanged. A section's `follow` (RFC 3) uses a walk to show what is connected to records the section already selected; it does not select them.

**D8. Who uses it, and what each passes in.**

| Adopter | `from` | `relations` | `depth`, `order`, `where` |
|---|---|---|---|
| A section's `follow` (RFC 3) | each record the section renders, one walk each | exactly one relation type and one direction, as the author wrote | the author's `depth`, `order`, `where`, `removed`. All required by RFC 3. |
| The tree resource (RFC 4) | the instances the caller names, or the top-level entries of a container | the caller's filter. Today's unstated default, `contains` forward, is passed explicitly. | `depth` from `maxDepth`; `order: sequence`; `where` from the caller's Type filter, with `removed` as the caller states |
| `neighbours` | the one instance named | the caller's relation filter | `depth: 1`; `order: sequence`. It returns the depth-1 steps, paged. |
| The neighbourhood view (RFC 3, RFC 4) | the one given record (scope `given`) | one walk per relation group the view declares | `depth` as declared, usually 1 |
| Export of a slice (`ext:slices`, RFC-026) | none today | none today | A slice is the scope `tree` of its container, with the Relations in that scope (C3). It passes no walk. If an export ever follows Relations to decide what it carries, it uses this walk with `depth: "all"` and takes the distinct instances. |

Export of a package (RFC-003) follows references between definitions by their strength, not Relations between instances. It is not this walk and is unchanged.

### Change E — Order: the orders a set can take

An **order** puts a set of instances or containers into one sequence. It is an object with `by` (required, no default), `direction` (`asc` or `desc`; `asc` when absent), and `fieldId` when `by` is `field`.

**E1. The five orders.**

| `by` | Applies to | The order |
|---|---|---|
| `outline` | instances, with one container that the adopter names | the order of that container's entries (RFC-043). Instances in the set that are not entries of that container come after all that are, in the order `sequence` gives the whole set (E3). With the scope `tree`, the entries of nested containers are such instances. |
| `field` | instances | by the value of the Field `fieldId` (a lineage reference, RFC-053), compared as text. An instance with no value for the Field comes first; a Note has no Field values, so it comes first. |
| `sequence` | instances | the `precedes` order, defined in E3. |
| `type` | instances | Notes first; then Records by their Type's `namespace`, then its `name`, compared as text; within one Type, by label. The namespace and name are those of the installed Type at its highest installed version. A Record whose Type is not installed sorts with both empty, so after the Notes and before the rest. |
| `title` | containers | by the container's `title`, compared as text. A container with no title comes first (RFC 2 settles whether a container can lack one). |

**E2. Comparing, and breaking ties.**

- *Compared as text*: both strings are put in Unicode NFC and compared code point by code point. No locale is used. The text of a Field value is the string itself; for an integer, number or boolean, its JSON text; any other value counts as no value. So numbers sort as text (`10` before `9`); see Open Question 6.
- *Label*: an adopter that offers the order `type` must state what a Record's label is. A section passes the record's heading (RFC 3). A Record with no label comes first within its Type.
- *Ties*: among things equal under `by`, those that are entries of the container the adopter names come first, in its entry order; the rest follow, by `createdAt`, earliest first, a thing with no `createdAt` first, then by id (`instanceId` or `containerId`) as text. Where the adopter names no container, all are "the rest". The id is unique, so every order is total and the same input always gives the same sequence.
- *`direction: desc`* is the exact reverse of the `asc` sequence, ties included.
- An order asked of a set it does not apply to (`title` for instances, `outline` with no container named) is refused.

**E3. `sequence`.** This is Rule [N+12] of `ext:views-l2` with the tie-break of RFC-013, stated here once and unchanged. Take the `precedes` Relations whose two ends are both in the set; a pair asserted twice counts once. The source of a `precedes` Relation precedes its target. An instance is *ready* when every instance that precedes it has been emitted. Repeat: if the instance just emitted made any instances ready, emit the first of those by the tie-break; otherwise emit the first of all ready instances by the tie-break. The tie-break is `createdAt`, earliest first, an instance with no `createdAt` first of all, then `instanceId` as text. When instances remain and none is ready, they are in a loop of `precedes`, or follow one: emit them by the tie-break and report a diagnostic. The effect is that a chain stays together, and an instance outside every chain takes its place among the other unchained ones.

**The set `sequence` is computed over is the set before any filter.** Where a filter is applied to a scope, `sequence` is computed over every instance the scope gives, and the filter then removes instances without changing the order of the rest. So two records keep their order when a record between them in a chain is filtered out. RFC-008 states this for container sections today ("computed over the full container, then projected"). The other four orders compare two things at a time, so for them the set makes no difference.

**E3a. What becomes of today's `ordering`.**

| Today (`DocumentSection.ordering`) | Becomes |
|---|---|
| `source: arranged` | `by: outline` |
| absent, or `source: rule`, with no `fieldId` | `by: sequence` |
| `fieldId` | `by: field` with that `fieldId` |
| `direction` | `direction`, unchanged |

RFC 3 applies this section by section.

**E4. Order by position replaces stored order numbers.** Where the members of a list are stored together in one array, the array's order is their order, and no member carries an `order` number. In revision 13 this applies to:

- **Sections of a Composition.** `DocumentSection.order` is removed. RFC 3 owns the section; it applies this rule.
- **Rows of a View.** `order` is removed from `FieldView` and `RecordPropertyView`. The rows of `fieldViews` render in array order. RFC-041 [R7], which required unique numbers and ascending render, is replaced by rule [R30].

What this forbids: two rows can no longer claim one position, so the uniqueness check goes. What it costs: inserting a row is an edit to the array, and a merge of two edits to one array is a merge of array positions.

Three stored `order` numbers are **not** changed now. Each is a later adopter and is named so that it is not forgotten: a Protocol stage's `order` (`protocol.json`); a Type's field assignment `order` (`type.json`, and its copy in `package-bundle.json`); and `order` in rendered output (`document-view-output.json`, which RFC 4 replaces). A Protocol's stages are already stored in one array, so the change there is to drop the number and read the position; it waits because Protocols are outside the four RFCs and no migration for them is planned in revision 13.

### Change F — The same form at every level

A capability defined in this RFC has this form wherever it appears. A construct that needs to name a thing, filter, say where to look, follow relations or order a set refers to the definition here. It does not restate the definition, define a test, scope, or order of its own for the same purpose, or accept a second written form. A construct may accept less (fewer tests, fewer scopes) and must refuse what it does not accept.

Adopters in revision 13 (the sibling RFCs and the engine apply these):

| Adopter | Uses | Replaces |
|---|---|---|
| A section's `select` (RFC 3) | scope, record filter | `SectionSource` (`container-subset`, `discovery-query`), `typeFilter`, `containerScope`, `containerIds` |
| A section's `order` and its nest sources (RFC 3) | order, walk, record filter | `ordering`, the hidden recursion over `contains` |
| A section's links (RFC 3) | relation filter | `relationsPresentation.include` |
| A document part, navigation, `open` (RFC 4) | refer | container ids written inside Compositions |
| `find` | scope, record filter | `DiscoveryQuery` as its input |
| `record list` | scope, record filter | type namespace and name, container, one tag |
| `relation list`, `neighbours` | scope, relation filter, walk | their own filters |
| `container list` (RFC 2) | scope, container filter | its own filter |
| The tree resource (RFC 4) | walk | its own traversal and its three query parameters |
| Export of a slice | scope `tree` | `effective(C)` |
| The MCP tools `find`, `neighbours`, and the tree and context resources | all of the above, through the same inputs | their own input shapes |

Later adopters, not changed by revision 13: **Blueprints** (`RelationSpec` names a relation type and two Types in its own shape; it should use the keyed relation type and the Type reference of A4); **Protocols** (stage `order`, E4; `targetType` is already a lineage reference); **Type field assignments** (`order`, E4). Each keeps its form until an RFC of its own, and that RFC must adopt the definition here.

### Change G — Travel: how each definition appears in a bundle and an archive

`rfc-decision-8948e43f`: what a repository can hold, a travelling form can carry.

| Definition | Where it is held | In a package bundle | In an archive (`.srs`, `.srsj`) or a slice |
|---|---|---|---|
| A filter, a scope word, an order, the inputs of a walk | inside a definition that uses it (a Composition, in revision 13) | carried inside that definition, unchanged. They are plain JSON members of the definition. | carried with the installed package, as the definition is today |
| A Type reference in a filter; a `fieldId` in `fields` or in an order | as above | a reference site: lineage. The export closure follows it, so a bundle in `mode: "bundled"` carries the Type or Field it reaches (RFC-003). | as above |
| A relation type key in a relation filter | as above | keyed: a string, not followed by the closure, as every keyed site today. If the receiving repository has no such relation type, the filter normally matches nothing and reports a warning (B6). | as above |
| A scope's argument (a container id, an instance id) | never in a definition (C4) | never present. A bundle therefore holds no reference to an instance or a container. | held by the construct that pairs a definition with content (a document part in the manifest, RFC 4), and carried with the manifest |
| A lineage reference to an instance or a container (A2) | in a Relation, a container, the manifest | never present | carried verbatim. Ids are not rewritten. In a slice, a Relation with one end outside the slice is cut and recorded (RFC-026 [R6] and [R7], unchanged); a container reference that leaves the slice follows RFC 2. |
| The result of a filter, a scope or a walk | not held: it is computed on each read | does not travel | does not travel |

No local-boundary exception is claimed. Nothing defined here exists only in place.

### Change H — Migration notes for the one 12 → 13 migration

The four RFCs share one migration, one registry entry, and one report. It asks no question. This RFC contributes these rewrites:

1. **Every stored query.** Each `DiscoveryQuery` and each `typeFilter` stored in a Composition becomes a record filter by the table in B7. An empty list is dropped. Counts for this repository are in the table below. Across the four corpora measured for the approved design there are 62 type filters and 164 sections that name a container. This RFC has no other counts for other corpora: each corpus gets its own migration report in the rollout (ledger unit 6), and that report is where its numbers appear.
2. **Every stored type name becomes an id.** The migration resolves each name against the effective package set of the repository or package being migrated. A package is migrated with its declared dependencies installed, so that a name from a dependency resolves. Two assumptions make this keep the selection, and the migration reports where either fails. First, today's test compares the `typeNamespace` and `typeName` hints stored on each Record, so the rewrite assumes each Record's hints equal the namespace and name of its installed Type; a Record whose hints differ, or whose Type is not installed, is listed. Second, it assumes a Type has the same name at every installed version; a Type that does not is listed, because an id matches its Records at every version. A name that resolves to no Type is written as the filter that matches nothing (`{"not": [{}]}`) and listed.
3. **Every stored container scope** (`containerId`, `containerIds`, `containerScope`) becomes a scope word. The container id leaves the Composition; RFC 3 and RFC 4 say where it goes.
4. **Every stored section and View row `order`.** The array is sorted by `order`, ascending, and the number is removed. In this repository: 87 sections and 72 rows in 17 Views.
5. **Stored Relations are not rewritten.** `relationType` is already the definition's key.
6. **The discovery conformance fixture.** The scenarios in `conformance/discovery/scenarios.json` (RFC-012 [R11], [R12]) hold a `DiscoveryQuery` each. They are rewritten by the same tables, and scenarios are added for `not`, for lists that match any, and for the scopes.

What is rewritten in this repository, by directory:

| Directory | Compositions | Sections | Discovery queries | Type filters | Views | View rows |
|---|---|---|---|---|---|---|
| `srs/package` | 6 | 22 | 4 | 9 | 9 | 40 |
| `packages` | 32 | 56 | 56 | 0 | 8 | 32 |
| `conformance` | 9 | 9 | 0 | 1 | 0 | 0 |
| Total | 47 | 87 | 60 | 10 | 17 | 72 |

All 60 discovery queries name a Type by `typeNamespace` and `typeName`. 8 carry `excludeLifecycleStates`. None carries `tag`, `typeId`, `lifecycleState`, `contentMatch` or `fieldFilters`. No Record, Note, Relation or Container file is rewritten because of this RFC.

A migrated definition keeps its `id` and `version`. The rewrite changes how the definition is written and not what it selects; earlier revision migrations did the same. A first-party package publishes its next version in the new form (the rollout's package step).

**No rendered document changes because of the rewrites above.** "Rendered output" here means a document rendered from a Composition. Rewrites 1, 2 and 4 keep the set selected and its order. Rewrite 3 does so wherever the table of C6 applies; where a sibling RFC gives a section a different scope word, the difference is one of the lines quoted below. The comparison checks this on every corpus. A difference it finds that is not on the approved list is a question for the owner, not a licence to change a definition here.

Three lines of the approved list (it has 16) concern capabilities defined here. They arise when the sibling RFCs apply the scope, and are quoted so that the reader of this RFC knows them:

- Line 2: "A discovery section with no scope renders the repository, even when a container is passed." Today the caller's container narrowed it. The approved design counts 24 such sections in the four corpora measured.
- Line 3: "A discovery section with explicit scope and no container is an error." This is [R18]. Today it renders the whole repository (srs-rust#1732).
- Line 11: "A container's scope follows `home`. It grows wherever a home is set and was not declared before, for export, for `find --container` and for membership tests." This is `tree` over the nesting edge of RFC 2 ([R19]).

One risk is known and not yet measured. `sequence` is computed before a filter (E3). RFC-008 says so for container sections. The revision-12 text does not say it for discovery sections. If the comparison shows that the engine orders a discovery section after filtering, some sections could change order, and that is a new line for the owner to approve or a reason to revise E3.

The outputs of tools are not rendered documents, and some do change. They are listed next.

**Inputs that change. Each is a breaking change for callers, at revision 13.**

| Input | Today | From revision 13 |
|---|---|---|
| `find` (command and MCP tool) | `typeId`, `typeNamespace`, `typeName`, `containerId`, `tag` (all must be present), `lifecycleState`, `lifecycleStates`, `excludeLifecycleStates`, `tier`, `contentMatch`, `fieldFilters` | a scope and a record filter. A caller that sent several `tag` values and expected "all" now gets "any". `excludeLifecycleStates` is written with `not`. Paging, ranking, projection and facets are not part of the filter and stay as they are. |
| `record list` | type namespace and name, container, one tag | a scope and a record filter |
| `relation list` | source, target, relation type, container | a scope and a relation filter. Source and target together are no longer one call. |
| `neighbours` (MCP tool) | `relationType` (one), `direction` (`out`/`in`) | a relation filter; `forward`/`inverse`. Its rows come in `sequence` order of the neighbours. |
| The tree resource | `maxDepth`, `relationType`, `typeFilter` (a `namespace/name` string) | the inputs of a walk. A branch reached twice is walked twice; today it is expanded once and marked. |
| `container list` | container type, member, anchor | a scope and a container filter |
| A stored Composition or View written by hand or by another tool | today's schemas | must be in the new form to validate at revision 13 |

### What this RFC does not do

- It does not define containers, a container's home, names or positions (RFC 2); sections, `select`, `nest`, `present` or `follow` (RFC 3); documents, document parts, navigation, `open` or the tree resource's new shape (RFC 4). Where it needs one of them it states the capability and names the sibling.
- It does not change the reference taxonomy, add a strength, or change any reference between definitions.
- It does not change RFC-056 field filters, RFC-012 text matching, or the Text Projection.
- It does not bring back a section whose members are chosen by following relations.
- It does not rename relation type keys (Open Question 3), or free the `sequence` order from the one key `precedes`.
- It does not declare a strength for `sourceRefs` (a Record's references to source documents). That belongs with attribution, and no sibling touches it.
- It does not change Protocol stage order, Type field assignment order, or Blueprints.
- It takes effect only at the flip to revision 13, together with RFCs 2, 3 and 4. Until then its status is Draft, no schema in `docs/schema/2.0/` changes, and no spec record is written.

---

## Conformance Rules

All rules take effect at `dataModelRevision` 13.

**Refer**

> **[R1]** Each property listed in Change A2, and each reference property of the definitions in this RFC, MUST carry the schema annotation `x-srs-reference` with `strength` (one of `pinned`, `lineage`, `keyed`, `locator`) and `target`. Each reference value MUST have exactly one strength: a property that accepts two forms MUST annotate each form, and a value MUST NOT satisfy both.
>
> **[R2]** Each of the following properties MUST hold a lineage reference, written as the bare UUID or, where RFC-049 allows, as an Address. A bare UUID is resolved in the repository that holds the referring thing; an Address is resolved in the repository it names. The properties are: a Relation's `sourceInstanceId` and `targetInstanceId`; an outline entry's `instanceId`; a stored container entry's `parent` and `containerId`; a container's `anchorInstanceId` and `identityInstanceId`; a container's home; a document part's container; the manifest's `rootContainerId`; and a navigation or `open` entry that holds an id.
>
> **[R3]** A lineage reference resolves to exactly one thing or to none. When it resolves to none, the implementation MUST report a diagnostic naming the property and the id, and MUST NOT resolve it by any other means (a name beside it, a position, the first thing found). Whether the diagnostic is an error or a warning is set by the rule of the property. Two things with one id in one repository are an identity conflict and MUST be reported as an error.
>
> **[R4]** A Type reference in a filter MUST be a UUID string (lineage: matches a Record whose `typeId` equals it, at any version). A filter MUST NOT hold a Type in any other form: not an object with `typeId` and `typeVersion` (a pinned reference), and not the string `namespace/name`. A stored filter MUST NOT pin a Type version (`rfc-decision-67748880`).
>
> **[R5]** An adapter MAY accept `namespace/name` as input where a lineage Type reference is expected. It MUST resolve the name against the effective package set to exactly one Type id before evaluation, and MUST state the resolved id in its result. When the name resolves to no Type or to more than one, it MUST fail the call and name the Types found.
>
> **[R6]** A relation type MUST be named by the `key` of its relation type definition, compared as an exact string; no other spelling resolves. A container named in a path by its `name` is a keyed reference and MUST resolve only among the containers nested in the container that the path so far names.

**Filter**

> **[R7]** There are three filters: the record filter with the tests `types`, `typeVersions`, `tags`, `lifecycleStates`, `tier`, `text`, `fields`, `filed`, `not`; the relation filter with the tests `types`, `categories`, `direction`, `not`; and the container filter with the tests `anchorTypes`, `tags`, `placed`, `detached`, `lists`, `not`. A filter holding any other member MUST be refused.
>
> **[R8]** Each of the tests `types`, `typeVersions`, `tags`, `lifecycleStates`, `categories`, `anchorTypes` and `lists` MUST take a list and MUST match a thing that matches at least one value in the list. `fields` MUST take a list of field filters and MUST match only when every one holds. A thing MUST be treated as matching a filter if and only if it passes every test present in the filter. The empty filter `{}` MUST match every thing in the scope.
>
> **[R9]** `not` MUST take a list of filters of the same kind as the filter that holds it, and MUST match a thing if and only if the thing matches none of them. A filter inside `not` MAY hold `not`. Exclusion MUST NOT be written in any other way in these three filters.
>
> **[R10]** An implementation MUST refuse a malformed filter, with an error and without evaluating any part of the request. A filter is malformed if any of these holds: a list-valued test, or `not`, has an empty list; `text` is an empty string; `text` appears in a filter that is inside a `not` at any depth; a value has the wrong JSON type for its test, or is outside the closed list of values of `tier`, `direction` or `categories`; or a field filter in `fields` is malformed or misfits under RFC-056 [R7] or [R8].
>
> **[R11]** The record filter's tests MUST match as follows. `types`: the instance is a Record whose Type matches one of the references under [R4]; a Note never matches. `typeVersions`: the instance is a Record whose `typeVersion` equals one of the listed positive integers; a Note never matches. `tags`: the instance's tags contain at least one listed value, compared as RFC-012 compares tags. `lifecycleStates`: the instance is a Record whose `lifecycleState` equals one listed value exactly; an instance with no state never matches. `tier`: `0` matches a Note, `2` matches a Record. `text`: the instance satisfies the recall floor of RFC-012 [R2] for the string, and RFC-012 [R3]–[R5] and [R8]–[R10] apply. `fields`: every field filter in the list holds under RFC-056 [R2]–[R6]. `filed`: `true` matches an instance that is an entry of at least one container of the repository, the root included; `false` matches an instance that is an entry of none; the scope does not alter this test.
>
> **[R12]** The relation filter's tests MUST match as follows. `types`: the Relation's `relationType` equals one listed key under [R6]. `categories`: the Relation's `relationType` resolves to an installed relation type definition whose `category` equals one listed value; a Relation whose type does not resolve never matches. `direction`: `forward` matches when the instance the Relation is seen from is its source, `inverse` when that instance is its target. With `direction` absent, the Relation matches from either end. A Relation whose two ends are one instance is seen from it as `forward` and as `inverse`. A relation filter holding `direction` MUST be refused where no instance is given to see the Relation from.
>
> **[R13]** The container filter's tests MUST match as follows. `anchorTypes`: the container's anchor is a Record whose Type matches one of the references under [R4]; a container with no anchor never matches. `tags`: the container's tags contain at least one listed value, compared as the record filter compares tags. `placed`: `true` matches a container that is nested in a container and has a position in it; `false` matches a container that is nested in a container and has none; a container nested in no container matches neither. `detached`: `true` matches a container that is nested in no container and is not the root container; `false` matches every other container. `lists`: at least one listed instance id is an entry of the container.
>
> **[R14]** The tests `types`, `anchorTypes`, `lifecycleStates`, relation `types` and `lists` MUST be matched by equality of stored values, whether or not the value names an existing thing. When a value names nothing (a Type id or Type version that no installed Type has, a state key that no installed lifecycle defines, a relation type key with no installed definition, an instance id that names no instance), the implementation MUST still evaluate the filter and MUST report a warning naming the value.
>
> **[R15]** Within one implementation, equal filter values evaluated over equal scopes of one repository MUST give equal results, whichever construct or interface evaluates them. Across implementations the results MUST be equal except for the additional `text` matches that RFC-012 [R3] permits. A construct that filters records, relations or containers MUST use these filters and MUST NOT define a test of its own. A construct MAY accept a subset of the tests and MUST refuse a filter holding a test it does not accept.

**Scope**

> **[R16]** There are four scopes. `entries` of a container C is the instances named by C's own outline entries. `tree` of C is the instances in `entries` of C and of every container nested in C at any depth. `repository` is every instance in the repository's catalog. `given` is the one instance named. Every stored Relation is in the scope `repository`. A Relation is in a scope `entries` or `tree` if and only if both its ends are in that scope, and in the scope `given` X if and only if X is one of its ends. A Container is in the scope `repository` always, in `tree` of C if and only if it is C or is nested in C at any depth, and in `given` X if and only if its anchor is X; `entries` over containers MUST be refused.
>
> **[R17]** A scope MUST be written as the member `scope` holding one of the four words, with `containerId` beside it for `entries` and `tree`, `instanceId` beside it for `given`, and neither for `repository`; a member the word does not take MUST be refused, and so MUST a `containerId` or `instanceId` with no `scope` member. A scope MUST NOT be written inside a filter. A stored definition that holds a scope MUST write the scope word and MUST NOT store `containerId` or `instanceId`; the construct that uses the definition supplies it. A filter stored in a definition MUST NOT hold `lists`, and a definition MUST NOT store a walk's `from`. A call that gives no scope MUST be evaluated over `repository`.
>
> **[R18]** A scope `entries`, `tree` or `given` evaluated without its container or instance, or with a `containerId` or `instanceId` that names nothing, MUST be refused. It MUST NOT be evaluated over the repository or over any other container.
>
> **[R19]** The scope `tree` MUST follow only the nesting edge between containers that the container model defines (RFC 2), and MUST NOT use an anchor or a Relation to find a nested container. An implementation MUST visit each container at most once when it computes `tree`.

**Walk**

> **[R20]** A walk MUST be given `from` (an ordered list of instances), `relations` (a relation filter), `depth` (an integer of 0 or more, or `"all"`) and `order` (an order). It MAY be given `where` (a record filter); `removed` (`promote` or `drop`) MUST be given if and only if `where` is given. A walk missing a required input MUST be refused; no input has a default.
>
> **[R21]** A walk MUST make one step at depth 0 for each instance in `from`, in the order given, and MUST NOT test those steps by `where`. An empty `from` MUST return an empty tree. When `depth` is 0, a depth-0 step from which this rule would take at least one Relation MUST be marked `stop: "depth"`. From a step at depth *d* less than `depth`, for instance X, it MUST take each Relation that has X as an end and matches `relations` as seen from X, except the Relation by which it arrived at X; each reaches the instance at the Relation's other end. A Relation whose other end names no instance in the repository MUST give no step. It MUST order what is reached by `order` (with `sequence` computed over all instances reached from X, before `where`); entries reaching the same instance MUST be ordered by relation type key by code point, then `forward` before `inverse`, then Relation id. It MUST then apply [R22], [R23] and [R24] to each entry, in that order.
>
> **[R22]** When the instance reached is already on the path from the depth-0 step down to X, counting X and counting instances removed by `where`, the walk MUST NOT continue from it. If it passes `where`, or `where` is absent, or it is the instance of the depth-0 step, the walk MUST make a step for it marked `stop: "open-path"` with no steps beneath; otherwise it MUST make no step and count it as removed. A walk MUST NOT stop, mark or omit a step for any other kind of repetition.
>
> **[R23]** Otherwise, when the instance reached does not pass `where`, the walk MUST make no step for it and count it as removed. With `removed: drop` the walk MUST NOT continue from it. With `removed: promote`, when its depth is less than `depth`, the walk MUST work out the entries beneath it as [R21] does for a step and put them in its place, in their own order. Each step so placed MUST keep its own depth and MUST list in `promotedFrom` the removed instances between it and the kept step it sits beneath, nearest that kept step first. An instance of `from` reached at depth 1 or more MUST be tested by `where` like any other.
>
> **[R24]** Otherwise the walk MUST make a step. A walk MUST NOT make a step at a depth greater than `depth`. A step made by this rule at depth equal to `depth`, from which [R21] would take at least one Relation, MUST be marked `stop: "depth"`. A step MUST NOT hold more than one `stop` value.
>
> **[R25]** A walk MUST return a tree of steps and the number `removedCount`. Every step MUST hold `instanceId`, `depth` and `steps`. Every step below depth 0 MUST hold `via` with `relationId`, `relationType` and `direction`, where `direction` is `forward` when the instance walked from is the Relation's source. `removedCount` MUST count each time an instance was reached and given no step because of `where`. The same inputs over the same repository MUST return the same tree and the same number.
>
> **[R26]** A walk MUST NOT change the repository. The entries of a container and the starting items of a section MUST NOT be defined as the result of a walk.

**Order**

> **[R27]** An order MUST state `by` as one of `outline`, `field`, `sequence`, `type`, `title`; `by` has no default. `fieldId` MUST be present if and only if `by` is `field`. `direction` is `asc` or `desc`, and `asc` when absent. An order asked of a set it does not apply to (Change E1) MUST be refused.
>
> **[R28]** `outline` MUST order instances by the entry order of the container the adopter names, with instances that are not its entries after all that are, in the order [R29] gives the whole set. `field` MUST order instances by the text of the named Field's value, an instance with no value first. `type` MUST order Notes first, then Records by Type `namespace`, then Type `name`, then label. `title` MUST order containers by `title`, a container with no title first. Text MUST be compared in Unicode NFC, code point by code point. Among things equal under `by`, the entries of the named container MUST come first, in its entry order, and the rest MUST follow by `createdAt` ascending with an absent `createdAt` first, then by id as text; where no container is named, all are the rest. `desc` MUST be the exact reverse of the `asc` sequence.
>
> **[R29]** `sequence` MUST be computed as follows. Take the `precedes` Relations with both ends in the set, counting a repeated pair once; the source of a `precedes` Relation precedes its target. An instance is ready when every instance that precedes it has been emitted. Repeatedly: if the instance just emitted made instances ready, emit the first of those by the tie-break (`createdAt` ascending with an absent `createdAt` first, then `instanceId` as text); otherwise emit the first of all ready instances by the tie-break. When instances remain and none is ready, emit them by the tie-break and report a diagnostic. Where a filter is applied to a scope, `sequence` MUST be computed over every instance the scope gives, and the filter MUST NOT change the order of the instances it keeps.
>
> **[R30]** Where the members of a list are stored in one array, array order is their order, and a member MUST NOT carry an `order` number. This applies to the sections of a Composition and to the rows of a View's `fieldViews`. Implementations MUST render a View's rows in array order. (This replaces RFC-041 [R7].)

**The same form, travel, migration**

> **[R31]** A construct that names a thing, filters, states where to look, follows Relations or orders a set MUST use the definition in this RFC, MUST NOT restate it, and MUST NOT accept a second written form for the same capability, except the typed name that [R5] allows an adapter.
>
> **[R32]** A filter, a scope word, an order and the inputs of a walk stored in a definition MUST be carried unchanged in a package bundle that carries the definition. A Type reference and a `fieldId` inside them are reference sites of their declared strength for the export closure (RFC-003). A package bundle MUST NOT hold a reference to an instance or a container; [R17] keeps `containerId`, `instanceId`, `lists` and `from` out of every stored definition. An archive or a slice MUST carry lineage references to instances and containers without rewriting the ids.
>
> **[R33]** The migration from `dataModelRevision` 12 to 13 MUST rewrite every stored `DiscoveryQuery`, `typeFilter`, container scope and `order` number by the tables in Changes B7 and C6 and the rule of E4, MUST leave out a test whose list is empty, MUST keep each definition's `id` and `version`, MUST NOT ask a question, and MUST list in its report: every type name it could not resolve; every single-part type name it expanded to a list; every Record whose type hints differ from its installed Type or whose Type is not installed; and every Type whose name differs between installed versions. Rendering a migrated repository MUST select the same things in the same order as before the migration, apart from differences on the rollout ledger's approved list (Change H quotes the three lines that concern this RFC).

### Rules of earlier RFCs that these replace

At the flip these are amended in the same change that folds this RFC. Until then they stay in force.

| Rule | Text today | Becomes |
|---|---|---|
| RFC-012 [R6] | "A `containerId` filter MUST use the three-condition membership definition of RFC-009 I-66 …" (already amended by RFC-034 [R8] to `effective(C)`) | removed: a container is a scope ([R16], [R17]) |
| RFC-012 [R7] | "A `tag` predicate with multiple values MUST use AND semantics — all specified tags must be present on the instance." | `tags` matches any listed value ([R8], [R11]) |
| RFC-012 [R1], [R5] | results satisfy "all specified structured filter predicates" of a `DiscoveryQuery` | the same statement over the record filter ([R8]) |
| RFC-034 [R8] | "Container-scoped queries MUST use one scoping vocabulary …: `containerScope: "explicit"` MUST evaluate `direct(C)`; `containerScope: "subtree"` and RFC-012 `containerId` filtering MUST evaluate `effective(C)`. `"subtree"`/`effective` evaluation MUST follow `childContainerIds` descendants only and MUST NOT use Relations to discover child Containers." | [R16], [R19]: `entries` and `tree`, over the nesting edge of RFC 2 |
| RFC-041 [R7] | "Every `order` value in a View's mixed `fieldViews[]` row list MUST be unique. A duplicate is a validation error. Implementations MUST render rows in ascending `order` …" | [R30] |
| RFC-056 [R1] | "A `DiscoveryQuery` MAY carry `fieldFilters`, a list of field filters. An instance is selected only if every filter in the list holds for it … An absent or empty `fieldFilters` MUST NOT change the selection." | the record filter's `fields` ([R8], [R11]). The clause on an empty list is withdrawn: an empty `fields` is refused ([R10]). RFC-056 [R2]–[R8] unchanged |
| RFC-011 [N+27] | `containerScope` with the values `explicit`, `repository`, `subtree` | the scope words ([R16], C6) |
| RFC-008 | `typeFilter`: "restricts the section to container members whose resolved type (namespace/name, version-independent) matches one of these keys" | `types` ([R4], [R11]) |
| RFC-027 | `directions` with the values `forward`, `inverse`, `both` | `direction` ([R12]) |

---

## Scenarios

Each is a test an implementation must pass. R is a Record, N a Note, T and U are Types, C and D are containers with D nested in C. Every walk below has `order` by `sequence` unless it says otherwise, and `A→B` is a Relation with source A.

| # | Given | When | Then |
|---|---|---|---|
| 1 | R of Type T at version 2 | record filter `types` holding T's id as a string | R matches |
| 2 | the same R | `types` holding `{typeId: T, typeVersion: 1}` | refused at validation ([R4]): a stored filter does not pin |
| 2a | the same R | `types` holding T's id and `typeVersions: [1]`; then `typeVersions: [2]` | the first does not match R; the second does |
| 3 | any stored filter | `types` holds the string `ns/name` | refused at validation ([R4]) |
| 4 | a call to `find` with type `ns/name` that names two installed Types | the call is made | the call fails and names both ([R5]) |
| 4a | a call with `scope: tree` and no `containerId`; a call with `scope: repository` and a `containerId` | the call is made | each refused ([R17], [R18]) |
| 5 | R tagged `a`; R2 tagged `b`; R3 untagged | `tags: [a, b]` | R and R2 match; R3 does not |
| 6 | R in state `closed`; R2 with no state | `not` holding one filter with `lifecycleStates: [closed]` | R2 matches; R does not |
| 7 | R of Type T tagged `x`; R2 of Type T; R3 of Type U tagged `x`; R4 of Type U | `not` holding two filters, `types: [T]` and `tags: [x]` | only R4 matches |
| 8 | the same four | `not` holding one filter with `types: [T]` and `tags: [x]` | R2, R3 and R4 match |
| 9 | any | `tags: []`, `fields: []`, or `not: []` | refused ([R10]) |
| 10 | any | `not` holding a filter with `text` | refused ([R10]) |
| 11 | any | `{}` over scope `repository` | every instance matches |
| 12 | N | `types` with any reference; `tier: 0` | N does not match the first; N matches the second |
| 13 | `types` holding an id no installed Type has | evaluated | no Record has that `typeId`, so nothing matches; one warning names the id ([R14]) |
| 13a | `not` holding a filter whose `lifecycleStates` lists a key no lifecycle defines | evaluated | nothing is excluded; one warning names the key |
| 14 | R an entry of D only | scope `entries` of C; scope `tree` of C | not considered; considered |
| 15 | R an entry of no container | `filed: false` over `repository` | R matches |
| 16 | a stored scope `entries`, rendered with no container | evaluated | refused; the repository is not used ([R18]) |
| 17 | Relation from R to R2, R in C, R2 not in C | Relations in scope `entries` of C | the Relation is not in scope |
| 17a | a call with `containerId` and no `scope`; a call with `scope: entries` and a `containerId` that names no container | the call is made | each refused ([R17], [R18]) |
| 18 | Relations A→B, B→C, C→A of type `depends-on` | walk from A, `types: [depends-on]`, `direction: forward`, `depth: "all"` | steps A, B, C, then a step for A marked `open-path` with no steps beneath |
| 18a | the same, `depth: 3` | the same walk | the same result; the last step is marked `open-path` and not `depth` ([R24]) |
| 18b | one Relation A→B | walk from A with no `direction` test, `depth: "all"` | steps A and B; the walk does not go back along the Relation it arrived by, so B has no step beneath ([R21]) |
| 19 | A→B and A→C, B→D and C→D | the same walk from A | D has a step beneath B and a step beneath C; neither is marked |
| 20 | A→B→C | the same walk with `depth: 1` | steps A and B; B is marked `depth`; no step for C |
| 21 | A→B→C, B of Type T | the walk with `where` excluding T, `removed: promote` | steps A and C; C is at depth 2, beneath A, with `promotedFrom` naming B |
| 22 | the same | `removed: drop` | step A only; `removedCount` is 1 |
| 22a | A→B→C→D and A→E; B and C of Type T; order puts B before E | the walk with `where` excluding T, `removed: promote` | beneath A: D (depth 3, `promotedFrom` [B, C]), then E; `removedCount` is 2 |
| 22b | A→B→A, B of Type T | the walk with `where` excluding T, `removed: promote` | beneath A: a step for A at depth 2 marked `open-path`, `promotedFrom` [B] (A is the starting instance); `removedCount` is 1 |
| 22c | A→B; `from` is [A, B]; B of Type T | the walk with `where` excluding T, `removed: drop` | two depth-0 steps, A and B; A has no step beneath, because B reached at depth 1 is tested; `removedCount` is 1 |
| 22d | A, B, C equal under `by`; A and B are entries of the named container in that order, C is not; `createdAt` B < C < A | any order by `field` | A, B, C: entries first in entry order, then the rest ([R28]) |
| 23 | a walk with `where` and no `removed`; a walk with no `order` | evaluated | each refused ([R20]) |
| 24 | `precedes` A→B; C unchained; `createdAt` C < A < B | order `sequence` | C, A, B |
| 25 | the same, `direction: desc` | order `sequence` | B, A, C |
| 26 | Field values `10`, `9`, absent | order `field`, `asc` | absent, `10`, `9` |
| 26a | `precedes` A→X→B; X filtered out; `createdAt` B < A | scope then filter, order `sequence` | A, B: the order was computed before the filter ([R29]) |
| 27 | a View at revision 12 with rows numbered 2, 0, 1 | migrated | rows are stored in the order 0, 1, 2 with no `order` member; rendering is unchanged |
| 27a | a stored query with `tag: []` | migrated | the filter has no `tags` test |
| 28 | a discovery section with `excludeLifecycleStates: [superseded]` and a type name | migrated | `types` holds the Type's id; `not` holds one filter with `lifecycleStates: [superseded]`; the section selects the same records |
| 29 | a Composition with a migrated filter, exported as a bundle in `mode: "bundled"` | exported | the bundle carries the filter unchanged and the Type it references; it holds no instance or container id |

---

## Schema changes

**Nothing in `docs/schema/2.0/` changes while this RFC is a Draft.** The files below are staged under `docs/schema/staged/` in the rollout's schema unit (ledger unit 3), following the convention of `docs/schema/staged/rfc-006/`, and are promoted at the flip. This table is what that unit builds.

| Schema file | Change |
|---|---|
| `capabilities.json` | **New.** `$defs`: `TypeReference` (a UUID string); `RecordFilter`, `RelationFilter`, `ContainerFilter` (closed objects with the tests of [R7]; list tests have `minItems: 1`); `FieldFilter`, `FieldFilterValues`, `FieldFilterBound` (moved from `discovery.json`, unchanged); `ScopeWord` (the four words) and `Scope` (the word with `containerId` or `instanceId`, as [R17]); `Order`; `WalkInputs`; `WalkStep` (`instanceId`, `depth`, `steps`, `via`, `stop`, `promotedFrom`); `WalkResult` (the list of depth-0 steps and `removedCount`). `TypeReference` has no object form; `ExactTypeRef` is not used in a filter. Reference properties carry `x-srs-reference`. Needs a row in `generation-ledger.md`. |
| `discovery.json` | `DiscoveryQuery`, `FieldFilter`, `FieldFilterValues`, `FieldFilterBound` removed. `ConformanceScenario.query` becomes a scope and a record filter. `TextSegment` and `ExpectedSegments` unchanged. |
| `composition.json` | The inline copies of `DiscoveryQuery`, `FieldFilter`, `FieldFilterValues` and `FieldFilterBound` removed. Everything else in this file, including the removal of `DocumentSection.order`, is rewritten by RFC 3, which refers to `capabilities.json`. |
| `view.json` | `order` removed from `FieldView` and `RecordPropertyView` (property and `required` entry). The `fieldViews` description states array order. |
| `relation.json`, `container.json`, `stored-container-entry.json`, `manifest.json` | `x-srs-reference` annotation added to the properties of Change A2 that exist today (`sourceInstanceId`, `targetInstanceId`, `relationType`, `anchorInstanceId`, `identityInstanceId`, entry `instanceId`, stored entry `parent` and `containerId`, `rootContainerId`). No validation change. Properties RFC 2 and RFC 4 add are annotated by those RFCs. |
| `package-bundle.json`, `srsj-envelope.json` | Follow `view.json` and `composition.json` where they embed those shapes. |
| `manifest.json`, `srsj-envelope.json` | The `dataModelRevision` descriptions gain revision 13 (one edit shared by the four RFCs). |
| `document-view-output.json` | Mentions of `typeFilter` and `containerScope` in descriptions go; RFC 4 replaces this file. |
| `conformance/discovery/scenarios.json` (a fixture, not a schema) | Each scenario's query rewritten; new scenarios added (Change H, item 6). |
| `projection-rules.md`, `metamodel-fidelity.md`, `generation-ledger.md` | Rows and mentions of `DiscoveryQuery` are updated for `capabilities.json`. The metamodel generator's `DiscoveryQuery` entity follows. |

Tooling that follows from the table: the seed validator resolves only references inside one file, which is why the `DiscoveryQuery` copy exists. With one definition in `capabilities.json`, the validator must resolve a reference to that file. The check `discovery-query-defs-identical` is deleted with the copy.

Schema changes must be synced to:
- `srs-rust/crates/srs-schema/schemas/2.0/` (via `scripts/check-schema-sync.sh`)
- `srs-vscode/schemas/2.0/` (manual copy)

---

## Rationale

**Instance references are lineage.** The taxonomy forbids a fifth strength without a charter amendment, and none is needed. The only question was which of the four fits an id with no version. Pinned needs a version. Keyed is a name in a set, and an id is not a name. Locator says where bytes are. Lineage is "this thing, as the context holds it", which is what these ids already mean. Stating it gives every such property the behaviour lineage already has: followed by an export, reported when it dangles, never overridden by a hint.

**A Type in a filter is a bare id, and the version is a test on the record.** A stored filter means "this Type at any version": a section listing decisions lists those written under version 3 as well as version 2. A Presentation shows the repository as it is now, so a Composition does not pin (`rfc-decision-67748880`); a document fixed at a moment is kept as an artefact. The need that remained for "this exact version" (a migration or an audit) is a question about the record, not a reference, so it is the test `typeVersions`, which no stored Composition needs. Revision 3 allowed a second, pinned form of the reference; Revision 4 drops it, and one reference again has one strength. The name form goes from storage because it is the third form the taxonomy already demoted to display (`rfc-decision-da1785d7`).

**`not` takes a list (Open Question 2).** The approved design says `not` takes "the record filter given here". With one filter, "not of Type T, and not tagged x" cannot be written at all: a JSON object can hold `not` once, and one inner filter excludes only things that fail all its tests together. A list that means "none of these" fixes it, follows the same rule as every other list ("any of"), and makes the language complete: any combination of the tests can be written with "and" and "none of".

**A list means "any", including for tags.** One reading for every list is the point of the rule. Tags meant "all" in `DiscoveryQuery` and lifecycle states meant "any"; a reader could not tell from the shape. The cost is real: "all of these tags" becomes a double negation. This repository stores no query that needs it.

**An empty list is refused.** RFC-056 already refuses an empty `in` list. The same choice here keeps one form at both levels, and removes the classic defect where an empty list silently selects everything or nothing.

**`notIn` stays inside a field filter.** It is not the negation of `in`. `notIn` holds only for a Record that has a value for the Field; `not` around `in` also matches Records without the Field, and Notes. Both are useful, and they are different tests. RFC-056 is accepted and unchanged.

**Singular tests take one value.** `tier`, `direction`, `filed`, `placed` and `detached` each choose between two values that exclude each other. A list of both would be the same as no test, so a list adds a way to write nothing.

**Scope is separate, and a call with no scope uses the repository.** The defect in today's forms was narrowing that depended on the caller. Looking everywhere is the absence of narrowing, exactly as an absent test is the absence of a constraint, so it is safe as the reading of an omitted scope in a call. A stored definition always writes the word, because a definition is read later by someone who was not there.

**One rule for loops in a walk.** The open-path rule is the least that guarantees a walk ends: a path cannot grow past the number of instances. A second rule ("show a repeated instance once") would make what appears beneath an instance depend on what was walked earlier somewhere else, which is a hidden dependency on walk order. The cost is size: a graph with many shared descendants repeats them. `depth` bounds it.

**`where` and `removed` are part of the walk.** Any filtered traversal must answer what happens beneath a removed instance. Leaving it to each adopter would produce the two behaviours the engine has today. `removed` has no default because it decides the shape.

**Order by position.** The number and the position were two statements of one fact. Position is the one that cannot be inconsistent.

**No Relation "from X to Y" in one call.** `relation list` with both a source and a target is the one input with no form here. Keeping it would need a scope of two instances or a test that names an instance, and either would be a second way to say where to look. The cost is one call and a look through its rows.

**A Type reference does not match the Types that extend it.** That is today's behaviour, and matching by extension would make a stored filter's result change when an unrelated package adds a Type.

**Ties put a container's entries first.** A tie-break that used entry order only between two entries, and time otherwise, would not be consistent across three things. Entries first, then the rest, is.

**`direction` keeps a default.** The approved design gives `direction` the default `asc`. `asc` applies the order exactly as defined, so leaving it out changes nothing a reader must guess. `by` has no default because there is no order that is "no choice".

**`given` over three kinds of thing.** For an instance it is the instance; for Relations, those it is an end of; for containers, those it anchors. One word for "what touches this instance" is simpler than three, and each reading is stated in [R16].

**Unresolved values match by equality.** A filter compares stored ids and keys. Requiring the named thing to be installed before comparing would make a filter's result depend on what is installed, and would need a second rule for a version that is absent. Equality needs no such rule; the warning tells the author.

**No schemas are staged in this pull request.** The rollout makes staging its own unit, after the RFCs are frozen, and requires that a unit is either not started or merged.

---

## Alternatives Considered

### Alt A — A fifth strength for ids that do not version

A strength named for instance identity. Rejected: `rfc-decision-c8704763` requires a charter amendment for a fifth strength, and lineage already describes the behaviour. Two strengths that behave alike would be two names for one thing.

### Alt B — Leave instance references undeclared

They work today. Rejected: the Reference cell's preference is declared strength, the taxonomy says it governs every reference, and the sibling RFCs add five new references that need export and missing-target behaviour stated.

### Alt C — Keep `namespace/name` as the stored Type form in filters

It is what all 60 discovery sections here use, and it is readable. Rejected by the approved design (part L1): a stored name breaks when a Type is renamed, and it was the third form beside id and id-with-version. It needs the owner's confirmation because two standing decisions name the keyed form (Open Question 1).

### Alt D — A single `type` object with optional `typeVersion`

One shape, version optional. (Revision 3 chose a UUID-or-pinned union instead; Revision 4 drops the pinned form, so this alternative would reintroduce it.) Rejected: `rfc-decision-c8704763` forbids version-optional hybrids, because the absence of a member would decide the strength.

### Alt E — `not` holding one filter, as the design wrote it

Rejected for the reason in Rationale: it cannot express two independent exclusions.

### Alt F — Add `all` and `any` combinators

A full boolean language. Rejected: it is a second way to write what "and" plus `not` already write, and the design fixed the tests. The one awkward case is recorded as Open Question 5.

### Alt G — An empty list matches nothing

Logically regular ("any of none"). Rejected: it differs from RFC-056, and it turns a mistake into a silent empty result.

### Alt H — A walk that shows a repeated instance once

Today's tree resource does this. Rejected as the definition, kept as Open Question 4, for the reason in Rationale.

### Alt I — Keep `order` numbers and add position as an option

Rejected: two ways to state one fact, which is the defect.

### Alt J — Make scope a test inside the record filter

`in: <container>` as a test. Rejected by the approved design (part L5): it is how "in this container" came to have several meanings, and it would put a content id inside a stored definition.

---

## Open Questions

1. **Three points against standing decisions on references.** (a) `rfc-decision-7255aecc`, and the use list of `rfc-decision-c8704763`, say a section selects a Type by a keyed `namespace/name`; the approved design (part L1) and this RFC store an id. (b) The corollary of `rfc-decision-c8704763` says presentation follows lineage or keyed; this RFC lets a stored filter hold a pinned Type reference, as part L1 says. (c) `rfc-decision-c8704763` defines lineage as resolved by the effective package set; this RFC adds the repository's catalog as the resolving set for references to instances and containers. *Recommendation:* confirm all three; record a successor to `rfc-decision-7255aecc` and a refinement of `rfc-decision-c8704763` when the four RFCs are accepted. The alternative for (a), keeping the keyed form in filters, keeps today's files readable and keeps the rename defect. The alternative for (b), lineage only, removes "this exact version" from filters. The alternative for (c) is a fifth strength, which the taxonomy forbids without a charter amendment.

2. **`not` takes a list.** The approved design says `not` holds "the record filter given here", one filter. This RFC makes it a list meaning "none of these", because one filter cannot express two independent exclusions (Rationale). *Recommendation:* confirm the list. The alternative, one filter, keeps the design's wording and leaves "not of Type T and not tagged x" impossible to write.

3. **Should every relation type key be written `namespace/key`?** Today the seven canonical keys are bare (`contains`) and all others are `namespace/name`. The rollout ledger carries "`relationType` written one way", and the approved design says a relation type is named by "its `namespace/key`". This RFC makes the definition's `key` the one name ([R6]) and rewrites no Relation, so both shapes of key remain. *Recommendation:* keep the bare canonical keys in revision 13. Renaming them rewrites every bare Relation (981 in this repository; 973, 3,302 and 3,603 in the three corpora the rollout measured), is a rename of substrate entries (which `rfc-decision-5f8204bc` treats as retirement by status, not an edit), and changes no behaviour. If the owner wants one shape, it is a separate ledger row with its own migration step.

4. **A repeated instance in a walk.** This RFC walks an instance again each time it is reached on a different branch ([R22]). Today's tree resource expands it once and marks later occurrences. *Recommendation:* keep the one rule. If the tree resource proves too large on a real corpus, add a required walk input `repeats` with the values `walk` and `once`, by a revision of this RFC.

5. **"All of these tags".** It is written as a double negation, and a `find` call that sends several tags changes meaning from "all" to "any". *Recommendation:* add nothing now. If stored queries or agent calls turn out to need "all" often, add one test by a revision.

6. **Field order compares numbers as text.** The approved design says "compared as text". A numeric Field then sorts `10` before `9`. *Recommendation:* keep text in revision 13, so that no rendered order changes, and decide a typed comparison later with the comparison's evidence.
