# State of Mind — engine map (from the v1.3 source release)

Survey of `mind_src_v13_bug.zip` (mirrored at
github.com/demoscene-source-archive/state-of-mind), 2026-08-24, aimed at the
CPU→GPU WebGL port. File:line references are into that tree. Everything here
is *source truth*; per METHOD.md the released binary still outranks it where
they might disagree (Skal: "I don't remember exactly which code/effects made
it into the final version").

Layout: `dem/` = the demo; `3d_src`, `demo_src`, `lib_src`, `au_src`,
`mpg_src`, `jpg_src`, `bsp_src`, `ray_src` = Skal's libs; `include/` = all
headers. Resolution fixed 320×200 RGB565 (`dem/include/demo.h:37-39`, format
code `0x2565`).

## 1. Timeline

- `PHASE Phases[]` — `dem/src/ctrl.c:15-131`. `LAST_PHASE = 76` (ctrl.c:133):
  75 real rows + terminator (last three rows are deliberate padding,
  ctrl.c:124 "fake. Don't change."). `PHASE` struct: `include/demo_drv.h:28-43`
  — `{Timing(ms), Length, Param, Init, Loop, Close, Precompute, Pos(MP3 frame),
  Row, Precompute_Flag}`.
- **Master clock is wall-clock ms (`Timer`), not the MP3.** POSIX
  `setitimer` wrap in `demo_src/timers.c:22-53`; `ftime()` on Windows.
- `Advance_Timer()` (`demo_src/demo_drv.c:216-319`) produces one frame:
  advances phase when `Timer >= Tick_Out`, runs Close/Init, computes
  `Tick_x` ∈[0,1] within the phase and `Global_x` ∈[0,1] across a
  `Length`-group of phases — every effect keys off these, so the demo is
  frame-rate independent.
- Beat is synthetic: `BEAT_TIMER_III = 1924` ms (`dem/include/demo.h:41`);
  `Get_Beat*()` (`dem/fx1/janim.c:176-219`) saw-tooths off `Timer` and
  advances the JPEG-anim frame counter.
- MP3 sync is one-way: `Phases[].Pos` seeks the stream on mid-demo start
  (`demo_drv.c:200-209`); during play audio chases `Timer`
  (`MP3_More`, `mpg_src/mp3_strm.c:134-155`). `spectrum.c` (32-band FFT
  reader) is compiled out — not in the makefile, hook commented at
  `demo.c:367`. **Spectrum data is unused in the shipped demo.**
- Total runtime ≈ 219.2 s (3:39) — matches mind.mp3's decoded duration.
- Parallel lyric timeline: `FFX FFx[]` (`dem/src/fonts2.c:21-102`), ~70 timed
  text events (absolute ms, FX id 0-8, pos/scale). `Init_Letters()`
  (`fonts.c:88-99`) installs `Bypass_Loop`; `Bypass_I/II`
  (`fonts2.c:149-198`) run *before* the phase loop and can suppress the phase
  render entirely (full-screen typography); `Post_FX` overlays after. Nine
  handlers in `Font_FX[]` (`fonts2.c:643-653`), six GIF fonts
  (`dem/include/fonts.h:11-16`).

### Parts list (75 rows, times in ms)

| # | t | Init | Loop | Effect |
|---|---|---|---|---|
| 1 | 0 | Init_00(0) | Loop_Deform_Blur_II | "Parental advisory" anim + mask, radial displacement blur, film scratch |
| 2 | 5800 | – | Loop_14_Anim_Mask | anim through DMask, scratch/flash |
| 3 | 7300 | Init_Dissolve | Do_Dissolve | radial-displacement dissolve |
| 4 | 7900 | Init_00(8) | Loop_14_Anim_Mask_Move | "Welcome(c)…" mask + jittered anim |
| 5 | 9100 | Init_01(1) | Loop_6_02 | tunnel world `nsal.3ds`, vista-culled |
| 6-11 | 9150-13900 | Dissolve variants | Loop_6_02 | tunnel + X/Y dissolve alternation |
| 12 | 13900 | Init_01(2) | Loop_6_06 | tunnel + zbuffer + lens flare + beat displacement |
| 13-19 | 17500-31500 | Init_01(3,4,6,7) | Loop_6_08/6_06 | tunnel + masks: "join us", "Dive into modernity", "Be different. Improve", "kiss the future" |
| 20 | 32300 | Init_Blur_I(0) | Loop_Deform_Blur_I | blur-out |
| 21-25 | 34500-36200 | Init_01(8) | Loop_6_05 | "hot stuff inside": clipped inset + fullscreen torus, flare, beat warp |
| 26 | 41000 | Init_Blur_I(1) | Loop_Deform_Blur_I | blur-out |
| 27 | 42100 | Init_World3(1) | Loop_W3_03 | `st.3ds` city/statue world + bilinear sky + "head for tomorrow" |
| 28-38 | 49300-60900 | Init_00(1,2,3,9,10,11) | Appear/Anim_Mask/Sprites | **work / buy / consume / die** — marching-crowd anims through word masks; consume/die as 8×8 sprite mosaic |
| 39 | 61100 | Init_00(7) | Loop_14_Powered | "official sponsor" 3-stage crossfade + text scroll |
| 40-41 | 63900-88700 | Init_04(0,1) | Loop_W2_01/W2_03 | `villef3.3ds` city flythrough (65 s) |
| 42 | 88700 | Init_00(9) | Loop_Disappear | disappear |
| 43 | 89500 | Init_02(0) | Loop_Anim_Blb_I | env-mapped metaball blob (marching cubes) + vertical scroll |
| 44 | 96200 | Init_10(0) | Loop_10 | vector line burst (`lines4.h` table) |
| 45 | 98200 | Init_Blb(0) | Loop_Anim_Blb_I | blob |
| 46 | 105000 | Init_Blur_I(0) | Loop_Deform_Blur_I | blur-out |
| 47-55 | 106300-121300 | Init_Ptcl(0..8) | Loop_Ptcl_I/II | galaxy: 900 additive sprites into 777 buffer + warped `sky4.gif`; UFO callout boxes (`mac6`, `coca3`, `dollar2`, `yes` gifs) |
| 56-57 | 122800-126300 | Init_03(2,3) | Loop_14_No_Way(_II) | "no way" anim + 4-layer parallax scroll, layers peeling |
| 58 | 134000 | – | Loop_Deform_Blur_IV | crunch out |
| 59-60 | 134500-135800 | Init_03(0) | Loop_D2_Destroy/Loop_D2 | caustics ray-tunnel + blurred logo + screen-tear destroy (16 s) |
| 61 | 152000 | Init_03(1) | Loop_14_Anim_Mask_Sat | plane/protest anim `anim93`, saturating mask |
| 62 | 153600 | Init_Dissolve(1) | Do_Dissolve_X2 | dissolve |
| 63 | 154400 | Init_03(11) | Loop_14_Ready | "ready to take off?" + random screen-destroy glitches |
| 64 | 161000 | – | Loop_Deform_Blur_IV | crunch out |
| 65-67 | 161500-178300 | Init_Greets(0,1,2) | Loop_W4_02 | greetings worlds `shad5.3ds` / `box4.3ds`, two-pass zbuffer + flare |
| 68 | 185500 | Init_Blur_I(0) | Loop_Deform_Blur_I | blur-out |
| 69 | 186700 | Init_05(0) | Loop_Deform_Blur_III | end picture `endb01.jpg` oscillating blur + credits |
| 70 | 201000 | Init_05(1) | Loop_0 | end picture + "resist" mask + STATE OF MIND text FX |
| 71-74 | 210000-219200 | Init_03(13) | Fade/Loop_14_End/Loop_0 | Bomb logo anim, fades |
| 75 | −1 | – | Loop_0 | sentinel → exit |

## 2. Main loop / framebuffer

`main()` `dem/src/demo.c:271-477`: args → `USE_DAT_FILE("mind.dat")`
(341-345) → `Init_Timing` → `Load_All()` (244-269) → audio/MP3 →
`Setup_Video()` → `Init_Mixing(FALSE)` → `Start_Demo`. Loop (408-463):
`MP3_More(...); Advance_Timer(); Do_Flush(); ZONE_FLUSH; Driver_Get_Event`.
One `Advance_Timer()` call = one frame.

- `The_Screen` scanline-0 pointer is wired straight into `VB(VSCREEN)`
  (`demo.c:139-154`) — VBuffers[0] *is* the screen; `Setup_Rendering` points
  the rasterizer at the same memory.
- 12 virtual buffers (`dem/include/fx.h:23-32`): VSCREEN=0, scratch 1-3,
  VMASK2=4, VMASK=5, SCRATCH=6, JANIM=7, VBLUR_I=8, VBLUR_II=9,
  VLETTERS_II=10, VLETTERS=11.
- `-double`: 640×400 real screen, nearest 2× in `Do_Flush()` (213-239).
- **DUMP_OK**: unconditional non-Win32 (`demo.h:24-26`). Spacebar →
  `snapNNN.jpg` via `JPEG_Out(..., 0x03|0x08 /*565 in*/)` (`demo.c:446-459`,
  writer `jpg_src/jpegout.c:352`). Also in-tree: `Save_PPM`
  (`demo_src/ppm.c:15`), `Save_GIF`, `Save_RAW`. Offline dumper = replace
  `My_getitimer()` (`timers.c:34`) with a fixed step + dump every frame.

## 3. Data pipeline

- Container: hooked fopen in `demo_src/io.c` — `F_OPEN` (73-169) linearly
  scans `mind.dat` for `<name>\n<ascii len>\n<bytes>`; `F_SEEK/TELL/SIZE`
  rebase onto the record (209-235). No index, no container compression.
  Writer behind `BUILD_DAT_FILE` (`-D` flag), disabled in release.
  (`demo_src/pak.c` is RLE sprites, *not* the container.)
- Loaders: worlds `Load_World` (`3d_src/3d_io.c:1665`, .3ds incl. keyframer);
  vista `Load_Vista` (`3d_src/vista.c:127`); texture caches
  `Load_Txt_Cache_III/IV` (`3d_src/cache/ld_mat3.c:261,329`) — `.lzw` = LZW
  low mips + offset table, top mip packed as 16-bit atlas *inside the
  companion .jpg*, gathered as 8×8 blocks; anims `Load_JPEG`
  (`dem/src/panim.c:68-74`); masks `Load_DMask` (`panim.c:85-114`, magic
  `d@MsK`, RLE codes in `include/dmask.h`); stills `Load_JPEG(_565)`; GIFs
  `demo_src/ld_gif.c`; sprite tables compiled in (`dem/fx1/sprs*.h`).
- mind.mp3: `MP3_Init` (`mpg_src/mp3_strm.c:59`), decoded ~6 frames ahead,
  audio only (no spectrum use). Override with `-mp3`.

## 4. 3D engine

- Scene graph: `WORLD` (`include/world.h:46-71`) → node tree + typed lists;
  `MESH` (`include/mesh.h:81-110`) with `POLY[]` (max 4 pts), per-mesh
  `SHADER_METHODS*`, and TCB splines `Pos_k/Rot_k/Scale_k/Morph_k/Hide_k`.
- **All camera/object/light motion is baked 3DS TCB spline data** —
  `3d_src/anim.c` (Hermite/TCB + quaternion squad via `quat.c`), keys parsed
  from KEYFRAMER chunks (`3d_io.c:929-1389`). Time set by
  `WORLD_SET_FRAME(W, Global_x*Time_Scale + Time_Off)` (`world.h:104`).
  The whole show is data keyed on normalized phase time.
- Transform: `transf.c` (C twin of `transf.asm`); render state `_RCst_`
  (`include/render2.h`), setters `Setup_Rendering/Clipping/Cam_Screen`
  (`render.c:213-254`); clip near/far + 4 planes (`clip.c`, `frustum.c`).
- Rasterizer: pluggable `RENDERER`+`RENDER_PRIMITIVES` (`include/render.h`).
  Used backend `draw16/` (`Primitives_16`, `draw16/render16.c:29-63`): flat,
  gouraud(+ramp), affine UV, bump, zbuf, AA line, sprite/flare paste, and the
  workhorse `_Draw_UVc_{2..64}_16` — perspective-correct spans, one 1/z
  divide per 2/4/…/64 px, template `draw16/loops216.h`. Shaders in
  `3d_src/shaders/`: `sh_uvc.c` (UVc + UVc_zBuf — the demo's main pair),
  `sh_env.c` (blob), `sh_flat/sh_grd/sh_uv/sh_bump`, line. Shadow-volume
  system exists but its only call site is `#if 0` (`world4.c:187-237`).
- Hidden surface: default = painter's with counting/radix sort
  (`sort.c:16-40` C / `sort2.asm`); 16-bit z-buffer switched on *per loop*
  by assigning `ZBuffer` + `UVc_zBuf_Shader` (tunnel `part6.c:177-179`,
  greets `world4.c:246-247`). `zlight.c` dead, `bsp_src` never referenced.
- **Vista = precomputed PVS, the real visibility system**: time-ordered
  chunk list (INIT full poly list + DELTA insert/remove), LZW on disk
  (`vista.c:127-192`), applied by `Sort_Vista_Polys` (222) replacing
  `Sort_Objects`; `Render_Vista` (418-480) replaces `Render_Camera`.
  Installed for tunnel + city (`part6.c:152-156`, `world2.c:228-233`).
  Builder is offline (`vista2.c`). A GPU port can brute-force render and
  drop vista entirely.

## 5. 2D effects layer (`dem/fx1/`) — fragment-shader candidates

Routed through the `MIXER` vtable (~30 fn ptrs, `dem/include/fx.h:100-168`),
populated in `Init_Mixing` (`fx1.c:153-328`). Key trick: RGB565 expanded to
"777" (R,G,B in 7-bit fields of a 32-bit word, guard bits) via LUTs
`Lo16/Hi16_To_777[16 levels][256]`, added with saturation, back via
`RGB71_To_16` (`fx.h:48-78`, built `fx1.c:174-240`). On GPU: plain float
blending — but the shipped look depends on 565 quantization + 7-bit
saturation, so fidelity mode must emulate it.

- saturating adds `Mix_Sat16*` (`mix4.c:16-333`); crossfades
  `Mix_16_16_Mix/_Copy` (572-620); per-pixel blend `Mix_16_16_Blend` (511)
- DMask compositor `Mix_{8,16}_8_Blend_Mask(_II)` (369-497) — mask low bits
  alpha, high bits palette index; all typography lands through this
- displacement blur `Mix_Dsp_Off(_Safe_X/Y)` (`mixdsp.c:11-79`) — separable
  X/Y resample, per-pixel offset from byte map `Dsp_Radial[]` through a
  256-entry amplitude LUT (maps analytic, `dsp.c:26-58`)
- dissolves `Do_Dissolve{,_X,_X2,_Y}` (`dsp.c:280-350`) = displacement +
  crossfade; 3-stage remap crossfade `Loop_Blur_II` (`dsp.c:83-134`)
- bilinear lattice warp `Do_Bilinear_4` / `_UV_Map_8` (`bilin2.c:13-59`) —
  sky + caustics tunnel. **README: bilin2.c interpolation "trashed" in the
  SunOS port — repair against the binary/captures** (affects parts 47-55,
  59-60)
- anim paste `JPaste_I..IV` (`janim.c:24-111`) — four interleaved 2×
  upscale variants cycled per frame (motion smoothing)
- 777 sprite splats `Paste_Sprite_Bitmap_*32` (galaxy), flare chain
  `Paste_Flare_Bitmap_16` (7 sprites, offsets `part6.c:44-52`)
- glitches `Destroy_Screen{,_XOr,_III}` (`janim.c:223-334`); film scratch
  (3 GIFs random offset + ramp, `scratch.c:60-92`); mask palette pulse +
  ±2px jitter (`mmask.c:24-113`); text strips `Paste_256(_Y)`; `Loop_Fade`
- dead in shipped build: `mix_hvy/lgt/mac.asm`, `mix2.asm`, `fx1/dmask.c`,
  `fx1/spr.c` (live twins in demo_src)

## 6. Native macOS arm64 oracle build — feasible, ~1-3 days

- **`TARGET=UNIX` is the pure-C no-NASM configuration** (SGI/Sparc port):
  every asm file used by the demo has a C twin selected by
  `ifneq ($(TARGET),UNIX)` (transf, sort2, normal, flare16s, loops/loopt,
  raster, mix*, mixdsp, bilin, anim, sprite*, mp3dct*, mcube). `vista3.asm`
  has no twin but is build-time only.
- Endianness: all disk I/O goes through `Indy_*` (`include/indy.h`), which
  byte-swaps under `-DUNIX`. arm64 is LE, but many C fallbacks are gated on
  `#ifdef UNIX` — so keep `-DUNIX` and make `demo_src/indy.c` a no-op on LE
  (5 lines).
- 64-bit: `ADDR` is `unsigned long` (`main.h:38`) — clean; only dead VESA
  code casts pointer→UINT. `#pragma pack(1)` opens without closing in most
  headers — struct layout matches on-disk formats, don't "fix".
- Known compile fixes: 23 cast-as-lvalue sites (`(PIXEL*)Dst += …` — clang
  rejects; janim.c:294, spr.c, fx2.c:133, flare16.c:46, mix4.c:659-717,
  world4.c:176-180, spectrum.c:97), `Font_FX` extern/static clash
  (`fonts2.c:104` vs 643), `mpg_src/makefile` lists nonexistent
  `mpeg.o mpeg_pic.o` (only missing sources in the tree), shaders makefile
  builds raster.c twice.
- No video driver needed: `Setup_Video()` (`demo.c:156-210`) can allocate a
  plain RGB565 MEM_ZONE (the `-double` path already does, 191-195),
  `Do_Flush` no-op, `-nosound` (or `au_src/drv_wav.c` for audio-to-file).
  Fixed-step `Timer` + unconditional dump per frame ⇒ deterministic
  frame-exact reference of all 219 s.

## 7. Port scope

Treat as data (extract once via native build): baked splines (sample →
keyframe arrays), .3ds geometry/UVs, texture caches → PNG atlases, anim
strips, DMasks → RGBA, scratch/flare/sky/fonts/UFO gifs, Dsp_Radial maps,
caustics base plasma. Drop entirely: vista, bsp_src, ray_src, shadow system,
zlight, draw8/draw88, wavelet codec, sim/spans/init/debug/spectrum.

Must reimplement: phase driver semantics (`Tick_x`/`Global_x`/`Get_Beat*` —
port literally); lyric system incl. Bypass semantics (~650 lines); the post
chain as shaders (displacement blur, dissolves, saturating mixes, DMask
composite, scratch, destroys, remap crossfade); procedural content not in
the dat (metaball marching cubes, galaxy particle sim `part2.c:59-106` —
copy distribution + `Ptcl_M` exactly, caustics raymarch — near-1:1 fragment
shader, line burst `part10.c`, sky inverse-projection warp `part2.c:239-260`);
lens flare occlusion; the two-pass zbuffer compositing orders (Loop_6_05,
Loop_W4_02).

Fidelity risks, ranked: (1) broken bilin2.c; (2) exact 565 + 7-bit
saturation color behavior; (3) `TRandom(slot)` PRNG (`janim.c:426-438`) —
seeded 1257, quantized to 30 ms, glitch timing must match bit-for-bit;
(4) Bypass_Loop deciding when text FX blank the 3D frame.
