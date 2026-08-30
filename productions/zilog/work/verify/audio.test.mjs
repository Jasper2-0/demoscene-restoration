import test from 'node:test';
import assert from 'node:assert/strict';

import { ZilogPlaybackTimeline } from '../../web/js/audio.js';

test('AudioWorklet playback timeline follows context frames without buffer-sized jumps', () => {
  const player = {
    skipped: 0,
    calls: [],
    skip(frames) {
      this.skipped += frames;
      this.calls.push(frames);
    },
  };
  const timeline = new ZilogPlaybackTimeline(player, 1000);
  timeline.begin(20);

  assert.strictEqual(timeline.advance(20.001), player);
  assert.equal(player.skipped, 1);
  assert.strictEqual(timeline.advance(20.010), player);
  assert.equal(player.skipped, 10);
  assert.deepEqual(player.calls, [1, 9]);
  assert.equal(timeline.frames, 10);
  assert.equal(timeline.seconds, 0.01);

  // AudioContext time is monotonic, but an imprecise caller must never rewind
  // tracker state or establish a second origin.
  timeline.begin(99);
  timeline.advance(20.005);
  assert.equal(player.skipped, 10);
  assert.equal(timeline.origin, 20);
});

test('AudioWorklet playback timeline validates its clock dependencies', () => {
  assert.throws(() => new ZilogPlaybackTimeline(null, 48000), /XmPlayer-compatible/);
  assert.throws(() => new ZilogPlaybackTimeline({ skip() {} }, 0), /positive sample rate/);
});
