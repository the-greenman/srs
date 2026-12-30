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

An identity is **proposed** (asked for, not yet accepted), **active** (accepted by the steward) or **revoked** (no longer accepted): its `identity_state`. A proposed identity takes no part in resolving stamps. A binding is active until it is revoked, and is never deleted: its `revoked_at` says when. Revocation stops new claims and never rewrites old ones: a stamp whose instance is dated before the revocation keeps resolving, shown as claiming to predate it, and a later one is shown as made after it.

**Notes**: The states are in the package (`identity_state`, `revoked_at`); how they are shown is proposed. "Dated before" reads the instance's own `createdAt`, which the writer sets, so it is a claim: whoever holds a stolen key can backdate. Only a signing profile with a witness turns it into a fact (see Signed changes).


#### Identity: the id the domain issues

An **identity** record is one domain's own record of one person (`actor_kind: human`) or one AI agent (`actor_kind: ai`). Its `actor_id` is the identity's own id, issued by its home as a UUID when the identity is first affirmed, rather than adopted from the first id a host issued: an identity then outlives any one provider (see Portability), and every host's id is a binding to it (see Reference). Every domain that knows the actor uses that same id in its own record. A person and an agent are never the same identity.

**Notes**: The package's `actor_id` is any string, and existing stamps such as `claude-code` are used as it. Home-issued UUIDs are proposed, not yet a rule.


#### Description: name and kind

An identity has a display `name`, an `actor_kind` (human or ai) and a `description`. The name is a label, never a key: nothing resolves by name, and when a stamp carries its own `name` that differs, the stamp's name stays visible (ID-2).


#### Attribution: the stamp

The stamp is the identity's own testimony about what it made. The host writes `createdBy` at creation, and nobody changes it afterwards (RFC-046); it writes `updatedBy` at every update, naming the last change's writer (RFC-063). When an agent acts for someone, the stamp's Actor names that person too, in `onBehalfOf` (RFC-063). Everything this specification says about who made or changed something starts from the stamp, and treats it as a claim until a signing profile verifies it.

**Notes**: `updatedBy` and `onBehalfOf` are in RFC-063 (Rulings 1 and 2, option (b), 2026-12-20; accepted 2026-12-21) and land with its revision step, numbered when it lands; until a corpus reaches it, stamps carry `createdBy` alone.

##### Writes without a stamp

A write with no `createdBy` is unattributed: SRS accepts it (RFC-046), and no identity layer can resolve it. In practice this happens when a host has no session actor configured, for example a relay that wrote 25 muSrs records on 19 and 23 November 2026 with none. The remedy is at the host: every host that writes on behalf of a person or an agent SHOULD stamp, and a host that acts on its own (a relay, a scheduled job) SHOULD have an identity of its own in the domain, holding the role it acts in, so its stamps resolve.

**Notes**: Proposed, not yet a rule. Open: whether a domain can require its member repositories' hosts to stamp, and how a host learns the domain's id for itself.


##### Edits made through a file share

Members without git edit the building's files through a file share, and a nightly job commits the changes. Those edits carry no stamp. The commit must be recorded as unattributed, not stamped as the agent or the job that swept them up; where the share's account is known, a steward can attribute the edits after the fact.




### Relational: how an identity connects

How an identity connects to other things: identities that turn out to be one, the domain it belongs to, the ids hosts issue for it, and the claims made about it, including whom an agent acts for.

#### Succession: merging and splitting identities

Two identity records in one domain can turn out to be one actor (a person who signed up twice), or one record can turn out to cover two (a shared agent id). The steward then makes a **successor**: the surviving identity `supersedes` the others, and their bindings move to it. Past stamps keep resolving, now to the successor. Nothing is deleted. Succession is always inside one domain, between its own records; a domain never states that one of another domain's identities succeeds another.

**Notes**: Proposed, not yet a rule. A relation between two records that both live elsewhere is not something a third repository can hold (RFC-062 allows at most one foreign end). A lost or changed home needs no succession: see Portability. Open: how a split assigns past stamps, which may need attribution after the fact.


#### Containment: belonging to a domain

**Every domain keeps its own record of each actor it knows, and resolves stamps from its own records alone.** It never reads another domain to decide who a stamp is. An identity record may name a **home**: the domain that issued the identity's id and keeps the person's or agent's own record of themselves. A record with a home elsewhere is a **membership**: the domain's steward affirms it, copying from the home the id, the kind and the bindings this domain needs. From then on the record is this domain's own. What the home says later (a new binding, a revoked one, a changed name) is shown to this domain's steward as a difference to accept or decline, and takes effect here only when accepted. So a home that is offline, lost or hostile changes nothing in the domains its members belong to. A repository belongs to a domain by having a `member-repository` record there, and may belong to more than one. Membership is declared and affirmed, never inferred from who wrote what. A resolution therefore always belongs to a domain, and is shown with it: the same stamp may resolve in one domain and not in another, and both readings are correct.

**Notes**: Proposed, not yet a rule. This replaces the first draft, in which a membership pointed at the home identity and was resolved through it; a model of that draft showed the member's stamps going dark when the home was offline, and a home steward's rebinding taking effect in every other domain at once (srs#1108, 2026-12-20). The pointer to the home is a cross-repository relation from the record to the home's record (RFC-062, accepted 2026-12-21). The cost is delay: a binding added at home resolves elsewhere only after each steward accepts it, unless the domain accepts additions from that home automatically (see Recognising another domain).

##### One person in three domains

A person keeps a personal domain as the home of their identity, and works in a community building's domain and an organisation's domain. Each of those holds its own record of the person, with the same id their home issued, affirmed by its own steward, so a stamp with that id resolves in all three. The person's agent is a separate matter in each: the building's steward also affirms a record for the agent and an `acts-for` to the person's record, so there the agent's writes resolve as the agent acting for the person. The organisation admits the person and not their agent: there the same stamp shows a known person, an unknown actor, and a delegation the organisation does not back.


##### A member whose home domain is offline

The community domain's server cannot reach the person's personal domain, because the person's laptop is off. Nothing changes: the community domain resolves the person's stamps from its own record of them. It only cannot see whether the home has said anything new.


##### A member adds a key at home, and revokes another

A person adds their new laptop's signing key to their identity at home. In the building's domain, stamps made with that key resolve to no one until the building's steward accepts the addition; once accepted, the earlier stamps resolve too, because resolution happens when a stamp is read. Later the person revokes an old key at home as stolen. The two changes are not alike. Accepting an addition automatically would let a hostile home impersonate a member, so a domain waits for its steward unless it has chosen to trust that home. A revocation is safe to apply at once for two reasons. It never removes the binding: the binding stays, marked revoked, so everything the person wrote with the key before still resolves to them, and only later stamps are shown as made with a revoked key. And it counts from the moment the building's domain learned of it, whatever date the home gives: the person says the key was stolen last week, and that date is kept as their home's claim, but a home cannot reach back and disown work by naming an early date. The revocation is recorded as made on the home's word, so if the home itself turns out to be the problem, the building's steward withdraws its word once and every binding it revoked is good again.


##### A repository shared by two domains

A building and an organisation share one repository, and each lists it in its own domain. The building's agent writes a record there for a member. Read in the building's domain, the stamp is the agent acting for that member, backed. Read in the organisation's domain, which knows the member but has never admitted the agent, it is an unknown actor claiming to act for a known person, unbacked. A reader who holds both domains is shown both readings, each with its domain. They are never merged: merging would let one steward's affirmation count in the other's domain.


##### Writing to a repository whose domain is someone else's

A person and their agent are given write access to a repository kept by another group, whose domain they have not joined. They may want either of two things, and the two go to different places.

**A claim about one of the group's records** (it is relevant, they endorse it, it answers something of theirs) needs no write access. The person keeps it in their own repository, as a relation pointing at the group's record (RFC-062). The group's repository is not touched; the group can read those links or ignore them. A claim about two of the group's records is a record of the person's own with one relation to each, since a relation may have only one end elsewhere.

**A change to one of the group's records** has to land in the group's repository, and that repository and its history are the record of it; a second copy kept at home is a second ledger of the same events and proves nothing to anyone else. What the change looks like depends on which host does the writing. Through the group's own host (their web editor or relay), the group's sign-in issues the id, and the writer cannot choose it. Pushing from their own machine, their own host stamps what it is configured with: the agent, acting for the person, under the ids their own home issued. SRS accepts the write either way, since identity never refuses one, and access is the git host's business. Read in the person's own domain, those stamps resolve and the delegation is backed. Read in the group's domain, they resolve to no one, until the group's steward admits the person; then the earlier stamps resolve too, and the agent stays unknown unless it is admitted as well. The person becomes the record's last writer (`updatedBy`). Nothing stops a pusher from stamping someone else's id, the steward's included, so a group that takes pushes from outside needs a signing profile, or can believe only the stamps its own hosts made.



#### Reference: bindings, which is signing in

**Signing in happens at a host, never in SRS or in the domain.** A host authenticates someone its own way and issues an id: srs-web issues `github:<login>` after a GitHub sign-in, `local:<uuid>` for a browser with no sign-in, and `agent:<uuid>` for each agent paired through the relay; Claude Code uses whatever id it is configured with. A **binding** is a record that connects one such id to an identity (`binds`): it holds the id exactly as stamped (`bound_id`), who issued it (`issuer`) and on what evidence the steward accepted it (`evidence`: an OAuth sign-in, a pairing, the same browser, a signed commit, or only the steward's word). A stamp resolves to the identity its id is bound to. A binding is revoked by setting `revoked_at`, and never deleted. A signing key is bound the same way, as one more id. The domain never holds passwords, tokens or private keys.

**Notes**: The `binding` type and the `binds` relation are in the package; the first draft's `aliases` list is removed, because a list entry can only disappear and a revoked binding must keep resolving the stamps made before it (see Versioning). Issuers seen so far: srs-web (`github:`, `local:`, `agent:`), configured hosts (`claude-code`), chat channels through an agent host (a Telegram sender), file shares (an SMB account), git (a commit author or signing key) and other domains (an id another domain issued for the same actor).

##### A resolved stamp is shown as claimed

**Number**: ID-2

An implementation that shows a stamp as resolved to an identity MUST present it as the identity the stamp claims, and MUST NOT present it as verified unless a signing profile has verified it. Where it shows the identity's name and the stamp's own `name` differs, the stamp's name MUST remain available.

**Rationale**: Resolution matches strings, so it cannot tell a genuine stamp from a copied id.


##### An ambiguous id resolves to no one

**Number**: ID-3

If an id equals the `actor_id` of, or a `bound_id` bound to, more than one identity record in a domain, a stamp with that id MUST NOT resolve to any of them, and the implementation SHOULD report the collision. Only records the steward has accepted are counted: a proposed identity takes no part in resolution, and a revoked binding still counts. If a stamp's `kind` differs from the `actor_kind` of the identity it resolves to, the implementation SHOULD report the mismatch; the resolution stands.

**Rationale**: A mistyped binding must never attribute one actor's work to another. A person and an agent are never the same actor, so a kind mismatch points to a wrong stamp or a wrong record. If proposals counted, anyone able to propose a record could make a member's id ambiguous and silence them.


##### Signing in to srs-web with GitHub for the first time

srs-web stamps `github:the-greenman`. The domain has no binding for it, so srs-web offers to create an identity: it proposes an `identity` record (human) with that id bound, on the evidence of the GitHub sign-in. The owner is the steward, so the proposal is accepted at once and the identity is active.


##### A new laptop, not signed in

Writes are stamped `local:<uuid>` and resolve to no one. When the person later signs in with GitHub in the same browser, srs-web holds both ids and offers to bind the local id to their identity. The evidence is recorded as "same browser", which is weak, and the steward can see it.


##### Pairing claude.ai through the relay

While the owner is signed in, srs-web pairs a claude.ai connection and issues `agent:<uuid>`. The pairing is the agent's sign-up: srs-web proposes an `ai` identity for the connection, bound on the evidence of the pairing, and an `acts-for` relation to the owner. Disconnecting revokes the binding: later stamps stop resolving, earlier ones stay as claims.


##### Claude Code on the owner's machine

Claude Code never signs in: its id (`claude-code`) is configuration, and any host could configure the same. The steward binds it to the Claude Code identity, which acts for the owner, on the evidence of the steward's word. It stays a claim until a signing profile covers it, for example commits from this machine signed with the owner's SSH key.


##### Sessions bound to a person: the principal of each write

An agent host that keeps a separate session for each person it talks to already knows, for every write, on whose behalf it is acting: the session's person. The identity layer adopts that. Such a host stamps the agent as the actor and the session's person as its `onBehalfOf` (RFC-063 Change F), so the stamp itself says the agent acted for that person, for any reader. The principal's id is the person's identity id in the domain, never their chat handle or phone number, since the stamp travels with the record: the host reads the domain to turn a sender into that id, and for a sender the domain does not yet know it stamps no principal. A host whose sessions are shared between people cannot know the principal, and leaves `onBehalfOf` absent. A reader resolves the principal as it resolves the actor, and then looks for an `acts-for` in its own domain from the one to the other (ID-4). If there is one, the delegation is **backed**; if not, it is shown as claimed and **unbacked**, never hidden and never refused (ID-1). A host's own approval of a new sender (a pairing code the owner approves, as OpenClaw does) is evidence for the binding of that sender's channel id, and its approver is the affirming steward.

**Notes**: Proposed, not yet a rule. Per-principal ids (a separate agent id per agent–person pair) were proposed first and withdrawn when RFC-063 Ruling 1 put the principal on the stamp (owner, 2026-12-20, vignette a407193e). This follows OAuth Token Exchange (RFC 8693): the agent always names itself, never only the person. The host needs read access to the domain repository; a sender bound after their session began gets a principal from their next session.


##### An agent that works for several people over a chat channel

A community building runs an agent host that several people message through a chat app. The host keeps one session per sender. When one member asks it to write up a meeting, the write is stamped with the agent as the actor and that member as its `onBehalfOf`. Another member's request, in their own session, is stamped with the same agent acting for them. In a shared group chat the host cannot tell who asked, and stamps the agent alone.


##### Two people ask the agent to work on one record

Two members of the building each message its agent in their own session. The first asks it to write up a meeting: `createdBy` names the agent, acting for the first member. The second asks it to correct a decision in that record: `updatedBy` now names the agent, acting for the second member, while `createdBy` keeps the first. If a third change follows, the second member's part is replaced in `updatedBy` and remains only in the repository's history: the stamp records who created a record and who changed it last, not every change. Had either asked in the building's group chat, where one session is shared, the host could not tell who asked and would stamp the agent alone. In no case may the agent stamp a member as the actor: the record would then claim the member wrote it, and nothing would show that an agent did. This example is why RFC-063 adds `updatedBy`; before it, the second member's part was recorded nowhere in the repository.



#### Assertion: acting for someone

An agent that acts because a person told it to acts **under instruction**, and that person answers for the result. The domain records the standing relationship as an `acts-for` relation from the agent's identity to the person's. Connecting an agent is when this is asserted: pairing claude.ai in srs-web, or configuring Claude Code on a person's machine. Assertions about an identity are claims made by whoever holds them; the steward's own assertions (who made an unstamped write) are below.

**Notes**: Which instruction a single write was made under is not recorded per write; a later revision may add it, as a claim beside the stamp.

##### Attribution after the fact

`createdBy` is set only at creation and never changed (RFC-046), so a write that went unstamped, or was stamped with the wrong id, cannot be repaired in place. The identity layer can instead let the domain's steward **state** who made it: a relation held by the domain repository from the instance (in its own repository, a cross-repository end, RFC-062) to the identity record. It is a claim, like a resolved stamp (ID-2), never an edit to `createdBy`, and where it disagrees with a stamp both stay visible. muSrs did this by hand on 2026-11-24 with `authored-by` relations to a stand-in role; this would make it one standard construct.

**Notes**: Proposed, not yet in the package: it needs a relation type (for example `attributed-to`) and depends on RFC-062 (accepted 2026-12-21, revision 13). A stamp travels with its instance into every copy; an attribution after the fact does not. It names the instance by its Address, and a slice or re-identified copy of the content repository holds a different Address, so the copy's instance is unattributed again unless a reader follows the copy back to its origin. Owner, 2026-11-24: where we do not always catch these, we should be able to retrospectively fix them (srs-programme vignette b6aaba09).




### Systemic: the domain as a whole

The domain as a system: who keeps it and accepts new identities, the repository it is, the rules every implementation follows, and how identities travel beyond it.

#### Governance: the steward, roles and signing up

The **steward** is the role that keeps the domain. Whoever holds it **affirms** what the domain accepts: a proposed identity or membership, a binding, a role holding, attribution after the fact, and the recognition of another domain. Affirming is the steward's act; until it, a proposal is only a request. **Signing up** is a proposal that the steward affirms, through the same review as any change to a repository. A new domain's first steward affirms their own membership: the one self-affirmation allowed, recorded as such. A standing office (clerk, relay, steward, assistant) is a `role`, and an identity acting in one `holds-role` it: its authority then comes from the role, not from any one instruction. Write access to a domain repository is not stewardship: a record counts as accepted only when the change that accepted it was made by an identity holding the steward role, read from the record's own stamp (`updatedBy`, or `createdBy` for a record created already accepted). A record set active by anyone else is shown as not accepted and takes no part in resolution.

**Notes**: The owner ruled on 2026-12-20 that write access is not stewardship (srs-programme vignette ddd4133e); the rest is proposed, not yet a rule. The steward as a named role, affirmation as its act, and the bootstrap rule are proposed; roles and `holds-role` are in the package. Two rules make affirmation safe, both proposed: a record that is only proposed takes no part in resolution (ID-3), and affirming MUST refuse an id or a binding that another active record in the domain already holds. Open: whether some affirmations need two stewards. Who accepted a record is read from a stamp, so it is a claim until a signing profile verifies it; it still separates someone who merely has write access from the steward, visibly.

##### Agency and office are read from the domain, never from the stamp

**Number**: ID-4

An implementation MUST read whom an identity acts for, and which roles it holds, only from the domain's `acts-for` and `holds-role` relations, never from a stamp's `name` or `id` text.

**Rationale**: Stamps are configured by hosts. Office has to come from a record the steward controls (rfc-decision-16b20c56: testimony is promoted into office only by verification).


##### A collaborator joins muDemocracy

They sign in to srs-web with GitHub and ask to join the domain. srs-web proposes their identity to the domain repository; the steward accepts it, which is the sign-up, and records any roles they hold.


##### The muSrs relay working unattended

The relay acts on its own, not on anyone's instruction. The steward creates an identity for it, which `holds-role` the relay role; the relay's credential is its deployment secret, which the domain never stores. Configured to stamp that identity's id, its writes resolve. Unconfigured, they are unstamped, as 25 muSrs records were in November 2026.


##### Recognising another domain

A domain **recognises** another domain by a record naming that domain's repository, affirmed by its steward. Recognition is what lets a record here name a home there, and lets that home's later changes be shown here as proposals. It never lets the home decide anything here: each record is still affirmed by this domain's steward. A domain MAY go further for a home it trusts and accept that home's additions automatically; that is a choice per recognised domain, and it gives up the protection against a hostile home steward for the members homed there. Recognition is one-way: the home need not recognise the domains its members join. Revoking recognition stops proposals from that home; the records already affirmed stay, as this domain's own. A home's revocation is applied here at once, **from the time this domain learned of it** and never earlier, and is recorded as made on that home's word; an earlier date the home gives is kept beside it as the home's claim. So a stolen key stops being accepted everywhere without waiting for each steward, what the member wrote before stays theirs whatever date the home names, and a reader can see that a binding is revoked on the home's word and not this domain's. This domain's steward can withdraw a home's word in one act, which reinstates every binding revoked on it; ending recognition of that home, or accepting a member's move to another home, does the same.

**Notes**: Proposed, not yet a rule; the owner chose this treatment of a home's revocations on 2026-12-20 (srs-programme vignette e84cdfac) from four compared in the model (scenario HOME): apply with the home's date, which lets a hostile home disown a member's past by backdating; propose only, which leaves a stolen key good in every domain until each steward acts; apply only to bindings accepted on the home's word; and this one. One-way recognition is recommended; mutual recognition remains an option. Learned from Bluesky's verification records (held in the verifier's own repository, stale when the subject changes) and OpenID Federation (trust is chosen by the one relying on it). What remains: a hostile home can still silence a member's new writes in a domain until its steward withdraws the home's word, and the steward is reached outside the system. Removing that step takes a control key the member holds and the home does not (did:plc rotation keys), which waits for a signing profile.


##### A new member pairs with the agent

Someone new messages the building's agent. The host replies with a pairing code and ignores their messages until a steward approves it. The approval is the affirmation: the domain records a proposed identity (homed locally, since they have no domain of their own), a binding of their chat id with the evidence "paired by code, approved by" the steward, and an affirmed membership.


##### Another domain claims a member's id

A member's identity is homed in their personal domain. Someone sets up a domain of their own, creates an identity there with the member's id and a different sign-in, and asks the building's domain for a membership. The proposal sits unaffirmed and changes nothing: the member's stamps still resolve to the member. When the steward tries to affirm it, the domain refuses, because an active record already holds that id. Had the member really moved home, they would show it with evidence they control (a sign-in or a key already bound to their record), and the steward would move the existing record's home, not affirm a second one.



#### Repository: the domain is a repository

A **domain** is the set of repositories and actors that belong together. A domain is itself an SRS repository with the `com.semanticops.identity` package installed: its `member-repository` records name the repositories that belong, its `identity` records name the actors, and its `role` records name the standing offices. Because it is an ordinary repository, it is read, edited, versioned and reviewed with the same tools as any other, and a registry lists it as one more repository. A registry still says *where* each repository is, per machine; the domain says *which ones belong*, for everyone in it.

**Notes**: Whoever controls the domain repository is its steward: the same office that controls any repository. Machines agree on a domain by using the same repository. A domain resolves from its own records, so it needs to reach another domain only to see what a home has proposed (through a registry entry, local or remote: RFC-049; remote reach is srs-rust#1780). A domain that names people is usually private. Because each domain a person joins holds its own record of them, their sign-in ids sit in each of those repositories, under each steward; a domain SHOULD copy from the home only the bindings used there, and leaving or being forgotten means asking each domain. A person's **home** is a domain like any other and a standard repository: it holds their own identity record, their keys and sign-in ids, their agents and whom those act for, the domains they recognise, and their claims about other people's records. It SHOULD stay small. Working data belongs in the repositories the work is about, with the home pointing at them; a home that becomes a large data store is harder to keep offline, to carry and to hand a slice from. This is advice, and tools MAY warn when a home grows well past it; nothing refuses it (owner, 2026-12-20).


#### Conformance: the rules, and verification

What every implementation of the identity layer must do is the invariants ID-1 to ID-4. Verifying that a stamp is genuine is not one of them: it is left to signing profiles, each of which can turn a claim into a verified fact for the stamps it covers.

##### Signed changes

Signed changes are left to **signing profiles**. A profile says what is signed, with which keys, and how a key is bound to an identity. Several profiles may exist side by side: for example, signed git commits over the repository files, or signatures over the canonical form of each instance. Whatever the profile, it signs only the anchors SRS provides (the canonical form, stable ids and preserved stamps), so SRS itself never changes for a new profile. No profile is defined yet; the first will be signed git commits, and a signed log of changes is deferred (below).

**Notes**: The first profile is expected to build on signed git commits, which the ecosystem already uses. Under it a stamp can be verified only when its commit holds writes from that one actor and the commit's key is bound to that actor's identity (see the save pass below); a host that batches several actors' writes into one commit leaves all their stamps unverified. Two ways out: hosts commit once per actor, or a second profile signs each instance's canonical form (RFC-003 [C5]), which survives batching and every kind of merge. Learned from OpenSSH: a domain can generate an `allowed_signers` file from its key bindings, each key valid from when it was bound until it was revoked; that needs a trusted time of signing, which a commit's own date is not, since whoever commits sets it. Learned from AT Protocol: keys that sign changes should be separate from keys that control the identity, so losing a signing key never loses the identity.

###### Deferred: a signed log of changes

One way to sign changes is a **log**: one small entry per change, holding the instance's id, the hash of its canonical form after the change, the previous entry for that instance, the actor (with whom it acted for) and a signature by the session's own key, which is bound to the actor's identity like any other id. Each change then carries its own writer's signature, however the host batches commits; every writer of an instance is kept, not only the last (`updatedBy`); a hand-edited record or stamp no longer matches the log; and because an entry names the instance and its state, not the repository, the log still verifies in an archive or a slice, where git history does not travel. The chain proves the order of changes, not their time: telling an honest write from one backdated with a stolen key still needs a witness, someone other than the writer who saw the entries before the key was revoked (a pushed remote, a steward's countersignature).

**Notes**: **Deferred** (owner, 2026-12-20). Not the next thing to build: the first signing profile is signed git commits. Until someone checks signatures, a log adds little to git history, which is already a hash-chained, ordered record, with a signed commit saying who pushed. What a log would add is narrow: one signature per change when a commit holds several writers' changes; proof that travels with an archive or a slice; and the session's key in place of the committer's. **Bring it back when** a consumer needs transition history or field-level audit, the return trigger `rfc-decision-2a1e1590` set when the changelog was removed. Modelled, not specified (`rfcs/prototypes/rfc-062-063/model.mjs` in the RFC worktree; four scenarios kept). It is not that changelog: it keeps hashes, never old values. Unsolved when it was set aside: the implementation must write an entry with each change, one file per entry, so it is not something a domain can add alone; two clones changing one instance fork its chain, and whoever merges must sign an entry naming both heads, which today's save pass cannot do because it has no actor or key; the log keeps actor ids for good.



##### Someone claims to be the owner

Someone configures `github:the-greenman` in a command-line host. Resolution says the write claims to be the owner and cannot tell otherwise (ID-2). A signing profile can: their commit is not signed by a key bound to the owner's identity.


##### A signed change through the save pass

Two agent sessions on the owner's machine write through the shared local SRS server: one acting for the owner, one working in its own role. A couple of minutes later the save pass commits everything, signed with the owner's key, and opens a pull request that merges itself as a merge commit. The owner's signature survives the merge and verifies, while the merge commit itself is signed by the code host, which is no one in the domain. What the signature proves is that the owner's key committed this snapshot of files. It does not say which session wrote which record, nor that any stamp in it is true: a stamp naming the owner and a stamp naming the other agent sit in the same signed commit. Had the pull request been squashed or rebased, the host would have replaced the owner's signature with its own, and even that proof would be gone.


##### A stolen key and a backdated change

A member's signing key is stolen and they revoke it. The thief writes a record with the key and dates it a week before the revocation. By its own date the record claims to predate the revocation, and its signature is good. What tells it from the member's real work of that week is a witness: the member's real changes were pushed to the shared remote before the revocation, and the thief's appeared only after. Without a witness, the two cannot be told apart, so a stamp or signature made with a revoked key is shown as claiming to predate the revocation, never as verified.



#### Portability: changing provider, moving domain

An identity must not be trapped by where it signed in or where it belongs. Because the home issues the identity's own id, a person who leaves GitHub keeps their identity and binds their new provider's id to it; stamps made under the old id keep resolving. The id never names its home, and every domain the person belongs to holds its own record of them, so **a home can be lost, rebuilt or left without anything else changing**: the other domains go on resolving from their own records, and a new home issues the same id. Each domain then moves its record's home to the new one, on evidence the person controls (a sign-in or a key already bound to their record there). The old home's cooperation is welcome but never required. Where two domains know one person under different ids, either can bind the other's id to its own record: a domain is one more issuer of ids.

**Notes**: Proposed, not yet a rule. Learned from AT Protocol and ActivityPub: an identity whose id contains its server (a Matrix id, an ActivityPub URL) cannot move without leaving its old stamps behind, while one whose id only points at its current home (an AT Protocol DID) can. Open: whether an identity carries a key only the person holds, as AT Protocol's rotation keys do, so that the home's own record of a person also needs the person and not only its steward; and whether a cooperating old home records a pointer to the new one (ActivityPub's `movedTo`).

##### A personal domain is lost

A person's personal domain is the home of their identity and lived only on their laptop, which is lost. In every domain where they are a member, nothing changes: each resolves their stamps from its own record. If the person can restore the repository from any clone, the home is back as it was. If no copy survives, they start a new personal domain and give their identity there the same id. Each domain's steward then points its record at the new home, on evidence the person can still show there: a sign-in or a signing key already bound to that record. No new identity and no succession is needed. What is lost for good is only what the home alone held: bindings no other domain had copied.


##### A home steward acts against a member

A person's identity is homed in a community domain, and its steward falls out with them. The steward revokes the identity there, or binds someone else's sign-in to it. Inside that domain the change takes effect, and its history shows who made it. In every other domain where the person is a member, nothing happens: each still resolves from its own record, and sees the home's change as a difference its own steward may decline. The person makes a new home with the same id, and each other domain points its record there on evidence the person controls. What remains weak is the home itself: within it, a binding affirmed on the steward's word alone lets a steward put words in a member's mouth, so a binding SHOULD rest on evidence from its issuer wherever the issuer gives one; and the person holds nothing in their home that its steward cannot override, which is the case for a person keeping a home of their own.




