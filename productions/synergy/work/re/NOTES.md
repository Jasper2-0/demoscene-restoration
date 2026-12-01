# synergy (Nosferatu) — reverse-engineering notes

- demozoo: https://demozoo.org/productions/25097/
- pouet: https://www.pouet.net/prod.php?which=1896
- original: https://files.scene.org/get/parties/2001/mekkasymposium01/in64/nsf-synergy.zip

## Triage

(Read every .nfo/.txt/file_id.diz first — see METHOD.md §1. Identify the
packer, parse the PE, find where the data lives and what it links against.)

### First pass (2026-11-29)

- **Release:** `synergy.exe`, 60,928 bytes packed and 180,224 unpacked (.text 0x10fb8,
  .rdata 0x1668, .data 0x18000). Also "DON'T readme .txt", ms2001.nfo and scene.org.
- **Credits (the readme):** crash and ravity code, No-XS music, allodox textures. Pouët
  lists only ravity and No-XS.
- **The readme:** "hacked together in a few days … no demosys … everything coded from
  scratch"; sync "done manually using a set of sync-points"; GeForce-only; `-win` for
  windowed mode (the string is in the exe).
- **Title strings:** "Synergy by NosferatU (c) 2001 -<<[ Fps : %i ]>>-" and
  "[NosferatU 2001] - Fart in motion".

- **Packer:** UPX (1.07 strings in the original). `work/unpack.mjs` unpacks it beside the
  packed exe, and MANIFEST.sha256 pins both.
- **APIs:** d3d8.dll (Direct3D **8**), WINMM (waveOut: the music is synthesised in the
  exe), GDI32, USER32, MSVCRT. No music or sound DLL. Sonnet (threestate, Assembly 2001
  64k) already has a Direct3D 8 fixed-function layer over WebGL2
  (`productions/sonnet/web/js/minid3d8.js`, its API in MINID3D8_API.md, 116 assertions in
  its test). It covers the subset of IDirect3DDevice8 that Sonnet uses; whatever this exe
  needs beyond that is still to be found. These target GeForce 256-class cards (readme:
  "GeForce 256 or better"), which have no vertex shaders, so they are almost certainly
  fixed-function too.
- **Music:** an embedded XM module, "Extended Module: Nosferatu Intro" (the same title in
  both exes). Sonnet also has an FT2-accurate XM replayer (`productions/sonnet/web/js/xm.js`,
  ported from ft2-clone). Whether this exe's own player behaves like FT2 is unknown, and
  its output is the oracle.
- **The music is the same in both:** same XM title, same musician (No-XS); the remix
  reworks the visuals.

- **Under Wine (winebox, llvmpipe, `-win`):** it renders at 800x600. Seen at 10 s: white
  hexagon particles over teal with a light band. Seen at 30 s: a blue swirl. Between 20
  and 40 s of wall time it dies with "Unhandled illegal instruction at 6CD88289", which is
  in a DLL, not the exe (0x40xxxx). Suspect: an instruction qemu-i386 does not emulate (a
  3DNow!/SSE path in a system DLL, or the CPU detection choosing one). This needs finding
  before an oracle can cover the whole show.

## It runs under Wine, once one bad texture-stage value is caught (2026-11-29)

The 20–40 s crash in the first pass is NOT a missing instruction. The faulting address is
in wined3d.dll (Wine 8.0, base 0x6CC80000, +0x108289), in `wined3d_ffp_get_fs_settings`:
`movzbl 0x6ce74ac8(%eax)`, a table lookup indexed by a texture-stage OP, with eax =
0x3e21af28. Under qemu-i386 the out-of-range load surfaces as "illegal instruction".

The value comes from the exe. The recorder (work/oracle/synhook, v0) logs it:
`INVALID SetTextureStageState frame=162 stage=1 type=1 value=0x3e21af28 caller=004070A0`,
and the same on every frame after. That caller is the call at 0x40709a:
SetTextureStageState(1, D3DTSS_COLOROP, [ebx+0x130]). [ebx+0x130] holds the float 0.158
where a D3DTOP (1..26) belongs. A GeForce 256 driver in 2001 tolerated it; wined3d indexes
a table with it. The recorder replaces it with D3DTOP_DISABLE (SYN_TSS_FIX=0 passes it
through) and **logs every replacement**. With that, the whole intro runs: 603 Presents,
then it exits by itself after ~120 s of wall time (work/oracle/out/v0).

UNKNOWN: what the original hardware did with COLOROP = 0x3e21af28 on stage 1. DISABLE is
a guess that keeps Wine alive. Until it is settled, the recorded frames are not evidence
for stage 1 of the draws that use it (from frame 162). What [ebx+0x130] is meant to hold
is the first thing to read. The function is FUN_00407036, the intro's draw-object routine. For
a material of type 3 (`*(*mesh + 8) == 3`, two textures) it binds texture 1 (FUN_004073aa),
then sets stage 1 COLOROP = object[0x4c] (byte +0x130), COLORARG1 = TEXTURE (2), COLORARG2 =
CURRENT (1), and after the DrawIndexedPrimitive puts COLOROP back to DISABLE (1). So +0x130 is
a per-object blend op for the second texture, and on at least one object, from frame 162 on,
it holds the float 0.158 instead: never set for that object, or overlapped by a float field.
Who writes +0x130 is the next question.

Recorder plumbing: the exe imports one d3d8 function (Direct3DCreate8). work/oracle/run.sh
(SYNHOOK=1) renames the import "d3d8.dll" to "synh.dll" in the STAGED unpacked image (same
length; asserted exactly one occurrence) and puts synh.dll beside it.

Under Wine with -win, CreateDevice is windowed: back buffer 792x573 (the window's client
area), X8R8G8B8 (22), D16 auto depth, swap DISCARD.

## The clock and the frame (2026-11-29, from the decompile; addresses are the unpacked image)

- **The show clock is QueryPerformanceCounter.** The timer object (ctor FUN_0040828e)
  stores QPF at +0x1880 and QPC₀ at +0x1888. FUN_004084a4 returns (QPC − QPC₀) / QPF as
  float10, and FUN_00408485 re-bases QPC₀ (its one caller is 0x407bfa, the start of the
  show).
- **waveOutGetPosition is NOT the show clock.** Its one caller is FUN_0040ef15, the music
  thread's refill loop: it converts the play position to a buffer index and mixes and
  queues buffers (FUN_0040ed9d) until it has caught up, with Sleep(5) between checks. The
  visuals never read the music position, so music and picture are tied only by both
  starting together.
- **Main loop** (FUN_0040287e): PeekMessageA (call 0x4028db, return 0x4028e1), Translate/
  Dispatch, then FUN_00407a61 until WM_QUIT. FUN_00407a61 calls SetCursor(0) unless
  windowed, then FUN_00408567 (the frame), then FUN_004076a3 (Present, device vtable +0x3c).
- **The frame** (FUN_00408567): t = clock; FPS into the window title every 20 frames
  ("Synergy by NosferatU (c) 2001 -<<[ Fps : %i ]>>-"); then, while t <= end (+0x1910,
  initialised to 0x51ba43b7 = 1e11 and presumably set later), FUN_00402688(track, t) for
  four tracks of 0x2c8 bytes each; past the end, PostQuitMessage(0).
- **Text:** the greetings ("we respec…") are GDI text (CreateFontA, TextOutA into a
  CreateDIBSection). Wine's font rasteriser is not Windows', so those textures will
  differ from what the original showed on Windows. They need their own oracle, not Wine.

Next: a recorder that steps QPC per main-loop pass (ptthook's method: hook QPC/QPF and
PeekMessageA by IAT slot; slots QPF 0x412040, QPC 0x412044, PeekMessageA 0x412114) and
traces the whole D3D8 frame (state, transforms, textures, vertex data), so a frame at
show time T can be recorded and the port compared draw by draw.
