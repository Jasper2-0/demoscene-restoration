#!/usr/bin/env node
// Section 06 must stay close to the original's own framebuffer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/section06-fidelity-check.mjs
// MODE        CHECK — exits 1 when the median identical-pixel fraction over LIT
//             section-06 frames falls below the measured floor, or when too few
//             frames qualify to mean anything. 77 without a golden set.
//             ITS FLOOR GUARDS A BROKEN SECTION. Section 06 is measured at 50.15%
//             against the original's own framebuffer where sections 01 and 02
//             reach 99.68% and 99.15%. A PASS here means "no worse", not "right".
// OBSERVABLE  exact RGB bytes: the port's canvas against
//             work/verify/oracle-s6/f*.bgra, paired by the module position each
//             golden frame recorded.
// UNITS       fraction of byte-identical pixels, per frame, median over frames.
//
// WHY THIS SECTION HAS A GATE AT ALL. Every instruction-level fact about section
// 06 is gated (render-modes, line-primitive, section06-evidence) and all of them
// were green while the section rendered nothing whatsoever. Only a comparison
// against the original's own pixels can say whether it is RIGHT, as opposed to
// merely present — which is exactly what section 02 demonstrated when it sat
// between 0.02 and 0.65 with thirteen green gates above it.
//
// IT IS DRIVEN BY THE SECTION-LOCAL ROW. Section 06's camera is three sines of
// T, the row REBASED at the section boundary, so each golden frame is driven
// from its own recorded showRows and never from wall time or from the global
// row: those differ from T by 5.3% and by a whole section respectively.
//
// PAIRING AND COVERAGE  every golden frame in orders 27-31 is compared, and the
//             qualifying frame count is asserted so a run that compared two
//             frames cannot pass.
// VALIDATION  ZILOG_S6_FIDELITY_SABOTAGE=shift pairs each port frame with the
//             NEXT golden one; =floor raises the floor above the measured value;
//             =clock feeds the GLOBAL row where the section-local one belongs,
//             which moves the camera by a whole section. Each must exit 1.
// FALSE FINDING PREVENTED  a section 06 that draws a plausible frame around the
//             wrong projection. The 100.0 - v*v centerY term at 0x00402fd1 is now
//             recovered, ramp and all (FORMULAS S6-03, zilog.s06.accumulate), and
//             is still deliberately NOT applied in the port; this is the
//             instrument that can say whether that omission matters.
// LIMITATIONS  the golden set is not committed; it is reproducible from
//             work/oracle/record-frames.sh and this exits 77 without it.
// STATUS      active
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFramesIndex } from './frames-index.mjs';
import { withPage } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, 'oracle-s6');
const sab = process.env.ZILOG_S6_FIDELITY_SABOTAGE ?? '';
const W = 320, H = 200, RPS = 18.551218804410908;
// MEASURED 2026-08-30 against work/verify/oracle-s6: median 0.5015 over 34 lit
// frames. THIS FLOOR IS NOT AN ADOPTION. Section 06 is KNOWN WRONG -- the sweep
// scores it at r 0.435 and the defect is named in PIPELINE.md -- and half the
// frame matching is the background, not the mesh. The floor exists so the broken
// state cannot silently get worse while the defect is open; it is raised to a
// real one in the commit that fixes the mesh, never by loosening it.
//
// WHICH DEFECT, since this note used to point at the wrong one. It is NOT that
// the mode-0 transform accumulates rotations frame over frame: that reading is
// REFUTED, statically and by a runtime intervention (zilog.s06.accumulate, gate
// s06-accumulate-evidence -- FUN_0040a6e5 regenerates the destination array
// before every transform, and poisoning it changes nothing downstream). It is
// that same routine's ARITHMETIC, which is unrecovered: section 06 calls it at
// 0x00403030 every frame and the port does not implement it, so the port rotates
// pristine mob points where the original rotates deformed ones. This median does
// not move until that lands, and neither does the floor.
const FLOOR = sab === 'floor' ? 0.999 : Number(process.env.ZILOG_S6_FLOOR ?? '0.49');
const MIN_FRAMES = Number(process.env.ZILOG_S6_MIN_FRAMES ?? '12');

if (!existsSync(join(dir, 'frames.idx'))) {
  console.log('skip: no golden set — run productions/zilog/work/oracle/record-frames.sh '
    + 'productions/zilog/work/verify/oracle-s6 400 1 36 94900 108900');
  process.exit(77);
}
const golden = readFramesIndex(join(dir, 'frames.idx')).rows
  .filter((g) => g.order >= 27 && g.order < 31);
if (!golden.length) { console.log('skip: no section-06 frames'); process.exit(77); }

const tmp = mkdtempSync(join(tmpdir(), 'zilog-s6-fid-'));
const pngToRgb = (png) => {
  const p = join(tmp, 'p.png'); writeFileSync(p, png);
  return execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1 << 28 });
};
// The high byte is PADDING, not alpha, and the demo leaves it zero: decode bgr0
// or every pixel reads transparent and the frame looks blank.
const bgraToRgb = (b) => {
  const o = Buffer.allocUnsafe(W * H * 3);
  for (let i = 0, k = 0; i < W * H * 4; i += 4, k += 3) {
    o[k] = b[i + 2]; o[k + 1] = b[i + 1]; o[k + 2] = b[i];
  }
  return o;
};

const rows = [];
try {
  await withPage({ root: 'productions/zilog', path: '/web/index.html', query: 'frame=1',
    width: W, height: H }, async ({ page }) => {
    await page.waitForFunction('window.__zilogReady === true', { timeout: 60_000 });
    for (let i = 0; i < golden.length; i += 1) {
      const g = golden[i];
      const localRow = sab === 'clock' ? g.moduleSeconds * RPS : g.showRows;
      const png = await page.evaluate(async (row) => {
        await window.__zilog.section06(row);
        return document.querySelector('#screen').toDataURL('image/png');
      }, localRow);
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
console.log(`lit section-06 frames: ${lit.length}  median identical: ${(value * 100).toFixed(2)}%`);
if (!FLOOR) {
  console.log('REPORT ONLY: no floor set. Measure first, then pin ZILOG_S6_FLOOR into this file.');
  process.exit(0);
}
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
if (!failed) {
  console.log(`PASS  section 06 has not regressed below ${(FLOOR * 100).toFixed(2)}% `
    + '— NOT an adoption: this section is known wrong (see PIPELINE.md)');
}
process.exit(failed);
