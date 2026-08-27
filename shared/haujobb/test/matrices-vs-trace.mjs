#!/usr/bin/env node
// matrices-vs-trace.mjs — check the ANIMATION EVALUATOR against the running original.
//
//   node matrices-vs-trace.mjs <oracle-matrices.json> <data-dir> <script.txt>
//
// MODE:       CHECK — exits 1 when the port's composed node matrices cannot be
//             reconciled with the engine's own.
// OBSERVABLE: the nine rotation elements and three translation elements of every
//             node's 4x4, per scene layer, per recorded frame.
// UNITS:      matrix elements, in error relative to max(1, |element|). Never a count
//             of matching nodes.
//
// WHAT THE OTHER TRACK GATE CANNOT DO. track-properties.mjs asserts that rotation
// stays on the unit sphere and that curves pass through their control points. Both
// are necessary and neither is sufficient: a wrong TANGENT satisfies both and still
// draws the wrong picture between the keys. Tangents are only visible in the value
// the engine actually computed, and that value is a 4x4 the engine hands to
// glMultMatrixf as a POINTER — invisible to WINEDEBUG=+opengl, and recoverable only
// from an apitrace recording. This gate closes that gap.
//
// THE CLOCK IS SOLVED FOR, NOT ASSUMED. Nothing in the recording says what show time
// a frame was drawn at, and inventing an alignment would make the check circular. So
// show time is treated as ONE unknown per layer and fitted by scanning, then every
// node in that layer is checked against that single fitted value. A layer of four
// meshes offers 4 x 12 = 48 element constraints against one degree of freedom; if the
// evaluator were wrong, no single t could reconcile them. That the residual collapses
// to float32 noise is the result.
//
// PAIRING IS BY TREE ORDER. The engine walks the node tree and submits each node's
// matrix in that order, three times per layer (verified identical: 11,520 submission
// pairs across 240 frames, zero differences, so the artifact keeps only the first).
// Node identity therefore falls out of position, with no tag to decode. Do NOT pair
// by matrix content: several of these nodes are axis-aligned and agree to several
// decimals, so content-pairing would match the wrong node and read as a success.
//
// VALIDATION: MATRICES_TRACE_SABOTAGE=lerp interpolates rotation componentwise
//             instead of slerping — the defect this evaluator replaced.
//             =endpoints uses clamped Catmull-Rom tangents at track ends instead of
//             the engine's Kochanek-Bartels formulas — the subtler of the two, and
//             the one no property check can see.
//             =noprescale drops the sqrt(2) applied to the quaternion before the
//             matrix is built. All exit 1; a clean run exits 0.
//
// Exit: 0 reconciled · 1 a layer could not be reconciled, or coverage is too thin
//       · 77 no oracle artifact (absent)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';
import { evalRotation, evalValue, nodeMatrix, buildTangents } from '../js/track.js';
import { drawScene, flattenNodes } from '../js/scene.js';

const [oraclePath, dataDir, scriptPath] = process.argv.slice(2);
if (!oraclePath || !dataDir || !scriptPath) {
  console.error('usage: matrices-vs-trace.mjs <oracle-matrices.json> <data-dir> <script.txt>');
  process.exit(2);
}
for (const p of [oraclePath, dataDir, scriptPath]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.MATRICES_TRACE_SABOTAGE ?? '';
// THE ERROR IS RELATIVE, and it has to be. Rotation elements are bounded by 1 while
// translations here run to ~800, and apitrace prints about 7 significant digits — so
// a translation of -723.9492 carries a print resolution near 1e-4, and an absolute
// tolerance tight enough for rotation would be measuring the recorder's decimal
// formatting rather than the evaluator. Errors are divided by max(1, |engine value|):
// unchanged for rotation, scaled to a relative error for translation.
// 1e-5. The median residual is 3.12e-7 and the worst is 2.44e-6.
//
// This was 3e-5 for one commit, to accommodate a single frame at 1.15e-5 — the only
// recorded sample past the first key interval, and so the only one exercising an
// out-tangent. Following that lead found a real defect: FUN_00408b40 divides its time
// term by dtPrev and FUN_00408e40 by dtNext, and the rotation path was using dtPrev
// for both. The two coincide when keys are evenly spaced, which is why nothing caught
// it until a track with keys at 0/1500/3001/4000 was sampled in its second segment.
// Fixing it moved that frame to 2.44e-6 and left the median untouched, which is the
// shape a correct fix has.
//
// The MEDIAN is printed beside the worst so a regression in the well-behaved
// population cannot hide under the worst case's headroom — that is how the defect
// above became visible in the first place.
const TOL = 1e-5;
const MIN_LAYERS = 20;    // 6 frames x at least 4 scene layers; below this it proves little

const oracle = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!Array.isArray(oracle) || !oracle.length) {
  console.error(`${oraclePath}: no frames (absent)`);
  process.exit(77);
}

// The layer chain, from the script — the same ordering layers-vs-trace.mjs asserts.
const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const chain = script.parts[0].layers.map((l) => (l.kind === 'scene' ? l.scene : null));

// Scenes, by the name the script uses (which differs in case from the file on disk).
const byName = new Map();
for (const f of readdirSync(dataDir).filter((x) => /\.hjb$/i.test(x))) {
  byName.set(f.toLowerCase(), parseHjb(readFileSync(join(dataDir, f)), { source: f }));
}
const flatten = (scene) => {
  const out = [];
  (function walk(ns) { for (const n of ns) { out.push(n); walk(n.children); } })(scene.nodes);
  return out;
};

// Componentwise rotation, for the sabotage path only.
const lerpRot = (track, frame) => {
  const k = track.keys;
  let i = 0;
  while (i < k.length - 1 && k[i + 1].frame <= frame) i++;
  if (i >= k.length - 1) return Float32Array.from(k[k.length - 1].v);
  const a = k[i], b = k[i + 1];
  const u = (frame - a.frame) / (b.frame - a.frame);
  return Float32Array.of(...[0, 1, 2, 3].map((c) => a.v[c] * (1 - u) + b.v[c] * u));
};
// Clamped Catmull-Rom ends, i.e. the tangents the old reader derived at sample time.
const clampEnds = (track) => {
  buildTangents(track);
  const k = track.keys;
  if (k.length < 2 || track.kind === 'rot') return track;
  const n = k[0].v.length;
  for (let c = 0; c < n; c++) {
    k[0].out[c] = (k[1].v[c] - k[0].v[c]) * 0.5;
    k[k.length - 1].in[c] = (k[k.length - 1].v[c] - k[k.length - 2].v[c]) * 0.5;
  }
  return track;
};

const rotOf = SABOTAGE === 'lerp' ? lerpRot : evalRotation;
const valOf = (t, f) => evalValue(SABOTAGE === 'endpoints' ? clampEnds(t) : t, f);
const PRESCALE = SABOTAGE === 'noprescale' ? 1 / Math.SQRT2 : 1;   // cancels track.js's sqrt(2)

const ROT = [0, 1, 2, 4, 5, 6, 8, 9, 10];
const rel = (a, b) => Math.abs(a - b) / Math.max(1, Math.abs(b));
const worstElement = (mine, eng) => {
  let e = 0;
  for (const k of ROT) e = Math.max(e, rel(mine[k], eng[k]));
  for (let k = 12; k < 15; k++) e = Math.max(e, rel(mine[k], eng[k]));
  return e;
};

// The stream comes from scene.js ITSELF, through a recording stub in place of MiniGL,
// rather than from a walk reimplemented here. A gate that reimplements the thing it
// checks passes when the copy is right and the shipping code is wrong; this one
// exercises the module the port will use. The sabotage modes still bite because they
// perturb track.js, which scene.js calls.
const recorder = () => {
  const rec = [];
  return { rec, PROJECTION: 0, MODELVIEW: 1,
    matrixMode() {}, loadIdentity() {}, pushMatrix() {}, popMatrix() {},
    multMatrix(m) { rec.push(m); },
    enableTexture() {}, bindTexture() {}, texGenSphereMap() {}, color4() {},
    enableBlend() {}, blendFunc() {},
    material() {}, lightModelAmbient() {}, setLights() {}, enableLighting() {},
    drawMesh() {}, enableDepthTest() {}, depthMask() {} };
};

const evaluators = {
  evalRot: rotOf,
  evalVal: valOf,
  quat: (q) => (PRESCALE === 1 ? q : scaleQ(q)),
};

const residual = (scene, nodes, models, t) => {
  const gl = recorder();
  drawScene(gl, scene, t, { meshOf: () => null, evaluators });
  let e = 0;
  for (const [i, n] of nodes.entries()) {
    if (!models[i] || !gl.rec[i]) continue;
    // The target's recorded matrix is uninitialised in the engine (m[0] = 0) and
    // nothing is drawn under it; its SLOT is checked by position, not its value.
    if (n.kind === 'target') continue;
    e = Math.max(e, worstElement(gl.rec[i], models[i]));
  }
  return e;
};
const scaleQ = (q) => Float32Array.of(q[0] * PRESCALE, q[1] * PRESCALE, q[2] * PRESCALE, q[3] * PRESCALE);

const fit = (scene, nodes, models, maxFrame) => {
  let best = { t: 0, e: Infinity };
  for (let t = 0; t <= maxFrame; t += 1) { const e = residual(scene, nodes, models, t); if (e < best.e) best = { t, e }; }
  for (let t = Math.max(0, best.t - 1.5); t <= best.t + 1.5; t += 0.005) {
    const e = residual(scene, nodes, models, t); if (e < best.e) best = { t, e };
  }
  return best;
};

const fail = [];
let layersChecked = 0, worst = 0, tLo = Infinity, tHi = -Infinity;
const residuals = [];

for (const f of oracle) {
  for (const [li, sceneName] of chain.entries()) {
    if (!sceneName) continue;
    const scene = byName.get(sceneName.toLowerCase());
    const layer = f.layers?.[li];
    if (!scene || !layer?.models?.length) continue;
    const nodes = flattenNodes(scene);
    if (layer.models.length !== nodes.length) {
      fail.push(`frame ${f.frame} layer ${li} (${sceneName}): ${layer.models.length} matrices for ${nodes.length} nodes`);
      continue;
    }
    const best = fit(scene, nodes, layer.models, scene.nframes);
    layersChecked++;
    worst = Math.max(worst, best.e); residuals.push(best.e);
    tLo = Math.min(tLo, best.t); tHi = Math.max(tHi, best.t);
    if (best.e > TOL) {
      fail.push(`frame ${f.frame} layer ${li} (${sceneName}): no show time reconciles it — ` +
                `best residual ${best.e.toExponential(2)} at t=${best.t.toFixed(2)}`);
    }
  }
}

const median = residuals.length
  ? residuals.slice().sort((a, b) => a - b)[residuals.length >> 1] : 0;
console.log(`matrices-vs-trace: ${layersChecked} scene layer(s) over ${oracle.length} recorded frame(s)`);
if (layersChecked) {
  console.log(`  show frames covered      ${tLo.toFixed(1)} .. ${tHi.toFixed(1)}`);
  console.log(`  median residual          ${median.toExponential(2)}`);
  console.log(`  worst element residual   ${worst.toExponential(2)}  (tolerance ${TOL})`);
}

if (layersChecked < MIN_LAYERS) {
  console.error(`FAIL precondition: ${layersChecked} layer(s) reconciled, expected >= ${MIN_LAYERS}`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} layer(s) unreconciled`);
  for (const m of fail.slice(0, 15)) console.error('  ' + m);
  if (fail.length > 15) console.error(`  … and ${fail.length - 15} more`);
  process.exit(1);
}
console.log('  one show time per layer reconciles every node in it, to float32 noise');
process.exit(0);
