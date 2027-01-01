> **GitHub issue**: [the-greenman/srs#1106](https://github.com/the-greenman/srs/issues/1106)

# RFC-062: Cross-repository relations

**Status**: Implemented (Revision 12)
**Affects**: `Relation` (two new optional properties, `sourceRepositoryId` and `targetRepositoryId`); `docs/schema/2.0/relation.json`; **amends** RFC-038 (the dangling-endpoint rule, Change F / [R13], and the scoped delete cascade, [R22]: both read endpoints as Addresses), RFC-005 E3 (`irreflexive` tests Address equality), the `requireSameType` constraint as `relation-type.json` defines it (on a foreign end, a warning), RFC-026 [R6] and [R7], RFC-026 Change E's slice error list, and invariant I-153 (a slice decides a relation by its local endpoint), RFC-049's *Relationship to other RFCs* sentence on `sourceRepositoryId`/`targetRepositoryId` ("They stay removed"); **clarifies** RFC-049 [R11] (a re-identifying copy rebinds a stored self-id); **clarifies** Invariant 16 ("asserting instance") for a foreign source; relation validation against `RelationTypeDefinition` (`irreflexive`, `requireSameType`, `status`); the relation write and read operations of conforming implementations; `dataModelRevision` (one step). Builds on **RFC-049 (Implemented)** (the core Address, `repositoryId`, the boundary, resolution outcomes [R5], [R8], [R11]–[R13], [R16]–[R17]), **RFC-038 (Accepted)**, **RFC-046 (Accepted)** (`createdBy` on Relation), **RFC-026 (Accepted)** and **RFC-005 (Accepted)**. Companion: **RFC-063 (Accepted)**, Identity anchors, and the identity layer built on them (`identity/`, srs#1108), which gives the actor on a cross-repository relation a meaning across repositories. Neither depends on the other to be accepted. Scheduled by programme decision 31e9fd27 (ratified 2026-10-16) as step 2 of federation's return.
**Author**: Owner direction (decision 31e9fd27, 2026-10-16; srs-programme vignettes 3e7befaf and 53534220, 2026-12-20); drafted by Claude Code
**Date**: 2026-12-20

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-12-20 | Initial draft |
| 2 | 2026-12-20 | Review round 1 folded: Spec Integrity (3 blocking, 6 should-fix, 4 nits) and Completeness (3 blocking, 5 should-fix, 2 nits). None declined. **Slices carry a cross-repository relation whole when its local end is included** (RFC-026 [R6]/[R7] and I-153 amended; Change E). **Every incident-relation test compares Addresses, never a bare `instanceId`** ([R9]), so deleting a local X never touches a link to O:X. **`irreflexive` tests Address equality**, recorded as decision D3 with RFC-005 E3 amended. **The write's target is the holder; endpoint repository ids are content** (RFC-049 [R16]/[R17] apply to the holder only; [R6]). One outcome table for validation and writing, every RFC-049 [R5] outcome included ([R4], [R6]). Re-identifying copies rewrite a stored self-id to absent ([R8]). The *holder* defined once. The flat form stated as this RFC's own decision (D1) with its mapping to the Address. The reversal of the repository's closed world stated under `rfc-decision-2ac33212`. Invariant 16 clarified. Reads given a rule ([R10]). Revision number stated (13 or 14). `status` and cross-package `requireSameType` covered. The RFC-047 name collision noted. Open Question 2 marked as the draft's position. |
| 3 | 2026-12-20 | Review round 2 folded (one combined review: 1 blocking, 5 should-fix, 4 nits; none declined). Blocking: a `requireSameType` mismatch on a resolved foreign end was an error, so validity depended on which machine checked; it is now the warning `foreign-endpoint-type-mismatch`, and a writer writes with that warning ([R5], [R6]; RFC-005 E4 named). Also: a slice carries a relation with its repository ids as [R8] writes them ([R11]); [R8]'s rewrite named as a clarification of RFC-049 [R11]; merging a slice back may make a relation reflexive or otherwise invalid, which the merge reports; replacement text given for every amended rule (*Integration*); a *Same form* line added to the Charter Check; `relation-not-local` is an error; the local `requireSameType` check stated as unchanged; merge collisions of `instanceId` declared out of scope. |
| 4 | 2026-12-20 | Review round 3 folded (one combined review: 1 blocking, 4 should-fix, 4 nits; none declined). Blocking: RFC-026 Change E still listed every carried cross-repository relation as a slice error; its first bullet is now amended (*Integration* 5) and named in Affects. Also: `requireSameType` is amended where it is defined, the `relation-type.json` description (RFC-005 E4 still names the retired `semanticObjectType` facets), and `relation-type.json` joins *Schema changes* (the `irreflexive` and `requireSameType` descriptions); Change G's claim that `relation.json` was always closed corrected (#442 removed the old federation properties; none was ever used); RFC-048 (Draft) facets covered; a Note at a foreign `requireSameType` end; [R6]'s order of checks; lower case SHOULD in both places; `rfc-decision-c20fcff8` listed. |
| 5 | 2026-12-20 | Review round 4 folded (one combined review: 0 blocking, 2 should-fix, 3 nits; none declined). The RFC-026 Change E bullet is quoted and replaced whole, its last sentence narrowed to local edges; *Schema changes* adds the `dataModelRevision` description sentence to `manifest.json` and `srsj-envelope.json`; Change C step 2 names its checks; local `requireSameType` stays as today, and two Notes fail it on a foreign end; Change G names the code for an old-meaning property. |
| 6 | 2026-12-20 | Owner ruling (srs-programme vignette 0c8673e8): **a registry entry can declare its repository on-demand** (Change H). A repository that is only sometimes reachable, such as one held in a browser and served through a relay while its owner has it open, gives the new outcome `repository-absent` instead of `locator-unusable`; a link into it validates at info, not as a warning. Amends RFC-049 [R5], [R14], [R15] and [R17] and `registry.json`. Rules [R12] and [R13] added; [R4] and [R6] name the new outcome. Not yet reviewed. |
| 7 | 2026-12-20 | Review round 5 folded (one combined review of Change H: 0 blocking, 14 should-fix, 4 nits; one not folded and put to the owner as *Open Questions* 4: whether Change H belongs in an RFC-049 revision instead). One predicate, "does not lead to a repository", now decides between `locator-unusable` and `repository-absent`; the consequence for a locator that serves different repositories is stated (*Open Questions* 5); decision D5 and Alt I added; three more RFC-049 texts and the restatements of the amended rules are listed for integration; [R12] no longer puts a MUST on manifests; the srs-rust work and the fact that the shipped build reaches no `remote` locator are in *What breaks*. |
| 8 | 2026-12-20 | Owner rulings on Open Questions 4 and 5 (srs-programme vignette 1966752d): **the on-demand rule is a registry rule and moves to a revision of RFC-049** (the-greenman/srs#1110), and a different repository answering at an on-demand locator is `repository-absent`. Change H, [R12], [R13], D5, Alt I and the RFC-049 integration items leave this RFC. What stays: the `repository-absent` row of the outcome table and its clauses in [R4] and [R6], which depend on that revision. |
| 9 | 2026-12-20 | Owner rulings on Open Questions 1, 2 and 3 (srs-programme vignette ddd4133e): **no actor is required** on a cross-repository relation; **every installed relation type may cross**, `contains` and `precedes` included; **this RFC's step is revision 14**, and revision 13 stays with RFC-058 to RFC-061 whichever is accepted first. No rule changed: each ruling confirms the draft's position. Change G and the schema table now state 14 without the alternative. No open questions remain. |
| 10 | 2026-12-21 | **Accepted by the owner** (2026-12-21), with RFC-063, once RFC-049 Revision 13 had merged (srs#1111), so the `repository-absent` row of the outcome table cites a rule that exists ([R18]). Folded into the spec: the rules as records in *Part: Foundations*, decisions D1–D4 as decision records, the amended texts of *Integration on acceptance*, and `relation.json` and `relation-type.json`. Implementation waits on the revision 13 rollout (RFC-058 to RFC-061). |
| 11 | 2026-12-30 | **This RFC's step is revision 13, directly after 12** (Door 3 revision; owner ruling of 2026-12-30, srs-programme vignette f0cad122: "Yes, links take revision 13, containers take a later number"; `rfc-decision-0b1a9660`). It replaces the ruling of 2026-12-20 (14, vignette ddd4133e) recorded in Revision 9. The rule behind it: a data revision takes its number when its work is ready. Implementation no longer waits for RFC-058 to RFC-061, which take a later number. Only the number and the waiting change (Change G, *Schema changes*, *Open Questions* 3, and the text folded from them); no rule changes meaning. |
| 12 | 2026-12-30 | **Implemented, and one refusal named** (the-greenman/srs#1112; Door 3 revision). srs-rust carries every rule except the `repository-absent` clauses of [R4] and [R6] (the-greenman/srs-rust#1791, #1793), released as v0.1.0-build.737; this repository's corpora are at revision 13 and the pin is that build. [R1] says each id at a foreign end is a UUID and named no code for one that is not: it is `relation-foreign-id-malformed`, an error, and [R1], [R6] and *Integration* 10 now say so. No relation changes meaning, and none that was valid becomes invalid. Conformance scenarios are in `conformance/relations/cross-repository-scenarios.json`. Still owed: the outcome `repository-absent`, which comes with RFC-049 Revision 13's own implementation (the-greenman/srs-rust#1781); until then such a repository gives `locator-unusable` or `id-mismatch`. On write, build 737 returns `relation-foreign-id-malformed` inside the message of the general code `relation-validation` (the-greenman/srs-rust#1794). Two clients are still open: the-greenman/srs-web#876 and the-greenman/srs-vscode#175. |

---

## Charter alignment

**Cell(s):** cell:reference, cell:assertion, cell:repository, cell:portability, cell:identity
**Decision mode:** complicated

The mode is complicated, not complex. The owner scheduled cross-repository relations as step 2 of decision 31e9fd27, and RFC-049 (Implemented) already fixed the ground: the Address carries `repositoryId`, the stored form of a link is Address components and never a string (`rfc-decision-c16e9c75`), the boundary limits resolution, and a reference that cannot be resolved stays valid. What remains are choices among options the standing decisions constrain (*Decisions* D1–D4 below) and three questions for the owner (*Open Questions*).

**Governing cell preference:**

- Reference, *declared strength over convenient reach*: aligned. A link to another repository becomes a KEYED reference with a declared scope (the boundary), replacing a string in prose that nothing reads.
- Assertion, *statement over side-effect*: aligned. The link is a Relation, a first-class statement, not a side-effect of text.
- Repository, *catalog over circumstance*: aligned. Which repositories a link can be followed into is decided by the operator's registry, never by the repository holding the link (RFC-049 [R2]).
- Portability, *preserve over recognize*: aligned. A link to a repository this machine does not hold is kept and travels unchanged, slices included.
- Identity, *identifier over label*: aligned. A foreign end is named by repository id and instance id; when a slice and its origin share an `instanceId`, the repository id says which copy is meant (RFC-049 [R12]).

**Axis preference:**

- Axis 1–7 (Semantic Integrity over Practical Expression): default pole. The endpoint is stored as identity components, not as a display string or a locator.
- Axis 6–12 (Portability over Possession): default pole. A relation into another repository travels with its holder and stays meaningful without that repository present.
- Axis 4–10 (Office over Testimony): default pole, unchanged. A relation's `createdBy` stays testimony (RFC-046); The identity layer (RFC-063's anchors; `identity/`, srs#1108) gives it a meaning across repositories.

**Decisions consulted:** `rfc-decision-c20fcff8` (level test), `rfc-decision-cce3c00e` (grid), `rfc-decision-9ee14517` (layer rules), `rfc-decision-0118e938` (one layer per construct), `rfc-decision-c8704763` (reference strengths), `rfc-decision-093f995d` (axis test), `rfc-decision-ff8d06ee` (same form), `rfc-decision-2ac33212` (reversal), `rfc-decision-2e627ab1` (the system before the part), `rfc-decision-7caca3a1` (decision modes), `rfc-decision-e99a9437` (doors), `rfc-decision-4f1e12e5` (federation removed, including the relation's repository fields), `rfc-decision-5f18603e` (federation's return is committed), `rfc-decision-16b20c56` (attribution optional, single-shaped, never authority), `rfc-decision-d5524758` (`createdBy`), `rfc-decision-bfa1c1cb` (RFC-049 D1: the Address is core), `rfc-decision-1fc67e39` (D2: one registry), `rfc-decision-c16e9c75` (D3: `srs://` stays tooling), `rfc-decision-a34d5c42` (D4: one copy per boundary), `rfc-decision-83cbc4e0` (D5: no neighbours), `rfc-decision-a42ec697` (D6: routed writes), `rfc-decision-be253dd6` (per-entry container storage; unaffected).

**Contradictions found:**

1. RFC-049's *Relationship to other RFCs* says of RFC-038's `sourceRepositoryId`/`targetRepositoryId`: "`rfc-decision-4f1e12e5` removed them. They stay removed." That sentence scoped RFC-049, which stored no Address; `4f1e12e5` gave the federation entry a committed return (`5f18603e`). This RFC brings back two properties with those names, as Address components rather than the removed design's fields, and **amends** that sentence (*Integration*).
2. RFC-049 D3's review trigger 2 (`rfc-decision-c16e9c75`), "links start being stored as strings inside field content across repositories", has fired (Motivation, Problem 2). The trigger asks this RFC to say why a relation covers such a link; it does (*Rationale*). D3's ruling (no string form in the spec) stands.
3. RFC-005 E3 defines `irreflexive` as "a Relation where `sourceInstanceId == targetInstanceId` is invalid". RFC-049 [R12] says Address equality "does not define record identity, which is the `instanceId` wherever a record is held". Read together, a relation from a slice's copy of X to the origin's X is reflexive by record identity and not by Address. This RFC chooses Address equality for `irreflexive` (D3) and amends E3.
4. Invariant 16 calls `sourceInstanceId` "the asserting instance". With a foreign source, the claim is made by the holder, not by the source's repository. This RFC clarifies the invariant's wording without changing its rule (Change A).

**One-way-per-goal:** The goal is "a record in one repository states a typed link to a record in another". Two mechanisms exist today and neither serves it: a Relation, which must resolve inside its repository, and text in field values, which nothing reads (RFC-049 [R2]). This RFC widens the Relation; it adds no second mechanism. It does **not** let a Field hold an Address (Alt B), and it leaves RFC-026's `externalRelationRefs` as the slice's record of what it cut (Change F).

**Layer test:**

- Which layer owns this? MEANING plane, instances layer: a Relation is a semantic claim between instances. The compass source-of-truth map's Address row (MEANING) already names "every Relation … that names another repository" as a consumer of the core Address.
- Consume or clone downward? Consumes. The endpoint is the core Address's `document`-space components, spread flat at the Relation's root (D1). Resolution, equality and the boundary are RFC-049's, cited, not restated.
- Does the layer below stand alone without this? Yes. A repository with no cross-repository relation is byte-identical to today's apart from the revision stamp.

**Same form (`rfc-decision-ff8d06ee`):** this is the first stored Address. Its one stored form at an entity root is the flat spread of D1 (`*RepositoryId` + `*InstanceId`, space `document`). No nested Address form is stored anywhere; RFC-058 (Draft) A1 speaks of "an Address with a `repositoryId`" without a stored shape, and would take this one. A later construct that stores an Address as a value, not at an entity root, takes RFC-049's component names in an object; that is the same Address in the value position, as the Reference taxonomy places PINNED pairs.

**Axis test (`rfc-decision-093f995d`):** the repository of an endpoint belongs to the **object between the poles**, the Relation, not to either instance. The linked record in the other repository learns nothing, and the local record carries nothing new.

**Reversal (`rfc-decision-2ac33212`).** The repository level is closed-world: every endpoint must name an instance in its instance set, or it is a dangling-endpoint error (RFC-038 [R13]). A cross-repository endpoint takes the opposite, open-world pole: it may name something this repository does not hold. *Decision:* D2. *Test:* the endpoint carries a repository id that differs from the holder's id. *Consequence:* the repository's closed-world machinery stops at that endpoint: the dangling check, every traversal, the delete cascade and the slice closure test do not reach through it ([R4], [R7], [R9], Change E). What crosses the boundary keeps the outer contract: the relation is still checked against the holder's installed relation types, still carries `createdBy`, and is still stored, copied and merged as any relation is.

---

## Abstract

A Relation can name an endpoint in another repository. Two optional properties, `sourceRepositoryId` and `targetRepositoryId`, say which repository each endpoint is in; absent means the repository that holds the relation, as today. At most one endpoint may be elsewhere, so every relation touches its holder. A foreign endpoint is an RFC-049 Address: valid whether or not it can be resolved, checked when it is written if its repository is in the boundary, never a dangling-endpoint error, never a step in any traversal, and never confused with a local instance that has the same id. Slices carry such a relation whole. Nothing in the other repository changes. Because the relation schema is closed, the data model moves up one revision. A link into a repository that its operator has marked on-demand (the RFC-049 revision of the-greenman/srs#1110), while that repository is away, validates at info and not as a warning.

---

## Uses

- **Essays over a research repository.** The owner keeps essays in their own repository and links from them to problems, claims and sources in muSrs (SP-86, owner 2026-10-16): "this paragraph is evidenced by that claim over there".
- **The creation repository and muSrs.** Interpretations in the creation repository (`5ec6a709`) cite muDemocracy records today as `srs://9aa1d3bf…/record/…` text (record `interpretation-15fd1782`).
- **The programme and the spec.** srs-programme records cite spec decisions, srs-context records and muSrs vignettes by id in prose, by the hundred (Problem 2).
- **A slice and its origin.** An essay split off from muSrs (RFC-026) keeps `instanceId`s under a new repository id. A `derived-from` relation from the slice's copy of a record to the origin's copy is a link between two copies of one record, which only a repository id can express (D3).

---

## Motivation

### Problem 1 — a relation cannot leave its repository

A Relation's `sourceInstanceId` and `targetInstanceId` must name instances in the repository's tree-authoritative instance set (RFC-038 [R1]). An endpoint that names nothing there is a dangling endpoint, a validation error (RFC-038 Change F, [R13]). So a typed link to a record in another repository cannot be stated, and the only way to link is to copy the record across (SP-86). Cell: Reference.

### Problem 2 — the links are being written as text instead

The served copies of the ecosystem's repositories held, on 2026-12-20 (records whose JSON matches the other repository's name or id, an upper bound on the links among them):

| Repository | Records whose text names another repository | Of which `srs://` links |
|---|---|---|
| srs-programme (`fb8429db`) | 397 name muSrs or muDemocracy; 176 name srs-context | 0 (one finding quotes 138 spec `srs://` strings as an example) |
| srs-context (`be9f1fa5`) | 71 name srs-programme | 0 |
| muSrs (`9aa1d3bf`) | 27 name srs-programme; 3 name the creation repository | 0 |
| The creation repository (`5ec6a709`) | 18 name muSrs or muDemocracy | 1 (`interpretation-15fd1782`) |
| semanticops.com (`0dbab76e`) | 0 | 0 |

Most are citations such as "srs-programme vignette 53534220". Nothing checks them, nothing follows them, and a record that is moved or retired leaves them pointing nowhere. This is the trigger RFC-049 D3 named for this RFC (`rfc-decision-c16e9c75`, trigger 2). Cell: Assertion.

### Problem 3 — the same `instanceId` can live in two repositories

A slice (RFC-026) keeps its records' `instanceId`s under a new `repositoryId`. A link that names only an `instanceId` cannot say whether it means the origin's copy or the slice's, and a tool matching by bare id would confuse a local record with a linked one. RFC-049 [R12] answers this for Addresses: `{repositoryId, recordId}` names which copy is meant. A cross-repository endpoint must carry its repository, and every tool must compare the pair. Cell: Identity.

---

## Proposed Changes

### Change A — an endpoint may name its repository

**The holder.** The *holding repository* (the holder) of a relation is the repository whose `relations/` tree contains its file. That is the only definition used in this RFC.

A Relation gains two optional properties:

- **`sourceRepositoryId`**: the `manifest.repositoryId` of the repository that holds the source instance.
- **`targetRepositoryId`**: the same, for the target instance.

Each is a UUID, compared without regard to case (RFC-049); writers SHOULD write it in lower-case canonical form ([R3]).

**What it means: the endpoint's Address** (D1). The pair `targetRepositoryId` + `targetInstanceId` is the `document`-space Address `{repositoryId: targetRepositoryId, recordId: targetInstanceId}` of the target, and likewise for the source. The mapping is fixed: `space` is always `document`; `*InstanceId` is the Address's `recordId` (it names an instance, a Record or a Note, as a local endpoint does); no `containerId` is carried, because an endpoint is an instance, not a place in a document (RFC-049 makes `containerId` optional for this).

**Absent means the holder.** An absent repository id means the holder, today's meaning, so every existing relation keeps its meaning. A repository id equal to the holder's id means the same as absent (RFC-049 [R13]). Operations that create relations write such an id absent, so one link has one stored form ([R3]).

**Local and foreign ends.** An endpoint is **foreign** when its repository id is present and differs from the holder's id, and **local** otherwise.

**At most one foreign end.** At most one of the two may be foreign ([R2]). A relation therefore always has a local end. A relation between two instances that both live elsewhere is a statement about another repository's content; it belongs in that repository, or in a repository of its own that holds one of the ends.

**Either end may be the foreign one.** Relations are stored in forward form only (Invariant 16). An essay saying "this claim over there supports my paragraph" needs a `supports` relation whose *source* is in muSrs, held by the essay repository. Allowing only a foreign target would force an inverse relation type for every such link.

**Invariant 16, clarified.** Invariant 16 reads "`sourceInstanceId` is the asserting instance and `targetInstanceId` is the related instance. The Relation reads: 'source [relationType] target.'" With a foreign source, "asserting" names the grammatical subject of the sentence. The claim is made by the holder, the repository that stores it. The rule, that direction is never reversed, is unchanged.

*Consequences.* What becomes possible: a typed, first-class link from a record in one repository to a record in another, stored once in the repository that makes the claim. What becomes forbidden: a relation with both ends foreign ([R2]). What it costs: two properties on the most numerous stored construct, and a data-model revision step (Change G). The other repository is never told about the link: "what links here from elsewhere" is a read across the boundary, never stored data (Change D).

### Change B — a foreign endpoint is valid whether or not it resolves

RFC-038 makes an endpoint that names no instance in the repository a dangling endpoint, a validation error. That rule now applies to **local** endpoints only. A foreign endpoint is an RFC-049 Address, and RFC-049 [R11] says what that means: valid whether or not it can be resolved; failing to resolve it never makes the relation invalid.

**Checking is optional, and never an error.** A validator MAY resolve a foreign endpoint through its boundary (RFC-049 [R8]). What it reports is in the outcome table below ([R4]).

**Relation-type constraints.**

- **`irreflexive`** is tested by Address equality (RFC-049 [R12]; D3): a foreign endpoint is never equal to a local one, even when the two `instanceId`s are equal, as they are between a slice and its origin. RFC-005 E3 is amended to say so.
- **`requireSameType`** ("source and target must resolve to the same bound Type": defined by its description in `relation-type.json`, which re-keyed RFC-005 E4's retired `semanticObjectType` facets in srs-rust#910) needs the foreign instance's Type. The local check is unchanged. On a foreign end, a validator that resolves it compares the two instances' `typeId`s, ignoring versions because the two repositories may install different ones (a Note at either end, or at both, has no bound Type and fails the constraint); two local ends are compared as today, and reports a difference as the **warning** `foreign-endpoint-type-mismatch`, never an error: otherwise the same relation would be valid on a machine without the neighbour and invalid on one with it (D2). A validator that does not resolve it does not check it, and MAY report the info diagnostic `constraint-unchecked`. A creating operation that resolves the end writes the relation and returns the mismatch as a warning ([R6]).
- **`status`** (`deprecated`, `tombstone`, `retired`) applies unchanged: the relation type is the holder's, resolved in the holder's installed relation types (RFC-005).

The other repository's package plays no part. Invariant 20 (a `containerId` is never an endpoint) cannot be checked on a foreign end without resolving it; a resolving validator that finds a foreign end naming a container reports `target-not-found` (it is not an instance).

### Change C — writing a cross-repository relation

**The write's target is the holder.** A relation-creating request is made against one repository, the holder: the repository the request names (RFC-049 [R16]), or the implementation's default (RFC-049 [R13]). The endpoint repository ids are content of the relation, not the write's target. RFC-049 [R16] and [R17] (routing, `write-not-routed`, `read-only`, `id-mismatch` on the target) apply to the holder only. So a single-repository CLI, which routes no writes, can still create a cross-repository relation in the repository it serves. A request routed to repository X whose foreign end names the server's default repository is an ordinary cross-repository relation held by X. Nothing is written to the foreign end's repository: RFC-049 D6's "no write spans two repositories" holds (`rfc-decision-a42ec697`, trigger 3 not fired).

**Before writing**, the implementation:

1. refuses a relation with two foreign ends (`relation-not-local`, [R2]), and one with a foreign end one of whose ids is not a UUID (`relation-foreign-id-malformed`, [R1]);
2. checks the local end as for any relation (dangling-endpoint, the relation type and its `status`; with one end foreign, no other constraint can fail before that end is resolved);
3. if the foreign end's repository is in its boundary, resolves the foreign end and acts on the outcome as the table says;
4. if it is not, writes the relation and returns `not-in-boundary` to the caller as a warning, so the writer knows the link was not checked.

**Outcomes, validation and writing.** Every RFC-049 [R5] outcome, and what this RFC does with it:

| Outcome of resolving the foreign end | Validator ([R4]) | Creating operation ([R6]) |
|---|---|---|
| resolves | nothing | writes |
| `target-not-found` | warning `foreign-endpoint-unresolved` (detail: outcome) | **refuses**, writes nothing |
| `id-mismatch` | warning `foreign-endpoint-unresolved` | writes; returns the outcome as a warning |
| `revision-unsupported` | warning `foreign-endpoint-unresolved` | writes; returns the outcome as a warning |
| `locator-unusable` | warning `foreign-endpoint-unresolved` | writes; returns the outcome as a warning |
| `repository-absent` (RFC-049 Revision 13 [R18], the-greenman/srs#1110) | info at most | writes; returns the outcome as a warning |
| `not-in-boundary` | info at most | writes; returns the outcome as a warning |
| resolves, but fails `requireSameType` | warning `foreign-endpoint-type-mismatch` | writes; returns the warning |
| `space-unsupported` | cannot occur: the endpoint's space is always `document` | cannot occur |
| not resolved (validator chose not to) | nothing | — (a writer with the repository in its boundary always resolves) |

Only `target-not-found` refuses a write: it is the one outcome that says the link names nothing in a repository the operator holds. The others say the operator's registry or the target is wrong, or, for `not-in-boundary` and `repository-absent`, that the far end could not be checked from here; the link is still a valid Address.

The relation is stamped with the session actor like any other relation (RFC-046 [R3]). This RFC does not require one (ruled, *Open Questions* 1).

**Updating and deleting.** A relation's endpoints are fixed when it is made, as today; to point a link elsewhere, delete it and create another. Deleting a local instance removes the relations incident to it by RFC-038's scoped cascade ([R22], Change F), where *incident* means that one of the relation's endpoints, read as an Address, is that instance's Address in the holder ([R9]). A relation whose foreign end happens to have the same `instanceId` is **not** incident. Deleting a record in another repository changes nothing here: the link stays, and a resolving validator reports `foreign-endpoint-unresolved` with `target-not-found`.

### Change D — traversal stays inside the repository; reads show the link

Every traversal the specification defines stays inside the holder: the `contains` tree, `precedes` chains, `depends-on` closure, RFC-058's walk (Draft: "a Relation whose other end names no instance in the repository … gives no step"), Discovery, and container membership. A foreign end adds no step to any of them ([R7]), and every test of whether a relation touches an instance compares Addresses ([R9]). A cross-repository `contains` or `precedes` is allowed (*Open Questions* 2), and its foreign end is outside the tree or chain the holder renders; the specification does not stitch documents across repositories.

**Reads.** A read that lists an instance's relations (an implementation's neighbours or context view) MUST include its cross-repository relations and MUST give each foreign end's repository id and instance id ([R10]). It MAY add a label from resolving the end within its boundary (under RFC-049 [R10]); how it lays this out is its own.

**Inbound links are a read, never stored.** The repository at the foreign end holds nothing about the link (RFC-049 [R2]; D5, `rfc-decision-83cbc4e0`). An implementation serving several repositories MAY answer "what links to this instance from other repositories in my boundary" by reading their relations; that answer is only as complete as the boundary.

*Consequences.* No rendered document, tree or walk changes shape because a link crosses a repository. Transclusion (showing linked content from another repository inside a document) is left open; it would be an EXPRESSION-plane feature consuming this one.

### Change E — copies, archives and slices

**Copies, archives, bundles, migrations and merges** carry both properties unchanged (RFC-049 [R11]; [R8]), with one exception: a **re-identifying copy**, which gives the copy a new `repositoryId` (an RFC-026 slice), rewrites any stored repository id equal to the *origin's* id to absent, because the relation's local end is now in the copy. Otherwise a stored self-id, which creating operations never write but a hand-written file may carry, would silently turn into a foreign end. A validator SHOULD report a stored self-id (`relation-self-repository-id`, info).

**Slices: the closure test reads only the local end** (amending RFC-026 [R6], [R7] and I-153):

- A relation whose ends are both local is decided as today: carried when both are in the slice's instance set, recorded in `externalRelationRefs` when exactly one is, absent when neither is.
- A cross-repository relation is decided by its local end alone: **carried whole**, its repository ids as [R8] writes them for a re-identifying copy, when its local end is in the slice's instance set; absent otherwise. It is never recorded in `externalRelationRefs`, whose `SliceExternalRef` shape names no repository and would lose the foreign end.
- A slice's validator does not test a foreign end against the slice's instance set (as [R4]).

**A foreign record copied in.** If the record a cross-repository relation names is later brought into the holder (an import, a merge of a slice back into its origin), the stored `targetRepositoryId` still names the other repository. The relation stays a cross-repository relation into that repository; the local copy is a different Address ([R9], D3). Turning it into a local relation is a curation step, not something any operation does implicitly.

**The holder becomes the named repository.** If a relation file is carried into the very repository its foreign id names (a slice merged back into its origin, carrying a relation that pointed at the origin), the stored id now equals the holder's, so [R1] reads the end as local. The relation is then judged as a local relation, and may no longer be valid: a `derived-from` from the slice's copy S:X to the origin's O:X becomes O:X to O:X, which breaks `irreflexive`. The operation that carries it in MUST validate it as any incoming relation and report what fails; it never keeps an invalid relation silently. A valid one keeps its non-canonical stored form unchanged ([R8]), and a validator reports the stored self-id. How a merge handles two copies of one `instanceId` (the slice's X and the origin's X) is out of scope here; it is RFC-026's and the merge's concern.

### Change F — `externalRelationRefs` is not a second kind of link

RFC-026's `externalRelationRefs` records what a slice export cut between two local ends. It is provenance in a slice manifest, resolves nothing, and is unchanged. A slice producer does not convert cut relations into cross-repository relations naming the origin, because that changes what a slice is (a closed subset) and needs its own RFC-026 amendment (*What this leaves open*).

### Change G — the data model moves up one revision

`relation.json` is closed (`additionalProperties: false`). A binary built before this RFC rejects a relation carrying either property, and one that rewrote the file without understanding them could drop them: the silent loss Portability forbids. So this RFC moves `dataModelRevision` up one step:

- **Revision 13** (ruled, *Open Questions* 3), directly after 12. A data revision takes its number when its work is ready, so this step waits for no other RFC. RFC-058 to RFC-061 (Draft; srs#1066) take a later number, and RFC-063's `updatedBy` and `onBehalfOf` take the next free number when they land.
- A corpus at the new revision may hold cross-repository relations; an implementation that supports only lower revisions refuses it with its existing "newer corpus" refusal.
- The migration step changes no instance data and only re-stamps the revision. Checked: `relation.json` once admitted properties with these two names (the RFC-038 cutover, bca3e44), for the federation that `rfc-decision-4f1e12e5` removed; #442 (d66ac2f, 2026-08-23) removed them without a revision step. The zero-usage attestation of 2026-08-21 found none in any corpus, so no corpus below the new revision carries either property in the old meaning. Should one appear, it is the schema error it is today (the closed-schema diagnostic for an unknown property), and the migration step refuses the corpus with that diagnostic rather than reinterpreting it.
- A copy, unpack or `.srsj` load that would place a relation carrying either property into an existing corpus below the new revision is refused with `revision-too-old`, as RFC-046 [R13] does for `createdBy`.

The bump follows the revision-bump choreography: implementation and migration step, release, spec merge, client pins.

---

## Decisions

On acceptance each becomes an `rfc-decision` record with these review triggers.

### D1 — The foreign end is stored as two flat properties beside the instance ids

**Statement.** A relation's endpoint repository is stored as `sourceRepositoryId`/`targetRepositoryId` beside `sourceInstanceId`/`targetInstanceId`, read as the `document`-space Address `{repositoryId, recordId}` with the fixed mapping of Change A, not as a nested Address object.
**Why.** The endpoint already sits at the Relation's root as `*InstanceId`; adding its repository beside it keeps one endpoint form for every relation, local or foreign. A nested object would give relations two endpoint forms, or force a migration of every relation in every repository. This is this RFC's own decision about an entity-root spread; the Reference taxonomy's "one rule, two positions" clause (`rfc-decision-c8704763`) is stated for PINNED pairs, and is cited as the precedent for spreading at a root, not as the rule that requires it.
**Review triggers.** A relation endpoint needs an Address component this mapping cannot carry (a `containerId` context, a `fieldId`, another space); then the nested form is reconsidered.

### D2 — A foreign endpoint is open-world

**Statement.** A foreign endpoint is valid whether or not it resolves; the repository's closed-world checks stop at it.
**Why.** RFC-049 [R11] and Portability: a repository must not become invalid on a machine that lacks its neighbours. The strict check moves to write time, where a mistake is cheap to catch.
**Review triggers.** Unresolvable cross-repository links accumulate unnoticed (a census of `foreign-endpoint-unresolved` warnings shows growth); then a stricter write-time or validation policy is considered.

### D3 — `irreflexive` tests Address equality

**Statement.** A relation type's `irreflexive` constraint forbids a relation whose two endpoint Addresses are equal (RFC-049 [R12]); a relation between two copies of one record in different repositories is not reflexive.
**Options.** (a) Address equality (chosen). (b) Record identity, the `instanceId` alone, as RFC-005 E3 now reads.
**Why.** The Address is what names which copy is meant (RFC-049 [R12]). A relation between a slice's copy of a record and the origin's copy, such as `derived-from`, is a meaningful claim about two copies, which (b) would forbid on every irreflexive type. Within one repository the two readings coincide, so nothing existing changes.
**Review triggers.** A relation type needs to forbid links between copies of one record; then a separate constraint is added, not a change to `irreflexive`.

### D4 — At most one foreign end, either end

**Statement.** A relation has at most one foreign end, and it may be either end.
**Why.** A repository holds claims about its own content; forward-only storage needs both directions (Change A).
**Review triggers.** A real need for a third-party annotation repository linking two foreign records; then it is reconsidered against RFC-049 D5.


---

## Conformance Rules

All rules are **Core**; the resolution steps in [R4] and [R6] use the boundary, which an implementation with `ext:registry` fills from its registry (RFC-049 [R8]).

> **[R1]** A Relation MAY carry `sourceRepositoryId` and `targetRepositoryId`, each a UUID naming the `manifest.repositoryId` of the repository holding that endpoint's instance, compared without regard to case. An absent property, or one equal to the holder's id, makes that endpoint **local**; otherwise it is **foreign**. The holder is the repository whose `relations/` tree contains the relation. Each endpoint is the `document`-space Address `{repositoryId, recordId}`, with `recordId` its instance id. A foreign endpoint whose repository id or instance id is not a UUID is invalid: an error, `relation-foreign-id-malformed`.
>
> **[R2]** At most one endpoint of a Relation MAY be foreign. A relation with two foreign endpoints is invalid: an error, `relation-not-local`.
>
> **[R3]** An operation that creates a relation MUST write a repository id that equals the holder's id as absent, and SHOULD write repository ids in lower-case canonical form.
>
> **[R4]** RFC-038's dangling-endpoint rule applies to local endpoints only. A foreign endpoint MUST NOT be checked against the holder's instance set, and failure to resolve it MUST NOT make the relation invalid. A validator MAY resolve a foreign endpoint within its boundary; if it does, it MUST report `target-not-found`, `id-mismatch`, `revision-unsupported` and `locator-unusable` as a warning, `foreign-endpoint-unresolved`, carrying the RFC-049 outcome; MUST NOT report `not-in-boundary` or `repository-absent` above info; and MUST NOT report any of them as an error.
>
> **[R5]** A relation type's `irreflexive` constraint MUST be tested by Address equality (RFC-049 [R12]); a foreign endpoint is never equal to a local one. (RFC-005 E3 is amended to this.) `requireSameType` is tested on two local ends as today; on a foreign end it MUST be tested only when the validator resolves it, by comparing the two instances' `typeId`s (a Note at either end, or at both, fails); two local ends are tested as today, and a difference MUST be reported as the warning `foreign-endpoint-type-mismatch`, never as an error; a validator that does not resolve the end MUST NOT report the constraint as violated, and MAY report `constraint-unchecked` at info. A relation type's `status` applies as for any relation, resolved in the holder's installed relation types.
>
> **[R6]** A relation-creating request's target is the holder; RFC-049 [R16] and [R17] apply to the holder and never to an endpoint's repository. The operation MUST refuse, writing nothing, a relation with two foreign ends (`relation-not-local`) or with a foreign end one of whose ids is not a UUID (`relation-foreign-id-malformed`). When the foreign end's repository is in its boundary, it MUST resolve the end before writing; it MUST refuse, writing nothing, on `target-not-found`; on `id-mismatch`, `revision-unsupported`, `locator-unusable` or `repository-absent` it MUST write and MUST return the outcome to the caller as a warning; on a resolved end whose Type fails `requireSameType` it MUST write and MUST return `foreign-endpoint-type-mismatch` as a warning. When the repository is outside its boundary, it MUST write and MUST return `not-in-boundary` as a warning. It writes only the holder. It checks in this order and returns the first refusal: `relation-not-local`; `relation-foreign-id-malformed`; the holder's own checks as for any relation (the local endpoint, RFC-038 [R13]; the relation type and its `status`); then the foreign end's resolution.
>
> **[R7]** No traversal the specification defines (the `contains` tree, `precedes` chains, `depends-on` closure, the walk of RFC-058, Discovery, container membership) takes a step through a foreign endpoint.
>
> **[R8]** Copying, archiving, exporting, importing, merging and migrating a repository MUST carry `sourceRepositoryId` and `targetRepositoryId` unchanged, except that an operation that gives the copy a new `repositoryId` MUST rewrite every repository id equal to the origin's id as absent. A copy, unpack or bundle load that would place a relation carrying either property into an existing corpus below this RFC's `dataModelRevision` MUST be refused with `revision-too-old`, writing nothing. A validator SHOULD report a stored repository id equal to the holder's at info (`relation-self-repository-id`).
>
> **[R9]** Every test of whether a relation is incident to an instance (the scoped delete cascade of RFC-038 [R22], the dangling-endpoint check, traversal, reads that list an instance's relations, slice closure) MUST compare the relation's endpoint Addresses with the instance's Address in the holder, never the bare `instanceId`. A foreign endpoint is never incident to a local instance.
>
> **[R10]** A read that lists an instance's relations MUST include its cross-repository relations and MUST give each foreign endpoint's repository id and instance id.
>
> **[R11]** *(amends RFC-026 [R6], [R7] and I-153)* A slice producer decides a relation with a foreign endpoint by its local endpoint alone: it MUST carry the relation whole, its repository ids written as [R8] requires for a re-identifying copy, when the local endpoint is in the slice's instance set, and MUST omit it otherwise; it MUST NOT record such a relation in `slice.externalRelationRefs`. Relations with two local endpoints are decided as RFC-026 [R6] and [R7] say.


---

## Schema changes

| Schema file | Change | Effect on existing data |
|---|---|---|
| `relation.json` | Add two optional properties, `sourceRepositoryId` and `targetRepositoryId`, each a string in UUID format. Neither is required; `additionalProperties` stays `false` | None. Every existing relation lacks both and keeps its meaning. Older binaries refuse a corpus at the new revision |
| `relation-type.json` | Descriptions only: `irreflexive` becomes "When true, a relation whose two endpoint Addresses are equal (RFC-049 [R12]) is invalid; an endpoint in another repository is never equal to a local one (RFC-062)". `requireSameType` gains: "On an endpoint in another repository it is checked only when the endpoint is resolved, by `typeId`, and a difference is the warning `foreign-endpoint-type-mismatch` (RFC-062 [R5])" | None. No constraint changes |
| `manifest.json`, `srsj-envelope.json` (`dataModelRevision`) | Description only, as at every earlier revision step: it gains "RFC-062 (cross-repository relation endpoints) is the migration to revision 13 (Change G); a reader that does not support it refuses the corpus as newer; the migration only re-stamps, and refuses a corpus below 13 that already carries either property" | None |
| `manifest.json`, `srsj-envelope.json` (`SliceExternalRef`) | None. A cross-repository relation is carried in the slice, never recorded as a cut ([R11]) | None |

[R2] (at most one foreign end) is a rule, not a schema constraint, because "equal to the holder's id" depends on the manifest, not the relation file. The mirrors in `srs-rust` and `srs-vscode` refresh from the release asset after the spec change merges.

Level test (`rfc-decision-c20fcff8`): every rule is checkable by an implementation holding only the holder, except the resolution in [R4] and [R6], which an implementation checks within its own boundary, the same dependency RFC-049's `locator-unusable` has.

---

## Integration on acceptance (Door 2)

Each amended text, with its replacement:

1. **RFC-038 [R13]**, the clause "`Relation.sourceInstanceId` and `Relation.targetInstanceId` … against the **instance set**" becomes: "`Relation.sourceInstanceId` and `Relation.targetInstanceId`, when that endpoint is local (RFC-062 [R1]), against the **instance set**; a foreign endpoint is not resolved against it (RFC-062 [R4])".
2. **RFC-038 [R22]**, "it MAY declare and delete every incident Relation" gains: "where a Relation is incident when one of its endpoint Addresses equals the deleted instance's Address in the holder (RFC-062 [R9])".
3. **RFC-005 E3** becomes: "If `irreflexive: true`, a Relation whose two endpoint Addresses are equal (RFC-049 [R12]) is invalid. Within one repository this is `sourceInstanceId == targetInstanceId`; an endpoint in another repository is never equal to a local one (RFC-062 D3)."
4. **`requireSameType`**: RFC-005 E4 still reads "If `requireSameSemanticObjectType: true`, both must match", a facet retired by srs-rust#910; the constraint is now defined by its `relation-type.json` description, which gains the sentence in *Schema changes*. E4 itself is not edited.
5. **RFC-026 [R6]** gains, at its end: "A relation with an endpoint in another repository is decided by RFC-062 [R11] instead." **RFC-026 [R7]** gains: "Relations with an endpoint in another repository are never recorded in `externalRelationRefs` (RFC-062 [R11])." **I-153** (`invariant-e054c7e3`) gains the same sentence as [R6]. **RFC-026 Change E**, the first bullet under "The following remain errors regardless of slice status", in full: "Any relation in the slice's relations collection whose `sourceInstanceId` or `targetInstanceId` is not in the slice's instance set *(amended by RFC-038 [R25] — not `instanceIndex`, which is retired per RFC-038 [R2]; I-153)*. (Dangling edges must go into `externalRelationRefs`, not the relations collection.)" becomes: "Any relation in the slice's relations collection whose **local** endpoint (RFC-062 [R1]) is not in the slice's instance set *(amended by RFC-038 [R25] — not `instanceIndex`, which is retired per RFC-038 [R2]; I-153; and by RFC-062)*; a foreign endpoint is not tested (RFC-062 [R4]). (Dangling **local** edges must go into `externalRelationRefs`; a relation with a foreign endpoint is carried by RFC-062 [R11].)"
6. **Invariant 16** (`invariant-016`) gains a note: "With a source in another repository (RFC-062), 'asserting' names the grammatical subject; the claim is made by the repository that holds the relation. The rule is unchanged."
7. **RFC-049 *Relationship to other RFCs***, the sentence "`rfc-decision-4f1e12e5` removed them. They stay removed." becomes: "`rfc-decision-4f1e12e5` removed them. RFC-062 brings back two properties with those names, as the repository components of a relation's endpoint Addresses."
8. **RFC-049 [R11]** gains: "A stored `repositoryId` equal to the holding repository's own id is a local reference; a copy that gives the repository a new id rebinds it by writing it absent (RFC-062 [R8])."
9. The relation mechanism records and the `relation.json` example: the two properties.
10. New: the conformance rules [R1]–[R11]; decision records D1–D4; the codes `relation-not-local` and `relation-foreign-id-malformed` (errors), `foreign-endpoint-unresolved`, `foreign-endpoint-type-mismatch` (warnings), `constraint-unchecked` and `relation-self-repository-id` (info).

The record ids are fixed at fold time, as RFC-049's integration table did.

---

## What breaks

Nothing that exists becomes invalid: no relation in any repository carries either property, absent keeps today's meaning, and within one repository Address equality and instance equality coincide, so D3 changes no existing result. What changes:

1. **Older binaries refuse new corpora.** Once a corpus is stamped at the new revision, a binary that doesn't support it refuses to open it. Every repository migrates by the re-stamp step only.
2. **srs-rust, in one issue on acceptance:** the `Relation` type gains two optional fields; validation exempts foreign endpoints from the dangling check and adds the six codes (five in Revision 11; `relation-foreign-id-malformed` was named in Revision 12); incident-relation lookups (cascade, neighbours, walks) compare Addresses; `relation create` (CLI), `relation_create` (MCP) and the WASM relation binding accept the two ids and apply [R6]; the slice producer applies [R11]; re-identifying copies apply [R8]; the migration step and transport refusal follow Change G.
3. **srs-web and srs-vscode:** relation lists show a foreign end's repository and instance ids ([R10]), and a label where resolvable.
4. **Existing text links are not converted.** The links written as text (Problem 2) stay text. Turning them into relations is curation in each repository with the new write; a mention in prose is not always a link.
5. **A name to watch:** RFC-047 (Draft) uses `bindings[].sourceRepositoryId` for "the authority repository". The two never share an object, but the same name with two meanings is a reading hazard; the RFC-047 rebase (srs#871) should rename its field.

---

## Rationale

**Why a relation, not a string (RFC-049 D3, trigger 2).** The links written as text today are claims between two records: "this interpretation is sourced from that record", "this vignette answers that problem". A Relation is the standard's one construct for a claim between two instances; it is typed, attributable (`createdBy`), checkable, and found by every read that lists relations. A string in a field is none of these, and RFC-049 [R2] makes it inert by design. So the stored form of a cross-repository link is a relation, with Address components for its foreign end (`rfc-decision-c16e9c75`).

**Why the target repository learns nothing.** A back-reference would be a write to a second repository (RFC-049 D6) and a declaration of a neighbour (D5). Inbound links are a read across the boundary.

**Why the strict check is at write time.** Federated knowledge preserves references it cannot follow (RFC-049 [R11]). A write into a repository the operator holds is where a typo is cheap to catch.

**Why slices carry the link whole.** A slice is a closed subset of its origin's *local* content; a foreign end was never part of the origin either, so there is nothing to cut. Recording it as cut would lose its repository.

**Why instances only.** RFC-049 D1's first review trigger asked whether step 2 needs to name a definition (a Type, a Field) in another repository. No use does: definitions travel in packages bound by `packageId` (RFC-044, RFC-047), and every link in Problem 2 is between records or notes. The trigger has not fired.

The other choices are in *Decisions* D1–D4.

---

## Alternatives Considered

### Alt A — Mirror records

Copy the foreign record into the holder as a stub and link to it locally. Rejected: the copy drifts from its origin (SP-34), duplicates one `instanceId` in two repositories, and is the mirror construct RFC-049 left to its own RFC.

### Alt B — An Address-valued Field

Rejected: a second way to state a link between instances beside the Relation (`rfc-decision-2e627ab1`), invisible to every relation read, and in content (RFC-049 [R2]).

### Alt C — A canonical `srs://` string in a field

Rejected by RFC-049 D3 (`rfc-decision-c16e9c75`).

### Alt D — A nested `source`/`target` Address object

Rejected (D1).

### Alt E — Both ends foreign

Rejected (D4).

### Alt F — Only the target may be foreign

Rejected (D4): forward-only storage would need an inverse type for every link whose local end is the target.

### Alt G — Require the foreign endpoint to resolve

Rejected (D2).

### Alt H — `irreflexive` by record identity

Rejected (D3).

---

## Relationship to other RFCs

- **RFC-049 (Implemented)** supplies the Address, `repositoryId`, the boundary, Address equality and the outcome codes; its [R16]/[R17] apply to the holder ([R6]); its "They stay removed" sentence is amended; the outcome `repository-absent`, which [R4] and [R6] name, is added by the RFC-049 revision of the-greenman/srs#1110, and those two clauses take effect with it. This RFC is the first stored construct to hold an Address with a foreign `repositoryId`, as RFC-049's abstract foresaw.
- **RFC-063 (Draft, companion)**, Identity anchors: SRS never interprets `Actor.id`; the identity layer (`identity/`, srs#1108) gives a cross-repository relation's `createdBy` a meaning across repositories through a domain repository. This RFC does not depend on either.
- **RFC-038 (Accepted)**: dangling-endpoint rule narrowed to local endpoints; cascade by Address ([R4], [R9]).
- **RFC-005 (Accepted)**: E3 amended ([R5], D3).
- **RFC-026 (Accepted)**: [R6], [R7], Change E's slice error list and I-153 amended for relations with a foreign end ([R11]); `externalRelationRefs` otherwise unchanged.
- **RFC-046 (Accepted)**: `createdBy` applies unchanged.
- **RFC-058 (Draft)**: its walk already stops at a foreign end ([R7] agrees); its rule A1, "where the reference is written as an Address with a `repositoryId`, it resolves in the repository the Address names", is consistent with Change A.
- **RFC-060 (Draft)**: typed attributes apply to a cross-repository relation as to any other; the attribute Type resolves in the holder.
- **RFC-047 (Draft)**: field-name collision noted (*What breaks* 5).
- **RFC-048 (Draft)**: its endpoint-type facets (`sourceTypeIds`, `targetTypeIds`) follow [R5] on a foreign end: checked only when resolved, a mismatch a warning; `acyclic` takes no step through a foreign end ([R7]); `maxPerSource`/`maxPerTarget` count the relations the holder holds. RFC-048 should state this when it is revised.

---

## What this forecloses

- A relation with both ends in other repositories ([R2]).
- A back-reference or any write in the repository at the foreign end.
- A cross-repository link stored as an Address-valued field or a string the spec reads.
- A repository that is invalid because another repository is absent.
- Treating a local record and a linked record with the same `instanceId` as the same endpoint ([R9]).

## What this leaves open

- Transclusion: showing a linked record from another repository inside a rendered document.
- Restoring a slice's cut relations as cross-repository relations automatically (an RFC-026 amendment).
- Relations whose endpoint is a definition in another repository (RFC-049 D1 trigger 1, not fired).
- Converting existing text links to relations (curation per repository).
- Requiring attribution on a cross-repository relation (ruled out, *Open Questions* 1), and what the actor means across repositories (the identity layer, srs#1108).

---

## Open Questions

**None remain.** The owner ruled on all three on 2026-12-20 (srs-programme vignette ddd4133e). Each ruling confirms the draft's position, so no rule changed.

1. **Must a cross-repository relation carry an actor? Ruled: no.** `createdBy` stays optional, as `rfc-decision-16b20c56` rules ("attribution is never required for validity"). A host serving several repositories should configure a session actor; the identity layer (srs#1108) makes it meaningful across repositories. Not taken: a write-time requirement (`actor-required`), which a hand-written file bypasses and which would be the first operation in the standard to depend on attribution; and a validity requirement, which contradicts `16b20c56`.
2. **Cross-repository `contains` and `precedes`. Ruled: allowed.** Every installed relation type may cross, and traversals stop at the foreign end ([R7]). Not taken: forbidding the structural types, which needs a per-type rule the relation-type definition does not carry. A split of a repository (srs#1108) depends on this: its crossing relations survive only because any type may cross.
3. **Order of the revision steps. Ruled: 13** (2026-12-30, `rfc-decision-0b1a9660`). This RFC's step is revision 13, directly after 12; RFC-058 to RFC-061 (srs#1066) take a later number, at the cost of one more switch-over of every repository when they land. The first ruling, of 2026-12-20, was 14, after a revision 13 kept for RFC-058 to RFC-061; it made finished work wait for unfinished work.

Revisit 1 if cross-repository relations with no actor turn up in a shared repository and nobody can say who made them. Revisit 2 if a client shows a tree or chain as complete when it stops at a foreign end. Revisit 3 if the container redesign has to undo something these relations put in place.
