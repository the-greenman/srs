# Actor

> Who performed an act: a kind (human or ai), a stable opaque id, an optional display name, and optionally onBehalfOf, the actor it acted for, one level only.

Specification: SRS 2.0-draft, data model revision 12. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

Who performed an act: a `kind` (`human` or `ai`), a stable opaque `id`, an optional display `name`, and optionally `onBehalfOf`, the actor it acted for, one level only. Record, Note and Relation carry it as `createdBy`; Record and Note also as `updatedBy`, the writer of the latest change (RFC-046, RFC-063). The implementation stamps it from the session actor its host supplies, never from a request. It is testimony, never authority: it affects no validity.

**Notes**: SRS never reads meaning into `id`; an identity layer, such as the SRS Identity Layer (`identity/`), says what an id stands for (RFC-063 [R1], [R2]). A host should issue ids it never reuses (RFC-063 [R5]).
