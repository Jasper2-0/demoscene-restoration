#!/usr/bin/env node
// mesa-frames.mjs — hold the port's PIXELS to the original's own GL calls, replayed in Mesa.
//
//   node productions/energia/work/verify/mesa-frames.mjs                  # every blessed window
//   node productions/energia/work/verify/mesa-frames.mjs s8 s200
//   node productions/energia/work/verify/mesa-frames.mjs --bless <window> <showSeconds> <mesa.png> [more triples…]
//   MESA_FRAMES_SABOTAGE=mat3|normals|normalize node productions/energia/work/verify/mesa-frames.mjs
//
// PURPOSE / INVOCATION: the call-stream gate holds draws, state and immediate vertices, but not
//             what a shader does with them, nor client arrays it never records: with MiniGL's
//             sphere map reverted to mat3(MV), or the boxes' observed +0x18 normals dropped, all
//             eight energia gates stayed green (2026-12-03). This gate compares the port's first
//             frame of a recorded window (history [0], as the recorder's jump) with the frame the
//             ORIGINAL's trace renders in Mesa: `glretrace --snapshot=<first swap call>` on
//             work/oracle/out/<window>/trace.trace in the haujobb-winebox image (RECORD, needs
//             Docker); --bless reduces that PNG to the committed oracle.
// MODE:       CHECK (exit 1 when any window's mean |d| exceeds its threshold; 2 on bad invocation
//             or a missing window; --bless is EXTRACT).
// OBSERVABLE: per window: mean absolute RGB difference (0–255) between the port's first frame and
//             the Mesa frame, both box-filtered to 128×96 (port 640×480 by 5×5, Mesa 1024×768 by
//             8×8, the same arithmetic in the page for both).
// UNITS:      show seconds (the window's first stepped clock); 8-bit RGB levels.
// PAIRING AND COVERAGE: window ↔ the first swap of its recording (the port's first rendered
//             instant). One frame per window: s0 s8 s13 s20 s35 s50 s57 s60 s90 s125 s133 s145
//             s165 s178 s183 s200 s250 (every effect of the show; mode 2/3/4 at activation only).
// VALIDATION: sabotage `mat3` rewrites the sphere-map normal transform to mat3(uModelView) as the
//             shader is compiled; `normals` drops the observed +0x18 directions (the port's own
//             smoothed corner normals, as before c5650f4); `normalize` makes GL_NORMALIZE a no-op
//             (the wave field's huge normals reach texgen unnormalised) — each must fail. Measured
//             2026-12-03: mat3 trips s57 s60 s165 s178 s183 s200 (s200 21.55 vs 1.11); normals trips
//             s57 s60 (5.25 vs 2.98) — the boxes' +0x18 arrays matter less once the transform is
//             right; normalize trips s8–s50, s90, s125, s133 (s8 8.93 vs 1.24).
// FALSE FINDING PREVENTED: s200 at 25.36 mean |d| (boxes sphere-mapped through mat3(MV) and the
//             port's own normals) and s8 at 10.55 (wave-field normals) with every draw-level gate
//             ALL AGREE; and judging those layers against the reference capture, which differs from
//             the original's own Mesa frame by 17–36 where the port matches it to ~1.
// LIMITATIONS: Mesa is one GL implementation: implementation-defined output (GL_LINE_SMOOTH
//             coverage — s57/s90's remainder is the line layer, INVENTORY) is not the original's
//             semantics, so thresholds sit above it; first frames only (integrating modes at
//             activation); thresholds were measured on one host (Chrome/ANGLE on Apple GPU) —
//             another GPU may need its own measurement, never a silent loosening.
// STATUS:     2026-12-03 — 17 windows blessed; thresholds = measured + max(0.5, 25 %).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const { withPage } = await import(path.join(repo, 'tools/harness/index.mjs'));
const oracleFile = path.join(here, 'oracle-mesa-frames.json.gz');
const W = 128, H = 96;
const args = process.argv.slice(2);
const sabotage = process.env.MESA_FRAMES_SABOTAGE ?? '';
if (sabotage && !['mat3', 'normals', 'normalize'].includes(sabotage)) { console.error(`unknown MESA_FRAMES_SABOTAGE=${sabotage}`); process.exit(2); }
const readOracle = () => (fs.existsSync(oracleFile) ? JSON.parse(zlib.gunzipSync(fs.readFileSync(oracleFile)).toString('utf8')) : { windows: {} });

// in the page: decode an image (data URL) at native size and box-filter it to W×H RGB
const REDUCE = `async (url, W, H) => {
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  const fx = c.width / W, fy = c.height / H;
  if (!Number.isInteger(fx) || !Number.isInteger(fy)) throw new Error('not an integer reduction: ' + c.width + 'x' + c.height);
  const out = new Array(W * H * 3).fill(0);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4, o = (Math.floor(y / fy) * W + Math.floor(x / fx)) * 3;
    out[o] += data[i]; out[o + 1] += data[i + 1]; out[o + 2] += data[i + 2];
  }
  return out.map((v) => Math.round(v / (fx * fy)));
}`;

async function session(body) {
  return withPage({
    root: 'productions/energia/web', query: 'inspect=1',
    beforeGoto: sabotage === 'mat3' ? (page) => page.evaluateOnNewDocument(() => {
      const orig = WebGL2RenderingContext.prototype.shaderSource;
      WebGL2RenderingContext.prototype.shaderSource = function (sh, src) {
        return orig.call(this, sh, src.replace('transpose(inverse(mat3(uModelView))) * aNormal', 'mat3(uModelView) * aNormal'));
      };
    }) : undefined,
  }, async ({ page }) => {
    await page.waitForFunction('window.__demo && window.__energiaScenes', { timeout: 120000 });
    if (sabotage === 'normals') {
      await page.evaluate(async () => {
        const { ExpSceneRenderer } = await import('./js/shared/exp-renderer.js');
        const orig = ExpSceneRenderer.prototype.render;
        ExpSceneRenderer.prototype.render = function (frame, opts = {}) { return orig.call(this, frame, { ...opts, normalDirections: null }); };
      });
    }
    if (sabotage === 'normalize') {
      await page.evaluate(async () => {
        const { MiniGL } = await import('./js/shared/minigl.js');
        MiniGL.prototype.enableNormalize = function () { this.normalizeNormals = false; };
      });
    }
    return body(page);
  });
}

const portFrame = (page, t) => page.evaluate(async (t, W, H, reduce) => {
  const d = window.__demo, parts = await d.schedule();
  const part = parts.filter((p) => t >= p.start && t < p.start + p.dur).at(-1) ?? parts[0];
  await d.render({ part: part.name, local: t - part.start, history: [0] });
  const url = document.querySelector('canvas').toDataURL('image/png');
  return (0, eval)(`(${reduce})`)(url, W, H);
}, t, W, H, REDUCE);

const meanDiff = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;

if (args[0] === '--bless') {
  const triples = args.slice(1);
  if (!triples.length || triples.length % 3) { console.error('usage: mesa-frames.mjs --bless <window> <showSeconds> <mesa.png> [...]'); process.exit(2); }
  const oracle = readOracle();
  await session(async (page) => {
    for (let k = 0; k < triples.length; k += 3) {
      const [name, clock, png] = [triples[k], Number(triples[k + 1]), triples[k + 2]];
      const url = 'data:image/png;base64,' + fs.readFileSync(png).toString('base64');
      const mesa = await page.evaluate(async (url, W, H, reduce) => (0, eval)(`(${reduce})`)(url, W, H), url, W, H, REDUCE);
      const port = await portFrame(page, clock);
      const measured = meanDiff(port, mesa);
      const threshold = +(measured + Math.max(0.5, measured * 0.25)).toFixed(2);
      oracle.windows[name] = { clock, source: `glretrace --snapshot of work/oracle/out/${name}/trace.trace, first swap`, measured: +measured.toFixed(3), threshold, rgb: Buffer.from(Uint8Array.from(mesa)).toString('base64') };
      console.log(`blessed ${name} @${clock}: port vs Mesa ${measured.toFixed(3)} → threshold ${threshold}`);
    }
  });
  oracle.blessed = new Date().toISOString().slice(0, 10);
  oracle.reduce = `${W}x${H} box filter`;
  fs.writeFileSync(oracleFile, zlib.gzipSync(JSON.stringify(oracle) + '\n', { level: 9 }));
  process.exit(0);
}

const oracle = readOracle();
const names = args.length ? args : Object.keys(oracle.windows);
if (!names.length) { console.error('no blessed windows (mesa-frames.mjs --bless …)'); process.exit(2); }
for (const n of names) if (!oracle.windows[n]) { console.error(`no blessed window ${n}`); process.exit(2); }
let failures = 0;
await session(async (page) => {
  for (const n of names) {
    const w = oracle.windows[n];
    const mesa = [...Buffer.from(w.rgb, 'base64')];
    const port = await portFrame(page, w.clock);
    const d = meanDiff(port, mesa);
    const bad = d > w.threshold;
    if (bad) failures++;
    console.log(`${bad ? 'FAIL' : 'ok  '}  ${n.padEnd(5)} @${w.clock}: mean |d| ${d.toFixed(3)} (threshold ${w.threshold}, blessed ${w.measured})`);
  }
});
if (sabotage) console.log(`SABOTAGE ${sabotage}`);
console.log(failures ? `FAIL  ${failures} window(s) depart from the original's Mesa frame` : 'PASS  every window within its threshold of the original\'s Mesa frame');
process.exit(failures ? 1 : 0);
