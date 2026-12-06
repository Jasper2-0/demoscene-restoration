# Synergy remix (Solar) — reverse-engineering notes

- demozoo: https://demozoo.org/productions/65557/
- pouet: https://www.pouet.net/prod.php?which=5242
- original: https://files.scene.org/get/parties/2002/woest02/intro/solar-synergy-remix(final-fix).zip

## Triage

(Read every .nfo/.txt/file_id.diz first — see METHOD.md §1. Identify the
packer, parse the PE, find where the data lives and what it links against.)

### First pass (2026-11-29)

- **Release:** `Solar-Synergy(FINAL-FINAL).exe`, 65,536 bytes packed (exactly 64k) and
  159,744 unpacked (.text 0x10614, .rdata 0x150a, .data 0x13000). Also infofile.txt and
  scene.org.
- **Credits (infofile.txt):** crash and ravity code, coat textures, No-XS music. Pouët
  omits crash.
- **The infofile:** a remix of Nosferatu's Synergy (Mekka & Symposium 2001). Nosferatu
  folded a week later; crash and ravity joined Solar "and decided to spice it up". Its
  sibling is productions/synergy, and the engines are probably close kin.
- **Banner string:** "Synergy Remix'solar industries world patent nr #49525".

- **Packer:** UPX (1.07 strings in the original). `work/unpack.mjs` unpacks it beside the
  packed exe, and MANIFEST.sha256 pins both.
- **APIs:** d3d8.dll (Direct3D **8**), WINMM (waveOut: the music is synthesised in the
  exe), GDI32, USER32, MSVCRT. No music or sound DLL. Sonnet (threestate, Assembly 2001
  64k) already has a Direct3D 8 fixed-function layer over WebGL2
  (`productions/sonnet/web/js/minid3d8.js`, its API in MINID3D8_API.md, 116 assertions in
  its test). It covers the subset of IDirect3DDevice8 that Sonnet uses; whatever this exe
  needs beyond that is still to be found. These target GeForce 256-class cards (readme:
  "GeForce 256 or better"), which have no vertex shaders, so they are almost certainly
  fixed-function too.
- **Music:** an embedded XM module, "Extended Module: Nosferatu Intro" (the same title in
  both exes). Sonnet also has an FT2-accurate XM replayer (`productions/sonnet/web/js/xm.js`,
  ported from ft2-clone). Whether this exe's own player behaves like FT2 is unknown, and
  its output is the oracle.
- **The music is the same in both:** same XM title, same musician (No-XS); the remix
  reworks the visuals.

- **Under Wine:** it opens a "Fullscreen Yes/No" message box (no `-win` switch). Answering
  No gives a windowed "Synergy" window (794x425 client area seen by xdotool), which stayed
  black through 60 s of wall time. It may be precalculating textures (slow under
  qemu-i386), or it may be broken. A longer run is the next step.

## Second pass (2026-12-06): it runs, its clock, its engine, and its texture tool

Addresses are the UPX-unpacked image (`synergy-remix.unpacked.exe`, base 0x400000).
Reading aids: the parent's tools, now parameterised —
`SYN_SLUG=synergy-remix python3 -I productions/synergy/work/tools/re.py …` and
`SYN_SLUG=synergy-remix sh productions/synergy/work/tools/ghidra-export.sh` (475 functions).

**Kinship with Nosferatu's Synergy is NOT assumed.** With absolute addresses and call
offsets masked, only ~22% of the remix's 16-byte code windows occur in synergy.exe. That
is inconclusive either way (any recompile or struct change scatters bytes), so every finding
of productions/synergy/work/re/NOTES.md is a HYPOTHESIS here until re-found in this exe.
Re-found so far:

- **OBSERVED — the engine names itself "Smelly 2"**: MessageBoxA captions "Smelly 2 MESSAGE"
  (0x4141d4) and "Smelly 2 ERROR" (0x4141e8) at 0x40dba1 / 0x40dbb8, the second followed by
  PostQuitMessage. (The parent readme said "no demosys"; this build has a name for one.)
- **OBSERVED — the show clock is QueryPerformanceCounter, as in the parent.** QPF is stored
  into the app object [0x426ca4]+0x68 (0x40da0d); 0x40dab4 refreshes the current QPC into
  +0x70. A timer (0x40e7a7 ctor: freq as double at +0x10) starts with QPC at +0x8 (0x40e7e7)
  and 0x40e7bb computes (app+0x70 − timer+0x8) / freq into a float at +0x18.
- **OBSERVED — waveOutGetPosition is not the show clock.** Its one caller (0x40edf2) is the
  music refill loop 0x40edb8: position → buffer index, mix and queue (0x40ec40) until caught
  up, Sleep(5). So the visuals and the music are tied only by starting together, as in the
  parent — and Wine's null audio device cannot be what blanks the picture.
- **OBSERVED — the Fullscreen question.** 0x40dcb9: MessageBoxA(NULL, "Fullscreen",
  "Synergy", MB_YESNO); `setne bl` against IDYES (6) stores *windowed* at app+0x7c. There is
  no `-win` switch. The same function copies a 6-dword display config from its argument into
  app+0x80/0x84/0x98/0x9c/0x90/0x94 — the show's own mode, still to be read (the Wine
  back buffer below is the WINDOW's client area, not that mode).
- **Imports** (IAT): QPF 0x412040, QPC 0x41203c, PeekMessageA 0x41210c (one caller,
  0x40afb7), MessageBoxA 0x41211c, waveOutGetPosition 0x412134, Direct3DCreate8 0x412148
  (the only d3d8 import, so the parent's synhook import-rename applies). GDI:
  CreateFontA / TextOutA / CreateDIBSection — text drawn into a bitmap.

**It runs under Wine (2026-12-06), contrary to the first pass.** The first pass's black
window was not the intro failing. `productions/synergy/work/oracle/run.sh` with
SYN_SLUG=synergy-remix photographs the Fullscreen box (dialog.png: the plain Yes/No) and
answers No; with SYNHOOK=1 the recorder logs:

- CreateDevice HAL, flags 0x80 (D3DCREATE_SOFTWARE_VERTEXPROCESSING), back buffer 794x425
  X8R8G8B8, windowed, auto depth D24S8 (75), swap DISCARD;
- **318 Presents, ZERO invalid texture-stage values** — the parent's COLOROP = 0x3e21af28
  defect is not in this build;
- the intro exits by itself between 90 and 100 s of wall time (llvmpipe under qemu-i386);
- screenshots show the show: a chrome-like blob in gold, green and pink over a purple
  swirl, with a row of outline squares along the bottom edge.

RECORD only: the recorder v0 logs Present and SetTextureStageState, nothing else, and the
clock is the real QPC, so no frame here is yet an instant of the show.

## Solar Texture Studio — the tool the textures were made in (2026-12-06)

coat (credited with the remix's textures, and the repository owner) found the tool on an
old backup. Provenance and hash in prod.json `privateSources`; the binary is gitignored at
`originals/solar/solar-texture-studio-v1.5.exe` and unpacked (UPX 1.07, as the intro) to
`work/unpacked/texture-studio/texture-studio.unpacked.exe`. NOT RUN yet.

OBSERVED from its strings (the unpacked image, read, not executed):

- a Borland VCL application (TBitmapImage, Font.Charset, borlndmm) titled "Solar Texture
  Generator 1.3 FINAL VERSION" — the file says v1.5, the title says 1.3;
- a filter-stack editor: "Filters applied", "Delete filter", four layers (export buttons
  Layer1–4), per-layer channel selectors, `cStsLoader`, `.sts` and `.nts` files, RAW export;
- the operators: generators (Noise, Perlin Noise, Sineplasma, Subplasma, Cells,
  Checkerboard, Grid, Circle, Square, Antialiased line, Environment Map, Environment Map With
  Cutoff, **Windows Font**); blurs (Box, Gaussian, Directional, Radial, Normal); distorts
  (Offset, Sine, Twirl, Rotate, Scale, Tile); colour (Brightness, Contrast, Colorize, Invert,
  Scale Color, Sine Color, Emboss, Shade); layer ops (Add, Sub, Multiply, Max, Mix, Mix Map,
  Copy, Copy Channel, Clear, Clear Channel).

HYPOTHESIS, the reason this matters: the intro carries its textures as a compact replay of
this tool's filter stacks (a 64k intro has no room for bitmaps), and "Generate Windows Font"
is why the intro imports GDI text functions. If the intro's generator matches the tool
operator for operator, the tool becomes a second oracle for texture content, and coat's
saved .sts/.nts files, if any survive, are the textures' own source.

CAVEATS, to settle rather than assume:
- **Version.** The file is dated 2003-08-19, 18 months after Woest 2002. An operator the
  intro has and the tool lacks (or the reverse), or a changed formula, is expected.
- **The tool's output is not the intro's.** Even with identical operators, the intro's
  replay may round differently (Borland vs MSVC float code). The intro's own textures,
  read back from its memory or from the recorded uploads, stay the authority; the tool
  explains them.

Next:
1. Find the intro's texture generator: the dispatcher over filter opcodes, its operator
   count, and where the scripts live in .data. Compare its operators with the list above.
2. Record textures from the intro (SetTexture/UpdateTexture/LockRect contents) — the
   authority for every texel.
3. The stepped clock (the parent's plan: hook QPC/QPF and PeekMessageA by IAT slot), so
   the draw stream can be recorded at chosen instants.

## The intro carries coat's .sts files verbatim (2026-12-06)

coat supplied 32 Texture Studio scripts from the same backup, committed at the owner's request
as the textures' source in `work/sts/` (hashes in prod.json `textureScripts`). Searching the unpacked image for their
bytes found them, and the code that lists them.

**OBSERVED — a 16-entry script table, NULL-terminated, built on the stack at 0x406ddc**
(function 0x406dca, which uses the texture manager object at 0x426420). Right after it the
code allocates 0x40000 bytes and passes 0x100, 0x100: the scripts render 256x256, 4 bytes
per texel. The scripts sit contiguously in .data from 0x425c18 to 0x4263ed, in a different
order from the table:

| # | VA | bytes | coat's file | match |
|---|---|---|---|---|
| 0 | 0x425c18 | 255 | coat1.sts | **byte-identical** |
| 1 | 0x425d17 | 128 | coat2.sts | **byte-identical** |
| 2 | 0x425d97 | 308 | coat3.sts | **byte-identical** |
| 3 | 0x425ecb | 200 | coat4.sts | **byte-identical** |
| 4 | 0x425f93 | 173 | coat5.sts | **byte-identical** |
| 5 | 0x426150 | 74 | — | none (best 0.18) |
| 6 | 0x42619a | 78 | — | none |
| 7 | 0x4261e8 | 53 | — | none |
| 8 | 0x42621d | 39 | — | none |
| 9 | 0x426244 | 261 | logo_idee.sts (261 B) | 0.966: same length, some bytes differ |
| 10 | 0x426040 | 272 | coat1.sts (255 B) | 0.96: coat1 plus 17 bytes |
| 11 | 0x426349 | 11 | design.sts | **byte-identical** |
| 12 | 0x426354 | 32 | — | none |
| 13 | 0x426374 | 33 | — | none |
| 14 | 0x4263b6 | 55 | — | none (end bound 0x4263ed assumed) |
| 15 | 0x426395 | 33 | — | none |

Similarity is difflib's ratio against the best of the 32 files. "None" means no file of
the backup is that script.

- **Two header families.** All of coat's files, and scripts #0–4, #9–11, begin with byte
  0x01. Scripts #5–8 and #12–15 begin with 0x03 0x02/0x03 0x10 00. They are short, and
  the backup has none of them: another version of the format, another author's scripts,
  or hand-made ones. UNKNOWN which; coat does not remember (asked 2026-12-06), so only the
  bytes can answer it.
- **What this settles.** The intro's textures are Texture Studio scripts, and six of them
  are coat's own saved files, unchanged. So the format is the tool's format, and the
  tool can render the same scripts. Running it under Wine gives an independent rendering
  of #0–4 and #11, to set against the intro's own (which stays the authority).
- **What it does not settle.** The generator's arithmetic. The intro's replay may differ
  from the tool's (another compiler, maybe another version of each operator), and the tool
  on the backup is dated 2003.
- `Solar.sts` matches hundreds of scattered short runs across .data. That is noise: the
  file is 1728 of 2150 bytes zero.

Next: decode the record format, using the nine scripts the files explain (with the tool's
operator list and its `cStsLoader` as the reference). Then diff #9 against logo_idee and
#10 against coat1 record by record, and find the intro's interpreter (the consumer of the
table, past 0x406ece).
