// remaster-inert.mjs — `?remaster` at scale 1 must be the artifact, exactly.
//
//   node productions/wonder/work/verify/remaster-inert.mjs
//   REMASTER_INERT_SABOTAGE=scale node .../remaster-inert.mjs      (must FAIL)
//
// PRECONDITIONS: NONE. This gate compares the port against itself — no capture,
// no run.json, no oracle — so it must never exit 77. run-gates.mjs counts a 77
// under --sabotage as SURVIVAL, so a gate that skipped for any reason would
// launder every sabotage mode below.
//
// WHAT IT IS FOR. `?remaster` renders at the display's native resolution. Asking
// for ?remaster=640 exercises the whole sizing path — the pick, applySize, the
// gl.viewport that comes with it, the CSS box pin, the data-remaster marker — at
// the one scale where the answer is knowable: it must be the same picture, bit
// for bit.
//
// This is the more important of wonder's two remaster gates. No ground truth
// exists above 640x480 — the capture is 640x480-class — so everything
// remaster-native asserts is the port against itself. The scale-1 path is the
// only claim with an external anchor.
//
// AND FOR WONDER THE STAKES ARE PROSPECTIVE RATHER THAN CURRENT, which is worth
// stating plainly because it is the opposite of nowhere's situation. tools/
// inspect reads the canvas BACKING STORE via toDataURL() and rescales to 640x480
// with ffmpeg (compare.mjs:27,44-49), so a `remaster` leaking into a plain
// ?inspect=1 would not break a single harness — it would silently move every
// score in the corpus. nowhere's gate can point at a blessed baseline_golden.json
// that would move. WONDER HAS NONE YET: work/verify/gates-result.json shows
// verdict and disagree both at 77 because no baseline has been blessed. So today
// a leak would perturb nothing committed, and the day the first baseline is
// blessed it would be baked in invisibly and for good. That is an argument for
// arming the guard NOW, not later, and it is why `leak` is a sabotage mode here
// where lapsus and nowhere spend theirs on a pen and a render scale.
//
// WHY THREE PAGE LOADS AND NOT TWO. Wonder's engine is a browser page holding a
// WebGL2 context: there is no importable engine and no framebuffer object in
// node, so the two configurations must be two page loads and the observable is
// toDataURL() read back inside the same evaluate as the render. Cross-page
// bit-identity is therefore not free — repeatability.mjs already treats constant
// sub-LSB cross-page differences as GPU nondeterminism. So the reference is a
// paired difference against a SAME-VS-SAME control: if the control is
// bit-identical and the test pair is not, that is a real finding; if both differ
// equally, it is the machine. Where pixels cannot carry the claim, the SHAPE
// assertions do, and those do not degrade on any machine.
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
// gate that compared black against black would pass on any code at all.
const COVERAGE = 0.80;
// RMSE over 0-255 luma, matching repeatability.mjs's floor. Anything under it is
// reported, not failed: "the same picture, a few pixels apart".
const NOISE = 1.0;

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wonder-inert-'));
let nWritten = 0;
/** withDemo reuses ONE filename counter per session, so later sessions overwrite
 *  earlier ones. Take a private copy before the next load starts. */
const keep = (pngPath) => {
  const p = path.join(tmp, `k${nWritten++}.png`);
  fs.copyFileSync(pngPath, p);
  return p;
};

// `leak` forces the presenter on from inside a page that did NOT ask for it,
// which is the exact failure the SHAPE guard below exists to catch: a page under
// plain ?inspect=1 quietly rendering at something other than 640x480. It is
// injected rather than expressed as a query parameter so that nothing resembling
// a "force remaster" knob exists in shipped code.
const LEAK_PATCH = `(${(() => {
  const c = document.querySelector('canvas');
  c.width = 1280; c.height = 960;
  c.getContext('webgl2').viewport(0, 0, 1280, 960);
  c.dataset.remaster = '1280';
}).toString()})()`;

/** Render the whole plan under one query and return hashes plus page shape. */
async function run(label, extra, patch = null) {
  return withDemo('wonder', extra, async (api) => {
    if (patch) await api.page.evaluate(patch);
    const plan = defaultPlan(api.schedule, STEP);
    const rows = [];
    for (const s of plan) {
      const { pngPath } = await api.render(s.part, s.local);
      const png = keep(pngPath);
      rows.push({ part: s.part, local: s.local, png, sha: sha(fs.readFileSync(png)) });
    }
    const shape = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      const gl = c.getContext('webgl2');
      const p = window.__wonderPresent ?? null;
      return {
        canvasW: c.width, canvasH: c.height,
        marker: c.getAttribute('data-remaster'),
        css: [c.style.width, c.style.height],
        viewport: Array.from(gl.getParameter(gl.VIEWPORT)),
        present: p && { active: p.active, w: p.w, h: p.h, scale: p.scale,
                        explicit: p.explicit, capped: p.capped,
                        fallback: p.fallback, samples: p.samples },
      };
    });
    console.log(`  rendered ${label}: ${rows.length} samples  `
      + `canvas ${shape.canvasW}x${shape.canvasH}  viewport ${shape.viewport.join(',')}`
      + (shape.present ? `  scale ${shape.present.scale}` : '  (no present)'));
    if (api.errors.length) console.log(`  note  ${label} page errors: ${api.errors.join(' | ')}`);
    return { rows, shape, errors: api.errors };
  });
}

let failures = 0;
const fail = (m) => { failures++; console.log(`  FAIL  ${m}`); };
const ok = (m) => console.log(`  ok    ${m}`);

console.log(`remaster-inert wonder${SAB ? `  [SABOTAGE ${SAB}]` : ''}`);

// Each sabotage attacks the HYPOTHESIS — "asking for scale 1 gives the artifact"
// — rather than the measurement.
const testExtra = SAB === 'scale' ? ['remaster=648']   // one cell up: 648x486, must differ
  : ['remaster=640'];

// `leak` attacks the NO-FLAG configuration, which is the one whose inertness the
// whole gate is about: the plain ?inspect=1 page every harness in the repo uses.
//
// IT PATCHES BOTH A AND A', because a real leak would live in shipped code and
// so would be present on every unflagged load. Patching only A made the control
// diff 122/122 and printed a reassuring "no worse than the control — machine
// noise" while the leak was total, which is precisely the misreading this gate
// exists to prevent someone making.
const leaking = SAB === 'leak' ? LEAK_PATCH : null;
const A = await run('A  (no flag)', [], leaking);
const Ac = await run("A' (control)", [], leaking);
const B = await run(`B  (${testExtra.join('&')})`, testExtra);

// ---- 1. SHAPE. Exact, and immune to GPU noise, so it holds where pixels do not.
{
  const p = B.shape.present;
  if (!p) fail('B exposes no window.__wonderPresent — ?remaster did not take effect');
  else {
    const want = SAB === 'scale' ? { w: 648, h: 486, scale: 648 / 640 } : { w: 640, h: 480, scale: 1 };
    if (p.w !== want.w || p.h !== want.h || p.scale !== want.scale)
      fail(`B present is ${p.w}x${p.h} scale ${p.scale}, expected ${want.w}x${want.h} scale ${want.scale}`);
    if (B.shape.canvasW !== want.w || B.shape.canvasH !== want.h)
      fail(`B canvas is ${B.shape.canvasW}x${B.shape.canvasH}, expected ${want.w}x${want.h}`);
    if (p.fallback) fail('B fell back to 640x480 from an unavailable drawing buffer');
    // THE VIEWPORT IS PART OF SIZING, NOT A SEPARATE STEP. Wonder's ten
    // non-EXP effects ride the latched viewport (see present.js), so a canvas
    // sized without gl.viewport puts them in the bottom-left corner with no GL
    // error. Assert the two agree here, at the scale where a mismatch is still
    // invisible in the pixels — at 640x480 the implicit viewport happens to be
    // right, so ONLY this assertion can see it come apart.
    if (B.shape.viewport[2] !== want.w || B.shape.viewport[3] !== want.h)
      fail(`B canvas is ${want.w}x${want.h} but the GL viewport is `
        + `${B.shape.viewport.join(',')} — sizing and the viewport came apart`);
    // The CSS box is pinned in DEVICE pixels so the browser resamples nothing.
    if (!B.shape.css[0] || !B.shape.css[1])
      fail(`B did not pin the CSS box (got ${JSON.stringify(B.shape.css)})`);
  }

  // THE SILENT-SHIFT GUARD, and the reason it is worth a gate of its own — see
  // the header: for wonder this protects a baseline that does not exist yet.
  if (A.shape.present?.active) fail('?inspect=1 alone activated remaster');
  if (A.shape.marker !== null) fail(`?inspect=1 alone set data-remaster="${A.shape.marker}"`);
  if (A.shape.canvasW !== 640 || A.shape.canvasH !== 480)
    fail(`?inspect=1 alone gives a ${A.shape.canvasW}x${A.shape.canvasH} canvas — `
      + `every score in the corpus is measured through this backing store`);
  if (A.shape.css[0] || A.shape.css[1])
    fail(`?inspect=1 alone pinned the CSS box to ${JSON.stringify(A.shape.css)}`);

  // Equal sample counts, so bit-identity below cannot pass for the wrong reason
  // on a frame whose antialiasing simply is not there.
  //
  // NOT `samples === 0`, which is what nowhere asserts: MiniGL asks for
  // { antialias: true } (shared/minigl.js:357-358), so wonder renders with 4x
  // MSAA and nowhere's form would fail on a perfectly correct page. What matters
  // is that the two configurations agree, not what the number is.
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
  // isFlat RETURNS AN OBJECT, NOT A BOOLEAN — {flat,min,max}, or null when
  // ffmpeg could not say. Used directly in a condition it is always truthy, so
  // `!isFlat(p)` silently reports every frame as blank. Its own docstring says
  // null is "unknown, not fine", so an unreadable frame is an error here rather
  // than a quiet pass. One ffmpeg spawn per file, cached.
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
