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

An **identity** record stands for one person (`actor_kind: human`) or one AI agent (`actor_kind: ai`). Its `actor_id` is the identity's own id. The identity's home domain should issue it as a UUID when the identity is affirmed, rather than adopt the first id a host issued: an identity then outlives any one provider (see Portability), and every host's id is a binding to it (see Reference). A person and an agent are never the same identity.

**Notes**: Today the package's `actor_id` is any string, and existing stamps such as `claude-code` are used as it. Domain-issued UUIDs are proposed, not yet a rule.


#### Description: name and kind

An identity has a display `name`, an `actor_kind` (human or ai) and a `description`. The name is a label, never a key: nothing resolves by name, and when a stamp carries its own `name` that differs, the stamp's name stays visible (ID-2).


#### Attribution: the stamp

The stamp is the identity's own testimony about what it made. The host writes `createdBy` at creation, and nobody changes it afterwards (RFC-046); it writes `updatedBy` at every update, naming the last change's writer (RFC-063). When an agent acts for someone, the stamp's Actor names that person too, in `onBehalfOf` (RFC-063). Everything this specification says about who made or changed something starts from the stamp, and treats it as a claim until a signing profile verifies it.

**Notes**: `updatedBy` and `onBehalfOf` are ruled (RFC-063 Rulings 1 and 2, option (b), 2026-12-20) and land with RFC-063's revision step; until then, stamps carry `createdBy` alone.

##### Writes without a stamp

A write with no `createdBy` is unattributed: SRS accepts it (RFC-046), and no identity layer can resolve it. In practice this happens when a host has no session actor configured, for example a relay that wrote 25 muSrs records on 19 and 23 November 2026 with none. The remedy is at the host: every host that writes on behalf of a person or an agent SHOULD stamp, and a host that acts on its own (a relay, a scheduled job) SHOULD have an identity of its own in the domain, holding the role it acts in, so its stamps resolve.

**Notes**: Proposed, not yet a rule. Open: whether a domain can require its member repositories' hosts to stamp, and how a host learns the domain's id for itself.


##### Edits made through a file share

Members without git edit the building's files through a file share, and a nightly job commits the changes. Those edits carry no stamp. The commit must be recorded as unattributed, not stamped as the agent or the job that swept them up; where the share's account is known, a steward can attribute the edits after the fact.




### Relational: how an identity connects

How an identity connects to other things: identities that turn out to be one, the domain it belongs to, the ids hosts issue for it, and the claims made about it, including whom an agent acts for.

#### Succession: merging and splitting identities

Two identity records can turn out to be one actor (a person who signed up twice), or one record can turn out to cover two (a shared agent id). The steward then makes a **successor**: the surviving identity `supersedes` the others, and their bindings move to it. Past stamps keep resolving, now to the successor. Nothing is deleted.

**Notes**: Proposed, not yet a rule. Open: how a split assigns past stamps, which may need attribution after the fact.


#### Containment: belonging to a domain

**An identity lives once, in its home domain.** Its `identity` record and bindings are held there. It belongs to any other domain through a **membership**: a record in that domain naming the identity, which the domain's steward affirms. A membership may name an identity homed elsewhere only when the domain **recognises** the home domain (see Governance) and the home domain's repository can be reached (see Repository). Without recognition, the other domain holds a local identity for the person, which can be joined to their home identity later (see Succession). A repository belongs to a domain by having a `member-repository` record there, and may belong to more than one. Membership is declared and affirmed, never inferred from who wrote what.

**Notes**: Proposed, not yet a rule. A membership has the lifecycle proposed, affirmed, revoked. Open: whether to show a membership whose home domain cannot be reached from the last cached copy, marked stale (recommended), or as unresolved.

##### One person in three domains

A person keeps a personal domain as the home of their identity, and works in a community building's domain and an organisation's domain. Each of those recognises the personal domain, and holds a membership naming the person's identity there, affirmed by its own steward. The agent the person uses acts for them in their personal domain, and that holds wherever they are a member.


##### A member whose home domain is offline

The community domain's server cannot reach the person's personal domain, because the person's laptop is off. Their membership is shown from the last cached copy of their identity, marked stale; nothing they wrote stops resolving, and nothing is refused.



#### Reference: bindings, which is signing in

**Signing in happens at a host, never in SRS or in the domain.** A host authenticates someone its own way and issues an id: srs-web issues `github:<login>` after a GitHub sign-in, `local:<uuid>` for a browser with no sign-in, and `agent:<uuid>` for each agent paired through the relay; Claude Code uses whatever id it is configured with. A **binding** connects one such id to an identity. A stamp resolves to the identity its id is bound to. A binding records who issued the id and on what evidence (an OAuth sign-in, a pairing, the same browser, a signed commit, or only the steward's word), and can be revoked. The domain never holds passwords, tokens or keys.

**Notes**: Proposed, not yet a rule. Today a binding is an entry in the identity's `aliases` list, which cannot record issuer, evidence or revocation; a binding that carries them is proposed. Issuers seen so far: srs-web (`github:`, `local:`, `agent:`), configured hosts (`claude-code`), chat channels through an agent host (a Telegram sender), file shares (an SMB account) and git (a commit author or signing key).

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


##### Sessions bound to a person: the principal of each write

An agent host that keeps a separate session for each person it talks to already knows, for every write, on whose behalf it is acting: the session's person. The identity layer adopts that. Such a host stamps the agent as the actor and the session's person as its `onBehalfOf` (RFC-063 Change F), so the stamp itself says the agent acted for that person, for any reader. The principal's id SHOULD be the person's identity id in the domain, never their chat handle or phone number, since the stamp travels with the record. A host whose sessions are shared between people cannot know the principal, and leaves `onBehalfOf` absent. The domain then needs one binding per agent, and reads whether the agent was entitled to act for that person from its `acts-for` relations (ID-4), never from the stamp. A host's own approval of a new sender (a pairing code the owner approves, as OpenClaw does) is evidence for the binding of that sender's channel id, and its approver is the affirming steward.

**Notes**: Proposed, not yet a rule. Per-principal ids (a separate agent id per agent–person pair) were proposed first and withdrawn when RFC-063 Ruling 1 put the principal on the stamp (owner, 2026-12-20, vignette a407193e). This follows OAuth Token Exchange (RFC 8693): the agent always names itself, never only the person.


##### An agent that works for several people over a chat channel

A community building runs an agent host that several people message through a chat app. The host keeps one session per sender. When one member asks it to write up a meeting, the write is stamped with the agent as the actor and that member as its `onBehalfOf`. Another member's request, in their own session, is stamped with the same agent acting for them. In a shared group chat the host cannot tell who asked, and stamps the agent alone.


##### Two people ask the agent to work on one record

Two members of the building each message its agent in their own session. The first asks it to write up a meeting: `createdBy` names the agent, acting for the first member. The second asks it to correct a decision in that record: `updatedBy` now names the agent, acting for the second member, while `createdBy` keeps the first. If a third change follows, the second member's part is replaced in `updatedBy` and remains only in the repository's history: the stamp records who created a record and who changed it last, not every change. Had either asked in the building's group chat, where one session is shared, the host could not tell who asked and would stamp the agent alone. In no case may the agent stamp a member as the actor: the record would then claim the member wrote it, and nothing would show that an agent did. This example is why RFC-063 adds `updatedBy`; before it, the second member's part was recorded nowhere in the repository.



#### Assertion: acting for someone

An agent that acts because a person told it to acts **under instruction**, and that person answers for the result. The domain records the standing relationship as an `acts-for` relation from the agent's identity to the person's. Connecting an agent is when this is asserted: pairing claude.ai in srs-web, or configuring Claude Code on a person's machine. Assertions about an identity are claims made by whoever holds them; the steward's own assertions (who made an unstamped write) are below.

**Notes**: Which instruction a single write was made under is not recorded per write; a later revision may add it, as a claim beside the stamp.

##### Attribution after the fact

`createdBy` is set only at creation and never changed (RFC-046), so a write that went unstamped, or was stamped with the wrong id, cannot be repaired in place. The identity layer can instead let the domain's steward **state** who made it: a relation held by the domain repository from the instance (in its own repository, a cross-repository end, RFC-062) to the identity record. It is a claim, like a resolved stamp (ID-2), never an edit to `createdBy`, and where it disagrees with a stamp both stay visible. muSrs did this by hand on 2026-11-24 with `authored-by` relations to a stand-in role; this would make it one standard construct.

**Notes**: Proposed, not yet in the package: it needs a relation type (for example `attributed-to`) and depends on RFC-062 (Draft). Owner, 2026-11-24: where we do not always catch these, we should be able to retrospectively fix them (srs-programme vignette b6aaba09).




### Systemic: the domain as a whole

The domain as a system: who keeps it and accepts new identities, the repository it is, the rules every implementation follows, and how identities travel beyond it.

#### Governance: the steward, roles and signing up

The **steward** is the role that keeps the domain. Whoever holds it **affirms** what the domain accepts: a proposed identity or membership, a binding, a role holding, attribution after the fact, and the recognition of another domain. Affirming is the steward's act; until it, a proposal is only a request. **Signing up** is a proposal that the steward affirms, through the same review as any change to a repository. A new domain's first steward affirms their own membership: the one self-affirmation allowed, recorded as such. A standing office (clerk, relay, steward, assistant) is a `role`, and an identity acting in one `holds-role` it: its authority then comes from the role, not from any one instruction.

**Notes**: Proposed, not yet a rule. The steward as a named role, affirmation as its act, and the bootstrap rule are proposed; roles and `holds-role` are in the package. Open: whether some affirmations need two stewards.

##### Agency and office are read from the domain, never from the stamp

**Number**: ID-4

An implementation MUST read whom an identity acts for, and which roles it holds, only from the domain's `acts-for` and `holds-role` relations, never from a stamp's `name` or `id` text.

**Rationale**: Stamps are configured by hosts. Office has to come from a record the steward controls (rfc-decision-16b20c56: testimony is promoted into office only by verification).


##### A collaborator joins muDemocracy

They sign in to srs-web with GitHub and ask to join the domain. srs-web proposes their identity to the domain repository; the steward accepts it, which is the sign-up, and records any roles they hold.


##### The muSrs relay working unattended

The relay acts on its own, not on anyone's instruction. The steward creates an identity for it, which `holds-role` the relay role; the relay's credential is its deployment secret, which the domain never stores. Configured to stamp that identity's id, its writes resolve. Unconfigured, they are unstamped, as 25 muSrs records were in November 2026.


##### Recognising another domain

A domain **recognises** another domain by a record naming that domain's repository, affirmed by its steward. Recognition is the federation an identity needs to be shared: with it, a membership here may name an identity homed there. Recognition is one-way: the domain that grants membership carries the trust, and the home domain need not recognise it back. Revoking recognition suspends every membership that depends on it, without deleting them.

**Notes**: Proposed, not yet a rule. One-way recognition is recommended; mutual recognition remains an option.


##### A new member pairs with the agent

Someone new messages the building's agent. The host replies with a pairing code and ignores their messages until a steward approves it. The approval is the affirmation: the domain records a proposed identity (homed locally, since they have no domain of their own), a binding of their chat id with the evidence "paired by code, approved by" the steward, and an affirmed membership.



#### Repository: the domain is a repository

A **domain** is the set of repositories and actors that belong together. A domain is itself an SRS repository with the `com.semanticops.identity` package installed: its `member-repository` records name the repositories that belong, its `identity` records name the actors, and its `role` records name the standing offices. Because it is an ordinary repository, it is read, edited, versioned and reviewed with the same tools as any other, and a registry lists it as one more repository. A registry still says *where* each repository is, per machine; the domain says *which ones belong*, for everyone in it.

**Notes**: Whoever controls the domain repository is its steward: the same office that controls any repository. Machines agree on a domain by using the same repository. Another domain can rely on this one only if it can reach it: through a registry entry, local or remote (RFC-049; remote reach and caching are srs-rust#1780). A domain that names people is usually private, and other domains see only identity ids and memberships.


#### Conformance: the rules, and verification

What every implementation of the identity layer must do is the invariants ID-1 to ID-4. Verifying that a stamp is genuine is not one of them: it is left to signing profiles, each of which can turn a claim into a verified fact for the stamps it covers.

##### Signed changes

Signed changes are left to **signing profiles**. A profile says what is signed, with which keys, and how a key is bound to an identity. Several profiles may exist side by side: for example, signed git commits over the repository files, or signatures over the canonical form of each instance. Whatever the profile, it signs only the anchors SRS provides (the canonical form, stable ids and preserved stamps), so SRS itself never changes for a new profile. No profile is defined yet.

**Notes**: The first profile is expected to build on signed git commits, which the ecosystem already uses. Under it a stamp can be verified only when its commit holds writes from that one actor and the commit's key is bound to that actor's identity (see the save pass below); a host that batches several actors' writes into one commit leaves all their stamps unverified. Two ways out: hosts commit once per actor, or a second profile signs each instance's canonical form (RFC-003 [C5]), which survives batching and every kind of merge. Learned from OpenSSH: a domain can generate an `allowed_signers` file from its key bindings, each key valid from when it was bound until it was revoked; that needs a trusted time of signing, which a commit's own date is not, since whoever commits sets it. Learned from AT Protocol: keys that sign changes should be separate from keys that control the identity, so losing a signing key never loses the identity.


##### Someone claims to be the owner

Someone configures `github:the-greenman` in a command-line host. Resolution says the write claims to be the owner and cannot tell otherwise (ID-2). A signing profile can: their commit is not signed by a key bound to the owner's identity.


##### A signed change through the save pass

Two agent sessions on the owner's machine write through the shared local SRS server: one acting for the owner, one working in its own role. A couple of minutes later the save pass commits everything, signed with the owner's key, and opens a pull request that merges itself as a merge commit. The owner's signature survives the merge and verifies, while the merge commit itself is signed by the code host, which is no one in the domain. What the signature proves is that the owner's key committed this snapshot of files. It does not say which session wrote which record, nor that any stamp in it is true: a stamp naming the owner and a stamp naming the other agent sit in the same signed commit. Had the pull request been squashed or rebased, the host would have replaced the owner's signature with its own, and even that proof would be gone.



#### Portability: changing provider, moving domain

An identity must not be trapped by where it signed in or where it belongs. Because the domain issues the identity's own id, a person who leaves GitHub keeps their identity and binds their new provider's id to it; stamps made under the old id keep resolving. The id never names its home domain, so **moving home keeps it**: the new home holds the identity record, and each domain that recognises the new home accepts the move on evidence the person controls (a sign-in with a provider bound to the identity, or a signature with a key bound to it). The old home's cooperation is welcome but never required. A person who belongs to two domains, or holds identities in both, can be linked across them.

**Notes**: Proposed, not yet a rule. Learned from AT Protocol and ActivityPub: an identity whose id contains its server (a Matrix id, an ActivityPub URL) cannot move without leaving its old stamps behind, while one whose id only points at its current home (an AT Protocol DID) can. Open: whether an identity carries a key only the person holds, as AT Protocol's rotation keys do, so that a move or a new binding needs the person and not only the home's steward; whether a cooperating old home records a pointer to the new one (ActivityPub's `movedTo`); and how two domains state that their identities are the same actor (a cross-repository relation, RFC-062, is the likely form).

##### A personal domain is lost

A person's personal domain is the home of their identity and lived only on their laptop, which is lost. The domains that recognise it still hold their last cached copy of the identity, so everything the person wrote keeps resolving, marked stale (see Containment). If the person can restore the repository from any clone, nothing has changed: the identity, its id and its bindings come back with it. If no copy survives, they start a new personal domain, which issues a new identity, and the steward of each domain where they were a member makes it the successor of the old one (see Succession), on evidence the person can still show: a sign-in with a provider bound to the old identity, or a commit signed with a key bound to it. Each domain decides for itself; none can decide for another.


##### A home steward acts against a member

A person's identity is homed in a community domain, and its steward falls out with them. The steward can revoke the identity, or bind someone else's sign-in to it, and every domain that reads the home sees the change. The repository's history shows who changed what and when, but nothing in the model stops it. The person's way out is to move home: they make a new home, and each other domain's steward accepts the move on evidence the person controls, as when a domain is lost. Their past stamps keep resolving to the same identity, because its id does not name the home they left. The case shows two weaknesses: a binding affirmed on the steward's word alone lets a steward put words in a member's mouth, so a binding SHOULD rest on evidence from its issuer wherever the issuer gives one; and the person holds nothing the steward cannot override.




