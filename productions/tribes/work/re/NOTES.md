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

STATUS: not yet executed. The emulated `linux/386` base image pull was still
running when this was written, so **the harness is unproven** — no frame has
been captured yet.


## Open questions / next legs

1. ~~RE the two packers~~ — done, leg 2. Both verified against the full corpus.
2. ~~Map the LE executable~~ — done, leg 2 (`work/tools/le.mjs`).
3. Oracle: virtri under linux/386 Docker, hooked at SDL. Scaffolded in
   work/oracle/, NOT yet run — see leg 3. First question once it runs is
   whether the show is deterministic across two runs; only then is a golden
   set meaningful.
4. Specify `UEXP` against `shared/sunflower/js/exp.js` as the reference. The
   debug format string at obj2 and `loaduexp.c`'s asserts are the way in.
5. Reference capture: Demozoo lists youtube `enVUWlUNk-c` — not yet fetched or
   alignment-checked.
6. Codecs '1' and '4' exist in the jump table but in neither container. Only
   worth doing if a third release turns up that uses them.
