#!/usr/bin/env node
// scene-colours.mjs — hold the EXP scenes' CPU-lit vertex colours to the ORIGINAL's colour arrays.
//
//   node productions/energia/work/verify/scene-colours.mjs s60 s90 s145
//   node productions/energia/work/verify/scene-colours.mjs --bless s90 <blob-dir> [frames]
//   SCENE_COLOURS_SABOTAGE=dim|order node productions/energia/work/verify/scene-colours.mjs s90
//
// PURPOSE / INVOCATION: the call-stream gate holds draws but not colour. Energia's scenes are lit
//             on the CPU (0x41b8c0, colour array, GL lighting never enabled), so their colour is
//             data the original hands to glColorPointer. --bless reads those arrays out of an
//             `apitrace dump --blobs` of a recorded window (blob-dir: the dump's calls.txt +
//             blob_call*.bin; frames: how many stepped frames, default 2) and writes
//             work/verify/oracle-colours-<window>.json (committed: no Docker needed to check). The
//             check renders the port at the same clocks (inspect adapter, history [0, …earlier])
//             and collects ExpSceneRenderer._cpuLightColors per draw.
// MODE:       CHECK (exit 1 when an array is missing, has another render-vertex count, or any
//             component differs by more than 1e-5 after GL's [0,1] clamp; 2 on bad invocation).
// OBSERVABLE: per stepped frame, per CPU-lit scene draw in submission order: render-vertex count
//             and the RGBA of the first 64 render vertices (the original's array order).
// UNITS:      show seconds; colour components in [0,1] after clamping.
// PAIRING AND COVERAGE: draws pair by submission order within a frame (the call-stream gate
//             holds that order). Windows: s60 (kurwa2_, freak), s90 (kurwa), s145 (scene6).
//             nowheretorun (0x413050) is not CPU-lit (no colour array) and not covered.
// VALIDATION: sabotage `dim` scales every port colour by 0.98 (a 2% light error), `order`
//             reverses the port's draws within a frame; both must fail.
// FALSE FINDING PREVENTED: the port's GL-lit scenes passed every draw-level check while their
//             colours were the wrong model; and scene6 lit with the port's own normals was 0.93
//             off — invisible to a draw comparison.
// LIMITATIONS: 64 vertices per array; colour only (texture modulation is not checked here).
// STATUS:     2026-12-03 — s60, s90, s145 blessed from apitrace --blobs dumps.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const windowFile = (name) => path.join(here, `oracle-colours-${name}.json`);
const LIMIT = 64, TOLERANCE = 1e-5;
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const args = process.argv.slice(2);

if (args[0] === '--bless') {
  const [, name, blobDir, framesArg] = args;
  if (!name || !blobDir) { console.error('usage: scene-colours.mjs --bless <window> <blob-dir> [frames]'); process.exit(2); }
  const swapLog = fs.readFileSync(path.join(repo, 'productions/energia/work/oracle/out', name, 'swap.log'), 'utf8');
  const stepped = [...swapLog.matchAll(/clock=([\d.]+) swap=(\d+)/g)].map((m) => ({ clock: Number(m[1]), swap: Number(m[2]) }));
  const wanted = stepped.slice(0, Number(framesArg ?? 2));
  const calls = fs.readFileSync(path.join(blobDir, 'calls.txt'), 'utf8').split('\n');
  const frames = wanted.map(({ clock }) => ({ clock, arrays: [] }));
  let swap = 0;
  for (const line of calls) {
    if (line.includes('glXSwapBuffers')) { swap++; continue; }
    const frame = frames[wanted.findIndex((w) => w.swap === swap)];
    if (!frame) continue;
    const m = line.match(/glColorPointer\(size = 4, type = GL_FLOAT, stride = (\d+), pointer = blob\("(blob_call\d+\.bin)"\)/);
    if (!m) continue;
    const stride = Number(m[1]);
    const bytes = fs.readFileSync(path.join(blobDir, m[2]));
    const count = (bytes.length - 16) / stride + 1;
    const colours = [];
    for (let i = 0; i < Math.min(count, LIMIT); i++) {
      colours.push([0, 1, 2, 3].map((j) => +clamp(bytes.readFloatLE(i * stride + j * 4)).toFixed(7)));
    }
    frame.arrays.push({ count, colours });
  }
  const out = { window: name, source: 'apitrace dump --blobs (glColorPointer arrays) of tools/winebox/callstream-window.sh', blessed: new Date().toISOString().slice(0, 10), frames };
  fs.writeFileSync(windowFile(name), JSON.stringify(out) + '\n');
  console.log(`blessed ${name}: ${frames.length} frames, ${frames.reduce((n, f) => n + f.arrays.length, 0)} colour arrays`);
  process.exit(0);
}

if (!args.length) { console.error('usage: scene-colours.mjs <window…> | --bless <window> <blob-dir> [frames]'); process.exit(2); }
const sabotage = process.env.SCENE_COLOURS_SABOTAGE ?? null;
const { withPage } = await import(path.join(repo, 'tools/harness/index.mjs'));
let failures = 0;
for (const name of args) {
  if (!fs.existsSync(windowFile(name))) { console.error(`no blessed window ${name}`); process.exit(2); }
  const blessed = JSON.parse(fs.readFileSync(windowFile(name), 'utf8'));
  const clocks = blessed.frames.map((f) => f.clock);
  const port = await withPage({ root: 'productions/energia/web', query: 'inspect=1' }, async ({ page }) => {
    await page.waitForFunction('window.__demo && window.__energiaScenes', { timeout: 60000 });
    return page.evaluate(async (clocks) => {
      const { ExpSceneRenderer } = await import('./js/shared/exp-renderer.js');
      const proto = ExpSceneRenderer.prototype, original = proto._cpuLightColors;
      let sink = null;
      proto._cpuLightColors = function (index, mesh, ...rest) {
        const colours = original.call(this, index, mesh, ...rest);
        const corner = this._cornerRenderIndex(index, mesh);
        const per = [];
        for (let c = 0; c < corner.length; c++) if (!per[corner[c]]) per[corner[c]] = Array.from(colours.slice(4 * c, 4 * c + 4));
        sink.push(per);
        return colours;
      };
      const d = window.__demo, parts = await d.schedule(), frames = [];
      try {
        for (let i = 0; i < clocks.length; i++) {
          const t = clocks[i], part = parts.find((p) => t >= p.start && t < p.end) ?? parts[0];
          sink = [];
          await d.render({ part: part.name, local: t - part.start, history: [0, ...clocks.slice(0, i)] });
          frames.push(sink);
        }
      } finally { proto._cpuLightColors = original; }
      return frames;
    }, clocks);
  });
  blessed.frames.forEach((frame, i) => {
    let arrays = port[i] ?? [];
    if (sabotage === 'order') arrays = arrays.slice().reverse();
    let worst = 0, bad = 0;
    frame.arrays.forEach((o, k) => {
      const p = arrays[k];
      if (!p || p.length !== o.count) { bad++; console.log(`  ${name} @${frame.clock} draw ${k}: port ${p?.length ?? 'none'} render vertices, original ${o.count}`); return; }
      o.colours.forEach((c, v) => c.forEach((x, j) => {
        const y = sabotage === 'dim' ? p[v][j] * (j < 3 ? 0.98 : 1) : p[v][j];
        worst = Math.max(worst, Math.abs(x - y));
      }));
    });
    if (arrays.length !== frame.arrays.length) { bad++; console.log(`  ${name} @${frame.clock}: port ${arrays.length} lit draws, original ${frame.arrays.length}`); }
    const ok = !bad && worst <= TOLERANCE;
    if (!ok) failures++;
    console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name} @${frame.clock}: ${frame.arrays.length} arrays, worst |Δ| ${worst.toExponential(2)}${sabotage ? ` [sabotage ${sabotage}]` : ''}`);
  });
}
console.log(failures ? `FAIL  ${failures} frame(s) disagree` : 'PASS  every lit scene draw agrees');
process.exit(failures ? 1 : 0);
