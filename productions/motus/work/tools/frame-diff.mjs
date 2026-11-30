#!/usr/bin/env node
// frame-diff.mjs — where one port frame differs from the oracle's, row by row.
//
//   node productions/motus/work/tools/frame-diff.mjs <frame> [--x=K] [--rows=N]
//
// PURPOSE / INVOCATION: the debugging companion of verify/frames-vs-oracle.mjs: that gate says
//             a frame differs, this says where and how (runs of differing pixels per row, with
//             the port's and the original's ST colours). --x=K overrides display.js's
//             CYCLE_TO_X, which is how that constant was measured.
// MODE:       REPORT — prints; exits 0 (2 on bad invocation, 77 without the recording).
// OBSERVABLE: as frames-vs-oracle.mjs (web/js/show.js in Node vs work/oracle/out/source-22000).
// UNITS:      show frames; capture pixels (416 x 276).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WriteStreamPlayer } from '../../web/js/ym2149.js';
import { Show, ANCHOR_VBL } from '../../web/js/show.js';
import { Data } from '../../web/js/data.js';
import { W, H, setCycleToX } from '../../web/js/st/display.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const AVI = path.join(ROOT, 'work', 'oracle', 'out', 'source-22000', 'motus.avi');
const args = process.argv.slice(2);
const f = Number(args[0]); if (!Number.isInteger(f)) { console.error('usage: frame-diff.mjs <frame> [--x=K]'); process.exit(2); }
const opt = (k) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : undefined; };
if (opt('x') !== undefined) setCycleToX(Number(opt('x')));
if (!fs.existsSync(AVI)) process.exit(77);
const music = new WriteStreamPlayer(new Uint8Array(zlib.inflateSync(fs.readFileSync(path.join(ROOT, 'web/assets/music.bin.z')))), 44100);
const data = new Data(new Uint8Array(zlib.inflateSync(fs.readFileSync(path.join(ROOT, 'web/assets/data.bin.z')))));
const show = new Show(music, data, { sabotage: process.env.MOTUS_PORT_SABOTAGE ?? '' });
let pic; for (let i = 0; i <= f; i++) pic = show.step();
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', AVI, '-vf', `select=eq(n\\,${ANCHOR_VBL + f}),scale=${W}:${H}:flags=neighbor`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 24 });
const o = new Uint16Array(W * H);
for (let p = 0; p < W * H; p++) o[p] = ((raw[p * 3] / 34) << 8) | ((raw[p * 3 + 1] / 34) << 4) | (raw[p * 3 + 2] / 34);
const hex = (v) => v.toString(16).padStart(3, '0');
let total = 0; let shown = 0; const maxRows = Number(opt('rows') ?? 30);
for (let y = 0; y < H; y++) {
  const runs = []; let x = 0;
  while (x < W) {
    if (pic[y * W + x] === o[y * W + x]) { x++; continue; }
    const x0 = x; while (x < W && pic[y * W + x] !== o[y * W + x]) x++;
    runs.push(`${x0}-${x - 1} port ${hex(pic[y * W + x0])} orig ${hex(o[y * W + x0])}`); total += x - x0;
  }
  if (runs.length && shown++ < maxRows) console.log(`row ${y}: ${runs.slice(0, 6).join(' | ')}${runs.length > 6 ? ` (+${runs.length - 6})` : ''}`);
}
console.log(`frame ${f} (VBL ${ANCHOR_VBL + f}): ${total} pixels differ`);
if (opt('pal') !== undefined) { const r = Number(opt('pal')); console.log(`port palette at row ${r}: ${Array.from(show.lastFrame.pal[r], hex).join(' ')}`); }
