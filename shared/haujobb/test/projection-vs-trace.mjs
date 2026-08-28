#!/usr/bin/env node
// projection-vs-trace.mjs — the frustum an effect builds, against the one it built.
//
//   node projection-vs-trace.mjs <oracle-projection.json> <script.txt> <scene-dir>
//
// MODE:       CHECK — exits 1 when the port's frustum is not the recorded one.
// OBSERVABLE: the sixteen elements of the effect layer's projection matrix, and which
//             layer of the chain emitted it.
// UNITS:      matrix elements (the fov behind them is degrees, near/far world units).
//
// WHAT WENT WRONG, because this gate exists to keep it from coming back. The port
// drew its tunnel with fovY 45 and far 10000 for the whole campaign. Both numbers are
// real and both were read off a real recorded matrix — THE WRONG ONE. 45/10000 is the
// FRAME HEAD's frustum, which the dump prints a few calls after the tunnel's. The
// tunnel's own matrix says 85 degrees and far 80000.
//
// Nothing could see it. `WINEDEBUG=+opengl` prints a matrix argument as a POINTER, so
// every gate built on the cheap recorder is blind to every frustum in the show, and
// `camera-vs-trace` — which does read the apitrace — pairs a projection with the view
// matrix that follows it, so it only ever sees the five SCENE cameras. The two frusta
// with no view matrix, the head's and each effect's, were dropped on the floor by
// both. The cost was 45 degrees where 85 belonged, which spread the stars across rows
// the original leaves black, and a far plane eight times too near, which clipped 44 of
// the 60 visible rings.
//
// WHY p3 IS THE FIELD OF VIEW, stated as evidence rather than as a reading:
//   - the recorded tunnel matrix has m5 = 1.091308501069271, and cot(42.5 deg) is
//     1.091308501069 — 85.000000 degrees, not a fitted number;
//   - Genoaux's script says `[addeffect] tunnel Star.jpg 0 90 85`;
//   - across the corpus p3 is 85, 100 (Elements' tunnel), 90 (Liquid) and 0 on every
//     render2texture, which draws a fullscreen quad and builds no frustum at all;
//   - `FUN_00404650` passes a caller-supplied value as gluPerspective's first
//     argument rather than a literal (drawers.c).
// This gate asserts the first two against each other, which is the pair that can be
// checked from committed evidence.
//
// THE EFFECT IS FOUND BY STRUCTURE, NOT BY ITS VALUE. An effect leaves the scene
// camera out: it multiplies its perspective onto MODELVIEW with PROJECTION left
// identity, and no view matrix follows. That is what selects the entry here — picking
// the entry whose fov is already 85 would be asking the recording whether it agrees
// with itself.
//
// IT ALSO CHECKS THE SCENE CAMERAS' ASPECT, which is a second frustum defect with the
// same shape. `FUN_00410e90` passes a LITERAL double to gluPerspective —
// 0x3ff46e46e46e46e4 = 1.2769230769230768 — so the scene camera's aspect is a constant
// in the binary, not the viewport's. Every recorded scene camera carries it, at both
// the 512x256 render-texture viewport and the 632x453 window, while the head and the
// tunnel use the viewport's own 1.395143. The port passed `vp.w / vp.h` and rendered
// every scene 9.3% wide; correcting it moved mean |diff| against the original from
// 13.84 to 7.12 and pixels-within-8 from 63.6% to 77.4%. `camera-vs-trace` reads the
// same dump and could not see it: it checks the view basis and the eye, and the aspect
// is in the matrix beside them.
//
// VALIDATION: PROJECTION_TRACE_SABOTAGE=headfov takes the frame head's field of view
//             instead of the script's p3 — the exact defect. =headfar takes the head's
//             far plane. =flataspect builds at aspect 1. =firstfrustum drops the
//             MODELVIEW/no-view discrimination and takes the first recorded entry.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 the frustum is reproduced · 1 it is not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { evalValue } from '../js/track.js';
import { perspective, CAMERA_ASPECT } from '../js/scene.js';
import { parseScript } from '../js/script.js';
import { TUNNEL } from '../js/effects.js';

const [oraclePath, scriptPath, sceneDir] = process.argv.slice(2);
if (!oraclePath || !scriptPath || !sceneDir) {
  console.error('usage: projection-vs-trace.mjs <oracle-projection.json> <script.txt> <scene-dir>');
  process.exit(2);
}
if (!existsSync(sceneDir)) { console.error(`no ${sceneDir} (absent)`); process.exit(77); }
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }
if (!existsSync(scriptPath)) { console.error(`no ${scriptPath} (absent)`); process.exit(77); }

const SABOTAGE = process.env.PROJECTION_TRACE_SABOTAGE ?? '';
const TOL = 1e-6;

const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.entries?.length) { console.error(`${oraclePath}: no frusta (absent)`); process.exit(77); }

const head = o.entries.find((e) => e.layer === 'head' || e.layers?.includes('head'));
// An effect's frustum: onto MODELVIEW, with no view matrix after it.
const effects = o.entries.filter((e) => e.modes?.includes('MODELVIEW') && !e.view);
let recorded = effects[0];
if (SABOTAGE === 'firstfrustum') recorded = o.entries[0];

const fail = [];
if (!head) fail.push('the recording has no frame-head frustum, so nothing distinguishes one');
if (!recorded) { console.error('FAIL: no effect frustum in the recording (MODELVIEW, no view)'); process.exit(1); }
if (effects.length !== 1) fail.push(`${effects.length} effect frusta in the recording, expected 1`);

// The layer the recording says it came from, matched against the script's own chain.
const script = parseScript(readFileSync(scriptPath, 'utf8'), { source: scriptPath.split('/').pop() });
const layerIndex = recorded.layers?.[0];
const chains = script.parts.map((p) => p.layers);
const hit = chains.find((ls) => ls[layerIndex]?.kind === 'effect');
const effect = hit?.[layerIndex];
if (!effect) {
  fail.push(`no part has an effect at chain position ${layerIndex}, where the recording puts one`);
} else if (effect.name.toLowerCase() !== 'tunnel') {
  fail.push(`chain position ${layerIndex} is "${effect.name}", the recording's frustum is a tunnel's`);
}

let fov = effect?.fov;
let far = TUNNEL.far;
let aspect = recorded.aspect;
if (SABOTAGE === 'headfov') fov = head?.fov;
if (SABOTAGE === 'headfar') far = head?.far;
if (SABOTAGE === 'flataspect') aspect = 1;

if (!Number.isFinite(fov)) fail.push('the script gives the effect no field of view');

const built = Number.isFinite(fov) ? perspective(fov, aspect, TUNNEL.near, far) : null;
let worst = Infinity;
if (built) {
  worst = 0;
  for (let i = 0; i < 16; i++) worst = Math.max(worst, Math.abs(built[i] - recorded.m[i]));
  if (worst > TOL) fail.push(`the built frustum is not the recorded one — worst element differs by ${worst.toExponential(3)}`);
}

// THE SCENE CAMERAS. Every frustum with a view matrix after it is one, and each must
// carry the binary's constant aspect rather than anything derived from its viewport —
// which the recording makes checkable because the same constant appears at TWO
// different viewports (512x256 and 632x453).
const scenes = o.entries.filter((e) => e.view);
let wantAspect = CAMERA_ASPECT;
if (SABOTAGE === 'viewportaspect') wantAspect = head?.aspect;
if (!scenes.length) fail.push('the recording has no scene cameras, so their aspect is unchecked');
for (const e of scenes) {
  if (Math.abs(e.aspect - wantAspect) > 1e-6) {
    fail.push(`scene camera at layer ${e.layers.join('/')} has aspect ${e.aspect.toFixed(9)}, the port builds ${wantAspect?.toFixed(9)}`);
  }
}
// Vacuous if the constant happens to equal the viewport's — say so rather than pass.
const viewports = [...new Set(scenes.flatMap((e) => e.viewports))];
if (head && Math.abs(head.aspect - CAMERA_ASPECT) < 1e-6) {
  fail.push('the camera constant equals the viewport aspect in this recording, so this check is vacuous');
}

// AND THEIR FIELD OF VIEW, which nothing checked. `camera-vs-trace` says outright that
// it checks the projection "only for its shape"; it verifies the view basis and the
// eye, and the fov sits in the matrix beside them. The engine samples the camera
// node's fov TRACK and converts it as `fov * 360 / PI` — an odd factor, easy to write
// as 180/PI, and wrong by exactly 2x if you do. Genoaux's five scene cameras hold one
// constant key each, so the recording pins five independent values at once and the
// conversion has nowhere to hide.
const FOV_TOL = 1e-3;
const sceneFovAt = (file, frame) => {
  const path = `${sceneDir}/${file}`;
  if (!existsSync(path)) return null;
  const sc = parseHjb(new Uint8Array(readFileSync(path)), { source: file });
  const nodes = []; (function walk(ns) { for (const n of ns) { nodes.push(n); walk(n.children); } })(sc.nodes);
  const cam = nodes.find((n) => n.kind === 'camera');
  if (!cam) return null;
  const raw = evalValue(cam.fov, frame)?.[0] ?? 0.8;
  if (SABOTAGE === 'fovdegrees') return raw;
  if (SABOTAGE === 'fovradians') return raw * 180 / Math.PI;
  return raw * 360 / Math.PI;
};
// The scene files named at the chain positions the recording puts each camera at.
const chain = chains.find((ls) => ls.length > Math.max(...scenes.flatMap((e) => e.layers))) ?? chains[0];
let fovChecked = 0;
for (const e of scenes) {
  for (const li of e.layers) {
    const link = chain?.[li];
    if (!link || link.kind !== 'scene') { fail.push(`chain position ${li} is not a scene, but the recording has a scene camera there`); continue; }
    const real = script.textures ? link.scene : link.scene;
    // The archive's real casing; the script asks for .hjb and the files are .HJB.
    const got = sceneFovAt(real.replace(/\.hjb$/i, '.HJB'), 0);
    if (got == null) { fail.push(`${real}: no camera to take a field of view from`); continue; }
    fovChecked += 1;
    if (Math.abs(got - e.fov) > FOV_TOL) {
      fail.push(`${real} at layer ${li}: the camera's fov track gives ${got.toFixed(5)}, the recording ${e.fov.toFixed(5)}`);
    }
  }
}
if (!fovChecked) fail.push('no scene camera fov could be checked');

// The head's frustum must be a DIFFERENT one. If they ever coincide this gate cannot
// tell a port that read the right matrix from one that read the head's, and it should
// say so rather than pass.
if (head && Math.abs(head.far - TUNNEL.far) < 1e-6 && Math.abs(head.fov - (effect?.fov ?? 0)) < 1e-6) {
  fail.push('the head and effect frusta are identical, so this gate cannot distinguish them');
}

console.log(`projection-vs-trace: ${o.distinct} distinct frustum(s) over ${o.frames} frame(s) of ${o.source}`);
console.log(`  frame head            fov ${head?.fov?.toFixed(4)}  near ${head?.near}  far ${head?.far}`);
console.log(`  effect at layer ${layerIndex}     fov ${recorded.fov.toFixed(4)}  near ${recorded.near}  far ${recorded.far}  (on ${recorded.modes.join('/')}, no view)`);
console.log(`  script says           ${effect?.name} p3 = ${effect?.fov}`);
console.log(`  worst element         ${worst.toExponential(3)}  (tolerance ${TOL.toExponential(0)})`);
console.log(`  scene fovs            ${fovChecked} checked against the .HJB camera tracks, tolerance ${FOV_TOL}`);
console.log(`  scene cameras         ${scenes.length}, aspect ${scenes[0]?.aspect.toFixed(9)} at viewport(s) ${viewports.join(', ')}  (head's is ${head?.aspect.toFixed(6)})`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail) console.error('  ' + m);
  process.exit(1);
}
console.log("  the script's own p3, at the chain position the recording names, rebuilds the recorded matrix,");
console.log("  and every scene camera carries the binary's constant aspect at two different viewports");
process.exit(0);
