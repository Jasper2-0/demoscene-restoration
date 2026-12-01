# scid/Letters — the title and the poem (ctor 0x41d3b0)

Port: `web/js/effects/letters.js`. Status labels per AGENTS.md. Addresses are VAs in the pinned
contour.exe. The reading is of the listing `work/re/out/contour.dis`. The two FSUBR sites (0x41ca1a, 0x41cb37) were spot-checked in the objdump listing: `fsubrs 0x434348` has a memory operand, so ST = 1 − ST. Ghidra's
contour.c served only as a map, and it drops the `__ftol` operands in 0x41c970. Constants are read
from `.rdata` by address in the port (`M.f32`), never retyped. The one exception is the space width
`0x3d499999`, an instruction immediate at 0x41d02e, which the port carries as bits.

## Verification (OBSERVED, 2026-11-30)

```
$ node productions/contour/work/verify/plan-vs-oracle.mjs dense100 --effect=scid/Letters   # exit 0
frame 26 scid/Letters 12: MATCH oracle layer 1 (50 calls)
frame 51 scid/Letters 12: MATCH oracle layer 1 (50 calls)
frame 76 scid/Letters 12: MATCH oracle layer 1 (50 calls)
frame 101 scid/Letters 12: MATCH oracle layer 1 (50 calls)
frame 476 scid/Letters 20: MATCH oracle layer 1 (40 calls)
frame 501 scid/Letters 21: MATCH oracle layer 1 (38 calls)
frame 576 scid/Letters 30: MATCH oracle layer 1 (40 calls)
frame 601 scid/Letters 30: MATCH oracle layer 1 (40 calls)
frame 601 scid/Letters 31: MATCH oracle layer 2 (38 calls)
frame 626 scid/Letters 705: MATCH oracle layer 1 (42 calls)
frame 626 scid/Letters 706: MATCH oracle layer 2 (46 calls)
frame 651 scid/Letters 705: MATCH oracle layer 1 (42 calls)
frame 651 scid/Letters 706: MATCH oracle layer 2 (46 calls)
frame 701 scid/Letters 707: MATCH oracle layer 2 (88 calls)
frame 776 scid/Letters 710: MATCH oracle layer 1 (78 calls)
frame 801 scid/Letters 710: MATCH oracle layer 1 (78 calls)
frame 851 scid/Letters 711: MATCH oracle layer 2 (64 calls)
frame 876 scid/Letters 711: MATCH oracle layer 1 (64 calls)
frame 926 scid/Letters 712: MATCH oracle layer 3 (72 calls)
frame 976 scid/Letters 713: MATCH oracle layer 3 (80 calls)
frame 1001 scid/Letters 713: MATCH oracle layer 3 (80 calls)
21 port layers of scid/Letters match an oracle layer, 0 do not
```

Every vertex is matched bit for bit: x, y, z, colour, u and v. The run full100 gives the same 21 of 21. Every field is written before it is drawn, so
no `unwritten` wildcards are used.

**Ends of life.** Run `letters-ends` was recorded with `CT_STEP_US=100000
CT_D3D_FRAMES=108..126,486..494,512..520 WINEDEBUG_CH=-all SHOTS="" run.sh 170 letters-ends`. It
covers every frame of the title's fade-out and the frame it destroys itself. For "YOUR VOICE" (slot 20)
and "YOUR EYES" (slot 21) it covers only the last frames of the 3 s fade-out and the destroy frame. The result is `40 port layers of scid/Letters match an oracle layer, 0 do not`
(exit 0). This includes the three destroy frames 123, 493 and 518. In those frames the layer is the prologue and the five
mode/matrix calls with no draw: 20 calls.

**Coverage cross-check.** The comparer only judges layers the port emits, so the layers were also counted
on the oracle side. Each Letters layer has an unambiguous signature after the display's prologue: `RS 5 0, RS 6 0, RS 16 1, RS 13 2,
RS 14 2, RS 1b 1, RS e 0, RS 3 3, XF 3`. The scratch scan found the same layers per frame, with the same
DIP counts (= string length), as the port emits, in all three runs. It found 21 in dense100/full100
and 40 in letters-ends. Oracle counts (frame: DIPs per Letters layer), dense100 and full100 alike:
26:15 51:15 76:15 101:15 476:10 501:9 576:10 601:10,9 626:11,13 651:11,13 701:34 776:29 801:29 851:22
876:22 926:26 976:30 1001:30. letters-ends: 108–122:15 123:0 486–492:10,9 493:0,9 494:9 512–517:9 518:0.

**Sabotage.** Rounding the layout's running x to float32 per letter turns the dense100 result into `0 port layers ...
match, 21 do not`. The x87 keeps that sum on the stack (below). The sabotage was reverted.

## What it is (OBSERVED in the listing; the values that reach Direct3D are OBSERVED above)

There are twelve instances, all created by the timeline (`web/js/timeline-data.js`) and never messaged or destroyed by it.
Each one draws one line of text from the font sheet `letters/abc.jpg`. WinMain 0x402cf3 loads the sheet once into
`DAT_0044b118`. It is 512x128 and is uploaded unchanged: texture `8c267f7374a4e761`, the plain JPEG.
**Letters generates no texture.** Its only texture in every traced frame is the JPEG.
The 256x128 run-time textures with varying alpha belong to another effect. In full100 (every 25th frame
traced), the first traced frame with one is frame 126 (12.5 s), after the first bally/credit3 is created
(12 s). The owner is attributed by timing only.

### The parameter record (48 bytes, at 0x438590 + 0x30·k)

| off | field | used by |
|---|---|---|
| +0x00 | char* text | ctor (strcpy to +0x40, length byte +0x80) |
| +0x04 | type: 2 = title (z wave), 1 = poem line (flat, zooming) | 0x41c970, 0x41cda0, 0x41cb00 |
| +0x08 | int (2 for the title, 0 otherwise) | not read by any Letters code |
| +0x0c,+0x10,+0x14 | start x, y, divisor | 0x41cda0 |
| +0x18,+0x1c,+0x20 | end x, y, divisor | 0x41cda0 |
| +0x24,+0x28,+0x2c | fade-in, hold, fade-out (seconds) | ctor → +0x20..+0x28; lifetime +0x2c = f32((fo + hold) + fi) |

This corrects the archaeology reading (HYPOTHESIS there). Its "position pair" is start/end, and its "duration" is
the end divisor. The title's "(4.8, 6.2)" is the fade-in and hold.

| slot | created (show s) | type | text | start (x, y, div) → end | in / hold / out |
|---|---|---|---|---|---|
| 12 | 0 | 2 | THE BLACK LOTUS | (0, 0, 1) → (0, 0, 1) | 4.8 / 6.2 / 1 |
| 20 | 45 | 1 | YOUR VOICE | (−0.4, 0.4, 0.5) → (−0.3, 0.3, 1) | 0 / 1 / 3 |
| 21 | 47.5 | 1 | YOUR EYES | (0.4, 0.4, 0.5) → (0.3, 0.3, 1) | 0 / 1 / 3 |
| 30 | 57 | 1 | YOUR HANDS | (−0.4, −0.4, 0.5) → (−0.3, −0.3, 1) | 0 / 1 / 3 |
| 31 | 58 | 1 | YOUR LIPS | (0.4, −0.4, 0.5) → (0.3, −0.3, 1) | 0 / 1 / 3 |
| 705 | 62.2 | 1 | THE SILENCE | (−0.4, 0.4, 0.5) → (−0.3, 0.3, 1) | 0 / 1 / 3 |
| 706 | 62.2 | 1 | AND OUR WORDS | (−0.4, 0, 0.5) → (−0.3, −0.1, 1) | 0 / 1 / 3 |
| 707 | 68.2 | 1 | THE LIGHT THAT DEPARTS AND RETURNS | (−0.4, 0.4, 0.5) → (−0.3, 0.3, 2.1) | 0 / 1 / 3 |
| 710 | 76.1 | 1 | AND A SINGLE SMILE BETWEEN US | (−0.2, −0.4, 0.5) → (−0.3, −0.3, 2) | 0 / 1 / 3 |
| 711 | 84 | 1 | BY THE NEED OF KNOWING | (−0.4, 0.05, 0.5) → (−0.4, 0, 2.3) | 0 / 1 / 3 |
| 712 | 90.3 | 1 | I SAW NIGHT CREATE THE DAY | (−0.2, −0.4, 0.5) → (−0.3, −0.3, 2.3) | 0 / 1 / 3 |
| 713 | 96.3 | 1 | WITHOUT US CHANGING APPEARANCE | (−0.1, 0.1, 0.5) → (−0.2, 0, 2.4) | 0 / 1 / 3 |

These values are printed from the image by `M` (the decimal forms are display only; the port reads the bits).

### Glyphs (ctor 0x41ce50, glyph 0x41ccf0)

- The glyph table at 0x434508 has 256 entries of 16 bytes {x0, y0, x1, y1}, float32, in sheet pixels and indexed by char code
  (MOVSX: signed; every text is ASCII). For each code the ctor builds a glyph:
  `0x41ccf0(tex, x0/w, y0/h, x1/w, y1/h)`, where w and h are the sheet's size from image [1].
  - Width = (x1−x0)/w·1.2 (0x435520). Height = (y0−y1)/h·0.5 (0x434320).
  - Space (0x20) width = 0x3d499999.
- A glyph owns one 36-vertex block (0x360 bytes, FVF 0x142).
  - Initial values: colour 0xffffffff, z 1.0, u = u0 + i·(u1−u0)·0.2, v = v0 + j·(v1−v0)·0.2.
  - Vertex i·6+j: i runs along x, j along y.
  - The 256 glyphs are per instance. Letters that repeat a character share one block, which is rewritten just
    before each draw.
- The index buffer (0x12c bytes) holds 5x5 cells, each c, c+1, c+6, c+1, c+7, c+6, for 150 indices.
- Layout: the letters' widths are summed, rounded to float32 per step. The running x starts at sum·(−0.5)
  (0x43551c) and **stays on the x87 stack**. Each letter takes f32(running) as its x offset and then adds
  its width. The y offset is f32(height·−0.5). The line is centred on the start point.

### Per frame (0x41d300 on 0x1001)

1. Time:
   - `0x45da04 = f32(timer.elapsed())`. 0x45da04 is a global shared by all instances.
   - The TIMER is made in the ctor (0x40dfc0 → 0x40e030), so time runs from creation and there is no 0x20
     message.
2. `SetMode(2,0) SetMode(1,0) SetMode(5,1)` (additive ONE/ONE) `SetMode(3,1)` (clamp), then `matrices(0)`.
3. 0x41c970, the fade (types 1 and 2 only). T is the unscaled time.
   - `T < in` (in ≠ 0): alpha = ftol(T·255/in).
   - Else, if `T < in+hold` (hold ≠ 0): alpha = 255.
   - Else, if `T > in+hold` (out ≠ 0): alpha = ftol((1 − (T−hold−in)/out)·255).
   - Otherwise alpha keeps last frame's value. It is state at +0x14, initially 255.
   - Then, if `!(T ≤ lifetime)`: POST 0x10 to itself (MSGSYS [1], caller 0x41ca56) and draw nothing.
   - Otherwise alpha is clamped to [0,255], and every glyph vertex of every letter gets colour alpha·0x10101 + 0xff000000.
     The alpha byte is always ff. Brightness is the fade, because the blend is additive.
4. 0x41cda0:
   - Type 2 first scales the global in place: `T = f32(T·0.79)` (0x435518).
   - k = T/lifetime. Position and divisor are interpolated start→end by k and rounded to float32.
   - Per letter: 0x41cb00, then SetTexture(sheet), then DrawIndexedPrimitive(TRIANGLELIST, 0x142, 36 vertices, 150 indices).
5. 0x41cb00:
   - **Type 2:**
     - amp = f32(1 − T·0.125) (0x435510), stored in the letter (+0x2c); 0 if negative.
     - x = i·w/6 + xoff + X.
     - y = j·h/6 + yoff + Y.
     - z = cos(j·(amp·0.5)·4/3 + T) + sin(i·amp·4/3 + T)·0.8 + 1 (0x43550c, 0x435508).
     - The divisor is not used.
   - **Otherwise:**
     - x = (i·w/6 + xoff)/s + X.
     - y = (j·h/6 + yoff)/s + Y.
     - z = 1.
     - UVs are clamped to [0,1] in place (a no-op for this table).
6. DISPLAY slot 4 (invalidate).

Destroy (0x10 → 0x41d250): the layer is removed and the memory is freed. The layer is added in the ctor with the rect (0,0,1,1) and
sent to the tail (DISPLAY [6]).

## Precision (OBSERVED: what reproduces the oracle's bits)

The port computes with JS doubles and stores to float32 exactly at the listing's FST/FSTP; fsin/fcos are `Math.sin/cos`. This model reproduces:

- every title vertex in every traced frame, including the fsin/fcos z wave;
- every poem vertex in every traced frame.

That is consistent with the x87 running at 53-bit precision control in the oracle (Wine). The
competing model, 24-bit precision control (rounding every op to float32), was not needed. The
sabotage above shows the comparison distinguishes a per-step float32 rounding from the stack-kept value. Whether
real Windows' Direct3D 6 would have switched the render thread to 24-bit precision (DDSCL_FPUSETUP
behaviour) is UNKNOWN. That would change the original's own output on real hardware, not the port's match
to this oracle.

## Status

- `letters.js`: transliterated from the listing. It matches the oracle call for call in every traced frame
  (82 layer comparisons: 21 in dense100, 21 in full100 and 40 in letters-ends. Because full100 traces the
  same frames as dense100, that is 61 distinct layers). No evidence record (`work/evidence/claims`) exists for it yet, so by
  AGENTS.md it is not "PROVEN"-registered. The oracle match is OBSERVED.
- Engine: no change was needed. Letters uses context slots 0, 1, 2, 3 (via the frame) and 8, and the unit viewport.
- Layer order: the port emits 20 before 21, 30 before 31 and 705 before 706, and they land on oracle
  layers 1 then 2. That is consistent with DISPLAY [6] (to the tail) among Letters instances. Order relative
  to other effects' layers is not checked by `--effect` mode (open, non-blocking).
- Not exercised by the show: type 3 (it takes the fade fields but neither fades nor waves) and chars ≥ 0x80. The port
  throws on chars ≥ 0x80 rather than guess the MOVSX-negative index.
