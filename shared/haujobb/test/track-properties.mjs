#!/usr/bin/env node
// track-properties.mjs — assert what the animation evaluator must be true of.
//
//   node track-properties.mjs <data-dir>
//
// MODE:       CHECK — exits 1 when a property fails on any track in the corpus.
// OBSERVABLE: the sampled value of every pos/rot/scale track in every .HJB under
//             <data-dir>, at its own key frames and across each segment.
// UNITS:      tracks, and the components within a sample. Never a count of tracks.
//
// WHAT THIS CAN AND CANNOT SETTLE. These are NECESSARY properties, not sufficient
// ones. They pin the shape of the interpolation — that rotation stays on the unit
// sphere, and that every curve passes through its own control points — which is
// exactly what the previous evaluator got wrong. They say nothing about whether the
// TANGENTS are right, because a wrong tangent still produces a unit quaternion and
// still passes through the keys. Tangents need the engine's own composed matrices
// (tools/winebox/extract-matrices.mjs); that comparison is not written yet, and this
// check does not pretend to stand in for it.
//
// WHY UNIT NORM IS THE LOAD-BEARING ONE. hjb.js's evalTrack interpolates a rotation
// track as four independent Hermite curves and never renormalises. Measured on
// Genoaux's Tunnel_Plane: it leaves the unit sphere by up to 7.75e-3, against 1.07e-7
// for slerp — four orders of magnitude, and a quaternion 0.8% off unit scales every
// matrix built from it. That is a defect a picture would show only as a subtle,
// cumulative wrongness, and a norm check catches immediately.
//
// VALIDATION: TRACK_PROPERTIES_SABOTAGE=lerp interpolates rotation componentwise
//             instead of slerping, so the unit-norm property fails.
//             =basis corrupts one Hermite coefficient, so curves no longer pass
//             through their own keys. Both exit 1; a clean run exits 0.
//
// Exit: 0 all properties hold · 1 a property failed, or the corpus is too small
//       to mean anything · 77 no corpus (absent)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseHjb } from '../js/hjb.js';
import { evalRotation, evalValue, buildTangents } from '../js/track.js';

const dataDir = process.argv[2];
if (!dataDir) { console.error('usage: track-properties.mjs <data-dir>'); process.exit(2); }
if (!existsSync(dataDir)) { console.error(`no ${dataDir} (absent)`); process.exit(77); }

const SABOTAGE = process.env.TRACK_PROPERTIES_SABOTAGE ?? '';
const MIN_TRACKS = 10;        // Genoaux alone has 9 rotation + 5 point3 multi-key tracks
const NORM_TOL = 1e-5;        // float32 accumulation over six slerps
const KEY_TOL = 1e-5;

// A rotation sampler that is deliberately wrong, for the sabotage path only.
const lerpRot = (track, frame) => {
  const k = track.keys;
  let i = 0;
  while (i < k.length - 1 && k[i + 1].frame <= frame) i++;
  if (i >= k.length - 1) return Float32Array.from(k[k.length - 1].v);
  const a = k[i], b = k[i + 1];
  const u = (frame - a.frame) / (b.frame - a.frame);
  return Float32Array.of(...[0, 1, 2, 3].map((c) => a.v[c] * (1 - u) + b.v[c] * u));
};

// A Hermite basis with one coefficient mistyped — h00 missing its +1 — which is the
// shape of a transcription slip and leaves the curve plausible between the keys.
const wrongBasis = (track, frame) => {
  buildTangents(track);          // the real sampler does this lazily; match it
  const k = track.keys;
  let i = 0;
  while (i < k.length - 1 && k[i + 1].frame <= frame) i++;
  if (i >= k.length - 1) return evalValue(track, frame);
  const a = k[i], b = k[i + 1];
  const u = (frame - a.frame) / (b.frame - a.frame), u2 = u * u, u3 = u2 * u;
  const out = new Float32Array(a.v.length);
  for (let c = 0; c < out.length; c++) {
    out[c] = (u3 - u2) * b.in[c] + (3 * u2 - 2 * u3) * b.v[c]
           + (2 * u3 - 3 * u2) * a.v[c] + (u3 - 2 * u2 + u) * a.out[c];
  }
  return out;
};

const sampleRot = SABOTAGE === 'lerp' ? lerpRot : evalRotation;
const sampleVal = SABOTAGE === 'basis' ? wrongBasis : evalValue;

const files = readdirSync(dataDir).filter((f) => /\.hjb$/i.test(f)).sort();
if (!files.length) { console.error(`no .HJB under ${dataDir} (absent)`); process.exit(77); }

const fail = [];
let nRot = 0, nVal = 0, worstNorm = 0, worstKey = 0;

for (const f of files) {
  const scene = parseHjb(readFileSync(join(dataDir, f)), { source: f });
  (function walk(nodes) {
    for (const n of nodes) {
      for (const [what, track] of [['rot', n.rot], ['pos', n.pos], ['scale', n.scale]]) {
        if (!track?.keys || track.keys.length < 2) continue;
        const rot = what === 'rot';
        rot ? nRot++ : nVal++;
        const sample = rot ? sampleRot : sampleVal;
        const where = `${f}:${n.name.split(' ')[0]}.${what}`;

        // PROPERTY 1 — a rotation sample is a unit quaternion, everywhere.
        if (rot) {
          const k0 = track.keys[0].frame, k1 = track.keys[track.keys.length - 1].frame;
          for (let i = 0; i <= 32; i++) {
            const q = sample(track, k0 + ((k1 - k0) * i) / 32);
            const d = Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 1);
            if (d > worstNorm) worstNorm = d;
            if (d > NORM_TOL) { fail.push(`${where}: |‖q‖−1| = ${d.toExponential(2)} at frame ${(k0 + ((k1 - k0) * i) / 32).toFixed(1)}`); break; }
          }
        }

        // PROPERTY 2 — the curve passes through its own control points. A Hermite
        // basis and a de Casteljau construction both guarantee this; a coefficient
        // typo in either destroys it while leaving the curve plausible in between.
        for (const key of track.keys) {
          const got = sample(track, key.frame);
          for (let c = 0; c < key.v.length; c++) {
            const d = Math.abs(got[c] - key.v[c]);
            if (d > worstKey) worstKey = d;
            if (d > KEY_TOL) { fail.push(`${where}: at key frame ${key.frame} component ${c} is ${got[c]}, key says ${key.v[c]}`); break; }
          }
        }
      }
      walk(n.children);
    }
  })(scene.nodes);
}

// PROPERTY 3 — the corpus actually exercised something. Without this, a data
// directory that parsed to no multi-key tracks would report every property holding.
const total = nRot + nVal;
console.log(`track-properties: ${files.length} scene(s), ${nRot} rotation and ${nVal} value track(s) with >1 key`);
console.log(`  worst |‖q‖−1|            ${worstNorm.toExponential(2)}  (tolerance ${NORM_TOL})`);
console.log(`  worst error at a key     ${worstKey.toExponential(2)}  (tolerance ${KEY_TOL})`);

if (total < MIN_TRACKS) {
  console.error(`FAIL precondition: ${total} multi-key track(s), expected >= ${MIN_TRACKS} — this corpus cannot exercise the properties`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} property violation(s)`);
  for (const m of fail.slice(0, 20)) console.error('  ' + m);
  if (fail.length > 20) console.error(`  … and ${fail.length - 20} more`);
  process.exit(1);
}
console.log('  rotation stays on the unit sphere, and every curve passes through its own keys');
process.exit(0);
