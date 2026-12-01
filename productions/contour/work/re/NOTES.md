# Contour (The Black Lotus, 1999) — reverse-engineering notes

## Where it stands (keep current)

- **Intake, 2026-11-30.** prod.json pinned (Demozoo 51, Pouët 31; the Demozoo API refused us,
  HTTP 403, so fields are hand-filled from the pages). Originals fetched and sha256-pinned:
  `originals/tbl/tbl-contour.zip` (scene.org group dir) and `originals/tbl/contour.exe` (Takeover
  1999 party dir). No port code yet, no oracle, no gates.
- **Prior work imported, not yet reproduced:** the demoscene-archeology sandbox's analysis
  (2026-07-25) is in `archaeology-2026-07.md`, `jace-effects-2026-07.md` and `strings-2026-07.txt`.
  It decodes the FILEDAT container (44 records), the ARSE scene format, the 89-record timeline (cue
  times 0..108.5 s), per-coder attribution from class names and constructors, and three of Jace's
  effects as closed-form maths (bloem, rogplay, grid1fx). Every claim there is HYPOTHESIS/OBSERVED
  here until a committed extractor or gate in this repository reproduces it. The sandbox's WebGL
  zoomer is a recreation with a deliberately *aligned* finale (TBL's stated intent), not the release's
  behaviour: in this repository it can only be a remaster behind a switch, never the port.
- **Extractor done:** `work/tools/extract-filedat.mjs` (gate filedat-extract, sabotage bites) walks
  the PE resource tree of the pinned exe to FILEDAT (#104, language 1043), decodes the container and
  unpacks it to work/unpacked/filedat/ (gitignored) with a committed manifest
  (work/verify/filedat-manifest.json). It reproduces the sandbox's reading independently — 5,700,956
  bytes, 44 records, 43 files, saftext/fx12.jpg twice with identical bytes — and all 43 files are
  byte-identical to the sandbox's extracted copies.
- **Oracle spike done** (work/oracle/spike.sh, see "Running the original" below): it runs under Wine,
  draws through IDirect3DDevice3, and its show clock is the AUDIO position.
- **Oracle: time is an input** (work/oracle/run.sh + ctwinmm/, see "The oracle" below). A stand-in
  WINMM.dll (the exe untouched) is the audio device; frame N is the Nth Flip, the clock steps per
  Flip, the frame's pixels can be grabbed. The whole show runs and the exe EXITS by itself after
  Flip 1926 (playUs 192.5 s at 100 ms steps); two whole-show runs: all 39 grabs byte-identical
  (work/tools/compare-grabs.mjs). No extractor reads oracle output yet and there is no gate: the
  recordings need the container and are gitignored.
- **The port: done (2026-11-30).** Every effect is ported (web/js/effects/: jace, bally, nixfx
  contlogo + TimScene, nixfx zoomer, scid Letters; work/re/effects/*.md) on the engine of
  work/re/ENGINE.md (web/js/engine/). The original's Direct3D calls, recorded WITH values by the
  oracle's tracer (ctwinmm/d3dtrace.c), are reproduced exactly: 457 of 457 traced frames identical,
  call for call and bit for bit, over 6 runs (plan-vs-oracle.mjs; hermetically plan-digests.mjs
  against oracle-plan.json). Pixels: 78 grabs, mean 99.08% within 4 steps of 565, every frame ≥ 91.3%
  (frames-vs-oracle.mjs; thresholds in prod.json). Evidence: contour.show [PROVEN] with four records
  stating what is not covered (untraced steps, audio, the exit mechanism, uninitialised values).
  Build: scripts/build-contour.sh → dist/contour-webgl. Page: the repo's regular launcher with a
  loading bar; the show ends where the exe exits (192.5 s, engine/mp3end.js).
- **Where the oracle is wrong (2026-11-30).** The oracle's pictures are Wine's rendering, not real
  hardware's. Texture wrapping (D3D6 WRAPU/WRAPV) is missing in Wine and present in the port (ENGINE.md
  "Drawing it"); found from the original's look, confirmed on the party capture
  (work/reference/contour_party.avi, 640x480 25 fps, 192.52 s — the show's length: aligned at 0,
  ASSUMED). The call stream is unaffected (it is what the exe computes); only the drawing differs.
  Other known Wine-vs-hardware differences are listed in evidence record contour.wine-rendering.

## Originals

- `tbl-contour.zip` (5,974,079 bytes): `contour.exe` dated 1999-06-06 22:37 plus a scene.org banner.
- `contour.exe` from the party directory: **byte-identical** to the one in the zip and to the
  sandbox's copy (sha256 390d2158…). The sandbox README read the PE timestamp (1999-06-06 09:40
  UTC, the morning after the 5 June release) as "most likely a post-party build"; scene.org files the
  same bytes as the party version, so either this build is what ran in the compo or the party upload
  was replaced. UNKNOWN.
- Capture candidates (prod.json): the party's own `contour.avi` on scene.org (28.5 MB) and two
  YouTube ids that disagree between Demozoo (ky4C5otPfwQ) and Pouët (G7SSi5hiMUw). None fetched.

## Graphics API (OBSERVED, first look)

The exe imports DDRAW.dll (no d3dim/opengl32 import), WINMM.dll, USER32, KERNEL32. Its .rdata holds the
interface GUIDs IDirectDraw/2/4, IDirectDrawSurface4, IDirect3D/2/3, IDirect3DTexture2 and the
HAL/RGB device GUIDs — and none of the DirectX 7 ones. That points to DirectX 6
(IDirect3D3 → IDirect3DDevice3, DrawPrimitive) rather than the D3D7 that `shared/threestate`'s
minid3d7 implements. Caveat: dxguid.lib links GUIDs a program never uses, so which interfaces are
*called* is for the oracle recording to say.

## Running the original (2026-11-30, work/oracle/spike.sh, OBSERVED)

- **No sound card, no demo.** In the container (no ALSA device) WINMM's wave output fails and the
  exe shows "crappy sound card detected...quitting now..." and exits (spike1). A null ALSA PCM
  (`pcm.!default { type null }`) lets it start.
- **What it calls (spike2, 120 wall s):** SetDisplayMode 640x480x16 (ddraw4), then every 3D call
  through IDirect3DDevice3 (Wine routes them into its d3d_device7 implementation, hence the
  paired trace lines): DrawPrimitive 14,112, DrawIndexedPrimitive 3,290, SetRenderState 33,580,
  SetTextureStageState 10,253, SetTransform 7,995, SetTexture 7,906, viewports, and 1,384
  BeginScene/EndScene/Flip — DirectX 6 confirmed in use, not just linked. ~11.5 frames per wall
  second under i386 emulation with llvmpipe.
- **The show clock is the audio.** The exe imports no timeGetTime, QueryPerformanceCounter or
  GetTickCount — only timeSetEvent and waveOutGetPosition (+ waveOutOpen/Write/Prepare/Reset/
  Close, Sleep, CreateThread). The null PCM swallows audio at once, so the position races: the
  demo shows mid-show content (a lit, textured scene) at 40 wall seconds, and around 60 s a
  second thread dies on an "illegal instruction" at 0x404058 — `movb 0x3(%eax),%cl`, a byte read
  through an advancing pointer next to the MP3 decoder (0x405000..0x408000): the decoder ran off
  the end of the 3:14 MP3 (QEMU reports the access fault as an illegal instruction). HYPOTHESIS
  until the hook shows the decoder paced and the crash gone.
- **Consequence for the oracle:** time must be an input — waveOutGetPosition reporting a modelled
  position, waveOutWrite buffers completed on that same clock, timeSetEvent callbacks fired per
  step — as the wunderbar/push-the-tempo hooks do for QPC and the music cursor. Those hooks enter
  as a proxy for a third-party DLL the exe imports (ijl10.dll); contour.exe imports only system
  DLLs (KERNEL32, USER32, WINMM, DDRAW), so it needs another door: a native proxy winmm.dll over
  Wine's builtin (WINEDLLOVERRIDES=winmm=n,b), or a copy of the exe with one added import.

## The oracle (2026-11-30, work/oracle/run.sh + ctwinmm/, OBSERVED unless marked)

**How the original keeps time** (disassembly of the pinned exe; addresses are VAs):

- The show clock is `0x402e00`: `waveOutGetPosition(TIME_SAMPLES)` × nBlockAlign plus `[0x44b120]`,
  back to samples, ÷ 44100, as an x87 double. `[0x44b120]` is written only by timeline event type 5
  (`0x403da7`: n × 176,400, i.e. n seconds of 44.1 kHz 16-bit stereo) — a seek the timeline makes.
  Readers: the timeline (`0x403d01`) and a stopwatch object (`0x40e030` start, `0x40e050` elapsed).
- The audio is ONE 256 KiB WAVEHDR written once, looped forever (WHDR_BEGINLOOP|ENDLOOP, dwLoops
  0xffffffff), opened with CALLBACK_NULL (`0x4032b0`). `timeSetEvent(50 ms, TIME_PERIODIC)` runs
  `0x403030`, which decodes MP3 into that ring until it is 256 KiB ahead of the play position
  (`0x403160`; `0x4045f0` decodes, `0x404010` is its frame-sync scan). Event type 4 opens and
  starts the music (`0x4030a0`); 0x403130 stops it.
- Two threads. WinMain's loop (`0x402d31`) pumps messages, runs one timeline pass (`0x403ce0`)
  and sleeps 10 ms; it draws nothing. Every BeginScene/Flip is on a render thread (run "threads":
  767 frames, all on it), which reads the clock itself; Flip is called from `0x417a1b` with one of
  the exe's own locks held (lock class: vtable `0x432388`, lock `0x4087a0`, unlock `0x4087b0`).
- Before the music opens the timeline reads the clock through a closed handle: WINMM answers
  INVALHANDLE (ctwinmm's CHOICE: it leaves the MMTIME untouched; what a real driver or Wine's
  winmm writes there is not observed) and `0x4037c0` multiplies an uninitialised MMTIME — 23 reads
  in each of runs fullshow2, nobarA, nobarB, step10. UNKNOWN whether the value matters.
- **The crash at `0x404058`** (a byte read in `0x404010`, the decoder's frame-sync scan). spike2: on
  Wine's timer thread, ~60 wall s, the null PCM's position racing. Under the oracle WITH the
  barrier: never (fullshow, fullshow2 run to the exe's own exit at playUs 192.5 s). Under the
  oracle with CT_NO_BARRIER=1: in both runs (nobarA, nobarB), now on WinMain's thread, which runs
  the decoder there — with the clock at 211.4 / 214.6 s, PAST the 192.5 s at which the timeline
  ends the show. So the decoder's thread is not what matters; the play position outrunning the
  timeline is. Consistent with the decoder scanning past the end of the MP3 (3:14 per the sandbox,
  not yet extracted here), though `0x40319f` has an end-of-stream branch that should catch that.
  HYPOTHESIS on the mechanism; the probe is the MP3's exact length against the fault's playUs.

**The door.** contour.exe imports 11 WINMM functions and nothing else of it, so the stand-in DLL is
the whole of WINMM — no forwarding to Wine's. `WINEDLLOVERRIDES=winmm=n` binds it (`+loaddll`:
`Z:\tmp\d\WINMM.dll … native`); no other module in the process asks for a WINMM export. The runner
has deliberately no ALSA device: if Wine's winmm were bound the exe would quit with "crappy sound
card detected" (spike1), so a run that plays checks the door.

**The model** (ctwinmm.c header has the detail): frame N = the Nth Flip of the render thread; playUs
(µs since the first waveOutWrite) advances one step right after each Flip; then the render thread
waits, at its first release of the exe's locks, until WinMain has begun and finished a timeline pass
on the new time (waiting inside Flip with the lock held deadlocked: run flip1); the decoder's timer
fires in WinMain's pass for each 50 ms of playUs crossed. CHOICE: playUs = 0 at the first
waveOutWrite; real hardware's offset at the next frame is UNKNOWN. Knobs: CT_STEP_US, CT_START_SECONDS
/ CT_FF_STEP_US, CT_HOLD_SECONDS, CT_GRAB_EVERY/FROM/TO (front buffer after Flip → frames/*.raw,
640x480 RGB565).

**What was checked** (pixel comparisons: `node productions/contour/work/tools/compare-grabs.mjs
<runA> <runB>`, which pairs grabs by playUs and fails if the grabs do not change with time; its
sabotage COMPARE_GRABS_SABOTAGE=flip was seen to fail it):
- Determinism, pixels: runs pixA/pixB (unheld, step 20 ms, every 10th frame 1..391, playUs 0..7.8 s):
  all 40 grabs byte-identical between the runs; all 39 consecutive pairs differ (control).
- Determinism, whole show: fullshow/fullshow2 (step 100 ms, every 50th frame): all 39 grabs, playUs
  0..190 s, byte-identical; fullshow2 completed 1925 barriers in 1926 frames, no timeout.
- Step independence (0..7.8 s only): step10 (10 ms) against pixA (20 ms), paired by playUs: all 39
  byte-identical — there a frame is a function of the show time, not of the step history. Across
  the whole show this is UNKNOWN (effects with per-frame integration would differ).
- The barrier is load-bearing: with CT_NO_BARRIER=1 the render thread drew ~160 frames before the
  timeline opened the music (waveOutWrite at frame 160 against frame 1), the two runs exited at
  different frames (2274, 2304) and both faulted at 0x404058 (above). The barrier's own choice —
  exactly one timeline pass per frame — is a model decision; how many frames real hardware drew
  before the music started is UNKNOWN.
- Determinism, held screen: detA/detB held at 20 s — Xvfb shots byte-identical across runs and wall
  time; held at 21 s it differs.
- Call structure: detA/detB, +ddraw cut per Flip, pointers renamed by first appearance: 611 of 612
  common frames identical (the last was cut off by the run's end). This is structure only: Wine's
  ddraw trace prints POINTERS for vertices and matrices, so a frame-shifted comparison passes too.
  The pixels are the value check.
- Whole show: fullshow (step 100 ms) and fullshow2 both end at frame 1926 / playUs 192.5 s with the
  process exiting (ddraw's DLL_PROCESS_DETACH messages close the trace), no fault, no barrier
  timeout; frame 1001 (100 s) shows the flower, 1901 (190 s) the closing "CONTOUR / the black lotus
  1999" card. Where between 192.5 and 192.6 s the timeline ends the show is not resolved (100 ms step).
- Wall cost: ~6 frames per wall second at 100 ms steps (decoding is on the clock now), ~13 at 20 ms.
