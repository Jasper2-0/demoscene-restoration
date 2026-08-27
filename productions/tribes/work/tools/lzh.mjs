// lzh.mjs — decompressor for the container's codec '3' streams.
//
// Transcribed from the routine at 0x1dc41 in the final build's LE object 1,
// with its helpers: model init 0x1dd7c (StartHuff), tree rebuild 0x1de16
// (reconst), symbol decode + model update 0x1df27 (DecodeChar + update).
//
// This is adaptive-Huffman LZ of the LZHUF/LHA lineage, and NOT a second mode
// of the dlz packer — the two share no code. Structure, confirmed against the
// binary rather than assumed:
//
//   header: u32 LE uncompressed size, then the bit stream (MSB-first, byte at
//           a time). The stream ends when the output pointer reaches the end,
//           so no terminator symbol exists.
//
//   FIVE independent Huffman models, each 0xdfc bytes apart in the original's
//   data segment. That stride is exactly freq[512] + prnt[767] + son[511]
//   words, which is how the layout below was confirmed:
//
//     model 0  match length      MAX_FREQ 0x0e00
//     model 1  offset high byte  MAX_FREQ 0x1c00
//     model 2  offset low byte   MAX_FREQ 0x0200
//     model 3  literal run count MAX_FREQ 0x0800
//     model 4  literal byte      MAX_FREQ 0x0480
//
// Each model rebuilds its tree when freq[R] reaches its OWN MAX_FREQ — the
// original writes that threshold to a global before every decode, so the five
// contexts genuinely rescale at different rates.
//
// Two details that will silently corrupt the output if got wrong:
//   * a match length of 2 SKIPS the offset-high symbol entirely (offset high
//     is then 0), so the model-1 stream must not be advanced in that case;
//   * offset is (high << 8 | low) + 1 back from the current output pointer and
//     the copy is a byte-wise `rep movsb`, i.e. deliberately overlapping.

const N_CHAR = 256;
const T = 2 * N_CHAR - 1;   // 511 nodes
const R = T - 1;            // 510, the root

class Model {
  constructor(maxFreq) {
    this.maxFreq = maxFreq;
    this.freq = new Uint16Array(T + 1);
    this.prnt = new Uint16Array(T + N_CHAR);
    this.son = new Uint16Array(T);
    for (let i = 0; i < N_CHAR; i++) {
      this.freq[i] = 1;
      this.son[i] = i + T;
      this.prnt[i + T] = i;
    }
    let i = 0;
    let j = N_CHAR;
    while (j <= R) {
      this.freq[j] = this.freq[i] + this.freq[i + 1];
      this.son[j] = i;
      this.prnt[i] = j;
      this.prnt[i + 1] = j;
      i += 2;
      j++;
    }
    this.freq[T] = 0xffff;
    this.prnt[R] = 0;
  }

  // 0x1de16 — halve every leaf frequency, re-sort, rebuild the internal nodes.
  reconst() {
    const { freq, prnt, son } = this;
    let j = 0;
    for (let i = 0; i < T; i++) {
      if (son[i] >= T) {
        freq[j] = (freq[i] + 1) >> 1;
        son[j] = son[i];
        j++;
      }
    }
    for (let i = 0, k = N_CHAR; k < T; i += 2, k++) {
      const f = (freq[i] + freq[i + 1]) & 0xffff;
      freq[k] = f;
      let l = k - 1;
      while (f < freq[l]) l--;
      l++;
      for (let n = k; n > l; n--) { freq[n] = freq[n - 1]; son[n] = son[n - 1]; }
      freq[l] = f;
      son[l] = i;
    }
    for (let i = 0; i < T; i++) {
      const k = son[i];
      prnt[k] = i;
      if (k < T) prnt[k + 1] = i;
    }
  }

  // 0x1df96 — promote the just-seen symbol, swapping nodes to keep freq sorted.
  update(c0) {
    const { freq, prnt, son } = this;
    if (freq[R] === this.maxFreq) this.reconst();
    let c = prnt[c0 + T];
    do {
      const k = ++freq[c];
      if (k > freq[c + 1]) {
        let l = c + 2;
        while (k > freq[l]) l++;
        l--;
        freq[c] = freq[l];
        freq[l] = k;
        const i = son[c];
        prnt[i] = l;
        if (i < T) prnt[i + 1] = l;
        const j = son[l];
        son[l] = i;
        prnt[j] = c;
        if (j < T) prnt[j + 1] = c;
        son[c] = j;
        c = l;
      }
      c = prnt[c];
    } while (c !== 0);
  }
}

export function lzhDecompress(src) {
  const expected = src[0] | (src[1] << 8) | (src[2] << 16) | (src[3] << 24);
  const out = new Uint8Array(expected >>> 0);
  let si = 4;
  let di = 0;

  // MSB-first bit reader, one byte at a time (0x1dd48 / 0x1df2f).
  let acc = 0;
  let left = 0;
  const bit = () => {
    if (left === 0) { acc = src[si++]; left = 8; }
    const b = (acc >> 7) & 1;
    acc = (acc << 1) & 0xff;
    left--;
    return b;
  };

  const models = [new Model(0x0e00), new Model(0x1c00), new Model(0x0200), new Model(0x0800), new Model(0x0480)];

  const decode = (m) => {
    const { son } = m;
    let c = son[R];
    while (c < T) c = son[c + bit()];
    c -= T;
    m.update(c);
    return c;
  };

  let literalRun = true;
  while (di < out.length) {
    if (literalRun) {
      const n = decode(models[3]);
      if (n === 0) { literalRun = false; continue; }
      for (let k = 0; k < n; k++) out[di++] = decode(models[4]);
      if (di >= out.length) break;
      literalRun = false;
      continue;
    }
    const length = decode(models[0]);
    if (length === 0) { literalRun = true; continue; }
    // length 2 carries no high offset byte
    const high = length !== 2 ? decode(models[1]) : 0;
    const low = decode(models[2]);
    const offset = ((high << 8) | low) + 1;
    let from = di - offset;
    for (let k = 0; k < length; k++) out[di++] = out[from++];
    if (di >= out.length) break;
    literalRun = bit() === 1;
  }

  return { out, produced: di, consumed: si };
}
