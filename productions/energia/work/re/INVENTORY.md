# Energia — effect inventory, verified one by one against the call stream

Every layer the port draws, the executable function it claims to be, and its verification
state against the ORIGINAL'S RECORDED DRAW STREAM (`ORACLE_WORKFLOW.md`). Nothing earlier counts:
the previous campaign's sign-offs were pixel correlations against a compressed capture, and the
first window (s20) found seven defects in four layers that it had missed.

A layer is **AGREES (window, what)** only for what the `callstream` gate actually holds in that
window. Today the gate holds, per draw: submission order, mode, vertex count, texture first-bind
identity, modelview + projection, vertex bbox, and the first 64 vertices of every begin/end prim
with its unit-0 texcoord (null under texgen) — added after a flip was reported that the bbox could
not see; sabotage `flip` proves it bites. Since 2026-12-03 it also holds, per draw, the raster
state that changes a pixel — blend enable and factors, depth test and mask, cull and face, shade
model (GL_FLAT now emulated by MiniGL: provoking-vertex colour, quads' v3), the current colour and
per-vertex colour — and the unit-0 texture matrix (sabotage `blend`, `colour`, `shade`,
`texmatrix`). Not held yet: the texture environment, the unit-1 texture matrix, texture contents
per bind, buffer-drawn vertex positions. The `scene-colours` gate holds the CPU-lit scenes'
colour arrays (read from `apitrace dump --blobs`); `mode4-mesh` holds mode 4's client arrays.

ROUNDING: both instruction-derived functions checked so far (`0x411ba0`, `0x410470`) store with
FISTP under the default control word — ties to EVEN — and the port used Math.round (ties up). The
s8 window caught it at a .5 tie (wave sample round(520.5): executable 520, port 521). Both now use
`shared/fp/x87.mjs` `fist32`, vendored to the site. Every remaining Math.round / `| 0` / trunc in
energia must be checked against its FISTP / FLDCW before its row can change state.

Texture UPLOAD orientation is settled once for all layers: the original uploads each JPEG top row
first (blob vs JPEG, s20 trace: ADDICT1, kalju3512, dot, sunftext, D5_2, D4_1 all "row 0 = top",
mean |Δ| ≤ 1.2 as-is vs 37–101 flipped), as the port does (`createTextureFromImage`, flipY false).
So a flipped image is always a DRAW defect (texcoords or vertices), never an upload one.

| # | interval (s) | layer | executable | port | window(s) | state |
|---:|---|---|---|---|---|---|
| 1 | 0–56 | wave field (two passes) | `0x411e10` / grid `0x411ba0` | `effects/wave-field.js` | s8, s20 | AGREES s8, s20: matrices, vertices (heights exact after the ties-to-even fix). Camera fixes OBSERVED in two windows of one interval State: the first pass is unblended and FLAT, the second SRC_COLOR,ONE and FLAT (the port blended both). Neither pass selects GL_TEXTURE, so after a mode-4 frame it inherits that matrix (row 13). Normals: one per triangle = position × position (0x401dd0), unnormalised, under GL_NORMALIZE — the port's unit edge-vector normals sphere-mapped a darker field (s8 vs Mesa 10.55 → 1.31). Grid dimensions (2026-12-03): 0x411ba0 takes its frequencies as FLOAT arguments pushed as immediates (0.853f/0.9854f by 0x411e10, 2.853f/2.9854f by 0x4123c7; held by `exe-constants`) — the double literals moved the FISTP boundary at 2 instants of 56 000 (1 ms grid): 22.914 s pass 2 height 34→33, 55.059 s pass 1 height 14→13. Windows s22914 and s55059 record exactly those instants; the double version disagrees on their frame 0, the float version ALL AGREE. |
| 2 | 0–56 | dot field | `0x410470` | `effects/dot-field.js` | s8, s20 | AGREES s8, s20: matrices, first 64 billboard vertices + texcoords. Fixes PROVEN State: SMOOTH; no GL_TEXTURE write (inherits, as row 1). Arithmetic transcribed from 0x4105b5–0x4109b5 (2026-12-03): float multipliers (0.41f, 0.61f, …; 27 constants held by `exe-constants`), every source parameter and each field step stored as float, sum (dz²+dy²)+dx², field from 0 then −2, emit FISTP(field·0.1f) > 0.21 — the doubles version emitted one extra dot at s132 135.3 s (field·0.1 = 0.5000040 vs the exe's 0.4999970). |
| 3 | 0–56 | displaced cylinder ×3 placements × 5 copies, `kalju3512.jpg` | `0x40f070` | `effects/hardcoded-cylinder.js` | s8, s20 | AGREES s8, s20: matrices only (buffer-drawn; positions unheld) State: depth test, depth mask and culling OFF, FLAT (the port depth-tested and culled — the opening colour cast; the `disagree` gate went from failing to 0 disagreements). FLAT leaks to the logo and the fade. |
| 4 | 0–56 | dot-design overlay, `dot.jpg`; then binds `sunftext.jpg` with an EMPTY quad | `0x40c6f0` | `effects/opening-dots.js` | s8, s20 | AGREES s8, s20: first 64 vertices + texcoords (orientation right). The `sunftext` bind was missing — added (it shifted texture identity for every later layer) |
| 5 | 6–18 | Sunflower logo, `s.raw` + `sb.raw` | `0x412750` | `effects/sunflower-logo.js` | s8, s13 | AGREES s8, s13 incl. vertices + texcoords; s13 samples the shrink (mix, size > 0). Was UPSIDE DOWN (t = 0 at the bottom edge), its blurred alpha (1 − f)·mix·env instead of (1 − mix)·env — invisible until 11 s where the original shows it from 6 s — and skipped at alpha 0. Fixes PROVEN (0x412827..0x4129d6 + trace); orientation confirmed by eye 2026-12-03 |
| 6 | 12–56 | design cuts `D2_3`, `D4_4`, `D2_2`, `D4_1` | `0x410080` | `effects/texture-overlay.js` | s13, s20, s35, s50 | AGREES all four cuts (D2_3 s13, D4_4 s20, D2_2 s35, D4_1 s50) incl. vertices + texcoords |

| 6b | 0–~7.3, 233–290 | transition overlay: fade from black (type −1), D4_3 end fade (type 10000), last in every frame | `0x40f930` | `effects/fade-overlay.js` (new) | s0, s8, s13, s20 | AGREES s0 (0.05 s steps through the fade), s8, s13, s20. Was MISSING: the port had no fade from black. The "alpha-0 quad" both earlier windows allowed is its last frame (p > 1 disarms it a frame later), so it needs the DISPLAY HISTORY — `__demo.render({history})`. The event table is empty (count stored once as 0 at 0x40db0e). End fade (D4_3, type 10000) AGREES s250 since colour is held: alpha 1 − (t − 233) · 0.051 (0.133 at 250 s) |
| 7 | 56–82 | compositor mode 2 (particles; integrates dt) | mode 2, system vtable `0x4372ec` | `effects/mode2-particles.js`, `effects/integrating-clock.js` (new) | s50 (absent), s60, s57 | AGREES s60 (0.1 s steps from activation) and s57 (1 s steps, 57–68: up to 2517 particles) — every particle position equal at print precision, counts exact. Rebuilt from the executable: (a) ACTIVATION at the first displayed call (`0x406dc0`), system clock LOCAL from 0 (was absolute 44); (b) camera at [0x556c20] − [0x556c04], the PREVIOUS call's clock (first frame: key 0); (c) the step is `0x3d2aaaab` = **1/24 s**, misread as 1/12; (d) forces are computed at the END of a step and used by the next (stale attractor centre), with the x87 register/float split transcribed (0x4077d0, 0x407840, 0x4074ab); (e) emission compares the UNROUNDED sum (0x407c87 — a float compare emitted an extra particle at 67 s); (f) drawn as GL_LINES (0x4087a0, widths 1/4/12; MiniGL `emulateWideLines` rasterises widths > 1 without changing the submitted draw); (g) projection carries glScaled(1,1,−1). Replays `history` (live playback keeps every displayed instant)
| 8 | 56–157 | deterministic triangle pass (six TRIANGLES×900) | `0x410f90` | `effects/main-triangles.js` | s60, s90, s125, s145 | AGREES s60, s90, s125, s145: matrices, first 64 vertices of all six passes, in four intervals (mode 2, kurwa, wave/dot reuse, scene6 + mode 4) |
| 9 | 56–82 | `kurwa2_.exp`, `freak.exp` scenes | scene vtable `0x43765c` | shared scene runtime | s60 | AGREES s60 for every scene draw (meshes + streak lines; mode 2 is the remainder). THREE defects fixed: (a) FRAME — the port stretched each file over its clip; `0x40d600` samples speed·(t − start)·0.3·30 (speeds 0.86 / 2.2 / 0.56 from the constructors); (b) the per-vertex STREAK pass `0x41b490` (scene flag +0x1d, set for kurwa2/kurwa/freak by `0x413150`) was missing — directions OBSERVED from the trace (RUNTIME_MESH.md); (c) DRAW ORDER — `0x414a00` draws opaque meshes first, sorted by min view-space z of their bbox corners (freak's 54 meshes now agree in order). COLOUR AGREES s60 (`scene-colours` gate): `0x41b8c0` lights every render vertex on the CPU — material · dot(d, unit(L − p)) with L the scene's first light (none: (0,0,−1)) in mesh space, unclamped, alpha = opacity; the port used GL lighting, which the executable never enables State: every mesh blended (0x415590 enables GL_BLEND unconditionally; the port left opaque meshes unblended). Texture offset of the material named "Material #1" = local · 0.2, set by 0x40d600/0x40d650 via 0x413130 — the port never scrolled it. |
| 10 | 82–122 | `kurwa.exp` scene | `0x43765c` | shared scene runtime | s90 | AGREES s90 incl. all 2100 streak segments, and its colour arrays (`scene-colours`). Same fixes as 9. Projection was wrong only because the frame was (camera FOV is animated) Texture scroll as 9 (AGREES s90). |
| 11 | 82–136 | wave/dot pair, reused | `0x411e10` + `0x410470` | as 1, 2 | s125 | AGREES s125 — confirms 1's camera fixes in a second interval |
| 12 | 122–132 | displaced cylinder, `sc2.jpg` | `0x40f070` | as 3 | s125 | AGREES s125: matrices (buffer-drawn) |
| 13 | 132–157 | compositor mode 4 (metaballs; integrates dt) | mode 4, system vtable `0x437314` (`0x409240`–`0x409570`) | `effects/mode4-metaballs.js` | s133, s145 | AGREES s133 (1 s steps, 133–147) and s145 (0.1 s steps from activation): draws, and the mesh BIT-IDENTICAL to the original's client arrays (`mode4-mesh` gate: positions, normals, indices). Simulation `effects/particle-system.js` (1/24 s step, gravity, bounce box 80 with the kick table, emitter); polygonizer `effects/mode4-polygonizer.js` transcribes `0x404610` (32³ grid, iso 0.5, winding t0,t2,t1). Window s132 (132.0–136.1 s; mode 4 activates at 132.1 s) blessed into `mode4-mesh`: 41 meshes bit-identical, and 133.8 s takes both |ISO − v| < ε corner shortcuts. Instrumenting the port over 132–157 s at 30 fps: boundary-cell edges 0–4/7–9/11 and the |va − vb| < ε shortcut never run in the show — disassembly-only, but unable to reach the screen. The mesh gate now derives mode-4 calls with the port's activation rule (it had assumed a window opens on the first call). Constants: the polygonizer's nine, the 1/24 s step (immediate at 0x407248), lifetime (a DOUBLE at 0x437410 — the annotation said otherwise) the kick table and the camera key table (0x43eef0) are held against the executable's bytes by the `exe-constants` gate (mode 2's keys, 0x43e908, too). Texture matrix T(.5,.5) S(.74) Rx Ry (0x404610) applied on the CPU (MiniGL has 2D texcoords) and AGREES s133, s145; the matrix stays in force, so the NEXT frame's wave and dot fields sample through it (s133 134 s, 135 s) — main.js carries it over. Texture env: MODULATE, GL's default. The trace's glTexEnvf(GL_TEXTURE_2D, GL_TEXTURE_ENV_MODE, GL_ADD) (s145 call 21251) names target GL_TEXTURE_2D, so GL raises GL_INVALID_ENUM and ignores it; no glTexEnv in any recorded window names GL_TEXTURE_ENV. With glColor(1,1,1) the surface is the texel alone — the capture's picture and the Mesa replay's (s133 0.93, s145 1.19). The former 'departure' (REPLACE, read as overriding a GL_ADD) drew identical pixels; the gate now holds unit-0 env per draw (`env0`, sabotage `texenv`) and fails on REPLACE. The texture environment is not gated |
| 14 | 136–157 | `scene6.EXP` | scene vtable `0x437658` | shared scene runtime | s145 | AGREES s145: every scene6 draw (9 × TRIANGLES 1188, frame `(local · 0.033 + 8.4) · 30`). Colour AGREES s145 (`scene-colours`): scene6's nine meshes are byte-identical to kurwa's first nine, so they take kurwa's OBSERVED +0x18 directions (0.93 off with the port's own normals, 9e-7 with kurwa's) Texture scroll as 9 (AGREES s145). |
| 15 | 156–182 | 256-box scene + strand ribbon | `0x413050` | `effects/late-overlay.js` | s165 | AGREES s165 incl. the ribbon's vertices. Three defects: the strands are ONE `GL_TRIANGLE_STRIP` (0x413f0e `PUSH 5` is GL's TRIANGLE_STRIP — the port read it through MiniGL's enum, where 5 is LINE_STRIP, and widened screen-space line quads); `phaseStep` is held as a double (0x41357b) and was rounded to f32; and the show clock is a FLOAT — the port now quantises it once in `renderAt`, so t − start is the executable's exact float subtraction. Each of the last two alone leaves frames failing State: the ribbon is culled (BACK); after 230 s 0x41bb50 forces depth writes for every mesh. The box texture offset is written by 0x4133e0 AFTER drawing, so each frame draws with the PREVIOUS call's local · 0.22 (0 on the first) — AGREES s165, s183, s200. |
| 16 | 182–233 | triangle pass mode 3 + spring lattice (integrates, 30 fps) | `0x410f90` mode 3 | `effects/main-triangles.js`, `effects/mode3-lattice.js` | s183, s200 | AGREES s183 (3 s steps over the whole interval, camera segments and wrap; a 1 s-step recording also agreed, oracle too large to commit) and s200 (0.1 s steps from activation): 2197-particle lattice (`0x408ca0` build, spring `0x408880`, two radial fields `0x407a80` moved by `0x408bf0`), QUAD_STRIP rows + TRIANGLE_STRIP columns with the 0.04 hole colour switch, skymap strips `0x408f60`. GL_FLAT AGREES (shade state held; MiniGL emulates it). OPEN: first skymap normal per frame inherits the previous frame's; lattice extent, 1/13, the hole threshold and the camera key table (0x43eb78) held by `exe-constants`; the orange colour is NOT held (unannotated) |
| 17 | 233–290 | late triangle/dot pair | `0x410f90` + `0x410470` | `effects/main-triangles.js`, `effects/dot-field.js` | s250 | AGREES s250: matrices, first 64 vertices |
| 18 | 233–290 | linked DISP2/wave cylinder | `0x40f570` | `effects/late-cylinder.js` | s250 | AGREES s250 incl. first 64 vertices + texcoords per copy. Two defects: it drew through raw `gl.drawArrays`, INVISIBLE to the recorder (so no gate could ever have held it), and it omitted the per-copy `glScalef(0.8)` before each `rotate(30)` — copies 2–6 were drawn too large |
| 18b | 233–290 | `d5_2.jpg` design cut, ONE DISPLAYED FRAME LATE | `0x410080` | `effects/texture-overlay.js` | s250 | AGREES s250. Was MISSING: the master stores [0x55a270] = [0x55a230] (d5_2) after `0x410080` has drawn and cleared it, so the cut shows from the second frame of the interval (reads `history`) |

PIXELS vs the original's own trace replayed in Mesa (2026-12-03, `glretrace --snapshot` of each
window's first frame; the port rendered with history [0]; mean |d| per pixel at 640×480): s0 0.00,
s8 1.31, s13 1.78, s20 1.77, s35 1.77, s50 1.60, s57 2.90, s60 2.79, s90 4.12, s125 1.47, s133 0.93,
s145 1.19, s165 0.79, s183 1.08, s200 1.26, s250 1.24. The box gap once recorded here (s200 25.36)
and the scene/wave gaps had one cause class: the NORMAL, which GL_SPHERE_MAP reads and the gate did
not hold. Fixed: (a) GL sphere-maps through the inverse transpose of the modelview 3×3 (MiniGL used
mat3(MV); the boxes are scaled ~48); (b) 0x41bb50 hands +0x18 to glNormalPointer with or without CPU
lighting — the box and scene directions are OBSERVED arrays (`extract-normal-arrays.mjs`, data/
normal-lines.json; the load-time rule for +0x18 is still UNKNOWN); (c) the wave field crosses two
vertex POSITIONS (0x401dd0), sends them unnormalised and enables GL_NORMALIZE (s8 call 15509); (d) the
skymap's first strip inherits the previous frame's last normal. The gate now records the texgen
normal (normalised as GL does under GL_NORMALIZE), texgen and GL_NORMALIZE, sabotage `normal`.
OBSERVED (2026-12-03): the s90 remainder is the GL_LINES layer. With the ten line blocks cut out
on both sides (apitrace trim / MiniGL begin(LINES) skipped) port vs Mesa is 1.05, the level of the
other windows; with them 4.12. The draw calls feeding the lines agree. The original draws them
under GL_LINE_SMOOTH (scene streaks 0x41b490: s57 64 blocks, s90 10; mode 4 wireframe; mode 2's
3 blocks aliased, widths 1/4/12). Antialiased-line coverage is implementation-defined in GL: in
Mesa the s90 line layer adds R +12.3, the port's aliased 1 px lines +16.7, and a one-pixel
coverage ramp emulation +19.3 (gap 5.98) — tried and reverted. Neither Mesa's kernel nor 2000-era
hardware's is the original's semantics, and the capture is too soft to show 1 px lines, so the
port keeps WebGL's aliased lines. s57 confirmed the same way: 67 line blocks cut on both sides →
0.72 (2.90 with them); s60 likewise — 67 line blocks cut → 0.65 (2.79 with them). Mode 3's FIRST call (window s182, 181.9–182.9 s, entered by the recorder's jump): 182.0 s draws
nothing, 182.1 s is the first call and its skymap starts at (0, 0, 1) — the GL default, as the
port's beginFrame — draw stream ALL AGREE. In an unbroken show the entry normal would be the last
immediate glNormal before 182 s (no effect between the wave field's last frame and mode 3 issues
one; array draws leave the current normal as the GL spec permits) — not observable by a jumping
recorder; bounded to the first two skymap vertices of 182.1 s.
SCENE6 DIRECTIONS (kurwa's): scene6 draws with NO normal array (s145 frame 0: nine stride-64
glVertexPointer + glDrawElements, no glNormalPointer), so +0x18 reaches pixels only through the
CPU-lit colour arrays — which the `scene-colours` gate holds at s145 to 1e-5 (sabotage dim/order).
The copy is therefore gate-checked, not assumed.
Window s178 (178.6–179.7 s, 12 frames) added 2026-12-03: draw stream agrees; the box +0x18 arrays
are identical to 200.1 s's (max |Δ| 0); port vs Mesa 0.82. The capture differs from the original's
own Mesa frame by 18.7 there (best capture offset r 0.81) — the capture-verdict drop on
overlay_413050 (r 0.68 → 0.57) is the capture disagreeing with the original, not a port defect.
AUTHORITY: the original's draw calls and their Mesa replay outrank capture pixels (decided 2026-12-03).
FRAME RATE: the show clock is a float from the timer, so time-driven effects do not run faster on
faster hardware (capture vs Mesa at s20/s90/s125/s145/s165/s178: best match at Δ 0 or −0.1 s, no
drift). Modes 2–4 DO depend on frame cadence: fixed 1/24 s steps end on a partial step per displayed
frame, and the camera reads the previous call's clock — the capture machine's cadence is unknown
(the port assumes 1/30 s), so those modes cannot be pinned frame for frame from the capture.

Order of work: one window per row, earliest first. Each window is recorded
(`record-stepped.sh`), parsed, compared, fixed, then blessed into the `callstream` gate — and only
then does the row's state change.

## Deviations that executable evidence cannot settle (consolidated 2026-12-04)

The answer to docs/SUNFLOWER_PORTS_TODO.md §5 "Document every deviation". Each was accepted as
OPEN by the maintainer at sign-off (2026-12-03); the evidence is in the paragraphs above.

| # | what | port does | why it cannot be settled | bound |
|---|---|---|---|---|
| D1 | GL_LINE_SMOOTH coverage (scene streaks 0x41b490, mode 4 wireframe) | WebGL aliased lines | coverage is implementation-defined in GL; Mesa's kernel is not the original's, 2000-era drivers varied, the capture is too soft for 1 px lines | the whole remaining port-vs-Mesa gap at s57/s60/s90 (cut the line blocks: 0.65–1.05, the level of every other window) |
| D2 | frame cadence of modes 2–4 (fixed 1/24 s steps, camera reads the previous call's clock) | assumes 1/30 s frames | the capture machine's cadence is unknown; the draw stream agrees at whatever cadence the recorder ran | modes 2–4 only; time-driven effects do not depend on it (no drift at s20–s178) |
| D3 | load-time rule that fills the boxes'/scenes' +0x18 normal arrays | OBSERVED arrays from the original (`extract-normal-arrays.mjs`, data/normal-lines.json) | the rule itself is not recovered (UNKNOWN); its OUTPUT is the original's own | none in pixels: the arrays are the recorded ones |
| D4 | mode 3's entry normal in an unbroken show | (0,0,1), the GL default — what the recorder observes | a jumping recorder cannot reach 182 s without a jump; the value would be the last immediate glNormal before it | first two skymap vertices of the single frame at 182.1 s |

NOT DEVIATIONS, VERIFICATION GAPS — properties the `callstream` gate does not hold yet, with no
known disagreement: the texture environment, the unit-1 texture matrix, texture contents per bind,
buffer-drawn vertex positions (row 3's cylinder: matrices only), mode 3's orange colour
(unannotated constant). And CAPTURE DISAGREEMENTS that are not port defects: s178, where the
capture differs from the original's own Mesa frame by 18.7 while the port is 0.82 from it.

## Shared MiniGL sphere-map change (c5650f4) — effect on other productions

Measured 2026-12-03 by rendering every 2 s of each production's inspect plan at c5650f4^ and at
HEAD (vendored minigl.js confirmed old/new respectively) and hashing the canvas:

- wonder: 207 samples (147 distinct frames), 0 changed — its environment texcoords are computed on
  the CPU (`wonderEnvironmentTexcoords`), not through the changed shader path.
- lapsus: 105 samples, 54 changed, at rounding level only — max channel delta 1 in 42, 2 in 9,
  3/4/7 in one each; at most 0.07 % of a frame's pixels. With GL_NORMALIZE on and no non-uniform
  scale, inverse-transpose and mat3(MV) give the same direction up to float rounding.
- liquid-wen: no gates.json; not measured.

