# Zilog — reverse-engineering notes

- Demozoo: https://demozoo.org/productions/9843/
- Pouët (Win32 port): https://www.pouet.net/prod.php?which=8845
- original: `originals/sunflower/zilog.rar` (Gravity 4, 1999)
- primary oracle: `originals/sunflower/zilog_win32.zip` (Mrock's 2003 port)

## Triage — 2026-08-29

The restoration targets the original 320x200 software picture. The 2003 Win32
port is the first executable oracle: its `info.txt` identifies TinyPTC 0.8 as
the presentation layer, MiniFMOD 1.6 as the player, zlib 1.0.4 as the data
compressor, and UPX 1.21w as the executable packer. After UPX expansion it is a
139,264-byte PE importing Win32 window/timer/waveOut services and no linked 3D
API. Canvas 2D is therefore the port surface; the Sunflower OpenGL runtime used
by Wonder and Energia is not involved.

The DOS lineage remains pinned separately. `zilogf.zip` is the September 1999
final and `zilogff.zip` the November bugfix; both contain a PMODE/W LE
executable. They are comparison inputs, not the browser build input.

## `data.dat` — confirmed

The Win32 payload is 2,453,487 bytes and contains 66 zlib records. Its layout:

```text
"mfj" + u24le(3)
"zl" + packed:u32le + unpacked:u32le + zlib-data  # directory record
"zl" + packed:u32le + unpacked:u32le + zlib-data  # 65 named assets
...
```

The directory record is a sequence of:

```text
name:NUL + stored-record-bytes:u32le + relative-offset:u32le
```

and ends with a NUL. Offsets are relative to the first asset record. The 65
entries are: two 6,400-byte sync tables, twelve `MOB:` meshes, 49 `GFX:`
records, `pal.sc`, and `music/ana.xm` (936,572 bytes, titled “73 million
seconds”). `web/js/pack.js` reads this format at runtime and `work/unpack.mjs`
materialises it for investigation.

## `GFX:` — recovered loader

All records start with a 22-byte header:

```text
"GFX:" + width:u32le + height:u32le + depth:u8 + encoding:u8
       + decoded-byte-count:u32le + data-offset:u32le + payload
```

Ghidra cross-references identify the loader as `FUN_00409e04` at `0x00409e04`.
The encoding byte is a bitfield. Bit 1 reverses a cumulative byte delta using
one accumulator across the complete decoded payload. Bit 2 deplanarizes when
the pixel has more than one byte. Native colour is `0x00RRGGBB`, stored as
little-endian B, G, R bytes; 24-bit images are expanded to that 32-bit layout.
Bit 0 denotes zero/literal run storage. For 24-bit records the loader builds
the run list after expansion; the 8-bit small pictures already carry the
unaligned stream as `u32 skip` or `u32 (0x80000000 | count) + count bytes`,
terminated by `0xffffffff`.

`web/js/gfx.js` follows that native order and decodes every one of the 49 GFX
records. The test suite walks all of them and pins the corrected Canvas RGBA
digest of `fullpics/simulcra.gfx` to
`b2243b5e066023490f249fa7beb112d0810405b4a4948c0657d8290f2639f7f0`.

## `MOB:` — recovered container

`FUN_0040d3ec` at `0x0040d3ec` reads a byte-counted `MOB:` record containing
any of three chunks:

```text
PNTS + count:u32le + count * (x:f32le, y:f32le, z:f32le)
FACE + count:u32le + count * (a:u32le, b:u32le, c:u32le)
EDGE + count:u32le + count * (a:u32le, b:u32le)
```

`web/js/mob.js` validates and exposes all twelve meshes. The loader then builds
per-vertex face adjacency (`FUN_0040d1cd`) and, when EDGE exists, resolves the
two adjacent faces for every edge (`FUN_0040d327`). Those derived tables are
renderer data, not additional file chunks.

## Visual renderer status — Section 01 adopted

`PIPELINE.md` maps all eleven root loops before further effect work. Section
01's clocks, complete transform, projection, modes 5/9, cue text, primitives,
and A/B blur routing are byte-confirmed in `FORMULAS.md` and adopted by the
Canvas renderer. `section01-pipeline-evidence.json` supplies executable-derived
facts and clock/transform/state micro-oracles. Later mesh/grid routines remain
unresolved findings in `x87-audit.md`. The two section-2 grids and particle driver are now fully transcribed as
S2-G1/S2-G2/S2-P; the audit remains a syntactic candidate list, so it still
flags their `_ftol` sites.

The audit also invalidated a central section-2 assumption. The native warp
grid contains 41×26 triples `(u,v,z)`, not pairs. For zero z,
`FUN_00412cba` writes the inverse of the sampled byte; the current JavaScript
omits z and copies the byte directly. The mixed-z fixed-point recurrence and
lookup formula are now S2-W. The prior particle approximation is also
invalidated: S2-P proves that its horizontal radial-squared term has no time
factor.

The missing order-10 operation is confirmed as a full framebuffer pass:
`FUN_00416322` generates a second grid, `FUN_00412cba` creates the byte mask,
and `FUN_00411392` conditionally inverts the already-composed framebuffer. It
runs after particles and cue text and before the `mask5.gfx` exit threshold.
The opening blur routing is now proven through its call push order and four
self-modified destination displacements: vertical blur writes A to B every
frame; cue 2/3 then writes horizontal blur B to A, otherwise B is presented.
Section 2 reuses B as the byte mask and applies reveal threshold and warped
inversion in place to A.

The byte-confirmed format/container/font/XM work remains adopted. Provisional
visual pixel hashes have been removed from the correctness gates so known-wrong
Canvas behavior cannot become contractual. `ADOPTION.md` is the explicit
recovered-versus-implemented matrix.

## XM clock and synchronization — recovered

The original module is `73 millions seconds`, 28 channels, 60 orders, default
speed 3 and BPM 139. **MiniFMOD's OWN millisecond counter is not real
time, and that is what the animation clock is built on.**

The module never changes tempo — there is not a single effect-F command in
orders 0-13 — and the position advances at exactly speed 3 / bpm 139. What runs
slow is the millisecond count `FMUSIC_GetTime` returns:

| rows | ticks | ticks x 17 | MiniFMOD reported |
|---:|---:|---:|---:|
| 13 | 39 | 663 | **663** |
| 26 | 78 | 1326 | **1326** |

It advances by `trunc(2500 / bpm)` = **17 ms per tick** where a true tick is
17.9856 ms. An integer truncation, and it makes the counter **5.3 % slow**
against real time — exactly the ratio measured (0.9471 against a predicted
0.9452).

This matters because `FUN_004010a0` builds the continuous animation clock from
that counter: `moduleSeconds = ms * 0.001`, then
`showRows = moduleSeconds * 18.551218804410908 - sectionBase`. So the original's
animation clock is 5.3 % slower than wall time by construction.

**Resolved in the browser transport.** The audible `XmPlayer` now runs inside
`xm-worklet.js`, while a timing-only twin advances to elapsed `AudioContext`
sample frames through the same `XmPlayer.skip()` tick path. `audio.js` derives
`animationRow` from that player's `trunc(2500/bpm)` counter, not directly from
wall time. The split also prevents a worklet's render-ahead state from becoming
the visual clock.

The module POSITION is not affected — order and row come from the tracker, not
from this counter, and the port's replay of them matches real time to 21 ms at
the section 01/02 boundary.

An earlier revision of this note read this as "the module changes tempo to bpm
141" and a later one as "the port replays 5.7 % slow". Both were wrong, and both
came from the same mistake: comparing the port's real seconds against
MiniFMOD's ms as though they were the same unit.

## Next evidence legs

1. **Done 2026-08-30.** The clipped path of `FUN_00414ec2` is recovered in
   full as S2-PC and gated by `extract-section02-sprite-clip-evidence.mjs`.
   The four clipped-edge recurrences bias the point-table start by
   `(-x0)*step` and `(-y0)*step`; the loop takes its parameters through seven
   self-modified operand slots rather than registers; three edge behaviours
   (a `JLE` bottom rejection, a one-pixel gain on both far-edge clamps, and a
   post-clip column floor of 2) are not present in a clamped-rectangle port.
   What remains on this leg is ADOPTION: S2-G1, S2-W, S2-P, S2-PC, S2-G2 and
   the order-10 inversion as one coherent Section 02 pipeline. S2-G1 is the
   blocker — its u/v translation still lacks an original-output oracle for
   the x87/f32 boundaries, and S2-PC consumes S2-P's coordinates, which the
   Canvas does not yet produce.
2. Continue the now-proven A/B ownership map and internal formula recovery
   through sections 3–11.
3. Audio-align the pinned capture and add matched-frame review only after the
   corresponding formula set is adopted.
4. Port sections from `PIPELINE.md` without introducing non-ledger formulas.
