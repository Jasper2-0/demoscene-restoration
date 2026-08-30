// Zilog's FT2-compatible XM mixer. AudioWorkletProcessor executes on the Web
// Audio rendering thread; only the timing-only twin in audio.js is observed by
// the main-thread visuals.
import { XmPlayer } from './shared/xm.js';

class ZilogXmProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const source = options.processorOptions?.moduleBytes;
    if (!source) throw new Error('zilog-xm-player: no module bytes');
    this.player = new XmPlayer(
      source instanceof Uint8Array ? source : new Uint8Array(source),
      sampleRate,
    );
    this.ended = false;
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    const left = output?.[0];
    const right = output?.[1];
    if (!left || !right) return true;
    if (this.ended) {
      left.fill(0);
      right.fill(0);
      return true;
    }

    this.player.render(left, right, left.length);
    if (this.player.loops > 0) {
      this.ended = true;
      this.port.postMessage({ type: 'ended' });
    }
    return true;
  }
}

registerProcessor('zilog-xm-player', ZilogXmProcessor);
