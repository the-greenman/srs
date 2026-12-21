# Conformance Rules (RFC-062): traversal, reads, copies and slices

> [R7] (Core; revision 14) No traversal the specification defines (the contains tree, precedes chains, depends-on closure, the walk of RFC-058, Discovery, container membership) takes a step through a f…

Specification: SRS 2.0-draft, data model revision 12. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

**[R7]** *(Core; revision 14)* No traversal the specification defines (the `contains` tree, `precedes` chains, `depends-on` closure, the walk of RFC-058, Discovery, container membership) takes a step through a foreign endpoint.

**[R8]** *(Core; revision 14)* Copying, archiving, exporting, importing, merging and migrating a repository MUST carry `sourceRepositoryId` and `targetRepositoryId` unchanged, except that an operation that gives the copy a new `repositoryId` MUST rewrite every repository id equal to the origin's id as absent. A copy, unpack or bundle load that would place a relation carrying either property into an existing corpus below `dataModelRevision` 14 MUST be refused with `revision-too-old`, writing nothing. A validator SHOULD report a stored repository id equal to the holder's at info (`relation-self-repository-id`).

**[R9]** *(Core; revision 14)* Every test of whether a relation is incident to an instance (the scoped delete cascade of RFC-038 [R22], the dangling-endpoint check, traversal, reads that list an instance's relations, slice closure) MUST compare the relation's endpoint Addresses with the instance's Address in the holder, never the bare `instanceId`. A foreign endpoint is never incident to a local instance.

**[R10]** *(Core; revision 14)* A read that lists an instance's relations MUST include its cross-repository relations and MUST give each foreign endpoint's repository id and instance id.

**[R11]** *(Core; revision 14)* *(amends RFC-026 [R6], [R7] and I-153)* A slice producer decides a relation with a foreign endpoint by its local endpoint alone: it MUST carry the relation whole, its repository ids written as [R8] requires for a re-identifying copy, when the local endpoint is in the slice's instance set, and MUST omit it otherwise; it MUST NOT record such a relation in `slice.externalRelationRefs`. Relations with two local endpoints are decided as RFC-026 [R6] and [R7] say.
