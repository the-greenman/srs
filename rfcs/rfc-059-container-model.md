> **GitHub issue**: [the-greenman/srs#1074](https://github.com/the-greenman/srs/issues/1074)

# RFC-059: The container model: inside, home, and one nesting edge

**Status**: Draft (Revision 4)
**Affects**: `Container` (`container.json`, `stored-container-entry.json`); container nesting and effective membership (RFC-034 [R2], [R3], [R5], [R7], [R9]); the anchor (RFC-009 I-64; RFC-043 [R1], [R3], [R7], [R18], [R19]); container storage and its diagnostics (RFC-051 [R1], [R14]); unknown content in container files (RFC-038 [R7], [R8], [R24]); the root (RFC-052 [R8]); `ext:slices` (RFC-026 [R5]); RFC-042 [R13]; RFC-009 [DV-Rx1]; RFC-046 [R1]–[R3], [R5], [R6], [R11]–[R13]; RFC-026 [R2], [R8], [R13]; RFC-043 [R5]; the charter decision `rfc-decision-0750c62f`; `namespace` removed from `container.json` (Revision 4); RFC-009 I-63 for a Note anchor (Revision 4). Builds on RFC-013, RFC-029, RFC-043, RFC-046, RFC-051, RFC-052 (all Accepted or Implemented) and on RFC-058 (Draft, the-greenman/srs#1073). Second of four RFCs that take effect together at `dataModelRevision` 13; the siblings are common capabilities (RFC-058, "RFC 1"), the section model (RFC 3), and documents, navigation and browsing (RFC 4).
**Author**: design dialogue draft, from the design approved by the owner on 2026-11-29 ("Containers and sections: one model", version 7, parts B, G1, H and K) and the owner's rulings of the same day
**Date**: 2026-11-29

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-11-29 | Initial draft |
| 2 | 2026-11-29 | Review round 1 (7 blocking, 21 should-fix). Migration: the home rules are restated in two steps over *settled* containers, so a home never depends on the round in which it was looked at; clashing derived names all take the suffix; an anchor below top level, and a declared edge that cannot become a home, are reported and left. RFC-042 [R13] is quoted as now in force. RFC-009 [DV-Rx1] and RFC-046 are added to the amended rules. `container-retired-key` no longer stops a load. `boundaryHome` is provenance, not a reference. `tree` is defined as a set, so a loop cannot make it endless. Setting an anchor on a nested entry is refused. Terms added. |
| 3 | 2026-11-29 | Review round 2 (3 blocking, 19 should-fix). Blocking: an anchor that names no instance may be removed, so a dangling anchor has a remedy; a `home` that names no container leaves the container detached, by one definition used everywhere; a head with no `name`, or an ill-formed one, is an error that does not stop a load. Also: another inside of the same record is not a candidate home, so two insides of one record no longer block each other in the migration (muDemocracy: one home fewer, 84); void declared edges are discarded first; clashing suffixed names take the whole id; a retired key is dropped only by an edit of the head; the amendment of RFC-026 is numbered and quoted; points for RFC-058 at the freeze are listed. The review loop stops here by instruction, at two rounds; the should-fix items not taken are listed in the pull request. |
| 4 | 2026-12-10 | Executes three rulings of the owner's session of 2026-12-09 (srs-programme#752); no new normative meaning. **Any instance may be an anchor** (`50f4761d`): the ban on a Note anchor is removed, a Note that anchors takes its path by the first case like a Record, and a note-anchored container is untyped for RFC-009 I-63 (184 note-anchored containers in use: srs-programme 110, the-organization-context 15, muSrs 59). **`namespace` is retired** (`74e9dd36`): Change A3 now removes it from `container.json` at revision 13 and the migration drops the stored values; [R1], [R23], [R28], [R32], the migration table and the schema changes follow. **The anchor is the context of a container's meaning, and its home is where it is placed** (`a361e33d`): Open Question 3 is answered as written (F4 and [R21] stand). Open Questions 2 and 3 are closed by citation; Open Questions 1 and 4 stay open. |

---

## Charter alignment

**Cell(s):** cell:containment, cell:versioning, cell:succession, cell:governance, cell:attribution, cell:portability, cell:description, cell:reference, cell:conformance, cell:repository
**Decision mode:** complicated

The mode is complicated, not complex, because the complex decisions were taken by the owner on 2026-11-29: one nesting edge that the child declares; the anchor has one job; only containers have a home; the migration never asks; a container is edited in place, for now; a container carries `createdBy`; a container carries unknown content. This RFC applies those rulings and the standing decisions below. Where it had to choose, the choice is in Rationale, and what needs the owner is in Open Questions.

**Governing cell preference:**

- Containment, *declaration over location*: aligned. Nesting is declared in one field, `home`, on the container it describes. It is no longer inferred from where an anchor happens to be listed.
- Conformance, *one way over many*: aligned. Nesting has three forms today (`childContainerIds`, a match on the anchor, and `contains` for navigation). It gets one.
- Description, *one name over many*: aligned. A container has one `name`, with one job: its segment in a path. `containerType`, a second name for what the anchor's Type already says, goes.
- Reference, *declared strength over convenient reach*: aligned. `home` is a lineage reference (RFC-058 [R2]). A name in a path is a keyed reference (RFC-058 [R6]).
- Attribution, *stated over assumed*: aligned. `createdBy` is stated or absent, never inferred. A home set by the migration is stated in the migration report.
- Portability, *preserve over recognize*: aligned. A slice records the one edge it cuts. A container file carries content the reader does not recognise.
- Repository, *catalog over circumstance*: aligned. The lookups an implementation needs are computed from the container heads, which are the declared catalog. Nothing is read from a directory's shape.
- Versioning, *increment over edit*; Succession, *successor over overwrite*; Governance, *migration over drift*: **the opposite pole is taken, as a stated reversal** (Change G, rule [R28]). A container is edited in place, has no successor, and its values change without a migration. The reversal rule (`rfc-decision-2ac33212`) requires the decision, the test and the consequence; all three are in Change G.

**Axis preference:**

- Axis 6–12 Containment↔Portability, default pole Portability: taken. Everything this RFC lets a container hold is carried by an archive and by a slice (Change J).
- Axis 1–7 Versioning↔Reference, default pole Semantic Integrity: taken for meaning. The reversal above covers arrangement only, and its test is that nothing it lets an edit change makes a claim about a record.
- Axis 5–11 Succession↔Conformance, default pole Reliability: taken. The old forms are replaced once, at one declared boundary (revision 13), by one migration, and the charter decision that changes gets a successor record.
- Axis 4–10 Attribution↔Repository, default pole Office over Testimony: taken. `createdBy` is testimony and never authority. A stored `home` is office: it is declared data, whoever set it.
- Axis 3–9 Description↔Governance, default pole Shared Coherence: taken.
- Axis 2–8 Identity↔Assertion, default pole Evolution: taken. This is a breaking change before the first full public release.

**Decisions consulted:** rfc-decision-cce3c00e, rfc-decision-0750c62f, rfc-decision-0118e938, rfc-decision-cd27c096, rfc-decision-8aed3412, rfc-decision-c8704763, rfc-decision-2e0cd70a, rfc-decision-16b20c56, rfc-decision-8948e43f, rfc-decision-5f8204bc, rfc-decision-2a1e1590, rfc-decision-53635966, rfc-decision-4f1e12e5, rfc-decision-9ee14517, rfc-decision-7caca3a1, rfc-decision-e99a9437, rfc-decision-c20fcff8, rfc-decision-4431046e, rfc-decision-8cb73c61, rfc-decision-55267714, rfc-decision-b8f16d46, rfc-decision-093f995d, rfc-decision-ff8d06ee, rfc-decision-2ac33212, rfc-decision-2e627ab1, rfc-decision-5dda6635

**Contradictions found:** Two, both already ruled by the owner, so neither is a new question.

- `rfc-decision-0750c62f` says nesting is declared through `childContainerIds`, and that there is "one tree, with named scopes over it, not two trees". The owner approved a successor on 2026-11-29 (design decision D1). Its text is drafted in Change L, to be recorded when the four RFCs are accepted. `rfc-decision-8aed3412` and `rfc-decision-cd27c096` rest on the same two clauses. The approved design has them superseded by the section model and by navigation; RFC 3 and RFC 4 carry those successors.
- RFC-038 [R7], as amended at its Revision 18, lists containers among the places where an unrecognised key "remains a schema failure". `rfc-decision-2e0cd70a` gives content the opposite contract. The owner ruled on 2026-11-29 that a container carries unknown content. Change I amends the four rules that require refusal (Door 3).

`rfc-decision-0118e938` is **not** contradicted. It closes the Container's plane: no semantic data may be added to the Container schema. The three properties this RFC adds or re-purposes are argued against it in the layer test below.

**One-way-per-goal:** Each goal here already has more than one mechanism. This RFC collapses them and adds no parallel one. *Which container is nested in which*: `childContainerIds`, the anchor match and `contains` become `home`. *What a container is*: `containerType` and the anchor's Type become the anchor's Type. *Who made it*: nothing today; `createdBy` in the one shape RFC-046 defines, not a new shape. *What an unknown key does*: the contract of `rfc-decision-2e0cd70a`, not a container-only variant. The lookups of Change E are computed from the heads and are not a second store.

**Layer test:**
- Which layer owns this? The Container is in the EXPRESSION plane, selection layer (`rfc-decision-0750c62f`, `rfc-decision-0118e938`). `home` says where one selection is placed among the other selections. `name` is the label by which a selection is found in that placement. Both are data about the arrangement of selections, which is this layer's own subject. Neither says anything about a Record. `createdBy` is attribution of the container itself, of the same kind as the `createdAt` and `updatedAt` the schema already holds; no rule of the standard reads it (RFC-046 [R8]). So none of the three is semantic data, and no crossing is declared or needed. Meaning that must sit on a container still sits on its identity record, where Fields live.
- Consume or clone downward? Consume. A container names Records by id (its entries, its anchor, its identity record). It copies nothing from them. Removing `containerType` removes the one place where the container held a copy of something a lower layer owns (the name of the anchor's Type).
- Does the layer below stand alone without this? Yes. Every Record, Note and Relation is complete and valid with no container at all. `contains` and `precedes` are untouched.

**The three reviewer questions of 2026-11-29:**
- Axis test (`rfc-decision-093f995d`). "This container is in that one" is a property of the axis between two containers. `childContainerIds` stored it on the parent pole, as an unordered set apart from the outline, and it is removed. `home` also stores it on a pole, the child, **on purpose**: one field can hold one value, so "at most one home" is a matter of shape and needs no check. *Position* stays on the axis object, where it belongs: it is the home's outline entry for the child's anchor. `containerType` was a property of the anchor's Type stored on the container, and is removed. `name` and `createdBy` are properties of the container itself.
- Same form (`rfc-decision-ff8d06ee`). `createdBy` has the Actor shape and the rules of RFC-046, unchanged. Unknown content has the contract of `rfc-decision-2e0cd70a`, unchanged. `home` is a lineage reference and the container filter is RFC-058's. Differences in form kept on purpose, each stated where it occurs: (1) a container has no version and no successor (Change G); (2) a Relation cannot name a container, so nothing can be asserted about one (RFC-034 I-20, kept; see *What this RFC does not do*); (3) a stored entry file has no `meta`, where a head and a Record have one (Change I); (4) a container carries no `namespace`, where a definition is named by `namespace` and `name` together: a container is named by its place, and a definition by who published it (A3); (5) the unknown-key warning has one identifier for instances and another for containers, because the existing identifier says "instance" and a container is not an instance (Change I).
- Reversal (`rfc-decision-2ac33212`). One, on the Fire column, stated in Change G with its test and consequence.

---

## Abstract

A container today is nested in another in three ways at once, carries a free-text kind beside its anchor's Type, has no attribution, and stops a repository loading if its file holds one key the reader does not know. This RFC gives a container one nesting edge that it declares itself (`home`), one job for its anchor (the container is an *inside* of the anchor record), a `name` that is its segment in a path, and `createdBy`. It removes `childContainerIds` and `containerType`. It defines the scope `tree` that RFC-058 uses, the operations that touch more than one container, what a slice and an archive carry, and the container part of the single migration to `dataModelRevision` 13. Until that revision nothing here is in force.

---

## Motivation

### Problem 1 — Nesting has three forms, and they disagree

RFC-034 added `childContainerIds` so that nesting is an authored decision. In practice authors seldom wrote it. In the three corpora measured for this RFC (the specification, srs-programme and muDemocracy, all at revision 12):

| | spec | srs-programme | muDemocracy |
|---|---|---|---|
| Containers | 20 | 148 | 133 |
| Nesting edges declared in `childContainerIds` | 0 | 15 | 19 |
| Nesting visible only because a container's anchor is listed in another container | 9 | 155 | 86 |

Rendering and navigation place a container by its anchor. Scope, export and membership tests read only the declared edges. So a container can be shown inside another and be outside its scope. Navigation below the root uses a third thing, the `contains` Relation.

### Problem 2 — The anchor has three jobs

The anchor names the record whose Type types the container (RFC-009), links a record to "its section container" (RFC-043 [R19]), and places the container where that record is listed. RFC-043 [R19] also treats two containers on one anchor as a fault (`section-container-ambiguous`). Real records have more than one inside: a meeting has an agenda and its minutes.

### Problem 3 — `containerType` is a second name for what the anchor already says

It is a free string. RFC-009 I-64 soft-deprecated it. It is set on 10, 14 and 37 containers in the three corpora, with 2, 3 and 10 distinct values. It changes behaviour only as a fallback for choosing a View and a document title.

### Problem 4 — A container has no attribution, no stated rule of change, and no path

Records, Notes and Relations carry `createdBy` (RFC-046). A container does not. Nothing says whether changing a container's outline is an edit or a new version. A container has a `name` on 0, 33 and 19 of the containers measured, and nothing says what the name is for.

### Problem 5 — One unknown key in a container file is fatal

`rfc-decision-2e0cd70a` says unknown content in a repository's data "never fails a load". RFC-038 Revision 18 applied that to Records, Notes and Relations and left containers out by name. A container head or entry written by a newer or a different tool stops the whole repository loading.

---

## Proposed Changes

Terms used below.

- A **head** is a container's own file, `containers/<containerId>/container.json` (RFC-051). An **entry** is one line of a container's outline: one instance, with its order and depth (RFC-043). The **outline** is the ordered list of entries, `memberInstanceIds` in the logical form. A **top-level** entry is one with no parent entry (depth 0).
- An **instance** is a Record or a Note. **Refused** means: the implementation reports an error and writes nothing.
- A **lineage reference**, a **keyed reference**, the scopes **`entries`** and **`tree`**, and the **container filter** are defined by RFC-058 (Changes A, C and B4; rules [R2], [R6], [R13], [R16]–[R19]). This RFC uses them and does not restate them.
- The **approved design** is "Containers and sections: one model", version 7, approved by the owner on 2026-11-29 and held in the srs-programme repository. The **rollout ledger** is the-greenman/srs#1060; its **approved list of differences** is the closed list of ways output may differ after the migration.
- The **session actor** is the Actor the host gives an implementation for a session (RFC-046 [R4]).
- The **logical form** of a container is the one object an adapter presents, with the outline as the list `memberInstanceIds` (RFC-043). The **stored form** is the head and one file per entry (RFC-051).
- A **Composition** is the stored definition of a rendered document: a list of sections (`ext:views-l2`).
- An **additive merge** brings instances and containers from another repository into this one without removing anything.
- The **Pattern Grid** is the charter's table of twelve cells; its **Fire column** is the three cells about change: Versioning, Succession and Governance. **Door 3** is the charter's name for amending a rule of an accepted RFC by a revision of that RFC (`rfc-decision-e99a9437`).
- **D1**, **D3**, **D4** and **D13** are decisions of the approved design, all made by the owner: a successor to the charter decision on containers (D1); the child declares the nesting edge (D3); only containers have a home (D4); a record may have several insides (D13).
- The **comparison** is the rollout's tool that renders every corpus before and after the migration and reports each difference. **Ledger units** are the rollout's steps: unit 3 stages schemas, unit 4 prepares the engine, unit 6 migrates each corpus on a copy.

### Change A — The container and its properties

A container is a named, declared selection of instances, written as an outline. That does not change. Its properties from revision 13:

| Property | Required | Meaning | Change |
|---|---|---|---|
| `containerId` | yes | The container's id. Never an instance id, never an end of a Relation (RFC-034 I-20). | none |
| `name` | yes | The container's segment in a path (Change C6). | **now required, with a fixed form and a new job** |
| `title` | yes | The label a person reads. | none |
| `description`, `tags` | no | As today. | none |
| `namespace` | no | Retired: removed at revision 13 (A3). | **removed** |
| `memberInstanceIds` | no | The outline (RFC-043), stored as one file per entry (RFC-051). | none |
| `anchorInstanceId` | no | The instance, a Record or a Note, this container is an inside of (Change B). | **one job** |
| `home` | no | The id of the container this one is nested in (Change C). | **new** |
| `identityInstanceId` | no | The record that says what this container is for (A4). | none |
| `createdBy` | no | The Actor that created the container (Change H). | **new** |
| `createdAt`, `updatedAt` | no | As today. | none |
| `meta` | no | The sanctioned place for content the standard does not define. | none |
| `childContainerIds` | | | **removed** |
| `containerType` | | | **removed** |

**A1. What is removed.** `childContainerIds` is replaced by `home` (Change C). `containerType` is replaced by nothing: what a container is, is the Type of its anchor, and a container with no anchor is found by its tags (RFC-058 B7). `namespace` is removed too (A3). A revision-13 head that still holds either of the first two keys is an error, not unknown content to be carried (rule [R1]): carrying `childContainerIds` would keep a second nesting edge in the file.

What this forbids: a container with two parents. RFC-034 allowed "overlapping scopes"; no corpus uses one (no container is declared by two parents). What it costs: `container list` can no longer filter by a kind string, and the two uses of `containerType` as a fallback (View choice, document title) must be written in the Composition, which RFC 3 defines.

**A2. `name`.** A name is one or more characters from `a`–`z`, `0`–`9`, `-`, `.` and `_`, and its first character is a letter or a digit. So it never holds `/`, a space or an upper-case letter, and it is never `.` or `..`. Names are compared as exact strings. All 52 names stored today fit this form.

Two containers with the same home must not have the same name. Two detached containers (C3) must not have the same name. The root is in neither set.

Where a name is needed and none is given (the migration, and a create or copy that gives none), it is **derived from the title** by one rule: put the title in Unicode NFKD; remove every character of general category Mark; change `A`–`Z` to `a`–`z`; replace each longest run of characters outside `a`–`z` and `0`–`9` by one `-`; remove a `-` at the start and at the end; if nothing is left, use `container`. If that name is taken in the set it must be unique in, append `-` and the first eight hexadecimal digits of the `containerId`, in lower case; if that is also taken, append `-` and the whole `containerId`, in lower case, instead. The title "Wave 5 — Read as a human" gives `wave-5-read-as-a-human`.

Consequence: every container has a path segment, so every nested container has a path. The cost is that a title in a script with no letters `a`–`z` derives the name `container` and then an id suffix; such a container should be given a name by hand.

**A3. `namespace` is removed.** `namespace` is removed from `container.json` at revision 13, and the migration drops every stored value (`rfc-decision-74e9dd36`, *A property nothing has used is retired*: nothing in a path, in uniqueness or in any rule here reads it). The migration drops 52 values in the three corpora (33 in srs-programme, 19 in muDemocracy), each beside a `name` that already says what the container is; it asks no question and reports the count (K3). The clerk's charter command, which still writes a container `namespace`, is a separate change.

**A4. `identityInstanceId` stays a separate pointer, unchanged.** The owner left this to this RFC. The evidence:

- In the three corpora, 195 containers set `identityInstanceId`. In 183 it equals the anchor. In 12 it differs, and **all 12 are containers with no anchor**: two of the three roots, and ten loose collections (eight in srs-programme, two in muDemocracy) in which the identity record is the first top-level entry. The same holds in every one of the eleven repositories served on the owner's machine: no container anywhere sets the two pointers to different records. (The approved design counted 241 of 269 over a wider set of corpora; the pattern is the same.)
- The root's rules name this pointer and nothing else: on the root it names the repository's identity record, a Record of Type `com.semanticops.core/purpose` (RFC-029 I-87), which is a top-level entry with nothing under it (RFC-043 [R2]) and is left out of navigation (RFC-013 [R4]); it can be reassigned without changing any id (RFC-013 [R8]); setting the root does not change it (RFC-052 [R8]).
- The charter names it: a Container "carries no meaning of its own: its identity record is the semantic carrier" (`rfc-decision-0750c62f`), and meaning that must sit on a scope sits on "the scope's identity record, where Fields live" (`rfc-decision-0118e938`).

The two pointers answer different questions. The anchor says what the container is an inside *of*. The identity record says what the container is *for*. For most insides the answer to both is the same record, which is why 183 are equal. Two things make folding them wrong. First, the ten loose collections and two roots have a purpose record and are not the inside of anything; if the identity pointer became the anchor, they would become insides, and the migration would then give eight of them a home they never declared (their identity record is listed in exactly one other container). Second, a record may now have several insides (Change B), and an agenda and a set of minutes on one meeting may each want their own statement of purpose.

So nothing about `identityInstanceId` changes: not its meaning, not RFC-013 [R3] and [R8], not the root's rules. The cost is that 183 containers store one id twice. The alternative is in Open Question 1.

### Change B — Inside: the anchor's one job

> An **inside** of record X is a container whose `anchorInstanceId` is X.

That is the anchor's whole meaning. The anchor does not place the container (Change C does), does not find nested containers (Change D does), and gives no title.

**B1. A record may have several insides.** A meeting has its agenda and its minutes. They are told apart by the containers' names, and wherever the insides of one record are listed they come in name order (code point by code point; two with one name, which can happen only in different homes, by `containerId`). Nothing limits their number, so nothing is checked: the diagnostic `section-container-ambiguous` of RFC-043 [R19] is withdrawn. The system is a graph; a record with two insides is not a fault to be repaired so that a tree is simpler (`rfc-decision-5dda6635`). muDemocracy has one such record today, the root's anchor, which also anchors "muDemocracy — where to start".

What this forbids: "the section container of a record" as a single answer. A caller that wants one of several insides names it (by id, or by name).

**B1a. Any instance may be an anchor.** A Record or a Note may anchor a container (`rfc-decision-50f4761d`). A Note anchors as context without a Type, and its anchor is fixed like any other (B4). A container anchored on a Note is untyped for the record-typing rules of RFC-009 (I-63, I-145): there is no Type to read, so none is read. In the three corpora 184 containers in use are anchored on a Note (srs-programme 110, the-organization-context 15, muSrs 59); without this rule the draft would have left them invalid or unplaced at revision 13.

**B2. The anchor is a top-level entry of its own container.** This is true of every anchored container in the three corpora (241 of 241). From revision 13 it is a rule: an anchor that is an entry with a parent is an error. An anchor that is not an entry at all is already an error (RFC-043 [R3]; code `container-pointer-unresolved`, RFC-051 [R14]).

**B3. What "the inside shown under the record" leaves out.** A container can be shown in two ways. *In its own right* (as a document, or as a page), its anchor is an ordinary entry and is shown where it stands. *Under the record* (RFC 3 defines when a section shows a record's inside beneath it), the record is already on the page. Then the anchor's own entry is left out, and every entry beneath it moves up one level, exactly as the promoting removal of RFC-043 [R7] does. Nothing is written: this is a removal for the reader only, like a filter's. Every other entry is shown.

**B4. The anchor is fixed.** Changing an anchor to another record, or removing it, makes a different container, because it changes what the container is an inside of. No operation does that (Change F4, Change G). The record-typing rules of RFC-009 that read the anchor (I-63, I-145) are unchanged; whether the anchor's Type still chooses a View is RFC 3's subject.

### Change C — Home, root, detached, unplaced, path

**C1. `home` is the one nesting edge.** `home` holds one container id. Container D is **nested in** container C when D's `home` is C. D is *nested in C at any depth* when C is reached by following `home` from D one or more times. There is no other nesting edge: not the anchor, not a Relation, not an overlap of entries.

Because `home` is one field, a container has at most one home. No rule keeps it so.

`home` is a lineage reference to a container in the same repository (RFC-058 [R2]). It is written as the bare id and never as an Address: a home in another repository cannot be written. A `home` that names no container nests the container in nothing. It is an error (C5), and until it is repaired the container is detached (C3).

**The child declares the edge.** RFC-034 had the parent declare it, so that anchoring a new container on a record which a loose collection merely lists would not silently enlarge that collection. That reason stands, and `home` answers it differently: the new container *names* the container it enlarges. Creating a container with `home: P` does enlarge P's scope without editing P. Change F and rule [R16] say what an implementation must check and report when that happens.

**C2. The root.** The root is the container `manifest.rootContainerId` names (RFC-052). The root has no home.

**C3. Detached.** A container that is not the root and is nested in no container is **detached**: it has no `home`, or its `home` names no container. With no `home`, that is valid; it is reported as a warning and never as an error. (With a `home` that names nothing, the error of C5 is reported and the warning is not added to it.) A detached container is still a container of the repository: it is in the scope `repository`, it can be listed (RFC-058 container filter, `detached: true`), and a container may have it as a home.

**C4. Position, placed, unplaced.** A container does not store where it sits in its home. It sits **where its anchor is listed**: the **position** of a container D in its home H is H's outline entry for D's anchor. Order and depth come from that entry. D is **placed** when its `home` names a container, it has an anchor, and the anchor is an entry of that container. D is **unplaced** when its `home` names a container and it is not placed: it has no anchor, or its anchor is not an entry of its home. That is valid, with a warning. Several insides of one record in one home share that record's position and are ordered by name.

A position is never worked out from anything else: not from the title, not from a creation time, not from the order of files. Where an unplaced container is shown is RFC 4's subject (the approved design lists it under "Also here").

Consequence of putting the relationship in two places (the edge on the child, the position in the home's outline): removing an entry from H can leave a child unplaced, and nothing is stored on H to stop it. Change F2 makes every operation that can do this say so.

**C5. What is an error and what is a warning.**

| Condition | Result | Code |
|---|---|---|
| `home` names no container of the repository | error | `container-home-unresolved` |
| Following `home` from a container returns to it (a loop; a container that is its own home is the shortest) | error, on every container of the loop | `container-home-loop` |
| The root has a `home` | error | `container-root-home` |
| Two containers with one home have one name; two detached containers have one name | error, on each | `container-name-clash` |
| The anchor is an entry with a parent | error | `container-anchor-not-top` |
| A head has no `name`, or one that is not of the form of A2 | error | `container-name-invalid` |
| A head holds `childContainerIds` or `containerType` | error | `container-retired-key` |
| A container is detached | warning | `container-detached` |
| A container is unplaced | warning | `container-unplaced` |

The seven errors do **not** stop the repository loading. Each is repaired by an edit of one head or one entry through the ordinary operations (Change F), which is the treatment RFC-051 [R14] already gives `container-pointer-unresolved`. A merge in git can produce any of them, and a repository that could not be opened could not be repaired with the tools. A retired key is never read as a nesting edge or a kind, and the next operation that edits that head leaves it out and says so. A head with no usable name is the commonest product of a merge from a branch that was not migrated (249 of the 301 heads have no name today); it loads, the container has no path and is in no set of names until it is named (F3), and everything else about it works. Any other failure of a head against its schema (a `home` that is not a UUID, a `title` that is missing) stays `container-schema`, fatal, as RFC-051 [R14] has it: that is a damaged file, not the meeting of two valid states.

What a read returns while an error stands. A container on a loop is nested in its `home` as stored, so `tree` of any container of the loop holds the entries of all of them (Change D); it is placed or unplaced by C4 as usual. A container on a loop, or whose home chain leads into one, has no path. A container whose `home` names nothing is detached. A `home` on the root is ignored by every read. Where two containers clash by name, a path through that name resolves to neither and the read is refused, naming both.

Two warnings are never errors, by the owner's ruling: "A migrated repo should warn if a container has no home, but it should be possible to update the repo safely after migration."

**C6. The path of a container.** A container's **path** is the list of names met on the way down to it. For a container whose home chain ends at the root, it is the names of the containers below the root, in order, ending with its own; this is a **rooted** path, and the root's own rooted path is the empty list. For a container whose home chain ends at a detached container, it is the names from that detached container down, ending with its own; this is a **detached** path. A container on a loop, or whose chain leads into one, has no path, and neither has a container with no usable name.

By the uniqueness of names (A2), a path together with its kind names at most one container. Each name in a path is a keyed reference that resolves only among the containers nested in the one before it (RFC-058 [R6]). How a path is written as text, and how a rooted path is told from a detached one in writing, is RFC 4's subject.

**C7. When a record has a path.** Only containers have a home. A record has none, and a record has a path only when it has one obvious place:

1. if the record anchors exactly one container, its place is that container;
2. if the record anchors no container and is an entry of exactly one container, its place is that container;
3. otherwise it has no path.

A record's path is its place's path with the record's `instanceId`; if its place has no path (a loop), the record has none. A record that is an entry of several containers and anchors none, or that anchors several, has no single path; it is reached through any container that lists it. So giving a record a second inside (by creating one, or by copying its first) takes its path away. A Note that anchors takes its path by the first case, like a Record (B1a). A record's path is worked out on each read. It is never stored, it is not a reference, and it changes when the record is listed somewhere else. Nothing may identify a record by its path.

### Change D — The nesting edge of `tree`, and what changes with it

RFC-058 defines the scope `tree` of a container C as the instances in `entries` of C and of every container nested in C at any depth, and says the nesting edge is defined here ([R16], [R19], C2). It is `home`:

> Let S be the smallest set of containers that holds C and holds every container whose `home` is in S. `tree(C)` is the entries of the containers in S.

In a valid repository S is C and everything nested in it at any depth. The definition is a set, so it is finite and has one answer even where validation would report a loop; an implementation reaches it by visiting each container once (RFC-058 [R19]). RFC-058 C2 says this RFC "guarantees" the edge makes no loop. More exactly: a loop is an error that validation reports ([R8]), operations refuse to make one ([R20]), and a merge can still bring one in. RFC-058's wording should say "reports a loop as an error" when the two drafts are frozen together.

This replaces RFC-034's `effective(C)`, which followed `childContainerIds`. Listing a record never enlarges a scope: a container whose anchor is an entry of C, and whose home is not C, is not in `tree(C)`.

`tree(C)` is the same set as `effective(C)` wherever every nesting was declared and nothing else is given a home. It **grows** wherever the migration sets a home that was not declared. It can **shrink** only where a declared edge cannot become a home: a child declared by several parents (it gets one home, or none), the root listed as a child, an edge that names no container, or an edge on a loop. The three corpora have none of these, so nothing shrinks in them; the report lists any that occur (Change K3). Every consumer of effective membership changes in the same way, and each is stated here as a difference:

| Consumer | Today | From revision 13 |
|---|---|---|
| Export of a slice (RFC-026, RFC-034 [R9]) | the boundary container, its `childContainerIds` descendants, and their entries | the boundary container, every container nested in it at any depth, and their entries (Change J). A container shown inside the boundary by its anchor but never declared is now carried. |
| `find` with a container (RFC-012 `containerId`; RFC-058 scope `tree`) | `effective(C)` | `tree(C)` |
| Membership tests ("is X in C", "which containers hold X in their scope"; RFC-034 [R5], Change D) | `effective(C)` | `tree(C)`. "Which containers list X" is a different question, answered by the container filter's `lists` (RFC-058), over entries alone. |
| A write restriction on a container (an implementation may confine a session's writes to one container; srs-rust's MCP server calls this its write guard) | the container and its declared children | C and the containers nested in it. The head written must be inside, and setting a `home` also counts as a write to the old home and to the new one ([R16]). A confined session can therefore create a container only with a home inside, and cannot copy a container (a copy is detached) or remove a home. |

This is line 11 of the approved list of differences: "A container's scope follows `home`. It grows wherever a home is set and was not declared before, for export, for `find --container` and for membership tests. Each case is in the migration report." Change K gives the counts: the scope of 1, 12 and 14 containers grows in the three corpora, and the root's scope grows from its own 10, 10 and 8 entries to 551, 2,273 and 1,340 instances.

What is lost. RFC-034 noted that `effective(C)` "is computable from `C` and its declared descendants alone". `tree(C)` is not: the children of C are found by asking which containers name C. Change E states what an implementation must be able to answer.

### Change E — The lookups an implementation must answer

`home` and the anchor are both stored on the child. So two questions are reverse lookups: *which containers are anchored on record X* (its insides), and *which containers have C as their home* (its children). The standard requires the answers and says nothing about how they are produced.

An implementation must be able to give, for any repository it has loaded:

1. for a record X, the containers whose anchor is X, in name order;
2. for a container C, the containers whose home is C;
3. for a container, its home, its anchor, its name, and whether it is the root, detached, placed or unplaced;
4. for a container C and a name, the container nested in C with that name; and for a name alone, the detached container with that name. Where two containers clash by name the answer is neither, and the read is refused naming both.

Each answer is **computed from the container heads and the manifest**, which are the declared catalog, with one exception: "placed" also reads the home's entries. An answer must agree with the heads as they are when the read is made, so it reflects every write that has completed. If an implementation keeps the answers in a stored form, that form is a cache: it is not part of the repository, it does not travel in an archive or a slice, and where it disagrees with the heads, the heads are right.

### Change F — Operations: what each writes or refuses

The parent stores nothing about the child, so nothing is stored twice. These operations touch more than one container and each needs a rule. **Every operation reports everything it writes**: each head written or removed, each entry written or removed, and each container that became detached or unplaced because of it. A refused operation writes nothing and says why.

**F1. Delete a container that is a home.** Refused while any container has it as home (`container-has-children`, naming them), unless the caller asks to detach them. Then each child's `home` is removed, each child is reported as now detached, and the container is deleted. If detaching would give two detached containers one name, the whole operation is refused and names the clash. Deleting the root stays refused (RFC-052 [R6]).

**F2. Remove an entry that is a child's anchor.** Three operations can remove an entry from a container H: removing a member, the cascade of a record delete, and repair. If the record removed anchors a container whose home is H, that container loses its position. The operation is **allowed**, and its result carries a warning naming each container that became unplaced. (Removing the anchor's entry from the anchored container's *own* outline is a different case and stays refused: RFC-043 [R7], `arrangement-pointer`. So a record that anchors a container still cannot be deleted while the container exists.)

**F3. Set `home` or `name`.** Setting `home` to P is allowed when P is a container of the repository, is not the container itself, and following `home` from P never reaches the container. Setting `name` is allowed when the new name has the form of A2 and is free in the set the container is in. A change of `home` is refused when the container's name is already taken in the new home. Removing `home` is allowed and makes the container detached; it is refused when the name is taken among the detached containers. Setting a `home` on the root is refused. The result states the old and the new home and whether the container is now placed.

**F4. The anchor.** A container with no anchor may be given one, once. If the record is already a top-level entry, only the head is written. If it is not an entry, the operation adds it as the last top-level entry. If it is an entry with a parent, the operation is refused (`container-anchor-not-top`): the caller moves the entry to the top level first, because where it goes is the caller's choice. An anchor that is set is not changed to another record and not removed (`container-anchor-fixed`). There is one exception, so that a broken container can be repaired: an anchor that names no instance of the repository (the record is gone, for example after a merge) may be removed, and the result says so. A caller who wants the same entries on another anchor creates a new container. The result of setting an anchor states whether the container is now placed.

**F5. Set the root.** The new root must have no `home`; a container that has one is refused (`container-root-home`), and the caller removes its home first. The manifest's `rootContainerId` is the only thing written (RFC-052 [R8], unchanged). The old root then has no home and is not the root, so it is detached, and the result says so. If the old root's name is taken among the detached containers, the operation is refused; the container being promoted leaves that set first, so it is not counted.

**F6. Copy a container.** The copy gets a new `containerId`, the source's entries (RFC-051 [R1]), anchor, title, description, tags, identity pointer, `meta` and unknown content. It gets **no `home`** and no children: containers nested in the source stay nested in the source. So the copy is detached until someone places it. Its name is the one the caller gives, or the source's name if that is free among the detached containers, or else a derived one (A2). Its `createdBy` is the session actor: a copy is a new container. A copy of an anchored container is a second inside of the same record, so that record no longer has a path (C7).

**F7. Create a container with a `home`.** The home is checked as F3 checks it. The name is given by the caller or derived from the title; a name the caller gives that is ill-formed or taken is refused, not replaced. `createdBy` is the session actor. If an anchor is given, the anchor's entry is written in the same operation; it is the container's only entry. The result says whether the new container is placed.

**F8. Merge.** Two branches in git that give one container two different homes conflict in one field of one file, which git reports. A loop, a name clash or a home that no longer exists, made by a merge that git accepted, is found by validation (C5) and repaired by F3. When containers are brought in from another repository (an additive merge), a container whose home is in the target neither before nor after the operation arrives with its `home` removed: detached, with a warning, and reported. A container that would clash by name with one already there is refused and named; nothing is renamed without the caller asking.

**F9. Slice, bundle, archive.** Change J.

### Change G — The reversal: a container is arrangement, and arrangement is edited

Records change by increment. A Record's meaning is fixed at a Type version, a changed statement is a successor, and the whole repository changes form only through a migration. Those are the preferences of the Fire column: *increment over edit*, *successor over overwrite*, *migration over drift*.

A container takes the opposite pole on all three, and this is one reversal, not three.

**The decision.** *A container is edited in place.* Its outline (which instances it lists, in what order, at what depth), its `home`, its `name`, its `title`, `description`, `tags`, identity pointer and `meta` change by edit. A container has no version. It has no successor: a Relation cannot name a container (RFC-034 I-20), so `supersedes` cannot. A change to a container's values needs no migration.

**The test.** An edit in place is allowed for what makes no claim about the records. A container "carries no meaning of its own" (`rfc-decision-0750c62f`); order, depth, listing, home and name are arrangement (RFC-043 [R5], [R13]). The **anchor is excepted**: it says what the container is an inside of, so changing it makes a different container (B4, F4). And the reversal covers a container's *values*, never its *form*: a change to which properties a container may hold, or to what one means, is a change to the standard and goes through `dataModelRevision` and a migration, as this RFC does.

**The consequence.** A container's history is not in the repository. It is in git, where a repository is kept in git, and nowhere otherwise. Nothing in the standard can answer "what did this outline list last month" or "who moved this entry". A reference to a container (a `home`, a document part) always means the container as it is now.

**What crosses the boundary keeps the outer contract** (`rfc-decision-2ac33212`). The Records a container lists are still versioned, still succeeded and never edited by an edit to the container (RFC-043 [R13]). The container's `containerId` never changes.

**For now.** The owner's ruling reads: "A container is edited in place. For now." This reversal is revisable. If a real need appears for a container's earlier state inside the repository, the answer is a successor to the decision in Change L, not a version field added quietly.

### Change H — Attribution

**H1. `createdBy` on a container.** The owner ruled: "We want created by on a container. Agent and humans will create them differently." A container may carry `createdBy`, an Actor, in exactly the shape Records carry (RFC-046 [R1]: `kind` of `human` or `ai`, a non-empty `id`, an optional `name`, nothing else). RFC-046's rules apply to a container as they are written for a Record:

- set by the implementation from the session actor when the container is created, or left absent when the session has no actor ([R3]); a create and a copy both create;
- never supplied by a request (`actor-supplied`, [R4]) and never changed afterwards (`actor-changed`, [R5]);
- carried unchanged by copy of a repository, archive, slice and migration, which never add one ([R6]);
- never inferred for a container that lacks it, and never authority: no validation outcome depends on it ([R2], [R8]).

There is no `updatedBy`, because nothing else has one. So `createdBy` says who made the container, and nothing in a container says who last arranged it; that is the consequence named in Change G.

**H2. Who is recorded for a home the migration sets.** No one, on the container. The migration creates no container, so by RFC-046 [R6] it adds no `createdBy`; every container that exists today arrives at revision 13 with none. The record of a home the migration set is the **migration report** (Change K3): it lists each home set, the rule that set it, and the migration's registry entry. Once written, a home the migration set is a stored, declared `home` like any other. It can be changed by F3. No machinery marks it as inferred, and none promotes it.

### Change I — A container carries unknown content (Door 3 amendments)

`rfc-decision-2e0cd70a` gives a repository's content a three-part contract: **detect** what is not recognised, **load** anyway, and on **write** preserve it or refuse loudly; silently dropping it is forbidden. RFC-038 Revision 18 applied it to Records, Notes and Relations. The owner ruled on 2026-11-29 that it reaches containers, heads and entry files alike. A container is content of a repository. It is never in a package and never in a bundle, so it is not on the definition side of that decision's line.

From revision 13, for a container head and for a container entry file:

- **Detect.** An unrecognised top-level key is reported as one warning naming the file and the key (`SRS038-R7-UNKNOWN-CONTAINER-KEY`). That warning is the only diagnostic for it: `container-schema` is not reported as well. Content inside a head's `meta` is recognised as `meta` and gets at most a quiet mention.
- **Load.** The file loads as if the key were absent. The load is not fatal and the catalog is complete.
- **Write.** Every write of that head or that entry carries the key and its value unchanged. This includes a move of an entry (which rewrites its `key` and `parent`), a copy of the container, an archive and a slice. Where a writer cannot carry it, it refuses the write and says why. When an entry is removed, its unknown content goes with it, and the result of the operation says so.
- **The schemas stay closed.** `container.json` stays `additionalProperties: false` with `meta` as its one open place. `stored-container-entry.json` stays fully closed and gains **no** `meta`: an entry carries placement and nothing else, and `rfc-decision-cd27c096` names per-entry data as a layer crossing that would need its own ruling. So an unknown key in a head or an entry is carried *and* is outside its schema. The decision calls the schema complaint "the louder diagnostic"; here that complaint is the warning above, at warning severity, and nothing else is reported.
- **Any other schema failure is still an error**: a missing required key, a wrong type or value of a known key, an unrecognised key nested inside a known one. And the two retired keys are an error, not unknown content (A1).
- **In the logical form** (`memberInstanceIds`, as an adapter and a `.srsj` present it), an entry that carries unrecognised properties presents them beside `instanceId` and `depth`, so that they travel. One case cannot be carried between the two forms: an unrecognised key whose name is a known key of the other form (`depth` in a stored entry; `containerId`, `parent` or `key` in a logical one). A write that would have to convert such an entry is refused, which is the contract's "refuse loudly".

Nothing in the three corpora has an unknown key in a head (0 of 301) or in an entry (0 of 7,255); four heads in muDemocracy use `meta`. The amendment prevents a failure; it changes no file.

The manifest is not covered. It stays closed, as RFC-038 Revision 18 left it; no ruling reached it.

Four accepted rules require refusal today. Their present and amended texts are in the section *Rules of earlier RFCs that this RFC amends*, items 1 to 4.

### Change J — Travel: what a slice, a bundle and an archive carry

`rfc-decision-8948e43f`: what a repository can hold, a travelling form can carry.

| Form | What it carries of a container |
|---|---|
| **Archive** (`.srs`, `.srsj`) and a **copy of a repository** | Everything, unchanged: every head with its `home`, `name`, anchor, identity pointer, `createdBy` and unknown content; every entry with its unknown content. Ids are not rewritten. A detached or unplaced container arrives detached or unplaced. |
| **Slice of P** (`ext:slices`) | P and every container nested in P at any depth, each with all its entries (subject to RFC-026's exclusions, which use the promoting removal). Each nested container keeps its `home` unchanged: the home is in the slice by construction. Each keeps its `name`, anchor, identity pointer, `createdBy` and unknown content. |
| **The slice's top container, P** | Everything P holds, except `home`. P becomes the slice's root (RFC-026 [R5]), and a root has no home. The edge that was cut is **recorded, not dropped**: the manifest's `slice` block (RFC-026) gains `boundaryHome`, the id P's `home` held in the source, or is absent when P had none. This is the container's counterpart of `externalRelationRefs` for a cut Relation, and it has the same standing: it is provenance, not a reference. Nothing resolves it in the slice, a validator does not report it as dangling, and no operation sets a `home` from it unless a caller asks. |
| **Not in a slice** | A container that is not nested in P, even when its anchor is an instance in the slice. An inside that lives elsewhere is not pulled in: only `home` decides. A record's entries in containers outside the slice. |
| **Package bundle** | No container, and no reference to one (RFC-058 [R32]). |

Every reference a nested container holds stays inside the slice: its `home` by construction, its anchor and identity record because each is one of its own entries. So `boundaryHome` is the only container reference a slice cuts.

No local-boundary exception is claimed. Nothing defined here exists only in place. The lookups of Change E are computed, not held, so they do not travel.

### Change K — Migration: the container part of the one 12 → 13 migration

The four RFCs share one migration, one registry entry and one report. **It asks no question.** It sets a home only where the answer is determinate, reports what it set and what it left, and everything in the report can be changed afterwards (Change F) with the repository valid throughout.

**K1. What it does to each container.**

| Today | The migration | In the report |
|---|---|---|
| `containerType` | Removes it. | Each value removed. |
| `childContainerIds` | Removes it, after using it to find candidates (K2). | Each entry that did not become a home. |
| No `name`, or a name not of the form of A2 | Derives one (A2), after the homes are settled. A derived name that equals a kept name in its set, or another derived name in its set, gets the id suffix; so does every other derived name of that group. If two suffixed names are still equal, or one equals a kept name, each of those takes the whole id. | Each derived name. |
| `name` of the right form | Keeps it. If two kept names clash in one set, each gets the id suffix of A2. | Each name changed. |
| An anchor that is an entry with a parent (valid at revision 12) | Leaves it. The repository then has the error `container-anchor-not-top`, which does not stop a load and is repaired by moving the entry to the top level. | Each such container. |
| An anchor that is not an entry (already the error `container-pointer-unresolved` at revision 12) | Leaves it. | Each such container. |
| `namespace` | Removed from every head that has it ([R32]); the value is dropped. | The count of values dropped. |
| Entries, anchor, identity pointer, title, description, tags, `meta`, unknown content | Unchanged. | |
| `createdBy` | Never added (Change H2). | |

**K2. How it sets `home`.** For each container that is not the root, the **candidates** are:

- if exactly one container lists it in `childContainerIds`, that container (*declared*);
- if several do, those containers;
- otherwise, if it has an anchor, every other container that lists the anchor as an entry and is not itself anchored on that record;
- otherwise none.

A `childContainerIds` entry that names no container, names the container itself, or names the root is **void**: it is discarded before anything is counted, and reported. So a container whose only declaration is void goes by its anchor.

Another inside of the same record is never a candidate. Every inside lists its anchor, because the anchor is its own top entry; that is not the record being *held* there. Without this, two insides of one record would each be the other's candidate and would block each other.

The tie-break among several candidates is the owner's ruling of 2026-11-29: the root if it is a candidate; otherwise the single candidate with a home chain to the root; otherwise unset. To make "has a home chain to the root" mean one thing whatever order the files are read in, the migration works in two steps and treats a container as **settled** once its home is decided for good, set or unset. The root is settled from the start. A home, once set, is never looked at again.

*Step 1: the homes that depend on no other home.*

1. No candidate: no `home`. Settled.
2. One candidate: `home` is that candidate. Settled.
3. Several candidates, the root among them: `home` is the root. Settled.
4. **A home that would close a loop is not set.** Of the homes that cases 2 and 3 would set, any that lies on a loop of those homes is left unset, for every container of the loop. Those containers are settled with no `home`.

*Step 2: several candidates, the root not among them.* These containers are **open**. In each round, for each open container D, each candidate is followed along the settled homes, and gets one of three results:

- it **reaches the root**;
- it **does not**: the chain ends at a settled container with no home, or comes back to D (choosing it would close a loop);
- it is **not yet known**: the chain arrives at another open container.

An open container none of whose candidates is "not yet known" is settled in that round: `home` is the candidate that reaches the root if exactly one does, and otherwise it has no `home`. All the containers settled in a round are settled together, from the state the round before left. The rounds end when one settles nothing. Any container still open is waiting on another open container; each is settled with no `home`.

So a home is set in step 2 only when exactly one candidate reaches the root and every other candidate is known not to, for good. A home set in step 2 points at a chain that already ends at the root, so it cannot close a loop. The result does not depend on the order in which the files are read.

**K3. The report.** For the container part it lists: every home set, with the rule (declared; one candidate; the root among several; the one candidate that reaches the root); every container left detached, with the reason (no anchor and no declared parent; its anchor is listed in no other container; several candidates and none determinate, with the candidates; a loop); every unplaced container; every derived or changed name; every `containerType` value removed; every declared edge that did not become a home; every anchor below top level; and every container whose `tree` scope differs from what its `effective` scope was, larger or smaller, with the two counts. Where the report is kept is the rollout's subject (ledger unit 6).

**K4. Simulated results.** The rules above were run on the three corpora on 2026-11-29, all at revision 12, by a script that reads the raw container files and writes nothing. Thirty shuffled file orders gave one result for each corpus. The run was repeated after the rules were restated in two steps at Revision 2, with the same result, and again at Revision 3, when another inside of the same record stopped being a candidate; that changed one container, in muDemocracy.

| | spec | srs-programme | muDemocracy |
|---|---|---|---|
| Containers | 20 | 148 | 133 |
| **Homes set** | **9** | **114** | **84** |
| … declared (`childContainerIds`) | 0 | 15 | 19 |
| … one candidate | 9 | 98 | 58 |
| … the root, among several candidates | 0 | 1 | 6 |
| … the one candidate that reaches the root | 0 | 0 | 1 |
| … not set because it would close a loop | 0 | 0 | 0 |
| Rounds of step 2 that settled a container | 0 | 2 | 1 |
| **Detached** (valid, warned) | **10** | **33** | **48** |
| … no anchor and no declared parent | 9 | 10 | 38 |
| … anchor held in no other container | 1 | 4 | 10 |
| … several candidates, none determinate | 0 | 19 | 0 |
| Declared edges that did not become a home | 0 | 0 | 0 |
| Anchors below top level | 0 | 0 | 0 |
| **Unplaced** (valid, warned) | **0** | **3** | **13** |
| Placed | 9 | 111 | 71 |
| Home chain reaches the root | 9 | 111 | 70 |
| Home set, under a detached container | 0 | 3 | 14 |
| Names derived from the title | 20 | 115 | 114 |
| Names that needed an id suffix | 0 | 0 | 0 |
| Heads rewritten | 20 | 139 | 132 |
| Containers whose scope grows (line 11) | 1 | 12 | 14 |
| Containers whose scope shrinks | 0 | 0 | 0 |
| The root's scope, instances: `effective` → `tree` | 10 → 551 | 10 → 2,273 | 8 → 1,340 |
| Errors after migration (C5) | 0 | 0 | 0 |

Notes on the figures.

- All 16 unplaced containers are declared children whose anchor is not listed in the parent that declared them (one, in muDemocracy, has no anchor). Each is put right by adding the anchor's entry to the home, or by setting a different home.
- The 19 undecided containers in srs-programme each have two or three candidates (8 and 11), all of which reach the root and none of which is the root. They stay detached until someone chooses. One container there ("Wave 5 — Read as a human") is listed by the root and by one other container, and goes to the root.
- In muDemocracy the six areas listed both by the root and by a second container on the root's anchor go to the root. Without that rule, navigation from the root would reach 25 records.
- The approved design's table (part G1) gave 15 / 98 / 0 and 34 detached for srs-programme, and 19 / 58 / 7 and 48 detached for muDemocracy, and said its figures "were simulated with an earlier form of that rule and are to be re-run". These are the re-run. The one difference is the root rule (one more home in srs-programme). The muDemocracy figures are the same as the design's. The second container on muDemocracy's root anchor ("muDemocracy — where to start") is left detached: the only other container that lists its anchor is the root, which is another inside of the same record and so not a candidate. The earlier run reached the same result by dropping that container's anchor, which a record with several insides no longer needs.
- What a reader can reach from the navigation after migration is RFC 4's subject, and the comparison tests it; it is not measured here.

**K5. What is not migrated.** No Record, Note or Relation file changes because of this RFC. No entry file changes.

### Change L — The successor to `rfc-decision-0750c62f`

The owner approved a successor to the charter decision "A Container is a declared selection: it lives on the expression plane" (design decision D1). `rfc-decision-4431046e` requires a change of position to be a successor record linked by `supersedes`, with the earlier record never edited. The text below is what is recorded **when the four RFCs are accepted**. Nothing is recorded now.

> **Title.** A Container is a declared selection with a home: two trees, one for meaning and one for place.
>
> **Statement.** A Container is a named, declared selection of instances. It lives on the EXPRESSION plane, at the selection layer. It carries no meaning of its own: its identity record is the semantic carrier, which is why a Container has no Fields. The plane assignment is closed (`rfc-decision-0118e938`).
>
> MEANING between instances lives in Relations. `contains` is the part-of tree, and a record has one `contains` parent. A Container never asserts a semantic claim.
>
> 1. MEMBERSHIP IS DECLARED. A Container's membership is the instances its outline lists. No Relation adds a member. *(Kept.)*
> 2. NESTING IS DECLARED, BY THE CHILD. A Container names its home, in one field, so it has at most one. `childContainerIds` is removed. A Container with no home that is not the root is detached; that is valid. *(Changed: the parent declared the edge.)*
> 3. THERE ARE TWO TREES. The part-of tree, `contains`, is for meaning: what is part of what. The home tree is for place: where a selection is kept and how it is reached. The home tree makes no claim about any record. Neither tree is derived from the other, and neither is required to agree with the other. *(Changed: "one tree, not two".)*
> 4. A COMPOSITION DECLARES WHAT NAVIGATION AND DEPTH FOLLOW. Following the part-of tree is one choice a Composition may state; it is no longer the rule. *(Changed: navigation below the root and depth in a document followed `contains`.)*
> 5. SELECTION IS ONE CONSTRUCT WITH A SCOPE AND A FILTER. The Container is the declared selection; a section's `select` names a scope and a filter over it. `DiscoveryQuery` is replaced. *(Changed in form.)*
> 6. AN ANCHOR HAS ONE JOB. A Container whose anchor is record X is an inside of X. A record may have several insides. The system is a graph; a tree is a representation fitted to an export or a menu. *(New.)*
> 7. A CONTAINER IS A FRACTAL OF THE WHOLE SYSTEM, AS FAR AS IS PRACTICAL. For each cell of the Pattern Grid, a Container has what the repository has, in the same form, or a stated reversal, or a stated reason it is not practical. It has an id, a name, a title, attribution (`createdBy`), a catalog of its entries, validation, a travelling form, and the carry-unknown contract. *(New.)*
> 8. A CONTAINER IS ARRANGEMENT, AND ARRANGEMENT IS EDITED. A Container has no version and no successor, and its values change without a migration. Test: an edit in place is allowed for what makes no claim about the records; the anchor is excepted. Consequence: a Container's history is in git and not in the repository. For now: revisable by a successor to this record. *(New; a reversal under `rfc-decision-2ac33212`.)*
>
> **What is not introduced:** no new construct. One property is added for nesting (`home`) and one for attribution (`createdBy`); `name` gains a job; two properties are removed (`childContainerIds`, `containerType`).
>
> **Accepted costs.** A Container's scope can no longer be computed from the Container and its descendants alone; an implementation answers "which containers name this one" from the heads. Creating a Container with a home enlarges that home's scope without editing it. The part-of tree and the home tree can disagree, and nothing reconciles them.
>
> **Review trigger.** Review `contains` keeping one parent per record once the new renderer has been used on real corpora: a document's shape is now declared, so the reason for the single parent is weaker. Review clause 8 if a need appears for a Container's earlier state inside the repository.

Clause by clause against `rfc-decision-0750c62f`:

| Its clause | In the successor |
|---|---|
| A named, declared selection; no meaning of its own; no Fields; EXPRESSION plane | Kept, word for word. |
| 1. Membership is declared; `contains` is not a membership rule | Kept. (`rootInstanceIds` already went, `rfc-decision-cd27c096`.) |
| 2. Nesting is declared; `childContainerIds` is the mechanism | Changed: declared by the child, through `home`. |
| 3. Navigation below the root follows the part-of tree; "one tree … not two trees" | Changed: two trees, each with its job; a Composition declares what navigation follows (RFC 3, RFC 4). |
| 4. Depth in a rendered document rides the part-of tree | Changed: a Composition declares it (RFC 3). |
| 5. `DiscoveryQuery` is the computed selection | Changed in form: one `select` with a scope and a filter (RFC-058, RFC 3). |
| No new construct | Kept. Two properties added, two removed. |

**`contains` keeps one parent per record.** The owner ruled it. Tools depend on it, and one corpus's own check found real harm from double parents in a tool that walked `contains` with a map keyed by child. The successor's review trigger records that the question returns with evidence.

### What this RFC does not do

- It does not define sections, `select`, `order`, `nest` or `present`, Views, or when a record's inside is shown under it (RFC 3). It does not define documents, document parts, navigation, browsing, how a path is written, or where unplaced and detached containers are shown (RFC 4). Where it needs one of them it names the sibling.
- It does not define the filters, the scopes, the reference strengths or `container list`'s inputs. RFC-058 does.
- It does not change entries, their order and depth (RFC-043 [R1]–[R7], [R13]), or their storage (RFC-051), apart from the unknown-content contract.
- It does not change `identityInstanceId`, `title`, `description`, `tags`, or any rule of the root except that the root has no home.
- It does not let a Relation name a container (RFC-034 I-20, kept), so nothing can be asserted about one: a container has no `supersedes`, no `derived-from` and no evidence. The fractal reading (Change L, clause 7) records that as "not practical now"; it returns with any review of Change G. It gives a container no version, no lifecycle state and no Type.
- It does not change what deleting a container does to the records it lists.
- It does not extend the unknown-content contract to the manifest.
- It does not edit RFC-058. Three points there should be aligned when the drafts are frozen together: RFC-058 [R2] allows a lineage reference to be written "where RFC-049 allows, as an Address", and a `home` never is ([R7]); RFC-058 C2 says this RFC "guarantees" the nesting edge makes no loop, where it reports one as an error (Change D); and RFC-058 [R32] says a slice carries container references without rewriting, to which the boundary container's `home` is the one exception: it is removed and recorded ([R27]).
- It takes effect only at the flip to revision 13, together with RFC-058 and RFCs 3 and 4. Until then its status is Draft, no schema in `docs/schema/2.0/` changes, and no spec record is written.

---

## Conformance Rules

All rules take effect at `dataModelRevision` 13.

**The container**

> **[R1]** A Container MUST carry `containerId`, `name` and `title`. It MAY carry `description`, `tags`, `memberInstanceIds` (in the logical form; stored as entry files under RFC-051), `anchorInstanceId`, `identityInstanceId`, `home`, `createdBy`, `createdAt`, `updatedAt`, `meta` and `$schema`. It MUST NOT carry `childContainerIds` or `containerType`: a head that holds either MUST be reported as an error (`container-retired-key`), which MUST NOT make the load fatal. Neither key is unknown content under [R31]: an implementation MUST NOT read either as a nesting edge or a kind, and the next operation that edits that head MUST leave the key out and report that it did; an archive, a slice and a copy of a repository carry the head as it is ([R26]). A head whose `name` is absent or does not satisfy [R2] MUST be reported as an error (`container-name-invalid`), which MUST NOT make the load fatal; such a container has no path and is in neither set of [R2].
>
> **[R2]** `name` MUST match `^[a-z0-9][a-z0-9._-]*$` and is compared as an exact string. Two containers with the same `home` MUST NOT have the same `name`. Two detached containers MUST NOT have the same `name`. A violation MUST be reported as an error on each container concerned (`container-name-clash`) and MUST NOT make the load fatal. The root container is in neither set. A container carries no `namespace` (A3), so none takes part in any comparison of names, in a path, or in any rule of this RFC.
>
> **[R3]** Where this RFC says a name is derived, it MUST be derived as follows. Put the title in Unicode NFKD; remove every character of general category Mark; change `A`–`Z` to `a`–`z`; replace each longest run of characters other than `a`–`z` and `0`–`9` by one `-`; remove a leading and a trailing `-`; if the result is empty, use `container`. If the result is taken in the set of [R2] that the container is in, append `-` and the first eight hexadecimal digits of its `containerId`, in lower case; if that is also taken, append `-` and the whole `containerId`, in lower case, instead of the eight digits.

**Inside**

> **[R4]** An inside of a record X is a Container whose `anchorInstanceId` is X. A record MAY have any number of insides. An implementation MUST NOT report a diagnostic because two or more containers have the same anchor. A result that gives the insides of a record MUST give all of them, ordered by `name`, code point by code point, then by `containerId` as text, and an implementation MUST NOT choose one of several by position, storage order or time of creation.
>
> **[R5]** `anchorInstanceId`, when present, MAY name a Record or a Note, and MUST name a top-level entry of its own container. An anchor that is an entry with a parent MUST be reported as an error (`container-anchor-not-top`), which MUST NOT make the load fatal; an anchor that is not an entry remains an error under RFC-043 [R3] (`container-pointer-unresolved`). An implementation MUST NOT use the anchor to decide which container another is nested in, or where a container that has no home is shown.
>
> **[R6]** When an inside of X is shown beneath X, the entry of X in that container MUST be left out and every entry beneath it MUST move up one level, as RFC-043 [R7]'s promoting removal does; every other entry MUST be shown, and the implementation MUST NOT write anything. When the container is shown in its own right, the entry of X MUST be shown as any other entry.

**Home, root, detached, unplaced, path**

> **[R7]** `home`, when present, MUST be the `containerId` of a container of the same repository, written as a bare UUID; an Address MUST NOT be accepted. A container D is nested in a container C if and only if D's `home` is C. No anchor, Relation or overlap of entries nests one container in another.
>
> **[R8]** Each of the following MUST be reported as an error and MUST NOT make the load fatal: a `home` that names no container of the repository (`container-home-unresolved`); a container from which following `home` returns to itself, reported on every container of the loop (`container-home-loop`); a `home` on the root container (`container-root-home`). A `home` on the root container MUST be ignored by every read.
>
> **[R9]** A container that is not the root container and whose `home` is absent or names no container is detached. A container whose `home` names a container is placed if it has an anchor and the anchor is an entry of that container, and unplaced otherwise. A container with no `home` that is not the root MUST be reported as a warning (`container-detached`), and an unplaced container as a warning (`container-unplaced`); a container whose `home` names no container is reported under [R8] alone. An implementation MUST NOT report either as an error, MUST NOT make a load fatal because of either, and MUST NOT refuse an operation because of either.
>
> **[R10]** The position of a placed container in its home is the home's outline entry for the container's anchor. Containers that share a position MUST be ordered by `name`, code point by code point. An implementation MUST NOT give an unplaced container a position, and MUST NOT derive a position from a title, a time, the order of files or any other source.
>
> **[R11]** The path of a container is the ordered list of the `name`s of the containers on its home chain, from the top down, ending with its own. Where the chain ends at the root container, the root contributes no name and the path is rooted; the root's own path is the empty rooted path. Where the chain ends at a detached container, the path begins with that container's name and is detached. A container on a loop, a container whose chain leads into a loop, and a container with no valid `name` have no path. An implementation MUST resolve a path one name at a time, each among the containers nested in the container resolved so far (or, for the first name, among those nested in the root, or among the detached containers), and MUST report a name that resolves to no container. Where a name resolves to two containers (a clash under [R2]), it MUST refuse the read and name both.
>
> **[R12]** A record has a path if and only if it anchors exactly one container, or anchors none and is an entry of exactly one container, and that container has a path. Its path is the path of that container together with the record's `instanceId`. An implementation MUST NOT store a record's path, MUST NOT give a path to any other record, and MUST NOT use a record's path as a reference to it.

**Scope**

> **[R13]** The scope `tree` of a container C (RFC-058 [R16], [R19]) MUST be the entries of the containers in S, where S is the smallest set of containers that holds C and holds every container whose `home` is in S. This replaces `effective(C)` of RFC-034. An evaluation of `tree` MUST return this set, and MUST NOT fail, where the repository has an error under [R8]. A container whose anchor is an entry of C and whose `home` is not C MUST NOT contribute to it.
>
> **[R14]** Every operation that answers "what is in container C, with what is nested in it" MUST use the scope `tree` of C: the export of a slice, a `find` or a list scoped to a container with `tree`, and a test of whether an instance is within C. These MUST agree for the same repository state. *(Amends RFC-034 [R5].)*
>
> **[R15]** For a repository it has loaded, an implementation MUST be able to give: for a record, the containers anchored on it, in the order of [R4]; for a container, the containers whose `home` it is; for a container, its home, anchor and name, and whether it is the root, detached, placed or unplaced; for a container and a name, the container nested in it with that name; and for a name alone, the detached container with that name. Each answer MUST agree with the container heads, the manifest and the entries as they are when the read is made. A stored form of these answers MUST NOT be treated as part of the repository, MUST NOT be carried in an archive or a slice, and MUST give way to the heads where the two disagree.
>
> **[R16]** An implementation that confines a session's writes to a container C MUST confine them to C and the containers nested in C at any depth. It MUST refuse a write of the head or an entry of a container outside that set. It MUST also treat setting, changing or removing a container's `home`, at creation or later, as a write to the old home and to the new home, where there is one, and MUST refuse it when either is outside that set. It MUST refuse an operation that would leave a container it writes with no `home`.

**Operations**

> **[R17]** Every operation that writes MUST report each container head it wrote or removed, each entry it wrote or removed, and each container that became detached or unplaced as a result. An operation that is refused MUST write nothing.
>
> **[R18]** Deleting a container that is the `home` of at least one container MUST be refused, naming those containers (`container-has-children`), unless the caller asks for them to be detached. Then the operation MUST remove the `home` of each, report each as detached, and delete the container. If that would break [R2], the whole operation MUST be refused.
>
> **[R19]** An operation that removes an entry from a container H (member removal, the cascade of a record delete, repair) MUST be allowed when the record removed is the anchor of a container whose `home` is H, and its result MUST carry a warning naming each container that became unplaced. RFC-043 [R7]'s refusal to remove the anchor's entry from the anchored container's own outline is unchanged.
>
> **[R20]** Setting `home` on a container MUST be refused unless the target is a container of the same repository, is not the container itself, and has a home chain that does not reach the container. Setting a `home` on the root container MUST be refused. Setting `name`, setting `home`, or removing `home` MUST be refused when the result would break [R2], naming the clash. The result MUST state the old home, the new home, and whether the container is placed.
>
> **[R21]** An operation MAY set `anchorInstanceId` on a container that has none. If the record is not an entry of the container, the operation MUST add it as the last top-level entry; if it is an entry with a parent, the operation MUST be refused (`container-anchor-not-top`). The result MUST state whether the container is placed. An operation MUST NOT change a present `anchorInstanceId` to another record, and MUST NOT remove one that names an instance of the repository (`container-anchor-fixed`). An operation MAY remove an `anchorInstanceId` that names no instance of the repository, and MUST report that it did.
>
> **[R22]** Setting the root container MUST be refused when the container named has a `home` (`container-root-home`), and when the previous root's `name` is taken among the detached containers other than the container being promoted ([R2]). It MUST report the previous root as detached. RFC-052 [R8] is otherwise unchanged: only `rootContainerId` is written.
>
> **[R23]** Copying a container MUST give the copy a new `containerId`, the source's entries, `anchorInstanceId`, `title`, `description`, `tags`, `identityInstanceId`, `meta` and unknown content, no `home`, and a `createdBy` set as [R29] requires for a new container. It MUST NOT change the `home` of any container nested in the source. The copy's `name` MUST be the one the caller gives, or else the source's `name` if that satisfies [R2], or else a name derived by [R3].
>
> **[R24]** Creating a container MUST give it a `name`: the caller's, or one derived by [R3]. A name the caller gives that does not satisfy [R2] MUST be refused. Creating it with a `home` MUST be checked as [R20] checks setting one. Creating it with an anchor MUST write the anchor's entry, as its only entry, in the same operation. The result MUST state whether the container is placed.
>
> **[R25]** An operation that brings containers in from another repository MUST remove the `home` of a container whose home is not in the target after the operation, and MUST report that container as detached. It MUST refuse a container whose arrival would break [R2], naming the clash, and MUST NOT rename a container the caller did not ask it to rename.

**Travel**

> **[R26]** An archive, a `.srsj` and a copy of a repository MUST carry every container head and entry unchanged, including `home`, `name`, `anchorInstanceId`, `identityInstanceId`, `createdBy` and unknown content, and MUST NOT rewrite a container id.
>
> **[R27]** A container slice of P MUST carry P and every container nested in P at any depth, and MUST NOT carry any other container, including one whose anchor is an instance in the slice. Each carried container other than P MUST keep its `home` unchanged. P MUST be carried without `home`, as the slice's root container, and when P had a `home` in the source the slice block MUST record that id as `boundaryHome`. `boundaryHome` is provenance: a consumer MUST NOT resolve it in the slice, MUST NOT report it as an error when it names no container there, and MUST NOT set a `home` from it unless a caller asks. Each carried container MUST keep its `name`, `anchorInstanceId`, `identityInstanceId`, `createdBy` and unknown content. *(Amends RFC-034 [R9] and RFC-026 [R5].)*

**The reversal**

> **[R28]** A Container has no version and no successor. An implementation MUST change a container's outline, `home`, `name`, `title`, `description`, `tags`, `identityInstanceId` and `meta` in place, under the same `containerId`, and MUST NOT require a new container, a version number or a migration for such a change. The exception is `anchorInstanceId` ([R21]). A change to which properties a Container may carry, or to what one of them means, is a change of the data model and MUST be made at a `dataModelRevision` with a migration.

**Attribution**

> **[R29]** A Container MAY carry `createdBy`, an Actor as RFC-046 [R1] defines it; the `$defs/Actor` entry in `container.json` MUST be byte-identical to the one in `record.json`. RFC-046 [R2]–[R6], [R8] and [R10]–[R13] apply to a Container as they are written for a Record: `createdBy` is set from the session actor when a container is created (by a create or by a copy of a container) and left absent when the session has no actor; a request that supplies it is refused; no later operation sets, changes or removes it; a repository copy, an archive, a slice and a migration carry it unchanged and add none; an implementation MUST NOT infer an actor for a container that lacks one; and no validation outcome depends on it.
>
> **[R30]** The migration to revision 13 MUST NOT set `createdBy` on any container, and MUST NOT write on a container who or what set its `home`. It MUST record each home it sets in its report ([R35]). A `home` set by the migration has the same standing as any other stored `home`.

**Unknown content**

> **[R31]** For a container head and for a container entry file, a validation failure whose every violation is an unrecognised top-level key is not an error. It MUST be reported as a warning naming the file and the key (`SRS038-R7-UNKNOWN-CONTAINER-KEY`). The file MUST load as if the key were absent, and the load MUST NOT be fatal. An implementation MUST carry the key and its value unchanged through every write of that head or entry, including a move of the entry, a copy of the container, an archive and a slice, and MUST NOT drop it silently; where it cannot carry the key it MUST refuse the write. Removing an entry removes its unknown content, and the result MUST say so. The warning MUST be the only diagnostic for the key; `container-schema` MUST NOT be reported for it. In the logical form an entry MUST present its unrecognised properties beside `instanceId` and `depth`; a write that would have to convert an entry between the stored and the logical form MUST be refused when an unrecognised key has the name of a known key of the other form. Any other violation stays an error. `container.json` and `stored-container-entry.json` stay `additionalProperties: false`; `stored-container-entry.json` MUST NOT gain `meta`.

**Migration**

> **[R32]** The migration from `dataModelRevision` 12 to 13 MUST remove `childContainerIds`, `containerType` and `namespace` from every head, MUST leave every entry, anchor and identity pointer unchanged, and MUST ask no question.
>
> **[R33]** The migration MUST set `home` as follows, and a home it has set MUST NOT be reconsidered. The candidates of a container that is not the root are: the one container that lists it in `childContainerIds`; or, if several list it, those containers; or, if none lists it and it has an anchor, every other container that has the anchor as an entry and whose own `anchorInstanceId` is not that record. A `childContainerIds` entry that names no container, the container itself or the root MUST be discarded before the candidates are worked out. *Step 1.* A container with no candidate gets no `home`. A container with one candidate gets that candidate. A container with several candidates of which one is the root gets the root. Of the homes step 1 would set, each that lies on a loop of those homes MUST be left unset. Every container treated in step 1 is settled, and so is the root. *Step 2.* The remaining containers are open. In each round, each candidate of each open container D is followed along the homes of settled containers: it reaches the root; or it does not (the chain ends at a settled container with no `home`, or returns to D); or it is not yet known (the chain arrives at another open container). An open container with no candidate not yet known is settled in that round, with the one candidate that reaches the root as its `home` if exactly one does, and with no `home` otherwise. A round MUST read the state the previous round left and MUST settle its containers together. The rounds end when one settles nothing; every container still open gets no `home`. The result MUST NOT depend on the order in which files are read.
>
> **[R34]** After the homes are settled, the migration MUST give every container a `name` satisfying [R2]. It keeps a stored name that matches the pattern, and derives a base name by [R3], up to and including the fallback `container` and without the suffix, for a container with none or with one that does not match. Within each set of [R2]: where two or more kept names are equal, each gets the suffix of [R3]; a derived base name that equals a kept name, or equals another derived base name, gets the suffix, as does every derived name it equals. Where two names so suffixed are equal, or one equals a kept name, each of them takes the whole `containerId` in place of the eight digits. The names MUST NOT depend on the order in which files are read.
>
> **[R35]** The migration's report MUST list: each `home` set and which case of [R33] set it; each container left detached and why, with its candidates where it had several; each unplaced container; each name derived or changed; each `containerType` value removed; each `childContainerIds` entry that did not become a home; each container whose anchor is an entry with a parent or is not an entry; and each container whose scope `tree` differs from what its `effective(C)` was, with both counts. A migrated repository MUST have no error under [R1], [R2] or [R8], and no error under [R5] other than on a container the report lists. Every home, name, and detached or unplaced state in the report MUST be changeable afterwards by the operations of [R17]–[R25], with the repository valid after each.

### Rules of earlier RFCs that this RFC amends

At the flip these are amended in the same change that folds this RFC (Door 3: the Revision of each RFC is raised, with a history row). Until then they stay in force as written. "Today" quotes the text now in force.

**Unknown content (items 1 to 4)**

1. **RFC-038 [R7], as amended at its Revision 18.**
   *Today:* "**[R7]**, for the instance layer only (a Record, Note or Relation under a reserved instance root or `relations/`): a validation failure whose every violation is an unrecognised top-level key is not an error. It MUST be reported as a **warning** naming the file and the key, with the stable identifier `SRS038-R7-UNKNOWN-INSTANCE-KEY`. The object loads and is classified as if the key were absent. An implementation MUST carry the key through every write of that object and MUST NOT drop it silently; where it cannot carry a key it MUST refuse the write loudly rather than discard it. Any other violation (a missing required property, a wrong type or value of a known key, a nested unrecognised key) stays an error under this rule as written, so the out-of-contract value of a known key is not decided here. The instance schemas stay `additionalProperties: false` (mechanism f92f27a0: schemas closed, engines tolerant): the tolerance lives in the reader, not in the schema. Definition-layer locations (packages, definitions, `.meta.json` sidecars, containers, manifests) are unchanged: an unrecognised key there remains a schema failure."
   *Amended:* the first sentence reads "for the instance layer (a Record, Note or Relation under a reserved instance root or `relations/`) and for a container (a head or an entry file under `containers/`)". After the identifier, add: "For a container head or entry the identifier is `SRS038-R7-UNKNOWN-CONTAINER-KEY` (RFC-059 [R31])." The last sentence reads: "Definition-layer locations (packages, definitions, `.meta.json` sidecars) and manifests are unchanged: an unrecognised key there remains a schema failure. The retired keys `childContainerIds` and `containerType` in a head are an error (RFC-059 [R1])." Everything between is unchanged. RFC-038 [R8]'s Revision 18 clause ("for an instance candidate without `$schema` … unrecognised top-level keys ignored") gains "or a container head or entry". RFC-038 [R24]'s Revision 18 clause, which says the warning `SRS038-R7-UNKNOWN-INSTANCE-KEY` "MUST NOT make the load fatal", names the container identifier as well.

2. **RFC-051 [R1].**
   *Today, the two sentences concerned:* "The head MUST conform to `container.json` and MUST NOT carry `memberInstanceIds`. An entry MUST conform to `stored-container-entry.json`: `containerId`, `instanceId` and `key` are required, and `parent` and `$schema` are optional." And: "Create MUST write a head and no entries."
   *Amended:* "A head written by a conforming implementation MUST conform to `container.json`, and a head MUST NOT carry `memberInstanceIds`. An entry written by a conforming implementation MUST conform to `stored-container-entry.json`: `containerId`, `instanceId` and `key` are required, and `parent` and `$schema` are optional. An unrecognised top-level key in a head or an entry that an implementation reads is carried under RFC-059 [R31] and is not a failure of this rule." And: "Create MUST write a head and no entries, except the entry of its anchor when it is created with one (RFC-059 [R24])." The rest of [R1] is unchanged.

3. **RFC-051 [R14].**
   *Today, the row concerned:* "`container-schema` | error | fatal | a head or entry fails its schema, or a head carries `memberInstanceIds`".
   *Amended:* "`container-schema` | error | fatal | a head or entry fails its schema in any way other than an unrecognised top-level key, a retired key, or an absent or ill-formed `name`; or a head carries `memberInstanceIds`". The row for `container-pointer-unresolved` reads "fixed by a head edit"; for an anchor that edit is the removal [R21] allows. Two rows are added: "`SRS038-R7-UNKNOWN-CONTAINER-KEY` | warning | none | each unrecognised top-level key of a head or an entry (RFC-059 [R31])" and "`container-retired-key` | error | not fatal; fixed by a head edit | a head carries `childContainerIds` or `containerType` (RFC-059 [R1])". The diagnostics of [R1], [R2], [R5], [R8] and [R9] of this RFC are added to the table with the severities those rules give, each "not fatal; fixed by a head edit" for the errors and "none" for the warnings.

4. **RFC-043 [R1].**
   *Today:* "`Container.memberInstanceIds`, when present, MUST be an array of entries. An entry MUST carry `instanceId` and MAY carry `depth` (integer, at least 0; absent means 0). An entry MUST NOT carry any other property."
   *Amended:* the last sentence reads "A conforming implementation MUST NOT originate any other property on an entry. An entry that is read with another property carries it under RFC-059 [R31]."

**Removing `childContainerIds` (items 5 to 12)**

5. **RFC-034 [R2].**
   *Today:* "A Container is an admitted child of another Container exactly when it is distinct and its `containerId` appears in the other Container's `childContainerIds`. Membership-array overlap alone MUST NOT create admission."
   *Amended:* "A Container is nested in another Container exactly when its `home` is that Container (RFC-059 [R7]). An overlap of entries alone MUST NOT nest one container in another."

6. **RFC-034 [R3].**
   *Today:* "A conforming implementation MUST calculate effective membership using the recursive closure over `childContainerIds` in Change B and MUST deduplicate instance ids. It MUST NOT infer an ordering from either membership array or from `childContainerIds` order."
   *Amended:* replaced by RFC-058 [R16] and RFC-059 [R13]: the scope `tree`, over `home`. (The clause on ordering was already amended by RFC-043: the outline's order is data.)

7. **RFC-034 [R5].**
   *Today:* "`containers_for_instance`, Container member resolution, and RFC-026 container-slice membership closure MUST agree on effective membership for the same repository state."
   *Amended:* replaced by RFC-059 [R14].

8. **RFC-034 [R7].**
   *Today:* "Every `childContainerIds` entry MUST reference an existing, distinct Container, and the `childContainerIds` graph MUST be acyclic. A missing target, self-reference, or cycle is a validation error. For any Container whose reachable child graph contains such an error, effective-membership evaluation MUST fail with a diagnostic and MUST NOT return a partial result. A rootless child is valid. When a child has roots, those roots SHOULD occur in the parent's direct membership; a violation produces a structural-coherence diagnostic but MUST NOT remove the declared edge from effective-membership evaluation." (RFC-043 amended the last two sentences to speak of the child's anchor.)
   *Amended:* replaced by RFC-059 [R7] to [R9]. A missing home, a loop and a home on the root are errors that do not stop the load. One clause is **withdrawn, not carried over**: evaluation of a scope no longer fails on such an error; it visits each container once (RFC-058 [R19]) and the error is reported by validation. The "structural-coherence diagnostic" becomes the warning `container-unplaced`.

9. **RFC-034 [R9].**
   *Today:* "An RFC-026 container slice MUST include the closure root, its transitive `childContainerIds` descendants, and the root's effective member set. It MUST preserve declared edges among those Containers and MUST NOT include an unrelated Container solely because its roots or members are subsets of the included instance set."
   *Amended:* replaced by RFC-059 [R27]. RFC-026 [R5] and its Revision 9 correction, which cite this rule and `effective(root)`, read `tree` of the boundary container and RFC-059 [R27].

10. **RFC-034 [R8]** is replaced by RFC-058 [R16] and [R19], as RFC-058 states. RFC-034 [R1], [R4] and [R6] are unchanged.

11. **RFC-042 [R13], the sentence added at its Revision 5.**
    *Today (as amended by RFC-043, in force since revision 8):* "a Composition MAY present a parent-child shape that differs from `contains`, through declared child containers ([R21]) or through the `depth` of the entries of a container rendered by an `"arranged"` section (RFC-043 Change C). That shape is a presentation arrangement and MUST NOT be read as a claim about the records; nesting is derived from entry depth and carries no meaning beyond layout (RFC-043 [R5], [R13])."
    *Amended:* "a Composition MAY present a parent-child shape that differs from `contains`, through containers nested by `home` (RFC-059 [R7]) or through the `depth` of the entries of a container. That shape is a presentation arrangement and MUST NOT be read as a claim about the records; nesting is derived from entry depth and carries no meaning beyond layout (RFC-043 [R5], [R13])." Only the words that name declared child containers change; how a Composition asks for either shape is RFC 3's subject. The rest of [R13] is unchanged. RFC-042 [R21] and [R22], which read `childContainerIds` to render nested sections, are replaced whole by RFC 3; until RFC 3 states its rule, "each container named in the section container's `childContainerIds`" reads "each container whose `home` is the section container".

12. **RFC-043 [R3] and [R18]**, where they name `effective(C)` ("`effective(C)` closure"; "of a container in its `effective(C)` closure"): read the scope `tree` of C. No other word of either rule changes. **RFC-043 [R5]**'s closing note says the ban on inferring an order "still applies to `childContainerIds` order"; that clause goes with the property. **RFC-050** (Draft, not in force) reads `childContainerIds` in its [R3] and [R6]; the approved design has RFC 3 absorb it, so it is not amended here.

**The anchor, `containerType`, attribution and slices (items 13 to 19)**

13. **RFC-043 [R19].**
    *Today:* "The section container of a record MUST be the Container whose `anchorInstanceId` equals the record's id; the container's root MUST be its anchor entry (the payload field name is left to srs-rust). A container with no `anchorInstanceId` has no root and no section link, which is not an error; a pre-existing anchor that differs from `rootInstanceIds[0]` takes over the link at migration. Where more than one container names the same anchor, an implementation MUST report the diagnostic `section-container-ambiguous` and MUST NOT resolve the link by position or storage order."
    *Amended:* replaced by RFC-059 [R4] and [R5]. A record has insides, not one section container; several are valid and reported by no diagnostic; none is chosen by position or storage order.

14. **RFC-043 [R7], one clause.**
    *Today:* "…or that mutates a container so as to remove the entry named by `identityInstanceId` or `anchorInstanceId` (remove, the record-delete cascade, slice construction; repair is exempt, [R20]), MUST be rejected whole with an error diagnostic (`arrangement-pointer`) and change nothing."
    *Amended:* unchanged in force. One reading is withdrawn: RFC-038's note that such a delete "is rejected until the pointer is moved" no longer applies to the anchor, which cannot be moved (RFC-059 [R21]); the container is deleted first. **RFC-013 [R6] and [R10]** (and invariant I-82), which speak of a navigation section's "section container" by this rule, are navigation rules; RFC 4 restates them over insides.

15. **RFC-009 I-64**, as amended by RFC-043.
    *Today:* "when a Container has an `anchorInstanceId` and also carries `containerType`, implementations SHOULD emit a diagnostic if `containerType` does not equal the resolved Type's `name` of the anchor record. A Container with no anchor may carry any `containerType` without triggering the rule."
    *Amended:* retired with `containerType` (RFC-059 [R1]).

16. **RFC-009 [DV-Rx1].**
    *Today:* "When a DocumentView declares `rootTypeRefs`, Container matching MUST use UUID-based `rootTypeRefs` matching. When `rootTypeRefs` is absent on a DocumentView, implementations SHOULD use `containerType` string matching for Container selection (pre-RFC-009 behavior)."
    *Amended:* the second sentence is withdrawn with `containerType`: "When `rootTypeRefs` is absent, nothing on the Container selects the DocumentView." The first sentence stands until RFC 3 states how a Composition is chosen. `composition.json` holds a `containerType` property of its own in two places (the string a Composition matched against); RFC 3 rewrites that file and removes both.

17. **RFC-046 [R1], [R2], [R3], [R5], [R6], [R11], [R12], [R13].**
    *Today, [R1]'s last sentence:* "The `$defs/Actor` entries in `record.json`, `note.json` and `relation.json` MUST be byte-identical." *[R2]:* "`createdBy` is OPTIONAL on Record, Note and Relation. Its absence MUST NOT make an instance invalid, and an implementation MUST NOT infer an actor for an instance that lacks it."
    *Amended:* [R1]: "The `$defs/Actor` entries in `record.json`, `note.json`, `relation.json` and `container.json` MUST be byte-identical." [R2]: "`createdBy` is OPTIONAL on Record, Note, Relation and Container. Its absence MUST NOT make an instance or a container invalid, and an implementation MUST NOT infer an actor for one that lacks it." In [R3], [R5], [R6], [R11], [R12] and [R13], each place that reads "Record, Note or Relation" (or "instance", where it means one of those) reads "Record, Note, Relation or Container". A copy of a container originates a container under [R3]. No other word changes; RFC-046 [R10] already requires revision 9 or later, which revision 13 is.

18. **RFC-052 [R8], one sentence.**
    *Today:* "It MUST NOT change any container: the promoted container and the previous root keep their own titles, `identityInstanceId` and entries, and the previous root stays an ordinary container."
    *Amended:* unchanged, with one addition: "The promoted container MUST have no `home` (RFC-059 [R22]); the previous root is then detached."

19. **RFC-026 [R2], [R8] and [R13].**
    *Today, [R2]:* "A slice archive's `manifest.json` MUST contain a `slice` block with: `slice.origin.repositoryId` (UUID of the source repository), `slice.spec.type` (currently the only defined value is `"container"`), `slice.spec.id` (the scoping boundary UUID — a `containerId`), and `slice.exportedAt` (ISO-8601 timestamp)." *[R8]:* "A conformant consumer MUST NOT treat a non-empty `slice.externalRelationRefs[]` as a validation error. The list is provenance data, not a defect." *[R13], the clause concerned:* "it MUST NOT treat `externalRelationRefs` UUIDs absent from the slice's instance set as a validation error".
    *Amended:* [R2] gains, at its end: "and, when the boundary container had a `home` in the source, `slice.boundaryHome` (that `containerId`)". [R8] gains: "The same holds for `slice.boundaryHome`." [R13]'s clause gains: "and MUST NOT treat a `boundaryHome` that names no container of the slice as a validation error" (RFC-059 [R27]).

Three texts that are not accepted conformance rules follow these amendments in the clean-up unit: RFC-010 (Draft), whose container merge has no rule yet for `home`, `name` or `createdBy` and must merge each as a single declared value and check the result under [R2] and [R8]; RFC-015's note that a viewer may fall back to a "`containerType` hint", and, also in RFC-010, the conflict kind `container-meta`, whose description lists `containerType`. The invariant records that fold the rules above (I-20 and I-21 guards, I-64, I-146 to I-151) are amended in the same change as their rules.

---

## Scenarios

Each is a test an implementation must pass. C, D, E, H and P are containers; X and Y are records; the root is R.

| # | Given | When | Then |
|---|---|---|---|
| 1 | D with `home` C; X an entry of D only | scope `tree` of C | X is in scope ([R13]) |
| 2 | D anchored on X; X an entry of C; D has no `home` | scope `tree` of C | D's other entries are not in scope; D is detached, with a warning ([R9], [R13]) |
| 3 | D with `home` C; D's anchor X is an entry of C | validate | no diagnostic; D is placed at X's entry ([R10]) |
| 4 | D with `home` C and no anchor | validate | one warning `container-unplaced`; no error |
| 5 | D with `home` C; E with `home` D; C given `home` E by a merge | validate | `container-home-loop` on C, D and E; the repository loads ([R8]) |
| 6 | D with `home` an id that names no container | validate | `container-home-unresolved`; the repository loads |
| 7 | D and E, both `home` C, both named `notes` | validate | `container-name-clash` on both ([R2]) |
| 8 | D named `notes` with `home` C; E named `notes` with `home` P | validate | no diagnostic: the names are in different sets |
| 9 | Two containers anchored on X, named `agenda` and `minutes` | list the insides of X | both, `agenda` first; no diagnostic ([R4]) |
| 10 | D anchored on X, with entries X, then Y under X, then Z at top level | D shown beneath X; D shown in its own right | Y at top level, then Z; X, Y under it, Z ([R6]) |
| 11 | D's anchor X is an entry of D with a parent | validate | `container-anchor-not-top` ([R5]) |
| 12 | C is the `home` of D | delete C | refused, naming D ([R18]) |
| 13 | the same | delete C, asking to detach | D has no `home`; the result reports D detached; C is gone |
| 14 | D with `home` H, anchored on X; X an entry of H | remove X's entry from H | allowed; the result warns that D is unplaced ([R19]) |
| 15 | D anchored on X | delete record X | refused (`arrangement-pointer`, RFC-043 [R7]) |
| 16 | E with `home` D, D with `home` C | set C's `home` to E | refused: it would close a loop ([R20]) |
| 17 | D with a `home` | set the root to D | refused (`container-root-home`); after D's home is removed, allowed, and R is reported detached ([R22]) |
| 18 | D anchored on X | set D's anchor to Y; remove D's anchor | each refused (`container-anchor-fixed`, [R21]) |
| 19 | C with `home` P, the `home` of D, created by actor A | copy C in a session of actor B | the copy has C's entries, no `home`, `createdBy` B; D's `home` is still C; the copy is reported detached ([R23]) |
| 20 | a session with actor A | create a container titled "Café notes" with `home` C | name `cafe-notes`, `createdBy` A, `home` C; reported unplaced, as it has no anchor ([R3], [R24]) |
| 21 | a create request that holds `createdBy` | the call is made | refused (`actor-supplied`) |
| 22 | a head with the key `colour` | load; then rename the container | one warning naming `colour`; the head is written with `colour` unchanged ([R31]) |
| 23 | an entry file with the key `folded` | load; move the entry; remove the entry | one warning; the moved entry keeps `folded`; the removal reports that `folded` went with it |
| 24 | a revision-13 head with `childContainerIds` | load; then rename the container | `container-retired-key`, an error; the repository loads; the key nests nothing; the renamed head is written without it, and the result says so ([R1]) |
| 25 | P with `home` C, D with `home` P, E anchored on an entry of P with no `home` | slice of P | carries P without `home` and with `boundaryHome` C, and D with `home` P; does not carry E ([R27]) |
| 26 | at revision 12: C lists D in `childContainerIds`; D's anchor is not an entry of C | migrate | D's `home` is C; the report lists it as declared and as unplaced |
| 27 | at revision 12: D's anchor is an entry of R and of C, and of no other container | migrate | D's `home` is R ([R33]) |
| 28 | at revision 12: D's anchor is an entry of C and of E; both reach the root; neither is the root | migrate | D has no `home`; the report lists D as detached with candidates C and E |
| 28a | at revision 12: D's candidates are C and E; C's home is R; E is open, with candidates F (home R) and G (no candidate) | migrate | round 1 settles E with `home` F and leaves D open, because E is not yet known; round 2 finds that C and E both reach the root and settles D with no `home` ([R33]) |
| 28b | at revision 12: X's candidates are A and B; A's home is R; B's only candidate is X | migrate | B's `home` is X (step 1); X's `home` is A: B's chain returns to X, so B does not reach the root ([R33]) |
| 29 | at revision 12: D's anchor is an entry of C only, and C's anchor is an entry of D only | migrate | neither gets a `home`; the report lists both as left out for a loop |
| 29a | at revision 12: two containers with no name and the title "Notes", both given `home` C | migrate | both get the suffix: `notes-` and eight digits of each id ([R34]) |
| 29c | at revision 12: D1 and D2 both anchored on X; X is also an entry of C, and of no other container | migrate | D1 and D2 both get `home` C: neither is a candidate for the other ([R33]) |
| 29b | at revision 12: D's anchor is an entry of D with a parent | migrate | the entry is unchanged; the report lists D; validation gives `container-anchor-not-top` ([R35]) |
| 30 | at revision 12: a container with no `name`, titled "Wave 5 — Read as a human" | migrate | name `wave-5-read-as-a-human`; the report lists it |
| 31 | a session confined to C; D not nested in C | set D's `home` to C | refused: D's head is outside what the session may write ([R16]) |
| 31a | a session confined to C | copy a container; create a container with no `home` | each refused: the new container would be outside C ([R16]) |
| 32 | D anchorless, with X as an entry under Y | set D's anchor to X | refused (`container-anchor-not-top`); after X is moved to the top level, allowed ([R21]) |
| 32a | D anchored on X; record X no longer exists (a merge removed it) | remove D's anchor | allowed; the result reports it ([R21]) |
| 32b | D with `home` an id that names no container, named `notes`; E detached, named `notes` | validate | `container-home-unresolved` on D, no `container-detached` on D; `container-name-clash` on D and E ([R2], [R8], [R9]) |
| 32c | a head with no `name` | load | `container-name-invalid`; the repository loads; the container has no path until it is named ([R1]) |
| 33 | a slice of P whose `boundaryHome` names a container the slice does not hold | validate the slice | no diagnostic for `boundaryHome` ([R27]) |

---

## Schema changes

**Nothing in `docs/schema/2.0/` changes while this RFC is a Draft.** The files below are staged under `docs/schema/staged/` in the rollout's schema unit (ledger unit 3) and promoted at the flip. This table is what that unit builds.

| Schema file | Change |
|---|---|
| `container.json` | `childContainerIds`, `containerType` and `namespace` removed. `home` added (UUID string; `x-srs-reference` lineage, target `container`). `createdBy` added with `$defs/Actor`, byte-identical to `record.json`'s. `name` becomes required and gains the pattern `^[a-z0-9][a-z0-9._-]*$`; its description becomes "the container's segment in a path". `anchorInstanceId`'s description is reduced to its one job. Stays `additionalProperties: false`. |
| `stored-container-entry.json` | No property changes. The description states that an unrecognised key is carried by a reader (RFC-059 [R31]) and that the schema is the production contract. Stays closed; gains no `meta`. |
| `manifest.json` | `$defs/Slice` gains `boundaryHome` (UUID string, optional; provenance, so it carries no `x-srs-reference` annotation, as `externalRelationRefs` carries none). The `dataModelRevision` description gains revision 13 (one edit shared by the four RFCs). |
| `srsj-envelope.json`, and any other file that embeds the Container shape | Follow `container.json`; the logical entry admits carried unknown properties only as [R31] states (the schema stays closed). |
| `record.json`, `note.json`, `relation.json` | None. `$defs/Actor` in `container.json` joins the set that must stay byte-identical (RFC-046 [R1]); the check that enforces it gains the fourth file. |
| `discovery.json`, `composition.json` | Descriptions that name `effective(C)` and `childContainerIds` go with `DiscoveryQuery`, which RFC-058 removes. `composition.json`'s two `containerType` properties and its `containerScope` description are removed by RFC 3, which rewrites that file. Nothing in either file is changed by this RFC alone. |
| `projection-rules.md`, `metamodel-fidelity.md`, `generation-ledger.md`, the metamodel generator's Container entity | Updated for the properties above. |

Schema changes must be synced to:
- `srs-rust/crates/srs-schema/schemas/2.0/` (via `scripts/check-schema-sync.sh`)
- `srs-vscode/schemas/2.0/` (manual copy)

**What breaks, with counts** (three corpora, at revision 12; every one is handled by the migration):

- Every container without a `name` becomes invalid until migrated: 20 of 20, 115 of 148, 114 of 133.
- Every head with `childContainerIds` (0, 2 and 3 heads, holding 0, 15 and 19 edges) or `containerType` (10, 14 and 37 heads).
- No container breaks [R5] (0 anchors below top level), [R2] (0 name clashes after derivation) or [R8] (0 loops, 0 unresolved homes).
- Callers: `container create` and `container update` inputs lose `containerType` and `childContainerIds` and gain `home`; `container list` loses its `containerType` filter (RFC-058 B7); the diagnostic `section-container-ambiguous` is no longer reported; a tool that changed an anchor by update is refused.
- After migration, 10, 33 and 48 containers warn as detached and 0, 3 and 13 as unplaced, where no warning is given today.

---

## Rationale

**The child declares the edge.** One home is then a matter of shape: a field holds one value. With the edge on the parent, "at most one parent" is a rule that must be checked across every container. The cost is real and is the reverse of what RFC-034 chose: a container's scope can be enlarged by a write to a different file. The answer is that the write names the container it enlarges, an implementation must report it ([R17], [R20]), and a write restriction must count it ([R16]).

**Position stays on the home's outline.** A position stored on the child (an index, a "before X") would be a second order beside the outline's, and the two could disagree. The home's outline already orders the records a reader sees; the child sits where its anchor is. The price is the unplaced state, which is why it is valid and warned and not an error.

**Detached and unplaced are warnings.** The owner ruled it, and the migration needs it: 91 containers across the three corpora have no determinate home. If that were an error the migration would have to guess or stop.

**Errors in the home tree do not stop the load.** A loop or a clash can arrive by a merge. The tools that repair it need the repository open. RFC-051 already treats an unresolved pointer this way.

**Several insides, and no check.** A uniqueness rule would deny what real records have (an agenda and minutes) to keep a tree simple. The price is that "the inside of X" is a list. Name order makes the list stable.

**The anchor may be set once and never changed.** The owner's exception is that changing the anchor makes a different container. Setting an anchor on a container that has none is allowed, because without it an unanchored container could never be placed: 60 containers in the three corpora have no anchor (57 of them are detached after the migration), and position comes only from an anchor. Open Question 3 asks the owner to confirm this reading.

**Names are lower-case ASCII, and required.** A path is typed by people and agents, is compared as an exact string, and appears in addresses. One case and one alphabet remove every question of normalisation. The title stays free text for the reader. A required name means every nested container has a path; an optional one would leave most containers (249 of 301 today) reachable by id alone.

**Detached containers share one set of names.** The approved design lists it (part B9), and a detached path has to name one container. The cost: a copy of a detached container cannot keep its name, and two unrelated loose collections with one name cannot both be brought into a repository until one is renamed. The alternative, no check among detached containers, leaves them reachable by id alone.

**Another inside of the same record is not a candidate home.** An inside lists its anchor because the anchor is its own top entry. Counting that as "the anchor is listed there" would make two insides of one record each other's candidate, and both would be left detached though one container plainly holds the record. The price is one home in muDemocracy that the plainer rule would have set.

**A derived name is reported, not silent.** Deriving is the only inference this RFC lets an operation make, and only for a label. The operation says what it derived ([R17], [R35]).

**The copy has no home.** A copy that kept its home would clash by name with its source, and a copy that took the source's children would give those children two homes. Detached is the honest state for a thing nobody has placed yet.

**`boundaryHome`.** Dropping the top container's home silently would be "recognise and drop", which the Portability cell names as the fault. One id in the slice block preserves the fact and commits a reader to nothing.

**No `meta` on an entry.** `rfc-decision-cd27c096` rejected per-entry state and named per-entry data as a crossing to rule on. An entry is placement. Unknown keys are carried because the content contract requires it, and they fail the schema so that nobody mistakes carriage for a sanctioned extension point.

**Retired keys are an error, and not a fatal one.** If `childContainerIds` were carried as unknown content, a revision-13 repository could hold a second, unread nesting edge that an older tool still obeys. It does not stop the load, because a merge in git can bring the key back after the migration has run, and the tools must be able to open the repository to remove it.

**The migration settles containers in two steps.** A rule that reads "has a home chain to the root" while homes are still being set gives an answer that depends on when it is asked. Settling first everything that depends on no other home, and deciding an open container only when each of its candidates is known for good, gives one answer. It is also the cautious one: where two open containers wait on each other, neither gets a home.

**No schemas are staged in this pull request.** The rollout makes staging its own unit, after the RFCs are frozen.

---

## Alternatives Considered

### Alt A — Keep `childContainerIds` and make authors write it

It is the accepted mechanism. Rejected by the owner (design decision D3): authors did not write it (34 declared edges against 250 visible only by anchor), it is unordered and apart from the outline, and one parent would need a check across all containers.

### Alt B — Nest by the anchor alone

It is what rendering does today. Rejected: 30 containers in the three corpora are anchored on a record that several other containers list. Listing a decision in a topic thread was not meant to pull the decision's inside into the thread.

### Alt C — A home for records too

Rejected by the owner (D4). 1,647 instances in the three corpora are entries of more than one container, and 683 of none. A record is in the graph; only a container needs a place.

### Alt D — One inside per record

Keeps "the section container of X" a single answer. Rejected by the owner (D13): the graph is not denied to make a tree simpler.

### Alt E — Store position on the child

Rejected for the reason in Rationale: a second order.

### Alt F — A version and a successor for containers

The same form as a Record. Rejected for now by the owner. It would need a Relation to name a container, a rule for what an entry edit increments, and a migration that gives every container a first version. Change G states the reversal and how it is revisited.

### Alt G — `homeSetBy`, or a marker on homes the migration set

Rejected: it is a second attribution shape beside `createdBy` (`rfc-decision-16b20c56`: single-shaped), and it would mark as provisional a value that is, once stored, a declaration like any other. The report is the record.

### Alt H — Carry unknown keys in heads only

Rejected by the owner's ruling, which names entry files. A reader that failed on one entry would fail the repository just as surely.

### Alt I — Make the migration choose among several candidates by some further rule

For example the first by id, or the candidate with the most entries. Rejected by the owner's ruling: the migration sets a home only where the answer is determinate. A guessed home looks exactly like a declared one afterwards.

### Alt J — Deleting a home deletes or re-homes its children

Delete the nested containers too, or move them up to the deleted container's own home. Rejected: the first destroys arrangements the caller did not name; the second gives each child a home nobody chose for it, and may clash by name there. Refusing, or detaching on request, writes only what the caller asked for.

---

## Open Questions

1. **`identityInstanceId`: keep it as a separate pointer?** The owner left this to this RFC. *Recommendation:* keep it, unchanged (Change A4). In every corpus looked at, the two pointers never name different records on one container; the 12 containers where they "differ" have no anchor at all (two roots, ten loose collections). The alternative is to fold it into the anchor everywhere except the root. That removes 183 duplicate ids. It costs: the ten loose collections become insides of their purpose record, and the migration then sets a home for eight of them; RFC-013 [R3] and [R8] become rules of the root alone; the charter's sentence "its identity record is the semantic carrier" is reworded; and two insides of one record can no longer have separate purpose records.

2. **`namespace`: keep it?** *Answered* by `rfc-decision-74e9dd36` (*A property nothing has used is retired*): `namespace` is removed at revision 13 and the migration drops it (Change A3). No question remains.

3. **May a container with no anchor be given one?** *Answered* by `rfc-decision-a361e33d` (*A container's anchor is the context of its meaning; its home is where it is placed*): the text stands as written. A set anchor is never changed or removed, and an absent one may be set once (F4, [R21]); that decision is its basis.

4. **A container name is lower-case ASCII. (Decided in the text; to confirm.)** The sources say a name is "the container's name in a path" and that the migration derives one from the title; they do not fix its form. This RFC fixes `^[a-z0-9][a-z0-9._-]*$` ([R2]) and one derivation ([R3]). *Recommendation:* confirm for revision 13. The alternative, names in any script, needs a rule for normalisation and for comparing, and can be added later without breaking a stored name.
