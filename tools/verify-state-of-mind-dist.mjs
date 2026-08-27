#!/usr/bin/env node
// PURPOSE: verify an ASSEMBLED state-of-mind dist. The build's own guards
//   check the SOURCE tree; this checks what came out, which is a different
//   fact. The load-bearing assertion is that no path and no import specifier
//   in the shipped tree reaches the experimental WebGL renderer -- the whole
//   point of the release being a separate tree from web-gpu/.
// INVOCATION: node tools/verify-state-of-mind-dist.mjs dist/state-of-mind-webgl
// MODE: CHECK (exit 0 pass / 1 fail)
// OBSERVABLE: presence and absence of named paths, the module graph walked
//   from index.html, and the byte length of each runtime data file.
// UNITS: exact counts; nothing here is thresholded.
// PAIRING AND COVERAGE: the graph walk starts at index.html and follows every
//   static and dynamic specifier, so an unreachable module and a module that
//   escapes the root are both errors.
// VALIDATION: SOM_DIST_SABOTAGE=gpu injects a gpu/ path into the walk;
//   =escape injects a specifier pointing outside the root; =unreachable
//   drops a file from the reachable set.
// FALSE FINDING PREVENTED: "the dist is GPU-free" from a directory listing.
//   If fidelity.js still imported ./gpu/geometry.js the listing would look
//   clean and the page would 404 at runtime; the graph walk fails instead.
// LIMITATIONS: does not execute the page. tools/smoke-prod.mjs is the check
//   that opens the URL a viewer opens; this one proves the tree is coherent.
// STATUS: active since 2026-08-26.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';

const OUT = process.argv[2];
const sabotage = process.env.SOM_DIST_SABOTAGE || '';
if (!OUT || !existsSync(OUT)) {
  console.error('usage: node tools/verify-state-of-mind-dist.mjs <dist dir>');
  process.exit(1);
}

const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const all = walk(OUT).map((p) => relative(OUT, p));

// ---- 1. required present -------------------------------------------------
for (const f of ['index.html', 'js/main.js', 'js/capture.js', 'js/assets.js',
  'js/fidelity.js', 'data/src/w32/mind.dat', 'data/unpacked/ffx.json',
  'data/unpacked/sprites.json', 'data/unpacked/lines.json',
  'LICENSE', 'README.md', '.nojekyll']) {
  check(all.includes(f), `missing from the dist: ${f}`);
}

// ---- 2. forbidden present ------------------------------------------------
// Any path SEGMENT named gpu, and the authoring directories.
const paths = sabotage === 'gpu' ? [...all, 'js/gpu/renderer.js'] : all;
const gpuPaths = paths.filter((p) => p.split('/').includes('gpu') || p.includes('web-gpu'));
check(gpuPaths.length === 0,
  `the dist contains the experimental renderer: ${gpuPaths.join(', ')}`);
for (const d of ['test', 'tools', 'work']) {
  const hit = all.filter((p) => p.split('/')[0] === d);
  check(hit.length === 0, `authoring directory shipped: ${d}/ (${hit.length} files)`);
}

// ---- 3. the module graph resolves, and stays inside the root -------------
// This is the real proof the dist is GPU-free. A stale `./gpu/geometry.js`
// import fails here with the specifier named, rather than 404ing for a viewer.
// Only real module specifiers: an `import(...)`, an `import/export ... from
// '...'`, or a bare `import '...'`. Matching any quoted string after the
// word `export` also matches `export const DATA_BASE = './data/'`, which
// this verifier duly reported as a missing module.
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
    if (sabotage === 'escape' && rel.endsWith('main.js')) spec = '../../web/js/fidelity.js';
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
  + `dead weight, or a module the page was supposed to load`);
console.log(`module graph: ${seen.size} modules reachable, ${shippedJs.length} shipped`);

// ---- 4. the null capture stayed null -------------------------------------
// The one way the separation could rot invisibly: capture.js is what the
// release runs in place of the recorder, and it must stay free of anything
// that would drag the GPU back in.
{
  const src = readFileSync(join(OUT, 'js/capture.js'), 'utf8');
  const body = src.replace(/\/\/[^\n]*/g, '');           // comments describe it; code must not do it
  for (const tok of ['gl.', 'WebGL', 'createGeometrySink', 'shader']) {
    check(!body.includes(tok),
      `js/capture.js references ${tok} — the null capture has grown a GPU dependency`);
  }
  check(src.includes('NULL_CAPTURE'), 'js/capture.js does not export NULL_CAPTURE');
}

// ---- 5. the runtime data is the size it should be ------------------------
{
  const dat = statSync(join(OUT, 'data/src/w32/mind.dat')).size;
  check(dat > 2_000_000 && dat < 4_000_000,
    `data/src/w32/mind.dat is ${dat} bytes — expected the ~2.9 MB pack`);
  console.log(`pack: ${(dat / 1048576).toFixed(2)} MB`);
}

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('PASS');
