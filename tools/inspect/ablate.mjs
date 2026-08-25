// ablate.mjs — which LAYER carries the pixel error at one instant.
//
//   node tools/inspect/ablate.mjs energia 136.367
//   node tools/inspect/ablate.mjs energia 136.367 140.167 146.600 153.500
//
// MODE:       REPORT — prints a ranking per instant; exits non-zero only when
//             the run could not be carried out.
// OBSERVABLE: correlation between the port's canvas and the ORIGINAL's frame at
//             the same show instant, re-measured once per live layer with that
//             layer withheld from the composite.
// UNITS:      SHOW seconds, like wine-sweep.mjs — the argument is the instant,
//             not a part-local offset.
//
// A per-part score cannot answer "which layer is wrong" in a production that
// composites several clips into one frame: energia has 45 scored instants and
// only 6 of them have a single live layer, so every other row's error is shared
// between three or four effects. Withholding one layer and re-scoring splits it.
//
// SIGN DISCIPLINE, because this campaign got it backwards once and acted on it:
//
//     delta = r(without the layer) - r(with everything)
//
//     delta > 0   dropping it HELPED   -> the layer paints what the original
//                                         does not have. A suspect.
//     delta < 0   dropping it HURT     -> the layer CARRIES the frame. Leave it
//                                         alone; the error is elsewhere.
//
// The tool prints the word as well as the number for that reason.
//
// WHY THIS IS SOUND: it depends on `render({ only })` being a pure function of
// (instant, layer set). It was not always — until the frame prologue landed,
// GL state leaked between layers, so withholding one changed what the NEXT one
// inherited and the delta measured contamination rather than contribution. If
// repeatability.mjs's ISOLATION assertion ever fails again, these numbers stop
// meaning what the header says they mean.
//
// COST: the port side only. The original's frames must already be cached by
// wine-sweep.mjs; a miss is reported rather than paid for, because one
// frame-at.sh run is minutes of emulated container time and a diagnostic nobody
// re-runs is worse than no diagnostic at all.
import fs from 'node:fs';
import path from 'node:path';
import { withDemo } from './demo.mjs';
import { fromRepo } from '../harness/index.mjs';
import { grayOf, corr, rmse } from './compare.mjs';

const argv = process.argv.slice(2);
const prodName = argv.find((a) => !a.startsWith('--') && !Number.isFinite(Number(a)));
const SHOWS = argv.filter((a) => a !== prodName && !a.startsWith('--')).map(Number);
if (!prodName || !SHOWS.length || SHOWS.some((s) => !Number.isFinite(s))) {
  console.error('usage: node tools/inspect/ablate.mjs <production> <show-seconds> [<show-seconds> ...]');
  process.exit(2);
}

const WINE = fromRepo('productions', prodName, 'work/verify/inspect/wine-frames');
const refPathOf = (show) => path.join(WINE, `wine_${show.toFixed(3)}.png`);

// Fail on a missing reference BEFORE opening a browser, so a typo in a show
// time costs a second rather than a page load.
const missing = SHOWS.filter((s) => !fs.existsSync(refPathOf(s)));
if (missing.length) {
  console.error(`no cached original frame for show ${missing.map((s) => s.toFixed(3)).join(', ')}`);
  console.error(`  looked in ${WINE}`);
  console.error('  these come from wine-sweep.mjs; this tool will not spend container time to mint one.');
  process.exit(2);
}

let bad = 0;
await withDemo(prodName, [], async (api) => {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', `ablate-${prodName}-`));
  let n = 0;
  // Render with an explicit whitelist and score against the original. The
  // render and the read-back are ONE evaluate for the reason demo.mjs's
  // render() documents: screenshotting in a later call races compositing.
  const shot = async (host, local, only) => {
    const png = await api.page.evaluate(async (a) => {
      await window.__demo.render(a);
      return document.querySelector('canvas').toDataURL('image/png');
    }, { part: host, local, only });
    const f = path.join(tmp, `a${n++}.png`);
    fs.writeFileSync(f, Buffer.from(png.split(',')[1], 'base64'));
    return f;
  };

  if (!api.schedule.some((p) => p.dur > 0)) throw new Error(`${prodName}: adapter schedules no parts`);
  if (!(await api.page.evaluate(() => window.__demo.features?.only === true))) {
    throw new Error(`${prodName}'s adapter does not declare features.only — it cannot withhold a layer,\n` +
                    '  so every row of this report would be the baseline (see tools/inspect/ADAPTER.md).');
  }

  for (const show of SHOWS) {
    const ref = grayOf(refPathOf(show));
    // Strictly inside, matching wine-sweep's sample placement and the
    // executable's own gates, which are exclusive at both ends.
    const live = api.schedule.filter((p) => show > p.start && show < p.start + p.dur);
    if (!live.length) {
      console.log(`\nshow ${show.toFixed(3)}   no layer is live at this instant — nothing to ablate`);
      bad++;
      continue;
    }
    const host = live[0].name;
    const at = (only) => shot(host, show - live[0].start, only);

    const baseFile = await at(live.map((p) => p.name));
    const baseR = corr(grayOf(baseFile, api.frameRect), ref);
    console.log(`\nshow ${show.toFixed(3)}   all ${live.length} layer(s): r ${baseR.toFixed(4)}` +
                `  rmse ${rmse(grayOf(baseFile, api.frameRect), ref).toFixed(1)}`);

    const rows = [];
    for (const drop of live) {
      const keep = live.filter((p) => p !== drop).map((p) => p.name);
      // An empty whitelist means "composite nothing", which is a legitimate
      // row: it is the score of a blank frame, and it says how much of this
      // instant the port explains at all.
      const g = grayOf(await at(keep), api.frameRect);
      const r = corr(g, ref);
      rows.push({ name: drop.name, r, d: r - baseR });
    }
    for (const o of rows.sort((x, y) => y.d - x.d)) {
      const verdict = o.d > 0 ? 'dropping it HELPS  — suspect' : 'dropping it HURTS  — it carries the frame';
      console.log(`   without ${o.name.padEnd(34)} r ${o.r.toFixed(4)}   ` +
                  `${o.d >= 0 ? '+' : ''}${o.d.toFixed(4)}   ${verdict}`);
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});
process.exit(bad ? 1 : 0);
