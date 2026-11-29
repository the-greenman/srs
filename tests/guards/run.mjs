#!/usr/bin/env node
/**
 * tests/guards/run.mjs — the negative tests for the enforcement checks (#308, #311, #391, #522).
 *
 * All three pass over the live tree today, which is the whole problem with trusting them: a check
 * that has never been watched fail is indistinguishable from one that cannot fail. Each case
 * below drives the real check script against a fixture tree (the scripts take an optional root
 * argument for exactly this) and asserts BOTH halves — that the violating fixture is rejected with a
 * message naming the offender, and that the same fixture minus the violation passes. Asserting on
 * the message, not just the exit code, is what stops a check that fails for an unrelated reason
 * (a crash, a missing directory) from reading as a working guard.
 *
 *   node tests/guards/run.mjs
 */
import { mkdtemp, mkdir, writeFile, rm, readFile, cp } from "fs/promises";
import { spawnSync } from "child_process";
import { tmpdir } from "os";
import { join, resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { rmSync } from "fs";
import { storeContainer } from "../../scripts/lib/container-entries.mjs";

// `fileURLToPath`, not `new URL(..).pathname` — the same percent-encoding trap both guards document
// against. Getting it wrong here breaks every case under a checkout path containing a space.
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

let failures = 0;

/** Store a logical container in the revision-11 directory form (RFC-051 [R1]), replacing any earlier one. */
function writeContainer(repoDir, container) {
  rmSync(join(repoDir, "containers", container.containerId), { recursive: true, force: true });
  storeContainer(repoDir, container);
}

/** Run a check script with explicit args; returns {code, out}. */
function runScript(script, ...args) {
  const r = spawnSync("node", [join(REPO, "scripts", script), ...args], { encoding: "utf8" });
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** Run a check script against a fixture root, plus any extra args; returns {code, out}. */
const runCheck = (script, root, ...extraArgs) => runScript(script, root, ...extraArgs);

function expect(label, { code, out }, { exit, contains = [] }) {
  const problems = [];
  if (code !== exit) problems.push(`exit ${code}, expected ${exit}`);
  for (const needle of contains) {
    if (!out.includes(needle)) problems.push(`output does not mention ${JSON.stringify(needle)}`);
  }
  if (problems.length === 0) {
    console.log(`  ✓ ${label}`);
    return;
  }
  failures++;
  console.error(`  ✗ ${label}: ${problems.join("; ")}`);
  console.error(out.split("\n").map((l) => `      ${l}`).join("\n"));
}

const writeJson = async (path, doc) => {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(doc, null, 2)}\n`);
};

const writeText = async (path, text) => {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text);
};

const field = (name) => ({
  id: "00000000-0000-4000-8000-00000000f001",
  namespace: "com.example.fixture",
  name,
  version: 1,
  description: "fixture field",
  aiGuidance: "fixture",
  fieldType: { datatype: "string" },
  createdAt: "2026-08-15T00:00:00Z",
});

// ---- #308 — Field.name is snake_case ------------------------------------------------------------
async function fieldNameCases(root) {
  console.log("#308 — Field.name snake_case guard");

  // The violation: one kebab-case Field in a live package tree.
  await writeJson(join(root, "srs/package/fields/bad.json"), field("kebab-case-name"));
  expect("rejects a kebab-case Field.name", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["srs/package/fields/bad.json", "kebab-case-name", "not snake_case"],
  });

  // Same tree, snake_case: the guard is not simply always red.
  await writeJson(join(root, "srs/package/fields/bad.json"), field("snake_case_name"));
  expect("accepts a snake_case Field.name", runCheck("check-field-name-convention.mjs", root), {
    exit: 0,
    contains: ["✓ Every Field definition name is snake_case"],
  });

  // The one exclusion #308 grants: RFC-004's historical proposed package.
  await writeJson(join(root, "rfcs/rfc-004/proposed-package/fields/historical.json"), field("kebab-case-name"));
  expect("excludes rfcs/rfc-004/**", runCheck("check-field-name-convention.mjs", root), {
    exit: 0,
    contains: ["✓ Every Field definition name is snake_case"],
  });

  // ...and the exclusion is scoped to that tree, not to `rfcs/` at large.
  await writeJson(join(root, "rfcs/rfc-999/proposed-package/fields/live.json"), field("kebab-case-name"));
  expect("does not exclude other rfcs/ trees", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["rfcs/rfc-999/proposed-package/fields/live.json"],
  });
  await rm(join(root, "rfcs/rfc-999"), { recursive: true });

  // A Field inside a `.srsj` bundle is a Field. `docs/spec/examples/gallery.srsj` keys 84 definitions
  // under `data`, none of which a `.json`-only walk would see.
  const bundle = join(root, "packages/com.example/1.0.0/bundle.srsj");
  await writeJson(bundle, { srsj: "2", data: { "package/fields/bad.json": field("kebab-case-name") } });
  expect("rejects a kebab-case Field.name inside a repository .srsj bundle", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["packages/com.example/1.0.0/bundle.srsj#data#package/fields/bad.json", "kebab-case-name"],
  });

  // The other bundle shape: a package bundle inlines definitions in top-level arrays with no `data`
  // map at all (docs/schema/2.0/package-bundle.json), as the shipped
  // `packages/com.semanticops.core/1.0.0/core-bundle.srspkg` does. Reading only `data` skips it in
  // silence — which is why the walk recurses over the document instead of enumerating carriers.
  await writeJson(bundle, { mode: "bundled", fields: [field("kebab-case-name")], types: [] });
  expect("rejects a kebab-case Field.name inlined in a package .srsj bundle", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["packages/com.example/1.0.0/bundle.srsj#fields[0]", "kebab-case-name"],
  });
  await rm(bundle);

  // RFC-003's package-bundle extension. Nothing is committed in it yet, so a typo in CARRIERS would
  // leave every other case green.
  const srspkg = join(root, "packages/com.example/1.0.0/bundle.srspkg");
  await writeJson(srspkg, { mode: "bundled", fields: [field("kebab-case-name")] });
  expect("rejects a kebab-case Field.name inside a .srspkg bundle", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["bundle.srspkg#fields[0]", "kebab-case-name"],
  });
  await rm(srspkg);

  // The pre-RFC-032 carrier. `core-bundle.srspkg` still ships two `valueType` Fields, so dropping that
  // disjunct from `isFieldDefinition` would silently stop checking them.
  const { fieldType: _unused, ...legacy } = field("kebab-case-name");
  await writeJson(join(root, "srs/package/fields/legacy.json"), { ...legacy, valueType: "string" });
  expect("rejects a kebab-case Field.name on the legacy valueType carrier", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["srs/package/fields/legacy.json", "kebab-case-name"],
  });
  await rm(join(root, "srs/package/fields/legacy.json"));

  // The Field most obviously in breach of a rule about names is the one with no name. Making `name`
  // part of the "is this a Field definition" test would drop it from the walk and report success.
  const nameless = join(root, "srs/package/fields/nameless.json");
  const { name: _dropped, ...noName } = field("unused");
  await writeJson(nameless, noName);
  expect("rejects a Field definition with no name at all", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["srs/package/fields/nameless.json", "(absent)"],
  });
  await writeJson(nameless, { ...noName, name: 42 });
  expect("rejects a non-string Field.name", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["srs/package/fields/nameless.json", "(42)"],
  });
  await rm(nameless);

  // A definition file with no `id` would not match `isFieldDefinition` at all. At a document root
  // that is a malformed definition, not a nested fragment, so its name is still checked.
  const idless = join(root, "srs/package/fields/idless.json");
  const { id: _noId, ...withoutId } = field("kebab-case-name");
  await writeJson(idless, withoutId);
  expect("rejects a kebab-case name in a root definition with no id", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["srs/package/fields/idless.json", "kebab-case-name"],
  });
  await rm(idless);

  // ...but a Tier-1 TypedRecord's `fields[]` values legitimately carry a fieldType and no id, and
  // are not roots. Treating them as definitions would fail the corpus on valid data.
  await writeJson(join(root, "srs/records/typed-record.json"), {
    instanceId: "00000000-0000-4000-8000-00000000e001",
    tier: 1,
    // Kebab-case on purpose: with a snake_case key this case passes whether or not the exclusion
    // exists, which is a test that cannot fail.
    fields: [{ name: "kebab-case-key", label: "Agenda", fieldType: { datatype: "string" }, value: "x" }],
  });
  expect("does not treat Tier-1 field values as definitions", runCheck("check-field-name-convention.mjs", root), {
    exit: 0,
    contains: ["✓ Every Field definition name is snake_case"],
  });

  // A file the guard cannot read defeats its own claim, so it fails rather than skipping.
  const broken = join(root, "srs/package/fields/broken.json");
  await writeFile(broken, "{ not json");
  expect("fails on an unparseable file in a walked tree", runCheck("check-field-name-convention.mjs", root), {
    exit: 1,
    contains: ["srs/package/fields/broken.json", "could not be parsed"],
  });
  await rm(broken);

  // A walk that read nothing is not a corpus that is clean.
  const bare = join(root, "bare");
  await mkdir(bare, { recursive: true });
  expect("fails when no Field definition is found at all", runCheck("check-field-name-convention.mjs", bare), {
    exit: 1,
    contains: ["No Field definitions found anywhere"],
  });
}

// ---- #311 — every declared definition kind resolves to a schema ---------------------------------
async function schemaKindCases(root) {
  console.log("#311 — definition kind → schema correspondence gate");

  // A copy of the canonical schema directory, so the fixture tracks the real declared kinds.
  const schemaDir = join(root, "docs/schema/2.0");
  await cp(join(REPO, "docs/schema/2.0"), schemaDir, { recursive: true });

  // Asserted without the kind count: adding an eleventh kind correctly is a green guard, and must
  // not read as a red test.
  expect("passes on the canonical schema set", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 0,
    contains: ["✓ Every declared definition kind resolves to a schema"],
  });

  // A declared kind whose schema is gone — the state `protocols` was in until #378.
  await rm(join(schemaDir, "protocol.json"));
  expect("rejects a declared kind with no schema file", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 1,
    contains: ["protocols", "protocol.json", "does not exist"],
  });
  await cp(join(REPO, "docs/schema/2.0/protocol.json"), join(schemaDir, "protocol.json"));

  // A kind added to package-manifest.json with no mapping row — the case the derivation exists for.
  const manifestSchema = join(schemaDir, "package-manifest.json");
  const doc = JSON.parse(await readFile(manifestSchema, "utf8"));
  doc.properties.widgets = { type: "array", items: { type: "string" }, description: "fixture kind" };
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);
  expect("rejects a newly declared kind with no mapping row", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 1,
    contains: ["widgets", "no row in PROPERTY_SCHEMA", "map it to null"],
  });

  // ...including one declared with `$ref` items, the style `dependencyRefs` uses. Deriving only
  // array-of-string kinds would drop this before the lookup: no row, no schema, green.
  doc.properties.widgets = { type: "array", items: { $ref: "#/$defs/DependencyRef" } };
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);
  expect("rejects a kind declared with $ref items", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 1,
    contains: ["widgets", "no row in PROPERTY_SCHEMA"],
  });

  // ...and one that is not array-shaped at all. Any shape filter would drop these before the
  // lookup, so there is none: classification is total over the declared properties.
  doc.properties.widgets = { $ref: "#/$defs/PathList" };
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);
  expect("rejects a property declared as a bare $ref", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 1,
    contains: ["widgets", "no row in PROPERTY_SCHEMA"],
  });
  delete doc.properties.widgets;

  // A schema that composes its properties elsewhere hides kinds from a check that reads
  // `properties` only — 21 properties would remain, so no floor fires and it prints a clean pass.
  const composing = JSON.parse(await readFile(manifestSchema, "utf8"));
  composing.allOf = [{ properties: { widgets: { type: "array", items: { type: "string" } } } }];
  await writeFile(manifestSchema, `${JSON.stringify(composing, null, 2)}\n`);
  expect("fails on a manifest schema that composes properties", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 1,
    contains: ["composes its properties via allOf"],
  });
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);

  // A manifest schema that declares nothing this check recognises is a check reading the wrong
  // thing; a vacuous pass would be worse than a failure.
  delete doc.properties;
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);
  expect("fails on a manifest schema with no declared kinds", runCheck("check-schema-kind-correspondence.mjs", root), {
    exit: 1,
    contains: ["declares no properties at all"],
  });
}

// ---- RFC-044 (srs#855) — package-bundle.json aligned with package-manifest.json ---------------------
async function packageBundleAlignmentCases(root) {
  console.log("RFC-044 — package bundle alignment");
  const schemaDir = join(root, "docs/schema/2.0");
  await cp(join(REPO, "docs/schema/2.0"), schemaDir, { recursive: true });
  const record = join(root, "srs/records/invariants/fixture.json");
  await writeJson(record, { fieldValues: { normative_statement: "must appear in `Package.dependencyRefs`." } });
  const run = () => runCheck("check-package-bundle-alignment.mjs", root);
  expect("passes on the canonical schema set", run(), { exit: 0, contains: ["✓ package-bundle.json is aligned"] });

  const bundlePath = join(schemaDir, "package-bundle.json");
  const bundle = JSON.parse(await readFile(bundlePath, "utf8"));

  // [R6] a manifest kind the bundle cannot carry — the srs#390 state for themes/blueprints/protocols.
  const { protocols, ...rest } = bundle.properties;
  await writeJson(bundlePath, { ...bundle, properties: rest });
  expect("rejects a manifest definition kind missing from the bundle", run(), {
    exit: 1,
    contains: ["[R6]", "protocols"],
  });

  // [R8] the two DependencyRef copies drift apart.
  const drifted = structuredClone(bundle);
  drifted.$defs.DependencyRef.required = ["namespace", "name", "version"];
  await writeJson(bundlePath, drifted);
  expect("rejects a bundle DependencyRef that differs from the manifest's", run(), {
    exit: 1,
    contains: ["[R8]", "differs"],
  });

  // [R2] a pattern that accepts a two-part version.
  const loose = structuredClone(bundle);
  await writeJson(bundlePath, bundle);
  const manifestPath = join(schemaDir, "package-manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const looseManifest = structuredClone(manifest);
  looseManifest.$defs.DependencyRef.properties.version.pattern = "^.+$";
  loose.$defs.DependencyRef = looseManifest.$defs.DependencyRef;
  await writeJson(manifestPath, looseManifest);
  await writeJson(bundlePath, loose);
  expect("rejects a version pattern that accepts non-SemVer", run(), { exit: 1, contains: ["[R2]", '"1.0"'] });
  await writeJson(manifestPath, manifest);
  await writeJson(bundlePath, bundle);

  // [R7] the prose name collision this RFC removed.
  await writeJson(record, { fieldValues: { normative_statement: "must appear in `Package.packageDependencies`." } });
  expect("rejects a record that says Package.packageDependencies", run(), {
    exit: 1,
    contains: ["[R7]", "fixture.json"],
  });
}

// ---- #391 — validate-package.mjs covers all ten definition kinds ---------------------------------
async function validatePackageCases(root) {
  console.log("#391 — package validation covers every declared definition kind");

  // A fixture package that declares one of the seven kinds that were previously neither
  // path-checked nor schema-validated. `blueprints` is the sharpest of them: #311's gate reports
  // `blueprints → blueprint.json ✓` while nothing ever opened a blueprint file.
  const schemaDir = join(root, "docs/schema/2.0");
  await cp(join(REPO, "docs/schema/2.0"), schemaDir, { recursive: true });

  const PKG = "package/fixture";
  const pkgDir = join(root, "srs", PKG);
  const run = () => runScript("validate-package.mjs", PKG, root);

  const validBlueprint = {
    $schema: "https://srs.semanticops.com/schema/2.0/blueprint.json",
    id: "00000000-0000-4000-8000-0000000b1001",
    namespace: "com.example.fixture",
    name: "fixture-blueprint",
    version: 1,
    description: "fixture blueprint",
    rootTypes: [{ typeId: "00000000-0000-4000-8000-0000000e1001", typeVersion: 1 }],
    createdAt: "2026-08-15T00:00:00Z",
  };
  const manifest = {
    $schema: "https://srs.semanticops.com/schema/2.0/package-manifest.json",
    id: "00000000-0000-4000-8000-0000000a1001",
    namespace: "com.example.fixture",
    name: "fixture",
    version: "1.0.0",
    title: "Fixture",
    description: "fixture package",
    status: "draft",
    fields: [],
    types: [],
    blueprints: ["blueprints/fixture.json"],
    createdAt: "2026-08-15T00:00:00Z",
  };

  // Baseline: a well-formed blueprint passes. Without this the cases below could not tell a working
  // check apart from one that rejects every blueprint it is shown.
  await writeJson(join(pkgDir, "package.json"), manifest);
  await writeJson(join(pkgDir, "blueprints/fixture.json"), validBlueprint);
  expect("accepts a valid blueprint", run(), {
    exit: 0,
    contains: ["Checking 1 blueprints definitions against blueprint.json", "✓ Package is valid"],
  });

  // View rows form one mixed FieldView | RecordPropertyView presentation sequence. JSON Schema
  // cannot express uniqueness by an object property, so validate-package owns this semantic check.
  const validView = {
    $schema: "https://srs.semanticops.com/schema/2.0/view.json",
    id: "00000000-0000-4000-8000-0000000v1001".replace("v", "1"),
    namespace: "com.example.fixture",
    name: "fixture-view",
    version: 1,
    description: "fixture view",
    fieldViews: [
      { fieldId: "00000000-0000-4000-8000-0000000f1001", order: 0 },
      { property: "lifecycleState", order: 1 },
    ],
    createdAt: "2026-08-15T00:00:00Z",
  };
  await writeJson(join(pkgDir, "views/fixture.json"), validView);
  await writeJson(join(pkgDir, "package.json"), { ...manifest, views: ["views/fixture.json"] });
  expect("accepts a View with unique mixed row orders", run(), {
    exit: 0,
    contains: ["Checking 1 views definitions against view.json", "✓ Package is valid"],
  });
  await writeJson(join(pkgDir, "views/fixture.json"), {
    ...validView,
    fieldViews: [validView.fieldViews[0], { property: "tags", order: 0 }],
  });
  expect("rejects duplicate View row orders", run(), {
    exit: 1,
    contains: ["views/fixture.json", "fieldViews[1].order 0 duplicates fieldViews[0].order", "View row order must be unique"],
  });
  await writeJson(join(pkgDir, "views/fixture.json"), validView);
  await writeJson(join(pkgDir, "package.json"), manifest);

  // The violation #391 is about: a malformed blueprint that passed `validate-all.mjs` in silence,
  // because no schema was ever loaded for the kind. `rootTypes` is required.
  const { rootTypes: _dropped, ...malformed } = validBlueprint;
  await writeJson(join(pkgDir, "blueprints/fixture.json"), malformed);
  expect("rejects a malformed blueprint", run(), {
    exit: 1,
    contains: ["package/fixture/blueprints/fixture.json", "rootTypes", "✗ Package validation failed"],
  });

  // ...and the path half of the same gap: a blueprint listed at a path that does not exist.
  await rm(join(pkgDir, "blueprints/fixture.json"));
  expect("rejects a listed blueprint file that is missing", run(), {
    exit: 1,
    contains: ["listed blueprints entry missing: blueprints/fixture.json"],
  });
  await writeJson(join(pkgDir, "blueprints/fixture.json"), validBlueprint);

  // Every one of the ten kinds is named in the run output. Asserting the count alone would pass on
  // ten arbitrary kinds; asserting the names is what pins the derivation to package-manifest.json.
  const perKind = [
    "fields definitions against field.json",
    "types definitions against type.json",
    "views definitions against view.json",
    "compositions definitions against composition.json",
    "themes definitions against theme.json",
    "relationTypes definitions against relation-type.json",
    "vocabularies definitions against vocabulary.json",
    "lifecycles definitions against lifecycle.json",
    "blueprints definitions against blueprint.json",
    "protocols definitions against protocol.json",
  ];
  expect("checks all ten declared kinds", run(), { exit: 0, contains: perKind });

  // The derivation is live, not a snapshot: a kind added to package-manifest.json with no
  // classification row must stop this script claiming the package was validated — the same
  // fail-open #311's gate refuses, refused again at the point of use.
  const manifestSchema = join(schemaDir, "package-manifest.json");
  const doc = JSON.parse(await readFile(manifestSchema, "utf8"));
  doc.properties.widgets = { type: "array", items: { type: "string" } };
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);
  expect("refuses to validate against an unclassified declared kind", run(), {
    exit: 1,
    contains: ["widgets", "no row in PROPERTY_SCHEMA", "cannot be fully validated"],
  });
  delete doc.properties.widgets;
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);

  // A kind mapped to a schema file that is not there must fail even when the package declares no
  // entries of that kind — otherwise the pre-#378 `protocols` state is invisible from this side.
  //
  // Asserted on the LOAD FAILURE message, not on "protocols"/"protocol.json": both of those strings
  // are printed by the per-kind progress line on a PASSING run too (the case above requires exactly
  // that on exit 0), so asserting them here would make this an exit-code-only test that could not
  // tell the missing schema apart from any unrelated failure.
  await rm(join(schemaDir, "protocol.json"));
  expect("fails when a kind's schema file is absent, even with no entries", run(), {
    exit: 1,
    contains: ["cannot load docs/schema/2.0/protocol.json"],
  });
  await cp(join(REPO, "docs/schema/2.0/protocol.json"), join(schemaDir, "protocol.json"));

  // The derivation's preconditions, enforced at the point of use and not only by #311's gate. A
  // manifest schema that composes its properties yields an empty kind list, and a validator that
  // shrugs at zero kinds prints "✓ Package is valid" over a package it never opened.
  const composing = JSON.parse(await readFile(manifestSchema, "utf8"));
  composing.allOf = [{ properties: { widgets: { type: "array", items: { type: "string" } } } }];
  await writeFile(manifestSchema, `${JSON.stringify(composing, null, 2)}\n`);
  expect("refuses to validate against a composed manifest schema", run(), {
    exit: 1,
    contains: ["composes its properties via allOf", "cannot be fully validated"],
  });

  const noProperties = JSON.parse(await readFile(manifestSchema, "utf8"));
  delete noProperties.allOf;
  delete noProperties.properties;
  await writeFile(manifestSchema, `${JSON.stringify(noProperties, null, 2)}\n`);
  expect("refuses to validate when the schema yields no definition kinds", run(), {
    exit: 1,
    contains: ["yielded no definition kinds", "vacuous pass would be worse"],
  });
  await writeFile(manifestSchema, `${JSON.stringify(doc, null, 2)}\n`);

  // A definition file sitting beside indexed ones but not itself indexed is a warning, and it must
  // fire for the KEBAB-CASE folders too. `compositions` lives in `compositions/`, so a scan that
  // looks in a folder named after the kind finds nothing — the check silently stopped existing for
  // exactly the kinds #391 added.
  //
  // The package indexes a real composition first, which is the shape this applies to in the wild
  // (the governance packages index four). It also keeps the case honest: the folder is reached
  // because the manifest references it, not because the fixture was arranged around the scan.
  await writeJson(join(pkgDir, "compositions/real.json"), {
    $schema: "https://srs.semanticops.com/schema/2.0/composition.json",
    id: "00000000-0000-4000-8000-0000000d1001",
    namespace: "com.example.fixture",
    name: "fixture-composition",
    version: 1,
    description: "fixture document view",
    sections: [],
    createdAt: "2026-08-15T00:00:00Z",
  });
  await writeJson(join(pkgDir, "package.json"), {
    ...manifest,
    compositions: ["compositions/real.json"],
  });
  expect("accepts an indexed composition in a kebab-case folder", run(), {
    exit: 0,
    contains: ["Checking 1 compositions definitions against composition.json", "✓ Package is valid"],
  });

  await writeJson(join(pkgDir, "compositions/stray.json"), { id: "unused" });
  expect("warns about an unlisted file in a kebab-case folder", run(), {
    exit: 0,
    contains: ["compositions/stray.json exists but is not listed in package.json"],
  });
  await rm(join(pkgDir, "compositions/stray.json"));
  await writeJson(join(pkgDir, "package.json"), manifest);

  // Back to the baseline: the fixture minus every violation still passes.
  expect("passes again once the violations are removed", run(), {
    exit: 0,
    contains: ["✓ Package is valid"],
  });
}

// ---- #285 — every discovered record is reachable from a declared presentation -------------------
async function publicationReachabilityCases(root) {
  console.log("#285 — publication reachability gate");

  const ID = (n) => `00000000-0000-4000-8000-0000000002${String(n).padStart(2, "0")}`;
  const TITLE_FIELD = "1a000001-0000-4000-a000-000000000001";

  // A minimal repository: one package declaring one Composition, one discovery-query section, and
  // records under the reserved instance root. Everything the guard reads is built here, so a case
  // that passes for a reason other than the one it names shows up as a message mismatch.
  const record = (n, typeName, extra = {}) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: ID(n),
    typeId: "00000000-0000-4000-8000-0000000000t1".replace("t1", "01"),
    typeVersion: 1,
    typeNamespace: "com.example.fixture",
    typeName,
    fieldValues: { title: `record ${n}` },
    ...extra,
  });
  const relation = (n, type, source, target) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/relation.json",
    relationId: `00000000-0000-4000-8000-0000000003${String(n).padStart(2, "0")}`,
    relationType: type,
    sourceInstanceId: source,
    targetInstanceId: target,
    createdAt: "2026-08-18T00:00:00Z",
  });
  const exclusions = (...entries) =>
    writeJson(join(root, "scripts/publication-reachability-exclusions.json"), { exclusions: entries });

  // `titleFieldId` present ⇒ the renderer descends `contains` (render_service.rs). The two
  // cases below turn exactly this on and off, because getting it wrong is what made the first cut
  // of this guard call 34 records published that appear in no export.
  // A real exported id (lib/view-exports.mjs): only views `publish-spec.mjs` renders confer
  // reachability, so a synthetic id here would make every case below vacuously fail.
  const EXPORTED_ID = "3a000001-0000-4000-a000-000000000001";
  const view = (titleFieldId, id = EXPORTED_ID) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/composition.json",
    id,
    namespace: "com.example.fixture",
    name: "fixture-view",
    version: 1,
    format: "markdown",
    sections: [
      {
        sectionId: "roots",
        title: "Roots",
        order: 0,
        source: { type: "discovery-query", query: { typeNamespace: "com.example.fixture", typeName: "root" } },
        ...(titleFieldId ? { titleFieldId } : {}),
      },
    ],
    createdAt: "2026-08-18T00:00:00Z",
  });

  const repo = join(root, "srs");
  await writeJson(join(repo, "manifest.json"), {
    srsVersion: "2.0-draft",
    dataModelRevision: 2,
    repositoryId: "00000000-0000-4000-8000-000000000501",
    namespace: "com.example.fixture",
    rootContainerId: "00000000-0000-4000-8000-000000000601",
  });
  const baseRoot = { containerId: "00000000-0000-4000-8000-000000000601", title: "Fixture", memberInstanceIds: [] };
  writeContainer(repo, baseRoot);
  await writeJson(join(repo, "package/package.json"), {
    id: "00000000-0000-4000-8000-000000000701",
    namespace: "com.example.fixture",
    name: "fixture-package",
    version: "1.0.0",
    compositions: ["compositions/fixture-view.json"],
  });
  await writeJson(join(repo, "package/compositions/fixture-view.json"), view(TITLE_FIELD));
  await writeJson(join(repo, "records/root.json"), record(1, "root"));
  await exclusions();

  expect("passes when every record is a query root", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });

  // The violation the guard exists for: a valid, discovered, loading record no presentation reaches.
  await writeJson(join(repo, "records/orphan.json"), record(2, "leaf"));
  expect("rejects a discovered record no presentation reaches", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/orphan.json", "unreachable from every declared presentation"],
  });

  // Declaring the invisibility clears it — the exclusion list is the sanctioned escape, not a flag.
  const orphanEntry = {
    instanceId: ID(2),
    path: "records/orphan.json",
    reason: "fixture",
    disposition: "permanent",
    issue: "#285",
  };
  await exclusions(orphanEntry);
  expect("accepts it once its invisibility is declared", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });

  // ...but only as typed data. A reason-less entry is an allowlist, which is the thing this is not.
  await exclusions({ instanceId: ID(2), path: "records/orphan.json", disposition: "permanent", issue: "#285" });
  expect("rejects an exclusion entry with no reason", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["exclusions[0] is missing required properties: reason"],
  });

  // #590: disposition names whether a closed issue citation is a settled ruling ("permanent") or a
  // regression waiting to happen ("pending"). Neither absence nor an invented third value is legal.
  await exclusions({ ...orphanEntry, disposition: undefined });
  expect("rejects an exclusion entry with no disposition", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["exclusions[0] is missing required properties: disposition"],
  });
  await exclusions({ ...orphanEntry, disposition: "grandfathered" });
  expect("rejects an exclusion with a disposition that is not permanent or pending", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ['disposition "grandfathered" must be "permanent" or "pending"'],
  });
  await exclusions({ ...orphanEntry, disposition: "pending" });
  expect("accepts disposition \"pending\" citing an issue like any other", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });
  await exclusions(orphanEntry);

  // A stale exclusion is an error in both directions. First: it names an instance that is gone.
  await exclusions(orphanEntry, {
    instanceId: ID(9),
    path: "records/vanished.json",
    reason: "fixture",
    disposition: "permanent",
    issue: "#285",
  });
  expect("rejects an exclusion for an instance that no longer exists", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["stale exclusion", "records/vanished.json", "no longer a discovered instance"],
  });

  // Second: it names one that has since become reachable, where it would hide the next regression.
  await exclusions(
    { instanceId: ID(1), path: "records/root.json", reason: "fixture", disposition: "permanent", issue: "#285" },
    orphanEntry,
  );
  expect("rejects an exclusion for a record that is now reachable", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["stale exclusion", "records/root.json", "is now reachable"],
  });

  // `contains` from a query root publishes the target — but only from a section that descends.
  await writeJson(join(repo, "relations/contains.json"), relation(1, "contains", ID(1), ID(2)));
  await exclusions();
  expect("accepts a record contained by a structured section's root", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });

  // The same tree with `titleFieldId` removed. The renderer stops descending, so the contained
  // record is published nowhere — and an unconditional descent would call this green.
  await writeJson(join(repo, "package/compositions/fixture-view.json"), view(null));
  expect("rejects it when the section declares no titleFieldId", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/orphan.json", "unreachable from every declared presentation"],
  });
  await writeJson(join(repo, "package/compositions/fixture-view.json"), view(TITLE_FIELD));

  // `precedes` sequences records that are already published; it does not publish one. Traversing it
  // would have reported the eight unrendered RFC-017 change records as fine.
  await rm(join(repo, "relations/contains.json"));
  await writeJson(join(repo, "relations/precedes.json"), relation(2, "precedes", ID(1), ID(2)));
  expect("does not treat a precedes edge as publication", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/orphan.json", "unreachable from every declared presentation"],
  });
  await rm(join(repo, "relations/precedes.json"));

  // The RFC-013 ROOT container is a surface — it is the top of structural navigation.
  writeContainer(repo, { ...baseRoot, memberInstanceIds: [{ instanceId: ID(2) }] });
  expect("accepts a record reached only by root container membership", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });
  writeContainer(repo, baseRoot);

  // ...but any other Container under `containers/` is NOT, because nothing points at it. Honouring those made
  // membership a free "publish" lever: all 12 Containers in the live corpus are referenced by nothing,
  // and one of them was silencing this guard for a note that reaches no reader.
  writeContainer(repo, {
    containerId: "00000000-0000-4000-8000-000000000602",
    title: "Referenced by nothing",
    memberInstanceIds: [{ instanceId: ID(2) }],
  });
  expect("does not let an unreferenced Container publish a record", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/orphan.json", "unreachable from every declared presentation"],
  });
  await rm(join(repo, "containers/00000000-0000-4000-8000-000000000602"), { recursive: true });

  // RFC-016 [R1]: the invariant projection publishes `records/invariants/` after render, so no view
  // selects it. A definition quantifying only over Compositions calls all 124 live ones invisible.
  // The orphan is excluded here so this case turns on the invariant alone: a run that reports the
  // invariant cannot reach exit 0, and one that reports nothing else cannot pass for another reason.
  await exclusions(orphanEntry);
  await writeJson(join(repo, "records/invariants/inv.json"), record(3, "invariant"));
  expect("accepts an invariant record via the RFC-016 projection", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });

  // ...and the projection is scoped to that directory, not to the type: the same record one level
  // out is unpublished. Otherwise "it is an invariant" would be the rule — and outside this
  // reachability guard's own escape hatch (an exclusion entry), a stray invariant is what
  // check-invariant-placement.mjs (srs#410) exists to reject outright, unconditionally.
  // (RFC-038 Revision 12 retired the local-package-root instance-anchor branch of [R3] — a package
  // root no longer anchors an instance root at all, so a record placed there is not discovered as
  // an instance any more, not merely misplaced. The one-level-out fixture now lives directly under
  // the sole reserved instance root, `records/`, rather than under `package/records/`.)
  await rm(join(repo, "records/invariants"), { recursive: true });
  await writeJson(join(repo, "records/inv.json"), record(3, "invariant"));
  expect("does not project an invariant outside records/invariants/", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/inv.json", "unreachable from every declared presentation"],
  });
  await rm(join(repo, "records/inv.json"));

  // `composition.json` admits two source kinds (`discovery-query`, `container-subset`, RFC-042
  // Change G) and this guard resolves both. A third, unknown kind is refused by name rather than
  // skipped: an unresolved section can only shrink the reachable set, so it surfaces as a false
  // violation — with the wrong reason attached, which is how a guard quietly stops covering what
  // it was written for.
  const unknownKind = view(TITLE_FIELD);
  unknownKind.sections[0].source = { type: "bogus-kind", containerId: "00000000-0000-4000-8000-000000000602" };
  await writeJson(join(repo, "package/compositions/fixture-view.json"), unknownKind);
  expect("refuses a section source kind it cannot resolve", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["bogus-kind", "this guard does not resolve"],
  });

  // A container-subset section IS resolved: its root is the named Container's own anchor/root
  // record, and reachability then descends `contains` from there like any other surface.
  const containerId = "00000000-0000-4000-8000-000000000603";
  const containerSubset = view(TITLE_FIELD);
  containerSubset.sections[0].source = { type: "container-subset", containerId };
  await writeJson(join(repo, "package/compositions/fixture-view.json"), containerSubset);
  expect("a container-subset section with an unresolved containerId is refused", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: [containerId, "does not resolve to any containers"],
  });
  // Anchors on the existing `records/root.json` (ID(1)) rather than a fresh record — it is no
  // longer matched by any discovery-query now that the section's source kind changed above, so
  // reusing it here means "reachable" in this case can only be true via the container-subset
  // resolution being added, not a discovery-query surface left over from an earlier case.
  writeContainer(repo, {
    containerId,
    anchorInstanceId: ID(1),
    memberInstanceIds: [{ instanceId: ID(1) }],
  });
  expect("a container-subset section resolves via the named Container's anchor", runCheck("check-publication-reachability.mjs", root), {
    exit: 0,
    contains: ["✓ Every discovered record is reachable"],
  });
  await rm(join(repo, "containers", containerId), { recursive: true });

  // A discovery-query may also filter by lifecycle state or container, and the renderer applies
  // those. Ignoring them is fail-OPEN, not fail-closed: a section excluding `archived` records
  // would otherwise confer publication on every archived record of the type. Refused for that
  // reason.
  const filtered = view(TITLE_FIELD);
  filtered.sections[0].source = {
    type: "discovery-query",
    query: {
      typeNamespace: "com.example.fixture",
      typeName: "root",
      excludeLifecycleStates: ["archived"],
    },
  };
  await writeJson(join(repo, "package/compositions/fixture-view.json"), filtered);
  expect("refuses a discovery-query it cannot filter", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["excludeLifecycleStates", "this guard does not apply"],
  });
  await writeJson(join(repo, "package/compositions/fixture-view.json"), view(TITLE_FIELD));

  // Declared is not published. `publish-spec.mjs` renders a fixed set of view ids; a view outside it
  // produces no artifact, so honouring it would be the same free "publish" lever the `containers/**`
  // glob was — worse, in fact, since a stale exclusion is an error, so one line added to a
  // `compositions[]` array would *demand* the matching exclusions be deleted.
  await exclusions(); // the orphan must be undeclared here, or this case passes for the wrong reason
  const ghost = view(TITLE_FIELD, "00000000-0000-4000-8000-000000000499");
  ghost.name = "ghost-view";
  ghost.sections[0].source = {
    type: "discovery-query",
    query: { typeNamespace: "com.example.fixture", typeName: "leaf" },
  };
  await writeJson(join(repo, "package/compositions/ghost.json"), ghost);
  const withGhost = JSON.parse(await readFile(join(repo, "package/package.json"), "utf8"));
  await writeJson(join(repo, "package/package.json"), {
    ...withGhost,
    compositions: [...withGhost.compositions, "compositions/ghost.json"],
  });
  expect("a view no export renders publishes nothing", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/orphan.json", "unreachable from every declared presentation"],
  });
  await rm(join(repo, "package/compositions/ghost.json"));
  await writeJson(join(repo, "package/package.json"), withGhost);

  // The RFC-016 projection does a flat `readdir`, so a record one directory deeper is not projected.
  // Treating the root as a path prefix called it published.
  await writeJson(join(repo, "records/invariants/proposed/nested.json"), record(4, "invariant"));
  expect("does not project an invariant in a subdirectory of the root", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/invariants/proposed/nested.json", "in a subdirectory", "does not read"],
  });
  await rm(join(repo, "records/invariants/proposed"), { recursive: true });

  // The renderer resolves `contains` children as Tier-2 Records. An edge to a Note does not publish
  // it — it aborts the whole view with "missing field 'typeId'", so the guard would report the corpus
  // green at the moment every document stopped being produced.
  const note = { $schema: "https://srs.semanticops.com/schema/2.0/note.json", instanceId: ID(5), title: "note", sections: [] };
  await writeJson(join(repo, "records/note.json"), note);
  await writeJson(join(repo, "relations/contains-note.json"), relation(3, "contains", ID(1), ID(5)));
  expect("refuses a contains edge to a non-Record target", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/note.json", "not a Tier-2", "aborts the view"],
  });
  await rm(join(repo, "relations/contains-note.json"));
  await rm(join(repo, "records/note.json"));

  // Everything is keyed by instanceId, so two files sharing one id collapse to a single node and the
  // second is never reported. `repo validate` catches it; `validate-all` — this guard's pipeline — does not.
  await writeJson(join(repo, "records/duplicate.json"), record(1, "root"));
  expect("rejects two files sharing one instanceId", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["duplicate instanceId", "records/duplicate.json"],
  });
  await rm(join(repo, "records/duplicate.json"));

  // A package manifest that will not parse declares no views, so every record those views publish is
  // reported unreachable and nothing says why. Reported, like the unparseable view beside it.
  const pkgPath = join(repo, "package/package.json");
  const goodPkg = JSON.parse(await readFile(pkgPath, "utf8"));
  await writeFile(pkgPath, "{ not json");
  expect("reports a package manifest that will not parse", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["package manifest does not parse"],
  });
  await writeJson(pkgPath, goodPkg);

  // The exclusion `path` must name where the instance actually is. Matching is by instanceId, so
  // without this the path is decorative and a rename carries the suppression along in silence.
  await exclusions({ ...orphanEntry, path: "records/moved-away.json" });
  expect("rejects an exclusion whose path is not where the instance lives", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["records/moved-away.json", "is stored at", "records/orphan.json"],
  });

  // ...and `issue` must be a navigable reference, matching what the sibling RFC-031 allowlist
  // requires. "later" is not a tracking issue.
  await exclusions({ ...orphanEntry, issue: "later" });
  expect("rejects an exclusion with no real issue reference", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ['issue "later" is not a GitHub issue reference'],
  });

  await exclusions(orphanEntry, orphanEntry);
  expect("rejects two exclusions for one instance", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["duplicates the exclusion", "one entry per instance"],
  });
  await exclusions();

  // Floors. A walk that found nothing is not a repository with nothing wrong with it, and a
  // repository whose package declares no view publishes nothing at all.
  await exclusions(orphanEntry);
  await writeJson(join(repo, "package/package.json"), {
    id: "00000000-0000-4000-8000-000000000701",
    namespace: "com.example.fixture",
    name: "fixture-package",
    version: "1.0.0",
    compositions: [],
  });
  expect("fails when no Composition is declared", runCheck("check-publication-reachability.mjs", root), {
    exit: 1,
    contains: ["no Composition is declared"],
  });

  const bare = join(root, "bare");
  await mkdir(join(bare, "scripts"), { recursive: true });
  await writeJson(join(bare, "scripts/publication-reachability-exclusions.json"), { exclusions: [] });
  expect("fails when the walk discovers no instances", runCheck("check-publication-reachability.mjs", bare), {
    exit: 1,
    contains: ["the walk found nothing"],
  });

  // A missing exclusion list is a missing decision, not an empty one.
  await rm(join(bare, "scripts/publication-reachability-exclusions.json"));
  expect("fails when the exclusion list is absent", runCheck("check-publication-reachability.mjs", bare), {
    exit: 1,
    contains: ["missing exclusion list"],
  });
}

// ---- srs#410 — invariant placement: no exclusion-list escape --------------------------------------
async function invariantPlacementCases(root) {
  console.log("srs#410 — invariant placement guard (no exclusion escape)");

  const ID = (n) => `00000000-0000-4000-8000-0000000004${String(n).padStart(2, "0")}`;
  const invariant = (n, num) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: ID(n),
    typeId: "2a000006-0000-4000-a000-000000000006",
    typeVersion: 1,
    typeNamespace: "com.semanticops.spec",
    typeName: "invariant",
    fieldValues: { invariant_number: num, title: `invariant ${n}`, normative_statement: "MUST fixture." },
  });

  const repo = join(root, "srs");
  await writeJson(join(repo, "records/invariants/good.json"), invariant(1, "I-1"));

  expect("passes when every invariant is in the projection root", runCheck("check-invariant-placement.mjs", root), {
    exit: 0,
    contains: ["✓ Every com.semanticops.spec/invariant record lives in records/invariants/"],
  });

  // The violation this guard exists for: an RFC-authoring invariant record that sits outside the
  // projection root. Unlike #285's reachability guard, there is no exclusion file that can clear
  // this — the srs#410 defect was exactly a stale exclusion entry papering over this exact shape.
  // (RFC-038 Revision 12 retired package/records as an instance root altogether — packages carry
  // definitions, not instances — so the fixture no longer needs a package root at all; it sits
  // directly under the sole reserved instance root, one level out of records/invariants/.)
  await writeJson(join(repo, "records/stray.json"), invariant(2, "011-1"));
  expect("rejects an invariant record outside the projection root", runCheck("check-invariant-placement.mjs", root), {
    exit: 1,
    contains: ["records/stray.json", "outside records/invariants/", "no exclusion escape"],
  });
  await rm(join(repo, "records/stray.json"));

  // The projection root is a flat readdir (render-invariants.mjs), so a record one directory deeper
  // is not projected either — this guard must agree with what actually renders, not just with the
  // path prefix.
  await writeJson(join(repo, "records/invariants/nested/deep.json"), invariant(3, "I-3"));
  expect("rejects an invariant record in a subdirectory of the projection root", runCheck("check-invariant-placement.mjs", root), {
    exit: 1,
    contains: ["records/invariants/nested/deep.json", "outside records/invariants/"],
  });
  await rm(join(repo, "records/invariants/nested"), { recursive: true });

  // A floor, matching the sibling guards: a walk that finds no invariant record at all is not a
  // repository with nothing wrong — it means the root argument is wrong.
  await rm(join(repo, "records/invariants"), { recursive: true });
  expect("fails when the walk finds no invariant records at all", runCheck("check-invariant-placement.mjs", root), {
    exit: 1,
    contains: ["No com.semanticops.spec/invariant records found"],
  });
}

// ---- srs#462 — decision-record cell tags: every rfc-decision dated 2026-08-23+ names its cell ---
async function decisionCellTagsCases(root) {
  console.log("srs#462 — decision-record cell tags guard");

  const ID = (n) => `00000000-0000-4000-8000-0000000005${String(n).padStart(2, "0")}`;
  const decision = (n, date, tags = []) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: ID(n),
    typeId: "6a000004-0000-4000-a000-000000000004",
    typeVersion: 2,
    typeNamespace: "com.semanticops.spec",
    typeName: "rfc-decision",
    fieldValues: { title: `fixture decision ${n}`, decision_date: date },
    tags,
  });

  const repo = join(root, "srs");

  // A decision dated before the guard's enforcement floor carries no cell tag — out of scope,
  // must pass. Without this the guard could not be told apart from one that requires a tag on
  // every decision ever written, charter-era or not.
  await writeJson(join(repo, "records/pre-floor.json"), decision(1, "2026-08-22"));
  expect("passes on a decision dated before the enforcement floor", runCheck("check-decision-cell-tags.mjs", root), {
    exit: 0,
    contains: ["✓ Every com.semanticops.spec/rfc-decision record dated 2026-08-23 or later carries a valid cell:<slug> tag"],
  });

  // The violation this guard exists for: a decision dated on the floor, ratified with no cell.
  await writeJson(join(repo, "records/untagged.json"), decision(2, "2026-08-23"));
  expect("rejects a decision on the floor date with no cell tag", runCheck("check-decision-cell-tags.mjs", root), {
    exit: 1,
    contains: ["records/untagged.json", "carries no cell:<slug> tag at all"],
  });

  // A cell tag that does not name a slug in the vocabulary is caught by name, not waved through as
  // "has some tag starting with cell:".
  await writeJson(join(repo, "records/untagged.json"), decision(2, "2026-08-23", ["cell:mysticism"]));
  expect("rejects a cell tag naming a slug outside the vocabulary", runCheck("check-decision-cell-tags.mjs", root), {
    exit: 1,
    contains: ["records/untagged.json", '"cell:mysticism"', "none of which names a slug in the vocabulary"],
  });

  // A valid cell tag, dated after the floor: the guard is not simply always red.
  await writeJson(join(repo, "records/untagged.json"), decision(2, "2026-08-24", ["cell:governance"]));
  expect("accepts a decision carrying a valid cell tag", runCheck("check-decision-cell-tags.mjs", root), {
    exit: 0,
    contains: ["✓ Every com.semanticops.spec/rfc-decision record dated 2026-08-23 or later carries a valid cell:<slug> tag"],
  });

  // A floor, matching the sibling guards: a walk that finds no decision record at all is not a
  // repository with nothing wrong — it means the root argument is wrong.
  await rm(join(repo, "records/pre-floor.json"));
  await rm(join(repo, "records/untagged.json"));
  expect("fails when the walk finds no rfc-decision records at all", runCheck("check-decision-cell-tags.mjs", root), {
    exit: 1,
    contains: ["No com.semanticops.spec/rfc-decision records found"],
  });
}

// ---- srs#607 — decision-record shape guard: one independently reversible position ----------------
async function decisionRecordShapeCases(root) {
  console.log("srs#607 — decision-record shape guard");

  const ID = (n) => `00000000-0000-4000-8000-0000000006${String(n).padStart(2, "0")}`;
  const decision = (n, date, statement) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: ID(n),
    typeId: "6a000004-0000-4000-a000-000000000004",
    typeVersion: 2,
    typeNamespace: "com.semanticops.spec",
    typeName: "rfc-decision",
    fieldValues: { title: `fixture decision ${n}`, decision_date: date, decision_statement: statement },
  });

  const repo = join(root, "srs");

  // RED: a decision dated after the ruling's floor, carrying a numbered disposition list — the
  // exact defect the ruling names, and not the grandfathered legacy shape.
  await writeJson(
    join(repo, "records/compound.json"),
    decision(
      1,
      "2026-09-08",
      "Two things are decided here:\n1. First disposition, independently reversible on its own.\n2. Second disposition, unrelated to the first.",
    ),
  );
  expect("rejects a post-floor decision with a numbered disposition list", runCheck("check-decision-record-shape.mjs", root), {
    exit: 1,
    contains: ["records/compound.json", "2-item numbered/bulleted", "not one independently reversible position"],
  });

  // GREEN: same record, rewritten as one position with no disposition list — the guard is not
  // simply always red.
  await writeJson(
    join(repo, "records/compound.json"),
    decision(1, "2026-09-08", "One position, stated as prose with no disposition list."),
  );
  expect("accepts a post-floor decision with one position", runCheck("check-decision-record-shape.mjs", root), {
    exit: 0,
    contains: ["✓ Every com.semanticops.spec/rfc-decision record dated after 2026-09-07 carries one position"],
  });

  // A decision dated on the floor day itself (not strictly after) is out of scope even with a
  // disposition list — the ruling's floor is "created after 2026-09-07".
  await writeJson(
    join(repo, "records/on-floor.json"),
    decision(2, "2026-09-07", "1. one\n2. two"),
  );
  expect("passes a disposition list dated on the floor day (not strictly after)", runCheck("check-decision-record-shape.mjs", root), {
    exit: 0,
    contains: ["✓ Every com.semanticops.spec/rfc-decision record dated after 2026-09-07 carries one position"],
  });
  await rm(join(repo, "records/on-floor.json"));

  // GREEN: the real corpus, as it stands, passes end to end (the legacy compound records are all
  // pre-floor and/or allowlisted).
  await rm(join(repo, "records/compound.json"));
  await cp(join(REPO, "srs/records"), join(repo, "records"), { recursive: true });
  expect("the live corpus passes", runCheck("check-decision-record-shape.mjs", root), {
    exit: 0,
    contains: ["✓ Every com.semanticops.spec/rfc-decision record dated after 2026-09-07 carries one position"],
  });
}

function runInCwd(script, cwd, args = []) {
  const r = spawnSync("node", [join(REPO, "scripts", script), ...args], { encoding: "utf8", cwd });
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

// ---- #465 — relation-type resolution covers every local package root, and fails the run ----------
async function relationTypeResolutionCases(root) {
  console.log("#465 — relation-type resolution covers sub-package roots, and the run fails on errors");

  const repo = join(root, "srs");
  await mkdir(join(repo, "records"), { recursive: true });
  await cp(join(REPO, "docs/schema/2.0"), join(root, "docs/schema/2.0"), { recursive: true });

  const relation = (n, type) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/relation.json",
    relationId: `00000000-0000-4000-8000-0000000005${String(n).padStart(2, "0")}`,
    relationType: type,
    sourceInstanceId: `00000000-0000-4000-8000-0000000006${String(n).padStart(2, "0")}`,
    targetInstanceId: `00000000-0000-4000-8000-0000000007${String(n).padStart(2, "0")}`,
    createdAt: "2026-08-23T00:00:00Z",
  });

  // Root manifest declares no relation types of its own — the shape that made master read all
  // sub-package relation types as uninstalled.
  await writeJson(join(repo, "package/package.json"), {
    id: "00000000-0000-4000-8000-000000000801",
    namespace: "com.example.fixture",
    name: "fixture-root",
    version: "1.0.0",
  });

  // The type is declared ONLY in a sub-package root (`package/core/` in the live tree), with its
  // `relationTypes` entry relative to ITS OWN directory, not `package/`.
  await writeJson(join(repo, "package/core/package.json"), {
    id: "00000000-0000-4000-8000-000000000802",
    namespace: "com.example.fixture",
    name: "fixture-core",
    version: "1.0.0",
    relationTypes: ["relation-types/contains.json"],
  });
  await writeJson(join(repo, "package/core/relation-types/contains.json"), {
    $schema: "https://srs.semanticops.com/schema/2.0/relation-type.json",
    id: "00000000-0000-4000-8000-000000000901",
    namespace: "com.example.fixture",
    key: "contains",
    version: 1,
    label: "Contains",
    description: "fixture relation type",
    category: "structural",
    status: "active",
    createdAt: "2026-08-23T00:00:00Z",
  });

  await writeJson(join(repo, "relations/one.json"), relation(1, "contains"));
  expect(
    "resolves a relation type declared only in a sub-package root",
    runInCwd("validate-records.mjs", root),
    { exit: 0, contains: ["✓ All instances are valid"] },
  );

  // The violation: a relation type genuinely absent from every local package root fails the run,
  // with the message naming the offending type — and, per #465's second defect, the run's exit code
  // now actually reflects it (master printed this and still exited 0).
  await writeJson(join(repo, "relations/one.json"), relation(1, "bogus-type"));
  expect(
    "rejects a relation type absent from every installed package, and fails the run",
    runInCwd("validate-records.mjs", root),
    {
      exit: 1,
      contains: [
        'relationType "bogus-type" has no installed definition',
        "✗ Instance validation failed",
      ],
    },
  );
  await writeJson(join(repo, "relations/one.json"), relation(1, "contains"));

  // A sabotaged sub-package manifest must fail loudly, not be silently skipped (the old
  // `loadInstalledRelationTypes` caught any parse error on the single manifest it read and
  // returned an empty map, which is silent by construction — the fix must not repeat that on any
  // one of several roots either).
  await writeFile(join(repo, "package/core/package.json"), "{ not json");
  expect(
    "fails loudly when a sub-package manifest does not parse",
    runInCwd("validate-records.mjs", root),
    {
      exit: 1,
      contains: ["package/core/package.json", "does not parse"],
    },
  );
}

// ---- srs#461 — Decision Compass drift: bidirectional presence ------------------------------------
async function decisionCompassDriftCases(root) {
  console.log("srs#461 — Decision Compass drift guard (bidirectional presence)");

  const decisionRecord = (id, title) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: `${id}-0000-4000-8000-000000000000`,
    typeId: "6a000004-0000-4000-a000-000000000004",
    typeVersion: 2,
    typeNamespace: "com.semanticops.spec",
    typeName: "rfc-decision",
    fieldValues: {
      title,
      rfc_status: "accepted",
      decision_date: "2026-08-21",
      decision_statement: "fixture.",
    },
  });

  const recordsDir = join(root, "srs/records/tier-2");
  const compassPath = join(root, "docs/charter/decision-compass.md");

  await writeJson(join(recordsDir, "rfc-decision-aaaaaaaa.json"), decisionRecord("aaaaaaaa", "Fixture ruling A"));
  await writeJson(join(recordsDir, "rfc-decision-bbbbbbbb.json"), decisionRecord("bbbbbbbb", "Fixture ruling B"));

  const goodCompass = [
    "# The Decision Compass\n",
    "<!-- srs-charter-ids:v1\n",
    "aaaaaaaa bbbbbbbb\n",
    "-->\n",
    "Fixture ruling A: this over that. Cites `rfc-decision-aaaaaaaa`.\n",
    "Fixture ruling B: this over that. Cites `rfc-decision-bbbbbbbb`.\n",
  ].join("");
  await writeText(compassPath, goodCompass);

  expect(
    "passes when every roster id is cited and every citation resolves",
    runCheck("check-decision-compass-drift.mjs", root),
    { exit: 0, contains: ["✓ Every roster id is cited"] },
  );

  // FORWARD violation: a citation in the body whose record no longer exists (renamed or removed
  // out from under the compass).
  await rm(join(recordsDir, "rfc-decision-bbbbbbbb.json"));
  expect(
    "rejects a body citation whose record does not exist",
    runCheck("check-decision-compass-drift.mjs", root),
    { exit: 1, contains: ["rfc-decision-bbbbbbbb", "does not exist", "Fix the citation or remove it"] },
  );
  await writeJson(join(recordsDir, "rfc-decision-bbbbbbbb.json"), decisionRecord("bbbbbbbb", "Fixture ruling B"));

  // BACKWARD violation: a charter-class record added to the roster without the section that
  // documents it — declared presence, no delivered citation.
  await writeJson(join(recordsDir, "rfc-decision-cccccccc.json"), decisionRecord("cccccccc", "Fixture ruling C"));
  const rosterOnlyCompass = goodCompass.replace("aaaaaaaa bbbbbbbb", "aaaaaaaa bbbbbbbb cccccccc");
  await writeText(compassPath, rosterOnlyCompass);
  expect(
    "rejects a roster id with no citing section in the body",
    runCheck("check-decision-compass-drift.mjs", root),
    { exit: 1, contains: ["rfc-decision-cccccccc", "not cited anywhere in the compass body"] },
  );
  await rm(join(recordsDir, "rfc-decision-cccccccc.json"));
  await writeText(compassPath, goodCompass);

  // A roster comment id is not itself a citation — the scan must exclude the roster block, or a
  // record could sit in the roster forever with no real section and still pass.
  expect(
    "still passes after restoring the fixture to its original good state",
    runCheck("check-decision-compass-drift.mjs", root),
    { exit: 0, contains: ["✓ Every roster id is cited"] },
  );
}

// ---- #490 — srs-usage.md invariant citations: FORWARD-only sibling of the compass guard ----
async function srsUsageInvariantCitationCases(root) {
  console.log("#490 — srs-usage.md invariant citation guard");

  const invariant = (n, num) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: `00000000-0000-4000-8000-0000000006${String(n).padStart(2, "0")}`,
    typeId: "2a000006-0000-4000-a000-000000000006",
    typeVersion: 1,
    typeNamespace: "com.semanticops.spec",
    typeName: "invariant",
    fieldValues: { invariant_number: num, title: `invariant ${n}`, normative_statement: "MUST fixture." },
  });

  await writeJson(join(root, "srs/records/invariants/one.json"), invariant(1, "I-77"));
  const usagePath = join(root, "srs-usage.md");
  const goodUsage = "# Usage\n\nSee I-77 for the rule.\n";
  await writeText(usagePath, goodUsage);

  expect(
    "passes when every I-<n> citation resolves to a live invariant",
    runCheck("check-srs-usage-invariant-citations.mjs", root),
    { exit: 0, contains: ["✓ Every I-<n> citation"] },
  );

  // FORWARD violation: a citation to a number no live invariant carries (typo, or the invariant
  // was renumbered/retired out from under the citing prose).
  await writeText(usagePath, "# Usage\n\nSee I-999 for the rule.\n");
  expect(
    "rejects a citation whose invariant number does not exist",
    runCheck("check-srs-usage-invariant-citations.mjs", root),
    { exit: 1, contains: ["I-999", "no live com.semanticops.spec/invariant record"] },
  );

  // ...and the same file with the citation fixed passes again — proves the guard isn't just
  // always red.
  await writeText(usagePath, goodUsage);
  expect(
    "passes again once the citation is fixed",
    runCheck("check-srs-usage-invariant-citations.mjs", root),
    { exit: 0, contains: ["✓ Every I-<n> citation"] },
  );
}

// ---- srs#569 — the spec-language register gate ---------------------------------------------
async function specLanguageCases(root) {
  console.log("srs#569 — spec-language register guard");

  const recordsDir = join(root, "srs/records/subsections");
  const cleanPath = join(recordsDir, "clean.json");
  const subjectPath = join(recordsDir, "subject.json");

  const record = (title, fields) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: "00000000-0000-4000-8000-0000000005f0",
    typeId: "2a000003-0000-4000-a000-000000000003",
    typeVersion: 1,
    typeNamespace: "com.semanticops.spec",
    typeName: "subsection",
    fieldValues: { title, ...fields },
  });

  // A compliant record stays in the tree throughout, so "green" never means "the walk read
  // nothing" — the fail-open guard and a genuine pass have to be distinguishable.
  await writeJson(cleanPath, record("Loader ordering", { content: "The loader reads each file once." }));

  const clean = { exit: 0, contains: ["Checking spec language... OK"] };

  // 1. A banned-register pattern, reported with its substitution — the negative test #569 asks for.
  await writeJson(subjectPath, record("Package resolution", { content: "The resolver leverages the index." }));
  expect("rejects a banned-register phrase and names the substitution", runCheck("check-spec-language.mjs", root), {
    exit: 1,
    contains: ["srs/records/subsections/subject.json", "content", "leverage", "leverages", "fix:   use"],
  });

  // ...and the same field without it passes. A check that is simply always red proves nothing.
  await writeJson(subjectPath, record("Package resolution", { content: "The resolver uses the index." }));
  expect("accepts the same field with the phrase removed", runCheck("check-spec-language.mjs", root), clean);

  // 2. RULING 2, the half that must NOT fire: one em-dash per paragraph, three times over, is
  // compliant. If this ever goes red the allowlist would be an order of magnitude too big.
  await writeJson(
    subjectPath,
    record("Package resolution", {
      content: "The resolver reads the index — once per run.\n\nThe loader walks the tree — depth first.\n\nThe validator reports each finding — with a path.",
    }),
  );
  expect("accepts three paragraphs carrying one em-dash each", runCheck("check-spec-language.mjs", root), clean);

  // 2b. RULING 2, the half that must fire: two in ONE paragraph.
  await writeJson(
    subjectPath,
    record("Package resolution", { content: "The resolver reads the index — once per run — and stops." }),
  );
  expect("rejects two em-dashes in one paragraph", runCheck("check-spec-language.mjs", root), {
    exit: 1,
    contains: ["em-dash-cap", "2 em-dashes in one paragraph (cap 1)"],
  });

  // 2c. Grandfathering is per SITE. Seed the fixture's own allowlist from that violation...
  expect("seeds an allowlist from the corpus", runScript("check-spec-language.mjs", root, "--seed"), {
    exit: 0,
    contains: ["allowlist entries", "em-dash-cap"],
  });
  expect("accepts a violation once its site is grandfathered", runCheck("check-spec-language.mjs", root), {
    exit: 0,
    contains: ["grandfathered site(s)"],
  });

  // ...and a SECOND offending paragraph in the same field of the same file is still caught. A
  // per-file allowlist would have swallowed it.
  await writeJson(
    subjectPath,
    record("Package resolution", {
      content: "The resolver reads the index — once per run — and stops.\n\nThe loader walks the tree — depth first — and halts.",
    }),
  );
  expect("still catches a new violation in an already-grandfathered field", runCheck("check-spec-language.mjs", root), {
    exit: 1,
    contains: ["em-dash-cap", "depth first"],
  });
  await rm(join(root, "scripts/spec-language-allowlist.json"));

  // 3. The em-dash cap is zero inside a normative statement, not one.
  await writeJson(
    subjectPath,
    record("Package resolution", { content: "The resolver uses the index.", normative_statement: "A resolver rejects an unresolved reference — always." }),
  );
  expect("rejects a single em-dash inside a normative statement", runCheck("check-spec-language.mjs", root), {
    exit: 1,
    contains: ["normative_statement", "em-dash-cap", "(cap 0)"],
  });

  // 4. RULING 1: `title` is not a prose field. Three em-dashes in a title is not a violation.
  await writeJson(
    subjectPath,
    record("Containers — membership — identity — anchors", { content: "The resolver uses the index." }),
  );
  expect("does not govern em-dashes in a title (RULING 1)", runCheck("check-spec-language.mjs", root), clean);

  // 5. RFC 2119 keywords belong in a normative site, and only there.
  await writeJson(subjectPath, record("Package resolution", { content: "A resolver MUST reject an unresolved reference." }));
  expect("rejects an RFC 2119 keyword in explanatory prose", runCheck("check-spec-language.mjs", root), {
    exit: 1,
    contains: ["keyword-register", "MUST"],
  });
  await writeJson(
    subjectPath,
    record("Package resolution", { content: "The resolver uses the index.", normative_statement: "A resolver MUST reject an unresolved reference." }),
  );
  expect("accepts the same keyword in a normative_statement", runCheck("check-spec-language.mjs", root), clean);

  // 5b. srs#638 — a leaf's Type is its role: normativeSites.types names com.semanticops.spec/invariant,
  // so a keyword in `content` on that Type is accepted with no normative_statement field at all.
  await writeJson(subjectPath, {
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: "00000000-0000-4000-8000-0000000005f0",
    typeId: "2a000006-0000-4000-a000-000000000006",
    typeVersion: 1,
    typeNamespace: "com.semanticops.spec",
    typeName: "invariant",
    fieldValues: { title: "Package resolution", content: "A resolver MUST reject an unresolved reference." },
  });
  expect("accepts an RFC 2119 keyword in content on a normativeSites.types Type", runCheck("check-spec-language.mjs", root), clean);

  // 6. The word budget is hard, and the message says by how much.
  await writeJson(subjectPath, record("Package resolution", { content: `${"word ".repeat(401)}.` }));
  expect("rejects a prose field over the word budget", runCheck("check-spec-language.mjs", root), {
    exit: 1,
    contains: ["word-budget", "402 words (limit 400)"],
  });
  await rm(subjectPath);

  // 7. A walk that read no prose is not a corpus that is clean.
  const bare = join(root, "bare");
  await mkdir(bare, { recursive: true });
  expect("fails when no prose field is found at all", runCheck("check-spec-language.mjs", bare), {
    exit: 1,
    contains: ["refusing to report success"],
  });
}

// ---- srs#463 — Charter Check: the `## Charter alignment` section guard --------------------------
async function charterAlignmentSectionCases(root) {
  console.log("srs#463 — Charter Check `## Charter alignment` section guard");

  await mkdir(join(root, "docs/schema/2.0"), { recursive: true });

  const mdPath = join(root, "rfcs/fixture.md");
  const recordPath = join(root, "srs/records/rfcs/fixture.json");

  const manifestBlock = (...extraTokens) =>
    ["<!-- srs-integration:v1", "tooling-only", "cell:governance", ...extraTokens, "-->"].join("\n");

  const record = (affectedComponents, { num = "901", createdAt = "2026-08-25T00:00:00Z" } = {}) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: "00000000-0000-4000-8000-000000009001",
    typeId: "6a000001-0000-4000-a000-000000000001",
    typeVersion: 1,
    typeNamespace: "com.semanticops.spec",
    typeName: "rfc",
    fieldValues: {
      rfc_number: num,
      proposal_artifact_path: "rfcs/fixture.md",
      affected_components: affectedComponents,
    },
    lifecycleState: "accepted", // srs#447: rfc_status retired, spec-rfc-process Lifecycle owns this
    createdAt,
  });

  const statusLine = "**Status**: Accepted (Revision 1)\n\n";
  const completeSection = [
    "## Charter alignment",
    "",
    "**Cell(s):** cell:governance",
    "**Decision mode:** complicated",
    "",
    "**Governing cell preference:** migration over drift.",
    "**One-way-per-goal:** No existing mechanism serves this goal.",
    "",
  ].join("\n");

  // The violation this guard exists for: a post-floor accepted RFC whose .md has no Charter
  // alignment section at all.
  await writeJson(recordPath, record(manifestBlock()));
  await writeText(mdPath, `${statusLine}## Abstract\n\nFixture RFC body.\n`);
  expect(
    "rejects a post-floor RFC with no Charter alignment section",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ["RFC-901", "carries no", "## Charter alignment"] },
  );

  // A section that names a cell not matching the integration manifest's cell:<slug> tokens.
  const mismatchedCells = completeSection.replace("cell:governance", "cell:identity");
  await writeText(mdPath, `${statusLine}${mismatchedCells}\n## Abstract\n\nFixture RFC body.\n`);
  expect(
    "rejects a Cell(s) line that does not match the integration manifest",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ["does not match the integration manifest"] },
  );

  // A section with the cells right but no Decision mode line at all.
  const noMode = completeSection
    .split("\n")
    .filter((l) => !l.startsWith("**Decision mode:**"))
    .join("\n");
  await writeText(mdPath, `${statusLine}${noMode}\n## Abstract\n\nFixture RFC body.\n`);
  expect(
    "rejects a Charter alignment section with no Decision mode line",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ["no \"**Decision mode:**\" line"] },
  );

  // A section naming an illegal decision mode token.
  const badMode = completeSection.replace("complicated", "vibes-based");
  await writeText(mdPath, `${statusLine}${badMode}\n## Abstract\n\nFixture RFC body.\n`);
  expect(
    "rejects a Charter alignment section naming an illegal decision mode",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ['decision mode "vibes-based"', "not one of"] },
  );

  // The guard is not simply always red: a complete, consistent section passes.
  await writeText(mdPath, `${statusLine}${completeSection}\n## Abstract\n\nFixture RFC body.\n`);
  expect(
    "accepts a complete, consistent Charter alignment section",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 0, contains: ["Checking RFC integration... OK"] },
  );

  // Out of scope by date: an RFC created before the floor carries no section and still passes.
  await writeJson(recordPath, record(manifestBlock(), { createdAt: "2026-08-20T00:00:00Z" }));
  await writeText(mdPath, `${statusLine}## Abstract\n\nFixture RFC body.\n`);
  expect(
    "does not require the section on an RFC created before the floor date",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 0, contains: ["Checking RFC integration... OK"] },
  );

  // RFC-040's individual grandfather retired (srs#498 backfilled its section): RFC number "040"
  // is no longer special-cased — a post-floor RFC numbered 040 with no section still fails, the
  // same as any other post-floor RFC. Regression guard against the escape hatch reappearing.
  await writeJson(recordPath, record(manifestBlock(), { num: "040" }));
  await writeText(mdPath, `${statusLine}## Abstract\n\nFixture RFC body.\n`);
  expect(
    "requires the section on RFC-040 like any other post-floor RFC (grandfather retired)",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ["RFC-040", "carries no", "## Charter alignment"] },
  );
}

// ---- srs#591 — integration-allowlist.json entries must carry a valid disposition ----------------
async function integrationAllowlistDispositionCases(root) {
  console.log("srs#591 — integration-allowlist disposition guard");

  await mkdir(join(root, "docs/schema/2.0"), { recursive: true });
  const allowlistPath = join(root, "rfcs/integration-allowlist.json");
  const entry = (overrides = {}) => ({
    issue: "the-greenman/srs#633",
    disposition: "pending",
    reason: "fixture",
    ...overrides,
  });
  const writeAllowlist = (fixtureEntry) => writeJson(allowlistPath, { grandfathered: { "038": fixtureEntry } });

  // The violation this guard exists for (srs#591): an entry with no disposition reads as
  // unambiguous even though "the cited issue is now closed" means opposite things for a settled
  // ruling versus a dead follow-up pointer nobody ever repointed.
  const { disposition, ...noDisposition } = entry();
  await writeAllowlist(noDisposition);
  expect(
    "rejects an allowlist entry with no disposition",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ['grandfathered["038"] is missing required properties: disposition'] },
  );

  // Neither an invented third value...
  await writeAllowlist(entry({ disposition: "grandfathered" }));
  expect(
    "rejects an allowlist entry with a disposition that is not permanent or pending",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ['disposition "grandfathered" must be "permanent" or "pending"'] },
  );

  // ...nor a missing issue/reason, matching what the sibling publication-reachability-exclusions.json
  // guard (srs#590) already requires of its own entries.
  const { issue, ...noIssue } = entry();
  await writeAllowlist(noIssue);
  expect(
    "rejects an allowlist entry with no issue",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ['grandfathered["038"] is missing required properties: issue'] },
  );

  // The guard is not simply always red: "permanent" and "pending" both pass, like any other entry.
  await writeAllowlist(entry({ disposition: "permanent" }));
  expect(
    "accepts disposition \"permanent\" citing an issue like any other",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 0, contains: ["Checking RFC integration... OK"] },
  );
  await writeAllowlist(entry({ disposition: "pending" }));
  expect(
    "accepts disposition \"pending\" citing an issue like any other",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 0, contains: ["Checking RFC integration... OK"] },
  );

  await rm(allowlistPath);
}

// ---- srs#519 — RFC banner conformance-rule token drift ------------------------------------------
async function rfcBannerRuleTokenCases(root) {
  console.log("srs#519 — RFC banner conformance-rule token drift guard");

  await mkdir(join(root, "docs/schema/2.0"), { recursive: true });

  const recordPath = join(root, "srs/records/tier-2/fixture-subsection.json");
  const mdPath = join(root, "rfcs/rfc-901-fixture.md");

  const record = (content) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: "00000000-0000-4000-8000-000000009502",
    typeId: "00000000-0000-4000-8000-00000000f1de",
    typeVersion: 1,
    typeNamespace: "com.example.fixture",
    typeName: "fixture-subsection",
    fieldValues: { title: "Fixture subsection", content },
    createdAt: "2026-08-25T00:00:00Z",
  });

  // The exact drift class PR #517 produced: a subsection declares [R7] under an
  // "(RFC-901)" conformance-rules banner, but the RFC's own .md never mentions [R7].
  await writeJson(
    recordPath,
    record(["##### Conformance Rules (RFC-901)", "", "**[R7]** Fixture rule text.", ""].join("\n")),
  );
  await writeText(mdPath, "**Status**: Accepted (Revision 1)\n\n## Abstract\n\nFixture RFC body, no rules yet.\n");
  expect(
    "rejects a declared rule token absent from the RFC's own .md",
    runCheck("check-rfc-integration.mjs", root),
    {
      exit: 1,
      contains: ["declares conformance rule [R7]", '"(RFC-901)" banner', "rfcs/rfc-901-fixture.md does not contain [R7]"],
    },
  );

  // A citation (inline, not bold-declared) must NOT be flagged — only declarations are checked.
  await writeJson(
    recordPath,
    record(["##### Conformance Rules (RFC-901)", "", "See the existing rule (RFC-901 [R7]) for context.", ""].join("\n")),
  );
  expect(
    "does not flag an inline citation as a declaration",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 0, contains: ["Checking RFC integration... OK"] },
  );

  // Fixed forward: the RFC's own .md is amended to actually define [R7] (RFC-041 Revision 3's
  // remedy for #517). The guard is not simply always red.
  await writeJson(
    recordPath,
    record(["##### Conformance Rules (RFC-901)", "", "**[R7]** Fixture rule text.", ""].join("\n")),
  );
  await writeText(
    mdPath,
    "**Status**: Accepted (Revision 2)\n\n## Conformance Rules\n\n**[R7]** Fixture rule text.\n",
  );
  expect(
    "accepts once the RFC's own .md declares the token",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 0, contains: ["Checking RFC integration... OK"] },
  );

  // A banner citing an RFC number with no rfcs/rfc-NNN-*.md at all on disk.
  await writeJson(
    recordPath,
    record(["##### Conformance Rules (RFC-999)", "", "**[R1]** Fixture rule text.", ""].join("\n")),
  );
  expect(
    "rejects a banner citing an RFC with no .md on disk",
    runCheck("check-rfc-integration.mjs", root),
    { exit: 1, contains: ["no rfcs/rfc-999-*.md exists"] },
  );
}

// ---- srs#495 — checks registry membership: every scripts/check-*.mjs is declared ------------------
async function checksRegistryMembershipCases(root) {
  console.log("srs#495 — checks registry membership guard");

  const registryPath = join(root, "scripts/checks.json");
  const declaredCheckPath = join(root, "scripts/check-declared.mjs");
  const undeclaredCheckPath = join(root, "scripts/check-undeclared.mjs");

  const registry = (...scripts) => ({
    tiers: ["always", "pinned-cli", "ci-only"],
    checks: scripts.map((script) => ({
      id: script.replace(/^check-/, "").replace(/\.mjs$/, ""),
      script,
      tier: "always",
      cell: "conformance",
      governing: "fixture",
      description: "fixture entry",
    })),
  });

  await writeText(declaredCheckPath, "// fixture check script\n");
  await writeText(undeclaredCheckPath, "// fixture check script\n");
  await writeJson(registryPath, registry("check-declared.mjs"));

  // The violation this guard exists for: a check-*.mjs script lands on disk with nobody
  // registering it in scripts/checks.json — the same undeclared-structure shape that shipped
  // check-release-drift.mjs outside validate-all.mjs's surface in the PR #493 incident.
  expect(
    "rejects a check-*.mjs script on disk that is absent from the registry",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 1, contains: ["scripts/check-undeclared.mjs", "not declared in scripts/checks.json"] },
  );

  // Declaring it clears the violation — the guard is not simply always red.
  const fullRegistry = registry("check-declared.mjs", "check-undeclared.mjs");
  await writeJson(registryPath, fullRegistry);
  expect(
    "accepts once every check-*.mjs script is declared",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 0, contains: ["✓ Every scripts/check-*.mjs file is declared in scripts/checks.json"] },
  );

  // srs#579: nothing checked the reverse direction — a declared entry naming a tier, cell or
  // script that doesn't exist. validate-all.mjs's `entry.tier === 'always'` filter silently drops
  // a typo'd tier into "deferred to other tiers" rather than failing, so this closes it here.
  const withEntryField = (field, value) => ({
    ...fullRegistry,
    checks: fullRegistry.checks.map((entry, i) => (i === 0 ? { ...entry, [field]: value } : entry)),
  });

  await writeJson(registryPath, withEntryField("tier", "alwyas"));
  expect(
    "rejects a registry entry whose tier is not one of the registry's declared tiers",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 1, contains: ["declares tier \"alwyas\"", "not one of"] },
  );

  await writeJson(registryPath, withEntryField("cell", "process"));
  expect(
    "rejects a registry entry whose cell is not one of the twelve Pattern Grid slugs",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 1, contains: ["declares cell \"process\"", "twelve Pattern Grid slugs"] },
  );

  await writeJson(registryPath, withEntryField("script", "check-does-not-exist.mjs"));
  expect(
    "rejects a registry entry whose script does not resolve to a file on disk",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 1, contains: ["declares script \"check-does-not-exist.mjs\"", "does not resolve to a file"] },
  );

  await writeJson(registryPath, { checks: fullRegistry.checks });
  expect(
    "rejects a registry with no declared tiers vocabulary at all",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 1, contains: ["declares no \"tiers\" array"] },
  );

  // Restoring the well-formed registry clears every violation above — the guard is not simply
  // always red.
  await writeJson(registryPath, fullRegistry);
  expect(
    "accepts again once the registry is well-formed",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 0, contains: ["✓ Every scripts/check-*.mjs file is declared in scripts/checks.json"] },
  );

  // A floor, matching the sibling guards: a walk that finds no check-*.mjs file at all is not a
  // scripts/ directory with nothing wrong — it means the root argument is wrong. Registry entries
  // are cleared too, so this isolates the floor from the srs#579 script-resolution check above —
  // an entry naming a now-deleted script is a different, already-covered violation.
  await rm(declaredCheckPath);
  await rm(undeclaredCheckPath);
  await writeJson(registryPath, { tiers: fullRegistry.tiers, checks: [] });
  expect(
    "fails when no check-*.mjs script is found at all",
    runCheck("check-checks-registry-membership.mjs", root),
    { exit: 1, contains: ["No scripts/check-*.mjs files found"] },
  );
}

// ---- #522 — every docs/schema/2.0/*.json file has a ledger row -----------------------------------
async function ledgerCompletenessCases(root) {
  console.log("srs#522 — generation ledger completeness guard");

  const schemaDir = join(root, "docs/schema/2.0");
  await cp(join(REPO, "docs/schema/2.0"), schemaDir, { recursive: true });

  expect(
    "passes on the canonical, fully-classified schema set",
    runCheck("check-ledger-completeness.mjs", root),
    { exit: 0, contains: ["✓ Every schema file in docs/schema/2.0/ has a row in the generation ledger"] },
  );

  // The violation this guard exists for: a new schema file lands with no ledger row — exactly the
  // "unclassified schema" state #522 was filed to close off going forward.
  const throwaway = join(schemaDir, "widget.json");
  await writeJson(throwaway, { $schema: "https://json-schema.org/draft/2020-12/schema", title: "fixture" });
  expect(
    "rejects a new schema file with no ledger row",
    runCheck("check-ledger-completeness.mjs", root),
    { exit: 1, contains: ["widget.json", "no row in docs/schema/2.0/generation-ledger.md"] },
  );

  // Removing it clears the violation — the guard is not simply always red.
  await rm(throwaway);
  expect(
    "passes again once the unclassified file is gone",
    runCheck("check-ledger-completeness.mjs", root),
    { exit: 0, contains: ["✓ Every schema file in docs/schema/2.0/ has a row in the generation ledger"] },
  );
}

// ---- srs#584 — package-id-uniqueness: canonical-name identity + on-disk sweep -------------------
async function packageIdUniquenessCases(root) {
  console.log("srs#584 — package-id-uniqueness guard: canonical name + on-disk sweep");

  await cp(join(REPO, "docs/schema/2.0"), join(root, "docs/schema/2.0"), { recursive: true });

  const repo = join(root, "srs");
  const pkgDir = join(repo, "package/a");
  const ID = (n) => `00000000-0000-4000-8000-0000000c${String(n).padStart(4, "0")}`;

  const typeDoc = (id, name, version = 1) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/type.json",
    id, namespace: "com.example.fixture", name, version,
    description: "fixture type", fields: [], createdAt: "2026-08-15T00:00:00Z",
  });
  const fieldDoc = (id, name) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/field.json",
    id, namespace: "com.example.fixture", name, version: 1,
    description: "fixture field", aiGuidance: "fixture",
    fieldType: { datatype: "string" }, createdAt: "2026-08-15T00:00:00Z",
  });
  const manifest = (extra = {}) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/package-manifest.json",
    id: ID(2), namespace: "com.example.fixture", name: "fixture", version: "1.0.0",
    title: "Fixture", description: "fixture package", status: "draft",
    createdAt: "2026-08-15T00:00:00Z", ...extra,
  });

  await writeJson(join(repo, "manifest.json"), {
    srsVersion: "2.0-draft",
    dataModelRevision: 5,
    repositoryId: ID(0),
    namespace: "com.example.fixture",
    packageRefs: [{ mode: "local", path: "package/a" }],
    rootContainerId: ID(1),
  });

  // Baseline: one declared Type, nothing else on disk.
  await writeJson(join(pkgDir, "package.json"), manifest({ types: ["types/foo.json"] }));
  await writeJson(join(pkgDir, "types/foo.json"), typeDoc(ID(10), "foo"));
  expect("passes on a single declared definition", runCheck("check-package-id-uniqueness.mjs", root), {
    exit: 0,
    contains: ["✓ Package UUIDs are unique"],
  });

  // #295's own case, still covered: two declared Types sharing one UUID.
  await writeJson(join(pkgDir, "types/bar.json"), typeDoc(ID(10), "bar"));
  await writeJson(join(pkgDir, "package.json"), manifest({ types: ["types/foo.json", "types/bar.json"] }));
  expect("rejects two declared definitions sharing one UUID", runCheck("check-package-id-uniqueness.mjs", root), {
    exit: 1,
    contains: [`definition id ${ID(10)} claimed twice`, "types/foo.json", "types/bar.json"],
  });

  // The violation #584 adds: two declared Types of the SAME kind, same namespace/name/version, but
  // different UUIDs — the shape of the three real collisions #584 found (lifecycle@1, term@1,
  // vocabulary@1).
  await writeJson(join(pkgDir, "types/bar.json"), typeDoc(ID(11), "foo"));
  expect(
    "rejects two declared definitions of the same kind sharing one canonical name",
    runCheck("check-package-id-uniqueness.mjs", root),
    {
      exit: 1,
      contains: [
        "canonical name types:com.example.fixture/foo@1",
        "claimed by two definitions with different ids",
        "identity conflicts are fatal, never resolved by precedence",
      ],
    },
  );

  // NOT a violation: a Field and a Type sharing one namespace/name/version. Canonical name is scoped
  // by kind for exactly this reason — the real metamodel's `lineage` Field backs a `lineage` Type,
  // and treating that as a conflict would be a false positive over live, correct data.
  await writeJson(join(pkgDir, "types/bar.json"), typeDoc(ID(11), "bar"));
  await writeJson(join(pkgDir, "fields/foo.json"), fieldDoc(ID(12), "foo"));
  await writeJson(join(pkgDir, "package.json"), manifest({
    types: ["types/foo.json", "types/bar.json"],
    fields: ["fields/foo.json"],
  }));
  expect(
    "accepts a Field and a Type sharing one namespace/name/version",
    runCheck("check-package-id-uniqueness.mjs", root),
    { exit: 0, contains: ["✓ Package UUIDs are unique"] },
  );

  // The #592 blind spot: a file on disk that NO manifest lists, sharing a UUID with a declared
  // definition. Only the directory sweep added by this unit can see it.
  await writeJson(join(pkgDir, "types/stray.json"), typeDoc(ID(10), "stray"));
  expect(
    "rejects an undeclared on-disk file sharing a UUID with a declared definition",
    runCheck("check-package-id-uniqueness.mjs", root),
    { exit: 1, contains: [`definition id ${ID(10)} claimed twice`, "types/stray.json"] },
  );

  // The #592 blind spot, canonical-name half: an undeclared on-disk file of the same kind sharing a
  // declared definition's name (different id, so it is the name that collides, not the id).
  await writeJson(join(pkgDir, "types/stray.json"), typeDoc(ID(13), "foo"));
  expect(
    "rejects an undeclared on-disk file sharing a canonical name with a declared definition",
    runCheck("check-package-id-uniqueness.mjs", root),
    {
      exit: 1,
      contains: ["canonical name types:com.example.fixture/foo@1", "claimed by two definitions with different ids"],
    },
  );
  await rm(join(pkgDir, "types/stray.json"));

  // A pre-`version`-field legacy artifact — recognisable only by `$schema`, missing `version` and
  // `name` entirely, exactly like the live `spec-document-view.json` orphan #584 found once this
  // guard could see it. It must still be caught by UUID, even though it cannot contribute a
  // canonical name.
  await writeJson(join(pkgDir, "types/legacy.json"), {
    $schema: "https://srs.semanticops.com/schema/2.0/type.json",
    id: ID(10),
    namespace: "com.example.fixture",
    title: "Legacy pre-rename artifact",
  });
  expect(
    "rejects a pre-version-field legacy file sharing a UUID, classified by $schema alone",
    runCheck("check-package-id-uniqueness.mjs", root),
    { exit: 1, contains: [`definition id ${ID(10)} claimed twice`, "types/legacy.json"] },
  );

  // The same legacy shape, but with no id collision: it must be swept in without crashing and
  // without a spurious canonical-name entry standing in for its missing name/version.
  await writeJson(join(pkgDir, "types/legacy.json"), {
    $schema: "https://srs.semanticops.com/schema/2.0/type.json",
    id: ID(14),
    namespace: "com.example.fixture",
    title: "Legacy pre-rename artifact, no collision",
  });
  expect(
    "sweeps in a legacy $schema-only file with no id collision cleanly",
    runCheck("check-package-id-uniqueness.mjs", root),
    { exit: 0, contains: ["✓ Package UUIDs are unique"] },
  );
  await rm(join(pkgDir, "types/legacy.json"));

  // NOT a violation: an ordinary, non-definition-shaped JSON file sitting in the package tree (no
  // UUID id, no namespace, no recognisable $schema). The sweep must not flag arbitrary data.
  await writeJson(join(pkgDir, "types/notes.json"), { comment: "not a definition", count: 3 });
  expect(
    "does not flag a non-definition-shaped JSON file found by the sweep",
    runCheck("check-package-id-uniqueness.mjs", root),
    { exit: 0, contains: ["✓ Package UUIDs are unique"] },
  );
  await rm(join(pkgDir, "types/notes.json"));
}

// ---- srs#560 — spec coherence over the concept tree ---------------------------------------------
async function specCoherenceCases(root) {
  console.log("srs#560 — spec coherence: forward references (by SCC), one home, orphans, baked headings");

  const A = "00000000-0000-4000-8000-0000000000a1"; // concept A
  const B = "00000000-0000-4000-8000-0000000000b2"; // concept B
  const L = "00000000-0000-4000-8000-0000000000c3"; // a subsection leaf
  const concept = (id, title) => ({
    instanceId: id, typeId: "2a000004-0000-4000-a000-000000000004", typeVersion: 1,
    typeNamespace: "com.semanticops.spec", typeName: "concept",
    fieldValues: { canonical_key: `record:concepts/${title.toLowerCase()}`, title, description: "fixture" },
  });
  const leaf = (content) => ({
    instanceId: L, typeId: "2a000005-0000-4000-a000-000000000005", typeVersion: 1,
    typeNamespace: "com.semanticops.spec", typeName: "subsection",
    fieldValues: { title: "Leaf", content },
  });
  const rel = (n, relationType, source, target) => ({
    relationId: `00000000-0000-4000-8000-0000000000${n}`, relationType,
    sourceInstanceId: source, targetInstanceId: target, createdAt: "2026-09-06T00:00:00Z",
  });
  const relDir = join(root, "srs/relations");
  const allowlist = join(root, "scripts/spec-coherence-allowlist.json");

  await writeJson(join(root, "srs/manifest.json"), { rootContainerId: "00000000-0000-4000-8000-0000000000e0" });
  writeContainer(join(root, "srs"), { containerId: "00000000-0000-4000-8000-0000000000e0", memberInstanceIds: [] });
  await writeJson(join(root, "srs/records/concepts/a.json"), concept(A, "Alpha"));
  await writeJson(join(root, "srs/records/concepts/b.json"), concept(B, "Beta"));
  await writeJson(join(root, "srs/records/subsections/leaf.json"), leaf("Plain prose, no headings.\n"));
  await writeJson(join(relDir, "r1.json"), rel("d1", "contains", A, L));
  await writeJson(join(relDir, "r2.json"), rel("d2", "precedes", A, B));

  // The violation: Alpha comes first in the reading order yet depends on Beta.
  await writeJson(join(relDir, "r3.json"), rel("d3", "depends-on", A, B));
  expect("rejects a depends-on edge pointing forward in the tree order", runCheck("check-spec-coherence.mjs", root), {
    exit: 1,
    contains: ["[no-forward-reference]", '"Alpha" is introduced before "Beta" but depends on it'],
  });

  // Same edge, flipped: Beta depends on what came before it.
  await writeJson(join(relDir, "r3.json"), rel("d3", "depends-on", B, A));
  expect("accepts a depends-on edge pointing backward", runCheck("check-spec-coherence.mjs", root), {
    exit: 0,
    contains: ["0 forward, 1 backward", "✓ Spec coherence"],
  });

  // Both directions: one strongly-connected component (the #608 result) — introduced together, not forward.
  await writeJson(join(relDir, "r4.json"), rel("d4", "depends-on", A, B));
  expect("does not flag an edge inside one strongly-connected component", runCheck("check-spec-coherence.mjs", root), {
    exit: 0,
    contains: ["2 within one component", "✓ Spec coherence"],
  });
  await rm(join(relDir, "r4.json"));

  // An allowlisted forward reference passes — and a stale entry fails (shrink discipline).
  await writeJson(join(relDir, "r3.json"), rel("d3", "depends-on", A, B));
  await writeJson(allowlist, { entries: [{ check: "no-forward-reference", pair: [A, B], issue: "the-greenman/srs#563" }] });
  expect("holds an allowlisted forward reference citing an issue", runCheck("check-spec-coherence.mjs", root), {
    exit: 0,
    contains: ["holding 1 of 1 violation(s)"],
  });
  await writeJson(join(relDir, "r3.json"), rel("d3", "depends-on", B, A));
  expect("fails when an allowlist entry no longer matches a violation", runCheck("check-spec-coherence.mjs", root), {
    exit: 1,
    contains: ["no longer matches a violation"],
  });
  await writeJson(allowlist, { entries: [{ check: "no-forward-reference", pair: [A, B] }] });
  await writeJson(join(relDir, "r3.json"), rel("d3", "depends-on", A, B));
  expect("fails when an allowlist entry cites no issue", runCheck("check-spec-coherence.mjs", root), {
    exit: 1,
    contains: ["needs check, id|pair, and an issue reference"],
  });
  await rm(allowlist);
  await writeJson(join(relDir, "r3.json"), rel("d3", "depends-on", B, A));

  // Two contains parents for the leaf.
  await writeJson(join(relDir, "r5.json"), rel("d5", "contains", B, L));
  expect("rejects a leaf with two contains parents", runCheck("check-spec-coherence.mjs", root), {
    exit: 1,
    contains: ["[one-home]", '"Leaf" has 2 contains parents'],
  });
  await rm(join(relDir, "r5.json"));

  // No contains parent at all.
  await rm(join(relDir, "r1.json"));
  expect("rejects an orphan leaf", runCheck("check-spec-coherence.mjs", root), {
    exit: 1,
    contains: ["[no-orphan-leaf]", "has no contains parent", "subsection: 1"],
  });
  await writeJson(join(relDir, "r1.json"), rel("d1", "contains", A, L));

  // A heading baked into the prose; one inside a code fence is not a heading.
  await writeJson(join(root, "srs/records/subsections/leaf.json"), leaf("Intro\n\n## Baked\n\n```\n# not a heading\n```\n"));
  expect("rejects a baked markdown heading in a leaf's text", runCheck("check-spec-coherence.mjs", root), {
    exit: 1,
    contains: ["[no-baked-heading]", "bakes 1 markdown heading(s) into `content`"],
  });
}

// ---- srs#795 — spec readability: the total reading order resolves what check-spec-coherence.mjs
// leaves "unordered", plus undefined-before-use over prose ----------------------------------------
async function specReadabilityCases(root) {
  console.log("srs#795 — spec readability: total-order forward references and undefined-before-use");

  const P = "00000000-0000-4000-8000-000000001a01"; // the one Part
  const A = "00000000-0000-4000-8000-000000001a02"; // concept Alpha
  const B = "00000000-0000-4000-8000-000000001a03"; // concept Beta
  const L = "00000000-0000-4000-8000-000000001a04"; // a mechanism leaf, sibling of Alpha and Beta

  const concept = (id, title, createdAt) => ({
    instanceId: id, typeId: "2a000004-0000-4000-a000-000000000004", typeVersion: 1,
    typeNamespace: "com.semanticops.spec", typeName: "concept",
    fieldValues: { canonical_key: `record:concepts/${title.toLowerCase()}`, title, description: "fixture" },
    createdAt,
  });
  const leaf = (id, title, content, createdAt) => ({
    instanceId: id, typeId: "2a000005-0000-4000-a000-000000000005", typeVersion: 1,
    typeNamespace: "com.semanticops.spec", typeName: "mechanism",
    fieldValues: { title, content },
    createdAt,
  });
  const rel = (n, relationType, source, target) => ({
    relationId: `00000000-0000-4000-8000-0000000000${n}`, relationType,
    sourceInstanceId: source, targetInstanceId: target, createdAt: "2026-09-06T00:00:00Z",
  });
  const relDir = join(root, "srs/relations");
  const allowlist = join(root, "scripts/spec-readability-allowlist.json");
  const leafPath = join(root, "srs/records/mechanisms/leaf.json");

  // P is the sole root-container member (the Part); L, Alpha and Beta are its three direct `contains`
  // children with no `precedes` edge between any pair — under check-spec-coherence.mjs's weaker
  // ancestor-comparison test this sibling set would be "unordered", but Rule [N+12]'s createdAt
  // tiebreak still gives it one definite order: Leaf, then Alpha, then Beta.
  await writeJson(join(root, "srs/manifest.json"), { rootContainerId: "00000000-0000-4000-8000-0000000000f0" });
  writeContainer(join(root, "srs"), { containerId: "00000000-0000-4000-8000-0000000000f0", memberInstanceIds: [{ instanceId: P }] });
  await writeJson(join(root, "srs/records/concepts/p.json"), concept(P, "Part One", "2026-09-06T00:00:00Z"));
  await writeJson(join(root, "srs/records/concepts/a.json"), concept(A, "Alpha", "2026-09-06T00:00:01Z"));
  await writeJson(join(root, "srs/records/concepts/b.json"), concept(B, "Beta", "2026-09-06T00:00:02Z"));
  await writeJson(leafPath, leaf(L, "Leaf", "Plain prose, no mentions.\n", "2026-09-06T00:00:00.500Z"));
  await writeJson(join(relDir, "r1.json"), rel("d1", "contains", P, L));
  await writeJson(join(relDir, "r2.json"), rel("d2", "contains", P, A));
  await writeJson(join(relDir, "r3.json"), rel("d3", "contains", P, B));

  // The violation: Alpha (reading position 2) is introduced before Beta (position 3) yet depends on
  // it — check-spec-coherence.mjs's own check 1 would call this pair "unordered", not a violation.
  await writeJson(join(relDir, "r4.json"), rel("d4", "depends-on", A, B));
  expect("rejects a depends-on edge forward in the total reading order", runCheck("check-spec-readability.mjs", root), {
    exit: 1,
    contains: [
      "[reading-order-forward-reference]",
      '"Alpha" (reading position 2) is introduced before "Beta" (position 3) but depends on it',
    ],
  });

  // Same pair, flipped: Beta depends on what came before it.
  await writeJson(join(relDir, "r4.json"), rel("d4", "depends-on", B, A));
  expect("accepts a depends-on edge backward in the total reading order", runCheck("check-spec-readability.mjs", root), {
    exit: 0,
    contains: ["0 forward, 1 backward", "✓ Spec readability"],
  });
  await rm(join(relDir, "r4.json"));

  // An allowlisted forward reference passes — and a stale entry fails (shrink discipline), same
  // reconciliation code check-spec-coherence.mjs's allowlist already proved.
  await writeJson(join(relDir, "r4.json"), rel("d4", "depends-on", A, B));
  await writeJson(allowlist, { entries: [{ check: "reading-order-forward-reference", pair: [A, B], issue: "the-greenman/srs#787" }] });
  expect("holds an allowlisted forward reference citing an issue", runCheck("check-spec-readability.mjs", root), {
    exit: 0,
    contains: ["holding 1 of 1 violation(s)"],
  });
  await writeJson(join(relDir, "r4.json"), rel("d4", "depends-on", B, A));
  expect("fails when an allowlist entry no longer matches a violation", runCheck("check-spec-readability.mjs", root), {
    exit: 1,
    contains: ["no longer matches a violation"],
  });
  await rm(allowlist);
  await rm(join(relDir, "r4.json"));

  // undefined-before-use: Leaf (position 1) mentions "Beta" before Beta is introduced (position 3).
  await writeJson(leafPath, leaf(L, "Leaf", "This prose mentions Beta ahead of time.\n", "2026-09-06T00:00:00.500Z"));
  expect("rejects a concept title mentioned in prose before its own introduction", runCheck("check-spec-readability.mjs", root), {
    exit: 1,
    contains: [
      "[undefined-before-use]",
      '"Beta" is first mentioned in "Leaf"',
      "before its own introduction at position 3",
    ],
  });

  // The same leaf mentioning the Part's own title instead: Part One sits at position 0, so no prose
  // anywhere in the tree can ever precede it — never a violation regardless of where it is mentioned.
  await writeJson(leafPath, leaf(L, "Leaf", "This prose mentions Part One in passing.\n", "2026-09-06T00:00:00.500Z"));
  expect("does not flag a concept mentioned at or after its own position", runCheck("check-spec-readability.mjs", root), {
    exit: 0,
    contains: ["3 concept titles checked, 0 mentioned in prose before their own introduction", "✓ Spec readability"],
  });
}

// ---- srs#650 — attribution cell: a fieldMeta key names a field that actually exists ----------
async function attributionCellCases(root) {
  console.log("srs#650 — attribution cell: fieldMeta keys are a subset of fieldValues keys (I-133)");

  const ID = "00000000-0000-4000-8000-000000000650";
  const record = (fieldValues, fieldMeta) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/record.json",
    instanceId: ID,
    typeId: "6a000004-0000-4000-a000-000000000004",
    typeVersion: 1,
    typeNamespace: "com.semanticops.spec",
    typeName: "invariant",
    fieldValues,
    ...(fieldMeta !== undefined ? { fieldMeta } : {}),
  });

  const repo = join(root, "srs");

  // No fieldMeta at all: the overwhelming common case, must pass.
  await writeJson(join(repo, "records/plain.json"), record({ title: "fixture" }));
  expect(
    "passes a record with no fieldMeta block",
    runCheck("check-attribution-cell.mjs", root),
    { exit: 0, contains: ["every fieldMeta key names a field that exists in fieldValues"] },
  );

  // The violation this guard exists for: a fieldMeta key naming a field fieldValues does not have.
  await writeJson(
    join(repo, "records/plain.json"),
    record({ title: "fixture" }, { summary: { source: "human" } }),
  );
  expect(
    "rejects a fieldMeta key with no corresponding fieldValues key",
    runCheck("check-attribution-cell.mjs", root),
    { exit: 1, contains: ["records/plain.json", ID, 'fieldMeta."summary"', "no fieldValues"] },
  );

  // A fieldMeta key that does name a real fieldValues key: compliant, matching srs#650's one real
  // corpus instance (rfc-004's proposal_artifact_path).
  await writeJson(
    join(repo, "records/plain.json"),
    record({ title: "fixture" }, { title: { source: "human" } }),
  );
  expect(
    "accepts a fieldMeta key that names a real fieldValues key",
    runCheck("check-attribution-cell.mjs", root),
    { exit: 0, contains: ["every fieldMeta key names a field that exists in fieldValues"] },
  );

  // A floor, matching the sibling cell guards: a walk that finds no Record instance at all means
  // the root argument is wrong, not that the corpus has nothing to check.
  await rm(join(repo, "records/plain.json"));
  expect(
    "fails when the walk finds no Record instances at all",
    runCheck("check-attribution-cell.mjs", root),
    { exit: 1, contains: ["No Record instances", "check the root argument"] },
  );
}

// ---- srs#649 — versioning cell: Field allowedValues change requires a version increment ---------
//
// Unlike every other case in this file, the check under test reads real git history rather than a
// live tree snapshot, so a plain writeJson fixture proves nothing — a directory with no commits has
// no history to diff. Each scenario below is its own throwaway git repository with a real two-
// commit history, built and committed here rather than shared with the other cases' fixture tree.
async function versioningCellCases(root) {
  console.log("srs#649 — versioning cell: Field allowedValues change requires a version increment");

  const FIELD_ID = "00000000-0000-4000-8000-00000000f649";
  const gitEnv = {
    ...process.env,
    GIT_AUTHOR_NAME: "srs-guard-fixture",
    GIT_AUTHOR_EMAIL: "fixture@example.invalid",
    GIT_COMMITTER_NAME: "srs-guard-fixture",
    GIT_COMMITTER_EMAIL: "fixture@example.invalid",
  };
  const git = (cwd, ...args) => spawnSync("git", args, { cwd, env: gitEnv, encoding: "utf8" });

  const fieldDoc = (version, allowedValues) => ({
    id: FIELD_ID,
    namespace: "com.example.fixture",
    name: "status",
    version,
    description: "fixture field",
    aiGuidance: "fixture",
    fieldType: { datatype: "string", valueDomain: "closed", allowedValues },
    createdAt: "2026-08-15T00:00:00Z",
  });

  // Builds a repo at `dir` with one commit per step, each rewriting the same field file.
  const buildHistory = async (dir, steps) => {
    await mkdir(dir, { recursive: true });
    git(dir, "init", "-q");
    const path = join(dir, "srs/package/fields/status.json");
    for (const { version, allowedValues } of steps) {
      await writeJson(path, fieldDoc(version, allowedValues));
      git(dir, "add", "-A");
      git(dir, "commit", "-q", "-m", `v${version}`);
    }
  };

  const violation = join(root, "violation");
  await buildHistory(violation, [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 1, allowedValues: ["a", "b", "c"] }, // domain changed, version did not increase
  ]);
  expect(
    "rejects a Field whose allowedValues changed with no version increase",
    runCheck("check-versioning-cell.mjs", violation),
    { exit: 1, contains: ["srs/package/fields/status.json", FIELD_ID, "no version increase"] },
  );

  const clean = join(root, "clean");
  await buildHistory(clean, [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 2, allowedValues: ["a", "b", "c"] }, // domain changed, version incremented
  ]);
  expect(
    "accepts the same allowedValues change once the version increments",
    runCheck("check-versioning-cell.mjs", clean),
    { exit: 0 },
  );

  const untouched = join(root, "untouched");
  await buildHistory(untouched, [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 1, allowedValues: ["a", "b"] }, // no domain change at all — a version bump is not required
  ]);
  expect(
    "does not require a version increase when allowedValues does not change",
    runCheck("check-versioning-cell.mjs", untouched),
    { exit: 0 },
  );

  // The allowlist (scripts/versioning-cell-allowlist.json), same discipline as spec-coherence's:
  // a listed violation passes, a stale or malformed entry fails on its own.
  const commitsOf = (dir) =>
    git(dir, "log", "--reverse", "--format=%H").stdout.trim().split("\n");

  const allowlisted = join(root, "allowlisted");
  await buildHistory(allowlisted, [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 1, allowedValues: ["a", "b", "c"] },
  ]);
  const [allowlistedFrom, allowlistedTo] = commitsOf(allowlisted);
  await writeJson(join(allowlisted, "scripts/versioning-cell-allowlist.json"), {
    entries: [
      {
        path: "srs/package/fields/status.json",
        id: FIELD_ID,
        fromCommit: allowlistedFrom,
        toCommit: allowlistedTo,
        disposition: "pending",
        issue: "#1",
        note: "fixture",
      },
    ],
  });
  expect(
    "accepts a violation covered by a valid allowlist entry",
    runCheck("check-versioning-cell.mjs", allowlisted),
    { exit: 0, contains: ["1 known violation(s) allowlisted"] },
  );

  const staleAllowlist = join(root, "stale-allowlist");
  await buildHistory(staleAllowlist, [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 2, allowedValues: ["a", "b", "c"] }, // no violation here — the entry below matches nothing
  ]);
  const [staleFrom, staleTo] = commitsOf(staleAllowlist);
  await writeJson(join(staleAllowlist, "scripts/versioning-cell-allowlist.json"), {
    entries: [
      {
        path: "srs/package/fields/status.json",
        id: FIELD_ID,
        fromCommit: staleFrom,
        toCommit: staleTo,
        disposition: "pending",
        issue: "#1",
        note: "fixture",
      },
    ],
  });
  expect(
    "rejects an allowlist entry that no longer matches a violation",
    runCheck("check-versioning-cell.mjs", staleAllowlist),
    { exit: 1, contains: ["no longer match a violation"] },
  );

  const malformedAllowlist = join(root, "malformed-allowlist");
  await buildHistory(malformedAllowlist, [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 1, allowedValues: ["a", "b", "c"] },
  ]);
  const [malformedFrom, malformedTo] = commitsOf(malformedAllowlist);
  await writeJson(join(malformedAllowlist, "scripts/versioning-cell-allowlist.json"), {
    entries: [
      {
        path: "srs/package/fields/status.json",
        id: FIELD_ID,
        fromCommit: malformedFrom,
        toCommit: malformedTo,
        disposition: "settled", // not "permanent" or "pending"
        issue: "later", // not "#<number>"
        note: "fixture",
      },
    ],
  });
  expect(
    "rejects an allowlist entry with a bad disposition or issue reference",
    runCheck("check-versioning-cell.mjs", malformedAllowlist),
    { exit: 1, contains: ['must be "permanent" or "pending"', "not a GitHub issue reference"] },
  );

  // The metamodel exclusion (srs#658, rfc-decision-991c062f): the same shape of violation that
  // fails under srs/package/fields/ above must pass silently under srs/package/metamodel/, with no
  // allowlist entry needed — proving the exclusion actually narrows the walk rather than the cell's
  // rule being toothless everywhere.
  const excludedMetamodel = join(root, "excluded-metamodel");
  await mkdir(excludedMetamodel, { recursive: true });
  git(excludedMetamodel, "init", "-q");
  const metamodelPath = join(excludedMetamodel, "srs/package/metamodel/fields/status.json");
  for (const { version, allowedValues } of [
    { version: 1, allowedValues: ["a", "b"] },
    { version: 1, allowedValues: ["a", "b", "c"] }, // domain changed, version did not increase
  ]) {
    await writeJson(metamodelPath, fieldDoc(version, allowedValues));
    git(excludedMetamodel, "add", "-A");
    git(excludedMetamodel, "commit", "-q", "-m", `v${version}`);
  }
  expect(
    "excludes srs/package/metamodel/** (srs#658)",
    runCheck("check-versioning-cell.mjs", excludedMetamodel),
    { exit: 0, contains: ["✓ versioning cell"] },
  );
}

// ---- #651 — repository cell: no manifest.json carries the retired instanceIndex key --------------
async function repositoryCellCases(root) {
  console.log("srs#651 — repository cell: no manifest.json carries instanceIndex");

  const manifest = (extra) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/manifest.json",
    srsVersion: "2.0",
    repositoryId: "00000000-0000-4000-8000-000000000f01",
    title: "fixture repository",
    rootContainerId: "00000000-0000-4000-8000-000000000f02",
    createdAt: "2026-08-15T00:00:00Z",
    ...extra,
  });

  const violation = join(root, "violation");
  await writeJson(join(violation, "manifest.json"), manifest({ instanceIndex: [] }));
  expect(
    "rejects a manifest.json carrying instanceIndex",
    runCheck("check-repository-cell.mjs", violation),
    { exit: 1, contains: ["manifest.json", "instanceIndex is retired"] },
  );

  const clean = join(root, "clean");
  await writeJson(join(clean, "manifest.json"), manifest({}));
  expect(
    "accepts a manifest.json with no instanceIndex",
    runCheck("check-repository-cell.mjs", clean),
    { exit: 0 },
  );

  const nested = join(root, "nested");
  await writeJson(join(nested, "programme/manifest.json"), manifest({}));
  await writeJson(join(nested, "programme/package/fields/manifest.json"), { id: "not-a-repository-manifest" });
  expect(
    "walks the whole tree rather than a fixed list of roots",
    runCheck("check-repository-cell.mjs", nested),
    { exit: 0 },
  );

  // The allowlist (scripts/repository-cell-allowlist.json), same discipline as versioning-cell's:
  // a listed violation passes, a stale or malformed entry fails on its own.
  const allowlisted = join(root, "allowlisted");
  await writeJson(join(allowlisted, "conformance/discovery/fixture-repo/manifest.json"), manifest({ instanceIndex: [] }));
  await writeJson(join(allowlisted, "scripts/repository-cell-allowlist.json"), {
    entries: [
      {
        path: "conformance/discovery/fixture-repo/manifest.json",
        reason: "fixture",
        disposition: "permanent",
        issue: "#1",
      },
    ],
  });
  expect(
    "accepts a violation covered by a valid allowlist entry",
    runCheck("check-repository-cell.mjs", allowlisted),
    { exit: 0, contains: ["1 known violation(s) allowlisted"] },
  );

  const staleAllowlist = join(root, "stale-allowlist");
  await writeJson(join(staleAllowlist, "manifest.json"), manifest({})); // no violation here
  await writeJson(join(staleAllowlist, "scripts/repository-cell-allowlist.json"), {
    entries: [
      {
        path: "manifest.json",
        reason: "fixture",
        disposition: "permanent",
        issue: "#1",
      },
    ],
  });
  expect(
    "rejects an allowlist entry that no longer matches a violation",
    runCheck("check-repository-cell.mjs", staleAllowlist),
    { exit: 1, contains: ["no longer match a violation"] },
  );

  const malformedAllowlist = join(root, "malformed-allowlist");
  await writeJson(join(malformedAllowlist, "manifest.json"), manifest({ instanceIndex: [] }));
  await writeJson(join(malformedAllowlist, "scripts/repository-cell-allowlist.json"), {
    entries: [
      {
        path: "manifest.json",
        reason: "fixture",
        disposition: "settled", // not "permanent" or "pending"
        issue: "later", // not "#<number>"
      },
    ],
  });
  expect(
    "rejects an allowlist entry with a bad disposition or issue reference",
    runCheck("check-repository-cell.mjs", malformedAllowlist),
    { exit: 1, contains: ['must be "permanent" or "pending"', "not a GitHub issue reference"] },
  );
}

// ---- RFC-043 ruling M / srs#851 — a Composition names no Container by id (enforced allowlist) ---
async function compositionContainerLiteralCases(root) {
  console.log("RFC-043 / srs#851 — composition container literal: enforced allowlist");

  const composition = (containerId) => ({
    id: "00000000-0000-4000-8000-0000000000c1",
    sections: [{ sectionId: "s", source: { type: "container-subset", ...(containerId ? { containerId } : {}) } }],
  });
  const C = "00000000-0000-4000-8000-0000000000c2";
  const compPath = "package/compositions/essay.json";
  const entry = (extra = {}) => ({
    path: compPath,
    pointer: "/sections/0/source",
    containerId: C,
    reason: "fixture",
    disposition: "pending",
    issue: "#851",
    ...extra,
  });

  const unlisted = join(root, "unlisted");
  await writeJson(join(unlisted, compPath), composition(C));
  expect(
    "rejects a container-subset containerId literal that is not allowlisted (a new literal fails)",
    runCheck("check-composition-container-literal.mjs", unlisted),
    { exit: 1, contains: [compPath, "/sections/0/source", "name a Container by id"] },
  );

  const clean = join(root, "clean");
  await writeJson(join(clean, compPath), composition(null));
  expect(
    "accepts an arranged-style container-subset source with no containerId",
    runCheck("check-composition-container-literal.mjs", clean),
    { exit: 0 },
  );

  const listed = join(root, "listed");
  await writeJson(join(listed, compPath), composition(C));
  await writeJson(join(listed, "scripts/composition-container-literal-allowlist.json"), { entries: [entry()] });
  expect(
    "accepts a literal covered by an allowlist entry citing an issue",
    runCheck("check-composition-container-literal.mjs", listed),
    { exit: 0, contains: ["1 known literal(s) allowlisted"] },
  );

  const changed = join(root, "changed-literal");
  await writeJson(join(changed, compPath), composition("00000000-0000-4000-8000-0000000000c3"));
  await writeJson(join(changed, "scripts/composition-container-literal-allowlist.json"), { entries: [entry()] });
  expect(
    "rejects a changed literal: the allowlist keys on the literal itself, so it is a new violation and the old entry is stale",
    runCheck("check-composition-container-literal.mjs", changed),
    { exit: 1, contains: ["name a Container by id", "no longer match a literal"] },
  );

  const stale = join(root, "stale");
  await writeJson(join(stale, compPath), composition(null));
  await writeJson(join(stale, "scripts/composition-container-literal-allowlist.json"), { entries: [entry()] });
  expect(
    "rejects an allowlist entry whose literal is gone (srs#851 shrinks the file)",
    runCheck("check-composition-container-literal.mjs", stale),
    { exit: 1, contains: ["no longer match a literal"] },
  );

  const archive = join(root, "archive");
  await writeJson(join(archive, "gallery.srsj"), { package: { compositions: [composition(C)] } });
  expect(
    "walks .srsj archives, not only package files",
    runCheck("check-composition-container-literal.mjs", archive),
    { exit: 1, contains: ["gallery.srsj"] },
  );

  const malformed = join(root, "malformed");
  await writeJson(join(malformed, compPath), composition(C));
  await writeJson(join(malformed, "scripts/composition-container-literal-allowlist.json"), {
    entries: [entry({ disposition: "settled", issue: "later" })],
  });
  expect(
    "rejects an allowlist entry with a bad disposition or issue reference",
    runCheck("check-composition-container-literal.mjs", malformed),
    { exit: 1, contains: ['must be "permanent" or "pending"', "not a GitHub issue reference"] },
  );
}

// check-programme-conformance.mjs and its negative-test coverage moved with the programme
// repository itself (srs#786) — both now live in the standalone srs-programme repo.

// ---- srs#693 — part-container-membership --check: a Part's declared membership matches its ------
// ---- computed contains-subtree -------------------------------------------------------------------
async function partContainerMembershipCases(root) {
  console.log("srs#693 — part-container-membership --check: declared vs computed contains-subtree");

  const P = "00000000-0000-4000-8000-0000000000f1"; // the Part concept (container anchor)
  const C1 = "00000000-0000-4000-8000-0000000000f2"; // direct child
  const C2 = "00000000-0000-4000-8000-0000000000f3"; // grandchild, reached via C1
  const containerId = "00000000-0000-4000-8000-0000000000f4";
  const concept = (id, title) => ({
    instanceId: id, typeId: "2a000004-0000-4000-a000-000000000004", typeVersion: 1,
    typeNamespace: "com.semanticops.spec", typeName: "concept",
    fieldValues: { title },
  });
  const rel = (n, source, target) => ({
    relationId: `00000000-0000-4000-8000-0000000000${n}`, relationType: "contains",
    sourceInstanceId: source, targetInstanceId: target,
  });

  await writeJson(join(root, "srs/manifest.json"), { rootContainerId: "00000000-0000-4000-8000-0000000000f5" });
  writeContainer(join(root, "srs"), { containerId: "00000000-0000-4000-8000-0000000000f5", memberInstanceIds: [{ instanceId: P }] });
  await writeJson(join(root, "srs/records/concepts/p.json"), concept(P, "Part P"));
  await writeJson(join(root, "srs/records/concepts/c1.json"), concept(C1, "Child"));
  await writeJson(join(root, "srs/records/concepts/c2.json"), concept(C2, "Grandchild"));
  await writeJson(join(root, "srs/relations/r1.json"), rel("g1", P, C1));
  await writeJson(join(root, "srs/relations/r2.json"), rel("g2", C1, C2));
  writeContainer(join(root, "srs"), { containerId, anchorInstanceId: P, memberInstanceIds: [P, C1, C2].map((instanceId) => ({ instanceId })) });

  expect("accepts declared membership matching the computed contains-subtree", runCheck("part-container-membership.mjs", root, "--check"), {
    exit: 0,
    contains: ["match", "✓ all 1 Part containers match"],
  });

  // Perturb: drop the grandchild from declared membership — a real edit that predates a new edge
  // deeper in the tree, exactly the drift class this guard exists to catch.
  writeContainer(join(root, "srs"), { containerId, anchorInstanceId: P, memberInstanceIds: [P, C1].map((instanceId) => ({ instanceId })) });
  expect("rejects declared membership that has drifted from the computed subtree", runCheck("part-container-membership.mjs", root, "--check"), {
    exit: 1,
    contains: ["DRIFT", "1 Part container(s) drifted"],
  });

  // Restore — green again.
  writeContainer(join(root, "srs"), { containerId, anchorInstanceId: P, memberInstanceIds: [P, C1, C2].map((instanceId) => ({ instanceId })) });
  expect("accepts membership once restored", runCheck("part-container-membership.mjs", root, "--check"), {
    exit: 0,
    contains: ["✓ all 1 Part containers match"],
  });

  // srs#957 review N2: a manifest that names no root container must fail, never read as an empty
  // root with zero Parts to check (which passed vacuously before readRootContainer threw).
  await writeJson(join(root, "srs/manifest.json"), {});
  expect("rejects a manifest that names no root container", runCheck("part-container-membership.mjs", root, "--check"), {
    exit: 1,
    contains: ["names no root container"],
  });
  // ...and one whose rootContainerId points at no container directory. A flat revision-10 file of
  // that id is not a container at revision 11 (container-migration-needed), so it is not read.
  await writeJson(join(root, "srs/manifest.json"), { rootContainerId: "00000000-0000-4000-8000-0000000000f6" });
  await writeJson(join(root, "srs/containers/00000000-0000-4000-8000-0000000000f6.json"), { containerId: "00000000-0000-4000-8000-0000000000f6", title: "Flat", memberInstanceIds: [{ instanceId: P }] });
  expect("rejects a rootContainerId that names no container directory", runCheck("part-container-membership.mjs", root, "--check"), {
    exit: 1,
    contains: ["names no container at"],
  });
}

// ---- srs#957 review N3 — the envelope check's history exemption is pinned by path AND sha256 ----
async function srsjEnvelopeExemptionCases(root) {
  console.log("srs#957 — check-srsj-envelope-conformance.mjs: history exemption is pinned, not a pattern");
  const gov = join(root, "packages/com.mudemocracy.governance");
  await mkdir(join(gov, "1.2.3"), { recursive: true }); // the CURRENT version, so 1.0.0 is history
  // A pre-revision-10 archive, not envelope-conformant, at the exempt PATH but with different bytes.
  const junk = { srsj: "1", manifest: { dataModelRevision: 8, container: { containerId: "x" } }, data: {} };
  await writeJson(join(gov, "1.0.0/seed/empty-governance-document.srsj"), junk);
  expect("checks a published-history path whose bytes are not the published file", runCheck("check-srsj-envelope-conformance.mjs", root), {
    exit: 1,
    contains: ["1.0.0/seed/empty-governance-document.srsj", "failed srsj-envelope.json conformance"],
  });
  // The pattern loophole the review found: any .srsj under a non-current version's seed/.
  await rm(join(gov, "1.0.0/seed/empty-governance-document.srsj"));
  await writeJson(join(gov, "1.0.0/seed/junk.srsj"), junk);
  expect("checks any other .srsj under a non-current version's seed/", runCheck("check-srsj-envelope-conformance.mjs", root), {
    exit: 1,
    contains: ["1.0.0/seed/junk.srsj", "failed srsj-envelope.json conformance"],
  });
}

// ---- srs#1027 — validate-package.mjs: the frozen-lifecycle exemption is pinned by path AND sha256 --
async function frozenLifecycleExemptionCases(root) {
  console.log("srs#1027 — validate-package.mjs: published-history lifecycle exemption is pinned, not a pattern");
  await cp(join(REPO, "docs/schema/2.0"), join(root, "docs/schema/2.0"), { recursive: true });
  const LIFECYCLE = "lifecycles/governance-lifecycle-3c504040.json";
  const published = join(REPO, "packages/com.mudemocracy.governance/1.2.4/package", LIFECYCLE);
  const manifest = (version) => ({
    $schema: "https://srs.semanticops.com/schema/2.0/package-manifest.json",
    id: "00000000-0000-4000-8000-0000000a1027",
    namespace: "com.example.fixture",
    name: "fixture",
    version,
    title: "Fixture",
    description: "fixture package",
    status: "draft",
    fields: [],
    types: [],
    lifecycles: [LIFECYCLE],
    createdAt: "2026-11-29T00:00:00Z",
  });
  const pkg = (version) => join(root, "packages/com.mudemocracy.governance", version, "package");
  const run = (version) => runScript("validate-package.mjs", `../packages/com.mudemocracy.governance/${version}/package`, root);

  // Baseline: the published bytes at a frozen path are exempt. Without this the cases below could
  // not tell a pinned exemption from a check that rejects every pre-revision-12 lifecycle.
  await writeJson(join(pkg("1.2.4"), "package.json"), manifest("1.2.4"));
  await cp(published, join(pkg("1.2.4"), LIFECYCLE));
  expect("exempts the published lifecycle bytes at a frozen path", run("1.2.4"), {
    exit: 0,
    contains: ["exempt (published history below revision 12", "✓ Package is valid"],
  });

  // The frozen PATH with other bytes: a state without version and namespace is validated and fails.
  const edited = JSON.parse(await readFile(published, "utf8"));
  edited.states[0].label = "Edited after publication";
  await writeJson(join(pkg("1.2.4"), LIFECYCLE), edited);
  expect("checks a frozen path whose bytes are not the published file", run("1.2.4"), {
    exit: 1,
    contains: ["$.states[0] is missing required property version", "✗ Package validation failed"],
  });

  // The published bytes at any other path, here a later version: never exempt.
  await writeJson(join(pkg("1.2.5"), "package.json"), manifest("1.2.5"));
  await cp(published, join(pkg("1.2.5"), LIFECYCLE));
  expect("checks the published bytes under a version that is not frozen history", run("1.2.5"), {
    exit: 1,
    contains: ["$.states[0] is missing required property namespace", "✗ Package validation failed"],
  });
}

// ---- srs#716 — check-pr-classification.mjs: the PR body's Mode/Cell/Door line resolves ----------
// ---- against the closed vocabularies it claims, and against a gate:auto-merge label -------------
async function prClassificationCases(root) {
  console.log("srs#716 — check-pr-classification.mjs: negative test");

  const bodyFile = join(root, "body.txt");

  // The defect this check exists to catch: srs#716 found four artifacts classified with "♓
  // Presentation" — ♓ is a real glyph (Portability's), but "Presentation" is not one of the
  // twelve cells. Naming the twelve, not just rejecting, is the acceptance bar.
  await writeText(bodyFile, "Mode: clear · Cell: ♓ Presentation · Door: non-normative · gate:auto-merge\n");
  expect(
    "rejects an invented cell even when paired with a real glyph",
    runCheck("check-pr-classification.mjs", bodyFile, "gate:auto-merge"),
    {
      exit: 1,
      contains: [
        "does not name one of the twelve Pattern Grid cells",
        "versioning, identity, description, attribution, succession, containment, reference, assertion, governance, repository, conformance, portability",
      ],
    },
  );

  // A mode that cannot carry gate:auto-merge (per the srs#580 autonomy contract) contradicts a PR
  // that carries the label anyway — this must fail naming both the label and the contract.
  await writeText(bodyFile, "Mode: complex · Cell: ♒ Conformance · Door: 2 · gate:auto-merge\n");
  expect(
    "rejects gate:auto-merge on a complex-mode, Door-2 classification",
    runCheck("check-pr-classification.mjs", bodyFile, "gate:auto-merge"),
    {
      exit: 1,
      contains: ["gate:auto-merge", "contradicts", "srs#580"],
    },
  );

  // No classification line at all — every PR states one; a silent PR must fail, not pass by
  // omission.
  await writeText(bodyFile, "Just a summary, no classification line here.\n");
  expect("rejects a PR body with no classification line", runCheck("check-pr-classification.mjs", bodyFile), {
    exit: 1,
    contains: ["No \"Mode: ... Cell: ... Door: ...\" classification line found"],
  });

  // A well-formed line, glyph + name together, consistent with its label — passes.
  await writeText(
    bodyFile,
    "Mode: complicated · Cell: ♍ Containment · Door: 1 (executes an accepted ruling) · gate:auto-merge\n",
  );
  expect(
    "accepts a well-formed classification consistent with its gate:auto-merge label",
    runCheck("check-pr-classification.mjs", bodyFile, "gate:auto-merge"),
    {
      exit: 0,
      contains: ["✓ Classification line is well-formed"],
    },
  );
}

const root = await mkdtemp(join(tmpdir(), "srs-guards-"));
try {
  await fieldNameCases(join(root, "field-name"));
  await schemaKindCases(join(root, "schema-kind"));
  await packageBundleAlignmentCases(join(root, "package-bundle-alignment"));
  await validatePackageCases(join(root, "validate-package"));
  await publicationReachabilityCases(join(root, "publication-reachability"));
  await invariantPlacementCases(join(root, "invariant-placement"));
  await decisionCompassDriftCases(join(root, "decision-compass-drift"));
  await srsUsageInvariantCitationCases(join(root, "srs-usage-invariant-citations"));
  await decisionCellTagsCases(join(root, "decision-cell-tags"));
  await decisionRecordShapeCases(join(root, "decision-record-shape"));
  await relationTypeResolutionCases(join(root, "relation-type-resolution"));
  await charterAlignmentSectionCases(join(root, "charter-alignment"));
  await integrationAllowlistDispositionCases(join(root, "integration-allowlist-disposition"));
  await rfcBannerRuleTokenCases(join(root, "rfc-banner-rule-token"));
  await checksRegistryMembershipCases(join(root, "checks-registry-membership"));
  await specLanguageCases(join(root, "spec-language"));
  await ledgerCompletenessCases(join(root, "ledger-completeness"));
  await packageIdUniquenessCases(join(root, "package-id-uniqueness"));
  await specCoherenceCases(join(root, "spec-coherence"));
  await specReadabilityCases(join(root, "spec-readability"));
  await versioningCellCases(join(root, "versioning-cell"));
  await attributionCellCases(join(root, "attribution-cell"));
  await repositoryCellCases(join(root, "repository-cell"));
  await compositionContainerLiteralCases(join(root, "composition-container-literal"));
  await partContainerMembershipCases(join(root, "part-container-membership"));
  await srsjEnvelopeExemptionCases(join(root, "srsj-envelope-exemption"));
  await frozenLifecycleExemptionCases(join(root, "frozen-lifecycle-exemption"));
  await prClassificationCases(join(root, "pr-classification"));
} finally {
  await rm(root, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`\n✗ ${failures} guard case(s) did not behave as specified.`);
  process.exit(1);
}
console.log("\n✓ Every guard fails on the violation it exists to catch, and passes without it.");
