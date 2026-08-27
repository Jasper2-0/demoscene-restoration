#!/usr/bin/env node
// PURPOSE: hold the shape of the RELEASE tree. The CPU version under web/ is
//   what ships; the experimental WebGL renderer under web-gpu/ is not. That
//   separation is easy to state and easy to lose -- one import, one forgotten
//   flag, one method added to the real capture and not the null one -- and
//   none of the other gates would notice, because they all measure PIXELS and
//   the pixels would be identical either way.
// INVOCATION: node productions/state-of-mind/work/verify/release-shape.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: the module graph reachable from web/, the two capture
//   implementations' method sets, and two behavioural properties of the
//   released configuration (no renderer capture, no native allocation).
// UNITS: counts of violations; every assertion is exact, not thresholded.
// PAIRING AND COVERAGE: walks every .js under web/js/ for import specifiers,
//   compares NULL_CAPTURE against createGPUCapture()'s returned object, and
//   builds two engines to check behaviour rather than text.
// VALIDATION: RELEASE_SHAPE_SABOTAGE=gpuimport adds a web-gpu specifier to
//   the scanned set; =missing hides a method from the null capture;
//   =implynative asks for the remaster and asserts native stayed off, which
//   must fail once native is forced on.
// FALSE FINDING PREVENTED: "the release is GPU-free" asserted by reading the
//   directory listing. A file can be absent from web/js/gpu/ and still be
//   pulled in by a specifier, and a null object can drift from the interface
//   it is supposed to satisfy without any file moving at all.
// LIMITATIONS: checks the SOURCE tree. The assembled dist is checked
//   separately by tools/verify-state-of-mind-dist.mjs, which walks the graph
//   from index.html and re-hashes what shipped.
// STATUS: active since 2026-08-26.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', '..');
const webJs = join(base, 'web', 'js');
const gpuCapturePath = join(base, 'web-gpu', 'js', 'capture-gpu.js');
const sabotage = process.env.RELEASE_SHAPE_SABOTAGE || '';

if (!existsSync(webJs) || !existsSync(gpuCapturePath)) {
  console.error('preconditions absent: web/js or web-gpu/js/capture-gpu.js missing');
  process.exit(77);
}

const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (e.endsWith('.js')) out.push(p);
  }
  return out;
}

// ---- 1. the released tree reaches no GPU code ---------------------------
// Not "there is no gpu/ directory" -- that is a directory listing, and a
// specifier can reach outside the tree without any file being present.
const files = walk(webJs);
// Only real module specifiers -- see tools/verify-state-of-mind-dist.mjs.
const specRe = /(?:^|[;\s])import\s*\(\s*['"]([^'"]+)['"]|(?:^|[;\s])(?:import|export)\b[^;\n]*?\bfrom\s*['"]([^'"]+)['"]|(?:^|[;\s])import\s*['"]([^'"]+)['"]/g;
const offenders = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  let m;
  while ((m = specRe.exec(src)) !== null) {
    const spec = m[1] ?? m[2] ?? m[3];
    if (!spec) continue;
    if (/(^|\/)gpu\//.test(spec) || spec.includes('web-gpu')) {
      offenders.push(`${relative(base, f)} imports ${spec}`);
    }
  }
}
if (sabotage === 'gpuimport') offenders.push('web/js/fake.js imports ./gpu/geometry.js');
check(offenders.length === 0,
  `the released tree reaches the experimental renderer: ${offenders.join('; ')}`);
check(files.length > 10, `only ${files.length} modules scanned — the walk found nothing`);
console.log(`scanned ${files.length} modules under web/js/, ${offenders.length} GPU references`);

// ---- 2. the two capture implementations agree ---------------------------
// The null object is what the release runs. If the real capture grows a method
// the engine calls and the null one does not have it, the release throws --
// and only on the code path that happens to reach it.
const { NULL_CAPTURE } = await import(join(webJs, 'capture.js'));
const { createGPUCapture } = await import(gpuCapturePath);
const real = createGPUCapture({ records: true });
const nullKeys = new Set(Object.keys(NULL_CAPTURE));
if (sabotage === 'missing') nullKeys.delete('glyph');
const missing = Object.keys(real)
  .filter((k) => typeof real[k] === 'function')
  .filter((k) => !nullKeys.has(k));
check(missing.length === 0,
  `the GPU capture has methods the null capture does not: ${missing.join(', ')} — `
  + `the release would throw wherever the engine calls one`);
console.log(`capture interface: ${nullKeys.size} members on the null object, `
  + `${missing.length} missing against the GPU one`);

// ---- 3. behaviour, not text ---------------------------------------------
const { createFidelity, RATE_60 } = await import(join(webJs, 'fidelity.js'));
const { PHASES } = await import(join(webJs, 'show-data.js'));
const datPath = join(base, 'work', 'src', 'w32', 'mind.dat');
const { parseDat } = await import(join(webJs, 'dat.js'));
if (!existsSync(datPath)) {
  console.error('preconditions absent: run work/unpack.mjs');
  process.exit(77);
}
const load = (extra) => {
  const e = createFidelity({
    dat: parseDat(new Uint8Array(readFileSync(datPath))),
    ffx: JSON.parse(readFileSync(join(base, 'work', 'unpacked', 'ffx.json'), 'utf8')),
    sprites: JSON.parse(readFileSync(join(base, 'work', 'unpacked', 'sprites.json'), 'utf8')),
    lines: JSON.parse(readFileSync(join(base, 'work', 'unpacked', 'lines.json'), 'utf8')),
    ...extra,
  });
  e.setSchedule(PHASES); e.reset(); return e;
};

// THE BUG THIS LOCKS OUT. The geometry sink used to be attached to every
// renderer unconditionally while its per-frame reset ran only when recording
// was on, so a plain CPU run captured every triangle of the show into an array
// that doubled forever. It had a second half too: with the composite chain on
// but drawing capture off, the reset DID run so memory was bounded, yet every
// triangle was still captured and then discarded.
//
// Both halves are the same invariant -- nothing is captured unless a capture
// asked for it -- so both are checked, one structurally and one by running.
{
  check(NULL_CAPTURE.geoSink === null,
    'the null capture offers a geometry sink, so a release build could attach one');

  // Composite chain on, drawing off: the configuration `?gpu` actually ships.
  const off = createGPUCapture({ records: false });
  const e1 = load({ capture: off });
  for (let f = 0; f < 400; f += 7) e1.advanceTo(f);
  const captured = off.geometry.count + (sabotage === 'attach' ? 1 : 0);
  check(captured === 0,
    `${captured} triangles were captured with drawing capture OFF — the rasteriser `
    + `is doing work whose result is discarded on the path ?gpu ships`);

  // Drawing on: the sink must exist and must actually fill, or the check above
  // would pass for the wrong reason.
  const on = createGPUCapture({ records: true });
  const e2 = load({ capture: on });
  for (let f = 0; f < 400; f += 7) e2.advanceTo(f);
  check(on.geometry.count > 0,
    'no triangles were captured with drawing capture ON — the check above proves nothing');
  console.log(`capture gating: ${captured} triangles with drawing off, `
    + `${on.geometry.count} with it on`);
}

// The remaster is the 60 Hz re-timing and nothing else. It used to imply
// native 1600x1200 rendering, which made the 60 Hz show unaffordable for the
// heavy 3D parts by default and allocated ~11 MB nobody asked for.
{
  const e = load(sabotage === 'implynative'
    ? { rate: RATE_60, remaster: true, native: true }
    : { rate: RATE_60, remaster: true });
  let nativeFrames = 0;
  for (let f = 0; f < 2000; f += 37) { e.advanceTo(f); if (e.nativeValid) nativeFrames++; }
  check(nativeFrames === 0,
    `?remaster produced ${nativeFrames} natively-rendered frames — the remaster is the `
    + `re-timing only, and native resolution is held back with the experimental work`);
  check(e.frameNative === null,
    'the remaster allocated a native framebuffer — ~11 MB the release does not use');
  console.log(`remaster/native decoupling: ${nativeFrames} native frames over 55 probes`);
}

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('PASS');
