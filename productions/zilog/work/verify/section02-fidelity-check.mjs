#!/usr/bin/env node
// Section 02 must stay bit-close to the original's own framebuffer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/section02-fidelity-check.mjs
// MODE        CHECK — exits 1 when the median identical-pixel fraction over LIT
//             section-02 frames falls below the measured floor, or when too few
//             frames qualify to mean anything. 77 without a golden set.
// OBSERVABLE  exact RGB bytes: the port's canvas against
//             work/verify/oracle-s2/f*.bgra, paired by the module position each
//             golden frame recorded.
// UNITS       fraction of byte-identical pixels, per frame, median over frames.
//
// WHY THIS FLOOR. It is MEASURED: 2026-08-30, after S2-G2 was recovered against
// the original's own grid, the median over 44 lit frames was 0.9915 — and
// identical above AND below order 10, which is the point. Section 02 spent most
// of today between 0.02 and 0.65 while every instruction-level gate stayed
// green, so this is the gate that would have noticed.
//
// UNLIKE SECTION 01 THIS IS NOT CUE-SPLIT. Section 01 has to exclude cue 2/3
// because its horizontal blur span is frame-rate dependent and a sampled
// comparison cannot reconstruct it. Section 02 has no such state: every
// consumer here is a pure function of (effectRow, T, G), so all lit frames
// count and none are excluded.
//
// PAIRING AND COVERAGE  every golden frame is driven from ITS OWN recorded
//             showRows (T) and moduleSeconds (G), never from a value re-derived
//             from wall time — those differ by 5.3% (work/re/NOTES.md). The
//             qualifying frame count is asserted, so a run that compared two
//             frames cannot pass.
// VALIDATION  ZILOG_S2_FIDELITY_SABOTAGE=shift pairs each port frame with the
//             NEXT golden one; =floor raises the floor above the measured value;
//             =clock feeds G where T belongs, which is the specific error that
//             collapsed this section to 0.04% earlier today. Each must exit 1.
// FALSE FINDING PREVENTED  a Section 02 change that quietly stops matching the
//             executable. Everything recovered today — the z scale, S2-P's two
//             defects, S2-G2's rowCos1 and D — was invisible to the thirteen
//             gates that were already green.
// LIMITATIONS  the golden set is not committed; it is reproducible from
//             work/oracle/record-frames.sh and this exits 77 without it.
// STATUS      active
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFramesIndex } from './frames-index.mjs';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, 'oracle-s2');
const sab = process.env.ZILOG_S2_FIDELITY_SABOTAGE ?? '';
const W = 320, H = 200, RPS = 18.551218804410908;
const FLOOR = sab === 'floor' ? 0.999 : 0.985;   // measured 0.9915 on 2026-08-30
const MIN_FRAMES = 20;

if (!existsSync(join(dir, 'frames.idx'))) {
  console.log('skip: no golden set — run productions/zilog/work/oracle/record-frames.sh '
    + 'productions/zilog/work/verify/oracle-s2 700 1 70');
  process.exit(77);
}
const synchros = readFileSync(fromRepo('productions/zilog/work/unpacked/data/other/synchros'));
const golden = readFramesIndex(join(dir, 'frames.idx')).rows
  .map((r) => ({ ...r, cue: synchros[r.order * 100 + r.row] }))
  .filter((g) => g.order >= 5 && g.order < 14 && g.sectionBase > 0);
if (!golden.length) { console.log('skip: no section-02 frames'); process.exit(77); }

const tmp = mkdtempSync(join(tmpdir(), 'zilog-s2-fid-'));
const pngToRgb = (png) => {
  const p = join(tmp, 'p.png'); writeFileSync(p, png);
  return execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1 << 28 });
};
const bgraToRgb = (b) => {
  const o = Buffer.allocUnsafe(W * H * 3);
  for (let i = 0, k = 0; i < W * H * 4; i += 4, k += 3) { o[k] = b[i + 2]; o[k + 1] = b[i + 1]; o[k + 2] = b[i]; }
  return o;
};

const rows = [];
try {
  await withPage({ root: 'productions/zilog', path: '/web/index.html', query: 'frame=1',
    width: W, height: H }, async ({ page }) => {
    await page.waitForFunction('window.__zilogReady === true', { timeout: 60_000 });
    for (let i = 0; i < golden.length; i += 1) {
      const g = golden[i];
      const png = await page.evaluate(async (effectRow, ar, gr, cue) => {
        await window.__zilog.simulcra(effectRow, { animationRow: ar, globalRow: gr, cue });
        return document.querySelector('#screen').toDataURL('image/png');
      }, g.effectRow, sab === 'clock' ? g.moduleSeconds * RPS : g.showRows,
         g.moduleSeconds * RPS, g.cue);
      const pair = sab === 'shift' ? (golden[i + 1] ?? g) : g;
      const theirs = bgraToRgb(readFileSync(join(dir, `f${String(pair.frame).padStart(6, '0')}.bgra`)));
      const ours = pngToRgb(Buffer.from(png.split(',')[1], 'base64'));
      let id = 0, lit = 0;
      for (let k = 0; k < theirs.length; k += 3) {
        if (ours[k] === theirs[k] && ours[k + 1] === theirs[k + 1] && ours[k + 2] === theirs[k + 2]) id += 1;
        if (theirs[k] || theirs[k + 1] || theirs[k + 2]) lit += 1;
      }
      rows.push({ identical: id / (W * H), lit: lit / (W * H), order: g.order });
    }
  });
} finally { rmSync(tmp, { recursive: true, force: true }); }

const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const lit = rows.filter((r) => r.lit >= 0.01);
const value = lit.length ? med(lit.map((r) => r.identical)) : 0;
console.log(`lit section-02 frames: ${lit.length}  median identical: ${(value * 100).toFixed(2)}%`);
let failed = 0;
if (lit.length < MIN_FRAMES) {
  console.error(`FAIL  only ${lit.length} qualifying frame(s); need at least ${MIN_FRAMES}`);
  failed = 1;
}
if (!(value >= FLOOR)) {
  console.error(`FAIL  median identical ${(value * 100).toFixed(2)}% is below the measured floor `
    + `${(FLOOR * 100).toFixed(2)}%`);
  failed = 1;
}
if (!failed) console.log(`PASS  section 02 holds at or above the measured floor ${(FLOOR * 100).toFixed(2)}%`);
process.exit(failed);
