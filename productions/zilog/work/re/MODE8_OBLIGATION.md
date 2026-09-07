# Mesh dispatcher mode-8 proof obligation

Behavior:
`FUN_0040b44b` mode 8 — the body at `0x0040b706`, selected by the `CMP EAX,0x8`
at `0x0040b6fd` and reached from section 08 (`0x004038fc`) and section 11
(`0x004048a0`) — walks the mesh's element list and draws one clipped
antialiased **gradient** line per element through `FUN_00413d11` at
`0x0040b7a3`. It is mode 7's edge renderer with mode 7's literal `0xff`
replaced by a pair of per-vertex intensities read from a fourth mesh array.

Required facts:

- [x] **producing function/site identified.** Dispatch test `0x0040b6fd`
  (`CMP EAX,0x8`) / `0x0040b700` (`JNZ 0x0040b7bd`); body `0x0040b706` through
  the `JMP 0x0040bd01` at `0x0040b7b8`, i.e. `0x0040b706–0x0040b7bd`, 183
  bytes, slice hash pinned in `mode8-evidence.json`. The mode word is
  `state+0x1c` (`0x0040b457`), and both call sites are asserted writing `8`
  into it (`0x004038e9`, `0x00404884`).

- [x] **actual inputs extracted** — as a *layout*, which is what this claim
  needs, because the body is being proven as a pure function of four mesh
  arrays. `mesh` is `state+0x00` (`0x0040b706`); element count `mesh+0x3c`
  (`0x0040b708`); projected float32 XY `mesh+0x44` (`0x0040b70b`); per-vertex
  float32 intensity `mesh+0x48` (`0x0040b70e`); element array `mesh+0x40`
  (`0x0040b711`). Element stride 8 = two `uint32` indices; both float arrays
  are indexed `index << 3` (`0x0040b739`, `0x0040b73c`), so 8 bytes per vertex
  in each. The intensity array's shape is corroborated independently of this
  reader by both of its producers: `FUN_0040c877` allocates `mesh+0x00 * 8`
  and stores one float32 per 8-byte slot (`0x0040c889`, `0x0040c893`,
  `0x0040c948`, `0x0040c94a`), and `FUN_0040c780` does the same
  (`0x0040c792`, `0x0040c79c`, `0x0040c7e4`).
  *The array contents are not extracted and are not claimed* — see the STOP
  note.

- [x] **constants/tables extracted mechanically.** The only constant in the
  body is the coordinate scale at `0x0041d258`. It is read from the PE by
  `fileOffsetFor`/`readDoubleLE` and cross-checked against the pinned constant
  table in `pipeline-evidence.json`; both say `65536.0`. Nothing is
  transcribed. There is no table. `negatives.immediateIntensityPushes = 0`
  records mechanically that mode 8 pushes no literal intensity, unlike mode 7's
  `PUSH 0xff`.

- [x] **arithmetic and operand order established.** Derived by abstract
  interpretation over every instruction in the body range (56 visited), not
  read off the call site — four of the five arguments arrive in `EAX` from
  separate `_ftol` calls and the fifth is assembled through the `EBP-0x18`
  spill slot. Result, compared against the expected forms and defended by the
  `=endpoints` sabotage mode:

  | cdecl arg | callee slot | expression |
  |---|---|---|
  | 1 `x1` | `EBP+0x8` | `trunc32(f32[(edge.i0 << 3) + projXY] * 65536.0)` |
  | 2 `y1` | `EBP+0xc` | `trunc32(f32[(edge.i0 << 3) + projXY + 0x4] * 65536.0)` |
  | 3 `x2` | `EBP+0x10` | `trunc32(f32[(edge.i1 << 3) + projXY] * 65536.0)` |
  | 4 `y2` | `EBP+0x14` | `trunc32(f32[(edge.i1 << 3) + projXY + 0x4] * 65536.0)` |
  | 5 pair | `EBP+0x18` | `((trunc32(f32[(edge.i1 << 3) + vertexIntensity]) << 8) \| trunc32(f32[(edge.i0 << 3) + vertexIntensity]))` |

  `edge.i0` is the element's first `uint32` (`0x0040b732`) and `edge.i1` its
  second (`0x0040b734`). Endpoint 1 of the line is `edge.i0` in *all three*
  places — `x1`/`y1`, and `AL` of the pair. Evaluation order is
  intensity(i1), intensity(i0), y2, x2, y1, x1; pushes are argument 5 first,
  argument 1 last, so the cdecl frame comes out in signature order.

  The two intensity operands go straight from `FLD float` into `_ftol` with
  **no** `FMUL`. The body contains exactly four `FMUL double ptr
  [0x0041d258]`, counted mechanically, which is what the `=intensity`
  sabotage mode flips.

- [x] **rounding, truncation and overflow established** over the stated
  domain. The `FLD float ptr` loads are the only float32 rounding boundaries;
  `65536.0` is exactly representable, so the product introduces none and
  `trunc32(fround(v) * 65536)` is exact. Every conversion goes through the
  imported MSVCRT `_ftol` thunk at `0x00407036` (pinned in
  `pipeline-evidence.json` as truncation toward zero into `EDX:EAX`); the low
  32 bits are used. The pack is a **32-bit `SHL`/`OR`, unmasked and unclamped**
  (`0x0040b755`, `0x0040b76f`), and `FUN_00413d11` consumes only `AX` —
  `OR AX,AX` at `0x00413d25`, `MOVZX EDX,AH` at `0x00413d2e`, `MOVZX EAX,AL` at
  `0x00413d3a`. An intensity of 300 therefore contributes `AL=0x2c` and carries
  `0x01` into `AH` rather than saturating; a negative one fills both bytes.
  The `=mask` sabotage mode exists to stop that being "tidied up". `_ftol` for
  NaN, infinity and operands outside signed 64-bit is deliberately excluded.

- [x] **state and boundary behavior established.** `elementCount <= 0`
  (`TEST EDX,EDX` / `JLE 0x0040bd01`, `0x0040b714`/`0x0040b71c`) returns
  without touching any array. Otherwise the loop runs exactly `elementCount`
  times in stored order, the cursor at `EBP+0x8` advancing 8 bytes per element
  (`0x0040b7a8`) and the counter at `EBP-0x10` decrementing (`0x0040b7af`).
  Derived negatives, counted over the body range rather than argued from a
  listing: `otherCalls = 0` (**no `FUN_0040b23b` pre-pass**, unlike modes 4, 5
  and 6), `readsOfMeshVisibility = 0` (**no `mesh+0x4c` test, so no
  per-element visibility or backface rejection**), `lineCalls = 1` (exactly one
  line per element, unconditionally). All rejection is the primitive's: the
  zero-pair early-out and the parametric clip, both `PROVEN` under
  `zilog.line-primitive`. `mesh+0x48` is dereferenced unconditionally, so a
  non-null, vertex-length intensity array is a **precondition this body does not
  check**. The two routines that can establish it each have exactly one call
  site in the image, derived rather than attributed: `FUN_0040c877` at
  `0x004038bf` (inside section 08) and `FUN_0040c780` at `0x004045ba` (inside
  section 11). That either acts on the same mesh object later dispatched is
  *not* derived here — the mesh pointers travel through root-frame slots.

Evidence record(s):
`zilog.mode8` — `productions/zilog/work/evidence/claims/mode8.json`,
producing `productions/zilog/work/re/mode8-evidence.json` via
`productions/zilog/work/re/extract-mode8-evidence.mjs`.
Depends on `zilog.line-primitive`.

STOP reason, if any:
None for the body. Every box above is checked and the record is `PROVEN`.

The boundaries of what it proves, which are *not* stop conditions for this unit
but *are* stop conditions for anything built on top of it:

- This is a **pure-function** claim over the four mesh arrays. The values in
  them are not extracted. In particular nothing here establishes whether
  `mesh+0x48` ever holds a value outside `0..255` in the running show, which is
  the only thing that makes the unmasked pack observable. Implementing the pack
  bit-exactly makes the question moot; concluding "the values are small, so
  clamp" would not be supported. `unresolved[0]` names the runtime dump.
- The projection `FUN_0040b148` that fills `mesh+0x44` and the transform
  `FUN_0040ab71` that precedes it are separate units and remain **U**.
- Which mesh object reaches each dispatch, and its element count, is not
  derived; both pointers arrive through root-frame slots. `PIPELINE.md` reads
  section 11's as `FUN_0040cad8(20, 20, 50)` built at `0x00404576`, but that is
  analysis, not an extractor result, and the implementer may not rely on it.
- No fidelity claim. Mode 8 renders nothing on its own; a section that adopts
  it must measure its own floor after the port renders.
