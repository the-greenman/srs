# Conformance Rules (RFC-062): writing a cross-repository relation

> [R6] (Core; revision 13) A relation-creating request's target is the holder; RFC-049 [R16] and [R17] apply to the holder and never to an endpoint's repository.

Specification: SRS 2.0-draft, data model revision 13. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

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
