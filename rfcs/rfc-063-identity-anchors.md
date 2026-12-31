> **GitHub issue**: [the-greenman/srs#1107](https://github.com/the-greenman/srs/issues/1107)

# RFC-063: Identity anchors — what SRS core guarantees an identity layer

**Status**: Accepted (Revision 14)
**Affects**: RFC-046's `Actor` (one optional property, `onBehalfOf`, Ruling 1) and Record and Note (one optional property, `updatedBy`, Ruling 2); **amends** RFC-046 Change A and [R1] (the closed Actor shape), [R7] (one comparison the standard now makes) and [R8] (its exception list), its *What this does not guarantee* line on the last change, and **takes up** RFC-046 Alt B, whose reasons are answered; adds refusals beside RFC-046 [R10]–[R13] for the new properties; states the meaning of `Actor.id` (opaque to SRS) and what a host SHOULD issue as one; RFC-046 [R8] read as covering any identity layer; the compass source-of-truth map (one OPERATION row); `docs/schema/2.0/record.json`, `note.json`, `relation.json`; `dataModelRevision` (one step, numbered when it lands). Builds on **RFC-046 (Accepted)** (`createdBy`, testimony only), **RFC-049 (Implemented)** (repository ids, the registry), **RFC-003 (Accepted)** ([C5] canonical JSON) and `rfc-decision-16b20c56`. Companions: **RFC-062 (Implemented)**, cross-repository relations, and the **SRS Identity Layer** specification (`identity/`, srs#1108), which builds on these anchors.
**Author**: Owner direction, 2026-12-20 (srs-programme vignettes 53534220, a50390cf and 662ed69e; problems SP-210 and SP-211); Revision 8 on the owner's direction to build on the identity standards research and the identity layer's worked examples (vignette 670c1e16); drafted by Claude Code
**Date**: 2026-12-20

---

## Revision history

| Rev | Date | Summary |
|---|---|---|
| 1 | 2026-12-20 | Initial draft |
| 2 | 2026-12-20 | Review round 1 folded: Spec Integrity (1 blocking, 9 should-fix, 3 nits) and Completeness (3 blocking, 9 should-fix, 4 nits). None declined. **A resolved stamp is shown as claimed, never as verified** ([R10]). The domain document uses the registry's form, **one kinded `entries` array** (`repository`, `identity`) with RFC-049's ordering, tie-break and conflict rules. Resolution goes **by `id` alone**, as RFC-046 [R7] requires; a kind mismatch is reported beside the result. **An alias collision makes only that alias unusable**; an identity-id collision fails both entries. `domain-ambiguous` is a selection rule, not a load failure. Loading is specified end to end: supply, relative paths, remote fetch, every load code ([R7]). **How agreement between machines is reached is stated**: by convention, one shared source, with copy staleness acknowledged in the consequence map; the steward is named as whoever controls that source. The circularity claim against option T is qualified. Change E's signing constraints are made compatible with every option in Ruling 4, including signed git commits. RFC-049 [R4] and [R14] amendments written out. The host input for [R9] is named, and its cost stated. Alternatives added: OIDC subject ids, git `allowed_signers`, email. Ruling 3(b) costed. *Open Questions* lists what is still open. Reporting volume stated (summarised per actor id). |
| 3 | 2026-12-20 | Review round 2 folded (one combined review: 1 blocking, 6 should-fix, 5 nits; none declined). Blocking: aliases group stamps as one actor, which RFC-046 [R7] ("compare by `id` alone") forbids, so **RFC-046 [R7] is amended explicitly** and [R9] extended to the `actor` field. **Domain outcomes are never validation diagnostics**: they are reported in a domain report, never by `repo validate`, so RFC-046 [R8] holds unamended. Also: an alias colliding with any identity entry, loaded or not, is unusable ([R3]); `domainRevision` optional on read, non-integer is `domain-malformed`; the document is the registry's entry form *without a locator*, and the consequence map's R column corrected; RFC-049 amendments conditional on `ext:domain`; dangling rule references fixed; [R5] places entries with an absent field first; `actor` named consistently; Change B's naming prose aligned with [R10]; `domain-ambiguous` is decided before any locator is used. |
| 4 | 2026-12-20 | Review round 3 folded (one combined review: 1 blocking, 5 should-fix, 3 nits; none declined). Blocking: the domain outcomes are outcomes this standard defines and they read `createdBy`, so **RFC-046 [R8] is now amended explicitly** (the domain report joins its exceptions) and [R7]'s second sentence rewritten to match; Revision 3's claim that [R8] held unamended is withdrawn. Also: one table of every code with where it is raised, where reported and its severity (`id-mismatch` included); the domain report's input and required content defined ([R8]); [R9] relaxed to MAY with the trade-off stated (a configured identity id is as forgeable as any configured id, and stamping it drops which host made the stamp); Change B's alias prose matches [R3]; RFC-049 [R14]'s lead-in quoted in full; an unknown `actor` value is a kind mismatch, not a malformed entry; `domainRevision` non-negative; follow-ups moved to *Integration on acceptance (Door 2)* as in RFC-049 and RFC-062. |
| 5 | 2026-12-20 | Review round 4 folded (one combined review: 1 blocking, 3 should-fix, 4 nits; none declined). Blocking: [R8] and *Relationship to other RFCs* still said domain outcomes are never conformance outcomes, contradicting the RFC-046 [R8] amendment; they now say outcomes make nothing non-conforming. Also: [R9] stamps an identity's `actor` only when RFC-046 allows that value; every domain-load code is reported in the domain report, not in registry loading output, so RFC-049 [R15]'s closed list of load codes is untouched; the RFC-062 item in the report is a MAY where RFC-062 is supported; the RFC-046 [R8] and RFC-049 [R14] amendment texts quoted whole; `id-mismatch` not marked new; listing a host's issuer ids as aliases is the steward's act, not a host obligation. |
| 6 | 2026-12-20 | Review round 5 folded (one combined review: 0 blocking, 4 should-fix, 4 nits; none declined). The RFC-046 [R8] amendment replaces its whole exception clause; [R8]'s `actor-unknown` sentence no longer reads as "if the kinds match"; the report's MUSTs apply when a domain is in use; faults in a registry's own `domain` entries stay in registry loading output under RFC-049's codes; `not-in-domain` is defined once, over the boundary's `repository` entries, without opening them; the RFC-062 item sits outside the report's minimum; the level test and Alt E no longer credit [R9] with an obligation or advice. |
| 7 | 2026-12-20 | **Rewritten as Identity anchors** on the owner's direction of 2026-12-20 (srs-programme vignettes a50390cf and 662ed69e): the identity layer is its own specification, kept in the srs repo (`identity/`, srs#1108) and built with the spec's own tools, and a domain is an SRS repository with the `com.semanticops.identity` package. Everything the domain document carried (entries, aliases, the report, `ext:domain`, the registry `domain` kind, the RFC-046 and RFC-049 amendments, Rulings 1–4) left this RFC; the Revision 6 draft is kept in the issue history. What remains is what SRS core guarantees an identity layer. |
| 8 | 2026-12-20 | **Built on the identity standards research and the identity layer's worked examples**, on the owner's direction (vignette 670c1e16: "we can throw away and rebuild anything"). Two anchors added, each an owner ruling with a recommendation: **the principal of a write** (`Actor.onBehalfOf`, Ruling 1, the delegation shape of OAuth Token Exchange, RFC 8693), and **who last changed an instance** (`updatedBy`, Ruling 2, taking up RFC-046 Alt B, whose trigger "no consumer has asked for it" is now met). Change A gains what a host SHOULD issue as an id (never reassigned; 379 current stamps use a reassignable login) and states that DIDs and issuer-qualified subjects are already valid ids. Change D gains what the examples showed about signing: a signed commit covers a snapshot, not a stamp; a per-instance signature is held outside the instance; `createdAt` is testimony, not a trusted time. Decision mode stays complicated, with two supersession questions on RFC-046 routed to the owner. Open Questions now carries the two rulings. Review rounds 6 (4 blocking, 15 should-fix, 8 nits) and 7 (0 blocking, 7 should-fix, 6 nits), none declined, folded before posting: `updatedBy` is keyed on RFC-046's operation classes with its own table, and an echoed value is ignored; refusals for updates and old corpora written out ([R10], [R11]); the self-delegation test is the one exception to RFC-046 [R7] and is amended there; amendments quoted whole, with the revision number (Change H); one Actor definition serves both levels; Relation's lack of `updatedBy` stated as a decision; privacy, the owner's id split and the pins costed; every rule tagged by the ruling it depends on; absence of `updatedBy` defined; the amended texts quoted (*Texts amended*); the Actor placement of `onBehalfOf` stated as a deliberate pole placement (Alt I); Discovery excluded. |
| 9 | 2026-12-20 | **Both rulings made by the owner: option (b) of each** ("I think we need both to b options. We got pretty good evidence that these were the right ways", srs-programme vignette a407193e). `Actor.onBehalfOf` and `updatedBy` are adopted; the rules, schema rows and texts are no longer conditional; per-principal ids (Alt C) and leaving edits to history (Alt D) are recorded as not adopted. Open Questions: none. |
| 10 | 2026-12-20 | **Cross-checked by an executable model and by probing the reference CLI** (`rfcs/prototypes/rfc-062-063/model.mjs`; build 729). Two defects fixed. (1) Build 729 stores an unknown top-level key sent in a request, so a corpus below the revision can already hold a planted `updatedBy`: the migration now refuses such a corpus instead of re-stamping it (Change H, [R10]), as RFC-062 Change G does for its properties. (2) Tag changes do not set `updatedAt` today and Note updates never write it, so `updatedBy` and `updatedAt` could describe different changes: [R6] now requires both in one write. One observation left for the owner under *Open Questions*: what an actor session may do in a corpus not yet migrated. |
| 11 | 2026-12-20 | **Third pass of the model (18 scenarios), which now includes an update log with a hash chain as a candidate signing profile.** One correction: Change D said a per-instance signature names the instance by its Address; a re-identifying copy changes every Address, so such a signature would stop matching in every slice. A signature names the instance by its instance id and covers its state. Change D also records what the log profile showed: it gives a signature per change and per writer, and order but not time. |
| 12 | 2026-12-20 | Owner ruling on Open Question 3 (srs-programme vignette ea69f86e): **(a), keep the refusal.** An update by a session with an actor in a corpus below this RFC's revision stays refused ([R11], unchanged), and every corpus is migrated when the release lands. No rule changes. No open questions remain. |
| 13 | 2026-12-21 | **Accepted by the owner** (2026-12-21), with RFC-062. The revision is fixed at **15** (Change H), as RFC-062's ruling on its own step (14) gives; [R4] no longer conditional on RFC-062. Folded into the spec: the rules as records in *Part: Foundations*, Rulings 1 to 3 and the anchors-only boundary as decision records, the texts amended, the compass row (Change E) and the three schemas. |
| 14 | 2026-12-30 | **The revision is no longer fixed at 15** (Door 3 revision). The owner ruled on 2026-12-30 that RFC-062 takes revision 13 and the container redesign (RFC-058 to RFC-061) a later number, on the rule that a data revision takes its number when its work is ready (srs-programme vignette f0cad122; `rfc-decision-0b1a9660`). The ruling does not name this RFC; by the same rule its step takes the next free number when it lands. Only the number and the waiting change (Change H, *Schema changes*, *What breaks*, and the text folded from them); no rule changes meaning. |

---

## Charter alignment

**Cell(s):** cell:attribution, cell:identity, cell:conformance
**Decision mode:** complicated

The complex part (what a domain is, where identity is held, how agency and roles are mapped, how changes are signed) was ruled by the owner on 2026-12-20: it is a separate specification that evolves on its own, with SRS providing the anchors, and a domain is an SRS repository. This RFC states what SRS guarantees that layer. Revision 8 adds two anchors the identity layer cannot build for itself, because each is testimony that only the writing host has at the moment of the write. Each is a supersession question on RFC-046 and is routed to the owner as a ruling.

**Governing cell preference:** Attribution, *stated over assumed*: aligned, and strengthened. Today an agent's write states the agent and leaves the person it acted for to be assumed from a domain the reader may not have; `onBehalfOf` states it. An edit today states nothing; `updatedBy` states its last writer. Identity, *identifier over label*: aligned; an actor is known by `Actor.id`, SRS keeps it and never interprets it, and Change A asks hosts for ids that stay one actor's. Conformance, *one way over many*: aligned; Ruling 1 replaces the identity layer's per-principal ids rather than standing beside them.
**Axis preference:** Axis 4–10 (Office over Testimony), default pole: both new properties are testimony, stamped by the host, never authority; office (whom an agent may act for, which roles it holds) stays in a domain's records. Axis 5–11 (Reliability over Renewal), default pole kept by routing: Rulings 1 and 2 amend an accepted RFC, so they are put to the owner as supersession questions, each with RFC-046's own rationale quoted, instead of being made in the draft. Axis 2–8 (Evolution over Continuity), default pole: the identity layer can still change without an SRS revision; these two anchors are the exception, because only the host can testify to them.

**Decisions consulted:** `rfc-decision-cce3c00e` (grid), `rfc-decision-093f995d` (axis test), `rfc-decision-ff8d06ee` (same form), `rfc-decision-2ac33212` (reversal), `rfc-decision-c20fcff8` (level test), `rfc-decision-9ee14517` (layer rules), `rfc-decision-0118e938` (one layer per construct), `rfc-decision-7caca3a1` (decision modes), `rfc-decision-16b20c56` (attribution), `rfc-decision-d5524758` (`createdBy`), `rfc-decision-2a1e1590` (revisions and changelog removed; state is mutable), `rfc-decision-4f1e12e5` and `rfc-decision-5f18603e` (federation removed; return committed), `rfc-decision-a42ec697` (RFC-049 D6: access control out of scope)
**Contradictions found:** Two, both put to the owner as rulings and ruled on 2026-12-20, option (b) of each (vignette a407193e). (1) RFC-046 [R1]: an Actor "MUST NOT have any other property" than `kind`, `id` and `name`; Ruling 1 would add `onBehalfOf`. (2) RFC-046 Alt B deferred `updatedBy` because "No consumer has asked for it"; the identity layer's example *Two people ask the agent to work on one record* is that consumer, so Ruling 2 asks whether the deferral ends. `rfc-decision-2a1e1590` is not contradicted: `updatedBy` is a last-writer slot beside the existing `updatedAt`, not a revision history.

**One-way-per-goal:** The goal "say who a stamped id stands for, across repositories" has one mechanism, the identity layer's domain repository; SRS adds no second one. The goal "say whom an agent's write was for" has, today, the identity layer's proposed per-principal ids; Ruling 1 option (b) replaces them, and the identity layer withdraws them, so one mechanism remains either way. The goal "say who changed an instance" has, today, only the repository's history (git), which SRS does not define; `updatedBy` is the only SRS-level statement of it.

**Layer test:**
- Which layer owns this? The anchors are SRS core (MEANING plane: the instance and its stamp). `onBehalfOf` and `updatedBy` are stamp properties, so they belong with `createdBy` in the same layer. Identity, agency, roles and signing are an OPERATION-plane layer above it, in its own specification.
- Consume or clone downward? Consume: both new properties reuse RFC-046's Actor shape and stamping rules; the identity layer reads them as it reads `createdBy`.
- Does the layer below stand alone without this? Yes. A repository with no identity layer is complete and valid, every new property is optional, and a reader with no identity layer can still read who acted, for whom, and who last changed an instance.

**Axis test** (`rfc-decision-093f995d`): `onBehalfOf` belongs to the act (this write was made for that person), yet it is stored inside the Actor, the pole that says who acted. That placement is deliberate: the host supplies one session actor, and stamping it into `createdBy` and `updatedBy` carries the principal with it, with one rule and one definition (instance-level siblings are Alt I). Its consequence: comparing Actors by `id` alone (RFC-046 [R7]) treats an agent acting for one person and the same agent acting for another as one actor, and an application that groups by principal reads `onBehalfOf` explicitly. `updatedBy` belongs to the last change, and sits on the instance beside `updatedAt`, which already records that change's time there.
**Level test** (`rfc-decision-c20fcff8`): both properties are declared in the schema, and their stamping and preservation are checkable by a fixture driven through each implementation's documented session input, in RFC-046 Change C's fixture shape. They belong in the standard.
**Same form and reversal** (`rfc-decision-ff8d06ee`, `rfc-decision-2ac33212`): `onBehalfOf` is the one Actor definition used at a second level, not a second shape. Relation gets no `updatedBy` while Record and Note do; that difference is a stated decision with its test and consequence (Change G).

---

## Abstract

SRS stamps who made each instance (`createdBy`, RFC-046) but never says who that is. This RFC fixes what SRS core guarantees any identity layer built on it: the stamp's `id` is opaque to SRS, and a host SHOULD issue ids that stay one actor's; SRS validity never depends on an identity layer; a domain repository is an ordinary repository; and what a signing scheme signs is already fixed by SRS. Revision 8 adds the two things only a host can testify to, both ruled by the owner: whom an agent's write was for (`onBehalfOf`), and who last changed an instance (`updatedBy`). The identity layer itself (domains, identities, bindings, acting for someone, holding a role, signing profiles) is a separate specification, `identity/` in this repository (srs#1108).

---

## Motivation

### Problem 1 — identity changes at a different pace from records

Revision 6 of this RFC put a domain document, aliases, a report and a registry kind into SRS core, and had to amend three RFC-046 rules to do it. Signing could not be specified there, and the owner then asked how agents relate to people (instruction or role), which the draft could not express. Those concerns may each have several implementations (signed git commits or per-instance signatures; muSrs's role records or another organisation's directory). Inside SRS, each would need an SRS revision.

### Problem 2 — the boundary between SRS and identity was implicit

RFC-046 calls `createdBy` testimony and keeps it out of validity, but never says that the meaning of `Actor.id` belongs to something else. Without that line, every identity feature looks like an SRS change.

### Problem 3 — two facts only the host knows are lost at the write

The identity layer's worked examples (srs#1108) and a survey of existing identity standards found two facts that no identity layer can recover afterwards, because only the writing host has them, and only at the moment of the write:

- **Whom an agent acted for.** An agent host that keeps one session per person (OpenClaw does, per chat sender) knows, for every write, which person asked. RFC-046 lets it stamp only the agent. The identity layer worked around this with *per-principal ids*: a separate id for each agent–person pair, each bound in the domain. Then a reader without the domain sees only an opaque string, and the domain must hold one binding per pair. Every delegation standard surveyed names both parties in the token itself: OAuth Token Exchange (RFC 8693) puts the person in `sub` and the agent in `act`, and calls a token that names only the person *impersonation*; W3C PROV has `actedOnBehalfOf`; the OAuth working group's actor profile draft (draft-ietf-oauth-actor-profile-00) requires each actor to be named.
- **Who changed an instance.** `createdBy` is set once. When a second person asks the agent to correct a record the first person had it write, nothing in the repository records the second person or the agent's edit; only git history can, and only if the host commits each request separately. Our own save pass (`clerk save`) commits every session's writes together, so it cannot.

### Problem 4 — ids that can pass to someone else

RFC-046 asks that "the same actor SHOULD get the same `id` every time", but not the converse. srs-web stamps `github:<login>`, and a GitHub login can be released and taken by someone else, who would then resolve to the earlier person's work. OpenID Connect makes the same point (Core §5.7: only the issuer and subject together are stable; usernames and emails MUST NOT be used as identifiers, because issuers may reassign them). 379 stamps in the served corpora use the form: 310 in srs-programme and 69 in muDemocracy, all `github:the-greenman` (counted 2026-12-20; muDemocracy's relay holds a copy of the same 69).

---

## Proposed Changes

### Change A — `Actor.id` is opaque to SRS, and stays one actor's

SRS keeps `Actor.id` exactly as stamped and compares it by exact string equality where an application compares at all (RFC-046 [R7]). SRS never resolves it, never checks it against a list, and never reads meaning into its form (`claude-code`, `agent:<uuid>` and a UUID are all just strings to SRS). What an id stands for is said by an identity layer.

What a host issues as an id is the host's choice, with one added expectation ([R5]): an id, once issued for an actor, is never issued for another. Where a host's own account names can be reassigned, it uses the account's permanent identifier instead (for GitHub, the numeric user id, written for example `github:<numeric-id>`).

Forms other standards use are already valid ids and need nothing from SRS: a DID (`did:plc:…`, `did:webvh:…`), or an issuer and subject written together as one string. An identity layer may use them.

*Consequence:* an identity layer can add bindings, roles or keys without any SRS change. SRS can never warn that an id is unknown; that warning belongs to the identity layer. srs-web's `github:<login>` stamps fall short of [R5]. Moving to the numeric id splits the owner into two ids for good: RFC-046 [R3] forbids any SRS operation from rewriting the 379 existing stamps, so a reader grouping by `id` alone (RFC-046 [R7]) sees two actors unless an identity layer binds both. [R5] is advice to hosts, which are not a conformance target of this standard: it has no conformance outcome and is checked by inspection.

### Change B — no SRS outcome depends on an identity layer

RFC-046 [R8] already says no validation or conformance outcome *defined by this standard* may depend on `createdBy`. An identity layer is a separate specification, so its outcomes (an id it cannot resolve, a kind mismatch, an id that two identities claim) are never SRS diagnostics, never in `repo validate`, and never a reason an SRS implementation refuses a read or a write. The same holds for `onBehalfOf` and `updatedBy` (Changes F and G): no SRS outcome depends on them other than the rules that govern them ([R9]). As RFC-046 Change D keeps `createdBy` out of them, neither is part of the Discovery text projection, any Discovery query axis, or any rendered projection.

### Change C — a domain repository is an ordinary repository

The identity layer makes a domain an SRS repository with its own package installed. SRS gives such a repository no special status: it is validated, copied, sliced, served and listed in a registry exactly as any other. Its records may be the target of cross-repository relations (RFC-062), like any record.

### Change D — what a signing scheme signs is already fixed

Signing schemes are left to the identity layer, as profiles. SRS adds nothing for them and already provides what they need: a canonical byte form of each instance (RFC-003 [C5]), instance ids that never change on copy (RFC-049 [R11]), and `createdBy` preserved by every operation after creation (RFC-046). A later SRS change that would alter one of these is a change to what signatures mean, and SHOULD say so ([R4]).

The examples and the model showed five things a profile must allow for, none of which needs an SRS change:

- **A signed commit covers a snapshot, not a stamp.** One commit can hold writes from several actors, so a commit signature verifies a stamp only when the commit holds that one actor's writes and its key is bound to that actor.
- **A per-instance signature is held outside the instance.** SRS defines no property for a signature, so signing never changes an instance's canonical bytes; a signature names the instance by its instance id and covers the bytes it had when signed. It does not name the Address: the repository part of an Address changes in a re-identifying copy, and a signature that named it would stop matching in every slice. An instance is mutable state (`rfc-decision-2a1e1590`), so a signature covers one state of it, not every later one.
- **A re-identifying copy changes what a signature covers in one case.** RFC-062 [R8] rewrites a relation's stored self-id to absent in a copy that gives the repository a new `repositoryId`, which changes that relation's canonical bytes. [R4] names it.
- **A log of changes is a profile, not an anchor.** A profile may keep one signed entry per change (the instance id, the hash of its state after the change, the previous entry, the actor), which gives a signature for each writer of each change whatever the host's commit pattern. A model of it (`rfcs/prototypes/rfc-062-063/model.mjs`) showed it needs nothing from SRS beyond the canonical form, and that its chain proves order, not time.
- **Times in an instance are testimony.** `createdAt` and `updatedAt` are set by the host, like `createdBy`, so a profile that needs to know when something was signed (for example, whether before a key was revoked) needs a time it can trust from elsewhere.

### Change E — the compass names the identity layer

The source-of-truth map gains an OPERATION row: "Who and what belongs to a federation, whom an agent may act for (office), which roles are held | a domain repository with `com.semanticops.identity` (the SRS Identity Layer, `identity/`), kept by its steward | identity-layer implementations; signing profiles". The testimony of whom one write was for is on the stamp (Change F), not in this row.

### Change F — the principal of a write: `Actor.onBehalfOf` (Ruling 1)

An Actor gains one optional property, **`onBehalfOf`**: the actor this one acted for. It is itself an Actor, by the same single definition, and MUST NOT carry an `onBehalfOf` of its own. An Actor of either kind may carry it: an AI agent acting for a person, or a person acting as someone's assistant.

- **Where it comes from.** It is part of the session actor. The host that knows the principal (a per-person chat session, the person who started the agent) supplies it with the actor, through the implementation's documented session input and outside the request (RFC-046 [R4]). No request parameter ever carries it. A host that serves several principals over one connection (a relay, an MCP server with many callers) SHOULD give each principal its own session; a per-request principal would let any caller name anyone.
- **Where it appears.** Wherever the session's Actor is stamped: in `createdBy` and in `updatedBy`. Every rule that preserves a stamp preserves it with the stamp.
- **Self-delegation is invalid.** An Actor whose `onBehalfOf.id` equals its own `id` says nothing and is invalid ([R7]). JSON Schema cannot express the comparison, so a validator reports a stored one with the error `actor-self-delegation`; a session actor with one is refused as RFC-046 [R12] refuses any invalid session actor (`actor-invalid`).
- **Absent means not stated.** A host that does not know the principal (a shared group chat, a scheduled job) leaves it absent; absent never means "acted for no one".
- **One level only.** A chain (an agent acting for an agent acting for a person) would need each host to pass on what it was told; no host does today. Because the Actor shape stays closed, depth can only return by a further amendment and another revision step.
- **Testimony, not entitlement.** It says whom the host claims the agent acted for, never that the agent was entitled to. Entitlement is office, read from the domain's `acts-for` relations (the identity layer's ID-4).
- **Privacy.** A principal is often a third party (a chat sender), and its id travels unchanged with the instance through every copy and archive (RFC-046 [R6]); no SRS operation can remove it. A host SHOULD therefore stamp, as the principal's `id`, a pseudonymous id (such as the identity layer's domain-issued identity id), never a chat handle, phone number or email address, and SHOULD stamp no `name` for a principal in a repository that is public.

*Consequence:* any reader, with or without an identity layer, can see that an agent wrote something and for whom. The identity layer withdraws per-principal ids: one binding per agent, not one per agent–person pair. The costs are an amendment to an accepted RFC, a revision step, and third parties' ids written into content that may be public.

### Change G — who last changed an instance: `updatedBy` (Ruling 2)

Record and Note gain one optional property, **`updatedBy`**, an Actor, beside `updatedAt`. The two describe one change: every operation that sets or removes `updatedBy` sets `updatedAt` in the same write. It names the writer of the instance's most recent change. Absent means not stated: the instance was never updated, was last updated before this revision, or was last updated by a session with no actor. No actor is inferred, from `createdBy` or anywhere else, and absence never makes an instance invalid.

**Which writes count.** RFC-046 Change C's operations table is the classification, row by row:

| RFC-046 row | Effect on `updatedBy` |
|---|---|
| Create a record, note or relation; any operation's new relation | Leave it **absent** on the new instance. |
| Create a successor; graduate a note | Absent on everything the operation creates. The predecessor and the note are untouched (RFC-046's table), so they keep theirs; if an implementation does change the predecessor (for example, its lifecycle state), that change is an update, below. |
| Update a record or note (whole-object or partial), including field values, tags, `meta`, `fieldMeta`, lifecycle transitions and type-version migration | **Stamp** the session actor, or **remove** it if the session has no actor. |
| Repository and data-model migrations and repairs; copy, pack, unpack, `.srsj` load and export, bringing instances in from another copy | **Preserve**, even where the operation rewrites `updatedAt`. |
| Delete; container, composition, package, definition and protocol-run operations | **N/a.** |

A future operation is classified by the same test as RFC-046's: if it changes an existing Record or Note's content, it stamps; if it moves one, it preserves.

**Requests never carry it.** A creation request that contains `updatedBy` is rejected with `actor-supplied`, as for `createdBy`. An update request may contain any `updatedBy` (clients send the stored object back), and the implementation ignores it: the stamp replaces it. Rejecting a mismatch would buy nothing, since the value is overwritten anyway, and would refuse a client that read the record before someone else changed it.

**Relations are not stamped.** A Relation's claim (its type and endpoints) cannot change; a different claim is a new relation, which `createdBy` stamps. What can change on a Relation (`notes`, `meta`, `sourceRefs`) annotates the claim, and Relation has no `updatedAt` to pair with. So Relation gets no `updatedBy`: a deliberate difference from Record and Note, whose consequence is that edits to a relation's annotations stay unattributed. Revisit if a consumer needs to know who annotated a relation.

**RFC-046 Alt B's three reasons, answered.** "No consumer has asked for it": the identity layer's example *Two people ask the agent to work on one record* is that consumer. "It needs a rule about which writes count": the table above. "A single last-modifier slot loses all earlier modifiers anyway": accepted. The slot answers the common question, who changed this last; earlier changes stay in the repository's history, and a full history is `rfc-decision-2a1e1590`'s own return, "a consumer needs transition history or field-level audit", to be redesigned when one does. RFC-046's rationale that the stamp is "the one thing about an instance that never churns" now holds for `createdBy` alone.

*Consequence:* the latest change to every Record and Note is attributed in the repository itself, whatever the host's commit pattern, and an archive or `.srsj` keeps it. A session with no actor (an unconfigured CLI, a script) clears the last writer on every edit it makes, which is truthful but visible. The cost is the revision step Change F shares.

### Change H — the revision step

Both properties are new to closed schemas. A binary that predates them does not understand them: the reference implementation reports an unknown top-level key as a schema error yet stores it and carries it through later writes, and refuses a session actor that carries `onBehalfOf`. This RFC moves `dataModelRevision` up one step, to **the next free number when it lands**: a data revision takes its number when its work is ready (`rfc-decision-0b1a9660`). Revision 13 is RFC-062's, and this step waits for no other RFC. A corpus reaches it only through every lower step. The migration changes no instance data and only re-stamps the revision; no served corpus carries either property today (checked 2026-12-20). One can appear, though: build 729 stores an `updatedBy` that a create or update request supplies (observed 2026-12-20), which no session stamped. So the migration step MUST refuse a corpus below this revision that already carries `updatedBy` on a Record or Note, or `onBehalfOf` in any Actor, with the schema diagnostic it has today, and never re-stamp it into a genuine-looking stamp ([R10]); the operator removes the property by hand first.

---

## Conformance Rules

> **[R1]** An SRS implementation MUST NOT interpret `Actor.id` beyond RFC-046's shape, RFC-046 [R7]'s exact-string comparison and this RFC's [R7] self-delegation test: no SRS rule resolves it, checks it against a list, or reads meaning from its form.
>
> **[R2]** No SRS validation or conformance outcome, and no refusal of an SRS read or write, MAY depend on an identity layer or on any outcome it defines. *(A design constraint, checked by inspection, as RFC-046 [R8].)*
>
> **[R3]** A repository used as a domain by an identity layer is an ordinary SRS repository: an SRS implementation MUST treat it by the same rules as any other.
>
> **[R4]** A change to SRS that would alter the canonical form of an unchanged instance, an instance id on copy, or a `createdBy` or `updatedBy` that the operations of RFC-046 [R6] preserve, SHOULD state that it changes what an identity layer's signatures cover. A copy that gives a repository a new `repositoryId` already changes, under RFC-062 [R8], the canonical bytes of relations that stored the old id.
>
> **[R5]** A host SHOULD NOT issue, as an Actor `id`, an id it has issued for a different actor. Where the host derives ids from account names that its own provider can reassign, it SHOULD derive them from the account's permanent identifier instead. *(Advice to hosts; no conformance outcome; checked by inspection.)*
>
> **[R6]** An operation in the *Update* row of Change G's table MUST set the changed Record's or Note's `updatedBy` to the session actor, or remove it if the session has no actor, and MUST set its `updatedAt` in the same write. An operation that creates a Record or Note MUST leave its `updatedBy` absent, and a creation request that contains `updatedBy` MUST be rejected with `actor-supplied`, nothing written. An implementation MUST ignore any `updatedBy` in an update request. The operations of RFC-046 [R6] and the migrations and repairs of Change G's table MUST preserve `updatedBy` exactly, including its absence, even where they rewrite `updatedAt`. Absence of `updatedBy` MUST NOT make an instance invalid, and an implementation MUST NOT infer one, including from `createdBy`. A request to one of the operations of RFC-046 [R6] MUST NOT supply or override a carried instance's `updatedBy`; one that does MUST be rejected as RFC-046 [R4] requires. Relation MUST NOT carry `updatedBy`: one in a Relation update request MUST be ignored and never written.
>
> **[R7]** RFC-046 [R1] is amended to read: "An `Actor` MUST have a `kind` of `human` or `ai` and a non-empty string `id`, MAY have a string `name`, MAY have an `onBehalfOf`, and MUST NOT have any other property. An `onBehalfOf` MUST be an `Actor` that has no `onBehalfOf` of its own, and MUST NOT have the same `id` as the Actor that holds it. The `$defs/Actor` entries in `record.json`, `note.json` and `relation.json` MUST be byte-identical." A validator MUST report a stored Actor that breaks the self-delegation rule as an error, `actor-self-delegation`. RFC-046 [R7] is amended to read: "An application that compares Actors MUST compare by `id` alone, using exact string equality, and MUST NOT treat `name` as identity. This rule constrains applications; no rule of the standard compares Actors ([R8]), except RFC-063 [R7]'s test that an `onBehalfOf` does not repeat its holder's `id`."
>
> **[R8]** RFC-046 [R8] is amended to read: "No validation or conformance outcome defined by this standard MAY depend on the presence or value of `createdBy`, other than the rules of this RFC that govern `createdBy` itself: [R1], [R3]–[R6], [R10] and [R13], and the rules of RFC-063 that govern the Actor shape: [R7] and [R10]." *(A design constraint, checked by inspection of the rules, not by a fixture.)*
>
> **[R9]** No validation or conformance outcome defined by this standard MAY depend on the presence or value of `updatedBy` or of any `onBehalfOf`, other than [R6], [R7], [R10] and [R11]. *(A design constraint, checked by inspection.)*
>
> **[R10]** A corpus containing any `updatedBy` or any `onBehalfOf` MUST declare this RFC's `dataModelRevision` (Change H) or later. An implementation that does not support that revision MUST refuse such a corpus and MUST NOT read it. A copy, archive unpack, `.srsj` load or bringing instances in from another copy that would place an instance carrying either into an existing corpus below that revision MUST be refused with `revision-too-old`, nothing written. A migration to this revision MUST refuse a corpus that already carries either, and MUST NOT re-stamp it.
>
> **[R11]** If the session has an actor and the corpus declares a `dataModelRevision` below this RFC's: every operation in the *Update* row of Change G's table MUST be refused with `revision-too-old`, nothing written; and, if the session actor carries `onBehalfOf`, every operation that would originate a new Record, Note or Relation MUST be refused with `revision-too-old`, nothing written. A session actor that does not satisfy RFC-046 [R1] as amended MUST NOT be treated as "no actor" for updates either: every update in that session MUST be refused with `actor-invalid`, nothing written. When more than one diagnostic applies to one operation, exactly one is reported: for a creation, in RFC-046 [R12]'s order (`actor-invalid`, `actor-supplied`, `revision-too-old`); for an update, `actor-invalid`, then `actor-changed`, then `revision-too-old`.

---

## Texts amended

Each old text, and what replaces it.

| Where | Old text | New text |
|---|---|---|
| RFC-046 Change A (Ruling 1) | "An **Actor** names who performed an act. It has exactly three properties and no others:" | "An **Actor** names who performed an act. It has three properties, and may have a fourth, `onBehalfOf` (RFC-063 Change F); no others:" |
| RFC-046 *What this does not guarantee* (Ruling 2) | "**Who last changed an instance.** Only the creator is recorded (Alt B)." | "**Who changed an instance before its last change.** The last change's writer is recorded in `updatedBy` (RFC-063 Change G); earlier ones only in the repository's history." |
| `$defs/Actor` description, three schemas (Ruling 1) | "Exactly kind and id are required; no other property is allowed." | "Exactly kind and id are required; name and onBehalfOf are optional; no other property is allowed. onBehalfOf is an Actor with no onBehalfOf of its own and a different id (RFC-063 [R7]; the id comparison is validator-checked, actor-self-delegation)." |
| `createdBy` description, three schemas (Ruling 2) | "Set once and preserved by every other operation." | "Set once and preserved by every other operation; the last change's writer is updatedBy (RFC-063), on Record and Note." |
| new `updatedBy` description, `record.json` and `note.json` (Ruling 2) | none | "RFC-063 [R6]. The actor of this instance's most recent change, stamped from the session actor by every update and never taken from a request (an update request's value is ignored). Optional: absent means not stated (never updated, updated before this revision, or by a session with no actor), never invalid, and no actor is inferred. Preserved by copy, archive, load and migration. Testimony, never authority." |

---

## Schema changes

| Schema file | Change | Effect on existing data |
|---|---|---|
| `record.json`, `note.json`, `relation.json` | `$defs/Actor` gains optional `onBehalfOf`: a `$ref` to `#/$defs/Actor` with `not: {required: ["onBehalfOf"]}`, so one Actor definition serves both levels and RFC-046 [R9]'s vocabulary rule covers the principal's `kind` unchanged. Its description loses "no other property is allowed" and names [R7]; the self-delegation rule is stated as validator-checked, since a schema cannot compare the two ids. The three copies stay byte-identical | None: optional, and no stored Actor carries it |
| `record.json`, `note.json` | Optional `updatedBy`, a `$ref` to `#/$defs/Actor`, described from [R6]; the `createdBy` description gains "see `updatedBy` for the last change" | None: optional, and no stored instance carries it |
| `manifest.json`, `srsj-envelope.json` (`dataModelRevision`) | Description only, as at every step: it gains "RFC-063 (`updatedBy`, `Actor.onBehalfOf`) is a later migration, to the next free revision when it lands (RFC-063 Change H); a reader that does not support it refuses the corpus as newer; the migration only re-stamps" | None |

Mirrors in `srs-rust` and `srs-vscode` refresh from the release artifact.

---

## What breaks

Nothing in existing data: both properties are optional, and no instance in the served corpora carries either (checked 2026-12-20). What changes:

- **Binaries and pins.** This is a revision step of its own, after RFC-062's (13). A binary that predates it refuses a corpus declaring the new revision, as at every step, so the pins advance through the revision-bump choreography: the spec's render pin (`scripts/fetch-pinned-srs.mjs`), srs-web's bindings, muDemocracy.org's CLI pin and the served `srs` pin (`srs-context/hooks/srs-pinned`).
- **Unmigrated corpora.** Until a corpus is migrated, a supporting binary whose session has an actor refuses every update to it, not only creations ([R11]). That reaches srs-web and every MCP server writing to an unmigrated corpus, so corpora migrate as soon as the release lands.
- **Whole-object updates.** None: an update request's `updatedBy` is ignored ([R6]).
- **`updatedAt` on tags and Notes.** In build 729, adding or removing a tag does not set a Record's `updatedAt`, and updating a Note writes no `updatedAt` at all (observed 2026-12-20). Under [R6] both set it, so a tag change now moves a Record's `updatedAt`, and Notes gain one on their first update.
- **The identity layer.** Its *per-principal ids* concept is withdrawn and the examples that use it are rewritten to `onBehalfOf`.
- **srs-web and the owner's id.** [R5] is advice: the 379 existing `github:the-greenman` stamps stay as they are, new stamps move to the numeric id, and the owner then has two ids permanently, joined only by an identity layer's bindings (Change A).

---

## Integration on acceptance (Door 2)

1. The conformance rules [R1]–[R11] as records, and the RFC-046 amendments ([R1], [R7] and [R8], as [R7] and [R8] quote them) folded into RFC-046's records, together with RFC-046's Change A ("exactly three properties and no others"), its *What this does not guarantee* line "Who last changed an instance. Only the creator is recorded (Alt B)", and the `$defs/Actor` and `createdBy` schema descriptions.
2. The compass source-of-truth row (Change E).
3. The SRS Identity Layer (`identity/`, srs#1108) cites this RFC as its foundation, and replaces per-principal ids with `onBehalfOf`.
4. `scripts/check-actor-defs-identical.mjs` keeps covering the changed `$defs/Actor`; conformance fixtures for [R6], [R7], [R10] and [R11] in RFC-046 Change C's fixture shape.
5. Implementation tasks (Stage 8): srs-rust stamps `onBehalfOf` and `updatedBy` from a documented session input, with the revision step; `srs-usage.md` and the CLI and MCP session-input documentation; schema mirrors; srs-web moves to `github:<numeric-id>` ([R5]) and passes the principal for paired agents; agent hosts that know a per-session person (the OpenClaw deployment) pass it.

---

## Rationale

The owner's ruling puts identity in its own specification. What SRS must still say is where the line is, so that neither side drifts across it: SRS never interprets ids or depends on identity, and the identity layer gets the stable things it needs.

Revision 8 moves that line for exactly two facts, by one test: **only the writing host knows it, and only at the moment of the write**. Who a domain says an id is can be decided later, by anyone keeping the domain, so it stays out. Whom a session was for, and who made this change, cannot be recovered later by anyone, so they are stamped, as testimony, beside `createdBy`. Everything else the research suggested (keys, bindings, issuers, recognition between domains, revocation) passes the other way and stays in the identity layer.

Ruling 1 follows the delegation standards: a write by an agent that names only the person is impersonation (RFC 8693 §1.1), and a write that names only the agent loses the person. Ruling 2 answers the most common question, "who changed this?", without reintroducing the history `rfc-decision-2a1e1590` removed, and costs clients nothing, since an echoed value is ignored.

---

## Alternatives Considered

### Alt A — the domain document in SRS core (Revision 6 of this RFC)

A `domain.json`, an `ext:domain` capability and a registry `domain` kind. Not adopted: it put a fast-moving, multi-implementation concern into SRS and needed amendments to RFC-046 [R7], [R8] and [R9] and RFC-049 [R4] and [R14]. Its content moved to the identity layer.

### Alt B — no RFC; the identity layer simply builds on SRS

Possible for Changes A–E, since nothing in SRS changes. Not adopted: the line between SRS and identity would stay implicit, and the next identity feature would again be proposed into SRS core. Not possible for Changes F and G, which only a host can stamp.

### Alt C — per-principal ids in the identity layer (Ruling 1, option (a); not adopted)

The identity layer's earlier proposal: a host stamps a distinct id for each agent–person pair, and the domain binds each one to the agent, naming the person. Needs no SRS change. Not adopted (Ruling 1): it works only for a reader holding the domain, multiplies bindings, and leaves the stamp itself saying nothing about delegation. It shares option (b)'s privacy cost if the pair id contains the person's handle.

### Alt D — leave edits to the repository's history (Ruling 2, option (a); not adopted)

Git already records each commit's author. Needs no SRS change. Not adopted (Ruling 2): it holds only when a host commits each actor's changes separately, which the save pass does not, and a repository copied without its history (an archive, a `.srsj`) loses it.

### Alt E — a list of every modifier

`updatedBy` as an array growing with each change. Not adopted: it is a revision history under another name, which `rfc-decision-2a1e1590` removed, and it grows without bound on mutable state.

### Alt F — a delegation chain

`onBehalfOf` carrying its own `onBehalfOf`, as RFC 8693's nested `act`. Not adopted now: no host passes on more than one principal, and RFC 8693 itself treats prior actors as informational only. Adding depth later needs another amendment and revision step (Change F).

### Alt G — a third Actor kind for non-AI software

The research noted that `kind` has no value for a plain automated process. Not proposed: RFC-046 Change A already decided it ("A non-AI automated process … is not a third kind. It acts on behalf of whoever runs it, so its host stamps that human or agent as the actor, or stamps no actor at all"), and nothing found changes that.

### Alt I — `createdFor` and `updatedFor` beside the stamps

The principal as instance-level properties next to `createdBy` and `updatedBy`, leaving the Actor shape closed. Not adopted: two more properties instead of one, a second stamping rule for each, and a principal that could drift from the actor it belongs with. Keeping it inside the Actor keeps one session actor, stamped whole.

### Alt H — reject a mismatched `updatedBy` in an update request

As RFC-046 [R5] does for `createdBy`. Not adopted: the stamp overwrites the value on every update, so rejection stops no forgery, and it would refuse a client that read a record before someone else changed it.

---

## Relationship to other RFCs

- **RFC-046 (Accepted)**: [R1], [R7] and [R8] are amended as [R7] and [R8] quote, Alt B is taken up, and Change A and *What this does not guarantee* change as *Texts amended* quotes; [R3]–[R6] and [R10]–[R13] are unchanged and the new properties' refusals are this RFC's [R6], [R10] and [R11]. RFC-046 [R8] is also read as covering any identity layer.
- **RFC-049 (Implemented)**: the registry gains nothing; a domain repository is a repository entry.
- **RFC-062 (Draft, companion)**: a cross-repository relation may target a record in a domain repository; its `createdBy`, `onBehalfOf` included, is read by the identity layer. Both RFCs number their revision step by the same rule (Change H).
- **RFC-003 (Accepted)**: [C5] is the canonical form signing profiles build on.

---

## Open Questions

**None remain.** Rulings 1, 2 and 3 are made. Both rulings were put to the owner as supersession questions on RFC-046 (axis 5–11), and the owner ruled option (b) of each on 2026-12-20: "I think we need both to b options. We got pretty good evidence that these were the right ways" (vignette a407193e). The rulings as they were put:

1. **Ruling 1 — where the principal of a write is stated.** (a) In the identity layer, by per-principal ids (Alt C): no SRS change; delegation is visible only to readers holding the domain. (b) On the stamp, as `Actor.onBehalfOf` (Change F): amends RFC-046 [R1], [R7] and [R8], and takes a revision step; delegation is visible to every reader, and the identity layer needs one binding per agent. Choosing (b) commits public repositories to carrying third parties' principal ids for good (mitigated by pseudonymous ids), and forecloses delegation depth without a further amendment. **Recommended: (b).** Revisit if a host must act for a principal whose identity may not be disclosed to the repository's readers even pseudonymously.
2. **Ruling 2 — whether the last change is stamped.** (a) Leave it to repository history (Alt D): no SRS change; holds only for hosts that commit per actor, and is lost by archive and `.srsj` copies. (b) Stamp `updatedBy` (Change G): one property beside `updatedAt`, sharing Ruling 1's revision step; until a corpus is migrated, actor sessions cannot update it. **Recommended: (b).** Revisit when "a consumer needs transition history or field-level audit" (`rfc-decision-2a1e1590`'s return trigger): that calls for a redesigned history, not a longer `updatedBy`.

3. **Ruling 3 — an actor session in a corpus not yet migrated. The owner ruled (a) on 2026-12-20 ("A is fine", vignette ea69f86e).** As it was put: [R11] refuses every update by a session with an actor until the corpus is migrated, as RFC-046 [R11] does for creation; the same update with no actor succeeds, so the cheapest way past the refusal is to drop the actor. (a) Keep the refusal and migrate every corpus the day the release lands (as drafted; consistent with RFC-046). (b) Let an update below the revision proceed without stamping `updatedBy`, since absent already means "not stated". **Recommended: (a)**, because (b) makes attribution silently depend on a corpus's revision. Revisit if a corpus that cannot be migrated promptly needs attributed writers: the likely case is another group's repository we may write to but do not migrate, where an actor session's updates are refused until that group migrates.

The identity layer's own open questions (a person-held control key, how a home move is recorded, the signing profiles) belong to it and are tracked on srs#1108.
