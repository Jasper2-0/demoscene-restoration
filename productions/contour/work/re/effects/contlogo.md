# nixfx/contlogo + TimScene — the spinning mesh under the CONTOUR logo

Port: `web/js/effects/contlogo.js` (effect, TimScene, the 0x408e80 alpha image), `web/js/engine/arse.js`
(the scene file). Engine change: `web/js/engine/display.js` `_viewport()` (0x417a80, general form).
Addresses are VAs in the pinned contour.exe; readings are from the objdump/Ghidra listings (Ghidra's C is
a reading aid only). Status labels per AGENTS.md.

## Status

- **OBSERVED, call for call:** `node productions/contour/work/verify/plan-vs-oracle.mjs contlogo-dense
  --effect=nixfx/contlogo` → `124 port layers of nixfx/contlogo match an oracle layer, 0 do not`
  (frames 402..525, every frame the effect draws; run contlogo-dense = CT_STEP_US=100000,
  CT_D3D_FRAMES=398..532). The oracle frames that draw the overlay texture (TEX 0 64a89e88f50e6754) are
  exactly 402..525 too, so the port neither starts late nor dies early. dense100 and full100: 4 of 4
  match (frames 426, 451, 476, 501). No vertex field is marked unwritten.
- Covered by those frames: both START frames with the clamped viewport (y = 1.0 → height 0; then x =
  1.0 → width 0), the fly-in, the t = 4.0 switch to (0,0,1,1), the 0xa001 frame, the fade saturating at
  0xff, the last frame before the self-destroy.
- No evidence record in work/evidence yet: nothing here is `PROVEN` in the AGENTS.md sense. The
  constants are read from .rdata by address (mem.js), immediates are written as their bits.

## What it does (listing 0x418df0, 0x419010)

- **ctor 0x419330 → 0x418df0** (param = the path string itself, 0x439784 "c:\todemo\data\scenes\dildo.bin"):
  loads the scene file whole (0x401070 open, 0x401240 size, SYSTEM[0] alloc, 0x4011a0 read) → +0x18;
  TimScene(+0x18) → +0x14; `textures\dildo.jpg` (0x408e20) → +0x30, its texture +0x2c; the overlay
  (0x408e80 colour + alpha, below) → +0x28, texture +0x24; +0x1c = +0x20 = 0.
- **0x20 start:** TIMER → +0x10; DISPLAY layer [0] register, [2] rect, [3] dest rect, both
  (0x3ebd70a4, 1.0, 0.25, 0.25); [6] to the tail (drawn last).
- **0x1001 draw:** t = float32(timer). If +0x1c == 0: texture dildo, SetMode(1,1) (cull CW), TimScene
  frame(ctx, t, 0xffffffff), SetMode(5,4), z 0x3c23d70a, slot-5 quad (0,0,1,1) colour 0xffffffff with the
  overlay, uv (0,0,1,0.75). Else f = ftol((t − +0x1c)·128) capped at 255 (no lower cap), g = 255 − f:
  mesh with colour (−1−f)<<24 | g·0x010101, quad with g·0x01010101, SetMode(5,1) (additive), quad with
  f·0x01010101; if t − +0x1c > 3.7 (0x4343d0) post 0x10 to itself. Then in both branches the layer rect
  (src [2] and dest [3]) for the NEXT frame: t < 4.0 → (1 − 0.25t, 0.37 − 0.0925t, 0.25 + 0.1875t, same),
  else (0,0,1,1). The x/y order differs from the start rect (0.37, 1.0, ...): as in the listing.
- **0xa001:** +0x1c = float32(timer) — the fade's start.
- **0x10:** 0x418f70 frees everything and removes the layer.

## TimScene (0x4193a0 parse, 0x419480 frame, 0x419600 object)

- frame(ctx, t, colour): tr = f32(rate·t) (fildll of (rate, 0)); k = ftol(tr) mod (frames − 1) (unsigned
  div); frac = f32(fmod(tr, 1.0)) (0x422f1a = _CIfmod, fprem; 1.0 is the double at 0x4343a0). Per object
  the 12 key floats f32((b − a)·frac + a) between keys k and k+1.
- object(ctx, obj, m, colour): a matrix object (vtable 0x4343d4) with rows (m0 m1 m2 0)(m3 m4 m5 0)
  (m6 m7 m8 0)(m9 m10 m11 1) → ctx slot 2 (it becomes D3D's VIEW); alloca'd 24-byte vertices x y z
  colour u v (all six dwords written); u16 indices copied; ctx slot 8.

## ARSE as this exe reads it (CONFIRMED for dildo.bin by the trace; layout in arse.js)

Header u32s magic (= dword at 0x43f450, 'ARSE'), frames, rate, objects, points; +0x14..+0x1f unread by
TimScene (dildo.bin: 1000.0, 1.0, 70.0). Keys at +0x20, OBJECT-major (object i's keys contiguous,
stride frames·48 — 0x4195d9..0x4195ea). archaeology-2026-07.md says frame-major; with one object
(dildo.bin) the two agree, so the trace does not separate them; the listing says object-major.
Objects: nverts, nfaces, 3 u32, nverts × 32-byte vertices (x y z u v + 12 unread bytes), nfaces × 6
bytes; then points·frames·12 bytes (+0x40c), then frames·48 bytes (+0x408). dildo.bin: 512 frames,
rate 30, 1 object (2345 verts, 4686 faces), 3 points; the sizes add up to the file's 170,792 bytes.
The archaeology note's "flags" (3 / 0) is the points count.

## The overlay's alpha (0x408e80 → 0x408b50) — a bug in the original, reproduced

0x408b50 decodes colour and alpha JPEGs side by side, one scanline each per loop pass, pixel =
alpha[x]<<24 | R<<16 | G<<8 | B, looping while both output_scanline < output_height. The alpha's memory
source is set up at 0x408ccb..0x408cd9 with the alpha BUFFER (0x10(%ebp)) but the COLOUR SIZE
(0xc(%ebp); the alpha's is 0x14(%ebp)), and the source's fill_input_buffer 0x409d30 returns FALSE
(suspend). contourlogo-overlay-image01.jpg is 51,503 bytes, the alpha 58,830: libjpeg suspends, every
later jpeg_read_scanlines returns 0 and the row buffer keeps the last decoded row. The alpha JPEG is
1-component 512x512 with DRI 64 = one MCU row; RST#41 (ending iMCU row 41) is at byte 51,376, RST#42
at 52,424, so rows 0..335 decode and rows 336..511 repeat row 335.
- OBSERVED: the oracle's texture dump tex-64a89e88f50e6754.raw: colour identical; alpha differs from a
  full decode only in rows 336..511, each equal to decoded row 335; the port's image hashes to
  64a89e88f50e6754.
- The port's rule (row k complete iff the marker ending it lies wholly inside the given size) is exact
  here because the cut is 125 bytes past RST#41 and 921 bytes short of RST#42. Near a boundary libjpeg's
  bit-buffer lookahead (fill to 25 bits) could stall one row earlier: UNVERIFIED. Other restart layouts
  throw rather than guess.
- bally/credit5 (ctor 0x419af0) also calls 0x408e80 (credits\cred_thum…); `imageWithAlpha` lives in
  contlogo.js and may want hoisting to the engine.

## Engine: the viewport 0x417a80

Replaced display.js's unit-rect-only special case with the listing's general form (X/Y/W/H by ftol,
clip from the dest rect's centre kept unstored on the x87 stack, `fdivp` = DE F9 = st1/st0, the
unsigned (Y+H) > 480 / (X+W) > 640 clamps). The first VP2 of each layer uses the new src with the
previous layer's dest (the context keeps them across layers). Regression: `--effect=jace/flash` on
dense100 still 5 of 5 MATCH.

## Who else reads ARSE; dead code

- **scenes/neuron.bin is jace/rogplay's**, not TimScene's: timeline record 5 (table 0x438930, 40-byte
  records; word 5 at 0x438a0c is set by initialiser 0x401560 to the string 0x4398b8) creates rogplay
  (ctor 0x41d8d0 → 0x41d420), which parses it with 0x420dc0 — a copy of TimScene's parser in Jace's
  region (the second 'ARSE' compare, 0x420dd5), called only from 0x41d50b. 0x4193a0 has one caller
  (0x418ede). archaeology-2026-07.md attributes neuron.bin to TimScene: corrected.
- **0x419780** (TimScene's camera/points draw: reads +0x408 and +0x40c, builds 10-unit quads at the
  points) is never called — OBSERVED by scan: no `call 0x419780` in the objdump listing and no dword
  0x419780 in any section of the exe. An indirect call through a computed address would escape that
  scan, so this is not PROVEN.

## Open

- Evidence records for the constants/layout (extractor + claim) before anything here is called authentic.
- The x87 precision mode of the render thread (53 vs 64 bit) is not measured; JS doubles match so far.
