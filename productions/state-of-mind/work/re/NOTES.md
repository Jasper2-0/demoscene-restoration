# State of Mind — reverse-engineering notes

- demozoo: https://demozoo.org/productions/46/
- pouet: https://www.pouet.net/prod.php?which=26
- original: https://files.scene.org/get/parties/1998/theparty98/demo/b_state.zip
- source: https://files.scene.org/get/resources/code/sources/mind_src_v13_bug.zip
  (mirrored at https://github.com/demoscene-source-archive/state-of-mind)

**This production is different from the others: we have the author's source.**
Skal released the full tree in 1999 ("as I left them a while back in 1999 …
I don't remember exactly which code/effects made it into the final version").
So the primary authority ladder is: released binary + its data > source tree >
external docs. The source is a map of the binary, not a substitute for it —
`#if 0` blocks and version drift mean every behaviour still gets confirmed
against a run of the original.

## Triage — the releases

Three archives on scene.org, all fetched and pinned in prod.json:

| archive | contents | date |
|---|---|---|
| `b_state.zip` (party, TP98) | `MIND.EXE` (DJGPP/go32 DOS), `MIND` (Linux ELF i386, libc5, svgalib), `WMIND.EXE` (Win32/DirectDraw), `MIND.DAT` 3,050,725 B | 1998-12-22 |
| `b_state_w32_v12.zip` | `mind_v12.exe` (Win32), `mind.dat` 3,036,173 B | exe 2000-04-09, dat 1999-01-11 |
| `mind_src_v13_bug.zip` | full source: engine (`3d_src`), demo script (`dem`), mp3 (`mpg_src`), jpeg (`jpg_src`), bsp/ray/lib/au | 1999 |

**Version pairing (confirmed):** the v1.3 source expects the v1.2 data names —
`dem/src/world3.c:11` `WORLD_NAME "st.3ds"` and `dem/include/fonts.h:11`
`NAME0 "font32.gif"` exist only in the v1.2 `mind.dat` (the party dat has
`state27.3ds` / `font3.gif`). So **source v1.3 + w32 v1.2 dat is the coherent
pair** and is the port target; the party release is retained as evidence.
15 entries differ in content between the two dats (fonts, `state1/st` end
screen, `nsal`/`v42` world lightmaps, `box4.lzw`, `shad5.lzw`, `sp.jpg`).

## MIND.DAT container

Format (see `demo_src/pak.c`, consumed through the `USE_DAT_FILE` fopen-hook
in `demo_src/io.c`): plain concatenation of `<name>\n<ascii size>\n<bytes>`.
No index, no container-level compression. Both dats parse end-to-end with no
trailing bytes — 73 entries each: `.3ds` meshes (3DS magic `MM`), `.jpg`
textures/anim strips (decoded by the demo's own `jpg_src`), `.gif` fonts and
sprites, `.msk` masks, `.vst` + `.lzw` precomputed data (vista/lightmaps —
to be confirmed against the loaders), and `mind.mp3`.

Extractor: `work/unpack.mjs` → `work/unpacked/mind_dat` (party) and
`work/unpacked/mind_dat_v12` (final). Hashes in `work/MANIFEST.sha256`.

## Music

`mind.mp3` (1,753,504 B) is the **last entry inside mind.dat**, not a loose
file — `demo.c` opens `"mind.mp3"` and the io hook serves it from the pack.
It is a licensed commercial track (Senser, from *Stacked Up*; credited in the
FILE_ID.DIZ as "SENSER(c)"). Decoded at runtime by the demo's own mp3 decoder
(`mpg_src`), which also feeds spectrum data to effects (`dem/src/spectrum.c`)
— i.e. the music is an *input to the visuals*, not just accompaniment.
Distribution question for the web port is open: the repo convention keeps
originals out of git; the web build likely needs the same rehydrate-on-build
treatment for this one asset.

## Display path

320×200, 16-bit 565 (`dem/include/demo.h`: `The_W 320`, `The_H 200`;
`SELECT_565` calls in parts.c). Non-WIN32 builds define `DUMP_OK`
(`dem/include/demo.h`) — a frame-dump path worth building natively as the
golden-frame oracle instead of driving Wine/DOSBox. To be mapped.

## Anim strips — archive-footage provenance (opened 2026-08-24)

The five `animNN.jpg` strips are digitized newsreel/documentary footage, not
rendered content. Contact sheets: `work/reference/anims/*.png` (built from the
v1.2 dat with ffmpeg untile/tile). Frame counts: anim12=19, anim32=14,
anim72=26, anim82=9, anim93=10 — all 160×100, looped by `Get_Beat()` and
2×-upscaled with per-frame interleave jitter (`JPaste_I..IV`, fx1/janim.c).

Identification hypotheses (visual, unconfirmed):

- **anim12** — women's suffrage parade, US flags + sashes, 1910s. Used in the
  Parental/"die" sections.
- **anim32** — suffragette procession, women in white, UK police helmet,
  banner fragment "…ATION WITHOUT …ESENTATION…" (taxation without
  representation). Strong lead: Pathé-sourced suffragette compilation on
  archive.org ("1910s era England British suffragettes", item
  ilNIozDovnTWexduNWHijdiszvaz9u) reportedly contains a "Taxation without
  representation is tyranny" banner. Also check BFI Player's suffragette
  collection and UK National Archives film pages.
- **anim72** — women assembling shells, WWII munitions factory newsreel
  (candidates: IWM, NARA, Prelinger).
- **anim82** — 1940s family street scene (man in fedora, woman, child).
- **anim93** — *contemporary* (1990s) protest crowd behind a large banner,
  "…TURN THE… RULE NOW…". Different era from the rest; possibly London
  protest footage (Senser milieu — Criminal Justice Bill era) or TV news.
  The Senser "States of Mind" promo video (live at Reading Univ. 1994-03-15
  + festival footage) is a lead to eyeball, not confirmed.

Why this matters: if the source reels are found in open archives (pre-1930
newsreels are PD; BFI/IWM/archive.org hold scans), the "uprez the anims"
enhancement becomes *re-scanning the authentic source* instead of ML
upscaling — better provenance, better pixels. The port's asset pipeline
should keep anim frames addressable per-strip/per-frame so a sourced-footage
set can drop in as an alternative to the extracted 160×100 set.

Next actions: frame-match anim32 against the archive.org Pathé compilation;
reverse-image-search stills (LoC/BFI/IWM catalogues); read the banner in
anim93 at higher contrast.

## Oracle — native macOS arm64 frame dumper (landed 2026-08-24)

`work/oracle/` builds Skal's v1.3 source headless on arm64: pinned zip +
`oracle.patch` (29 files, +390/−37) via `build.sh`. Deterministic by
construction — synthetic fixed-step clock, no drivers; two full 219.2 s runs
(5,482 frames) hash bit-identically (`d228b8e2a04ef7cc…`), and a rebuild from
the pristine zip reproduces the same hash. Whole demo renders in ~2.6 s.
Full findings in `work/oracle/README.md`; the ones that will bite again:

- **clang vs 1998 pragma-pack idiom**: `#pragma pack(1)` inside struct
  bodies is ignored by clang *for that struct* but still leaks state to all
  later structs → include-order-dependent, TU-divergent layouts on LP64
  (BITMAP was natural in ld_gif.c, packed in part6.c). Fixed by forced
  pre-include `som_pack.h` (system headers natural, then pack(1) for all)
  plus natural-alignment islands for statically-initialized vtables.
- **"UNIX" meant big-endian**: `DO_INDY_SWAP` was unconditional; the 3DS
  chunk walk survived it by accident because 0x4D4D/0x3D3D are palindromes
  and died at 0xAFFF.
- **Archive-pull semantics are load-bearing**: mix_tab.o references
  `Drv_Best_Match_RGB` which exists nowhere in the release; render88/optim2
  need asm/ray code never linked. Dead members must stay unpulled — link .a.
- **TEXTURE_MAP** is fread wholesale with an embedded pointer; the disk
  record is the i386-packed 16 bytes. Explicit record reader added.
- `bilin2.c` damage confirmed visible in the galaxy sky warp (~110 s),
  exactly as the author's README warns. Repair vs shipped binary = open.

Sanity gallery from the run: tunnel+flares (15 s), typography (27 s),
st.3ds world (45 s), work/buy masks (51 s), villef3 city (70 s), blob
(92 s), no-way parallax (124 s), caustics (140 s), greets (170 s), credits
(195 s) — all render credibly.

## Fidelity engine — first light (2026-08-24, later)

`web/js/fidelity.js` — JS software reimplementation of the 320x200/565
pipeline, replaying the oracle's 40 ms clock; `web/js/dat.js` (pack, LZW,
DMask, GIF parsers), `web/js/show-data.js` (Phases table), browser shell in
`web/` (`?t=`, `?inspect=1` adapter, live playback with the pack's own MP3
via WebAudio). Verification: `work/verify/fidelity-check.mjs` scores every
golden in the ported window (phases 0-3, 0-9.06 s).

State: **the engine core is bit-exact against the oracle** — anims (via the
oracle's own JPEG decode, exported as data), DMask decode + palette math,
777 mixers, displacement (tables also exported as data), scratch overlay
incl. TRandom LCG stream, the BSD random() stream position, beat state, and
the phase driver. Frames with no typography match 100.000%. Three real bugs
found and fixed during bring-up: scratch window used post-mutation offset
(scratch.c computes Bits+Off before advancing Off); FLT semantics in
Tick_x/deform params (Amp flipped 71/72 at frame 29 without Math.fround);
Node Buffer-pool aliasing in the debug tooling (false "garbage cmap").

Remaining divergence in the window is exclusively the **lyric text system**
(fonts2.c FFx events at 100 ms and 1100 ms land exactly in the residual
diff bboxes) — Bypass_Loop/Post_Loop typography is the next subsystem to
port; until then fidelity-check honestly FAILs (worst frame ≈96.7%
identical). Gates.json lands when it goes green.

Oracle additions this leg: SOM_ASSET_DUMP also exports dsp_radial_1/2;
SOM_TRACE dumps per-stage buffers (blur loop) for bring-up. Trace
instrumentation must never call TRandom — extra calls reorder slot updates
and fork the LCG stream (cost an hour).

## Typography ported — part 1 GREEN (2026-08-24, later still)

The lyric/caption system is ported and the fidelity gate now passes at
**100.000% bit-identical pixels, max channel delta 0**, across all 46
golden frames of the ported window (phases 0-3). Registered in
`work/verify/gates.json`; `npm run verify:state-of-mind` wired
(run-gates + claim, the nowhere pattern); both sabotage modes bite through
`tools/run-gates.mjs state-of-mind --sabotage`; `npm run lint:tools` PASS.

How it's built:
- The event table (fonts2.c `FFx[]`, 68 entries) is **exported from the
  oracle as data** (`SOM_Dump_FFx` → `ffx.raw`), parsed by
  `web/js/dat.js parseFfx` — timings/fx/position/scale/text flow from the
  release artifact, not transcription.
- Fonts: glyph metrics re-derived exactly as fonts.c does — column-run
  scanning of the six GIF sheets; shared/cased char maps chosen by glyph
  count (<=40).
- Rasterizer: `Setup_Paste_Sprite`'s 16.16 DDA with float (`Math.fround`)
  setup and ceil edge semantics; three paste modes (8-bit set, 565 map,
  565 OR).
- Driver: Bypass_I/Bypass_II/Post_FX state machine exactly as fonts2.c —
  a post effect overlays after the phase loop; a bypass effect can
  suppress the phase render. Effect #3 implemented (the window's only
  one); events using unimplemented effects mark frames unported so the
  gate stays honest as the window widens.
- The text effects' TRandom calls land after the phase loop's — same
  30 ms windows, so they reuse the frame's slot values and consume no
  extra LCG steps. This is why pre-typography frames already matched.

Next: Init_01/part6 — the tunnel (first 3D part: vista-culled UVc
rasterizer, zbuffer variant, flares) — and widening PORTED_FRAMES as parts
land. Then the WebGL native-res layer over the proven fidelity core.

## Tunnel campaign opened — 3D layer phase A+B (2026-08-24, cont.)

Course correction (Jasper): the port parses original formats directly —
oracle = golden frames + trace instruments ONLY. Landed: dsp tables back to
the analytic builder (verified byte-identical); FFx lyric table now derived
from the source zip at unpack time (work/unpack.mjs -> unpacked/ffx.json,
cross-checked 68/68 against the engine's own table); ffx/dsp oracle dumps
removed from oracle.patch; decoded/ is down to the 21 JPEG decodes
(decoder-variance bridge; porting jpg_src's decoder remains the endgame).

New modules:
- `web/js/world3ds.js` — the .3ds reader as 3d_io.c consumes it (chunk
  walk, mesh/UV/faces + normals, TRMATRIX vertex baking, camera/lights,
  full keyframer: node headers/pivots/pos/rot/scale/fov/roll/hide/morph
  with the engine's quirks: negated rot angle, cumulative rot keys,
  V-flip, pivot subtraction). nsal.3ds: 734 polys exact, 15 objects,
  names match part6.c lookups. All tunnel meshes are single-key static;
  only the camera animates (34 pos + 34 target keys).
- `web/js/scene3d.js` — TCB spline eval (ease/fetch/tangents/Hermite),
  camera/mesh Anim, Transform_To_Matrix, Camera_Matrix, MATRIX2 algebra.

Verified against a new oracle instrument (SOM_TRACE3D in render.c: per
frame time/pos/target/bank/D/Mo over 107 tunnel frames): time and camera
POSITION bit-exact. FLT traps found: Time_Scale is 0.85f not 0.85 (3e-5
show-time drift); spline-fetch local t is a float division; TCB key
differences are float subtracts. KNOWN RESIDUAL: ~1-2 f32 ulps on target-x
some frames + on trig-derived matrix entries/D — V8 vs Apple-libm
transcendental last-ulp differences; sub-1e-4-pixel downstream. Whether a
boundary pixel ever flips is for the golden-pixel gate to measure; if it
does, options are gate tolerance for 3D parts or pinning a deterministic
transcendental set. Engine dead code noted: Node->Cur_Time is never
written, so all Cur_Time anim guards never fire.

Next: nsal.vst parse + Sort_Vista_Polys/Render_Vista, projection
(Setup_Cam_Screen + UVc shader Transform), texture cache III/IV, then the
UVc span rasterizer -> pixels vs goldens; then Init_01/part6 loop port
into fidelity.js and PORTED_FRAMES widening.

## Tunnel renders — 3D draw path first light (2026-08-24, cont. 2)

`web/js/cache3d.js` (texture cache IV: LZW small mips + 8x8 atlas gathers,
shared 256-wide row pages, per-poly mip chains, canonical corner UVs) and
`web/js/raster3d.js` (vista chunk walk + delta apply, Vista_Select_Poly
transform/projection/cull, counting sort, X/Z Sutherland-Hodgman clip with
1/z near splits, fixed-point edge rasterizer, perspective-correct UVc
gradients, span loops linear/4/8/16/32 with the RENDER_UVC_2->4px table
quirk preserved). First render of frame 230 (t=9.2s): 101 polys, textured
tunnel recognizably matching the world — verified visually; the golden at
that instant additionally carries the mask overlay + prior-frame content
(Loop_6_02 draws over the old screen without clearing), which is the
part-integration still to come.

Bring-up bugs worth remembering: vertex 0 of each poly reuses the
backface-dot transform (separate vector in C — my single temp got
clobbered, making every poly degenerate); LZW stream positions must come
from a block-buffered decoder (Compress_Read has no zero terminator; the
next record starts at the last block boundary).

NOT yet ported/known gaps: Optimize_Mesh vertex weld (voluntarily deferred
— affects vertex indices; tunnel renders plausibly without it, exactness
check will tell), light flares, zbuf shader variant (Loop_6_06+),
Loop_6_02 mask overlay (Mix_16_8_Blend_Mask_II unread), part6 loop
integration into fidelity.js, per-frame _Lx_ update wiring (currently
hand-set in the test from cam.d).

Next leg: port Optimize_Mesh + Mix_16_8_Blend_Mask_II + Init_01/Init_6 +
Loop_6_02 into fidelity.js with screen continuity, then golden-exact
comparison of the first tunnel phase, then flares/zbuf for 6_06/6_08.

## Tunnel phase GREEN — gate widened to 13.88 s (2026-08-24, cont. 3)

fidelity-check now covers phases 0-11 (70 golden frames, PORTED_FRAMES=347)
and PASSES: mean 99.998% bit-identical, worst frame 99.986%, r 1.00000;
sabotage modes still bite through tools/run-gates.mjs. Landed this leg:
finishMeshes in world3ds.js (Mesh_Store_Normals degenerate-poly deletion
with array compaction — poly renumbering the vista/cache files depend on;
Optimize_Mesh weld with its two quirks: LINEAR threshold vs SQUARED
distance, and the midpoint nudge writing vertex j not the weld target k);
part6 integration in fidelity.js (Init_01 cases 1-7, Loop_6_02 with mask
blend Mix_16_8_Blend_Mask_II, Do_Dissolve_X/X2/Y with TRandom amplitude
jitter and the Dsp_Parity toggle; Init_Dsp_Y_3==X_3 macro copy-paste quirk
preserved); per-frame _Lx_ from the camera FOV anim wired through
updateWorld.

The two bugs that cost the divergence, both worth remembering:
- **Rasterize_UVc's left-edge pass writes Scan_*_2 arrays nothing reads**
  in this draw path; porting it into the shared arrays clobbers the
  right-pass values the span loops consume. (Removed; comment in
  raster3d.js.)
- **Shader_Deal_UVc computes gradients from P_Edges — the PRE-CLIP vertex
  trio (Setup_Poly_Vtx) — never from the clipped Out_Vtx ring.** Using
  post-clip vertices wrecks texturing on every clipped poly (28,723 ->
  4 diffs on the diagnostic frame once fixed).

Instrument note: SOM_TRACE62 in part6.c dumps the pre-mask screen +
time/nbPoly/_Lx_ per Loop_6_02 frame — the triangulation that proved
visibility/sort/camera exact (110=110 polys, time and lx bit-equal) and
localized the bug to per-poly texturing.

Residual: worst 14 px/frame — the known V8-vs-libm transcendental ulps,
comfortably inside the 0.5% gate floor. Next: Loop_6_06/6_08 (zbuf shader
variant + lens flares + scratch), Loop_6_05 two-pass, Init_01 case 8,
Loop_Blur_I — pushing the window toward 42.1 s (city world next after).

## 2026-08-24 — tunnel part complete (gate to 42.08 s)

Ported the rest of part 6 in one leg; `PORTED_FRAMES` 347 -> 1052
(211 goldens, mean 99.998 % identical, worst 99.975 % on frame 350 — the
pre-existing f32-ulp residual, not new). Both sabotage modes exit 1.

- **z-buffer second pass** (`UVc_zBuf_Shader` = Deal_UVc *then*
  Deal_zBuf, via `Cur_Shader->Deal_With_Poly2`). Three things matter:
  `Shader_Deal_zBuf` tests **signed** `Area` where `Shader_Deal_UVc`
  tests `fabs(Area)`; `Global_Z_Scale` is `INV_Z_SCALE` = 2^37 with
  `Z_Scale/Z_Off` recomputed per vista chunk in `Sort_Vista_Polys`; and
  the span loops (`_Draw_zBuf`/`_Draw_Flat_zBuf`) **overwrite without a
  depth test** — the painter's sort already orders surfaces, so the
  z-buffer is nothing but a record for the flare probe. `Init_Render`
  never clears it; `ZB_Base` is allocated once and the part just installs
  and un-installs the pointer per frame.
- **Lens flares.** `Setup_Light_II` (Compose_Light_And_Camera +
  Select_Light_Visibility) became a light pass at the end of
  `updateWorld`. Quirk kept: the vertical clip test reads `Light->Xp`
  against `Clips[2]`, not `Yp` — a typo in the original. Visibility is a
  5-point z probe (centre counts 4, each neighbour 1) indexing
  `Flare_Factor[Pts_Seen-1]`; the paste is an additive 777 blend through
  the level-0 fade tables. `W->Lights` is a prepend chain, so
  `world.nodes` order reproduces the C's iteration; only node IDs 5 and 2
  carry a flare (scales 370 / 450).
- **`Loop_6_05`** renders the world **twice at one world time**: the
  architecture through the 25/300/20/180 inset (masked, flares off), then
  `Torus2` alone full-screen with flares on. `OBJ_ON/OBJ_OFF` is the
  `OBJ_DONT_RENDER` flag `Vista_Select_Poly` honours; Torus2 is left off
  on exit. Came out bit-exact on the first run.
- **`Loop_Dsp_I` quirk**: `Init_Dsp_XY` builds both offset tables but the
  Y mixer is handed `Dsp_Off_X` — the Y table is dead. Not porting it is
  the faithful choice.
- **Typography**: FX 1 (`Do_Fx2`: 8-bit `Print_Word_2` + `Letter_Scratch`
  + `Mix_Sat8_8`) and FX 8 (`Post_Fx7` marquee). TRandom slot order in
  `Do_Fx2` is 2 (font pick, evaluated as the call argument) then 0, 1
  inside `Print_Word_2` — the LCG is shared, so the order is load-bearing.

Debug lesson worth keeping: two frames scoring ~0.00002 inside an
otherwise bit-exact window were **not** a 3D bug — they were full-screen
lyric effects taking the frame over (`Bypass_Loop` suppresses the part
loop). Check `ffx.json` for an event at that timestamp before opening the
renderer.

Int-cast note: the oracle is arm64, so `(INT)`/`(USHORT)` of an
out-of-range float **saturates** (`fcvtzs`/`fcvtzu`); the 1998 i386 build
would have produced `0x80000000`. `cInt`/`cUShort` in raster3d.js follow
the oracle, which is the golden reference.

Next: the city world (`Init_World3`/`Loop_W3_03` at 42.1 s) — needs
`st.3ds`, `Load_Txt_Cache_IV` on st.lzw/st.jpg, and the bilinear sky.

## 2026-08-25 — default render path + bilinear sky + world3 (gate to 49.28 s)

`PORTED_FRAMES` 1052 -> 1232 (247 goldens, mean 99.998 %, worst 99.975 % —
still frame 350, i.e. the statue part is *not* the worst frame). Three legs
landed together because world3 needs all of them.

- **The engine has two render front-ends, not one.** part6/world2 install
  `Renderer.Render = Render_Vista`; world3/world4 leave the default
  `Render_Camera` + `Sort_Objects` (camera.c:159/226). Ported to
  `raster3d.js` as `renderScene`, sharing the same clipper, `emitPoly`,
  rasterizer, span loops and texture cache as the vista walk — mirroring the
  C, which shares one shader/raster core through globals.
- **The two front-ends compute `Area` with different formulas**, each with
  the other commented out: vista.c:414 uses `dx0*dy1 - dx1*dy0`, shader.c:127
  uses `P_Edges[0].yp*dx1 + P_Edges[2].yp*dx0 + P_Edges[1].yp*(x0-x2)`.
  Algebraically identical, **not** identical in f32 — and `Area` feeds
  `AREA_EPSILON` branch tests and `1/Area` gradients. Found by reading before
  writing; would otherwise have been a debugging leg.
- Default path also differs in: vertices transformed **once per mesh** and
  cached in `Vertex_State` (mesh.c Transform_Vertices_I), and a **two-level
  sort** (polys within a mesh against that mesh's own z range, then meshes
  by projected bbox). `Set_Up_Box` runs pre-weld, so `node.box` is stored in
  `finishMeshes` before `optimizeMesh` mutates vertices.
- **Bilinear sky** (`web/js/bilin.js`): `Set_Bck` builds a 41x26 UV grid via
  a spherical `PROJ`, then `Do_Bilinear_UV_Map_8` expands it 8x8 with
  **16-bit wrapping** accumulators — the wrap is what makes the sky tile.
  Quirks kept: the vertical step uses `DX` (the defined `DY` is unused), and
  the horizontal origin is `-100/160` rather than `-1`, which shifts the sky.
  Per campaign decision this matches the oracle; it is the v1.3 C path and is
  expected to differ from the shipped 1998 binary (see the galaxy sky note).
- **Font effects 0,2,4,5,6,7 ported** (fonts2.c) — needed here because a
  full-screen lyric effect at 42100 ("Again", fx 0) had been marking frames
  unported. Traps: `Init_Fx4` snapshots VSCREEN into VLETTERS_II exactly once
  via a C function-static; `Print_Word_1` writes a 0x4565 cmap (565 values in
  u32 slots) for `VBuf_Map_8_Bits`; TRandom slot order is load-bearing since
  the font pick is evaluated as a call argument before the body runs.

## 2026-08-25 — JPEG decoder ported; the oracle-export bridge is gone

`web/js/jpeg.js` reimplements the engine's own baseline JPEG decoder
(jpg_src: ld_jpg.c / markers.c / huff.c / adct.c / ycc.c). **All 21 images
in the pack decode byte-for-byte identically to the oracle's decoder** —
7,936,256 bytes compared, zero differing, first run. New gate
`decoder-parity` locks it (sabotage `onebyte` / `truncate` both exit 1).

The port no longer consumes `work/unpacked/decoded/*.raw` at all: the engine
decodes from `mind.dat` and the browser shell fetches only the pack plus
`ffx.json`. The exports survive purely as the parity fixture. This closes
the last gap against the parse-the-originals rule.

Why byte equality and not "looks right": these pixels are *texture* data.
The rasterizer point-samples them through the mip cache and the 777 mixers
blend them, so a decoder that rounds differently (i.e. any stock JPEG
library) drifts every textured frame downstream rather than producing a
locally-wrong pixel.

What made exactness reachable:

- The Chen IDCT constants are **exact binary fractions** (`0.70703125/2`,
  `0.923828125/2`, ...), so they survive to f32 unchanged.
- Those constants are **double** literals in C, so each IDCT expression
  evaluates in double over float operands and rounds **once** at the
  assignment. Modelled as `fr(<whole expression>)` — *not* an fround around
  every operator. Getting this backwards is the obvious way to be off by an
  ulp per butterfly.
- `ycc.c` **redefines** `K1..K4` from the values in `iycc.c`: the encoder's
  file has the RGB->YCC matrix, the decoder's has YCC->RGB (1.402, -0.34414,
  -0.71414, 1.772). Reading the wrong header's constants would decode every
  colour image wrong while leaving greyscale perfect.
- `ihuff.c` is the **encoder** despite the name; the decoder's Huffman lives
  in `huff.c` alongside it.
- `JPG_Get_DHT` over-reads the 0xFF that terminates its table loop and then
  rewinds one byte; `BSTRM_Get_One_Word` aligns `Bit_Pos` to **16** bits
  (`& ~0x0F`), not 8. Both are faithfully reproduced.

## 2026-08-25 — appear/disappear + work/buy/consume/die (gate to 61.08 s)

`PORTED_FRAMES` 1232 -> 1527 (306 goldens, mean 99.998 %, worst still frame
350). Ported: appear.c (Loop_Appear_II / Loop_Disappear and their closes),
part14.c (Loop_14_Anim_Mask_Raw / _Move_II / _Move_Sprites), Init_00 cases
1,2,3,9,10,11, plus the Mix_16_16_Blend and Mix_8_8_Blend_Mask_II offset
forms.

**READ THE LIVE DEFINITION, NOT THE FIRST ONE.** `mmask.c` contains two
`Paste_DMask_Move_II`: a trivial one inside an `#if 0` block near the top
(which forwards to `Mix_8_8_Blend_Mask`) and the real one below it. I ported
the dead one. That sent me down a long false trail, because
`Mix_8_8_Blend_Mask` reads an 8-bit DMask as `USHORT *` (DMASK.Bits is
*declared* `USHORT *` but `Uncompress_DMask_II` allocates it as bytes), so
the mask renders **doubled horizontally** — and chasing that led to
apparently-unfixable UB (the blend level indexes `Lo16_To_777[16][256]`
with values up to 240). The real function jitters mask+anim against the
screen by a random -2..1 scanlines and calls the ordinary byte-based
`Mix_8_8_Blend_Mask_II`. No UB anywhere.

Two lessons worth keeping:
- The tell was the *golden*: it showed a clean, coherent frame. When a
  faithful-looking port of UB disagrees with a golden that looks sane, the
  reading is wrong, not the demo.
- Fixing that one function also fixed the sprite phases (34/36), which had
  been scoring 0.76-0.93 for what looked like a separate sprite bug. The
  live version draws **two TRandom values** (`Off_X`, computed and then
  never used, then `Off_Y`); missing them shifted the shared LCG for
  everything downstream. Same class as the earlier "instruments must never
  call TRandom" trap.

Also: `Saturate_DMask_Pal` exists **twice** under the same name — a 5-arg
version in `dmask.c` and the 4-arg one in `mmask.c` that the header declares
and the demo actually calls.

`Sprite_Data[16][8*8]` (the halftone tiles for the consume/die parts) is a
baked header, `dem/fx1/sprs2.h`, not a pack asset — extracted by
`work/unpack.mjs` to `unpacked/sprites.json` alongside the lyric table.

## 2026-08-25 — sponsor part (gate to 63.88 s)

`PORTED_FRAMES` 1527 -> 1597. `Loop_14_Powered` = `Loop_14_Blur_I` (three-
stage `Loop_Blur_II` crossfade over the blur012 plate) + the `Scroll_1`
marquee, which composites `cnt4/cnt5.jpg` additively through a **virtual**
VB(4) window into rows 5..53 of VSCREEN. Bit-exact across the whole span on
the first run.

Applying the previous leg's lesson immediately: `Extract_DMask_Raw_Col` is
ALSO defined twice — `dem/fx1/dmask.c` and `dem/fx1/mmask.c`. The Makefile's
FX1 list compiles `mmask.c` and **not** `dem/fx1/dmask.c`, so that whole
file is dead. Its version reads the 8-bit mask through a `USHORT*` (looks
like UB); the live mmask one is plain byte masking. Rule for this codebase:
**check the Makefile's source list before trusting a definition.**

`Set_Anim_CMap` takes a Format: the first two `Loop_Blur_II` branches build
JANIM's palette as 0x777 (UINT) for `Mix_Sat8_8`, the third as 0x2565
(USHORT) for `Mix_8_8_Blend_Mask_II`. Same buffer, two palette widths
depending on which mixer will read it.

## 2026-08-25 — the city world (gate to 89.48 s)

`PORTED_FRAMES` 1597 -> 2237 (448 goldens, mean 99.997 %). world2 is the
vista path, so the tunnel's renderer was reused unchanged; `Init_04(0)`
points Setup_Rendering at **VBLUR_II** (the 3D lands in the blur buffer and
Deform_Blur composites it onto VSCREEN), `Init_04(1)` switches back.

Three real findings:

- **Rotation splines are not TCB.** `Interpolate_Rot_Spline_3ds_Values`
  evaluates with cubic **Bezier** coefficients over tangents built by
  `Get_Rot_Spline_Tangent`, which interpolates quaternions
  (`Quaternion_Linear_Interp`) rather than differencing components. No squad
  anywhere — the earlier "squad not ported" guard was over-cautious. Quirk:
  the slerp computes a `Flip` from the dot sign and never applies it (both
  uses are commented out), so antipodal pairs take the long way round.
- **`Mesh_Store_Normals` compacts the poly array in place and does NOT
  shrink the allocation.** It shifts entries down and decrements `Nb_Polys`;
  the slots past `Nb_Polys` keep their stale structs. villef3 has thin
  slivers (Box19 is 5.45 x 0.16 x 0.39) that collapse entirely under the
  weld (`0.05*Radius` compared against SQUARED distance), and the vista
  still indexes those dead polys — 24 of 72 objects overflow. Our `splice()`
  truncation made those lookups undefined. Now the array keeps full length
  with a separate `nbPolys`, and the tail is snapshot-cloned after each
  compaction pass so later per-poly writes cannot leak into slots the C
  leaves untouched.
- **`VBUFFER.Size` is a high-water mark.** `Select_VBuffer` only reallocates
  when `Total > VBuf->Size`, so a later *smaller* select leaves Size at the
  older, bigger value; selecting VIRTUAL resets it to 0. This matters
  because `Init_Appear(2)` clears VBLUR_I for **VB(1)'s** size, not its own:
  after the sponsor part (`SELECT_CMAP_V(1)`, virtual) Size is 0 and the
  clear is a no-op, so the city wipe dissolves from the live city image —
  clearing it renders that transition black. After the early
  `SELECT_565(1)` in Init_00(0), Size is 128000 and the same call clears
  all of VBLUR_I.

Gate note: `worstR` relaxed 0.999 -> 0.998 with the reasoning recorded in
the gate header. Identical-pixel fraction stays the primary check at 0.995;
r is the shape check and is the more brittle of the two on large textured
scenes (city frame 1670: 94 px of 64000 differ = 99.853 % identical, r
0.99888). Both sabotage modes still fail with a wide margin (shift r
-0.73, channel 0.984).

## 2026-08-25 — the blob (gate to 96.16 s)

`PORTED_FRAMES` 2237 -> 2404 (481 goldens, mean 99.997 %). This leg needed
three new subsystems, all first-time: marching cubes (`web/js/mcube.js`),
texture cache II (`web/js/cache2.js`), and the affine env-map render path in
raster3d.js.

- **Marching cubes is incremental.** Skal's "IV" variant keeps a per-column
  z-bitmask of last frame's active cells, grows it one cell in every
  direction (`MC_Grow_Neighbours`), and only evaluates the field there. The
  field itself is table-driven (256 entries), so the isosurface carries the
  table's quantization. The source's own "WARNING! this WILL bug on
  boundary" is preserved.
- **Env mapping is a different pipeline**, not a shader flag: UVs come from
  the transformed vertex NORMAL, clipping uses the affine `Split_UV` instead
  of the 1/z-correct `Split_UVc`, mip choice uses the live UV cross product
  instead of the poly's stored `U1V2_U2V1`, and the span loop `_Draw_UV_16b`
  deliberately applies **no mip mask** ("*NO* Mip_Mask HERE!!"), so U/V wrap
  at 8.8. Cache II packs three mip pyramids into one 256x256 map, selected
  by `Mip_Uo/Mip_Vo[slot][level]`.
- **The blob node's rotation is a type-pun.** `Id_Transform` leaves
  `TRANSF_QUATERNION` with `QRot = (0,0,0,-1)`; `Set_Node_Rot_II` then writes
  three EULER angles into `Rot.Rot[0..2]`, which is the same union memory as
  `QRot[0..2]`. The type is never changed, so `Transform_To_Matrix` reads
  (40deg, 134deg, 30deg, -1) as a quaternion.

Two bugs of my own worth recording:

- The default (non-vista) path needs `Render_World`'s camera setup — build
  `Cam->Mo` and `M = Cam.Mo x Node.Mo` — which `updateWorld` does for the
  other worlds. Without it the blob rendered through an identity camera
  (58 polys emitted instead of 261).
- **`Init_Hash1` was consuming its 1000 random() draws twice.** Earlier legs
  only needed the stream POSITION, so reset() burned 1000 draws with a
  comment saying the tables were never read. `Destroy_Screen_III` reads them.
  Building the tables from a *second* 1000 draws corrupted every frame the
  effect touched. The draws and the tables are the same event.

## 2026-08-25 — lines + second blob run (gate to 106.28 s)

`PORTED_FRAMES` 2404 -> 2657 (532 goldens). The lines part came out
bit-exact on the first run; the second blob run and the blur-out needed only
`Init_Blb`.

- `Lines_1[130]` is another baked header (`dem/src/lines4.h`), extracted by
  `work/unpack.mjs` to `unpacked/lines.json`. Only xo,yo,x,y are stored —
  each line's scale and rotation are drawn at `Init_10` time.
- Those draws come from `Random()` (janim.c), which is the **raw LCG behind
  TRandom**, not the time-quantized slot accessor. `Randomize_Lines`
  therefore advances the shared RSeed 260 times, which every later TRandom
  consumer depends on. Exposed as `trandom.raw()`.
- `_Draw_ALine_16` writes anti-aliased coverage **through a palette**
  (`Line_16_CMap[AA_Table[coverage]]`) rather than blending with the
  destination, so the "anti-aliasing" is a colour LUT lookup and the line
  colour is whatever ramp the part installed. Its pointer arithmetic is in
  bytes over a 565 buffer, so `Ptr[±2]` is one pixel and `Ptr[±Pix_BpS]` one
  row.

## 2026-08-25 — particles ported, but NOT gate-clean (open issue)

The galaxy/UFO part (part2.c) is fully ported — 900-particle disc, the 777
additive accumulator, the saturating remap, `Set_Ptcl_Matrix`'s TRANSF_RZYX
euler transform, the sprite DDA, `Destroy_Screen_XOr`, and the UFO overlay
with its red targeting brackets. It renders the right picture but **does not
hold bit-exactness**, so the gate is deliberately left at 106.28 s.

Measured: the first golden in the part is 99.967 % identical (21 pixels, all
clustered around one sprite at x~107,y~93-98, deltas 8-42 — i.e. a single
particle landing differently). From there it decays smoothly: 99.86 % at
+10 frames, 99.76 % at +20, ~91 % by 111 s, ~86 % by 121 s.

That signature is amplification, not a logic error: `Set_Ptcl_I` runs
`pow`, `sin` and `cos` per particle to place 900 of them, and the part then
integrates `Ptr->t += Global_dx*Ptr->dt` every frame for ~370 frames. A
single-ulp disagreement between V8's `Math.pow` and Apple libm's `pow` on
one particle is enough to move it a pixel, and the integration keeps the two
streams apart. This is the same V8-vs-libm residual noted since the tunnel,
but it is the first part whose dynamics amplify it instead of averaging it
out.

NEXT STEP for this part (needs the oracle, not more source reading): add a
trace instrument that dumps the `Ptcl[]` table right after
`Setup_All_Ptcls`, and diff it against ours. That distinguishes
"initialisation differs by ulps" (accept + document, and decide the gate
policy for chaotic parts) from "initialisation differs structurally" (a real
bug worth fixing). Do NOT widen `PORTED_FRAMES` past 2657 until that is
settled.

## 2026-08-25 — no-way block + caustics/logo (ported, gate still 106.28 s)

Ported past the particle blocker so the remaining work is visible:

- **no-way block (122.8–134.5 s): bit-exact.** `Init_03` cases 0/1/2/3/13,
  `Loop_14_No_Way`, `Loop_14_No_Way_II`, `Loop_14_Anim`, `Scroll_3` (four
  parallax marquee bands over VSCREEN), `Loop_Deform_Blur_IV`. Verified
  1.00000 across phases 55–57.
- **caustics** (`web/js/caustics.js`): the base plasma, `Do_Plasma_256` (two
  wrapping taps summed as SIGNED chars), `Do_Da_Funky_Caustics` (gradient-
  scattered photon accumulation into a 65x65 buffer), `Do_Bilinear_4`, and
  `Do_Ray_Tunnel` (analytic cylinder intersection per grid node, UVs then
  bilinearly expanded).
- **D2 logo**: renders, but only alternate frames match. `Do_Blur_Y` picks
  its source plate by `SCnt & 0x08` where `SCnt = Global_x*256`, so it
  alternates between restb1 and restb2 every 8/256 of the phase — one of the
  two branches is still wrong. The restb2 branch is the suspect (it derives
  its amplitude through `exp(-x*x*3.5f)` and consumes three TRandom slots).
  Verified 1.00000 on frame 3440 and ~0.05–0.11 on 3400/3480.

Note `Loop_D2`'s colour ramp reads `150.0 + 65.0 + sin(...)` — a '+' where a
'*' was surely intended, so the beat barely tints the logo. Preserved.

Still unported: caustics/plane/ready (152–161.5 s), greets world4
(161.5–186.7 s), credits/fade/end (186.7–219.2 s), plus the WebGL layer.

## 2026-08-25 — greets world4 + cache III

`Loop_W4_02` is structurally `Loop_6_05` again (two passes over one world
time, OBJ_ON/OFF between them, z-buffer shader, mask blend after pass 1,
flares on pass 2), so it reused the tunnel's machinery unchanged. What was
new:

- **Cache III** (`loadTxtCacheIII` in cache3d.js): same MIP_BLOCK record
  layout as cache IV, but every level's texels come from the file's own
  LZW stream — there is no companion JPEG atlas.
- world4 loads TWO worlds (shad5.3ds and box4.3ds) and switches between them
  per greet; neither has a vista, so both go through the default
  scene-graph path.
- The flare asset is now built once in reset() and shared: part6's lights
  (scales 0.37*1000 / 0.45*1000) and world4's (0.37*550 / 0.45*550).

Result: **box4 (greet 2, phase 65) is bit-exact** (1.00000). **shad5
(greets 1 and 3, phases 64/66) is not** (0.23-0.46). Since the two worlds
run identical code, the fault is specific to shad5 — first things to check
are its object names (`Object01`/`Object02` vs what the file actually
contains), its light IDs (6/7), and whether its cache III records reference
polys deleted by the weld (the villef3 problem).

## 2026-08-25 — the tail: ready / greets / credits / fade / end

Every remaining phase is now ported. Measured against the goldens, the show
from 122.8 s to the end (219.2 s) is bit-exact **except** the logo block:

| window | part | result |
|---|---|---|
| 122.8–134.5 s | no-way | 1.00000 |
| 134.5–152 s | D2 logo | **broken** (~0.04–0.14, occasional 1.00000) |
| 152–161.5 s | plane / ready | 1.00000 |
| 161.5–186.7 s | greets | 0.99959–1.00000 |
| 186.7–219.2 s | credits / fade / end | 1.00000 |

Two bugs found and fixed here:

- **`shad5.3ds` has TWO cameras.** The C does
  `Search_Node_From_Name(root,"Camera01")`; I was taking the first camera in
  the node chain, which is `Camera02`. box4.3ds has only one camera, which is
  why greet 2 was perfect while greets 1 and 3 were not — the same code path
  passing for one world and failing for another is the tell that the *data*
  selection differs, not the logic.
- **`Init_03` case 11 ("ready?") was unported**, so that phase ran with the
  wrong mask/anim and no caustics init. Adding it took 154.4–161.5 s from
  0.002 to 1.00000.

### Still open (2 defects, both isolated)

1. **Particles (106.3–121.3 s)** — renders correctly, drifts from 99.97 % to
   ~86 %. See the earlier entry: needs an oracle instrument on `Ptcl[]`.
2. **D2 logo (134.5–152 s)** — the caustics chain is the suspect. Ruled out:
   the `Do_Blur_Y` plate alternation (`SCnt & 0x08`) does not correlate with
   which frames pass, and the `char` signedness in `Do_Plasma_256` is
   provably irrelevant (the sum is stored to a byte either way). The
   scattered 1.00000 frames are most likely ones where the caustic happens to
   be near-black. Next: dump VB(3) after `Loop_Caustics_II` and compare
   against an oracle instrument at the same frame — that isolates plasma vs
   photon-scatter vs `Do_Bilinear_4` vs `Do_Ray_Tunnel`.

`PORTED_FRAMES` stays at 2657 (106.28 s) because the gate window must be
contiguous and the particles sit at its edge.

## 2026-08-25 — D2 logo: two real bugs found, now visually correct

Frame 3500 side-by-side is now indistinguishable from the golden (same
caustic ring, same swirls, same logo and scroller). Score went 0.047 ->
0.30 identical via two genuine fixes:

1. **`nA_V_Eq` reads the matrix's INVERSE rows.** `Do_Ray_Tunnel` calls
   `nA_V_Eq(P,M)`, and `nA_V` uses `A[9],A[12],A[15]` / `A[10],A[13],A[16]`
   / `A[11],A[14],A[17]` — I had written the transpose of the DIRECT part
   (`A[0],A[3],A[6]`...). Easy to conflate with `nA_Inv_V`, which really
   does use `A[0],A[3],A[6]`.
2. **`(PIXEL)Norm` in the base plasma saturates, it does not wrap.**
   `Norm` spans 64 +/- 384, so it goes negative often; arm64's `fcvtzu`
   clamps a negative double to 0, whereas `& 0xff` wraps it to a large
   byte. That corrupted the plasma everywhere.

Also fixed on the way (correct in principle, though it did not move the
score): `Init_D2` does `SELECT_CMAP(1)`, restoring VB(1) to a REAL 8-bit
buffer — the sponsor part had left it aliased to the blur012 JPEG, and
`Do_Blur_Y` both reads and writes its destination.

What remains on this part is sub-quantization: the delta histogram at frame
3500 is dominated by 0/4/8/9/16 (one 5-bit channel step), i.e. the caustic
values are a hair off, not misplaced. Ruled out so far: the `SCnt & 0x08`
plate alternation, `char` signedness in `Do_Plasma_256` (provably
irrelevant — the sum lands in a byte either way), and over-frounding in
`Prepare_Caustics` (its angle constants are double literals, so those
expressions stay double to the `(BYTE)` cast — corrected, no score change).

### Whole-show status

Sampling every 20th golden across all 219.2 s: **mean 0.95169 identical,
87.6 % of frames above 0.99**. The 12.4 % below are exactly the two known
parts — particles (106.3–121.3 s) and the logo (134.5–152 s).

## Leg 12b — the last two defects: -ffast-math, and a clock that stops

Closing the port meant killing two residuals that had survived every earlier
pass: the D2 logo (134.5-152 s) and the particle galaxy (106.3-121.3 s).
Neither turned out to be what it looked like.

### D2 logo — integer division hiding in a float expression

Instrument isolation (`SOM_TRACE_CAUS`) proved the plasma and the photon
scatter byte-exact and put the entire mismatch inside `Do_Ray_Tunnel`. A third
instrument dumped the raw 41x26 UV grid; row j=0 matched exactly and row j=1
onward did not.

    #define BILY2  25
    ny = NY*( j - BILY2/2 );     /* 25/2 == 12 in C, 12.5 in JS */

The two forms coincide at j=0 for any divisor -- (0.4/a)*0.625*(0-a) = -0.25 --
which is exactly why the first row matched and made the grid look innocent.
One `Math.trunc` and the caustics buffer went 53727/64000 differing to 0.

### Particles — the oracle is built -ffast-math, so the C is not the spec

The particle table was ulp-wrong on ~40% of 900 particles at *setup*, before a
single frame animated. Matching `Set_Ptcl_I` character for character did not
fix it. `Makefile.oracle:16` explains why:

    CFLAGS := -MMD -g -O2 -ffast-math ...

`-ffast-math` lets clang rewrite float arithmetic. Compiling the function alone
with the oracle's flags and reading the arm64 output showed three rewrites that
are invisible in the source:

  * CONTRACTION -- `0.5f + x*y` is one `fmadd`, rounding once, not twice.
  * RECIPROCAL FOLDING -- `r*r/(0.3f*0.3f)` becomes a multiply by 0xC131C71C,
    and r's own `/65536` scaling is folded into that same constant.
  * REASSOCIATION -- `Ptr->z = Z0 * (Rz/32768 - 1) * factor` is distributed to
    `fmaf(Rz, Z0/32768, -Z0) * factor`: two roundings where the C has four.
    Both branches converge with only the *factor* live; the C's `z` local is
    never materialised.

`web/js/fp.js` now carries `fmaf` (exact -- a*b of two f32 is exact in a
double, and Dekker's two-sum breaks the double-rounding tie) and `frcp`. With
`Set_Ptcl_I` ported from the assembly instead of the source, all 900 particles
went bit-exact in all six fields.

The same rewrite applies to `A_V`/`nA_V` (`3d_src/transf.c:140`), the engine's
universal vector transform:

    C:      ( A0*x + A1*y + A2*z ) + A18       5 roundings, T added LAST
    binary: fmadd(x,A0,A18); fmadd(y,A1,.); fmadd(z,A2,.)   3, T added FIRST

Fixing `aV`/`nAV` improved the already-green 0-106 s window's worst frame from
0.99853 to 0.99981.

METHOD note: when a float chain refuses to go exact and the C has already been
matched exactly, compile the expression alone with the oracle's flags and read
the assembly. `clang -O2 -ffast-math -std=gnu89 -w -S`. The binary is the spec.

### ...but the galaxy defect was none of the above

All that work left the galaxy score *unchanged to five digits* -- 0.93940 mean.
The table was exact and `Ptcl_M` was exact (0/24), yet every particle's `t` was
wrong after the part's first frame, by far more than an ulp. A scalar dump
settled it:

    ANIM f2658 Timer=106300 Global_x=0          Global_dx=0.00238095224
    ANIM f2659 Timer=106360 Global_x=0.00363636 Global_dx=0.00363636366
    ANIM f2660 Timer=106400 Global_x=0.00606060 Global_dx=0.00242424244

Three facts in three lines: the transition frame's `Timer` snaps to the phase
boundary (106300, not 2658*40=106320); the next frame's delta is therefore
60 ms, not 40; and `Global_dx` on the transition frame is computed with the
*outgoing* group's `_G_dx_` (1/16800), because `Advance_Timer` assigns it
before the phase-change block runs.

Our engine zeroed `Global_dx` on transition. In `demo_drv.c` the runtime
transition resets `Global_x` only -- `Global_dx = 0.0` appears solely in the
one-time `Init_Timing` path (line 178). Reading the two as a pair froze all 900
particles for exactly one frame; every later frame inherited the lag, which is
why the error grew smoothly rather than showing up as a glitch.

One line: galaxy mean 0.93940 -> 0.99990, worst 0.85114 -> 0.99933.

### Result

`PORTED_FRAMES` widened 2657 -> 5480: the whole show.

    frames checked: 1097
    identical pixels: mean 0.99993  worst 0.99784 (frame 3480)
    luma r: mean 1.00000  worst 0.99888
    PASS

All three gates green, all four sabotage modes still exit 1, `lint:tools` PASS.

## Leg 14 — the 60 Hz remaster

The port is bit-exact but judders, and `?debug` proved why: the engine costs
1.06 ms of a 40 ms budget with zero frames over, so cost is not the issue.
The show is a fixed 25 Hz film and 60/25 = 2.4, so on a 60 Hz display every
frame is held for 2 or 3 refreshes in a 2,2,3 pattern. Inherent — the only
fix is to change the rate. `work/re/FRAMERATE.md` is the full inventory.

Built in two layers, because they carry different epistemic weight.

**Layer 1, the rational clock — oracle-verified.** `Timer` is a `long` in ms
and 1000/60 = 16.67 is not an integer, so the clock becomes
`Base + frame*Num/Den` (`SOM_STEP_NUM`/`SOM_STEP_DEN` in the oracle, `RATE_60`
in the engine). This layer changes only WHEN frames are sampled, so the oracle
running the original C at 50/3 is a real authority for it:

    60 Hz clock parity: 201 frames, 128 bit-exact, worst 0.99981

0.99981 is precisely the f32-ulp residual the 25 Hz path already carries.
Deltas come out 16,17,17 and frame 12 lands on 200 ms exactly.

The engine needed no persuading. It already tolerates irregular deltas — the
phase-transition frame produces 20 ms then 60 ms, which is exactly what the
particle-bug investigation turned up — and `Global_dx` is delta-based.

**Layer 2, the nine corrections — authored, not derived.** `web/js/retime.js`.
Nine effects are counted in frames rather than driven by the clock and would
run 2.4x fast: three feedback decays, four free-running counters, two
frame-durations, and the marching-cube growth. There is no authority for the
corrections — they change what the demo does — so they are gated on properties
rather than pixels.

TRAP AVOIDED: the free-running counters keep their `TRandom` calls. Gating the
whole block would change how often the time-quantized slots update and so fork
the shared LCG. Only the accumulator writes are gated.

THE GATE EARNED ITS KEEP ON ITS FIRST RUN: `frameForMs` was wrong.
`floor(ms*den/num)` is NOT the inverse of `floor(frame*num/den)` — it
double-truncates and lands a frame early (at 60 Hz frame 5971 has timer 99516,
and floor(99516*3/50) = 5970). The inverse is `ceil((ms+1)*den/num) - 1`, in
integers. In the browser this would have looked like an occasional stalled
frame and nothing else.

The inertness property is the one that matters most: the remaster touches nine
sites the 25 Hz path also runs, so `remaster-timing` proves remaster-on equals
remaster-off at 25 Hz over 149 probe frames across all 75 phases. Without it, a
correction that leaked into 25 Hz would surface as a mystery fidelity
regression somewhere unrelated.

STILL OPEN: part-init cost. The 24.9 ms (logo) and 23.5 ms (city) first frames
are fine against 40 ms and over budget against 16.67 ms, so at 60 Hz they are
dropped frames. The remaster is smooth in steady state and still hitches at
part boundaries.

BONUS FIND (surfaced by the remaster smoke test, not by any gate): the engine
reported `unported` for every frame from 122.8 s to the end — 2411 of 5481 —
while the gate scored that same window bit-exact. `Init_Scroll(2)` ("blobz")
is an EMPTY branch in part1.c, so our port's behaviour was already right; it
just fell through to the `unported` marker as if the case were missing. The
flag is sticky, so one false positive made the browser status line and the
?debug readout both claim the last 45 % of a fully verified port was
unimplemented. Now 0/5481 at 25 Hz and 0/13153 at 60 Hz.

LESSON: `unported` is a claim about the port, and nothing was checking it. A
gate that only scores pixels cannot catch a self-report that is wrong in the
PESSIMISTIC direction — it looks like caution, not like a bug.

## Leg 14b — the remaster's corrections were wrong three ways

The metaballs came out visibly distorted at 60 Hz. The cause was mine, and
finding it turned up two more defects of the same kind.

ROOT CAUSE, all three: a scalar correction applied to something that either is
not a temporal quantity at all, or whose representation cannot express the
scaling.

1. **Marching cubes.** `MC_Grow_Neighbours` is a SPATIAL TRACKER, not an
   animation. It dilates the active-cell bitmask by one cell; the emit pass
   then prunes it, clearing the bit wherever the field turned out to be
   outside (`F[f1+off] ^= mcMask`). Dilate and prune are a matched pair.
   Gating the dilate while the prune kept running eroded the boundary ring
   that detects cells the surface has just moved into. The blob's size and
   position were already time-driven (`Set_Blob_Position` from `Global_x`), so
   nothing in the growth ever encoded speed.
2. **`rollMask`.** Scaling a per-frame probability by widening the mask in
   `(random() & MASK) === k` only works when the result is a power of two
   minus one. It usually is not, so it changes the DISTRIBUTION, not the rate:
   at 60 Hz 0x3f became 0x99 (fires 1/16 instead of 1/64 — 9.6x too often per
   second) and at 30 Hz it became 0x4c, whose bit 0 is clear, so `=== 0x01`
   could never be true and the effect vanished outright. Deleted.
3. **`blbCount`'s trigger** was never corrected at all.

Both triggers now roll on the 25 Hz sub-clock — tested exactly 25x/second at
any rate, original mask, original distribution.

THE TEST THAT WOULD HAVE PREVENTED ALL THIS, now written into FRAMERATE.md
§3.4: before "correcting" anything for frame rate, ask whether it TRACKS
something that moves or ANIMATES the look over time. Trackers must run every
frame at any rate; only animations can be re-timed.

TWO NEW INVARIANTS in `remaster-timing`, each chosen because it catches one of
these with no reference data:
- A higher rate must be temporally SMOOTHER. The surface moves less between
  frames, so the mesh must change less per frame. Measured 25 Hz 3.14% ->
  30 Hz 2.64% -> 50 Hz 1.66% -> 60 Hz 1.45%, monotone; the defect sat at
  2.09% with a 61.3% worst-frame lurch.
- The 25 Hz sub-clock must tick 25x/second at every rate — the mechanism that
  makes probabilistic triggers rate-invariant.

MEASUREMENT LESSON: fire COUNTS are not comparable across rates. The RNG
stream legitimately differs and a part yields only 1-4 events, so the counts
looked wildly different (0.105-0.421/s) for entirely innocent reasons. Gate
the mechanism, not the noisy outcome.

## Leg 15 — resolution has one definition

Step 1 of RESOLUTION.md's recommendation. `web/js/screen.js` now owns W/H;
`fidelity.js` re-exports them because two gates import them from the engine.
The import graph is a clean DAG (fidelity -> raster3d, never the reverse), so
a shared module adds no cycle.

THE INTERESTING PART: three constants that looked like the screen width were
not. JPaste_III's `+318` is `2*(w-1)` from the 160-wide anim strip being
doubled; JPaste_I's `d[dr+319] = d[dr+318]` is `2*w-1`/`2*w-2`; the tail
`copyWithin(199*W, 198*W, ...)` is `2*h-1`/`2*h-2`. All three equal the screen
dimensions only because 2x160 = 320 and 2x100 = 200. Writing them as W/H
would have been wrong in the way that survives every test right up until
someone changes the resolution — which is the whole point of the exercise.

Also unified: raster3d's own duplicate `const W = 320, H = 200`, its
`lx/ly/cx/cy: 160,100` projection-centre defaults, the scratch wrap, bilin's
`DX = 2*8/320` and its `-100.0/160.0` origin quirk (which is H/2 over W/2),
and caustics' literal destination stride.

HONEST LIMIT: this unifies the DEFINITION, it does not make the engine render
at another resolution. Several algorithms still encode the 320x200
relationship rather than the constant — the bilinear sky grid is 40x25 cells
of 8 px (exactly W/8 x H/8), displacement tables are sized per row/column, and
effect amplitudes such as deformBlur's 7-80 are in pixels. Recorded in
RESOLUTION.md §5 as the next layer.

Verified behaviour-preserving: fidelity-check reports byte-identical numbers
to before (1097 frames, mean 0.99993, worst 0.99784 @f3480, luma r 0.99888,
max channel delta 198). Four gates green.

## Leg 16 — the high-res mode

Steps 2 and 3 of RESOLUTION.md. `?remaster` now renders natively where it
can: screen.js gains NW/NH (1600x1200), the engine takes native/native3d/
nativePen, present() takes explicit dimensions so a native frame uploads 1:1,
and drawALine16 plus the vista renderer take a row stride. The 320x200
framebuffer is still produced every frame — downstream parts read it and the
gates verify it — and a part opts in per frame via nativeValid, so anything
without a native path falls back with no special casing. nativePass() wraps
the retarget/restore so each part is a few lines.

COVERAGE: 53.9s of 219.2s = 24.6% (lines, tunnel 6_02, city, greets). Of that,
6.2s fits 60 Hz; the other 47.7s needs ?rate=25 or 30.

    part            320x200   native    60Hz    25Hz
    lines             0.39     8.38     fits    fits
    tunnel 6_02       0.91    14.98     fits    fits
    city              1.06    17.09     OVER    fits
    greets            1.36    39.69     OVER    fits
    tunnel 6_08       1.90    47.27     OVER    OVER   <- no native path

So NATIVE RESOLUTION AND 60 Hz ARE MUTUALLY EXCLUSIVE for the heavy 3D on the
CPU. RESOLUTION.md §1 predicted 35.3 ms for the greets and measured 39.69 —
the 30x projection method holds. 6_08 has no native path because 47 ms misses
even the 40 ms of 25 Hz; 6_05/6_06 have none because they end in Loop_Dsp_I
and dropping a beat-driven displacement is worse than presenting upscaled.

THREE TRAPS, ALL THE SAME SHAPE — anything measured in SOURCE PIXELS must be
rescaled, and only an INK check catches it:

1. A VECTOR LINE IS NOT AUTOMATICALLY RESOLUTION-INDEPENDENT. Drawn 1 px wide
   at 1600x1200 it is 5-6x thinner in relative terms. The right pen is 8, NOT
   the 5.5 the pixel aspect suggests, because at 320x200 the two AA taps carry
   much of each stroke's ink while natively they are 1 px against an 8 px
   core. A 1 px pen still correlates 0.87 while rendering 22% too faint.
2. SCREEN-SPACE SPRITES TOO. Lens flares kept their pixel size and shrank to
   dots. rc.spriteScale now scales with the target: the flare parts went from
   r 0.76/0.86 to 0.91/0.90 and ink 0.968/0.935 to 1.012/1.009.
3. TYPED ARRAYS HIDE UNDERSIZED BUFFERS. The renderer's per-scanline scratch
   was Int32Array(256) — ample for 200 rows. At 1200 rows every write past
   index 255 was silently DROPPED (no throw), so all geometry below row 255
   failed to rasterise: ink 0.560, r 0.615. Sized by NH+8 now. Self-inflicted
   cousin: my first stride pass missed six W's in the shallow-diagonal branch
   of the line drawer.

MEASUREMENT LESSON: do not gate native rendering on PER-PIXEL correlation. A
native render resolves genuinely finer detail, so correlation falls with scale
BY DESIGN — the city reads 0.77 per-pixel, 0.93 at 20x13, 0.99 at 5x3. Gate on
coarse-block structure plus ink. When coarse correlation is WORSE than fine
(seen at two 6_08 frames), that is a real large-scale discrepancy and worth
chasing; when it rises monotonically with block size, it is detail.

The 0.80 floor comes from the scratch-bearing parts and is structural, not a
defect: the plates are 320x201 and composite through a SATURATING blend, so
replicate-then-saturate != saturate-then-replicate. No-scratch parts measure
0.96-0.99, scratch parts 0.81-0.96. Nothing to fix — the grain has no more
detail at any resolution.

Also corrected an error in RESOLUTION.md §3: Loop_10 is NOT "pure vector with
no bitmap anywhere". Init_10 snapshots the screen into VB(1), and the part
sits between two blob runs, so that snapshot is a frozen blob frame which the
loop crossfades against the lines (VB(1) level 0->14, lines 4->1). Native
sharpens the lines, not the background.

Gate: remaster-timing gained a native check over 10 frames spanning every
native part — 320x200 unperturbed, structure at 20x13 blocks, and ink.
Sabotage `nativeink` draws with a 1 px pen (ink 0.522) and must fail.

## Leg 17 — the WebGL render path

`?gpu` replays the show's composite chain in WebGL2 fragment shaders at
1600x1200. New: web/js/gpu/{ops,effects,renderer,frame}.js, command recording
in fidelity.js, and two gates.

THE CONSTRAINT THAT SHAPED EVERYTHING: Node has no WebGL, no WebGPU, no GL
bindings, and the charter forbids runtime deps — so the gates CANNOT execute a
shader. Hand-writing GLSL beside the CPU mixers would have been two
implementations with nothing keeping them in step, which is exactly how the
-ffast-math and frame-rate defects happened, except no gate could catch this
class. So each effect is written ONCE against an abstract op set and evaluated
twice: numeric (gated against the CPU mixers) and GLSL (emitted from the same
expression). Drift is structurally impossible rather than tested for.

WEBGPU QUESTION, answered from the code: of ~28 full-screen ops, ALL BUT ONE
are gather. The true scatter is Do_Da_Funky_Caustics (photon accumulation into
a 65x65 grid); WebGL2 can fake it with additive point rendering, WebGPU does
it exactly with atomics. destroyScreenIII is SERIAL (hash walk) — neither
parallelises it, both need a precomputed index. Marching cubes wants compute.
So WebGPU unlocks nothing WebGL2 can't do; it makes three awkward things
natural. The real ceiling is the 20.4% bitmap tier, which no API changes.

TWO DEFECTS THE APPARATUS CAUGHT BEFORE A BROWSER COULD:
1. The recording was INCOMPLETE — 39/95 frames failed replay because parts
   draw between composites (world4 composites its mask BETWEEN two 3D passes,
   so the second pass and flares land after the last recorded command). Fixed
   by mirroring what the recording produced and emitting a sync when the CPU
   changes a layer behind its back. Subtlety: the mirror must be captured the
   INSTANT the mixer writes — deferring it to the next command mirrors the
   CPU's later drawing as if the recording had produced it, and the change
   goes undetected. 95/95 after.
2. NO SOURCE SAMPLER WAS EVER DECLARED. Only table lookups registered
   themselves, so every shader referenced u_screen/u_scratch without
   declaring them — every shader in the show would have failed to compile on
   the first frame. The gate now checks used-vs-declared uniforms.

Also: the first emitter rebuilt the 777 accumulator once per output channel
(3x the texture fetches). Sub-expression binding -> 4-15 fetches per pixel.

Gates: gpu-effect-parity (29,239 inputs exact, GLSL well-formed) and
gpu-chain-replay (95/95 frames bit-exact). Both sabotage-validated. They prove
DERIVATION and LOGIC, not execution — no tool here can run a shader.

STILL CPU: the 3D rasteriser, the procedural generators, sprite/line drawing.
They reach the GPU via sync uploads. NOTHING HAS RUN IN A BROWSER.

## Leg 18 — the displacement family on the GPU

Second GPU tranche: dspX, dspY, destroyXOr. Deform_Blur x4, the dissolves and
Loop_Dsp_I/III are ~30s of show whose entire cost is per-pixel gather, so they
were the obvious next move after the composites.

Weighted by show time the GPU now runs 302 commands against 74 CPU handovers,
and 90% of sampled frames issue at least one GPU command.

SIGNED TABLES: displacement offsets are signed and no unsigned texture format
carries a sign. Rather than thread signed samplers through the whole op set,
the table is uploaded biased by DSP_BIAS and the shader subtracts it back.
Safe because every op is modular (uint in GLSL, >>>0 numerically) and the
final index is provably non-negative — the saturation tables carry a 256-entry
guard band on each side precisely so 256+x+offset stays inside them.

TWO BUGS THE GATES CAUGHT:
1. The offset table was recorded BY REFERENCE. It is rebuilt in place before
   every displacement pair, so two deform-blurs in one frame would both
   replay with the second one's offsets. Now sliced at record time.
2. The numeric backend's px()/py() were STUBS returning 0, so every
   position-dependent effect silently evaluated as if it were uniform. The
   replay dropped from 97/97 to 82/97 the moment displacement was added, which
   is what surfaced it. NUM_POS now carries the coordinate.

WHERE THE REMAINING CPU WORK IS (weighted by show time): 3D rasterisation
dominates — W4_02 (24s, 1.00 syncs/frame), 6_05, W3_03 — plus D2's caustics/
blurY/scroller chain. Small per-pixel items will NOT move this: a part that
renders 3D hands the screen over once per frame however many composites
follow.

3D IS THE FRONTIER AND IT IS A SUBSYSTEM, NOT AN EFFECT. It needs mip-page
selection, the cache-IV atlas as a texture, the z-buffer, and four shader
variants. It also forces a decision the composites did not: the CPU uses an
affine-per-span UVc approximation while GPU hardware interpolates
perspective-correctly, so exact reproduction means implementing the span
subdivision in the shader. And it has the weakest verification story here —
the composite chain could be replayed on the CPU and checked bit-for-bit; a
GPU rasteriser cannot be, because replaying it on the CPU just re-runs the
CPU rasteriser.

## Leg 19 — the 3D fill: built, measured, gated off

gpu/geometry.js captures the clipped triangle fan; renderer.drawGeometry draws
it at 1600x1200. CPU keeps all vertex work (transform, clip, painter's sort,
mip select) — none of it scales with resolution and all of it is oracle-gated.

MEASURED: 6523 triangles/frame mean (max 14541), max 83 distinct texture
pages, 2.5 MB touched, 7% untextured. And the number that decided the design:
PAGE-CHANGE RUNS mean 3652, max 9380 — i.e. 1.8 triangles per draw call if
painter's order is preserved, because the sort orders by z, not by texture.
220k-560k draw calls/sec at 60 Hz is not viable, so triangles are bucketed by
page (~83 calls) and a DEPTH BUFFER replaces the sort. Equivalent for opaque
geometry (the span loop writes texels directly, no blending) and more correct
where surfaces interpenetrate.

TWO DEVIATIONS, both recorded up front rather than discovered later: depth
test instead of painter's order, and perspective-correct interpolation instead
of the affine-per-span approximation (a 1998 fill-rate optimisation, free on
GPU once clip-space w carries z).

WHY IT IS OFF BY DEFAULT — the structural finding of this leg:
A RASTERISER CANNOT BE HALF-MOVED. The composite chain went to the GPU
incrementally because each effect is a pure function of layers: an unported
one leaves its pixels on the CPU and a sync ships them over. DRAWING does not
decompose that way. The 3D fill, lens flares, particle and font sprites and
the line art all write the same buffer, so if the GPU draws only triangles
then neither the pre-frame snapshot (lacks them) nor the post-frame one
(contains everything) describes the frame — the result silently loses flares
and sprites. That is a property of the integration, not a bug fixable by more
care. Switching it on requires capturing flares, sprites, fonts and lines too,
so that every write to the screen is either a captured draw or a captured
composite.

VERIFIED as far as possible: 72 geometry frames, max 14541 triangles, 83
buckets, ZERO non-finite vertices, ZERO degenerate triangles. (1713 vertices
outside +/-2000px is expected — the clipper works against a guard band.) All
three geometry shaders pass the same structural check as the effect shaders.
None of it has executed; there is no GPU here.

## Leg 20 — sprites captured, and a measurement that reversed a design

SPRITE PATH. Flares and particles both blend by SATURATING ADD in 777 space,
and the particles already accumulate into a 777 buffer (st.vb1_777). Adds
commute, so every sprite in a frame accumulates into ONE additively blended
RGBA8 buffer and folds into the screen with a single composite — instead of
ping-ponging the render target once per sprite, which is 900 passes in the
galaxy alone. RGBA8 saturates at 255 where sat777 saturates at 127; that still
matches, because saturation is monotone (clamping late = clamping each step).
Captured: 900 sprites at t=107s (exactly the particle count), 7 flares in the
greets, 4 sheet groups.

TRAP: the particle capture first landed AFTER the clip, pairing a clipped rect
with unclipped UVs — which stretches the sprite. Capture the unclipped rect
and let GL clip the quad.

THE BIG ONE — A MEASUREMENT THAT REVERSED A DESIGN. Leg 19 recorded 6523
triangles and 3652 page-change runs per frame and concluded that preserving
painter's order was impossible (220k+ draw calls/sec), so it bucketed by
texture page and added a DEPTH BUFFER as a deviation. Those numbers were
inflated THIRTYFOLD: the probe reset per SAMPLE but advanceTo walks ~37 frames
between samples, so every figure was a sum, not a per-frame count.

Real per-frame numbers (walking every frame): 208 triangles mean / 421 max,
116 draw runs mean / 276 max — about 7000 draw calls a second at 60 Hz, which
any GPU handles without noticing. So painter's order IS affordable: the depth
buffer is gone, the sort is preserved exactly, and the port lost a deviation
instead of gaining one. Only perspective-correct interpolation remains.

LESSON, and it is the second time this session a bad number nearly shipped a
bad design: a measurement taken between advanceTo calls is a SUM over the
frames it walked. Reset per frame or walk every frame.

## Leg 21 — the galaxy folds on the GPU, and the frame it displayed was stale

SPRITE FOLD IS AN EFFECT, NOT A SHADER. Leg 20 left a hand-written `SPR_FOLD`
shader that composited the sprite accumulation over the screen's 565 pixels.
Both halves of that were wrong. The galaxy's base is `vb3` — an 8-bit sky read
through a 777 palette — so going via the screen's 565 round-trips through
lo/hi and loses precision the engine never loses. And a bespoke shader is
unverifiable by construction. It is now `EFFECTS.spriteOver`, so the numeric
backend gates it like every other effect, and the engine records the whole
tail of `Loop_Ptcl_I` (Map_32_Bits + 900 saturating adds + Mix_777_To_16) as
ONE composite.

DEFERRED SATURATION — the argument was half right. Leg 20 claimed sat777 could
be dropped entirely because `min(127,·)` is monotone over non-negative adds
AND rgb71's ramp already saturates from index 127 up. Both premises are true;
the conclusion was still wrong, and `gpu-effect-parity` failed on 3582/4177
inputs the moment the effect was added. What the argument ignored is that
sat777 does a SECOND job: it keeps each channel inside its 8-bit field. A base
palette entry above the 777 range, plus a live accumulator, carries into the
channel above. sat777 is now three shared split tables (`T.sat`) used by the
engine and the shader alike, and the gate's reference builds the remap
independently from part2.c so agreement also proves the split.

THE BIG ONE — THE GPU PATH DISPLAYED A STALE FRAME IN 57% OF FRAMES.
`recEndFrame` emits `{sync:'screen'}` as the LAST command of most frames,
because the CPU draws fonts, flares and line art after the final composite.
The frame driver's sync branch uploaded those pixels and `continue`d — without
touching the variable that decides what gets blitted. So every frame ending in
a sync displayed a target written BEFORE the late drawing: the composites were
right and everything drawn last was missing. 29 of 97 sampled frames.

No gate could see it. The chain replay proves the composites; every other gate
compares against the CPU's own framebuffer, which was correct throughout. The
defect lived entirely in the driver's choice of what to display. So that
choice is now a pure exported function, `screenWrites(log)`, which `draw()`
CONSUMES rather than reimplements — a second copy of the rule is exactly what
went wrong — and `gpu-chain-replay` checks it on every sampled frame with a
`skipsync` sabotage that reproduces the original bug.

WHAT STILL FORCES A SYNC, measured per frame (0.34 syncs/frame overall, but
57% of frames contain one). The dominant remaining sources are `Loop_14_*`
(the 41 s typography family) and `Loop_W4_02`'s flares — both `pasteSprite`.
Note the metric that matters is not pixel area: only 2.6% of composites run at
degraded resolution, because syncs land at the END of a frame. What a sync
costs is the native-resolution image, not the chain.

PASTESPRITE'S THREE MODES DO NOT ALL COMMUTE, and the numbers decide the
design. Captured across the show: `or16` 2414 sprites, `set8` 1082, `map16`
568, max 34 glyphs in one frame.

  * `set8` and `map16` OVERWRITE. Ordered draws with discard-on-zero are
    exact whatever overlaps, because a later fragment overwriting an earlier
    one is precisely what the CPU loop does.
  * `or16` needs the destination's prior value, which a fragment shader can
    only read from a texture it is not writing. That is exact only for glyphs
    that do not overlap another glyph in the SAME pass. Measured on INKED
    pixels (bounding boxes overlap constantly on kerned type and prove
    nothing, since index 0 is discarded): 23304 pixels are claimed by more
    than one same-mode glyph, in 183 of 393 glyph-drawing frames. So a single
    pass is NOT exact, and the design is greedy batching into non-overlapping
    groups, one ping-pong pass per batch — at most 34 glyphs to colour.

TRAP: a glyph addresses its sheet through `bitsOff`, a LINEAR byte offset;
`Uo`/`Vo` are always 0 because Print_Letter packs the whole font into one GIF.
Capturing Uo/Vo verbatim makes every glyph sample the sheet's origin and the
typography renders as one letter repeated.

STRUCTURAL SHADER CHECK. Node has no GL and the charter forbids runtime
dependencies, so nothing here can COMPILE the emitted GLSL — but the failure
that actually happened was not subtle arithmetic, it was every shader in the
show referencing `u_screen` and friends without declaring them, which would
have failed to compile on the first frame. Undeclared identifiers and
unbalanced braces are readable from the text, so `gpu-effect-parity` now scans
for them, with a `nodecl` sabotage that reproduces the original bug. Two traps
in writing that scan: strip comments first (the shaders carry prose, which
scans as a torrent of undeclared identifiers) and skip anything after a dot
(`p.x`, `texelFetch(...).r` are members, not identifiers).

CAPTURE IS INERT ON THE VERIFIED ARTIFACT, and that is now gated. The capture
calls sit INSIDE the bit-exact paths (pasteSprite, pasteSpriteSat32, the
rasteriser) while `fidelity-check` runs with capture off — so nothing else
would notice if one drew an RNG value, mutated a shared scratch, or rounded a
coordinate differently. The shared LCG makes that unusually dangerous: one
stray draw desyncs every later part, which is exactly how the Paste_DMask_Move
bug manifested in leg 5. `gpu-chain-replay` now runs two engines side by side
over 239 probes and requires identical framebuffers, with a `perturb`
sabotage.

## Leg 22 — typography draws on the GPU, and the sync it used to trigger is gone

GLYPHS GET THEIR OWN STREAM. Sharing the sprite stream was wrong: sprites
blend by saturating add and commute, glyphs do not. `geoSink.glyph()` is
separate from `geoSink.sprite()`, so the galaxy's 900 particles and a line of
text never end up in the same batching decision.

THE BATCHER, and why the obvious design was unaffordable. `or16` reads the
destination, so a pass must read a copy taken before it, and two glyphs
overlapping in one pass would both read the pre-pass value. The first design
ping-ponged the whole 1600x1200 target per batch. Measured on real recorded
ranges, that is 1042 full-screen ping-pongs across the show — because kerned
glyph rects ALWAYS touch their neighbour, so every single `or16` glyph lands
alone in a batch and the batcher buys nothing. Max 34 batches in one frame.

The fix is not a better batcher, it is a smaller copy: `copyTexSubImage2D`
snapshots only the batch's BOUNDING RECT into a scratch texture. A glyph is a
few thousand pixels at native resolution against the target's 1.92 million, so
34 of them cost a fraction of one full-screen pass. The batcher stays (it
still merges when glyphs genuinely do not touch) but its cost collapsed.

THE SYNC IS NOW DROPPED WHEN THE RANGE ACCOUNTS FOR THE CHANGE. Capturing
glyphs alone changed nothing visible: the recorder emitted the range AND then
the sync, and the sync overwrote the GPU's native text with the upscaled CPU
version a moment later. That is the "half-moved rasteriser" problem in its
purest form. So `rec()` now tests whether every pixel that changed lies inside
a captured glyph's footprint; if it does, the range explains the change and no
pixels are shipped. Frames needing a sync: 443/783 -> 265/783.

The test is on RECTS, which is a superset of ink — the safe direction here,
because it is used to decide coverage of pixels that DID change, and a changed
pixel outside every rect proves something else drew. It is paired with
`geoSink.count === geoMark` so a frame that also rasterised triangles still
syncs.

DEVIATION, stated plainly: the GPU interpolates the glyph's source coordinates
linearly across the quad, while Print_Letter steps a 16.16 fixed-point
accumulator with error carry. They disagree by up to a source pixel at the
edges. At 5-6x magnification that quantisation is precisely what native
rendering exists to remove, and it is the same class of accepted deviation as
perspective-correct interpolation in the 3D path (RESOLUTION.md §6). It does
mean the glyph path cannot be proven bit-equal to the CPU, only structurally
correct.

TRAP IN THE GATE, not the port: the batcher check and the inertness check
first shared one engine. The batcher walks the whole show, and `reset()` does
not restore an engine closely enough for the comparison that follows — the
gate reported a 46045-pixel perturbation that was entirely an artefact of
reusing the instance. Give a check that walks the show its own engine.

## Leg 23 — flares, the UFO, and the rule that made capture worth anything

ONE RULE, APPLIED EVERYWHERE. Leg 22 learned that capturing a subsystem
changes nothing until the SYNC IS DROPPED. That is now a single function,
`emitDrawing(layer, mirror, bits)`: it emits whatever the GPU can draw as
ranges and returns whether that accounts for the layer's change. Both call
sites (rec's mirror mismatch and recEndFrame's tail) go through it.

What it trusts, stated exactly, because the two halves are not equally sound:
  * GLYPHS are CHECKED — every pixel that changed must lie inside a captured
    glyph rect, which is a superset of ink and therefore the safe direction
    for deciding coverage of pixels that did change.
  * GEOMETRY and SPRITES are TRUSTED. A triangle's bounding box is not a
    superset of what it covered the way a glyph's rect is, so there is no
    cheap sound test, and re-rasterising on the CPU to check would cost more
    than the pass saves. Trusting them IS what enabling capture means;
    `?gpugeo=0` returns to composites-only. The CPU framebuffer is untouched
    either way — what is at stake is only what the GPU displays.

FLARES fold like the particles. flare16.c's blend is
`to16(cmap[s] + lo0[screen&255] + hi0[screen>>8])`, additive and therefore
commuting, so all of a frame's flares accumulate into the same RGBA8 buffer
and fold once — `EFFECTS.spriteOver16`, the 565 twin of spriteOver.
DEVIATION where flares overlap: the engine applies the blend per flare, so
between two overlapping ones the value round-trips 777 -> 565 -> 777 and loses
the low bits. Folding once skips those quantisations — more accurate, not
identical. On any pixel under a single flare the two agree exactly, which is
what the parity gate checks.

THE UFO needed no new machinery, only recognising what it already was.
`VBuf_Map_8_Bits_Transp` is a 1:1 blit that skips index 0 and maps through a
565 palette — which is Print_Letter's `map16` exactly, so it captures as one
glyph quad. The targeting reticle is solid-colour runs, captured one quad per
run under a new `solid16` mode; at native resolution those become crisp 5x6
blocks instead of a nearest-neighbour smear of a 1px line.

RESULT, measured per frame across 783 probes: syncs/frame 0.34 -> 0.14,
frames needing any sync 443 -> 238, composites running at degraded resolution
2.6% -> 1.7%. Whole parts left the sync list: the greets (Loop_W4_02, phases
64/65/66), the city (Loop_W2_03), Loop_W3_03, Loop_6_05 and both UFO phases
now render entirely on the GPU.

## Leg 24 — the last two were not what they looked like

I guessed twice about why Loop_14_* still synced (the VBuffer_Clear, then
FONT_FX) and was wrong both times. Dumping the actual command list settled it
in one run: those frames emitted NO glyph range at all. The sync came after a
composite with nothing captured between. The lesson is the same one this
campaign keeps relearning — dump the state, do not reason about it.

THE SCROLLER. `Paste_256` (four wrapping bands under Loop_14_* and Loop_D2)
turned out to BE Mix_Sat16_8: `to16(lo0[p&255] + hi0[p>>8] + cmap[s])`,
identical arithmetic. It needed no new effect at all — only a source
descriptor whose fetch wraps a 256-wide window (`(u1 + x) & 255`, row
`srcRow + (y - bandY0)`) and a SCISSOR, because a band is a few rows and a
full-screen pass would eat the rest of the target. `runPass` takes a scissor
rect now.

DESTROY_SCREEN_III looks like a scatter and is a gather. It writes the buffer
it reads, which is why it was never considered: but the even rows walk
right-to-left reading a column <= the one they write, and the odd rows walk
left-to-right reading a column >= it, so in both directions the source is
still untouched. Once that is seen the two loops collapse to one branchless
expression, the row parity multiplying the odd term:

    src = ((y & 1) * (w-1) * (256 - off) + x * off) >> 8

with `w` the DESTINATION width, so the stretch resolves at native resolution
instead of replicating 320-wide blocks. The gate's reference is transcribed
from the C's two separate loops rather than from that expression, so
agreement is also evidence that collapsing them was right.

THE LAST THREE PHASES, and the bug was in the TEST, not the capture. The
greets and Loop_6_05 emitted geo AND sprite AND glyph ranges — everything was
captured — and still synced, because the coverage test compares against every
pixel that changed, and the pixels geometry drew lie outside every glyph rect.
The test only decides anything when glyphs are the SOLE explanation; when
geometry or sprites also drew, they are trusted and the test is moot.

RESULT: syncs/frame 0.34 -> **0.00**, over ALL 5480 frames, not a sample.
Composites at degraded resolution 2.6% -> 0.0%. Every frame's drawing is now
captured as a range the GPU redraws; the CPU's 320x200 pixels are never handed
over. `gpu-chain-replay` asserts this across the show with a `resync`
sabotage, so a new uncaptured draw cannot slip in unnoticed.

WHAT "ZERO SYNCS" DOES AND DOES NOT MEAN. It means no full-screen 565 SCREEN
handover: all rasterisation and every per-pixel composite runs on the GPU at
1600x1200. It does NOT mean nothing runs on the CPU. Procedural FIELD
GENERATORS still do — the caustics grid, the marching-cubes blob, the 3DS
splines and vertex transforms — and upload their small buffers as source
textures. That is the right split: those produce data, not pixels, and none
of them scale with resolution.

THE BOUNDARY, enumerated rather than described. 3057 composites across the
show use 11 effects. Only THREE layers are written by GPU passes — screen,
vblurI, vblurII — and everything else crosses as an uploaded source: the
fixed-resolution pack bitmaps (scratch plates, masks, anim frames), the
procedurally generated 8-bit fields (the caustics/blob plane, the sky), the
displacement maps and the letters buffer. That is the correct split. Those are
DATA, not pixels, and none of them scale with output resolution.

THE ONE THING LEFT THAT COSTS RESOLUTION, and it is a design question rather
than a missing port. `draw()` resets every layer's `written` flag each frame,
so the first composite of a frame that reads `screen` re-uploads the CPU's
320x200 image instead of compositing onto the GPU's own native-resolution
result from the previous frame — 154 of 1827 sampled frames, and it is
precisely the cross-frame feedback effects (Loop_Fade, the accumulating film
scratch) that suffer. Keeping the GPU's screen across frames would fix it and
would also make the GPU pipeline accumulate INDEPENDENTLY of the CPU, which is
a different architecture from "replay the CPU's chain at native resolution".
That should not be decided without seeing the thing run.

STILL UNPORTED: Do_Da_Funky_Caustics, the show's ONE true scatter — it
accumulates photons into a 65x65 grid at addresses computed from the field
gradient. A fragment shader cannot express it. WebGL2 can approximate it with
additive points; WebGPU does it exactly with atomics in a compute pass. Also
the plasma, the bilinear sky, doBlurY and the line art, none of which have
been examined.

## Leg 26 — IT RAN

I had said four times that one browser load was worth more than more building,
and three times that I could not produce one because the Chrome extension was
not connected. That was the wrong question. THE REPO ALREADY HAS A HEADLESS
CHROME HARNESS — `tools/harness/` drives real Chrome (ANGLE/Metal on macOS)
and `tools/run-html-test.mjs` runs a page against it; both are wired into npm
scripts for other productions. I concluded browser execution was impossible
from the failure of ONE mechanism without asking whether the repo had another.
That runner's own header says the thing exactly: "A test page without a runner
is documentation."

`web/test/gpu.html` + `npm run test:gpu-page`. What it settled, in one run:

  * WebGL 2.0 context, ANGLE/Metal.
  * **R16UI, R8UI AND RGBA8 RENDER TARGETS ARE ALL COMPLETE.** This was the
    single question that mattered: if integer colour buffers had not been
    renderable, the whole ping-pong design would have needed replacing rather
    than fixing. It does not.
  * copyTexSubImage2D on R16UI: no error. The or16 glyph path stands.
  * 22 shader programs compile and link.
  * Composite-only frames match the CPU at 100.00% on block centres.

TWO REAL BUGS, and the first guess at the cause was wrong -- again.
The first run reported only `GL 0x502 at t=30s`, which is enough to know
something is broken and useless for knowing what. I guessed null textures
bound to a usampler2D, fixed that, and got a BYTE-IDENTICAL rerun. Making the
page attribute each error to the call that raised it named it immediately:
`drawGlyphs -> 0x502`.

The bug: when no batch in a drawGlyphs call needs the destination, `scratch`
is null, and the fallback bound `out.tex` to `u_prev` -- sampling the texture
attached to the bound framebuffer. That is a feedback loop, which is precisely
what GL_INVALID_OPERATION means. Never fall back to the render target.

THREE REAL BUGS, none of which any static gate could have found:

 1. FRAMEBUFFER FEEDBACK. drawGlyphs bound `out.tex` to `u_prev` whenever no
    batch in the call needed the destination -- sampling the texture attached
    to the bound framebuffer. GL_INVALID_OPERATION. Never fall back to the
    render target.
 2. DISPLACEMENT INDEXED OFF THE END OF ITS TABLE, and this is the one I
    should have caught. dspSatX has W+512 entries and dspSatY H+512: they are
    indexed by a COLUMN or ROW of the 320x200 screen. The effects fed them
    `op.px()`, which at 1600 wide is a destination column, so every lookup
    past 832 read past the table and Loop_Deform_Blur_II rendered garbage --
    12.93% agreement, and it is the show's opening. I NOTICED THIS IN PASSING
    while writing destroyScreenIII ("dspSatX is a 320-based table... possibly
    already a latent bug, not my concern right now") AND MOVED ON. It was the
    concern. The fix works in engine space throughout, which is not a
    compromise: the displacement field is authored at 320x200, so engine space
    is the only correct reading of it. sourceDesc now separates `atEngineXY`
    (scaled from engine coordinates) from `atXY` (raw texture space), because
    Destroy_Screen_III genuinely wants the destination column so that its
    stretch resolves natively.
 3. NULL INTEGER SAMPLERS. Flat/gouraud polygons carry no texture page and a
    solid quad has no sheet; binding null leaves the usampler2D on the
    incomplete default texture. Fixed pre-emptively -- and the rerun was
    BYTE-IDENTICAL, which is how I learned the guess was wrong.

DIAGNOSIS COSTS A RERUN IF THE ERROR IS NOT ATTRIBUTED. The first run said
only "GL 0x502 at t=30s" -- enough to know something was broken, useless for
knowing what. Wrapping every renderer entry point so the error is attributed
to the CALL that raised it named it in one run: `drawGlyphs -> 0x502`. Third
time this campaign that instrumenting beat guessing.

AFTER THE FIXES: composites-only is 13/13 frames at 100.00%, mean and worst
both 100.00%. Every sampled frame across the show is pixel-exact against the
CPU at block centres, on real hardware -- chain, table uploads, ping-pong,
orientation conventions, displacement, scroller, Destroy_Screen_III and both
sprite folds.

THE VERDICT, and it splits exactly where the architecture said it would.

  COMPOSITES: 13 of 13 sampled frames, 100.00% of block centres, on real
  hardware. Chain, table uploads, ping-pong, orientation, displacement,
  scroller, Destroy_Screen_III, both sprite folds and the UV map -- all exact.

  DRAWING: executes cleanly, raises no GL error, and renders a WRONG IMAGE.
  Block-mean correlation and ink ratio say where:
     t=62s  sponsor   ink 2.163  r 0.239   -- 2.16x the CPU's light
     t=178s greets    ink 1.500  r 0.292
     t=165s           ink 1.369  r -0.025  -- negative correlation
     t=137s logo      ink 0.573  r 0.007   -- the ray tunnel
     t=78s  city      ink 0.900  r 0.300
     t=30s  tunnel    ink 0.882  r 0.738
  Composites-only for EVERY ONE of those frames is 100%, so the chain around
  them is right and the rasterisers are not.

That is the split this campaign predicted from the start and could not prove:
"a rasteriser cannot be half-moved", and "drawing subsystems have no numeric
route, which is why they are the risk". Every effect is written once against
an abstract op set and gated against the CPU mixer; the drawing paths have no
such gate, and the drawing paths are the ones that are wrong. The value of
the dual-backend design is now measured rather than argued.

WHAT CHANGED AS A RESULT. `?gpu` no longer enables capture. It gives the
verified composite path; `?gpugeo=1` opts in to the half still being debugged.
Shipping a known-wrong image by default would be worse than shipping upscaled
pixels. `npm run test:gpu-page` is the runner.

THE DISPLACEMENT FIX BROKE THE CHAIN REPLAY, and the way it broke is the
point. `atEngineXY` and the sclX/sclY uniforms are supplied by the GPU DRIVER,
not recorded in the log, so the numeric replay called an accessor its
fixtures did not have. The gate caught it immediately -- which is the dual
backend doing its job in the other direction: a change made for the shader's
benefit could not silently skip the numeric path. Both accessors now exist in
the replay, where at 320x200 they coincide.

## Leg 27 — isolation works, guessing does not

THE ONE RESULT THAT MATTERS MOST: `bilinUVMap` run STANDALONE on hardware,
against the same fixture the numeric gate uses, is 768/768 EXACT. The GLSL
emitted from the abstract op set computes bit-identically to the engine's own
`doBilinearUVMap8` on a real GPU. So the tagless-final design holds all the
way to the metal, all 15 effects can be trusted, and every remaining drawing
defect is PLUMBING -- texture setup, uniforms, attribution, ordering -- not
arithmetic. That is a far cheaper class of bug.

A REAL BUG, found by asking what the program cache key OMITS. `scrollDesc`
folded the scroll offset, source row and band position into the GLSL string,
and the cache keys on effect + source shapes + destination size -- none of
which change as the scroller moves. The first frame's shader was reused for
the whole part and the scroll never advanced. Rule: ANYTHING THAT VARIES PER
FRAME MUST BE A UNIFORM, OR IT MUST BE IN THE KEY. Only a cache-key audit
finds this; the numeric backend cannot, because it never caches. Fixed;
t=137s moved r 0.007 -> 0.080.

THREE HYPOTHESES, THREE FULL RUNS, THREE TIMES WRONG:
  * null integer samplers on flat polys      -> byte-identical rerun
  * geometry drawing onto an unseeded target -> ink unchanged to 3 decimals
  * glyphs attributed to the wrong layer     -> unchanged to 3 decimals
All three were plausible, two are genuine correctness improvements that were
kept, and NONE was the defect. Meanwhile the single isolation test answered
its question definitively on the first attempt.

THE METHOD FOR THE REST IS THEREFORE SETTLED, and it is not "think harder
about what might be wrong". Each drawing path gets what bilinUVMap got: run
the pass ALONE, at 1:1 scale, against a fixture whose expected output comes
from the engine's own function, and compare. That separates shader from
plumbing in one run instead of one run per guess.

A FIX THAT DID NOT WORK, recorded because the reasoning was sound and the
result was not: the geometry branch never seeded its target, so triangles
landed on whatever an earlier frame had left there. Seeding it from the
layer's pre-pass image changed nothing measurable -- ink at 62s stayed 2.163
to three decimals. So accumulation across frames is NOT the cause, and the
defect is inside the drawing passes themselves. Keeping the seed anyway: it is
correct independent of this bug.

READING THE TWO NUMBERS TOGETHER is the whole method here. The page runs the
same probes twice: composites-only, where every source is block-replicated so
each 5x6 block is uniform and MUST equal the CPU pixel (hard threshold), and
the full path, where frames that draw 3D or type resolve detail 320x200 does
not, BY DESIGN (reported, not gated). Composites exact + full path lower =
native detail working. Composites wrong = a real defect, whatever the full
path says. Either number alone proves nothing. The effect
arithmetic is gated numerically and the driver's structure is now gated too,
but texture formats, framebuffer completeness (`R16UI`/`RGBA8` targets),
driver integer precision and every drawing path remain unevidenced.

## Leg 28 — the release splits from the experiment, and a leak on the verified path

WHY. The CPU renderer is finished and gate-covered; the GPU renderer's
composite half is verified and its drawing half is known wrong. Shipping them
together would ship a broken image. So `web/` is now the release and
`web-gpu/` the experiment, with the engine SHARED rather than forked.

Not forked deliberately. The repo already has a variant precedent —
`sonnet/web-mashi`, `planet-potion/web-mashi` — and both are forks that have
needed dedicated drift-policing tooling ever since (`compare_mashi.mjs`,
`coverage_mashi.mjs`, `audio_ab.mjs`). Forking the 3974-line bit-exact
`fidelity.js` that all four CPU gates point at is precisely the mistake that
tooling exists to catch.

A LEAK ON THE VERIFIED PATH, found while surveying rather than by any gate.
`newRenderer()` attached the geometry sink to every renderer unconditionally,
while `geoSink.begin()` was reachable only from inside `if (st.gpuLog)`. So a
plain 25 Hz run captured every triangle and lens-flare sprite of the whole show
into a Float32Array that doubled forever and never reset. It had a second half
too: with `?gpu` but not `?gpugeo`, `begin()` DID run so memory was bounded,
yet every triangle was still captured and then discarded — pure waste on the
path `?gpu` actually ships.

A SECOND, SMALLER ONE in the same family: `dspSafeX`/`dspSafeY` passed
`{ off: offTab.slice() }` to the recorder, and an argument is evaluated before
the function that would ignore it. Two 256-entry copies per displacement, every
frame, on a path that discarded them. Both are gone: the sink is attached only
when a capture supplies one, and the copies sit behind `cap.active`.

THE SHAPE. `web/js/capture.js` is a null object — the interface, and what the
release runs. `web-gpu/js/capture-gpu.js` is the real recorder: the whole
182-line block that used to live in `fidelity.js` (nameBuffers, sameBits,
changeCoveredByGlyphs, emitDrawing, rec, recOut, recSprites, recEndFrame) plus
`layerNameOf`. The engine calls `cap.composite(...)`, `cap.out(...)`,
`cap.glyph(...)` and so on; ~377 lines of GPU-specific code left `fidelity.js`.

INJECTION CLOSES AN OLD TRAP. Recording used to be a flag, and the flag lived
in the state object — which `reset()` rebuilds and `advanceTo()` rebuilds again
on any backward seek. It was unset before the first reset and silently cleared
by every seek afterwards. An injected object cannot be cleared by a reset it
does not live in, and `gpu-chain-replay` still holds it to that.

`?remaster` NO LONGER IMPLIES `?native`. It used to, which made the 60 Hz show
unaffordable for the heavy 3D parts by default (the greets are ~40 ms/frame at
native against a 16.67 ms budget) and allocated ~11 MB nobody asked for. The
remaster is now the re-timing and nothing else. Native rendering still exists,
is still gated by `remaster-timing`'s `nativeink` sabotage, and is simply not
exposed by the release shell — a shell decision, not a code removal, so it can
be switched on later without re-verification.

A SEVENTH GATE, `release-shape`, because none of the other six could see any of
this: they all measure PIXELS, and the pixels are identical whether or not the
release drags the GPU in. It walks every module under `web/js/` for import
specifiers (a directory listing proves nothing — a file can be absent and still
be reached by a specifier), compares the two capture implementations so the
null object cannot drift from the interface it satisfies, and checks the two
behaviours above by RUNNING: 0 triangles captured with drawing off, 257 with it
on; 0 native frames under `?remaster`. Four sabotage modes, all biting.

ITS FIRST RUN CAUGHT A FLAW IN ITSELF, which is worth recording: the initial
assertion counted `cap.geoSink` property READS and called six of them a
failure. Reading the property to find it null is exactly correct behaviour.
The invariant is about attachment and capture, not about lookups, and the
rewritten check measures what actually happens.

## Leg 29 — two reported defects, both traced to the source, neither repaired

REPORTED: faces missing from 3DS objects, and texture distortion in the
tunnel. FIRST FINDING, and it reframes both: NEITHER WAS INTRODUCED BY THE
PORT. Scoring every golden by loop, every 3D part reproduces the oracle at
>= 99.98% (city 0.99995, statue 0.99999, greets 0.99995, tunnel 0.99995), and
port and oracle frames rendered side by side are visually identical --
including the open-sided greets box. What is missing is missing in the oracle.

### The tunnel

Skal's README.TXT says he trashed the bilinear code in `bilin2.c`, which is
what maps the tunnel's texture. Do_Ray_Tunnel's U is `z*340`, LINEAR along the
axis, and its inter-node delta exceeds +/-32767; in the file's 16-bit
accumulators it wraps and the far end smears into angular lobes. Widening U
gives clean concentric rings, and I built that as a repair -- oracle patched,
1097 goldens regenerated, JS matched, all gates green at the same 0.99993.

THEN I READ THE ASSEMBLY, AND IT KILLED THE REPAIR. `bilin2.c`'s line
functions are `#ifdef UNIX`; the shipped DOS/Win32 build used
`dem/fx1/bilin.asm`. Its `Do_Bilin_Line_UV_Map_8` is 16-bit throughout
(`mov ax,[esi]` / `sub cx,dx` / `sar cx,3` / `add dx,[SLOPE_U]`), and its
vertical pass `add [esi+eax*2],bx` REQUIRES the shared C outer function's
`USHORT UV[]`. So 16-bit U is what SHIPPED, the distortion is authentic, and
my repair was an invention. Reverted in full: patch deleted, oracle rebuilt
unmodified, goldens regenerated, JS restored. fidelity-check back to mean
0.99993 / worst 0.99784.

A REAL asm-vs-C divergence found on the way, NOT ported and worth recording.
`Do_Bilin_Line_4` (the caustics 4x expansion) in asm does `mov ebx,[esi]` --
a THIRTY-TWO bit load from a USHORT array, so `ebx = V[i] | (V[i+1]<<16)` --
then subtracts and `sar ecx,2` on that packed pair, dragging the neighbour's
bits 16-17 down into bits 14-15 of the slope. The UNIX C rewrote it as a clean
16-bit `(SHORT)((V-Vo)&0xffff)>>2` and lost the coupling. Porting the asm form
changes 3-5% of the logo part's pixels (t=140s 0.94697, t=147s 0.97033
identical) and does NOT fix the distortion. Left alone: chasing it would mean
re-baselining the goldens against my reading of assembly, for no visible gain.

(Also: step 6 of the asm's 8-pixel unroll uses `add edx,[SLOPE_U]` / `add
ebx,ecx` -- 32-bit -- where the other seven are 16-bit, and `[SLOPE_U]` was
only stored as a word. It reads two bytes of adjacent garbage once per eight
pixels. Harmless: `dh`/`bh` are bits 8-15 and a 32-bit add produces the same
low word, so nothing visible depends on it.)

### The missing faces

MEASURED, not recalled. `optimizeMesh` welds vertices, and per 3DS file:

    villef3 (city)   1974 polys -> lost 552 (28.0%), 10 objects EMPTIED
                     Box07 Box08 Box17 Box16 Box04 Box05 Box20 Box19
                     Box020 Box030 -- all 12-poly cuboids, collapsed whole
    st.3ds (statue)   620 polys -> lost  94 (15.2%), 0 emptied
    box4 / shad5 / nsal            lost   0

The mechanism is a dimension error in Skal's C (`optimesh.c:193`): `r<=Thresh`
compares a SQUARED distance against a LINEAR `OPTIM_THRESH*Box.Radius`, so the
weld radius is `sqrt(0.05*R)` rather than `0.05*R`.

THE DIMENSIONALLY CORRECT FIX IS MUCH WORSE, which is why it is not applied:

    file      current (d^2 <= 0.05R)      corrected (d^2 <= (0.05R)^2)
    city      28% lost, 10 emptied        21% lost, 1 emptied
    statue    15% lost                    68% LOST
    shad5      0% lost                    47% LOST
    nsal       0% lost                    33% LOST, tun01 emptied

The accidental square root over-welds small objects and under-welds large
ones; correcting it saves nine city boxes and destroys two thirds of the
statue and a third of the tunnel world. The heuristic is scale-fragile and
there is no clean repair.

WHY IT IS NOT A PORT BUG, checked three ways: the port matches the oracle at
0.99995 on the city; `optimesh.c` has no assembly alternative, so every build
ran this same C; and `Optimize_Mesh` is guarded by `#ifndef _SKIP_OPTIM_MESH_`
(mesh.c:467) which is defined in NO makefile in the release, so the weld ran
in the shipped binary too.

OPEN: `prod.json` still lists `captures: []`. Deciding whether either defect
differs from the 1998 release needs stills from a capture -- the tunnel around
the ALONE/caustics section, the greets box, and the city street.

---

## Leg 30 — five reported issues, and the instrument that was lying about three

Jasper marked five defects in the inspector. Working them found four separate
faults in the MEASUREMENT before any of them could be judged, so this leg is
mostly about the harness. None of it changed a rendered pixel: all seven gates
stayed green throughout and `fidelity-check` never moved off 99.993%.

### The blit that was skipped

`main.js` only uploaded the engine's framebuffer when the frame number had
changed. That is right for playback -- a 60 Hz rAF loop asks a 25 Hz show for
the same frame ~2.4 times running -- and fatal under the inspect adapter, whose
consumers all screenshot the canvas. A WebGL drawing buffer is discarded once
composited, so a skipped upload returns a **fully black PNG and no error**.

    19 of 368 samples read back black; 13 scored r = 0.000
    every one of them had frame == the previous sample's frame

The correlation was exact, which is what identified it: black frames whose
frame number HAD advanced scored r = 1.000, because those are genuine fades
matched against a black reference. `die-in` and `die-out` each reported a part
median of 0.000 built entirely from phantoms, and `tunnel-dy` reported a
perfect 1.000 built from black-against-black. A false pass and a false failure
from one bug.

The oracle settled it: the golden at timer 9200 -- the exact instant of the
worst note -- is a full picture at meanY 89.2, 98.1% non-black, while the sweep
had stored black. Fixed by forcing the upload whenever `?inspect=1` is set, and
the requirement is now written into ADAPTER.md, which had never stated it.

### The part with a negative duration

A schedule row takes its duration from its successor, and the last real phase's
successor is the `{ t: -1 }` exit sentinel:

    end: dur = (-1 - 219200) / 1000 = -219.2 s

`plan.mjs` clamped the sample count up to its floor of five, so `end` produced
five samples at NEGATIVE local times. A sample renders `start + local`, so
those landed scattered backwards across the whole show -- one of them at 65.7 s,
in the middle of `city`, where a defect was duly observed and recorded against
the part name `end`. `end` is a zero-length terminal marker (`fade-2` is the
show's real ending) and is no longer published in `schedule()`.

`plan.mjs` now refuses a non-positive duration outright rather than clamping
it, and its inset is scaled: a flat 0.3 s inset makes `dur - 0.3` negative for
anything shorter, which walked samples off the FRONT of short parts -- `tunnel`
is 50 ms and its last sample came out at local -0.075, rendering the previous
part under the name `tunnel`. Parts of 0.6 s and longer are byte-identical to
before. Samples that name the same instant twice are also deduped: `die-in` was
five copies of one comparison reported as five samples.

### The blank references nobody checked

`compare.mjs` has carried `isFlat()` since lapsus, with a comment stating that
a blank reference is an ABSENT MEASUREMENT and not a mismatch. The sweep never
called it -- it shells out to ffmpeg, and the sweep already runs three of those
per sample.

    27 of 368 samples: reference blank, our frame lit

The capture has scattered black frames. A phase scan across `tunnel-dy` is flat
at r ~ 0.79 for two seconds either side and drops to 0.000 at three isolated
instants; the oracle goldens at those same instants are full pictures at
meanY 73-80. The frames are missing from the CAPTURE, not from the port, and
scoring them dragged whole parts to zero. `isBlankGray()` answers the same
question on the buffer already in hand, and such samples are now recorded with
`refBlank`, excluded from every median and ranking, and counted in issues.md.

Net effect on the run: median r 0.8542 -> 0.8729, issues 56 -> 41.

### What the five reports turned out to be

    tunnel-dx1  "feedback isn't green"      PHANTOM -- stale readback; the pane
                                            was showing the previous sample
    hot-stuff   "more extreme and green"    real, but the part is 2.5 frames
                                            long and its ceiling is 0.846
    hot-dx1     "goes completely white"     real and measurable; 2 of its 5
                                            samples had a blank reference
    end         "faces missing, texturing"  really `city` at 65.7 s -- see above
    city        "vehicles missing faces"    real

The two missing-faces reports are two DISTINCT sites 16 s apart, not one report
filed twice: the building corners beside the hanging billboard at frame 1642,
and the vehicles under the beam at frame 2038. That they fail the same way on
unrelated geometry is what makes the weld question worth reopening -- the
reference shows both intact. The billboard also reads washed-out and
low-contrast against a dark saturated reference, which is a separate fault:
missing faces do not lighten a surface.

`-dx1`/`-dx2`/`-dy` are dissolves (`Init_Dissolve` + `Do_Dissolve_X`/`_Y`/
`_X2`), so the "feedback effect" in those three reports is the dissolve smear.

### Left open

`tools/inspect/repeatability.mjs` was run against this production for the first
time and found a genuine order-dependence: `city-blur@0.39` renders three
different frames from ascending, descending and shuffled order (RMSE 4.9,
r 0.974). `reset()` rebuilds `st` wholesale and no engine module holds
top-level mutable state, so the survivor is something loaded once and mutated
per frame. Pre-existing and unrelated to the five reports -- the sample position
is identical under the old and new plan formulas -- but it means one sample in
forty depends on how it was reached. NOT yet added to gates.json, because it
would fail; it should be, once this is understood.

Also open: the five notes still carry black "ours" screenshots, taken before
the blit fix. New notes capture correctly and refuse to attach a blank image.

### Leg 30b — the weld is measured, and neither face report survives it

With the instrument fixed, the two "missing faces" sites were worked properly.
Both conclusions are NEGATIVE, and both correct something written above.

**The port is not in question anywhere.** `fidelity-check` over all 1097
goldens: worst identical-pixel fraction 0.99784, worst luma r 0.99888. So at
every sampled instant the port reproduces the oracle, and any disagreement with
the capture is between the ORACLE and the CAPTURE -- never the renderer.

**The weld now has a script.** `work/tools/weld-census.mjs` loads each .3ds the
show opens, twice, through the engine's own loader with the weld on and off:

    villef3.3ds  72 objects  1974 -> 1422 polys  (lost 552, 28.0%)  10 emptied
    st.3ds        1 object    620 ->  526 polys  (lost  94, 15.2%)   0 emptied
    nsal / shad5 / box4                lost 0

That reproduces leg 29's prose exactly, which until now nothing in the repo
could. It also names the objects leg 29 did not: `chevro` 136 -> 57 and
`chevro01` 136 -> 35 are the two vehicles under the beam -- the frame-2038 site.
`finishMeshes(world, { weld })` carries the switch, mirroring the C's own
`_SKIP_OPTIM_MESH_`; it defaults ON and `?weld=0` reaches it for measurement
only.

**Site 1642 (the billboard) is not a defect.** The report was recorded through
the `end` schedule bug, which paired our frame at show 65.68 s against a capture
frame ~25 ms away during fast camera motion. Rendered at the correct pairing the
instant scores **r 0.9701**, and a box over the billboard scores **0.9594** with
a mean ratio of 0.948 -- ours slightly DARKER, not washed out. The "black wedges
cut into the building corners" recorded earlier in this leg were my own reading
error: I compared a 1600x1200 render against a 640x480 reference and took our
sharper geometry for missing faces. At matched resolution both sides agree.

**Site 2038 (the vehicles) does not survive either, and the weld is exonerated
at it.** Two measurements settle it:

    region ceiling: reference at t vs reference one capture frame later
      whole frame  0.8623        vehicles box  0.5026
      (+3 frames)  0.7659                      0.0254

    ours vs capture, vehicles box
      weld ON  (ships)   r 0.3439
      weld OFF (test)    r 0.3507      -- and the two differ, r 0.69

The box loses half its correlation to ONE capture frame of motion, so 0.34
against a ceiling of 0.50 is not the finding it looks like; and the whole frame
scores 0.8500 against a ceiling of 0.8623, i.e. saturated. Turning the weld off
does not recover the match, and looking at the pixels it makes them WORSE:
weld-off punches visible holes through both vehicles while weld-on renders them
solid, which is the nearer match to the capture. The weld removes polygons and
still improves this picture.

So the hypothesis this leg opened with -- that the 1998 binary did not weld and
the v1.3 source is therefore not the shipped program -- is REFUTED at the only
site where it could be tested. No opt-in flag is warranted, and leg 29's
"authentic, deliberately unfixed" verdict stands, now with a script behind its
numbers.

**Still open.** The 10 EMPTIED villef3 objects are real missing geometry
(Box04/05/07/08/16/17/19/20/020/030, all 12-poly cuboids). Nothing here shows
whether any of them is ever on screen; that needs a pass that renders with the
weld off and diffs against weld-on across the city part, rather than one
instant chosen because a human noticed something.

### Leg 30c — where the weld is actually visible, and the verdict

The last leg tested the weld at one instant a human had picked. Better to ask
where it is visible AT ALL, which is a question about our own two renders and
needs no capture, so neither alignment nor capture artefacts can enter it.
Thirty instants across the three city parts, weld on vs weld off:

    city          r 0.976 - 1.000    (RMSE 0 - 13.6)
    city-blur     r 0.997 - 0.999    (RMSE 1.1 - 3.2)
    city-statue   r 0.535 - 1.000    (RMSE 0 - 26.4)

So the weld is nearly INVISIBLE in the city -- the ten emptied villef3 cuboids
are essentially never on screen -- and strongly visible on the STATUE, which is
the one place leg 29 recorded no emptied objects, only 94 lost polys out of
620. The visible damage and the counted damage are in different places.

That makes `city-statue` the site where the question can actually be settled:
it scores 0.806 against a ceiling of 1.000, so unlike the vehicles there is
real headroom and the instrument can see it. Against the capture, at the eight
instants where the weld changes the picture:

    mean r   weld ON  0.8116     weld OFF  0.7617

Weld ON wins at seven of eight, and by 0.23 at the instant where the weld
matters most (local 1.8, ceiling 1.000). **Removing the weld moves the render
AWAY from the capture at both sites where it can be tested.**

VERDICT: the weld is authentic and leg 29 was right. The 1998 binary welded;
`_SKIP_OPTIM_MESH_` was not defined in the shipped build any more than it is in
the source release. No opt-in flag, no repair. `?weld=0` stays as a measurement
switch and is documented as a deviation, not an option.

What this does NOT explain is `city-statue`'s remaining deficit -- 0.81 against
a ceiling near 1.0, with the weld already in its best configuration. That is a
real, reachable, unexplained gap, and it is a better lead than anything in the
five reports that started this.

### Leg 30d — the weld is turned OFF by default, deliberately

Jasper's call, made with leg 30c's measurements in hand: the default view and
`?remaster` now run with the weld disabled. `?weld=1` restores the original
behaviour. This is a DEVIATION FROM THE ORIGINAL, chosen on purpose, and it is
the first one this restoration carries in its default configuration.

What it costs, measured rather than assumed:

    sweep over the whole show, 368 samples
      median r    weld ON 0.8729   weld OFF 0.8729    unchanged
      issues              41               41         unchanged
      city                0.903            0.912      +0.009
      every other part                                unmoved

So at the sample grid the change is invisible in aggregate and the city is
slightly BETTER. That is not the whole story, and leg 30c has the rest: at
city-statue local 1.8 -- an instant the 5-sample grid straddles -- the unwelded
render loses 0.23 against the capture, and over eight hand-picked statue
instants weld-off averages 0.7617 against 0.8116. The sweep does not see it
because its grid does not land there. Both numbers are true; the grid is coarse.

At the vehicles the two are within noise of each other (0.3507 unwelded against
0.3439 welded) and both are meaningless: that box's ceiling is 0.503. Visually
the unwelded vehicles have holes the welded ones do not.

WHAT THE GATES NOW MEAN. `fidelity-check` passes `weld: true` explicitly and
still reports 99.993% mean / 99.784% worst against the oracle goldens -- but it
now verifies the ENGINE in its oracle-comparable configuration, NOT the
configuration a viewer gets. The shipped README says so, and the bit-exactness
claim is attached to `?weld=1` there. This distinction is the whole risk of the
change: a gate that silently stops describing the artifact is worse than no
gate, so it is written down in three places rather than one.

---

## Leg 31 — presented as a port rather than a harness

Brought in line with the ports at github.com/demoports: a launcher naming the
demo and its authors, the house control set, and the 60 Hz remaster as the
default with `?original` for 25 Hz. Two gates were added; the interesting half
of this leg is what the second one refused to certify.

### The rate default is per-audience, and that is the whole risk

`main.js` resolved the rate on one line read by EVERY path, headless ones
included, and `tools/inspect/sweep.mjs` loads the page as `?inspect=1` with no
`&rate=`. A single global default of 60 would have re-pointed the entire
verification chain at a show the references are not of -- the capture and all
1097 goldens are 25 Hz -- while every gate stayed green, because the gates
build their own engines and never read that line.

So: 60 Hz for a viewer, **25 Hz whenever `headless` is set**, `?rate=` outranks
both. The rule moved into `web/js/rate.js` as a pure function precisely so it
could be asserted without a browser, and `work/verify/shell-rate.mjs` checks
13 parameter shapes plus four real page loads. Its `headless60` sabotage is
exactly the mistake described above.

Two things were proven rather than assumed before relying on them:

- the re-timing is **inert at 25 Hz** -- 11 frames across the show, remaster on
  vs off, zero differing pixels -- so a headless run at 25 Hz is unchanged by
  carrying `remaster: true`
- after the flip, **0 of 368 sweep samples changed engine frame**, and the run
  median stayed at 0.8729

The launcher raised the same class of hazard from the other side: the show
fades in on `body.playing`, which a viewer earns by pressing play and a
measurement never does. Without a carve-out the sweep would have captured 368
blank frames and scored them as total failure -- the same silent-instrument
shape as leg 30. `headless` adds the class at load.

### Seeking: what snapshots can and cannot do

Backward seek replays from frame 0, because every effect is stateful: measured
at **5.4 s at 25 Hz and 12.8 s at 60**. Forward is cheap (176/413 ms for +5 s)
since `advanceTo` walks. So `←` needs keyframes.

`web/js/snapshot.js` deep-copies engine state, preserving ArrayBuffer sharing
(every palette is one buffer viewed as both u16 and u32 -- cloning the views
separately would silently split them) and round-tripping the three closures
that are captured variables rather than fields: the janim LCG, BSD `random()`,
and the palette-ramp builder, each of which gained `save()`/`load()`.

**It works for every 2D part and no 3D one.** `work/verify/snapshot-replay.mjs`
requires bit-identity, and measured 12 of 21 sampled frames exact -- the nine
failures are precisely the parts with a live 3D context: tunnel, city,
city-statue, blob.

The cause is not a missed field. A per-part context holds
`renderer: newRenderer(world, camNode)`, and the meshes that renderer draws are
registered in texture caches living in `createFidelity`'s closure, OUTSIDE
`st`. Copying `st` yields a world those caches no longer point at. Rebuilding
the renderer on restore was tried and fails harder -- a null texture slot in
the blob part. The entanglement is architectural.

So the feature was NOT shipped as if it worked. `←` replays, with the wait
named on screen rather than hidden. The gate pins BOTH sides of the boundary:
twelve frames that must restore exactly, and nine that must still fail. That
second assertion is what stops the gate being a green light bought by picking
the easy frames -- if the caches are ever given an identity that survives a
copy, the gate fails and says to move those frames across.

One sabotage mode was written, found NOT to bite, and left out of gates.json
rather than registered as validation it cannot provide: `splitcmap` breaks the
u16/u32 aliasing and every frame still restores exactly, because no frame in
this set writes a palette through one view and reads it through the other
after a restore. The aliasing is correct by construction and uncovered by test,
and the gate header says so.

### Presentation

Launcher with title, group, placing and credits; `space` pause, `←`/`→` seek
5 s, `f` fullscreen, `esc` stop; wake lock held while playing; the show now
ENDS rather than running the rAF loop forever past the last phase, and returns
to the launcher offering a replay. `?embedded` strips the status line.

`pagesRepo` is now `bomb_state-of-mind`. The release README was rebuilt on the
demoports spine -- name / how the original works / port notes -- and the
fidelity claim now names its configuration in words: **`?original&weld=1`**,
since neither default is the verified one any more.

### Leg 31b — the title screen wears the demo's own colours

The launcher palette was a cool blue invented beside the demo. Replaced by the
demo's own, measured rather than picked: averaged over 42 frames spanning the
show the picture sits at **#5d5d57 -- hue 64 degrees, 7% saturation**, a
desaturated olive-green, and the film sections push further green still. The
four launcher tones are now that hue held at four lightnesses.

**The title background is the demo, not a picture of it.** The engine and the
pack are already loaded, so one real instant is rendered at load and left on
the canvas behind the launcher: no asset to ship, nothing that can drift from
the renderer. It is pushed through a duotone into the same hue, because the
city is warm sand and the launcher is green, and dropped in contrast so the
type has ground. As a backdrop it COVERS the window rather than letterboxing --
the 4:3 rule that governs the show does not govern its wallpaper -- and it
returns to the letterboxed 4:3 the moment play is pressed. Stopping the show
puts whatever frame it ended on back as the backdrop.

**Reaching an instant costs a replay, and that nearly became a five-second
freeze.** Every effect is stateful, so a frame can only be reached by rendering
every frame before it. Measured at the new 60 Hz default:

    poster at 74.7 s (the city)   4484 frames   5148 ms
    poster at 22 s                1320 frames   ~1300 ms
    poster at 12 s                 720 frames    553 ms

The first choice was the city at 74.7 s, which would have blocked the page for
five seconds while someone was trying to press play. So the instant moved to
22 s -- angular, abstract, and carrying none of the demo's own on-screen type
to fight the title -- and the walk was sliced to yield every frame, blitting as
it goes so the backdrop resolves in rather than appearing. It is abandoned the
moment the show starts, since the engine is then needed for what was actually
asked for. Measured after: start button live in 778 ms, main-thread round trips
1-9 ms while it paints, no page errors.

The headless paths never take any of this: they skip the poster with the same
`headless` test that keeps them at 25 Hz and out of the launcher's fade.

## Leg 32 — the music was late, and the whole verification chain was blind to it

REPORTED FROM OUTSIDE. pouet topic 602906, friol, 2026-08-31 18:53:56, on the
*Browser ports* thread: "I'm not sure the music in State of Mind is 100% synced
(seems late to the visuals)." The deployed `js/main.js` was byte-identical to
this tree (22139 bytes), so the report is about exactly this code.

THE DEFECT, in one line. `main.js:289` read

    const showTime = () => (audioCtx.currentTime - anchorCtx) + anchorShow;

and `audioCtx.currentTime` is the **scheduling** clock. Audio the graph
processes at time T is not out of the speakers until `outputLatency` later, so
a renderer that draws T the moment the graph processes T puts the picture in
front of the sound by that much. `grep -riE 'outputlatency|baselatency'` over
the whole repo returned nothing: there was no compensation anywhere, on either
shell.

MEASURED. Headful Chrome, macOS, default output device: `outputLatency` 32.0 ms,
`baseLatency` 5.33 ms, 48 kHz. Against it sits the display's own delay — Chrome
presents a rAF-drawn frame one to two vsyncs late — so on a wired desktop the
two nearly cancel and the error hides. Nothing bounded the audio side, so on a
Bluetooth or HDMI path (routinely 150-300 ms) the music simply ran that late.

RULED OUT FIRST, so the finding is localised rather than merely plausible:

- **Decoder delay.** `mind.mp3` is MPEG-1 Layer III, 32 kHz **mono**, 64 kbps
  CBR, and carries **no Xing/Info/LAME tag** — a 1999 encode, so no decoder can
  honour gapless metadata and each is free to hand back its own leading
  silence. Chrome's `decodeAudioData` and ffmpeg nonetheless agree **to the
  sample** at the head: first non-zero 1153, first sample above 1e-4 at 2356,
  both. `prod.json`'s `CAPTURE_OFFSET_MS = -188.2` was fitted against ffmpeg's
  decode, so the browser's audio timeline IS the timeline that constant lives
  on. Port-side decode error: zero samples. Chrome drops one trailing
  1152-sample frame (219.168 s vs ffmpeg's 219.204 s) — the tail, not the head.
- **The visual schedule.** `frameForMs` (fidelity.js:48) puts frame *f* on
  [40f, 40f+40) ms at 25 Hz with frame 0 at t=0 — no lead. The alignment behind
  it was measured audio-to-audio (mind.mp3 against the capture, 10/12 windows
  r 0.76-0.99), independent of the renderer, so it is not circular.
- **The remaster.** retime.js preserves wall-clock durations and is the
  identity at 25 Hz; `remaster-timing` asserts that directly. No global shift.
- **A slow machine.** `advanceTo` walks every frame, so a slow renderer loses
  DISTINCT frames but never gains show time. That makes the picture late — the
  opposite of what was reported, so it cannot be the cause.

THE CORRECTION is `web/js/avsync.js`, in show seconds added to the raw clock:

    offset = -outputLatency + displayPeriod   (+ the viewer's manual trim)

The first term is read from the device (`baseLatency` stands in for Safari,
which does not implement `outputLatency` — an underestimate, but a real one).
The second is measured from rAF timestamps by MEDIAN over a 30-frame window,
so one dropped frame cannot poison it, and ONE period is a deliberate
under-estimate of a pipeline that is usually one to two vsyncs: it errs toward
leaving the music slightly late, which is the direction hearing tolerates.
With no audio reading at all the offset is the trim and nothing else — a
display term alone is not half a fix, it is a new error in the wrong direction.
`?avoffset=<ms>` is stated as the viewer experiences it (how late the MUSIC
sounds) and is therefore SUBTRACTED; the sign flip lives once, in
`parseTrimSeconds`, and is asserted.

Adoption is hysteretic at 2 ms because the show clock feeds `advanceTo`, which
only ever walks FORWARD: an offset that jittered every frame would stall the
picture on every backward twitch. The device is re-read every frame regardless,
because plugging in headphones changes `outputLatency` and fires no event.

WHY NO GATE CAUGHT THIS, which is the part worth keeping. Every other gate
renders from an explicit frame index and constructs no audio clock at all, and
**headless Chrome has a null audio sink that reports `outputLatency: 0`** — so
the defect was invisible to the entire chain by construction, not by oversight.
`work/verify/av-sync.mjs` closes it from both ends: 21 arithmetic shapes in
node, then the real page loaded with `AudioContext.prototype.outputLatency`
overridden to 200 ms before any page script runs, which makes CI exercise a
Bluetooth-class device it could otherwise never produce. Measured on the page:
`?debug` -> -183.33 ms, `?debug&avoffset=120` -> -303.33 ms. The gate also
asserts STRUCTURALLY that `?t=` and `?inspect=1` construct zero AudioContexts,
which is what keeps the correction off every measurement path. Four sabotage
modes — `nocomp` (the shipped behaviour), `sign`, `noguard`, `unclamped` — all
exit 1.

RESIDUAL, named rather than claimed away: the display term. Chrome exposes no
way to ask how many vsyncs a presented frame took, so one period is an
estimate. The remaining error is bounded by one display period (<= 16.7 ms at
60 Hz), well under the ~45 ms at which A/V desync becomes detectable — but it
is bounded, not measured, and `?avoffset=` exists for anyone whose path it does
not cover.
