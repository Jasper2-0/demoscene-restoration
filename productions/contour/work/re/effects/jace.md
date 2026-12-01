# jace — rogplay, flarefx, grid1fx, bloem, linefx, picflash (and flash)

Port: `web/js/effects/jace.js`. Status labels per AGENTS.md. Addresses are VAs in the pinned
contour.exe; the reading is of the objdump (LLVM, Intel syntax) listing of 0x41d420..0x42181b, with
Ghidra's contour.c only as a map. Constants are read from `.rdata`/`.data` by address in the port
(`M.f32` / `M.f64` / `M.cstr`), never retyped; the few immediates (`mov dword [..], imm32` in the
listing) are written as their bits (`bitsF(0x…)`).

## Verification (OBSERVED, 2026-11-30)

Three oracle runs, all at 100 ms steps: `dense100` (every 25th frame to 1576), `full100` (every 25th to
1926) and `jace-fx`, recorded for this work (115 frames chosen at the first frames after each start /
message / destroy of these effects, the rogplay fade 652..657, bloem's state changes, linefx's spawns):

```
CT_STEP_US=100000 WINEDEBUG_CH=-all SHOTS="" CT_D3D_FRAMES=603,604,605,606,608,610,613,616,620,625,630,640,652,653,654,655,656,657,658,659,660,662,665,670,680,690,700,710,720,740,744,745,746,748,750,755,760,770,780,790,800,804,805,806,808,810,815,820,840,844,845,846,848,850,854,855,856,858,860,865,870,880,890,900,904,905,906,908,910,915,920,930,940,948,949,950,952,955,960,970,980,990,1000,1010,1012,1013,1014,1015,1016,1017,1018,1020,1025,1030,1040,1050,1060,1070,1072,1073,1074,1075,1076,1080,1085,1087,1088,1089,1090,1095,1100,1200,1400,1700,1925 \
  sh productions/contour/work/oracle/run.sh 420 jace-fx
```

```
$ node productions/contour/work/verify/plan-vs-oracle.mjs <run> --effect=jace/      # exit 0 for each
# (per-effect counts: my tally of the MATCH lines; the "N port layers" lines are the tool's last line)
dense100:   5 bloem  6 flarefx  5 flash  5 grid1fx 34 linefx 10 picflash  6 rogplay
            71 port layers of jace/ match an oracle layer, 0 do not
jace-fx:   32 bloem 25 flarefx 41 flash 25 grid1fx 96 linefx 70 picflash 17 rogplay
            306 port layers of jace/ match an oracle layer, 0 do not
full100:    5 bloem  6 flarefx  5 flash  5 grid1fx 48 linefx 10 picflash  6 rogplay
            85 port layers of jace/ match an oracle layer, 0 do not
$ node productions/contour/work/verify/plan-vs-oracle.mjs <run>                       # whole frames, all effects
63 identical, 0 differ, of 63 oracle frames (dense100)
115 identical, 0 differ, of 115 oracle frames (jace-fx)
77 identical, 0 differ, of 77 oracle frames (full100)
```

(The whole-frame lines depend on the other coders' effects too, ported in parallel; at the time of
writing they also matched — and that whole-frame equality is the evidence that layer ORDER is right
and no jace layer is missing.) `--effect` matching is not one-to-one (several identical XF-only linefx
layers, or two flashes with the same parameter, claim the same oracle layer). A separate in-order
check (scratch, not committed: every jace port layer must equal an oracle layer, the matched indices
strictly increasing in port layer order) gave 71 / 306 / 85 matched in order, 0 not — consistent with
the whole-frame result (timeline create order, +0x88 front/back at start, linefx's 0x9010).

Sabotage (scratch): seeding rand with 2 instead of 1 fails 22 bloem and 25 grid1fx layers of jace-fx
(the 10 bloem layers that still match are state 4, the closed-form flower, which uses no rand);
flipping one bit of vertex 0 after each update fails flarefx, picflash, linefx, bloem and the grid1fx
second pass.

Floats are bit-exact with plain JS doubles at every x87 site, Math.sin/cos against the oracle's fsin/
fcos included — not one ULP of difference in any traced frame (OBSERVED). Why: HYPOTHESIS that the
render and WinMain threads run with 53-bit precision control (the CRT default; display.js's viewport
port assumes the same) and that the emulated fsin/fcos round like the host's sin/cos; the control word
was not probed (the probe: a d3dtrace hook logging `fnstcw` on the render thread). `shared/fp/x87.mjs`
was not needed.

Pixels: `frames-vs-oracle.mjs dense100 --out=…` currently reads back an all-black port canvas for
every grabbed frame checked, 26..1076 (0.0% non-black pixels in each port-*.ppm, from frame 26 — long
before any of these effects), so pixels are unverified here; the cause is in the pixel path, not in
these effects (which one: UNKNOWN).

## The base, "leeg effect" (ctor 0x420930, vtable 0x4357a4) — what the port relies on

- Message handler 0x420b80 first calls vtable [5] with (msg, arg) for EVERY message (0x420b94), then
  dispatches 0x9010 / 0x9011 / 0x9003 / 0x20 / 0x1001 / 0x10. The base [5] 0x420d10 is `ret 8`; only
  grid1fx overrides it (0x41e930: 0x9005 sets +0xa8). So 0x9004 (rogplay) and 0x9005 (grid1fx) are the
  effects' own: rogplay has its own handler (below), grid1fx's goes to [5]. PROVEN (listing); grid1fx
  0x9005 OBSERVED in the trace (the second pass is present from the first traced frame after it, 1012).
- Vtable slots: [0] 0x420d90 frame, [1] 0x420a40 init, [2] 0x420b30 register, [3] 0x420aa0 free,
  [4] draw (0x420d20 or an override), [5] message, [6] "load textures" (really: per-effect setup),
  [7] free extra, [8] allocate geometry, [9] update. Vtables: flarefx 0x43557c, grid1fx 0x4355c4,
  bloem 0x435628, linefx 0x4356ec, picflash 0x435728, flash 0x435770.
- Operator new 0x4087c0 = GlobalAlloc(GMEM_FIXED) (IAT slot 0x432018 → RVA 0x36d40, hint/name
  "GlobalAlloc") + 0xdeadbeef guard words; the object body is NOT
  zeroed (PROVEN). Fields a constructor never writes are heap contents (see bloem, grid1fx).
- rand() 0x423091 is the multithreaded CRT's: state at +0x14 of `_getptd()` — PER THREAD, seed 1.
  Its only callers are grid1fx [6], bloem [6] and 0x420900 (bloem [8]), all in constructors on
  WinMain's thread, in timeline order (bloem #8 before grid1fx #12), so the port's one state is
  equivalent (PROVEN by listing; OBSERVED by the match). crt.js's comment is corrected.

Shared helpers (all PROVEN by listing, OBSERVED through the effects that use them):
0x4204b0 `hsv(h, s, v)` integer HSV → 0x00RRGGBB (jump table 0x420588); 0x4205c0 `colorF`;
0x4206c0 / 0x420730 / 0x420820 `field(t, x, y, P, lo, hi[, ints])`:
q_k = f32(hi·P[k] + lo) (0x420730 truncates q4..q7 through __ftol), result
(sin(t·q0 + x·q4 + q8·sin(t·q2 + y·q6)) · sin(t·q1 + y·q5 + q9·sin(t·q3 + x·q7)) + 1)·0.5;
0x4208e0 `ease(x)` = (sin((x − 0.5)·π) + 1)·0.5 unrounded; 0x420900 `frand(k)` = int(rand()/30)·
0.00091575·k; ISMMATRIX 0x41b700 diag(s,s,s,1), 0x41ba70 `rotation(a, b, c)` (sines of a and b stored
float32 before use, the rest unrounded — the listing's order), 0x41b9f0 `transform` p' = M·p.

## rogplay (factory 0x41d8d0, ctor 0x41d420; slot 451, param 0x4398b8)

NOT a leeg_effect: a 0x44-byte object with its own message handler 0x41d7a0 (registered by the ctor
through MSGSYS, callback 0x41d6e0), no vtable. PROVEN (listing).
- Param: a char* — `c:\todemo\data\scenes\neuron.bin` (ARSE, 896 keys at 30/s, 10 objects).
- Ctor: the scene player (0x420dc0, below) on the file; textures fx6.jpg (scene) and flare1.jpg
  (points); 3 sets × 3000 attractor orbit points (loop 0x41d5a8: x' = sin(a·y) − cos(b·x)·z,
  y' = sin(c·x)·z − cos(d·y), z' = sin(x), the SOURCE point multiplied by the set's contraction after
  use; parameters [a b c d k] from 0x435554/50/4c/48/44, 0x435540/3c/38/34 + 1.0, 0x435530/2c/28/24 +
  0x435544). flarefx builds the same orbits (0x41dc10) with 2000 points.
- 0x20: TIMER, DISPLAY register, rect (0,0,1,1), nothing else (no +0x88 logic).
- 0x1001: T = f32(elapsed·0.8); T9 = f32(t9004·0.8); SetTexture(fx6), SetMode(1,1) (cull CW), scene
  objects (0x420e70), then 0x41d940: SetMode(1,0); morph between orbit sets cur = int(T·0.4) mod 3 and
  cur+1 with s = ease(frac(T·0.4)), weights (1−s)·130 and s·130; after 0x9004: fade = f32((T−T9)·0.3),
  both weights += fade·1000, sprite size 4 + 2·fade, and fade > 1 posts 0x10 to itself. Then
  SetTexture(flare1) and 0x4214e0 (sprites).
- 0x9004: +0x1c = 1, +0x20 = f32(elapsed). 0x10: free, layer removed.
- Status: PROVEN (listing) + OBSERVED match in 17 traced frames (526..651; 652..656 with the fade
  live). The fade > 1 self-destroy is HYPOTHESIS (read in the listing, never executed in a trace): it would fire ~4.2 s after 0x9004 (64.8 s), but the
  timeline destroys rogplay at 65.5 s. The port ignores messages after 0x10 (`dead`): in the original
  the object is freed and MSGSYS unregistered (0x41d700), so nothing reaches it.

### The scene player (Jace's own copy: 0x420dc0, 0x420e40, 0x420e70, 0x421000, 0x4214e0)

`ArseScene` in jace.js. Same file format as Tim's reader (engine/arse.js, TimScene 0x4193a0), but a
separate implementation with ONE difference that matters: Jace's 0x421000 copies a vertex's u, v from
+0x18/+0x1c (the 32-byte vertex is x y z, nx ny nz, u v), Tim's reader (per arse.js) from +0xc/+0x10.
Jace's is OBSERVED right for neuron.bin (every traced rogplay frame). Key: Tf = f32(rate·T),
key = __ftol(Tf) mod (frames − 1) (unsigned), frac = f32(fmod(Tf, 1.0)); each object's 4x3 key matrix
is lerped (f32((next − cur)·frac + cur)) and used as VIEW (0,0,0,1 column added); objects of type 2
(+0x10) are skipped (neuron's object 1 — OBSERVED: 9 DIPs for 10 objects). Vertex colour = the
caller's (0x00ffffff). 0x4214e0 lerps the frames×48-byte camera track at +0x408 (after the
points tracks), places each point by it on the CPU (identity view, SetMode(5,1) additive), and emits a
quad (x, y), (x+2s, y), (x, y+2s'), (x+2s, y+2s') — both offsets subtract `s` (the first size) from
the camera translation. Per-point colour when the colour argument is 0x01020304: HYPOTHESIS (read in
the listing; rogplay passes 0x00ffffff, so no trace exercises it). The 0x421170 routine (a twin of 0x4214e0 using the points tracks) has no caller.

## flarefx (factory 0x41db50, ctor 0x41db10; slot 554, param 0)

Blend 1 (additive), +0x88 = 1 (to the tail at start), wrap 0. [6] 0x41dbc0: 2000 points, 3 orbit sets,
flare8.jpg. [8] 0x41e020: 2000 quads (8000 vertices, 12000 indices: 4i, 4i+1, 4i+2, 4i+3, 4i+1, 4i+2),
UVs 0/1 and colour 0x30ffe0 written once. [9] 0x41dd70: s = f32(ease(f32(ease(frac(t·0.4))))) (eased
twice), morph cur → cur+1 as rogplay, rotate by rotation(t·0.8, t·0.5, t·0.2) (each f32), then per
point a quad of half-size 0.028/0.0364 rotated by i + t, z += 0.03·sin t + 1.5, colour
hsv((7i − int(−70t)) & 255, 60, 255). The four corners mix unrounded and float32-stored offsets exactly
as the listing does (0x41df55..0x41e000). Status: PROVEN (listing) + OBSERVED, 25 + 6 + 6 frames.

## picflash (factory 0x41fd30, ctor 0x41fce0; slots 458 552 553 556 468 469)

Param (+0x94): r0, r1, a0, a1, z0, duration, alphaScale (floats), char* path at +0x1c (the pointer is
filled by the CRT initialisers; mem.js has .data after them). Blend 4 (alpha through the texture),
order 1, wrap 0. [8]: 4 vertices, faces (0 2 1) (0 3 2). [9] 0x41fe30: k = f32(t/duration),
hidden when the unrounded quotient > 1; angle = f32((a1−a0)·k + a0 + π/4); radius = f32(((r1−r0)·k + r0)
·0.01); corners (−A,−B) (B,−A) (A,B) (−B,A) with A = cos·r, B = sin·r; z = f32(k·0.002 + z0); colour
0xffffff − (ftol(clamp((1−k)·alphaScale)·(−255)) << 24) — the float at 0x435750 is −255.0, so this is
(alpha << 24) | 0xffffff. Status: PROVEN + OBSERVED (70 + 10 + 10 frames, every instance, including
553's 0.8 s life and the self-destroys).

| param | texture | r0→r1 | a0→a1 | z0 | duration | alpha |
|---|---|---|---|---|---|---|
| 0x4383c0 (458) | fx5 | 80→50 | 0→0 | 0.4 | 1.9 | 0.7 |
| 0x4384c0 (552) | fx9 | 80000→50000 | 0→2 | 500 | 27 | 0.8 |
| 0x4383e0 (553) | fx6 | 80→50 | 0→0 | 0.4 | 0.8 | 0.8 |
| 0x4384e0 (556) | fx4 | 80→50 | 0→0 | 0.4 | 3 | 0.75 |
| 0x438480 (469) | fx12 | 80000→50000 | 0→2 | 500 | 27 | 0.8 |
| 0x438460 (468) | fx12 | 80→50 | 0→−2 | 0.5 | 1 | 0.8 |

(values: `M.f32` of the param struct, printed by the port's mem.js.)

## linefx (factory 0x41f470, ctor 0x41f4e0; slots 457 500 501)

Blend 1, order 1 (tail), cull 0; draws through display slot 7 (2D triangles, 0x4185b0; tri2d in
display.js). Param P (the jsdoc in jace.js has the layout): per line spawned at time τ (0x41f920),
each value is P[b] + P[a]·τ, and at draw time + P[c]·age; up to 30 live lines; a line is removed when
age > fadeIn + hold + fadeOut, by moving the LAST line into its slot (0x41fb50; the index buffer is
not touched — each slot's faces were written when the count first reached it). n points per line
(P+0x7c clamped to 1..70 — the original writes the clamp back into the param). Each point is a
black / colour / black triple across the ribbon (radius r − w, r, r + w; x = r·cos a + cx,
y = r·sin a·1.25 + cy; the outer vertex's y uses f32(r+w), its x the unrounded r+w), faces (b, b+1, b+3)
(b+3, b+1, b+4) per segment. Colour = P+0x24 RGB × brightness (fade in/out, clamped), ORed
0xff000000. [4] 0x41fbb0: identity matrices always; only with lines: SetMode(5,1), SetMode(1,0),
z 0.01 (pushed 0x3c23d70a), one slot-7 triangle per face. Vertex u, v are never written: the port
records them as `????????`; with no texture set on these layers they cannot affect the picture
(OBSERVED: 0 under the oracle). Status: PROVEN + OBSERVED (96 + 34 + 48 frames: spawn, growth to 5
lines, removal, the spawn limit, the empty XF-only layers after it, 0x9010 for 500/501).

## bloem (factory 0x41e980, ctor 0x41e9f0; slot 453, param 0)

The ctor chains to 0x41b060 → 0x41b360, ANOTHER base class (vtable 0x4344cc then 0x4344a8, name
"grid fx" at +0x74), then installs a vtable whose base slots are leeg_effect's. That base sets +0x6c=3,
+0x68/+0x70/+0x80 = 0 but never +0x78 (blend) or +0x90 (hidden): bloem's draw reads heap contents
there. OBSERVED: SetMode(5, 0) and drawn, in every traced frame — the port sets blend 0 and labels it.
bloem sets +0x88 = −1 (to the head), wrap 3, cull 0. The factory zeroes the int at 0x45db98, which
[9] subtracts from the time (nothing else writes it).
- [6] 0x41ea30: the static table 0x45da08 (100 floats) = int(rand()/200)·0.0061349692; grid 60 × 20;
  fx8.jpg.
- [8] 0x41eae0: 2280 faces, 6840 vertices, indices 0..6839; per cell corner (jump table 0x41ee48:
  (i,j) (i,j+1) (i+1,j) (i+1,j) (i,j+1) (i+1,j+1)) the flower at +0xc8:
  R = (3 + 1.5·sin(10A + 0.8π·sin 2B))·(0.7 − 0.3·cos 4B), x = cos 2A·R·sin B, y = cos B·R·0.8,
  z = sin 2A·R·sin B (A = u·π, B = v·π; sin 2B uses the unrounded B, everything else f32 B) — the
  sandbox's reading (jace-effects-2026-07.md 3.1, with its th = 2A, ph = B) is right; what it leaves
  out is the rounding (which products are stored float32) and that this flower is only bloem's LAST
  state; and the cloud at +0xc4: per
  triangle a first corner frand(16)·0.8 − 8 (x, y) and frand(16) − 8 (z), the next two the previous
  corner + frand(1) − 0.5 — 20520 rand calls.
- [9] 0x41ee60: a state machine (+0xcc): 0 until t > 5.4; 1 morph (ease over 2.4 s) from the live disc to
  the cloud; 2 the cloud for 0.2 s; 3 morph (ease over 1.3 s) cloud → flower; 4 flower. From state 2 on
  everything is rotated by rotation(f32(d·0.4), f32(d·1.3), 0), d = t − t(state 2), squared while < 1.
  The live disc: θ = (2u + 1/120)·π, rr = f32((1 + 0.3 sin 5θ)·v·0.1), φ = θ + 0.34·(0.3 sin(0.7T + 3rr) +
  sin(3.2T + 11rr)), x, y = rr·(cos φ, sin φ)·90, z = 10·field(t, x, y, table[35..44], −3, 6);
  U = frac(L·u + 0.3125t) (L = 2, 2 + k in state 2, 3 after), V = frac(2.4v − 0.37t); colour 0x00ffffff;
  then x·10, y·12, z + 65. The hidden test (t > 50) is never reached (bloem lives 14 s): HYPOTHESIS.
- Status: PROVEN (listing) + OBSERVED, 32 + 5 + 5 frames; every state traced (jace-fx layers in state 0: 15,
  1: 5, 2: 1 (frame 880), 3: 1 (890), 4: 10). +0x78 / +0x90: OBSERVED only (heap).

## grid1fx (factory 0x41e1d0, ctor 0x41e190; slot 456, param 0)

Same foreign base as bloem; +0x78 (blend), +0x88 (order), +0x90 (hidden) never written. OBSERVED:
blend 0, drawn, and its layer stays at the head (consistent with +0x88 ∉ {−1, 1}, i.e. 0, or with −1;
the port uses 0). wrap 0, +0xa8 = 0, +0x240 = 0.
- [6] 0x41e240: 51 × 20; table +0xac (100 floats) = int(rand()/1000)/32; fx8.jpg and line6.jpg.
- [8] 0x41e780: 1020 vertices, 1938 faces (5814 indices), (bW+a, bW+a', (b+1)W+a) ((b+1)W+a, bW+a',
  (b+1)W+a'), a' = (a+1) mod 51.
- [9] 0x41e2f0 updates AND DRAWS: per vertex u = i/51, v = j/19, R = F + 50·sin(1.2t + 8Au)·sin(0.8t +
  4Bv) + 100 with F = 40·field730(0.1t, u, v, table[0..9], −8, 16)·sin B, Au = f32(uπ), Bv = f32(vπ)
  (the sandbox's "100 + 50·sin(1.2t + 8v)·sin(0.8t + 4u) + 40·f·sin πv" has the two angles' u/v swapped
  and drops the π; f is the two-sine field, not a six-octave sum); x, z = R·sin B·(cos 2Au, sin 2Au), y = R·cos Bv; colour = colorF of eased fields over
  table[2..11], [12..21], [22..31]; UV = frac(3u), frac(2v). Then SetTransform VIEW = rotation(f32(0.4t),
  f32(1.3t), 0) with translation (0, 0, 300), SetMode(2,3), SetMode(5,+0x78), SetMode(1,+0x70), fx8,
  DrawIndexedPrimitive. Then every vertex's UV := one of three fixed pairs by (2j + i) mod 3, the
  object's matrix := the rotation with row 1 × 1.2, rows 0..2 × 0.12, translation (42, −45, 100).
- [4] 0x41e8b0: only after 0x9005 (+0xa8): that matrix, SetMode(2,0), line6, the same mesh again.
- Status: PROVEN + OBSERVED (25 + 5 + 5 frames, both passes).

## Engine changes (additive)

- `engine/d3d6.js`: index lists are recorded in 'I' lines flushed past 4000 characters, exactly as
  d3dtrace.c h_DIP does (`k > 4000`) — before this, any DrawIndexedPrimitive with a long index list
  could never compare equal (rogplay's 18000-index sprites were the first). Affects every effect's
  recording; no effect's values change.
- `engine/display.js` tri2d (slot 7, added by the zoomer port): a vertex may say `uvUnwritten`, and the
  two fields are then recorded as `????????` (linefx).
- `engine/crt.js`: comment only (rand is per thread; equivalent here).

## Open

- ENGINE.md's base-class paragraph omits that the handler calls vtable [5] with (msg, arg) before its
  own dispatch (0x420b94), that the base [5] is a no-op, and that bloem/grid1fx are built on the
  0x41b360 base (not edited here: not this work's file).
- HYPOTHESIS (listing, never executed in a trace): the rogplay fade self-destroy (fade > 1), the scene
  player's per-point colour (0x01020304), bloem's hidden test; the type-2 object skip is OBSERVED.
- bloem/grid1fx's unwritten +0x78/+0x88/+0x90 are heap contents: OBSERVED 0/0-or-−1/0 under Wine's
  heap; real Windows could differ (UNKNOWN). The probe: a d3dtrace hook dumping the object at 0x20.
- plan-vs-oracle's `PLAN_SABOTAGE=float` flips the first SetTransform of the run, which is in frame 1 —
  not a compared frame in these runs, so that sabotage no longer fails anything (tool, not touched).
