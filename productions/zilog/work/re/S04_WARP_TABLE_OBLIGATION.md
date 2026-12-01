# Section 04 warp-table proof obligation

Behavior:
`zilog.s04.field` closes with five open items, and the first of them is this one:

> **The `0x20000` word table's CONTENTS.** `FUN_00404e00` fills it at
> `0x00402618` from `textures/pip_h.gfx`, and its transfer function is **not
> recovered here**. The implementer may take the table as an opaque input and
> may **not** invent it.

This unit recovers it. `FUN_00404e00(dst, src)` is the only producer of the
65,536-word table that `FUN_004116b0` indexes as
`byteTable[(uint16)(wordTable[i] + phase16)]`. It is integer-only — the
extractor counts **0** x87 instructions in its range — it reads nothing but its
two arguments, and it runs **once per section-04 entry**, before the frame loop.

Required facts:

- [x] **producing function/site identified.** `FUN_00404e00`
  (`0x00404e00`–`0x00404ed9`, **66 instructions**, 0 of them x87), called
  **exactly once** in the whole program, at `0x00402618`. Both the count and the
  call-site uniqueness are computed by `extract-s04-warp-table-evidence.mjs` from
  the disassembly, not typed.

  **`S04_FIELD_OBLIGATION.md` says "40 instructions". The disassembly says 66.**
  That number is prose in a STOP paragraph; no extractor produced it, and
  `s04-field-evidence.json`'s `functions` map does not contain this routine at
  all. It is the same defect that document itself records having fixed twice
  ("this line used to say 214 and 26 for routines the disassembly gives 213 and
  37"). Correcting the sentence is that record's owner's call, not this one's;
  the machine-produced count lives in `s04-warp-table-evidence.json`
  `function.instructions`.

- [x] **actual inputs extracted.** Two arguments, cdecl, pushed at `0x004025e3`
  and `0x004025f7` and popped by the caller's `ADD ESP,0x8` at `0x0040262e`:

  | argument | read at | normalised root slot | holds |
  |---|---|---|---|
  | 1 `dst` | `0x004025ec` `[ESP + 0x128]` | `0x100` | `new(0x20000)` |
  | 2 `src` | `0x004025c6` `[ESP + 0xf8]` `+0x16` | `0xd4` | `textures/pip_h.gfx` pixels |

  The `+0x16` at `0x004025d1` is the 22-byte GFX header, so the pointer is the
  **decoded pixel base**, not the record base.

  *`dst`.* Normalised slot `0x100` is the slot `FUN_004116b0` takes its word
  table from at `0x004026d1`, which `zilog.s04.field` resolves to `new(0x20000)`.
  The extractor tracks ESP linearly across `0x004025ec`–`0x004026d1` (net zero,
  asserted) and requires that **no store touches normalised slot `0x100` between
  the two reads**, so the buffer this routine fills and the buffer the composite
  reads are the same object. Independently: there is **exactly one**
  `PUSH 0x20000` in the program (`0x004012fe`), no instruction moves ESP between
  it and the `CALL 0x00407030` at `0x0040134c` that consumes it, the loop writes
  exactly `0x20000` bytes, and both dumps are `0x20000` bytes long. This is the
  analogue of the unique `PUSH 0x31f8` that pins the 41×26 grid.

  *`src`, and the trap in it.* The raw displacement `[ESP + 0xf8]` names
  **two different assets at two different times**:

  | site | what slot `0xd4` holds |
  |---|---|
  | `0x004025c6` (this routine's argument) | `textures/pip_h.gfx` record |
  | `0x0040266c` `MOV [ESP + 0xf8],EDX` | overwritten with `pipesd.gfx+0x16` |
  | `0x004026c9` (`FUN_004116b0` argument 2) | `textures/pipesd.gfx` pixels |

  The overwrite sits **after** the call and **before** the frame-loop head at
  `0x00402673`. Resolving the displacement without ordering the writes says this
  table is built from `pipesd.gfx`. It is not. The ESP normalisation offset at
  this level (`0x24`) is *solved* by the extractor from one anchor —
  `FUN_004116b0`'s byte table, read at `0x004026c2` from `[ESP + 0x104]`, which
  `zilog.s04.field` resolves to `lites2.gfx` and `zilog.assets.slots` normalises
  to `0xe0` — and then cross-checked on `[ESP + 0x74]` → `0x50` → `pipesd.gfx`
  and on `[ESP + 0xf8]` → `0xd4` → `pip_h.gfx`.

  **The static name is corroboration; the measurement is the proof.** Only
  `pip_h.gfx` reproduces the dumped table, and every other 8-bit 256×256 texture
  in the archive misses on more than 65,400 of the 65,536 words.

- [x] **constants/tables extracted mechanically.** There are no numeric constants
  to transcribe: every literal in the routine is a loop bound (`0x100`), a mask
  (`0xff`, `0xff00`), a row seed (`0xffffff00` = −256), a tap offset (`-0x1`,
  `0x3`, `0x300`) or a stride (`0x2`), and every one of them is asserted by
  instruction text at its VA. The source page's header fields (256×256, depth 8,
  encoding 2, 65,536 decoded bytes, data offset 0) are **read out of
  `pip_h.gfx`** by the extractor and pinned by SHA-256, together with the SHA-256
  of the decoded page.

- [x] **arithmetic and operand order established.** Per cell (`y` = 0..255 outer,
  `x` = 0..255 inner):

  ```
  lo = (src[y*256 + ((x-1) & 255)] - src[y*256 + ((x+2) & 255)] + x) & 0xff
  hi = (src[((y-1) & 255)*256 + x] - src[((y+2) & 255)*256 + x] + y) & 0xff
  dst[y*256 + x] = lo | (hi << 8)          // one 16-bit store, stride 2
  ```

  Four things here are not symmetric and must not be tidied:

  * **the taps are three apart and off-centre.** `LEA EAX,[ECX + -0x1]` and
    `LEA EBX,[EAX + 0x3]` give `x-1` and `x+2`, i.e. a difference centred half a
    texel to the *right* of the cell; the vertical pair is the same shape,
    seeded by `MOV EDX,0xffffff00` (row `y-1`) and reached by
    `LEA ESI,[EDX + 0x300]` (row `y+2`). A symmetric central difference changes
    53,205 of the 65,536 words.
  * **the subtraction is earlier minus later.** `SUB EAX,EBX` at `0x00404e68`
    and `0x00404e8b` compute `tap(-1) - tap(+2)`, so the displacement is the
    *negated* gradient of the height field. Reversed, the refraction still looks
    like refraction and 59,437 words are wrong. This is the same shape as the
    x87 reversed-operand traps this repository has shipped bugs for, in integer
    form.
  * **the low byte is a HORIZONTAL pair, the high byte a VERTICAL one.** Both
    read the *same* page. Swapping them changes 65,278 words.
  * **the two halves are disjoint, not summed.** `AND EAX,0xff` at `0x00404e72`
    masks the low half before `SHL EAX,0x8` and `XOR EBX,EAX` at `0x00404e93` /
    `0x00404e96`, so the `XOR` is a packing OR and nothing carries from the u
    axis into the v axis. Shifting by anything but 8 changes 65,219 words.

  The identity ramp — `ADD AL,CL` (`+x`) and `ADD EAX,ESI` (`+y`) — is what makes
  the table a *displacement map* rather than a difference image: without it,
  65,535 of 65,536 words are wrong.

- [x] **rounding, truncation and overflow established.** Everything is integer
  and everything is modulo 256 per byte:
  * the horizontal pair is loaded with `MOV AL` / `MOV BL` (byte moves into the
    low byte of a register whose upper bytes still hold the *index*), then
    subtracted 32-bit and masked with `AND EAX,0xff`. Only the low byte survives,
    and a 32-bit subtraction's low byte does not depend on the upper bytes, so
    the result is `(a - b) mod 256` regardless of the garbage above it;
  * the vertical pair is loaded with 16-bit `MOVZX BX` / `MOVZX AX`, which leave
    the upper halves of `EBX`/`EAX` untouched. The following `SUB EAX,EBX` is
    again 32-bit over partly-stale operands, but only bits 8..15 of the final
    word are kept, which come from bits 0..7 of `(AX - BX + y)`. Same modulo-256
    answer. **Signed or unsigned does not matter here** — the decompiler renders
    one pair as `char` and the other as `byte`, and both readings agree mod 256;
  * the index arithmetic wraps by masking (`AND ...,0xff` on the column,
    `AND ...,0xff00` on the row base), so the source page is sampled
    **toroidally** in both axes;
  * there is no saturation and no clamp anywhere in the routine.

- [x] **state and boundary behavior established.** 256 rows × 256 columns =
  65,536 entries of 2 bytes = `0x20000`; the destination pointer is initialised
  once (`0x00404e03`) and advanced by 2 *continuously across rows*
  (`0x00404ea4`), so the store order is strictly row-major with no per-row
  reset. The outer loop's row base runs `-256, 0, 256, …, 0xfe00` and exits at
  `0xff00`, which is exactly 256 iterations with `y` = 0..255 in lockstep. The
  routine touches no global, no FPU state and no clock: **the table is a pure
  function of `pip_h.gfx`**, and it is built once per section-04 entry because
  the call at `0x00402618` precedes the frame-loop head at `0x00402673` (back
  edge `JLE 0x00402673` at `0x00402b2e`). Measured, not only asserted: the two
  runtime dumps were taken at different tracker orders (20 and 21) and different
  `T`, in independent Wine runs, and their `warpSha256` is the same
  `ae2faa58…`.

Evidence record(s):
`zilog.s04.warp-table`, produced by `extract-s04-warp-table-evidence.mjs`
(`s04-warp-table-evidence.json`), measured against
`runtime/s04-field/s04-field-warp.u16` and
`runtime/s04-field/phase-discriminator/run-a/s04-field-warp.u16` (both dumped by
`oracle/dump-s04-field.sh`). Depends on `zilog.s04.field` for the consumer's
wiring and on `zilog.assets.slots` for the ESP-normalised slot names.

## The measurement

The derivation is not argued. The extractor decodes `pip_h.gfx` by the rules
`productions/zilog/web/js/gfx.js` implements (22-byte header, payload at `+0x16`,
cumulative byte delta because encoding bit 1 is set; no sparse expansion and no
plane interleave, because bits 0 and 2 are clear), runs the recovered loop as a
JS reference, and compares **every** word against **both** dumps:

```
$ node productions/zilog/work/re/extract-s04-warp-table-evidence.mjs --check
verified …/s04-warp-table-evidence.json
FUN_00404e00: 66 instructions, 0 x87, 1 call site 0x00402618, allocation 0x0040134c PUSH 0x20000 (unique: true)
  source  productions/zilog/work/unpacked/data/textures/pip_h.gfx 256x256 depth 8 encoding 2, slot 0x000000d4, reused for pipesd from 0x0040266c
  re-measure productions/zilog/work/re/runtime/s04-field/s04-field-warp.u16 order=20: 65536/65536 words exact
  re-measure productions/zilog/work/re/runtime/s04-field/phase-discriminator/run-a/s04-field-warp.u16 order=21 T=159.5961353743471: 65536/65536 words exact
  refuted 7 readings, 45606-65535 words wrong each
```

The seven refuted readings are re-measured, not asserted, and their mismatch
counts are committed into the record — a reading that also fit would appear
there as a zero, and a zero is a failure.

Sabotage: `=taps` makes the horizontal pair symmetric, `=shift` packs the high
byte with `SHL 4`, `=order` swaps the two bytes, `=source` reads the raw record
bytes instead of the delta-decoded page, `=ramp` drops the identity ramp,
`=reverse` reverses both subtractions. **Each was seen to exit 1, and each fails
in the 65,536-word re-measurement, not only in the instruction text.** An unknown
mode is refused with exit 1 rather than run as the clean arm. The extractor exits
77 when the gitignored unpacked executable or `pip_h.gfx` is absent; a **missing
committed dump is a defect and exits 1**, per `docs/EVIDENCE.md`.

STOP reason, if any:

**No box above is unchecked. What this record does NOT establish:**

1. **How the table is consumed.** `FUN_004116b0`'s per-texel rule, its 16-bit
   scroll add, the phase derivation and the channel saturation are
   `zilog.s04.field`'s and are excluded here. The naming of the low byte as `u`
   and the high byte as `v` follows from that record's `(uint16)(wordTable[i] +
   phase16)` and from phase16's own `(y<<8)+x` packing; **this** record
   establishes only which source samples produce which byte.
2. **Why the taps are three apart and off-centre.** The routine is asserted
   instruction by instruction and reproduced exactly; the author's intent is not
   an observable and is not claimed.
3. **Whether any other section uses this table.** `FUN_00404e00` is called once,
   and normalised slot `0x100` is read by `FUN_004116b0` at `0x004026d1`. Whether
   that slot is read again outside `0x004025ec`–`0x004026d1` is not asserted
   here.
4. **The source page's own provenance.** `pip_h.gfx` comes out of `data.dat` via
   `work/unpack.mjs`; this record pins the file and the decoded page by SHA-256
   but does not re-derive the archive format.

One correction this unit measured, recorded so the next reader does not
re-derive it: **`S04_FIELD_OBLIGATION.md`'s "40 instructions" for
`FUN_00404e00` is hand-written and wrong; the disassembly gives 66.** Nothing in
that record depends on the number — the routine is an excluded opaque input
there — but a count nobody extracted is exactly the shape of defect that
document was rewritten to remove.
