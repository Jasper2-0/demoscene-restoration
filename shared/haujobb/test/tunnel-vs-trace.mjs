#!/usr/bin/env node
// tunnel-vs-trace.mjs — check the tunnel drawer's placement against the original's.
//
//   node tunnel-vs-trace.mjs <oracle-tunnel.json>
//
// MODE:       CHECK — exits 1 when the computed placement is not the recorded one.
// OBSERVABLE: the three translation components of every recorded instance, and the
//             per-instance rotation steps and axes.
// UNITS:      world units for translation, degrees for rotation.
//
// THIS GATE WAS CIRCULAR UNTIL THERE WAS A DRAWER. When the tunnel was only recorded
// and specified, any check would have asserted properties of the recording against
// the recording. It became a real check the moment effects.js could compute the
// placement independently, and that is why it did not land earlier.
//
// THE TIME PHASE IS FITTED, NOT ASSUMED — one unknown against 8 rings x 4 instances
// x 3 components. Nothing in a recording says which instant it is, and inventing an
// alignment would make the check circular again by a different route.
//
// WHAT IS VERIFIED AND WHAT IS NOT, because they are not the same here. The
// TRANSLATIONS are computed from constants read out of the binary — 0.4291845,
// 0.7856145, 3.142458, 2000, 250, 3000, 0.5, 600, 100, 36000 — and reproduce the
// recording to a relative 6e-7. The rotation STEPS (45, 0, 360, 230), the per-ring
// PHASE (0.4291845, 0, 2.33, 2.33), and the unnormalised (4,5,7) axis are all checked
// against the recording. The rotation BASE angles are time-dependent, are not
// derived, and are NOT checked: the drawer takes them from its caller and this gate
// says nothing about them.
//
// THE PER-RING PHASE WAS MISSING AND NOTHING CAUGHT IT. Every instance was placed
// exactly where the original put it, so the placement fit was clean at 6e-7 while all
// 120 rings sat rotationally ALIGNED — the tunnel read as a corridor of identical
// slices rather than a spiral. A placement check cannot see a rotation, which is why
// the ring-to-ring rotation step is now its own assertion rather than a consequence
// of one. Measured over 14,735 gaps in the recording before it was implemented.
//
// VALIDATION: TUNNEL_TRACE_SABOTAGE=onefreq drops the second cosine term, so the ring
//             becomes a circle instead of four-lobed. =nophasestep drops the per-ring
//             phase advance, so every ring lands on top of the first. =normaxis
//             normalises the (4,5,7) rotation axis. =noringtwist drops the per-ring
//             rotation phase, which is the defect this gate was extended to catch —
//             it leaves every translation perfect. All exit 1; a clean run exits 0.
//
// Exit: 0 placement reproduced · 1 it is not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { TUNNEL, tunnelPlacement, tunnelAngle } from '../js/effects.js';

const oraclePath = process.argv[2];
if (!oraclePath) { console.error('usage: tunnel-vs-trace.mjs <oracle-tunnel.json>'); process.exit(2); }
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }

const SABOTAGE = process.env.TUNNEL_TRACE_SABOTAGE ?? '';
const TOL = 0.05;                 // world units; the recording prints ~6 decimals
const MIN_INSTANCES = 16;

const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.sample?.length) { console.error(`${oraclePath}: no sampled rings (absent)`); process.exit(77); }

const place = (ring, i, t) => {
  if (SABOTAGE === 'onefreq') {
    const p = t + ring * TUNNEL.phaseStep + i;
    const r = ((TUNNEL.radiusBase - TUNNEL.radiusStep * i) + TUNNEL.radiusOffset) * TUNNEL.radiusScale;
    return [Math.cos(p * TUNNEL.freqLow) * r, Math.sin(p * TUNNEL.freqLow) * r, TUNNEL.instanceStep * i];
  }
  if (SABOTAGE === 'nophasestep') return tunnelPlacement(0, i, t);
  return tunnelPlacement(ring, i, t);
};

// The per-ring rotation twist the drawer believes in, as one step.
const ringStep = (k) => {
  if (SABOTAGE === 'noringtwist') return 0;
  return tunnelAngle(k, 1, 0, [0, 0, 0, 0]) - tunnelAngle(k, 0, 0, [0, 0, 0, 0]);
};

const residual = (t) => {
  let e = 0;
  for (const [ri, ring] of o.sample.entries()) {
    for (const [i, ins] of ring.instances.entries()) {
      const p = place(ri, i, t);
      for (let k = 0; k < 3; k++) e = Math.max(e, Math.abs(p[k] - ins.t[k]));
    }
  }
  return e;
};

let best = { t: 0, e: Infinity };
for (let t = -16; t <= 16; t += 0.0005) { const e = residual(t); if (e < best.e) best = { t, e }; }
for (let t = best.t - 0.001; t <= best.t + 0.001; t += 0.000001) { const e = residual(t); if (e < best.e) best = { t, e }; }

const fail = [];
const instances = o.sample.reduce((n, r) => n + r.instances.length, 0);
if (best.e > TOL) fail.push(`no time phase reproduces the placement — best residual ${best.e.toExponential(3)} at t=${best.t.toFixed(5)}`);

// The structure the recording reports must be the structure the drawer assumes.
if (o.rings !== TUNNEL.rings) fail.push(`recording has ${o.rings} rings, the drawer assumes ${TUNNEL.rings}`);
if (o.instancesPerRing !== TUNNEL.perRing) fail.push(`recording has ${o.instancesPerRing} instances per ring, the drawer assumes ${TUNNEL.perRing}`);
if (o.ringStep !== TUNNEL.ringStep) fail.push(`recording steps rings by ${o.ringStep}, the drawer by ${TUNNEL.ringStep}`);
if (o.baseTranslateZ !== TUNNEL.baseDepth) fail.push(`recording bases at z=${o.baseTranslateZ}, the drawer at ${TUNNEL.baseDepth}`);

// Rotation steps and axes, from the recording itself.
const AXES = [[0, 0, 1], [0, 1, 0], [0, 0, 1], [4, 5, 7]];
for (const [ri, ring] of o.sample.entries()) {
  for (const [i, ins] of ring.instances.entries()) {
    const rot = ins.rot ?? [];
    if (rot.length !== 4) { fail.push(`ring ${ri} instance ${i}: ${rot.length} rotations, expected 4`); continue; }
    for (const [k, r] of rot.entries()) {
      let axis = AXES[k];
      if (SABOTAGE === 'normaxis' && k === 3) {
        const L = Math.hypot(4, 5, 7);
        axis = [4 / L, 5 / L, 7 / L];
      }
      if (Math.abs(r[1] - axis[0]) > 1e-6 || Math.abs(r[2] - axis[1]) > 1e-6 || Math.abs(r[3] - axis[2]) > 1e-6) {
        fail.push(`ring ${ri} instance ${i} rotation ${k}: axis (${r.slice(1).join(',')}), expected (${axis.join(',')})`);
      }
    }
    if (i > 0) {
      const prev = ring.instances[i - 1].rot ?? [];
      for (const [k, step] of TUNNEL.angleStep.entries()) {
        if (!prev[k] || !rot[k]) continue;
        const got = rot[k][0] - prev[k][0];
        if (Math.abs(got - step) > 1e-3) {
          fail.push(`ring ${ri} instance ${i} rotation ${k}: steps ${got.toFixed(3)} degrees, expected ${step}`);
        }
      }
    }
    // Ring to ring, at the same instance index — the twist a placement check is blind
    // to. Tolerance scales with the angle because the recording prints float32
    // accumulations that reach several thousand degrees by the last sampled ring.
    if (ri > 0) {
      const prevRing = o.sample[ri - 1].instances[i]?.rot ?? [];
      for (const k of [0, 1, 2, 3]) {
        if (!prevRing[k] || !rot[k]) continue;
        const got = rot[k][0] - prevRing[k][0];
        const want = ringStep(k);
        if (Math.abs(got - want) > Math.max(1e-3, Math.abs(want) * 3e-5)) {
          fail.push(`ring ${ri} vs ${ri - 1}, instance ${i}, rotation ${k}: twists ${got.toFixed(4)} degrees, expected ${want.toFixed(4)}`);
        }
      }
    }
  }
}

console.log(`tunnel-vs-trace: ${o.sample.length} sampled ring(s), ${instances} instance(s)`);
console.log(`  fitted time phase        ${best.t.toFixed(6)}`);
console.log(`  worst placement residual ${best.e.toExponential(3)} world units  (tolerance ${TOL})`);
console.log(`  per-ring rotation twist  ${[0, 1, 2, 3].map((k) => ringStep(k).toFixed(4)).join(', ')} degrees`);

if (instances < MIN_INSTANCES) {
  console.error(`FAIL precondition: ${instances} instance(s), expected >= ${MIN_INSTANCES}`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 15)) console.error('  ' + m);
  if (fail.length > 15) console.error(`  … and ${fail.length - 15} more`);
  process.exit(1);
}
console.log('  one time phase places every recorded instance, and the rotation steps, ring twists and axes match');
process.exit(0);
