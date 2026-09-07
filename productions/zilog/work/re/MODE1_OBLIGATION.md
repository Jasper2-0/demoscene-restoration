# Mesh dispatcher mode-1 proof obligation

Behavior:
Body `0x0040bbd9–0x0040bd05` of `FUN_0040b44b`, the branch reached by mode
values **0 and 1**, called by Section 05 at `0x00402ccb`. It culls, sorts and
then, per visible face, builds three 20-byte vertex records and hands their base
plus `[descriptor+0x14]` to a rasteriser.

This obligation covers **argument production and rejection inside that body**.
It does NOT cover the rasteriser it feeds.

## Required facts

- [x] **producing function/site identified.** Body `0x0040bbd9–0x0040bd05`
      (301 bytes). Reached from `0x0040b7bf` (`TEST EAX,EAX / JZ`, mode 0) and
      `0x0040b7c8` (`CMP EAX,1 / JZ`, mode 1), with the mode read once at
      `0x0040b457` from `[descriptor+0x1c]` and re-read inside the body at
      `0x0040bbe9` to separate the two. Callees, all resolved from the CALL
      displacements and named by their own disassembly headers: `FUN_0040b23b`
      (`0x0040bbdb`, arity 1), `FUN_0040b364` (`0x0040bbe2`, arity 1),
      `FUN_0040d5dc` (`0x0040bcc6`, arity 2) and `0x0040dfa3` (`0x0040bcde`,
      arity 0 — a one-byte `C3`).
- [x] **actual inputs extracted.** `dump-mode1.sh` patched the two CALL rel32s
      that bracket the body and captured, for one frame of Section 05
      (order 23, row 8, fmodMs 77148, presented frame 204), the six arrays the
      body reads and every record it produced: 2233 vertices, 4472 faces, 1802
      visible faces, 1802 rasteriser calls. Committed under
      `runtime/mode1/`, pinned by executable, data, stub-source, stub-DLL and
      Wine-image hash in `runtime/mode1/run.json`.
- [x] **constants/tables extracted mechanically.** The only two constants in the
      body are the loop-invariant x87 pair, read from the PE by the extractor:
      `0x0041d1c8 = 1.0f` and `0x0041d360 = 127.0f`. No table is transcribed;
      the record layout, the fill order and the argument tuple are derived by
      abstract interpretation of the range, not read off the listing.
- [x] **arithmetic and operand order established.** `FADD ST0,ST2` and
      `FMUL ST0,ST1` are the only arithmetic, and both are symmetric — there is
      **no asymmetric x87 op in this body**, so the FDIVR/FSUBR/FPATAN trap does
      not apply here. The two constants are loaded once at `0x0040bc1c` /
      `0x0040bc22`, live in ST1/ST2 for the whole loop, are dropped before each
      call (`0x0040bcc1`, `0x0040bcc4`) and reloaded after it (`0x0040bce3`).
      The x87 stack is empty at every exit, on all four interpreted paths.
- [x] **rounding, truncation and overflow established.** Exactly two f32
      roundings per vertex, both `FSTP dword`: the record's `+0x8` and `+0xc`.
      The sum `n + 1.0` is **not** rounded — it stays in the register. Fields
      `+0x0` and `+0x4` are `MOV dword`, i.e. bit copies of the projected point,
      with no arithmetic and no conversion. There is **no integer conversion in
      this body at all**; the `ftol` sites the x87 audit attributes to
      `FUN_0040b44b` belong to other branches.
- [x] **state and boundary behavior established.** Three rejections:
      `[mesh+0x2c] <= 0` exits without drawing (`0x0040bc11`/`0x0040bc16`); a
      submode other than 0 or 1 builds every record and issues **no call**
      (`0x0040bcd1`); submode 1 calls `0x0040dfa3`, which is a lone `RET`, so it
      also draws nothing. The loop runs exactly once per entry in the sorted
      visible list and the runtime dump confirms one rasteriser call per visible
      face (1802 = 1802).

## Cross-checks that were not assumed

- The 20-byte stride is confirmed **by the callee**, which addresses its second
  and third vertex as `[arg+0x14]` and `[arg+0x28]` (`0x0040d5e9`,
  `0x0040d5ec`).
- Field roles 0 and 1 are confirmed by `FUN_0040d591`, which clips on `[rec]`
  and `[rec+0x4]` (`0x0040d5b9`, `0x0040d597`).
- `+0x10` is not written by this body; the callee writes it (`0x0040d5f5`,
  `0x0040d5fe`, `0x0040d606`), which is why the oracle dumps 16 of each
  record's 20 bytes and not all 20.
- The closed form is **re-measured**, not argued: 21,624 of 21,624 f32 fields
  match the runtime dump bit-for-bit. The two rival readings are refuted by the
  same dump — natural face order `i0,i1,i2` misses 14,416 fields, object-space
  normals miss 10,812.

## Evidence record(s)

`zilog.mode1` — `productions/zilog/work/evidence/claims/mode1.json`, produced by
`extract-mode1-evidence.mjs` (`--check`) and `dump-mode1.sh`.

`dependsOn: ["zilog.mode23"]`, and only that. `zilog.mode23` is where the two
routines this body calls before its loop — `FUN_0040b23b`'s per-face signed area
and `FUN_0040b364`'s cull, depth key and quicksort — are recovered.
It deliberately does **not** depend on `zilog.line-primitive`: mode 1 draws no
lines, calls neither `FUN_00413d11` nor `FUN_00413fdb`, and listing a dependency
this body does not have would make the record read as broader than it is.

## STOP reason

**STOP for implementation of the drawn result. Not for the argument production.**

Every required-fact box above is checked, so an implementer may write the
argument producer — the cull/sort call order, the record layout, the fill order,
the two formulas, the f32 boundaries, the rejections. That is what this record
authorizes.

It does **not** authorize drawing anything, because the routine that turns a
record into pixels is unrecovered:

- `FUN_0040d5dc` (`0x0040d5dc–0x0040d86e`, 659 bytes) and its span filler
  `FUN_0040eeac` are `UNKNOWN`. Until they are recovered, the pair at `+0x8` and
  `+0xc` is a measured f32 pair in `[0.0086, 253.996]` per vertex and nothing
  more. Calling it a texture coordinate is an inference from that range and from
  the 256x256 32-bit buffer Section 05 copies into `[descriptor+0x14]` at
  `0x00402b44`; it is not recovered.
- The dumped screen coordinates span 23.6 to 466.3, so a large fraction of the
  triangles cross the viewport edge. The clipping that decides what happens to
  them lives in the callee, not here.
- The **draw order** comes from `FUN_0040b364`'s depth sort through
  `FUN_0040b2bc`. That is recovered — by `zilog.mode23`, not here — and this
  record depends on it rather than re-deriving it. The quicksort is ascending
  and **not stable**, so equal keys must be ported literally.
  `mode1-visible.u32` (1802 distinct entries) is a ready-made oracle for
  reproducing the list.
- `[descriptor+0x20] = 0` is measured on **one** frame (order 23, row 8), not on
  every frame of Section 05. Statically it is written 0 at `0x00402b83` in the
  per-frame block, and nothing between there and `0x00402ccb` writes that slot,
  but `FUN_0040c615`, `FUN_0040af6b` and `FUN_0040ab71` all receive the
  descriptor first, so this stays `HYPOTHESIS` until the capture is repeated
  across orders 23–27.

## Independent corroboration

The mode-2/3 body at `0x0040ba99` was recovered separately as `zilog.mode23`,
by a different extractor over a different address range, and it lands on the
same two facts this one does: the constant pair `0x0041d1c8 = 1.0f` /
`0x0041d360 = 127.0f`, and the reversed fill order `i0, i2, i1`. It differs
exactly where the two bodies differ — 6 fields of 28 bytes into `FUN_0040db5c`
there, 4 fields of 20 bytes into `FUN_0040d5dc` here. `extract-mode1-evidence.mjs`
asserts both the agreement and the difference, so a future edit that quietly
collapses the two shapes fails.

`zilog.mode23` also records, as unresolved, that "the current IAT-only instrument
cannot see" the mode value at `FUN_0040b44b` entry and that reading it "needs a
code-patching probe". `dump-mode1.sh` is that probe: it patches the CALL rel32 at
`0x00402ccb`, refuses unless the displacement already resolves to `FUN_0040b44b`,
and records `[descriptor+0x1c]` and `[descriptor+0x20]` as measured values.

## A correction to `render-modes.json`

`render-modes.json` lists body `0x0040bbd9` as reached by mode value **1 only**.
Value **0** reaches it too: `extract-render-modes.mjs` walks the chain by
matching `CMP EAX,<imm>`, and value 0 is tested by `TEST EAX,EAX` at
`0x0040b7bd`. Its `modesNeverUsed: [0, 3]` is computed from the call-site
inventory, not from the chain, so the two facts happen to be consistent without
the table being right. Nothing in the production selects mode 0 among the
seventeen call sites whose mode resolves, and one call site (`0x0040292d`,
Section 04) does not resolve — so the `[mesh+0x10]` branch is dead code *as far
as the static call-site inventory goes*, which is a weaker statement than dead.
That file belongs to another unit and is left untouched; the edge is asserted
here instead, and a sabotage mode fails if `render-modes.json` ever starts
claiming value 0 for this body.
