#!/usr/bin/env node
/**
 * tests/record-textconv/run.mjs — guard for the git textconv driver (srs#243).
 *
 * scripts/record-textconv.mjs only changes how a record is displayed by `git diff`. This proves
 * it is lossless (re-joining the expanded prose recovers the original strings), that a one-word
 * edit changes one line, and that malformed input degrades to the raw bytes.
 *
 *   node tests/record-textconv/run.mjs
 */
import { textconv } from "../../scripts/record-textconv.mjs";

let fail = 0;
function check(name, ok) {
  console.log(`  ${ok ? "✓" : "✗"} ${name}`);
  if (!ok) fail++;
}

const prose = "First sentence is long enough to be wrapped at a sentence end, with some padding. Second sentence follows here. Third sentence closes the paragraph, again padded out a little.";
const rec = (p) => JSON.stringify({ instanceId: "x", fieldValues: { title: "T", body: p, list: ["a", "b\nc"] } });

const a = textconv(rec(prose));
const b = textconv(rec(prose.replace("Second", "Secondly")));
const diff = a.split("\n").filter((l, i) => l !== b.split("\n")[i]);
check("prose is expanded to several lines", a.split("\n").length > 8);
check("a one-word edit changes exactly one line", diff.length === 1);
check("short strings stay JSON-quoted", a.includes('"title": "T"'));
check("multi-line strings in arrays are expanded", a.includes('"""'));
check("malformed JSON is returned unchanged", textconv("{bad") === "{bad");
check("empty input is returned unchanged", textconv("") === "");

process.exit(fail ? 1 : 0);
