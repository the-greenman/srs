> **GitHub issue**: [the-greenman/srs#294](https://github.com/the-greenman/srs/issues/294)

# RFC-037: Normative field-row rendering baseline

**Status**: Implemented (Revision 6)
**Affects**: `ext:views-l2` (RFC-001 Change A, Default Rendering Baseline Step 4; Heading Hierarchy table; the RFC-027 Rows bullet), `ext:themes-l1` (RFC-002 Rule `[T-8]` and its class injection table, `ElementTemplates.fieldRow`), RFC-027 Change C rule 3, RFC-036 Change C (composite baseline boundary) and its Open Question 2. *(Revision 5)* `ext:views-l1` (`FieldView`) and `docs/schema/2.0/view.json`, which gain the optional `labelMode` property; the `com.semanticops.srs/metamodel` package, which gains the Field the generator emits for it.
**Implementation**: [the-greenman/srs-rust#782](https://github.com/the-greenman/srs-rust/issues/782)
**Author**: the-greenman (design decisions of 2026-07-31 on #294); drafted by the epic-256 worker
**Date**: 2026-07-31

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-07-31 | Initial draft. Encodes the nine owner decisions of 2026-07-31 on #294. |
| 2 | 2026-07-31 | Spec-integrity and completeness review. Adds Change 0 (exact Step 4 replacement text) and a fold-in target table; adds row separation and block-list termination (`[FR-037-7]`), without which a block list swallows the following row; makes entry ordering cardinality-neutral; carves composite-range fields out to RFC-036 Change C; covers Tier 1 and Tier 0; resolves the relation-row class contradiction via `srs-relationtype-*`; makes class emission independent of `ext:themes-l1`; amends `[T-8]`'s rule text, not only its table; drops "or replace" (contradicted `[T-3]`); corrects the export-diff count to 86 and states the measurement; declares the MAY→MUST placeholder promotion; adds `adoc` `+` continuation. Value stringification for non-string datatypes recorded as out of scope (Open Question 2). |
| 3 | 2026-07-31 | Accepted after two review rounds. Corrects the composite carve-out, which named `inline` as a `datatype` (it is a `mode`) and stranded reference-mode `ref` fields with no defined row form, contradicting `[CR-036-3]`; unifies continuation indentation on two spaces and folds the blank-line entry case into `[FR-037-8]`; gives the `html` multi-entry row its enclosing `div` so it can carry the classes `[T-8]` requires; defines Tier 1 array values and `TypedField.label`; extends row separation to relation rows; scopes `[FR-037-19]` to `[FR-037-1]`'s paths; makes the five-step normalisation rule normative independently of `ext:themes-l1`. Spec records authored in `srs/srs/`: `records/subsections/07-7-ext-views-l2.json` (Step 4 replacement, Rows bullet, Heading Hierarchy row, new *Normative Field-Row Form* subsection) and `records/extensions/ext-themes-l1.json` (`[T-8]` rule text and injection table, `[FR-037-12]`–`[FR-037-14]`, `[FR-037-19]`). |
| 4 | 2026-09-09 | Owner ruling on the-greenman/srs#714, executing the disposition on srs-rust#973 after the post-#563 render review. Amends `[FR-037-3]`: a scalar value whose first line begins a block-level construct (fenced code, unordered list item, ordered list item, table row, ATX heading, blockquote, thematic break) MUST begin on the line following the label, instead of sharing the label's line; an inline value keeps the compact form unchanged. Measured on master: 21 of 366 multi-line field values render broken today (17 unordered list, 2 blockquote, 1 table, 1 ordered list; 0 fenced code, guarded only by an incidental caption convention on the 68 `example` records). Fixes the presentation layer per `finding-153f4d63` rather than constraining record content. Rejects a Theme-level fix (`compositeFieldRowTemplates`) as a second rendering path for one case, per the Conformance cell's "one way over many." Consequence: the caption sentence on the 68 `example` records is now an editorial choice, not a load-bearing workaround — removing captions is a separate, out-of-scope unit. No schema change; render is byte-unchanged in this revision (the pinned CLI does not yet implement it — srs-rust#973). Spec record updated: `srs/records/tier-2/mechanism-e01a3121.json` (*Normative Field-Row Form*, Scalar rows). |
| 5 | 2026-09-19 | **Door 3 revision** (srs#827), executing the owner's ruling of 2026-09-19 on srs#794 (Option B, narrowed). Change K gives `FieldView` an optional `labelMode` (`inline` — the default, today's forms; `none` — the value alone, no label and no colon), the first mechanism in the specification by which a field row may omit its label. New rules [FR-037-20]–[FR-037-22]; [FR-037-1]–[FR-037-19] are unamended, including [FR-037-19] and [T-3]: a Theme still wraps what the baseline emits and gains no label-suppression path of its own. Additive schema change to `docs/schema/2.0/view.json` with **no** `dataModelRevision` bump, on RFC-034's `childContainerIds` precedent, and a metamodel Field emitted by `scripts/gen-metamodel-package.mjs`. The companion half of the same ruling is RFC-001 Revision 11, Rule [N+38] (duplicate per-record heading suppression), which lands in the same PR on RFC-001's own surface. Render is byte-unchanged in this PR: the pinned CLI (`v0.1.0-build.388`) implements neither rule, and this repository's Compositions declare no View carrying `labelMode` — the data half is srs#794, the implementation the-greenman/srs-rust#1089. Change L (owner ruling on Open Question 8, same date) widens `[FR-037-1]` from the Default Rendering Baseline alone to every `DocumentView` emitted in a covered format, bound View or not, and amends `[FR-037-19]`'s closing sentence accordingly: one row form on both paths, which is the Conformance cell's one-way-per-goal applied to the row itself rather than only to the label. A bound View's `ExportConfig` still selects and orders rows (`omitEmptyFields`, `fieldOrder`, `preamble`, `[T-10]` unchanged). Consequence stated: a renderer drawing bound-View rows in a shape of its own is non-conformant, where before it was undefined. Consumers checked — srs-rust emits both paths through one function, srs-web and muDemocracy.org through the WASM bindings over it, srs-vscode through the CLI over it — no known divergence. Open Question 8 closed. |
| 6 | 2026-12-03 | Implemented. Rev 1-3 in the-greenman/srs-rust#782 (#786); Rev 4 in srs-rust#973 (#1019); Rev 5 `labelMode`, [FR-037-20]-[FR-037-22] and the widened [FR-037-1] in srs-rust#1089 (#1092); the pin has since advanced past all three. The two passages that described Rev 4/Rev 5 as awaiting the pin or the implementation now say they have landed. Status bookkeeping only; no normative change. |

---

## Charter alignment (Revision 5 amendment, srs#827)

**Cell(s):** cell:conformance, cell:portability

**Decision mode:** complicated

**Governing cell preference:** Conformance — *one way over many* (`rfc-decision-cce3c00e`). Aligned, and this is the reason `labelMode` is a single property in a single place. A field row's label is either emitted or it is not, and after this revision exactly one declaration decides which: `FieldView.labelMode`. No Theme path is opened ([T-3] is untouched, [FR-037-19] is amended only in its closing scope sentence, and [FR-037-22] states the closure explicitly), no sentinel value is given a second meaning, and no per-field-name template map is extended to reach top-level rows. Change L applies the same preference one level up, to the row rather than to its label: after it there is one row form and not two, because `[FR-037-1]` reaches every `DocumentView` in a covered format instead of only the unbound path. The consequence is deliberate and is stated in Change L: a renderer drawing a bound View's rows in a shape of its own becomes non-conformant, where it was previously undefined. Consumers were checked before widening — srs-rust emits both paths through a single function, srs-web and muDemocracy.org render through the WASM bindings over that core service, srs-vscode through the CLI over it — and no divergence exists to break. Portability — *preserve over recognize* (`rfc-decision-cce3c00e`, `rfc-decision-8948e43f`). Aligned. The Record keeps every field it had; nothing is dropped from the stored form to make a document read better, and a repository whose Views are all deleted renders exactly what it rendered before this revision.

**Axis preference:** 5–11 Succession↔Conformance — default pole, **Reliability over Renewal**, with the boundary clause exercised as it is written: *"standing contracts hold; renewal only as explicit supersession at a declared boundary."* This is that declared boundary. [FR-037-3]–[FR-037-6] are not rewritten and not weakened; a `FieldView` with no `labelMode` renders byte-identically to today, because the default *is* today. The renewal is additive and is declared in a numbered revision of the RFC that owns the rule. 6–12 Containment↔Portability — default pole, Portability over Possession: `labelMode` travels in the View definition inside the package, so a repository's label-less rendering survives export, archive and re-import with no implementation-local configuration. No non-default pole is taken on either axis.

**Decisions consulted:** `rfc-decision-0118e938` (a construct has one layer; a crossing is a stated goal, never an option) — this is the decision that puts `labelMode` on `FieldView` and not on `FieldAssignment`. A Type is MEANING: its `FieldAssignment` says that a Record carries this Field, at this order, required or not. Whether a *document* prints that field's label is an EXPRESSION question with no bearing on what the Record is. Putting it on `FieldAssignment` would be a layer crossing, and layer rule 4 admits a crossing only for "a specific, named goal that cannot be met within one layer." There is no such goal here: the View reaches the row already, through `visible`, `displayLabel` and `editorHintOverride`. `rfc-decision-0750c62f` (a Container is a declared selection on the EXPRESSION plane) — the plane assignment this revision follows for the View. `rfc-decision-8aed3412` (a story is built at EXPRESSION from reusable parts; the `contains`/`precedes`/`depends-on` tree is untouched by any telling of it) — a label-less row is a telling, not a claim about the record. `rfc-decision-0c403e15` (concepts describe themselves: a concept's introductory prose is the concept record's own prose, and "it renders at the concept's heading in every projection") — the governing decision for the companion Rule [N+38] in RFC-001 Revision 11: a concept whose prose renders at its own heading must not first render a second, identical heading. `rfc-decision-92d2da05` (Composition → Presentation → Projection) — the vocabulary used throughout. `rfc-decision-4431046e` (a correction is not a refinement) — this revision changes the position RFC-037 takes, so it is recorded as a numbered revision with the rule text amended in place and the revision marked at the point of change, not as a silent edit. `rfc-decision-7caca3a1` (decision modes). `rfc-decision-cce3c00e` (the grid, the cell and axis preferences).

**Contradictions found:** None. The nearest adjacent ruling is [T-3]/[T-6b]/[FR-037-19] — a Theme wraps, never replaces or suppresses — and this revision does not touch it: the suppression happens *before* the row reaches `fieldRow`, in the View that composes the row, and [FR-037-22] makes that boundary a rule rather than an inference. Change L amends one sentence of [FR-037-19], its scope clause, and leaves the wrap-never-replace rule itself exactly as written; [T-10] is unchanged and still applies `fieldRow` on the L1 View path, now to a row whose form is defined. The owner separately raised whether the no-suppression rules should be revisited for progressive disclosure; that is filed apart from this revision and nothing here presumes its answer.

**One-way-per-goal:** No second mechanism for an existing goal, and Change L removes a latent second answer: before this revision the row form was defined on one rendering path and undefined on the other, which is the shape that lets two implementations diverge without either being wrong. After it there is one row form on both paths. The candidate collision is `visible: false`, and the two serve different goals: `visible: false` removes the field from rendered output entirely (its value does not appear), `labelMode: "none"` keeps the value and drops only its label. Neither substitutes for the other and neither can be expressed through the other. The mechanisms this revision could have used instead — a `displayLabel: ""` sentinel, a Theme-side `fieldRow` suppression, a `FieldAssignment` placement, a Composition-level directive — are each rejected in *Alternatives Considered*, and each rejection is on one-way-per-goal or layer grounds rather than taste.

**Layer test:**
- **Which layer owns this?** EXPRESSION plane, presentation layer (`rfc-decision-92d2da05`'s Composition → Presentation → Projection chain). `labelMode` sits on `FieldView`, beside `visible`, `displayLabel` and `editorHintOverride` — the property family Invariant 13 already declares to be rendering-only — and it governs the emitted form of a row, which is exactly what the rest of this RFC governs.
- **Consume or clone downward?** Consume. `labelMode` reads the row the baseline already resolves — RFC-001 Step 1's ordered field list, Step 2's presence test, Step 3's label — and selects between two forms of it. It re-implements no part of field resolution, presence, ordering or labelling, and it introduces no new Field, Type, Relation or record property.
- **Does the layer below stand alone without this?** Yes, and verifiably: delete every View in a repository and the MEANING plane is untouched — the Records still carry every field value, `srs repo validate` still passes, and the Default Rendering Baseline still emits the labelled rows it emits today, because `inline` is the default and a Record that no View governs has no `labelMode` to read.

---

## Abstract

RFC-001 Change A defines a Default Rendering Baseline in four steps: it fixes *which* fields render, in *what* order, and with *what* label — then stops. "Step 4 — Render" never says what a rendered field row **is**. This RFC supplies the missing referent: the normative emitted form of a field row in `markdown`, `adoc`, `text`, and `html`, for both single-valued and multi-entry values, together with the separation rules that make a sequence of rows well-formed.

Doing so repairs live defects rather than only filling a gap. RFC-027 Change C rule 3 requires `html`, `adoc`, and `text` relation rows to use "the same label/value markup that implementation emits for a field row in that format" — a referent that does not exist for three of the four formats. This RFC gives it one. It also pins the portable placeholder and **promotes RFC-001's "MAY render a placeholder" to a MUST**; corrects the `[T-8]` field-name CSS class to derive from `Field.name` rather than `FieldAssignment.displayLabel`; brings the load-bearing label/value class names inside the contract; and makes an empty-string value absent in rendering as RFC-001 Step 2 already declares it to be.

---

## Motivation

### Problem 1 — "Step 4 — Render" does not define the emitted form

RFC-001's own problem statement is candid about this class of defect (`rfcs/rfc-001.md:47`):

> No definition of "default rendering" appears anywhere in the spec. Two conformant implementations will produce incompatible output for the same `DocumentView` — and neither is wrong, because there is no baseline to violate.

RFC-001 closed that gap for selection, ordering, and labelling. It left the emitted form open. The canonical Step 4 text (`srs/records/subsections/07-7-ext-views-l2.json`, rendered at `docs/spec/srs-spec.md:1849`) says only which fields to render, that a placeholder **MAY** be emitted, and that presentation of multiple entries "is implementation-defined".

`ext:themes-l1` does not close it either. `ElementTemplates.fieldRow` is specified purely as a **wrapper** — "Wraps each field label + value pair", receiving `{{content}}` — and RFC-002 is explicit that element templates "receive finished content and wrap it — they do not re-render" (Rule `[T-3]`). The unwrapped element that `{{content}}` carries is precisely the thing nothing defines. RFC-002 even states that "when neither is set, the element is rendered without wrapping", naming the unspecified case without specifying it.

The asymmetry is the cleanest statement of the problem: `format: "json"` is fully pinned by a real schema (`docs/schema/2.0/document-view-output.json`). The rendered formats have no equivalent.

### Problem 2 — RFC-027's relation-row rule has no referent

The canonical text is the Rows bullet of the `ext:views-l2` subsection record (`srs/records/subsections/07-7-ext-views-l2.json`, rendered at `docs/spec/srs-spec.md:1709`):

> **Rows.** One row per (entry, direction) with at least one edge: the resolved label followed by the related instances' display labels, comma-joined. Markdown normative form: `**<label>**: <display label>, <display label>`. Other formats use the same label/value markup that implementation emits for a field row.

The RFC-027 proposal text is stronger, phrasing the same rule as a **MUST** scoped to `html`, `adoc`, and `text` (`rfcs/rfc-027-document-view-relations-presentation.md:99`). The record is the source of truth, and it is both weaker (no MUST) and *broader*: "other formats" is unbounded, so it reaches `pdf`, `docx`, and implementation-defined values as well.

Either way the defect is the same and it is live: the referent does not exist. Two consequences follow. First, the markdown field-row form `**<label>**: <value>` **is** already normative today — but only obliquely, as a side effect of specifying something else. Second, for every other format the rule cannot be satisfied, because there is nothing to conform to. Change E bounds the clause to the four formats this RFC defines and states what happens beyond them.

### Problem 3 — The only other normative pin is weak, and one format fails it

The `ext:views-l2` Heading Hierarchy table (`docs/spec/srs-spec.md:1973` after this RFC's fold-in; `:1881` before it) states:

> | Field label | Bold/formatted text — not a heading | Always |

This constrains only the label and says nothing about the separator, the value, or containment. What it does firmly exclude is "field label as a heading". A format that emits an undecorated `Label: value` — as `adoc` does in the reference implementation — satisfies neither reading.

*(RFC-001's own wording at `rfcs/rfc-001.md:149` is "Formatted text (e.g. bold) — not a heading", where bold is an example rather than a disjunct. The projection's "Bold/formatted" is what the canonical record carries. The conclusion is the same under either wording: undecorated `Label: value` is not formatted text.)*

### Problem 4 — The CSS class contract is derived from the wrong string, and half of it is outside the contract

Rule `[T-8]`'s injection table mandates `srs-fieldname-{fieldName}` for a field row, and RFC-002's template variable table defines `{{field-name}}` as "`Field.name` for the current field" (`rfcs/rfc-002.md:326`) — so `{fieldName}` unambiguously means `Field.name`. Deriving it instead from `FieldAssignment.displayLabel` makes the class unstable under a rendering-only change: a Type that sets `displayLabel: "Decision Rationale"` on field `rationale` would emit `srs-fieldname-decision-rationale`, and any stylesheet written against the published spec breaks. `displayLabel` is rendering-only and view-owned (RFC-015); a semantic identity hook must not depend on it.

Separately, a stylesheet cannot distinguish label from value using only `srs-field` and `srs-fieldname-*` — which is most of the point of a themes extension. Any implementation that is useful in practice therefore emits label/value class names that appear in no RFC, no record, and no schema, and that collide freely with host-page CSS.

### Problem 5 — An empty string renders, contradicting Step 2

Step 2 already declares that a field whose `FieldValue.value` is an empty string is **absent**, and Step 4 says absent fields are omitted. An implementation that treats `""` as a present value emits a label with no value — `**Content**: ` with a trailing space. This repository's own committed exports contain 86 such rows; `docs/spec/srs-spec.md:7` is one of them.

This is a conformance failure against the spec **as it already stands**, not a gap this RFC creates. It is recorded here because the correction is an expected export-diff event that must be anticipated rather than discovered (see *Expected export diff*).

### Problem 6 — RFC-036's row-template ladder bottoms out here

RFC-036 specifies composite baseline rendering, whose row-template ladder is `compositeFieldRowTemplates` → `fieldRow` → *the implementation's existing top-level field-row form*. That last rung is this gap; RFC-036 deliberately did not close it (its Open Question 2) because the gap predates RFC-036 and is spec-wide rather than composite-specific.

It becomes load-bearing at the point issue #242 reaches. The `srs` repository declares no themes, so every row of #242's spec-side parity fixture renders through precisely this undefined rung. Capturing that fixture against unspecified behaviour would freeze the current implementation as a golden without anyone having decided it is correct.

### Problem 7 — The compact scalar form opens a block-level value mid-line (Revision 4)

`[FR-037-3]`'s compact form — `**<label>**: <value>` — glues the value to the label's line unconditionally. When `<value>`'s first line is itself a **block-level** construct, opening it mid-line is not recognised by any CommonMark parser: the construct simply fails to parse as itself.

This was measured on master, scanning all 366 multi-line field values in this repository's own committed exports:

| First line of value | Count | Renders |
|---|---:|---|
| Unordered list | 17 | broken |
| Blockquote | 2 | broken |
| Table | 1 | broken |
| Ordered list | 1 | broken |
| Fenced code | 0 | guarded by the caption convention (below) |

**21 values render broken on master today.** Confirmed in the committed output:

```
docs/spec/srs-spec.md:30   **Content**: - **Session** — live collaborative process model (future version)
docs/spec/srs-spec.md:1439 **Content**: | Vocabulary | Binding scope | Container | Mode |
docs/spec/srs-spec.md:4357 **Content**: > **Standalone repository note**: The conversation layer is optional…
```

Line 30 is on the opening page of the specification. The fenced-code case was noticed and absorbed by a caption sentence prefixed to all 68 `example` records (`srs-programme/records/tier-2/finding-153f4d63.json`); the list, table, and blockquote cases were never noticed, so nothing absorbed them. That asymmetry is the evidence that the caption convention was never a fix — it happened to catch one construct and missed the rest.

**Why this and not a check on content.** `finding-153f4d63` already recorded the principle:

> A rendering-layer quirk that constrains what a record may contain is a layer violation in the direction the charter cares about: presentation reaching back into semantics. The captions stand on their own merit, but the constraint should not stay load-bearing.

A conformance check forbidding block-first content would make the violation permanent and enforced — the wrong layer would carry the fix. The layer with the defect is presentation, and `[FR-037-3]` is presentation's own normative statement, so that is what Revision 4 changes; record content is unconstrained either way. Change A's amendment below states the rule in terms of the value's own nature — whether its first line opens a block-level construct — never in terms of what a particular renderer finds difficult.

**Consequence.** The caption sentence on the 68 `example` records becomes an editorial choice once Revision 4 and its implementation (srs-rust#973) land, rather than a workaround the renderer requires. Removing captions where they no longer earn their place is a separate, meaning-layer unit and is explicitly out of scope here.

### Problem 8 — A field row cannot omit its label, and a record cannot decline a heading it already has (Revision 5)

Both halves of this problem are visible on the first page of this repository's own projection. `docs/spec/srs-spec.md` opens:

```
## Reading this specification

### Reading this specification

**Canonical Key**: part:reading-this-specification

**Description**: This Part addresses two readers: implementers building a conforming SRS system, and ...
```

Four lines, three of which are machinery. The section heading and the record heading are the same words at two depths, because the Composition section carries the Part's title and the Part concept record resolves the same title as its own heading. The Part's introductory prose — the thing a reader came for — is labelled **Description**, and a `canonical_key` row that exists for addressing sits above it labelled as prose.

Nothing in the specification can fix either. `visible: false` would delete the description's value along with its label. `displayLabel` cannot be set to nothing: an empty string is a value, not an absence, and reading it as one would give a rendering-only field a second, invisible meaning. A Theme cannot drop the label, because [T-3] forbids suppressing content through template evaluation and [FR-037-19] restates it for `fieldRow`; nor can `recordWrapper` drop the heading, because [T-6b] delivers structural headings inside `{{content}}` and forbids a wrapper re-emitting them. `compositeFieldRowTemplates` is the one genuinely per-field-name template map and RFC-036 [CR-036-17] scopes it to composite-range values, which none of these fields are.

The gap is therefore real rather than an authoring failure, and it is the gap this revision closes: **the specification has no way to render a field's value without its label, and no rule for a heading that repeats the heading above it.** The first is Change K below. The second is Rule [N+38], which belongs to RFC-001's Heading Hierarchy and lands there, in RFC-001 Revision 11, in the same pull request.

---

## Proposed Changes

Throughout, **row label** means the string resolved by RFC-001 Step 3 (`FieldAssignment.displayLabel`, falling back to `Field.name`), and **field identity** means `Field.name` — the two are distinct inputs and are never interchanged.

**Rendered value.** The `<value>` in every form below is the field's value after the implementation's value-to-string conversion, then subject to Change F's escaping rule for the target format. This RFC does not define that conversion for non-string datatypes — see Open Question 2.

**Value sequence.** A field renders as **multi-entry** when RFC-001 Step 2 finds it present through an ordered sequence of values rather than a single scalar. Two mechanisms produce such a sequence and this RFC covers both without preferring either: `fieldType.cardinality: "list"` (RFC-032 `[R4]`, the current mechanism, whose values are carried as an array in `FieldValue.value`) and the legacy `ext:repeatable-fields` path (`FieldValue.entries`). "Sequence order" below means array index order on the former and `entries` order on the latter.

### Change 0 — Amended Step 4 text

The canonical Step 4 in `srs/records/subsections/07-7-ext-views-l2.json` is replaced in full. The existing text contradicts this RFC in two places — "implementations MAY render a placeholder" and "presentation (list vs inline) is implementation-defined" — and both must go rather than sit alongside the new rules. Replacement:

> **Step 4 — Render.** Render only present fields. A field that Step 2 resolves as absent — including one whose `FieldValue.value` is an empty string — MUST NOT emit a row, and neither MUST a field whose value sequence has no surviving entries. Implementations MUST NOT emit a label with an empty value. The sole exception is `DocumentSection.emptyBehavior` `"show-placeholder"` with the field `required: true`, which MUST emit a row whose value position carries the literal placeholder `(empty)`. Multi-entry values render as a block list, never comma-joined. The emitted form of a field row, and the separation between consecutive rows, is normative per output format — see *Normative Field-Row Form* below (RFC-037).

### Change A — Normative scalar field-row form

For a present single-valued field, the baseline MUST emit exactly one row, beginning on its own line, in the format-specific form below. Which of the two forms applies is a property of the **value's own nature** — whether its first line itself opens a block-level construct — never a property of what a particular renderer finds difficult to emit.

**A value opens a block-level construct** when its first line is: a fenced code block's opening fence (three or more `` ` `` or `~` characters); an unordered list item (`-`, `*`, or `+` followed by a space); an ordered list item (one or more digits followed by `.` or `)` and a space); a table row (beginning with `|`); an ATX heading (one to six `#` characters followed by a space, or end of line); a blockquote (beginning with `>`); or a thematic break (a line consisting solely of three or more `-`, `*`, or `_` characters, optionally space-separated). A value whose first line is none of these is **inline**.

**Inline value** — the label and value share the label's line:

| Format | Normative row form |
|---|---|
| `markdown` | `**<label>**: <value>` |
| `adoc` | `*<label>*: <value>` |
| `text` | `<label>: <value>` |
| `html` | the element structure in Change A1 |

**Block-opening value (Revision 4)** — the label occupies its own line, retaining the trailing colon and carrying no value; the value begins on the line immediately following:

| Format | Label line |
|---|---|
| `markdown` | `**<label>**:` |
| `adoc` | `*<label>*:` |
| `text` | `<label>:` |
| `html` | unaffected — see below |

`markdown` ratifies the form that RFC-027's Rows bullet already made normative by reference. `adoc` uses AsciiDoc bold (`*…*`), satisfying the Heading Hierarchy table's formatted-text requirement that an undecorated `Label: value` fails. `text` carries no bold requirement — the Heading Hierarchy table's **preamble** scopes it to `markdown`, `html`, and `adoc` — and plain text has no portable emphasis convention.

Where label and value share a line, the separator is a literal colon followed by a single space (U+003A U+0020); where they do not, the label line ends in the colon itself, with no trailing space.

**`html` is unaffected.** Change A1's structure already carries the value inside its own `span`, distinct from the label's `strong`; there is no textual glue for a block-opening first line to corrupt, because `html` output is not parsed as CommonMark. `[FR-037-4]` is unchanged.

"Beginning on its own line" rather than "on its own line": a scalar value may itself contain line breaks, which Change B2 requires to be emitted verbatim at column zero. The row starts a line; it does not necessarily occupy only one — and, as of Revision 4, does not necessarily start on the *same* line as its label.

**Why the block-opening rule, not a constraint on content.** Recorded as a `finding` during the unit that first noticed the fenced-code case (`srs-programme/records/tier-2/finding-153f4d63.json`):

> A rendering-layer quirk that constrains what a record may contain is a layer violation in the direction the charter cares about: presentation reaching back into semantics. The captions stand on their own merit, but the constraint should not stay load-bearing.

Problem 7 above records the measured evidence. The fix lives in the presentation layer because that is where the defect is: `[FR-037-3]` is presentation's own normative statement, and this amendment corrects it without touching what a record may contain.

#### Change A1 — `html` scalar structure

```html
<div class="srs-field srs-fieldname-{name}"><strong class="srs-field-label field-label">{label}</strong>: <span class="srs-field-value field-value">{value}</span></div>
```

where `{name}` is `Field.name` normalised by the `[T-8]` five-step rule, `{label}` is the row label, and `{value}` is the rendered value.

Normative in this structure are: the element names and their nesting (`div` > `strong`, `span`), their order, the literal colon between `</strong>` and the value element, and the `srs-`-prefixed class names. Inter-element whitespace is **not** normative.

This follows the precedent `[CR-036-15]` sets for pinned HTML output (`rfcs/rfc-036-composite-rendering.md:537-538`):

> This rule pins the elements, `<colgroup>` cardinality, rounding and escaping; it does not pin inter-element whitespace, so the migration parity gate is measured against the reference implementation's own output rather than against a byte form this RFC determines.

`[CR-036-15]` is self-scoped ("*This rule* pins…"), so `[FR-037-4]` states the exclusion for itself rather than relying on a repo-wide principle the spec does not assert. Implementations SHOULD emit the single-line form above so conformance fixtures have a canonical serialisation.

**These classes are part of the baseline's output specification, not of `ext:themes-l1`.** Implementations MUST emit them whether or not `ext:themes-l1` is declared and whether or not a Theme resolves. Without this, the `srs` repository — which declares no themes and is this RFC's own motivating fixture — would have undefined class output, and RFC-002 `[T-2]` already requires structural output when a Theme is ignored. RFC-036 `[CR-036-16]` sets the same precedent for its renderer defaults.

### Change B — Normative multi-entry field-row form

A multi-entry value MUST render as a block list, never as an inline comma-joined string. The label occupies its own line (in `html`, its own element) and each entry is a list item.

| Format | Label line | Entry marker |
|---|---|---|
| `markdown` | `**<label>**:` | `- ` |
| `adoc` | `*<label>*:` | `* ` |
| `text` | `<label>:` | `- ` |
| `html` | see Change B1 | `<li>` |

The label line retains the trailing colon and carries no value.

> **Derived, not decided.** Spec research returned **UNRESOLVED** on the colon: nothing in the specification states whether a value-less label line keeps it, and RFC-036 records that the question never arose because a field with no value is omitted outright (`rfcs/rfc-036-composite-rendering.md:220-221`). It is retained here because decision 9 requires label/value punctuation to remain identical across the shared relation/field primitive, and dropping it in the block form alone would make punctuation vary by cardinality. Flagged for review.

In `markdown`, `adoc`, and `text`, the entry list begins on the line immediately after the label line, with no blank line between them. Entries appear in **sequence order**.

**Cardinality, not element count, selects the form.** A field whose value is a sequence renders in block form even when the sequence holds exactly one element. Selecting the form by element count would make a Type's rendered shape depend on instance data, so two records of the same Type would disagree on structure.

**Entries that render to nothing are omitted** from the list, following RFC-036 Change C item 3. A sequence in which no entry survives that filter is **absent**, and emits no row at all — the same outcome Step 2 gives an empty string, and the reason Change 0 restates absence to cover it.

#### Change B1 — `html` multi-entry structure

```html
<div class="srs-field srs-fieldname-{name}"><strong class="srs-field-label field-label">{label}</strong>:<ul><li class="srs-field-value field-value">{entry}</li></ul></div>
```

The enclosing `<div>` is the same one Change A1 specifies, carrying `srs-field` and the identity class — a multi-entry row is still a field row and must carry what `[T-8]` requires of one. One `<li>` is emitted per surviving entry, in sequence order, each carrying the value class names. The `<ul>` element itself carries no class.

> **Derived, not decided.** Decision 4 fixes the markup shape — "`<ul>` with one value-bearing `<li>` per entry" — and decision 3 fixes the class vocabulary, but neither states whether the `<li>` carries the value classes or whether the `<ul>` takes a class of its own. Spec research returned **UNRESOLVED**: the specification contains no `<ul>`/`<li>` token anywhere, and `[T-8]`'s injection table has no row below "Field row". This RFC composes the two decisions in the way that invents least — the `<li>` is the value-bearing element, so it takes the value role's classes, and no new class name is introduced for the `<ul>`. Flagged for review.

#### Change B2 — Continuation and verbatim scalars

When a surviving entry's rendered value spans more than one line, every line after the first MUST be indented to the entry's content column — two spaces in `markdown` and `text`. In `adoc`, indentation alone does not attach a following block to a list item; implementations MUST emit an AsciiDoc list continuation line (`+`) before each subsequent block of a multi-block entry, and indentation is not normative there.

An entry whose rendered value contains a **blank line** stays a single list item: implementations MUST attach its subsequent blocks at the entry's content column — the same two spaces, not a deeper indent — with a `+` continuation line in `adoc`. No blank line terminates the item. This case is reachable because Change F requires values to be emitted verbatim.

The indent is two spaces in every case, matching the width of the `- ` marker `[FR-037-5]` mandates. A deeper indent would be a different construct: at four spaces CommonMark reads the continuation as an indented code block, which is precisely the corruption this rule exists to avoid.

Continuation indentation applies to **entries only**. A single-valued field's value is emitted verbatim after the label, and any lines it contains after the first are emitted at column zero, unindented and unaltered. Indenting a scalar value would corrupt every multi-line markdown body in this repository's own projection (`docs/spec/srs-spec.md:10-14`).

#### Change B3 — Row separation and block-list termination

Consecutive field rows MUST be separated so that they do not run together, and a block list MUST be terminated before whatever follows it.

- In `markdown`, `adoc`, and `text`, implementations MUST emit a blank line between consecutive field rows, and MUST emit a blank line after the final entry of a block list before any following row, heading, or relations block.
- In `html`, implementations MUST NOT insert a separator element between rows; the `div` boundary is the separation.

This is not cosmetic. In CommonMark, `**A**: x` immediately followed by `**B**: y` is a *single* soft-wrapped paragraph, not two rows; and a row following a block list without an intervening blank line is a **lazy continuation** of the list's final item, so the next field row is swallowed into the list. RFC-036 Change C item 4 solves the analogous problem for composite blocks the same way, though it states the text-format rule as SHOULD; this RFC states it as MUST because without it the emitted document is not merely ugly but structurally wrong.

### Change C — Empty values and the portable placeholder

**An empty string is absent.** RFC-001 Step 2 already states this; this RFC adds no new presence semantics and amends nothing in Step 2. What it adds is the consequence: a field that Step 2 finds absent MUST NOT emit a row, and in particular MUST NOT emit a label with an empty value.

When `DocumentSection.emptyBehavior` is `"show-placeholder"` **and** the field is `required: true` in the Type, the baseline MUST emit a row whose value position carries the literal placeholder `(empty)`. In `html`, the value element additionally carries the class `srs-empty-value`:

```html
<span class="srs-field-value field-value srs-empty-value">(empty)</span>
```

Outside that condition — absent and not (`show-placeholder` and `required`) — no row is emitted at all.

**This promotes a MAY to a MUST.** RFC-001 Step 4 currently reads "in which case implementations **MAY** render a placeholder". An implementation that today emits nothing in that situation is conformant and becomes non-conformant under `[FR-037-11]`. The promotion is deliberate: a MAY with no stated form gives two implementations licence to differ on both *whether* and *how*, which is the same interoperability hole this RFC exists to close, and the placeholder is only useful to a document consumer if its presence is predictable. Change 0 carries the replacement text.

**The placeholder is a scalar row** regardless of the field's cardinality: an absent field has no sequence to enumerate, so a list-cardinality field's placeholder is `**Label**: (empty)`, not a one-item block list.

**L1-View path unchanged.** `DocumentSection.emptyBehavior` "does not apply in the L1 View rendering path" (`docs/spec/srs-spec.md:1853`); empty handling there is governed by `ExportConfig.omitEmptyFields`. `[FR-037-11]` inherits that exclusion and does not extend `emptyBehavior` into the L1-View path.

**Scope against RFC-036.** This placeholder rule governs top-level field rows only. It does not disturb RFC-036 Change C item 3 (`rfcs/rfc-036-composite-rendering.md:220-224`), under which a field row *inside a composite block* whose value renders to nothing "MUST be omitted, unconditionally" and which `ExportConfig.omitEmptyFields` explicitly does not govern.

### Change D — Class vocabulary and the `[T-8]` amendment

`[T-8]`'s injection table gains the label and value elements, and states the derivation of the field-identity class explicitly:

| Element | Classes always applied | Classes conditionally applied |
|---|---|---|
| Field row | `srs-field`, `srs-fieldname-{fieldName}` where `{fieldName}` is **`Field.name`** | `srs-relationtype-{relationTypeKey}` in place of `srs-fieldname-*` on a relation row (Change E) |
| Field row label | `srs-field-label` (+ alias `field-label`) | — |
| Field row value | `srs-field-value` (+ alias `field-value`) | `srs-empty-value` when the value is the `(empty)` placeholder |

`[T-8]`'s **rule text** is amended too, not only its table. It currently binds "each rendered **wrapper element**", and the new `strong` and `span` rows are not wrapper elements. Replacement:

> **[T-8]** For `"html"` and `"pdf"` output, implementations MUST apply the CSS classes in the injection table to each rendered element named in that table. Class name components MUST be normalised using the five-step rule. The `{fieldName}` component MUST be derived from `Field.name` and MUST NOT be derived from `FieldAssignment.displayLabel`.

`{fieldName}` MUST be derived from `Field.name`. This is a clarification of `[T-8]`'s existing intent, not a change to it: RFC-002's template variable table already defines `{{field-name}}` as `Field.name`.

**Two naming notes.** First, the aliases `field-label` / `field-value` are spelled identically to the `{{field-label}}` / `{{field-value}}` template variables in the `ext:themes-l1` variable table; they are CSS class names, not template tokens, and the two namespaces do not interact. Second, `srs-field-label` sits alongside the pre-existing generated family `srs-field-{fieldName}-{normalisedValue}` applied to *record wrappers* for `cssClassFields` entries — so a Field named `label` with value `active` yields `srs-field-label-active`. The two families are distinguished by exact match, never by prefix matching.

**Sunset.** The unprefixed aliases are **temporary compatibility aliases**, emitted alongside the prefixed names so existing stylesheets keep working. Only the `srs-`-prefixed names form the forward contract. They are deprecated on acceptance of this RFC and removed at the #242 cutover — the same cutover at which RFC-036 `[CR-036-19]` retires `FieldGroup` and its `[T-Gx*]` / `[T-Cx*]` rules. Binding the sunset to an already-scheduled cutover avoids introducing a second deprecation clock.

### Change E — Relation rows share the row primitive

RFC-027's Rows bullet now has a defined referent. A relation row uses the label/value structure of Change A and Change A1, with the resolved relation label in the label position and the comma-joined related-instance display labels — which RFC-027 already specifies — in the value position.

**The identity class differs.** A relation row has no `Field.name`, so `srs-fieldname-*` has no legal value on it. On a relation row, implementations MUST omit `srs-fieldname-*` and emit `srs-relationtype-{relationTypeKey}` instead, normalised by the five-step rule. `srs-field` is retained, so a stylesheet can target both row kinds together. Relation-specific wrapper classes MAY be applied additively provided the label/value structure and punctuation are unchanged.

The five-step rule has no replacement step for `/`, so step 3 deletes it and a namespaced key normalises without a separator — `core/depends-on` becomes `coredepends-on`. That is deterministic and therefore not an interoperability hazard, but it is ugly, and it is noted here so no implementer treats it as a bug to be fixed unilaterally.

**Bounded to the four covered formats.** The record's clause says "other formats", which is unbounded. It is amended to name `html`, `adoc`, and `text` — the formats this RFC defines — and to state that for any other format the relation row form remains implementation-defined, consistent with Open Question 3.

RFC-027 rule 3 comma-joins multiple related instances into one row. That is a relation-row rule, deliberately left intact, and is **not** overridden by Change B's prohibition on comma-joining, which governs multi-entry *field values*. Change B's ambiguity argument does not apply: a relation row's value is a set of resolved links, not independently authored strings.

### Change F — Escaping and verbatim emission

In `markdown`, `adoc`, and `text`, the baseline MUST emit the rendered value **and the label** verbatim, and MUST NOT escape or otherwise alter them, except for the continuation indentation Change B2 requires. Field values in this model routinely *are* markup — this specification's own body fields carry markdown that the projection renders as live markdown (`docs/spec/srs-spec.md:10-14`) — and escaping them would corrupt the projection.

Verbatim label emission has a known consequence: a `displayLabel` containing `*` or `**` will disturb the emphasis span, and one containing a colon makes the row ambiguous to a consumer splitting on the first colon. This RFC accepts that rather than introducing an escaping scheme, because escaping labels would equally corrupt authored markup in labels; it is recorded in Open Question 4.

In `html`, label and value content MUST be HTML-escaped: `&`, `<`, `>`, `"`, and `'`. This matches `[CR-036-15]`'s "All cell content MUST be HTML-escaped" and follows decision 3's "content is escaped".

**The consequence is explicit:** a markdown-bearing field value renders in `html` output as literal markdown source, not as converted HTML. The baseline performs no markup conversion — it has no rule for which values are markup, and `fieldType.format` does not currently carry one. An implementation wanting converted output must supply it through a Theme or an L1 View, not through the baseline. This is a real limitation of `html` baseline output and is recorded in Open Question 5.

### Change G — Conformance boundary

These rules bind any implementation that emits a `DocumentView` in `markdown`, `adoc`, `text`, or `html` through the Default Rendering Baseline, **or through RFC-036's composite baseline where that baseline emits an individual field row**. They do **not** bind native application UI that is not emitting a `DocumentView` — `srs-web` record cards, the `srs-vscode` record and editor views, and comparable surfaces are out of scope, and their independent DOM vocabularies are not a defect. A client-side renderer that emits a `DocumentView` in a covered format is **not** exempt.

This RFC makes no claim that independent native client DOM violates `capability-layering.md`. That document assigns format-specific rendering and UI layout to clients; divergence matters only where a surface claims to emit the normative `DocumentView` format.

**Composite-range fields are carved out.** A composite is a Field whose `fieldType.datatype` is `"ref"` **and** whose `fieldType.mode` is `"inline"` — the pair `[CR-036-3]` requires. `mode` is a separate property from `datatype`; `inline` is a `mode` value and is not itself a datatype. A composite is rendered by RFC-036 Change C, which requires a heading plus one block per value with nested rows. Changes A and B do **not** apply to the composite field itself; they apply to the individual field rows *within* each composite block, which is exactly the terminal rung RFC-036's ladder points at. Without this carve-out `[FR-037-3]`'s "exactly one row per present field" would contradict RFC-036's "one block for a `single` field, *n* for a `list`".

**A reference-mode `ref` field is not carved out.** `[CR-036-3]` is explicit that a Field which is not a `ref`+`inline` composite "MUST render the field by whatever rendering its `fieldType` normally receives — the composite baseline for a composite, **the ordinary field row otherwise**". A `ref` field with `mode: "reference"` therefore renders under Changes A and B like any other field. This matters in practice rather than in theory: RFC-032 records that reference-mode values are storable today while inline-composite values await the #242 cutover, so reference-mode is currently the *only* `ref` field that can exist in data. Carving it out would leave it with no defined row form under either RFC.

**Tier 1 and Tier 0.** A Tier 1 `TypedRecord` carries name-keyed `TypedField` entries with no `FieldAssignment` and no `Field` UUID. For Tier 1 members the row label is the `TypedField` name, the identity class is derived from that same name, and `[FR-037-11]`'s placeholder rule does not apply because there is no `required: true` to consult. Tier 0 Notes have no fields and emit no field rows; RFC-027 relation rows still render for both tiers per Change E.

### Change H — Label resolution is unchanged

Label resolution remains exactly RFC-001 Step 3: `FieldAssignment.displayLabel`, falling back to raw `Field.name`. The baseline MUST NOT humanise, case-convert, or otherwise transform the fallback. A snake_case `Field.name` therefore renders as-is, and authors who want human-facing text set `displayLabel`.

This is stated as an explicit non-change because RFC-027 defines a humanization ladder for relation type keys, and the absence of a corresponding rule here is a decision rather than an omission. Relation labels are derived from a type key that has no authored alternative; field labels have `displayLabel`.

RFC-036's composite baseline uses a three-rung ladder, `FieldAssignment.displayLabel` → `Field.name` → `fieldId` (`rfcs/rfc-036-composite-rendering.md:232`). That third rung is composite-specific — it covers an assignment whose Field cannot be resolved — and is not carried into the top-level baseline, which RFC-001 Step 3 already terminates at `Field.name`.

### Change I — Theme interaction and the RFC-036 ladder

The forms defined above are the content that `ElementTemplates.fieldRow` receives as `{{content}}`. A Theme MAY **wrap** the row through `fieldRow`; it MAY NOT replace it. RFC-002 is explicit on this in both its rule text (`[T-3]`: implementations "MUST NOT suppress or reorder content through template evaluation") and its design principles (`rfcs/rfc-002.md:51`: "A Theme wraps or decorates auto-rendered content; it does not replace or reorder it").

When no `fieldRow` template resolves, implementations MUST emit these forms unwrapped. This is the terminal rung of RFC-036's row-template ladder (`compositeFieldRowTemplates` → `fieldRow` → baseline field-row form), closing RFC-036 Open Question 2.

### Change K — `FieldView.labelMode` (Revision 5)

`FieldView` gains one optional property:

| Value | The row it produces |
|---|---|
| `"inline"` | The forms [FR-037-3]–[FR-037-6] already define: the resolved label, a colon, the value. This is the default, so an absent `labelMode` and an explicit `"inline"` are the same row. |
| `"none"` | The value alone. No label, no colon, and no element or markup standing in for either. |

`"none"` is a form of the row, not the absence of one. Everything else this RFC requires of a row still holds: a scalar value still begins on its own line, a multi-entry value is still a block list in sequence order, consecutive rows are still separated by a blank line, continuation is still two spaces, an entry that renders to nothing is still omitted, an absent field still emits nothing at all, and `html` still escapes and still carries `srs-field` and the identity class. What changes is one thing: the label position is empty and the punctuation that introduced it is gone.

**Per format.** In `markdown`, `adoc` and `text`, a scalar row under `"none"` is the rendered value, emitted verbatim from column zero — which, for a prose value, is a paragraph. Revision 4's block-opening distinction stops mattering here and is not applied: there is no label line for a block-level construct to be glued to, so the value simply starts the row. A multi-entry row is the entry list with its label line removed, the first entry beginning the row. In `html`, the `div` and the value element are unchanged and the `strong` label element and the literal colon between them are not emitted.

**What it does not do.** `labelMode` does not decide *whether* a field renders — `visible` does that, and the two are independent: `visible: false` removes the value, `labelMode: "none"` keeps the value and drops the label. It does not reach a record-level heading; that is Rule [N+38]'s territory in RFC-001. It does not reach a relation row, whose label comes from a `RelationTypeDefinition` and not from a `FieldView` ([FR-037-15] is unchanged). And it alters nothing below the presentation layer: the Record is byte-identical, its `fieldValues` are complete, and Discovery Text Projection, validation, AI guidance and extraction are all unaffected — the family Invariant 13 governs, which `labelMode` joins.

**Where a `FieldView` governs.** A `FieldView` is consulted where a View is bound to the rendering — `DocumentSection.renderViewId`, including the per-Type binding `typeDispatch` resolves ([N+14]–[N+18]). On the Default Rendering Baseline with no View bound there is no `FieldView` at all, so `"inline"` applies and output is unchanged. Both paths are inside [FR-037-1], which Change L widens to cover them in this same revision, so `labelMode` has one defined effect wherever it appears rather than an effect on one path and a plain reading on the other.

**Why the View and not the Type.** `FieldAssignment` is the obvious-looking alternative and it is the wrong layer. A `FieldAssignment` states that a Record of this Type carries this Field, at this order, required or not — MEANING. Whether a document prints that field's label is a property of the document, not of the record, and two Compositions over the same records may legitimately disagree about it. `rfc-decision-0118e938` admits a layer crossing only "for a specific, named goal that cannot be met within one layer," and there is no such goal: the View already reaches this row through `visible`, `displayLabel` and `editorHintOverride`, and `labelMode` joins them.

#### Worked example

A View over a `concept` record with two fields, `canonical_key` and `description`:

- `canonical_key` — `visible: false`
- `description` — `labelMode: "none"`

Today, the baseline emits:

```
**Canonical Key**: part:reading-this-specification

**Description**: This Part addresses two readers: implementers building a conforming SRS system, and ...
```

Under the View above it emits:

```
This Part addresses two readers: implementers building a conforming SRS system, and ...
```

The `canonical_key` row is gone because `visible: false` removed the field from rendering. The `description` row is present, carrying its whole value, with the label and colon gone because `labelMode` is `"none"`. Neither record changed; the `canonical_key` value is still in the Record and still in the JSON projection, as Invariant 13 and `FieldView.visible`'s own rule require.

A second example, a multi-entry field under `"none"`:

```
- Reading this specification: notation, RFC 2119 keywords, and this reading order
- Foundations: the core entity model a repository is built from
```

The block list, the markers and the sequence order are [FR-037-5]'s, unchanged. Only the label line above it is gone.

---

### Change L — `[FR-037-1]` covers the bound-View path (Revision 5)

Before this revision `[FR-037-1]` bound only the Default Rendering Baseline, and `[FR-037-19]`'s closing sentence said so explicitly: on the L1 View path, `[T-10]` applied `fieldRow` to rows whose form this RFC never defined. That was the gap Revision 5's first draft recorded as Open Question 8 and declined to close. The owner closed it (srs#827, 2026-09-19): widen the rule now, in this revision, rather than leave one of the two rendering paths without a row form while adding a property that lives only on that path.

`[FR-037-1]` now reads across both paths. RFC-037's forms are the normative row form whenever a `DocumentView` is emitted in `markdown`, `adoc`, `text` or `html`, whether or not a `DocumentSection.renderViewId` (or a `typeDispatch` binding) resolves a View for the section.

**What the View still decides, unchanged.** RFC-001 Change C's L1/L2 `ExportConfig` boundary rule is untouched: a bound View's `omitEmptyFields` governs whether an absent field emits anything, its `fieldOrder` governs the sequence, and its `preamble` renders before the record's rows. `[T-10]` continues to apply `fieldRow` to each surviving row, and `[FR-037-11]`'s placeholder still does not reach the L1 path, where `omitEmptyFields` governs. The View selects and orders the rows; this RFC says what each one looks like. Nothing about selection, ordering or preamble moves.

**Consequence, stated plainly.** A renderer that draws a bound View's rows in a shape of its own — a definition list, a two-column table, an undecorated `Label: value` — is non-conformant after this revision, where before it was merely undefined. That is the point: `[FR-037-19]` already required a Theme to receive a defined row, and an implementation could satisfy the letter of the specification while emitting a different row on the more commonly used of the two paths.

**Consumers checked, no known divergence.** The reference implementation emits both paths through one function (`render_service.rs::format_field_row`, with an `l1_view_path` flag that reaches only `[FR-037-11]`'s placeholder carve-out, never the row form), so it is already conformant. `srs-web` and `muDemocracy.org` render through the WASM bindings over that same core service; `srs-vscode` renders through the CLI over it. No client re-implements the row form, and no divergence was found. `[FR-037-1]`'s existing carve-out is unchanged and still does the work it always did: a native client surface that is *not* emitting a `DocumentView` — an `srs-web` record card, an `srs-vscode` editor view — is outside this RFC entirely.

---

### Change J — Heading Hierarchy table

The `ext:views-l2` Heading Hierarchy table's Field label row is amended to point at the now-defined forms:

> | Field label | Bold/formatted text — not a heading; exact per-format form per *Normative Field-Row Form* (RFC-037) | Always |

---

## Fold-in targets

What Change 0 and Changes A–J apply to in the canonical spec:

| Target | What changes |
|---|---|
| `srs/records/subsections/07-7-ext-views-l2.json` | Step 4 replaced (Change 0); Rows bullet bounded and pointed at the new forms (Change E); Heading Hierarchy Field label row amended (Change J); new *Normative Field-Row Form* subsection carrying Changes A–C, G–I |
| `srs/records/extensions/ext-themes-l1.json` | `[T-8]` rule text and injection table amended (Change D); `[FR-037-13]`, `[FR-037-14]`, `[FR-037-19]` recorded |
| `srs/records/tier-2/mechanism-e01a3121.json` (*Normative Field-Row Form (RFC-037)*) | **(Revision 5)** the `labelMode` row forms and `[FR-037-20]`–`[FR-037-22]`; the scope sentence and *Conformance boundary* widened to the bound-View path (Change L) |
| `srs/records/tier-2/mechanism-fa52d598.json` (*Normative field-row rendering (RFC-037)*) | **(Revision 5)** `[FR-037-19]`'s closing scope sentence: the row form on the L1 View path is the same (Change L) |
| `srs/records/tier-2/mechanism-bcf7d3d7.json` (*`FieldView`*) | **(Revision 5)** `labelMode`'s prose, beside `visible`'s |
| `srs/records/examples/example-38299f84.json` (*The `FieldView` shape*) | **(Revision 5)** `labelMode` in the pseudo-IDL, which `check-idl-schema-conformance.mjs` holds to `view.json` |
| `srs/records/invariants/invariant-013.json` | **(Revision 5)** `labelMode` joins the rendering-only property family |
| `docs/schema/2.0/view.json` | **(Revision 5)** `FieldView.labelMode` — see *Schema changes* |

Integration manifest: `ext:views-l2`, `ext:themes-l1`, `ext:views-l1`, `schema:view.json`.

---

## Conformance Rules

> **[FR-037-1]** **(Amended Revision 5)** These rules apply to any implementation emitting a `DocumentView` in `markdown`, `adoc`, `text`, or `html`, whether or not a `DocumentSection.renderViewId` — including the per-Type binding `typeDispatch` resolves — binds an L1 View to the section, and to RFC-036 Change C's composite baseline where it emits an individual field row. A bound View's `ExportConfig` continues to govern *which* rows are emitted and in *what* order, unchanged: `omitEmptyFields`, `fieldOrder` and `preamble` apply exactly as RFC-001 Change C's L1/L2 boundary rule states, and `[T-10]` continues to apply `fieldRow` to each surviving row. This RFC defines what each surviving row looks like, on both paths. They MUST NOT be construed to bind rendering surfaces that do not emit a `DocumentView`. A client-side `DocumentView` renderer in a covered format is not exempt. *(Revision 5 widened this rule from the Default Rendering Baseline alone; before it, a bound View's rows had no normative form — see Change L and Open Question 8.)*
>
> **[FR-037-2]** A Field whose `fieldType.datatype` is `"ref"` **and** whose `fieldType.mode` is `"inline"` (the default when `mode` is absent) is a composite: it is rendered by RFC-036 Change C and is outside `[FR-037-3]`–`[FR-037-6]`, which govern the field rows *within* each composite block rather than the composite field itself. A `ref` Field whose `mode` is `"reference"` is **not** a composite and renders as an ordinary field row under these rules, per `[CR-036-3]`.
>
> **[FR-037-3]** For a present single-valued field, implementations MUST emit exactly one row, beginning on its own line. Whether the value shares the label's line is a property of the value's own nature, not of the renderer: when the value's first line does not open a block-level construct (a fenced code block, an unordered list item, an ordered list item, a table row, an ATX heading, a blockquote, or a thematic break, each as defined in Change A), implementations MUST emit `markdown` — `**<label>**: <value>`; `adoc` — `*<label>*: <value>`; `text` — `<label>: <value>`; with a literal U+003A U+0020 separating label from value. **(Revision 4)** When the value's first line does open a block-level construct, implementations MUST instead emit the label on its own line — `markdown` — `**<label>**:`; `adoc` — `*<label>*:`; `text` — `<label>:` — with no trailing space, and the value MUST begin on the line immediately following. This rule does not apply to `html`, whose structure is `[FR-037-4]`.
>
> **[FR-037-4]** For a present single-valued field in `html`, implementations MUST emit a `div` carrying `srs-field` and the identity class, containing a `strong` carrying `srs-field-label`, a literal colon, and a `span` carrying `srs-field-value`, in that order. Element names, nesting, order, the literal colon, and the `srs-`-prefixed class names are normative; inter-element whitespace is not. Implementations SHOULD emit the structure on a single line.
>
> **[FR-037-5]** For a present multi-entry field, implementations MUST render the value as a block list and MUST NOT comma-join entries. In `markdown`, `adoc`, and `text` the label MUST occupy its own line, carrying no value; in `html` it occupies the `strong` element `[FR-037-6]` specifies. The label MUST retain its trailing colon in every format. Entry markers are `- ` in `markdown` and `text`, `* ` in `adoc`, and `<li>` in `html`. Entries MUST appear in sequence order — array index order where `fieldType.cardinality` is `"list"`, `FieldValue.entries` order on the `ext:repeatable-fields` path. A sequence of exactly one element MUST render in block form, not scalar form.
>
> **[FR-037-6]** In `html`, a multi-entry row MUST be emitted inside the same `div` that `[FR-037-4]` specifies — carrying `srs-field` and the identity class — containing the `strong` label element, the literal colon, and then a `ul` holding one `li` per surviving entry, each `li` carrying the field-value class names. The `ul` MUST NOT carry a class. Without the enclosing `div` a multi-entry row would have no element able to carry the classes `[T-8]` requires of every field row.
>
> **[FR-037-7]** In `markdown`, `adoc`, and `text`, implementations MUST emit a blank line between consecutive field rows, and MUST emit a blank line after the final entry of a block list before any following row, heading, or relations block. In `html`, implementations MUST NOT insert a separator element between rows.
>
> **[FR-037-8]** When a surviving entry's rendered value spans multiple lines, implementations MUST indent every line after the first by two spaces in `markdown` and `text` — the width of the `- ` marker, and never more, since four spaces would make the continuation an indented code block. An entry whose rendered value contains a blank line MUST remain a single list item, its subsequent blocks attached at that same content column; no blank line terminates the item. In `adoc`, implementations MUST emit a `+` list continuation line before each subsequent block of a multi-block entry; indentation is not normative in `adoc`. Implementations MUST NOT apply continuation indentation to a single-valued field's value, which MUST be emitted verbatim at column zero.
>
> **[FR-037-9]** An entry whose rendered value is empty MUST be omitted from the list. A field whose value sequence has no surviving entries MUST be treated as absent.
>
> **[FR-037-10]** A field that RFC-001 Step 2 resolves as absent — including a field whose `FieldValue.value` is an empty string, and one caught by `[FR-037-9]` — MUST NOT emit a row, except under `[FR-037-11]`. Implementations MUST NOT emit a label with an empty value.
>
> **[FR-037-11]** When `DocumentSection.emptyBehavior` is `"show-placeholder"` and the field is `required: true` in the Type, implementations MUST emit a row whose value position carries the literal string `(empty)`. This supersedes RFC-001 Step 4's "MAY render a placeholder". The placeholder row MUST take scalar form regardless of the field's cardinality. In `html`, the value element MUST additionally carry `srs-empty-value`. This rule MUST NOT be applied in the L1 View rendering path, where `ExportConfig.omitEmptyFields` governs.
>
> **[FR-037-12]** On a field row the identity class is `srs-fieldname-{fieldName}`, whose `{fieldName}` component MUST be derived from `Field.name` and MUST NOT be derived from `FieldAssignment.displayLabel`. On a relation row implementations MUST omit `srs-fieldname-*` and MUST emit `srs-relationtype-{relationTypeKey}` instead. Both are normalised by the `[T-8]` five-step rule.
>
> **[FR-037-13]** Implementations MUST emit the field-row class vocabulary in baseline `html` output whether or not `ext:themes-l1` is declared and whether or not a Theme resolves. This broadens `[T-8]`'s scope, which is otherwise conditional on that extension. The five-step class-name normalisation rule is normative for this purpose independently of `ext:themes-l1`, so an implementation that does not declare the extension is not required to read it in order to comply.
>
> **[FR-037-14]** For `html` and `pdf` output, implementations MUST emit both the `srs-`-prefixed class names and their unprefixed aliases (`field-label`, `field-value`) until the #242 cutover, and MUST emit only the prefixed names thereafter. Stylesheets claiming conformance MUST NOT depend on the unprefixed aliases.
>
> **[FR-037-15]** Relation rows MUST use the row forms defined by `[FR-037-3]` and `[FR-037-4]`, with the resolved relation label in the label position, subject to the identity-class substitution in `[FR-037-12]`. `[FR-037-7]`'s separation rule applies to consecutive relation rows within a links block, for the same reason it applies between field rows. RFC-027's comma-joining of multiple related instances within one row is unaffected by `[FR-037-5]`. For formats other than `markdown`, `adoc`, `text`, and `html`, the relation row form remains implementation-defined.
>
> **[FR-037-16]** In `markdown`, `adoc`, and `text`, implementations MUST emit rendered label and value content verbatim and MUST NOT escape or otherwise alter it, except for the continuation required by `[FR-037-8]`. In `html`, implementations MUST escape `&`, `<`, `>`, `"`, and `'` in label and value content.
>
> **[FR-037-17]** The baseline MUST NOT perform markup conversion on a field value. A markup-bearing value is emitted verbatim in the text formats and escaped as literal text in `html`.
>
> **[FR-037-18]** Label resolution MUST remain `FieldAssignment.displayLabel` falling back to raw `Field.name`. Implementations MUST NOT humanise or case-convert the fallback. For a Tier 1 `TypedRecord` the row label is `TypedField.label` falling back to `TypedField.name`, while the identity class is always derived from `TypedField.name` — the same label/identity split `[FR-037-12]` pins for Tier 2. A `TypedField` whose `value` is an array is multi-entry and renders in block form per `[FR-037-5]` in array index order; any other value is single-valued. `[FR-037-11]` does not apply to Tier 1, which has no `required: true` to consult. Tier 0 Notes emit no field rows.
>
> **[FR-037-19]** On the paths `[FR-037-1]` covers, the forms defined by `[FR-037-3]`–`[FR-037-9]` are the content that `ElementTemplates.fieldRow` receives as `{{content}}`. A Theme MAY wrap the row through `fieldRow` and MUST NOT replace it, per `[T-3]`. When no `fieldRow` template resolves, implementations MUST emit these forms unwrapped. This satisfies the bottom rung of RFC-036's row-template ladder. `[T-10]` also applies `fieldRow` on the L1 View path, and **(Revision 5)** the row form there is the same — the forms `[FR-037-3]`–`[FR-037-9]` define, per the widened `[FR-037-1]`.
>
> **[FR-037-20]** **(Revision 5)** `FieldView.labelMode` is an optional string whose value MUST be `"inline"` or `"none"`; when absent, `"inline"` applies. Under `"inline"` implementations MUST emit the forms `[FR-037-3]`–`[FR-037-6]` define. Under `"none"`, implementations MUST emit the field's rendered value with no resolved label and no separating colon: in `markdown`, `adoc` and `text` a single-valued field's value MUST begin the row at column zero, without regard to whether its first line opens a block-level construct, and a multi-entry field MUST emit `[FR-037-5]`'s block list with the label line omitted and the first entry beginning the row; in `html` implementations MUST emit `[FR-037-4]`'s or `[FR-037-6]`'s structure without the `strong` label element and without the literal colon, leaving the enclosing `div`, its classes, and the value element unchanged. `[FR-037-7]`–`[FR-037-10]` and `[FR-037-12]`–`[FR-037-17]` apply to a `"none"` row exactly as they apply to an `"inline"` one. A `FieldView` governs a row only where a View is bound to the rendering; where none is, no `labelMode` resolves and `"inline"` applies. Both cases are inside `[FR-037-1]`.
>
> **[FR-037-21]** **(Revision 5)** `labelMode` is presentation only, in the sense Invariant 13 fixes for `FieldView.displayLabel`, `FieldView.displayHint` and `FieldView.editorHintOverride`. It MUST NOT affect validation, AI guidance, extraction, `fieldType` interpretation, Relations, or Discovery Text Projection (`ext:discovery`), and it MUST NOT change which fields are present in a Record or in any structured projection of it. It MUST NOT be used to remove a field from rendering: `FieldView.visible` is the sole mechanism for that, and a field whose row `labelMode` suppresses the label of is still a rendered field carrying its whole value.
>
> **[FR-037-22]** **(Revision 5)** `FieldView.labelMode` is the only mechanism by which a field row's label is omitted. `ext:themes-l1` MUST NOT be read as providing another: a Theme MUST NOT suppress a label that `labelMode` did not, and MUST NOT reintroduce one that it did — `ElementTemplates.fieldRow` continues to wrap, unchanged, whatever `[FR-037-20]` emits, per `[T-3]` and `[FR-037-19]`. `[T-6b]` is likewise unaffected: a record-level heading is not a field row and no `FieldView` reaches it.

---

## Schema changes

| Schema file | Change | Effect on existing data |
|---|---|---|
| `docs/schema/2.0/view.json` | `FieldView` gains an optional `labelMode`, `"inline"` \| `"none"`. | None. Every existing `FieldView` validates unchanged and renders unchanged, because the absent case and `"inline"` are the same row. |

**No `dataModelRevision` bump.** The stamp marks a data-model *generation* — a change that makes an older binary's reading of a corpus wrong. This one cannot: a `FieldView` written before Revision 5 means exactly what it meant before, and the new property is optional with a default that reproduces prior behaviour. RFC-034's `childContainerIds` is the precedent and the shape is identical — an optional property added to a closed schema definition, additive for every existing document, with no generation stamp. The `dataModelRevision` this revision ships against is therefore 7, unchanged.

**The one asymmetry, stated as RFC-034 stated it.** `FieldView` is `additionalProperties: false`, so a *pre*-Revision-5 validator rejects a View that uses `labelMode`. That is forward incompatibility for newly authored Views, not a migration requirement for anything that exists: no repository is obliged to adopt `labelMode`, and none that declines it is affected.

**Metamodel.** `view.json` is a hand-authored seed held to the metamodel by `rfc-541-closure-test.mjs` (the emitter's output must be a subset of the committed seed over the covered properties), so the property is added in two places that must agree: `docs/schema/2.0/view.json`, and the `field-view` Type in `scripts/gen-metamodel-package.mjs`, from which `srs/package/metamodel/**` is regenerated. The generator is the authoring surface; the package files are its output and are never hand-written. `srs/records/tier-2/generated-type-reference-b328e1f2.json` (*Generated reference: `FieldView`*) is likewise regenerated by `scripts/gen-type-reference-tables.mjs`, not edited.

**Mirrors.** `srs-rust/crates/srs-schema/schemas/2.0/` and `srs-vscode/schemas/2.0/` are read-only mirrors and are not touched here; they refresh from the `schemas-2.0.tar.gz` release artifact after this PR merges, under their own drift checks.

This RFC specifies the emitted form of rendered output. It introduces no new entity property, changes no existing entity shape, and adds no portable enum value. `docs/schema/2.0/document-view-output.json` governs the `json` projection only and is unaffected — the `json` format was already fully pinned, which is the asymmetry Problem 1 identifies.

One description-level drift was identified during review and deliberately **not** fixed here: `docs/schema/2.0/document-view.json` describes `DocumentSection.emptyBehavior` as "What to do when the section has no records", a section-level reading, while RFC-001 Step 4 and `[FR-037-11]` use it as a per-field placeholder switch. The drift is pre-existing and `[FR-037-11]` makes it load-bearing, but correcting it would touch a schema file and trigger the mirror-sync sequence in `srs-rust` and `srs-vscode` for a change that alters no validation behaviour. It is recorded as Open Question 6 with a follow-up rather than widened into this RFC.

Because no schema file changes, no mirror sync is required.

---

## Expected export diff

Correcting Problem 5 deletes the committed empty-value rows from this repository's exports. Measured as generated rows — a bold label, a colon, and a trailing space with no value — with:

```bash
grep -cE '^\*\*[^*]+\*\*: $' <file>
```

| file | empty-value rows |
|---|---:|
| `docs/spec/srs-unified.md` | 43 |
| `docs/spec/srs-rationale.md` | 41 |
| `docs/spec/srs-spec.md` | 2 |
| **total** | **86** |

`docs/spec/profiles/docx-dita-adoption.md` contributes **0**: its bold-lead-in lines are hand-authored prose inside body field values, not generated rows.

**This corrects the figure of 92 given on #294.** That number came from a looser pattern that also matches authored markdown lead-ins such as `**New invariant (49)**:`; the looser pattern yields 96 in total, not 92, so the original table reproduced under neither measure. The figure to expect on re-render is **86**.

**Those deletions are not part of this RFC's own diff.** They occurred only when the reference implementation changed (srs-rust#782, since delivered) and the exports were re-rendered through the corrected binary. `docs/spec/` is generated output; hand-editing it to match a rule no implementation yet enforces would put a false projection in the tree. The deletion is recorded here as an expected future export-diff event, owned jointly with srs-rust#782.

**Revision 5 likewise produces no export diff.** Two independent reasons, either sufficient: the pinned CLI (`v0.1.0-build.388`) implements neither `[FR-037-20]` nor `[N+38]`, and this repository's Compositions bind no View that carries `labelMode` — authoring those Views is srs#794's remaining half, deliberately a separate unit. `docs/spec/**` changes in this pull request only where a record's own prose changed.

**What it will look like when both land.** The opening of `docs/spec/srs-spec.md` today, verbatim:

```
# Semantic Record System Specification

## Reading this specification

### Reading this specification

**Canonical Key**: part:reading-this-specification

**Description**: This Part addresses two readers: implementers building a conforming SRS system, and the authors and agents who work inside an SRS repository day to day, including this one, since the specification is itself authored as SRS records. ...
```

And **projected** — not rendered, because nothing in this pull request produces it — once srs-rust implements `[FR-037-20]` and `[N+38]` and srs#794 gives the `concept` Type a View with `visible: false` on `canonical_key` and `labelMode: "none"` on `description`:

```
# Semantic Record System Specification

## Reading this specification

This Part addresses two readers: implementers building a conforming SRS system, and the authors and agents who work inside an SRS repository day to day, including this one, since the specification is itself authored as SRS records. ...
```

Three lines of machinery become none. The duplicated heading goes to `[N+38]`, which is unconditional and needs no authoring; the two field labels go to the View. The records are byte-identical in both projections, and `canonical_key` is still in the Record, still in the JSON projection, and still addressable — this is the Portability cell's *preserve over recognize* doing its job: the document reads better and the stored form loses nothing.

**Revision 4 produces no export diff of its own, for the same reason.** The pinned CLI (`SRS_RUST_CLI_TAG`) still implements pre-Revision-4 `[FR-037-3]`, so `docs/spec/**` is unchanged by this PR. The 21 block-opening values Problem 7 measures become correct only once srs-rust#973 lands and the pin advances in a follow-up PR — the same two-step choreography `srs-rust#782` already established for Problem 5's 86 empty-value rows. Accepted-but-not-yet-implemented was the normal state here; srs-rust#973 has since landed and the pin has advanced.

---

## Rationale

**Why ratify the existing markdown form rather than design a new one.** The markdown form `**<label>**: <value>` is already normative by reference through RFC-027's Rows bullet, and it is what every committed export in this repository contains. Choosing a different form would invalidate the entire committed projection to no benefit.

**Why the class identity is `Field.name` and not `displayLabel`.** `displayLabel` is rendering-only and view-owned (RFC-015). A CSS hook keyed to it changes whenever an author retitles a field for presentation, which is exactly when a stylesheet must *not* break. `Field.name` is stable and is what RFC-002's `{{field-name}}` variable already exposes.

**Why the row-separation rule is a MUST where RFC-036's is a SHOULD.** RFC-036 Change C item 4 asks for a blank line between composite blocks so they "do not run together" — a legibility concern. Here the same omission changes the parse: an unseparated row after a block list becomes a lazy continuation of the last list item and disappears into it. A rule whose violation silently destroys a row cannot be advisory.

**Why cardinality selects the form rather than element count.** If a one-element sequence rendered as a scalar row, the same Type would render structurally different documents depending on how many values an instance happened to carry, and a consumer could not parse the output without inspecting the data. Keying on cardinality keeps the rendered shape a property of the Type.

**Why the placeholder MAY becomes a MUST.** A MAY with no stated form lets two implementations differ on both whether a placeholder appears and what it looks like — the same interoperability hole this RFC exists to close. A placeholder is only useful to a consumer if its presence is predictable from `emptyBehavior` and `required` alone. The cost is that an implementation emitting nothing today becomes non-conformant, which is why Change C states it rather than burying it.

**Why the unprefixed aliases survive at all.** Removing them immediately would break every stylesheet written against current implementation output, with no migration window. Emitting both names costs a few bytes per row. Binding the sunset to the already-scheduled #242 cutover means the deprecation ends at a date the project has already committed to.

**Why block lists rather than inline comma-joining.** An inline join is lossy: an entry containing a comma becomes indistinguishable from two entries. A block list is unambiguous, and it is the only form that can host a multi-line entry.

**Why relation rows keep their comma-join.** A relation row's value is a set of resolved links, not independently authored values; the ambiguity argument does not apply, and re-opening a ratified rule is outside this RFC's remit.

**Why `text` carries no bold requirement.** The Heading Hierarchy table's preamble scopes it to `markdown`, `html`, and `adoc`. Plain text has no portable emphasis convention — `*label*` in plain text is a literal asterisk — so requiring emphasis there would mandate visible noise.

**Why whitespace is excluded from the `html` normative form.** `[CR-036-15]` already decided this for the one other pinned HTML form in the specification, and decided it the same way. Following that precedent keeps the two consistent. The RECOMMENDED single-line serialisation gives fixtures something byte-comparable without turning an insignificant difference into a conformance failure.

**Why the baseline performs no markup conversion.** Converting requires knowing which values are markup, and the model carries no such signal at the baseline: `fieldType.format` is not a render-mode switch and no rule maps it to one. Guessing — treating `text` datatype as markdown, say — would make `html` output depend on an inference the spec does not license. Emitting escaped literal text is the honest behaviour, and conversion remains available through a Theme or L1 View.

---

## Alternatives Considered

### Alt A — Declare the markdown form a theme default rather than a baseline

Under this alternative the baseline would emit an abstract label/value pair and every concrete form would come from a Theme. It was not chosen because it does not close the gap: RFC-027's Rows bullet would still point at a form that theme-less output does not define, and the `srs` repository — which declares no themes — would still have undefined output for #242's fixture. Decision 1 settled this: theme-less output must remain defined.

### Alt B — Amend Step 2 so an empty string is present

This would make the committed empty rows conformant by changing the rule rather than the implementation. Rejected because it preserves generated defects as specification: a label with no value carries no information, and Step 2's existing "non-null and non-empty-string" test is the correct semantics. Decision 5 settled it.

### Alt C — Humanise the `Field.name` fallback

Reusing RFC-027's humanization ladder would turn `instance_id` into `Instance id` automatically. Rejected because it silently overrides authored intent — an author who wants human-facing text has `displayLabel`, and a baseline that rewrites labels makes the rendered output non-invertible against the record. Decision 7 settled it.

### Alt D — Extend the mandated vocabulary to all client surfaces

Requiring `srs-web` cards and the `srs-vscode` record view to adopt these class names would converge three DOM vocabularies into one. Rejected because those surfaces do not emit a `DocumentView`; `capability-layering.md` assigns UI layout to clients, and mandating a document-rendering vocabulary in a native card component would constrain UI work for no interoperability gain. Decision 8 drew the boundary at the `DocumentView` conformance surface.

### Alt E — Convert markup-bearing values to HTML in the `html` baseline

This would make `html` output of this repository's own spec bodies render as formatted HTML rather than literal markdown source. Rejected because it requires a per-value markup signal the model does not carry, and because decision 3 states that content is escaped. Adopting it would also diverge from `[CR-036-15]`, which escapes all cell content. Recorded as Open Question 5 so the limitation is visible.

### Alt F — Suppress the label for content-bearing fields via a Theme's `compositeFieldRowTemplates` (Revision 4)

Under this alternative, `srs-rust#973`'s defect would be closed by having a Theme's `compositeFieldRowTemplates` omit the label for the affected field (the `content` field on `example` and comparable leaf Types), so the value would render as if it began the block unencumbered.

Rejected on two grounds. First, it creates a **second rendering path for one case**: theme-less output (the `srs` repository declares no Theme and instantiates none) would still hit the undefined/broken form, so the fix would not close the gap for the baseline's own motivating fixture — the same reasoning Alt A was rejected on. Second, and more generally, the Conformance cell's governing preference is **one way over many** (`docs/charter/decision-compass.md`, `rfc-decision-cce3c00e`): a Theme-conditional workaround for a baseline defect is exactly the parallel-mechanism shape that preference exists to rule out. The baseline itself is what needs the fix, because the baseline is what actually renders.

### Alt G — A `displayLabel: ""` sentinel (Revision 5)

An empty `displayLabel` would mean "no label", requiring no new property at all.

Rejected. It makes a rendering-only string carry a second, invisible meaning, so an author who sets `displayLabel` to the empty string by accident — trimming a value, clearing a field in an editor — silently changes the emitted form. It is also not expressible as an absence: `displayLabel` absent already means something else (fall back to `Field.name`, Step 3 and `[FR-037-18]`), so the sentinel would be a third state hiding inside a string. A property whose value set is `{inline, none}` says what it means, validates, and cannot be reached by accident.

### Alt H — Suppress the label in the Theme, through `fieldRow` (Revision 5)

The Theme already wraps every row; a `fieldRow` template that emitted only `{{field-value}}` would drop the label without any schema change.

Rejected, and forbidden. `[T-3]` states that implementations "MUST NOT suppress or reorder content through template evaluation," and `[FR-037-19]` restates it for `fieldRow` specifically. Reading the Theme layer as capable of this would not be a small liberty — it would invert the one rule that makes theme-less output well-defined. Beyond the prohibition, `fieldRow` is a single global template string, not a per-field lookup, so it could not distinguish a prose field from a reference field even if it were permitted to; RFC-002 records that a conditional template language inside `fieldRow` was considered and rejected. This revision keeps `[T-3]` and `[FR-037-19]` exactly as they are and states the closure as `[FR-037-22]`.

### Alt I — Put `labelMode` on `FieldAssignment` (Revision 5)

The Type already carries `displayLabel` per assignment; `labelMode` could sit beside it and apply wherever the Type renders.

Rejected on the layer test. A `FieldAssignment` is MEANING: it says a Record of this Type carries this Field, at this order, required or not. Whether a document prints that field's label is a property of the document. `rfc-decision-0118e938` permits a construct to carry another layer's data only "for a specific, named goal that cannot be met within one layer," and no such goal exists here — the View reaches this row already. The consequence of accepting it would be concrete rather than theoretical: two Compositions over the same records could no longer disagree about labelling, because the answer would have been fixed in the Type they share. (`FieldAssignment.displayLabel` is itself an older crossing of this kind, which is a reason not to widen it.)

### Alt J — A Composition-level or `DocumentSection`-level directive (Revision 5)

`DocumentSection` could carry a list of fields to render label-less, the way it carries `titleFieldId`.

Rejected: it does not reach the thing it needs to reach, and it duplicates one that does. A section renders whichever Types its source yields, so a section-level list would have to name fields across unrelated Types, and `typeDispatch` already exists precisely so that each Type in a heterogeneous section renders through its own View. Per-field presentation is what a `FieldView` is; adding a second, coarser home for it is the parallel-mechanism shape the Conformance cell's *one way over many* rules out.

---

## Open Questions

1. **Step 2's presence test still uses pre-RFC-032 vocabulary.** RFC-001 Step 2 defines multi-entry presence via `ext:repeatable-fields` and `FieldAssignment.repeatable === true`, while RFC-032 `[R4]` makes `fieldType.cardinality` "the sole cardinality mechanism — former `multiselect` and standalone `repeatable` are subsumed here". This RFC's rules are written across both mechanisms so they are correct under either, and deliberately do not re-key Step 2 — that would be a model-level change beyond this remit. Reconciling Step 2 with RFC-032 warrants its own follow-up issue.

2. **Value stringification for non-string datatypes is undefined.** `fieldType.datatype` admits `string`, `number`, `integer`, `boolean`, `date`, `date-time`, `ref`, `dependent`, and `map`. This RFC defines the row *form* but not how a boolean, a date, or a `map` becomes the `<value>` inside it, so byte-comparable output is not yet achievable for those datatypes. The gap predates this RFC — RFC-001 Step 4 never defined it either — and closing it is a separate piece of work. Flagged rather than guessed.

3. **`pdf` and `docx` row forms.** `[FR-037-14]` covers `pdf` for class injection because `[T-8]` already does, but this RFC defines no row form for paginated formats, and `[FR-037-14]` therefore names classes without naming the elements that carry them. `[FR-037-15]` leaves relation rows in those formats implementation-defined. Out of scope; flagged so the omission is visible rather than implied.

4. **Labels are emitted verbatim and can therefore be ambiguous.** A `displayLabel` containing `*`, `**`, or a colon produces output that a consumer splitting on the first colon will misparse. Escaping labels was rejected because it would corrupt authored markup symmetrically. Whether labels should be constrained at authoring time instead is left open.

5. **`html` baseline output shows markup-bearing values as literal source.** A consequence of `[FR-037-17]`, stated in Change F and Alt E. Whether the baseline should eventually carry a markup signal is left open.

6. **`document-view.json`'s `emptyBehavior` description is section-level while the rule is per-field.** Pre-existing drift that `[FR-037-11]` makes load-bearing. Not corrected here because it would trigger schema mirror-sync for a description-only change; see *Schema changes*.

7. **Two points are composed from the decisions rather than stated by them**, marked *Derived, not decided* at their definitions. Spec research returned `UNRESOLVED` on both:
   - whether a multi-entry `<li>` carries the value classes and whether the `<ul>` takes a class of its own (Change B1);
   - whether a value-less label line retains its trailing colon (Change B).

   Neither was escalated as a blocking owner decision: decisions 3, 4 and 9 settle the substance in each case, and what remains is composition of the form this RFC exists to write. Both are called out so the owner can overturn either at review.

8. ~~**Should `[FR-037-1]` cover the L1 View path's row form outright?**~~ Resolved in Revision 5: `[FR-037-1]` widened; owner ruling srs#827, 2026-09-19. See Change L.
