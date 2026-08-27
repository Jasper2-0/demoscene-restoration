// remaster-native.mjs — at native resolution, is it the same image with more
// detail?
//
//   node productions/lapsus/work/verify/remaster-native.mjs
//   REMASTER_NATIVE_SABOTAGE=ink node .../remaster-native.mjs       (must FAIL)
//
// PRECONDITIONS: NONE, and it must never exit 77 — see remaster-inert.mjs for
// why a skip would launder every sabotage below.
//
// WHAT IT CAN AND CANNOT CLAIM. There is no ground truth above 640x480: the
// capture is 640x480-class, so nothing here is measured against the tape. Every
// number is the port against its own verified render. remaster-inert.mjs is the
// gate with an external anchor; this one holds the shape of the native path in
// place — that it happens at all, that it conserves light, that it keeps the
// picture, and that resizing really reallocates.
//
// THE WIDTH IS PINNED AT 1920 ON PURPOSE. 1920x1440 is scale 3 exactly, and
// 1920/20 = 1440/15 = 96, so the 20x15 block grid is exact on both sides with no
// partial blocks. A gate that took its size from the runner's window would
// report different numbers on every machine.
//
// AND THE MOST IMPORTANT ASSERTION IS NOT A METRIC. If a bug silently fell back
// to 640x480, every ratio below would read exactly 1.000 and the gate would pass
// perfectly while testing nothing. SIZE is checked first for that reason, and
// the `nosize` sabotage exists to prove it: under it, ink and structure both
// read 1.0000 across the board and SIZE is the only thing that objects.
//
// INK AND STRUCTURE ARE INDEPENDENTLY LOAD-BEARING, and the two sabotages show
// it as a matched pair rather than by assertion:
//
//   `ink`  (pen=3, the real defect)  ink 0.5319, structure still 0.9536
//   `warp` (wmul=2, a UV distortion) ink 0.9183 -- INSIDE bounds -- r 0.4954
//
// Each is invisible to the other metric. state-of-mind's warning holds exactly:
// a badly wrong pen renders the art nearly half as bright while correlating
// fine, so correlation alone cannot gate a native render.
//
// A FINDING ABOUT THE BLOCK SIZE, recorded because it does NOT match the
// precedent. state-of-mind gates on coarse blocks because a native render there
// resolves detail an upscale cannot, so per-pixel r falls with scale BY DESIGN
// (their city: 0.77 per-pixel, 0.93 at 20x13, 0.99 at 5x3) and a per-pixel bar
// would reject a correct frame. Lapsus does not behave that way: measured
// per-pixel r here is 0.9863 worst, because BOTH sides are GPU renders of the
// same geometry rather than a replicated upscale against a native rasterisation.
// A per-pixel bar would in fact pass. 20x15 is kept anyway -- it is the robust
// choice and it is what the other campaign's tooling speaks -- but the claim
// "per-pixel would be wrong here" would be false, so it is not made.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withDemo } from '../../../../tools/inspect/demo.mjs';
import { defaultPlan } from '../../../../tools/inspect/plan.mjs';
import { stats, blocks, pearson } from '../../../../tools/inspect/native-metrics.mjs';

const SAB = process.env.REMASTER_NATIVE_SABOTAGE ?? '';
const WIDTH = 1920, HEIGHT = 1440, SCALE = 3;
const [BX, BY] = [20, 15];

// Bounds to be read together: ink says the frame carries the same amount of
// light, structure says it is the same picture. Neither alone is enough — a pen
// that smears gets the ink right, and a pen that is far too thin still
// correlates well.
const INK_LO = 0.90, INK_HI = 1.10;
const R_FLOOR = 0.90;
// Below this variance a frame has no content to correlate; it is scored on ink
// alone and counted.
const FLAT_VAR = 4;
const MIN_LIT = 0.75;

// Three per part, every tier represented: geometry (the bulk), hair (what the
// pen fit produced), feedback (the reallocated ping-pong pair), and the pure
// 640x512 picture blit, which is the direct regression test for the backdrop
// crop fix at a scale where getting it wrong squashes the image 6.7%.
const PARTS = null;   // null = every part the schedule publishes
const PER_PART = 3;
const FEEDBACK_PARTS = ['silli', 'pehko', 'empt'];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lapsus-native-'));
let nWritten = 0;
const keep = (p) => { const q = path.join(tmp, `k${nWritten++}.png`); fs.copyFileSync(p, q); return q; };

let failures = 0;
const fail = (m) => { failures++; console.log(`  FAIL  ${m}`); };
const ok = (m) => console.log(`  ok    ${m}`);

/** Thin the default grid to PER_PART samples per part, evenly. */
function samplePlan(schedule) {
  const full = defaultPlan(schedule, 4);
  const byPart = new Map();
  for (const s of full) {
    if (PARTS && !PARTS.includes(s.part.toLowerCase())) continue;
    if (!byPart.has(s.part)) byPart.set(s.part, []);
    byPart.get(s.part).push(s);
  }
  const out = [];
  for (const rows of byPart.values()) {
    const stride = rows.length / Math.min(PER_PART, rows.length);
    for (let i = 0; i < Math.min(PER_PART, rows.length); i++) out.push(rows[Math.floor(i * stride)]);
  }
  return out;
}

async function shoot(label, extra, plan = null) {
  return withDemo('lapsus', extra, async (api) => {
    const use = plan ?? samplePlan(api.schedule);
    const rows = [];
    for (const s of use) {
      const { pngPath } = await api.render(s.part, s.local);
      rows.push({ key: `${s.part}@${s.local}`, part: s.part, local: s.local, png: keep(pngPath) });
    }
    const shape = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      const p = window.__lapsusPresent ?? null;
      return { canvasW: c.width, canvasH: c.height,
               present: p && { w: p.w, h: p.h, scale: p.scale, fallback: p.fallback } };
    });
    console.log(`  rendered ${label}: ${rows.length} samples at ${shape.canvasW}x${shape.canvasH}`);
    if (api.errors.length) console.log(`  note  ${label} errors: ${api.errors.join(' | ')}`);
    return { rows, shape, plan: use, api };
  });
}

console.log(`remaster-native lapsus${SAB ? `  [SABOTAGE ${SAB}]` : ''}`);

// `nosize` runs the whole native gate at scale 1, where every metric is
// trivially 1.000 — so the SIZE assertion has to be what fails.
const nativeExtra = SAB === 'nosize' ? ['remaster=640']
  : SAB === 'ink' ? [`remaster=${WIDTH}`, 'pen=3']    // the un-scaled pen: the real defect
  : SAB === 'warp' ? [`remaster=${WIDTH}`, 'wmul=2']  // right light, wrong picture
  : [`remaster=${WIDTH}`];

const A = await shoot('A (640x480)', []);
const N = await shoot(`N (${nativeExtra.join('&')})`, nativeExtra, A.plan);

// ---- SIZE, first, because everything after it is meaningless if this is wrong.
{
  const p = N.shape.present;
  if (!p) fail('N exposes no __lapsusPresent — the flag did not take effect');
  else if (p.fallback) fail('N fell back from an incomplete framebuffer — not a native render');
  else if (p.w !== WIDTH || p.h !== HEIGHT || p.scale !== SCALE
           || N.shape.canvasW !== WIDTH || N.shape.canvasH !== HEIGHT)
    fail(`SIZE: N rendered at ${p.w}x${p.h} (scale ${p.scale}), expected ${WIDTH}x${HEIGHT} (scale ${SCALE})`);
  else ok(`SIZE: N really rendered at ${WIDTH}x${HEIGHT}, scale ${SCALE}`);
}

// ---- INK and STRUCTURE
{
  const rows = [];
  let flat = 0;
  for (let i = 0; i < A.rows.length; i++) {
    const a = stats(A.rows[i].png), n = stats(N.rows[i].png);
    const ink = a.mean > 0.5 ? n.mean / a.mean : 1;
    const isFlat = a.variance < FLAT_VAR && n.variance < FLAT_VAR;
    let r = null;
    if (!isFlat) {
      r = pearson(blocks(N.rows[i].png, N.shape.canvasW, N.shape.canvasH, BX, BY),
                  blocks(A.rows[i].png, A.shape.canvasW, A.shape.canvasH, BX, BY));
    } else flat++;
    rows.push({ key: A.rows[i].key, part: A.rows[i].part, ink, r, isFlat, sat: n.sat });
  }

  const lit = rows.filter((x) => !x.isFlat);
  const inkWorst = rows.reduce((a, b) => (Math.abs(Math.log(a.ink)) > Math.abs(Math.log(b.ink)) ? a : b));
  const rs = lit.filter((x) => x.r !== null).map((x) => x.r).sort((a, b) => a - b);
  const rWorst = rs[0], rMed = rs[rs.length >> 1];

  const byPart = new Map();
  for (const x of rows) {
    if (!byPart.has(x.part)) byPart.set(x.part, []);
    byPart.get(x.part).push(x);
  }
  console.log('\n  part                 ink med   ink worst   r@%dx%d med   worst'
    .replace('%dx%d', `${BX}x${BY}`));
  for (const [p, xs] of byPart) {
    const inks = xs.map((x) => x.ink).sort((a, b) => a - b);
    const prs = xs.filter((x) => x.r !== null).map((x) => x.r).sort((a, b) => a - b);
    console.log(`  ${p.padEnd(20)} ${inks[inks.length >> 1].toFixed(4)}    `
      + `${inks.reduce((a, b) => (Math.abs(Math.log(a)) > Math.abs(Math.log(b)) ? a : b)).toFixed(4)}    `
      + `${prs.length ? prs[prs.length >> 1].toFixed(4) : '  flat'}       `
      + `${prs.length ? prs[0].toFixed(4) : '  flat'}`);
  }

  console.log(`\n  ink worst ${inkWorst.ink.toFixed(4)} at ${inkWorst.key}`);
  if (inkWorst.ink < INK_LO || inkWorst.ink > INK_HI)
    fail(`INK: ${inkWorst.key} renders ${inkWorst.ink.toFixed(4)} of the 640x480 light, bounds [${INK_LO}, ${INK_HI}]`);
  else ok(`INK: every sample within [${INK_LO}, ${INK_HI}]`);

  console.log(`  structure r@${BX}x${BY}: median ${rMed?.toFixed(4)}, worst ${rWorst?.toFixed(4)}`);
  if (!(rWorst >= R_FLOOR))
    fail(`STRUCTURE: worst r@${BX}x${BY} is ${rWorst?.toFixed(4)}, floor is ${R_FLOOR}`);
  else ok(`STRUCTURE: worst r@${BX}x${BY} ${rWorst.toFixed(4)} >= ${R_FLOOR}`);

  const litFrac = lit.length / rows.length;
  console.log(`  ${lit.length}/${rows.length} samples carry content (${(litFrac * 100).toFixed(1)}%), ${flat} flat`);
  if (litFrac < MIN_LIT) fail(`COVERAGE: only ${(litFrac * 100).toFixed(1)}% of samples have content`);
}

// ---- RESIZE ROUND-TRIP. What proves accFree/accInit actually reallocates.
//
// __demo.render goes through replay(), which rebuilds each feedback trail from
// black on every sample, so a resize BETWEEN samples must be invisible. If the
// acc pair kept its old dimensions, ACC_FS's texelFetch would read a corner of a
// stale texture — silently, with no GL error and no exception.
if (SAB !== 'nosize') {
  // ONE INSTANT PER FEEDBACK PART, not the first three of the list -- which were
  // all empt, and empt is the least reproducible thing in the show.
  const fbPlan = FEEDBACK_PARTS
    .map((p) => A.plan.find((s) => s.part.toLowerCase() === p))
    .filter(Boolean);
  console.log(`\n  resize round-trip over ${fbPlan.map((s) => s.part).join(', ')}`);

  await withDemo('lapsus', [`remaster=${WIDTH}`], async (api) => {
    const grab = async () => {
      const out = [];
      for (const s of fbPlan) {
        const { pngPath } = await api.render(s.part, s.local);
        out.push({ key: `${s.part}@${s.local}`, mean: stats(keep(pngPath)).mean });
      }
      return out;
    };

    // A CONTROL FIRST, because the frames this has to watch are not repeatable
    // on their own. empt carries a per-part RNG that advances per render, so
    // rendering one instant three times running gives three different frames --
    // measured drift 0.06 to 0.16 mean luma with NO resize anywhere near it, the
    // same magnitude a round trip produces. An absolute threshold here would
    // have reported a resize bug that does not exist, which is exactly what the
    // first version of this gate did.
    const c1 = await grab();
    const c2 = await grab();
    const control = c1.map((x, i) => Math.abs(x.mean - c2[i].mean));

    await api.page.evaluate(() => window.__lapsusPresent.set(1280));
    const mid = await api.page.evaluate(() => document.querySelector('canvas').width);
    if (mid !== 1280) fail(`ROUND-TRIP: set(1280) gave a ${mid}px canvas`);
    await grab();                                          // render at the new size
    // `stale` never goes back, so the size assertion below must be what fails.
    if (SAB !== 'stale') await api.page.evaluate(() => window.__lapsusPresent.set(1920));
    const after = await grab();
    const back = await api.page.evaluate(() => document.querySelector('canvas').width);

    if (back !== WIDTH) fail(`ROUND-TRIP: the canvas came back at ${back}, not ${WIDTH}`);
    else ok(`ROUND-TRIP: ${WIDTH} -> 1280 -> ${back}, size restored`);

    // A STALE FBO IS NOT A SUBTLE FAULT. If the ping-pong pair kept its old
    // dimensions, ACC_FS's texelFetch(ivec2(gl_FragCoord.xy)) would read a
    // corner of a stale texture and the frame would change wholesale -- so a
    // generous multiple of the control still catches it, while leaving empt's
    // own irreproducibility alone.
    let moved = 0;
    for (let i = 0; i < after.length; i++) {
      const drift = Math.abs(c2[i].mean - after[i].mean);
      const bound = Math.max(control[i] * 4, 0.05);
      const bad = drift > bound;
      if (bad) moved++;
      console.log(`        ${after[i].key.padEnd(16)} drift ${drift.toFixed(4)}`
        + `  control ${control[i].toFixed(4)}  bound ${bound.toFixed(4)}${bad ? '  <-- OVER' : ''}`);
    }
    if (moved) fail(`ROUND-TRIP: ${moved}/${after.length} feedback frames moved further than their own control`);
    else ok('ROUND-TRIP: feedback frames move no more than they do without a resize');

    const errs = api.errors.filter((e) => /gl|webgl|framebuffer/i.test(e));
    if (errs.length) fail(`ROUND-TRIP: GL errors during resize: ${errs.join(' | ')}`);
  });
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `\nremaster-native FAILED (${failures})` : '\nremaster-native ok');
process.exit(failures ? 1 : 0);
