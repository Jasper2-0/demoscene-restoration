import { XmPlayer } from './shared/xm.js';

// The executable multiplies MiniFMOD's millisecond clock by this value after
// converting it to seconds. It is the continuous animation clock, distinct
// from the integer order*64+row reveal counter.
export const ZILOG_ANIMATION_ROWS_PER_SECOND = 18.551218804410908;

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
      animationRow: (this.context?.currentTime ?? 0) * ZILOG_ANIMATION_ROWS_PER_SECOND,
      playing: this.playing,
      ended: this.ended,
    });
  }
}
