import { XmPlayer } from './shared/xm.js';
import { ZILOG_SECTIONS } from './sync.js';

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

// G, the executable's ABSOLUTE animation clock, before the section rebase.
// FUN_004010a0 keeps it only in ST(0) (the double at [0x0041f1e8] is
// moduleSeconds, not G) and every consumer that wants it recomputes it inline.
// Do not overload this with T: they diverge from order 5 onward.
export function zilogAnimationRow(player) {
  return zilogFmodMs(player) * 0.001 * ZILOG_ANIMATION_ROWS_PER_SECOND;
}

// The nine sections whose loop in FUN_00401170 is preceded by an
// `FSTP double ptr [0x0041f1f8]`. Sections 09 and 10 have NO writer and carry
// section 08's base for ten orders (about 46 s of show) — nine writers over
// eleven sections, which is why this is a set and not "every boundary".
//
// The list is the `basesSection` column of `sectionBase.writers` in
// work/re/clock-T-evidence.json. It is cached here because the deployed site
// cannot read work/re/ at runtime; work/verify/clock-T.test.mjs re-derives it
// from that file and fails on any disagreement, so it stays a measurement.
// EVIDENCE: zilog.clock.t [PROVEN]
export const ZILOG_SECTION_BASE_WRITERS = Object.freeze([
  'section-01', 'section-02', 'section-03', 'section-04', 'section-05',
  'section-06', 'section-07', 'section-08', 'section-11',
]);

// T, the SECTION-LOCAL clock at [0x0041f190], produced by the last four
// instructions of FUN_004010a0's float chain:
//
//   0x00401124  FMUL ST1                      ST(0) = rowsPerSecond * moduleSeconds  (= G)
//   0x0040112e  FSUB double ptr [0x0041f1f8]  ST(0) = G - sectionBase
//   0x00401134  FSTP double ptr [0x0041f190]  T, stored as a DOUBLE
//
// FSUB, not FSUBR: the subtrahend is the memory operand. Read the other way the
// clock counts down from a large positive number, which in section 01 (base 0)
// is indistinguishable from correct and everywhere after it is not. Neither T
// nor the base is rounded to float32 — both globals are `double ptr`.
//
// THE CAPTURE RULE. Each writer sits AFTER the outgoing loop's back edge and
// before the incoming loop's entry test, and there is no `CALL FUN_004010a0`
// between the two. So the frame on which the tracker order first reaches a
// boundary is still rendered by the OUTGOING section with the OLD base, and the
// value the writer then stores is that frame's G. T on the incoming section's
// first frame is therefore one frame of G — strictly greater than zero, never
// zero. `sample()` returns the pre-rebase view and applies the rebase after it,
// which is that order.
//
// NO BASE VALUE IS PROVEN, only this form: the original has no frame limiter
// (ptc_update ends in Sleep(0)), so which frame crosses the boundary — and thus
// the base — depends on the cadence. Two recordings of this executable measured
// the section-02 base 8.422 rows apart.
// EVIDENCE: zilog.clock.t [PROVEN]
export class ZilogSectionClock {
  constructor(sections = ZILOG_SECTIONS, writers = ZILOG_SECTION_BASE_WRITERS) {
    if (!Array.isArray(sections) || sections.length === 0) {
      throw new TypeError('Zilog section clock needs the section table');
    }
    this.sections = sections;
    this.writers = new Set(writers);
    this.index = 0;
    // [0x0041f1f8] is zero in the image and the section-01 writer at 0x00401902
    // runs before any sample, so section 01's base is exactly 0.0 and T === G
    // for every order below 5.
    this.base = 0;
    this.rebases = 0;
  }

  // The section loop that is currently executing — the one that renders the
  // next frame. At a boundary this is still the OUTGOING section.
  get sectionId() {
    return this.sections[this.index].id;
  }

  sample(order, globalRow) {
    const position = Number(order);
    const global = Number(globalRow);
    if (!Number.isInteger(position) || position < 0) {
      throw new RangeError(`section clock needs a non-negative integer order: ${order}`);
    }
    if (!Number.isFinite(global)) {
      throw new RangeError(`section clock needs a finite global row: ${globalRow}`);
    }

    const section = this.sections[this.index];
    const sectionBase = this.base;
    const sectionRow = global - sectionBase;          // 0x0040112e, G - base

    // The exit test runs after the frame, so the rebase belongs after the read.
    // Sections are left in order; if several are skipped at once, every writer
    // between the outgoing loop and the landed one runs and they all store the
    // same value, because no sample happens in between.
    let landed = this.index;
    while (landed + 1 < this.sections.length
      && position >= this.sections[landed].endOrder) landed += 1;
    let rebased = false;
    for (let at = this.index + 1; at <= landed; at += 1) {
      if (this.writers.has(this.sections[at].id)) rebased = true;
    }
    if (rebased) {
      this.base = global;
      this.rebases += 1;
    }
    this.index = landed;

    return Object.freeze({
      order: position,
      globalRow: global,
      sectionBase,
      sectionRow,
      sectionId: section.id,
      rebasedAfter: rebased,
      nextSectionId: this.sections[landed].id,
    });
  }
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
      // From MiniFMOD's truncated counter, NOT from currentTime. This is the
      // ABSOLUTE clock G. `animationRow` is its retained name (shell-boot.mjs
      // reads it); `globalRow` is the honest one. The section-local T is NOT
      // here: it is a property of the section loop, not of the transport, and
      // it is rebased once per RENDERED frame by ZilogSectionClock.
      animationRow: zilogAnimationRow(player),
      globalRow: zilogAnimationRow(player),
      playbackFrames: this.timeline?.frames ?? 0,
      backend: 'audio-worklet',
      playing: this.playing,
      ended: this.ended,
      workletEnded: this.workletEnded,
    });
  }
}
