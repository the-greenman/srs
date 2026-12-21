#!/usr/bin/env node
/**
 * identity-spec.mjs — validate and render the identity layer specification (srs#1108).
 *
 * `identity/` is its own SRS repository (the identity layer, authored with the spec types of
 * `srs/package/spec-authoring-core`). This script does for it what publish-spec does for `srs/`:
 *
 *   node scripts/identity-spec.mjs           validate, then render docs/identity/identity-spec.md
 *   node scripts/identity-spec.mjs --check   validate, then fail if the committed render is stale
 *
 * Needs the pinned CLI (`export $(node scripts/fetch-pinned-srs.mjs)`); wired into
 * release-drift.yml beside the gallery check.
 */
import { execFileSync } from "child_process";
import { mkdtempSync, readFileSync, readdirSync } from "fs";
import { tmpdir } from "os";
import { join, resolve } from "path";
import { logSrsCliProvenance, resolveSrsCli } from "./lib/pinned-srs.mjs";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const REPO = join(ROOT, "identity");
const COMPOSITION = "f6ad19ed-49b2-403e-9c79-3106407e8dc1";
const OUTPUT = join(ROOT, "docs", "identity", "identity-spec.md");

const cli = await resolveSrsCli();
await logSrsCliProvenance(cli);
const srs = (...args) => JSON.parse(execFileSync(cli, ["--repo", REPO, ...args], { encoding: "utf8" }));

const validate = srs("repo", "validate");
const errors = validate.ok ? validate.payload.summary.errors : "?";
if (errors !== 0) {
  console.error(`✗ identity/: repo validate reports ${errors} errors`, validate.diagnostics ?? "");
  process.exit(1);
}

// Rendered for the root container (the composition names none, RFC-043 Change B); the repository's
// identity record (its purpose) opens the repository, not the rendered spec.
const manifest = JSON.parse(readFileSync(join(REPO, "manifest.json"), "utf8"));
const head = JSON.parse(readFileSync(join(REPO, "containers", manifest.rootContainerId, "container.json"), "utf8"));

const check = process.argv.includes("--check");
const out = check ? join(mkdtempSync(join(tmpdir(), "identity-spec-")), "identity-spec.md") : OUTPUT;
execFileSync(cli, ["--repo", REPO, "render", "composition", "--view", COMPOSITION,
  "--container", manifest.rootContainerId, "--exclude", head.identityInstanceId, "--output", out], { stdio: ["ignore", "ignore", "inherit"] });

if (check && readFileSync(out, "utf8") !== readFileSync(OUTPUT, "utf8")) {
  console.error("✗ docs/identity/identity-spec.md is stale: run node scripts/identity-spec.mjs");
  process.exit(1);
}
console.log(`✓ identity/: 0 errors; ${check ? "render is current" : "rendered " + OUTPUT}`);
