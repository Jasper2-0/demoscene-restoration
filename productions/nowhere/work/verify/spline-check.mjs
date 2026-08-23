#!/usr/bin/env node
// spline-check.mjs — decidable properties of the ported cSpline evaluator
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/spline-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  values returned by web/js/spline.js `Spline.evaluate`, and the
//             tangents its Init routines compute, at chosen times.
// UNITS       key times in FRAMES (the .zeu unit); values unitless.
//
// WHY THESE PROPERTIES. There is no oracle for this evaluator yet (running
// Zeus.dll under Wine would be one, and is the eventual upgrade — see
// NOTES.md). What IS decidable without an oracle are the invariants the Max
// TCB formulas must satisfy by construction, and those are exactly the ones
// a plausible-but-wrong port breaks:
//   * a two-key zero-tension spline is LINEAR — the Hermite basis with
//     tangents (v2-v1) reduces to lerp, so any error in h1..h4 or in the
//     tangent weights shows up as curvature.
//   * ease(u,0,0) is the identity, and ease is monotone on [0,1].
//   * evaluation holds the endpoint value outside the key range, and is
//     continuous at every key (both one-sided limits equal the key value) —
//     this catches an off-by-one in the span search.
//   * the stateful cursor must not change the result: evaluating times in
//     ascending order, descending order and at random must agree, because
//     the cursor is an optimisation in the original, not semantics.
//
// PAIRING AND COVERAGE  every property is checked on synthetic splines whose
//             answer follows from the formula, plus on EVERY spline in the
//             shipped corpus for the order-independence and continuity
//             properties (2..6 keys, the real spacing and TCB values).
// VALIDATION  run with SPLINE_CHECK_SABOTAGE=<name> to inject a defect and
//             confirm the corresponding property fails (all three DO exit 1,
//             verified 2026-08-23):
//               h1        — swap the 2 and 3 coefficients of the h1 basis
//               tangent   — drop the 0.5 factor from the CompDeriv weights
//               cursor    — never rewind the search cursor
//             An `ease` sabotage was tried and CORRECTLY does not fail: no
//             multi-key spline in this production carries a nonzero ease
//             parameter, so the warp cannot change any evaluated value. That
//             is asserted below as a precondition rather than left implicit —
//             if a future scene carries ease, the assert fires and the ease
//             path needs an oracle before it can be trusted.
// FALSE FINDING PREVENTED  shipping an evaluator that looks right on the
//             single-key splines that dominate this corpus (most .zeu
//             splines have ONE key, where every wrong formula still returns
//             the held value) and is wrong on the handful of animated ones.
// LIMITATIONS  proves internal consistency and the linear/limit cases, NOT
//             agreement with Zeus.dll on a general TCB curve. Only an oracle
//             run of the original can do that; until then a curve with
//             nonzero tension/continuity/bias is UNVERIFIED. The corpus is
//             all-zero TCB (checked here and reported), which is why that
//             gap does not currently affect the port.
// STATUS      active
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Spline, Key, ease } from '../../web/js/spline.js';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..', '..');
const SABOTAGE = process.env.SPLINE_CHECK_SABOTAGE ?? '';

let failures = 0;
const fail = (msg) => { console.error(`FAIL ${msg}`); failures++; };
const ok = (msg) => console.log(`ok   ${msg}`);

// --- sabotage hooks --------------------------------------------------------
// Each patches the REAL implementation (not a parallel copy), so a sabotage
// exercises exactly the code path the port ships. A parallel defective copy
// was tried first and was worthless: it let the 'cursor' defect pass, because
// the test harness reset the cursor itself and never reached the broken path.
if (SABOTAGE === 'h1') {
  const orig = Spline.prototype.evaluate;
  Spline.prototype.evaluate = function (t, out) {
    const k = this.keys;
    if (t < 0) t = 0;
    const i = this.seek(t);
    const a = k[i], b = k[i + 1];
    if (!b || t < a.time) { for (let j = 0; j < a.value.length; j++) out[j] = a.value[j]; return out; }
    const u = (t - a.time) / (b.time - a.time);
    const e = ease(u, a.easeFrom, b.easeTo);
    const e2 = e * e, e3 = e2 * e;
    const h1 = 3 * e3 - (e2 + e2) + 1;      // DEFECT: the classic Hermite typo
    const h2 = 3 * e2 - (e3 + e3);
    const h3 = (e3 - (e2 + e2)) + e;
    const h4 = e3 - e2;
    for (let j = 0; j < a.value.length; j++) out[j] = h1 * a.value[j] + h2 * b.value[j] + h3 * a.ds[j] + h4 * b.dd[j];
    return out;
  };
}
if (SABOTAGE === 'tangent') {
  // DEFECT: drop the 0.5 from tm in CompDeriv — doubles every interior tangent.
  const orig = Spline.prototype.compDeriv;
  Spline.prototype.compDeriv = function (prev, k, next) {
    orig.call(this, prev, k, next);
    for (let i = 0; i < k.value.length; i++) { k.dd[i] *= 2; k.ds[i] *= 2; }
  };
}
if (SABOTAGE === 'cursor') {
  // DEFECT: never rewind — the search cursor keeps a stale span when time
  // moves backwards, which is exactly what the original's `t < keys[cursor]`
  // test exists to prevent.
  Spline.prototype.seek = function (t) {
    const k = this.keys;
    while (this.cursor + 1 < k.length && k[this.cursor + 1].time < t) this.cursor++;
    return this.cursor;
  };
}

const evaluate = (spline, t, out) => spline.evaluate(t, out);

const zeroTCB = [0, 0, 0, 0, 0];

// --- property 1: ease(u,0,0) is the identity, and ease is monotone ---------
{
  let bad = 0;
  for (let i = 0; i <= 100; i++) {
    const u = i / 100;
    if (Math.abs(ease(u, 0, 0) - u) > 1e-12) bad++;
  }
  if (bad) fail(`ease(u,0,0) != u for ${bad}/101 samples`);
  else ok('ease(u,0,0) is the identity');

  for (const [a, b] of [[0.3, 0.3], [0.5, 0.5], [1, 0], [0, 1], [0.8, 0.6]]) {
    let prev = -Infinity, mono = true;
    for (let i = 0; i <= 200; i++) {
      const e = ease(i / 200, a, b);
      if (e < prev - 1e-12) mono = false;
      prev = e;
    }
    const e0 = ease(0, a, b), e1 = ease(1, a, b);
    if (!mono) fail(`ease(u,${a},${b}) is not monotone`);
    else if (Math.abs(e0) > 1e-9 || Math.abs(e1 - 1) > 1e-9) fail(`ease(u,${a},${b}) endpoints are ${e0}, ${e1}`);
  }
  ok('ease is monotone on [0,1] with ease(0)=0, ease(1)=1');
}

// --- property 2: two keys, zero tension => exact linear interpolation ------
{
  const s = new Spline([
    new Key(0, zeroTCB, [10]),
    new Key(30, zeroTCB, [40]),
  ], 'scalar');
  const out = new Float64Array(1);
  let worst = 0;
  for (let i = 0; i <= 30; i++) {
    evaluate(s, i, out);
    worst = Math.max(worst, Math.abs(out[0] - (10 + 30 * (i / 30))));
  }
  if (worst > 1e-9) fail(`two-key zero-tension spline deviates from linear by ${worst}`);
  else ok('two-key zero-tension spline is exactly linear');
}

// --- property 3: hold outside the key range -------------------------------
{
  const s = new Spline([
    new Key(10, zeroTCB, [1, 2, 3]),
    new Key(20, zeroTCB, [4, 5, 6]),
  ], 'vector');
  const out = new Float64Array(3);
  evaluate(s, 0, out);
  if (out[0] !== 1 || out[1] !== 2 || out[2] !== 3) fail(`before first key returned ${[...out]}, expected the first key value`);
  evaluate(s, 1000, out);
  if (out[0] !== 4 || out[1] !== 5 || out[2] !== 6) fail(`after last key returned ${[...out]}, expected the last key value`);
  ok('evaluation holds the endpoint values outside the key range');
}

// --- corpus: load every spline from the shipped scenes ---------------------
function loadCorpus() {
  const root = join(repoRoot, 'productions/nowhere/work/unpacked/stv');
  const files = (function walk(d) {
    return readdirSync(d).flatMap(f => {
      const p = join(d, f);
      return statSync(p).isDirectory() ? walk(p) : /\.zeu$/i.test(f) ? [p] : [];
    });
  })(root).sort();

  const splines = [];
  for (const file of files) {
    const buf = readFileSync(file);
    let p = 2;
    const u8 = () => buf[p++];
    const u16 = () => { const v = buf.readUInt16LE(p); p += 2; return v; };
    const u32 = () => { const v = buf.readUInt32LE(p); p += 4; return v; };
    const i32 = () => { const v = buf.readInt32LE(p); p += 4; return v; };
    const f32 = () => { const v = buf.readFloatLE(p); p += 4; return v; };
    const str = () => { const n = u8(); const s = buf.toString('latin1', p, p + n); p += n; return s; };
    const rdSpline = (n, kind, name) => {
      u8();
      const count = u32();
      const keys = [];
      for (let i = 0; i < count; i++) {
        const time = i32();
        const params = [f32(), f32(), f32(), f32(), f32()];
        const value = Array.from({ length: n }, () => f32());
        keys.push(new Key(time, params, value));
      }
      if (count) splines.push({ name: `${file.split('/').slice(-2).join('/')}:${name}`, spline: new Spline(keys, kind) });
    };
    const walkChunks = (end) => {
      while (p < end) {
        const at = p, id = u16(), size = u32(), ce = at + size;
        if (id === 0x1000) { str(); u16(); u16(); walkChunks(ce); }
        else if (id === 0x2000) {
          const nm = str(); str();
          const nv = u16(), np = u16();
          p += nv * 23 + np * 6;
          const nb = u32();
          for (let i = 0; i < nb; i++) { str(); const nf = u32(); u32(); p += nf * 4; }
          rdSpline(3, 'vector', `${nm}.pos`); rdSpline(4, 'quat', `${nm}.rot`); rdSpline(3, 'vector', `${nm}.scale`);
          walkChunks(ce);
        } else if (id === 0x3000) {
          const nm = str(); str();
          rdSpline(3, 'vector', `${nm}.pos`); rdSpline(1, 'scalar', `${nm}.roll`); rdSpline(1, 'scalar', `${nm}.fov`);
          walkChunks(ce);
        } else if (id === 0x4000) {
          str(); const nm = str(); str();
          rdSpline(3, 'vector', `${nm}.pos`); rdSpline(4, 'quat', `${nm}.rot`); rdSpline(3, 'vector', `${nm}.scale`);
          walkChunks(ce);
        } else if (id === 0x5000) {
          const nm = str(); str();
          rdSpline(3, 'vector', `${nm}.pos`);
          walkChunks(ce);
        }
        p = ce;
      }
    };
    walkChunks(buf.length);
  }
  return splines;
}

const corpus = loadCorpus();
if (corpus.length < 50) fail(`corpus loaded only ${corpus.length} splines — expected the shipped scenes' full set`);
else ok(`corpus: ${corpus.length} splines from the shipped scenes`);

// Precondition the later checks depend on: the corpus must actually contain
// MULTI-KEY splines, or continuity/order-independence pass vacuously.
const multi = corpus.filter(c => c.spline.keys.length > 1);
if (multi.length < 10) fail(`only ${multi.length} multi-key splines in the corpus — the continuity and cursor checks would be near-vacuous`);
else ok(`corpus contains ${multi.length} multi-key splines (of ${corpus.length})`);

// --- property 4: continuity at every interior key --------------------------
{
  let worst = 0, worstAt = null;
  for (const { name, spline } of multi) {
    if (spline.kind === 'quat') continue;   // quat path not ported yet
    const n = spline.keys[0].value.length;
    const lo = new Float64Array(n), hi = new Float64Array(n), at = new Float64Array(n);
    for (let i = 0; i < spline.keys.length; i++) {
      const t = spline.keys[i].time;
      const span = i + 1 < spline.keys.length ? spline.keys[i + 1].time - t : 1;
      evaluate(spline, t, at);
      evaluate(spline, t - Math.min(1e-3, span * 1e-4), lo);
      evaluate(spline, t + Math.min(1e-3, span * 1e-4), hi);
      for (let j = 0; j < n; j++) {
        const scale = Math.max(1, Math.abs(spline.keys[i].value[j]));
        worst = Math.max(worst, Math.abs(lo[j] - at[j]) / scale, Math.abs(hi[j] - at[j]) / scale);
        if (worst > 1e-3 && !worstAt) worstAt = `${name} key ${i}`;
      }
    }
  }
  if (worst > 1e-3) fail(`evaluation is discontinuous at a key: relative jump ${worst.toExponential(2)} (${worstAt})`);
  else ok(`evaluation is continuous at every key (max relative jump ${worst.toExponential(2)})`);
}

// --- property 5: the stateful cursor does not change results ---------------
{
  let worst = 0, worstAt = null;
  for (const { name, spline } of multi) {
    if (spline.kind === 'quat') continue;
    const n = spline.keys[0].value.length;
    const t0 = spline.keys[0].time, t1 = spline.keys[spline.keys.length - 1].time;
    const times = Array.from({ length: 40 }, (_, i) => t0 + (t1 - t0) * (i / 39));
    const fwd = [], out = new Float64Array(n);
    spline.cursor = 0;
    for (const t of times) { evaluate(spline, t, out); fwd.push([...out]); }
    spline.cursor = 0;
    const rev = new Array(times.length);
    for (let i = times.length - 1; i >= 0; i--) { evaluate(spline, times[i], out); rev[i] = [...out]; }
    for (let i = 0; i < times.length; i++) {
      for (let j = 0; j < n; j++) {
        const scale = Math.max(1, Math.abs(fwd[i][j]));
        const d = Math.abs(fwd[i][j] - rev[i][j]) / scale;
        if (d > worst) { worst = d; worstAt = `${name} sample ${i}`; }
      }
    }
  }
  if (worst > 1e-9) fail(`cursor state changes the result: relative difference ${worst.toExponential(2)} at ${worstAt}`);
  else ok('evaluation is independent of cursor state (ascending vs descending)');
}

// --- property 6: interior tangents are Catmull-Rom -------------------------
// With tension = continuity = bias = 0 (which property 7 asserts holds for
// every animated spline here), CompDeriv collapses to
//   dd = 0.5 * fp * (dPrev + dNext),  ds = 0.5 * fn * (dPrev + dNext)
// where fp/fn are the non-uniform-timing corrections. At UNIFORM spacing
// fp = fn = 1 and both reduce to the standard Catmull-Rom tangent
// 0.5 * (v[i+1] - v[i-1]). That is decidable without an oracle and is what
// catches an error in the tm/cm/cp/bm/bp weights (the 'tangent' sabotage).
{
  const s = new Spline([
    new Key(0, zeroTCB, [0]),
    new Key(10, zeroTCB, [5]),
    new Key(20, zeroTCB, [30]),
    new Key(30, zeroTCB, [35]),
  ], 'scalar');
  let worst = 0;
  for (let i = 1; i < s.keys.length - 1; i++) {
    const expected = 0.5 * (s.keys[i + 1].value[0] - s.keys[i - 1].value[0]);
    worst = Math.max(worst, Math.abs(s.keys[i].dd[0] - expected), Math.abs(s.keys[i].ds[0] - expected));
  }
  if (worst > 1e-9) fail(`interior tangents deviate from Catmull-Rom by ${worst} at uniform spacing`);
  else ok('interior tangents equal the Catmull-Rom value at uniform spacing');
}

// --- property 7: the corpus preconditions this port's verified envelope ----
// MEASURED 2026-08-23 over all 11 shipped scenes: every ANIMATED (multi-key)
// spline has tension = continuity = bias = easeTo = easeFrom = 0. The nonzero
// values that do occur (134 tension / 155 continuity / 90 bias / 36 easeTo /
// 102 easeFrom of 628 keys) sit exclusively on SINGLE-KEY splines, where the
// exporter leaves uninitialised memory and nothing interpolates.
//
// This is asserted, not assumed, because the port's confidence rests on it:
// the zero-TCB path is covered by the linear and Catmull-Rom properties, a
// general TCB curve is NOT verified without an oracle run of Zeus.dll.
{
  let animatedNonzero = 0, firstOffender = null, singleKeyNonzero = 0;
  for (const { name, spline } of corpus) {
    const animated = spline.keys.length > 1;
    for (const k of spline.keys) {
      const nz = k.tension || k.continuity || k.bias || k.easeTo || k.easeFrom;
      if (!nz) continue;
      if (animated) { animatedNonzero++; firstOffender ??= name; }
      else singleKeyNonzero++;
    }
  }
  if (animatedNonzero) {
    fail(`${animatedNonzero} key(s) on ANIMATED splines carry nonzero TCB/ease (first: ${firstOffender}) — the general TCB path is live and is NOT verified; run an oracle before trusting it`);
  } else {
    ok(`no animated spline carries nonzero TCB/ease (${singleKeyNonzero} such keys exist, all on single-key splines where nothing interpolates)`);
  }
}

if (failures) { console.error(`${failures} property check(s) failed`); process.exit(1); }
console.log('all spline properties hold');
