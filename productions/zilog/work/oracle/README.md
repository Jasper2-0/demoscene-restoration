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

## The synthetic DirectDraw works — frames, 2026-08-30

The stub now serves DirectDraw itself and dumps the framebuffer. It does NOT
ship a file called `ddraw.dll` and does NOT forward: the demo resolves
DirectDraw through `LoadLibraryA("ddraw.dll")` / `GetProcAddress`, so those two
IAT slots are patched and an implementation of our own is handed back. That
removes Wine's DLL search order, the builtin/native negotiation, and the
COM-forwarding problem (a proxy cannot forward through an export — after
`DirectDrawCreate` every call dispatches on an object the proxy never sees).

Run it with `ZILOG_DDRAW=1 ZILOG_DUMP=<dir>`:

```
frame=1   w=320 h=200 conv=00405e30 order=0 row=1  ms=76
frame=100 w=320 h=200 conv=00405e30 order=1 row=7  ms=3657
frame=120 w=320 h=200 conv=00405e30 order=1 row=47 ms=5685
```

**No unimplemented slot was ever reached.** Every vtable entry the demo does not
dispatch is an aborting thunk that names its slot, and no `MARK-ABORT.txt`
appeared across the runs — which independently confirms `ddraw-callsites.json`
is complete rather than merely plausible.

### The frame format, and a trap in it

Raw `320*200*4 = 256,000` bytes, little-endian `0x00RRGGBB` (B, G, R, pad), one
file per presented frame. **The high byte is padding, not alpha, and the demo
leaves it zero.** Decoding a dump as `bgra` therefore makes every pixel fully
transparent and a viewer composites it onto white — the frames look blank while
being perfectly correct. Decode as `bgr0`:

```sh
ffmpeg -f rawvideo -pix_fmt bgr0 -s 320x200 -i f000111.bgra out.png
```

A second trap, from the same session: the show opens dark, so spot-checking a
few early frames finds black and proves nothing. Take `max()` over the set.

### Facts established while building it

* `[0x0041e010]` defaults to **1 = windowed**, so the present call is `Blt`, not
  `Flip`. The Phase 0 spike saw `Flip` because its `xdotool` Return keypress
  changed the mode. With the dialog patched out the `.data` defaults stand.
  Either way the recorder hooks `Lock`/`Unlock`, which is mode-independent.
* `[0x0041e014]` defaults to **1 = the MMX block copy** at `FUN_00406270`.
  `ZILOG_NO_MMX=1` forces the `rep movsd` path. The two are the SAME memcpy —
  the selector at `0x00405e30` swaps its arguments so each receives them in its
  own order — so this changes which instructions run and no pixel. It was
  suspected of causing black frames and did not.
* The `DDSURFACEDESC` offsets the stub fills are confirmed by the demo's own
  reads in `ptc_update`: pitch at `ddsd+0x10`, surface pointer at `ddsd+0x24`
  (`0x00405ceb`–`0x00405d33`).
* **`work/re/disasm.asm` has a gap.** `0x00405e30` — the converter the demo
  actually calls, named at runtime by `[0x0041f238]` — is not in the listing at
  all. It was disassembled from the PE for this work. Anything reasoning only
  from the committed listing should not assume it is complete.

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
