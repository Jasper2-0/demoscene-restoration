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

**Where a fourth attempt starts:** drive the dialog to the WINDOWED option rather than
pressing Return — and that means seeing the dialog rather than guessing keystrokes, so
a screenshot of it is the first thing to take. Not another blind re-run.

**That gap is closed, 2026-09-15.** This said the winebox image had no
`xwd`/ImageMagick. It has since gained `x11-apps` and `netpbm` (`Dockerfile.winebox`),
`xdotool` was always there, and `tools/winebox/shot.sh` grabs the Xvfb root framebuffer
with the clock pinned by `bassstub`. So the fourth attempt is now: grab the dialog,
look at it, drive it with `xdotool`, record. Two cautions carried from Channel 5 —
the seek is `HJB_POS_MS`, **never** `HJB_TICKS` (forcing the tick records the show from
zero with a constant offset, which once captured 1,926 frames of part 0 while claiming
80.5 s), and `HJB_TICK_STEP` must stay nonzero or the frame loop spins forever on an
unchanging millisecond.

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs liquid-wen`.
