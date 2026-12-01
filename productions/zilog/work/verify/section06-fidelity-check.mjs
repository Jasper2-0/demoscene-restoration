#!/usr/bin/env node
// Section 06 must stay close to the original's own framebuffer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/section06-fidelity-check.mjs
// MODE        CHECK — exits 1 when the median identical-pixel fraction over LIT
//             section-06 frames falls below the measured floor, or when too few
//             frames qualify to mean anything. 77 without a golden set.
//             The deformer adoption improved the measured median from 50.15%
//             to 96.92%. The floor guards that improvement; the section still
//             omits its frame-intensity accumulator and has pixel differences.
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
// FALSE FINDING PREVENTED  a plausible frame around the wrong geometry, or an
//             exit driven by E rather than G. The native deformer and centerY
//             ramp are now adopted; each sample receives its recorded T/G/E.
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
import { createHash } from 'node:crypto';

// EVIDENCE-TEST: zilog.s06.deformer [PROVEN]
const CHECK_NAME = 'Zilog Section 06 framebuffer comparison';

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, 'oracle-s6');
const sab = process.env.ZILOG_S6_FIDELITY_SABOTAGE ?? '';
if (!['', 'shift', 'floor', 'clock'].includes(sab)) throw new Error(`unknown sabotage mode: ${sab}`);
const W = 320, H = 200, RPS = 18.551218804410908;
// MEASURED after the deformer/exit adoption over the same 34 lit frames. The
// six-decimal printed clocks and absent intensity accumulator remain limits.
const FLOOR = sab === 'floor' ? 0.999 : Number(process.env.ZILOG_S6_FLOOR ?? '0.96');
const MIN_FRAMES = Number(process.env.ZILOG_S6_MIN_FRAMES ?? '12');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const reportPath = resolve(here, '../re/s06-fidelity-evidence.json');

if (!existsSync(join(dir, 'frames.idx'))) {
  console.log('skip: no golden set — run productions/zilog/work/oracle/record-frames.sh '
    + 'productions/zilog/work/verify/oracle-s6 400 1 36 94900 108900');
  process.exit(77);
}
const golden = readFramesIndex(join(dir, 'frames.idx')).rows
  .filter((g) => g.order >= 27 && g.order < 31);
if (!golden.length) { console.log('skip: no section-06 frames'); process.exit(77); }
const recorded = process.argv.includes('--write-report') ? null : JSON.parse(readFileSync(reportPath));
if (recorded && sha256(readFileSync(join(dir, 'frames.idx'))) !== recorded.goldenIndexSha256) {
  throw new Error('Section 06 golden index differs from the measured evidence');
}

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
      const png = await page.evaluate(async ({ row, globalRow, effectRow }) => {
        await window.__zilog.section06(row, { globalRow, effectRow });
        return document.querySelector('#screen').toDataURL('image/png');
      }, { row: localRow, globalRow: g.showRows + g.sectionBase, effectRow: g.effectRow });
      const pair = sab === 'shift' ? (golden[i + 1] ?? g) : g;
      const native = readFileSync(join(dir, `f${String(pair.frame).padStart(6, '0')}.bgra`));
      if (recorded && sha256(native) !== recorded.rows.find(r => r.frame === pair.frame)?.nativeSha256) {
        throw new Error(`Section 06 golden frame ${pair.frame} differs from the measured evidence`);
      }
      const theirs = bgraToRgb(native);
      const ours = pngToRgb(Buffer.from(png.split(',')[1], 'base64'));
      let id = 0, lit = 0;
      for (let k = 0; k < theirs.length; k += 3) {
        if (ours[k] === theirs[k] && ours[k + 1] === theirs[k + 1] && ours[k + 2] === theirs[k + 2]) id += 1;
        if (theirs[k] || theirs[k + 1] || theirs[k + 2]) lit += 1;
      }
      rows.push({ frame: g.frame, order: g.order, effectRow: g.effectRow,
        T: localRow, G: g.showRows + g.sectionBase,
        identical: id / (W * H), lit: lit / (W * H),
        nativeSha256: sha256(native), portRgbSha256: sha256(ours) });
    }
  });
} finally { rmSync(tmp, { recursive: true, force: true }); }

const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const lit = rows.filter((r) => r.lit >= 0.01);
const value = lit.length ? med(lit.map((r) => r.identical)) : 0;
console.log(`${CHECK_NAME}: ${lit.length} lit frames, median identical ${(value * 100).toFixed(2)}%`);
if (process.argv.includes('--write-report')) {
  if (sab) throw new Error('a sabotaged run cannot replace the measured report');
  writeFileSync(reportPath, JSON.stringify({
    schema: 'zilog-section06-fidelity/1',
    producer: 'productions/zilog/work/verify/section06-fidelity-check.mjs',
    command: ['node', 'productions/zilog/work/verify/section06-fidelity-check.mjs', '--write-report'],
    goldenIndexSha256: sha256(readFileSync(join(dir, 'frames.idx'))),
    baselineMedianIdentical: 0.5015, medianIdentical: value, litFrames: lit.length, floor: FLOOR,
    limitations: ['Frame intensity remains at its entry value.',
      'Golden T and G are printed to six decimals.',
      'The first recorded order-27 frame still belongs to the outgoing section.'],
    rows,
  }, null, 2) + '\n');
}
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
    + '— remaining differences are recorded in ADOPTION.md');
}
process.exit(failed);
