// dlz.mjs — decompressor for the container's codec '2' streams.
//
// Transcribed from the routine at 0x1db00 in the final build's LE object 1
// (work/re/disasm/final_obj1.asm). Called by the codec dispatch in files.c at
// 0x1507c as (eax=src, edx=dst): it is handed no length, because the stream is
// self-terminating.
//
// Header: 17 bytes (`add esi,0x11`), of which only the 9-byte magic
// B4 4C CD 21 9D 89 'd' 'l' 'z' is meaningful to us. The routine reads none of
// it — it also computes `sizeStored - 17` into ecx and then immediately
// `xor ecx,ecx`, so the compressed length is genuinely unused.
//
// Bit stream: 16-bit little-endian words, LSB first. The refill happens AFTER
// the bit is taken (`shr bp,1` sets CF, `dec dl` leaves CF alone), so a reader
// that refills first is off by one bit forever.
//
// Grammar, bit by bit:
//   1               -> literal byte, copied from the source
//   0 0 <byte=0xFF> -> end of stream
//   0 0 <byte>      -> match, length 2, offset 0xFF00|byte
//   0 1 <byte> ...  -> match with an extended offset; see below
// Offsets accumulate into the high byte via `rcl bh,1` from 0xFF downwards and
// are sign-extended, so every match is a negative back-reference and the copy
// is intentionally overlapping.

const MAGIC = [0xb4, 0x4c, 0xcd, 0x21, 0x9d, 0x89, 0x64, 0x6c, 0x7a];
export const DLZ_HEADER_BYTES = 17;

export function isDlz(src) {
  return MAGIC.every((b, i) => src[i] === b);
}

export function dlzDecompress(src, expectedSize) {
  if (!isDlz(src)) throw new Error('dlz: bad magic');

  let si = DLZ_HEADER_BYTES;
  let di = 0;
  const out = new Uint8Array(expectedSize);

  let bits = src[si] | (src[si + 1] << 8);
  si += 2;
  let count = 16;

  const bit = () => {
    const b = bits & 1;
    bits >>>= 1;
    if (--count === 0) {
      bits = src[si] | (src[si + 1] << 8);
      si += 2;
      count = 16;
    }
    return b;
  };

  let bh = 0;
  let bl = 0;
  const rclBh = () => { bh = ((bh << 1) | bit()) & 0xff; };

  const copy = (length) => {
    // movsx ebx,bx — the offset is signed, so this is a back-reference.
    let offset = (bh << 8) | bl;
    if (offset & 0x8000) offset -= 0x10000;
    for (let k = 0; k < length; k++) {
      out[di] = out[di + offset];
      di++;
    }
  };

  for (;;) {
    if (bit()) { out[di++] = src[si++]; continue; }   // 0x1dbff literal

    const extended = bit();                            // 0x1dc12
    bl = src[si++];
    bh = 0xff;

    if (!extended) {                                   // 0x1dc2b
      if (bit()) {                                     // 0x1dbdc: 3 more offset bits
        rclBh(); rclBh(); rclBh();
        bh = (bh - 1) & 0xff;
        copy(2);
        continue;
      }
      if (bh === bl) break;                            // 0x1dc3b: 0xFF terminates
      copy(2);
      continue;
    }

    // 0x1db1b — one extra offset bit, then either a length or more offset bits.
    rclBh();
    if (!bit()) {
      // 0x1db3b — up to three further offset bits, each preceded by a stop bit.
      let dh = 2;
      for (let n = 3; n > 0; n--) {
        if (bit()) break;
        rclBh();
        dh = (dh << 1) & 0xff;
      }
      bh = (bh - dh) & 0xff;                           // 0x1db64
    }

    // 0x1db66 — length, unary from 3 upward.
    let dh = 2;
    let length = 0;
    let done = false;
    for (let n = 4; n > 0; n--) {
      dh++;
      if (bit()) { length = dh; done = true; break; }
    }
    if (!done) {
      if (bit()) {                                     // 0x1db8f — 7 or 8
        dh++;
        if (!bit()) { length = dh; } else { length = dh + 1; }
      } else if (bit()) {                              // 0x1dbd3 — long run
        length = src[si++] + 0x11;
      } else {                                         // 0x1dbb7 — 3 bits, 9..16
        let v = 0;
        for (let n = 0; n < 3; n++) v = ((v << 1) | bit()) & 0xff;
        length = (v + 9) & 0xff;
      }
    }
    copy(length);
  }

  return { out, produced: di, consumed: si };
}
