# Exploration: typed attributes on a relation

Issue: srs#1014. Answers SP-163 "A data design cannot be carried whole into SRS". Non-normative: this note decides nothing and changes no rule. It recommends, and ends in a closing note and one conditional RFC request for the owner's routing.

## The question

A Relation carries `notes`, `meta` and `sourceRefs` and no typed fields (`docs/schema/2.0/relation.json`). Facts that belong to the link (a vote's weight, a membership's role, a citation's page range) have no checked home. Is the answer (A) reification, a record for the edge with two relations around it, or (B) a typed attribute set on the edge?

## What the corpora show (checked 2026-12-02)

1. **programme `attended-by`**: 38 edges in `srs-programme/relations/`, none carries `meta`, `notes` or any attribute. The "role at the session" the issue names has not been needed in practice; sessions record who attended and nothing about how.
2. **method `leans-toward`**: the relation type's own description says "No weights", a deliberate choice. A typed attribute would be the exact thing that choice declined.
3. **muSrs `authored-by`**: retired 2026-10-28 (muDemocracy.org#397). Its attribute-like job, who made a record, moved to the engine-stamped `createdBy` (RFC-046), not to a typed edge. Provenance of an edge is already carried by `createdBy` on the Relation itself.
4. **The spec has declined this once.** `confidence` and `status` were removed from Relation (srs#441) rather than typed. The cases above agree with that ruling: none of the three first-party candidates now needs an edge attribute.
5. **Relation types declare no attribute type.** `RelationTypeDefinition` (`docs/schema/2.0/relation-type.json`) has `canonicalDirection`, `inverseType`, `irreflexive` and `requireSameType` only. Option B would add a field there (for example `attributeType: ExactTypeRef`), validated like a record's `fieldValues`.

Not found in the first-party corpora: a design that needs a typed edge attribute and cannot be expressed another way. The motivating cases (vote weight, membership dates, citation page range) come from external data designs named in SP-163, not from a first-party one.

## Options

| | Option | Opens | Shuts | Serves |
|---|---|---|---|---|
| A | **Reification**: a record for the edge (a Type with the attributes), plus two relations | Checked, typed attributes today; keeps Invariant 16 (binary edges); no spec change | Direct edge traversal: `neighbours`, tree and chain see the edge record, not the link; two hops where a reader expects one | One way per goal, spec stability |
| B | **`attributeType` on `RelationTypeDefinition`**; the Relation carries typed values | One hop, checked attributes on the edge; relational projection (srs-rust#1603) gets columns on its `relation` table | A second route beside reification for the same goal; revisits srs#441 and "relations are claims, not records"; Relation schema, `relation.json` and every projection change | Directness |
| C | **Typed `meta`**: the relation type names a schema for `meta` only | Checking with no new field; no new Relation property | `meta` stays an escape bag by name; typing it blurs the boundary the substrate-bag decisions drew | Smallest change |
| D | Do nothing | No change | Designs that need edge facts stay on reification or prose in `meta` | Stability |

Reification was tried on paper for the one real candidate, `attended-by` with a role. It needs a Type (session, person, role), two relations per attendance, and the 38 existing edges would each become three objects. For facts nobody records today that cost is not paid, so the exercise did not run further.

## Recommendation

Do nothing now (D), and write reification (A) down as the documented pattern. Reasons:

- No first-party case needs B or C: attributes are unused on 38 edges, declined on purpose in `leans-toward`, and replaced by `createdBy` where `authored-by` carried them.
- The layer test favours A: a fact with its own attributes and lifecycle is a thing, and SRS has a record for things. A typed edge makes the Relation a second kind of record.
- B reopens a spec ruling (srs#441) on evidence that is entirely external, which the Charter Check should not accept alone.
- What A lacks is traversal. That is a tooling question (let `neighbours` and chain view through an edge record) and cheaper to answer than a new Relation shape. A follow-up exploration on traversal through reified edges is the useful next step if the owner wants one.

## What would change this

- A first-party design that must query "edges where attribute = x" in one hop and cannot accept two.
- The relational projection (srs-rust#1603) showing that reified edges make the generated schema unusable for a real consumer.
- A second external design carrying a typed edge attribute that reification demonstrably fails.

## Not verified here

No prototype was built. The `attended-by` count comes from `srs-programme/relations/` on master at the time of writing. The cost of reification is argued, not measured. The Charter Check (cell and decision mode) is left for an RFC's Stage 1.5, which this note recommends not starting yet.

## Closing note and conditional RFC request (owner routes; not filed by this run)

Recommended: close srs#1014 with this note, naming reification as the standing pattern. If the owner prefers to keep it open, the only RFC request worth filing is B (relation type `attributeType`), and only once one of the "what would change this" conditions holds.
