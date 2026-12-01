# `FUN_0040c572` proof obligation — the solid pass of sections 10 and 11

Behavior:
`FUN_0040c572` (`0x0040c572–0x0040c615`, 163 bytes, 63 instructions) is called
with the section's renderer-state block after that section has transformed and
projected its mesh, and three instructions before the mesh render-mode dispatch
at `FUN_0040b44b`. It culls and depth-sorts the mesh with the same
`FUN_0040b23b` / `FUN_0040b364` machine code mode 4 uses, then walks the sorted
visible list and, per face, builds **three 20-byte vertex records** in the
`(0, 2, 1)` winding out of `mesh+0x44` and `mesh+0x48` and hands their base to
`FUN_0040e251` — the only call site of that routine in the image.

**It is a render pass, not a pre-pass.** The two pre-pass calls make it read as
state preparation for the mode-6 dispatch that follows. It is not: mode 6's body
reads none of `mesh+0x24`, `mesh+0x28` or `mesh+0x2c` — the three fields
`FUN_0040b364` publishes — and calls `FUN_0040b23b` itself, so the area array is
refilled anyway. Everything this function leaves in the mesh is dead before mode
6 runs. Its only output is pixels, drawn *under* the silhouette gradient lines
mode 6 then draws.

Required facts:

- [x] **producing function/site identified.** Range `0x0040c572–0x0040c615`,
  slice hash pinned in `tunnel-evidence.json`; all 63 instructions are matched
  by an interpreter rule and an unmatched form fails the run, so nothing is
  skipped silently. **Three** call sites, not two —
  `0x00403bf7` (section 09), `0x004040c5` (section 10) and `0x00404846`
  (section 11) — each ESP-normalised in `extract-tunnel-evidence.mjs` rather
  than read off a decompiler. At all three, the single argument is the *same*
  frame block that `FUN_0040ab71`, `FUN_0040b148` and `FUN_0040b44b` receive
  (`frame(+0xe0)` in section 09, `frame(+0x18)` in sections 10 and 11), and the
  mode word at `state+0x1c` already holds `6` when the call is made
  (`0x00403bca`, `0x004040b2`, `0x0040482b`). PIPELINE.md's section-09 ledger
  does not mention this routine; the third site is recorded here as the finding.

- [x] **actual inputs extracted.** `productions/zilog/work/re/runtime/tunnel/`,
  produced by `productions/zilog/work/oracle/dump-tunnel.sh`, records three
  instants — section 10 entry 0 (order 49, row 13), section 10 entry 10
  (order 50, row 23) and section 11 entry 0 (order 51, row 11) — with, for
  each, `mesh+0x44`, `mesh+0x48`, `mesh+0x1c`, `mesh+0x4c`, `mesh+0x28`,
  `mesh+0x24` and **every three-vertex block the loop produced**. 963 vertices
  / 1386 faces / 703 and 711 visible in section 10; 242 / 468 / 265 in section
  11. The two sides are paired by construction: the blocks were captured
  between `FUN_0040c572` and its rasteriser, the arrays right after the same
  call returned, and this function writes none of the three arrays the blocks
  are built from. `extract-tunnel-evidence.mjs` re-derives all **15,111**
  recorded dwords from `projxy` / `shade` / `faces` / `visible` and finds **0**
  disagreements.

- [x] **constants/tables extracted mechanically.** There are none. The function
  contains no immediate other than the frame size, the `<< 3` index scale, the
  `+ 4` cursor step and the structure offsets, and every one of those is
  asserted at its address. No constant is transcribed because none exists.

- [x] **arithmetic and operand order established.** There is no arithmetic.
  Derived by abstract interpretation over the whole range, each record's three
  written fields resolve to, for the record whose face component is `f`:

  | offset | kind | expression |
  |---|---|---|
  | `+0x00` | raw dword `MOV` | `u32[projected + (face[f] << 3)]` |
  | `+0x04` | raw dword `MOV` | `u32[projected + (face[f] << 3) + 0x4]` |
  | `+0x08` | `FLD`/`FSTP` f32 | `f32(f32[shade + (face[f] << 3)])` |

  The winding is **derived from the frame grouping, not asserted**: the stores
  land at `EBP-0x40` (`face[0]`), `EBP-0x2c` (`face[2]`) and `EBP-0x18`
  (`face[1]`), so the block order is `face[0] , face[2] , face[1]` — the same
  swapped winding `extract-mode4-evidence.mjs` and `extract-mode23-evidence.mjs`
  derived independently. `mesh+0x48` is a slot of **two** floats (`shade`'s
  stride is 8 and the runtime dump's second float is non-zero) and this function
  reads only the **first**; the `=shadepair` sabotage mode exists so a later
  reader cannot "fix" that into mode 4's pair.

- [x] **rounding, truncation and overflow established.** There is no
  conversion: `negatives.ftolCalls = 0`, `negatives.fpuArithmetic = 0`, and no
  `FIST`/`FILD`. Fields 0 and 1 are moved as **raw dwords by `MOV`** and the FPU
  never touches them, so no rounding of any kind applies to the projected
  coordinates — unlike modes 6, 7 and 8, which multiply every coordinate by
  `65536.0` and truncate. Field 2 passes through exactly one f32 boundary, the
  `FSTP dword` at `0x0040c5c9` / `0x0040c5e2` / `0x0040c5fe`; load and store are
  both single precision, so the pair is a value-preserving copy over the stated
  domain and a port may copy the f32 bits verbatim. The x87 stack reaches depth
  1 and is empty on entry and on exit, so the measured control word `0x027f`
  (`zilog.fpu.cw`) has nothing to act on here. A **signalling** NaN in
  `mesh+0x48` would be quietened by the `FLD` and is excluded by the domain.

- [x] **state and boundary behavior established.** `visibleCount <= 0`
  (`TEST EAX,EAX` / `JLE 0x0040c610` at `0x0040c5a2`/`0x0040c5a4`) returns
  without touching any array. Otherwise the loop runs exactly `visibleCount`
  times in the **sorted** order `FUN_0040b364` left, the cursor at `EBX`
  advancing 4 bytes (`0x0040c607`) and the counter at `EBP+0x8` decrementing
  (`0x0040c60a`); there is no per-element rejection and no early exit.
  Mechanically counted negatives: `rasterCalls = 1` per element
  (**this function draws**), `otherCalls = 0`, `storesOutsideTheFrame = 0` (it
  writes nothing into the mesh, the state or any global — its only mesh-side
  effects are the two pre-passes'), `readsOfStateMode = 0` (**no mode gate**,
  unlike its two siblings `FUN_0040c2a6` at `0x0040c2b2` and `FUN_0040c40c` at
  `0x0040c418`, which return unless `state+0x1c` is 0 or 1), and
  `readsOfMeshEdges = 0` (it walks faces, not the edge list modes 6/7/8 walk).
  **Eight of each record's twenty bytes are never written on the way in**:
  `+0x10` is the clip outcode the callee fills (`0x0040e26a`, `0x0040e273`,
  `0x0040e27b`) exactly as in mode 4, and `+0x0c` is read by nobody — the
  callee's reads of `[EDI|EBX|ESI + 0xc]` are counted at 0 and its clipped path
  `FLDZ`-stores zero over the corresponding field of its own block
  (`0x0040e3be`, `0x0040e3e5`, `0x0040e40c`) before interpolating.
  The effect on mode 6 is measured rather than argued: over `0x0040b532–
  0x0040b674`, reads of `mesh+0x24`, `mesh+0x28` and `mesh+0x2c` are **0, 0 and
  0**, and `FUN_0040b23b` is called **once** by mode 6 itself.

Evidence record(s):
`zilog.tunnel` — `productions/zilog/work/evidence/claims/tunnel.json`, producing
`productions/zilog/work/re/tunnel-evidence.json` via
`productions/zilog/work/re/extract-tunnel-evidence.mjs`, over
`productions/zilog/work/re/runtime/tunnel/` from
`productions/zilog/work/oracle/dump-tunnel.sh`.
Depends on `zilog.mode4` (the two pre-passes, compared against and not
re-derived), `zilog.mode6` (the mesh layout it corroborates), `zilog.fpu.cw`
and `zilog.section01.pipeline`.

STOP reason, if any:
None for this function. Every box above is checked and the record is `PROVEN`.

The boundaries, which are not stop conditions for this unit but **are** stop
conditions for anything built on it:

- **`FUN_0040e251` is unrecovered and nothing here draws a pixel.** The
  argument is proven; the body (`0x0040e251–0x0040e493`), the per-vertex
  clipper `FUN_0040d591`, the outcode helpers `FUN_0040e494` / `FUN_0040e4bd`,
  the polygon clipper `FUN_0040e4e8` and the span filler `FUN_0040fd99` have no
  evidence record. Sections 10 and 11 have a proven triangle stream and no
  renderer. That is the next unit, and `runtime/tunnel/` already supplies three
  instants of real three-vertex blocks as its input.
- **What record field 2 *means* is not claimed.** The callee treats it as the
  third coordinate of a plane (it divides its cross product by the xy cross
  product at `0x0040e2c8–0x0040e2e5`), which fits a Gouraud intensity and fits a
  depth or a texture coordinate equally well. This record proves only where the
  value comes from.
- **The producers of `mesh+0x44` and `mesh+0x48` for `cub_tun2.mob` and
  `zilog1.mob` are outside the claim.** Both arrays are inputs here. The second
  float of the `mesh+0x48` slot is recorded as an observation and not claimed.
- **The submode at `state+0x20` is measured, not claimed.** The dump reads 5 at
  both section-10 instants — and the section-10 window contains no write to that
  slot, so the 5 is inherited state — and 0 at the section-11 instant. Which
  primitive mode 6 then reaches is `zilog.mode6`'s question; PIPELINE.md records
  it as UNKNOWN pending its own hook.
- **Section 09's call site is OBSERVED at zero entries, not proven dead.**
  `dump-tunnel.sh` hooks and counts `0x00403bf7` but deliberately does not dump
  it. The run recorded 0 entries with the virtual clock already past section 09
  (orders 41–49); the site sits inside the hand-drawn branch's "from order 47
  onward" sub-branch, and this run did not take it. That site is also the only
  one of the three **bracketed by a render-target swap**: `0x0041f1c4` and
  `[0x0041f1f0]+0x8` are saved, pointed at `EBX` for the `FUN_0040c572` +
  `FUN_0040b44b` pair (`0x00403be0`, `0x00403bed`, `0x00403bf4`) and restored
  after it (`0x00403c11`, `0x00403c17`). Sections 10 and 11 write neither global
  in their windows. What those two globals *are* belongs to the
  framebuffer-routing unit.
- **No fidelity claim.** This function renders nothing on its own. A section
  that adopts it must measure its own floor after the port renders.
