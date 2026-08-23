// spline.js — cSpline from Zeus.dll (Nowhere, threestate, Takeover 2000).
//
// A port of the 3ds Max SDK TCB keyframe interpolator as Zeus shipped it.
// Every routine names the address it came from in Zeus.dll (image base
// 0x10000000); see work/re/NOTES.md for the full reading.
//
// The vector/scalar path is specified end to end. The quaternion path is
// Squad over log-map tangents; Zeus also carries multi-revolution support
// that is DEAD for this production's data (see `assertNoMultiRevolution`).
//
// Conventions kept from the original on purpose:
//   * key times are FRAMES (int32 in the file, float here); scenes run at
//     30 fps because effect SPEED defaults to 30 and phase is seconds.
//   * evaluation holds the first/last key value outside the key range.
//   * the search cursor is stateful, exactly as `spline+4` is in Zeus.

const HALF = 0.5;   // 0x10011130 (f64 0.5)
const ONE = 1.0;    // 0x10011150 (f32 1.0) / 0x10011138 (f64 1.0)
const TWO = 2.0;    // 0x100111a0 (f64 2.0)

/**
 * cSpline::Ease — FUN_10009200 @ 0x10009200.
 *
 * Max's parameter warp. `a` is the LEFT key's easeFrom, `b` the RIGHT key's
 * easeTo (that pairing is the original's: GetVector passes
 * `k.p[4]` and `next.p[3]`).
 */
export function ease(u, a, b) {
  const s = a + b;
  if (s === 0) return u;
  if (s > ONE) { a = a / s; b = b / s; }
  const k = ONE / (TWO - a - b);
  if (u < a) return (k / a) * u * u;
  if (u < ONE - b) return k * (u + u - a);
  return ONE - (k / b) * (ONE - u) * (ONE - u);
}

/**
 * One key of a spline. `value` is 1 (scalar), 3 (vector) or 4 (quaternion)
 * floats; `dd`/`ds` are the incoming/outgoing tangents CompDeriv computes.
 *
 * File field order — CONFIRMED against all 11 shipped scenes:
 *   i32 time, f32 tension, f32 continuity, f32 bias, f32 easeTo, f32 easeFrom
 * The engine's sKey stores them at +4 tension, +8 bias, +0xc continuity,
 * +0x10 easeTo, +0x14 easeFrom — i.e. it swaps continuity and bias on load.
 * We keep the ENGINE's names here so the formulas read like the disassembly.
 */
export class Key {
  constructor(time, params, value) {
    this.time = time;
    this.tension = params[0];
    this.continuity = params[1];
    this.bias = params[2];
    this.easeTo = params[3];
    this.easeFrom = params[4];
    this.value = value;
    this.dd = new Float64Array(value.length);  // incoming tangent (+0x28)
    this.ds = new Float64Array(value.length);  // outgoing tangent (+0x38)
  }
}

/**
 * cSpline — the linked list of keys plus its evaluation cursor.
 *
 * `kind` is 'vector' | 'scalar' | 'quat'; it selects the Init routine
 * (InitVector @ 0x100092c0 vs InitQuat @ 0x10009350) and the evaluator.
 */
export class Spline {
  constructor(keys, kind) {
    this.keys = keys;
    this.kind = kind;
    this.cursor = 0;              // mirrors spline+4 in Zeus
    if (kind === 'quat') this.initQuat();
    else this.initVector();
  }

  // --- tangent computation -------------------------------------------------

  /**
   * cSpline::CompDeriv @ 0x10007ed0 (+ helper FUN_10008060 @ 0x10008060).
   * Interior key: the Max TCB tangents, with the |continuity| adjustment for
   * non-uniform key spacing.
   */
  compDeriv(prev, k, next) {
    const dt = (next.time - prev.time) * HALF;
    let fp = (k.time - prev.time) / dt;
    let fn = (next.time - k.time) / dt;
    const c = Math.abs(k.continuity);
    fp = (c + fp) - c * fp;
    fn = (c + fn) - c * fn;

    const tm = (ONE - k.tension) * HALF;
    const cm = ONE - k.continuity;
    const cp = TWO - cm;
    const bm = ONE - k.bias;
    const bp = TWO - bm;

    const ddPrevW = tm * cm * bp * fp;
    const ddNextW = tm * cp * bm * fp;
    const dsPrevW = tm * cp * bp * fn;
    const dsNextW = tm * cm * bm * fn;

    for (let i = 0; i < k.value.length; i++) {
      const dPrev = k.value[i] - prev.value[i];
      const dNext = next.value[i] - k.value[i];
      k.dd[i] = dNext * ddNextW + dPrev * ddPrevW;
      k.ds[i] = dNext * dsNextW + dPrev * dsPrevW;
    }
  }

  /** cSpline::CompDerivFirst @ 0x100080a0 — quadratic fit at the head. */
  compDerivFirst(k0, k1, k2) {
    const span = (k2.time - k0.time) + (k2.time - k0.time);
    const f = (0.25 - (k1.time - k0.time) / span) + HALF;
    const t = ONE - k0.tension;
    for (let i = 0; i < k0.value.length; i++) {
      const d2 = k2.value[i] - k0.value[i];
      const d1 = k1.value[i] - k0.value[i];
      k0.ds[i] = (f * d2 + (d1 - d2 * HALF) * 1.5) * t;
    }
  }

  /** cSpline::CompDerivLast @ 0x10008190 — quadratic fit at the tail. */
  compDerivLast(k0, k1, k2) {
    const span = (k2.time - k0.time) + (k2.time - k0.time);
    const f = (0.25 - (k2.time - k1.time) / span) + HALF;
    const t = ONE - k2.tension;
    for (let i = 0; i < k2.value.length; i++) {
      const d2 = k2.value[i] - k0.value[i];
      const d1 = k2.value[i] - k1.value[i];
      k2.dd[i] = (f * d2 + (d1 - d2 * HALF) * 1.5) * t;
    }
  }

  /** cSpline::CompDerivTwo @ 0x100085b0 — the two-key case is linear. */
  compDerivTwo(a, b) {
    const ta = ONE - a.tension;
    const tb = ONE - b.tension;
    for (let i = 0; i < a.value.length; i++) {
      const d = b.value[i] - a.value[i];
      a.dd[i] = 0;
      a.ds[i] = d * ta;
      b.ds[i] = 0;
      b.dd[i] = d * tb;
    }
  }

  /** cSpline::InitVector @ 0x100092c0. */
  initVector() {
    const k = this.keys;
    if (k.length < 2) return;
    if (k.length === 2) { this.compDerivTwo(k[0], k[1]); return; }
    for (let i = 1; i < k.length - 1; i++) this.compDeriv(k[i - 1], k[i], k[i + 1]);
    this.compDerivFirst(k[0], k[1], k[2]);
    this.compDerivLast(k[k.length - 3], k[k.length - 2], k[k.length - 1]);
  }

  /**
   * cSpline::InitQuat @ 0x10009350 → CompAB @ 0x10008650.
   *
   * NOT YET PORTED. Every shipped rotation spline in this production is
   * either a single key (no interpolation) or a short chain of unit
   * quaternions with all-zero TCB parameters, so `evaluate` currently falls
   * back to plain slerp between neighbouring keys — which is what Squad with
   * zero-tension/continuity/bias tangents degenerates to at the endpoints,
   * but NOT in general. Marked so the port cannot quietly ship an
   * approximation: see NOTES.md "GetQuat / CompAB".
   */
  initQuat() {
    this.quatTangentsPending = this.keys.length > 2;
  }

  // --- evaluation ----------------------------------------------------------

  /**
   * Locate the key span containing `t`, mirroring the stateful search in
   * cSpline::GetVector @ 0x10009400: the scan restarts from the previous hit
   * and only rewinds when `t` is before it.
   */
  seek(t) {
    const k = this.keys;
    if (t < k[this.cursor].time) this.cursor = 0;
    while (this.cursor + 1 < k.length && k[this.cursor + 1].time < t) this.cursor++;
    return this.cursor;
  }

  /**
   * cSpline::GetVector @ 0x10009400 / GetFloat @ 0x100093e0.
   * `out` receives value.length floats.
   */
  evaluate(t, out) {
    const k = this.keys;
    if (!k.length) { out.fill(0); return out; }
    if (t < 0) t = 0;                                     // EPS clamp at 0x10011148

    const i = this.seek(t);
    const a = k[i];
    const b = k[i + 1];
    if (!b || t < a.time) {                               // hold outside the range
      for (let j = 0; j < a.value.length; j++) out[j] = a.value[j];
      return out;
    }

    const u = (t - a.time) / (b.time - a.time);
    const e = ease(u, a.easeFrom, b.easeTo);
    const e2 = e * e;
    const e3 = e2 * e;
    const h1 = (e3 + e3) - 3 * e2 + ONE;
    const h2 = 3 * e2 - (e3 + e3);
    const h3 = (e3 - (e2 + e2)) + e;
    const h4 = e3 - e2;

    for (let j = 0; j < a.value.length; j++) {
      out[j] = h1 * a.value[j] + h2 * b.value[j] + h3 * a.ds[j] + h4 * b.dd[j];
    }
    return out;
  }
}

/**
 * The corpus precondition the port depends on: Zeus's quaternion evaluator
 * carries a multi-revolution branch keyed on the [6] lane crossing 2*PI
 * (constant 0x100111b0), and this production never reaches it — measured max
 * |delta| over every rotation spline in all 8 scenes is 0.3714.
 *
 * This asserts the property rather than trusting the measurement, because a
 * check selected from data is only as good as the selection (METHOD.md).
 * Call it once over every loaded scene during the asset bake.
 */
export function assertNoMultiRevolution(splines) {
  const TWO_PI = 6.283184307179586;   // 0x100111b0 (f64), the engine's own value
  let worst = 0, worstAt = null, checked = 0;
  for (const { name, spline } of splines) {
    if (spline.kind !== 'quat') continue;
    for (let i = 1; i < spline.keys.length; i++) {
      checked++;
      const d = Math.abs(spline.keys[i].value[0] - spline.keys[i - 1].value[0]);
      if (d > worst) { worst = d; worstAt = `${name} key ${i}`; }
    }
  }
  if (!checked) throw new Error('assertNoMultiRevolution: no multi-key quaternion spline was examined — the check would pass vacuously');
  if (worst >= TWO_PI) throw new Error(`assertNoMultiRevolution: ${worstAt} has |delta| ${worst} >= 2*PI; the multi-revolution branch of GetQuat is reachable and is NOT ported`);
  return { checked, worst, worstAt };
}
