# state-of-mind — macOS arm64 headless oracle

A native build of Skal's v1.3 source as a **deterministic frame dumper**: the
wall clock is replaced by a synthetic fixed-step clock, the video driver by a
plain 320×200 RGB565 memory zone, and every frame can be dumped verbatim.
Two full runs of the 219.2 s demo hash bit-identically
(`d228b8e2a04ef7cc…` over all 5,482 frames, 2026-08-24), and the whole show
renders in ~2.6 s wall time.

```sh
node tools/fetch/originals.mjs state-of-mind    # once: rehydrate archives
node productions/state-of-mind/work/unpack.mjs  # once: stage work/src + unpacked
./build.sh                                      # -> build/mind_v13/build-oracle/mind-oracle
cd ../src/w32 && mkdir -p frames                # run next to the v1.2 mind.dat
SOM_DUMP=frames ../../oracle/build/mind_v13/build-oracle/mind-oracle -nosound
```

Environment: `SOM_STEP_MS` (default 40 = 25 fps), `SOM_DUMP` (dir; no dump if
unset), `SOM_FROM_MS`, `SOM_END_MS`, `SOM_EVERY`. Output: `f<timer ms>.r565`
(64000 LE uint16 RGB565, row-major 320×200) + `frames.idx` lines
`<frame> <timer_ms> <phase>`. Convert with
`ffmpeg -f rawvideo -pix_fmt rgb565le -s 320x200 -i fNNNNNNN.r565 out.png`.

## What the patch does (oracle.patch, 36 files)

**Oracle additions** — `dem/src/oracle.c` (env config, dump, frame advance;
also wires lib_src/msg.c's `_Std_Out_` to stderr — nothing initialized it, so
all load errors were silently swallowed), `demo_src/timers.c` (`SOM_ORACLE`
synthetic clock: `My_getitimer() = base + frame*step`, pure, advanced once
per completed frame), `dem/src/demo.c` (headless `Setup_Video` using the
`-double` path's plain-zone construction; dump hook in the main loop; event
polling skipped), `au_src/init.c` (register the WAV file-writer driver on
macOS instead of OSS), `Makefile.oracle` (flat build mirroring TARGET=UNIX's
pure-C source lists).

**Rational timestep** — the clock is `Timer = Base + frame*Num/Den`
(`SOM_STEP_NUM`/`SOM_STEP_DEN`; `SOM_STEP_MS` still works and sets Den=1).
25 Hz is 40/1, but the rates that divide a 60 Hz display evenly are not whole
milliseconds: 60 Hz is 50/3 (deltas 17,17,16) and 30 Hz is 100/3. This is what
lets the oracle act as a reference for the remastered mode — it runs the
ORIGINAL C at the new rate, so the port's clock plumbing is checkable
bit-for-bit before any re-timing correction is layered on top. Verified: with
no env vars the 25 Hz output is byte-identical to the committed goldens.

    SOM_STEP_NUM=50 SOM_STEP_DEN=3 SOM_EVERY=12 ./mind-oracle -nosound
    # 60 Hz; every 12th frame lands exactly on a 200 ms boundary

**Trace instruments** — print-only probes, each behind its own env var and
each a no-op unless `SOM_ASSET_DUMP=<dir>` is also set. They exist because
whole-frame diffing tells you a part is wrong, never which stage. The method
that closed every remaining defect in this port: dump a stage's inputs, prove
them bit-equal to ours, and move one stage downstream.

| env var | dumps | found |
|---|---|---|
| `SOM_TRACE_PTCL` | `Ptcl[]` after `Setup_All_Ptcls`, 6 floats/particle | the `-ffast-math` rewrites in `Set_Ptcl_I` |
| `SOM_TRACE_ANIM` | per frame: `Ptcl_M`, per-particle `t/x/y`, and `Timer`/`Global_x`/`Global_dx` to stderr | the transition-frame `Global_dx` bug |
| `SOM_TRACE_CAUS` | `VB(3)`, `Caustics` 256×256, `Base_Bil1` 65×65, the ray-tunnel `UV` grid | the `BILY2/2` integer division |

Instruments must never call `TRandom` — it forks the shared LCG and the trace
run stops matching the untraced one.

**The load-bearing discovery — struct packing** (`include/som_pack.h`,
forced pre-include): the 1998 tree writes `#pragma pack(1)` *inside* struct
bodies. gcc 2.x packed the struct and left the state open; clang ignores the
pragma for the current struct but still lets the state leak to later structs
— so under clang, layout was include-order-dependent and *diverged between
translation units* (e.g. `BITMAP` at natural offsets in ld_gif.c but packed
offsets in part6.c). Invisible on i386 where packed ≈ natural; fatal on LP64.
Fix: pre-include all system headers naturally, then open `pack(1)` for every
TU — the uniform 1998 layout — and carve **natural-alignment islands** (reset
before, `pack(1)` after) around the statically-initialized function-pointer
vtables (`NODE_METHODS`, `RENDERER`, `SHADER_METHODS`, `AUDIO_DRIVER`,
`MEM_ZONE_METHODS`, `MEM_ZONE_DRIVER`, `_G_DRIVER_`, `PHASE`, `FONT_FX`,
3d_io's `Chunk_Names`), because arm64 Mach-O cannot relocate pointers at
unaligned offsets. Vtables are runtime-only, never a disk format.

**Endianness** (`include/config.h`): `DO_INDY_SWAP` was unconditional — the
UNIX target only ever ran on big-endian SGI/Sun, so "UNIX" *meant* "swap".
Now gated on `__ORDER_BIG_ENDIAN__`. All disk formats are little-endian.

**The one disk record a pragma can't fix** (`3d_src/cache/mat.c` +
`ld_mat*.c`): `TEXTURE_MAP` embeds a pointer and was `fread` wholesale; the
on-disk record is the i386-packed 16 bytes whose last 4 are a dead 32-bit
`Ptr` slot rebuilt after load. `Read_Texture_Map_Record()` reads those 16
bytes explicitly, byte-for-byte as 1998 left them.

**Vintage-C mechanical fixes**: extern-then-`static` declaration clashes
(dropped `static` where the static was the only definition:
`Virtual_Zone_Methods`, `Default_Pak_Methods`, `Zone_Methods`,
`ABuf_Head/Tail`, `HUFF_Non_Zero`, `Font_FX`; renamed sv_world.c's
`Cur_Node`/`Cur_Obj` shadows to `SvW_*` because 3d_src/world.c defines
same-named globals — merging them would change behavior), and a
`#pragma pack(1)` inside an *enum* in box.h (hard error in clang, no effect
on enums — deleted).

**Archive-pull semantics are load-bearing**: the flat link initially failed
because several 1998 archive members are dead code with unresolvable
references — `mix_tab.o` wants `Drv_Best_Match_RGB` which exists nowhere in
the release, `render88.o` wants asm-only span loops, `optim2.o` wants the
never-linked ray tracer. They must stay unpulled exactly as in 1998, so the
build links one `lib_all.a`, and dem/ objects directly.

## Caveats

- This is the **v1.3 source + v1.2 data** pair, compiled with clang
  `-O2 -ffast-math` on arm64 (double-precision FPU, no x87 80-bit). It is a
  *reference implementation* oracle, not a bit-level twin of the shipped
  i386 binaries — cross-check contested pixels against DOSBox/Wine captures
  of the release before treating a discrepancy as port error.
- `dem/fx1/bilin2.c` is broken in the source release (author's README: the
  bilinear interpolation was "trashed" during the SunOS port). The galaxy
  sky warp (parts 47-55) and caustics visuals show it. Repair against the
  shipped binary is an open task; the oracle currently reproduces the
  *damaged* source behavior there.
- Runs with `-nosound`; the WAV driver is registered but audio output is
  untested. Music timing does not affect visuals (visuals key off the ms
  clock only).
