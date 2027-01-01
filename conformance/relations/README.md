# Relation-layer conformance fixture

Executes recorded relation rules as a fixture (srs#180; R10 of the relation principles, srs#171). It adds no rule: every scenario cites the rule it checks. Run it with the pinned CLI:

```bash
export $(node scripts/fetch-pinned-srs.mjs)
node tests/relation-conformance/run.mjs
```

- `fixture-repo/` is one small SRS repository at `dataModelRevision` 13 (its `doc_flow` states were given `version` and `namespace` by the registry migration `rfc006-lifecycle-state-identity`, srs#1027), built with the pinned CLI (`repo create`, `field create`, `lifecycle create`, `type create`, `record create`, `record transition`): a `doc` type with the `doc_flow` lifecycle (`draft`; `superseded` with a hard `requiresRelation` on an incoming `supersedes`; `reviewed` with an advisory one on an incoming `refines`) and three documents, one of which rests in `reviewed`.
- `scenarios.json` holds each case: the rule, the CLI steps, the expected envelope (`ok`, error code, diagnostic text) and, where it matters, what `repo validate` reports afterwards. Expectations were produced by running the pinned build.
- `cross-repository-scenarios.json` holds the cases for links into another repository (RFC-062, srs#1112), run by the same runner. Its `$comment` says what it adds to the format: a partial match on the payload, and steps made against a server that holds the fixture and a second copy of it under another id. The second copy has the same instance ids, so a tool that compares ids alone fails.
- The runner also alters expectations of both files in memory and requires the run to fail (the bite pass), so the check cannot pass vacuously.

## Cases and their rules

| Case | Rule | Expected from the pinned build |
|---|---|---|
| dangling target / source | mechanism *Resolution invariants* (`mechanism-eec1e40c`) | write refused, `relation-validation` (`relation-endpoint-unknown`) |
| unresolvable relation type | `mechanism-eec1e40c` V1 | write refused, `relation-validation` (`relation-type-unknown`) |
| containerId as source / target | I-20 | write refused, `relation-validation` (`relation-endpoint-unknown`: a container id resolves to no instance) |
| hard `requiresRelation` unsatisfied | I-98 | transition refused, `lifecycle-relation-required` |
| hard `requiresRelation` satisfied | I-98 | transition allowed once the relation exists |
| advisory `requiresRelation` | I-98, I-100 | transition allowed; `lifecycle-advisory-relation-unsatisfied` warning at rest, no error |
| sourceRole outside the closed set | I-88 (RFC-023 closed enum) | write refused, `invalid-input` |
| foreign end whose ids are not UUIDs | RFC-062 [R1], [R6] | write refused, `relation-validation` (`relation-foreign-id-malformed`; srs-rust#1794) |
| both ends foreign | RFC-062 [R2], [R6] | write refused, `relation-not-local` |
| the holder's own id given | RFC-062 [R1], [R3] | written as absent; the other id in lower case |
| link outside the boundary | RFC-062 [R4], [R5], [R6], [R10] | written with the warning `not-in-boundary`; validates with no error; listed with its repository id |
| link inside the boundary | RFC-062 [R6] | written when the record is there; refused, `target-not-found`, when not |
| delete a record with a namesake elsewhere | RFC-062 [R9] | its own links go, the namesake's stay |
| slice | RFC-062 [R8], [R11] | the link of a carried record is carried whole and never listed as cut |

## Pending

- **I-88 key collision** (`relation-type-key-equals-source-role-collision`): the pinned build accepts a relation type keyed like a `sourceRole` value and reports nothing at rest, against I-88's MUST. Filed as srs-rust#1610. The scenario is not run until that lands; then drop its `pending` block.

- **`repository-absent`** (RFC-062 [R4], [R6]; RFC-049 [R18]): no build has this outcome yet (srs-rust#1781), so no scenario covers it.

## RFC-062 rules without a scenario

`requireSameType` on a foreign end ([R5]); `foreign-endpoint-unresolved` at rest ([R4]); the outcomes `id-mismatch`, `revision-unsupported` and `locator-unusable` ([R4], [R6]); the order of refusals ([R6]); traversal ([R7]); the rewrite of a stored self-id and `revision-too-old` ([R8]).

## Needs a ruling (left out, not added)

No recorded rule says what a build must do with these, so no scenario encodes one:

- a duplicate edge (same type, source and target twice);
- `precedes` fan-out (one source with several `precedes` targets);
- a legacy `relationType` key inside a SourceReference (the pinned build ignores it silently; RFC-023 says `sourceRole` replaces it, but no rule says to refuse it).

A relation that dangles *at rest* cannot be written through the CLI (the write is refused), so it has no fixture here; `repo doctor` covers repair.
