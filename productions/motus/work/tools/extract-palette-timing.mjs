#!/usr/bin/env node
// extract-palette-timing.mjs — where on screen the original's palette writes landed, where the
// port cannot compute it.
//
//   node productions/motus/work/tools/extract-palette-timing.mjs <trace name> <fromFrame> <toFrame>           # update web/js/palette-timing.js
//   node productions/motus/work/tools/extract-palette-timing.mjs <trace name> <fromFrame> <toFrame> --check   # exit 1 if it would change
//
// PURPOSE / INVOCATION: a VBL handler writes the palette "before the frame" only if it gets
//             there before the beam does. How long the code ahead of the write took is CPU time
//             (a handler drawing poetry this frame reached cycleDotColors at line 88), and an
//             interrupt's latency depends on the instruction it interrupted. Both are OBSERVED:
//             this aligns every palette write the port makes in a frame with the original's
//             (per register, in order) and records the ones whose visible place differs.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: (original) work/oracle/out/video-<trace name>/video.txt.gz (trace-video.sh):
//             `write col addr=ff82xx col=vvv ... line_cyc_w=c @ nHBL=n/video_hbl_w=L` per write (L is
//             the line written in; nHBL still names the previous one early in a line), grouped by the
//             `VBL n` lines; (port) web/js/show.js run with its palette log: per write the
//             register, its value and the row/x it was applied at (handler writes: before the frame).
// UNITS:      show frames (VBL - 251); a trace write (L, c) is capture row L - 34, x = c - 32
//             (display.js CYCLE_TO_X). Places are compared where they can show: colour 0 across
//             the whole line, colours 1..15 inside the bitmap (x 48..367) only; rows before 0 /
//             from 276 are "before" / "after" the frame.
// PAIRING AND COVERAGE: every palette write of every frame in the range, per register in order.
//             A count or value that differs exits 1: the port does not make the original's writes,
//             which is a porting error, not a timing. Reads likewise: only the bits outside $777
//             (the bus's) are taken from the trace; a colour value the port reads differently
//             exits 1 (else a read fed back into the palette, rotozoom's rotozpal, goes untested).
// VALIDATION: PALETTE_TIMING_SABOTAGE=drop drops the last override found; --check must fail.
// FALSE FINDING PREVENTED: "fixing" a part's drawing code for frames whose pixels are right but
//             shown under a palette that changed mid-screen in the original.
// LIMITATIONS: needs the trace for the range (exit 77 without). The port's own write positions
//             are its model; only where they differ from the trace is data kept.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { WriteStreamPlayer } from '../../web/js/ym2149.js';
import { Show, ANCHOR_VBL } from '../../web/js/show.js';
import { Data } from '../../web/js/data.js';
import { W, H, LEFT, CYCLE_TO_X } from '../../web/js/st/display.js';
import { PALETTE_TIMING, PALETTE_READS } from '../../web/js/palette-timing.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const [name, a, b] = process.argv.slice(2); const from = Number(a); const to = Number(b);
const check = process.argv.includes('--check');
if (!name || !Number.isInteger(from) || !Number.isInteger(to)) { console.error('usage: extract-palette-timing.mjs <trace> <fromFrame> <toFrame> [--check]'); process.exit(2); }
const TRACE = path.join(ROOT, 'work', 'oracle', 'out', `video-${name}`, 'video.txt.gz');
if (!fs.existsSync(TRACE)) { console.error(`SKIP  no trace ${TRACE}`); process.exit(77); }
const OUT = path.join(ROOT, 'web', 'js', 'palette-timing.js');

// the original's writes per frame
const trace = new Map(); const reads = new Map(); let vbl = null;
for (const line of zlib.gunzipSync(fs.readFileSync(TRACE)).toString('latin1').split('\n')) {
  const mv = line.match(/^VBL (\d+) /); if (mv) { vbl = Number(mv[1]); continue; }
  if (vbl !== null && line.startsWith('read col')) {
    const r = line.match(/addr=ff82([0-9a-f]{2}) col=([0-9a-f]+) /);
    const reg = (parseInt(r[1], 16) - 0x40) >> 1; const f = vbl - ANCHOR_VBL;
    if (reg >= 0 && reg < 16) { if (!reads.has(f)) reads.set(f, []); reads.get(f).push([reg, parseInt(r[2], 16)]); }
    continue;
  }
  if (vbl === null || !line.startsWith('write col')) continue;
  const m = line.match(/addr=ff82([0-9a-f]{2}) col=([0-9a-f]+) .*line_cyc_w=(\d+) @ nHBL=\d+\/video_hbl_w=(\d+)/);
  if (!m) continue;
  const reg = (parseInt(m[1], 16) - 0x40) >> 1; if (reg < 0 || reg > 15) continue;
  const f = vbl - ANCHOR_VBL; if (!trace.has(f)) trace.set(f, []);
  trace.get(f).push([reg, parseInt(m[2], 16) & 0x777, Number(m[4]) - 34, Number(m[3]) - CYCLE_TO_X]);
}
// where a write is visibly the same: colour 0 shows across the whole line (borders included);
// colours 1..15 only inside the bitmap (x 48..367), so before / after it is the whole row / next row
const norm = (reg, row, x) => {
  const lo = reg === 0 ? 0 : LEFT; const hi = reg === 0 ? W : LEFT + 320;
  if (row < 0) return [-1, -Infinity];
  if (row >= H) return [H, -Infinity];
  if (x <= lo) return [row, -Infinity];
  if (x >= hi) return norm(reg, row + 1, -Infinity);
  return [row, x];
};
// the port, with the overrides this range would replace taken out
const keep = Object.fromEntries(Object.entries(PALETTE_TIMING).filter(([f]) => Number(f) < from || Number(f) > to));
const keepR = Object.fromEntries(Object.entries(PALETTE_READS).filter(([f]) => Number(f) < from || Number(f) > to));
for (const f of Object.keys(PALETTE_READS)) if (!(f in keepR)) delete PALETTE_READS[f];
const music = new WriteStreamPlayer(new Uint8Array(zlib.inflateSync(fs.readFileSync(path.join(ROOT, 'web/assets/music.bin.z')))), 44100);
const data = new Data(new Uint8Array(zlib.inflateSync(fs.readFileSync(path.join(ROOT, 'web/assets/data.bin.z')))));
for (const f of Object.keys(PALETTE_TIMING)) if (!(f in keep)) delete PALETTE_TIMING[f];
// what the CPU read decides what it writes next (a cmp on a palette register), so the reads
// are settled first: run, take the reads' bus bits, run again until they stop changing
let found; let foundR; let bad; let writes; let show; let readBad;
for (let pass = 0; ; pass++) {
  show = new Show(music, data); show.paletteLog = new Map(); show.readLogs = new Map();
  for (let f = 0; f <= to; f++) show.step();
  found = {}; foundR = {}; bad = 0; writes = 0; readBad = {};
  for (let f = from; f <= to; f++) {
    const p = show.readLogs.get(f) ?? []; const o = reads.get(f) ?? [];
    for (let reg = 0; reg < 16; reg++) {
      const pr = p.filter((r) => r[0] === reg); const or = o.filter((r) => r[0] === reg);
      if (pr.length !== or.length) { if (bad++ < 10) console.log(`frame ${f} colour ${reg}: the port reads it ${pr.length} times, the original ${or.length}`); continue; }
      pr.forEach((r, i) => {
        if (r[2] !== or[i][1]) (foundR[f] ??= []).push([reg, i, or[i][1]]);
        // the bus's bits are data; the colour's own bits are the port's to get right
        if (r[2] !== (or[i][1] & 0x777)) (readBad[f] ??= []).push(`colour ${reg} read ${i}: port ${r[2].toString(16)}, original ${(or[i][1] & 0x777).toString(16)}`);
      });
    }
  }
  const mine = (o) => JSON.stringify(Object.entries(o).filter(([f]) => Number(f) >= from && Number(f) <= to));
  if (mine(PALETTE_READS) !== mine(foundR) && pass < 4) {
    for (const f of Object.keys(PALETTE_READS)) if (Number(f) >= from && Number(f) <= to) delete PALETTE_READS[f];
    Object.assign(PALETTE_READS, foundR);
    continue;
  }
  for (const [f, l] of Object.entries(readBad)) for (const x of l) if (bad++ < 10) console.log(`frame ${f} ${x}`);
  for (let f = from; f <= to; f++) {
    const port = show.paletteLog.get(f) ?? []; const orig = trace.get(f);
    if (!orig) { console.error(`no trace for frame ${f} (VBL ${f + ANCHOR_VBL})`); process.exit(77); }
    for (let reg = 0; reg < 16; reg++) {
      const p = port.filter((w) => w[0] === reg); const o = orig.filter((w) => w[0] === reg);
      if (p.length !== o.length) { if (bad++ < 10) console.log(`frame ${f} colour ${reg}: the port writes it ${p.length} times, the original ${o.length}`); continue; }
      for (let i = 0; i < p.length; i++) {
        writes++;
        if ((p[i][2] & 0x777) !== o[i][1]) { if (bad++ < 10) console.log(`frame ${f} colour ${reg} write ${i}: port ${(p[i][2] & 0x777).toString(16)}, original ${o[i][1].toString(16)}`); continue; }
        const pp = norm(reg, p[i][3], p[i][4]); const oo = norm(reg, o[i][2], o[i][3]);
        if (pp[0] !== oo[0] || pp[1] !== oo[1]) (found[f] ??= []).push([reg, i, oo[0], oo[1] === -Infinity ? null : oo[1]]);
      }
    }
  }
  break;
}
if (bad) { console.log(`FAIL  ${bad} palette writes the port does not make as the original does`); process.exit(1); }
const all = { ...keep, ...found }; const allR = { ...keepR, ...foundR };
if (process.env.PALETTE_TIMING_SABOTAGE === 'drop') { const k = Object.keys(found).pop(); if (k) all[k] = all[k].slice(0, -1); }
const frames = Object.keys(all).map(Number).sort((x, y) => x - y);
const body = frames.filter((f) => all[f].length).map((f) => `  ${f}: ${JSON.stringify(all[f])},`).join('\n');
const text = `// palette-timing.js — GENERATED by work/tools/extract-palette-timing.mjs. Do not edit.
// The palette writes whose place on screen the port cannot compute: the original's CPU took
// longer (a VBL handler's write landing after the beam started) or an interrupt came late.
// show frame -> [[register, nth write to it in the frame, capture row, capture x (null: whole row)]]
export const PALETTE_TIMING = {
${body}
};
// show frame -> [[register, nth read of it in the frame, the value the CPU read]]
export const PALETTE_READS = {
${Object.keys(allR).map(Number).sort((x, y) => x - y).map((f) => `  ${f}: ${JSON.stringify(allR[f])},`).join('\n')}
};
`;
const n = Object.values(found).reduce((s, l) => s + l.length, 0);
const summary = `frames ${from}..${to}: ${writes} writes aligned, ${n} placed by the trace in ${Object.keys(found).length} frames; ${Object.values(foundR).flat().length} reads with the bus's bits`;
if (check) {
  const have = fs.readFileSync(OUT, 'utf8');
  if (have !== text) { console.log(`FAIL  palette-timing.js is not what the trace says (${summary})`); process.exit(1); }
  console.log(`PASS  palette-timing.js = the trace: ${summary}`); process.exit(0);
}
fs.writeFileSync(OUT, text);
console.log(`wrote web/js/palette-timing.js: ${summary}`);
