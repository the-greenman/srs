# Dangling-edge policy

> Cross-boundary relations between two local endpoints MUST NOT appear in the slice's relations collection.

Specification: SRS 2.0-draft, data model revision 12. Part of the [SRS specification index](/llms.txt). Up: [Travelling form](/agents/distribution/repository/travelling-form.md).

Cross-boundary relations between two local endpoints MUST NOT appear in the slice's relations collection. They MUST be recorded in `slice.externalRelationRefs[]` with `relationId`, `sourceInstanceId`, `targetInstanceId`, and `relationType`. A non-empty list is provenance data, not a validation error. The `relationType` value in `externalRelationRefs` entries is NOT subject to RFC-005 definition-lookup in the slice archive. A relation with an endpoint in another repository (RFC-062) is never recorded in `externalRelationRefs`: it is carried whole when its local endpoint is in the slice, and omitted otherwise (RFC-062 [R11]).
