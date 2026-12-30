# Conformance Rules (RFC-063): who last changed an instance

> Record and Note carry an optional updatedBy Actor beside updatedAt (RFC-063 Change G, from its dataModelRevision).

Specification: SRS 2.0-draft, data model revision 12. Part of the [SRS specification index](/llms.txt). Up: [Foundation Group (Core)](/agents/foundations/foundation-group-core.md).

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
