// wine-sweep.mjs — score the port against WINE-RENDERED ORIGINAL FRAMES.
//
//   node tools/inspect/wine-sweep.mjs energia --tag=baseline
//   node tools/inspect/wine-sweep.mjs energia --tag=baseline --parts=opening_logo_412750
//   node tools/inspect/wine-sweep.mjs energia --tag=baseline --samples-per-part=3
//
// MODE:       REPORT — writes run-wine-<tag>.json and prints the ranking; exits
//             non-zero only when the run could not be carried out.
// OBSERVABLE: correlation/RMSE between the port's canvas and glretrace
//             snapshots of the ORIGINAL under Wine/llvmpipe (frame-at.sh),
//             per part, at sample times chosen strictly INSIDE each clip.
// UNITS:      SHOW seconds end to end — both sides render the same show
//             instant; there is no capture cadence and no alignment offset in
//             this instrument at all. That is its whole point.
// COVERAGE:   every part the adapter schedules (or --parts=), N samples each
//             (default 3), placed strictly inside (start, end) — the 0x40eb50
//             gates are exclusive at BOTH ends, so a sample ON a boundary
//             renders a different clip set than a sample inside it.
//
// This is a SIBLING of sweep.mjs, not a mode of it: one time base and one tag
// namespace per tool, and the trusted capture pipeline stays untouched. The
// two instruments are reported side by side, not merged — the capture is the
// real-hardware cross-check, the wine frames carry the r >= 0.9 claim
// (docs/ENERGIA_WINE_ORACLE_PLAN.md, instrument decision 2026-08-22).
//
// COST. Every uncached original frame is one container run (apitrace record +
// glretrace replay under qemu emulation — minutes each). The PNGs are cached
// under work/verify/inspect/wine-frames/ keyed by show time, so re-sweeps
// after port fixes pay only the port side. Caching is not optional.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { withPage, fromRepo } from '../harness/index.mjs';
import { safePart } from './plan.mjs';
import { W, H, grayOf, corr, rmse, meanOf, classify } from './compare.mjs';

const argv = process.argv.slice(2);
const prodName = argv.find((a) => !a.startsWith('--'));
const flag = (n, d) => {
  const hit = argv.find((a) => a.startsWith(`--${n}=`));
  return hit ? hit.slice(n.length + 3) : d;
};
if (!prodName || !flag('tag', '')) {
  console.error('usage: node tools/inspect/wine-sweep.mjs <production> --tag=<x> [--parts=a,b] [--samples-per-part=N] [--query=k=v]');
  process.exit(2);
}
// The tag namespace is FORCED apart from the capture sweep's: whatever the
// caller passes becomes wine-<tag>, and a capture-based run.json already
// sitting on that name is refused rather than overwritten.
const TAG = `wine-${flag('tag', '').replace(/^wine-/, '')}`;
const ONLY = flag('parts', '') ? flag('parts', '').split(',') : null;
const PER_PART = Math.max(1, Number(flag('samples-per-part', 3)));
const QUERY = flag('query', '');
const PAGE_QUERY = `?inspect=1${QUERY ? `&${QUERY.replace(/^[?&]/, '')}` : ''}`;

const PROD = fromRepo('productions', prodName);
const prod = JSON.parse(fs.readFileSync(path.join(PROD, 'prod.json'), 'utf8'));
if (!prod.oracle) {
  console.error(`${prodName} declares no "oracle" block in prod.json — no wine instrument here.`);
  process.exit(77);
}

const OUT = path.join(PROD, 'work/verify/inspect');
const WINE_FRAMES = path.join(OUT, 'wine-frames');
const PORT_FRAMES = path.join(OUT, 'frames');
fs.mkdirSync(WINE_FRAMES, { recursive: true });
fs.mkdirSync(PORT_FRAMES, { recursive: true });

const runPath = path.join(OUT, `run-${TAG}.json`);
if (fs.existsSync(runPath)) {
  const prev = JSON.parse(fs.readFileSync(runPath, 'utf8'));
  if (prev.reference?.instrument !== 'glretrace-llvmpipe') {
    console.error(`refusing tag "${TAG}": ${runPath} exists and is not a wine-instrument run.`);
    process.exit(2);
  }
}

// The original's frame at one show instant, rendered by the executable itself
// under Wine. Cached by show time (3 decimals), shared across parts — the two
// double-counted interval pairs sample the same instants and should pay once.
function wineFrame(show) {
  const f = path.join(WINE_FRAMES, `wine_${show.toFixed(3)}.png`);
  if (fs.existsSync(f) && fs.statSync(f).size > 0) return f;
  execFileSync('sh', [fromRepo('tools/winebox/frame-at.sh'), prodName, show.toFixed(3), f],
    { stdio: ['ignore', 'pipe', 'inherit'] });
  if (!fs.existsSync(f) || !fs.statSync(f).size) throw new Error(`frame-at.sh produced nothing for show ${show}`);
  return f;
}

console.log(`wine-sweep ${prodName}  tag ${TAG}  ${PER_PART} sample(s)/part`);

const samples = [];
const failures = [];
await withPage(
  { root: `productions/${prodName}`, path: '/web/index.html', query: PAGE_QUERY,
    width: W, height: H, viewport: { width: W, height: H } },
  async ({ page }) => {
    await page.waitForFunction('window.__demoReady === true || !!window.__demo', { timeout: 600000 });
    const FRAME_RECT = await page.evaluate(() => window.__demo.frameRect?.() ?? null);
    let schedule = await page.evaluate(() => window.__demo.schedule());
    if (ONLY) schedule = schedule.filter((p) => ONLY.includes(p.name));
    if (!schedule.length) { console.error('no parts selected'); process.exit(2); }

    // N samples strictly inside (start, end): the same quarter-slot inset the
    // capture sweep uses, which also keeps every sample off the exclusive
    // boundaries of the 0x40eb50 gates.
    const plan = [];
    for (const p of schedule) {
      for (let i = 0; i < PER_PART; i++) {
        const local = +(((i + 0.5) / PER_PART) * (p.dur - 0.3) + 0.15).toFixed(3);
        plan.push({ part: p.name, local, show: +(p.start + local).toFixed(3) });
      }
    }
    console.log(`  ${plan.length} samples across ${new Set(plan.map((p) => p.part)).size} parts`);

    let i = 0;
    for (const s of plan) {
      let ref;
      try {
        ref = wineFrame(s.show);
      } catch (e) {
        failures.push({ ...s, error: String(e.message ?? e) });
        console.warn(`  FAILED original frame at show ${s.show} (${s.part}): ${e.message}`);
        continue;
      }
      const dataUrl = await page.evaluate(async (sm) => {
        const info = await window.__demo.render(sm);
        return { png: document.querySelector('canvas').toDataURL('image/png'), info };
      }, { part: s.part, local: s.local });
      const ours = path.join(PORT_FRAMES, `ours-${TAG}_${safePart(s.part)}_${s.local}.png`);
      fs.writeFileSync(ours, Buffer.from(dataUrl.png.split(',')[1], 'base64'));
      const a = grayOf(ours, FRAME_RECT), b = grayOf(ref);
      samples.push({
        ...s, ours, ref,
        r: +corr(a, b).toFixed(4),
        rmse: +rmse(a, b).toFixed(2),
        meanOurs: +meanOf(a).toFixed(1), meanRef: +meanOf(b).toFixed(1),
        info: dataUrl.info ?? null,
      });
      console.log(`  [${++i}/${plan.length}] ${s.part} @${s.show}s  r ${samples[samples.length - 1].r}`);
    }
  });

if (!samples.length) {
  console.error('no samples scored — every original frame failed');
  process.exit(1);
}

const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v[v.length >> 1]; };
const byPart = new Map();
for (const s of samples) {
  if (!byPart.has(s.part)) byPart.set(s.part, []);
  byPart.get(s.part).push(s);
}

// Ranges the held clock cannot reproduce faithfully; absent field means everything
// is measurable, so productions that have not hit this keep the numbers they had.
const WINDOWS = prod.oracle.unmeasurableWindows ?? [];
const isUnmeasurable = (show) => WINDOWS.some(([lo, hi]) => show > lo && show < hi);
for (const s of samples) if (isUnmeasurable(s.show)) s.unmeasurable = true;
const measurable = samples.filter((s) => !s.unmeasurable);
const unmeasurable = samples.filter((s) => s.unmeasurable);

const run = {
  production: prodName, tag: TAG, when: new Date().toISOString(),
  samplesPerPart: PER_PART, query: PAGE_QUERY,
  reference: {
    instrument: 'glretrace-llvmpipe',
    detail: 'original exe under Wine/llvmpipe, QPC held per instant (bassstub), '
      + 'settled-frame glretrace snapshot via tools/winebox/frame-at.sh — '
      + 'no video codec, no capture cadence, aligned by construction',
    oracle: prod.oracle,
  },
  // SAMPLES THE INSTRUMENT CANNOT MEASURE ARE REPORTED SEPARATELY, NOT FOLDED IN.
  // A production may declare `oracle.unmeasurableWindows` — show-second ranges whose
  // reference frames the held clock cannot produce faithfully. Energia's two particle
  // compositors advance per RENDERED frame, so a held capture inside their windows
  // shows a population that depends on how many frames the container run happened to
  // render (measured: a 12x swing in one draw at the same show time). Those references
  // correspond to no state a viewer would see, and averaging them into one number
  // hides that: on energia they are 18 of 45 samples and pull the median from 0.5101
  // to 0.4568 while saying nothing about the port.
  measurable: measurable.length,
  unmeasurable: unmeasurable.length,
  medianR: measurable.length ? +median(measurable.map((s) => s.r)).toFixed(4) : null,
  medianRmse: measurable.length ? +median(measurable.map((s) => s.rmse)).toFixed(2) : null,
  medianRUnmeasurable: unmeasurable.length
    ? +median(unmeasurable.map((s) => s.r)).toFixed(4) : null,
  parts: [...byPart].map(([name, ss]) => ({
    unmeasurable: ss.every((x) => x.unmeasurable) ? true : undefined,
    name, samples: ss.length,
    medianR: +median(ss.map((s) => s.r)).toFixed(4),
    medianRmse: +median(ss.map((s) => s.rmse)).toFixed(2),
    classify: classify({
      r: median(ss.map((s) => s.r)),
      meanOurs: median(ss.map((s) => s.meanOurs)),
      meanRef: median(ss.map((s) => s.meanRef)),
    }).kind,
  })).sort((a, b) => a.medianR - b.medianR),
  failures, samples,
};
fs.writeFileSync(runPath, JSON.stringify(run, null, 2));

console.log(`\n  median r ${run.medianR}   median RMSE ${run.medianRmse}`
  + `   over ${run.measurable} measurable sample(s)`
  + (failures.length ? `   ${failures.length} original frame(s) FAILED` : ''));
if (run.unmeasurable) {
  console.log(`  ${run.unmeasurable} sample(s) NOT SCORED — inside `
    + `oracle.unmeasurableWindows; their median r would be ${run.medianRUnmeasurable}`);
  console.log('  see prod.json oracle.unmeasurableNote for why that number means nothing');
}
for (const p of run.parts) console.log(`  ${p.medianR.toFixed(4)}  ${p.name}${p.classify === 'level' ? '  (level)' : ''}`);
console.log(`  -> ${runPath}`);
process.exit(failures.length ? 1 : 0);
