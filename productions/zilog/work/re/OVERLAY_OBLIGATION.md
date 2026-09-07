# Proof obligation — `zilog.overlay` (`FUN_004106f2`)

Written before implementation, per `AGENTS.md`, "Required workflow". Everything
below is produced by `extract-overlay-evidence.mjs` into `overlay-evidence.json`
and re-derived on every `--check`; nothing here is transcribed by hand.

```text
Behavior:
  FUN_004106f2(destination, picture) composites a loaded GFX record into a
  320x200 32bpp framebuffer by unsigned 8-bit SATURATING ADDITION on three
  channels. It is the routine the ledger calls "the cue composite": section 03
  draws smalpics/jp09.gfx through it on cue 1, section 04 draws one of six
  jp*.gfx pictures selected by the sync cue, and section 09 draws aph1-4 over a
  four-row window. There is no placement argument, no clipping and no colour
  key.

Required facts:
  [x] producing function/site identified
  [x] actual inputs extracted
  [x] constants/tables extracted mechanically
  [x] arithmetic and operand order established
  [x] rounding, truncation and overflow established
  [x] state and boundary behavior established

Evidence record(s):
  productions/zilog/work/evidence/claims/overlay.json   (zilog.overlay, PROVEN)
  productions/zilog/work/re/overlay-evidence.json       (extractor output)
  productions/zilog/work/re/extract-overlay-evidence.mjs (producer, 8 sabotage
                                                          modes, each seen to
                                                          exit 1)

STOP reason, if any:
  None for the composite itself. Two facts are deliberately OUT of this unit's
  scope and are recorded as `unresolved` in the extractor output rather than
  silently absorbed:
    1. how aph1-4's runtime sparse stream is BUILT (that is FUN_00409e04's
       obligation, not this one);
    2. runtime confirmation that the derived picture selection is the pointer
       that actually arrives (a cross-check, not a missing link).
  Neither blocks implementing the composite, because the composite consumes a
  record; it does not produce one. Both block claiming that section 09 renders
  correctly.
```

## Box by box

### [x] Producing function/site identified

`FUN_004106f2`, `0x004106f2`-`0x00410856`, 356 bytes, 136 instructions, **all
136 byte-verified against the pinned PE** (`function.byteVerifiedAgainstPe`),
slice sha256 in the record. Exactly **three** call sites exist in the whole
disassembly and the count is asserted, so a fourth appearing fails the gate
rather than being dropped:

| site | section | guard | index |
|---|---|---|---|
| `0x00402551` | 03 | `cue == 1` | none, one fixed slot |
| `0x00402982` | 04 | `(cue & 0xf) != 0` | `cue & 7` |
| `0x00403ec9` | 09 | `2757 <= effectRow <= 2760` | `(trackerRow - 1) & 3` |

The section-09 site is reached from **both** section-09 branches — `0x00403e3c`
jumps into the join at `0x00403e9e` — so it is not conditional on the visual
branch.

### [x] Actual inputs extracted

Argument 1 is the framebuffer BASE: every site loads `[0x0041f1c4]` and pushes
it last. The allocation is asserted at its own site (`PUSH 0x3e800` =
320*200*4 at `0x0040176a`).

Argument 2 is an ESP-**normalised** stack slot. The raw displacement is not a
name for anything — the root pushes loader arguments across its prologue — so
each read is rewritten to a frame offset from ESP at `FUN_00401170` entry and
looked up in the gated `zilog.assets.slots` map, whose artifact sha256 the
extractor asserts equals its own. The anchor `0x00402542 -> frame 0x14c ->
smalpics/jp09.gfx` agrees with that independently-produced record.

The cue table itself is an artifact: `other/synchros`, pinned by sha256, indexed
`order * 100 + row`. The sampler that publishes the cue and effectRow
(`FUN_004010a0`) is asserted site by site, so the index arithmetic used to read
the table is proven, not assumed.

The pictures are artifacts too. All 21 `smalpics/*.gfx` records are decoded and
sha256-pinned. Seventeen are 8bpp whose runtime flags byte is exactly 1, and they **decode exactly**
under the derived grammar — 64,000 pixels covered, zero trailing bytes, in
every one. Four (aph1-4) are raw 24bpp that the loader expands and re-encodes.

### [x] Constants/tables extracted mechanically

`0x140` (320), `0x16` (header size), `0x20` (32bpp selector), `0x1` (the flags
value the sparse test compares against), `0xff` (the clamp), `-1` (terminator),
`0x80000000` / `0x7fffffff` (run sign and mask), `0x3e800` (framebuffer bytes),
`0xac5`/`0xac8` (2757/2760), `0x7` and `0x3` (index masks) — every one asserted at its instruction. The four dispatch
bodies are resolved from **the branch instructions' own targets**, not from a
transcribed address list.

### [x] Arithmetic and operand order established

The three channel adds are separated by rotations of *both* registers, so the
extractor carries a four-lane symbolic model of EAX and EBX through each body
and reads it at the store. The derived destination lanes:

| body | +0 | +1 | +2 | +3 | seeded from |
|---|---|---|---|---|---|
| dense32 | `sat8(s0+d0)` | `sat8(s1+d1)` | `sat8(s2+d2)` | `s3` | source |
| dense8 | `sat8(d0+s)` | `sat8(d1+s)` | `sat8(d2+s)` | `d3` | destination |
| sparse32 | `sat8(s0+d0)` | `sat8(s1+d1)` | `sat8(s2+d2)` | `s3` | source |
| sparse8 | `sat8(d0+s)` | `sat8(d1+s)` | `sat8(d2+s)` | `d3` | destination |

Addition commutes, so the two-operand order does not matter — but **the seed
does**, because it decides lane +3. That is the fact the `lane` sabotage mode
defends.

There is no floating point in the function: the extractor asserts zero `F*`
instructions in the range, so this unit has no x87 operand-order question at
all.

### [x] Rounding, truncation and overflow established

Unsigned 8-bit saturating add. Every one of the twelve `ADD` sites is checked to
be followed by `JNC` over a `MOV reg,0xff` whose fall-through the `JNC` targets
— the clamp is the carry flag, so it is 255 exactly, never a wrap and never a
shift. There is no rounding anywhere: the skip advance is an integer `SHL 2`,
the row advance an integer `(320 - width) << 2`.

### [x] State and boundary behavior established

* **Row advance is self-modifying.** Both dense bodies compute
  `(320 - width) * 4` and write it into the imm32 of their own
  `ADD EDI,0x11111111` (`0x00410751`/`0x00410753` and
  `0x004107a3`/`0x004107a5`). The extractor checks that the patch target is
  exactly that imm32.
* **The form test is an equality, not a mask.** `0x004106fd` is
  `CMP byte ptr [ESI + 0xd],0x1`, so a flags byte of 3 or 5 would take the DENSE
  path even though bit 0 is set — while the loader at `0x00409fb7` tests the
  same byte with `AND AL,0x1`. Every committed record leaves that byte holding
  exactly 0 or exactly 1, so the two readings agree today; the extractor asserts
  that agreement per asset rather than assuming it, and fails if a record ever
  distinguishes them.
* **Terminator before sign.** `-1` is tested before the sign bit, so
  `0xffffffff` ends the stream and is never read as a literal run of
  `0x7fffffff`.
* **No row wrapping in the sparse form.** A skip is linear over the whole
  destination and may cross any number of rows.
* **Zero-length runs are a hazard, not a case.** The per-pixel loops are
  `DEC ECX / JNZ` do-whiles, so a literal run of zero pixels would iterate 2^32
  times. The loader opens a literal run only after finding a non-zero pixel.
* **`width > 320` makes the row advance negative** and nothing rejects it. No
  committed asset exercises it.
* **No clipping, no bound, no colour key.** Asserted by census, not by reading:
  the function's only memory writes are the four per-pixel stores to `[EDI]` and
  the two self-modifying patches, and its only comparisons are the three header
  tests, the two stream terminators and the two sign tests. The sibling font
  blitter `FUN_00410605` *does* key on a zero source byte at `0x00410667`, which
  is exactly the instruction this function does not contain.

## What the ledger got wrong

`PIPELINE.md` lists section 04's pictures as `jp01/02/03/05` and section 05's as
`jp13/14/15/16`. Those are root-CFG asset inventories and do not survive
resolution:

* Section 04's table base normalises to `smalpics/jp01.gfx` and the index is
  `cue & 7`, while the *gate* is `cue & 0xf`. The cue values present in orders
  19-23 are `{1,2,3,4,5,6,17,18}`, so the pictures actually reachable are
  **jp02, jp03, jp05, jp08, jp10, jp11** — index 0 (jp01) needs a cue of 8,
  which never occurs.
* Section 05 **never calls `FUN_004106f2`**. It calls `FUN_004109ba` at
  `0x00402de5`, the absolute-difference composite, from a table based at
  `smalpics/jp13.gfx`; its cue set makes jp14-jp18 reachable, not jp13-jp16.
  That routine is a different unit and is not claimed here.

Surfaced rather than silently corrected: this obligation does not edit
`PIPELINE.md`.

## Next probe (strengthening, not blocking)

`productions/zilog/work/oracle/dump-overlay.sh`, cloned from
`dump-section03-mesh.sh`: patch the rel32 of the three `CALL 0x004106f2` sites
behind a new `ZILOG_DUMP_OVERLAY=1` flag and, for each call, record the site VA,
`destination - [0x0041f1c4]`, the 22 header bytes, and the sha256 of the payload
the record points at. That single artifact would close all three `unresolved`
entries at once: it names the picture that actually arrives, it names the branch
taken (decided entirely by header `+0x0c` and `+0x0d`), and it hands over
aph1-4's loader-built stream verbatim. It was not built for this unit because
every link it would confirm is already mechanical and separately gated, and
because the composite's own semantics do not depend on any of them.
