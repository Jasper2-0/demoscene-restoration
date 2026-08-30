#!/usr/bin/env node
// Did this edit touch a PROVEN symbol?
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/proven-symbols-diff.mjs [ref]
// MODE        REPORT — prints one line per declared implementation symbol and
//             exits 0 whichever way they came out. Differences are its output:
//             changing proven code is legitimate and routine, it just has to be
//             a decision rather than an accident.
// OBSERVABLE  the SOURCE TEXT of every symbol named by an `implementation`
//             entry in work/evidence/claims/*.json, extracted by brace matching
//             from the working tree and from a git ref (default HEAD).
// UNITS       symbols, not files and not lines.
//
// WHY THIS EXISTS. evidence-check.mjs pins whole FILES by hash, so any edit to
// a file containing proven code turns the registry red — including edits that
// come nowhere near the proven symbols. The correct response is to review and
// restamp, and the review is exactly this question: did the proven symbols
// move? Answering it by eye, three times in one session, is how a restamp
// quietly becomes a rubber stamp.
//
// PAIRING AND COVERAGE  every implementation entry across every claim file is
//             checked, and a symbol that cannot be located in either version is
//             reported MISSING rather than skipped -- a renamed proven symbol
//             is the most interesting case and the easiest to lose.
// LIMITATIONS  brace matching on source text, so it sees a symbol's body and
//             not what it depends on: a proven function can be left byte-
//             identical and still be broken by a change to a helper it calls.
//             This narrows a restamp review; it does not replace one.
// STATUS      active
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const claimsDir = resolve(here, '..', 'evidence', 'claims');
const repo = resolve(here, '..', '..', '..', '..');
const ref = process.argv[2] ?? 'HEAD';

function body(text, name) {
  const m = new RegExp(`(?:export )?function ${name}\\b`).exec(text);
  if (!m) return null;
  let depth = 0, started = false, j = m.index;
  for (; j < text.length; j += 1) {
    if (text[j] === '{') { depth += 1; started = true; }
    else if (text[j] === '}') { depth -= 1; if (started && !depth) break; }
  }
  return text.slice(m.index, j + 1);
}

const wanted = new Map();
for (const f of readdirSync(claimsDir).filter((n) => n.endsWith('.json'))) {
  const claim = JSON.parse(readFileSync(join(claimsDir, f), 'utf8'));
  for (const impl of claim.implementation ?? []) {
    if (!wanted.has(impl.path)) wanted.set(impl.path, new Set());
    wanted.get(impl.path).add(impl.symbol);
  }
}
if (!wanted.size) { console.log('no implementation entries declared'); process.exit(0); }

let changed = 0, missing = 0, total = 0;
for (const [path, names] of [...wanted].sort()) {
  let old;
  try { old = execFileSync('git', ['show', `${ref}:${path}`], { cwd: repo, encoding: 'utf8' }); }
  catch { console.log(`  ${path}\n    (absent in ${ref} — new file)`); continue; }
  const now = readFileSync(join(repo, path), 'utf8');
  console.log(`  ${path}`);
  for (const name of [...names].sort()) {
    total += 1;
    const a = body(old, name), b = body(now, name);
    if (!a || !b) { console.log(`    ${name.padEnd(32)} MISSING`); missing += 1; continue; }
    const same = a === b;
    if (!same) changed += 1;
    console.log(`    ${name.padEnd(32)} ${same ? 'unchanged' : 'CHANGED'}`);
  }
}
console.log(`\n  ${total} proven symbol(s): ${total - changed - missing} unchanged, `
  + `${changed} changed, ${missing} missing (against ${ref})`);
if (changed || missing) {
  console.log('  A restamp here is a REVIEW, not a formality — say in the commit what moved and why.');
} else {
  console.log('  The edit misses every proven symbol; a restamp records that.');
}
