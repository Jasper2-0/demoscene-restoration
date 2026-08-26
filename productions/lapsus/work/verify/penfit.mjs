// penfit.mjs — what should the hair pen be at native resolution?
//
//   node productions/lapsus/work/verify/penfit.mjs
//   node productions/lapsus/work/verify/penfit.mjs --widths=1920
//
// A MANUAL HARNESS, NOT A GATE. It produces the constant PEN_AA_MARGIN in
// web/js/present.js and the table in work/re/RESOLUTION.md; remaster-native.mjs
// is what then holds that constant in place.
//
// THE PROBLEM. glLineWidth(3.0f) @0x424173 is in DEVICE pixels, and HAIR_VS
// expands wide lines to triangles by exactly that many. At scale 3 a strand
// keeps its three pixels and loses two thirds of its angular thickness, so
// krediili and hairball -- which are nothing but hair -- go dim and wispy. It is
// the one quantity in this renderer that a change of resolution invalidates.
//
// WHY NOT JUST MULTIPLY BY THE SCALE. state-of-mind asked the same question and
// measured the answer (work/re/RESOLUTION.md:313-330): at scale 5.5 from a base
// pen of 1, the fitted optimum was 8, not 5.5. The reason is that at low
// resolution the antialiasing taps carry a real share of the stroke's ink, and
// that share does NOT scale. Their warning is the important part: "a 1-pixel pen
// still reads r = 0.87 while rendering the art 22% too faint" -- correlation
// cannot see this. Only ink can.
//
// THE MODEL. Ink of a stroke is length_px * (pen + c), c being the per-edge
// coverage margin in device pixels. Compare by MEAN luminance, the scale-free
// form, since the sum grows as s^2 and so does the pixel count:
//
//     mean(s,p) ~ s*L*(p+c) / (s^2*N) = L*(p+c)/(s*N)
//     equal to mean(1,3)  =>  p = s*(3+c) - c   ==   3s + c(s-1)
//
// MEAN, NOT SUM. A sum-based ink ratio is off by a factor of s by construction
// and would "prove" any pen right. This is the easiest thing here to get
// backwards.
//
// FOUR THINGS THAT MAKE THE MEASUREMENT MEAN WHAT IT SAYS:
//
//   1. NO RESAMPLER IN THE PATH. compare.mjs's grayOf/rgbOf always run
//      `scale=640:480` first, and bicubic does not conserve total light --
//      which is the entire property being measured. This file reads raw RGB at
//      each frame's OWN resolution.
//   2. INK IS A TRUE INTEGRAL HERE. The acc textures are RGBA8 and the default
//      framebuffer carries no sRGB conversion, and hair blends ONE/ONE, so the
//      stored bytes ARE the additive quantity. (This would not hold against the
//      video capture, which is why the fit is against our own 640x480 render.)
//   3. HAIR IS ISOLATED BY DIFFERENCING, via ?nohair=1 -- the trick timing.mjs
//      uses via ?objects=0. Exact under an additive blend EXCEPT where it
//      saturates, so the saturated fraction is reported on both sides.
//   4. PEHKO IS A NEGATIVE CONTROL. Its hair draw is already suppressed, so its
//      ink must not move with ?pen=. If it does, this is measuring something
//      other than hair and every number below is void.
//
// AND THE CROSS-SCALE CHECK IS THE REAL TEST OF THE MODEL: one c fitted at three
// scales, or the linear-plus-offset shape is wrong and the doc says so rather
// than shipping a one-resolution fit dressed up as physics.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { withDemo } from '../../../../tools/inspect/demo.mjs';
import { defaultPlan } from '../../../../tools/inspect/plan.mjs';

const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) ?? `--${n}=${d}`).slice(n.length + 3);
const WIDTHS = arg('widths', '1280,1920,2304').split(',').map(Number);
const MARGINS = arg('margins', '0,0.5,1,1.5,2').split(',').map(Number);
const HAIR_PARTS = ['krediili', 'hairball'];
const BASE_W = 640;
const PEN_BASE = 3.0;

const pen = (s, c) => PEN_BASE * s + c * (s - 1);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lapsus-penfit-'));
let nWritten = 0;
const keep = (p) => { const q = path.join(tmp, `k${nWritten++}.png`); fs.copyFileSync(p, q); return q; };

/**
 * One frame as raw RGB at ITS OWN resolution. Deliberately not compare.mjs's
 * rgbOf, which scales to 640x480 first.
 */
const rawRGB = (png) => execFileSync('ffmpeg',
  ['-v', 'error', '-i', png, '-vf', 'format=rgb24', '-f', 'rawvideo', '-'],
  { maxBuffer: 1 << 30 });

/** BT.601 mean luma over the whole frame, plus the saturated fraction. */
function stats(png) {
  const b = rawRGB(png);
  let sum = 0, sat = 0;
  const n = b.length / 3;
  for (let i = 0; i < b.length; i += 3) {
    const r = b[i], g = b[i + 1], bl = b[i + 2];
    sum += 0.299 * r + 0.587 * g + 0.114 * bl;
    if (r === 255 || g === 255 || bl === 255) sat++;
  }
  return { mean: sum / n, sat: sat / n, n };
}

/**
 * Mean luma per BLOCK on a GRID, for the structure check. 20x15 is exactly
 * 32x32 in 640x480 space and divides 1280/1920/2304 evenly on both axes, so the
 * grid is exact at every scale with no partial blocks.
 */
function blocks(png, w, h, bx = 20, by = 15) {
  const b = rawRGB(png);
  const out = new Float64Array(bx * by);
  // COUNT THE PIXELS, do not assume w/bx is a whole number. 640x480 and
  // 1920x1440 divide exactly; 2304x1728 does not (2304/20 = 115.2), and a
  // uniform cw*ch divisor would then scale the edge blocks wrongly -- a bias
  // that lives at the frame border, which is where a wrong pen shows first.
  const cnt = new Float64Array(bx * by);
  const cw = w / bx, ch = h / by;
  for (let y = 0; y < h; y++) {
    const byi = Math.min(by - 1, Math.floor(y / ch));
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const k = byi * bx + Math.min(bx - 1, Math.floor(x / cw));
      out[k] += 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2];
      cnt[k]++;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = cnt[i] ? out[i] / cnt[i] : 0;
  return out;
}

const pearson = (a, b) => {
  const n = a.length;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let sa = 0, sb = 0, sab = 0;
  for (let i = 0; i < n; i++) { const u = a[i] - ma, v = b[i] - mb; sa += u * u; sb += v * v; sab += u * v; }
  // ZERO VARIANCE MAKES r UNDEFINED, NOT ZERO. A flat frame that matches
  // perfectly would otherwise be scored as total disagreement.
  if (sa <= 1e-12 || sb <= 1e-12) return null;
  return sab / Math.sqrt(sa * sb);
};

/** Render a fixed sample list under one query. One page load per call. */
async function shoot(label, extra, parts) {
  return withDemo('lapsus', extra, async (api) => {
    const plan = defaultPlan(api.schedule, 4).filter((s) => parts.includes(s.part.toLowerCase()));
    const rows = [];
    for (const s of plan) {
      const { pngPath } = await api.render(s.part, s.local);
      rows.push({ key: `${s.part}@${s.local}`, part: s.part, png: keep(pngPath) });
    }
    const dims = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      return { w: c.width, h: c.height, samples: window.__lapsusPresent?.samples ?? null };
    });
    process.stdout.write(`  ${label}: ${rows.length} frames at ${dims.w}x${dims.h}\n`);
    return { rows, dims };
  });
}

console.log('penfit lapsus — fitting the hair pen for native resolution\n');

// ---- the scale-1 reference. Same code path as every native frame below: ?pen=
//      is NOT gated behind ?remaster precisely so this is true.
const baseOn = await shoot('base  hair on ', ['remaster=640', `pen=${PEN_BASE}`], HAIR_PARTS);
const baseOff = await shoot('base  hair off', ['remaster=640', `pen=${PEN_BASE}`, 'nohair=1'], HAIR_PARTS);

const baseInk = new Map();
for (let i = 0; i < baseOn.rows.length; i++) {
  const on = stats(baseOn.rows[i].png), off = stats(baseOff.rows[i].png);
  baseInk.set(baseOn.rows[i].key, { ink: on.mean - off.mean, sat: on.sat });
}
console.log('\n  scale-1 hair ink (mean luma, hair on minus hair off):');
for (const [k, v] of baseInk) console.log(`    ${k.padEnd(20)} ${v.ink.toFixed(4)}   sat ${(v.sat * 100).toFixed(2)}%`);

// HAIR IS ADDITIVE (blendFunc ONE, ONE), SO ITS INK CANNOT BE NEGATIVE. If the
// differencing says the hair-off frame is BRIGHTER, then ?nohair=1 is changing
// something besides the hair and every ratio below would be fitted against a
// reference that does not exist. This is not a hypothetical guard: reusing
// Part_Pehko's `hairSuppressed` for the flag read hairball at -88 mean luma,
// because that flag also switches the particle systems on. Refuse to fit.
{
  const bad = [...baseInk].filter(([, v]) => v.ink <= 0);
  if (bad.length) {
    console.error(`\n  *** ${bad.length}/${baseInk.size} samples have NON-POSITIVE hair ink:`);
    for (const [k, v] of bad) console.error(`      ${k}  ${v.ink.toFixed(4)}`);
    console.error('  An additive pass cannot subtract light. ?nohair=1 is changing more');
    console.error('  than the hair draw — fix the isolation before fitting anything.');
    process.exit(1);
  }
}

// ---- the negative control. pehko's hair draw is suppressed, so ?pen= must not
//      reach it. If this moves, nothing below is measuring hair.
{
  const a = await shoot('ctrl  pehko pen=3', ['remaster=640', 'pen=3'], ['pehko']);
  const b = await shoot('ctrl  pehko pen=9', ['remaster=640', 'pen=9'], ['pehko']);
  let worst = 0;
  for (let i = 0; i < a.rows.length; i++)
    worst = Math.max(worst, Math.abs(stats(a.rows[i].png).mean - stats(b.rows[i].png).mean));
  console.log(`\n  CONTROL pehko: worst mean-luma shift between pen 3 and pen 9 = ${worst.toExponential(2)}`);
  if (worst > 1e-9) console.log('    *** THE CONTROL MOVED. This is not measuring hair. Everything below is void.');
  else console.log('    ok — the pen does not reach a part whose hair draw is suppressed');
}

// ---- the sweep
const fits = [];
for (const W of WIDTHS) {
  const s = W / BASE_W;
  console.log(`\n=== width ${W}  (scale ${s})`);
  const off = await shoot(`  ${W} hair off`, [`remaster=${W}`, 'nohair=1'], HAIR_PARTS);
  const offStats = off.rows.map((r) => stats(r.png));
  if (off.dims.samples !== baseOn.dims.samples) {
    console.log(`  *** MSAA DIFFERS: base ${baseOn.dims.samples} samples, ${W} ${off.dims.samples}.`);
    console.log('      The AA margin is not one constant across these two, and a single');
    console.log('      fitted c would be averaging two regimes. Report per sample count.');
  }

  const table = [];
  for (const c of MARGINS) {
    const p = pen(s, c);
    const on = await shoot(`  ${W} pen ${p.toFixed(3)} (c=${c})`, [`remaster=${W}`, `pen=${p}`], HAIR_PARTS);
    const ratios = [];
    let peakSat = 0, worstR = 1;
    for (let i = 0; i < on.rows.length; i++) {
      const key = on.rows[i].key;
      const st = stats(on.rows[i].png);
      const ink = st.mean - offStats[i].mean;
      ratios.push({ key, ratio: ink / baseInk.get(key).ink });
      peakSat = Math.max(peakSat, st.sat);
      const r = pearson(blocks(on.rows[i].png, on.dims.w, on.dims.h),
                        blocks(baseOn.rows[i].png, baseOn.dims.w, baseOn.dims.h));
      if (r !== null) worstR = Math.min(worstR, r);
    }
    const vals = ratios.map((x) => x.ratio).sort((a, b) => a - b);
    const median = vals[vals.length >> 1];
    const worst = vals.reduce((a, b) => (Math.abs(Math.log(a)) > Math.abs(Math.log(b)) ? a : b));
    table.push({ c, p, median, worst, cost: Math.abs(Math.log(worst)), peakSat, worstR });
    console.log(`      ink median ${median.toFixed(4)}  worst ${worst.toFixed(4)}`
      + `  r@20x15 ${worstR.toFixed(4)}  sat ${(peakSat * 100).toFixed(2)}%`);
  }

  console.log(`\n  c      pen     ink med   ink worst   |log|    r@20x15   sat%`);
  for (const t of table)
    console.log(`  ${String(t.c).padEnd(6)} ${t.p.toFixed(3).padStart(6)}  ${t.median.toFixed(4)}    `
      + `${t.worst.toFixed(4)}    ${t.cost.toFixed(4)}   ${t.worstR.toFixed(4)}   ${(t.peakSat * 100).toFixed(2)}`);

  // Linear interpolation on the MEDIAN ink ratio, which is linear in the pen by
  // the model above -- so the best c generally lies BETWEEN two sweep points and
  // the grid does not have to be fine.
  let best = table.reduce((a, b) => (a.cost < b.cost ? a : b));
  let cStar = best.c;
  for (let i = 0; i + 1 < table.length; i++) {
    const [lo, hi] = [table[i], table[i + 1]];
    if ((lo.median - 1) * (hi.median - 1) <= 0 && lo.median !== hi.median) {
      cStar = lo.c + (1 - lo.median) * (hi.c - lo.c) / (hi.median - lo.median);
      break;
    }
  }
  console.log(`  -> best grid point c = ${best.c} (pen ${best.p.toFixed(3)}), `
    + `interpolated c* = ${cStar.toFixed(3)} (pen ${pen(s, cStar).toFixed(3)})`);
  fits.push({ W, s, best: best.c, cStar, table });
}

// ---- the cross-scale check
console.log('\n=== cross-scale');
console.log('  width   scale   best c   interpolated c*');
for (const f of fits)
  console.log(`  ${String(f.W).padEnd(7)} ${String(f.s).padEnd(7)} ${String(f.best).padEnd(8)} ${f.cStar.toFixed(3)}`);
const cs = fits.map((f) => f.cStar);
const spread = Math.max(...cs) - Math.min(...cs);
const mean = cs.reduce((a, b) => a + b, 0) / cs.length;
console.log(`\n  c* spread across ${fits.length} scales: ${spread.toFixed(3)}  (mean ${mean.toFixed(3)})`);
if (spread > 0.35)
  console.log('  *** c DRIFTS WITH SCALE. The linear-plus-offset model does not hold here;\n'
    + '      do not ship a constant fitted at one resolution as if it were physics.');
else
  console.log('  one constant holds across every scale tested — the model\'s shape is right.');
console.log(`\n  RECOMMENDED  PEN_AA_MARGIN = ${mean.toFixed(2)}   (web/js/present.js)`);

fs.rmSync(tmp, { recursive: true, force: true });
