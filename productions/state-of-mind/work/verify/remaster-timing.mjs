#!/usr/bin/env node
// PURPOSE: guard the remastered (re-timed) mode. Two obligations: that turning
//   the remaster ON must not perturb the verified 25 Hz artifact, and that the
//   rational clock and the nine frame-rate corrections behave as
//   work/re/FRAMERATE.md specifies.
// INVOCATION: node productions/state-of-mind/work/verify/remaster-timing.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: (a) FNV-1a hash of the 320x200 RGB565 buffer with remaster on
//   vs off at 25 Hz; (b) the Timer sequence floor(frame*num/den) and its
//   realised mean step; (c) phase index agreement against the 25 Hz engine at
//   coincident show-ms; (d) algebraic properties of retime.js's corrections.
// UNITS: (a) hash equality, exact. (b) ms, exact integers. (c) phase index,
//   exact. (d) relative error < 1e-12 for the continuous corrections; mix
//   levels are integers 0..15 so they are checked for validity and for
//   strictly reducing the compounded-retention error, not for exactness.
// PAIRING AND COVERAGE: inertness probes every 37th frame of the whole show
//   (149 frames, all 75 phases); the clock is checked at 25/30/50/60 Hz; the
//   corrections are checked across the rates and over every mix level.
// VALIDATION: sabotage REMASTER_TIMING_SABOTAGE=nativeink renders the native
//   line art with a one-pixel pen — the real defect, which lands at an ink
//   ratio of 0.78 — and must fail. It proves the ink check is what pins
//   stroke weight: correlation alone still reads 0.87 with that pen, so a
//   structure-only check would have shipped artwork 22% too faint.
//   sabotage REMASTER_TIMING_SABOTAGE=smoothness inverts the
//   smoothness inequality (demands the HIGHER rate be jumpier) — must fail,
//   proving the surface-stability metric actually discriminates rather than
//   passing for any input. =subclock asserts the sub-clock ticks at the frame
//   rate instead of 25 Hz — must fail, proving the rate check is not vacuous.
//   sabotage REMASTER_TIMING_SABOTAGE=inert builds the "remaster"
//   engine at 60 Hz while still asserting byte-inertness against 25 Hz — must
//   fail, proving the comparison actually compares rendered pixels rather
//   than two references to the same engine. =decay asserts the UNCORRECTED
//   constant satisfies the per-second retention property — must fail, proving
//   the decay assertion has teeth and is not vacuously true.
// FALSE FINDING PREVENTED: the remaster touches nine sites inside the engine
//   that the 25 Hz gates also run. Without the inertness check, a correction
//   that accidentally fired at 25 Hz would silently re-time the VERIFIED
//   artifact, and fidelity-check would report it as a fidelity regression
//   somewhere unrelated rather than as what it is.
// LIMITATIONS: the smoothness sabotage inverts the comparison rather than
//   re-introducing the growth gating, so it proves the metric discriminates,
//   not that this exact defect is caught — re-introducing the bug would mean
//   shipping a broken mode behind a flag, which is worse. Neither check looks
//   at the surface's SHAPE: a blob that is smooth over time but wrong in
//   space would pass, which is why the browser check stays in the loop.
//   The corrections are authored, not oracle-derived, so this gate
//   cannot say they look right — only that they are self-consistent and
//   inert at 25 Hz. Pixel authority at 60 Hz stops at the rational clock,
//   which IS oracle-checkable (oracle at SOM_STEP_NUM=50 SOM_STEP_DEN=3
//   running the original C); that comparison is a manual step documented in
//   work/re/FRAMERATE.md, not part of this gate.
// STATUS: active since 2026-08-25.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webJs = join(here, '..', '..', 'web', 'js');
const sabotage = process.env.REMASTER_TIMING_SABOTAGE || '';

const { parseDat } = await import(join(webJs, 'dat.js'));
const { createFidelity, W, H, RATE_25, RATE_30, RATE_50, RATE_60, frameForMs } =
  await import(join(webJs, 'fidelity.js'));
const { createRetimer, MIX_LEVELS } = await import(join(webJs, 'retime.js'));
const { PHASES } = await import(join(webJs, 'show-data.js'));

const base = join(here, '..');
const datPath = join(base, 'src', 'w32', 'mind.dat');
if (!existsSync(datPath)) {
  console.error('preconditions absent: run work/unpack.mjs');
  process.exit(77);
}
const assets = {
  dat: parseDat(new Uint8Array(readFileSync(datPath))),
  ffx: JSON.parse(readFileSync(join(base, 'unpacked', 'ffx.json'), 'utf8')),
  sprites: JSON.parse(readFileSync(join(base, 'unpacked', 'sprites.json'), 'utf8')),
  lines: JSON.parse(readFileSync(join(base, 'unpacked', 'lines.json'), 'utf8')),
};

const LAST_FRAME = 5480;
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

function hash(buf) {
  let h = 0x811c9dc5;
  for (let i = 0; i < buf.length; i++) {
    h ^= buf[i] & 0xff; h = Math.imul(h, 0x01000193);
    h ^= (buf[i] >> 8) & 0xff; h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function engine(opts) {
  const e = createFidelity({ ...assets, ...opts });
  e.setSchedule(PHASES); e.reset();
  return e;
}

// ---- (a) inertness: remaster must not touch the verified artifact ---------
{
  // Sabotage builds the "remaster" engine at 60 Hz. It must then differ, and
  // the gate must notice — otherwise the comparison proves nothing.
  const rate = sabotage === 'inert' ? RATE_60 : RATE_25;
  const on = engine({ rate, remaster: true });
  const off = engine({});
  let differing = 0, n = 0;
  for (let f = 0; f <= LAST_FRAME; f += 37) {
    on.advanceTo(f); off.advanceTo(f); n++;
    if (hash(on.frame565) !== hash(off.frame565)) differing++;
  }
  check(differing === 0,
    `remaster is NOT inert at 25 Hz: ${differing}/${n} probe frames differ`);
  console.log(`inertness: ${n} probe frames, ${differing} differ`);
}

// ---- (b) the rational clock ----------------------------------------------
for (const rate of [RATE_25, RATE_30, RATE_50, RATE_60]) {
  const step = rate.num / rate.den;
  let prev = -1, maxD = -Infinity, minD = Infinity, last = 0;
  const N = 6000;
  for (let f = 0; f < N; f++) {
    const t = Math.floor((f * rate.num) / rate.den);
    check(t >= prev, `${rate.hz} Hz: Timer went backwards at frame ${f}`);
    if (prev >= 0) { const d = t - prev; if (d > maxD) maxD = d; if (d < minD) minD = d; }
    prev = t; last = t;
    check(frameForMs(t, rate) === f,
      `${rate.hz} Hz: frameForMs(${t}) = ${frameForMs(t, rate)}, want ${f}`);
  }
  const meanStep = last / (N - 1);
  check(Math.abs(meanStep - step) < 1e-3,
    `${rate.hz} Hz: mean step ${meanStep.toFixed(5)} ms, want ${step.toFixed(5)}`);
  check(maxD - minD <= 1,
    `${rate.hz} Hz: step jitter ${minD}..${maxD} ms exceeds one ms`);
  console.log(`clock ${String(rate.hz).padStart(3)} Hz: step ${minD}..${maxD} ms, `
    + `mean ${meanStep.toFixed(4)} (want ${step.toFixed(4)})`);
}

// ---- (c) phases land at the same show-ms at every rate --------------------
{
  const ref = engine({});
  const alt = engine({ rate: RATE_60, remaster: true });
  let mismatched = 0, n = 0;
  for (let ms = 0; ms <= LAST_FRAME * 40; ms += 1000) {
    ref.advanceTo(frameForMs(ms, RATE_25));
    alt.advanceTo(frameForMs(ms, RATE_60));
    n++;
    if (ref.state.phase !== alt.state.phase) mismatched++;
  }
  check(mismatched === 0,
    `60 Hz reaches a different phase than 25 Hz at ${mismatched}/${n} probes`);
  console.log(`phase alignment 25 vs 60 Hz: ${n} probes, ${mismatched} mismatched`);
}

// ---- (d) the corrections themselves --------------------------------------
for (const rate of [RATE_30, RATE_50, RATE_60]) {
  const rt = createRetimer(rate, true);
  const s = rt.rateScale;

  // Continuous decay: applying the corrected constant `s` times must equal
  // one application of the original. Sabotage checks the UNcorrected one.
  for (const r of [0.98, 0.9, 0.5]) {
    const c = sabotage === 'decay' ? r : rt.decayConst(r);
    const err = Math.abs(Math.pow(c, s) - r) / r;
    check(err < 1e-12,
      `${rate.hz} Hz: decayConst(${r}) compounds to ${Math.pow(c, s)}, want ${r}`);
  }

  // Durations cover the same wall-clock span.
  for (const n of [10, 25, 31]) {
    const d = rt.durFrames(n);
    check(Math.abs(d / s - n) <= 1,
      `${rate.hz} Hz: durFrames(${n}) = ${d}, want ~${(n * s).toFixed(1)}`);
  }

  // Mix levels: valid range, and the corrected level must be no further from
  // the ideal compounded retention than the uncorrected one.
  const N = MIX_LEVELS - 1;
  let improved = 0, considered = 0;
  for (let j = 1; j < N; j++) {
    const [, j2] = rt.decayLevels(j, j);
    check(Number.isInteger(j2) && j2 >= 0 && j2 <= N,
      `${rate.hz} Hz: decayLevels produced invalid level ${j2}`);
    const b = (N - j) / N;
    const want = Math.pow(b, 1 / s);
    const got = (N - j2) / N;
    considered++;
    if (Math.abs(got - want) <= Math.abs(b - want)) improved++;
  }
  check(improved === considered,
    `${rate.hz} Hz: ${considered - improved}/${considered} mix levels got worse`);
  console.log(`corrections ${String(rate.hz).padStart(3)} Hz: scale ${s.toFixed(4)}, `
    + `fade 0.98 -> ${rt.decayConst(0.98).toFixed(6)}, `
    + `${improved}/${considered} mix levels improved`);
}

// ---- (d2) the native-resolution layer -----------------------------------
//
// Two obligations. First, enabling native rendering must NOT perturb the
// 320x200 framebuffer: it is still the verified artifact, the engine keeps
// producing it every frame because downstream parts read the screen, and the
// native pass reuses the same renderer objects -- so a leaked clip rectangle
// or camera field would corrupt the next frame silently.
//
// Second, the native frame must be the SAME IMAGE at higher resolution.
// Checked by downsampling 5x6 and comparing on two axes:
//
//   INK, the ratio of total light. Catches anything that fails to reach the
//   native framebuffer at all, and anything drawn at the wrong size. Both
//   real defects found here were invisible to structure alone: a vector line
//   drawn 1px wide measured ink 0.78, and lens flares pasted at their source
//   pixel size measured 0.94 -- while still correlating 0.87 and 0.86.
//
//   STRUCTURE at 20x13 blocks, which tests placement and lighting rather
//   than texture detail. Per-PIXEL correlation is deliberately not used: a
//   native render resolves genuinely finer detail, so it falls with scale by
//   design (the city measures 0.77 per-pixel, 0.93 at 20x13 and 0.99 at 5x3)
//   and a per-pixel bar would punish the very thing this mode is for.
//
// The 0.80 floor is set by the parts carrying the film-scratch overlay, and
// the reason is structural rather than a defect: the plates are 320x201 and
// composite through a SATURATING blend, so block-replicating the grain and
// then saturating is not the same as saturating and then replicating. Parts
// without scratch measure 0.96-0.99 (tunnel 6_02, lines); parts with it
// measure 0.81-0.96 (city, tunnel 6_08). The grain has no further detail to
// give at any resolution, so there is nothing to fix -- only to bound.
{
  // Frames spanning every part that has a native path.
  const NATIVE_MS = [
    9500, 11500,            // tunnel 6_02
    68000, 76000, 84000,    // city
    97000,                  // lines (vector)
    165000, 177000, 183000, // greets
  ];
  const lum = (v) => 0.299 * (((v >> 11) & 31) * 8.226)
    + 0.587 * (((v >> 5) & 63) * 4.048) + 0.114 * ((v & 31) * 8.226);
  const BW = 20, BH = 13;
  // Sabotage draws the vector line art with a one-pixel pen: the real defect.
  const nat = engine(sabotage === 'nativeink'
    ? { native: true, native3d: true, nativePen: 1 }
    : { native: true, native3d: true });
  const plain = engine({});
  let perturbed = 0, checked = 0, rWorst = 1, inkWorst = 1, inkPeak = 1;
  for (const ms of NATIVE_MS) {
    const f = frameForMs(ms, RATE_25);
    nat.advanceTo(f); plain.advanceTo(f);
    if (hash(nat.frame565) !== hash(plain.frame565)) perturbed++;
    if (!nat.nativeValid) continue;
    const NWr = nat.nativeSize.w, NHr = nat.nativeSize.h;
    const sx = NWr / W, sy = NHr / H;
    const n = nat.frameNative, fb = nat.frame565;
    const A = new Float64Array(BW * BH), Bv = new Float64Array(BW * BH);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let acc = 0;
        for (let j = 0; j < sy; j++) {
          const r = (y * sy + j) * NWr + x * sx;
          for (let i = 0; i < sx; i++) acc += lum(n[r + i]);
        }
        const bi = ((y * BH / H) | 0) * BW + ((x * BW / W) | 0);
        A[bi] += acc / (sx * sy); Bv[bi] += lum(fb[y * W + x]);
      }
    }
    let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
    const c = BW * BH;
    for (let i = 0; i < c; i++) {
      sa += A[i]; sb += Bv[i]; saa += A[i] * A[i];
      sbb += Bv[i] * Bv[i]; sab += A[i] * Bv[i];
    }
    const r = (c * sab - sa * sb) / Math.sqrt((c * saa - sa * sa) * (c * sbb - sb * sb));
    const ink = sa / sb;
    if (r < rWorst) rWorst = r;
    if (ink < inkWorst) inkWorst = ink;
    if (ink > inkPeak) inkPeak = ink;
    checked++;
  }
  check(perturbed === 0,
    `native rendering perturbed the 320x200 framebuffer on ${perturbed} frames`);
  check(checked === NATIVE_MS.length,
    `expected ${NATIVE_MS.length} native frames, got ${checked} — a part lost `
    + `its native path`);
  check(inkWorst >= 0.85 && inkPeak <= 1.15,
    `native ink ratio spans [${inkWorst.toFixed(3)}, ${inkPeak.toFixed(3)}], `
    + `outside [0.85, 1.15] — something is drawn at the wrong size or is not `
    + `reaching the native framebuffer`);
  check(rWorst >= 0.80,
    `native structural correlation falls to ${rWorst.toFixed(4)} at ${BW}x${BH} `
    + `blocks (floor 0.80) — placement, not just detail, differs from the `
    + `320x200 render`);
  console.log(`native layer: ${checked} frames over ${new Set(NATIVE_MS).size} `
    + `probes, 320x200 perturbed on ${perturbed}, worst r ${rWorst.toFixed(4)}, `
    + `ink [${inkWorst.toFixed(3)}, ${inkPeak.toFixed(3)}]`);
}

// ---- (e) a higher frame rate must be temporally SMOOTHER -----------------
//
// The marching cubes are INCREMENTAL: MC_Grow_Neighbours dilates the active
// cell set by one cell and the emit pass prunes it back to the cells that are
// actually inside. Dilate and prune are a matched pair and must both run
// every frame. Gating the dilate to a 25 Hz sub-clock — which the first
// version of the remaster did, on the mistaken theory that growth was an
// animation — erodes the boundary ring that detects newly-inside cells, and
// the blob visibly breaks up.
//
// The invariant needs no reference data: at a higher rate the surface moves
// LESS between frames, so the mesh must change LESS per frame. Anything that
// makes it change more is tracking the field worse than 25 Hz does.
function blobStability(rate, remaster) {
  const e = engine({ rate, remaster });
  const f0 = Math.floor((89600 * rate.den) / rate.num);
  const f1 = Math.floor((106200 * rate.den) / rate.num);
  let prev = null, sum = 0, n = 0, mx = 0;
  for (let f = f0; f <= f1; f++) {
    e.advanceTo(f);
    const p = e._debug().blob?.mesh?.nbPolys ?? 0;
    if (!p) { prev = null; continue; }
    if (prev !== null) {
      const d = Math.abs(p - prev) / prev;
      sum += d; n++; if (d > mx) mx = d;
    }
    prev = p;
  }
  return { mean: sum / n, max: mx, n };
}
{
  const ref = blobStability(RATE_25, false);
  console.log(`blob stability 25 Hz reference: mean ${(100 * ref.mean).toFixed(2)}% `
    + `max ${(100 * ref.max).toFixed(1)}% over ${ref.n} frames`);
  for (const rate of [RATE_30, RATE_60]) {
    const r = blobStability(rate, true);
    const ok = sabotage === 'smoothness' ? r.mean > ref.mean : r.mean <= ref.mean;
    check(ok, `${rate.hz} Hz blob is JUMPIER than 25 Hz `
      + `(${(100 * r.mean).toFixed(2)}% vs ${(100 * ref.mean).toFixed(2)}%) `
      + `— the growth step is not keeping up with the field`);
    // A single frame should never lurch further than the 25 Hz worst case.
    check(r.max <= ref.max * 1.10,
      `${rate.hz} Hz worst single-frame jump ${(100 * r.max).toFixed(1)}% `
      + `exceeds the 25 Hz worst ${(100 * ref.max).toFixed(1)}%`);
    console.log(`blob stability ${String(rate.hz).padStart(3)} Hz remaster:  `
      + `mean ${(100 * r.mean).toFixed(2)}% max ${(100 * r.max).toFixed(1)}% `
      + `over ${r.n} frames`);
  }
}

// ---- (f) probabilistic triggers must be rolled 25x/second at any rate -----
//
// Scaling a per-frame probability by widening the mask in
// `(random() & MASK) === k` corrupts the DISTRIBUTION, because the widened
// value is usually not a power-of-two-minus-one: at 60 Hz 0x3f became 0x99
// (fires 1/16 instead of 1/64) and at 30 Hz it became 0x4c, whose bit 0 is
// clear, so the effect could never fire at all. Triggers are rolled on the
// 25 Hz sub-clock instead, keeping the authored mask.
//
// Fire COUNTS cannot be compared across rates — the RNG stream legitimately
// differs, and a part yields only a handful of events — so the checkable
// property is the mechanism: the sub-clock must tick 25x/second everywhere.
for (const rate of [RATE_25, RATE_30, RATE_50, RATE_60]) {
  const e = engine({ rate, remaster: rate !== RATE_25 });
  const f1 = Math.floor((60000 * rate.den) / rate.num);
  let ticks = 0;
  for (let f = 0; f <= f1; f++) { e.advanceTo(f); if (e._debug().isSub25) ticks++; }
  const perSec = ticks / 60;
  const want = sabotage === 'subclock' ? rate.hz : 25;
  check(Math.abs(perSec - want) < 0.1,
    `${rate.hz} Hz: sub-clock ticks ${perSec.toFixed(3)}/s, want ${want}/s — `
    + `probabilistic triggers would fire at the wrong rate`);
  console.log(`sub-clock ${String(rate.hz).padStart(3)} Hz: `
    + `${perSec.toFixed(3)} ticks/s over ${f1 + 1} frames`);
}

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('\nPASS');
