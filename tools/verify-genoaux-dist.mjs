#!/usr/bin/env node
// Verify an assembled Genoaux dist tree independently of the build that made it.
//
//   node tools/verify-genoaux-dist.mjs dist/genoaux-webgl
//
// MODE:       CHECK — exits 1 when the tree that would be uploaded is not sound.
// OBSERVABLE: what is ACTUALLY on disk — presence, size, filename case, symlink
//             status, and whether every ES module the pages import resolves.
// UNITS:      bytes and exact paths.
//
// WHY SEPARATELY FROM THE BUILD. The build knows what it MEANT to write; a copy
// step can drop a file, mangle filename case on a case-insensitive volume, leave a
// symlink behind, or truncate a binary, and none of that is visible in the source
// repo afterwards. The dist is the artifact the claim is made about, so the dist is
// what gets re-checked.
//
// THREE THINGS THIS PRODUCTION SPECIFICALLY GETS WRONG IF NOBODY LOOKS:
//
//  1. SURVIVING SYMLINKS. `web/assets/data`, `assets/Script.txt` and
//     `assets/index.json` are symlinks into work/unpacked/ so the site reads the
//     preserved extraction without a second copy. `rsync -a` would copy the LINKS,
//     and every asset would 404 for every viewer while the build reported success.
//     The build uses `-aL`; this checks the result.
//  2. FILENAME CASE. The engine ran on a case-insensitive filesystem and the script
//     asks for `Black.hjb` where the archive holds `Black.HJB` — 27 of 71 names
//     across the two ported productions do not match. The page resolves through
//     `assets/index.json`, so that file must be present AND must describe the
//     directory that actually shipped.
//  3. THE SOUNDTRACK. It is gitignored, so a clone that never ran `work/unpack.mjs`
//     assembles a silent site and nothing else notices.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const target = process.argv[2];
if (!target || process.argv.length > 3) {
  console.error('usage: node tools/verify-genoaux-dist.mjs <dist-directory>');
  process.exit(2);
}
const root = path.resolve(target);
let failures = 0;
const fail = (m) => { console.error(`fail: ${m}`); failures++; };

async function walk(dir, prefix = '') {
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return null; }
  const out = [];
  for (const e of entries) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isSymbolicLink()) { fail(`${rel} is a SYMLINK in the dist — the build must dereference (rsync -aL)`); continue; }
    if (e.isDirectory()) out.push(...(await walk(path.join(dir, e.name), rel) ?? []));
    else out.push(rel);
  }
  return out;
}

const all = await walk(root);
if (all === null) { console.error(`fail: no dist tree at ${target}`); process.exit(1); }
const present = new Set(all);

// --- 1. the entry point and its runtime
for (const rel of ['index.html', 'js/main.js', 'assets/index.json', 'assets/Script.txt']) {
  if (!present.has(rel)) fail(`missing ${rel}`);
}

// --- 2. the asset index must describe the directory that shipped
let index = null;
try { index = JSON.parse(await fs.readFile(path.join(root, 'assets/index.json'), 'utf8')); }
catch (e) { fail(`assets/index.json unreadable: ${e.message}`); }
if (index?.data) {
  const shipped = new Set(all.filter((r) => r.startsWith('assets/data/')).map((r) => r.slice('assets/data/'.length)));
  for (const name of index.data) {
    // The soundtrack is gitignored; a tree without it is a silent site, which is a
    // real defect but a different one from a miscased or missing texture.
    if (/\.(mp3|wav|xm|mod)$/i.test(name)) {
      if (!shipped.has(name)) fail(`the soundtrack ${name} is in the index and NOT in the dist — the site will be silent (run work/unpack.mjs)`);
      continue;
    }
    if (!shipped.has(name)) fail(`assets/index.json lists ${name}, which is not in assets/data/`);
  }
  for (const name of shipped) {
    if (!index.data.includes(name)) fail(`assets/data/${name} shipped but is not in assets/index.json — the page cannot resolve it`);
  }
}

// --- 3. every module the pages import must resolve, case-exactly
const SPECIFIER = /(?:^|[\s;}])(?:import|export)\b[^'"]*?from\s*['"]([^'"]+)['"]|(?:^|[\s;}])import\s*['"]([^'"]+)['"]/g;
const reached = new Set();
const queue = [];
for (const page of ['index.html']) {
  let html = '';
  try { html = await fs.readFile(path.join(root, page), 'utf8'); } catch { continue; }
  for (const m of html.matchAll(/<script[^>]+src=["']\.?\/?([^"']+)["']/g)) queue.push(m[1]);
}
while (queue.length) {
  const rel = queue.shift();
  if (reached.has(rel)) continue;
  reached.add(rel);
  if (!present.has(rel)) { fail(`module ${rel} is imported but not in the dist`); continue; }
  const src = await fs.readFile(path.join(root, rel), 'utf8');
  for (const m of src.matchAll(SPECIFIER)) {
    const spec = m[1] ?? m[2];
    if (!spec || !spec.startsWith('.')) continue;
    queue.push(path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec)));
  }
}

// --- 4. nothing empty; a truncated binary reads as present
for (const rel of all) {
  const { size } = await fs.stat(path.join(root, rel));
  if (size === 0 && !rel.endsWith('.nojekyll') && !rel.endsWith('.gitignore')) fail(`${rel} is empty`);
}

console.log(`verify-genoaux-dist: ${all.length} file(s), ${reached.size} module(s) reachable from index.html`);
console.log(`  assets/data: ${all.filter((r) => r.startsWith('assets/data/')).length} file(s)`);
if (failures) { console.error(`\n${failures} failure(s)`); process.exit(1); }
console.log('  the dist resolves, carries no symlinks, and its index matches what shipped');
process.exit(0);
