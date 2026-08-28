#!/usr/bin/env node
// tunnel-shading-vs-trace.mjs — the tunnel sets its own colour, and what that colour is.
//
//   node tunnel-shading-vs-trace.mjs <oracle-tunnel-shading.json>
//
// MODE:       CHECK — exits 1 when the drawer's shading is not the recorded one.
// OBSERVABLE: the call stream drawTunnel EMITS, through a recording stub in place of
//             MiniGL — the blend factors, the colour and its alpha, and the scale,
//             together with their ORDER relative to the first draw.
// UNITS:      colour components in 0..1, scale a multiplier.
//
// THE DEFECT THIS EXISTS FOR IS AN ABSENCE, WHICH IS WHY IT IS AN ORDER CHECK AND NOT
// A VALUE CHECK. The port never set a colour at all. GL colour is state, so the tunnel
// inherited whatever the previous layer left — and the layer before it is a scene
// whose additive materials set alpha 0.99, 0.34 or 0.11. With
// glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA), alpha scales the DESTINATION as well as the
// source, so at 0.11 the star field was scaling the frame behind it by 0.11 — eating
// light rather than adding it. The original calls glColor3f, which sets alpha to 1 BY
// DEFINITION, making the tunnel purely additive.
//
// A gate that only compared colour VALUES would have had nothing to compare: there was
// no call. So the assertion is "a colour is emitted BEFORE the first drawMesh", which
// is the shape of the bug, and the value checks come after it.
//
// WHAT IT COST, at a pinned t = 20 s against the original: saturated-white pixels
// 0.399% against the original's 3.793%, mean |diff| 6.67. With the colour set: 3.05%
// and 3.99, and pixels-within-8 went 77.4% -> 92.9%.
//
// AND IT INVALIDATED A MEASUREMENT, which is the part worth remembering. A star-scale
// sweep run under the stale alpha reported smaller stars as monotonically better —
// 0.390 beating 0.695 beating 1.0 — because a larger sprite attenuated more of the
// frame. Under the correct blend the ordering reverses. A sweep of one parameter means
// nothing unless every other parameter in the same pipeline stage is already right.
//
// THE SCALE IS PER INSTANCE AND DETERMINISTIC, and an earlier reading of it here was
// wrong. It said the scale was frame-driven with "no rate to port". The recording
// settles it: the two tunnel layers in it agree on ALL 480 scales and ALL 480 colours
// to the last digit, so the value is a fixed function of the instance index. A single
// sinusoid in a running counter k = ring*perRing + i,
//
//     scale(k) = 0.696671 + 0.305126 * sin(0.55874985 * k - 0.011059)
//
// reproduces every one of them to an RMS of 0.0026 and a worst case of 0.0053. This
// gate now checks the EMITTED SEQUENCE against the recorded one, instance by instance,
// which is a far stronger statement than the mean it used to check.
//
// The RED channel is the same generator: R = 1 - (1 - scale)/4, exact to 1e-5 over the
// whole run. BLUE fits its own sinusoid at omega 2.62954. GREEN fits neither and is
// not yet understood, so the port still draws a constant mean colour and this gate
// still checks the colour against the recorded MEAN rather than per instance.
//
// THE VALUES ARE MEANS OF A RANGE, NOT CONSTANTS IN THE BINARY. Over 480 recorded
// instances each colour channel spans 0.847412..0.999985 and the scale spans
// 0.389694..0.999985 — the same maximum, the colour's amplitude exactly a quarter of
// the scale's. Neither is a function of the show clock: with both clocks pinned they
// still advance frame to frame. So the port draws the expected value, and this gate
// checks it is the expected value rather than an extreme — `maxcolor` and `maxscale`
// exist because 1.0 is the observed MAXIMUM, and shipping it (as the port did for the
// scale) is not a neutral default.
//
// VALIDATION: TUNNEL_SHADING_SABOTAGE=nocolor drops the emitted colour — the defect
//             itself. =stalealpha rewrites its alpha to 0.11, the material alpha that
//             was being inherited. =maxcolor and =maxscale take the recorded MAXIMUM
//             instead of the mean. =addblend swaps the blend to (SRC_ALPHA, ONE).
//             All exit 1; a clean run exits 0.
//
// Exit: 0 the shading matches · 1 it does not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { drawTunnel, TUNNEL, tunnelScale } from '../js/effects.js';

const oraclePath = process.argv[2];
if (!oraclePath) { console.error('usage: tunnel-shading-vs-trace.mjs <oracle-tunnel-shading.json>'); process.exit(2); }
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }

const SABOTAGE = process.env.TUNNEL_SHADING_SABOTAGE ?? '';
const TOL = 0.01;
const SCALE_TOL = 0.008;   // the generator's fitted worst case is 0.0053

const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.instances) { console.error(`${oraclePath}: no tunnel instances (absent)`); process.exit(77); }

// The stream comes from effects.js ITSELF. A gate that restates the constants it is
// checking passes when the copy is right and the shipping code is wrong.
const rec = [];
const gl = {
  PROJECTION: 0, MODELVIEW: 1,
  matrixMode() {}, loadIdentity() {}, multMatrix() {}, pushMatrix() {}, popMatrix() {},
  translate() {}, rotate() {},
  enableTexture() {}, bindTexture() {}, texGenSphereMap() {},
  enableBlend(on) { rec.push(['blend', on]); },
  blendFunc(s, d) { rec.push(['blendFunc', s, d]); },
  color4(r, g, b, a) { rec.push(['color', r, g, b, a]); },
  scale(x) { rec.push(['scale', x]); },
  drawMesh() { rec.push(['draw']); },
  enableDepthTest() {}, depthMask() {}, enableCullFace() {},
  material() {}, lightModelAmbient() {}, setLights() {}, enableLighting() {},
};
drawTunnel(gl, { mesh: {}, texture: 1, fov: 85, aspect: 632 / 453 });

let stream = rec;
if (SABOTAGE === 'nocolor') stream = rec.filter((c) => c[0] !== 'color');
if (SABOTAGE === 'stalealpha') stream = rec.map((c) => (c[0] === 'color' ? ['color', c[1], c[2], c[3], 0.11] : c));
if (SABOTAGE === 'maxcolor') stream = rec.map((c) => (c[0] === 'color' ? ['color', o.red.max, o.green.max, o.blue.max, c[4]] : c));

if (SABOTAGE === 'addblend') stream = rec.map((c) => (c[0] === 'blendFunc' ? ['blendFunc', 770, 1] : c));

const fail = [];

// The recording's own premise: glColor3f, so alpha is 1. If a future recording sets a
// glColor4f inside the layer, say so rather than keep asserting an alpha nothing shows.
if (o.colourCall !== 'glColor3f' || o.colour4fInLayer !== 0 || o.alpha !== 1) {
  fail.push(`the recording no longer implies alpha 1 (${o.colourCall}, ${o.colour4fInLayer} glColor4f) — the premise of this gate has changed`);
}

const firstDraw = stream.findIndex((c) => c[0] === 'draw');
const firstColour = stream.findIndex((c) => c[0] === 'color');
if (firstDraw < 0) fail.push('drawTunnel drew nothing');
if (firstColour < 0) {
  fail.push('drawTunnel sets NO COLOUR — it inherits the previous layer\'s alpha, and the tunnel then attenuates the frame instead of adding to it');
} else if (firstDraw >= 0 && firstColour > firstDraw) {
  fail.push(`the colour is set after the first draw (call ${firstColour} vs ${firstDraw}), so the first instances still inherit`);
}

const colour = stream[firstColour];
if (colour) {
  if (colour[4] !== 1) fail.push(`colour alpha is ${colour[4]}, and glColor3f makes it exactly 1`);
  for (const [i, ch] of ['red', 'green', 'blue'].entries()) {
    const v = colour[i + 1], s = o[ch];
    if (v < s.min || v > s.max) fail.push(`${ch} ${v} is outside the recorded range ${s.min}..${s.max}`);
    else if (Math.abs(v - s.mean) > TOL) fail.push(`${ch} ${v} is not the recorded mean ${s.mean.toFixed(6)} (differs by ${Math.abs(v - s.mean).toFixed(4)})`);
  }
}

// THE WHOLE EMITTED SCALE SEQUENCE against the recorded one, instance by instance.
const emitted = stream.filter((c) => c[0] === 'scale').map((c) => c[1]);
const recScales = o.scales ?? [];
let scaleWorst = 0, scaleAt = -1;
if (!emitted.length) fail.push('drawTunnel emits no scale');
else if (!recScales.length) fail.push(`${oraclePath} has no per-instance scales — re-run extract-tunnel-shading.mjs`);
else if (emitted.length !== recScales.length) {
  fail.push(`drawTunnel emits ${emitted.length} scale(s); the recording has ${recScales.length}`);
} else {
  for (let k = 0; k < recScales.length; k++) {
    let v = emitted[k];
    if (SABOTAGE === 'constscale') v = o.scale.mean;
    if (SABOTAGE === 'scalefreq') v = tunnelScale(Math.floor(k / TUNNEL.perRing) * 1.01, k % TUNNEL.perRing);
    if (SABOTAGE === 'maxscale') v = o.scale.max;
    const d = Math.abs(v - recScales[k]);
    if (d > scaleWorst) { scaleWorst = d; scaleAt = k; }
  }
  if (scaleWorst > SCALE_TOL) {
    fail.push(`the emitted scale sequence differs from the recording by ${scaleWorst.toFixed(5)} at instance ${scaleAt} (tolerance ${SCALE_TOL})`);
  }
}

const bf = stream.find((c) => c[0] === 'blendFunc');
if (!bf) fail.push('drawTunnel sets no blend function');
else if (bf[1] !== o.blend.sfactor || bf[2] !== o.blend.dfactor) {
  fail.push(`blendFunc(${bf[1]}, ${bf[2]}) against the recorded (${o.blend.sfactor}, ${o.blend.dfactor})`);
}

console.log(`tunnel-shading-vs-trace: ${o.instances} recorded instance(s) from ${o.source}`);
console.log(`  recorded   ${o.colourCall} -> alpha ${o.alpha}, blend ${o.blend.sfactor}/${o.blend.dfactor}`);
console.log(`  colour     ${o.red.min.toFixed(6)}..${o.red.max.toFixed(6)}  mean ${o.red.mean.toFixed(6)}   port ${colour ? colour[1] : 'NONE'} (alpha ${colour ? colour[4] : '-'})`);
console.log(`  scale      ${o.scale.min.toFixed(6)}..${o.scale.max.toFixed(6)}  mean ${o.scale.mean.toFixed(6)}   ${emitted.length} emitted, worst |diff| ${scaleWorst.toExponential(2)} at ${scaleAt}`);
console.log(`  order      colour at call ${firstColour}, first draw at ${firstDraw}`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail) console.error('  ' + m);
  process.exit(1);
}
console.log('  a colour with alpha 1 is set before any draw, and every one of the 480 scales matches the recording');
process.exit(0);
