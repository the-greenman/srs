#!/usr/bin/env node
/**
 * scripts/compare-renders.mjs — the render comparison (rollout unit 1, srs#1093; srs-programme
 * decision 97d244a4; design v7 J3). For each corpus in tests/render-comparison/corpora.json, at its
 * fixed commit, it renders every Composition (JSON and text) and the navigation with a baseline CLI
 * (SRS_CLI_PATH, the pin) and a candidate CLI (SRS_CANDIDATE_CLI_PATH, defaulting to the baseline),
 * and writes one difference report per corpus. Four numbers per corpus: unexplained differences,
 * unsigned differences, reach (must hold) and the size of `unfiled` (information only).
 *
 *   export $(node scripts/fetch-pinned-srs.mjs)
 *   node scripts/compare-renders.mjs [--only <id>] [--no-external] [--report-dir <dir>] [--update-reach]
 *
 * Exit 0 only when every corpus read has: no failed render, list or navigation command, a deterministic baseline (two runs agree), 0 unexplained,
 * 0 unsigned, and reach that holds. A corpus marked `reach: "not read"` is listed, never failed.
 * Output is never filtered: a field that varies between runs fails the determinism check.
 */
import { spawnSync } from "child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(REPO, "tests/render-comparison");

/** J3 "after mapping the old shape onto the tree": the identity in unit 1; unit 4 replaces it (design part F). */
export const mapOldToTree = (json) => json;

/** Every record and container id a reader reaches from the navigation (design G, "reach"). */
export function reachOf(navigation) {
  const ids = new Set();
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) {
        if ((k === "instanceId" || k === "containerId" || k === "rootContainerId") && typeof x === "string") ids.add(x);
        else walk(x);
      }
    }
  };
  walk(navigation);
  return [...ids].sort();
}

/** Differences between two JSON values, each with its JSON pointer. */
export function diffJson(a, b, path = "") {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  const isObj = (v) => v && typeof v === "object";
  if (!isObj(a) || !isObj(b) || Array.isArray(a) !== Array.isArray(b)) return [{ place: path || "/", baseline: a, candidate: b }];
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const out = [];
  for (const k of keys) out.push(...diffJson(a[k], b[k], `${path}/${String(k).replace(/~/g, "~0").replace(/\//g, "~1")}`));
  return out;
}

/** Differences between two texts, line by line. */
export function diffText(a, b) {
  const x = a.split("\n"), y = b.split("\n");
  const out = [];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) out.push({ place: `text:${i + 1}`, baseline: x[i] ?? null, candidate: y[i] ?? null });
  return out;
}

/**
 * Puts each difference under a G4 line from the signed report, or null (unexplained). Returns the
 * four J3 numbers. `signed` is `{signer, date, differences:[{document, place, line}]}` or null.
 */
export function classify(differences, signed, g4Lines) {
  const known = new Set(g4Lines.map((l) => l.n));
  const entries = signed?.differences ?? [];
  const signedOk = Boolean(signed?.signer && signed?.date);
  let unexplained = 0, unsigned = 0;
  const report = differences.map((d) => {
    const e = entries.find((s) => s.document === d.document && s.place === d.place);
    const line = e && known.has(e.line) ? e.line : null;
    if (line === null) unexplained++;
    else if (!signedOk) unsigned++;
    return { document: d.document, place: d.place, line, baseline: d.baseline, candidate: d.candidate };
  });
  return { report, unexplained, unsigned };
}

function run(cli, repo, args) {
  const r = spawnSync(cli, [...args, "--repo", repo], { encoding: "utf8", maxBuffer: 1 << 28 });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

/** True when a command answered with a failure: a non-zero exit, or a JSON envelope with `ok: false`. */
export function failedRun(r, json) {
  if (r.status !== 0) return `exit ${r.status}`;
  if (!json) return null;
  try { return JSON.parse(r.stdout).ok === false ? "ok: false" : null; } catch { return "output is not JSON"; }
}

/**
 * Every document and the navigation, as raw strings keyed by `<document>:<form>`, plus `failures`:
 * each command that failed (a failed render is not a document, so equal failures are not equal documents).
 */
function renderAll(cli, repo) {
  const out = {}, failures = [];
  const take = (key, r, json) => { out[key] = r.stdout; const f = failedRun(r, json); if (f) failures.push(`${key} (${f})`); };
  const list = run(cli, repo, ["composition", "list"]);
  let comps = [];
  try { comps = JSON.parse(list.stdout).payload?.compositions ?? []; } catch { throw new Error(`composition list failed: ${list.stderr || list.stdout.slice(0, 200)}`); }
  const listFailed = failedRun(list, true);
  if (listFailed) failures.push(`composition list (${listFailed})`);
  for (const c of comps) {
    take(`${c.id}:json`, run(cli, repo, ["render", "composition", "--view", c.id]), true);
    take(`${c.id}:text`, run(cli, repo, ["render", "composition", "--view", c.id, "--view-format", "text"]), false);
  }
  take("navigation:json", run(cli, repo, ["repo", "navigation"]), true);
  return { out, failures };
}

/** Compares two render sets (document -> raw output) and returns the differences. */
export function compareRenders(base, cand) {
  const out = [];
  for (const key of new Set([...Object.keys(base), ...Object.keys(cand)])) {
    const [document, form] = [key.slice(0, key.lastIndexOf(":")), key.slice(key.lastIndexOf(":") + 1)];
    const a = base[key], b = cand[key];
    if (a === undefined || b === undefined) { out.push({ document, place: `${form}:missing`, baseline: a ?? null, candidate: b ?? null }); continue; }
    if (form === "text") { out.push(...diffText(a, b).map((d) => ({ document, ...d }))); continue; }
    let ja, jb;
    try { ja = mapOldToTree(JSON.parse(a)); jb = mapOldToTree(JSON.parse(b)); } catch { out.push(...diffText(a, b).map((d) => ({ document, ...d }))); continue; }
    out.push(...diffJson(ja, jb).map((d) => ({ document, ...d })));
  }
  return out;
}

function checkout(c, work, cli) {
  if (!c.repository) return resolve(REPO, c.path);
  const dir = join(work, c.id.replace(/[^a-z0-9-]/gi, "_"));
  mkdirSync(dir, { recursive: true });
  const git = (...a) => spawnSync("git", a, { cwd: dir, encoding: "utf8" });
  git("init", "-q");
  git("remote", "add", "origin", `https://github.com/${c.repository}.git`);
  const f = git("fetch", "--depth", "1", "origin", c.commit);
  if (f.status !== 0) throw new Error(`cannot fetch ${c.repository}@${c.commit}: ${f.stderr.trim()}`);
  git("checkout", "-q", "FETCH_HEAD");
  // A fixed commit keeps the dataModelRevision it was made at, and the pin refuses an older one, so
  // the throwaway clone is moved with the pin's own migrations before anything is rendered.
  const repo = resolve(dir, c.path);
  let pending = [];
  try { pending = JSON.parse(run(cli, repo, ["composition", "list"]).stdout).errors?.[0]?.details?.pending ?? []; } catch { /* renderAll reports it */ }
  for (const id of pending) {
    const r = run(cli, repo, ["repo", "apply-migration", "--id", id]);
    if (!/^\{"ok":true/.test(r.stdout)) throw new Error(`cannot migrate ${c.id} (${id}): ${r.stdout.slice(0, 300) || r.stderr}`);
  }
  return repo;
}

function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const baseCli = process.env.SRS_CLI_PATH;
  if (!baseCli) { console.error("SRS_CLI_PATH is unset: export $(node scripts/fetch-pinned-srs.mjs)"); process.exit(2); }
  const candCli = process.env.SRS_CANDIDATE_CLI_PATH || baseCli;
  const reportDir = resolve(opt("--report-dir") ?? mkdtempSync(join(tmpdir(), "render-comparison-")));
  mkdirSync(reportDir, { recursive: true });
  const { corpora } = JSON.parse(readFileSync(join(DIR, "corpora.json"), "utf8"));
  const g4 = JSON.parse(readFileSync(join(DIR, "differences.json"), "utf8")).lines;
  const work = mkdtempSync(join(tmpdir(), "render-corpora-"));
  console.log(`baseline: ${baseCli}\ncandidate: ${candCli}\nreports: ${reportDir}`);
  let failed = false;
  const rows = [];
  for (const c of corpora) {
    if (opt("--only") && opt("--only") !== c.id) continue;
    if (c.reach === "not read") { rows.push(`${c.id}: not read (needs: ${c.needs})`); continue; }
    if (c.repository && argv.includes("--no-external")) { rows.push(`${c.id}: skipped (--no-external)`); continue; }
    const problems = [];
    let repo;
    try { repo = checkout(c, work, baseCli); } catch (e) { rows.push(`${c.id}: FAIL ${e.message}`); failed = true; continue; }
    if (!existsSync(join(repo, "manifest.json"))) { rows.push(`${c.id}: FAIL no manifest.json at ${c.path}`); failed = true; continue; }
    const { out: first, failures: baseFailures } = renderAll(baseCli, repo), { out: second } = renderAll(baseCli, repo);
    if (baseFailures.length) problems.push(`${baseFailures.length} baseline command(s) failed: ${baseFailures.slice(0, 3).join(", ")}`);
    const unstable = Object.keys(first).filter((k) => first[k] !== second[k]);
    if (unstable.length) problems.push(`baseline is not deterministic: ${unstable.join(", ")}`);
    const { out: cand, failures: candFailures } = candCli === baseCli ? { out: second, failures: [] } : renderAll(candCli, repo);
    if (candFailures.length) problems.push(`${candFailures.length} candidate command(s) failed: ${candFailures.slice(0, 3).join(", ")}`);
    const { report, unexplained, unsigned } = classify(compareRenders(first, cand), existsSync(join(DIR, "signed", `${c.id}.json`)) ? JSON.parse(readFileSync(join(DIR, "signed", `${c.id}.json`), "utf8")) : null, g4);
    const nav = (s) => { try { return JSON.parse(s).payload?.navigation ?? null; } catch { return null; } };
    const baseNav = nav(first["navigation:json"]), candNav = nav(cand["navigation:json"]);
    const reach = reachOf(baseNav), candReach = new Set(reachOf(candNav));
    const reachFile = join(DIR, "reach", `${c.id}.json`);
    if (argv.includes("--update-reach")) writeFileSync(reachFile, JSON.stringify({ corpus: c.id, ...(c.commit ? { commit: c.commit } : {}), ids: reach }, null, 2) + "\n");
    let committed = null;
    if (existsSync(reachFile)) committed = JSON.parse(readFileSync(reachFile, "utf8")).ids;
    else if (!argv.includes("--update-reach")) problems.push(`no committed reach for ${c.id} (run with --update-reach)`);
    const lost = reach.filter((id) => !candReach.has(id));
    if (lost.length) problems.push(`reach lost ${lost.length} id(s): ${lost.slice(0, 3).join(", ")}`);
    if (committed && committed.join() !== reach.join() && c.commit) problems.push(`the baseline reach differs from the reach committed for this fixed commit (${reach.length} now, ${committed.length} committed)`);
    if (unexplained) problems.push(`${unexplained} unexplained difference(s)`);
    if (unsigned) problems.push(`${unsigned} unsigned difference(s)`);
    const unfiled = (baseNav?.unfiled ?? []).length;
    writeFileSync(join(reportDir, `${c.id}.json`), JSON.stringify({ corpus: c.id, commit: c.commit ?? null, documents: Object.keys(first).length, unexplained, unsigned, reach: reach.length, unfiled, differences: report }, null, 2) + "\n");
    rows.push(`${c.id}: ${problems.length ? "FAIL " + problems.join("; ") : "ok"} (documents ${Object.keys(first).length}, unexplained ${unexplained}, unsigned ${unsigned}, reach ${reach.length}, unfiled ${unfiled})`);
    if (problems.length) failed = true;
  }
  console.log(rows.join("\n"));
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
