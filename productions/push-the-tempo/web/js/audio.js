// audio.js — the soundtrack, and the show clock it is.
//
// In the original the show clock IS the music position: the player reads
// BASS_ChannelBytes2Seconds(BASS_ChannelGetPosition) every frame (0x5e0e70; NOTES "The
// clock"). Here the browser decodes track.ogg and plays it through WebAudio; the clock is
// its play position, taken through the same arithmetic as the recorder's cursor model
// (schedule.js musicSeconds: whole 16-bit stereo sample frames, bytes / 176400 as a float).
// The Outtro's fade (BASS_CONFIG_GVOL_STREAM, integer percent) is a gain node.
import { musicSeconds } from './schedule.js';

export class Soundtrack {
  constructor() { this.ctx = null; this.buffer = null; this.source = null; this.gain = null; }

  async load(bytes, AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
    this.ctx = new AudioContextClass({ sampleRate: 44100 });
    this.buffer = await this.ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
    return this;
  }

  get seconds() { return this.buffer.duration; }

  play() {
    this.stop();
    this.source = this.ctx.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.connect(this.gain);
    this.gain.gain.value = 1;
    this.startedAt = this.ctx.currentTime;
    this.source.start();
    return this.ctx.resume();
  }

  stop() { if (this.source) { try { this.source.stop(); } catch { /* not started */ } this.source = null; } }
  setVolumePercent(p) { if (this.gain) this.gain.gain.value = p / 100; }

  // the show clock: the play position, in BASS's arithmetic
  showSeconds() { return this.source ? musicSeconds(Math.max(0, this.ctx.currentTime - this.startedAt) * 1e6) : 0; }
}
