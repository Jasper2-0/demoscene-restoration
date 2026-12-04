# Wonder + Energia WebGL ports

This is the canonical, dependency-ordered checklist for the faithful browser
restorations of **Wonder** (1999) and **Energia** (2001) by Sunflower.

Status convention:

- `[ ]` not started or not yet demonstrated
- `[~]` in progress
- `[x]` implemented and verified
- `[!]` blocked, with the blocking evidence written beside the item

The first release target is the original 4:3 presentation. Remaster work starts
only after both authentic ports have been signed off against their captures.

## 0. Preservation and reference baseline

- [x] Preserve the release files under `productions/wonder/work/src/` and
  `productions/energia/work/src/`; runtime work uses extracted or copied data.
- [x] Provide repeatable unpackers for `WON.DER` and `demo.dat`.
- [x] Identify the loose image, audio, envelope, and EXP/KEXP formats at a
  high level.
- [x] Recover the top-level timing structure for both executables.
- [x] Generate SHA-256 manifests for original and unpacked files.
- [x] Record the two YouTube reference captures and metadata under each
  `work-*/reference/` directory without distributing the videos.
- [x] Waveform-align Wonder's capture to `mystified.xm` and Energia's capture
  to the original MP3.
- [x] Produce contact sheets at every effect boundary and representative
  midpoint.

References:

- Wonder: <https://www.youtube.com/watch?v=G3XLu10_140> (1440x1080 at 60fps, the
  capture `prod.json` pins; supersedes 7MnD4Ugco1g, whose 30fps resampling made
  frame boundaries ambiguous)
- Energia: <https://www.youtube.com/watch?v=JJ3TVjBjat4>

## 1. Shared Sunflower runtime

### Packaging

- [x] Establish `shared/sunflower/js/` as the canonical source for modules
  shared by the two ports.
- [x] Establish standalone `productions/wonder/web/` and
  `productions/energia/web/` sites.
- [x] Add a checked sync tool which vendors the canonical modules into each
  site and fails when a vendored copy has drifted.
- [x] Add static-server smoke tests for both standalone sites.
- [x] Add case-sensitive asset-path verification once the runtime asset
  manifests are populated.

### MiniGL

- [x] Promote the latest PTCT MiniGL and math library as the baseline.
- [x] Keep PTCT's existing MiniGL tests and rendering behavior green after
  extraction.
- [x] Add two texture units, per-unit enable/binding/texture matrices, and two
  immediate-mode UV streams.
- [x] Implement the Wonder texture-environment combine modes actually observed
  in the executable.
- [x] Add immediate normals for Energia.
- [x] Add sphere-map texture-coordinate generation with original GL semantics.
- [x] Add the per-pass `GL_NORMALIZE` state used by Energia's mode-3
  skymap surface.
- [x] Add line width and viewport state.
- [x] Treat compiled vertex-array lock/unlock calls as documented no-ops.
- [ ] Replace display lists locally in their consuming effects; do not build a
  general display-list interpreter.

### Common data/runtime services

- [x] Implement checked `.env` scalar/vector parsing and interpolation.
- [x] Implement deterministic headerless RGB, alpha, mask, bump, and auxiliary
  texture decoding.
- [x] Define and implement the common show-clock contract:
  `start()`, `pause()`, `seek(seconds)`, `timeSeconds()`, and `ended`.
- [x] Implement a layered, declarative timeline whose clips receive local time.
- [x] Add deterministic `?t=SECONDS&debug` rendering support to both sites.

## 2. EXP/KEXP scene runtime

- [x] Encode a bounds-checked reader for the typed record stream beginning at
  byte 8.
- [x] Fully determine the material record, including the SUNF trailing byte.
- [x] Fully determine mesh vertices, faces, UVs, material assignments, pivot,
  local transform, and hierarchy identifiers.
- [x] Fully determine camera, light, target/helper, and animation-track records.
- [x] Determine track interpolation and any tension/continuity/bias fields from
  executable evidence.
- [x] Implement `parseExp(bytes, { variant: 'wonder' | 'energia' })` over one
  common scene model.
- [x] Implement `sampleScene(scene, frame)` with hierarchy, pivots, cameras,
  targets, roll, FOV, and lights.
- [x] Validate the native Energia camera/object basis composition at
  `0x417720`/`0x41b720` against aligned managed-scene frames. Keep any required
  conversion in the EXP adapter; generic MiniGL remains standard OpenGL.
  Settled by the call stream, not frames: every managed-scene draw's modelview and projection
  agree at s60 (kurwa2_, freak), s90 (kurwa) and s145 (scene6) — `callstream` gate.
- [x] Validate exact stream consumption, names, counts, indices, and track
  bounds for all 19 Wonder and seven Energia scenes.
- [x] Snapshot parser summaries so format changes fail loudly.

## 3. Wonder port

### Audio and clock

- [x] Confirm the existing BSD-licensed XM player renders the complete module
  without unsupported effects.
- [x] Vendor the XM player without changing its generic FT2 behavior.
- [x] Implement audible buffer tagging and the `mystified.env` order-to-seconds
  mapping.
- [x] Reproduce the terminal `F00` behavior from module/executable evidence in
  a Wonder-only adapter.
- [ ] Verify order boundaries and continuous motion against the aligned capture.

### Rendering and sequencing

- [x] Decode and upload Wonder's composite RGB/alpha and RAW assets.
- [x] Render one animated EXP scene with camera, material, envelope, and
  multitexture combine as a vertical slice.
- [x] Encode the recovered 22-entry effect schedule as declarative data.
- [x] Recover constructor parameters and asset associations for all 22 effect
  classes.
- [~] Port and sign off each effect in chronological order.
- [x] Match the executable's 186.5-second final cut and terminal `F00` hold.

## 4. Energia port

### Audio and clock

- [x] Implement native MP3 playback through an `HTMLAudioElement` connected to
  Web Audio.
- [x] Use media time as the authoritative clock, with gesture startup, pause,
  seek, and a calibratable reference offset.
- [x] Resolve the 255-second capture, 261.46-second soundtrack, and later
  compiled time gates using waveform alignment and executable evidence.

### Rendering and sequencing

- [x] Decode RGB and single-channel RAW assets according to their confirmed
  consumers. `s.raw`/`sb.raw` (logo, s8/s13) and `DISP2.raw`/`wave1.raw` (late cylinder, s250)
  agree in the draw stream, and `mesa-frames` holds their pixels against the original's own
  calls replayed in Mesa (s8 1.31, s13 1.78, s250 1.24 mean |d|).
- [x] Render one animated SUNF scene exercising arrays, normals, lighting, and
  sphere mapping as a vertical slice.
- [x] Encode the four managed scene instances as independent timeline layers.
- [x] Recover the complete overlapping master phase-gate ladder. Master frame `0x40eb50`
  compares show time against one f32 table (0x437608–0x437640, plus 0 @ 0x4371b8, 12 @ 0x4375d0,
  31.5 double @ 0x437628): all 31 x87 memory operands of the function were listed by VA
  (2026-12-04) and every one is a ladder constant. `show-data.js` now names each switch with its
  VA and `exe-constants` holds all of them; every layer set agrees on both sides of every switch
  (21 `callstream` windows), with the instants themselves pinned at 22.914, 55.059 and 182 s.
- [x] Recover constructor parameters and direct filename associations. Each scene
  constructor's [start, end] (MOV [esp+18h/1Ch], imm32) and speed (MOV [esi+0Ch], imm32), the
  scene-frame scale constants, and 0x40f070's per-call phase origin (PUSH imm32 at 0x40ed1e = 4,
  0x40edd5 = 122) are VA-annotated and held by `exe-constants` (83 constants, sabotage `ulp`).
  Filenames bind the texture the original binds (first-bind identity is `callstream`-held).
- [x] Port and sign off effects chronologically, including feedback,
  compositing, displacement, overlays, and the late section. All 18 INVENTORY rows AGREE;
  signed off 2026-12-03 (§5).
  - [x] Port the 0–56 wave/dot renderer, four design cuts, opening dot/logo
    overlays, and repeated `0x40f070` cylinder from executable instructions.
  - [x] Port compositor mode 2, including camera TCB, particle forces,
    display-dependent stepping, and WebGL-safe wide-line expansion.
  - [x] Port the reused 82–136 wave/dot gate and 122–132 cylinder call.
  - [x] Port the common `0x410f90` six-pass deterministic triangle layer.
  - [x] Port compositor mode 4's camera, bouncing particle simulation,
    32-cubed scalar field, texture mapping, wire pass, and black shell.
  - [x] Replace mode 4's marching-tetrahedra substitute with the executable's
    exact 256-by-16 marching-cubes lookup topology, native inward winding,
    compositor Z reflection, and paired-index `GL_LINES` pass.
  - [x] Port the 156–182 `0x413050` overlay: the custom
    `nowheretorun.exp` 256-box controller, material animation, and procedural
    additive line bundle.
  - [x] Port compositor mode 3 and its 182–233 overlay interaction, including
    the ten-key camera, 13-cubed spring lattice, moving radial fields, native
    strip topology, and normalized `skymap.jpg` sphere mapping.
  - [x] Port the late `0x40f570` layer, including its 40-by-40 linked
    `DISP2.raw`/`wave1.raw` cylinder and six additive passes. The complete
    233–290 gate is browser-tested; reference signoff beyond the capture's
    approximately 255-second endpoint is necessarily unavailable.

## 5. Verification and release

- [x] Unit-test EXP/KEXP parsing, envelopes, hierarchy transforms, camera
  sampling, texture decoding, and timeline activation.
- [x] Unit-test MiniGL multitexture, independent UVs, immediate normals, sphere
  mapping, blending, fog, and indexed arrays.
- [x] Run full-playback browser smoke tests with no missing assets, uncaught
  errors, invalid GL operations, or clock regressions.
- [ ] Capture boundary and midpoint frames and produce reference/port/difference
  montages (Wonder). Energia is verified by its call stream instead
  (`productions/energia/work/re/ORACLE_WORKFLOW.md`): pixel montages are a last look, not sign-off.
- [ ] Document every deviation that cannot be settled from executable evidence
  or the compressed 30-fps captures (Wonder).
- [x] The same for Energia: `productions/energia/work/re/INVENTORY.md` § "Deviations that
  executable evidence cannot settle" — four (D1–D4), each accepted OPEN at sign-off, plus the
  gate's known verification gaps.
- [x] Add README, methodology, provenance, licensing, and original credits to
  each standalone site.
- [ ] Add independent distribution and publication entries.
- [ ] Sign off the authentic 4:3 Wonder port.
- [x] Sign off the authentic 4:3 Energia port — layer by layer, by call-stream agreement.
  Signed off 2026-12-03 by the maintainer: every recorded window (21) agrees draw for draw,
  `mesa-frames` holds 17 frames against the original's own GL calls replayed in Mesa, and four
  items that the available oracles cannot settle are accepted as OPEN in
  `productions/energia/work/re/INVENTORY.md` (modes 2–4 against the capture's unknown cadence,
  GL_LINE_SMOOTH coverage, the +0x18 normal-array rule, mode 3's unbroken-show entry normal).
- [~] Open a separate remaster checklist — Energia's is below. It started before Wonder's
  sign-off, at the maintainer's request (Wonder's own `?remaster` predates this list too).

## 6. Energia remaster (`?remaster`)

The authentic port stays the default; everything here is behind `?remaster`, and
`remaster-inert` proves `?remaster=640` is bit-identical to the artifact (199 samples).

- [x] Native resolution: the shared 4:3 presenter (`shared/present/js/backbuffer.js`, vendored),
  bound in `web/js/present.js`. No size-dependent GPU resources; every pass sizes by ratio.
- [x] Pen scales with resolution: `MiniGL.lineScale` = render scale (set in the presenter's
  `afterResize`), routing GL_LINES through MiniGL's wide-line expansion. Before it, 1920x1440
  rendered mode 2 at 0.3498 of the 640x480 light; after, every part is 0.99–1.037.
- [x] Gates: `remaster-inert` (scale/flat/leak) and `remaster-native` (pen/nosize/viewport/
  warp/flat/stale; bounds [0.98, 1.05] measured, the +3.7% being aliased-line vs quad coverage).
- [x] Title card: poster rendered from the port at 128 s through `?remaster=1920`
  (`work/tools/make-poster.mjs`, palette derived from it), byte-weighted loading bar, start/
  pause/fullscreen/replay; `launcher-inert` (poster/autostart/cover/stuckposter/deadend/noseek).
- [x] Mesh detail: the wave field (0x411e10) and both cylinders (0x40f070, 0x40f570) refine
  ×(render scale) — `mgl.meshDetail`, `?detail=N` to override — by spline-filling between the
  original's own vertices (`web/js/effects/refine.js`), the late cylinder's per-corner shading
  kept at the original triangles' scale. Chosen over sampling the height maps finer (a different
  picture: new bumps, 7–9% brighter). `remaster-native` DETAIL check, sabotage `nodetail`.
- [x] EXP spheres: freak.exp's 54 geospheres split k×k per triangle onto their own sphere
  (`web/js/remaster-spheres.js`, via the shared `ExpSceneRenderer.refineDraw` hook — unset
  everywhere else, so the draw call is unchanged). Only meshes that ARE spheres (one radius,
  closed, folds < 60°; `node tools/inspect/exp.mjs energia`) — kurwa/kurwa2_/scene6 cylinders
  and nowheretorun's boxes stay as recorded. Lines are design elements and never refined: the
  0x41b490 normal streaks keep coming from the original vertices. CPU-lit colours, texgen
  normals and texcoords are interpolated across the original triangle. DETAIL check reads the
  refiner's own draw count.
- [x] Mode-4 metaballs: 0x404610's triangles split k×k (k = min(scale, 2)) with each new point
  Newton-moved onto the executable's own field kernel, aiming at the level interpolated from the
  corners (`web/js/effects/refine-metaballs.js`): original vertices exact, edges shared (no
  cracks), normals — and so the sotku2 texcoords — from the field's gradient. The black 2.1×
  shell is the same refined mesh. The black WIREFRAME is a design element: the same 0x404bc0
  index pairs, none added, each only bent through the surface's edge points so the depth test
  does not hide it under the now-rounder surface. Capped at k=2 for the frame budget (k=3: sync
  median 17.6 ms, k=2: 13.9, `work/tools/bench-remaster.mjs`). DETAIL check, sabotage
  `flatballs`; like the spheres, INK/STRUCTURE on those samples read the unrefined render.
- [x] Upscaled overlays: the maintainer's upscales of the six overlays the show draws (D2_2,
  D2_3, D4_1, D4_3, D4_4, D5_2) in `web/remaster/overlays/`, provenance in
  `web/remaster/overlays.json` (matched by content, gain-matched to the originals' means, gray
  ones single-channel, JPEG q85: 5.9 MB of PNG → 590 KB). Bound in place of the original texture
  objects while `meshDetail > 1`; fetched only with `?remaster`. Not in `web/assets/`, which
  holds the extraction byte for byte. DETAIL checks they are loaded and bound, sabotage
  `lowoverlays`. The upscaler re-read some small labels (8→6); accepted as they are.
- [ ] Line rasterisation: decide whether remastered lines should be antialiased (the original
  asked for GL_LINE_SMOOTH, whose coverage is implementation-defined — INVENTORY), and if so
  how, without leaving [0.98, 1.05].
- [ ] Texture filtering at native resolution: the 256x256 / 512x128 sources magnify 3x or more;
  decide on (and gate) any higher-quality magnification, keeping scale 1 bit-identical.
- [ ] Widescreen: the original is 4:3 with ratio-built projections; any wider framing is an
  addition, not a correction, and needs its own switch.
- [ ] A build script (`scripts/build-energia.sh`, gating on its own verification like
  build-wonder.sh) and a Pages entry — deploy only with the maintainer's per-change yes.
- [ ] Watch a full playback in a real browser with sound: headless Chrome stalls a media element
  routed through Web Audio (show time stays 0 under automation, before and after the launcher),
  so audio-clock playback is not machine-checked here.

## Repo gates

`npm run verify:repo` runs the mechanical gates that are green: `lint:tools`
(METHOD.md's tool protocol) and `check:shared-runtime` (vendored runtime drift).
It is deliberately kept passing — a gate that fails permanently stops being read.

`npm run verify:all` adds `test:shared`, which currently exits 1 on one tracked
Energia failure. Fold `test:shared` back into `verify:repo` once that is fixed.
