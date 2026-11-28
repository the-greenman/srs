> **GitHub issue**: [the-greenman/srs#1056](https://github.com/the-greenman/srs/issues/1056)

# RFC-057: Relation targets rendered in place

**Status**: In Progress (Revision 5)
**Affects**: `ext:views-l2` (`DocumentSection.relationsPresentation`, `RelationPresentationEntry`), `docs/schema/2.0/composition.json`, `docs/schema/2.0/document-view-output.json`.

It amends two Accepted RFCs:
- **RFC-027**, Revision 5 → 6: rules [I-027-5], [I-027-6], [I-027-8]; a schema-file correction.
- **RFC-042**, Revision 7 → 8: [R13], in both its dataModelRevision-7 and dataModelRevision-8 readings.

It builds on:
- RFC-005 (installed relation types)
- RFC-008 (`typeDispatch`)
- RFC-020 (identity field, Rule [N+37])
- RFC-043 (arranged outline: [R7] promoting removal, [R9] headings by depth, [R19] a record's section container and `section-container-ambiguous`)
- RFC-042 Revision 5 ([R20]–[R24])
- RFC-056 (`FieldFilter`)

It cites RFC-050 (Draft) Alt B. It does not amend RFC-043.

**Owner ruling (2026-11-28):** a successor to `rfc-decision-8aed3412` is made (Change H, option 1). It is recorded as an accepted `rfc-decision` with a `supersedes` link when the RFC is accepted and folded (Stage 6).

**Author**: design draft from the owner's ruling of 2026-11-28 (srs-programme exercise 810f45b4, option E)
**Date**: 2026-11-28

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-11-28 | Initial draft, from the investigation "How a section follows a relation" (srs-programme, Research: Navigable repositories, part 2), a spike on srs-rust (`spike/relation-expand`, not merged) and the owner's choice of option E. |
| 2 | 2026-11-28 | Answers both Stage 3 reviews (srs#1056 comments).<br>**Design changes:**<br>• `expand` carries its own `typeFilter` and `fieldFilters`; the section's member filters no longer bind targets, because they would have hidden every part in the motivating examples.<br>• Depth is one path-carried budget, with a worked example.<br>• The container-based order rule is withdrawn: targets keep RFC-027's label order, and authored order stays in containers (8aed3412).<br>• The links block stays whole; expansion groups follow it.<br>**Rules made explicit:**<br>• Section-container entries render at their arranged depth (RFC-043 [R9]), with promoting removal (RFC-043 [R7]), and the ambiguity diagnostic comes from RFC-043 [R19].<br>• Tier 0 targets, `viewId` failures, cycles and duplicates under `both`.<br>• The JSON shape (`ProjectedExpansion`).<br>• The lead line per format.<br>**Text additions:**<br>• The draft successor decision statement.<br>• Consumers in "What breaks", with counts.<br>• Two more alternatives. |
| 3 | 2026-11-28 | Answers both second-pass reviews (srs#1056). Change F quotes [R13] as it stands today, including RFC-043's arranged-depth amendment (effective at dataModelRevision 8), and keeps it. Change G quotes RFC-027 [I-027-5], [I-027-6] and [I-027-8] in full and appends rather than replaces. Target headings follow RFC-020 [N+37] unchanged (no amendment to RFC-020). The anchor is removed from a section container by promoting removal, so its parts sit one level below the target. Tier 1 is recorded as removed (rfc-decision-53635966). Empty groups, exhausted-budget rows, cycles among section-container entries, the `text` format, diagnostic codes and the JSON details are pinned. The render-time exclusion clause, which cited no spec mechanism, is dropped. A "Forecloses" statement is added. Open Question 3 moves into Alt H. |
| 4 | 2026-11-28 | Third-pass reviews (0 blocking): order within a target; section-container entries are kept out of the `contains` recursion; the JSON form of cycle-hit and Tier 0 entries; the anchor and filter removals are render-time virtual removals; `container` from dataModelRevision 8; the fallback-row label when the lead line is suppressed; `recordHeading` widened for every record; an unsatisfied View falls back like an unresolved one; a conformance scenario list; editorial fixes. |
| 5 | 2026-11-28 | Owner ruling: a successor to rfc-decision-8aed3412 is made (Open Question 1 resolved). Implementation started; RFC file committed to branch rfc/057-relation-targets-in-place; schema changes made in `composition.json` and `document-view-output.json`. |

---

## Charter alignment

**Cell(s):** cell:conformance, cell:containment, cell:reference
**Decision mode:** complicated

**Governing cell preference:**
- *Conformance: one way over many.* Aligned. The proposal adds no section source and no second relation
  vocabulary. It gives the existing per-member relation declaration (RFC-027) a second rendering: the target
  in place, beside the label row. The removed `relation-query` capability returns inside that mechanism, not
  as a third source variant.
- *Containment: declaration over location.* Aligned. A part is reached only through a relation the
  Composition names. A record's section container is found by its declared `anchorInstanceId` (RFC-043
  [R19]), never by where the record happens to sit.
- *Reference: declared strength over convenient reach.* Aligned. Only installed relation types that the
  section names are followed, within a declared depth.

**Axis preference:**
- *Axis 5–11, Reliability over Renewal* (default pole). The removal ruling `rfc-decision-4f1e12e5` (entry 4)
  set the return trigger "a composition need neither live variant expresses". This is that return, made
  explicitly, without reviving the removed shape (Alt B). Standing behaviour (the structured-mode `contains`
  recursion, RFC-027 label rows) is unchanged.
- *Axis 1–7, Semantic Integrity over Practical Expression* (default pole). Rendering in place is
  presentation. It changes no relation, validity or state (layer rule 3). [R13], as amended, keeps the rule
  that a presented shape is not a claim.

**Decisions consulted:** rfc-decision-4f1e12e5, rfc-decision-cce3c00e, rfc-decision-9ee14517,
rfc-decision-8aed3412, rfc-decision-0750c62f, rfc-decision-0118e938, rfc-decision-c8704763,
rfc-decision-4431046e, rfc-decision-e99a9437, rfc-decision-7caca3a1, rfc-decision-53635966.

**Contradictions found:** `rfc-decision-8aed3412` (2026-09-17) rules that a telling's "context membership and
nesting are carried by Containers". RFC-042 [R13] carries that ruling: a different parent-child shape only
"through declared child containers alone". This RFC adds a second source of rendered nesting, a relation the
section names. Under `rfc-decision-4431046e` that is a change of position, so it needs a successor record.
The owner ruled on 2026-11-28 that a successor record is made (Change H).

The draft's case is that the two govern different things:
- 8aed3412 governs *tellings*: arrangements that differ from the MEANING tree, whose context must not sit
  on an edge.
- This RFC governs *presenting an edge* that already states something true, in depth instead of as a label.
- Context stays off the edge, because a placement's values are fields of the placement record.
- Order stays where 8aed3412 put it, in containers. This revision withdraws the order rule Revision 1 had
  added.

**One-way-per-goal:** Three mechanisms render related records today:
- `relationsPresentation` (RFC-027) renders label rows for named relation types.
- The structured-mode `contains` recursion renders `contains` children in full, hard-wired and unbounded.
- Nested sections (RFC-042 [R21]) render declared child containers.

This proposal collapses onto the first and adds no fourth. The structured-mode recursion then coexists with
it inside one section. The cost and the possible later collapse are in Open Question 2. It is not changed
here.

**Layer test:**
- Which layer owns this? The EXPRESSION plane, composition layer (`DocumentSection`), the same home as
  RFC-027's `relationsPresentation`.
- Consume or clone downward? Consume. It reads stored Relations and installed `RelationTypeDefinition`s
  (MEANING), and Containers' declared anchors and outlines (EXPRESSION, selection), through their
  identifiers. It re-implements neither traversal semantics nor membership.
- Does the layer below stand alone without this? Yes. Records, relations and containers are unchanged and
  valid with every Composition absent.

---

## Abstract

A section can name, for each record it renders, the relation types to show (RFC-027), but only as a row of
labels. This RFC lets an entry show its targets **in place**. Each related record is rendered beneath the
member through a named View or the section's own view resolution. It is optionally followed by the record's
own section container, filtered by the entry's own type and field filters, and bounded by a declared depth.

With it, a document can be built from reusable parts:
- A session renders each module-use with its own length, then the module it uses, with the module's
  components beneath.
- An agenda item renders its outcome, then the work package it is about.
- An evidence appendix renders each claim, then the sources that evidence it.

Nothing is copied, no relation is added, and every reader (editor, export, agent) gets it from the one
render path.

---

## Motivation

### Problem 1: A document cannot be built from reusable parts without copying them

A course, guide or plan is made of parts that are reused elsewhere. In muDemocracy's training package, a
session holds module-use records in running order. Each carries the placement's own values (its length in
this session, its notes) and reaches its module by a `uses` relation. The module's components live in the
module's own container, and the same module sits in two sessions at different lengths.

No mechanism in the standard can render that:
- `container-subset` renders a container's own members.
- `discovery-query` renders a computed selection.
- Neither starts from a member, follows a relation and renders what it reaches (srs-context findings
  2b82780b, 8ec35fce; srs-programme problem SP-201, suggested).
- Nested sections (RFC-042 [R21]) can't either. `childContainerIds` is an unordered, deduplicated set
  (RFC-034 [R3]): a module container appears once however often it is placed, and a placement's own values
  have nowhere to show.

Authors copy the part, or write a rendering script outside SRS, and the reuse the records model is lost on
the page.

### Problem 2: The renderer already follows one relation, invisibly and without bounds

When a section sets `titleFieldId`, implementations recurse through every rendered record's `contains`
children, rendering them in full, one level deeper each time. That is relation-following, but:
- hard-wired to one relation type;
- unbounded;
- switched on by a heading option;
- declared nowhere a reader of the Composition can see.

Authors who need parts by reference today misuse `contains` for it. A test on a prototype repository rendered
correctly that way, but the part-of tree then also placed the work package under the agenda item that
discusses it, claiming the item is *made of* the work package. That is a false claim on the MEANING plane,
made to get a presentation.

### Problem 3: Evidence drill-down has no rendering

"Show each claim this course rests on, and the sources that evidence it" needs two steps: a forward edge
(`derived-from`, to a claim) and then an inverse edge (incoming `evidences`, to that claim). RFC-027
already defines inverse display, but only as labels. A reader who wants to check a statement cannot open it
down to its source in a rendered document.

---

## Proposed Changes

### Change A: an entry may render its targets in place

A `relationsPresentation` entry gains an optional `expand` object. An entry without it behaves exactly as
RFC-027 specifies.

**Which targets.** For each member, an entry with `expand` takes the related instances RFC-027 selects for
it, with RFC-027's rules applying unchanged:
- The relation type must resolve to an installed definition ([I-027-2a], [I-027-2b]); a non-resolving entry
  is skipped with a diagnostic, as today.
- Only stored forward edges are read ([I-027-3]).
- Direction is honoured.
- Repeats within one (entry, direction) collapse to one ([I-027-5]).

[I-027-4]'s Relation `status` filter no longer selects anything, because `rfc-decision-4f1e12e5` (entry 1)
removed that field. It is cited here only for completeness.

Under `directions: "both"`, an instance reached both forward and inverse by one entry is expanded once,
in its forward group, and is not repeated in the inverse group.

**How targets render.** The selected targets render **in place** instead of as labels, shaped by the
choices in `expand`:

- **`viewId`** (optional). The View used to render each target. When absent, the target is rendered by the
  section's own resolution (`typeDispatch`, then `renderViewId`, then the baseline). That is usually right,
  because the section already says how each type looks.
- **`container`** (optional, default false). When true, each target is followed by its **section
  container**, the container whose `anchorInstanceId` is the target (RFC-043 [R19]). That container's
  entries render in their arranged order and at their own depth, excluding the anchor: the target has just
  rendered, as that container's lead content (compare RFC-042 [R22]). This is how a module's components
  appear under it. A target that anchors no container renders alone, silently. A target on which two or more
  containers are anchored renders alone, with RFC-043 [R19]'s `section-container-ambiguous` diagnostic. The
  anchor and filtered-out entries are removed by RFC-043 [R7]'s promoting removal (see Removal semantics).
  `container` relies on RFC-043's anchors and outlines, so it is honoured from dataModelRevision 8. In an older
  corpus, `container: true` is a repository-validation warning (`expand-container-unsupported`) and is ignored.
- **`typeFilter`** (optional, a list of type keys, `namespace/name`). It restricts which targets and which
  section-container entries render. Absent or empty means all.
- **`fieldFilters`** (optional, RFC-056 `FieldFilter` list, all of which must hold). It restricts targets
  and section-container entries by their own field values. A Tier 0 instance never matches a non-empty
  list, as in RFC-056.
- **`depth`** (optional, default 1, minimum 1). How far expansion may reach from this entry (Change C).

**Consequences of the filters.** The section's own member filters bind the section's members only:
- A container-subset section's `source.typeFilter`.
- A discovery-query section's `source.query`.

They do not bind targets. A section listing only `training/module-use` would otherwise render none of the
modules it uses. Expansion has its own filters for that reason. A participant handout uses them:
`fieldFilters` keeps only components whose `visible_to` is participants or both, and the section's
`typeDispatch` routes components to a View that hides `facilitator_notes`.

**Typeless instances.** An instance without a type (a Tier 0 note) never matches a non-empty
`expand.typeFilter` or `expand.fieldFilters`. Tier 1 was removed from the standard
(`rfc-decision-53635966`), so every instance is a Tier 0 note or a Tier 2 record.

**Removal semantics.** A filtered-out target does not render, and its section container is not rendered
through it, because there is no target to open. This differs from RFC-043 [R7]: a target is not an outline
entry, so there is no run to promote.

Inside a section container, two kinds of entry are removed by RFC-043 [R7]'s promoting removal, so their
descendants move up one level:
- the anchor, which has just rendered as the target;
- any entry that fails the expansion's filters.

Both are **render-time virtual removals** in the sense of RFC-043 [R7]'s last sentence. No container is
mutated, and the `arrangement-pointer` rule does not apply (RFC-043 [R13]). Effective depth is computed after
both removals. In the usual layout (the anchor at depth 0, its parts at
depth 1), the parts therefore render one level below the target, with no level skipped.

What becomes possible: a document assembled from records that live once, rendered wherever they are used,
each use with its own values. What becomes forbidden: nothing valid today.

**What this forecloses:**
- Authored order or context carried on an edge for presentation. Order of placed parts stays in containers,
  and a placement's values stay on the placement record.
- A second, View-level or source-level, way to render related records.
- Readers of expanded output depending on anything other than a record's declared anchor (RFC-043 [R19]) to
  find its parts.

What it costs implementations:
a recursion with state (depth and the open path), an anchor index for [R19] lookups, and a nested JSON
shape.

### Change B: where expanded targets sit

Expansion uses one level reference. **The member's level** is the per-record heading level the section
gives that member, whether or not a heading is actually emitted:
- `3 + depthOffset` for a flat section;
- `3 + depthOffset + d` for an arranged member or nested section at depth `d` (RFC-042 [R23], RFC-043
  [R9]).

Inside an expansion, a rendered target's level, or a rendered section-container entry's level, becomes the
member level for that instance's own expansions.

A record reached by the structured-mode `contains` recursion counts as part of its section member. It
expands with the member's (unlimited) budget, at the heading level the recursion gives it.

**Order within a target.** A target follows the same order as a member, with its section container last:
1. its own fields;
2. its links block (non-expanding entries);
3. its own expanding groups, while its budget allows;
4. its section-container entries.

**Order within a member.** The member's own content renders first. Then RFC-027's links block renders,
whole and unchanged, from the non-expanding entries ([I-027-6]). Then each expanding entry's groups follow,
in `include[]` order, forward before inverse. Then the member's structured-mode `contains` children follow,
under their existing rule.

**A group** is the targets of one entry in one direction that render in full. It opens with a **lead line**
carrying the entry's row label (RFC-027 Change B ladder), which is not a heading:
- markdown: `*<label>*` as its own paragraph;
- html: `<p class="srs-expand-label srs-relationtype-<key>"><label></p>`;
- adoc: `_<label>_` as its own paragraph;
- text: the label alone on its own line.

An author suppresses it with an empty `forwardLabel` or `inverseLabel`. The targets follow in RFC-027
[I-027-5] order (display label, then `instanceId`).

When the override is empty, the group's fallback row (below) takes its label from the default ladder: the
installed definition's label, else the humanised key.

**Empty and partial groups:**
- A group with no target rendered in full has no lead line.
- Targets that fall back to a label render as one RFC-027 row at the group's position, after any targets
  rendered in full. The fallbacks are an instance already on the open path (Change D) and an exhausted
  depth budget (Change C).

**Order is not authored here.** When parts must appear in an authored order, the order belongs to a
container, as `rfc-decision-8aed3412` rules: placement records in an arranged container, each expanding
to one part. That is the session and module-use pattern.

**Heading levels:**
- Each target renders at **member level + 1**.
- Its section-container entries render at **member level + 2 + the entry's effective depth** (RFC-043 [R9]),
  depth counted after the promoting removals of Change A.

*Worked example.* A module-use member is at level 4. Its module renders at level 5. The module's container
holds the module at depth 0 and two components at depth 1. Removing the anchor promotes the components to
depth 0, so they render at level 6.
- Levels above 6 follow RFC-042 [R23] in markdown, html and adoc: emitted at 6, with a diagnostic, never a
  failure. The JSON projection carries no levels and is unaffected.

**Target headings.** A target's heading follows RFC-020 Rules [N+1] and [N+37] unchanged, as for any record
in the section:
- the section's `titleFieldId`, when it resolves in the target's type;
- otherwise the target type's effective identity field;
- otherwise no heading.

A Tier 0 target's heading is its note title. RFC-020 is not amended.

Neither a target nor a section-container entry is subject to the structured-mode `contains` recursion,
whatever `titleFieldId` says. Only `expand` opens further levels.

*Edge case.* An ineligible `titleFieldId` (RFC-020 [N+1]) gives no heading, with no identity fallback, exactly
as for members.

**Tier 0 targets and entries.** A note, as a target or as a section-container entry, renders in text formats
as notes render today: its title as the heading, then its sections. Notes have no `ProjectedRecord` (RFC-027
rule 8). In JSON, a Tier 0 target is emitted as a label in `relations`. A Tier 0 section-container entry is
omitted from `entries` by promoting removal, so the depths of its Tier 2 descendants are recomputed (Change E).

### Change C: depth

Depth is **one budget carried down the expansion path**:
- At a section member, the budget is unlimited.
- When entry E expands from a node whose budget is *b*, each target's budget is `min(b, E.depth) − 1`.
- Inside a target, an expanding entry F fires only while the target's budget is at least 1. Otherwise F
  renders as an ordinary label row at its group position (Change B).
- So an inner entry with a larger `depth` is still capped by the budget it inherits.

The section's `relationsPresentation`, expanding entries included, applies to targets and to their
section-container entries, which carry the target's budget.

*Worked example.* Entry A has depth 2 and entry B has depth 1.
- From a member (unlimited), A expands a target with budget `min(∞, 2) − 1 = 1`.
- Inside it the budget is 1, so B fires and gives budget `min(1, 1) − 1 = 0`, and A fires and gives
  `min(1, 2) − 1 = 0`.
- At budget 0, nothing expands further. Entries render as label rows.

### Change D: the open path and cycles

**The open path** is the section member followed by every target and section-container entry currently
being expanded beneath it. An instance already on the open path, reached as a target or as a
section-container entry, is not rendered in full again:
- As a target, it falls into the group's label row (Change B).
- As a section-container entry, it renders as its heading alone, with no fields and no expansion.

Either way the renderer emits the warning diagnostic `expand-cycle`, naming the instance and the path. In
JSON, a cycle-hit section-container entry is emitted in `entries` with its identifiers, `recordHeading` and
`depth` only: no field values and no `expanded`.

An instance reached on two different paths renders on each. That is reuse per place, consistent with
RFC-042 [R24].

Expansion never changes which records a section selects. It only changes how each selected member is shown.

### Change E: the JSON projection

`document-view-output.json` gains a definition, `ProjectedExpansion`:
- `relationType`;
- `direction` (`forward` or `inverse`);
- `label`;
- `targets`: a non-empty list of the Tier 2 targets rendered in full, in which each item holds `record`, the target's `ProjectedRecord`, and, when
  `container` is true and the target anchors exactly one container, `entries`. These are the section
  container's Tier 2 entries as `ProjectedRecord`s, each carrying its effective depth as RFC-043 [R11]
  defines for projected members, after the promoting removals. `entries` is omitted when there is no such
  container. Tier 0 entries are omitted.

`label` is the row label, or the empty string when the author suppressed it.

A `ProjectedRecord` gains an optional `expanded` list of `ProjectedExpansion`, with one item per expanding
entry and direction that has surviving targets. Expanded targets are not also emitted in
`ProjectedRecord.relations`. Three kinds of target remain in `relations`, as an ordinary row with the
entry's label:
- one that fell back to a label (a cycle, Change D);
- one beyond the depth budget (Change C);
- a Tier 0 target (Change B).

The description of `recordHeading` is widened for every record, so that one field keeps one meaning: "the
record's per-record heading by RFC-020 [N+1]/[N+37]". That is what implementations already emit for members.
The description of
`ProjectedRecord.depth` gains "also for a section-container entry under an expansion, RFC-057".

### Change F: RFC-042 [R13], amended (Door 3, Revision 8)

[R13]'s sentence on where a telling's shape lives has two readings today:

**Revision-7 corpora** (dataModelRevision below 8). The text reads:

> "A Composition MAY present a parent-child shape that differs from `contains`, through declared child
> containers alone ([R21]); that shape is a presentation arrangement and MUST NOT be read as a claim about the
> records, exactly as the order sentence above already states for order."

**Revision-8 corpora and later.** RFC-043 amended it to read:

> "a Composition MAY present a parent-child shape that differs from `contains`, through declared child
> containers ([R21]) or through the `depth` of the entries of a container rendered by an `"arranged"` section
> (RFC-043 Change C). That shape is a presentation arrangement and MUST NOT be read as a claim about the
> records; nesting is derived from entry depth and carries no meaning beyond layout (RFC-043 [R5], [R13])."

This RFC adds a source to each reading and removes none.

**Revision-8 text, amended:**

> "a Composition MAY present a parent-child shape that differs from `contains`, through declared child
> containers ([R21]), through the `depth` of the entries of a container rendered by an `"arranged"` section
> (RFC-043 Change C), or through relations a section names for in-place rendering (RFC-057). Each such shape
> is a presentation arrangement and MUST NOT be read as a claim about the records; nesting is derived from
> entry depth, or from the named relation, and carries no meaning beyond layout (RFC-043 [R5], [R13];
> RFC-057)."

**Revision-7 text, amended:** "…through declared child containers ([R21]) or through relations a section
names for in-place rendering (RFC-057); either shape is a presentation arrangement…", with the rest
unchanged. The word "alone" is removed deliberately, because the sentence now names two sources.

The capability needs no dataModelRevision change, so both readings gain in-place rendering at once. The
`container` option alone waits for dataModelRevision 8 (Change A).

### Change G: RFC-027, amended (Door 3, Revision 6)

Each rule keeps its text and gains an appended sentence. Nothing is replaced.

- **[I-027-5]** today: "Output MUST be deterministic: rows in `include[]` order, forward before inverse per
  entry; within a row, related instances ordered by display label ascending then `instanceId` ascending, both
  in Unicode code point order; repeated related instances within one (entry, direction) rendered once."
  *Appended:* "The same order governs the targets of an expanding entry (RFC-057), whose groups follow the
  links block."
- **[I-027-6]** today: "The links block MUST render after the member's rendered content (fields and field
  groups for Tier 2; fields for Tier 1; body content for Tier 0) and before any nested subsection members. When
  no edge survives selection for a member, the block MUST be omitted entirely for that member."
  *Appended:* "The links block holds the rows of non-expanding entries only; expanding entries render after
  it as RFC-057 Change B specifies."
- **[I-027-8]** today: "In the JSON projection, for members that project as `ProjectedRecord`, surviving rows
  MUST be emitted as `ProjectedRecord.relations` in the Change C rule-8 shape and order; members with no
  surviving edges MUST omit the property. Tier 0/1 members are outside the JSON projection's `relations`
  property (rule 8)." *Appended:* "An expanding entry's Tier 2 targets rendered in full are emitted in
  `ProjectedRecord.expanded` instead (RFC-057 Change E); its label fallbacks and Tier 0 targets remain rows."
- `RelationPresentationEntry` gains `expand`.
- RFC-027 names `document-view.json` in its Affects line, in Change A's `RelationsPresentation` heading and in
  its Schema changes table. The definitions live in `composition.json`, and Revision 6 corrects all three.
  RFC-027's mentions of Tier 1 stand as history (`rfc-decision-53635966`).

### Change H: the successor to `rfc-decision-8aed3412`

The owner ruled on 2026-11-28 that this is a change of position, and that a successor record is made
(`rfc-decision-4431046e`). It keeps 8aed3412's whole statement and adds:

> "A section may also present, in place, the records a stored relation reaches from each member, as
> RFC-057 specifies. That is a presentation of an edge that already holds; it carries no context. A
> placement's own values are fields of the placement record. The order of placed parts is carried by the
> container that holds the placements. Context is still never carried on an edge, and the MEANING tree is
> unchanged."

The successor is created at acceptance, as an `rfc-decision` linked to 8aed3412 by `supersedes`, in the same
change that folds Change F.

### Answering RFC-050 Alt B

RFC-050 (Draft) rejected reaching a Part "through its anchor record without a declared edge", because
`anchorInstanceId` is the typing anchor and using it as the nesting edge would create a second
container-to-container path. This RFC uses no anchor as an edge. The edge is a stored, installed relation the
section names. [R19] is consulted only after that edge has reached a record, to find that record's own
container. Containers still reference containers only through `childContainerIds`.

---

## Conformance Rules

> **[R1]** A `RelationPresentationEntry` MAY declare `expand`. An entry without `expand` MUST render exactly as
> RFC-027 specifies, and a Composition with no `expand` MUST render exactly as before this RFC.
>
> **[R2]** For each member, an entry with `expand` MUST select related instances by RFC-027 [I-027-2a],
> [I-027-2b], [I-027-3] and direction, MUST collapse repeats within one (entry, direction), and under
> `directions: "both"` MUST expand an instance reached in both directions only in the forward group.
>
> **[R3]** A selected target MUST NOT render if it fails `expand.typeFilter` (when non-empty) or
> `expand.fieldFilters` (when non-empty). A Tier 0 instance never matches a non-empty filter. The section's
> own member filters MUST NOT be applied to targets.
>
> **[R4]** A surviving target MUST render through `expand.viewId` when it resolves, else through the section's
> `typeDispatch`, then `renderViewId`, then the baseline. A `viewId` that names no installed View MUST be a
> repository-validation warning `expand-view-unresolved`. At render time it MUST produce the same diagnostic
> and fall back to the section's resolution. A View the target does not satisfy MUST fall back
> with the warning `expand-view-unsatisfied`, by the same resolution as an unresolved `viewId` (the
> section's `typeDispatch`, then `renderViewId`, then the baseline).
>
> **[R5]** A Tier 2 target's heading MUST follow RFC-020 Rules [N+1] and [N+37]. A Tier 0 target's heading MUST
> be its note title. Section-container entries take their headings the same way. Rendering a target or a
> section-container entry MUST NOT start the structured-mode `contains` recursion for it.
>
> **[R6]** When `expand.container` is true, after each target an implementation MUST render the entries of the
> container anchored on the target (RFC-043 [R19]), in arranged order, at their effective depth. The anchor and
> every entry failing `expand.typeFilter` or `expand.fieldFilters` MUST be removed by RFC-043 [R7]'s promoting
> removal, as render-time virtual removals (RFC-043 [R7]), before effective depth is computed. Within a target,
> the order MUST be its fields, its links block, its expanding groups, then its section-container entries.
> `container` MUST be honoured only at dataModelRevision 8 or later. Below that it MUST be ignored, with the
> repository-validation warning `expand-container-unsupported`. When two or more containers are anchored on the target, it MUST emit
> `section-container-ambiguous` and render the target alone.
>
> **[R7]** Within a member, the order MUST be: the member's content, then the RFC-027 links block of
> non-expanding entries, then each expanding entry's groups in `include[]` order with forward before inverse,
> then the structured-mode `contains` children. Within a group, targets rendered in full MUST follow RFC-027
> [I-027-5] order, followed by one RFC-027 row holding the group's label fallbacks, if any. A group with no
> target rendered in full MUST have no lead line.
>
> **[R8]** A target MUST render at the member level + 1, and its section-container entries at the member level
> + 2 + their effective depth, where the member level is the per-record heading level the section gives that
> member (RFC-042 [R23], RFC-043 [R9]). For an instance's own expansions, the level of a rendered target or section-container
> entry is its member level. A record reached by the structured-mode `contains` recursion expands as part of
> its section member, at its recursion heading level. In markdown, html and adoc, levels above 6 MUST follow
> RFC-042 [R23]'s clamp and diagnostic.
>
> **[R9]** Each group with a target rendered in full MUST open with a non-heading lead line carrying the entry's
> row label: markdown `*<label>*`, adoc `_<label>_`, each as its own paragraph; html a `p` element with classes
> `srs-expand-label` and `srs-relationtype-<key>`; text the label alone on its own line. The lead line is
> omitted when the applicable `forwardLabel` or `inverseLabel` is the empty string. The group's fallback row
> then takes its label from the default ladder (the installed label, then the humanised key).
>
> **[R10]** Depth MUST be computed as Change C states: unlimited at a section member, `min(b, E.depth) − 1` for
> each target of entry E, and inside an instance whose budget is below 1 every expanding entry renders as a
> label row at its group position. The
> section's `relationsPresentation` MUST apply to targets and to their section-container entries, with the
> target's budget.
>
> **[R11]** An instance already on the open path MUST NOT be rendered in full again. As a target it MUST fall
> into its group's label row. As a section-container entry it MUST render as its heading alone, without
> fields or expansion. In JSON, such an entry MUST carry its identifiers, `recordHeading` and `depth` only.
> Either way it MUST produce the warning `expand-cycle`. The same instance reached on
> different paths MUST render on each.
>
> **[R12]** A Tier 0 target or section-container entry MUST render in text formats as a note renders. In JSON a
> Tier 0 target MUST be emitted as a label in `ProjectedRecord.relations`, and a Tier 0 section-container
> entry MUST be omitted from `entries` by promoting removal.
>
> **[R13]** Expansion MUST NOT change the section's selected members, any Relation, any Container, or any
> record's validity or state.
>
> **[R14]** In the JSON projection, the Tier 2 targets an expanding entry renders in full MUST be emitted in
> `ProjectedRecord.expanded` and MUST NOT also be emitted in `ProjectedRecord.relations`. Fallback labels
> (cycle, depth budget, Tier 0) MUST be emitted in `relations`.

### Conformance scenarios

To land under `conformance/` with the fold, one fixture each:
1. A member with one forward target and `container: true`: the target renders, then its parts, one level
   below, with the anchor removed ([R2], [R6], [R8]).
2. The same part reached from two members: it renders under each ([R11], reuse).
3. `directions: "both"` with an instance reached in both directions: it expands once, forward ([R2]).
4. Entries A (depth 2) and B (depth 1): the Change C worked example, including the label rows at budget 0
   ([R10]).
5. A cycle: a target that relates back to its member, and a member that is an entry of its target's section
   container ([R11]).
6. `expand.typeFilter` and `expand.fieldFilters` with a filtered-out target and a filtered-out entry
   (promotion) ([R3], [R6]).
7. A Tier 0 target and a Tier 0 entry, in text and JSON ([R12]).
8. An unresolved and an unsatisfied `viewId` ([R4]).
9. Two containers anchored on one target: `section-container-ambiguous` ([R6]).
10. A Composition with no `expand`: output identical to before ([R1]).

---

## Schema changes

| Schema file | Change |
|---|---|
| `composition.json` | `$defs.RelationPresentationEntry` gains optional `expand`, an object (`additionalProperties: false`) with optional `viewId` (uuid), `container` (boolean, default false), `typeFilter` (array of strings), `fieldFilters` (array of `#/$defs/FieldFilter`, the RFC-056 definition already present in `composition.json`), and `depth` (integer, minimum 1, default 1). |
| `document-view-output.json` | New `$defs.ProjectedExpansion` (required `relationType`, `direction` enum `forward`/`inverse`, `label` string that may be empty, `targets` with `minItems: 1`), where each `targets` item is an object (`additionalProperties: false`) with required `record` (`ProjectedRecord`) and optional `entries` (array of `ProjectedRecord`). `ProjectedRecord` gains optional `expanded` (array of `ProjectedExpansion`). The descriptions of `recordHeading`, `ProjectedRecord.depth`, `relations` and `ProjectedRelationTarget` are updated to cite RFC-057. |

Schema changes must be synced to `srs-rust/crates/srs-schema/schemas/2.0/` (`scripts/check-schema-sync.sh`)
and `srs-vscode/schemas/2.0/`.

**What breaks:** nothing that exists today.
- `expand` is optional and appears in no Composition.
- `relationsPresentation` itself is used in 58 Composition files across the corpora checked (14 in muSrs, 24
  in srs-programme, 20 in the clerk handbook; none in the spec repository or srs-context). All render as
  before ([R1]).
- No record, relation or container changes, and there is no `dataModelRevision` change.

Consumers of rendered output change only where a Composition adopts `expand`:
- MCP `composition` resources, srs-web, the VS Code renderer and the OKF export see expanded markdown.
- Agents reading the JSON projection find an expanding entry's targets in `expanded`, not in `relations`
  ([R14]). An agent that reads only `relations` sees fewer rows for that entry.

---

## Rationale

The investigation (srs-programme, Research: Navigable repositories, part 2; options document attached
there) compared seven designs against twelve criteria on a worked example: a meeting whose agenda items reuse
work packages. A spike on srs-rust implemented this design in about 175 lines of code, of which about 50
concerned where the option is declared and the rest the expansion. The choice of home is therefore about the
standard, not the implementation.

`relationsPresentation` is the right home because it already does three of the four things the capability
needs:
- it is per member;
- it names relation types and directions against installed definitions, with validation;
- it applies to every section source.

Revision 2 removes the one place Revision 1 departed from RFC-027: an order rule based on containers. That
rule was nondeterministic when targets shared several containers, and it duplicated what containers already
do. Keeping label order for targets, and authored order in containers, leaves one home for order.

Filters belong on `expand` rather than reusing the section's member filters, because the two select
different things. The section's filters say which records are members; expansion's filters say which parts
of them show. Reusing one for the other would hide the parts in every motivating example.

---

## Alternatives Considered

### Alt A: an option on the container-subset section

A `follow` object on an arranged container-subset section is functionally equivalent and is the same code.
It was not chosen for three reasons:
- it creates a second place where a Composition names relation types, with its own direction vocabulary;
- it is limited to one source variant;
- it gives up RFC-027's validation and label ladder.

### Alt B: bring back `relation-query`

The removed variant listed the neighbours of one literal instance (`fromInstanceId`). It did not run per
member and did not nest, and a package naming a content id is what RFC-050 removes. A per-member revival
would be a third source that selects instead of nesting. That fails the return clause of
`rfc-decision-4f1e12e5` ("re-enters as an evidence-shaped design").

### Alt C: a declared child container per placement

Each placement would anchor a container holding the part, declared in `childContainerIds`. This fits [R13]
as written, but a set cannot place the same part twice, and the placement's meaning moves into arrangement.

### Alt D: a reference-mode field expanded by a View

The placement would hold the part's id in a `ref` field in `reference` mode. But a reference value "is a
value, not a Relation" (RFC-032 [R5]), so the graph, neighbours and evidence never see the link, and a
package that models `uses` as a relation would have to model it twice.

### Alt E: a relation renderer at View level

A FieldView-like row in a View that renders a relation's targets, after RFC-036's composite renderer
precedent. Views are per type and record-scoped (ext:views-l1). They know fields, not relations, and RFC-027
placed relation display on the section deliberately. A View-level renderer would put a second relation
vocabulary at a lower layer and duplicate RFC-027's selection rules. That fails layer rule 1 (one home) and
one way over many.

### Alt F: a separate section property (`relationsExpand`)

A sibling of `relationsPresentation` holding only expansions. It would repeat the relation type, direction,
labels and validation that `relationsPresentation` entries already carry, and an author would have two lists
to keep consistent.

### Alt G: use `contains` as the "uses" edge

This works today with the structured-mode recursion, but it makes the part-of tree say that a placement is
made of the part (Problem 2). It is acceptable in a throwaway prototype, never in a standard repository.

### Alt H: strata on the Blueprint (srs-programme exercise e936c7bf)

Declared strata decide *which* path a drill-down follows, and they need a rendering mechanism such as this
one. Strata complement this RFC rather than replace it: a Blueprint's strata could supply a document type's
default `expand` entries. The expectation recorded here is that the strata RFC cites this mechanism for its
drill-down composition rather than defining its own (srs-programme planning brief "A shared practice that
refines itself", Unit D).

---

## Open Questions

1. *Resolved 2026-11-28:* the successor to `rfc-decision-8aed3412` is made (Change H).
2. **The structured-mode `contains` recursion.** It now coexists with expansion in one section: two
   mechanisms render children of a record, one hard-wired and unbounded, one declared and bounded. Should a
   later revision re-describe it as an implicit `expand` entry for `contains`, keeping today's output, so that
   one mechanism remains? Not now, because changing it would alter every structured section's output.
