#!/usr/bin/env node
// lighting-vs-trace.mjs — the scene's omni nodes ARE the engine's lights.
//
//   node lighting-vs-trace.mjs <oracle-lighting.json> <data-dir> <script.txt>
//
// MODE:       CHECK — exits 1 when this port's lighting is not the original's.
// OBSERVABLE: the material diffuse, whether a layer is lit, and every light's
//             position, diffuse colour and attenuation.
// UNITS:      colour in 0..1; positions in world units.
//
// THE RULE. Every layer gets `glMaterialfv(GL_FRONT, GL_DIFFUSE, {0.8, 0.8, 0.8, 1})`
// and nothing else, so ambient and specular stay at GL's own defaults. GL_LIGHTING is
// enabled for a layer if and only if its scene contains an `omni` node. Each omni
// becomes a POSITIONAL light at its animated world position, with the omni's own
// colour as GL_DIFFUSE and constant/linear/quadratic attenuation 1/0/0 — that is, no
// falloff with distance at all.
//
// THE OMNI'S COLOUR IS THREE FLOAT BIT PATTERNS. The `.HJB` record stores them as u32:
// `1065353216` is `0x3F800000`, which is 1.0f. Genoaux's single omni decodes to
// (1, 1, 1) and the recording's GL_DIFFUSE is {1, 1, 1, 1}. Reading them as integers
// gives a light a billion units bright, which is why this is stated rather than left
// to a reader to notice.
//
// WHY IT NEEDED A VIEWER TO FIND IT. `glMaterialfv` and `glLightfv` take their values
// through a POINTER, and `WINEDEBUG=+opengl` prints a pointer as a hex address — so
// the entire lighting state is invisible to the cheap recorder, exactly as the camera
// is. The port ran every scene unlit for the whole campaign behind green gates, and it
// was reported as "the 3d object is completely unlit while in the original it is lit".
// This gate exists because apitrace can see what +opengl cannot.
//
// LIT SCENES NEED NORMALS. A caller that computes normals only for sphere-mapped
// materials will light nothing; the page must supply them for any mesh in a lit scene.
//
// VALIDATION: LIGHTING_TRACE_SABOTAGE=nolights never lights anything, which is the
//             shipped defect. =allscenes lights every scene whether or not it has an
//             omni. =intcolor reads the omni words as integers instead of float bit
//             patterns. =falloff uses quadratic attenuation instead of none.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 the lighting matches · 1 it does not · 77 inputs absent
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';
import { sceneLights, sceneIsLit, omniColor, MATERIAL_DIFFUSE } from '../js/scene.js';

const [oraclePath, dataDir, scriptPath] = process.argv.slice(2);
if (!oraclePath || !dataDir || !scriptPath) {
  console.error('usage: lighting-vs-trace.mjs <oracle-lighting.json> <data-dir> <script.txt>');
  process.exit(2);
}
for (const p of [oraclePath, dataDir, scriptPath]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.LIGHTING_TRACE_SABOTAGE ?? '';
const TOL = 1e-3;
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.entries?.length) { console.error(`${oraclePath}: no layers (absent)`); process.exit(77); }

const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const files = readdirSync(dataDir);
const find = (n) => files.find((f) => f.toLowerCase() === String(n).toLowerCase());

// Every light this production can produce, from the files.
const mine = [];
let litScenes = 0;
for (const name of script.scenes) {
  const f = find(name);
  if (!f) { console.error(`${name} not in ${dataDir} (absent)`); process.exit(77); }
  const scene = parseHjb(new Uint8Array(readFileSync(`${dataDir}/${f}`)), { source: name });
  const lit = SABOTAGE === 'allscenes' ? true : SABOTAGE === 'nolights' ? false : sceneIsLit(scene);
  if (lit) litScenes++;
  for (const l of sceneLights(scene, 0)) {
    let diffuse = l.diffuse;
    if (SABOTAGE === 'intcolor') {
      const n = scene.nodes.find((x) => x.kind === 'omni');
      diffuse = n ? (n.words ?? []).slice(0, 3) : diffuse;
      void omniColor;
    }
    mine.push({ scene: name, pos: l.pos, diffuse, attenuation: SABOTAGE === 'falloff' ? [1, 0, 1] : [1, 0, 0] });
  }
}

const fail = [];
const near = (a, b) => a != null && b != null && Math.abs(a - b) <= TOL;

// --- 1. the material, on every recorded layer
for (const [i, e] of o.entries.entries()) {
  const d = e.materialDiffuse ?? [];
  for (const k of [0, 1, 2]) {
    if (!near(d[k], MATERIAL_DIFFUSE[k])) fail.push(`layer state ${i}: material diffuse[${k}] is ${d[k]}, expected ${MATERIAL_DIFFUSE[k]}`);
  }
}

// --- 2. every recorded light must be one of this production's omnis, and vice versa
const recLights = o.entries.flatMap((e) => e.lights.filter(Boolean).map((l) => ({ ...l, count: e.count })));
const matched = new Set();
for (const r of recLights) {
  const hit = mine.findIndex((m) => [0, 1, 2].every((k) => near(m.pos[k], r.position?.[k])));
  if (hit < 0) {
    fail.push(`the recording lights (${(r.position ?? []).slice(0, 3).map((v) => v.toFixed(4)).join(', ')}), which is no omni in this production`);
    continue;
  }
  matched.add(hit);
  const m = mine[hit];
  for (const k of [0, 1, 2]) {
    if (!near(m.diffuse[k], r.diffuse?.[k])) fail.push(`${m.scene}: light diffuse[${k}] is ${m.diffuse[k]}, the recording has ${r.diffuse?.[k]}`);
  }
  const att = [r.GL_CONSTANT_ATTENUATION, r.GL_LINEAR_ATTENUATION, r.GL_QUADRATIC_ATTENUATION];
  for (const [k, want] of m.attenuation.entries()) {
    if (att[k] !== undefined && !near(att[k], want)) fail.push(`${m.scene}: attenuation[${k}] is ${want}, the recording has ${att[k]}`);
  }
  if (r.position?.[3] !== 1) fail.push(`${m.scene}: the recorded light is not positional (w = ${r.position?.[3]})`);
}

// --- 3. lit and unlit layers both occur, and lighting tracks whether a scene has an omni
const litStates = o.entries.filter((e) => e.lighting === true);
const unlitStates = o.entries.filter((e) => e.lighting === false);
if (!litStates.length) fail.push('the recording never enables GL_LIGHTING — this gate has nothing to check');
if (!unlitStates.length) fail.push('the recording never disables GL_LIGHTING, so "lit only when the scene has an omni" is untestable here');
for (const e of litStates) if (!e.lights.filter(Boolean).length) fail.push('a lit layer state carries no light');
for (const e of unlitStates) if (e.lights.filter(Boolean).length) fail.push('an unlit layer state carries a light');
if (litScenes === 0 && litStates.length) fail.push('the recording lights a layer, but no scene in this production has an omni');
if (litScenes > 0 && !litStates.length) fail.push(`${litScenes} scene(s) have an omni, but the recording never enables lighting`);
// The load-bearing one: lighting is per SCENE, so the port's split has to agree with
// the recording's. Claiming every scene is lit predicts no unlit layer at all, and the
// recording is full of them — that is what `allscenes` gets wrong, and asserting only
// "some layer is lit" cannot see it.
const allLit = litScenes === script.scenes.length;
const noneLit = litScenes === 0;
if (allLit && unlitStates.length) {
  fail.push(`this port lights all ${litScenes} scene(s), which predicts no unlit layer — the recording has ${unlitStates.length} distinct unlit layer state(s)`);
}
if (noneLit && litStates.length) {
  fail.push(`this port lights no scene, which predicts no lit layer — the recording has ${litStates.length} distinct lit layer state(s)`);
}
// Shade model follows lighting, which is how the engine distinguishes the two paths.
for (const e of litStates) if (e.shadeModel && e.shadeModel !== 'GL_SMOOTH') fail.push(`a lit layer shades ${e.shadeModel}, expected GL_SMOOTH`);

console.log(`lighting-vs-trace: ${o.observed} recorded layer state(s), ${o.distinct} distinct, ${o.litLayers} lit`);
console.log(`  omnis in this production  ${mine.length} across ${litScenes} lit scene(s)`);
console.log(`  recorded lights matched   ${matched.size}/${mine.length}`);

if (!recLights.length) { console.error('FAIL precondition: the recording carries no light at all'); process.exit(1); }
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 10)) console.error('  ' + m);
  if (fail.length > 10) console.error(`  … and ${fail.length - 10} more`);
  process.exit(1);
}
console.log('  every recorded light is an omni at its own position, with its own colour and no falloff');
process.exit(0);
