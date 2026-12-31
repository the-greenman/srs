# CLAUDE.md — srs

The SRS canonical specification, authored as an SRS repository. This is the source of truth for the SRS data model. The rendered specification under `spec/` and `docs/` is a projection of the records — not the source.

`srs-usage.md` (this repo, alongside this file) contains the authoritative rules for working with any SRS repository as an agent — follow them here. The data model summary below is a quick reference; `srs-usage.md` has the full detail.

This repo is part of a monorepo (`srs`, `srs-rust`, `srs-vscode`, `srs-web`) — when using Claude Code on the web, each repo is accessed independently.

## Read first

Before making or reviewing any design or spec decision, read **[`docs/charter/decision-compass.md`](docs/charter/decision-compass.md)** — the standard's governing preference layer (the Pattern Grid's six axes and twelve cells), its layer-stacking rules, decision modes, and review tests, each citing the `rfc-decision-…` record that rules it. Every new RFC and decision names its cell (and, since `rfc-decision-7caca3a1`, its decision mode) — the compass is where you find which cell and mode apply, and what the standing preference is before you propose something that contradicts it.

**Project context (agent memory):** decisions, conventions, component boundaries and known traps for the whole SRS ecosystem live in the sibling [`srs-context`](https://github.com/the-greenman/srs-context) repo (an SRS repository; a SessionStart hook injects its brief when the clone is present). Use the `srs-context` skill: scope with `find`, read the component's context before changing it, and record what you learn before finishing. CLAUDE.md stays authoritative on conflict.

## SRS data model (quick reference)

**Field** — atomic semantic unit. Has a stable UUID `id`, `namespace`, `name` (snake_case), `version` (integer), a `fieldType` (RFC-032: `datatype` × `cardinality` × value-domain × `format` × `constraints`, where `datatype` may be `ref` to another Type, `dependent`, or `map`), and optional `aiGuidance`. Field semantics are immutable. The pre-RFC-032 scalar `valueType` enum no longer exists.

**Type** — named, versioned composition of Fields. Contains `fields[]` as FieldAssignments: `{ fieldId, order, required, displayLabel? }`. `displayLabel` is rendering-only.

**Presentation is view-owned, never type-owned.** RFC-015 established it for ordering and RFC-036 for rendering (RFC-043 refines where order lives: a document's order is declared on its Container's entries and the Composition declares only the ordering source, `arranged` or `rule`; `ordering.memberOrder` is retired): a composite-range Field is dispatched to a renderer by `FieldView.compositeRenderer` or a `DocumentSection`/`DocumentView` directive, not by anything on the Type. When adding a presentational capability, put it in the view layer and check it against RFC-015's test — if many concurrent arrangements over the same records are legitimate and none is a semantic claim, it is presentation.

**Record tiers:** two tiers; numbering keeps the historical gap at 1 (Tier 1/`TypedRecord` was removed as an unexercised construct — rfc-decision-53635966, srs#448).
- **Tier 0 (Note)**: free text sections, no type binding
- **Tier 2 (Record)**: instantiated Type via `typeId` + `typeVersion`; carries `fieldValues` — an object keyed by `Field.name` verbatim, values recursive per the Field's `fieldType` (RFC-039)

**Relation** — typed edge between two instance UUIDs. Canonical types: `contains`, `depends-on`, `supersedes`, `refines`, `derived-from`, `evidences`, `precedes`. Record, Note and Relation may carry an optional `createdBy` Actor (`{kind: human|ai, id, name?}`, RFC-046, `dataModelRevision` 9): stamped by the implementation from the session actor at creation only, never supplied by a request, preserved by every other operation; testimony, never authority. One end of a relation may be in another repository (`sourceRepositoryId`/`targetRepositoryId`; absent means the holder; RFC-062, `dataModelRevision` 13): valid whether or not it resolves, and no traversal steps through it. **Accepted, not shipped:** RFC-063 (revision not numbered yet) adds `updatedBy` on Record and Note and `Actor.onBehalfOf`.

**Container** — lightweight grouping boundary. Its `containerId` is distinct from instance IDs and must not appear as a Relation source/target. `memberInstanceIds` is a flat ordered outline of entries `{instanceId, depth?}` (RFC-043, `dataModelRevision` 8): the ids are the membership, the order and depth are the document's layout, and `rootInstanceIds` no longer exists. Each Container is stored as a directory (RFC-051, `dataModelRevision` 11): a one-line head and one one-line entry file per member (`containerId`, `instanceId`, `parent?`, `key`), so concurrent membership edits merge per entry; `memberInstanceIds` stays the logical form every adapter presents.

**Package requirement** — a package manifest's `packageDependencies` entries (`DependencyRef`) are keyed by the required package's `packageId`; `namespace`/`name` are display labels and `version` is SemVer 2.0.0 under the RFC-044 compatibility-band rule. The bundle's `dependencyRefs` is the different list of definition References; never write `Package.packageDependencies` for it (`check-package-bundle-alignment.mjs`).

**Package export** — exporting an installed package writes one Package Bundle as a deterministic sorted-key `.srspkg` JSON file: every definition of the package under its own `id`/`version`, plus (in `mode: "bundled"`) every definition its PINNED and LINEAGE references reach, except RFC-029 core definitions, which are listed in `dependencyRefs` and never carried; never records; `dataModelRevision` is the repository's stamp and readers gate on it (RFC-003, mechanism *Package export* and its four children). Subset export, registry distribution and binding are RFC-047 (Draft).

**Bundled readme** — a package bundle and a `.srsj` may carry one optional `readme: {path, content}` (the file's actual path within the artifact and its UTF-8 text), restored at that path on unpack without overwriting and kept on every rewrite; opaque, never required, no default name in the spec (RFC-045, mechanism *Bundled readme*). Both schemas keep their `$defs.BundledReadme` copies deep-equal (`check-package-bundle-alignment.mjs`).

**Repository** — directory with `.srs/` marker + `manifest.json`. Membership is tree-authoritative: the repository's catalog, enumerated from the tree under the reserved instance roots, is the authoritative member list (RFC-038 [R1]). There is no `instanceIndex` in the manifest; it is retired (RFC-038 [R2]). The manifest names the required root container by `rootContainerId`, and the root container is stored in `containers/` like every other container (RFC-052, `dataModelRevision` 10).

## Git commit signing (local CLI use)

All commits use an SSH signing key. Before committing, verify the key is loaded:

```bash
ssh-add -l | grep -q "SHA256:vHuO6si5w3RLL4IJZofWbyvEi42WA2fYX7bM" || echo "SIGNING KEY NOT LOADED"
```

If missing, stop and reload the key — do not bypass signing.

## What this repo is

`srs/srs/` is itself an SRS repository. Its records encode the specification using types like `com.semanticops.spec/section`, `com.semanticops.spec/subsection`, `com.semanticops.spec/invariant`, `com.semanticops.spec/extension`. The `relations/relations.json` defines `precedes` ordering between sections. The `spec/` directory contains rendered exports committed for human readability — they are derived, not authoritative.

**The records are the source of truth. The markdown is a projection.**

## RFC → canonical-spec integration (issue #204)

An RFC lives in two places, with a clear canonical split:

- **`rfcs/rfc-NNN-*.md`** — the RFC **proposal and design history** (the full text). Not canonical spec.
- **`srs/records/` + `docs/schema/2.0/`** — the **canonical spec**. When an RFC is accepted, its normative changes MUST be folded in here.

Every RFC is also a **stub record** (type `com.semanticops.spec/rfc`) — metadata + `proposal-artifact-path` pointing at its `.md` + an integration manifest. A stub record never embeds the full RFC body.

An accepted/implemented RFC declares what it folded in as a machine-checkable manifest block appended to its `affected-components` field, inside an HTML comment:

```
<!-- srs-integration:v1
ext:changelog
schema:changelog.json
I-90
-->
```

Tokens: `I-<n>`, `ext:<name>`, `schema:<file>.json`, `type:<ns>/<name>`, `section:<slug>`, `subsection:<slug>`, `concept:<slug>`, `mechanism:<slug>`, or `tooling-only` (no record/schema artifact — tooling/CLI/downstream-package only). `concept:`/`mechanism:` resolve against the RFC-042 concept-tree leaf Types that `section`/`subsection` retire into (srs#710) — a token written against a subsection that has since succeeded into a concept or mechanism must be updated to the new kind in the same change that retires the subsection. `scripts/check-rfc-integration.mjs` enforces that every accepted RFC declares a non-empty manifest whose tokens all resolve, and that the `.md` `**Status**:` line matches the record `rfc-status`. Genuinely-incomplete folds are grandfathered in `rfcs/integration-allowlist.json` with a follow-up issue. See `.claude/commands/rfc.md` Stage 6.

Before any of that: `.claude/commands/rfc.md` Stage 1.5 — the **Charter Check** — runs before drafting begins, naming the RFC's cell(s), decision mode, past decisions consulted, one-way-per-goal answer, and the compass's layer test; its output becomes the RFC's required `## Charter alignment` section, and `check-rfc-integration.mjs` enforces the section's presence for RFCs created after 2026-08-23 (srs#463).

## Commands

```bash
# Validate the spec repo — should always be 0 errors
srs repo validate --repo srs/srs --pretty

# Inspect
srs repo map --repo srs/srs --pretty
srs type list --repo srs/srs --pretty
srs record list --repo srs/srs --type com.semanticops.spec/section --pretty

# Render the spec to markdown — requires the pinned CLI, see "Rendered Outputs"
export $(node scripts/fetch-pinned-srs.mjs)
node scripts/publish-spec.mjs

# Validate all records via Node scripts (includes the RFC integration + process checks)
node scripts/validate-all.mjs

# RFC → canonical-spec drift gate on its own (issue #204)
node scripts/check-rfc-integration.mjs
```

## Working with Spec Content

Before adding or modifying spec content, run the discovery ladder:

```bash
srs type list --repo srs/srs --pretty                                   # 30 types across two namespaces
srs record list --repo srs/srs --type com.semanticops.spec/section      # top-level sections
srs relation list --repo srs/srs --pretty                               # ordering relations
```

When adding a new section or subsection:
1. Create the record via `srs record create`
2. Assert a `precedes` relation to establish its position in document order (the semantic order of spec content; from `dataModelRevision` 8 the rendered order of a Part is its Container's entry order, RFC-043, so a `precedes` edge is no longer what places a section on the page)
3. Run `srs repo validate --repo srs/srs` — zero diagnostics before committing
4. Re-render if the rendered spec is also being committed — with the **pinned** CLI (see [Rendered Outputs](#rendered-outputs)):
   ```bash
   export $(node scripts/fetch-pinned-srs.mjs)
   node scripts/publish-spec.mjs
   ```

## Spec Independence

The spec must remain valid without any Rust or JS implementation present. Do not add content that only makes sense in the context of the Rust implementation. The spec defines the model; the implementation follows.

## Namespaces in This Repo

- `com.semanticops.srs` — core SRS model types (Field, Type, Record, Relation, etc.)
  - `com.semanticops.srs/metamodel` (RFC-033) — the **self-hosted meta-model**: `Field`, `Type`, `FieldAssignment`, `FieldType`, `ExactTypeRef`, `AiGuidance`, etc. expressed as SRS Type/Field definitions under `srs/package/metamodel/`. This is the **frozen-seed source** for `docs/schema/2.0/{field,type}.json` — those hand-authored schemas remain the bootstrap fixed point (loaded as committed, never re-derived at runtime); the metamodel records are what they must stay consistent with. Two checks enforce this (Node pipeline only — ADR-004: the installed binary can't load the fieldType package): `scripts/rfc-033-closure-test.mjs` (per-field), and the **RFC-035 reference emitter** `scripts/lib/schema-emitter.mjs` (whole-entity) — `tests/rfc-035/run.mjs` proves its output is byte-for-byte reproducible and `scripts/rfc-035-closure-test.mjs` proves it is `emitter ⊆ frozen seed` over the authoritative features. The normative source→JSON-Schema contract is `docs/schema/2.0/projection-rules.md`; `docs/schema/2.0/metamodel-fidelity.md` declares per-emitter authoritative-vs-approximated fidelity. The emitter does **not** overwrite the seed (that authorship flip is #260). The package is generated deterministically by `scripts/gen-metamodel-package.mjs` (with `--check`); do not hand-edit `srs/package/metamodel/**` — edit the generator.
- `com.semanticops.spec` — meta-types for authoring the specification itself (section, subsection, invariant, extension, etc.)

Do not create records or types under ad-hoc namespaces. Match the namespace to the existing convention for the content you are adding.

**`dataModelRevision` (RFC-033 / #265).** `manifest.json` and package manifests may carry an optional monotonic-integer `dataModelRevision` (absent ⇒ 0) stamping which data-model generation the data satisfies. RFC-032 (`valueType → fieldType`) is migration #1 → revision 1; srs#448 (Tier 1/TypedRecord removed, rfc-decision-53635966) is the migration to revision 4; srs#433 (substrate escape bag `properties → meta` on Term/RelationTypeDefinition/LifecycleState/LifecycleTransition — rfc-decision-6fc7e142, rfc-decision-628cf6c4) is the migration to revision 5; srs#524/#525 (Composition rename + `semanticObjectType` collapse, rfc-decision-92d2da05) is revision 6; srs#525 (ExportConfig unification) is revision 7; revision 8 is RFC-043 (container members become ordered entries, `rootInstanceIds` and `memberOrder` removed, registry entry `rfc043-container-entries`, srs#852); revision 9 is RFC-046 (`createdBy`, registry entry `rfc046-actor-provenance`); revision 10 is RFC-052 (the root container moves from `manifest.container` to the container set, named by `manifest.rootContainerId`, registry entry `rfc052-root-container`, srs#948); revision 11 is RFC-051 (each container becomes a directory `containers/<id>/` of a one-line head and one one-line entry file per member, registry entry `rfc051-container-entries`, srs#949); revision 12 (RFC-006 Revision 9: every `LifecycleState`, standalone or inline, carries `id`, `version` and `namespace`, registry entry `rfc006-lifecycle-state-identity`, srs#1027); revision 13 (RFC-062: a relation may name an endpoint in another repository, registry entry `rfc062-cross-repository-relations`, a re-stamp only, srs#1112) is the current generation, and the spec repo is stamped `dataModelRevision: 13`. A revision takes its number when its work is ready (`rfc-decision-0b1a9660`): RFC-063 (accepted, not yet implemented) and RFC-058 to RFC-061 (Draft) have none yet. Not dotted semver.

## Rendered Outputs

`spec/` contains committed rendered exports. These are generated — do not edit them directly. Re-render after modifying records, then commit both the record changes and the updated rendered output together:

```bash
export $(node scripts/fetch-pinned-srs.mjs)   # sets SRS_CLI_PATH to the pinned build
node scripts/publish-spec.mjs
```

**Render with the pinned binary — the constraint is an equality, not a floor.** The committed exports correspond to **exactly** the `srs-rust` release named by `SRS_RUST_CLI_TAG` in `.github/workflows/release-drift.yml`, which is where the tag is declared and the only place it may be. Rendering with any other build — older *or* newer — produces a diff `check-release-drift` rejects, and the failure reads `docs/spec/... is stale`, naming the records as the culprit when the binary is what changed. So "install the latest `srs`" is wrong, not merely imprecise.

`scripts/fetch-pinned-srs.mjs` reads that tag and fetches that release; `publish-spec.mjs` and `check-release-drift.mjs` refuse to run with `SRS_CLI_PATH` unset and log the resolved binary's sha256 at startup. Never use `which srs` — the binary on `PATH` is whichever was installed last, and `srs --version` prints `srs 0.1.0` for every build, so it cannot tell you which one you have. If a render looks wrong, **compare the sha256 before touching a record.**

`release-drift.yml` also carries the procedure for advancing the pin (bump the tag and re-render in the same PR). `check-release-drift` is a required check and is **not** part of `validate-all.mjs`.

## Gates and choreography (agent discipline)

- **Both gates, always, by exit code.** `node scripts/validate-all.mjs` and `node scripts/check-release-drift.mjs` are separate commands — the second is NOT inside the first. Never judge by output tails (`| tail` eats exit codes). `validate-all` is registry-driven: any check added or modified must be declared in `scripts/checks.json`, or the membership guard fails.
- **Fresh worktree from `origin/master` for every unit.** Never work in the main checkout — it may sit on an unrelated branch with local changes.
- **Shallow-clone trap (`finding-07d153cf`, srs#668, srs#580 2026-09-09).** A worktree/clone can come back shallow. Against a shallow history, any git-history investigation (`git log -- <path>`, `git cat-file -t <sha>`, `git merge-base --is-ancestor`, and `check-versioning-cell.mjs`) can silently report a real, live commit or violation as absent — no error, just a confidently wrong answer. This has produced a false "stale allowlist entry" diagnosis on `srs#658` at least five times across two days. Before trusting any such result: `git rev-parse --is-shallow-repository`; if `true`, `git fetch --unshallow` first.
- **Stale-local-sibling trap (srs-rust#874).** Anything that can resolve a sibling checkout or PATH binary (`../srs`, `~/.cargo/bin/srs`, `which srs`, `SRS_SPEC_DIR` fallbacks, sync scripts' auto-discovery) must be pointed at a fresh clone of `origin/master` or a checksum-verified release asset. A local green obtained through a stale sibling is not evidence.
- **Baseline honesty.** A "pre-existing failure" claim is proven against the last GREEN master CI run (check it out and reproduce), never against current master.
- **Revision-bump choreography, four steps in order:** (1) srs-rust support lands — supported-revision constant + migration-registry entry + fixture test; binary loads old AND new revisions; (2) release cuts with the corpus gate green; (3) the spec-side PR merges; (4) ONE pin advance — srs `SRS_RUST_CLI_TAG` in `.github/workflows/release-drift.yml` re-rendered in the same PR; srs-web `scripts/ensure-bindings.mjs`; muDemocracy.org `scripts/ensure-srs-cli.mjs`. Rev 13 (RFC-062, srs#1112) is the last revision landed as of this writing; rev 12 was RFC-006 Revision 9; rev 11 was RFC-051 ("loads old AND new revisions" is met by the registry migration's raw-tree reader, not by deserialising old shapes elsewhere) (the pinned `SRS_RUST_CLI_TAG` build advances independently of revision bumps — see `.github/workflows/release-drift.yml` for the current pin, not this line).
- **Merge rights are earned by classification, not assumed.** Every PR body states its **decision mode** (`rfc-decision-7caca3a1`) and **which door** (below). An agent may merge only when the mode is clear or complicated AND the change is Door 1 (executes a recorded ruling, citing its `rfc-decision-*` id) or non-normative (tooling, checks, docs) — label `gate:auto-merge` and use `gh pr merge --auto`. Mode complex, Door 2, or Door 3 carries `gate:owner-merge` and the agent never merges. Mode chaotic stops. This is enforced, not promised: `validate-all` and `check-release-drift` are required contexts on master, strict, zero reviews — a red PR with auto-merge armed does not merge (proven, #577). Conflicts are resolved by grafting complete blocks (functions + helpers + call sites), never whole-file ours/theirs.
- **Revival rule.** A branch or worktree that predates the newest decision record (`srs/records/tier-2/rfc-decision-*`) is re-derived against the decision log before shipping — conformance, not compilation, is the test.
- **Tool gaps are findings.** If the CLI cannot express an operation, file the srs-rust issue and park; never hand-edit around it (the mimicry rule in `srs-usage.md`).
- **SRS data edits go through the CLI/MCP** (`record update` is whole-object); rendered exports regenerate via `publish-spec.mjs` with the pinned CLI.

### Changing the spec: which door

Before touching a conformance rule, a schema element, or any normative statement, name which door applies (ruled by `rfc-decision-e99a9437`; this section is a pointer, the record is the home):

- **Door 1 — Execute a ruling.** The change implements a recorded decision (`srs/records/tier-2/rfc-decision-*`). Fixup PR; cite the record id in the PR body; no RFC needed.
- **Door 2 — New normative meaning.** No ruling covers it. RFC via `.claude/commands/rfc.md` (Stage 1.5 Charter Check mandatory). Draft proposes only; folds land at acceptance with the integration manifest.
- **Door 3 — Amend an Accepted RFC's own surface.** Adding or changing a conformance rule, schema element, or normative statement that lives under an existing RFC's banner is an RFC **revision**: bump the Revision, add the history row, keep the `.md` and the canonical records saying the same thing — in the SAME PR as the record/schema change. Precedent: RFC-038 Revisions 8/9; RFC-041 Revision 3 (the fix for #517's [R7] drift).

**Hard rule:** conformance rules and `docs/schema/2.0/` never change without one of these three citations. Rendered `docs/spec/**`, `docs/agents/**` and `docs/llms.txt` are never edited by hand — only `publish-spec.mjs` regenerates them.

## Project & priority management

Programme, queue, board and priority tooling live in **the-greenman/clerk** (`docs/tools.md`; locally `~/dev/semanticops/clerk`): `clerk board` (story-driven priority on Project #6; stories and epics in `the-greenman/semanticops.com`), `clerk roadmap` (derives epic priority from the srs-programme period ranking; the only writer of epic priority), `clerk queue`. The slash commands `/triage`, `/stories`, `/roadmap` are canonical in clerk `.claude/commands/`. Programme data (roadmap, problems, sessions) is **the-greenman/srs-programme**.

Rules that still hold here:
- **Never hand-set an implementation issue's priority**; it is derived from the stories it serves. Epic priority is never set by hand.
- **File issues linked**: parent every new implementation issue under the story or epic it serves (`clerk board link <parent-repo>#<n> <child-repo>#<n>`).
- **Bugs** floor at `priority: P1`; unlinked non-bug work is flagged, never dropped.

## Branch & PR hygiene

Every branch must trace to a GitHub issue, and every PR must link its issue. This is how the ecosystem avoids the recurring failure mode where an issue is marked closed but its fix survives only on an unmerged, abandoned branch.

- **Naming** — human-created branches use `type/<issue#>-slug` (e.g. `feat/242-cross-field-rules`, `docs/432-migrate-identity`). Cloud-agent branches (`claude/<name>-<hash>`) are exempt from the scheme but their PR **must** carry `Closes #N`.
- **Linking** — every PR body includes `Closes #N` (or `Refs #N` if it should not auto-close). No PR without an issue reference. See `.github/pull_request_template.md`.
- **Merged branches auto-delete** — the repo has `deleteBranchOnMerge` enabled; a branch is removed automatically once its PR merges. Don't recreate deleted merged branches.
- **Abandoning work** — if a PR is closed **without merging** and the work is still wanted, reopen/flag the linked issue with a pointer to the branch **before** walking away. Otherwise the issue looks done while the fix lives only on a dead branch.
- **Automated safety net** — the weekly **SRS Branch Auditor** cloud routine reports merged-but-undeleted branches and reopens any issue whose fix survives only on an unmerged branch.

## Narrative explorations

When the owner explains the work, or starts describing a problem or a remedy, capture their words verbatim as a Tier-0 vignette in their conversation's container (srs-programme, Narrative explorations `80b283ef`) before acting, unprompted, and derive records from it as suggestions with `derived-from`. The practice is the clerk handbook chapter *Narrative explorations: how meaning grows* (decision 77e04b19); the brief injected by srs-context carries the rule.
