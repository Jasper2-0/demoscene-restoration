#!/usr/bin/env node
// Which clock does the Section 02 diagnostic actually want?
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/section02-probe.mjs [framesDir] [--limit=N]
// MODE        REPORT — prints scores under each clock choice and exits 0
//             whatever they are. It answers a question; it gates nothing.
// OBSERVABLE  exact RGB bytes, port canvas against the oracle's own frames,
//             rendered TWICE per instant: once feeding the absolute clock G,
//             once feeding the section-local clock T that the oracle recorded.
// UNITS       identical-pixel fraction and Pearson r over luma, per clock.
//
// WHY. FORMULAS.md separates G (absolute) from T = G - sectionBase, and the
// port collapses them: renderSimulcraDiagnostic derives ONE animationRow and
// feeds it to both the G-role thresholds S2-01..S2-07 and the T-role particle
// driver S2-P. Reading the code says the two roles exist; it does not say which
// one dominates the picture, and guessing would pick a clock by argument rather
// than by measurement.
//
// THE CADENCE PROBLEM DOES NOT APPLY HERE, and that is the point. The section
// base is frame-rate dependent (ADOPTION.md: 315.686 at a 1500 ms step, 307.264
// at 700 ms), so a LIVE port cannot reproduce it exactly. But the oracle RECORDS
// the showRows the original actually had at each dumped frame, so feeding that
// value back removes the uncertainty from the comparison entirely. What remains
// cadence-dependent is playback, not verification.
//
// LIMITATIONS  the Section 02 renderer is a provisional diagnostic (ADOPTION.md):
//             its grid approximates the x87 generator, its particle driver is
//             known wrong, and the order-10 inversion pass is absent. Low scores
//             here are expected and are the point -- this establishes WHERE the
//             port stands before any of that is fixed.
// STATUS      experimental
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFramesIndex } from './frames-index.mjs';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dirArg = process.argv.slice(2).find((a) => !a.startsWith('--'));
const dir = resolve(here, dirArg ?? 'oracle-s2');
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Number(limitArg.slice(8)) : Infinity;
const W = 320, H = 200, RPS = 18.551218804410908;

if (!existsSync(join(dir, 'frames.idx'))) {
  console.log(`skip: no golden frames in ${dir}`); process.exit(77);
}
const synchros = readFileSync(fromRepo('productions/zilog/work/unpacked/data/other/synchros'));
const golden = readFramesIndex(join(dir, 'frames.idx')).rows
  .map((r) => ({ ...r, cue: synchros[r.order * 100 + r.row] }))
  .filter((g) => g.order >= 5 && g.order < 14 && g.sectionBase > 0)
  .slice(0, LIMIT);
if (!golden.length) { console.log('skip: no section-02 frames'); process.exit(77); }

const tmp = mkdtempSync(join(tmpdir(), 'zilog-s2-'));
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
const luma = (r) => { const l = new Float64Array(W * H);
  for (let i = 0, p = 0; i < r.length; i += 3, p += 1) l[p] = 0.2126 * r[i] + 0.7152 * r[i + 1] + 0.0722 * r[i + 2];
  return l; };
const pearson = (a, b) => { let ma = 0, mb = 0;
  for (let i = 0; i < a.length; i += 1) { ma += a[i]; mb += b[i]; } ma /= a.length; mb /= b.length;
  let n = 0, da = 0, db = 0;
  for (let i = 0; i < a.length; i += 1) { const x = a[i] - ma, y = b[i] - mb; n += x * y; da += x * x; db += y * y; }
  return (da && db) ? n / Math.sqrt(da * db) : (da === db ? 1 : 0); };
const score = (ours, theirs) => {
  let id = 0, lit = 0;
  for (let i = 0; i < theirs.length; i += 3) {
    if (ours[i] === theirs[i] && ours[i + 1] === theirs[i + 1] && ours[i + 2] === theirs[i + 2]) id += 1;
    if (theirs[i] || theirs[i + 1] || theirs[i + 2]) lit += 1;
  }
  return { identical: id / (W * H), lit: lit / (W * H), r: pearson(luma(ours), luma(theirs)) };
};

/* With the two clocks separated, the open question is which one the GRID wants:
   S2-G1 is provisional and FORMULAS.md does not record its clock, so it is
   decided by measurement rather than by argument -- the same way the threshold
   question was settled. G is always fed to globalRow. */
const CLOCKS = [
  ['both collapsed to G (previous behaviour)', (g) => ({ animationRow: g.moduleSeconds * RPS })],
  ['G for thresholds, T for the driver + grid',
    (g) => ({ animationRow: g.showRows, globalRow: g.moduleSeconds * RPS })],
  // Bisecting the orders-10+ residual: the grid and the texture are ruled out
  // (FIXLOOP #5), so disable each remaining suspect in turn.
  ['no particles', (g) => ({ animationRow: g.showRows, globalRow: g.moduleSeconds * RPS,
    particles: false })],
  ['no inversion', (g) => ({ animationRow: g.showRows, globalRow: g.moduleSeconds * RPS,
    inversion: false })],
  ['neither', (g) => ({ animationRow: g.showRows, globalRow: g.moduleSeconds * RPS,
    particles: false, inversion: false })],
];
const results = new Map(CLOCKS.map(([name]) => [name, []]));
try {
  await withPage({ root: 'productions/zilog', path: '/web/index.html', query: 'frame=1',
    width: W, height: H }, async ({ page }) => {
    await page.waitForFunction('window.__zilogReady === true', { timeout: 60_000 });
    for (const g of golden) {
      const theirs = bgraToRgb(readFileSync(join(dir, `f${String(g.frame).padStart(6, '0')}.bgra`)));
      for (const [name, pick] of CLOCKS) {
        const png = await page.evaluate(async (effectRow, opts, cue) => {
          await window.__zilog.simulcra(effectRow, { ...opts, cue });
          return document.querySelector('#screen').toDataURL('image/png');
        }, g.effectRow, pick(g), g.cue);
        results.get(name).push({ ...g, ...score(pngToRgb(Buffer.from(png.split(',')[1], 'base64')), theirs) });
      }
    }
  });
} finally { rmSync(tmp, { recursive: true, force: true }); }

const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
console.log(`${golden.length} section-02 frame(s), each rendered under both clocks\n`);
for (const [name, rows] of results) {
  const lit = rows.filter((r) => r.lit >= 0.01);
  // Split at order 10: the warped framebuffer inversion (S2-05..S2-11) only
  // runs above it, so mixing the two halves hides whether that pass is right.
  const below = lit.filter((r) => r.order <= 9);
  const above = lit.filter((r) => r.order > 9);
  // Above order 10, zControl selects entirely different z branches: positive
  // writes trunc(zControl*65536) so the sampled z byte is nonzero (the MIXED
  // branch), while negative leaves z at 0 and every cell takes the ALL-ZERO
  // branch, mask = ~sourceByte. Splitting them says which branch is wrong.
  const zPos = above.filter((r) => (r.moduleSeconds * RPS) < 676.8);
  const zNeg = above.filter((r) => (r.moduleSeconds * RPS) >= 676.8);
  const line = (label, xs) => xs.length
    ? `    ${label.padEnd(22)} ${String(xs.length).padStart(2)} frames   identical `
      + `${(med(xs.map((r) => r.identical)) * 100).toFixed(2)}%   r ${med(xs.map((r) => r.r)).toFixed(4)}`
    : `    ${label.padEnd(22)}  0 frames`;
  console.log(`  ${name}`);
  console.log(line('all lit', lit));
  console.log(line('orders 5-9', below));
  console.log(line('orders 10+ (inversion)', above));
  console.log(line('  10+, zControl > 0', zPos));
  console.log(line('  10+, zControl <= 0', zNeg));
}
console.log('\n  (the Section 02 renderer is still partly provisional — low is expected.');
console.log('   Split at order 10 because the inversion pass only runs above it, and');
console.log('   compare configurations rather than reading any single row as a verdict.)');
