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
