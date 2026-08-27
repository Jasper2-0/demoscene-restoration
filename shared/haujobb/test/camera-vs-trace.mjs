#!/usr/bin/env node
// camera-vs-trace.mjs — the camera's UP axis is world Z, and the original says so.
//
//   node camera-vs-trace.mjs <oracle-camera.json>
//
// MODE:       CHECK — exits 1 when this port's look-at does not reproduce the
//             original's own view basis.
// OBSERVABLE: the 3x3 rotation of every distinct recorded view matrix.
// UNITS:      basis vectors; compared componentwise to 1e-3.
//
// THE HOLE THIS FILLS. The engine puts BOTH the projection and the view on
// GL_PROJECTION, and `WINEDEBUG=+opengl` prints a matrix argument as a POINTER — so
// the camera is invisible to the cheap recorder, and for the whole campaign NOTHING
// checked it. `matrices-vs-trace` checks NODE transforms, which are a different call.
// The port's up vector was world Y throughout, rolling every camera in both
// productions about its own view axis, and it took a viewer to see it: "some objects
// and overlays are in the wrong position, looks like they're rotated 90 degrees
// counter clockwise". `.HJB` is a 3ds Max export and Max is Z-up.
//
// NO FRAME FITTING, WHICH IS WHY THIS IS CHEAP AND EXACT. The recording gives the
// camera directly: the translation is minus the eye, and the rotation's third row is
// minus the forward axis. So eye and centre can be READ OUT rather than searched for,
// and the only thing under test is what this port does with them — which is precisely
// the up convention. A gate that had to fit a time phase first could not have been
// this direct.
//
// WHAT IS AND IS NOT CHECKED. The rotation is checked in full, against every distinct
// recorded camera. The PROJECTION is checked only for its shape — the fov comes from
// an animated track this gate deliberately does not evaluate, because doing so would
// require the frame fit this gate exists to avoid.
//
// VALIDATION: CAMERA_TRACE_SABOTAGE=yup uses world Y as up, which is the shipped
//             defect. =negup flips the up axis. =noortho skips gluLookAt's
//             re-orthogonalisation of up against forward, which is invisible for a
//             level shot and wrong for a tilted one — the recording contains both.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 the basis matches · 1 it does not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { lookAt } from '../js/scene.js';

const oraclePath = process.argv[2];
if (!oraclePath) { console.error('usage: camera-vs-trace.mjs <oracle-camera.json>'); process.exit(2); }
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }

const SABOTAGE = process.env.CAMERA_TRACE_SABOTAGE ?? '';
const TOL = 1e-3;
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.entries?.length) { console.error(`${oraclePath}: no cameras (absent)`); process.exit(77); }

const UP = SABOTAGE === 'yup' ? [0, 1, 0] : SABOTAGE === 'negup' ? [0, 0, -1] : [0, 0, 1];

const fail = [];
let worst = 0, checked = 0;

for (const [i, e] of o.entries.entries()) {
  const V = e.view, t = e.translate;
  if (!V || V.length !== 16 || !t) { fail.push(`entry ${i}: incomplete`); continue; }
  // Rows of the rotation are the basis: 0 right, 1 up, 2 -forward.
  const right = [V[0], V[4], V[8]];
  const up = [V[1], V[5], V[9]];
  const fwd = [-V[2], -V[6], -V[10]];
  const eye = [-t[0], -t[1], -t[2]];
  const center = [eye[0] + fwd[0], eye[1] + fwd[1], eye[2] + fwd[2]];

  // The recording's own basis must be right-handed and orthonormal, or this gate's
  // reading of it is wrong and nothing below means anything.
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (const [n, v] of [['right', right], ['up', up], ['forward', fwd]]) {
    if (Math.abs(Math.hypot(...v) - 1) > 5e-3) fail.push(`entry ${i}: recorded ${n} is not unit length (${Math.hypot(...v).toFixed(4)})`);
  }
  if (Math.abs(dot(right, up)) > 5e-3) fail.push(`entry ${i}: recorded right and up are not perpendicular`);

  // And the load-bearing property, stated on the RECORDING independently of the port:
  // up is world Z, not world Y.
  if (Math.abs(up[2]) < Math.abs(up[1])) {
    fail.push(`entry ${i}: the recorded up (${up.map((v) => v.toFixed(4)).join(', ')}) leans on Y, not Z — this gate's premise is wrong`);
  }

  let M = lookAt(eye, center, UP);
  if (SABOTAGE === 'noortho') {
    // Use the raw up as the basis' second row instead of re-orthogonalising it.
    M = Float32Array.from(M);
    M[1] = UP[0]; M[5] = UP[1]; M[9] = UP[2];
  }
  for (let k = 0; k < 12; k++) {
    if (k % 4 === 3) continue;                 // the homogeneous row
    const d = Math.abs(M[k] - V[k]);
    if (d > worst) worst = d;
    if (d > TOL) fail.push(`entry ${i}: view[${k}] is ${M[k].toFixed(6)}, the recording has ${V[k].toFixed(6)}`);
  }
  // The projection's shape: a gluPerspective has zeroes off the diagonal and -1 at [11].
  const P = e.projection;
  if (P && P.length === 16) {
    if (Math.abs(P[11] + 1) > TOL) fail.push(`entry ${i}: projection[11] is ${P[11]}, expected -1 for a perspective`);
    for (const k of [1, 2, 4, 6, 8, 9, 12, 13]) {
      if (Math.abs(P[k]) > TOL) fail.push(`entry ${i}: projection[${k}] is ${P[k]}, expected 0`);
    }
  }
  checked++;
}

console.log(`camera-vs-trace: ${o.observed} recorded setup(s), ${o.distinct} distinct, ${checked} checked`);
console.log(`  up axis under test        (${UP.join(', ')})`);
console.log(`  worst basis element error ${worst.toExponential(3)}  (tolerance ${TOL})`);

if (o.distinct < 3) { console.error(`FAIL precondition: ${o.distinct} distinct camera(s), too few — a level shot alone cannot tell Y-up from a roll`); process.exit(1); }
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 10)) console.error('  ' + m);
  if (fail.length > 10) console.error(`  … and ${fail.length - 10} more`);
  process.exit(1);
}
console.log("  this port's look-at reproduces the original's view basis, with up = world Z");
process.exit(0);
