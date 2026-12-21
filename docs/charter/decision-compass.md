# The Decision Compass

<!-- srs-charter-ids:v1
The charter-class decision records this compass is bound to. check-decision-compass-drift.mjs
enforces bidirectional presence: every id below must resolve to srs/records/tier-2/rfc-decision-
<id>.json, and every id below must appear (as `rfc-decision-<id>`) somewhere in this file's body.
Adding a charter-class ruling: add its id here AND write the section that cites it, in the same
change — the guard fails on either half done alone.
cce3c00e 9ee14517 7caca3a1 8f5aca2c b9d7096e 0750c62f 4431046e 0118e938 e99a9437
c8704763 2a1e1590 53635966 628cf6c4 16b20c56 5f8204bc 8948e43f 1e7c0c8e c20fcff8
b2ff7c91 8cb73c61 55267714 b8f16d46 093f995d ff8d06ee 2ac33212 2e627ab1 5dda6635
-->

The charter's ambient surface — one hop from every session start, for the rule the charter itself
states: *"a rule stated once, remaining sites silent"* is the drift shape the 2026-08-21 audit
found. This page is a **pointer surface, not a fork**: it states each preference in one or two
sentences and cites the `rfc-decision-…` record that rules it. The record is canonical; read it
before relying on a boundary clause, a rationale, or an exception. Nothing below is inlined that a
record already carries in full (evidence, alternatives considered, accepted costs) — see
[Background reading](#background-reading) on why the page stays this thin.

**Every new RFC and decision names its cell** (`rfc-decision-cce3c00e`) and, since 2026-08-23, its
**decision mode** (`rfc-decision-7caca3a1`) — see [Two review tests](#two-review-tests) and
[Decision modes](#decision-modes) below.

## The Pattern Grid

`rfc-decision-cce3c00e` — a 3×4 matrix: four **elements** (Fire — action/change; Earth —
structure/data; Air — information/process/standards; Water — relation/connection/attribution/trust)
crossed with three **levels** (Individual, Relational, Systemic), yielding twelve zodiac-anchored
cells. Reading the levels top-to-bottom and the elements Fire→Earth→Air→Water left-to-right
reproduces the zodiac in canonical order; modality is constant on the diagonals — **Cardinal**
(where authority is anchored), **Fixed** (the stability core), **Mutable** (where change is legal).

| | Fire | Earth | Air | Water |
|---|---|---|---|---|
| **Individual** | ♈ Versioning (Cardinal) | ♉ Identity (Fixed) | ♊ Description (Mutable) | ♋ Attribution (Cardinal) |
| **Relational** | ♌ Succession (Fixed) | ♍ Containment (Mutable) | ♎ Reference (Cardinal) | ♏ Assertion (Fixed) |
| **Systemic** | ♐ Governance (Mutable) | ♑ Repository (Cardinal) | ♒ Conformance (Fixed) | ♓ Portability (Mutable) |

Opposite cells (six apart in reading order) form the six axes below. Diagonal reading gives the
Cardinal set {Versioning, Attribution, Reference, Repository}, the Fixed set {Identity, Succession,
Assertion, Conformance — attested as the stability core in `rfc-decision-8f5aca2c`'s balance
snapshot}, and the Mutable set {Description, Containment, Governance, Portability}.

## Six axis preferences

Default pole, plus the boundary clause that names when the other pole governs instead. Kind:
**default** (the preferred pole) / **rule** (the condition that overrides or precommits it) — see
[Kind tagging](#kind-tagging-and-the-observability-pressure-audit).

| Axis | Default pole (kind: default) | Boundary clause (kind: rule) | Ratified in |
|---|---|---|---|
| 1–7 Versioning↔Reference | Semantic Integrity over Practical Expression | Moves toward Practical Expression when established meaning stays recoverable and a bounded presentation, authoring, diagnostic or review need would otherwise make correct information unusable (`mechanism-6c75ed59`) | `rfc-decision-cce3c00e`, `rfc-decision-c8704763` |
| 2–8 Identity↔Assertion | Evolution over Continuity | Phase-bound: precommitted to flip to Continuity at the first full public release | `rfc-decision-cce3c00e`, `rfc-decision-2a1e1590`, `rfc-decision-53635966` |
| 3–9 Description↔Governance | Shared Coherence over Local Autonomy | Moves toward Local Autonomy when a concern is genuinely presentation-owned, extension-owned, repository-local or implementation-private; local variation stays behind an explicit boundary (`mechanism-b77c2117`) | `rfc-decision-cce3c00e`, `rfc-decision-628cf6c4` |
| 4–10 Attribution↔Repository | Office over Testimony (mythic register: Athena over Aphrodite) | Testimony fills gaps, never contradicts authority, and is promoted into office only by verification | `rfc-decision-cce3c00e`, `rfc-decision-16b20c56` |
| 5–11 Succession↔Conformance | Reliability over Renewal | Standing contracts hold; renewal only as explicit supersession at a declared boundary | `rfc-decision-cce3c00e`, `rfc-decision-5f8204bc`, `rfc-decision-1e7c0c8e` |
| 6–12 Containment↔Portability | Portability over Possession | A capability that exists only in place is captivity; the exception delegates to axis 3–9's explicit-local boundary | `rfc-decision-cce3c00e`, `rfc-decision-8948e43f` |

## Twelve cell preferences

This-over-that, one line each (kind: **default**). Full principle and machinery: the cited record.

| Cell | This over that | Cites |
|---|---|---|
| Versioning | increment over edit | `rfc-decision-cce3c00e`, `rfc-decision-2a1e1590` |
| Identity | identifier over label (outputs too) | `rfc-decision-cce3c00e`, `rfc-decision-53635966`, `rfc-decision-b2ff7c91` |
| Description | one name over many | `rfc-decision-cce3c00e`, `rfc-decision-628cf6c4` |
| Attribution | stated over assumed | `rfc-decision-cce3c00e`, `rfc-decision-16b20c56` |
| Succession | successor over overwrite | `rfc-decision-cce3c00e` |
| Containment | declaration over location | `rfc-decision-cce3c00e`, `rfc-decision-8948e43f` |
| Reference | declared strength over convenient reach | `rfc-decision-cce3c00e`, `rfc-decision-c8704763` |
| Assertion | statement over side-effect | `rfc-decision-cce3c00e` |
| Governance | migration over drift | `rfc-decision-cce3c00e` |
| Repository | catalog over circumstance | `rfc-decision-cce3c00e` |
| Conformance | one way over many | `rfc-decision-cce3c00e` |
| Portability | preserve over recognize | `rfc-decision-cce3c00e`, `rfc-decision-8948e43f` |

## Four column principles

Each matures Individual → Relational → Systemic (kind: **rule**). `rfc-decision-cce3c00e`:

- **Fire** — change preserves what it replaces.
- **Earth** — structure is declared, never inferred; **identity conflicts are fatal**, never
  resolved by precedence.
- **Air** — meaning is stated once and validated against its statement; **informational conflicts
  resolve by declared authority** — the hint loses, visibly.
- **Water** — connection is explicit and carried, never implied or dropped.

The Earth/Air conflict-rule distinction above *is* the charter's conflict-resolution rule (RFC-038
[R12], Invariant 28): an Earth-plane (identity) conflict is fatal and unrecoverable; an Air-plane
(informational) conflict resolves downward to the declared authority instead of failing closed.
Confusing the two — silently preferring one hint over another where an identity clash needs to be
fatal, or hard-failing where a declared authority should simply win — is the column-coherence
violation this rule exists to catch.

## Six layer rules, three planes

`rfc-decision-9ee14517` — a companion register to the grid: where the grid locates concerns by
element and level, the layer rules govern **stacking** — what sits on what, what may know about
what (kind: **rule**).

- **MEANING** (what things are): substrate → definitions → instances.
- **EXPRESSION** (how meaning is shown): selection → composition → presentation → projection.
- **OPERATION** (who does what): core service → adapters (CLI, WASM, MCP) → clients.

1. **One home** — every construct names its plane and layer; a concern expressed in two layers is
   drift by definition.
2. **Consume, don't clone** — an upper layer references a lower layer's constructs through the
   reference taxonomy; it never re-implements a lower-layer mechanism.
3. **Expression never alters meaning** — nothing in selection, composition, presentation, or
   projection may change validity, identity, state, or relations.
4. **A construct has one layer; a crossing is a stated goal, never an option** — a construct's
   schema carries only its own layer's data. A layer carries another layer's data only for a
   specific, named goal that cannot be met within one layer; that goal is stated in the decision
   that introduces the crossing, the crossing is declared where it occurs, and conflicts resolve
   downward, visibly. Absent a stated goal the layer test fails and the proposal is re-drawn inside
   one layer (refined by `rfc-decision-0118e938`). Identity conflicts remain fatal per the Earth
   rule — they are not crossings.
5. **Every layer stands alone below** — a layer must be complete and valid with every layer above
   it absent (the spec without any implementation, records without any view, ...).
6. **Behavior needs a contract** — an affordance enters the standard only with enforcement
   semantics; until then it is application-private behind axis 3–9's explicit-local boundary.

## Two review tests

Asked of every proposal, alongside naming its cell and mode (kind: **test**):

1. **Cell check** (`rfc-decision-cce3c00e`) — which cell does this land in? Does it contradict the
   cell's preference? If it lands in no cell, that is a finding against the grid, resolved by
   refining the grid — never by ignoring the proposal.
2. **Layer test** (`rfc-decision-9ee14517`) — which layer owns this? Does it consume or clone
   downward? Can the layer below it still stand alone? Look the owner up in
   [The source-of-truth map](#the-source-of-truth-map).

## The level test

`rfc-decision-c20fcff8` — the placement test, asked of every normative statement alongside the
[cell check and the layer test](#two-review-tests) (kind: **test**). A normative statement belongs
in the spec only if some repository can **declare** it through SRS machinery and some
implementation can **check** it. If it can only be obeyed, it is an authoring or governance rule
and lives at that level — `docs/style/spec-language-guide.md` for how this repository writes the
spec, this page for how the standard governs itself.

The test generalises `rfc-decision-1e7c0c8e`, which ruled it for one clause of one record: *"A
generic tool defines what is possible, not what every corpus must do with it."* The principle was
never clause-specific; only its application was.

A rule that fails the test has **three** dispositions. It is **relocated** to the level that owns
it, keeping its force over this repository and losing its false claim over every other; or
**retired**, where a declarable construct already does its work; or **held**. Held means the rule
stays in the spec unenforced because it is a mechanism we intend to build — and the change that
holds it names the machinery that would carry it and the issue that owes it. **A held rule is a
debt with a named payer, never an exemption**; if the machinery is declined it falls back to
relocation or retirement. Without hold the test would read as a demolition order, which is not
what is ruled.

This is **not** the two-tier boundary `rfc-decision-43249f53` rejected as a drift seam. That
refused two tiers *of one mechanism*, where authors drift across the line case by case. Here there
is one mechanism — SRS's declarable, checkable machinery — and, in a different repository's scope,
one document-authoring convention that no SRS implementation reads. A mechanism and a house style
do not compete for the same job. The one place they could blur is a held rule, which is why a hold
must name its machinery and its issue: the blur gets an end date instead of a habit.

## Reading the grid

Eight rules for reading the grid, ruled by the owner on 2026-11-29, one record each. Each refines
`rfc-decision-cce3c00e`; none changes a cell name or a preference. The cell-by-cell placements of
the 2026-11-29 inventories are a first reading and are **not** adopted by any of them.

- **Three levels** (`rfc-decision-8cb73c61`, kind: **rule**) — an axis is read at three levels: the
  axis, its two poles, and the motion between them (which pole governs by default, and when the
  other does). Some properties belong to the axis, not to either pole.
- **Three axes in two contexts** (`rfc-decision-55267714`, kind: **rule**) — opposite cells share a
  modality, so the six axes are three: Cardinal (1–7, 4–10), Fixed (5–11, 2–8) and Mutable (3–9,
  6–12), each once on the Fire–Air diagonal and once on the Earth–Water diagonal.
- **Neighbours** (`rfc-decision-b8f16d46`, kind: **rule**) — the main boundary of a cell is with the
  cells next to it in the sequence. Neighbours of other kinds (same element, same modality, same
  level, the opposite cell) are named as that kind. Blurry placements are expected: place
  relatively, record a confidence and the neighbour, revisit.
- **The axis test** (`rfc-decision-093f995d`, kind: **test**) — a third test asked of every
  proposal, beside the [cell check and the layer test](#two-review-tests): does this property belong
  to a pole, to the object that sits between two poles (an outline entry, a relation, a document
  part, a field row), or to the motion?
- **The same-form check** (`rfc-decision-ff8d06ee`, kind: **test**) — a capability has one
  definition, and the same form at every level where it appears.
- **The reversal rule** (`rfc-decision-2ac33212`, kind: **rule**) — a nested level may take the
  opposite pole from the level that holds it when a decision states it, gives the test for what it
  covers, and names its consequence. The reversal stops the outer level's machinery at that
  boundary; what crosses the boundary keeps the outer level's contract. A difference with no such
  decision is an accident, to be corrected or ruled. Three standing decisions already do this
  (`rfc-decision-5f8204bc`, `rfc-decision-2e0cd70a`, `rfc-decision-1e7c0c8e`);
  `rfc-decision-2a1e1590` is the one with an exact test.
- **The system before the part** (`rfc-decision-2e627ab1`, kind: **rule**) — when several features
  turn out to serve one goal, they are replaced by one way.
- **A graph, not a tree** (`rfc-decision-5dda6635`, kind: **rule**) — the system is a graph; a tree
  is a representation fitted to an export or a menu.

## The source-of-truth map

What the [layer test](#two-review-tests)'s first question — *which layer owns this?* — is looked up
in. Rows are grouped by the three planes of `rfc-decision-9ee14517`; each names a kind of meaning,
its **one home** (rule 1), and what consumes it. Like the rest of this page it **cites homes and
never restates what they hold**: where a row and its home disagree, the home is right and the row is
the bug. New meaning gets a row here in the change that creates it.

**MEANING** — substrate → definitions → instances.

| Kind of meaning | Home | Consumed by |
|---|---|---|
| Schema substrate (the frozen seed) | `docs/schema/2.0/*.json` — the bootstrap fixed point, loaded as committed | the emitter's byte closure; `check-schema-regenerate-drift`, `check-ledger-completeness`; the `srs-rust`/`srs-vscode` read-only mirrors. Authorship flip: #260 |
| Field, Type, view, lifecycle and relation-type definitions | `srs/package/**` | every Record's `typeId@typeVersion`; the `validate-package` entry in `scripts/checks.json` |
| Normative spec content | `srs/records/**` | `scripts/publish-spec.mjs`; the pinned `srs` CLI; every RFC fold |
| Invariants | `srs/records/invariants/` only — placement **is** the ratification act (srs#410) | `check-invariant-placement` — fail-closed, with no exclusion-list escape, unlike the reachability guard |
| Decisions, charter-class and otherwise | `srs/records/tier-2/rfc-decision-*.json` | this page; `check-decision-compass-drift`; `check-decision-cell-tags`; `docs/spec/rfcs/rfc-decision-log.md` |
| Semantic order (`precedes`, `contains`, `depends-on`) | `srs/relations/` (MEANING plane) | `repo validate`, `check-spec-coherence` |
| Membership, document sequence, navigation order and repository identity | The Container's `memberInstanceIds` entries (order and depth) and its `identityInstanceId`, in `srs/manifest.json` (the root container) and `srs/containers/` (EXPRESSION plane, selection layer); RFC-043, `dataModelRevision` 8. From revision 11 (RFC-051) each container is a directory `srs/containers/<containerId>/` of a head and one entry file per member. From revision 10 (RFC-052) the root container is stored in `srs/containers/` too, and `srs/manifest.json` only names it (`rootContainerId`). Navigation order is the root container's entry order, not `precedes` | navigation, `publish-spec.mjs`, `repo validate` |
| On-disk encoding of constructs (how a construct's files are laid out: one file per relation, one directory per container) | `ext:repository`: RFC-038 (relations, the authoritative sets) and RFC-051 (containers, from revision 11) | the store adapters in every implementation; archive and slice writers |
| The Address: naming a thing in document, process or conversation space, in this repository or another (`repositoryId`); Address equality; the boundary an implementation resolves within | The core `Address` mechanism and its Conformance Rules (RFC-049 [R0], [R5], [R8], [R11]–[R13], [R16]), under the Address concept in Part: Foundations. The live cursor that points at one is `ext:addressability`'s `AttentionState` | every Relation, reference and resolution that names another repository; the MCP surface; `ext:addressability` |
| Known concept-tree coherence violations (grandfathered) | `scripts/spec-coherence-allowlist.json` | `check-spec-coherence` (#560, #623) |

**EXPRESSION** — selection → composition → presentation → projection.

| Kind of meaning | Home | Consumed by |
|---|---|---|
| Rendered specification | `docs/spec/**` — projection only, regenerated by `scripts/publish-spec.mjs` with the pinned binary, **never edited by hand** | readers; `check-release-drift` asserts the equality |
| Declared invisibility (what may be unreachable from a presentation) | `scripts/publication-reachability-exclusions.json` | `check-publication-reachability` |
| Strategy | `the-greenman/srs-programme` (roadmap records; `scripts/roadmap.mjs --json`) | the programme repo, not this one |

**OPERATION** — core service → adapters → clients.

| Kind of meaning | Home | Consumed by |
|---|---|---|
| The conformance check registry | `scripts/checks.json` | `scripts/validate-all.mjs` is a loop over it; `check-checks-registry-membership` fails the build on an unregistered checker |
| Where a repository or a package is: which repositories an implementation may resolve into and route writes to (its boundary), which are read-only and which are on-demand, and where a package is fetched from | An `ext:registry` registry document (`docs/schema/2.0/registry.json`, RFC-049), kept by its operator outside every repository; never a repository's own content ([R2]) | an implementation serving several repositories (srs-rust `srs mcp serve`); package lookup (RFC-047) |
| Who and what belongs to a federation, whom an agent may act for (office), which roles are held | A domain repository with `com.semanticops.identity` (the SRS Identity Layer, `identity/`), kept by its steward. The testimony of whom one write was for is on the stamp (`Actor.onBehalfOf`, RFC-063), not here | identity-layer implementations; signing profiles |
| Pattern Grid cell slugs | `scripts/lib/pattern-grid-cells.json` via `pattern-grid-cells.mjs` | `check-decision-cell-tags`, `check-rfc-integration`, `checks.json`'s `cell` field, and the `scripts/grid-census/` tools |
| The decision-mode vocabulary | `scripts/lib/decision-modes.json` | `check-rfc-integration`, via `decision-modes.mjs`. The ruling is `rfc-decision-7caca3a1`; this file is the machine-readable set, the twin of `pattern-grid-cells.json` |
| Agent process rules | each repo's `CLAUDE.md` | `AGENTS.md` is a pointer to it, never a restatement |
| Agent rules for working with any SRS repository | `srs-usage.md` | agents in every repo; the tool-first rule in `CLAUDE.md` cites it |
| The queue and the rulings not to relitigate | the-greenman/srs#580 | `CLAUDE.md`, `AGENTS.md`, every unit start |
| Programme state — phases, units, findings | the-greenman/srs-programme (moved out at #786, published with its own `validate` CI gate) | `check-programme-conformance`, run in that repo's own CI, and by any session working there |
| Programme process — Protocol and Blueprint definitions | `srs-programme/package/protocols/` and `srs-programme/package/blueprints/` in the-greenman/srs-programme | `srs protocol stages` / `srs blueprint brief` over the pinned CLI |
| Carried context for the next unit | posted as a structured block in the PR description or the #580 ledger comment; harvested into the-greenman/srs-programme's `records/tier-2/carried-context-*.json` by a local session | dispatch briefs on the-greenman/srs#580; every unit's Ground stage |

### Known anomalies

Meaning that is **not** in the home above, each with the issue that ends it. A row leaves this table
by being fixed, not by being re-explained.

| Meaning | Where it actually lives | End |
|---|---|---|
| The metamodel dataset | `scripts/gen-metamodel-package.mjs` — 1,369 lines that *define* it; `srs/package/metamodel/**` is its output | generator inversion (records become the maintained source), companion to #260 |
| The three doors — which changes an agent may merge | `CLAUDE.md` prose; no record, no guard, while the decision-mode vocabulary they compose with has all three | #589 |
| Check semantics | `scripts/checks.json`, hand-authored config; its own `$comment` names this fold as its destination (checks-as-records) | #490 |
| Whether a reachability exclusion is permanent or pending | nowhere: 80 of 82 entries cite closed issues because the schema has no disposition discriminator | #590 |
| RFC-038's integration grandfather | `rfcs/integration-allowlist.json`, citing #297 — closed 2026-08-14 while the fold is still open | #591 |

## Decision modes

`rfc-decision-7caca3a1` — every charter-checked decision names its mode; the mode determines which
machinery applies (kind: **rule**):

- **Clear / Complicated** — addressed through rules: cell citation, governing preference, a
  boundary-clause justification for a non-default pole, and a past-decision search.
- **Complex** — charter citation alone is *insufficient* (forcing a single-cell citation is the
  premature-classification pathology, forbidden by name). The mechanism is **the geometry of the
  matrix**: the decision is mapped across the cells it genuinely touches, its options plotted for
  consequences along the axes and polarities, checked for column coherence, examined for emergence.
  A complex decision resolves into rulings, never into guard compliance.
- **Chaotic** — outside the spec boundary entirely; no charter process applies until the situation
  again admits mapping, re-entering as complex or complicated.
- **Unresolved / contested** — default to the more cautious handling: complex over complicated,
  boundary over adjudication.

## The three doors

`rfc-decision-e99a9437` — every change to the spec surface names its door; merge right is decision
mode × door (kind: **rule**).

- **Door 1** executes a recorded ruling, citing its `rfc-decision-*` id. No RFC.
- **Door 2** introduces new normative meaning: an RFC, through the Charter Check.
- **Door 3** amends an accepted RFC's own surface: an RFC revision, records and `.md` in one PR.
- **Non-normative** (tooling, checks, docs) passes through no door.
- Mode clear/complicated **and** Door 1 or non-normative → the agent merges on green. Mode complex,
  or Door 2/3 → the owner merges. Chaotic → stop. Unresolved → treat as complex.
- **External work** — a PR needing an action only the owner can take (a secret, a setting, an
  external console) — never self-merges, whatever its mode and door.

## How a decision record changes

`rfc-decision-4431046e` — a decision record changes in exactly two ways, and they are not the same
act (kind: **rule**).

- A **refinement** changes the position the record takes. It is recorded as a **successor** record
  linked by `supersedes`, and the earlier record is never edited. This is `rfc-decision-cce3c00e`'s
  standing rule, unchanged.
- A **correction** fixes a statement of fact that was wrong when written, without changing the
  position — a misidentified property, a wrong count, a mistaken citation. It **may** be made in
  place, and **must** carry a visible marker in the record itself, not only in the commit message.

**Correction (2026-09-07, `rfc-decision-4431046e`, srs#607):** the `supersedes` mechanism above is
for a decision record refining a *prior decision record's own position* — a successor record, the
earlier one never edited. It is not the relation a decision uses when refining a non-decision
construct such as a layer rule: `rfc-decision-0750c62f` and `rfc-decision-0118e938` both refine
layer rules recorded elsewhere in this document, and both are correctly linked by a `refines`
relation, not `supersedes`. The wording above, read in isolation, implied every refinement goes
through `supersedes`; it does not — `supersedes` names one case (a decision superseding a decision),
`refines` names the other (a decision refining something else). Neither record's position changed;
this is a statement-of-fact fix, not a new ruling.

The test: if a reader who acted on the earlier text would have acted differently, it is a
refinement; if they would have acted the same way holding a wrong detail, it is a correction.

Succession is reserved for changes of position so that a `supersedes` edge always means something
happened. Corrections stay visible because the Air column principle requires informational
conflicts to resolve by declared authority *visibly* — a silent in-place fix satisfies the
authority half and fails the visibility half.

## What a Container is

`rfc-decision-0750c62f` — a Container is a **named, declared selection of instances** on the
EXPRESSION plane, selection layer (kind: **rule**). It carries no meaning of its own; its identity
record is the semantic carrier, which is why it has no Fields. Meaning between instances lives in
Relations, and `contains` is the part-of tree.

Consequences, each following from the plane rather than argued alone: membership is declared, and
the `contains` traversal is no longer a membership rule (RFC-034 Change C, adopted); nesting is
declared (`childContainerIds`); navigation below the root and depth in a rendered document both
follow the part-of tree, not the container tree; `DiscoveryQuery` is the computed selection that
consumes the declared one. **No new construct.**

Grouping exists at every plane and each has its own construct — Type groups Fields, Package groups
definitions, `contains` groups instances semantically, Container groups them operationally,
Composition groups selections. Layer rule 1 applied to the construct that most needed it.

The plane assignment is **closed, not provisional** (`rfc-decision-0118e938`): no future consumer
may add semantic data to the Container schema by declaring the addition a crossing. Meaning that
needs to sit on a scope sits on the scope's identity record, where Fields live.

## One layer per construct

`rfc-decision-0118e938` — refines layer rule 4 (kind: **rule**). The original rule granted a
standing permission — "where a layer legitimately carries another layer's data" — and never
defined *legitimately*. The permission is withdrawn; the ruling clause stands. A crossing now needs
a specific goal that cannot be met within one layer, stated in the decision that introduces it.
Without that goal the layer test fails, and the answer is to re-draw the proposal inside one layer,
not to accept it with a declaration attached.

The two examples the original rule named are re-read: denormalized type hints on a Record
(`typeNamespace`, `typeName`; Invariant 28) are a crossing with a stated goal — a record file is
readable without its package — and remain the one grandfathered crossing in the core. Composition
order defaulting to the `precedes` chain is not a crossing: it is an upper layer consuming a lower
one (rule 2). The corpus held zero declared crossings under rule 4 when this was ruled, so the
change costs nothing today and closes the path the Container drifted along for a year.

## Grid operations

Three operations (`rfc-decision-8f5aca2c`) plus two more (`rfc-decision-b9d7096e`), extending the
grid as a standing instrument rather than a one-shot census (kind: **default**, re-applied each
assessment cycle):

- **Reach marking** — every cell carries INSIDE / SHARED / BEYOND, re-marked each cycle
  (phase-dependent). A thin cell is either a discovery gap (thin-and-inside) or needs a
  conversation, not more solo work (thin-and-shared-or-beyond).
- **Sequence propagation** — the twelve cells in reading order form a development that closes:
  position 12 feeds position 1. Trace a gap forward by asking what it denies the next cell;
  secondaries accumulating without primaries signal causes recorded without consequences.
- **Cyclical axis-balance counts** — each assessment cycle, record counts per row, column, modality
  diagonal, and polarity axis. An imbalance that survives re-placement is a coverage gap, not a
  classification error — the counts are prompts for re-placement and conversation, never targets.
- **Autoclassification** — a corpus's statements are placed into cells at scale (label set: the
  twelve cell slugs, srs#462) by LLM classification. Placements are **diagnostic-mode input and
  provisional testimony** (axis 4–10) — they inform and never override the reviewed placement of
  record; a statement landing in no cell is a finding to surface, never a forced fit.
- **The stance vocabulary** — sixteen half-hexagram stances (eight lower/internal, eight
  upper/outward) give the operations register a plain-language layer. SRS in formation reads as
  Engagement × Articulation; at the precommitted Continuity flip (axis 2–8), Purpose × Articulation.

## Kind tagging and the observability-pressure audit

Two research riders on srs#461, both provisional pending the owner's future ruling on force/
confidence grading:

**Kind.** Each preference line above carries a lightweight kind tag — **reason** (rationale, not
enforced directly), **default** (a preferred pole, overridable), **test** (a question asked of a
proposal), or **rule** (a condition that binds). The scheme applied here: axis default poles and
cell preferences are *default*; boundary clauses, column principles, and layer rules are *rule*;
the cell check and layer test are *test*. This is a first pass, not a ruling — refine it when the
force/confidence grading question is resolved.

**Observability-pressure audit (one-time, 2026-08-23).** For each axis and each layer rule: which
pole is mechanically easy for an agent to verify, and which is systematically hard — because the
hard-to-verify pole is where automated ritualization (citing the cell without honoring it) will
bite first.

| Preference | Easy to verify mechanically | Hard to verify mechanically |
|---|---|---|
| 1–7 Semantic Integrity over Practical Expression | A cell citation is present in the RFC/decision text | Whether the citation is honored, not just present |
| 2–8 Evolution over Continuity | Whether a Continuity-flip precommitment exists in the text | Whether "evidence-led" evolution was actually evidence-led |
| 3–9 Shared Coherence over Local Autonomy | Whether a rename shipped with a migration artifact | Whether the migration's naming is coherent, not just present |
| 4–10 Office over Testimony | Whether `createdBy` (RFC-046) is stamped from the session actor, never supplied by a request, and carried as testimony only. *Correction (2026-10-17, `rfc-decision-4431046e`, srs#936): this row said attribution fields are absent from the schema; RFC-046 (accepted) adds `createdBy`.* | Whether a testimony source was quietly treated as authoritative in review |
| 5–11 Reliability over Renewal | Which retirement mechanism (deletion / status / supersession) a layer uses | Whether a "renewal" silently broke a standing contract instead of superseding it |
| 6–12 Portability over Possession | Whether a bundle/archive form exists for a held construct | Whether the travelling form is actually exercised, or exists unused |
| Rule 1 One home | A construct's plane/layer is named in its RFC | Whether a concern quietly grew a second home elsewhere |
| Rule 2 Consume, don't clone | Whether a lower-layer mechanism is re-implemented under a new name | Whether a "reference" is really full re-implementation in disguise |
| Rule 3 Expression never alters meaning | Whether presentation-layer fields carry validity/state keywords | Whether a hint is *read as* meaning downstream, informally |
| Rule 4 Crossings declared, lower layer wins | Whether a crossing is named at the point it occurs | Whether the declared crossing actually resolves downward under conflict |
| Rule 5 Every layer stands alone below | Deleting all expression and checking the meaning layer still validates | Whether a "stands alone" claim was tested, or only asserted |
| Rule 6 Behavior needs a contract | Whether enforcement semantics are defined anywhere for an affordance | Whether an undefined affordance is being relied on informally anyway |

## Background reading

The compass stays a **minimal pointer surface** — retrieval over presence, never the accumulated
model. The 2026 empirical studies of repository context files (context bloat and lint leakage often
raising agent cost without raising task success; minimal beat auto-generated) bind this page
directly: everything above links out to its ruling record; nothing is inlined beyond what is needed
to know which record to open.

- **Taste Made Portable — why tension statements invert and what defends them** (note
  `7e8d9753`) — why codified rules invert on contact with institutions, and what the grid's
  cell-plus-boundary-clause form does differently.
- **Fundamental Tensions as the Generative Root** (note `fundamental-tensions`) — tensions
  generate principles; this compass is downstream of that method.
- **Design Jurisprudence** (Tier-0 note, srs#472 — open, not yet merged as of this page; cite it
  here by id once landed) — the decision-coherence research: design coherence as a fourth problem
  class beside state/implementation/historical coherence; the map's safest role is a *neighbourhood
  index* (which prior judgements a new decision must reckon with — preserve / distinguish /
  challenge / supersede), cells as one retrieval signal among several, not the ontology of truth.
  The argument for this page pointing at the **decision log**
  (`docs/spec/rfcs/rfc-decision-log.md`), not only at current rules: most manifests carry no
  trajectory, and the trajectory is where a new decision's neighbours live.

## Maintenance

The `<!-- srs-charter-ids:v1 -->` block at the top of this file is machine-checked by
`scripts/check-decision-compass-drift.mjs` (run via `node scripts/validate-all.mjs`): every id
listed there must resolve to an existing `srs/records/tier-2/rfc-decision-<id>.json`, and every id
must be cited (as `rfc-decision-<id>`) somewhere in this file's body. Landing a new charter-class
ruling is one change: add the id to the block above **and** write the section that cites it.
