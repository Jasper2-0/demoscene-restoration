# Liquid... Wen? — reverse-engineering notes

- demozoo: https://demozoo.org/productions/31629/
- pouet: https://www.pouet.net/prod.php?which=7130
- party: Assembly 2002, Combined Demo, released 2002-08-03

**Reading half established 2026-08-28. PORTED — it renders, and it is not yet
committed.** `web/` exists and goes through the shared runtime unmodified, drawing
every layer of both shows except the six (SCRIPT.TXT) and two (SCRIPT2.TXT) that need
the three unwritten drawers below. It has **no gate manifest**, which is the largest
verification hole in the family; nothing here has been checked against the original's
own draw stream. The sections below record what was measured. The background is in two places:

- the triage report — [`docs/haujobb/triage/06-liquid.md`](../../../../docs/haujobb/triage/06-liquid.md)
- the cross-production study — [`docs/HAUJOBB_PORT_STUDY.md`](../../../../docs/HAUJOBB_PORT_STUDY.md)

The runtime it uses is [`shared/haujobb/`](../../../../shared/haujobb/README.md),
which now renders three productions — Genoaux, Channel 5 Sequence and this one —
through the same interface unmodified.

## What the container holds

`liquid.wen` is a RAR. `tools/rarbox/` extracts **87 files: 85 `.HJB` and two scripts**.
Twelve members are SINGLE-SOURCED — unar declined them and unrar produced them, among
them `Text12.HJB`, `Text15.HJB` and `Waves.HJB` — against 75 confirmed byte-identical by
both decoders. The loose `data/` beside the executable carries the other 113 files: 110
images, one `.OB3`, an mp3 and an **`.xm`**.

All **85/85 `.HJB` parse**: 225 meshes, 20 omni lights, **21 morph meshes**, and every
tree is flat (max child depth 0), as in the rest of the family.

**Liquid is the production that exercises morph.** Channel 5 has exactly one morph mesh
and no part draws it; Liquid has twenty-one. The morph path in
`shared/haujobb/js/mesh.js` is implemented and verified numerically but has never been
seen on screen — this is where it would be.

## TWO SHOWS, TWO SOUNDTRACKS, ONE ASSET DECLARATION

The container holds `SCRIPT.TXT` **and** `SCRIPT2.TXT`, and they are different shows:

| | SCRIPT.TXT | SCRIPT2.TXT |
|---|---|---|
| soundtrack | `[mp3] vicdemo2.mp3` | **`[module] joo.xm`** |
| length | 355.45 s | 238.26 s |
| parts | 46 | 47 |
| layers | 129 | 108 |
| declares scenes | **85** | **none** |
| declares textures | **114** (31 fullscreen) | **none** |
| overlays | 17 | 14 |
| effects | `render2texture` 8, `griddistord3` 2, `droid3` 4 | `render2texture` 6, `griddistord3` 1, `griddistord2` 1 |

`SCRIPT2.TXT`'s `[textures]` and `[scenes]` sections are genuinely EMPTY — the reader is
not losing them. It draws 37 distinct scenes and **all 37 are declared by `SCRIPT.TXT`**,
so the second show depends on the first's declarations having been loaded. Which script
the executable runs, and whether it loads both, is unread.

Both parse with **zero warnings**. `SCRIPT2.TXT` also contains one `[Part]` with a
capital P among 46 lower-case ones, and the reader folds it — 47 parts, as counted.

## The family splits on where the script lives

Read out of the executables' strings:

| production | script path | container referenced |
|---|---|---|
| Genoaux | `script.txt` (beside the exe) | `data.rar` |
| Channel 5 | `script.txt` (beside the exe) | `data.rar` |
| **Liquid** | **`data\script.txt`, `data\script2.txt`** | `liquid.wen` |
| We Are | `data\script.txt` | — (its ACE is appended to itself) |

Genoaux and Channel 5 ship their script loose beside the executable and it is found
directly. Liquid ships neither script on disk — both are inside `liquid.wen` — which is
why the container looked like the blocker until staging them loose changed nothing.

## What blocks a port

**The three remaining live effect drawers are all Liquid's, and none is written.**
**AND THE DECOMPILE ON HAND CANNOT BACK THEM — measured 2026-09-15.**
`docs/haujobb/re/drawers.c` carries all three (`FUN_00404df0` droid3, `FUN_004035e0`
griddistord2, `FUN_00403680` griddistord3) plus the emit step `FUN_00403fe0` every grid
case shares, and the study cites it as though that settles the recovery. It does not,
for two independent reasons.

**1. It is Genoaux.exe's copy, and in Genoaux all three are DEAD CODE.**
`docs/haujobb/re/README.md` says so explicitly. Genoaux's script invokes `tunnel` and
`render2texture` and nothing else, so these bodies have never executed in the binary
they were read from — nothing about them is corroborated by Genoaux's own recording,
which is what every other claim in this family rests on.

**2. `liquid.exe` is a DIFFERENT BUILD, so those addresses do not carry over.**
Measured from the PE headers: Genoaux `.text` is `0x3aa5e` and Liquid's is `0x3cb66` —
about 8.4 kB more code — and the `.rdata` bases differ, `0x43c000` against `0x43e000`.
So Genoaux's `_DAT_0043c6c0`, the constants every grid deform multiplies by, lands
inside Liquid's `.text`. Reading the numbers out of drawers.c and shipping them would
be reading one build's constants for another's code.

Probed further, comparing bytes with absolute-address operands masked out:

| body | structural match in liquid.exe |
|---|---|
| `griddistord2` | two candidates, `0x403610` and `0x4036b0` |
| `griddistord3` | two candidates, `0x403750` and `0x403850` |
| `droid3` | **none** |
| the grid emit `FUN_00403fe0` | **none** |

Two candidates rather than one is the grid family being one shape, as the study says;
it means a match alone does not identify which. The two with no match at all are the
real signal — those bodies differ between the builds by more than a relocated operand
(the mask covers absolute dwords, not `rel32` call displacements, so this is a floor
rather than a proof of divergence, but it is enough to refuse the shortcut).

**3. The emit step's decompile is register-damaged** and cannot be transcribed even for
Genoaux. `FUN_00403fe0` decompiles to `glVertex3f(uVar9, fVar3, fVar8)` where `uVar9`
was last assigned `0x302` — a `GL_SRC_ALPHA` blend constant being passed as a vertex
coordinate — and its vertex pointer is initialised from `0x3ff00000`, half of a double
constant. The grid geometry is legible in outline (a 64x64 vertex grid, 16 bytes per
point, one row of stride `0x100` dwords, `glBegin(GL_QUADS)`) and not at all in detail.

**So the route is liquid.exe's own disassembly, not drawers.c.** Ghidra 12.1.2 is on
this machine and `tools/ghidra/ExportDisasm.java` / `ForceDisasm.java` exist. Budget
this as recovery work against a new binary, not as transcription from notes already
taken — and note that `spec-check.mjs`'s address-anchored convention
(`work/re/plugins/*.md` against a committed disassembly) is the repo's existing answer
to exactly this, and no Haujobb production has adopted it yet.

Across the whole nine-production family only five effects are ever invoked;
`render2texture` and `tunnel` are done, and `droid3`, `griddistord2` and `griddistord3`
are used **only here**. `drawEffect` returns false for them, so those layers would be
left alone rather than approximated — visible as missing rather than wrong, but missing.

**No draw-stream oracle, and the attempt localised the failure.** `bassstub` attaches
correctly with `HJB_BASS_VERSION=0x00060001` — Liquid version-gates BASS, checking for
exactly 1.6 (`cmp eax,0x00060001`) and printing "bass 1.6 not found" otherwise, unlike
Genoaux and Channel 5 which take the Feb-2000 DLL — and the `GetTickCount` IAT patch
installs. Then the run produces **826 GL calls and ZERO frames** in an eight-minute
window, mounting the whole original distribution read-only (`data/`, `liquid.wen`,
`BASS.DLL`, `ijl11.dll`) as the winebox README requires.

What those 826 calls are is the useful part:

| calls | |
|---|---|
| 481 | `wglDescribePixelFormat` |
| 324 | `wglChoosePixelFormat` |
| 1 | `wglSetPixelFormat` |
| 4 + 4 + 2 + 2 + 2 | `glMatrixMode`, `glLoadIdentity`, `glViewport`, `glMultMatrixd`, `glEnable` |

So **it is NOT the setup dialog**: the program got through it, enumerated 324 pixel
formats, chose one, and established a viewport and a projection. It then stops before
any `glClear` and before calling BASS at all — `[bassstub]` logs the attach and the
patch and then nothing, no `GetVersion`, no `Init`.

That places the failure **between GL initialisation and audio initialisation**, which
is where the engine loads its assets. Liquid is the only production of the family whose
scenes AND script live inside a container it opens at runtime (`liquid.wen`), with the
images loose beside it — so runtime container access is the first thing to look at, not
the dialog and not BASS. Channel 5's failure was different in kind: it ran, and its show
clock ended the show immediately.

### Attempts two and three narrowed it further

**The script location is NOT the cause.** The executable's strings show it asks for
`data\script.txt` and `data\script2.txt`, and the loose `data/` contains neither —
they live inside `liquid.wen`. That looked decisive, so `data/` was staged with all 85
`.HJB` and both scripts loose (200 files) and the probe re-run. The log came back
**byte-identical**: 70,224 bytes, 826 calls. Refuted.

**What the 826 calls actually are, read in order:**

    wglCreateContext · wglMakeCurrent
    glEnable(GL_TEXTURE_2D) · glClearColor · glClearDepth
    glDepthFunc(GL_LEQUAL) · glEnable(GL_DEPTH_TEST) · glShadeModel(GL_SMOOTH)
    [ glMatrixMode(PROJECTION) · glLoadIdentity · glMultMatrixd
      · glViewport(0, 0, 640, 480) · glMatrixMode(MODELVIEW) · glLoadIdentity ] x2

So it creates a context, initialises GL, and enters its **frame loop** — that bracket is
the frame head, twice. It stops immediately before the `glClearColor`/`glClear` that
follows the head in every working recording.

**The viewport is the tell.** Liquid sets `640x480`; Genoaux and Channel 5 both record
`632x453`, which is the Xvfb CLIENT AREA of a window. Liquid is running **fullscreen**,
and a fullscreen mode-set under Xvfb is exactly what the log's
`wait_for_withdrawn_state window ... wait timed out` reports — alongside 324
`wglChoosePixelFormat` probes, which is what a mode search looks like.

The engine's setup dialog offers window and fullscreen; `record-gl.sh` drives it by
pressing **Return**, which takes whichever is default. That default is evidently
windowed for Genoaux and Channel 5 and fullscreen for Liquid.

**~~Where a fourth attempt starts:~~ drive the dialog to the WINDOWED option.** WRONG,
and worth keeping because it is the third wrong reading of the same 826 calls. The
dialog was never the problem. A screenshot of it showed an **ERROR BOX**.

## RESOLVED: the blocker was the Xvfb SCREEN, and the recording runs (2026-09-15)

**THE XVFB SCREEN IS A MODE LIST.** Xvfb advertises exactly one RandR mode — the screen
it was started with — so an engine that calls `ChangeDisplaySettings` for a mode Xvfb
does not have gets a failure, and what it does next is its own business. Liquid puts up
*"screenmode not found"* and stops. Genoaux and Channel 5 never exposed this because
they run **windowed**, which is why `1024x768x24` went unquestioned for the whole
campaign and why their recordings come back at `632x453`, the client area of a window
on that screen. The tell was in the failing log all along: Liquid's own frame head
reports `glViewport(0, 0, 640, 480)` even in a run that draws nothing.

`XVFB_SCREEN` is now a variable on all three recorders. Set it to the mode a fullscreen
production asks for.

**AND bassstub is REQUIRED HERE, not merely convenient** — measured 2026-09-15 as a
two-run comparison with the screen mode held at `640x480x24` and one variable changed:

| BASS.DLL | GL trace lines | how it ends |
|---|---|---|
| the original's own (Jun 2002) | **899** | `wglMakeCurrent(NULL)` + `wglDeleteContext` — a clean TEARDOWN, not a hang |
| `tools/winebox/bassstub` | **1,869,680** | still drawing when the window closed |

The failing run's log carries ALSA's `cannot find card '0'` and `Unknown PCM default`:
the container has no sound device, `BASS_Init` fails, and the engine exits rather than
run silently. That is a *different* failure from the 826-call one — it happens after a
context, two frame heads and two `glClear` — and it would read as the same "no frames"
symptom to anyone counting only the top line. For Genoaux and Channel 5 the stub was a
way to make time an input; for Liquid it is what makes the program run at all.

Confirmed working invocation:

```sh
docker run --rm --platform linux/386 \
  -v "$PWD/originals/haujobb/hjb_liqu:/demo:ro" \
  -v "$PWD/tools/winebox:/work" -v "$PWD/out:/out" \
  -e XVFB_SCREEN=640x480x24 -e HJB_BASS_VERSION=0x00060001 \
  -e HJB_POS_MS=92000 -e HJB_POS_STEP_MS=0 -e HJB_TICK_STEP=1 -e HJB_TRACE=1 \
  haujobb-winebox sh -c 'cp -r /demo /tmp/d && chmod -R u+w /tmp/d \
    && cp /work/bassstub/BASS.DLL /tmp/d/BASS.DLL \
    && sh /work/record-gl.sh /tmp/d/liquid.exe 120 /out'
```

`[bassstub]` confirms the gate and the show: `GetVersion -> 0x60001`, `Init(device=-1
freq=44100)`, `StreamCreateFile(file=data\vicdemo2.mp3)` — so this is **SCRIPT.TXT's
show**, the one whose parts 9 and 13 need the missing drawers. Two cautions carried
from Channel 5: the seek is `HJB_POS_MS`, **never** `HJB_TICKS` (forcing the tick
records the show from zero with a constant offset, which once captured 1,926 frames of
part 0 while claiming 80.5 s), and `HJB_TICK_STEP` must stay nonzero or the frame loop
spins forever on an unchanging millisecond.

**NOT YET DONE: pinning the recording to the instants the drawers run** — and the
reason is measured, not guessed.

The run captured **76 frames** (`glClear(GL_COLOR|GL_DEPTH)`, mask 16640, once per
frame) for 1,869,680 calls — about 24,600 calls a frame, at roughly 0.6 fps under
llvmpipe on qemu. Its immediate-mode geometry is 305 `glBegin(GL_QUADS)` batches of
about four vertices each: overlay tiles, not a 64x64 grid. No grid drawer ran.

**AND `HJB_POS_MS` CANNOT BITE HERE, because the engine never asks.** The whole trace
carries **four** `[bassstub]` lines — `attached`, `GetVersion`, `Init`,
`StreamCreateFile` — and no `BASS_ChannelGetPosition` at all. The position the stub was
told to serve was never requested, so the show clock over those 76 frames is
`GetTickCount` alone, advancing **1 ms per poll** at `HJB_TICK_STEP=1`. The show barely
moved, and it moved from wherever the tick base put it rather than from 92 s.

**REFUTED on the way: that the stub's argument widths are wrong for Liquid.** The study
warns that `bassstub`'s widths were measured for Genoaux and that each sibling's call
sites must be scanned before reusing it, and the trace stopping dead after
`StreamCreateFile` looks exactly like a `__stdcall` arity mismatch corrupting the
caller's stack. It is not. Both binaries use MSVC import thunks with **identical
layout** (`jmp dword near [iat]`, same order, `0x43c0xx` against `0x43e0xx`), they
import the **same eleven** BASS functions, and the contiguous push run before each call
site is the same on both sides:

| call | Genoaux | Liquid | stub declares |
|---|---|---|---|
| `BASS_StreamCreateFile` | `push 0x20000/0/0/edx/0` = **5** | `push 0x20000/0/0/edx/0` = **5** | 5 |
| `BASS_StreamPlay` | `push ebp/ebp/edx` = **3** | `push 0/0/ecx` = **3** | 3 |
| `BASS_ChannelGetPosition` | `push ecx` = **1** | `push edx` = **1** | 1 |

So the stub is correct for this production and the 1.6 version gate is the only thing
that differed. Worth keeping because the hypothesis was plausible, cheap to state and
wrong — and the binary settled it in one pass without another eight-minute run.

**Where the next attempt starts.** Liquid creates the stream at `0x406e6c` but plays
and polls it from a different function (`BASS_StreamPlay` `0x40974d`,
`BASS_ChannelGetPosition` `0x409775`), which those 76 frames never reached. Two levers,
in order: raise `HJB_TICK_STEP` so each poll advances a show frame rather than a
millisecond (≈33 for 30 fps) and lengthen the recording, or find why playback is not
entered and make `ChannelGetPosition` the clock as it is for the other two. Until one
of them lands, the oracle is open but unaimed.

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs liquid-wen`.
