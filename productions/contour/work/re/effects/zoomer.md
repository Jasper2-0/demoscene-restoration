# nixfx/zoomer — the closing zoom (ctor 0x418d90)

Port: `web/js/effects/zoomer.js`. Status labels per AGENTS.md. Addresses are VAs in the pinned
contour.exe; the reading is of the objdump listing (Ghidra's contour.c only as a map). Constants are read
from `.rdata` by address in the port (`M.f32` / `M.f64`), never retyped.

## Verification (OBSERVED, 2026-11-30)

```
$ node productions/contour/work/verify/plan-vs-oracle.mjs full100 --effect=nixfx/zoomer   # exit 0
frame 1101 nixfx/zoomer 60: MATCH oracle layer 0 (19 calls)
frame 1126 nixfx/zoomer 60: MATCH oracle layer 0 (19 calls)
frame 1151 nixfx/zoomer 60: MATCH oracle layer 0 (19 calls)
frame 1176 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1201 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1226 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1251 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1276 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1301 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1326 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1351 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1376 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1401 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1426 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1451 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1476 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1501 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1526 nixfx/zoomer 60: MATCH oracle layer 0 (43 calls)
frame 1551 nixfx/zoomer 60: MATCH oracle layer 0 (29 calls)
frame 1576 nixfx/zoomer 60: MATCH oracle layer 0 (64 calls)
frame 1601 nixfx/zoomer 60: MATCH oracle layer 0 (50 calls)
frame 1626 nixfx/zoomer 60: MATCH oracle layer 0 (40 calls)
frame 1651 nixfx/zoomer 60: MATCH oracle layer 0 (40 calls)
frame 1676 nixfx/zoomer 60: MATCH oracle layer 0 (40 calls)
frame 1701 nixfx/zoomer 60: MATCH oracle layer 0 (40 calls)
frame 1726 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1751 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1776 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1801 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1826 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1851 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1876 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1901 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
frame 1926 nixfx/zoomer 60: MATCH oracle layer 0 (45 calls)
34 port layers of nixfx/zoomer match an oracle layer, 0 do not
```

Every traced frame of the part (1101..1926, every 25th, 100 ms steps) matches call for call, floats
bit-exact, no `????????` wildcard used (the plate routine's vertex field +8 is never written, but the
triangle routine never reads it, so nothing unwritten reaches Direct3D). The traced frames cover every
branch: one plate (1101–1151), two plates with the next one fading in (alpha < 255, blend mode 6: 43
calls) and opaque (29 calls), plate 9 alone after the fold stops (1626–1701), the painting fading
(1576: alpha 192), the logo fading (1726: alpha 0x40) and both opaque (1751–1926).

Sabotage, by hand (edit, run, restore): shifting the painting's start time by 0.1 s fails frames 1576
and 1726 (their alphas pin it, so the per-frame state below is checked); computing the spin angle with
float32 intermediates fails 1126, 1326, 1601, ... The x87 keeps 64-bit-mantissa intermediates; the
port keeps doubles (53 bits) and matches every traced frame. The sabotage separates float32 from
double-or-wider only; double vs extended is not distinguished by any traced frame.

Not covered: the frames between the every-25th traces; whether the plate drawn at a fold boundary
matches when `pow` lands within an ULP of 4·4^n (no traced frame sits there).

## What it does

The reading of the listing. Everything the traced frames exercise is PROVEN (the artifact's listing,
checked by the deterministic oracle above). Two pieces are listing-only and marked so: the destroy
handler (never sent) and the first fold compare using the unrounded st(0) (no traced frame sits at a
fold boundary, so double rounding there is not exercised).

Created at t = 0 (it loads its images then), started by the timeline's message 0x20. The message is
listed after the 108.5 s destroy of jace/linefx and the timeline pass stops at the first event in the
future, so it fires at clock 108.5 s, not 108.0: oracle frame 1087 (clock 108.5 s) is its t = 0.
It is never destroyed; it runs until the process exits.

- **ctor body 0x4186b0**: SYSTEM / MSGSYS / DISPLAY from STDAPI, registers "nixfx"/"zoomer"/
  "messagehandler" (0x418840 → 0x418a80), loads `zoomer\image0a..9a.jpg` (+0x58..+0x7c), `zoomer\
  shun-compo.jpg` (+0x80) and `logo.jpg` (+0x84), and makes their textures (+0x2c..+0x50, +0x54, +0x88).
- **0x20 (start)**: DISPLAY register + rect (0,0,1,1) (the layer goes to the head), TIMER into +0x10.
- **0x1001 (draw, 0x418af2)**, t = float32(TIMER elapsed) (+0x14):
  1. zoom = 2^(0.4·t) · (1/6) (`_CIpow` 0x421d10, base the double 2.0 at 0x4343b8), stored float32 at
     +0x1c. Then folded: while zoom ≥ 4 (the first compare is against the *unrounded* st(0); fsts keeps
     it — listing only) and n < 9: zoom ·= 0.25, n++. So the zoom doubles every 2.5 s and a plate lasts 5 s; plate n
     starts at t = (log2 6 + 2n)/0.4 (n ≥ 1: 11.46 s, 16.46 s, ...), plate 9 at 51.46 s, after which the
     zoom is no longer folded and plate 9 keeps growing.
  2. While n == 7 and zoom > 1: flag +0x20 = 1 and +0x24 = t + 1.0 — rewritten every frame, so it ends
     as (t of the LAST frame on plate 7) + 1 s. This is per-frame state: it depends on the frame times
     (with 100 ms steps, last plate-7 frame t = 46.4 → 47.4 s).
  3. angle = ((t·0.1)·1.4 + π/2) · 3.1415 (constants 0x43439c, 0x434398, double 0x434360, double
     0x434390), x87 intermediates (doubles in the port), stored float32: a slow constant spin, ≈ 0.44 rad/s.
  4. z 0.9; plate n at half-diagonal zoom·1.3, opaque. z 0.5; if n+1 < 10 and zoom > 1: plate n+1 at
     zoom·0.325 (= 1.3/4: the code DRAWS plate n+1 at 1/4 of plate n's size, same centre, same angle, and
     folds the zoom by 0.25 — PROVEN; that the paintings' content registers at 1/4 is the archaeology
     sandbox's cross-correlation measurement, OBSERVED there, not re-measured here), alpha
     ftol((zoom−1)·255) while zoom < 2, else 255. So the next plate fades in over the first half of
     each 5 s plate (zoom 1→2), then sits opaque on top.
  5. If the flag is set and t − (+0x24) > 0: blend mode 6, z 0.1, the painting `shun-compo` as a
     full-screen quad (slot 5, rect (0,0,1,1), texture rect (0,0,1,0.75)), alpha
     min(ftol((t−t0)·128), 255) — a 2 s fade. When ftol((t−t0)·128) > 0x800 (16 s after t0): z 0.05,
     `logo.jpg` the same way, alpha min(that − 0x800, 255).
  6. DISPLAY [4](0) (invalidate).
- **plate 0x4188d0(ctx, tex, angle, size, alpha)**: four corners at angles a, a+π/2, a+π, a+3π/2
  (a = angle + float32 π/2; the offsets are doubles), x = sin·size + 0.5, y = −cos·size·1.333 + 0.5
  (unit space; 1.333 makes the square square on a 4:3 screen), colour alpha<<24 | 0xffffff, UVs
  1/512 .. 1+1/512 (0x3b000000 / 0x3f804000: on the 512² plates, the whole texture shifted by one
  texel). State: SetMode(3,1) clamp, SetMode(5, alpha==255 ? 0 : 6),
  texture, matrices (identity view), cull none, then two 2D triangles (slot 7): (0,1,2), (0,2,3).
- **0x10 (destroy, 0x418860)**: unregister, free images, DISPLAY [1]. Never sent by the timeline
  (listing only).

So in the release the painting does **not** align with plate 9: it is a fixed full-screen quad over a
zoom that keeps spinning and growing (OBSERVED in the call stream: plate 9's first corner is at x ≈ −3.3e6 px
in frame 1901 and −3.6e6 px in frame 1926, under the same painting quad). The archaeology sandbox's aligned finale is its own
invention and is not ported.

## Engine pieces added for it (display.js, additive)

- `Context.quad(rect, color, tex, uv)` — slot 5, 0x417ef0. Corners from the listing: x0 = rect.x·sx +
  ox − 1, y0 = sy·rect.y + oy − 1 (the −1 only on the near corner), x1 = (rect.w + rect.x)·sx + ox,
  y1 = (rect.h + rect.y)·sy + oy; z = +0x3c, rhw 1; u from uv.x to uv.w+uv.x, likewise v; order
  (x0,y0) (x1,y0) (x1,y1) (x0,y1); then SetTexture, SetMode(1,0), SetMode(2,0), DrawPrimitive(FAN,
  0x144, 4, 0x18). PROVEN for rect (0,0,1,1), uv (0,0,1,0.75) by the frames above.
- `Context.tri2d(a, b, c)` — slot 7, 0x4185b0: x·sx + ox, y·sy + oy, z = +0x3c, rhw 1, colour/u/v
  copied from the caller's 6-dword vertex (+0xc, +0x10, +0x14; +8 not read). PROVEN by the frames above.
- Slot 4 (0x417da0) was read (same corners as slot 5, UVs fixed at 0..1, no uv argument; 4 args,
  `ret 0x10`) but not ported: the zoomer does not call it.
- After the change: `plan-vs-oracle.mjs dense100 --effect=jace/flash` → "5 port layers of jace/flash
  match an oracle layer, 0 do not", exit 0.
- Whole frames are not identical yet: `plan-vs-oracle.mjs full100 --frames=1101-1926` → "0 identical,
  34 differ, of 34 oracle frames" — the second, unported layer (Open, below), not the zoomer's.

## How the show ends (OBSERVED + HYPOTHESIS)

Not the zoomer: it posts nothing. WinMain (0x402d31) leaves its loop only when GetMessage returns 0
(WM_QUIT), and the only PostQuitMessage is the window procedure's WM_CLOSE (0x402b47; Esc posts
WM_CLOSE, 0x402b5c). The timeline's last record (type 2, "end") goes through the pass's jump table to 0x403dc4
(table at 0x403de8: 403d3b 403d5a 403dc4 403d71 403d94 403da7, read with work/tools/pe.mjs): `xor dl,dl`,
which ends the pass and advances the index past the last record, so every later pass returns at
0x403cf1. It posts nothing. What ends the show is the MP3 decoder:

- OBSERVED: full100's (and fullshow2's) output after the last Flip (frame 1926, playUs 192.5 s) is
  `Error:MPEG2.0 unsupported`, then the process exits (ddraw DllMain detach). That string's only use
  is 0x404010 (the decoder's frame-header parse: version bits != MPEG-1) calling 0x402f80, which
  prints "Error:" + the message and calls `exit(1)` (0x4218d4).
- OBSERVED: `test.mp3` (FILEDAT) is 7,425 MPEG-1 layer III frames = 193.96 s of 44.1 kHz audio
  (bytes 0..2,327,510), followed by a 128-byte ID3v1 `TAG` trailer.
- HYPOTHESIS: the decoder, kept 256 KiB (1.486 s of audio) ahead of the play position (0x403160),
  reaches the trailer at play ≈ 193.96 − 1.49 = 192.47 s and takes it for a non-MPEG-1 header, so the
  demo quits by a fatal decoder error about 1.5 s before its music ends. Consistent with the exit
  after the 192.5 s frame; the exact frame on real hardware depends on the decoder timer's cadence.

The port does not model this (no quit hook added): the comparer stops at the oracle's last frame, and
the decoder's read position is not part of the port. A port that wants the release's ending stops at
play ≈ 192.5 s.

## Open

- The other layer in frames 1101..1926: after the zoomer's layer the oracle has a second layer that
  sets matrices and draws nothing (12 calls); the port lacks it, so whole frames do not compare
  IDENTICAL yet. Which effect it is (an unported one still alive after 108.5 s) is not established here.
- `_CIpow` (0x421d10) is taken as `Math.pow` on doubles; no traced frame disagrees, but its x87 route
  (fyl2x/f2xm1) was not transliterated.
