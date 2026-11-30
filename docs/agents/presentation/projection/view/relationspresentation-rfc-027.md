# `RelationsPresentation` (RFC-027)

> Opt-in per-section display of each rendered member's Relations as a links block.

Specification: SRS 2.0-draft, data model revision 12. Part of the [SRS specification index](/llms.txt). Up: [View](/agents/presentation/projection/view.md).

Opt-in per-section display of each rendered member's Relations as a links block.

Example: the `RelationsPresentation` shape.

Rendering rules (normative statements [I-027-1]-[I-027-8] in RFC-027):

- **Edge selection.** Every stored Relation of an included type that connects to the member in a requested direction is displayed. A Relation carries no `status` of its own (the property was removed with the relation provenance fields, `rfc-decision-4f1e12e5`), so no edge is filtered out, and the related record's `lifecycleState` is never read: a lifecycle-superseded record's edges display normally.
- **Placement.** The block renders after the member's rendered content (fields and field groups for Tier 2; body content for Tier 0) and before nested subsection members. When no edge survives selection, the block is omitted entirely for that member, regardless of `emptyBehavior`.
- **Rows.** One row per (entry, direction) with at least one edge: the resolved label followed by the related instances' display labels, comma-joined. Markdown normative form: `**<label>**: <display label>, <display label>`. In `html`, `adoc` and `text` the row uses the same label/value markup the implementation emits for a field row in that format — defined by *Normative Field-Row Form* below (RFC-037 [FR-037-15]), which supplies the referent this rule has always pointed at. A relation row omits `srs-fieldname-*` and carries `srs-relationtype-{relationTypeKey}` in its place [FR-037-12]. For any other format the relation row form remains implementation-defined. Related-instance display labels resolve by: the value of the instance's effective `identityFieldId` (RFC-020, declared or inherited per [N+34]) when it resolves to a non-empty string → the instance's value for the section's `titleFieldId` when a non-empty string → the `instanceId`. Tier 0/1 related instances always fall through to `instanceId`.
- **Determinism.** Rows follow `include[]` order, forward before inverse per entry; within a row, instances order by display label then `instanceId`, both in Unicode code point order; a related instance repeated within one (entry, direction) renders once.
- **JSON projection.** Members that project as `ProjectedRecord` carry `relations: ProjectedRelationRow[]` (`document-view-output.json`) preserving row order; members with no surviving edges omit the property. Tier 0/1 members are outside the JSON projection's `relations` property; their rendered-format blocks are unaffected.
- **Sliced repositories.** Cross-boundary Relations moved to `slice.externalRelationRefs[]` (RFC-026 R6) do not render.
- **Humanization** (for default labels): take the key's name segment (after the last `/` for namespaced keys), replace every `-` and `_` with a single space, uppercase the first character using Unicode default (locale-independent) case conversion. `superseded-by` → `Superseded by`.

Link labels prefer the identity field over the section's `titleFieldId` — the reverse of the [N+37] heading precedence — because a related instance need not be a member of the rendering section. Rows emit plain display labels, not hyperlinks; anchor emission awaits a spec-level record-anchor convention.
