# Section 04 field rasteriser proof obligation — `FUN_004120bc`

Behavior:
The third of Section 04's three field routines, called once per frame at
`0x004026f6` and from nowhere else in the image:

```
FUN_004120bc(framebuffer, texture, grid)
```

It walks **25 × 40 cells of 8 × 8 pixels** — 320 × 200 exactly — and fills each
cell by **bilinear interpolation of the four grid nodes at its corners, in
fixed point**, sampling a 256 × 256 texture page, with three light paths.

`zilog.s04.field` proved this routine's cell layout, its pointer advances, the
24-bit sign extension of its u and v deltas and its three light paths, and left
its arithmetic explicitly **UNRECOVERED**, with two named gaps:

> the six fields `0x00412295`, `0x004122a1`, `0x004122b7`, `0x004122bd`,
> `0x004123b1`, `0x004123b9` are bound to their writers … **by byte position
> and to no value** …
>
> `MOV ECX,dword ptr [ESI + 0x1f8]` at `0x004121a5` is asserted as a site …
> but **"the bilinear cross term" is a reading, not a measurement**.

This unit closes both, and adds the measurement that neither record could make:
a reference reproduces the framebuffer the executable itself wrote.

Required facts:

- [x] **producing function/site identified.** `FUN_004120bc`
  (`0x004120bc`–`0x004124b8`, **229 instructions, 0 of them x87**,
  self-modifying, three light paths, three `RET`s). Counted by the extractor
  from the disassembly. **Exactly one caller**, `0x004026f6`, derived by
  scanning every `CALL` in the image — so the CALL-patch probe below sees every
  invocation there will ever be, and a captured call is a section-04 call by
  construction rather than by a time window.

- [x] **actual inputs extracted.** Three arguments, each stashed in a global
  before the loops start:

  | argument | stack | global | holds |
  |---|---|---|---|
  | 1 | `[EBP + 0x8]` | `0x0041e9bc` | framebuffer A, the destination cursor |
  | 2 | `[EBP + 0xc]` | `0x0041e9b4` | the 256 × 256 texture page |
  | 3 | `[EBP + 0x10]` | `0x0041e9b8` | the 41 × 26 warp grid |

  Where those three pointers come from is `zilog.s04.field`'s
  ESP-normalised derivation and is depended on, not re-derived.

  The **values** are dumped from the running executable by
  `oracle/dump-s04-raster.sh`, which patches the one `CALL rel32` and captures,
  around a single call: the grid as passed, the texture page, the 64 KB blend
  table at the scratch base, the 0x20000 word table, the **whole framebuffer
  before the call and the whole framebuffer after it**, and T.
  Four captures, in `runtime/s04-raster/{dark-a,dark-b,lit-a,lit-b}`.

  At the order-20 instant the grid, texture page and word table this probe
  copies **at the call boundary** hash identically to the blessed dumps
  `zilog.s04.field` took at **presentation** —
  `b121ddb3…`, `522435a2…`, `ae2faa58…`. Two probes, two moments in the frame,
  the same bytes.

- [x] **constants/tables extracted mechanically.** Every loop bound, advance,
  shift and displacement is `assertSite`d against the disassembly. The blend
  table is **dumped** (65,536 bytes) and held against the closed form
  `zilog.line-primitive` proves — all 65,536 entries — so that closed form is a
  cross-check here rather than a dependency. The word table is dumped and
  hashed and its contents are **not** derived (see STOP).

- [x] **arithmetic and operand order established.** Derived by a
  **byte-addressed symbolic integer abstract interpretation** of
  `0x004120f0`–`0x00412253`, whose output is the `setup.slots` and
  `selfPatch[].expression` fields of `s04-raster-evidence.json`. Memory and
  registers are modelled byte by byte, which is what lets the misalignment this
  routine is built on be *derived* rather than *told*.

  *Per cell, with `N00 = node[0x0]`, `N01 = node[0xc]`, `N10 = node[0x1ec]`,
  `N11 = node[0x1f8]`, each node three int32 (u, v, light):*

  ```
  col = sext24(N01 - N00) >> 3          # the per-pixel step along the TOP edge
  row = sext24(N10 - N00) >> 3          # the per-scanline step down the LEFT edge
  bot = sext24(N11 - N10) >> 3          # the per-pixel step along the BOTTOM edge
  cross = (bot - col) >> 3              # how much the step itself grows per scanline
  ```

  `sext24(x) = (x << 8) >> 11` — **one instruction pair that sign-extends from
  bit 23 and divides by 8 at once** (`0x00412107`/`0x0041210a`). The **light**
  component gets `SAR 3` on the full 32-bit word (`0x00412113`) and **is not
  sign-extended from 24 bits**. Three components, two treatments.

  **The six self-patched immediates are the per-pixel steps, and they are not
  constant.** Each cell writes them; each *scanline* adds the cross term to them
  in place:

  | field | width | written at | holds | added to per scanline |
  |---|---|---|---|---|
  | `0x00412295` | 4 | `0x0041212a` | `(col.u << 16)`, the u step's FRACTION | `0x004122eb` + `ADC DL` |
  | `0x004122a1` | 4 | `0x00412137` | `(col.v << 16)` | `0x004122fd` + `ADC DH` |
  | `0x004122b7` | 4 | `0x00412146` | `(col.light << 16)` | `0x0041230f` |
  | `0x004122bd` | 1 | `0x00412154` | `byte2(col.light)`, the light step's INTEGER | `0x0041231b` |
  | `0x004123b1` | 4 | `0x0041212f` | `(col.u << 16)`, the unlit path's copy | `0x004123e0` + `ADC DL` |
  | `0x004123b9` | 4 | `0x0041213d` | `(col.v << 16)` | `0x004123f2` + `ADC DH` |

  That is why binding them to a write site and to no value left the
  interpolation unrecovered: **the immediate is mutable state, not a
  constant.** The lit path owns four of the six and the unlit path two; the
  saturated path has none.

  *Per pixel, per component, 8.16 fixed point:*
  ```
  fraction += step.fraction            # 32-bit ADD whose low half is always zero
  integer  += step.integer + carry     # ADC on a BYTE register: wraps at 256
  ```
  The **misalignment is the mechanism**. `MOV EDX,dword ptr [ESI + -0x2]`
  (`0x0041223a`) lands the u fraction in EDX's HIGH half so that `ADD EDX,
  step<<16` cannot disturb the low half — which then holds `DL` = the u step's
  integer byte and `DH` = the v step's. The same trick reads the row steps two
  bytes below their slots (`[0x0041e962]` for the slot at `0x0041e964`), and
  `MOV BP,0x8` / `MOV SI,0x8` reuse the *low halves of the v and light
  accumulators* as the scanline and pixel counters.

  *Per scanline:* `step += cross` (into the immediates), then
  `rowStart += row`, and the pixel loop restarts from `rowStart`.

  **The identity that makes it bilinear:**
  `value(i, j) = N00 + j·row + i·col + i·j·cross`, which is exactly `N11` at
  `(8, 8)`. That is `[ESI + 0x1f8]`'s role, now derived from the arithmetic
  instead of read off the displacement.

  *Texture addressing:* the base is turned into a **texel index** by
  `SHR EBX,0x2` after `+ (byte3(u) << 18)`, so `BL` and `BH` **are** the u and v
  texel coordinates, the texel is `[EBX*4]`, and the wrap at 256 in each axis is
  a consequence of them being byte registers rather than an added mask. The
  base must therefore be 0x40000-aligned; the dump measures that it is.

- [x] **rounding, truncation and overflow established.** Every shift is `SAR`
  (floor), not a division. The `>> 3` that forms `col`, `row` and `bot` is
  folded into the `SHL 8 / SAR 11` pair for u and v and is a bare `SAR 3` for
  light. `cross` is shifted a **second** time (`0x004121de`). Integer parts wrap
  modulo 256 (`ADC BL,DL` / `ADC BH,DH` / `ADC CH,imm8`); fractions wrap modulo
  65536 with the carry going to the integer. The four `.bss` gaps the misaligned
  reads add through (`0x0041e962`, `0x0041e96a`, `0x0041e972`, `0x0041e97a`,
  `0x0041e982`, `0x0041e98a` — six of them) are **scanned across the whole
  image**: no instruction writes any of those bytes, and every one is
  uninitialised data, so the add is exact.

- [x] **state and boundary behavior established.** 25 × 40 cells; the grid
  cursor advances 0xc per cell and 0xc extra at the row end (skipping the 41st
  node, which is the right edge of the last cell), consuming 25·492 + 492 =
  0x31f8 exactly; the destination advances 0x20 per cell, 0x4e0 per scanline and
  0x2300 at the row end, covering 320 × 200 × 4 = 256,000 bytes exactly. Three
  paths, keyed on the four corner light **bytes** (bits 16..23 of each light
  word):

  | path | entry | predicate | writes |
  |---|---|---|---|
  | unlit | `0x0041238e` | their OR is 0 | the texel verbatim, **all four bytes** |
  | saturated | `0x0041245f` | their AND is 0xff | `0x00ffffff`, **top byte zero** |
  | lit | `0x0041226a` | otherwise | `blend[light][channel]` on channels 0/1/2, byte 3 carried through the `ROR`/`ROL` pair untouched |

  The unlit and saturated paths **disagree about byte 3**, which only a
  whole-framebuffer comparison can see.

  **The nine interpolation slots are shared scratch, not this routine's
  state.** Other rasterisers in the image write `0x0041e94c`..`0x0041e98c` too
  (the extractor lists their sites). Nothing about their contents survives a
  call boundary; what makes this routine self-contained is that its setup
  rewrites **all nine, once each, at the top of every cell** — counted, not
  assumed.

Evidence record(s):
`zilog.s04.raster`, produced by `extract-s04-raster-evidence.mjs`
(`s04-raster-evidence.json`) and `oracle/dump-s04-raster.sh`
(`runtime/s04-raster/{dark-a,dark-b,lit-a,lit-b}`). Depends on
`zilog.s04.field` for the three arguments, the grid's shape and the fact that
this section's light is zero; on `zilog.fpu.cw` for the precision control the
grid it consumes was produced under; on `zilog.line-primitive` for the blend
table's closed form; on `zilog.clock.t` for T's unit and rebase.

## The measurement

**A rasteriser's proof obligation is its pixels.** The reference in
`extract-s04-raster-evidence.mjs` is held to reproducing the framebuffer the
executable itself wrote, from the framebuffer that was there and the inputs the
call read — **all 256,000 bytes, at every dumped instant**:

```
$ node productions/zilog/work/re/extract-s04-raster-evidence.mjs --check
```

Three things make that non-vacuous, and each is a check rather than a claim:

1. the call **changes** most of the frame, so `after == before` is not what is
   being matched;
2. three **degraded variants** — cross term dropped, row step dropped, lit path
   treated as unlit — must each **fail** to reproduce the frame. A mechanism a
   dump does not constrain is reported as unconstrained instead of counted as
   proven;
3. the light injection's **confinement is measured**: the grid the field probe
   dumps at presentation, after the restore, must equal the grid this probe
   saved before injecting.

**And one fact the pixels cannot carry.** The blend table is **symmetric** in
its two index bytes — 0 asymmetric entries of 65,536, counted from the dump —
so `blend[light][channel]` and `blend[channel][light]` produce **identical
frames**. No framebuffer comparison at any instant can distinguish them; only
`MOV CH,byte ptr [ESI + 0xa]` at `0x00412243` can. The `blend` sabotage mode
therefore has a **static arm and no runtime one**, and the extractor says so
rather than reporting a runtime pass it cannot earn. This is the shape of
defect the metric is blind to by construction, and it is the reason the record
does not rest on the frames alone.

Sabotage, via `ZILOG_S04_RASTER_SABOTAGE`, each seen to exit 1 against a clean
tree: `=sext` (the u and v deltas are not sign-extended from 24 bits — 16
failures, 72,974/256,000 bytes right), `=cross` (the cross term reads the
bottom-LEFT node — 155,813/256,000), `=stride` (the scanline advance is 0x500 —
92,057/256,000), `=unlit` (the unlit test is the AND of the corner lights —
158,003/256,000 on the lit dumps), `=wrap` (the texel coordinates are 16 bits
wide and do not wrap at 256 — 93,791/256,000), `=lightsext` (the light delta is
sign-extended like u and v — 164,243/256,000 on the lit dumps), and `=blend`
(the lit path indexes `blend[channel][light]` — **static arm only**, see the
symmetry note above). An unknown mode is refused with exit 1 rather than run as
the clean arm, and a sabotage mode without `--check` is refused with exit 2 so a
sabotaged run can never overwrite the record it is meant to refute.

## The counterfactual, and what it does and does not prove

Section 04's grid is **unlit on all 1066 nodes**, so its rasteriser always takes
the unlit path and no section-04 instant can ever exercise the other two.
`zilog.s04.field` recorded that as a stop:

> **The lit and saturated paths of `FUN_004120bc` have never executed.** … A
> port of those two paths is unverified code.

`ZILOG_S04_RASTER_LIGHT=1` writes a deterministic light pattern into the grid's
third component **for the duration of one call** and restores the original grid
immediately after, so the real machine code runs on the real texture and the
real blend table with light present. That is what promotes the lit and
saturated paths from *read* to *measured*.

**It proves the ROUTINE, not the section.** Nothing here says section 04 ever
reaches those paths — it does not, and a port that renders section 04 through
the lit path is rendering dead code.

STOP reason, if any:

**Three things are open, and one of them is a hard limit of this dump.**

1. **The texture PAGE byte** — byte 3 of the u component, which `0x00412205`
   shifts left by 18 to select a 256 KB page. It is **derived and never
   exercised**: `FUN_00415f2d` masks u and v to 24 bits, so it is zero at every
   node of every dump, and injecting one would send the routine reading a
   quarter megabyte past the page the dump carries. A port may implement the
   derived expression and **may not claim it measured**. Next probe: a grid
   generator that writes a nonzero byte 3 — `FUN_004161ab` is the other one in
   the image — or an injection arm plus a dump of the whole 1 MB scratch.
2. **The 0x20000 word table's contents.** Dumped and hashed beside every
   capture, opaque here. It is an input to the *texture*, not to this routine.
   Next probe: the **s04-warp-table** unit, an extractor over `FUN_00404e00`
   held bit-exact against `s04-raster-warp.u16`.
3. **Whether any section ever takes the lit or saturated path.** Section 04
   does not. Next probe: `FUN_004161ab`, the other grid generator, and the
   sections that call it.

Two corrections this unit measured, recorded so the next reader does not
re-derive them:

* **The six immediates are not constants and were never going to yield to a
  binding.** `zilog.s04.field`'s next probe for them was "extend the abstract
  interpretation to `0x004120f0`–`0x00412158` so each field carries the
  EXPRESSION written into it". That is necessary and **not sufficient**: the
  expression written at cell setup is only the step's *initial* value, and four
  separate sites add to the immediates once per scanline. A record that carried
  only the setup expression would have described a bilinear patch as a linear
  one, and the frame would have disagreed with it in every cell whose corners
  are not coplanar.
* **The nine interpolation globals are shared with other rasterisers.** They
  read like per-call state and are not. The property that matters is that all
  nine are rewritten per cell, which is now counted.
