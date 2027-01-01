#!/usr/bin/env node
/**
 * tests/lineage-resolution/run.mjs — runs conformance/lineage-resolution/scenarios.json (RFC-055
 * Change B, I-155, srs#1031) against the pinned srs CLI, once per fixture repository.
 *
 * `fixture-repo/` lists version 1 of every definition before version 2; `fixture-repo-reversed/`
 * lists version 2 first. A LINEAGE reference resolves to the highest installed version, so every
 * case gives the same result in both. An implementation that resolves by load order fails at least
 * one case in one of the two.
 *
 *   render             the Composition renders View version 2 (case 1)
 *   record-validates   a record validates, or fails, as the highest Field, Vocabulary or Lifecycle
 *                      version decides (cases 2 to 4)
 *   package-validates  an unresolved vocabularyRef is an error (case 5)
 *   exactErrors        validation reports those errors and no others
 *
 * Case 6 (identity conflict) is owed: see scenarios.json.
 *
 *   export $(node scripts/fetch-pinned-srs.mjs)
 *   node tests/lineage-resolution/run.mjs
 */
import { spawnSync } from "child_process";
import { readFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { resolveSrsCli } from "../../scripts/lib/pinned-srs.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = join(REPO, "conformance/lineage-resolution");
const SRS = await resolveSrsCli();
const doc = JSON.parse(readFileSync(join(DIR, "scenarios.json"), "utf8"));

function srs(args, fixture) {
  const r = spawnSync(SRS, [...args, "--repo", join(DIR, fixture)], { encoding: "utf8" });
  try {
    return JSON.parse(r.stdout);
  } catch {
    throw new Error(`srs ${args.join(" ")}: no JSON (${r.status}) ${r.stderr}`);
  }
}

let failed = 0;
let total = 0;
function check(id, problems) {
  total++;
  if (problems.length === 0) return console.log(`ok   ${id}`);
  failed++;
  console.log(`FAIL ${id}`);
  for (const p of problems) console.log(`       ${p}`);
}

for (const fixture of doc.repos) {
  const validate = srs(["repo", "validate"], fixture);
  const diagnostics = validate.payload?.diagnostics ?? [];
  const errors = diagnostics.filter((d) => d.severity === "error");
  const errorsAt = (path) => errors.filter((d) => d.path === path);
  const rendered = srs(["render", "composition", "--view", doc.composition, "--view-format", "markdown"], fixture);

  for (const c of doc.cases) {
    const problems = [];
    if (c.kind === "render") {
      const text = rendered.ok ? rendered.payload.rendered : null;
      if (text === null) problems.push(`render failed: ${JSON.stringify(rendered.diagnostics)}`);
      else {
        for (const s of c.expectRenderedContains) if (!text.includes(s)) problems.push(`rendered output lacks ${JSON.stringify(s)}`);
        for (const s of c.expectRenderedNotContains) if (text.includes(s)) problems.push(`rendered output has ${JSON.stringify(s)}`);
      }
    } else if (c.kind === "record-validates") {
      const got = errorsAt(c.recordPath);
      if (c.expectError && got.length === 0) problems.push(`${c.recordPath}: no error, want one`);
      if (!c.expectError && got.length > 0) problems.push(`${c.recordPath}: ${got.map((d) => d.message).join("; ")}`);
    } else if (c.kind === "package-validates") {
      const got = errorsAt(c.diagnosticPath).filter((d) => d.message.includes(c.expectMessageContains));
      if (got.length === 0) problems.push(`${c.diagnosticPath}: no error containing ${JSON.stringify(c.expectMessageContains)}`);
    }
    check(`${fixture} ${c.id}`, problems);
  }

  const want = [...doc.exactErrors.paths].sort();
  const got = [...new Set(errors.map((d) => d.path))].sort();
  check(`${fixture} exactErrors`, JSON.stringify(got) === JSON.stringify(want) ? [] : [`errors at ${got.join(", ")}; want ${want.join(", ")}`]);
}

console.log(`${total - failed}/${total} RFC-055 checks hold (${doc.owed.length} case owed, see scenarios.json)`);
process.exit(failed ? 1 : 0);
