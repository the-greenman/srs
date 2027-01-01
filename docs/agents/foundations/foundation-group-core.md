# Foundation Group (Core)

> The Foundation group is required for all conforming implementations.

Specification: SRS 2.0-draft, data model revision 13. Part of the [SRS specification index](/llms.txt). Up: [Foundations](/agents/foundations.md).

Pages under this one:

- [Generated reference: `Field`](/agents/foundations/foundation-group-core/generated-reference-field.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/field.json>
- [Generated reference: `Type`](/agents/foundations/foundation-group-core/generated-reference-type.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/type.json>
- [Generated reference: `NoteSection`](/agents/foundations/foundation-group-core/generated-reference-notesection.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/note.json#/$defs/NoteSection>
- [Generated reference: `Note`](/agents/foundations/foundation-group-core/generated-reference-note.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/note.json>
- [Generated reference: `SourceReference`](/agents/foundations/foundation-group-core/generated-reference-sourcereference.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/record.json#/$defs/SourceReference>
- [Generated reference: `Record`](/agents/foundations/foundation-group-core/generated-reference-record.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/record.json>
- [Actor](/agents/foundations/foundation-group-core/actor.md): Who performed an act: a kind (human or ai), a stable opaque id, an optional display name, and optionally onBehalfOf, the actor it acted for, one level only.
- [Conformance Rules (RFC-063): Actor ids and the identity layer](/agents/foundations/foundation-group-core/conformance-rules-rfc-063-actor-ids-and-the-identity-layer.md): What SRS core guarantees an identity layer (RFC-063).
- [Conformance Rules (RFC-063): who last changed an instance](/agents/foundations/foundation-group-core/conformance-rules-rfc-063-who-last-changed-an-instance.md): Record and Note carry an optional updatedBy Actor beside updatedAt (RFC-063 Change G, from its dataModelRevision).
- [Conformance Rules (RFC-063): the Actor shape and onBehalfOf](/agents/foundations/foundation-group-core/conformance-rules-rfc-063-the-actor-shape-and-onbehalfof.md): An Actor may carry onBehalfOf, the actor it acted for, supplied by the host with the session actor and never by a request (RFC-063 Change F, from its dataModelRevision).
- [Conformance Rules (RFC-063): the revision step](/agents/foundations/foundation-group-core/conformance-rules-rfc-063-the-revision-step.md): [R10] (Core; RFC-063's dataModelRevision) A corpus containing any updatedBy or any onBehalfOf MUST declare RFC-063's dataModelRevision (the next free number when it lands) or later.
- [Relation](/agents/foundations/foundation-group-core/relation.md): A first-class typed link between instances.
- [Conformance Rules (RFC-062): cross-repository endpoints](/agents/foundations/foundation-group-core/conformance-rules-rfc-062-cross-repository-endpoints.md): A Relation may name an endpoint in another repository (RFC-062, dataModelRevision 13).
- [Conformance Rules (RFC-062): writing a cross-repository relation](/agents/foundations/foundation-group-core/conformance-rules-rfc-062-writing-a-cross-repository-relatio.md): [R6] (Core; revision 13) A relation-creating request's target is the holder; RFC-049 [R16] and [R17] apply to the holder and never to an endpoint's repository.
- [Conformance Rules (RFC-062): traversal, reads, copies and slices](/agents/foundations/foundation-group-core/conformance-rules-rfc-062-traversal-reads-copies-and-slices.md): [R7] (Core; revision 13) No traversal the specification defines (the contains tree, precedes chains, depends-on closure, the walk of RFC-058, Discovery, container membership) takes a step through a f…
- [Generated reference: `Relation`](/agents/foundations/foundation-group-core/generated-reference-relation.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/relation.json>
- [Generated reference: `Container`](/agents/foundations/foundation-group-core/generated-reference-container.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/container.json>
- [Generated reference: `Vocabulary`](/agents/foundations/foundation-group-core/generated-reference-vocabulary.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/vocabulary.json>
- [Generated reference: `Term`](/agents/foundations/foundation-group-core/generated-reference-term.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/term.json>
- [Generated reference: `Lifecycle`](/agents/foundations/foundation-group-core/generated-reference-lifecycle.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/lifecycle.json>
- [Generated reference: `RelationTypeDefinition`](/agents/foundations/foundation-group-core/generated-reference-relationtypedefinition.md): Raw JSON Schema: <https://srs.semanticops.com/schema/2.0/relation-type.json>

The Foundation group is required for all conforming implementations.
