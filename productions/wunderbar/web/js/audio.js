// audio.js — the soundtrack: playback, and the PCM the spectrum analyser reads.
//
// In the original the music and the picture are two free-running clocks started together
// (work/re/NOTES.md "The clock"): the show clock is a wall timer, and the only thing the
// picture takes from the sound is 256 samples at the play cursor each frame, for the
// spectrum level. This module keeps that shape: play() starts the buffer, pcm holds the
// decoded track as the original's sound buffer does — 16-bit, stereo, interleaved, at
// 44100 Hz — and nothing here drives the show clock.
//
// The original decodes with libVorbis (2002) into a DirectSound buffer; here the browser
// decodes. The two decoders may differ by a least-significant bit in places. That is not
// measurable in the spectrum level (a mean over 16 FFT bins divided by 500000), and it is
// stated here rather than hidden: the PCM is OBSERVED-equivalent, not byte-identical.

export const SAMPLE_RATE = 44100;

// float [-1, 1] -> int16 as libvorbisfile's ov_read does: scale by 32768, round to
// nearest (x87 fistp: ties to even), clamp
function toInt16(x) {
  const v = x * 32768;
  let r = Math.round(v);
  if (Math.abs(v % 1) === 0.5 && r % 2 !== 0) r -= 1;
  return r > 32767 ? 32767 : r < -32768 ? -32768 : r;
}

export class Soundtrack {
  constructor() { this.ctx = null; this.buffer = null; this.pcm = null; this.source = null; }

  // bytes: the Ogg file. An AudioContext at 44100 Hz so decodeAudioData does not resample.
  async load(bytes, AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
    this.ctx = new AudioContextClass({ sampleRate: SAMPLE_RATE });
    this.buffer = await this.ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    if (this.buffer.sampleRate !== SAMPLE_RATE) throw new Error(`decoded at ${this.buffer.sampleRate} Hz, expected ${SAMPLE_RATE}`);
    const L = this.buffer.getChannelData(0);
    const R = this.buffer.numberOfChannels > 1 ? this.buffer.getChannelData(1) : L;
    this.pcm = new Int16Array(L.length * 2);
    for (let i = 0; i < L.length; i++) { this.pcm[2 * i] = toInt16(L[i]); this.pcm[2 * i + 1] = toInt16(R[i]); }
    return this;
  }

  get frames() { return this.pcm.length / 2; }
  get seconds() { return this.frames / SAMPLE_RATE; }

  play(offsetSeconds = 0) {
    this.stop();
    this.source = this.ctx.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.connect(this.ctx.destination);
    this.startedAt = this.ctx.currentTime - offsetSeconds;
    this.source.start(0, offsetSeconds);
    return this.ctx.resume();
  }

  stop() { if (this.source) { try { this.source.stop(); } catch { /* not started */ } this.source = null; } }

  // the play cursor in sample frames, as GetCurrentPosition()/4 would report it
  cursorFrames() { return this.source ? Math.max(0, Math.floor((this.ctx.currentTime - this.startedAt) * SAMPLE_RATE)) : 0; }
}

// The model of the play cursor the oracle recordings use (wbhook WB_CURSOR=1):
// round(showSeconds * 44100) sample frames.
export const modelCursorFrames = (showSeconds) => Math.round(showSeconds * SAMPLE_RATE);
