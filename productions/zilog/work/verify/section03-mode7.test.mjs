import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  drawMeshMode7, drawNativeLine, meshMode7LineArguments,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/section03-mode7-evidence.json', import.meta.url),
)));

// EVIDENCE-TEST: zilog.section03.mode7 [PROVEN]
test('Zilog Section 03 mode 7 matches extracted edge-to-line state oracles', () => {
  for (const oracle of evidence.oracles) {
    const actual = meshMode7LineArguments(
      oracle.input.projectedXY, oracle.input.edges, oracle.input.edgeCount,
    );
    assert.deepEqual(
      [...actual], oracle.calls.flat(),
      'edge order, endpoint order, fixed conversion, and intensity must match',
    );
  }

  const width = 320;
  const height = 200;
  const projectedXY = new Float32Array([22.25, 22.5, 213.5, 108.25, 97.75, 31.5]);
  const edges = new Uint32Array([0, 1, 2, 1]);
  const actual = new Uint8ClampedArray(width * height * 4);
  const expected = new Uint8ClampedArray(actual.length);
  drawMeshMode7(actual, width, height, projectedXY, edges, 2);
  const calls = meshMode7LineArguments(projectedXY, edges, 2);
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeLine(
      expected, width, height,
      calls[at] / 65536, calls[at + 1] / 65536,
      calls[at + 2] / 65536, calls[at + 3] / 65536, calls[at + 4],
    );
  }
  assert.deepEqual(actual, expected, 'the renderer must issue every proven line call');

  const untouched = new Uint8ClampedArray(actual.length);
  drawMeshMode7(untouched, width, height, projectedXY, edges, 0);
  assert.ok(untouched.every((value) => value === 0), 'non-positive edge counts draw nothing');
});
