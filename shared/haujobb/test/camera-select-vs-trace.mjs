#!/usr/bin/env node
// camera-select-vs-trace.mjs — the ORIGINAL's own eye says which camera it used.
//
//   node camera-select-vs-trace.mjs <oracle-camera-select.json> <script.txt> <data-dir>
//
// MODE:       CHECK — exits 1 when the camera this port selects is not the camera the
//             original selected at the same pinned instant.
// OBSERVABLE: the eye position of every scene camera setup in the recording, as the
//             negation of the `glTranslated` that closes the engine's view matrix.
// UNITS:      world units, compared to 1e-2.
//
// THE HOLE THIS FILLS. `camera-select` checks the RULE against the script and the
// `.HJB` — that the scripted name resolves to a camera and that different names give
// different views. It cannot check that the rule is the ORIGINAL's, because it never
// looks at the original. This does: `tools/winebox/bassstub` makes the show clock an
// input, so `morning.exe` can be recorded AT 80.5 s and asked, in its own GL calls,
// which camera it aimed from.
//
//     recorded at HJB_POS_MS=80500, 1,252 of 1,347 setups:  eye = (78.914, 139.215, 0)
//     Station.hjb Camera02, which the [part] at 80.402-81.798 s names:  identical
//     Station.hjb Camera01, which this port used to pick:  (-138.31, -135.12, 213.40)
//
// WHICH SETUP IS THE PINNED ONE — an ordering question, and picking wrong makes the
// gate lie. It is NOT the most numerous eye: the 83.5 s recording creeps across an
// ANIMATED camera and its 1,954 setups come back 1,841 distinct, every count 1. Nor is
// it the first: both recordings open with two frames of PART 0 (Shadow, Clock, Poem)
// before the engine's part index catches up with the pinned position. It is the first
// eye that lies on ANY camera of the scene the pinned part draws — the preamble's
// eyes belong to other scenes and fall out on their own, and the creep has not started
// yet at that point.
//
// IDENTITY, NOT A FRAME FIT — and that is a deliberate choice, not a weakening. The
// recorder's tick must CREEP (the frame loop spins until the millisecond changes, so a
// frozen clock renders two frames and stops), so the instant a given setup was drawn at
// is not exactly the pinned one. Fitting a frame would therefore be fitting the clock,
// which `scene-clock` already owns. Instead the recorded eye is required to lie ON the
// scripted camera's position track somewhere in its authored range, and on NO OTHER
// camera of that scene anywhere in theirs. That is a statement about WHICH camera,
// which is what this gate is for, and it is decidable without knowing the frame.
//
// THE SEPARATION IS ASSERTED, NOT ASSUMED. If a second camera of the same scene also
// passed through the recorded eye, the recording could not tell them apart and the gate
// would be passing on a coincidence; it exits 77 rather than claim a result.
//
// THE CREEP IS EVIDENCE, NOT NOISE. Past the pinned instant the show walks into the
// next part, and the recording's remaining eyes stop lying on the pinned camera's track
// altogether — the original changing shot, which is the reported defect stated as a
// measurement: "at ~80 seconds we keep seeing the 3d scene from the same camera, while
// in the reference it switches cameras."
//
// VALIDATION: CAMERA_SELECT_TRACE_SABOTAGE=first ignores the scripted name and takes
//             the first camera in the scene, which is the shipped defect. =default
//             takes the scene's load-time default (the LAST camera). =exact matches the
//             name by equality instead of substring, which resolves nothing because
//             `.HJB` stores "Camera02 (4C7A290)". All exit 1; a clean run exits 0.
//
// Exit: 0 the original's camera is reproduced · 1 it is not · 77 no artifact, or the
//       recording cannot separate the scene's cameras
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';
import { evalValue } from '../js/track.js';
import { flattenNodes, pickCamera } from '../js/scene.js';
import { partStart } from '../js/show.js';

const [oraclePath, scriptPath, dataDir] = process.argv.slice(2);
if (!oraclePath || !scriptPath || !dataDir) {
  console.error('usage: camera-select-vs-trace.mjs <oracle-camera-select.json> <script.txt> <data-dir>');
  process.exit(2);
}
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }
for (const p of [scriptPath, dataDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.CAMERA_SELECT_TRACE_SABOTAGE ?? '';
const TOL = 1e-2;
const oracle = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!oracle?.runs?.length) { console.error(`${oraclePath}: no runs (absent)`); process.exit(77); }

const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const files = readdirSync(dataDir);
const sceneOf = (n) => {
  const f = files.find((x) => x.toLowerCase() === String(n).toLowerCase());
  return f ? parseHjb(new Uint8Array(readFileSync(`${dataDir}/${f}`)), { source: n }) : null;
};

function resolve(scene, wanted) {
  const nodes = flattenNodes(scene);
  const cams = nodes.filter((n) => n.kind === 'camera');
  const name = String(wanted ?? '').trim();
  if (SABOTAGE === 'first') return cams[0] ?? null;
  if (SABOTAGE === 'default') return cams[cams.length - 1] ?? null;
  if (SABOTAGE === 'exact') return nodes.find((n) => String(n.name) === name) ?? cams[cams.length - 1] ?? null;
  return pickCamera(scene, name);
}

/** Does this node's position track pass within TOL of `eye` at any authored frame? */
const onTrack = (node, eye, nframes) => {
  if (!node?.pos) return false;
  for (let f = 0; f <= nframes; f++) {
    const p = evalValue(node.pos, f);
    if (Math.abs(p[0] - eye[0]) < TOL && Math.abs(p[1] - eye[1]) < TOL && Math.abs(p[2] - eye[2]) < TOL) return true;
  }
  return false;
};

const fail = [];
let runs = 0, switched = 0;

for (const run of oracle.runs) {
  if (!run.entries?.length) continue;
  const i = script.parts.findIndex((p) => p.endMs > run.posMs);
  if (i < 0) { fail.push(`pos ${run.posMs} ms is past the end of the show`); continue; }
  const part = script.parts[i];
  const layer = (part.layers ?? []).find((l) => l.kind === 'scene');
  const scene = sceneOf(part.scene);
  if (!scene || !layer) { console.error(`${part.scene} not readable (absent)`); process.exit(77); }
  const cams = flattenNodes(scene).filter((n) => n.kind === 'camera');
  if (cams.length < 2) {
    console.error(`pos ${run.posMs} ms draws ${part.scene}, which has ${cams.length} camera — nothing to select (absent)`);
    process.exit(77);
  }
  runs++;
  const chosen = resolve(scene, layer.camera);
  const N = scene.nframes ?? 0;
  const ordered = [...run.entries].sort((a, b) => a.first - b.first);
  const camsOn = (eye) => cams.filter((c) => onTrack(c, eye, N));

  // The pinned setup: the first recorded eye belonging to THIS scene at all.
  const pinned = ordered.find((e) => camsOn(e.eye).length > 0);
  if (!pinned) {
    console.error(`pos ${run.posMs} ms: no recorded eye lies on any camera of ${part.scene} (absent)`);
    process.exit(77);
  }
  const passers = camsOn(pinned.eye);
  // SEPARATION: if two of the scene's cameras both pass through it, the recording
  // cannot say which was used and no verdict is available.
  if (passers.length > 1) {
    console.error(`pos ${run.posMs} ms: ${passers.length} of ${part.scene}'s cameras pass through the recorded eye, so it cannot separate them (absent)`);
    process.exit(77);
  }

  const eye = pinned.eye.map((v) => v.toFixed(3)).join(', ');
  if (!chosen) {
    fail.push(`pos ${run.posMs} ms ${part.scene} "${layer.camera}": resolved no camera; the original was at (${eye})`);
  } else if (passers[0] !== chosen) {
    fail.push(`pos ${run.posMs} ms ${part.scene} "${layer.camera}": the original's eye (${eye}) is on ${passers[0].name}, but this port selected ${chosen.name}`);
  }

  // THE SHOT CHANGES. Past the pinned instant the clock creeps on, and later eyes of
  // this same scene should land on a DIFFERENT camera — the original changing shot.
  const others = new Set();
  for (const e of ordered) for (const c of camsOn(e.eye)) if (c !== passers[0]) others.add(c.name);
  if (others.size) switched++;
  console.log(`  pos ${String(run.posMs).padStart(6)} ms  part ${String(i).padStart(2)} [${(partStart(script.parts, i) / 1000).toFixed(3)}..${(part.endMs / 1000).toFixed(3)}] ${part.scene} "${layer.camera}"`
    + ` -> port ${chosen?.name ?? 'NONE'} | original (${eye}) = ${passers[0].name} x${pinned.count}`
    + (others.size ? ` | creeps on to ${[...others].join(', ')}` : ''));
}

if (!runs) { console.error(`${oraclePath}: no usable run (absent)`); process.exit(77); }
console.log(`camera-select-vs-trace: ${runs} pinned instant(s), ${switched} showing the original leaving the pinned camera`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} problem(s)`);
  for (const m of fail) console.error('  ' + m);
  process.exit(1);
}
console.log('  the original aimed from the camera its [part] names, and so does this port');
process.exit(0);
