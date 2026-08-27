#!/usr/bin/env node
// PURPOSE: verify an ASSEMBLED nowhere dist. The build's own guards check the
//   SOURCE tree; this checks what came out, which is a different fact. The
//   load-bearing assertion is that NO SYMLINK SURVIVED. nowhere's web/assets/
//   is two links reaching outside web/ (the extracted pack and the mp3), and
//   they are the only reason this production cannot publish from source. A
//   link that survives the build lists correctly in every directory listing
//   and 404s for every viewer.
// INVOCATION: node tools/verify-nowhere-dist.mjs dist/nowhere-webgl
// MODE: CHECK (exit 0 pass / 1 fail)
// OBSERVABLE: presence and absence of named paths, lstat file types, the
//   module graph walked from index.html, sha256 of every shipped .js against
//   the working tree, and the byte length of the two asset trees.
// UNITS: exact counts and exact digests; only the size sanity is a range.
// PAIRING AND COVERAGE: the graph walk starts at index.html and follows every
//   static and dynamic specifier, so an unreachable module and a module that
//   escapes the root are both errors. The hash check pairs every shipped .js
//   with productions/nowhere/web/js/ in BOTH directions, so an extra file and
//   a missing one are both errors.
// VALIDATION: NOWHERE_DIST_SABOTAGE=symlink injects a link into the type scan;
//   =escape injects a specifier pointing outside the root; =unreachable drops
//   a file from the reachable set; =drift perturbs a shipped digest.
// FALSE FINDING PREVENTED: "the dist is self-contained" from a directory
//   listing or a du(1) total. Both are satisfied by a dangling symlink -- and
//   the resulting site is the exact black page tools/smoke-prod.mjs exists to
//   catch (d468e2d: sound.vic 404'd and the show clock never left zero).
// LIMITATIONS: does not execute the page. tools/smoke-prod.mjs is the check
//   that opens the URL a viewer opens; this one proves the tree is coherent.
// STATUS: active since 2026-08-27.

import { readFileSync, existsSync, readdirSync, statSync, lstatSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const OUT = process.argv[2];
const sabotage = process.env.NOWHERE_DIST_SABOTAGE || '';
if (!OUT || !existsSync(OUT)) {
  console.error('usage: node tools/verify-nowhere-dist.mjs <dist dir>');
  process.exit(1);
}
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(repoRoot, 'productions/nowhere/web');

const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

// walk WITHOUT following links: lstat, so a link is reported as itself rather
// than as the directory it points at. statSync here would hide the one thing
// this tool exists to find.
function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (lstatSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const all = walk(OUT).map((p) => relative(OUT, p));

// ---- 1. required present -------------------------------------------------
for (const f of ['index.html', 'js/main.js', 'js/kernel.js', 'js/present.js',
  'js/shared/backbuffer.js', 'js/shared/minid3d7.js',
  'assets/stv/script.txt', 'assets/sound.vic',
  'LICENSE', 'README.md', '.nojekyll']) {
  check(all.includes(f), `missing from the dist: ${f}`);
}

// ---- 2. NO SYMLINKS ------------------------------------------------------
// The assertion this whole file is for.
const links = all.filter((p) => lstatSync(join(OUT, p)).isSymbolicLink())
  .concat(sabotage === 'symlink' ? ['assets/stv'] : []);
check(links.length === 0,
  `the dist contains ${links.length} symlink(s): ${links.join(', ')} — `
  + 'rsync ran without -L, so the published site would 404 on every asset');

// ---- 3. forbidden present ------------------------------------------------
for (const d of ['test', 'tools', 'work']) {
  const hit = all.filter((p) => p.split('/')[0] === d);
  check(hit.length === 0, `authoring directory shipped: ${d}/ (${hit.length} files)`);
}
const ds = all.filter((p) => p.endsWith('.DS_Store'));
check(ds.length === 0, `.DS_Store shipped (${ds.length}): ${ds.slice(0, 3).join(', ')}`);

// ---- 4. the module graph resolves, and stays inside the root -------------
// Only real module specifiers: an `import(...)`, an `import/export ... from
// '...'`, or a bare `import '...'`. Matching any quoted string after the word
// `export` also matches `export const DATA_BASE = './data/'`, which
// state-of-mind's verifier duly reported as a missing module — the scar is
// kept here because the regex is.
const specRe = /(?:^|[;\s])import\s*\(\s*['"]([^'"]+)['"]|(?:^|[;\s])(?:import|export)\b[^;\n]*?\bfrom\s*['"]([^'"]+)['"]|(?:^|[;\s])import\s*['"]([^'"]+)['"]/g;
const scriptRe = /<script[^>]+src=["']([^"']+)["']/g;
const seen = new Set();
const queue = [];
{
  const html = readFileSync(join(OUT, 'index.html'), 'utf8');
  let m;
  while ((m = scriptRe.exec(html)) !== null) queue.push(m[1].replace(/^\.\//, ''));
}
check(queue.length > 0, 'index.html loads no script at all');
while (queue.length) {
  const rel = queue.shift();
  if (seen.has(rel)) continue;
  seen.add(rel);
  const abs = join(OUT, rel);
  if (!existsSync(abs)) { fails.push(`${rel} is imported but not in the dist`); continue; }
  const src = readFileSync(abs, 'utf8');
  let m;
  while ((m = specRe.exec(src)) !== null) {
    let spec = m[1] ?? m[2] ?? m[3];
    if (!spec) continue;
    if (sabotage === 'escape' && rel.endsWith('main.js')) spec = '../../web/js/kernel.js';
    if (!spec.startsWith('.')) { fails.push(`${rel} imports a bare specifier ${spec}`); continue; }
    const target = resolve(dirname(abs), spec);
    if (!target.startsWith(resolve(OUT))) {
      fails.push(`${rel} imports ${spec}, which escapes the dist root`);
      continue;
    }
    queue.push(relative(OUT, target));
  }
}
const shippedJs = all.filter((p) => p.endsWith('.js'));
const unreachable = shippedJs.filter((p) => !seen.has(p))
  .concat(sabotage === 'unreachable' ? ['js/ghost.js'] : []);
check(unreachable.length === 0,
  `shipped but unreachable from index.html: ${unreachable.join(', ')} — `
  + 'dead weight, or a module the page was supposed to load');
console.log(`module graph: ${seen.size} modules reachable, ${shippedJs.length} shipped`);

// ---- 5. every shipped .js is BYTE-IDENTICAL to the tree under review -----
// state-of-mind cannot make this check: its build rewrites js/assets.js
// because the data sits outside web/. nowhere has no such indirection, so
// "the deployed code is the code under review" is a fact here rather than an
// intention — and this is what turns it into one. Paired both ways, so a file
// added to the dist and a file missing from it are both errors.
{
  const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
  const webJs = walk(join(WEB, 'js')).map((p) => relative(WEB, p)).filter((p) => p.endsWith('.js'));
  const inDist = new Set(shippedJs);
  for (const rel of webJs) {
    if (!inDist.has(rel)) { fails.push(`${rel} is in web/ but not in the dist`); continue; }
    let a = sha(join(WEB, rel));
    const b = sha(join(OUT, rel));
    if (sabotage === 'drift' && rel.endsWith('main.js')) a = 'deadbeef';
    check(a === b, `${rel} differs from productions/nowhere/web/${rel} — the dist is not the code under review`);
  }
  const extra = shippedJs.filter((p) => !webJs.includes(p));
  check(extra.length === 0, `shipped .js not present in web/js/: ${extra.join(', ')}`);
  console.log(`source identity: ${webJs.length} modules, byte-identical to productions/nowhere/web/js/`);
}

// ---- 6. the assets are actually there, at plausible sizes ----------------
{
  const bytes = (p) => statSync(join(OUT, p)).size;
  const mp3 = bytes('assets/sound.vic');
  check(mp3 > 2_500_000 && mp3 < 4_500_000,
    `assets/sound.vic is ${(mp3 / 1e6).toFixed(2)} MB, outside the expected 2.5-4.5 MB`);
  const pack = all.filter((p) => p.startsWith('assets/stv/'))
    .reduce((n, p) => n + bytes(p), 0);
  check(pack > 2_000_000 && pack < 4_000_000,
    `assets/stv/ is ${(pack / 1e6).toFixed(2)} MB, outside the expected 2-4 MB`);
  // The timeline is the one asset whose CONTENT is worth asserting: it is what
  // every event, every part boundary and the 206.4 s end are read from.
  const script = readFileSync(join(OUT, 'assets/stv/script.txt'), 'utf8');
  for (const tok of ['000206400', 'system', 'core', 'exit']) {
    check(script.includes(tok), `assets/stv/script.txt does not contain ${tok} — wrong or truncated timeline`);
  }
  console.log(`assets: sound.vic ${(mp3 / 1e6).toFixed(2)} MB, stv/ ${(pack / 1e6).toFixed(2)} MB`);
}

if (fails.length) {
  console.error(`\nFAIL (${fails.length}):`);
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`\nPASS  ${OUT} is a coherent, self-contained nowhere site`);
