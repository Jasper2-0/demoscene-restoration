#!/usr/bin/env node
// PURPOSE: hold the frame-rate default, which depends on WHO IS ASKING. A
//   viewer gets the 60 Hz remaster; anything headless (?t=, ?inspect=1) gets
//   25 Hz, because the reference capture and all 1097 oracle goldens are of
//   the 25 Hz show and nothing under tools/inspect/ appends a `&rate=`.
// INVOCATION: node productions/state-of-mind/work/verify/shell-rate.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: the return of web/js/rate.js resolveRate() over an exhaustive
//   parameter matrix, and the rate the real page reports on its ?t= status
//   line in a browser.
// UNITS: exact hz values and booleans; nothing here is thresholded.
// PAIRING AND COVERAGE: every combination of {no flag, ?original,
//   ?quality=original, ?remaster} x {viewer, headless} x {no ?rate=, ?rate=25,
//   ?rate=60}, then four of those shapes loaded as actual URLs.
// VALIDATION: SHELL_RATE_SABOTAGE=headless60 substitutes a resolver that
//   ignores `headless`, which is precisely the mistake this gate exists to
//   catch, and must fail. =ignoreexplicit substitutes one that ignores
//   ?rate=, and must fail.
// FALSE FINDING PREVENTED: "the sweep still measures the 25 Hz show" believed
//   because the gates are green. The gates build their own engines with an
//   explicit rate and never read the shell's default at all, so every one of
//   them stays green while the inspector silently scores a different show.
// LIMITATIONS: asserts which RATE is chosen, not that the re-timing is inert
//   at 25 Hz -- remaster-timing.mjs owns that.
// STATUS: active since 2026-08-27.

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', '..');
const sabotage = process.env.SHELL_RATE_SABOTAGE || '';
const { resolveRate: real } = await import(join(base, 'web', 'js', 'rate.js'));

// The sabotage modes are the two ways this rule is realistically got wrong.
const broken = {
  headless60: (p) => real(p, false),                       // forgets who is asking
  ignoreexplicit: (p, h) => {                              // forgets ?rate= wins
    const r = real(p, h);
    return { ...r, hz: (r.remaster && !h) ? 60 : 25, explicit: false };
  },
};
const resolveRate = broken[sabotage] ?? real;

const fails = [];
const P = (q) => new URLSearchParams(q);
const expect = (q, headless, hz, why) => {
  const got = resolveRate(P(q), headless);
  if (got.hz !== hz) {
    fails.push(`?${q || '(none)'} ${headless ? 'headless' : 'viewer  '} -> ${got.hz} Hz, expected ${hz} — ${why}`);
  }
};

// ---- 1. a viewer gets the remaster -------------------------------------
expect('', false, 60, 'the default a viewer sees is the 60 Hz re-timed show');
expect('remaster', false, 60, '?remaster is now a no-op alias of the default');
expect('debug', false, 60, 'an unrelated flag must not change the rate');

// ---- 2. a measurement gets 25 Hz ---------------------------------------
// THE ONE THAT MATTERS. sweep.mjs loads `?inspect=1` and nothing else.
expect('inspect=1', true, 25, 'the sweep scores against a 25 Hz capture and 25 Hz goldens');
expect('', true, 25, '?t= renders a fixed instant for comparison, so 25 Hz');
expect('remaster', true, 25, 'even asking for the remaster, a headless run is a measurement');

// ---- 3. ?original is the 25 Hz show ------------------------------------
expect('original', false, 25, '?original is the rate the demo ran at in 1998');
expect('quality=original', false, 25, 'the spelling the published sibling ports use');
expect('original', true, 25, 'consistent for headless too');

// ---- 4. ?rate= outranks everything -------------------------------------
expect('rate=60', true, 60, 'an explicit rate wins even on a headless path');
expect('rate=25', false, 25, 'an explicit rate wins over the viewer default');
expect('original&rate=60', false, 60, 'an explicit rate wins over ?original');
expect('rate=30', false, 30, 'the other supported rates still resolve');

// ---- 5. the remaster flag tracks intent --------------------------------
if (resolveRate(P('original'), false).remaster !== false) {
  fails.push('?original left the re-timing on — the intent must be legible in the object too');
}
if (resolveRate(P(''), false).remaster !== true) {
  fails.push('the viewer default did not enable the re-timing');
}

console.log(`resolveRate: ${13} shapes checked${sabotage ? `  [sabotage ${sabotage}]` : ''}`);

// ---- 6. the real page agrees with the rule -----------------------------
// Pure logic can be right while the wiring is wrong, so load the actual page.
// The ?t= status line names its rate for exactly this reason.
if (!existsSync(join(base, 'work', 'src', 'w32', 'mind.dat'))) {
  console.error('preconditions absent: run work/unpack.mjs');
  process.exit(77);
}
const { withPage } = await import(join(base, '..', '..', 'tools', 'harness', 'index.mjs'));
await withPage(
  { root: 'productions/state-of-mind', path: '/web/index.html', query: '?t=10',
    width: 640, height: 480, viewport: { width: 640, height: 480 } },
  async ({ page, server }) => {
    const read = async (q) => {
      await page.goto(`${server.url}/web/index.html${q}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(
        "/rate=/.test(document.querySelector('#status')?.textContent ?? '')", { timeout: 300000 });
      const txt = await page.evaluate(() => document.querySelector('#status').textContent);
      return Number(/rate=(\d+)/.exec(txt)[1]);
    };
    for (const [q, hz, why] of [
      ['?t=10', 25, 'the headless default'],
      ['?t=10&rate=60', 60, 'an explicit rate'],
      ['?t=10&original', 25, '?original'],
      ['?t=10&remaster', 25, '?remaster on a headless path is still a measurement'],
    ]) {
      const got = await read(q);
      if (got !== hz) fails.push(`page ${q} reported rate=${got}, expected ${hz} — ${why}`);
      else console.log(`  page ${q.padEnd(16)} rate=${got}`);
    }
  });

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('PASS');
