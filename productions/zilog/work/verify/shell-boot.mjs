#!/usr/bin/env node

// Browser smoke gate for the first Zilog slice. It proves that the production
// server can reach the ignored original pack, that Chrome's native deflate
// path agrees with the Node decoder, and that ?frame=1 leaves only the canvas
// visible for future capture tooling.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { withPage } from '../../../../tools/harness/index.mjs';

const sabotage = process.env.ZILOG_SHELL_SABOTAGE ?? '';

const dataPath = fileURLToPath(new URL('../src/win32/data.dat', import.meta.url));
if (!existsSync(dataPath)) {
  console.log('skip: data.dat absent — run productions/zilog/work/unpack.mjs');
  process.exit(77);
}

await withPage({
  root: 'productions/zilog',
  path: '/web/index.html',
  query: 'frame=1',
  width: 640,
  height: 480,
}, async ({ page, errors, failedRequests }) => {
  await page.waitForFunction('window.__zilogReady === true', { timeout: 30_000 });
  if (sabotage === 'cover') {
    await page.evaluate(() => document.documentElement.classList.remove('headless'));
  }
  const state = await page.evaluate(() => ({
    current: window.__zilog.current(),
    entries: window.__zilog.entries().length,
    viewing: document.body.classList.contains('viewing'),
    launchDisplay: getComputedStyle(document.querySelector('#launch')).display,
    statusDisplay: getComputedStyle(document.querySelector('#status')).display,
    pixels: [...document.querySelector('#screen').getContext('2d')
      .getImageData(0, 0, 320, 200).data],
  }));

  assert.deepEqual(errors, [], 'page errors');
  assert.deepEqual(failedRequests, [], 'failed requests');
  assert.equal(state.entries, 65);
  assert.equal(state.viewing, true);
  assert.equal(state.launchDisplay, 'none');
  assert.equal(state.statusDisplay, 'none');
  assert.deepEqual(state.current, {
    name: 'fullpics/simulcra.gfx', width: 320, height: 200, depth: 24, encoding: 6,
  });
  assert.equal(createHash('sha256').update(Uint8Array.from(state.pixels)).digest('hex'),
    'b2243b5e066023490f249fa7beb112d0810405b4a4948c0657d8290f2639f7f0');

  const opening = await page.evaluate(async () => {
    await window.__zilog.opening(160);
    return window.__zilog.current();
  });
  assert.equal(opening.name, 'section-01 native pipeline');
  assert.deepEqual([opening.width, opening.height, opening.effectRow, opening.verticalBlurSpan],
    [320, 200, 160, 6]);

  const cueText = await page.evaluate(async () => {
    await window.__zilog.opening(131, { cue: 1 });
    return window.__zilog.current();
  });
  assert.equal(cueText.effectRow, 131);
  assert.equal(cueText.cue, 1);
  assert.equal(cueText.verticalBlurSpan, 5);

  const simulcraReveal = await page.evaluate(async () => {
    await window.__zilog.simulcra(320);
    return window.__zilog.current();
  });
  assert.ok(Math.abs(simulcraReveal.revealMaskThreshold
    - 15.537614678899082) < 1e-12);
  assert.equal(simulcraReveal.name, 'section-02 native pipeline');

  const simulcra = await page.evaluate(async () => {
    await window.__zilog.simulcra(840);
    return window.__zilog.current();
  });
  assert.equal(simulcra.name, 'section-02 native pipeline');
  assert.equal(simulcra.effectRow, 840);
  assert.equal(simulcra.revealMaskThreshold, null);
  assert.equal(simulcra.particleAmount, 0);
  assert.ok(Math.abs(simulcra.exitMaskThreshold - 12.81967213114757) < 1e-12);

  // Reload through the viewer path: the click must start the real XM and the
  // audio clock must drive section 1 without any inspector/query assistance.
  await page.goto(new URL('/web/index.html', page.url()).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.__zilogReady === true', { timeout: 30_000 });
  // SABOTAGE 'clock': replace #start with a clone, which drops its listener, so
  // the click cannot reach the transport. That injects the defect at the
  // MECHANISM this block exists to guard -- "the click must start the real XM"
  // -- rather than at the value it reports, which is what makes the wait below
  // a real detector and not a string comparison.
  if (sabotage === 'clock') {
    await page.evaluate(() => {
      const button = document.querySelector('#start');
      button.replaceWith(button.cloneNode(true));
    });
  }
  await page.click('#start');
  // A clock that never started does not start at second 9, so the sabotage run
  // is given less patience than the real one. Same observable, cheaper proof.
  await page.waitForFunction(
    'window.__zilog.current()?.name === "section-01 native pipeline"'
      + ' && window.__zilog.current()?.animationRow > 0'
      + ' && window.__zilog.tracker()?.animationRow > 0',
    { timeout: sabotage === 'clock' ? 8_000 : 30_000 },
  );
  const live = await page.evaluate(() => ({
    current: window.__zilog.current(),
    tracker: window.__zilog.tracker(),
  }));
  assert.equal(live.current.name, 'section-01 native pipeline');
  assert.equal(live.current.cue, 0);
  assert.ok(live.current.effectRow >= 0 && live.current.effectRow < 320);
  assert.ok(live.current.animationRow > 0);
  assert.equal(live.tracker.playing, true);
  assert.equal(live.tracker.backend, 'audio-worklet');
  assert.equal(live.tracker.order, 0);

  // The old ScriptProcessorNode rendered 4096 frames before publishing its
  // player state: at 48 kHz the visuals changed only every 85 ms even though
  // requestAnimationFrame kept presenting duplicates. Sample the LIVE viewer
  // clock. A 500 ms window must contain substantially more than those six
  // buffer-bound states; the production clock itself advances once per
  // ~18 ms tracker tick, so this does not demand invented sub-tick motion.
  const cadence = await page.evaluate(() => new Promise((resolve) => {
    const values = [];
    const started = performance.now();
    const sample = (now) => {
      values.push(window.__zilog.tracker()?.animationRow ?? null);
      if (now - started >= 500) {
        resolve({ frames: values.length, distinct: new Set(values).size });
      } else {
        requestAnimationFrame(sample);
      }
    };
    requestAnimationFrame(sample);
  }));
  assert.ok(cadence.frames >= 10, `too few rAF observations: ${cadence.frames}`);
  assert.ok(cadence.distinct >= 10,
    `animation clock is still buffer-quantised: ${cadence.distinct} states in 500 ms`);
  console.log(`AudioWorklet clock: ${cadence.distinct} distinct states across `
    + `${cadence.frames} rAF observations in 500 ms`);

  assert.deepEqual(errors, [], 'page errors after live start');
  assert.deepEqual(failedRequests, [], 'failed requests after live start');
  await page.close();
});

console.log('Zilog browser boot exercises adopted assets/XM and the adopted section renderers');
