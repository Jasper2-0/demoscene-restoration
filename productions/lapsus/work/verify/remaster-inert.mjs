// remaster-inert.mjs — `?remaster` at scale 1 must be the artifact, exactly.
//
//   node productions/lapsus/work/verify/remaster-inert.mjs
//   REMASTER_INERT_SABOTAGE=scale node .../remaster-inert.mjs     (must FAIL)
//
// PRECONDITIONS: NONE. This gate compares the port against itself — no capture,
// no run.json, no oracle — so it must never exit 77. run-gates.mjs counts a 77
// under --sabotage as SURVIVAL, so a gate that skipped for any reason would
// launder every sabotage mode below. findChrome() throws rather than skipping;
// leave it that way.
//
// WHAT IT IS FOR. `?remaster` renders at the display's native resolution. Almost
// everything it touches is shared with the 640x480 path — the pen formula, the
// backdrop crop, the sizing module, the depth-array change in accInit — so a
// mistake in any of them is not a remaster bug, it is a fidelity regression in
// the verified artifact, arriving with an unrelated-looking cause. Asking for
// ?remaster=640 exercises every one of those at scale 1, where the answer is
// knowable: it must be the same picture, bit for bit.
//
// This is the more important of the two remaster gates. No ground truth exists
// above 640x480 — the capture is 640x480-class — so everything remaster-native
// asserts is the port against itself. The scale-1 path is the only claim with an
// external anchor.
//
// WHY THREE PAGE LOADS AND NOT TWO.
//
// state-of-mind's equivalent (work/verify/remaster-timing.mjs) builds two
// engines in ONE node process and hashes the framebuffer directly, because its
// engine is importable JS. Lapsus's engine is a browser page holding a WebGL2
// context: there is no importable engine and no framebuffer object in node, so
// the two configurations must be two page loads and the observable is
// toDataURL() read back inside the same evaluate as the render.
//
// Cross-page bit-identity is therefore not free. repeatability.mjs already
// asserts ISOLATION for lapsus against a NOISE FLOOR rather than a hash,
// explicitly because "a constant sub-LSB difference does not accumulate and is
// rasteriser/GPU nondeterminism". So the reference here is not a hash in the
// absolute — it is a paired difference against a SAME-VS-SAME control. If the
// control pair is bit-identical and the test pair is not, that is a real
// finding. If both differ equally, it is the machine.
//
// That is weaker than state-of-mind's claim in one way and stronger in another:
// it measures the apparatus's own noise instead of assuming it away. Where
// pixels cannot carry the claim, the SHAPE assertions do, and those do not
// degrade on any machine.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withDemo } from '../../../../tools/inspect/demo.mjs';
import { defaultPlan } from '../../../../tools/inspect/plan.mjs';
import { grayOf, rmse, corr, isFlat } from '../../../../tools/inspect/compare.mjs';

const SAB = process.env.REMASTER_INERT_SABOTAGE ?? '';
const STEP = Number((process.argv.find((a) => a.startsWith('--step=')) ?? '--step=4').slice(7));

// At least this fraction of samples must carry real content on both sides. A
// gate that compared black against black would pass on any code at all --
// lapsus's empt ends on black, and allparts.mjs records a perfect match once
// scoring r 0.000 for exactly that reason.
const COVERAGE = 0.80;
// RMSE over 0-255 luma, matching repeatability.mjs's floor. Anything under it is
// reported, not failed: "the same picture, a few pixels apart".
const NOISE = 1.0;

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lapsus-inert-'));
let nWritten = 0;
/** withDemo reuses ONE filename counter per session, so later sessions
 *  overwrite earlier ones. Take a private copy before the next load starts. */
const keep = (pngPath) => {
  const p = path.join(tmp, `k${nWritten++}.png`);
  fs.copyFileSync(pngPath, p);
  return p;
};

/** Render the whole plan under one query and return hashes plus page shape. */
async function run(label, extra) {
  return withDemo('lapsus', extra, async (api) => {
    const plan = defaultPlan(api.schedule, STEP);
    const rows = [];
    for (const s of plan) {
      const { pngPath } = await api.render(s.part, s.local);
      const png = keep(pngPath);
      rows.push({ part: s.part, local: s.local, png, sha: sha(fs.readFileSync(png)) });
    }
    const shape = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      const p = window.__lapsusPresent ?? null;
      return {
        canvasW: c.width, canvasH: c.height,
        marker: c.getAttribute('data-remaster'),
        present: p && { active: p.active, w: p.w, h: p.h, scale: p.scale,
                        explicit: p.explicit, capped: p.capped,
                        fallback: p.fallback, samples: p.samples,
                        pen: p.penWidth() },
      };
    });
    console.log(`  rendered ${label}: ${rows.length} samples  `
      + `canvas ${shape.canvasW}x${shape.canvasH}`
      + (shape.present ? `  scale ${shape.present.scale}  pen ${shape.present.pen}` : '  (no present)'));
    if (api.errors.length) console.log(`  note  ${label} page errors: ${api.errors.join(' | ')}`);
    return { rows, shape, errors: api.errors };
  });
}

let failures = 0;
const fail = (m) => { failures++; console.log(`  FAIL  ${m}`); };
const ok = (m) => console.log(`  ok    ${m}`);

console.log(`remaster-inert lapsus${SAB ? `  [SABOTAGE ${SAB}]` : ''}`);

// The test configuration. Each sabotage attacks the HYPOTHESIS -- "asking for
// scale 1 gives the artifact" -- rather than the measurement, which is the same
// shape as state-of-mind's `inert` mode building its remaster engine at 60 Hz.
const testExtra =
  SAB === 'scale' ? ['remaster=648']          // one cell up: 648x486, must differ
  : SAB === 'pen' ? ['remaster=640', 'pen=4'] // only krediili+hairball move
  : ['remaster=640'];

const A = await run('A  (no flag)', []);
const Ac = await run("A' (control)", []);
const B = await run(`B  (${testExtra.join('&')})`, testExtra);

// ---- 1. SHAPE. Exact, and immune to GPU noise, so it holds where pixels do not.
{
  const p = B.shape.present;
  if (!p) fail('B exposes no window.__lapsusPresent — ?remaster did not take effect');
  else {
    const want = SAB === 'scale' ? { w: 648, h: 486, scale: 648 / 640 } : { w: 640, h: 480, scale: 1 };
    if (p.w !== want.w || p.h !== want.h || p.scale !== want.scale)
      fail(`B present is ${p.w}x${p.h} scale ${p.scale}, expected ${want.w}x${want.h} scale ${want.scale}`);
    if (B.shape.canvasW !== want.w || B.shape.canvasH !== want.h)
      fail(`B canvas is ${B.shape.canvasW}x${B.shape.canvasH}, expected ${want.w}x${want.h}`);
    if (p.fallback) fail('B fell back to 640x480 from an incomplete framebuffer');
    // penWidth() must return EXACTLY 3.0 at scale 1, for any fitted AA margin.
    // present.js writes the formula as `3s + C(s-1)` rather than `s(3+C) - C`
    // precisely so this is true in floating point rather than nearly true.
    if (SAB !== 'scale' && SAB !== 'pen' && p.pen !== 3.0)
      fail(`penWidth(1) is ${p.pen}, not exactly 3.0 — the pen formula is not inert at scale 1`);
  }

  // THE SILENT-SHIFT GUARD, and the reason it is worth a gate of its own:
  // tools/inspect reads the canvas BACKING STORE via toDataURL() and rescales to
  // 640x480 with ffmpeg. A `remaster` that leaked into a plain ?inspect=1 would
  // not break one harness -- it would quietly move every score in the corpus,
  // and only verdict.mjs's query-identity check would ever notice.
  if (A.shape.present?.active) fail('?inspect=1 alone activated remaster');
  if (A.shape.marker !== null) fail(`?inspect=1 alone set data-remaster="${A.shape.marker}"`);
  if (A.shape.canvasW !== 640 || A.shape.canvasH !== 480)
    fail(`?inspect=1 alone gives a ${A.shape.canvasW}x${A.shape.canvasH} canvas`);

  // Equal sample counts, so bit-identity below cannot pass for the wrong reason
  // on a frame whose antialiasing simply is not there.
  const sa = A.shape.present?.samples, sb = B.shape.present?.samples;
  if (sb != null && sa != null && sa !== sb) fail(`MSAA differs: A ${sa} samples, B ${sb}`);
  if (!failures) ok('SHAPE: the flag is off when absent, and exactly what was asked for when present');
}

// ---- 2/3. BIT-IDENTITY, against a same-vs-same control.
const diff = (x, y) => {
  const out = [];
  for (let i = 0; i < x.rows.length; i++) {
    if (x.rows[i].part !== y.rows[i].part || x.rows[i].local !== y.rows[i].local)
      throw new Error(`plan drifted at ${i} — the two loads did not sample the same instants`);
    if (x.rows[i].sha !== y.rows[i].sha) out.push(i);
  }
  return out;
};
const testDiff = diff(A, B);
const ctrlDiff = diff(A, Ac);
const n = A.rows.length;

console.log(`  test  B vs A:  ${testDiff.length}/${n} differ`);
console.log(`  ctrl  A' vs A: ${ctrlDiff.length}/${n} differ  (the apparatus's own noise)`);

if (testDiff.length > ctrlDiff.length)
  fail(`INERT: ${testDiff.length}/${n} samples differ under the flag against a control of ${ctrlDiff.length}`);
else if (testDiff.length > 0 && ctrlDiff.length === 0)
  fail(`INERT: ${testDiff.length}/${n} samples differ under the flag while the control is bit-identical`);
else if (testDiff.length === 0)
  ok(`INERT: all ${n} samples are bit-identical with the flag at scale 1`);
else
  ok(`INERT: ${testDiff.length}/${n} differ, no worse than the control's ${ctrlDiff.length} — machine noise`);

// ---- 4. MAGNITUDE on anything that did differ, so a sub-LSB difference reads
//         as one rather than becoming the headline.
if (testDiff.length) {
  const worst = testDiff.slice(0, 5).map((i) => {
    const [ga, gb] = [grayOf(A.rows[i].png), grayOf(B.rows[i].png)];
    return { k: `${A.rows[i].part}@${A.rows[i].local}`, e: rmse(ga, gb), r: corr(ga, gb) };
  }).sort((x, y) => y.e - x.e);
  for (const w of worst) console.log(`        ${w.k}  RMSE ${w.e.toFixed(3)}  r ${w.r.toFixed(6)}`);
  const over = worst.filter((w) => w.e > NOISE);
  if (over.length) fail(`MAGNITUDE: ${over.length} sample(s) differ by more than RMSE ${NOISE}`);
  else ok(`MAGNITUDE: every difference is under the RMSE ${NOISE} noise floor`);
}

// ---- 5. COVERAGE. A run of black frames is not a comparison.
{
  // isFlat RETURNS AN OBJECT, NOT A BOOLEAN -- {flat,min,max}, or null when
  // ffmpeg could not say. Used directly in a condition it is always truthy, so
  // `!isFlat(p)` silently reports every frame as blank. Its own docstring says
  // null is "unknown, not fine", so an unreadable frame is an error here rather
  // than a quiet pass. One ffmpeg spawn per file, cached: this is 220 of them.
  const flatCache = new Map();
  const flatOf = (png) => {
    if (!flatCache.has(png)) flatCache.set(png, isFlat(png));
    return flatCache.get(png);
  };
  const unknown = [];
  const litOf = (i) => {
    const [fa, fb] = [flatOf(A.rows[i].png), flatOf(B.rows[i].png)];
    if (!fa || !fb) { unknown.push(i); return false; }
    return !fa.flat && !fb.flat;
  };

  let idx = A.rows.map((_, i) => i);
  // The `flat` sabotage keeps ONLY samples with no content on either side, so
  // the ASSERTION has to be what fails rather than the pixels.
  if (SAB === 'flat') {
    idx = idx.filter((i) => {
      const [fa, fb] = [flatOf(A.rows[i].png), flatOf(B.rows[i].png)];
      return fa && fb && fa.flat && fb.flat;
    });
  }
  const lit = idx.filter(litOf);
  const frac = idx.length ? lit.length / idx.length : 0;
  console.log(`  cover ${lit.length}/${idx.length} samples carry content on both sides`
    + ` (${(frac * 100).toFixed(1)}%)`);
  if (unknown.length) fail(`COVERAGE: ffmpeg could not measure ${unknown.length} frame(s)`);
  if (frac < COVERAGE)
    fail(`COVERAGE: only ${(frac * 100).toFixed(1)}% of samples carry content, floor is ${COVERAGE * 100}%`);
  else ok(`COVERAGE: ${(frac * 100).toFixed(1)}% of samples carry content`);
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `\nremaster-inert FAILED (${failures})` : '\nremaster-inert ok');
process.exit(failures ? 1 : 0);
