# bally — Balance's credit effects (credit4, credit1, credit5, credit3)

Port: `web/js/effects/bally.js`. Status labels per AGENTS.md. Addresses are VAs in the pinned
contour.exe; the reading is of the objdump listing (Ghidra's contour.c only as a map — it drops the
x87 stack arguments of every call in this region). Constants are read from `.rdata` by address in the
port (`M.f32` / `M.f64`); float immediates the code stores with `mov $imm` are written as their bits.

The class region is 0x419af0–0x41c363: credit5 0x419af0–0x41a06f, credit1 0x41a070–0x41a59f (on the
bally base classes 0x41b060–0x41b6ff), credit4 0x41a5a0–0x41aa3f, credit3 0x41aa40–0x41b05f; the
matrix helpers 0x41b700–0x41bb26; credit3's image blit and smear 0x41bbc0–0x41c215 (MMX); more MMX
image helpers 0x41c220–0x41c3xx not called by these four.

## Verification (OBSERVED, 2026-11-30)

```
$ node productions/contour/work/verify/plan-vs-oracle.mjs dense100 --effect=bally/   # exit 0
61 port layers of bally/ match an oracle layer, 0 do not
$ node productions/contour/work/verify/plan-vs-oracle.mjs full100 --effect=bally/    # exit 0
61 port layers of bally/ match an oracle layer, 0 do not
```

Per effect in dense100 (frames 26..451, every 25th): credit4 18/18, credit1 18/18 (frames 26–76 are
the layer prologue only: nothing is drawn before t = 8 s), credit5 9/9, credit3 16/16 (all eight
instances, two at once in frames 201, 276, 301, 376). Every float bit-exact, every texture by content
hash — including credit3's per-frame 256×128 texture, which carries its own history (below).
Edge run `bally-edges` (recorded for this port: `CT_STEP_US=100000 CT_D3D_FRAMES=78..84,119..124,
168..174,229..233,449..453 run.sh 170 bally-edges`; every frame around credit1's first draw,
credit3's first create and first self-destroy, credit5's start, the 45 s destroys):

```
$ node productions/contour/work/verify/plan-vs-oracle.mjs bally-edges --effect=bally/   # exit 0
87 port layers of bally/ match an oracle layer, 0 do not
```

credit1 is prologue-only (9 calls) through frame 81 and draws from 82; credit3 slot 3 draws through
172 and is prologue-only in 173 (it posted DESTROY to itself) and gone in 174; credit5 first appears
in 232. Oracle frames 452/453 bind none of the bally textures (thumb, credbk-5, credroto), as the
port draws no bally layer there — checked by grep of the TEX lines; the per-layer checker itself
only looks for port layers in the oracle, not the reverse.

Sabotage (scratch copy of web/, the same checker; each must turn MATCH into a failure):

| change | result |
|---|---|
| smear shift `>> 7` → `>> 6` | credit3: 0 match, 16 do not |
| rotation m[6] operands swapped (fsubrp read as st0 − st1) | credit4: 5 match, 13 do not |
| credit1 fade: second fsubrp reversed | credit1: 3 match, 15 do not |
| credit5: time rounded to float32 before the multiply | credit5: 2 match, 7 do not |

## Shared mechanics

- **Messages.** Each class registers its own handler with MSGSYS under ("bally", name). 0x20 START:
  TIMER, then DISPLAY [0] (owner), [2] rect (0,0,1.0,1.0), then [5] to the head or [6] to the tail.
  0x1001 DRAW: the context into a field, 0x40e050 (result discarded), the frame function, DISPLAY [4]
  (invalidate). 0x10 DESTROY: release images/textures, DISPLAY [1] (remove the layer), free. PROVEN by
  the listing; the layer order it implies is OBSERVED in the oracle (credit4 first, then credit1,
  credit3s, credit5, at frame 251).
- **Time** is 0x40e050 = clock (double) − float32(start). credit5 and credit3 use it unrounded (x87
  st0); credit4 and the bally base store it as float32 first. PROVEN (listing), OBSERVED (bit-exact).
- **x87.** Precision control is MSVC's default 53-bit, so x87 arithmetic is double arithmetic in the
  listing's order. `fsubrp %st,%st(1)` in objdump's AT&T is Intel `FSUBP st(1),st0` = st1 − st0;
  memory `fsubr`/`fdivr` are mem − st0 / mem ÷ st0; `fdivr %st(1),%st` (D8 F9) is st1 ÷ st0. The
  signed zeros in credit4's view matrix confirm the fsubrp reading (below). fsin/fcos are ported as
  Math.sin/cos: HYPOTHESIS that the extended-precision difference never survives the double→float32
  rounding for these arguments; no traced frame contradicts it.

## credit4 (ctor 0x41a9d0 → 0x41a5a0; handler 0x41a710; frame 0x41a7e0)

Two squares, credroto-bottom (opaque) and credroto-top (additive), rocking about the view axis.

- param 0x438588: `+0` float32 period P → this+0x90 (= 5.0). Nothing else read.
- Textures: credroto-bottom.jpg (0x43f6a4) → +0x88/+0x80, credroto-top.jpg (0x43f67c) → +0x8c/+0x84
  (0x408e20 single JPEG, alpha 255).
- START (0x41a71f): TIMER first, then DISPLAY [0], [2], [5] (to the head).
- Frame: t = float32(elapsed). Four vertices at +0x14 (x, y = ±360 `0x43b40000`, z 400 `0x43c80000`,
  colour 0x7f7f7f, uv 0/1 corners), indices 0,1,3,1,2,3 at +0x74. A matrix object on the stack
  (vtable 0x4344f0 + 16 floats) = 0x41b700(1.0) (diagonal 1,1,1,1). Then twice:
  `0x41ba70(m, 0, 0, c)`; SetTexture; matrices(m) (the context reads m+4); SetMode(2,0), (5, 0 resp.
  1), (1,0), (3,1); DrawIndexed(verts, idx, 2 faces, 4 verts). c₁ = f32(sin((π/P)·t)·2.75),
  c₂ = f32(cos((π/(P·1.43))·t)·2.45) (π = the double 0x434480 = 3.141592654; 2.75/1.43/2.45 doubles
  0x434478/0x434470/0x434468). PROVEN (listing), OBSERVED bit-exact.
- **0x41ba70 (m, a, b, c)** overwrites the whole 4×4: the Euler rotation with sin a, sin b stored back
  as float32 (0x41baa3, 0x41baad). m[1] = sb·sa·cc − sc·ca, m[2] = sb·cc·ca + sc·sa, m[4] = sc·cb,
  m[5] = sc·sb·sa + cc·ca, m[6] = sc·sb·ca − sa·cc, m[8] = −sb, m[9] = sa·cb, m[10] = cb·ca, m[0] =
  cc·cb, row 4 / column 4 = (0,0,0,1). With a = b = 0, m[6] = (sc·0·1) − (0·cc) is −0 exactly when
  c < 0 — the oracle has 80000000 there for the second (c < 0) matrix and 00000000 for the first:
  the operand order is OBSERVED, not assumed.

## credit1 (ctor 0x41a0f0 → 0x41a070; vtable 0x4343f0 on grid_fx 0x4344a8 on leeg_effect 0x4344cc)

Five background images, each a colour JPEG with an alpha JPEG, on a 10×10 grid with rippling UVs,
cross-fading from one to the next.

- Base "leeg_effect" (0x41b360): matrix object at +0x1c (0x41b700(1.0)), +0x68 cull 0, +0x6c wrap 3,
  +0x70 blend 0, +0x80 order 0, +0x74 name, SYSTEM/MSGSYS/DISPLAY at +4/+0xc/+0x10, TIMER +0x18.
  Vtable: [0] 0x41b6c0 frame (+0x84 = float32 time, [7], [4]); [1] 0x41b470 init (+0x84 = 0,
  identity at +0x20, [5], [6]); [2] 0x41b530 ([1], register handler 0x41b560 → 0x41b580); [3]
  0x41b4c0 free geometry; [8] destructor. Handler 0x41b580: START (DISPLAY [0], [2], order −1 → [5],
  1 → [6], then TIMER), DRAW ([0], DISPLAY [4]), DESTROY ([8]).
- grid_fx (0x41b060, vtable 0x4344a8): [6] 0x41b1b0 geometry: n = +0x88 × +0x8c vertices (+0x7c),
  faces +0x78 = (2·n88 − 2)·(n8c − 1); x = f32((2i/(n88−1) − 1)·w90), y = f32((2j/(n8c−1) − 1)·h94),
  z = z98; per cell c = n8c·i + j: c, c+1, c+n8c, c+1, c+n8c+1, c+n8c. Index buffer nfaces·6 bytes,
  all written.
- credit1 (0x41a070): +0xf0 count 5, +0xec = param `+0` float32 period (0x438584: 7.0), +0x80 order 1
  (to the tail), +0x98 30.0 (overwritten by [5]), +0x68 cull 0; the ctor wrapper calls [2] at once.
  [5] 0x41a160: grid 10×10, z98 45 (`0x42340000`), w90 40, h94 43; images credbk-1..5 via 0x408e80
  (colour, alpha), textures +0xc4.. (DISPLAY [7] through +0x10).
- [7] 0x41a2f0 update: nothing before t = 8 (0x434438). d = t − 8 (+0x84 := f32(d), st0 keeps d);
  i = ftol(floor(d / period)); prev = i − 1; i, prev clamped to count − 1; f = f32(d)/period − i;
  v = f·1.1 − sin(f·22π)·0.07 − sin(f·9π)·0.08 (floats 0x434434/0x434430/0x434420, doubles
  0x434428/0x434418), clamped to [0, 1]; a = ftol(v·255). Draws image i with colour a<<24, then (if
  prev ≠ −1) image prev with (−1 − a)<<24 — both through 0x41a430 with blend 6. PROVEN (listing),
  OBSERVED bit-exact (the fade order: two DIPs per frame from frame 176 on, one in 101–151).
- 0x41a430 (k, blend, colour, z): SetTexture(image k); per vertex (i, j): u = i/(n88−1) (double),
  v = f32(j/(n8c−1)), U = f32((cos((u − v)·4.3 + 2t)·(1/24) + sin(v·5 + t)·(1/29)) + u),
  V = f32(1.0 − (cos(t·0.9 + 2.1)·(1/30) + v)), z = the z argument, colour = colour | 0xffffff; then
  matrices(+0x1c), SetMode(2, wrap), (5, blend), (1, cull), DrawIndexed(+0x60, +0x64, +0x78, +0x7c).
  t here is the f32(d) stored by [7].
- [4] 0x41a420 is empty (ret): the drawing happens inside [7].

## credit5 (ctor 0x41a000 → 0x419af0; handler 0x419c10; frame 0x419ce0)

cred-thumb.jpg (+ cred-thumbalpha.jpg via 0x408e80) on three 4-vertex strips sliding left.

- The ctor's second argument (the param, 0x438584) is not read (0x419af0 reads only 0x4(%esp)).
- START (0x419c1f, at 23 s): DISPLAY [0], [2], [6] (to the tail), then TIMER.
- Frame: x = 350 − t·20 (0x4343e8, 0x4343ec; t unrounded); the strips' x edges are x − 228, x − 114,
  x, x + 114 (0x4343e4, 0x4343e0) as float32; y ±18, z 100, colour 0xffffffff, uv immediates per
  vertex (0x419ce0 listing; port lists all 12). Indices 0,1,3,1,2,3, 4,5,7,5,6,7, 8,9,11,9,10,11.
  SetTexture, matrices(null → identity), SetMode(2,0), (5,6) [alpha + modulate], (1,0), (3,1),
  DrawIndexed(verts, idx, 6, 12). PROVEN, OBSERVED bit-exact.

## credit3 (ctor 0x41aff0 → 0x41aa40; handler 0x41ac90; frame 0x41acf0)

One credit line cut out of credits-tekst.jpg into a private 256×128 image, smeared sideways by an
amount that swells and fades, drawn additively on a quad whose grey pulses; it removes itself.

- param (28 bytes, 8 instances 0x4387d0, 0x4387ec, 0x438808, 0x438840, 0x43885c, 0x438824, 0x438878,
  0x438894): `+0` int credit index (row of the rect table), `+4` float32 duration (5.0 in all),
  `+8 +0xc +0x10 +0x14` float32 quad x0, y0, x1, y1 (z is +0x88 = 40), `+0x18` byte: 1 on the last
  instance only — its destructor frees the shared tekst image and texture (0x41ac20).
- Rect table 0x43f6d0: 8 × {x0, y0, x1, y1} float32 in credits-tekst.jpg (512×256), ftol'd.
- Ctor: no START message — the timeline never sends one; TIMER, DISPLAY [0], [2], [6] (to the tail)
  happen in the constructor, i.e. on WinMain's timeline pass. The tekst image is loaded once into the
  global 0x45d9b0 (its texture 0x45d9b4 is made but never drawn). A new IMAGE (vtable 0x43262c, from
  SYSTEM "IMAGE"; [0] 0x40e0d0 = (re)allocate if the size differs, [1] 0x40e120 = lock: mode bit 0
  bumps the version, bits 0|1 return the pointer) sized 256×128, locked (mode 2) and cleared.
- Frame: q = t/dur; fr = f32(q − trunc q); grey a = ftol((sin(2fr·π)·0.15 + 0.84)·255) (doubles
  0x4344a0, 0x434498), colour a·0x10101. If t > dur: post DESTROY to itself (MSGSYS [1], 0x41ad75)
  and draw nothing — the layer's prologue is still in the frame. Else: the rect r of row `+0`;
  hx = (256 − w) >> 1, hy = (128 − h) >> 1 (sar); U0 = f32(hx/256), V0 = f32(hy/128),
  U1 = f32(w/256 + U0), V1 = f32(h/128 + V0); blit(k = ftol(sin(fr·π)·150)); quad (x0,y0)…(x1,y1)
  with those UVs, indices 0,1,3,1,2,3; SetTexture(+0x80), matrices(null), SetMode(2,0), (5,1), (1,0),
  (3,1), DrawIndexed(verts, idx, 2, 4).
- **0x41bbc0 blit (src, dst, k64, rect)**: src lock(1), dst [0](256,128) (no-op), dst lock(2);
  0x41bc40 copies the rect's rows (dword copy, src pitch = src width·4) into dst at byte offset
  ((128 − h) >> 1)·1024 + ((256 − w)·2 & ~3) — centred; then 0x41c0c0 over all of dst; unlock both.
  k64 = __allmul(k, 0x0001000100010001): k in each 16-bit lane.
- **0x41c0c0 smear (p, k64, w, h)**: floor(h/3) groups of three rows (`mul 0xaaaaaaab; shr`), so rows
  126 and 127 are never touched; per row a forward then a backward pass, accumulator per byte lane
  reset to 0 at each pass: `acc += ((pixel − acc)·(k >> 1)) >> 7` in int16 (psubw, pmullw low word,
  psraw 7, paddw), pixel := unsigned-saturate(acc) (packuswb). Pixels outside the copied rect are
  never rewritten except by the smear, so the image accumulates across frames: the texture of frame
  N depends on every frame since the instance's creation. OBSERVED: the port, stepping every frame on
  the oracle's clock, reproduces the content hash of every traced credit3 texture.
- **Texture refresh**: the display re-uploads a dynamic IMAGE at every SetTexture — 0x416070 compares
  the image's version with the one cached at creation (0x415fe9; never updated on this path) and the
  upload 0x415890 locks the image with mode 1, which bumps the version again. PROVEN (listing); the
  port touches the image after each blit, which yields the same content at SetTexture.

## Engine additions made for these effects

- `Assets.imageWithAlpha(colour, alpha)` (engine/assets.js): 0x408e80 → 0x408b50. The colour JPEG's
  RGB and the alpha JPEG's single component per pixel, `alpha << 24 | R << 16 | G << 8 | B`, over the
  colour image's size. OBSERVED: the six combined textures hash to the oracle's (cred-thumb
  7d148c496f947db8, credbk-1..5 0bd5d27909eed7e6, e148ddb7bf6c6b43, ffa2cd31bc3b492a,
  81678f81511d7158, 7c6f0181e8af3d1f — each seen as a TEXDEF in dense100).

## Open

- fsin/fcos are Math.sin/cos (above): HYPOTHESIS that this never changes a float32; an x87-exact
  fsin would settle it.
- The 0x41c220/0x41c2b0/0x41c300/0x41c370 MMX helpers next to the smear (blend, saturating add,
  multiply) are not called by these four classes; who calls them is not read.
- Pixels: nothing here compares the port's rendered frames with the oracle's grabs; the claim is
  the Direct3D call stream only.
