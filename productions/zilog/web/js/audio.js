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

// Advance a timing-only player to an AudioContext time. The audible mixer has
// its own XmPlayer inside xm-worklet.js; sharing that instance's latest state
// would expose the END of the render-ahead buffer and was the source of the
// old 4096/48000 = 85 ms visual stair-step. XmPlayer.skip() and render() share
// the same tick transition path, so this retains tracker control flow without
// mixing samples on the main thread.
export class ZilogPlaybackTimeline {
  constructor(player, sampleRate) {
    if (!player || typeof player.skip !== 'function') {
      throw new TypeError('Zilog playback timeline needs an XmPlayer-compatible clock');
    }
    if (!(Number.isFinite(sampleRate) && sampleRate > 0)) {
      throw new RangeError('Zilog playback timeline needs a positive sample rate');
    }
    this.player = player;
    this.sampleRate = sampleRate;
    this.origin = null;
    this.frames = 0;
  }

  begin(contextTime) {
    if (this.origin === null) this.origin = Number(contextTime) || 0;
    return this.player;
  }

  advance(contextTime) {
    if (this.origin === null) this.begin(contextTime);
    const seconds = Math.max(0, (Number(contextTime) || 0) - this.origin);
    const target = Math.max(this.frames, Math.floor(seconds * this.sampleRate));
    if (target > this.frames) {
      this.player.skip(target - this.frames);
      this.frames = target;
    }
    return this.player;
  }

  get seconds() {
    return this.frames / this.sampleRate;
  }
}

// The FT2-compatible mixer runs in an AudioWorkletProcessor. The main thread
// retains only the timing-only player above for order/row/tick queries used by
// the visuals. ScriptProcessorNode is intentionally not a fallback: its
// 4096-frame callbacks caused the visible 11-12 Hz state cadence this transport
// exists to remove.
export class ZilogAudioTransport {
  constructor(moduleBytes) {
    this.moduleBytes = moduleBytes instanceof Uint8Array
      ? moduleBytes : new Uint8Array(moduleBytes);
    this.context = null;
    this.node = null;
    this.player = null;
    this.timeline = null;
    this.installing = null;
    this.connected = false;
    this.playing = false;
    this.ended = false;
    this.workletEnded = false;
  }

  _createContext() {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) throw new Error('Web Audio is unavailable');
    this.context = new AudioContext({ latencyHint: 'interactive' });
    if (!this.context.audioWorklet || typeof window.AudioWorkletNode !== 'function') {
      throw new Error('this browser cannot host the XM AudioWorklet');
    }
    this.installing = this._installWorklet();
  }

  async _installWorklet() {
    await this.context.audioWorklet.addModule(new URL('./xm-worklet.js', import.meta.url));
    this.player = new XmPlayer(this.moduleBytes, this.context.sampleRate);
    this.timeline = new ZilogPlaybackTimeline(this.player, this.context.sampleRate);
    this.node = new window.AudioWorkletNode(this.context, 'zilog-xm-player', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: { moduleBytes: this.moduleBytes },
    });
    this.node.port.onmessage = ({ data }) => {
      if (data?.type === 'ended') this.workletEnded = true;
    };
    this.node.onprocessorerror = () => {
      this.ended = true;
      this.playing = false;
    };
  }

  _syncTimeline() {
    if (!this.timeline || !this.context) return this.player;
    const player = this.timeline.advance(this.context.currentTime);
    if (player.loops > 0) {
      this.ended = true;
      this.playing = false;
    }
    return player;
  }

  async start() {
    if (!this.context) this._createContext();
    // Call resume while the user activation that reached start() is still
    // live; loading the worklet module is asynchronous and must not consume it.
    const resumed = this.context.resume();
    await Promise.all([this.installing, resumed]);
    if (!this.connected) {
      this.timeline.begin(this.context.currentTime);
      this.node.connect(this.context.destination);
      this.connected = true;
    }
    this.playing = true;
  }

  async pause() {
    if (!this.context) return;
    await this.context.suspend();
    this._syncTimeline();
    this.playing = false;
  }

  state() {
    const player = this._syncTimeline();
    if (!player) return null;
    return Object.freeze({
      order: player.position,
      row: player.row,
      tick: player.tick,
      speed: player.speed,
      bpm: player.bpm,
      seconds: this.timeline?.seconds ?? 0,
      fmodMs: zilogFmodMs(player),
      // From MiniFMOD's truncated counter, NOT from currentTime.
      animationRow: zilogAnimationRow(player),
      playbackFrames: this.timeline?.frames ?? 0,
      backend: 'audio-worklet',
      playing: this.playing,
      ended: this.ended,
      workletEnded: this.workletEnded,
    });
  }
}
