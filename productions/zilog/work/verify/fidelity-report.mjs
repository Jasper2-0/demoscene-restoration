#!/usr/bin/env node
// Score the Canvas port against the ORIGINAL's own framebuffer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/fidelity-report.mjs [framesDir] [--limit=N]
// MODE        REPORT — prints per-frame and aggregate scores and exits 0 even
//             when they are bad, because differences are its output. It is NOT
//             a gate and must never be placed behind `&&` as though it were
//             (METHOD.md, "check and verify are reserved for programs that can
//             fail on the property they name"). It becomes a CHECK only once a
//             threshold has been MEASURED rather than guessed.
// OBSERVABLE  exact RGB bytes: the port's 320x200 canvas against
//             work/verify/oracle/f*.bgra recorded by the oracle, paired by the
//             module position in frames.idx.
// UNITS       identical-pixel FRACTION first, Pearson r over luma second, and
//             the maximum per-channel delta. For a software rasterizer the
//             fraction is the headline: state-of-mind's fidelity-check.mjs
//             records that "a port that only resembles the oracle scores high r
//             but low identical fraction", and r alone would hide exactly the
//             integer errors this port is being held to.
//
// PAIRING  every golden frame is driven from ITS OWN recorded (effectRow, ms),
//          never from an index or a nominal step, so a dropped or reordered
//          frame cannot silently shift the comparison.
//
// LIMITATIONS  Section 01 only, and only approximately. The port has no
//          sectionBase (ADOPTION.md), so T and G are both fed
//          ms*0.001*18.551218804410908 here; that is right only while the base
//          is still zero, which is why this is scoped to section 01 and why the
//          rebase must land before any of this is extended.
// STATUS      experimental
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFramesIndex } from './frames-index.mjs';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, process.argv.find((a) => !a.startsWith('--') && a.endsWith('oracle')) ?? 'oracle');
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Number(limitArg.slice(8)) : Infinity;
const jsonArg = process.argv.find((a) => a.startsWith('--json='));
const W = 320, H = 200, ROWS_PER_SECOND = 18.551218804410908;

let idx;
try { idx = readFileSync(join(dir, 'frames.idx'), 'utf8'); }
catch { console.log(`skip: no golden frames in ${dir} — run work/oracle/record-frames.sh`); process.exit(77); }

/* The cue is what the demo itself reads from other/synchros at order*100+row
   (clock-sites.json). Without it the port renders no cue text and no horizontal
   blur, and every cue-bearing frame scores as a defect that is really a missing
   argument. */
const synchros = readFileSync(fromRepo('productions/zilog/work/unpacked/data/other/synchros'));
const nbvbls = readFileSync(fromRepo('productions/zilog/work/unpacked/data/other/nbvbls'));

const golden = readFramesIndex(join(dir, 'frames.idx')).rows
  .map((r) => ({ ...r, cue: synchros[r.order * 100 + r.row],
                 frameStep: nbvbls[r.order * 100 + r.row] }))
  .filter((g) => g.order < 5)              // section 01 only
  .slice(0, LIMIT);
if (!golden.length) { console.log('skip: no section-01 frames in the golden set'); process.exit(77); }

const tmp = mkdtempSync(join(tmpdir(), 'zilog-fid-'));
const pngToRgb = (png) => {
  const p = join(tmp, 'p.png');
  writeFileSync(p, png);
  return execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1 << 28 });
};
/* The dump is 0x00RRGGBB little-endian: B,G,R,pad. The pad is NOT alpha. */
const bgraToRgb = (buf) => {
  const out = Buffer.allocUnsafe(W * H * 3);
  for (let i = 0, o = 0; i < W * H * 4; i += 4, o += 3) {
    out[o] = buf[i + 2]; out[o + 1] = buf[i + 1]; out[o + 2] = buf[i];
  }
  return out;
};
const lumaOf = (rgb) => {
  const l = new Float64Array(W * H);
  for (let i = 0, p = 0; i < rgb.length; i += 3, p += 1) {
    l[p] = 0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2];
  }
  return l;
};
const pearson = (a, b) => {
  let ma = 0, mb = 0;
  for (let i = 0; i < a.length; i += 1) { ma += a[i]; mb += b[i]; }
  ma /= a.length; mb /= b.length;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < a.length; i += 1) {
    const x = a[i] - ma, y = b[i] - mb;
    num += x * y; da += x * x; db += y * y;
  }
  return (da && db) ? num / Math.sqrt(da * db) : (da === db ? 1 : 0);
};

const rows = [];
try {
  await withPage({ root: 'productions/zilog', path: '/web/index.html', query: 'frame=1',
    width: W, height: H }, async ({ page }) => {
    await page.waitForFunction('window.__zilogReady === true', { timeout: 60_000 });
    for (const g of golden) {
      // Feed the ORIGINAL's own recorded clocks, not a value re-derived from a
      // millisecond column: showRows IS T and moduleSeconds*18.5512 IS G, both
      // read straight out of the demo at that frame. Re-deriving them from `ms`
      // is what broke when the index gained a second millisecond column.
      const animationRow = g.showRows;
      const globalRow = g.moduleSeconds * ROWS_PER_SECOND;
      const png = await page.evaluate(async (effectRow, ar, gr, cue) => {
        await window.__zilog.opening(effectRow, { animationRow: ar, globalRow: gr, cue });
        return document.querySelector('#screen').toDataURL('image/png');
      }, g.effectRow, animationRow, globalRow, g.cue);
      const ours = pngToRgb(Buffer.from(png.split(',')[1], 'base64'));
      /* --sabotage-shift pairs each port frame with the NEXT golden one, which
         is the check's proof that the pairing is load-bearing. */
      const pairFrame = process.argv.includes('--sabotage-shift')
        ? (golden[golden.indexOf(g) + 1] ?? g).frame : g.frame;
      const theirs = bgraToRgb(readFileSync(join(dir, `f${String(pairFrame).padStart(6, '0')}.bgra`)));
      let identical = 0, maxDelta = 0;
      for (let i = 0; i < theirs.length; i += 3) {
        const d0 = Math.abs(ours[i] - theirs[i]);
        const d1 = Math.abs(ours[i + 1] - theirs[i + 1]);
        const d2 = Math.abs(ours[i + 2] - theirs[i + 2]);
        if (!d0 && !d1 && !d2) identical += 1;
        const m = Math.max(d0, d1, d2);
        if (m > maxDelta) maxDelta = m;
      }
      // A black frame matches a black frame perfectly and means nothing. The
      // show opens dark, so report how much of the ORACLE frame is lit and
      // treat a match on an empty frame as the non-result it is.
      let lit = 0;
      for (let i = 0; i < theirs.length; i += 3) {
        if (theirs[i] || theirs[i + 1] || theirs[i + 2]) lit += 1;
      }
      rows.push({ ...g, identical: identical / (W * H), maxDelta, lit: lit / (W * H),
        r: pearson(lumaOf(ours), lumaOf(theirs)) });
    }
  });
} finally { rmSync(tmp, { recursive: true, force: true }); }

console.log(`${rows.length} section-01 frame(s) against the original's own framebuffer\n`);
console.log('  frame     ms  order  row  effectRow  cue   lit%   identical%      r   maxDelta');
for (const t of rows) {
  console.log(`  ${String(t.frame).padStart(5)}  ${String(t.ms).padStart(5)}`
    + `  ${String(t.order).padStart(5)}  ${String(t.row).padStart(3)}`
    + `  ${String(t.effectRow).padStart(9)}  ${String(t.cue).padStart(3)}  ${(t.lit * 100).toFixed(1).padStart(5)}`
    + `  ${(t.identical * 100).toFixed(2).padStart(10)}`
    + `  ${t.r.toFixed(4).padStart(7)}  ${String(t.maxDelta).padStart(8)}`);
}
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const lit = rows.filter((r) => r.lit >= 0.01);
console.log(`\n  ALL ${rows.length} frames      median identical ${(med(rows.map((r) => r.identical)) * 100).toFixed(2)}%`
  + `   median r ${med(rows.map((r) => r.r)).toFixed(4)}`);
if (lit.length) {
  console.log(`  ${lit.length} frames with >=1% lit   median identical `
    + `${(med(lit.map((r) => r.identical)) * 100).toFixed(2)}%   median r `
    + `${med(lit.map((r) => r.r)).toFixed(4)}   worst maxDelta `
    + `${Math.max(...lit.map((r) => r.maxDelta))}`);
  console.log('  ^ this is the line that means something; the other includes blank frames');
  const c0 = lit.filter((r) => r.cue === 0);
  const cN = lit.filter((r) => r.cue !== 0);
  if (c0.length) console.log(`  cue 0 (${c0.length} frames)      median identical `
    + `${(med(c0.map((r) => r.identical)) * 100).toFixed(2)}%   median r ${med(c0.map((r) => r.r)).toFixed(4)}`);
  if (cN.length) console.log(`  cue 1/2/3 (${cN.length} frames)  median identical `
    + `${(med(cN.map((r) => r.identical)) * 100).toFixed(2)}%   median r ${med(cN.map((r) => r.r)).toFixed(4)}`);
  if (jsonArg) {
    writeFileSync(jsonArg.slice(7), `${JSON.stringify({
      frames: rows.length,
      litFrames: lit.length,
      cue0Frames: c0.length,
      cue0MedianIdentical: c0.length ? med(c0.map((r) => r.identical)) : null,
      cue0MedianR: c0.length ? med(c0.map((r) => r.r)) : null,
      cueNMedianIdentical: cN.length ? med(cN.map((r) => r.identical)) : null,
      rows,
    }, null, 2)}\n`);
  }
} else {
  console.log('  NO frame is >=1% lit — this comparison proves nothing yet');
}
