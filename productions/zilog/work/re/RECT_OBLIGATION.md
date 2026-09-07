# Cue-0x10 rectangle proof obligation (`FUN_004114b4`)

Behavior:
`FUN_004114b4(dest, x1, y1, x2, y2, table)`, `0x004114b4–0x004115b9` (262
bytes), called from exactly two sites — `0x00402a1a` in Section 04 and
`0x00402e62` in Section 05 — each guarded by bit `0x10` of the synchro byte at
`0x0041f1a0`. It rewrites the three colour bytes of every pixel of a computed
rectangle **in place**, through a 3x3 matrix carried as nine 256-entry `int32`
columns.

This obligation covers **the routine, its two callers' argument production, and
the table those arguments point at**. It does not cover the clock that feeds the
callers, and it does not cover what the result should look like in the reference
capture.

## Required facts

- [x] **producing function/site identified.** `FUN_004114b4`, and its only two
      call sites `0x00402a1a` and `0x00402e62` — the whole image contains no
      third. Both are `cdecl` with six dword arguments and `ADD ESP,0x18`
      cleanup. The table its sixth argument points at is allocated at
      `0x004013ce` (`PUSH 0x2400`, `operator new` through the thunk at
      `0x00407030`) and filled at `0x004013d8` by `FUN_00404d20`. The
      float-to-int conversion at `0x00407036` is a six-byte
      `JMP dword ptr [0x0041d034]` and the PE import table names that slot
      `MSVCRT.dll!_ftol` — read from the descriptors by the extractor, not
      assumed from the address.
- [x] **actual inputs extracted.** `dump-rect.sh` patched **both** call rel32s,
      each refusing unless the displacement already resolved to `FUN_004114b4`,
      and logged 24 calls (16 from Section 04, 8 from Section 05) across orders
      19–25 with their `(x1, y1, x2, y2)`, order, row and cue byte. Every one has
      cue bit `0x10` set, every one targets the primary framebuffer, every one
      has a strictly positive span. It also dumped the 9,216-byte table **as the
      call site passed it** and one whole-framebuffer before/after pair.
      Committed under `runtime/rect/`, pinned by executable, data, stub-source,
      stub-DLL and Wine-image hash in `runtime/rect/run.json`.
- [x] **constants/tables extracted mechanically.** The nine doubles at
      `0x0041d370–0x0041d3b0` are read out of the PE by the extractor and
      cross-checked against `pipeline-evidence.json`; which double feeds which
      column is **derived** from `FUN_00404d20` by tracking the value in EAX
      across each `_ftol` call, not read off the listing. Which column feeds
      which `(output byte, input byte)` slot is **derived** from the body at
      `0x00411533–0x00411598`. The two derivations are then paired: a column
      built but never read, or read but never built, is a failure.
      Nothing is transcribed.
- [x] **arithmetic and operand order established.** The callee contains **no
      floating point at all** — nine table loads, two 32-bit `ADD`s per output
      byte, one unsigned `SHR EAX,0x18`, one `ADD EAX,0x70`, one byte store.
      The callers contain four asymmetric x87 ops, all four `FSUB ST0,ST1`
      (`0x004029eb`, `0x00402a09`, `0x00402e40`, `0x00402e50`), i.e.
      `ST(0) - ST(1)`, **not** the reversed `FSUBR`; each is asserted by
      mnemonic and defended by the `fsubr` sabotage mode. `FADD ST0,ST0` and
      `FADD ST0,ST2` are symmetric. `FMUL`/`FADD` against a `float ptr` operand
      widens the memory operand; it does not narrow the register.
- [x] **rounding, truncation and overflow established.**
      *Conversion*: `_ftol` truncates toward zero. Not assumed — the dumped
      table disagrees with flooring in **1,530 of 2,304** entries, and the dump
      is what the extractor compares against.
      *Overflow*: 236 products exceed 2^31 and are kept **modulo 2^32**, not
      saturated and not turned into the integer indefinite. Not assumed —
      saturating disagrees with the dump in exactly those **236** entries.
      *Precision*: for all 2,304 entries the exact dyadic product and the
      double-rounded product truncate to the same integer, so the x87
      precision-control setting cannot change a single table value. Measured by
      the extractor with BigInt, not argued.
      *f32 boundaries*: **there are none**. No `FST`/`FSTP` to memory occurs
      anywhere in either caller window, so the two sines and all four coordinate
      expressions stay in the register from the clock load until `_ftol`. The
      extractor fails if one appears.
      *Output*: the sum is 32-bit wrapping, the shift is **unsigned**, the bias
      `+0x70` is added to a 0..255 value and the byte store keeps it modulo 256.
      No clamping anywhere.
- [x] **state and boundary behavior established.** Four clamps, applied
      **before** the spans are computed, and they are not symmetric:
      `x1` is raised to 0 (`0x004114ce`), `x2` is raised to 0 (`0x004114e5`),
      `y2` is lowered to 199 (`0x004114ef`), and `y1` is lowered to **`0x13f` =
      319** (`0x004114d8`) — the X maximum, applied to a Y coordinate, on the
      side that cannot help. There is **no rejection test**: both loops are
      `do-while` (`DEC ESI / JNZ` at `0x00411598`, `DEC [0x0041e800] / JNZ` at
      `0x004115aa`), so a zero or negative span wraps its counter rather than
      drawing nothing. Spans are half-open: columns `x1..x2-1`, rows `y1..y2-1`.
      Byte 3 of each pixel is never read and never written. The routine
      `PUSHAD`/`POPAD`s, so it clobbers nothing. The whole-frame before/after
      pair confirms it: 10,011 bytes changed, **0 of them outside the
      rectangle**, and a replay of the derived routine on the before-frame
      matches the after-frame in **all 256,000 bytes**.

## Cross-checks that were not assumed

- **The table pointer's provenance is derived, and it is not stable.** ESP
  tracking across the whole root resolves `[ESP+0x58]` at both call sites and
  `[ESP+0x68]` at `0x004013d4` to the same frame slot, 52 — and finds a fourth
  access, a **write** at `0x0040316e` inside Section 06. Ghidra merges the
  variable and is right to. The slot only holds the table during Sections 04
  and 05, which is all the show needs because orders only increase. The
  measurement settles it independently: the pointer the CALL passed produced a
  table that matches the re-derivation in all 2,304 entries.
- **The section window overshoots by one frame.** One logged Section 04 call
  runs at order **23**, the order Section 05 starts on (frame 406, row 1;
  Section 05's first logged call is frame 407, row 5). The section loop tests the
  order sampled on the previous frame. This is the `±1 frame step` cadence
  hazard, measured rather than reasoned about, and a port that dispatches
  strictly on `order < 23` drops that frame.
- **The coordinate formulas are confirmed against the log.** The section base
  that turns `fmodMs` into `T` is not captured by the probe, so each logged
  tuple is instead solved for the sine it implies: `x1` and `x2` must admit a
  common `a`, `y1` and `y2` a common `b`, both inside `±7`. 24 of 24 tuples do.
  A wrong constant, a wrong `order` multiplier or a flipped subtraction makes
  the interval empty.

## Evidence record(s)

`zilog.rect` — `productions/zilog/work/evidence/claims/rect.json`, produced by
`extract-rect-evidence.mjs` (`--check`) and `dump-rect.sh`.

`dependsOn: ["zilog.clock.t", "zilog.clock-sites"]`, and only those. `T`
(`0x0041f190`) and the tracker order (`0x0041f1d4`) are **inputs** to the two
callers, recovered elsewhere and depended on rather than re-derived here.

It deliberately does **not** depend on `zilog.line-primitive`. `FUN_004114b4`
draws no lines, calls neither `FUN_00413d11` nor `FUN_00413fdb`, shares no
blend table with them — it does not blend at all — and listing a dependency this
routine does not have would make the record read as broader than it is.

## STOP reason

**No STOP for this routine, its callers' argument production, or its table.**
Every required-fact box above is checked, and each is backed by a measurement
rather than a reading: the table is compared bit-for-bit against the process's
own memory, and the whole rectangle is replayed against the process's own
framebuffer.

Three things this record does **not** authorize, and an implementer must not
infer them from it:

1. **What the rectangle is for.** The nine coefficients approximate
   `out[c] = c - 0.94 * luma + 112` — a chroma-only mid-grey pass — to within a
   few times `1e-7`. That closed form is a *description*. It is not the
   arithmetic: it does not reproduce the 236 wrapped entries at all, and using
   it instead of the table would be wrong for every bright pixel. The port
   builds the table.
2. **Anything about the surrounding frame.** Sections 04 and 05 are not
   recovered. The rectangle recolours whatever is already in the framebuffer, so
   it can only be judged once what draws underneath it is right. A `PASS` on
   this unit means *no worse*, never *right*.
3. **That the clamps are unreachable.** On the 24 measured calls every clamp is
   inert — over the 24 logged calls Section 04 stayed inside
   `x1 ∈ [192, 230]`, `x2 ∈ [243, 289]`, `y1 ∈ [93, 106]`, `y2 ∈ [153, 166]`,
   and Section 05 inside `x1 ∈ [13, 26]`, `x2 ∈ [293, 306]`, `y1 ∈ [13, 26]`,
   `y2 ∈ [33, 46]`. That is a property of the orders that were
   sampled at 200 ms, not a proof over every row of orders 19–27. The port must
   implement the clamps exactly as written, including the `0x13f` on `y1`,
   because "it never fires" is not established.
