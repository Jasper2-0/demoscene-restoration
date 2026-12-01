#!/usr/bin/env node
// Section 03 against the original's own framebuffer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/section03-fidelity-check.mjs
// MODE        CHECK — exits 1 when the median identical-pixel fraction over LIT
//             section-03 frames falls below the measured floor, or when too few
//             frames qualify to mean anything. 77 without a golden set.
//             ITS FLOOR GUARDS A PARTIAL SECTION. Ported: the generated ring
//             mesh, mesh B's sph1024 point cloud, the centre glow and the four
//             axis lines through it. Absent by design: mesh A (b2.mob) with its
//             two unrecovered face passes FUN_0040c2a6 / FUN_0040c40c, and the
//             cue-1 jp09.gfx overlay — the composite body is recovered under
//             zilog.overlay but is not wired into this section. A PASS here
//             means "no worse", never "right".
// OBSERVABLE  exact RGB bytes: the port's canvas against
//             work/verify/oracle-sections/f*.bgra, paired by the module position
//             each golden frame recorded.
// UNITS       fraction of byte-identical pixels, per frame, median over frames.
//
// TWO CLOCKS, AND THE GOLDEN SET CARRIES BOTH. S3-R03/R04 drive the deformer and
// the camera from T, the SECTION-LOCAL row, while S3-R02's 848..1181 mask window
// is on the ABSOLUTE clock G. frames.idx records showRows (T) and sectionBase
// separately, so each frame is driven from its own pair and G is reconstructed
// as showRows + sectionBase rather than assumed.
//
// PAIRING AND COVERAGE  every golden frame in orders 14-18 whose recorded
//             sectionBase is section 03's own is compared. Frames still carrying
//             the PREVIOUS section's base are dropped and counted: the original
//             rebases on whichever frame first crosses the boundary, so the
//             first frame at order 14 can still be a section-02 frame, and
//             scoring it here would compare section 03's renderer against
//             section 02's pixels.
// VALIDATION  ZILOG_S3_FIDELITY_SABOTAGE=shift pairs each port frame with the
//             NEXT golden one; =floor raises the floor above the measured value;
//             =clock feeds G where the section-local T belongs, which moves the
//             camera by a whole section. Each must exit 1.
// FALSE FINDING PREVENTED  a section 03 whose ring mesh is plausible but whose
//             centre, deformation phase or projection is wrong. Every
//             instruction-level fact below it is separately gated and all of
//             them were green before any of this rendered a pixel.
// LIMITATIONS  the golden set is not committed; it is reproducible from
//             work/oracle/record-frames.sh and this exits 77 without it. The
//             score is bounded well below 1 by the unported passes, so it is a
//             floor against regression, not a target.
// STATUS      active
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFramesIndex } from './frames-index.mjs';
import { withPage } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, 'oracle-sections');
const sab = process.env.ZILOG_S3_FIDELITY_SABOTAGE ?? '';
const W = 320, H = 200;
// MEASURED 2026-08-31 against work/verify/oracle-sections: median 0.8618 over 26
// lit frames, raised from 0.5538 in the commit that landed the centre glow, the
// cross, and the CORRECTION to which table the sprites sample. THIS FLOOR IS
// NOT AN ADOPTION: mesh A and its two face passes FUN_0040c2a6 / FUN_0040c40c
// are still absent, and so is the cue-1 overlay. It is raised in the commit that
// lands the next pass, never by loosening it.
//
// For scale, against the same frames: spot.gfx alone scores 52.02%, the ring
// mesh takes it to 54.32%, the point cloud to 55.38%, and the glow and cross to
// 86.18%. The last step is that big because it carried a fix -- the sprites
// sample FUN_00404b80's radial table, not FUN_00404ee0's separable one, and with
// the wrong table this same code scored 52.81%.
const FLOOR = sab === 'floor' ? 0.999 : Number(process.env.ZILOG_S3_FLOOR ?? '0.85');
const MIN_FRAMES = Number(process.env.ZILOG_S3_MIN_FRAMES ?? '12');

if (!existsSync(join(dir, 'frames.idx'))) {
  console.log('skip: no golden set — run productions/zilog/work/oracle/record-frames.sh '
    + 'productions/zilog/work/verify/oracle-sections');
  process.exit(77);
}
const inSection = readFramesIndex(join(dir, 'frames.idx')).rows
  .filter((g) => g.order >= 14 && g.order < 19);
if (!inSection.length) { console.log('skip: no section-03 frames'); process.exit(77); }

// The section base is whatever most of these frames recorded; anything else is a
// frame the original drew with the previous section's state.
const baseCounts = new Map();
for (const g of inSection) baseCounts.set(g.sectionBase, (baseCounts.get(g.sectionBase) ?? 0) + 1);
const sectionBase = [...baseCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
const golden = inSection.filter((g) => g.sectionBase === sectionBase);
const dropped = inSection.length - golden.length;
console.log(`section-03 golden frames: ${golden.length} at sectionBase ${sectionBase.toFixed(6)}`
  + `${dropped ? `, ${dropped} dropped as previous-section frames` : ''}`);

const tmp = mkdtempSync(join(tmpdir(), 'zilog-s3-fid-'));
const pngToRgb = (png) => {
  const p = join(tmp, 'p.png'); writeFileSync(p, png);
  return execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1 << 28 });
};
// The high byte is PADDING, not alpha, and the demo leaves it zero.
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
      const globalRow = g.showRows + g.sectionBase;
      const localRow = sab === 'clock' ? globalRow : g.showRows;
      const png = await page.evaluate(async ([row, global, order, trackerRow]) => {
        const { cue } = window.__zilog.syncAt(order, trackerRow);
        await window.__zilog.section03(row, { globalRow: global, cue });
        return document.querySelector('#screen').toDataURL('image/png');
      }, [localRow, globalRow, g.order, g.row]);
      const pair = sab === 'shift' ? (golden[i + 1] ?? g) : g;
      const theirs = bgraToRgb(readFileSync(join(dir, `f${String(pair.frame).padStart(6, '0')}.bgra`)));
      const ours = pngToRgb(Buffer.from(png.split(',')[1], 'base64'));
      let id = 0, lit = 0;
      for (let k = 0; k < theirs.length; k += 3) {
        if (ours[k] === theirs[k] && ours[k + 1] === theirs[k + 1] && ours[k + 2] === theirs[k + 2]) id += 1;
        if (theirs[k] || theirs[k + 1] || theirs[k + 2]) lit += 1;
      }
      rows.push({ identical: id / (W * H), lit: lit / (W * H), order: g.order, frame: g.frame });
    }
  });
} finally { rmSync(tmp, { recursive: true, force: true }); }

const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const lit = rows.filter((r) => r.lit >= 0.01);
const value = lit.length ? med(lit.map((r) => r.identical)) : 0;
for (const r of rows) {
  console.log(`  f${String(r.frame).padStart(6, '0')} order ${r.order}  `
    + `lit ${(r.lit * 100).toFixed(1)}%  identical ${(r.identical * 100).toFixed(2)}%`);
}
console.log(`lit section-03 frames: ${lit.length}  median identical: ${(value * 100).toFixed(2)}%`);
if (!FLOOR) {
  console.log('REPORT ONLY: no floor set. Measure first, then pin ZILOG_S3_FLOOR into this file.');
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
  console.log(`PASS  section 03 has not regressed below ${(FLOOR * 100).toFixed(2)}% `
    + '— NOT an adoption: mesh A and its two face passes are still unported');
}
process.exit(failed);
