// remaster-native.mjs — at native resolution, is it the same show with more
// detail in the places that can carry any?
//
//   node productions/nowhere/work/verify/remaster-native.mjs
//   REMASTER_NATIVE_SABOTAGE=thin node .../remaster-native.mjs     (must FAIL)
//
// PRECONDITIONS: NONE, and it must never exit 77 — see remaster-inert.mjs for
// why a skip would launder every sabotage below.
//
// WHY THIS IS NOT LAPSUS'S GATE. That one scores a whole-frame ink ratio and a
// coarse-block correlation. Here that would be nearly vacuous, and the measured
// numbers say so: 11 instances of the `backgr` plugin blit a 640x480 JPEG over
// the WHOLE frame at layer 0 on 10 of the 12 scenes, POINT-filtered, so at an
// integer scale those pixels are unchanged BY CONSTRUCTION. A whole-frame
// number reads ~1.000 on most parts and cannot see whether the 3D drawn over
// them is right at all.
//
// The same fact supplies the fix. Because the backdrop tier is exact, the
// pixels that are NOT exact are the 3D tier, so the mask comes free — no second
// page load, no `?backdrop=0` added to shipped code, no tolerance to argue
// about. See work/verify/supersample.mjs for why the equality is exact rather
// than approximate.
//
// MEASURED 2026-08-27 at 1920x1440 (scale 3), one sample per part, 33 parts:
//
//   identFrac   median 0.824, range 0.037 (kaleido) .. 0.965 (fire)
//   ink|M       median 0.9996, range 0.9976 .. 1.0172
//   r|M @20x15  median 0.9989, worst 0.9934
//   changed     32.4% of pixel area on average -- the payoff, measured
//
// The bounds below come from that table, not from a guess. Note especially that
// there is NO per-sample identFrac floor: kaleido legitimately reads 0.037,
// because `kaleidoback` is an ALPHA-BLENDED 640x480 overlay at layer 1 and so
// inherits every changed pixel underneath it. A per-sample floor would have
// failed a correct frame.
//
// AND THE MOST IMPORTANT ASSERTION IS NOT A METRIC. If a bug silently fell back
// to 640x480, identFrac would read 1.000, the mask would be empty and every
// other number would be vacuous — so SIZE is checked first, and `nosize` exists
// to prove it. (Under `nosize` the block-sum step cannot run at all, since a
// 640x480 frame is not an integer 3x downsample of itself at scale 3; the loop
// reports the size failure once rather than 33 derived ones.)
//
// WHAT THE SABOTAGES ACTUALLY SHOWED, including where they contradicted what I
// expected. Measured:
//
//   nosize  SIZE fails alone                                   as designed
//   linear  EXACTNESS 0.824 -> 0.152, ink and r UNMOVED         single-metric
//   nofg    ink 0.0055, r -0.3245; GAIN still PASSES at 35.3%   see below
//   thin    ink 0.7949 (kubusback), r 0.9228                    see below
//   stale   ROUND-TRIP alone                                    as designed
//
// `linear` is the clean one: it moves EXACTNESS and nothing else, which is the
// evidence that the exactness check is load-bearing rather than a restatement
// of the other two.
//
// INK AND STRUCTURE ARE **NOT** INDEPENDENTLY LOAD-BEARING HERE, and I am not
// going to claim they are. Every sabotage that trips one trips the other:
// `nofg` takes ink to 0.0055 and r to -0.32, `thin` takes ink to 0.795 and r to
// 0.923. lapsus's gate could show that separation with a matched pair; this one
// cannot, and the honest reading is that over a mask this sparse the two
// measure nearly the same thing. Both are kept because they fail with different
// NUMBERS and the numbers are diagnostic, not because either is redundant with
// the other in principle.
//
// `thin` is the one worth reading twice: it restores the pre-fix
// one-device-pixel wireframe, i.e. the actual defect minid3d7's line expansion
// exists to fix. It reads 0.795 rather than the ~0.33 a bare thickness ratio
// would suggest, because the mask covers the whole kubus scene and the stroke
// is a minority of it. Diluted, and still comfortably outside the bound.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withDemo } from '../../../../tools/inspect/demo.mjs';
import { defaultPlan } from '../../../../tools/inspect/plan.mjs';
import {
  blockSums, baseBytes, identityMask, maskedMean, maskedBlocks, pairedCorr,
} from './supersample.mjs';

const SAB = process.env.REMASTER_NATIVE_SABOTAGE ?? '';
const WIDTH = 1920, HEIGHT = 1440, SCALE = 3;

// Measured 0.9976..1.0172; a margin either side, tight enough that the real
// defect this exists to catch cannot hide. An un-expanded one-device-pixel
// wireframe (sabotage `thin`) reads 0.7949 on kubusback.
const INK_LO = 0.95, INK_HI = 1.06;
// Measured worst 0.9934.
const R_FLOOR = 0.97;
// Measured median 0.824. The `linear` sabotage drives every sample to ~0.
const IDENT_MEDIAN = 0.60;
// Measured: every part changes at least 3.5% of the frame.
const GAIN_MIN = 0.02, GAIN_FRAC = 0.60;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nowhere-native-'));
let nWritten = 0;
const keep = (p) => { const q = path.join(tmp, `k${nWritten++}.png`); fs.copyFileSync(p, q); return q; };

let failures = 0;
const fail = (m) => { failures++; console.log(`  FAIL  ${m}`); };
const ok = (m) => console.log(`  ok    ${m}`);

// Sabotages are injected by monkeypatching the live device from inside the N
// page, so no debug query parameter is added to shipped code. main.js already
// wraps DrawPrimitive/SetTexture this way for its own frame counters, so the
// technique is the production's own.
const PATCH = {
  // The real defect the line expansion fixes: put the wireframe back to one
  // DEVICE pixel, which is what GL gives when nobody widens it.
  thin: () => { window.__demo.device.lineWidth = 1 / window.__demo.device.renderScale; },
  // Break the backdrop's exactness without touching the 3D.
  linear: () => {
    const d = window.__demo.device, f = d.SetTextureStageState.bind(d);
    d.SetTextureStageState = (st, type, val) =>
      f(st, type, (type === 16 || type === 17) ? 2 : val);   // MAG/MINFILTER -> LINEAR
  },
  // Drop every 3D draw, keep every 2D one: D3DFVF_XYZRHW is 0x004.
  nofg: () => {
    const d = window.__demo.device;
    const dp = d.DrawPrimitive.bind(d), di = d.DrawIndexedPrimitive.bind(d);
    d.DrawPrimitive = (pt, fvf, ...a) => ((fvf & 0x004) ? dp(pt, fvf, ...a) : 0);
    d.DrawIndexedPrimitive = (pt, fvf, ...a) => ((fvf & 0x004) ? di(pt, fvf, ...a) : 0);
  },
};

/** One sample per part: 33 parts, two loads, and every tier represented. */
function samplePlan(schedule) {
  const full = defaultPlan(schedule, 4);
  const seen = new Map();
  for (const s of full) if (!seen.has(s.part)) seen.set(s.part, s);
  return [...seen.values()];
}

async function shoot(label, extra, plan = null, patch = null) {
  return withDemo('nowhere', extra, async (api) => {
    if (patch) await api.page.evaluate(patch);
    const use = plan ?? samplePlan(api.schedule);
    const rows = [];
    for (const s of use) {
      const { pngPath } = await api.render(s.part, s.local);
      rows.push({ key: `${s.part}@${s.local}`, part: s.part, png: keep(pngPath) });
    }
    const shape = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      const p = window.__nowherePresent ?? null;
      return {
        canvasW: c.width, canvasH: c.height,
        rect: window.__demo.frameRect(),
        renderScale: window.__demo.device.renderScale,
        present: p && { w: p.w, h: p.h, scale: p.scale, fallback: p.fallback, samples: p.samples },
      };
    });
    console.log(`  rendered ${label}: ${rows.length} samples at ${shape.canvasW}x${shape.canvasH}`);
    if (api.errors.length) console.log(`  note  ${label} errors: ${api.errors.join(' | ')}`);
    return { rows, shape, plan: use };
  });
}

console.log(`remaster-native nowhere${SAB ? `  [SABOTAGE ${SAB}]` : ''}`);

const nativeExtra = SAB === 'nosize' ? ['remaster=640'] : [`remaster=${WIDTH}`];
const patch = PATCH[SAB] ? `(${PATCH[SAB].toString()})()` : null;

const A = await shoot('A (640x480)', []);
const N = await shoot(`N (${nativeExtra.join('&')}${SAB && patch ? ` +${SAB}` : ''})`,
                      nativeExtra, A.plan, patch);

// ---- SIZE, first: without it every metric below is trivially perfect.
{
  const p = N.shape.present;
  if (!p) fail('N exposes no __nowherePresent — the flag did not take effect');
  else if (p.fallback) fail('N fell back — the drawing buffer was clamped, not a native render');
  else if (p.w !== WIDTH || p.h !== HEIGHT || p.scale !== SCALE
           || N.shape.canvasW !== WIDTH || N.shape.canvasH !== HEIGHT
           || N.shape.renderScale !== SCALE)
    fail(`SIZE: N is ${p.w}x${p.h} scale ${p.scale} (shim ${N.shape.renderScale}), `
       + `expected ${WIDTH}x${HEIGHT} scale ${SCALE}`);
  else if (p.samples !== 0)
    fail(`SIZE: ${p.samples} MSAA samples — the exactness metric needs none`);
  else if (N.shape.rect.w !== 637 * SCALE || N.shape.rect.h !== 472 * SCALE)
    fail(`SIZE: frameRect() is ${N.shape.rect.w}x${N.shape.rect.h}, `
       + `expected ${637 * SCALE}x${472 * SCALE}`);
  else ok(`SIZE: ${WIDTH}x${HEIGHT}, shim scale ${SCALE}, frameRect ${N.shape.rect.w}x${N.shape.rect.h}`);
}

// ---- the mask, and everything measured over it
const rows = [];
for (let i = 0; i < A.rows.length; i++) {
  const b = baseBytes(A.rows[i].png, A.shape.canvasW, A.shape.canvasH);
  let nn, ident;
  try {
    nn = blockSums(N.rows[i].png, N.shape.canvasW, N.shape.canvasH, SCALE);
    ident = identityMask(b, nn, SCALE);
  } catch (e) {
    // A non-integer scale cannot be box-downsampled; that is a SIZE failure and
    // has already been reported. Do not also report 33 metric failures for it.
    if (!failures) fail(`supersample: ${e.message}`);
    break;
  }
  const baseInk = maskedMean(b, ident.mask, 1);
  const ink = baseInk > 0.5 ? maskedMean(nn, ident.mask, SCALE) / baseInk : 1;
  const r = pairedCorr(maskedBlocks(nn, ident.mask, b.W, b.H, 20, 15, SCALE),
                       maskedBlocks(b, ident.mask, b.W, b.H, 20, 15, 1));
  rows.push({ part: A.rows[i].part, ident: ident.identFrac, gain: 1 - ident.identFrac, ink, r });
}

if (rows.length) {
  console.log('\n  part                  ident   gain%   ink|M     r|M');
  for (const x of rows) {
    console.log(`  ${x.part.padEnd(20)} ${x.ident.toFixed(3)}  ${(x.gain * 100).toFixed(1).padStart(5)}  `
      + `${x.ink.toFixed(4)}  ${x.r === null ? '  flat' : x.r.toFixed(4)}`);
  }

  const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  const identMed = med(rows.map((x) => x.ident));
  const inkWorst = rows.reduce((a, b) => (Math.abs(Math.log(a.ink)) > Math.abs(Math.log(b.ink)) ? a : b));
  const rs = rows.filter((x) => x.r !== null).map((x) => x.r);
  const gained = rows.filter((x) => x.gain >= GAIN_MIN).length / rows.length;

  // 1. EXACTNESS — the POINT-filtering decision, made checkable. These pixels
  //    are not "close enough" to what ships today; they are the same bytes.
  console.log(`\n  identFrac median ${identMed.toFixed(3)}  (floor ${IDENT_MEDIAN})`);
  if (identMed < IDENT_MEDIAN)
    fail(`EXACTNESS: median identFrac ${identMed.toFixed(3)} < ${IDENT_MEDIAN} — the backdrop `
       + 'tier is no longer bit-identical after a box-downsample');
  else ok(`EXACTNESS: median ${(identMed * 100).toFixed(1)}% of pixels are bit-identical to the artifact`);

  // 2. GAIN — the native path is not a no-op, and how much of the frame it
  //    actually reaches. This is ALSO the measurement of the payoff, which is
  //    why it prints a percentage rather than just passing.
  //
  //    IT DOES NOT CATCH A VANISHED FOREGROUND, which is what I first wrote
  //    here and the `nofg` sabotage disproved: dropping every 3D draw still
  //    leaves those pixels DIFFERENT from the artifact, so the mask stays large
  //    and GAIN still read 35.3%. What catches a missing foreground is INK and
  //    STRUCTURE, which went to 0.0055 and -0.3245. Kept, but for the narrower
  //    claim it can actually support.
  console.log(`  ${(gained * 100).toFixed(0)}% of parts change at least ${GAIN_MIN * 100}% of the frame`
    + `  (floor ${GAIN_FRAC * 100}%)`);
  if (gained < GAIN_FRAC)
    fail(`GAIN: only ${(gained * 100).toFixed(0)}% of parts changed anything — is the 3D being drawn?`);
  else ok(`GAIN: mean ${(rows.reduce((s, x) => s + x.gain, 0) / rows.length * 100).toFixed(1)}% `
        + 'of pixel area gains real detail');

  // 3. INK over the mask — total light where the 3D actually is.
  console.log(`  ink|M worst ${inkWorst.ink.toFixed(4)} at ${inkWorst.part}  [${INK_LO}, ${INK_HI}]`);
  if (inkWorst.ink < INK_LO || inkWorst.ink > INK_HI)
    fail(`INK: ${inkWorst.part} renders ${inkWorst.ink.toFixed(4)} of the artifact's light`);
  else ok(`INK: every part within [${INK_LO}, ${INK_HI}]`);

  // 4. STRUCTURE over the mask — the same picture, not just the same amount.
  const rWorst = Math.min(...rs);
  console.log(`  r|M@20x15 median ${med(rs).toFixed(4)}, worst ${rWorst.toFixed(4)}  (floor ${R_FLOOR})`);
  if (!(rWorst >= R_FLOOR)) fail(`STRUCTURE: worst r|M ${rWorst.toFixed(4)} < ${R_FLOOR}`);
  else ok(`STRUCTURE: worst r|M ${rWorst.toFixed(4)} >= ${R_FLOOR}`);
}

// ---- ISOLATION. A fresh page rendering ONE part, at both scales.
//
// THE WHOLE-SHOW RUN ABOVE CANNOT SEE AN ORDER-DEPENDENT FAULT, and one got
// through: the line expansion was being CULLED (GL never culls lines, so kubus
// draws wireframe without ever setting D3DRS_CULLMODE, and the shim's default
// is D3DCULL_CCW). Rendered alone, kubus's wireframe vanished completely --
// 18% darker at every sampled instant. Rendered after the other 32 parts, some
// earlier effect had left CULLMODE at NONE and it came back, so this gate
// measured ink|M 1.0172 and passed while the part was broken.
//
// So the metrics are re-run on a COLD page for the parts most exposed to
// leaked state. This is repeatability.mjs's ISOLATION assertion, narrowed to
// the native path -- and it is the assertion that would have caught it.
//
// DEMONSTRATED AGAINST THE REAL DEFECT rather than an injected one: with the
// cull fix reverted, this run reports
//
//     kubus   cold ink|M 0.6542   warm 1.0172
//
// in the same execution -- the warm number passing and the cold one failing,
// side by side, which is the whole point. The other assertions have env-var
// sabotages; this one has a historical bug, and the numbers are its teeth.
if (SAB !== 'nosize' && rows.length) {
  const ISOLATE = ['kubus', 'greets'];
  console.log('\n  isolation (one part, cold page, both scales)');
  for (const part of ISOLATE) {
    const s0 = A.plan.find((x) => x.part === part);
    if (!s0) { fail(`ISOLATION: the plan has no part "${part}"`); continue; }
    const one = [s0];
    const a1 = await shoot(`  A ${part} alone`, [], one);
    const n1 = await shoot(`  N ${part} alone`, nativeExtra, one, patch);
    const b = baseBytes(a1.rows[0].png, a1.shape.canvasW, a1.shape.canvasH);
    const nn = blockSums(n1.rows[0].png, n1.shape.canvasW, n1.shape.canvasH, SCALE);
    const ident = identityMask(b, nn, SCALE);
    const baseInk = maskedMean(b, ident.mask, 1);
    const ink = baseInk > 0.5 ? maskedMean(nn, ident.mask, SCALE) / baseInk : 1;
    const warm = rows.find((x) => x.part === part);
    console.log(`        ${part.padEnd(10)} cold ink|M ${ink.toFixed(4)}   `
      + `warm ${warm ? warm.ink.toFixed(4) : 'n/a'}`);
    if (ink < INK_LO || ink > INK_HI)
      fail(`ISOLATION: ${part} renders ${ink.toFixed(4)} of the artifact's light on a cold page`);
  }
  if (!failures) ok('ISOLATION: cold-page renders agree with the whole-show run');
}

// ---- RESIZE ROUND-TRIP. Far simpler than lapsus's, because there is no
// ping-pong pair to go stale: the assertion is that setRenderScale is
// idempotent and the default framebuffer's depth really was reallocated.
if (SAB !== 'nosize') {
  await withDemo('nowhere', [`remaster=${WIDTH}`], async (api) => {
    const s = A.plan[0];
    const grab = async () => {
      const { pngPath } = await api.render(s.part, s.local);
      return keep(pngPath);
    };
    const before = await grab();
    await api.page.evaluate(() => window.__nowherePresent.set(1280));
    const mid = await api.page.evaluate(() => ({
      w: document.querySelector('canvas').width,
      rs: window.__demo.device.renderScale,
    }));
    if (mid.w !== 1280 || mid.rs !== 2)
      fail(`ROUND-TRIP: set(1280) gave canvas ${mid.w} / renderScale ${mid.rs}`);
    await grab();
    if (SAB !== 'stale') await api.page.evaluate((w) => window.__nowherePresent.set(w), WIDTH);
    const back = await api.page.evaluate(() => ({
      w: document.querySelector('canvas').width,
      rs: window.__demo.device.renderScale,
    }));
    if (back.w !== WIDTH || back.rs !== SCALE)
      fail(`ROUND-TRIP: the canvas came back at ${back.w} / scale ${back.rs}, not ${WIDTH} / ${SCALE}`);
    else ok(`ROUND-TRIP: ${WIDTH} -> 1280 -> ${back.w}, shim scale ${back.rs} restored`);

    const after = await grab();
    const bb = fs.readFileSync(before), aa = fs.readFileSync(after);
    if (back.w === WIDTH && !bb.equals(aa))
      fail('ROUND-TRIP: the frame changed across a resize round trip');
    else if (back.w === WIDTH) ok('ROUND-TRIP: the frame is byte-identical across the round trip');

    const errs = api.errors.filter((e) => /gl|webgl|framebuffer/i.test(e));
    if (errs.length) fail(`ROUND-TRIP: GL errors during resize: ${errs.join(' | ')}`);
  });
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `\nremaster-native FAILED (${failures})` : '\nremaster-native ok');
process.exit(failures ? 1 : 0);
