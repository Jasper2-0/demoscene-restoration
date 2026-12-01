// spectrum.js — the audio spectrum level the timeline's SpectrumBindings receive.
//
// Source: work/re/specs/spectrum.md (section numbers are that file's).
//   §2  FUN_0069e830: 256 consecutive LEFT-channel int16 samples from the play cursor,
//       converted to float32 (raw -32768..32767, no scaling, no window);
//   §3  FUN_0069fd30: zero-padded to 512 points (bit-reversed fill, FUN_006a02a0), an
//       unscaled forward radix-2 FFT in float32 whose twiddles are ACCUMULATED by
//       w *= wm from (1, 0) for every block, then magnitudes sqrt(re² + im²) of bins
//       0..255;
//   §4  FUN_0068c900: level = clamp((Σ_{i<16} mag[i] / 500000) / 16, 0, 1), accumulated
//       in the listing's order.
// Every + − × ÷ √ is rounded to float32 (f = Math.fround), in the listing's operand order.
// sin/cos are evaluated in double by the CRT and stored to float32 (§3.3): f(Math.sin(x)).
//
// The PCM is the caller's: interleaved int16 stereo, as the original's DirectSound buffer
// holds it (audio.js Soundtrack.pcm). Which decoder produced it matters at the 1e-4 level
// (§1, §7) — see audio.js.
const f = Math.fround;

const SIZE = 2;                           // the only size the show uses (caller 0x68c9bf)
const N = 2 * (0x40 << SIZE);             // 512 (switch 69fd99 + shl 69fdf2)
const SAMPLES = N / 2;                    // 256 (n2 / 2 in 0069e830)
const K = f(2 * f(Math.PI));              // 0x8be454, static initialiser 795e3e: 2.0 * pi(float)

// FUN_006a0240: log2 by right shifts
function bitCount(n) { let c = 0; for (;;) { n >>= 1; if (n === 0) break; c++; } return c; }
// FUN_006a0380: reverse the low `bits` bits of v
function bitReverse(v, bits) { let r = 0; while (bits !== 0) { r <<= 1; if (v & 1) r |= 1; v >>= 1; bits--; } return r; }

const BITS = bitCount(N);                 // 9
const REV = Int32Array.from({ length: N }, (_, i) => bitReverse(i, BITS));
// the static complex work array at 0x8bc448
const re = new Float32Array(N);
const im = new Float32Array(N);
const mag = new Float32Array(SAMPLES);
const input = new Float32Array(SAMPLES);


// -> Float32Array(256) of magnitudes, the array FUN_0069e830 returns (reused per call)
export function spectrum(pcm, cursorFrames) {
  const frames = pcm.length >> 1;
  for (let i = 0; i !== SAMPLES; i++) {
    const k = cursorFrames + i;
    // Past the end of the decoded buffer (the last 256 frames of the 154.517 s track and
    // after it, show time 154.511 .. 155.0): what the original reads there is UNKNOWN —
    // its Lock would return fewer bytes than asked and the "Track finished?" enforcement
    // would fail, yet the author's own complete run (the shipped log.txt, ending in 'Finish')
    // contains no such failure, so a real DirectSound cursor never got there. It is also
    // UNOBSERVABLE: every effect bound to the spectrum has stopped by 147.124 s (Plasma's
    // last event) and nothing at all is drawn after 152.864 s. Missing samples read as 0.
    if (k < 0 || k >= frames) {
      input[i] = 0;
    } else input[i] = pcm[2 * k];        // movsx word [p + 4*i] ; fild ; fstp dword
  }

  // FUN_006a02a0: bit-reversed fill, zero padding
  for (let i = 0; i !== N; i++) {
    const j = REV[i];
    re[i] = j < N / 2 ? input[j] : 0;
    im[i] = 0;
  }

  // the butterflies (§3.6)
  let m = 2;
  for (let s = 1; s <= BITS; s++) {
    const ang = f(-K / m);               // fld K ; fchs ; fidiv m
    const wmi = f(Math.sin(ang));        // FUN_0053bfe0, 2nd ctor arg
    const wmr = f(Math.cos(ang));        // FUN_0053bf50, 1st ctor arg
    const half = m / 2;
    for (let k = 0; k !== N; k += m) {
      let wr = 1; let wi = 0;
      for (let j = 0; j !== half; j++) {
        const a = k + j + half; const b = k + j;
        const xr = re[a]; const xi = im[a];
        // t = w * x  (FUN_0069fa50 with this = w, v = x: v.re*this.re - v.im*this.im, …)
        const tr = f(f(xr * wr) - f(xi * wi));
        const ti = f(f(xi * wr) + f(xr * wi));
        const ur = re[b]; const ui = im[b];
        re[b] = f(tr + ur); im[b] = f(ti + ui);    // FUN_0069eed0: t.re + u.re (v + this)
        re[a] = f(ur - tr); im[a] = f(ui - ti);    // FUN_0069ef80: u - t
        // w = w * wm  (this = w, v = wm)
        const nr = f(f(wmr * wr) - f(wmi * wi));
        const ni = f(f(wmi * wr) + f(wmr * wi));
        wr = nr; wi = ni;
      }
    }
    m <<= 1;
  }

  // magnitudes of bins 0 .. N/2-1, written over the input array (6a0072..6a0080)
  for (let i = 0; i !== SAMPLES; i++) mag[i] = f(Math.sqrt(f(f(re[i] * re[i]) + f(im[i] * im[i]))));
  return mag;
}

// FUN_0068c900 (68c9cc..68ca35): the level every SpectrumBinding receives
// EVIDENCE: wunderbar.engine [PROVEN]
export function spectrumLevel(pcm, cursorFrames) {
  const s = spectrum(pcm, cursorFrames);
  const D = f(500000);                   // [0x8297ac]
  let acc = 0;
  for (let i = 0; i !== 0x10; i++) acc = f(f(s[i] / D) + acc);   // divss ; addss acc
  acc = f(acc / 16);                     // divss [0x7b89dc]
  return acc < 0 ? 0 : acc > 1 ? 1 : acc; // FUN_005457a0(acc, 0, 1)
}
