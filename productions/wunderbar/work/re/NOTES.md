# BH-04: Wunderbar — reverse-engineering notes

- demozoo: https://demozoo.org/productions/23422/ (id is Pouet's cross-reference; the Demozoo API answered 403 on 2026-11-27, see prod.json `_confidence`)
- pouet: https://www.pouet.net/prod.php?which=18741
- original: https://files.scene.org/get/parties/2005/evoke05/demo/wunderbar.zip
  sha256 `445d191daa74deb9af5d24ebc8e5f37391de8b314d5d8e83aa82c861937227c6`, 10,956,099 bytes
- exe: `BH04 wunderbar.exe`, sha256 `2b6716f432cc980c1f121c52a4791bde0091827a86a11867cdbd262c69e54500`, 3,751,936 bytes

Rehydrate: `node tools/fetch/originals.mjs wunderbar && node productions/wunderbar/work/unpack.mjs`
(317 files, verified by `work/MANIFEST.sha256`; `--verify` re-checks an existing tree).

Status words below are AGENTS.md's. Nothing here is a port; there is no `web/` code yet.

## Triage (2026-11-27)

What the release says about itself — all read off the archive, none of it interpreted:

- **No packer, no container.** PE32, linker 7.x, timestamp Sat Aug 27 23:49:28 2005. The
  zip is the author's data directory as it stood: 208 loose files plus 109 files of
  Subversion working-copy metadata under `DX9Shaders/.svn/` (repo `svn://…/S404/Data/DX9Shaders`,
  revision 253, last-author `arjan`).
- **It is a DEBUG build.** `.textbss` section and an incremental-link jump table at the
  start of `.text`; PDB path `d:\Development\Noir3D_SVN\Main\Debug\Main.pdb`; `0xcccccccc`
  stack fill and `__chkesp` calls in the code; `_d` variants of the ogg/vorbis DLLs shipped
  beside the release ones. 58 source file names are embedded (`N3D_*.cpp` engine,
  `NDS_Effect*.cpp` demo system, `Effects.cpp`, `Widgets.cpp`, `oggplayerdx.cpp`, …), and
  every failed assertion carries its C++ expression as a string. This is unusually
  readable for a release.
- **Engine: "Noir 3D developed by Arjan Janssen (c) 2004", version 1.0, compiled
  Aug 24 2005** (banner in the shipped `log.txt`). The editor's About box names
  "Squadron 404 Editor / for the NOIR game engine / (c) 2005 / Arjan Janssen / Niels Keetels".
  Credits (from the repository owner, 2026-11-29 — Pouet and Demozoo are wrong here,
  crediting skrebbel alone): code bälle & blöckchen, graphics mädchen, music skrebbel.
  Bahnhof is the joke-production alter ego of the Dutch group Solar. Which handle goes
  with which name in the About box is not established here.
- **Direct3D 9 with HLSL.** Imports: `d3d9.dll`, `d3dx9_25.dll` (NOT shipped — needs the
  DirectX redistributable of the time), `DINPUT8.dll`, `DSOUND.dll`, `libpng13.dll`,
  `ijl10.dll`. The 38 shaders in `DX9Shaders/` are HLSL **source text** (`.vsh`/`.psh`),
  compiled at load. `bass.dll` is in the zip but is not imported, and no string in the
  exe names it; audio is the engine's own Ogg player over DirectSound
  (`oggplayerdx.cpp`, static libVorbis "20020717").
- **The show is data.** `demo.xml` is the timeline: 6 layers, events with start/stop
  seconds naming effects, linear interpolations of named effect parameters, and 7
  `SpectrumBinding`s that drive parameters from the audio spectrum. 22 effect names are
  used by `demo.xml`; the exe registers 26 (`log.txt`), so `HierarchyTest`, `Frame`,
  `Frame2`, `Frame3` are registered and unscheduled.
- **Music:** `oggs/verdammt.ogg`, 154.517 s, 44.1 kHz stereo Vorbis. The last timeline
  stop time is 152.864 s. `oggs/loading.ogg` (25.835 s) plays during loading.
- **Geometry:** three `.surf` meshes (magic `EF BE AD DE`), referenced by `scenes/*.xml`
  (`Hedra01` 10082 verts / 60480 indices, `Hedra02` 5904 / 36000, `Hedra03` 12300 / 74148).
  Format not yet read. The procedural effects (Plasma, Harmonics, BlobTunnel,
  StaticTunnel, UglyObject) have no mesh on disk — their geometry is code.
- **config.xml:** 800x600x32, fullscreen, VSync on.
- **The shipped `log.txt` is the author's own run** on an ATI adapter, start to finish
  (ends with the `'Finish'` exception from `NDS_EffectManager.cpp:219` and teardown). It
  records the effect start/stop order as executed and 8 `CreateTexture` failures. It is a
  free, if coarse, oracle for sequencing: OBSERVED, one machine, one run.

### Consequences for the method here (not yet acted on)

- The repo's oracle path is the GL call stream under Wine (`tools/winebox/`). This is
  Direct3D 9; under Wine the GL stream is wined3d's translation, not the program's calls.
  A D3D9-level trace (apitrace supports d3d9) is the equivalent observable. The exe DOES
  run under Wine 8.0 with Microsoft's `d3dx9_25.dll` and a null audio device
  (`work/oracle/editor-run.sh`, 2026-11-27).
- Spectrum-bound parameters make frames a function of the audio analysis, not of time
  alone. The analyzer (`SpectrumAnalyzer` class) must be recovered before any effect that
  binds to it can be called authentic.
- Shader source ships as text, so the per-pixel arithmetic of every material and
  post-process is an artifact fact, not a reconstruction. What remains to recover is what
  the engine feeds those shaders.

## The editor, and the command-line switch

**Question.** One of the original coders recalls a command-line switch that opens the
editor. How is the editor opened in the released exe?

**Answer for this binary: there is no switch, because nothing reads the command line.
The editor is compiled in, is constructed on every run, and is hidden by one
unconditional call.** Machine output, `node productions/wunderbar/work/tools/check-editor-entry.mjs`,
2026-11-27, exit 0:

```
ok    F1  GetCommandLineA IAT slot 8c172c: referenced at [6c54e6, 6f2114] — one call (6c54e4) and one import jump stub (6f2112)
ok    F1b  the jump stub 6f2112 is reached only from thunk [51ccab], which has callers [] and stored pointers [] — dead
ok    F2  the result is stored at 8c0eac; that address appears at [6c54eb, 6d99ad, 6d99be, 6d9ca9, 6d9cb1, 6d9cbe] and nowhere else in .text
ok    F2b  the parsed count/vector are stored at 8bf284 / 8bf288 and are WRITE-ONLY: sites [6d9d42] / [6d9d4b]
ok    F3  WinMain is 54ce40 (startup call at 6c5582, ret 0x10); [ebp+0x10] (lpCmdLine) operand sites inside it: []
ok    F4  toggle 5c09e0 is reached only through thunk 518ba6, which is called only at [54cbec]; stored pointers to either: []
ok    F5  no direct jump from [54c2d0, 54cbec) lands past the call inside the function: [] — the toggle runs once, unconditionally, before the loop

the toggle call: VA 54cbec, file offset 0x3dbec, bytes e8 b5 bf fc ff
PASS  all facts hold for exe 2b6716f432cc…
```

What each status is:

- **PROVEN (bytes, direct references only):** the command line has no consumer. The only
  call to `GetCommandLineA` is in the startup stub; the pointer it saves is touched at six
  sites, all inside two startup routines; the parsed `argc`/`argv` globals are written
  once and never read; `WinMain` (`0x54ce40`) never touches its `lpCmdLine` argument and
  calls its init routine (`0x54c2d0`) with no arguments.
- **PROVEN:** `0x54c2d0` constructs the editor object unconditionally (`call` at
  `0x54cace` → `0x5bfa50`, the function that builds the "Squadron 404 Editor" window with
  its Entities / Spectrum / About / Settings / Timeline panels), loads `demo.xml`, starts
  `verdammt.ogg`, then calls `0x5c09e0` on the editor exactly once (`0x54cbec`) and falls
  into the message loop at `0x54cbf1`. `0x5c09e0` has no other caller and no stored
  pointer.
- **OBSERVED (disassembly of `0x5c09e0`, read by hand, not machine-checked):** it is a
  three-way toggle. It reads a byte flag at `+0x9a` of the object at `editor+0x2c`,
  writes back its negation through a setter (`0x5ee9c0`) that then makes one of two
  virtual calls depending on the new value; it does the same to a flag on a singleton
  (`0x5c0c40`) and passes the negation to `0x5ddf80` on `editor+0x18`. The loop's
  per-iteration call `0x5c0a70` branches on the same `+0x9a` flag.
- **HYPOTHESIS:** `+0x9a` is "visible", the widget is constructed visible, and this one
  toggle is what hides the editor and lets the demo run — i.e. the source was
  `Editor editor; … editor.toggle();` with the toggle (or a branch around it) controlled
  by something that is not in this build. Support: a constructor at `0x5ed039` writes 1
  to `+0x9a`; the released exe visibly runs the demo. Not established: that `editor+0x2c`
  is an instance of that constructor's class.
- **UNKNOWN:** whether a switch existed in other builds. A recollection of one is
  compatible with all of the above if it was a compile-time define, or was added to the
  engine after 2005-08-27. The shipped binary cannot answer that.

**Tested 2026-11-27, and the prediction held.** Replacing the five bytes at file offset
`0x3dbec` (`e8 b5 bf fc ff`) with `90 90 90 90 90` leaves the editor on screen. Both runs
under Wine 8.0 in `haujobb-winebox`, same staging, same 100 wall seconds, the only
difference being those five bytes (`work/oracle/editor-run.sh <control|patched>`):

| | exe sha256 | window | what is on screen at wall second 60 |
|---|---|---|---|
| control | `2b6716f4…4500` | 800x600 "BAHNHOF - Wunderbar!" | the demo, full window |
| patched | `beb0ebf5…d983` | 800x600 "BAHNHOF - Wunderbar!" | the editor: a panel list (Scene Graph / Material / Entities / Spectrum / About), a tool column, a viewport labelled "User" showing the same demo frame, and a Settings / Timeline / Spectrum tab strip with "Demo duration" and Red/Green/Blue/Alpha sliders |

Screenshots: `work/reference/editor-patch/control-60s.png` (sha256 `bd6a8591…73b4`) and
`patched-60s.png` (`2bb5673a…00e7`) — gitignored, regenerate with the runner. Both runs log
the same 12 effect starts in that window, so the patched exe is still playing the show
inside the editor's viewport.

What this establishes, and what it does not:

- **OBSERVED (one environment, software GL under emulation):** with the toggle call
  removed, the editor is visible from the first rendered frame and stays visible. The
  HYPOTHESIS above — that the widget is constructed visible and the single toggle hides
  it — predicted exactly this and nothing observed contradicts it.
- **NOT TESTED:** whether the editor is *usable*. No input was sent; no panel was
  opened, nothing was edited or saved. Mouse and keyboard go through DirectInput 8.
- **NOT TESTED on real Windows / real Direct3D.** The four things it took to get the exe
  running under Wine at all are recorded in the header of `work/oracle/editor-run.sh`;
  the one a Windows user also needs is `d3dx9_25.dll` (DirectX April 2005 or any later
  end-user runtime).

So, for anyone who wants the editor from the release as shipped: set `Windowed="true"`
in `config.xml` and NOP those five bytes.

Also not ruled out: a keyboard path. The toggle having a single caller excludes a hotkey
that calls *it*; it does not exclude code that writes the same flag through the generic
setter `0x5ee9c0`. Next probe if the patch does not behave: enumerate callers of
`0x5ee9c0` whose `this` is the editor's panel, starting from the DirectInput handlers.

### What the check corrected

The first version asserted that nothing calls the `GetCommandLineA` jump stub at
`0x6f2112`, and failed: the incremental-link table has a thunk to it at `0x51ccab`. A
caller search over the linear disassembly had not shown it. The chain is dead (the thunk
has no caller and no pointer, F1b), so the conclusion stands, but the first reading was
wrong about the fact, and the byte scan is why that is known.

## The clock

**The show clock is a wall-clock timer, not the audio position.** Gate `clock`
(`work/tools/check-clock.mjs`) pins the addresses; the semantics were read from the
disassembly by hand and then tested by running.

The chain, from consumer to source:

1. The layer update (`0x6946f0`) decides start/stop by comparing each event's times
   against `EffectManager::time()` (`0x68c6e0`) — see "The timeline evaluator" below
   for the rule, which is a CROSSING test and not the containment test an earlier
   version of this note claimed.
2. `0x68c6e0` is `player->vtbl[+0x18]()`, the Ogg player's slot at `0x69e6f0`:
   `timer->update(); return timer->seconds;`.
3. The timer (table `0x7bdf80`) holds a float64 frequency, an int64 start count and a
   **float32** seconds value. `update` (`0x6435c0`), when running, computes
   `(double)(QPC - start) / frequency` and stores it as float32. `start` (`0x643530`)
   and `set` (`0x643670`) rebase `start = QPC - (int64)(seconds * frequency)`.
4. `QueryPerformanceCounter` has six references in the image: four in that class, one
   import stub, one in the C runtime (C4).

The same per-frame function (`0x68c900`) ends the show: if `time > [manager+0x14]` it
throws the `'Finish'` exception whose text is in the shipped log (line 219 = `0xdb`, the
value pushed at `0x68c986`).

Consequences:

- Sound and picture are two free-running clocks started together. Nothing in this chain
  reads the DirectSound play cursor, so drift between them is not corrected. (The exe
  does contain a `GetCurrentPosition` call, in the sound manager's streaming thread; it
  is not on this path.)
- Show time is a **float32** of seconds. At 150 s its resolution is 2^-16 s ≈ 15 µs —
  irrelevant for scheduling, but it is the value effects receive, so a port must carry
  float32 time, not float64.

**Tested 2026-11-27: the hold works.** `HOLD_SHOW_SECONDS=25` on
`work/oracle/editor-run.sh` replaces `0x69e6f0` with `fld [const]; ret`. With it, the
engine's log for a 100-wall-second run contains exactly three effect starts and no stops:

```
[CORE] Starting effect: UglyObject in layer: Effect
[CORE] Starting effect: Wunderbar in layer: Effect
[CORE] Starting effect: Flash in layer: Flash
```

`demo.xml` at 25 s has exactly these three events open (UglyObject 0.411–38.593,
Wunderbar 19.765–28.643, Flash 18.995–38.593) and no other. The unheld control starts 12
effects in the same wall time.

**The frame is NOT a function of show time alone.** With the clock held, screenshots at
wall seconds 60, 80 and 100 all differ (three distinct sha256; mean luma difference
between 60 and 100 is 62/255). The scene and composition are the same; what moves:

- overall brightness — `Flash.Strength` is spectrum-bound, and the music keeps playing
  while the clock is held;
- the title's warp and the smoke — state integrated per frame, from the engine's other
  timer (`0x57d0d0` reads one each frame) or from frame count. Which, per effect, is
  UNKNOWN.

So an addressable frame needs three things pinned: show time, the spectrum input, and
the frame-delta source. A hold on show time alone gives a known timeline state and an
unknown effect state.

### All three pinned: the original is now a function of (step, hold)

`work/oracle/wbhook/` is a proxy for `ijl10.dll` that (1) replaces
`QueryPerformanceCounter` with a counter that advances a fixed `WB_STEP_US` once per
main-loop iteration — the loop's single `PeekMessageA` call site is the frame tick —
and stops at `WB_HOLD_SECONDS`; both engine timers read it; and (2) replaces the play
cursor the spectrum function reads (`GetCurrentPosition` at `0x69e8ae`) with
`round(showSeconds * 44100) * 4` bytes.

What the spectrum function (`0x69e830`) reads, from its disassembly: it locks
`(0x40 << 2) * 2 * 2 = 1024` bytes of the track's sound buffer at the play cursor and
converts every other int16 to float — 256 samples of one channel — before handing them
to `0x69fd30` (not yet read; the transform).

**Tested 2026-11-27.** `WBHOOK=1 WB_STEP_US=100000 WB_HOLD_SECONDS=25 WB_CURSOR=1`, two
independent container runs of 480 wall seconds each:

- both log `[wbhook] HELD at frame 251, show 25000000 us`;
- the ten screenshots from wall second 300 to 480 are byte-identical within each run,
  and identical between the two runs: sha256 `2c8cae8ed56932e8…54a2de83` for all twenty;
- before the hold the runs are also in step — screenshots at equal wall seconds matched
  in 10 of 12 cases in an earlier pair, which is two free-running containers happening
  to be on the same frame, and is not relied on.

Kept as `work/reference/oracle/show25.000_step100000us.png` (gitignored).

What this is, precisely: the frame the original renders at show time 25.000 s **on a
machine producing exactly 10 frames per second** with the sound cursor exactly in
step. It is a legitimate run of the original and it is reproducible; it is not the
frame a 60 fps capture shows at 25 s, because per-frame integration depends on the
step. A port is checked against it by running the port at the same step. At the
emulated ~1–3 frames per wall second, a 60 fps-step run to 25 s takes about 1500
frames.

Not yet established by this: that `WB_CURSOR=1`'s model matches the real cursor. An
unheld traced run shows the real cursor in the megabytes and monotone (a whole-track
buffer, not a small ring), but under emulation frames are slow and the real cursor
races ahead of show time, so the two were not compared at rate.

### What the hold corrected, twice

1. The first hold run changed nothing — 12 effects started as before — and the
   explanation was not in the engine. The patch had been written 1024 bytes too low
   (`0x18f2f0` instead of `0x18f6f0`), onto the player's slot `+0xc` function, and the
   guard passed because it compared 12 prologue bytes that both functions share. The
   guard is now the sha256 of the whole 103-byte function.
2. Before that mistake was found, the failed run was briefly read as "the effect
   manager must take its time from somewhere else". It does not. The run was the
   instrument's error, and re-reading the consumer (`0x6946f0` → `0x68c6e0`) is what
   showed the chain had been right.

### The spectrum level, as far as this function shows it

In `0x68c900`, after the clock: `spectrum = player->vtbl[+0x20](0, 2)` returns a float
array; the level is `clamp((Σ_{i<16} spectrum[i] / 500000) / 16, 0, 1)`, and each
`SpectrumBinding` then sets its parameter to `min + (max - min) * level`. Constants and
loop bound are pinned by C5; the formula's shape is OBSERVED from the disassembly
(SSE scalar code, single precision). The binding's `Frequency` attribute is **not read
in this function** — all seven bindings in `demo.xml` receive the same level. What
`0x69e830` puts in the array (and what its arguments 0 and 2 select) is not yet read.

## The timeline evaluator

Read from the disassembly of `0x698c60`, `0x6946f0` (layer update), `0x6935f0`
(sub-layer update), `0x691de0` / `0x6921e0` (float / vector interpolation). Hand-read;
the Ghidra export will be held against it. OBSERVED until a state oracle checks it.

**CORRECTION (2026-11-28).** These notes previously said an event is active while
`time >= start && stop > time`. That was a misreading of `0x698c60`'s operand order.
The function is `crossed(x, last, now) = (x >= last) && (now > x)`, and it is called
with the event's start or stop time as `x`, the layer's time at its previous update as
`last`, and the current time as `now`. Effects are EDGE-triggered.

Per frame, for each layer:

```
for each sub-layer: update it                      (below)
now = manager.time()
for each event, in file order:
    if crossed(event.start, layer.last, now):
        layer.current = event.effect; log "Starting effect: …"
        current.startTime = now; current.onStart(now)          // vtbl +0x08
    if crossed(event.stop, layer.last, now):
        if layer.current: log "Stopping effect: …"; current.onStop(now)   // vtbl +0x0c
        layer.current = null
layer.last = now
```

and for each sub-layer (if active):

```
now = manager.time()
if current and crossed(current.stop, last, now): current.apply(current.stop); current = null
for each interpolation, in file order:
    if not current and crossed(interp.start, last, now): current = interp
if current: current.apply(now)
last = now
```

`apply(t)` for a float: `pos = clamp((clamp(t, start, stop) - start) / (stop - start), 0, 1)`,
`value = (stopValue - startValue) * pos + startValue`, each intermediate stored as
float32. The vector form asserts `start <= t <= stop` and lerps per component.

Consequences a port must reproduce rather than tidy up:

- **A layer holds ONE current effect.** An event stopping clears whatever is current,
  even if a different event started it. Events are scanned in FILE order, which in
  `demo.xml` is not time order; abutting events (stop of one == start of the next, e.g.
  38.593) work only because the stopping one precedes the starting one in the file.
- **Nothing happens without a crossing.** A frame that lands exactly on a start time
  does not start the effect (`now > x` is strict); the next frame does.
- **A time jump is not a seek.** Jumping from 0 to 24 s crosses every start AND every
  stop in between within one update: effects that both begin and end in the gap are
  started and stopped in that frame, and a sub-layer takes the FIRST interpolation in
  file order whose start was crossed — and then never releases it if its stop time is
  already behind `last`, blocking later interpolations in that sub-layer. The oracle's
  `WB_START_SECONDS` runs go through exactly this path, so a port compared against them
  must make the same jump through the same code, not initialise state "as of" 24 s.
- One interpolation per sub-layer at a time, which is what sub-layers are for.

The show clock, the spectrum level and its bindings are applied first each frame
(`0x68c900`), then the layers; so an interpolation that is current overrides a
spectrum binding on the same parameter for that frame.

### What the release's own log can and cannot confirm

Gate `timeline-vs-log` steps `web/js/nds/timeline.js` over `demo.xml` and compares its
"Starting effect / Stopping effect" lines with the 96 in the shipped `log.txt`:
identical line for line at 1/200 s and 1/1000 s steps, identical per layer at 1/30 and
1/60 s.

- The global order is frame-rate dependent, and the log dates its own run: "Verlieren"
  starts at 147.024 s in one layer and "Nicht" stops at 147.033 s in an earlier one.
  Layers update in file order within a frame, so a frame spanning both logs the earlier
  layer first; the log has them in time order, so the author's machine was rendering
  those frames less than 9 ms apart.
- The log does NOT discriminate two of the rules above. Sorting each layer's events by
  start time, and making a stop clear only its own effect, both leave all 96 lines
  unchanged (both were written as sabotage modes for the gate and both passed). File
  order and "a stop clears whatever is current" rest on the disassembly alone.
- **Settled by the oracle, 2026-11-28 (recording `g150`):** "a stop clears whatever is
  current" is now OBSERVED as well. The run's 0.5 s fast-forward step from 147.0 to 147.5 s
  crosses UglyObject's start (147.187) and Plasma's stop (147.124) in one update; the
  UglyObject event precedes the Plasma event in the file, so the original logs
  "Starting effect: UglyObject" then "Stopping effect: UglyObject" — Plasma's stop cleared
  it — and at 150 s draws only the Brightness filter's two passes. The port, run through
  the same schedule, draws exactly those two draws (port-vs-oracle g150: PASS, 0.000
  levels). A port that cleared only an event's own effect would draw UglyObject there.

### The effect interface

Every effect class (RTTI namespace `Noir3D::S404`, tables listed by
`work/tools/vtables.mjs S404`) has six virtual slots: `+0x00` destructor, `+0x08`
onStart(time), `+0x0c` onStop(time), `+0x10` the per-frame function, `+0x04`/`+0x14`
shared stubs. Most effects override only `+0x10`.

The layer's render (`0x694320`) calls it as `current->frame(now - current.startTime)`,
a float32 subtraction: an effect sees time LOCAL to its start, and `startTime` is the
clock value of the frame in which the start was crossed — not the event's `StartTime`.
Two runs at different frame rates therefore give an effect slightly different local
times for the same show time.

## Arithmetic: everything is single precision, including the x87 code

The exe mixes x87 (most engine and effect code) and scalar SSE (`movss`/`mulss`, in the
demo-system files). Two facts make both behave as float32:

- **The device is created without `D3DCREATE_FPU_PRESERVE`.** The recorded call is
  `CreateDevice … flags=0x40` (hardware vertex processing only; FPU_PRESERVE is 0x2).
  Direct3D 9 then sets the calling thread's x87 precision control to 24 bits, so every
  x87 add/sub/mul/div/sqrt on the render thread rounds to a float32 mantissa from then
  on, whatever the C source's types were. (Wine's wined3d does the same, which is what
  the oracle runs under.)
- For `+ − × ÷ √` on float32 operands, rounding the exact result to 24 bits equals
  `Math.fround` of the float64 result, so the port writes these as `fround(a op b)`
  per operation, in the original's operation order.

`sin`/`cos` are the C runtime's (`0x53c000` → `0x6bfd44`, `0x53bf70` → `0x6bfbd4`: the
float argument is widened, the routine called, and the result is used straight from the
x87 stack). Under 24-bit precision control the result is rounded to float32 as well.
These are NOT bit-reproducible in a port: `Math.sin` and an x87 `fsin` (and, in the
oracle, the emulator's `fsin`) may differ in the last bit. Differences of one float32
ulp in trigonometric results are expected and are not defects.

Open: code that runs BEFORE the device exists (loading, texture generators) runs at the
C runtime's default 53-bit precision. Whether any of it matters is per case.

## Meshes

`.surf` is read by `work/tools/surf.mjs`; gate `surf` (`check-surf.mjs`) holds it against
the scene XML. Output, 2026-11-27:

```
ok    Hedra01.surf (b37f8a3566ed…, squidy1.xml)  60480 indices = 20160 triangles, 10082 vertices, 10082 referenced, max index 10081, stream5 max |len-1| = 1.36e-7
ok    Hedra02.surf (2e01f2d2a4f7…, Squidy2.xml)  36000 indices = 12000 triangles, 5904 vertices, 5904 referenced, max index 5903, stream5 max |len-1| = 1.40e-7
ok    Hedra03.surf (70c2fdbd32d8…, environment.xml)  74148 indices = 24716 triangles, 12300 vertices, 12300 referenced, max index 12299, stream5 max |len-1| = 1.46e-7
PASS  3 meshes: every byte consumed, counts equal the scene XML
```

Layout: 12-byte header (`DEADBEEF`, length − 12, version 3), then tagged chunks
(`u32 tag`, `u64 size`, `u32 count`, elements). Each file has exactly three: tag
`E0000001` u16 indices, `E0000004` and `E0000005` float32 triples. The tags are the
constants the exe's reader at `0x5513f0` asks for.

- **Established by counts:** tag 1 is the index list, tag 4 the per-vertex positions.
- **Tag 5 is the normal** — no longer a hypothesis. The surface code asserts on each of
  its streams by name, and the expression text is in the image: member `+0x44`
  "positions", `+0x4c` "normals", `+0x54` "tangents", `+0x6c` "texCoords"
  (`0x5523b8`–`0x55247e`). The reader stores tag 5 at `+0x4c`.
- **The files carry no texture coordinates and no tangents; the engine generates both
  before drawing.** REFUTED on 2026-11-28: an earlier version of this note said nothing
  generates them and hypothesised that the meshes are drawn with those attributes
  absent. The recorded draw says otherwise. `Hedra01` is submitted through a 44-byte
  vertex — POSITION float3 @0, NORMAL float3 @12, TANGENT float3 @24, TEXCOORD0 float2
  @36 — and in the dumped buffer 0 of 10082 tangents and 0 of 10082 UVs are zero.
  What had been read correctly was narrower than what was concluded from it:
  `0x54f100` does only re-index a mesh that already has UVs. The generator is some
  other code, not yet found.
- **The parser is confirmed against what the engine submits:** positions and normals
  in that vertex buffer are byte-equal to `Hedra01.surf`'s tag-4 and tag-5 streams,
  10082 of 10082 each, in file order.
- **The generated UVs are a cylindrical map around the X axis.** OBSERVED over all
  10082 vertices of the dumped buffer (2026-11-28):
  `u = 0.5 + x / (maxX - minX)` with worst error 2.3e-7 (the mesh's x extent is
  544.3353, and `1/k` fitted from one vertex is 544.3355), and
  `v = atan2(y, z) / 2π` with worst error 4.6e-8 (range -0.5 .. 0.5, so the seam is at
  -z). The errors are float32 rounding size; the exact operation order, needed for
  bit-equality, is still to be read from the generator. The tangent stream is
  presumably derived from these UVs; not yet examined.

## The Direct3D 9 call stream

`wbhook` (with `WB_D3D=1`) wraps the device the exe creates and logs, for one frame,
every state change, every shader constant with its values, and every draw — plus, for
each draw, the vertex bytes of each bound stream and the indices
(`wbdraw_NNN_*.bin`). Resource creation and all 180 `D3DXCompileShaderFromFileA` calls
(file, macros, profile, bytecode hash, bytecode saved) are logged for the whole run, so
a shader pointer in the frame resolves to a source file. This is the program's own
call stream, not wined3d's translation of it.

**Recording does not perturb the frame.** The run held at 25.000 s with the tracer on
(`WB_D3D=1`, frame 254 recorded, 538 trace lines) produced a screenshot with the same
sha256 `2c8cae8e…` as the two untraced runs.

First reading of that frame (UglyObject + Wunderbar + Flash active), not yet decoded
by a tool:

- device: 800x600 X8R8G8B8 back buffer, D24S8 auto depth-stencil, hardware vertex
  processing (`flags=0x40`), immediate presentation;
- 6 indexed draws: `Hedra01` three times (one ambient pass, then one additive pass per
  light — two lights), one 3940-vertex / 1970-triangle draw (the particle system), and
  two 4-vertex quads;
- shaders are compiled `vs_1_0` / `ps_2_0` with flag `0x20`, and created lazily on
  first use, not at load;
- **a shader constant is uninitialised.** `SetPixelShaderConstantF reg=3` is sent as
  four floats of value −431602080, which is the bit pattern `0xCCCCCCCC` — the debug
  build's stack fill. Which uniform register 3 is in that shader, and whether the
  shader reads it, decides whether this is visible; a release build would send
  whatever was on the stack. Next: the constant-table names from the saved bytecode.

## Replaying a recorded frame in WebGL2

The first port code is the bottom layer, and it is tested without any engine logic:

- `web/js/d3d/bytecode.js` translates the COMPILED shaders (vs_1_1 / ps_2_0 token
  streams, as `D3DXCompileShaderFromFileA` produced them in the recording) to GLSL ES
  3.00, one statement per instruction, same registers. All 180 blobs of a run translate;
  they use 15 opcodes (`mad mul dp3 mov add texld dp4 nrm rsq rcp max slt pow frc expp`).
  Bytecode rather than the shipped HLSL because the engine addresses constants by
  register number, and the register layout is the compiler's.
- `web/js/d3d/device.js` implements the Direct3D 9 calls the original is observed to
  make, with the conventions that change pixels (half-pixel offset, top-row-first
  targets, clip z, winding, BGRA vertex colours).
- `work/tools/d3dframe.mjs` turns a recording into `frame.json` (ops, inherited state,
  shaders resolved pointer → bytecode hash → source file, textures resolved to the
  engine's own names by creation order).
- `work/verify/replay/` executes that frame through the device; `replay-frame.mjs`
  compares the canvas with the original's screenshot.

**First result, 2026-11-28**, frame at show 25.000 s (start jump 24 s, step 100 ms):

```
frame 15 at show 25000000 us: 657 ops (448 inherited), 6 draws, 12 shaders, 14 textures; texture names by-order
replayed 6 draws, GL error 0, 0 warning(s)
vs shot-160.png: mean |diff| 0.039 levels, 0.01% of pixels differ by more than 8, max 121
```

What that does and does not establish. It establishes that for the shaders, states and
vertex formats THIS frame uses (Ambient, Interaction, Particle, Color, Overlay/Ortho;
additive and alpha blending; a D3DCOLOR stream; mipmapped and 1x1 textures), the
translation and the device reproduce Wine's rendering of the original's calls. It does
not cover render-to-texture, the post-process shaders, stencil shadows or cube maps —
none occur in this frame — and it says nothing about engine logic, since none ran.
Recordings at fourteen more show times are the coverage for the rest.

Texture names from that frame, for the record: the mesh material binds `040metal.jpg`,
`059metal.jpg`, `tegels_bump.png` and the 1x1 `*_Identity` maps; lighting uses two
generated 256x256 textures the engine itself calls `AttenuationMap1` and
`AttenuationMap2`.

### The replay found a defect the first three frames could not

The Environment scene (recording `g45`, show 45.0 s) first replayed at mean |diff| 21
levels with 44% of pixels off: lilac patches where the original is dark. Cause, in the
port's layer and not in the engine: the engine draws a mesh with `Ambient.vsh` and then
with `Interaction.vsh` once per light, and the later passes rely on EQUAL depth
(`ZFUNC = LESSEQUAL`). Two different GLSL programs computing the same position are not
guaranteed the same depth unless the output is declared `invariant`; without it the
later pass lost the depth test in a moiré and the ambient pass showed through. With
`invariant gl_Position` in the translated vertex shaders: 1.763 levels, 0.09%.

Two engine facts visible in that frame's state, recorded as OBSERVED (the renderer's
code is being read separately):

- **The per-light passes are not additive.** At each `Interaction` draw
  `ALPHABLENDENABLE = 0` (the trace shows it switched on, then off again before the
  draw), so each light's pass OVERWRITES the previous result at equal depth. With two
  lights the picture is the last light's contribution alone; surfaces facing away from
  it are black, which is why the original's Environment scene is so dark.
- The ambient pass binds `NormalMap_Identity` — a 1x1 texture of bytes `FF 7F 7F 00`
  (B G R A), i.e. the lilac "flat normal" — as its ambient map. It is invisible in the
  original only because the light passes overwrite every pixel of it.

Replays so far (mean |diff| in 8-bit levels; share of pixels off by more than 8):
show 5 s 0.032 / 0.00% · 25 s 0.036 / 0.00% · 33 s (Mosaic chain) 0.174 / 0.47% ·
45 s (Glow: subtract + four blur passes + add) 1.763 / 0.09%. The growth with the number
of full-screen 8-bit passes is expected of two rasterisers rounding differently; it has
not been separated from a possible half-texel difference in the blur taps.

## The port (2026-11-28)

`productions/wunderbar/web/` — plain ES modules on WebGL2, no build step. Layers, bottom up:

- `d3d/` — the Direct3D 9 slice the original uses, and its compiled shader bytecode
  translated to GLSL. Gate `replay-all`: the original's own recorded calls replayed
  through it reproduce all recorded frames within 1.8 levels mean.
- `engine/` — Noir3D: math, meshes (normal/UV/tangent generators), scene graph, materials,
  textures (identity and attenuation maps, the engine's mip chain), renderer (passes,
  setMaterial, shader variables by constant-table name), particles, stencil shadow volumes,
  post-processing, the spectrum. Gates `engine-vs-oracle` and `mips-vs-oracle`:
  generated meshes, textures and 387 mip levels byte-identical to the original's.
- `nds/` — the demo system (timeline; gate `timeline-vs-log`) and the 26 effects.
- `demo.js` / `main.js` — startup, the per-frame update and render, playback, and the
  inspector adapter (`?inspect=1`), whose `render(t)` replays the oracle's clock schedule
  so every inspected frame is comparable with a recording.

Assets are baked (`work/tools/bake-assets.mjs`): the release's XML, meshes and music byte
for byte; texture pixels as the ORIGINAL's decoders produced them (read back from its
Direct3D textures); the compiled shader bytecode it executes; and the spectrum's PCM as
the original decoded the Ogg (its DirectSound buffer, dumped by wbhook `WB_PCM=1`).

That last item was found the hard way: with the browser's Vorbis decode the spectrum
level matched the recordings at 25 and 33 s but was 4.2e-7 low at 136 s (Plasma's
spectrum-bound Radius 2 / Height a few float32 steps off), and a current libvorbis decode
(SoX) was 1.5e-6 low there. The original's own buffer gives the recorded level exactly at
all three times. The original's 2002 libvorbis does not decode sample-identically to a
current one.

**Verification of the whole port** is `work/verify/port-vs-oracle.mjs` per recording and
`port-all.mjs` over all of them: the port runs through exactly the recording's clock
schedule and its last frame is compared draw by draw — shader bytecode, every named
constant, texture names and sampler state, render state, every vertex attribute, indices —
and in pixels. Every g-recording passes (g2 … g150), covering every scheduled effect and
all five filters. Recorded instants exercise two timeline rules the release's log could
not: a stop clears whatever effect is current (g77, g150).

Implemented from reading but not exercised by any recording, and stated so in the code:
particle magnets / collision / cull planes (no effect creates one).

**The effects the release never schedules** (HierarchyTest, Frame, Frame2, Frame3) have an
oracle all the same: the engine reads `demo.xml` from disk, so `editor-run.sh` with
`DEMO_XML=work/oracle/timelines/unscheduled.xml` runs the original on a timeline that
schedules them (recordings x3, x6, x9, each with a `run.json` naming that timeline).
HierarchyTest is ported from its constructor `0x538540`, frame `0x538be0` and the toroid
generator `0x582320` (50x50, radii 10 and 5; a child "Toroid2" that shares the surface and
is made invisible, `0x5ae8d0(0)` = `+0x124`); port-vs-oracle passes on all three.

**60 fps steps.** h5 (UglyObject and its particles) and h45 (Glow + Frame4) are recorded
at 1/60 s steps (`run.json` schedule); port-vs-oracle passes on both, particle count included.

Settled by reading rather than approximated (2026-11-28):
- **Shadow casters** are the light's interaction list, built by `FUN_005b1c70` when Squidy
  calls `light1`'s vtable `+0x1c` (`0x531e79`): a snapshot of the scene's models whose
  cast-shadow byte `+0x125` is set (the Model constructor sets it, `0x5ae507`). It is
  taken BEFORE the ShadowPlane exists (`0x5320bf`), which is why the plane never casts.
  The build is guarded by `light+0x17c`, which nothing in the image writes (its setter
  `0x5b22e0` has no caller): debug-heap fill, non-zero, so it always runs.
- **The stencil clear** before a shadow pass happens when the renderer's per-frame light
  counter (`Renderer+0xd0`, reset by `0x588a80` at every frame's end) is non-zero.
- **The spectrum past the end of the track** (154.511–155 s) is unobservable: every
  spectrum-bound effect has stopped by 147.124 s and nothing is drawn after 152.864 s;
  the author's own complete run logged no "Track finished?" failure.

**Evidence registry** (`work/evidence/`): `oracle-frames.json` is a committed digest of all
21 recorded frames (`work/tools/extract-oracle-evidence.mjs`, gate `oracle-evidence`), and
six claim records cite it — PROVEN for the Direct3D layer, the engine generators, the
timeline, the engine and the 25 scheduled effects (51 authentic symbols, each with an
in-source marker, 10 tests), PLACEHOLDER for HierarchyTest. Gate `evidence`.

## The remaster (2026-11-29)

The page renders at the canvas's on-screen size in device pixels (4:3, 800x600 up to
2880x2160) by default; `?scale=1` is the original 800x600 frame, `?scale=<n>` forces
800n x 600n, and the inspector and every gate run at scale 1. What depends on resolution,
checked against the code: render targets and viewports (device-sized), the half-pixel
offset (per target), blur/glow/radial-blur offsets (UV units, unchanged), point sprites
(none drawn — particles are CPU-built triangle lists), and Mosaic, the one rule changed:
its cells keep their on-screen size once coarser than one original pixel
(`MosaicFilter.scaleFactor`). 800x600 bitmaps (overlays, Frame*, credits) are upsampled
by the hardware's filtering; there is nothing finer to draw them from.
Gate `remaster-scale1`: the back buffer at scale 1 is byte-identical to the pre-remaster
port at 8 recordings (digests blessed before the remaster code existed).

## Next

1. A reference capture (prod.json `captures[]`) and an inspector sweep, to compare the
   port against the show as people saw it, not only against oracle frames.
2. Publishing to Pages (prod.json `status.web` stays `engineering` until then).
