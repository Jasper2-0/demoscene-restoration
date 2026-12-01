# Tribes — reverse-engineering notes

- demozoo: https://demozoo.org/productions/19311/
- pouet: https://www.pouet.net/prod.php?which=314
- Melon Dezign & Pulse, 1997-12-29 — **1st, PC Demo, The Party 1997** (Aars, DK)
- credits: Unreal + Camel (code), Antony (graphics), Falcon + Scorpik (music),
  Alex + Unreal (direction)

## Leg 1 — triage (2026-08-27)

### What the authors said (TECH.NFO, TRIBES.NFO)

`TECH.NFO` shipped with the final release and answers the two questions that
usually cost a day of disassembly:

- **Renderer is PTC** — "Prometheus True Color", Glenn "Gaffer" Fiedler's
  portable truecolor framebuffer library. PTC hands out a linear truecolor
  surface and blits it; it is not a 3D API. So Tribes has **no hardware
  graphics dependency at all** — every pixel comes out of its own software
  rasteriser. Modes used, per the NFO: 320x200x16, 640x480x16, 640x480x32
  (described as "ARGB8888 24 bit").
- **Music is USelessModulePlayer** (Freddy "FreddyV" Vettele), matching
  Demozoo's `useless-sound-system` tag. Two XM modules ship in the container.
- Target machine: 16 MB RAM minimum, Pentium 166. `-bigmem` preloads material
  at the start and again mid-show "resulting in smoother action between the 3d
  parts" — i.e. there is a mid-show cache flush, which the script confirms
  (`FreeCache`).

### The three archives

| archive | contents | note |
|---|---|---|
| `pmtribes.zip` | `TRIBES.EXE` + `ENGINE.ARC` | The Party 1997 compo build |
| `tribesfi.zip` | `Tribes.exe` + `TRIBES.TP7` + NFOs | "FINAL EDIT", Feb 1998 |
| `tribes-dev-sun-303_win_linux_wrappers.zip` | `bod-bin-4/vir*` | **not a Tribes build** |

Both executables are **MZ+LE, DOS4GW** (`e_lfanew=0x2c90`, magic `LE`), with
byte-identical MZ stubs. Not PE — `pefile` does not apply, this needs an LE
reader.

The third archive is a set of ~20-32 KB SDL binaries (i386 ELF + PE32),
one per demo: `virtri` (Tribes), `virsun` (Sunflower), `vir303` (ACME's 303),
`virdev` (Devotion). Its `Thanks` file credits *Niklas "pascal" Beisert for LE
and PMODE/W loaders*, and its `README` says only that libSDL 1.2 is required.
So these are **generic DOS LE/PMODE-W loaders hosted on SDL**, not
reimplementations. That makes `virtri` a candidate oracle: the original's own
code running natively on i386, with SDL as a single interception point for
frame capture. UNVERIFIED — not yet run.

### Container format (ENGINE.ARC / TRIBES.TP7)

Cracked and implemented in `work/unpack.mjs`. A singly-linked list of records
with **no central directory** — which is why the build could append to it
during development. All offsets are ABSOLUTE file offsets:

```
u32 sizeUncompressed
u32 sizeStored        (== sizeUncompressed when not packed)
u32 nameLen           (including the NUL)
u32 dataOffset        (== nameOffset + nameLen)
u32 nameOffset        (== recordOffset + 25)
u32 nextOffset        (absolute; 0 or >= EOF ends the list)
u8  codec
char name[nameLen]    (NUL-terminated)
u8  data[sizeStored]
```

The list accounts for **both containers to exactly zero slack** (83 entries /
4,954,139 bytes; 95 entries / 5,429,339 bytes). That is the decidable check the
unpacker asserts on.

**The codec byte outranks the file extension.** Five entries named `*.PNG`
carry JPEG streams and one named `*.UNR` carries a PNG — confirmed against
magic numbers, not assumed. Naming output from the extension would hand a
decoder the wrong bytes.

| codec | meaning | packed |
|---|---|---|
| `'0'` | stored, no codec | no |
| `'j'` | stored JPEG stream | no |
| `'p'` | stored PNG stream | no |
| `'2'` | "dlz" packer | yes |
| `'3'` | LZ77-family | yes |

- **codec `'2'` ("dlz")**: 9-byte magic `B4 4C CD 21 9D 89 'd' 'l' 'z'`, then a
  mode byte 0 or 1. `B4 4C CD 21` is `mov ah,4Ch / int 21h` (DOS terminate) used
  as a joke signature. Across the party container the mode byte tracks
  uncompressed size exactly: everything <= 128,012 bytes is mode 0, everything
  >= 169,828 is mode 1, so it reads as a **window-size selector**. INFERRED —
  the corpus only bounds the threshold to (128012, 169828]. 128 KiB falls in
  that interval but is *not* proven; the packer in the LE binary decides it.
- **codec `'3'`**: u32 LE uncompressed size (verified equal to the record's
  `sizeUncompressed` on every entry), then the stream. `"Extend"` appears as
  literal bytes at the head of both `.XM` entries before diverging from
  `"Extended Module: "` — the fingerprint of literal/match control coding.
  Only ever wraps `.XM`, `.RGB` and three `.RAW`.

Neither packed codec is decoded yet. Both must come out of the LE executable
rather than be guessed (METHOD.md §3); `work/unpack.mjs` writes packed entries
as raw `.dlz`/`.lz3` blobs so the decoder work has a fixed corpus to test on.

### Asset inventory

`.RAW` entries are all exactly **128,012 = 320*200*2 + 12** — a 16-bpp
framebuffer-shaped image with a 12-byte header, matching PTC's 320x200x16 mode.
`.RGB` entries are all **192,000 = 320*200*3**. Party build ships more PNG;
the final build re-encodes much of it to JPEG (Photoshop 3.0 markers present).

### The script is plaintext — and the final build stores it uncompressed

`SCRIPT.UNR` and `SCRIPT2.UNR` are the demo's director scripts, **with the
authors' own comments intact**. In `ENGINE.ARC` they are dlz-packed; in
`TRIBES.TP7` they are codec `'0'`, i.e. readable today with no decoder.

Line format is `<bar> <tick> <Command> [args]`, `;` comments, one `@` line.
**The two leading numbers are music time, not seconds** — ticks run past 64.
So the show is sequenced off the XM module's playback position, and the port
must drive its clock from the module, not from elapsed wall-clock time.

- `SCRIPT.UNR` — bars 0..34, 64 commands, 8 scenes, `Play` totals 248 s
- `SCRIPT2.UNR` — bars 0..128, 82 commands, 6 scenes, `Play` totals 269 s

Vocabulary is small and declarative: `Init <scene>.exp`, `Play <seconds>`,
`SetCam <n> <arg> <seconds>`, `DeInit`, `FreeCache`, plus per-scene effect
cues (`TitleParticles`, `showcredit`, `tatoomorph`, `initdof1`,
`normaltokiddof1`, `kidsays`, `grlsays`, `inithandy0`, `showhandy1`, `theend`,
`cross`, `crossethno`, `playfade`, `hideobjects`, `unhideobjects`,
`particleson`, `noflares`, `yesflares`, `loadendscreens`).

14 distinct `.EXP` scenes are referenced across the two scripts.

### The .EXP lineage — Tribes predates Wonder and Energia

Unreal coded Tribes for Pulse in 1997 and later worked with Sunflower, whose
`wonder` (1999) and `energia` (2001) are already restored in this repo and
**ship `.exp` as a web asset**. The formats are the same family:

| production | year | group | magic |
|---|---|---|---|
| tribes | 1997 | Pulse | **`UEXP`** |
| wonder | 1999 | Sunflower | `SUNF`, `KEXP` |
| energia | 2001 | Sunflower | `SUNF` |

`UEXP` is a third, earlier magic. It is **not** parse-compatible with
`shared/sunflower/js/exp.js`: patching the magic to `SUNF` and running the
existing parser fails on all three stored Tribes scenes (`unknown record type
28 at 0xc`; `impossible rotation keys count at 0x58`), while `wonder/scene.exp`
parses clean as a control. So the record layout genuinely differs — the
Sunflower parser is a **template for the field semantics, not a drop-in**.

Header shape differs too. `SUNF`/`KEXP` is `magic, u32 frameEnd`, then records
begin with a name string. `UEXP` is `magic` followed by several u32s and then a
float that looks like a frame count (`SCENE2` 500.0, `SCENE5` 1000.0, `CREDS`
240.0) — no inline name at +12.

## Leg 2 — the executable, and both packers (2026-08-27)

### Mapping the LE (work/tools/le.mjs)

Not packed: Watcom C/C++32 runtime strings are in the clear. Two objects —
obj1 code at base 0x10000 (flags 0x2045, READ|EXEC), obj2 data at 0x90000
(0x2043, READ|WRITE). Three things in the format had to be got right:

- Object page map entries are a **24-bit BIG-endian** page number plus a flag
  byte, in a file whose every other multi-byte field is little-endian.
- The LE header carries a *module directives entries* count at +0x64. Omitting
  it shifts every later field by four and the data-pages offset reads as
  garbage. Data pages are at **+0x80** here, not the +0x7c a shortened layout
  predicts.
- In a fixup record with the source-list flag, the **count** sits where the
  offset would be and the actual source offsets come *after* the target data.
  Reading them in place walks the record out of alignment and every subsequent
  fixup on that page decodes as nonsense.

Both builds now load with **zero unsupported fixups** (11,577 final / 11,459
party, all type 7). Cross-references are therefore trustworthy.

### The engine's own module map

Watcom bakes `__FILE__` into every `assert`, so the binary names its own source
files. 17 of them, at these addresses in obj2:

`example.c` `mem.c` `svga.c` `files.c` `images.c` `particle.c` `misc.c`
`Bscene1.c` `ralloc.c` `preload.c` `jpeg.c` `pngload.c` `loaduexp.c` `hsort.c`
`flares.c` `matmgr.c`, plus `Bexample.h`.

**There is no decompressor module** — no `dlz.c`, no `unpack.c`. Both packers
live inside `files.c`.

Also recovered from obj2: the script command table at 0x90444 (all lowercase,
so the interpreter folds case — the scripts mix `SetCam`/`Setcam`), the
command-line options `-setup -nointel -bigmem -persp`, and the container name
`tribes.tp7`. And statically linked: **the real IJG libjpeg and libpng**
(their error strings and libpng's packed chunk-name table are present), which
is why codec 'j'/'p' entries are stored verbatim — any standard decoder reads
them.

Leftover debug format string, a direct description of a UEXP record's fields:
`Point[%d] %6.2f,%6.2f,%6.2f Rot %6.2f,%6.2f,%6.2f Per %6.2f,%6.2f UV %d,%d Pyr %d`

### The codec dispatch (files.c, 0x14f64)

`mov dl,[eax+0x18]` reads the codec byte at record offset 0x18 — independently
confirming the record layout derived from the data alone in leg 1.

'j' and 'p' branch to the JPEG (0x1d628) and PNG (0x1d8d0) loaders. Everything
else goes through `sub al,0x30 / cmp al,4 / jmp [cs:eax*4+0x14f50]`, a
**five-entry jump table**: the format defines codecs '0'..'4', not just the
five tags our containers use. '1' (0x15015) and '4' (0x22640) appear in neither
archive.

Neighbouring calls decode themselves by shape: 0x1cd91 is `fseek`, 0x1cb74 is
`fread`, 0x136ac/0x13768 are `malloc`/`free` wrappers taking `__FILE__`/
`__LINE__` — which is why `files.c` had ten cross-references.

### codec '2' — "dlz" (work/tools/dlz.mjs, from 0x1db00)

Called `(eax=src, edx=dst)` with **no length**: the stream is self-terminating.
It computes `sizeStored - 17` into ecx and then immediately `xor ecx,ecx`, so
the compressed length is genuinely unused.

- The header is **17 bytes**, not the 10 leg 1 could see. The 9-byte magic plus
  mode byte is followed by 7 more the routine skips entirely. Since the whole
  header is skipped, the leg-1 "window-size selector" reading of the mode byte
  is unproven and not needed: the decoder's behaviour does not depend on it.
- Bit reader: 16-bit LE words, LSB first, refilled *after* the bit is taken
  (`dec dl` leaves CF alone). Refilling first shifts every later bit by one.
- Grammar: `1` = literal byte; `0 0 <0xFF>` = end of stream; `0 0 <byte>` =
  length-2 match; `0 1 …` = extended offset, with lengths coded unary from 3,
  a 3-bit escape for 9..16, and a literal byte + 17 for runs to 272.
- Offsets accumulate into `bh` by `rcl` from 0xFF downward and are sign-
  extended (`movsx ebx,bx`), so every match is a negative back-reference and
  `mov al,[ebx+edi] / stosb` is deliberately overlapping.

**Verified: 36/36 entries across both containers decode to exactly the
recorded sizeUncompressed** (`node work/tools/dlz-check.mjs`). Every .EXP head
reads `UEXP`; party `SCRIPT.UNR`/`SCRIPT2.UNR` decode to 100.00% printable text
whose verbs match the command table found independently at 0x90444. A
desynchronised LZ decoder cannot produce that.

### codec '3' — LZHUF (work/tools/lzh.mjs, from 0x1dc41)

Not a second mode of dlz — the two share no code. Adaptive-Huffman LZ of the
LZHUF/LHA lineage: model init at 0x1dd7c is `StartHuff()`, 0x1de16 is
`reconst()`, 0x1df27 is `DecodeChar()` + `update()`, all transcribed
structurally rather than by pattern-matching.

- Header: u32 LE uncompressed size, then an **MSB-first** bit stream. No
  terminator — it ends when the output is full.
- **Five independent models**, 0xdfc bytes apart. That stride is exactly
  `freq[512] + prnt[767] + son[511]` words, which is how the layout was
  confirmed: model 0 match length (MAX_FREQ 0x0e00), 1 offset-high (0x1c00),
  2 offset-low (0x0200), 3 literal-run count (0x0800), 4 literal byte (0x0480).
  Each rebuilds its tree at its OWN threshold — the original writes the value
  to a global before every decode.
- A match length of **2 skips the offset-high symbol entirely**; model 1 must
  not be advanced in that case.
- Offset is `(high << 8 | low) + 1` back from the output pointer, copied by a
  byte-wise `rep movsb`, i.e. intentionally overlapping.

**Verified: 18/18 entries across both containers decode to exactly the recorded
sizeUncompressed** (`node work/tools/lzh-check.mjs`), with two independent
sizes agreeing (the stream's own header and the container record).

### The unpack is now total

`node work/unpack.mjs` decodes every entry in both containers: 83 entries /
7,754,950 bytes out of ENGINE.ARC, 95 / 8,553,568 out of TRIBES.TP7.

Recovered and structurally checked:
- `BEGIN.XM` — FastTracker v2.00, **20 channels**, 34 patterns, 43 instruments.
  The 20 channels match Demozoo's `20ch` tag on Scorpik's Tribes music, from a
  completely unrelated source.
- `ALEX.XM` — FastTracker v2.00, 16 channels, 29 patterns, 49 instruments.
- `.RGB` = exactly 320*200*3; `.RAW` = exactly 320*200*2 + 12, matching PTC's
  320x200x16 mode.


## Leg 3 — the virtri oracle (2026-08-27, in progress)

### What virtri actually is

Not an emulator. It links only `libSDL-1.2`, `libc` and `libpthread`, and is
19 KB — far too small to interpret 486 KB of 386 code. Its strings settle it:
it tests for `MZ`, `LE` and `PMW1` signatures, and embeds *"Portions copyright
(c) '94-'98 Niklas Beisert"*, matching the archive's Thanks file crediting
Beisert for LE and PMODE/W loaders.

So virtri **maps the LE image and runs the original's own 32-bit protected-mode
code natively on i386**, standing in for DOS and the hardware. SDL replaces
PTC one-for-one: `SDL_CreateRGBSurfaceFrom` + `SDL_LockSurface` +
`SDL_UpperBlit` + `SDL_Flip`. That makes **`SDL_Flip` exactly "one finished
frame"** — a single, clean interception point for golden capture.

It also fakes a case-insensitive DOS filesystem (`opendir`/`readdir`/
`strcasecmp`) and wants the executable named `tribes.exe`. Options: `-f`
fullscreen, `-mute`, `-h`. Self-described as "Tribes 5th aniversary edition
0.93" (sic), crediting FreddyV, Nix and Gaffer.

### It knows both of our builds, by MD5

virtri identifies the release by MD5 (Colin Plumb's 1993 implementation is
embedded) and captions itself `Tribes(Final)` or `Tribes(Party)`. **Both of our
pinned executables' MD5s are present in it verbatim**:

| build | md5 | in virtri |
|---|---|---|
| party `TRIBES.EXE` | `8943ea73bd640ecbd46bf79e0c64bc67` | @0x42ec |
| final `Tribes.exe` | `122a04874fa4af668979d971a06afbcc` | @0x448c |

This was checked offline, before running anything: the archives we pinned in
leg 1 are exactly the ones the wrapper supports.

### The patch tables — a free map of the engine's OS boundary

Each build has a table of `(kind, demoOffset, hostHandler)` triples, `kind`
0..4, `demoOffset` relative to LE object 1's base 0x10000, `hostHandler` an
address inside virtri. Terminated by 0xffffffff.

- table @0x417c, 22 entries — **party**
- table @0x42fc, 23 entries — **final**

Attribution is evidenced, not assumed: the 0x42fc table contains 0x0cb74,
0x0cd91 and 0x0cac0, which are exactly the `fread`, `fseek` and `fopen` I
identified independently in the *final* build's disassembly in leg 2
(0x1cb74/0x1cd91/0x1cac0 less the object base). Independently, the 0x417c
table's offsets run higher (max 0x6fe90 vs 0x67bc0), matching the party build's
larger object (514,755 vs 485,827 bytes). Both lines of evidence agree, so the
descriptor reads as `{table, ..., md5}`.

These ~23 entries per build are the complete set of OS/libc calls the engine
makes — worth mining when the port needs to know what the engine expects from
its host.

### Harness (work/oracle/)

- `Dockerfile` — `linux/386` debian **bullseye** (bookworm dropped real SDL 1.2
  for an SDL2 compat shim; for an oracle we want genuine 1.2), plus xvfb and a
  compiler for the shim. On Apple Silicon this runs under qemu: slow, faithful.
- `sdlhook.c` — LD_PRELOAD shim. Dumps each `SDL_Flip` as a binary PPM, injects
  `SDL_QUIT` after `ORACLE_FRAMES`, and can replace `SDL_GetTicks` with a
  virtual clock advancing a fixed step per presented frame (`ORACLE_VCLOCK`,
  **off by default** — establish real behaviour before imposing a synthetic
  clock, so a clock bug cannot be mistaken for a port bug).
- `run-oracle.sh` — stages `tribes.exe` + container into a run directory and
  drives virtri under Xvfb.

Nothing here modifies the demo, the wrapper or the container: the code under
observation stays bit-for-bit what shipped.

### RESULT: virtri cannot be hosted under qemu-user. No frames captured.

The image builds, the shim compiles and loads, `xvfb-run` works, and virtri
itself runs fine under `linux/386` emulation — `virtri -h` prints its banner and
exits 0. But every attempt to run the demo **segfaults inside qemu**:

```
qemu: uncaught target signal 11 (Segmentation fault) - core dumped
```

Isolated with a three-way test (same binary, three working directories):

| directory contents | result |
|---|---|
| empty | clean: `open tribes.exe: No such file or directory`, `Have a nice day`, exit 0 |
| `tribes.exe` only | **segfault** |
| `tribes.exe` + `tribes.tp7` | **segfault** |

So virtri crashes **as soon as it loads the LE image**, before it ever needs the
container. Both the party and final builds fail identically, and it is not the
environment: `SDL_AUDIODRIVER=dummy` and `SDL_VIDEODRIVER=dummy` change nothing,
and `vm.mmap_min_addr` is 32768, below LE object 1's base of 0x10000, so the
low fixed mapping is permitted.

The diagnosis follows from what virtri *is* (above): it does not emulate, it
**executes the demo's own 386 instructions natively**. qemu-user translates the
loader's own code happily, but the loader then maps an image and jumps into it
using DOS-extender machinery — fixed low mappings, segment/LDT use, hand-written
asm — which is exactly the class of thing qemu-user does not reproduce. Note the
ALSA errors that appear before the crash are a red herring: `-mute` suppresses
virtri's mixing but not `SDL_Init(SDL_INIT_AUDIO)`, and killing audio entirely
does not prevent the segfault.

**This is a property of the host, not of virtri.** virtri would very likely work
on any real x86 PC (it is a 32-bit binary; an x86_64 Linux box with multilib and
libSDL1.2 should run it). It cannot work under emulation on Apple Silicon.

### Consequence: prefer an emulator over a loader

The distinction that matters for choosing an oracle:

- **virtri is a loader** — needs a real x86 CPU, fragile under emulation.
- **DOSBox is an emulator** — it interprets the 386 itself, so it does not care
  what the host architecture is and runs natively on arm64. It also removes the
  wrapper from the trust chain entirely, running the shipped `TRIBES.EXE`
  directly under DOS4GW.

DOSBox is therefore the better oracle *on this machine*, and arguably better in
principle. It needs `machine=svga_s3` for the VESA modes PTC drives, fixed
`cycles=` for determinism, and its frame capture rather than an SDL shim.
The work/oracle/ harness is kept: the Dockerfile and staging logic carry over,
and sdlhook.c stays useful if the oracle is ever run on real x86 hardware.


## Leg 4 — the DOSBox oracle (2026-08-27, in progress)

Chosen after virtri was ruled out (leg 3). DOSBox **emulates** the 386 rather
than executing it, so it runs natively on arm64 — no qemu, much faster, and it
drops bod's wrapper and its patch tables out of the trust chain: the only things
between the 1997 code and the captured pixels are DOSBox and the capture shim.

### The extender is missing from every release archive

First run failed with:

```
Stub exec failed: dos4gw.exe — No such file or directory
```

`TRIBES.EXE` is only the LE image plus a DOS4GW **stub loader**. The extender
itself (`DOS4GW.EXE`) is in none of the three archives — the release expected it
to be present on the user's DOS machine. This is precisely the gap virtri was
built to fill, since a loader *is* an extender.

DOS4GW is proprietary (Tenberry), so the oracle supplies **DOS/32A**, a free
drop-in replacement that runs DOS/4GW LE binaries. Its licence is BSD-style:
redistribution permitted with the copyright notice and the acknowledgment
*"This product uses DOS/32 Advanced DOS Extender technology."*

| item | value |
|---|---|
| source | `https://sourceforge.net/projects/dos32a/files/latest/download` |
| archive sha256 | `1b16a3cd147fd5f478d119d50acc33b2f95cd9f157814d83d99f9742f34e10c4` |
| `binw/dos32a.exe` sha256 | `7776e4d8e148e17180e3cc1b1f4c0f635d531d039375fa595a7733667b0fb380` |
| runtime version reported | DOS/32A Protected Mode Run-time 7.35 |

Vendored to `work/oracle/vendor/` (gitignored, not committed). With it in place
the stub failure disappears and the demo starts.

### Harness

- `Dockerfile.dosbox` — arm64-native debian bookworm + dosbox + xvfb + the shim.
- `dosbox.conf` — every non-default is load-bearing: `machine=svga_s3` for the
  VESA 2.0 linear framebuffer the 640x480x16/32 modes need (plain `vga` would
  strand the demo in a fallback path and we would measure the wrong picture);
  `scaler=none` + `aspect=false` because both resample, which would make every
  captured pixel a filtered guess; `core=normal` and `cycles=fixed` for
  reproducible instruction timing; and **sound left ENABLED** because the show
  is sequenced off the XM module's position (leg 1), which the Sound Blaster
  IRQ drives — disabling the card would change the timeline, not just the audio.
- `sdlhook.c` — now also hooks `SDL_UpdateRect(s)` (DOSBox presents that way
  with `output=surface`, and only a full-height update counts as a frame, or the
  frame index would inflate) and logs every `SDL_SetVideoMode` without altering
  it. That log is the most useful diagnostic the boundary offers.

**The capture pipeline is proven**: it captures DOSBox's own splash screen
correctly, converted for viewing by `work/tools/ppm2png.mjs`.

### STATUS: the demo starts, initialises, then hangs before any graphics mode

DOS/32A loads and prints its banner. Then nothing: no error, no output, and
**`SDL_SetVideoMode` is only ever called for 640x400**, which is DOSBox's own
text-mode window. The demo never requests 320x200 or 640x480.

**Initialisation is NOT the problem.** Removing the container from the drive
makes the demo print, within 120 s:

```
FILE ERROR : No archive file!!! tribes.tp7
```

That is `files.c`'s own message. So CPU detection, timer setup and PTC startup
all complete, and the demo reaches the container-opening code quickly. With the
container present it goes quiet — the time disappears somewhere in **loading**.

Ruled out, each by a test rather than by argument:

| suspect | test | result |
|---|---|---|
| Intel-detection path (`-nointel`, per TECH.NFO) | run with and without the flag | identical |
| a setup/config screen | `-setup` | identical |
| Sound Blaster init hanging | `sbtype=none` + `nosound=true` | identical |
| emulation speed | arm64 interpreter, 25 min budget | identical |
| emulation speed | **amd64 + `core=dynamic` under Rosetta 2** | identical |
| X / video driver | `SDL_VIDEODRIVER` x11 vs dummy | identical |

The speed tests deserve a note. An early "fast" run was invalid: Debian's DOSBox
0.74-3 on arm64 ships **no recompiler**, so `core=dynrec` was rejected —
`"dynrec" is not a valid value for variable: core` — and silently reset to the
interpreter. The real speed test was therefore redone on `--platform=linux/amd64`
(Rosetta 2) with the genuine `core=dynamic`. It behaves exactly like the 25-minute
arm64 interpreter run, so **the demo is hung, not slow.**

### The extender: found the period-correct one, and it is NOT the cause

`DOS4GW.EXE` was sourced from Open Watcom's official distribution, which carries
a redistributable DOS/4GW (it was always redistributable with Watcom-built
programs, which is why period releases bundle it).

| item | value |
|---|---|
| version | **DOS/4GW 1.97**, Protected Mode Run-time, built May 19 1994 |
| copyright | Rational Systems, Inc. 1990-1994 |
| size / sha256 | 265,396 / `b8265123ac8a189637448618409ef3ecd2e9f3e1a47062c685a02240f688dec1` |
| source | `open-watcom-2_0-c-dos.exe`, `binw/dos4gw.exe` (extract with `bsdtar`) |

1.97 is the right period version: it shipped with Watcom 10.x, matching the
`WATCOM C/C++32 Run-Time system ... 1988-1995` string in TRIBES.EXE itself, and
it was the ubiquitous build through 1997. The stub imposes no version
requirement of its own — it just resolves `dos4gw.exe` via `DOS4GPATH`.

Both extenders are now shipped and selected by `EXTENDER=dos4gw|dos32a`, because
the extender was the one non-original component and therefore worth being able
to isolate. With `dos4gw` the demo is launched directly (`TRIBES.EXE`), since the
stub finds the extender itself.

**Result: identical to DOS/32A.** Same 640x400-only mode log, same silence, no
error from DOS/4GW either. The extender hypothesis is dead.

### Eight hypotheses eliminated; the hang is unexplained

| suspect | test | result |
|---|---|---|
| Intel-detection path | `-nointel` | identical |
| setup/config screen | `-setup` | identical |
| Sound Blaster init | `sbtype=none` + `nosound=true` | identical |
| speed (interpreter) | arm64, 25 min budget | identical |
| speed (recompiler) | amd64 + `core=dynamic` under Rosetta 2 | identical |
| X vs headless | `SDL_VIDEODRIVER` x11 / dummy | identical |
| **extender** | DOS/32A 9.1.2 vs **genuine DOS/4GW 1.97** | identical |
| **CPU speed calibration** | `cycles=fixed` 20k / 60k / 100k / 200k / max | identical |
| **VESA / chipset detection** | `machine=` svga_s3 / et4000 / paradise / vesa_oldvbe | identical |

What IS known, positively:

- Initialisation completes. Removing the container makes the demo print
  `FILE ERROR : No archive file!!! tribes.tp7` — `files.c`'s own message —
  within 120 s. CPU detection, timers and PTC startup all finish.
- **The demo is spinning, not blocked: `docker stats` shows 96% CPU.** So it is
  executing instructions, with no output and no progress, indefinitely.
- `SDL_SetVideoMode` is never called for anything but 640x400 (DOSBox's own text
  window), so the demo never requests a graphics mode.

The cycle sweep is what killed the calibration-loop theory, and the chipset
sweep killed the VESA-detection theory — the two explanations that best fitted
"spinning at 100% with no output". Black-box probing has run out of road.

### SOLVED: it was never hung. It is waiting for a keypress.

The static route settled it. Ghidra cannot load LE, but `work/tools/le.mjs`
already emits a **fixed-up flat image**, which Ghidra imports as raw binary
(`-loader BinaryLoader -loader-baseAddr 0x10000`, `x86:LE:32:default`).

One catch, and the repo's own `tools/ghidra/ForceDisasm.java` exists precisely
for it: auto-analysis found **517** functions and left most of the image
undefined; ForceDisasm took it to **1652** (+1132). Without that pass the
functions below simply do not exist to query, and a search returns a confident
"not found" for code sitting right there in the bytes.

`main` is `FUN_00012ed4` (0x12ed4..0x132ca). The relevant fragment:

```
00012F9D  call 0x14d0c    ; OpenArchive("tribes.tp7")
00012FA2  call 0x10148    ; build two 256x256 (i*j)>>8 modulate tables
00012FA7  mov  eax,0x1    ; <-- HARDCODED CONSTANT
00012FAC  mov  edx,0x1e0  ; 480
00012FB1  call 0x133c8    ; if (eax == 0) quiet_init() else SETUP_MENU()
00012FB6  mov  eax,0x280  ; 640
00012FBB  call 0x15384    ; PTC video init, 640x480 -- only AFTER the menu returns
```

`FUN_000133c8` is `if (in_EAX == 0) FUN_00075727(); else FUN_0007529f();` and
`eax` is set to a **literal 1** two instructions earlier. It is not derived from
a command-line flag, so **there is no way to switch the menu off from outside**.

`FUN_0007529f` is FreddyV's *Useless Sound System* setup screen: a
`do { ... } while(true)` loop, drawing via `int 0x10`, referencing the strings
`(c) 1996-1997 FreddyV/Useless`, `Select sound output` and `Select output mode`.

**Confirmed visually** by capturing a frame: the screen shows
*"Useless Sound System v1.05B setup"* with a device list (Autodetect, AMD
Interwave, Gravis UltraSound, five Sound Blaster variants, Internal Speaker, No
sound), highlight parked on an entry, waiting for input.

This explains every observation at once, which is why nine separate hypotheses
all came back "identical":

| observation | explanation |
|---|---|
| only ever 640x400 | it is a TEXT-mode menu; video init is the *next* call |
| 96% CPU, no progress | `do/while(true)` polling the keyboard |
| empty stdout / OUT.TXT | drawn with `int 0x10`, not `printf` |
| identical under every extender, cycle count, chipset, sound setting | none of them matter to a keyboard wait |
| `FILE ERROR: No archive file!!!` appears within 120 s | that path runs *before* the menu |

The demo is behaving exactly as designed. A 1996-97 sound-configuration menu on
every run was completely ordinary; TECH.NFO simply does not mention it.

### Getting past it — unfinished

`work/oracle/` now ships `xdotool` and `ORACLE_KEYS` / `ORACLE_KEY_DELAY` /
`ORACLE_KEY_GAP` to type into the menu, plus `ORACLE_PARTIAL=1` in the shim
(a text-mode menu redraws only its own rows, so the full-height frame filter was
rejecting it -- with the filter on, a screen that IS being drawn looks like one
that is not; frame count went 1 -> 211 once partial updates were accepted).

Keys still do not reach DOSBox. Two causes found and fixed, one outstanding:

- DOSBox leaves **WM_CLASS empty**, so `xdotool search --class` never matched.
  Search by `--name "DOSBox"` instead (the title also usefully reports
  `Program: TRIBES`).
- `xdotool key --window <id>` sends **synthetic XSendEvent** keys, which SDL 1.2
  ignores. They look delivered and do nothing. Use XTEST (`xdotool key`) after
  focusing.
- STILL FAILING: with `windowfocus --sync` + XTEST the menu cursor does not move.
  Most likely there is no window manager under Xvfb, so focus never really
  sticks and SDL never sees the window as active. Next thing to try is running a
  minimal WM (matchbox/openbox) inside the Xvfb session, which is the standard
  fix for exactly this.

Once the menu can be driven, note the highlight does NOT start on "Autodetect",
and DOSBox has GUS emulation off by default, so the cursor must be driven to a
device that exists (clamp upward to Autodetect, or down to Sound Blaster 16 to
match `sbtype=sb16`) rather than just pressing Return.

### Can the menu be skipped? Investigated: no clean route.

**Does USS save its configuration to disk? No.**

- No `.CFG` / `.INI` / config filename string exists anywhere in the image.
- `fopen` (0x1cac0) has exactly **four** call sites. Two open the container with
  mode `"rb"` (0x14d3c, 0x14f00). The other two use `"wb"` (0x17592, 0x1d7b6)
  and are not config: neither takes a config filename, and 0x1d7b6 sits beside
  the JPEG/PNG loaders, matching the `zt?frame=%d` debug strings — a screenshot
  or dump path.
- The only environment string in the sound region is `ULTRASND` (the Gravis
  variable, read for autodetection), not a config path.

So a choice made in the menu cannot be remembered between runs.

**Is there a command-line or build route? No.** The "ask the user" flag is a
hardcoded constant at the call site in BOTH builds:

```
final  00012FA7  mov eax,0x1        ; then call 0x133c8
party  00012981  mov edi,0x1  ...  000129AF  mov eax,edi ; then call 0x12d4c
```

EDI is callee-saved under Watcom's register convention, so it is still 1 at the
party build's call. The dispatcher itself is `test eax,eax / jnz` — nonzero
means menu. No argument feeds it.

**Is there a patch route? Yes, but it crashes as-is.** Changing the constant to
0 takes USS's autodetect path instead. Verified byte-exact:

| build | vaddr | file offset | bytes | patched to |
|---|---|---|---|---|
| final | 0x12fa7 | 118183 | `b8 01 00 00 00` | `b8 00 00 00 00` |
| party | 0x129af | 115631 | `89 f8` | `31 c0` |

Implemented in `work/oracle/run-dosbox.sh` as `ORACLE_SKIP_SETUP`, patching only
the STAGED COPY and verifying the bytes first (that guard immediately caught an
off-by-0x200 error in my own hex-to-decimal conversion — it refused to patch
rather than writing into an unrelated instruction).

It does skip the menu: with partial-frame capture the count drops from 211
(menu constantly redrawing) to 3 (static screen), and the menu is visibly gone.
**Then the demo aborts:**

```
Illegal read from a309c2a2, CS:IP 70: 53e8
terminate called after throwing an instance of 'char*'      -> SIGABRT (134)
```

The menu is not cosmetic. Stepping through its sub-prompts (`Select port`,
`Select IRQ`, `Select DMA`, `Select mixing rate`, `Select output mode`) is what
writes the device globals `DAT_00078c7a/7c/7d/7e/80`. The autodetect path
(`FUN_0007664e` probes the driver table at 0x750bb, `FUN_000766e8` inits the
winner) never populates them, so the driver dereferences uninitialised state.
The `char*` exception is an error string thrown and never caught.

`ORACLE_SKIP_SETUP` therefore **defaults to 0**. Making it usable would mean
also pre-seeding those globals with Sound Blaster 16 values — a much more
invasive patch, and one that starts inventing configuration the original never
had. Driving the real menu keeps the binary untouched and is the better route.


### Driving the menu works: the oracle now reaches the demo's real video mode

The blocker was the missing window manager. Under bare Xvfb nothing holds the X
input focus, so SDL never treats its window as active and every synthetic
keystroke is dropped — `xdotool` exits 0 and the cursor never moves. Adding
**matchbox-window-manager** (and starting Xvfb explicitly instead of via
`xvfb-run`, so a WM can be started inside it) fixed it. Three separate causes
had to be cleared in total:

1. DOSBox leaves **WM_CLASS empty** — search by `--name "DOSBox"`.
2. `xdotool key --window` sends **synthetic XSendEvent** keys, which SDL 1.2
   ignores. Use XTEST (plain `xdotool key`) after `windowactivate`.
3. **No WM meant no focus.** This was the one that actually mattered.

Menu navigation: twelve `Up` (the list clamps at the top, so this reaches
"Autodetect best device" from wherever the highlight starts) plus **one**
`Return`. That is the entire menu — with Autodetect chosen, USS does not ask the
port/IRQ/DMA/rate/mode sub-questions.

**Input is self-limiting.** The shim writes a `.graphics` marker the moment
`SDL_SetVideoMode` is called with anything other than 640x400, and the key loop
stops on it. This is not tidiness: trailing keystrokes meant for the menu reach
the *running demo*, and earlier runs died instantly because of it.

**Result — the demo enters its real mode:**

```
[oracle] SetVideoMode 640x480 32bpp flags=0x1 (at frame 8)
[oracle] graphics mode reached -- stopping input after: Up x12 Return
```

640x480x32 is exactly what TECH.NFO documents (`640 x 480 x 32 bpp ... ARGB8888`).

**Verified against a control**, because matchbox mapping/resizing the DOSBox
window ALSO calls `SDL_SetVideoMode` and could fake this: running DOSBox with
the WM and **no program at all** produces only 640x400. So the 640x480 is the
demo, not the window manager.

### Next blocker: the engine's own heap check

After entering graphics the demo exits cleanly (exit 0, not a crash). Capturing
its stdout (`DEMO_ARGS="> OUT.TXT"`) gives the reason, in the engine's own words:

```
Memory Error: Memory heap corrupted.
```

That string belongs to `mem.c`'s error set (`0 byte Malloc.` / `Out of memory.` /
`Memory heap corrupted.` / `Memory block already free.`). So this is the demo's
own allocator refusing to continue — note it is NOT "Out of memory", which the
same module would have reported for a plain shortage.

Untried, in order of expected value:
1. `memsize` — currently 31 (DOSBox warns above that). TECH.NFO wants 16 MB
   minimum and says `-bigmem` wants considerably more.
2. `ems=false` / `xms` tuning — DOS/4GW programs can be sensitive to EMS.
3. `-bigmem`, which changes the preload strategy (and is what TRIBES.NFO
   recommends for "full enjoyment").
4. The party build, which has never been run past the menu.


### Re-sweeps past the menu (the earlier ones were void)

Every chipset/cycles sweep before this point was taken while the demo sat in the
sound menu, so all of them were measuring a keyboard wait and could only come
back "identical". Redone now that the menu is driven:

| config | reaches 640x480x32 | demo's own stdout |
|---|---|---|
| `machine=svga_s3`, `cycles=max` | yes | `Memory Error: Memory heap corrupted.` |
| `machine=vesa_nolfb` | **no** | `problem with graphics adapter - could not initialize any video mode` / `try running UNIVBE.` |
| `machine=svga_et4000` | **no** | same video-mode failure |
| `machine=svga_s3`, `cycles=fixed 60000` | yes | `Memory Error: Memory heap corrupted.` |
| `-bigmem`, `machine=svga_s3` | yes | (run had no redirect) |
| `memsize` 32 vs 63, with and without `-bigmem` | yes | `Memory Error: Memory heap corrupted.` |

Conclusions:

- **`machine=svga_s3` is REQUIRED, now empirically rather than by assertion.**
  PTC needs a VESA 2.0 linear framebuffer; the banked (`vesa_nolfb`) and ET4000
  paths cannot supply 640x480x32 and the demo says so in its own words. This
  also proves the video-init error path prints correctly — so "heap corrupted"
  is reached AFTER a successful mode set, not instead of one.
- **Chipset, cycle count and memory size are all eliminated.** Every config that
  reaches graphics hits the same heap error.
- Residual doubt on `-bigmem` alone: in the redirected runs the literal text
  `-bigmem` appeared inside OUT.TXT, so DOSBox's simplistic `>` parsing may not
  have passed it as an argument. The `memsize` results are unaffected (config
  file, not command line).

**One 640x480 frame has been captured — and it is entirely black.** That is the
freshly-opened display surface, not content: the demo opens its mode and dies at
the heap check before drawing. Nothing of the show has been rendered yet.

### Next: the engine's own allocator

`Memory heap corrupted.` is not a shortage — `mem.c` has a separate
`Out of memory.` for that. With `Memory block already free.`, `Unfreed pointer:`,
`free'd from` and an assert on `mem_count == 0 && mem_scount == 0`, this is a
**debug allocator with guard bytes**: a sentinel around an allocation has been
overwritten, and the engine catches it itself.

`mem.c` is located: 11 `__FILE__` references spanning ~0x134c8..0x13a82, and it
owns the wrappers already identified — `malloc` 0x136ac, `calloc` 0x136cc,
`free` 0x13768. The next step is to read the checker (the function referencing
the message blob at 0x134c8), learn what it validates and when it runs, and from
there identify which allocation is being overrun.


### SOLVED: the oracle runs. Pick the sound device explicitly.

`Memory Error: Memory heap corrupted.` is **not** the demo's `mem.c`. That was a
misattribution on my part, corrected by reading `free()` at 0x13768: the demo's
allocator is a guard-byte debug heap whose messages are `Pointer x%x underrun`,
`Pointer x%x overrun`, `More frees than allocs at `, and
`error: mem_numalloc = %ld, dl->nbytes = %d`. None of those is the message we saw.

The message belongs to the `$`-terminated tables in object 1 beside the USM
strings — `Sound System Error:`, `Timer Error:`, `File Error:`,
`File loader Error:`, `Output device Error:`, `Memory Error:`,
`USM player Error:`. That is **the Useless Sound System's own error vocabulary**.
The failure was in the sound library, not the engine.

Cause: the menu's "Autodetect best device" selects a device DOSBox does not
emulate. The menu's default highlight sits on **Gravis UltraSound**, and DOSBox
has GUS off by default; USS then falls over after the display is already open,
which is why it looked like a rendering-stage bug.

**Fix: drive the menu to "Sound Blaster 16" instead of Autodetect** — matching
`[sblaster] sbtype=sb16`. Clamp the cursor to the top with twelve `Up` (the list
stops there), then seven `Down` to reach Sound Blaster 16, then `Return`. This
is now the default `ORACLE_KEYS` in `run-dosbox.sh`.

**Result — the demo runs and is captured:**

```
[oracle] SetVideoMode 640x400 0bpp   (DOS text)
[oracle] SetVideoMode 640x480 32bpp  at frame 399
[oracle] SetVideoMode 320x200 32bpp  at frame 404
743 frames captured: 662 at 320x200, 80 at 640x400, 1 at 640x480
demo stdout: EMPTY -- no error
```

The captured frames show the show itself: a character close-up, then sailing
boats — which matches `SCRIPT.UNR`'s own comments at that point in the timeline
("3 boats sailing alone", "BOATS come out behind rock"). The mode sequence also
matches TECH.NFO, which lists 320x200 and 640x480 among the modes used.

### The working configuration

- image `Dockerfile.dosbox`, built `--platform=linux/amd64` (Rosetta 2, so
  DOSBox's `core=dynamic` recompiler is available; the arm64 build has no
  recompiler at all and only offers the interpreter)
- `machine=svga_s3` — REQUIRED, proven: `vesa_nolfb` and `svga_et4000` both fail
  with the demo's own "could not initialize any video mode / try running UNIVBE"
- `EXTENDER=dos4gw` — genuine DOS/4GW 1.97
- matchbox-window-manager inside Xvfb — without a WM nothing holds X focus and
  every synthetic keystroke is silently dropped
- `ORACLE_KEYS` default drives the menu to Sound Blaster 16
- input self-limits on the `.graphics` marker, so keys never reach the demo

Not yet established: **determinism**. Two runs have not been compared frame for
frame, and `cycles=max` is explicitly speed-dependent. Before goldens are taken
the oracle must be pinned to a fixed `cycles=` and shown to reproduce.


## Leg 5 — the port begins: shell, audio, script (2026-08-27)

First leg of the port proper. No geometry: the UEXP format and the rasteriser
are both still unbuilt, so the framebuffer is black on purpose and the page's
job is to prove the SYNC MODEL, which is the part most likely to be subtly
wrong and the most expensive to debug once geometry sits on top of it.

### The cue dispatcher, read out of the binary

`FUN_00011368` (0x11368) is the frame function `main` runs as
`do { c = FUN_00011368(); } while (c == 0)`. Its cue logic:

```
if      (bar[next] <  currentBar)                          -> advance
else if (bar[next] == currentBar && tick[next] <= currentTick) -> advance
```

so a cue fires when the music has reached **or passed** it, cues are consumed
strictly in order through a single cursor (`_DAT_000a1234`), and an unreachable
cue STALLS the cursor — which would look exactly like a hang.

`currentBar` / `currentTick` are read from **0x72a46 / 0x72a4a**, addresses
inside the Useless Sound System's own data. The show clock IS the replayer's
position; there is no seconds value anywhere in the firing rule.

Cue records are 20 bytes at 0x98790, count at 0xa1220, and carry **three**
handler slots — `+0x08` enter (once), `+0x0c` update (every frame while
current), `+0x10` exit (fired on the PREVIOUS cue when advancing). Registration
is one small function per verb, each planting its own handler; the parser side
is per-verb `sscanf` (`%d %d %s` 0x9039c, `%d %d %s %s` 0x90370,
`%d %d %s %f` 0x903a8), which is why the port does not match a fixed arity.

### Mapping, and what is still unresolved

`bar` = song position (order index), `tick` = row. SCRIPT.UNR fits exactly:
bars 0..34 against BEGIN.XM's songLength 35, every pattern 64 rows.

**SCRIPT2.UNR does not.** It reaches bar 128 while ALEX.XM's songLength is 30
with patterns of 24..112 rows. Rather than invent a second scale, `xm-clock.js`
exposes `unreachableCues()` and the page logs them, so the discrepancy surfaces
as a diagnostic instead of a silent stall.

### What shipped

```
web/index.html            launcher + canvas, 4:3
web/assets.json           178 assets across BOTH builds (final 95, party 83)
web/js/screen.js          320x200 (+ the two 640x480 modes TECH.NFO lists)
web/js/present.js         RGB565 -> UNSIGNED_SHORT_5_6_5 upload, 2D fallback
web/js/script.js          parser + CueCursor (the firing rule above)
web/js/xm-clock.js        ScriptClock over XmPlayer.position/row
web/js/assets.js          DATA_BASE — the one file a build rewrites
web/js/main.js            shell, window.__demo, window.__demoReady
web/js/shared/            xm.js audio-clock.js timeline.js asset-catalog.js
work/tools/make-manifest.mjs
work/verify/shell-boot.mjs + gates.json
```

`tribes` is registered in `tools/sync-shared-runtime.mjs`, so the vendored
copies are under the same drift gate as every other production. It takes the
AUDIO half of the sunflower runtime and none of the scene half — minigl and
exp-renderer would be emulating a 3D API this demo never called.

### Two seams worth remembering

- `AssetCatalog.loadBytes` resolves to an **ArrayBuffer**; `XmPlayer.parse`
  calls `b.subarray()` and needs a **view**. These two shared modules had not
  been used together before. Wrap at the seam.
- `DATA_BASE` resolves against `import.meta.url` — i.e. against `web/js/`, two
  levels below the production root — not against the page.

### Verification

`npm run verify:tribes` → `shell-boot` green. 14 assertions across both
scripts: browser-side cue counts agree with the node-side parser (63 / 81), the
schedule is monotonic with finite seconds, and `render()` leaves a frame on the
canvas that survives a screenshot. Sabotage `TRIBES_SHELL_SABOTAGE=cues` bites.

The gate deliberately does NOT assert pixel content: with no rasteriser the
frame is legitimately black, and asserting on it would be asserting on nothing.


## Leg 6 — the UEXP header, from the loader (2026-08-27)

`work/tools/uexp.mjs`. Transcribed from the loader at **0x2b7a0** (the entry the
`init <scene>.exp` path calls, reached from four sites in the show region and
always followed by 0x2e020 and 0x2e174).

After `LoadEntry` (0x14f64) hands back the decompressed file, the loader walks a
cursor from `base+8` reading `[cursor-4]` and advancing 4 — so it consumes six
u32 counts and one float, and records begin at **+0x20**. That is exactly where
`KID PANTS` sat in the leg-1 raw dump.

```
+0x00  char[4]  'UEXP'
+0x04  u32      mesh count      -> calloc(n * 0x358)  loaduexp.c:76
+0x08  u32      camera count    -> calloc(n * 312)    loaduexp.c:78
+0x0c  u32      count, 448 B    -> calloc(n * 448)    loaduexp.c:77
+0x10  u32      count, 244 B    -> calloc(n * 244)    loaduexp.c:79
+0x14  u32      count           (no allocation in that block; 0 in all 14 scenes)
+0x18  u32      material count  -> calloc(n * 0xb9)   loaduexp.c:80
+0x1c  f32      end frame
```

**The record sizes are not inferred.** Each is the constant the loader multiplies
the count by, read off the instruction stream — e.g. `imul eax,ebx,0x358` for
meshes and `imul eax,ecx,0xb9` for materials, with the odd ones spelled as shift
chains (`edx*5<<3 - edx` then `<<3` = 312; `edx*7 << 6` = 448).

### How the two named fields were established

- **material**, 185 bytes, against SUNF/KEXP's 0xAD/0xAE (173/174) for the same
  concept — the nearest neighbour in the family by an order of magnitude.
- **camera**: the count is cross-checked against the number of camera indices
  the director script actually drives for that scene. Across the ten scenes the
  scripts touch, **seven match exactly** and three declare more than the show
  uses; none declares fewer. `node work/tools/uexp.mjs` asserts this and exits 1
  on any violation.

```
scene         meshes cams  448  244  mats  endFrame  scriptCams
SCENE7.EXP        46   15    7   14    31    5760.0    15
SCENE5.EXP        80    8   28    1    47    1000.0     8
SCENE6.EXP        97    7   40    1    53     960.0     7
SCENE1.EXP        32    7    7    2    16    1500.0     7
SCENE8.EXP       103    9    7    3    11    3400.0     8
SCENE2.EXP        31    1    4    2    20     500.0     1
EYETUN.EXP         1    1    0    1     1     250.0     -
```

### Still open

The 448-byte and 244-byte records are lights and targets by elimination — those
are what SUNF has left — but **which is which is not established**, so both are
deliberately left unnamed (`kind448`, `kind244`) rather than guessed. The
+0x14 count is zero in all fourteen scenes, so nothing constrains it yet.

Next is the per-record layout, for which `shared/sunflower/js/exp.js` supplies
the field semantics (objectId/parentId hierarchy, pivot, split position/UV face
indices, TCB tracks) even though the byte layout differs.

### A trap worth recording

Ghidra will not create a function at 0x2b7a0 even after `ForceDisasm`, and
`ndisasm`'s linear sweep mis-frames it (the preceding bytes are padding, so the
sweep decodes `00 53 51` as an instruction and slides). The entry is real —
`53 51 52 56 57 55 89 e5 81 ec 20 01 00 00` is a textbook Watcom prologue and
0x17a87 calls it directly. Disassembling from the known offset works where both
tools do not.


## Leg 7 — UEXP materials established; mesh block located (2026-08-27)

### The material record is 94 bytes on disk

Read off the loop at **0x2b90d**, which copies in order: 16 bytes -> +0x34,
13 -> +0x44, 13 -> +0x51, 13 -> +0x5e, nine floats -> +0x70..+0x90, then three
single bytes. `16+13+13+13+36+3 = 94`.

Thirteen is a DOS 8.3 name plus its NUL, so the three 13-byte slots are texture
maps — the same concept SUNF/KEXP hold in 32-byte fields.

**Do not confuse the in-memory stride with the on-disk one.** The loop ends with
`add eax,0xb9`, so a material occupies **185 bytes in RAM and 94 on disk**. This
matters because the failure is quiet: reading at the wrong stride still parses
early records plausibly, and only the leading character of a later texture name
disappears. That is literally how it was caught — a map read as `ETbody.png`
when the container holds `PETBODY.PNG`. Chasing that one byte gave the true
stride (at 94, `ET BODY` is material index 5 at 0x20 + 5*94 = 0x1f6).

A wrong intermediate conclusion is recorded here on purpose: the records were
first thought to be VARIABLE length. They are not. The drift was the guessed
stride, not the format.

### Validated across the whole corpus

`node work/tools/uexp.mjs` now parses materials and asserts that every non-empty
texture name resolves to a real container entry:

```
material map references: 184 resolve, 0 missing        (all 14 scenes)
```

Sabotage `UEXP_SABOTAGE=stride` shifts the stride by one byte and collapses that
to **10 resolve, 256 missing** — so the check cannot pass by accident. Registered
as the `uexp-header` gate; `npm run verify:tribes` is green on two gates.

Material names are the show's own cast, which is its own sanity check:
`KID PANTS`, `KID BODY`, `KID HAIR`, `KID TORSE`, `GAFOO`, `GAFOO White`.

### The mesh block

Begins immediately after the materials, at `0x20 + materials*94`. For SCENE2
that is 0x778, and the bytes there read **`KID LEG U L`** — a mesh name, which
re-confirms the material stride from the other side.

From the loop at **0x2bbc0** (in-memory stride `0x358` = 856):

```
16 bytes  -> +0x344     the mesh name
u32 x9    -> +0x4c, +0x10, +0x20, +0x1c, +0x200, +0x204, +0x208, +0x20c, +0x28
16 bytes  -> (block)
f32 ...   -> +0x168, +0x16c, ...
```

with `0xffff` written to +0x356 and the record index to +0x354. The -1 sentinel
matches SUNF's `parentId === -1` root convention.

SCENE2's first mesh reads counts of 9 and 14 among those u32s — plausible
vertex/face counts for a leg segment — but **which u32 is which is not yet
established**, and the mesh record is variable-length (vertex, UV and face data
follow), so its on-disk size is still unknown. That is the next step.


## Leg 8 — the mesh record's counts, confirmed by Euler (2026-08-27)

### Field order

The mesh loop (0x2bbc0, in-memory stride 0x358) reads, from the file cursor:

```
16 bytes  -> +0x344    name
u32 x8    -> +0x10, +0x20, +0x1c, +0x200, +0x204, +0x208, +0x20c, +0x28
```

Two traps in reading that sequence, both of which produced a wrong answer first:

1. `mov [edi+0x4c],eax` at 0x2bc69 looks like a ninth field but is **not a file
   read** — eax there is `stride + arrayBase` from 0x2bc64, i.e. a computed
   pointer. Counting it gives nine fields where there are eight.
2. `add ebx,0x14` at 0x2bc66 appears to skip 20 bytes past the name. It does
   not: `[esp+0x74]` is **never updated after the `movsd`**, so ebx still holds
   the PRE-name cursor and `[ebx-4]` lands at name+16. The apparent gap is an
   artefact of the cursor not being written back.

### The counts

The allocations name them: `imul eax,[eax+0x10],0x60` (loaduexp.c:225) and
`imul eax,[edx+0x1c],0x3c` (loaduexp.c:227). So

```
mesh+0x10 = vertex count,  96 bytes per vertex
mesh+0x1c = face count,    60 bytes per face
```

**Confirmed by Euler, not by plausibility.** For a closed triangulated surface
`F = 2V - 4`, and mesh[0] of the fourteen scenes gives:

```
scene         mesh[0]         verts  faces   2V-4
SCENE2.EXP    KID LEG U L         9     14     14   exact
SCENE4/5/6    G BODY             17     30     30   exact
GIRL.EXP      GRLCHEST           37     70     70   exact
SCENE7.EXP    CTY HOUSE02        25     44     46   open
SCENE3.EXP    GRDcliff          122    159    240   open (a cliff face)
TRAVEL.EXP    SKY               321    608    638   open (a dome)
SCENE9.EXP    GRD              1807   3216   3610   open
```

Three exact hits on closed solids, and every miss is a surface that genuinely
has a boundary. That is independent mathematical confirmation of both fields.

The 96-byte vertex is consistent with the leftover debug string found in leg 2,
`Point[%d] %6.2f,%6.2f,%6.2f Rot %6.2f,%6.2f,%6.2f Per %6.2f,%6.2f UV %d,%d Pyr %d`
— position(3) + rot(3) + per(2) floats is 32 bytes of it.

Mesh names read cleanly across every scene (`KID LEG U L`, `EYE`, `GRLCHEST`,
`GRDcliff`, `G BODY`, `CTY HOUSE02`, `TPL PILLAR`, `SKY`), which is the same
kind of corroboration the material map names gave.

### mesh+0x20 is the texcoord count

The loop right after the vertex loop strides **8 bytes** (`add edx,0x8`, two
floats = one UV pair) and terminates on `cmp ebx,[eax+0x20]`, so +0x20 counts
8-byte records. Also recovered there: the vertex array pointer lives at
**mesh+0x1a8**, and the vertex loop's `add eax,0x60` / `cmp ebx,[edx+0x10]`
re-confirm both the 96-byte stride and +0x10 as the vertex count.

The data agrees, in the way texcoords specifically do:

```
mesh[0]         verts   UVs
EYE               241   241     one UV per vertex
G BODY             17    17
CTY HOUSE02        25    25
GRD              1807  1807
GRLCHEST           37    52     more UVs than verts -- seam splits
SKY               321   349
TPL PILLAR        576  1536
KID LEG U L         9     0     untextured
p01               121     0
```

Never fewer UVs than the mesh needs, frequently exactly one per vertex, and
sometimes more where a UV seam forces a vertex split. That is the signature of a
texcoord array and of nothing else.

**Cross-corroboration between two independently decoded record types:**
`KID LEG U L` reports 0 texcoords, and the `KID PANTS` material parsed in leg 7
carries no texture maps. The mesh and material blocks were decoded separately
and agree about the same object.

This also mirrors `shared/sunflower/js/exp.js`, where the texcoord-index block
is omitted entirely when `texcoordCount == 0` — the same design, two years
earlier, which is what makes that parser a usable semantic template.

### Still open

`+0x28` is 12288 (0x3000) in every scene's mesh[0] — constant, so flags rather
than a count. `+0x200..+0x20c` are zero in every mesh[0] sampled and nothing
constrains them yet.

The 96-byte vertex and 60-byte face record layouts are still unread. Note the
vertex loop does NOT copy straight from the file: it composes values through
`[esp+0x110/0x114/0x118]` with fld/fmul sequences, so a transform (pivot, scale
or basis) is applied on load and the on-disk vertex size need not be 96. Until
that is read, the mesh record's on-disk size is unknown and only mesh[0] of each
scene can be located.


## Open questions / next legs

1. ~~RE the two packers~~ — done, leg 2. Both verified against the full corpus.
2. ~~Map the LE executable~~ — done, leg 2 (`work/tools/le.mjs`).
3. Oracle: virtri is RULED OUT on this machine (leg 3) — it needs a real x86
   CPU and segfaults under qemu-user. Next candidate is DOSBox, which emulates
   the 386 and so runs natively on arm64, and which drops the wrapper from the
   trust chain. First question once any oracle runs is whether the show is
   deterministic across two runs; only then is a golden set meaningful.
4. Specify `UEXP` against `shared/sunflower/js/exp.js` as the reference. The
   debug format string at obj2 and `loaduexp.c`'s asserts are the way in.
5. Reference capture: Demozoo lists youtube `enVUWlUNk-c` — not yet fetched or
   alignment-checked.
6. Codecs '1' and '4' exist in the jump table but in neither container. Only
   worth doing if a third release turns up that uses them.
