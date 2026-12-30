# Semantic Record System Specification

## RFCs

**Title**: RFC-001: Views L2 — Rendering Hierarchy and Default Rendering Baseline

**RFC Number**: 001

**Status**: Accepted

**Affected Components**: <!-- srs-integration:v1
ext:views-l2
ext:views-l1
schema:composition.json
schema:view.json
-->

**Proposal Artifact Path**: rfcs/rfc-001.md

**Content**: Defines the default (View-agnostic) rendering baseline, a normative heading hierarchy (`depthOffset`/`titleFieldId`), a portable `format` vocabulary, and reserves `themeRef`/`themeVariants` plus the `ThemeReference`/`ThemeVariant` types on `DocumentView` for RFC-002. Rev 10 (srs#525): the L1/L2 `format`/`preamble` split is no longer a precedence rule -- `Composition.exportConfig` (retiring Composition's own inline `format`/`preamble`) and a dispatched View's `exportConfig` each govern their own render context, with no attachment overriding the other. Full text: rfcs/rfc-001.md. Rev 11 (srs#827): Rule [N+38] — a per-record heading whose resolved text equals its enclosing section's title is not emitted, and the record's rows render under the section heading. Deterministic, unconditional, no schema change.


**Title**: RFC-002: ext:themes-l1 — Visual Theming for Document Views

**RFC Number**: 002

**Status**: Accepted

**Affected Components**: <!-- srs-integration:v1
ext:themes-l1
schema:theme.json
schema:package-manifest.json
schema:package-bundle.json
-->

**Proposal Artifact Path**: rfcs/rfc-002.md

**Content**: Defines the `ext:themes-l1` extension, attaching a non-destructive `Theme` (assets, element/page templates, stylesheet, CSS-class injection) to a `DocumentView`, with graceful degradation for implementations that do not support it. Full text: rfcs/rfc-002.md.


**Title**: RFC-004: Language-Neutral Schema Notation for Spec Records

**RFC Number**: 004

**Status**: Superseded

**Proposal Artifact Path**: rfcs/rfc-004.md

**Content**: Draft: `ext:schema-notation`, a semantic, target-neutral schema definition model for spec authoring (JSON Schema / TypeScript / protobuf / Rust are projections). Carries the proposed-package / proposed-schemas boundary fixture under rfcs/rfc-004/. Full text: rfcs/rfc-004.md.


**Title**: RFC-003: Package export — the Package Bundle and .srspkg

**RFC Number**: 003

**Status**: Accepted

**Author**: Codex draft (Revisions 1–4); package-export development (Revision 5); acceptance-scope revisions and owner rulings for the-greenman/srs#857 (Revisions 6–10)

**Affected Components**: Whole-package export: a new Package export mechanism in the Distribution group ([C1] closure by reference strength, the RFC-029 core-package exception, export failure, [C2] not a repository) with four children: Package export reference sites (the PINNED/LINEAGE/KEYED/LOCATOR site table), Package export identity ([C3], [C4], property sources), Package Bundle serialisation ([C5] the .srspkg file and determinism) and Package bundle revision gate ([C6], including the re-stamp step). The Package mechanism points at it. The bundled-mode clause of Invariants 8, 15, 35, 36, 37 and 43 gains the core-package exception. package-bundle.json changes description text only. Subset export, ext:registry distribution, entryRefs, ConflictRecord and ext:binding moved to RFC-047 (Draft). No dataModelRevision bump.

<!-- srs-integration:v1
cell:portability
cell:reference
cell:identity
cell:conformance
cell:versioning
schema:package-bundle.json
mechanism:package-export
mechanism:package-export-reference-sites
mechanism:package-export-identity
mechanism:package-bundle-serialisation
mechanism:package-bundle-revision-gate
mechanism:package
I-8
I-15
I-35
I-36
I-37
I-43
-->

**Dependency Refs**: Builds on RFC-014 (Accepted: packageRefs, R3, R6), RFC-017 (Accepted: [R6] per-implementation byte determinism), RFC-029 (Accepted: the embedded core package), RFC-033 (Accepted: dataModelRevision, [R6]), RFC-043 (Accepted: [R17] bundle-form transformer), RFC-044 (Accepted: packageNamespace, packageDependencies, [R5], [R7], [R11]), RFC-045 (Accepted: bundle readme), RFC-046 (Accepted: dataModelRevision 9, no bundle shape change). Hands off to RFC-047 (Draft, the-greenman/srs#871). Consults rfc-decision-cce3c00e, rfc-decision-8948e43f, rfc-decision-c8704763, rfc-decision-16b20c56, rfc-decision-2e0cd70a, rfc-decision-628cf6c4, rfc-decision-c20fcff8, rfc-decision-9ee14517, rfc-decision-0118e938, rfc-decision-7caca3a1, rfc-decision-e99a9437, rfc-decision-4431046e, rfc-decision-aee09992, rfc-decision-d5524758. Decision recorded: rfc-decision-a8dcbfe5.

**Proposal Artifact Path**: rfcs/rfc-003.md

**Content**: Defines whole-package export: exporting an installed package writes one Package Bundle (package-bundle.json), a single deterministic sorted-key JSON file with the .srspkg suffix, carrying every definition of the package under the package's own id and version, the definitions its PINNED and LINEAGE references reach (bundled mode), and never any records. Definitions of the embedded RFC-029 core package are listed in dependencyRefs, not carried. A reader gates a bundle on its dataModelRevision. Narrowed from Revision 5's distribution and slices scope; the remainder is RFC-047 (Draft). Accepted by the owner 2026-10-03 (the-greenman/srs#857, #869) as Revision 10. Charter Check: cell:portability, cell:reference, cell:identity, cell:conformance, cell:versioning; decision mode complex.


**Title**: RFC-009: Root-record Type as the typing anchor for Containers, Document Views, and distributable units

**RFC Number**: 009

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: ext:views-l2 (DocumentView), Container (core), ext:blueprint (Blueprint), document-view.json, container.json, manifest.json, blueprint.json

<!-- srs-integration:v1
ext:views-l2
schema:composition.json
schema:container.json
schema:manifest.json
schema:blueprint.json
I-63
I-64
I-65
I-66
I-78
I-145
-->

**Proposal Artifact Path**: rfcs/rfc-009-root-record-type-anchor.md

**Content**: Adds UUID-based typed anchors to the Blueprint→View→Container linkage: DocumentView.rootTypeRefs (ExactTypeRef[]) for Container matching; Blueprint.rootTypes formally defined as ExactTypeRef[]; containers_for_instance as a normative core operation; Container metadata spec alignment (description, vocabulary-backed tags). Invariants I-63 through I-66 and I-78. Tracked in srs#39 (original), srs#67 (blueprint extension). Amended by srs#446 (Rev 6): the typing anchor is Container.anchorInstanceId (I-145), not rootInstanceIds[0]; see rfc-decision-cce3c00e.

RFC-043 Door 3 amendment (effective at dataModelRevision 8): the Container linkage reads `anchorInstanceId`, which must equal an entry `instanceId` in `memberInstanceIds`; `rootInstanceIds` and its `[0]` fallback are removed (RFC-043 [R3], [R4], [R19]), and I-64, I-66 and I-145 are amended accordingly.


**Title**: RFC-011: DocumentView query extensions — lifecycle-state exclusion and repository-wide type queries

**RFC Number**: 011

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: ext:views-l2 (SectionSource.discovery-query, formerly type-query), composition.json (formerly document-view.json), ext:discovery (DiscoveryQuery, RFC-012)

<!-- srs-integration:v1
ext:views-l2
schema:composition.json
-->

**Proposal Artifact Path**: rfcs/rfc-011-documentview-query-extensions.md

**Content**: Adds three optional fields to SectionSource.type-query: lifecycleStates (multi-value inclusion filter), excludeLifecycleStates (exclusion filter), and containerScope (explicit | repository | subtree). Enables the decision-log pattern: rendering all non-superseded/non-abandoned decisions across a repository without listing every container ID. Tracked in the-greenman/srs#41.


**Title**: RFC-014: Import Tracking & Package Binding

**RFC Number**: 014

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: `Package`, `PackageRef`, `UpstreamPackage` (Distribution Group); `ext:import-tracking`; `manifest.json` schema

<!-- srs-integration:v1
ext:import-tracking
schema:manifest.json
I-83
I-84
-->

**Proposal Artifact Path**: rfcs/rfc-014-import-tracking-package-binding.md

**Content**: Formalises the minimum viable provenance and upgrade contract for SRS repositories created from upstream packages.

**Problems addressed:** (1) `meta.upstreamPackage` is informal — stored in the non-normative `meta` object, tools may ignore it. (2) Upgrade semantics are unspecified — no spec guidance on whether old package versions must be retained when a new version is installed. (3) Divergence detection has no formal definition — `ImportRecord.conflictState: "diverged"` exists but its trigger and meaning at the repository level are undefined.

**Changes:** (A) Promotes `upstreamPackage` from `manifest.meta` to a first-class top-level manifest property. (B) Removes the `external`-mode restriction from `PackageRef.packageVersion` and `PackageRef.packageId`, making both applicable to local-mode entries. (C) Specifies multi-version install semantics: prior `PackageRef` entries MUST be retained when a new version is installed (install-alongside, not replace). (D) Makes record-definition version pinning normative: tools MUST NOT rewrite `typeId`/`fieldId`/`fieldValues` as a result of a package upgrade. (E) Defines repository-level divergence detection: when `upstreamPackage` is set, a tool MAY compare locally installed definition files against a reference copy and populate `ImportRecord.conflictState: "diverged"` for differing definitions.

**Scope exclusions:** registry distribution (`ext:registry`), federation (`ext:federation`), package authoring workflows, and upstream-ahead detection (requires registry access). These remain in RFC-003.

**Conformance rules:** R1–R10. Key structural rules: R6 extends Invariant 50 to multi-version repos (union resolution); R10 requires `upstreamPackage.packageId` to match a `PackageRef` entry.

**GitHub issue:** srs#109. Gates srs-rust#234 (Gate 0) and muDemocracy.org#37.


**Title**: RFC-016: Invariant Record Projection

**RFC Number**: 016

**Status**: Accepted

**Affected Components**: `com.semanticops.spec/invariant` (rendering); `scripts/publish-spec.mjs`

<!-- srs-integration:v1
tooling-only
-->

**Proposal Artifact Path**: rfcs/rfc-016-invariant-record-projection.md

**Content**: Fixes the rendering pipeline so the Key Invariants section of rendered spec views is projected from `com.semanticops.spec/invariant` records rather than hand-written subsection prose.

**Problems addressed:** (1) Invariant records I-63–I-66 and I-78–I-84 (added by RFC-009, RFC-013, and RFC-014) are invisible in all rendered spec views because the Rust CLI renders the Key Invariants section from subsection Content field prose, not from invariant records. (2) Invariants 1–62 are duplicated — encoded as records and again as inline prose — creating a silent divergence risk with no validation.

**Changes:** (A) Adds `scripts/render-invariants.mjs`, an ESM module that reads all `com.semanticops.spec/invariant` records from `srs/records/invariants/`, sorts by `invariant-number` (type-aware: JSON number used directly; `"I-NN"` string parsed to integer), groups by normalised `group` field, and returns the Key Invariants region body as a markdown string. (B) Updates `scripts/publish-spec.mjs` to import and call `renderInvariants` after `renderDocumentViews()`, performing wholesale region replacement of the Key Invariants section in each rendered view. (C, Phase 2) Removal of inline `**N.**` prose from subsection Content fields — deferred; tracked in srs#117.

**Scope exclusions:** Rust CLI changes to `srs render document-view`, Phase 2 subsection body cleanup (srs#117), new invariant type fields.

**Conformance rules:** R1–R7. Key rules: R1 (all invariant records appear in rendered output), R2 (ascending sort by derived integer key), R3 (no duplicates), R5 (pipeline fails on malformed records), R6 (absent group → "Other" heading), R7 (trailing `---` artifacts stripped).

**GitHub issue:** srs#116. Closes srs#99.


**Title**: RFC-028: Lifecycle Update Command

**RFC Number**: 028

**Status**: Accepted

**Author**: the-greenman (from issue the-greenman/srs#81)

**Affected Components**: ext:lifecycle (CLI contract), srs-usage.md (agentic write-workflow reference)

<!-- srs-integration:v1
tooling-only
-->

**Proposal Artifact Path**: rfcs/rfc-028-lifecycle-update-command.md

**Content**: srs lifecycle supports list, get, and create but has no update subcommand. This forces direct JSON file editing to modify an existing lifecycle definition, violating the CLI-first rule in srs-usage.md. This RFC adds srs lifecycle update <lifecycleId> to the spec, modelling it on srs type update. No schema changes are required. Full-replace semantics: caller fetches, edits, and sends the complete lifecycle JSON back. Seven conformance rules covering schema validation, id-match, RFC-006 V9 integrity (isFinal, transition id uniqueness, initial-state active-status), and full-replace write semantics.


**Title**: RFC-018: Repository Changelog Extension (`ext:changelog`)

**RFC Number**: 018

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: `manifest.json` (new `changelogPath` property); new schema file `changelog.json` (ChangelogCollection + ChangelogEntry); `ext:changelog` extension declaration.

**2026-08-21 update** (`rfc-decision-2a1e1590`): the mechanism this RFC introduced is removed under the dormancy rule (zero corpus use). `changelog.json` is deleted; `manifest.changelogPath` is deprecated, not deleted; the `ext:changelog` extension record becomes a dormancy stub carrying the return trigger. This RFC's own acceptance record is historical and unchanged — see the extension record and `rfc-decision-2a1e1590` for current status.

<!-- srs-integration:v1
ext:changelog
schema:manifest.json
-->

**Proposal Artifact Path**: rfcs/rfc-018-changelog-extension.md

**Content**: Introduces `ext:changelog`, an opt-in extension that maintains a lightweight, append-only log of entity-level changes in an SRS repository.

**Problems addressed:** (1) No way to determine what changed since a sync point — the `repo copy` round-trip workflow cannot distinguish actually modified records from path-changed files. (2) Sync and replication tooling must rely on git history, binding SRS to a specific VCS backend and breaking for `.srsj`/in-memory stores. (3) No normative record of operation provenance — no standard way to record who or what asserted a change.

**Changes:** (A) New extension key `ext:changelog`; repositories opt in via `manifest.declaredExtensions`; implementation creates an empty changelog file on first declaration. (B) New `changelogPath` optional field on `manifest.json` (default: `changelog/changelog.json`). (C) New schema `changelog.json` defining ChangelogCollection and ChangelogEntry (`entryId` UUID4, `instanceId`, `changeKind` enum: `created`/`updated`/`deleted`/`note-created`/`note-updated`/`note-deleted`, `timestamp`, optional `assertedBy`; `noteId` required for note variants). (D) Normative `srs changelog list --repo <path> [--since <iso8601>] [--instance <uuid>]` CLI command.

**Conformance rules:** R1–R10. Key rules: R1–R2 (maintain and append-on-write), R3 (UUID4 uniqueness), R4 (append-only immutability), R5 (no changelogPath without extension), R7 (noteId MUST when note variant), R9 (normative CLI query), R10 (SHOULD lock on write).

**GitHub issue:** srs#141. Addresses srs#52 (spec gap: no changelog concept).


**Title**: RFC-006: Vocabulary Substrate — Terms, Vocabularies, Lifecycles, and Controlled Value Sets

**RFC Number**: 006

**Status**: Accepted

**Author**: design dialogue draft

**Affected Components**: `Vocabulary`/`Term` substrate; `vocabularyRef` on select/multiselect; installable `Lifecycle` (`Type.lifecycleRef`).

<!-- srs-integration:v1
ext:lifecycle
schema:vocabulary.json
schema:term.json
schema:lifecycle.json
schema:field.json
schema:type.json
schema:relation-type.json
schema:package-manifest.json
schema:package-bundle.json
I-65
type:com.semanticops.srs/vocabulary
type:com.semanticops.srs/term
type:com.semanticops.srs/lifecycle
-->

**Proposal Artifact Path**: rfcs/rfc-006-vocabulary-substrate.md

**Content**: Unifies four controlled-vocabulary patterns (tags, select values, relation types, lifecycle states) into one keyed vocabulary-entry substrate; introduces `Vocabulary`/`Term`, binds `select`/`multiselect` via `vocabularyRef`, and makes `Lifecycle` an installable, referenceable container (`Type.lifecycleRef`). Full text: rfcs/rfc-006-vocabulary-substrate.md.


**Title**: RFC-007: Composite Group Rendering

**RFC Number**: 007

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: `FieldGroup.compositeRenderer` dispatch; `groupFieldRowTemplates`; `compositeRendererConfig` on `ElementTemplates`.

<!-- srs-integration:v1
ext:themes-l1
schema:type.json
schema:theme.json
-->

**Proposal Artifact Path**: rfcs/rfc-007-composite-group-rendering.md

**Content**: Adds a composite-renderer dispatch (`FieldGroup.compositeRenderer`, first value `table`) so structured groups render as composed output rather than raw rows, retroactively specifies `groupFieldRowTemplates`, and adds a generalised `compositeRendererConfig` surface on `ElementTemplates`. Full text: rfcs/rfc-007-composite-group-rendering.md.


**Title**: RFC-008: Heterogeneous ContainerSubset Sections — typeFilter and typeDispatch

**RFC Number**: 008

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: `typeDispatch` on `DocumentSection` + `typeFilter` on `container-subset` source (both `ext:views-l2`).

<!-- srs-integration:v1
ext:views-l2
schema:composition.json
-->

**Proposal Artifact Path**: rfcs/rfc-008-heterogeneous-container-subset-sections.md

**Content**: Adds two backward-compatible optional fields under `ext:views-l2` — `typeDispatch` on `DocumentSection` (per-type L1 view selection) and `typeFilter` on the `container-subset` source — to allow heterogeneous cross-type sections that preserve `precedes` reading order. Full text: rfcs/rfc-008-heterogeneous-container-subset-sections.md.

RFC-043 Door 3 amendment (Revision 6, 2026-10-01, effective at dataModelRevision 8): container-subset ordering is Rule [N+12] only for ordering.source rule; an arranged section takes the container's entry order and depth; typeFilter on an arranged section uses the promoting removal.


**Title**: RFC-012: Discovery Contract & Text Projection

**RFC Number**: 012

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: `discovery.json` schema + conformance fixture landed. `ext:discovery` extension record and I-113–I-124 invariants (R1–R12) authored (#206). Rev 12 (srs#525): DiscoveryQuery gains `lifecycleStates` and formally takes over governance of I-142/I-143 (formerly SectionSource.type-query axes under RFC-011, now retired there — see RFC-011 Rev 2) as part of the SectionSource → DiscoveryQuery collapse.

<!-- srs-integration:v1
schema:discovery.json
ext:discovery
I-113
I-114
I-115
I-116
I-117
I-118
I-119
I-120
I-121
I-122
I-123
I-124
I-142
I-143
mechanism:field-facets
mechanism:field-filters
mechanism:field-filter-values
mechanism:field-filter-comparison
mechanism:field-filter-refusals
-->

**Proposal Artifact Path**: rfcs/rfc-012-discovery-contract-text-projection.md

**Content**: Defines a portable Discovery Contract (structured filter axes), a deterministic Text Projection, normalization rules, and an opt-in `ext:discovery` extension, plus a conformance fixture. The `discovery.json` schema, `conformance/discovery/` fixture, `ext:discovery` extension record, and I-113–I-124 invariants are all folded into the canonical spec. Full text: rfcs/rfc-012-discovery-contract-text-projection.md. RFC-043 Door 3 amendment (Revision 13, 2026-10-01, effective at dataModelRevision 8): the containerId filter reads the entry ids of the container or of its effective(C) closure (one condition, not three); the conformance fixture's containers move to the entry shape. RFC-053 Door 3 amendment (Revision 14, 2026-11-05): a new conditional mechanism, Field facets, binds an implementation that reports per-field facets; [R1]–[R12] are untouched. RFC-056 Door 3 amendment (Revision 15, 2026-11-22): `DiscoveryQuery` gains `fieldFilters`, governed by the mechanism Field filters; [R1]–[R12] are untouched.


**Title**: RFC-013: Required Root Container & Structural Navigation

**RFC Number**: 013

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: `manifest.container` required; `Container.identityInstanceId`; structural navigation from membership + `precedes`.

<!-- srs-integration:v1
schema:manifest.json
schema:container.json
I-79
I-80
I-81
I-82
-->

**Proposal Artifact Path**: rfcs/rfc-013-required-root-container.md

**Content**: Makes `manifest.container` required, adds a reassignable identity pointer `Container.identityInstanceId` to both Container schemas, and defines a structural navigation model derived from existing primitives (container membership + `precedes` order). Full text: rfcs/rfc-013-required-root-container.md. Rev 7 (srs#446): [R9] tightened — a duplicate manifest.container/container-set containerId is fatal under RFC-038 [R12], no precedence; [R5] confirmed as holding without exception now that RFC-009 no longer relies on rootInstanceIds[0] position.

RFC-043 Door 3 amendment (effective at dataModelRevision 8): navigation order is the order of the root container's `memberInstanceIds` entries (identity entry excluded, depth-0 entries the sections), replacing the Rule [N+12] derivation of Change C and [R5] ([R12]); [R2] resolves entry ids; identity and anchor pointers are entry ids; and [R6] reads "is the anchor of some Container" ([R19]). Rev 9 (Door 3, RFC-052, the-greenman/srs#941; effective at dataModelRevision 10): [R1] — the manifest names the root by `rootContainerId` and the root is stored in the container set; [R9] withdrawn; every `manifest.container` reads as the container `manifest.rootContainerId` names.


**Title**: RFC-015: View-Owned Ordering & Declared Root Presentations

**RFC Number**: 015

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: `ordering.memberOrder` on `container-subset` sections + `renderedPresentations` on the manifest. Invariants I-125–I-128 (RFC-015 Rules [N+28]-[N+31]).

<!-- srs-integration:v1
schema:composition.json
schema:manifest.json
I-125
I-126
I-127
I-128
-->

**Proposal Artifact Path**: rfcs/rfc-015-view-owned-ordering-declared-presentations.md

**Content**: Separates semantic order (`precedes`) from presentational order via a view-owned `ordering.memberOrder` list on `container-subset` DocumentView sections and a normative `renderedPresentations` array on the manifest declaring the default presentation. Full text: rfcs/rfc-015-view-owned-ordering-declared-presentations.md.

RFC-043 Door 3 amendment (effective at dataModelRevision 8): `ordering.memberOrder` and Invariants I-126 and I-127 ([N+29], [N+30]) are retired and replaced by `ordering.source` (`arranged` or `rule`) and RFC-043 [R8] to [R11]; the stale-entry leniency is reversed (Change G, [R2], [R20]). The `renderedPresentations` part is unaffected.


**Title**: RFC-017: Decision-log Attachments, Base-package Settings, Archive Determinism, and srsj-gzip Retirement

**RFC Number**: 017

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: `attaches` sourceRole value + contentPath across SourceReference schemas landed. Invariants I-101–I-112 relocated to records/invariants/ and the `com.semanticops.base` `repo_settings` type (attachment_policy settings) authored in package/base (#207).

<!-- srs-integration:v1
schema:record.json
schema:note.json
schema:relation.json
schema:source-document-meta.json
schema:manifest.json
type:com.semanticops.base/repo_settings
I-101
I-102
I-103
I-104
I-105
I-106
I-107
I-108
I-109
I-110
I-111
I-112
-->

**Proposal Artifact Path**: rfcs/rfc-017-attachments-base-package-archive-determinism.md

**Content**: Defines the attachment model for decision-log repositories — an `attaches` value on the `SourceReference.sourceRole` enum, an optional `com.semanticops.base` package with `repo_settings` (attachment_policy) settings, deterministic-ZIP archive requirements, srsj-gzip retirement, and a tombstone reference-only state. Schema changes, invariants I-101–I-112, and the `com.semanticops.base/repo_settings` type are all folded into the canonical spec. Full text: rfcs/rfc-017-attachments-base-package-archive-determinism.md.


**Title**: RFC-019: Cross-Field Validation Rules — validationRules on Type and CrossFieldRule Schema

**RFC Number**: 019

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: `CrossFieldRule`/`CrossFieldRuleEffect` $defs + `validationRules` on `type.json` (`ext:cross-field-validation`); invariants I-89–I-97.

<!-- srs-integration:v1
ext:cross-field-validation
schema:type.json
I-89
I-90
I-91
I-92
I-93
I-94
I-95
I-96
I-97
-->

**Proposal Artifact Path**: rfcs/rfc-019-cross-field-validation-rules-schema.md

**Content**: Formalizes the JSON Schema `$defs` for `CrossFieldRule`/`CrossFieldRuleEffect` and the `validationRules` property on `type.json` for `ext:cross-field-validation`, and adds spec invariant records pinning the rule types and evaluation semantics. Full text: rfcs/rfc-019-cross-field-validation-rules-schema.md.


**Title**: RFC-020: Type-Level Identity Field (identityFieldId)

**RFC Number**: 020

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: `identityFieldId` on `Type` (`type.json`); inheritance + views-l2 fallback prose (`ext:type-inheritance`, `ext:views-l2`). Revision 7 (srs#728): widens Rule [N+37]'s fallback trigger on `titleFieldId` (`composition.json`); investigated but left as tracked debt: `identityFieldId`'s missing `type.json` schema description, blocked on srs-rust#868 (see Revision history row 7).

<!-- srs-integration:v1
schema:type.json
schema:composition.json
ext:type-inheritance
ext:views-l2
cell:identity
-->

**Proposal Artifact Path**: rfcs/rfc-020-type-level-identity-field.md

**Content**: Adds an optional, inheritable, overridable `identityFieldId` to `Type`, naming one field of the effective field set as the record's identity/display field, giving clients a schema-driven display-label source. Revision 7 (srs#728) widens the `titleFieldId`-absent per-record-heading fallback (Rule [N+37]) to also cover the case where the section's `titleFieldId` is declared but absent from the record's Type's effective field set. Full text: rfcs/rfc-020-type-level-identity-field.md.


**Title**: RFC-022: Relational lifecycle states — requiresRelation + transition fulfillment

**RFC Number**: 022

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: `LifecycleState.requiresRelation` (relationType/direction/enforcement) in `lifecycle.json` + inline `type.json`; invariants I-98–I-100 and I-154 (Revision 5: `record successor` derives an omitted `relationType`, [R11]).

<!-- srs-integration:v1
ext:lifecycle
schema:lifecycle.json
schema:type.json
I-98
I-99
I-100
I-154
-->

**Proposal Artifact Path**: rfcs/rfc-022-relational-lifecycle-states.md

**Content**: Adds `LifecycleState.requiresRelation` (with `relationType`/`direction`/`enforcement` hard|advisory) so a record may only rest in a state if a satisfying relation exists, plus atomic `fulfillment` on the transition write path and an at-rest validation warning. Full text: rfcs/rfc-022-relational-lifecycle-states.md. Revision 5 amends Change B: `record successor` may omit `relationType` ([R11], I-154).


**Title**: RFC-023: SourceReference vocabulary disjointness — sourceRole replaces relationType

**RFC Number**: 023

**Status**: Accepted

**Author**: Peter Brownell

**Affected Components**: `SourceReference.sourceRole` replaces `relationType` across record/note/typed-record/relations-collection schemas; invariant I-88.

<!-- srs-integration:v1
schema:record.json
schema:note.json
schema:relation.json
I-88
-->

**Proposal Artifact Path**: rfcs/rfc-023-sourceref-vocabulary-disjointness.md

**Content**: Renames `SourceReference.relationType` to `sourceRole`, de-collides its enum against the Relation vocabulary, defines the graduation mapping between the two, and adds a permanent disjointness conformance rule. Full text: rfcs/rfc-023-sourceref-vocabulary-disjointness.md.


**Title**: RFC-025: Governance Package — Primary-Export DocumentView and Seed Root Container

**RFC Number**: 025

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: Governance-package DocumentView + seed root container. No canonical spec record/schema artifact (downstream package only).

<!-- srs-integration:v1
tooling-only
-->

**Proposal Artifact Path**: rfcs/rfc-025-governance-primary-export-documentview.md

**Content**: Adds a `governance-document` DocumentView to the `com.mudemocracy.governance` package and fixes the empty-governance seed to ship a conforming root container plus a `renderedPresentations` default. Introduces no new spec types or schema fields. Full text: rfcs/rfc-025-governance-primary-export-documentview.md. RFC-043 Door 3 amendment (Revision 5, 2026-10-01, effective at dataModelRevision 8): the example root container shape and the migration step that populates the member list use ordered entries instead of rootInstanceIds plus memberInstanceIds.


**Title**: RFC-026: ext:slices — Container Slices (Subset Repository Export)

**RFC Number**: 026

**Status**: Accepted

**Author**: the-greenman (from issue the-greenman/srs#194)

**Affected Components**: `ext:slices` extension; optional `slice` block in `manifest.json` (`Slice`, `SliceSpec`, `SliceExternalRef` $defs); container-membership closure rules R1–R14; validation relaxations for slice archives.

Revision 7 (srs#766): [R5]/[R6]/[R13] and Change C/E's `containerIndex`/`instanceIndex`/`sourceDocumentIndex` references are amended by RFC-038 [R25] to resolve against the tree-authoritative container set and instance set. Restated as invariants I-152 (container set) and I-153 (instance set); the source-document clauses reuse RFC-017's own existing amendment (I-102/I-112). No conformance behavior changes — vocabulary only.

Revision 9 (srs#886, owner rulings of 2026-10-04 on srs-rust#631): a slice carries every package it uses whole and unchanged ([R15], replacing Change C item 3's merged Types/Fields `package/`); a boundary container whose identity entry is not a depth-0 entry without descendants is refused with `slice-root-identity-invalid` ([R16]); expected-absence diagnostics on a slice are info ([R17]); Change C items 2 and 6 marked as replaced by RFC-034 [R9] (I-151), with the empty-container vacuous-truth finding kept as history (moot under I-151, per the owner ruling of 2026-10-04 that RFC-034 [R9] stands). Folded into the Container-membership closure, Slice package closure (new) and Validation relaxations mechanisms. No schema change.

Revision 10 (srs#894, owner ruling of 2026-10-05, reopens Open Question 5): Invariant I-82 (a root container member that anchors no container) is info inside a slice, class (iv) of Change E item 5 and four classes in [R13]/[R17]. Folded into the Validation relaxations mechanism. No schema change.

<!-- srs-integration:v1
ext:slices
schema:manifest.json
I-151
I-152
I-153
mechanism:container-membership-closure
mechanism:validation-relaxations
mechanism:slice-package-closure
cell:portability
cell:identity
cell:reference
cell:containment
cell:repository
-->

**Proposal Artifact Path**: rfcs/rfc-026-ext-slices-subset-export.md

**Content**: Defines `ext:slices` — a normative extension for container-membership slice export as a valid `.srs` archive. A container slice carries the records reachable from a container's membership, their type/field definitions, intra-slice relations, and referenced source documents. Dangling cross-boundary relations are preserved in `slice.externalRelationRefs[]` (not silently dropped), following the `ext:federation` graceful-degradation precedent. Schema change: `docs/schema/2.0/manifest.json` gains an optional `slice` property with `$defs.Slice`, `$defs.SliceSpec` (type enum: `["container"]`), and `$defs.SliceExternalRef`. Package export — distributing a package's definitions as a `package-bundle.json` — is explicitly excluded from this RFC's scope (RFC-003). Full text: rfcs/rfc-026-ext-slices-subset-export.md.

Revision 7 (srs#766) folds RFC-038 [R25]'s amendment of [R5]/[R6]/[R13] against the tree-authoritative container set and instance set, restated as invariants I-152 and I-153. RFC-043 Door 3 amendment (Revision 8, 2026-10-01, effective at dataModelRevision 8): slice closure reads entry ids and a slice drops an excluded record's entry by the promoting removal in every container it contains. Revision 9 (2026-10-04, srs#886, Door 3): a slice carries the packages its content uses whole and unchanged, with their identity and boundaries (the used set starts from included records' Types and included relations' relation types, follows RFC-003's PINNED and LINEAGE reference sites, and closes over every definition of a used package and RFC-044 packageDependencies, transitively); export is refused with slice-root-identity-invalid when the boundary container's identity entry cannot be a root identity (RFC-043 [R2]); two expected-absence diagnostic classes are info; the container closure is RFC-034 [R9]'s declared childContainerIds closure (I-151), never a subset test, which an empty container passes vacuously. Owner ruling of 2026-10-04: I-151 stands, so an undeclared empty container is never carried and a declared child with no entries is carried; srs-rust#631 and srs-rust#1259 conform to it. Owner rulings of 2026-10-04 on the remaining Revision 9 questions: Invariant I-81 on a slice root is reported at info (Change E item 5 class iii, [R17]); Invariant I-82 was left unchanged then (no warnings under I-151), superseded by Revision 10 below; the exporter refuses with `slice-definition-identity-conflict` and `slice-package-outside-repository` and writes nothing ([R18], srs-rust#1263); Composition carriage for an unused package (Q3) is deferred. Revision 10 (srs#894, owner ruling of 2026-10-05, reopening Open Question 5): a real slice, the essay snapshot of srs-web#465, validated with 0 errors and two I-82 warnings for members that anchor no container, so Invariant I-82 is reported at info inside a slice (Change E item 5 class iv, [R13], [R17]); item 5 now lists four classes. Open Question 5 is resolved. Implementation: srs-rust#1276.


**Title**: RFC-027: Per-record relation display in document views (relationsPresentation)

**RFC Number**: 027

**Status**: Accepted

**Author**: the-greenman (from issue the-greenman/srs#212)

**Affected Components**: `ext:views-l2` `DocumentSection.relationsPresentation` (RelationsPresentation, RelationPresentationEntry $defs in document-view.json); JSON projection ProjectedRecord.relations (ProjectedRelationRow, ProjectedRelationTarget $defs in document-view-output.json); rendering rules [I-027-1]-[I-027-8]; ext:views-l2 subsection amended.

<!-- srs-integration:v1
ext:views-l2
schema:composition.json
schema:document-view-output.json
mechanism:relationspresentation-rfc-027
-->

**Proposal Artifact Path**: rfcs/rfc-027-document-view-relations-presentation.md

**Content**: Adds one optional property to DocumentSection in ext:views-l2: `relationsPresentation`. When present, each member the section renders is followed by a deterministic links block listing the member's Relations of the declared types — forward edges under a forward label, incoming edges (opt-in via `directions`) under an inverse label. Forward labels default to the installed RelationTypeDefinition label; inverse labels default to a mechanical humanization of the definition's declared inverseType query label (RFC-005); either can be overridden per view. Only stored forward edges are read (Invariant 16); every stored edge of an included type is displayed: a Relation carries no status of its own (removed with the relation provenance fields, rfc-decision-4f1e12e5; RFC-027 Revision 6). Schema changes: `document-view.json` gains RelationsPresentation / RelationPresentationEntry $defs on DocumentSection; `document-view-output.json` gains ProjectedRecord.relations with ProjectedRelationRow / ProjectedRelationTarget $defs. Serves the decision-log links-in-export residual (muDemocracy.org#48 → srs#212) and the rendered supersession audit trail (muDemocracy.org#58). Full text: rfcs/rfc-027-document-view-relations-presentation.md.


**Title**: RFC-029: Core Base Package and Required com.semanticops.core/purpose Identity Type

**RFC Number**: 029

**Status**: Accepted

**Author**: the-greenman (from issue the-greenman/srs#134)

**Affected Components**: com.semanticops.core namespace (new); com.semanticops.core/purpose Type (new Tier-2 type); manifest.json/container.json identityInstanceId descriptions; ext:repository (repo create behaviour); invariants I-85, I-86, I-87; RFC-013 I-81 (retained, layered)

<!-- srs-integration:v1
type:com.semanticops.core/purpose
schema:manifest.json
schema:container.json
I-85
I-86
I-87
-->

**Proposal Artifact Path**: rfcs/rfc-029-core-base-package-identity-type.md

**Content**: RFC-013 introduced identityInstanceId as a pointer from the root container to the repository's identity record, defaulting to an un-navigable, non-semantic Tier-0 root note. This RFC introduces a minimal com.semanticops.core/purpose Tier-2 type -- carrying a required statement field and an optional title field -- defined in an always-available core base package that every conforming SRS implementation implicitly merges into every repository's resolved package (RFC-014 R6 union), without requiring any packageRef declaration. identityInstanceId on the root container is tightened to MUST reference a Tier-2 purpose Record, superseding RFC-013's Tier-0-note default, subject to a migration grace period (R7) for existing repositories. This record was authored under issue the-greenman/srs#209 (renumbered from RFC-018 to resolve a number collision with RFC-018: Repository Changelog Extension); the RFC was originally accepted and implemented under the 018 number in July 2026 (see revision history in rfcs/rfc-029-core-base-package-identity-type.md).

RFC-043 Door 3 amendment (Revision 6, 2026-10-01, effective at dataModelRevision 8): the purpose record is placed as an entry in memberInstanceIds, depth 0 with no descendants.


**Title**: RFC-030: Rename Field's normative `selectOptions` property to `allowedValues`

**RFC Number**: 030

**Status**: Implemented

**Author**: the-greenman (from issue the-greenman/srs#232)

**Affected Components**: §04-2-4-2 Field subsection (the former com.semanticops.spec/field type-definition record was a duplicate of it and is retired — #275); Notational conventions mechanism (formerly §03-1 Version semantics subsection); §04-7 Vocabulary and Term subsection (invariant V3); docs/schema/2.0/package-bundle.json (embedded Field shape)

<!-- srs-integration:v1
mechanism:field
mechanism:notational-conventions
mechanism:vocabulary-and-term
schema:package-bundle.json
-->

**Proposal Artifact Path**: rfcs/rfc-030-field-allowed-values-rename.md

**Content**: The normative spec named a Field (Tier 2) property `selectOptions`, while the JSON Schema (docs/schema/2.0/field.json), the reference Rust engine (srs-core::Field::allowed_values), and every published Field instance already used `allowedValues`. This RFC corrects the spec prose -- and a second, previously-unnoticed schema drift in docs/schema/2.0/package-bundle.json's embedded Field shape -- to the already-shipped name `allowedValues`, with no breaking change to any schema, engine, or instance data. TypedField (Tier 1) is unrelated and untouched -- its `selectOptions` property is correctly named in both spec and schema. This RFC renames text originally authored by RFC-006 (vocabulary/Term substrate) without altering its exclusivity or resolution semantics.


**Title**: RFC-031: IDL/Schema conformance check — prose ↔ JSON Schema drift gate

**RFC Number**: 031

**Status**: Implemented

**Author**: Claude Code (agent), on behalf of the repository owner (from issue the-greenman/srs#238)

**Affected Components**: tooling-only — adds scripts/check-idl-schema-conformance.mjs and scripts/idl-schema-conformance-allowlist.json, wired into scripts/check-release-drift.mjs; no docs/schema/2.0/*.json or record-shape changes.

<!-- srs-integration:v1
tooling-only
-->

**Proposal Artifact Path**: rfcs/rfc-031-idl-schema-conformance-check.md

**Content**: Closes the-greenman/srs#238: nothing checked that the prose pseudo-IDL embedded in spec records and the docs/schema/2.0/*.json JSON Schema files agree. Adds a CI-gated conformance check (scripts/check-idl-schema-conformance.mjs) comparing property set, optionality, and (for primitives/arrays/enums) declared type across all 18 mapped entities, with an issue-linked allowlist for currently-known gaps. Schema-generation-from-records is evaluated and explicitly deferred (blocked by real architecture facts, not effort — see the RFC's Alt A). Reproduction against origin/master confirms it fires on the-greenman/srs#234 and #235, stays silent on the already-fixed #232. Eight follow-up issues (the-greenman/srs#247-254) and one (the-greenman/srs-rust#777) were filed for discrepancies the audit found. Full text: rfcs/rfc-031-idl-schema-conformance-check.md.


**Title**: RFC-033: Self-hosting the meta-model — the frozen-seed bootstrap package

**RFC Number**: 033

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: Self-hosts the SRS meta-model as SRS Type records in the frozen `com.semanticops.srs/metamodel` package (10 Types + 55 Fields); adds optional `dataModelRevision` (folds #265) to manifest/package-manifest/package-bundle schemas; adds the per-emitter fidelity dashboard; supersedes RFC-004's schema-notation vocabulary (reuses its projection-rules).

<!-- srs-integration:v1
schema:manifest.json
schema:package-manifest.json
schema:package-bundle.json
type:com.semanticops.srs/field
type:com.semanticops.srs/type
type:com.semanticops.srs/field-type
type:com.semanticops.srs/field-assignment
type:com.semanticops.srs/exact-type-ref
-->

**Proposal Artifact Path**: rfcs/rfc-033-self-host-metamodel-frozen-seed.md

**Content**: Expresses Field, Type, FieldAssignment and their value-objects as SRS Type records in a frozen com.semanticops.srs/metamodel package; keeps docs/schema/2.0/{field,type}.json as the never-re-derived bootstrap fixed point; adds a monotonic dataModelRevision stamp (#265) and a per-emitter fidelity dashboard; supersedes RFC-004's schema-notation vocabulary while reusing its projection-rules. Full text: rfcs/rfc-033-self-host-metamodel-frozen-seed.md.


**Title**: RFC-032: The Field type model — decomposed value type, composite range, maps, and FieldGroup subsumption

**RFC Number**: 032

**Status**: Implemented

**Author**: Claude Code (agent), on behalf of the repository owner (from issue the-greenman/srs#261; delivers Task #257, folds in #239)

**Affected Components**: docs/schema/2.0/field.json (valueType → fieldType model, Changes A–D/F); docs/schema/2.0/type.json (RequiresRelation.relationType → list, Change F; FieldAssignment cardinality props removed at the #242 Phase B cutover (RFC-039); Rev-7 conditional-required predicate description); docs/schema/2.0/package-bundle.json (embedded Field parity); docs/schema/2.0/theme.json and document-view.json (Rev-7 extension-rule predicates). RFC-032 Rev 7 also amends RFC-012 [R8]/I-120 Text Projection, RFC-019 [R6]/I-94 conditional-required, ext:themes-l1 [T-9], and ext:views-l2 [N+1], including the transition-only FieldAssignment.repeatable conjunct and its atomic Phase-B removal gate. Tier-1 TypedField.valueType stays unchanged until its explicit #242 Phase-B disposition. Rev 8 (srs#729): [R3] widened from string-only to string-or-integer for valueDomain, matching the implementation (srs#534) and the spec repo's own `com.semanticops.srs/tier` field; docs/schema/2.0/projection-rules.md's mapping table updated to match, no schema JSON changed.

<!-- srs-integration:v1
schema:field.json
schema:type.json
schema:package-bundle.json
schema:theme.json
schema:composition.json
I-94
I-120
ext:discovery
ext:themes-l1
ext:views-l2
-->

**Proposal Artifact Path**: rfcs/rfc-032-composite-field-range.md

**Content**: To self-host its meta-model (epic #256), SRS must describe Field/Type in its own type system — but Field.valueType is a closed scalar enum that cannot express nested objects, lists, typed references, constraints, or open extension bags, and it conflates four axes (#239). This RFC replaces valueType with an orthogonal fieldType model (datatype × cardinality × value-domain × format × constraints) where datatype may be a reference to another Type (ref, inline or reference), a value-of-a-sibling-type (dependent), or an open string-keyed collection (map). It subsumes FieldGroup into the ref mechanism (removal + instance migration were gated with #242 and landed at its Phase B cutover, RFC-039) and resolves every apparent union as dependent-typing, cardinality, a discriminated family, or a map. No sum-type construct is added. Delivered here as a SCRIPTED, TESTED migration: docs/schema/2.0/{field,type}.json edited to the new model; a deterministic transform (scripts/migrate-rfc-032-field-type.mjs over scripts/lib/rfc-032-fieldtype.mjs) rewrote all 95 legacy field definitions per Change H (idempotent, R1–R11-validated, minimal-diff); a runnable paper proof (11/11), a per-row migration test (Change H), and a conformance fixture exercising every mode with committed Change-G projection goldens (tests/rfc-032/) all pass under scripts/validate-all.mjs. Breaking at the definition layer (owner: no external consumers; a stable public spec must not freeze a flawed model). Full text: rfcs/rfc-032-composite-field-range.md. Revision 7 records the owner-ratified post-acceptance erratum for four legacy valueType-subset rules: exact fieldType predicates, complete new-datatype/string-format dispositions, the unchanged transitional Tier-1 rule, and fail-closed criteria for removing the legacy repeatable conjunct only in #242 Phase B. Revision 8 (srs#729, Door 3): [R3]'s valueDomain restriction widened from datatype==string to datatype==string-or-integer, matching the implementation's long-standing behavior (srs#534) and closing the drift against the spec repo's own tier Field.


**Title**: RFC-035: JSON Schema emitter — projecting the self-hosted meta-model (records → 2020-12)

**RFC Number**: 035

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: Defines the emitter that projects the self-hosted meta-model Type records to JSON Schema 2020-12 via a neutral IR, generalizing RFC-032's per-fieldType `projectField` to whole entities. Ships a Node reference emitter (`scripts/lib/schema-emitter.mjs`) verified two ways: Tier-1 byte-for-byte determinism goldens (`tests/rfc-035/`) and a Tier-2 `emitter ⊆ frozen seed` structural closure (`scripts/rfc-035-closure-test.mjs`, discharging RFC-033 [R4](b)). Relocates the normative `projection-rules.md` to `docs/schema/2.0/`. The `srs-projection` core service / `srs schema generate` CLI / WASM binding are specified but implemented at the #260 cutover (ADR-004). Tooling + docs only — no entity-schema or record artifact is folded into the canonical spec.

<!-- srs-integration:v1
tooling-only
-->

**Proposal Artifact Path**: rfcs/rfc-035-schema-emitter.md

**Content**: The JSON Schema emitter for the self-hosted meta-model: meta-model Type records → a target-neutral IR → JSON Schema 2020-12 definition schemas, generalizing RFC-032 `projectField` to whole entities. Verification is two-tier — byte-for-byte determinism against the emitter's own goldens, plus an `emitter ⊆ seed` structural closure over the covered authoritative features (with a documented-divergence register and exclusion set). Relocates `projection-rules.md` to a live normative home and stamps `dataModelRevision` on the generated bundle. Node reference emitter now; srs-projection/CLI/WASM at the #260 cutover. Full text: rfcs/rfc-035-schema-emitter.md. RFC-053 Door 3 amendment (Revision 8, 2026-11-05): `projection-rules.md` gains the section *The authoring projection: Field identity*; the validation projection and RFC-040's sections are unchanged.


**Title**: RFC-036: Composite rendering — view-owned renderer dispatch for composite-range fields

**RFC Number**: 036

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: View-owned composite renderer dispatch (`FieldView.compositeRenderer`, `DocumentSection.compositeRenderers`, `DocumentView.compositeRenderers`); normative composite baseline rendering; the `table` renderer over a structured value shape; `ElementTemplates.compositeFieldRowTemplates` superseding `groupFieldRowTemplates`; the RFC-007 `[FG-Cx*]`/`[T-Gx*]`/`[T-Cx*]` retirement schedule; Invariant 1 and Invariant 13 extended to the new bindings and to Discovery Text Projection.

<!-- srs-integration:v1
ext:views-l1
ext:views-l2
ext:themes-l1
schema:view.json
schema:composition.json
schema:theme.json
I-1
I-13
-->

**Proposal Artifact Path**: rfcs/rfc-036-composite-rendering.md

**Content**: Restores the rendering-dispatch capability that RFC-032 strands when it subsumes FieldGroup into composite range, and relocates it from the Type to the View, where RFC-015 places presentation and where `FieldView` already carries `displayHint`/`editorHintOverride`. Specifies the `table` renderer against a structured value shape (`columns: string[]`, `rows: ref(Row)[] inline`, `Row.cells: string[]`, `widths: number[]`) rather than JSON-in-text; specifies composite baseline rendering, which every fallback path depends on and which no document had defined; maps every RFC-007 rendering rule onto the new mechanism, including the one and a half that cease to be renderer concerns; and specifies the deterministic corpus migration. Design only — the inline-composite value carrier, the fixture and the migrations are #242. Full text: rfcs/rfc-036-composite-rendering.md.


**Title**: RFC-037: Normative field-row rendering baseline

**RFC Number**: 037

**Status**: Implemented

**Author**: the-greenman

**Affected Components**: The normative emitted form of a field row on the Default Rendering Baseline for `markdown`, `adoc`, `text` and `html`, scalar and multi-entry, together with the row-separation and block-list-termination rules without which a following row is swallowed as a CommonMark lazy continuation; cardinality-neutral entry ordering across `fieldType.cardinality: "list"` and the legacy `entries` path; composite-range fields (`datatype: "ref"` with `mode: "inline"`) carved out to RFC-036 Change C while reference-mode `ref` fields keep the ordinary row form per [CR-036-3]; Tier 1 and Tier 0 covered; empty-string and empty-sequence absence enforced as Step 2 already declares; the portable `(empty)` placeholder, promoting RFC-001 Step 4's MAY to a MUST; `[T-8]`'s rule text and injection table amended so `srs-fieldname-*` derives from `Field.name`, label/value classes join the contract with aliases sunset at the #242 cutover, and class emission no longer depends on `ext:themes-l1` being declared; relation rows given `srs-relationtype-*` in place of the field-identity class, making RFC-027's rule satisfiable and bounding its unbounded "other formats" clause; the terminal rung of RFC-036's row-template ladder, closing its Open Question 2.

Revision 5 adds `FieldView.labelMode` (`inline` | `none`): the first mechanism by which a field row may omit its label, placed on the View because a Type is MEANING and label presence is a property of the document. `[T-3]`, `[T-6b]` and `[FR-037-19]` are untouched and `[FR-037-22]` states the closure: the View is the single home, and no Theme-side path exists.

<!-- srs-integration:v1
ext:views-l2
ext:views-l1
ext:themes-l1
schema:view.json
-->

**Proposal Artifact Path**: rfcs/rfc-037-normative-field-row-rendering-baseline.md

**Content**: RFC-001 Change A fixes which fields render, in what order, and with what label, then stops: "Step 4 — Render" never says what a rendered field row is. RFC-002 specifies `ElementTemplates.fieldRow` purely as a wrapper receiving finished content, so the unwrapped element remains undefined. RFC-037 supplies that missing referent as normative per-format forms, and supplies the separation rules that make a sequence of rows well-formed.

This repairs live defects rather than only filling a gap. RFC-027's Rows bullet requires other formats to use "the same label/value markup that implementation emits for a field row" — a referent that did not exist, over a format set left unbounded. RFC-036's row-template ladder bottoms out on the same undefined rung (its Open Question 2).

Scalar rows are `**<label>**: <value>` in `markdown`, `*<label>*: <value>` in `adoc`, `<label>: <value>` in `text`, and a `div`/`strong`/`span` structure carrying `srs-field`, `srs-field-label` and `srs-field-value` in `html`. Multi-entry values render as block lists, never comma-joined, selected by cardinality rather than element count; continuation is two-space in `markdown`/`text` and a `+` list continuation in `adoc`, where indentation alone does not attach a block to a list item. Consecutive rows are blank-line separated and a block list is terminated before whatever follows. Scalar values are emitted verbatim and unindented.

Label and value content is verbatim in the text formats — field values in this model routinely are markup — and escaped in `html`, where the baseline performs no markup conversion. Label resolution is unchanged and not humanised. The class identity `srs-fieldname-{fieldName}` is pinned to `Field.name`, never `FieldAssignment.displayLabel`, and is emitted whether or not `ext:themes-l1` is declared; a relation row carries `srs-relationtype-{relationTypeKey}` in its place. Unprefixed `field-label`/`field-value` survive as compatibility aliases and retire at the #242 cutover alongside the `[T-Gx*]`/`[T-Cx*]` retirement [CR-036-19] already schedules.

Inter-element whitespace in the `html` form is not normative, following the precedent [CR-036-15] sets for pinned HTML output; a single-line serialisation is RECOMMENDED so conformance fixtures have a canonical form.

No schema file changes. Implementation is srs-rust#782; correcting empty-string absence there is expected to remove 86 committed empty-value rows from `docs/spec/` on the next publication — a correction to the figure of 92 originally recorded on #294, which no measurement reproduces.

Full proposal and design history: `rfcs/rfc-037-normative-field-row-rendering-baseline.md`.

Revision 5 (srs#827, Door 3): `FieldView` gains an optional `labelMode`, `"inline"` (default) or `"none"` (the value alone, no label, no colon). Rules [FR-037-20] to [FR-037-22].


**Title**: RFC-039: Name-keyed fieldValues — the recursive Record value carrier

**RFC Number**: 039

**Status**: Implemented

**Author**: the-greenman

**Affected Components**: The Tier-2 `Record` instance carrier: `fieldValues` changes from an array of `{fieldId, value}` pairs to an object keyed by `Field.name` verbatim, whose value space is one recursive rule identical to RFC-032 `projectField`'s instance space — making a Record valid against its Type's projected JSON Schema by construction. Retires FieldGroup, `Type.fieldGroups`, `groupValues`, `ext:repeatable-fields` `entries`, and the deprecated `FieldAssignment.{repeatable,minItems,maxItems}` trio; relocates per-value provenance to a parallel `fieldMeta` sibling; reconciles Tier-1 `TypedField.valueType`/`selectOptions` to an inline `fieldType`. Narrows RFC-035 [R4]'s name projection to the in-scope meta-model Types and fixes verbatim `Field.name` keys for domain Types. Establishes `Field.name` uniqueness within a Type's effective field set. Discharges obligations RFC-032 (Change E, OQ4), RFC-033, RFC-035, RFC-036 (`document-view-output.json`, `theme.json` [CR-036-18], [CR-036-19], Open Question 3) and RFC-037 ([FR-037-14]) deferred to #242 by name; records conflicts with RFC-012 and RFC-031 for Phase B. Phase A was the design and migration plan; the cutover, Phase B, landed composed with RFC-038 in one first-party release train (srs#242, closed), so both phases are delivered.

Phase A folded no canonical record or schema artifact; its normative changes landed at the Phase-B cutover, where the `srs-integration:v1` manifest below was declared and the interim grandfather entry in `rfcs/integration-allowlist.json` was removed.

<!-- srs-integration:v1
schema:record.json
schema:type.json
schema:document-view-output.json
schema:theme.json
type:com.semanticops.spec/table
I-129
I-130
I-131
I-132
I-133
I-134
I-135
I-136
I-137
I-138
I-139
I-140
I-141
-->

**Dependency Refs**:  RFC-053 (Revision 7, non-normative row) reverses the prose retirement of `x-srs-field-id` for the authoring projection only; conformance rules and `rfc-decision-7d3dda60` are unchanged.

**Proposal Artifact Path**: rfcs/rfc-039-record-field-value-carrier.md

**Content**: Phase A of issue #242. A Tier-2 Record stores its field values as an array of `{fieldId, value}` pairs, and JSON Schema validates object properties by name — so a Type cannot project into a standard JSON Schema that validates its own Records' field values without a `contains` clause plus an `if`/`then` branch per field, with field-id uniqueness not expressible at all. This blocks epic #256's requirement that a Type project by direct implementation.

RFC-039 replaces `fieldValues` with an object keyed by `Field.name` verbatim. Its value space is a single recursive rule that is exactly RFC-032 `projectField`'s instance space read from the value side, so instance shape and projected schema are one rule in two directions rather than two sources of truth. Scalars, lists, inline composites and lists of inline composites all become expressible — the last being the case tables need and the reason FieldGroup, `groupValues` and `entries` retire together.

Grounding: RFC-035 [R4]'s unqualified `snake_case` → `lowerCamelCase` rule is deliberately narrowed to the frozen-seed meta-model; domain projection and instance keys use `Field.name` verbatim. RFC-035's Node reference emitter does not currently encode that scope distinction, while the separate Rust draft-07 domain service already emits names verbatim. The mutable-attribute objection to name-keying does not survive the spec: a `Field.name` change requires a new UUID, so the name is as stable as the `fieldId` it replaces. No `Field.name` uniqueness rule exists at any scope today; this RFC establishes one at the weakest sufficient scope, the effective field set, with I-19 as the Tier-1 precedent and RFC-032 `dependsOn` as an existing Tier-2 consumer of unambiguous sibling names.

Per-value provenance moves to a parallel `fieldMeta` sibling rather than a wrapper (which would defeat the projection) or deletion (which would strand a designed-for capability). Record-level `sourceRefs` is used by 231 of 355 Tier-2 Records; per-value `source` once.

The migration is specified in both layers and is written to abort rather than skip on every schema-legal input the new shape cannot express. The first-party corpus is five instance-bearing trees — 386 Tier-2, 2 Tier-1, 22 Tier-0, 1490 field values — of which two are still pre-RFC-032, as is muSrs. The compatibility window is zero-length by owner decision, recorded rather than drifted into; rollback is reverting the composed release train.

Twenty conformance rules. The do-nothing alternative is evaluated and rejected on measured grounds.

Full proposal and design history: `rfcs/rfc-039-record-field-value-carrier.md`.


**Title**: RFC-038: Tree-authoritative repositories and conflict-free Git storage

**RFC Number**: 038

**Status**: Accepted

**Author**: the-greenman

**Affected Components**: Repository membership authority moves from `manifest.json` to the authoritative store, resolving a standing contradiction in which the manifest schema and the `RepositoryManifest`/JSON-Store prose call `instanceIndex` authoritative while RFC-012 [R6], RFC-013 [R2], I-80 and I-118 call it a cache that the instance files override. Resolved in favour of the already-ratified tree-authoritative rule, and supplies the enumeration contract RFC-013 [R2] never defined: reserved instance roots anchored at the repository root and at every directory holding a conforming package manifest (not at `packageRefs`, which misses 7 live instances); declared-then-validated classification with a shape fallback, because 29 live Tier-2 Records carry no `$schema` and the one record declaring `record.json` most loudly does not conform to it; a closed candidate policy using the most-specific reserved location, with package manifests admissible and source-document payloads opaque; standalone `relations/<relationId>.json` files retiring the live relations-collection; retirement of `instanceIndex`, `containerIndex`, `sourceDocumentIndex`, `relationsChecksums` and `relationsPath`; sidecar-authoritative source documents; derived catalogs gated on a store validity token; snapshots carrying all six authoritative sets; and a backend-neutral enumeration interface returning logical identifiers with paths as adapter-private locators.

Amends standing rules and migration obligations across four Accepted RFCs: RFC-039 [R13]/[R14], RFC-026 [R5]/[R6]/[R13] and its migration steps, RFC-013 [R6]/[R9], and RFC-017 [R2]/[R12]. Establishes version discrimination via `dataModelRevision` plus an `srsj` bump to "2", closing a silent-empty-repository failure mode. Composed with RFC-039 in one first-party cutover at a single `dataModelRevision: 2`; neither ships alone. Revision 5 measures `muSrs`: 32/32 instance parity, 21 relations and two package manifests. Revision 6 fixes the root Container. Revision 7 treats every remaining item as a migration repair: gallery is the third repository and receives a marker; the discovery and RFC-032 fixtures stay test data; revision history receives its owed schema; the namespace-specific governance package owns its 27 byte-identical definitions; and the two published governance packages join the cutover. Revision 8 closes five review findings in the Phase-B contract without reopening a decision: a third owed schema (`protocol.json`, absent while both governance packages declare a protocol, so [R24] would leave them unloadable at the generation they are stamped to); `core-bundle.srsj` joins the stamping inventory because [R21] binds packages as well as repositories; [R8]'s blanket `additionalProperties: false` conjunct is scoped to multi-member admissible sets and `relation-type.json` is closed to make it true; the relation-collection count is reconciled to 3 non-empty collections, with the empty fixture collection named as excluded; and `relation.json` is stated as 17 properties / 5 required throughout. Revision 9 records the owner's disposition of Phase 0 step 2, the single item Revision 8 left open: `spec/srs-purpose-and-scope.md` is moved out of `sourceDocumentsPath` rather than adopted, so the cutover adds no source-document membership anywhere and `srs/`'s source-document set stays at the 4 already-indexed documents; this reopens nothing and adds no policy choice of its own.

Accepted in Revision 9. The #297 ecosystem cutover (closed 2026-08-14) implemented the schema cutover, dataModelRevision bump and migration flip; it did not leave RFC-038 with a declared srs-integration manifest. The remaining fold is tracked live by #633: declaring the manifest tokens across the schemas and records this RFC governs or amended. RFC-038 is grandfathered against #633 in `rfcs/integration-allowlist.json`; remove that entry when #633 folds this contract into canonical records, schemas, implementations, and migrated artifacts.

<!-- srs-integration:v1
schema:manifest.json
schema:relation.json
schema:relation-type.json
schema:protocol.json
schema:srsj-envelope.json
I-46
I-49
I-50
I-80
I-82
I-102
I-112
I-118
I-136
I-152
I-153
mechanism:conformance-requirements
mechanism:conflict-resolution-identity-and-information
mechanism:file-format
mechanism:path-conventions-in-data
mechanism:ext-repository-conformance-requirements
tooling-only
# Cross-RFC amendments: resolveToken recognizes only I-<n> / ext: / schema: / type: /
# section: / subsection: / concept: / mechanism: / cell: -- there is no "amends:" or "rfc:"
# token kind for "RFC-038 amends RFC-N [Rn]". Each amendment named above is accounted for
# through the tokens above, or noted here where it is not yet folded:
# - RFC-039 [R14] -> I-136, restated against the authoritative instance set.
# - RFC-039 [R13] is migration-only per RFC-039's own text ("govern the one-off migration
#   ... neither group needs a carrier record") -- that migration already ran at #242/Phase B.
# - RFC-013 [R6] -> I-82, restated against the container set.
# - RFC-013 [R9] is self-annotated in its own .md ("Amended by RFC-038 [R25] ... further
#   amended by srs#446") -- the no-precedence-resolution clause it invokes is folded via
#   mechanism:conflict-resolution-identity-and-information.
# - RFC-017 [R2]/[R12] -> I-102 and I-112, restated against the sidecar scan rather than the
#   retired sourceDocumentIndex.
# - RFC-026 [R5]/[R6]/[R13] -> I-152 (container set) and I-153 (instance set), restated
#   against the tree-authoritative store. RFC-026 Revision 7 (srs#766) also amends the
#   .md's own rule/prose text, which previously read against containerIndex/instanceIndex
#   verbatim with no amendment annotation.
-->

**Proposal Artifact Path**: rfcs/rfc-038-tree-authoritative-storage.md

**Content**: A conforming SRS repository answers "what is in this repository?" twice, and the two answers are governed by ratified rules that contradict each other. `docs/schema/2.0/manifest.json` calls the manifest "the authoritative index" and requires `instanceIndex`; the `RepositoryManifest` prose says "an instance not in the index is not a member, even if its file is present". RFC-012 [R6], RFC-013 [R2], I-80 and I-118 say the opposite. Implementations have quietly picked one.

Because membership is recorded centrally, every write that adds an instance edits the same file. `srs/manifest.json` is 95,846 bytes across 3,560 lines indexing 375 instances; adding one Tier-0 Note writes the note and then edits the file every other concurrent writer is editing. PR #291 is the reproduction: six independent notes, unique paths, no semantic overlap, conflicting PR. Relations have the same shape — 243 across 3 non-empty live collections in the full migration scope, 205 of them in one `srs/` file.

RFC-038 makes the authoritative store answer membership and the manifest a stable descriptor. Its substance is the enumeration contract, because RFC-013 [R2] defines membership as "the union of the instance files declared by the repository" without ever saying how a repository declares them: remove the index without defining enumeration and membership becomes undefined for the first time.

Evidence drove the design corrections. Keying discovery on declared package boundaries loses 7 of 375 `srs` instances, which sit beside an undeclared sixth package manifest, so the rule keys on the presence of a conforming manifest instead. Requiring `$schema` would invalidate conforming Records, and declaring it does not imply conformance. Retiring `sourceDocumentIndex` costs zero tombstones. The `muSrs` cross-check then exposed two package roots with 27 duplicate definitions, conflicting inline/file root Containers, source payloads accidentally made fatal, and package manifests absent from their own admissible set; Revision 5 closes each rule and migration gap. Revision 7 turns the remaining work into explicit repairs rather than owner choices. Revision 8 adds the two schema gaps that fail-closed loading turns into prerequisites — an absent `protocol.json` that both governance packages need, and `relation-type.json`'s missing `additionalProperties: false` — and stamps `core-bundle.srsj`, which [R21] would otherwise make unreadable. Revision 9 records the owner's disposition of the one item Revision 8 left open, moving `spec/srs-purpose-and-scope.md` out of the source-document set rather than adopting it.

Independent implementations of the proposed discovery rule return exactly the indexed instances in both measured live repositories: 375/375 for `srs` and 32/32 for `muSrs`, with zero discovered-only, indexed-only, or path-disagreement cases. No instance moves; the remaining non-instance repairs have defined outcomes. Full text: rfcs/rfc-038-tree-authoritative-storage.md. RFC-043 Door 3 amendment (Revision 14, 2026-10-01, effective at dataModelRevision 8): entries of memberInstanceIds are never sorted or reordered by a canonicalizer, archive writer or enumeration; a deleted record's entry is removed by the promoting removal and an unresolved entry is a validation error repaired by the repair operation. Rev 16 (Door 3, RFC-052, the-greenman/srs#941; effective at dataModelRevision 10): [R1]'s root-container exception removed (the manifest is authoritative for no content set); [R22]'s manifest clause, Change F's root-delete paragraph and Change K's retained list amended; the root container is stored in the container set.

Rev 17 (Door 3, RFC-051, the-greenman/srs#940; effective at dataModelRevision 11): containers are stored per entry; [R5], [R8], [R9], [R13], [R14], [R22] and [R23] amended.


**Title**: RFC-040: Metamodel v1.1.0 — the definition-layer train

**RFC Number**: 040

**Status**: Implemented

**Author**: #273 planning session (scheduled, complicated-mode), assembling owner rulings of 2026-07-31 … 2026-08-23

**Affected Components**: com.semanticops.srs/metamodel (v1.0.0 → v1.1.0), docs/schema/2.0/{field,type,note,record,package-manifest}.json reference forms, scripts/gen-metamodel-package.mjs, scripts/lib/schema-emitter.mjs, projection-rules.md, metamodel-fidelity.md, RFC-033/RFC-035 closure tests, the RFC-031 residual allowlist, design-note 045.

<!-- srs-integration:v1
cell:reference
cell:conformance
cell:identity
schema:blueprint.json
schema:composition.json
schema:field.json
schema:manifest.json
schema:note.json
schema:package-bundle.json
schema:package-manifest.json
schema:protocol.json
schema:record.json
schema:relation.json
schema:type.json
ext:type-inheritance
ext:lifecycle
ext:cross-field-validation
I-39
I-40
I-41
I-42
I-43
I-88
I-97
type:com.semanticops.srs/type
type:com.semanticops.srs/cross-field-validation-facet
type:com.semanticops.srs/inheritance-facet
type:com.semanticops.srs/lifecycle-facet
-->

**Proposal Artifact Path**: rfcs/rfc-040-metamodel-v1-1-0.md

**Content**: The metamodel v1.1.0 train plan for srs#273 (epic #256 spine task 4a-0): model the live post-#242 definition layer as SRS records (extension facets as separate Types via ext:type-inheritance; the seven nested value objects; the documentation-only FieldAssignment.description slot), remove both defaultValue sites and deprecatedAt per rfc-decision-0225099b and the #234 ruling, add Type.lineage/provenance, add conditional-forbidden with both-emitter conditional projection, teach the emitter the instance-facing (closed-except-meta) vs definition-facing (closed) distinction per rfc-decision-2e0cd70a, execute the reference-taxonomy definition-layer edits (rfc-decision-c8704763) and the RFC-023 sourceRole migration, implement the #274 reader projection (property table primary), and tighten the closure tests to byte-for-byte regeneration including annotations and $defs — the seed remaining authoritative (the #260 authorship flip is excluded on owner hold). Six sequenced execution units; every decision lands with its enforcing mechanism. Zero open decisions; zero parks.


**Title**: RFC-041: RecordPropertyView — a row kind for record-level properties in views

**RFC Number**: 041

**Status**: Accepted

**Author**: design dialogue draft (from srs-rust#889)

**Affected Components**: View.fieldViews[] is widened to admit RecordPropertyView; ext:views-l2 consumed the widened row list unchanged through Revision 3. Property vocabulary derivation mirrors rfc-decision-c8704763 item 4 (definitionType enum derivation, RFC-040 Change H.4).

Revision 4 (srs#365, Door 3, srs#512): document-view-output.json's ProjectedRecord gains an optional properties[] array (new .ProjectedPropertyRow) so a non-omitted RecordPropertyView row survives into the JSON projection with its resolved label and value, not just rendered markup ([R8]). Owner ruling (2026-09-01, verbatim): "Projections should ideally contain a full machine readable form so that they can enable transformations." Follow-up: the-greenman/srs-rust#817 (extended scope).

<!-- srs-integration:v1
cell:description
cell:reference
ext:views-l1
schema:view.json
schema:document-view-output.json
-->

**Proposal Artifact Path**: rfcs/rfc-041-record-property-view.md

**Content**: Adds RecordPropertyView as a sibling row kind to FieldView in ext:views-l1's row list (View.fieldViews[]), addressing record-level properties (lifecycleState, tags, createdAt, updatedAt) that sit outside fieldValues and so have no addressing mechanism today. Closes srs-rust#889: since rfc_status retired to the spec-rfc-process Lifecycle (srs#447/PR #507), the rfc-catalog/decision-log lost their rendered Status lines because FieldView only ever addresses fieldId and lifecycleState has no fieldId. RecordPropertyView.property's value domain is a closed, generated enum derived from record.json's own top-level property list, mirroring the derivation already ruled for definitionType (rfc-decision-c8704763 item 4). The FieldView-widening alternative is explicitly rejected (rfc-decision-2a1e1590's state carve-out). Charter Check: cell:description + cell:reference, decision_mode complicated.


**Title**: RFC-034: Container Structure and Nesting

**RFC Number**: 034

**Status**: Accepted

**Author**: design dialogue draft (srs#267); Revision 5 executes rfc-decision-0750c62f

**Affected Components**: Container membership semantics (direct/effective), the new optional Container.childContainerIds nesting edge in container.json, manifest.json#/$defs/Container and the SRSJ Container shape; containers_for_instance (I-66); RFC-012 containerId discovery (I-118, discovery.json/composition.json); RFC-011 containerScope (I-144, ext:views-l2); RFC-026 container-slice closure (ext:slices); new invariants I-146 to I-151 carrying [R1]-[R4], [R6], [R7], [R9]; the core Container subsection (retired srs#705 — content lives in the Container mechanism leaf under the Container concept), Container concept and design-note 013.

<!-- srs-integration:v1
cell:containment
schema:container.json
schema:manifest.json
schema:srsj-envelope.json
schema:discovery.json
schema:composition.json
I-66
I-118
I-144
I-146
I-147
I-148
I-149
I-150
I-151
ext:discovery
ext:views-l2
ext:slices
-->

**Proposal Artifact Path**: rfcs/rfc-034-structural-container-composition.md

**Content**: Defines a Container as an explicit, declared scope on the expression plane (rfc-decision-0750c62f). Direct membership is rootInstanceIds ∪ memberInstanceIds (Change A); nesting is declared through the new optional childContainerIds edge and effective membership is the recursive, deduplicated closure over it (Change B); Relations, contains included, never define membership, while contains remains the part-of tree and must still be maintained (Change C); containers_for_instance, member resolution, RFC-011 containerScope (explicit = direct, subtree = effective), RFC-012 containerId filtering and RFC-026 slice closure use that one definition (Change D); queries are separate, read-only selections (Change E). Conformance rules [R1]–[R9]. Accepted by the owner 2026-09-06 (srs#267) as Revision 5; renamed from 'Structural Container Composition' per rfc-decision-92d2da05. Charter Check: cell:containment, decision_mode complicated.

RFC-043 Door 3 amendment (effective at dataModelRevision 8): direct membership `direct(C)` is the set of entry `instanceId` values of `memberInstanceIds`, an ordered outline read flat, replacing `rootInstanceIds ∪ memberInstanceIds` ([R3], [R4]); "unordered" is removed for `memberInstanceIds` and kept for `childContainerIds` order ([R5]); I-20, I-21, I-66, I-118 and I-146 are amended, and slice closure reads entry ids ([R18]).


**Title**: RFC-042: The concept tree is the spine of the specification

**RFC Number**: 042

**Status**: Accepted

**Author**: design dialogue draft (srs#558; owner ruling 2026-09-05, srs#556 comment 5552715003)

**Affected Components**: The com.semanticops.spec authoring package (srs/package/spec-authoring-core/): section and subsection retire as authored structure; a new mechanism Type; concept and example revived as carrying Types; invariant.applies_to retires; the spec repository's compositions, root container and Part containers; RFC-016 [R6] (index grouping, superseded here); the scripts/check-spec-coherence.mjs contract (srs#560); the normativeSites entry of scripts/spec-language-registry.json. Revision 5 (srs#796, executing rfc-decision-8aed3412) amends Change G and [R13] on this RFC's own surface: a declared child container renders as a nested section under containerScope subtree on the container-subset source, and the flat-Composition limit Revision 2 recorded is lifted. Two additive, default-preserving schema changes: containerScope on the container-subset SectionSource (composition.json) and recursive sections on ProjectedSection (document-view-output.json). No dataModelRevision change (stays at 7). cell:portability joins the cell set at Revision 5. Canonical folding executes as the Wave 3 units srs#559 (mechanism Type + exposition_role/layer/relations), srs#562 (un-bake 127 headings into records), srs#563 (rewrite Parts I-IV reading order), srs#564 (invariants inline, generated index) — none has executed yet, so this record is grandfathered in rfcs/integration-allowlist.json pending their completion.

<!-- srs-integration:v1
cell:containment
cell:reference
cell:portability
schema:composition.json
schema:document-view-output.json
-->

**Dependency Refs**: Builds on RFC-013 (root container and structural navigation), RFC-015 (view-owned ordering), RFC-016 (invariant projection, [R6] superseded here), RFC-020 (identityFieldId), RFC-034 (Container Structure and Nesting, Accepted Revision 6, declared membership). Consults rfc-decision-0750c62f, rfc-decision-0118e938, rfc-decision-cce3c00e, rfc-decision-9ee14517, rfc-decision-92d2da05, rfc-decision-4431046e, rfc-decision-7caca3a1, rfc-decision-53635966.

**Proposal Artifact Path**: rfcs/rfc-042-concept-tree-spine.md

**Content**: Establishes the concept tree as the spine the specification's structure is read from, replacing section and subsection as authored structure. The tree is Record and Relation instances joined by contains, precedes and depends-on. A leaf's Type states its role (concept, mechanism, example, invariant, requirement, design-note); its contains parent states its place in the tree; depends-on states its prerequisites. Containers, compositions, navigation and rendering depth consume this tree by traversal, and none of it re-implements the walk. Accepted by the owner 2026-09-07 (srs#558) as Revision 3. Charter Check: cell:containment, cell:reference, decision_mode complicated. Canonical folding is Wave 3 (srs#559, #562, #563, #564), landing additively; this stub is grandfathered pending that completion. Revision 5 (2026-09-19, srs#796) adds the nested-section rendering rule [R20] to [R25] and lifts the flat-Composition limit, executing rfc-decision-8aed3412. RFC-043 Door 3 amendment (Revision 6, 2026-10-01, effective at dataModelRevision 8): [R20] renders direct(C) ordered by the container's arrangement, ordering.fieldId or Rule [N+12]; [R22] drops the single-rootInstanceId fallback; memberOrder is retired; unchanged for containerScope subtree sections. Revision 7 (2026-10-28, srs#982, Door 3): executing the owner ruling that the specification carries only what is needed to use it and the unified document carries the rationale, Change G is amended so each Part section of spec-document-view filters its container-subset by typeFilter to every leaf Type except design-note and dispatches invariant to a view without rationale; unified-document-view and rationale-document-view are unchanged.


**Title**: RFC-005: Core Relation Type Definitions

**RFC Number**: 005

**Status**: Accepted

**Author**: Codex draft

**Affected Components**: Distribution Group (Core), `Relation`, `RelationTypeDefinition`, `Package`, `ext:recommended-relations`. Makes `RelationTypeDefinition` a required Package component; every `Relation.relationType` must resolve to an installed definition in the effective package set (E1); ships the seven canonical relation types as installed `com.semanticops.srs` package content; retires `ext:recommended-relations` to a compatibility label with no normative semantics.

<!-- srs-integration:v1
cell:reference
schema:relation-type.json
schema:package-manifest.json
schema:package-bundle.json
mechanism:relation
mechanism:ext-recommended-relations
mechanism:core-conformance-requirements
mechanism:extension-conformance-requirements
I-88
-->

**Proposal Artifact Path**: rfcs/rfc-005-installable-verifiable-relation-types.md

**Content**: Makes `RelationTypeDefinition` a required Package component and definition lookup mandatory: every `Relation.relationType` string must resolve to exactly one installed `RelationTypeDefinition` in the effective package set before a Relation is accepted. Ships the seven canonical SRS relation types (`contains`, `depends-on`, `supersedes`, `refines`, `derived-from`, `evidences`, `precedes`) as installed, versioned definitions in the core `com.semanticops.srs` package, retiring the prior documented naming convention. Retires `ext:recommended-relations` to a compatibility label only. Full text: rfcs/rfc-005-installable-verifiable-relation-types.md.


**Title**: RFC-043: Ordered container members, outline arrangement, separated from Compositions

**RFC Number**: 043

**Status**: Accepted

**Author**: design dialogue draft (owner rulings recorded in the-greenman/muDemocracy.org#224 and #225 and the-greenman/srs#849)

**Affected Components**: Container (memberInstanceIds becomes a flat ordered outline of entries with an optional depth; rootInstanceIds removed), ext:views-l2 (DocumentSection.ordering.memberOrder retired, ordering.source added, container-subset containerId optional), the navigation order of the root container (Rule [N+12] stops being the navigation rule), the dataModelRevision generation (7 to 8), Invariants I-20, I-21, I-64, I-66, I-79 to I-81, I-118, I-145, I-146, I-149 (amended) and I-126, I-127 (retired), the Door 3 revisions of RFC-008, 009, 012, 013, 015, 025, 026, 029, 034, 038, 042 (and editorial pointers in RFC-010 and 036), and successor records for rfc-decision-8aed3412 and rfc-decision-0750c62f. Landed in two phases (Revision 10 acceptance, Revision 11 corpus migration): the schema files (container.json, manifest.json, srsj-envelope.json, composition.json, document-view-output.json, package-manifest.json, package-bundle.json, blueprint.json, discovery.json) are promoted into docs/schema/2.0/ by srs#852, with the metamodel generator change, the migrated corpus (dataModelRevision 8) and the pin advance.

<!-- srs-integration:v1
cell:containment
cell:governance
cell:portability
cell:repository
I-20
I-118
I-126
I-127
I-145
I-146
ext:views-l2
schema:container.json
schema:manifest.json
schema:composition.json
schema:document-view-output.json
schema:srsj-envelope.json
-->

**Dependency Refs**: Builds on RFC-034 (Container structure, Accepted), RFC-013 (root container, Accepted), RFC-015 (view-owned ordering, Accepted), RFC-042 Revision 5 (declared child containers, Accepted), RFC-009 Revision 6 (anchorInstanceId, Accepted), RFC-033 (dataModelRevision, Accepted), srs-rust ADR-032 (migration registry) and the retirement policy in srs-rust#1138. Consults rfc-decision-0118e938 (honoured), rfc-decision-0750c62f and rfc-decision-8aed3412 (superseded in part by successor records), rfc-decision-628cf6c4, rfc-decision-92d2da05, rfc-decision-e99a9437.

**Proposal Artifact Path**: rfcs/rfc-043-container-outline-arrangement.md

**Content**: Makes a Container's memberInstanceIds a flat, ordered outline of entries (instanceId and optional depth): membership when read flat, layout when read in order, with nesting derived from depth. A Composition no longer names records: memberOrder is retired and a section declares only an ordering source, arranged or rule. rootInstanceIds is removed; navigation order is the root container's entry order; the 20 root-container precedes edges are kept (owner ruling 2026-10-01). dataModelRevision 8, migrated by an srs-rust registry entry (srs-rust#1133). Accepted by the owner 2026-10-01 (srs#849) as Revision 10, with two final rulings: keep the 20 precedes edges, and allow the container-subset containerId literal for now as an enforced allowlist tied to srs#851 (scripts/check-composition-container-literal.mjs). Charter Check: cell:containment, cell:governance, cell:portability, cell:repository, decision_mode complex. Revision 10 landed in two phases (see affected components); phase 2 (srs#852, Revision 11) migrated the corpus to dataModelRevision 8 and promoted the schemas. Revision 11 records owner ruling Q: the container being rendered overrides a section's literal containerId.

Rev 12 (Door 3, RFC-051, the-greenman/srs#940; effective at dataModelRevision 11): containers are stored per entry; [R1], [R2], [R5], [R6], [R7] and Change D, [R13], [R14] (replaced by a per-path merge), [R18] and [R20] amended for stored containers.


**Title**: RFC-044: Package requirement identity — packageDependencies.packageId and package-bundle alignment

**RFC Number**: 044

**Status**: Accepted

**Author**: design dialogue draft; owner rulings of 2026-10-02 folded in (the-greenman/srs#855)

**Affected Components**: DependencyRef in package-manifest.json gains a required packageId (the key) and a SemVer 2.0.0 pattern on version, with namespace and name as display labels; package-bundle.json gains required packageNamespace and packageDependencies (a local DependencyRef copy) and optional themes, blueprints and protocols (the schema half of srs#390); the abstract Package model (example-745529e6, mechanism-bc156a49, table-e6e67001) and Invariants 7, 8, 15, 35, 36, 37 and 43 name the definition-reference list dependencyRefs; the conformance rules are three new mechanism records (Package requirement under the Distribution group; Installed package set and Package requirement check under ext:repository) defining the optional package requirement check (diagnostic package-dependency-unsatisfied at default severity warning, package-dependency-label-mismatch at info); a successor decision supersedes rfc-decision-c8704763's package-dependency sentence; scripts/check-package-bundle-alignment.mjs is a new check. No dataModelRevision bump.

<!-- srs-integration:v1
cell:identity
cell:reference
cell:description
cell:conformance
cell:portability
schema:package-manifest.json
schema:package-bundle.json
ext:repository
I-7
I-8
I-15
I-35
I-36
I-37
I-43
mechanism:package
mechanism:package-requirement
mechanism:installed-package-set
mechanism:package-requirement-check
-->

**Dependency Refs**: Builds on RFC-003 (Draft, Revision 5: the Package Bundle; whole-package export acceptance tracked in srs#857), RFC-014 (Accepted: packageRefs, the R6 multi-version union), RFC-029 (Accepted: the implicit core base package), RFC-033 (Accepted: dataModelRevision), RFC-040 (Accepted: the dependencyRefs to packageDependencies fold), RFC-043 (Accepted: revision 8). Supersedes in part rfc-decision-c8704763; consults rfc-decision-cce3c00e, rfc-decision-8948e43f, rfc-decision-628cf6c4, rfc-decision-2e0cd70a, rfc-decision-4431046e.

**Proposal Artifact Path**: rfcs/rfc-044-package-requirement-identity.md

**Content**: Makes a package requirement identity-keyed: DependencyRef carries a required packageId, with namespace and name demoted to display labels, and its version gets a stated rule (same compatibility band, at least the stated version; below 1.0 the MINOR acts as the major; a pre-release only satisfies its own release). The package bundle gains the same packageDependencies property, packageNamespace, and the three definition kinds it could not carry (themes, blueprints, protocols). The name packageDependencies means only the package requirement list and dependencyRefs only the definition-reference list. An optional ext:repository consumer check reports package-dependency-unsatisfied with one reason from a closed, ordered list, at default severity warning, never as a load failure. No dataModelRevision bump: the 4 tracked entries are repaired directly. Accepted by the owner 2026-10-02 (srs#855) as Revision 4. Charter Check: cell:identity, cell:reference, cell:description, cell:conformance, cell:portability, decision mode complicated.


**Title**: RFC-046: Actor provenance — createdBy on Record, Note and Relation

**RFC Number**: 046

**Status**: Accepted

**Author**: Peter Brownell (owner ruling 2026-10-02, the-greenman/srs#850)

**Affected Components**: Record, Note and Relation (new optional createdBy, one shared single-shaped Actor with kind human or ai, a stable opaque id and an optional display name), FieldMeta.source (its human and ai values declared the shared actor vocabulary, no shape change), the creating, updating and migrating operations of conforming implementations (stamp from the session actor at creation only, never from a request; preserve everywhere else), the dataModelRevision generation (8 to 9). Folded into the canonical schemas: docs/schema/2.0/record.json, note.json and relation.json (byte-identical $defs/Actor, checked by scripts/check-actor-defs-identical.mjs) and the dataModelRevision description in manifest.json. Revision choreography: the 8 to 9 corpus migration lands after srs-rust support for revision 9 releases; the pins advance afterwards.

<!-- srs-integration:v1
schema:record.json
schema:note.json
schema:relation.json
schema:manifest.json
cell:attribution
cell:identity
cell:portability
-->

**Dependency Refs**: Builds on RFC-038 (independent relation files, Accepted), RFC-033 (dataModelRevision, Accepted) and rfc-decision-16b20c56 (the attribution principle: optional, single-shaped, never authority). Consults rfc-decision-4f1e12e5 (entry 1 removed the Relation provenance fields; this RFC is its return claimant for createdBy only), rfc-decision-cce3c00e, rfc-decision-9ee14517, rfc-decision-0118e938, rfc-decision-c20fcff8, rfc-decision-1e7c0c8e, rfc-decision-2a1e1590, rfc-decision-7caca3a1.

**Proposal Artifact Path**: rfcs/rfc-046-actor-provenance.md

**Content**: Adds one optional, single-shaped property, createdBy, to Record, Note and Relation. It names the actor with a kind (human or ai), a stable opaque id and an optional display name. The implementation stamps it when a new instance is persisted, from the session actor its host configures outside any request, and never from the request, so an agent cannot claim to be someone else. It is set once, preserved by every other operation, and never affects validity: testimony, not authority. The data model moves to revision 9 so that older binaries refuse the property and cannot drop it. Accepted by the owner 2026-10-02 (srs#850) as Revision 6; the Actor kind stays ai. Charter Check: cell:attribution, cell:identity, cell:portability, decision_mode complicated. Revision 7 (2026-11-05, owner ruling, srs#1006): an instance carried from another copy of the same repository is moved, not created, even when its id is new to the target, so its createdBy is preserved; only what an operation itself originates is stamped.


**Title**: RFC-045: Self-describing artifacts — a readme travels with packages and repositories

**RFC Number**: 045

**Status**: Implemented

**Author**: design dialogue draft; owner rulings of 2026-10-02 folded in (the-greenman/srs#858)

**Affected Components**: package-bundle.json and srsj-envelope.json each gain an optional readme, a BundledReadme {path, content}: the readme file's actual path within the artifact and its UTF-8 text (a local $defs copy in each, kept deep-equal by scripts/check-package-bundle-alignment.mjs). srsj-envelope.json is a generated row: the metamodel gains the value-object Type bundled-readme over the existing path and content Fields and the Field readme on srsj-envelope. The conformance rules fold into three new mechanism records: Bundled readme (shape, opaque content, keep on rewrite), contained by ext:json-store, and its children Bundled readme path rules (readme-invalid at error) and Bundled readme write rule (write without overwriting, readme-write-conflict at warning); the bundle unpack and install rule is appended to the Package mechanism; the ext:repository extension record notes the .srsj readme and that a .srs carries it as an ordinary entry. The readme is allowed, never required; the spec names no default file. No dataModelRevision bump.

<!-- srs-integration:v1
cell:portability
cell:description
schema:package-bundle.json
schema:srsj-envelope.json
ext:repository
mechanism:bundled-readme
mechanism:bundled-readme-path-rules
mechanism:bundled-readme-write-rule
mechanism:package
-->

**Dependency Refs**: Builds on RFC-003 (Accepted since; Revision 5 when this RFC was accepted: the Package Bundle; whole-package export accepted in srs#857), RFC-017 (Accepted: the deterministic .srs archive), RFC-033 (Accepted: dataModelRevision), RFC-038 (Accepted: reserved locations [R5], application content [R10], snapshots [R17]), RFC-044 (Accepted: package-bundle.json patch and the alignment check). Consults rfc-decision-cce3c00e, rfc-decision-8948e43f, rfc-decision-1967b8eb, rfc-decision-2e0cd70a, rfc-decision-628cf6c4, rfc-decision-c8704763, rfc-decision-1e7c0c8e, rfc-decision-c20fcff8, rfc-decision-9ee14517, rfc-decision-0118e938, rfc-decision-6523cf5e, rfc-decision-7caca3a1, rfc-decision-e99a9437, rfc-decision-991c062f.

**Proposal Artifact Path**: rfcs/rfc-045-self-describing-artifacts-readme.md

**Content**: Lets a package bundle (.srspkg) and a .srsj archive carry one readme as readme: {path, content}, the file's actual path within the artifact and its text, so that unpacking restores it under the same name, never over an existing file, and every rewrite of the same artifact keeps it. The content is opaque: nothing derives any model fact from it. A .srs already carries a readme as an ordinary entry. The spec does not require a readme, name one, or say how a tool finds it; those are non-normative tooling conventions. Accepted by the owner 2026-10-02 (srs#858) as Revision 8. Charter Check: cell:portability, cell:description, decision mode complicated.


**Title**: RFC-047: Definition Distribution — Entry Points, Subset Export, Registry, and Binding

**RFC Number**: 047

**Status**: Draft

**Author**: Codex draft (as RFC-003 Revisions 1–5); carried to its own number 2026-10-02

**Dependency Refs**: Builds on RFC-003 (Accepted, Revision 10: the Package Bundle, whole-package export and the .srspkg file form), RFC-014 (Accepted), RFC-026 (Accepted), RFC-044 (Accepted).

**Proposal Artifact Path**: rfcs/rfc-047-definition-distribution-registry-binding.md

**Content**: Draft: the parts of RFC-003 Revision 5 that are not whole-package export, carried unchanged when RFC-003 was narrowed and accepted (the-greenman/srs#857): Package as the distribution unit, entryRefs, subset export (a new package with a newly minted packageId), ext:registry distribution (downloadUrl, sha256), import semantics and ConflictRecord, ext:binding, and distribution workflow guidance. Not yet re-reviewed against the current model and binds nothing until accepted. Tracked in the-greenman/srs#871. Full text: rfcs/rfc-047-definition-distribution-registry-binding.md.


**Title**: RFC-050: Compositions name no content — remove container-id literals from section sources

**RFC Number**: 050

**Status**: Draft

**Author**: Design draft for the-greenman/srs#851

**Dependency Refs**: Builds on RFC-043 (Accepted: rulings E, M, P, Q), RFC-034 (Accepted: childContainerIds), RFC-042 Revision 5 (Accepted: containerScope).

**Proposal Artifact Path**: rfcs/rfc-050-compositions-name-no-content.md

**Content**: Draft: a package artifact names no instance or container id (validator check, no allowlist); every container-subset section may omit containerId and bind to the rendered container; a new containerScope value, children, renders the declared child containers of the rendered container so one section replaces the per-Part literal sections. Executes RFC-043 ruling P (the 24-literal allowlist, expiry srs#851). Binds nothing until accepted. Full text: rfcs/rfc-050-compositions-name-no-content.md.


**Title**: RFC-052: The root container is stored in the container set

**RFC Number**: 052

**Status**: Implemented

**Author**: Peter Brownell (owner ruling 2026-10-20, the-greenman/srs#940 ruling 2; accepted 2026-10-20, the-greenman/srs#941)

**Affected Components**: The repository manifest (the required inline `container` is replaced by a required `rootContainerId`; the root container is stored in the container set at `containers/<containerId>.json`), RFC-013 [R1] and [R9] (withdrawn), RFC-038 [R1], [R22], Change F and Change K, reading-rule notes in RFC-025, RFC-026, RFC-029, RFC-042 and RFC-043, Invariants I-79 and I-87 (amended, effective at revision 10), the dataModelRevision generation (9 to 10), and a successor record superseding rfc-decision-2fb87c1e's inline-root exception. Landing is two-phase because the data migration lives in the srs-rust migration registry (srs-rust#1417) and the pinned binary cannot load a revision-10 corpus: what lands with acceptance is the RFC text, the Door 3 amendments, the amended invariant and mechanism records (each gated "effective at dataModelRevision 10") and the successor decision record. The schema files (manifest.json, srsj-envelope.json, container.json) are staged under docs/schema/staged/rfc-052/ and are promoted into docs/schema/2.0/ in the corpus-migration step, together with the metamodel generator change and the migrated corpus; the integration manifest therefore names the artifacts folded now and no schema: token. Revision 5 (Door 3, the-greenman/srs#953) amends [R1], [R7] and Change C and adds Change D and [R8] (setting and unsetting the root, and `migration-root-missing`), folded into I-79 and the Manifest mechanism; implementation the-greenman/srs-rust#1453. Revision 6 (Door 3, the-greenman/srs#963) amends Change C, [R7], Change D, [R8] and the error-code table (the restamp of a manifest that already names `rootContainerId`, the meaning of `migration-root-missing`, and `container-not-found` for an unknown id), folded into I-79 and the Manifest mechanism.

<!-- srs-integration:v1
cell:repository
cell:conformance
I-79
I-87
-->

**Dependency Refs**: Builds on RFC-013 (required root container, Accepted), RFC-038 (tree-authoritative storage, Accepted) and RFC-043 (ordered container entries, Accepted). Supersedes in part rfc-decision-2fb87c1e (its inline-root exception). Consults rfc-decision-cce3c00e, rfc-decision-9ee14517, rfc-decision-7caca3a1, rfc-decision-e99a9437, rfc-decision-628cf6c4, rfc-decision-4431046e, rfc-decision-86f49083. Precedes RFC-051 (per-entry container storage, revision 11).

**Proposal Artifact Path**: rfcs/rfc-052-root-container-in-container-set.md

**Content**: The manifest stops carrying the root container inline and names it by a required `rootContainerId`; the root container is stored in `containers/` like every other container and keeps every role it has (repository identity, navigation order). The manifest holds no content. Split from RFC-051 as its ruling 2 (owner: "worth the cost as long as this happens soon and is not lost"). Revision 5 (Door 3, owner rulings 2026-10-23, the-greenman/srs#953 and srs-rust#1440): an older corpus is detected by its declared `dataModelRevision` (9 or lower), never by shape; the migration refuses a revision-9 manifest that declares no root (`migration-root-missing`); setting the root is pointer-only (it changes only `rootContainerId`, accepts only an existing container and changes no container; the previous root stays an ordinary container); unsetting the root is refused (`manifest-root-container-missing`), so from revision 10 a repository always has exactly one root. Revision 6 (Door 3, owner answers 2026-10-24, the-greenman/srs#962 and #963): a manifest that declares revision 9 or lower but already names its root by `rootContainerId`, with the root stored, is migrated by restamping `dataModelRevision` to 10 only, after checking the root is stored, is the only root and validates; `migration-root-missing` means neither `container` nor `rootContainerId`; setting the root to an id that names no container is refused with `container-not-found`. Full text: rfcs/rfc-052-root-container-in-container-set.md.


**Title**: RFC-051: Per-entry container storage — one file per entry, so concurrent membership edits merge cleanly

**RFC Number**: 051

**Status**: Accepted

**Author**: Peter Brownell (owner request and rulings 1-4, 2026-10-20; accepted 2026-10-20, the-greenman/srs#940)

**Affected Components**: Container storage under containers/ (each Container a directory of a one-line head and one-line entry files {containerId, instanceId, parent?, key}; memberInstanceIds remains the logical form every adapter presents), the member operations' write sets and the fractional-index key algorithm (mechanism "Container entry order keys"), the three-way merge of a container (per path; replaces RFC-043 [R14]), detached entries (orphans and loops, warnings with a deterministic decode, re-attached by repair), RFC-043 [R1], [R2], [R5], [R6], [R7] and Change D, [R13], [R14], [R18], [R20] (Revision 12), RFC-038 [R5], [R8], [R9], [R13], [R14], [R22], [R23] (Revision 17), Invariant I-21 (amended, effective at revision 11), an editorial pointer in RFC-010 (Draft), the dataModelRevision generation (10 to 11), and a successor record superseding rfc-decision-0df19d60's merge-cost clause. Builds on RFC-052 (revision 10). Landing is two-phase because the data migration lives in the srs-rust migration registry (srs-rust#1414) and the pinned binary cannot load a revision-11 corpus: what lands with acceptance is the RFC text, the Door 3 amendments, the gated invariant and mechanism records, the new key-algorithm mechanism record and the successor decision record. The schema files (stored-container-entry.json, new; container.json, manifest.json, srsj-envelope.json) are staged under docs/schema/staged/rfc-051/ and are promoted with the corpus migration after RFC-052's; the integration manifest therefore names the artifacts folded now and no schema: token.

<!-- srs-integration:v1
cell:repository
cell:containment
cell:conformance
cell:portability
I-21
mechanism:container-entry-order-keys
-->

**Dependency Refs**: Builds on RFC-052 (root container in the container set, Accepted), RFC-043 (ordered container entries, Accepted), RFC-038 (tree-authoritative storage, Accepted) and RFC-046 (revision 9). Supersedes in part rfc-decision-0df19d60 (its merge-cost clause). Coordinates with RFC-010 (Draft). Consults rfc-decision-cce3c00e, rfc-decision-9ee14517, rfc-decision-7caca3a1, rfc-decision-e99a9437, rfc-decision-0750c62f, rfc-decision-0118e938, rfc-decision-4431046e, rfc-decision-628cf6c4, rfc-decision-8948e43f, rfc-decision-2fb87c1e, rfc-decision-86f49083, rfc-decision-5f18603e.

**Proposal Artifact Path**: rfcs/rfc-051-per-entry-container-storage.md

**Content**: Stores each Container as a directory of a one-line head and one one-line file per entry, so two branches that each add a member touch different files and any text merge reaches the result the specification defines. The logical outline and every member operation's behaviour are unchanged; keys come from one shared fractional-indexing algorithm, so one edit always writes the same bytes. Answers SP-30. Full text: rfcs/rfc-051-per-entry-container-storage.md.

Rev 15 (Door 3 correction, owner ruling on srs-rust#1438 A1, the-greenman/srs#954; effective at dataModelRevision 11): [R8] works in two passes. An operation on a container with detached entries first re-attaches them exactly as [R11] does, with [R11]'s keys, then keys its own writes under [R9] against that re-attached state; the result is the same bytes as the re-attachment followed by the operation. Example: attached top-level `t` (`a0`) and orphans `b`, `o`; inserting `n` after `t` gives `b` = `a1`, `o` = `a2`, `n` = `a0V` (one pass would give `n` = `a1`, `b` = `a2`, `o` = `a3`, which does not conform).

Rev 16 (Door 3 correction, srs-programme decision 6114cc72, the owner's ruling on srs#940 via srs-rust#1463 ask A1, the-greenman/srs#1026; effective at dataModelRevision 11): [R8] states the whole-outline replace rule. An operation that sets the whole outline and names no moved entry (a member swap, a reordering replace) keeps the keys of the longest run of siblings already in strictly increasing (key, instanceId) order and rewrites every other sibling under [R9]; among equally long runs it keeps the one that comes first in the new outline. Examples: a, b, c, d keyed a0 to a3; replacing the outline with d, a, b, c keeps a, b, c and writes only d = `Zz`; replacing it with c, b, a, d keeps c, d and writes b = `a2V`, a = `a2l`. RFC-051 stays Accepted until the whole-outline replace case is a runnable conformance scenario.


**Title**: RFC-049: Repository addressing — the Address in the core, and a first registry

**RFC Number**: 049

**Status**: Implemented

**Author**: Peter Brownell (owner direction on srs-rust#683, 2026-10-08; rulings 2026-10-30 and 2026-11-02; accepted 2026-11-02, the-greenman/srs#913); drafted by Claude Code

**Affected Components**: The core Foundation group (the Address moves out of ext:addressability, gains an optional repositoryId and an optional containerId; the boundary, resolution outcomes and routed writes are Core rules [R5], [R8], [R11]-[R13], [R16]); ext:addressability (narrowed to the live cursor, AttentionState, unchanged in shape); ext:repository ([R2]: a repository declares no boundary and carries no locator to another repository); ext:registry (the existing Registry catalog grown to entries by kind, package and repository, with LOCATOR locators, registryRevision, per-entry failure, read-only repository entries and the rules [R3], [R4], [R6], [R7], [R9], [R10], [R14], [R15], [R17]); docs/schema/2.0/registry.json (new). Landed in one phase on the owner's instruction; implementation is srs-rust#1547 and srs-rust#683 under holon the-greenman/semanticops.com#53. Decision records: D1 rfc-decision-bfa1c1cb, D2 rfc-decision-1fc67e39, D3 rfc-decision-c16e9c75, D4 rfc-decision-a34d5c42, D5 rfc-decision-83cbc4e0, D6 rfc-decision-a42ec697.

<!-- srs-integration:v1
cell:reference
cell:identity
cell:repository
cell:conformance
cell:portability
ext:addressability
ext:registry
ext:repository
schema:registry.json
concept:Address
mechanism:Boundary, resolution and routed writes
mechanism:`repository` registry entry
mechanism:`Registry`
mechanism:`Address`
-->

**Dependency Refs**: Builds on RFC-003 ([C5], [C6]), RFC-026 (slice origin and new repositoryId), RFC-033 (absent stamp is 0), RFC-038, RFC-044 (packageId dependencies). Leaves package distribution and binding to RFC-047 (Draft). Scheduled by programme decision 31e9fd27. Consults rfc-decision-4f1e12e5, rfc-decision-5f18603e, rfc-decision-8948e43f, rfc-decision-cce3c00e, rfc-decision-9ee14517, rfc-decision-0118e938, rfc-decision-16b20c56, rfc-decision-c20fcff8, rfc-decision-e99a9437, rfc-decision-7caca3a1, rfc-decision-5f8204bc, rfc-decision-628cf6c4, rfc-decision-a8dcbfe5, rfc-decision-c8704763, rfc-decision-2a1e1590, rfc-decision-1e5df0d9.

**Proposal Artifact Path**: rfcs/rfc-049-repository-addressing-boundary-directory.md

**Content**: Makes the Address core and lets it name a thing in another repository (an optional repositoryId), and grows ext:registry's catalog into one registry of entries by kind, so one implementation can serve a declared set of repositories: reading and routing writes by repositoryId, refusing writes to read-only entries, and preserving Addresses it cannot resolve. srs:// strings stay tooling. Step 1 of federation's return (decision 31e9fd27); answers SP-87 and prepares SP-86. Full text: rfcs/rfc-049-repository-addressing-boundary-directory.md.


**Title**: RFC-053: A Field's id travels beside its name in machine-facing outputs

**RFC Number**: 053

**Status**: Implemented

**Author**: agent:rfc-drafter (draft); the owner accepted it 2026-11-05 on the-greenman/srs#998

**Affected Components**: The authoring projection (`x-srs-field-id` on every property, at every depth), per-field facets under `ext:discovery` (one facet per Field, carrying `fieldId`), `docs/schema/2.0/projection-rules.md`, the prose retirement of the keyword in RFC-039's Blast radius section. No stored shape, no JSON schema file, no `dataModelRevision` bump.

<!-- srs-integration:v1
ext:discovery
mechanism:field-facets
mechanism:authoring-projection-field-identity
cell:identity
cell:conformance
-->

**Dependency Refs**: Applies rfc-decision-b2ff7c91. Amends the surfaces of RFC-012 (Door 3) and RFC-035 (Door 3), and reverses one prose statement of RFC-039 (non-normative row). Consults rfc-decision-cce3c00e, rfc-decision-7d3dda60, rfc-decision-9ee14517. Adjacent: the-greenman/srs#366. Records its decisions as rfc-decision-51974ac3 and rfc-decision-43e84d63.

**Proposal Artifact Path**: rfcs/rfc-053-field-id-beside-field-name.md

**Content**: A field name is a label, unique only within one Type. An implementation reports a Field's id beside its name in the two outputs where clients meet field names: each authoring-projection property carries `x-srs-field-id`, and each field facet is one Field carrying `fieldId`. Records stay keyed by `Field.name`, and nothing stored changes. Full text: rfcs/rfc-053-field-id-beside-field-name.md.


**Title**: RFC-055: A LINEAGE reference resolves to the highest installed version

**RFC Number**: 055

**Status**: Accepted

**Author**: agent (Claude Code), drafted from the-greenman/srs#1029; the owner accepted it 2026-11-13

**Affected Components**: The LINEAGE reference strength (`rfc-decision-c8704763`) gains a selection rule: where the effective package set holds several versions of a LINEAGE target, the reference resolves to the highest `version`, at every LINEAGE site and for every use. Folded as Invariant I-155 under the Canonical reference concept, with cross-pointers in V4 and V8 (Resolution invariants, Validation invariants V7–V9) and in the Package export reference sites mechanism. No schema change, no `dataModelRevision` bump. Conformance fixture `conformance/lineage-resolution/` owed by a follow-up issue.

<!-- srs-integration:v1
I-155
cell:reference
cell:versioning
cell:conformance
-->

**Dependency Refs**: Refines rfc-decision-c8704763. Builds on RFC-003, RFC-008, RFC-014 and RFC-029. Records its decision as an rfc-decision record linked to c8704763 by `refines`. Follow-up: whether a Field version may change its contract (Open Question 1).

**Proposal Artifact Path**: rfcs/rfc-055-lineage-version-resolution.md

**Content**: A LINEAGE reference names a definition by `id` alone, meaning whatever version the context installs. When the effective package set holds more than one version, the reference resolves to the highest `version`: at every LINEAGE site, for validation, rendering, type dispatch, discovery and Protocols alike, and regardless of load order, package or package SemVer. Existence and identity-conflict rules are unchanged. Full text: rfcs/rfc-055-lineage-version-resolution.md.


**Title**: RFC-056: Discovery filters on a record's own field values

**RFC Number**: 056

**Status**: Implemented

**Author**: agent:rfc-drafter (draft); the owner accepted it 2026-11-22 on the-greenman/srs#1044

**Affected Components**: `DiscoveryQuery` gains `fieldFilters` (`discovery.json`, and the inline copy in `composition.json`, kept identical by `check-discovery-query-defs-identical`); the mechanisms Field filters, Field filter values, Field filter comparison and Field filter refusals under the Discovery concept; a documented closure exclusion for `fieldFilters` (no metamodel change); a Door 3 revision row on RFC-012. Conformance fixtures landed after srs-rust#1240 (delivered in srs-rust#1693), as `fieldFilters` scenarios in conformance/discovery. No stored shape changes, no `dataModelRevision` bump.

<!-- srs-integration:v1
schema:discovery.json
schema:composition.json
ext:discovery
mechanism:field-filters
mechanism:field-filter-values
mechanism:field-filter-comparison
mechanism:field-filter-refusals
cell:conformance
cell:identity
cell:reference
cell:portability
-->

**Dependency Refs**: Amends the surface of RFC-012 (Door 3). Builds on RFC-006 (Vocabulary resolution), RFC-032 (fieldType), RFC-039 (field values keyed by name), RFC-040 (effective field set). Follows whatever rule resolves a Type's fieldId (RFC-055, srs#1029, independent). Consults rfc-decision-cce3c00e, rfc-decision-9ee14517, rfc-decision-0750c62f, rfc-decision-4f1e12e5, rfc-decision-43249f53, rfc-decision-43e84d63, rfc-decision-2e0cd70a, rfc-decision-c20fcff8. Records its decisions as rfc-decision-91d52a0f, rfc-decision-6a49ce32 and rfc-decision-131f1448.

**Proposal Artifact Path**: rfcs/rfc-056-discovery-field-filters.md

**Content**: A `DiscoveryQuery` can select Tier 2 Records by their own field values through `fieldFilters`: each filter names a Field by id and tests it with `in`, `notIn`, `range` (date or numeric, inclusive) or `missing`, the tests allowed depending on the Field's datatype. Queries stay a flat conjunction. Invalid filters refuse the query; an unknown field id selects nothing with a warning. Full text: rfcs/rfc-056-discovery-field-filters.md.


**Title**: RFC-062: Cross-repository relations

**RFC Number**: 062

**Status**: Implemented

**Author**: Owner direction (decision 31e9fd27, 2026-10-16; srs-programme vignettes 3e7befaf, 53534220 and ddd4133e, 2026-12-20); drafted by Claude Code

**Affected Components**: Relation (two new optional properties, sourceRepositoryId and targetRepositoryId, the repository components of its endpoint Addresses), relation validation (the dangling-endpoint rule reads local endpoints only; irreflexive tests Address equality; requireSameType on a foreign end is a warning), relation write and read operations, copies, archives and slices (RFC-026 [R6], [R7], Change E and I-153 amended), RFC-038 [R13] and [R22], RFC-005 E3, RFC-049 [R11] and its Relationship sentence, Invariant 16, and the dataModelRevision generation (12 to 13). Folded into docs/schema/2.0/relation.json, relation-type.json and the dataModelRevision description in manifest.json and srsj-envelope.json; the rules as three mechanism records in Part: Foundations; decisions D1 to D4. The 12 to 13 migration is registry entry rfc062-cross-repository-relations (srs-rust#1791, #1793).

<!-- srs-integration:v1
schema:relation.json
schema:relation-type.json
schema:manifest.json
schema:srsj-envelope.json
I-153
mechanism:Relation
mechanism:Conformance Rules (RFC-062): cross-repository endpoints
mechanism:Conformance Rules (RFC-062): writing a cross-repository relation
mechanism:Conformance Rules (RFC-062): traversal, reads, copies and slices
cell:reference
cell:assertion
cell:repository
cell:portability
cell:identity
-->

**Dependency Refs**: Builds on RFC-049 (Implemented, Revision 13: the Address, the boundary, resolution outcomes including repository-absent), RFC-038 (Accepted), RFC-046 (Accepted), RFC-026 (Accepted) and RFC-005 (Accepted). Companion: RFC-063 (Accepted). Scheduled by programme decision 31e9fd27 as step 2 of federation's return. Consults rfc-decision-4f1e12e5, rfc-decision-c8704763, rfc-decision-83cbc4e0, rfc-decision-a42ec697, rfc-decision-2ac33212, rfc-decision-c20fcff8, rfc-decision-16b20c56, rfc-decision-7caca3a1.

**Proposal Artifact Path**: rfcs/rfc-062-cross-repository-relations.md

**Content**: A Relation may name an endpoint in another repository: two optional properties, sourceRepositoryId and targetRepositoryId, give each endpoint's repository; absent means the repository that holds the relation. At most one end may be foreign. A foreign end is valid whether or not it resolves, no traversal steps through it, and a write refuses only when the foreign repository is held and the instance is not in it (target-not-found). Every relation type may cross and no actor is required. Slices carry a cross-repository relation whole when its local end is included. The data model moves to revision 13. Accepted by the owner 2026-12-21 (srs#1106) as Revision 10; Revision 11 (2026-12-30, rfc-decision-0b1a9660) moves its step from 14 to 13; Revision 12 (2026-12-30, srs#1112) marks it Implemented and names the refusal relation-foreign-id-malformed. Charter Check: cell:reference, cell:assertion, cell:repository, cell:portability, cell:identity; decision mode complicated.


**Title**: RFC-063: Identity anchors — what SRS core guarantees an identity layer

**RFC Number**: 063

**Status**: Accepted

**Author**: Owner direction, 2026-12-20 (srs-programme vignettes 53534220, a50390cf, 662ed69e, 670c1e16, a407193e and ea69f86e; problems SP-210 and SP-211); drafted by Claude Code

**Affected Components**: RFC-046's Actor (optional onBehalfOf, one level, never the holder's own id), Record and Note (optional updatedBy beside updatedAt, stamped by every update), the meaning of Actor.id (opaque to SRS), RFC-046 Change A, [R1], [R7], [R8] and Alt B amended, the compass source-of-truth map (one OPERATION row for the identity layer), and the dataModelRevision generation (one step, to the next free number when it lands). Folded into docs/schema/2.0/record.json, note.json and relation.json (byte-identical $defs/Actor) and the dataModelRevision description in manifest.json and srsj-envelope.json; the rules as four mechanism records in Part: Foundations; four decision records. Revision choreography: the migration takes its number when it lands, after srs-rust support; the pins advance afterwards.

<!-- srs-integration:v1
schema:record.json
schema:note.json
schema:relation.json
schema:manifest.json
schema:srsj-envelope.json
mechanism:Conformance Rules (RFC-063): Actor ids and the identity layer
mechanism:Conformance Rules (RFC-063): who last changed an instance
mechanism:Conformance Rules (RFC-063): the Actor shape and onBehalfOf
mechanism:Conformance Rules (RFC-063): the revision step
cell:attribution
cell:identity
cell:conformance
-->

**Dependency Refs**: Builds on RFC-046 (Accepted), RFC-049 (Implemented), RFC-003 (Accepted, [C5] canonical JSON) and rfc-decision-16b20c56. Companions: RFC-062 (Implemented) and the SRS Identity Layer (identity/, srs#1108). Refines rfc-decision-d5524758. Consults rfc-decision-2a1e1590, rfc-decision-7caca3a1, rfc-decision-c20fcff8.

**Proposal Artifact Path**: rfcs/rfc-063-identity-anchors.md

**Content**: Says what SRS core guarantees an identity layer, which is its own specification: Actor.id is opaque to SRS, no SRS outcome depends on an identity layer, a domain is an ordinary repository, and what a signing scheme signs is already fixed. Adds two stamps only a host can make: Actor.onBehalfOf, the principal an actor acted for (Ruling 1), and updatedBy on Record and Note, the writer of the latest change (Ruling 2). An actor session's updates to a corpus below the new revision are refused (Ruling 3). The data model moves up one step, to the next free revision when it lands. Accepted by the owner 2026-12-21 (srs#1107) as Revision 13; Revision 14 (2026-12-30, rfc-decision-0b1a9660) no longer fixes the number 15. Charter Check: cell:attribution, cell:identity, cell:conformance; decision mode complicated.


