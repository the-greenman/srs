#!/usr/bin/env node
/**
 * tests/relation-conformance/run.mjs — runs conformance/relations/scenarios.json (srs#180, the
 * relation layer's enforcement point, R10 of the relation principles srs#171) against the pinned
 * srs CLI. Each scenario works on a fresh copy of conformance/relations/fixture-repo: `steps` run
 * in order (`cli` arguments without --repo, optional `stdin` JSON, `expect` on the envelope:
 * `ok`, `errorCode`, `diagnosticIncludes`), then `afterValidate` (the `repo validate` error count
 * and each expected warning as a message substring). `$NAME` is substituted from the `ids` table.
 * A scenario with `pending` is not run; it must name its srs-rust issue.
 *
 * It then runs cross-repository-scenarios.json (RFC-062, srs#1112) the same way. An `mcp` step goes
 * to `srs mcp serve` with a registry of two repositories, because only a server has a boundary.
 *
 * Bite pass: the runner then alters expectations of both files in memory and requires the run to fail, so the check cannot pass vacuously (guards-bite discipline).
 *
 *   export $(node scripts/fetch-pinned-srs.mjs)
 *   node tests/relation-conformance/run.mjs
 */
import { spawnSync } from "child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { resolveSrsCli } from "../../scripts/lib/pinned-srs.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = join(REPO, "conformance/relations");
const SRS = await resolveSrsCli();
const loaded = JSON.parse(readFileSync(join(DIR, "scenarios.json"), "utf8"));
const crossing = JSON.parse(readFileSync(join(DIR, "cross-repository-scenarios.json"), "utf8"));

const sub = (doc, v) =>
  typeof v === "string"
    ? v.replace(/\$([A-Z0-9_]+)/g, (m, k) => doc.ids[k] ?? m)
    : Array.isArray(v)
      ? v.map((x) => sub(doc, x))
      : v && typeof v === "object"
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sub(doc, x)]))
        : v;

function srs(repo, args, stdin) {
  const r = spawnSync(SRS, [...args, "--repo", repo], { encoding: "utf8", input: stdin === undefined ? "" : JSON.stringify(stdin) });
  try {
    return JSON.parse(r.stdout);
  } catch {
    return { ok: false, parseFailure: `${r.status} ${r.stderr || r.stdout}` };
  }
}

/** One tool call to a server holding `repo` (the default) and the fixture again as $ELSEWHERE. */
function served(doc, repo, tmp, { tool, arguments: args }) {
  const other = join(tmp, "elsewhere");
  cpSync(join(DIR, "fixture-repo"), other, { recursive: true });
  const manifest = JSON.parse(readFileSync(join(other, "manifest.json"), "utf8"));
  writeFileSync(join(other, "manifest.json"), JSON.stringify({ ...manifest, repositoryId: doc.ids.ELSEWHERE }, null, 2));
  const entry = (id, path) => ({ kind: "repository", id, locator: { mode: "local", path } });
  const registry = join(tmp, "registry.json");
  writeFileSync(registry, JSON.stringify({ registryRevision: 1, entries: [entry(doc.ids.HERE, repo), entry(doc.ids.ELSEWHERE, other)] }));
  const input = [
    { id: 0, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "relation-conformance", version: "1" } } },
    { method: "notifications/initialized" },
    { id: 1, method: "tools/call", params: { name: tool, arguments: args } },
  ].map((m) => JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n").join("");
  const r = spawnSync(SRS, ["mcp", "serve", "--registry", registry, "--default", doc.ids.HERE], { encoding: "utf8", input, timeout: 30000 });
  try {
    const { result } = r.stdout.trim().split("\n").map((l) => JSON.parse(l)).find((m) => m.id === 1);
    const body = result.structuredContent;
    return result.isError ? { ok: false, errors: [body], diagnostics: [body.message] } : { ok: true, payload: body };
  } catch {
    return { ok: false, parseFailure: `${r.status} ${r.stderr || r.stdout}` };
  }
}

/** Partial match: the keys given, null = absent, arrays of the same length. */
const matches = (got, want) =>
  want === null
    ? got === undefined || got === null
    : Array.isArray(want)
      ? Array.isArray(got) && got.length === want.length && want.every((w, i) => matches(got[i], w))
      : typeof want === "object"
        ? Boolean(got) && typeof got === "object" && Object.entries(want).every(([k, w]) => matches(got[k], w))
        : got === want;

function validate(repo) {
  const env = srs(repo, ["repo", "validate"]);
  const d = env.payload?.diagnostics ?? [];
  return { errors: env.payload?.summary?.errors, warnings: d.filter((x) => x.severity === "warning").map((x) => x.message), env };
}

function checkValidate(repo, want, problems, label) {
  const got = validate(repo);
  if (got.errors !== want.errors) problems.push(`${label}: validate reported ${got.errors} errors, expected ${want.errors}`);
  for (const w of want.warnings ?? []) if (!got.warnings.some((m) => m.includes(w))) problems.push(`${label}: validate reported no warning containing ${JSON.stringify(w)}`);
  const known = (want.warnings ?? []).concat("RFC-013 I-82");
  for (const m of got.warnings) if (!known.some((w) => m.includes(w))) problems.push(`${label}: unexpected warning ${JSON.stringify(m.slice(0, 160))}`);
}

function run(doc) {
  let failures = 0;
  const tmp = mkdtempSync(join(tmpdir(), "relconf-"));
  try {
    const base = join(tmp, "base");
    cpSync(join(DIR, "fixture-repo"), base, { recursive: true });
    const problems = [];
    checkValidate(base, sub(doc, doc.baseline), problems, "fixture baseline");
    if (problems.length) {
      failures++;
      console.error(`  ✗ fixture baseline: ${problems.join("; ")}`);
    } else console.log("  ✓ fixture baseline");
    for (const sc of doc.scenarios) {
      if (sc.pending) {
        if (!/^the-greenman\/srs-rust#\d+$/.test(sc.pending.issue)) {
          failures++;
          console.error(`  ✗ ${sc.id}: pending names no srs-rust issue (${sc.pending.issue})`);
        } else console.log(`  - ${sc.id}: pending ${sc.pending.issue}`);
        continue;
      }
      const own = join(tmp, sc.id);
      const repo = join(own, "repo");
      mkdirSync(own);
      cpSync(join(DIR, "fixture-repo"), repo, { recursive: true });
      const bad = [];
      sc.steps.forEach((step, i) => {
        const s = sub({ ids: { ...doc.ids, TMP: own } }, step);
        const env = s.mcp ? served(doc, repo, own, s.mcp) : srs(s.repo ?? repo, s.cli, s.stdin);
        const want = s.expect ?? {};
        if (env.parseFailure) return bad.push(`step ${i + 1}: no JSON (${env.parseFailure.slice(0, 120)})`);
        if (want.ok !== undefined && env.ok !== want.ok) bad.push(`step ${i + 1}: ok=${env.ok}, expected ${want.ok}`);
        if (want.errorCode !== undefined && env.errors?.[0]?.code !== want.errorCode) bad.push(`step ${i + 1}: error code ${env.errors?.[0]?.code}, expected ${want.errorCode}`);
        if (want.diagnosticIncludes !== undefined && !(env.diagnostics ?? []).some((m) => String(m).includes(want.diagnosticIncludes))) bad.push(`step ${i + 1}: no diagnostic contains ${JSON.stringify(want.diagnosticIncludes)}`);
        if (want.payload !== undefined && !matches(env.payload, want.payload)) bad.push(`step ${i + 1}: payload ${JSON.stringify(env.payload)?.slice(0, 400)}, expected ${JSON.stringify(want.payload)}`);
      });
      if (sc.afterValidate) checkValidate(repo, sub(doc, sc.afterValidate), bad, "after");
      if (bad.length) {
        failures++;
        console.error(`  ✗ ${sc.id} [${sc.rule}]: ${bad.join("; ")}`);
      } else console.log(`  ✓ ${sc.id} [${sc.rule}]`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  return failures;
}

console.log("srs#180 — relation-layer conformance");
let failures = run(loaded);
console.log("srs#1112 — cross-repository relations (RFC-062)");
failures += run(crossing);

console.log("bite: altered expectations must fail");
const altered = structuredClone(loaded);
altered.scenarios.find((s) => s.id === "dangling-target-refused").steps[0].expect.errorCode = "altered-code";
altered.baseline.warnings = ["lifecycle-advisory-relation-unsatisfied: altered"];
const alteredCrossing = structuredClone(crossing);
const stepsOf = (id) => alteredCrossing.scenarios.find((s) => s.id === id).steps;
stepsOf("inside-the-boundary-missing-target-refused")[1].expect.errorCode = "altered-code";
stepsOf("deleting-a-local-record-keeps-the-link-to-its-namesake")[3].expect.payload.relations = [];
const origErr = console.error;
const origLog = console.log;
console.error = () => {};
console.log = () => {};
const biteFailures = [run(altered), run(alteredCrossing)];
console.error = origErr;
console.log = origLog;
let exit = failures ? 1 : 0;
if (biteFailures.some((n) => n < 2)) {
  console.error(`  ✗ bite: only ${biteFailures.join(" and ")} of 2 altered expectations in each file failed the run`);
  exit = 1;
} else console.log("  ✓ bite: the altered expectations of both files failed the run");
process.exit(exit);
