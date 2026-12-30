# Semantic Record System Specification

## RFC decision log

**Title**: Adopt SRS foundational values and a phase-specific temporal stance

**Status**: Accepted

**Decision Date**: 2026-08-02

**Decision Rationale**: Epic 256's audited decision history shows strong preferences for Semantic Integrity and Shared Coherence. Its weaker Evolution tendency reflects the standard's formation phase. The owner ratified data sovereignty through portability as the governing core, accepted evidence-led Evolution for formation, and precommitted the public standard to reverse to Continuity at its first full public release.

**Decision**: The SRS standard adopts Semantic Integrity and Shared Coherence as defaults. During formation it adopts evidence-led Evolution so demonstrated structural defects can be corrected before users depend on them. At the first full public release, the temporal default reverses to Continuity. Rust, web, and other implementation layers may adopt their own profiles without weakening the standard's semantic or conformance boundaries.

**Scope**: SRS standard layer

**Governing Values**:
- data-sovereignty
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Continue making technical decisions without a constitutional frame.
- Preserve the current model immediately, including pre-release contradictions and gaps.
- Make Evolution the permanent default after public release.
- Apply one undifferentiated preference profile to the standard and every implementation layer.

**Accepted Costs**: Formation may require breaking migrations, concentrated change, and rejection of familiar structures. The project accepts those costs only where practical implementation, corpus, migration, authoring, or user evidence demonstrates that change is necessary for semantic integrity or shared coherence. The hard release transition deliberately forecloses continued pre-release freedom to break the public standard casually.

**Evidence**:
- https://github.com/the-greenman/srs/issues/256
- docs/research/epic-256-decision-map/decision-ledger.json
- docs/research/epic-256-decision-map/cube-analysis.md
- docs/research/epic-256-decision-map/values-statement.md
- https://github.com/the-greenman/muDemocracy.org/issues/136

**Review Trigger**: The first full public release triggers the precommitted temporal reversal: `public-standard` replaces `formation`, and Continuity becomes the default. After that trigger, a breaking standard change requires an explicit version boundary, migration and compatibility analysis, recovery evidence, and owner ratification.


**Title**: Define the SRS decision-log inclusion boundary

**Status**: Accepted

**Decision Date**: 2026-08-02

**Decision Rationale**: The decision log must preserve the reasoning that future contributors need without becoming an archaeological archive or a task list. The muDemocracy guide correctly tests durability, policy effect, trade-offs, and future review value, but its strategy/tactical/operational distinction is too coarse for technical governance. A tactical choice can be mechanically determined; an operational-looking choice can establish a reusable exception or conformance boundary.

**Decision**: Maintain the SRS RFC decision log as a curated record of active consequential judgment. Record a decision when legitimate alternatives remained and the choice establishes, changes, applies with discretion, excepts, or supersedes guidance that future work may need to understand. Do not record a mechanical derivation: when competent contributors accepting the same governing decisions and evidence have only one valid outcome, record the task, implementation consequence, test, or pull request instead.

**Scope**: SRS RFC decision log and consequential SRS technical decisions

**Governing Values**:
- semantic-integrity
- shared-coherence

**Alternatives Considered**:
- Backfill every atomic research card, including mechanical derivations.
- Treat tactical or operational work as sufficient reason to record a decision.
- Record only RFC lifecycle outcomes, without reusable rationale or exceptions.
- Leave the decision-log boundary implicit.

**Accepted Costs**: The project accepts a small amount of classification and review work before recording a decision. The log will not be a complete chronology of tasks, PRs, or research cards; a contributor must follow evidence links when exhaustive history is needed.

**Evidence**:
- https://github.com/the-greenman/srs/issues/256
- https://github.com/the-greenman/srs/pull/341
- docs/research/epic-256-decision-map/methodology.md
- docs/research/epic-256-decision-map/values-statement.md
- https://github.com/the-greenman/muDemocracy.org/blob/master/muSrs/records/tier-2/section-table-a638cca2.json
- https://github.com/the-greenman/muDemocracy.org/blob/master/muSrs/records/tier-2/section-table-b5a4b93a.json

**Review Trigger**: Review this boundary when formal governance for SRS is adopted, or when the log shows either failure signal: it has become a task list, or recurring consequential choices lack a recorded rationale and cannot be classified consistently.


**Title**: Replace valueType with orthogonal fieldType facets

**Status**: Accepted

**Decision Date**: 2026-07-29

**Decision Rationale**: A Field needs independently composable semantic facets. Extending a single valueType enum while retaining parallel patch properties would leave datatype, cardinality, domain, format, and constraints ambiguous and unable to describe the metamodel coherently.

**Decision**: A Field expresses datatype, cardinality, value domain, format, and constraints as independent fieldType facets instead of extending the conflated valueType enum with more parallel patch properties.

**Scope**: Field semantic model

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Keep valueType and add composite as a ninth enum value.
- Keep separate contentFormat, allowed-values, validation-rule, and repeatable mechanisms.

**Accepted Costs**: All Field definitions required a breaking, scripted definition-layer migration and existing readers temporarily could not load them.

**Evidence**:
- https://github.com/the-greenman/srs/blob/de2310bc5d90ed47597c0a1a99beffa26ac396b1/rfcs/rfc-032-composite-field-range.md#change-a--the-fieldtype-model-replaces-valuetype
- https://github.com/the-greenman/srs/blob/ae52927de4e45490cb427fee2b332d5351f536cd/docs/schema/2.0/field.json

**Review Trigger**: Review before adding a fieldType facet or compatibility mechanism that re-couples independent semantic concerns.


**Title**: Keep presentation hints outside the semantic type model

**Status**: Accepted

**Decision Date**: 2026-07-29

**Decision Rationale**: Input and display choices describe how a consumer presents meaning, not what the Field means. Keeping them outside fieldType preserves concurrent legitimate views while requiring rendering to own its own portable contract.

**Decision**: Editor and composite-renderer hints remain presentation-layer concerns and are not encoded as fieldType facets.

**Scope**: Semantic model and rendering boundary

**Governing Values**:
- semantic-integrity
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**:
- Treat input widgets and composite renderers as semantic type facets.

**Accepted Costs**: Presentation behavior needs a separate view-layer contract and cannot be recovered from Field meaning alone.

**Evidence**:
- https://github.com/the-greenman/srs/blob/de2310bc5d90ed47597c0a1a99beffa26ac396b1/rfcs/rfc-032-composite-field-range.md#rationale
- https://github.com/the-greenman/srs/blob/ae52927de4e45490cb427fee2b332d5351f536cd/docs/schema/2.0/field.json

**Review Trigger**: Review when a proposed view capability appears to change interoperability or validation rather than presentation alone.


**Title**: Express the definition-layer metamodel in its own Field and Type language

**Status**: Accepted

**Decision Date**: 2026-07-29

**Decision Rationale**: A second schema-source vocabulary would create two authorities for the same definitions. The canonical definition layer must use the Field and Type language it defines, with generated schemas retained as runtime projections.

**Decision**: Field, Type, FieldAssignment, and the in-scope value objects are authored as SRS definitions in the canonical com.semanticops.srs/metamodel package, replacing RFC-004's parallel schema-source vocabulary.

**Scope**: Definition-layer metamodel

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Keep RFC-004 schema-definition/schema-member as a second source language.
- Define the metamodel only through hand-authored JSON Schema.

**Accepted Costs**: The system must bootstrap a language expressed in itself and maintain closure evidence for a recursive package.

**Evidence**:
- https://github.com/the-greenman/srs/blob/e6d94bba0a9d78d0e3be3a46d9b25a50f6b0d30f/rfcs/rfc-033-self-host-metamodel-frozen-seed.md#change-a--the-self-hosted-meta-model-package-comsemanticopssrsmetamodel
- https://github.com/the-greenman/srs/tree/ae52927de4e45490cb427fee2b332d5351f536cd/srs/package/metamodel

**Review Trigger**: Review when a new definition-layer concern appears to require a parallel source language rather than a sanctioned metamodel extension.


**Title**: Make projection loss explicit in a per-emitter fidelity contract

**Status**: Accepted

**Decision Date**: 2026-07-29

**Decision Rationale**: Target projections can be useful without being fully lossless, but no emitter may silently erase authoritative meaning. Per-emitter fidelity makes every approximation inspectable, testable, and comparable.

**Decision**: Every metamodel feature is classified as authoritative or approximated for each emitter; authoritative meaning cannot be silently dropped and approximated meaning must emit its documented lossy shape.

**Scope**: Metamodel projection and emitters

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Describe generation as lossless despite known semantic gaps.
- Silently omit constructs that a target cannot represent.

**Accepted Costs**: Each emitter maintains an explicit feature matrix, lossy-shape contract, and tests rather than claiming simple universal equivalence.

**Evidence**:
- https://github.com/the-greenman/srs/blob/e6d94bba0a9d78d0e3be3a46d9b25a50f6b0d30f/rfcs/rfc-033-self-host-metamodel-frozen-seed.md#change-d--authoritative-vs-lossy-fidelity-dashboard-per-emitter
- https://github.com/the-greenman/srs/blob/ae52927de4e45490cb427fee2b332d5351f536cd/docs/schema/2.0/metamodel-fidelity.md

**Review Trigger**: Review when an emitter adds a feature, changes an approximation, or cannot represent a newly authoritative metamodel construct.


**Title**: Put a deterministic target-neutral IR between records and emitters

**Status**: Accepted

**Decision Date**: 2026-07-29

**Decision Rationale**: Semantic interpretation must be shared before targets render it. A deterministic neutral intermediate representation prevents each backend from inventing incompatible meanings while preserving target-specific output mechanics.

**Decision**: Projection resolves semantic meaning into a target-neutral intermediate representation before any target back end renders it.

**Scope**: Schema projection architecture

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Let each target define an independent semantic interpretation.

**Accepted Costs**: All emitters depend on a shared interpretation layer whose changes affect every target.

**Evidence**:
- https://github.com/the-greenman/srs/blob/9d4f5e9063c3c09af960f3c7318ffaae90e9c0de/rfcs/rfc-035-schema-emitter.md#change-a--the-neutral-ir-fieldtype-records--ir--target
- https://github.com/the-greenman/srs/blob/9d4f5e9063c3c09af960f3c7318ffaae90e9c0de/scripts/lib/schema-emitter.mjs

**Review Trigger**: Review when a target requires semantic interpretation unavailable in the neutral IR, or when a proposed backend bypasses it.


**Title**: Place composite-renderer dispatch in the view layer

**Status**: Accepted

**Decision Date**: 2026-07-31

**Decision Rationale**: Composite renderer choice is a presentation arrangement, not a property of a Field or Type. View ownership permits multiple legitimate presentations of the same records while retaining a portable precedence contract.

**Decision**: Composite renderer selection is owned by the view layer rather than Field or Type, so different views may present the same semantic records differently.

**Scope**: Composite rendering and view semantics

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**:
- Keep compositeRenderer on FieldGroup or the replacement Type.
- Put renderer selection on each instance.
- Allow only a repository-wide renderer choice.

**Accepted Costs**: Renderer declarations move to view capabilities and cannot be recovered from semantic Fields alone.

**Evidence**:
- https://github.com/the-greenman/srs/blob/f120e9f3174b2eddd773e259a91034eb958b60c2/rfcs/rfc-036-composite-rendering.md#change-b--three-declaration-sites-in-the-view-layer-with-a-total-precedence-order
- https://github.com/the-greenman/srs/blob/ae52927de4e45490cb427fee2b332d5351f536cd/docs/schema/2.0/view.json#L107-L148

**Review Trigger**: Review when renderer selection is proposed on a semantic definition or instance, or when view-level declarations cannot express a needed presentation.


**Title**: Generate structural reference projections from semantic records

**Status**: Accepted

**Decision Date**: 2026-07-31

**Decision Rationale**: Resolved semantic records are the structural authority. Narrative stays in authored prose around stable typed slots, while tooling generates the structural reference so hand-authored pseudo-IDL and schemas cannot silently diverge.

**Decision**: Resolved Field, Type, and value-object records are the semantic source; contributors keep narrative in published subsection records around a stable typed view slot, while tooling generates a property-table reference, optional pseudo-IDL, and schema from the resolved model.

**Scope**: Canonical prose and structural reference publication

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Continue comparing hand-authored pseudo-IDL to generated schemas.
- Generate human prose from JSON Schema and make the schema canonical.
- Embed raw JSON Schema as the main contributor-facing reference.

**Accepted Costs**: The architecture needs effective-Type resolution, typed generated-view support, a complete emitter inventory, and staged residual checks before authorship can flip.

**Evidence**:
- https://github.com/the-greenman/srs/issues/274
- https://github.com/the-greenman/srs/issues/274#issuecomment-5145639920

**Review Trigger**: Review when a generated projection cannot convey a required structural rule, or when a narrative change proposes to become a second structural authority.


**Title**: Use authored Field names as Record value keys

**Status**: Accepted

**Decision Date**: 2026-07-31

**Decision Rationale**: Record instances and projected schemas need one legible value shape. Version-pinned Types make authored Field names stable enough to key values, avoiding a permanent UUID-key bridge or a target-specific name transform.

**Decision**: The revision-2 Record carrier will store fieldValues as an object keyed verbatim by Field.name, with field identity recovered through the Record's version-pinned Type rather than repeated as a fieldId in each value.

**Scope**: Revision-2 Record value carrier

**Governing Values**:
- practical-expression
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Keep the UUID-keyed FieldValue array.
- Key the object by field UUID.
- Transform authored names to lowerCamelCase.
- Add a separate fieldId map to each Type.

**Accepted Costs**: Readable keys become load-bearing within a pinned Type version; stored write order and per-entry UUID redundancy disappear, and the ecosystem requires an atomic migration.

**Evidence**:
- https://github.com/the-greenman/srs/blob/e0fb4b050447febcd5ecb8f6ccb7864196e656d6/rfcs/rfc-039-record-field-value-carrier.md#change-a--fieldvalues-becomes-an-object-keyed-by-fieldname
- https://github.com/the-greenman/srs/pull/306

**Review Trigger**: Review when Field-name mutation, Type-version pinning, or a new carrier format would make verbatim authored keys ambiguous or unsafe.


**Title**: Make the authoritative store, not the manifest, define repository content

**Status**: Accepted

**Decision Date**: 2026-08-01

**Decision Rationale**: An index can become stale or disagree with the stored objects it claims to enumerate. A common logical store-authority contract makes repository content coherent across backends while leaving each backend free to implement discovery.

**Decision**: A repository's authoritative content is what its authoritative store reports across the instance, relation, container, source-document, definition, and extension sets; manifest.json is not content authority except for its inline root container.

**Scope**: Repository content authority and enumeration

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Keep manifest indexes authoritative.
- Let each implementation choose between index and tree authority.

**Accepted Costs**: Implementations must replace index-driven enumeration and accept a coordinated breaking storage migration.

**Evidence**:
- https://github.com/the-greenman/srs/blob/1a1746d3ebf8346914fd88920dcaf2b80b07d877/rfcs/rfc-038-tree-authoritative-storage.md#L162-L179
- https://github.com/the-greenman/srs/blob/1a1746d3ebf8346914fd88920dcaf2b80b07d877/rfcs/rfc-038-tree-authoritative-storage.md#L749-L754

**Review Trigger**: Review when a new backend cannot answer the authoritative-set contract, or when a manifest field is proposed as a second content authority.


**Title**: Land carrier and storage changes as one final generation

**Status**: Accepted

**Decision Date**: 2026-08-01

**Decision Rationale**: The Record carrier and repository-authority contracts define one final meaning. Supporting either half as an intermediate public generation would make partial conformance look valid and preserve a bridge with no durable semantic role.

**Decision**: The RFC-039 carrier migration and RFC-038 repository-storage migration land as one composed first-party release train at dataModelRevision 2; neither design ships alone and no intermediate repository generation is supported.

**Scope**: RFC-038/RFC-039 first-party migration and release generation

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Ship the carrier change before the repository-authority change.
- Support an intermediate generation between the two contracts.
- Defer one known first-party population to a later release.

**Accepted Costs**: The coupled train is larger, has more prerequisites, and keeps both accepted designs unavailable until the whole ecosystem is ready.

**Evidence**:
- https://github.com/the-greenman/srs/blob/0c0ee75fb7b582879a908ed1e2ad5c937185ba4f/rfcs/rfc-038-tree-authoritative-storage.md#composition-with-rfc-039
- https://github.com/the-greenman/srs/blob/e0fb4b050447febcd5ecb8f6ccb7864196e656d6/rfcs/rfc-039-record-field-value-carrier.md#abstract

**Review Trigger**: Review if a real external compatibility population requires a staged release, or if the two contracts become independently coherent.


**Title**: Close definition-layer gaps in the model rather than a remainder overlay

**Status**: Accepted

**Decision Date**: 2026-07-31

**Decision Rationale**: A hand-maintained overlay would make part of SRS meaning repository-specific and non-portable. The model and emitters must instead become expressive enough to carry the live definition layer as one self-contained artifact.

**Decision**: Metamodel v1.1.0 must express the live definition-layer surface in SRS records and emit the complete artifact; it must not depend on a hand-maintained remainder overlay for meaning the records cannot carry.

**Scope**: Definition-layer self-hosting and schema emission

**Governing Values**:
- semantic-integrity
- evidence-led-evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Keep the core metamodel smaller and merge a hand-maintained remainder/*.json overlay into generated schemas.

**Accepted Costs**: The metamodel and emitters must become expressive enough to carry the full live definition layer, increasing modelling and projection work.

**Evidence**:
- https://github.com/the-greenman/srs/issues/273#issuecomment-5141760683
- https://github.com/the-greenman/srs/issues/273

**Review Trigger**: Review when a live definition-layer concern cannot be represented in the metamodel, distinguishing a genuine new semantic facet from incidental target syntax.


**Title**: Pin the CLI that defines a required semantic drift gate

**Status**: Accepted

**Decision Date**: 2026-08-01

**Decision Rationale**: A required semantic check must not change because an external latest release moved. One declared CLI version makes rendering behavior reproducible and turns upgrades into reviewable changes with re-rendered evidence.

**Decision**: The required release-drift check uses one named srs-rust release declared once, so its semantic rendering behavior changes only through a reviewable repository commit.

**Scope**: Required release-drift conformance gate

**Governing Values**:
- semantic-integrity
- continuity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Always download the latest CLI release.
- Accept that a required check can change behavior without a commit to this repository.

**Accepted Costs**: The project must review and maintain a cross-repository version pin, and new CLI behavior is not adopted automatically.

**Evidence**:
- https://github.com/the-greenman/srs/issues/316
- https://github.com/the-greenman/srs/pull/336
- https://github.com/the-greenman/srs/blob/c132784ce959787b5ee40b2472c4b996abe35363/.github/workflows/release-drift.yml#L1-L52

**Review Trigger**: Review on every intentional CLI-pin advance, or when the current pin no longer validates the semantic behavior the project intends.


**Title**: Defer minting `section-purpose` until the purpose concept converges

**Status**: Accepted

**Decision Date**: 2026-08-10

**Decision Rationale**: A Field's meaning belongs to the Field and its identity is permanent, so minting fixes a semantic the project has not finished learning. The purpose concept is demonstrably unconverged: five overlapping expressions exist across three namespaces — `com.semanticops.srs/summary@1` (1–3 sentence summary for lists and previews), `com.semanticops.spec/summary@1` (the same semantic, a second UUID in a second namespace), `com.semanticops.core/statement@1` (repository mission, the machine-readable repository identity text), `com.semanticops.srs/purpose@1` (what a *definition* captures), and the charter's own per-section `Purpose` blocks, which are a yardstick for why a section exists rather than a summary of what it contains. None of the four minted Fields carries the charter's semantics, and one pair is an outright duplicate. Minting a fifth definition into that space would compound an existing coherence defect and permanently fix a meaning still under experiment.

Two arguments commonly advanced for declining are explicitly **not** relied on here, because both are unsound at this phase. First, authoring cost: `required: true` would oblige purpose statements on 10 section and 65 subsection records, but the corpus has one author, no dependents, and no compatibility surface, so that cost is close to free now and rises monotonically from here. Second, absence of observed harm: no evidence has accumulated that missing purpose statements cause defects, but the specification has never been read by anyone other than its author, so that is absence of observation, not absence of problem. The purpose fields defined so far were experiments in understanding how to define purpose, and they are read here as experimental results rather than as settled practice.

Deferring the Field does not defer the discipline. Minting is the irreversible act; authoring purpose statements is not. Sections may continue to carry purpose prose while the semantics settle, at no cost to a later decision.

**Decision**: The SRS standard does not mint `com.semanticops.spec/section-purpose` during formation. The charter's Purpose facet — "a section whose purpose cannot be stated in one sentence is a section that does not belong" — remains an authoring discipline expressed in prose, not a Field. Minting is deferred, not declined: the requirement is revisited before the first full public release, gated on first resolving the existing overlap between `com.semanticops.srs/summary`, `com.semanticops.spec/summary`, `com.semanticops.core/statement`, and `com.semanticops.srs/purpose`.

**Scope**: SRS standard layer

**Governing Values**:
- semantic-integrity
- shared-coherence
- evidence-led-evolution

**Project Phase**: formation

**Alternatives Considered**:
- **Mint `section-purpose` with `required: true` now.** Cheapest it will ever be — one author, no dependents, formation phase. Rejected because it fixes an unconverged semantic permanently and adds a fifth overlapping definition to a space that already contains a duplicate.
- **Mint with `required: false`.** Rejected: an optional defence against scope creep is no defence, and it still fixes the semantic.
- **Mint scoped to the 10 section records, absent on the 65 subsections.** A cheaper probe that would generate the missing authoring evidence at the granularity where scope creep actually occurs. Rejected for this cycle on the same immutability ground — the probe can be run in prose without minting anything — but retained as the leading candidate at the revisit.
- **Decline permanently.** Rejected: the charter's reasoning is sound and untested, not refuted, and permanent decline would foreclose it precisely when reversal becomes expensive.
- **Defer with a trigger on #285 / #272**, as originally proposed on #329. Rejected: publication reachability and instance-layer self-hosting have no bearing on whether the purpose concept has converged, and neither issue's completion would answer the question.

**Accepted Costs**: The charter's stated defence against scope creep remains unenforced for the duration of formation, resting on authoring discipline rather than on the contract. If the specification grows sections that cannot state a one-sentence purpose, nothing in the model will surface that. The project accepts this in exchange for not fixing a semantic it has not learned, and bounds it with a hard revisit before the temporal default reverses to Continuity — after which the same addition requires a version boundary, migration and compatibility analysis, recovery evidence, and ratification.

**Evidence**:
- https://github.com/the-greenman/srs/issues/329
- srs/source-documents/spec/srs-purpose-and-scope.md
- srs/records/rfc-decisions/foundational-values-and-phase.json
- docs/research/epic-256-decision-map/values-statement.md

**Review Trigger**: Revisit before the first full public release, which is the precommitted point at which the temporal default reverses from evidence-led Evolution to Continuity and this addition stops being nearly free. The revisit is gated on a prior convergence step: resolve the overlap between `com.semanticops.srs/summary`, `com.semanticops.spec/summary`, `com.semanticops.core/statement`, and `com.semanticops.srs/purpose` — in particular the duplicated `summary` pair — so that a minted `section-purpose` has a defined boundary against its neighbours. If that convergence has not happened by the release boundary, the decision to mint must be taken or refused explicitly at that point rather than lapsing.


**Title**: Rename DocumentView to Composition

**Status**: Accepted

**Decision Date**: 2026-08-19

**Decision Rationale**: The corpus itself could not use the old name unambiguously: RFC-015's renderedPresentations.viewId points at a DocumentView, and two entities shared the word "view" across ext:views-l1/ext:views-l2. Composition names exactly what the entity does. The owner had arrived at this name previously and the decision was lost unrecorded — this record exists so it cannot be lost again.

**Decision**: The document-composition entity is named Composition; the name DocumentView retires. The rendering-chain vocabulary is Composition → Presentation → Projection: a Composition defines how records compose into a document; a Presentation is a repository's declared commitment to render a Composition in a format (manifest.renderedPresentations); a Projection is the produced artifact. "Export" retires as vocabulary with the VIEW_EXPORTS mechanism.

**Scope**: Rendering-chain vocabulary and the document-composition entity name

**Governing Values**:
- shared-coherence
- evolution

**Project Phase**: formation

**Alternatives Considered**:
- Keep DocumentView: rejected — the View/DocumentView collision is unresolvable in prose and already confused RFC-015's own key naming.
- Arrangement, Edition, Outline, Assembly: rejected — weaker semantic fit; none name the composing act.
- Rename in vocabulary only, keep the entity name in schemas: rejected — a permanent prose/model split is the drift class this project retires.

**Accepted Costs**: A breaking rename across the ecosystem (~83 srs-rust files, the schema file, the package-manifest documentViews[] key, CLI commands, payload goldens, MCP resource paths), executed only at srs#272's regeneration where the schemas are rewritten anyway (Evolution phase). RFC-034 (srs#267, unaccepted) must rephrase "structural container composition" to container structure/nesting so the noun stays unambiguous. srs#411 lands first with the old key; the viewId→compositionId key rename travels with the entity rename at #272.

**Evidence**:
- https://github.com/the-greenman/srs/pull/389#issuecomment-5339733683
- https://github.com/the-greenman/srs/issues/272#issuecomment-5339733831

**Review Trigger**: Review if srs#272's regeneration cannot execute the rename atomically with the schema rewrite, or if RFC-034's rephrasing is refused.


**Title**: Carry meaning you do not recognise

**Status**: Accepted

**Decision Date**: 2026-08-20

**Decision Rationale**: The governed spec exists so that meaning can be carried: a repository built in one system — and even more importantly, the packages created somewhere — must be shareable. The key motivator is the sharing of practice: fields, types, blueprints and protocols must be portable so that the process of creating meaning is shared, even more than the content itself. Interoperability cannot be sacrificed; extensibility is bounded by it. Silent tolerance (the engine's prior behaviour: a flattened catch-all with no diagnostics) and silent loss are both defects of the same kind — the fix to Postel's law is not less tolerance but mandatory naming of what was tolerated.

**Decision**: Unknown content in instance-layer data is governed by a three-verb contract with graded diagnostics. DETECT: unknown elements are always identified — content in `meta` gets at most a quiet mention (it is the sanctioned extension carrier; not recognising its contents is expected, not a defect); unknown fields elsewhere draw a louder warning. LOAD: unknown instance-layer content never fails a load — it must not break the reader, and the reader should not break it. WRITE: a conformant writer preserves what it does not understand (the ideal), or refuses loudly when preservation is genuinely impossible; silently discarding unknown content is the one forbidden behaviour. Emitted JSON Schemas express the PRODUCTION contract — closed except `meta` — while round-tripped out-of-contract keys are carried despite being schema-invalid: the validation complaint IS the louder diagnostic. The definition layer is unchanged by this decision: definitions remain reject-unknown (they are the trust boundary), and extension remains inheritance-only.

**Scope**: Instance-layer unknown-content handling: reader, writer, and emitted-schema conformance

**Governing Values**:
- shared-coherence
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**:
- Strictly closed everywhere (emit `additionalProperties: false` universally, reject on load): rejected — overturns the ruled instance-layer tolerance, breaks carriage of foreign extension content, and sacrifices the extensibility the meta bag exists to sanction.
- Open everywhere (sanction arbitrary top-level unknowns, full writer passthrough): rejected — the record's shape stops being knowable and the write contract stops being schema-checkable; reopens one layer down the silent-drift surface the definition-layer ruling closed.
- Refuse-only on write (no preservation obligation): rejected as the default — loud refusal remains the sanctioned fallback, but preservation is the ideal; a standard whose writers routinely refuse foreign content does not carry meaning.

**Accepted Costs**: Writers carry preservation machinery (verbatim `meta` passthrough at minimum; out-of-contract carriage where feasible) or accept refusing work. Out-of-contract keys hold a dual status — loadable and carried, yet schema-invalid — which the spec must document explicitly so the complaint is understood as graded diagnosis, not contradiction. srs-rust#847 (record update patch/preserve mode) graduates from enhancement to conformance support. The emitter must know it is emitting an instance-facing schema (closed-except-meta) versus a definition schema (fully closed).

**Evidence**:
- https://github.com/the-greenman/srs/issues/237#issuecomment-5237687810
- https://github.com/the-greenman/srs/issues/273#issuecomment-5367009305

**Review Trigger**: Review if practice-package portability testing shows the preserve-ideal is unimplementable for a real class of writers, or if graded diagnostics prove too quiet to prevent silent semantic drift in shared packages.


**Title**: Defaults arrive later, as one mechanism

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: The owner's rule was conditional: keep and define now only if a consistent rule is simple now. It is not. The layered chain spans three levels including Protocol, which has no defaults surface and whose schema is weeks old; the design requires application-timing semantics (writer-materialized versus reader-resolved — which decides whether a record's meaning depends on its definition context), the required-interaction (JSON Schema's precedent: a default does not satisfy required), inheritance interaction for assignment-level overrides, and an effective-default resolution mirroring effective-Type resolution. With zero live corpus uses to falsify against, designing this today is speculative elegance — the exact posture evidence-led Evolution forbids. Removal is cheap now; a half-specified fragment kept alive at one level is how two-ways-of-doing-the-job gets seeded.

**Decision**: Defaults are an essential FUTURE capability, and both current defaultValue sites are removed now. `Field.defaultValue` (already ruled removed, #234 2026-08-08) and `FieldAssignment.defaultValue` are removed together in the #273 train — the latter EXPLICITLY SUPERSEDING #274's ledger row "Generate defaultValue". When defaults arrive they arrive once, as a single layered-override capability — a higher level overrides a lower: a Protocol may override a Type, which may override a Field — designed whole in its own RFC as a versioned metamodel capability. There must never be two ways of doing the job; no fragment of the old mechanism survives to seed a second way.

**Scope**: Definition-layer defaults: removal now, the shape of their future return, and the supersession of #274's FieldAssignment.defaultValue ledger row

**Governing Values**:
- evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**:
- Define the consistent rule now: rejected by the owner's own conditional — the rule is not simple (three-layer resolution including a defaults-less Protocol layer; timing, required, inheritance, and sovereignty semantics; no corpus evidence to design against).
- Keep `FieldAssignment.defaultValue` per #274's ledger while removing the Field-level site: rejected — a half-specified single-site fragment contradicts the one-mechanism rule and pre-empts the future design's own choice of carrier.
- Remove without recording intent: rejected — the intent (defaults essential, layered override, one mechanism) is the part that must not be lost; this record and the roadmap entry carry it.

**Accepted Costs**: The one live (decorative) authored value in `srs/package/fields/status.json` is deleted. #274's ratified ledger row is superseded and the ledger no longer matches — this record is the supersession trail. The future RFC inherits named obligations: effective-default resolution across Protocol → Type → Field, application timing, the default-does-not-satisfy-required precedent, inheritance interaction, and the writer-materialized-versus-reader-resolved sovereignty question. The roadmap carries the capability so removal cannot read as abandonment.

**Evidence**:
- https://github.com/the-greenman/srs/issues/234#issuecomment-5225578699
- https://github.com/the-greenman/srs/issues/274#issuecomment-5145639920
- https://github.com/the-greenman/srs/issues/273#issuecomment-5367009305

**Review Trigger**: The RFC starts when any real consumer needs pre-filled values — a Protocol stage, a Blueprint authoring form, or a Type wanting authoring sugar — not before.


**Title**: One escape bag, one name: meta

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: Owner ruling, verbatim: "meta. Don't have two things!" One concept must not carry two names — the same one-way-per-goal principle that collapsed E4/semanticObjectType and rejected parallel default mechanisms, applied to naming. The original option pricing ("breaking is free exactly once" inside the #242/#297 train) expired when that train landed; the owner accepts the standalone breaking cost under the Evolution phase rather than carrying a permanent two-name split whose distinction every future reader must relearn.

**Decision**: The per-layer escape bag has one name everywhere: `meta`. The substrate layer's `properties` bag (VocabularyEntry, Term, RelationTypeDefinition) renames to `meta`, matching the instance layer's existing convention. The per-layer POLICIES remain distinct as ruled (#237's three-layer table: definitions have no bag; substrate reject-unknown with a `meta` escape; instances tolerate with `meta`) — the name is unified, the semantics stay layered. Executed as its own small breaking unit, not a #273 rider: substrate schemas + engine structs + substrate data migration + mirror choreography together.

**Scope**: Escape-bag naming across the substrate and instance layers

**Governing Values**:
- shared-coherence
- evolution

**Project Phase**: formation

**Alternatives Considered**:
- Keep both names with a stated normative distinction (substrate `properties` = definitional extension surface; instance `meta` = tolerated annotation): rejected by the ruling — the layered policies already carry the distinction; a second NAME adds nothing the policy table does not, and costs a permanent explanation.
- Fold the rename into the #273 train: rejected — #273 is definition-layer; the substrate rename is its own bounded breaking change with its own migration.

**Accepted Costs**: A standalone breaking substrate change post-train: `vocabulary.json`-family schemas, the Rust engine's substrate structs, any substrate data carrying `properties` keys (a deterministic key-rename migration), and the full schema-mirror one-landing choreography. Emitted-schema and validator surfaces that special-case the bag name touch once. The decision record "Carry meaning you do not recognise" (2e0cd70a) reads naturally after this: `meta` is THE sanctioned carrier at every layer that has one.

**Evidence**:
- https://github.com/the-greenman/srs/issues/237#issuecomment-5225580634
- https://github.com/the-greenman/srs/issues/273#issuecomment-5367009305

**Review Trigger**: Review only if the substrate data migration surfaces a live consumer reading the `properties` key by name outside the first-party corpus.


**Title**: The Pattern Grid: the preference layer for spec decisions

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: The 2026-08-21 pattern-consistency audit (srs#435, ~50 findings) showed one-way-per-goal stated consistently but executed ~70% deep, with drift following one repeated shape: a rule stated once, remaining sites silent or contradictory. Case-at-a-time ruling produces exactly this; the owner's rulings require principles first, built as a structured framework of axes and agreed tradeoffs, applied consistently. The grid is that framework, built by the Synthetic Logic method (orthogonal lenses, jointly exhaustive and mutually exclusive, completeness by gap-hunting). Its fitness is evidenced, not asserted: the three foundational tensions already ratified in subsection 01-5 map onto axes 1-7, 2-8, 3-9 in listed order; the three axes without a prior tension are exactly where the principle-coverage census found the holes; the audit's three messiest concern clusters (ordering, membership, status) are exactly the concerns that straddle two cells; the column coherence check passed for all four elements; and the usage attestation's heat pattern (corpus lives in Earth and Air; Water and relational Fire dormant) locates the mission's remaining work. Two independent instruments - the prior foundational values and the grid census - agree on where the gaps are, which is the strongest available evidence that the lens set fits the domain.

**Decision**: The SRS standard adopts the Pattern Grid as its decision framework: a 3x4 matrix of four elements (Fire: action/change; Earth: structure/data; Air: information/process/standards; Water: relation/connection/attribution/trust) crossed with three levels (Individual, Relational, Systemic), yielding twelve zodiac-anchored cells whose row-by-row reading reproduces the zodiac in order, with modality constant on the diagonals (Cardinal = where authority is anchored, Fixed = the stability core, Mutable = where change is legal) and opposites forming six axes.

Ratified with the grid, as one system:

SIX AXIS PREFERENCES (default pole + boundary clause): 1-7 Semantic Integrity over Practical Expression; 2-8 Evolution over Continuity, phase-bound, precommitted to flip to Continuity at the first full public release; 3-9 Shared Coherence over Local Autonomy (all three restating subsection 01-5); 4-10 Office over Testimony (in the mythic register, Athena over Aphrodite) - the procedural record over the personal vouch; testimony fills gaps, never contradicts authority, and can be promoted into office by verification; 5-11 Reliability over Renewal - standing contracts hold; renewal only as explicit supersession at a declared boundary; 6-12 Portability over Possession - the travelling form is the test; a capability that exists only in place is captivity; the exception delegates to axis 3-9's explicit-local boundary.

FOUR COLUMN PRINCIPLES, each maturing Individual to Relational to Systemic: Fire, change preserves what it replaces; Earth, structure is declared, never inferred (identity conflicts are fatal and never resolved by precedence); Air, meaning is stated once and validated against its statement (informational conflicts resolve by declared authority - the hint loses, visibly); Water, connection is explicit and carried, never implied or dropped.

TWELVE CELL PREFERENCES (this over that): Versioning, increment over edit; Identity, identifier over label; Description, one name over many; Attribution, stated over assumed; Succession, successor over overwrite; Containment, declaration over location; Reference, declared strength over convenient reach; Assertion, statement over side-effect; Governance, migration over drift; Repository, catalog over circumstance; Conformance, one way over many; Portability, preserve over recognize.

STANDING RULE: every new RFC and decision names its cell. A proposal that contradicts its cell's preference is flagged at review; a proposal that lands in no cell is a finding against the grid itself, to be resolved by refining the grid, not by ignoring the proposal.

**Scope**: Governs how decisions about the SRS standard are made and reviewed: the charter rulings, the pattern-audit dispositions, the removal shortlist, and all future RFCs and decision records, which name their cell from this ruling forward. The grid is an instrument of the standard's governance, not a normative data-model construct; nothing in this decision changes any schema or record format. Cell names and wording are refinable by future ruling (the zodiac anchors and the axis structure are the stable identity); refinements are recorded as successor decisions, not silent edits.

**Governing Values**:
- shared-coherence
- semantic-integrity
- evolution
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: (1) Continue ruling case-at-a-time with the four foundational values as a checklist - rejected: this is the regime under which the audited drift accumulated; values without located tensions and preferences do not compose into consistent rulings. (2) A flat principle list per audit concern (identity, reference, ordering, ...) - rejected: the ten concern families are not orthogonal (three straddle two cells), so a flat list re-creates the unowned-seam problem the audit exposed; the grid locates each concern and names which cell owns a straddle. (3) A different lens set (the T3 cube, a 2x2, per-entity axes) - not pursued: the 3x4 element-by-level matrix is the owner's selected practice instrument, and its in-order zodiac reproduction plus the independent convergence with 01-5 and the census gave positive evidence of fit that alternatives were not tested against.

**Accepted Costs**: The grid adds a naming layer (cells, axes, mythic register) that new contributors must learn before charter-level work; the zodiac anchoring reads as esoteric to some audiences and is deliberately retained as internal governance vocabulary rather than normative spec text. Preferences stated at this altitude will occasionally under-determine a concrete choice (the lifecycle state-mutation coupling is a known instance) - such cases are resolved by explicit ruling, and the ruling is recorded against its cell. Committing to Portability over Possession and Office over Testimony prices future convenience features (place-bound capabilities, credibility-based shortcuts) as exceptions needing justification.

**Evidence**:
- srs#435 (audit, census, column check, preference layer - the tracking issue and comment thread)
- subsection 01-5 Foundational values and development phase (the prior tensions, mapped in order)
- 2026-08-21 usage attestation over muSrs, the spec repository, and derivative trees
- Synthetic Logic Practice Guide (method source)
- rfc-decision-2e0cd70a (carry meaning you do not recognise)
- rfc-decision-0225099b (defaults arrive later, as one mechanism)
- rfc-decision-6fc7e142 (one escape bag, one name: meta)
- RFC-038 [R12] and Invariant 28 (the Earth/Air conflict-rule distinction)

**Review Trigger**: Refine when a proposal lands in no cell, when a cell's preference is overridden twice for the same reason (the boundary clause is wrong), or at the Continuity flip (first full public release), when axis 2-8's default pole reverses and the layer should be re-read whole against the new phase.


**Title**: One state mechanism: workflow status is a Lifecycle

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: The pattern audit found six parallel status mechanisms with four vocabularies and no two enums equal (findings C12, C13, B14): the fully-specified state machine had zero users in the spec repository while a bare enum carried the spec's primary workflow, and nothing enforced draft-to-proposed-to-accepted or prevented withdrawn-to-implemented. The attestation then showed production muSrs DOES use ext:lifecycle load-bearingly (a five-state governance lifecycle with an excludeLifecycleStates query), turning the question from removal to unification. Conformance's preference (one way over many) picks unification; the owner ruled: make status right - it should be defined as a real lifecycle. Dogfooding also closes the credibility gap of a standard that avoids its own machinery.

**Decision**: Cell: Conformance (one way over many), with Versioning owning the state value. Anything in the standard's own corpus or its packages that models workflow state - named stages a record moves through - is a Lifecycle (ext:lifecycle): a defined state set with transitions, bound to the Type via lifecycleRef, with the record's position carried in lifecycleState. Bare status enum Fields for workflow state are retired as a parallel mechanism. First migration: the spec's own rfc_status field (49 records, seven values, no transitions) becomes a real spec-rfc-process Lifecycle - the standard dogfoods its own state machinery, and RFC supersession gains RFC-022 requiresRelation coupling (rfc_status superseded requires the supersedes assertion it today carries only in prose).

The line this draws: Lifecycle = workflow state on records (Fire, individual: where the record is in its process). Substrate entry status (active/deprecated/tombstone/retired) is NOT workflow state - it is the retirement mechanism of the substrate layer under axis 5-11 (Reliability over Renewal) and stays as-is. Enum value domains remain legal for genuinely stateless labels; the test is transitions: if some value changes are meaningful and others are wrong, it is a Lifecycle.

**Scope**: Governs the spec repository's rfc-status field and all future package authoring guidance: workflow state is modelled as Lifecycle, not enum. Does not change the substrate retirement status vocabulary (axis 5-11 territory), does not resurrect Relation.status (removed with relation provenance machinery), and does not forbid stateless enum value domains. Execution is a post-train unit: define the spec-rfc-process Lifecycle, bind it on the rfc type, migrate the 49 records, retire the rfc_status Field via deletion (the definition-layer retirement rule).

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Sanctioning two tiers (bare enum for light cases, Lifecycle when transitions matter, boundary stated once) was the honest alternative - cheaper, matching current practice. Rejected by the owner in favor of one mechanism: the two-tier boundary would itself become a drift seam, and the spec's own workflow is exactly the case where transition enforcement has value (the audit found nothing prevents impossible status jumps today).

**Accepted Costs**: Migrating 49 rfc records and the rfc type; a Lifecycle definition to maintain; authoring friction for trivial cases that would have been a three-value enum (they now either justify statelessness or take the machine). The spec-rfc-process package grows a lifecycles entry from today's empty array.

**Evidence**:
- srs#435 findings C12, C13, B14 and the census status-lifecycle axis
- 2026-08-21 attestation: muSrs governance_lifecycle in production use; spec repo zero lifecycleState, 49 rfc_status records
- rfc-decision-cce3c00e (the Pattern Grid preference layer - Conformance: one way over many)
- RFC-022 (relational lifecycle states / requiresRelation)

**Review Trigger**: Review if the migration surfaces workflow cases the Lifecycle machine genuinely cannot express, or when package-authoring practice shows the stateless-enum test being routinely argued - the boundary clause may need sharpening.


**Title**: Tier 1 was a theory: TypedRecord is removed

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: The 2026-08-21 attestation found zero TypedRecords in every corpus - production muSrs, the spec's own 384-record repository, and both derivative trees - and zero graduatedAt anywhere. The graduation path has had no middle rung in practice across the system's entire life. Axis 2-8's boundary clause requires evolution decisions to be evidence-led and names speculative elegance as insufficient; a tier that exists only in theory is exactly that. The owner ruled: Tier 1 is a theory... at this point there is no evidence. Lets remove it. The dormancy rule applies: the cell keeps the concept's name and its return trigger.

**Decision**: Cell: Identity (Earth, individual), under axis 2-8's evidence clause. The record model goes from three tiers to two: Tier 0 (Note - free text sections, no type binding) and Tier 2 (Record - instantiated Type). Tier 1 (TypedRecord - named fields without a Type binding) and the graduatedAt timestamps are removed from the standard. The gradual-refinement theory the middle tier expressed - meaning matures from free text toward typed structure - survives without it: graduation is Note to Record, linked by derived-from, and partial structure inside a Note remains what it always was, sections. Tier numbering (0 and 2) is retained as-is to keep every existing reference, invariant, and discussion stable; renumbering would be churn without meaning.

**Scope**: Removes: the TypedRecord entity (typed-record.json), the graduatedAt field on Note and TypedRecord, Tier 1 from the discovery Text Projection (re-expressed I-120 covers two tiers), tier-1 handling in implementations, and Tier 1 from the tier taxonomy prose. Keeps: Note (Tier 0) and Record (Tier 2) unchanged; the graduation concept as Note-to-Record via derived-from. Execution is its own breaking unit with a dataModelRevision bump, sequenced after the #273 train; roadmap entry per the dormancy rule with return trigger: evidence of a real consumer producing semi-structured records that fit neither tier - if that evidence arrives, the middle tier returns as an evidence-shaped design, not this one.

**Governing Values**:
- semantic-integrity
- evolution

**Project Phase**: formation

**Alternatives Considered**: (1) Keep Tier 1 as specified - rejected: it is the definition of specified-but-unexercised surface, and the audit showed such surface is where drift accumulates (the tier's ordering, for example, was un-overridable by the view layer, finding B4, and nobody had ever hit it). (2) Keep the tier but mark it experimental - rejected: a third conformance class for a construct with zero users is complexity without evidence. (3) Remove Note instead and make Records the only tier - rejected without debate: Notes are heavily used (26 across corpora) and are the capture surface the mission depends on.

**Accepted Costs**: The theory of gradual semantic refinement loses its explicit intermediate representation; if a future consumer genuinely needs schema-light named fields, the return costs a fresh design informed by that consumer. Removal touches the discovery conformance fixture, schemas, both implementations, and the tier prose - a real breaking unit. The tier numbering gap (0, 2) is a permanent small oddity, accepted deliberately for reference stability.

**Evidence**:
- 2026-08-21 attestation: 0 TypedRecords and 0 graduatedAt in all four corpora (muSrs 32 records, spec repo 384, both derivatives)
- srs#435 finding B4 (Tier 0/1 order un-overridable - a latent defect nobody ever hit)
- rfc-decision-cce3c00e (the Pattern Grid - axis 2-8 boundary clause: evidence-led, speculative elegance insufficient; the dormancy rule)

**Review Trigger**: The roadmap return trigger: a real consumer produces semi-structured records (named fields, no Type) that fit neither Note sections nor a lightweight Type. Until then, the two-tier model stands.


**Title**: State is mutable, semantics are not: the Fire carve-out, and Revisions and Changelog are removed

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: The column coherence check (srs#435, finding F1) surfaced the coupling: lifecycle state transitions are the one Fire mechanism that mutates in place, and the only specified preservation mechanism (Revisions) was simultaneously on the removal shortlist. Ruling the removal first would have silently decided the carve-out; the owner ruled both explicitly: the carve out makes sense - state is mutable, and if revisions and changelog are incompletely specified, remove them and add them back at a later stage. The incompleteness is documented: zero corpus files anywhere (attestation), the RevisionAgent PascalCase wire-format leak (audit C8), provenance.lifecycleTransition documented against a field name RFC-006 renamed (C19), and no implementation exercising the chain. Production evidence agrees with the carve-out: muSrs mutates lifecycle state tracelessly and nothing has been harmed.

**Decision**: Cell: Versioning (Fire, individual), carving the boundary of the column principle change preserves what it replaces. The Fire principle governs SEMANTIC content: a record's meaning changes by version increment or successor-and-link, never in place. STATE is the sanctioned exception: designated state fields - lifecycleState is the canonical case - mutate in place, because a state value is the record's current position in a process, not part of its meaning. The carve-out is exact: a field is state only if it is bound to a defined machine (a Lifecycle) whose transitions make some changes legal and others not; nothing else earns in-place mutation by calling itself state.

With the carve-out ruled, the transition-history machinery loses its structural necessity and its removal follows under axis 2-8's evidence clause: per-field Revision sidecars (revisions.json) and ChangelogCollection (changelog.json) are removed from the standard, with the ext:addressability coupling that depends on revision provenance ([LC-AX2]'s provenance.lifecycleTransition matching) simplified accordingly. Dormancy rule applies: return trigger is a real consumer needing transition history or field-level audit - the muDemocracy Decision Log's governance audit surface is the anticipated first claimant, and when it arrives the history mechanism is designed against its actual requirements.

**Scope**: Amends the Fire column principle's boundary in the Pattern Grid (rfc-decision-cce3c00e): increment over edit governs semantics; machine-bound state mutates in place. Removes revisions.json, changelog.json, ext:changelog prose records, and the revision-dependent clauses of ext:addressability's lifecycle coupling. Does not touch: the Lifecycle machinery itself (strengthened by the status-unification decision of the same date), record createdAt/updatedAt envelope timestamps, or RFC revision-history records in the spec process (those are authored content, not the removed mechanism). Execution rides the removal batch after the #273 train; roadmap entries carry the cell and trigger.

**Governing Values**:
- evolution
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Require transition traces (keep a minimal changelog): honest under a strict reading of the Fire principle, and re-legitimizes the machinery - rejected because no present consumer needs history, the specified mechanism has documented defects, and axis 2-8 prices maintaining defective unused machinery as speculative. When the Decision Log's audit surface arrives, a mechanism designed against real requirements will be better than this one preserved. (2) Remove the machinery without ruling the carve-out - rejected: it silently decides the principle by default, the exact failure mode the coupling flag existed to prevent. (3) Make lifecycleState itself versioned/successor-based - rejected: it would make every state transition a record-identity event, conflating process position with meaning.

**Accepted Costs**: Until the history mechanism returns, state transitions are unwitnessed: a record shows where it is, not how it got there. Auditability of lifecycle progression is deferred to the claimant that needs it. The [LC-AX2] addressability coupling loses its revision-provenance leg. The carve-out adds one boundary definition (machine-bound state) that reviewers must apply.

**Evidence**:
- srs#435 finding F1 (the coupling) and the column coherence check
- 2026-08-21 attestation: zero revisions.json / ChangelogCollection files in all corpora; muSrs mutates lifecycleState tracelessly in production
- srs#435 findings C8 (RevisionAgent PascalCase leak) and C19 (provenance.lifecycleTransition names a pre-RFC-006 field) - the incomplete-specification evidence
- rfc-decision-cce3c00e (the Fire column principle this carves)

**Review Trigger**: The roadmap return trigger: a consumer needs transition history or field-level audit - anticipated first claimant is the muDemocracy Decision Log governance audit surface. Also review if a second field class beyond lifecycleState claims the state carve-out; the machine-bound test must hold or the boundary is wrong.


**Title**: Every reference names its strength: the Reference taxonomy

**Status**: Accepted

**Decision Date**: 2026-08-21

**Decision Rationale**: The audit found reference the least uniform axis (~8 shapes; findings A2, A5-A9, A11, C5). All three open choices were determined by the ratified preference layer: object-everywhere rejected by axis 2-8's evidence clause (breaking with no evidence-led need); the string form demoted by axis 1-7 (stored form serves integrity, the string is expression); aliases dropped by Description's one-name-over-many. The folded-in items (packageDependencies rename for the manifest-side dependencyRefs, lifecycleRef and Protocol TypeRef as LINEAGE, definitionType enum derived from the package-manifest's ten kinds, locator mode unification) follow from one-form-per-strength.

**Decision**: Cell: Reference (Air, relational) - declared strength over convenient reach; the axis 1-7 preference (Semantic Integrity over Practical Expression) made mechanism. Four reference strengths, one form each:

PINNED - this thing, this version; semantics frozen. Form: the domain-named {id, version} pair, both required. Appears as an object when the reference is a value (arrays, slots - the ExactTypeRef shape, collapsed to one shared definition) and as flat sibling properties when spread at an entity root (Record.typeId + typeVersion, the extends* pairs). One rule, two positions; the pair, not the wrapper, is the canonical thing. Used by: record-to-type binding, Blueprint.rootTypes, rootTypeRefs, inheritance extends, bundle dependencyRefs.

LINEAGE - this thing, whatever version the context installs. Form: bare UUID (format: uuid); the effective package set resolves. Used by: fieldId in assignments/views/themes, renderViewId, typeDispatch values, lifecycleRef, discovery and theme typeId, vocabularyRef (migrated), Protocol TypeRef (typeVersion dropped - version-optional hybrids are forbidden).

KEYED - whatever matches this name in an explicitly-scoped set. Form: string key with the scope stated by the construct: namespace/name resolves against the effective package set (typeFilter, typeDispatch keys); bare keys resolve against an installed substrate container (relationType, lifecycle state keys, term keys). Alias resolution is dropped: KEYED is key-only (one name over many); renaming a substrate entry is a supersession act through the status vocabulary. Package dependencies are the one sanctioned constraint form: KEYED with a semver range, existing only at the package layer.

LOCATOR - where to fetch bytes, never what they mean. Form: one mode-discriminated shape {mode: local|remote|bundled, path|url|id}, shared by packageRef and ThemeReference (packageRef's 'external' becomes 'remote'). After fetch, identity is verified from the fetched content's own ids; a locator never overrides semantics.

Cross-rules: hints never resolve (Invariant 28 generalized - a denormalized companion loses to its ref, visibly); substrate entries are KEYED references and their UUIDs serve lineage and package management, not reference; the canonical string form namespace/name@version is demoted to the DISPLAY serialization of a pinned reference (CLI output, docs, diagnostics) and never a stored form; strength is declared where the reference is defined - in the metamodel, the strengths become the modes of the ref-datatype Field; no fifth strength without a charter amendment.

The axis 2-8 corollary, stated once: instances PIN; presentation and dispatch follow LINEAGE or KEYED; nothing else absorbs a version bump.

**Scope**: Governs every reference in the standard. Execution: schema and IDL edits ride the #273 train (they touch the same files); the ExactTypeRef $ref collapse and small annotations ride the schema-mechanical unit; vocabularyRef and packageRef.external migrations are in-train data moves. Dispositioned findings: A2, A5, A6, A7, A8, A9, A11, C5.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Object-form-everywhere (rejected: breaking without evidence); keeping ns/name@version as a stored form (rejected: the fifth shape the taxonomy exists to eliminate); implementing aliases (rejected: a second resolution path needing its own justification; returns via the roadmap only with practice-sharing evidence).

**Accepted Costs**: The one-rule-two-positions PINNED form is a stated asymmetry reviewers must know; version-independent dispatch remains a deliberate Practical Expression concession bounded by axis 1-7's clause; dropping aliases prices substrate renames as supersession acts.

**Evidence**:
- srs#435 audit findings A2, A5, A6, A7, A8, A9, A11, C5 and the reference-taxonomy draft + decisions-vs-layer review on the thread
- rfc-decision-cce3c00e (the preference layer that determined the choices)
- RFC-008 (version-independent dispatch rationale), RFC-009 (UUID-anchored chain), Invariant 28

**Review Trigger**: A construct that genuinely needs a fifth strength, or the display-form demotion proving insufficient for a real interchange case.


**Title**: Retirement has one way per layer

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: The audit found nine-plus replacement mechanisms across five layers (supersession inventory) with the same words meaning different things in different enums. The preference layer determined the shape: Reliability over Renewal demands standing contracts hold and renewal be explicit; the three-layer split follows from how each layer is referenced (pinned / keyed / linked). The owner's dispositions had already ruled the parts (deprecation-by-deletion for Fields, substrate status vocabulary, RFC-022 supersession); this record states them once as one system.

**Decision**: Axis 5-11 (Reliability over Renewal) applied: each layer has exactly one retirement mechanism, and renewal never silently breaks a standing contract.

DEFINITIONS (Field, Type, View, Composition, Theme, Blueprint, Protocol, Package definitions) retire by DELETION, with version history as the trail - there is no deprecation state at the definition layer (the audit's carve-out C10, now stated). A definition that must signal replacement does so by a successor version; consumers pin, so deletion cannot break a pinned reference retroactively.

SUBSTRATE ENTRIES (Terms, LifecycleStates, RelationTypeDefinitions) retire by STATUS - the existing four-stage vocabulary (active, deprecated, tombstone, retired) - because instance data addresses them by string key and cannot be version-pinned; the key must keep resolving while carrying its retirement.

INSTANCES (Records) retire by SUPERSESSION - successor-and-link (supersedes/refines), per the Fire column principle; history stays addressable.

Cross-layer rules: every retirement exception (allowlist entry, grandfather clause, compatibility label) carries its expiry condition and dies when the condition is met - a justification whose cited ground has changed is expired even if nobody noticed (the self-expiring-exception rule, now charter-level after finding C5's silent expiry). JSON Schema's deprecated:true annotation accompanies every documented deprecation (machine-readable, finding C16). The word 'deprecated' is reserved for the substrate status; definitions are never 'deprecated', they are removed.

**Scope**: Governs all future retirements and the removal executions now queued. Dispositioned findings: C10 (stated as rule), C15 direction (extension retirement becomes a status-bearing declaration when extensions gain structure - until then prose retirement is a known gap, not a sanctioned mechanism), C16, C20 (the word 'tombstone' stays substrate-only; the source-document index concept is renamed in its own cleanup), the C17 vocabulary split (evidence/evidences) rides the #273 train.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: A single cross-layer deprecation status (rejected: definitions are pinned, so status on them is dead weight - deletion with version history is strictly cleaner); no expiry rule for exceptions (rejected: finding C5 showed an allowlist justification silently expiring when its cited schema condition changed).

**Accepted Costs**: Definition deletion is abrupt for consumers who ignored pinning discipline - accepted, since unpinned consumption of definitions is already outside the contract. The expiry rule adds review overhead to every exception.

**Evidence**:
- srs#435 supersession inventory and findings C5, C10, C15, C16, C17, C20
- rfc-decision-cce3c00e (axis 5-11: Reliability over Renewal)
- RFC-022 (supersession coupling), the substrate status vocabulary (RFC-006 V5/V6)

**Review Trigger**: A retirement case that genuinely fits none of the three layer mechanisms, or extension structure landing (which converts C15's prose gap into a status field).


**Title**: A rename is a migration

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: The audit's naming findings (C8's five spellings, C20's double meaning, A13/C19's stale renamed references) all trace to renames executed partially - the name changed where convenient and lingered elsewhere. Shared Coherence wins by default on axis 3-9, so a name's meaning is system-wide property; changing it locally-only produces exactly the incompatible-interpretation state the axis's boundary clause forbids. The migration framing already governs carrier changes; this extends it to names as such.

**Decision**: Axis 3-9 (Shared Coherence over Local Autonomy) with Description's preference (one name over many): a name in the standard - a property key, a substrate key, an entity name, a spec term - is a contract, and changing one is a MIGRATION, never an edit. A rename ships as: the ruled decision naming old and new; a deterministic data/schema migration where stored forms carry the name; a generation stamp where the carrier changes (dataModelRevision); and the one-name end state - the old name does not linger as an accepted alias (KEYED is key-only per the reference taxonomy; substrate renames go through supersession status per the retirement ruling). Already-executed instances of this pattern are its precedent, not exceptions: valueType to fieldType (RFC-032), properties to meta (#433), Evolution to Governance (grid cell), DocumentView to Composition (#272). A rename that cannot afford its migration is not ready to happen.

**Scope**: Governs every future rename in spec text, schemas, substrate keys, and grid vocabulary. The pending renames it disciplines: properties→meta (srs#433, already scoped this way), Composition (#272), packageRef external→remote and the dependencyRefs→packageDependencies rename (reference-taxonomy execution), the evidence/evidences vocabulary reconciliation (#273 train). Stale-reference cleanups from past renames (A13, C19) ride the truth-sync unit.

**Governing Values**:
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Alias-based grace periods for renames (rejected - two live names is the C8/C20 state this rule exists to prevent; grace lives in the migration tooling, not the name space); treating prose-only renames as exempt (rejected - A13 showed normative records lagging a ruled rename for months).

**Accepted Costs**: Renames become heavier: even a better name waits until its migration is affordable. Accepted deliberately - the phase-bound Evolution default makes them cheap NOW, and the Continuity flip will make this rule the main guard later.

**Evidence**:
- srs#435 findings C8, C20, A13, C19
- rfc-decision-cce3c00e (axis 3-9, Description's preference)
- rfc-decision-6fc7e142 (properties→meta - the pattern's cleanest instance)
- RFC-032 (valueType→fieldType, the carrier-migration precedent)

**Review Trigger**: At the Continuity flip, when rename costs rise: confirm the rule's migration bar matches the post-flip breaking-change bar.


**Title**: What a container can hold, a bundle can carry

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: The mission is semantic sovereignty THROUGH portable data, and the practice-sharing articulation (rfc-decision-2e0cd70a) ranks the sharing of fields, types, blueprints and protocols above the content itself. The attestation showed the Water column dormant while srs#390 sat as a known gap: both governance-shaped packages would be unexportable the day they used what containers can hold. Portability over Possession makes the travelling form the test, not an afterthought.

**Decision**: Axis 6-12 (Portability over Possession) applied as the travel mandate: every construct the standard lets a repository hold MUST be expressible in the standard's travelling forms - the package bundle for definitions, the archive/slice forms for content. A capability that exists only in place is captivity, the purpose statement's named failure mode. Concretely and immediately: the package-bundle format's inability to carry Themes, Blueprints, and Protocols (srs#390) is promoted from bug to mandate violation - the bundle grows to carry every one of the package-manifest's ten definition kinds, and the two lists are derived from one source so they cannot diverge again (finding A6's enum derivation). Standing rule for every future construct: the travelling form ships in the same RFC that introduces the held form, or the RFC states the explicit axis 3-9 local-boundary exception that keeps it in place.

**Scope**: Promotes srs#390 to mandated work (bundle carries all ten kinds; execution scheduled with the #272/#273 window where bundle schemas are already open). Binds all future RFCs introducing holdable constructs. Does not mandate federation machinery (removed separately) - travel here is the artifact forms, not the transport.

**Governing Values**:
- semantic-integrity
- shared-coherence
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Treating #390 as an ordinary capability gap to schedule on demand (rejected: the mission's own failure mode deserves a standing rule, not a ticket); mandating full parity including runtime state (rejected: state and runtime surfaces are not held constructs; the mandate covers what the standard defines as holdable).

**Accepted Costs**: Every future construct pays a travel tax at design time (its bundle/archive expression, or an explicit exception). The bundle format grows and its schema churns with the ten-kinds derivation.

**Evidence**:
- srs#390 (the proving gap)
- srs#435 findings B7, C11, A6
- rfc-decision-cce3c00e (axis 6-12) and rfc-decision-2e0cd70a (practice-sharing mission)
- RFC-026 (slices, the content-side travelling form)

**Review Trigger**: A construct whose travelling form is genuinely impossible rather than unbuilt - that would mean the construct itself violates the axis and needs redesign, not exemption.


**Title**: Attribution is optional, single-shaped, and never authority

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: The census found Attribution the one cell with no governing principle at all, and the polarity with Repository empty - while the column coherence check showed systemic trust (Portability, the mission cell) inherits upward from it. The attestation found the machinery at absolute zero use (0 of 250 relations) in five divergent shapes. Ruling the principle before removing the machinery is the F1 lesson applied: never let a removal silently decide a principle. Office over Testimony is also the anti-mimicry defense in axis form - the tool-enforced record over the plausible-looking assertion.

**Decision**: Axis 4-10 (Office over Testimony - Athena over Aphrodite) and the Attribution cell (stated over assumed), ruled as the cell's foundation principle:

OPTIONAL - attribution is never required for validity. An unattributed statement is unattributed, not invalid and not implicitly attributed to anyone.

SINGLE-SHAPED - when attribution is expressed, there is ONE shape for who/when/why across the standard: one asserter vocabulary (one casing, one set of kinds - replacing the five spellings the audit found), one timestamp convention, one reference-to-source convention (sourceRefs). The concrete shape is designed when the machinery returns (see below); this ruling fixes its constraints in advance.

NEVER AUTHORITY - attribution informs trust and diagnosis; it never overrides the record. The catalog, the manifest, the validated content are office; who-said-so is testimony, which fills gaps and can be PROMOTED into office only by a verification mechanism (a signature, a ratified decision, a verified publisher) - promotion is the sanctioned path by which testimony hardens, and it produces office artifacts, not privileged testimony.

With the principle ruled, the current machinery's removal (the five divergent shapes: Relation provenance fields, FieldMeta.source's divergence, RevisionAgent's casing) is safe: the cell keeps its principle and its dormancy trigger - attribution machinery returns, in the single shape, when a consumer needs it, with travelling packages needing trustable publishers as the anticipated claimant.

**Scope**: Establishes the Attribution cell's principle and the constraints on any future attribution mechanism. Enables the removal of the current provenance machinery (executed under the attested-removals record). Governs the future verification design (testimony-to-office promotion) when practice-sharing demands publisher trust. The single-shape constraint retroactively governs FieldMeta if it survives in any form.

**Governing Values**:
- shared-coherence
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Unifying the five shapes now (rejected: unifying unused machinery is speculative - axis 2-8; the constraint is recorded instead so the return is shaped); making attribution mandatory for AI-asserted writes (deferred, not rejected: a real candidate for the verification design when agent-written content needs marking - noted for the return trigger).

**Accepted Costs**: Until the machinery returns, the standard cannot express who asserted what - accepted, the office layer (validated records, tool-enforced writes) carries trust alone. The promotion path is a constraint on future design, priced now.

**Evidence**:
- srs#435 census (the empty cell and empty polarity) and findings C6, C7, C8
- 2026-08-21 attestation (0/250 relations carry provenance; five divergent shapes)
- rfc-decision-cce3c00e (axis 4-10, Athena over Aphrodite; the column inheritance argument)

**Review Trigger**: The return claimant arrives: travelling packages need trustable publishers, or agent-written content needs marking. The mechanism then designed must satisfy all three clauses.


**Title**: The attested removals: pruning the dormant machinery

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: Ruling 3 of the track's governing rulings: unused systems are removed after muSrs attestation, with roadmap return triggers - a spec that does what it says beats one that half-does things. The attestation (production muSrs as decisive witness, the spec repository, two derivative trees) supplied the evidence per candidate; the preference layer supplied the tests (dormancy, cell preferences, the Succession limit case that KEEPS machinery a preference requires). The 34-prose-records federation finding also confirms the audit's meta-observation: spec weight was anti-correlated with usage - pruning restores the correlation.

**Decision**: Under the dormancy rule (rfc-decision-cce3c00e) and axis 2-8's evidence clause, the constructs the 2026-08-21 usage attestation found exercised nowhere are removed from the standard. Each entry keeps its cell's name and carries its return trigger to the roadmap; a return re-enters through the charter as an evidence-shaped design.

REMOVED:
1. Relation provenance fields (assertedBy, confidence, status, createdBy, validFrom, validUntil) - 0 of 250 relations anywhere. Cell: Attribution; the cell's principle is ruled separately and survives the machinery. Trigger: the attribution mechanism's return claimant.
2. Federation entities (registry, events, cross-repository relation fields) - zero data; 34 prose records and 7 invariants specify it. Cell: Portability. Return: COMMITTED, not evidence-gated - federation is core to SRS (owner, 2026-08-22); this removal is a deliberate reset of a design that predates real practice, not a judgment on the capability. The redesign returns as a planned roadmap phase, grounded in the sharing forms that actually emerged (bundles, slices, git-hosted repositories) and the axis 4-10 verification path; the owner schedules it. The travel mandate covers artifact-form portability meanwhile.
3. Revisions sidecars + ChangelogCollection - ruled in rfc-decision-2a1e1590 (cross-referenced, not re-ruled here).
4. SectionSource variants fixed-instances and relation-query - 0 of 13 real sections. Cell: Conformance (one way over many; container-subset and type-query are the two live ways). Trigger: a composition need neither live variant expresses.
5. View.protection (the view-root enum, none/read-only/fill-in - corrected attribution: it sits on the View, not on FieldView) - zero use, and a hint without a contract: no enforcement semantics are defined anywhere. Cell: Description. Trigger: a real authoring surface needing edit protection, which must design the missing enforcement half. Note: FieldView.required is NOT in this entry - it is attested in production use (muSrs decision-log view) and is dispositioned separately as a form-vs-validity distinction ruling.
6. ext:repeatable-fields - nothing beyond repeatable:false outside a stale ancestor tree. Cell: Identity. Trigger: a consumer with genuine array-valued assignments (note: RFC-032 cardinality already carries list semantics - the return may be a merge, not a revival).
7. vocabularyRef's string form - absorbed by the reference taxonomy (becomes LINEAGE); listed for completeness.

DISPOSED WITHOUT REMOVAL:
8. sourceRole vs the deprecated relationType alias at 100% usage: MIGRATE the 231 sourceRefs to sourceRole in the #273 train; if the train slips past the next release window, un-deprecate relationType instead - one name either way (rename-is-a-migration applies).
9. The 13 custom RelationTypeDefinitions with zero assertions: user-space corpus cleanup, not spec surface - noted to corpus owners.

EXPLICITLY KEPT, with reasons of record:
- supersedes / refines / derived-from / evidences relation types: Succession's preference (successor over overwrite) REQUIRES its mechanism - a cell preference's machinery is not removable while the preference stands. The evidences/evidence spelling reconciliation rides the #273 train.
- ext:lifecycle and type-inheritance: attested in production use in muSrs.
- Protocols: the definition model is kept (well-designed, near-term consumers in the Workflow Editor and the protocol-runs-first Decision Log direction); the genuinely thin RUN semantics are the dormant half, designed at consumer time. 
- Instance meta and substrate properties (renaming to meta): policy affordances, not usage-gated features.
- ext:discovery: conformance contract, not corpus machinery.

**Scope**: Authorizes the removal execution units (relation provenance, federation, small surfaces) and the sourceRole in-train migration. Each removal PR cites this record; each roadmap entry carries cell + trigger and lands when the roadmap (PR #389) merges. Implementation follow-ups in srs-rust are filed as each spec unit lands.

**Governing Values**:
- evolution
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Keeping the machinery marked experimental (rejected: a third conformance class for zero-user constructs); removing the supersedes family for symmetry with its zero usage (rejected: the dormancy rule's limit case - preference-required machinery stays); deleting protocols wholesale (rejected on the owner's cost condition: fixing the well-designed definition model is clearly cheaper than re-planning it).

**Accepted Costs**: The spec loses stated ambitions (federation, field-level provenance) until practice earns them back; the prose removals are large diffs through normative records; returns will not match the removed designs - deliberately, since the removed designs were speculation.

**Evidence**:
- 2026-08-21 usage attestation (per-candidate zero-use evidence; muSrs decisive witness)
- srs#435 removal shortlist, decisions-vs-layer review, and the protocols cost assessment
- rfc-decision-cce3c00e (dormancy rule, cell preferences), rfc-decision-2a1e1590 (revisions/changelog), the attribution and travel decisions of the same batch

**Review Trigger**: Each entry's own return trigger, recorded on the roadmap. Collectively: if two returns arrive within one phase, re-examine whether the attestation's corpus base was too narrow.


**Title**: Layers stay separate: the layer rules

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: The owner's ruling: layers must be kept separate, as a baked decision register. The evidence is the audit's freshest confirmed findings, each a layer violation the grid alone did not name: SectionSource re-implementing the discovery contract inside composition (rule 2), FieldView.required carrying validity in presentation (rule 3), View.exportConfig holding projection config in the presentation layer (rule 1), protection as behavior without a contract (rule 6). Each rule generalizes ground already ruled once (I-28, spec independence, capability layering, view-owned presentation, the three-layer policy) - the register states the stacking discipline in one place instead of leaving it distributed as precedent.

**Decision**: A companion register to the Pattern Grid (rfc-decision-cce3c00e): where the grid locates concerns by element and level, the layer rules govern STACKING - what sits on what, what may know about what. The stack has three planes, each with named layers:

MEANING (what things are): substrate -> definitions -> instances. Per-layer contracts already ruled: the three-layer unknown-key policy, retirement one-way-per-layer, the reference taxonomy binding the layers (instances PIN definitions; definitions KEY substrate).

EXPRESSION (how meaning is shown): selection -> composition -> presentation -> projection. Selection is the one query shape (the discovery contract); composition arranges selected meaning into document structure; presentation renders it (views, themes); projection is the emitted artifact. Each stage consumes its predecessor's output and adds exactly its own concern.

OPERATION (who does what): core service -> adapters (CLI, WASM, MCP) -> clients. Capability layering, raised from implementation ADR to charter level: semantics live once in the core; adapters translate; clients present.

THE SIX LAYER RULES:
1. ONE HOME - every construct names its plane and layer; a concern expressed in two layers is drift by definition.
2. CONSUME, DON'T CLONE - an upper layer references the lower layer's constructs through the reference taxonomy; it never re-implements a lower-layer mechanism. (The SectionSource root cause: type-query cloning the discovery axes divergently.)
3. EXPRESSION NEVER ALTERS MEANING - nothing in selection, composition, presentation, or projection may change validity, identity, state, or relations. Meaning-plane facts are set only in the meaning plane. (FieldView.required carrying validity; relations-never-change-lifecycle, generalized.)
4. CROSSINGS ARE DECLARED, AND THE LOWER LAYER WINS - where a layer legitimately carries another layer's data (denormalized hints, composition order as a render default), the crossing is named where it occurs and conflicts resolve downward, visibly (Invariant 28 generalized). Identity conflicts remain fatal per the Earth rule - they are not crossings.
5. EVERY LAYER STANDS ALONE BELOW - a layer must be complete and valid with every layer above it absent: the spec without any implementation, records without any view, selection results without any composition. Deleting all expression changes nothing about meaning. (Spec independence, generalized to every boundary.)
6. BEHAVIOR NEEDS A CONTRACT - an affordance enters the standard only with enforcement semantics; until then it is application-private behind axis 3-9's explicit-local boundary. (The protection lesson: a hint without a contract is neither testable nor portable.)

THE REVIEW TEST, three questions asked of every proposal alongside its cell: Which layer owns this? Does it consume or clone downward? Can the layer below it still stand alone?

**Scope**: Governs all future design decisions and reviews alongside the Pattern Grid; the #272 Composition remodel executes rules 1-3 for the expression plane (selection via the one query shape, exportConfig relocation, the required distinction); the operation plane's rule binds spec-adjacent tooling decisions (the capability-layering ADR remains the implementation-side elaboration). Refinable by successor decision per the charter rule.

**Governing Values**:
- shared-coherence
- semantic-integrity
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Folding layer discipline into the grid's cell preferences (rejected: layers are orthogonal to element x level - SectionSource's violation crossed cells but was invisible to cell preferences; stacking needs its own register). Leaving it as accumulated precedent (rejected: that is the rule-stated-once-sites-silent failure shape the audit diagnosed).

**Accepted Costs**: A second register reviewers must apply (the three-question test alongside the cell check); some legitimate conveniences become formal crossings needing declaration; plane/layer vocabulary to learn.

**Evidence**:
- srs#435: the SectionSource, FieldView.required, exportConfig, and protection layer checks (owner-confirmed 2026-08-22)
- rfc-decision-cce3c00e (the grid this register accompanies)
- Invariant 28 (crossing precedent), subsection 01-5 and spec independence (rule 5 precedent), srs-rust capability-layering architecture doc (operation plane), RFC-015/RFC-036 view-owned rulings (rule 3 precedent), the three-layer forward-compat policy (meaning plane)

**Review Trigger**: A construct that genuinely needs a new layer or plane; or the three-question test failing to catch a violation the audit style later finds - the register, like the grid, is refined rather than bypassed.


**Title**: Invariant normativity is RFC acceptance plus projection-root placement

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: srs#410 (D4 of the #285 disposition batch) originally directed narrowing RFC-016 [R1] on the premise that the three RFC-011 invariant records under package/records/ were unratified. That premise was factually wrong: RFC-011 is Accepted (Revision 1) and the three records (invariant_number 011-1/2/3) are ordinary com.semanticops.spec/invariant records with no proposed/lifecycle marker. With the premise gone, Semantic Integrity points the other way: an accepted normative statement that reaches no reader is the census's own defect class, and RFC-016's founding purpose was precisely that invariants added via the RFC pipeline reach the rendered spec. Rule-text-matches-reality also cuts for the literal [R1] here: the rule was correct, the placement (and therefore the projection) is what failed it. Narrowing [R1] would have fixed the spec to match a buggy outcome. A residual gap remained even after relocation: the three records carried rule-set-qualified invariant_number values (011-1/2/3) that render-invariants.mjs's parseSortKey does not derive a sort key for, and no RFC-016/RFC-011/RFC-039/RFC-020 text nor prior rfc-decision defines one. The owner's 2026-08-22 disposition resolved this under the Evolution-phase default (nothing in the spec is fixed pre-ratification) plus rfc-decision-628cf6c4 (a rename is a migration): renumber to the next sequential canonical I-<n> rather than inventing a second sort-key derivation, since a projected invariant has exactly one numbering form.

**Decision**: An invariant is normative when its governing RFC is Accepted AND its record is placed in the projection root (records/invariants/); placement in the root is itself the ratification act, not a consequence of it. A com.semanticops.spec/invariant record anywhere else in the repository is a fail-closed diagnostic (checked by scripts/check-invariant-placement.mjs), not a legitimate exclusion — closing the trap that let the next stray invariant either silently violate literal RFC-016 [R1] again, or force widening the projection to match it. A projected invariant has exactly one numbering form: canonical I-<n>, assigned sequentially at the moment of relocation into the projection root. A rule-set-qualified numbering form (e.g. "011-1") remains legitimate for pre-ratification RFC-authoring records, but does not carry into the projection; it is preserved only as historical text in the relocated record's rationale.

**Scope**: Every com.semanticops.spec/invariant record, present and future, across this repository: where it may live, when it becomes normative, and what numbering form a projected invariant carries. Executed immediately for the three RFC-011 invariants (relocated from srs/package/records/ to srs/records/invariants/, renumbered 011-1/2/3 to I-142/I-143/I-144).

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: (1) Narrow RFC-016 [R1]'s rule text to match render-invariants.mjs's existing projection-root scope, leaving the three RFC-011 invariants unpublished under package/records/ (the original D4 direction) — rejected: built on the false premise that RFC-011 is unaccepted, and would have fixed the spec to match a buggy outcome, the project's most-punished defect class. (2) Widen the RFC-016 projection to scan the whole repository for com.semanticops.spec/invariant records rather than only records/invariants/ — rejected: makes a raw file-drop anywhere in the tree a normative act with no RFC behind it, intolerable under the governed-spec ruling (rfc-decision foundational-values-and-phase). (3) Extend render-invariants.mjs's parseSortKey / RFC-016 [R2] with a second derivation rule for rule-set-qualified invariant_number values (e.g. "011-3" -> 11.003) instead of renumbering — rejected: sanctions a parallel numbering form surviving inside the projection itself, the one-name-over-many violation rfc-decision-628cf6c4 already rules against.

**Accepted Costs**: The relocation is a content-affecting migration, not a pure rule-text fix: the three records' invariant_number values change from 011-1/2/3 to I-142/143/144, and every cross-reference between them (I-142 is referenced inside I-143's normative_statement) had to be updated at the same time. Renumbering is deliberately NOT retroactively applied to any other rule-set-qualified numbering that may exist in unaccepted RFC proposals elsewhere in the tree; each is decided at its own relocation, not by this record.

**Evidence**:
- https://github.com/the-greenman/srs/issues/410
- https://github.com/the-greenman/srs/issues/410#issuecomment-5359064563
- https://github.com/the-greenman/srs/issues/410#issuecomment-5359115825
- https://github.com/the-greenman/srs/issues/410#issuecomment-5359349640
- https://github.com/the-greenman/srs/issues/410#issuecomment-5359455272
- https://github.com/the-greenman/srs/issues/410#issuecomment-5361506852
- https://github.com/the-greenman/srs/issues/410#issuecomment-5380236658
- https://github.com/the-greenman/srs/issues/285#issuecomment-5332260013
- rfcs/rfc-011-documentview-query-extensions.md
- rfcs/rfc-016-invariant-record-projection.md
- rfc-decision-628cf6c4 (a rename is a migration)
- scripts/check-invariant-placement.mjs

**Review Trigger**: A future com.semanticops.spec/invariant record discovered outside records/invariants/ that scripts/check-invariant-placement.mjs flags: resolve by relocating and renumbering per this decision, not by adding a new publication-reachability exclusion for it.


**Title**: Decision modes: rules for the clear, geometry for the complex, a boundary against chaos

**Status**: Accepted

**Decision Date**: 2026-08-23

**Decision Rationale**: The decision-layering precedents research (2026-08-23) recommended Cynefin-style mode classification as a missing mechanism, warning that a charter applying the same rule-based compression in clear, complicated and complex situations is dangerous, and naming premature classification as the first automated-ritualization pathology. The owner ruled the adoption with the design that completes it: simple and complicated decisions can generally be addressed through rules; complex decisions need a stronger judgment mechanism that allows looking ahead and mapping consequences and emergence; the geometry of the matrix is a key mechanism for complexity; chaotic decisions are outside the spec boundary. The ruling is also evidence-led (axis 2-8): the track's own history attests both halves - the ~20 layer-determined signatures were clear/complicated cases correctly resolved by rules, while the #273 decision map, the preference-layer construction, and the fix-vs-redo review were complex cases correctly resolved by geometry. This record formalizes attested practice rather than introducing speculative process.

**Decision**: Cell: Governance. Every charter-checked decision names its mode - clear, complicated, complex, chaotic, or unresolved - and the mode determines which decision machinery applies:

CLEAR and COMPLICATED decisions are addressed through rules: the charter check as specified (cell citation, governing preference, boundary-clause justification for a non-default pole, past-decision search) is sufficient. Complicated decisions may additionally need expert analysis, but the charter's existing adjudication machinery governs them.

COMPLEX decisions require a stronger judgment mechanism, and charter citation alone is INSUFFICIENT - forcing a complex case into a single cell to produce a citation is the premature-classification pathology, forbidden by name. The mechanism for complexity is THE GEOMETRY OF THE MATRIX: the decision is mapped, not cited - located across the cells it genuinely touches (complex concerns straddle), its options plotted for consequences along the axes and polarities, checked for column coherence, and examined for emergence through look-ahead rather than rule application. This is the decision-map method as practiced (the #273 decision-consequence map and the construction of this charter itself are its precedents): options side-by-side, consequences plotted, tensions held visibly, probes and a review date where outcomes are genuinely unknowable in advance, and the owner in the loop. A complex decision resolves into rulings; it is never resolved by guard compliance.

CHAOTIC situations are OUTSIDE THE SPEC BOUNDARY. The standard and its charter do not adjudicate chaos: no charter process applies, stabilizing action is not a spec act, and the spec's writ resumes only when the situation admits mapping again - re-entering as complex or complicated. The boundary is itself a protection: a governance system that claims jurisdiction over chaos will either paralyze the response or corrupt its own record.

UNRESOLVED (mode not yet determinable) and CONTESTED mode assignments default to the more cautious handling: complex over complicated, boundary over adjudication.

**Scope**: Binds the Charter Check (#463): decision_mode becomes a required field with these semantics, and the check's hard rule is that complex-mode cases produce a map and rulings, never a citation-only resolution. The Decision Compass (#461) documents the modes. The decision-map method (locate across cells, plot options along axes and polarities, check column coherence, look ahead for emergence) is the named complex-mode instrument; its richer operations registers (the polarity readings, the hexagram operations layer) remain available to it without being required. Does not change any existing ruling; does not give the charter jurisdiction over chaotic situations - explicitly the opposite.

**Governing Values**:
- semantic-integrity
- local-autonomy
- evolution

**Project Phase**: formation

**Alternatives Considered**: (1) decision_mode as an optional field (the pre-ruling proposal on #463) - rejected by the owner's adoption: the mode determines the machinery, so it cannot be optional. (2) Charter adjudication for complex cases with extra review - rejected: complexity is not complicated-plus-effort; look-ahead and emergence-mapping are a different kind of act, and pretending otherwise is the ritualization pathology. (3) Charter jurisdiction over chaotic response (a 'break-glass process') - rejected: chaos is placed outside the spec boundary deliberately; governing the ungovernable corrupts the record.

**Accepted Costs**: Mode assignment is itself a judgment and can be gamed toward 'clear' to avoid mapping effort - mitigated by the cautious-default rule and by review; complex-mode decisions are slower and owner-involving by design; the spec boundary means some real events leave no charter trace until they re-enter as mappable situations.

**Evidence**:
- The decision-layering precedents research (2026-08-23): the Cynefin case, the automated-ritualization pathology list, and the adoption shortlist item 5
- The track's attested practice: the #273 decision-consequence map (complex, mapped), the ~20 layer-determined signatures (clear/complicated, ruled), the preference-layer construction (complex, mapped)
- rfc-decision-cce3c00e (the grid whose geometry is the complexity instrument; the review-test this ruling extends)
- srs#435 adoption map and #463 (the Charter Check this binds)

**Review Trigger**: Review if mode-gaming toward 'clear' is observed twice (the cautious-default clause may need teeth), or if a chaotic situation's re-entry proves to need more definition than 'admits mapping again'.


**Title**: The grid grows three operations: reach, sequence, balance

**Status**: Accepted

**Decision Date**: 2026-08-23

**Decision Rationale**: The owner adopted the three on 2026-08-23: practical tools that emerged from a week of work - proven not proposed. Each fills a diagnosed gap in the charter's own arc: reach marking formalizes the distinction the census lacked (the Water column's thinness conflated neglect with jurisdiction); sequence propagation names the causal reading the audit performed ad hoc (B6's knock-on into discovery conformance); cyclical balance converts the one-shot census into standing instrumentation - the presence problem solved for the map itself by cycle discipline, complementing agent enforcement. The adoption is evidence-led (axis 2-8): all three ran operationally in the sibling domain before entering the charter, and two (closure, propagation) have attested instances in this track's own history. They are diagnostic-mode operations per the decision-modes ruling (rfc-decision-7caca3a1): they serve the geometry-for-complexity mechanism, not the rules-for-the-clear path.

**Decision**: Cell: Governance. The Pattern Grid (rfc-decision-cce3c00e) gains three standing operations, adopted from their proven use in a sibling application of the same method (a launch-prep risk assessment running the identical 4x3 geometry in an operational public-service domain):

1. REACH MARKING. Every cell carries a reach mark - INSIDE (assessable from the standard, its corpora, and first-party stewardship alone), SHARED (the standard's half is ours; the other half belongs to implementations, adopters, or counterparties - assess our part and NAME the missing half rather than estimate it), or BEYOND (not answerable from inside the spec boundary; carried as a named dependency on the counterparty with an owner, never as an open discovery item that quietly stays open). The rule that makes reach matter: a thin cell has two possible causes needing opposite responses - thin-and-inside is our own discovery gap; thin-and-shared-or-beyond needs a conversation, not more solo work. The evidence-first discipline applies to reach itself: do not score what cannot be seen from here. Reach is PHASE-DEPENDENT and re-marked each cycle: in formation, nearly everything is inside; the first public release migrates cells outward. Initial marking (2026-08-23, formation phase): INSIDE - Versioning, Identity, Description, Succession, Containment, Reference, Assertion, Governance, Repository. SHARED - Attribution (verification requires counterparties), Conformance (third-party implementations attest their own half; today first-party only), Portability (practice-sharing requires partners who do not yet exist - which reframes the Water column's thinness: it is partly reach, not only neglect). BEYOND - none today; expected to appear at the public release.

2. SEQUENCE PROPAGATION. The twelve cells in reading order (the zodiac order the grid reproduces) form a development: a thing is versioned, has identity, describes itself, is attributed, succeeded, contained, referenced, asserted about, governed, stored, conformed, and carried - and the sequence CLOSES: position 12 feeds position 1. What returns from carried practice defines the next version's mandate - adoption feedback drives evolution. This closure is already attested in the track's own history: the muSrs usage attestation (what carried practice actually exercised) reshaped the standard (the removals ruling) - a 12-to-1 event before the operation had a name. Two uses: DIRECTIONALITY - trace a gap forward by asking what it denies the next cell (attested instance: the membership gap B6 in Containment/Repository denied Conformance - the two-condition implementation made discovery under-report); and CLOSURE - secondaries accumulating in late cells without primaries signal that causes are being recorded and consequences are not.

3. CYCLICAL AXIS-BALANCE COUNTS. At each assessment cycle (audit re-run, census refresh, charter review), record the counts per row, per column, per modality diagonal, and per polarity axis - the four readings disagree usefully. Weight imbalances by load-bearing position, and check whether loaded cells are merely quiet before working visibly empty ones. An imbalance that survives re-placement is a coverage gap, not a classification error. Initial snapshot (from the 2026-08-21 census): columns - Earth and Air strong, Fire middling, Water thinnest; diagonals - the FIXED diagonal (the stability core: Identity, Succession, Assertion, Conformance) carries three of the five strong cells, which is the correct shape for a governed spec; the Mutable diagonal (where change is legal) is the thinnest; the emptiest polarity axis was 4-10 (Attribution-Repository), since given its principle. Future cycles diff against this snapshot.

**Scope**: Extends rfc-decision-cce3c00e's instrument; changes no preference, boundary clause, or layer rule. The grid page and the Decision Compass (#461) document the three operations; reach marks and the balance snapshot live with the grid and are re-recorded each assessment cycle; the #273 charter self-hosting design inherits them as data (reach as a cell property, balance counts as cycle records). The sibling document itself remains background - the operations are adopted, its content is not incorporated.

**Governing Values**:
- evolution
- shared-coherence
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Adopting the sibling's full apparatus (per-cell discovery questions, offset-3 squares, evidence packs) - deferred, not rejected: the owner adopted the three that earned it; squares and per-cell question banks remain available to complex-mode maps without a standing rule. Leaving the operations informal - rejected: unrecorded operations are how the audit's half-built-mechanism pattern starts.

**Accepted Costs**: Each assessment cycle now carries bookkeeping (reach re-marks, four count readings); reach marks add a judgment surface that can itself be wrong (mitigated by cycle re-marking); the balance snapshot invites metric-gazing - the counts are prompts for re-placement and conversation, never targets.

**Evidence**:
- The sibling application (launch-prep risk assessment, RMG-001, 2026-08-17..20): reach classification with the mandate-column half-excuse analysis, the 6-7-8 propagation instance, the five-secondaries-before-a-primary closure diagnostic, and the corrected polarity check
- This track's attested instances: the muSrs attestation reshaping the removals (closure), audit finding B6's knock-on into discovery conformance (propagation), the census's Water-column conflation (reach)
- rfc-decision-cce3c00e (the instrument extended), rfc-decision-7caca3a1 (the diagnostic mode these operations serve)

**Review Trigger**: Review after two assessment cycles: if reach marks never changed anything worked, or balance counts were recorded but never read, the operations are ritual and should be cut - the compliance-inversion defense applied to our own additions.


**Title**: The grid learns to read: autoclassification and the stance vocabulary

**Status**: Accepted

**Decision Date**: 2026-08-23

**Decision Rationale**: The owner adopted both on 2026-08-23 after reading the Systemic Data Ethics artifact - the third independent domain application of the geometry (columns Alignment/Control/Explainability/Consequences confirming the invariant tetrad), and the one that pioneered the classification move: the grid used not only to locate one's own concerns but to READ OTHER FRAMEWORKS, at scale, with a trained classifier - in 2021, before language models made the mechanism trivial. Both adoptions are proven-in-sibling like the three operations before them (8f5aca2c), and autoclassification closes a loop the charter opened this week: the balance operation needs placements at scale, the #462 slugs provide the label set, and the classification prompt supplies the scale.

**Decision**: Cell: Governance. Two further operations join the grid (extending rfc-decision-8f5aca2c), adopted from the Systemic Data Ethics sibling - the method's earliest large application, which mapped the external data-ethics field into the same 4x3 geometry:

1. AUTOCLASSIFICATION. Statements of a corpus are classified into grid cells at scale. The label set is the twelve cell slugs (the #462 vocabulary); the rubric is the cells' definitions and preferences as recorded; the modern mechanism is LLM classification (superseding the sibling's 2021 AutoML ancestor, trained on ~732 hand-labelled citations from external ethics frameworks). Three uses, in order of adoption: (a) MECHANIZED BALANCE - the standard's own normative corpus (invariants, rules, RFC statements, decision records) is auto-placed into cells each assessment cycle, making the cyclical balance counts (rfc-decision-8f5aca2c) instrumented rather than hand-censused; (b) COVERAGE MAPS OF EXTERNAL FRAMEWORKS - any peer framework's text yields its shape (which cells it fills, where it is blind) in minutes, mechanizing the precedents research's comparison work; (c) later, the muDemocracy instrument: a community's constitution and policies, fed in, yield an instant coverage and balance diagnosis.

Disciplines that bind autoclassification: placements are DIAGNOSTIC-mode input (rfc-decision-7caca3a1) and provisional - fuzzy edges are expected and carried, not forced; a statement landing in no cell is a finding to surface, never a forced fit (the premature-classification pathology applies to classifiers before it applies to people); and per axis 4-10, AUTO-PLACEMENTS ARE TESTIMONY - they inform and never override the reviewed placement of record, and they are promoted into office only by review. The sibling's own field-level finding stands as proof of yield: the data-ethics literature over-indexes on systemic aspiration (fire) and is thinnest at individual-level explainability - a balance reading of an entire field.

2. THE STANCE VOCABULARY. The sixteen half-hexagram stances are named, giving the operations register a plain-language layer over the esoteric one. Lower trigrams (the internal stance): Initiative 111, Engagement 110, Integrity 101, Purpose 100, Transparency 011, Adaptation 010, Structure 001, Harmony 000. Upper trigrams (the outward expression): Leadership 111, Judgement 110, Articulation 101, Accountability 100, Visioning 011, Reflection 010, Participation 001, Care 000. Binary reads bottom-to-top, yang=1; the polarity assignments are verified identical to this charter's own (the sibling and the SRS mapping agree line for line). Applied to the ratified preference profile: SRS in formation is ENGAGEMENT x ARTICULATION - an engaged, transforming inner stance (agency, transformation, vision) expressing through structured, transparent articulation; at the precommitted Continuity flip the inner stance becomes PURPOSE x ARTICULATION. The names are grid vocabulary, refinable under rename-is-a-migration.

**Scope**: Extends the grid's operations register; changes no preference or layer rule. Execution: a pool unit implements the mechanized census of the normative corpus (classification prompt + first run + counts diffed against the 2026-08-21 hand census), gated on #462's slug vocabulary landing; the grid page and compass (#461) document both operations; the stance vocabulary applies immediately to hexagram readings. External-framework coverage maps and the muDemocracy instrument are uses, not units - they run when wanted. The sibling corpus itself remains background; the operations are adopted, its content is not incorporated.

**Governing Values**:
- evolution
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Adopting autoclassification as authoritative placement (rejected outright: Office over Testimony - a classifier's placement never outranks the reviewed record; the 2021 ancestor was a suggestion engine and so is this). Inventing fresh stance names rather than adopting the sibling's (deferred: the sibling's names are attested by use; refinement stays open under rename-is-a-migration). Waiting for #273's self-hosting to add classification (rejected: the balance cycle needs it now, and the mechanism is prompt-plus-slugs, not schema work).

**Accepted Costs**: Classification quality varies with the rubric and model - mitigated by testimony status, review promotion, and the no-cell finding rule; the stance names import a vocabulary designed for organizational ethics into spec governance, and some names may read oddly against SRS material until refined; one more operations layer for newcomers to learn (the plain-language layer exists precisely to lower that cost).

**Evidence**:
- The Systemic Data Ethics sibling: the framework definition (12 domains, 3 levels x 4 dimensions, zodiac-anchored), the trigram binary mapping (the 16 stance names; polarity assignments verified identical to this charter's), and the 2021 autoclassification corpus (~732 hand-labelled citations from external frameworks + AutoML training set; the field-shape finding)
- rfc-decision-8f5aca2c (the balance operation this mechanizes), rfc-decision-7caca3a1 (diagnostic mode), rfc-decision-16b20c56 (testimony/office - the auto-placement clause), rfc-decision-628cf6c4 (rename-is-a-migration for the stance names)
- srs#462 (the cell-slug label vocabulary)

**Review Trigger**: The ritual guard extends to these: two cycles of auto-census placements recorded but never diffed or read means the operation is cut. Persistent disagreement between auto-placement and reviewed placement on the same statements is a finding against the rubric or the grid, whichever the pattern indicates - never silently against the classifier alone.


**Title**: Type-keyed `type-query`: KEYED namespace/name replaces semanticObjectType dispatch

**Status**: Accepted

**Decision Date**: 2026-08-25

**Decision Rationale**: srs-rust#826's triage surfaced a vendored-seed divergence traced to an unexecuted ruling: the owner already ruled (the one-way-per-goal proving case, E4/semanticObjectType vs the Type system, and #383's 2026-08-15 disposition) that semanticObjectType's parallel type-selection taxonomy collapses into the Type system, but no issue ever scheduled the mechanism. #383's placement decision (2026-08-24) routes the DESIGN of the replacement into this train (RFC-040 Change K) and its EXECUTION to #272. The dispatch form itself is determined, not chosen fresh: rfc-decision-c8704763 already rules that presentation and dispatch follow LINEAGE or KEYED, never PINNED (the axis 2-8 corollary — a composition must not absorb a version bump) and never the retired semanticObjectType string taxonomy (one-way-per-goal). Of the two remaining candidates, KEYED (namespace/name, resolved against the effective package set — the same form typeFilter/typeDispatch already use) is the correct fit: a DocumentSection's type-query selection is a live, version-independent dispatch over whatever Type versions are currently installed, exactly LINEAGE/KEYED's shared use case, and specifically KEYED (not LINEAGE's bare UUID) because the authoring surface for a DocumentSection is human-edited declarative JSON where a namespace/name key is legible and stable across a Type's own version bumps, matching typeFilter's and typeDispatch's existing precedent in the same schema.

**Decision**: The `SectionSource` `type-query` variant's selection key becomes Type-keyed: a `typeKey` string in `namespace/name` form (version-independent, KEYED per rfc-decision-c8704763), resolved against the effective installed package set at query time — the same resolution `typeFilter`/`typeDispatch` already perform elsewhere in `document-view.json`. `semanticObjectType` (a bare, unscoped string with no installed-definition backing) is retired from `SectionSource` once #272 migrates every consumer; until then it stays modelled as sanctioned-until-collapsed (RFC-040 metamodel v1.1.0, #383). Every other `type-query` filter axis (lifecycleState, lifecycleStates, excludeLifecycleStates, containerIds, containerScope) is unchanged — only the selection key changes shape, from an unscoped free string to a scoped, installed-definition-backed key. A `typeKey` that does not resolve in the effective package set is a validation error at query time, not a silent empty result (matching typeFilter's existing contract) — the same fail-closed posture RFC-040 applies throughout: an unrecognised dispatch target is an error, never quietly ignored. This is a design record only: no schema file changes here. #272 owns the SectionSource schema edit, the four-site semanticObjectType retirement (type.json, view.json, relation-type.json, document-view.json), the governance package's 1.2.0 republish with migrated document-views, the srs-rust dispatch removal (SectionSource::TypeQuery, governance_scaffold_service.rs's DECISION_TYPE_KEY dispatch), the vendored-seed re-vendor, and the I-142/143/144 invariant amendments (srs#410's relocated RFC-011 invariants governing this exact SectionSource shape).

**Scope**: Governs the eventual SectionSource type-query redesign and nothing else; does not itself change any schema, package, or Rust code. Placement per the 2026-08-15 owner ruling on srs#383 and the 2026-08-24 #273 planning session's routing comment. Supersedes no accepted RFC; narrows no standing contract. #272 is execution-ready to consume this design directly.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Keep semanticObjectType as the permanent dispatch key (rejected: the owner's one-way-per-goal ruling already found this a parallel taxonomy that must collapse into the Type system, srs-rust#826/#383). PINNED {typeId, typeVersion} dispatch (rejected: rfc-decision-c8704763's axis 2-8 corollary — presentation/dispatch must not absorb a version bump; a DocumentSection authored against one Type version would silently stop matching Records of a newer version). A fifth reference strength invented specifically for this case (rejected: c8704763 states no fifth strength without a charter amendment, and KEYED already covers this shape with existing precedent in the same schema).

**Accepted Costs**: Deferred execution risk: this design is not enforced by any schema or test until #272 lands it, so it could in principle drift from what #272 actually builds if the two are separated by a long interval — mitigated by this record being the cited, execution-ready contract #272's issue points to, not a free-floating suggestion. Authors of new DocumentSection type-query sections between now and #272's landing continue to use semanticObjectType (sanctioned-until-collapsed) since the KEYED form is not yet implemented.

**Evidence**:
- srs-rust#826 (triage that surfaced the vendored-seed divergence)
- srs#383 (execution tracker; 2026-08-15 owner ruling; 2026-08-24 placement comment)
- rfc-decision-c8704763 (the reference taxonomy; PINNED/LINEAGE/KEYED/LOCATOR strengths and the axis 2-8 corollary)
- RFC-040 Change K (train unit 4a-5, srs#481)
- the closed #163 (portability class the container-subset repair risked, cited on srs#383)

**Review Trigger**: #272 begins execution (SectionSource schema edit, semanticObjectType retirement, governance 1.2.0, Rust dispatch removal, re-vendor, I-142/143/144 amendments) — at which point this record's design_statement is either implemented as stated or amended with the reason it changed.


**Title**: Conformance checks are declared in one registry

**Status**: Accepted

**Decision Date**: 2026-08-26

**Decision Rationale**: The check surface accreted piece-by-piece into four shapes for one goal (check-*.mjs assertions, gen-*.mjs --check byte-closure gates, migrate-*.mjs --check applied-gates, tests/*/run.mjs suites) plus an invisible fifth tier of checks deliberately outside validate-all (check-release-drift, which needs the pinned binary). The cost stopped being theoretical on 2026-08-26: train unit #483's agent ran validate-all, got exit 0, and shipped PR #493 red because the drift gate lives outside the surface it checked - nothing declared that the surface had a second half. In grid terms the checks are sound Conformance machinery, but the registry of checks was undeclared structure, inferred by reading a 260-line script - an Earth violation (structure is declared, never inferred) and a meta-level one-way-per-goal failure.

**Decision**: Cell: Conformance. Every spec-repo conformance check is declared in a single registry (scripts/checks.json) rather than hand-wired: each entry names the check's id, script, arguments, tier (always | pinned-cli | ci-only), the grid cell it guards, the governing decision or RFC that introduced it, and an optional expiry for checks born of grandfathering. validate-all.mjs becomes a loop over the registry filtered by tier, and it ends every run by naming the checks deferred to other tiers, so its exit 0 can never again be mistaken for the full gate surface. A membership guard enforces the registry: a check script present on disk but absent from the registry fails the build, which makes piecemeal addition structurally impossible. New checks follow one naming convention; existing script names migrate only when next touched (rename is a migration). The registry is a stepping stone, not the destination: the end state is the checks described as records - the spec repository declaring its own conformance gates the way it declares everything else, with the JSON registry generated as a projection. Owner, 2026-08-26: as long as we keep working towards the goal where all meaning is in SRS we are going in the right direction.

**Scope**: Binds how conformance checks are added to the srs spec repository from ratification: declaration in the registry precedes wiring, the membership guard enforces it, and the tier vocabulary is the one named here. Does not force-rename existing scripts, does not bind sibling repositories (their gates follow their own contracts), and does not build the checks-as-records fold now - that lands with the SRS-for-Specs work and the #490 meaning-placement pass, which this record hands the fold to.

**Governing Values**:
- shared-coherence
- semantic-integrity
- evolution

**Project Phase**: formation

**Alternatives Considered**: (1) Status quo hand-wiring - rejected by evidence: it produced four conventions and today's red PR. (2) Jumping straight to checks-as-records - deferred, not rejected: it is the declared end state, but building it now widens the current phase; the registry file is the smallest declaration that makes the later fold trivial. (3) Adopting a test-framework dependency to organise the checks - rejected: the problem is undeclared structure, not missing machinery; the fix is data, not a framework.

**Accepted Costs**: One added indirection between validate-all and the scripts. The ci-only tier can declare a check but cannot enforce that the CI workflow actually runs it - the registry makes the gap visible in review rather than closing it. Registry entries carry provenance fields that must be filled honestly at addition time.

**Evidence**:
- PR #493 (train unit #483) shipped red on check-release-drift, 2026-08-26: validate-all exit 0 while the required CI gate failed - the motivating incident
- Master inventory 2026-08-26: ~25 checks in four shapes wired as individual runScript lines in validate-all.mjs, plus check-release-drift outside it
- rfc-decision-cce3c00e (the grid; Conformance cell preference: declared strength over convenient reach)
- rfc-decision-9ee14517 (layer rules: behavior needs a contract; structure is declared, never inferred)
- srs#490 (post-256 meaning-placement review - carries the checks-as-records fold and the generator-inversion candidate this trajectory joins)

**Review Trigger**: Fold the registry into records and generate the JSON as a projection when SRS-for-Specs authoring (srs#214 / the #490 pass) makes records the natural home. Review earlier if a second gate is ever discovered outside the declared surface - that would mean the tier vocabulary or the membership guard is incomplete.


**Title**: Protocol shape: unprefixed identity wins, aiGuidance is structured-only (srs#379)

**Status**: Accepted

**Decision Date**: 2026-09-04

**Decision Rationale**: srs#379 found the normative prose (id/namespace/name/version/description/stages/createdAt, structured aiGuidance) and the implementation+corpus (protocolId/protocolNamespace/protocolName/protocolVersion/protocolDescription/protocolStages/protocolCreatedAt, plain-string aiGuidance) genuinely disagree, and #297/#378 authored docs/schema/2.0/protocol.json to the implementation shape as an interim, owed-schema expedient. Ruling which side is canonical for the metamodel self-hosting generator (srs#526/#541's own machinery) to model Protocol/ProtocolStage against. Decision mode: Clear (a rename executing an already-ratified rule, not a fresh axis tension) — rfc-decision-cce3c00e's Identity cell ("identifier over label") and Description cell ("one name over many"), plus rfc-decision-628cf6c4 ("a rename is a migration"). Decisive technical evidence: EVERY OTHER package-declared definition entity in the metamodel — Type, Field, Vocabulary, Lifecycle, RelationTypeDefinition, Theme, Blueprint — reuses the shared identity Fields #1-6 (id/namespace/name/version/description/createdAt) unprefixed; the self-hosting generator's own stated principle is "reuse over duplication" (scripts/gen-metamodel-package.mjs, srs#526 FIELD_SPECS comment). Protocol's prefixed shape is the one outlier (finding A10 of the srs#435 pattern-consistency audit, parked in the CHARTER:naming bucket, never itself resolved) and cannot be modelled through the generator without inventing duplicate one-off identity Fields that violate that stated principle — the generator's own construction settles the question the audit left open. Separately, ProtocolStage.aiGuidance's `oneOf: [string, object]` is exactly the JSON-in-a-text-field shape the standing structured-over-serialised rule forbids (feedback_structured_over_serialised); Field.aiGuidance is core/typed/always (rfc-decision list, srs#512) with zero string escape hatch anywhere else in the model — ProtocolStage gets no exception. ProtocolStage.name (required by the implementation and every corpus instance) was simply missing from the pre-existing prose — a documentation gap, not a disagreement, fixed as part of the same prose rewrite. protocolTargetType/outputType's LINEAGE bare-UUID shape (rfc-decision-c8704763) and ProtocolStage.order's structure-not-presentation reframing (rfc-decision on ordering, executed at srs#445/PR#454, "P7") were already ruled and executed before this decision; this record does not reopen them, only renames the property that carries the already-ruled targetType value from `protocolTargetType` to `targetType` for the same one-name reason as the rest of the identity block.

**Decision**: Protocol's identity and structural properties are UNPREFIXED, matching every other package-declared definition entity: `id`, `namespace`, `name`, `version`, `description` (optional), `targetType` (required, LINEAGE bare-UUID-or-empty-string, unchanged value shape — renamed only), `stages` (required), `tags` (optional), `createdAt` (required). ProtocolStage keeps its already-correct property names (`stageId`, `name`, `order`, `purpose`, `question`, `dependsOn`, `completionCriteria`, `contributesTo`, `outputType`) and additionally: `name` becomes documented as required (it always was, in the implementation and every corpus instance — the old prose simply omitted it); `aiGuidance` becomes the closed, structured `AiGuidance` object exclusively (`purpose` required, `extraction`/`negativeGuidance`/`examples[]` optional) — the `string` alternative is retired. `docs/schema/2.0/protocol.json` and the canonical prose (`records/subsections/07-3-ext-protocol.json`) both move to this shape in the same change (Door 1 — no RFC owns ext:protocol's surface; RFC-038 [R8] only obligated a schema, never claimed ext:protocol's normative content). The metamodel models Protocol/ProtocolStage/FieldRef to this shape via the srs#526/#541 generator. Execution is staged like every other rename (rfc-decision-628cf6c4): this repository's own corpus that the pinned Rust binary structurally validates through a typed `Protocol` struct (currently `docs/spec/examples/gallery-project-v2`'s vendored protocol definition) is NOT migrated in this same change — the pinned binary's struct still requires the old prefixed shape and rejecting it is a srs-rust change, filed as a follow-up, that must land (with a registered migration) before that corpus file moves; the vendored `packages/com.mudemocracy.governance/*` package copies, validated only by this repo's own Node/AJV pipeline (never the pinned binary), ARE migrated in this change together with the schema.

**Scope**: ext:protocol's Protocol and ProtocolStage property names and ProtocolStage.aiGuidance's value shape, in docs/schema/2.0/protocol.json, records/subsections/07-3-ext-protocol.json, the com.semanticops.srs/metamodel package, and this repo's own Node-validated package corpus.

**Governing Values**:
- shared-coherence
- evolution

**Project Phase**: formation

**Alternatives Considered**: Keep the prefixed shape as canonical and rewrite prose to match (srs#379's own "cheaper, matches every witness" framing): rejected — it is cheaper only until the entity is modelled through the self-hosting generator, at which point it requires either duplicating the shared identity Fields under Protocol-only names (violating the generator's own reuse-over-duplication principle) or hand-authoring Protocol's schema outside the generator (a second, undisciplined path the srs#526/#541 units exist to retire, violating one-way-per-goal). Leaving aiGuidance as `oneOf:[string,object]` on the grounds every live instance is currently a string: rejected — that is the definition of accepted structural debt the structured-over-serialised rule exists to prevent, and every instance's string content already fits `{purpose: <text>}` losslessly.

**Accepted Costs**: A srs-rust follow-up must rename the `Protocol`/`ProtocolStage` struct fields, retire `catalog.rs`'s protocolId-presence classification shim (RFC-038 [R8] already mandates classification by declared package-manifest kind, not field sniffing), update the CLI/MCP payloads and test fixtures, and migrate the gallery example + any real external consumer (muDemocracy.org's governance package, out of this repo's reach) before that corpus content can move — until it lands, the gallery's vendored protocol definition stays on the pre-ruling shape, a known, tracked, temporary asymmetry (not silently left inconsistent).

**Evidence**:
- the-greenman/srs#379
- the-greenman/srs#435 finding A10
- the-greenman/srs#297, srs#378
- rfc-decision-628cf6c4
- rfc-decision-cce3c00e
- rfc-decision-c8704763
- the-greenman/srs#445, PR #454 (P7 ordering reframe)
- scripts/gen-metamodel-package.mjs FIELD_SPECS reuse-over-duplication comment (srs#526)

**Review Trigger**: Review if the srs-rust follow-up finds the struct rename materially more expensive than assessed here (e.g. a real external consumer beyond the gallery and the vendored governance package copies).


**Title**: A correction is not a refinement: how a decision record may change

**Status**: Accepted

**Decision Date**: 2026-09-06

**Decision Rationale**: rfc-decision-4f1e12e5 was amended in place on 2026-08-22 (commit b623475). The amendment made three changes at once, and the commit message named them honestly: federation's return went from evidence-gated to COMMITTED - a reversal of position; FieldView.protection became View.protection - the original named the wrong entity; and a note was added that FieldView.required is not in the entry, preventing a misreading.

One refinement and two corrections, in one act, because the rule had no word for the second kind. It says refinements are recorded as successors and is silent on fixing an error. That silence is what let a single honest commit do both.

The rule as written, applied strictly, would require a successor record for a misspelled property name. Applied loosely, it permits a reversal of position to be written over the top of what it reverses. Neither is what Succession's preference is for, so the rule is refined to name the distinction it was always relying on.

The amendment's own subject is the sharpest evidence: rfc-decision-4f1e12e5's EXPLICITLY KEPT section reads 'supersedes / refines / derived-from / evidences relation types: Succession's preference (successor over overwrite) REQUIRES its mechanism.' The record defending the mechanism was changed without it.

**Decision**: A decision record may change in exactly two ways, and they are not the same act.

A REFINEMENT changes the position the record takes - what was decided, or on what condition it holds. A refinement is recorded as a SUCCESSOR decision record linked by a supersedes relation. The earlier record is never edited. This is rfc-decision-cce3c00e's standing rule, unchanged.

A CORRECTION fixes a statement of fact that was wrong when written, without changing the position: a misidentified property, a wrong count, a mistaken citation, a scope note that prevents a misreading. A correction MAY be made in place. It MUST carry a visible marker in the record itself - not only in the commit message - naming what was corrected and when, so a reader of the corpus can see that the record once said otherwise.

The test between them: if a reader who acted on the earlier text would have acted differently, it is a refinement. If they would have acted the same way and merely held a wrong detail, it is a correction.

Why corrections are not forced through succession: a decision log that accumulates successor records for misspellings stops being read, and an unread mechanism defends nothing. Succession is reserved for changes of position so that a supersedes edge always means something happened.

Why corrections must still be visible: the Air column principle requires that informational conflicts resolve by declared authority VISIBLY. A silent in-place fix satisfies the authority half and fails the visibility half - the record then reads as though it was always right.

**Scope**: Governs how any decision record in this repository changes after creation. Does not govern records of other types, which have their own lifecycle and versioning rules, and does not change what a decision record contains.

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: (1) No exception - reconstruct the whole 4f1e12e5 amendment as a successor, corrections included. Rejected: it makes a typo fix cost a decision record, and a log filled with those is skimmed rather than read. The mechanism would be formally intact and practically dead. (2) Accept the in-place edit and rule forward only. Rejected on evidence rather than principle: the pre-amendment text survives only in git history, and an SRS repository travels as a bundle of records, so the earlier position is lost on first export. (3) Make decision records mutable, dropping the successor requirement. Rejected: it contradicts the Succession cell outright and makes every past decision's audit trail retrospectively untrustworthy.

**Accepted Costs**: The correction/refinement boundary is a judgment, and judgments drift. The test given above is deliberately about consequence rather than about size, because a one-word change can be a reversal and a paragraph can be a clarification - but a determined author can still classify a refinement as a correction. This is mitigated by visibility, not prevented by it: a marked correction is reviewable, where a silent one is not. Accepting that a marker can be checked mechanically while the classification behind it cannot.

**Evidence**:
- srs#588 (the finding)
- commit b623475 (the in-place amendment, honestly titled)
- rfc-decision-cce3c00e (the standing rule this refines)
- rfc-decision-4f1e12e5 (the record amended; its EXPLICITLY KEPT section defends the mechanism)
- srs#490 (the meaning-placement sweep that found it)

**Review Trigger**: Review when a correction marker is used to carry a change of position - the boundary is then wrong or the test is unclear. Review also at the Continuity flip (axis 2-8), when overwriting anything becomes more expensive and the correction allowance may need narrowing.


**Title**: Federation's return is committed, not evidence-gated

**Status**: Accepted

**Decision Date**: 2026-08-22

**Decision Rationale**: This record exists because the position it states was, until now, recoverable only from git history. An SRS repository travels as a bundle of records; a bundle carries no commits. So the prior position - that federation's return was evidence-gated - would have been lost on first export, and the corpus would have read as though the return had always been committed.

The position itself is not new and is not being re-decided here. It has been live since 2026-08-22, is stated in rfc-decision-4f1e12e5 as amended, and is carried by the roadmap's federation contract. What is new is that the CHANGE is now a record rather than a diff.

Authored under the correction-versus-refinement rule, which classifies this as a refinement - a reader who acted on 'evidence-gated' would have planned differently from one acting on 'committed' - and therefore requires a successor record rather than an in-place edit.

**Decision**: Federation returns to SRS as a planned roadmap phase. Its return is COMMITTED and is not gated on evidence of demand - federation is core to SRS. The 2026-08-21 removal was a deliberate reset of a design that predated real practice, not a judgment on the capability.

The redesign is grounded in the sharing forms that actually emerged - bundles, slices, git-hosted repositories - and in the axis 4-10 verification path. The owner schedules it. The travel mandate covers artifact-form portability meanwhile.

WHAT THIS CHANGED. rfc-decision-4f1e12e5, as accepted on 2026-08-21, gated the return on evidence. Its federation entry read, verbatim:

  'Trigger: a second real repository needing live cross-repo assertions; the travel mandate covers artifact-form portability meanwhile.'

That position is superseded by this record. The change was made on 2026-08-22 (commit b623475) as an in-place edit to 4f1e12e5, before the correction-versus-refinement rule existed to say it needed a record of its own.

**Scope**: The federation entry of rfc-decision-4f1e12e5 only. Every other entry in that record - the other removals, the dispositions without removal, and the EXPLICITLY KEPT section - stands unchanged and is not touched by this record.

**Governing Values**:
- portability
- evolution

**Project Phase**: formation

**Alternatives Considered**: (1) Leave the position in 4f1e12e5 as amended and record nothing. Rejected: the prior position survives only in git and is lost on export, which is the concrete harm rather than a procedural one. (2) Supersede 4f1e12e5 entirely with a fresh record carrying all its entries. Rejected: eight entries are unchanged, and superseding a compound record to change one entry destroys the provenance of the other eight. (3) Reconstruct the whole 2026-08-22 amendment, corrections included. Rejected by the governing rule, which reserves succession for changes of position.

**Accepted Costs**: rfc-decision-4f1e12e5 remains a compound record carrying nine dispositions, which is why one entry changing needed this awkward scoping. That compound shape is itself against the guidance to split independently reversible choices into separate records; it is not repaired here, and a future reader must read the two records together to know the federation position.

**Evidence**:
- rfc-decision-4f1e12e5 (the record amended; its federation entry)
- commit b623475 (the in-place amendment, 2026-08-22)
- srs#588 (the finding)
- docs/strategy/roadmap.json (the federation-redesign contract carries the committed form)

**Review Trigger**: Review when the federation redesign is scheduled, at which point this record's position becomes an input to that design rather than a standing commitment.


**Title**: A Container is a declared selection: it lives on the expression plane

**Status**: Accepted

**Decision Date**: 2026-09-06

**Decision Rationale**: Grouping exists at every plane and each plane has its own construct: Type groups Fields, Package groups definitions, contains groups instances semantically, Container groups instances operationally, Composition groups selections. Five constructs, five jobs, no overlap - provided each stays on its plane.

Container never chose one. Ten accepted RFCs each gave it a job: RFC-013 an identity carrier and navigation root, RFC-009 a typing anchor, RFC-008 a section source, RFC-026 a slice boundary. Invariant I-66 then derived membership by traversing contains, and at that moment the scope claim and the semantic claim became the same thing. Design-note 013 had drawn the line exactly - 'these Records collectively form a unit for boundary purposes' is a scope claim; 'Stage A contains Task B' is a semantic claim - but it had said both strategies were valid, and nothing ever made the line binding. Every open container question of 2026 is a symptom: membership (srs#572), navigation depth (srs#573), rendered depth (srs#574), and RFC-034 itself (srs#267), unaccepted since July.

The measurement that made this safe to decide: across all four corpora, 3 of 27 containers have members reachable only by traversal, all three spec-repo section containers already scheduled for rewrite, and no repository outside the spec has ever used the traversal. The concept-tree experiment (srs#608) then showed that layering is derivable from the depends-on graph, so nothing needs the container to carry meaning for the layering claim to hold.

This is layer rule 1 - one home - applied to the construct that most needed it.

**Decision**: A Container is a named, declared selection of instances. It lives on the EXPRESSION plane, at the selection layer. It carries no meaning of its own: its identity record is the semantic carrier, which is why a Container has no Fields (design-note 013).

MEANING between instances lives in Relations. The contains relation is the part-of tree - 'A is semantically inside B' - and it is the tree that the concept graph, navigation depth, layering and the tree walk are built on. A Container never asserts a semantic claim; that is a Relation's job.

Consequences, each following from the plane assignment rather than argued separately:

1. MEMBERSHIP IS DECLARED. A selection is a declaration. Container.memberInstanceIds and rootInstanceIds are the membership; the contains traversal is no longer a membership rule. Invariant I-66's traversal branch is superseded. This is RFC-034 Change C, adopted.

2. NESTING IS DECLARED. A sub-selection is a declaration. RFC-034's childContainerIds is the mechanism.

3. NAVIGATION BELOW THE ROOT FOLLOWS THE PART-OF TREE. Containers mark where a scope begins; contains says what is inside it. There is one tree, with named scopes over it, not two trees.

4. DEPTH IN A RENDERED DOCUMENT RIDES THE PART-OF TREE. A renderer that needs depth walks contains as meaning; it does not ask the container. Removing the traversal AS MEMBERSHIP does not remove the relation.

5. DISCOVERYQUERY IS THE COMPUTED SELECTION. Container is the declared selection; DiscoveryQuery is the computed one and consumes Container as an axis. Two selection constructs for two goals - 'these specific things' and 'whatever matches' - and no third.

What is NOT introduced: no new construct. A persisted Selection record, an authored Layer construct and a navigation construct were each considered and each is already served - by Container, by the depends-on condensation, and by a rule over the root container plus the part-of tree respectively.

**Scope**: The Container construct and every consumer of it: membership resolution, navigation derivation, section sourcing, slice bounding, Composition matching, and the tree walk. Does not change the Container schema's properties; changes what they mean. Does not touch the contains relation's definition; confirms its role as the part-of tree.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Container on the MEANING plane: membership is a semantic claim derived from contains. Keeps I-66 as written. Rejected: the scope claim and the semantic claim collapse into one, design-note 013's distinction is retired, and a Container becomes a meaning-bearer with no Fields - a strange object. RFC-034 would be withdrawn. (2) Two constructs: a semantic grouping in MEANING and a scope in EXPRESSION, each with a schema. Rejected: a new construct plus a migration of every existing container, creating two homes for grouping-of-instances against the one-way-per-goal preference. (3) Defer for more evidence. Rejected on timing: the formation phase is where a breaking change is cheap, and the question had already been deferred three times with nothing scheduled to answer it.

**Accepted Costs**: Invariant I-66's traversal branch retires and its three dependent containers gain explicit member lists - work already scheduled under the reading-order rewrite. Every existing container is re-read as a selection rather than a semantic grouping, which changes nothing on disk and everything in interpretation; consumers that treated membership as meaning must be found and corrected. The one genuinely irreversible risk is that, once relations no longer define membership, contains edges stop being maintained and the part-of tree decays - a tree nobody wrote down cannot be reconstructed. The mitigation is this record: contains is where meaning lives, and a Container is a bookmark over it.

**Evidence**:
- srs#605 (the review)
- design-note 013 (the scope-claim / semantic-claim distinction, never made binding)
- srs#572, #573, #574, #267 (the four open container questions this resolves)
- srs#572 comment: 3 of 27 containers depend on traversal, all three in the spec repo
- srs#608 (concept tree experiment: layering derives from depends-on, not from containers)
- rfc-decision-9ee14517 (layer rule 1: one home)
- design-capture-directory-kind-scopes (the 'different trees' observation)

**Review Trigger**: Review if a real consumer emerges that needs container membership to be a semantic claim rather than a scope - that would be evidence the plane assignment is wrong, not a reason to bend it. Review also at the Continuity flip (axis 2-8), when the cost of any remaining migration rises.


**Title**: A construct has one layer: a crossing is a stated goal, never a design option

**Status**: Accepted

**Decision Date**: 2026-09-06

**Decision Rationale**: The owner's ruling, made while closing the container review (srs#605): the single-layer rule was the element that mattered, and a rule that names an exception in the same breath as the rule hands every future author an option they will use. 'Legitimately' was never defined; the corpus holds zero declared crossings under rule 4, so the permission has cost nothing yet - which is exactly the moment to withdraw it. The container question flip-flopped for a year because each RFC could add one more job to the Container without any rule saying a construct may not straddle planes. Rule 1 (one home) names the plane; it did not, by itself, forbid a construct from carrying a second plane's data as a 'declared crossing'. This record closes that gap: the crossing mechanism survives for the case that genuinely needs it, and stops being the path of least resistance.

**Decision**: Layer rule 4 is refined. Its ruling clause - a crossing is declared where it occurs, and the lower layer wins - stands. Its permission clause - 'where a layer legitimately carries another layer's data' - is withdrawn as a standing option.

The rule now reads: A CONSTRUCT HAS ONE LAYER. Every construct is defined on one plane and one layer, and its schema carries only that layer's data. A layer carries another layer's data only for a specific, named goal that cannot be met within one layer. That goal is stated in the decision or RFC that introduces the crossing, the crossing is declared at the site where it occurs, and conflicts resolve downward, visibly. Absent a stated goal the layer test fails: the proposal is re-drawn inside one layer, not accepted with a declaration attached. Identity conflicts remain fatal per the Earth rule - they are not crossings.

The two examples the original rule named are re-read under this reading. Denormalized type hints on a Record (typeNamespace, typeName; Invariant 28) are a crossing with a stated goal - a record file is readable without its package present - and remain the one grandfathered crossing in the core. Composition order defaulting to the precedes chain is not a crossing at all: it is an upper layer consuming a lower one (rule 2), and is re-filed as such.

Applied to the Container (rfc-decision-0750c62f): the plane assignment is closed, not provisional. A Container is a selection and nothing else; no future consumer may add semantic data to the Container schema by declaring the addition a crossing. A consumer that needs meaning attached to a scope attaches it to the scope's identity record, where Fields live.

**Scope**: Layer rule 4 of rfc-decision-9ee14517, every construct schema in the core and the extensions, and the layer test applied to every proposal. Does not change rules 1, 2, 3, 5 or 6. Does not alter Invariant 28. Does not change any schema on disk today.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Leave rule 4 as written and rely on review to judge 'legitimately' case by case. Rejected: an undefined word in a rule is a preference, not a rule, and the container history shows how a preference erodes one RFC at a time. (2) Forbid crossings outright and retire Invariant 28's hints. Rejected: the hints serve a real goal (a readable record file without its package) and removing them is a breaking change with no consumer asking for it; a goal-gated exception keeps the one real case and closes the door on speculative ones. (3) Move the tightening into the Container decision alone. Rejected: the failure is general - any construct on any plane could grow a second plane's data by declaration - so the fix belongs in the layer register, and the Container ruling becomes its first application.

**Accepted Costs**: Some conveniences that would have passed as declared crossings must now be re-drawn inside one layer or justified by a stated goal; that is more design work up front. A future construct with a genuine cross-layer goal must argue it explicitly rather than assert it. Any existing spec surface that quietly carries another layer's data without a declaration is now a finding, not a tolerated convenience - the meaning-placement sweep (srs#588 lineage) gains a new class of item.

**Evidence**:
- rfc-decision-9ee14517 (rule 4 as originally worded)
- rfc-decision-0750c62f (the container ruling this closes)
- srs#605 (the container review, owner's closing ruling on the single-layer element)
- Invariant 28 (the one grandfathered crossing)
- corpus search 2026-09-06: zero declared crossings under rule 4 outside the charter itself

**Review Trigger**: Review if a second construct presents a cross-layer goal that survives the stated-goal test; two real cases would justify a named crossing pattern in the charter rather than case-by-case rulings. Review also if the meaning-placement sweep finds undeclared crossings in numbers that suggest the rule is being routed around rather than followed.


**Title**: The three doors: which change to the spec surface may merge, and by whom

**Status**: Accepted

**Decision Date**: 2026-09-06

**Decision Rationale**: The doors were defined in CLAUDE.md as prose, and srs#581 extended them into the merge-rights contract by editing a markdown bullet. A rule that decides what may land on master without a human had no record, no roster entry and no guard, while the decision-mode vocabulary it composes with had all three. The sweep behind srs#589 found the defect in the commit that extended the rule.

The doors exist because two questions were being answered with one word. The decision mode answers WHO RESOLVES a question: rules for the clear and complicated, geometry for the complex, a boundary against chaos. The door answers WHAT THE CHANGE DOES to the normative surface: executes a ruling, adds meaning, or amends an accepted RFC. A change can be complicated to resolve and still be Door 1, or trivial to resolve and still be Door 2. Merge right needs both axes.

The matrix is safe to hand to an agent because the gates are enforced, not promised. srs#580 wave 1 made validate-all and check-release-drift required contexts on master. PR #577, deliberately red with auto-merge armed, stayed blocked and did not merge. PR #578, green, auto-merged with no human approval. The door rule decides which PRs may arm auto-merge; the gates decide whether an armed PR lands.

**Decision**: Every change to the specification names which door it passes through. There are three doors and one category outside them.

DOOR 1 - EXECUTE A RULING. The change implements a recorded decision. The PR cites the rfc-decision id it executes. No RFC is needed.

DOOR 2 - NEW NORMATIVE MEANING. No ruling covers the change. It goes through an RFC, and the RFC passes the Charter Check. A draft proposes only; folds land at acceptance with the integration manifest.

DOOR 3 - AMEND AN ACCEPTED RFC. A conformance rule, schema element or normative statement that lives under an existing RFC is changed by an RFC revision: the Revision is bumped, the history row is added, and the .md and the canonical records change in the same PR.

NON-NORMATIVE. Tooling, checks, documentation and the programme repository carry no normative meaning. They pass through no door.

HARD RULE. A conformance rule or a file under docs/schema/2.0/ never changes without one of the three door citations.

MERGE RIGHT = DECISION MODE x DOOR. The decision mode (rfc-decision-7caca3a1) says who resolves the question. The door says what the change does to the normative surface. Together they say who may merge:

- Mode clear or complicated, AND Door 1 or non-normative: the agent merges on green (gate:auto-merge).
- Mode complex, OR Door 2, OR Door 3: the owner merges (gate:owner-merge). The agent stops at the PR.
- Mode chaotic: stop. Nothing merges until the situation again admits mapping.
- Mode unresolved or contested: treat as complex.

EXTERNAL WORK. A PR that depends on an action only the owner can take - a secret, a repository setting, an external console - is external work. It never self-merges, whatever its mode and door.

Every PR body states mode, cell and door, so the classification can be audited rather than inferred.

**Scope**: Governs every PR against this repository that touches a conformance rule, a schema under docs/schema/2.0/, a normative statement, or a decision record, and every PR that claims a merge right. Does not change the decision modes (rfc-decision-7caca3a1), the Charter Check, or the RFC process itself. Does not govern sibling repositories, which carry their own CLAUDE.md pointer to this rule.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Leave the doors in CLAUDE.md prose only. Rejected: a rule with no record has no home and no drift guard. The prose can be edited by any docs-only commit, which is exactly how srs#581 changed the merge boundary without a ruling. (2) Fold the doors into the decision-modes record as a successor. Rejected: modes are about who resolves, doors are about what may merge. They are two axes, and merge right is their product. One record carrying both would hide the product as a single classification. (3) Build a checker that reads door labels off PR bodies. Rejected for now: the existing compass drift guard already binds this record to its citing section, and the merge gates on master enforce the outcome. A PR-body checker is a new mechanism with no evidence yet that the classification is being misstated.

**Accepted Costs**: The door classification is a judgment, and a PR author can misfile a Door 2 change as Door 1 by citing a ruling that does not quite cover it. The rule mitigates this by requiring the citation to be named in the PR body, where it can be reviewed, rather than preventing it. The non-normative category is also a judgment at its edge: a check that enforces a rule is tooling, but the rule it enforces is not. Authors are expected to file the ruling before the check when the check would otherwise be the rule's only home.

**Evidence**:
- srs#589 (the finding: the doors had no record and no guard)
- srs#580 (the programme queue; its autonomy contract states the mode x door matrix)
- srs#581 (the docs-only commit that extended the doors into merge rights)
- PR #577 (deliberately red PR with auto-merge armed: stayed blocked, proving the gate)
- PR #578 (green PR: auto-merged with no human approval)
- rfc-decision-7caca3a1 (decision modes, the other axis of the merge right)
- rfc-decision-a270e98a (the first record to cite the door classification)
- CLAUDE.md, section Changing the spec: which door (the prose this record gives a home)

**Review Trigger**: Review if a PR self-merges that should have been owner-merged, or if the owner finds a Door 2 change filed as Door 1 more than once. Review also at the first full public release, when the Governance cell moves from formation to stability and the agent merge right may need narrowing.


**Title**: Retirement rules speak at two levels; a Type elimination deletes retired instances once provenance is recorded

**Status**: Accepted

**Decision Date**: 2026-09-10

**Decision Rationale**: srs#710's programme-unit-walk Protocol found, at Ground/Charter stage, that the established section/subsection-to-concept migration pattern (derived-from successor, no deletion) can never satisfy that issue's own acceptance criterion (record list --type returning zero), because record list does not filter by lifecycleState and rfc-decision-5f8204bc's instance clause rules that Records retire by supersession, not disappearance. That is exactly the review_trigger 5f8204bc names: a retirement case fitting none of the three layer mechanisms it defines, because a whole-Type elimination is a one-time structural change, not the routine content churn supersession assumes. The owner's ruling resolves it by naming a distinction the record's text did not make explicit: 5f8204bc rules a repository's own governance, not the standard's mechanisms.

**Decision**: Retirement rules exist at two levels, and rfc-decision-5f8204bc's instance clause was written at the wrong one without saying so.

The standard and its tooling provide mechanisms for retiring instances - the supersedes, refines, and derived-from relation types, lifecycle states, and record delete - and enforce nothing beyond honesty about what each mechanism does. Provenance (a successor recording what it replaced) is a capability the tool must make achievable; it is not a mandate the tool imposes on every repository that uses it. A generic tool defines what is possible, not what every corpus must do with it.

rfc-decision-5f8204bc's instance clause reads, verbatim: "INSTANCES (Records) retire by SUPERSESSION - successor-and-link (supersedes/refines), per the Fire column principle; history stays addressable." That sentence is repository-governance policy, adopted by governed corpora such as this one - not a rule of the standard itself. A future worker or agent must not read it as binding every SRS repository's retirement behavior; it binds only corpora that adopt this charter.

The owner's ruling states the distinction directly: "we are building a generic tool. We are defining rules on two levels. We have rules for how we can maintain a consistent repo, especially one that's governance focussed. This needs rules on succession. But as a tool, we are not enforcing this, governance is just one use. Provenance is our capability goal we need to be able to achieve it, but we are also just building a generic tool."

The exception 5f8204bc's own review_trigger anticipated is now named: eliminating a Type entirely - removing its definition from the package so no Record may ever bind to it again - is a one-time structural change, not the content churn the supersession rule assumes. Under this exception, once each retiring instance's successor has recorded provenance (the successor's meta.derivedFrom field set to the original instanceId, so the paper trail survives the retiring record's own deletion), the retiring instance is deleted through the CLI, not merely superseded-and-kept. Git history is the addressable history for a first-party corpus; it is what 5f8204bc's "history stays addressable" clause can rely on once the record itself is gone. The Type's own definitions (the Type record and its Field assignments) are deleted last, only after every instance that bound to them is gone.

A consequence follows for how completion is measured: record list --type showing historical entries for a Type that still has live instances is expected behavior, not a defect - a list is a list, and lifecycleState is not a list filter. For a genuine Type-elimination unit, the acceptance criterion is that the Type's definitions no longer appear in type list and that repo validate reports zero errors - not that record list --type returns zero while instances of that type still exist.

This exception does not relax the honesty requirement: record delete's relation cascade currently removes inbound relations (including a derived-from edge) silently, with no diagnostic, which makes the provenance capability this record relies on invisible to whoever runs the delete. srs-rust#1025 is the tooling obligation this decision creates: the delete cascade must report what it removes, so a Type-elimination unit can verify provenance survived the deletion it just performed rather than trusting that it did.

**Scope**: The instance clause of rfc-decision-5f8204bc only - the sentence quoted above and nothing else in that record. Every other clause of 5f8204bc stands exactly as ratified: DEFINITIONS (Field, Type, View, Composition, Theme, Blueprint, Protocol, Package definitions) retire by deletion with version history as the trail; SUBSTRATE ENTRIES (Terms, LifecycleStates, RelationTypeDefinitions) retire by status; the cross-layer rules (self-expiring exceptions, the deprecated:true annotation, the word 'deprecated' reserved for substrate status) are untouched. This record's level is repository governance (♐ Governance); it binds corpora that adopt the charter, not SRS implementations.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Never delete a retired instance once a successor exists - keep every retiring section/subsection Record alive indefinitely alongside its concept successor. Rejected: it makes the Type definitions themselves undeletable, since a Type cannot be removed from the package while any instance still binds to it - the whole point of a Type elimination (RFC-042 Change B) would be permanently unreachable, and record list --type <retiring-type> would never reach zero by any mechanism, ruled or not. (2) Treat this as a correction to rfc-decision-5f8204bc rather than a successor. Rejected under rfc-decision-4431046e's own test: a reader who acted on 5f8204bc's instance clause as written - assuming it bound every SRS repository - would act differently after this ruling, so it is a refinement of position, not a fix to a wrong detail, and must ship as a successor record, never an in-place edit.

**Accepted Costs**: Once a retiring instance is deleted, its provenance is recoverable only through the successor's meta.derivedFrom field and, for anything meta.derivedFrom does not itself carry, through git history - not through a live derived-from relation, which the delete cascade removes along with the deleted instance. This is accepted because git history is addressable for a first-party corpus and because srs-rust#1025 will make the cascade's removals visible at delete time, rather than eliminating the cascade or the deletion itself.

**Evidence**:
- srs#710 (comment 2026-09-10, the parking finding and the owner's ruling)
- rfc-decision-5f8204bc (the record refined; its instance clause and review_trigger)
- rfc-decision-4431046e (the correction-versus-refinement test this record is authored under)
- rfc-decision-5f18603e (the precedent successor record: quotes the text it changes, scopes to one clause)
- srs-rust#1025 (delete-cascade visibility, the tooling obligation this decision creates)

**Review Trigger**: Review when a governed corpus cannot capture provenance on the successor before the retiring instance is deleted - for example, the target Type has no field able to carry meta.derivedFrom, or the corpus's history is not addressable (a shallow clone, or a redistributed bundle shipped without git history). The deletion exception this record states assumes both are available; a corpus where neither holds is not covered by it until that capability exists.


**Title**: Versioning cell's Field-immutability rule does not reach the generated metamodel package

**Status**: Accepted

**Decision Date**: 2026-09-12

**Decision Rationale**: check-versioning-cell.mjs (srs#649) found one genuine violation on the corpus's full history: srs/package/metamodel/fields/value_range.json gained "ref" in fieldType.allowedValues (srs#534, commit 72c5d2b7) with no version increase (srs#658). Root cause: scripts/gen-metamodel-package.mjs's fieldFile() hardcodes version: 1 for every Field it emits from the FIELD_SPECS table, so there is currently no way to express a per-field version bump without a structural change to the generator. srs#658 posed two options and left the ruling open; this record makes it.

**Decision**: The metamodel package (srs/package/metamodel/**) is out of scope for the versioning cell's Field-immutability rule (rfc-decision-2a1e1590; 04-2-4-2-field#r2). It is a frozen, hand-verified bootstrap fixed point, regenerated wholesale by scripts/gen-metamodel-package.mjs from its FIELD_SPECS table and proven against the frozen seed (docs/schema/2.0/{field,type}.json) by the RFC-033 and RFC-035 closure tests; nothing resolves a metamodel Field by namespace/name@version, so the version number on a generated Field carries no lineage for any consumer to protect. check-versioning-cell.mjs excludes srs/package/metamodel/** from its walk by name, the same exclusion shape it already applies to rfcs/rfc-004/.

**Scope**: Narrows check-versioning-cell.mjs's walk (srs#649) by excluding the generated metamodel package by name. Does not touch scripts/gen-metamodel-package.mjs, the FIELD_SPECS table, or the RFC-033/RFC-035 closure tests, and does not alter the versioning cell's rule for any authored (non-generated) Field definition. srs/package/metamodel/fields/value_range.json's version stays 1; the versioning-cell allowlist's pending entry for it (srs#658) is removed as no longer applicable rather than promoted to permanent.

**Governing Values**:
- semantic-integrity
- practical-expression

**Project Phase**: formation

**Alternatives Considered**: Add an optional per-field version override to FIELD_SPECS (default 1, explicit bump for entries like value_range), bump value_range to version 2, and re-verify the frozen-seed pipeline. Rejected for now: it touches the closure-tested generation pipeline to make a number honest that no consumer reads, since nothing resolves a metamodel Field by version. If something later does resolve a metamodel Field by version, this ruling's premise fails and the per-field override becomes the right fix (see review_trigger).

**Accepted Costs**: Generated metamodel Field JSON files can carry a version number that never increments even when their value domain changes. A reader who assumes every persisted Field participates in the versioning cell's immutable-domain lineage would be misled by this one generated package, unless the exclusion's reason is visible where the check is defined — which this ruling requires.

**Evidence**:
- srs#658 (issue body, options 1 and 2, and the owner's dispatch comment choosing option 2)
- srs#534 commit 72c5d2b7 — value_range.json's allowedValues gained "ref" with no version bump
- scripts/gen-metamodel-package.mjs's fieldFile() hardcodes version: 1 for every generated Field
- scripts/rfc-033-closure-test.mjs and scripts/rfc-035-closure-test.mjs prove the generated package against the frozen seed
- rfc-decision-2a1e1590 (the versioning cell's Fire-column immutability rule this decision narrows the reach of)

**Review Trigger**: Revisit if anything begins resolving a metamodel Field by namespace/name@version — the premise this ruling rests on — or if scripts/gen-metamodel-package.mjs later gains a per-field version override (srs#658's option 1), which would make this exclusion unnecessary rather than wrong.


**Title**: The .srs repository marker is a directory; its non-emptiness convention is spec, the satisfying file is implementation-owned

**Status**: Accepted

**Decision Date**: 2026-09-16

**Decision Rationale**: srs#313 (closed 2026-08-02) found the spec and the implementation disagreeing about the `.srs` marker's kind: the spec's prose called it a file ("empty, or containing a format version on its first line"), while RFC-038, `srs-usage.md`, and every srs-rust code path (`detect.rs find_repo_root`, `FileStore::repository_exists` via `is_dir`, the `.srs/.gitkeep` emission in `tree_session.rs`/`archive.rs`/`srsj.rs`) already agreed it was a directory. The owner's ruling on that issue, made in comments on 2026-08-02, had four numbered parts: (1) the marker is a directory — Invariant 45 and the spec prose (`srs-spec.md:2491`) were the sites that needed to change; RFC-038 [R5] and `repository_exists()`'s `is_dir` already agreed and stood. (2) Non-emptiness is a *convention*, not a normative rule justified by git: the empty-directory loss is a VCS limitation — an implementation concern, not a property of the SRS format — so the spec does not encode around it; the convention stands on its own terms. (3) The default member is an "About SRS" README, whose purpose is discovery and LLM orientation for a reader landing cold in the repository — not merely keeping the directory alive under git; surviving git is a side effect of the file being worth having, not its justification. (4) Drafting that README is deferred to its own task (srs#340, transferred to srs-rust#1066).

Commit 88323e2 folded part (1) into Invariant 45 and the `ext:repository` mechanism the same day. Parts (2)-(4) were never folded into a `rfc-decision-*` record — the ruling existed only in the srs#313 issue thread, with no home in the decision log `srs/srs-usage.md` and the compass point to. This record closes that gap retroactively: it is recording a ruling made on 2026-08-02, not making a new one.

A first draft of this record got part (2) wrong: it justified the README by the git round-trip argument the owner had already rejected in the same thread (the reasoning that sank `.gitkeep` as a candidate: "a git artifact leaking into a format specification"). The owner corrected this on 2026-09-16. The convention stands on discovery/orientation value (part 3), not VCS accommodation; and *which* file discharges it is an implementation choice srs-rust can change independently, tracked at srs-rust#1066. Naming `.srs/README.md` specifically in a spec decision record would also over-specify: under the convention as actually ruled, no new file is required everywhere — the spec repo's own `.srs/profiles/foundation.json` already satisfies non-emptiness, and binding the spec to a filename would make that already-conforming repository non-conformant until it grew a file it does not need.

**Decision**: (1) The `.srs` repository marker is a directory, not a file. A conforming repository's marker is `is_dir(".srs")`, matching Invariant 45, the `ext:repository` mechanism, and RFC-038 [R5]. This ratifies, retroactively, the ruling the owner made on srs#313 (2026-08-02) and that commit 88323e2 already folded into normative text.

(2) The marker directory's non-emptiness is a convention (SHOULD), not a MUST justified by git. An emptied `.srs/` does not fail silently: `repository_exists()`'s `is_dir` check returns false and the tool reports "not an SRS repository" at first use — a loud but misdiagnosable failure (a documentation problem, not a conformance problem), which is why this is a convention rather than a hard rule. The spec does not encode a VCS's limitation (git drops empty directories) as a property of the SRS format; the convention stands on its own terms, independent of git.

(3) The convention's default member is an "About SRS" orientation document, whose purpose is discovery and LLM orientation for a reader who lands cold in the repository — not merely keeping the directory alive under git (that survival is a side effect of the file being worth having, not its justification).

(4) *Which* file discharges the convention — its name, its contents, and the command that generates it — is delegated to the implementation and is not decided by this record. Drafting the orientation document is its own deferred task, currently srs-rust#1066 (transferred from srs#340), proposing `.srs/README.md` to replace the `.gitkeep` placeholder `repo create` emits today — `.gitkeep` was itself considered and rejected on srs#313 as "a git artifact leaking into a format specification." `.srs/` contents remain implementation-private and outside conformance per RFC-038 [R5] — the repository walk skips `.srs/`, so nothing inside it, whatever file is chosen, can trip [R24] fatality or carry a conformance rule, a schema element, or a semantic claim (CC-43 names this drift-to-normative hazard; this boundary is the standing mitigation). This record does not name a file: under the convention as ruled, `srs/.srs/profiles/foundation.json` already satisfies non-emptiness for the spec repo itself, which needs no README to comply.

**Scope**: Governs the `.srs` marker's kind (directory, part 1), the convention-not-MUST status of its non-emptiness and the reasoning for that status (part 2), the discovery/orientation purpose of its conventional default member (part 3), and the delegation of selecting and producing that member to the implementation (part 4) — across every SRS repository (spec, srs-rust, srs-vscode, and any conforming corpus). Does not name a file, does not author one, and does not reopen RFC-038 [R5] or Invariant 45. Does not decide srs-rust#1066's own design — that stays implementation-owned and owner-merge gated there.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Migrate the implementation to a marker *file* instead — the alternative srs#313 itself named. Rejected: every implementation code path already treated the marker as a directory before the spec was consulted (RFC-038 [R5] predates this ruling); the corpus's disagreement was the spec being wrong, not the implementation.

Make non-emptiness a MUST rather than a SHOULD — considered, since an emptied `.srs/` does make `repository_exists()` return false. Rejected: the failure is loud (the tool reports "not an SRS repository"; it does not silently misbehave) but misdiagnosable — a documentation/tooling problem, not a conformance violation to enforce at the format level. Encoding it as a hard rule would also mean encoding around one VCS's limitation (git drops empty directories), which the spec should not assume every SRS repository even uses.

Name `.gitkeep` as the convention's satisfying file — the status quo `repo create` still emits. Rejected on srs#313 itself: "a git artifact leaking into a format specification. SRS repositories need not live in git, and the spec should not assume they do." `.gitkeep` is not treated here as a neutral baseline the README merely improves on; it is a rejected form still shipping, tracked for replacement at srs-rust#1066.

Name `.srs/README.md` specifically in this decision record — an earlier draft of this record did exactly that, and the owner identified it as a second instance of the same over-specification (2026-09-16). Rejected: the spec's job is to state the convention and its purpose (discovery/orientation, part 3), not pick a filename the implementation is free to change; the spec repo's own `.srs/profiles/foundation.json` already satisfies non-emptiness today, so binding the spec to `README.md` would make an already-conforming repository non-conformant until it grew a file it does not need. Recording a filename would also recreate exactly the coupling this ruling avoids: a later srs-rust rename would require amending a spec decision record rather than closing an implementation issue.

Doing nothing (leaving parts (2)-(4) of the srs#313 ruling unrecorded, as they were for six weeks) was also live and is what actually happened until now — rejected because it is the gap this record closes.

**Accepted Costs**: The convention is a SHOULD, not a MUST: `repo validate` cannot detect an emptied `.srs/` as a conformance error, because by the time `repository_exists()`'s `is_dir` check fails the directory no longer reads as a repository at all — the failure surfaces as "not an SRS repository", not as a diagnostic, which can misdirect debugging toward "this isn't a repo" rather than "this repo lost its marker's placeholder". This record accepts that cost rather than promoting the convention to a MUST, per part (2)'s reasoning. It also accepts that, until srs-rust#1066 lands, `repo create` keeps emitting the rejected `.gitkeep` placeholder rather than the oriented README the ruling calls for; this record does not close that gap, it only confirms the convention and hands the choice of file to the implementation.

**Evidence**:
- srs#313 (closed 2026-08-02) — the four-part ruling this record captures retroactively: directory kind, non-emptiness as convention (not git-justified), README as the default member for discovery/orientation, and drafting deferred; the ruling existed only in issue comments, never as a decision record, until now
- commit 88323e2 — "fix(spec): fold .srs marker directory decision into canonical spec (#313)", folding part (1) into Invariant 45 and the ext:repository mechanism, migrating docs/spec/examples/gallery-project-v2/.srs from file to directory
- invariant-045 (e1000045-0000-4000-a000-000000000045) — "A conforming repository must have a `.srs` marker directory and a `manifest.json` at its root"
- mechanism-d453219f (Repository layout) — states the marker SHOULD contain a regular file so it survives round-trips; its prose currently also names `.srs/README.md` as 'by convention' — this record's part (4) treats that as illustrative only, not a spec commitment to a filename, since choosing the file is implementation-owned
- RFC-038 [R5] — codifies the directory reading; the repository walk skips `.srs/`, so [R24] fatality does not reach inside it
- CC-43 (srs#313 ruling thread's hazard ledger) — names the risk of `.srs/` contents drifting into normative weight; RFC-038 [R5]'s walk-skip is the standing mitigation this record relies on in part (4)
- srs-rust#1066 (open, gate:owner-merge, transferred from srs#340) — tracks drafting the "About SRS" orientation document that will replace `.gitkeep`, constrained to never become authoritative
- srs-rust#691 (filed 2026-07-22) — "Spec/impl divergence: .srs marker is a file in the spec, a directory in the implementation"; this ruling's part (1) resolves it

**Review Trigger**: Review if any future normative edit to Invariant 45 or the ext:repository mechanism reintroduces a git/VCS-based justification for non-emptiness — the ruling's part (2) is explicit that the convention stands on its own terms, not as an accommodation to git. Also review if mechanism-d453219f's prose is ever read as committing the spec to `.srs/README.md` specifically rather than illustrating one candidate — if so, tighten it (Door 3) to state the convention without naming a file, matching this record's part (4). Finally, review when srs-rust#1066 lands: this record's part (4) should then be checked against the file it actually produces, to confirm the delegation held and no normative claim crept into `.srs/` content along the way.


**Title**: A story is built at EXPRESSION from reusable parts: containers carry context membership and nesting, the Composition carries context order

**Status**: Accepted

**Decision Date**: 2026-09-17

**Decision Rationale**: The owner's concern of 2026-09-16 (srs#787 comment 5696156601) is that a reader of the rendered spec cannot follow it linearly, and that the obvious repairs all pull toward duplication: because the relations are global claims, a record that belongs in two tellings appears to need two copies. That is the pressure this ruling removes. The parts are reused; only the arrangement is new.

The pieces were already ruled and already in place. RFC-042 [R13] and the muDemocracy #73/#75 ordering-layering ruling put presentational order at EXPRESSION and named precedes as semantic order only. rfc-decision-0750c62f put the Container on the EXPRESSION plane as a declared selection. RFC-015 [N+29] defined memberOrder as the mechanism. What was missing was not a decision but an implementation and a statement that these three are the one way a story gets built; this record closes that gap and names them together.

RFC-042 recorded the limit honestly: Compositions are flat, so an alternate hierarchy is not expressible today, and re-nesting was left as a Door 2 question. This is that Door 2 answer, and it answers it without a new construct: a nested container renders as a nested section, so the nesting that already exists in the selection layer becomes the nesting the reader sees.

The measurement clause is the owner's, and it is a hedge against the one thing this ruling cannot know in advance: whether deep nesting over reused parts renders acceptably at the scale the spec will reach. Instrumenting the path on the way in is cheap; retrofitting it after a performance complaint is not.

**Decision**: The contains, precedes and depends-on relations remain the single MEANING tree. They are claims about the records: what is part of what, what semantically or temporally follows what, and what must be understood first (RFC-042). Nothing in this ruling adds to them, weakens them, or makes them contextual.

Any arrangement that differs from that tree is built at EXPRESSION. A narrative, an appendix, a reader's path, a tour for a newcomer: each is a telling of the same records, not a competing statement about them. Such a telling is assembled from reusable parts rather than from copies.

Context membership and nesting are carried by Containers. A Container is a declared selection (rfc-decision-0750c62f), so the parts a telling draws on are named explicitly, and childContainerIds carries the nesting of one context inside another. One record may be a member of many containers at once; reuse across tellings is the normal case, not an exception, and it costs nothing on disk.

Context order is carried by the Composition section's memberOrder (RFC-015 [N+29]), with the Rule [N+12] precedes order as the fallback when no memberOrder is declared. The renderer honours memberOrder for the listed members and renders a nested container as a nested section, so the telling's hierarchy comes from the declared selection rather than from the part-of tree.

No relation type is added and no field is added to Relation. Context is never carried on an edge: an edge states what is true of the records, and a telling states how one reader is being walked through them.

The nested-rendering path is engineered for measurement from the start. It reports nesting depth, fan-out per section, record reuse across sections, and render cost per section, so that nesting can be refined later on evidence rather than on intuition. Nesting may need optimisation; the instrumentation is what will say so.

**Scope**: How an alternate arrangement of existing records is expressed and rendered: Container membership and childContainerIds, the Composition section's memberOrder, and the renderer's treatment of a nested container. Does not change contains, precedes or depends-on, their definitions, or their role as the MEANING tree. Does not change the Container or Relation schemas. Does not decide the content of any particular telling.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Context-scoped relations, in which an edge carries the context it holds in. Rejected: it puts a field on Relation, so every traversal in every consumer must learn a filter or silently read the wrong graph, and it breaks RFC-042's zero-new-fields property. It also makes a claim about records depend on which story is being told, which inverts the plane assignment this ruling rests on. Duplicating content per context, in which a record that belongs in two tellings is copied. Rejected: it corrodes the corpus on every reuse, because the copies drift and nothing says which is the original; the cost is paid forever and grows with every new telling.

**Accepted Costs**: srs-rust must implement RFC-015 [N+29] (srs-rust#567, unconsumed since RFC-015 shipped) and nested-section rendering, including the instrumentation this ruling requires. RFC-042 needs a revision carrying the nested-rendering rule and lifting the flat-Composition limit it recorded. The spec's own compositions gain order data that must be maintained alongside the tree, which is a second thing an author can get wrong; the mitigation is that the fallback to the precedes order is always available and always correct as a default.

**Evidence**:
- srs#787 comment 5712896993 (the owner's ruling of 2026-09-17)
- srs#787 comment 5696156601 (the owner's concern of 2026-09-16: global edges force duplication)
- RFC-042 [R13] (presentational order at EXPRESSION; the flat-Composition limit as a Door 2 question)
- RFC-015 [N+29] (memberOrder)
- rfc-decision-0750c62f (a Container is a declared selection on the EXPRESSION plane)
- muDemocracy #73/#75 (the ordering-layering ruling)
- srs-rust#567 (renderedPresentations and [N+29] unconsumed)

**Review Trigger**: Review if measurement of the nested-rendering path shows nesting depth, fan-out or reuse patterns the renderer cannot serve at the corpus's real scale. That would be evidence against the rendering rule, not against the plane assignment: the answer would be to change how a nested container renders, not to move order or membership back onto the MEANING tree.


**Title**: Concepts describe themselves: bridging and introductory prose is the concept record's own prose

**Status**: Accepted

**Decision Date**: 2026-09-17

**Decision Rationale**: The owner's ruling, verbatim: "Concepts should describe themselves in human readable ways."

The prose in question is about the concept. It tells the reader what the concept is for and how it relates to its neighbours, which is exactly what the concept record exists to state. Keeping it with the concept keeps it at MEANING, where the spec-language checker reaches it and where a Container can select it into any telling that needs it (rfc-decision-8aed3412). Prose that is reused is prose that stays consistent.

Presentation-only text on a Composition section fails both of those. It would sit at EXPRESSION, invisible to the language checks that exist precisely to keep the spec's prose disciplined, and it would be unreusable: a second telling of the same material would have to restate it, which is the duplication the companion ruling removes.

A narrative leaf type fails differently. It would be a Type whose subject is prose about prose, sitting beside the concept it describes and answerable to nothing; RFC-042 Change A and Change B already fix that the leaf's Type is its role, and "introduces the thing next to me" is not a role distinct from being the thing.

**Decision**: A concept record carries the human-readable prose that introduces it and bridges to what follows. That prose is part of the concept, not an accessory to it, and it renders at the concept's heading in every projection of the corpus.

A Part's introduction is the Part concept's prose. There is no separate object holding the words that open a Part; the Part is a concept, and a concept describes itself.

No narrative leaf type is added. No presentation-only text is added to a Composition section. Where a reader needs to be told what is coming or how what they have just read connects to what follows, the concept that owns the material says it.

**Scope**: Where bridging and introductory prose lives in the com.semanticops.spec authoring package: the concept Type's own prose fields and their rendering at the concept's heading. Does not add, remove or change any Type. Does not change the leaf Types of RFC-042 Change B. Does not decide the wording of any particular concept's prose.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: A narrative leaf type, a Type whose records carry introductory and bridging prose as leaves under the concepts they bridge. Rejected: it is a type for prose-about-prose, it multiplies the records a reader and an author must keep in step, and it puts the introduction of a concept somewhere other than the concept. Presentation-only text on a Composition section, an authored string rendered before or between the section's members. Rejected: it is invisible to the spec-language checks, which only reach records, and it is unreusable across tellings, so every telling that needs the same bridge writes its own copy.

**Accepted Costs**: Every concept gets written prose in the readability wave: 63 concepts, each needing an introduction that works for a linear reader, which is the bulk of the wave's authoring effort rather than a side task. The concept Type's prose field or fields may need their aiGuidance rewritten for the linear reader, because guidance written for a graph node produces text that reads as a definition fragment rather than as an introduction.

**Evidence**:
- srs#787 comment 5712896993 (the owner's ruling of 2026-09-17)
- RFC-042 Change A (the concept is the exposition node) and Change B (the leaf's Type is its role)
- docs/style/spec-language-guide.md
- srs#787 (the readability wave)

**Review Trigger**: Review if a reader test finds bridging needs that no concept owns: a transition whose subject is genuinely two concepts and neither, repeated often enough to be a pattern rather than an awkward pair. That would be evidence that the exposition has a node the tree does not, not that prose belongs at EXPRESSION.


**Title**: The level test: a spec rule must be declarable and checkable, or it is an authoring rule

**Status**: Accepted

**Decision Date**: 2026-09-17

**Decision Rationale**: srs#812's meaning-placement sweep found the spec asserting rules that no repository can declare and no implementation can check. The owner's example is the sharpest: `contains` has exactly one parent is load-bearing (I-148, I-66, RFC-042 [R2]) and this repository obeys it perfectly across 542 edges, yet nothing in SRS made it so. Relation validation is exactly E1-E4 in crates/srs-core/src/validation/relation.rs; `repo validate` has no cardinality, tree-shape or cycle check for any relation type; `RelationTypeDefinition` exposes only `irreflexive` and `requireSameType`. The rule is held up entirely by scripts/check-spec-coherence.mjs check (2), a bespoke Node script binding this repository and no other. So a rule about how we write the spec sits in the spec as though it constrained every SRS user, and it repeats about nineteen times.

The principle that resolves this was already ruled, for one clause of one record, by rfc-decision-1e7c0c8e. It never generalised, and the compass has no section for the distinction, so each unit re-derives it from scratch - the drift shape the charter names as "a rule stated once, remaining sites silent". Design-note 044 R10 already supplies the removal half of the test ("a principle stated in prose but enforced nowhere is a defect, to be enforced or removed") but not the hold half, and the removal half alone would cut rules whose only defect is that the machinery is unbuilt. The owner's ruling states the test and adds the third disposition that keeps it from being a demolition order.

**Decision**: A normative statement belongs in the SRS specification only if some repository can DECLARE it through SRS machinery and some implementation can CHECK it. If it can only be obeyed, it is an authoring or governance rule and lives at that level - this repository's spec-language guide, or the charter. Declarable and checkable are one conjunction: a constraint nobody can state in a repository's own data is not made normative by an implementation enforcing it, and a constraint that is declarable but that no implementation reads is an affordance without a contract (layer rule 6), not a rule.

This generalises rfc-decision-1e7c0c8e from the one clause it was written for into a standing placement test. That record ruled, of rfc-decision-5f8204bc's instance clause alone, verbatim: "The standard and its tooling provide mechanisms for retiring instances ... and enforce nothing beyond honesty about what each mechanism does. ... A generic tool defines what is possible, not what every corpus must do with it." The principle was never clause-specific; only its application was. It is now a test asked of every normative statement, at Charter Check time and at review, alongside the cell check and the layer test.

A rule that fails the test has three dispositions, not two. It may be RELOCATED to the level that owns it, where it keeps its force over this repository and loses its false claim over every other. It may be RETIRED outright, where a declarable construct already does its work. Or it may be HELD. A rule is held when it is a mechanism we intend to build: it stays in the spec unenforced, and the change that holds it names the machinery that would carry it and the issue that owes it, joining the make-it-real queue. A held rule is a debt with a named payer, never an exemption; if the machinery is declined, the rule falls back to relocation or retirement. Without the hold disposition the test reads as a demolition order, and that is not what is ruled here.

This is not the sanctioned two-tier boundary that rfc-decision-43249f53 rejected, and the objection is answered rather than set aside. That record refused two tiers of one mechanism - a bare status enum for light cases, a Lifecycle when transitions matter - on the ground that "the two-tier boundary would itself become a drift seam": authors would drift across the line case by case, and the same job would be done two ways inside SRS. Nothing here is two-tiered. There is one mechanism, SRS's declarable and checkable machinery, and separately one document-authoring convention that this repository writes by and that no SRS implementation reads. They do not compete for the same job, and they do not sit in the same repository's scope: SRS neither requires nor forbids the authoring convention of anyone else, and the convention claims no conformance force over anyone, including us. The seam 43249f53 feared runs inside a single mechanism; the line drawn here is the boundary between a mechanism and a house style, which is the boundary one-way-per-goal exists to keep clean rather than a breach of it. Where the two could genuinely blur is a held rule, which by construction sits in the spec while its machinery is unbuilt - which is why a hold must name its machinery and its issue, so the blur has an end date instead of a habit.

**Scope**: The placement of normative statements on the SRS specification's normative surface - the record Types that scripts/spec-language-registry.json declares normative (com.semanticops.spec/invariant and com.semanticops.spec/mechanism) and the conformance rules of accepted RFCs. This record's own level is repository governance (Governance); it binds the authoring of this specification and corpora that adopt this charter, not SRS implementations, and it creates no load-time invariant and no new check. It does not rule the disposition of any individual existing rule: the sweep that applies the test is srs#818, the authoring guide that receives what it relocates is srs#819, and the RFC that would discharge the held rules is srs#820. rfc-decision-1e7c0c8e's own application to rfc-decision-5f8204bc's instance clause, and every scoping clause 1e7c0c8e states about 5f8204bc, stand exactly as ratified; what this record changes is the reach of the principle, not any disposition 1e7c0c8e made under it.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Leave rfc-decision-1e7c0c8e clause-scoped and apply its principle ad hoc, unit by unit. Rejected: that is the status quo, and it is what produced about nineteen restatements of one authoring rule as universal spec text; a principle with no section in the compass is re-derived (or not) by every reader, which is the drift shape the charter names. (2) State the test with two dispositions only - relocate or retire - which is what design-note 044 R10 says on its own. Rejected by the owner: it would cut rules whose only defect is that the machinery is unbuilt (RFC-042 [R2] single-parent, precedes acyclicity, the naming grammar of mechanism-b3c293f9), turning an honesty measure into a demolition order and foreclosing the very capabilities srs#820 exists to add. (3) Make the test a mechanical check rather than a review test. Rejected: "can some repository declare this" has no machine predicate today, and a guard that could be written would only re-express the reviewer's judgement as a keyword scan - the observability-pressure audit's own warning about citing a test without honouring it. (4) Treat this as a correction to rfc-decision-1e7c0c8e rather than a successor. Rejected under rfc-decision-4431046e's test: a reader acting on 1e7c0c8e as written applies it to rfc-decision-5f8204bc's instance clause and nothing else; a reader acting on this record applies it to every normative statement in the spec. The position's reach changed, so it ships as a successor record and 1e7c0c8e is never edited.

**Accepted Costs**: The test is a review test, not a guard: like the cell check and the layer test it can be cited without being honoured, and "declarable and checkable" is judged by a reviewer. No check is added here, and the charter gains a rule whose observability is the hard-to-verify kind the 2026-08-23 observability-pressure audit warns bites first. The hold disposition is the pressure point, because held is the comfortable answer for any rule someone would rather not cut; it is legitimate only with the machinery and the issue named, and a hold whose issue closes without the machinery is a finding, not a settled exemption. Relocating rules off the normative surface also means a conformant implementation is no longer told to enforce them - accepted deliberately, since no implementation could enforce them in the first place and the core conformance profile that enumerated them was therefore unsatisfiable.

**Evidence**:
- srs#812 (the unit, the owner's ruling, and the enforcement survey)
- rfc-decision-1e7c0c8e (the record generalised; the generic-tool clause quoted above)
- rfc-decision-43249f53 (the two-tier drift-seam objection this record answers)
- rfc-decision-4431046e (the correction-versus-refinement test this record is authored under)
- rfc-decision-5f18603e (the precedent successor record: quotes the text it re-levels, scopes to one clause)
- srs/records/design-notes/044 R10 (a principle enforced nowhere is a defect, to be enforced or removed)
- crates/srs-core/src/validation/relation.rs in the-greenman/srs-rust (relation validation is exactly E1-E4)
- scripts/check-spec-coherence.mjs check (2) (the repository-local check that actually holds the single-parent rule up)
- srs#818 (the sweep applying the test), srs#819 (the authoring guide that receives relocated rules), srs#820 (the RFC that would discharge the held rules)

**Review Trigger**: Review when SRS gains declared structural constraints (srs#820) - acyclicity, cardinality, endpoint-type restriction, uniqueness-within-scope - because every rule held on that machinery then becomes declarable and must move from held to enforced, or be retired. Review also when a held rule's named machinery issue closes without the machinery having been built: that converts a debt into the standing exemption this record refuses, and the held rule falls back to relocation or retirement rather than staying on the normative surface unexamined.


**Title**: Context order is declared on the Container as an ordered outline of entries; the Composition declares only where its order comes from

**Status**: Accepted

**Decision Date**: 2026-10-01

**Decision Rationale**: rfc-decision-8aed3412 ruled that a telling is assembled from reusable parts, that Containers carry membership and nesting of scopes, and that the Composition carries order through the section's memberOrder. Living with memberOrder showed the defect in that last sentence. A Composition is a type-layer template, and a memberOrder is a list of the instance ids of specific records written into a package file: the same mistake as adding specific content records to a Type (layer rule 1, one home). Measured at acceptance, the two spec Compositions hold 60 such ids and one muSrs Composition holds 30 more, so a document's order is edited in three package files whenever the content is reordered, while 489 of the spec's 519 Part members have no declared order at all. The Container is already the per-document object and already lists exactly the records the order is about, so one list there makes membership and sequence the same fact and removes the second structure that could drift from it. The owner ruled on 2026-10-01, in the RFC-043 review, that the encoding is a flat outline of entries with a depth, not a tree and not a second arrangement object.

**Decision**: The sequence and nesting of the records a document holds are declared on the document's Container, as the ordered list memberInstanceIds whose entries carry an instanceId and an optional depth. The set of instanceIds is the membership, read flat. Nesting is derived from depth and never stored. A Composition section names no record and holds no order: it declares only an ordering source, either arranged (render the container's entries in their own sequence and at their own depth) or rule (order by a field or by Rule [N+12]). Membership and nesting of scopes stay with Containers as rfc-decision-8aed3412 ruled, with childContainerIds for nested scopes; what is superseded is the single sentence that located context order in the Composition's memberOrder, which is retired. The precedes relation remains semantic order only and is neither removed nor read for presentation.

**Scope**: Where a document's presentational sequence is declared: the Container's memberInstanceIds entries, the Composition section's ordering.source, and the retirement of ordering.memberOrder (RFC-015 [N+29], Invariants I-126 and I-127). Does not change which relations are the MEANING tree, does not change childContainerIds or the nesting of scopes, and does not change rfc-decision-8aed3412's other dispositions: reuse of parts across tellings, no context on an edge, and instrumentation of the nested-rendering path.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Keep memberOrder and add depth to it inside the Composition. Rejected by the owner: it keeps record ids in a type-layer template and requires editing a versioned package definition on every drag. Declare order and nesting as contains or precedes edges per document. Rejected: an edge is a global claim and a record shared by two essays would have one parent, which is the context-on-an-edge outcome rfc-decision-8aed3412 already declined. A separate arrangement record referenced by the Container. Rejected: two objects per document that can disagree, and a copy needs both. A recursive tree of nodes in the member list. Replaced by the flat outline: it stores nesting twice and needs a self-referential Type the metamodel generator does not model.

**Accepted Costs**: A breaking change at dataModelRevision 8: every container in every corpus changes shape (79 across the six measured repositories, plus the srs-rust and discovery fixtures), carried by a registry migration in srs-rust that is retired later under srs-rust#1138. Three Composition files, 16 sections and 90 ids lose memberOrder. Two writers who reorder one container concurrently conflict as a whole, because the three-way merge does not merge arrangement per entry. A Composition can no longer pin an order for a container it renders.

**Evidence**:
- the-greenman/srs#849 (RFC-043, accepted by the owner 2026-10-01; rulings recorded in the issue comments of that date)
- rfcs/rfc-043-container-outline-arrangement.md, Revision 10 (Change A to Change J, Conformance Rules [R1] to [R20])
- rfc-decision-8aed3412 (superseded in part: the sentence locating context order)
- rfc-decision-0750c62f (a Container is a declared selection; successor filed with this record)
- rfc-decision-628cf6c4 (a reshape is a migration with a generation stamp)
- srs-rust#1133 (the registry migration)

**Review Trigger**: Review if two-origin editing of one document (RFC-014 record layer) becomes real and the whole-container arrangement conflict proves too coarse, which would be evidence for an entry-level merge, not against declaring order on the Container.


**Title**: A Container is a declared selection that may be an ordered, depth-annotated outline; membership is the entry ids

**Status**: Accepted

**Decision Date**: 2026-10-01

**Decision Rationale**: rfc-decision-0750c62f placed the Container on the EXPRESSION plane as a declared selection that carries no meaning of its own, and that core stands. Three of its consequences described the shape of the Container at the time and no longer hold once the Container carries the sequence and nesting of a document. Consequence 1 named two arrays, memberInstanceIds and rootInstanceIds, as the membership; a second list of the same kind of thing is redundant once membership is declared and contains traversal is gone, and its four jobs (typing, identity, the section-to-container link, traversal) each move to a declared field or are removed. Consequence 3 said navigation below the root follows the part-of tree under a rule over the root container; the root container's own order is now its entry order. Consequence 4 said depth in a rendered document rides the part-of tree and a renderer does not ask the container; an arranged section takes its depth from the Container's entries. An ordered, depth-annotated list is still a selection: it names records by reference, asserts nothing about them, and removing every depth leaves a valid selection.

**Decision**: A Container remains a named, declared selection on the EXPRESSION plane and carries no semantic claim. Its membership is the set of instanceIds in its memberInstanceIds entries, read flat, and rootInstanceIds is removed. The entries are ordered and carry an optional depth, which is layout only: it changes no record, relation or other container. Navigation of the repository is the root container's entry order, with the entry named by identityInstanceId excluded, as a declared exception to the rule that position carries no role; navigation below a section still follows the part-of tree. Depth in a rendered document is the Container's declared depth for an arranged section and the part-of tree otherwise. The Container still holds no per-entry data beyond placement, so no layer is crossed and rfc-decision-0118e938 is neither amended nor superseded.

**Scope**: The Container schema's memberInstanceIds and rootInstanceIds properties and what they mean, the root container's role in navigation order, and where a renderer takes depth from. Does not change that a Container is a selection and nothing else, does not change identityInstanceId or anchorInstanceId beyond requiring them to name an entry, and does not touch the contains relation's role as the part-of tree.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Keep rootInstanceIds beside an ordered memberInstanceIds. Rejected by the owner: two membership lists, and an id could sit in both. Keep Rule [N+12] as the navigation rule and order only documents. Rejected: a presentational fact would stay derived from semantic edges, and the root container would carry two orders that must agree. Add a per-entry fold or visibility flag. Rejected by the owner: that is an editor mechanic and would have required declaring a layer crossing against rfc-decision-0118e938.

**Accepted Costs**: Navigation order now lives in the root container and no longer in the precedes edges: the 20 precedes edges between root-container members across three corpora serve no navigation purpose after migration and are kept by owner ruling, each repository free to prune them. Position carries a declared navigation role in the root container only, so a tool that reorders the root container's entries changes the sidebar. The section-to-container link moves to anchorInstanceId, which changes the container view (no roots-first prefix) and the nondeterministic last-wins link for 8 muSrs roots.

**Evidence**:
- the-greenman/srs#849 (RFC-043, accepted by the owner 2026-10-01; rulings recorded in the issue comments of that date)
- rfcs/rfc-043-container-outline-arrangement.md, Revision 10 (Change A to Change J, Conformance Rules [R1] to [R20])
- rfc-decision-0750c62f (superseded in part: consequences 1, 3 and 4 restated; the core stands)
- rfc-decision-0118e938 (a Container is a selection and nothing else; honoured, not superseded)
- rfc-decision-8aed3412 (successor filed with this record)
- srs#446 (explicit typing anchor, the positional-role defect this record does not reintroduce)

**Review Trigger**: Review if a consumer needs per-entry data beyond placement, which would be a layer crossing to rule on explicitly against rfc-decision-0118e938, or if the root container's declared navigation role proves to make reordering the sidebar unsafe for tools.


**Title**: A package requirement is keyed by the required package's id, with a SemVer compatibility constraint

**Status**: Accepted

**Decision Date**: 2026-10-02

**Decision Rationale**: rfc-decision-c8704763 kept package dependencies KEYED by namespace/name. A namespace and name are labels: a requirement keyed by them is satisfied by an unrelated package that reuses the labels and fails for the same package after a rename, and an editor declaring 'I need this package' (muDemocracy.org#242) needs a key that survives a rename. Every other pointer to a package (PackageRef.packageId, upstreamPackage.packageId, the bundle's packageId) already uses the package UUID, so keying the requirement by it is one concept fewer, not one more (Identity: identifier over label, rfc-decision-cce3c00e). Under rfc-decision-4431046e the position change is a refinement recorded as a successor rather than an edit. The owner ruled on 2026-10-02, in the RFC-044 review, to accept the change.

**Decision**: A package dependency (packageDependencies, DependencyRef) names the required package by its packageId, the package's own UUID, which is the key that decides satisfaction; namespace and name are kept as required display labels and never decide it. The constraint stays the one sanctioned package-layer form, a version rule on a lineage key: an installed version satisfies a requirement when it is in the requirement's compatibility band (same MAJOR; below 1.0 the same 0.MINOR; for 0.0.z the same release), is not a pre-release of a different release, and has equal or higher SemVer precedence. This supersedes only rfc-decision-c8704763's sentence 'Package dependencies are the one sanctioned constraint form: KEYED with a semver range, existing only at the package layer.' Its other rulings stand: the constraint form exists only at the package layer, and there is no fifth reference strength.

**Scope**: The key and the version rule of DependencyRef in package-manifest.json and package-bundle.json. Does not change the four reference strengths, PINNED dependencyRefs (definition References), PackageRef or upstreamPackage, and adds no range grammar.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Keep namespace/name as the key and add an optional packageId: rejected, it leaves two ways to match and a client would match by label until a rename. A version range grammar (^1.2.0, >=1 <3): rejected, a second grammar for no present need. No special treatment of 0.x: rejected by the owner, it lets 0.9.0 satisfy 0.1.0.

**Accepted Costs**: A package re-published under a new id (for example an RFC-003 subset export) is a different package for requirement purposes and a requirement must be re-pointed by hand. The 4 existing entries in tracked corpora (plus 2 in srs-rust test data) are repaired directly, with no dataModelRevision bump; an entry that cannot be resolved to one installed id is reported, never guessed.

**Evidence**:
- the-greenman/srs#855 (RFC-044, accepted by the owner 2026-10-02; owner rulings 1 to 9 in the RFC)
- rfcs/rfc-044-package-requirement-identity.md, Revision 4 (Changes A to E, Conformance Rules [R1] to [R12])
- rfc-decision-c8704763 (superseded in part: the package-dependency sentence)
- docs/schema/2.0/package-manifest.json and package-bundle.json $defs.DependencyRef
- srs-rust#1087 (reference implementation of the check)

**Review Trigger**: Review if a real case needs a requirement on alternatives or on an optional package, or if a deliberate re-publication under a new id becomes common enough that re-pointing requirements by hand is a burden.


**Title**: Attribution returns as one optional createdBy Actor on Record, Note and Relation, stamped by the implementation from the session actor

**Status**: Accepted

**Decision Date**: 2026-10-02

**Decision Rationale**: rfc-decision-16b20c56 fixed three constraints for any attribution mechanism in advance: optional, single-shaped, never authority, with a review trigger of agent-written content needing to be marked. rfc-decision-4f1e12e5 removed the Relation provenance fields, including createdBy, with the trigger that the attribution mechanism's return claimant would restore what it needed. That claimant arrived: the essay editor (muDemocracy.org#227) and the agent stewardship process must show which human or named agent wrote each record, note and link, and tell two agents apart. A field the writer fills in (an author field on a comment Type) is worth nothing, because any agent can write any name, it works only for the Types that declare it, and a Relation, which is closed, cannot have one. The only placement that means anything across actors is below content, in the instance envelope, written by the implementation from the session doing the writing. The owner ruled on 2026-10-02 (srs#850) that the creator alone is recorded, that the Actor kind stays ai, and that the schemas are closed so older binaries must refuse a corpus carrying the property instead of dropping it, which is a data-model revision.

**Decision**: Record, Note and Relation each gain one optional property, createdBy, holding an Actor: a kind of human or ai, a stable opaque id and an optional display name, the same shape everywhere and the same actor vocabulary as FieldMeta.source. The implementation sets it once, when a new instance is persisted, from the session actor its host supplies outside the request, and never from the request: a creation request that carries createdBy is refused. Every other operation preserves it exactly, and it is testimony, never authority: validity never depends on it, and an instance without it is unattributed, not invalid. The data model moves to revision 9, so an implementation that does not support revision 9 refuses a corpus carrying createdBy instead of reading or dropping it.

**Scope**: The createdBy property on Record, Note and Relation, the shared Actor shape and its single vocabulary with FieldMeta.source, the session-actor stamping and preservation rules, and the dataModelRevision 9 stamp (RFC-046 [R1] to [R13]). Does not restore the other removed Relation provenance fields (assertedBy, confidence, status, validFrom, validUntil), does not add createdBy to definitions, Containers or Compositions, does not record who last modified an instance, and does not make attribution authoritative: signatures and verified publishers remain the future verification design that rfc-decision-16b20c56 reserves.

**Governing Values**:
- integrity-of-provenance
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: An author field on the Types that need it. Rejected: it is self-asserted, covers only the Types that declare it, cannot exist on a Relation, and is a second attribution shape beside FieldMeta.source. createdBy plus updatedBy. Deferred: no consumer has asked, a single last-modifier slot loses every earlier modifier now that revisions are removed, and adding it later is additive and reuses the Actor shape. Actors as records, with createdBy holding an instance id. Rejected for now: every repository would need actor records before it could attribute anything, and the inline Actor can be linked to such records later by matching id. Restoring the full removed provenance set. Rejected: zero of 250 relations used it, and the return claimant needs the creator only. Letting a privileged caller supply createdBy. Rejected: any creation path that accepts a supplied actor is the forgery path this closes. No revision bump. Rejected: the schemas are closed, so every pinned binary would reject stamped files one by one or drop the field on rewrite with no corpus-level signal.

**Accepted Costs**: The revision-bump choreography: one srs-rust release with revision 9 support and the 8 to 9 registry entry, then one pin advance each in the spec render pin (build.417), srs-web (build.425) and muDemocracy.org (build.417); until then each of them refuses a migrated corpus as newer. A session with an actor is refused creating operations in a corpus that has not yet been migrated to revision 9, so the corpus must be migrated first. Attribution stays testimony: anyone with direct file access can write any createdBy, and an instance written by a session without an actor, an older tool or by hand is unattributed. Only the creator is recorded, not who last changed an instance.

**Evidence**:
- the-greenman/srs#850 (RFC-046, accepted by the owner 2026-10-02)
- rfcs/rfc-046-actor-provenance.md, Revision 6 (Change A to Change F, Conformance Rules [R1] to [R13])
- rfc-decision-16b20c56 (the attribution principle this applies)
- rfc-decision-4f1e12e5 (entry 1, the Relation provenance removal this answers)
- docs/schema/2.0/record.json, note.json and relation.json ($defs/Actor and createdBy)
- the-greenman/muDemocracy.org#227 (the consumer that needs per-instance authorship)

**Review Trigger**: Review when the verification or promotion design that rfc-decision-16b20c56 reserves arrives and attribution may become office rather than testimony, or when a consumer needs the last modifier of an instance and not only its creator.


**Title**: A whole-package export declares the embedded core package in dependencyRefs instead of carrying it

**Status**: Accepted

**Accepted Revision**: 10

**Decision Date**: 2026-10-03

**Decision Rationale**: RFC-003 Revision 9 required a bundled export to carry every definition reached by a followed reference. The first exporter (srs-rust#1210, srs-rust#663 owner ruling O2) omitted core definitions, because every repository embeds them (ADR-025), and wrote dependencyRefs as []. Mapped across the cells it touches (decision mode complex): Portability (preserve over recognize) is met by declaration, because core is substrate every implementation embeds and is identical by id and version everywhere, so naming a core definition preserves exactly what carrying it would. Attribution (stated over assumed) and the Water column (connection carried, never dropped) are met only if the dependency is stated, so every reached core version is listed in dependencyRefs. Reference (declared strength over convenient reach) is met because the closure still follows exactly the PINNED and LINEAGE sites. Identity (identifier over label) is met because the declaration is by id and version, and the Earth rule is untouched: two different definitions with the same id and version still stop the export. The owner ruled the compromise on 2026-10-03 (srs#869), folded as RFC-003 Revision 10.

**Decision**: A whole-package export does not carry definitions of the RFC-029 core package in its definition arrays, in either mode, and lists every core definition version reached by a followed PINNED or LINEAGE reference in dependencyRefs, one entry per id and version. The closure rule is unchanged; only what is carried differs. The exception covers core definitions reached from another package, never the source package's own: an export of the core package itself carries every definition its manifest lists. The bundled-mode clauses of Invariants 8, 15, 35, 36, 37 and 43 carry the same exception.

**Scope**: The definition arrays and dependencyRefs of a Package Bundle written by a whole-package export (RFC-003 [C1]), and the bundled-mode clause of the six Package invariants. Does not change the reference strengths, the standalone mode, or how a consumer installs a bundle.

**Governing Values**:
- portability
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Carry core definitions like any other (Revision 9 literal): rejected, it repeats the substrate in every bundle and makes every install deduplicate it, preserving nothing a consumer could lack. Omit core and write dependencyRefs as [] (srs-rust#1210 as merged): rejected, the dependency is assumed rather than stated and followed references are dropped (Attribution, Water). Let the exporter choose per call: rejected, two ways for one goal and two different bundles for the same package (Conformance, one way over many).

**Accepted Costs**: A bundled bundle is not self-contained for core definitions: a reader without the RFC-029 core package cannot install it, which no conforming implementation is. The six Package invariants gain an exception to their bundled-mode clause. Bundles written by srs-rust#1210 before srs-rust#1212 lands carry no core dependencyRefs and are re-exported.

**Evidence**:
- the-greenman/srs#869 (owner ruling O2 compromise, 2026-10-03)
- the-greenman/srs#857 (RFC-003 acceptance)
- rfcs/rfc-003.md, Revision 10 (Change C, [C1], Charter alignment geometry)
- docs/schema/2.0/package-bundle.json (mode description)
- the-greenman/srs-rust#1210 (first exporter), the-greenman/srs-rust#1212 (conformance)

**Review Trigger**: Review if an implementation can legitimately lack or differ in the RFC-029 core package (for example a core package with more than one version in use), or if a second package becomes substrate that every implementation embeds.


**Title**: Package upgrade overwrites a clean same-version definition before publication, and refuses it from the first public release

**Status**: Accepted

**Decision Date**: 2026-10-05

**Decision Rationale**: RFC-003 (readers paragraph) calls a definition with the same `id` and `version` but different content a "conflict" and specifies no resolution. muDemocracy's packages develop in place at v1 before publication (essay 1.4.0 and 1.5.0 changed v1 and v2 types in place), so `package upgrade` (srs-rust#1152) needs a rule for that case. The versioning cell prefers increment over edit (rfc-decision-2a1e1590), but at formation (charter axis 2-8, Evolution over Continuity, phase-bound) the same-version edit is the working practice and a refusal would block every upgrade of a package under development. The rule is therefore phase-bound: it overwrites now and sunsets to a refusal at the precommitted Continuity flip. The owner ruled on 2026-10-05.

Mode: complicated. The door is one-way for the CLI/MCP contract (`package upgrade`), so it is recorded as a decision, not an RFC; it adds no new normative meaning to an RFC's own surface.

**Decision**: RULE (phase-bound). When a package bundle carries a definition with the same `id` and the same `version` as an installed definition but different content, `package upgrade` overwrites the installed definition and refreshes the reference copy recorded at install if the installed definition still equals that reference copy; if the installed definition was edited locally (`conflictState: local-ahead`), it is a conflict, and the local edit is kept and the conflict is reported.

SUNSET. At the first full public release (charter axis 2-8, Evolution flipping to Continuity), the overwrite becomes a refusal: increment over edit.

SETTLED BY EXISTING RFCs, no change needed. Upgrade is in place in the same package boundary with the boundary version bumped (RFC-003). New definition versions install alongside old ones and old versions stay resolvable (RFC-014 R6). Records are never rewritten (RFC-014 R3). Definitions absent from the newer bundle are never deleted, only reported.

**Scope**: The behaviour of `package upgrade` (CLI and MCP) for a same-id, same-version definition whose content differs. Does not change RFC-003, RFC-014, the Package Bundle format, any schema under docs/schema/2.0/, or the versioning cell's rule for authored Field definitions outside this upgrade path.

**Governing Values**:
- shared-coherence
- practical-expression

**Project Phase**: formation

**Alternatives Considered**: (1) Refuse every same-version difference now (increment over edit). Rejected for formation: packages under development edit v1 in place and every upgrade would fail. (2) Always overwrite, including local edits. Rejected: it destroys a local edit silently. (3) Always keep the local copy. Rejected: a clean copy would never receive its upstream fix.

**Accepted Costs**: Until the sunset, a same-id, same-version definition can change content under an unchanged version, so a reader of the version number alone cannot tell two contents apart. The reference copy recorded at install is what makes the overwrite safe, and the conflict report is the only protection for a local edit.

**Evidence**:
- the-greenman/srs#890 (owner ruling and the request to record it)
- the-greenman/srs-rust#1152 (package upgrade, the implementation this decision gates)
- rfcs/rfc-003.md (readers paragraph: same id and version with different content is a conflict, no resolution specified; package upgrade in place)
- rfcs/rfc-014-import-tracking-package-binding.md (R3: records are never rewritten; R6: new versions install alongside old, old stay resolvable)
- rfc-decision-2a1e1590 (versioning cell: increment over edit)
- docs/charter/decision-compass.md, axis 2-8 (Evolution over Continuity, flips at the first full public release)

**Review Trigger**: Review at the first full public release, when axis 2-8 flips to Continuity and the overwrite becomes a refusal; or earlier if an upgrade overwrites a definition that had been edited without being detected as local-ahead.


**Title**: Identifier over label governs machine-facing outputs

**Status**: Accepted

**Decision Date**: 2026-10-08

**Decision Rationale**: Motivating case, 2026-10-08 (srs#907, srs-rust#1264). The engine computed diagnostic codes (CatalogDiagnostic.code, the srs-core *DiagnosticCode enums) and then flattened them into message text (format!("{}: {}", code, message) in validation.rs and catalog.rs). srs-web's groupDiagnostics was forced to group on raw message text, so 188 warnings could not be grouped into families. The codes already existed in seven spellings, and RFC-038 [R24] already required stable identifiers. The owner ruled that codes become a typed `code` field, in kebab case, with legacy schemes renamed and the prefix stripped from the message (srs-rust#1264). The preference was always meant to cover this; stating it on the operation plane closes the gap the case exposed. The owner approved recording it on 2026-10-08 as a small governance clarification.

**Decision**: The Identity cell preference "identifier over label" (rfc-decision-cce3c00e) applies on the OPERATION plane (core service -> adapters -> clients; rfc-decision-9ee14517), not only to stored data on the MEANING plane. Any fact a consumer acts on in a machine-facing output - to group, filter, suppress, branch, or link to documentation - is carried as a typed field with a stable identifier. Machine-facing outputs include diagnostics, CLI, WASM and MCP payloads, and errors. Human-readable text (message, notes, titles) is presentation: it may change freely and no consumer parses it. An identifier computed in the core and then interpolated into prose is a violation in the emitting layer; a client that matches on prose is a violation in the client. This is a clarification of the existing Identity preference, not a new cell preference: a thirteenth preference would duplicate "identifier over label" (Conformance: one way over many). The Description preference "one name over many" applies alongside it: one spelling per identifier.

**Scope**: Every machine-facing output of the core and its adapters (CLI, WASM, MCP), and every client that consumes them. Stored data on the meaning plane is unchanged: it was already governed by the Identity preference. The implementation-side rule is srs-rust ADR-048 (docs/adr/048-implementation-decision-rules.md), amended on branch adr/048-identifier-over-label-outputs. Refinable by successor decision per rfc-decision-4431046e.

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: A thirteenth cell preference for outputs (rejected: it would duplicate "identifier over label" and break one way over many). Leaving it as implementation practice in ADR-048 alone (rejected: clients outside srs-rust, such as srs-web, need the charter rule to judge prose matching as a violation).

**Accepted Costs**: Existing outputs that carry identifiers only in prose must be migrated to typed fields, and legacy code spellings renamed - a breaking change for any consumer that matched on the old text.

**Evidence**:
- srs#907 (2026-10-08)
- srs-rust#1264 (owner ruling: typed kebab-case `code` field, legacy schemes renamed, prefix stripped from the message)
- srs-rust validation.rs and catalog.rs: format!("{}: {}", code, message)
- srs-web groupDiagnostics grouping on message text (188 warnings ungroupable)
- RFC-038 [R24] (stable identifiers already required)
- rfc-decision-cce3c00e (the Identity preference this clarifies)
- rfc-decision-9ee14517 (the operation plane)
- srs-rust ADR-048 (implementation-side rule)

**Review Trigger**: A machine-facing output where a consumer genuinely needs to act on free text, or a second identifier spelling scheme appearing for one concept.


**Title**: The root container is stored in the container set; the manifest names it and holds no content

**Status**: Accepted

**Decision Date**: 2026-10-20

**Decision Rationale**: Keeping the root inline left two storage encodings of one construct: every container reader handled two forms, and every navigation edit was a write to manifest.json. Past the Continuity flip (axis 2-8) both encodings would be permanent. Tested against the decision compass, keeping the root inline passed only Reliability over Renewal, and only on cost; moving it passes Conformance (one way over many), Repository (catalog over circumstance: the manifest becomes a pure descriptor) and axis 2-8. It also removes RFC-051's only root special case.

**Decision**: The repository's root container is stored in the container set like every other container, and manifest.json names it by a required rootContainerId instead of carrying it inline. The root container keeps every role it has: it is the repository's identity object, and its entry order is the navigation order. manifest.json is authoritative for no content set. This supersedes, in part, rfc-decision-2fb87c1e: its exception "except for its inline root container" is withdrawn, and its position, that a repository's authoritative content is what its authoritative store reports, stands unchanged.

**Scope**: Where the root container is stored and how the manifest refers to it: manifest.json's container property (replaced by rootContainerId), RFC-013 [R1] and [R9], RFC-038 [R1], [R22], Change F and Change K, and every accepted rule naming manifest.container (read by RFC-052's reading rule). Does not change the root container's roles, its identity rule, or navigation order.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Keep the root inline in manifest.json. Rejected by the owner: two encodings, made permanent at the Continuity flip. Keep the property name container holding only an id. Rejected: one name with two shapes across revisions, and a rename is a migration either way (rfc-decision-628cf6c4). Compose with RFC-051 at one revision (precedent rfc-decision-86f49083). Rejected: the changes are independent and one combined migration is larger and harder to gate.

**Accepted Costs**: A breaking change at dataModelRevision 10: every manifest in every corpus changes (four first-party corpora, three fixtures, gallery.srsj; the four published governance seeds are migrated on load by the pre-load transformer), five srs scripts, a guard test, the metamodel generator (a new root_container_id Field, Field 165 retired) and clerk's render-handbook read manifest.container and change, and every implementation's manifest loader changes. Concurrent root edits now merge like any container's instead of conflicting by ruling.

**Evidence**:
- the-greenman/srs#941 (RFC-052, accepted by the owner 2026-10-20)
- the-greenman/srs#940 ruling 2 (owner, 2026-10-20: "worth the cost as long as this happens soon and is not lost")
- rfcs/rfc-052-root-container-in-container-set.md, Revision 4
- rfc-decision-2fb87c1e (superseded in part: the inline-root exception)
- the-greenman/srs-rust#1417 (the implementation)

**Review Trigger**: Review if a corpus needs repository identity to be readable from manifest.json alone, without the container set (for example a tool that reads only the manifest), which would be evidence for carrying a copy of the identity pointer in the manifest.


**Title**: A Container is stored as a directory of one-line entry files, so concurrent membership edits merge per entry

**Status**: Accepted

**Decision Date**: 2026-10-20

**Decision Rationale**: Under RFC-043 [R14] two branches that each add a member merge cleanly, but git merges the container file line by line and both appends collide at the end of one array. Measured over all four first-party corpora since 2026-08-21, 172 of 190 member edits were appends and 12 merges conflicted on a container file (correction 2026-10-20: first written as 13, which counted conflicted files, not merges). RFC-038 ruled for elimination in storage over mitigation in tools; this applies that ruling to the last shared array, before the Continuity flip (axis 2-8) makes the layout permanent. One-line files make every rename-paired merge a visible conflict rather than a silent misapplied edit.

**Decision**: At dataModelRevision 11 every Container is stored as a directory: a one-line head carrying its own fields, and one one-line file per entry naming the entry's container, its parent and a fractional-index key. The logical memberInstanceIds outline and every member operation's behaviour are unchanged; storage decides only what is written. A three-way merge is per path, and its result is the decoding of the merged files. Orphans and loops left by a clean merge are warnings with a deterministic decode, re-attached by repair. Keys come from one shared algorithm. This supersedes, in part, rfc-decision-0df19d60: its accepted cost that two writers who reorder one container conflict as a whole no longer holds, since conflicts are per entry; its position, that context order is declared on the Container, stands.

**Scope**: How a Container is stored and merged at revision 11: the directory layout, the entry file, the decoding, the write set of each member operation, the key algorithm, the per-path merge and the migration. Does not change the logical Container, the member operations' behaviour or inputs, or how conflicts are reported (RFC-010).

**Governing Values**:
- shared-coherence
- semantic-integrity
- portability

**Project Phase**: formation

**Alternatives Considered**: A merge driver implementing RFC-043 [R14] as tooling only: conforming, kept as the fallback, but conflict-freedom would depend on tool configuration and GitHub's server-side merge ignores it. Per-entry files keeping depth: a clean merge can break the outline. Order kept in the head: the shared file again. Records declaring their containers: two ways to declare membership. Sharding the array: reduces conflicts rather than eliminating them. git merge=union: produces invalid JSON. A sequence CRDT or LSEQ/Logoot: site identifiers solve ties that the instanceId tie-break already makes harmless. Detached entries as fatal errors (rejected: a routine merge would leave an unloadable repository) or tombstones (rejected: a second way to remove). Writer-chosen keys (rejected: the same edit would conflict across branches).

**Accepted Costs**: A breaking change at dataModelRevision 11: 101 container files holding 2,992 entries in the four first-party corpora, the four root containers, six fixture containers and two .srsj artifacts change shape, carried by a registry migration with deterministic keys; three srs scripts, one srs-vscode schema glob and one srs-web e2e test change. Any two concurrent edits to one container's head conflict, because a head is one line. A text merge can conflict where a per-path reading is clean (rename/delete, rename/rename), and three clean merges leave reported states (detached entries, a dangling pointer, a headless directory).

**Evidence**:
- the-greenman/srs#940 (RFC-051, accepted by the owner 2026-10-20; rulings 1-4 and seven review rounds in its comments)
- rfcs/rfc-051-per-entry-container-storage.md, Revision 13
- rfc-decision-0df19d60 (superseded in part: its merge-cost clause)
- the-greenman/srs-rust#1414 (the implementation)
- the-greenman/clerk#91 (the bridge, and the cutover replay)

**Review Trigger**: Review if detached entries (orphans, loops) are reported in more than occasional merges, which would be evidence for a merge driver or tombstones; or if container heads are edited concurrently often enough that one-line heads conflict in practice.


**Title**: The Address is core; `AttentionState` stays a cursor

**Status**: Accepted

**Decision Date**: 2026-10-30

**Decision Rationale**: Addressability and federation are foundational (owner). Cross-repository links are relations, and a core relation cannot rest on an optional extension. The cursor holds a pointer to an Address; it is not the Address (owner), as the concept record already says.

**Decision**: The Address moves to the core (Foundation group) with an optional `repositoryId`; `AttentionState` stays in `ext:addressability` unchanged.

**Scope**: Where the Address is defined (core, Foundation group, instead of ext:addressability), its repositoryId component, the optional containerId, and Address equality; AttentionState stays in ext:addressability unchanged.

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Keep the Address in ext:addressability (a core relation would rest on an optional extension). Merge the cursor into the Address (the concept record forbids merging them).

**Accepted Costs**: 14 records change for the move (Integration table, rows 1–14); `ext:addressability` narrows to the cursor; one tightening ([R0], `fieldId` needs `recordId`) with no stored data affected.

**Evidence**:
- the-greenman/srs#913 (RFC-049, accepted by the owner 2026-11-02)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 11, Decisions D1
- srs-programme conversation container ec40e5ab (the owner's words, 2026-10-30 to 2026-11-02)
- programme decision 31e9fd27 (federation returns, ratified 2026-10-16)

**Review Trigger**:
1. Step 2's relation needs an Address the union cannot express, such as a definition (Type, Field) in another repository, which no space covers. *Checked at:* the cross-repository relations RFC.
2. A core construct needs a cursor, not an Address, to cross repositories. *Checked at:* the cross-repository relations RFC and any conversation-layer RFC.
3. The cursor turns out unusable without parts of the Address it no longer gets from its extension. *Checked at:* srs-rust's `attention_service.rs`, the one implementation of `AttentionState`, when it is next changed.


**Title**: One registry, grown from the existing `ext:registry` catalog (option B)

**Status**: Accepted

**Decision Date**: 2026-10-30

**Decision Rationale**: Packages face outward and repositories inward (*Uses*), but both need an identity to resolve to a place through an entry someone vouches for, so the rules are written once. What differs is per kind or per document. Growing the shipped catalog keeps what exists (against option A, which discards and re-adds it) and avoids two catalogs for one goal (against option C). `kind` is required, not defaulted, so no permanent "absent means package" rule is locked in; the one-time migration ([R9]) carries old catalogs forward instead.

**Decision**: There is one registry mechanism. Its document is the `Registry` that `ext:registry` already defines and srs-rust ships. Every entry states `kind` and carries a `locator` in the charter's LOCATOR shape; catalog fields are optional and resolve nothing. Today's entry becomes the `package` kind, its `downloadUrl` renamed `locator` by migration; this RFC adds the `repository` kind. Subscription to updates is binding (RFC-047), never part of the registry.

**Scope**: The registry mechanism: one ext:registry catalog of entries by kind (package, repository), its document shape, identity, LOCATOR locators, registryRevision, per-entry failure and the rename of downloadUrl to locator. Not package distribution or binding (RFC-047).

**Governing Values**:
- shared-coherence
- evolution

**Project Phase**: formation

**Alternatives Considered**: Option A, a new minimal registry document replacing the shipped catalog (discards and re-adds the package catalog). Option C, a repository directory beside the catalog (two catalogs for one goal).

**Accepted Costs**: The seven changes listed under Change B: six in srs-rust and its mirrors (registry types, per-entry parsing, `registry get` as discovery, the URI parser's code and case, the WASM registry bindings, `DocumentAddress`) and one srs documentation page (`srs-usage.md`), with payload schemas mirrored in srs-vscode; `registryId` stays as inert optional metadata; one document shape serves a public catalog and a private list.

**Evidence**:
- the-greenman/srs#913 (RFC-049, accepted by the owner 2026-11-02)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 11, Decisions D2
- srs-programme conversation container ec40e5ab (the owner's words, 2026-10-30 to 2026-11-02)
- programme decision 31e9fd27 (federation returns, ratified 2026-10-16)

**Review Trigger**:
1. **The shared rules bend per kind.** The `package` kind (RFC-047) or a later kind needs an exception to more than one shared rule: identity unique within a kind, per-entry failure, label never resolves, LOCATOR shape, one deterministic form. Then split into separate catalogs that share an entry convention. *Checked at:* RFC-047's review.
2. **Private settings need a place in the document.** The operator's repository list needs content that must never be published (credentials, tokens, private per-machine options). Then public catalogs and private lists get separate document roles that keep the entry core. *Checked at:* srs-rust#683's implementation and the first `remote` repository entry.
3. **Subscription leaks in.** Binding needs subscription state (last-seen version, update policy) stored in registry entries. Then "the registry says where, binding says whether to follow" is wrong. *Checked at:* RFC-047's review.
4. **Catalogs we must read omit `kind`.** Registries outside our control that we must consume carry entries without `kind` at `registryRevision` 1 or above. Then requiring `kind` was wrong and a default is needed. *Checked at:* the first external catalog consumed.
5. **A document-level field is needed per kind.** A published repository catalog needs document metadata a package catalog cannot carry, or the reverse. *Checked at:* the first published repository, which is also the trigger to reopen srs#218.
6. **Generality nobody uses (soft).** A year after acceptance, no registry holds more than one kind and no tool reads more than one: stop extending the generic core, do not undo it. *Checked at:* a review scheduled in the srs-programme roadmap when this RFC is accepted.


**Title**: `srs://` stays tooling

**Status**: Accepted

**Decision Date**: 2026-10-30

**Decision Rationale**: The main form of a cross-repository link is a relation (owner), so the stored form is Address components. The resource paths change often (ADR-037 carries 18 amendments since July 2026, several adding resource paths: `type/`, `tree`, `agent-index`, `context/`). A string rule can be added later at little cost; removing one breaks emitters.

**Decision**: The spec defines no string form for an Address; `srs://` remains srs-rust tooling (ADR-037 §6); srs#218 stays parked.

**Scope**: Whether the specification defines a string form for an Address: it does not; srs:// stays implementation tooling.

**Governing Values**:
- practical-expression
- evolution

**Project Phase**: formation

**Alternatives Considered**: Specify the repository segment of srs:// strings (Revision 3). Specify a full canonical serialization (locks a path list amended 18 times since July 2026).

**Accepted Costs**: No standard string to paste into prose; agents may still guess malformed strings (finding bbe9faf9, `srs://default/…`), which [R8] answers with `not-in-boundary`.

**Evidence**:
- the-greenman/srs#913 (RFC-049, accepted by the owner 2026-11-02)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 11, Decisions D3
- srs-programme conversation container ec40e5ab (the owner's words, 2026-10-30 to 2026-11-02)
- programme decision 31e9fd27 (federation returns, ratified 2026-10-16)

**Review Trigger**:
1. A repository is published and its elements need public URLs. *Checked at:* the first published repository.
2. Links start being stored as strings inside field content across repositories. *Checked at:* the cross-repository relations RFC, which must say why a relation does not cover such a link.
3. Two implementations need to exchange `srs://` strings and disagree on them. *Checked at:* the first second implementation of the MCP surface (srs-web's browser MCP shares srs-mcp-core today, so it does not count).


**Title**: At most one copy of a repository per boundary

**Status**: Accepted

**Decision Date**: 2026-10-30

**Decision Rationale**: Splitting work off is a slice, which already mints a new id and records its origin. Two repositories sharing an id are clones or worktrees: the same repository at another version, which a re-id rule would mis-model as a different repository.

**Decision**: A clone keeps its source's `repositoryId`, so only one of them can be a boundary member; no re-id rule is added.

**Scope**: Copies of one repository in a boundary: at most one, because a clone keeps its repositoryId; no re-id rule.

**Governing Values**:
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: A re-id rule giving a diverged copy a new id (mis-models a worktree, which is the same repository at another version).

**Accepted Costs**: Listing a worktree and its main checkout in one registry makes both entries fail ([R4]), so neither is reachable; if one is the default, the implementation reports that its default has no usable entry. Each needs its own registry or process.

**Evidence**:
- the-greenman/srs#913 (RFC-049, accepted by the owner 2026-11-02)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 11, Decisions D4
- srs-programme conversation container ec40e5ab (the owner's words, 2026-10-30 to 2026-11-02)
- programme decision 31e9fd27 (federation returns, ratified 2026-10-16)

**Review Trigger**:
1. The owner or an agent regularly needs a worktree and its main checkout in one session. *Checked at:* srs-rust#683's first use with worktrees (`scripts/wt`), and any friction finding filed against it.
2. Forks that diverge but are not slices need to coexist with their source in one boundary. *Checked at:* the first such fork.


**Title**: A repository declares no boundary and no neighbours ([R2])

**Status**: Accepted

**Decision Date**: 2026-10-30

**Decision Rationale**: A repository that lists its neighbours stops being complete on its own, and every repository would carry facts that belong to whoever assembled the boundary. The rule's two halves keep references open: naming another repository by id (an Address, a binding, a slice origin) is allowed; only declaring membership, and taking locators from content, is not. Revision 3's "MUST NOT name another repository's id" would have forbidden step 2's relations, and a version forbidding any locator in content would have invalidated `rfc-decision-1e5df0d9`, which links into muSrs.

**Decision**: In the owner's words: a repository does not declare which boundary it belongs to or who its neighbours are.

**Scope**: What a repository may say about other repositories: no boundary membership and no locators; references by id stay allowed.

**Governing Values**:
- portability
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Neighbours declared in each repository's manifest (content depends on neighbours; each repository vouches for others). Forbidding any other repository's id (would forbid cross-repository relations).

**Accepted Costs**: A repository cannot say "my research lives over there"; the operator's registry says it.

**Evidence**:
- the-greenman/srs#913 (RFC-049, accepted by the owner 2026-11-02)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 11, Decisions D5
- srs-programme conversation container ec40e5ab (the owner's words, 2026-10-30 to 2026-11-02)
- programme decision 31e9fd27 (federation returns, ratified 2026-10-16)

**Review Trigger**:
1. Declared mirrors (Change C) need more than an origin, such as a standing subscription to the origin with a locator, which would be a declaration of a neighbour. *Checked at:* the mirrors RFC.
2. RFC-047's bindings need a locator inside the manifest, not just a source id. *Checked at:* RFC-047's review.
3. Repositories published for others need to advertise related repositories. *Checked at:* the first published repository.


**Title**: Writes are routed to one repository; entries can be read-only

**Status**: Accepted

**Decision Date**: 2026-11-02

**Decision Rationale**: The point of the registry is one server that handles a set of known repositories (owner): reading and writing through one interface answers SP-87 ("an agent works in one repository at a time") fully, where W2 would half-solve it. Some of those repositories are copies of external reference repositories that must not be changed (owner), so read-only is needed now, per entry, as the operator's statement about the server. W3 would let the implementation lead the spec, and would leave a write naming another repository free to land in the default.

**Decision**: An implementation may route a write by `repositoryId` to any repository in its boundary, as an ordinary write to that one repository under its own contracts; a `repository` entry may be marked `readOnly`, and writes to it are refused. No access control beyond that flag.

**Scope**: Writes through an implementation serving several repositories: routed to one named repository, refused when not routed, and never made to a read-only entry. Not access control.

**Governing Values**:
- practical-expression
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: W2, writes only to the default repository (half-solves SP-87). W3, the specification stays silent (the implementation would lead the specification).

**Accepted Costs**: The registry becomes the list of repositories the server can change, not only read; protection against an unintended write is one flag the operator must remember to set; nothing distinguishes one client from another.

**Evidence**:
- the-greenman/srs#913 (RFC-049, accepted by the owner 2026-11-02)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 11, Decisions D6
- srs-programme conversation container ec40e5ab (the owner's words, 2026-10-30 to 2026-11-02)
- programme decision 31e9fd27 (federation returns, ratified 2026-10-16)

**Review Trigger**:
1. A write lands in a repository the operator did not mean to change despite the flag (for example, a reference copy listed without `readOnly`). Then consider read-only as the default for some locator modes, or for repositories whose origin is elsewhere. *Checked at:* srs-rust#683's use, and the first friction finding against it.
2. Different clients of one server need different rights to the same repository. That is access control (IAM), out of scope here and far off (owner); it would arrive as its own RFC, and the flag would become one of its rules. *Checked at:* the first shared (multi-user) server.
3. A write needs to change two repositories together. Then "no write spans two repositories" is the wrong boundary. *Checked at:* the cross-repository relations RFC.


**Title**: A heading level the renderer skips has one correct treatment: outline continuity applies unconditionally, with no per-Composition switch

**Status**: Proposed

**Decision Date**: 2026-11-02

**Decision Rationale**: A skipped heading level has one correct treatment, so a switch would add a second way to decide a settled question (Conformance, one way over many, rfc-decision-cce3c00e), and an author who forgets the switch ships the broken outline; Revision 11 reasoned the same way for duplicate headings. The opt-in alternative's one advantage, byte-identical output for existing Compositions, buys nothing a reader needs: the gap it preserves is the defect. The owner ruled on 2026-11-02, keeping the door open rather than building it: "We will review a configuration option if we find that we need more control later."

**Decision**: Outline continuity (RFC-001 Rule [N+39]) applies to every Composition: a heading is rendered one level deeper than the nearest heading actually emitted above it, so an untitled section leaves no gap. There is no opt-in or opt-out property. A per-Composition configuration option is reviewed only when a case is found that needs more control than the rule gives.

**Scope**: How a renderer assigns heading levels when a section emits no heading of its own (RFC-001 Change F, Rule [N+39], amending Rule [N+2]). Does not change depthOffset (minimum 0), Rule [N+4b], the field-label rule or any record. Does not decide RFC-042 [R23] for nested untitled sections, which stays open.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (b) unconditional continuity rule (chosen). Opt-in Composition property: existing output byte-identical, but a second way to decide level skipping, and a forgotten switch ships the gap. (a) Negative depthOffset: cannot show the document title, renders titled sections beside it, asks the author to restate in a number what the renderer knows, and changes a schema minimum. A synthetic heading for the untitled section: invents text no record carries. Do nothing: agent pages keep an H1 then H3 with no H2.

**Accepted Costs**: Every Composition with an untitled section and per-record headings changes its output (those headings rise one level): the six semanticops.com page Compositions today; muDemocracy.org and other downstream packages are not yet audited, and the audit is part of the implementation. Nothing becomes invalid, no record changes, no dataModelRevision change.

**Evidence**:
- the-greenman/srs#991 (RFC-001 Revision 12 Draft; the owner's ruling recorded as Revision 13)
- rfcs/rfc-001.md, Change F and Open Question 3
- the-greenman/srs#911 (the question, SP-82)
- decision 444121a6 (RFC drafting authorised)

**Review Trigger**: Review a per-Composition configuration option if a case is found that needs more control than the continuity rule gives, for example an author who needs a level skipped on purpose; the case is the evidence for that revision.


**Title**: A Field's id travels in the outputs clients already receive

**Status**: Accepted

**Accepted Revision**: 6

**Decision Date**: 2026-11-05

**Decision Rationale**: `rfc-decision-b2ff7c91` requires identity in machine-facing outputs, and one mechanism beats two (Conformance: one way over many). A separate read would add a second way to the same goal and leave each client calling once per Type and combining results. The reversal of RFC-039's retirement of the keyword is explicit and named, which axis 5-11's boundary clause requires of a renewal. Records stay keyed by `Field.name`.

**Decision**: An implementation reports each Field's id beside its name in the authoring projection, as the annotation keyword `x-srs-field-id`, so no client needs a separate read to learn it.

**Scope**: The authoring projection in every implementation. Not the validation projection, the RFC-035 emitter, stored Records, or any other `x-srs-*` keyword.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Do nothing: clients see names only, and `b2ff7c91` stays unmet in these outputs. A separate `(typeId, typeVersion, name) -> fieldId` read plus facets listing contributing Types: the schema stays free of the keyword, closest to RFC-039, at the cost of a second mechanism and one call per Type per view. In-place ids now with that read added later as a convenience: still open, and adding it needs a new decision.

**Accepted Costs**: About 58 bytes per schema property. Every implementation must report ids. `x-srs-field-id` becomes the first `x-srs-*` keyword registered outside the validation projection, so srs#366's later registry inherits its name and placement, and removing it would need a supersession. This settles in practice that the authoring projection serves SRS-aware clients while the validation projection stays plain.

**Evidence**:
- the-greenman/srs#998 (owner answers 2026-11-05 19:42 UTC; owner acceptance 2026-11-05)
- rfcs/rfc-053-field-id-beside-field-name.md, Revision 6
- the-greenman/srs-web#547 (D6 follow-up: 'Ask the engine for field ids')
- programme decision 6b5e2810 (authorised the RFC)

**Review Trigger**:
1. Agents keep reading a schema or running a find only to learn one field's id. *Checked at:* srs-context friction records and the first MCP use after implementation; then add the Record-only read.
2. A third-party consumer cannot take the keyword, for example under strict schema validation. *Checked at:* srs#366, when it leaves parked.
3. srs#366 rules on keyword placement in a way this keyword contradicts. *Checked at:* srs#366.
*Done its job:* srs-web restores "Tell apart by" with no client matching on names.


**Title**: A field facet is one Field

**Status**: Accepted

**Accepted Revision**: 6

**Decision Date**: 2026-11-05

**Decision Rationale**: Grouping is an act `rfc-decision-b2ff7c91` requires to be done by identifier. A facet keyed by a label still counts by the label even with ids beside it, so a client cannot show honest counts for a Field it chose by id.

**Decision**: An implementation that reports per-field facets makes each facet correspond to exactly one Field id, carrying `fieldId` beside the `field` name.

**Scope**: Per-field facets under `ext:discovery`, where an implementation reports them. Eligibility, caps and value ordering stay implementation-defined, decided per Field. No shape is added to `discovery.json`.

**Governing Values**:
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Do nothing: facets stay merged by name with no id. One facet per name with a list of `fieldIds`: counting is unchanged, but there are no per-id counts where a name is shared.

**Accepted Costs**: The meaning of a field facet changes for any reader. One closed name (`kind`, in srs-programme) splits across the first-party corpora, a mixed shared name gains a facet, tied facets reorder, and under a cap one more facet may be cut. No first-party client reads field facets today.

**Evidence**:
- the-greenman/srs#998 (owner answers 2026-11-05 19:42 UTC; owner acceptance 2026-11-05)
- rfcs/rfc-053-field-id-beside-field-name.md, Revision 6
- the-greenman/srs-web#547 (D6 follow-up: 'Ask the engine for field ids')
- programme decision 6b5e2810 (authorised the RFC)

**Review Trigger**:
1. Clients keep merging split facets back together by label. *Checked at:* srs-web#547's implementation and the next client to read field facets.
2. The split pushes useful facets past an implementation's cap. *Checked at:* srs-rust's `find` when next changed.
*Done its job:* a client offers a per-Field choice with honest counts.


**Title**: A LINEAGE reference resolves to the highest installed version

**Status**: Accepted

**Accepted Revision**: 4

**Decision Date**: 2026-11-13

**Decision Rationale**: LINEAGE was made version-independent so a definition can evolve without re-versioning its referrers (rfc-decision-c8704763, RFC-008); only the newest installed version serves that purpose. Several installed versions are a legal state (RFC-003 [C1], RFC-014 [R6]), so some rule must choose, and Conformance's one way over many rules out per-site or per-implementation choices. srs-rust had already diverged by definition kind (Views highest, Fields, Vocabularies and Lifecycles first-loaded).

**Decision**: Where the effective package set holds more than one version of the definition a LINEAGE reference names, the reference resolves to the highest `version`, at every LINEAGE site and for every use (validation, rendering, type dispatch, discovery, Protocols). Load order, the referrer's package, package SemVer and lifecycle state never decide it.

**Scope**: Every LINEAGE site of the Package export reference sites table, in every installed definition including superseded ones reached through a PINNED reference. PINNED, KEYED and LOCATOR references are unaffected; existence and identity-conflict rules are unchanged. No schema change.

**Governing Values**:
- semantic-integrity
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Forbid more than one installed version of a LINEAGE target (rejected: the state is legal and needed); prefer the referrer's own package (does not settle the essay case, where one package lists both versions); a rendering-only rule (leaves validation, the larger consequence, open); a repository-level version pin (a second mechanism for what PINNED serves); rank by the carrying package's SemVer (a definition's identity is its own id and version).

**Accepted Costs**: A new version is live everywhere at once: a Vocabulary or Lifecycle version that drops an entry invalidates existing values, and a Field version that changes its contract re-validates every record of every Type assigning it, including records whose Type version is pinned. Keeping an old behaviour needs a new id.

**Evidence**:
- the-greenman/srs#1029 (owner acceptance 2026-11-13)
- rfcs/rfc-055-lineage-version-resolution.md, Revision 4
- the-greenman/srs-rust#1648, #1651, #1658 (the essay image-paragraph-view case)
- Invariant I-155

**Review Trigger**:
1. A package needs an installed lower version to stay in force for a LINEAGE site; that is evidence for a strength change at that site, not for a second resolution path. 2. The Field-contract follow-up (RFC-055 Open Question 1) is decided; re-read the accepted costs against it.


**Title**: A portable query filter has an exact result set

**Status**: Accepted

**Accepted Revision**: 8

**Decision Date**: 2026-11-22

**Decision Rationale**: Portability is the point of the standard query: a Composition section or an agent query must select the same records on every implementation, and shared `exactMatch` fixtures can only prove a filter whose answer is exact. Ranked or approximate recall is already allowed, as extra recall on the content side, so nothing useful is lost by keeping it out of the portable filters. This was the line RFC-056 chose its tests by; recording it binds the next RFCs on srs#726 (relation selection, grouped sections).

**Decision**: A predicate enters the portable `DiscoveryQuery` only if the repository's content alone defines its result set exactly, so that every conforming implementation returns the same set. Ranking, stemming and similarity stay outside it, behind the `DiscoveryIndex` seam (RFC-012 [R3]/[R4]).

**Scope**: The predicates of `DiscoveryQuery` (`ext:discovery`), and so every Composition section that consumes it. Not implementation search features outside the query.

**Governing Values**:
- portability
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Core plus named optional profiles for costly exact predicates (OData conformance levels, CMIS capabilities): deferred to the relation RFC, where it would be weighed against rfc-decision-43249f53. Everything required, including approximate predicates: results would differ by implementation. Leave the line unrecorded as RFC-056's working rule only.

**Accepted Costs**: A useful approximate predicate (vector similarity, stemmed match) can never be a portable filter; a persisted artefact that wants one must depend on an implementation extension. Every new portable predicate must come with exact conformance scenarios.

**Evidence**:
- the-greenman/srs#1044 (owner rulings and acceptance, 2026-11-22)
- rfcs/rfc-056-discovery-field-filters.md, Revision 8
- the-greenman/srs#726 (research comment 2026-11-21)

**Review Trigger**: A real use needs a persisted artefact (a Composition section, a saved index) to select by an approximate predicate, and declaring an implementation extension cannot serve it. *Checked at:* the vector-path ruling (srs#726 question 6) and each later RFC adding a DiscoveryQuery axis.


**Title**: Discovery queries stay flat

**Status**: Accepted

**Accepted Revision**: 8

**Decision Date**: 2026-11-22

**Decision Rationale**: Every real-use question reported on srs#726 fits a flat conjunction with value lists. A boolean expression language makes every implementer carry a full evaluator and multiplies conformance cases (OData's `$filter`, required even at its minimal level). Flat queries keep fixtures enumerable and keep a query readable as a list of conditions.

**Decision**: A `DiscoveryQuery` stays a conjunction of filters. OR appears only as a list of values inside one filter (as `lifecycleStates` and `in` do), and exclusion only as a per-filter test (as `excludeLifecycleStates` and `notIn` do). There are no nested boolean expressions.

**Scope**: The shape of `DiscoveryQuery` (`ext:discovery`), including axes added by later RFCs.

**Governing Values**:
- shared-coherence
- practical-expression

**Project Phase**: formation

**Alternatives Considered**: A general boolean expression (`and`, `or`, `not`, nested). Flat now with boolean trees named as a later optional profile. Leave each RFC to choose its own shape.

**Accepted Costs**: "kind is email OR status is draft" cannot be asked in one query; a reader runs two queries and unions them. "Not archived, or no status" likewise takes two queries.

**Evidence**:
- the-greenman/srs#1044 (owner rulings and acceptance, 2026-11-22)
- rfcs/rfc-056-discovery-field-filters.md, Revision 8
- the-greenman/srs#726 (research comment 2026-11-21)

**Review Trigger**: A real use that cannot be expressed as two queries. *Checked at:* each RFC that adds a DiscoveryQuery axis.


**Title**: Numeric ranges enter discovery without a real-use case

**Status**: Accepted

**Accepted Revision**: 8

**Decision Date**: 2026-11-22

**Decision Rationale**: The owner directed it (2026-11-22). A numeric range reuses everything date ranges already need: the bound shape, open ends, empty ranges and the misfit checks. Leaving it out made the datatype table inconsistent, since an exact integer could be asked for but not "between". `date-time` stays out, because it needs a new rule (the timezone) that has no case to test it against.

**Decision**: `range` on `integer` and `number` Fields enters `DiscoveryQuery` without a real-use case, as a deliberate exception to rfc-decision-4f1e12e5's evidence-shaped rule.

**Scope**: RFC-056's numeric `range` test only. It sets no precedent for other features without evidence.

**Governing Values**:
- practical-expression
- evolution

**Project Phase**: formation

**Alternatives Considered**: Leave numeric ranges out until a real use asks (RFC-056 Revisions 1 to 4). Add `date-time` ranges at the same time.

**Accepted Costs**: One more comparison every implementation must carry, with exact decimal comparison, before any repository has used it.

**Evidence**:
- the-greenman/srs#1044 (owner rulings and acceptance, 2026-11-22)
- rfcs/rfc-056-discovery-field-filters.md, Revision 8
- the-greenman/srs#726 (research comment 2026-11-21)
- rfc-decision-4f1e12e5

**Review Trigger**: No repository, Composition or agent query uses a numeric range by the time RFC-012 next changes revision: that revision proposes removing it.


**Title**: An axis is read at three levels: the axis, its poles, and the motion between them

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: The grid decision names the axes and gives each a default pole and a boundary clause. It does not say that the axis itself can hold a property. On 2026-11-29 the owner pointed to the markers work in muDemocracy, where some properties are based on an axis and not on a pole, and asked for the capabilities to be read from the six axes with poles and motion. Several defects found in the container design were one mistake: a property of the axis stored on a pole. The cell-by-cell placements in the three inventories are a first reading and are not adopted by this record.

**Decision**: Cell: Conformance (Air, systemic). Mode: complicated. Refines rfc-decision-cce3c00e. An axis of the Pattern Grid is read at three levels: the axis, its two poles, and the motion between them. The motion is which pole governs by default and when the other pole governs instead. Some properties belong to the axis and not to either pole. No cell name, preference, default pole or boundary clause changes.

**Scope**: How an axis of the grid is read, in the compass and in review. Governance of this repository only: no schema, record format, conformance rule or spec text changes. It places no construct in a cell.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Keep two levels, poles and a default. Rejected: a property that sits between two poles then has to be forced onto one of them. (2) Add the axis objects found so far as a fixed list. Rejected: the list is a first reading; the rule is the reading, not the list.

**Accepted Costs**: One more thing to hold in mind when reading an axis. Which properties are of the axis is judged by a reviewer; no check is added.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'Capabilities are read from the grid: three axes in two contexts, poles and motion' (2026-11-29)
- 'Containers and sections: one model' (design, version 7, approved 2026-11-29), part M, attached to srs-programme finding a0051778 (M2, M5)
- Pattern Grid inventories of the Cardinal, Fixed and Mutable lines (2026-11-29), attached to srs-programme finding a0051778
- rfc-decision-cce3c00e (the grid decision this refines)

**Review Trigger**: Review when a property is found that fits none of the three levels, or when two reviewers place the same property at different levels.


**Title**: The six axes are three, each applied in two contexts

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: The owner asked for one more check before building on six axes: whether the six are three applied in different contexts. The check held. It follows from the grid as ruled, where modality is constant on the diagonals. Naming it lets a reader compare the two axes of one modality and expect the same kind of motion on both.

**Decision**: Cell: Conformance (Air, systemic). Mode: complicated. Refines rfc-decision-cce3c00e. Opposite cells of the Pattern Grid share a modality, so the six axes are three: Cardinal, Fixed and Mutable. Each appears once on the Fire-Air diagonal and once on the Earth-Water diagonal. Cardinal is Versioning-Reference and Attribution-Repository. Fixed is Succession-Conformance and Identity-Assertion. Mutable is Description-Governance and Containment-Portability. The six axis preferences stand as they are.

**Scope**: How the six axes are grouped when the grid is read. It changes no axis, no default pole and no boundary clause, and it does not say that the two axes of one modality must have the same preference.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Leave the six axes as six. Rejected: the pairing is already in the grid and was found useful by three inventories, one for each modality. (2) Replace the six axis preferences with three. Rejected: nothing shows that the two contexts share a preference, and that would change the grid decision's position.

**Accepted Costs**: A reader may take the pairing to mean more than it says and carry a boundary clause from one context to the other. The three hinges the inventories found, one for each modality (the package boundary, the superseded obligation, meta), are observations and are not made rules here.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'Capabilities are read from the grid: three axes in two contexts, poles and motion' (2026-11-29)
- 'Containers and sections: one model' (design, version 7, approved 2026-11-29), part M, attached to srs-programme finding a0051778 (M2)
- Pattern Grid inventories of the Cardinal, Fixed and Mutable lines (2026-11-29), attached to srs-programme finding a0051778
- rfc-decision-cce3c00e (the grid decision this refines)

**Review Trigger**: Review if a proposal needs an axis that is not one of the three, or if the two contexts of one modality are found to move in opposite ways.


**Title**: Neighbours: the main boundary is with the next cell in the sequence, and blurry placements are recorded

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: The grid decision's cell check asks which cell a proposal lands in and treats landing in no cell as a finding. It says nothing about a thing that sits at an edge. The owner's words on 2026-11-29: the edges are blurry, some elements can exist in adjacent domains depending on how they are viewed, positions are checked relative to what else is placed in a domain, and it is all right to be uncertain at the edge. The inventories then recorded each placement as firm, leaning or open, with a neighbour. The cell-by-cell placements in the three inventories are a first reading and are not adopted by this record.

**Decision**: Cell: Conformance (Air, systemic). Mode: complicated. Refines rfc-decision-cce3c00e. The main boundary of a cell is with the cells next to it in the sequence. Neighbours of other kinds are named as that kind: same element, same modality, same level, or the opposite cell. Blurry placements are expected. A thing is placed relative to what else is in the cell, with a confidence and its neighbour recorded, and the placement is revisited.

**Scope**: How a placement in the grid is made and recorded. It does not change the cell check: a proposal that lands in no cell is still a finding against the grid. It adopts no placement.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Require one certain cell for everything. Rejected: it forces a false answer at an edge, which is the premature classification the decision modes already warn against. (2) Allow a thing to be in two cells. Rejected: a placement with a named neighbour says the same and still gives one place to look.

**Accepted Costs**: Placements will move, and work that relied on a moved placement must be read again. A recorded confidence can become a way to avoid deciding.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'Read the weird bits as signals; bake the work into spec and tools; sort the clean-up' (2026-11-29)
- Pattern Grid inventories of the Cardinal, Fixed and Mutable lines (2026-11-29), attached to srs-programme finding a0051778
- rfc-decision-cce3c00e (the grid decision this refines)

**Review Trigger**: Review when a placement recorded as open has stayed open through two reviews, or when a neighbour kind is needed that is not one of the five named.


**Title**: The axis test: a property belongs to a pole, to the object between two poles, or to the motion

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: The container design found four defects that were one mistake, a property of the axis stored on a pole: a Composition naming a container, a parent listing its child containers, a section carrying its own order number, and a value of one use stored on the reused part. The cell check and the layer test did not catch any of them. The owner approved the plan that carries this test on 2026-11-29. The name axis test is used because the compass already calls the level test of rfc-decision-c20fcff8 a placement test.

**Decision**: Cell: Conformance (Air, systemic). Mode: complicated. Refines rfc-decision-cce3c00e. The axis test is a third review test, asked of every proposal beside the cell check and the layer test: does this property belong to a pole, to the object that sits between two poles (an outline entry, a relation, a document part, a field row), or to the motion?

**Scope**: Review of proposals: the compass and the RFC review stage. It is a test and binds nothing by itself. It adds no automated check and does not rule on any existing construct.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Fold the question into the layer test. Rejected: the layer test asks what sits on what; this asks where between two things a property lives. (2) Automate it. Rejected for now: one automated case exists (a container id inside a Composition) and the general question needs a reviewer.

**Accepted Costs**: Reviewers must learn one more test. It is judged by a reviewer, so it can be cited without being honoured, the hard-to-verify kind the 2026-08-23 observability-pressure audit warns about. One case is kept on a pole on purpose (a container's home, stored on the child), so the test has a known exception that must be explained each time.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'Four rulings on the consistency work: wider scope, the flip, form and function, the container as a fractal' (2026-11-29)
- Working paper 'Signals, tests and clean-up' (2026-11-29), attached to srs-programme finding a0051778 (M5 and section 4)
- 'Containers and sections: one model' (design, version 7, approved 2026-11-29), part M, attached to srs-programme finding a0051778 (M5)
- rfc-decision-cce3c00e (the grid decision this refines)
- rfc-decision-c20fcff8 (the level test, a different question)

**Review Trigger**: Review when two reviewers reach different answers on the same property, or when a second property is kept on a pole on purpose.


**Title**: The same-form check: a capability has one definition, and the same form at every level

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: The owner on 2026-11-29: a set of capabilities is being reproduced in different ways in different areas because they were never identified directly, and there should be a growing consistency about the way the same capability is applied. The three inventories measured it: each capability has 8 to 11 forms. Order, for one, is a number in three places and a position in a fourth. The Conformance preference, one way over many, covers two mechanisms for one goal; this check applies it to one capability at several levels.

**Decision**: Cell: Conformance (Air, systemic), one way over many. Mode: complicated. Refines rfc-decision-cce3c00e. The same-form check is asked at review: a capability has one definition, and the same form at every level where it appears.

**Scope**: Review of proposals. It says what to ask of new work. It does not say which of the existing forms is kept, and it retires nothing.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Rely on the one-way-per-goal check of the Charter Check. Rejected: that check looks for a second mechanism for the same goal, and missed the same capability under different names at different levels. (2) Keep a register of forms with counts. Not ruled here: it is a separate proposal.

**Accepted Costs**: Reviewers must learn one more check. It is judged by a reviewer and no automated check is added. Whether two things are the same capability is itself a judgement. The existing forms become a known debt with no plan in this record.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'Common capabilities are being rebuilt in each area; foundations come in pairs' (2026-11-29)
- srs-programme note 'Four rulings on the consistency work: wider scope, the flip, form and function, the container as a fractal' (2026-11-29)
- Measured in the three inventories: each capability has 8 to 11 forms (which generation 8, which thing is this 8, A stands in a relation to B 8, replaced by 8, is this right 9, what this is called 8, how change is authorised 10, what is inside this 11, a travelling copy 11)
- Pattern Grid inventories of the Cardinal, Fixed and Mutable lines (2026-11-29), attached to srs-programme finding a0051778
- 'Containers and sections: one model' (design, version 7, approved 2026-11-29), part M, attached to srs-programme finding a0051778 (M7)
- rfc-decision-cce3c00e (the grid decision this refines)

**Review Trigger**: Review when a forms register exists and can hold this check, or when the check is used to block a form that a level needs for a stated reason.


**Title**: The reversal rule: a nested level may take the opposite pole when a decision states it

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: Per-layer polarity is established practice. rfc-decision-5f8204bc retires definitions, substrate entries and instances each in a different way. rfc-decision-2e0cd70a has instances carry unknown content while definitions reject it. rfc-decision-1e7c0c8e has the standard say what is possible and a governed repository adopt what is required. rfc-decision-2a1e1590 lets state change in place inside meaning that does not, with an exact test: a field is state only if it is bound to a Lifecycle. What was missing was a name and a test that tells a stated reversal from an accident. The owner asked that reversals be made consciously, with an understanding of consequences, and adopted this wording.

**Decision**: Cell: Conformance (Air, systemic). Mode: complex, resolved by the owner's ruling of 2026-11-29. Refines rfc-decision-cce3c00e. A nested level may take the opposite pole from the level that holds it when a decision states it, gives the test for what it covers, and names its consequence. The reversal stops the outer level's machinery at that boundary. What crosses the boundary keeps the outer level's contract. A difference from the outer level with no such decision is an accident, and is corrected or ruled. Three standing decisions already do this: rfc-decision-5f8204bc, rfc-decision-2e0cd70a and rfc-decision-1e7c0c8e. rfc-decision-2a1e1590 is the one with an exact test.

**Scope**: Any difference of pole between a level and the level that holds it, from the day this record is accepted. It does not list the reversals that exist, does not rule on any of them, and does not change the four decisions it cites. The reading of a container as a fractal of the whole system is a separate ruling and is not recorded here.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Forbid reversals: every level takes the pole of the whole. Rejected: four standing decisions already reverse, for stated reasons. (2) Allow them without a rule. Rejected: that is the present state, in which a stated reversal and an accident look the same.

**Accepted Costs**: Reviewers must learn one more rule, judged by a reviewer with no automated check. The rule can be used to excuse a difference after the fact; it is valid only with the decision, the test and the consequence written down. Existing differences between levels that have no such decision become accidents on acceptance, and each is owed a correction or a ruling. Of the standing reversals only one has an exact test; the others have a test that can be read out of the decision and is not yet written as one.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'The reversal rule is adopted; proceed unattended, answering from the principles' (2026-11-29)
- srs-programme note 'Four rulings on the consistency work: wider scope, the flip, form and function, the container as a fractal' (2026-11-29)
- Working paper 'Reversals' (2026-11-29), sections 1, 3 and 6, attached to srs-programme finding a0051778
- Pattern Grid inventories of the Cardinal, Fixed and Mutable lines (2026-11-29), attached to srs-programme finding a0051778
- rfc-decision-cce3c00e (the grid decision this refines)
- rfc-decision-5f8204bc, rfc-decision-2e0cd70a, rfc-decision-1e7c0c8e (standing reversals)
- rfc-decision-2a1e1590 (a reversal with an exact test)

**Review Trigger**: Review when a reversal is claimed without a written test or consequence, or when a reversal is found to repeat the outer level's machinery inside the nested level.


**Title**: The system before the part: several features that serve one goal are replaced by one way

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: Features are added one at a time, each on the evidence of a real use. That is the local pole, and it is how the standard has grown. The owner on 2026-11-29, shown five forms of filter: an early query was removed because it had no consistent language, and now there are multiple ways to achieve the same goal in different places; this is a tension between design based on real use cases and design for the system, and having found multiple ways to one goal the system is put before the part. The Conformance preference says one way over many. This record says what happens when many are found after the fact: they are replaced, by a migration, and not left side by side.

**Decision**: Cell: Governance (Fire, systemic), migration over drift; the motion on axis 3-9, toward Shared Coherence. Mode: complicated. Refines rfc-decision-cce3c00e. When several features turn out to serve one goal, they are replaced by one way.

**Scope**: What is done when several existing features are found to serve one goal. It does not say which features those are, and it starts no migration. Each replacement goes through its own door.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Keep each feature until evidence of harm. Rejected by the owner: the inconsistency is the harm, for a reader meeting the system for the first time. (2) Stop adding features on evidence of use. Rejected: use is how the goals are found; the rule applies once several ways are seen to serve one.

**Accepted Costs**: Replacements are breaking changes and need migrations. A feature that fitted its first use well may fit less well in the one way. Whether several features serve one goal is a judgement.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'When several ways serve one goal, the system comes before the part' (2026-11-29)
- srs-programme note 'A coherent, browsable repository comes before exports and protocols' (2026-11-29)
- Measured in the three inventories: each capability has 8 to 11 forms (which generation 8, which thing is this 8, A stands in a relation to B 8, replaced by 8, is this right 9, what this is called 8, how change is authorised 10, what is inside this 11, a travelling copy 11)
- rfc-decision-cce3c00e (the grid decision this refines)

**Review Trigger**: Review when a replacement under this rule removes something a use needed and the one way cannot give, or at the Continuity flip, when replacing becomes more expensive.


**Title**: A graph, not a tree: a tree is a representation fitted to an export or a menu

**Status**: Accepted

**Decision Date**: 2026-11-29

**Decision Rationale**: An export format or a menu needs each thing in one place, and it is easy to make the system a tree to suit it. The owner on 2026-11-29, on giving each record one inside: making such an export possible does not require denying the graph nature of the system; underneath it is a multidimensional graph, and a tree is a representation that can match the parameters of an export, not the shape of the system.

**Decision**: Cell: Containment (Earth, relational), declaration over location; the motion on axis 6-12. Mode: complicated. Refines rfc-decision-cce3c00e. The system is a graph. A tree is a representation fitted to an export or a menu.

**Scope**: How a requirement for a tree is read in design and review: it belongs to the representation that needs it. It does not rule on whether contains gives each record one parent, and it does not change a container's one home, which the owner approved separately.

**Governing Values**:
- shared-coherence
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: (1) Make the system a tree. Rejected: records are in many containers and relations join anything to anything. (2) Refuse tree-shaped exports. Rejected: an export may be a tree; the tree is then the export's.

**Accepted Costs**: A tree-shaped export drops what does not fit it and must say what it drops. Places where the system is a tree today are open questions under this rule and are not settled by it.

**Evidence**:
- srs#1063 under srs#1060 (clean-up item C-007)
- srs-programme note 'The container system design is approved, decision by decision' (2026-11-29)
- Working paper 'Reversals' (2026-11-29), section 5.1, attached to srs-programme finding a0051778
- rfc-decision-cce3c00e (the grid decision this refines)

**Review Trigger**: Review when contains is ruled on after revision 13, or when an export needs something of the system that only a tree can give.


**Title**: A registry entry can declare its repository on-demand

**Status**: Accepted

**Decision Date**: 2026-12-20

**Decision Rationale**: Some repositories are offline on purpose: the prompting case is a personal repository loaded into a browser and served through a relay only while its owner has it open, which is the safest way to keep personal data. Only the operator knows whether a repository is meant to be away. With one outcome for both, the normal state of such a repository reads as a fault on every link into it, and a reader cannot tell a broken entry from a repository that is simply away. The owner ruled on 2026-12-20 that the distinction be added, that it is a registry rule and so a revision of RFC-049, and that a different repository answering at an on-demand locator counts as absent, because the same browser may hold a different repository at another time.

**Decision**: An operator marks a `repository` registry entry `onDemand`. A locator on such an entry that can be reached but does not lead to a repository, or leads to one that reports a different id, gives the outcome `repository-absent` in place of `locator-unusable` or `id-mismatch`. A routed write to an absent repository is refused with that code. The registry's shape generation does not move.

**Scope**: The `onDemand` field on a `repository` registry entry, the `repository-absent` resolution outcome and its place in the order of refusals (RFC-049 [R18], [R19]; [R5], [R6], [R14], [R15], [R17] amended). Not how the owner of an absent repository is asked to bring it online, not whether a remote repository may be kept as a local copy, and not a locator that leads to several repositories (the deferred referral).

**Governing Values**:
- practical-expression
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Report `locator-unusable` at info for every entry: quiet, but a broken entry is never seen. The repository says so in its manifest: an absent repository cannot be read to find out, and it is against the spirit of RFC-049 [R2]. Leave it to clients to filter: each client guesses, and they disagree.

**Accepted Costs**: One more outcome code for every consumer of RFC-049 [R5] to handle. A flag an operator can set wrongly, in which case a broken entry reads as a quiet absence. On an on-demand entry a wrong id is no longer reported as `id-mismatch`.

**Evidence**:
- the-greenman/srs#1110 (RFC-049 Revision 13, owner rulings of 2026-12-20)
- rfcs/rfc-049-repository-addressing-boundary-directory.md, Revision 13, Decisions D7
- srs-programme vignettes 0c8673e8 and 1966752d (the owner's words, 2026-12-20)
- the-greenman/srs#1106 review round 5 (the text reviewed as RFC-062 Change H: 0 blocking)

**Review Trigger**:
1. Operators mark entries `onDemand` that are in fact broken, and faults go unseen. *Checked at:* the first friction finding against a registry with on-demand entries.
2. An `onDemand` entry with a wrong id goes unnoticed, because it reads as absent. *Checked at:* the first multi-repository srs-web.
3. A second availability state is asked for (scheduled, or asleep and wakeable). *Checked at:* the work that lets an absent repository be requested.


**Title**: A relation's foreign end is stored as two flat repository ids beside the instance ids

**Status**: Accepted

**Decision Date**: 2026-12-21

**Decision Rationale**: The endpoint already sits at the Relation's root as `*InstanceId`; adding its repository beside it keeps one endpoint form for every relation, local or foreign. A nested object would give relations two endpoint forms, or force a migration of every relation in every repository. The Reference taxonomy's "one rule, two positions" clause (`rfc-decision-c8704763`) is the precedent for spreading at a root, not the rule that requires it.

**Decision**: A relation's endpoint repository is stored as `sourceRepositoryId`/`targetRepositoryId` beside `sourceInstanceId`/`targetInstanceId`, read as the `document`-space Address `{repositoryId, recordId}` with a fixed mapping, not as a nested Address object. Absent, or equal to the holder's id, means local.

**Scope**: The stored shape of a Relation's endpoints (RFC-062 Change A, [R1], [R3]). Not resolution, which RFC-049 defines, and not what a foreign end means for validation (D2).

**Governing Values**:
- semantic-integrity
- portability

**Project Phase**: formation

**Alternatives Considered**: A nested `source`/`target` Address object (two endpoint forms, or a migration of every relation). An Address-valued Field on a mirror record (a link that is not a Relation). A canonical `srs://` string in a field (a second, unparsed reference form).

**Accepted Costs**: Two more optional properties on every reader of `relation.json`; the repository id and the instance id of one end are two properties a writer must keep together.

**Evidence**:
- the-greenman/srs#1106 (RFC-062, accepted 2026-12-21)
- rfcs/rfc-062-cross-repository-relations.md, Revision 10, Decisions
- docs/schema/2.0/relation.json (sourceRepositoryId, targetRepositoryId)
- rfcs/prototypes/rfc-062-063/model.mjs (executable model, 23 scenarios)

**Review Trigger**:
1. A relation endpoint needs an Address component this mapping cannot carry (a `containerId` context, a `fieldId`, another space); then the nested form is reconsidered. *Checked at:* the next RFC that proposes a new Address space or component.


**Title**: A foreign relation endpoint is open-world: valid whether or not it resolves

**Status**: Accepted

**Decision Date**: 2026-12-21

**Decision Rationale**: RFC-049 [R11] and Portability: a repository must not become invalid on a machine that lacks its neighbours. The strict check moves to write time, where a mistake is cheap to catch, and only the outcome that says the link names nothing in a repository the operator holds refuses.

**Decision**: A relation endpoint in another repository is valid whether or not it resolves; the holder's closed-world checks (the dangling-endpoint rule, the instance set) stop at it. A validator that resolves it reports failure as a warning or info, never an error; a write refuses only on `target-not-found`.

**Scope**: Validation and writing of a relation's foreign end (RFC-062 Change B, [R4], [R6]). Not traversal, which never steps through a foreign end ([R7]).

**Governing Values**:
- portability
- local-autonomy

**Project Phase**: formation

**Alternatives Considered**: Require the foreign end to resolve (a repository's validity would depend on which machine checks it). Refuse every write the writer cannot check (a link into an offline or on-demand repository could never be made).

**Accepted Costs**: Links into records that no longer exist can accumulate, visible only to a validator that resolves them.

**Evidence**:
- the-greenman/srs#1106 (RFC-062, accepted 2026-12-21)
- rfcs/rfc-062-cross-repository-relations.md, Revision 10, Decisions
- docs/schema/2.0/relation.json (sourceRepositoryId, targetRepositoryId)
- rfcs/prototypes/rfc-062-063/model.mjs (executable model, 23 scenarios)

**Review Trigger**:
1. Unresolvable cross-repository links accumulate unnoticed: a census of `foreign-endpoint-unresolved` warnings shows growth. *Checked at:* the first multi-repository srs-web, and each dream-cycle census after cross-repository relations ship.


**Title**: `irreflexive` tests Address equality, not record identity

**Status**: Accepted

**Decision Date**: 2026-12-21

**Decision Rationale**: The Address is what names which copy is meant. A relation between a slice's copy of a record and the origin's copy, such as `derived-from`, is a meaningful claim about two copies, which record identity would forbid on every irreflexive type. Within one repository the two readings coincide, so nothing existing changes.

**Decision**: A relation type's `irreflexive` constraint forbids a relation whose two endpoint Addresses are equal (RFC-049 [R12]); a relation between two copies of one record in different repositories is not reflexive.

**Scope**: RFC-005 E3 as amended by RFC-062 ([R5]); the `irreflexive` description in `relation-type.json`.

**Governing Values**:
- semantic-integrity

**Project Phase**: formation

**Alternatives Considered**: Record identity, the `instanceId` alone, as RFC-005 E3 read: forbids meaningful claims between copies.

**Accepted Costs**: A slice merged back into its origin can turn a valid cross-repository relation into a reflexive local one; the merge must validate and report it (RFC-062 Change E).

**Evidence**:
- the-greenman/srs#1106 (RFC-062, accepted 2026-12-21)
- rfcs/rfc-062-cross-repository-relations.md, Revision 10, Decisions
- docs/schema/2.0/relation.json (sourceRepositoryId, targetRepositoryId)
- rfcs/prototypes/rfc-062-063/model.mjs (executable model, 23 scenarios)

**Review Trigger**:
1. A relation type needs to forbid links between copies of one record; then a separate constraint is added, not a change to `irreflexive`. *Checked at:* any proposal for a new relation-type constraint.


**Title**: A relation has at most one foreign end, and it may be either end

**Status**: Accepted

**Decision Date**: 2026-12-21

**Decision Rationale**: A repository holds claims about its own content, and with forward-only storage a link in either direction needs either end to be foreign. A claim with no local end would make a repository a third-party annotation store, which RFC-049 D5 keeps out. Restricting relation types or requiring an actor would add exceptions the owner ruled against: attribution is never required for validity (`rfc-decision-16b20c56`).

**Decision**: A relation has at most one endpoint in another repository, and it may be the source or the target. A relation with two foreign ends is invalid (`relation-not-local`). Every installed relation type may cross, `contains` and `precedes` included, and no actor is required on a cross-repository relation (owner rulings, 2026-12-20).

**Scope**: RFC-062 [R2], Change A; RFC-062 Open Questions 1 and 2 as ruled.

**Governing Values**:
- local-autonomy
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Both ends foreign (third-party annotation repositories). Only the target foreign (an inbound link from a foreign source could not be stored). A list of relation types allowed to cross. A required `createdBy` on a cross-repository relation.

**Accepted Costs**: A third party cannot record a link between two records it does not hold; a cross-repository `contains` or `precedes` adds nothing to the holder's tree or chain.

**Evidence**:
- the-greenman/srs#1106 (RFC-062, accepted 2026-12-21)
- rfcs/rfc-062-cross-repository-relations.md, Revision 10, Decisions
- docs/schema/2.0/relation.json (sourceRepositoryId, targetRepositoryId)
- rfcs/prototypes/rfc-062-063/model.mjs (executable model, 23 scenarios)
- srs-programme vignette ddd4133e (owner rulings, 2026-12-20)

**Review Trigger**:
1. A real need for a third-party annotation repository linking two foreign records; then reconsidered against RFC-049 D5. *Checked at:* the first request for such a repository.


**Title**: SRS core provides identity anchors only; identity is a separate specification

**Status**: Accepted

**Decision Date**: 2026-12-20

**Decision Rationale**: Identity moves at a different pace from records and has several reasonable implementations (signed commits, DIDs, OIDC subjects). Putting a domain document in core (RFC-063 Revision 6) needed amendments to RFC-046 and RFC-049 for a fast-moving concern. An explicit boundary stops the next identity feature from being proposed into core.

**Decision**: SRS core says only what it guarantees an identity layer: `Actor.id` is opaque to SRS and is never resolved, checked against a list or read for meaning; no SRS outcome depends on an identity layer; a domain repository is an ordinary repository; and what a signing scheme signs is already fixed (canonical form, stable instance ids, preserved stamps). Identities, bindings, roles, recognition between domains and signing profiles belong to the SRS Identity Layer (`identity/`), its own specification.

**Scope**: RFC-063 Changes A to E, [R1] to [R5]; the compass OPERATION row for the identity layer.

**Governing Values**:
- local-autonomy
- evolution

**Project Phase**: formation

**Alternatives Considered**: A `domain.json`, `ext:domain` and a registry `domain` kind in core (RFC-063 Revision 6). No RFC at all, leaving the boundary implicit.

**Accepted Costs**: SRS can never warn that an actor id is unknown; that warning lives in the identity layer. Two specifications to keep in step.

**Evidence**:
- the-greenman/srs#1107 (RFC-063, accepted 2026-12-21)
- rfcs/rfc-063-identity-anchors.md, Revision 13
- docs/schema/2.0/record.json, note.json, relation.json ($defs/Actor)
- identity/ (the SRS Identity Layer, srs#1108)
- srs-programme vignettes a50390cf and 662ed69e (owner direction, 2026-12-20)

**Review Trigger**:
1. An identity feature needs a change to an SRS outcome, not only to the identity layer. *Checked at:* each identity-layer revision that proposes an SRS change.


**Title**: The principal of a write is stated on the stamp, as Actor.onBehalfOf

**Status**: Accepted

**Decision Date**: 2026-12-20

**Decision Rationale**: The identity examples (an agent on a chat host acting for several people) showed delegation must be visible to every reader, not only to readers holding the domain. The shape follows OAuth Token Exchange's `act` (RFC 8693). Per-principal ids multiplied bindings and left the stamp silent about delegation.

**Decision**: An Actor may carry `onBehalfOf`, the actor it acted for: itself an Actor, one level only, never with the holder's own id. The host that knows the principal supplies it with the session actor, outside any request, and it is stamped wherever the session actor is (`createdBy`, `updatedBy`). It is testimony of whom the act was for, never of entitlement.

**Scope**: RFC-063 Change F, [R7] to [R9]; RFC-046 [R1], [R7] and [R8] amended; `dataModelRevision` 15.

**Governing Values**:
- integrity-of-provenance
- shared-coherence

**Project Phase**: formation

**Alternatives Considered**: Per-principal ids in the identity layer (no SRS change; delegation visible only with the domain). `createdFor`/`updatedFor` beside the stamps (two more properties that could drift from the actor). A delegation chain (no host passes on more than one principal).

**Accepted Costs**: An amendment to accepted RFC-046 and a revision step. Third parties' principal ids travel with content that may be public, mitigated by pseudonymous ids. Delegation depth needs a further amendment.

**Evidence**:
- the-greenman/srs#1107 (RFC-063, accepted 2026-12-21)
- rfcs/rfc-063-identity-anchors.md, Revision 13
- docs/schema/2.0/record.json, note.json, relation.json ($defs/Actor)
- identity/ (the SRS Identity Layer, srs#1108)
- srs-programme vignette a407193e (owner ruling, 2026-12-20)

**Review Trigger**:
1. A host must act for a principal whose identity may not be disclosed to the repository's readers even pseudonymously. *Checked at:* each new agent host integration.


**Title**: Who last changed a Record or Note is stamped, as updatedBy

**Status**: Accepted

**Decision Date**: 2026-12-20

**Decision Rationale**: RFC-046 Alt B's trigger, "no consumer has asked for it", is met by the identity layer's example of two people asking one agent to work on one record. Repository history holds the writer only when a host commits each actor's changes separately, which the save pass does not, and archives and `.srsj` copies lose it. A Relation's claim cannot change, so it has nothing to stamp.

**Decision**: Record and Note carry an optional `updatedBy` Actor beside `updatedAt`, set from the session actor by every update (removed when the session has no actor), left absent at creation, preserved by copies and migrations, and never taken from a request. Relation carries none.

**Scope**: RFC-063 Change G, [R6]; RFC-046 Alt B taken up; `dataModelRevision` 15.

**Governing Values**:
- integrity-of-provenance
- practical-expression

**Project Phase**: formation

**Alternatives Considered**: Leave edits to repository history. A list of every modifier (a revision history under another name, which `rfc-decision-2a1e1590` removed). Reject a mismatched `updatedBy` in an update request (stops no forgery, refuses stale clients).

**Accepted Costs**: A session with no actor clears the last writer on every edit. Edits to a relation's annotations stay unattributed. Earlier modifiers are only in history.

**Evidence**:
- the-greenman/srs#1107 (RFC-063, accepted 2026-12-21)
- rfcs/rfc-063-identity-anchors.md, Revision 13
- docs/schema/2.0/record.json, note.json, relation.json ($defs/Actor)
- identity/ (the SRS Identity Layer, srs#1108)
- srs-programme vignette a407193e (owner ruling, 2026-12-20)

**Review Trigger**:
1. A consumer needs transition history or field-level audit (`rfc-decision-2a1e1590`'s return trigger): that calls for a redesigned history, not a longer `updatedBy`. 2. A consumer needs to know who annotated a relation. *Checked at:* each request for audit or history features.


**Title**: An actor session's updates to a corpus below revision 15 are refused

**Status**: Accepted

**Decision Date**: 2026-12-20

**Decision Rationale**: Letting the update proceed unstamped would make attribution silently depend on a corpus's revision. Refusal matches RFC-046 [R11] for creation.

**Decision**: If the session has an actor and the corpus declares a `dataModelRevision` below 15, every update is refused with `revision-too-old`, nothing written, and every corpus is migrated when the release lands.

**Scope**: RFC-063 [R11] (Ruling 3).

**Governing Values**:
- semantic-integrity
- integrity-of-provenance

**Project Phase**: formation

**Alternatives Considered**: Let an update below the revision proceed without stamping `updatedBy`, since absent already means not stated.

**Accepted Costs**: Until a corpus is migrated, srs-web and every MCP server with an actor cannot update it; the cheapest way past the refusal is to drop the actor.

**Evidence**:
- the-greenman/srs#1107 (RFC-063, accepted 2026-12-21)
- rfcs/rfc-063-identity-anchors.md, Revision 13
- docs/schema/2.0/record.json, note.json, relation.json ($defs/Actor)
- identity/ (the SRS Identity Layer, srs#1108)
- srs-programme vignette ea69f86e (owner ruling, 2026-12-20)

**Review Trigger**:
1. A corpus that cannot be migrated promptly needs attributed writers, such as another group's repository we may write to but do not migrate. *Checked at:* the revision 15 rollout.


**Title**: A data revision takes its number when its work is ready; cross-repository relations take revision 13

**Status**: Accepted

**Decision Date**: 2026-12-30

**Decision Rationale**: A number reserved for a draft makes every accepted change behind it wait for that draft. RFC-062 is accepted and its migration only re-stamps, so nothing in it depends on the container redesign.

**Decision**: A `dataModelRevision` number is given to a change when its work is ready to land, so finished work never waits behind unfinished work. Cross-repository relations (RFC-062) take revision 13, directly after 12. The container redesign (RFC-058 to RFC-061, Draft) takes a later number, not fixed until its work is ready.

**Scope**: The numbering and order of `dataModelRevision` steps. Replaces the owner's answer of 2026-12-20 that put RFC-062 at 14 and kept 13 for RFC-058 to RFC-061 (RFC-062 Revision 9). No rule of RFC-062 changes. The number 15 in the decision records on RFC-063 that this record refines was fixed in the same sequence and no longer holds; their positions stand. The owner did not rule on RFC-063 by name.

**Governing Values**:
- evolution
- practical-expression

**Project Phase**: formation

**Alternatives Considered**: Keep 13 reserved for RFC-058 to RFC-061 and RFC-062 at 14 (the ruling of 2026-12-20): a corpus could then reach 14 only through 13, so links would wait for the container redesign.

**Accepted Costs**: One more switch-over of every repository when the container redesign lands. Texts that named a number for work not yet ready have to be corrected.

**Evidence**:
- srs-programme vignette f0cad122 (owner ruling, 2026-12-30)
- srs-programme vignette ddd4133e (the ruling of 2026-12-20 it replaces, answer 3)
- the-greenman/srs#1106 (RFC-062)
- rfcs/rfc-062-cross-repository-relations.md, Revision 11
- rfcs/rfc-063-identity-anchors.md, Revision 14

**Review Trigger**:
1. The container redesign has to undo something the cross-repository relations put in place. *Checked at:* the freeze of RFC-058 to RFC-061.


