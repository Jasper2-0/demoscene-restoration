# Genoaux — reverse-engineering notes

- demozoo: https://demozoo.org/productions/63983/
- pouet: https://www.pouet.net/prod.php?which=8528
- original: https://files.scene.org/get/parties/2003/altparty03/demo/hjb_geno.zip
- party: Alternative Party 2003, Alternative Demo compo, 17th (2003-01-11)

Genoaux is the **smallest complete member of the Haujobb engine family** — six
scenes, nine textures, one geometry file — and it exercises the full 2002 script
grammar. That is why it is being ported first: it is the least show for the most
engine coverage, so it proves the shared runtime before any of the big ones
depend on it.

The cross-production study is **[docs/HAUJOBB_PORT_STUDY.md](../../../../docs/HAUJOBB_PORT_STUDY.md)**;
this file records only what is specific to Genoaux, and what still has to be
established here.

## Triage result

| | |
|---|---|
| exe | `Genoaux.exe`, 425,984 B, MSVC 6 + static MFC, **not packed**, no overlay |
| twin | same 425,984 B and ~76% byte-identical to Channel 5's `morning.exe` |
| GL | 1.1 fixed-function + `ARB_multitexture`; `render2texture` = `glCopyTexSubImage2D` 512×256 |
| audio | BASS, `mouthwash.mp3`, 160.026 s; clock = BASS byte position ÷ 176.4, resynced every 10 s |
| jpeg | `ijl11.dll` (Intel JPEG Library 1.1), baseline; browsers decode these directly |
| data | 6 `.HJB` scenes, `STAR.OB3`, 9 jpg, `Script.txt` — all loose on disk |
| fossils | `STAR.OB3` byte-identical across 5 productions; build tree `C:\Genouax\Data\` (misspelled) |

## Formats

All three formats this production uses are decoded — see the study for the full
layouts, and `docs/haujobb/tools/` for parsers.

- **`.HJB`** — 3ds Max node-tree export. Keys are
  `{ i32 frame; f32 tension, continuity, bias, unused, unused; value }`;
  pos/scale 36 B, rot 40 B (quaternion, **w,x,y,z**), float 28 B, morph
  28 B + nv×12. Kochanek-Bartels tangents at load, cubic Hermite at runtime,
  quaternions by 3-level de-Casteljau slerp.
- **`STAR.OB3`** — `u16 nverts, nfaces; nverts×3×s16; nfaces×10×s16
  {v0,v1,v2,mat,3×(u,v)/256}` with **V flipped**. `4 + 72 + 120 = 196` = the file.
- **`Script.txt`** — the 2002 grammar, recovered from the parser rather than the
  data. `[part]` is 6 lines and its number is an **absolute end-time in ms**
  (last part 160000 ≈ the mp3's 160.026 s).

## The frame, as the original draws it

Measured 2026-08-27 from two Wine `+opengl` recordings — one at `[mp3]` offset 0
(90 s, 831,961 calls) and one at offset 150 (60 s), which crosses the 144.115 s
part boundary. Both parts are therefore observed, not inferred.

```
per frame:
  glMatrixMode(PROJECTION) · glLoadIdentity · glMultMatrixd     <- projection
  glViewport(window)
  glMatrixMode(MODELVIEW) · glLoadIdentity
  glClearColor(0,0,0,1) · glClear(COLOR)                        <- the only colour clear
  for each layer in the part's chain, IN SCRIPT ORDER:
      glViewport(512x256 if rendertexturesize else window)
      glPushMatrix
      glClearColor(0,0,0,1) · glClear(DEPTH)                    <- depth only
        ... the layer body ...
      glPopMatrix
```

So the five scenes of part 1 are **not a scene graph**. They are five independent
renders composited into one colour buffer, each with a fresh depth range, in the
order the script lists them. Getting that wrong yields a plausible picture with
the wrong occlusion — which a screenshot comparison would pass and a draw-stream
diff does not.

The accounting closes exactly, which is why the reading is not a guess:

| observed | = | predicted |
|---|---|---|
| 246 colour clears | = | 123 frames x 2 (head + `render2texture`) |
| 861 depth clears | = | 123 frames x 7 layers |
| 246 viewports at 512x256 | = | 123 x 2 (`Silhuets` + `render2texture`) |
| 741 viewports at 632x453 | = | 123 x 6 (head + 5 layers) + 3 at startup |

`npm run test:haujobb-layers` asserts this against `Script.txt`; the per-layer
profile at part 1, frame 60 is:

| layer | viewport | source | lists | prims | texture |
|---|---|---|---|---|---|
| 0 | 512x256 | `Silhuets.hjb` | 4 | 0 | — |
| 1 | 512x256 | `render2texture` | 0 | 0 | 8 (+`glCopyTexSubImage2D` 512x256, `glClear(COLOR)`) |
| 2 | 632x453 | `Tunnel_Plane.hjb` | 4 | 0 | — |
| 3 | 632x453 | `Circles_Plane.hjb` | 1 | 0 | — |
| 4 | 632x453 | `Twist.hjb` | 1 | 0 | — |
| 5 | 632x453 | `Layers.hjb` | 3 | 0 | — |
| 6 | 632x453 | `tunnel` | **484** | 0 | 16 |

Part 2 is one layer: `Black.hjb`, 1 list and 4 immediate-mode quads — the
`End_Titles.jpg` fullscreen overlay drawn through the `glOrtho` path at the tail
of `FUN_00406df0`.

**`tunnel` is an instanced starfield.** 484 `glCallList` per frame with one
texture bound and no immediate-mode geometry of its own, under
`[addeffect] tunnel / Star.jpg / 0 / 90 / 85`. It replays `STAR.OB3` — the
196-byte quad that is byte-identical across five productions — several hundred
times. That is a far cheaper drawer than the name suggests. What *places* the
484 instances (`FUN_00404650`, shared with `droid1`/`droid2` via a mode flag) is
still unread, and is the next thing to decompile.

## Gates

`npm run verify:genoaux` = `run-gates.mjs genoaux && inspect/claim.mjs genoaux`.

| gate | asserts | sabotage modes (all seen to exit 1) |
|---|---|---|
| `geometry-vs-trace` | the `.HJB` reader's 14 meshes account for all 28 display lists the original compiled, at one constant 2:1 ratio | `dropface`, `extralist` |
| `layers-vs-trace` | the script reader's ordered layer chain, and its positional `[parameter]` flag, match the original's own frame loop | `flat`, `reorder`, `dropaddpart` |

Both read only tracked files, so they run on a fresh clone with no Docker and no
`originals/`. The evidence they read — `work/verify/oracle-lists.json` and
`oracle-layers.json` — is recorded output of `Genoaux.exe` under Wine, committed as
blessed evidence. Refresh it with `tools/winebox/record-gl.sh`, then
`extract-lists.mjs --accounting-out` and `extract-layers.mjs --out`.

The 252-file corpus check (`npm run test:haujobb`) is **not** a gate here: it needs
`originals/haujobb/`, and a 77 under `--sabotage` counts as blindness.

## The renderer, read from the binary (2026-08-27)

Decompiles in [`docs/haujobb/re/`](../../../../docs/haujobb/re/): `drawers.c`,
`camera.c`, `eval.c`. All from `Genoaux.exe`.

### The projection is four scalars, not sixteen opaque doubles

**Every projection in this program comes from `gluPerspective`** — ten call sites,
and no `glFrustum` anywhere. The scene camera (`FUN_00410e90`) does:

```c
glMatrixMode(GL_PROJECTION); glLoadIdentity();
gluPerspective(fov, aspect, near, far);      // fov sampled from the camera's fov TRACK
gluLookAt(eye, target, up);                  // up rotated by the roll TRACK
glMatrixMode(GL_MODELVIEW); glLoadIdentity();
```

Two things follow, and both are load-bearing for the port:

1. **`gluLookAt` goes onto GL_PROJECTION, not GL_MODELVIEW**, and MODELVIEW is left
   identity at the start of every layer. The view transform lives in the projection
   matrix. A port that puts the camera in the modelview will look right until
   something reads the modelview — lighting, or a sphere-map texgen, both of which
   this family uses.
2. The `glMultMatrixd` that `WINEDEBUG=+opengl` logs as a bare pointer **is
   `gluPerspective`'s output**. So the matrix the cheap oracle cannot see is fully
   determined by `(fov, aspect, near, far)`. Confirmed by count: 865
   `glMatrixMode(GL_PROJECTION)` against 864 `glMultMatrixd`, one per layer.

~~**This weakens the case for the apitrace run in Phase 2 of the plan.** The camera can
be checked analytically against four scalars rather than diffed as an opaque matrix.
apitrace is still the only way to see vertex data.~~

**WRONG, and expensively so.** Knowing the matrix is four scalars is not the same as
knowing the four scalars: `+opengl` shows neither. Reducing sixteen unknowns to four
does nothing if all four are invisible. The apitrace run went on to find, in order,
the camera's up vector (the port used world Y against a Z-up exporter, rolling every
camera in both productions — reported by a viewer as "rotated 90 degrees counter
clockwise"), and then BOTH of the tunnel's frustum defects below. Three defects, none
of them visible to the cheap oracle, and this paragraph argued against the tool that
found all three.

### The tunnel's frustum is the effect's own, and `p3` is its field of view

**RESOLVED 2026-08-28.** The port drew the tunnel at fovY 45 with far 10000 for the
whole campaign. Both numbers are real, and both were read off a real recorded matrix
— **the wrong one**. 45/10000 is the FRAME HEAD's frustum (`camera.c`'s literal
`0x40468000_00000000`), which the dump prints a few calls *after* the tunnel's, and
the note that recorded it said "fovY exactly 45" with an confident aside that 45 is
also the per-instance rotation step. The coincidence was real and the reading was not.

A `gluPerspective` matrix inverts back to its own arguments, so one recorded matrix
settles all four:

```
m5  = cot(fov/2)              m0  = m5/aspect
m10 = -(f+n)/(f-n)            m14 = -2fn/(f-n)
```

| frustum | fov | aspect | near | far |
|---|---|---|---|---|
| frame head | 45.0000 | 1.395143 (632/453) | 0.1 | 10000 |
| scene cameras (5) | 54.43 – 100.39, from the fov TRACK | 1.276923 | 0.1 | 10000 |
| **the tunnel** | **85.0000** | 1.395143 | 0.1 | **80000** |

`cot(42.5°) = 1.091308501069` against a recorded `m5 = 1.091308501069271` — 85.000000
degrees, not a fitted number. And Genoaux's script says

```
[addeffect] tunnel  Star.jpg  0  90  85
```

so **p3 is the field of view**. Across the corpus p3 is 85 (Genoaux's tunnel), 100
(Elements' tunnel), 90 (Liquid throughout) and 0 on every `render2texture` — which
draws a fullscreen quad and builds no frustum at all. `FUN_00404650` passes a
caller-supplied value as `gluPerspective`'s first argument rather than a literal;
Ghidra binds that argument to the mode flag (`case 4: FUN_00404650(1.4013e-45)`, which
is integer 1 reinterpreted as a float), so the decompile alone could not have said it.

**The far plane was wrong with it, and cost more.** At far 10000 only 16 of the 120
rings fall inside the frustum; at 80000, 60 do. The port was drawing a quarter of the
tunnel. It does not brighten the frame, though — `glBlendFunc(GL_SRC_ALPHA,
GL_SRC_ALPHA)` scales the DESTINATION by alpha too, so each extra layer of distant
stars attenuates what is behind it, and the measured YAVG moves 52.800 → 52.387.

What it does fix is structural. The tunnel's extent, port against original at a pinned
t = 20 s:

| | first lit row | last | YAVG |
|---|---|---|---|
| port, fov 45 far 10000 | 14 | 452 | 53.616 |
| port, fov 85 far 10000 | 61 | 437 | 52.800 |
| port, fov 85 far 80000 | 61 | 437 | 52.387 |
| **original** | **61** | **437** | 61.455 |

The rows now agree exactly. They did not for any value of the star scale — that was
bisected first, at 1, 0.695 and 0.390, and the first lit row stayed at 14 in all
three, which is what ruled the scale out and sent the search to the projection.

One more thing the trace shows: the original leaves PROJECTION identity and multiplies
the perspective onto **MODELVIEW** (`FUN_00404650` sets PROJECTION identity, switches
to MODELVIEW, then calls `gluPerspective`). With lighting and fog off the two splits
give the same clip coordinates, so the port keeps the conventional one — but it is
what identifies an effect's frustum in the recording, and `extract-projection.mjs`
selects on it rather than on the value.

Gated by `projection-vs-trace`, which picks the effect's entry by that structure, takes
the chain position the recording names, and rebuilds the matrix from the script's own
p3 — so it asserts p3 is the fov rather than assuming it.

### The scene camera's aspect ratio is a constant in the binary

**RESOLVED 2026-08-28**, and found by the same artifact one line further down. Every
recorded scene camera has aspect **1.276923077**, and `FUN_00410e90` passes a literal
double to `gluPerspective`: `0x3ff46e46e46e46e4` = 1.2769230769230768, which is 83/65.
Ghidra prints it split across two words (`uVar7 = 0xe46e46e4`, `uVar8 = 0x3ff46e46`)
and shows `gluPerspective` with three arguments, which is why it reads as noise.

**It is not derived from anything.** The recording carries the same constant at TWO
viewports — 512x256 for the render-to-texture layers and 632x453 for the window ones —
while the frame head and the tunnel both use the viewport's own 632/453 = 1.395143. So
the engine derives the aspect for those two and hardcodes it for scene cameras.

The port passed `vp.w / vp.h`, rendering every scene 9.3% wide. Against the original at
a pinned t = 20 s, matched 632x453:

| | mean \|diff\| | within 8 levels | YAVG |
|---|---|---|---|
| viewport aspect | 13.84 | 63.6% | 52.387 |
| **constant 1.276923** | **7.12** | **77.4%** | **56.244** |
| original | — | — | 61.455 |

`camera-vs-trace` reads the same dump and could not see it: it checks the view basis
and the eye position, and the aspect is in the matrix beside them — the same
neighbour blindness as everything else in this list. `setCamera` no longer takes an
`aspect` parameter at all, since having one is how the viewport's got in.

### The tunnel sets a colour per instance, and the port set none

**RESOLVED 2026-08-28**, and it was the largest single pixel error left in the frame.

The original issues **480 `glColor3f` calls** in the tunnel layer, one per instance,
alongside 480 `glScalef`. `glColor3f` sets alpha to **1 by definition**, and the layer
draws with `glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA)` — so the tunnel is **purely
additive**: `dst*1 + src*1`.

The port set no colour at all. GL colour is state, so the tunnel inherited whatever the
previous layer left behind — and the layer before it is a scene whose additive
materials set alpha 0.99, 0.34 or 0.11. At 0.11 the star field was scaling the frame
*behind* it by 0.11. **It was eating light rather than adding it.**

The tunnel layer is found in the log by its blend pair, which is unique: across the
whole recording `glBlendFunc` is `(770, 1)` seven times and `(770, 770)` exactly twice,
and both of the latter are followed by `glTranslatef z = 36000` = `TUNNEL.baseDepth`.

**Both quantities are ranges, and share one generator.** Over the 480 instances:

| | min | max | mean | distinct |
|---|---|---|---|---|
| red | 0.847412 | 0.999985 | 0.924162 | 466 |
| green | 0.847412 | 0.999985 | 0.923698 | 471 |
| blue | 0.847412 | 0.999985 | 0.923762 | 475 |
| scale | 0.389694 | 0.999985 | 0.696671 | 476 |

The **same maximum** for all four, and the colour's amplitude is exactly a quarter of
the scale's — one generator with a phase per channel. Neither is a function of the show
clock (see the star-scale finding), so the port draws the **mean** rather than
inventing a determinism the original does not have. The mean, not the midpoint: both
estimate the same centre and agree to 0.002, but the midpoint rests on the two observed
extremes, which move between recordings, while the mean uses all 480.

**1.0 is not a neutral default — it is the observed maximum**, and it is what the port
shipped for the scale. `drawTunnel`'s `scale` default is now `TUNNEL.scale`; the gate
caught the leftover `= 1` in the signature within a minute of being written, reporting
that 1 is outside the recorded range at all.

**IT INVALIDATED A MEASUREMENT**, which is the part worth carrying forward. A star-scale
sweep run under the stale alpha reported smaller stars as monotonically better — 0.390
beating 0.695 beating 1.0 — because a larger sprite attenuated more of the frame. Under
the correct blend the ordering reverses. **A sweep of one parameter means nothing unless
every other parameter in the same pipeline stage is already right.**

Against the original at a pinned t = 20 s, matched 632x453:

| | saturated white | mean \|diff\| | within 8 levels | YAVG |
|---|---|---|---|---|
| inherited alpha | 0.399% | 6.67 | 77.4% | 56.17 |
| **colour set, alpha 1** | **3.050%** | **3.99** | **92.9%** | **58.61** |
| original | 3.793% | — | — | 60.48 |

Gated by `tunnel-shading-vs-trace`, which asserts the colour is emitted BEFORE the
first draw — the shape of the bug, since a value check has nothing to compare when the
call is missing entirely.

### Texture filters: what the recording says, and what the port still does

**Measured 2026-08-28, and deliberately NOT fixed yet.** The engine never calls
`gluBuild2DMipmaps` — zero occurrences — and uploads each mip level with its own
`glTexImage2D`, so a chain is visible as `level 0..N`. Across 16 texture objects:

| count | MIN filter | MAG | levels | sizes |
|---|---|---|---|---|
| 8 | `GL_NEAREST` | `GL_LINEAR` | 1 | 512x256 |
| 5 | `GL_LINEAR` | `GL_LINEAR` | 1 | 1024x1024, 1024x512, 512x256, 64x64 |
| 3 | `GL_LINEAR_MIPMAP_NEAREST` | `GL_LINEAR` | 5, 8, 9 | 16x16, 128x128, 256x256 |

**`nomipmap` does not mean `GL_NEAREST`.** Tunnel.jpg carries the flag at 1024x1024 and
gets `GL_LINEAR`. Every `GL_NEAREST` texture is **512x256** — the size the engine
allocates for its own overlay tiles and render-to-texture targets. So the filter
follows *who created the texture*, not what the script said about it.

MiniGL emits `GL_LINEAR` where the original emits `GL_NEAREST`, and
`GL_LINEAR_MIPMAP_LINEAR` where it emits `GL_LINEAR_MIPMAP_NEAREST`. Both measured at a
pinned t = 20 s: the mip filter is a **no-op** (mean |diff| 3.987 against 3.988 — the
mipmapped textures are never minified far enough for level selection to differ), and
the `GL_NEAREST` class is **not drawn at all in part 0**, since the overlay only runs in
part 2. Applying `GL_NEAREST` to everything makes it worse (4.37), which is the
expected result of also changing Tunnel.jpg.

Fixing it needs a filter argument through MiniGL — shared by thirteen vendored sites —
and an original capture of an overlay-bearing frame to measure against. Neither exists
yet, so it is recorded rather than guessed at. What IS gated
(`texture-params-vs-trace`) is the mip DECISION, which the port does match exactly:
nine `[textures]` entries, five `nomipmap` and one `fullscreen`, predict three chains,
and the recording uploads three.

### Texture identity: GL ids follow the script's order, and that maps every list

**Established 2026-08-28.** GL hands out object names in creation order, so the
recording's texture ids follow `[textures]` exactly from **5**, with the `fullscreen`
entry consuming **four** because it becomes four 512x256 tiles:

| script order | id | recorded | file |
|---|---|---|---|
| Black.jpg | 5 | 16x16 | 16x16 |
| Tunnel.jpg | 6 | 1024x1024 | 1024x1024 |
| Text_Layer.jpg | 7 | 1024x512 | 1024x512 |
| 512256_1.jpg | 8 | 512x256 | 512x256 |
| allwhite.jpg | 9 | 128x128 | 128x128 |
| Circles.jpg | 10 | 1024x512 | 1024x512 |
| Galaxies.jpg | 11 | 256x256 | 256x256 |
| End_Titles.jpg | **12,13,14,15** | 512x256 x4 | 640x480 |
| Star.jpg | 16 | 64x64 | 64x64 |

Star landing on exactly **16** is only true if the fullscreen entry really consumes
four, which turns the tiling rule into an assertion rather than a transcription. And it
disambiguates what size alone cannot — Text_Layer.jpg and Circles.jpg are both
1024x512, and only the order separates them.

**That mapped every display list to its mesh.** Geometry is submitted through
`glVertexPointer` (28 calls), so `+opengl` logs a pointer and the vertices are
invisible; the binds are not. Only ODD lists are ever called — each mesh compiles a
blended and an unblended variant and the engine calls the one its material asks for —
and one part-0 frame is:

```
  viewport 512x256    17 Black · 19 AllWhite · 21 Black · 23 Black     <- Silhuets
  [the render2texture effect: copy, then a second COLOUR clear]
  viewport 632x453     9 Tunnel · 11,13,15 512256_1                    <- Tunnel_Plane
  viewport 632x453    25 Circles                                       <- Circles_Plane
  viewport 632x453    27 Galaxies                                      <- Twist
  viewport 632x453     3 Black · 5 Black · 7 Text_Layer                <- Layers
  viewport 632x453    480 x list 2                                     <- the tunnel
```

**The port matches this mesh for mesh, texture for texture, in order**, including the
blend classification (`amount < 1` -> the 770/1 lists) and the 4/1/1/3/4 mesh counts.
So the remaining pixel gap is not structural.

### The green cast: narrowed, and still open

**Refreshed after the blend fix, which changed the frame.** Whole-frame channel means
at a pinned t = 20 s:

| | R | G | B |
|---|---|---|---|
| original | 59.38 | **62.81** | 59.25 |
| port (settled) | 59.90 | **60.24** | 60.03 |
| difference | +0.52 | **−2.57** | +0.78 |

**Red and blue now match to under 0.8. Green alone is short, by 2.57.** That is the
whole of what is left. On lit content the original runs about +4 on green relative to
its own red, against the port's +0.3, and its single most common colour is `0,1,0` at
17% of all pixels — green-only, with red and blue at exactly zero.

Ruled out, each by measurement:

- **Lights and materials.** `GL_DIFFUSE` is `(1,1,1,1)` and the material diffuse
  `(0.8,0.8,0.8,1)` — neutral, in every recorded layer.
- **A missing texture.** All 11 material maps across the six scenes resolve to a
  loaded texture; none silently falls back to untextured white.
- **A 16-bit framebuffer.** The capture has 256 distinct values in every channel, and
  simulating RGB565 on the port moves G−R only 0.34 → 0.58, not 3.44.
- **The capture pipeline.** `shot.sh` is `xwd -root | xwdtopnm | pnmtopng` — lossless
  RGB throughout, with no YCbCr stage that could bias green.
- **Cross-frame feedback.** Rendering the same `showMs` 1, 2, 3, 5, 10, 30 and 90 times
  gives a byte-identical frame: `render2texture` copies and `Tunnel_Plane` samples
  within one frame, so there is no accumulation for the port to be missing.
- **Texture tint reaching the bright areas.** The only green texture is Tunnel.jpg
  (mean G−R 2.53), and its green lives in its dark EDGES (G−R 5–10) while its bright
  centre is neutral (0.2–0.9). The layer that gets captured and resampled is
  `Silhuets`, whose textures are `black` and `allwhite`. So no green source feeds the
  bright regions where the original's cast is strongest.

Also ruled out since, each from the recording itself:

- **Anything green in the GL stream.** All 960 `glColor3f` calls in the log are the
  tunnel's, and their channel means are neutral to 5e-4. `glMaterialfv` appears only
  with `GL_DIFFUSE`, `glLightfv` only with `GL_DIFFUSE` and `GL_POSITION`; there is no
  `GL_AMBIENT`, no `glLightModel`, no `glColorMaterial`, and **no `glTexEnv` at all**,
  so the texture environment is the default `GL_MODULATE`.
- **Fog.** Zero `glFog*` calls. The full enable/disable census is DEPTH_TEST, BLEND,
  LIGHTING, CULL_FACE, TEXTURE_2D, NORMALIZE, LIGHT0 and TEXTURE_GEN_S/T — nothing
  that carries a colour.
- **The capture, again and properly.** In the raw 1024x768 `xwd` of the root window,
  the desktop outside the demo is exactly `(0,0,0)`, mean over 30,000 pixels. The
  bias is produced inside the demo window, not by the grab.
- **A quantized framebuffer.** All 256 values are present in every channel of the
  original with more than 50 pixels each — smooth 24-bit histograms, no gaps.

And the transfer was measured directly, over pixels the port renders NEUTRAL
(R = G = B), asking what the original holds at the same coordinates:

| port v | n | orig R | orig G | orig B |
|---|---|---|---|---|
| 50 | 703 | 51.08 | 55.01 | 51.12 |
| 70 | 426 | 70.55 | 74.55 | 69.87 |
| 90 | 314 | 91.46 | 96.63 | 90.69 |

**Red and blue track the port to within a level; green sits about four higher, at
every level.** It is an additive green offset, not a gain, and it is flat from v = 2
to v = 90 before clipping takes it back at 255.

Also ruled out since:

- **Colour management or a different JPEG decoder.** None of the textures carries an
  ICC profile — plain JFIF. And the BROWSER's decode was measured against ffmpeg's,
  drawn to a canvas and read back: Tunnel.jpg gives R 50.080 / G 52.547 / B 51.769
  against 50.040 / 52.566 / 51.707, and Galaxies, Star and Circles agree as closely.
  Every channel is within 0.06. The port and the oracle see the same texels.
- **A quantized texture format.** The original uploads with UNSIZED internal formats —
  `3` and `GL_RGB` (25 textures) and `GL_RGBA` (8), all `GL_UNSIGNED_BYTE`. The driver
  is free to store RGB565, which gives green an extra bit, but that quantization is
  unbiased and cannot produce a one-directional lift.

**Tested, partial, and NOT shipped: 565 texture storage.** The one mechanism that can
be green-specific is that the original's unsized `GL_RGB` may be stored as RGB565 and
expanded by SHIFTING rather than bit-replication, which loses up to 7 levels on red and
blue but only 3 on green — a biased, green-favouring error. Applied where it belongs,
at texture upload rather than to the finished frame:

| | R | G | B | G−R | mean \|diff\| | within 8 |
|---|---|---|---|---|---|---|
| original | 59.38 | 62.81 | 59.25 | 3.44 | — | — |
| port, 8-bit textures | 59.90 | 60.24 | 60.03 | 0.34 | **2.77** | **93.7%** |
| port, 565 textures | 57.52 | 59.02 | 57.65 | 1.51 | 3.72 | 92.2% |

It moves the green gap by about a third and costs 0.95 of overall agreement, because it
darkens everything while the original is both greener AND as bright as the port. So it
is part of the answer at most, and shipping it would trade a real improvement for a
partial one. Not shipped.

Tunnel.jpg's dark edges do explain the original's `0,1,0` background. Nothing yet
explains the green-only deficit on lit content, and it is now the only thing left —
worth 2.57 of 255, or 1%.

### The scene camera's field of view was ungated, and is correct

**Verified 2026-08-28.** `camera-vs-trace` states outright that it checks the
projection "only for its shape" — it verifies the view basis and the eye position, and
the fov sits in the matrix beside them, so nothing checked it. The engine samples the
camera node's fov TRACK and converts it as `fov * 360 / PI`, which is an odd factor and
wrong by exactly 2x if written as the obvious `180 / PI`.

Genoaux's five scene cameras hold **one constant key each**, so the recording pins five
independent values at once:

| scene | recorded | port | diff |
|---|---|---|---|
| Silhuets | 83.97444 | 83.97442 | −0.00002 |
| Tunnel_Plane | 54.43217 | 54.43222 | +0.00005 |
| Circles_Plane | 73.73979 | 73.73979 | 0.00000 |
| Twist | 100.38893 | 100.38886 | −0.00007 |
| Layers | 73.73979 | 73.73979 | 0.00000 |

Now asserted by `projection-vs-trace`, with `fovdegrees` and `fovradians` as sabotage.

### What the central hot spot is not

The largest remaining localized error is a cell around x 265..375, y 195..275 where the
port is up to 117 levels darker. Cropped, the original is almost entirely blown-out
white there while the port shows the dark objects clearly — an **occlusion**
difference, not a brightness one. In that rectangle the port is 10.2% below level 16
and 40.9% above 240; the original is 0.7% and 67.4%.

**IT IS NOT IN `Tunnel_Plane`, AND THE EARLIER ATTRIBUTION HERE WAS WRONG.** It came
from rendering the port's layers in isolation with `?layer=`, which cannot be compared
against anything: a render-to-texture link's output is only visible through the layer
that samples it, so `?layer=2` draws `Box01` against a black feedback buffer and looks
like the culprit.

The way to attribute a layer is to truncate BOTH sides to the same length. `shot.sh`
copies the exe's directory and runs from there, so a scratch copy with a cut
`Script.txt` gives the original with a shortened chain; `?upto=N` does the same for the
port. Measured at a pinned t = 20 s:

| chain | original whole | hot | port whole | hot |
|---|---|---|---|---|
| upto=0 — Silhuets alone | 30.39 | 16.6 | 30.39 | 16.6 |
| upto=2 — + render2texture + Tunnel_Plane | 77.49 | 161.3 | 79.03 | 162.0 |
| upto=3 — + Circles_Plane | 80.88 | 171.3 | 81.64 | 171.1 |
| upto=4 — + Twist | 70.06 | 171.3 | 65.90 | 171.1 |
| upto=5 — + Layers | 58.39 | 171.3 | 58.24 | 171.1 |
| full — + the tunnel effect | 61.46 | **218.7** | 58.69 | **172.3** |

**Silhuets alone is identical to two decimals**, every cut through `Layers` agrees to
0.2, and then the last link diverges: the tunnel adds **+47.5** to that rectangle in
the original and **+1.2** in the port. It is the only divergence in the frame.

The difference image `full − cut5` shows why it reads as an occlusion difference: the
original's tunnel light saturates the dark silhouette shapes to white, so the
difference takes their outline. It is a brightness difference wearing a shape.

**And everything about the tunnel checks out against the recording.** One instance's
transform sequence, from the log:

```
  glTranslatef 0, 0, 36000        <- TUNNEL.baseDepth
  glTranslatef 0, 0, 0            <- ring 0
  glTranslatef 3750, 0, 0         <- = 1.5 x 2500, tunnelPlacement at phase 0
  glRotatef 0 (0,0,1) · 90 (0,1,0) · 0 (0,0,1) · 0 (4,5,7)
  glScalef 0.694824               <- the port ships 0.696671, the recorded mean
  glColor3f 0.923706              <- the port ships 0.923874
  glCallList 2
```

and list 2 itself is `GL_TRIANGLES`, 18 vertices spanning −857..873 — which the port's
`ob3Geometry` reproduces exactly. Its texcoords are `t ∈ [0.003906, 1]`; the port's are
`v ∈ [−1, 0]`, which maps to the same range under `GL_REPEAT`, so the V negation is a
smell rather than a defect. The texture is id 16 = Star.jpg either way.

**`Star.jpg` is essentially black** — mean 0.52, max 134, exactly one pixel above 128 —
so a star only matters by ACCUMULATING with its neighbours. Computed from the port's
own constants, 236 of the 480 instances survive the frustum (244 are behind the near
plane, rings 0–59 at positive z) and about 172 of those land within 40 px of centre at
11–17 px across. Counting blobs above level 24 in each side's tunnel-only image: the
totals AWAY from the centre agree (1862 px original, 1505 port), and inside 90 px of
centre they do not — 2860 px in 30 blobs against 256 px in 34. Same stars, same places,
same sizes; twenty times less light where they pile up.

### The bisection's attribution was itself wrong, and the scale is not frame-driven

Two corrections, both from capturing the original's tunnel IN ISOLATION (a script whose
part 0 is `Black.hjb` plus `[addeffect] tunnel`) rather than by differencing two runs.

**1. `full − cut5` is not the tunnel.** Over black the original's tunnel contributes
only **6.37** to that rectangle, not the 47.5 the subtraction attributed to it — and
87% of its star peaks appear in both configurations at a median ratio of 0.93, so it
draws the same picture either way. Removing the last link therefore changes the EARLIER
layers too, and the difference of two runs is not that link's contribution. The
per-layer table above is still sound as a table of cumulative frames; only the
subtraction between the last two rows was over-read.

Matched star for star in isolation, the port's tunnel is right: of the original's 163
peaks above level 40, **163 have a port peak within 3 px, at a median brightness ratio
of 1.00**. What differs is faint — 89.6% of the remaining gap sits at levels 1–15, a
smooth broad wash (94.2% of adjacent faint pixels are identical, so not dithering).

**2. THE PER-INSTANCE SCALE IS DETERMINISTIC.** An earlier note here said it was
frame-driven and that there was "no rate to port". That was wrong. The recording holds
two consecutive tunnel layers and they agree on **all 480 scales and all 480 colours to
the last digit**. A single sinusoid in a running counter `k = ring*perRing + i`

```
scale(k) = 0.696671 + 0.305126 * sin(0.55874985 * k - 0.011059)
```

reproduces every one to an RMS of **0.0026** and a worst case of **0.0053**. The port
now emits that instead of the mean, and `tunnel-shading-vs-trace` checks the whole
emitted sequence instance by instance.

The RED channel is the same generator — `R = 1 - (1 - scale)/4`, exact to 1e-5 across
the run. BLUE fits its own sinusoid at omega 2.62954 (RMS 0.0047). GREEN fits neither
at any frequency below Nyquist (best RMS 0.038), so the colour is still shipped as the
recorded mean and still checked against the mean.

It does not move the pixels: the hot spot goes 172.3 to 172.4. It is shipped because it
is what the original does, and because the claim it replaces was false.

### Two more things the recording says and the port does not do

- **Every scene mesh is drawn with `GL_CULL_FACE` enabled**, inside its own display
  list, with `glCullFace(GL_BACK)` and the default winding. Checked per list, not just
  once: all fourteen enable it, the three additive spheres included. The port never
  enables culling at all.
  **And the arithmetic is a coincidence worth staring at.** Over the rectangle the three
  spheres dominate: the port WITHOUT culling gives 218.3, the port WITH culling 126.4,
  and the original — which culls — gives **218.7**. So the port's double-sided draw lands
  on the original's single-sided result, and correcting the culling on its own costs
  2.77 → 5.46 of whole-frame agreement.
  Two errors of opposite sign are cancelling: the port draws the back half of every
  additive sphere, and it is short by about the same amount somewhere else. Culling
  GL_FRONT instead removes nearly everything (whole-frame 5.85), so the port's winding
  is not reversed — the faces are CCW and culling keeps the near half, as it should.
  **What culling removes says it is a WINDING problem, not a missing-light one.** Cropped,
  the port under back-culling has a black ELLIPSE where the bright centre was — not a
  dimmer centre, an absent one. That is the signature of a single PLANE disappearing,
  not of a sphere losing its far half (which would halve the light, not delete it), and
  the plane in question is `Tunnel_Plane`'s `Box01`: two triangles carrying Tunnel.jpg
  across the whole view. A plane wound away from the camera vanishes completely under
  `GL_BACK`.
  And it is not a global flip: culling `GL_FRONT` instead empties the frame (whole 5.85,
  hot spot 3.1), so most triangles ARE front-facing. Different meshes are wound
  differently in the port, and at least the plane is inverted.
  **The evidence to settle it does not exist yet.** The .HJB meshes reach GL through
  `glVertexPointer` — 28 calls — so `+opengl` logs a pointer and the vertex ORDER is
  invisible; only `STAR.OB3`, which is immediate mode, can be checked, and it matches
  exactly. Confirming the .HJB winding needs an apitrace with array contents
  (`record-apitrace.sh`), which has never been run for this. Until then the port draws
  double-sided, which is wrong in a way that happens to land on the right answer, and
  the divergence stays recorded rather than half-fixed.

### Half of the missing half, quantified: the tunnel's faint wash

Re-measured after the per-instance scale landed, comparing the two tunnels in
isolation (the original as `Black.hjb + [addeffect] tunnel`, the port as `?layer=6`):

| | whole-frame mean | pixels non-zero |
|---|---|---|
| original | 2.28 | **57.0%** |
| port | 0.73 | **3.8%** |

| original's band | pixels | orig total | port total | share of the gap |
|---|---|---|---|---|
| 1–3 | 113,212 | 195,631 | 3,233 | **43.5%** |
| 4–15 | 46,581 | 236,432 | 52,495 | **41.5%** |
| 16–63 | 2,292 | 74,295 | 54,111 | 4.6% |
| ≥64 | 1,143 | 146,418 | 100,225 | 10.4% |

**85% of the deficit is at levels 1–15**, and the whole-frame shortfall is **1.55 per
pixel** — about half of the ~3.3 the double-sided spheres are compensating for. The
bright cores match (the ≥64 band is within 30%, and 163 of 163 star peaks match within
3 px at a median brightness ratio of 1.00). What the port does not have is the broad
faint glow: the original's tunnel touches 57% of the frame at levels 1–3 and the port's
touches 3.8%.

It is smooth, not dithered — 94.2% of adjacent faint pixels are identical, in clean
curved contours.

**The geometry is not the problem, and that is now measured.** Drawing the port's
tunnel UNTEXTURED lights **50.1%** of the frame, against the original's 57.0% textured.
The sprites do cover the screen; every one of the deficit's pixels is a place where the
port draws a sprite and the texture contributes nothing.

**`Star.jpg` is a SPARSE GLYPH: 3941 of its 4096 texels are exactly zero, 155 are not,
and the maximum is 134.** 155/4096 is **3.78%** — and the port's textured tunnel lights
**3.8%** of the frame. The port is reproducing the texture exactly: each sprite lights
the texels that are lit and nothing else. The original lights 57%, fifteen times more,
from the same file.

Mipmapping is not the mechanism. Forcing mipmaps on (against the script's `nomipmap`)
takes the port from 3.8% to 5.0% and the whole-frame mean from 0.73 to 0.75.

**Measured per star, which corrects an earlier claim here.** "163 of 163 peaks match at
a median brightness ratio of 1.00" was uninformative: both sides SATURATE at 255, so
matching peaks says nothing about the stars. Measuring each peak's r90 — the radius
holding 90% of its local energy — instead:

| | peaks ≥100 | r90 p25 | r90 median | energy per star (median) | whole-frame |
|---|---|---|---|---|---|
| original | **105** | 12 | 13 | 8921 | 2.28 |
| port | **105** | **5** | 12 | 4000 | 0.73 |
| port, mipmapped | 42 | 4 | 9 | 5175 | 0.75 |

**The same 105 stars, in the same places.** The large ones agree (r90 14 in both). It is
the SMALL ones — the distant rings, minified hardest — that differ: the port's lower
quartile spreads r90 5 against the original's 12, and each star carries 45% of the
energy.

The arithmetic confirms it is filtering and not size. Star.jpg's glyph occupies a 16x16
region of the 64x64 image with 90% of its energy within r=5 texels; a sprite ~28 px
across shows that minified 2.3x, putting the glyph at r≈2.2 px — which is exactly what
the port draws. The port is sampling correctly for its sprite; the original's rasteriser
spreads the same glyph five times wider.

**Mipmapping is not the fix, and the first test of it was measured wrongly.** Judged by
lit-pixel coverage it looked neutral (3.8% → 5.0%); judged per star it is actively
worse — averaging dims the small stars below the detection threshold and 63 of the 105
disappear.

So: same texture, same filter (`GL_LINEAR`, one level, verified per texture object),
same geometry (all six triangles, verified against display list 2), same per-instance
scale (0.005), same projection, same blend — and a five-fold difference in how a sparse
glyph is spread under minification. That is a rasteriser difference between llvmpipe and
ANGLE/Metal, not a port defect in the usual sense, and matching it would mean
reproducing a filter WebGL does not expose. Worth roughly half the culling
compensation.
- The original's captured frame is **byte-identical across runs and across grab times**
  (45 s and 210 s, mean |diff| 0.00), so the reference is sound and nothing here is a
  timing artifact.

### The tunnel layer adds light its own stars do not account for

**Measured 2026-08-28, reproducible, and not explained.** Appending `[addeffect] tunnel`
to different prefixes of the chain and capturing each, over the same rectangle:

| chain | hotspot without the tunnel | with it | the tunnel appears to add |
|---|---|---|---|
| links 0–2 (Silhuets, render2texture, Tunnel_Plane) | 161.3 | 213.7 | **+52.4** |
| links 0–5 (…+ Circles_Plane, Twist, Layers) | 171.3 | 218.7 | **+47.5** |
| Black.hjb alone | 0 | 6.4 | **+6.4** |

Its stars are the SAME in all three — 148 to 163 of 163 peaks match within 3 px at
median brightness ratios of 0.75 to 1.00 — and its whole-frame contribution is stable
at 2.3 to 3.3. Only the centre differs, and it differs by a factor of 25.

**The 0–2 row was published as +163.0 and that was wrong** — the raw 1024x768 root grab
was read with a 632x453 stride instead of the window crop `shot.sh` records beside it.
Corrected, the two real chains AGREE (+52.4 and +47.5) and only the tunnel-over-black
case is different (+6.4), which is exactly what the blend leak predicts: the 52.4 and
47.5 are mostly the leak acting on the layers before it, and 6.4 is the tunnel's own
light with nothing there for the leak to change. The corrected numbers support that
explanation more cleanly than the wrong one did.

Additivity holds: the frame with the tunnel is **never darker** than the frame without
it, on 0.0% of pixels. So this is light being added, not content being replaced.

Ruled out: it is not the stars (matched star for star); not the scale (the full range
0.39–1.0 moves the port's hotspot only 171.4→173.6); not GL state leaking into the next
frame (the recording disables GL_BLEND 54 calls before the next Silhuets draw, and
re-enables depth test and depthMask(1) immediately before it; the port is unchanged by
removing its own restoration, over 1 to 10 renders); not the projection (the original
issues `glLoadIdentity` on both matrices before the tunnel's perspective); not timing
(byte-identical across grab times).

**A LEAD I FOLLOWED AND IT WAS WRONG.** The decompile appears to say the tunnel scrolls:

```c
glTranslatef(0,0, uStack_4c * A * B + C);   // the base depth is COMPUTED, not 36000
lVar6 = __ftol(); iVar3 = (int)lVar6;
if ((float)iVar3 < unaff_ESI + _DAT_0043c958) {
    iVar2 = iVar3 * -600;                   // the ring loop STARTS at a computed index
```

— a computed base depth and a computed starting ring, where the port hardcodes
`baseDepth: 36000` and iterates rings 0–119. **It does not.** Six pinned recordings, at
20, 21, 25, 30, 35 and 40 s, all give:

```
base z 36000.000    ring translates 0, -600, -1200, ... -71400    480 star draws
```

identical at every instant, and identical to the port. The base does not move, the ring
range does not move, and the count does not change. `TUNNEL.baseDepth` is a constant
after all.

The reading was over-interpretation of Ghidra output in the one function this file
already warns about: **x87 tracking collapses in `FUN_00404650`** — it emits
zero-argument and seven-argument `glRotatef` calls and CONCAT44 soup, and only its
immediate constants are legible. `uStack_4c * A * B + C` and
`iVar2 = iVar3 * -600` looked like a scroll and are an artifact. The rule this campaign
already wrote down — *immediate constants are legible, nothing else there is* — applies
to control flow too, not just operands.

So the anomaly above stands with its best lead removed, and the recordings that closed
it were already on disk.

### RESOLVED: the tunnel leaves GL_BLEND on, and the next frame inherits it

**2026-08-28.** The engine's display lists tidy up after themselves — an opaque
material's list enables texture and cull, draws, and disables them again; a blended
material's list does the same for `GL_BLEND`. **The `tunnel` effect is immediate mode
and does not**, and it is the last link in Genoaux's chain.

The recording says so as an absence. Between the tunnel layer's last star and the next
frame's first draw there are **31 state calls and not one of them touches GL_BLEND**:

```
glMatrixMode · glLoadIdentity · glMultMatrixd · glViewport 632x453 · glMatrixMode
glLoadIdentity · glClearColor · glClear(COLOR) · glViewport 512x256 · glClearColor
glClear(DEPTH) · glDisable(GL_LIGHTING) · glShadeModel · … · glEnable(GL_DEPTH_TEST)
glDepthMask(1) · glMultMatrixf · glCallList 17
```

and list 17 — Silhuets' first mesh — contains no blend call either. So it draws with
`glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA)` still in force from the tunnel, and its
material is amount 1, so `glColor4f(1,1,1,1)`, so alpha 1, so **`src + dst`**.

**An "opaque" BLACK mesh then adds nothing and stops OCCLUDING.** Silhuets' black
silhouettes vanish, its white sphere saturates, and the render-to-texture capture that
Tunnel_Plane's three spheres resample is a far brighter image. That is the +52.4 / +47.5
the tunnel appeared to add on different chain prefixes: not its stars — the layers
BEFORE it, drawing differently on the next frame.

It also explains why the tunnel over `Black.hjb` alone added only +6.4: the leak was
there too, but with no Silhuets and no Tunnel_Plane there was nothing for it to change.

**THE PORT HID IT TWICE.** `drawScene` disabled blend defensively before its opaque
pass, and `?t=` renders a single COLD frame while the defect only exists from **frame
two**. Both are reasonable-looking habits; together they made an engine bug invisible.

| | hotspot | whole-frame mean \|diff\| | within 8 levels |
|---|---|---|---|
| port, blend reset (frame 1 or any) | 172.4 | 3.99 | 92.9% |
| port, blend inherited, frame 2+ | **218.3** | **2.77** | **93.7%** |
| original | 218.7 | — | — |

Gated by `blend-leak-vs-trace`, which checks two calls that must NOT happen: that
`drawTunnel` leaves blend enabled, and that `drawScene`'s opaque pass does not force it
off before drawing. **A defensive reset is a silent correction** — it looks like
hygiene and quietly fixes a bug the original ships.

The older observations below still hold; they simply were not about the layer that
carries the difference. The **render-to-texture capture works**:
disabling `copyTexSubImage2D` drops that rectangle from 172.3 to 126.2, so the three
spheres really do receive it and contribute 46 levels. The original sits at 218.7 — it
needs **92.5**, almost exactly twice what the port gets. The captured 512x256 region is
25.7% above level 240 and 74.3% below 16, and the three spheres take 0.99 + 0.34 + 0.11
= 1.44 of it.

Ruled out so far: its four materials are all `amount < 1` so there is no
opaque pass to occlude anything; the port's additive pass already runs
`depthMask(false)` with the depth test on, which is what the recording does; material
selection is per mesh and correct (`Box01` -> Tunnel.jpg, three spheres -> the
render-to-texture target, matching display lists 9 and 11/13/15 and their 770/1 blend);
and the layer's camera fov, aspect, near and far are all now verified above.
Also ruled out: the meshes are not drawn twice (only odd lists are called, once each
per frame); lighting matches (one lit scene, Twist, enabled once per frame — the
oracle's `litLayers: 2` is two OCCURRENCES over two frames); the `[mp3]` start offset
is **0**, so `shot.sh`'s pinned audio position really is the show time and both sides
are the same instant.

Closing it needs the ORIGINAL's per-layer pixels — a capture that grabs the framebuffer
after each link rather than at end of frame. Everything reachable from the existing
recording now agrees.

### The draw model

`FUN_00412e20` (opaque) and `FUN_00412eb0` (blended), per node, recursively:

```
glPushMatrix()
glMultMatrixf(node + 0x54)     <- the node's PRECOMPUTED 4x4
if (visible() && node[0x2e] == 0) draw()
recurse into children
glPopMatrix()
```

`node[0x2e]` splits the two passes; `FUN_00412980` runs opaque, then `glDepthMask(0)`,
then blended, then `glDepthMask(1)`. Measured in the trace: 1259 `glDepthMask(1)` and
753 `glDepthMask(0)`.

### `tunnel` (FUN_00404650), and it shares a body with droid1/droid2

Confirmed against the trace, which is the point — the decompile says what the code
does, the trace says it ran:

| state | decompiled | in the trace |
|---|---|---|
| `glDrawBuffer(GL_BACK)` | yes | **123 calls = once per frame** |
| `glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA)` | yes | **123 calls = once per frame** |
| `glDepthMask(0)`, `glDisable(GL_CULL_FACE)`, `glDisable(GL_LIGHTING)` | yes | present |
| its own `gluPerspective` | yes | one of the 864 |

`(GL_SRC_ALPHA, GL_SRC_ALPHA)` is an unusual blend and it is what the engine asks
for. Preserve it; do not "fix" it to `ONE_MINUS_SRC_ALPHA`.

The body is two nested loops: an outer ring step (`glTranslatef(0,0,-600*i)`) and an
inner placement loop using `sin`/`cos` of a phase to position each instance, with a
per-instance `glRotatef`. That is the 484 `STAR.OB3` display-list replays counted from
the outside. The mode argument (0 for droid1/droid2, 1 for tunnel) gates an extra
block of three `glRotatef`s and a `glTranslatef` driven by `FUN_004045e0(i, k)` for
k = 2033, 3193, 4693, 1545, 1845.5 — a hash-like per-instance jitter.

**Caveat, stated plainly:** Ghidra models this function's arguments badly — it shows
`unaff_BP` and `unaff_ESI`, i.e. values arriving in registers it did not track, and it
renders the mode flag as the float `1.4013e-45` (the bit pattern of integer 1). The
control flow and the GL calls are trustworthy; the exact parameter plumbing is not,
and the placement constants must be confirmed against a draw-stream diff before the
port claims them.

### The grid family is one shape

`FUN_00403fe0` is called by **every** grid case (7-15 and 20); the cases differ only
in which deform function runs first. So the family is one emit step plus a
per-effect deformation, exactly as the plan's probe was meant to test — and the
switch itself is the evidence, no decompile of a dead drawer required. `gridplane`
(`FUN_00403880`) was decompiled anyway as the probe and is consistent with that.

## Effects this production uses

`Script.txt` invokes `render2texture` and `tunnel`, both now drawn and gated. The
end titles are a third drawer that is **not** in the registry — see the overlay
section below. The engine's full registry is
16 effects (`droid1-3`, `tunnel`, `oscope`, `render2texture`, `gridplane`,
`gridtunnel`, `gridtunnel2`, `gridinterf`, `griddistord1-5`, `gridvemputus1`) —
a Genoaux port needs only its two, but the shared runtime will grow the rest as
its siblings land.

## FIRST PIXELS FROM THE ORIGINAL (2026-08-28)

Every finding in this campaign until now came from the CALL STREAM — what the program
asked GL to do — because there was no way to see what it actually drew. `glretrace
--snapshot` segfaults under qemu-i386 in the winebox image, and `frame-at.sh` needs a
`prod.json` `oracle` block no Haujobb production has.

`tools/winebox/shot.sh` grabs the live **Xvfb root framebuffer** instead, which
sidesteps the replay and works whether the demo is windowed or fullscreen. The image
now carries `x11-apps` and `netpbm` for it.

**Qualitatively, the original and the port are the same frame** at a pinned 20 s: the
same glowing portal left of centre, the same dark angular shards top-right and
bottom-left, the same ribbed metallic tunnel walls, the same composition and framing.
That is the first confirmation of anything in this campaign against a PICTURE rather
than a call stream — the Z-up camera basis, the omni lighting, the `amount < 1` additive
rule and the part-relative scene clock had none until now.

### WITHDRAWN: "the port is brighter" and "the port is starrier"

Both were reported here and both are withdrawn. They were measurements of the
MEASUREMENT, not of the port. Three framings of the same pair gave three answers:

| framing | port vs original |
|---|---|
| fixed 632x453 crop of the root, clock creeping | +29% |
| fixed 632x453 crop of the root, clock frozen | +34% |
| each frame's own non-black bounding box | **-25%** |

A number that changes sign when the crop changes is not a finding.

**Three traps, each worth the entry:**

1. **CLOCK CREEP.** `shot.sh` first defaulted `HJB_TICK_STEP=1`, so `GetTickCount`
   advanced a millisecond per call and the grab — two minutes of wall clock later —
   was nowhere near the position it claimed. Now defaults to 0. Measured cost: the
   pinned and crept frames differ by only 3.5% here, so the creep was NOT what made
   the other numbers wrong; it was still wrong to ship a tool that lies about its own
   argument.
2. **WINDOW vs ROOT.** The grab is the whole 1024x768 root; the demo's window is
   632 wide at x=4. Cropping a fixed 632x453 from the origin includes black padding
   that drags the mean down.
3. **LETTERBOX FRACTION.** The original's non-black content is 632x377 — it letterboxes,
   so 76 of its 453 rows are black — while the port's fills 800x600. Comparing each
   frame's own bounding box therefore compares different fractions of different frames.

**A fourth framing, and this one holds.** Four things had to be true at once, and each
was wrong at least once on the way:

| requirement | how |
|---|---|
| the grab is AT the pinned instant | `HJB_TICK_STEP=0` |
| the crop is the window, measured not inferred | `shot.sh` records `xdotool getwindowgeometry` |
| both sides share a viewport and aspect | `boot-check --size=632x453` |
| the port's pixels are not CSS-resampled | `boot-check --canvas` (the backing store) |

The recorded geometry is `X=4 Y=23 WIDTH=632 HEIGHT=453`, window name `Haujobb`. The
origin inferred from the non-black bounding box had been `(4, 46)` — **off by 23 rows**,
which is why inferring it was the wrong move: the demo's own dark regions are
indistinguishable from desktop, and one starfield pixel defeats a bounding box.

**Genoaux at a pinned 20 s, matched 632x453:**

    YAVG    original 61.455    port 53.443    ratio 0.8696
    mean |difference|  14.83 / 255
    pixels within 8 levels     61.9%

So **the port is about 13% darker than the original** — the opposite sign to the
withdrawn claim above, which is the point of having taken the framing apart. Nearly
two thirds of pixels agree to within 8 levels, which is what a correct camera, correct
lighting and a correct blend rule look like; the residual is real and is now worth
chasing.

### The lead it produced, and what chasing it found

The original's content occupies rows **61..434** of its 453-tall window while the port
filled **0..452**. Per-row profiles settle what kind of edge that is: the original's rows
0..60 have mean **1.00** and max **1..2** — nothing drawn at all, not dark content — and
row 61 jumps abruptly to mean 38.49. In the content region the two track closely
(row 61: 38.49 vs 39.37; row 80: 45.39 vs 46.20).

It is not a scissor: the recording contains no `glScissor` and exactly two viewports,
`632x453` and the render-texture's `512x256`. It is not `Layers.hjb` either — that layer
draws nothing above 8 anywhere. It was the **tunnel**, whose stars the port scattered
across the whole frame.

**And chasing that found the last invented constant in the tunnel.** `drawEffect` was
being handed `timePhase: (showMs / 1000) * 0.1` — a number nobody derived. Fitted from
the two pinned recordings the same way the rotation bases were:

    showMs 20000 -> phase -0.272474   (residual 4.5e-3 world units)
    showMs 40000 -> phase -0.544950   (residual 3.8e-3)

An exact doubling again, so `timePhaseRate = -1.51374e-7` per ms per unit of `speed`.
The invented constant was **the wrong sign and 7.3x too large**.

**Why no gate caught it.** `tunnel-vs-trace` FITS the phase per recording — one unknown
against 8 rings x 4 instances x 3 components — which verifies the placement FORMULA and
says nothing about how the phase relates to the clock. A fitted parameter is invisible
to the fit. `tunnel-base-vs-trace` now fits it from the recording's own translations and
compares with what the port computes; sabotage `phaseold` restores the invented value.

**The structural gap is NARROWED, NOT CLOSED.** With the measured phase the port's first
lit row moves from 0 to 14; the original's is 61. The overall metrics are unchanged
within noise (within-8 61.9% -> 61.1%, ratio 0.870 -> 0.872), which is expected — the
stars are a small fraction of the frame.

### The star SCALE, measured — and where it stops

The port passes `scale: 1` to `drawTunnel`, a placeholder. The original does not:
`glScalef` in the pinned recordings ranges over

    min 0.389679   max 0.999985   midpoint 0.694832   amplitude 0.305153

with **547 distinct values across 480 instances**, so it is per-instance. `oracle-tunnel
.json`'s ring-0 instance-0 scale is 0.694824 — the midpoint, i.e. the sine's zero
crossing. **Every star this port draws is therefore too large**, by a mean factor of
1/0.695.

The spatial structure fits well. Over 16 rings x 4 instances:

    scale = 0.694832 + 0.305153 * sin(-2.2340*ring - 0.5540*inst + c)

worst residual **3.0e-3** at 20 s and **2.9e-3** at 40 s. Note the ring coefficient is
close to 4x the instance coefficient (2.2340 vs 4 x 0.5540 = 2.2160, 0.8% apart), which
is what a running index `ring*4 + inst` would give — suggestive, not established.

### THE SCALE IS NOT A FUNCTION OF THE SHOW CLOCK

Six pinned recordings — 20, 21, 25, 30, 35 and 40 s — say so outright. Fitting `c` per
FRAME rather than per run is what settles it:

| showMs | tunnel frames | c per frame |
|---|---|---|
| 20000 | 3 | 3.137667, 3.137667, **0.607807** |
| 21000 | 3 | 3.137667, 3.137667, **0.607807** |
| 25000 | 3 | 3.137667, 3.137667, **-2.049173** |
| 30000 | 3 | 3.137667, 3.137667, **-0.659513** |
| 35000 | 3 | 3.137667, 3.137667, **2.967707** |
| 40000 | 3 | 3.137667, 3.137667, **-1.922633** |

The **first two frames are identical in every run**, at `c = 3.137667` — which is π to
0.004, i.e. the sine's other zero crossing, so instance 0 sits at the midpoint 0.695.
Only the third frame differs, and it differs between runs **at the same pinned show
time**: with BOTH clocks frozen (`HJB_POS_MS` and the `GetTickCount` IAT patch), the
scale still advances from frame to frame.

So it is not `rate * showMs`, the form the rotation bases and the placement phase both
take. It advances with FRAME progression, which under llvmpipe varies run to run — and
that also explains the 20 s / 21 s agreement that looked like quantisation: those two
runs simply happened to reach the same point.

Consistent with the `__ftol` in the decompile's scale path (`lVar6 = __ftol(); fVar7 =
(float)(int)lVar6 * _DAT_0043c8c8`), and it means the ORIGINAL's star size is
**frame-rate dependent** — it looks different on a fast machine than a slow one.

**NOTHING IS SHIPPED FOR THIS, and now for a better reason than before.** It is not that
the rate is unmeasured; it is that there is no rate to measure against the show clock. A
port driving `scale` from `showMs` would be inventing a determinism the original does not
have. The options are a constant (what the port does, at the wrong value 1 instead of
the midpoint 0.695) or a frame counter (reproducing a frame-rate dependence that differs
by machine anyway). That is a judgement about what a restoration should do with
non-deterministic original behaviour, and it is left open rather than settled quietly.

**What IS sound**, and survives all three framings:

- The tunnel contributes **YAVG 1.93** of the port's frame — far too little to explain
  any gap on the order of 12, so the tunnel is ruled out of whatever difference exists.
- Per-layer, `Tunnel_Plane.hjb` dominates the port's frame at **YAVG 74**, against
  26 for `Silhuets`, 4.8 for `Twist`, 4.0 for `Circles_Plane` and 0.27 for `Layers`.
  It is also the scene carrying the additive materials at 0.99, 0.99, 0.34 and 0.11.
- The port's frame is **deterministic** — byte-identical across runs — so once a sound
  comparison exists, any residual is the original's side or a real defect.

## The camera's up axis is world Z (2026-08-27)

`.HJB` is a 3ds Max scene export and **Max is Z-up**. The port's look-at used
`[0, 1, 0]`, so every camera in both productions was ROLLED about its own view axis.
A viewer reported it: *"some objects and overlays are in the wrong position, looks
like they're rotated 90 degrees counter clockwise."*

Read off the original with apitrace, not assumed. The engine's camera is

    glMatrixMode(GL_PROJECTION) · glMultMatrixd(perspective)
      · glMultMatrixf(view rotation) · glTranslated(-eye)

and for a level shot that rotation is, column-major,

    {1, 0, 0, 0,   0, 0, -1, 0,   0, 1, 0, 0,   0, 0, 0, 1}

whose UP row — `(m[1], m[5], m[9])` — is `(0, 0, 1)`. Across the five distinct
cameras in the recording the up rows are `(-0.016, -0.130, 0.991)`,
`(0, 0, 1)`, `(0, 0.007, 1)` and `(-0.003, -0.122, 0.993)`: world Z every time,
orthogonalised against the view direction exactly as `gluLookAt` does it.

The recorded `glTranslated` is exactly the negation of the camera node's world
position — confirmed to six decimals against `ChannelCity.HJB`, whose camera sits at
`(-307.907, -141.258, -95.249)` while the recording translates by
`(307.907349, 141.258438, 95.248672)`.

**NOTHING COULD HAVE CAUGHT THIS, and that is the finding.** The engine puts both the
projection and the view on `GL_PROJECTION`, and `WINEDEBUG=+opengl` prints a matrix
argument as a **pointer** — so the camera is invisible to the cheap recorder.
`matrices-vs-trace` checks NODE transforms, which are a different call and were
correct throughout. The camera had no gate because it had no observable, until
apitrace supplied one. `camera-vs-trace.mjs` now closes it, and needs no frame fit:
the recording yields eye and forward directly, so the only thing under test is the up
convention.

## The map `amount` is the alpha, and half the meshes are additive (2026-08-27)

A material's slot-1 map carries an `amount`. It is not a mix weight — it is the
material's opacity, and it decides the blend state the engine compiles into the mesh's
display list:

| `amount` | compiled into the list |
|---|---|
| `< 1` | `glEnable(GL_BLEND)`, `glBlendFunc(GL_SRC_ALPHA, GL_ONE)` — **additive** — `glDepthMask(0)`, `glColor4f(1, 1, 1, amount)` |
| `== 1` | none of it |

**Measured, exactly, in order.** The recorded part-2 trace compiles 30 display lists,
two per mesh after the two effect quads; 7 of the first-of-pair lists set a blend
function, all `770/1`, with alphas 0.99, 0.99, 0.99, 0.34, 0.11, 0.99, 0.99. Walking
the meshes in scene load order and reading their map amounts gives the same sequence,
mesh for mesh, 14 of 14:

    Layers      Box01 1     Box02 1     Box03 0.99*
    Tunnel_Plane Box01 0.99* Sphere01 0.99* Sphere02 0.34* Sphere03 0.11*
    Silhuets    Line01 1    Sphere01 1  Line02 1   Line03 1
    Circles_Plane Box01 0.99*   Twist Torus01 1    Black Box01 0.99*

`0.34` and `0.11` appear in exactly one material and exactly one display list each, so
the mapping is not a coincidence of the common 0.99.

**Why it mattered.** `Black.HJB` is a box textured with a BLACK image. Additive, it
contributes nothing and is invisible — that is the entire point of it. Opaque, it is a
black slab, and what it covers is this production's end titles. The same box sits over
Channel 5's title cards, which is where a viewer reported it: "something is going
wrong either with the blendmodes or alpha of the overlays". It was the blend mode,
though on the scene mesh rather than the overlay. Beyond the black boxes, the
render-to-texture panel in part 1 stops being a hard-edged rectangle and composites
into the scene, which is most of what the production looks like.

**The counting trap, recorded because it cost a withdrawal.** An earlier pass counted
`glBlendFunc` calls PER FRAME across the 123-frame recording, found 7 additive and 2
`SRC_ALPHA/SRC_ALPHA`, and concluded that scene links do not blend — and a previous
"missing blending" diagnosis was *withdrawn* on that basis. It was the withdrawal that
was wrong. **In a display-list engine the material state is compiled INSIDE the lists
at load and replayed by `glCallList`**, so per-frame counting sees none of it and
returns a confident negative. The state has to be read between `glNewList` and
`glEndList` — and read as the ENABLE, not the state at `glEndList`, because a list
enables blending, draws, and disables again before it closes. Reading the closing
state reports every list as opaque, which this cost one measurement too.

## The tunnel's rotation BASES advance with the clock (2026-08-28)

The one thing left "time-dependent and underived". They are linear in the part's
running time, and the port had been holding them at rest.

**A free-running recording cannot measure them.** The bases advance continuously, so
every frame samples an instant nothing records, and fitting a rate from a free-running
trace means fitting the frame timing too. `tools/winebox/bassstub` pins BOTH clocks —
`HJB_POS_MS` for the BASS position and an IAT patch for `GetTickCount` — which turns a
recording into a reading **at a known show time**. Two of them measure the rate.

| showMs | rot0 | rot1 | rot2 | rot3 |
|---|---|---|---|---|
| 20000 | 347.6395 | 90 | 15278.4004 | 9706.2002 |
| 40000 | 695.2790 | 90 | 30556.8008 | 19412.4004 |

**Every base is exactly double at exactly double the time.** That is what establishes
proportionality with a zero intercept; two arbitrary samples would fit any line at
all. Rotation 1 is a constant 90 and the same pair confirms it does not advance.

Rates, in degrees per millisecond per unit of the effect's `speed` (Genoaux's
`[addeffect] tunnel` declares 90):

    angleBaseRate = [1.9313e-4, 0, 8.4880e-3, 5.3923e-3]

**What is NOT claimed.** The rates are measured, not decomposed into the binary's own
constants. Rotation 0's works out to its per-ring twist times 1e-5 exactly
(19.31329 × 1e-5 × 90 = 0.01738197 against 347.6395/20000 = 0.017381975); rotations 2
and 3 do not reduce to that form and no story is invented for them. And only one
production's `speed` has been observed, so dividing by it is the natural reading of a
per-effect parameter rather than a measured one — Elements is the family's only other
tunnel user and would settle it.

**Which clock.** The measurement was taken inside part 0, which begins at zero, so show
time and part time coincided and could not be told apart. `FUN_00406df0` settles it:
the effect branch is passed `fStack_30`, the same part clock the scene branch gets
without a layer offset. The port uses part time.

## The tunnel's per-ring twist (2026-08-27)

Each instance carries four rotations, in this order:

| k | axis | per-instance step | per-ring twist |
|---|---|---|---|
| 0 | (0, 0, 1) | 45 | 19.31329 |
| 1 | (0, 1, 0) | 0 — a constant 90 | 0 |
| 2 | (0, 0, 1) | 360 | 838.80078 |
| 3 | (4, 5, 7), unnormalised | 230 | 535.89844 |

so the angle is `base[k] + angleStep[k] * (i + angleRingPhase[k] * ring)`.

Dividing the twist by the step gives 0.4291842, 0, 2.3300022, 2.3299932. Rotations 2
and 3 share **2.33** exactly (2.33 x 360 = 838.8, 2.33 x 230 = 535.9). Rotation 0's
multiplier agrees with `phaseStep` — the constant that advances the *translation*
phase per ring — to seven digits, which is as far as float32 carries at these
magnitudes; treating them as one constant is an inference from that agreement, not a
value read out of the binary.

Measured over **14,735 ring-to-ring gaps across all 123 recorded frames**, constant
to float32 precision in every one. Not taken from the decompile: Ghidra's x87 tracking
collapses in `FUN_00404650` — it emits a zero-argument `glRotatef` and a seven-argument
one, and the operands are `CONCAT44` soup. The immediate constants are still legible
there (`0x42b40000` = 90, `0x40800000/0x40a00000/0x40e00000` = the 4/5/7 axis) and
they agree, which is the only use made of it.

**Why nothing caught this.** The twist was missing for as long as the drawer existed,
and `tunnel-vs-trace` was clean at a 6e-7 placement residual the whole time: every
instance sat exactly where the original put it, while all 120 rings were rotationally
aligned. A placement check cannot see a rotation. The gate now asserts the
ring-to-ring twist as its own constraint, with a `noringtwist` sabotage mode that
reproduces exactly this failure — perfect translations, wrong picture.

**Still open: the per-frame base.** One number per rotation per frame. It is not
aliased the way the fitted translation phase is (which is only recoverable modulo the
period 7.9976), so the recording's rotation angles actually carry *more* time
information than its translations do. Recovering the rule needs the constants read
out of clean disassembly rather than fitted from an aliased phase — 14 sampled frames
gave a 1593-degree residual against a linear model, which is a statement about the
model, not about noise.

## The fullscreen overlay — the end titles (2026-08-27)

Part 2's fifth `[part]` field names `End_Titles` instead of `standard`, and that is
the **overlay** path: not a layer, and not in the layer chain. It runs after the
chain, on top of everything.

`End_Titles.jpg` is 640x480 and reaches GL as **four 320x240 crops in four 512x256
textures** — the next powers of two up, which GL 1.1 without
`ARB_texture_non_power_of_two` requires. It is drawn as four quads under an ortho
projection covering the window, depth test and depth writes off, blend off,
lighting off, culling off, colour white, and texture unit 1 explicitly disabled.

**Every tile's texture origin is the middle of the screen.** Across all sixteen
recorded vertices:

    s = u |2x/W - 1|      t = v |2y/H - 1|        u = 320/512, v = 240/256

so the coordinate is zero at the centre and grows to the tile's extent at the outer
edge. This is what puts the seam exactly down the middle regardless of window size,
and it means each tile holds its half of the picture **mirrored** — drawing it
centre-outwards mirrors it back. The two flips cancel.

Two consequences worth keeping:

- **The winding is inconsistent between tiles.** Bottom-left and top-right run one
  way round, bottom-right and top-left the other. Four hand-written quads. Culling is
  off, so nothing observable depends on it; `effects.js` reproduces the submission
  order anyway so the gate can compare streams rather than argue about observability.
- **The matrix bracket is asymmetric.** The original pushes `GL_PROJECTION` and pops
  `GL_MODELVIEW`: the pop pairs with the enclosing layer's push and the projection
  push is simply leaked. It never shows, because the frame head reloads the
  projection for every layer. `drawOverlay` brackets both, deliberately, and says so.

**A trace oracle cannot check the tiling.** The original uploads four ready-made
tiles; the recording shows only their handles. Which half of the source each holds
and which way round it is mirrored is a port-side decision with **no counterpart in
the trace** — flip one wrongly and every recorded quad and texture coordinate still
matches perfectly while the picture is scrambled. Hence two gates:
`overlay-vs-trace` for the stream, and `overlay-tiling` for the reassembly, the
latter proving the screen -> uv -> texel -> canvas -> source composition is the
identity map. Neither subsumes the other.

### The overlay is drawn BEFORE the chain, and the port had it after

`overlayBefore` means what it says. The recording is unambiguous — **122 of 126
frames are `color overlay depth`**:

    glClear(COLOR)                 <- head, once per frame
    [ ortho + four tiles ]         <- the overlay
    glClear(DEPTH) ... per layer   <- the chain, in script order

The port drew it after the chain, and `overlay-vs-trace` passed the whole time,
because that gate runs `drawOverlay` **on its own** and a drawer running on its own
has no position relative to anything. It also LOOKED right here: this part's chain is
`Black.hjb`, a single black box, over a black background. Channel 5 puts title cards
under 77 real scenes and the difference is the whole frame.

Fixed by moving the frame structure out of the page and into
`shared/haujobb/js/show.js`, and gated by `frame-order.mjs` — which runs `drawFrame`
and compares the sequence, and also checks that no RECORDED frame puts the overlay
after a depth clear, so its own premise is measured rather than assumed.

**OPEN, and exposed by that fix.** With the correct order, part 2 at t=150 falls from
10,705 lit pixels to 1,598: `Black.hjb`'s box now covers the titles it used to sit
under. In the original the titles are the visible content of that part, so either the
box does not cover the view there and this port draws it too large, or that instant
genuinely is nearly black and the earlier frame was flattering for the wrong reason.
**This cannot be settled without pixels from the original**, which is a frame capture
under Wine rather than a draw-stream recording. Not guessed either way; the order is
what the recording says, and the box is now the question.

### What the bug actually was

The overlay drew nothing for its first attempt, with `glError` clear and the drawer
reporting success. `MiniGL.begin()` takes **MiniGL's own** primitive enum, where
`QUADS === 1`; it was handed `GL_QUADS` (7) out of habit, so `end()` fell through
every branch of its dispatch and issued no draw call at all. This is the third time
in this port that a MiniGL misuse produced *silence* rather than a diagnostic —
after `createMesh` without an index buffer, and `clear()` with no depth-only mode.
`minigl.js` now throws on an unrecognised mode.

## Open — must be settled here

1. ~~Two `.HJB` parsers disagree.~~ **RESOLVED 2026-08-20** — see the study.
   `hjb_exact.py` is the reader (251/252 byte-exact over the full corpus);
   `parse_hjb_v2.py` had a loop-termination bug and is superseded. Genoaux's own
   six scenes parse exact under both. Regressions are caught by
   `python3 docs/haujobb/tools/hjb_corpus_check.py <corpus dirs...>`.
2. **Effect drawer internals.** PARTLY CLOSED 2026-08-27. `render2texture` is
   fully read — `glBindTexture` · `glCopyTexSubImage2D(512x256)` · `glClear(COLOR)`,
   confirmed in the trace at layer 1. `tunnel` is measured from the outside (484
   `STAR.OB3` display-list replays a frame, one texture) but its placement maths
   are not read. `FUN_00404650` is the drawer, shared with `droid1`/`droid2`
   through a mode argument, so decompiling it serves four effects at once.
3. ~~`[parameter]` is a file-level setting.~~ **RESOLVED 2026-08-27** — it is
   positional and sticky, and drives the per-layer viewport. See the frame
   section above and `shared/haujobb/README.md`.
4. ~~**`[addeffect]` p3** is stored and its use is unverified.~~ **RESOLVED
   2026-08-28** — it is the field of view, in degrees, of whatever frustum the effect
   sets up. See the frustum section above.
5. Track `flag` and file `word0` have no observed non-zero value and no located
   consumer — likely dead, unproven. Do not silently drop them.
6. **Reference capture unconfirmed.** `captures[0]` is a candidate from pouet,
   not fetched and not verified to be this production. The soundtrack is
   160.026 s, so anything far off ~2:40 is a different prod.

## Method reminders that bit this family already

- The engine skips 1-key tracks with an `n == 1` early-out, and those tracks
  hold **exporter garbage in their TCB slots**. Trusting those bytes corrupts
  exactly the tracks that look simplest.
- Every TCB float in every multi-key track across all 213 files is `0.0`. The
  TCB path is real code that the shipped data never exercises — implement it,
  but do not expect it to be visible, and do not "verify" it against data that
  cannot exercise it.
