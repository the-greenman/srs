# SRS Identity Layer

## The identity layer

### What SRS core provides

The identity layer gives meaning to who acted in a repository. SRS core gives it three anchors and nothing more. **The stamp**: every Record, Note and Relation may carry `createdBy`, an Actor `{kind, id, name?}` stamped by the host at creation (RFC-046). Its `id` is an opaque string: SRS never resolves it. **Stable things to point at**: repository ids, instance ids and Addresses, including a relation endpoint in another repository (RFC-049, RFC-062). **Something exact to sign**: the canonical JSON form of RFC-003 [C5], which gives one byte sequence per instance. Everything else in this specification (domains, identities, agency, roles, signing) is built on those anchors and can change without changing SRS.

**Notes**: SRS validity never depends on this layer. A repository with no domain is complete and valid.

#### The identity layer never decides validity

**Number**: ID-1

Resolving a stamp, a domain's membership, and every outcome this specification defines MUST NOT change any stored `createdBy`, MUST NOT make any instance, repository or registry invalid or non-conforming, and MUST NOT be the reason an implementation refuses a read or a write.

**Rationale**: A stamp is testimony (RFC-046, rfc-decision-16b20c56). If identity could invalidate records, the same record would be valid on one machine and invalid on another, depending on which domain it could see.



### Domain

A **domain** is the set of repositories and actors that belong together. A domain is itself an SRS repository with the `com.semanticops.identity` package installed: its `member-repository` records name the repositories that belong, its `identity` records name the actors, and its `role` records name the standing offices. Because it is an ordinary repository, it is read, edited, versioned and reviewed with the same tools as any other, and a registry lists it as one more repository. A registry still says *where* each repository is, per machine; the domain says *which ones belong*, for everyone in it.

**Notes**: Whoever controls the domain repository is its steward: the same office that controls any repository. Machines agree on a domain by using the same repository.


### Identity and resolving a stamp

An **identity** record stands for one person (`actor_kind: human`) or one AI agent (`actor_kind: ai`). Its `actor_id` is the id the actor is stamped under; its `aliases` are other ids it has been stamped under, such as an id a relay issued. A stamp **resolves** to the identity whose `actor_id` or alias equals the stamp's `id`, by exact string equality. Resolution is a claim: it says which identity the stamp names, never that the stamp is genuine, because any host can be configured with any id.

**Notes**: Hosts may stamp the identity's own `actor_id`, or keep their own ids and have the steward list them as aliases. Keeping a host's own id keeps which host made the stamp.

#### A resolved stamp is shown as claimed

**Number**: ID-2

An implementation that shows a stamp as resolved to an identity MUST present it as the identity the stamp claims, and MUST NOT present it as verified unless a signing profile has verified it. Where it shows the identity's name and the stamp's own `name` differs, the stamp's name MUST remain available.

**Rationale**: Resolution matches strings, so it cannot tell a genuine stamp from a copied id.


#### An ambiguous id resolves to no one

**Number**: ID-3

If an id equals the `actor_id` or an alias of more than one identity record in a domain, a stamp with that id MUST NOT resolve to any of them, and the implementation SHOULD report the collision. If a stamp's `kind` differs from the `actor_kind` of the identity it resolves to, the implementation SHOULD report the mismatch; the resolution stands.

**Rationale**: A mistyped alias must never attribute one actor's work to another. A person and an agent are never the same actor, so a kind mismatch points to a wrong stamp or a wrong record.



### Acting for someone, and holding a role

An agent acts in one of two ways. **Under instruction**: it acts because a person told it to, and that person answers for the result. The domain records the standing relationship with an `acts-for` relation from the agent's identity to the person's. **In a role**: it acts in a standing office, such as clerk, steward or relay, and its authority comes from the role, not from any one instruction. The domain records this with a `holds-role` relation from the identity to the role. A person can hold roles too. The two are different: acting for someone is testimony that points at who answers; holding a role is office, and the domain's steward records it.

**Notes**: A stamp records only who typed. Which instruction or which role a single write was made under is not yet recorded per write; a later revision may add it, as a claim beside the stamp.

#### Agency and office are read from the domain, never from the stamp

**Number**: ID-4

An implementation MUST read whom an identity acts for, and which roles it holds, only from the domain's `acts-for` and `holds-role` relations, never from a stamp's `name` or `id` text.

**Rationale**: Stamps are configured by hosts. Office has to come from a record the steward controls (rfc-decision-16b20c56: testimony is promoted into office only by verification).



### Writes without a stamp

A write with no `createdBy` is unattributed: SRS accepts it (RFC-046), and no identity layer can resolve it. In practice this happens when a host has no session actor configured, for example a relay that wrote 25 muSrs records on 19 and 23 November 2026 with none. The remedy is at the host: every host that writes on behalf of a person or an agent SHOULD stamp, and a host that acts on its own (a relay, a scheduled job) SHOULD have an identity of its own in the domain, holding the role it acts in, so its stamps resolve.

**Notes**: Proposed, not yet a rule. Open: whether a domain can require its member repositories' hosts to stamp, and how a host learns the domain's id for itself.


### Attribution after the fact

`createdBy` is set only at creation and never changed (RFC-046), so a write that went unstamped, or was stamped with the wrong id, cannot be repaired in place. The identity layer can instead let the domain's steward **state** who made it: a relation held by the domain repository from the instance (in its own repository, a cross-repository end, RFC-062) to the identity record. It is a claim, like a resolved stamp (ID-2), never an edit to `createdBy`, and where it disagrees with a stamp both stay visible. muSrs did this by hand on 2026-11-24 with `authored-by` relations to a stand-in role; this would make it one standard construct.

**Notes**: Proposed, not yet in the package: it needs a relation type (for example `attributed-to`) and depends on RFC-062 (Draft). Owner, 2026-11-24: where we do not always catch these, we should be able to retrospectively fix them (srs-programme vignette b6aaba09).


### Signed changes

Signed changes are left to **signing profiles**. A profile says what is signed, with which keys, and how a key is bound to an identity. Several profiles may exist side by side: for example, signed git commits over the repository files, or signatures over the canonical form of each instance. Whatever the profile, it signs only the anchors SRS provides (the canonical form, stable ids and preserved stamps), so SRS itself never changes for a new profile. No profile is defined yet.

**Notes**: The first profile is expected to build on signed git commits, which the ecosystem already uses.


