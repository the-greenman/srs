# Conformance Rules (RFC-063): Actor ids and the identity layer

> What SRS core guarantees an identity layer (RFC-063).

Specification: SRS 2.0-draft, data model revision 12. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

What SRS core guarantees an identity layer (RFC-063). `Actor.id` is opaque to SRS; an identity layer, such as the SRS Identity Layer (`identity/`), says what an id stands for.

**[R1]** *(Core)* An SRS implementation MUST NOT interpret `Actor.id` beyond RFC-046's shape, RFC-046 [R7]'s exact-string comparison and [R7]'s self-delegation test: no SRS rule resolves it, checks it against a list, or reads meaning from its form.

**[R2]** *(Core)* No SRS validation or conformance outcome, and no refusal of an SRS read or write, MAY depend on an identity layer or on any outcome it defines. *(A design constraint, checked by inspection, as RFC-046 [R8].)*

**[R3]** *(Core)* A repository used as a domain by an identity layer is an ordinary SRS repository: an SRS implementation MUST treat it by the same rules as any other.

**[R4]** *(Core)* A change to SRS that would alter the canonical form of an unchanged instance, an instance id on copy, or a `createdBy` or `updatedBy` that the operations of RFC-046 [R6] preserve, SHOULD state that it changes what an identity layer's signatures cover. A copy that gives a repository a new `repositoryId` already changes, under RFC-062 [R8], the canonical bytes of relations that stored the old id.

**[R5]** *(Core)* A host SHOULD NOT issue, as an Actor `id`, an id it has issued for a different actor. Where the host derives ids from account names that its own provider can reassign, it SHOULD derive them from the account's permanent identifier instead. *(Advice to hosts; no conformance outcome; checked by inspection.)*
