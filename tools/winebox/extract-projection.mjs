#!/usr/bin/env node
// extract-projection.mjs — every frustum the original builds, and which layer built it.
//
//   node extract-projection.mjs <apitrace-dump.txt> --out oracle-projection.json
//
// MODE:       EXTRACT — turns a dump into an artifact; it does not judge one.
// OBSERVABLE: per frame, per layer: the viewport, the projection matrix, the matrix
//             mode it was multiplied onto, and whether a view matrix followed it.
// UNITS:      matrix elements, and degrees / world units for the inverted frustum.
//
// WHY THIS EXISTS SEPARATELY FROM extract-camera.mjs. That one pairs a projection with
// the view matrix and eye translation that follow it, so it only ever sees the SCENE
// cameras — five of them in Genoaux. The two frusta that have no view matrix at all
// were dropped on the floor: the FRAME HEAD's, and the one each EFFECT sets up for
// itself. The port took its tunnel frustum from the head's, and nothing could see it.
//
// A gluPerspective matrix inverts back to its own arguments, so this reports them:
//
//     m5  = cot(fovY / 2)                 fovY  = 2 * atan(1 / m5)
//     m0  = m5 / aspect                   aspect = m5 / m0
//     m10 = -(f + n) / (f - n)            solve the pair for n and f
//     m14 = -2 f n / (f - n)
//
// which is how the tunnel's near/far turned out to be 0.1 and 80000 against the head's
// 0.1 and 10000 — a far plane eight times too near, clipping 44 of the 60 visible
// rings out of the port.
//
// LAYER ATTRIBUTION. The engine's frame is a colour clear followed by one depth clear
// per link (FUN_00406df0), so `layer` counts depth clears since the last colour clear
// and matches the chain `layers-vs-trace` checks. The mode is recorded because it is
// an observable in its own right: an effect leaves PROJECTION identity and multiplies
// its perspective onto MODELVIEW, and a scene layer does not.
//
// Exit: 0 wrote the artifact · 2 bad invocation · 77 the dump has no projections
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const dumpPath = args.find((a) => !a.startsWith('--'));
const outArg = args.find((a) => a.startsWith('--out'));
const outPath = outArg?.includes('=') ? outArg.split('=')[1] : args[args.indexOf(outArg) + 1];
if (!dumpPath || !outPath) {
  console.error('usage: extract-projection.mjs <apitrace-dump.txt> --out <oracle-projection.json>');
  process.exit(2);
}

const nums = (s) => s.split(',').map((x) => Number(x.trim()));

/** Invert a gluPerspective matrix back to (fovDeg, aspect, near, far). */
export function invertPerspective(m) {
  const fov = 2 * Math.atan(1 / m[5]) * 180 / Math.PI;
  const aspect = m[5] / m[0];
  // -(f+n)/(f-n) = A and -2fn/(f-n) = B give f = n(1+A)/(A-1) and n = (B/A)(k+1)/(2k).
  const A = -m[10], B = -m[14];
  const k = (1 + A) / (A - 1);
  const near = (B / A) * (k + 1) / (2 * k);
  return { fov, aspect, near, far: near * k };
}

const calls = [];
for (const line of readFileSync(dumpPath, 'utf8').split('\n')) {
  const c = /^(\d+)\s+(gl\w+)\((.*)\)\s*$/.exec(line.trim());
  if (c) calls.push({ no: Number(c[1]), fn: c[2], args: c[3] });
}

// THE FRAME HEAD SETS ITS PROJECTION BEFORE THE COLOUR CLEAR, so a counter that opens
// a frame at that clear files the head under the PREVIOUS frame's last layer — which
// is exactly the layer the tunnel occupies, and would have made the two frusta look
// like one alternating slot.
//
// IT TAKES BOTH HALVES OF THIS TEST, and each half alone was tried and was wrong:
//
//   "the next clear is a COLOUR clear" — fails on the tunnel. It is the LAST link in
//   the chain, so the next clear after it is the next frame's colour clear too.
//
//   "no other frustum intervenes before the next colour clear" — fails on the
//   render-to-texture cameras. THE FRAME HAS TWO COLOUR CLEARS, not one: the rt layers
//   are drawn into a 512x256 buffer, and a second colour clear then opens the visible
//   frame. The last rt camera has no frustum between it and that second clear.
//
// Together they are exact: the head's projection is the last frustum before a colour
// clear that no depth clear precedes.
const isFrustum = (c) => {
  if (c.fn !== 'glMultMatrixd') return false;
  const m = nums(/\{(.*)\}/.exec(c.args)?.[1] ?? '');
  return m.length === 16 && m[11] === -1 && m[0] !== 0 && m[5] !== 0;
};
const isHead = (i) => {
  for (let j = i + 1; j < calls.length; j++) {
    const c = calls[j];
    if (isFrustum(c)) return false;
    if (c.fn !== 'glClear') continue;
    return /COLOR_BUFFER_BIT/.test(c.args);
  }
  return false;
};

// LAYERS ARE COUNTED FROM THE HEAD, not from a colour clear, for the same reason: with
// two colour clears per frame a clear-relative counter restarts partway down the chain
// and numbers the tunnel 4 when its chain position is 6. From the head the count runs
// 0..6 and lines up with the chain `layers-vs-trace` reads out of the script.
const frames = [];
let frame = null, layer = -1, viewport = null, mode = null;
for (let i = 0; i < calls.length; i++) {
  const { no, fn, args: argstr } = calls[i];
  if (fn === 'glMatrixMode') { mode = /GL_PROJECTION/.test(argstr) ? 'PROJECTION' : 'MODELVIEW'; continue; }
  if (fn === 'glViewport') {
    const v = /width = (\d+), height = (\d+)/.exec(argstr);
    if (v) viewport = { w: Number(v[1]), h: Number(v[2]) };
    continue;
  }
  if (fn === 'glClear') { if (/DEPTH_BUFFER_BIT/.test(argstr)) layer += 1; continue; }
  if (fn === 'glMultMatrixd') {
    const m = nums(/\{(.*)\}/.exec(argstr)?.[1] ?? '');
    if (m.length !== 16) continue;
    if (m[11] !== -1 || m[0] === 0 || m[5] === 0) continue;
    if (isHead(i)) { frame = { call: no, layers: [] }; frames.push(frame); layer = -1; }
    const rec = { call: no, layer: isHead(i) ? 'head' : layer, mode, viewport, m, ...invertPerspective(m), view: false };
    if (!frame) { frame = { call: no, layers: [] }; frames.push(frame); }
    frame.layers.push(rec);
    continue;
  }
  if (fn === 'glMultMatrixf' || fn === 'glTranslated') {
    // Marks the projection just recorded as a scene camera: a view follows it.
    const last = frames.at(-1)?.layers?.at(-1);
    if (last && no - last.call < 8) last.view = true;
  }
}

const all = frames.flatMap((f) => f?.layers ?? []);
if (!all.length) { console.error(`${dumpPath}: no projection matrices (absent)`); process.exit(77); }

// Distinct frusta, keyed on the matrix itself, keeping where each was seen.
const seen = new Map();
for (const r of all) {
  const key = r.m.join(',');
  const e = seen.get(key) ?? { m: r.m, fov: r.fov, aspect: r.aspect, near: r.near, far: r.far, layers: [], modes: [], viewports: [], view: r.view, count: 0 };
  e.count += 1;
  if (!e.layers.includes(r.layer)) e.layers.push(r.layer);
  if (!e.modes.includes(r.mode)) e.modes.push(r.mode);
  const vp = `${r.viewport?.w}x${r.viewport?.h}`;
  if (!e.viewports.includes(vp)) e.viewports.push(vp);
  e.view = e.view || r.view;
  seen.set(key, e);
}

const out = {
  source: dumpPath.split('/').pop(),
  frames: frames.filter(Boolean).length,
  observed: all.length,
  distinct: seen.size,
  entries: [...seen.values()].sort((a, b) => (a.layers[0] === 'head' ? -1 : b.layers[0] === 'head' ? 1 : a.layers[0] - b.layers[0])),
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`extract-projection: ${out.observed} projection(s), ${out.distinct} distinct, across ${out.frames} frame(s)`);
for (const e of out.entries) {
  console.log(`  layer ${String(e.layers.join('/')).padEnd(6)} on ${String(e.modes.join('/')).padEnd(10)} view=${e.view ? 'yes' : 'no '} `
    + `fov ${e.fov.toFixed(4).padStart(9)}  aspect ${e.aspect.toFixed(6)}  near ${e.near.toPrecision(6)}  far ${e.far.toPrecision(8).padStart(10)}  x${e.count}`);
}
process.exit(0);
