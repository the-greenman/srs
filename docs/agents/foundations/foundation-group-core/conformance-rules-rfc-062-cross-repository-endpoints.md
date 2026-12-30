# Conformance Rules (RFC-062): cross-repository endpoints

> A Relation may name an endpoint in another repository (RFC-062, dataModelRevision 13).

Specification: SRS 2.0-draft, data model revision 13. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

A Relation may name an endpoint in another repository (RFC-062, `dataModelRevision` 13). Every installed relation type may cross, `contains` and `precedes` included, and no actor is required (owner rulings, 2026-12-20).

**[R1]** *(Core; revision 13)* A Relation MAY carry `sourceRepositoryId` and `targetRepositoryId`, each a UUID naming the `manifest.repositoryId` of the repository holding that endpoint's instance, compared without regard to case. An absent property, or one equal to the holder's id, makes that endpoint **local**; otherwise it is **foreign**. The holder is the repository whose `relations/` tree contains the relation. Each endpoint is the `document`-space Address `{repositoryId, recordId}`, with `recordId` its instance id. A foreign endpoint whose repository id or instance id is not a UUID is invalid: an error, `relation-foreign-id-malformed`.

**[R2]** *(Core; revision 13)* At most one endpoint of a Relation MAY be foreign. A relation with two foreign endpoints is invalid: an error, `relation-not-local`.

**[R3]** *(Core; revision 13)* An operation that creates a relation MUST write a repository id that equals the holder's id as absent, and SHOULD write repository ids in lower-case canonical form.

**[R4]** *(Core; revision 13)* RFC-038's dangling-endpoint rule applies to local endpoints only. A foreign endpoint MUST NOT be checked against the holder's instance set, and failure to resolve it MUST NOT make the relation invalid. A validator MAY resolve a foreign endpoint within its boundary; if it does, it MUST report `target-not-found`, `id-mismatch`, `revision-unsupported` and `locator-unusable` as a warning, `foreign-endpoint-unresolved`, carrying the RFC-049 outcome; MUST NOT report `not-in-boundary` or `repository-absent` above info; and MUST NOT report any of them as an error.

**[R5]** *(Core; revision 13)* A relation type's `irreflexive` constraint MUST be tested by Address equality (RFC-049 [R12]); a foreign endpoint is never equal to a local one. (RFC-005 E3 is amended to this.) `requireSameType` is tested on two local ends as today; on a foreign end it MUST be tested only when the validator resolves it, by comparing the two instances' `typeId`s (a Note at either end, or at both, fails); two local ends are tested as today, and a difference MUST be reported as the warning `foreign-endpoint-type-mismatch`, never as an error; a validator that does not resolve the end MUST NOT report the constraint as violated, and MAY report `constraint-unchecked` at info. A relation type's `status` applies as for any relation, resolved in the holder's installed relation types.
