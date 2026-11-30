#!/usr/bin/env node
// extract-music.mjs — the original's YM2149 writes and sync bytes, as the port's music data.
//
//   node productions/motus/work/tools/extract-music.mjs           # write web/assets/music.bin.z
//   node productions/motus/work/tools/extract-music.mjs --check   # exit 1 if it would change
//
// PURPOSE / INVOCATION: as above. Input: work/oracle/out/music-trace/ (trace-music.sh: Hatari's
//             psg_write + video_vbl trace of out.tos over the whole show, and every write
//             to the byte at musicPlayer+$b8 with its VBL, cycle and writing PC).
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: per register write: the VBL it fell in and its video cycle within that frame;
//             per frame: its length in CPU cycles (`vbl_cycles` of the next VBL line); per
//             write to maxYMiser's sync byte (SNDH+$b8): when, by whom, what.
// UNITS:      frames are SHOW frames: frame 0 = Hatari VBL ANCHOR_VBL, the VBL in which
//             motus_demo starts (a debugger breakpoint on its address, out.tos's symbol table:
//             VBL 251). Cycles are 68000 cycles (8,021,247 Hz on a PAL ST).
// WHY DATA, NOT CODE: MOTUS.SND is a maxYMiser SNDH, a closed replayer. The port replays what
//             the chip was told, through its own YM2149 model (web/js/ym2149.js); it does not
//             re-implement the tracker. The demo does the same itself from part 2 on
//             (lib/mymdump.s pre-dumps the tune into a register buffer).
// FORMAT:     zlib(deflate) of: "MOTUSYM2", u32 anchorVbl, u32 frames, u32 writes, u32 cpuHz,
//             u32 frameCycles[frames], u32 nSync, then per sync-byte write: u16 frame, u24
//             cycle, u8 value, u8 source (0 = the tune, 1 = the demo's own code), u32 pc;
//             then per register write: u16 frame, u24 cycle, u8 reg, u8 value (big-endian).
//             The demo's own writes are kept so the port's clears can be checked against
//             them; the port itself acts only on the tune's.
// VALIDATION: the counts are printed; every write lands in a frame that exists, cycles are
//             inside their frame. MUSIC_SABOTAGE=dropsid drops the in-frame volume writes
//             (registers 8/10 after line 31, maxYMiser's timer-driven SID) — the --check
//             must then fail.
// LIMITATIONS: OBSERVED data from one run of the source build under Hatari 2.4.1/EmuTOS 1.4.
//             Writes made between a frame's start and its "VBL n" line are attributed by the
//             cycle wrap (a cycle smaller than the previous one starts the next frame), and
//             writes stamped past their frame's length move to the next frame.
// STATUS:     2026-11-29.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TRACE = path.join(HERE, '..', 'oracle', 'out', 'music-trace');
const OUT = path.join(HERE, '..', '..', 'web', 'assets', 'music.bin.z');
const ANCHOR_VBL = 251;
const CPU_HZ = 8021247;
const check = process.argv.includes('--check');
const SAB = process.env.MUSIC_SABOTAGE ?? '';

if (!fs.existsSync(path.join(TRACE, 'psg.txt.gz'))) { console.error('SKIP  no trace — run work/oracle/trace-music.sh'); process.exit(77); }
const psg = zlib.gunzipSync(fs.readFileSync(path.join(TRACE, 'psg.txt.gz'))).toString('latin1').split('\n');
const syncLines = zlib.gunzipSync(fs.readFileSync(path.join(TRACE, 'sync.txt.gz'))).toString('latin1').trim().split('\n');

const frameLen = new Map();          // Hatari VBL -> cycles in that frame
const writes = [];                   // [vbl, cyc, reg, val]
let vbl = 0; let lastCyc = -1;
for (const line of psg) {
  if (line.startsWith('VBL ')) {
    const tok = line.split(' ');
    if (tok[1].endsWith(',')) continue;                    // "VBL n, new pending VBL …" note
    const n = Number(tok[1]);
    const len = Number(/vbl_cycles=(\d+)/.exec(line)?.[1]);
    if (n > 1 && len) frameLen.set(n - 1, len);            // the frame that just ended
    if (n !== vbl) { vbl = n; lastCyc = -1; }
    continue;
  }
  if (!line.startsWith('ym write data ')) continue;
  const m = /reg=0x([0-9a-f]+) val=0x([0-9a-f]+) video_cyc=(\d+) \d+@(\d+)/.exec(line);
  const reg = parseInt(m[1], 16); const val = parseInt(m[2], 16); let cyc = Number(m[3]); const hl = Number(m[4]);
  let f = vbl;
  if (cyc < lastCyc) { f = vbl + 1; }                       // wrapped before the next VBL line
  else lastCyc = cyc;
  if (SAB === 'dropsid' && (reg === 8 || reg === 10) && hl > 31) continue;
  writes.push([f, cyc, reg, val]);
}
const lastVbl = Math.max(...frameLen.keys());
const frames = lastVbl - ANCHOR_VBL + 1;
// sync-byte writes: `VBL cycle pc byte`. The tune's own writes come from inside the player
// (MOTUS.SND incbin'd at musicPlayer = $2d038, 112,518 bytes); everything else is the demo.
const PLAYER = [0x2d038, 0x2d038 + 112518];
const sync = syncLines.map((l) => { const [v, c, pc, b] = l.split(' '); const a = parseInt(pc, 16);
  return [Number(v), Number(c), parseInt(b, 16), a >= PLAYER[0] && a < PLAYER[1] ? 0 : 1, a]; })
  .filter(([v]) => v >= ANCHOR_VBL);
const kept = writes.filter(([f]) => f >= ANCHOR_VBL && f <= lastVbl);

const buf = Buffer.alloc(8 + 16 + frames * 4 + 4 + sync.length * 11 + kept.length * 7);
let o = buf.write('MOTUSYM2', 0, 'latin1');
o = buf.writeUInt32BE(ANCHOR_VBL, o); o = buf.writeUInt32BE(frames, o); o = buf.writeUInt32BE(kept.length, o); o = buf.writeUInt32BE(CPU_HZ, o);
for (let f = 0; f < frames; f++) {
  const len = frameLen.get(ANCHOR_VBL + f);
  if (!len) { console.error(`no length for VBL ${ANCHOR_VBL + f}`); process.exit(1); }
  o = buf.writeUInt32BE(len, o);
}
o = buf.writeUInt32BE(sync.length, o);
for (const [v, c, b, src, pc] of sync) { o = buf.writeUInt16BE(v - ANCHOR_VBL, o); o = buf.writeUIntBE(c, o, 3); o = buf.writeUInt8(b, o); o = buf.writeUInt8(src, o); o = buf.writeUInt32BE(pc, o); }
// Hatari's video_cyc runs on past the frame's end while the VBL interrupt is held off (the
// demo masks interrupts around its border tricks): such a write belongs to the next frame.
for (const w of kept) while (frameLen.has(w[0]) && w[1] >= frameLen.get(w[0])) { w[1] -= frameLen.get(w[0]); w[0]++; }
kept.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
for (const [f, cyc, reg, val] of kept) {
  const fl = frameLen.get(f);
  if (fl === undefined || cyc >= fl) { console.error(`write at cycle ${cyc} outside frame ${f} (${fl})`); process.exit(1); }
  o = buf.writeUInt16BE(f - ANCHOR_VBL, o); o = buf.writeUIntBE(cyc, o, 3); o = buf.writeUInt8(reg, o); o = buf.writeUInt8(val, o);
}
const z = zlib.deflateSync(buf, { level: 9 });
const lens = [...frameLen.values()]; const hist = {};
for (const l of lens) hist[l] = (hist[l] ?? 0) + 1;
const summary = `${frames} frames (VBL ${ANCHOR_VBL}..${lastVbl}), ${kept.length} writes, sync writes ${sync.length} (tune ${sync.filter((x) => x[3] === 0).length}, demo ${sync.filter((x) => x[3] === 1).length}), frame lengths ${JSON.stringify(Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 4))}`;
if (check) {
  const have = fs.existsSync(OUT) ? fs.readFileSync(OUT) : null;
  if (!have || !zlib.inflateSync(have).equals(buf)) { console.log(`FAIL  web/assets/music.bin.z is not what the trace says (${summary})`); process.exit(1); }
  console.log(`PASS  music.bin.z = the trace: ${summary}`); process.exit(0);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, z);
console.log(`wrote ${path.relative(process.cwd(), OUT)} (${z.length} bytes): ${summary}`);
