# BASS.DLL stub — COMPLETE

Goal: make the show clock an **input**, so a frame is addressed by position
rather than sampled from a moving show. The current oracle seeks via
`Script.txt`'s `[mp3]` offset, which works and is verified, but it samples a
real-time run; a stub makes sampling frame-exact and out-of-order.

Genoaux imports **11** BASS entry points:

```
BASS_Init  BASS_Free  BASS_Start  BASS_GetVersion
BASS_StreamCreateFile  BASS_StreamPlay
BASS_MusicLoad  BASS_MusicPlayEx  BASS_MusicSetPositionScaler
BASS_ChannelGetPosition  BASS_ChannelSetPosition
```

## Exports are undecorated, with ordinals

The shipped `BASS.DLL` exports **80** names, all undecorated (`BASS_Init`, not
`_BASS_Init@20`), each with a stable ordinal. The stub can therefore export by
plain name via a `.def` file. Ordinals for the 11 above:

| export | ord | | export | ord |
|---|---|---|---|---|
| `BASS_ChannelGetPosition` | 13 | | `BASS_MusicPlayEx` | 47 |
| `BASS_ChannelSetPosition` | 24 | | `BASS_MusicSetPositionScaler` | 50 |
| `BASS_Free` | 28 | | `BASS_Start` | 73 |
| `BASS_GetVersion` | 39 | | `BASS_StreamCreateFile` | 76 |
| `BASS_Init` | 41 | | `BASS_StreamPlay` | 80 |
| `BASS_MusicLoad` | 45 | | | |

## Argument widths — measured from the caller

These are **stdcall**, so the callee cleans the stack and a wrong count corrupts
the caller. Reading them from the real DLL's `ret N` epilogues **does not work:
BASS.DLL is packed** (entropy 7.99, nameless sections, `0x3d000` virtual against
`0x159f4` raw, entry point in a small second section, and the export RVAs are
zero-filled on disk — the code exists only after the unpacker runs).

So they were taken from the **caller**, which METHOD.md makes the authority
anyway: resolve each MSVC jump thunk (`jmp dword [IAT slot]`) to its import, find
every `call thunk`, and count the pushes in the preceding block. All 11 came back
unanimous — a single push-count at every site — and all 11 then agreed with
published BASS 1.x prototypes. **The agreement is a result, not the assumption
the work started from.**

| import | sites | args | | import | sites | args |
|---|---|---|---|---|---|---|
| `BASS_Init` | 1 | 4 | | `BASS_MusicPlayEx` | 1 | 4 |
| `BASS_GetVersion` | 1 | 0 | | `BASS_MusicSetPositionScaler` | 1 | 2 |
| `BASS_Start` | 1 | 0 | | `BASS_ChannelGetPosition` | 2 | 1 |
| `BASS_Free` | 2 | 0 | | `BASS_ChannelSetPosition` | 1 | 2 |
| `BASS_StreamCreateFile` | 1 | 5 | | `BASS_StreamPlay` | 1 | 3 |
| `BASS_MusicLoad` | 1 | 5 | | | | |

The same scan read the version gate straight out of the call site:
`call BASS_GetVersion; cmp eax, 0x80000` — **Genoaux demands BASS 0.8**, matching
the Mikrostrange nfo's "ian luck for bass v0.8" and the byte-identical DLL those
four productions share. Liquid wants 1.6, so the returned version is an input.

## Behaviour the stub must implement

- `BASS_GetVersion` — **version-gated per production.** Genoaux/Channel 5 ship
  the Feb-2000 DLL; Liquid checks for exactly 1.6 (`cmp eax,0x00060001`) and
  prints "bass 1.6 not found" otherwise. Make the returned version settable.
- `BASS_ChannelGetPosition` — the whole point. Return a scripted byte position
  read from the environment (e.g. `HJB_POS_BYTES`) or a control file, so the
  renderer becomes a deterministic function of `(script, position)`.
  Genoaux converts with `position / 176.4` to ms, so the caller's units are
  bytes at 44.1 kHz stereo 16-bit.
- `BASS_Init` / `BASS_Start` / `BASS_StreamCreateFile` / `BASS_MusicLoad` —
  succeed, return distinct non-zero handles. Per METHOD.md's recorder lesson,
  give each creating call a **distinct** handle so later binds are attributable.
- `BASS_ChannelSetPosition` — record the requested position and let it seed what
  `BASS_ChannelGetPosition` returns.
- `BASS_StreamPlay` / `BASS_MusicPlayEx` / `BASS_MusicSetPositionScaler` /
  `BASS_Free` — succeed and do nothing.

## Build

`gcc-mingw-w64-i686` in the winebox image; `-shared` with a `.def` listing the
undecorated names. Drop the result in beside the exe (Wine prefers the local
DLL) — no `WINEDLLOVERRIDES` needed since the demo loads `BASS.DLL` from its own
directory.

## The second clock

Pinning the BASS position froze part scheduling but **not the show**: at a fixed
position the trace still varied frame to frame. Genoaux also imports
**`GetTickCount`** (Moments leans on it harder still — its timeline is a
hardcoded table on a GetTickCount clock). Freezing one clock and declaring the
program deterministic would have been exactly the kind of confident, wrong
measurement METHOD.md §8 collects.

The stub takes that clock too, by patching the **main module's IAT** entry for
`GetTickCount` from `DllMain` — walking the import descriptors by name, since a
thunk's position is a build detail while its name is the contract. Nothing on
disk changes; the original executable is untouched and the patch lives only in
the running process.

## Verified

With both clocks pinned (`HJB_POS_MS=20000 HJB_TICKS=20000`, steps 0), two
independent runs of `Genoaux.exe` produced:

- **161,833 GL calls and 29 frames — identical in both runs**
- **the full frame-digest sequence identical**
- **byte-identical GL streams** after stripping Wine thread ids and
  `glTexImage2D`'s host `pixels` pointer
- a steady frame of 3,482 ops / 480 display lists

Position discriminates as it should: `HJB_POS_MS=150000` (part 2, `Black.hjb` +
fullscreen overlay) yields ~185 k calls against ~584 k at 20 000, and repeat runs
at 150 000 share 11/11 frame digests and the same dominant frame.

**One bug this found in itself.** The first version honoured
`BASS_ChannelSetPosition`, and the engine promptly called it with 0 from an
offset-0 script — silently resetting the clock just set, so runs at 20 s and
150 s both rendered t=0 and *looked* like plausible different runs. A forced
clock is an override, not a default.

**Status: complete.** `make` in this directory builds `BASS.DLL`; drop it beside
the exe (a local DLL wins) and drive it with the environment variables above.

## Energia upgrade (2026-08-22)

Energia (Sunflower) imports six BASS calls and **no position query**: its show
clock is `QueryPerformanceCounter`/`Frequency` straight from KERNEL32. Three
additions, verified in the winebox against `Energia_FIXED.exe`:

- **`BASS_Stop`** exported (0 args, like `Start`). Without it the loader
  refuses the stub and the exe never starts — this was the plan's "won't even
  load" prediction, confirmed and fixed.
- **The QPC hold**, lifted from `fsoundstub.c` with the SAME `SUNF_QPC*`
  environment names so scripts do not fork per stub. Energia has no order
  table, so `SUNF_QPC_HOLD` is **absolute show seconds**. Verified at hold=20:
  frames 9+ are **byte-identical** (228,631 GL calls, same hash) and differ
  from the boundary frame — one instant, held, repeatable.
- **`SUNF_SCAN_DUMP`/`SUNF_SCAN_PRE`** (2026-08-24): a GENERIC scan path. The
  existing `do_scan` analysis is hard-coded to WONDER's vertex struct — 0x74
  stride, a `0xff` sentinel at `+0x10`, facing at `+0x4c`, normal at `+0x3c` — and
  its readability check `IsBadReadPtr(hit-0x30, 0x74)` silently drops hits that do
  not sit in one. Energia's runtime vertex is 0x40 with position at `+0x24` and a
  unit vector at `+0x18`, so none of that applies. With `SUNF_SCAN_DUMP=<bytes>`
  set, each hit is instead hexdumped raw, `SUNF_SCAN_PRE=<bytes>` before it, and
  the wonder analysis is skipped. Unset, wonder's behaviour is untouched.

  **NOT YET USABLE, and the reason is performance, not correctness.** It compiles
  and the path demonstrably fires — `scan: 12-byte pattern over 0x1000000..
  0x8000000` appears — but over the default 112 MB range it does not reach its
  `scan: N hits` line within a 240-second run. The inner loop is a byte-at-a-time
  compare over ~117M positions, which is fine natively and is not fine under
  qemu-i386 on ARM. Before using it: bound `SUNF_SCAN_LO`/`SUNF_SCAN_HI` to the
  heap, or replace the inner loop with a first-byte skip.

  Pattern bytes must be the EXACT stored floats. Reconstructing them from
  apitrace's printed decimals cost a run here: `-26.46119` as printed rounds to
  `84b0d3c1`, while the stored value `-26.461185455322266` is `82b0d3c1`. Take the
  bytes from the parsed asset, not from a trace listing.

- **`SUNF_PEEK`/`SUNF_PEEK_PTR`/`SUNF_SCAN`**, lifted verbatim; the per-frame
  trigger rides the QPC hook (energia's one guaranteed per-frame call — it has
  no `FMUSIC_GetOrder` to ride), counted after the latch phase. Verified:
  `SUNF_PEEK=400000:20` dumps the MZ header.

Two measured caveats for probe scripts:

- **Particle emitters advance per rendered frame, not per show-second.** At
  hold=60 (compositor mode 2 live) each frame appends exactly +12 GL calls —
  two emitters × one particle — while the first 26,688 calls stay
  byte-identical. A held instant inside a particle part is therefore stable
  only in its common prefix; strict byte-stability checks belong at
  non-particle times, and snapshot-based comparisons inside 44–82/132–157
  carry a small run-dependent particle population.
- **The demo needs a display mode it can match: it hangs before `BASS_Init`
  on a 640x480 Xvfb, and runs at 1024x768x24.** Pin the probe screen size.
- **The hold carries a constant +14.9 s bias: a hold of H renders the frame
  the capture shows at show H+14.9.** Measured by correlating held glretrace
  frames against the aligned capture — hold 20 → show 34.90 (r 0.959), hold
  28 → show 42.90 (r 0.987), hold 60 → ~74.9 (visual; the EXP scene is too
  self-similar for a sharp pixel lock). Slope exactly 1. The oracle tools
  compensate (`oracle.holdBiasSeconds` in prod.json), shows ≤ ~15 s are
  unaddressable, and the MECHANISM IS UNRESOLVED — the stub emits only 0 and
  HOLD×freq, so no simple epoch-latch story produces +14.9; finding the
  engine's time globals with SUNF_PEEK is the open hunt. Those correlations
  double as the instrument's validation: llvmpipe matches the real-hardware
  capture at 0.96–0.99 through the codec. Any draw-stream comparison made
  BEFORE the bias was compensated (2026-08-22, capture 17/57 acceptance runs)
  compared different instants and is void.
