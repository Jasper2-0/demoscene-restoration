#!/usr/bin/env node
// tunnel-base-vs-trace.mjs — the tunnel's rotation bases advance with the clock.
//
//   node tunnel-base-vs-trace.mjs <oracle-tunnel-base.json>
//
// MODE:       CHECK — exits 1 when the computed bases are not the recorded ones.
// OBSERVABLE: the four rotation angles of ring 0, instance 0, at a PINNED show time.
// UNITS:      degrees; the show time is milliseconds.
//
// WHAT WAS OPEN AND IS NOW MEASURED. `tunnel-vs-trace` checks the instance placement,
// the per-instance steps and the per-ring twist, and explicitly does NOT check the
// rotation BASES — for a long time they were "time-dependent and underived", and the
// port held them at rest so the starfield placed correctly and did not spin.
//
// A FREE-RUNNING RECORDING CANNOT MEASURE THEM. The bases advance continuously, so
// every frame samples an instant nothing records, and fitting a rate from a
// free-running trace means fitting the frame timing too. `bassstub` pins BOTH clocks —
// `HJB_POS_MS` for the BASS position and an IAT patch for `GetTickCount` — which turns
// a recording into a reading AT A KNOWN SHOW TIME. Two of them then measure the rate.
//
// THE EVIDENCE IS THE EXACT DOUBLING. At 20 s and 40 s the recorded bases are
//
//     347.6395 / 90 / 15278.4004 / 9706.2002      and
//     695.2790 / 90 / 30556.8008 / 19412.4004
//
// — every one exactly twice the other at exactly twice the time. That is what
// establishes proportionality with a zero intercept; two arbitrary samples would fit
// any line at all. Rotation 1 is a constant 90 and does not advance, which the same
// pair confirms.
//
// WHAT IS NOT CLAIMED. The rates are measured, not decomposed into the binary's own
// constants. Rotation 0's happens to be its per-ring twist times 1e-5 exactly;
// rotations 2 and 3 do not reduce to that form and no story is invented for them.
// Only one production's `speed` (Genoaux's 90) has been observed, so the division by
// speed is the natural reading of a per-effect parameter rather than a measured one.
//
// VALIDATION: TUNNEL_BASE_SABOTAGE=atrest holds the bases at zero, which is what the
//             port did before this. =nospeed drops the speed scaling. =swap
//             exchanges rotations 2 and 3. =constant makes rotation 1 advance like
//             the others. All exit 1; a clean run exits 0.
//
// Exit: 0 the bases match · 1 they do not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { TUNNEL, tunnelBase, tunnelTimePhase, tunnelPlacement } from '../js/effects.js';

const oraclePath = process.argv[2];
if (!oraclePath) { console.error('usage: tunnel-base-vs-trace.mjs <oracle-tunnel-base.json>'); process.exit(2); }
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }

const SABOTAGE = process.env.TUNNEL_BASE_SABOTAGE ?? '';
const TOL = 1e-3;
const SPEED = 90;                      // Genoaux's [addeffect] tunnel declares it
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.samples?.length) { console.error(`${oraclePath}: no samples (absent)`); process.exit(77); }

const compute = (ms) => {
  if (SABOTAGE === 'atrest') return [0, 90, 0, 0];
  if (SABOTAGE === 'nospeed') return TUNNEL.angleBaseRate.map((r, k) => (k === 1 ? 90 : r * ms));
  if (SABOTAGE === 'constant') return TUNNEL.angleBaseRate.map((r, k) => r * SPEED * ms);
  const b = tunnelBase(ms, SPEED);
  if (SABOTAGE === 'swap') return [b[0], b[1], b[3], b[2]];
  return b;
};

const fail = [];

// Two samples at different times are the whole method; one cannot separate a rate
// from an offset, and this gate would be asserting a constant against itself.
if (o.samples.length < 2) {
  console.error(`only ${o.samples.length} pinned sample(s) — a rate needs two (absent)`);
  process.exit(77);
}

for (const s of o.samples) {
  const got = compute(s.showMs);
  for (const [k, want] of s.bases.entries()) {
    const d = Math.abs(got[k] - want);
    // The recording prints float32 at magnitudes up to 30,000, so scale the tolerance.
    if (d > Math.max(TOL, Math.abs(want) * 2e-6)) {
      fail.push(`showMs ${s.showMs}, rotation ${k}: computed ${got[k].toFixed(4)}, recorded ${want.toFixed(4)}`);
    }
  }
}

// And the property that makes those samples evidence rather than two numbers: the
// recording itself must scale exactly with time. Checked on the RECORDING, so the
// gate's premise is measured and not assumed.
{
  const [a, b] = o.samples;
  const ratio = b.showMs / a.showMs;
  for (const k of [0, 2, 3]) {
    if (Math.abs(a.bases[k]) < 1e-6) { fail.push(`rotation ${k} is zero at showMs ${a.showMs}; the samples cannot show a rate`); continue; }
    const got = b.bases[k] / a.bases[k];
    if (Math.abs(got - ratio) > 1e-4) {
      fail.push(`rotation ${k} scales by ${got.toFixed(6)} between the two samples, but time scales by ${ratio} — the bases are not proportional to the clock`);
    }
  }
  if (Math.abs(a.bases[1] - b.bases[1]) > TOL) fail.push(`rotation 1 changed between samples (${a.bases[1]} then ${b.bases[1]}); it should be a constant 90`);
  if (Math.abs(a.bases[1] - 90) > TOL) fail.push(`rotation 1 is ${a.bases[1]}, expected a constant 90`);
}

// --- the PLACEMENT phase, fitted from the same recording rather than asserted.
// One unknown against 8 rings x 4 instances x 3 components, so the fit cannot be
// arranged; then the fitted value is compared with what the port computes.
{
  const phaseOf = (ms) => {
    if (SABOTAGE === 'phasesign') return -tunnelTimePhase(ms, SPEED);
    if (SABOTAGE === 'phaseold') return (ms / 1000) * 0.1;
    return tunnelTimePhase(ms, SPEED);
  };
  for (const smp of o.samples) {
    const tr = smp.translations ?? [];
    if (tr.length < 32) { fail.push(`showMs ${smp.showMs}: ${tr.length} translations, need 32 to fit a phase`); continue; }
    const resid = (t) => {
      let e = 0;
      for (let r = 0; r < 8; r++) for (let i = 0; i < 4; i++) {
        const p = tunnelPlacement(r, i, t), q = tr[r * 4 + i];
        if (!q) continue;
        for (let k = 0; k < 3; k++) e = Math.max(e, Math.abs(p[k] - q[k]));
      }
      return e;
    };
    let best = { t: 0, e: Infinity };
    for (let t = -16; t <= 16; t += 0.0005) { const e = resid(t); if (e < best.e) best = { t, e }; }
    for (let t = best.t - 0.001; t <= best.t + 0.001; t += 0.000002) { const e = resid(t); if (e < best.e) best = { t, e }; }
    if (best.e > 0.05) { fail.push(`showMs ${smp.showMs}: no phase reproduces the recorded placement (best residual ${best.e.toExponential(2)})`); continue; }
    const got = phaseOf(smp.showMs);
    if (Math.abs(got - best.t) > 2e-3) {
      fail.push(`showMs ${smp.showMs}: the recording's placement phase is ${best.t.toFixed(6)}, this port computes ${got.toFixed(6)}`);
    }
  }
}

console.log(`tunnel-base-vs-trace: ${o.samples.length} pinned sample(s) at showMs ${o.samples.map((s) => s.showMs).join(', ')}`);
console.log(`  rates (deg/ms per speed unit)  ${TUNNEL.angleBaseRate.map((r) => r.toExponential(4)).join(', ')}`);
console.log(`  placement phase rate           ${TUNNEL.timePhaseRate.toExponential(5)} per ms per speed unit`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 10)) console.error('  ' + m);
  process.exit(1);
}
console.log('  the computed bases are the recorded ones, and the recording scales exactly with the clock');
process.exit(0);
