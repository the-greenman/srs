# Conformance Rules (RFC-063): the Actor shape and onBehalfOf

> An Actor may carry onBehalfOf, the actor it acted for, supplied by the host with the session actor and never by a request (RFC-063 Change F, from its dataModelRevision).

Specification: SRS 2.0-draft, data model revision 13. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

An Actor may carry `onBehalfOf`, the actor it acted for, supplied by the host with the session actor and never by a request (RFC-063 Change F, from its `dataModelRevision`). It is testimony of whom the act was for, never of entitlement.

**[R7]** *(Core; RFC-063's `dataModelRevision`)* RFC-046 [R1] is amended to read: "An `Actor` MUST have a `kind` of `human` or `ai` and a non-empty string `id`, MAY have a string `name`, MAY have an `onBehalfOf`, and MUST NOT have any other property. An `onBehalfOf` MUST be an `Actor` that has no `onBehalfOf` of its own, and MUST NOT have the same `id` as the Actor that holds it. The `$defs/Actor` entries in `record.json`, `note.json` and `relation.json` MUST be byte-identical." A validator MUST report a stored Actor that breaks the self-delegation rule as an error, `actor-self-delegation`. RFC-046 [R7] is amended to read: "An application that compares Actors MUST compare by `id` alone, using exact string equality, and MUST NOT treat `name` as identity. This rule constrains applications; no rule of the standard compares Actors ([R8]), except RFC-063 [R7]'s test that an `onBehalfOf` does not repeat its holder's `id`."

**[R8]** *(Core; RFC-063's `dataModelRevision`)* RFC-046 [R8] is amended to read: "No validation or conformance outcome defined by this standard MAY depend on the presence or value of `createdBy`, other than the rules of this RFC that govern `createdBy` itself: [R1], [R3]–[R6], [R10] and [R13], and the rules of RFC-063 that govern the Actor shape: [R7] and [R10]." *(A design constraint, checked by inspection of the rules, not by a fixture.)*

**[R9]** *(Core; RFC-063's `dataModelRevision`)* No validation or conformance outcome defined by this standard MAY depend on the presence or value of `updatedBy` or of any `onBehalfOf`, other than [R6], [R7], [R10] and [R11]. *(A design constraint, checked by inspection.)*
