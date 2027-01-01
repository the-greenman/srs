# SRS Agentic Usage Rules

This document governs how AI agents interact with SRS repositories. It applies in any context — whether you are working inside `srs/` (the spec), a project repo, or any other directory that contains a `.srs/` marker.

**The CLI is the only stable interface to SRS data.** Everything else — JSON files, directory layout, `manifest.json` structure — is a storage implementation detail that may change between backends (file, SQL, in-memory). Agent workflows that reach past the CLI are brittle and will break.

---

## 1. Recognising an SRS Repository

A directory is an SRS repository when it contains a `.srs/` marker subdirectory. The presence of `records/`, `manifest.json`, or `package/` alone does not confirm an SRS repo — look for `.srs/`.

When you encounter `.srs/`, stop and orient before doing anything:

```bash
srs repo map --repo <path> --pretty       # counts, relation summary, package info, description
srs repo validate --repo <path> --pretty  # full validation; read `ok`, then `payload.summary` and `payload.diagnostics`, before proceeding
```

Never assume you understand the repo's content from its directory listing.

---

## 2. The Tool-First Rule

**Do not create, edit, or delete SRS JSON files directly.** Use the tool surfaces, in this order:

1. **A mounted SRS MCP server, when your session has one.** `srs mcp serve` exposes validated tools (`find`, `similar`, `neighbours`, `read`, `record_create`, `record_update`, `record_transition`, `record_allowed_transitions`, `record_successor`, `record_fork`, `relation_create`, `relation_delete`, `note_create`, `note_update`, `note_graduate`, `container_create`, `container_member_add`/`remove`/`move`/`repair`, `container_outline`, `container_copy`, `protocol_run_create`/`advance`/`get`/`list`/`complete`/`abandon`, `package_dependency_list`/`set`/`remove`, `package_upgrade`, `attachment_add`/`attachment_link`, `read`, `repo_validate`, `type_schema`) and resources (`srs://<repoId>/map`, `/navigation`, `/tree`, `/tree/{id}`, `/agent-index`, `/record/{id}`, `/context/{containerId}/{id}`, `/container/{id}`, `/composition/{id}`, `/attachment/{documentId}`, `/type/{id}`, `/relation-types`, `/protocol`, `/protocol/{id}`). Every write enforces the repository's type and relation contracts and returns diagnostics on rejection — it is the cheapest path that is also the correct one. In agent sessions these tools may arrive deferred; load them by name before assuming they are absent. For an agent with no prior context on the repository, `/tree` and `/agent-index` are the two resources to read first — see [5i](#5i-mcp-server-srs-mcp-serve).
2. **The `srs` CLI** for everything else — always the current release asset, never a stale local build (a pre-cutover binary fails on a current-generation repository, and vice versa).
3. **Direct file edits only when neither tool can express the operation** (for example, a definition kind with no `create` command yet). Then: document why, make the minimal edit, and immediately run `srs repo validate` and fix every diagnostic before continuing.

This exception is narrow. If a tool exists for the operation, use it — even if direct file editing feels faster.

### Why this matters

- Under tree-authoritative storage (RFC-038), **a file you drop IS a member** — but one that participates in nothing: no containment, no document order, no reachable presentation. The repository's reachability guards will fail your change; the content reaches no reader.
- **Copying an existing record file verbatim is load-fatal**: the copy carries the original's `instanceId`, and a duplicate id is an [R12] error that [R24] makes fatal — the repository will not open until it is repaired.
- Editing `typeId`, `fieldId`, or `relationId` values by hand bypasses referential integrity; a dangling reference is likewise fatal ([R13]).
- The file layout (`records/`, `package/`, `relations/`) is a FileStore detail. A future SQL-backed repo has no files; agent code that touches the filesystem directly will not port.

---

## 3. Discovery Ladder

Always run discovery before writing. The ladder is:

```bash
# 1. Orientation — what is this repo, what's in it?
srs repo map --repo <path> --pretty

# 2. What types are available?
srs type list --repo <path> --pretty

# 3. What instances exist? (filter by type as needed)
srs record list --repo <path> --pretty
srs record list --repo <path> --type <namespace/name> --pretty
srs note list --repo <path> --pretty

# 4. Inspect a specific instance
srs record get --repo <path> <instanceId> --pretty
srs note get --repo <path> <instanceId> --pretty

# 5. Inspect a type's field assignments (required before creating a record)
srs type get --repo <path> <typeId> --pretty
srs field list --repo <path> --pretty
```

`srs record list` returns each record as `{ instanceId, displayLabel, record }`. `displayLabel` is the core-resolved human label — the **same** label `srs tree`, `srs find`, `srs repo navigation`, and `srs container resolve-view` show. Priority (RFC-020): the record's Type's effective `identityFieldId` (own or inherited via `ext:type-inheritance`), when set on a field with a non-empty value; otherwise a field named `title` → `heading` → `name` → `label`; otherwise the record's type name. Render `displayLabel` directly for headings and list rows; do not re-derive a title from `record.fieldValues`.

Do not guess field names from filenames. Always resolve the Type's effective field set from `srs type get` or `srs field list`. `fieldValues` keys are `Field.name` verbatim (RFC-039); the UUID `fieldId` remains the identity of the definition in the package and its assignments.

### Vocabulary and Lifecycle Discovery

When a repo uses the vocabulary substrate (RFC-006), inspect vocabularies, lifecycles, and terms before writing tagged records or attempting a lifecycle transition:

```bash
# What vocabularies exist in the package?
srs vocabulary list --repo <path> --pretty

# Inspect a vocabulary (including all terms and their status)
srs vocabulary get --repo <path> <vocabularyId> --pretty

# Classify in-use tag keys against an open vocabulary (V10 pre-flight, read-only)
srs vocabulary derive-tag-set --repo <path> <vocabularyId> --pretty

# List all terms across all vocabularies
srs term list --repo <path> --pretty

# Get a single term by ID
srs term get --repo <path> <termId> --pretty

# What lifecycles exist in the package?
srs lifecycle list --repo <path> --pretty

# Inspect a lifecycle (states, transitions, isInitial)
srs lifecycle get --repo <path> <lifecycleId> --pretty
```

A vocabulary in `open` mode accepts any tag key.

### Updating a Lifecycle (RFC-028)

Use `srs lifecycle update` to modify an existing lifecycle definition (add states, change transitions, etc.). The command accepts **bare Lifecycle JSON only** — it does not unwrap a `{ "lifecycle": { ... } }` envelope. Fetch-edit-send pattern:

```bash
# 1. Fetch the current lifecycle and extract bare Lifecycle JSON
srs lifecycle get --repo <path> <lifecycleId> --pretty | jq '.payload.lifecycle'

# 2. Edit the extracted JSON (add/change states or transitions)
#    Preserve existing state and transition `id` values — they are stable UUIDs (RFC-006 substrate).
#    Preserve `createdAt` from the fetched definition.

# 3. Send the full updated JSON back — bare Lifecycle JSON, not the CLI envelope
srs lifecycle update --repo <path> <lifecycleId> <<'EOF'
{
  "id": "<lifecycleId>",
  "version": 2,
  "namespace": "com.example",
  "name": "governance_lifecycle",
  "states": [
    { "id": "<state-uuid>", "version": 1, "namespace": "com.example", "key": "draft", "isInitial": true },
    { "id": "<state-uuid-2>", "version": 1, "namespace": "com.example", "key": "ratified", "isFinal": true },
    { "id": "<new-state-uuid>", "version": 1, "namespace": "com.example", "key": "abandoned", "isFinal": true }
  ],
  "transitions": [
    { "id": "<transition-uuid>", "name": "ratify", "from": "draft", "to": "ratified" },
    { "id": "<new-transition-uuid>", "name": "abandon", "from": "draft", "to": "abandoned" }
  ],
  "initialState": "draft",
  "createdAt": "<original-iso8601>"
}
EOF
```

The command validates the full RFC-006 V9 lifecycle invariants (exactly-one initial state, initial state must be active, transition key references, `isFinal` states have no outgoing transitions, transition id uniqueness) before writing. Returns `{ "lifecycle": { ... } }` on success.

**Extension cascade warning**: If you increment `version` on a lifecycle that other lifecycles extend via `extendsLifecycleId`, those extending lifecycles' `extendsLifecycleVersion` fields will become stale and will fail RFC-006 V5 hard-error validation on the next `srs repo validate`. Update `extendsLifecycleVersion` in any dependent lifecycles immediately after updating the base. A vocabulary in `closed` mode only accepts keys that resolve to an active term. Check the vocabulary's `mode` field before tagging records.

### Blueprint Discovery and Schema Projection

Blueprint JSON files are validated against `docs/schema/2.0/blueprint.json` (RFC-009, `ext:blueprint`). Key constraint: `rootTypes` is `ExactTypeRef[]` — both `typeId` (UUID) and `typeVersion` (integer) are required. See [I-78 rules](#blueprintrootypes-must-be-exacttyperef-rfc-009-i-78-change-e) for migration guidance.

When a repo's package declares Blueprints (multi-record document definitions), use the blueprint commands to inspect structure and generate validation schemas:

```bash
# What blueprints exist in the package?
srs blueprint list --repo <path> --pretty

# Inspect a blueprint's declared relation structure
srs blueprint structure --repo <path> <blueprintId> --pretty

# Emit a nested draft-07 JSON Schema for the whole document
# (root type + child collections, each with $ref into definitions)
srs blueprint schema --repo <path> <blueprintId> --pretty

# Compose full layered AI guidance context for a Blueprint
# (blueprint aiGuidance, each root type's aiGuidance + fields in order,
#  structure RelationSpecs, and any targeting Protocol)
srs blueprint brief --repo <path> <blueprintId> --pretty
```

`blueprint schema` composes per-type schemas (via `type schema`) into a single document schema.
Property keys for child collections use lowerCamelCase of the relation type
(e.g. relation type `"section-sequence"` → property key `"sectionSequence"`). Each child
array property carries `x-srs-ordered-by` recording the original relation type string.

`blueprint brief` assembles guidance for AI extraction pipelines. The payload always includes
both a `rendered` markdown string (human/LLM-readable) and all structured fields (`types`,
`structure`, `protocol`, etc.) so callers can use either form. Non-fatal issues (unresolvable
root types, no protocol found) appear in `payload.diagnostics`. Each stage entry in
`payload.protocol.stages[]` includes `stageId`, `name`, `purpose` (optional epistemic
description), `order`, `dependsOn`, plus optional `question`, `completionCriteria`,
`contributesTo`, `aiGuidance`, and `outputType`.

To inspect the JSON Schema for a single type:

```bash
srs type schema --repo <path> <typeId> --pretty
```

The payload is `{ "payload": { "schema": { ... }, "diagnostics": [] } }`. Non-fatal warnings
(unresolvable type references, unparseable cardinality) appear in `payload.diagnostics` rather
than causing a command failure.

Each field property carries vendor keys: `x-srs-order`, `x-srs-widget`
(e.g. `"textarea"` for Text fields), `x-srs-ai-guidance` (structured `aiGuidance`, when not a
plain string), `x-srs-description` (the field's own `description`, when non-empty), and
`x-srs-instructions` (the field's `instructions`, when authored) — the last two let an editor
show help text without colliding with `title` (the display label) or `description` (already
occupied by string `aiGuidance`).

A closed-domain select field emits `enum` from whichever of the two mutually exclusive sources
it declares (RFC-032 [R3]): literal `allowedValues`, or a `vocabularyRef` resolved against the
package's Vocabularies. For a `vocabularyRef` field, `enum` is the *active* Term keys only —
deprecated, tombstone, and retired terms are excluded, since those must not be picked for a new
write even though reads still resolve them — and each active term's `label`/`description` rides
along under `x-srs-vocabulary-terms` (plus `x-srs-vocabulary-id` naming the resolved Vocabulary),
so an agent reading the schema before authoring a record sees what each key means, not just the
bare key (srs-rust#1002). When a `vocabularyRef` field's reference does not resolve, or resolves
to a Vocabulary with no active terms, `enum` is omitted (never emitted empty) and a diagnostic
names why — `payload.diagnostics`, not a command failure.

### Protocol Discovery

Protocols are package definitions — JSON files under `package/protocols/`, registered in `package.json → protocols[]`, parallel to blueprints. They are not instance Records and do not appear in `srs record list` output. The `protocol list` entries use **short field names** (`namespace`, `name`, `version`); the full Protocol JSON returned by `get`, `export`, `import`, and `update` uses **prefixed field names** (`protocolNamespace`, `protocolName`, `protocolVersion`). Do not confuse the two shapes when piping commands.

```bash
# What protocols exist in the package?
srs protocol list --repo <path> --pretty

# Get a protocol definition by ID (returns full Protocol JSON with prefixed names)
srs protocol get <protocolId> --repo <path> --pretty

# List stages for a protocol
srs protocol stages <protocolId> --repo <path> --pretty

# Validate a protocol definition (checks stage dependency invariants: no cycles, order consistent with dependsOn)
srs protocol validate <protocolId> --repo <path> --pretty

# Export a protocol definition as portable JSON (for import into another repo)
srs protocol export <protocolId> --repo <path> --pretty

# Find the first protocol whose target type matches a given typeId
srs protocol find-by-target-type --type-id <typeId-uuid> --repo <path> --pretty
```

Payload shapes (all wrapped in the standard `{ "ok": true, "payload": { ... } }` envelope):

- `protocol list` → `{ "protocols": [{ "protocolId", "namespace", "name", "version", "stageCount", "sourcePackage"? }] }`. The optional `sourcePackage` is present only when the protocol is defined in a sub-package (e.g. `package/ext`); it is omitted for protocols in the primary package.
- `protocol get` / `protocol export` → `{ "protocol": { "protocolId", "protocolNamespace", "protocolName", "protocolVersion", "protocolDescription"?, "protocolTargetType", "protocolStages": [...], "protocolTags"?, "protocolCreatedAt" } }`. The `protocol` field is the raw stored JSON; `get` and `export` return identical shapes.
- `protocol stages` → `{ "stages": [{ "stageId", "name", "purpose"?, "order", "dependsOn": ["<stageId>", ...] }] }`. The optional `purpose` field carries the spec-defined epistemic description of what understanding the stage builds (`ProtocolStage.purpose`); it is omitted when absent.
- `protocol validate` → `{ "protocolId", "valid": true/false, "diagnostics": ["<message>", ...] }`. A valid protocol has `valid: true` and an empty `diagnostics` array.
- `protocol find-by-target-type` → `{ "protocolId", "protocolName", "stages": [...], "diagnostics": ["<message>", ...] }`. Returns the first protocol whose `protocolTargetType` matches the given type ID. Returns an error envelope if no protocol targets that type.

### Protocol Run Execution

Protocol runs are the execution state of a protocol: an in-progress facilitation session advancing through stages. Runs are stored in `runs/runs.json` at the repository root (created on first write; absent means no runs). They are distinct from protocol definitions — definitions are package-level; runs are instance-level, scoped to a specific container.

```bash
# Start a new run for a protocol within a container
echo '{"protocolId":"<uuid>","protocolVersion":1,"containerId":"<uuid>"}' | \
  srs protocol run create --repo <path> --pretty

# Advance to the next stage (optionally marking current stage complete)
echo '{"runId":"<uuid>","stageId":"<stageId>","completeCurrent":true}' | \
  srs protocol run advance --repo <path> --pretty

# Get the current state of a run
srs protocol run get <runId> --repo <path> --pretty

# List runs (all filters optional)
srs protocol run list --repo <path> --pretty
srs protocol run list --repo <path> --protocol-id <uuid> --pretty
srs protocol run list --repo <path> --container-id <uuid> --pretty
srs protocol run list --repo <path> --status Active --pretty

# Complete a run (all Active stage states are marked Completed)
srs protocol run complete <runId> --repo <path> --pretty

# Abandon a run
srs protocol run abandon <runId> --repo <path> --pretty
```

`protocol run create` accepts a JSON object on stdin:

| Field | Type | Required | Description |
|---|---|---|---|
| `protocolId` | string (UUID) | yes | The protocol definition to run |
| `protocolVersion` | integer | yes | Version of the protocol definition |
| `containerId` | string (UUID) | yes | Container this run operates within |
| `targetRecordId` | string (UUID) | no | Record being produced by this run |
| `initialStageId` | string | no | Stage ID to set as the opening stage |

`protocol run advance` accepts a JSON object on stdin:

| Field | Type | Required | Description |
|---|---|---|---|
| `runId` | string (UUID) | yes | ID of the run to advance |
| `stageId` | string | yes | Stage ID to advance to |
| `completeCurrent` | boolean | yes | Whether to mark the current stage Completed before advancing |

Payload shapes (all wrapped in the standard `{ "ok": true, "payload": { ... } }` envelope):

- `protocol run create` / `advance` / `get` / `complete` / `abandon` → `{ "run": { ...ProtocolRun... } }`. The `run` field is the raw stored JSON: `runId`, `protocolId`, `protocolVersion`, `containerId`, `targetRecordId`?, `status` (`Active` | `Completed` | `Abandoned`), `attentionState` (current cursor: `containerId`, `recordId`?, `fieldId`?, `protocolRunId`?, `stageId`?), `stageStates[]` (per-stage status history), `startedAt`, `completedAt`?.
- `protocol run list` → `{ "runs": [{ "runId", "protocolId", "containerId", "status", "currentStageId"?, "startedAt" }] }`.
- `protocol run get` returns an error envelope if the run is not found.
- `protocol run complete` / `abandon` return an error envelope if the run is not found or is not in `Active` status.
- `protocol run advance` returns an error envelope if the run is not found or is not in `Active` status.

Protocol run history for a record appears in `srs context record <recordId>` under the `protocolRunHistory` field (array of run summaries whose `targetRecordId` matches the record).

---

## 3b. Discovery and authored lists (`find` + `resolve-view`)

`srs find` (ext:discovery, RFC-012) is the deterministic query primitive: filter records and Tier-0 notes by structured axes and/or content words, recall-floor matching over every searchable text field (not just title).

```bash
# Structured + content query (all axes optional, AND-combined)
srs find --repo <path> --type-namespace governance --type-name decision \
  --text "budget" --tag finance \
  --lifecycle-state ratified \
  --exclude-lifecycle-state superseded --exclude-lifecycle-state closed \
  --tier 2 --container <containerId> --pretty
```

`find` → `{ "result": { "hits": [{ "instanceId", "uri", "label", "typeId"?, "containerIds", "typeNamespace"?, "typeName"?, "lifecycleState"?, "score"?, "snippet"?, "matchedFields": [...] }], "total", "facets", "diagnostics" } }`.

- **CLI vs MCP defaults.** CLI `find` is unbounded (no default limit) and ranks only with `--rank`; the MCP `find` tool defaults to `limit` 25 and ranks by default.
- **Tiers.** Tier-2 records and Tier-0 notes are both searched. A note hit has no `typeId`, `typeNamespace` or `typeName`; type and lifecycle filters exclude notes.
- **`--text`** matches instances containing every whitespace-separated word, in any field and any order (a phrase match is always included). Hits are ordered by `instanceId` with no `score` unless you pass `--rank`, which orders the *same* hits by BM25 relevance (label/title above short fields above long bodies; length-normalised) and fills `score`, ties by `instanceId`. The MCP `find` tool ranks by default (`rank: false` restores id order).
- **Hit fields.** `uri` is `srs://<repo>/record/<id>`, readable with the MCP `read` tool. `containerIds` is declared membership only.
- **Warnings.** A well-formed but unknown `--type namespace/name`, `--type-id` or `--container` returns zero hits plus a `warning:` entry in `diagnostics`. A malformed `--type` (no `namespace/name`, e.g. `--type nonesuch`) is an error envelope (`ok: false`, "Expected format: namespace/name").
- **`facets`** are counted over the WHOLE match set, before `--limit`/`--offset`: `byType`, `notes` (Tier-0 count, omitted when 0), `tags`, and `fields[]` = `{ field, values: [{ value, count }], other? }` for each closed string field keyed by `Field.name` (at most 25). Each facet keeps the top 20 values (count desc, then value) plus `other`, the occurrences in omitted values. `fields[]` appears only when closed string fields exist; empty facets are omitted; an unknown container yields `facets: {}`.
- **`--limit 0`** returns no hits and just the facets: with no filters it is the cheap whole-repository map (about 14 KB on muSrs: 886 instances, 22 field facets, srs-rust#1242), and with `--type` it is that type's keyword map.
- **`--similar <instanceId>`** (more-like-this) returns the same payload with hits ranked by BM25 overlap with the source's characteristic terms; the source is excluded. `--tier/--tag/--type/--container/--lifecycle-state/--limit/--offset` narrow the candidates; it cannot be combined with `--text`. Lexical, no embeddings.
- `--tag` and `--exclude-lifecycle-state` are repeatable; `--exclude-lifecycle-state` drops records whose `lifecycleState` is in the set (records without a lifecycle state are never excluded).

```bash
srs find --repo <path> --limit 0 --pretty                               # 1. orient: facets only
srs find --repo <path> --text "relation direction" --rank --limit 10    # 2. ranked search
srs relation neighbours <instanceId> --repo <path> --type contains --direction in --limit 25   # 3. bounded edges
srs find --repo <path> --similar <instanceId> --limit 10                # 4. what else is about this?
```

**Discovery ladder for a cold agent.** (1) `find --limit 0` (MCP `find {limit:0}`) or `repo agent-index` for orientation; (2) ranked `find --text`; (3) read a hit's `uri` (MCP `read`, or the `record/{id}` resource) and, for a hub record, `relation neighbours` instead of the context read; (4) `find --similar` / MCP `similar` to widen from a good hit.

`srs relation neighbours <id> [--type <relationType>] [--direction out|in] [--limit N] [--offset N]` lists a Record's or Note's relation edges, paged: `{ "result": { "instanceId", "total", "neighbours": [{ "direction", "relationId", "relationType", "neighbour": { "instanceId", "uri", "label", "typeNamespace", "typeName" } }] } }`. `total` counts every matching edge before paging; the neighbour record itself is never returned (read its `uri`).

**Authored lists = `resolve-view` + `find`.** An interactive list (e.g. a governance decision log) is an *authored* view composed with a *runtime* query — never a bespoke client filter. `srs container resolve-view <containerId>` returns the authored columns, the ordered members, **and** the authored default-hidden lifecycle states:

```
container resolve-view <containerId> →
  { "containerView": { "containerId", "compositionId"?, "root"?, "members": [...],
                       "columns": [...], "excludeLifecycleStates": [...], "diagnostics": [...] } }
```

Each entry in `members` (and `root` when present) carries `{ "instanceId", "tier", "displayLabel", "isVisibleByDefault", "record", "sectionContainerId"? }`. `isVisibleByDefault` is `false` when the member's `lifecycleState` is in `excludeLifecycleStates`, and `true` otherwise (including when `lifecycleState` is absent). A web client uses this field to implement a "show all" toggle without re-querying the repository. `sectionContainerId` (srs-rust#949) is present, not `null`, only when that member itself roots a sub-container — the descent hook documented in [5i](#5i-mcp-server-srs-mcp-serve)'s resource table.

`excludeLifecycleStates` is populated only when the governing `Composition` section is a `discovery-query` whose `query` declares `excludeLifecycleStates` (else `[]`). A client renders the **default-hidden** list by passing those states to `find --exclude-lifecycle-state`, and a **show-all** toggle simply drops them. Clients consume `excludeLifecycleStates` and `isVisibleByDefault` from `resolve-view` — they do not re-derive either from the Composition source. (See S14 in `srs-rust/docs/dogfooding.md`.)

---

## 4. Write Workflows

### Creating a Note (Tier 0)

```bash
srs note create --repo <path> <<'EOF'
{
  "instanceId": "<new-uuid4>",
  "title": "My Note",
  "sections": [
    { "name": "body", "content": "Content here.", "label": "Body" }
  ],
  "tags": [],
  "createdAt": "<iso8601>"
}
EOF
```

### Graduating a Note to a Record

`srs note graduate` promotes a Tier-0 Note to a typed Tier-2 Record in one atomic step: the Record is created, a `derived-from` relation (Record derived from Note) records the graduation (there is no `graduatedAt` stamp), and both are returned in a single envelope.

First resolve the target type's field IDs (same as for `record create`):

```bash
srs type get --repo <path> <typeId> --pretty
# read fieldAssignments[].fieldId for each field you need to populate
```

Then graduate:

```bash
srs note graduate --repo <path> <noteId> --type <namespace/name> <<'EOF'
{
  "fieldValues": { "<field_name>": "<value>" }
}
EOF
```

The stdin shape is the same `CreateRecordInput` used by `record create`: `fieldValues` (an **object keyed by `Field.name` verbatim** — RFC-039), optional `fieldMeta` (per-field provenance keyed identically), optional `tags`.

The response `data` contains:
- `note` — the original Note, unchanged (graduation is the `derived-from` relation, not a stamp)
- `record` — the newly created typed Record

On error (note not found, entity is not a Note, type not found, required field missing) neither write is applied.

Optional:
- `--type-version <N>` — pin a specific type version (default: latest)
- `--container <id>` (global flag) — add the new Record to a container atomically

### Creating a Record (Tier 2)

First resolve the type's field IDs:

```bash
srs type get --repo <path> <typeId> --pretty
# read fieldAssignments[].fieldId for each field you need to populate
```

Then create:

```bash
srs record create --repo <path> --type <namespace/name> <<'EOF'
{
  "fieldValues": {
    "<field_name>": "<value>",
    ...
  }
}
EOF
```

### Updating a Record

`record update` has two modes, chosen by `fieldValuesMode`. **`replace` is the default** (also what you get when the key is omitted): fetch the current state first, then send the **complete** `fieldValues` object — every field key, with changed values substituted. Omitting a key removes its value (key absence is the sole "unset" — RFC-039 I-132); required fields will fail validation if omitted. Sending only the field that changed in this mode wipes every other field:

```bash
srs record get --repo <path> <instanceId> --pretty
# edit the output: substitute the new value in the full fieldValues object
srs record update --repo <path> <instanceId> <<'EOF'
{
  "fieldValues": {
    "<field_1_name>": "<unchanged-value>",
    "<field_2_name>": "<new-value>"
  }
}
EOF
```

**Merge mode (opt-in).** Set `"fieldValuesMode": "merge"` to send only what changes. The input is a JSON Merge Patch (RFC 7386) onto the stored values; `fieldValues` is still required (send `{}` to change only tags):

```bash
srs record update --repo <path> <instanceId> <<'EOF'
{
  "fieldValuesMode": "merge",
  "fieldValues": { "status": "done", "obsolete": null }
}
EOF
```

- A field you don't send is kept; `null` removes it together with its `fieldMeta` entry.
- An object merges into a stored composite value key by key at every depth. An array or scalar replaces, so a list value is replaced whole. An object that nulls leave empty is removed, not stored as `{}`.
- A sent `fieldMeta` overlays the stored map by key.
- Merge refuses a `typeVersion` change (`invalid-input`). Migrate with replace mode and the complete values, so keys the new version dropped cannot survive.
- Any other `fieldValuesMode` value is rejected.

`fieldMeta` uses three-way semantics: **omit** (or `null`) to preserve stored per-field provenance; **empty object** (`{}`) to clear it; **non-empty object** to replace it. Tags follow the same three-way pattern (with arrays).

### Validating a Record Before Saving (preflight)

Use `record validate` to check a record input **without persisting it**. This is the preflight for multi-record editors that save several records in a loop and want to confirm the whole document is valid before writing any of it. The input is self-contained — it carries its own `typeId`/`typeVersion`, so no record needs to exist yet:

```bash
srs record validate --repo <path> <<'EOF'
{
  "typeId": "<uuid>",
  "typeVersion": 1,
  "fieldValues": { "<field_name>": "<value>" }
}
EOF
```

`payload.ok` is `true` with an empty `payload.errors` when the input is valid; otherwise the envelope is `"ok": false` and **every** problem is listed in the top-level `diagnostics` — `validate` reports all violations at once (missing required fields, unknown fields, cardinality), so you can fix the whole input in one pass rather than one-error-at-a-time. Nothing is written either way (the command runs and exits 0 regardless of validity — check `payload.ok`/`diagnostics`, not the exit code).

`record validate` runs **exactly the same validation** that `record create` / `record update` run before they persist — unknown fields, missing required fields, and repeatable/field-group cardinality. A passing `validate` therefore guarantees a passing write. (It does not add stricter checks such as enum or value-type conformance; those are not validated on the write path either.)

### Creating a Composition

`composition create` reads JSON from stdin and validates it against the `composition.json` schema — that schema is the contract; `--help` does not spell out the stdin shape. `$schema` is a required property:

```bash
srs composition create --repo <path> <<'EOF'
{
  "$schema": "https://srs.semanticops.com/schema/2.0/composition.json",
  "id": "<uuid>",
  "namespace": "<namespace>",
  "name": "<name>",
  "version": 1,
  "sections": [
    { "sectionId": "<slug>", "order": 0, "source": { "type": "container-subset" }, "ordering": { "source": "arranged" } }
  ],
  "createdAt": "<ISO-8601 timestamp>"
}
EOF
```

Omitting `$schema` fails with `"$schema" is a required property` before any other validation runs.

### Transitioning a Record's Lifecycle State

Use `record transition` to move a record to a new lifecycle state. Inspect the lifecycle first to know valid state names and transition names (`srs lifecycle get --repo <path> <lifecycleId> --pretty`).

```bash
# Transition by target state name
srs record transition --repo <path> --id <instanceId> <<'EOF'
{ "to": "<state-name>" }
EOF

# Or transition by named transition
srs record transition --repo <path> --id <instanceId> <<'EOF'
{ "byTransition": "<transition-name>" }
EOF
```

Returns `{ "record": <Record>, "warnings": [] }`. When the target state is a final state (marked `isFinal: true` in the lifecycle definition), a `LIFECYCLE_FINAL_STATE` warning appears in `payload.warnings` — this is non-fatal and the transition succeeds. The record is written; the warning is informational.

The transition is validated against the lifecycle definition: the target state must exist and the transition must be allowed from the current state. A rejected transition returns `"ok": false` with a `diagnostics` entry.

**Retrofit entry (srs-rust#881, srs#447)**: a record with no `lifecycleState` at all — either freshly created before its Type carried a `lifecycleRef`, or any other record that has never been transitioned — has `currentState: ""` (see `record allowed-transitions`). From that empty state, `record transition` treats the Lifecycle's `initialState` as reachable in zero hops, and any state reachable from `initialState` by a normal chain of edges as reachable too — so `{"to": "<any-legally-reachable-state>"}` succeeds in one call even when that state is several edges past `initialState` (e.g. jumping straight to `accepted` when the chain is `draft → proposed → accepted`). This is exactly the batch-migration path: binding a `lifecycleRef` to a Type with pre-existing instances, then transitioning each one directly to its true current state in a single call, without walking every intermediate transition by hand. A target unreachable from `initialState` by any chain of edges is still rejected, same as any other illegal jump. RFC-022 `requiresRelation` obligations are enforced exactly as normal on this path too — entering a `requiresRelation` state from empty state still needs `fulfillment.newRecord`/`fulfillment.existingInstanceId`, or the relation asserted beforehand.

### Asserting a Relation

> The relation layer is governed by eleven ratified principles (**R1–R11**, rendered in `docs/spec/srs-rationale.md`, "Relation design principles (R1–R11)"). The rules below are their agent-facing projection. The load-bearing ones for authoring: types must resolve to an installed definition (R3), never infer meaning by string-matching a type name (R5), `precedes` is semantic order only (R6), relations never mutate an endpoint (R4), and "a record became something else" is always a new instance linked by a relation, never an in-place retype (R11).

```bash
srs relation create --repo <path> <<'EOF'
{
  "relationId": "<new-uuid4>",
  "relationType": "depends-on",
  "sourceInstanceId": "<uuid>",
  "targetInstanceId": "<uuid>",
  "createdAt": "<iso8601>"
}
EOF
```

Relations are semantic claims, not ownership. Asserting a relation does not change lifecycle state on either endpoint.

**Directionality.** Every relation reads `source [relationType] target` (Invariant 16). Store only the canonical forward form; inverses (`part-of`, `superseded-by`, `follows`, …) are derived by consumers, never asserted. The full convention:

| relationType | sourceInstanceId | targetInstanceId |
|---|---|---|
| `supersedes` | the newer Record | the older Record |
| `contains` | the whole (e.g. stage) | the part (e.g. task inside it) |
| `depends-on` | the dependent item | the item it needs |
| `refines` | the detailed version | the rough version |
| `derived-from` | the successor | the source Note or Record |
| `evidences` | the source material | the claim it supports |
| `precedes` | the earlier item | the later item |

**Choosing a type.** Every `relationType` must resolve to an installed `RelationTypeDefinition` in the effective package set (RFC-005) — the seven canonical types above ship in the core package. To use a domain-specific relation (`delegates`, `amends`, `com.acme.hr/transferred-to`), first install a namespaced definition via `srs relation-type create`; a string that resolves to nothing is a validation error, not a soft convention.

**Ordering.** `precedes` is for *semantic* sequence only — where a different order would be wrong (spec sections, process steps). For presentational ordering use the Container's ordered entries (RFC-043; see "Presentational vs semantic ordering" below). Never assert `precedes` to make a list look right.

**Attribution (`createdBy`, RFC-046, `dataModelRevision` 9).** Record, Note and Relation may carry an optional `createdBy` Actor: `kind` (`human` or `ai`), a stable opaque `id`, and an optional display `name`. The implementation stamps it when it persists a new instance, from the *session actor* its host supplies outside the request, and never from the request. Do not put `createdBy` in a create payload (above or in `record create`, `note create`): the implementation refuses it with `actor-supplied`. A whole-object update may carry it back only unchanged; any other value is refused with `actor-changed`. Every other operation (update, transition, copy, pack, migrate) preserves it. The remaining diagnostics are `actor-invalid` (the session actor is malformed) and `revision-too-old` (a session with an actor tried to create in a corpus below revision 9, or a copy/unpack/`.srsj` load would put a stamped instance into one). A session with no actor writes unattributed instances; an absent `createdBy` is valid and never inferred. It is testimony, not authority, and affects no validation or discovery result. Each implementation documents how its host supplies the session actor.

**Accepted, not shipped yet: `updatedBy` and `Actor.onBehalfOf` (RFC-063, `dataModelRevision` numbered when it lands).** Record and Note gain `updatedBy`, the writer of the latest change, stamped from the session actor by every update and removed by an update from a session with no actor; an update request's `updatedBy` is ignored, and a create request carrying one is refused with `actor-supplied`. The session actor may carry `onBehalfOf`, the person or agent it acted for, supplied by the host and never by a request; one whose `id` equals the actor's own is `actor-self-delegation`. Until a corpus is migrated to RFC-063's revision, a session with an actor cannot update it (`revision-too-old`). No pinned build implements these yet (srs-rust issue filed on acceptance).

**Linking to a record in another repository (RFC-062, `dataModelRevision` 13).** A relation may carry `sourceRepositoryId` or `targetRepositoryId`, the repository that holds that end; leave out the holder's own id. At most one end may be foreign (`relation-not-local`), and both ids at that end are UUIDs (`relation-foreign-id-malformed`). A foreign end is valid whether or not it resolves. Creating one refuses only on `target-not-found`; other outcomes of resolving the far end (`not-in-boundary`, `locator-unusable`, …) come back as warnings and the relation is written. Only a server started with `--registry` can check the far end; the plain CLI writes the link unchecked and returns `not-in-boundary`. A malformed far id is refused, but build 737 gives that refusal the general code `relation-validation` in `errors[0].code`, as it does for every failed check of a relation (`relation-endpoint-unknown`, `relation-type-unknown`, …); the specific code is only in the message (srs-rust#1794), so branch on `relation-validation` for now. `relation-not-local` and `target-not-found` come back as their own codes, and `repo validate` reports `relation-foreign-id-malformed` under its own. If the far record is deleted later, `repo validate` with both repositories served gives the warning `foreign-endpoint-unresolved`. No traversal steps through a foreign end. A client that matches relations by instance id alone can mistake a foreign end for a local record with the same id: compare the repository id too.

### Superseding a Record (use `record successor`, not a hand-assembled edge)

Superseding is a compound act: create the replacement, link it, retire the old one. Do **not** hand-assert a `supersedes` relation and edit the ratified record — edit-in-place destroys the audit trail. Use the atomic operation:

```bash
srs record successor --repo <path> --id <predecessorId> <<'EOF'
{
  "relationType": "supersedes",
  "fieldValues": { "<field_name>": "<value>", ... }
}
EOF
```

This creates the successor (in the type's initial lifecycle state), asserts the `supersedes` relation successor→predecessor, and returns both. `"relationType": "refines"` produces a refinement instead. `relationType` may be omitted: the core then derives it from the predecessor's lifecycle (the first declared type of the hard, incoming `requiresRelation` declarations, RFC-022 R6/I-99), or returns a structured error listing the candidates when the lifecycle declares none or several; never guess, pass it explicitly then. The predecessor's lifecycle state is deliberately untouched — a drafted-but-unadopted successor is valid; transition the predecessor to its superseded state as a separate, explicit act (RFC-022 adds atomic transition fulfillment for this).

**Relations vs `sourceRefs`.** A Relation connects two *instances* in the repository. A `sourceRefs[]` entry on a record is a *provenance pointer* to source material (a transcript chunk, an external or repository document) — it is not an edge, does not appear in `relation list`, and uses its own separate vocabulary: the `sourceRole` field (`evidence | extracted-from | quoted-from | inspired-by | attaches`, RFC-023/RFC-017 — deliberately disjoint from relation types; `attaches` marks material attachment of a repository-document to a record; `relationType` on a sourceRef is the deprecated legacy alias). If both ends are instances in the index, use a Relation; if you are citing where content came from, use a sourceRef. When source material is later promoted to an instance, convert the sourceRef to its Relation edge per the graduation mapping in §4.4 (note: `evidence` → `evidences` flips direction).

### Creating a Vocabulary (RFC-006)

Pipe a Vocabulary JSON object to `srs vocabulary create`. The CLI assigns a UUID if `id` is empty:

```bash
srs vocabulary create --repo <path> <<'EOF'
{
  "id": "",
  "version": 1,
  "namespace": "com.example",
  "name": "my-vocabulary",
  "mode": "open",
  "terms": []
}
EOF
```

`mode` is either `open` (any tag key accepted) or `closed` (only active terms accepted). Start with `open`; promote to `closed` once the term set is stable.

You may include an initial `terms` array; the service assigns UUIDs to any term missing one. The example above starts with `"terms": []` and adds terms incrementally via `vocabulary term-create`.

### Adding a Term to a Vocabulary (RFC-006)

Use `vocabulary term-create` with the vocabulary's ID and pipe a Term JSON object. The CLI appends the term to the vocabulary file and returns both the term and the updated vocabulary:

```bash
srs vocabulary term-create --repo <path> --vocabulary-id <vocabularyId> <<'EOF'
{
  "id": "",
  "version": 1,
  "namespace": "com.example",
  "key": "my-key",
  "label": "My Key"
}
EOF
```

`key` must be unique within the vocabulary (no other active term may share the same key or alias). `status` may be omitted; absent status is treated as `active` by all resolution rules (V1, V6, V10).

### Inspecting the Tag Set Before Promotion (RFC-006 V10)

Run `vocabulary derive-tag-set` to see, without writing anything, how every in-use tag key would be classified if the vocabulary were closed. This is the explicit, read-only form of the V10 pre-flight that `promote` runs implicitly:

```bash
srs vocabulary derive-tag-set --repo <path> <vocabularyId>
```

The response carries the resolved `payload.vocabulary` and a sorted `payload.entries` array. Each entry has `key`, `usageCount`, and a `classification`:

- `used-and-active` — the key resolves to an active term; fine after promotion.
- `read-only-after-close` — the key resolves to a deprecated or tombstone term; existing reads survive, new writes are rejected after close.
- `will-be-invalid` — the key has no active term; reads break after close. These are exactly the keys `promote` will block on.

An unknown vocabulary id returns `"ok": false` with a diagnostic (the command ran; nothing was written).

### Promoting a Vocabulary from Open to Closed (RFC-006 V10)

Before promoting, run `vocabulary derive-tag-set` (above) to see which in-use tag keys would become invalid:

```bash
# V10 pre-flight is implicit in promote — it blocks if any in-use key
# has no active term in the vocabulary. Promotion succeeds or fails
# with a structured error payload listing the unresolvable keys.
srs vocabulary promote --repo <path> <vocabularyId>
```

If promotion is blocked, the response has `"ok": false` and `payload.unresolvableKeys` lists the tag keys with no active term. Add terms for those keys (or accept that existing records will carry invalid tags after close) before retrying. If the vocabulary has a `promotionWindow.until` date that has not yet passed, promotion succeeds even with unresolvable keys (grace window).

### Importing a Protocol Definition

Protocols are package definitions (not instance Records). Use `protocol import` to register a new protocol in a repo's package, and `protocol update` to replace an existing one.

**`protocol import`** reads a bare Protocol JSON object from stdin and writes it as a package definition:

```bash
srs protocol import --repo <path> <<'EOF'
{
  "protocolId": "<new-uuid4>",
  "protocolNamespace": "com.example",
  "protocolName": "my-extraction-protocol",
  "protocolVersion": 1,
  "protocolDescription": "Optional description of the protocol",
  "protocolTargetType": "<typeId-uuid>",
  "protocolStages": [
    {
      "stageId": "<uuid>",
      "name": "Stage One",
      "order": 1,
      "dependsOn": []
    },
    {
      "stageId": "<uuid>",
      "name": "Stage Two",
      "order": 2,
      "dependsOn": ["<stage-one-stageId>"]
    }
  ],
  "protocolTags": ["optional-tag"],
  "protocolCreatedAt": "<iso8601>"
}
EOF
```

Use `--package <sub-path>` to import into a sub-package (e.g. `--package package/ext`); defaults to the primary package.

`protocol import` accepts **only the bare Protocol JSON object** — it does not unwrap `{ "protocol": { ... } }` envelopes. Do not pipe the output of `protocol export` directly into `protocol import`.

**`protocol update`** is a full replace. It accepts either the bare Protocol JSON object or a `{ "protocol": { ... } }` wrapper (so piping from `protocol export` works directly):

```bash
# Fetch current state first; then send the full Protocol JSON
srs protocol get <protocolId> --repo <path> --pretty
# edit the output, then:
srs protocol update <protocolId> --repo <path> < updated-protocol.json
```

Export-pipe patterns:

```bash
# Works — update unwraps the { "protocol": {...} } envelope automatically
srs protocol export <protocolId> --repo source-repo --pretty | \
  jq '.payload' | \
  srs protocol update <protocolId> --repo target-repo

# Does NOT work for import — .payload gives { "protocol": {...} }, which import won't unwrap
srs protocol export <protocolId> --repo source-repo --pretty | \
  jq '.payload' | \
  srs protocol import --repo target-repo

# Works for import — strip to the bare Protocol object first
srs protocol export <protocolId> --repo source-repo --pretty | \
  jq '.payload.protocol' | \
  srs protocol import --repo target-repo
```

Both `import` and `update` return `{ "protocol": { ... } }` — the stored Protocol JSON.

**`protocol delete`** removes the definition file and its `package.json` entry:

```bash
srs protocol delete <protocolId> --repo <path> --pretty
```

Payload: `{ "protocolId": "<deleted-id>" }`.

**`protocol create`** reads a bare Protocol JSON object from stdin and writes it as a package definition. It uses the schema's own unprefixed field names (`id`, `namespace`, `name`, `version`, `targetType`, `stages`, `createdAt`; `description` and `tags` optional):

```bash
srs protocol create --repo <path> <<'EOF'
{
  "id": "<new-uuid4>",
  "namespace": "com.example",
  "name": "my-extraction-protocol",
  "version": 1,
  "targetType": "<typeId-uuid>",
  "stages": [
    { "stageId": "gather", "name": "Gather", "order": 1, "dependsOn": [] }
  ],
  "createdAt": "<iso8601>"
}
EOF
```

Use `--package <sub-path>` to create in a sub-package (e.g. `--package package/ext`); defaults to the primary package. A missing required field is rejected with `invalid-input` (for example "invalid Protocol JSON: missing field `id`").

Payload: `{ "protocol": { ... } }`, the stored Protocol JSON with the same field names as the input.

`protocol import` is an alias for `protocol create` in the current CLI and takes this same unprefixed body.

### Validate After Every Write Batch

```bash
srs repo validate --repo <path> --pretty
```

Read `ok`, then `payload.summary` and `payload.diagnostics` (objects). They are present on both `ok:true` and `ok:false`; a non-empty `diagnostics` array or `summary.errors > 0` means something is broken. Exit code `0` does not mean zero errors: the verdict is in the envelope, not the exit code.

### Repository Guidance (`repo guidance get` / `repo guidance set`)

A repository's `manifest.aiGuidance` tells agents what it holds and where to start. Set it with the command, never by editing `manifest.json`.

```bash
srs repo guidance get --repo <path>
echo '{"summary":"...","navigationHints":["..."],"suggestedEntryPoints":["<instance id or path>"]}' | srs repo guidance set --repo <path>
echo '{}' | srs repo guidance set --repo <path>      # removes the guidance
```

- `set` takes stdin `{summary?, navigationHints?, suggestedEntryPoints?}`. It replaces the whole guidance and touches nothing else in the manifest.
- An entry point may be an instance id; it is stored as that instance's path. An entry point naming no instance is refused with `instance-not-found` and nothing is written.
- `{}` (no field set) removes the guidance.
- Payload of both commands: `{ "aiGuidance": { ... } | null }`, `null` when the manifest has none.

**Guidance reaches MCP instructions.** An MCP server appends the repository's guidance to its `initialize` instructions, so an agent reads it before its first tool call. In single-repository mode it appends that repository's guidance. In registry mode it includes only the default member and the writable members (a read-only member contributes only when it is the default), within one combined size cap; guidance over the cap is cut and the rest counted. The text is quoted as the repository's own description, not as an instruction from the server.

### Managing Declared Extensions

The manifest `declaredExtensions` array records which SRS extensions a repository uses. Three commands manage it:

```bash
# List currently declared extensions
srs repo extensions list --repo <path> --pretty

# Declare that this repo uses an extension (EXTENSION_ID is positional)
srs repo extensions enable --repo <path> ext:lifecycle

# Remove a declaration (EXTENSION_ID is positional)
srs repo extensions disable --repo <path> ext:lifecycle
```

### Checking Extension Conformance

`repo extensions conformance` compares three sets and reports mismatches:

- `declared` — what the manifest says is used (`manifest.extra.declaredExtensions`)
- `supported` — what this build of the engine actively implements
- `declaredButUnsupported` — declared but not implemented (may cause silent no-ops)
- `usedButUndeclared` — detected in repo content but not declared (a documentation gap)

```bash
srs repo extensions conformance --repo <path> --pretty
```

Detection is content-based:

| Extension | Detected when |
|---|---|
| `ext:lifecycle` | Any Tier-2 record has a `lifecycleState` field |
| `ext:relations` | The relations collection is non-empty |
| `ext:type-inheritance` | Any package type declares `extendsTypeId` |
| `ext:field-groups` | Any package type declares `fieldGroups` |
| `ext:addressability` | Any `.revisions.json` sidecar file exists |
| `ext:repository` | Not detected (structural; always available) |
| `ext:discovery` | Not detected (structural; always available) |
| `ext:registry` | Not detected (standalone catalog files, not SRS repo content) |
| `ext:slices` | Not detected in the source repo — declared only in the **slice archive's** own manifest |

A healthy repo should report empty `declaredButUnsupported` and empty `usedButUndeclared`. Run this command after importing a package or enabling a new extension to confirm the manifest is in sync with the repo content.

---

## 5. Repository Portability

### Seeding a New Repository from a Governance Package

Some governance packages ship as a pre-configured `.srsj` seed bundle that carries upstream provenance (the top-level `upstreamPackage` in the manifest, RFC-014 [R7]; older seeds may instead carry the deprecated `meta.upstreamPackage` — read-only fallback, never written, RFC-014 [R9]). After receiving the seed, re-stamp it with the new organization's identity before doing any further work.

A seed stored below the current `dataModelRevision` opens migrated in memory, and every write on it, `init-new` included, is refused with `migration-required-before-write` (see [Documents below the current revision](#documents-below-the-current-revision)). Migrate it first: run `repo migrations`, apply one needed migration with `repo apply-migration --id <id>`, and repeat until none is needed, because an applied step can make a later one applicable:

```bash
srs repo migrations --repo <path-to-seed.srsj>
srs repo apply-migration --id <migration-id> --repo <path-to-seed.srsj>   # repeat until none is needed
```

Then re-stamp:

```bash
srs repo init-new --repo <path-to-seed.srsj> \
  --namespace com.example.myorg \
  --title "My Organisation Governance" \
  --description "Optional free-text description"
```

`--repository-id` is optional; if omitted, a fresh UUID v4 is minted automatically.

The command:
- Writes a new `repositoryId` (auto-generated or caller-supplied)
- Updates `namespace`, `title`, and (if provided) `description` in the manifest
- Stamps `upstreamPackage.installedAt` (top level, RFC-014 [R7]) with the current UTC timestamp, preserving all other provenance fields (`packageId`, `namespace`, `name`, `version`) — never `meta.upstreamPackage`, which conformant tools MUST NOT write

Payload:
```json
{
  "repositoryId": "<new-uuid>",
  "namespace": "com.example.myorg",
  "packageId": "<upstream-pkg-id>",
  "packageVersion": "<upstream-pkg-version>"
}
```

The store must already contain `upstreamPackage` (top level, written by the governance-seed install step; RFC-014 [R7]) — or, for a pre-RFC-014 seed, the deprecated `meta.upstreamPackage`, read as a fallback but never written (RFC-014 [R9]). If neither is present, the command returns an error.

---

### Copying a Repository

`repo copy` transfers all instances, relations, packages, and manifest from one store to another. Both paths must be explicit — `--repo` auto-detection is not used.

```bash
# File repo → file repo
srs repo copy --from <source-path> --to <target-path>

# File repo → single .srsj JSON bundle
srs repo copy --from <source-path> --to <bundle.srsj>

# .srsj bundle → file repo
srs repo copy --from <bundle.srsj> --to <target-path>
```

`--from-store` and `--to-store` (`file` | `json`) override the store type when auto-inference is wrong. Auto-inference: a path ending in `.srsj` or pointing to an existing file → `json`; otherwise → `file`.

The `repositoryId` is preserved across copies — the copy is the same logical repository in a different storage format, not a new one.

`.srsj` writes are deterministic: entries are serialised in sorted key order, so re-exporting unchanged content reproduces the file byte-for-byte and a single-entry edit yields a single-entry diff. This makes committed `.srsj` bundles reviewable with `git diff` and safe to regenerate.

### Diffing Two Repository Copies

`repo diff` compares two SRS repositories keyed on stable `instance_id` and `relation_id`, not on file paths. This means a record that was renamed or moved within the repo will appear as a modification, not a remove+add, as long as its `instance_id` is unchanged.

```bash
srs repo diff --from <path-a> --to <path-b> --pretty
```

Accepts the same `--from-store` / `--to-store` overrides as `repo copy`. Typical round-trip workflow:

```bash
# Export to .srsj, edit, copy back, then diff to see what changed semantically
srs repo copy --from my-repo --to /tmp/my-repo.srsj
# ... edit /tmp/my-repo.srsj ...
srs repo copy --from /tmp/my-repo.srsj --to /tmp/my-repo-edited
srs repo diff --from my-repo --to /tmp/my-repo-edited --pretty
```

The `payload.summary` gives counts at a glance:

```json
{
  "instancesAdded": 0, "instancesRemoved": 0, "instancesModified": 1,
  "relationsAdded": 0,  "relationsRemoved": 0,  "relationsModified": 0
}
```

`payload.instances.modified[]` entries carry the full `fromValue` and `toValue` so the caller can inspect what changed without a second round-trip. `payload.manifest` reports whether the namespace, srsVersion, or declared extensions differ.

### Upgrading Instance File Paths In-Place

`repo upgrade` normalises all instance file paths in a file-backed repository to the canonical `{slug}-{id8}.json` convention (ADR-008). Repositories created before this convention was introduced may have arbitrary file names in `instanceIndex`; `repo upgrade` renames the files, updates the manifest, and removes the old files atomically. Only valid for `--store file` repos.

When two or more instances share the same `{slug}-{id8}` short form — e.g. deterministic UUIDs whose first 8 hex characters match — every instance in that colliding group widens to its full-id form `{slug}-{full-uuid}.json` so each file stays unique. This keeps `repo upgrade` (and `repo copy` / `.srsj` load) safe on repositories with prefix-colliding UUIDs (srs-rust#696).

```bash
srs repo upgrade --repo <path>
```

The payload reports each rename performed and the count of already-canonical paths:

```json
{
  "renames": [
    {
      "instanceId": "aabbccdd-...",
      "fromPath": "records/tier-2/old-name.json",
      "toPath":   "records/tier-2/com-example-widget-aabbccdd.json"
    }
  ],
  "alreadyCanonicalCount": 12
}
```

`repo upgrade` is idempotent — running it twice on the same repo returns `renames: []` on the second call. Follow with `srs repo validate` to confirm zero diagnostics.

### Migrating Repository Identity

`repo migrate-identity` ensures a repository has a `com.semanticops.core/purpose` record and that the root container's `identityInstanceId` (the container `manifest.rootContainerId` names, RFC-052) points to it. Two cases are handled:

**Case 1 — repo already has an `identityInstanceId` pointing to a Tier-0 note** (pre-dates the `purpose` type): the command promotes the note to a `com.semanticops.core/purpose` record, writes the new record, updates `identityInstanceId` in the manifest, and swaps the container membership.

**Case 2 — repo has no `identityInstanceId`** (created before the identity feature was introduced): the command derives the purpose statement from `container.description` (trimmed, falling back to `container.title` if description is absent or empty) and creates a fresh `com.semanticops.core/purpose` record. The container's `identityInstanceId` and `memberInstanceIds` are both updated.

```bash
srs repo migrate-identity --repo <path>
```

Payload (`oldIdentityId` and `oldIdentityTier` are absent when there was no prior identity):

```json
{
  "oldIdentityId": "aabbccdd-...",
  "oldIdentityTier": 0,
  "newIdentityId": "eeff0011-...",
  "statement": "A concise statement of the repository's purpose",
  "title": "Optional display title"
}
```

`oldIdentityTier` is `0` for a Tier-0 note. A Tier-2 record that is not already a `purpose` type returns an error — manual migration is required in that case.

The command returns an error (`"already a com.semanticops.core/purpose record; no migration needed"`) if the existing `identityInstanceId` already points to a `purpose` record — it does not silently no-op. After migration, run `srs repo validate --repo <path>` to confirm zero diagnostics.

### Documents below the current revision

Opening a `.srsj` whose `dataModelRevision` is below the current one migrates it in memory (srs-rust#1444). The stored file is not changed. Two things follow:

| Code | Where | Meaning |
|---|---|---|
| `migrated-in-memory` | Info diagnostic from `repo validate` (on `manifest.json`) | The document is stored at an older revision and was migrated in memory. The message names the stored revision, the current revision and the migrations applied. It is advice, not a failure. |
| `migration-required-before-write` | error code on every write | The document is only migrated in memory, so a write is refused rather than silently saving it at a newer revision. The stored file stays byte-unchanged. |

To clear both, run `srs repo migrations --repo <path>` to see what is needed, then `srs repo apply-migration --id <id> --repo <path>`, and repeat until none is needed (an applied step can make a later one applicable), then retry the write.

A `.srs` archive opened through the library or the WASM binding is migrated in memory in the same way. The CLI cannot open one with `--repo`, so these commands do not apply to it.

### Listing All Migrations

`repo migrations` returns every known migration and its current applicability status for this repository. Use it to decide which migrations need to run before a repo is in its target state.

```bash
srs repo migrations --repo <path>
```

Payload (abridged; the real list has every registry entry):

```json
{
  "migrations": [
    {
      "id": "rfc051-container-entries",
      "title": "Adopt RFC-051: each container is stored as a directory of one-line entry files",
      "description": "...",
      "status": {
        "needed": true,
        "alreadyApplied": false,
        "notApplicable": false
      },
      "revisionStep": { "from": 10, "to": 11 }
    },
    {
      "id": "migrate-identity",
      "title": "Graduate identity to purpose record",
      "description": "...",
      "status": {
        "needed": false,
        "alreadyApplied": true,
        "notApplicable": false
      },
      "revisionStep": null
    },
    {
      "id": "repo-upgrade",
      "title": "Normalise instance file paths",
      "description": "...",
      "status": {
        "needed": true,
        "alreadyApplied": false,
        "notApplicable": false
      },
      "revisionStep": null
    }
  ]
}
```

Exactly one of `needed`, `alreadyApplied`, or `notApplicable` is `true` per entry (exclusive-one invariant). `notApplicable` means the migration makes no sense for this repo (e.g. `migrate-identity` on a repo with no root container).

`revisionStep` is `{from, to}` for an entry that moves the data model from revision `from` to `to`, and `null` for a structural entry. Before writing, apply every `needed` entry that carries a `revisionStep`, in array order. A `null` entry is a structural repair, not a revision step: when it is `needed`, run it in its array position, since some (such as `graduated-at-cleanup`, listed first) must run before the repository loads at all.

### Applying a Migration by ID

`repo apply-migration` runs a single migration identified by its `id` and returns a migration-specific result payload.

```bash
srs repo apply-migration --id <migration-id> --repo <path>
```

Payload (`payload` shape is migration-specific):

```json
{
  "id": "repo-upgrade",
  "payload": {
    "renames": [...],
    "totalInstances": 12,
    "alreadyCanonicalCount": 10
  }
}
```

Returns an error if `--id` does not match a known migration. For `migrate-identity`, the inner `payload` matches the shape returned by `repo migrate-identity` directly. For `repo-upgrade`, it matches `repo upgrade`. Prefer the migration-specific commands (`repo upgrade`, `repo migrate-identity`) when targeting a single known migration; use `repo apply-migration` when the migration ID is determined dynamically (e.g. an agent iterating the output of `repo migrations`).

---

### Packing a Repository into a `.srs` Archive

`archive pack` serializes the full repository — instances, relations, manifest, the package **including every per-definition file** (fields, types, relation types, views, themes, …, across all package boundaries), and source-document attachments — into a single deterministic `.srs` ZIP archive (SRSzip, ADR-033/ADR-039). The archive is a byte-faithful zip of the exploded file tree: unpacking reproduces the packed files at their original paths. Re-packing the same repository state always produces byte-identical output. A referenced definition file that is missing on disk fails the pack with an error naming the path.

Archives produced by pre-ADR-039 versions (which carried a `package/package.snapshot.json` instead of per-definition files) still **open** — they load through a legacy migration ramp and are written in the current format on the next save/export. New archives never contain a snapshot file.

```bash
srs archive pack --output my-repo.srs --repo <path>
```

Payload:
```json
{
  "outputPath": "my-repo.srs",
  "fileSizeBytes": 42317
}
```

`--repo` defaults to the current working directory. The `.srs` file is created at `--output`; existing files are overwritten.

---

### Unpacking a `.srs` Archive

`archive unpack` extracts a `.srs` archive into a new file-tree repository at `--target`. The target directory must not already contain an SRS repository.

```bash
srs archive unpack my-repo.srs --target ./restored-repo
```

Payload:
```json
{
  "targetDir": "./restored-repo",
  "repositoryId": "<uuid-of-the-repository>"
}
```

The unpacked repository is a full file-tree layout: `.srs/`, `manifest.json`, instance files, `relations/`, `package/`, and `source-documents/` (if present in the archive).

---

## 5b. Changelog (`ext:changelog`, RFC-018)

Repositories that declare `"ext:changelog"` in `manifest.declaredExtensions` maintain an append-only log of every entity-level mutation. The implementation writes a `ChangelogEntry` automatically on every successful `record create/update/delete` and `note create/update/delete`. No agent action is required to produce entries.

### Querying the changelog

```bash
srs changelog list --repo <path> [--since <iso8601>] [--instance <uuid>]
```

`--since` returns entries with `timestamp >= <iso8601>`. `--instance` returns entries for a specific `instanceId`. Both filters may be combined (AND semantics).

```json
{
  "ok": true,
  "command": "changelog list",
  "payload": {
    "entries": [
      {
        "entryId": "<uuid4>",
        "instanceId": "<uuid>",
        "changeKind": "updated",
        "timestamp": "2026-07-09T08:00:00Z",
        "assertedBy": "srs-cli/0.1.0"
      }
    ]
  }
}
```

`changeKind` is one of: `created`, `updated`, `deleted`, `note-created`, `note-updated`, `note-deleted`. Note variants always include a `noteId` field.

### Round-trip sync pattern

```bash
# Before editing: capture a sync point
SYNC_POINT=$(date -u +%Y-%m-%dT%H:%M:%SZ)

# Export, edit, copy back...
srs repo copy --from my-repo --to /tmp/my-repo.srsj
# ... edit ...
srs repo copy --from /tmp/my-repo.srsj --to my-repo

# After: query only what changed since the sync point
srs changelog list --repo my-repo --since "$SYNC_POINT" --pretty
```

This is more reliable than `repo diff` for large repos because `changelog list` is O(1) per query regardless of repo size.

---

## 5c. Registry (`ext:registry`, RFC-049)

A registry is a **standalone JSON file**, held outside every repository it lists (`docs/schema/2.0/registry.json`). It is one list of entries by `kind`, and each entry maps an identity to a `locator` in the LOCATOR shape `{mode: local|remote|bundled, path|url|id}`. There are two kinds:

- **`package`.** Identity `packageId` + `packageVersion`. The shipped reader also requires the catalog fields `packageName`, `publisher`, `publishedAt`, `fieldCount` and `typeCount`. It accepts `description`, `tags`, `viewCount`, `schemaCount`, `protocolCount`, `relationTypeCount` and `checksum`.
- **`repository`.** Identity `id` (the repository's `repositoryId`), plus an optional `readOnly: true`. It is what `srs mcp serve --registry` serves (see **5i**). RFC-049 Revision 13 adds an optional `onDemand: true` for a repository expected to be away some of the time; the shipped build does not read it yet (srs-rust#1781) and treats such an entry as an ordinary one.

`registryRevision` counts registry shapes: this one is `1`. An absent stamp reads as `0`, a pre-RFC-049 catalog, which the reader brings forward. A stamp above `1` is refused (`registry-revision-unsupported`). A published catalog may also carry `registryId`, `registryName`, `catalogVersion`, `updatedAt` and `homepage`. An operator's own list of repositories carries `entries` only.

```json
{
  "registryRevision": 1,
  "entries": [
    { "kind": "package", "packageId": "<uuid>", "packageVersion": "2.1.0",
      "packageName": "com.example.governance", "publisher": "com.example",
      "publishedAt": "2026-06-01T00:00:00Z", "fieldCount": 12, "typeCount": 5,
      "locator": { "mode": "remote", "url": "https://example.com/governance-2.1.0.srspkg" } },
    { "kind": "repository", "id": "<repositoryId>",
      "locator": { "mode": "local", "path": "/srv/repos/essays" }, "readOnly": true }
  ]
}
```

A malformed entry fails only itself. `srs registry list` returns the entries that parsed, and reports each skipped one in `outcomes` as `{index, code, message}`, with `code` `entry-malformed` or `kind-unsupported`. A malformed file as a whole is `registry-malformed`.

### Listing entries

```bash
srs registry list --path /path/to/registry.json --pretty
# Optional filters (ANDed; they match package entries only):
srs registry list --path /path/to/registry.json --publisher com.example --tag governance --pretty
```

Payload: `registryRevision`, `entries` (each entry as written, with its `kind` and `locator`), `outcomes`, `totalCount` (entries that parsed), `filteredCount` (entries that matched), plus whichever catalog fields the file carries. `--publisher` matches `publisher` exactly. `--tag` (repeatable) requires every tag.

### Finding a package by name

```bash
srs registry get --path /path/to/registry.json --package-name com.example.governance --pretty
```

This is discovery by name: `payload.entries` lists **every** package entry with that `packageName`, one per version, each with its `locator`. No match is an error envelope with code `registry-entry-not-found`, not an empty list.

### Relationship to `srs package install`

`srs registry` is discovery-only. `srs package install` takes a local package directory or a local `.srspkg` file (see **5g**). For a `remote` locator, download the file at `locator.url` yourself, check it against `checksum` when the entry carries one, and install it with `srs package install --bundle <file.srspkg> --repo <path>`.

---

## 5d. Addressability Context Queries (`ext:addressability`)

Repositories that declare `"ext:addressability"` (detected when any `.revisions.json` sidecar exists) support three context-assembly commands designed to give an AI agent a compact, query-ready snapshot of a record or field.

### Field context

```bash
srs context field --repo <path> <record-id> <field-id>
```

Returns the current value, full revision history (oldest-first), field metadata (`name`, `namespace`, `aiGuidance`), and tagged-chunk placeholders for the named field on the named record.

```json
{
  "ok": true,
  "command": "context field",
  "payload": {
    "recordId": "<uuid>",
    "fieldId": "<uuid>",
    "fieldName": "title",
    "fieldNamespace": "com.example",
    "aiGuidance": null,
    "currentValue": "First Decision",
    "revisions": [
      {
        "revisionId": "<uuid>",
        "recordId": "<uuid>",
        "fieldId": "<uuid>",
        "value": "First Decision",
        "agent": { "type": "Human" },
        "createdAt": "2026-07-01T00:00:00Z"
      }
    ],
    "taggedChunks": []
  }
}
```

`aiGuidance` is `null` when the field has no AI guidance defined in the package, or when the field is not found in the package at all. `taggedChunks` is always empty until the stage-context store is implemented (#252).

### Record context

```bash
srs context record --repo <path> <record-id>
```

Returns all field values, type metadata, display label, and every relation touching the record in **both directions**, with the other endpoint inline. Add the global `--container <cid>` to also get the record's arrangement in that container (the record must be a member, else an error envelope). Add `--exclude-category <category>` (repeatable; a `RelationTypeDefinition.category` such as `composition`, `sequence`) to drop edges whose relation type has that category, e.g. `--exclude-category composition --exclude-category sequence` removes structural `contains`/`precedes` edges. Edges whose type has no installed definition are kept; no flag means no filtering. WASM: `excludeRelationCategories` in the `context_record` input; MCP: `?excludeRelationCategories=composition,sequence` on the context URI.

```bash
srs context record --repo <path> <record-id> --container <container-id>
```

```json
{
  "ok": true,
  "command": "context record",
  "payload": {
    "recordId": "<uuid>",
    "typeId": "<uuid>",
    "typeName": "decision",
    "typeNamespace": "com.example",
    "displayLabel": "First Decision",
    "fieldValues": { "title": "First Decision" },
    "relations": [
      {
        "direction": "in",
        "relationId": "<uuid>",
        "relationType": "derived-from",
        "sourceId": "<uuid>",
        "targetId": "<uuid>",
        "neighbour": { "kind": "record", "instanceId": "<uuid>", "fieldValues": { } }
      }
    ],
    "containerId": "<uuid>",
    "entry": { "instanceId": "<uuid>", "depth": 0, "parentInstanceId": null, "hasChildren": true, "runSize": 3, "runEnd": 3 },
    "subtree": [ { "instanceId": "<uuid>", "depth": 1, "parentInstanceId": "<uuid>", "hasChildren": false, "runSize": 1, "runEnd": 2 } ],
    "taggedChunks": [],
    "protocolRunHistory": []
  }
}
```

`relations` is one flat list: `direction` is `out` (this record is the source) or `in` (it is the target); `neighbour` is the other endpoint inline (`kind` `record` or `note`, the full instance) or `null` when it does not resolve. Order is `relationType`, then the neighbour's `createdAt` (missing last), then `relationId`, so a thread of comments on one relation type reads chronologically. **Behaviour change (srs-rust#1134):** this list used to be outbound only; a consumer that assumed `sourceId == recordId` must check `direction`. Structural edges (`contains`, `precedes`) are included. `containerId`, `entry` and `subtree` appear only with `--container`; `subtree` is the descendant outline entries only (use `record get` / the `record/{id}` resource for their content). The subject may be a Record or a Note. For a hub record with many edges use the bounded `srs relation neighbours` command / MCP `neighbours` tool instead. `protocolRunHistory` contains summaries of all protocol runs whose `targetRecordId` matches this record (see §3a Protocol Run Execution).

The same read is the MCP resource `srs://<repositoryId>/context/{containerId}/{instanceId}` (container-less: `srs://<repositoryId>/context/{instanceId}`), served identically by the native server and the browser session, and the WASM `context_record` input `{"recordId", "containerId"?}`.

### Revision trace

```bash
srs context revision --repo <path> <record-id> <field-id> <revision-id>
```

Returns the named revision and its prior chain in oldest-first order.

```json
{
  "ok": true,
  "command": "context revision",
  "payload": {
    "recordId": "<uuid>",
    "fieldId": "<uuid>",
    "revision": {
      "revisionId": "<uuid>",
      "recordId": "<uuid>",
      "fieldId": "<uuid>",
      "value": "Updated Decision",
      "priorRevisionId": "<uuid>",
      "agent": { "type": "Human" },
      "createdAt": "2026-07-02T00:00:00Z"
    },
    "priorChain": [
      {
        "revisionId": "<uuid>",
        "recordId": "<uuid>",
        "fieldId": "<uuid>",
        "value": "First Decision",
        "agent": { "type": "Human" },
        "createdAt": "2026-07-01T00:00:00Z"
      }
    ]
  }
}
```

`priorChain` is ordered oldest-first (the root revision is first). An empty `priorChain` means the requested revision is the root. The chain walk is guarded against cycles in malformed sidecars.

### Error: record or revision not found

All three commands return the standard error envelope when the record or revision ID is not found in the repository:

```json
{
  "ok": false,
  "command": "context field",
  "diagnostics": ["not found: \"<record-id>\""],
  "errors": [{ "code": "not-found", "message": "not found: \"<record-id>\"", "details": { "path": "<record-id>" } }]
}
```

---

## 5e. Source Documents (`srs attachment list` / `srs attachment add` / `srs attachment link`)

Repositories can store source-document attachments (PDFs, DOCX files, transcripts, etc.) in a configurable directory (`sourceDocumentsPath` in `manifest.json`, defaulting to `source-documents/`). Each attachment may have an associated `.meta.json` sidecar that records provenance (`documentId`, checksums, etc.) via `sourceDocumentIndex` in the manifest.

### Adding an attachment

```bash
srs attachment add <source-file> --repo <path> [--subdir <subdir>] [--title <title>] [--content-type <mime>] [--pretty]
```

Copies `<source-file>` into `source-documents/` (or `source-documents/<subdir>/` if `--subdir` is given), writes a `.meta.json` sidecar alongside it, and registers the entry in `manifest.sourceDocumentIndex`. Content type is inferred from the file extension if `--content-type` is not provided.

```json
{
  "ok": true,
  "command": "attachment add",
  "payload": {
    "documentId": "4c2d9057-3ef5-40ad-a7d0-0a791b1cc782",
    "contentPath": "brief.pdf",
    "sidecarPath": "brief.pdf.meta.json",
    "sourceDocumentsPath": "source-documents",
    "contentChecksum": "sha256:4e4c5515...",
    "sidecarChecksum": "sha256:ba9cce92..."
  }
}
```

The sidecar file name is the full content file name with `.meta.json` appended
(`brief.pdf` → `brief.pdf.meta.json`, srs-rust#1329) — not the content file's stem,
which would collide whenever two attachments share a stem with different
extensions (e.g. `brief.md` and `brief.txt`). The sidecar file (`brief.pdf.meta.json`)
contains:

```json
{
  "documentId": "4c2d9057-3ef5-40ad-a7d0-0a791b1cc782",
  "contentPath": "brief.pdf",
  "contentType": "application/pdf",
  "encoding": "binary",
  "checksum": "sha256:4e4c5515..."
}
```

**Validation rules:**
- The source file must exist and be readable.
- The file name must not be empty, must not contain path separators, and must not be `..`.
- `--subdir` must be a relative path (no leading `/`, no `..` component).
- If a file with the same destination path is already in `manifest.sourceDocumentIndex`, the command fails with `ok: false` and a diagnostic naming the duplicate path.

Write order follows ADR-007: content file is written first, then the sidecar, then the manifest — so a partial write leaves files on disk without a dangling manifest entry.

### Listing attachments

```bash
srs attachment list --repo <path> [--pretty]
```

Walks `source-documents/` recursively. Sidecar files (`.meta.json`) are excluded from the listing — their metadata is surfaced as fields on the corresponding content entry. Files not present in `manifest.sourceDocumentIndex` appear with only `path` populated.

```json
{
  "ok": true,
  "command": "attachment list",
  "payload": {
    "sourceDocumentsPath": "source-documents",
    "entries": [
      {
        "path": "brief.pdf",
        "documentId": "aabbccdd-...",
        "title": "Project Brief",
        "contentChecksum": "sha256:abc123",
        "sidecarChecksum": "sha256:def456"
      },
      {
        "path": "annexes/annex-a.pdf"
      }
    ]
  }
}
```

Fields present only when indexed (`documentId`, `title`, `contentChecksum`, `sidecarChecksum`) are omitted entirely for unindexed files — they are not null, they are absent.

Subdirectory paths are returned relative to `sourceDocumentsPath`, with `/` as the separator (`annexes/annex-a.pdf`, not `source-documents/annexes/annex-a.pdf`).

If `manifest.sourceDocumentsPath` is set to a non-default path, `sourceDocumentsPath` in the payload reflects that value.

### Linking an attachment to a record

After adding a source document, use `attachment link` to record that the document is materially attached to a specific record. This appends a `sourceRef` entry with `sourceRole: "attaches"` to the record (RFC-017).

```bash
srs attachment link <instance_id> <document_id> --repo <path> [--pretty]
```

`<document_id>` is the UUID assigned when the file was added (the `documentId` field in the `attachment add` payload). The document must already exist in `manifest.sourceDocumentIndex` — use `attachment add` first.

```json
{
  "ok": true,
  "command": "attachment link",
  "payload": {
    "instanceId": "aaaabbbb-0000-4000-8000-000000000001",
    "documentId": "4c2d9057-3ef5-40ad-a7d0-0a791b1cc782",
    "sourceRefsCount": 1,
    "alreadyLinked": false
  }
}
```

**Validation rules:**
- `<document_id>` must resolve in `manifest.sourceDocumentIndex` — the command returns `ok: false` if the document has not been indexed yet.
- `<instance_id>` must be a tier-2 Record in the `instanceIndex` — Notes and TypedRecords are not supported.
- Linking the same `(record, document)` pair twice is a no-op, not an error: it returns `ok: true` with `alreadyLinked: true`, writes nothing and leaves `sourceRefsCount` unchanged, so retrying after a lost response is safe.

The link is stored as a `sourceRef` on the record's `sourceRefs[]` array (not as a Relation edge — see "Relations vs sourceRefs" note above). `sourceRefsCount` in the payload reflects the total number of `sourceRefs` on the record after the operation.

### Unlinking an attachment from a record

```bash
srs attachment unlink <instance_id> <document_id> --repo <path> [--pretty]
```

Removes the `attaches` `sourceRef` between the record and the document (the inverse of `attachment link`); the file stays in the repository. The payload is `{instanceId, documentId, refsRemoved, alreadyUnlinked}`. Unlinking a pair that is not linked is a no-op, not an error: it returns `ok: true` with `refsRemoved: 0` and `alreadyUnlinked: true` and writes nothing, so retrying after a lost response is safe. An unknown document or record is still an error.

### Resolving attachments for a document view

After rendering a `document_view` (which surfaces a list of record instance IDs), use `attachment resolve-view-attachments` to look up the source-document attachments for each record in one call. Input is read from stdin.

```bash
echo '{"instanceIds": ["<uuid1>", "<uuid2>"]}' | srs attachment resolve-view-attachments --repo <path> [--pretty]
```

Only tier-2 Records that have at least one `sourceRef` with `sourceRole: "attaches"` and `sourceType: "repository-document"` appear in the output. Records with no such refs are omitted.

```json
{
  "ok": true,
  "command": "attachment resolve-view-attachments",
  "payload": {
    "sourceDocumentsPath": "source-documents",
    "records": [
      {
        "instanceId": "aaaabbbb-0000-4000-8000-000000000001",
        "attachments": [
          {
            "documentId": "4c2d9057-3ef5-40ad-a7d0-0a791b1cc782",
            "contentPath": "source-documents/transcript.pdf",
            "sidecarPath": "source-documents/transcript.pdf.meta.json",
            "title": "Phase 1 Transcript",
            "contentChecksum": "sha256:abcdef...",
            "sidecarChecksum": "sha256:123456..."
          }
        ]
      }
    ]
  }
}
```

`sourceDocumentsPath` is the repository's configured source-documents base directory. All five fields other than `documentId` — `contentPath`, `sidecarPath`, `title`, `contentChecksum`, `sidecarChecksum` — are omitted when not present in the source document index (i.e., when a sourceRef points to a document that has been deleted or not yet indexed).

### Reading the attachment policy

```bash
srs attachment policy-get --repo <path> [--pretty]
```

Returns the attachment policy derived from the optional `com.semanticops.base/repo_settings` record. When no such record exists in the repository, all limit fields are absent and `policyRecordPresent` is `false` — this is not an error; it means the repository imposes no limits.

```json
{
  "ok": true,
  "command": "attachment policy-get",
  "payload": {
    "policyRecordPresent": true,
    "allowedMimeTypes": ["application/pdf", "text/plain"],
    "maxPerFileBytes": 10485760,
    "maxDocBytes": 52428800,
    "maxTotalBytes": 104857600
  }
}
```

When no `repo_settings` record is present:

```json
{
  "ok": true,
  "command": "attachment policy-get",
  "payload": {
    "policyRecordPresent": false
  }
}
```

All limit fields (`allowedMimeTypes`, `maxPerFileBytes`, `maxDocBytes`, `maxTotalBytes`) are soft constraints — the CLI reads and reports them; enforcement is the caller's responsibility.

---

## 5g. Package Installation & Import Tracking

This section documents the `srs package` sub-commands that install and track upstream package definitions. For registry-based discovery, see **5c. Registry**.

### Installing a package

`srs package install <source_dir>` (the source directory is a positional argument; there is no `--source-dir` flag) copies every definition from an external package directory into a sub-package boundary inside the target repository, registers the boundary, and writes import records + reference copies for divergence tracking.

```bash
srs package install /path/to/governance-package \
  --repo /path/to/target-repo \
  --boundary packages/ext          # optional; defaults to packages/<package-name>
```

`--strict` refuses to install if any definition would conflict with an existing same-key/different-UUID definition (the default is to flag conflicts but still succeed):

```bash
srs package install /path/to/pkg --repo /path/to/repo --strict
```

The payload reports what was installed, skipped (idempotent re-run), and flagged as conflicts:

```json
{
  "ok": true,
  "command": "package install",
  "payload": {
    "boundaryPath": "packages/ext",
    "packageId": "<uuid>",
    "namespace": "com.example.governance",
    "name": "governance",
    "version": "2.1.0",
    "installedAt": "2026-07-01T00:00:00Z",
    "installed": 14,
    "skippedIdentical": 0,
    "conflicts": [],
    "kinds": [
      { "kind": "field", "installed": 8, "skippedIdentical": 0, "conflicts": 0 },
      { "kind": "type",  "installed": 4, "skippedIdentical": 0, "conflicts": 0 },
      { "kind": "blueprint", "installed": 2, "skippedIdentical": 0, "conflicts": 0 }
    ],
    "notes": []
  }
}
```

After install, the boundary directory contains `.srs-import/import-records.json` (provenance + divergence state) and `.srs-import/refs/` (reference copies of each installed definition). These are managed automatically — do not edit them directly.

Re-running `package install` with the same source directory is idempotent: all definitions are skipped as identical and no import records are overwritten.

### Installing from a `.srspkg` bundle

`--bundle <file.srspkg>` installs a Package Bundle (`package-bundle.json`, RFC-003 Change C) instead of a directory; `<source_dir>` and `--bundle` are mutually exclusive and one is required. `--boundary` and `--strict` behave as above, and the payload is the same shape (above). It reuses the same install core, so import records and reference copies are written the same way and a re-run is idempotent.

```bash
srs package install --bundle governance.srspkg --repo /path/to/target-repo
```

`payload.notes` is always present: it is empty for a directory install and carries non-fatal pre-load transformer notes for a bundle (RFC-043, e.g. `migration-memberorder-dropped`).

The reader runs a fixed pipeline: parse, refuse `readme`, refuse a newer revision, run the RFC-043 pre-load transformer, validate against the embedded `package-bundle.json`, then validate every definition with the loader's own strictness. Refusals are errors (`ok: false`) carrying one of these codes:

| Code | Meaning |
|---|---|
| `bundle-not-json` | not a JSON object |
| `bundle-readme-unsupported` | the bundle carries `readme`; refused, not dropped, until srs-rust#1164 ships (remove it by hand only if the user asks; see Bundled readme below) |
| `bundle-revision-too-new` | `dataModelRevision` is above what this `srs` supports; upgrade `srs` (an absent stamp means 0) |
| `bundle-migration-step-missing` | the bundle's `dataModelRevision` is below this `srs`'s reader floor: a data-model step between it and the current revision has no bundle-form transformer. Re-export the bundle with a current `srs`; do not hand-edit the stamp |
| `bundle-migration-refused` | the RFC-043 pre-load transformer refused the bundle; the message keeps the inner code |
| `bundle-schema-invalid` | fails `package-bundle.json`; for a bundle older than current the message names its revision and says to re-export it |
| `bundle-definition-invalid` | an inlined definition fails the loader checks (message names `<bundle>/<kind>/<index>`) |

### Exporting a `.srspkg` bundle

`srs package export` writes one package boundary as a deterministic `.srspkg` (ADR-050).

```bash
srs package export --repo /path/to/repo \
  --selector packages/ext \          # optional; omit for the primary package
  --output governance.srspkg \
  --published-at 2026-10-03T00:00:00Z \   # optional RFC 3339; default now
  --publisher "Example Org" \            # optional
  --homepage https://example.org/governance \   # optional
  --mode bundled                       # bundled (default) | standalone
```

- The whole boundary is exported. `packageId` and `packageVersion` are the boundary's `id` and `version`; `description` is copied from the boundary's `package.json` when it is a string; `homepage` and `publisher` are caller-supplied and omitted when not given.
- `--mode bundled` (default) also inlines every definition the boundary's PINNED and LINEAGE references reach from the repository's other package boundaries (reported in `inlined`). `--mode standalone` carries only the boundary's own definitions. In both modes every reached definition is listed in `dependencyRefs` (`dependencyRefCount` in the payload).
- A reached `com.semanticops.core` definition is not carried unless the exported package itself lists it (every repository has core, ADR-025); it is listed in `dependencyRefs` only (RFC-003 [C1], Revision 10). The exemption is per `(id, version)`: a non-core version of a core id is carried like any other definition.
- `dataModelRevision` is the repository's own stamp; `schemaVersion` is `"2.0"`; definition arrays are sorted by `id` then `version`; keys are canonicalized; the boundary's `packageDependencies` are carried through. The bundle is validated against `package-bundle.json` before anything is written.
- **Standalone install consequence.** A standalone bundle installs, but the destination catalog then holds references that dangle (R13) until the packages providing the `dependencyRefs` are installed (srs#875). Prefer `bundled` unless the destination already has the dependencies.
- Export refuses (`ok: false`, nothing written) with:

| Code | Meaning |
|---|---|
| `bundle-published-at-invalid` | `--published-at` is not RFC 3339 |
| `bundle-boundary-unreadable` | the target boundary's `package.json` cannot be loaded (no empty bundle is produced); an unknown `--selector` is a package-not-found error |
| `bundle-identity-conflict` | one `id` and version has two different definitions across the package set; the export cannot choose |
| `bundle-reference-unresolved` | a followed reference is in neither the repository's package set nor the core package |
| `bundle-definition-invalid` | a carried definition fails its schema |
| `bundle-schema-invalid` | the assembled bundle fails `package-bundle.json`; a malformed `packageDependencies` adds the hint to run `srs package dependency add --repair-legacy` |

- **`bundle-below-reader-floor` note.** If the repository's `dataModelRevision` is below the reader floor of the exporting `srs`, the export still succeeds and `payload.notes` carries `bundle-below-reader-floor: ...`: readers at the current revision will refuse the file (`bundle-migration-step-missing`). Migrate the repository first (`srs repo apply-migration`), then re-export. Otherwise `notes` is `[]`.
- Bundles written before srs-rust#1212 (`dependencyRefs: []`, binary-revision stamp, unsorted arrays) are not conformant; re-export them and do not hand-edit a `.srspkg` to compensate.
- `publishedAt` is part of the bytes. **Pass a fixed `--published-at` for byte-reproducible output and a stable sha256**; a value that is not RFC 3339 fails with `bundle-published-at-invalid`.
- Export never emits `readme`.

```json
{
  "ok": true,
  "command": "package export",
  "payload": {
    "outputPath": "governance.srspkg",
    "packageId": "<uuid>",
    "packageNamespace": "com.example.governance",
    "packageName": "governance",
    "packageVersion": "2.1.0",
    "dataModelRevision": 9,
    "mode": "bundled",
    "publishedAt": "2026-10-03T00:00:00Z",
    "sha256": "sha256:<64 lowercase hex>",
    "byteLength": 12345,
    "definitionCount": 14,
    "dependencyRefCount": 3,
    "inlined": [],
    "notes": [],
    "kinds": [ { "kind": "field", "count": 8 } ]
  }
}
```

`summary.sha256` (WASM) and `payload.sha256` (CLI) are `sha256:<64 lowercase hex>` of the file bytes, the same convention as attachments. `inlined` is the sorted list of definition ids pulled in from other boundaries (core definitions are never in it); `mode` is `bundled` or `standalone`; `dependencyRefCount` is the length of the bundle's `dependencyRefs`; `notes` is the list of non-fatal export notes; `kinds` lists non-empty kinds only.

### WASM parity (`SrsRepository`)

The same services are exposed to the browser:

- `export_package_bundle(inputJson)` with `inputJson = {"selector"?, "publishedAt"?, "publisher"?, "homepage"?, "mode"?}` (`mode` is `bundled` or `standalone`); returns `{text, summary}` where `summary` has the export payload's fields. Read-only (the write epoch does not move). It returns the text rather than writing a file; the caller saves it.
- `install_package_bundle(bundleJson, optionsJson)` with `bundleJson` the file's text and `optionsJson = {"boundaryPath"?, "strict"?}` (`"{}"` for defaults); returns the same fields as the CLI install payload, including `notes`. It advances the write epoch, so the session is dirty. Verify the file's sha256 over its bytes before passing the text, and call `check_package_requirements(bundleJson)` first for RFC-044 requirement outcomes.

### Moving a definition to another package boundary

`srs package move` (srs-rust#1639) moves a definition to another package boundary of the same repository, keeping its id, version and content. Only the file's location and the two boundaries' `package.json` lists change, so the records and relations that use the definition stay valid. Use it to refine packages: for example, to move a relation type from the unpublished primary package into the package you publish, so that package carries it.

```bash
srs package move <definition-id> --to packages/website --repo /path/to/repo --dry-run   # report only
srs package move <definition-id> --to packages/website --repo /path/to/repo             # move it
srs repo validate --repo /path/to/repo                                                  # 0 errors
```

- `--to` is the target boundary path; `package` names the primary package. The target must be a registered boundary.
- **Every version of the id moves together**, because a definition's lineage lives in one boundary. Any kind of definition moves: field, type, relation type, view, composition, theme, protocol, blueprint, vocabulary or lifecycle.
- The file keeps its name, unless the target already holds a different definition under that name; then it gets the collision-safe name.
- **Always run `--dry-run` first.** It writes nothing and returns the same payload:
  - `moved[]`: `{kind, id, version, from, to, path}`, one per version;
  - `referencedBy`: definition files in the source boundary that mention the moved id. A bundled export of the source still carries it.
  - `references`: definition files outside the target that the moved definition mentions, such as the fields a moved type uses. A `--mode standalone` export of the target leaves them out, so export it `bundled` or move them too.
- **A move that failed partway is finished by running it again.** Target copies identical to their source versions count as already moved.
- **You cannot move into or out of a package installed from a bundle** (one with `.srs-import` tracking). Refine such a package in its source package; it reaches the repository by upgrade (owner, 2026-11-11).
- The move refuses (`ok: false`, nothing written) with:

| Code | Meaning |
|---|---|
| `definition-not-found` | no boundary lists a definition with this id |
| `package-not-found` | `--to` is not a registered boundary |
| `move-same-boundary` | the definition is already in the target |
| `move-split-lineage` | the id is already in more than one boundary, and this is not a half-done move; repair the duplicate first |
| `move-definition-imported` | an installed package's import records track the definition |
| `move-target-installed` | the target is a package installed from a bundle |

The same operation is the WASM `move_definition(input_json)` (`{id, to, dryRun?}`) and the MCP tool `package_move {id, to?, dryRun?}`.

### Package requirements (`packageDependencies`, RFC-044)

A package manifest's `packageDependencies` lists the packages it requires. Each entry is a `DependencyRef`: `packageId` (the required package's `id`, the key), `namespace` and `name` (display labels only) and `version` (SemVer 2.0.0). An installed version satisfies the entry when it is in the same compatibility band (same MAJOR; below 1.0 the same `0.MINOR`; for `0.0.z` the same release), is not a pre-release of a different release, and is at least the stated version. The bundle's `dependencyRefs` is a different list (definition References the content points at); never read one as the other.

Agent rules:

- **Never fill a missing `packageId` by matching `namespace`/`name`.** Resolve it from the installed set (`srs package list`) and, if no single id matches, stop and ask the repository owner (RFC-044 [R11]).
- A consumer that checks requirements reports `package-dependency-unsatisfied` (warning; reasons `no-package-id`, `self-requirement`, `missing`, `version-unknown`, `incompatible`, `prerelease-excluded`, `version-too-low`) and `package-dependency-label-mismatch` (info). Neither fails a load.
- **Tool gap:** no CLI command or MCP tool writes `packageDependencies` yet (srs-rust#1168). Do not hand-edit around it; file or cite the gap and park the repair.

### Bundled readme (`readme`, RFC-045)

A package bundle (`.srspkg`) and a `.srsj` archive may carry one readme as `readme: {path, content}`: the file's actual path within the artifact (relative to the package directory, or to the repository root) and its UTF-8 text. It is allowed, never required, and the spec names no default file; which file a tool picks is a tooling convention (the reference tools use `README.md` beside `package.json` for a package and `.srs/README.md` for a repository). A `.srs` needs no property: a readme there is an ordinary entry at its path.

Agent rules:

- **The readme is opaque prose, never authority.** Derive nothing from it (validity, identity, purpose, membership, order); the identity record and the records are right when they disagree (RFC-045 [R1]).
- **Keep it.** When you rewrite or convert a bundle or `.srsj` that carries `readme`, it must come out with `path` and `content` unchanged unless the user asked to remove or replace it ([R5]). Do not move it into `data`: `data` holds parsed JSON only.
- **Never overwrite on unpack.** It is written at `path` after every other file, never over an existing file or through a symbolic link; a clash is the warning `readme-write-conflict` ([R6]). A bad path or un-encodable text is the error `readme-invalid`, and that readme is then neither written nor carried ([R4]).
- **Tool support is pending** (srs-rust#1164): until it ships, `repo copy` and `package export` neither write nor read `readme`, `package install --bundle` refuses a bundle that carries one (`bundle-readme-unsupported`), and a build without that support refuses a `.srsj` that carries one. Do not hand-add a `readme` to a travelling form to work around it.

### Registering a local package boundary

`srs package import` registers an existing directory inside the repository as a named package boundary. Use this when the definitions are already in the repo (not copied from outside):

```bash
srs package import --path packages/my-pkg --mode upstream-tracked --repo /path/to/repo
```

`--mode` controls divergence tracking behaviour:

| Mode | Meaning |
|---|---|
| `upstream-tracked` | Definitions came from an upstream source; divergence detection compares against reference copies |
| `local-copy` | Definitions are a local copy; no reference copies; no divergence detection |
| `local-fork` | Local fork of an upstream package; tracked but not expected to stay in sync |

Payload:

```json
{
  "ok": true,
  "command": "package import",
  "payload": {
    "selector": "packages/my-pkg",
    "id": "<boundary-uuid>",
    "namespace": "com.example.my-pkg",
    "name": "my-pkg"
  }
}
```

### Listing imported definitions with divergence state

`srs package imports` aggregates every import record across all boundaries and runs live divergence detection — comparing each installed definition's current JSON against the reference copy written at install time:

```bash
srs package imports --repo /path/to/repo --pretty
```

Payload (top-level arrays by definition kind):

```json
{
  "ok": true,
  "command": "package imports",
  "payload": {
    "generatedAt": "2026-07-01T12:00:00Z",
    "fields": [
      {
        "definitionId": "<uuid>",
        "definitionType": "field",
        "namespace": "com.example.governance",
        "name": "decision_title",
        "version": 1,
        "mode": "upstream-tracked",
        "importedAt": "2026-07-01T00:00:00Z",
        "sourcePackageId": "<uuid>",
        "sourcePackageName": "com.example.governance",
        "sourcePackageVersion": "2.1.0",
        "conflictState": "Clean"
      }
    ],
    "types": [],
    "views": [],
    "blueprints": [],
    "protocols": [],
    "relationTypes": [],
    "skippedDefinitions": []
  }
}
```

`conflictState` is one of:

| Value | Meaning |
|---|---|
| `Clean` | Current definition matches the reference copy — no local changes |
| `LocalAhead` | Current definition differs from the reference copy — locally edited |

`conflictState` is omitted when divergence detection could not run (e.g. `mode` is `local-copy` or `local-fork`, or the reference copy is missing). `skippedDefinitions` lists definition IDs for which detection was skipped.

Only boundaries with an `.srs-import/import-records.json` file are included. Boundaries registered with `package import` but without reference copies (local import modes) appear with the definitions listed but no `conflictState`.

---

## 5h. Container Slice Export (`ext:slices`, RFC-026)

A **slice** is a valid `.srs` archive whose content is a defined subset of a source repository. It uses the RFC-017 archive format — any SRS tool can open, validate, and render it. Only **container-membership closure** is defined (RFC-026); package export is a different artifact class (`package-bundle.json`, RFC-003); record-level closure is deferred.

### What `ext:slices` means in a manifest

A slice archive declares `"ext:slices"` in its own `manifest.declaredExtensions`. The source repository does **not** need to declare it. The slice archive also carries a `slice` block in its manifest:

```json
"slice": {
  "origin": { "repositoryId": "<source-repo-uuid>" },
  "spec": { "type": "container", "id": "<containerId-uuid>" },
  "exportedAt": "<ISO-8601>",
  "externalRelationRefs": [
    {
      "relationId": "<uuid>",
      "sourceInstanceId": "<uuid>",
      "targetInstanceId": "<uuid>",
      "relationType": "depends-on"
    }
  ]
}
```

The slice archive's `manifest.repositoryId` is a **new UUID** — distinct from `slice.origin.repositoryId`. A slice is a standalone artifact.

### Validation relaxations when `slice` is present

An RFC-026-aware validator MUST NOT treat the following as errors when the manifest contains a `slice` block:

- `externalRelationRefs` entries whose `sourceInstanceId`/`targetInstanceId` are absent from `instanceIndex` — these are provenance records of cross-boundary relations that were cut at export time.
- Type/field definitions not referenced by any included instance — the `package/` directory contains only definitions needed by the included content.
- An incomplete `containerIndex` — only the exported sub-hierarchy is required.
- `sourceDocumentIndex` entries with an absent `contentPath` file (tombstone state per RFC-017 R12).

The following remain errors regardless of slice status: dangling edges in the relations collection (they must go into `externalRelationRefs`, not the relations file); unresolvable `typeId`/`fieldId` references on included instances; instance schema validation errors.

### `externalRelationRefs` — what they mean

When a relation connects an included instance to an excluded instance, the producer removes it from the relations collection and records it in `slice.externalRelationRefs[]`. This is provenance data, not a defect — a non-empty list means "this slice has N cross-boundary relations to the source repository." The `relationType` values are provenance copies only; they are not subject to RFC-005 definition-lookup in the slice archive.

### CLI command: `srs slice export` (srs-rust#631, ADR-051)

```bash
srs slice export --container <containerId> out.srs --repo <path>
```

Writes the container named by the global `--container` flag as a standalone slice archive. Open or restore it like any `.srs` (`srs archive unpack out.srs --target <dir>`, WASM `loadArchive`); WASM clients produce the same bytes with `SrsRepository.export_slice(containerId)`.

What the slice carries:

- **Records:** the boundary container's entries, which become the slice's root container (the container `manifest.rootContainerId` names, RFC-052) with the outline unchanged.
- **Relations:** those whose both endpoints are included. Relations with exactly one endpoint inside go to `slice.externalRelationRefs`; relations with both endpoints outside are omitted.
- **Sub-containers:** exactly the boundary's declared `childContainerIds` descendants, transitively, each with its members (RFC-034 [R9], I-151). A declared child with no entries is carried; an undeclared container is never carried, even when all its entries are included. `childContainerIds` are copied as-is.
- **Source documents:** those cited by included records or included relations, with their content unless tombstoned.
- **Packages:** every package the slice uses, carried whole and unchanged at its source path. "Uses" means the packages holding the records' Types and the relations' RelationTypes, plus every package those definitions reference or list in `packageDependencies`. The primary `package/` is always carried. `packageRefs` to packages that are not carried are dropped. This follows the owner ruling on srs-rust#631 ahead of RFC-026 Revision 9, which replaces the Types-and-Fields-only rule.

The manifest keeps every source property except a new `repositoryId`, the boundary as `container`, `ext:slices` added to `declaredExtensions`, the `slice` block, and the `packageRefs` filter above.

Payload (`slice export`): `outputPath`, `fileSizeBytes`, `containerId`, `sliceRepositoryId`, `originRepositoryId`, `exportedAt`, `instanceCount`, `relationCount`, `containerCount`, `sourceDocumentCount`, `packageCount`, `externalRelationRefCount`.

Refusals:

- `slice-root-identity-invalid` when the container's identity entry is missing, is not at depth 0, or has descendants. A slice root must satisfy RFC-043's root identity rule, and the outline is never rewritten to make it fit.
- `slice-package-outside-repository` when a local package ref's path resolves outside the repository root. An archive cannot hold it at the same path (RFC-017).
- `slice-definition-identity-conflict` when two carried packages hold different definitions under the same `id` and `version`. The export cannot choose between them.
- An unknown container returns `container not found`.
- A repository whose catalog has errors (for example a dangling container entry) is refused. Repair it first.

`srs repo validate` on a slice reports one info diagnostic with the cut-edge count. It reports an error when `slice.spec.type` is not `container` ([R10]), when `slice.spec.id` is not the root container ([R12]), or when `repositoryId` equals the origin's ([R3]). It warns when `ext:slices` is undeclared ([R4]). A composition section naming a container outside the slice, and an unresolved `rootTypeRefs` entry, are reported as info rather than warnings.

A slice's root container is a repository root, so the RFC-013/RFC-018 root rules apply to it in full ([R12]). Inside a slice, an identity record that is not a `purpose` record produces an I-81 diagnostic at info, and a root member that anchors no container (for example a document-state or comment member) produces an I-82 diagnostic at info (RFC-026 Revision 10, owner ruling 2026-10-05); outside a slice both are warnings.

---

## 5i. MCP Server (`srs mcp serve`)

The `srs` binary can serve one repository over the Model Context Protocol (stdio), making every MCP client (Claude Code, Cursor, Copilot, Goose, …) an SRS client with the same validated write contract the CLI enforces. The server is a thin adapter over the same repository services — CLI and MCP always agree.

The generic SRS MCP surface (all tools including `container_copy` and `record_fork`, the resources below, and the blueprint prompts) is implemented once in the WASM-safe `srs-mcp-core` crate over an injected `RepositoryStore`; it owns no stdio, HTTP, `rmcp` or `tokio`. `srs mcp serve` is the native stdio adapter over it (`rmcp`/`tokio` live only in `srs-mcp`). The browser exposes the same surface as the WASM `McpSession` (`srs-bindings`) over the already-open store: `handle(message)` takes one JSON-RPC message and returns the response text. Writes land in the open working copy and are visible to the UI's reads and exports; nothing persists until the human saves in the browser. Transport (framing, auth, origin policy) is the host's job — srs-web relays it (srs-web#306). Same tools, same contracts, same diagnostics on both paths.

```bash
srs mcp serve --repo <path>      # stdio MCP server; --repo auto-detects from cwd if omitted
```

**This command does not emit the JSON envelope** — stdout carries MCP JSON-RPC for the connected client, and pre-serve failures (no repository found) go to stderr with a non-zero exit. A server serves one repository (`--repo`) or every repository of a registry (`--registry`, below). The global `--pretty` and `--container` flags parse but are ignored.

Client configuration (Claude Code `.mcp.json`):

```json
{
  "mcpServers": {
    "my-srs-repo": {
      "command": "srs",
      "args": ["mcp", "serve", "--repo", "/absolute/path/to/repo"]
    }
  }
}
```

### Serving several repositories (`--registry`, RFC-049)

```bash
srs mcp serve --registry /path/to/registry.json [--default <repositoryId>]
```

One server serves every `repository` entry of the registry (see **5c**). Its boundary is fixed when it starts.

- **Naming a repository.** A request names its repository by id: `srs://<repositoryId>/…` for resources, or the optional `repositoryId` argument that every tool takes. A request that names none goes to the **default** repository: `--default`, otherwise the first `repository` entry.
- **Locators.** A `local` path is resolved against the registry file's directory. A `remote` locator isn't served yet.
- **Startup problems are reported, not fatal.** Malformed entries, and a default with no usable entry, go to stderr, and the server starts with the rest.
- **The served list.** The server's `instructions` list the served ids, mark the read-only ones, and name the default.
- **Writes are routed.** A write goes only to the repository it names, and is refused on a `readOnly` entry before the repository is touched.

Refusals are tool errors carrying a stable `code`, checked in this order:

| Code | When |
|---|---|
| `not-in-boundary` | The named id is not a served repository (also: a read of another repository from a `--repo` server) |
| `read-only` | A write to a `readOnly` entry |
| `locator-unusable` | The entry's locator doesn't lead to a repository (no `.srs/`, unreadable manifest, or a `remote` locator) |
| `repository-absent` | Not shipped yet (srs-rust#1781; RFC-049 Revision 13): an `onDemand` entry whose locator leads to no repository, or to one with a different id. Until then such an entry reports `locator-unusable` or `id-mismatch` |
| `id-mismatch` | The located repository reports a different `repositoryId` |
| `revision-unsupported` | The located repository's `dataModelRevision` isn't the one this build reads |
| `write-not-routed` | A `--repo` server is asked to write to a repository other than its own |

Client configuration for one server over a workspace (Claude Code `.mcp.json`). The tools are then `mcp__srs__*` for every repository:

```json
{
  "mcpServers": {
    "srs": {
      "command": "srs",
      "args": ["mcp", "serve", "--registry", "${HOME}/.config/srs/registry.json", "--default", "<repositoryId>"]
    }
  }
}
```

### Resources (read surface)

The URI scheme is implementation tooling (srs-rust ADR-037), built from existing SRS identifiers:

| URI | Content |
|---|---|
| `srs://<repositoryId>/map` | Repo map: counts, package info, relation summary (JSON — same shape as `repo map`) |
| `srs://<repositoryId>/navigation` | Identity record + ordered navigation sections (JSON — same as `repo navigation`). `identity` is **optional** — see below. Each section also carries `sectionContainerId` (present, not `null`, only when that section itself roots a sub-container) — the descent hook that lets an agent walk navigation → section → sub-container without listing every container in the repository |
| `srs://<repositoryId>/tree` | Recursive `contains` tree from every auto-detected root, with depth and cycle pruning (JSON — same result as `srs tree`). One of the two zero-context entry points (RFC-042 Change H, srs#620) — read this to see the whole repository's shape before reading anything else |
| `srs://<repositoryId>/tree/{instanceId}` | The same recursive `contains` tree, rooted at one instance instead of the auto-detected roots — descend from a navigation section's or container member's `sectionContainerId` by its `instanceId`; exposed as a resource template. Both tree resources take `?maxDepth=N` (0 = roots only), `?relationType=<key>` and `?typeFilter=<namespace/name>` to bound the walk |
| `srs://<repositoryId>/agent-index` | AI orientation index: repository identity, counts, installed types (`types[].typeId`), top-level sections, suggested entry points (`entryPoints`: `[{ path, instanceId?, uri? }]`) (JSON — same as `srs repo agent-index`). The other zero-context entry point (RFC-042 Change H, srs#620) |
| `srs://<repositoryId>/record/{instanceId}` | One record or Tier-0 note (a note returns the Note shape; JSON; exposed as a resource template) |
| `srs://<repositoryId>/context/{containerId}/{instanceId}{?excludeRelationCategories}` | Everything about one record or note in one read (JSON — same as `srs context record --container`): fields, relations in both directions with neighbours inline, arrangement `entry` + `subtree`. Drop the container segment for no subtree. `?excludeRelationCategories=composition,sequence` drops edges by relation-type category; for a hub record prefer the bounded `neighbours` tool. Template |
| `srs://<repositoryId>/container/<containerId>` | Container resolve-view: authored columns + ordered members (JSON — same as `container resolve-view`). Each member carries `sectionContainerId`, same key and meaning as the navigation row above |
| `srs://<repositoryId>/composition/<compositionId>` | Rendered composition (markdown — same as `render composition`). Renamed from `view`/`documentView` (srs-rust#910, `rfc-decision-92d2da05`) — no alias is kept, per the standing zero-backwards-compatibility rule |
| `srs://<repositoryId>/attachment/{documentId}` | One attached source document. UTF-8 content is returned as `text/plain`, with `documentId` and `contentPath` in `_meta`; a binary file is returned as a JSON note (`binary: true`, `size`); an unknown document or a missing file is resource-not-found. The `documentId` is in a record's `sourceRefs` (`sourceRole: attaches`) or in `attachment_add`'s result. Template |
| `srs://<repositoryId>/type/{typeId}` | Type authoring schema (JSON — same as `type schema`): properties are keyed by `Field.name` (RFC-039) and carry `x-srs-ai-guidance`, `x-srs-description`, `x-srs-instructions`; a `vocabularyRef`-backed select field also carries `x-srs-vocabulary-terms` (key/label/description of each active term, srs-rust#1002); enumerated per type and available as a template |
| `srs://<repositoryId>/protocol` | Every installed Protocol definition: id, `namespace/name@version`, `targetType`, `stageCount` (JSON — same as `srs protocol list`) |
| `srs://<repositoryId>/protocol/{protocolId}` | One Protocol definition plus its stages sorted by `order` — the `dependsOn` walk an agent follows (JSON — same as `srs protocol get` + `srs protocol stages` combined); enumerated per installed protocol and available as a template |

Containers, compositions, **types**, and installed **protocols** are enumerated in `resources/list`; records and subtrees are read through templates (discover instanceIds via the `find` tool, container resources, or `/tree`).

**`navigation.identity` is optional.** It is present only when the root container names an
`identityInstanceId`. RFC-029 makes a root container without one **valid**, so an identity-less
repository is a supported state, not a broken one — and in that case the `identity` key is **omitted
from the JSON entirely** rather than emitted as an empty node. When it is absent:

- every root-container member appears in `sections` (nothing is excluded as "the identity"), and
- `diagnostics` carries a line naming the absent `identityInstanceId`.

Do not treat a missing `identity` as an error, and do not substitute the first entry of `sections`
for it — that inference is exactly what this contract removed (it presented an ordinary section as
the repository's identity while silently dropping it from navigation). If your surface needs a
headline for an identity-less repository, choose a presentation fallback in your own client. Set a
real identity by updating the root container (`srs container update <rootContainerId>` with
`{"identityInstanceId": "<uuid>"}`), or run `srs repo migrate-identity` to mint a
`com.semanticops.core/purpose` record. Setting the root is pointer-only (RFC-052 [R8]): it changes
only `manifest.rootContainerId`, to name an existing container, and changes no container's title,
identity or members, so it is not the way to set an identity.

### Tools

The tool set mirrors the discovery ladder and write workflows in this document. Descriptions below are the canonical tool descriptions (single-sourced from `srs-mcp`'s `tools.rs`):

- **`repo_validate`** — validate the whole repository and return the diagnostics array plus a summary. Run after every write batch; an empty diagnostics array means the repository is consistent. Diagnostics are data, not an error.
- **`type_schema`** — the authoring contract for a type by UUID (`typeVersion` optional; latest when omitted): a JSON Schema whose properties are keyed by `Field.name` — exactly the keys `record_create` `fieldValues` uses (RFC-039). Under RFC-053 each property also carries `x-srs-field-id`, the Field's identity; records are still authored by name, never by id. Each property carries the field's `aiGuidance`. An inline-composite range is expanded in place. Read this before authoring records of an unfamiliar type; discover typeIds from the type resources.
- **`find`** — the deterministic discovery query (ext:discovery): all axes optional and AND-combined (`typeId`, `typeNamespace`, `typeName`, `containerId`, `tag`, `lifecycleState`, `excludeLifecycleStates`, `tier`, `contentMatch`). Serves Tier 2 and Tier 0 (type and lifecycle filters exclude notes). Hits are BM25-ranked with a `score` by default (`rank: false` orders by `instanceId`); `contentMatch` matches every word in any order; `limit` defaults to 25. Hits carry `uri`, `typeId` (absent for notes) and `containerIds`; the reply carries `facets` over the whole match set, so `find {limit:0}` with no filters is the cheap repository map. An unknown type, `typeId` or `containerId` returns zero hits with a `warning:` diagnostic. `fieldFilters` (RFC-056) tests a Tier 2 Record's own field values: each filter names a Field by `fieldId` and carries exactly one of `in`, `notIn`, `range` (`{from?, to?}`, inclusive) or `missing`, and all filters must hold. On the CLI pass one filter per repeatable `--field-filter '<json>'`; MCP `find` and `similar` take a `fieldFilters` array. A filter with a bad shape refuses the query with `query-filter-malformed`, a filter its Field's datatype does not allow with `query-filter-misfit`; a `fieldId` that names no Field returns zero hits with a warning.
- **`similar`** — `{instanceId, limit? (default 25), ...find filters}`: more-like-this. Find-shaped hits (instanceId, uri, label, type, score) ranked by BM25 overlap with the source's characteristic terms, never the source itself; `typeId`, `typeNamespace`, `typeName`, `containerId`, `tag`, `lifecycleState`, `tier` narrow candidates; no `contentMatch`. Lexical, no embeddings. Same as `srs find --similar`.
- **`attachment_add`** — `{fileName, content | contentBase64, title?, subdir?, contentType?}`: store a file as a source document (content + `.meta.json` sidecar) and return its `documentId`. Exactly one of `content` (UTF-8 text) or `contentBase64`. Enforces the repository's `attachment_policy` (size / MIME / total): a violating file is a tool error and nothing is written. `full` profile only.
- **`attachment_link`** — `{instanceId, documentId}`: attach a stored document to a Tier-2 record (`sourceRole: "attaches"`). Unknown document is a tool error; linking an already-linked pair is a no-op that writes nothing and returns `alreadyLinked: true`. Blocked by the session write guard on a protected record.
- **`attachment_unlink`** — `{instanceId, documentId}`: remove the `attaches` sourceRef between a record and a document (the inverse of `attachment_link`); the file stays. Unlinking a pair that is not linked is a no-op that writes nothing and returns `alreadyUnlinked: true`; an unknown document or record is a tool error.
- **`neighbours`** — `{instanceId, relationType?, direction? (out|in; default both), limit? (default 25, max 100), offset?}`: bounded read of one Record's or Note's relation edges. Returns `total` and a page of `{direction, relationId, relationType, neighbour: {instanceId, uri, label, type}}`, never the neighbour record. Prefer it to the `context` resource for hub records.
- **`read`** — `{uri}`: any `srs://<repoId>/…` resource (map, navigation, agent-index, tree, record, context, container, view, attachment, type, protocol, relation-types) returned exactly as `resources/read` would, for clients that call tools but not resources (claude.ai relay). Text capped at 96000 bytes: a longer resource is cut with a trailing `[truncated: …]` notice and `structuredContent.truncated: true` (use `find` limit/offset, `tree/{id}`, `container_outline` or `record/{id}` instead). Errors are the resource errors (`-32602`, `-32002`).
- **`record_create`** — create a typed Tier-2 Record (`type` = `namespace/name`, `fieldValues` keyed by `Field.name` verbatim — read `type_schema` first; its property keys are exactly the carrier keys). Validation is enforced: missing required or unknown fields are rejected with diagnostics and **nothing is written**. Optional `containerId` adds to a container atomically.
- **`relation_create`** — assert a typed binary relation (`source [relationType] target`, forward form only). The `relationType` must resolve to an installed `RelationTypeDefinition` (RFC-005/R3) — an unknown type is a validation error.
- **`note_create`** — create a Tier-0 Note (free-text sections). Optional `containerId` adds to a container atomically.
- **`note_update`** — patch a Tier-0 Note's `title`, `tags` and `sections`. An omitted field is kept; `null` clears it, and so does `[]` for `tags` and `sections`; a value replaces (a list replaces the whole list). Retagging therefore no longer wipes the title. A call with nothing to change writes nothing. (CLI `note update` stays whole-object.) Callers that used to clear `title` or `tags` by omitting them must now send `null`.
- **`record_update`** — update an existing Tier-2 Record. By default (`fieldValuesMode: "replace"`) this is a full replace, not a patch: provide the complete set of field values you want stored. With `fieldValuesMode: "merge"` it is a JSON Merge Patch: unsent fields are kept, `null` removes a field, objects merge recursively, arrays replace whole, and a `typeVersion` change is refused. Optional `typeVersion` migrates the record to a different type version; omit to keep the stored version. Tag semantics: omit=preserve, `[]=`clear, `[...]=`replace. Returns the updated Record. Run `repo_validate` after to confirm consistency.
- **`record_transition`** — transition a record's lifecycle state as defined in its Type's lifecycle. Use `record_allowed_transitions` first to see which transitions are available. Supply either `to` (target state key) or `byTransition` (named transition, e.g. `promote`), not both. RFC-022: when the target state has a `requiresRelation` obligation, supply `fulfillment.newRecord` (spawn a successor) or `fulfillment.existingInstanceId` (adopt an existing instance). Returns the updated record, any warnings (e.g. final-state notice), and the fulfillment artifacts if spawned.
- **`record_allowed_transitions`** — return the allowed next lifecycle transitions from a record's current state. Returns `currentState` (empty string if never transitioned), a list of transitions each with `name`/`to`/`toIsFinal`/`requiresRelation`, and `isImmutable`. Read this before calling `record_transition` — an unknown transition is rejected.
- **`record_successor`** — create a successor Record and the linking relation in one atomic operation. The successor inherits the predecessor's `typeId` (and optionally a pinned `typeVersion`). `relationType` is `supersedes` or `refines`, or omitted to have the core derive it from the predecessor's lifecycle `requiresRelation` (RFC-022 R6/I-99; a structured error names the candidates when none or several). Validation is enforced before any write. Returns both the new Record and the linking Relation.
- **`note_graduate`** — promote a Tier-0 Note to a typed Tier-2 Record in one atomic step. A new Record is created from the supplied type and `fieldValues`. Optional `containerId` adds the Record to a container. A `derived-from` relation records the graduation; the Note is preserved, not deleted. Returns both the Note and the new Record.
- **`container_create`** — create a container: `title` required, `containerId` minted when omitted, `memberInstanceIds` an initial ordered outline of `{instanceId, depth?}` entries, optional `anchorInstanceId` / `identityInstanceId`. Invalid input is rejected whole. Returns the created container.
- **`container_member_add`** — add an instance to a container's ordered outline. With no position it appends at depth 0; `position` / `depth` place it absolutely, or `relativeTo` + `placement` (`before` | `after` | `into`) places it beside or under another entry in one write. Idempotent — adding an already-present member with no position or depth is not an error. Returns the container's entries in order.
- **`container_member_remove`** — remove an instance from a container's outline; its descendants are promoted one level and reported in `promoted`. Rejected (`arrangement-pointer`) for the identity or anchor entry. No-op if the instance is not a member. Returns the container's entries in order.
- **`container_member_move`** — move an entry with its run. Exactly one form: `position` and/or `depth` (absolute); `relativeTo` + `placement` (`before` | `after` | `into`); or `shift` (`indent` | `outdent` | `up` | `down`). Mixing forms is invalid params. A result that would break the outline rules, place an entry relative to itself or its descendant, or nest the root identity entry is rejected whole. Returns the container's entries in order.
- **`container_member_repair`** — remove every entry whose instance no longer resolves, promoting descendants, and report each in `removed`. Idempotent; never changes `identityInstanceId` or `anchorInstanceId`.
- **`container_outline`** — read a container's outline: `entries` and `body` (without the anchor and identity entries), each `{instanceId, depth, parentInstanceId, hasChildren, runSize, runEnd}` (`runEnd` = exclusive index of the entry's run in the same list). Use it instead of deriving parents or run ends from the flat entries.

A **rejected write is a tool-level result** (`isError: true` with the service diagnostics as text), not a protocol error — agents read the diagnostics and correct the input, exactly as with the CLI envelope.

---

## 5j. OKF Bundle Export (`srs render okf-bundle`)

`srs render okf-bundle` exports a container as a **Google Open Knowledge Format (OKF) v0.1** folder: one Markdown file per member instance plus an `index.md` listing them. The file order respects `precedes` relations among members; ties use `createdAt` ascending, then `instanceId` ascending as a secondary tiebreak — the same tiebreak pattern RFC-013 pins for navigation-order determinism.

```bash
srs render okf-bundle \
  --repo <path> \
  --container <containerId> \
  --output <output-dir>
```

The output directory is created if absent. All member instances are written; members not found in the store produce a diagnostic entry rather than an error, so partial containers export cleanly.

**File layout:**

```
<output-dir>/
  index.md                     # container title + bullet list of links
  <slug>-<id8>.md              # one file per instance (slug = display-label slugified)
  <id8>.md                     # (when slug is empty — label has no alphanumeric chars)
```

Each instance file has a YAML frontmatter block followed by a Markdown heading and (for Notes) section content:

```yaml
---
srs_id: <instanceId>
type: <namespace>/<typeName>    # or "note" for Tier-0 Notes
<fieldName>: <value>            # one line per field (JSON-serialised value; strings are quoted)
---
# <displayLabel>

<note section content...>
```

**Payload (`render-okf-bundle`):**

```json
{
  "fileCount": 4,
  "outputDir": "/tmp/my-okf-export",
  "diagnostics": []
}
```

`fileCount` includes `index.md`. `diagnostics` carries the IDs of any member instances that were not found in the store (soft errors — the bundle is still written for all resolved members).

**Negative case:** a `--container` that does not exist returns `ok: false` with a `ContainerNotFound` error, and no output directory is created.

---

## 6. Common Traps

### The direct-write trap
Repository membership is tree-authoritative: a record file discovered under a reserved instance root is a member of the repository simply by being there — the repository's catalog, enumerated from the tree, is the authoritative membership list (RFC-038 [R1]). There is no `manifest.json → instanceIndex` to consult; it is retired (RFC-038 [R2]). The manifest names the root container by `rootContainerId`, and the root container is stored in `containers/` like every other container (RFC-052, `dataModelRevision` 10). Each container is a directory `containers/<containerId>/` (RFC-051, `dataModelRevision` 11) of a one-line head and one one-line entry file per member: membership edits touch only the entries they change, so two agents adding to one container no longer conflict. Write them through `srs container members add/remove/move` as before; never hand-edit entry keys. The CLI enumerates and validates as it writes. A direct file write reaches the tree — and so becomes a member — without going through that validation, so a malformed or invalid file can enter the repository silently. The CLI manages this automatically. Direct file writes do not.

### The partial-update wipe
A default `record update` (`fieldValuesMode: "replace"`) stores exactly the `fieldValues` you send, so sending only the field that changed removes every other field. Either send the complete object, or opt in with `"fieldValuesMode": "merge"` and send only the change (`null` removes a field). MCP `note_update` is a patch: an omitted `title`, `tags` or `sections` is kept, and `null` clears it. See [Updating a Record](#updating-a-record).

### The typeId-wins rule
A Record carries both `typeId`/`typeVersion` (authoritative) and `typeNamespace`/`typeName` (denormalized hints). If they conflict, `typeId` wins and the Record is invalid. Do not try to fix a broken Record by patching the name fields — fix the `typeId` or recreate the Record.

### Relations are not inline
Records do not contain their relations. Relations live in `relations/relations.json` (or the path declared in `manifest.json → relationsPath`). A record that looks complete when read in isolation may have significant relations elsewhere. Always run `srs relation list --repo <path>` when building a picture of a record's context.

### repositoryId is immutable
The `repositoryId` in `manifest.json` uniquely identifies this repository across all time and space. Never change it, even when copying or exporting a repo. If you need a new logical repo, create one with a new ID.

### Field semantics are immutable
Field definitions cannot be overridden by the Types that use them. `displayLabel` in a FieldAssignment is rendering-only — it does not change what a field means. If you need different semantics, you need a different Field with a new UUID.

### Version lineage
Changing a Field's `namespace` or `name` requires a new UUID — it is a new Field, not a new version of the old one. Version increments within the same UUID lineage only. The same applies to Types.

### containerType is an advisory hint, not the join (RFC-009)
A `DocumentView` selects which `Container`s it applies to via `rootTypeRefs` — a list of version-exact `ExactTypeRef` (`{ typeId, typeVersion }`) anchors matched against a Container's root Record's resolved Type. `containerType` on both `DocumentView` and `Container` is a soft-deprecated, free-string back-compat hint; it is **not** the load-bearing join when `rootTypeRefs` is present. Two `repo validate` diagnostics are **advisory `Warning`s** — they do not make the repository or container invalid, and `ok`/exit code are unaffected:
- **I-63** — a `rootTypeRefs` entry that does not resolve to a package Type (it is simply ignored for matching).
- **I-64** — a Container whose `containerType` does not equal its root Record's resolved Type `name` (the hint is stale). Fix by updating `containerType` to the bare type name, or ignore it. Filter views by anchor with `srs document-view list --root-type <typeId>`.

### Container tags and vocabulary resolution (RFC-009 I-65)
Container `tags` follow the same vocabulary resolution rules as Record tags (RFC-006). When a Vocabulary in the package declares Terms for a given tag key, Container tags bearing that key **MUST** resolve against those Terms. Free-string tags are valid when no Vocabulary governs the key.

### `containers_for_instance` is a normative core operation (RFC-009 I-66)
The reverse lookup `containers_for_instance(instanceId) → Container[]` is a **normative** SRS operation, not an implementation detail. A Container includes an instance if the instance is the `instanceId` of an entry in `Container.memberInstanceIds` (read flat, ignoring `depth`, RFC-043 [R3]), or of a container in its `effective(C)` closure over `childContainerIds`.

Membership is a declared selection only. The branch that once derived membership by traversing a `contains` Relation from the Container's root instances is retired — `rfc-decision-0750c62f` (RFC-034 Change C, adopted): a `contains` edge is a semantic composition claim, never membership evidence, and Invariant I-66's traversal branch is superseded. A `contains` edge may target any instance, Tier-0 Note or Tier-2 Record alike — nothing in the Relation model restricts its endpoints to typed Records.

CLI: `srs container list --member <instanceId> --repo <path>`. The result is consistent with the current `memberInstanceIds` entries in the repository. There is one membership list: `rootInstanceIds` no longer exists (RFC-043 [R4], `dataModelRevision` 8).

### Building a navigation section: the anchor is an entry (RFC-043 [R19], I-82)

A container that represents a navigation section names its anchor record in `anchorInstanceId`, and the anchor is an entry of `memberInstanceIds` like any other member (`rootInstanceIds` is removed). The section container of a record is the Container whose `anchorInstanceId` equals the record's id; a container with no anchor has no section link, which is not an error, and two containers naming the same anchor produce the `section-container-ambiguous` diagnostic. Set `identityInstanceId` to the same record when the container is the section's identity. In the root container (the container `manifest.rootContainerId` names) the entry order is the navigation order: a depth-0 entry is a navigation section and a deeper entry nests under its derived parent. **I-82** ("each non-identity section root SHOULD be the anchor of some Container in the container set") is an advisory `Warning` and is easy to miss: a record listed in the root container with no container anchored on it fires it.

Build or fix a section with `srs container members add <containerId> <instanceId> [--position N] [--depth D]`, `members move` and `members remove`; do not hand-write entries.

Place entries relative to one another instead of computing positions and depths by hand (RFC-043 Change D, srs-rust#1156):

- `srs container members move <containerId> <instanceId>` takes exactly one of `--before <ID>` / `--after <ID>` (sibling, beside that entry's run), `--into <ID>` (last child), `--indent` (depth + 1, clamped to the previous entry's depth + 1; a no-op when clamped), `--outdent` (depth - 1; adopts following deeper entries), `--up` / `--down` (swap with the previous / next sibling run; a no-op at the first / last). These conflict with `--position` / `--depth`.
- `srs container members add <containerId> <instanceId> --before|--after|--into <ID>` adds and places in one write (rejected when the instance is already a member).
- `srs container members outline <containerId>` returns `{containerId, anchorInstanceId, identityInstanceId, entries, body}`; each entry is `{instanceId, depth, parentInstanceId, hasChildren, runSize, runEnd}`, and `body` is the entries with the anchor and identity entries set aside by the promoting removal (the renderer's rule). Read it instead of deriving parents or run ends from the flat list.
- Rejections: placing an entry relative to itself or its own descendant (`arrangement-target`); any result that nests the root identity entry or gives it children (`arrangement-identity`, [R2]). The identity entry's position is not pinned.

The working shape lives in `containers/` in the-greenman/srs-programme (moved out of `srs` at #786, published, not local): each phase container names its anchor record in `anchorInstanceId` and lists it as an entry. `srs repo navigation` renders all five sections (phase 5 "Read as a human" added 2026-09-17) in the root container's entry order with zero diagnostics against that shape.

### Blueprint.rootTypes must be ExactTypeRef[] (RFC-009 I-78, Change E)
`Blueprint.rootTypes` uses the same `ExactTypeRef` shape as `DocumentView.rootTypeRefs` — **both** `typeId` (UUID) and `typeVersion` (integer ≥ 1) are **required**. Each entry MUST resolve against the Package at Blueprint load time; an unresolvable entry produces a diagnostic but does not invalidate the whole Blueprint.

This completes the fully UUID-anchored typed chain: `Blueprint.rootTypes → DocumentView.rootTypeRefs → Container.anchorInstanceId`. No string joins remain in this linkage.

**Migration:** existing Blueprint files whose `rootTypes` entries carry only `typeId` (no `typeVersion`) will fail `blueprint.json` schema validation and produce a diagnostic. Add the `typeVersion` integer to restore full ExactTypeRef conformance. An empty `rootTypes: []` array is valid.

### Container membership must name an instance that exists ([R13]/[R24])

`srs container members add` requires the instance id to resolve to a real instance in the repository. Create the Note or Record **first**, then add it to the container. An id that resolves to nothing is rejected with `ok: false`:

```console
$ srs container members add --repo <path> <containerId> ""
{"ok":false,"diagnostics":["invalid input: instance_id must not be empty"]}

$ srs container members add --repo <path> <containerId> dddddddd-dddd-4ddd-8ddd-dddddddddddd
{"ok":false,"diagnostics":["instance not found: dddddddd-dddd-4ddd-8ddd-dddddddddddd"]}
```

This is stricter than it may look, and deliberately so. A `memberInstanceIds` entry that resolves to nothing is a fatal `SRS038-R13-DANGLING-REFERENCE` diagnostic, and under [R24] a fatal diagnostic fails the *whole* catalog load — so persisting one does not break the container, it makes **every** command on the repository fail, including the ones you would use to inspect or undo it.

**Recovery.** If a repository is already in that state (from an older binary, an import, or a hand-edited file), do **not** hand-edit JSON. Two commands still work, by design:

1. `srs repo validate --repo <path>` — reports diagnostics rather than failing on them, and names both the offending container and the dangling id.
2. `srs container members remove` and `srs container members repair` — removal can only ever *reduce* the reference set, so it is treated as a repair operation and works on a repository nothing else can load. `repair` removes every entry whose instance no longer resolves and promotes the entries beneath it (RFC-043 [R20]); a removed entry never leaves a depth jump.

```console
$ srs repo validate --repo <path>
{"ok":false,"diagnostics":["[containers/c-2222.json] SRS038-R13-DANGLING-REFERENCE: container memberInstanceIds 'dddddddd-…' resolves to nothing in the instance set"]}

$ srs container members remove --repo <path> <containerId> dddddddd-dddd-4ddd-8ddd-dddddddddddd
{"ok":true,...}                                    # repository loads again
```

Note that `srs container create` and `srs container update` take the entry list wholesale. They reject an invalid arrangement (first entry not at depth 0, a depth rising by more than one, a duplicate id: `arrangement-depth`, `arrangement-duplicate`) and an id that resolves to nothing. Run `srs repo validate` after either.

### Copying a document and forking an element (`container copy`, `record fork`)

Many-document work without duplicating content (srs-rust#1136):

```bash
srs container copy --repo <path> <containerId> [--title "My copy"] [--new-id <uuid>]
srs record fork --repo <path> --container <containerId> <recordId>
```

- `container copy` makes a new container that SHARES the source's member records: the outline is copied verbatim and `childContainerIds` are shared by reference. The one exception is the anchor (title) record: it is forked (below) and the copy's `anchorInstanceId`, outline entry and, if it named the anchor, `identityInstanceId` point at the fork, so two containers never share an anchor. The repository root container cannot be copied; an existing `--new-id` is refused.
- `record fork` ("make local copy") needs the global `--container` (it is required): the record and its nested children (its outline subtree in that container) become NEW records of the same type and field values, each with one `derived-from` edge (fork to original), swapped in place into THAT container only. Every other container keeps the originals. The anchor/identity entry, a non-member and the root container are refused.
- Forks are attributed to the session actor (`createdBy`), never the original's. Only field values carry over (not tags or meta), and only the `derived-from` edge: the original's other relations and comments stay with the original.
- The same operations are the MCP tools `container_copy` and `record_fork` and the WASM methods `copy_container` and `fork_record`.

### Shared-ownership containers must use members add/remove, never update (srs#732)

The wholesale-replace behaviour noted just above is safe for a container with a single writer. It is not safe when more than one writer contributes members to the same Container — several stages of a migration script, two agents, a script plus a human. A writer that calls `container update` with only the ids **it** knows about silently deletes every member contributed by the others, because `update` replaces the field rather than merging into it. `srs repo validate` stays green afterward — a container that has lost members is still structurally valid, so nothing signals the loss.

**Rule:** if a Container has more than one writer, each writer MUST use `srs container members add` / `srs container members remove` (or `members move`) for the subset it owns, and MUST NOT call `container update` for `memberInstanceIds`. Reserve `update` for a single-owner container, or for a writer that has just read the full current membership and is deliberately replacing it. The same hazard applies to `childContainerIds` — any field on a shared container that `update` replaces wholesale carries it.

### Presentational vs semantic ordering (RFC-043, RFC-015 [N+28])
Do not create `precedes` relations to achieve a presentational goal. `precedes` is the SRS relation for semantic sequence — the kind of ordering where a different arrangement would be semantically *wrong* (e.g. Step 1 must precede Step 2). A document's presentational order and nesting (newest-first decisions, manual curation, an outline) are declared on its Container as the ordered list `memberInstanceIds`, whose entries carry an `instanceId` and an optional `depth`. Nesting is derived from depth, never stored: an entry's parent is the nearest preceding entry with a smaller depth; the first entry has depth 0 and a depth rises by at most one per entry. Order is data: no tool sorts the entries.

A Composition section names no record and declares only `ordering.source`:

```json
{
  "sectionId": "decisions",
  "source": { "type": "container-subset" },
  "ordering": { "source": "arranged" }
}
```

`"arranged"` renders the container's entries in their own sequence and at their own depth (heading level `3 + depthOffset + depth`, clamped at 6 with a diagnostic); `"rule"` (the default) orders by `ordering.fieldId` or Rule [N+12] and ignores depth. An arranged section MUST NOT carry `ordering.fieldId` or `containerScope: "subtree"`. It omits `containerId` and renders the container being rendered (`srs render composition --container <id>`); a supplied container never replaces a literal `containerId` a section carries: it fills only sections that name none, and where every arranged section names its own, it selects the sections that name it and gives an error diagnostic when none does (RFC-043 [R9] Revision 14, decision 83b841f1; the reference CLI still re-points until srs-rust#1510). The literals that exist are an enforced allowlist (`scripts/check-composition-container-literal.mjs`, srs#851), and new ones fail the check. Edit the arrangement with `srs container members add|move|remove`: removing an entry promotes its descendants one level, and moving an entry moves its whole run. `ordering.memberOrder` is retired (a revision-7 corpus is migrated by `srs repo apply-migration --id rfc043-container-entries`).

Creating `precedes` for presentation pollutes the semantic graph permanently — tooling cannot distinguish semantic from presentational `precedes` edges, and the relation persists even when the DocumentView is removed.

### Declaring the default repository presentation (RFC-015 [N+31])
When a repository has a canonical presentation, declare it in `manifest.json` so conformant viewers open it by default:

```json
"renderedPresentations": [
  { "viewId": "<DocumentView-UUID>", "isDefault": true }
]
```

The first entry with `isDefault: true` is the default; when none carry `isDefault`, the first entry is the default. When `renderedPresentations` is absent or empty, viewer falls back to implementation-defined selection. `viewId` MUST resolve to a DocumentView in the active package(s) — a resolution failure is a validation error. `format` and `outputPath` are informational hints for render tooling and do not affect viewer selection.

### Rendering a composite as a table — the dispatch goes on the View, never the Type (RFC-036)

A structured composite is a Field with `fieldType.datatype: "ref"` and `mode: "inline"`; its `cardinality` decides whether it carries one value or a list. To render one as a table, **bind it in the View**, not in the Type:

```jsonc
// ext:views-l1 — FieldView, the most specific site
{ "fieldId": "<composite-field-uuid>", "order": 0,
  "compositeRenderer": { "renderer": "table" } }

// ext:views-l2 — DocumentSection.compositeRenderers (primary), or DocumentView.compositeRenderers (default)
{ "fieldId": "<composite-field-uuid>", "renderer": "table" }
```

Resolution is most-specific-wins: `FieldView` → `DocumentSection` → `DocumentView` → unbound. A `FieldView` carrying no `compositeRenderer` is *not* an override — it falls through. To cancel a broader binding, set `"renderer": "baseline"` explicitly.

The `table` renderer expects the composite's `rangeType` to carry `rows` (a `ref`/`inline`/`list` field over a row Type whose `cells` is `string[]`), and optionally `columns` (`string[]`), `widths` (`number[]`, constrained to `[0,1]`), `subheading` and `label`. Roles bind by `Field.name` by default; pass an explicit `roles` map of role → `Field.id` when your field names differ. An unrecognised renderer, or an unsatisfied required role, falls back to composite **baseline** rendering with a diagnostic — it never suppresses content.

Two traps worth stating plainly:

- **Do not put table data in a text field as JSON.** The pre-RFC-036 pattern encoded `columns`/`rows` as JSON strings for the renderer to parse. Model the real structure instead — the type system can express it, and a serialised string in a text field is not an acceptable substitute.
- **Do not reach for `FieldGroup`.** It is deprecated (RFC-032 Change E) and retires with its `compositeRenderer` at the #242 cutover. New authoring uses composite range plus a view-owned binding.

---

## 7. Reading CLI Output

All commands return a JSON envelope:

```json
{ "ok": true, "command": "...", "version": "...", "payload": { ... } }
```

Always check `ok` before reading `payload`. On failure, the envelope has `ok: false` and two parallel arrays (srs-rust ADR-053):

```json
{ "ok": false, "command": "relation-type delete", "version": "...",
  "diagnostics": ["cannot delete relation-type '<rt-id>': still referenced by [<relation-id>]"],
  "errors": [{ "code": "cannot-delete-in-use",
               "message": "cannot delete relation-type '<rt-id>': still referenced by [<relation-id>]",
               "details": { "entityType": "relation-type", "id": "<rt-id>", "usedBy": ["<relation-id>"] } }] }
```

- **Branch on `errors[i].code`**: a stable kebab-case identifier such as `lifecycle-not-defined`, `cannot-delete-in-use`, `instance-not-found`, `invalid-input`, or the RFC-046 `actor-supplied`. Read the variant's structured fields from `errors[i].details`.
- **Never parse the message.** `message` and `diagnostics[i]` hold the same human text, and it may change. `errors` and `diagnostics` have the same length and order.
- **`unclassified`** marks a failure with no code assigned yet (srs-rust#1343). Treat it as an opaque failure.
- **WASM bindings** throw a JS `Error` with the same `.code` and `.details`.
- **MCP tool errors** carry the same object as `structuredContent`, with `isError: true`.

Exit code `0` means the command ran. It does not mean the data is valid. For `repo validate`, read `ok`, then `payload.summary` and `payload.diagnostics` (objects); the payload has the same shape on `ok:true` and `ok:false` (srs-rust ADR-053, srs-rust#1314).

Use `--pretty` for human reading. Omit it when piping to `jq` or a script.

---

## 8. Ordering: Read, Then Write

Never write to an SRS repo without first reading the current state of what you intend to change. The sequence is always:

1. `srs repo map` — orient
2. `srs <entity> get` or `srs <entity> list` — read current state
3. `srs <entity> create/update/delete` — write
4. `srs repo validate` — confirm no diagnostics

Multi-step operations (create a record and add it to a container, for example) should be treated as atomic from the agent's perspective: plan all steps before executing any, and validate once at the end.

---

## 9. When the CLI Cannot Help

If a command is missing or broken, the correct response is:

1. Note the gap explicitly in the task log or commit message.
2. Make the minimal direct JSON edit required.
3. Validate with `srs repo validate`.
4. File the missing capability as a known gap — do not build workarounds that become load-bearing.

Do not silently bypass the CLI. The gap is signal.
