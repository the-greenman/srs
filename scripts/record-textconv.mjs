#!/usr/bin/env node
// git textconv driver for SRS JSON records (srs#243). Display only: `git diff`,
// `git show` and `git log -p` run it on both sides of a change; bytes on disk,
// schemas and the spec are untouched. Usage: record-textconv.mjs <file>
//
// Prose in a field value is stored as one escaped string, so a one-word edit
// replaces one very long line. This prints the record with each such string
// expanded: one line per newline, and long lines broken after a sentence end.
// A file that is not JSON (or cannot be read) is printed unchanged, so a
// failure here can never break `git diff`.
import { readFileSync } from 'node:fs';

const WRAP = 100;

export function sentences(line) {
  if (line.length <= WRAP) return [line];
  return line.split(/(?<=[.!?;:])\s+(?=\S)/);
}

export function render(value, indent = '') {
  const pad = indent + '  ';
  if (typeof value === 'string') {
    if (!value.includes('\n') && value.length <= WRAP) return JSON.stringify(value);
    const lines = value.split('\n').flatMap(sentences);
    return `"""\n${lines.map((l) => pad + l).join('\n')}\n${indent}"""`;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return `[\n${value.map((v) => pad + render(v, pad)).join(',\n')}\n${indent}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) return '{}';
    return `{\n${keys.map((k) => `${pad}${JSON.stringify(k)}: ${render(value[k], pad)}`).join(',\n')}\n${indent}}`;
  }
  return JSON.stringify(value);
}

export function textconv(raw) {
  try {
    return render(JSON.parse(raw)) + '\n';
  } catch {
    return raw;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let raw = '';
  try {
    raw = readFileSync(process.argv[2], 'utf8');
  } catch {
    process.exit(0);
  }
  process.stdout.write(textconv(raw));
}
