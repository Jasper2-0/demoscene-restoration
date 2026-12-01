#!/usr/bin/env node
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/all-sections-sweep.mjs
// MODE        REPORT: audit all eleven sections, including unscheduled ones.
// OBSERVABLE  actual inspector coverage, native framebuffer RGB, and browser
//             pixels driven by each captured frame's T/G/E and cue.
// UNITS       show seconds from the browser XM player; median identical RGB
//             pixels over lit native frames. Section 01 also reports cue 0.
// COVERAGE    every section in sync.js. Missing renderers have NO pixel score.
// LIMITATIONS native sets are optional local fixtures. Six-decimal clocks and
//             per-frame accumulators limit replay; this is no adoption claim.
//             Reference-only images never masquerade as browser screenshots.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { inflateSync } from 'node:zlib';
import { withPage } from '../../../../tools/harness/index.mjs';
import { readFramesIndex } from './frames-index.mjs';
import { createZilogPack } from '../../web/js/pack.js';
import { XmPlayer } from '../../web/js/shared/xm.js';
import { ZILOG_SECTIONS } from '../../web/js/sync.js';
import { ZILOG_ANIMATION_ROWS_PER_SECOND } from '../../web/js/audio.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const relative = p => path.relative(root, p);
const output = path.resolve(here, '../re/runtime/section-sweep-20260920');
fs.mkdirSync(output, { recursive: true });
const hash = b => createHash('sha256').update(b).digest('hex');
const pin = p => ({ path: relative(p), sha256: hash(fs.readFileSync(p)) });
const median = xs => xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : null;
const W = 320, H = 200, N = W * H;
const dataPath = path.resolve(here, '../src/win32/data.dat');
const pack = await createZilogPack(new Uint8Array(fs.readFileSync(dataPath)), {
  inflate: b => new Uint8Array(inflateSync(b)),
});
const music = await pack.get('music/ana.xm');
const player = new XmPlayer(music, 48000);
player.reset();
const starts = new Map([[player.position, 0]]);
const timingStep = 240; // Same 5 ms inspection resolution used by main.js.
let finalBoundary = null;
for (let sample = 0; sample < 48000 * 240; sample += timingStep) {
  player.skip(timingStep);
  if (!starts.has(player.position)) starts.set(player.position, (sample + timingStep) / 48000);
  if (starts.has(ZILOG_SECTIONS.at(-1).endOrder)) {
    finalBoundary = { seconds: starts.get(ZILOG_SECTIONS.at(-1).endOrder), kind: 'end order reached' };
    break;
  }
  if (player.loops > 0 && starts.has(ZILOG_SECTIONS.at(-1).startOrder)) {
    finalBoundary = { seconds: (sample + timingStep) / 48000,
      kind: 'browser XM wrapped; terminal native order was not observed', orderAfterWrap: player.position };
    break;
  }
}
if (!finalBoundary) throw new Error('XM schedule did not reach the final section or wrap');

const sources = ['oracle', 'oracle-s2', 'oracle-sections', 'oracle-s6', 'oracle-s10-11'];
const indices = Object.fromEntries(sources.map(name => {
  const file = path.join(here, name, 'frames.idx');
  return [name, { ...pin(file), rows: readFramesIndex(file).rows }];
}));
const sourceFor = section => section === 'section-01' ? 'oracle'
  : section === 'section-02' ? 'oracle-s2' : section === 'section-06' ? 'oracle-s6'
    : ['section-10', 'section-11'].includes(section) ? 'oracle-s10-11' : 'oracle-sections';
const methodFor = { 'section-01': 'opening', 'section-02': 'simulcra',
  'section-03': 'section03', 'section-06': 'section06' };
const toRgb = bgra => {
  if (bgra.length !== N * 4) throw new Error('native frame size changed');
  const rgb = Buffer.alloc(N * 3);
  for (let p = 0; p < N; p += 1) for (let c = 0; c < 3; c += 1) rgb[p * 3 + c] = bgra[p * 4 + 2 - c];
  return rgb;
};
const saveRgb = (rgb, file) => execFileSync('ffmpeg', ['-v', 'error', '-y',
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', '-', '-frames:v', '1', file], { input: rgb });
const sections = [];
let adapterSchedule, meshA;
await withPage({ root: 'productions/zilog', path: '/web/index.html', query: 'inspect=1',
  width: W, height: H }, async ({ page, errors, failedRequests }) => {
  await page.waitForFunction('window.__zilogReady && window.__demo', { timeout: 60000 });
  adapterSchedule = await page.evaluate(() => window.__demo.schedule());
  meshA = await page.evaluate(() => window.__zilog.mesh('3d/b2.mob'));
  for (const section of ZILOG_SECTIONS) {
    const dataset = sourceFor(section.id);
    const inWindow = indices[dataset].rows.filter(g => g.order >= section.startOrder && g.order < section.endOrder);
    const baseCounts = new Map();
    for (const g of inWindow) baseCounts.set(g.sectionBase, (baseCounts.get(g.sectionBase) ?? 0) + 1);
    const sectionBase = [...baseCounts].sort((a, b) => b[1] - a[1])[0]?.[0];
    // The first frame in an order window can still be drawn by the outgoing
    // section. For the paired renderers, use the same modal-base exclusion as
    // section03-fidelity-check. Reference-only midpoints stay well inside.
    const registered = adapterSchedule.some(s => s.name === section.id);
    const golden = registered ? inWindow.filter(g => g.sectionBase === sectionBase) : inWindow;
    if (!golden.length) throw new Error(`${section.id}: no native reference frames`);
    const method = methodFor[section.id];
    if (registered && !method) throw new Error(`${section.id}: new renderer needs a clock adapter in this report`);
    const samples = [];
    for (const g of golden) {
      const nativePath = path.join(here, dataset, `f${String(g.frame).padStart(6, '0')}.bgra`);
      const native = fs.readFileSync(nativePath), theirs = toRgb(native);
      const cue = await page.evaluate(({ order, row }) => window.__zilog.syncAt(order, row), g);
      let captured = null;
      if (registered) captured = await page.evaluate(async ({ method, g, cue, rps }) => {
        // Match the established native-frame checks' clock sources.
        const globalRow = method === 'opening' || method === 'simulcra'
          ? g.moduleSeconds * rps : g.showRows + g.sectionBase;
        const opts = { animationRow: g.showRows, globalRow, effectRow: g.effectRow, cue: cue.cue };
        const row = method === 'opening' || method === 'simulcra' ? g.effectRow : g.showRows;
        const info = await window.__zilog[method](row, opts);
        const canvas = document.querySelector('#screen');
        return { rgba: Array.from(canvas.getContext('2d').getImageData(0, 0, 320, 200).data), info };
      }, { method, g, cue, rps: ZILOG_ANIMATION_ROWS_PER_SECOND });
      let identical = 0, lit = 0;
      const ours = captured && Buffer.alloc(N * 3);
      for (let p = 0; p < N; p += 1) {
        if (theirs[p * 3] || theirs[p * 3 + 1] || theirs[p * 3 + 2]) lit += 1;
        if (ours) {
          let same = true;
          for (let c = 0; c < 3; c += 1) {
            ours[p * 3 + c] = captured.rgba[p * 4 + c];
            if (ours[p * 3 + c] !== theirs[p * 3 + c]) same = false;
          }
          if (same) identical += 1;
        }
      }
      samples.push({ frame: g.frame, order: g.order, row: g.row, effectRow: g.effectRow,
        T: g.showRows, sectionBase: g.sectionBase, moduleSeconds: g.moduleSeconds,
        cue: cue.cue, lit: lit / N, identical: ours ? identical / N : null,
        native: pin(nativePath), portRgbSha256: ours && hash(ours), info: captured?.info ?? null,
        theirs, ours });
    }
    const lit = samples.filter(s => s.lit >= 0.01);
    const qualified = section.id === 'section-01' ? lit.filter(s => s.cue === 0) : lit;
    // Show Section 03 at its worst, median, and best measured frames. For the
    // other sections use the middle lit frame, not a blank opening or boundary.
    const ranked = [...lit].sort((a, b) => a.identical - b.identical);
    const selected = section.id === 'section-03'
      ? [ranked[0], ranked[Math.floor(ranked.length / 2)], ranked.at(-1)]
      : [(lit.length ? lit : samples)[Math.floor((lit.length || samples.length) / 2)]];
    const images = [];
    for (const sample of selected) {
      const stem = `${section.id}-f${String(sample.frame).padStart(6, '0')}`;
      const nativePng = path.join(output, `${stem}-native.png`);
      saveRgb(sample.theirs, nativePng);
      let portPng = null;
      if (sample.ours) {
        portPng = path.join(output, `${stem}-port.png`);
        saveRgb(sample.ours, portPng);
      }
      images.push({ frame: sample.frame, order: sample.order, row: sample.row,
        identical: sample.identical, native: pin(nativePng), port: portPng && pin(portPng) });
    }
    const entry = { ...section, startSeconds: starts.get(section.startOrder),
      endSeconds: starts.get(section.endOrder) ?? finalBoundary.seconds,
      registered, renderer: registered ? method : null,
      dataset, nativeFrames: samples.length, droppedOutgoing: inWindow.length - golden.length,
      qualifyingFrames: qualified.length,
      medianIdentical: registered ? median(qualified.map(s => s.identical)) : null,
      worstIdentical: registered ? Math.min(...qualified.map(s => s.identical)) : null,
      images, samples: samples.map(({ theirs, ours, ...s }) => s) };
    sections.push(entry);
    console.log(`${section.id}: ${entry.startSeconds.toFixed(3)}-${entry.endSeconds.toFixed(3)}s; `
      + (registered ? `${qualified.length} paired lit frames, ${(entry.medianIdentical * 100).toFixed(2)}% identical`
        : `${samples.length} reference frames, NO RENDERER`));
  }
  if (errors.length || failedRequests.length) throw new Error(JSON.stringify({ errors, failedRequests }));
});

const report = {
  schema: 'zilog-section-sweep/1', status: 'OBSERVED',
  producer: pin(fileURLToPath(import.meta.url)),
  command: ['node', relative(fileURLToPath(import.meta.url))],
  data: pin(dataPath),
  nativeIndices: Object.fromEntries(Object.entries(indices).map(([k, { rows, ...v }]) => [k, v])),
  rendererSources: ['main.js', 'sync.js', 'audio.js', 'software-renderer.js', 'simulcra-renderer.js',
    'section03-renderer.js', 'section06-renderer.js', 'section06-deformer.js', 'section06-deformer-data.js']
    .map(file => pin(path.resolve(here, '../../web/js', file))),
  adapterSchedule, finalBoundary, section03MeshA: { asset: '3d/b2.mob', ...meshA },
  limitations: ['A section absent from the adapter has no score; the live loop holds its last rendered frame there.',
    'Section 01 qualifying scores use lit cue-0 frames; blur integration needs every rendered frame.',
    'Outgoing boundary frames are excluded from paired comparisons by sectionBase.',
    'Native timestamps are printed to six decimals; show-second boundaries are browser XM observations to 5 ms.',
    'High whole-frame agreement does not establish that every mesh or pass exists.'],
  sections,
};
fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`wrote ${relative(output)}/report.json`);
