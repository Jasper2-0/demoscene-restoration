# Energia — effect inventory, verified one by one against the call stream

Every layer the port draws, the executable function it claims to be, and its verification
state against the ORIGINAL'S RECORDED DRAW STREAM (`ORACLE_WORKFLOW.md`). Nothing earlier counts:
the previous campaign's sign-offs were pixel correlations against a compressed capture, and the
first window (s20) found seven defects in four layers that it had missed.

A layer is **AGREES (window, what)** only for what the `callstream` gate actually holds in that
window. Today the gate holds, per draw: submission order, mode, vertex count, texture first-bind
identity, modelview + projection, vertex bbox, and the first 64 vertices of every begin/end prim
with its unit-0 texcoord (null under texgen) — added after a flip was reported that the bbox could
not see; sabotage `flip` proves it bites. Not held yet: blend / depth / colour state, texture
contents per bind, buffer-drawn vertex positions. The `scene-colours` gate holds the CPU-lit scenes'
colour arrays (read from `apitrace dump --blobs`).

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
| 1 | 0–56 | wave field (two passes) | `0x411e10` / grid `0x411ba0` | `effects/wave-field.js` | s8, s20 | AGREES s8, s20: matrices, vertices (heights exact after the ties-to-even fix). Camera fixes OBSERVED in two windows of one interval |
| 2 | 0–56 | dot field | `0x410470` | `effects/dot-field.js` | s8, s20 | AGREES s8, s20: matrices, first 64 billboard vertices + texcoords. Fixes PROVEN |
| 3 | 0–56 | displaced cylinder ×3 placements × 5 copies, `kalju3512.jpg` | `0x40f070` | `effects/hardcoded-cylinder.js` | s8, s20 | AGREES s8, s20: matrices only (buffer-drawn; positions unheld) |
| 4 | 0–56 | dot-design overlay, `dot.jpg`; then binds `sunftext.jpg` with an EMPTY quad | `0x40c6f0` | `effects/opening-dots.js` | s8, s20 | AGREES s8, s20: first 64 vertices + texcoords (orientation right). The `sunftext` bind was missing — added (it shifted texture identity for every later layer) |
| 5 | 6–18 | Sunflower logo, `s.raw` + `sb.raw` | `0x412750` | `effects/sunflower-logo.js` | s8, s13 | AGREES s8, s13 incl. vertices + texcoords; s13 samples the shrink (mix, size > 0). Was UPSIDE DOWN (t = 0 at the bottom edge), its blurred alpha (1 − f)·mix·env instead of (1 − mix)·env — invisible until 11 s where the original shows it from 6 s — and skipped at alpha 0. Fixes PROVEN (0x412827..0x4129d6 + trace); orientation confirmed by eye 2026-12-03 |
| 6 | 12–56 | design cuts `D2_3`, `D4_4`, `D2_2`, `D4_1` | `0x410080` | `effects/texture-overlay.js` | s13, s20, s35, s50 | AGREES all four cuts (D2_3 s13, D4_4 s20, D2_2 s35, D4_1 s50) incl. vertices + texcoords |

| 6b | 0–~7.3, 233–290 | transition overlay: fade from black (type −1), D4_3 end fade (type 10000), last in every frame | `0x40f930` | `effects/fade-overlay.js` (new) | s0, s8, s13, s20 | AGREES s0 (0.05 s steps through the fade), s8, s13, s20. Was MISSING: the port had no fade from black. The "alpha-0 quad" both earlier windows allowed is its last frame (p > 1 disarms it a frame later), so it needs the DISPLAY HISTORY — `__demo.render({history})`. The event table is empty (count stored once as 0 at 0x40db0e). End fade unrecorded |
| 7 | 56–82 | compositor mode 2 (particles; integrates dt) | mode 2, system vtable `0x4372ec` | `effects/mode2-particles.js`, `effects/integrating-clock.js` (new) | s50 (absent), s60, s57 | AGREES s60 (0.1 s steps from activation) and s57 (1 s steps, 57–68: up to 2517 particles) — every particle position equal at print precision, counts exact. Rebuilt from the executable: (a) ACTIVATION at the first displayed call (`0x406dc0`), system clock LOCAL from 0 (was absolute 44); (b) camera at [0x556c20] − [0x556c04], the PREVIOUS call's clock (first frame: key 0); (c) the step is `0x3d2aaaab` = **1/24 s**, misread as 1/12; (d) forces are computed at the END of a step and used by the next (stale attractor centre), with the x87 register/float split transcribed (0x4077d0, 0x407840, 0x4074ab); (e) emission compares the UNROUNDED sum (0x407c87 — a float compare emitted an extra particle at 67 s); (f) drawn as GL_LINES (0x4087a0, widths 1/4/12; MiniGL `emulateWideLines` rasterises widths > 1 without changing the submitted draw); (g) projection carries glScaled(1,1,−1). Replays `history` (live playback keeps every displayed instant)
| 8 | 56–157 | deterministic triangle pass (six TRIANGLES×900) | `0x410f90` | `effects/main-triangles.js` | s60, s90, s125, s145 | AGREES s60, s90, s125, s145: matrices, first 64 vertices of all six passes, in four intervals (mode 2, kurwa, wave/dot reuse, scene6 + mode 4) |
| 9 | 56–82 | `kurwa2_.exp`, `freak.exp` scenes | scene vtable `0x43765c` | shared scene runtime | s60 | AGREES s60 for every scene draw (meshes + streak lines; mode 2 is the remainder). THREE defects fixed: (a) FRAME — the port stretched each file over its clip; `0x40d600` samples speed·(t − start)·0.3·30 (speeds 0.86 / 2.2 / 0.56 from the constructors); (b) the per-vertex STREAK pass `0x41b490` (scene flag +0x1d, set for kurwa2/kurwa/freak by `0x413150`) was missing — directions OBSERVED from the trace (RUNTIME_MESH.md); (c) DRAW ORDER — `0x414a00` draws opaque meshes first, sorted by min view-space z of their bbox corners (freak's 54 meshes now agree in order). COLOUR AGREES s60 (`scene-colours` gate): `0x41b8c0` lights every render vertex on the CPU — material · dot(d, unit(L − p)) with L the scene's first light (none: (0,0,−1)) in mesh space, unclamped, alpha = opacity; the port used GL lighting, which the executable never enables |
| 10 | 82–122 | `kurwa.exp` scene | `0x43765c` | shared scene runtime | s90 | AGREES s90 incl. all 2100 streak segments, and its colour arrays (`scene-colours`). Same fixes as 9. Projection was wrong only because the frame was (camera FOV is animated) |
| 11 | 82–136 | wave/dot pair, reused | `0x411e10` + `0x410470` | as 1, 2 | s125 | AGREES s125 — confirms 1's camera fixes in a second interval |
| 12 | 122–132 | displaced cylinder, `sc2.jpg` | `0x40f070` | as 3 | s125 | AGREES s125: matrices (buffer-drawn) |
| 13 | 132–157 | compositor mode 4 (metaballs; integrates dt) | mode 4, system vtable `0x437314` (`0x409240`–`0x409570`) | `effects/mode4-metaballs.js` | s133, s145 | AGREES s133 (1 s steps, 133–147) and s145 (0.1 s steps from activation): draws, and the mesh BIT-IDENTICAL to the original's client arrays (`mode4-mesh` gate: positions, normals, indices). Simulation `effects/particle-system.js` (1/24 s step, gravity, bounce box 80 with the kick table, emitter); polygonizer `effects/mode4-polygonizer.js` transcribes `0x404610` (32³ grid, iso 0.5, winding t0,t2,t1). Edges 0–4/7–9/11, boundary cells, clamps and epsilon shortcuts never fire in the recorded frames — disassembly only. Constants read by a scratch PE reader: no evidence record yet |
| 14 | 136–157 | `scene6.EXP` | scene vtable `0x437658` | shared scene runtime | s145 | AGREES s145: every scene6 draw (9 × TRIANGLES 1188, frame `(local · 0.033 + 8.4) · 30`). Colour AGREES s145 (`scene-colours`): scene6's nine meshes are byte-identical to kurwa's first nine, so they take kurwa's OBSERVED +0x18 directions (0.93 off with the port's own normals, 9e-7 with kurwa's) |
| 15 | 156–182 | 256-box scene + strand ribbon | `0x413050` | `effects/late-overlay.js` | s165 | AGREES s165 incl. the ribbon's vertices. Three defects: the strands are ONE `GL_TRIANGLE_STRIP` (0x413f0e `PUSH 5` is GL's TRIANGLE_STRIP — the port read it through MiniGL's enum, where 5 is LINE_STRIP, and widened screen-space line quads); `phaseStep` is held as a double (0x41357b) and was rounded to f32; and the show clock is a FLOAT — the port now quantises it once in `renderAt`, so t − start is the executable's exact float subtraction. Each of the last two alone leaves frames failing |
| 16 | 182–233 | triangle pass mode 3 + spring lattice (integrates, 30 fps) | `0x410f90` mode 3 | `effects/main-triangles.js`, `effects/mode3-lattice.js` | s183, s200 | AGREES s183 (3 s steps over the whole interval, camera segments and wrap; a 1 s-step recording also agreed, oracle too large to commit) and s200 (0.1 s steps from activation): 2197-particle lattice (`0x408ca0` build, spring `0x408880`, two radial fields `0x407a80` moved by `0x408bf0`), QUAD_STRIP rows + TRIANGLE_STRIP columns with the 0.04 hole colour switch, skymap strips `0x408f60`. OPEN: GL_FLAT (MiniGL interpolates colours); first skymap normal per frame inherits the previous frame's; constants read by a scratch PE reader, no evidence record yet |
| 17 | 233–290 | late triangle/dot pair | `0x410f90` + `0x410470` | `effects/main-triangles.js`, `effects/dot-field.js` | s250 | AGREES s250: matrices, first 64 vertices |
| 18 | 233–290 | linked DISP2/wave cylinder | `0x40f570` | `effects/late-cylinder.js` | s250 | AGREES s250 incl. first 64 vertices + texcoords per copy. Two defects: it drew through raw `gl.drawArrays`, INVISIBLE to the recorder (so no gate could ever have held it), and it omitted the per-copy `glScalef(0.8)` before each `rotate(30)` — copies 2–6 were drawn too large |
| 18b | 233–290 | `d5_2.jpg` design cut, ONE DISPLAYED FRAME LATE | `0x410080` | `effects/texture-overlay.js` | s250 | AGREES s250. Was MISSING: the master stores [0x55a270] = [0x55a230] (d5_2) after `0x410080` has drawn and cleared it, so the cut shows from the second frame of the interval (reads `history`) |

Order of work: one window per row, earliest first. Each window is recorded
(`record-stepped.sh`), parsed, compared, fixed, then blessed into the `callstream` gate — and only
then does the row's state change.
