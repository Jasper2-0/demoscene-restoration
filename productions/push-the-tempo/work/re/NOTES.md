# Push the Tempo — reverse-engineering notes

Solar, Scene Event 2004 (5th, demo). Credits per the repository owner (coat): code crash &
ravity, 2D and 3D graphics coat, music tilkin — see prod.json `creditsSource`.

## Triage (2026-11-29)

- **Engine: Noir 3D 1.0, compiled Jul 20 2004** (shipped `log.txt` banner) — the engine
  wunderbar's Aug 2005 build descends from. 96 of this exe's 142 RTTI classes also exist in
  wunderbar; the same `N3D_*.cpp` sources, plus `NDS_EffectLayer.cpp` / `NDS_Player.cpp`.
  The 2004 engine still splits classes into `*Base` / `*D3D` (RendererBase/RendererD3D,
  Texture2DBase/Texture2DD3D, FragmentShaderBase/…D3DHLSL, EngineD3D, FactoryD3D …),
  which the 2005 build had folded.
- **Effects** (RTTI, no namespace): Bloem, EnormBot, Greeble, IetsMinderBot, Outtro,
  PercussionFlits, Smerlap, Solar, Spikes.
- **Packed:** `Push the tempo.exe` is UPX 1.07. `work/unpack.mjs` writes the unpacked image
  beside it as `ptt.unpacked.exe` (2.5 MB); both are in MANIFEST.sha256. Debug build
  (`msvcr71d.dll` ships; `0xcccccccc` stack fill, `__RTC_CheckEsp` everywhere).
- **Imports:** KERNEL32, ADVAPI32, BASS, d3d9, DINPUT8, GDI32, ijl10, libpng13, USER32.
  **No d3dx9_xx.dll: D3DX — including its HLSL compiler — is statically linked**, so the
  Wine oracle needs no Microsoft DLL (wunderbar needed d3dx9_25).
- **Audio is BASS** (`bass.dll` ships), not Ogg + DirectSound. `track.ogg`: Vorbis, 2 ch,
  44100 Hz; `BASS_Init(1, 0xac44, …)` at 0x5e0f0b; `BASS_StreamCreateFile(0, file, 0, 0,
  0x40000)` — no float flag, so the stream is 16-bit: 4 bytes per sample frame.
- **No `demo.xml`:** the timeline is compiled in (the scene XMLs are referenced by path).
- **Display:** `config.xml` asks 640x480x32 fullscreen @ 85 Hz. CreateDevice (recorded):
  HAL, flags 0x40 = HARDWARE_VERTEXPROCESSING (corrected: 0x20 is software), **no FPU_PRESERVE** — so x87 runs at 24-bit
  precision and the float32-per-operation arithmetic of wunderbar applies; D24S8 auto
  depth-stencil; windowed 640x480 X8R8G8B8 under Wine.
- **Shaders:** `DX9Shaders/` is HLSL source. The engine compiles vertex shaders to
  **vs_2_0** (wunderbar: vs_1_1) and pixel shaders to ps_2_0. The opcodes used by the 17
  shaders created by 8 s are all ones shared/d3d9 already translated.

## The clock

**The show clock is the music position.** `FUN_005e0e70` (the player's time getter):

```
if (stream == 0) return [0x6ea314] (= 0.0f);
return BASS_ChannelBytes2Seconds(stream, BASS_ChannelGetPosition(stream));
```

Its only caller is `0x5e1770` (a thin wrapper), called from `0x5e3f90` and `0x5e4000`. No
QueryPerformanceCounter timer feeds the show time — unlike wunderbar, where a QPC timer
was the show clock and the music only fed the spectrum. QPC/QPF are still used (engine
timer); `GetTickCount` is referenced only from the C runtime (0x601cfe, 0x6902d8).

**Animation also integrates per FRAME.** With the clock held at 8 s, the screen keeps
changing (the "SCENE EVENT 2004" overlay slides; later frames go white). So a frame is a
function of the clock schedule AND the number of frames — the recorder steps a fixed
schedule and records a fixed iteration, and a port must replay the same schedule.

## The oracle (work/oracle)

- `run.sh` runs the release under Wine 8.0 (haujobb-winebox), windowed, null ALSA. The
  PACKED original runs as shipped (first light 2026-11-29: window
  "-[ PUSH THE TEMPO (Party version) ]-", 640x480, loading screen then part 1).
- `WBHOOK=1` runs the UNPACKED image with `ptthook.dll` as the ijl10.dll proxy
  (ptthook.c — adapted from wunderbar's wbhook.c):
  - import slots patched BY ADDRESS (the unpacked image's import name tables are zeroed),
    each guarded by `GetProcAddress`: QPC 0x7747b8, QPF 0x774654, PeekMessageA 0x774878,
    BASS_ChannelGetPosition 0x7745a8, Direct3DCreate9 0x7748e0;
  - frame tick = the main loop's PeekMessageA (call 0x507dc3, return **0x507dc9**; loop
    0x507db7–0x507e50 until WM_QUIT);
  - `WB_CURSOR=1`: BASS_ChannelGetPosition reports round(showSeconds·44100)·4 bytes, where
    showSeconds is the stepped frame clock (the music position IS the show clock here);
  - shader bytecode dumped at CreateVertexShader/CreatePixelShader (no D3DX import to hook);
  - **the recorded frame's own back buffer** read back before Present → `wbframe.bin`.
- First recording `out/g8` (0.1 s steps, hold 8 s, frame 84): 19 draws, 11 shaders,
  31 textures. **Replayed through shared/d3d9 it matches its own back buffer to 0.558
  levels mean, max 3, 0.00% of pixels off by more than 8** (`work/verify/replay-frame.mjs`).

## The timeline (work/tools/extract-timeline.mjs → web/js/nds/timeline-data.js)

Compiled in, not a script. Four layers (`layer`, `flits`, `smerrig`, `hulp`, Player::AddLayer
0x5e14c0); **331 sync cues** (FUN_00513260, timecodes "00:MM:SS:mmm" → float32 seconds by
FUN_00507580) added to EVERY layer first; then eight AddEffect(name, start, stop) calls
(0x5e3ef0). The earlier sandbox port read only the AddEffect calls and concluded that no
sync ever fires — the cue sheet says 331 per layer (params 0..8).

**The player consumes at most ONE event per layer per frame** (0x5e4000): the first event
in vector order with last ≤ t ≤ now is handled and erased, and `last` is not advanced that
frame. A start sets the effect's start time to the frame clock, not the cue time; stop
events (type 1) are consumed and ignored; a sync calls the current effect's Sync(param,
now − start). Because the 331 cues precede the effect starts in each layer's vector, a
coarse clock builds a backlog: at 0.5 s per frame the cues arrive faster than they drain and
the later effects never start (recordings g47 … g82 still show Bloem, and the port, running
the same queue, draws exactly the same). Recordings meant to show the later parts use a
0.2 s fast-forward (f<T>, work/oracle/record.sh FF_US). Live, at display rate, the queue
keeps up.

## Effects and engine

Effect specs: `effects-a.md` (PercussionFlits, Smerlap, Bloem, Outtro, Solar) and
`effects-b.md` (EnormBot, IetsMinderBot, Spikes, Greeble); mesh build: `mesh.md`. Notable:
- **0x508ce0 is cosf and 0x50ab30 is sinf** (the CRT routines run fcos / fsin): the sandbox
  symbol table had them swapped, which made its axis matrices look like "sin on the
  diagonal". Matrix3::SetRotation is the standard (Rx·Ry)·Rz.
- Every matrix reaches the shaders transposed (D3DX column-major packing of the engine's
  row-major, column-vector matrices); the port keeps the transposed form throughout
  (web/js/engine/math.js). Object-space positions use the transposed world matrix (no
  inverse), as in wunderbar. Normalise = reciprocal then multiply (0x55cdb0); the look-at
  normalises all three axes (0x5770e0).
- The mesh build ignores the files' normals and texcoords and generates both; the v5
  unweld reads past the end of its own UV array for some corners. Those floats are heap
  bytes, identical in every recording (7 of 7 for Bot): the bake takes them from the
  recordings as OBSERVED data (bake-assets.mjs "HEAP READS"); without them the lit pass
  differs on those triangles (g27.5: 5.35 → 1.77 levels).
- Greeble's Render ignores its time argument and reads the engine's QPC timer, ticked at
  every Scene::Update. Under the recorder that timer equals the stepped clock; live, the
  original's counts the load time too.
- Outtro posts WM_QUIT (IAT 0x774870, HYPOTHESIS PostQuitMessage) once its local time
  exceeds 6 s; the do-while main loop renders one more frame and ends.
- The loading screen is FUN_00506ae0, called by main at 0x507a03 before any effect is
  constructed: material "LoadingScreen", map 0 `loading.jpg`, pass Overlay, lightAmbient
  (1,1,1,1), Overlay.Create(1,1,true); Clear, BeginScene, DrawOverlay, EndScene, Present.
  It is the only Present before the main loop. The recording `loading` (ptthook
  WB_D3D_LOADING=1: armed from CreateDevice to the first Present) holds exactly that one
  draw; port-vs-oracle passes on it (web/js/nds/loading.js).
- Solar's overlay is a full-screen quad (Overlay.Create(1,…)) with the rotation in clip
  space, so the 512x512 logo is drawn 4:3 and shears as it turns. That is what the
  original does and what the port does at scale 1. The remaster (demo.squareSolar) scales
  clip x by 3/4 after the rotation: the logo is 1:1 and rigid. Per the graphics artist,
  this was never intended.

## Oracle hazards found while recording

- `BASS_STREAM_AUTOFREE`: under the null audio device the real stream reaches its end after
  a few minutes of wall time and BASS frees it; Bytes2Seconds then returns −1 for every
  later frame. ptthook no longer plays the stream under the cursor model, and record.sh
  rejects any recording with a −1 clock.
- One texture (`roest.jpg`, Spikes' plate) is created only at its first draw; it is baked
  only once a recording of the Spikes part exists.

## Reading tools

- `work/tools/re.py` — wunderbar's reading aid pointed at `ptt.unpacked.exe`
  (`asm`, `fn`, `xref`, `str`, `f32`, `c`, `index`).
- `work/tools/ghidra-export.sh` — Ghidra 11.3.2 (native arm64 decompiler image) →
  `work/re/out/ptt.c` / `ptt.dis`: 16,005 functions. Reading aid only (METHOD.md §3).

## Prior work

The bundle the owner supplied (a sandbox port, branch claude/push-tempo-demo-port-rc0e5q,
HEAD 549816a; cloned beside the bundle) has `docs/symbols.md` and
`docs/timeline-recovery.md` with addresses. They are leads to re-check against this
binary, not evidence. Its part boundaries (0, 27.0, 54.479, 81.731, 108.96, 136.1 s) are
the first thing to confirm from the code.

## Next

1. Read the player/timeline (`0x5e3f90`, `0x5e4000`, NDS_EffectLayer) and the effect
   vtables; map 2004 engine functions to their wunderbar 2005 counterparts.
2. A replay gate over every recording (as wunderbar's replay-all) once there are several.
3. The port: web tree, vendoring shared/d3d9 (and moving its evidence record to
   repository level so both productions' copies are in scope).
