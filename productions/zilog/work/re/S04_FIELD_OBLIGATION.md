# Section 04 field stage proof obligation

Behavior:
Step 1 of Section 04 (`PIPELINE.md`) is three routines called back to back at
the top of the frame loop, between the clock call at `0x0040267a` and the
lattice traversal at `0x00402720`:

| site | call | what it produces |
|---|---|---|
| `0x004026dc` | `FUN_004116b0(dst, src, byteTable, wordTable, phase16)` | the 256×256 32-bit **texture page** at `scratch+0x40000` |
| `0x004026e9` | `FUN_00415f2d(grid)` | the 41×26 **warp grid**, `0x31f8` bytes, from the clock alone |
| `0x004026f6` | `FUN_004120bc(framebuffer, texture, grid)` | framebuffer A, texture-mapped through the grid |

PIPELINE.md calls this "generate an 8-bit field". It is neither 8-bit nor one
field, and the phrase has already cost one wrong assumption in this unit: the
grid's third component is not a field value, it is a **light** byte, and this
section writes it zero on every node.

Required facts:

- [x] **producing function/site identified.** `FUN_004116b0`
  (`0x004116b0`–`0x0041171e`, 37 instructions, self-modifying),
  `FUN_00415f2d` (`0x00415f2d`–`0x004161aa`, 213 instructions, 180 x87),
  `FUN_004120bc` (`0x004120bc`–`0x004124b8`, 229 instructions, self-modifying,
  three light paths). Every count here is `functions.*.instructions` /
  `.x87Instructions` in `s04-field-evidence.json`, **counted by the extractor
  from the disassembly**, not typed: this line used to say 214 and 26 for
  routines the disassembly gives 213 and 37, which is what a hand-transcribed
  number does. Call sites and order as tabled above; the frame loop's head is
  `0x00402673` (back edge `JLE 0x00402673` at `0x00402b2e`), so all three run
  once per section-04 frame with no predicate.

- [x] **actual inputs extracted.** Every pointer is resolved by an
  ESP-normalised abstract interpretation of the root, *not* read off the call
  site — four of the eight arrive through stack slots whose displacement is
  meaningless without tracking ESP:

  | argument | root slot | holds |
  |---|---|---|
  | `FUN_004116b0` dst | frame `+0x98` (`EBP`) | `scratch+0x40000` |
  | `FUN_004116b0` src | frame `+0x50` `+0x16` | `textures/pipesd.gfx` pixels |
  | `FUN_004116b0` byteTable | frame `+0xe0` `+0x16` | `textures/lites2.gfx` pixels |
  | `FUN_004116b0` wordTable | frame `+0x100` | `new(0x20000)`, filled by `FUN_00404e00` |
  | `FUN_004116b0` phase16 | `EAX` from `_ftol` | derived below |
  | `FUN_00415f2d` grid | frame `+0x48` | `new(0x31f8)` |
  | `FUN_004120bc` framebuffer | `[0x0041f1c4]` | framebuffer A |
  | `FUN_004120bc` texture | frame `+0x98` (`EBP`) | the same `scratch+0x40000` |
  | `FUN_004120bc` grid | frame `+0x48` | the same `new(0x31f8)` |

  `FUN_00415f2d`'s only other input is the clock: the double at `0x0041f190`,
  which `clock-T-evidence.json` proves is **T, the SECTION-LOCAL clock in
  ROWS** (`T = G − sectionBase`, rebased for this section at `0x00402648`).
  Not seconds. Not absolute rows.

  The actual VALUES are dumped from the running executable by
  `oracle/dump-s04-field.sh` into `runtime/s04-field/`: the grid, the texture
  page, the `0x20000` word table and T, all from one frame at order 20 —
  and again, at a **deliberately chosen** second instant, into
  `runtime/s04-field/phase-discriminator/run-a` and `run-b` (order 21,
  T = 159.59613537434711). The second instant exists because the first cannot
  decide the phase's truncation: see "arithmetic and operand order" below.

- [x] **constants/tables extracted mechanically.** Every x87 constant is read
  out of the PE `.rdata` by `extract-s04-field-evidence.mjs` at the address the
  instruction names; none is transcribed. The `0x0041d600` scale is asserted to
  be exactly `3 << 16`. The 64 KB blend table the lit path indexes is at the
  scratch base `0x0041f1a4` and is already pinned, with its closed form
  verified over all 65,536 entries, by `zilog.line-primitive`. The `0x20000`
  word table is **not** derived — it is dumped (see STOP).

- [x] **arithmetic and operand order established** — for `FUN_004116b0`, the
  scroll phase and `FUN_00415f2d`. (For `FUN_004120bc` it is **not**: see the
  unchecked box below.)

  *`FUN_004116b0`, per texel `i` in `0..0xffff`:*
  ```
  dst[i] = satRGB(src[i] + byteTable[(uint16)(wordTable[i] + phase16)])
  ```
  The scroll add at `0x004116e7` is `ADD BP,DX` — **sixteen bit**. The index
  wraps at 65536 and the low byte carries into the high byte, which is how one
  addend scrolls the lookup in both axes. Three channels saturate
  independently (`0x004116f7`, `0x004116fd`, `0x00411706` around a
  `ROR`/`ROL` pair); the top byte is never touched.

  *the phase, computed in the root at `0x0040267f`–`0x004026bd`:*
  ```
  A       = (int32)(trunc(cos(T*0.074) * 120.0f) << 8)   // _ftol 0x00402693, SHL 0x00402698
  phase16 = trunc( A + sin(T*0.061) * 120.0f ) & 0xffff  // _ftol 0x004026bd, ONCE
  ```
  **ONE truncation, and it truncates the SUM.** `FADDP` at `0x004026bb` runs
  immediately before the only `_ftol` in `0x0040269f`–`0x004026bd`, so the x
  term is never rounded on its own. This record previously said the opposite —
  `A + trunc(x)`, two truncations — as a hand-written literal sitting beside the
  very site list that refutes it. The formula above is now **derived** by the
  same symbolic x87 interpreter that produces `gridGenerator.terms`
  (`composite.phase.derivation` in the JSON), so the sites and the formula
  cannot drift apart again, and the rejected reading is carried in
  `composite.phase.rejected` rather than deleted.

  The two readings differ by **exactly 1** whenever `cos(0.074T)` and
  `sin(0.061T)` have opposite signs — 1624 of 2561 instants sampled every
  0.125 rows over T = 0..320 (1404 of 1777, 79%, over T = 12..234, the range
  section 04 actually reaches in the capture), first at T = 21.375. They **coincide** at T = 61.163368398142893,
  the only instant that had been dumped, which is why a green runtime check sat
  on top of the wrong reading. `phase-discriminator/` fixes that: at
  T = 159.59613537434711 the executable's own texture page pins `0x56db`, the
  one-truncation reading gives `0x56db` and the two-truncation reading gives
  `0x56dc`.

  The `<< 8` round-trips through a 32-bit stack slot (`0x0040269b`
  `MOV [ESP+0x74],EAX`, `0x0040269f` `FILD dword`), so a negative y term stays
  negative — and so the y term is an exact integer by the time the sum is
  formed, which is the whole reason the two readings can differ at all. The two
  rates differ (`0x0041d230` vs `0x0041d220`) and the two functions differ
  (`FCOS` vs `FSIN`). The `FXCH`/`FXCH` pair at `0x004026b1`/`0x004026b3` is an
  identity and means nothing.

  *`FUN_00415f2d`, per node (`row` −13..12, `col` −20..20):* a rotation of a
  point by an angle derived from T, scaled by a three-lobe reciprocal field.
  The full expression tree, with every f32/f64 store boundary, is in
  `s04-field-evidence.json` `gridGenerator.terms` — derived by symbolic x87
  abstract interpretation, not transcription. In outline, with
  `B = 3·sin(sin(0.013T) + 0.012T)`:
  ```
  y  = 1.2 · row
  lobe_k = 1 / (0.001·(Xk·(col+Dk)² + Yk·(y+Fk)²) + 0.2)
  V  = lobe_1 − lobe_2 − lobe_3
  u  = trunc((s1·cos B − yF1·sin B) · V · 196608) & 0xffffff
  v  = trunc((s1·sin B + yF1·cos B) · V · 196608) & 0xffffff
  light = 0
  ```
  Three things here are not symmetric and must not be tidied:
  * **the reciprocals are `FDIVR ST0,ST(i)`** (`0x00416118`, `0x0041612a`,
    `0x0041613b`) — `ST(i)/ST(0)`, the reversed form. Read as `FDIV` the field
    turns inside out. This is the exact shape of both of nowhere's shipped
    bugs and of zilog's own `FUN_0040a298` mislabel;
  * **the three lobes do not share a frequency pair.** Lobes 1 and 2 are
    `14·sin(0.01T [+0.3] − sin(0.02T))` and `11·cos(0.013T [+0.3] −
    sin(0.026T))`. Lobe 3 is `14·sin(0.02T + 0.3 − sin(0.01T))` and
    `11·cos(0.033T + 0.3 − sin(0.036T))` — the two factors **swapped**, and two
    frequencies that appear nowhere else;
  * **the anisotropy coefficients are reused across lobes, not paired.**
    `(X1,Y1) = (G1,H)`, `(X2,Y2) = (I,J)`, `(X3,Y3) = (H,I)`, where
    `G1,H,I,J = 1 + 0.5·sin(0.09T / 0.07T / 0.05T / 0.03T)`.

- [ ] **arithmetic and operand order established for `FUN_004120bc`. IT IS
  NOT.** What this record actually carries about the rasteriser is: the cell
  layout and every pointer advance (`rasteriser.layout`), the fixed-point
  treatment of the three components at `0x00412107`–`0x00412113` — `du =
  sext24(u[0][1] − u[0][0]) >> 3` and the same for `dv`, but `dlight =
  (light[0][1] − light[0][0]) >> 3` on the **full 32-bit word**, the
  sign-extension from 24 bits applying to u and v only — the three light paths,
  and a binding of each of the six self-patched immediate fields to the write
  site that fills it. It does **not** carry what those writes put there, and it
  does **not** carry how the four corner nodes combine. Two named gaps, both in
  `s04-field-evidence.json` `unresolved`:

  * the six fields `0x00412295`, `0x004122a1`, `0x004122b7`, `0x004122bd`,
    `0x004123b1`, `0x004123b9` are bound to their writers (`0x0041212a`,
    `0x00412137`, `0x00412146`, `0x00412154`, `0x0041212f`, `0x0041213d`) **by
    byte position and to no value**. Unlike `FUN_004116b0`'s three patches, none
    carries a `fromArgument`, because the values are computed rather than copied
    from a parameter. *Next probe:* extend the abstract interpretation to
    `0x004120f0`–`0x00412158` so each field carries the EXPRESSION written into
    it, then cross-check against a per-cell dump — not against the framebuffer.
  * `MOV ECX,dword ptr [ESI + 0x1f8]` at `0x004121a5` is asserted as a site and
    `0x1f8 = 0x1ec + 0xc` is arithmetically the node one row down and one column
    right, but **"the bilinear cross term" is a reading, not a measurement**. A
    bilinear patch can be assembled from four corners in more than one order
    with visibly similar results. *Next probe:* dump one cell — the four node
    triples in, the 64 texels out — and hold a candidate interpolation against
    it exactly, the way the grid is held against `s04-field-grid.i32`.

  Row steps come from the node at `+0x1ec`; that displacement **is** asserted
  and is what makes the grid 41 wide.

- [x] **rounding, truncation and overflow established.**
  * `FUN_00415f2d` stores at f32 in fifteen places and f64 in three, and one
    intermediate (`P3`) is never stored at all. The trap is `0x004160b4`:
    `FST float [EBP-0x8]` does **not** pop, so `P1` squares the EXTENDED
    `y+F1` while the rotation at `0x004160e0` reloads the f32-ROUNDED one.
    Two precisions of one value inside one node.
  * Three locals are reused: `EBP-0x8`, `EBP-0xc` and `EBP-0x10` hold
    per-row values before the column loop and per-column values inside it. The
    routine copies the two it still needs to `EBP-0x54` and `EBP-0x30` first
    (`0x0041603c`–`0x00416048`). A port that keeps one variable per name gets
    the wrong lobe 3.
  * Both grid outputs go through the imported `_ftol` at `0x00407036`
    (truncate toward zero) and are masked to 24 bits, which zeroes the
    texture-page byte of every node.
  * `FUN_004116b0` clamps each channel at `0xff` on carry — it does not wrap.
  * `FUN_004120bc` accumulates u, v and light as fraction-plus-carry pairs
    (`ADD`/`ADC`), so the texel index wraps modulo 256 in each axis by
    construction; the texture base must be `0x40000`-aligned for that to land
    inside the page, and it is (`AND EAX,0xfffc0000` at `0x00401303`).

- [x] **state and boundary behavior established.** 65,536 texels; 26 grid rows
  × 41 columns × 3 dwords; 25 × 40 cells of 8×8 pixels covering 320×200
  exactly (`+0x4e0` per pixel row, `+0x20` per cell, `+0x2300` per cell row);
  the 41st grid node of each row is the right edge of the last cell and is
  skipped by the extra `ADD [0x0041e9b8],0xc` at `0x0041236d`. Three light
  paths: unlit (`0x0041238e`) when the OR of the four corner light bytes is
  zero, saturated white (`0x0041245f`) when their AND is `0xff`, lit otherwise.
  **Section 04 always takes the unlit path**, because `FUN_00415f2d` zeroes
  component 2 at `0x00416177` — asserted statically and measured at runtime
  (0 of 1066 nodes lit).

Evidence record(s):
`zilog.s04.field`, produced by `extract-s04-field-evidence.mjs`
(`s04-field-evidence.json`), `oracle/dump-s04-field.sh` (`runtime/s04-field/`
and `runtime/s04-field/phase-discriminator/run-a`, `run-b`) and
`s04-field-oracle-check.mjs`. Depends on `zilog.clock.t` for T's unit and
rebase and on `zilog.line-primitive` for the blend table the lit path indexes.

## The measurement

The derivation is not argued, it is held against the executable's own state.
`s04-field-oracle-check.mjs` compiles the two grid expressions **out of the
evidence JSON** and evaluates them in float64:

```
$ node productions/zilog/work/re/s04-field-oracle-check.mjs
s04-field oracle: T=61.16336839814289 order=20 row=11
  grid    1066/1066 nodes exact, both 24-bit components, 0 lit
  texture 262144/262144 bytes exact at phase 0xe9be (unique among 65536 candidates)
```

The phase, which that instant cannot decide, is decided by the extractor's own
re-measurement over every dumped instant. It solves each dumped texture page for
the one 16-bit phase that reproduces it and holds the **derived** formula — not
a re-typed copy — against it:

```
$ node productions/zilog/work/re/extract-s04-field-evidence.mjs --check
verified …/s04-field-evidence.json
24 x87 terms, 3 grid components, 3+6 self-patch bindings, 3 call sites wired, 2 loops stack-neutral
phase derived from 0x0040267f-0x004026bd by the same x87 machine: 2 _ftol conversions, 1 of the sum
  phase16 = (trunc(((double)(int32)(trunc((cos((T * 0.074)) * 120)) << 8) + (sin((T * 0.061)) * 120)))) & 0xffff
  re-measure runtime/s04-field order=20 T=61.16336839814289: page pins 0xe9be, derived 0xe9be, rejected 0xe9be (this instant does not separate them)
  re-measure runtime/s04-field/phase-discriminator/run-a order=21 T=159.5961353743471: page pins 0x56db, derived 0x56db, rejected 0x56dc SEPARATED
  re-measure runtime/s04-field/phase-discriminator/run-b order=21 T=159.5961353743471: page pins 0x56db, derived 0x56db, rejected 0x56dc SEPARATED
```

`run-a` and `run-b` are two independent runs of the probe; their grid, texture,
word-table and clock SHA-256s are identical (only the mingw build's own DLL hash
differs), so the second instant is reproducible and not a one-off.

Sabotage: `=fround` (drop the f32 roundings), `=sign` (flip lobe 3), `=scroll`
(32-bit scroll), `=saturate` (wrap instead of clamp), `=phase` (shift the y
term by 16) each exit 1. `extract-s04-field-evidence.mjs --check` exits 0 clean
and 1 under `=fdivr`, `=f32`, `=scroll`, `=stride`, `=light`, `=argorder`,
`=phase` and `=phase2` (the two-truncation reading of the second `_ftol`, which
fails on the `_ftol` count, on the operand identity **and** on both
discriminator dumps). An unknown mode is refused with exit 1 rather than run as
the clean arm.

STOP reason, if any:

**One box above is UNCHECKED — `FUN_004120bc`'s arithmetic — and five things
are open.**

1. **The `0x20000` word table's CONTENTS.** `FUN_00404e00`
   (`0x00404e00`–`0x00404ed9`, **66 instructions**, integer only) fills it at
   `0x00402618` from `textures/pip_h.gfx`, and its transfer function is **not
   recovered here**. The implementer may take the table as an opaque input and
   may **not** invent it — and inside `zilog.s04.field` that is still the whole
   of it: `buildTexturePage` keeps taking the table as a parameter.

   *This line used to say 40 instructions.* Nothing here depended on the number
   — the routine is an excluded opaque input — but it was prose in a STOP
   paragraph that no extractor produced, which is the same defect this document
   records having fixed twice above. The count now comes from
   `s04-warp-table-evidence.json` `function.instructions`, computed from the
   disassembly over `0x00404e00`–`0x00404ed9`.

   The probe this paragraph asked for has since been run: `zilog.s04.warp-table`
   (`extract-s04-warp-table-evidence.mjs`, `S04_WARP_TABLE_OBLIGATION.md`)
   recovers the transfer function and re-measures it bit-exact against both
   `runtime/s04-field/s04-field-warp.u16` dumps, 65,536 of 65,536 words each. It
   does not change this record's scope: how the table is READ — the per-texel
   rule, the 16-bit scroll add, the phase and the channel saturation — is still
   this one's, and is excluded from that one.
2. **The lit and saturated paths of `FUN_004120bc` have never executed.** They
   are asserted statically and the blend table's closed form comes from
   `zilog.line-primitive`, but no runtime state exercises them, because section
   04's grid is unlit everywhere. A port of those two paths is unverified code.
   Next probe: find a section whose grid carries light — `FUN_004161ab`, the
   other grid generator at `0x004161ab`, is the place to look.
3. **The grid and texture agreement is measured at ONE instant,
   T = 61.163368398142893** (the phase now has a second, at
   T = 159.59613537434711, but only the phase — the discriminator dump's grid
   and page have not been compared node by node).
   That float64 reproduces x87 here is evidence that this process runs with
   53-bit precision control (MSVC's default) — an inference from the
   measurement, not a proven configuration. `Math.sin`/`Math.cos` are also not
   `FSIN`/`FCOS`; the agreement survives because the final `_ftol` granularity
   is ~10⁷ times the transcendental error, so a ±1 disagreement in a component's
   last unit (1/65536 of a texel) at some other T is possible and would not be
   a defect in this record. Do not write a test that asserts bit-exactness at
   an arbitrary T; assert it at a dumped T. Next probe: point
   `s04-field-oracle-check.mjs` at `phase-discriminator/run-a` as well, so the
   1066 nodes are held at two instants instead of one.
4. **`FUN_004120bc`'s per-cell arithmetic is not derived** — the six patched
   immediates carry no value and the `[ESI + 0x1f8]` corner carries no role.
   Both are written up in the unchecked box above and in
   `s04-field-evidence.json` `unresolved`, each with its next probe. Nothing in
   the port may claim the rasteriser's interpolation as recovered until one of
   them lands.
5. **What Section 04 does after `FUN_004120bc` returns** — the `zilog2.gfx`
   lattice, `kph2.mob`, the `jp0*` overlays, the row filter — is `s04-root`'s,
   and nothing here constrains it.

Three corrections this unit measured, recorded so the next reader does not
re-derive them:

* **The phase truncated ONCE, not twice, all along.** The record's own site list
  said so — `FADDP` at `0x004026bb`, then one `_ftol` at `0x004026bd` — while a
  hand-written formula two lines away said the opposite, and a runtime check
  agreed with the wrong one because the only dumped instant is one of the 37%
  at which the two readings coincide. The fix is structural, not textual: the
  formula is now derived by the same interpreter that emits the sites, and a
  second instant was dumped specifically to separate the readings. **A derived
  fact stated twice, once mechanically and once by hand, is a fact with a seam
  in it.**

* **`asset-slots-evidence.json` names root frame slot `+0x48`
  `other/dummy32.gfx`. It is not.** That slot is written at `0x004013ca` from
  `operator new(0x31f8)` at `0x004013c0`; `dummy32.gfx` is loaded at
  `0x004013b6` and its pointer is discarded. The name leaks because that
  extractor holds a pending loader result across an unrelated `CALL`. Fixing it
  is that record's owner's call, not this one's.
* **The root tests the tracker order AFTER presenting.** Section 03 presents at
  `0x00402598` and only then compares at `0x004025a5`, so the first frame whose
  order reads 19 is still a section-03 frame at Unlock. The first attempt at
  this probe gated on order ≥ 19 and returned `max_t2.gfx` byte-for-byte as the
  "section 04 texture page" — section 03's mesh texture, wearing section 04's
  order. The probe now gates on 20.
