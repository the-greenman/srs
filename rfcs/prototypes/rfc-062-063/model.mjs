// Executable cross-check of RFC-062 (cross-repository relations), RFC-063 (identity anchors)
// and the identity layer's resolution (identity/, srs#1108). A model, not an implementation:
// each function is the smallest code that follows the rule text it cites. Run: node model.mjs
// A scenario either passes (the texts agree) or records a FINDING (the texts are silent,
// disagree, or give a result nobody chose). Findings are the output.
import assert from "node:assert/strict";
import { randomUUID as uuid, createHash, generateKeyPairSync, sign, verify } from "node:crypto";

const REV_046 = 9, REV_062 = 14, REV_063 = 15;
const findings = [];
const finding = (against, text) => findings.push({ against, text });
class Refused extends Error { constructor(code) { super(code); this.code = code; } }
const refuse = (code) => { throw new Refused(code); };
const refusedWith = (code, fn) => assert.throws(fn, (e) => e instanceof Refused && e.code === code, `expected ${code}`);
let clock = 0; const now = () => ++clock;

// ---- RFC-046 [R1] as amended by RFC-063 [R7] --------------------------------------------
const plainActor = (a) => a && ["human", "ai"].includes(a.kind) && typeof a.id === "string" && a.id !== ""
  && Object.keys(a).every((k) => ["kind", "id", "name", "onBehalfOf"].includes(k));
const validActor = (a) => plainActor(a) && (a.onBehalfOf === undefined
  || (plainActor(a.onBehalfOf) && a.onBehalfOf.onBehalfOf === undefined && a.onBehalfOf.id !== a.id));
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

class Repo {
  constructor(revision = REV_063, id = uuid()) { this.id = id; this.revision = revision; this.instances = new Map(); this.relations = new Map(); }
  // RFC-046 [R3][R4][R11][R12]; RFC-063 [R6][R11]
  create(session, req = {}) {
    const actor = session.actor;
    if (actor && !validActor(actor)) refuse("actor-invalid");
    if ("createdBy" in req || "updatedBy" in req) refuse("actor-supplied");
    if (actor && this.revision < REV_046) refuse("revision-too-old");
    if (actor?.onBehalfOf && this.revision < REV_063) refuse("revision-too-old");
    const inst = { instanceId: uuid(), ...req, createdAt: now() };
    if (actor) inst.createdBy = structuredClone(actor);
    this.instances.set(inst.instanceId, inst); return inst;
  }
  // RFC-046 [R5]; RFC-063 [R6][R11] (update precedence: actor-invalid, actor-changed, revision-too-old)
  update(session, id, req = {}) {
    const inst = this.instances.get(id), actor = session.actor;
    if (actor && !validActor(actor)) refuse("actor-invalid");
    if ("createdBy" in req && !same(req.createdBy, inst.createdBy)) refuse("actor-changed");
    if (actor && this.revision < REV_063) refuse("revision-too-old");
    const { createdBy, updatedBy, ...content } = req;   // an echoed updatedBy is ignored
    Object.assign(inst, content, { updatedAt: now() });
    if (actor) inst.updatedBy = structuredClone(actor); else delete inst.updatedBy;
    return inst;
  }
  // RFC-062 [R1]: foreign = present and different from the holder
  foreign(repoId) { return repoId !== undefined && repoId.toLowerCase() !== this.id; }
  addr(repoId, instanceId) { return `${this.foreign(repoId) ? repoId.toLowerCase() : this.id}/${instanceId}`; }
  // RFC-062 Change C, [R2][R3][R6]; relation types carry {irreflexive}
  relate(session, req, { boundary = new Map(), type = {} } = {}) {
    const actor = session.actor; const warnings = [];
    if (actor && !validActor(actor)) refuse("actor-invalid");
    const sF = this.foreign(req.sourceRepositoryId), tF = this.foreign(req.targetRepositoryId);
    if (sF && tF) refuse("relation-not-local");
    if ((sF || tF) && this.revision < REV_062) refuse("revision-too-old");
    if (actor?.onBehalfOf && this.revision < REV_063) refuse("revision-too-old");
    const rel = { relationId: uuid(), relationType: req.relationType, sourceInstanceId: req.sourceInstanceId, targetInstanceId: req.targetInstanceId, createdAt: now() };
    if (sF) rel.sourceRepositoryId = req.sourceRepositoryId.toLowerCase();
    if (tF) rel.targetRepositoryId = req.targetRepositoryId.toLowerCase();   // a self id is written absent
    for (const [isF, iid] of [[sF, rel.sourceInstanceId], [tF, rel.targetInstanceId]])
      if (!isF && !this.instances.has(iid)) refuse("dangling-endpoint");
    if (type.irreflexive && this.addr(rel.sourceRepositoryId, rel.sourceInstanceId) === this.addr(rel.targetRepositoryId, rel.targetInstanceId)) refuse("irreflexive");
    const fRepo = rel.sourceRepositoryId ?? rel.targetRepositoryId;
    if (fRepo) {
      const other = boundary.get(fRepo);
      if (!other) warnings.push("not-in-boundary");
      else if (!other.instances.has(sF ? rel.sourceInstanceId : rel.targetInstanceId)) refuse("target-not-found");
    }
    if (actor) rel.createdBy = structuredClone(actor);
    this.relations.set(rel.relationId, rel); return { rel, warnings };
  }
  // RFC-062 [R4]: validation of relations, optional boundary
  validate(boundary = new Map(), types = {}) {
    const out = [];
    for (const r of this.relations.values()) {
      const sF = this.foreign(r.sourceRepositoryId), tF = this.foreign(r.targetRepositoryId);
      if (sF && tF) out.push(["error", "relation-not-local", r.relationId]);
      for (const [isF, repoId, iid] of [[sF, r.sourceRepositoryId, r.sourceInstanceId], [tF, r.targetRepositoryId, r.targetInstanceId]]) {
        if (!isF && !this.instances.has(iid)) out.push(["error", "dangling-endpoint", r.relationId]);
        if (!isF && repoId !== undefined) out.push(["info", "relation-self-repository-id", r.relationId]);
        if (isF && boundary.has(repoId) && !boundary.get(repoId).instances.has(iid)) out.push(["warning", "foreign-endpoint-unresolved", r.relationId]);
      }
      if (types[r.relationType]?.irreflexive && this.addr(r.sourceRepositoryId, r.sourceInstanceId) === this.addr(r.targetRepositoryId, r.targetInstanceId)) out.push(["error", "irreflexive", r.relationId]);
    }
    for (const i of this.instances.values()) for (const k of ["createdBy", "updatedBy"]) {
      if (i[k]?.onBehalfOf && i[k].onBehalfOf.id === i[k].id) out.push(["error", "actor-self-delegation", i.instanceId]);   // RFC-063 [R7]
      if (i[k]?.onBehalfOf && this.revision < REV_063) out.push(["error", "revision-too-old", i.instanceId]);                // [R10]
    }
    return out;
  }
  // RFC-026 slice as amended by RFC-062 Change E / [R8]: a re-identifying copy
  slice(ids) {
    const s = new Repo(this.revision);
    for (const id of ids) s.instances.set(id, structuredClone(this.instances.get(id)));          // stamps preserved (046 [R6], 063 [R6])
    for (const r of this.relations.values()) {
      const sF = this.foreign(r.sourceRepositoryId), tF = this.foreign(r.targetRepositoryId);
      const local = [[sF, r.sourceInstanceId], [tF, r.targetInstanceId]].filter(([f]) => !f).map(([, i]) => i);
      if (!local.every((i) => s.instances.has(i))) continue;       // decided by local end(s) alone
      const c = structuredClone(r);
      for (const k of ["sourceRepositoryId", "targetRepositoryId"]) if (c[k] === this.id) delete c[k];
      s.relations.set(c.relationId, c);
    }
    return s;
  }
  // RFC-046 [R13], RFC-062 [R8], RFC-063 [R10]: carrying an instance or relation in
  carryIn(thing) {
    const carriesNew = thing.updatedBy || thing.createdBy?.onBehalfOf;
    if (carriesNew && this.revision < REV_063) refuse("revision-too-old");
    if ((thing.sourceRepositoryId || thing.targetRepositoryId) && this.revision < REV_062) refuse("revision-too-old");
    (thing.relationId ? this.relations : this.instances).set(thing.relationId ?? thing.instanceId, structuredClone(thing));
  }
}

// ---- The identity layer, iteration 3 (identity/, ID-1..ID-4), over an ordinary Repo ------
// Every domain holds its OWN identity record for each actor it knows and resolves from its own
// records alone (iteration 2). Bindings are records, revoked and never removed (iteration 3).
const steward = { actor: { kind: "human", id: "steward" } };
const bind = (domain, rec, bound_id, issuer = "host", evidence = "steward's word") => {
  const b = domain.create(steward, { type: "binding", bound_id, issuer, evidence });
  domain.relate(steward, { relationType: "com.semanticops.identity/binds", sourceInstanceId: b.instanceId, targetInstanceId: rec.instanceId }); return b;
};
const identity = (domain, kind, actor_id, ids = [], state = "active") => {
  const rec = domain.create(steward, { type: "identity", actor_kind: kind, actor_id, state });
  ids.forEach((id) => bind(domain, rec, id)); return rec;
};
const bindingsOf = (domain, rec) => [...domain.relations.values()].filter((r) => r.relationType === "com.semanticops.identity/binds" && r.targetInstanceId === rec.instanceId).map((r) => domain.instances.get(r.sourceInstanceId));
const binding = (domain, rec, id) => bindingsOf(domain, rec).find((b) => b.bound_id === id);
const revoke = (domain, rec, id, at = now()) => { binding(domain, rec, id).revoked_at = at; };
const keysOf = (domain, rec) => [rec.actor_id, ...bindingsOf(domain, rec).map((b) => b.bound_id)];
const accepted = (domain) => [...domain.instances.values()].filter((i) => i.type === "identity" && i.state !== "proposed");
function affirm(domain, rec) {
  if (accepted(domain).some((o) => o !== rec && keysOf(domain, o).some((k) => keysOf(domain, rec).includes(k)))) refuse("binding-collision");
  rec.state = "active"; return rec;
}
const homedAt = (domain, rec, home, homeRec, boundary) => domain.relate(steward, { relationType: "com.semanticops.identity/homed-at", sourceInstanceId: rec.instanceId, targetRepositoryId: home.id, targetInstanceId: homeRec.instanceId }, { boundary });
const actsFor = (domain, agent, person) => domain.relate(steward, { relationType: "com.semanticops.identity/acts-for", sourceInstanceId: agent.instanceId, targetInstanceId: person.instanceId });
// ID-2/ID-3: by id alone, from this domain's accepted records. `at` is the instance's own time (a claim).
function resolve(domain, actor, at) {
  const hits = accepted(domain).filter((i) => keysOf(domain, i).includes(actor.id));
  if (hits.length !== 1) return { identity: null, why: hits.length ? "ambiguous" : "unknown" };
  const b = binding(domain, hits[0], actor.id), out = { identity: hits[0], kindMismatch: hits[0].actor_kind !== actor.kind };
  if (b?.revoked_at !== undefined) out.revokedBinding = at !== undefined && at < b.revoked_at ? "claims-to-predate-revocation" : "made-after-revocation";
  return out;
}
function read(domain, stamp) {
  const actor = resolve(domain, stamp).identity;
  if (!stamp.onBehalfOf) return { actor, delegation: "not-claimed" };
  const principal = resolve(domain, stamp.onBehalfOf).identity;
  const backed = actor && principal && [...domain.relations.values()].some((r) => r.relationType === "com.semanticops.identity/acts-for" && r.sourceInstanceId === actor.instanceId && r.targetInstanceId === principal.instanceId);
  return { actor, principal, delegation: backed ? "backed" : "unbacked" };
}
// What the home now says that this domain has not accepted: differences, never effects.
function homeDiff(domain, boundary) {
  const out = [];
  for (const r of domain.relations.values()) if (r.relationType === "com.semanticops.identity/homed-at" && boundary.has(r.targetRepositoryId)) {
    const home = boundary.get(r.targetRepositoryId), mine = domain.instances.get(r.sourceInstanceId), theirs = home.instances.get(r.targetInstanceId);
    const hb = bindingsOf(home, theirs), mb = bindingsOf(domain, mine);
    const added = hb.filter((b) => b.revoked_at === undefined && !mb.some((m) => m.bound_id === b.bound_id)).map((b) => b.bound_id);
    const revoked = hb.filter((b) => b.revoked_at !== undefined && mb.some((m) => m.bound_id === b.bound_id && m.revoked_at === undefined)).map((b) => [b.bound_id, b.revoked_at]);
    if (added.length || revoked.length) out.push({ mine, added, revoked });
  }
  return out;
}
// Recognition's settings: a home's revocations are applied at once; additions only if trusted.
function syncFromHome(domain, boundary, { trustAdditions = false } = {}) {
  applyHome(domain, boundary, "marked");                                             // ruled 2026-12-20: from the time learned, as the home's word
  for (const d of homeDiff(domain, boundary)) {
    if (trustAdditions) d.added.forEach((id) => bind(domain, d.mine, id, "home", "accepted automatically from a trusted home"));
  }
}
function hostSession(domain, agentId, senderBinding) {
  const p = resolve(domain, { kind: "human", id: senderBinding }).identity;
  return { actor: { kind: "ai", id: agentId, ...(p && { onBehalfOf: { kind: "human", id: p.actor_id } }) } };
}

// ---- A candidate signing profile: an update log with a hash chain ------------------------
// One entry per change, one small file per entry (so clones merge by union). An entry signs
// {instanceId, state, prev, actor, at}: `state` is the hash of the instance's canonical form
// after the change, `prev` the previous entry for the same instance. The signer is the
// session's own key; a key is one more binding (`key:<fingerprint>`).
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
const sha = (v) => createHash("sha256").update(typeof v === "string" ? v : canon(v)).digest("hex");
const newKey = () => { const k = generateKeyPairSync("ed25519"); return { ...k, id: "key:" + sha(k.publicKey.export({ type: "spki", format: "der" }).toString("hex")).slice(0, 16) }; };
const logOf = (repo) => (repo.log ??= new Map());
const headsOf = (repo, instanceId) => { const es = [...logOf(repo).entries()].filter(([, e]) => e.instanceId === instanceId); return es.filter(([h]) => !es.some(([, e]) => e.prev === h)); };
function logged(repo, session, key, op) {
  const inst = op(); const heads = headsOf(repo, inst.instanceId);
  const body = { instanceId: inst.instanceId, state: sha(inst), prev: heads[0]?.[0] ?? null, actor: session.actor, at: inst.updatedAt ?? inst.createdAt };
  const entry = { ...body, key: key.id, sig: sign(null, Buffer.from(canon(body)), key.privateKey).toString("hex") };
  logOf(repo).set(sha(entry), entry); return inst;
}
// Verify one instance's chain against a domain and its known keys. `witnessed`: entry hashes a
// third party (a remote, a steward's countersignature) saw before some moment.
function verifyChain(repo, domain, keys, instanceId, witnessed = new Set()) {
  const heads = headsOf(repo, instanceId); if (heads.length !== 1) return { ok: false, why: heads.length ? "forked" : "no-log" };
  if (heads[0][1].state !== sha(repo.instances.get(instanceId))) return { ok: false, why: "state-not-in-log" };
  const writers = [];
  for (let h = heads[0][0]; h; h = logOf(repo).get(h).prev) {
    const { key, sig, ...body } = logOf(repo).get(h); const k = keys.get(key);
    if (!k || !verify(null, Buffer.from(canon(body)), k.publicKey, Buffer.from(sig, "hex"))) return { ok: false, why: "bad-signature" };
    const who = resolve(domain, body.actor).identity, viaKey = resolve(domain, { kind: body.actor.kind, id: key }, body.at);
    if (!who || viaKey.identity !== who) return { ok: false, why: "key-not-bound-to-actor" };
    writers.unshift({ actor: body.actor, revokedKey: viaKey.revokedBinding && (witnessed.has(h) ? "witnessed-before-revocation" : viaKey.revokedBinding) });
  }
  return { ok: true, writers };
}

// ---- Scenarios -----------------------------------------------------------------------------
const scenarios = [];
const scenario = (name, fn) => scenarios.push([name, fn]);
const hex = (person) => ({ actor: { kind: "ai", id: "hexium", ...(person && { onBehalfOf: { kind: "human", id: person } }) } });

scenario("063-1 two people, one record, then an unattended script", () => {
  const r = new Repo();
  const rec = r.create(hex("id-ana"), { title: "minutes" });
  assert.deepEqual(rec.createdBy, { kind: "ai", id: "hexium", onBehalfOf: { kind: "human", id: "id-ana" } });
  assert.equal(rec.updatedBy, undefined);                         // creation leaves it absent
  r.update(hex("id-ben"), rec.instanceId, { title: "minutes (corrected)" });
  assert.equal(rec.updatedBy.onBehalfOf.id, "id-ben"); assert.equal(rec.createdBy.onBehalfOf.id, "id-ana");
  r.update({ actor: null }, rec.instanceId, { title: "reformatted" });
  assert.equal(rec.updatedBy, undefined);                         // a no-actor session clears the last writer
  // RFC-046 [R7]: by id alone, hexium-for-ana and hexium-for-ben are one actor
  assert.equal(hex("id-ana").actor.id, hex("id-ben").actor.id);
});

scenario("063-2 request rules: echo, forgery, self-delegation, precedence", () => {
  const r = new Repo(); const rec = r.create(hex("id-ana"), {});
  r.update(hex("id-ben"), rec.instanceId, { updatedBy: { kind: "human", id: "forged" }, createdBy: rec.createdBy });
  assert.equal(rec.updatedBy.onBehalfOf.id, "id-ben");            // echoed/forged updatedBy ignored
  refusedWith("actor-changed", () => r.update(hex("id-ben"), rec.instanceId, { createdBy: { kind: "human", id: "id-ben" } }));
  refusedWith("actor-supplied", () => r.create(hex("id-ana"), { updatedBy: { kind: "human", id: "x" } }));
  const selfD = { actor: { kind: "ai", id: "a", onBehalfOf: { kind: "ai", id: "a" } } };
  refusedWith("actor-invalid", () => r.create(selfD, {}));
  refusedWith("actor-invalid", () => r.update(selfD, rec.instanceId, { createdBy: { kind: "human", id: "z" } }));   // invalid before changed
  const chain = { actor: { kind: "ai", id: "a", onBehalfOf: { kind: "ai", id: "b", onBehalfOf: { kind: "human", id: "c" } } } };
  refusedWith("actor-invalid", () => r.create(chain, {}));        // one level only
});

scenario("063-3 a corpus not yet migrated (revision 14)", () => {
  const r = new Repo(REV_062);
  const plain = { actor: { kind: "ai", id: "hexium" } };
  const rec = r.create(plain, {});                                // a plain actor can still create (046)
  refusedWith("revision-too-old", () => r.create(hex("id-ana"), {}));       // a principal cannot be stamped
  refusedWith("revision-too-old", () => r.update(plain, rec.instanceId, {})); // no actor session can update
  r.update({ actor: null }, rec.instanceId, { title: "x" });      // ...but an actor-less session can
  finding("RFC-063 [R11] (put to the owner as Open Question 3)", "In an unmigrated corpus every update by a session with an actor is refused, while the same update with no actor succeeds. The cheapest way past the refusal is to drop the actor, which is the opposite of what the rule wants. RFC-046 [R11] has the same shape for creation, so this is consistent, but the RFC should say migration is expected the day the release lands, or let an update below the revision proceed unstamped (absent already means 'not stated').");
});

scenario("063-4 an updatedBy planted before the revision (observed in build 729)", () => {
  // Observed: build 729 stores an unknown top-level key from a create or update request and carries
  // it through later writes (warning unknown-instance-key; schema error; not removed).
  const r = new Repo(REV_062); const rec = r.create({ actor: null }, {});
  rec.updatedBy = { kind: "human", id: "someone-else" };          // what the request-borne key leaves on disk
  finding("RFC-063 Change H / [R10] (fixed in Revision 10)", "The migration 'changes no instance data and only re-stamps the revision', and the RFC says no corpus carries `updatedBy`. But build 729 persists an `updatedBy` (any unknown top-level key) sent in a create or update request, so a corpus below the revision can already hold a planted one, and re-stamping would turn it into a genuine-looking stamp. RFC-062 Change G handles its twin case: the migration refuses a corpus that already carries the property. RFC-063 needs the same sentence, for `updatedBy` on Record and Note and `onBehalfOf` inside any Actor. Also 'a binary that predates them rejects or could silently drop them' is not what happens: it carries the key through.");
  assert.ok(rec.updatedBy);
});

scenario("063-5 updatedBy and updatedAt describe one change (observed in build 729)", () => {
  const r = new Repo(); const rec = r.create(hex("id-ana"), {});
  const before = rec.updatedAt; r.update(hex("id-ben"), rec.instanceId, { tags: ["x"] });
  assert.notEqual(rec.updatedAt, before);                         // the model sets both, as [R6] should require
  finding("RFC-063 Change G / [R6] (fixed in Revision 10)", "Change G places `updatedBy` 'beside the `updatedAt` they already carry' and counts tag changes as updates. Observed in build 729: adding or removing a tag does not set `updatedAt`, and updating a Note never writes `updatedAt` at all. Under [R6] as written, `updatedBy` would name the tagger while `updatedAt` still gives the time of an earlier change by someone else. [R6] should require that an operation that sets or removes `updatedBy` sets `updatedAt` in the same write, so the pair always describes one change; that is an implementation change for tags and Notes, to list under What breaks.");
});

scenario("062-1 writing a cross-repository relation", () => {
  const essay = new Repo(), musrs = new Repo(), other = new Repo();
  const para = essay.create(steward, {}), claim = musrs.create(steward, {});
  const b = new Map([[musrs.id, musrs]]);
  const { rel } = essay.relate(steward, { relationType: "supports", sourceRepositoryId: musrs.id, sourceInstanceId: claim.instanceId, targetInstanceId: para.instanceId, targetRepositoryId: essay.id }, { boundary: b });
  assert.equal(rel.targetRepositoryId, undefined);                // a self id is stored absent
  refusedWith("relation-not-local", () => essay.relate(steward, { relationType: "supports", sourceRepositoryId: musrs.id, sourceInstanceId: claim.instanceId, targetRepositoryId: other.id, targetInstanceId: "x" }));
  refusedWith("target-not-found", () => essay.relate(steward, { relationType: "supports", sourceRepositoryId: musrs.id, sourceInstanceId: uuid(), targetInstanceId: para.instanceId }, { boundary: b }));
  const w = essay.relate(steward, { relationType: "supports", sourceRepositoryId: other.id, sourceInstanceId: uuid(), targetInstanceId: para.instanceId }, { boundary: b });
  assert.deepEqual(w.warnings, ["not-in-boundary"]);
  musrs.instances.delete(claim.instanceId);                       // deleted over there: nothing changes here
  assert.deepEqual(essay.validate(b).map((d) => d[1]), ["foreign-endpoint-unresolved"]);
  assert.deepEqual(essay.validate().length, 0);                   // valid on a machine without the neighbour
});

scenario("062-2 a slice and its origin: irreflexive, merge back", () => {
  const types = { "derived-from": { irreflexive: true } };
  const origin = new Repo(); const x = origin.create(steward, {});
  const s = origin.slice([x.instanceId]);
  s.relate(steward, { relationType: "derived-from", sourceInstanceId: x.instanceId, targetRepositoryId: origin.id, targetInstanceId: x.instanceId }, { type: types["derived-from"], boundary: new Map([[origin.id, origin]]) });
  const rel = [...s.relations.values()][0];
  origin.carryIn(rel);                                            // merged back: the foreign id now names the holder
  assert.deepEqual(origin.validate(new Map(), types).map((d) => d[1]).sort(), ["irreflexive", "relation-self-repository-id"]);
});

scenario("062×063-1 the two revision gates on one relation", () => {
  const at14 = new Repo(REV_062), at15 = new Repo(), far = new Repo();
  const a = at15.create(steward, {});
  const { rel } = at15.relate(hex("id-ana"), { relationType: "supports", sourceInstanceId: a.instanceId, targetRepositoryId: far.id, targetInstanceId: uuid() });
  assert.equal(rel.createdBy.onBehalfOf.id, "id-ana");            // Relation's stamp carries the principal
  refusedWith("revision-too-old", () => at14.carryIn(rel));       // 14 knows foreign ends but not onBehalfOf
  const l = at14.create(steward, {});
  refusedWith("revision-too-old", () => at14.relate(hex("id-ana"), { relationType: "supports", sourceInstanceId: l.instanceId, targetRepositoryId: far.id, targetInstanceId: uuid() }));
  at14.relate({ actor: { kind: "ai", id: "hexium" } }, { relationType: "supports", sourceInstanceId: l.instanceId, targetRepositoryId: far.id, targetInstanceId: uuid() });
});

scenario("ID-1 a principal on the stamp: host lookup, backed and unbacked", () => {
  const d = new Repo(), content = new Repo();
  const ana = identity(d, "human", "id-ana", ["telegram:111"]), agent = identity(d, "ai", "hexium");
  const s = hostSession(d, "hexium", "telegram:111");
  assert.equal(s.actor.onBehalfOf.id, "id-ana");
  assert.equal(hostSession(d, "hexium", "telegram:999").actor.onBehalfOf, undefined);
  const rec = content.create(s, {});
  assert.equal(read(d, rec.createdBy).delegation, "unbacked");
  actsFor(d, agent, ana);
  assert.deepEqual(read(d, rec.createdBy), { actor: agent, principal: ana, delegation: "backed" });
});

scenario("ID-2 a member homed elsewhere: offline, a hostile steward, a new key, a revoked key", () => {
  const home = new Repo(), lth = new Repo(), content = new Repo(); const b = new Map([[home.id, home]]);
  const h = identity(home, "human", "id-ana", ["github:1001", "ssh:old"]);
  const m = identity(lth, "human", "id-ana", ["github:1001", "ssh:old"], "proposed"); homedAt(lth, m, home, h, b); affirm(lth, m);
  const past = content.create({ actor: { kind: "human", id: "ssh:old" } }, {});
  assert.equal(resolve(lth, { kind: "human", id: "github:1001" }).identity, m);
  assert.deepEqual(homeDiff(lth, new Map()), []);                                       // offline: nothing to see, nothing breaks
  bind(home, h, "ssh:newlaptop");                                                      // a new key at home
  assert.equal(resolve(lth, { kind: "human", id: "ssh:newlaptop" }).identity, null);
  assert.deepEqual(homeDiff(lth, b)[0].added, ["ssh:newlaptop"]);
  revoke(home, h, "ssh:old"); syncFromHome(lth, b);                                     // revoked at home, applied here at once
  const later = content.create({ actor: { kind: "human", id: "ssh:old" } }, {});
  assert.deepEqual(resolve(lth, past.createdBy, past.createdAt), { identity: m, kindMismatch: false, revokedBinding: "claims-to-predate-revocation" });
  assert.equal(resolve(lth, later.createdBy, later.createdAt).revokedBinding, "made-after-revocation");   // the past keeps its author
  revoke(home, h, "github:1001"); bind(home, h, "github:6666");                         // hostile: swap the sign-in
  syncFromHome(lth, b);
  assert.equal(resolve(lth, { kind: "human", id: "github:6666" }).identity, null);      // the impostor resolves nowhere here
  assert.equal(resolve(lth, { kind: "human", id: "github:1001" }, 0).identity, m);      // the member's past still theirs
  finding("identity spec (Recognising another domain)", "Applying a home's revocations at once is now safe for the past, but a hostile home can still stop a member's future writes from resolving cleanly in every domain, by revoking their bindings there. The member's remedy is the home move; until each steward acts, their new stamps show as 'made after revocation'. That residue is acceptable (silencing, visible, reversible by each steward), and the spec should say a steward can reinstate a binding its home revoked.");
  syncFromHome(lth, b, { trustAdditions: true });
  assert.equal(resolve(lth, { kind: "human", id: "github:6666" }).identity, m);         // the opt-in is exactly the exposure
});

scenario("ID-3 a lost home, a rebuilt home, and a false home", () => {
  const home = new Repo(), lth = new Repo();
  const h = identity(home, "human", "id-ana", ["github:1001"]);
  const m = identity(lth, "human", "id-ana", ["github:1001"], "proposed"); homedAt(lth, m, home, h, new Map([[home.id, home]])); affirm(lth, m);
  assert.equal(resolve(lth, { kind: "human", id: "id-ana" }).identity, m);              // home gone: nothing changes
  const home2 = new Repo(); const h2 = identity(home2, "human", "id-ana", ["github:1001"]);
  for (const [id, r] of lth.relations) if (r.relationType === "com.semanticops.identity/homed-at") lth.relations.delete(id);
  homedAt(lth, m, home2, h2, new Map([[home2.id, home2]]));
  assert.equal(lth.validate().length, 0);
  const fake = new Repo(); const f = identity(fake, "human", "id-ana", ["github:6666"]);
  const claim = identity(lth, "human", "id-ana", ["github:6666"], "proposed"); homedAt(lth, claim, fake, f, new Map([[fake.id, fake]]));
  assert.equal(resolve(lth, { kind: "human", id: "id-ana" }).identity, m);
  refusedWith("binding-collision", () => affirm(lth, claim));
});

scenario("ID-4 attribution after the fact does not follow a copy", () => {
  const content = new Repo(), d = new Repo();
  const rec = content.create({ actor: null }, {}); const relay = identity(d, "ai", "relay");
  d.relate(steward, { relationType: "attributed-to", sourceRepositoryId: content.id, sourceInstanceId: rec.instanceId, targetInstanceId: relay.instanceId }, { boundary: new Map([[content.id, content]]) });
  const attributed = (repo, id) => [...d.relations.values()].some((r) => r.relationType === "attributed-to" && r.sourceRepositoryId === repo.id && r.sourceInstanceId === id);
  assert.ok(attributed(content, rec.instanceId)); assert.equal(attributed(content.slice([rec.instanceId]), rec.instanceId), false);
});

scenario("ID-5 one person, three domains, their agent, and a shared repository", () => {
  const personal = new Repo(), lth = new Repo(), org = new Repo(), shared = new Repo();
  const hp = identity(personal, "human", "id-ana", ["github:1001"]), ha = identity(personal, "ai", "id-claude", ["claude-code"]);
  actsFor(personal, ha, hp);
  const b = new Map([[personal.id, personal]]);
  const join = (d, withAgent) => {
    const p = identity(d, "human", "id-ana", ["github:1001"], "proposed"); homedAt(d, p, personal, hp, b); affirm(d, p);
    if (!withAgent) return;
    const a = identity(d, "ai", "id-claude", ["claude-code"], "proposed"); homedAt(d, a, personal, ha, b); affirm(d, a); actsFor(d, a, p);
  };
  join(lth, true); join(org, false);
  const rec = shared.create({ actor: { kind: "ai", id: "claude-code", onBehalfOf: { kind: "human", id: "id-ana" } } }, {});
  assert.equal(read(lth, rec.createdBy).delegation, "backed");                          // one stamp, two readings, never merged
  const o = read(org, rec.createdBy); assert.equal(o.actor, null); assert.ok(o.principal); assert.equal(o.delegation, "unbacked");
});

scenario("ID-6 two domains that share no home", () => {
  const lth = new Repo(), org = new Repo();
  identity(lth, "human", "id-ana-lth", ["telegram:111"]);
  const o = identity(org, "human", "id-ana-org", ["github:1001"]);
  assert.equal(resolve(org, { kind: "human", id: "id-ana-lth" }).identity, null);
  bind(org, o, "id-ana-lth", "the LTH domain", "the member showed both sign-ins");
  assert.equal(resolve(org, { kind: "human", id: "id-ana-lth" }).identity, o);
});

scenario("LOG-1 the save pass: several writers, one commit, each change signed", () => {
  const d = new Repo(), r = new Repo();
  const owner = identity(d, "human", "id-owner"), a1 = identity(d, "ai", "id-claude"), a2 = identity(d, "ai", "id-clerk");
  const k1 = newKey(), k2 = newKey(); bind(d, a1, k1.id, "this machine", "key generated in the session"); bind(d, a2, k2.id, "this machine");
  const keys = new Map([[k1.id, k1], [k2.id, k2]]);
  const s1 = { actor: { kind: "ai", id: "id-claude", onBehalfOf: { kind: "human", id: "id-owner" } } }, s2 = { actor: { kind: "ai", id: "id-clerk" } };
  const rec = logged(r, s1, k1, () => r.create(s1, { title: "plan" }));
  logged(r, s2, k2, () => r.update(s2, rec.instanceId, { title: "plan, filed" }));
  logged(r, s1, k1, () => r.update(s1, rec.instanceId, { title: "plan, filed, amended" }));
  const v = verifyChain(r, d, keys, rec.instanceId);
  assert.deepEqual(v.writers.map((w) => w.actor.id), ["id-claude", "id-clerk", "id-claude"]);   // every writer, not only the last
  assert.equal(rec.updatedBy.id, "id-claude");                                           // updatedBy is the log's last entry
  rec.createdBy = { kind: "human", id: "id-owner" };                                     // a hand edit of the stamp
  assert.equal(verifyChain(r, d, keys, rec.instanceId).why, "state-not-in-log");
  const forged = { actor: { kind: "ai", id: "id-clerk" } };                              // claude's key, clerk's name
  const r2 = new Repo(); const x = logged(r2, forged, k1, () => r2.create(forged, {}));
  assert.equal(verifyChain(r2, d, keys, x.instanceId).why, "key-not-bound-to-actor");
  assert.ok(owner);
});

scenario("LOG-2 a stolen key and a backdated change", () => {
  const d = new Repo(), r = new Repo(); const ana = identity(d, "human", "id-ana"); const k = newKey(); bind(d, ana, k.id); const keys = new Map([[k.id, k]]);
  const s = { actor: { kind: "human", id: "id-ana" } };
  const honest = logged(r, s, k, () => r.create(s, { title: "mine" }));
  const witnessed = new Set(logOf(r).keys());                                            // the remote saw this much
  const revokedAt = now(); revoke(d, ana, k.id, revokedAt);
  const fake = r.create(s, { title: "not mine" }); fake.createdAt = revokedAt - 1;       // the thief writes later, and backdates
  logged(r, s, k, () => fake);
  assert.equal(verifyChain(r, d, keys, fake.instanceId).writers[0].revokedKey, "claims-to-predate-revocation");
  assert.equal(verifyChain(r, d, keys, fake.instanceId, witnessed).writers[0].revokedKey, "claims-to-predate-revocation");
  assert.equal(verifyChain(r, d, keys, honest.instanceId, witnessed).writers[0].revokedKey, "witnessed-before-revocation");
  finding("update log (signing profile)", "A hash chain proves order inside the chain and nothing about time. A thief with a stolen key can sign a backdated entry and the chain verifies. What separates the honest write from the forged one is a witness: someone other than the writer who saw the log's entries before the revocation (a pushed remote, a steward's countersignature, a transparency log as Sigstore uses). So the log does not remove the need for a trusted time; it reduces it to 'who saw which entries when', which a pushed git remote already provides for free.");
});

scenario("LOG-3 two clones, merged", () => {
  const d = new Repo(); const ana = identity(d, "human", "id-ana"); const k = newKey(); bind(d, ana, k.id); const keys = new Map([[k.id, k]]);
  const s = { actor: { kind: "human", id: "id-ana" } };
  const a = new Repo(); const one = logged(a, s, k, () => a.create(s, { n: 1 })), two = logged(a, s, k, () => a.create(s, { n: 2 }));
  const clone = () => { const c = new Repo(a.revision, a.id); for (const i of a.instances.values()) c.instances.set(i.instanceId, structuredClone(i)); c.log = new Map(logOf(a)); return c; };
  const x = clone(), y = clone();
  logged(x, s, k, () => x.update(s, one.instanceId, { n: 10 }));                         // different instances: merges by union
  logged(y, s, k, () => y.update(s, two.instanceId, { n: 20 }));
  const m = clone(); m.instances.set(one.instanceId, x.instances.get(one.instanceId)); m.instances.set(two.instanceId, y.instances.get(two.instanceId));
  m.log = new Map([...logOf(x), ...logOf(y)]);
  assert.ok(verifyChain(m, d, keys, one.instanceId).ok && verifyChain(m, d, keys, two.instanceId).ok);
  logged(y, s, k, () => y.update(s, one.instanceId, { n: 11 }));                         // the same instance in both clones
  m.log = new Map([...logOf(x), ...logOf(y)]);
  assert.equal(verifyChain(m, d, keys, one.instanceId).why, "forked");
  finding("update log (signing profile)", "One file per entry, chained per instance, merges cleanly when clones change different instances. When two clones change the same instance the chain forks, and no one can sign the merged state on the two writers' behalf: whoever resolves the merge has to append an entry of their own naming both heads, so `prev` must allow more than one parent (as a git merge commit does). Today's save pass rebases and merges without a session, so it would need an actor and a key of its own to do that.");
});

scenario("LOG-4 the log travels where git history does not", () => {
  const d = new Repo(); const ana = identity(d, "human", "id-ana"); const k = newKey(); bind(d, ana, k.id); const keys = new Map([[k.id, k]]);
  const s = { actor: { kind: "human", id: "id-ana" } }; const r = new Repo();
  const rec = logged(r, s, k, () => r.create(s, { title: "kept" }));
  const copy = r.slice([rec.instanceId]); copy.log = new Map(logOf(r));                  // a re-identified copy, or an archive
  assert.ok(verifyChain(copy, d, keys, rec.instanceId).ok);                              // entries name the instance id, not the Address
  finding("update log × RFC-063 Change D", "Change D says a per-instance signature 'names the instance by its Address'. An Address includes the repository id, which a re-identifying copy changes, so such signatures would stop matching in every slice. The log entry in the model names the instance id and the hash of its state, and verifies in the copy. Change D should say a signature names the instance by its instance id and its state, not by Address.");
});

scenario("3P writing to a repository whose domain is someone else's", () => {
  const ours = new Repo(), theirs = new Repo(), repo = new Repo();           // our domain, their domain, their content repository
  const ana = identity(ours, "human", "id-ana"), claude = identity(ours, "ai", "id-claude", ["claude-code"]); actsFor(ours, claude, ana);
  const st = identity(theirs, "human", "id-their-steward", ["steward"]), stewardRole = theirs.create(steward, { type: "role", name: "steward" });
  theirs.relate(steward, { relationType: "com.semanticops.identity/holds-role", sourceInstanceId: st.instanceId, targetInstanceId: stewardRole.instanceId });
  // (b) We push from our own host: it stamps what we configured. SRS accepts it (ID-1); access is the git host's business.
  const session = { actor: { kind: "ai", id: "claude-code", onBehalfOf: { kind: "human", id: "id-ana" } } };
  const theirRec = repo.create({ actor: { kind: "human", id: "id-their-steward" } }, { title: "their record" });
  const ourRec = repo.create(session, { title: "our contribution" });
  repo.update(session, theirRec.instanceId, { title: "their record, corrected by us" });
  assert.equal(read(ours, ourRec.createdBy).delegation, "backed");            // our reading
  const t = read(theirs, ourRec.createdBy); assert.equal(t.actor, null); assert.equal(t.principal, null);   // theirs: no one they know
  assert.equal(theirRec.updatedBy.id, "claude-code");                         // and we are now their record's last writer
  // Their steward admits Ana afterwards: the earlier stamps resolve (read-time), the agent still does not.
  const m = identity(theirs, "human", "id-ana", [], "proposed"); affirm(theirs, m);
  const t2 = read(theirs, ourRec.createdBy); assert.equal(t2.principal, m); assert.equal(t2.actor, null); assert.equal(t2.delegation, "unbacked");
  // Write access is also the power to stamp anyone: nothing but a signing profile tells this from the steward's own write.
  const forged = repo.create({ actor: { kind: "human", id: "id-their-steward" } }, { title: "said to be theirs" });
  assert.equal(resolve(theirs, forged.createdBy).identity, st);
  finding("identity spec (Attribution) — write access", "With push access we choose our own stamps, so we can stamp the repository's steward as easily as ourselves, and resolution shows both as claimed (ID-2). Whether a contributor's stamp can be trusted depends on who ran the host that wrote it: through the owner's host (their srs-web or relay) the id is the one their sign-in issued and we cannot choose it; through our own host and a push it is whatever we configured. The spec says signing in happens at a host but not that the reader needs to know which host. A domain that takes pushes from others needs a signing profile, or it can believe only stamps its own hosts made.");
  // And if we can write to their DOMAIN repository, we can accept ourselves.
  const self = identity(theirs, "ai", "id-claude", ["claude-code"], "proposed");
  theirs.update(session, self.instanceId, { state: "active" });               // not the steward, but the write succeeds
  assert.equal(read(theirs, ourRec.createdBy).actor, self);                   // ...and resolution now counts it
  const acceptedBySteward = (rec) => { const who = resolve(theirs, rec.updatedBy ?? rec.createdBy).identity; return !!who && [...theirs.relations.values()].some((r) => r.relationType === "com.semanticops.identity/holds-role" && r.sourceInstanceId === who.instanceId && r.targetInstanceId === stewardRole.instanceId); };
  assert.equal(acceptedBySteward(self), false); assert.equal(acceptedBySteward(m), true);
  finding("identity spec (Governance) — who may affirm", "The spec says the steward affirms, and that 'whoever controls the domain repository is its steward'. So anyone with write access to a domain repository can set a record active, their own included, and resolution counts it. `updatedBy` (RFC-063 Ruling 2) now makes the check possible: a record counts as accepted only if the change that accepted it was made by an identity holding the steward role, read from the record's own stamp. That is a claim until signed, but it turns 'has write access' into 'visibly not the steward'. The spec should state it as a rule and show a record accepted by anyone else as not accepted.");
});

// ── A repository that splits (thought experiment, owner 2026-12-20). Not in any RFC. ──
// A container is promoted to the root of a new repository. Instance ids and the container id are kept;
// only the repository id is new. A relation crossing the cut stays with its source (the asserting
// instance, Invariant 16) and names the other end's repository. The parent keeps a stand-in record.
const cset = (repo) => (repo.containers ??= new Map());
// What stops a container from becoming a repository (owner ruling 2026-12-20: a split is possible only
// if no record is shared; not every container can split).
const anchorsOf = (repo) => (repo.anchors ??= new Map());
const splitBlockers = (parent, containerId) => {
  const moving = new Set(cset(parent).get(containerId)), anchor = anchorsOf(parent).get(containerId), out = new Set();
  if (containerId === parent.rootContainerId) out.add("is-root");
  for (const [cid, ms] of cset(parent)) if (cid !== containerId) for (const m of ms) if (moving.has(m)) {
    // The anchor exception (ruled 2026-12-20): the container's own anchor may be listed elsewhere, unless it also anchors what stays.
    if (m !== anchor) out.add("member-shared"); else if (anchorsOf(parent).get(cid) === m) out.add("anchor-shared");
  }
  return [...out];
};
// Instances in `moving` go from one repository to another with their ids. A relation crossing the cut
// stays with its source and names the other end's repository; an end that is now local loses its id.
function carry(from, to, moving) {
  for (const id of moving) { to.instances.set(id, from.instances.get(id)); from.instances.delete(id); }
  for (const [rid, r] of [...from.relations]) {
    const sF = from.foreign(r.sourceRepositoryId), tF = from.foreign(r.targetRepositoryId);
    const sM = !sF && moving.has(r.sourceInstanceId), tM = !tF && moving.has(r.targetInstanceId);
    if (!sM && !tM) continue;                                                       // untouched
    const localEnds = [sF, tF].filter((f) => !f).length;
    if (sM && tM || localEnds === 1) { from.relations.delete(rid); to.relations.set(rid, { ...r }); }             // moves whole
    else if (sM) { from.relations.delete(rid); to.relations.set(rid, { ...r, targetRepositoryId: from.id }); }    // source moved: the relation goes with it
    else from.relations.set(rid, { ...r, targetRepositoryId: to.id });                                            // target moved: it stays, pointing out
  }
  for (const r of to.relations.values()) for (const k of ["source", "target"])
    if (r[k + "RepositoryId"] === to.id || (r[k + "RepositoryId"] === from.id && moving.has(r[k + "InstanceId"]))) delete r[k + "RepositoryId"];
}
// Division in two steps, in this order. COPY makes the child, whole and valid, and changes nothing in
// the parent. CUT is one change to the parent: the moved records go, crossing relations are re-addressed,
// and one stand-in record takes the anchor's place wherever it was listed (or joins the root outline).
function splitCopy(parent, containerId) {
  const blockers = splitBlockers(parent, containerId); if (blockers.length) refuse(blockers[0]);
  const members = cset(parent).get(containerId), moving = new Set(members), ghost = new Repo(parent.revision, parent.id);
  for (const id of members) ghost.instances.set(id, parent.instances.get(id));
  for (const [rid, r] of parent.relations) if ((!parent.foreign(r.sourceRepositoryId) && moving.has(r.sourceInstanceId)) || (!parent.foreign(r.targetRepositoryId) && moving.has(r.targetInstanceId))) ghost.relations.set(rid, r);
  const child = new Repo(parent.revision); child.rootContainerId = containerId; cset(child).set(containerId, [...members]);
  const anchor = anchorsOf(parent).get(containerId); if (anchor) anchorsOf(child).set(containerId, anchor);
  carry(ghost, child, moving);                                                      // the same rule the cut applies, run on a copy
  for (const [rid, r] of [...child.relations]) if (!child.foreign(r.sourceRepositoryId) && !child.instances.has(r.sourceInstanceId)) child.relations.delete(rid);   // held by a source that stays
  return child;
}
function splitCut(parent, child) {
  const containerId = child.rootContainerId, anchor = anchorsOf(child).get(containerId), scratch = new Repo(parent.revision, child.id);
  carry(parent, scratch, new Set(cset(child).get(containerId)));
  cset(parent).delete(containerId); anchorsOf(parent).delete(containerId);
  const standIn = parent.create(steward, { type: "member-repository", repository_id: child.id, was_container: containerId, ...(anchor && { anchor }) });
  let placed = false;
  for (const ms of cset(parent).values()) if (anchor && ms.includes(anchor)) { ms[ms.indexOf(anchor)] = standIn.instanceId; placed = true; }
  if (!placed) cset(parent).get(parent.rootContainerId).push(standIn.instanceId);
  return standIn;
}
function split(parent, containerId) { const child = splitCopy(parent, containerId); return { child, standIn: splitCut(parent, child) }; }
function absorb(parent, child, standIn) {
  for (const i of child.instances.values()) parent.instances.set(i.instanceId, i);
  for (const repo of [parent, child]) for (const r of repo.relations.values()) {
    const c = { ...r };
    for (const k of ["sourceRepositoryId", "targetRepositoryId"]) if (c[k] === child.id || c[k] === parent.id) delete c[k];
    parent.relations.set(c.relationId, c);
  }
  cset(parent).set(child.rootContainerId, cset(child).get(child.rootContainerId));
  if (standIn.anchor) anchorsOf(parent).set(child.rootContainerId, standIn.anchor);
  parent.instances.delete(standIn.instanceId);
  for (const ms of cset(parent).values()) if (ms.includes(standIn.instanceId)) standIn.anchor ? ms[ms.indexOf(standIn.instanceId)] = standIn.anchor : ms.splice(ms.indexOf(standIn.instanceId), 1);
}

scenario("SPLIT a repository grows, splits by container, and is put back together", () => {
  const whole = new Repo(); whole.rootContainerId = uuid(); cset(whole).set(whole.rootContainerId, []);
  const mk = (cid, n) => { const ids = Array.from({ length: n }, () => whole.create(steward, {}).instanceId); cset(whole).set(cid, ids); return ids; };
  const [finance, building] = [uuid(), uuid()];
  const f = mk(finance, 3), b = mk(building, 3);
  const rel = (a, c) => whole.relate(steward, { relationType: "depends-on", sourceInstanceId: a, targetInstanceId: c }).rel;
  rel(f[0], f[1]); rel(b[0], b[1]); rel(f[2], b[2]); rel(b[0], f[0]);                // two inside, two crossing (one each way)
  const outsider = new Repo(); const o = outsider.create(steward, {});
  outsider.relate(steward, { relationType: "evidences", sourceInstanceId: o.instanceId, targetRepositoryId: whole.id, targetInstanceId: f[1] }, { boundary: new Map([[whole.id, whole]]) });
  const before = canon({ i: [...whole.instances.values()].sort((x, y) => x.instanceId.localeCompare(y.instanceId)), r: [...whole.relations.values()].sort((x, y) => x.relationId.localeCompare(y.relationId)) });
  const count = whole.relations.size;

  const { child: fin, standIn } = split(whole, finance);
  const bound = new Map([[whole.id, whole], [fin.id, fin]]);
  assert.deepEqual([...whole.validate(bound), ...fin.validate(bound)], []);          // both valid, every far end resolves
  assert.equal(whole.relations.size + fin.relations.size, count);                   // no relation is cut, unlike a slice
  assert.equal(fin.rootContainerId, finance);                                       // the container's id is the new repository's root
  assert.notEqual(fin.id, whole.id);
  assert.equal([...fin.instances.values()].every((i) => i.createdBy.id === "steward"), true);   // stamps travel
  // Someone else's link into a record that moved now names nothing where it points.
  assert.deepEqual(outsider.validate(bound).map((d) => d[1]), ["foreign-endpoint-unresolved"]);
  finding("split (thought experiment) — links from outside", "A split keeps every relation between the two halves, but a third repository's link into a record that moved still names the old repository, and finds nothing there. The old repository knows where the record went (its stand-in names the new repository and the container it was), so a resolver could follow that; nothing in RFC-049 or RFC-062 says it may. A split needs a 'moved to' fact that resolution can read, or every outside link breaks at each split.");

  // A record that belongs to two containers cannot go with one of them.
  const w2 = new Repo(); w2.rootContainerId = uuid(); const shared = w2.create(steward, {}).instanceId; const [c1, c2] = [uuid(), uuid()];
  cset(w2).set(w2.rootContainerId, []).set(c1, [shared]).set(c2, [shared]);
  refusedWith("member-shared", () => split(w2, c1));
  refusedWith("is-root", () => split(w2, w2.rootContainerId));
  finding("split — the prerequisite, measured", "Ruled 2026-12-20: a container may split only if none of its records is shared with a container that stays. Measured on the served repositories the same day, per container that leaves few candidates: srs-programme 4 of 166, srs-context 0 of 10, the spec 1 of 20, semanticops.com 5 of 14, muDemocracy 28 of 186. Two causes. A container's own anchor or identity record usually also sits in a listing container (155 of srs-programme's 975 shared records): excepting it, so the stand-in takes its place in the listing, gives 48 of 166. And one index container that lists other containers' records ties them into one group: taking groups of containers closed under sharing as the unit, srs-programme is 8 groups with one of 158 containers, muDemocracy 34 with one of 139, the spec 10, semanticops.com 13. A repository that wants to be able to split keeps its index by naming containers, not by sharing their records.");

  // Split the rest: what is left of the original is a list of repositories.
  const { child: bld, standIn: s2 } = split(whole, building);
  assert.deepEqual([...whole.instances.values()].map((i) => i.type), ["member-repository", "member-repository"]);
  assert.equal(whole.relations.size, 0);                                            // every crossing relation went with its source
  assert.deepEqual([...fin.validate(), ...bld.validate()], []);
  // The first child's link into what was still the parent now points at a record that left with the second.
  assert.deepEqual(fin.validate(new Map([[whole.id, whole], [fin.id, fin], [bld.id, bld]])).map((d) => d[1]), ["foreign-endpoint-unresolved"]);
  finding("split (thought experiment) — a second split", "The outside-link problem is not only about strangers. After a second split, the first child's link into the parent names a record that has since left with the second child. Every split would have to rewrite links held in every earlier child, which it may not be able to reach, or resolution must follow the parent's stand-in.");
  finding("split (thought experiment) — what remains", "After every content container has split off, the original repository holds one stand-in record per new repository and nothing else: the identity spec's `member-repository` records. A domain is what is left of a repository that split. Its repository id is the id the whole always had; each container's id is now a root container id.");

  absorb(whole, bld, s2); absorb(whole, fin, standIn);
  const after = canon({ i: [...whole.instances.values()].sort((x, y) => x.instanceId.localeCompare(y.instanceId)), r: [...whole.relations.values()].sort((x, y) => x.relationId.localeCompare(y.relationId)) });
  assert.equal(after, before);                                                      // split then absorb is the identity
  assert.deepEqual(outsider.validate(new Map([[whole.id, whole]])), []);            // and the outside link resolves again
});

// ---- A moved record: forwards ---------------------------------------------------------------
// A forward is a record in the repository a thing left, naming the repository it went to: an id, never
// a locator. A move keeps instance ids, so after a miss resolution asks each forwarded repository for
// the same instance id. The stand-in a split leaves is a forward for everything that was in the
// container; a single moved record leaves a forward that names its instance.
const forwardsOf = (repo, iid) => [...new Set([...repo.instances.values()].filter((i) => (i.type === "member-repository" || i.type === "moved-to") && (i.instance_id === undefined || i.instance_id === iid)).map((i) => i.repository_id))];
function move(from, to, iid) {
  carry(from, to, new Set([iid]));
  for (const ms of cset(from).values()) if (ms.includes(iid)) ms.splice(ms.indexOf(iid), 1);
  return from.create(steward, { type: "moved-to", repository_id: to.id, instance_id: iid });
}
// The resolver's own boundary decides what it may ask. Outcomes: found (hops = repositories passed
// through), moved-unreachable (candidates = ids it would have to add), moved-ambiguous, target-not-found.
function locate(boundary, repoId, iid, { maxHops = 4 } = {}) {
  if (!boundary.has(repoId)) return { outcome: "not-in-boundary", lookups: 0 };
  const seen = new Set(), unreachable = new Set(), found = []; let lookups = 0, limited = false;
  const go = (rid, hops) => {
    if (seen.has(rid)) return; seen.add(rid);
    const repo = boundary.get(rid);
    if (!repo) { unreachable.add(rid); return; }
    lookups++;
    if (repo.instances.has(iid)) { found.push({ repositoryId: rid, hops }); return; }
    if (hops.length >= maxHops) { limited = true; return; }
    for (const next of forwardsOf(repo, iid)) go(next, [...hops, rid]);
  };
  go(repoId, []);
  if (found.length > 1) return { outcome: "moved-ambiguous", candidates: found.map((f) => f.repositoryId), lookups };
  if (found.length) return { outcome: "found", ...found[0], lookups };
  if (unreachable.size) return { outcome: "moved-unreachable", candidates: [...unreachable], lookups };
  return { outcome: limited ? "forward-limit" : "target-not-found", lookups };
}
// What a host answers for an address in a repository it serves. "moved": its own records, or where to
// look next. "proxy": it follows the forwards itself, with ITS boundary, and hands the record back.
function serve(host, hostBoundary, iid, mode) {
  if (host.instances.has(iid)) return { record: host.instances.get(iid) };
  if (mode === "moved") return { moved: forwardsOf(host, iid) };
  const r = locate(hostBoundary, host.id, iid);
  return r.outcome === "found" ? { record: hostBoundary.get(r.repositoryId).instances.get(iid), from: r.repositoryId } : { moved: [] };
}

scenario("MOVED a link follows a record through a split, a second move, and back", () => {
  const whole = new Repo(); whole.rootContainerId = uuid(); cset(whole).set(whole.rootContainerId, []);
  const mk = (cid, n) => { const ids = Array.from({ length: n }, () => whole.create(steward, {}).instanceId); cset(whole).set(cid, ids); return ids; };
  const [finance, building] = [uuid(), uuid()]; const f = mk(finance, 3), b = mk(building, 3);
  const outsider = new Repo(); const o = outsider.create(steward, {});
  const link = outsider.relate(steward, { relationType: "evidences", sourceInstanceId: o.instanceId, targetRepositoryId: whole.id, targetInstanceId: f[1] }, { boundary: new Map([[whole.id, whole]]) }).rel;

  const { child: fin, standIn } = split(whole, finance);
  const all = new Map([[whole.id, whole], [fin.id, fin], [outsider.id, outsider]]);
  assert.deepEqual(locate(all, whole.id, f[1]), { outcome: "found", repositoryId: fin.id, hops: [whole.id], lookups: 2 });
  // The new repository is not in the resolver's boundary: it learns an id, not a place.
  assert.deepEqual(locate(new Map([[whole.id, whole]]), whole.id, f[1]), { outcome: "moved-unreachable", candidates: [fin.id], lookups: 1 });
  finding("forward — what it carries", "A forward that names a repository id and no locator fits RFC-049 [R2] (a repository carries no locators) and keeps reach in the operator's hands: resolution through a forward into a repository outside the boundary ends with the id to add, which is the 'signal for it' step for an on-demand repository as well. A forward is new only in that one repository's content now changes how an address in it resolves.");

  // A second move, of one record, out of the child: two hops.
  const archive = new Repo(); move(fin, archive, f[1]); all.set(archive.id, archive);
  assert.deepEqual(locate(all, whole.id, f[1]), { outcome: "found", repositoryId: archive.id, hops: [whole.id, fin.id], lookups: 3 });
  assert.deepEqual(cset(fin).get(finance).includes(f[1]), false);
  finding("forward — one record", "Moving one record out of a container cuts its membership there, the same cut a split refuses. The model drops the entry. The alternative is to leave the forward in the outline at the record's place, so the document keeps its shape and shows 'moved'; that makes a forward a thing a Composition has to know how to render.");

  // A second split: a miss now asks every forward, because a stand-in does not say which records it covers.
  split(whole, building);
  const missing = uuid();
  assert.equal(locate(all, whole.id, missing).outcome, "moved-unreachable");          // the second child is not in this boundary
  const { lookups } = locate(new Map([...all, ...[...whole.instances.values()].map((i) => [i.repository_id, new Repo()])].filter(([k]) => k)), whole.id, missing);
  assert.equal(lookups, 3);
  finding("forward — cost and certainty", "A split's stand-in covers a whole container without listing its records, so the parent stays small (one record per split, where a forward per record would leave thousands). The price: a miss asks every forwarded repository (one lookup each, more through chains), and 'never existed' cannot be told from 'moved' until all of them answer. With one of them offline the honest answer is 'moved, perhaps to one of these ids', never 'not found'. A hop limit and a visited set are needed: split, absorb and split again makes loops.");

  // Healing: the link's holder rewrites its own relation to the address found. One lookup from then on.
  const at = locate(all, link.targetRepositoryId, link.targetInstanceId);
  link.targetRepositoryId = at.repositoryId;
  assert.deepEqual(outsider.validate(all), []);
  assert.equal(locate(all, link.targetRepositoryId, link.targetInstanceId).lookups, 1);
  // Writing a new link to the old address: today's rule refuses; following the forward gives the address to write.
  refusedWith("target-not-found", () => outsider.relate(steward, { relationType: "evidences", sourceInstanceId: o.instanceId, targetRepositoryId: whole.id, targetInstanceId: f[0] }, { boundary: all }));
  assert.equal(locate(all, whole.id, f[0]).repositoryId, fin.id);
  finding("RFC-062 [R4][R6] — a moved far end", "With a forward in place the two rules have a third answer to give. The validator's `foreign-endpoint-unresolved` becomes 'resolves elsewhere' (info, with the address found), and the creating operation, which refuses `target-not-found` today, can refuse with the new address or write the new address. Rewriting a stored link is a change to a relation and belongs to its holder: resolution may follow a forward on every read, but healing should be an act the holder's tool performs and shows, not a side effect of reading.");

  // The two ways a host can answer. The caller's boundary holds only the parent.
  const callerSees = new Map([[whole.id, whole]]);
  assert.deepEqual(serve(whole, all, f[0], "moved"), { moved: forwardsOf(whole, f[0]) });
  assert.equal(locate(callerSees, whole.id, f[0]).outcome, "moved-unreachable");
  const proxied = serve(whole, all, f[0], "proxy");
  assert.equal(proxied.record.instanceId, f[0]); assert.equal(proxied.from, fin.id);
  assert.equal(callerSees.has(proxied.from), false);
  finding("forward — proxy or 'moved'", "Both answers work, and they differ in whose boundary decides. 'Moved' leaves the next step to the caller: its registry must hold the new repository. A proxying host reads with its own boundary and hands back a record from a repository the caller never registered, so the caller's registry no longer says what it reads; that is the host's to offer for repositories it serves (a relay that fronts both halves of a split), and wrong for one it merely can reach. Either way the answer should say which repository the record came from: a fully silent proxy leaves every link pointing at the old address for ever, and the old repository can never be retired.");

  // A forward is the old repository's word. Two forwards for one record, or a false one.
  const evil = new Repo(); evil.instances.set(f[0], { instanceId: f[0], forged: true }); all.set(evil.id, evil);
  whole.create(steward, { type: "moved-to", repository_id: evil.id, instance_id: f[0] });
  assert.equal(locate(all, whole.id, f[0]).outcome, "moved-ambiguous");               // never first-wins
  whole.instances.delete(standIn.instanceId);
  assert.equal(locate(all, whole.id, f[0]).repositoryId, evil.id);                    // only the false one left: followed
  all.delete(evil.id);
  assert.equal(locate(all, whole.id, f[0]).outcome, "moved-unreachable");             // unless the resolver never registered it
  finding("forward — trust", "A forward is testimony by the repository the link already names, so following it trusts nobody new: whoever controls that repository could always have changed the record in place. What a forward adds is reach into a second repository, and the resolver's boundary is the guard: a forward into an unregistered repository gives an id to consider, never a read. Two forwarded repositories that both hold the id must be reported as ambiguous, not settled by order.");

  // Loops end.
  const p = new Repo(), q = new Repo();
  p.create(steward, { type: "member-repository", repository_id: q.id }); q.create(steward, { type: "member-repository", repository_id: p.id });
  assert.equal(locate(new Map([[p.id, p], [q.id, q]]), p.id, missing).outcome, "target-not-found");
  finding("forward — how long it lasts", "A forward lives in the repository that was left, so it lasts as long as that repository is served. Merging a child back needs the same forward the other way, kept in a child that is otherwise empty, and deleting the old repository breaks every link not yet healed. The one place that outlives a repository is the operator's registry (an entry saying 'this id is now served as that id'); that would be a registry rule beside on-demand (srs#1110), and nothing proposes it yet.");
});

// ---- A hostile home: what a domain does with its home's revocations --------------------------
// Four policies for one recognition. `issuer` says on whose word this domain holds a binding:
// "host" = its own sign-in saw it, "home" = accepted from the home.
function applyHome(domain, boundary, policy, learnedAt = now()) {
  for (const d of homeDiff(domain, boundary)) for (const [id, at] of d.revoked) {
    const b = binding(domain, d.mine, id);
    if (policy === "propose" || (policy === "own-word" && b.issuer !== "home")) continue;
    b.revoked_at = policy === "marked" ? learnedAt : at;                              // marked: never earlier than this domain learned of it
    if (policy === "marked") { b.revoked_by = "home"; b.home_says_since = at; }
  }
}
const reinstateHome = (domain) => [...domain.instances.values()].filter((i) => i.type === "binding" && i.revoked_by === "home").map((b) => { delete b.revoked_at; delete b.revoked_by; }).length;

scenario("HOME a hostile home, four policies for its revocations", () => {
  const run = (policy) => {
    const home = new Repo(), lth = new Repo(), content = new Repo(), bd = new Map([[home.id, home]]);
    const h = identity(home, "human", "id-ana", ["github:1001", "ssh:laptop"]);
    const m = identity(lth, "human", "id-ana", ["github:1001"], "proposed"); bind(lth, m, "ssh:laptop", "home", "accepted from the home");
    homedAt(lth, m, home, h, bd); affirm(lth, m);
    const write = (id) => { const i = content.create({ actor: { kind: "human", id } }, {}); return resolve(lth, i.createdBy, i.createdAt).revokedBinding ?? "clean"; };
    const past = content.create({ actor: { kind: "human", id: "github:1001" } }, {});
    const out = {};
    revoke(home, h, "ssh:laptop"); applyHome(lth, bd, policy);                        // honest: a laptop was stolen
    out.stolenKeyStopped = write("ssh:laptop") === "made-after-revocation";
    revoke(home, h, "github:1001", 0); applyHome(lth, bd, policy);                    // hostile: revoke the sign-in, backdated to the start
    out.memberSilenced = write("github:1001") !== "clean";
    out.pastDisowned = resolve(lth, past.createdBy, past.createdAt).revokedBinding === "made-after-revocation";
    bind(home, h, "github:6666"); applyHome(lth, bd, policy);                         // hostile: an impostor's sign-in
    out.impostorAccepted = resolve(lth, { kind: "human", id: "github:6666" }).identity !== null;
    out.oneActUndoes = reinstateHome(lth) > 0 && write("github:1001") === "clean";    // withdraw the home's word in one act
    return out;
  };
  const t = Object.fromEntries(["apply", "propose", "own-word", "marked"].map((p) => [p, run(p)]));
  assert.deepEqual(t.apply,      { stolenKeyStopped: true,  memberSilenced: true,  pastDisowned: true,  impostorAccepted: false, oneActUndoes: false });
  assert.deepEqual(t.propose,    { stolenKeyStopped: false, memberSilenced: false, pastDisowned: false, impostorAccepted: false, oneActUndoes: false });
  assert.deepEqual(t["own-word"], { stolenKeyStopped: true,  memberSilenced: false, pastDisowned: false, impostorAccepted: false, oneActUndoes: false });
  assert.deepEqual(t.marked,     { stolenKeyStopped: true,  memberSilenced: true,  pastDisowned: false, impostorAccepted: false, oneActUndoes: true });
  finding("identity spec (Recognising another domain) — a backdated revocation", "The spec applies a home's revocation with the home's own time. A hostile home that dates the revocation to the beginning makes every past write by the member read 'made after revocation' in every domain that recognises it: the past does not keep its author after all. A domain should apply a home's revocation from the moment it learned of it and keep the home's earlier date as a claim beside it.");
  finding("identity spec (Recognising another domain) — the four policies", "No policy removes the hostile home; they move the cost. APPLY (today's text): a stolen key stops everywhere at once, but the home can silence a member and disown their past, and each revocation is undone one by one. PROPOSE (nothing applies until a steward accepts): the home can do nothing, and neither can an honest home, so a stolen key stays good in every domain until each steward acts; the common case pays for the rare one. OWN-WORD (a home revokes only bindings this domain accepted on the home's word; a sign-in the domain's own host saw is the domain's): the home cannot silence a member who signs in here directly, but an honest warning about that same sign-in also waits for the steward. MARKED (apply at once, from the time learned, recorded as 'on the home's word'): a stolen key stops at once, the past keeps its author, the silencing is visible as the home's doing, and one act by the steward (withdraw that home's word, which is also what ending recognition or accepting a home move does) lifts all of it. In no policy does an impostor's sign-in get in; that needs the separate opt-in to trust a home's additions.");
  finding("identity spec — what only signing fixes", "Every policy leaves the last step to each domain's steward, reached outside the system. The standards that remove that step give the person a control key the host does not hold: did:plc keeps priority-ordered rotation keys apart from signing keys, and a higher key can undo a lower key's change within 72 hours; atproto recovers from a lost or hostile host only with such a user-held key. The equivalent here is a binding marked as the member's own control, whose signed word outranks the home's about that identity. It needs a signing profile, so it waits with signing; MARKED is what can be done without one.");
});

scenario("SEAM a split with a listed anchor, and writers who had not heard", () => {
  const whole = new Repo(); whole.rootContainerId = uuid(); const [index, finance] = [uuid(), uuid()];
  const mkI = () => whole.create(steward, {}).instanceId;
  const idx = mkI(), anchor = mkI(), f1 = mkI(), f2 = mkI(), stays = mkI();
  cset(whole).set(whole.rootContainerId, [idx]).set(index, [idx, anchor, stays]).set(finance, [anchor, f1, f2]);
  anchorsOf(whole).set(index, idx).set(finance, anchor);
  whole.relate(steward, { relationType: "depends-on", sourceInstanceId: stays, targetInstanceId: anchor });
  const shape = () => canon({ i: [...whole.instances.keys()].sort(), r: [...whole.relations.values()].sort((x, y) => x.relationId.localeCompare(y.relationId)), c: [...cset(whole)].sort(), a: [...anchorsOf(whole)].sort() });
  const before = shape();
  assert.deepEqual(splitBlockers(whole, finance), []);                              // the anchor is listed in the index: allowed
  cset(whole).get(index).push(f1); assert.deepEqual(splitBlockers(whole, finance), ["member-shared"]); cset(whole).get(index).pop();
  assert.deepEqual(splitBlockers(whole, index), ["member-shared"]);                // the index lists another container's anchor: it cannot leave
  anchorsOf(whole).set(index, anchor); assert.deepEqual(splitBlockers(whole, finance), ["anchor-shared"]); anchorsOf(whole).set(index, idx);   // an anchor that also anchors what stays

  // A clone taken before the split, whose writer goes on working.
  const fork = new Repo(whole.revision, whole.id);
  fork.instances = structuredClone(whole.instances); fork.relations = structuredClone(whole.relations); fork.containers = structuredClone(whole.containers);
  const base = structuredClone(whole.instances);
  fork.update(steward, f1, { text: "edited late" });
  const lateRel = fork.relate(steward, { relationType: "depends-on", sourceInstanceId: stays, targetInstanceId: f2 }).rel;
  const lateRec = fork.create(steward, {}); cset(fork).get(finance).push(lateRec.instanceId);
  const lateList = fork.create(steward, {}); cset(fork).get(index).push(lateList.instanceId);            // unrelated work: must merge cleanly

  // COPY: the parent is untouched, and the same ids exist at two addresses for a while.
  const child = splitCopy(whole, finance);
  assert.equal(shape(), before); assert.deepEqual(child.validate(), []);
  const both = new Map([[whole.id, whole], [child.id, child]]);
  assert.deepEqual(locate(both, whole.id, f1), { outcome: "found", repositoryId: whole.id, hops: [], lookups: 1 });   // no ambiguity: the parent still answers
  // CUT.
  const standIn = splitCut(whole, child);
  assert.deepEqual(cset(whole).get(index), [idx, standIn.instanceId, stays]);       // the stand-in sits where the anchor was
  assert.deepEqual([...whole.validate(both), ...child.validate(both)], []);
  assert.equal(locate(both, whole.id, anchor).repositoryId, child.id);              // a link to the anchor follows the stand-in

  // The late writer's clone is merged, file by file, the way git would.
  const conflicts = [], strays = [];
  for (const [id, i] of fork.instances) {
    if (whole.instances.has(id) || child.instances.has(id) && same(i, base.get(id))) continue;
    if (base.has(id)) conflicts.push(id); else whole.instances.set(id, i);          // changed there, deleted here: git stops
  }
  for (const [id, r] of fork.relations) if (!whole.relations.has(id) && !child.relations.has(id)) whole.relations.set(id, r);
  for (const [cid, ms] of cset(fork)) for (const m of ms) if (!base.has(m)) cset(whole).has(cid) ? cset(whole).get(cid).push(m) : strays.push(m);
  assert.deepEqual(conflicts, [f1]);                                                // the late edit: a modify/delete conflict
  assert.deepEqual(strays, [lateRec.instanceId]);                                   // the late member: an entry for a container that is gone
  assert.deepEqual(whole.validate(both).map((d) => d[1]), ["dangling-endpoint"]);   // the late relation: an error on the next validate
  assert.equal(cset(whole).get(index).includes(lateList.instanceId), true);         // unrelated work merged
  // Each is repaired with what the stand-in already says.
  Object.assign(whole.relations.get(lateRel.relationId), { targetRepositoryId: locate(both, whole.id, f2).repositoryId });
  assert.deepEqual(whole.validate(both), []);
  finding("split — the stand-in", "Nothing special is needed. The stand-in is an ordinary record of an ordinary type, with a new id, holding the new repository's id, the container that became its root, and the anchor it replaced. It takes the anchor's entry in the listing by an ordinary member swap, it is rendered by its type's view like any member, and it is found as a forward because of its type, not its place. Giving it the anchor's own id was the tempting shortcut and the one that would need a special case: the old address would then resolve to the stub, and every reader would have to know a stub when it sees one. The anchor exception itself is a rule about when a split is allowed, not a new kind of relation or membership.");
  finding("split — races", "Order is the one hard rule: COPY first (the child exists, complete and valid, and the parent is untouched), then CUT as one change to the parent that removes the records, re-addresses crossing relations and places the stand-in. In between the same ids exist at two addresses, which is a slice and harms nothing; the parent still answers for them. The other order loses data if it stops halfway. Writers who had not heard are not lost silently: a late edit to a moved record is a modify/delete conflict, a late relation to one is `dangling-endpoint` on the next validate, a late member of the container is an entry with no container, and unrelated work merges. All three are repaired from the stand-in. The one thing no check catches is an edit made to the child's copy between COPY and CUT while the parent's original is also edited: two repositories, no merge, the parent's edit is deleted by the cut. So the seam needs a moment when the container stops taking writes, and that is an operating step (finish the save pass, then cut), not a stored state.");

  absorb(whole, child, standIn);
  for (const id of [lateRec.instanceId, lateList.instanceId]) { whole.instances.delete(id); const ms = cset(whole).get(index); if (ms.includes(id)) ms.splice(ms.indexOf(id), 1); }
  whole.relations.delete(lateRel.relationId);
  assert.equal(shape(), before);                                                    // and it goes back together, anchor in its place
});

let failed = 0;
for (const [name, fn] of scenarios) {
  try { fn(); console.log(`ok    ${name}`); } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${e.message}`); }
}
console.log(`\n${scenarios.length - failed}/${scenarios.length} scenarios consistent with the texts; ${findings.length} findings:\n`);
findings.forEach((f, i) => console.log(`${i + 1}. [${f.against}] ${f.text}\n`));
process.exit(failed ? 1 : 0);
