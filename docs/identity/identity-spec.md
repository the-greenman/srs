# SRS Identity Layer

## The identity layer

### What SRS core provides

The identity layer gives meaning to who acted in a repository. SRS core gives it three anchors and nothing more. **The stamp**: every Record, Note and Relation may carry `createdBy`, an Actor `{kind, id, name?}` stamped by the host at creation (RFC-046). Its `id` is an opaque string: SRS never resolves it. **Stable things to point at**: repository ids, instance ids and Addresses, including a relation endpoint in another repository (RFC-049, RFC-062). **Something exact to sign**: the canonical JSON form of RFC-003 [C5], which gives one byte sequence per instance. Everything else in this specification (domains, identities, agency, roles, signing) is built on those anchors and can change without changing SRS.

**Notes**: SRS validity never depends on this layer. A repository with no domain is complete and valid.

#### The identity layer never decides validity

**Number**: ID-1

Resolving a stamp, a domain's membership, and every outcome this specification defines MUST NOT change any stored `createdBy`, MUST NOT make any instance, repository or registry invalid or non-conforming, and MUST NOT be the reason an implementation refuses a read or a write.

**Rationale**: A stamp is testimony (RFC-046, rfc-decision-16b20c56). If identity could invalidate records, the same record would be valid on one machine and invalid on another, depending on which domain it could see.



### Individual: one identity on its own

What an identity is by itself: how it changes, the id it is known by, how it is described, and what it claims to have made. Nothing on this layer depends on any other identity or on the domain's rules.

#### Versioning: an identity's lifecycle

An identity is **proposed** (asked for, not yet accepted), **active** (accepted by the steward) or **revoked** (no longer accepted). A stamp made while an identity was active keeps resolving after revocation, marked as made before it: revocation stops new claims, and never rewrites old ones.

**Notes**: Proposed, not yet a rule. Needs a lifecycle on the `identity` type.


#### Identity: the id the domain issues

An **identity** record stands for one person (`actor_kind: human`) or one AI agent (`actor_kind: ai`). Its `actor_id` is the identity's own id. The domain should issue it as a UUID when the identity is accepted, rather than adopt the first id a host issued: an identity then outlives any one provider (see Portability), and every host's id is a binding to it (see Reference). A person and an agent are never the same identity.

**Notes**: Today the package's `actor_id` is any string, and existing stamps such as `claude-code` are used as it. Domain-issued UUIDs are proposed, not yet a rule.


#### Description: name and kind

An identity has a display `name`, an `actor_kind` (human or ai) and a `description`. The name is a label, never a key: nothing resolves by name, and when a stamp carries its own `name` that differs, the stamp's name stays visible (ID-2).


#### Attribution: the stamp

The stamp (`createdBy`, RFC-046) is the identity's own testimony about what it made: the host writes it at creation, and nobody changes it afterwards. Everything this specification says about who made something starts from the stamp, and treats it as a claim until a signing profile verifies it.

##### Writes without a stamp

A write with no `createdBy` is unattributed: SRS accepts it (RFC-046), and no identity layer can resolve it. In practice this happens when a host has no session actor configured, for example a relay that wrote 25 muSrs records on 19 and 23 November 2026 with none. The remedy is at the host: every host that writes on behalf of a person or an agent SHOULD stamp, and a host that acts on its own (a relay, a scheduled job) SHOULD have an identity of its own in the domain, holding the role it acts in, so its stamps resolve.

**Notes**: Proposed, not yet a rule. Open: whether a domain can require its member repositories' hosts to stamp, and how a host learns the domain's id for itself.




### Relational: how an identity connects

How an identity connects to other things: identities that turn out to be one, the domain it belongs to, the ids hosts issue for it, and the claims made about it, including whom an agent acts for.

#### Succession: merging and splitting identities

Two identity records can turn out to be one actor (a person who signed up twice), or one record can turn out to cover two (a shared agent id). The steward then makes a **successor**: the surviving identity `supersedes` the others, and their bindings move to it. Past stamps keep resolving, now to the successor. Nothing is deleted.

**Notes**: Proposed, not yet a rule. Open: how a split assigns past stamps, which may need attribution after the fact.


#### Containment: belonging to a domain

An identity belongs to a domain by being a record in the domain's repository; a repository belongs by having a `member-repository` record there. Membership is declared, never inferred from who wrote what. One person may belong to several domains, with an identity in each.

**Notes**: Proposed, not yet a rule. Open: whether one identity record can be shared by two domains, or each keeps its own and they are linked (see Portability).


#### Reference: bindings, which is signing in

**Signing in happens at a host, never in SRS or in the domain.** A host authenticates someone its own way and issues an id: srs-web issues `github:<login>` after a GitHub sign-in, `local:<uuid>` for a browser with no sign-in, and `agent:<uuid>` for each agent paired through the relay; Claude Code uses whatever id it is configured with. A **binding** connects one such id to an identity. A stamp resolves to the identity its id is bound to. A binding records who issued the id and on what evidence (an OAuth sign-in, a pairing, the same browser, a signed commit, or only the steward's word), and can be revoked. The domain never holds passwords, tokens or keys.

**Notes**: Proposed, not yet a rule. Today a binding is an entry in the identity's `aliases` list, which cannot record issuer, evidence or revocation; a `binding` record per issued id is proposed to replace it.

##### A resolved stamp is shown as claimed

**Number**: ID-2

An implementation that shows a stamp as resolved to an identity MUST present it as the identity the stamp claims, and MUST NOT present it as verified unless a signing profile has verified it. Where it shows the identity's name and the stamp's own `name` differs, the stamp's name MUST remain available.

**Rationale**: Resolution matches strings, so it cannot tell a genuine stamp from a copied id.


##### An ambiguous id resolves to no one

**Number**: ID-3

If an id equals the `actor_id` or an alias of more than one identity record in a domain, a stamp with that id MUST NOT resolve to any of them, and the implementation SHOULD report the collision. If a stamp's `kind` differs from the `actor_kind` of the identity it resolves to, the implementation SHOULD report the mismatch; the resolution stands.

**Rationale**: A mistyped alias must never attribute one actor's work to another. A person and an agent are never the same actor, so a kind mismatch points to a wrong stamp or a wrong record.


##### Signing in to srs-web with GitHub for the first time

srs-web stamps `github:the-greenman`. The domain has no binding for it, so srs-web offers to create an identity: it proposes an `identity` record (human) with that id bound, on the evidence of the GitHub sign-in. The owner is the steward, so the proposal is accepted at once and the identity is active.


##### A new laptop, not signed in

Writes are stamped `local:<uuid>` and resolve to no one. When the person later signs in with GitHub in the same browser, srs-web holds both ids and offers to bind the local id to their identity. The evidence is recorded as "same browser", which is weak, and the steward can see it.


##### Pairing claude.ai through the relay

While the owner is signed in, srs-web pairs a claude.ai connection and issues `agent:<uuid>`. The pairing is the agent's sign-up: srs-web proposes an `ai` identity for the connection, bound on the evidence of the pairing, and an `acts-for` relation to the owner. Disconnecting revokes the binding: later stamps stop resolving, earlier ones stay as claims.


##### Claude Code on the owner's machine

Claude Code never signs in: its id (`claude-code`) is configuration, and any host could configure the same. The steward binds it to the Claude Code identity, which acts for the owner, on the evidence of the steward's word. It stays a claim until a signing profile covers it, for example commits from this machine signed with the owner's SSH key.



#### Assertion: acting for someone

An agent that acts because a person told it to acts **under instruction**, and that person answers for the result. The domain records the standing relationship as an `acts-for` relation from the agent's identity to the person's. Connecting an agent is when this is asserted: pairing claude.ai in srs-web, or configuring Claude Code on a person's machine. Assertions about an identity are claims made by whoever holds them; the steward's own assertions (who made an unstamped write) are below.

**Notes**: Which instruction a single write was made under is not recorded per write; a later revision may add it, as a claim beside the stamp.

##### Attribution after the fact

`createdBy` is set only at creation and never changed (RFC-046), so a write that went unstamped, or was stamped with the wrong id, cannot be repaired in place. The identity layer can instead let the domain's steward **state** who made it: a relation held by the domain repository from the instance (in its own repository, a cross-repository end, RFC-062) to the identity record. It is a claim, like a resolved stamp (ID-2), never an edit to `createdBy`, and where it disagrees with a stamp both stay visible. muSrs did this by hand on 2026-11-24 with `authored-by` relations to a stand-in role; this would make it one standard construct.

**Notes**: Proposed, not yet in the package: it needs a relation type (for example `attributed-to`) and depends on RFC-062 (Draft). Owner, 2026-11-24: where we do not always catch these, we should be able to retrospectively fix them (srs-programme vignette b6aaba09).




### Systemic: the domain as a whole

The domain as a system: who keeps it and accepts new identities, the repository it is, the rules every implementation follows, and how identities travel beyond it.

#### Governance: the steward, roles and signing up

The **steward** is the role that keeps the domain: whoever holds it accepts and revokes identities, records role holdings and states attribution after the fact. **Signing up** is a change to the domain repository that the steward accepts: an identity is proposed (by the person, or by srs-web on their behalf after they sign in) and becomes active when accepted, through the same review as any change to a repository. A standing office (clerk, relay, steward) is a `role`, and an identity acting in one `holds-role` it: its authority then comes from the role, not from any one instruction.

**Notes**: Proposed, not yet a rule. The steward as a named role, and acceptance as the sign-up step, are proposed; roles and `holds-role` are in the package.

##### Agency and office are read from the domain, never from the stamp

**Number**: ID-4

An implementation MUST read whom an identity acts for, and which roles it holds, only from the domain's `acts-for` and `holds-role` relations, never from a stamp's `name` or `id` text.

**Rationale**: Stamps are configured by hosts. Office has to come from a record the steward controls (rfc-decision-16b20c56: testimony is promoted into office only by verification).


##### A collaborator joins muDemocracy

They sign in to srs-web with GitHub and ask to join the domain. srs-web proposes their identity to the domain repository; the steward accepts it, which is the sign-up, and records any roles they hold.


##### The muSrs relay working unattended

The relay acts on its own, not on anyone's instruction. The steward creates an identity for it, which `holds-role` the relay role; the relay's credential is its deployment secret, which the domain never stores. Configured to stamp that identity's id, its writes resolve. Unconfigured, they are unstamped, as 25 muSrs records were in November 2026.



#### Repository: the domain is a repository

A **domain** is the set of repositories and actors that belong together. A domain is itself an SRS repository with the `com.semanticops.identity` package installed: its `member-repository` records name the repositories that belong, its `identity` records name the actors, and its `role` records name the standing offices. Because it is an ordinary repository, it is read, edited, versioned and reviewed with the same tools as any other, and a registry lists it as one more repository. A registry still says *where* each repository is, per machine; the domain says *which ones belong*, for everyone in it.

**Notes**: Whoever controls the domain repository is its steward: the same office that controls any repository. Machines agree on a domain by using the same repository.


#### Conformance: the rules, and verification

What every implementation of the identity layer must do is the invariants ID-1 to ID-4. Verifying that a stamp is genuine is not one of them: it is left to signing profiles, each of which can turn a claim into a verified fact for the stamps it covers.

##### Signed changes

Signed changes are left to **signing profiles**. A profile says what is signed, with which keys, and how a key is bound to an identity. Several profiles may exist side by side: for example, signed git commits over the repository files, or signatures over the canonical form of each instance. Whatever the profile, it signs only the anchors SRS provides (the canonical form, stable ids and preserved stamps), so SRS itself never changes for a new profile. No profile is defined yet.

**Notes**: The first profile is expected to build on signed git commits, which the ecosystem already uses.


##### Someone claims to be the owner

Someone configures `github:the-greenman` in a command-line host. Resolution says the write claims to be the owner and cannot tell otherwise (ID-2). A signing profile can: their commit is not signed by a key bound to the owner's identity.



#### Portability: changing provider, moving domain

An identity must not be trapped by where it signed in or where it belongs. Because the domain issues the identity's own id, a person who leaves GitHub keeps their identity and binds their new provider's id to it; stamps made under the old id keep resolving. A person who moves to another domain, or belongs to two, can be linked across them.

**Notes**: Proposed, not yet a rule. Open: how two domains state that their identities are the same actor (a cross-repository relation, RFC-062, is the likely form).



