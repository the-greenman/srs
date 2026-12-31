#!/usr/bin/env node
/**
 * tests/render-comparison/run.mjs — bite test for scripts/compare-renders.mjs (srs#1093). The
 * comparison must fail when it should: an altered rendering is an unexplained difference, a
 * difference under a G4 line is explained only by a signed report, and a dropped navigation entry
 * loses reach. It also runs the comparison end to end on one small corpus, which must report zero.
 *
 *   export $(node scripts/fetch-pinned-srs.mjs)
 *   node tests/render-comparison/run.mjs
 */
import { spawnSync } from "child_process";
import { readFileSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { classify, compareRenders, diffJson, failedRun, reachOf } from "../../scripts/compare-renders.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const g4 = JSON.parse(readFileSync(join(REPO, "tests/render-comparison/differences.json"), "utf8")).lines;
const problems = [];
const expect = (ok, msg) => { if (!ok) problems.push(msg); };

const base = { "c1:json": JSON.stringify({ payload: { title: "A", items: [1, 2] } }), "c1:text": "one\ntwo", "navigation:json": "{}" };
expect(compareRenders(base, { ...base }).length === 0, "identical renders must have no differences");

const changedJson = compareRenders(base, { ...base, "c1:json": JSON.stringify({ payload: { title: "B", items: [1, 2] } }) });
expect(changedJson.length === 1 && changedJson[0].place === "/payload/title", "an altered JSON value must be one difference at its pointer");
const changedText = compareRenders(base, { ...base, "c1:text": "one\nTWO" });
expect(changedText.length === 1 && changedText[0].place === "text:2", "an altered text line must be one difference at its line");
expect(compareRenders(base, { ...base, "c1:text": undefined }).length === 1, "a missing document must be a difference");

const unexplained = classify(changedJson, null, g4);
expect(unexplained.unexplained === 1 && unexplained.unsigned === 0, "a difference with no signed entry must be unexplained");
const entry = { document: "c1", place: "/payload/title", line: 13 };
const unsigned = classify(changedJson, { differences: [entry] }, g4);
expect(unsigned.unexplained === 0 && unsigned.unsigned === 1, "an entry with no signer and date must leave the difference unsigned");
const signed = classify(changedJson, { signer: "owner", date: "2026-12-04", differences: [entry] }, g4);
expect(signed.unexplained === 0 && signed.unsigned === 0 && signed.report[0].line === 13, "a signed entry under a G4 line must explain the difference");
const offList = classify(changedJson, { signer: "owner", date: "2026-12-04", differences: [{ ...entry, line: 99 }] }, g4);
expect(offList.unexplained === 1, "a line not in G4 must not explain a difference");

const nav = { sections: [{ instanceId: "a", children: [{ instanceId: "b" }] }, { containerId: "c" }] };
const dropped = { sections: [{ instanceId: "a", children: [] }, { containerId: "c" }] };
expect(reachOf(nav).join() === "a,b,c", "reach must collect every instance and container id");
expect(reachOf(nav).filter((id) => !new Set(reachOf(dropped)).has(id)).join() === "b", "a dropped navigation entry must lose reach");
expect(diffJson({ a: 1 }, { a: 1 }).length === 0, "equal JSON has no differences");

expect(failedRun({ status: 1, stdout: "{}" }, true) !== null, "a non-zero exit must be a failed command");
expect(failedRun({ status: 0, stdout: '{"ok":false}' }, true) !== null, "an ok:false envelope must be a failed command");
expect(failedRun({ status: 0, stdout: '{"ok":true}' }, true) === null, "an ok:true envelope must not be a failed command");
expect(failedRun({ status: 0, stdout: "text" }, false) === null, "a text render that exits 0 must not be a failed command");

if (process.env.SRS_CLI_PATH) {
  const r = spawnSync("node", [join(REPO, "scripts/compare-renders.mjs"), "--only", "conformance-arrangement", "--report-dir", join(process.env.TMPDIR ?? "/tmp", "render-comparison-test")], { encoding: "utf8" });
  expect(r.status === 0 && /conformance-arrangement: ok .*unexplained 0, unsigned 0/.test(r.stdout), `the pinned build compared with itself must report zero:\n${r.stdout}${r.stderr}`);
  // An engine whose renders all fail the same way must not pass: the baseline is compared with itself.
  const stub = join(process.env.TMPDIR ?? "/tmp", "render-comparison-broken-engine.sh");
  writeFileSync(stub, `#!/bin/sh\nif [ "$1" = render ]; then\n  echo '{"ok":false,"command":"render composition","diagnostics":["render broken"],"errors":[{"code":"render-failed","message":"render broken"}]}'\n  exit 1\nfi\nexec "${process.env.SRS_CLI_PATH}" "$@"\n`, { mode: 0o755 });
  const b = spawnSync("node", [join(REPO, "scripts/compare-renders.mjs"), "--only", "conformance-arrangement", "--report-dir", join(process.env.TMPDIR ?? "/tmp", "render-comparison-test-broken")], { encoding: "utf8", env: { ...process.env, SRS_CLI_PATH: stub } });
  expect(b.status === 1 && /conformance-arrangement: FAIL .*baseline command\(s\) failed/.test(b.stdout), `an engine whose renders all fail must fail the comparison:\n${b.stdout}${b.stderr}`);
} else problems.push("SRS_CLI_PATH is unset: export $(node scripts/fetch-pinned-srs.mjs)");

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join("\n")); process.exit(1); }
console.log("render-comparison: ok");
