# Audio spectrum: PCM buffer, `FUN_0069e830`, the FFT `FUN_0069fd30`, and the level

Artifact: `BH04 wunderbar.exe` sha256 `2b6716f4…4500`. All addresses are VAs in that image.
Status words as in `AGENTS.md`. Every arithmetic statement below was read from the
objdump/Ghidra LISTING (`re.py fn … all`, `re.py c … --dis`), not from the decompile.

## 0. Result in one paragraph

Each frame the effect manager asks the Ogg player for `spectrum(track 0, size 2)`. The
player reads **256 consecutive LEFT-channel int16 samples** of the fully decoded track
starting at the DirectSound play cursor, converts them to float32, zero-pads them to
**512** points, runs an **unwindowed, unscaled forward radix-2 FFT** (twiddle
`e^(-2*pi*i/m)`, incrementally multiplied, all in float32), and overwrites the same float
array with the **magnitudes `sqrt(re^2+im^2)` of bins 0..255**. The manager's level is
`clamp((sum_{i<16} (mag[i] / 500000)) / 16, 0, 1)`.

**Numerically verified against two recordings** (section 7): implementing exactly the
pseudocode below over a libvorbis decode of `oggs/verdammt.ogg` reproduces the recorded
`Flash` material constant to every printed digit at show time 25 s and 33 s.

## 1. How the sound buffer is filled — `FUN_0069dc40` (oggplayerdx.cpp) — PROVEN

The whole Ogg file is decoded once, at load, into one static DirectSound buffer.

```
FUN_0069dc40(this = player, track, filename):
  enforce(m_device)                      ; player+0x464 = IDirectSound*
  enforce(track < 0x20)                  ; "Trackpool saturation"   69dca9
  f  = fopen(filename, "rb")
  ov_open(f, &vf /*player+8*/, 0, 0)     ; 6a1730
  vi = ov_info(&vf, -1)                  ; 6a3420
  WAVEFORMATEX wf = 0 (0x12 bytes):
     wFormatTag = 1; nChannels = vi->channels (u16 at vi+4); nSamplesPerSec = vi->rate (vi+8)
     nAvgBytesPerSec = channels * rate * 2; nBlockAlign = channels * 2; wBitsPerSample = 16
     cbSize = 0x12                       ; sic (69dd11 writes 0x12 into the last WORD)
  DSBUFFERDESC d = 0 (0x24 bytes): dwSize = 0x24; dwFlags = 0; dwBufferBytes = 0x2655100; lpwfxFormat = &wf
  IDirectSound::CreateSoundBuffer(&d, &tmp, 0)              ; vtbl+0x0c
  tmp->Lock(0, 0x2655100, &p, &n, 0, 0, 2)                  ; vtbl+0x2c
  pos = 0; got = 1
  while (got != 0 && pos < n):
      got = ov_read(&vf, p + pos, n - pos, /*bigendian*/0, /*word*/2, /*signed*/1, &bitstream)   ; 6a34c0
      pos += got
  tmp->Unlock(p, n, 0, 0)                                   ; vtbl+0x4c
  d.dwBufferBytes = pos
  CreateSoundBuffer(&d, &m_track[track].m_soundBuffer, 0)   ; player+0x2ec+track*0xc
  buf->Lock(0, pos, &q, &pos, 0, 0, 2); memcpy(q, p, pos); buf->Unlock(...)
  tmp->Release(); ov_clear(&vf); fclose(f)
  m_track[track].size   (player+0x2e8+track*0xc) = pos
  m_track[track].active (player+0x2e5+track*0xc) = 1
```

Evidence (ov_read argument order and the loop bound):

```
69ddf7: cmp  dword ptr [ebp - 0xb0], 0x0      ; got
69ddfe: je   0x69de5e
69de00: mov  eax, dword ptr [ebp - 0x98]      ; pos
69de06: cmp  eax, dword ptr [ebp - 0x8c]      ; n = 0x2655100
69de0c: jae  0x69de5e
69de0e: lea  eax, [ebp - 0xa4] ; push eax     ; &bitstream
69de15: push 0x1                              ; signed
69de17: push 0x2                              ; word = 16 bit
69de19: push 0x0                              ; little endian
69de1b..69de27: push (n - pos)
69de28..69de34: push (p + pos)
69de3c: call ->6a34c0
```

Consequences for a port:

- The buffer is **interleaved 16-bit little-endian PCM, channel count and rate taken
  from the stream** (PROVEN). For `oggs/verdammt.ogg` that is stereo 44.1 kHz
  (OBSERVED: NOTES.md, and 27 256 800 decoded bytes = 154.517 s x 176 400 B/s), so the
  play cursor is a byte offset `4 * sampleFrame` and sample frame `k`'s left channel is
  the int16 at byte `4k`.
- Capacity is `0x2655100` = 40 194 304 bytes (227.86 s of 44.1 kHz stereo); longer
  music would be silently truncated. `verdammt.ogg` fits.
- The int16 values are whatever **libvorbis `ov_read`** (static "20020717" build)
  produces. A different Vorbis decoder is NOT interchangeable: FFmpeg's native decoder
  differs from libvorbis by +-1 LSB on half the samples of this file and moves the level
  by 1.0e-4 relative (measured, section 7). The port must index PCM baked by a
  libvorbis decode.
- Playback is `Play(0, 0, 0)` — not looping (`FUN_0069e1e0`, enforcement string at
  0x82af78 names the call).

## 2. `FUN_0069e830(this = player, track, size)` — player vtable slot +0x20 — PROVEN

Called by the effect manager as `player->vtbl[+0x20](0, 2)`:

```
68c9b3: push 0x2
68c9b5: push 0x0
68c9bf: call dword ptr [eax + 0x20]
68c9c9: mov  dword ptr [ebp - 0x14], eax       ; float* spectrum
```

```
FUN_0069e830(track, size):
  assert m_track[track].m_active
  buf->GetCurrentPosition(&playCursor, NULL)              ; vtbl+0x10  (call at 69e8ae)
  n2    = (0x40 << size) << 1                             ; [ebp-0x20]   size 2 -> 512
  bytes = n2 << 1                                         ; [ebp-0x2c]   size 2 -> 1024
  buf->Lock(playCursor, bytes, &p, &got, NULL, NULL, 0)   ; vtbl+0x2c
  enforce(bytes == got)        ; "numBytes == sampleBytes" / "Track finished?"
  out = &m_spectrum[0]         ; float array owned by the player (player+0x2d8, FUN_0069eb70(0))
  for (i = 0; i != n2 / 2; i++)                           ; size 2 -> 256 iterations
      out[i] = (float) *(int16*)(p + 4*i)                 ; movsx word [p + 2*(i<<1)] ; fild ; fstp dword
  buf->Unlock(p, got, NULL, 0)
  FUN_0069fd30(out, size)                                 ; in-place transform, this = player
  return out
```

```
69e8b8: mov  eax, 0x40
69e8bd: mov  ecx, dword ptr [ebp + 0xc]     ; size
69e8c0: shl  eax, cl
69e8c2: shl  eax                            ; n2 = (0x40<<size)*2
69e8c4: mov  dword ptr [ebp - 0x20], eax
69e8ca: shl  eax
69e8cc: mov  dword ptr [ebp - 0x2c], eax    ; bytes
...
69e95f: mov  eax, dword ptr [ebp - 0x20]
69e962: cdq ; sub eax, edx ; sar eax        ; n2 / 2
69e967: cmp  dword ptr [ebp - 0x68], eax
69e96a: je   0x69e98f
69e96c: mov  eax, dword ptr [ebp - 0x68]
69e96f: shl  eax                            ; 2*i  (int16 index)
69e971: mov  ecx, dword ptr [ebp - 0x50]
69e974: movsx edx, word ptr [ecx + 2*eax]   ; byte offset 4*i -> LEFT channel of frame i
69e97e: fild dword ptr [ebp - 0x130]
69e98a: fstp dword ptr [ecx + 4*eax]        ; out[i]
```

Samples read: frames `cursor/4 .. cursor/4 + 255`, channel 0, no scaling (raw int16
range -32768..32767 as float). No window function is applied anywhere.

Edge: the Lock passes NULL for the wrap pointers, so within 1024 bytes of the end of the
buffer `got < bytes` and the enforcement fails ("Track finished?"). The show's last stop
time (152.864 s) is before the end of the track (154.517 s), so the shipped timeline
does not get there at nominal speed. What the enforcement helper `FUN_0056fe60` does on
failure (throw? log?) is NOT READ.

## 3. `FUN_0069fd30(this, float* buf, int size)` — the transform — PROVEN

Static storage: complex array at `0x8bc448` (8 bytes per element: float re, float im;
0x2000 bytes = room for 1024 elements). Static float `K` at `0x8be454`.

### 3.1 Sizes

Jump table at 0x6a0127 = {69fd79, 69fd89, 69fd99, 69fda9} (read from the image):

| size arg | `length` set by the switch | after `shl` at 69fdf2 = FFT size N | input samples (from 0069e830) | outputs written |
|---|---|---|---|---|
| 0 | 0x40  | 128  | 64  | 64  |
| 1 | 0x80  | 256  | 128 | 128 |
| 2 | 0x100 | **512**  | **256** | **256** |
| 3 | 0x200 | 1024 | 512 | 512 |
| other | assert "false" (oggplayerbase.cpp) | | | |

```
69fd99: mov  dword ptr [ebp - 0x14], 0x100     ; case 2
...
69fdef: mov  eax, dword ptr [ebp - 0x14]
69fdf2: shl  eax                                ; N = 2 * length
69fdfb: mov  dword ptr [ebp - 0x14], eax
```

Only size 2 is used by the show (the single caller of slot +0x20 is 0x68c9bf).

### 3.2 The constant `K` = 2*pi (float32)

`0x8be454` is in zero-initialised data; a static initialiser at 0x795e20 writes it:

```
795e3e: fld  dword ptr [0x7b1554]      ; 2.0            (re.py f32: 0x40000000)
795e44: fmul dword ptr [0x82b3cc]      ; 3.1415927410125732  (0x40490fdb)
795e4a: fstp dword ptr [0x8be454]
```

`K = fround(2.0 * fround(pi)) = 6.2831854820251465` (0x40c90fdb; the product is exact).

### 3.3 Which wrapper is sin and which is cos

- `FUN_0053bfe0` -> thunk 51696e -> `0x53c000` -> `call 0x6bfd44`; 0x6bfd62 is `fsin`
  (error-name string "sin" at 0x6bfd7c). **`FUN_0053bfe0` = sin.**
- `FUN_0053bf50` -> thunk 517152 -> `0x53bf70` -> `call 0x6bfbd4`; 0x6bfbf2 is `fcos`
  (string "cos"). **`FUN_0053bf50` = cos.**

Both wrappers widen the float argument to double (`fld dword; fstp qword`), call the CRT
routine, and the caller stores the result with `fstp dword` (float32). The CRT routine
checks the control word against 0x27f and loads 0x27f (53-bit precision) if it differs
(`6bfd54: cmp word ptr [esp], 0x27f / je / fldcw [0x82df18]`; the word at 0x82df18 is
0x027f), so the trig itself is evaluated in double precision even though the render
thread runs at 24-bit precision. Port: `fround(Math.sin(x))`, `fround(Math.cos(x))`
with `x` already a float32 — "apart from sin/cos rounding" (x87 `fsin`/`fcos` vs. the
JS engine's libm can differ in the last float32 bit only in rare cases; not measured
per value, but the end-to-end check in section 7 is exact).

`sqrt` (`FUN_0053c800` -> 0x53c820 -> CRT 0x6c0934, `fsqrt` at 0x6c095c): same pattern.
Port: `fround(Math.sqrt(x))` with x float32 (correctly rounded either way).

### 3.4 Complex helpers (all float32, operand order as listed)

`struct C { float re; float im; }`.

| function | meaning | evidence |
|---|---|---|
| `FUN_0069f6f0(this, a, b)` | `this.re = a; this.im = b` (constructor) | 69f716..69f721 |
| `FUN_0069f740(this, C* s)` | copy-construct | |
| `FUN_0069f7f0(this, C v)` | assign from by-value C | |
| `FUN_0069fa50(this, C v)` (`*=`) | `re' = v.re*this.re - v.im*this.im; im' = v.im*this.re + v.re*this.im` (both from the OLD this) | below |
| `FUN_0069f990(this, C v)` (`+=`) | `this.re = v.re + this.re; this.im = v.im + this.im` | `fld [ebp+8]; fadd [eax]` |
| `FUN_0069f9f0(this, C v)` (`-=`) | `this.re = this.re - v.re; this.im = this.im - v.im` | `fld [eax]; fsub [ebp+8]` |
| `FUN_0069f030(C* r, C a, C b)` | `t = a; t *= b; *r = t` | calls thunk 51acee -> 69fa50 |
| `FUN_0069eed0(C* r, C a, C b)` | `t = a; t += b; *r = t` | calls thunk 51c071 -> 69f990 |
| `FUN_0069ef80(C* r, C a, C b)` | `t = a; t -= b; *r = t` | calls thunk 51e074 -> 69f9f0 |
| `FUN_0069f470(C v)` -> ST0 | `sqrt(v.re*v.re + v.im*v.im)` | below |

```
0069fa76  FLD  dword ptr [EBP + 0x8]      ; v.re
0069fa79  FMUL dword ptr [EAX]            ; * this.re
0069fa7e  FLD  dword ptr [EBP + 0xc]      ; v.im
0069fa81  FMUL dword ptr [ECX + 0x4]      ; * this.im
0069fa84  FSUBP                           ; (v.re*this.re) - (v.im*this.im)
0069fa86  FSTP dword ptr [EBP + -0x14]    ; new re (temp)
0069fa8c  FLD  dword ptr [EBP + 0xc]      ; v.im
0069fa8f  FMUL dword ptr [EAX]            ; * this.re
0069fa94  FLD  dword ptr [EBP + 0x8]      ; v.re
0069fa97  FMUL dword ptr [ECX + 0x4]      ; * this.im
0069fa9a  FADDP                           ; (v.im*this.re) + (v.re*this.im)
0069fa9c  FSTP dword ptr [EBP + -0x20]    ; new im (temp), then both temps stored
```

```
0069f48e  FLD  dword ptr [EBP + 0x8]      ; re
0069f491  FMUL dword ptr [EBP + 0x8]
0069f494  FLD  dword ptr [EBP + 0xc]      ; im
0069f497  FMUL dword ptr [EBP + 0xc]
0069f49a  FADDP                           ; re*re + im*im
0069f49d  FSTP dword ptr [ESP]            ; -> float32 argument
0069f4a0  CALL -> 53c800 (sqrt)
```

(`FSUBP`/`FADDP` with no operands: ST1 op ST0 with ST1 the first-loaded product, i.e.
`first - second` / `first + second` as written above.)

### 3.5 Bit reversal and input fill — `FUN_006a02a0(float* in, C* out, int N)`

```
bits = FUN_006a0240(N)        ; count of right-shifts until zero after the first: log2(N). N=512 -> 9
for (i = 0; i != N; i++):
    j = FUN_006a0380(i, bits) ; reverse the low `bits` bits of i
    if (j < N/2)  out[i].re = in[j]      ; raw 32-bit copy
    else          out[i].re = 0.0
    out[i].im = 0.0
```

```
006a02fa  MOV EAX,[EBP + 0x10] ; CDQ ; SUB EAX,EDX ; SAR EAX,1     ; N/2
006a0302  CMP [EBP + -0x20],EAX                                     ; j ? N/2
006a0305  JGE 0x006a031b                                            ; j >= N/2 -> zero
006a0313  MOV EDX,[ESI + EDX*0x4] ; MOV [ECX + EAX*0x8],EDX         ; out[i].re = in[j]
006a0321  MOV dword ptr [ECX + EAX*0x8],0x0                          ; out[i].re = 0
006a032e  MOV dword ptr [ECX + EAX*0x8 + 0x4],0x0                    ; out[i].im = 0
```

`FUN_006a0240(n)`: `c = 0; loop { n >>= 1; if (n == 0) break; c++ }; return c`.
`FUN_006a0380(v, bits)`: `r = 0; while (bits != 0) { r <<= 1; if (v & 1) r |= 1; v >>= 1; bits--; } return r`.

So the time-domain signal is `x[0..N/2-1] = samples`, `x[N/2..N-1] = 0` — **zero
padding to twice the length, no window** — written in bit-reversed order.

### 3.6 The butterflies, and the output

```
FUN_0069fd30(buf, size):
  N    = 2 * {64,128,256,512}[size]
  a    = (C*)0x8bc448
  FUN_006a02a0(buf, a, N)                           ; 69fe21
  bits = FUN_006a0240(N)                            ; [ebp-0x2c]
  m = 2                                             ; [ebp-0x38]
  for (s = 1; s <= bits; s++):                      ; 69fe6e: cmp s, bits / jg exit
      ang = fround( (-K) / (float)m )               ; fld K; fchs; fidiv m; fstp dword
      wm.im = fround(sin(ang))                      ; FUN_0053bfe0, pushed first  = 2nd ctor arg
      wm.re = fround(cos(ang))                      ; FUN_0053bf50, pushed last   = 1st ctor arg
      for (k = 0; k != N; k += m):                  ; 69fed8: cmp k, N / je
          w = C(1.0, 0.0)                           ; push 0 ; push 0x3f800000
          for (j = 0; j != m/2; j++):               ; 69ff05..69ff10
              t = w * a[k + j + m/2]                ; FUN_0069f030(&t, w, a[k+j+m/2])
                    ; t.re = fround( fround(x.re*w.re) - fround(x.im*w.im) )
                    ; t.im = fround( fround(x.im*w.re) + fround(x.re*w.im) )     x = a[k+j+m/2]
              u = a[k + j]
              a[k + j]       = u + t                ; FUN_0069eed0: re = fround(t.re + u.re), im = fround(t.im + u.im)
              a[k + j + m/2] = u - t                ; FUN_0069ef80: re = fround(u.re - t.re), im = fround(u.im - t.im)
              w = w * wm                            ; FUN_0069f030(&tmp, w, wm); w = tmp
                    ; w.re' = fround( fround(wm.re*w.re) - fround(wm.im*w.im) )
                    ; w.im' = fround( fround(wm.im*w.re) + fround(wm.re*w.im) )
      m = m << 1
  for (i = 0; i != N/2; i++):                       ; 6a0072..6a0080
      buf[i] = fround( sqrt( fround( fround(a[i].re*a[i].re) + fround(a[i].im*a[i].im) ) ) )
  ; returns N/2 in EDX:EAX; the caller ignores it
```

Evidence for the twiddle (operand order of the division and the push order):

```
69fe7a: fld   dword ptr [0x8be454]     ; K
69fe80: fchs                           ; -K
69fe82: fidiv dword ptr [ebp - 0x38]   ; ST0 / m  = -K / m
69fe85: push  ecx
69fe86: fstp  dword ptr [esp]
69fe89: call  ->53bfe0                 ; sin
69fe8e: fstp  dword ptr [esp]          ; result replaces the arg slot: stays pushed = LAST ctor arg (im)
69fe91: fld   dword ptr [0x8be454]
69fe97: fchs
69fe99: fidiv dword ptr [ebp - 0x38]
69fe9c: push  ecx
69fe9d: fstp  dword ptr [esp]
69fea0: call  ->53bf50                 ; cos
69fea5: fstp  dword ptr [esp]          ; pushed last = FIRST ctor arg (re)
69fea8: lea   ecx, [ebp - 0x54]        ; &wm
69feab: call  ->69f6f0                 ; wm = C(cos, sin)
```

Evidence for the butterfly's argument roles (thiscall temporaries; the LAST push before a
call is its FIRST argument):

```
69ff16..69ff29: lea eax, [a + 8*(k + j + m/2)]
69ff31: push eax ; call ->69f740        ; by-value copy  -> 2nd value arg  (b = a[k+j+m/2])
69ff3c: lea edx, [ebp - 0x70]           ; w
69ff3f: push edx ; call ->69f740        ; by-value copy  -> 1st value arg  (a = w)
69ff45: lea eax, [ebp - 0x8c] ; push eax ; call ->69f030     ; t = w * a[k+j+m/2]
69ff54..69ff67: copy a[k+j] into [ebp-0x9c]                  ; u
69ff76: lea eax,[ebp-0x8c] ; push ; call 69f740   ; b = t
69ff87: lea edx,[ebp-0x9c] ; push ; call 69f740   ; a = u
69ff93: push esi ; call ->69eed0                  ; u + t
69ff9c..69ffa8: ecx = &a[k+j] ; call ->69f7f0     ; a[k+j] = u + t
69ffb7..69ffd5: same with ->69ef80                ; u - t
69ffdd..69fff3: ecx = &a[k+j+m/2] ; call ->69f7f0 ; a[k+j+m/2] = u - t
6a0002: lea eax,[ebp-0x54] ; push ; call 69f740   ; b = wm
6a0010: lea edx,[ebp-0x70] ; push ; call 69f740   ; a = w
6a0019: push esi ; call ->69f030                  ; w * wm
6a0022: lea ecx,[ebp-0x70] ; call ->69f7f0        ; w = w * wm
```

Properties:

- **Direction/sign:** `wm = exp(-i*2*pi/m)` — a forward DFT, `X[k] = sum x[n] e^(-2*pi*i*k*n/N)`.
- **Scaling:** none (no 1/N, no 1/sqrt(N)).
- **Twiddles are accumulated** by repeated float32 multiplication `w *= wm` from
  `(1,0)`, restarted for every block `k`; they are NOT recomputed with sin/cos per `j`.
  Only `bits` (= 9 for size 2) sin and 9 cos calls happen per transform, with arguments
  `fround(-K/2), fround(-K/4), …, fround(-K/512)`.
- **Output:** magnitude (not squared) of bins `0 .. N/2-1`, written over the input
  array. For size 2: 256 magnitudes of a 512-point transform of 256 samples; bin `b`
  is centred on `b * rate / 512` (86.13 Hz per bin at 44.1 kHz).
- **Precision:** every `+ - *` is rounded to float32 (render thread at 24-bit precision
  control, NOTES.md "Arithmetic"; additionally every helper stores its result through a
  32-bit `fstp` before the next use). Whether this function runs on the render thread is
  implied by its only caller (the effect manager's per-frame update) but the thread was
  not separately probed; the float32 model is confirmed by section 7.

## 4. The level — `FUN_0068c900` — PROVEN (listing 68c9cc..68ca35)

```
acc = 0.0f                                   ; movss xmm0,[0x7b1b70] = 0.0
for (i = 0; i != 0x10; i++):
    acc = fround( fround(spectrum[i] / 500000.0f) + acc )   ; divss [0x8297ac] ; addss acc
acc = fround(acc / 16.0f)                    ; divss [0x7b89dc]
level = FUN_005457a0(acc, 0.0f, 1.0f)        ; clamp(x, lo, hi): push 0x3f800000 ; push 0 ; push acc
```

```
68c9f7: movss xmm0, dword ptr [eax + 4*edx]     ; spectrum[i]
68c9fc: divss xmm0, dword ptr [0x8297ac]        ; / 500000.0   (f32 0x48f42400)
68ca04: addss xmm0, dword ptr [ebp - 0x18]      ; + acc
68ca09: movss dword ptr [ebp - 0x18], xmm0
68ca10: movss xmm0, dword ptr [ebp - 0x18]
68ca15: divss xmm0, dword ptr [0x7b89dc]        ; / 16.0       (f32 0x41800000)
```

Bins 0..15 = DC to 1.29 kHz. Each `SpectrumBinding` then writes
`param = (max - min) * level + min` (`fsubr [max]` on ST0=min, `fmul level`, `fadd min`
at 68ca9b..68caa1; Var value at +0x2c through `FUN_0068d680`). All bindings get the same
level; the XML `Frequency` attribute is not consulted here.

## 5. Reference implementation shape (float32, `f = Math.fround`)

```
function spectrumLevel(pcmInt16Interleaved, cursorBytes) {
  const n = 256, N = 512, bits = 9, K = f(2 * f(Math.PI));     // 6.2831854820251465
  const re = new Float32Array(N), im = new Float32Array(N);
  for (i in 0..N-1) { j = bitrev(i, 9); re[i] = j < 256 ? pcm[(cursorBytes >> 1) + 2*j] : 0; }
  for (s = 1, m = 2; s <= bits; s++, m <<= 1) {
    ang = f(-K / m); wmr = f(Math.cos(ang)); wmi = f(Math.sin(ang));
    for (k = 0; k != N; k += m) { wr = 1; wi = 0;
      for (j = 0; j != m/2; j++) { a = k + j + m/2;
        tr = f(f(re[a]*wr) - f(im[a]*wi)); ti = f(f(im[a]*wr) + f(re[a]*wi));
        ur = re[k+j]; ui = im[k+j];
        re[k+j] = f(tr + ur); im[k+j] = f(ti + ui);
        re[a]   = f(ur - tr); im[a]   = f(ui - ti);
        nr = f(f(wmr*wr) - f(wmi*wi)); ni = f(f(wmi*wr) + f(wmr*wi)); wr = nr; wi = ni; } } }
  acc = 0;
  for (i = 0; i != 16; i++) acc = f(f(f(Math.sqrt(f(f(re[i]*re[i]) + f(im[i]*im[i])))) / 500000) + acc);
  return clamp(f(acc / 16), 0, 1);
}
```

(This is a restatement of sections 3–4 for the implementer, not port code; only the 16
magnitudes the manager reads need computing, but all 256 are written by the original.)

## 6. Object layout relied on

| offset | meaning | how known |
|---|---|---|
| player+0x008 | `OggVorbis_File` | passed to ov_open/ov_info/ov_read/ov_clear |
| player+0x2d8 | float array object for the spectrum (`FUN_0069eb70(index)` -> `base + 4*index`) | 69e93c..69e945 |
| player+0x2e5 + 0xc*track | `m_track[track].m_active` (byte) | assert string 0x82b040 |
| player+0x2e8 + 0xc*track | decoded byte count | 0069dc40 tail |
| player+0x2ec + 0xc*track | `m_track[track].m_soundBuffer` (IDirectSoundBuffer*) | enforcement strings 0x82af78.. |
| player+0x464 | `m_device` (IDirectSound*) | enforcement string 0x82aed0 |
| 0x8bc448 | static complex work array (1024 x 8 bytes) | 69fe18, 69fe29 |
| 0x8be454 | static float K = 2*pi | 795e4a |

## 7. Numeric verification against recordings — what was reproduced

Probe (scratch, not committed): the pseudocode of section 5 in Node with `Math.fround`
after every operation, over `oggs/verdammt.ogg` (sha256 `cc16d1d7a803d521…`) decoded to
s16le, cursor `round(showSeconds * 44100) * 4` bytes (the oracle hook's cursor model,
`cursor_model=1`, NOTES.md). Compared with the pixel-shader constant
`materialAmbient` of the `Flash` overlay draw (`Ortho.vsh`/`Overlay.psh`), which
`Flash::frame` (0x52f3c0) sets to its `Strength` Var four times over, and `Strength`
is spectrum-bound with `Min=0 Max=0.74604` in `demo.xml`:

| recording | show time | recorded `materialAmbient` | computed `fround(0.74604f * level)`, libvorbis PCM (SoX) | same, FFmpeg native Vorbis PCM |
|---|---|---|---|---|
| `oracle/out/f25` draw #4 (and `g25`, an independent stepped run) | 25.000 s | 0.0835389122 (`g25/wbtrace.log` line 996) | 0.08353891223669052  | 0.08354749530553818 |
| `oracle/out/f33` draw #4 (and `g33`, an independent stepped run) | 33.000 s | 0.134034976 (`g33/wbtrace.log` line 983) | 0.13403497636318207 | 0.1340491771697998 |

- With libvorbis PCM both values agree to every digit the trace prints (9 significant
  digits, i.e. the same float32), in jumped (f) and stepped (g) runs alike.
- Decoders used for the comparison: SoX (links libvorbis) and FFmpeg 9.0.2's native
  Vorbis decoder; the two decodes differ by at most 1 LSB on 6 815 993 of 13 628 400
  samples.
- Sensitivity, so the match is not vacuous (figures computed on the FFmpeg decode):
  shifting the window by -1 / +1 sample frame gives 0.0831200 / 0.0839490 at 25 s
  (0.5 % each way); using the right channel gives 0.1160524 at 25 s; the FFmpeg
  decode itself is off by 1.0e-4 relative. So the
  recording pins: left channel, window start exactly at the cursor, 256 samples,
  magnitude (linear) output, bins 0..15, the /500000 and /16 constants and the binding
  formula. It does NOT separately pin bins 16..255 or sizes 0, 1, 3 (never consumed).
- The float32 FFT's first 16 magnitudes agree with a float64 direct DFT of the same
  zero-padded 512 points to 3e-6 relative (sanity check of the transform's shape).

Status of the chain: PROVEN from the listing (sections 1–4) and OBSERVED to reproduce two
recorded values exactly (this section).

## UNKNOWN / NOT READ

- **The real play cursor's granularity.** `GetCurrentPosition` under real DirectSound
  advances in driver-dependent steps and is not sample-locked to the show clock (the
  show clock is a separate wall-clock timer — NOTES.md "The clock"). The oracle replaces
  it with `round(showSeconds*44100)*4`. What the cursor was on the author's machine is
  unknowable from the binary; a port has to adopt a model (the oracle's is the one the
  recordings were made with).
- `FUN_0056fe60` (the "Enforcement" helper): behaviour on failure not read — matters only
  for the end-of-track case in section 2.
- libvorbis internals (`ov_read` at 0x6a34c0 and below) not read; the claim "equals a
  current libvorbis decode" is OBSERVED via the two matches above (SoX's decode), not
  proven sample-for-sample over the whole track. Next probe: dump the DirectSound
  buffer from the oracle and `cmp` it with the baked PCM.
- Whether x87 `fsin`/`fcos` and the JS engine's `Math.sin/cos` agree after float32
  rounding for all nine arguments `fround(-K/2^s)`, s=1..9: not checked value by value
  (the end-to-end result matches; a mismatch in a last bit would most likely have shown).
  Next probe: read the nine `wm` pairs from the oracle's memory at 0x69feab.
- Sizes 0, 1, 3 of the transform are read (table in 3.1) but never exercised.
- Other callers of the spectrum array (editor "Spectrum" panel) not looked for; the
  only caller of player slot +0x20 found is 0x68c9bf.
- `loading.ogg` playback during loading goes through the same loader (assumed; not read).
