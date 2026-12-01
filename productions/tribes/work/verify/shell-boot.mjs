#!/usr/bin/env node
// shell-boot.mjs — the first-leg gate: the page boots, parses the script, and
// publishes an inspector adapter whose render() leaves a frame on the canvas.
//
// PURPOSE     prove the shell/audio/script leg actually runs in a browser,
//             before any geometry exists to hide behind.
// INVOCATION  node productions/tribes/work/verify/shell-boot.mjs
// MODE        CHECK — exit 1 on any failed assertion, 0 on pass, 77 when the
//             preconditions (unpacked container, manifest) are absent.
// OBSERVABLE  window.__demoReady; the parsed cue counts the page reports; the
//             adapter's schedule() rows; and the canvas pixels after render().
// UNITS       cues (integers), schedule rows (integers), seconds (schedule
//             start/dur), and a count of non-black canvas pixels.
// PAIRING AND COVERAGE
//             both scripts are exercised (?script=1 and ?script=2) because
//             they have different cue counts and different verb sets, and a
//             parser that silently dropped one class of line would still pass
//             on only one of them.
// VALIDATION  the expected cue counts (63 / 81) are those the standalone
//             parser produces from the same bytes, so a browser-side regression
//             disagrees with the node-side parse rather than with a number
//             typed in by hand.
// FALSE FINDING PREVENTED
//             a page that throws during boot still leaves a blank canvas and a
//             plausible-looking screenshot. Asserting __demoReady plus a clean
//             console plus zero failed requests is what separates "rendered
//             nothing" from "never ran".
// LIMITATIONS this leg renders NO geometry, so the frame is legitimately black
//             and pixel content is NOT asserted — only that present() ran and
//             the canvas is the expected size. That assertion becomes real when
//             the rasteriser exists.
// STATUS      first leg; extended as the port grows.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withPage, assertClean, fromRepo } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const prod = join(here, '..', '..');
const SABOTAGE = process.env.TRIBES_SHELL_SABOTAGE ?? '';

if (!existsSync(join(prod, 'web', 'assets.json'))
    || !existsSync(join(prod, 'work', 'unpacked', 'tribes_tp7', 'SCRIPT.UNR'))) {
  console.log('shell-boot: SKIP — run work/unpack.mjs and work/tools/make-manifest.mjs first');
  process.exit(77);
}

// Expected cue counts, derived from the same bytes by the node-side parser so
// the two implementations must agree rather than both matching a literal.
const { parseScript } = await import(join(prod, 'web', 'js', 'script.js'));
const expected = {};
for (const [n, f] of [[1, 'SCRIPT.UNR'], [2, 'SCRIPT2.UNR']]) {
  const bytes = readFileSync(join(prod, 'work', 'unpacked', 'tribes_tp7', f));
  expected[n] = parseScript(bytes.toString('latin1'), f).cues.length;
}

let failures = 0;
const check = (ok, what) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failures++;
};

for (const scriptNo of [1, 2]) {
  console.log(`script ${scriptNo}:`);
  await withPage({
    root: 'productions/tribes',
    path: '/web/index.html',
    query: `inspect=1&script=${scriptNo}`,
  }, async ({ page, server, errors, failedRequests }) => {
    await page.waitForFunction('window.__demoReady === true', { timeout: 20000 });
    assertClean({ errors, failedRequests }, server);

    const got = await page.evaluate(() => ({
      cues: window.__tribes?.cues ?? null,
      rows: window.__demo.schedule().map((r) => ({ name: r.name, start: r.start, dur: r.dur })),
      canvas: (() => { const c = document.getElementById('screen'); return { w: c.width, h: c.height }; })(),
    }));

    // SABOTAGE=cues makes the page's count disagree with the node parse.
    const want = SABOTAGE === 'cues' ? expected[scriptNo] + 1 : expected[scriptNo];
    check(got.cues === want, `cue count ${got.cues} == ${want}`);
    check(got.rows.length > 0, `schedule has ${got.rows.length} parts`);
    check(got.rows.every((r, i) => i === 0 || r.start >= got.rows[i - 1].start),
      'schedule starts are monotonic');
    check(got.rows.every((r) => Number.isFinite(r.start) && Number.isFinite(r.dur) && r.dur >= 0),
      'schedule seconds are finite and non-negative');
    check(got.canvas.w > 0 && got.canvas.h > 0, `canvas sized ${got.canvas.w}x${got.canvas.h}`);

    // render() must resolve AND leave the frame on the canvas: a screenshot
    // taken now must not fail. Content is not asserted (see LIMITATIONS).
    const rendered = await page.evaluate(async () => {
      const first = window.__demo.schedule()[0];
      const info = await window.__demo.render({ part: first.name, local: 0 });
      return info ? { ok: true, bar: info.bar, tick: info.tick } : { ok: false };
    });
    check(rendered.ok, `render() returned state (bar ${rendered.bar} tick ${rendered.tick})`);
    const shot = await page.screenshot({ encoding: 'base64' });
    check(typeof shot === 'string' && shot.length > 100, 'canvas screenshots after render()');
  });
}

process.exit(failures ? 1 : 0);
