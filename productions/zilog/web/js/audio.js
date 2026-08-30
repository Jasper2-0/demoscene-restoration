import { XmPlayer } from './shared/xm.js';

// The executable multiplies MiniFMOD's millisecond clock by this value after
// converting it to seconds. It is the continuous animation clock, distinct
// from the integer order*64+row reveal counter.
export const ZILOG_ANIMATION_ROWS_PER_SECOND = 18.551218804410908;

// MiniFMOD's millisecond counter is NOT wall time. It advances by
// `trunc(2500 / bpm)` per tick — 17 ms at bpm 139, where a true tick is
// 17.9856 ms — so it runs 5.3% SLOW. Verified against the original: 39 ticks
// reported as 663 ms and 78 as 1326, both exact (work/re/NOTES.md).
//
// This matters because FUN_004010a0 builds the animation clock from that
// counter and not from real time: `moduleSeconds = ms * 0.001`, then
// `showRows = moduleSeconds * 18.551218804410908 - sectionBase`. Deriving
// animationRow from AudioContext.currentTime instead — which is what this file
// used to do — makes the port's animation clock 5.3% FAST, and every effect
// driven by it drifts progressively out of position.
//
// LIMITATION: total ticks are accumulated as `rows * speed + tick`, exact only
// while `speed` is constant. There is no effect-F anywhere in orders 0-13, the
// ported range, so it holds there; a speed change later would need the count
// accumulated during playback instead.
export function zilogFmodMs(player) {
  if (!player) return 0;
  let rows = 0;
  for (let i = 0; i < player.position; i += 1) {
    rows += player.patterns[player.order[i]].rows;
  }
  rows += player.row;
  const ticks = rows * player.speed + player.tick;
  return ticks * Math.trunc(2500 / player.bpm);
}

// The executable's continuous animation clock, T before the section rebase.
export function zilogAnimationRow(player) {
  return zilogFmodMs(player) * 0.001 * ZILOG_ANIMATION_ROWS_PER_SECOND;
}

// A deliberately small transport around the shared FT2-compatible replayer.
// Zilog reads the same player position/order fields for its visuals; exposing
// them here keeps the future renderer attached to the soundtrack's clock.
export class ZilogAudioTransport {
  constructor(moduleBytes) {
    this.moduleBytes = moduleBytes instanceof Uint8Array
      ? moduleBytes : new Uint8Array(moduleBytes);
    this.context = null;
    this.node = null;
    this.player = null;
    this.connected = false;
    this.playing = false;
    this.ended = false;
  }

  _create() {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) throw new Error('Web Audio is unavailable');
    this.context = new AudioContext({ latencyHint: 'interactive' });
    if (!this.context.createScriptProcessor) {
      throw new Error('this browser cannot host the XM replayer');
    }
    this.player = new XmPlayer(this.moduleBytes, this.context.sampleRate);
    this.node = this.context.createScriptProcessor(4096, 0, 2);
    this.node.onaudioprocess = (event) => {
      const left = event.outputBuffer.getChannelData(0);
      const right = event.outputBuffer.getChannelData(1);
      if (this.ended) {
        left.fill(0);
        right.fill(0);
        return;
      }
      for (let at = 0; at < left.length; at += 512) {
        const count = Math.min(512, left.length - at);
        this.player.render(left.subarray(at, at + count), right.subarray(at, at + count), count);
        if (this.player.loops > 0) {
          left.fill(0, at + count);
          right.fill(0, at + count);
          this.ended = true;
          break;
        }
      }
    };
  }

  async start() {
    if (!this.context) this._create();
    if (!this.connected) {
      this.node.connect(this.context.destination);
      this.connected = true;
    }
    await this.context.resume();
    this.playing = true;
  }

  async pause() {
    if (!this.context) return;
    await this.context.suspend();
    this.playing = false;
  }

  state() {
    if (!this.player) return null;
    return Object.freeze({
      order: this.player.position,
      row: this.player.row,
      tick: this.player.tick,
      speed: this.player.speed,
      bpm: this.player.bpm,
      seconds: this.context?.currentTime ?? 0,
        fmodMs: zilogFmodMs(this.player),
        // From MiniFMOD's truncated counter, NOT from currentTime.
        animationRow: zilogAnimationRow(this.player),
      playing: this.playing,
      ended: this.ended,
    });
  }
}
