# Exploration: a ref field that ranges over more than one Type

Issue: srs#1013. Answers SP-163 "A data design cannot be carried whole into SRS". Non-normative: this note decides nothing and changes no rule. It recommends, and ends in an RFC request (below) for the owner's routing.

## The question

A `ref` field names exactly one `rangeType` (`ExactTypeRef`, `docs/schema/2.0/field.json`). A design where a comment points at any record, a citation at a source or a passage, or an owner column at a person or a group has no field-level home. Is the answer (A) "relations are the polymorphic escape, make their endpoints checkable" or (B) "fields get a union range"?

## What the engine does today (checked 2026-12-02)

1. **Reference validation is exact.** RFC-039 [R14] (`srs-rust/crates/srs-repository/src/validation.rs`) resolves a reference-mode value to an indexed instance and fails with `ReferenceTypeMismatch` when the target's `(typeId, typeVersion)` differs from the declared `rangeType`. A base Type as the range does **not** accept instances of its subtypes. So the shared-parent route named in the issue ("ext:type-inheritance already gives subtype sets") is not available to fields today, even though the engine already computes the sets (`Package::subtypes_of`, srs-rust#1124) for blueprint projections.
2. **Relations are untyped at the endpoints.** `RelationTypeDefinition` (`docs/schema/2.0/relation-type.json`) carries `canonicalDirection`, `inverseType`, `irreflexive` and `requireSameType` and nothing that says which Types its source or target may be. `requireSameType` is the only endpoint constraint, and it is a boolean.
3. **First-party designs already work around it.** muSrs `com.mudemocracy.argument/challenges` has the description "Test or causal record challenges Argument or causal record": the domain exists only as prose. The programme's `comments-on` is the same shape (any record). In `srs-programme` the only `ref` field in use is `objective_rank`, a single-range case, so the programme has not needed a union field.
4. **Projection has no home for either.** The JSON Schema emitter (`projection-rules.md`) already produces `oneOf` for `SectionSource` and `FieldView.fieldViews`, but both are exclusions from the metamodel because the metamodel has no union datatype. A union range on `FieldType` would hit the same gap, and the relational projection (srs-rust#1603) has no single foreign-key target for it.

## Options

| | Option | Opens | Shuts | Serves |
|---|---|---|---|---|
| A | **Relations are the escape; add declared endpoint domains** to `RelationTypeDefinition` (source and target Type sets, optional) | Checkable polymorphism with no new field datatype; fixes the prose-only domains above; one way per goal for "points at one of several" | A typed field that holds the link inline; a form editor still has no ref widget to bind | One way per goal, Invariant 16 (binary edges) |
| B | **`rangeTypes: [ExactTypeRef, ...]`** on `FieldType` | Inline union refs in a record's own `fieldValues`; one editor widget with a closed menu | A second route beside relations for the same goal; metamodel needs a union primitive it lacks; `type_schema` and the relational projection each need a defined emission | Type safety at the field |
| C | **Subtype-aware `rangeType`**: a base Type range accepts instances of its `ext:type-inheritance` subtypes | Union of related Types with no new syntax; reuses `subtypes_of`; `oneOf` over a known set in the schema projection | Unions of unrelated Types (person or group needs a shared base, which a designer may not want) | Layer test: Type system, not a new field construct |
| D | Do nothing | No spec change | Designs keep prose-only domains and untyped refs | Stability |

## Recommendation

Do A and C together as two small RFC requests, defer B.

- C answers the common case (a family of related Types) with no new syntax, and it already has an engine seam. It does change what [R14] means, so it is Door 2 or Door 3 against RFC-039, not a fixup.
- A answers the cases C cannot (unrelated Types) at the Relation layer, where the escape already lives, and turns today's prose domains into checked ones. This is the layer-test answer: polymorphic reach across unrelated Types is a claim about an edge, not a property of a field.
- B is the only option that adds a second route to the same goal, and it needs a metamodel union primitive that the emitter notes list as a standing gap. Revisit it only if a first-party design needs an inline union over unrelated Types that a relation cannot carry.

## What would change this

- A first-party design that must keep the link inline in `fieldValues` over unrelated Types (evidence for B).
- A finding that subtype-aware validation breaks version pinning: a ref to a base at version N must decide which subtype versions count.

## Not verified here

Both RFC-ready answers rest on reading the sources named above; no prototype was built, and the `oneOf` emission for option C was not tried. The charter check (cell and decision mode) is left for the RFC's Stage 1.5.

## RFC requests (owner routes; not filed by this run)

1. Relation type endpoint domains (option A).
2. Subtype-aware `rangeType` (option C).
