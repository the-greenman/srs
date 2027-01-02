# Semantic Record System Specification

## Reading this specification

This Part addresses two readers: implementers building a conforming SRS system, and the authors and agents who work inside an SRS repository day to day, including this one, since the specification is itself authored as SRS records. Two facts govern everything that follows. Records are the source of truth: a Field, a Type, a Record, and a Relation are what SRS actually is. Every document derived from them, this rendered specification included, is a projection — useful for reading linearly, never authoritative on its own, and never the place to resolve a disagreement with the records it was generated from.

The nine Parts read front to back, each presupposing what came before it:

- Reading this specification: notation, RFC 2119 keywords, and this reading order
- Foundations: the core entity model a repository is built from — Field, Type, Vocabulary and Term, record tiers, Relation, Container
- Instances: Notes and Records as the two record tiers, and how a Record instantiates a Type
- Structure: how instances connect and order themselves — the Relation model, the contains tree, the precedes chain
- Distribution: how definitions travel between repositories — Package, Reference, Lineage, Provenance
- Presentation: how stored state becomes a document a person reads — projections, Views, Composition
- Extensions: the independently adoptable capability modules a repository may declare
- Conformance: what an implementation must satisfy to claim SRS conformance, and how that claim is declared and checked
- Governance: the specification's own governing rules, built on keeping meaning under its owners' control and portable across tools, implementations, and time, plus the tensions that keep decisions coherent

#### Purpose and Scope

##### A core conformance declaration

The form an implementation fills in:

```
SRS Core [+ ext:<name> ...]
```


##### What this specification defines

The Semantic Record System (SRS) specification defines an interoperable standard for semantic field and type definitions, records, relations, and the mechanisms by which these artefacts are created, shared, versioned, and distributed across independent implementations.

This specification covers:

- Field: atomic reusable semantic unit
- Type: named composition of fields for a specific semantic object type
- Record: instantiated type with field values; two semantic maturity tiers (Note, Record)
- Relation: first-class typed link between records
- Container: grouping boundary for record collections
- Distribution: Package, Reference, Lineage, Provenance
- Extensions: optional, independently adoptable capabilities declared by conforming implementations


##### What this specification does not define

- Session: live collaborative process model (future version)
- Registry protocol: how registries communicate, authenticate, or federate; this specification defines data shapes only
- Universal semantic ontology: domain-specific vocabularies are the responsibility of namespace authors


##### Relationship to implementing systems

This specification is implementation-neutral. Implementations are expected to validate inputs against these schemas at their system boundaries. The specification does not constrain persistence technology, API design, UI rendering, or prompt assembly strategy.


##### Extension conformance model

Implementations declare conformance as:

Example: a core conformance declaration.

**Core** requires the Foundation group and Distribution group in full. Naming, resolving and writing things in other repositories is in the Foundation group (RFC-049). No extension is required for core conformance. Extensions are independently adoptable; some declare dependencies on other extensions.

Table: the extension identifier and dependency reference.

`ext:protocol` and `ext:addressability` are formally independent but are a functional co-dependency: a Protocol without `AttentionState` produces no live conversation tagging; `AttentionState` without Protocol stages has no stage context to capture. Implementations supporting live conversation tagging should declare both.

`ext:registry` is a capability an implementation declares in its conformance claim; it is never declared in a repository's `declaredExtensions` (RFC-049).

**Blueprint is a core package definition**, not a declarable extension. `Blueprint` is included in `Package.blueprints[]` when needed; no `ext:blueprint` declaration is required or defined.

Example declaration: `SRS Core + ext:lifecycle + ext:protocol + ext:views-l1 + ext:addressability`


**Intro**: Start with the question: what does your implementation need to do?

| Need | Extensions |
| --- | --- |
| Define and exchange Field and Type definitions | Core only |
| Track definition origin and imports | `ext:import-tracking` |
| Catalog packages, or serve several repositories from one implementation | `ext:registry` |
| Governance with lifecycle states | `ext:lifecycle` |
| Present and export Records | `ext:views-l1` |
| Assemble multi-Record documents | `ext:views-l2` |
| Facilitate structured deliberation | `ext:protocol` |
| Live facilitation with context assembly | `ext:addressability` |
| Extraction from source material | Blueprint (`Package.blueprints[]`) |
| Specialise Types while preserving base processability | `ext:type-inheritance` |
| Lists of values within a Record | Core only — `fieldType` `cardinality: "list"` (RFC-039; `ext:repeatable-fields` retired) |
| Structured repeatable context in a Record | Core only — composite-range Field (`datatype: "ref"`, `mode: "inline"`; RFC-039; `ext:field-groups` retired) |
| Complex conditional validation | `ext:cross-field-validation` |
| Cross-system Relation interoperability | `ext:recommended-relations` |



#### Notational conventions

Types are described using TypeScript-style notation. Optional fields are marked with `?`. All `UUID` values are RFC 4122 UUID strings. All `ISO8601` values are datetime strings with timezone offset. `integer` means a positive integer unless otherwise noted.

The keywords MUST, MUST NOT, SHOULD, and MAY in this specification are to be interpreted as described in RFC 2119.

Namespaces are dot-separated identifiers using lowercase alphanumeric characters and hyphens. `core` is reserved for definitions maintained by the SRS standard; implementations MUST NOT allow user-created definitions in the `core` namespace.

Example: Namespace grammar, with namespaces that satisfy it.

Field and Type names are programmatic keys in `snake_case`. Names are stable within a namespace and version lineage; a new name means a new definition.

A specific version of a definition is referenced using the canonical form:

Example: the canonical reference form, with references that satisfy it.

The `/` and `@` characters are reserved separators. They MUST NOT appear within a namespace component or a name.

Version numbers are positive integers scoped to a definition's UUID lineage.

| Change | Version action |
|---|---|
| Documentation, typo, formatting only | Optional bump |
| `description`, `instructions`, or `aiGuidance.purpose` reworded without semantic change | Minor bump recommended |
| `aiGuidance.extraction` or `aiGuidance.purpose` changed in meaning | Version bump required |
| `fieldType` changed (datatype, cardinality, value domain, format, or constraints) | Version bump required |
| `name` changed | New definition required (new UUID) |
| `namespace` changed | New definition required (new UUID) |

When in doubt: if a downstream consumer's AI extraction, validation, or governance logic would behave differently, a version bump is required.

##### Namespace grammar, with namespaces that satisfy it

The grammar, then namespaces that satisfy it:

```
<component>[.<component>]*

component = [a-z0-9][a-z0-9-]*
```

Examples:
```
core
community.adr
com.acme.hr
org.cooperative-name
```


##### The canonical reference form, with references that satisfy it

The form, then references that satisfy it:

```
namespace/name@version
```

Examples:
```
core/decision_statement@2
community.adr/review_rationale@1
com.acme.hr/headcount_impact@3
```




## Foundations

The core entity model a repository is built from: Field, Type, Vocabulary and Term, record tiers, Relation, and Container. Every later Part presupposes these.

#### Stable identity

The rule that every SRS entity carries a UUID that is minted once and never changes — not when the entity is copied, exported, imported, renamed for display, or moved between repositories. Identity is declared, never inferred from a filename, a path, a storage history or a display label, and never selected by precedence: an identity conflict is fatal, never resolvable. Changing what an entity is at root means minting a new UUID, not reusing the old one.

**Notes**: Definition identity (Field.id, Type.id, packageId) and instance identity (instanceId, relationId, documentId, containerId) are distinct id spaces that obey the same rule.

**Examples**: `repositoryId` survives export and copy; an importer that mints a new repository for every archive it receives, instead of keying on `repositoryId`, is non-conformant (Invariant 53).

##### Stable identity

An SRS entity carries a UUID minted once, at creation, that does not change afterward. A copy, an export, an import, or a rename for display MUST NOT change an entity's UUID. Identity is declared on the entity itself, never derived from a file path, a directory position, or a storage history.

A UUID conflict between two entities is a fatal error. A loader MUST NOT resolve it by precedence, and MUST NOT pick one entity as the winner over the other: doing so would discard whichever identity claim lost.

Changing what an entity is at its root means minting a new UUID. A materially different entity does not reuse an old UUID: every existing reference to that UUID already points at the entity it used to be.


##### Field.id is stable across versions.

**Number**: 9

`Field.id` is stable across versions. A new `id` means a new definition, not a new version of an existing one.


##### When an importer encounters an incoming object whose identity key…

**Number**: 54

When an importer encounters an incoming object whose identity key matches an existing local object but whose content or checksum differs, it must surface the conflict explicitly. An importer that silently overwrites or silently discards in this case is not conformant.



#### Namespace

A dot-separated, lowercase identifier that groups definitions under an authority and keeps names from colliding between independent publishers. Components match `[a-z0-9][a-z0-9-]*`. `core` is reserved for definitions maintained by the SRS standard, and `com.semanticops.core` is reserved such that no repository may declare a Type or Field under it. Namespace authorship is where domain vocabulary responsibility sits — the specification deliberately defines no universal ontology.

**Examples**: `core`, `community.adr`, `com.acme.hr`, `org.cooperative-name`

##### com.semanticops.core/* types and fields MUST resolve in every conforming repository without any package declaration

**Number**: I-85

A conforming SRS implementation MUST make all `com.semanticops.core/*` types and fields resolvable in every repository without any `packageRef` or `packageRefs` declaration in the manifest. The core base package's definitions are treated as logically present in the RFC-014 R6 package union for all repositories. An implementation that fails to resolve `com.semanticops.core/*` types and fields in a structurally valid repository is non-conformant with RFC-029.

**Rationale**: Without this invariant an implementation could claim RFC-029 conformance while failing to expose core types to type resolution, making the always-available guarantee unverifiable. The invariant makes the expectation explicit and testable: a conformance suite can check whether `com.semanticops.core/purpose` resolves in any repository regardless of its package declarations.


##### No Type or Field with namespace com.semanticops.core MAY be declared in any repository package

**Number**: I-86

A repository MUST NOT declare any Type or Field under the `com.semanticops.core` namespace in a local or external package. An implementation MUST reject the repository load with a conflict error if any such declaration is encountered during package loading. This reservation covers only the `com.semanticops.core` namespace; other `com.semanticops.*` sub-namespaces are governed by their own RFC or by general package conflict rules and are not affected by this invariant.

**Rationale**: The core base package's definitions are exclusively controlled by the SRS implementation, guaranteeing universal availability and consistency. Allowing repositories to declare their own `com.semanticops.core` types would create shadowing, version conflicts, and divergence between implementations. The hard conflict error (not a warning) makes this an unambiguous implementation constraint.



#### Version lineage

A positive integer scoped to one UUID's history, expressing how a definition has evolved while remaining the same definition. Version increments within the lineage; changing the `namespace` or the `name` is not a version bump but a new definition with a new UUID. A bump is required whenever a downstream consumer's extraction, validation or governance behaviour would differ — notably any change to `fieldType` or to the meaning of `aiGuidance`. Reworded prose alone needs no bump.

**Notes**: Package versions are semver strings and are a different axis: a package at 1.3.0 may carry `decision_statement@3` and `context@2`.

##### A referenced Type version is not deletable

**Number**: I-137

A Type version referenced by any instance in the repository MUST NOT be deleted. Name-keying makes the Record-to-Field edge Type-mediated: `fieldId` is recovered from `typeId` + `typeVersion` + key, so deleting the pinned Type version renders every instance of it unreadable. This rule governs versions with live referents only. (RFC-039 [R19])



#### Canonical reference

How one definition points at another. The human-facing canonical string form is `namespace/name@version`, with `/` and `@` reserved as separators that may not appear inside a component or a name. The stored machine form is UUID-anchored: a bare UUID for a lineage reference, or an ExactTypeRef pairing `typeId` with an explicit `typeVersion` where the pointer must be version-exact. The string form is for display and is never what gets stored, so a rename never breaks a stored pointer.

**Examples**: `core/decision_statement@2`; `{ typeId: <uuid>, typeVersion: 3 }`

##### A LINEAGE reference resolves to the highest installed version

**Number**: I-155

When the effective package set (the RFC-014 union of installed package versions, with the RFC-029 core package) holds more than one version of the definition named by a LINEAGE reference, an implementation MUST resolve the reference to the version with the highest `version`. This applies at every LINEAGE site of the Package export reference sites table, for every use of the reference (validation, rendering, type dispatch, discovery and Protocol execution), and for LINEAGE references made by every installed definition, including one reached only through a PINNED reference. An implementation MUST NOT let any of these change which version is selected: the order in which packages, package versions or definition files are listed or loaded; the package the referring definition belongs to; a package's SemVer version or pre-release status; import provenance; file timestamps; or any lifecycle state a definition record carries. The rule does not change whether a LINEAGE reference resolves: it resolves when any installed version holds its `id`. One definition carried by several packages whose files parse to equal JSON values is one definition; two definitions with the same `id` and `version` whose JSON values differ are an identity conflict, which an implementation MUST report as an error and MUST NOT settle by version or by any order. PINNED, KEYED and LOCATOR references are unaffected. (RFC-055 [R1]–[R3].)



#### Address

A stable identifier for anything that can be referred to, across document, process and conversation space and across repositories. The Address is core (RFC-049): an implementation resolves an Address only within its boundary, the set of repositories the implementation declares; an Address it cannot resolve stays valid.

**Notes**: The Address names; a registry locates (ext:registry). The live cursor that points at an Address while a session runs, AttentionState, is ext:addressability's, and must not be confused with the Address itself.

##### `Address`

A stable identifier for any element across document space, process space and conversation space. The Address is core, in the Foundation group (RFC-049); `ext:addressability` adds only the live cursor that points at one, `AttentionState`.

Example: the `Address` union.

Every element that can be referred to has an Address. A transcript chunk and a document-space field are co-addressable because an assertion about one that references the other needs both to be nameable.

**Spaces.** The union has exactly three spaces: `document` (`containerId`, `recordId`, `fieldId`), `process` (`runId`, `stageId`, given content by `ext:protocol`) and `conversation` (`sessionId`, `chunkId`, `annotationId`, given content by the conversation layer). A `document` Address carries at least one of `containerId` and `recordId`, and `fieldId` only with `recordId`. `containerId` is context, not identity: a record need not be named through a container, and a container that is given is checked when the Address is resolved.

**`repositoryId`.** Every Address may carry the `manifest.repositoryId` of the repository holding the thing addressed, a KEYED reference resolved against the implementation's boundary (`rfc-decision-c8704763`). Absent, or equal to the holder's own id, it means the repository that holds the Address; for a request that no repository holds, the repository the request is made against. Two Addresses are equal when they agree on space, `repositoryId` (an absent one standing for the holder's) and identity components; `containerId` does not count when `recordId` is present. Equality says which repository's copy is meant; record identity is still the `instanceId` wherever a record is held. An Address that cannot be resolved where it is read is still a valid Address.


##### The `Address` union

`Address`, in pseudo-IDL (core, RFC-049):

```typescript
type Address =
  | {
      space: "document"
      repositoryId?: UUID  // the holding repository; absent = the holder's own
      containerId?: UUID   // context; at least one of containerId, recordId
      recordId?: UUID
      fieldId?: UUID       // only with recordId
    }
  | {
      space: "process"
      repositoryId?: UUID
      runId: UUID          // Protocol run ID; requires ext:protocol
      stageId?: string
    }
  | {
      space: "conversation"
      repositoryId?: UUID
      sessionId: UUID
      chunkId?: UUID
      annotationId?: UUID
    }
```


##### Boundary, resolution and routed writes

Every implementation resolves an Address that names a repository, and every read it scopes by repository id, only within its **boundary**: without `ext:registry`, the one repository it serves; with a registry, the `repository` entries that loaded from the one registry it uses for resolution (RFC-049). Resolution is read-through and read-only. Its failures are results of that resolution, never invalidity of what holds the Address, and they are reported in one fixed order: `not-in-boundary`, then the entry's and the target's own outcomes.

A write is a separate act. It is applied to exactly one named repository, and no write changes two repositories. An implementation that does not route writes refuses one that names another repository. No implementation writes to a repository whose registry entry is read-only, however the target is named.


##### Conformance Rules (RFC-049): the Address

**[R0]** *(Core)* The `Address` is a core construct: a union of exactly three spaces, `document`, `process` and `conversation`. Every Address MAY carry one optional `repositoryId`, a repository's `manifest.repositoryId` written as a lower-case canonical UUID. A `document`-space Address MUST carry at least one of `containerId` and `recordId`, and MUST NOT carry `fieldId` without `recordId`.

**[R11]** *(Core)* An Address whose `repositoryId` is outside the boundary, whose resolution fails, or whose space the implementation does not support is still a valid Address. Failure to resolve it is a resolution result and MUST NOT make the record, relation or other construct that holds it invalid, and an implementation that rewrites a construct holding an Address MUST write the Address unchanged. *(Amended by RFC-062.)* A stored `repositoryId` equal to the holding repository's own id is a local reference; a copy that gives the repository a new id rebinds it by writing it absent (RFC-062 [R8]).

**[R12]** *(Core)* Two Addresses are equal when they have the same space, the same `repositoryId` (an absent one standing for the repository that holds the Address, [R13]) and the same identity components; in the `document` space, when `recordId` is present, `containerId` is context and does not take part. A context is still checked when the Address is resolved, so of two equal Addresses the one whose container does not hold the record resolves to `target-not-found` ([R5]): equality says what is named, resolution says whether the context given is right. Address equality says which repository's copy is meant; it does not define record identity, which is the `instanceId` wherever a record is held.


##### Conformance Rules (RFC-049): resolution and the boundary

**[R5]** *(Core)* Resolving an Address, or any read an implementation scopes by repository id, has one of these outcomes besides success, each a result of that one resolution:
- `not-in-boundary`: the repository id is not in the implementation's boundary ([R8]), including an id whose registry entries failed at load ([R15]);
- `locator-unusable` (only with `ext:registry`): the entry's locator mode or URL scheme is not one the implementation can reach, or the entry is not `onDemand` and its locator does not lead to a repository;
- `repository-absent` (only with `ext:registry`): the entry is `onDemand`, its locator's mode and URL scheme are ones the implementation can reach, and it does not lead to a repository, or leads to one that reports a different id ([R18]);
- `id-mismatch` (only with `ext:registry`): see [R6];
- `revision-unsupported`: the target repository's `dataModelRevision` is above what the implementation supports, or below it and not migrated;
- `target-not-found`: the repository resolves but the container, record or field addressed is not in it, or the record is not a member of the given container (RFC-049 Change C);
- `space-unsupported`: the Address's space is not supported by the target or the resolving implementation.

**[R8]** *(Core)* Every implementation resolves an Address with a `repositoryId`, and every read it scopes by repository id, only within its **boundary**, and reports `not-in-boundary` for any other repository id, except the id of the repository that holds the Address or that the request is made against ([R13]). An implementation without `ext:registry`, or with it but using no registry for resolution, has a boundary of exactly one repository, the one it serves. An implementation using a registry for resolution has as its boundary the `repository` entries that loaded from the one registry it uses for resolution, and resolves only through them. No implementation takes a locator for resolution from any repository's content.


##### Conformance Rules (RFC-049): requests and writes

**[R13]** *(Core)* An Address without `repositoryId` names a thing in the repository that holds it, and an Address whose `repositoryId` is the holder's own id names the same thing; it resolves as if the id were absent, whether or not that repository is a registry entry. A transient Address that no repository holds (a request to an implementation) names a thing in the repository the request is made against; an implementation serving more than one repository MUST name one default repository, a `repository` entry of its registry, for requests that carry no `repositoryId`, and MUST state it where it describes itself to clients; if the default's entry did not load, it MUST report that and refuse the requests that rely on the default with `not-in-boundary`. A conversation-layer tag names things in the repository of the session that wrote it.

**[R16]** *(Core)* A write that carries a `repositoryId` equal to the repository the request is made against (for an implementation serving more than one repository, its default, [R13]) is treated as one without it. A write is applied only to the one repository it names, and no write changes more than one repository. An implementation that does not route writes to other repositories (one without `ext:registry`, or one that does not take up [R17]'s MAY) MUST refuse a write naming another repository, writing nothing, with `write-not-routed`, and MUST NOT apply it to any other repository. Any implementation that loads a registry MUST refuse, writing nothing, with `read-only`, a write to a repository whose entry has `readOnly: true`, or whose locator is `remote` when it treats `remote` entries as read-only (which it MAY), however the target was named, including as the default. For a write naming another repository, `write-not-routed` comes first.



#### Field

The atomic reusable semantic unit: one named, versioned, UUID-identified piece of meaning, defined once and composed into any number of Types. A Field owns its own semantics completely — its value contract and its AI guidance belong to the Field and may not be redefined, overridden or duplicated by a Type that includes it. If a context needs different meaning, that is a different Field with its own identity and lineage, not a local override.

**Notes**: Invariants 1-3 and 9 carry the Field's non-negotiables: rendering labels change nothing, Types may not restate Field semantics, and a new id means a new definition and not a new version.

##### Type must not redefine, override, or duplicate the semantic content…

**Number**: 2

A `Type` must not redefine, override, or duplicate the semantic content of any `Field` it includes. If different semantics are needed for a Field in a specific Type context, a distinct `Field` with its own identity and lineage must be created.


##### Why Field and Type are separate

**Content**: 
A form system where each template defines its own fields produces semantic silos: the "decision statement" in the Technology template and the "decision statement" in the Budget template are unrelated strings. They cannot be searched together, compared, or composed.

In SRS, a Field is defined once. Any number of Types may include it. When two Types share a Field, any AI extraction logic, validation rules, or downstream analysis written for that Field applies consistently across both. The Field's identity is stable across all the contexts it appears in.

This is a stronger constraint than it appears. It means a Type cannot secretly redefine what a Field means for its own purposes — it can only configure presentation. If a Type genuinely needs different semantics, it must use a different Field.


##### Field domains

**Content**: 
Named sets of Fields that travel together may become useful as Type libraries grow. For v2, ordinary shared base Types plus `ext:type-inheritance` cover the immediate reuse need with less machinery. Field domains are deferred until there is stronger evidence that reusable field sets need their own identity, versioning, and package dependency rules independent of Types.


##### Field type

The complete statement of what a Field's value is, decomposed into orthogonal facets that vary independently: datatype, cardinality, value domain, string format, and value constraints. Because the facets are separate, a constraint on one never forces a choice on another — a closed list of markdown strings is expressible without inventing a datatype for it. Cardinality is declared here and nowhere else. Three composite datatypes let a value's range be another Type (`ref`), be governed by a sibling field (`dependent`), or be an open string-keyed collection (`map`).

**Notes**: It replaced the pre-RFC-032 `valueType` enum, which conflated four axes into one closed list and forced every independently-varying axis to be bolted on beside it. `valueType` is removed, not deprecated.

###### Field.fieldType.format, when present, is only meaningful when datatype…

**Number**: 38

`Field.fieldType.format`, when present, is only meaningful when `fieldType.datatype` is `"string"`. Implementations must ignore `format` on fields with any other `datatype`.


###### Why `valueType` and `editorHint` are separate

**Content**: 
A Field with `valueType: "text"` might be edited via textarea in a web form, captured via voice in a mobile app, or extracted directly from a transcript with no editing UI. The semantic type is stable; the editing surface is a rendering decision.

AI extraction logic, validation rules, and export formatting depend only on `valueType`. `editorHint` is a default that implementations and Views may override. Conflating the two would mean that changing the preferred editor for a field could inadvertently break AI extraction rules.


###### Choosing between repeatable fields, field groups, and separate Records


###### List cardinality array-wraps uniformly

**Number**: I-139

`cardinality: "list"` array-wraps uniformly, for every `datatype` including `map` and `dependent`, matching `projectField`'s unconditional wrap. The single-value rule states the `single` case; the wrap composes on top of it. (RFC-039 [R16])


###### Composite value

A Field whose range is another Type, not a scalar, declared as `datatype: "ref"` with a `rangeType`. In `inline` mode the value is a nested object shaped by that Type — structure expressed through the type system instead of a serialised blob in a text field. In `reference` mode the value is the id of a target instance, and it is definitional composition, not an assertion: it must never be interpreted as, or required to be accompanied by, a Relation.

**Notes**: The test for which to use: model an assertion *between* instances (one needing provenance, lifecycle or confidence) as a Relation; use `reference` where the target's identity is part of the definition itself.

###### Reference-mode values resolve in the instance set

**Number**: I-136

A `mode: "reference"` value MUST resolve to an instance present in the repository's authoritative instance set, and that instance MUST be of the Field's declared `rangeType` at the declared `typeVersion`. A dangling or type-mismatched target MUST be reported as an error naming the referring record, the key, and the target id. (RFC-039 [R14], amended by RFC-038 [R25] — the reference target is the tree-enumerated instance set, not a manifest `instanceIndex`, which is retired per RFC-038 [R2]; discharges RFC-032 OQ4, RFC-033:302, RFC-035:592)



###### The `FieldType` shape

`FieldType`, in pseudo-IDL:

```typescript
FieldType {
  datatype: "string" | "number" | "integer" | "boolean" | "date" | "date-time" | "ref" | "dependent" | "map"

  // Cardinality — the sole cardinality mechanism
  cardinality?: "single" | "list"   // default: "single"
  minItems?: integer                // cardinality "list" only; 0 ≤ minItems ≤ maxItems
  maxItems?: integer                // cardinality "list" only

  // Value domain — datatype "string" only
  valueDomain?: "open" | "closed"   // default: "open"
  allowedValues?: string[]          // valueDomain "closed"; mutually exclusive with vocabularyRef
  vocabularyRef?: UUID               // valueDomain "closed"; LINEAGE (rfc-decision-c8704763) — bare
                                     // UUID of an installed Vocabulary, migrated from the former
                                     // namespace/name@version pattern string

  // Semantic string format — datatype "string" only
  format?: "plain" | "markdown" | "uri" | "uuid" | "email"

  // Value constraints — minLength/maxLength/pattern (string); minimum/maximum (number/integer)
  constraints?: object

  // Composite range — datatype "ref" only
  rangeType?: ExactTypeRef          // REQUIRED when datatype is "ref"; the Type this field's range is
  mode?: "inline" | "reference"     // default: "inline"; fixed per Field

  // Dependent typing — datatype "dependent" only
  dependsOn?: string                // REQUIRED; "self", or a sibling field name whose type the value conforms to

  // Open string-keyed collection — datatype "map" only
  valueRange?: "string" | "number" | "integer" | "boolean" | "date" | "date-time" | "open"  // REQUIRED
}
```


###### `FieldType` — the value semantics

`fieldType` carries everything about what a Field's value *is*. It decomposes value semantics into orthogonal facets — **datatype × cardinality × value-domain × format × constraints** — so each axis varies independently, and adds three composite datatypes (`ref`, `dependent`, `map`) that let a Field's range be another Type.

Example: the `FieldType` shape.

**`datatype` semantics:**

| Value | Meaning |
|---|---|
| `"string"` | Text of any length. Length, pattern, format, and value domain are separate facets, not distinct datatypes |
| `"number"` | Numeric value, fractional permitted |
| `"integer"` | Whole number |
| `"boolean"` | True/false |
| `"date"` | ISO 8601 calendar date |
| `"date-time"` | ISO 8601 date + time |
| `"ref"` | The range is another Type — nested object(s) when `mode` is `"inline"`, target instance id(s) when `"reference"` |
| `"dependent"` | The value conforms to the type descriptor named by `dependsOn` |
| `"map"` | Open string-keyed collection whose values conform to `valueRange` |

Cardinality is declared **only** here. A Field holding many values is `cardinality: "list"`; a Type that includes it must not restate or override that — Field semantics belong to the Field (Invariant 2).

A `reference`-mode value is a target instance id, and MUST NOT be interpreted as or require a `Relation`. Use `reference` for definitional composition, where the target's identity is part of the definition; model an assertion *between* instances — one needing provenance, lifecycle, or confidence — as a `Relation` instead.



##### Field

The atomic reusable semantic unit. Fields are defined once and composed into Types. A Field's `aiGuidance` and `fieldType` — including every constraint the latter carries — belong to the Field, not to any Type that includes it.

See *Generated reference: `Field`* for `Field`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (RFC-040 Change J / #274 ratified ledger). This prose no longer hand-duplicates the property list.



#### AI guidance

Structured instruction carried on a definition telling a language model what the definition captures and how to populate it: a required `purpose`, and optional `extraction`, `negativeGuidance`, and worked `examples`. It travels with the definition instead of living in an application's prompt, which is what makes a package usable by a tool that has never seen it before. Guidance belongs to the entity that owns the meaning: a Field's guidance is the Field's, and a Type's guidance supplies session framing only — it never redefines a Field's extraction semantics.

**Notes**: Composition order is a recommended default, not an invariant: Type framing, View framing, Field extraction, negative guidance, examples.

##### Field's aiGuidance belongs to the Field.

**Number**: 3

A `Field`'s `aiGuidance` belongs to the Field. Type-level `aiGuidance` provides session framing only.


##### AI guidance composition order

**Content**: 
When assembling an AI prompt from multiple `aiGuidance` blocks:

1. **Type framing** — establishes what semantic object type is being worked on
2. **View framing** (if using `ext:views-l1`) — workflow-specific context for this View
3. **Field extraction guidance** — specific instruction for populating each Field
4. **Negative guidance** — constraints applied after the extraction instruction
5. **Examples** — few-shot demonstrations last, as final grounding

This ordering ensures broad context (what kind of object this is) precedes narrow directives (how to populate this specific Field). Template framing narrows the Type context — it does not replace it.

This is a recommended default. Implementations that compose differently will produce different AI behaviour from the same definitions.


##### The `AiGuidanceExample` shape

`AiGuidanceExample`, in pseudo-IDL:

```typescript
{
  description?: string  // labels this example
  input?: string        // sample source text; omit for output-only examples
  output: string        // the ideal value the AI should produce
}
```


##### The `AiGuidance` shape

`AiGuidance`, in pseudo-IDL:

```typescript
{
  purpose: string            // what this field/type captures (1-2 sentences)
  extraction?: string        // LLM instruction for how to extract or populate
  negativeGuidance?: string  // what the LLM must NOT include or do
  examples?: AiGuidanceExample[]
}
```


##### `AiGuidanceExample`

A single example for AI guidance.

Example: the `AiGuidanceExample` shape.

`output` is required. An example without `input` demonstrates expected output form without requiring a specific source.


##### `AiGuidance`

Structured AI guidance for a Field or Type.

Example: the `AiGuidance` shape.

The minimum valid `AiGuidance` is `{ purpose: "..." }`.



#### Type

A named, versioned, UUID-identified composition of Fields describing one kind of semantic object. A Type declares which Fields participate, in what order, and which are required — and nothing more about them, because Field semantics are the Field's. Its effective field list is its own declared assignments, plus inherited ones when it specialises another Type. A Type is a definition, not an instance: what conforms to it is a Record.

**Notes**: Extensions hang optional facets off the Type without changing that: a lifecycle declaration, cross-field rules, a base Type to specialise, an identity field.

##### Why "Type" not "Module"

**Content**: 
"Module" in v1 was accurate but implied a software analogy that didn't communicate the concept well to non-technical practitioners. "Module" suggests a composable software unit. "Type" says what it actually is: a type definition for a semantic object. A Decision is a Type. A Task is a Type. A Risk is a Type.

The rename also makes the Record/Type relationship legible by analogy: a Record is an instance of a Type, just as a value is an instance of a type in any typed system.


##### Field.name uniqueness within a Type's effective field set

**Number**: I-131

Within a Type's effective field set — its own `fields`, plus fields contributed through `extendsTypeId` — every referenced `Field.name` MUST be distinct. An implementation MUST reject a Type that violates this at definition time, not at instance time. (RFC-039 [R4])


##### Field assignment

The entry by which a Type admits one Field: a reference to the Field by id, its declared composition order within the Type, whether it is required before a Record can be logged, and an optional display label. It is the exact boundary between what belongs to the Field and what belongs to the Type — the assignment may say where the Field sits and whether it must be filled, and may never say what it means. `displayLabel` is strictly rendering: needing a materially different label means needing a different Field.

**Notes**: `order` is structure, not presentation. It feeds canonical serialisation and supplies the render default; a View may override it for display.

###### FieldAssignment.displayLabel and FieldAssignment.displayHint are for…

**Number**: 1

`FieldAssignment.displayLabel` and `FieldAssignment.displayHint` are for rendering only. They must not affect AI guidance, extraction logic, `fieldType` interpretation, or validation. Extended by RFC-036 [CR-036-20]: they must also not affect a Record's Relations or its Discovery Text Projection (`ext:discovery`). Two repositories differing only in these values must produce identical validation results and identical Discovery output.



##### The two lifecycle declaration forms on a Type

The inline form and the referenced form:

```typescript
// Inline — simple cases; effective set is own states/transitions only:
lifecycle?: { states: LifecycleState[]; transitions: LifecycleTransition[]; initialState: string }

// Referenced — shared, installable Lifecycle:
lifecycleRef?: UUID        // LINEAGE reference (rfc-decision-c8704763) — resolves to an
                            // installed Lifecycle in the effective package set (V8)
```


##### `FieldAssignment`

A named, versioned composition of Fields for a specific semantic object type.

See *Generated reference: `Type`* for `Type`'s current property table (including the extension-owner column, RFC-031 OQ1), optional pseudo-IDL, and a link to the raw JSON Schema (RFC-040 Change J / #274 ratified ledger). This prose no longer hand-duplicates the property list, including the extension-owned facets it could previously only gesture at as comments.


##### FieldAssignment

A Field reference within a Type. Declares this field's composition order and requiredness within the Type, without redefining field semantics.

See the `FieldAssignment` appendix table in *Generated reference: `Type`* for the current property list.

`displayLabel` is strictly for rendering. If a materially different label or meaning is needed, a distinct Field with its own lineage is required.

Cardinality is a property of the referenced Field (`fieldType.cardinality`, RFC-032 [R4]); the former assignment-level `repeatable`/`minItems`/`maxItems` trio is removed (RFC-039 [R7], I-134).

The Type's effective field list is `fields[]` unless `ext:type-inheritance` is declared and the Type extends another Type. In that case, the effective field list also includes inherited fields as defined by `ext:type-inheritance`.

**AI guidance composition order** (recommended):

1. Type framing (`Type.aiGuidance.extraction`) — establishes the semantic object type
2. View framing (`View.aiGuidance.extraction`, if `ext:views-l1` is in use) — workflow-specific context
3. Field extraction guidance (`Field.aiGuidance.extraction`)
4. Negative guidance (`Field.aiGuidance.negativeGuidance`)
5. Examples (`Field.aiGuidance.examples`)

This is a recommended default, not a required invariant. Implementations that compose differently will produce different AI behaviour from the same definitions.

**On instance migration when a Type version changes:**
A Record binds to a specific `typeVersion` at creation time. Existing Records do not automatically migrate when a new Type version is published. Conformance is measured against the version the Record was instantiated under. When a Record is migrated and exchanged, it should carry the version it now conforms to, and the original Record should be preserved and linked via a `supersedes` Relation.


##### `lifecycleRef` — referencing shared lifecycle definitions

When `ext:lifecycle` is in use, a Type declares a lifecycle in exactly one of two mutually exclusive forms (V7):

Example: the two lifecycle declaration forms on a Type.

Declaring both is a validation error. An inline lifecycle cannot extend; use `lifecycleRef` when the same state machine is needed across multiple Types.


##### Authoring projection: Field identity

An **authoring projection** is a JSON Schema projection of a domain Type, returned to a client, that is neither of the two facings in `docs/schema/2.0/projection-rules.md` (definition-facing or instance-facing). The outputs of the RFC-035 reference emitter are never authoring projections. An implementation MUST name which of its outputs are authoring projections, so that membership is decidable.

Records are still authored by `Field.name`. `projection-rules.md` registers `x-srs-field-id` as a normative annotation keyword.

**[R1]** *(The authoring projection carries identity.)* Every property of an authoring projection that projects a FieldAssignment MUST carry the keyword `x-srs-field-id`. Its value MUST be the `id` (a UUID string) of the Field assigned at that property's key in the effective field set (RFC-040 Change A, I-39..43) of the projected `typeId@typeVersion`. For a list-cardinality Field the keyword MUST sit on the property, not on the `items` schema itself; properties nested within `items` carry their own per [R2].

**[R2]** *(At every depth.)* Where an authoring projection expands an inline-composite `ref` in place, every nested property MUST carry `x-srs-field-id` as [R1] requires, resolved against the effective field set of the range Type `rangeType.typeId@rangeType.typeVersion`. Where the composite is left unexpanded, the outer property MUST still carry its own `x-srs-field-id`.

**[R4]** *(An annotation, never a key.)* `x-srs-field-id` and a facet's `fieldId` are annotations. An implementation's write and validation behaviour MUST be identical whether or not these annotations are present. A `fieldValues` key that is a Field id, not a `Field.name`, remains invalid under RFC-039 [R2b]. `fieldValues` keys remain `Field.name` (RFC-039 [R1], [R2b]).

**[R5]** *(Every adapter agrees, and no client resolves.)* Over the same repository state, every adapter of one implementation (command line, embedded binding, MCP) MUST report the same Field id for the same authoring-projection property and the same facet. The ids that [R1]–[R3] require MUST be present in the output itself, so that no client needs to read Type or Field definitions to learn them.

**[R6]** *(Unresolvable assignment.)* Where a Type's field assignment, at any depth, names a Field id that the effective package (installed packages included) does not hold, the authoring projection MUST omit that property, MUST leave its key out of `required`, and MUST report, through the implementation's diagnostic channel for that projection, a warning naming the unresolved id.

Introduced by RFC-053 (`rfcs/rfc-053-field-id-beside-field-name.md`). Decision: `rfc-decision-51974ac3`.



#### Type specialisation

Single inheritance between Types: a specialising Type names one base Type, gains its effective field list, and adds its own. The governing constraint is substitutability — a system that knows the base Type but not the specialisation must still be able to read the inherited fields and should preserve the unknown ones instead of discarding them. A specialisation may therefore tighten an inherited optional field to required, but never relax a required one, and may never alter Field semantics.

**Notes**: Inheritance chains must be acyclic (Invariant 39). Only some properties cascade up the ancestor chain — the effective identity field does; the explicit field order does not.

##### Type.extendsTypeId, when present, must reference a valid Type.id.

**Number**: 39

`Type.extendsTypeId`, when present, must reference a valid `Type.id`. Inheritance chains must be acyclic; a Type may not directly or transitively extend itself.


##### specializing Type must not declare a fieldId in its own fields[] that…

**Number**: 40

A specializing Type must not declare a `fieldId` in its own `fields[]` that duplicates any `fieldId` inherited from its base Type or any ancestor Type.


##### When Type.fieldOrder is present, it must contain exactly the set of…

**Number**: 41

When `Type.fieldOrder` is present, it must contain exactly the set of field UUIDs in the Type's effective field list. No UUID may appear more than once, and no UUID from the effective field list may be absent.


##### Every fieldId in Type.fieldAssignmentOverrides[] must reference a…

**Number**: 42

Every `fieldId` in `Type.fieldAssignmentOverrides[]` must reference a field inherited from the base Type or an ancestor Type. Overrides must not reference fields declared in the specializing Type's own `fields[]`, must not alter Field semantics, and must not relax an inherited required field from `true` to `false`.


##### When ext:type-inheritance is declared, Package.dependencyRefs must…

**Number**: 43

When `ext:type-inheritance` is declared, `Package.dependencyRefs` must include a `Reference` for every Type in the transitive closure of base Types for any Type in `Package.types[]`. If `mode === "bundled"`, all such base Types must be present in `types[]`, each unless it is a definition of the RFC-029 core package, which is listed in `dependencyRefs` and need not be carried (RFC-003 [C1]).


##### Why Type inheritance is conservative

**Content**: 
`ext:type-inheritance` adds one formal mechanism: a Type may specialize one base Type and still be processable as that base Type. This solves the common case where a domain-specific Type needs to add fields to a shared Type without duplicating the whole definition.

The extension is intentionally narrow. It supports inherited fields, added fields, explicit ordering, and presentation/workflow overrides for inherited fields. It does not let a specializing Type change Field semantics or relax base requirements. That keeps the central promise intact: a system that understands the base Type can still process the base portion of a specialized Record.

`Type.fieldOrder` is a Type-level composition ordering declaration over the full effective field list, including inherited fields. `View.fieldViews[].order` is the sole View-level presentation and export ordering mechanism; it orders both FieldView and RecordPropertyView rows. Validators should apply the `fieldAssignmentOverrides` inherited-field restriction only to `fieldAssignmentOverrides`, not to `Type.fieldOrder`.

---


##### validationRules are not inherited; a derived Type's own validationRules are the complete set

**Number**: I-97

`validationRules` are not inherited. A Type's `validationRules` array is the complete and exclusive set of cross-field rules evaluated for Records of that Type. When `ext:type-inheritance` is in use and Type B extends Type A, Type A's `validationRules` MUST NOT be evaluated for Records of Type B unless Type B's own `validationRules` explicitly restates them. (RFC-019 R11.)


##### The inheritance floor and the documentation-only rule

**Content**: Metamodel v1.1.0 (RFC-040 Change A / Change C) models extension-contributed Type facets as separate metamodel Types extending the core via `ext:type-inheritance`, and gives `FieldAssignment` a per-context `description`. The owner's 2026-07-31 decision on srs#273 accepted both, each with a stated cost that this note exists to make a conscious acceptance rather than something a fresh implementer discovers by accident.

**The inheritance floor.** Owner decision, 2026-07-31 (srs#273):

> (a) makes the metamodel package depend on `ext:type-inheritance`, so any independent third-party implementation that wants to consume the metamodel *as records* must implement inheritance merging. That raises the floor for a from-scratch sovereign reader. Accepted — inheritance is core to the extensibility promise regardless — but it must be a conscious acceptance written into the design note, not an accident discovered later by an implementer.

**The documentation-only rule.** Owner decision, 2026-07-31 (srs#273), on `FieldAssignment.description`:

> The slot explains what a Field means *in this context*; it never changes what the Field means. "Field semantics are immutable — they cannot be overridden when used inside a Type" is one of the strongest anti-lock-in invariants in SRS: it is what makes cross-community Field reuse trustworthy. This is the first slot that could be abused to erode it. The RFC/design note must state: on conflict, the Field's own semantics and `aiGuidance` win, and a contextual description that contradicts them is a data error, not an override.

**Three-layer forward-compatibility policy.** Ruled on srs#237, 2026-08-20, consolidating srs-rust#778 (engine) and the srs#273 Decision 1 extension mechanism into one normative statement per definition-layer entity:

| Layer | Policy | Escape hatch |
|---|---|---|
| Definition (Field, Type, View) | reject-unknown | none — extend by inheritance |
| Substrate (VocabularyEntry, Term, RelationTypeDefinition) | reject-unknown | `properties` bag |
| Instance (Note, Record) | tolerate | `meta` bag |

The stated reason for the asymmetry: an instance's `meta` cannot change what the record *means*; an unknown property on a **definition** can silently change what every downstream record means. Definitions are the trust boundary.

**Forward framing: cell linkage as a retrieval signal, not an ontology.** The owner-shared decision-coherence research synthesis (2026-08-23, srs#273 comment; Tier-0 note "Design Jurisprudence: the neighbourhood role of the map") repositions what a location in the Pattern Grid buys: not an answer, but a neighbourhood of prior judgements a new decision must reckon with. Cell linkage is **one retrieval signal among several** — alongside explicit links, semantic similarity, shared concerns, and scope — never the ontology of truth. The minimal relation set stays deliberately small: `consistent_with`, `distinguishes`, `conflicts_with`, `supersedes` around decisions, plus `supports` / `challenges` between decisions and principles; `generalises` is inferred from a pattern of decisions, never itself asserted. No decision ontology beyond this set is sketched here. Retrieval favours precision over completeness — the minimum useful neighbourhood, not everything potentially relevant, or the retrieval mechanism recreates the context-bloat failure it exists to avoid. Today's actual significance gate — which decisions are worth capturing at all — is the owner-ruling bottleneck, named explicitly rather than left implicit: the charter's decision records are curated by what the owner chooses to rule on, and that curation is what keeps the record from drowning in undifferentiated capture.


##### The properties `ext:type-inheritance` adds to a Type

The properties this extension adds to `Type`, in pseudo-IDL:

```typescript
{
  extendsTypeId?: UUID
  // UUID of the base Type this Type specializes.
  // When present, the effective field list consists of inherited fields
  // followed by this Type's own fields[], unless fieldOrder is present.

  extendsTypeVersion?: integer
  // Version of the base Type targeted by this specialization.

  fieldOrder?: UUID[]
  // Optional explicit ordering of all fields in the effective field list:
  // inherited fields plus this Type's own fields[].
  // This is an ordering declaration only; it does not re-declare field
  // assignments or change Field semantics.

  fieldAssignmentOverrides?: FieldAssignmentOverride[]
  // Presentation and workflow overrides for inherited fields only.

  identityFieldId?: UUID
  // RFC-020 — names one fieldId from this Type's effective field set
  // (own fields plus inherited fields) as the record's identity/display
  // field. Cascades across the ancestor chain independently of
  // fieldOrder (see `identityFieldId` below).
}
```


##### The `FieldAssignmentOverride` shape

`FieldAssignmentOverride`, in pseudo-IDL:

```typescript
{
  fieldId: UUID
  displayLabel?: string
  displayHint?: string
  required?: boolean
}
```


##### A governance decision Type specialising a core decision Type

A specialising Type and the fields it adds to its base.

```text
Type: core/decision
  fields: decision_statement, context, rationale, options_considered

Type: org.example/governance_decision
  extendsTypeId: core/decision
  adds: ratification_method, quorum_threshold, voting_record
```


##### `identityFieldId`

**Required for**: Type libraries that need formal specialization while preserving base-Type processability.

Defines single inheritance for Types. A specializing Type inherits the fields and semantics of a base Type, may add fields, and remains processable as the base Type by systems that know the base Type but not the specialization.

When `ext:type-inheritance` is in use, `Type` gains:

Example: the properties `ext:type-inheritance` adds to a Type.


##### identityFieldId

Names one field, from the Type's effective field set, as the record's identity/display field: the field a conformant implementation SHOULD use to resolve a Record's display label (e.g. in list, tree, discovery, and container views), in preference to any implementation-specific heuristic (Rule [N+36]).

`identityFieldId` MUST reference a `fieldId` present in the Type's effective field set (Rule [N+33]).

**Inheritance is cascading, unlike `fieldOrder`.** The *effective* `identityFieldId` of a Type is its own `identityFieldId`, if declared; otherwise, the effective `identityFieldId` of its base Type, resolved transitively up the ancestor chain; otherwise absent (Rule [N+32], [N+34]). A Type overrides an inherited effective `identityFieldId` by declaring its own, which need not match the base Type's and MAY point at a field the Type itself adds. This differs from `fieldOrder`, which is read only from the Type being resolved and does not search the ancestor chain when absent: `identityFieldId`'s inheritance rule is specific to this property, not a reuse of `fieldOrder`'s behavior.

`identityFieldId` scopes to Tier 2 Records only; it has no defined meaning for Tier 0 (Note) instances, which carry no Type binding (Rule [N+35]).

**Interaction with `DocumentSection.titleFieldId` (`ext:views-l2`).** For any `DocumentSection`/record pairing where the section's `titleFieldId` is absent, or is declared but does not resolve within the record's Type's effective field set, whether that section's field content renders via the Default Rendering Baseline or a dispatched L1 View, implementations SHOULD render the per-record heading using the value of the field named by the record's Type's effective `identityFieldId`, if present, in place of omitting the heading. `titleFieldId`, when it resolves within the record's Type's effective field set, MUST continue to take precedence for that section's per-record heading (Rule [N+37], amended RFC-020 Rev 7, srs#728; see `ext:views-l2` § Heading Hierarchy). This is distinct from a `titleFieldId` that resolves to a field present in the effective field set but fails the eligibility test: that case still omits the heading with no identity fallback (unchanged, srs-rust PR #341).


##### `FieldAssignmentOverride`

Overrides presentation or workflow constraints for an inherited Field in a specializing Type. It does not change the Field's semantics.

Example: the `FieldAssignmentOverride` shape.

`displayLabel` and `displayHint` are presentation-only. `required` may tighten an inherited optional field (`false` to `true`) for the specializing Type. It must not relax an inherited required field (`true` to `false`), because a Record instantiated against the specializing Type must remain valid when processed as the base Type.

The effective field list for a specializing Type is the inherited effective field list of its base Type plus the specializing Type's own `fields[]`. A specializing Type must not duplicate an inherited `fieldId` in its own `fields[]`.

Example:

Example: a governance decision Type specialising a core decision Type.

A system that knows `core/decision` but not `org.example/governance_decision` can still read the inherited decision fields. The specializing fields are unknown extension content to that system and should be preserved rather than discarded.



#### Vocabulary

A controlled set of strings that appear in instance data and must mean something stable. Every entry, whatever specialisation it is, carries the same substrate contract: a stable id, a version, a namespace, the `key` that is the string actually stored, optional label, description and aliases, and a status of active, deprecated, tombstone or retired, where absent means active. A vocabulary is `open`, meaning unlisted values are valid and unenriched, or `closed`, meaning every value must resolve to exactly one entry.

**Notes**: An open vocabulary's authoritative value set is the distinct keys actually in use, not the curated entry list — the curation is an overlay that may lag or be empty. Curating a string into a Term rewrites no instance.

##### Container tags must resolve against Vocabulary Terms when a Vocabulary governs the key

**Number**: I-65

When a Vocabulary in the repository package declares Term entries for a given tag key, Container tags bearing that key MUST resolve against those Terms per RFC-006 vocabulary resolution rules. Free-string tags are valid when no Vocabulary entry governs the key.


##### The two value sources a closed string Field may declare

The two declarations, exactly one of which a closed string Field carries:

```typescript
allowedValues?: string[]   // inline anonymous closed vocabulary (sugar; retained for simple cases)
vocabularyRef?: UUID       // LINEAGE (rfc-decision-c8704763) — bind to a named, installed
                           // Vocabulary by bare UUID; the effective package set resolves it
```


##### The `VocabularyEntry` substrate contract

`VocabularyEntry`, in pseudo-IDL:

```typescript
{
  id: UUID                  // stable identity
  version: integer          // min: 1
  namespace: string
  key: string               // the string in instance data — unified across all specialisations
  label?: string            // optional in substrate; specialisations MAY tighten to required
  description?: string      // optional in substrate; specialisations MAY tighten to required
  aliases?: string[]        // alternate keys resolving to this entry
  status?: "active" | "deprecated" | "tombstone" | "retired"   // absent = active (normative)
  meta?: Record<string, unknown>   // arbitrary metadata; unknown top-level fields rejected
  lineage?: Lineage
  provenance?: Provenance
  createdAt: ISO8601
  updatedAt?: ISO8601
}
```


##### Why tags exist: from clustering to definitions

**Content**: Tags emerged from a concrete problem in note-taking: when building up a body of notes, there was no lightweight way to say "these notes are related" or "this note belongs to this topic cluster" without creating a formal Relation or binding to a Type.

Raw string tags on Notes filled that gap. A tag is not a claim about structure — it is a claim about topic membership. Notes about the same problem domain, design thread, or concern can share a tag, and that shared tag is enough to surface them together.


##### Evolution to definitions

**Content**: As tag vocabularies grew, the tags themselves needed properties. Two problems appeared:

1. **Disambiguation**: the same string could mean different things in different contexts. A label is not enough — description and aliases matter.
2. **Roles**: some tags were structural signals rather than topic labels. The `foundation` tag marks notes that should always be included in an AI context handoff. That is a semantic role, not just a category.

This led to TagDefinition, giving a tag a stable identity, description, roles, and aliases — later generalised into `Term`, a defined option within a `Vocabulary`. A tag does not *require* a definition to be used; definitions are additive enrichment. But when a tag carries structural meaning (like `foundation`), its definition is what makes that meaning machine-readable.


##### Design principle

**Content**: Tags are a peer to Field and Type in the SRS data model — not an extension, not an afterthought. They are defined natively in the core implementation with dedicated service functions, not modelled as user-defined package types. This is because the operations that depend on tags (especially foundation note selection for AI context) are universal across all SRS repositories, not specific to any one repo's package.


##### `vocabularyRef` — binding closed string fields to shared vocabularies

When `fieldType.valueDomain` is `"closed"`, a Field declares exactly one value source:

Example: the two value sources a closed string Field may declare.

`allowedValues` is formally sugar for an anonymous inline closed vocabulary: the value set is fixed by the Field definition, so changing it means a new Field version. `vocabularyRef` is a **configurable** data range — the value set is managed as package configuration and evolves without reversioning the Field — and is used when the set is shared, extensible, or needs Term identity. A `vocabularyRef` MUST resolve to a `Vocabulary` with `mode: closed`. Declaring both, or neither when `valueDomain` is `"closed"`, is a validation error.


##### Vocabulary and Term

SRS defines four controlled vocabularies — sets of strings that appear in instance data and must mean something stable. They share a common substrate: a `VocabularyEntry` contract satisfied by `Term`, `LifecycleState`, and `RelationTypeDefinition`.


##### `VocabularyEntry` (substrate contract)

`VocabularyEntry` is a contract, not a serialised type. Every conforming entry carries:

Example: the `VocabularyEntry` substrate contract.

**Absent `status` MUST be treated as `active`.** This is normative: all resolution rules (V1, V6, V9, V10) treat absent identically to `"active"`.

**Entries are keyed, not named.** Entries carry `key`, not `name`, and are addressed within their container. They are not independently `Reference`-able. Containers (`Vocabulary`, `Lifecycle`) have `name` and are the `Reference` targets.

**Required-field tightening.** `label` and `description` are optional so an emergent `Term` is valid before prose is written. A specialisation MAY tighten an optional substrate field to required; it MUST NOT relax a required one. `RelationTypeDefinition` requires both `label` and `description` (unchanged from RFC-005).

**One forward-compatibility policy.** Unknown top-level fields are rejected; arbitrary entry metadata goes in `meta`.


##### `Vocabulary`

A named, versioned set of `Term` entries.

See *Generated reference: `Vocabulary`* for `Vocabulary`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.


##### `Term`

The generalisation of TagDefinition. A defined option within a `Vocabulary`.

See *Generated reference: `Term`* for `Term`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.


##### The four vocabularies

| Vocabulary | Binding scope | Container | Mode |
|---|---|---|---|
| Tags | ambient (whole repo) | `Vocabulary` (typically local, open) | `open` |
| Relation types | repo-global (any edge) | `package.relationTypes[]` (flat global set) | closed-extensible |
| Lifecycle states | type-bound, shareable | `Lifecycle` (inline or referenced) | `closed` |
| Field values | field-bound | `Vocabulary` via `vocabularyRef` or inline `allowedValues` | `closed` (V3) |


##### Package integration

Vocabularies are Foundation-group definition types installed in packages alongside fields, types, and relationTypes:
- the distributable `Package` holds inline definitions: `vocabularies?: Vocabulary[]`
- the repository `package/package.json` holds relative paths: `"vocabularies": ["vocabularies/foo.json", ...]`


##### Emergent vocabularies (open vocabularies)

For an open vocabulary, the authoritative set of values is `DISTINCT(tag keys across instances)` — not the `terms[]`. The `Vocabulary` is a curation overlay that may lag usage or be empty.

A conforming implementation MUST be able to compute the live tag set and classify each key as: **used-and-defined**, **used-but-undefined**, or **defined-but-unused**.

**Emergence lifecycle** (mirrors tier graduation):
1. Free string — exists, undefined, valid.
2. Curate → `Term` — non-destructive; instance carries the same string.
3. Alias-merge — a surviving Term absorbs another: absorbed key+aliases move to the survivor, absorbed entry removed (its `id` recorded in `meta.mergedFrom` and redirected); zero instance rewrites.
4. Optional normalize — opt-in operation that rewrites instance strings to the canonical key.
5. Optional close — promote `mode: open → closed` (V10).


##### Resolution invariants

**V1 — Closed-vocabulary resolution.** Any value in a closed vocabulary must resolve to exactly one entry (matched by `key` or `alias`) in the effective entry set with `status` in {`active`, `deprecated`, `tombstone`} for reads and `active` for new writes.

Applies to: `Relation.relationType`, `select`/`multiselect` field values, `Record.lifecycleState`.

**V2 — Open-vocabulary resolution.** A value in an open vocabulary need not resolve; if it matches a `Term`, enrichment applies. When a value matches more than one entry (a warned V5 collision), resolution is deterministic: key match outranks alias match; ties broken by lexicographically smallest `id`.

Applies to: `Note.tags`, `NoteSection.tags`.

**V3 — Field binding exclusivity and closedness.** A `select`/`multiselect` Field must declare exactly one of `allowedValues` or `vocabularyRef`. A `vocabularyRef` on a `select`/`multiselect` Field MUST resolve to a `Vocabulary` with `mode: closed`.

**V4 — Vocabulary reference resolution.** A `vocabularyRef` must resolve to an installed `Vocabulary` in the effective package set.

A `vocabularyRef` names its target by bare id (a LINEAGE reference). Where several versions of the target are installed, it resolves to the highest (I-155, RFC-055).

**V5 — Effective entry set.** The effective entry set of a `Vocabulary` or `Lifecycle` is constructed as:
1. Include entries with effective `status` in {`active`, `deprecated`, `tombstone`}. Exclude `retired` entirely (before uniqueness, before V1).
2. Add transitively the entries of any extended container. The `extends*Version` must match the resolved upstream version; a mismatch is a hard validation error (not silent degradation).
3. Check uniqueness: duplicate `id`s are an error. In closed vocabularies, the union of all `key`s and `aliases` must be globally unique (key/key, key/alias, alias/alias collisions are errors). In open vocabularies, collisions are warnings (resolved by V2 tie-break).

Inline `Type.lifecycle` cannot extend; its effective set is its own `states`/`transitions`. V5 and V9 apply to inline lifecycles identically to referenced ones.

Excluding `retired` before uniqueness frees a retired key for reuse by a new entry. `tombstone` remains in the effective set and keeps occupying its key. When retiring a key that will be reused, implementations MUST surface stale references to the retiring key for operator resolution before reuse.

**V6 — Closed value status.** A value resolving to `deprecated` or `tombstone` follows RFC-005 E1 write semantics (resolves; new writes rejected). `retired` entries do not resolve under V1 — values referencing them are invalid as if absent.

**V10 — Open→closed promotion.** Version-bumping change with a mandatory pre-flight classifying in-use keys as:
- *will-be-invalid*: used-but-undefined, or resolving only to a `retired` entry (reads do NOT survive).
- *read-only-after-close*: resolves to `deprecated` or `tombstone` (reads survive; new writes rejected).
- *used-and-active*: fine.

A grace window is declared in `Vocabulary.promotionWindow.until`. Until that bound, violations are warnings; after it, V1 applies unconditionally. Absent `promotionWindow` means the promotion takes effect immediately. There is no unbounded window.



#### Lifecycle

A named state machine (a closed vocabulary of states plus the transitions between them and exactly one initial state) that a Type may declare inline or reference as an installed, shareable definition. It governs where a Record stands in a process: draft, active, archived, or whatever the domain needs. Lifecycle state is changed only by an explicit transition act; asserting a Relation never moves it.

**Notes**: A state may declare that resting in it requires a satisfying Relation, enforced hard (the transition is rejected) or advisory (the transition proceeds and the unsatisfied state surfaces as an at-rest warning).

##### Type.lifecycle.initialState must reference a key that appears in…

**Number**: 4

`Type.lifecycle.initialState` must reference a `key` that appears in `lifecycle.states[]` and where `isInitial === true`.


##### Every from and to value in lifecycle.transitions[] must reference a…

**Number**: 5

Every `from` and `to` value in `lifecycle.transitions[]` must reference a `key` that appears in `lifecycle.states[]`.


##### Record.lifecycleState, when present, must reference a key in the…

**Number**: 6

`Record.lifecycleState`, when present, must reference a `key` in the associated `Type.lifecycle.states[]`.


##### A Record MUST NOT occupy a lifecycle state declaring requiresRelation without a satisfying Relation

**Number**: I-98

A Record MUST NOT rest in a lifecycle state that declares `requiresRelation` unless at least one Relation satisfies the obligation: its type equals one of the declared `relationType`(s) and the Record is the relation's target when `direction` is `incoming` (or omitted) or its source when `direction` is `outgoing`. When the state declares `enforcement: "hard"` (the default), an implementation MUST reject a lifecycle transition into it unless the operation, on completion, satisfies this occupancy requirement — either because a satisfying Relation already exists, or because the operation's fulfillment establishes one. The rejection MUST be machine-readable, identifying the target state key, the required relation type(s), and the direction. When the state declares `enforcement: "advisory"`, the transition MUST be permitted regardless of the obligation and the unsatisfied state surfaced only as an at-rest warning, never a rejection. (RFC-022 R1–R3, R2a.)


##### Transition fulfillment is all-or-nothing

**Number**: I-99

A fulfillment supplied with a lifecycle transition MUST be applied as one all-or-nothing operation: `newRecord` creates a successor of the Record's Type in the effective lifecycle's initial state, asserts one Relation of the selected type oriented per `direction`, and transitions the Record; `existingInstanceId` asserts the Relation to the referenced instance (which MUST exist and MUST NOT be the Record itself) and transitions. If any step fails, no step's effect may remain observable. A file-backed implementation MAY realize this by write ordering in which the state change is committed last, provided every committed prefix is a valid repository under I-98. When the state declares an any-of `relationType` array, `fulfillment.relationType` MUST be one of the declared types, defaulting to the first; a `fulfillment` supplied for a target state that declares no `requiresRelation` MUST be rejected. (RFC-022 R4–R8.)


##### requiresRelation is projected structurally and validated as a warning at rest

**Number**: I-100

Allowed-transitions projections MUST include the target state's `requiresRelation` declaration on each transition option whose target state declares one, so clients route successor-flow presentation from structure rather than state-name matching. Repository validation MUST emit a warning-severity diagnostic for every Record at rest that violates I-98, and MUST NOT treat such a violation as a hard validation error. Transitions whose target state declares no `requiresRelation` MUST behave exactly as before RFC-022. (RFC-022 R8–R10.)


##### The `LifecycleState` shape

`LifecycleState`, in pseudo-IDL:

```typescript
{
  id: UUID                  // stable identity
  version: integer
  namespace: string
  key: string               // was name; the string stored in Record.lifecycleState
  label?: string
  description?: string
  aliases?: string[]
  isInitial?: boolean       // valid starting state for new Records
  isFinal?: boolean         // no outgoing transitions permitted (V9)
  status?: "active" | "deprecated" | "tombstone" | "retired"   // absent = active
  meta?: Record<string, unknown>
  lineage?: Lineage
  provenance?: Provenance
  createdAt: ISO8601
  updatedAt?: ISO8601
}
```


##### The `LifecycleTransition` shape

`LifecycleTransition`, in pseudo-IDL:

```typescript
{
  id: UUID                  // stable identity for lossless future migration
  name: string              // e.g. "promote", "approve", "supersede"
  from: string              // a LifecycleState.key in the effective state set
  to: string                // a LifecycleState.key in the effective state set
  description?: string
  meta?: Record<string, unknown>
}
```


##### The `Lifecycle` container shape

`Lifecycle`, in pseudo-IDL:

```typescript
{
  id: UUID
  namespace: string
  name: string
  version: integer          // min: 1

  states: LifecycleState[]
  transitions: LifecycleTransition[]
  initialState: string      // the key of the single isInitial state

  extendsLifecycleId?: UUID
  extendsLifecycleVersion?: integer   // required when extendsLifecycleId is present

  description?: string
  createdAt: ISO8601
  lineage?: Lineage
  provenance?: Provenance
}
```


##### The two lifecycle declaration forms a Type may carry

The inline form and the referenced form:

```typescript
// Inline (simple cases; cannot extend):
lifecycle?: {
  states: LifecycleState[]
  transitions: LifecycleTransition[]
  initialState: string
}

// Referenced (shared, installable):
lifecycleRef?: UUID        // LINEAGE reference (rfc-decision-c8704763) — resolves to an
                            // installed Lifecycle in the effective package set (V8)
```


##### ext:lifecycle

**Required for**: governance tools, decision logs, any implementation where records progress through defined states.

`ext:lifecycle` is fully integrated with the vocabulary substrate (RFC-006). `Lifecycle` is an installable, referenceable container — a `VocabularyEntry` specialisation whose container holds states and transitions. `LifecycleState` satisfies the `VocabularyEntry` substrate contract with `key` (was `name`) as its key-role field.


##### `LifecycleState` (VocabularyEntry specialisation)

Example: the `LifecycleState` shape.


##### `LifecycleTransition` (edge between state keys)

Example: the `LifecycleTransition` shape.

`LifecycleTransition` is an edge, not a `VocabularyEntry` (no `key`), but carries `id` so it is addressable. It follows the same forward-compatibility policy as substrate entries: unknown top-level fields rejected; arbitrary metadata in `meta`.


##### `Lifecycle` container

An installable, referenceable state machine — a closed vocabulary of states plus transitions.

Example: the `Lifecycle` container shape.

The distributable `Package` holds inline definitions: `lifecycles?: Lifecycle[]`. The repository `package/package.json` holds relative paths: `"lifecycles": ["lifecycles/foo.json", ...]`.


##### Type lifecycle declaration (added by this extension)

`Type` gains a lifecycle, declared in exactly one of two mutually exclusive forms (V7):

Example: the two lifecycle declaration forms a Type may carry.

Declaring both is a validation error (V7). An inline lifecycle's effective state set is exactly its own `states`/`transitions`; V5 and V9 apply identically.


##### Record lifecycle state

`Record.lifecycleState` must resolve to a state `key` in the Type's effective state set under V1.


##### Validation invariants (V7–V9)

**V7 — Lifecycle exclusivity.** A Type declares exactly one of `lifecycle` or `lifecycleRef`.

**V8 — Lifecycle reference resolution.** A `lifecycleRef` must resolve to an installed `Lifecycle` in the effective package set.

A `lifecycleRef` names its target by bare id (a LINEAGE reference). Where several versions of the target are installed, it resolves to the highest (I-155, RFC-055).

**V9 — Lifecycle integrity.** Over the effective state set (V5):
- Exactly one state MUST have `isInitial: true`; `initialState` MUST reference that state's `key`.
- The initial state MUST have effective `status: active`. A lifecycle whose initial state is deprecated, tombstone, or retired is invalid.
- Every `transition.from`/`transition.to` must reference a state `key` in the effective state set.
- A state with `isFinal: true` MUST NOT appear as the `from` of any transition.
- Transition `id`s must be unique within the effective transition set.
- `Record.lifecycleState` resolves under V1.


##### record successor derives an omitted relationType from the lifecycle, or rejects

**Number**: I-154

When `record successor` omits `relationType`, an implementation MUST derive it from the effective lifecycle of the predecessor's Type (at the successor's resolved type version): for every state whose `requiresRelation` has `enforcement` `hard` (the default) and `direction` `incoming` (the default), take the first declared `relationType` (the I-99 first-declared rule). If exactly one distinct type results it MUST be used; if none or several distinct types result, the operation MUST be rejected with a machine-readable error (naming the candidates when there are several) and neither the successor Record nor the Relation may be written. A supplied `relationType` MUST be used as given, and no relation type may come from any source other than a lifecycle declaration. (RFC-022 Revision 5, [R11]; amends Change B.)



#### Foundation Group (Core)

The Foundation group is required for all conforming implementations.

##### Generated reference: `Field`

**Referenced Type Id**: 4c000001-0000-4000-a000-000000000001

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `field` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `instructions` | string | no | — | core | Fuller guidance for a human completing this field. |
| `aiGuidance` | ref → `ai-guidance` (inline) | yes | — | core | Inline LLM guidance for extracting/populating this field or type. |
| `fieldType` | ref → `field-type` (inline) | yes | — | core | The decomposed value type (RFC-032): datatype x cardinality x value-domain x format x constraints. |
| `editorHint` | string | no | enum: "singleline" \| "textarea" \| "rich-text" \| "date-picker" \| "dropdown" \| "multi-select" \| "voice" | core | Presentation only (not part of the type model — RFC-032). Suggested UI control; implementations and Views may override. Consolidated by the rendering follow-up #262. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `lineage` | ref → `lineage` (inline) | no | — | core | Fork/copy history of this definition. |
| `provenance` | ref → `provenance` (inline) | no | — | core | Import provenance of this definition. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/field.json>

**Compact pseudo-IDL**

```typescript
field {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description: string // Human-readable description of this entity.
  instructions?: string // Fuller guidance for a human completing this field.
  aiGuidance: ref → `ai-guidance` (inline) // Inline LLM guidance for extracting/populating this field or type.
  fieldType: ref → `field-type` (inline) // The decomposed value type (RFC-032): datatype x cardinality x value-domain x format x constraints.
  editorHint?: string // Presentation only (not part of the type model — RFC-032). Suggested UI control; implementations and Views may override. Consolidated by the rendering follow-up #262.
  tags?: string[] // Free-form classification tags.
  lineage?: ref → `lineage` (inline) // Fork/copy history of this definition.
  provenance?: ref → `provenance` (inline) // Import provenance of this definition.
  createdAt: date-time // ISO-8601 creation timestamp.
}
```


##### Generated reference: `Type`

**Referenced Type Id**: 4c000002-0000-4000-a000-000000000002

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `type` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `aiGuidance` | ref → `ai-guidance` (inline) | no | — | core | Inline LLM guidance for extracting/populating this field or type. |
| `fields` | ref → `field-assignment` (inline)[] | yes | — | core | Ordered list of FieldAssignments that make up this Type. |
| `lifecycle` | ref → `type-lifecycle` (inline) | no | — | ext:lifecycle | ext:lifecycle — inline state machine declaration. Mutually exclusive with lifecycleRef. |
| `lifecycleRef` | string | no | format: uuid | ext:lifecycle | ext:lifecycle — a LINEAGE reference (bare UUID; rfc-decision-c8704763) to an installed Lifecycle. Mutually exclusive with lifecycle. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `extendsTypeId` | ref → `type` (id) | no | — | ext:type-inheritance | ext:type-inheritance — the UUID of the base Type this Type specializes. |
| `extendsTypeVersion` | integer | no | minimum: 1 | ext:type-inheritance | ext:type-inheritance — the version of the base Type being extended. |
| `fieldOrder` | ref → `field` (id)[] | no | — | ext:type-inheritance | ext:type-inheritance — explicit declared composition order for the merged (base + own) effective field list, overriding per-field FieldAssignment.order at the Type level. |
| `fieldAssignmentOverrides` | ref → `field-assignment-override` (inline)[] | no | — | ext:type-inheritance | ext:type-inheritance — per-field overrides applied to inherited FieldAssignments. |
| `identityFieldId` | ref → `field` (id) | no | — | core | Names one fieldId from this Type's effective field set (own fields plus, under ext:type-inheritance, inherited fields) as the record's identity/display field; MUST reference a fieldId present in that set (Rule [N+33]), and cascades to subtypes that declare no identityFieldId of their own, resolved transitively up the ancestor chain (Rule [N+34]). Renderers use it as the record's per-record heading whenever the DocumentSection names no titleFieldId, or names one absent from this record's Type's effective field set (Rule [N+37]). |
| `validationRules` | ref → `cross-field-rule` (inline)[] | no | — | ext:cross-field-validation | ext:cross-field-validation — cross-field validation rules applied to Records of this Type. Per I-97, this array is each Type's own complete and exclusive set; it is not inherited by value. |
| `lineage` | ref → `lineage` (inline) | no | — | core | Fork/copy history of this definition. |
| `provenance` | ref → `provenance` (inline) | no | — | core | Import provenance of this definition. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/type.json>

**`FieldAssignment` (appendix)**

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `fieldId` | ref → `field` (id) | yes | — | core | References a Field by its stable id (reference mode closes the metacircular loop). |
| `order` | integer | yes | minimum: 0 | core | The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015). |
| `required` | boolean | yes | — | core | Whether this field must be populated before a Record can be logged. |
| `displayLabel` | string | no | — | core | Context-specific label override for this field within this Type. |
| `description` | string | no | — | core | Human-readable description of this entity. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/type.json#/$defs/com.semanticops.srs__field-assignment__v1>

**Compact pseudo-IDL**

```typescript
type {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description: string // Human-readable description of this entity.
  aiGuidance?: ref → `ai-guidance` (inline) // Inline LLM guidance for extracting/populating this field or type.
  fields: ref → `field-assignment` (inline)[] // Ordered list of FieldAssignments that make up this Type.
  lifecycle?: ref → `type-lifecycle` (inline) // ext:lifecycle — inline state machine declaration. Mutually exclusive with lifecycleRef.
  lifecycleRef?: string // ext:lifecycle — a LINEAGE reference (bare UUID; rfc-decision-c8704763) to an installed Lifecycle. Mutually exclusive with lifecycle.
  tags?: string[] // Free-form classification tags.
  extendsTypeId?: ref → `type` (id) // ext:type-inheritance — the UUID of the base Type this Type specializes.
  extendsTypeVersion?: integer // ext:type-inheritance — the version of the base Type being extended.
  fieldOrder?: ref → `field` (id)[] // ext:type-inheritance — explicit declared composition order for the merged (base + own) effective field list, overriding per-field FieldAssignment.order at the Type level.
  fieldAssignmentOverrides?: ref → `field-assignment-override` (inline)[] // ext:type-inheritance — per-field overrides applied to inherited FieldAssignments.
  identityFieldId?: ref → `field` (id) // Names one fieldId from this Type's effective field set (own fields plus, under ext:type-inheritance, inherited fields) as the record's identity/display field; MUST reference a fieldId present in that set (Rule [N+33]), and cascades to subtypes that declare no identityFieldId of their own, resolved transitively up the ancestor chain (Rule [N+34]). Renderers use it as the record's per-record heading whenever the DocumentSection names no titleFieldId, or names one absent from this record's Type's effective field set (Rule [N+37]).
  validationRules?: ref → `cross-field-rule` (inline)[] // ext:cross-field-validation — cross-field validation rules applied to Records of this Type. Per I-97, this array is each Type's own complete and exclusive set; it is not inherited by value.
  lineage?: ref → `lineage` (inline) // Fork/copy history of this definition.
  provenance?: ref → `provenance` (inline) // Import provenance of this definition.
  createdAt: date-time // ISO-8601 creation timestamp.
}
```

```typescript
field-assignment {
  fieldId: ref → `field` (id) // References a Field by its stable id (reference mode closes the metacircular loop).
  order: integer // The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015).
  required: boolean // Whether this field must be populated before a Record can be logged.
  displayLabel?: string // Context-specific label override for this field within this Type.
  description?: string // Human-readable description of this entity.
}
```


##### Generated reference: `NoteSection`

**Referenced Type Id**: 4c000015-0000-4000-a000-000000000015

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `note-section` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `label` | string | no | — | core | Human-readable display label for this lifecycle state. |
| `content` | string | yes | — | core | Free text content. |
| `contentHint` | string | no | enum: "text" \| "markdown" \| "plain" | core | Rendering hint for a Note section's content. Default: text. |
| `tags` | string[] | no | — | core | Free-form classification tags. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/note.json#/$defs/NoteSection>

**Compact pseudo-IDL**

```typescript
note-section {
  name: string // Machine-readable name within the namespace; snake_case.
  label?: string // Human-readable display label for this lifecycle state.
  content: string // Free text content.
  contentHint?: string // Rendering hint for a Note section's content. Default: text.
  tags?: string[] // Free-form classification tags.
}
```


##### Generated reference: `Note`

**Referenced Type Id**: 4c000016-0000-4000-a000-000000000016

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `note` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `instanceId` | string | yes | format: uuid | core | Stable UUID identity of a Tier 0 (Note) or Tier 2 (Record) instance — distinct from a definition's id+namespace/name/version lineage. |
| `title` | string | no | — | core | Human-readable title. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `sections` | ref → `note-section` (inline)[] | yes | — | core | Ordered list of named text sections (Tier 0 Note). |
| `sourceRefs` | ref → `source-reference` (inline)[] | no | — | core | References to source material this instance was derived from or attaches to (RFC-017/RFC-023). |
| `createdAt` | date-time | no | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/note.json>

**Compact pseudo-IDL**

```typescript
note {
  instanceId: string // Stable UUID identity of a Tier 0 (Note) or Tier 2 (Record) instance — distinct from a definition's id+namespace/name/version lineage.
  title?: string // Human-readable title.
  tags?: string[] // Free-form classification tags.
  sections: ref → `note-section` (inline)[] // Ordered list of named text sections (Tier 0 Note).
  sourceRefs?: ref → `source-reference` (inline)[] // References to source material this instance was derived from or attaches to (RFC-017/RFC-023).
  createdAt?: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `SourceReference`

**Referenced Type Id**: 4c000014-0000-4000-a000-000000000014

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `source-reference` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `sourceType` | string | yes | enum: "transcript-chunk" \| "transcript-segment" \| "external-document" \| "repository-document" | core | RFC-023 SourceReference kind. repository-document is added by ext:repository. |
| `sourceId` | string | yes | — | core | Free-form when sourceType is transcript-chunk/transcript-segment/external-document. When sourceType is repository-document, MUST be a SourceDocumentMeta.documentId. |
| `sourceStandard` | string | no | — | core | Identifies the standard/convention the sourceId is expressed in. |
| `streamId` | string | no | format: uuid | core | Identifies a stream this source reference belongs to. |
| `sourceRole` | string | no | enum: "evidence" \| "extracted-from" \| "quoted-from" \| "inspired-by" \| "attaches" | core | RFC-023 — the role the source material plays for this instance. attaches added by RFC-017. |
| `confidence` | number | no | minimum: 0, maximum: 1 | core | Confidence score for this source reference, 0-1. |
| `note` | string | no | — | core | Free-form human clarification. Shared by SourceReference.note and SourceAnchor.note. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/record.json#/$defs/SourceReference>

**Compact pseudo-IDL**

```typescript
source-reference {
  sourceType: string // RFC-023 SourceReference kind. repository-document is added by ext:repository.
  sourceId: string // Free-form when sourceType is transcript-chunk/transcript-segment/external-document. When sourceType is repository-document, MUST be a SourceDocumentMeta.documentId.
  sourceStandard?: string // Identifies the standard/convention the sourceId is expressed in.
  streamId?: string // Identifies a stream this source reference belongs to.
  sourceRole?: string // RFC-023 — the role the source material plays for this instance. attaches added by RFC-017.
  confidence?: number // Confidence score for this source reference, 0-1.
  note?: string // Free-form human clarification. Shared by SourceReference.note and SourceAnchor.note.
}
```


##### Generated reference: `Record`

**Referenced Type Id**: 4c000017-0000-4000-a000-000000000017

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `record` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `instanceId` | string | yes | format: uuid | core | Stable UUID identity of a Tier 0 (Note) or Tier 2 (Record) instance — distinct from a definition's id+namespace/name/version lineage. |
| `typeId` | string | yes | format: uuid | core | Stable UUID of the referenced Type. |
| `typeVersion` | integer | yes | minimum: 1 | core | Version of the Type this ref targets (version-exact anchor). |
| `typeNamespace` | string | yes | — | core | Denormalized hint: the namespace of the bound Type. If it conflicts with the resolved Type, typeId wins. |
| `typeName` | string | yes | — | core | Denormalized hint: the name of the bound Type. If it conflicts with the resolved Type, typeId wins. |
| `lifecycleState` | string | no | — | core | ext:lifecycle — current lifecycle state of this Record. |
| `fieldValues` | dependent → type_id | yes | — | core | RFC-039: the name-keyed recursive value carrier, shaped by the Record's bound Type (resolved via typeId). Deliberately lossy at this envelope layer (approximated, per metamodel-fidelity.md); the Type's own projected schema validates the interior. |
| `sourceRefs` | ref → `source-reference` (inline)[] | no | — | core | References to source material this instance was derived from or attaches to (RFC-017/RFC-023). |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | no | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/record.json>

**Compact pseudo-IDL**

```typescript
record {
  instanceId: string // Stable UUID identity of a Tier 0 (Note) or Tier 2 (Record) instance — distinct from a definition's id+namespace/name/version lineage.
  typeId: string // Stable UUID of the referenced Type.
  typeVersion: integer // Version of the Type this ref targets (version-exact anchor).
  typeNamespace: string // Denormalized hint: the namespace of the bound Type. If it conflicts with the resolved Type, typeId wins.
  typeName: string // Denormalized hint: the name of the bound Type. If it conflicts with the resolved Type, typeId wins.
  lifecycleState?: string // ext:lifecycle — current lifecycle state of this Record.
  fieldValues: dependent → type_id // RFC-039: the name-keyed recursive value carrier, shaped by the Record's bound Type (resolved via typeId). Deliberately lossy at this envelope layer (approximated, per metamodel-fidelity.md); the Type's own projected schema validates the interior.
  sourceRefs?: ref → `source-reference` (inline)[] // References to source material this instance was derived from or attaches to (RFC-017/RFC-023).
  tags?: string[] // Free-form classification tags.
  createdAt?: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Actor

Who performed an act: a `kind` (`human` or `ai`), a stable opaque `id`, an optional display `name`, and optionally `onBehalfOf`, the actor it acted for, one level only. Record, Note and Relation carry it as `createdBy`; Record and Note also as `updatedBy`, the writer of the latest change (RFC-046, RFC-063). The implementation stamps it from the session actor its host supplies, never from a request. It is testimony, never authority: it affects no validity.

**Notes**: SRS never reads meaning into `id`; an identity layer, such as the SRS Identity Layer (`identity/`), says what an id stands for (RFC-063 [R1], [R2]). A host should issue ids it never reuses (RFC-063 [R5]).


##### Conformance Rules (RFC-063): Actor ids and the identity layer

What SRS core guarantees an identity layer (RFC-063). `Actor.id` is opaque to SRS; an identity layer, such as the SRS Identity Layer (`identity/`), says what an id stands for.

**[R1]** *(Core)* An SRS implementation MUST NOT interpret `Actor.id` beyond RFC-046's shape, RFC-046 [R7]'s exact-string comparison and [R7]'s self-delegation test: no SRS rule resolves it, checks it against a list, or reads meaning from its form.

**[R2]** *(Core)* No SRS validation or conformance outcome, and no refusal of an SRS read or write, MAY depend on an identity layer or on any outcome it defines. *(A design constraint, checked by inspection, as RFC-046 [R8].)*

**[R3]** *(Core)* A repository used as a domain by an identity layer is an ordinary SRS repository: an SRS implementation MUST treat it by the same rules as any other.

**[R4]** *(Core)* A change to SRS that would alter the canonical form of an unchanged instance, an instance id on copy, or a `createdBy` or `updatedBy` that the operations of RFC-046 [R6] preserve, SHOULD state that it changes what an identity layer's signatures cover. A copy that gives a repository a new `repositoryId` already changes, under RFC-062 [R8], the canonical bytes of relations that stored the old id.

**[R5]** *(Core)* A host SHOULD NOT issue, as an Actor `id`, an id it has issued for a different actor. Where the host derives ids from account names that its own provider can reassign, it SHOULD derive them from the account's permanent identifier instead. *(Advice to hosts; no conformance outcome; checked by inspection.)*


##### Conformance Rules (RFC-063): who last changed an instance

Record and Note carry an optional `updatedBy` Actor beside `updatedAt` (RFC-063 Change G, from its `dataModelRevision`). Relation carries none: its claim cannot change, and edits to its annotations stay unattributed.

Which writes count, by RFC-046 Change C's operations table:

| RFC-046 row | Effect on `updatedBy` |
|---|---|
| Create a record, note or relation; any operation's new relation | Leave it **absent** on the new instance. |
| Create a successor; graduate a note | Absent on everything the operation creates; the predecessor and the note keep theirs. A change an implementation makes to the predecessor is an update. |
| Update a record or note (whole-object or partial), including field values, tags, `meta`, `fieldMeta`, lifecycle transitions and type-version migration | **Stamp** the session actor, or **remove** it if the session has no actor. |
| Repository and data-model migrations and repairs; copy, pack, unpack, `.srsj` load and export, bringing instances in from another copy | **Preserve**, even where the operation rewrites `updatedAt`. |
| Delete; container, composition, package, definition and protocol-run operations | **N/a.** |

**[R6]** *(Core; RFC-063's `dataModelRevision`)* An operation in the *Update* row of the table above MUST set the changed Record's or Note's `updatedBy` to the session actor, or remove it if the session has no actor, and MUST set its `updatedAt` in the same write. An operation that creates a Record or Note MUST leave its `updatedBy` absent, and a creation request that contains `updatedBy` MUST be rejected with `actor-supplied`, nothing written. An implementation MUST ignore any `updatedBy` in an update request. The operations of RFC-046 [R6] and the migrations and repairs of the table above MUST preserve `updatedBy` exactly, including its absence, even where they rewrite `updatedAt`. Absence of `updatedBy` MUST NOT make an instance invalid, and an implementation MUST NOT infer one, including from `createdBy`. A request to one of the operations of RFC-046 [R6] MUST NOT supply or override a carried instance's `updatedBy`; one that does MUST be rejected as RFC-046 [R4] requires. Relation MUST NOT carry `updatedBy`: one in a Relation update request MUST be ignored and never written.


##### Conformance Rules (RFC-063): the Actor shape and onBehalfOf

An Actor may carry `onBehalfOf`, the actor it acted for, supplied by the host with the session actor and never by a request (RFC-063 Change F, from its `dataModelRevision`). It is testimony of whom the act was for, never of entitlement.

**[R7]** *(Core; RFC-063's `dataModelRevision`)* RFC-046 [R1] is amended to read: "An `Actor` MUST have a `kind` of `human` or `ai` and a non-empty string `id`, MAY have a string `name`, MAY have an `onBehalfOf`, and MUST NOT have any other property. An `onBehalfOf` MUST be an `Actor` that has no `onBehalfOf` of its own, and MUST NOT have the same `id` as the Actor that holds it. The `$defs/Actor` entries in `record.json`, `note.json` and `relation.json` MUST be byte-identical." A validator MUST report a stored Actor that breaks the self-delegation rule as an error, `actor-self-delegation`. RFC-046 [R7] is amended to read: "An application that compares Actors MUST compare by `id` alone, using exact string equality, and MUST NOT treat `name` as identity. This rule constrains applications; no rule of the standard compares Actors ([R8]), except RFC-063 [R7]'s test that an `onBehalfOf` does not repeat its holder's `id`."

**[R8]** *(Core; RFC-063's `dataModelRevision`)* RFC-046 [R8] is amended to read: "No validation or conformance outcome defined by this standard MAY depend on the presence or value of `createdBy`, other than the rules of this RFC that govern `createdBy` itself: [R1], [R3]–[R6], [R10] and [R13], and the rules of RFC-063 that govern the Actor shape: [R7] and [R10]." *(A design constraint, checked by inspection of the rules, not by a fixture.)*

**[R9]** *(Core; RFC-063's `dataModelRevision`)* No validation or conformance outcome defined by this standard MAY depend on the presence or value of `updatedBy` or of any `onBehalfOf`, other than [R6], [R7], [R10] and [R11]. *(A design constraint, checked by inspection.)*


##### Conformance Rules (RFC-063): the revision step

**[R10]** *(Core; RFC-063's `dataModelRevision`)* A corpus containing any `updatedBy` or any `onBehalfOf` MUST declare RFC-063's `dataModelRevision` (the next free number when it lands) or later. An implementation that does not support that revision MUST refuse such a corpus and MUST NOT read it. A copy, archive unpack, `.srsj` load or bringing instances in from another copy that would place an instance carrying either into an existing corpus below that revision MUST be refused with `revision-too-old`, nothing written. A migration to that revision MUST refuse a corpus that already carries either, and MUST NOT re-stamp it.

**[R11]** *(Core; RFC-063's `dataModelRevision`)* If the session has an actor and the corpus declares a `dataModelRevision` below RFC-063's: every operation in the *Update* row of the table in *Conformance Rules (RFC-063): who last changed an instance* MUST be refused with `revision-too-old`, nothing written; and, if the session actor carries `onBehalfOf`, every operation that would originate a new Record, Note or Relation MUST be refused with `revision-too-old`, nothing written. A session actor that does not satisfy RFC-046 [R1] as amended MUST NOT be treated as "no actor" for updates either: every update in that session MUST be refused with `actor-invalid`, nothing written. When more than one diagnostic applies to one operation, exactly one is reported: for a creation, in RFC-046 [R12]'s order (`actor-invalid`, `actor-supplied`, `revision-too-old`); for an update, `actor-invalid`, then `actor-changed`, then `revision-too-old`.


##### Relation

A first-class typed link between instances. Relations allow implementations to construct semantic graphs for navigation, analysis, projection, and reasoning.

See *Generated reference: `Relation`* for `Relation`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.

Relations span tiers. A Note may be the target of `derived-from` Relations from the Records it graduated into.

**Canonical relation types** (use these exact strings for cross-system interoperability):

`contains`, `depends-on`, `supersedes`, `refines`, `derived-from`, `evidences`, `precedes`

Custom types not covered by these should use `namespace/name` format (e.g. `com.acme.hr/transferred-to`) to prevent collision. `ext:recommended-relations` is a compatibility label only and defines nothing (RFC-005); relation types are installed definitions.

**Relations do not change lifecycle state.** A `supersedes` Relation does not mutate the prior Record's `lifecycleState`. Lifecycle state changes are explicit acts by an implementation's transition mechanism.

`precedes` is a claim about the records that a different order would be wrong; it is never read for navigation or document presentation ([R12], [R13]). Navigation follows the root container's entries, and a document's order is declared on its Container. Rule [N+12] remains the order of a rule section only.

**An endpoint may be in another repository** (RFC-062, `dataModelRevision` 13). A Relation may carry `sourceRepositoryId` or `targetRepositoryId`, naming the repository that holds that endpoint's instance; absent, or equal to the holder's own id, means the endpoint is local. At most one end may be foreign (`relation-not-local`). A foreign end is valid whether or not it resolves; no traversal steps through it; only `target-not-found` refuses a write; every installed relation type may cross. See *Conformance Rules (RFC-062)*.

**Intro**: **Directionality convention:**
`sourceInstanceId` is the asserting instance; `targetInstanceId` is the related instance. The Relation reads: "source [relationType] target."

**Outro**: This convention must be consistent across implementations. See Invariant 16.

| Relation | source | target |
| --- | --- | --- |
| `supersedes` | the newer Record | the older Record |
| `contains` | the stage | the task inside it |
| `depends-on` | the dependent task | the task it needs |
| `refines` | the detailed version | the rough version |
| `derived-from` | the successor | the source Note or Record |
| `evidences` | the source material | the claim it supports |
| `precedes` | the earlier item | the later item |


**Intro**: **Canonical relation types** (use exact strings):

**Outro**: Implementations must store only the canonical (forward) form and derive the inverse when needed.

| Canonical | Converse | Category |
| --- | --- | --- |
| `contains` | `part-of` | Composition |
| `depends-on` | `required-by` | Dependency |
| `supersedes` | `superseded-by` | Governance |
| `refines` | `refined-by` | Refinement |
| `derived-from` | `source-of` | Derivation |
| `evidences` | `evidenced-by` | Evidence |
| `precedes` | `follows` | Sequence |



##### Conformance Rules (RFC-062): cross-repository endpoints

A Relation may name an endpoint in another repository (RFC-062, `dataModelRevision` 13). Every installed relation type may cross, `contains` and `precedes` included, and no actor is required (owner rulings, 2026-12-20).

**[R1]** *(Core; revision 13)* A Relation MAY carry `sourceRepositoryId` and `targetRepositoryId`, each a UUID naming the `manifest.repositoryId` of the repository holding that endpoint's instance, compared without regard to case. An absent property, or one equal to the holder's id, makes that endpoint **local**; otherwise it is **foreign**. The holder is the repository whose `relations/` tree contains the relation. Each endpoint is the `document`-space Address `{repositoryId, recordId}`, with `recordId` its instance id. A foreign endpoint whose repository id or instance id is not a UUID is invalid: an error, `relation-foreign-id-malformed`.

**[R2]** *(Core; revision 13)* At most one endpoint of a Relation MAY be foreign. A relation with two foreign endpoints is invalid: an error, `relation-not-local`.

**[R3]** *(Core; revision 13)* An operation that creates a relation MUST write a repository id that equals the holder's id as absent, and SHOULD write repository ids in lower-case canonical form.

**[R4]** *(Core; revision 13)* RFC-038's dangling-endpoint rule applies to local endpoints only. A foreign endpoint MUST NOT be checked against the holder's instance set, and failure to resolve it MUST NOT make the relation invalid. A validator MAY resolve a foreign endpoint within its boundary; if it does, it MUST report `target-not-found`, `id-mismatch`, `revision-unsupported` and `locator-unusable` as a warning, `foreign-endpoint-unresolved`, carrying the RFC-049 outcome; MUST NOT report `not-in-boundary` or `repository-absent` above info; and MUST NOT report any of them as an error.

**[R5]** *(Core; revision 13)* A relation type's `irreflexive` constraint MUST be tested by Address equality (RFC-049 [R12]); a foreign endpoint is never equal to a local one. (RFC-005 E3 is amended to this.) `requireSameType` is tested on two local ends as today; on a foreign end it MUST be tested only when the validator resolves it, by comparing the two instances' `typeId`s (a Note at either end, or at both, fails); two local ends are tested as today, and a difference MUST be reported as the warning `foreign-endpoint-type-mismatch`, never as an error; a validator that does not resolve the end MUST NOT report the constraint as violated, and MAY report `constraint-unchecked` at info. A relation type's `status` applies as for any relation, resolved in the holder's installed relation types.


##### Conformance Rules (RFC-062): writing a cross-repository relation

**[R6]** *(Core; revision 13)* A relation-creating request's target is the holder; RFC-049 [R16] and [R17] apply to the holder and never to an endpoint's repository. The operation MUST refuse, writing nothing, a relation with two foreign ends (`relation-not-local`) or with a foreign end one of whose ids is not a UUID (`relation-foreign-id-malformed`). When the foreign end's repository is in its boundary, it MUST resolve the end before writing; it MUST refuse, writing nothing, on `target-not-found`; on `id-mismatch`, `revision-unsupported`, `locator-unusable` or `repository-absent` it MUST write and MUST return the outcome to the caller as a warning; on a resolved end whose Type fails `requireSameType` it MUST write and MUST return `foreign-endpoint-type-mismatch` as a warning. When the repository is outside its boundary, it MUST write and MUST return `not-in-boundary` as a warning. It writes only the holder. It checks in this order and returns the first refusal: `relation-not-local`; `relation-foreign-id-malformed`; the holder's own checks as for any relation (the local endpoint, RFC-038 [R13]; the relation type and its `status`); then the foreign end's resolution.

Outcomes of resolving the foreign end, for a validator ([R4]) and a creating operation ([R6]):

| Outcome | Validator | Creating operation |
|---|---|---|
| resolves | nothing | writes |
| `target-not-found` | warning `foreign-endpoint-unresolved` | **refuses**, writes nothing |
| `id-mismatch`, `revision-unsupported`, `locator-unusable` | warning `foreign-endpoint-unresolved` | writes; returns the outcome as a warning |
| `repository-absent` (RFC-049 [R18]), `not-in-boundary` | info at most | writes; returns the outcome as a warning |
| resolves, fails `requireSameType` | warning `foreign-endpoint-type-mismatch` | writes; returns the warning |

Only `target-not-found` refuses a write: it is the one outcome that says the link names nothing in a repository the operator holds.


##### Conformance Rules (RFC-062): traversal, reads, copies and slices

**[R7]** *(Core; revision 13)* No traversal the specification defines (the `contains` tree, `precedes` chains, `depends-on` closure, the walk of RFC-058, Discovery, container membership) takes a step through a foreign endpoint.

**[R8]** *(Core; revision 13)* Copying, archiving, exporting, importing, merging and migrating a repository MUST carry `sourceRepositoryId` and `targetRepositoryId` unchanged, except that an operation that gives the copy a new `repositoryId` MUST rewrite every repository id equal to the origin's id as absent. A copy, unpack or bundle load that would place a relation carrying either property into an existing corpus below `dataModelRevision` 13 MUST be refused with `revision-too-old`, writing nothing. A validator SHOULD report a stored repository id equal to the holder's at info (`relation-self-repository-id`).

**[R9]** *(Core; revision 13)* Every test of whether a relation is incident to an instance (the scoped delete cascade of RFC-038 [R22], the dangling-endpoint check, traversal, reads that list an instance's relations, slice closure) MUST compare the relation's endpoint Addresses with the instance's Address in the holder, never the bare `instanceId`. A foreign endpoint is never incident to a local instance.

**[R10]** *(Core; revision 13)* A read that lists an instance's relations MUST include its cross-repository relations and MUST give each foreign endpoint's repository id and instance id.

**[R11]** *(Core; revision 13)* *(amends RFC-026 [R6], [R7] and I-153)* A slice producer decides a relation with a foreign endpoint by its local endpoint alone: it MUST carry the relation whole, its repository ids written as [R8] requires for a re-identifying copy, when the local endpoint is in the slice's instance set, and MUST omit it otherwise; it MUST NOT record such a relation in `slice.externalRelationRefs`. Relations with two local endpoints are decided as RFC-026 [R6] and [R7] say.


##### Generated reference: `Relation`

**Referenced Type Id**: 4c000018-0000-4000-a000-000000000018

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `relation` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `relationId` | string | yes | format: uuid | core | Stable UUID for this standalone Relation (RFC-038). |
| `relationType` | string | yes | — | core | The Relation type name: a canonical vocabulary entry (contains, depends-on, supersedes, refines, derived-from, evidences, precedes) or a custom namespace/name form. Shared by Relation.relationType and RelationSpec.relationType (srs#526: same meaning, different Types — reuse over duplication). |
| `sourceInstanceId` | string | yes | format: uuid | core | The asserting instance. Reads: source [relationType] target. |
| `targetInstanceId` | string | yes | format: uuid | core | The related instance. |
| `createdAt` | date-time | no | — | core | ISO-8601 creation timestamp. |
| `notes` | string | no | — | core | Free-form annotation on a Relation. |
| `sourceRefs` | ref → `source-reference` (inline)[] | no | — | core | References to source material this instance was derived from or attaches to (RFC-017/RFC-023). |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/relation.json>

**Compact pseudo-IDL**

```typescript
relation {
  relationId: string // Stable UUID for this standalone Relation (RFC-038).
  relationType: string // The Relation type name: a canonical vocabulary entry (contains, depends-on, supersedes, refines, derived-from, evidences, precedes) or a custom namespace/name form. Shared by Relation.relationType and RelationSpec.relationType (srs#526: same meaning, different Types — reuse over duplication).
  sourceInstanceId: string // The asserting instance. Reads: source [relationType] target.
  targetInstanceId: string // The related instance.
  createdAt?: date-time // ISO-8601 creation timestamp.
  notes?: string // Free-form annotation on a Relation.
  sourceRefs?: ref → `source-reference` (inline)[] // References to source material this instance was derived from or attaches to (RFC-017/RFC-023).
}
```


##### Generated reference: `Container`

**Referenced Type Id**: 4c000019-0000-4000-a000-000000000019

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `container` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `containerId` | string | yes | format: uuid | core | Stable UUID for this Container. Must not appear in Relation.sourceInstanceId or targetInstanceId. |
| `title` | string | yes | — | core | Human-readable title. |
| `namespace` | string | no | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | no | — | core | Machine-readable name within the namespace; snake_case. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `memberInstanceIds` | ref → `container-entry` (inline)[] | no | — | core | RFC-043 [R1]: the ordered outline of entries. Entry ids are direct(C), list order is the sequence, depth is nesting. |
| `identityInstanceId` | string | no | format: uuid | core | RFC-013/RFC-029 — the instance id of this Container's identity/purpose record. |
| `anchorInstanceId` | string | no | format: uuid | core | RFC-009 (amended srs#446) — the instance id whose Type is this Container's typing anchor. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | no | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/container.json>

**Compact pseudo-IDL**

```typescript
container {
  containerId: string // Stable UUID for this Container. Must not appear in Relation.sourceInstanceId or targetInstanceId.
  title: string // Human-readable title.
  namespace?: string // Reverse-DNS logical grouping.
  name?: string // Machine-readable name within the namespace; snake_case.
  description?: string // Human-readable description of this entity.
  memberInstanceIds?: ref → `container-entry` (inline)[] // RFC-043 [R1]: the ordered outline of entries. Entry ids are direct(C), list order is the sequence, depth is nesting.
  identityInstanceId?: string // RFC-013/RFC-029 — the instance id of this Container's identity/purpose record.
  anchorInstanceId?: string // RFC-009 (amended srs#446) — the instance id whose Type is this Container's typing anchor.
  tags?: string[] // Free-form classification tags.
  createdAt?: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `Vocabulary`

**Referenced Type Id**: 4c00001e-0000-4000-a000-00000000001e

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `vocabulary` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `mode` | string | yes | enum: "open" \| "closed" | core | open: values not in any Term are valid. closed: values MUST resolve to a Term. |
| `terms` | ref → `term` (inline)[] | yes | — | core | The Vocabulary's Term entries. |
| `extendsVocabularyId` | string | no | format: uuid | core | When this Vocabulary adds terms to an upstream Vocabulary. |
| `extendsVocabularyVersion` | integer | no | minimum: 1 | core | Must match the upstream Vocabulary's version exactly. |
| `promotionWindow` | ref → `promotion-window` (inline) | no | — | core | RFC-006 V10 — grace window for a Vocabulary's open-to-closed promotion. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/vocabulary.json>

**Compact pseudo-IDL**

```typescript
vocabulary {
  id: string // Globally unique, stable UUID identity of this entity.
  version: integer // Positive integer version within the UUID lineage.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  mode: string // open: values not in any Term are valid. closed: values MUST resolve to a Term.
  terms: ref → `term` (inline)[] // The Vocabulary's Term entries.
  extendsVocabularyId?: string // When this Vocabulary adds terms to an upstream Vocabulary.
  extendsVocabularyVersion?: integer // Must match the upstream Vocabulary's version exactly.
  promotionWindow?: ref → `promotion-window` (inline) // RFC-006 V10 — grace window for a Vocabulary's open-to-closed promotion.
  description?: string // Human-readable description of this entity.
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
}
```


##### Generated reference: `Term`

**Referenced Type Id**: 4c00001c-0000-4000-a000-00000000001c

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `term` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `key` | string | yes | — | core | Machine-readable state key. Unified substrate field (was name pre-RFC-006). |
| `label` | string | no | — | core | Human-readable display label for this lifecycle state. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `aliases` | string[] | no | — | core | Alternate keys this lifecycle state is also known by. |
| `roles` | string[] | no | — | core | Semantic roles of a Term. Well-known values: foundation, navigation. |
| `status` | string | no | enum: "active" \| "deprecated" \| "tombstone" \| "retired" | core | The VocabularyEntry status of this lifecycle state itself (distinct from the record-level status a Type's Records carry). |
| `meta` | map<string, open> | no | — | core | Open extension bag for state- or transition-specific metadata not otherwise modelled (rfc-decision-6fc7e142: the one escape-bag name, was `properties`). |
| `createdAt` | date-time | no | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/term.json>

**Compact pseudo-IDL**

```typescript
term {
  id: string // Globally unique, stable UUID identity of this entity.
  version: integer // Positive integer version within the UUID lineage.
  namespace: string // Reverse-DNS logical grouping.
  key: string // Machine-readable state key. Unified substrate field (was name pre-RFC-006).
  label?: string // Human-readable display label for this lifecycle state.
  description?: string // Human-readable description of this entity.
  aliases?: string[] // Alternate keys this lifecycle state is also known by.
  roles?: string[] // Semantic roles of a Term. Well-known values: foundation, navigation.
  status?: string // The VocabularyEntry status of this lifecycle state itself (distinct from the record-level status a Type's Records carry).
  meta?: map<string, open> // Open extension bag for state- or transition-specific metadata not otherwise modelled (rfc-decision-6fc7e142: the one escape-bag name, was `properties`).
  createdAt?: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `Lifecycle`

**Referenced Type Id**: 4c00001f-0000-4000-a000-00000000001f

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `lifecycle` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `states` | ref → `lifecycle-state` (inline)[] | yes | minItems: 1 | core | The lifecycle's states; at least one, exactly one marked isInitial (Invariant 4). |
| `transitions` | ref → `lifecycle-transition` (inline)[] | yes | — | core | The lifecycle's named state-to-state edges. |
| `initialState` | string | yes | — | core | Must reference a state key with isInitial: true (Invariant 4). |
| `extendsLifecycleId` | string | no | format: uuid | core | When this installable Lifecycle extends an upstream Lifecycle. |
| `extendsLifecycleVersion` | integer | no | minimum: 1 | core | Must match the upstream Lifecycle's version exactly. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/lifecycle.json>

**Compact pseudo-IDL**

```typescript
lifecycle {
  id: string // Globally unique, stable UUID identity of this entity.
  version: integer // Positive integer version within the UUID lineage.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  states: ref → `lifecycle-state` (inline)[] // The lifecycle's states; at least one, exactly one marked isInitial (Invariant 4).
  transitions: ref → `lifecycle-transition` (inline)[] // The lifecycle's named state-to-state edges.
  initialState: string // Must reference a state key with isInitial: true (Invariant 4).
  extendsLifecycleId?: string // When this installable Lifecycle extends an upstream Lifecycle.
  extendsLifecycleVersion?: integer // Must match the upstream Lifecycle's version exactly.
  description?: string // Human-readable description of this entity.
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
}
```


##### Generated reference: `RelationTypeDefinition`

**Referenced Type Id**: 4c000023-0000-4000-a000-000000000023

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `relation-type-definition` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `key` | string | yes | — | core | Machine-readable state key. Unified substrate field (was name pre-RFC-006). |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `label` | string | yes | — | core | Human-readable display label for this lifecycle state. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `category` | string | yes | enum: "composition" \| "refinement" \| "dependency" \| "sequence" \| "derivation" \| "evidence" \| "governance" \| "association" \| "lifecycle" \| "provenance" \| "other" | core | Structural category of a relation type. |
| `canonicalDirection` | string | no | — | core | Human-readable description of which end is source and which is target, or what members represent. |
| `inverseType` | string | no | — | core | Key of the derived inverse (e.g. supersedes -> superseded-by); need not resolve — display-only (Invariant 16). |
| `irreflexive` | boolean | no | — | core | When true, a relation from an instance to itself is invalid. |
| `requireSameType` | boolean | no | — | core | When true, source and target must resolve to the same bound Type (srs-rust#910, re-keyed onto the Type system). |
| `status` | string | no | enum: "active" \| "deprecated" \| "tombstone" \| "retired" | core | The VocabularyEntry status of this lifecycle state itself (distinct from the record-level status a Type's Records carry). |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |
| `meta` | map<string, open> | no | — | core | Open extension bag for state- or transition-specific metadata not otherwise modelled (rfc-decision-6fc7e142: the one escape-bag name, was `properties`). |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/relation-type.json>

**Compact pseudo-IDL**

```typescript
relation-type-definition {
  id: string // Globally unique, stable UUID identity of this entity.
  version: integer // Positive integer version within the UUID lineage.
  key: string // Machine-readable state key. Unified substrate field (was name pre-RFC-006).
  namespace: string // Reverse-DNS logical grouping.
  label: string // Human-readable display label for this lifecycle state.
  description: string // Human-readable description of this entity.
  category: string // Structural category of a relation type.
  canonicalDirection?: string // Human-readable description of which end is source and which is target, or what members represent.
  inverseType?: string // Key of the derived inverse (e.g. supersedes -> superseded-by); need not resolve — display-only (Invariant 16).
  irreflexive?: boolean // When true, a relation from an instance to itself is invalid.
  requireSameType?: boolean // When true, source and target must resolve to the same bound Type (srs-rust#910, re-keyed onto the Type system).
  status?: string // The VocabularyEntry status of this lifecycle state itself (distinct from the record-level status a Type's Records carry).
  createdAt: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
  meta?: map<string, open> // Open extension bag for state- or transition-specific metadata not otherwise modelled (rfc-decision-6fc7e142: the one escape-bag name, was `properties`).
}
```


##### Historical: the pre-RFC-032 `valueType` model

**Content**: **Status: Removed** (RFC-032) — the pre-RFC-032 `valueType` enum, with its satellite properties `allowedValues`, `contentFormat`, `validationRules`, and a standalone `repeatable` cardinality, was replaced by the decomposed `fieldType` model (`datatype` × `cardinality` × value-domain × `format` × `constraints`). A Field definition carrying `valueType` does not conform to this specification.




## Instances

The instance layer: Notes and Records, formalised below as two tiers of semantic maturity, and how a Record instantiates a Type through typed field values.

#### Semantic maturity tier

How far a captured instance has been formalised, expressed as a tier and not as a yes-or-no. Tier 0 is a Note: named text sections, no type binding, no field semantics. Tier 2 is a Record: fields bound to a Type, fully semantic. The point of the tier model is that half-formed material is first-class — meaning may be captured before its shape is known and formalised later, instead of being lost because no template fitted it yet. An implementation may support only Tier 2.

**Notes**: The gap at Tier 1 is deliberate. TypedRecord was removed as an unexercised construct and the surviving tiers were not renumbered, so existing references stay valid.

##### Why Record tiers exist (Note → Record)

**Content**: Not all content arrives with full semantic formalisation. A meeting note, a brainstorm document, a rough plan — these are valid starting points that should be preserved and referenceable, even before anyone has decided what Types to extract from them.

The two tiers let a system capture content at whatever maturity level it has, and formalise later without losing provenance. Graduation links a Note to its successor Record via a derived-from Relation. It mirrors how understanding actually develops — rough first, then formally defined.

The tier model also makes SRS progressively adoptable. A team can start at Tier 0 and arrive at Tier 2 as their understanding of the semantic structure matures, without ever having to restart from scratch.

A middle Tier 1 (Typed Record — named fields, no Type binding) was tried and removed: the 2026-08-21 usage attestation found zero instances of it in any corpus, ever (rfc-decision-53635966). Tier numbering (0, 2) keeps the gap deliberately, for reference stability.


##### Graduation

Replacing a lower-tier instance with a higher-tier equivalent once its structure has stabilised, without destroying what came before. The original Note is preserved as the semantic root of whatever it produced, and each resulting Record links back to it. Graduation is not one-to-one: a single meeting Note may become one decision Record, three task Records and two risk Records, each with its own instance id and its own link back.

**Notes**: Which link, and whether the instance id survives, follows what actually happened: pure formalisation may keep the id and needs no link; interpretation during formalisation is a new id with `refines`; a split is new ids with `derived-from` from each new Record.

**Intro**: **Identity continuity** across graduation follows what actually happened to the content, not a fixed rule:

**Outro**: Implementations may automate graduation suggestions by matching section or field names against `Field.name` values in available Type definitions.

| Scenario | `instanceId` | Relation |
| --- | --- | --- |
| Pure formalisation (section names map directly to field names, content unchanged) | Keep | None required |
| Content interpreted or restructured during formalisation | New | `refines` from new to old |
| One Note splits into multiple Records | New IDs for all | `derived-from` from each new Record to the original |


###### Graduation mapping record

**Content**: 
A structured artefact recording how a Note was mapped to its Record successor — which section or field names were matched, merged, split, or interpreted. Useful for AI-assisted graduation review and audit. Deferred pending implementation experience.



##### Record tiers

SRS supports two semantic maturity tiers, keeping the historical numbering gap at Tier 1 (see Semantic maturity tier). Implementations are not required to support both; they may begin at Tier 2.

| Tier | Type | Structure | Semantics |
|---|---|---|---|
| **0** | `Note` | Named sections + free text | None |
| **2** | `Record` | Fields bound to a `Type` definition | Full |

Graduation path: Note → Record, linked by a `derived-from` Relation from the Record back to the Note (`note graduate`).



#### Instance

A piece of captured content, as opposed to a definition that describes a shape. An instance carries its own stable `instanceId` in an id space distinct from the `id` + namespace/name/version lineage that identifies a definition, and it is the thing Relations connect and Containers scope. Confusing the two id spaces is the most common structural error: a Container's id is not an instance id and must never appear on either end of a Relation.

**Notes**: The self-declared `instanceId` inside the file is the identity. It is not derived from the filename or the path, and there is no manifest index to cross-check it against.

##### Relation and Container id constraints

A Relation connects two instance UUIDs, never a definition UUID. A Container scopes a set of instances, never definitions. A Container's own id is a third kind of id: it MUST NOT appear as a Relation's source or target.


##### Note

A Tier 0 instance: a titled set of named free-text sections with no Type binding and therefore no field-level semantics. It exists so that material can be captured at the moment it appears, before anyone knows what shape it should take. A Note has a stable instance id, may carry tags and source references, and may be the target of Relations from the Records it later gave rise to.

**Notes**: Section names must be unique within a Note (Invariant 18). Tags on a Note are keys that may, but need not, resolve to a Term in an open vocabulary.

###### NoteSection.name values must be unique within a Note.

**Number**: 18

`NoteSection.name` values must be unique within a `Note`.


###### `NoteSection`

A named text section within a Note.

See *Generated reference: `NoteSection`* for `NoteSection`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.


###### `Note`

A lightweight instance with no Type binding.

See *Generated reference: `Note`* for `Note`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.

`tags` are free-form labels that allow Notes to be grouped and discovered by topic. A tag is a key that *may* resolve to a `Term` in an open `Vocabulary`, giving it a label, aliases, roles, and lineage — without changing the fact that the instance stores only the string (V2). Undefined tags in an open vocabulary are valid and unenriched. Use tags for navigation and filtering; use Relations for semantic claims.



##### Record

A Tier 2 instance: a stable instance id bound to an exact Type version, carrying values for that Type's fields. The binding is by `typeId` and `typeVersion`, and it is authoritative — the denormalised `typeNamespace` and `typeName` are convenience hints, and a Record whose hints disagree with the resolved Type is invalid until corrected. Conformance is measured against the version the Record was instantiated under; publishing a new Type version does not migrate existing Records.

**Notes**: A Record may also carry lifecycle state, tags, source references and timestamps. Those are envelope members, governed by the Record schema and not by the Type's projected field schema.

###### Record.typeId and Record.typeVersion are the authoritative Type…

**Number**: 28

`Record.typeId` and `Record.typeVersion` are the authoritative Type binding. `typeNamespace` and `typeName` are denormalised convenience fields. If they conflict with the resolved `Type`, the `typeId`/`typeVersion` identity takes precedence and the Record is considered invalid until corrected.


###### Field values

A Record's payload is one object keyed by `Field.name` verbatim, with no case or separator transformation at any nesting depth. Each entry is recursively shaped by what the corresponding Field declares: a scalar, an array under list cardinality, or a nested object for an inline composite. There is no wrapper construct around an entry and no entry-object form. Absence of a key is the only representation of an unset field: an explicit null is rejected and the writer must omit the key instead.

**Notes**: Structural presence and rendering presence are deliberately different questions: a key present with an empty string is structurally present but renders as absent.

###### Instance generation is determined structurally

**Number**: I-135

A reader MUST determine instance generation structurally. For a Tier-2 `Record`: an array `fieldValues` is revision <= 1, an object `fieldValues` is revision >= 2. On encountering a generation it does not support, a reader MUST emit a diagnostic naming the file and the expected `dataModelRevision` and MUST NOT coerce, partially read, or silently skip the document. (RFC-039 [R9])


###### fieldMeta keys are a subset of fieldValues keys

**Number**: I-133

`fieldMeta`, when present, MUST be an object whose keys are a subset of the sibling `fieldValues` keys, and whose values are objects of `{source?, editedAt?, sourceRefs?}`. A `fieldMeta` key with no corresponding `fieldValues` key MUST be rejected. `fieldMeta` MUST NOT appear inside an inline-composite value. (RFC-039 [R6])


###### Instance keys serialise in FieldAssignment.order

**Number**: I-141

Instance `fieldValues` keys MUST be serialised in `FieldAssignment.order`, and nested composite objects likewise, so that a re-run of a transform is byte-idempotent and diffs are stable. This is the instance-side counterpart of the schema-key ordering in `projection-rules.md`; it supersedes the write-order signal of rfc-012:139. (RFC-039 [R18])


###### Key absence is the sole representation of an unset field

**Number**: I-132

A `FieldAssignment` with `required: true` means its key MUST be present in `fieldValues`. Key absence is the sole representation of an unset field: a value of `null` MUST be rejected — writers MUST omit the key instead. Structural presence and rendering presence (RFC-001 Step 2, where an empty string resolves as absent) remain distinct and MUST NOT be conflated. (RFC-039 [R5]/[R5a])


###### The projected schema describes the fieldValues object

**Number**: I-140

A Type's projected JSON Schema describes the `fieldValues` object, not the whole Record document. `instanceId`, `typeId`, `tags`, `meta`, `sourceRefs`, and `fieldMeta` are envelope members governed by `record.json`, and are outside the projected schema's `additionalProperties: false`. (RFC-039 [R17])


###### Instance keys are Field.name verbatim

**Number**: I-130

A `fieldValues` key MUST be `Field.name` verbatim, with no case or separator transformation, at every nesting depth. The name projection MUST NOT be applied to instance keys under any circumstances, including for meta-model entities stored as Records. (RFC-039 [R2b])


###### Removed carrier constructs are rejected at dataModelRevision >= 2

**Number**: I-134

`FieldValue`, FieldValueEntry, FieldGroupValue, FieldGroupEntry, `Type.fieldGroups`, and `FieldAssignment.{repeatable, minItems, maxItems}` are removed. An implementation MUST reject a document containing any of them at `dataModelRevision >= 2`. Definition files carry no document-local revision discriminator, so revision MUST be resolved from the enclosing repository or package manifest before this rule is applied to a definition. A manifest at `dataModelRevision >= 2` MUST NOT declare `ext:field-groups` or `ext:repeatable-fields`; a reader encountering such a declaration MUST report an error. (RFC-039 [R7]/[R15])


###### Record fieldValues is a name-keyed object

**Number**: I-129

A Tier-2 `Record`'s `fieldValues` MUST be a JSON object. Each key MUST equal the `Field.name` of a Field in the effective field set of the Record's `typeId`@`typeVersion`. Unknown keys MUST be rejected; the projected schema asserts `additionalProperties: false`. (RFC-039 [R1])


###### The `FieldValue` union

`FieldValue`, in pseudo-IDL:

```typescript
type FieldValue = string | number | boolean
                | FieldValue[]                       // cardinality: list
                | { [key: string]: string | unknown } // datatype: map
                | { [fieldName: string]: FieldValue } // inline composite: a fieldValues object for the rangeType
```


###### Field values (RFC-039)

`FieldValue` — the value stored at one `fieldValues` key — is the recursive union:

Example: the `FieldValue` union.

There is no wrapper construct: the pre-RFC-039 `FieldValue`/FieldValueEntry pair
objects, `groupValues`, and FieldGroup carriers are removed (I-134).



###### `Record`

An instantiated Type with field values.

See *Generated reference: `Record`* for `Record`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.

`typeNamespace` and `typeName` are denormalised convenience fields. If they conflict with the resolved Type, the `typeId`/`typeVersion` identity takes precedence and the Record is considered invalid until corrected.

**On instance revision:**
- **In-place edits** (`updatedAt` advances, `fieldValues` mutate): for minor corrections that do not alter semantic meaning.
- **Semantic updates**: produce a new Record linked to the prior by a `supersedes` or `refines` Relation. The prior Record remains valid.
- **Immutable records + Relation graph**: all Records append-only; a new Record for every change. A valid implementation strategy that naturally preserves history.

**Semantic meaning must not be silently rewritten.** When a change would alter what a Record means — not merely correct a transcription or formatting error — implementations must produce a successor Record linked to the prior by `supersedes` or `refines`. The prior Record remains valid. What constitutes a semantic change is determined by the Type's intended use; when in doubt, prefer a successor.





## Structure

How instances connect and order themselves: the Relation model, the contains tree, and the precedes chain that gives a repository its semantic sequence.

#### Relation

A first-class, typed, independently identified assertion between two instances. It is always binary, a source and a target and never a set, and it always reads in one direction: source, relation type, target. Only the forward form is stored; the inverse is derived for display and never written. A Relation is a semantic claim carrying its own provenance, not a container, not ownership, and not a lifecycle act: asserting one never changes a state.

**Notes**: Relations are reserved for assertions with semantic consequence. A lightweight prose mention or citation must not be modelled as one (Invariant 17). Relations span tiers, so a Note may be the target of edges from the Records it became. An endpoint may be an instance in another repository, named by `sourceRepositoryId` or `targetRepositoryId` (RFC-062); the repository that holds the relation makes the claim.

**Examples**: The canonical seven: `contains`, `depends-on`, `supersedes`, `refines`, `derived-from`, `evidences`, `precedes`.

##### In a Relation, sourceInstanceId is the asserting instance and…

**Number**: 16

In a `Relation`, `sourceInstanceId` is the asserting instance and `targetInstanceId` is the related instance. The Relation reads: "source [relationType] target." This convention must not be reversed. With a source in another repository (RFC-062), 'asserting' names the grammatical subject; the claim is made by the repository that holds the relation. The rule is unchanged.


##### Relation is reserved for assertions that carry semantic consequence…

**Number**: 17

`Relation` is reserved for assertions that carry semantic consequence beyond simple mention or citation. Lightweight prose references that do not assert structural, causal, or governance relationships must not be modelled as `Relation` records.


##### Why the directionality invariant matters

**Content**: 
`sourceInstanceId` is the asserting instance; `targetInstanceId` is the related instance. "D-004 supersedes D-001" must always be represented as `source: D-004, target: D-001`.

Without this invariant, graph traversal breaks across system boundaries. If System A stores `supersedes` with the newer Record as source and System B stores it with the older Record as source, a federated query for "all Records that supersede D-001" returns different results from each system. The invariant is the minimum agreement required for semantic interoperability on Relation graphs.

The invariant does not assign agency or authority to the `source` slot — those are properties of the `relationType`. A `contains` Relation makes the source the container and the target the contained item. An `evidences` Relation makes the source the evidence and the target the claim it supports. Directionality is a slot convention; semantics come from the type.


##### Relation design principles (R1–R11)

**Content**: The Relation layer is governed by eleven ratified principles (relation-coherence epic, srs#171), written for both human authors and AI agents. They constrain how relations, their vocabulary, ordering, provenance pointers, containers, and identity transitions relate to one another. Each is normative and, per R10, has an enforcement point.

**R1 — A Relation is a binary, directed, typed edge between two instance UUIDs.** There is no `members[]` or hyperedge form. A `Container.containerId` is never a relation endpoint (Invariant 20).

**R2 — Direction is a slot convention; meaning lives in the type.** Every edge reads `source [relationType] target` (Invariant 16). The slots carry no agency or authority — those are properties of the `RelationTypeDefinition`. Only the canonical forward form is stored; inverse forms (`part-of`, `superseded-by`, `follows`, …) are derived, never asserted.

**R3 — Relation types are installed definitions, not free strings.** Every `relationType` MUST resolve to a `RelationTypeDefinition` in the effective package set (conformance V1). A domain-specific relation is introduced by installing a `namespace/name` definition, never by writing an unresolved string.

**R4 — Relations are claims; asserting one never mutates an endpoint.** No lifecycle change, no ownership, no cascade — a relation may target a record in any lifecycle state, including final. The only coupling runs the other way, and only for *definitional* relational states, whose meaning *is* a relationship (`state ⇒ relation`, never `relation ⇒ state`; e.g. `superseded` means "has a successor"). *Contextual* obligations — whose applicability depends on the kind of record — are not this coupling: they belong to the Type or lifecycle chosen (reached by retype, R11) or the ratifying process, never a conditional bolted onto a shared state.

**R5 — Semantics come from structure, never from a type string.** No consumer infers meaning from a relation-type literal; behaviour keys off definition properties (`category`, `canonicalDirection`, constraint fields) or explicit structural markers. Presentation may render a type name, but no meaning is derived from matching it.

**R6 — There is one semantic ordering mechanism.** Semantic sequence is the pairwise `precedes` chain, traversed in one place. Presentational ordering belongs to the view layer, not the relation graph; `precedes` MUST NOT be asserted for presentational goals.

**R7 — Edges and provenance pointers are different vocabularies, and disjoint.** A Relation connects two instances; a `SourceReference` points from an instance (or edge) to source material via its own `sourceRole` vocabulary (RFC-023). The `sourceRole` value set MUST be disjoint from installed relation-type keys (Invariant I-88). When cited source material is promoted to an instance, its provenance pointer converts to a lineage edge per the RFC-023 graduation mapping — a case of R11.

**R8 — Containers scope; relations mean.** Container membership is a declared selection: `Container.rootInstanceIds` plus `memberInstanceIds`, with nested scopes declared through `childContainerIds`, never derived by traversing `contains` (`rfc-decision-0750c62f`, RFC-034 Change C, adopted; the pre-RFC-034 traversal branch of Invariant I-66 is superseded). A `contains` edge is a separate semantic composition claim ("A is semantically inside B"), and neither substitutes for the other. Nothing in the Relation model restricts a `contains` edge's endpoints to typed Records: per R1, any instance UUID is a valid endpoint, so a `contains` edge may target a Tier-0 Note as freely as a Tier-2 Record.

**R9 — Relation writes go through one validated path; compound operations compose it atomically.** Every relation write is validated (endpoint resolution, type resolution, irreflexivity, type constraints). Compound acts — successor creation, retype/promotion (R11), successor-spawning transitions — compose that path so that every intermediate state is a valid repository.

**R10 — Every principle has an enforcement point.** Each principle is enforced by schema, a write-time check, an at-rest validation diagnostic, or a structured projection to clients. A principle stated in prose but enforced nowhere is a defect, to be enforced or removed.

**R11 — What a record *is* changes by re-instantiation linked by a relation, never by in-place mutation.** Field values and lifecycle state mutate in place; a record's identity — its Type, its tier, its position in a supersession lineage — does not. When a record becomes something else (superseded, graduated across tiers, retyped to a specialist type, or a cited source becoming an instance), the original is preserved and a new instance is created, linked by a lineage relation; the relation graph is the authoritative record of what became what. Retype additionally rebinds the lifecycle: the new Type's state machine applies from its initial state, so a state reached under the prior Type does not survive the retype.

*Superseded in part by RFC-043 at dataModelRevision 8 (2026-10-01).* R8's membership statement now reads: Container membership is the `instanceId` values of the entries in `memberInstanceIds`, an ordered outline of `{instanceId, depth?}`, with `rootInstanceIds` removed (RFC-043 [R1], [R3], [R4]). `precedes` remains solely a claim that a different order would be wrong, never a presentational or navigation order ([R12], [R13]). The text above stays true for corpora below revision 8.


##### How graduation is recorded

Graduation from a Note to a Record, or from one Record to a refined or split successor, is not itself a Relation type. It is recorded through the two Relation types the outcome calls for. Pure formalisation that keeps the same instance id needs no edge at all. Interpretation during formalisation that assigns a new instance id is recorded with `refines`, pointing back at what it formalises. A split into several Records, each with its own new instance id, is recorded with `derived-from` from each new Record back to the Note or Record it came from. Which edge applies follows what actually happened during formalisation, not a fixed rule attached to Graduation itself.



#### Relation type definition

What an edge's type string means, installed as its own entity: the key as stored on an edge, a required label and description, a structural category, which end is source and which is target, the key of its display-only inverse, and optional constraints such as irreflexivity. Relation types form a single flat, repository-global set with no per-Type scoping, and a relation whose type does not resolve in it is a validation error.

**Notes**: It is a vocabulary-substrate specialisation that tightens label and description from optional to required. The canonical seven ship as installed definitions in the core package; custom types use `namespace/name` form and supply their own.

##### Relation taxonomy usage

**Content**: 
Use the canonical relation type strings installed in the core package (formerly `ext:recommended-relations`, retired by RFC-005) for common relationships. Reserve custom `namespace/name` format for domain-specific relations.

**Composition example** (project planning):
```
Stage A  --contains-->  Task B
Task B   --contains-->  Subtask C
```

**Derivation example** (Protocol output):
```
Decision Record  --derived-from-->  Options Analysis Note
Options Analysis --derived-from-->  Brain Dump Note
```

**Governance example**:
```
Policy v2  --supersedes-->  Policy v1
Amendment  --com.example.gov/amends-->  Policy v2   (custom namespace/name type)
```

**Evidence example**:
```
Workshop photo  --evidences-->  Stage 1 completion claim
Transcript seg  --evidences-->  Decision rationale
```

Non-governance projects use the same Relation layer. `supersedes` is canonical; domain verbs like `delegates`, `ratifies`, and `amends` are custom types that require their own installed `namespace/name` RelationTypeDefinitions (governance packages typically ship them). They apply when the semantic object type calls for them — one profile of the layer, not its primary purpose.


##### sourceRole vocabulary MUST be disjoint from installed RelationTypeDefinition keys

**Number**: I-88

The `sourceRole` value set — the closed enum of the implemented schema revision, including values added by later accepted RFCs — MUST be disjoint under literal whole-key equality from the set of installed `RelationTypeDefinition` keys in the repository's effective package set. Relation-type creation MUST reject a definition whose key equals a `sourceRole` value; `repo validate` MUST report a pre-existing collision as `SOURCEROLE_RELATIONTYPE_COLLISION` (warning at rest). A namespaced key (e.g. `com.acme/evidence`) does not collide with a bare `sourceRole` value.

**Rationale**: The Relation edge vocabulary and the SourceReference provenance vocabulary are unrelated type systems that historically collided (`derived-from` appeared identically in both). Disjointness makes every vocabulary string unambiguous about which mechanism it belongs to, and guards future additions on either side (e.g. RFC-017's `attaches`).


##### ext:recommended-relations

Retired as of RFC-005 (compatibility label only); the canonical relation vocabulary is the set of installed `RelationTypeDefinition` records (see Relation type definition).


##### `RelationTypeDefinition` as a VocabularyEntry specialisation (RFC-006)

`RelationTypeDefinition` satisfies the `VocabularyEntry` substrate contract. As of RFC-006, its key-role field is renamed from `relationType` to `key`. Instance-side reference fields (`Relation.relationType`) are unchanged.

It gains `meta?: Record<string, unknown>` under the one forward-compatibility policy: unknown top-level fields are rejected; arbitrary entry metadata goes in `meta`.

It **requires** both `label` and `description` (unchanged from RFC-005). The substrate making these optional in the general contract does not relax this obligation.

The V1 mandatory resolution requirement (every `Relation.relationType` must resolve to an installed `RelationTypeDefinition`) is a named instance of the general closed-vocabulary resolution rule. See the Conformance concept, and the Vocabulary and Term concepts in Foundations.


##### `RelationTypeDefinition`

A substrate specialisation that gives semantic meaning and validation rules to a class of relations. `key` is the string stored in `Relation.relationType`; this unifies the key-role field across all three substrate specialisations (RFC-006). `label` and `description` are tightened to required.

See *Generated reference: `RelationTypeDefinition`* for `RelationTypeDefinition`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#541, the #274 ratified ledger extended to this entity). This prose no longer hand-duplicates the property list.

Relation type definitions live in `package.relationTypes[]` (distributable bundle) or `package/relation-types/` (repository layout). They are resolved repo-globally — all installed relation type definitions form a single flat namespace. Key uniqueness (V5) applies across this flat set.



#### Semantic succession

The rule that meaning is never silently rewritten. Correcting how something is expressed (a typo, phrasing, a clarification that leaves the understanding unchanged) is an in-place edit. Changing what was actually committed to produces a new instance linked to the prior one, and the prior one remains valid. The test is whether a reasonable reader meeting the record a year later would recognise it as the same understanding they would have read before the change.

**Notes**: Cross-check both ways: if a `supersedes` link would read as the group reversing itself when it only clarified, it was an edit; if a silent edit would read as the record being revised after the fact, it was a successor.

##### When to edit in-place vs create a new Record

**Intro**: The underlying question: *Would a reasonable reader, encountering this Record a year later, recognise it as the same understanding they would have read before the change?*

**Outro**: Cross-check: if a `supersedes` Relation would feel misleading — as if the group reversed itself when it only clarified — it is probably an edit. If a silent edit would feel misleading — as if the record was silently revised after the fact — it is probably a new Record.

| Scenario | Guidance |
| --- | --- |
| Correcting how something is expressed (typo, phrasing) | Edit in-place |
| Adding context that reinforces the existing understanding | Edit in-place |
| Clarifying a detail that was ambiguous but understanding is unchanged | Edit in-place |
| Adding information that changes what was actually committed to | New Record + `refines` or `supersedes` |
| Reversing or materially replacing a prior commitment | New Record + `supersedes` |
| Producing a more detailed version from a rough original | New Record + `refines` |




#### Source reference

A pointer from a field value or an instance back to the material it came from, naming what kind of source it is, which source, and what role that source played (evidence, extracted-from, quoted-from, inspired-by, or attaches), with an optional confidence and note. It records where meaning came from without asserting anything between two instances: source material cited this way is not itself an instance and does not become one.

**Notes**: Promotion converts the pointer into a Relation when the material it addresses becomes an instance, and the role decides which edge and which direction. Attachment is deliberately not modelled as a Relation edge.

##### SourceReference with sourceType: "repository-document" must have a…

**Number**: 48

A `SourceReference` with `sourceType: "repository-document"` must have a `sourceId` matching a `SourceDocument.documentId` whose sidecar is present in `sourceDocumentsPath`. A reference whose `documentId` cannot be resolved within the repository is invalid.


**Intro**: **SourceReference → Relation graduation mapping (RFC-023):** when source material referenced by a `sourceRole` provenance pointer is promoted to an instance, the pointer converts to the listed Relation edge. The *referencing instance* carried the sourceRef; the *promoted instance* is created from the source material.

**Outro**: Conversion semantics (RFC-023 R6): the originating role is recorded in `meta["com.semanticops.srs/sourceRole"]` (required for `quoted-from` — it is the only carrier of the quotation distinction); `confidence` carries over; `note` maps to Relation `notes`; the converted SourceReference is removed in the same operation. Relation-borne sourceRefs never convert (a Relation cannot be an edge endpoint) and are retained. `inspired-by` is retained, or a custom `namespace/name` relation type may be used — removal applies if an edge is created. See RFC-023.

| sourceRole | Relation edge | sourceInstanceId | targetInstanceId |
| --- | --- | --- | --- |
| `extracted-from` | `derived-from` | the referencing instance | the promoted instance |
| `evidence` | `evidences` | the promoted instance | the referencing instance (direction flips) |
| `quoted-from` | `derived-from` | the referencing instance | the promoted instance |
| `inspired-by` | *(no canonical edge)* | — | — |


##### attaches SourceReference acceptance

**Number**: I-101

A conformant implementation MUST accept `"attaches"` as a value of `SourceReference.sourceRole`. An attachment is a `SourceReference` with `sourceType: "repository-document"`, `sourceRole: "attaches"`, and `sourceId` equal to a source document's `documentId`. Attachment MUST NOT be modelled as a `Relation` edge; there is no `attaches` canonical `Relation` type.


##### attaches sourceId must resolve to a source-document sidecar entry

**Number**: I-102

The `sourceId` of an `attaches` `SourceReference` MUST resolve to a `documentId` in the repository's source-document set, discovered via a `.meta.json` sidecar scan of `sourceDocumentsPath` in the same repository (RFC-038 [R25], amending RFC-017 [R2]/[R12]; `sourceDocumentIndex` is retired per RFC-038 [R2]). Resolution is against the sidecar entry, not the content file. A `sourceId` that resolves to no such entry is non-conformant and MUST be reported with a diagnostic at validation time.


##### tombstone reference-only state: absent content file is valid

**Number**: I-112

A source-document sidecar entry (RFC-038 [R25], amending RFC-017 [R12]; the entry no longer lives in a manifest `sourceDocumentIndex`, which is retired per RFC-038 [R2]) whose content file (at `contentPath`) is absent is a valid tombstone (reference-only) state. A conformant implementation MUST NOT reject, refuse to load, or refuse to export a repository solely because a discovered source document's content is missing. An `attaches` `SourceReference` targeting a tombstoned `documentId` remains conformant (I-102). An implementation MAY surface an informational non-blocking diagnostic that the content is unavailable.


##### `SourceReference`

A pointer from a field value or instance back to source material.

See *Generated reference: `SourceReference`* for `SourceReference`'s current property table (modelled once and shared across `Record`, `Note`, and `Relation`), optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.

`"transcript-chunk"` and `"transcript-segment"` are intended for implementations that have a stable conversation or time-stream layer with durable chunk or segment identifiers. A standalone repository that stores transcript exports, chat dumps, email threads, or similar source material directly under `source-documents/` should generally cite those files using `sourceType: "repository-document"` (see `ext:repository`) rather than inventing pseudo-chunk IDs.



#### Container

A grouping boundary over a collection of instances, answering the scoping question the Relation graph cannot: which instances belong together, what counts as this project. It is not a semantic object, having no Fields and holding no semantic state, and its claim is different in kind from a `contains` Relation: an edge says one instance is part of another; a Container says these instances form a unit for boundary purposes. Membership is declared: the union of its roots and explicit members, closed over declared child Containers, and never derived from a Relation (RFC-034).

**Notes**: A Container may name one member as its identity or purpose record, and one member whose Type is the Container's typing anchor. Its own id lives in a different space from instance ids and must never appear on a Relation. Nested scopes are declared through `childContainerIds`; `contains` remains the part-of tree where meaning lives and must still be maintained (rfc-decision-0750c62f).

##### Container.containerId is not an instance ID. It must not appear in…

**Number**: 20

`Container.containerId` is not an instance ID. It must not appear as the `instanceId` of any entry in `Container.memberInstanceIds`, nor in `Relation.sourceInstanceId` or `Relation.targetInstanceId`; `Container.rootInstanceIds` is removed ([R4]) and `memberInstanceIds` is an ordered list of entries `{instanceId, depth?}` ([R1]).


##### Container.rootInstanceIds and Container.memberInstanceIds, when…

**Number**: 21

Every entry in `Container.memberInstanceIds` MUST have an `instanceId` that references a valid SRS instance ID (`Note.instanceId` or `Record.instanceId`), appearing exactly once and resolving to an instance ([R2]). This is required of every container, not only the root container; a dangling entry is a validation error, and the repair operation removes it ([R20]). `rootInstanceIds` is removed ([R4]).

Amended by RFC-051 (the-greenman/srs#940): a stored container's entries are one file each, and the depth conditions hold by construction because the outline is decoded from each entry's parent and key; an orphan or a loop is a warning, not a violation of this invariant.


##### Why Containers and Relations are complementary

**Content**: 
A Relation graph answers "what is semantically connected to what?" but not "what should be exported or queried together?" These are different questions. A project may contain hundreds of Records connected by many Relations. The question "which Records are in scope for this export?" is a scoping question, not a semantic one.

Container provides the boundary. "These Records collectively form a unit for boundary purposes" is a scope claim. "Stage A contains Task B" is a semantic claim. A Container can hold Records that have no `contains` Relation between them — they are grouped for operational reasons, not because one is semantically inside the other.

*Corrected 2026-09-06 (RFC-034, rfc-decision-0750c62f).* This note originally closed by saying that relationship-first implementations derive Container membership by traversing `contains` Relations from root instances, that container-first implementations use explicit `memberInstanceIds`, and that both strategies are valid. That last claim is withdrawn: membership is declared (`rootInstanceIds`, `memberInstanceIds`, nested through `childContainerIds`) and a Relation never defines it. The complementarity this note argues for is unchanged — and sharpened: `contains` is the part-of tree where meaning lives and must still be maintained; a Container is a bookmark over that tree, never a replacement for it.

*Superseded in part by RFC-043 at dataModelRevision 8 (2026-10-01).* Declared membership is the `instanceId` values of the entries in `memberInstanceIds`, a flat ordered outline of `{instanceId, depth?}`, and `rootInstanceIds` is removed. The complementarity argued for here is unchanged; order and depth are layout on the Container and assert nothing about the records (RFC-043 [R3], [R13]). The text above stays true for corpora below revision 8.


##### containerType should equal resolved root Type name when rootInstanceIds is present

**Number**: I-64

When a Container carries `anchorInstanceId` and also carries `containerType`, implementations SHOULD emit a diagnostic if `containerType` does not equal the resolved Type name of the anchor record (the local name within its namespace). The anchor record is authoritative and a mismatch does NOT make the Container invalid. `rootInstanceIds` is removed ([R4]), so the root Record Type is the Type of the anchor entry.


##### All conforming implementations must provide containers_for_instance

**Number**: I-66

`effective(C)` is the recursive, duplicate-free closure over the `instanceId` values of C's `memberInstanceIds` entries read flat, ignoring `depth`, and over `childContainerIds` ([R3], [R18]); `rootInstanceIds` is removed ([R4]). Order and depth of entries never change which containers an instance belongs to.


##### identityInstanceId resolves to a member of its container

**Number**: I-81

When present on a Container, `identityInstanceId` MUST equal the `instanceId` of an entry in that Container's `memberInstanceIds` ([R3]). In the root container the identity entry MUST be at depth 0 and MUST have no descendants ([R2]). A mutating operation that would remove the identity entry is rejected until the pointer is moved to another member ([R7]); the repair operation never changes the pointer ([R20]). `rootInstanceIds` is removed ([R4]).


##### Section roots SHOULD root a container in the container set

**Number**: I-82

When the repository's container set (RFC-038 [R1]) is non-empty, each non-identity section root of the root container (its navigation sections) SHOULD be the root of some Container in that set. An empty container set suppresses this diagnostic. A section root with no corresponding section container is a diagnostic, not an error, and a consumer MUST still render it as a navigation leaf rather than dropping it. `containerIndex` is retired (RFC-038 [R2]) and is no longer the membership authority for this check.


##### Container.anchorInstanceId resolves to a member of its container, and is the declared typing anchor

**Number**: I-145

`anchorInstanceId`, when present, MUST equal the `instanceId` of an entry in `memberInstanceIds` ([R3]) and remains the sole declared typing anchor; position in the entry list carries no typing role ([R5]). The `rootInstanceIds[0]` positional fallback is withdrawn and `rootInstanceIds` is removed ([R4], [R19]); the migration writes `anchorInstanceId` explicitly wherever the fallback applied.


##### Directory-kind scopes via typed identity records

**Content**: Graduated from the Tier-0 design-capture note `design-capture-directory-kind-scopes` alongside RFC-034's acceptance (2026-09-06), as that note asked. Nothing here is normative; it records a design position that builds on RFC-034's rootless-child mechanism.

**The question (owner, 2026-07-31, on RFC-034).** Instead of imposing tree-ness on all Tier 0, can a *type* of root record make a Container a directory equivalent (exclusive, filesystem-like), applied selectively?

**The answer: yes, via the Container's typed identity record.** Containers are deliberately not semantic objects: no Fields (design-note 013), a declared selection (rfc-decision-0750c62f). The RFC-013 `identityInstanceId` record is the Container's semantic carrier. Define a Type, for example `com.semanticops.core/directory`; a Container whose identity record instantiates it is directory-kind. Behaviour keys off the identity record's Type — structure, not string-matching (relation principle R5).

**Exclusivity rules** (R10 enforcement, as structural-coherence diagnostics): a directory-kind Container appears in at most one directory-kind parent's `childContainerIds`; an instance appears in `direct()` of at most one directory-kind Container. Non-directory Containers (scopes, collections, overlays) remain overlapping and free. The tree is opt-in per scope, not global.

**Tier-0 / OKF payoff.** Folder maps to directory-kind Container. A folder with no distinguished note gets a *minted* directory identity record carrying the folder's name, which answers RFC-034's rootless-child navigation-anchor question in the same move. Every note lives in exactly one directory; loose collections overlay freely. This is the enabler for the recorded vault-migration goal, gated on a solid spec.

**The wider family.** Three independent needs converged on one expressiveness class in a single day, *declared structural constraints*: (1) acyclicity (sequence-category relations; `precedes` cycles currently degrade silently, srs-rust#557/#558), (2) exclusivity/cardinality (directory-kind Containers here; exclusive relation types are the RFC-005-deferred cardinality facet), (3) uniqueness-within-scope (cross-record field uniqueness). All three are definition-keyed (R5) and validation-enforced (R10). Recommendation: one structural-constraints RFC covering the family, with directory-kind landing as a thin instance of it, not a bespoke bolt-on.

**The relation-side reading** of the owner's question, an exclusive root-record *relation* type, is real but distinct: post-RFC-034, Relations do not define membership, so an exclusive `contains`-like relation yields a semantic part-of tree, not a scope tree. Both are valid wants; they are different trees (the observation rfc-decision-0750c62f cites).


##### Container direct membership is the union of its roots and explicit members

**Number**: I-146

A Container's direct membership `direct(C)` is exactly the set of `instanceId` values of its `memberInstanceIds` entries, read flat whatever their depth ([R3]). An omitted `memberInstanceIds` contributes no members and MUST NOT be read as opting into Relation traversal. The set is duplicate-free; the list that carries it is ordered ([R1], [R2]), and `rootInstanceIds` is removed ([R4]).

**Rationale**: RFC-034 [R1] (Change A). Both arrays keep their authoring roles: roots anchor the scope, memberInstanceIds adds explicit members. The pre-RFC-034 rule that an omitted memberInstanceIds meant membership was derived by traversing contains from the roots is retired by rfc-decision-0750c62f.


##### Container nesting is declared through childContainerIds and effective membership is its closure

**Number**: I-147

A Container is an admitted child of another Container exactly when it is distinct and its containerId appears in the other Container's childContainerIds; membership-array overlap alone MUST NOT create admission. A conforming implementation MUST compute effective membership as the recursive closure over childContainerIds (effective(C) = direct(C) united with effective(child) for every declared child), MUST deduplicate instance ids, and MUST NOT infer an ordering from either membership array or from childContainerIds order.

**Rationale**: RFC-034 [R2] and [R3] (Change B). Nesting is an authoring decision and is written as one; a Container rooted at an instance that appears in another Container's membership acquires no relationship to it unless named there. childContainerIds holds containerIds, never instance ids, so I-20 is unaffected. Ordering stays with precedes and Composition (RFC-015).


##### Relations never define Container membership

**Number**: I-148

A Relation of any type, including contains, MUST NOT cause an instance to appear in a Container's direct or effective membership.

**Rationale**: RFC-034 [R4] (Change C), the consequence of rfc-decision-0750c62f: a Container is a declared selection on the expression plane and a Relation is a semantic claim. contains does not retire; it remains the part-of tree that navigation depth, layering and any tree walk are built on, and it continues to be maintained. A Container is a bookmark over that tree.


##### A query result is not Container membership

**Number**: I-149

A Record-selection query MUST NOT be treated as persisted Container membership unless an authoring operation writes its selected ids as entries in the Container's `memberInstanceIds`.

**Rationale**: RFC-034 [R6] (Change E). Container is the declared selection and DiscoveryQuery the computed one; two selection constructs for two goals and no third (rfc-decision-0750c62f). Materialising a query result into memberInstanceIds creates a new explicit boundary; it does not make the query the boundary's live definition.


##### childContainerIds entries resolve, are distinct, and form an acyclic graph

**Number**: I-150

Every childContainerIds entry MUST reference an existing, distinct Container, and the childContainerIds graph MUST be acyclic. A missing target, self-reference, or cycle is a validation error. For any Container whose reachable child graph contains such an error, effective-membership evaluation MUST fail with a diagnostic and MUST NOT return a partial result. A rootless child is valid. When a child has roots, those roots SHOULD occur in the parent's direct membership; a violation produces a structural-coherence diagnostic but MUST NOT remove the declared edge from effective-membership evaluation.

**Rationale**: RFC-034 [R7] (Change B). Because admission is a declared edge, effective(C) is computable from C and its declared descendants alone, which keeps an RFC-026 slice self-contained. A Container may have more than one parent provided the whole graph stays acyclic; only the tree-shaped subset maps onto a folder hierarchy.


##### Container

A lightweight grouping boundary over a collection of instances. Containers answer scoping questions — which instances belong together, what constitutes "this project" — that the Relation graph alone cannot answer.

Containers are not semantic objects with Fields. They do not own semantic state; Records do. A `contains` Relation asserts "A is part of B" (a semantic claim); a Container asserts "these instances form a unit for boundary purposes" (a scope claim). Both are needed; neither replaces the other.

See *Generated reference: `Container`* for `Container`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.

`Container.containerId` is not an instance ID and must not appear in `Relation.sourceInstanceId` or `targetInstanceId`. See Invariant 20.


##### Membership and nesting (RFC-034)

A Container is a declared selection on the expression plane (rfc-decision-0750c62f). Its direct membership is the set `direct(C)` of the `instanceId` values of its `memberInstanceIds` entries, read flat whatever their depth (RFC-043 [R3]); an omitted `memberInstanceIds` adds nothing (I-146).

Nested scopes are declared through `childContainerIds`, an unordered set of `containerId`s and the one place a Container references another Container; nesting is never inferred from membership overlap. Effective membership is the closure `effective(C) = direct(C) ∪ ⋃ effective(child)` over the declared children (I-147). Every child id resolves to an existing, distinct Container, the child graph is acyclic, a child can be memberless, and a populated child's members normally sit in the parent's direct membership (I-150). A Container can have more than one parent; only the tree-shaped subset maps onto a folder hierarchy.

Relations do not define membership (I-148). `contains` remains the part-of tree that navigation depth, layering and any tree walk are built on, and it is still maintained; a Container is a bookmark over that tree. This supersedes the pre-RFC-034 rule that omitted membership was derived by traversing `contains` from the roots.

One definition serves every membership question: `containers_for_instance` (I-66), member listing and view resolution, RFC-012 `containerId` discovery (I-118), RFC-011 `containerScope` with `"explicit"` as `direct(C)` and `"subtree"` as `effective(C)` (I-144), and the RFC-026 slice closure (I-151). `memberInstanceIds` is the one membership list and it is ordered: the list order is the Container's sequence and each entry's `depth` its nesting (RFC-043 [R1]); `precedes` states only a sequence the content requires. A query is a separate, read-only selection and never changes membership by itself (I-149).

`memberInstanceIds` is a flat ordered outline of entries `{instanceId, depth?}` and `rootInstanceIds` is removed ([R1], [R4]). Membership is the entry ids read flat ([R3]); each id appears once and resolves ([R2]); an entry's parent is the nearest preceding entry with a smaller depth ([R5]). Removing an entry promotes its descendants one level ([R7]).

From dataModelRevision 11 (RFC-051) membership and nesting are stored per entry: each entry file names its container, its parent and an order key (mechanism "Container entry order keys"), and the outline readers see is decoded from those files.


##### Container entry order keys

Each stored container entry (RFC-051) carries a `key`, compared byte-wise, placing it among its siblings. Keys follow fractional indexing (Greenspan, 2020), so one edit always writes the same bytes.

The digits are `0`–`9`, `A`–`Z`, `a`–`z`, valued 0 to 61; their byte order is their value order. A key is an integer part and an optional fraction. The integer part is a head and digits: heads `a` to `z` take 1 to 26 digits, heads `Z` to `A` take 1 to 26 digits (negative). The fraction MUST NOT end in `0`. The key `A` followed by 26 `0`s is reserved and never written.

To increment an integer part, add one in base 62 keeping the head; on overflow `Z` becomes `a0`, `z` has no successor, and any other head moves to the next letter with all-`0` digits, one more for a lowercase head and one fewer for an uppercase one. Decrement mirrors this: `a` becomes `Zz`, `A` has no predecessor.

The midpoint of fractions x < y, with y possibly the end: when y is present and shares a longest common prefix of n > 0 digits with x (padded with `0`s), keep the prefix and take the midpoint of the remainders. Otherwise let dx be x's first digit (0 if empty) and dy be y's (62 at the end). If dy − dx > 1 the result is the digit ⌈(dx+dy)/2⌉; else, if y has more than one digit, it is y's first digit; else it is x's first digit followed by the midpoint of x's remainder and the end.

The key between a and b: with neither, `a0`. Before b: b's integer part with the midpoint of the empty fraction and b's fraction when that part is reserved; b's integer part when b has a fraction; otherwise b's integer part decremented, or the reserved part followed by `V` if decrementing would reach it. After a: a's integer part incremented, or with no successor a's integer part and the midpoint of its fraction and the end. Between a and b with equal integer parts: that part and the midpoint of the fractions; with different parts: a's part incremented when that is below b, else a's part and the midpoint of its fraction and the end.

Vectors: first `a0`; then `a1`; after `az`, `b00`; between `a0` and `a1`, `a0V`; before `a0`, `Zz`; the 850th append, `bCh`.



#### Semantic order

Sequence asserted as a claim about meaning, not as a layout preference, expressed by pairwise `precedes` edges and read by traversing the chain. It is used only where a different order would be semantically wrong — specification sections in document order, protocol stages in execution sequence. Ordering that reflects layout, curation or display preference is presentation and belongs in the view layer, and creating `precedes` edges for it is a misuse of the mechanism.

**Notes**: There is one ordering primitive and one only. A view may impose its own presentation sequence over the same records without contradicting the semantic chain, because the two are answering different questions.

##### Semantic order

A `precedes` Relation states reading or execution order as a claim about meaning: this element comes before that one, and getting the order wrong is getting the claim wrong, not choosing a different layout. Specification sections in document order, and protocol stages in execution sequence, are both `precedes` chains: reversing either one changes what is true, not how it looks.

`precedes` is one Relation among the canonical types, read by walking the chain from sibling to sibling.

Order that reflects curation, display preference, or layout is presentation, not meaning, and belongs in the view layer. A Composition MAY sequence the same elements differently for rendering; that sequence is an arrangement, not a competing claim. Where the two disagree, the `precedes` chain is what the elements assert about each other. A `precedes` edge created to control how something displays is a misuse of the mechanism.


##### precedes relations are semantic-only, not presentational

**Number**: I-125

`precedes` relations MUST be used only to express sequences where a different order would be semantically wrong (e.g. spec sections in document order, protocol stages in execution sequence). Implementations MUST NOT create `precedes` relations between instances whose ordering is presentational (layout, curation, display preference). A `precedes` relation between two container members MUST be interpreted as a semantic claim about their sequence, not as a rendering hint. (RFC-015 Change A.)

**Rationale**: RFC-013 established a normative boundary between semantic order (`precedes`) and presentational order. This invariant makes that boundary an obligation rather than a convention: without it, `precedes` could silently accrue presentational uses, making the semantic graph unreliable for any consumer that treats `precedes` as a claim about correctness of order (e.g. protocol execution sequencing).




## Distribution

How definitions and instances travel outside the tool that made them. A Package bundles Field, Type, Vocabulary and view definitions with a dependency manifest, self-contained or referencing what it depends on. A Repository lays a package and its instances out on disk, with its own layout, manifest, and shape for archives and single-file exchange. Blueprint and Protocol are package-layer definitions built on the entity model — what a whole document extracts to, and how a Record gets built through staged conversation. Where a definition came from, and who published it, is recorded separately, so a consumer can tell an update from a fork.

#### Package

The distributable unit of definitions: Fields, Types, and the vocabularies, lifecycles, relation types, views, compositions, blueprints, protocols and themes built on them, with a complete dependency manifest. It is bundled, meaning everything referenced is carried inside and it is self-contained, or standalone, meaning dependencies are expected already installed. The dependency manifest is required either way, so a consumer can check completeness without parsing what is inside.

**Notes**: Packages are what makes a vocabulary shareable instead of private to one tool. The specification defines the package's shape; how registries publish, authenticate or federate them is deliberately out of scope.

##### Every fieldId referenced in any FieldAssignment within a…

**Number**: 7

Every `fieldId` referenced in any `FieldAssignment` within a `Package.types[]` must appear as the `id` of an entry in `Package.dependencyRefs`.


##### If Package.mode === "bundled": every Reference in dependencyRefs must…

**Number**: 8

If `Package.mode === "bundled"`: every `Reference` in `dependencyRefs` must have a matching `Field` in `fields[]` (matched on `id` and `version`) unless it is a definition of the RFC-029 core package, which is listed in `dependencyRefs` and need not be carried (RFC-003 [C1]).


##### Every typeId referenced by any View in Package.views[] must appear in…

**Number**: 15

Every `typeId` referenced by any `View` in `Package.views[]` must appear in `Package.dependencyRefs` with `definitionType: "type"`. If `mode === "bundled"`, that `Type` must be present in `types[]` unless it is a definition of the RFC-029 core package, which is listed in `dependencyRefs` and need not be carried (RFC-003 [C1]).


##### Every DocumentSection.renderViewId in any Composition within…

**Number**: 35

Every `DocumentSection.renderViewId` in any `Composition` within `Package.compositions[]` must reference a `View.id` that appears in `Package.views[]` or `Package.dependencyRefs`. If `mode === "bundled"`, that `View` must be present in `Package.views[]` unless it is a definition of the RFC-029 core package, which is listed in `dependencyRefs` and need not be carried (RFC-003 [C1]).


##### Every TypeRef.typeId referenced in any Blueprint.rootTypes[],…

**Number**: 36

Every `TypeRef.typeId` referenced in any `Blueprint.rootTypes[]`, `Blueprint.requiredTypes[]`, or in any `RelationSpec.sourceType` or `RelationSpec.targetType` within `Blueprint.structure[]`, for each Blueprint in `Package.blueprints[]`, must appear in `Package.dependencyRefs` with `definitionType: "type"`. If `mode === "bundled"`, each such Type must be present in `Package.types[]` unless it is a definition of the RFC-029 core package, which is listed in `dependencyRefs` and need not be carried (RFC-003 [C1]).


##### Every Protocol.protocolTargetType and ProtocolStage.outputType referenced…

**Number**: 37

Every `Protocol.protocolTargetType` (when a non-empty UUID) and every `ProtocolStage.outputType`, for each Protocol in `Package.protocols[]`, must appear in `Package.dependencyRefs` with `definitionType: "type"`. Every `FieldRef.fieldId` in any `ProtocolStage.contributesTo[]` must appear in `Package.dependencyRefs` with `definitionType: "field"`. If `mode === "bundled"`, those Types must be in `Package.types[]` and those Fields in `Package.fields[]`, each unless it is a definition of the RFC-029 core package, which is listed in `dependencyRefs` and need not be carried (RFC-003 [C1]).


##### When PackageRef.mode === "local", the package at the declared path…

**Number**: 50

When `PackageRef.mode === "local"`, the package at the declared path must be `mode: "bundled"` and must include all Fields and Types referenced by any Tier 2 `Record` in the repository's instance set (RFC-038 [R1]; enumerated from the tree, not a manifest `instanceIndex`, which is retired per [R2]). This is the repository analogue of Package Invariants 7–8.


##### Multi-version repository MUST resolve definition references against union of all installed package directories

**Number**: I-83

A tool MUST resolve every `typeId` and `fieldId` referenced by any Tier 2 Record against the union of all installed package version directories. This extends Invariant 50 to the multi-version case: a reference is resolved if it can be found in any installed version directory. A reference that cannot be found in any installed version directory MUST be reported as a validation error. A tool MUST NOT remove any prior-version package directory if doing so would leave any such reference unresolvable.

**Rationale**: SRS records reference their type and field definitions by stable UUID. In a multi-version repository, those UUIDs may resolve to different package version directories depending on when the record was created. Requiring union resolution, rather than single-version resolution, ensures that no existing record becomes unresolvable when a new package version is installed alongside the old one. This upholds the stable-UUID guarantee: a UUID that was valid at record-creation time remains resolvable throughout the repository's lifetime.


##### no-base-package: repository must load without com.semanticops.base

**Number**: I-103

A conformant implementation MUST NOT refuse to load, validate, or export a repository solely because the `com.semanticops.base` package is absent or because no `attachment_policy` record is present.



#### Lineage and provenance

Two distinct records of where a definition came from. Lineage is the relationship to what it was derived from — tracked from a source and expecting upstream updates, or deliberately forked with no further tracking, and possibly both during a transition. Provenance is the publishing origin: who published it, in which package, at what package version, imported when. Together they let a consumer answer whether a local definition has diverged from what it was copied from, and who is answerable for the original.

**Notes**: A package's semver and a definition's integer version are different axes and must not be conflated.

##### upstreamPackage.packageId MUST match at least one PackageRef entry's packageId

**Number**: I-84

When `manifest.upstreamPackage` is set, there MUST exist at least one entry in `manifest.packageRefs` (or `manifest.packageRef`) whose `packageId` matches `manifest.upstreamPackage.packageId`. A manifest where no `PackageRef` entry's `packageId` matches `upstreamPackage.packageId` MUST be reported as a validation error. Manifest-only validators MAY skip this check when no `PackageRef` entry carries `packageId` (i.e., all local-mode entries predate RFC-014 and omit the field), and SHOULD report the repository state as indeterminate rather than emitting a validation error in that case.

**Rationale**: Without this invariant a manifest could declare an `upstreamPackage` for package X while listing only `PackageRef` entries for package Y, and no validator could detect the inconsistency without cross-referencing package directory files. Using `packageId` — a stable UUID — as the linkage key (rather than namespace or name, which could change) preserves the stable-UUID-as-identity-anchor principle throughout the manifest.


##### Import tracking

How a consumer that receives packages from an upstream publisher records what it imported, whether local content has diverged from the upstream source, and whether the upstream has moved ahead. Divergence and update conflicts are detected and surfaced instead of silently overwritten or silently missed.

###### The `ImportMode` values

`ImportMode`, in pseudo-IDL:

```typescript
"upstream-tracked" | "local-copy" | "local-fork"
```


###### The `ImportRecord` shape

`ImportRecord`, in pseudo-IDL:

```typescript
{
  definitionId: UUID
  definitionType: "field" | "type" | "view" | "blueprint" | "protocol" | "relation-type"
  namespace: string
  name: string
  version: integer

  mode: ImportMode
  importedAt: ISO8601

  sourcePackageId: UUID
  sourcePackageName: string
  sourcePackageVersion: string

  latestKnownUpstreamVersion?: integer
  updateAvailable?: boolean
  updateCheckedAt?: ISO8601

  conflictState?: "clean" | "local-ahead" | "upstream-ahead" | "diverged"
  conflictDetectedAt?: ISO8601

  localVersion?: integer
  localEditedAt?: ISO8601
}
```


###### The `ImportSummary` shape

`ImportSummary`, in pseudo-IDL:

```typescript
{
  generatedAt: ISO8601
  fields: ImportRecord[]
  types: ImportRecord[]
  views: ImportRecord[]
  blueprints: ImportRecord[]
  protocols: ImportRecord[]
  relationTypes: ImportRecord[]
}
```


###### The `UpstreamPackage` shape

`UpstreamPackage`, in pseudo-IDL:

```typescript
{
  packageId:   UUID      // Stable UUID of the upstream Package. Never changes across upgrades.
  namespace:   string    // Reverse-DNS namespace, e.g. "com.mudemocracy.governance"
  name:        string    // Package name, e.g. "governance"
  version:     string    // Semver of the upstream version at last install/upgrade
  installedAt: ISO8601   // Timestamp of the last install or upgrade event
}
```


###### `ImportMode`

Example: the `ImportMode` values.

| Mode | Meaning |
|---|---|
| `"upstream-tracked"` | Consumer expects updates from the source Package. Conflicts surfaced when local and upstream diverge. |
| `"local-copy"` | Imported as a snapshot. No update tracking. |
| `"local-fork"` | Deliberately diverged. Upstream lineage preserved for reference. |


###### `ImportRecord`

One record per imported definition in a consumer's local registry.

Example: the `ImportRecord` shape.


###### `ImportSummary`

A consumer's complete picture of its imported definitions.

Example: the `ImportSummary` shape.

---


###### Repository-Level Provenance (RFC-014)

When a repository is initialised from a published SRS Package, it records provenance in `manifest.json` at `manifest.upstreamPackage`. This is a normative top-level field — the machine-readable anchor for divergence detection and non-destructive package upgrades.


###### `UpstreamPackage`

Shape recorded at install time and updated on upgrade:

Example: the `UpstreamPackage` shape.


###### Repository-Level Divergence Detection

When `upstreamPackage` is set, a conforming `ext:import-tracking` implementation MAY detect whether the locally installed definitions differ from the canonical content of the upstream package at that same version (RFC-014 Change E, R8). The comparison is performed against a reference copy (either a byte-for-byte snapshot stored at install time, or re-fetched from the published source if network access is available). A tool without a reference copy simply skips the check.

Divergence is surfaced using the same `conflictState` vocabulary already defined for `ImportRecord`:

| State | Description |
|---|---|
| `"clean"` | Local package content matches the reference copy at install time. No drift. |
| `"local-ahead"` | Local package has definitions not present in the upstream at install time; all differing ids are locally-added. |
| `"diverged"` | One or more local definition files differ from what the upstream declared under the same `id`+`version` key. |

When both `local-ahead` and `diverged` conditions hold simultaneously, implementations MUST report `diverged` as the primary status and include locally-added definitions as a supplementary list.

The `"upstream-ahead"` state (a newer version exists upstream) requires `ext:registry` and is out of scope for local divergence detection.




#### Blueprint

The definition of a whole document type: which Record Types it produces at the root, what Relations are expected between the resulting Records, and which Types must be present for it to count as complete. It is the artefact handed to an extraction pipeline, and it answers a different question from a view — a Blueprint says what this document *is* and what should be extracted, at definition time, from source material; a view says how records that already exist are assembled for reading.

**Notes**: Its type pointers are version-exact, so the shape a Blueprint asks for cannot drift under it when a Type is reversioned.

##### Why Blueprint is a new concept

**Content**: 
In v1, there was no way to specify what a document type *is* — what needs to be extracted from source material in order to build it. `DocumentTemplate` (now Composition) handled *assembly* of existing Records into readable output. But nothing owned the prior question: "Given a transcript of a governance meeting, what Types should I extract, how should they relate to each other, and what does 'complete' mean?"

Blueprint fills that gap. A Blueprint is the artefact you hand to an extraction pipeline. It specifies root Types, expected Relations between extracted Records, and completeness criteria. The Extraction pipeline consults the Blueprint to know what to look for; the Composition consults existing Records to know what to render.

The two are complementary: Blueprint → Records → Composition.


##### Blueprint vs View — the extraction gap

**Content**: 
A View answers: given a Record that already exists, how do I render it for a specific audience?

A Blueprint answers: given source material, what Records should I extract, and how do they relate?

These are complementary but distinct. A Composition cannot serve as an extraction blueprint because it assumes Records already exist. A Blueprint cannot serve as a Composition because it does not specify how to render field values for an audience.

An extraction pipeline uses Blueprint + Field `aiGuidance` + Protocol to produce Records. A rendering pipeline uses View + Composition to project those Records into readable form.


##### Blueprint.rootTypes entries must be ExactTypeRef (typeVersion required)

**Number**: I-78

Each entry in Blueprint.rootTypes MUST be an ExactTypeRef: both typeId (UUID) and typeVersion (integer >= 1) MUST be present. Implementations MUST resolve each entry against the Package (the union of all packages in scope per packageRef/packageRefs) at Blueprint load time; an entry that does not resolve MUST produce a diagnostic. An empty rootTypes array is valid and produces no diagnostics.


##### `RelationSpec`

**Required for**: extraction pipelines, founding document workflows, any system that needs to specify what a document type IS before assembling it.


##### RelationSpec

Declares an expected Relation between two Record types within a Blueprint.

See *Generated reference: `RelationSpec`* for `RelationSpec`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list (and no longer risks drifting from the current `ExactTypeRef`-based schema, as the superseded prose here had).


##### `Blueprint`

The definition of a complete document type — which Types it contains, what Relations exist between resulting Records, and what "complete" means. A Blueprint is the artefact handed to an extraction pipeline.

See *Generated reference: `Blueprint`* for `Blueprint`'s current property table, optional pseudo-IDL, and a link to the raw JSON Schema (srs#527, the #274 ratified ledger extended to the instance layer). This prose no longer hand-duplicates the property list.

**Blueprint vs View:**

| | Blueprint | View / Composition |
|---|---|---|
| Question it answers | What IS this document type? What should be extracted? | How are existing Records assembled into readable output? |
| Operates at | Definition time | Projection time |
| Input | Source material (transcripts, conversations) | Existing Records in a Container |
| Output | Extraction instructions → Records | Rendered document |



#### Repository

A directory that holds SRS content as files: a marker directory identifying the root, a manifest declaring the repository's stable id, its packages, its required root container and its declared extensions, and reserved folders for instances, relations, source documents and local definitions. Membership is authoritative from the tree itself — a file present under a reserved root is a member, and there is no manifest index to disagree with it. Identity lives inside the SRS data, never in filenames or storage history.

**Notes**: A repository is operable with no running service, no registry and no network. That is the point of the format, not an incidental property of it.

##### conforming repository must have a .srs marker directory and a…

**Number**: 45

A conforming repository must have a `.srs` marker directory and a `manifest.json` at its root. A directory without both is not a conforming repository.


##### Every instance file's own instanceId is its identity; there is no…

**Number**: 46

Every instance file discovered under a reserved instance root MUST declare an `instanceId`, and that self-declared value is the instance's identity. There is no manifest index entry to cross-check it against — `RepositoryManifest.instanceIndex` is retired (RFC-038 [R2]) and the repository's authoritative store, enumerated from the tree, is the instance set (RFC-038 [R1]).


##### RepositoryManifest.container is the canonical Container for the…

**Number**: 47

`RepositoryManifest.container` is the canonical `Container` for the repository. It must satisfy all core Container invariants (Invariants 20–21). If a separate `container.json` is present in the repository root, it must be consistent with the manifest's embedded Container; the manifest takes precedence on conflict.


##### A SourceDocument sidecar is the document's identity under sourceDocumentsPath; absent content is a valid tombstone

**Number**: 52

A `SourceDocument` sidecar present under `sourceDocumentsPath` is the document's identity (RFC-038 [R15]). Its `contentPath` MUST resolve relative to `sourceDocumentsPath` (I-109) and MUST NOT traverse upward out of the sidecar's directory (I-110). A sidecar whose content file is absent is a valid tombstone, not an error: an implementation MUST NOT reject, refuse to load, or refuse to export a repository solely because of it, and MAY surface an informational, non-blocking diagnostic that the content is unavailable (I-112).


##### conforming importer must use repositoryId as the key to determine…

**Number**: 53

A conforming importer must use `repositoryId` as the key to determine whether an incoming repository already exists locally. An importer that unconditionally creates a new local repository for every archive it receives, without consulting `repositoryId`, is not conformant.


##### checksum value in InstanceIndexEntry.checksum,…

**Number**: 55

A checksum value in `InstanceIndexEntry.checksum`, `SourceDocumentIndexEntry.sidecarChecksum`, `SourceDocumentIndexEntry.contentChecksum`, or `RelationsChecksumEntry.checksum` must use the format `<algorithm>:<hex-encoded-digest>`. A value that does not include the `<algorithm>:` prefix is invalid.


##### manifest.rootContainerId is required; the root container satisfies core Container invariants 20-21

**Number**: I-79

The root Container MUST satisfy the core Container invariants unchanged: Invariant 20 (its `containerId` is not an instance ID and never appears as an entry `instanceId` in `memberInstanceIds`, nor in `Relation.sourceInstanceId` or `Relation.targetInstanceId`) and Invariant 21 (every entry's `instanceId` in `memberInstanceIds` references a valid SRS instance id). `rootInstanceIds` is removed ([R4]). Amended by RFC-052 (the-greenman/srs#941): `manifest.rootContainerId` is REQUIRED and names a container of the container set; that container is the root container and satisfies these invariants. Amended by RFC-052 Revision 5 (the-greenman/srs#953, owner rulings 2026-10-23): from revision 10 a repository always has exactly one root container. Setting the root changes only `manifest.rootContainerId`, accepts only a container already in the container set, and changes no container: the promoted container and the previous root keep their own titles, `identityInstanceId` and entries, and the previous root stays an ordinary container. Unsetting it is refused, writing nothing (`manifest-root-container-missing`). Amended by RFC-052 Revision 6 (the-greenman/srs#963, owner answers 2026-10-24): setting it to an id that names no container is refused, writing nothing (`container-not-found`); `manifest-root-container-missing` keeps its one meaning, a manifest with no root.


##### Root container membership ids resolve in the authoritative instance set

**Number**: I-80

Every entry `instanceId` in the root container's `memberInstanceIds` MUST resolve to a member of the repository's authoritative instance set ([R2]); `rootInstanceIds` is removed ([R4]). The same resolution rule now applies to every container (Invariant 21 as amended), and a violation is repaired by the repair operation ([R20]).


##### The root container's identityInstanceId MUST reference a Tier-2 com.semanticops.core/purpose Record

**Number**: I-87

The root container's `identityInstanceId` (on the container `manifest.rootContainerId` names, RFC-052), when present, MUST reference a Tier-2 Record of type `com.semanticops.core/purpose`. This invariant layers on RFC-013 I-81 (membership requirement retained; I-81 is not superseded); RFC-029 adds the type constraint on top. During the RFC-029 migration grace period (R7), an implementation MUST emit a migration warning rather than a validation error for existing repositories whose `identityInstanceId` resolves to a record that is not a Tier-2 `com.semanticops.core/purpose` Record (including Tier-0 notes). All newly-created repositories (post-RFC-029) must satisfy this invariant immediately.

**Rationale**: RFC-013 I-81 left the type of the identity record unconstrained, requiring only membership in the root container. This made the identity record un-navigable by the SRS type system: a consumer could not use `resolve_type`/`record_get` without a special code path for the missing-type case. By requiring a `com.semanticops.core/purpose` Record, identity resolution becomes an ordinary typed record lookup, and the RFC-013 Tier-0-note default is formally superseded.


##### no-policy defaults when attachment_policy absent

**Number**: I-104

When no `attachment_policy` record exists, a conformant implementation MUST apply the no-policy defaults: all MIME types accepted, no size limits enforced, no size-or-MIME-type-policy diagnostics emitted.


##### attachment_policy limit diagnostics at validate time

**Number**: I-107

A conformant implementation MAY enforce `attachment_policy` limits as hard rejections. If it does not, it MUST emit non-blocking warning diagnostics at `srs repo validate` time when: a source document content file exceeds `max_per_file_bytes` or `max_doc_bytes`; aggregate source-document bytes exceed `max_total_bytes`; an attached file's MIME type is not listed in `allowed_mime_types`. Non-blocking diagnostics MUST NOT prevent record storage or repository export.


##### contentPath subdirectory resolution relative to sourceDocumentsPath

**Number**: I-109

`contentPath` in a source-document sidecar MAY contain forward-slash-separated sub-path segments. A conformant implementation MUST resolve `contentPath` relative to `sourceDocumentsPath`.


##### sidecar must reside in same directory as its content file

**Number**: I-110

A sidecar MUST reside in the same directory as the content file it describes. A `contentPath` that traverses upward (e.g., `../other/file.pdf`) is non-conformant.


##### at most one attachment_policy record per repository

**Number**: I-111

At most one `attachment_policy` record of the `com.semanticops.base/repo_settings` type MAY exist per repository. A conformant implementation encountering two or more MUST surface a diagnostic and treat the policy as absent (applying the no-policy defaults: all MIME types accepted, no size limits enforced, no size-or-MIME-type-policy diagnostics emitted).


##### ext:repository

**Required for**: any implementation that stores SRS content as files, produces sharable SRS archives, or supports interoperable export and import.

Defines the **SRS Live Repository Format**: a normative directory layout, manifest, and file conventions for SRS content stored on a filesystem. The **SRS Archive** — the shareable export format — is a self-contained snapshot of a live repository packaged as a ZIP file. The live repository is the working format; the archive is the export. Both are defined here because an archive is structurally identical to a repository snapshot.

A conforming implementation must be able to round-trip between a live repository and an archive without data loss.


##### Value assessment

The repository format is valuable when it improves independent inspection, import/export, re-import, collaboration, provenance, and conflict handling without requiring a running service. It is not valuable if it makes simple archives tool-dependent, hides semantic identity behind filenames or storage history, or confuses storage history with SRS semantic history.

For that reason, SRS repository identity remains inside SRS data (`repositoryId`, `instanceId`, `relationId`, `documentId`, Field/Type IDs, and package IDs). Optional storage or backup systems may record how files changed, but they do not replace SRS IDs, Relations, lifecycle state, `createdAt`, or `updatedAt`.


##### Repository layout

A conforming repository has the following root structure:

Example: the repository root layout.

The `.srs` marker is a directory that identifies the repository root. It `SHOULD` contain at least one regular file — by convention `.srs/README.md`, an *About SRS* orientation document — so it survives storage and archive round-trips that do not preserve empty directories; its contents are implementation-private and carry no normative weight. A reader must locate the marker before treating a directory as a repository.

Only `manifest.json` and `.srs` are required at root. Other folders are created as content is added. Implementations may add folders for application-local purposes; folder names defined by this extension are reserved.

Reserved content folders may contain implementation-defined subfolders. For example, a repository may store Tier 2 instances under `records/decisions/`, `records/articles/`, or `records/roles/` so long as every instance remains listed in `RepositoryManifest.instanceIndex` with its full relative path.

**Folder responsibilities:**

| Folder | Contents | Required when |
|---|---|---|
| `source-documents/` | Raw source files with `.meta.json` sidecars | Source documents are present |
| `notes/` | `Note` instance files (Tier 0) | Notes are present |
| `records/` | `Record` instance files (Tier 2) | Records are present |
| `relations/` | `Relation` record files | Relations are present |
| `package/` | Local `Package` and definition source files | Local definitions are present |

###### The repository root layout

The directories a conforming repository has at its root:

```
<repository-root>/
  .srs/                          ← required marker directory
  manifest.json                  ← required: root manifest and instance index
  source-documents/              ← raw source material with sidecar metadata
  notes/                         ← Tier 0 Note instances
  records/                       ← Tier 2 Record instances
  relations/                     ← Relation records
  package/                       ← local Package, field, type, and view definitions
```


###### File naming

Instance files may be named by the implementation. The authoritative identifier (`instanceId`, `relationId`, `documentId`) is stored inside the file; it is not derived from the filename.

Recommended convention: `<human-readable-slug>.json`. Where uniqueness within a folder cannot be guaranteed, `<slug>-<first-8-chars-of-uuid>.json` is recommended.



##### Manifest

Every repository declares its manifest at `manifest.json`, the one file a reader or a loader consults first: the repository's `repositoryId`, its `srsVersion` and `dataModelRevision`, its `packageRef`, and the `rootContainerId` that names its required root Container.

The manifest is a descriptor, not an index. It carries no `instanceIndex` and no other index (RFC-038 [R2]): the `records/`, `relations/` and `containers/` trees are the authoritative membership (RFC-038 [R1]). `PackageRef` names where the package that defines this repository's Fields and Types lives, local or by reference. A `SourceAnchor` anchors a source document to the position in a Tier 2 Record's content it was extracted from.

The manifest's `rootContainerId` names the repository's required root Container (RFC-013, RFC-052): a Container stored at `containers/<rootContainerId>/` like every other container (RFC-051). Its `identityInstanceId` names the repository's identity Record, and every other member is a navigation section.

The root Container's order is navigation order: navigation is the order of the root Container's `memberInstanceIds` entries, excluding the entry named by `identityInstanceId`, with depth-0 entries as the navigation sections and deeper entries nested under their derived parent ([R12]). Navigation is not derived from the `precedes` chain or Rule [N+12], and the identity entry is at depth 0 with no descendants ([R2]).

From revision 10 a repository always has exactly one root Container (RFC-052 [R1], [R8]). Setting the root is pointer-only: it changes only `rootContainerId`, to name an existing Container, and changes no Container. The promoted Container and the previous root keep their own titles, identity Records and entries, and the previous root stays an ordinary Container. An id that names no Container is refused (`container-not-found`), and so is unsetting the root (`manifest-root-container-missing`, meaning only that the manifest has no root); neither writes anything. To rename a root, create a Container and point at it; changing a root's title, identity or members is an ordinary Container edit.

A corpus still to be migrated to revision 10 is recognised by the `dataModelRevision` its manifest declares (9 or lower), never by the manifest's shape: it is reported as `container-migration-needed` and refused for every other operation, whatever its shape (RFC-052 [R7]). The migration refuses, before any write, a manifest that carries neither `container` nor `rootContainerId` (`migration-root-missing`), or both (`migration-root-duplicate`). A manifest that already names a stored root by `rootContainerId` is only restamped to revision 10, after checking that exactly one Container declares that id (`manifest-root-container-missing` if none, `migration-root-duplicate` if several) and that it validates.

###### `RepositoryManifest`

The root manifest. Must be present at `manifest.json` in the repository root.

Example: the `RepositoryManifest` shape.


###### The `RepositoryManifest` shape

`RepositoryManifest`, in pseudo-IDL:

```typescript
{
  formatVersion: string      // SRS repository format version, e.g. "1.0"
  srsVersion: string         // SRS spec version, e.g. "2.0"
  conformance: string        // full conformance declaration string

  repositoryId: UUID         // stable identifier; does not change on export or copy
  title: string              // human-readable name for this repository

  container: Container       // inline Container — canonical; authoritative over
                             // any separate container.json in the root

  packageRef?: PackageRef    // reference to local or external package definitions

  instanceIndex: InstanceIndexEntry[]
  // Authoritative list of all SRS instances in this repository.
  // An instance not in the index is not a member, even if its file is present.

  relationsPath?: string | string[]
  // Relative path(s) to relation file(s). Default: "relations/relations.json"

  sourceDocumentsPath?: string
  // Relative path to source documents folder. Default: "source-documents/"

  sourceDocumentIndex?: SourceDocumentIndexEntry[]
  // Optional explicit index of source documents. When present, implementations
  // may use this for discovery instead of scanning for *.meta.json files.
  // When absent, discovery is by sidecar scan. See Invariant 52.

  relationsChecksums?: RelationsChecksumEntry[]
  // Optional checksums for each relations file declared in relationsPath.
  // Enables fast no-op detection for relation collections during re-import.

  createdAt: ISO8601
  updatedAt?: ISO8601
}
```


###### `PackageRef`

Reference to the package supplying Field and Type definitions for this repository.

Example: the `PackageRef` shape.

When `packageRef` is absent, all Type and Field definitions are expected pre-installed. When `mode` is `"local"`, the singular `packageRef` names the primary package, which always lives at `package/package.json`: `path` is omitted or names that place, and a conforming validator reports any other value with the error `primary-package-path-not-default` (RFC-014 Revision 6, decision b7ce7400). `path` keeps its meaning for `packageRefs` entries, which name sub-packages at their own boundary directories. The primary package at that place must be `mode: "bundled"` and must include all Fields and Types referenced by any Tier 2 Record in the repository (see Invariant 50).


###### The `PackageRef` shape

`PackageRef`, in pseudo-IDL:

```typescript
{
  mode: "local" | "remote"  // renamed from "external" (rfc-decision-c8704763)

  // local: the primary package always lives at package/package.json (RFC-014 Revision 6, decision b7ce7400)
  path?: string           // omitted, or "package/package.json"; any other value is reported (primary-package-path-not-default)

  // remote: definitions are expected pre-installed in the consumer's registry
  packageId?: UUID
  packageName?: string
  packageVersion?: string
}
```


###### `InstanceIndexEntry`

One entry in the manifest instance index.

Example: the `InstanceIndexEntry` shape.

`path` is the authoritative locator. If `typeName` or `title` conflict with the resolved instance file, the file content takes precedence.


###### The `InstanceIndexEntry` shape

`InstanceIndexEntry`, in pseudo-IDL:

```typescript
{
  instanceId: UUID
  tier: 0 | 2             // 0: Note, 2: Record (1 is a retired gap — Tier 1/TypedRecord, rfc-decision-53635966)
  path: string            // relative path from repository root
                          // e.g. "records/decisions/decision-mounting-system.json"

  typeId?: UUID           // Tier 2 only: the Type this Record instantiates
  typeName?: string       // denormalised convenience; not authoritative
  title?: string          // denormalised for display; not authoritative

  checksum?: string       // digest of the instance file: "<algorithm>:<hex>"
                          // e.g. "sha256:4b2c...". Enables fast no-op detection
                          // during re-import without reading file content.
}
```


###### `RelationsChecksumEntry`

One entry in the optional `relationsChecksums` manifest field.

Example: the `RelationsChecksumEntry` shape.


###### The `RelationsChecksumEntry` shape

`RelationsChecksumEntry`, in pseudo-IDL:

```typescript
{
  path: string       // matches an entry in relationsPath
  checksum: string   // digest of the relations file: "<algorithm>:<hex>"
}
```


###### `SourceAnchor`

A lightweight locator for a position within a source document. Used primarily when capturing a repository-local excerpt from a larger mutable source document in a standalone repository.

Example: the `SourceAnchor` shape.


###### The `SourceAnchor` shape

`SourceAnchor`, in pseudo-IDL:

```typescript
{
  kind: "line-range" | "char-range" | "timestamp-range" | "message-id" | "json-pointer" | "custom"
  value: string
  note?: string
}
```


###### Relations storage

Relations are stored as a **JSON object** conforming to the relations-collection schema: a `$schema` key and a `relations` array. A bare JSON array is not a conforming relations file. The default location is `relations/relations.json`. When `relationsPath` is an array of paths, their `relations` arrays are concatenated for resolution. A `relationId` must be unique across all relation files in the repository.


###### Schema conventions

Every JSON file in a repository should declare its schema via a `$schema` key as the first property. This makes the repository self-describing to JSON Schema validators and AI agents without requiring external tooling.

**Canonical schema URLs** (SRS 2.0 structural schemas):

| File type | `$schema` value |
|-----------|----------------|
| `manifest.json` | `https://srs.semanticops.com/schema/2.0/manifest.json` |
| Notes (Tier 0) | `https://srs.semanticops.com/schema/2.0/note.json` |
| Records (Tier 2) | `https://srs.semanticops.com/schema/2.0/record.json` |
| Relations collection | `https://srs.semanticops.com/schema/2.0/relations-collection.json` |
| Source document sidecar | `https://srs.semanticops.com/schema/2.0/source-document-meta.json` |
| Field definition | `https://srs.semanticops.com/schema/2.0/field.json` |
| Type definition | `https://srs.semanticops.com/schema/2.0/type.json` |
| Package | `https://srs.semanticops.com/schema/2.0/package.json` |

**Domain schemas**: A package may supply additional domain schemas that validate type-specific field constraints. These narrow the structural Record schema with `allOf` and are placed in `package/schemas/`. A domain schema's `$id` should follow the pattern `https://srs.semanticops.com/schema/domain/<namespace>/<typeName>/<version>.json`. Records conforming to a specific Type may declare the domain schema `$id` instead of the generic record schema URL.

**Relations collection format**: The relations file must be a JSON object with a `$schema` key and a `relations` array — not a bare array. This ensures the file is self-identifying.

**Offline use**: Conforming implementations are not required to fetch schema files at runtime. The `$schema` key is a documentation and tooling hint, not a live reference. A repository may include a local copy of the structural schemas in a `schemas/` directory at the repository root for offline validation.

**AI comprehension**: The presence of `$schema` in every file allows an AI agent to identify the purpose of any file without reading its full content. Combined with the `instanceIndex` in `manifest.json` and any `aiGuidance` blocks, a repository becomes traversable by an LLM without prior knowledge of its structure.



##### Travelling form

The shape SRS content takes when it leaves the place it was made: a zip archive that is a self-contained snapshot of a repository, a single-file JSON store, or a slice carrying one container's closure as an independently openable archive. The standing test is that anything a repository is allowed to hold must be expressible in the corresponding travelling form — a capability that exists only in place is captivity, not a feature. Round-tripping between forms must lose nothing.

**Notes**: Import is identity-based, never path-based. Same key and same content is a no-op; same key and different content is a conflict to surface, because silent overwrite and silent discard are both non-conformant.

###### archive must include every instance in the authoritative store's…

**Number**: 49

An archive must include every instance discovered by enumerating the repository's authoritative store — the instance set (RFC-038 [R1], [R17]) — not a manifest `instanceIndex`, which is retired (RFC-038 [R2]). An archive missing any enumerated instance file is malformed; a conforming consumer must reject it or surface the missing instances explicitly before processing.


###### archive that includes a Relation containing a SourceReference with…

**Number**: 51

An archive that includes a `Relation` containing a `SourceReference` with `sourceType: "repository-document"` must include that document's sidecar and content file, just as if the reference appeared within an instance. A conforming archiver must scan Relations for `repository-document` references and collect the corresponding source material. An archive missing such material is malformed.


###### Revision history exchange format

**Content**: 
A standard format for exchanging full Revision history between implementations, for cases where the history itself is a first-class interoperability concern. Natural extension of `ext:addressability`. Deferred pending stabilisation of the Container and Relation layers.


###### Instance graph exchange format

**Content**: 
A standard envelope for exchanging a Container together with its full Record set, Relations, and source references. Natural successor to `Package` at the instance layer. Likely shape: `{ container, instances[], relations[], sourceRefs[] }`. Deferred pending stabilisation of `ext:views-l2` and implementation experience.


###### deterministic-ZIP archive production

**Number**: I-105

A conformant archive producer MUST produce deterministic ZIP archives: entries sorted byte-lexicographically by forward-slash-normalised path, `last mod` timestamps fixed at DOS time `0x0000` and DOS date `0x0021` (1980-01-01 00:00:00), compression method Deflate (8) or Store (0) only with consistent per-file choice across invocations, `extra` fields empty, Language encoding flag (bit 11) set to 1.


###### byte-identical archive per implementation across invocations

**Number**: I-106

Given identical repository content, a conformant archive producer MUST produce a byte-for-byte identical `.srs` file across invocations of the same implementation. Cross-implementation byte identity is not guaranteed (I-105 allows implementation-defined Store/Deflate choice). Identical content means identical archive entry paths (forward-slash-normalised) and byte contents; filesystem timestamps, permissions, and host metadata are excluded and MUST NOT influence archive output.


###### reject gzip-compressed .srsj files

**Number**: I-108

A conformant implementation MUST reject a gzip-compressed file presented as a `.srsj` JSON Store. Detection is by content inspection: a file whose first two bytes are `0x1f 0x8b` MUST be treated as gzip-compressed regardless of its filename or MIME type.


###### A container slice closes over the root's childContainerIds descendants and effective members

**Number**: I-151

An RFC-026 container slice MUST include the closure root, its transitive childContainerIds descendants, and the root's effective member set. It MUST preserve declared edges among those Containers and MUST NOT include an unrelated Container solely because its roots or members are subsets of the included instance set.

**Rationale**: RFC-034 [R9] (Change D.3), replacing RFC-026 Change C items 2 and 6. RFC-026's definition, relation, source-document and external-edge closure rules then apply to that member-instance set.


###### The `slice` manifest property

The property `ext:slices` adds to `RepositoryManifest`:

```json
"slice": {
  "origin": { "repositoryId": "<source-uuid>" },
  "spec": { "type": "container", "id": "<containerId-uuid>" },
  "exportedAt": "<ISO-8601>",
  "externalRelationRefs": [
    {
      "relationId": "<uuid>",
      "sourceInstanceId": "<uuid>",
      "targetInstanceId": "<uuid>",
      "relationType": "depends-on"
    }
  ]
}
```


###### `SourceReference` additions

When `ext:repository` is declared, `SourceReference.sourceType` gains the value `"repository-document"`. A reference with `sourceType: "repository-document"` uses `sourceId` to carry the `SourceDocument.documentId`. The content file is located via the matching sidecar in `sourceDocumentsPath`.

`"external-document"` remains valid for documents that are genuinely external to the repository. `"repository-document"` must be used for documents stored within the same repository.

For standalone transcript and chat repositories, the recommended pattern is:

- store the full export or dump as a `SourceDocument`
- cite it using `sourceType: "repository-document"`
- when exact quoted provenance matters and the parent source may change, capture a repository-local excerpt as its own `SourceDocument` and cite the excerpt instead of the mutable parent


###### Archive format

An archive is a self-contained, shareable snapshot of a live repository.

**Format**: ZIP file. Recommended file extension: `.srs`.

**Archive root**: The repository root maps to the ZIP root. `manifest.json` must be at the ZIP root, not inside a subdirectory.

**Self-containment requirements**: A conforming archive must include:
- `manifest.json` and the `.srs` marker
- All instance files referenced in the manifest instance index
- All relation files declared in `relationsPath`
- All source document content files and sidecars referenced by any `SourceReference` within any instance **or Relation** in the archive
- When `PackageRef.mode === "local"`: the full local package

Remote package dependencies (`mode: "remote"`) are declared in `packageRef` and expected pre-installed at the consumer. They are not bundled in the archive.

**Producing an archive:**
1. Verify the manifest instance index is complete and consistent with the filesystem
2. Collect all files per the self-containment requirements above
3. ZIP from the repository root such that `manifest.json` is at the ZIP root
4. Verify the archive contains `manifest.json` at root before publishing

**Consuming an archive:**
1. Unzip to a staging or working location
2. Locate and parse `manifest.json`
3. Read `conformance`; surface any unsupported extensions to the user before proceeding
4. Load all instances via the instance index
5. Load relations from `relationsPath`
6. Resolve `repository-document` source references via `sourceDocumentsPath`

A conforming consumer must not silently discard instances, relations, or source documents present in the archive. Unknown extension content should be preserved and surfaced rather than dropped.

When importing into an existing store, apply the identity-based import rules defined in the next section.


###### Import / re-import semantics

Import operations are **identity-based**, not path- or filename-based. A consumer receiving an archive or syncing a live repository must never create a duplicate object solely because the archive path, filename, or repository directory name differs from what already exists locally.

**Repository identity**

`repositoryId` is the sync key for a repository. If an incoming repository has a `repositoryId` that already exists in the consumer's local store, the operation is a sync/update of that repository — not a new repository alongside it.

**Object-level identity rules**

Each object type has a stable identity key:

| Object | Identity key |
|--------|-------------|
| Note, Record | `instanceId` |
| Relation | `relationId` |
| Source document | `documentId` |
| Field definition | `id` + `version` |
| Type definition | `id` + `version` |
| Package | `packageId` + `packageVersion` |

Resolution rules for each incoming object:

- **Same key, same content** (or matching checksum): **no-op**. Do not write, overwrite, or create a duplicate.
- **Same key, different content** (or mismatched checksum): **conflict**. Surface the conflict explicitly. Silent overwrite is not conformant; silent discard is not conformant.
- **New key**: insert.

**Checksum-assisted comparison**

`InstanceIndexEntry.checksum`, `SourceDocumentIndexEntry.sidecarChecksum`, `SourceDocumentIndexEntry.contentChecksum`, and `relationsChecksums[*].checksum` allow fast no-op detection without reading file content. If an incoming checksum matches the locally stored checksum for the same identity key, the object is unchanged and the import step may skip it without further comparison.

Checksum format: `<algorithm>:<hex-encoded-digest>`. SHA-256 is strongly recommended: `sha256:<64-char-hex>`. The algorithm prefix makes the format self-identifying; other algorithms are permitted when both producer and consumer agree.

When checksums are absent, a conforming importer must compare content directly, or treat every write as idempotent if the implementation does not track prior state.

**Copy semantics**

To create an independent copy of a repository — not a sync — the importer must mint a **new `repositoryId`**. For inner objects, two strategies are valid:

1. **Preserve inner IDs**: the copy carries the same `instanceId`, `relationId`, and `documentId` values as the source. Appropriate for read-only snapshots and archive mirrors.
2. **Mint new inner IDs with lineage**: the copy mints fresh UUIDs and adds `derived-from` Relations from each new instance to the source `instanceId`. Appropriate when the copy will evolve independently.

An importer must not mix strategies within a single copy operation.


###### JSON Store

A single-file, self-contained JSON serialization of a complete SRS repository (`.srsj`), carrying identical semantic content to the filesystem repository layout defined by `ext:repository`. A conforming implementation must be able to convert between the two losslessly.

**Notes**: Preferred over the filesystem layout when portability matters more than per-file inspection: emailing a repository, committing a snapshot as one artifact, or embedding a test fixture.

###### The top-level shape of a `.srsj` file

The top-level keys of a JSON Store file:

```json
{
  "srsj": "1",
  "manifest": { ... },
  "data": {
    "package/package.json": { ... },
    "package/fields/<id>.json": { ... },
    "records/<type>/<slug>.json": { ... },
    "relations/relations.json": { ... }
  }
}
```


###### ext:json-store

**Required for**: any implementation that stores an SRS repository as a single portable JSON file.

**Depends on**: `ext:repository`

Defines the **SRS JSON Store format** (`.srsj`): a single-file, self-contained serialization of a complete SRS repository. The JSON Store is an alternative to the filesystem layout defined by `ext:repository`. Both formats carry identical semantic content; an implementation must be able to convert between them losslessly.

###### Bundled readme

A package bundle and a `.srsj` archive MAY carry one readme as `readme`, an object with exactly two required string properties, `path` and `content` (RFC-045 [R2]). `path` is the file's actual path within the artifact, relative to the package directory in a bundle and to the repository root in a `.srsj`; `content` is the file's bytes decoded as UTF-8 with no other change, and MUST consist only of Unicode scalar values. A producer MUST NOT set `readme` from a file whose bytes are not valid UTF-8, from a symbolic link, or from a file reached through a symbolic link, and MUST record a `path` that satisfies the path rules below. The spec does not require a readme, name one, or say how a producer chooses it: which file is the readme is a tooling convention.

The content is opaque (RFC-045 [R1]). An implementation MUST NOT derive validity, identity, lifecycle state, relations, membership, ordering or any other model fact from it, MUST NOT validate it as Markdown or any other format, and MUST NOT compare it with any record, `description` or identity record. The only checks it MAY make on `content` are the content rule, the byte comparison of the write rule, and an implementation-defined size limit, whose violation it MUST report as `readme-invalid` and never handle by silently dropping the readme. A travelling form without `readme` is conformant, and an implementation MUST NOT report the absence of a readme as an error or a warning.

Keeping it (RFC-045 [R5]). An implementation that reads a package bundle or `.srsj` carrying a valid `readme` and writes a travelling form of the same artifact from it (a re-export or re-pack, any rewrite by an upgrade or migration, or a conversion from `.srsj` to `.srs`) MUST carry the readme with `path` and `content` unchanged, unless the user explicitly instructs it to remove or replace the readme. In a `.srs` the readme is carried as a regular-file entry at `path`. A new artifact made from part of one (an RFC-003 subset export, an RFC-026 slice) is not the same artifact. A `.srs` marks no readme, so a readme file in one is ordinary application content, preserved by RFC-038 [R10].

Where the path may point, and what happens to an invalid readme: see Bundled readme path rules. How it is written out: see Bundled readme write rule.

###### Bundled readme path rules

A `readme.path` MUST be non-empty, MUST use `/` as separator, MUST NOT begin with `/`, MUST NOT contain `\`, `:` or any character U+0000 to U+001F or U+007F, and MUST NOT contain an empty, `.` or `..` segment or a segment ending in `.` or a space. In a package bundle it MUST NOT be `package.json`. In a `.srsj` it MUST NOT be `manifest.json` or `.srs`, MUST NOT equal, lie inside, or be a proper ancestor of a key of `data`, and MUST NOT equal or lie inside `records`, `notes`, `typed-records`, `relations`, `containers`, the envelope manifest's `sourceDocumentsPath` (`source-documents` when absent) or its `changelogPath` when present (each compared after removing a leading `./` and any trailing `/`), or any local package root (the root itself when `package.json` is a key of `data`; every directory `D` such that `D/package.json` is a key of `data`). These exclusions are compared ASCII-case-insensitively; there is no Unicode normalisation. A path inside `.srs/` is allowed. The rules are checked by implementations, not by the JSON Schema, so a schema-valid form can still carry an invalid readme. (RFC-045 [R4])

A `readme` that violates the path rules, the content rule (where the implementation's JSON parser accepts the document at all) or an implementation's size limit MUST be reported as an error with code `readme-invalid`, naming the travelling form, the `path` value and the rule broken; it MUST NOT be written anywhere and MUST NOT be carried into any travelling form written from this one; and the load, unpack or rewrite MUST otherwise proceed.


###### Bundled readme write rule

An implementation that writes a carried readme out, to a file system or as a `.srs` archive, MUST NOT write any file it generates on its own account (a marker placeholder, a scaffold) at the readme's `path`. On a file system it MUST write the readme after every other carried file of the same operation, creating missing parent directories, and MUST NOT write it over any existing file or directory, nor through a symbolic link at any component of `path`, unless the user explicitly instructs it to replace that file (and never through a symbolic link). When a component of the path is a symbolic link, or, absent such an instruction, an entry exists at the target path and is not a regular file whose bytes equal the UTF-8 encoding of `content`, or the readme cannot be written there for any other reason, it MUST leave what is there unmodified, MUST report a warning with code `readme-write-conflict` naming the path, and MUST complete the rest of the operation. (RFC-045 [R6])




###### Purpose and trade-offs

The JSON Store is valuable when portability matters more than human readability of individual files: emailing a repository, committing a snapshot to version control as a single artifact, embedding a repository in a test fixture, or transferring between systems without ZIP tooling.

The filesystem layout (`ext:repository`) is preferred when independent inspection of individual records, partial checkout, or per-file storage history is valuable.


###### File format

A `.srsj` file is a pretty-printed UTF-8 JSON object with the following top-level structure:

Example: the top-level shape of a `.srsj` file.

| Field | Type | Description |
|---|---|---|
| `srsj` | string | Format version. Current value: `"1"`. Implementations must reject files with unrecognised versions. |
| `manifest` | object | The `RepositoryManifest` object as defined by `ext:repository`. There is no `manifest.instanceIndex`; it is retired (RFC-038 [R2]). The `data` object's own contents are the authoritative instance set (RFC-038 [R1]), the root container included: the manifest names it by `rootContainerId`, and it is stored at `containers/<containerId>/` like every other container (RFC-052): a `container.json` head and one `entries/<instanceId>.json` file per member (RFC-051). |
| `data` | object | Flat key-value store. Keys are forward-slash-normalised relative paths as they would appear in a filesystem repository. Values are the parsed JSON content of each file. |

The `.srsj` extension is conventional; an implementation may accept any filename. The extension must not be used as an authoritative indicator of format — implementations must inspect the `srsj` field to confirm the format and version.


###### Path conventions in `data`

Keys in `data` follow the same relative-path conventions as `ext:repository`:

- `package/package.json` — package index
- `package/fields/<filename>.json` — field definitions
- `package/types/<filename>.json` — type definitions
- `package/views/<filename>.json` — view definitions
- `records/<subfolder>/<filename>.json` — Tier 2 Record instances
- `notes/<filename>.json` — Tier 0 Note instances
- `relations/<filename>.json` — relation collections

There is no `instanceIndex` in `manifest`; it is retired (RFC-038 [R2]). The authoritative list of members is the `data` object's own contents — the tree-authoritative store, enumerated the same way as a filesystem repository (RFC-038 [R1]).


###### Conformance requirements

1. A conforming producer must write every instance in the repository's authoritative instance set (RFC-038 [R1]) as an entry in `data` under its path.
2. A conforming producer must write all relation files declared in `manifest.relationsPath` as entries in `data`.
3. A conforming producer must write the local package under `package/package.json` when `packageRef.mode === "local"`.
4. A conforming consumer must reject a `.srsj` file whose `srsj` value is not a recognised version string.
5. A conforming consumer must apply the same identity-based import rules as `ext:repository` when loading a `.srsj` file into an existing store.
6. A conforming implementation must be able to round-trip a repository between the JSON Store format and the filesystem layout without data loss.


###### Source documents

Binary source document content is not included in the JSON Store. An implementation converting from a filesystem repository to `.srsj` must omit source document content files and should surface the omission to the user. Source document sidecars (`.meta.json`) may be included in `data` if they are pure JSON; their content files must not be.


###### Interoperability

A `.srsj` file is semantically equivalent to the `.srs` ZIP archive defined by `ext:repository`, with the following differences:

| | `.srsj` JSON Store | `.srs` ZIP Archive |
|---|---|---|
| Format | Single JSON file | ZIP of directory tree |
| Manifest location | Top-level `manifest` key | `manifest.json` at ZIP root |
| Instance storage | Embedded in `data` object | Individual files in ZIP |
| Source document content | Not included | Included as files |
| Primary use | Tooling, fixtures, snapshots | Sharing, export, long-term storage |



###### ext:slices

**Required for**: implementations that export a subset of a repository as a standalone, independently openable `.srs` archive (a *slice*).

A container slice carries the records reachable from a container's membership, their type and field definitions, intra-slice relations, and referenced source documents. It is a valid `.srs` archive in the RFC-017 format — any SRS tool can open, validate, and render it.


###### Scope

`ext:slices` defines **container-membership closure only**. A *package export* — distributing a package's Type/Field definitions as a `package-bundle.json` — is a different artifact class (RFC-003) and is not a slice. Record-level closure (an arbitrary set of records) is deferred to a future RFC.


###### Manifest extensions (`ext:slices`)

When `ext:slices` is declared in a slice archive's `manifest.declaredExtensions`, `RepositoryManifest` gains one optional property:

Example: the `slice` manifest property.

| Field | Type | Required | Description |
|---|---|---|---|
| `origin.repositoryId` | `string (uuid)` | yes | `repositoryId` of the source repository this slice was exported from. |
| `spec.type` | `string` | yes | Closure rule. Currently only `"container"` is defined. |
| `spec.id` | `string (uuid)` | yes | The `containerId` that scoped the slice, present in the source repository's container set (RFC-038 [R1]; the manifest's `containerIndex` is retired, RFC-038 [R2]; I-152). |
| `exportedAt` | `string (date-time)` | yes | ISO-8601 timestamp of when the slice was produced. |
| `externalRelationRefs` | `array` | no | Relations cut at export because exactly one endpoint fell outside the closure. Provenance only — not a validation error. |

The slice archive's `manifest.repositoryId` MUST be a **new UUID** distinct from `slice.origin.repositoryId`; the archive is a standalone artifact.


###### Container-membership closure

The closure root is the container identified by `spec.id`. The slice includes (I-151, RFC-034 [R9]): (1) `manifest.rootContainerId` naming the closure-root container, which is carried at `containers/<containerId>/` (RFC-052; a head and one entry file per member, RFC-051); (2) the root container's effective membership, meaning the `instanceId` values of its `memberInstanceIds` entries, read flat and ignoring `depth` (RFC-043 [R3]), recursively through the containers declared in `childContainerIds`; (3) every package the slice uses, whole and unchanged (see Slice package closure; RFC-026 [R15]); (4) all relations with both endpoints inside the included set; (5) all source-document sidecar entries (RFC-038 [R25], amending RFC-017 [R2]/[R12]; I-102/I-112; not a manifest `sourceDocumentIndex`, retired per RFC-038 [R2]) and content files referenced by included instances or by included relations' `sourceRefs`; (6) the closure-root container and every container reachable from it through `childContainerIds`, with those declared child edges preserved. An unrelated container is not included on the strength of its members happening to be subsets of the included set; that pre-RFC-034 subset rule is replaced.

Closure and membership read the `instanceId` values of `memberInstanceIds` entries flat, ignoring `depth` ([R3]); `rootInstanceIds` is removed ([R4]). A `containerId` filter and a slice use that one definition ([R18]); a slice keeps in every contained container the entries for the included records and drops each excluded record's entry by the promoting removal ([R7], [R18]).

The closure root becomes the slice's root container, so RFC-043 [R2]'s root rule applies to it. At revision 8 and later, when the closure root's `identityInstanceId` entry is at a depth above 0 or has descendants, export MUST be refused before anything is written, with the error `slice-root-identity-invalid` naming the container, the entry and the reason. The outline and `identityInstanceId` are never rewritten to fit (RFC-026 [R16]).

A Container that is not the closure root or one of its declared `childContainerIds` descendants is never carried, whatever its entries. An empty Container therefore cannot join a slice through a subset test that it passes vacuously (RFC-026 Revision 9 spec finding). A declared descendant with no entries is carried with its edge (RFC-034 [R7], I-151).

###### Slice package closure

A container slice carries every package of the source's package set that it uses, whole and unchanged: the same files at the same path relative to the repository root, with the same `id` and `version`, never pruned, merged or re-identified (RFC-026 [R15]). A package it does not use is not carried.

The used set is computed in the source's effective package set (the RFC-014 union, with the RFC-029 core package). The source's primary package is always used. The seeds are each included record's Type, and the RelationTypeDefinition each included relation's `relationType` key resolves to. The relation-type key is KEYED, but it is followed here because an unresolved relation type is a validation error (RFC-005). Each seed is followed through the PINNED and LINEAGE reference sites of the Package export reference sites table (RFC-003), transitively, and every package listing a reached definition is used. Then, until nothing is added: every definition of every used package is followed the same way; and for each RFC-044 `packageDependencies` entry of a used package, every source package with that `packageId` whose `version` satisfies the entry is used. A Container's `tags` are KEYED and are not followed.

A used `remote` package reference is carried as the same reference. The core package is never carried (Invariant 85). The slice manifest's `packageRef`/`packageRefs` list exactly the carried packages, unchanged and in the source's order; with none, it carries neither. A requirement the source does not satisfy stays unsatisfied, with the same warning. A reference that resolves in no source package is not an export failure; it stays unresolved, as in the source. The exporter MUST refuse and write nothing, with `slice-root-level-package-unsupported`, when a local package's directory is the repository root. It likewise refuses and writes nothing (RFC-026 [R18]) with `slice-definition-identity-conflict` when two carried source packages hold different definitions under the same `id` and `version` (an identity conflict, fatal under `rfc-decision-cce3c00e`), and with `slice-package-outside-repository` when a carried local package's path resolves outside the repository root, which an archive cannot hold at the same path (RFC-017).



###### Dangling-edge policy

Cross-boundary relations between two local endpoints MUST NOT appear in the slice's relations collection. They MUST be recorded in `slice.externalRelationRefs[]` with `relationId`, `sourceInstanceId`, `targetInstanceId`, and `relationType`. A non-empty list is provenance data, not a validation error. The `relationType` value in `externalRelationRefs` entries is NOT subject to RFC-005 definition-lookup in the slice archive. A relation with an endpoint in another repository (RFC-062) is never recorded in `externalRelationRefs`: it is carried whole when its local endpoint is in the slice, and omitted otherwise (RFC-062 [R11]).


###### Validation relaxations

An RFC-026-aware validator MUST NOT treat the following as errors when a `slice` block is present: `externalRelationRefs` UUIDs absent from the repository's tree-authoritative instance enumeration (RFC-038 [R1], not a manifest `instanceIndex`, retired per RFC-038 [R2]; I-153); absence of source packages the slice does not carry (RFC-026 [R15]), which is not reported; an incomplete container enumeration (not a manifest `containerIndex`, retired per RFC-038 [R2]; I-152); tombstoned source document entries with absent content files. Carrying packages whole makes two diagnostic classes expected absences, a slice's root identity record makes a third, and a root member that anchors no container makes a fourth: all four MUST be reported at severity info, not warning or error (RFC-026 [R17], Change E item 5). They are a Composition section source naming a Container that is not in the slice, a Composition whose `rootTypeRefs` match no Container anchor in the slice, Invariant I-81 (the root identity record is not a `purpose` record), because a slice says what it is through its identity record, and Invariant I-82 (a root container member that anchors no container, as a document-state or comment member of a content slice does), because a slice is a bundle (Revision 10, owner ruling 2026-10-05). Every other diagnostic keeps its severity. Dangling edges in the relations collection, unresolvable `typeId`/`fieldId` references, any unresolved reference from one carried definition to another, and instance schema validation errors remain errors regardless of slice status.


###### Slice closure boundary resolves against the container set

**Number**: I-152

`slice.spec.id` MUST identify a `containerId` present in the repository's tree-authoritative container enumeration (RFC-038 [R1]), not a manifest `containerIndex`, which is retired (RFC-038 [R2]). A validator applying the RFC-026 Change E relaxations MUST NOT require that enumeration to be complete for a partial slice's included sub-containers, and MUST NOT treat that incompleteness as an error. (RFC-026 [R5] (a), Change E item 3, amended by RFC-038 [R25].)


###### Slice relation-endpoint tests resolve against the instance set

**Number**: I-153

A conformant slice producer MUST NOT place a relation in the archive's relations collection when its `sourceInstanceId` or `targetInstanceId` is absent from the repository's tree-authoritative instance enumeration (RFC-038 [R1]), not a manifest `instanceIndex`, which is retired (RFC-038 [R2]); such relations belong in `slice.externalRelationRefs[]` instead. A validator applying the RFC-026 Change E relaxations MUST NOT treat an `externalRelationRefs` UUID absent from that enumeration as an error. (RFC-026 [R6], Change E item 1, amended by RFC-038 [R25].) A relation with an endpoint in another repository is decided by RFC-062 [R11] instead: carried whole when its local endpoint is in the instance set, omitted otherwise, never recorded in `externalRelationRefs`.



##### Source documents

A `SourceDocument` records one piece of raw material a Record refers to but does not itself carry: a `documentId`, a `contentPath`, and a `.meta.json` sidecar with its provenance (title, media type, checksum) and where in a Tier 2 Record's content it was used, via a `SourceAnchor`. It lives under `sourceDocumentsPath` (default `source-documents/`); the sidecar sits in the same directory as its content file, and `contentPath` may name a subdirectory beneath that root but never escape it.

An `attachment_policy` record, at most one per repository, bounds how many of these a single Record may reference and how large each may be; a repository that declares no policy uses the built-in defaults. `RepositoryManifest.sourceDocumentIndex` lists every one by path and checksum (`SourceDocumentIndexEntry`), the same map-versus-tree relationship instance files have: the tree on disk is authoritative, the index is a validated cross-check.

###### `SourceDocument`

A raw source document stored within the repository. Source documents are source material — transcripts, recordings, founding documents, email threads — that Records cite via `SourceReference`. They are not SRS instances and do not appear in the instance index.

Example: the `SourceDocument` shape.

Each source document is stored as a content file paired with a metadata sidecar in `source-documents/`:

Example: a source document and its sidecar.

The content file and sidecar share the same filename stem. `contentPath` in the sidecar is the content filename (including extension), making the pair resolvable by scanning for `.meta.json` files without requiring the content extension to be derivable from the `documentId`.

Source documents may themselves be excerpts. This supports manual, one-off chunking for provenance when the underlying source is large, awkward to cite precisely, or not guaranteed to remain immutable. An excerpt is still just a `SourceDocument`: it lives in `source-documents/`, has its own `documentId`, and is cited via `sourceType: "repository-document"` like any other repository-local source.

When `excerpt` is present, the content file is the frozen captured snippet. `excerpt.sourceDocumentId` identifies the repository-local parent source document it was taken from, and `excerpt.anchor` records where it came from using a lightweight locator such as a line range, message ID, timestamp range, or JSON Pointer. `sourceChecksumAtCapture`, when present, records the parent content digest at extraction time to preserve provenance even if the parent source later changes.


###### The `SourceDocument` shape

`SourceDocument`, in pseudo-IDL:

```typescript
{
  documentId: UUID

  title?: string
  description?: string

  contentType: string        // MIME type, e.g. "text/plain", "audio/mp4", "application/pdf"
  encoding?: string          // e.g. "utf-8"; meaningful for text content types
  language?: string          // BCP 47 language tag, e.g. "en-GB"
  date?: string              // ISO 8601 date; when the source material itself was produced or recorded

  contentPath: string        // filename of the content file, relative to source-documents/

  processingNote?: string
  // Free-form note about how this document was produced or processed.
  // e.g. "auto-transcribed via speech-to-text; transcript not reviewed"

  excerpt?: {
    sourceDocumentId: UUID         // repository-local parent source document, when this file is an excerpt
    anchor?: SourceAnchor          // where the excerpt came from in the parent source, if known
    capturedAt?: ISO8601           // when the excerpt was extracted
    capturedBy?: string            // who or what extracted it
    sourceChecksumAtCapture?: string
    // optional checksum of the parent source content as it existed when the excerpt was captured
  }

  createdAt: ISO8601
  importedAt?: ISO8601
  meta?: Record<string, unknown>
}
```


###### A source document and its sidecar

The content file and its metadata sidecar, sharing one filename stem:

```
source-documents/
  <stem>.<ext>               ← the content file (text, audio, PDF, etc.)
  <stem>.meta.json           ← SourceDocument metadata record (sidecar)
```


###### `SourceDocumentIndexEntry`

One entry in the optional `sourceDocumentIndex`.

Example: the `SourceDocumentIndexEntry` shape.

When `sourceDocumentIndex` is present, every entry must correspond to a valid sidecar that satisfies Invariant 52. The index does not replace sidecar resolution; consumers must still parse the sidecar to obtain the full `SourceDocument` record.


###### The `SourceDocumentIndexEntry` shape

`SourceDocumentIndexEntry`, in pseudo-IDL:

```typescript
{
  documentId: UUID          // matches SourceDocument.documentId in the sidecar
  sidecarPath: string       // relative path from sourceDocumentsPath to the .meta.json sidecar
  contentPath: string       // relative path from sourceDocumentsPath to the content file
  title?: string            // denormalised for display; not authoritative

  sidecarChecksum?: string  // digest of the .meta.json sidecar: "<algorithm>:<hex>"
  contentChecksum?: string  // digest of the content file: "<algorithm>:<hex>"
}
```



##### Repository mutability and semantic evolution

SRS repositories may evolve over time. Mutation policy is tiered:

- Notes may be edited in place; `updatedAt` advances when the file's semantic content changes.
- Tier 2 Records may receive non-semantic corrections in place; `updatedAt` advances.
- Semantic changes to Tier 2 Records create a new Record linked to the prior Record by `refines` or `supersedes`.

Storage history does not replace semantic history. A filesystem backup, archive timestamp, or application log may prove that a JSON file changed, but SRS Relations express what the change means. A conforming repository implementation must not treat storage history as a substitute for `supersedes`, `refines`, `derived-from`, lifecycle state, or object timestamps.



#### Protocol

An epistemically ordered process for building a good Record through structured conversation: named stages, each with the question it answers, the understanding it builds, how to tell it is sufficient, and which Record fields it feeds. Stages declare epistemic dependencies on other stages, and not an ordering: a stage may run when what it needs is established, regardless of where it sits in the declared sequence. Protocols range from loose ones that produce open material to tight ones converging on a specific Record type, and the output of a loose one is the input context for a tighter one.

**Notes**: A Protocol is a package definition, not an instance. It is an epistemic concern, deliberately separated from presentation: the logic that guides a session was removed from views and lives here.

##### Every stageId in ProtocolStage.dependsOn[] must reference a stageId…

**Number**: 29

Every `stageId` in `ProtocolStage.dependsOn[]` must reference a `stageId` declared in the enclosing `Protocol.stages[]`. A stage may not declare a dependency on itself.


##### Every fieldId in ProtocolStage.contributesTo[] must reference a…

**Number**: 30

Every `fieldId` in `ProtocolStage.contributesTo[]` must reference a `fieldId` that appears in the stage's own `outputType`'s effective field list (when `outputType` is declared), or in `Protocol.targetType`'s effective field list (when `outputType` is absent). A single stage must not contribute to both its own `outputType` and the enclosing `Protocol.targetType`. When neither `outputType` nor `Protocol.targetType` is declared, `contributesTo` must be empty.


##### For every pair of stages A and B within a Protocol where B.dependsOn…

**Number**: 31

For every pair of stages A and B within a `Protocol` where B.dependsOn includes A.stageId, B.order must be greater than A.order. `order` is the declared composition order of the stages — structure, not presentation; it provides the render default. Execution sequence is determined by `dependsOn` resolution. The two must not contradict each other.


##### Why Protocol replaces TemplateFacilitationStep

**Content**: 
`TemplateFacilitationStep` in v1 was field-ordering with AI guidance attached. It could specify which fields to present in which order, with optional framing. This was sufficient for a linear form-filling workflow.

But the process of building a quality Record through group deliberation is not a form-filling workflow. It is an epistemically ordered process: you cannot meaningfully evaluate options before you have articulated criteria; you cannot propose a course of action before you have characterised the problem.

Protocol stages have:
- `dependsOn` — explicit epistemic dependencies, not just ordering. A stage may not proceed until its dependencies are sufficient.
- `completionCriteria` — how to know a stage is adequate to proceed.
- `outputType` — a stage may produce its own intermediate Record, not just fill fields in the final one.
- `question` — the core epistemic question this stage answers.

The distinction is between a View (which fields to show, in what order, for presentation purposes) and a Protocol (how to build understanding epistemically, stage by stage). These are separate concerns. Collapsing them into one construct produced a type that was adequate for neither.

A Record is the *compressed output* of a Protocol run. The Protocol is the process that produced the understanding; the Record is what that understanding looks like expressed in the standard vocabulary.


##### Protocol chaining and provenance traces

**Content**: 
Loose Protocols produce open material. Tight Protocols converge on a specific Record. The output of one Protocol is the input context for the next.

Example chain for a governance decision:
```
Brain Dump Protocol → unstructured Notes
Decomposition Protocol → component Notes (derived-from Brain Dump Notes)
Options Analysis Protocol → Options Analysis Record (derived-from Decomposition Notes)
Decision Protocol → Decision Record (derived-from Options Analysis Record)
```

When a Decision Record is challenged, you can traverse back through the full chain: Decision ← Options Analysis ← Decomposition ← Brain Dump ← transcript chunks. The quality of the final Record is auditable because every stage of the process left addressable artefacts.

With `ext:addressability`, each stage's conversation chunks carry the `AttentionState` at the time they were produced. "What was being discussed when the options were evaluated?" is a queryable question.


##### Protocol loose-to-tight spectrum

**Content**: 
The spectrum from loose to tight is not a quality ranking — it is a fitness question. A Brain Dump Protocol is the right tool when the problem space is not yet understood. A Decision Protocol is the right tool when the group is ready to converge. Starting with a tight Protocol before the problem is decomposed produces poor output because the epistemic prerequisites are not met.

The `dependsOn` field on `ProtocolStage` makes this explicit. A stage that depends on decomposition results cannot run before those results exist. This is not just sequencing — it is a statement about what understanding is required before the next stage is meaningful.


##### Session

**Content**: 
A live collaborative process model with real-time facilitation, AI assistance, and collaborative editing. A Session produces or enriches Records but does not own them. Session-level Protocol management (tracking active stage, managing participant attention) is a natural successor to `ext:protocol` and `ext:addressability`. Deferred pending implementation experience.


##### The `FieldRef` shape

`FieldRef`, in pseudo-IDL:

```typescript
{
  fieldId: UUID
  typeId?: UUID    // which Type this Field appears in
}
```


##### The `ProtocolStage` shape

`ProtocolStage`, in pseudo-IDL:

```typescript
{
  stageId: string       // stable key within this Protocol
  name: string          // short, human-readable stage name (e.g. "Background", "Key requirements")
  order: integer        // min: 0; declared composition order of the stages — see note below
  purpose?: string      // what understanding this stage builds
  question?: string     // the core question this stage answers
  dependsOn: string[]   // stageId values; epistemic dependencies, not just ordering
  completionCriteria?: string  // how to know this stage is sufficient to proceed
  contributesTo?: FieldRef[]   // which Record Fields this stage feeds
  outputType?: UUID            // LINEAGE reference (rfc-decision-c8704763) to the Type this stage
                                // produces its own intermediate Record as; the effective
                                // package set resolves it. typeVersion is dropped — version-
                                // optional hybrids are forbidden.
  aiGuidance?: AiGuidance       // the closed, structured guidance object used everywhere else in
                                // the model (purpose/extraction/negativeGuidance/examples) — not a
                                // plain string (rfc-decision, srs#379: structured over serialised).
}
```


##### The `Protocol` shape

`Protocol`, in pseudo-IDL:

```typescript
{
  id: UUID
  namespace: string
  name: string
  version: integer   // min: 1

  description?: string

  targetType: UUID | ""
  // The Record type this Protocol produces — a LINEAGE reference (bare UUID;
  // rfc-decision-c8704763), never the canonical namespace/name@version form (that is
  // DISPLAY-only and is never stored). Empty string for loose / exploratory Protocols
  // (Brain Dump, Decomposition) whose output is input context for a tighter Protocol.

  stages: ProtocolStage[]

  tags?: string[]
  createdAt: ISO8601
}
```


##### A Protocol chain for a governance decision

Three Protocols in sequence, from brain dump to Decision Record. Non-normative:

```
Brain Dump Protocol (loose, no targetType)
  → AttentionState: { containerId: C1 }
  → Produces: Note N1 (unstructured brainstorm)

Decomposition Protocol (loose, targetType: Component)
  → AttentionState: { containerId: C1, recordId: N1 }
  → Produces: Notes N2, N3, N4  [derived-from N1]

Decision Protocol (tight, targetType: Decision)
  → AttentionState: { containerId: C1, protocolRunId: R1, stageId: "criteria" }
  → Stage "criteria" produces: Options Analysis Record R-OA  [derived-from N2, N3]
  → Stage "decision" produces: Decision Record R-D           [derived-from R-OA]

Conversation chunks produced during Decision stage:
  chunk-42: { AttentionState: { containerId: C1, recordId: R-OA, fieldId: F-criteria, ... } }
  chunk-43: { AttentionState: { containerId: C1, recordId: R-D, fieldId: F-outcome, ... } }

Context query for R-D / F-outcome:
  → Field aiGuidance from Decision Type + outcome Field
  → Current value for F-outcome
  → Chunks tagged with { recordId: R-D, fieldId: F-outcome } — chunk-43
  → Chunks tagged with { recordId: R-D } — broader session context
  → Related Records via Relations — R-OA via derived-from
```


##### ext:protocol

**Required for**: facilitation tools, structured deliberation, any implementation that guides users through epistemic stages.

Replaces TemplateFacilitationStep from v1. Protocol is epistemically richer: stages have explicit dependencies, completion criteria, and may produce intermediate Records.


##### `FieldRef`

A reference to a Field within a Type.

Example: the `FieldRef` shape.


##### `ProtocolStage`

A named stage in a Protocol. Stages have epistemic dependencies (`dependsOn`) — not just ordering. A stage may only proceed when its dependencies are sufficient.

Example: the `ProtocolStage` shape.

**`order` vs `dependsOn`:** `order` is the declared composition order of the stages — structure, not presentation (RFC-015's layering table now states this explicitly as its own row: composition order is structure; display order is presentation; sequence is assertion). It provides the render default for how stages are shown in a UI or facilitation guide; a View may override for display. Execution sequence is determined by `dependsOn` resolution: a stage runs when all its declared dependencies are satisfied, regardless of its `order` value. Authors must ensure `order` is consistent with the partial order implied by `dependsOn` (i.e. a stage's `order` value should be greater than the `order` of any stage it depends on). See Invariant 31.


##### `Protocol`

An epistemically ordered process for building quality Records through structured conversation or facilitation. A Protocol is a package definition (declared in `package.json`'s `protocols` array, stored under the package's `protocols/` subtree) — not an instance Record.

Example: the `Protocol` shape.

**Property names are unprefixed** (`id`, not `protocolId`; `stages`, not `protocolStages`; and so on) — the same convention every other package-declared definition entity uses (Type, Field, Vocabulary, Lifecycle, RelationTypeDefinition, Theme, Blueprint all reuse the shared `id`/`namespace`/`name`/`version`/`description`/`createdAt` fields unprefixed). An earlier owed-schema pass (`docs/schema/2.0/protocol.json`, #297/#378) had shipped a `protocol`-prefixed shape matching the implementation of the day; a decision record ruled the unprefixed shape canonical (srs#379) and the schema now matches this prose. The implementation-side rename (the Rust `Protocol`/`ProtocolStage` structs, the CLI, and one still-vendored example corpus) is a tracked follow-up, staged like any other rename (rfc-decision-628cf6c4) — this prose and the schema describe the ruled target shape, not necessarily every artifact's current byte-for-byte content.

**The Protocol spectrum:**

```
Loose                                                    Tight
─────────────────────────────────────────────────────────────
Brain Dump → Decomposition → Options Analysis → Decision
```

Loose Protocols produce open material. Tight Protocols converge on a specific Record type. The output of a loose Protocol is the input context for something tighter.

**Generic Protocols** (reusable across domains):
- Brain Dump — externalise all thinking without constraint
- Decomposition — identify major components from raw material
- Review — what is established, what is still open
- Prioritisation — which components to resolve first

**Domain-specific Protocols** (target a specific Record type):
- Decision — context → criteria → options → evaluation → decision
- Proposal — problem → solution shape → constraints → proposal

**Protocol chaining and provenance**: The output of one Protocol is the input context for the next. This derivation chain is traceable through `derived-from` Relations, making the quality and history of the final Record auditable.

**Non-normative example — Protocol chain for a governance decision:**

Example: a Protocol chain for a governance decision.

The final Decision Record is auditable because every Protocol stage left addressable artefacts. The quality of the outcome is traceable to the conversation that produced it.

Views (`ext:views-l1`) no longer contain facilitation logic. A View is a presentation concern; a Protocol is an epistemic one.



#### Registry

One catalog of entries by kind, each mapping an identity to a locator: published definition packages (`package`) and the repositories an implementation may reach (`repository`), RFC-049. For resolving an Address, the operator who loads a registry vouches for its entries, and an implementation uses one registry; for discovery, a consumer may index several catalogs.

##### The `RegistryEntry` shape

Kind `package`, in pseudo-IDL. Before RFC-049 this was the only entry, and its optional `downloadUrl` is now `locator`:

```typescript
{
  kind: "package"
  locator: { mode: "remote", url: string } | { mode: "local", path: string }
  packageId: UUID           // identity, with packageVersion
  packageVersion: string
  packageName: string       // display; lookup by it is discovery
  publisher: string
  publishedAt: ISO8601
  fieldCount: integer       // min: 0
  typeCount: integer        // min: 0
  label?: string
  description?: string
  homepage?: string
  tags?: string[]
  viewCount?: integer
  schemaCount?: integer
  protocolCount?: integer
  relationTypeCount?: integer
  checksum?: string         // SHA-256 hex digest for integrity verification
}
```


##### The `Registry` shape

Only `entries` is required (RFC-049).

```typescript
{
  entries: RegistryEntry[]    // required; may be empty
  registryRevision?: integer  // the registry's own shape counter; this shape is 1
  schemaVersion?: string
  registryId?: UUID           // inert metadata; nothing resolves by it
  registryName?: string
  catalogVersion?: string     // the catalog's own version (semver)
  updatedAt?: ISO8601
  homepage?: string
  // the top level is closed (rfc-decision-2e0cd70a); a writer still keeps unknown top-level properties on rewrite ([R9])
}
```


##### `RegistryEntry`

One entry in a registry (RFC-049). Every entry states its `kind`, carries the identity fields its kind defines, a `locator` in the charter's LOCATOR shape (`{mode: "local", path}` or `{mode: "remote", url}`; a registry carries no artifacts, so `bundled` is not valid), and an optional display-only `label`. A relative `path` resolves against the directory holding the registry. The kinds are `package` (identity `packageId` and `packageVersion`) and `repository` (identity `id`). Other fields are kept on rewrite and never used.

Example: the `RegistryEntry` shape (`package` kind).


##### `Registry`

Entries by kind, held in one document outside everything it lists (RFC-049).

Example: the `Registry` shape.

`entries` is required; every other document field is optional and nothing resolves by any of them. A published catalog fills in its name, version and update time; an operator's own list of repositories carries entries only. The document carries its own generation counter, `registryRevision`: this shape is 1, and an unstamped catalog is 0 and is migrated on read.

The operator who loads a registry vouches for its entries. That is the registry's only authority, and the operator's `readOnly` flag on a repository entry is its only write control. Several catalogs may coexist, and a consumer may index several for discovery; for resolution an implementation uses exactly one registry. Lookup by a label or display name is discovery and returns every match; resolving goes by identity only. Failure is per entry. Schema: `docs/schema/2.0/registry.json`.


##### `repository` registry entry

One repository an implementation may resolve into and route writes to (RFC-049). Its identity is `id`, the repository's `manifest.repositoryId`; its locator leads to the repository (`local` path, relative to the registry file, or `remote` URL such as an HTTP or MCP endpoint). The `repository` entries that load form the implementation's boundary. Before reading or writing through an entry, the implementation verifies that the repository reached reports the entry's `id`.

`readOnly: true` is the operator's statement that this server never writes to that repository, for example a local copy of an external reference repository. It binds the implementation that loads the registry; absent, the server does not refuse on its own account, which grants nothing the target or its transport refuses, and an implementation MAY treat every `remote` entry as read-only. A clone keeps its source's id, so at most one copy of a repository can be in a boundary: two entries with one identity both fail.

`onDemand: true` is the operator's statement that the repository at this locator is expected to be away some of the time, for example a personal repository served only while its owner has it open. When the locator can be reached but leads to no repository, or to one with a different id, such an entry resolves as `repository-absent`, where any other entry resolves as `locator-unusable` or `id-mismatch` ([R18]). A routed write to an absent repository is refused with `repository-absent` ([R19]). Like `readOnly` it is a fact about the operator's entry, never about the repository.

Example: a registry of repositories.


##### A registry of repositories

One MCP server's own list: two working repositories and a read-only copy of an external reference repository (RFC-049).

```json
{
  "entries": [
    { "id": "0b6f3c2e-5d1a-4f7b-9c8e-2a4d6e8f0a1b", "kind": "repository", "label": "essays", "locator": { "mode": "local", "path": "../essays" } },
    { "id": "4172fada-bc3e-4d2f-8a1b-6c5d4e3f2a10", "kind": "repository", "label": "research", "locator": { "mode": "local", "path": "../research" } },
    { "id": "e07b9a64-31c2-4e8d-b5f0-7a9c1d2e3f40", "kind": "repository", "label": "reference standard", "locator": { "mode": "local", "path": "../vendor/standard" }, "readOnly": true }
  ],
  "registryRevision": 1
}
```


##### Conformance Rules (RFC-049): registry entries

**[R3]** *(`ext:registry`)* Every registry entry MUST carry a `kind`, a `locator` in the LOCATOR shape with mode `local` (`{mode: local, path}`) or `remote` (`{mode: remote, url}`); a registry carries no artifacts, so `bundled` is not valid in it; and the fields its kind requires ([R14]). An entry's `label`, and any other display field, MUST NOT be used to resolve anything; lookup by them is discovery and returns every matching entry.

**[R4]** *(`ext:registry`)* The identity of a `package` entry is `packageId` and `packageVersion`; of a `repository` entry, `id`. Two entries of a kind the implementation supports with the same identity both fail ([R15]); neither is used. An entry that carries its identity takes part in such a conflict even if it is otherwise malformed.

**[R14]** *(`ext:registry`)* The kinds this RFC defines require these fields beyond `kind` and `locator`:
- `package`: `packageId` (UUID), `packageName`, `packageVersion`, `publisher`, `publishedAt`, `fieldCount`, `typeCount`; it MAY carry `label`, `description`, `homepage`, `tags`, `viewCount`, `schemaCount`, `protocolCount`, `relationTypeCount` and `checksum`. `downloadUrl` is not a field of the kind; [R9]'s migration replaces it.
- `repository`: `id` (UUID); it MAY carry `label`, `readOnly` (boolean; absent means `false`, [R16]) and `onDemand` (boolean; absent means `false`, [R18]).

Other fields on an entry are kept on rewrite ([R9]) and never used.


##### Conformance Rules (RFC-049): loading, resolving and writing through a registry

**[R6]** *(`ext:registry`)* If the repository reached through a `repository` entry reports a different id from the entry's, the implementation MUST fail resolution or a write through that entry with `id-mismatch` and MUST NOT use either id as an override. Through an `onDemand` entry the outcome is `repository-absent` ([R18]); the rest of this rule holds.

**[R7]** *(`ext:registry`)* Resolution MUST NOT write to or alter the target repository, and MUST NOT make the target's content part of the resolving repository. (This governs resolution only; declared mirroring is left to a later RFC.)

**[R10]** *(`ext:registry`)* A read resolved through a `repository` entry MUST return the same result as the same request made directly against the target repository.

**[R15]** *(`ext:registry`)* Loading a registry reports, per entry and affecting only the entries named: `entry-malformed` (an entry missing `kind`, a valid `locator` or a field [R14] requires, with a `bundled` locator, or with a `readOnly` or an `onDemand` that is not a boolean, which fails safe: the entry is outside the boundary and cannot be written), `duplicate-identity` (every entry in a [R4] conflict) and `kind-unsupported` (an entry whose kind the implementation does not support, which it keeps but does not use). It refuses the whole document, loading nothing, only when the document is not a JSON object with an `entries` array (`registry-malformed`), or its `registryRevision` is above the supported revision or below it with no transformer for a step (`registry-revision-unsupported`, [R9]).

**[R17]** *(`ext:registry`)* An implementation MAY route a write that carries a `repositoryId` to a member of its boundary, as a write to that one repository through that repository's own services and contracts. Before writing it MUST verify that the repository reached reports the entry's `id` ([R6]). It MUST refuse a write, writing nothing, with the first of these that holds, in this order: `not-in-boundary` (the id is not in its boundary); `read-only` ([R16]; decided from the entry, so a read-only target is never reached); `locator-unusable` or `repository-absent` ([R19]); `id-mismatch`; `revision-unsupported` (as in [R5]); `write-refused` (the target or its transport refuses a write that is valid, for example a permission error, a lock, or a remote endpoint that does not accept writes); or the target repository's own validation diagnostics when the write itself is invalid there. Resolution outcomes in [R5] that can hold together are reported in the same order.


##### Conformance Rules (RFC-049): on-demand entries

**[R18]** *(`ext:registry`; Revision 13)* A `repository` registry entry MAY carry `onDemand` (boolean; absent means `false`); an `onDemand` that is not a boolean makes the entry `entry-malformed` ([R15]). Resolution through an entry whose locator's mode and URL scheme the implementation can reach, and whose locator does not lead to a repository (nothing answers, or what answers is not a conforming repository reporting a `repositoryId`), has the outcome `repository-absent` when the entry's `onDemand` is `true` and `locator-unusable` otherwise. A locator whose mode or URL scheme the implementation cannot reach gives `locator-unusable` whatever `onDemand` says. `local` and `remote` locators are treated alike. `onDemand` is a fact about the operator's entry, as `readOnly` is: no property the specification or an extension defines on a manifest or a container states it, and content in a repository that says so is inert (in the spirit of [R2] and [R8]). Through an entry whose `onDemand` is `true`, a repository that reports a different id from the entry's has the outcome `repository-absent` in place of `id-mismatch`; the implementation MUST fail the resolution or write and MUST NOT read from, write to or use the id of the repository that answered.

**[R19]** *(`ext:registry`; Revision 13)* An implementation that routes writes MUST refuse a write to a repository whose resolution is `repository-absent`, writing nothing, with `repository-absent`. In [R17]'s order of refusals, and in the order in which [R5] outcomes that hold together are reported, `repository-absent` takes the place of `locator-unusable`; the two never hold together.


##### Conformance Rules (RFC-049): the registry document

**[R9]** *(`ext:registry`)* The registry's held form and its travelling form are one JSON document, written by RFC-003 [C5]'s rules: UTF-8 without a byte-order mark, every object's members in ascending order of member name by Unicode code point at every depth, no duplicate names, array order kept except `entries`. `entries` MUST be ordered by `kind`; within a kind the writer supports, by the kind's identity fields in the order [R4] lists them, an absent field first; and every remaining tie and every entry of a kind the writer does not support by the entry's own [C5] serialization. All comparisons are of the text as written, by Unicode code point. The same build of a writer MUST write byte-identical files for identical content. A writer MUST stamp `registryRevision`, an integer that counts registry shapes only, with the revision of the shape it writes; this RFC's shape is `registryRevision` 1. A writer that rewrites a registry MUST keep entries, entry fields and top-level properties it does not understand, unchanged. A reader MUST read an absent stamp as revision 0, MUST refuse, loading nothing, a registry stamped above its supported revision, and MUST bring a registry stamped below it forward through a registry-form transformer for each intervening step, refusing it when a step has none. The step from 0 to 1 has this transformer: on every entry without `kind`, add `kind: "package"`, and replace `downloadUrl` by `locator: {mode: "remote", url: <downloadUrl>}` (an entry without `downloadUrl` gets no locator and fails as `entry-malformed`). How a registry is supplied (flag, file, environment) is the implementation's.



#### Distribution Group (Core)

The Distribution group is required for all conforming implementations.

##### Package

The distributable artefact. Contains Field, Type, View, and Relation type definitions with a complete dependency manifest.

A package travels between repositories as a Package Bundle, written by package export as one `.srspkg` file (see Package export).

Example: the `Package` shape.

`dependencyRefs` is required in both modes. Consumers use it to validate completeness without parsing content internals. `packageDependencies` is a different list: the packages this package requires (see Package requirement).

A package bundle MAY carry the package's readme as `readme`, its actual path relative to the package directory and its text (see Bundled readme). It is the exported package's own: a `mode: "bundled"` bundle inlines its dependencies' definitions, not their readmes. *(Effective with RFC-003 whole-package export, srs#857.)* An implementation that writes a package bundle carrying a valid `readme` out as a package directory MUST write `content`, encoded as UTF-8, to `path` relative to that directory, subject to the Bundled readme write rule. An implementation that installs such a bundle without writing a package directory SHOULD retain `readme` with the installed package so that a later whole-package export of that package carries it (RFC-045 [R3]).

###### The `Package` shape

`Package`, in pseudo-IDL:

```typescript
{
  schemaVersion: string      // SRS spec version, e.g. "2.0"
  packageId: UUID
  packageName: string
  packageNamespace: string   // label; identity is packageId (RFC-044)
  packageVersion: string     // semver, e.g. "1.2.0"
  publishedAt: ISO8601
  publisher?: string
  description?: string
  homepage?: string

  // Content (at least one of fields or types must be non-empty)
  fields: Field[]
  types: Type[]
  views?: View[]             // ext:views-l1; omit if not in use
  compositions?: Composition[]  // ext:views-l2; omit if not in use
  themes?: Theme[]           // ext:themes-l1; omit if not in use
  blueprints?: Blueprint[]   // core; omit if not in use
  protocols?: Protocol[]     // ext:protocol; omit if not in use
  relationTypes?: RelationTypeDefinition[]  // relation type definitions
  vocabularies?: Vocabulary[]               // RFC-006: named vocabulary definitions
  lifecycles?: Lifecycle[]                  // RFC-006 ext:lifecycle: referenceable lifecycle definitions

  mode: "bundled" | "standalone"

  dependencyRefs: Reference[]          // definitions the content points at
  packageDependencies: DependencyRef[] // packages this package requires (RFC-044)
}

DependencyRef {
  packageId: UUID            // the key: the required package's id
  namespace: string          // display label
  name: string               // display label
  version: string            // SemVer 2.0.0; same compatibility band, at least this version
}
```


**Intro**: **`mode` semantics:**

| Mode | Meaning |
| --- | --- |
| `"bundled"` | All Field records referenced by any Type, all Type records referenced by any Type or View, and all View records referenced by any Composition are included in their respective arrays. Self-contained. |
| `"standalone"` | Dependencies are expected pre-installed in the consumer's registry. `dependencyRefs` is the required manifest. |



##### Reference

A stable pointer to a specific definition version.

Example: the `Reference` shape.

Canonical string form: `namespace/name@version`

###### The `Reference` shape

`Reference`, in pseudo-IDL:

```typescript
{
  id: UUID
  namespace: string
  name: string
  version: integer   // min: 1
  definitionType?: "field" | "type" | "view" | "blueprint" | "protocol"
}
```



##### Lineage

Upstream and fork tracking for a specific definition version.

Example: the `Lineage` shape.

Both may be present during a transition from tracking to forking.

###### The `Lineage` shape

`Lineage`, in pseudo-IDL:

```typescript
{
  sourceDefinitionId?: UUID     // UUID of the upstream definition
  sourceVersion?: integer       // upstream version at derivation time
  forkedFromDefinitionId?: UUID // UUID of the definition deliberately forked from
  forkedFromVersion?: integer   // version at the fork point
}
```


| Field pair | Meaning |
| --- | --- |
| `sourceDefinition*` | Tracked copy; consumer expects upstream updates |
| `forkedFrom*` | Deliberately diverged; no upstream tracking |



##### Provenance

Publisher and package origin metadata.

Example: the `Provenance` shape.

`packageVersion` is distinct from `Field.version`. A package at `1.3.0` may contain `decision_statement@3` and `context@2`.

###### The `Provenance` shape

`Provenance`, in pseudo-IDL:

```typescript
{
  publisher?: string        // namespace or org of the original author
  sourcePackage?: string    // package name that bundled this definition
  packageVersion?: string   // semver of the source package
  importedAt?: ISO8601
}
```



##### Package requirement

A package declares the packages it requires in `packageDependencies`, a list of `DependencyRef` entries. A `DependencyRef` MUST carry `packageId`, `namespace`, `name` and `version`, and no other property (RFC-044 [R1]). `packageId` is the `id` of the required package and the key of the requirement. `namespace` and `name` are display labels: they never decide whether the requirement is satisfied. `version` MUST match the SemVer 2.0.0 pattern, the anchored regular expression published at semver.org (RFC-044 [R2]).

An installed package version `I` satisfies a requirement version `R` if and only if, in order (RFC-044 [R3]): (1) `I` is in `R`'s compatibility band: the same MAJOR when `R`'s MAJOR is at least 1; the same MAJOR 0 and the same MINOR when `R` is `0.y.z` with `y` at least 1; the same MAJOR, MINOR and PATCH when `R` is `0.0.z`; (2) if `I` carries a pre-release tag, `I` and `R` have identical MAJOR, MINOR and PATCH; (3) `I` has SemVer 2.0.0 precedence greater than or equal to `R`. Build metadata is ignored. For `R` = `1.2.0`, `1.3.5` satisfies and `2.0.0`, `1.1.9` and `1.3.0-rc.1` do not; for `R` = `0.1.0`, `0.1.7` satisfies and `0.2.0` does not.

`packageDependencies` denotes only the list of required packages, and the list of definition References a package's content points at is `dependencyRefs`. An implementation MUST NOT read either property as the other (RFC-044 [R7]).

A Package Bundle MUST declare `packageNamespace` and `packageDependencies` (possibly empty), and MUST accept `themes`, `blueprints` and `protocols` as optional arrays, so that every definition kind a package manifest declares has an array of the same name in the bundle (RFC-044 [R5], [R6]). A `DependencyRef` in a bundle has exactly the shape and meaning of one in a package manifest (RFC-044 [R8]). Once RFC-003's whole-package export is accepted, a bundle it produces carries the source manifest's `namespace` as `packageNamespace` and its `packageDependencies` unchanged (absent counts as `[]`), except that it MAY omit the entry for a package whose every definition it inlines. `dataModelRevision` is unchanged by RFC-044 (RFC-044 [R12]).


##### Package export

Exporting a package takes one package installed in a repository (its package manifest and the definition files the manifest lists) and writes a Package Bundle: one JSON document conforming to `package-bundle.json` that carries definitions inline in the ten definition arrays (`fields`, `types`, `views`, `compositions`, `vocabularies`, `lifecycles`, `relationTypes`, `themes`, `blueprints`, `protocols`) with the package's publication metadata. Install consumes a bundle; export produces one. This mechanism defines whole-package export (RFC-003). Subset export is RFC-047 (Draft) and binds nothing.

A package export MUST be emitted as a Package Bundle. A whole-package export MUST carry every definition its source package manifest lists, each at the `version` its definition file carries, and MUST resolve every PINNED and LINEAGE reference a carried definition makes (Package export reference sites) in the exporting repository's effective package set, the RFC-014 union with the RFC-029 core package. A PINNED reference reaches the one version it names; a LINEAGE reference reaches every version of its `id` the set holds. KEYED and LOCATOR references are not followed (RFC-003 [C1]).

In both modes, every definition version so reached MUST be listed in `dependencyRefs`, one `Reference` per `id` and `version`, including the source package's own referenced definitions: the list means referenced, not missing (RFC-044 [R7]). In `mode: "bundled"`, the default, every definition so reached MUST be carried, transitively. In `mode: "standalone"` only the source package's own definitions are carried. A definition of the RFC-029 core package so reached, other than one the source manifest lists, MUST NOT be carried in either mode and MUST be listed in `dependencyRefs`: core is substrate every implementation embeds, identical by `id` and `version`, so it is declared, not carried (srs#869).

An exporter MUST stop with a diagnostic and write no file when a listed definition file is missing or does not parse, a carried definition fails its own schema, a followed reference does not resolve, two different definitions with the same `id` and `version` would be carried, or RFC-044 [R11] forbids it (RFC-003 [C1]).

A Package Bundle MUST carry definitions only, plus the package metadata `package-bundle.json` declares, including an RFC-045 `readme`. It MUST NOT contain instances, relations, source documents, a `manifest.json`, a `.srs/` marker, a root container or an `instanceIndex`, and a conformant tool MUST NOT open, validate or navigate it as an SRS repository (RFC-003 [C2]).

###### Package export reference sites

A reference site is every property of a definition schema that holds another definition's UUID, bare or as an `{id, version}` pair, with the strength `rfc-decision-c8704763` declares for it. A site added by a later RFC declares its strength where it is defined. An empty value (a Protocol's `targetType` of `""`) is not a reference. Not reference sites: a definition's `Lineage` provenance (`sourceDefinitionId`, `forkedFromDefinitionId`) and a Composition source's `containerId`/`containerIds`. Package export follows PINNED and LINEAGE sites and no others (RFC-003 [C1]). Export reaches every installed version of a LINEAGE target; resolution uses the highest of them (I-155, RFC-055).

| Strength | Followed | Sites |
|---|---|---|
| PINNED: this definition at this `version` | yes, to that version | a `ref` Field's target Type; Type inheritance (`extendsTypeId` with its version); `extendsVocabularyId`, `extendsLifecycleId`; a Composition's `rootTypeRefs`; a Blueprint's `rootTypes`, `requiredTypes` and `RelationSpec` source and target Types |
| LINEAGE: this definition, any version the context installs | yes, to every version the effective set holds | `fieldId` in a Type's field assignments, overrides, cross-field rules and `fieldOrder`; the Field ids that are `roles` values of a View's composite-renderer binding and a Composition's composite-renderer directive; Field ids in a View's rows, a section's `titleFieldId` and `ordering.fieldId`, a composite-renderer directive and a Theme's `cssClassFields`; the View ids that are `typeDispatch` values; a Type's `identityFieldId` and `lifecycleRef`; a Field's `vocabularyRef`; a section's `renderViewId`; a `typeId` or a field filter's `fieldId` in a discovery query, a Theme's record wrapper override or a Protocol's `FieldRef`; the `fieldId` of a Protocol's `FieldRef` (`/stages/*/contributesTo/*/fieldId`); a Protocol's target and output Types |
| KEYED: whatever matches the key in the consumer's set | no | `relationType` keys, lifecycle state keys, term keys, `namespace/name` keys (`typeFilter`, `typeDispatch` keys, a discovery query's `typeNamespace`/`typeName`), a View's `compatibleTypes` |
| LOCATOR: where to fetch bytes | no | a Composition's `themeRef` and `themeVariants` |

Consequence: a bundled export whose Blueprint names another package's relation type, or whose Composition points at another package's Theme, installs; an unresolved relation-type key is a validation error where it is used (RFC-005 E1), and a `ThemeReference` is resolved as `ext:themes-l1` resolves any theme locator. A package's own relation types and Themes are always carried.


###### Package export identity

A Package Bundle carries two independent identity layers. For a whole-package export, `packageId` and `packageVersion` MUST equal the source package manifest's `id` and `version`, and `packageName` MUST equal its `name` (RFC-003 [C3]); `packageNamespace` and `packageDependencies` are set by RFC-044 [R5] and [R11]. A whole-package export never mints a new `packageId`, so a later export of the same package is the same `packageId` at a higher `packageVersion` and a consumer, through RFC-014's `upstreamPackage`, recognises it as an update. Every carried definition MUST preserve its `id`, `namespace`, `name` and `version`; definition identity MUST NOT be rewritten on export (RFC-003 [C4]). A consumer deduplicates definitions by `id` and `version`, whichever bundle delivered them.

Each top-level property has one source:

| Property | Source |
|---|---|
| `packageId`, `packageVersion`, `packageName` | the manifest's `id`, `version`, `name` |
| `packageNamespace`, `packageDependencies` | the manifest's `namespace` and `packageDependencies` (RFC-044 [R5], [R11]) |
| `schemaVersion` | the constant `"2.0"` |
| `dataModelRevision` | the exporting repository's `dataModelRevision` (Package bundle revision gate) |
| `mode` | the caller; `"bundled"` when none is given |
| `publishedAt` | the caller; the current time when none is given |
| `publisher`, `homepage` | the caller, when given |
| `description` | the manifest's `description`, when it has one |
| `readme` | the package directory's readme file (RFC-045) |
| `$schema` | the constant `https://srs.semanticops.com/schema/2.0/package-bundle.json` |
| the ten definition arrays, `dependencyRefs` | the closure (Package export) |

The manifest's `title`, `status`, `createdAt`, `updatedAt` and definition file paths are not carried.


###### Package Bundle serialisation

A Package Bundle that a package export writes to a file MUST be a single JSON document, UTF-8 without a byte-order mark, with the suffix `.srspkg`, and no archive wrapper (RFC-003 [C5]). The `.srspkg` file is the distributed artifact, the package counterpart of the `.srsj` repository file; tools SHOULD recognise a bundle by the suffix.

Every object at every depth MUST write its members in ascending order of member name by Unicode code point (not UTF-16 code unit), with no duplicate names. Arrays MUST keep their element order, except that the ten definition arrays MUST be ordered ascending by `id` and then `version` (numerically), and `dependencyRefs` by `id`, `version`, then `definitionType` (absent first), with `id`s compared as written by code point. Order inside a definition and the order of `packageDependencies` are content and are kept. `fields`, `types`, `dependencyRefs` and `packageDependencies` MUST be written, possibly empty; any other definition array with no entries MUST NOT be written (RFC-003 [C5]).

Identical content means identical definitions and identical values of every top-level property, including `publishedAt`, `mode`, `dataModelRevision` and `readme`. Given identical content, the same build of an exporter MUST write byte-for-byte identical files on every invocation, and no other input (file-system order, timestamps, host, locale) may change a byte. Byte identity between different exporters is not required: whitespace, a trailing newline, string-escape spelling and number spelling are the exporter's choice, held fixed within one build, as RFC-017 [R6] scopes the `.srs` archive (RFC-003 [C5]).

Consequence: a `.srspkg` is content-hashable per exporter build, and a committed one changes in a diff only where the package changed while one exporter writes it. A different exporter, or a new release of one, may change every line's whitespace and its hash, and an exporter that stamps the current time as `publishedAt` writes a new file each run.


###### Package bundle revision gate

A whole-package export MUST stamp the bundle's `dataModelRevision` with the exporting repository's `dataModelRevision`; the package manifest's own stamp is not consulted (RFC-003 [C6]). The repository's stamp is the authority: a repository at revision N loads and migrates its packages as revision N.

A reader of a bundle as input to package install, or of a `.srspkg`, MUST treat an absent stamp as revision 0 (RFC-033 [R6]). An implementation's own embedded core package (RFC-029) is not read under this rule. The reader then:

- MUST refuse a bundle stamped above its supported revision, installing nothing;
- MUST bring a bundle stamped below its supported revision forward through a bundle-form transformer for every intervening step, one step at a time, before reading any definition, refusing the bundle and installing nothing when a step has no transformer or a transformer refuses; what a transformer reports it could not carry forward is passed on as diagnostics and the install proceeds;
- reads a bundle stamped at its revision as is.

Each refusal MUST be reported with a diagnostic naming the revisions or step involved (RFC-003 [C6]).

A step whose migration changes no shape a Package Bundle carries has the re-stamp as its bundle-form transformer: the reader sets the bundle's revision to the step's target and continues. RFC-043 [R17] is the bundle-form transformer from revision 7 to 8; RFC-046's step from 8 to 9 is a re-stamp, because it adds `createdBy` to instances only. A revision-9 reader therefore reads bundles stamped 7, 8 or 9 and refuses one stamped below 7 or unstamped. Every bundle a conforming exporter writes is stamped. Reading an older generation's definitions as current is the bundle form of what Invariant I-135 forbids for a record.





## Presentation

How stored state becomes a document a person reads: projections, Views, and the Composition pipeline.

#### Projection

The principle that rendered output is derived from records and never the source of truth for them. Records hold the meaning; a document, a table, an export, a JSON serialisation are all views onto that meaning, produced on demand and discardable. A projection must keep a clear line back to canonical meaning and must never quietly become a second semantic source, which is what happens when someone edits the rendered artifact instead of the records.

**Notes**: Its practical consequence throughout the specification: presentation concerns live in the view layer, never on the Type. A rendering label, a display order or a renderer choice may never affect validation, extraction, Relations or discovery output.

##### Full projection surface

**Content**: 
Document-level projection is addressed by `ext:views-l2`. The broader projection surface — dashboards, timelines, AI context packages, real-time views, and composite renderings that are not document-shaped — remains a future concern. Projections are read-only views; they do not modify Record state.


##### renderedPresentations default selection and compositionId resolution

**Number**: I-128

When `manifest.renderedPresentations` is present and non-empty, a conformant viewer MUST select as the default presentation the first entry whose `isDefault` is `true`. When no entry carries `isDefault: true`, the first entry in the array is the default. The selected Composition governs the repository's presentation. When a `renderedPresentations` entry's `compositionId` does not resolve to a Composition in the active packages, implementations MUST skip that entry and MUST emit a diagnostic; if all entries fail to resolve, behaviour falls back to implementation-defined selection as if `renderedPresentations` were absent. When `compositionId` resolves to Compositions in more than one active package, implementations MUST report a validation error (ambiguous composition reference). When `renderedPresentations` is absent or empty, viewer behaviour falls back to implementation-defined selection (existing behaviour unchanged; no conformance obligation is added for the absent case). (RFC-015 Change C.)

**Rationale**: `renderedPresentations` declares which Composition(s) constitute the repository's presentations so a conformant viewer opens the document the group intended, without requiring every viewer to guess. A multi-package `compositionId` collision is reported as an error (not resolved by implementation-defined precedence) because silently picking one package's Composition over another's would be a non-deterministic, non-portable choice.


##### Projection

Rendered output is derived from records and is never itself a source of truth for them. A document, a table, an export, or a serialised copy is a view produced from the records on demand: rendering it again produces the same result, because nothing in it originates the meaning it shows.

A projection keeps a traceable line back to the records it renders. Editing the rendered artifact directly, instead of the records, creates a second copy of the meaning that the records no longer agree with, and the disagreement has no mechanical way to resolve.

View, Composition, and Theme are the constructs a projection is built from: View selects the presentation, Composition assembles what gets rendered, and Theme supplies the templates the rendering fills in. Each rests on the same rule: render the output, never author it directly.


##### View

A named, versioned presentation over a set of Fields: which field rows appear, in what display order, under what labels, with what editor hints, and whether each is visible. It is field-centric, not Type-bound: any Record carrying the fields a View requires can be rendered through it — and it constrains presentation only. A View may not override, redefine or duplicate the semantics of any Field or Type it references.

**Notes**: A row may also present a Record-level property such as lifecycle state or tags without pretending that property is a Field. Hiding a row affects rendered text only; the value stays in the Record and in any structured projection.

###### Every fieldId in View.fieldViews[] must reference a valid Field.id

**Number**: 12

Every `fieldId` in `View.fieldViews[]` must reference a valid `Field.id` in the effective package set. View compatibility is field-centric (based on required field presence), not Type-bound.


###### FieldView.displayLabel, FieldView.displayHint, and…

**Number**: 13

`FieldView.displayLabel`, `FieldView.displayHint`, and `FieldView.editorHintOverride` are for rendering only. They must not affect AI guidance, extraction logic, `fieldType` interpretation, or validation. Extended by RFC-036 [CR-036-20] to cover `FieldView.compositeRenderer` and the `DocumentSection`/`Composition` composite renderer directives, and to add Relations and Discovery Text Projection (`ext:discovery`) to the list of things they must not affect. [CR-036-21] additionally constrains `editorHintOverride` to the value set of `Field.editorHint`. Amended by RFC-037 Rev 5 to cover `FieldView.labelMode`, which selects whether a field row carries its label and must not affect anything in this list.


###### View must not override, redefine, or duplicate the semantic content…

**Number**: 14

A `View` must not override, redefine, or duplicate the semantic content of any `Field` or `Type` it references. View-level `aiGuidance` is workflow framing; it does not redefine Field extraction semantics.


###### Why `displayLabel` must not affect extraction

**Content**: 
`displayLabel` lets a View relabel a Field for a specific audience without altering the Field's meaning. "Strategic question" might be displayed as "The decision we're making" in a facilitated view aimed at non-specialist participants.

If `displayLabel` could affect extraction, two Views of the same Record could produce different extracted values for the same Field — because the AI was given different labels. Field semantics must be stable across views. The label controls what the human sees; the Field's `aiGuidance` controls what the AI does.


###### View inheritance and composition

**Content**: 
As View libraries mature, inheritance will become necessary. A lightweight ADR View and a governance ADR View share base configuration — field selection, ordering, `editorHint` overrides — while diverging on workflow framing and export layout.

A future version may define:
- `extendsViewId?: UUID` — single inheritance; child View inherits all `fieldViews` from parent and overrides selectively
- `composesViews?: UUID[]` — mixin composition; multiple Views contribute non-overlapping configuration

Current design: `View` is a leaf type. Use Lineage tracking to record inheritance relationships.


###### The html multi-entry field row

One `div`, one label, and one list item per entry:

```html
<div class="srs-field srs-fieldname-{name}"><strong class="srs-field-label field-label">{label}</strong>:<ul><li class="srs-field-value field-value">{entry}</li></ul></div>
```


###### ext:views-l1

**Required for**: rendering and export workflows.

Defines Views — versioned presentations over a field set.


###### `FieldView`

A field reference within a View. Controls presentation for this View without altering field semantics.

Example: the `FieldView` shape.

A Field hidden with `visible: false` remains in the Record and may appear in other Views. `visible` controls rendered text output only. A field with `visible: false` must still be included in any structured projection or export of this view. To exclude a field from both rendered output and structured projections, omit it from `fieldViews[]` entirely.

`labelMode` (amended by RFC-037 Rev 5) decides whether the field's row carries its label. `inline`, the default, is the labelled row the Default Rendering Baseline emits today. `none` emits the value alone, with no label and no separating colon. The two properties answer different questions and neither substitutes for the other: `visible: false` removes the field's value from rendered output, `labelMode: "none"` keeps the value and drops only its label. Both are rendering-only, under Invariant 13.


###### `RecordPropertyView` (RFC-041)

A sibling row kind to `FieldView` in the same `View.fieldViews[]` list. It presents a top-level Record property without treating that property as a Field.

Example: the `RecordPropertyView` shape.

The `property` enum is closed and generated from `record.json`'s declared top-level properties after excluding identity/type-binding properties (`$schema`, `instanceId`, `typeId`, `typeVersion`, `typeNamespace`, `typeName`), carriers (`fieldValues`, `fieldMeta`), the open `meta` bag, and `sourceRefs` (deferred because no composite-object-array field-row form is defined). `required`, `editorHintOverride`, and `compositeRenderer` do not apply to this row kind.

Rows of both kinds are interleaved by their shared, unique `order`. `View.fieldViews[].order` is the sole presentation and export ordering mechanism: `ExportConfig` cannot reorder rows. Labels resolve from `displayLabel`, then default to Status, Tags, Created, or Updated. `lifecycleState` resolves through the bound Lifecycle state's label when possible and otherwise renders the raw key. Tags use the RFC-037 multi-entry form; timestamps render as raw ISO-8601 strings. An absent or empty value omits the row without invalidating the Record or View.


###### Conformance Rules (RFC-041)

**[R1]** A View's row list (`fieldViews[]`) admits two mutually exclusive row kinds discriminated by the presence of `fieldId` (`FieldView`) XOR `property` (`RecordPropertyView`); a row item carrying neither key, or both, MUST be rejected as invalid.

**[R2]** `RecordPropertyView.property` MUST be a value in the closed, generated enum. An implementation encountering an unrecognized value MUST reject it as a validation diagnostic; it MUST NOT silently accept or ignore it.

**[R3]** Implementations rendering `RecordPropertyView` rows MUST NOT special-case any property name outside the mechanism defined above. The per-property default-label table and value-resolution rule above are the full extent of per-property variation; no boolean flag and no property-specific schema property may be added to `DocumentSection`, `FieldView`, or `View` for any record-level property.

**[R4]** A `RecordPropertyView` row whose named property is absent or empty on the Record being rendered MUST be omitted from render output; this MUST NOT be treated as a validation failure of either the Record or the View.

**[R5]** The `RecordPropertyView.property` enum in `view.json` MUST be regenerated — never hand-edited — whenever `record.json`'s set of top-level properties, with the exclusions above, changes. `validate-all.mjs` MUST run the derivation's `--check` guard.

**[R6]** `lifecycleState` row-value resolution MUST use the bound Lifecycle's `LifecycleState.label` when the Record's Type carries a `lifecycleRef` and the state key resolves against it; otherwise the raw state key renders verbatim. No other humanization applies.

**[R7]** Every `order` value in a View's mixed `fieldViews[]` row list MUST be unique. A duplicate is a validation error. Implementations MUST render rows in ascending `order`, yielding one deterministic total presentation sequence across FieldView and RecordPropertyView rows.

**[R8]** *(Revision 4.)* A `RecordPropertyView` row that is not omitted per [R4] MUST appear in the JSON projection (`document-view-output.json`) of any Composition that renders it, as a `ProjectedPropertyRow` (`{ property, label, value }`, Change D) on the record's `properties[]` array, in ascending `order`. `label` and `value` MUST be the *resolved* label and value — the same ones Change C renders into markup, not the raw `property` name alone. An implementation that renders a `RecordPropertyView` row in markup output MUST NOT omit its `ProjectedPropertyRow` from the JSON projection of the same render.


###### JSON projection (RFC-041 Revision 4)

`document-view-output.json`'s `ProjectedRecord` carries an optional `properties[]` array, sibling to its existing `relations[]` (RFC-027) and `fields`/`orderedFieldKeys` (FieldView rows). Each entry is a `ProjectedPropertyRow { property, label, value }`: `property` is the same closed enum value `RecordPropertyView.property` names; `label` and `value` are the *resolved* label and value per Change C — never the raw property name alone. `properties[]` is present only when the rendering section's View declares at least one `RecordPropertyView` row and the record has at least one surviving row, in ascending `order`, the same single axis FieldView and RecordPropertyView rows already share. Owner ruling (2026-09-01, verbatim): "Projections should ideally contain a full machine readable form so that they can enable transformations." — a projection missing content the rendered form carries cannot support the transformations that principle names as the reason projections exist.


###### `ExportConfig`

Configuration for rendering a Record through this View as an exportable document. One shared shape, attached at two points (srs#525): here on `View`, and on `Composition` (`ext:views-l2`) for document-level rendering. Neither attachment overrides the other — each governs its own render context. See `ext:views-l2`'s *L1/L2 ExportConfig* note for how the two coexist when a Composition section dispatches to a View.

Example: the `ExportConfig` shape.


###### `View`

A versioned presentation and export configuration over a field set. A View is compatible with any Record containing its required fields.

Example: the `View` shape.

**Note (2026-08-22, `rfc-decision-4f1e12e5` entry 5)**: the View-root `protection` enum (`none`/`read-only`/`fill-in`) previously specified here is removed under the dormancy rule (`rfc-decision-cce3c00e`) — zero use, and it was a hint without a contract: no enforcement semantics were defined anywhere. `FieldView.required` below is untouched — it is attested in production use and is a distinct form-vs-validity mechanism. Return trigger: a real authoring surface needing edit protection, which must design the missing enforcement half.

Compatibility is field-centric:
- A Record is renderable through a View when it contains all `FieldView` entries with `required: true`.
- Fields with `visible: true` but not required are rendered when present and omitted when absent.
- Omitted Fields in `fieldViews[]` are treated as `visible: false`.

A View may not reference unknown Fields: every `fieldId` in `View.fieldViews[]` must reference a valid `Field.id` in the effective package set.

`View.protection` applies only to interactions through that View. A Record may be editable through one View and read-only through another. For record-level settlement, use `ext:lifecycle` states such as `isFinal`.

Facilitation steps have been removed from View. Use `ext:protocol` Protocol stages instead.


###### Composite rendering — renderer dispatch (RFC-036)

`FieldView` gains an optional `compositeRenderer`, a `CompositeRendererBinding` that dispatches a
composite-range Field (`fieldType.datatype: "ref"`, `mode: "inline"`) to a named composite renderer.
Presentation lives in the View, not in the Type: RFC-032 evicted `compositeRenderer` from the type model,
and RFC-015 established that an arrangement over records with many legitimate concurrent forms is
view-owned.

Example: the `CompositeRendererBinding` shape.


###### Composite baseline rendering

A composite-range Field that resolves to no renderer — unbound per [CR-036-6], or fallen back per
[CR-036-7] or [CR-036-9] — is rendered by the **composite baseline**: a heading when a label resolves
(`FieldAssignment.displayLabel`, overridable by `FieldView.displayLabel`) at level `4 + d` shifted by
`Composition.depthOffset`, where `d` is nesting depth; then one block per value in value order; within
each block one field row per assignment on the composite's `rangeType`, ascending by
`FieldAssignment.order` with `fieldId` code-point order as tie-break. A field with no value, or whose
value renders to nothing, is omitted unconditionally. An assignment that is itself `ref`/`inline` expands
into a nested baseline block at depth `d + 1` rather than a field row. Field-row labels resolve by
`FieldAssignment.displayLabel` -> `Field.name` -> `fieldId`; templates resolve by
`ElementTemplates.compositeFieldRowTemplates[Field.name]` -> `ElementTemplates.fieldRow` -> the
implementation's existing top-level field-row form.


###### The `table` renderer

Roles, with their owning Type and required `fieldType`:

| Role | Owner | Required | `fieldType` |
|---|---|---|---|
| `rows` | table Type | yes | `{ datatype: "ref", mode: "inline", cardinality: "list", rangeType: <row Type> }` |
| `cells` | row Type | yes | `{ datatype: "string", cardinality: "list" }` |
| `columns` | table Type | no | `{ datatype: "string", cardinality: "list" }` |
| `widths` | table Type | no | `{ datatype: "number", cardinality: "list", constraints: { minimum: 0, maximum: 1 } }` |
| `subheading` | table Type | no | `{ datatype: "string", cardinality: "single" }` |
| `label` | table Type | no | `{ datatype: "string", cardinality: "single" }` |

The composite field's own `cardinality` governs how many tables it carries: `single` is one, `list` is a
sequence. This replaces the FieldGroup + `compositeRenderer` mechanism of RFC-007, which is retired with
FieldGroup at the #242 cutover.


###### Conformance Rules (RFC-036)

**[CR-036-1]** A `renderer` identifier MUST match `^([a-z][a-z0-9-]*|[a-z0-9-]+(\.[a-z0-9-]+)+/[^/]+)$`. An identifier that does not match MUST be treated as unrecognised, and [CR-036-7] applies. Enforced at render and validation time, not by JSON Schema, so a malformed identifier degrades gracefully rather than failing the load of an entire View or Theme.

**[CR-036-2]** *(Governance.)* Bare `renderer` identifiers are reserved for SRS-defined renderers and MUST only be introduced by a ratified RFC. Those defined to date are `table` and the sentinel `baseline`. Vendor renderers MUST use the `{reverse-domain}/{name}` form.

**[CR-036-3]** A binding or directive MUST reference a Field whose `fieldType.datatype` is `"ref"` and whose `fieldType.mode` is `"inline"`. Otherwise, or when the `fieldId` does not resolve in the effective package set, implementations MUST ignore the binding, MUST render the field by whatever rendering its `fieldType` normally receives, and MUST emit a diagnostic.

**[CR-036-4]** Composite rendering applies to Tier 2 Records only. A binding whose `fieldId` does not appear on the rendered instance's resolved Type MUST be ignored without a diagnostic — the normal case for a heterogeneous section.

**[CR-036-5]** A binding MUST target a composite field assigned directly to the rendered Record's Type. Binding a composite nested inside another composite's `rangeType` is out of scope; a nested composite is rendered by the composite baseline. Implementations MUST NOT infer a binding for a nested composite from a binding on its parent.

**[CR-036-6]** For a given rendered Record and composite-range field, implementations MUST resolve at most one binding, taking the first that applies: (1) `FieldView.compositeRenderer` on the `FieldView` for that field in the `ext:views-l1` View selected to render the Record — chosen by `DocumentSection.typeDispatch`, else `DocumentSection.renderViewId`; (2) the matching `DocumentSection.compositeRenderers` entry; (3) the matching `Composition.compositeRenderers` entry. When none applies the field is unbound. A resolved `renderer` of `"baseline"` means unbound and MUST NOT fall through to a broader site. A `FieldView` that exists but carries no `compositeRenderer` is not an override and MUST fall through. A field not visible in the selected View is not rendered and no binding applies. When an L1 View is rendered outside any Composition, only site (1) exists. Duplicate `fieldId` entries within one array are a validation diagnostic; the first in array order wins.

**[CR-036-7]** When a resolved `renderer` is not recognised, the implementation MUST fall back to the composite baseline and MUST emit a diagnostic identifying the unrecognised value and the field. The fallback MUST NOT suppress the field's content.

**[CR-036-8]** Role resolution proceeds per role: when `roles` declares that role, its value is the bound Field and MUST resolve to an assignment on the owning Type; otherwise the role binds to the assigned Field whose `Field.name` equals the role name, compared exactly and independently of namespace. Assignments inherited via `ext:type-inheritance` are in scope. On ambiguity, implementations MUST bind the lowest `FieldAssignment.order`, with `fieldId` code-point order as tie-break, and MUST emit a diagnostic. A `roles` entry naming an undefined role MUST be silently ignored.

**[CR-036-9]** A role Field satisfies the renderer's contract when its `fieldType` declares every key the contract specifies, matching the specified value where the contract gives a literal one. `rangeType` is presence-matched — it MUST be present and MUST resolve, and its resolved Type is what dependent roles are looked up on. A `constraints` key required by a contract is advisory and its absence MUST NOT fail the contract test. Additional `fieldType` keys, and assigned Fields filling no role, MUST be ignored. When a required role does not resolve or does not satisfy the contract, implementations MUST fall back to the composite baseline with a diagnostic; when an optional role does not satisfy it, implementations MUST drop that role only, with a diagnostic.

**[CR-036-21]** `FieldView.editorHintOverride`, when present, MUST take a value from the same set as `Field.editorHint` (`singleline`, `textarea`, `rich-text`, `date-picker`, `dropdown`, `multi-select`, `voice`) and supersedes it for Records rendered or edited through that View. A value outside that set MUST be ignored with a diagnostic and `Field.editorHint` MUST apply. Enforced at validation and render time rather than by JSON Schema.

**[CR-036-22]** Every diagnostic required or recommended by a `[CR-036-n]` rule MUST carry that rule's identifier and MUST identify the instance, field, and where applicable the value or row index. [CR-036-13]'s constraint bound raises validation-pass diagnostics of severity `error`; every other `[CR-036-n]` diagnostic is a render-pass `warning`, except [CR-036-6]'s duplicate-`fieldId` case, which is additionally reported at validation time. No `[CR-036-n]` diagnostic of either pass causes a non-zero exit code.


###### `SectionSource`

Defines how a section's instances are selected from a Container.

Example: the `SectionSource` union.

**Note (2026-08-22, `rfc-decision-4f1e12e5` entry 4)**: the `fixed-instances` and `relation-query` `SectionSource` variants previously specified here were removed under the dormancy rule (`rfc-decision-cce3c00e`) — zero corpus use across the 13 real sections in the attested corpus (2026-08-21 usage attestation).

**Note (2026-09-03, srs#525, `rfc-decision-cce3c00e` + `rfc-decision-9ee14517`)**: `type-query` is retired and replaced by `discovery-query`, which consumes the one structured query mechanism (`DiscoveryQuery`, `ext:discovery`) instead of re-implementing its own divergent copy of the same filter axes. `discovery-query` and `container-subset` are the two live ways to source a section. Return trigger: a composition need neither live variant expresses.

**Note (2026-09-19, RFC-042 Rev 5, srs#796)**: `containerScope` is carried on both live variants. On `container-subset` it takes `explicit`, the default, which renders `direct(C)` alone, or `subtree`, which descends into `childContainerIds` and renders each declared child container as a nested section. `repository` is invalid on `container-subset`, whose source already names one container.


###### `DocumentSection`

One section in a Composition.

Example: the `DocumentSection` shape.


###### `CompositeRendererDirective` (RFC-036)

A `CompositeRendererBinding` (`ext:views-l1`) plus the composite-range Field it binds. Presentation only ([CR-036-20]).

Example: the `CompositeRendererDirective` shape.


###### `RelationsPresentation` (RFC-027)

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


###### `NavigationLink`

An assembly-time cross-section link in a Composition. Navigation links are reading aids for the rendered document, not semantic assertions about Records. They do not appear in the Relation graph.

Example: the `NavigationLink` shape.


###### `ThemeReference`

A pointer to a Theme (ext:themes-l1). Follows the same `mode`-based reference pattern as `packageRef` in the manifest.

Example: the `ThemeReference` shape.


###### `ThemeVariant`

A named alternative theme selectable at render time instead of `Composition.themeRef`.

Example: the `ThemeVariant` shape.

Variant name uniqueness is enforced at package validation time.


###### `Composition`

A versioned, Container-level projection. Defines how a Container's Records are assembled into a readable document.

Example: the `Composition` shape.

A `Composition` may reference one or more `View` records (via `DocumentSection.renderViewId`). A single field-centric View may render mixed Record Types when the Records contain the required fields. The Composition orchestrates; it does not replace L1 Views.

`DocumentSection.renderViewId` references a `View.id` (from `ext:views-l1`). A `Composition.id` is not a valid value for `renderViewId` — Compositions are not nestable.

Use `navigationLinks` when a rendered document should include "see also" or related-section links. Use `Relation` only when the relationship is a semantic assertion about Records.

**Amended by RFC-042 Rev 5 (2026-09-19, srs#796).** Compositions remain non-nestable and the `sections` array stays flat. A nested section (RFC-042 [R21]) is neither a nested `DocumentSection` nor a nested Composition: it is a declared child container, rendered one heading level deeper by a `container-subset` section whose `containerScope` is `subtree`. The hierarchy is read from `childContainerIds`, never authored a second time in the Composition.


###### Heterogeneous Section Rendering

A `container-subset` section can mix Record Types: it draws all Container members, ordered by the container's arrangement (an arranged section) or by the `precedes` chain (Rule [N+12], a rule section). Two optional fields make such sections precise:

- **`typeFilter`** (on the `container-subset` source) restricts the section to a subset of member Types by `namespace/name`, preserving the container-wide `precedes` order projected onto the survivors — filter-then-project (Rule [N+21]).
- **`typeDispatch`** (on `DocumentSection`) selects a different L1 View per Record Type within the one section, so interleaved Types each render with their own View (Rules [N+14]–[N+18]).

A record's **resolved type** for both fields is the canonical `namespace/name` of the Type its `typeId` resolves to — not the denormalized `typeNamespace`/`typeName` hints — compared version-independently (Rule [N+13]). These compose with the per-record heading behaviour of `titleFieldId` (Rule [N+1]) for heterogeneous sections, and leave intra-record group rendering inside a dispatched L1 View unaffected.

**Amended by RFC-042 Rev 5 (2026-09-19, srs#796).** A `container-subset` section renders the container's direct members (the ids of the `memberInstanceIds` entries, RFC-034's `direct(C)`) in one order: the container's own entry order where `ordering.source` is `arranged`, otherwise `ordering.fieldId` with its `direction`, otherwise the Rule [N+12] order.

The section MAY declare `containerScope`. `explicit` is the default and renders those direct members alone. `subtree` additionally renders each container named in `childContainerIds` as a nested section, one heading level deeper, titled by that child container's title, holding its own direct members under the same order rule (RFC-043 [R9]), recursively. `repository` is invalid on this source.

A nested section's position comes from the parent's order, never from `childContainerIds` order (RFC-034 [R3]). A child container anchored on a direct member renders at that member's position, and the anchor record renders once, as the nested section's lead content. A child with no anchor renders after the positioned members, ordered by title with `containerId` as the tiebreak.

A record that is a direct member of several containers rendered by one Composition renders at each place, once per place. A renderer MUST NOT de-duplicate it, and the repetition states nothing about the record: its `contains` parent and its `precedes` edges are unchanged.

A section declares `ordering.source`, `arranged` or `rule` (default `rule`); `memberOrder` is removed ([R8]). A rule section orders by `ordering.fieldId` or Rule [N+12]. An arranged section renders the container's entries in their own order and depth ([R9] to [R11]), and may omit `containerId` ([R10]).


###### Default Rendering Baseline

When `DocumentSection.renderViewId` is absent, implementations MUST render each instance using the following baseline. No L1 View influences this path.

**Step 1 — Field ordering.** Order fields ascending by `FieldAssignment.order`. With `ext:type-inheritance`, use `fieldOrder` from the Type if declared; otherwise use `FieldAssignment.order`.

**Step 2 — Resolve values.** A field is present if its `Field.name` key is present in `fieldValues` with a value that is not the empty string; a `cardinality: list` value is present when at least one entry survives Step 2 (RFC-039 [R5]/[R5a], canonical I-132 — structural presence and rendering presence remain distinct).

**Step 3 — Labels.** Use `FieldAssignment.displayLabel`; fall back to `Field.name`.

**Step 4: Render.** Render only present fields. A field that Step 2 resolves as absent, including one whose `FieldValue.value` is an empty string, MUST NOT emit a row, and neither MUST a field whose value sequence has no surviving entries. Implementations MUST NOT emit a label with an empty value. The sole exception is `DocumentSection.emptyBehavior` `"show-placeholder"` with the field `required: true`, which MUST emit a row whose value position carries the literal placeholder `(empty)`. Multi-entry values render as a block list, never comma-joined. The emitted form of a field row, and the separation between consecutive rows, is normative per output format: see *Normative Field-Row Form* (RFC-037).

The baseline is a floor, not a ceiling. An L1 View via `renderViewId` always takes precedence.

`emptyBehavior` in the L1 View path: when `renderViewId` is set, empty field handling is governed by `ExportConfig.omitEmptyFields` on the referenced L1 View. `DocumentSection.emptyBehavior` does not apply in the L1 View rendering path.


###### L1/L2 ExportConfig — two attachment points, no precedence (srs#525)

`ExportConfig` (ext:views-l1) is one shared shape attached at two points: `View.exportConfig` and `Composition.exportConfig`. Each attachment governs its own render context; neither overrides the other, because they never describe the same concern:

- **`Composition.exportConfig`** governs this Composition's document-level rendering: `format` (all section rendering, superseding nothing because a dispatched View's own `format` simply has no effect here), and the document `preamble` (rendered once, before all sections).
- **A dispatched L1 View's `exportConfig`** (`DocumentSection.renderViewId`/`typeDispatch`), when set, continues to govern *that View's own render context* — rendering one record through it — independently of the Composition it's dispatched within: its `preamble` renders before that record's field values (not the document preamble), and its `omitEmptyFields` controls that record's absent-field rendering.

There is no property either attachment "wins": `Composition.exportConfig.format` is the only format that applies in section rendering because it is the only one describing that concern; a dispatched View's `exportConfig.format` describes a different concern (that View's own standalone-rendering format, when it is rendered outside any Composition) that section rendering never consults.

When a dispatched View's `exportConfig.preamble` renders inside a section, the variable `{{heading-3}}` is available, resolving to heading prefix at level `3 + depthOffset`. In standalone export context (that View rendered outside any Composition), `{{heading-3}}` MUST resolve to the empty string — implementations MUST NOT emit the literal token.


###### Heading Hierarchy

For `format: "markdown"`, `"html"`, or `"adoc"`:

| Element | Heading level | Condition |
|---|---|---|
| Document title | `1 + depthOffset` | When `preamble` is absent |
| Section title | `2 + depthOffset` | When `DocumentSection.title` is set |
| Per-record heading | `3 + depthOffset` | When `titleFieldId` is set on the section and present in the record's Type's effective field set, or (RFC-020, Rule [N+37]) as a fallback in either absence |
| Field label | Bold/formatted text, not a heading; exact per-format form per *Normative Field-Row Form* (RFC-037) | Always |

For `format: "text"` or implementation-defined values, heading level semantics do not apply.

**`identityFieldId` fallback (RFC-020, Rule [N+37], amended Rev 7, srs#728).** For any `DocumentSection`/record pairing where the section's `titleFieldId` is absent, or is declared but does not resolve within the record's Type's effective field set (own `fields[]` plus, under `ext:type-inheritance`, inherited fields), on either rendering path (Default Rendering Baseline or dispatched L1 View), implementations SHOULD emit the per-record heading from the record's Type's effective `identityFieldId` (`ext:type-inheritance`), if present, in place of omitting it. `titleFieldId`, when it resolves in that set, MUST continue to take precedence. An authored `titleFieldId` that resolves but fails the eligibility test above (cardinality/datatype/domain/format) is a distinct case: it still omits the heading, with no identity fallback (unchanged, srs-rust PR #341).

**Amended by RFC-042 Rev 5 (2026-09-19, srs#796).** A nested section (RFC-042 [R21]) at nesting depth `d` renders its title at `2 + depthOffset + d` and its per-record headings at `3 + depthOffset + d`. The `contains` recursion inside a record continues one level deeper per level from there.

For `format` `"markdown"`, `"html"` and `"adoc"`, a computed heading level above 6 MUST be emitted at 6 and MUST produce a diagnostic. The render MUST NOT fail: a presentation arrangement never decides whether a repository is valid. Implementations SHOULD warn when a composition's projected maximum heading level exceeds 6, as they already warn for a `depthOffset` above 4.

**Duplicate-heading suppression (RFC-001 Rule [N+38], amended Rev 11, srs#827).** When the resolved per-record heading equals the enclosing `DocumentSection`'s title, implementations MUST NOT emit it; the rows render under the section heading, at their existing levels. Equality is exact after an outer-whitespace trim: no case folding, no collapsing, no substring match. A titleless section emits every heading. The rule is unconditional and suppresses the heading alone.


###### Preamble Template Variables

Standard variables in `Composition.exportConfig.preamble`:

| Variable | Resolves to |
|---|---|
| `{{container-title}}` | Container title from manifest |
| `{{container-id}}` | Container UUID |
| `{{date}}` | Render date |
| `{{heading-1}}` | Heading prefix at level `1 + depthOffset` (empty string in json mode) |
| `{{heading-2}}` | Heading prefix at level `2 + depthOffset` (empty string in json mode) |

In json mode all `{{heading-N}}` variables MUST resolve to `""`. Implementations MUST NOT emit the literal token.


###### Theme Variant Selection (ext:themes-l1)

When `ext:themes-l1` is declared and a variant name is supplied at render invocation:

1. Find `ThemeVariant` in `themeVariants` matching the requested name (case-sensitive).
2. If found: resolve its `ThemeReference` and apply Rule [T-2] (targets check). If format matches, use that Theme. If format does not match, render **without a theme** — do NOT fall back to `themeRef`.
3. If not found: fall back to `themeRef` (applying Rule [T-2]). If absent or format-incompatible, render without a theme.
4. If no variant name is supplied: use `themeRef` (applying Rule [T-2]).



##### Composition

A container-level projection that assembles many instances into one readable document: an ordered set of sections, each selecting its members by a structured query or by container membership, each rendering them through a chosen presentation, with document-level export settings, heading depth, navigation links and an optional theme. It orchestrates; it does not replace the per-record presentation it dispatches to, and compositions do not nest inside one another.

**Notes**: When a section declares no view, a normative default rendering baseline applies, so theme-less and view-less output is specified, not implementation-chosen.

###### Any SectionSource.discovery-query MUST express its type filter via query.typeNamespace/query.typeName, never a combined key string

**Number**: 32

Any `Composition` in `Package.compositions[]` that contains a `SectionSource` with `type === "discovery-query"` MUST express its type-selection through the embedded `DiscoveryQuery`'s independent `typeNamespace`/`typeName` string predicates, resolved against the effective package set. There is no combined `namespace/name` key field on `DiscoveryQuery` or `SectionSource` -- `typeKey` (the KEYED namespace/name string introduced by the semanticObjectType collapse, owner ruling on #383, srs#372/#481/#524, rfc-decision-c8704763) and `semanticObjectType` before it are both retired with no successor field; the srs#525 SectionSource -> DiscoveryQuery collapse (rfc-decision-cce3c00e, rfc-decision-9ee14517) replaced the single combined-key convention with DiscoveryQuery's two separate predicates, closing the door on reintroducing a combined-key form.


###### Every NavigationLink.fromSectionId and NavigationLink.toSectionId…

**Number**: 44

Every `NavigationLink.fromSectionId` and `NavigationLink.toSectionId` must reference a `sectionId` declared in the enclosing `Composition.sections[]`.


###### Field transclusion in Compositions

**Content**: 
Pulling a specific Field value inline into a Composition is useful, but a syntax such as `{{field:{recordId}/{fieldId}}}` makes a reusable Composition depend on concrete instance IDs. That weakens portability and should wait for an addressing model that can express reusable selection rules rather than binding a definition to one Record.


###### Conditional processing

**Content**: 
Audience, platform, and output filtering may eventually allow one source Container to produce different projections for different readers. This is deferred because SectionSource queries already cover common projection differences, while a general condition evaluation model would add substantial complexity.


###### ExactTypeRef entries in Composition.rootTypeRefs must resolve in the Package

**Number**: I-63

When Composition.rootTypeRefs is present and non-empty, each ExactTypeRef entry MUST resolve to a Type that exists in the Package (the union of all packages in scope per packageRef/packageRefs; matched by both typeId and typeVersion). An entry that does not resolve MUST produce a diagnostic and MUST NOT be used for Container matching.


###### containerScope in SectionSource.discovery-query controls query boundary

**Number**: I-144

When SectionSource.discovery-query carries containerScope, implementations MUST apply the following scoping rules: (a) When containerScope is absent or "explicit", the query is scoped to the containers listed in containerIds[] -- existing behaviour. An absent containerIds[] with explicit scope produces an empty result. (b) When containerScope is "repository", the query spans all containers in the repository; containerIds[] MUST be ignored. (c) When containerScope is "subtree", the query spans effective(C) for each container in containerIds[], the recursive closure over declared childContainerIds (RFC-034 [R8]; I-147); it follows declared child edges only and MUST NOT traverse contains Relations to discover child containers (amended by RFC-034, 2026-09-06: the former "reachable by contains relations" branch is superseded). "explicit" correspondingly evaluates direct(C), the container's own members without its nested subtree; when containerIds[] is absent or empty, the context container is used as the subtree root. An implementation that cannot determine the context container for a subtree query MUST treat it as "explicit" with an empty containerIds[] and SHOULD emit a diagnostic. Implementations MUST NOT produce a validation error when containerScope is absent; absent is equivalent to "explicit". containerScope is arrangement, not selection: it is layered on top of the section's DiscoveryQuery, not a DiscoveryQuery predicate itself (DiscoveryQuery.containerId is single-valued and takes one container's effective membership; containerScope's multi-container/subtree semantics have no DiscoveryQuery equivalent).

**Rationale**: Three-value enum rather than a boolean because the subtree case has meaningfully different semantics from both explicit and repository. Backward compatibility is preserved by treating absent as explicit. Originally numbered 011-3 under RFC-011's rule-set-qualified proposal-stage numbering; relocated from package/records/ into the projection root and renumbered I-144 upon RFC-011 acceptance (srs#410, rfc-decision-628cf6c4). Unchanged in substance by the srs#525 SectionSource -> DiscoveryQuery collapse (RFC-011 Rev 2): the containing variant was renamed type-query -> discovery-query (typeKey replaced by query.typeNamespace/query.typeName), but containerScope itself stays a SectionSource-level arrangement directive, still governed by RFC-011.


###### ordering.memberOrder application algorithm

**Number**: I-126

**Retired by RFC-043 (dataModelRevision 8).** `ordering.memberOrder` is removed and this algorithm is replaced by RFC-043 [R8] to [R11]: a section declares `ordering.source` as `arranged` or `rule`, and an arranged section renders the container's own entries in their sequence and depth ([R9]). Step 2 (skipping a listed id that is no longer a member, with a diagnostic only) is reversed by RFC-043 Change G: an entry naming an unresolved instance is a validation error ([R2]) removed by the repair operation ([R20]). The mutual exclusion with `ordering.fieldId` and the restriction to `container-subset` sections are restated as errors for an arranged section ([R10]), and the `desc` reversal of step 4 is restated in [R9].

**Rationale**: A departed `memberOrder` entry (step 2) is a diagnostic, not an error, because stale UUID references accumulate naturally as records are removed from containers; treating them as errors would make `memberOrder` fragile in practice. `memberOrder` on a non-`container-subset` section, by contrast, is a schema-authoring mistake with no legitimate interpretation, warranting rejection rather than silent recovery.


###### memberOrder combined with typeFilter

**Number**: I-127

**Retired by RFC-043 (dataModelRevision 8).** `ordering.memberOrder` is removed, so there is no `memberOrder` to combine with `typeFilter`; this invariant is replaced by RFC-043 [R9]: an arranged section excludes entries by `typeFilter` using the promoting removal (the entries beneath an excluded entry are promoted one level, never hidden), then applies `direction`. The silent skip of excluded ids is replaced by that removal, and every entry not excluded renders ([R11]).

**Rationale**: Without a fixed application order, `typeFilter` and `memberOrder` could interact ambiguously (e.g. a listed member excluded by the type filter). Filter-then-order matches the filter-then-project pattern already used elsewhere for `typeFilter` and keeps the two concerns composable and independently reasoned about.


###### Composition projections key fields by Field.name

**Number**: I-138

A Composition projection MUST key `ProjectedRecord.fields` and `orderedFieldKeys` by `Field.name`, and MUST carry a composite value recursively under its own key. ProjectedFieldGroup and ProjectedGroupEntry are removed and have no successor construct. (RFC-039 [R11])



##### Theme

A visual presentation layer attached to a rendered document (stylesheets, typography, assets, cover pages and templates that wrap each structural level of output), declared for named output formats and applied only when the render is in one of them. A theme wraps finished content and may never replace, suppress or reorder it, so removing the theme changes how output looks and never what it says.

**Notes**: The semantic CSS class vocabulary is part of the output specification and not of the theme extension: a conforming implementation emits it whether or not any theme resolves.

###### ext:themes-l1

Visual presentation layer for `Composition`. Attaches brand identity, typography, stylesheets, cover pages, and element wrapping to a rendered document without altering its semantic structure. Depends on `ext:views-l2`. Implementations that do not declare this extension MUST ignore `Composition.themeRef` and `Composition.themeVariants` and MUST NOT error on their presence.


###### `AssetDeclaration`

A named asset (image, font, stylesheet, or data file) referenced in templates via `{{asset:name}}`.

Example: the `AssetDeclaration` shape.

Assets are declared in `Theme.assets` as a named dictionary. Asset names MUST be unique within the Theme.


###### `PageTemplates`

Page-level chrome for paginated output formats (`"pdf"`, `"docx"`). Ignored for non-paginated formats.

Example: the `PageTemplates` shape.


###### `ElementTemplates`

Templates that wrap auto-rendered content at each structural level. Each template receives finished content as `{{content}}` and wraps it — it does not re-render or reorder content.

Example: the `ElementTemplates` shape.

Override precedence: a specific override always takes precedence over the corresponding universal template. When neither is set, the element is rendered without wrapping.


###### `StylesheetDeclaration`

Example: the `StylesheetDeclaration` shape.


###### `TypographyHints`

Informative declarations. No normative rendering behaviour is derived from these values.

Example: the `TypographyHints` shape.


###### `Theme`

Example: the `Theme` shape.

`Package` gains `themes?: Theme[]` when `ext:themes-l1` is declared. When `ThemeReference.mode === "bundled"`, the referenced `themeId` MUST appear in `Package.themes[]` (Rule [T-5]). `Reference.definitionType` and `ImportRecord.definitionType` gain `"theme"` as a portable value.


###### CSS Class Injection

For `"html"` and `"pdf"` output, implementations MUST add semantic CSS classes to the rendered elements named in the table below. RFC-037 adds the field-row label and value elements, which are not wrappers.

**Class name normalisation** (5-step rule applied to all identifier components):
1. Convert to lowercase
2. Replace underscores, spaces, and dots with hyphens
3. Remove characters that are not alphanumeric or hyphens
4. Collapse consecutive hyphens to a single hyphen
5. Trim leading and trailing hyphens

| Element | Classes always applied | Classes conditionally applied |
|---|---|---|
| Document wrapper | `srs-document` | — |
| Section wrapper | `srs-section`, `srs-section-{sectionId}` | — |
| Record wrapper | `srs-record`, `srs-type-{typeNamespace}-{typeName}` | `srs-field-{fieldName}-{normalisedValue}` for each `cssClassFields` entry with a matching non-empty Field eligible under [T-9] |
| Field row | `srs-field`, `srs-fieldname-{fieldName}` where `{fieldName}` is `Field.name` | `srs-relationtype-{relationTypeKey}` in place of `srs-fieldname-*` on a relation row |
| Field row label | `srs-field-label` (+ compatibility alias `field-label`) | — |
| Field row value | `srs-field-value` (+ compatibility alias `field-value`) | `srs-empty-value` when the value is the `(empty)` placeholder |


###### Template Variable Reference

Variables not applicable to a given template context MUST resolve to an empty string.

| Variable | Available in | Resolves to |
|---|---|---|
| `{{container-title}}` | All | Container title from manifest |
| `{{container-id}}` | All | Container UUID |
| `{{date}}` | All | Render date (ISO 8601 date) |
| `{{heading-1}}` | `coverPage` only | Heading prefix at level `1 + depthOffset`. MUST resolve to empty string in all element wrapper templates. |
| `{{asset:name}}` | All | Resolved asset reference (URL, data URI, or path) |
| `{{section-title}}` | `sectionWrapper`, `sectionWrapperOverrides` | Value of `DocumentSection.title` |
| `{{section-id}}` | `sectionWrapper`, `sectionWrapperOverrides` | Value of `DocumentSection.sectionId` |
| `{{record-heading}}` | `recordWrapper`, `recordWrapperOverrides` | `titleFieldId` field value, or empty string |
| `{{type-namespace}}` | `recordWrapper`, `recordWrapperOverrides` | `Record.typeNamespace` |
| `{{type-name}}` | `recordWrapper`, `recordWrapperOverrides` | `Record.typeName` |
| `{{field-label}}` | `fieldRow` | Display label for the field |
| `{{field-value}}` | `fieldRow` | Rendered value of the field |
| `{{field-name}}` | `fieldRow` | `Field.name` |
| `{{content}}` | All element templates | Auto-rendered content this template wraps |
| `{{page-number}}` | `pageHeader`, `pageFooter` | Current page number (paginated formats only) |


###### Conformance Rules

**[T-1]** Implementations that do not declare `ext:themes-l1` MUST ignore `Composition.themeRef` and MUST NOT error on its presence.

**[T-1b]** `Theme.targets` MUST contain at least one entry. An absent or empty `targets` array is a validation error. Enforced at package validation time.

**[T-2]** Implementations MUST apply a Theme only when `Composition.format` appears in `Theme.targets`. When the format does not match, the Theme MUST be ignored and structural output produced without it.

**[T-3]** Element templates receive auto-rendered content via `{{content}}`. Implementations MUST render structural content first and pass it to the template; they MUST NOT suppress or reorder content through template evaluation.

**[T-4]** Asset names within a single `Theme.assets` dictionary MUST be unique (case-sensitive).

**[T-5]** When `ThemeReference.mode === "bundled"`, the referenced `themeId` MUST appear in `Package.themes[]`. A missing theme in a bundled package is a validation error.

**[T-6]** Template variables not recognised by the implementation MUST be passed through as literal text. They MUST NOT cause a rendering error.

**[T-6b]** `{{heading-1}}`, `{{heading-2}}`, and `{{heading-3}}` MUST resolve to the empty string in all element wrapper templates (`documentWrapper`, `sectionWrapper`, `sectionWrapperOverrides`, `recordWrapper`, `recordWrapperOverrides`, `fieldRow`, `pageHeader`, `pageFooter`). Structural headings are delivered inside `{{content}}` and MUST NOT be re-emitted. `{{heading-1}}` is available only in `PageTemplates.coverPage`.

**[T-7]** When `recordWrapperOverrides` contains an entry whose `typeId` matches the current record's `typeId`, that template MUST be used instead of `recordWrapper`. When `sectionWrapperOverrides` contains an entry whose `sectionId` matches the current section's `sectionId`, that template MUST be used instead of `sectionWrapper`. Override arrays MUST NOT contain duplicate `typeId` or `sectionId` values. Enforced at package validation time.

**[T-8]** For `"html"` and `"pdf"` output, implementations MUST apply the CSS classes in the injection table to each rendered element named in that table. Class name components MUST be normalised using the five-step rule. The `{fieldName}` component MUST be derived from `Field.name` and MUST NOT be derived from `FieldAssignment.displayLabel` (RFC-037 [FR-037-12]) — `{{field-name}}` in the template variable table already carries that meaning. The rule text now names elements rather than wrapper elements because the label and value rows added by RFC-037 are not wrappers.

**[T-9]** A Field listed in `Theme.cssClassFields` generates a CSS class only when it is effective-single (`fieldType.cardinality` absent/`"single"` and, until #242 Phase B, effective `FieldAssignment.repeatable !== true`), `fieldType.datatype == "string"`, and `fieldType.format` is absent or one of `"plain"` or `"markdown"`. `valueDomain` may be open or closed. URI-, UUID-, and email-formatted strings, list/repeatable Fields, and every non-string or composite datatype are silently skipped. Absent or empty fields generate no class. This preserves scalar legacy `string`, `text`, and `select`; the scalar requirement intentionally closes the previously undefined array-to-one-CSS-class case. (RFC-032 Rev-7 erratum.)

**[T-10]** When `DocumentSection.renderViewId` is set, `fieldRow` MUST be applied to each FieldView row that survives `ExportConfig.omitEmptyFields` filtering, in `View.fieldViews[].order`. `fieldRow` MUST NOT wrap RecordPropertyView rows or `ExportConfig.preamble` content.

**[T-11]** Implementations that support `ext:themes-l1` MUST accept `"theme"` as a valid value for `Reference.definitionType` and (when `ext:import-tracking` is also declared) for `ImportRecord.definitionType`. A `definitionType: "theme"` value MUST NOT cause a validation error.

**[T-Gx1]** When `FieldGroup.compositeRenderer` is set to a known value, implementations MUST NOT apply `groupFieldRowTemplates` to that group's entries. `groupFieldRowTemplates` MUST only be applied when the group is rendered by the per-field baseline (i.e. `compositeRenderer` is absent or falls back via `[FG-Cx1]`).

**[T-Gx2]** Field names in `groupFieldRowTemplates` that do not appear in the rendered group MUST be silently ignored and MUST NOT cause an error.

**[T-Gx3]** When a field row in a group entry is covered by a matching key in `groupFieldRowTemplates`, implementations MUST use that template instead of `fieldRow`. The `fieldRow` template MUST NOT be applied to field rows rendered via `groupFieldRowTemplates`.

**[T-Cx1]** When `compositeRendererConfig["table"]` is absent or its `tableClass` property is absent, implementations MUST use `"srs-data-table"` as the default CSS class on the `<table>` element for HTML output.

**[T-Cx2]** When `tableClass` in `compositeRendererConfig["table"]` is explicitly set to an empty string `""`, implementations MUST emit the `<table>` element with no `class` attribute.

**[T-Cx3]** `wrapperTemplate` and `captionTemplate` in `compositeRendererConfig["table"]` apply to each entry rendered by `compositeRenderer: "table"`. They MUST NOT affect groups with other `compositeRenderer` values or groups without a `compositeRenderer`.

**[T-Cx4]** When evaluating format-conditional defaults for `wrapperTemplate` and `captionTemplate`, implementations MUST use `Composition.format` as the authoritative active format signal. When `wrapperTemplate` is explicitly set in `compositeRendererConfig["table"]`, implementations MUST apply it regardless of output format.

**[T-Cx5]** Unknown properties in a `compositeRendererConfig` sub-object for a known renderer name MUST be silently ignored and MUST NOT cause a rendering error.


###### Composite rendering reconciliation (RFC-036)

`ElementTemplates` gains `compositeFieldRowTemplates?: { [fieldName: string]: string }`, the successor to
`groupFieldRowTemplates`, re-scoped from FieldGroup entries to composite-range values rendered by the
composite baseline. `groupFieldRowTemplates` is deprecated and retires with FieldGroup at the #242
cutover.

`compositeRendererConfig` is unchanged in shape and keying, and gains a schema for its `table` sub-object
(`tableClass`, `wrapperTemplate`, `captionTemplate`), with `additionalProperties: true` retained at both
levels so vendor renderer keys and unknown sub-properties stay valid.

**[CR-036-16]** `compositeRendererConfig` is keyed by the same identifier space as a composite renderer identifier [CR-036-1]. Unknown properties within a known renderer's sub-object, and keys naming renderers the implementation does not know, MUST be silently ignored and MUST NOT cause a rendering or loading error. Config applies only to fields resolved to the corresponding renderer. `Composition.format` is the authoritative format signal for format-conditional defaults, and an explicitly set template applies regardless of output format. `{{subheading}}` resolves to the rendered subheading and `{{label}}` to the output of `captionTemplate`, both computed before wrapper substitution. `"baseline"` is a dispatch sentinel, not a renderer; a `compositeRendererConfig` key of `"baseline"` MUST be ignored. The `table` renderer reads:

| Property | Effect | Default |
|---|---|---|
| `tableClass` | CSS class on `<table>` (HTML only) | `"srs-data-table"`; an explicit `""` suppresses the attribute |
| `wrapperTemplate` | Wraps one rendered table value; tokens `{{subheading}}`, `{{label}}`, `{{table}}`, absent optional values resolving to `""` | HTML: `<figure class="srs-table">{{subheading}}{{label}}{{table}}</figure>`. Other formats: no wrapper |
| `captionTemplate` | Renders the `label` role; token `{{field-value}}` | HTML: `<figcaption>{{field-value}}</figcaption>`. Markdown: `*{{field-value}}*`. Other formats: undecorated |

The `subheading` role renders as a heading at the same level as the composite's own heading. **These
defaults are the renderer's output specification, not configuration defaults: implementations MUST apply
them whether or not `ext:themes-l1` is declared and whether or not a Theme resolves.** This matters
because [CR-036-19] retires the `[T-Cx*]` rules that currently house half of them, and because RFC-002
`[T-2]` requires structural output when a Theme is ignored on format mismatch.

**[CR-036-17]** `compositeFieldRowTemplates` is keyed by `Field.name` and supplies the template for an individual field row within a composite rendered by the baseline, in place of `fieldRow`. Keys matching no rendered field MUST be silently ignored. Implementations MUST NOT apply it to a composite that resolved to a renderer under [CR-036-6]; a composite that falls back to the baseline under [CR-036-7] or [CR-036-9] is baseline-rendered and MUST have it applied.

**[CR-036-18]** `groupFieldRowTemplates` is deprecated by `compositeFieldRowTemplates` and retires with FieldGroup at the #242 cutover. While both exist, implementations MUST apply `groupFieldRowTemplates` to FieldGroup entries and `compositeFieldRowTemplates` to composite entries. Migrating a FieldGroup to a composite therefore silently disables any `groupFieldRowTemplates` key naming one of its fields: a migration that converts a group MUST carry every such key over to `compositeFieldRowTemplates`, and implementations SHOULD emit a diagnostic when a `groupFieldRowTemplates` key matches no FieldGroup field in the effective package set.

**[CR-036-19]** RFC-007's `[FG-Cx0]`–`[FG-Cx4]`, `[T-Gx1]`–`[T-Gx3]` and `[T-Cx1]`–`[T-Cx5]` remain in force for FieldGroup until FieldGroup is removed at the #242 cutover, at which point they are retired. A FieldGroup MUST NOT be the target of a composite renderer binding, and a composite-range field MUST NOT be dispatched by `FieldGroup.compositeRenderer`; the two mechanisms MUST NOT interact.


###### Normative field-row rendering (RFC-037)

`ElementTemplates.fieldRow` is a wrapper: it receives finished content as `{{content}}` and does not
re-render it ([T-3]). RFC-037 defines what that finished content is, so theme-less output — "the
element is rendered without wrapping" — is defined rather than implementation-chosen. The per-format
forms are normative in `ext:views-l2`, *Normative Field-Row Form*.

The class injection table above gains the label and value elements. Both carry an `srs-`-prefixed
name and an unprefixed compatibility alias; only the prefixed names form the forward contract.

Two naming notes. The aliases `field-label` / `field-value` are spelled identically to the
`{{field-label}}` / `{{field-value}}` template variables above; they are CSS class names, not
template tokens, and the namespaces do not interact. And `srs-field-label` sits alongside the
pre-existing generated family `srs-field-{fieldName}-{normalisedValue}` applied to record wrappers
for `cssClassFields` entries — a Field named `label` with value `active` yields
`srs-field-label-active`. The two families are distinguished by exact match, never by prefix.

**[FR-037-12]** On a field row the identity class is `srs-fieldname-{fieldName}`, whose
`{fieldName}` component MUST be derived from `Field.name` and MUST NOT be derived from
`FieldAssignment.displayLabel`. On a relation row implementations MUST omit `srs-fieldname-*` and
MUST emit `srs-relationtype-{relationTypeKey}` instead. Both are normalised by the five-step rule.

**[FR-037-13]** Implementations MUST emit the field-row class vocabulary in baseline `html` output
whether or not `ext:themes-l1` is declared and whether or not a Theme resolves. This broadens
[T-8]'s scope, which is otherwise conditional on the extension, and matches the precedent
[CR-036-16] sets for renderer output defaults.

**[FR-037-14]** For `"html"` and `"pdf"` output, implementations MUST emit both the `srs-`-prefixed
class names and their unprefixed aliases (`field-label`, `field-value`) until the #242 cutover, and
MUST emit only the prefixed names thereafter. The aliases are deprecated on acceptance of RFC-037
and retire at the same cutover that [CR-036-19] retires FieldGroup and the `[T-Gx*]`/`[T-Cx*]`
rules, so the deprecation ends on a clock the project already keeps. A stylesheet claiming
conformance MUST NOT depend on the unprefixed aliases. No `pdf` row form is yet defined, so for
`pdf` this rule names the classes without naming the elements that carry them (RFC-037 Open
Question 3).

**[FR-037-19]** The row forms defined in `ext:views-l2` are the content `fieldRow` receives as
`{{content}}`. A Theme MAY wrap the row and MUST NOT replace it, per [T-3]. When no `fieldRow`
template resolves, implementations MUST emit those forms unwrapped. This is the terminal rung of the
RFC-036 row-template ladder, and (Rev 5) what [T-10] wraps on a bound View.




#### Presentation shapes (reference)

Pseudo-IDL for the shapes View, Composition and Theme are built from. Each is reference material for the mechanism that names it ("Example: the `X` shape"), collected under this single heading instead of scattered through the main line.

**Notes**: Grouped by P6 (srs#807) under X1's reference-material treatment: these hand-authored shape blocks were previously scattered as flat siblings inside View and Theme, breaking the narrative with no connecting prose between them.

##### The `SectionSource` union

`SectionSource`, in pseudo-IDL:

```typescript
type SectionSource =
  | {
      type: "discovery-query"
      query: DiscoveryQuery   // ext:discovery (RFC-012)
      // The selection predicate. typeNamespace + typeName together replace the retired
      // typeKey (namespace/name) axis; lifecycleState/lifecycleStates/excludeLifecycleStates
      // replace the SectionSource-local copies of the same axes (formerly RFC-011 Changes
      // A/B, now governed by RFC-012 Rev 12: I-142/I-143). See the ext:discovery extension's
      // `DiscoveryQuery` shape for the full predicate set.
      containerIds?: UUID[]
      containerScope?: "explicit" | "repository" | "subtree"
      // RFC-011 [N+27] / I-144, arrangement, not selection: which containers bound the
      // candidate set, layered on top of query rather than folded into it (DiscoveryQuery's
      // own containerId predicate is single-valued and takes one container's effective
      // membership; it cannot express this). One scoping vocabulary (RFC-034 [R8]).
      // Default: "explicit" (direct(C) of each listed container: its own members, no
      // nested subtree). "repository": all containers; containerIds[] ignored. "subtree":
      // effective(C) — the closure over declared childContainerIds; follows child edges
      // only, never contains Relations. Absent is equivalent to "explicit".
    }
  | {
      type: "container-subset"
      containerId: UUID
      containerType?: string
      typeFilter?: string[]   // RFC-008. namespace/name keys, version-independent.
      // When present and non-empty, restricts members to the listed Types. Ordering is
      // the container-wide precedes order (below) projected onto the survivors. Absent or
      // empty = all members. Exclusive to container-subset.
      // Default ordering: when DocumentSection.ordering is absent, members are ordered
      // by the precedes relation chain among them; createdAt ascending is the tiebreak
      // for members not connected by any precedes relation.
    }
```


##### The `DocumentSection` shape

`DocumentSection`, in pseudo-IDL:

```typescript
{
  sectionId: string
  title?: string
  description?: string
  order: integer   // min: 0

  source: SectionSource

  renderViewId?: UUID    // View (ext:views-l1) used to render each instance in this section
  // When absent, implementations MUST use the default rendering baseline (see below).
  // When typeDispatch matches the record's resolved type, it takes precedence over renderViewId.

  typeDispatch?: { [typeKey: string]: UUID }   // RFC-008
  // Maps a record's resolved type (namespace/name, version-independent) to the
  // ext:views-l1 View used to render records of that Type within this section. Consulted
  // before renderViewId; unmatched Types fall back to renderViewId then the default
  // baseline. Lets one heterogeneous section render each Type with its own L1 View.
  // typeDispatch never changes member order (order follows the source).

  titleFieldId?: UUID
  // The fieldId whose value provides the per-record heading within this section.
  // Constraints (RFC-032 Rev-7 [N+1]):
  //   - The referenced field must be effective-single.
  //   - datatype string; valueDomain absent/open; format absent/plain/markdown.
  //   - When a record's type does not carry this field, the per-record heading is
  //     omitted silently — this is not a render failure. This enables heterogeneous
  //     sections (e.g. container-subset) where some record types carry the heading
  //     field and others do not.
  // When absent, no per-record heading is emitted.
  // Enforced at render time; implementations SHOULD also enforce at package validation time
  // when the section source is statically determinable.

  ordering?: {
    fieldId?: UUID
    direction?: "asc" | "desc"  // default: "asc"
    source?: "arranged" | "rule"   // RFC-043 [R8]; absent means "rule"
    // "arranged": render the container's own entries in their order and depth;
    // container-subset sections only; not combinable with fieldId or
    // containerScope "subtree" ([R10]).
  }

  required?: boolean
  emptyBehavior?: "hide" | "show-placeholder"

  relationsPresentation?: RelationsPresentation   // RFC-027
  // When present, render a deterministic per-member links block (the member's
  // Relations of the declared types) after each member this section renders — all
  // SectionSource variants, all member tiers. Independent of emptyBehavior.
  // See RelationsPresentation below. Rules [I-027-1]-[I-027-8] (RFC-027).

  compositeRenderers?: CompositeRendererDirective[]   // RFC-036
  // Composite renderer dispatch for records rendered by this section. The primary
  // ext:views-l2 declaration site, following RFC-027's placement of relationsPresentation.
  // Resolved after FieldView.compositeRenderer and before Composition.compositeRenderers
  // ([CR-036-6]). More than one entry for the same fieldId is a validation diagnostic; the
  // first in array order wins.
}
```

`ordering.memberOrder` is removed from the `ordering` object above ([R8]) and the object gains `source?: "arranged" | "rule"` (absent means "rule"). An arranged section renders the entries of its container in their own order and depth, cannot be combined with `fieldId` or `containerScope: "subtree"`, and is valid only on a `container-subset` source ([R9], [R10]); on that source `containerId` may be omitted only when the section is arranged.


##### The `CompositeRendererDirective` shape

`CompositeRendererDirective`, in pseudo-IDL:

```typescript
{
  fieldId: UUID
  // The composite-range Field this directive binds. MUST resolve to a Field whose
  // fieldType.datatype is "ref" and mode is "inline" ([CR-036-3]); a fieldId absent from
  // a rendered instance's Type is ignored without a diagnostic ([CR-036-4]).

  renderer: string
  // Composite renderer identifier, as `CompositeRendererBinding.renderer` (`ext:views-l1`).
  // "baseline" is the reserved sentinel meaning explicitly no renderer, used to cancel a
  // broader declaration site. Grammar enforced at render and validation time ([CR-036-1]).

  roles?: { [roleName: string]: UUID }
  // Explicit, UUID-anchored role -> Field.id binding, overriding the by-name defaults of
  // [CR-036-8].
}
```


##### The `RelationsPresentation` shape

`RelationsPresentation`, in pseudo-IDL:

```typescript
{
  include: RelationPresentationEntry[]
  // min 1; display order. Duplicate relationType entries are a repository-validation
  // diagnostic; a renderer encountering them renders each independently.
  label?: string
  // Reserved for a future grouped/headed presentation. No rendering behaviour is
  // defined; implementations MUST ignore it when rendering.
}

// RelationPresentationEntry
{
  relationType: string
  // Bare canonical key (e.g. "supersedes") or namespace/name for custom types.
  // Expected to resolve to an installed RelationTypeDefinition (RFC-005); checked at
  // repository validation time. At render time a non-resolving, retired-only, or
  // conflict-ambiguous entry is skipped with a diagnostic; entries resolving to
  // active/deprecated/tombstone definitions display (rendering is a historical read).
  // None of these conditions may abort the render.
  directions?: "forward" | "inverse" | "both"   // default: "forward"
  // Display-only: inverse Relations are never stored or synthesised (Invariant 16).
  forwardLabel?: string
  // Override for edges where the member is the source. Default ladder: installed
  // definition label, then humanized relation type key.
  inverseLabel?: string
  // Override for edges where the member is the target. Default ladder: humanized
  // declared inverseType query label (RFC-005), then forward label + " (incoming)".
}
```


##### The `NavigationLink` shape

`NavigationLink`, in pseudo-IDL:

```typescript
{
  fromSectionId: string
  toSectionId: string
  label?: string
  bidirectional?: boolean  // default: false
}
```


##### The `ThemeReference` shape

`ThemeReference`, in pseudo-IDL:

```typescript
{
  mode: "local" | "remote" | "bundled"
  path?: string     // required when mode === "local"
  url?: string      // required when mode === "remote"
  themeId?: UUID    // references Theme.id in Package.themes[]; required when mode === "bundled"
}
```


##### The `ThemeVariant` shape

`ThemeVariant`, in pseudo-IDL:

```typescript
{
  name: string           // case-sensitive; MUST be unique within Composition.themeVariants
  description?: string
  themeRef: ThemeReference
}
```


##### The `Composition` shape

`Composition`, in pseudo-IDL.

```typescript
{
  id: UUID
  namespace: string
  name: string
  version: integer   // min: 1

  description: string    // what kind of document this produces; intended audience

  containerType?: string  // when set, intended for Containers of this type

  sections: DocumentSection[]

  navigationLinks?: NavigationLink[]

  exportConfig?: ExportConfig   // ext:views-l1 -- the shape View.exportConfig also uses
  // format?: string
  //   Portable values: "markdown", "adoc", "html", "text", "json". Implementations MAY
  //   support additional values; non-portable values MUST NOT cause a validation error.
  //   When absent, output format is implementation-defined. Governs this Composition's own
  //   document-level rendering (all section rendering, the document title). A dispatched L1
  //   View's own exportConfig.format has no effect here -- a different render context, not
  //   an override (srs#525: one shape, two attachment points, no precedence between them).
  //   When format is "json", implementations MUST produce a structured JSON projection
  //   conforming to the document-view-output.json schema instead of rendered markup. In
  //   json mode: theme application, heading injection, and depthOffset do not apply;
  //   {{heading-N}} variables in preamble templates MUST be substituted as empty strings;
  //   containerId is resolved from the first container-subset SectionSource, or null when
  //   none is present.
  // preamble?: string
  //   Template string rendered before all sections. Standard variables: {{container-title}},
  //   {{date}}, {{container-id}}, {{heading-1}}, {{heading-2}}. When absent and format is
  //   "markdown", "html", or "adoc", implementations MUST render a document title heading at
  //   level 1 + depthOffset containing container-title.
  // omitEmptyFields?: boolean
  //   Available on this shape for consistency with View.exportConfig; no normative rule at
  //   Composition level currently reads it (empty-section display is DocumentSection.
  //   emptyBehavior; empty-field display in the Default Rendering Baseline follows the
  //   Normative Field-Row Form rules below).

  depthOffset?: integer   // min: 0; default: 0
  // Shifts all auto-rendered heading levels by this amount.
  // At depthOffset 0: document title H1, sections H2, records H3.
  // At depthOffset 1: H2, H3, H4 respectively.
  // Implementations SHOULD emit a warning diagnostic when depthOffset > 4.

  themeRef?: ThemeReference
  // Default Theme (ext:themes-l1). Applied when no variant is selected at render time.
  // When ext:themes-l1 is not declared, implementations MUST ignore this field
  // and MUST NOT error on its presence.

  themeVariants?: ThemeVariant[]
  // Named alternative themes selectable at render invocation.
  // When ext:themes-l1 is not declared, implementations MUST ignore this field.

  compositeRenderers?: CompositeRendererDirective[]   // RFC-036
  // Document-wide default composite renderer dispatch, applied to any section that
  // declares no matching DocumentSection.compositeRenderers entry. Lowest-precedence
  // declaration site ([CR-036-6]); a section or FieldView cancels it with renderer: "baseline".

  aiGuidance?: AiGuidance
  tags?: string[]
  createdAt: ISO8601
  lineage?: Lineage
  provenance?: Provenance
}
```


##### The `FieldView` shape

`FieldView`, in pseudo-IDL:

```typescript
{
  fieldId: UUID       // must reference a valid Field.id in the effective package set
  order: integer      // min: 0; display order within this View
  required?: boolean  // View-level workflow constraint; does not alter Field contract
  visible?: boolean   // default: true
  labelMode?: "inline" | "none"  // default: "inline"; "none" emits the value with no label (RFC-037 Rev 5)

  // Presentation overrides — View scope only
  displayLabel?: string
  displayHint?: string
  editorHintOverride?: string
}
```


##### The `RecordPropertyView` shape

`RecordPropertyView`, in pseudo-IDL:

```typescript
{
  property: "lifecycleState" | "tags" | "createdAt" | "updatedAt"
  order: integer      // min: 0; shared display-order axis with FieldView
  displayLabel?: string
  visible?: boolean   // default: true
}
```


##### The `ExportConfig` shape

`ExportConfig`, in pseudo-IDL:

```typescript
{
  format?: string        // target format hint, e.g. "markdown", "adoc", "json"
  preamble?: string
  // Template string rendered before field values.
  // Variable substitution uses {{variable-name}} syntax.
  // Standard variables: {{instance-id}}, {{date}}, {{status}}, {{namespace}}, {{name}}

  omitEmptyFields?: boolean  // default: false
}
```


##### The `View` shape

`View`, in pseudo-IDL:

```typescript
{
  id: UUID
  namespace: string
  name: string
  version: integer   // min: 1

  description: string    // when to use this View; what workflow or audience it serves

  aiGuidance?: AiGuidance
  // purpose: the workflow context this View serves
  // extraction: session-level framing injected before field extraction

  fieldViews: (FieldView | RecordPropertyView)[]

  compatibleTypes?: string[]
  // Optional Type-key (namespace/name) hints this View was designed for.
  // Informative only. Compatibility is determined by field presence.

  exportConfig?: ExportConfig

  tags?: string[]
  createdAt: ISO8601
  lineage?: Lineage
  provenance?: Provenance
}
```


##### The `CompositeRendererBinding` shape

`CompositeRendererBinding`, in pseudo-IDL:

```typescript
CompositeRendererBinding {
  renderer: string
  // Bare lower-kebab identifiers are SRS-reserved and introduced only by a ratified RFC:
  //   "table"     — the SRS-defined composite renderer
  //   "baseline"  — sentinel meaning explicitly no renderer; cancels a broader declaration site
  // Vendor identifiers use "{reverse-domain}/{name}" with at least two reverse-domain labels.
  // Grammar: ^([a-z][a-z0-9-]*|[a-z0-9-]+(\.[a-z0-9-]+)+/[^/]+)$ — enforced at render and
  // validation time, not by JSON Schema, so a malformed value degrades per [CR-036-7].

  roles?: { [roleName: string]: UUID }
  // Explicit, UUID-anchored role -> Field.id binding, overriding the by-name defaults.
}
```


##### The `AssetDeclaration` shape

`AssetDeclaration`, in pseudo-IDL:

```typescript
{
  type: "image" | "font" | "stylesheet" | "data"
  mode: "local" | "remote" | "inline"

  path?: string      // required when mode === "local"
  url?: string       // required when mode === "remote"
  data?: string      // base64 for binary; raw text for stylesheet/data; required when mode === "inline"
  mimeType?: string  // e.g. "image/png", "font/woff2", "text/css"
}
```


##### The `PageTemplates` shape

`PageTemplates`, in pseudo-IDL:

```typescript
{
  coverPage?: string
  // Available variables: all Composition preamble variables + {{asset:*}}
  // {{heading-1}} is available here only (resolves via Composition.depthOffset).

  pageHeader?: string
  // Available: {{page-number}}, {{asset:*}}

  pageFooter?: string
  // Available: {{page-number}}, {{asset:*}}
}
```


##### The `ElementTemplates` shape

`ElementTemplates`, in pseudo-IDL:

```typescript
{
  documentWrapper?: string
  // Wraps the entire rendered document body.
  // Available: {{content}}, {{container-title}}, {{date}}, {{asset:*}}

  sectionWrapper?: string
  // Wraps each section (heading + records).
  // Available: {{content}}, {{section-title}}, {{section-id}}, {{asset:*}}

  sectionWrapperOverrides?: Array<{
    sectionId: string   // matches DocumentSection.sectionId; case-sensitive
    template: string    // same variables as sectionWrapper
  }>
  // Per-section override. Takes precedence over sectionWrapper when sectionId matches.
  // sectionId values MUST be unique within the array (enforced at package validation time).

  recordWrapper?: string
  // Wraps each record (heading + field rows).
  // Available: {{content}}, {{record-heading}}, {{type-namespace}}, {{type-name}}, {{asset:*}}
  // {{record-heading}} is the titleFieldId value for this record, or empty string.

  recordWrapperOverrides?: Array<{
    typeId: UUID      // matches Record.typeId
    template: string  // same variables as recordWrapper
  }>
  // Per-type override. Takes precedence over recordWrapper when typeId matches.
  // typeId values MUST be unique within the array (enforced at package validation time).

  fieldRow?: string
  // Wraps each field label + value pair.
  // Available: {{field-label}}, {{field-value}}, {{field-name}}, {{content}}
  // When renderViewId is set, applies after ExportConfig.omitEmptyFields filtering.
  // Field rows follow their position in View.fieldViews[].order. Does NOT wrap ExportConfig.preamble content.

  groupFieldRowTemplates?: { [fieldName: string]: string }
  // RFC-007 [T-Gx1]–[T-Gx3]: per-field-name templates for individual field rows in group entries.
  // Key: Field.name (e.g. "item-term"). Value: template supporting {{field-value}}, {{field-label}}.
  // When a key matches, that template MUST be used instead of fieldRow for that field row [T-Gx3].
  // Applied only when compositeRenderer is absent or unrecognised (per-field baseline) [T-Gx1].
  // Unknown field names in this map MUST be silently ignored [T-Gx2].

  compositeRendererConfig?: { [rendererName: string]: object }
  // RFC-007 [T-Cx1]–[T-Cx5]: per-renderer config, keyed by the same identifier space as
  // FieldGroup.compositeRenderer. Unknown properties in a known renderer sub-object MUST be
  // silently ignored [T-Cx5].
  //
  // The "table" renderer reads compositeRendererConfig["table"]:
  //   {
  //     tableClass?: string
  //     // CSS class on <table> (HTML only). Default: "srs-data-table" [T-Cx1].
  //     // Set to "" to suppress the class attribute [T-Cx2].
  //
  //     wrapperTemplate?: string
  //     // Wraps the full rendered entry. Tokens: {{subheading}}, {{label}}, {{table}}.
  //     // Absent optional field tokens ({{subheading}}, {{label}}) MUST resolve to "".
  //     // Default (HTML): <figure class="srs-table">{{subheading}}{{label}}{{table}}</figure>
  //     // Default (other formats): no wrapper applied.
  //     // When explicitly set, applies regardless of output format [T-Cx4].
  //
  //     captionTemplate?: string
  //     // Template for the label field. Token: {{field-value}}.
  //     // Default (HTML): <figcaption>{{field-value}}</figcaption>
  //     // Default (markdown): *{{field-value}}*
  //     // Default (other formats): {{field-value}} with no decoration.
  //   }
  // Scoped to the Theme instance; applies to all composite renderer groups in the pass
  // that resolves this Theme. [T-Cx3] — applies ONLY to compositeRenderer: "table" groups.
}
```


##### The `StylesheetDeclaration` shape

`StylesheetDeclaration`, in pseudo-IDL:

```typescript
{
  mode: "inline" | "local" | "remote"
  content?: string   // inline CSS; required when mode === "inline"
  path?: string      // required when mode === "local"
  url?: string       // required when mode === "remote"
}
```


##### The `TypographyHints` shape

`TypographyHints`, in pseudo-IDL:

```typescript
{
  baseFont?: string
  headingFont?: string
  monoFont?: string
  baseFontSize?: string  // e.g. "16px", "1rem", "11pt"
  lineHeight?: string    // e.g. "1.5", "24px"
}
```


##### The `Theme` shape

`Theme`, in pseudo-IDL:

```typescript
{
  id: UUID
  namespace: string
  name: string
  version: integer   // min: 1

  description: string
  // What this theme is for; intended output format and audience.

  targets: string[]   // required; min 1 entry
  // Output formats this theme is designed for (e.g. "html", "markdown", "adoc").
  // Implementations apply this theme only when Composition.format appears in this list.
  // An empty targets array is a validation error (Rule [T-1b]).

  assets?: { [assetName: string]: AssetDeclaration }
  // Named asset declarations. Names MUST be unique within the Theme.

  cssClassFields?: UUID[]
  // fieldIds whose values are injected as CSS classes on record wrapper elements.
  // For each listed fieldId, if the record has an effective-single Field eligible
  // under [T-9], the class srs-field-{fieldName}-{normalisedValue} is added.
  // Only applies to "html" and "pdf" output. Other Fields are silently skipped.

  pageTemplates?: PageTemplates
  elementTemplates?: ElementTemplates
  stylesheet?: StylesheetDeclaration
  typography?: TypographyHints

  tags?: string[]
  createdAt: ISO8601
  lineage?: Lineage
  provenance?: Provenance
}
```


##### Normative Field-Row Form (RFC-037)

The emitted form of a field row in a rendered `Composition`, and on RFC-036 Change C's
composite baseline where that baseline emits an individual field row. These forms are the content
`ElementTemplates.fieldRow` receives as `{{content}}`; a Theme may wrap the row and MUST NOT replace
it ([T-3]), and when no `fieldRow` template resolves the forms below are emitted unwrapped. They are
the terminal rung of RFC-036's row-template ladder (`compositeFieldRowTemplates` -> `fieldRow` ->
baseline field-row form), closing RFC-036 Open Question 2.

A composite is a Field whose `fieldType.datatype` is `"ref"` **and** whose `fieldType.mode` is
`"inline"` — the pair [CR-036-3] requires; `inline` is a `mode` value, not a datatype. A composite is
rendered by RFC-036 Change C, not by these rules; these rules govern the field rows *within* each
composite block. A `ref` Field whose `mode` is `"reference"` is **not** a composite and renders as an
ordinary field row under these rules, as [CR-036-3] directs for any Field that is not a `ref`+`inline`
composite.

**Value sequence.** A field renders as multi-entry when Step 2 finds it present through an ordered
sequence. Both mechanisms are covered without preference: `fieldType.cardinality: "list"` (RFC-032
[R4], values carried as a JSON array at the field's key) — the legacy `ext:repeatable-fields` path is removed (RFC-039 [R7]).
(`FieldValue.entries`). *Sequence order* means array index order on the former, `entries` order on
the latter. Cardinality — not element count — selects the form: a one-element sequence renders in
block form, so a Type's rendered shape does not vary with instance data.

**Scalar rows.** For a present single-valued field, exactly one row, beginning on its own line.
Whether the value shares the label's line is a property of the value's own nature, never of the
renderer: a value **opens a block-level construct** when its first line is a fenced code block's
opening fence, an unordered or ordered list item, a table row (`|`), an ATX heading (`#`), a
blockquote (`>`), or a thematic break. A value whose first line is none of these is *inline*.

**Inline**: label and value share the label's line.

| Format | Normative row form |
|---|---|
| `markdown` | `**<label>**: <value>` |
| `adoc` | `*<label>*: <value>` |
| `text` | `<label>: <value>` |
| `html` | `<div class="srs-field srs-fieldname-{name}"><strong class="srs-field-label field-label">{label}</strong>: <span class="srs-field-value field-value">{value}</span></div>` |

**Block-opening (RFC-037 Revision 4)**: the label occupies its own line, retaining the trailing
colon and carrying no value. The value begins on the line immediately following.

| Format | Label line |
|---|---|
| `markdown` | `**<label>**:` |
| `adoc` | `*<label>*:` |
| `text` | `<label>:` |
| `html` | unaffected: the value already sits in its own `span`, distinct from the label |

In the three text formats the separator, where label and value share a line, is a literal colon and
single space (U+003A U+0020); where they do not, the label line ends in the colon itself. In
`html`, the element names, nesting, order, literal colon and `srs-`-prefixed class names are
normative; inter-element whitespace is not, following the precedent [CR-036-15] sets for pinned HTML
output. Implementations SHOULD emit the single-line form so conformance fixtures have a canonical
serialisation. **These classes belong to the baseline's output specification, not to
`ext:themes-l1`:** implementations MUST emit them whether or not that extension is declared and
whether or not a Theme resolves.

The block-opening rule fixes the presentation layer instead of constraining record content
(`finding-153f4d63`): a rendering-layer quirk that dictates what a value may contain is a layer
violation in the direction the charter cares about, and the fix belongs where the defect is.

**Multi-entry rows.** A multi-entry value MUST render as a block list and MUST NOT be comma-joined.
The label occupies its own line (in `html`, its own element) and retains its trailing colon:

| Format | Label line | Entry marker |
|---|---|---|
| `markdown` | `**<label>**:` | `- ` |
| `adoc` | `*<label>*:` | `* ` |
| `text` | `<label>:` | `- ` |
| `html` | the `strong` element, inside the same `div` the scalar row uses | one `<li class="srs-field-value field-value">` per entry inside an unclassed `<ul>` |

The full `html` multi-entry row is:

Example: the html multi-entry field row.

The enclosing `div` is the same one the scalar row uses: a multi-entry row is still a field row and
must carry what [T-8] requires of one.

In the text formats the list begins on the line immediately after the label line with no blank line
between. An entry whose rendered value is empty is omitted from the list; a sequence with no
surviving entries is absent and emits no row.

**Row separation.** In `markdown`, `adoc` and `text`, implementations MUST emit a blank line between
consecutive field rows, and MUST emit a blank line after a block list's final entry before any
following row, heading or relations block. In `html` implementations MUST NOT insert a separator
element between rows. The same separation applies between consecutive relation rows in a links block.
This is structural, not cosmetic: without the blank line a following row is a CommonMark lazy
continuation of the list's last item and is swallowed into it.

**Continuation.** When a surviving entry's value spans several lines, every line after the first is
indented two spaces in `markdown` and `text` — the width of the `- ` marker, and never more, since four
spaces would make the continuation an indented code block. An entry whose value contains a blank line
remains a single list item, its subsequent blocks attached at that same content column; no blank line
terminates the item. In `adoc`, indentation does not attach a block to a list item: implementations
MUST emit a `+` continuation line before each subsequent block, and indentation is not normative there. Continuation applies to entries only — a single-valued field's
value is emitted verbatim, and any further lines sit at column zero, unindented and unaltered.

**Empty and placeholder.** A field Step 2 resolves as absent emits no row. When
`DocumentSection.emptyBehavior` is `"show-placeholder"` and the field is `required: true`,
implementations MUST emit a row carrying the literal `(empty)` — this supersedes Step 4's former
MAY. The placeholder row takes scalar form regardless of cardinality. In `html` the value element
additionally carries `srs-empty-value`. The rule does not reach the L1 View path, where
`ExportConfig.omitEmptyFields` governs.

**Class identity.** `{name}` in `srs-fieldname-{name}` is `Field.name` normalised by the five-step
rule ([T-8]), never `FieldAssignment.displayLabel` — a rendering-only label must not move a stylesheet
hook. The class vocabulary and the five-step rule are normative for baseline output independently of
whether `ext:themes-l1` is declared, so a non-declaring implementation is not required to read that
extension in order to comply. A relation row has no `Field.name`: it omits `srs-fieldname-*` and
carries `srs-relationtype-{relationTypeKey}` instead. The five-step rule has no replacement for `/`, so
step 3 deletes it and `core/depends-on` normalises to `coredepends-on` — deterministic, and noted so no
implementer treats it as a bug to fix unilaterally.

**Content.** In `markdown`, `adoc` and `text` the rendered label and value are emitted verbatim and
MUST NOT be escaped or altered, except for the continuation above — field values in this model
routinely are markup. In `html`, label and value content MUST be escaped (`&`, `<`, `>`, `"`, `'`).
The baseline performs no markup conversion, so a markdown-bearing value appears in `html` as literal
source; converted output is a Theme or L1 View concern.

**Labels.** Resolution stays exactly Step 3: `FieldAssignment.displayLabel`, falling back to raw
`Field.name`, with no humanisation or case conversion.
Tier 0 Notes emit no field rows.

**Label mode (amended by RFC-037 Rev 5).** A bound View's `FieldView.labelMode` selects which of two
forms a row takes. `inline`, the default, is every form above. `none` emits the field's rendered
value alone, with no label and no separating colon: in `markdown`, `adoc` and `text` a single-valued
value begins the row at column zero, whether or not its first line opens a block-level construct,
and a multi-entry value keeps its block list with the label line omitted; in `html` the `strong`
label element and the literal colon are not emitted, and the enclosing `div`, its classes and the
value element are unchanged. Row separation, continuation, entry omission, absence, escaping and the
class vocabulary apply to a `none` row exactly as to an `inline` one. A `FieldView` reaches a row
only where a View is bound to the rendering; where none is, `inline` applies.

`labelMode` is presentation only, in the sense Invariant 13 fixes for `displayLabel`, `displayHint`
and `editorHintOverride`: it never affects validation, AI guidance, extraction, `fieldType`
interpretation, Relations or Discovery Text Projection, and it never changes which fields are
present in a Record or in a structured projection of it. It is not a way to remove a field from
rendering. `FieldView.visible` is that, and a row whose label is suppressed still carries its whole
value. `labelMode` is the only mechanism by which a field row's label is omitted: a Theme neither
suppresses a label it did not suppress nor restores one it did, and `fieldRow` keeps wrapping,
unchanged, what the baseline emits ([T-3]).

**[FR-037-20]** `FieldView.labelMode` is an optional string whose value MUST be `"inline"` or
`"none"`; when absent, `"inline"` applies. Under `"inline"` implementations MUST emit the forms above.
Under `"none"`, on every path these rules cover, implementations MUST emit the field's rendered value
with no resolved label and no separating colon, in the per-format forms described above. Row
separation, continuation, entry omission, absence, escaping and the class vocabulary apply
unchanged.

**[FR-037-21]** `labelMode` is presentation only (Invariant 13). It MUST NOT affect validation, AI
guidance, extraction, `fieldType` interpretation, Relations or Discovery Text Projection, and it MUST
NOT change which fields are present in a Record or in any structured projection of it. It MUST NOT be
used to remove a field from rendering; `FieldView.visible` is the sole mechanism for that.

**[FR-037-22]** `FieldView.labelMode` is the only mechanism by which a field row's label is omitted.
A Theme MUST NOT suppress a label that `labelMode` did not, and MUST NOT reintroduce one that it did;
`ElementTemplates.fieldRow` continues to wrap, unchanged, what these rules emit ([T-3]).

**Conformance boundary (amended by RFC-037 Rev 5).** These forms bind any implementation emitting a
`Composition` in `markdown`, `adoc`, `text` or `html`, whether or not a section's `renderViewId` (or
a `typeDispatch` binding) resolves a View for it. A bound View still decides which rows are emitted
and in what order: its `omitEmptyFields`, `fieldOrder` and `preamble` apply unchanged, and [T-10]
still applies `fieldRow` to each surviving row. The forms above say what each surviving row looks
like, on both paths. They do not bind native application UI that is not emitting a `Composition`; a
client-side `Composition` renderer in a covered format is not exempt.




## Extensions

How a repository declares which independently adoptable capability modules it implements, and the behavioural requirements that activate only when two declared extensions are present together. Most extensions have a natural home and their capability is documented there, beside the concept they extend — ext:lifecycle beside Lifecycle, ext:views-l1 beside View, and so on. Addressability (the live cursor; the Address itself is core, in Part: Foundations) and Discovery are documented here in full because each is itself a whole capability with no single host concept elsewhere. This Part also documents the conversation/SRS boundary that several of these extensions build on.

Extensions are optional, independently adoptable capability modules. Each declares its identifier, dependencies, and the types it defines.

<!-- srs-generated:extension-index:start -->
| Extension | Identifier | Depends on |
|---|---|---|
| Addressability | `ext:addressability` | — |
| Cross-Field Validation | `ext:cross-field-validation` | — |
| Discovery | `ext:discovery` | `ext:lifecycle` |
| Import Tracking | `ext:import-tracking` | — |
| Lifecycle | `ext:lifecycle` | — |
| Protocol | `ext:protocol` | — |
| Recommended Relations (compatibility label only) | `ext:recommended-relations` | — |
| Registry | `ext:registry` | — |
| Repository | `ext:repository` | — |
| Slices | `ext:slices` | — |
| Themes L1 | `ext:themes-l1` | `ext:views-l2` |
| Type Inheritance | `ext:type-inheritance` | — |
| Views L1 | `ext:views-l1` | — |
| Views L2 | `ext:views-l2` | `ext:views-l1` |
<!-- srs-generated:extension-index:end -->

**Notes**: No extension is required for core conformance, and an implementation adopts only what it needs. The table below is the full list of live extensions and their dependencies; each extension's own capability is documented beside the concept it extends instead of here, unless it has no single host concept — Addressability (its live cursor; the Address itself is core, in Part: Foundations, RFC-049) and Discovery are the two exceptions, documented in full elsewhere in this Part.

##### Import Tracking

**Extension ID**: ext:import-tracking

**Status**: live

**Adds**: Recording, for a consumer that receives packages from an upstream publisher, what was imported, whether local content has diverged from the upstream source, and whether the upstream has moved ahead since. Divergence and update conflicts are detected and surfaced rather than silently overwritten or silently missed.

**Cost of Non-Adoption**: Without it, a consumer that imports packages from an upstream publisher keeps no record of what it imported or from where, and cannot detect when local content has diverged from the upstream source or when the upstream has moved ahead — a divergence or update conflict is silently overwritten or silently missed instead of being surfaced.


##### Cross-Field Validation

**Extension ID**: ext:cross-field-validation

**Status**: live

**Adds**: `CrossFieldRule` and the `validationRules` property, for Type constraints that span more than one Field — `ValidationRule` alone only handles single-field constraints. Formally specified by RFC-019 (srs#139), which states the normative conformance rules (R0–R11).

**Cost of Non-Adoption**: Without it, a Type can constrain each Field individually via `ValidationRule` but cannot express or enforce a constraint that depends on more than one Field's value together.


##### Views L1

**Extension ID**: ext:views-l1

**Status**: live

**Adds**: Views: named, versioned presentations over a Field set — which field rows appear, in what order, under what labels, with what editor hints, and whether each is visible — required for rendering and export workflows.

**Cost of Non-Adoption**: Without it, a Record's Fields can be read directly but there is no named, versioned presentation layer governing which rows a rendering or export workflow shows, in what order, under what labels, or with what visibility.


##### Views L2

**Extension ID**: ext:views-l2

**Status**: live

**Adds**: Document-level projection: assembling multiple Records into a rendered document via a `Composition`, dispatching each section's field content to an L1 `View`, with its own `ExportConfig` attachment point for document-level rendering (distinct from the one on `View` itself) and ordering support through `DocumentSection.ordering.source`. Requires `ext:views-l1`, whose per-record field rendering it composes over.

Ordering support is `DocumentSection.ordering.source` (`arranged` or `rule`), and `ordering.memberOrder` is retired ([R8]): an arranged section renders the container's own entry order and depth ([R9]).

**Cost of Non-Adoption**: Without it, an implementation can render a single Record through an L1 `View` but cannot assemble multiple Records into a composed, multi-section document — there is no `Composition` to dispatch sections to Views, order members, or attach document-level `ExportConfig`.


##### Themes L1

**Extension ID**: ext:themes-l1

**Status**: live

**Adds**: A visual presentation layer for `Composition`: brand identity, typography, stylesheets, cover pages, and element wrapping attached to a rendered document without altering its semantic structure. Requires `ext:views-l2`, whose document-level assembly it visually layers atop.

**Cost of Non-Adoption**: Without it, `Composition.themeRef` and `Composition.themeVariants` must be ignored rather than applied — an implementation renders a document's semantic structure with no brand identity, typography, stylesheet, cover page, or element-wrapping layer on top of it.


##### Recommended Relations (compatibility label only)

**Extension ID**: ext:recommended-relations

**Status**: live

**Adds**: Historically, a recommended (not required) set of seven canonical relation types for a repository to declare. Retired as of RFC-005: the canonical vocabulary (`contains`, `depends-on`, `supersedes`, `refines`, `derived-from`, `evidences`, `precedes`) is now provided unconditionally as installed `RelationTypeDefinition` records in the `com.semanticops.srs` package, so there is nothing left for declaring this extension to add.

**Cost of Non-Adoption**: None. The canonical relation definitions are available to any repository using the SRS package regardless of whether this extension is declared; an implementation that previously declared `ext:recommended-relations` may remove it without loss.


##### Lifecycle

**Extension ID**: ext:lifecycle

**Status**: live

**Adds**: `Lifecycle`: an installable, referenceable container of `LifecycleState`s and `LifecycleTransition`s, fully integrated with the vocabulary substrate (RFC-006) as a `VocabularyEntry` specialisation. Required for governance tools, decision logs, and any implementation where records progress through defined states.

**Cost of Non-Adoption**: Without it, a record has no defined-state progression to govern: no installable `Lifecycle` container, no `LifecycleState`/`LifecycleTransition` vocabulary, and no state machine for governance tooling or decision logs to drive off.


##### Discovery

**Extension ID**: ext:discovery

**Status**: live

**Adds**: **Required for**: any implementation that supports querying and filtering instances across a repository — CLI, web UI, search engine, or API.

Defines the **Discovery Contract**: a portable, implementation-agnostic specification of how SRS repositories are queried. Covers structured filter axes, the Text Projection algorithm, normalization rules, and the consistency rule separating exact-match structured filters from the content-match recall floor.

Example: the `DiscoveryQuery` shape. An instance matches a `DiscoveryQuery` if and only if it satisfies all predicates whose values are specified; unspecified predicates are wildcards.

Example: the `TextSegment` shape.

For Tier 2, a Field is searchable only when `fieldType.datatype == "string"` and `fieldType.format` is absent or one of `"plain"`, `"markdown"`, or `"uri"` (RFC-032 Rev 7). `valueDomain` and cardinality do not restrict searchability. `format: "uuid"`, `format: "email"`, and datatypes `number`, `integer`, `boolean`, `date`, `date-time`, `ref`, `dependent`, and `map` are non-searchable. Inline-composite recursion is not defined.

The Text Projection algorithm runs differently per tier. For Tier 2 (Record): for each `fieldValue` in `fieldValues` array order, resolve the Field and apply the RFC-032 Rev-7 searchability predicate; if eligible and non-empty, emit one `TextSegment` for a single-cardinality value or one per array element for list cardinality, in order; after all field values, emit one segment per tag, and optionally emit `displayLabel` segments after tags. For Tier 0 (Note): if `title` is non-empty, emit a leading `note-title` segment; for each `section[]` in order, emit a `note-section` segment if `content` is non-empty; after sections, emit tag segments.

Normalization is applied at match time, not at segment construction time: apply Unicode NFC, fold to lowercase (Unicode simple case folding), and do not strip punctuation, diacritics, or whitespace.

Structured filter axes (`typeId`, `typeNamespace`, `typeName`, `containerId`, `tag`, `lifecycleState`, `lifecycleStates`, `excludeLifecycleStates`, `tier`) are exact-match predicates: two conforming implementations with identical data MUST return identical result sets. Content matching (`contentMatch`) is a recall-floor rule: implementations MUST include every instance whose Text Projection contains a segment whose normalized text contains the normalized query as a substring; additional results and alternative ranking are explicitly permitted. When both structured filters and `contentMatch` are specified, an instance MUST satisfy both the exact-match structured predicates AND the content recall-floor predicate.

A self-contained fixture repository with expected result sets lives under `srs/conformance/discovery/`. Example: the discovery conformance fixture layout. An implementation that declares `ext:discovery` MUST pass all fixture scenarios (`exactMatch:true` scenarios exactly; `exactMatch:false` scenarios as a superset). A scenario MAY additionally carry an `expectedSegments` expectation — `{ instanceId, fieldName, segments: string[] }` — naming the exact ordered `TextSegment` sequence one field of one instance must project; when present, the implementation's segment COUNT and ORDER for that field MUST match `segments` exactly (RFC-012 R11; srs#483 closes the gap left by `expectedInstanceIds` alone, which cannot express I-120's "one segment per array element in order" rule).

**Cost of Non-Adoption**: Without it, an implementation may filter and search its own repository however it likes, but offers no portably interoperable Discovery Contract: two conforming implementations queried against identical data are not guaranteed to return identical structured-filter result sets, and there is no shared Text Projection, normalization, or consistency rule for content matching to build against.


##### The `DiscoveryQuery` shape

```typescript
{
  typeId?:         UUID      // exact match on Record.typeId
  typeNamespace?:  string    // exact match on Record.typeNamespace
  typeName?:       string    // exact match on Record.typeName
  containerId?:    UUID      // instance is a member of this container (RFC-009 I-66)
  tag?:            string[]  // AND semantics: all tags must be present
  lifecycleState?: string    // exact match on Record.lifecycleState (ext:lifecycle)
  lifecycleStates?: string[] // OR semantics: matches ANY listed lifecycleState (ext:lifecycle) [RFC-012 Rev 12, srs#525]
  excludeLifecycleStates?: string[] // excludes instances whose lifecycleState matches any listed value, applied after lifecycleState/lifecycleStates (ext:lifecycle) [RFC-012 Rev 7]
  tier?:           0 | 2     // instance tier (Note=0, Record=2; Tier 1/TypedRecord removed, rfc-decision-53635966 — the numbering gap is retained deliberately)
  contentMatch?:   string    // free-text recall-floor predicate
}
```


##### The `TextSegment` shape

```typescript
{
  fieldId:   string  // UUID for package-resolved fields; sentinel string for special segments
  fieldName: string  // field name or sentinel
  text:      string  // raw stored value (normalization applied at match time)
}
```

Sentinels: `"note-title"`, `"note-section"`, `"tag"`, `"label"`.


##### The discovery conformance fixture layout

```
srs/conformance/discovery/
  fixture-repo/   # valid SRS repository with 8 Tier-2 Records, 1 Tier-0, 2 Containers
  scenarios.json  # named query scenarios with expectedInstanceIds and exactMatch flags
```


##### Changelog

**Extension ID**: ext:changelog

**Content**: **Status: Dormant** (removed under `rfc-decision-2a1e1590`, 2026-08-21). The 2026-08-21 usage attestation found zero `changelog/changelog.json` files anywhere in the corpus: the mechanism was speculative, never exercised in production. It is removed under the dormancy rule (`rfc-decision-cce3c00e`) alongside the per-field Revision sidecar mechanism it paired with, removed by the same ruling.

**Removed surface** (historical, introduced by RFC-018, srs#141): the ChangelogCollection/ChangelogEntry schema (`changelog.json`); the `srs changelog list` CLI command. `manifest.changelogPath` is deprecated, not deleted, so existing declarations remain readable.

**Return trigger**: a consumer needs transition history or field-level audit — anticipated first claimant is the muDemocracy Decision Log governance audit surface. When a real consumer's requirements are known, the mechanism is redesigned against them, not reinstated as specified here.

**Status**: dormant


##### Slices

**Extension ID**: ext:slices

**Status**: live

**Adds**: Exporting a subset of a repository, scoped to a container's membership, as a standalone, independently openable `.srs` archive (a *slice*). A slice carries the records reachable from the container, the packages those records use (each whole and unchanged, with its own identity), intra-slice Relations, and referenced source documents — a valid RFC-017 `.srs` archive that any SRS tool can open, validate, and render on its own.

**Cost of Non-Adoption**: Without it, an implementation cannot produce a standalone, independently openable subset of a repository scoped to a container; a consumer who needs only part of a repository must be given the whole repository, or a bespoke, non-conformant export.


##### Generated reference: `SourceDocumentMeta`

**Referenced Type Id**: 4c000022-0000-4000-a000-000000000022

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `source-document-meta` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `documentId` | string | yes | format: uuid | core | ext:repository — stable identifier for a source document, used as SourceReference.sourceId when sourceType is repository-document. |
| `contentPath` | string | yes | — | core | Relative path from source-documents/ to the document file (RFC-017). |
| `contentType` | string | yes | — | core | MIME type of the source document content. |
| `encoding` | string | no | — | core | Character encoding of the content file, e.g. utf-8. |
| `language` | string | no | — | core | BCP 47 language tag, e.g. en-GB. |
| `title` | string | no | — | core | Human-readable title. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `processingNote` | string | no | — | core | Caveats about quality or completeness of the source material. |
| `excerpt` | ref → `source-excerpt` (inline) | no | — | core | ext:repository — repository-local excerpt provenance (RFC-017). |
| `date` | date | no | — | core | Date the source document was produced or recorded. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |
| `importedAt` | date-time | no | — | core | ISO-8601 timestamp at which this definition was imported. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/source-document-meta.json>

**Compact pseudo-IDL**

```typescript
source-document-meta {
  documentId: string // ext:repository — stable identifier for a source document, used as SourceReference.sourceId when sourceType is repository-document.
  contentPath: string // Relative path from source-documents/ to the document file (RFC-017).
  contentType: string // MIME type of the source document content.
  encoding?: string // Character encoding of the content file, e.g. utf-8.
  language?: string // BCP 47 language tag, e.g. en-GB.
  title?: string // Human-readable title.
  description?: string // Human-readable description of this entity.
  processingNote?: string // Caveats about quality or completeness of the source material.
  excerpt?: ref → `source-excerpt` (inline) // ext:repository — repository-local excerpt provenance (RFC-017).
  date?: date // Date the source document was produced or recorded.
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
  importedAt?: date-time // ISO-8601 timestamp at which this definition was imported.
}
```


##### Generated reference: `Manifest`

**Referenced Type Id**: 4c00002e-0000-4000-a000-00000000002e

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `manifest` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `srsVersion` | string | yes | — | core | SRS spec version this repository conforms to, e.g. '2.0' or '2.0-draft'. |
| `dataModelRevision` | integer | no | minimum: 0 | core | RFC-033/#265 — monotonic integer generation stamp for operational data-model migrations. Absent means revision 0. |
| `repositoryId` | string | yes | format: uuid | core | Stable UUID for this repository (or, on a Slice, the source repository it was exported from). Never changes on copy or export. |
| `namespace` | string | no | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `title` | string | yes | — | core | Human-readable title. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `declaredExtensions` | string[] | no | — | core | SRS extensions this repository conforms to, e.g. ['ext:lifecycle', 'ext:views-l1']. |
| `rootContainerId` | string | yes | format: uuid | core | RFC-052 [R1]: the containerId of the repository's root container, a Container in the container set (containers/) that is the repository's identity object and the top of structural navigation (RFC-013). |
| `packageRef` | ref → `package-ref` (inline) | no | — | core | Reference to the SRS Package that supplies field and type definitions (single package). |
| `packageRefs` | ref → `package-ref` (inline)[] | no | — | core | References to one or more SRS Packages (RFC-014 Change C, multi-package/multi-version repositories). |
| `upstreamPackage` | ref → `upstream-package` (inline) | no | — | core | RFC-014 (ext:import-tracking) — top-level normative provenance stamp for a repository initialised from an upstream Package. |
| `sourceDocumentsPath` | string | no | — | core | Relative path from manifest.json to the source-documents/ directory. |
| `aiGuidance` | ref → `repository-ai-guidance` (inline) | no | — | core | Comprehension guidance for AI agents reading this repository (Manifest.aiGuidance — a distinct, narrower shape from the generic AiGuidance value object). |
| `renderedPresentations` | ref → `rendered-presentation` (inline)[] | no | — | core | RFC-015 [N+31] — declared presentations for this repository. |
| `slice` | ref → `slice` (inline) | no | — | core | ext:slices (RFC-026) — present when this archive is a partial export (slice) of a source repository. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/manifest.json>

**Compact pseudo-IDL**

```typescript
manifest {
  srsVersion: string // SRS spec version this repository conforms to, e.g. '2.0' or '2.0-draft'.
  dataModelRevision?: integer // RFC-033/#265 — monotonic integer generation stamp for operational data-model migrations. Absent means revision 0.
  repositoryId: string // Stable UUID for this repository (or, on a Slice, the source repository it was exported from). Never changes on copy or export.
  namespace?: string // Reverse-DNS logical grouping.
  title: string // Human-readable title.
  description?: string // Human-readable description of this entity.
  declaredExtensions?: string[] // SRS extensions this repository conforms to, e.g. ['ext:lifecycle', 'ext:views-l1'].
  rootContainerId: string // RFC-052 [R1]: the containerId of the repository's root container, a Container in the container set (containers/) that is the repository's identity object and the top of structural navigation (RFC-013).
  packageRef?: ref → `package-ref` (inline) // Reference to the SRS Package that supplies field and type definitions (single package).
  packageRefs?: ref → `package-ref` (inline)[] // References to one or more SRS Packages (RFC-014 Change C, multi-package/multi-version repositories).
  upstreamPackage?: ref → `upstream-package` (inline) // RFC-014 (ext:import-tracking) — top-level normative provenance stamp for a repository initialised from an upstream Package.
  sourceDocumentsPath?: string // Relative path from manifest.json to the source-documents/ directory.
  aiGuidance?: ref → `repository-ai-guidance` (inline) // Comprehension guidance for AI agents reading this repository (Manifest.aiGuidance — a distinct, narrower shape from the generic AiGuidance value object).
  renderedPresentations?: ref → `rendered-presentation` (inline)[] // RFC-015 [N+31] — declared presentations for this repository.
  slice?: ref → `slice` (inline) // ext:slices (RFC-026) — present when this archive is a partial export (slice) of a source repository.
  createdAt: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `View`

**Referenced Type Id**: 4c00003c-0000-4000-a000-00000000003c

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `view` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `compatibleTypes` | string[] | no | — | core | Optional Type-key hints (namespace/name) a View was designed for. Informational only. |
| `exportConfig` | ref → `export-config` (inline) | no | — | core | The shared render-output configuration shape (ext:views-l1), attached at both Composition and View (srs#525: one shape, two attachment points). |
| `aiGuidance` | ref → `view-ai-guidance` (inline) | no | — | core | Guidance for AI agents using a View (View.aiGuidance — a distinct, narrower shape from the generic AiGuidance value object: purpose + extraction only). |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/view.json>

**Compact pseudo-IDL**

```typescript
view {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description: string // Human-readable description of this entity.
  compatibleTypes?: string[] // Optional Type-key hints (namespace/name) a View was designed for. Informational only.
  exportConfig?: ref → `export-config` (inline) // The shared render-output configuration shape (ext:views-l1), attached at both Composition and View (srs#525: one shape, two attachment points).
  aiGuidance?: ref → `view-ai-guidance` (inline) // Guidance for AI agents using a View (View.aiGuidance — a distinct, narrower shape from the generic AiGuidance value object: purpose + extraction only).
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `FieldView`

**Referenced Type Id**: 4c00003a-0000-4000-a000-00000000003a

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `field-view` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `fieldId` | ref → `field` (id) | yes | — | core | References a Field by its stable id (reference mode closes the metacircular loop). |
| `order` | integer | yes | minimum: 0 | core | The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015). |
| `required` | boolean | no | — | core | Whether this field must be populated before a Record can be logged. |
| `visible` | boolean | no | — | core | Default: true. Whether a FieldView/RecordPropertyView row is shown. |
| `labelMode` | string | no | enum: "inline" \| "none" | core | RFC-037 Revision 5. FieldView.labelMode, presentation only (Invariant 13). 'inline' (the default) carries the row's resolved label; 'none' emits the value alone, with no label and no separating colon. |
| `displayLabel` | string | no | — | core | Context-specific label override for this field within this Type. |
| `displayHint` | string | no | — | core | Rendering-only hint text override for a single inherited FieldAssignment (presentation; stays per 6523cf5e). |
| `editorHintOverride` | string | no | — | core | Presentation only (RFC-036 [CR-036-20]/[CR-036-21]). Supersedes Field.editorHint for Records rendered/edited through this View. |
| `compositeRenderer` | ref → `composite-renderer-binding` (inline) | no | — | core | RFC-036 — render a FieldView's composite-range value through a named composite renderer. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/view.json#/$defs/FieldView>

**Compact pseudo-IDL**

```typescript
field-view {
  fieldId: ref → `field` (id) // References a Field by its stable id (reference mode closes the metacircular loop).
  order: integer // The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015).
  required?: boolean // Whether this field must be populated before a Record can be logged.
  visible?: boolean // Default: true. Whether a FieldView/RecordPropertyView row is shown.
  labelMode?: string // RFC-037 Revision 5. FieldView.labelMode, presentation only (Invariant 13). 'inline' (the default) carries the row's resolved label; 'none' emits the value alone, with no label and no separating colon.
  displayLabel?: string // Context-specific label override for this field within this Type.
  displayHint?: string // Rendering-only hint text override for a single inherited FieldAssignment (presentation; stays per 6523cf5e).
  editorHintOverride?: string // Presentation only (RFC-036 [CR-036-20]/[CR-036-21]). Supersedes Field.editorHint for Records rendered/edited through this View.
  compositeRenderer?: ref → `composite-renderer-binding` (inline) // RFC-036 — render a FieldView's composite-range value through a named composite renderer.
}
```


##### Generated reference: `RecordPropertyView`

**Referenced Type Id**: 4c00003b-0000-4000-a000-00000000003b

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `record-property-view` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `property` | string | yes | enum: "lifecycleState" \| "tags" \| "createdAt" \| "updatedAt" | core | Record-level property presented by a RecordPropertyView row. |
| `order` | integer | yes | minimum: 0 | core | The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015). |
| `displayLabel` | string | no | — | core | Context-specific label override for this field within this Type. |
| `visible` | boolean | no | — | core | Default: true. Whether a FieldView/RecordPropertyView row is shown. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/view.json#/$defs/RecordPropertyView>

**Compact pseudo-IDL**

```typescript
record-property-view {
  property: string // Record-level property presented by a RecordPropertyView row.
  order: integer // The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015).
  displayLabel?: string // Context-specific label override for this field within this Type.
  visible?: boolean // Default: true. Whether a FieldView/RecordPropertyView row is shown.
}
```


##### Generated reference: `ExportConfig`

**Referenced Type Id**: 4c000025-0000-4000-a000-000000000025

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `export-config` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `format` | string | no | — | core | Target output format. Portable values: markdown, adoc, html, text. |
| `preamble` | string | no | — | core | Template string rendered before field values. |
| `omitEmptyFields` | boolean | no | — | core | Default: false. When true, fields with no value are omitted from output. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/composition.json#/$defs/ExportConfig>

**Compact pseudo-IDL**

```typescript
export-config {
  format?: string // Target output format. Portable values: markdown, adoc, html, text.
  preamble?: string // Template string rendered before field values.
  omitEmptyFields?: boolean // Default: false. When true, fields with no value are omitted from output.
}
```


##### Generated reference: `Composition`

**Referenced Type Id**: 4c000037-0000-4000-a000-000000000037

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `composition` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `rootTypeRefs` | ref → `exact-type-ref` (inline)[] | no | — | core | RFC-009 — when set, a Composition applies to Containers whose root Record's resolved Type matches one of these refs. |
| `sections` | ref → `document-section` (inline)[] | yes | — | core | Ordered list of sections that make up a Composition. |
| `compositeRenderers` | ref → `composite-renderer-directive` (inline)[] | no | — | core | RFC-036 — composite renderer dispatch declared at a Composition or a DocumentSection. |
| `navigationLinks` | ref → `navigation-link` (inline)[] | no | — | core | Assembly-time cross-section reading aids. Do not appear in the Relation graph. |
| `exportConfig` | ref → `export-config` (inline) | no | — | core | The shared render-output configuration shape (ext:views-l1), attached at both Composition and View (srs#525: one shape, two attachment points). |
| `depthOffset` | integer | no | minimum: 0 | core | Shifts all auto-rendered heading levels by this amount. Default: 0. |
| `themeRef` | ref → `theme-reference` (inline) | no | — | core | A pointer to a Theme (ext:themes-l1): Composition.themeRef, or a ThemeVariant's own themeRef. |
| `themeVariants` | ref → `theme-variant` (inline)[] | no | — | core | Named alternative themes selectable at render invocation. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/composition.json>

**Compact pseudo-IDL**

```typescript
composition {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description: string // Human-readable description of this entity.
  rootTypeRefs?: ref → `exact-type-ref` (inline)[] // RFC-009 — when set, a Composition applies to Containers whose root Record's resolved Type matches one of these refs.
  sections: ref → `document-section` (inline)[] // Ordered list of sections that make up a Composition.
  compositeRenderers?: ref → `composite-renderer-directive` (inline)[] // RFC-036 — composite renderer dispatch declared at a Composition or a DocumentSection.
  navigationLinks?: ref → `navigation-link` (inline)[] // Assembly-time cross-section reading aids. Do not appear in the Relation graph.
  exportConfig?: ref → `export-config` (inline) // The shared render-output configuration shape (ext:views-l1), attached at both Composition and View (srs#525: one shape, two attachment points).
  depthOffset?: integer // Shifts all auto-rendered heading levels by this amount. Default: 0.
  themeRef?: ref → `theme-reference` (inline) // A pointer to a Theme (ext:themes-l1): Composition.themeRef, or a ThemeVariant's own themeRef.
  themeVariants?: ref → `theme-variant` (inline)[] // Named alternative themes selectable at render invocation.
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `DiscoveryQuery`

**Referenced Type Id**: 4c000024-0000-4000-a000-000000000024

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `discovery-query` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `typeId` | string | no | format: uuid | core | Stable UUID of the referenced Type. |
| `typeNamespace` | string | no | — | core | Denormalized hint: the namespace of the bound Type. If it conflicts with the resolved Type, typeId wins. |
| `typeName` | string | no | — | core | Denormalized hint: the name of the bound Type. If it conflicts with the resolved Type, typeId wins. |
| `containerId` | string | no | format: uuid | core | ext:discovery DiscoveryQuery.containerId — instance is in this container's effective membership, the closure over declared roots, members and childContainerIds; a contains Relation never contributes (RFC-034 [R8], I-118). |
| `tag` | string[] | no | — | core | AND-conjunction: the instance's tags array must contain ALL of the specified values (ext:discovery DiscoveryQuery.tag). |
| `tier` | integer | no | enum: "0" \| "2" | core | ext:discovery DiscoveryQuery.tier — instance tier filter. 0 = Note, 2 = Record. Tier 1 (TypedRecord) was removed (rfc-decision-53635966); the gap in numbering is retained deliberately for reference stability. |
| `lifecycleState` | string | no | — | core | ext:lifecycle — current lifecycle state of this Record. |
| `lifecycleStates` | string[] | no | — | core | ext:discovery DiscoveryQuery.lifecycleStates — inclusive multi-value lifecycle filter, OR semantics (RFC-012 Rev 11, srs#525). |
| `excludeLifecycleStates` | string[] | no | — | core | ext:discovery DiscoveryQuery.excludeLifecycleStates — exclusion filter, applied after lifecycleState/lifecycleStates. |
| `contentMatch` | string | no | — | core | ext:discovery DiscoveryQuery.contentMatch — free-text recall-floor predicate over the Text Projection. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/discovery.json#/$defs/DiscoveryQuery>

**Compact pseudo-IDL**

```typescript
discovery-query {
  typeId?: string // Stable UUID of the referenced Type.
  typeNamespace?: string // Denormalized hint: the namespace of the bound Type. If it conflicts with the resolved Type, typeId wins.
  typeName?: string // Denormalized hint: the name of the bound Type. If it conflicts with the resolved Type, typeId wins.
  containerId?: string // ext:discovery DiscoveryQuery.containerId — instance is in this container's effective membership, the closure over declared roots, members and childContainerIds; a contains Relation never contributes (RFC-034 [R8], I-118).
  tag?: string[] // AND-conjunction: the instance's tags array must contain ALL of the specified values (ext:discovery DiscoveryQuery.tag).
  tier?: integer // ext:discovery DiscoveryQuery.tier — instance tier filter. 0 = Note, 2 = Record. Tier 1 (TypedRecord) was removed (rfc-decision-53635966); the gap in numbering is retained deliberately for reference stability.
  lifecycleState?: string // ext:lifecycle — current lifecycle state of this Record.
  lifecycleStates?: string[] // ext:discovery DiscoveryQuery.lifecycleStates — inclusive multi-value lifecycle filter, OR semantics (RFC-012 Rev 11, srs#525).
  excludeLifecycleStates?: string[] // ext:discovery DiscoveryQuery.excludeLifecycleStates — exclusion filter, applied after lifecycleState/lifecycleStates.
  contentMatch?: string // ext:discovery DiscoveryQuery.contentMatch — free-text recall-floor predicate over the Text Projection.
}
```


##### Generated reference: `TextSegment`

**Referenced Type Id**: 4c000040-0000-4000-a000-000000000040

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `text-segment` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `fieldId` | string | yes | — | core | UUID of the field definition for package-resolved fields; sentinel string for special segments: 'note-title', 'note-section', 'tag', 'label'. |
| `fieldName` | string | yes | — | core | Field name (snake_case) for package-resolved fields; sentinel string for special segments matching fieldId sentinels; or NoteSection.name for named special segments. |
| `text` | string | yes | — | core | The raw stored text value of a TextSegment. Normalization is applied at match time, not at segment construction time. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/discovery.json#/$defs/TextSegment>

**Compact pseudo-IDL**

```typescript
text-segment {
  fieldId: string // UUID of the field definition for package-resolved fields; sentinel string for special segments: 'note-title', 'note-section', 'tag', 'label'.
  fieldName: string // Field name (snake_case) for package-resolved fields; sentinel string for special segments matching fieldId sentinels; or NoteSection.name for named special segments.
  text: string // The raw stored text value of a TextSegment. Normalization is applied at match time, not at segment construction time.
}
```


##### Generated reference: `ExpectedSegments`

**Referenced Type Id**: 4c000041-0000-4000-a000-000000000041

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `expected-segments` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `instanceId` | string | yes | format: uuid | core | Stable UUID identity of a Tier 0 (Note) or Tier 2 (Record) instance — distinct from a definition's id+namespace/name/version lineage. |
| `fieldName` | string | yes | — | core | Field name (snake_case) for package-resolved fields; sentinel string for special segments matching fieldId sentinels; or NoteSection.name for named special segments. |
| `segments` | string[] | yes | — | core | The exact ordered list of TextSegment.text values expected for one field of one instance (ExpectedSegments). |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/discovery.json#/$defs/ExpectedSegments>

**Compact pseudo-IDL**

```typescript
expected-segments {
  instanceId: string // Stable UUID identity of a Tier 0 (Note) or Tier 2 (Record) instance — distinct from a definition's id+namespace/name/version lineage.
  fieldName: string // Field name (snake_case) for package-resolved fields; sentinel string for special segments matching fieldId sentinels; or NoteSection.name for named special segments.
  segments: string[] // The exact ordered list of TextSegment.text values expected for one field of one instance (ExpectedSegments).
}
```


##### Generated reference: `ConformanceScenario`

**Referenced Type Id**: 4c000042-0000-4000-a000-000000000042

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `conformance-scenario` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `query` | ref → `discovery-query` (inline) | yes | — | core | The DiscoveryQuery a ConformanceScenario executes against the fixture repo. |
| `expectedInstanceIds` | string[] | yes | format: uuid | core | Minimum required result set for a ConformanceScenario. For exactMatch:true scenarios, this is also the maximum. |
| `exactMatch` | boolean | yes | — | core | If true, the result set MUST equal expectedInstanceIds exactly. If false, the result set MUST be a superset. |
| `expectedSegments` | ref → `expected-segments` (inline) | no | — | core | Optional structured expectation over one field of one instance's exact ordered TextSegment sequence (ConformanceScenario.expectedSegments). |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/discovery.json#/$defs/ConformanceScenario>

**Compact pseudo-IDL**

```typescript
conformance-scenario {
  name: string // Machine-readable name within the namespace; snake_case.
  description: string // Human-readable description of this entity.
  query: ref → `discovery-query` (inline) // The DiscoveryQuery a ConformanceScenario executes against the fixture repo.
  expectedInstanceIds: string[] // Minimum required result set for a ConformanceScenario. For exactMatch:true scenarios, this is also the maximum.
  exactMatch: boolean // If true, the result set MUST equal expectedInstanceIds exactly. If false, the result set MUST be a superset.
  expectedSegments?: ref → `expected-segments` (inline) // Optional structured expectation over one field of one instance's exact ordered TextSegment sequence (ConformanceScenario.expectedSegments).
}
```


##### Generated reference: `Theme`

**Referenced Type Id**: 4c00004a-0000-4000-a000-00000000004a

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `theme` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `targets` | string[] | yes | minItems: 1 | core | Output formats a Theme is designed for (e.g. 'html', 'markdown'). MUST contain at least one entry (Rule [T-1b]). |
| `assets` | map<string, ref> | no | — | core | ext:themes-l1 Theme.assets — named asset declarations, keyed by name (unique within the Theme). Referenced in templates as {{asset:name}}. |
| `cssClassFields` | string[] | no | format: uuid | core | fieldIds whose values are injected as CSS classes on record wrapper elements (RFC-032 Rev-7 [T-9]). |
| `pageTemplates` | ref → `page-templates` (inline) | no | — | core | Theme.pageTemplates — page-level chrome for paginated output formats. |
| `elementTemplates` | ref → `element-templates` (inline) | no | — | core | Theme.elementTemplates — templates that wrap auto-rendered content at each structural level. |
| `stylesheet` | ref → `stylesheet-declaration` (inline) | no | — | core | Theme.stylesheet — the theme's CSS declaration. |
| `typography` | ref → `typography-hints` (inline) | no | — | core | Theme.typography — informative typography hints. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |
| `updatedAt` | date-time | no | — | core | ISO-8601 timestamp of the most recent update. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/theme.json>

**Compact pseudo-IDL**

```typescript
theme {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description: string // Human-readable description of this entity.
  targets: string[] // Output formats a Theme is designed for (e.g. 'html', 'markdown'). MUST contain at least one entry (Rule [T-1b]).
  assets?: map<string, ref> // ext:themes-l1 Theme.assets — named asset declarations, keyed by name (unique within the Theme). Referenced in templates as {{asset:name}}.
  cssClassFields?: string[] // fieldIds whose values are injected as CSS classes on record wrapper elements (RFC-032 Rev-7 [T-9]).
  pageTemplates?: ref → `page-templates` (inline) // Theme.pageTemplates — page-level chrome for paginated output formats.
  elementTemplates?: ref → `element-templates` (inline) // Theme.elementTemplates — templates that wrap auto-rendered content at each structural level.
  stylesheet?: ref → `stylesheet-declaration` (inline) // Theme.stylesheet — the theme's CSS declaration.
  typography?: ref → `typography-hints` (inline) // Theme.typography — informative typography hints.
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
  updatedAt?: date-time // ISO-8601 timestamp of the most recent update.
}
```


##### Generated reference: `SrsjEnvelope`

**Referenced Type Id**: 4c00004b-0000-4000-a000-00000000004b

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `srsj-envelope` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `srsj` | string | yes | — | core | The .srsj archive's version-gate string ([R24]). |
| `manifest` | ref → `manifest` (inline) | yes | — | core | The archived repository's Manifest (validates against manifest.json). |
| `data` | map<string, open> | yes | — | core | Flat map keyed by the file's relative path within the repository tree to that file's parsed JSON content. Distinct from the `meta` extension bag — this is the archive's actual file payload, not open metadata. |
| `readme` | ref → `bundled-readme` (inline) | no | — | core | RFC-045 [R2]: an optional readme carried by a travelling form, its actual path within the artifact and its UTF-8 text. Opaque: no model fact is derived from it ([R1]). |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/srsj-envelope.json>

**Compact pseudo-IDL**

```typescript
srsj-envelope {
  srsj: string // The .srsj archive's version-gate string ([R24]).
  manifest: ref → `manifest` (inline) // The archived repository's Manifest (validates against manifest.json).
  data: map<string, open> // Flat map keyed by the file's relative path within the repository tree to that file's parsed JSON content. Distinct from the `meta` extension bag — this is the archive's actual file payload, not open metadata.
  readme?: ref → `bundled-readme` (inline) // RFC-045 [R2]: an optional readme carried by a travelling form, its actual path within the artifact and its UTF-8 text. Opaque: no model fact is derived from it ([R1]).
}
```


##### Generated reference: `FieldRef`

**Referenced Type Id**: 4c00003d-0000-4000-a000-00000000003d

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `field-ref` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `fieldId` | ref → `field` (id) | yes | — | core | References a Field by its stable id (reference mode closes the metacircular loop). |
| `typeId` | string | no | format: uuid | core | Stable UUID of the referenced Type. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/protocol.json#/$defs/FieldRef>

**Compact pseudo-IDL**

```typescript
field-ref {
  fieldId: ref → `field` (id) // References a Field by its stable id (reference mode closes the metacircular loop).
  typeId?: string // Stable UUID of the referenced Type.
}
```


##### Generated reference: `ProtocolStage`

**Referenced Type Id**: 4c00003e-0000-4000-a000-00000000003e

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `protocol-stage` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `stageId` | string | yes | — | core | Stable key within this Protocol. Referenced by other stages' dependsOn (Invariant 29). |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `order` | integer | yes | minimum: 0 | core | The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015). |
| `purpose` | string | no | — | core | What this field/type captures (1-2 sentences). |
| `question` | string | no | — | core | The core question this stage answers. |
| `dependsOn` | string[] | no | — | core | stageId values within the enclosing Protocol — epistemic dependencies, not just ordering. A stage may not depend on itself (Invariant 29). |
| `completionCriteria` | string | no | — | core | How to know this stage is sufficient to proceed. |
| `contributesTo` | ref → `field-ref` (inline)[] | no | — | core | The Record Fields this stage feeds (Invariant 30). |
| `outputType` | string | no | format: uuid | core | Present when this stage produces its own intermediate Record. A LINEAGE reference (bare UUID; rfc-decision-c8704763) to the Type this stage produces its own intermediate Record as — the effective package set resolves it. typeVersion is dropped (version-optional hybrids are forbidden). |
| `aiGuidance` | ref → `ai-guidance` (inline) | no | — | core | Inline LLM guidance for extracting/populating this field or type. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/protocol.json#/$defs/ProtocolStage>

**Compact pseudo-IDL**

```typescript
protocol-stage {
  stageId: string // Stable key within this Protocol. Referenced by other stages' dependsOn (Invariant 29).
  name: string // Machine-readable name within the namespace; snake_case.
  order: integer // The declared composition order of this field within the Type — structure, not presentation. Feeds canonical serialisation and provides the render default; a View may override for display (RFC-015).
  purpose?: string // What this field/type captures (1-2 sentences).
  question?: string // The core question this stage answers.
  dependsOn?: string[] // stageId values within the enclosing Protocol — epistemic dependencies, not just ordering. A stage may not depend on itself (Invariant 29).
  completionCriteria?: string // How to know this stage is sufficient to proceed.
  contributesTo?: ref → `field-ref` (inline)[] // The Record Fields this stage feeds (Invariant 30).
  outputType?: string // Present when this stage produces its own intermediate Record. A LINEAGE reference (bare UUID; rfc-decision-c8704763) to the Type this stage produces its own intermediate Record as — the effective package set resolves it. typeVersion is dropped (version-optional hybrids are forbidden).
  aiGuidance?: ref → `ai-guidance` (inline) // Inline LLM guidance for extracting/populating this field or type.
}
```


##### Generated reference: `Protocol`

**Referenced Type Id**: 4c00003f-0000-4000-a000-00000000003f

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `protocol` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | no | — | core | Human-readable description of this entity. |
| `targetType` | string | yes | format: uuid | core | The Record type this Protocol converges on — a LINEAGE reference (bare UUID; rfc-decision-c8704763), never the canonical namespace/name@version form (DISPLAY-only, never stored). Empty string for loose, exploratory Protocols whose output is input context for a tighter Protocol. |
| `stages` | ref → `protocol-stage` (inline)[] | yes | — | core | The stages, in declaration order. Execution sequence is determined by dependsOn resolution, not array position; order is the declared composition order (Invariant 31). |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/protocol.json>

**Compact pseudo-IDL**

```typescript
protocol {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description?: string // Human-readable description of this entity.
  targetType: string // The Record type this Protocol converges on — a LINEAGE reference (bare UUID; rfc-decision-c8704763), never the canonical namespace/name@version form (DISPLAY-only, never stored). Empty string for loose, exploratory Protocols whose output is input context for a tighter Protocol.
  stages: ref → `protocol-stage` (inline)[] // The stages, in declaration order. Execution sequence is determined by dependsOn resolution, not array position; order is the declared composition order (Invariant 31).
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
}
```


##### Generated reference: `RelationSpec`

**Referenced Type Id**: 4c00001a-0000-4000-a000-00000000001a

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `relation-spec` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `relationType` | string | yes | — | core | The Relation type name: a canonical vocabulary entry (contains, depends-on, supersedes, refines, derived-from, evidences, precedes) or a custom namespace/name form. Shared by Relation.relationType and RelationSpec.relationType (srs#526: same meaning, different Types — reuse over duplication). |
| `sourceType` | ref → `exact-type-ref` (inline) | yes | — | core | ext:blueprint — the Record Type on the source end of a RelationSpec. |
| `targetType` | ref → `exact-type-ref` (inline) | yes | — | core | ext:blueprint — the Record Type on the target end of a RelationSpec. |
| `cardinality` | string | no | enum: "one-to-one" \| "one-to-many" \| "many-to-one" \| "many-to-many" | core | ext:blueprint — expected multiplicity constraint for a RelationSpec. |
| `required` | boolean | no | — | core | Whether this field must be populated before a Record can be logged. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/blueprint.json#/$defs/RelationSpec>

**Compact pseudo-IDL**

```typescript
relation-spec {
  relationType: string // The Relation type name: a canonical vocabulary entry (contains, depends-on, supersedes, refines, derived-from, evidences, precedes) or a custom namespace/name form. Shared by Relation.relationType and RelationSpec.relationType (srs#526: same meaning, different Types — reuse over duplication).
  sourceType: ref → `exact-type-ref` (inline) // ext:blueprint — the Record Type on the source end of a RelationSpec.
  targetType: ref → `exact-type-ref` (inline) // ext:blueprint — the Record Type on the target end of a RelationSpec.
  cardinality?: string // ext:blueprint — expected multiplicity constraint for a RelationSpec.
  required?: boolean // Whether this field must be populated before a Record can be logged.
}
```


##### Generated reference: `Blueprint`

**Referenced Type Id**: 4c00001b-0000-4000-a000-00000000001b

**Referenced Type Version**: 1

**Presentation Profile**: property-table-and-pseudo-idl

**Content**: Generated from the resolved effective `blueprint` Type — regenerate with `node scripts/gen-type-reference-tables.mjs` (RFC-040 Change J, #274 ratified ledger). Do not hand-edit.

| Property | Type / cardinality | Required | Constraints / domain | Extension owner | Description |
|---|---|---|---|---|---|
| `id` | string | yes | format: uuid | core | Globally unique, stable UUID identity of this entity. |
| `namespace` | string | yes | pattern: ^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$ | core | Reverse-DNS logical grouping. |
| `name` | string | yes | — | core | Machine-readable name within the namespace; snake_case. |
| `version` | integer | yes | minimum: 1 | core | Positive integer version within the UUID lineage. |
| `description` | string | yes | — | core | Human-readable description of this entity. |
| `rootTypes` | ref → `exact-type-ref` (inline)[] | yes | — | core | ext:blueprint — the Record Type(s) this Blueprint produces as root Records. |
| `structure` | ref → `relation-spec` (inline)[] | no | — | core | ext:blueprint — expected Relation structure between extracted Records. |
| `requiredTypes` | ref → `exact-type-ref` (inline)[] | no | — | core | ext:blueprint — TypeIds that must be present for this Blueprint to be considered complete. |
| `tags` | string[] | no | — | core | Free-form classification tags. |
| `createdAt` | date-time | yes | — | core | ISO-8601 creation timestamp. |

Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/blueprint.json>

**Compact pseudo-IDL**

```typescript
blueprint {
  id: string // Globally unique, stable UUID identity of this entity.
  namespace: string // Reverse-DNS logical grouping.
  name: string // Machine-readable name within the namespace; snake_case.
  version: integer // Positive integer version within the UUID lineage.
  description: string // Human-readable description of this entity.
  rootTypes: ref → `exact-type-ref` (inline)[] // ext:blueprint — the Record Type(s) this Blueprint produces as root Records.
  structure?: ref → `relation-spec` (inline)[] // ext:blueprint — expected Relation structure between extracted Records.
  requiredTypes?: ref → `exact-type-ref` (inline)[] // ext:blueprint — TypeIds that must be present for this Blueprint to be considered complete.
  tags?: string[] // Free-form classification tags.
  createdAt: date-time // ISO-8601 creation timestamp.
}
```


##### Type Inheritance

**Extension ID**: ext:type-inheritance

**Status**: live

**Adds**: Single inheritance between Types: a specialising Type names one base Type, gains its effective field list, and adds its own, under a substitutability constraint — a system that knows the base Type but not the specialisation can still read the inherited fields and should preserve the unknown ones rather than discard them. A specialisation may tighten an inherited optional field to required, but never relax a required one, and may never alter Field semantics.

**Cost of Non-Adoption**: Without it, Types cannot specialise one another: each Type's field list is defined independently, with no inherited base, no substitutability guarantee for a system that knows only the base Type, and no way to tighten an inherited field without redefining the Type from scratch.


##### ext:changelog

**Status: Dormant** (removed under `rfc-decision-2a1e1590`, 2026-08-21): the 2026-08-21 usage attestation found zero `changelog/changelog.json` files in the corpus; the mechanism was speculative and never exercised.

**Return trigger**: a consumer needs transition history or field-level audit - anticipated first claimant is the muDemocracy Decision Log governance audit surface. When a real consumer's requirements are known, the mechanism is redesigned against them, not reinstated as specified here.


##### ext:federation

**Status: Dormant** (removed under `rfc-decision-4f1e12e5`, 2026-08-22): the 2026-08-21 usage attestation found zero registries, events, or cross-repository relations in the corpus; the mechanism was speculative and never exercised.

**Return trigger** (verbatim from `rfc-decision-4f1e12e5`): COMMITTED, not evidence-gated - federation is core to SRS; this removal is a deliberate reset of a design that predates real practice, not a judgment on the capability. The redesign returns as a planned roadmap phase, grounded in the sharing forms that actually emerged (bundles, slices, git-hosted repositories); the owner schedules it. Cell: ♓ Portability.


##### Addressability

**Extension ID**: ext:addressability

**Status**: live

**Adds**: The live cursor over the core Address (RFC-049): the current focus of an active process run, `AttentionState`, stamped onto conversation material as it is produced, so that asking for everything said while attention was on a given field becomes a query, not a search, together with the context-query behaviour built on it. The Address itself, which makes a transcript fragment and a field on a record co-addressable, is core. For live facilitation, declare together with `ext:protocol`.

**Cost of Non-Adoption**: Without it, there is no live cursor stamped onto conversation material as it is produced: asking for everything said while attention was on a given field is not answerable as a query, and context assembly is retrospective only. Addresses themselves remain available, because the Address is core.


##### Protocol

**Extension ID**: ext:protocol

**Status**: live

**Adds**: An epistemically ordered process for building a good Record through structured conversation: named stages, each with the question it answers, the understanding it builds, how to tell it is sufficient, and which Record fields it feeds. Stages declare epistemic dependencies on other stages rather than a fixed ordering, so a stage may run once what it needs is established regardless of where it sits in the declared sequence. A Protocol is a package definition, not an instance, deliberately separated from presentation. For live facilitation, declare together with `ext:addressability` (recommended, not required).

**Cost of Non-Adoption**: Without it, there is no epistemically ordered process guiding a conversation toward a Record: no named stages, no declared epistemic dependencies between them, and no way to tell when a stage's understanding is sufficient to feed the Record fields it targets.


##### Registry

**Extension ID**: ext:registry

**Status**: live

**Adds**: A registry: one catalog of entries by kind, each mapping an identity to a locator, held outside everything it lists (RFC-049). Two kinds are defined: `package` (published, versioned definition packages, the catalog a multi-publisher ecosystem indexes) and `repository` (the repositories an implementation may resolve into and route writes to, its boundary; an entry may be read-only). For resolution the operator who loads the registry vouches for its entries; a consumer may still index several catalogs for discovery.

**Cost of Non-Adoption**: Without it, an implementation catalogs no packages and serves exactly one repository: definitions have no published catalog to look up an unfamiliar package against, and an Address naming another repository is never resolved (it stays valid, RFC-049 [R11]).


##### Repository

**Extension ID**: ext:repository

**Status**: live

**Adds**: The file-based repository format: a marker directory identifying the root, a manifest declaring the repository's stable id, its packages, its required root container and its declared extensions, and reserved folders for instances, relations, source documents and local definitions. Membership is authoritative from the tree itself — a file present under a reserved root is a member, with no manifest index to disagree with it — and the repository is operable with no running service, no registry and no network. The `.srsj` JSON Store is a single-file, lossless serialization of the same semantic content, for when portability matters more than per-file inspection. A `.srsj` can also carry the repository's readme beside `data`, as its actual path and text, restored at that path on unpack and kept on every rewrite (RFC-045, see Bundled readme); in a `.srs` a readme is one more entry at its path, ordinary application content that RFC-038 [R10] already preserves.

**Cost of Non-Adoption**: Without it, there is no standalone, directory-based repository format operable offline: no marker directory, no manifest declaring packages and root container, and no tree-authoritative membership rule. An implementation is left with the single-file `.srsj` JSON Store alone, or a bespoke storage mechanism of its own.

###### Installed package set

A package requirement check compares requirements against these members (RFC-044 [R4]).

Each `PackageRef` in the manifest's `packageRefs` contributes one member; when `packageRefs` is present `packageRef` is ignored, and otherwise `packageRef` contributes the one member. A `local` ref resolves to the package manifest at its `path`, and a `remote` ref to the package the consumer's registry holds for its `packageId`. The member's identity is the resolved manifest's `id`, and its version that manifest's `version`. When the ref's own values disagree with that manifest, the manifest wins. A ref that cannot be resolved to a readable manifest contributes a member identified by `PackageRef.packageId` and versioned by `PackageRef.packageVersion` (absent means unknown), or no member when it has no `packageId`.

Refs that resolve to the same `id` at different versions are separate members, and a requirement on that `id` is satisfied when at least one of them satisfies it. The core base package (`com.semanticops.core`, `id` `3a000001-0000-4000-a000-000000000001`) is a member, at the version of the core package the consumer implements. `upstreamPackage` contributes nothing: it records what the repository was initialised from, not what is installed.


###### Package requirement check

A consumer MAY check every `packageDependencies` entry of every member of a repository's installed set, and of a bundle before install (RFC-044 [R9]). A consumer that never checks is conforming. An unsatisfied requirement, and a `DependencyRef` that fails schema validation, MUST NOT cause a repository load to fail.

For a member `P` and an entry `D` of its `packageDependencies`, a consumer that checks MUST decide the outcome by these steps in order, and MUST NOT decide it from `namespace` or `name` (RFC-044 [R10]). (1) `D` without `packageId`: unsatisfied, reason `no-package-id`. (2) `D.packageId` equal to `P`'s own `id`: unsatisfied, reason `self-requirement`. (3) No member with that `id`: unsatisfied, reason `missing`. (4) Satisfied if any such candidate satisfies `D.version`. Otherwise the reason comes from one candidate: candidates of unknown version are not eligible (all unknown gives `version-unknown`); the chosen candidate is the highest-precedence one inside the requirement's compatibility band, or the highest overall when none is; the reason is the first version clause it fails: `incompatible`, `prerelease-excluded` or `version-too-low`. A bundle is checked the same way with `P` the bundle and the candidates drawn from the target repository. The check is not recursive.

Each unsatisfied entry MUST be reported as `package-dependency-unsatisfied`, default severity warning, with exactly one of those reasons, naming the requiring package's `id`, the entry's `packageId`, labels and `version`, and the candidates' installed versions. When a candidate's `namespace` or `name` differs from the entry's labels, the consumer MUST report `package-dependency-label-mismatch` once for the entry, default severity info. A client MAY refuse an action on `package-dependency-unsatisfied`; which actions it refuses is the client's own choice.

A `DependencyRef` without `packageId` is invalid against `package-manifest.json`, reported at error severity by a validator that checks manifests against the schema, while the load proceeds (RFC-044 [R11]). No reader or writer MAY supply a missing `packageId` by matching labels. A writer MUST preserve such an entry until it is repaired, and an exporter MUST NOT copy it into a bundle.




#### Extension Interactions

Declaring two named extensions together activates behavioural requirements that apply only when both are present in the same implementation.

**Notes**: These interactions are compositional constraints, not new extensions or new types: `ext:protocol` × `ext:addressability` and `ext:lifecycle` × `ext:addressability` (below) are the two currently defined. A pair may be formally independent yet functionally co-dependent for a given use; the requirement applies only where both are declared.

##### ext:protocol × ext:addressability

Protocol stage advancement updates `AttentionState`. This governs an implementation declaring both `ext:protocol` and `ext:addressability`: when a Protocol run advances from one stage to another, the active `AttentionState` MUST reflect the new stage before any conversation material is tagged.

Specifically:

- `AttentionState.protocolRunId` references the active Protocol run
- `AttentionState.stageId` reflects the current stage
- `AttentionState.fieldId`, when a specific field is the current focus within a stage, is set accordingly

Conversation chunks produced while `AttentionState.stageId` is set are associated with that stage. This makes stage-level Context Queries (`{runId}/{stageId}`) return the correct material.


##### ext:lifecycle × ext:addressability

**Status: Dormant** (removed under `rfc-decision-2a1e1590`, 2026-08-21). This coupling governs an implementation declaring both `ext:lifecycle` and `ext:addressability`: its required behaviour, and both of its invariants (formerly `[LC-AX1]` and `[LC-AX2]`), required a lifecycle state transition to produce a Revision snapshot per field value, tagged with `provenance.lifecycleTransition`. Every clause of this coupling was revision-dependent; with the per-field Revision mechanism removed (zero corpus use, incompletely specified: see `rfc-decision-2a1e1590`, also removed under the same ruling), no requirement survives the cut. `ext:lifecycle` and `ext:addressability` impose no cross-cutting obligation on each other while this stays dormant; each extension's own invariants are unaffected.

**Return trigger**: a consumer needs transition history or field-level audit - anticipated first claimant is the muDemocracy Decision Log governance audit surface. When a real consumer's requirements are known, the coupling is redesigned against them, not reinstated as specified here.



#### Addressability

A single addressing scheme spanning document space, process space and conversation space, so that anything that can be referred to can be named, in this repository or another (RFC-049) — and so that a transcript fragment and a field on a record are co-addressable, which is what makes an assertion linking them possible. The stable Address is core. Alongside it, `ext:addressability` provides the live cursor: the current focus of an active process run, which moves continuously and is stamped onto conversation material as it is produced. Because it is stamped at production time, asking for everything said while attention was on this field becomes a query, not a search.

**Notes**: A stable address and a live cursor are structurally similar and must not be merged: one identifies an element, the other records where focus currently is. Likewise a cursor is set live and a source reference is set retrospectively.

##### AttentionState.containerId must reference a valid…

**Number**: 34

`AttentionState.containerId` must reference a valid `Container.containerId`. Other Address components (`recordId`, `fieldId`, `protocolRunId`, `stageId`) are optional and may be absent when focus has not yet narrowed.


##### Why Address and AttentionState are needed

**Content**: 
v1 noted "focus links" as a session-layer concern without defining a mechanism. The mechanism was absent.

Without co-addressability, the transcript/SRS separation is clean in principle but broken in practice. There is no way to say "this conversation happened while we were focused on this Field." Retrospective `SourceReference` links help, but they require someone to explicitly annotate which conversation produced which value. For real-time facilitation, that annotation needs to happen live.

`AttentionState` is the live cursor. Every transcript chunk produced while a Protocol stage is active carries the current `AttentionState` as a tag. Context assembly later queries by address: "all chunks where attention was on Field X in Record Y." The annotation is free because it was captured at production time.

`Address` is the addressing scheme that makes co-addressability possible. A transcript chunk and a Field Revision are in the same address space — they can reference each other because both have resolvable addresses.

**Multi-Container addressing**: A Record may belong to more than one Container simultaneously (a task may exist in both a project Container and a sprint Container). That Record therefore has multiple valid document-space Addresses — one per Container context. This is intentional: `containerId` in a document-space `Address` is not a uniqueness constraint, it is a *context specifier*. `AttentionState.containerId` records which Container was active during a live session, making the contextual anchor explicit. When a session-tagged transcript chunk is later queried, the Container in the `AttentionState` tells you not just *what Record* was being discussed but *in which context* it was being discussed.

**Note (2026-11-02, RFC-049):** the Address is now core, and a record's Address no longer requires a container. Addresses that differ only in their container are equal (RFC-049 [R12]); the container is context, checked when the Address is resolved. This replaces "multiple valid document-space Addresses — one per Container context": a record has one Address per repository holding it, and any container given is the context of a reading.


##### Why Revision is addressable

**Content**: 
In v1, field revision was an implementation concern. The spec described when to edit in-place versus create a new Record, but individual revisions were not addressable — you could not ask "what did this field say before the last Protocol run?" at the interoperability layer.

This matters for:
- **Governance challenge**: if a Record is challenged, you need to trace which conversation produced each field value and which version was in place when a downstream decision was made.
- **Context assembly**: when generating the next draft, knowing what changed between revision 2 and revision 3 — and what conversation produced that change — is more useful than knowing only the current value.
- **Audit**: a complete audit trail requires addressable history, not just current state.

`Revision` is the addressable audit trail. It does not replace the edit-in-place vs. new-Record judgment for minor corrections. That remains an implementation concern. Revision is the interoperability layer for cases where history itself is a first-class concern.


##### Addressability as a prerequisite for live facilitation

**Content**: 
`ext:addressability` is not just about naming things. It is the mechanism that makes the conversation layer useful. Without `AttentionState`, transcript chunks have no address-time connection to the Records they inform. Without Revision, the history of a field's value is an implementation detail not visible at the interoperability layer.

Any implementation that facilitates live sessions — where conversation material is produced while people are working on specific Records and Fields — should implement `ext:addressability`. Without it, context assembly is purely retrospective, and the quality of AI assistance degrades accordingly.

**Diff rendering:** implementations rendering Revision history for governance review should support a diff view that shows field-level removals alongside additions, not only the current value. The Revision chain already provides the data needed for three useful modes: final (current value only), all markup (current value plus prior content shown as removed and new content as added), and original (the value at a specified Revision). This is a rendering pattern, not a separate data shape.

**Note (2026-11-02, RFC-049):** `ext:addressability` is now the live cursor over the core Address; the Address itself, and naming things in another repository, are core.


##### Sub-field addressing

**Content**: 
Web UI comments and annotations attached to specific text within a Field value require addressing below the Field level. `ext:addressability` currently addresses at Field granularity. Sub-field text selection addressing is architecturally possible (the Address space accommodates it) but is deferred as a separate extension.

---


##### The `AttentionState` shape

`AttentionState`, in pseudo-IDL:

```typescript
{
  containerId: UUID
  recordId?: UUID
  fieldId?: UUID
  protocolRunId?: UUID
  stageId?: string
}
```


##### ext:addressability

**Required for**: any implementation with live facilitation or multi-session extraction.

Defines the live cursor over the core Address (`AttentionState`) and the mechanisms that connect conversation material to document elements through it. The Address itself is core (RFC-049).


##### `AttentionState`

The current focus of an active Protocol run: a live cursor across the address space. `AttentionState` and the core `Address` are structurally related but serve distinct roles: an `Address` is a stable identifier for a specific element; `AttentionState` is the mutable cursor that records *where focus currently is* during an active session. An `AttentionState` value at a point in time resolves to a document-space `Address`, but it is stored separately because it changes continuously as the Protocol advances. A cursor with a `fieldId` and no `recordId` (allowed by Invariant 34) resolves to its container's Address; the `fieldId` is dropped from the resolved Address, not from the cursor (RFC-049). Its shape is unchanged by RFC-049 and it carries no `repositoryId`: a stored tag names things in the repository of the session that wrote it.

Conversation material is tagged with the active `AttentionState` as it is produced. This makes context assembly efficient: "all chunks produced while focus was on this Field" is a queryable address predicate.

Example: the `AttentionState` shape.

`AttentionState` is set live by the session or Protocol runner. `SourceReference` is set retrospectively at extraction or editorial review time. Both are needed; they answer different questions.


##### Context Query (behavioural requirement)

A conforming `ext:addressability` implementation must be able to assemble relevant material given an address (the core `Address`, RFC-049) and a purpose. This is a behavioural requirement, not a data shape.

**Required query patterns:**

| Pattern | Address | Returns |
|---|---|---|
| Field context | `{recordId}/{fieldId}` | Current value, chunks tagged to this Field, Field `aiGuidance` |
| Record context | `{recordId}` | All field values, chunks tagged to this Record, Relations, Protocol run history |
| Stage context | `{runId}/{stageId}` | All chunks produced during this stage, Fields active in this stage |

**Recommended assembly order for AI assistance:**

1. Type and Field `aiGuidance` — what this field captures, how to extract it
2. Current value — what has already been established
3. Chunks tagged to this Field via AttentionState — most focused context
4. Chunks tagged to the parent Record — broader session context
5. Related Records via Relations — structural context

**Note (2026-08-21, `rfc-decision-2a1e1590`)**: the per-field Revision snapshot mechanism (addressable field-value history, `revisionId`, revision chains, revision-trace queries) previously specified here is removed under the dormancy rule, zero corpus use, and it was incompletely specified (a PascalCase wire-format leak in its agent tag, and a coupling that named a pre-RFC-006 field). `Address`, `AttentionState`, and the Context Query requirement above are untouched by that removal. Return trigger: a consumer needs transition history or field-level audit - anticipated first claimant is the muDemocracy Decision Log governance audit surface.



#### Discovery

A portable contract for asking a repository what it holds, split deliberately into two halves that behave differently. Structured filters, over type, container, tag, tier and lifecycle state, are exact-match predicates: two conforming implementations with the same data must return the same set. Free-text content matching is a recall floor: every instance whose projected text contains the normalised query must be returned, and returning more, or ranking differently, is explicitly permitted. This is what lets a naive substring matcher and a semantic search engine both conform.

**Notes**: Matching runs over a deterministic text projection: an ordered sequence of segments derived from an instance by a stated rule about which fields are searchable, normalised at match time by Unicode NFC and case folding, with punctuation, diacritics and whitespace left intact.

##### lifecycleStates in DiscoveryQuery is an inclusive multi-value lifecycle filter

**Number**: I-142

When DiscoveryQuery carries a non-empty lifecycleStates array, implementations MUST restrict the query result to instances whose lifecycleState matches any value in the array (OR semantics). An instance with no lifecycleState MUST be excluded when lifecycleStates is present and non-empty. When lifecycleStates is absent or empty, no filtering by this field is applied and all lifecycle states (including absent) are included. Implementations that do not declare ext:lifecycle MUST ignore lifecycleStates and MUST NOT produce a validation error on its presence.

**Rationale**: Multi-value OR semantics mirrors typeFilter and enables queries that span multiple lifecycle stages (e.g. draft and active). The ext:lifecycle guard ensures that implementations without a lifecycle model are not broken by the field. Originally numbered 011-1 under RFC-011's rule-set-qualified proposal-stage numbering; relocated from package/records/ into the projection root and renumbered I-142 upon RFC-011 acceptance (srs#410, rfc-decision-628cf6c4). Retained at I-142 through the srs#525 SectionSource -> DiscoveryQuery collapse (rfc-decision-cce3c00e, rfc-decision-9ee14517): the predicate moved from SectionSource.type-query to DiscoveryQuery, now governed by RFC-012 Rev 12 (formerly RFC-011 Change A) -- identifier stability preferred over renumbering (identity over label).


##### excludeLifecycleStates in DiscoveryQuery is an exclusion lifecycle filter applied after inclusion

**Number**: I-143

When DiscoveryQuery carries a non-empty excludeLifecycleStates array, implementations MUST exclude from the query result any instance whose lifecycleState matches any value in the array. When lifecycleStates and excludeLifecycleStates are both present and non-empty, inclusion filtering (I-142) MUST be applied first; exclusion filtering is then applied to the survivors. An instance with no lifecycleState is not excluded by excludeLifecycleStates (only instances with a matching non-null lifecycleState are excluded). When excludeLifecycleStates is absent or empty, no exclusion is applied. Implementations that do not declare ext:lifecycle MUST ignore excludeLifecycleStates and MUST NOT produce a validation error on its presence.

**Rationale**: Exclusion is more forward-compatible than inclusion for the decision-log pattern: specifying excludeLifecycleStates: [superseded, abandoned] automatically includes any new lifecycle states added in future without Composition updates. Inclusion-first-then-exclusion semantics allow fine-grained control when both fields are present. Originally numbered 011-2 under RFC-011's rule-set-qualified proposal-stage numbering; relocated from package/records/ into the projection root and renumbered I-143 upon RFC-011 acceptance (srs#410, rfc-decision-628cf6c4). Retained at I-143 through the srs#525 SectionSource -> DiscoveryQuery collapse (rfc-decision-cce3c00e, rfc-decision-9ee14517): the predicate moved from SectionSource.type-query to DiscoveryQuery, now governed by RFC-012 Rev 12 (formerly RFC-011 Change B) -- identifier stability preferred over renumbering (identity over label).


##### Structured filter predicates are exact-match

**Number**: I-113

An implementation that declares `ext:discovery` MUST include in its DiscoveryQuery result set every instance that satisfies all specified structured filter predicates (`typeId`, `typeNamespace`, `typeName`, `containerId`, `tag`, `lifecycleState`, `excludeLifecycleStates`, `tier`), and MUST NOT include any instance that fails any specified structured filter predicate. (RFC-012 R1.)


##### Content-match is a guaranteed recall floor

**Number**: I-114

For a `contentMatch` predicate with normalized query string `q`, an implementation that declares `ext:discovery` MUST include every instance whose Text Projection contains at least one `TextSegment` whose normalized `text` contains `q` as a substring (case-folded NFC substring match). (RFC-012 R2.)


##### Extra content-match results are permitted

**Number**: I-115

An implementation MAY include instances beyond the recall-floor set defined by I-114 (e.g. via stemming, phonetic matching, or semantic similarity). Returning extra results does not violate `ext:discovery` conformance. (RFC-012 R3.)


##### Result ranking is implementation-defined

**Number**: I-116

An implementation MAY rank DiscoveryQuery results in any order. The recall-floor guarantee of I-114 applies to inclusion in the result set only, not to rank position. (RFC-012 R4.)


##### Structured filters and content-match compose by conjunction

**Number**: I-117

When both structured filters and `contentMatch` are specified on a DiscoveryQuery, an instance MUST satisfy all structured filter predicates (exact-match, I-113) AND the content-match recall-floor predicate (I-114). The structured-filter constraints cannot be overridden or widened by content-match extra recall. (RFC-012 R5.)


##### containerId filter uses effective container membership

**Number**: I-118

A `containerId` filter predicate MUST match an instance exactly when its id is an entry `instanceId` of the named Container or, under RFC-034 [R8]'s scoping vocabulary, of a container in its `effective(C)` closure ([R18]). Entries are read flat and `depth` is ignored ([R3]); `rootInstanceIds` is removed ([R4]) and the closure itself is unchanged.


##### Multi-tag filter uses AND semantics with vocabulary resolution

**Number**: I-119

A `tag` predicate with multiple values MUST use AND semantics — all specified tags must be present on the instance. Both query tags and stored instance tags are canonicalized via RFC-006 key-or-alias resolution when a Vocabulary is declared for the tag key; when no Vocabulary is declared, raw string comparison applies (case-sensitive). (RFC-012 R7.)


##### Text Projection includes only Fields matching the RFC-032 searchability predicate

**Number**: I-120

For Tier 2, the Text Projection MUST include a Field only when `fieldType.datatype == "string"` and `fieldType.format` is absent or one of `"plain"`, `"markdown"`, or `"uri"`. `valueDomain` does not affect searchability. A single-cardinality Field emits one segment; a list-cardinality Field emits one segment per array element in order. Fields with `format: "uuid"` or `format: "email"`, or datatype `number`, `integer`, `boolean`, `date`, `date-time`, `ref`, `dependent`, or `map`, MUST NOT contribute `TextSegment`s. (RFC-012 R8; RFC-032 Rev-7 erratum.)


##### Text Projection includes tags; display labels are optional

**Number**: I-121

The Text Projection MUST include `tags` array entries as `TextSegment`s after field segments. An implementation MAY additionally include `FieldAssignment.displayLabel` values as segments after tags — this is not required, and two conforming implementations may differ on whether display-label segments are included. (RFC-012 R9.)


##### Text normalization is NFC + case folding, no stripping

**Number**: I-122

Normalization of `TextSegment.text` MUST apply Unicode Normalization Form C (NFC) followed by Unicode simple case folding (locale-independent). Implementations MUST NOT strip punctuation, diacritics, or whitespace during this normalization step; additional stemming or tokenization is permitted for ranking purposes only, not as a substitute for the normalized canonical search string. (RFC-012 R10.)


##### Field facets

An implementation that reports none is unaffected, and `discovery.json` gains no shape. A client that wants a merged view can sum the facets that share a `field` label.

**[R3]** *(Facets are per Field.)* An implementation that reports per-field facets over a match set MUST make each reported facet correspond to exactly one Field `id`. Two facets in one result MUST NOT carry the same `fieldId`. Each facet MUST carry `fieldId` (the Field's `id`) and `field` (the Field's `name`). A value MUST be counted only in the facet of the Field that the record's version-pinned Type assigns, in its effective field set (RFC-040 Change A), at the key the value is stored under. A value whose Type does not resolve, or whose key matches no assignment, MUST NOT be counted in any per-Field facet. Where an implementation orders facets and two facets tie, it MUST break the tie by ascending lexicographic order of the `fieldId` string. Which Fields are eligible, the caps and the value ordering are implementation-defined, and MUST be decided per Field.

**[R5]** *(Every adapter agrees, and no client resolves.)* Over the same repository state, every adapter of one implementation (command line, embedded binding, MCP) MUST report the same Field id for the same authoring-projection property and the same facet. The ids that [R1]–[R3] require MUST be present in the output itself, so that no client needs to read Type or Field definitions to learn them.

Introduced by RFC-053 (`rfcs/rfc-053-field-id-beside-field-name.md`). Decision: `rfc-decision-43e84d63`.


##### Field filters

A `DiscoveryQuery` can select Tier 2 Records by what their own fields hold, through `fieldFilters`: a list of filters, every one of which holds for a selected record. Each filter names one Field by `fieldId` and carries one test: `in`, `notIn`, `range` (date or numeric, both bounds included) or `missing`. Which value a filter reads is the mechanism Field filter values; how it compares, Field filter comparison; which queries are refused, Field filter refusals. Compositions consume the axis unchanged through the `discovery-query` section source.

Tests by Field datatype: `string` and `boolean` take `in`, `notIn`, `missing`; `integer` takes `in`, `notIn`, `range`, `missing`; `number` and `date` take `range`, `missing`; `date-time`, `ref`, `dependent` and `map` take `missing` only.

**[R1]** A `DiscoveryQuery` MAY carry `fieldFilters`, a list of field filters. An instance is selected only if every filter in the list holds for it, in conjunction with every other predicate of the query (RFC-012's conformance rule [R5]). An absent or empty `fieldFilters` MUST NOT change the selection.

**[R2]** A field filter MUST name exactly one Field by `fieldId`, and MUST carry exactly one of the tests `in`, `notIn`, `range` or `missing`. The `fieldId` MUST resolve by the rule that resolves a Type FieldAssignment's `fieldId`. The tests a filter may carry are fixed by the resolved Field's datatype, as listed in Change B.

**[R6]** A field filter MUST NOT hold for an instance other than a Tier 2 Record whose bound Type version's effective field set contains the named Field. Where no filter in the query is refused under [R7] or [R8], a filter whose `fieldId` resolves to no installed Field MUST select no instances, and the implementation MUST report a warning naming the unresolved id.

Introduced by RFC-056 (`rfcs/rfc-056-discovery-field-filters.md`). Decisions: `rfc-decision-91d52a0f` (the portable line), `rfc-decision-6a49ce32` (flat queries), `rfc-decision-131f1448` (numeric ranges as an evidence exception).


##### Field filter comparison

How a field filter compares a value with its test (mechanism Field filters). Which value a filter reads, and when a field has none, is the mechanism Field filter values.

**[R3]** `in` MUST hold if and only if the field has a value and the value (for a list-valued field, at least one element) equals a listed value. `notIn` MUST hold if and only if the field has a value and no value (for a list-valued field, no element) equals a listed value. Comparison works as follows:
- Strings MUST be compared exactly, code point by code point, with no case folding or normalisation. The one exception is a Field with a `vocabularyRef`:
  - Listed and stored values MUST first be resolved to their term keys by RFC-006 key-or-alias resolution, over the Vocabulary's effective entry set only, never through a retired entry.
  - On an open Field, a value that resolves to no entry, or every value where the `vocabularyRef` itself resolves to nothing, MUST be compared exactly as written.
- Integers MUST be compared exactly by the decimal value written, so `2.0` equals `2`, and booleans by value.

**[R4]** `range` MUST hold if and only if the field has a value and the value (for a list-valued field, at least one element) lies within the bounds, both bounds included:
- On a `date` Field, the value MUST be a valid calendar date that is on or after the start of `from`, where given, and on or before the end of `to`, where given. Dates are compared as calendar dates, without time of day or timezone. A bound written as `YYYY` or `YYYY-MM` MUST be read as the whole year or month: its start for `from`, its end for `to`.
- On an `integer` or `number` Field, the value MUST be greater than or equal to `from`, where given, and less than or equal to `to`, where given, compared exactly by the decimal value each is written as, with no rounding of either the value or the bound.

A range whose `from` lies after its `to` MUST select nothing.

Introduced by RFC-056 (`rfcs/rfc-056-discovery-field-filters.md`).


##### Field filter refusals

A query with an invalid field filter is refused, and none of it is evaluated (mechanism Field filters). Checks run over the whole query in order: malformed filters ([R7]), then filters that do not fit their resolved Field ([R8]), and only then evaluation, where an unresolved `fieldId` selects nothing with a warning ([R6]).

**[R7]** An implementation MUST refuse a query containing a malformed field filter, with an error and without evaluating any part of the query. A filter is malformed if any of these holds:
- it has no `fieldId`;
- it carries not exactly one test;
- it has an empty `in` or `notIn` list, or an empty string as a listed value;
- it has a `range` with neither bound;
- it has a `range` bound that is neither a JSON number nor a real date, month or year in the form `YYYY`, `YYYY-MM` or `YYYY-MM-DD`;
- it has a `range` with one numeric bound and one date bound.

This check applies to every filter in the query, whether or not its `fieldId` resolves.

**[R8]** Where the `fieldId` resolves, an implementation MUST refuse, with an error and without evaluating any part of the query, a query containing a field filter that:
- carries a test the Field's datatype does not allow;
- lists a value whose type does not match the Field's datatype;
- carries a `range` bound of the wrong kind for the Field: a number on a `date` Field, or a date on an `integer` or `number` Field;
- lists a value outside the domain of a closed Field: its `allowedValues`, or the keys and aliases of the entries in its bound Vocabulary's effective entry set (RFC-006); or
- targets a closed Field whose `vocabularyRef` resolves to no Vocabulary.

Introduced by RFC-056 (`rfcs/rfc-056-discovery-field-filters.md`).


##### Field filter values

An empty string, list or object states nothing, so for a filter it is no value, unlike storage (RFC-039 [R5a]) and rendering (RFC-001).

**[R5]** The value of a field filter is the record's `fieldValues` entry under the resolved Field's `name` (RFC-039). The field has no value when that entry is absent, an empty string, an empty list, or (for a `map` or inline `ref` Field) an empty object. `missing: true` MUST hold if and only if the field has no value, and `missing: false` if and only if it has one. A field with no value MUST NOT satisfy `in`, `notIn` or `range`. A value that does not conform to the resolved Field's datatype, or to its closed domain, MUST NOT satisfy `in`, `notIn` or `range`. A value on an `integer` Field conforms if and only if it is a JSON number with an integral value. A number written as a JSON string conforms to neither `integer` nor `number`. On a list-valued Field, conformance MUST be judged per element.

Introduced by RFC-056 (`rfcs/rfc-056-discovery-field-filters.md`).



#### Conversation boundary

The permanent architectural line between raw multimodal source material (speech, threads, annotations) and the negotiated semantic state SRS captures. The two layers reference each other in both directions but never merge: material on the conversation side is addressable evidence, and it does not become an instance automatically. A transcript chunk cited as evidence for a field value is not a Note unless someone deliberately models it as one.

**Notes**: This is not itself an extension — it is the boundary that `ext:addressability` and `ext:protocol` are built to cross. It is documented in this Part, alongside the extensions that depend on it, instead of in Foundations. The conversation layer is optional infrastructure: a repository declaring only the core plus the file-based repository format needs none of it, and source documents stored under `source-documents/` are sufficient evidence storage on their own.

##### Why the conversation layer is a permanent boundary

**Content**: 
SRS captures negotiated semantic state. Transcripts capture raw material — speech, threads, annotations — from which semantic state is extracted or constructed. These are different things, and conflating them would harm both.

If SRS tried to be a transcript standard, it would need to model speaker identity, timing, overlapping speech, and audio quality — none of which are semantic concerns. If the transcript standard tried to be a semantic state standard, it would need to version field definitions, track lineage, and manage inter-Record Relations — none of which are evidence concerns.

The boundary makes both layers better at what they do. The connection between them — `SourceReference` and `AttentionState` — is the bidirectional bridge. Each layer references the other; neither absorbs the other.

---



#### Conversation Layer

> **Standalone repository note**: An implementation declaring only `SRS 2.0 Core + ext:repository` does not require a TSS, ext:protocol, ext:addressability, AttentionState, or any live store for raw multimodal material; source documents stored in `source-documents/` are sufficient evidence storage for standalone use. This note describes the full-stack integration model, and implementers building file-based or offline repositories may skip it entirely.

This is the Conversation boundary concept's own line seen from the integration side: how the conversation layer, protocol layer, SRS layer and presentation layer connect via `SourceReference` and `AttentionState`.

```
Conversation layer  →  raw multimodal source material (speech, threads, annotations)
                        elements tagged with Address at production time
Protocol layer      →  sequences turns between parties; advances AttentionState
SRS layer          →  captures negotiated semantic state; Records carry SourceReferences
Presentation layer  →  renders SRS state via Views
```

Three conversation types are in scope:

| Type | Structure | Anchoring |
|---|---|---|
| Meeting transcript | Linear, time-ordered chunks | Tagged with AttentionState at production time |
| Threaded conversation | Tree of replies | Thread root anchored to a document element Address |
| Web UI annotations | Attached to content | Anchored to a Field or Record Address |

A stored tag names things in the repository of the session that wrote it, never in whatever repository later reads it (RFC-049 [R13]).

Transcript chunks referenced in `SourceReference` are source material — addressable evidence, not Notes or Records, per Conversation boundary's rule.



## Conformance

What an implementation must satisfy to claim SRS conformance, core and per-extension, and how that claim is declared and checked.

What an implementation claims and what that claim obliges it to do, declared as the core plus the extensions it supports. Core conformance requires the Foundation and Distribution groups in full and enforcement of the core invariants; declaring an extension obliges accepting and validating its types, enforcing its invariants, and honouring its declared dependencies. The claim is what makes exchange predictable: two implementations at the same level produce definitions the other can consume.

**Notes**: Partial support is not conformance — an implementation that can produce archives but not consume them must say so explicitly. Receiving content from an unsupported extension calls for surfacing and preserving it, never silently discarding it.

##### How to decide which extensions to implement

**Content**: Match your need to a row in the table in Purpose and Scope: most needs map to one extension, and several map to Core alone. Declaring an extension binds an implementation to accepting and validating its types and enforcing its invariants (see Extension), so declaring more than a use case actually requires adds an ongoing obligation with no compensating benefit. An implementation that receives data using an extension it has not declared still has to preserve that data, per Extension's own graceful-degradation rule — declaring less does not mean discarding what arrives.

Some extensions are formally independent yet functionally co-dependent: declaring one without the other, for a given use, leaves the capability incomplete. An extension's own concept states both its hard dependencies and any such co-dependency; check it before deciding.

Declaring nothing beyond Core is a valid answer for a repository that only creates and exchanges Field and Type definitions. Add an extension when a real record needs what it obliges, not in anticipation of a need that has not arrived.


##### ext:discovery conformance requires passing structured-filter fixture scenarios

**Number**: I-123

An implementation that declares `ext:discovery` MUST pass all structured-filter conformance scenarios (`exactMatch: true`) from the fixture at `srs/conformance/discovery/scenarios.json`, returning exactly the `expectedInstanceIds` set for each such scenario. When a scenario also carries an `expectedSegments` expectation, the implementation's Text Projection for the named field of the named instance MUST additionally match the expected segment sequence exactly in count and order — testing I-120's list-cardinality rule ("one segment per array element in order") that `expectedInstanceIds` alone cannot express. (RFC-012 R11; srs#483.)


##### ext:discovery conformance requires passing content-match fixture scenarios

**Number**: I-124

An implementation that declares `ext:discovery` MUST pass all content-match conformance scenarios (`exactMatch: false`) from the fixture at `srs/conformance/discovery/scenarios.json` — its result set for each such scenario MUST be a superset of the scenario's `expectedInstanceIds`. (RFC-012 R12.)



An implementation declares conformance using the following form:

Example: the conformance declaration form.

##### The conformance declaration form

The declaration form, then a filled declaration:

```
SRS <version> Core [+ ext:<name> ...]
```

Example:
```
SRS 2.0 Core + ext:lifecycle + ext:protocol + ext:views-l1 + ext:addressability + ext:recommended-relations
```


##### The self-contained profile declaration

The conformance string a self-contained repository declares:

```
SRS 2.0 Core + ext:repository (self-contained)
```


##### Core conformance requirements

A core-conformant implementation MUST:
- Accept and validate `Field`, `Type`, `Record` (Tier 2), `Relation`, and `Container` inputs against this specification
- Enforce Invariants 1–3, 7–9, 16–18, 20–21, 28, 38
- Support the Foundation and Distribution groups in full
- Implement the namespace format and reference format correctly
- Not accept `relationType` strings that include `/` except in `namespace/name` format
- **Closed-vocabulary resolution (V1):** Resolve every value participating in a closed vocabulary to exactly one installed entry in the effective entry set before accepting a write. Non-resolving values are validation errors. This rule applies to:
  - `Relation.relationType`: resolved against the repo-global `RelationTypeDefinition` set (RFC-005 E1 is a named instance of V1)
  - `select`/`multiselect` field values: resolved against the Field's effective closed `Vocabulary`
  - `Record.lifecycleState`: resolved against the Type's effective lifecycle state set
- Enforce the effective entry set construction (V5): retire entries excluded before uniqueness; `extends*Version` mismatches are hard errors.
- Enforce inline and referenced lifecycle integrity (V9).
- Enforce `select`/`multiselect` field binding exclusivity and closedness (V3).

Support for `Note` (Tier 0) is optional at core conformance level.


##### Extension conformance requirements

An implementation declaring a given extension MUST:
- Accept and validate all types defined by that extension
- Enforce all invariants assigned to that extension
- Respect the declared dependency chain (e.g., `ext:views-l2` requires `ext:views-l1` to also be declared)

`ext:recommended-relations` is retired as of RFC-005. It no longer owns any normative semantics. Implementations MUST NOT treat it as a capability gate: the canonical relation vocabulary is now mandatory core behaviour provided by the `com.semanticops.srs` package.


##### ext:repository conformance requirements

An implementation declaring `ext:repository` MUST:
- Produce repositories with a `.srs` marker and `manifest.json` at root, with content in the prescribed folder layout
- Maintain no `instanceIndex` in the manifest: it is retired (RFC-038 [R2]); membership is the instance set enumerated from the tree (RFC-038 [R1])
- Produce archives that satisfy all self-containment requirements (Invariants 49 and 51)
- Consume archives by parsing the manifest first and resolving all instances via the repository's authoritative instance set, enumerated from the tree (RFC-038 [R1]), before processing content
- Resolve `SourceReference` entries with `sourceType: "repository-document"` via the sidecar in `sourceDocumentsPath`
- Enforce Invariants 45–55
- Require no TSS, Protocol, Addressability infrastructure, or external registry when `PackageRef.mode === "local"`. The repository is fully operable with only its own files.

**RFC-049 [R2]** *(`ext:repository`)* A repository does not declare which boundary it belongs to or who its neighbours are. No property that the specification or an extension defines on a manifest or a container may carry a locator to another repository. Naming another repository by id (an Address, a binding's source, a slice's recorded origin) is a reference, not a declaration; content in `meta` and field values that mention or link to another repository are inert, because no implementation takes a locator from repository content (RFC-049 [R8]).

An implementation that can produce archives but not consume them (or vice versa) MUST declare this limitation explicitly. Partial repository support is not conformant.


##### ext:repository (self-contained) profile

A named stricter profile for standalone, offline-operable repositories:

Example: the self-contained profile declaration.

An implementation declaring this profile MUST satisfy all `ext:repository` conformance requirements and additionally:

- `packageRef` MUST be present with `mode: "local"`. Absent or external package references are not permitted.
- The local package MUST be `mode: "bundled"` (Invariant 50 is always in effect).
- No external registry, TSS, Protocol stack, Addressability infrastructure, AttentionState, or live conversation store is required or assumed. The repository directory (or archive) is the complete and sufficient deployment unit. An Address in it that names another repository needs no registry: it stays valid and is not resolved (RFC-049 [R11]).
- An archive produced under this profile MUST be openable and fully processable by a consumer with no prior installation, no network access, and no running services.

This profile is appropriate for: standalone tools, file-based backups, air-gapped or offline deployments, inter-organisational exchange, and any context where zero-dependency portability is required.


##### Interoperability note

Two implementations at the same conformance level produce compatible definitions for exchange. An implementation receiving a Package that includes types or fields from an extension it does not support should surface the unknown content, preserve it where possible, and pass it through instead of silently discarding it.

Two implementations both declaring `ext:repository` MUST be able to exchange archives without data loss. An archive produced by one conforming implementation MUST be consumable by any other conforming implementation at the same SRS version.



#### Validation

Checking data against the contracts its own definitions declare, and reporting what fails as severity-tagged diagnostics, never as a crash. Contracts come from several places: a Field's own value constraints, cross-field rules that only make sense over two or more Fields together, vocabulary resolution, reference resolution, and the specification's invariants. Diagnostics are reported, not thrown — a command that ran successfully and a repository that is valid are two different questions, and conflating them hides the second.

**Notes**: An invariant states the rule; validation is the act of checking it, so an invariant that is never checked and a validation pass that consults no invariant are both incomplete on their own. Cross-field rules are the Type's own complete and exclusive set: they are never inherited by value from a base Type (Invariant I-97).

##### All fieldId values in any CrossFieldRule within…

**Number**: 10

All `fieldId` values in any `CrossFieldRule` within `Type.validationRules[]` must appear in the Type's effective field list. Cross-field rules cannot reference Fields outside the Type.


##### conditional-required rule must supply predicateFieldId,…

**Number**: 11

A `conditional-required` rule must supply `predicateFieldId`, `predicateValue`, and `targetFieldId`. A `field-ordering` rule must supply `predicateFieldId`, `targetFieldId`, and `effect`. A `mutual-exclusion` rule must supply `fieldIds` with at least two entries.


##### ext:cross-field-validation is opt-in; implementations not declaring it MUST ignore validationRules

**Number**: I-89

An SRS implementation that does not declare support for `ext:cross-field-validation` MUST treat `validationRules` as an unrecognized property and MUST ignore it. Conformance rules R1–R11 bind only implementations that declare support for `ext:cross-field-validation`. (RFC-019 R0.)


##### All CrossFieldRules in validationRules MUST be evaluated regardless of earlier failures (fail-all)

**Number**: I-90

A conforming implementation that declares support for `ext:cross-field-validation` MUST evaluate each `CrossFieldRule` in `validationRules` against every Record of the Type at record-write time (create and update). Evaluation order within the array is implementation-defined; all rules MUST be evaluated regardless of earlier failures (fail-all, not fail-first). (RFC-019 R2.)


##### conditional-required rule fires on string equality; target field MUST be non-empty when rule fires

**Number**: I-91

A `CrossFieldRule` with `type: "conditional-required"` fires when the field identified by `predicateFieldId` is non-empty and its stored value is equal to `predicateValue` (case-sensitive string equality). When the rule fires, the field identified by `targetFieldId` MUST be non-empty in the Record. A violation MUST be reported as a validation error. (RFC-019 R3.)


##### field-ordering rule applies only to date/number fields; non-date/non-number reference is a Type-level error

**Number**: I-92

A `CrossFieldRule` with `type: "field-ordering"` fires when both `predicateFieldId` and `targetFieldId` are non-empty. It applies only to fields whose `fieldType.datatype` is `"date"`, `"date-time"`, `"number"`, or `"integer"`. When `effect` is `"must-precede"`, the predicate field value MUST be strictly less than the target field value (ISO 8601 lexicographic order for dates; numeric order for numbers). When `effect` is `"must-follow"`, the predicate field value MUST be strictly greater than the target field value. A violation MUST be reported as a validation error. If either field is non-empty but the other is absent or empty, the rule MUST NOT fire. A `field-ordering` rule whose `predicateFieldId` or `targetFieldId` resolves to a field with any other `fieldType.datatype` MUST be reported as a Type-level validation error. (RFC-019 R4.)


##### mutual-exclusion rule MUST report error if more than one listed field is non-empty

**Number**: I-93

A `CrossFieldRule` with `type: "mutual-exclusion"` MUST report a validation error if more than one field in `fieldIds` is non-empty in the Record. If zero or one field is non-empty, the rule passes. (RFC-019 R5.)


##### conditional-required predicateFieldId MUST resolve to an effective-single string/date/date-time Field

**Number**: I-94

A `CrossFieldRule` with `type: "conditional-required"` MUST supply `predicateFieldId`, `predicateValue`, and `targetFieldId`. The field identified by `predicateFieldId` MUST be effective-single (`fieldType.cardinality` absent/`"single"` and, until #242 Phase B, effective `FieldAssignment.repeatable !== true`) and its `fieldType.datatype` MUST be one of `{"string", "date", "date-time"}`. String `format` and `valueDomain` do not restrict eligibility. A rule that omits a required property, selects a list/repeatable field, or resolves to any other datatype MUST be reported as a Type-level validation error. Admission of `date-time` is intentional; the scalar requirement intentionally closes the legacy repeatable-date equality hole. (RFC-019 R6; RFC-032 Rev-7 erratum; normative extension of I-11.)


##### CrossFieldRule with unrecognized type value MUST be reported as a Type-level error; unknown types MUST NOT be silently ignored

**Number**: I-95

A `CrossFieldRule` with a `type` value not in `["conditional-required", "conditional-forbidden", "field-ordering", "mutual-exclusion"]` MUST be reported as a Type-level validation error. Implementations MUST NOT silently ignore unknown rule types. (RFC-019 R9.)


##### CrossFieldRule property present for wrong rule type MUST be reported as a Type-level error

**Number**: I-96

A `CrossFieldRule` that contains a property belonging to a different rule type MUST be reported as a Type-level validation error. Specifically: a `conditional-required`, `conditional-forbidden` or `field-ordering` rule MUST NOT supply `fieldIds`; a `mutual-exclusion` rule MUST NOT supply `predicateFieldId`, `predicateValue`, `targetFieldId`, or `effect`. (RFC-019 R10.)


##### The `ValidationRule` shape

`ValidationRule`, in pseudo-IDL:

```typescript
{
  type: "required" | "minLength" | "maxLength" | "pattern" | "enum"
  value?: string | number | string[]  // required for minLength, maxLength, pattern, enum
  message?: string
}
```


##### The `CrossFieldRule` shape

`CrossFieldRule`, in pseudo-IDL:

```typescript
{
  type: "conditional-required" | "field-ordering" | "mutual-exclusion"
  message?: string

  // conditional-required: targetFieldId becomes required when predicateFieldId equals predicateValue
  predicateFieldId?: UUID
  predicateValue?: string
  targetFieldId?: UUID

  // field-ordering: targetFieldId must precede or follow predicateFieldId
  // Applies only to fields with datatype "date", "date-time", "number", or "integer".
  effect?: "must-precede" | "must-follow"

  // mutual-exclusion: at most one of the listed fields may have a non-empty value
  fieldIds?: UUID[]   // min: 2
}
```


##### ext:cross-field-validation

> **Formalised by**: RFC-019 (srs#139). The `CrossFieldRule` shape and `validationRules` property are formally specified by RFC-019; refer to it for normative conformance rules (R0–R11).

**Required for**: Types with constraints that span multiple Fields.

`ValidationRule` handles single-field constraints. `CrossFieldRule` handles constraints that require evaluating more than one Field together.


##### `CrossFieldRule`

Example: the `CrossFieldRule` shape.

| Rule type | Required fields |
|---|---|
| `conditional-required` | `predicateFieldId`, `predicateValue`, `targetFieldId` |
| `field-ordering` | `predicateFieldId`, `targetFieldId`, `effect` |
| `mutual-exclusion` | `fieldIds` (min 2) |

When `ext:cross-field-validation` is in use, `Type` gains `validationRules?: CrossFieldRule[]`.


##### `ValidationRule`

A constraint applied to a field value.

Example: the `ValidationRule` shape.



#### Extension

An independently adoptable capability module, identified by an `ext:` name, declaring what it adds, what it depends on, and which invariants it owns. Extensions are how the specification grows without forcing every implementation to grow with it: no extension is required for core conformance, and an implementation adopts only what it needs. An implementation that does not declare one must ignore its properties instead of erroring on them, so data using an extension still loads where the extension is unknown.

**Notes**: Some extensions declare hard dependencies on others. A pair may also be formally independent yet functionally co-dependent for a given use, and cross-extension behavioural requirements apply only where both are declared.

##### Graceful degradation

**Content**: 
In a federated ecosystem, implementations will often receive SRS content that uses extensions they do not support. The useful default is: understand what you can, preserve what you cannot.

A conforming implementation should validate the core and extension content it recognises, surface unknown extension content clearly to users or downstream systems, and pass that unknown content through rather than silently discarding it. This is especially important for Records instantiated against a specializing Type: a system that knows only the base Type should still be able to read the inherited base fields correctly while preserving the specialization-specific fields.



#### Invariant

A numbered normative statement that must hold of conforming data and conforming implementations, assigned to core or to the extension that owns it. Invariants are where the specification's obligations are stated once and cited from everywhere else, so a rule has one home instead of several drifting restatements. An invariant is the statement; checking it is validation, and the two are deliberately distinct.

**Notes**: See Validation for how a conforming implementation checks an invariant and reports the result as a diagnostic.

**Examples**: Invariant 16 fixes relation direction; Invariant 20 keeps container ids out of the instance id space; Invariant 2 forbids a Type restating a Field's semantics.



## Governance

The specification's own governing rules: its foundational values, its process for continuity and evolution, and the balance between shared coherence and local autonomy.

#### Semantic sovereignty

The condition SRS exists to preserve: meaning stays under the control of the people who made it, and can move between tools, implementations, representations, repositories and time without captivity or silent loss. Portability alone does not achieve it — data that travels but arrives without stable identity, its relations, its provenance, or interpretable semantics has lost the meaning it was carrying. A design that improves convenience while making semantic data captive violates the purpose of SRS.

**Notes**: Stated in the specification's Foundational values subsection. It is the criterion every other design decision answers to, which is why it introduces nothing and depends on nothing.

##### Core Thesis

**Content**: This specification treats documents as **socially negotiated semantic state**: what a group understood, agreed to, or committed to, at a point in time. Text is one projection of that state, not the state itself — the claim Field, Type, Projection and Semantic succession each build on without restating.

---



#### Foundational tension

A named opposition between two complementary necessities, resolved not by choosing a winner but by declaring which pole is the default and stating the boundary at which the other governs. Six such tensions govern decisions in the SRS standard layer: Semantic Integrity vs Practical Expression, Continuity vs Evolution, Shared Coherence vs Local Autonomy, Office vs Testimony, Reliability vs Renewal, and Portability vs Possession. A tension is phase-bound where the specification says so — the temporal default is Evolution before the first full public release and reverses to Continuity at it.

**Notes**: The tensions are the specification's own reading key: a rule that looks arbitrary usually reads as one pole of a declared tension holding at its boundary.

##### Foundational values and development phase

Six foundational tensions govern decisions in the SRS standard layer. Their poles are complementary necessities, not good and bad alternatives. Each statement names the default pole and the boundary at which the other pole governs.


##### Semantic Integrity and Practical Expression

The standard defaults to **Semantic Integrity**: preserve exact meaning, identity, authority, relations, and provenance. It moves toward Practical Expression when established meaning remains recoverable and a bounded presentation, authoring, diagnostic, or review need would otherwise make correct information unusable. A projection must retain a clear line to canonical meaning and must never silently become a substitute semantic source.


##### Continuity and Evolution

The temporal preference is explicitly phase-bound. **Before the first full public release**, the standard is in formation and defaults to **evidence-led Evolution**. The project must make the changes needed to correct contradictions, close semantic gaps, and establish a coherent foundation before users depend on it. Those changes must be grounded in practical implementation, corpus, migration, authoring, or user experience; speculative elegance alone is insufficient. Stable identity, deterministic migration, parity evidence, diagnostics, atomic cutover, and recovery remain required safeguards.

**At the first full public release, the temporal default reverses to Continuity.** This transition is precommitted. From that point, the standard protects compatibility, identity, and established expectations by default. A breaking change requires an explicit version boundary, migration and compatibility analysis, recovery evidence, and ratification. Continuity must not preserve a demonstrated semantic contradiction indefinitely, but the burden of proof moves to the proposed change.


##### Shared Coherence and Local Autonomy

The standard defaults to **Shared Coherence** for interchange, semantic interpretation, identity, validation, authority, and conformance. It moves toward Local Autonomy when a concern is genuinely presentation-owned, extension-owned, repository-local, or implementation-private. Local variation must remain behind an explicit boundary and must not produce incompatible interpretations of shared data.


##### Office and Testimony

The standard defaults to **Office**: the procedural record, declared authority, and validated artifact govern over personal or automated testimony. Testimony may fill a gap, but it must not contradict authority; it becomes office only through an explicit verification mechanism that produces an authoritative artifact. Until then, who or what asserted a claim may inform trust and diagnosis, but never changes the claim's validity or precedence. This tension is ruled in `rfc-decision-cce3c00e` and `rfc-decision-16b20c56`.


##### Reliability and Renewal

The standard defaults to **Reliability**: standing contracts continue to hold. Renewal is legitimate only as explicit supersession at a declared boundary, expressed through the retirement mechanism of the layer concerned; it must not arrive as an overwrite, an expired exception, or silent drift. This tension is ruled in `rfc-decision-cce3c00e` and `rfc-decision-5f8204bc`.


##### Portability and Possession

The standard defaults to **Portability**: the travelling form is the test of a capability. Anything the standard allows a repository to hold must be expressible in the corresponding package, archive, or slice form. A capability may remain in place only behind the Shared Coherence and Local Autonomy tension's explicit local boundary; otherwise, a capability that exists only in place is captivity. This tension is ruled in `rfc-decision-cce3c00e` and `rfc-decision-8948e43f`.


##### Conflict resolution: identity and information

The Earth and Air columns deliberately fail differently. An **identity conflict is fatal**: identity is declared, never inferred or selected by precedence. An **informational conflict resolves by declared authority**: the authoritative statement wins and the losing hint is surfaced visibly. Treating an identity clash as a resolvable hint corrupts meaning; hard-failing an informational mismatch when an authority is declared mistakes diagnosis for identity. This distinction is ruled in `rfc-decision-cce3c00e`, RFC-038 [R12], and Invariant 28.


##### Schemas closed, engines tolerant

Instance-facing emitted JSON Schemas state the production contract and are closed except for the sanctioned `meta` carrier; definition-facing schemas are fully closed because definitions are the trust boundary. Engines nevertheless detect and load unknown instance-layer content so that encountering unfamiliar meaning does not destroy it. On write, an engine preserves unknown content or refuses loudly when preservation is impossible; it must never discard that content silently. Schema invalidity and loadability therefore answer different questions: the diagnostic names content outside the production contract, while tolerant carriage protects it from loss. This is the three-verb DETECT / LOAD / WRITE contract ruled in `rfc-decision-2e0cd70a`.


##### Evidence, exceptions, and amendment

The charter is answerable to observed outcomes. Repeated, attested conflict between a charter expectation and practice creates a finding against the charter, not an accusation that the decisions failed to obey it. Likewise, two waivers or distinguishings of the same clause for the same reason aggregate into a finding against that clause; exceptions are evidence about the rule and must not make the doctrine self-sealing. This empirical override was adopted in the axis-integration review on srs#435.

During the single-owner phase, amendment jurisdiction rests with the owner; amendments are recorded through an explicit ruling or successor, never a silent edit.

These values govern the SRS standard layer. Rust, web, and other implementation layers may adopt different preference profiles for their own concerns, but those profiles cannot weaken the standard's semantic integrity, portability, or shared conformance boundaries.


<!-- srs-generated:key-invariants-index:start -->
## Key Invariants (generated index)

*Generated index — not normative prose in its own right. Every invariant's authoritative text is the copy rendered earlier, under the concept heading named below.*

#### Type

- **I-131.** Within a Type's effective field set — its own `fields`, plus fields contributed through `extendsType…

#### Field assignment

- **1.** `FieldAssignment.displayLabel` and `FieldAssignment.displayHint` are for rendering only. They must n…

#### Vocabulary

- **I-65.** When a Vocabulary in the repository package declares Term entries for a given tag key, Container tag…

#### Stable identity

- **9.** `Field.id` is stable across versions. A new `id` means a new definition, not a new version of an exi…
- **54.** When an importer encounters an incoming object whose identity key matches an existing local object b…

#### Version lineage

- **I-137.** A Type version referenced by any instance in the repository MUST NOT be deleted. Name-keying makes t…

#### Namespace

- **I-85.** A conforming SRS implementation MUST make all `com.semanticops.core/*` types and fields resolvable i…
- **I-86.** A repository MUST NOT declare any Type or Field under the `com.semanticops.core` namespace in a loca…

#### Lifecycle

- **4.** `Type.lifecycle.initialState` must reference a `key` that appears in `lifecycle.states[]` and where…
- **5.** Every `from` and `to` value in `lifecycle.transitions[]` must reference a `key` that appears in `lif…
- **6.** `Record.lifecycleState`, when present, must reference a `key` in the associated `Type.lifecycle.stat…
- **I-98.** A Record MUST NOT rest in a lifecycle state that declares `requiresRelation` unless at least one Rel…
- **I-99.** A fulfillment supplied with a lifecycle transition MUST be applied as one all-or-nothing operation:…
- **I-100.** Allowed-transitions projections MUST include the target state's `requiresRelation` declaration on ea…
- **I-154.** When `record successor` omits `relationType`, an implementation MUST derive it from the effective li…

#### Canonical reference

- **I-155.** When the effective package set (the RFC-014 union of installed package versions, with the RFC-029 co…

#### AI guidance

- **3.** A `Field`'s `aiGuidance` belongs to the Field. Type-level `aiGuidance` provides session framing only…

#### Type specialisation

- **39.** `Type.extendsTypeId`, when present, must reference a valid `Type.id`. Inheritance chains must be acy…
- **40.** A specializing Type must not declare a `fieldId` in its own `fields[]` that duplicates any `fieldId`…
- **41.** When `Type.fieldOrder` is present, it must contain exactly the set of field UUIDs in the Type's effe…
- **42.** Every `fieldId` in `Type.fieldAssignmentOverrides[]` must reference a field inherited from the base…
- **43.** When `ext:type-inheritance` is declared, `Package.dependencyRefs` must include a `Reference` for eve…
- **I-97.** `validationRules` are not inherited. A Type's `validationRules` array is the complete and exclusive…

#### Field

- **2.** A `Type` must not redefine, override, or duplicate the semantic content of any `Field` it includes.…

#### Field type

- **38.** `Field.fieldType.format`, when present, is only meaningful when `fieldType.datatype` is `"string"`.…
- **I-139.** `cardinality: "list"` array-wraps uniformly, for every `datatype` including `map` and `dependent`, m…

#### Composite value

- **I-136.** A `mode: "reference"` value MUST resolve to an instance present in the repository's authoritative in…

#### Note

- **18.** `NoteSection.name` values must be unique within a `Note`.

#### Record

- **28.** `Record.typeId` and `Record.typeVersion` are the authoritative Type binding. `typeNamespace` and `ty…

#### Field values

- **I-129.** A Tier-2 `Record`'s `fieldValues` MUST be a JSON object. Each key MUST equal the `Field.name` of a F…
- **I-130.** A `fieldValues` key MUST be `Field.name` verbatim, with no case or separator transformation, at ever…
- **I-132.** A `FieldAssignment` with `required: true` means its key MUST be present in `fieldValues`. Key absenc…
- **I-133.** `fieldMeta`, when present, MUST be an object whose keys are a subset of the sibling `fieldValues` ke…
- **I-134.** `FieldValue`, FieldValueEntry, FieldGroupValue, FieldGroupEntry, `Type.fieldGroups`, and `FieldAssig…
- **I-135.** A reader MUST determine instance generation structurally. For a Tier-2 `Record`: an array `fieldValu…
- **I-140.** A Type's projected JSON Schema describes the `fieldValues` object, not the whole Record document. `i…
- **I-141.** Instance `fieldValues` keys MUST be serialised in `FieldAssignment.order`, and nested composite obje…

#### Source reference

- **48.** A `SourceReference` with `sourceType: "repository-document"` must have a `sourceId` matching a `Sour…
- **I-101.** A conformant implementation MUST accept `"attaches"` as a value of `SourceReference.sourceRole`. An…
- **I-102.** The `sourceId` of an `attaches` `SourceReference` MUST resolve to a `documentId` in the repository's…
- **I-112.** A source-document sidecar entry (RFC-038 [R25], amending RFC-017 [R12]; the entry no longer lives in…

#### Relation type definition

- **I-88.** The `sourceRole` value set — the closed enum of the implemented schema revision, including values ad…

#### Container

- **20.** `Container.containerId` is not an instance ID. It must not appear as the `instanceId` of any entry i…
- **21.** Every entry in `Container.memberInstanceIds` MUST have an `instanceId` that references a valid SRS i…
- **I-64.** When a Container carries `anchorInstanceId` and also carries `containerType`, implementations SHOULD…
- **I-66.** `effective(C)` is the recursive, duplicate-free closure over the `instanceId` values of C's `memberI…
- **I-81.** When present on a Container, `identityInstanceId` MUST equal the `instanceId` of an entry in that Co…
- **I-82.** When the repository's container set (RFC-038 [R1]) is non-empty, each non-identity section root of t…
- **I-145.** `anchorInstanceId`, when present, MUST equal the `instanceId` of an entry in `memberInstanceIds` ([R…
- **I-146.** A Container's direct membership `direct(C)` is exactly the set of `instanceId` values of its `member…
- **I-147.** A Container is an admitted child of another Container exactly when it is distinct and its containerI…
- **I-148.** A Relation of any type, including contains, MUST NOT cause an instance to appear in a Container's di…
- **I-149.** A Record-selection query MUST NOT be treated as persisted Container membership unless an authoring o…
- **I-150.** Every childContainerIds entry MUST reference an existing, distinct Container, and the childContainer…

#### Relation

- **16.** In a `Relation`, `sourceInstanceId` is the asserting instance and `targetInstanceId` is the related…
- **17.** `Relation` is reserved for assertions that carry semantic consequence beyond simple mention or citat…

#### Semantic order

- **I-125.** `precedes` relations MUST be used only to express sequences where a different order would be semanti…

#### Protocol

- **29.** Every `stageId` in `ProtocolStage.dependsOn[]` must reference a `stageId` declared in the enclosing…
- **30.** Every `fieldId` in `ProtocolStage.contributesTo[]` must reference a `fieldId` that appears in the st…
- **31.** For every pair of stages A and B within a `Protocol` where B.dependsOn includes A.stageId, B.order m…

#### Repository

- **45.** A conforming repository must have a `.srs` marker directory and a `manifest.json` at its root. A dir…
- **46.** Every instance file discovered under a reserved instance root MUST declare an `instanceId`, and that…
- **47.** `RepositoryManifest.container` is the canonical `Container` for the repository. It must satisfy all…
- **52.** A `SourceDocument` sidecar present under `sourceDocumentsPath` is the document's identity (RFC-038 […
- **53.** A conforming importer must use `repositoryId` as the key to determine whether an incoming repository…
- **55.** A checksum value in `InstanceIndexEntry.checksum`, `SourceDocumentIndexEntry.sidecarChecksum`, `Sour…
- **I-79.** The root Container MUST satisfy the core Container invariants unchanged: Invariant 20 (its `containe…
- **I-80.** Every entry `instanceId` in the root container's `memberInstanceIds` MUST resolve to a member of the…
- **I-87.** The root container's `identityInstanceId` (on the container `manifest.rootContainerId` names, RFC-05…
- **I-104.** When no `attachment_policy` record exists, a conformant implementation MUST apply the no-policy defa…
- **I-107.** A conformant implementation MAY enforce `attachment_policy` limits as hard rejections. If it does no…
- **I-109.** `contentPath` in a source-document sidecar MAY contain forward-slash-separated sub-path segments. A…
- **I-110.** A sidecar MUST reside in the same directory as the content file it describes. A `contentPath` that t…
- **I-111.** At most one `attachment_policy` record of the `com.semanticops.base/repo_settings` type MAY exist pe…

#### Travelling form

- **49.** An archive must include every instance discovered by enumerating the repository's authoritative stor…
- **51.** An archive that includes a `Relation` containing a `SourceReference` with `sourceType: "repository-d…
- **I-105.** A conformant archive producer MUST produce deterministic ZIP archives: entries sorted byte-lexicogra…
- **I-106.** Given identical repository content, a conformant archive producer MUST produce a byte-for-byte ident…
- **I-108.** A conformant implementation MUST reject a gzip-compressed file presented as a `.srsj` JSON Store. De…
- **I-151.** An RFC-026 container slice MUST include the closure root, its transitive childContainerIds descendan…
- **I-152.** `slice.spec.id` MUST identify a `containerId` present in the repository's tree-authoritative contain…
- **I-153.** A conformant slice producer MUST NOT place a relation in the archive's relations collection when its…

#### Lineage and provenance

- **I-84.** When `manifest.upstreamPackage` is set, there MUST exist at least one entry in `manifest.packageRefs…

#### Package

- **7.** Every `fieldId` referenced in any `FieldAssignment` within a `Package.types[]` must appear as the `i…
- **8.** If `Package.mode === "bundled"`: every `Reference` in `dependencyRefs` must have a matching `Field`…
- **15.** Every `typeId` referenced by any `View` in `Package.views[]` must appear in `Package.dependencyRefs`…
- **35.** Every `DocumentSection.renderViewId` in any `Composition` within `Package.compositions[]` must refer…
- **36.** Every `TypeRef.typeId` referenced in any `Blueprint.rootTypes[]`, `Blueprint.requiredTypes[]`, or in…
- **37.** Every `Protocol.protocolTargetType` (when a non-empty UUID) and every `ProtocolStage.outputType`, fo…
- **50.** When `PackageRef.mode === "local"`, the package at the declared path must be `mode: "bundled"` and m…
- **I-83.** A tool MUST resolve every `typeId` and `fieldId` referenced by any Tier 2 Record against the union o…
- **I-103.** A conformant implementation MUST NOT refuse to load, validate, or export a repository solely because…

#### Blueprint

- **I-78.** Each entry in Blueprint.rootTypes MUST be an ExactTypeRef: both typeId (UUID) and typeVersion (integ…

#### Projection

- **I-128.** When `manifest.renderedPresentations` is present and non-empty, a conformant viewer MUST select as t…

#### View

- **12.** Every `fieldId` in `View.fieldViews[]` must reference a valid `Field.id` in the effective package se…
- **13.** `FieldView.displayLabel`, `FieldView.displayHint`, and `FieldView.editorHintOverride` are for render…
- **14.** A `View` must not override, redefine, or duplicate the semantic content of any `Field` or `Type` it…

#### Composition

- **32.** Any `Composition` in `Package.compositions[]` that contains a `SectionSource` with `type === "discov…
- **44.** Every `NavigationLink.fromSectionId` and `NavigationLink.toSectionId` must reference a `sectionId` d…
- **I-63.** When Composition.rootTypeRefs is present and non-empty, each ExactTypeRef entry MUST resolve to a Ty…
- **I-126.** **Retired by RFC-043 (dataModelRevision 8).** `ordering.memberOrder` is removed and this algorithm i…
- **I-127.** **Retired by RFC-043 (dataModelRevision 8).** `ordering.memberOrder` is removed, so there is no `mem…
- **I-138.** A Composition projection MUST key `ProjectedRecord.fields` and `orderedFieldKeys` by `Field.name`, a…
- **I-144.** When SectionSource.discovery-query carries containerScope, implementations MUST apply the following…

#### Discovery

- **I-113.** An implementation that declares `ext:discovery` MUST include in its DiscoveryQuery result set every…
- **I-114.** For a `contentMatch` predicate with normalized query string `q`, an implementation that declares `ex…
- **I-115.** An implementation MAY include instances beyond the recall-floor set defined by I-114 (e.g. via stemm…
- **I-116.** An implementation MAY rank DiscoveryQuery results in any order. The recall-floor guarantee of I-114…
- **I-117.** When both structured filters and `contentMatch` are specified on a DiscoveryQuery, an instance MUST…
- **I-118.** A `containerId` filter predicate MUST match an instance exactly when its id is an entry `instanceId`…
- **I-119.** A `tag` predicate with multiple values MUST use AND semantics — all specified tags must be present o…
- **I-120.** For Tier 2, the Text Projection MUST include a Field only when `fieldType.datatype == "string"` and…
- **I-121.** The Text Projection MUST include `tags` array entries as `TextSegment`s after field segments. An imp…
- **I-122.** Normalization of `TextSegment.text` MUST apply Unicode Normalization Form C (NFC) followed by Unicod…
- **I-142.** When DiscoveryQuery carries a non-empty lifecycleStates array, implementations MUST restrict the que…
- **I-143.** When DiscoveryQuery carries a non-empty excludeLifecycleStates array, implementations MUST exclude f…

#### Addressability

- **34.** `AttentionState.containerId` must reference a valid `Container.containerId`. Other Address component…

#### Conformance

- **I-123.** An implementation that declares `ext:discovery` MUST pass all structured-filter conformance scenario…
- **I-124.** An implementation that declares `ext:discovery` MUST pass all content-match conformance scenarios (`…

#### Validation

- **10.** All `fieldId` values in any `CrossFieldRule` within `Type.validationRules[]` must appear in the Type…
- **11.** A `conditional-required` rule must supply `predicateFieldId`, `predicateValue`, and `targetFieldId`.…
- **I-89.** An SRS implementation that does not declare support for `ext:cross-field-validation` MUST treat `val…
- **I-90.** A conforming implementation that declares support for `ext:cross-field-validation` MUST evaluate eac…
- **I-91.** A `CrossFieldRule` with `type: "conditional-required"` fires when the field identified by `predicate…
- **I-92.** A `CrossFieldRule` with `type: "field-ordering"` fires when both `predicateFieldId` and `targetField…
- **I-93.** A `CrossFieldRule` with `type: "mutual-exclusion"` MUST report a validation error if more than one f…
- **I-94.** A `CrossFieldRule` with `type: "conditional-required"` MUST supply `predicateFieldId`, `predicateVal…
- **I-95.** A `CrossFieldRule` with a `type` value not in `["conditional-required", "conditional-forbidden", "fi…
- **I-96.** A `CrossFieldRule` that contains a property belonging to a different rule type MUST be reported as a…
<!-- srs-generated:key-invariants-index:end -->
