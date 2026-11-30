#!/usr/bin/env node
// EVIDENCE-TEST: motus.show [PROVEN]
// frames-vs-oracle.mjs — does the port draw what the original drew, frame for frame?
//
//   node productions/motus/work/verify/frames-vs-oracle.mjs <fromFrame> <toFrame> [--offset=k] [--search]
//
// MODE:       CHECK — exits 1 if any port frame in the range differs from the oracle's.
// OBSERVABLE: (port) web/js/show.js run in Node, one picture per VBL, as ST colours;
//             (original) work/oracle/out/source-22000/motus.avi (record.sh, Hatari running
//             out.tos), each frame scaled 832x552 -> 416x276 nearest (exact: Hatari doubles
//             every low-res pixel) and mapped back to ST colours (channel / 34, exact).
// UNITS:      show frames (port frame f = Hatari VBL 251 + f); AVI frame = VBL + offset.
// PAIRING AND COVERAGE: every pixel of every frame in the range.
// VALIDATION: MOTUS_PORT_SABOTAGE=fade makes one cursor-fade colour wrong; must exit 1.
//             Frames listed in frame-residuals.json (UNKNOWN, with the exact pixel count they
//             differ by) pass only at exactly that count; a listed frame that became identical fails too.
//             --search tries offsets -4..4 and prints how many frames match at each, which is
//             how the AVI/VBL offset is found rather than assumed.
// LIMITATIONS: needs ffmpeg and the recording (exit 77 without).
// STATUS:     2026-11-29.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WriteStreamPlayer } from '../../web/js/ym2149.js';
import { Show, ANCHOR_VBL } from '../../web/js/show.js';
import { Data } from '../../web/js/data.js';
import { W, H } from '../../web/js/st/display.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const AVI = path.join(HERE, '..', 'oracle', 'out', 'source-22000', 'motus.avi');
const MUSIC = path.join(HERE, '..', '..', 'web', 'assets', 'music.bin.z');
const DATA = path.join(HERE, '..', '..', 'web', 'assets', 'data.bin.z');
const args = process.argv.slice(2);
const from = Number(args[0] ?? 0); const to = Number(args[1] ?? 100);
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const search = args.includes('--search');
if (!fs.existsSync(AVI) || !fs.existsSync(MUSIC) || !fs.existsSync(DATA)) { console.error('SKIP  no recording or music data'); process.exit(77); }

const music = new WriteStreamPlayer(new Uint8Array(zlib.inflateSync(fs.readFileSync(MUSIC))), 44100);
const data = new Data(new Uint8Array(zlib.inflateSync(fs.readFileSync(DATA))));
const show = new Show(music, data, { sabotage: process.env.MOTUS_PORT_SABOTAGE ?? '' });
const port = [];
for (let f = 0; f <= to; f++) { const pic = show.step(); if (f >= from) port.push(pic); }

const offsets = search ? [-4, -3, -2, -1, 0, 1, 2, 3, 4] : [Number(opt('offset', 0))];
const first = ANCHOR_VBL + from + Math.min(...offsets); const count = to - from + 1 + Math.max(...offsets) - Math.min(...offsets);
const oracle = await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', ['-v', 'error', '-i', AVI, '-vf', `select=between(n\\,${first}\\,${first + count - 1}),scale=${W}:${H}:flags=neighbor`,
    '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  const chunks = []; ff.stdout.on('data', (c) => chunks.push(c)); ff.on('error', reject);
  ff.on('close', () => {
    const all = Buffer.concat(chunks); const n = all.length / (W * H * 3); const frames = [];
    for (let i = 0; i < n; i++) {
      const st = new Uint16Array(W * H); const b = i * W * H * 3;
      for (let p = 0; p < W * H; p++) st[p] = ((all[b + p * 3] / 34) << 8) | ((all[b + p * 3 + 1] / 34) << 4) | (all[b + p * 3 + 2] / 34);
      frames.push(st);
    }
    resolve(frames);
  });
});
const diffCount = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
let worst = null;
for (const k of offsets) {
  let same = 0; const bad = [];
  for (let i = 0; i < port.length; i++) {
    const o = oracle[i + (k - Math.min(...offsets))];
    if (!o) { bad.push([from + i, 'no oracle frame']); continue; }
    const d = diffCount(port[i], o);
    if (d === 0) same++; else bad.push([from + i, d]);
  }
  console.log(`offset ${k}: ${same}/${port.length} frames identical${bad.length ? `; first differing ${JSON.stringify(bad.slice(0, Number(process.env.SHOW_BAD ?? 6)))}` : ''}`);
  if (!search) worst = bad;
}
if (search) process.exit(0);
// known residuals (frame-residuals.json): each must differ by exactly its recorded pixel count
const RES = JSON.parse(fs.readFileSync(path.join(HERE, 'frame-residuals.json'), 'utf8'));
const unexplained = []; const known = [];
for (const [f, d] of worst) {
  const r = RES[String(f)];
  if (r && r.pixels === d) known.push(`${f} (${d} px, ${r.status})`); else unexplained.push([f, d, r ? `expected ${r.pixels}` : 'not listed']);
}
for (const [f, r] of Object.entries(RES)) {
  if (f.startsWith('//') || Number(f) < from || Number(f) > to) continue;
  if (!worst.some(([g]) => g === Number(f))) unexplained.push([Number(f), 0, `listed with ${r.pixels} px but now identical: update frame-residuals.json`]);
}
if (known.length) console.log(`known residuals (frame-residuals.json): ${known.join(', ')}`);
if (unexplained.length) console.log(`FAIL  ${unexplained.length} frames differ unexplained: ${JSON.stringify(unexplained.slice(0, 10))}`);
else console.log(`PASS  frames ${from}..${to}: identical but for ${known.length} listed residuals`);
process.exit(unexplained.length ? 1 : 0);
