# Zilog executable oracle

Zilog's evidence is entirely instruction-level: seven green gates, every one of
them reading the disassembly or a container format, and `PIPELINE.md` still
records that **no section is pixel-adopted**. The reference video cannot close
that gap — no codec preserves the integer values S2-G1 needs at its x87/f32
boundaries — so the original's own framebuffer has to become available.

This directory is that work. It is at the spike stage: the original runs and
draws, and the presentation call has been identified, but nothing here is
addressable by show time yet.

## What runs today

```sh
productions/zilog/work/oracle/shot.sh <outdir> [seconds] [grab_after]
```

One PNG of the original, cropped to its own 320×200 window. Exit 77 when the
original is absent (`node tools/fetch/originals.mjs zilog`), 1 when no frame
could be produced.

## What the spike established (2026-08-30)

**The original runs under the existing `haujobb-winebox:latest` image**, on
`--platform linux/386`, windowed at exactly 320×200, titled
`zilog - © 1999, 2003 Marcin Rociek, Jacek Dojwa, Timo J. Harju, Ivan Klimo`.
No new container is needed. Three obstacles had to be cleared, and each one is
a fact about the executable rather than a container detail:

1. **Audio must work, not merely be present.** With no sound card the mixer
   init at `0x00407524` takes its `TEST EAX,EAX / JNZ 0x004075c8` early-out,
   `[0x004272e4]` is never written, and `FUN_004071ec`'s
   `IDIV dword ptr [0x004272e4]` at `0x004071f3` faults before anything is
   drawn. A null ALSA PCM is enough. This constrains the clock work below:
   zilog's show clock *is* the MiniFMOD millisecond count, so the audio path
   can be stubbed but never disabled.
2. **DirectDraw needs a virtual desktop.** Without one, the COM call at
   `0x00405ca4` — `MOV ECX,[EAX]` then `CALL [ECX+0x6c]`, i.e.
   `IDirectDrawSurface::Restore` — faults on a null interface.
3. **The setup dialog must be pressed.** A 162×145 window titled
   `zilog by sunflower - setup` blocks startup. An earlier revision of
   `shot.sh` omitted the keypress, exited 0, and wrote a perfectly valid PNG of
   the empty Wine desktop. The tool now requires a 320×200 window and fails
   when there is none.

**The presentation call is `IDirectDrawSurface::Flip`.** Wine's own ddraw
channel reports `warn:ddraw:ddraw_surface1_Flip Ignoring flags 0x1` once per
frame. That is the hook point, named by the runtime rather than inferred, and
it confirms that a recorder must wrap the **surface vtable** — a proxy that only
re-exports `DirectDrawCreate` never sees a frame.

The demo reaches DirectDraw through `LoadLibraryA("ddraw.dll")` /
`GetProcAddress`: the PE has no static ddraw import, and the literal string
`ddraw.dll` is in the image. A proxy DLL staged beside the executable is
therefore picked up with no IAT patching.

## The injection vector, settled 2026-08-30

`injection-check.sh` (gate `oracle-injection`, slow) proves our code can run
inside the process **before `main`** — which the design needs, because `main`'s
first act is `DialogBoxParamA` and a zero return exits immediately. The vector
is a `WINMM.DLL` beside the executable: WINMM is statically imported (so its
`DllMain` runs at process init) and it is also the audio library, so it carries
the clock too. Both the packed and unpacked images name `WINMM.dll` in their
import descriptors, so this works on the shipped original.

**The assumption this rested on was false by default, and silently so.** Wine
finds an app-directory `winmm.dll`, logs its exact path, and loads its own
implementation anyway:

```
Loaded L"Z:\tmp\z\WINMM.dll" at 6F240000: builtin      <- not ours, no marker
Loaded L"Z:\tmp\z\WINMM.dll" at 639C0000: native       <- with winmm=n
```

No error is printed either way. **`WINEDLLOVERRIDES=winmm=n` is required**, and
the gate asserts the classification rather than trusting it. With it, `DllMain`
runs and `waveOutOpen`, `waveOutGetPosition`, `waveOutWrite`,
`waveOutPrepareHeader`, `waveOutReset` and `waveOutClose` are all reached — so
the clock is ours to drive.

`winmmstub/Dockerfile.mingw` is the build environment. `tools/winebox/bassstub`
and `fsoundstub` commit built DLLs with no committed build environment; this one
does not repeat that.

## What is missing before a frame is evidence

- **Addressability.** The grab lands wherever wall-clock puts it. There is
  exactly ONE live clock to pin: `waveOutGetPosition` (one call site,
  `0x004077c7`). `GetTickCount` is dead for the show — its IAT slot
  `0x0041d020` has one call site at `0x00401846`, and `0x0041f198`, where the
  result is stored, has exactly one reference: that store. Zero reads. So the
  two-layer trick `tools/winebox/BASS_STUB_NOTES.md` needed does not apply here,
  which removes the failure it was written for. A held clock that silently fails
  still reproduces the boundary frame forever, so the hold-took check is part of
  the stub, not an extra.
- **A frame stream.** One PNG per container run is too coarse. The `Flip` hook
  should write numbered binary P6 PPM the way
  `productions/tribes/work/oracle/sdlhook.c` does.
- **Determinism, proven.** Two runs at a pinned clock must hash identically
  before any frame is treated as golden. Tribes explicitly never established
  this for its own oracle; zilog should not inherit the omission.
- **A `prod.json` `oracle` block**, so `tools/inspect/wine-sweep.mjs` — which
  compares in show seconds with no alignment offset at all — works unmodified.
  Note `tools/winebox/frame-at.sh` accepts only `qpc-absolute` and
  `orderEnvelope` clocks today; zilog's is neither.

## Provenance

The oracle runs the **packed** original, `work/src/win32/zilog_win32.exe`,
pinned in `work/MANIFEST.sha256`. The UPX-unpacked image exists for reading, not
for running. The original is copied into the container and never modified.
