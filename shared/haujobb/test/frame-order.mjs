#!/usr/bin/env node
// frame-order.mjs — check WHERE the overlay is drawn, not what it draws.
//
//   node frame-order.mjs <oracle-frame.json> <script.txt>
//
// MODE:       CHECK — exits 1 when drawFrame emits the structural events in an order
//             the original never emits.
// OBSERVABLE: per frame, the sequence of colour clear / overlay / depth clears.
// UNITS:      none. This gate compares an ORDER.
//
// THE GAP THIS EXISTS TO CLOSE, which is worth stating because it cost a shipped
// defect. `overlay-vs-trace` compares the overlay's emitted stream with the
// original's, exactly — ortho box, GL state, all sixteen vertices in submission
// order — by running `drawOverlay` ON ITS OWN. A drawer running on its own has no
// position relative to anything else, so that gate is structurally incapable of
// noticing that it is CALLED in the wrong place. It passed while the port drew the
// overlay after the layer chain instead of before it.
//
// It also looked right. Genoaux's one overlay part draws `Black.hjb` — a single
// black box — over a black background, so titles-then-box and box-then-titles are
// hard to tell apart in a still. Channel 5 puts title cards under 77 real scenes,
// where it is the whole frame.
//
// A GATE THAT TESTS A PART CANNOT TEST WHERE THE PART GOES. That is why the frame
// structure moved into shared/haujobb/js/show.js, and why this runs `drawFrame`
// rather than any single drawer.
//
// VALIDATION: FRAME_ORDER_SABOTAGE=after draws the overlay after the layer chain,
//             which is the defect this gate was written for. =nohead drops the
//             frame's colour clear. =perlayer clears colour on every layer instead of
//             once, which is what turns a composite into a last-layer-wins. All exit
//             1; a clean run exits 0.
//
// Exit: 0 the order matches · 1 it does not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { parseScript } from '../js/script.js';
import { drawFrame } from '../js/show.js';
import { partAt } from '../js/clock.js';
import { textureKey } from '../js/textures.js';

const [oraclePath, scriptPath] = process.argv.slice(2);
if (!oraclePath || !scriptPath) { console.error('usage: frame-order.mjs <oracle-frame.json> <script.txt>'); process.exit(2); }
for (const p of [oraclePath, scriptPath]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.FRAME_ORDER_SABOTAGE ?? '';
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.distinct?.length) { console.error(`${oraclePath}: no frames (absent)`); process.exit(77); }
const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });

const fail = [];

// --- a stub that records only the structural events, in order.
function stub() {
  const s = {
    PROJECTION: 0, MODELVIEW: 1, QUADS: 1, seq: [], _imm: false,
    viewport() {},
    clear(opts) {
      // drawFrame's head is clear() with no argument (colour and depth); a layer is
      // clear({ color: false }) (depth only). Reading that distinction is the point.
      const color = opts?.color !== false;
      if (SABOTAGE === 'nohead' && color && !s.seq.length) return;
      s.seq.push(color ? 'color' : 'depth');
    },
    ortho() { s.seq.push('overlay'); },
    matrixMode() {}, loadIdentity() {}, pushMatrix() {}, popMatrix() {},
    multMatrix() {}, translate() {}, rotate() {}, scale() {},
    activeTexture() {}, enableTexture() {}, bindTexture() {}, texGenSphereMap() {},
    enableLighting() {}, enableCullFace() {}, enableDepthTest() {}, enableBlend() {},
    blendFunc() {}, depthMask() {}, color4() {}, shadeModel() {}, material() {},
    begin() {}, texCoord2() {}, vertex3() {}, end() {}, drawMesh() {},
    copyTexSubImage() {},
  };
  return s;
}

// A part that names an overlay, and the four tiles it will find.
const idx = script.parts.findIndex((p) => p.overlayBefore && p.overlayBefore.toLowerCase() !== 'standard');
if (idx < 0) { console.error(`${scriptPath}: no part names an overlay (absent)`); process.exit(77); }
const part = script.parts[idx];
const overlays = new Map([[textureKey(part.overlayBefore), [1, 2, 3, 4]]]);

// A show time inside that part. partAt walks while endMs < showMs, so one millisecond
// past the previous part's end lands in this one.
const showMs = (idx === 0 ? 0 : script.parts[idx - 1].endMs) + 1;
if (partAt(script.parts, showMs) !== idx) fail.push(`the probe time ${showMs} lands in part ${partAt(script.parts, showMs)}, not ${idx}`);

const gl = stub();
if (SABOTAGE === 'after' || SABOTAGE === 'perlayer') {
  // Re-emit by hand, with exactly one thing wrong, so the rest of the frame is the
  // drawer's own shape rather than a second implementation of it.
  gl.viewport(0, 0, 640, 480);
  gl.clear();
  for (const link of part.layers) {
    if (SABOTAGE === 'perlayer') gl.clear();
    else gl.clear({ color: false });
    void link;
  }
  if (SABOTAGE === 'after') gl.ortho(0, 640, 0, 480, -1, 1);
} else {
  drawFrame(gl, script, showMs, {
    width: 640, height: 480,
    textures: new Map(), overlays,
    sceneOf: () => null,             // the chain's structure does not depend on content
    counters: {},
  });
}

const got = gl.seq.join(' ');
const known = new Set(o.distinct.map((d) => d.sequence));
const dominant = o.distinct[0];

if (!known.has(got)) {
  fail.push(`drawFrame emits "${got}", which the recording never does`);
  fail.push(`  the recording's shapes: ${o.distinct.map((d) => `${d.count}x "${d.sequence}"`).join(', ')}`);
}

// The overlay must precede every depth clear — that is the claim, stated directly so
// a future shape the recording happens to contain cannot launder it.
const iOverlay = gl.seq.indexOf('overlay');
const iDepth = gl.seq.indexOf('depth');
if (iOverlay < 0) fail.push('drawFrame drew no overlay for a part that names one');
else if (iDepth >= 0 && iOverlay > iDepth) fail.push(`the overlay is emitted at position ${iOverlay}, after the first layer's depth clear at ${iDepth}`);
if (gl.seq[0] !== 'color') fail.push(`the frame starts with "${gl.seq[0]}", not the head colour clear`);
if (gl.seq.filter((x) => x === 'color').length !== 1) {
  fail.push(`${gl.seq.filter((x) => x === 'color').length} colour clears in one frame; the engine clears colour exactly once`);
}

// And the same must be true of the RECORDING, independently of the drawer.
for (const d of o.distinct) {
  const parts = d.sequence.split(' ');
  const a = parts.indexOf('overlay'), b = parts.indexOf('depth');
  if (a >= 0 && b >= 0 && a > b) {
    fail.push(`the recording itself has a frame with the overlay after a depth clear ("${d.sequence}", ${d.count}x) — this gate's premise is wrong`);
  }
}

console.log(`frame-order: ${o.frames} recorded frame(s), ${o.distinct.length} distinct shape(s)`);
console.log(`  recording, most common  ${dominant.count}x  "${dominant.sequence}"`);
console.log(`  drawFrame, part ${idx}       "${got}"`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} problem(s)`);
  for (const m of fail.slice(0, 10)) console.error('  ' + m);
  process.exit(1);
}
console.log('  the overlay is drawn after the head clear and before the chain, as the original draws it');
process.exit(0);
