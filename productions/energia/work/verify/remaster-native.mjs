// remaster-native.mjs — at native resolution, is it the same image with more
// detail?
//
//   node productions/energia/work/verify/remaster-native.mjs
//   REMASTER_NATIVE_SABOTAGE=viewport node .../remaster-native.mjs   (must FAIL)
//
// PRECONDITIONS: NONE, and it must never exit 77 — see remaster-inert.mjs for
// why a skip would launder every sabotage below.
//
// WHAT IT CAN AND CANNOT CLAIM. There is no ground truth above 640x480: the
// capture is 640x480-class, so nothing here is measured against the tape. Every
// number is the port against its own render. remaster-inert.mjs is the gate with
// an external anchor; this one holds the shape of the native path in place.
//
// THE WIDTH IS PINNED AT 1920 ON PURPOSE. 1920x1440 is scale 3 exactly, and
// 1920/20 = 1440/15 = 96, so the 20x15 block grid is exact on both sides with no
// partial blocks. A gate that took its size from the runner's window would
// report different numbers on every machine.
//
// AND THE MOST IMPORTANT ASSERTION IS NOT A METRIC. If a bug silently fell back
// to 640x480, every ratio below would read exactly 1.000 and the gate would pass
// perfectly while testing nothing. SIZE is checked first for that reason, and
// `nosize` proves it.
//
// ---- THE BOUNDS, AND WHY ENERGIA'S UPPER ONE IS WIDER THAN WONDER'S
//
// Measured 2026-12-03, two samples per part, all 21 parts, at 1920x1440:
//
//     ink      median 0.9995   range 0.9905 .. 1.0371
//     r@20x15  median 1.0000   worst 0.9991
//
// Wonder holds [0.98, 1.02] because it draws no lines. ENERGIA DOES: mode 2 draws
// GL_LINES at widths 1, 4 and 12, mode 4 and the scene line layer at 1. GL line
// widths are device pixels, so before the remaster's pen existed this gate measured
// mode 2 (and the scenes that share its span) at 0.3498 of the 640x480 light —
// one third within antialiasing — main_effect 0.68 and kurwa_scene 0.87.
// present.js now sets MiniGL.lineScale to the render scale.
//
// The +3.7% that remains on the line-heavy parts is the RASTERISATION MODEL, not
// the pen: at 640x480 a width-1 line is GL's aliased line — one pixel per step of
// its major axis, so a diagonal covers less than its area — while at 1920 the
// width-3 line is MiniGL's expanded quad, whose coverage is its true area. The two
// agree for axis-aligned lines and part by up to sqrt(2) on diagonals. Hence
// [0.98, 1.05]: 0.013 above the worst measured sample, and nowhere near a real
// defect — an unscaled pen reads 0.35.
//
// ---- THE VIEWPORT TIER
//
// `mgl.viewport` is a bare passthrough (shared/minigl.js). Effects that never call
// it ride whatever viewport is LATCHED — at boot, the implicit one WebGL sized from
// the drawing buffer at getContext time, which never updates again. If applySize
// did not set gl.viewport as part of sizing, those effects would draw into the
// bottom-left 640x480 corner of a 1920x1440 buffer, silently, with no GL error.
// The VIEWPORT assertion checks the state each frame BEGINS in.
//
// ---- WHAT THE SABOTAGES MEASURED (2026-12-03)
//
//   mode       ink worst   r worst    what fired
//   pen        0.3498      0.9286     INK, STRUCTURE, ISOLATION(kurwa_scene)
//   nosize     1.0000      1.0000     SIZE, VIEWPORT — every ratio trivially perfect
//   viewport   0.1106      -0.3450    INK, STRUCTURE, VIEWPORT, both ISOLATIONs
//                                     (median 0.1111 = 1/SCALE^2: a correct render
//                                     confined to the bottom-left ninth)
//   warp       0.5375      0.4277     INK, STRUCTURE, both ISOLATIONs
//   flat       0.0000      (flat)     INK, STRUCTURE, COVERAGE, both ISOLATIONs
//   stale      1.0371      0.9991     ROUND-TRIP alone
//   hollowspheres (2026-12-04) SPHERES alone (refined draws counted, nothing drawn differently)
//   flatballs  (2026-12-04) DETAIL alone: mode 4's metaballs drawn from the original arrays
//   lowoverlays (2026-12-04) DETAIL alone: the upscaled overlays never bound
//   nodetail   (2026-12-04) DETAIL alone: meshDetail 1, cylinder 840 verts (want 7198),
//              late cylinder 9360 corners (want 84240); with the spheres: 0 refined draws
//
// MESH DETAIL (2026-12-04). With the wave field and both cylinders refined ×3 (refine.js:
// the original's vertices, spline-filled between), the clean run reads ink worst 1.0371,
// median 1.0073 (0.9995 before), structure worst 0.9959 (0.9991 before) — the refined
// surfaces trace the same shapes on a smoother path, so they agree with the 640x480 frame a
// little less than the bare resolution change did, and stay inside the same bounds. Those
// bounds were NOT moved. (Sampling the height maps finer instead read 7–9% brighter on those
// parts and was rejected by the maintainer as a different picture.)
//
// `pen` is energia's own mode: the pen pinned at 1, which is exactly the state the
// port was in before the remaster's first correction. INK and STRUCTURE are not
// independent here (as in wonder and nowhere); they are kept because the numbers
// diagnose — 1/3 says pen, 1/9 says viewport, 0 says nothing drew.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withDemo } from '../../../../tools/inspect/demo.mjs';
import { defaultPlan } from '../../../../tools/inspect/plan.mjs';
import { stats, blocks, pearson, rawRGB } from '../../../../tools/inspect/native-metrics.mjs';

const SAB = process.env.REMASTER_NATIVE_SABOTAGE ?? '';
const WIDTH = 1920, HEIGHT = 1440, SCALE = 3;
const BASE_W = 640, BASE_H = 480;
const [BX, BY] = [20, 15];

// Measured 0.9905 .. 1.0371, worst r 0.9991; see the header for the upper bound.
const INK_LO = 0.98, INK_HI = 1.05;
const R_FLOOR = 0.995;
// Below this variance a frame has no content to correlate; scored on ink alone
// and counted, so a black show cannot pass on a perfect ratio.
const FLAT_VAR = 4;
const MIN_LIT = 0.75;

const PER_PART = 2;
// Rendered alone on a COLD page. nowhere's remaster-native passed green while
// kubus's wireframe was completely absent, because by the time its turn came an
// earlier effect had left CULLMODE at NONE: a whole-show gate cannot see an
// order-dependent fault and reports it as healthy. Energia composites many
// overlapping clips per frame (main.js) with effects mutating blend and depth
// state, so the exposure is real. kurwa_scene goes through ExpSceneRenderer (which
// sets its own viewport) and carries the line layer; compositor_mode_4 rides the
// latched viewport. A leak in either tier is visible.
const ISOLATED_PARTS = ['kurwa_scene', 'compositor_mode_4'];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'energia-native-'));
let nWritten = 0;
const keep = (p) => { const q = path.join(tmp, `k${nWritten++}.png`); fs.copyFileSync(p, q); return q; };

let failures = 0;
const fail = (m) => { failures++; console.log(`  FAIL  ${m}`); };
const ok = (m) => console.log(`  ok    ${m}`);
const med = (a) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : null);

// Sabotages are monkeypatched into the live page rather than added as debug
// query parameters, so nothing here appears in shipped code (nowhere established
// the technique; energia's pen is likewise reachable only by monkeypatching).
const PATCH = {
  // SPHERES' own mode: the refiner runs and counts (so DETAIL passes) but its result is thrown
  // away and the original arrays are drawn — a refinement that changes nothing.
  hollowspheres: () => {
    const r = window.__energiaScenes.get('freak.exp').renderer, inner = r.refineDraw;
    r.refineDraw = Object.assign((...a) => { inner(...a); return null; }, { stats: inner.stats });
  },
  // The metaballs alone left at the original's 32³ facets (refine-metaballs.js bypassed):
  // DETAIL must fail on them while every other refined mesh still passes.
  flatballs: 'NO_METABALLS',
  // The upscaled overlays loaded but never bound (the substitution emptied): DETAIL must fail.
  lowoverlays: 'NO_OVERLAYS',   // the NO_METABALLS expression (defined below), resolved where `patch` is built
  // MESH DETAIL left at 1: the wave field and both cylinders keep the original's density at
  // 1920x1440, so their facets show at three times their 640x480 size. present.js sets
  // mgl.meshDetail to the rounded render scale; pinned here, DETAIL must fail.
  nodetail: () => {
    const mgl = [...window.__energiaScenes.values()][0].renderer.mgl;
    Object.defineProperty(mgl, 'meshDetail', { get: () => 1, set: () => {}, configurable: true });
  },
  // ENERGIA'S OWN: the pen left at 1. MiniGL.lineScale is what scales GL line
  // widths with the render scale (present.js); pinned at 1, every line is a third
  // as heavy at 1920x1440. Measured before the correction existed: mode 2 at
  // 0.3498 of the 640x480 light.
  pen: () => {
    const mgl = [...window.__energiaScenes.values()][0].renderer.mgl;
    Object.defineProperty(mgl, 'lineScale', { get: () => 1, set: () => {}, configurable: true });
  },
  // THE REAL DEFECT this gate exists for: the drawing buffer is resized and the
  // viewport is not. Pinned through MiniGL.viewport as well, so exp-renderer
  // cannot quietly repair it partway through the show and make the result depend
  // on which part rendered first.
  viewport: () => {
    const mgl = [...window.__energiaScenes.values()][0].renderer.mgl;
    Object.getPrototypeOf(mgl).viewport = function pinned() {
      this.gl.viewport(0, 0, 640, 480);
    };
    mgl.gl.viewport(0, 0, 640, 480);
  },
  // Right light, wrong picture: tile every texture twice. Moves STRUCTURE while
  // leaving roughly the same amount of it on screen.
  warp: () => {
    const mgl = [...window.__energiaScenes.values()][0].renderer.mgl;
    const p = Object.getPrototypeOf(mgl);
    const t2 = p.texCoord2, mt2 = p.multiTexCoord2;
    p.texCoord2 = function warped(u, v) { return t2.call(this, u * 2, v * 2); };
    p.multiTexCoord2 = function warped(unit, u, v) { return mt2.call(this, unit, u * 2, v * 2); };
  },
  // Drop every draw at the GL boundary — renderer-agnostic, so it cannot be
  // defeated by a path that submits geometry some other way.
  flat: () => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    gl.drawArrays = () => {};
    gl.drawElements = () => {};
  },
};

/** PER_PART samples per part, evenly spaced through the part. */
function samplePlan(schedule) {
  const full = defaultPlan(schedule, 4);
  const byPart = new Map();
  for (const s of full) {
    if (!byPart.has(s.part)) byPart.set(s.part, []);
    byPart.get(s.part).push(s);
  }
  const out = [];
  for (const rows of byPart.values()) {
    const n = Math.min(PER_PART, rows.length);
    const stride = rows.length / n;
    for (let i = 0; i < n; i++) out.push(rows[Math.floor(i * stride)]);
  }
  return out;
}

// Instrument the viewport so the latched-viewport tier is measured rather than
// guessed. Two quantities per sample, and the distinction between them is the
// whole point:
//
//   vpAtStart  the GL viewport when the frame BEGAN, before anything drew. This
//              is the invariant that makes the latched path safe: whatever an
//              effect that never calls mgl.viewport inherits, it inherits THIS.
//              It must be the full drawing buffer on every frame.
//   vpCalls    how many times the frame called mgl.viewport at all. Zero means
//              the frame drew entirely on the latch and nothing refreshed it.
//
// (Learned on wonder, where this gate was written.) THE FIRST PROXY TRIED WAS
// "the clip declares no .exp asset", and it was wrong
// in both directions: effect_40fe10 (wonder-backdrop) and effect_40f2f0
// (scene-mask) name an .exp in their clip data but are drawn by their own
// classes and never call ExpSceneRenderer.render().
//
// THE SECOND WAS vpCalls === 0 ALONE, and measuring it is what showed why it is
// too weak: only 1 sample of 44 makes zero calls (energia: 1 of 42), because the clips OVERLAP
// and at nearly every instant some concurrent EXP layer is active and re-sets
// the viewport from canvas.width. That says almost nothing about the ordering
// WITHIN a frame — a non-EXP effect compositing before the frame's first
// mgl.viewport call still inherits the latch. vpAtStart is the property that
// actually governs that, it is defined for every frame, and it is what VIEWPORT
// asserts. vpCalls is kept as a report, because "how much of the show relies on
// the latch alone" is worth knowing and is not otherwise visible.
//
// INSTALLED AFTER the sabotage patch, wrapping whatever is there, so both stay
// meaningful under `viewport` — which replaces the same method.
const INSTRUMENT = `(${(() => {
  const mgl = [...window.__energiaScenes.values()][0].renderer.mgl;
  const proto = Object.getPrototypeOf(mgl);
  const inner = proto.viewport;
  window.__vpCalls = 0;
  proto.viewport = function counted(...a) { window.__vpCalls++; return inner.apply(this, a); };
}).toString()})()`;

// freak.exp's refined-sphere draws so far (remaster-spheres.js counts them); 0 without a refiner.
const SPHERE_DRAWS = `window.__energiaScenes.get('freak.exp')?.renderer.refineDraw?.stats?.refinedDraws ?? 0`;
// The same page with ONLY the sphere refinement switched off (the hook unset, so the renderer
// issues the original draw) — the frame the INK/STRUCTURE bounds were measured for.
const NO_SPHERES = `(() => { const r = window.__energiaScenes.get('freak.exp')?.renderer; if (r) r.refineDraw = null; })()`;
// upscaled-overlay binds so far (main.js counts them); the substitution emptied turns them off.
const OVERLAY_BINDS = `window.__energiaRemasterOverlayBinds ?? 0`;
const NO_OVERLAYS = `window.__energiaRemasterOverlays?.clear()`;
// mode 4's refined renders so far (mode4-metaballs.js counts them).
const METABALL_RENDERS = `window.__energiaMode4Metaballs?.refinedRenders ?? 0`;
// ONLY the metaball refinement off: mode 4 renders as at detail 1 (its original arrays), every
// other refined mesh untouched. Also the `flatballs` sabotage.
const NO_METABALLS = `(${(() => {
  const fx = window.__energiaMode4Metaballs, render = fx.render;
  fx.render = function unrefined(calls) {
    const mgl = this.mgl, keep = Object.getOwnPropertyDescriptor(mgl, 'meshDetail');
    Object.defineProperty(mgl, 'meshDetail', { value: 1, configurable: true, writable: true });
    try { return render.call(this, calls); } finally {
      if (keep) Object.defineProperty(mgl, 'meshDetail', keep); else delete mgl.meshDetail;
    }
  };
}).toString()})()`;

async function shoot(label, extra, plan = null, patch = null, also = null) {
  return withDemo('energia', extra, async (api) => {
    if (patch) await api.page.evaluate(patch);
    if (also) await api.page.evaluate(also);
    await api.page.evaluate(INSTRUMENT);
    const use = plan ?? samplePlan(api.schedule);
    const rows = [];
    for (const s of use) {
      const vpAtStart = await api.page.evaluate(() => {
        window.__vpCalls = 0;
        const gl = document.querySelector('canvas').getContext('webgl2');
        return Array.from(gl.getParameter(gl.VIEWPORT));
      });
      const refinedBefore = await api.page.evaluate(SPHERE_DRAWS);
      const ballsBefore = await api.page.evaluate(METABALL_RENDERS);
      const overlaysBefore = await api.page.evaluate(OVERLAY_BINDS);
      const { pngPath } = await api.render(s.part, s.local);
      const vpCalls = await api.page.evaluate(() => window.__vpCalls);
      const spheresRefined = (await api.page.evaluate(SPHERE_DRAWS)) > refinedBefore;
      const metaballsRefined = (await api.page.evaluate(METABALL_RENDERS)) > ballsBefore;
      const overlaysRefined = (await api.page.evaluate(OVERLAY_BINDS)) > overlaysBefore;
      rows.push({ key: `${s.part}@${s.local}`, part: s.part, png: keep(pngPath),
                  vpAtStart, latched: vpCalls === 0, spheresRefined, metaballsRefined, overlaysRefined });
    }
    const shape = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      const p = window.__energiaPresent ?? null;
      return {
        canvasW: c.width, canvasH: c.height,
        viewport: Array.from(c.getContext('webgl2').getParameter(c.getContext('webgl2').VIEWPORT)),
        present: p && { w: p.w, h: p.h, scale: p.scale, fallback: p.fallback, samples: p.samples },
        // what the procedural meshes ACTUALLY drew at (each effect rebuilds on first render)
        meshDetail: [...window.__energiaScenes.values()][0].renderer.mgl.meshDetail ?? 1,
        cylinderDetail: window.__energiaHardcodedCylinder?.detail ?? null,
        cylinderVerts: window.__energiaHardcodedCylinder?.geometry.positions.length / 3,
        lateDetail: window.__energiaLateCylinder?.detail ?? null,
        lateVerts: (window.__energiaLateCylinder?.fine ?? window.__energiaLateCylinder?.geometry)?.indices.length,
        spheres: window.__energiaScenes.get('freak.exp')?.renderer.refineDraw?.stats ?? null,
        // mode 4's last render (refine-metaballs.js): null when it drew the original arrays
        metaballs: window.__energiaMode4Metaballs?.fineStats ?? null,
        // the maintainer's upscaled overlays (main.js): loaded, and bound in place of the originals
        overlays: window.__energiaRemasterOverlays?.size ?? 0,
        overlayBinds: window.__energiaRemasterOverlayBinds ?? 0,
      };
    });
    console.log(`  rendered ${label}: ${rows.length} samples at ${shape.canvasW}x${shape.canvasH}`);
    if (api.errors.length) console.log(`  note  ${label} errors: ${api.errors.join(' | ')}`);
    return { rows, shape, plan: use };
  });
}

/**
 * Fraction of the 640x480 frame whose value actually changes, box-downsampling
 * the native render by SCALE first.
 *
 * REPORTED, NEVER FLOORED. nowhere planned a per-part floor for the same
 * quantity and found it would have failed a correct frame — its kaleido
 * legitimately changes only 3.7% because an alpha-blended overlay inherits what
 * is underneath. The number's job is to say how far the native path reaches, and
 * to supply the tier table in work/re/RESOLUTION.md.
 */
function changedFrac(natPng, basePng) {
  const nb = rawRGB(natPng), bb = rawRGB(basePng);
  const stride = BASE_W * SCALE * 3;
  let diff = 0;
  for (let y = 0; y < BASE_H; y++) {
    for (let x = 0; x < BASE_W; x++) {
      for (let c = 0; c < 3; c++) {
        let s = 0;
        for (let dy = 0; dy < SCALE; dy++) {
          const row = (y * SCALE + dy) * stride + (x * SCALE) * 3 + c;
          for (let dx = 0; dx < SCALE; dx++) s += nb[row + dx * 3];
        }
        if (Math.abs(s / (SCALE * SCALE) - bb[(y * BASE_W + x) * 3 + c]) > 1) { diff++; break; }
      }
    }
  }
  return diff / (BASE_W * BASE_H);
}

console.log(`remaster-native energia${SAB ? `  [SABOTAGE ${SAB}]` : ''}`);

// `nosize` runs the whole native gate at scale 1, where every metric is
// trivially 1.000 — so SIZE has to be what fails.
const nativeExtra = SAB === 'nosize' ? ['remaster=640'] : [`remaster=${WIDTH}`];
const patch = PATCH[SAB] === 'NO_METABALLS' ? NO_METABALLS
  : PATCH[SAB] === 'NO_OVERLAYS' ? NO_OVERLAYS
  : PATCH[SAB] ? `(${PATCH[SAB].toString()})()` : null;

const A = await shoot('A (640x480)', ['remaster=640']);
const N = await shoot(`N (${nativeExtra.join('&')}${patch ? ` +${SAB}` : ''})`,
                      nativeExtra, A.plan, patch);

// ---- SIZE, first: without it every metric below is trivially perfect.
//
// The result is also carried forward, because the changed-area report BOX
// DOWNSAMPLES the native frame by SCALE and reads out of bounds if N is not
// actually SCALE times larger. Under `nosize` that printed a confident 11.0%
// median computed from nothing, which is exactly the kind of number a reader
// would quote later.
const nativeSized = (() => {
  const p = N.shape.present;
  if (!p) { fail('N exposes no __energiaPresent — the flag did not take effect'); return false; }
  if (p.fallback) { fail('N fell back from an unavailable drawing buffer — not a native render'); return false; }
  if (p.w !== WIDTH || p.h !== HEIGHT || p.scale !== SCALE
      || N.shape.canvasW !== WIDTH || N.shape.canvasH !== HEIGHT) {
    fail(`SIZE: N rendered at ${p.w}x${p.h} (scale ${p.scale}), expected ${WIDTH}x${HEIGHT} (scale ${SCALE})`);
    return false;
  }
  ok(`SIZE: N really rendered at ${WIDTH}x${HEIGHT}, scale ${SCALE}, MSAA ${p.samples}x`);
  return true;
})();

// ---- DETAIL: the procedural meshes refined at the render scale (present.js, refine.js).
// Read from the effects themselves after the plan rendered them, not from the flag: a mesh that
// never rebuilt would pass a flag check. 40 rings x 21 and 40 x 40 x 6 are the originals; at k
// they are ((40−1)k+1)·(20k+1) vertices and (40−1)k·40k·6 corners.
if (nativeSized) {
  const k = Math.round(SCALE), sh = N.shape;
  const wantCyl = ((40 - 1) * k + 1) * (20 * k + 1), wantLate = (40 - 1) * k * 40 * k * 6;
  // freak.exp's spheres (remaster-spheres.js): 54 qualify, and the plan's freak samples must have
  // drawn refined — every refined triangle becomes k² of them, so corners per draw are a multiple of 3k².
  const sp = sh.spheres;
  const spheresOk = sp && sp.spheres === 54 && sp.refinedDraws > 0 && sp.refinedCorners % (3 * k * k) === 0;
  // mode 4's metaballs (refine-metaballs.js), capped at 2 subdivisions: the last mode-4 sample
  // drew every original triangle as m² and every original line pair as m bent pieces
  const m = Math.min(k, 2), mb = sh.metaballs;
  const metaballsOk = mb && mb.detail === m && mb.coarseTriangles > 0 && mb.fineTriangles === mb.coarseTriangles * m * m
    && mb.lineSegments === mb.linePairs * m;
  if (sh.meshDetail !== k || sh.cylinderDetail !== k || sh.lateDetail !== k
      || sh.cylinderVerts !== wantCyl || sh.lateVerts !== wantLate || !spheresOk || !metaballsOk
      || sh.overlays !== 6 || !(sh.overlayBinds > 0)) {
    fail(`DETAIL: meshDetail ${sh.meshDetail}, cylinder ${sh.cylinderDetail} (${sh.cylinderVerts} verts, `
      + `want ${wantCyl}), late cylinder ${sh.lateDetail} (${sh.lateVerts} corners, want ${wantLate}), `
      + `freak spheres ${sp ? `${sp.spheres} found, ${sp.refinedDraws} refined draws` : 'no refiner'}, `
      + `metaballs ${mb ? `x${mb.detail}, ${mb.coarseTriangles} -> ${mb.fineTriangles} triangles, ${mb.linePairs} pairs -> ${mb.lineSegments} lines` : 'not refined'} (want x${m}), `
      + `upscaled overlays ${sh.overlays} loaded (want 6), bound ${sh.overlayBinds} times; expected detail ${k}`);
  } else ok(`DETAIL: procedural meshes refined x${k} (cylinder ${wantCyl} verts, late cylinder ${wantLate} corners); `
    + `freak's ${sp.spheres} spheres drawn refined ${sp.refinedDraws} times; metaballs x${m} `
    + `(${mb.coarseTriangles} -> ${mb.fineTriangles} triangles, ${mb.linePairs} wireframe pairs, each bent in ${m}); `
    + `${sh.overlays} upscaled overlays bound ${sh.overlayBinds} times`);
}

// ---- SPHERES (2026-12-04, decided by the maintainer): freak's refined spheres are an INTENDED
// change of picture — round outlines, and a sphere map that follows the round surface instead of
// stretching across the original's large triangles (remaster-spheres.js). On those samples the
// 640x480 frame is no longer what the native one should resemble, so INK and STRUCTURE there
// read a second native render with ONLY the sphere refinement off (NO_SPHERES): the bounds keep
// holding everything else in those frames, unmoved. The spheres' own effect is REPORTED, and
// asserted only to exist (a refiner that changed nothing would otherwise pass unnoticed).
// Measured at introduction: worst ink 1.0520, worst structure 0.9598, both at
// main_effect_410f90@2.164 (freak over the main triangles) — outside [0.98, 1.05] / 0.995.
//
// METABALLS (2026-12-04, same rule, the maintainer's request): mode 4's blobs refined onto their
// own field (refine-metaballs.js) change their outline against the 640x480 frame the same way.
// Measured at introduction: structure worst 0.9943 < 0.995 with only the metaballs refined.
// Their samples join the unrefined re-render, which turns off BOTH refinements (NO_SPHERES,
// NO_METABALLS) and nothing else.
const sphereIdx = N.rows.map((r, i) => (r.spheresRefined ? i : -1)).filter((i) => i >= 0);
const ballIdx = N.rows.map((r, i) => (r.metaballsRefined ? i : -1)).filter((i) => i >= 0);
// OVERLAYS (2026-12-04, same rule): the maintainer's upscaled overlays (web/remaster/overlays.json)
// are sharper than the 640x480 frame's; measured at introduction: structure worst 0.9941.
const overlayIdx = N.rows.map((r, i) => (r.overlaysRefined ? i : -1)).filter((i) => i >= 0);
const refinedIdx = [...new Set([...sphereIdx, ...ballIdx, ...overlayIdx])].sort((a, b) => a - b);
const S = refinedIdx.length
  ? await shoot(`N without sphere/metaball/overlay refinement (${refinedIdx.length} samples)`, nativeExtra,
    refinedIdx.map((i) => N.plan[i]), patch, `${NO_SPHERES}; ${NO_METABALLS}; ${NO_OVERLAYS}`)
  : null;
const sphereless = new Map(refinedIdx.map((i, j) => [i, S.rows[j]]));   // the unrefined render

// ---- INK, STRUCTURE, VIEWPORT, COVERAGE
{
  const rows = [];
  for (let i = 0; i < A.rows.length; i++) {
    const nRow = sphereless.get(i) ?? N.rows[i];
    const a = stats(A.rows[i].png), n = stats(nRow.png);
    const ink = a.mean > 0.5 ? n.mean / a.mean : 1;
    const isFlat = a.variance < FLAT_VAR && n.variance < FLAT_VAR;
    const r = isFlat ? null
      : pearson(blocks(nRow.png, N.shape.canvasW, N.shape.canvasH, BX, BY),
                blocks(A.rows[i].png, A.shape.canvasW, A.shape.canvasH, BX, BY));
    rows.push({ ...A.rows[i], ink, r, isFlat, nativeVp: N.rows[i].vpAtStart });
  }

  // each refinement's own effect, against the 640x480 frame and against the unrefined native one
  for (const [NAME, idx] of [['SPHERES', sphereIdx], ['METABALLS', ballIdx], ['OVERLAYS', overlayIdx]]) {
    if (!idx.length) {
      if (nativeSized) fail(`${NAME}: no sample drew refined ${NAME.toLowerCase()} — nothing to hold`);
      continue;
    }
    let worstInk = 1, worstR = 1, worstKey = '', changed = 0;
    for (const i of idx) {
      const a = stats(A.rows[i].png), n = stats(N.rows[i].png), sOnly = stats(sphereless.get(i).png);
      const ink = a.mean > 0.5 ? n.mean / a.mean : 1;
      const r = pearson(blocks(N.rows[i].png, N.shape.canvasW, N.shape.canvasH, BX, BY),
                        blocks(A.rows[i].png, A.shape.canvasW, A.shape.canvasH, BX, BY));
      if (Math.abs(Math.log(ink)) > Math.abs(Math.log(worstInk))) { worstInk = ink; worstKey = N.rows[i].key; }
      if (r < worstR) worstR = r;
      if (Math.abs(n.mean - sOnly.mean) > 1e-6 || Math.abs(n.variance - sOnly.variance) > 1e-6) changed++;
    }
    const what = NAME.toLowerCase();
    console.log(`\n  ${what}: ${idx.length} samples drew refined ${what}; against 640x480 there `
      + `ink worst ${worstInk.toFixed(4)} (${worstKey}), structure worst ${worstR.toFixed(4)} — reported, not bounded`);
    if (!changed) fail(`${NAME}: refined and unrefined renders are identical on all ${idx.length} samples — the refinement draws nothing different`);
    else ok(`${NAME}: refinement visible on ${changed}/${idx.length} samples; INK/STRUCTURE there read the unrefined render`);
  }

  const worstInk = (xs) => xs.reduce((a, b) =>
    (Math.abs(Math.log(a.ink)) > Math.abs(Math.log(b.ink)) ? a : b));

  // Per-part table, with the changed fraction one sample per part so the report
  // is the tier table without paying for it on every sample.
  const byPart = new Map();
  for (const x of rows) {
    if (!byPart.has(x.part)) byPart.set(x.part, []);
    byPart.get(x.part).push(x);
  }
  console.log(`\n  part                latch   ink       r@${BX}x${BY}    changed`);
  const chgs = [];
  for (const [p, xs] of byPart) {
    const chg = nativeSized ? changedFrac(N.rows[rows.indexOf(xs[0])].png, xs[0].png) : null;
    if (chg !== null) chgs.push(chg);
    const prs = xs.filter((x) => x.r !== null).map((x) => x.r);
    console.log(`  ${p.padEnd(19)} ${(xs.some((x) => x.latched) ? 'yes  ' : '-    ')} `
      + `${worstInk(xs).ink.toFixed(4)}    `
      + `${prs.length ? med(prs).toFixed(4) : '  flat'}     `
      + `${chg === null ? '  n/a' : (100 * chg).toFixed(1).padStart(5) + '%'}`);
  }

  const wi = worstInk(rows);
  console.log(`\n  ink worst ${wi.ink.toFixed(4)} at ${wi.key}, median ${med(rows.map((x) => x.ink)).toFixed(4)}`);
  if (wi.ink < INK_LO || wi.ink > INK_HI)
    fail(`INK: ${wi.key} renders ${wi.ink.toFixed(4)} of the 640x480 light, bounds [${INK_LO}, ${INK_HI}]`);
  else ok(`INK: every sample within [${INK_LO}, ${INK_HI}]`);

  const lit = rows.filter((x) => !x.isFlat && x.r !== null);
  const rs = lit.map((x) => x.r).sort((a, b) => a - b);
  const show = (v) => (typeof v === 'number' ? v.toFixed(4) : 'no correlatable sample');
  console.log(`  structure r@${BX}x${BY}: median ${show(med(rs))}, worst ${show(rs[0])}`);
  // NOT `rs[0] < R_FLOOR`: an empty list gives undefined, and every comparison
  // against undefined is false, so the naive form would PASS a show in which
  // nothing drew at all. COVERAGE would still object, but a gate should not
  // depend on a second assertion to notice its own first one had no input.
  if (!(rs[0] >= R_FLOOR))
    fail(`STRUCTURE: worst r@${BX}x${BY} is ${show(rs[0])}, floor is ${R_FLOOR}`);
  else ok(`STRUCTURE: worst r@${BX}x${BY} ${rs[0].toFixed(4)} >= ${R_FLOOR}`);

  // ---- VIEWPORT: what an effect that never calls mgl.viewport inherits.
  //
  // Asserted on EVERY sample, not on a subset, because the invariant is about
  // the state a frame STARTS in and every frame has one. A sample whose clips
  // all happen to refresh the viewport still proves the frame began correct.
  {
    const wrong = rows.filter((x) => x.nativeVp[0] !== 0 || x.nativeVp[1] !== 0
      || x.nativeVp[2] !== WIDTH || x.nativeVp[3] !== HEIGHT);
    const latchOnly = rows.filter((x) => x.latched);
    console.log(`  viewport at frame start: ${rows.length - wrong.length}/${rows.length}`
      + ` are 0,0,${WIDTH},${HEIGHT}`
      + `  (${latchOnly.length} sample(s) drew on the latch alone, calling mgl.viewport 0 times)`);
    if (wrong.length)
      fail(`VIEWPORT: ${wrong.length}/${rows.length} frames began with the viewport at `
        + `${wrong[0].nativeVp.join(',')} on a ${WIDTH}x${HEIGHT} buffer — every effect that `
        + `never calls mgl.viewport inherits that. If whole-frame ink is near `
        + `${(1 / (SCALE * SCALE)).toFixed(4)} = 1/${SCALE * SCALE}, the render is correct and `
        + `confined to the bottom-left corner: the drawing buffer was resized and gl.viewport `
        + `was not`);
    else ok(`VIEWPORT: every frame began with the viewport covering the whole ${WIDTH}x${HEIGHT} buffer`);
  }

  const litFrac = lit.length / rows.length;
  console.log(`  ${lit.length}/${rows.length} samples carry content (${(litFrac * 100).toFixed(1)}%)`);
  if (litFrac < MIN_LIT) fail(`COVERAGE: only ${(litFrac * 100).toFixed(1)}% of samples have content`);
  else ok(`COVERAGE: ${(litFrac * 100).toFixed(1)}% of samples carry content`);

  console.log(`  GAIN: changed area median ${(100 * med(chgs)).toFixed(1)}%, `
    + `range ${(100 * Math.min(...chgs)).toFixed(1)}% .. ${(100 * Math.max(...chgs)).toFixed(1)}%  (reported, not gated)`);
}

// ---- ISOLATION: the same parts, alone, on a cold page.
//
// nowhere §9: a whole-show gate cannot see an order-dependent fault and will
// report it as healthy. Its numeric gate was green while kubus's wireframe was
// completely absent, because an earlier effect had left the cull mode open.
if (SAB !== 'nosize') {
  console.log('\n  isolation: each part alone, on a cold page');
  for (const part of ISOLATED_PARTS) {
    const s = A.plan.find((x) => x.part === part);
    if (!s) { console.log(`  note  ${part} is not in the plan — skipped`); continue; }
    const cold = await shoot(`cold ${part}`, nativeExtra, [s], patch);
    const warmRow = A.rows.find((x) => x.key === `${part}@${s.local}`);
    const ink = stats(cold.rows[0].png).mean / Math.max(0.5, stats(warmRow.png).mean);
    const warmIdx = A.rows.indexOf(warmRow);
    const warmInk = stats(N.rows[warmIdx].png).mean / Math.max(0.5, stats(warmRow.png).mean);
    console.log(`    ${part}  cold ink ${ink.toFixed(4)}   warm ink ${warmInk.toFixed(4)}`);
    if (ink < INK_LO || ink > INK_HI)
      fail(`ISOLATION: ${part} renders ${ink.toFixed(4)} on a cold page `
        + `(warm ${warmInk.toFixed(4)}) — an order-dependent fault the whole-show pass cannot see`);
    else ok(`ISOLATION: ${part} holds on a cold page`);
  }
}

// ---- RESIZE ROUND-TRIP: 1920 -> 1280 -> 1920 must return the same frame.
//
// BYTE-IDENTICAL, not within a tolerance, and that is a claim about energia
// rather than a stricter taste. Lapsus has to compare against a same-vs-same
// control because its empt carries a per-part RNG that advances on every render;
// energia's renderAt is a pure function of show time and its explicit `history`
// (the frame prologue; repeatability holds it) — the adapter contract
// requires it (tools/inspect/ADAPTER.md) and the sweep depends on it — so a
// resize that truly round-trips leaves nothing behind.
if (SAB !== 'nosize') {
  const s = A.plan.find((x) => x.part === ISOLATED_PARTS[0]) ?? A.plan[0];
  console.log(`\n  resize round-trip on ${s.part}@${s.local}`);
  await withDemo('energia', [`remaster=${WIDTH}`], async (api) => {
    const sha = async () => {
      const { pngPath } = await api.render(s.part, s.local);
      const { createHash } = await import('node:crypto');
      return createHash('sha256').update(fs.readFileSync(pngPath)).digest('hex');
    };
    const before = await sha();
    await api.page.evaluate(() => window.__energiaPresent.set(1280));
    const mid = await api.page.evaluate(() => document.querySelector('canvas').width);
    if (mid !== 1280) fail(`ROUND-TRIP: set(1280) gave a ${mid}px canvas`);
    await sha();                                            // render at the new size
    // `stale` never goes back, so the assertions below must be what fail.
    if (SAB !== 'stale') await api.page.evaluate(() => window.__energiaPresent.set(1920));
    const back = await api.page.evaluate(() => {
      const c = document.querySelector('canvas');
      const gl = c.getContext('webgl2');
      return { w: c.width, h: c.height, viewport: Array.from(gl.getParameter(gl.VIEWPORT)),
               err: gl.getError() };
    });
    const after = await sha();

    if (back.w !== WIDTH || back.h !== HEIGHT)
      fail(`ROUND-TRIP: came back at ${back.w}x${back.h}, expected ${WIDTH}x${HEIGHT}`);
    else if (back.viewport[2] !== WIDTH || back.viewport[3] !== HEIGHT)
      fail(`ROUND-TRIP: canvas is ${WIDTH}x${HEIGHT} but the GL viewport is `
        + `${back.viewport.join(',')} — sizing and the viewport came apart`);
    else if (back.err) fail(`ROUND-TRIP: GL error 0x${back.err.toString(16)} after the round trip`);
    else if (after !== before)
      fail('ROUND-TRIP: the frame after 1920 -> 1280 -> 1920 differs from the frame before it');
    else ok('ROUND-TRIP: 1920 -> 1280 -> 1920 returns the identical frame, viewport intact');
  });
}

console.log(failures ? `\nFAIL (${failures})` : '\nOK');
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
