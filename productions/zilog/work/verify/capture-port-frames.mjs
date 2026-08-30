#!/usr/bin/env node

// Render the native-clock landmarks used while comparing the Canvas port with
// work/reference/zilog_ref.mkv. Output is deliberately kept outside the tree by
// default: these are review artefacts, not replacement ground truth.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { withPage } from '../../../../tools/harness/index.mjs';

const outputDirectory = resolve(process.argv[2] ?? '/tmp/zilog-port-frames');
mkdirSync(outputDirectory, { recursive: true });

const landmarks = [
  ['opening-093', 'opening', 93, {}],
  ['opening-132-text', 'opening', 132, { cue: 1 }],
  ['opening-138-blur', 'opening', 138, { cue: 2, horizontalBlurSpan: 50 }],
  ['opening-144-release', 'opening', 144, { cue: 3, horizontalBlurSpan: 38 }],
  ['opening-195-text', 'opening', 195, { cue: 1 }],
  ['opening-202-blur', 'opening', 202, { cue: 2, horizontalBlurSpan: 50 }],
  ['simulcra-320', 'simulcra', 320, {}],
  ['simulcra-424', 'simulcra', 424, {}],
  ['simulcra-521-text', 'simulcra', 521,
    { cueText: 'what you see', cueTextIntensity: 252 }],
  ['simulcra-606', 'simulcra', 606, {}],
  ['simulcra-640-invert-start', 'simulcra', 640, {}],
  ['simulcra-700-invert', 'simulcra', 700, {}],
  ['simulcra-800-invert', 'simulcra', 800, {}],
  ['simulcra-840-exit', 'simulcra', 840, {}],
];

await withPage({
  root: 'productions/zilog',
  path: '/web/index.html',
  query: 'frame=1',
  width: 320,
  height: 200,
}, async ({ page }) => {
  await page.waitForFunction('window.__zilogReady === true', { timeout: 30_000 });
  for (const [name, renderer, effectRow, options] of landmarks) {
    const dataUrl = await page.evaluate(async ({ renderer, effectRow, options }) => {
      await window.__zilog[renderer](effectRow, { animationRow: effectRow, ...options });
      return document.querySelector('#screen').toDataURL('image/png');
    }, { renderer, effectRow, options });
    writeFileSync(resolve(outputDirectory, `${name}.png`),
      Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'));
  }
});

console.log(`wrote ${landmarks.length} Zilog port frames to ${outputDirectory}`);
