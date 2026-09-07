# Mode 2/3 proof obligation (`FUN_0040b44b` body `0x0040ba99`)

Two obligations, because two different things could be meant by "implement
`drawMeshMode2`". The first is met. The second is not, and it is the one that
puts pixels on a canvas.

## A. The dispatcher body's contract

Behavior:
`FUN_0040b44b` mode 2 and mode 3 cull, depth-sort and, per surviving face,
build an 84-byte three-vertex block and call the triangle rasteriser
`FUN_0040db5c` with that block and the renderer state's texture pointer.

Required facts:

- [x] producing function/site identified: dispatch tests `0x0040b7ce`/`0x0040b7d1`
  (value 2) and `0x0040b7d7`/`0x0040b7da` (value 3), body `0x0040ba99–0x0040bbd4`,
  shared exit `0x0040bd01–0x0040bd05`.
- [x] actual input layout extracted: the body reads `mesh+0x1c` (face table,
  three int32 per face, stride 12), `mesh+0x28`/`mesh+0x2c` (the visible-face id
  list and its count, both rebuilt by `FUN_0040b364` on entry), `mesh+0x44`
  (projected screen XY, stride 8), `mesh+0x48` (planar UV, stride 8), and one of
  `mesh+0x10` / `mesh+0x14` (per-vertex attributes, three floats, stride 12).
  Renderer state supplies `+0x1c` (mode) and `+0x14` (texture).
- [x] constants/tables extracted mechanically: the addend at `0x0041d1c8` and
  the multiplier at `0x0041d360` are resolved by address against the PE constant
  table in `pipeline-evidence.json`, as is the depth-key multiplier at
  `0x0041d590`. No constant is transcribed.
- [x] arithmetic and operand order established: all 18 block stores are derived
  by abstract interpretation over the range, not read off the listing. Slot 0
  takes face index 0, slot 1 takes face index **2**, slot 2 takes face index
  **1**. Each slot is `[projX, projY, f32((attr0+addend)*multiplier),
  f32((attr1+addend)*multiplier), planarU, planarV]` at `+0x00…+0x14`, with
  `+0x18` left for the callee. Attribute component 2 is never read. The cdecl
  arguments are `(blockPointer, texture)` in that order, derived from the two
  pushes at `0x0040baf0` and `0x0040bbbd`.
- [x] rounding, truncation and overflow established: the addend and the
  multiplier are loaded once per face and stay on the x87 stack, so both the add
  and the multiply run at the process control word `0x027F` — PC = 53-bit
  double, MEASURED by `zilog.fpu.cw`, i.e. binary64 and **not** the extended
  significand this obligation used to claim — and the **only** rounding is the
  `FSTP float` into the block — exactly one f32 boundary per texture coordinate,
  at `0x0040bb25`, `0x0040bb2f`, `0x0040bb64`, `0x0040bb6e`, `0x0040bb9d`,
  `0x0040bbaa`. The four screen/planar coordinates are 32-bit copies that never
  enter the FPU. **This body performs no float-to-int conversion at all**; the
  only `_ftol` sites in the chain are in `FUN_0040b23b` (`0x0040b29b`) and
  `FUN_0040b364` (`0x0040b3ff`).
- [x] state and boundary behavior established: `mesh+0x2c <= 0` (`0x0040bad1`/
  `0x0040bad6`) draws nothing. The body rejects no individual face; rejection is
  upstream, in `FUN_0040b364`, which keeps a face only when the `FUN_0040b23b`
  signed area is strictly negative (`JGE` skip at `0x0040b3da`). The cursor
  advances one int32 per iteration and the loop runs exactly `mesh+0x2c` times
  in the sorted order. The x87 stack is balanced per face (two `FSTP ST0` at
  `0x0040bbbb`/`0x0040bbbe`).

Evidence record(s):
`zilog.mode23`, from `mode23-evidence.json`.

STOP reason, if any:
None for this scope — but this scope draws nothing. It authorizes building the
triangle list and its arguments, and nothing downstream of the call.

## B. Section 07 renders in mode 2

Behavior:
Section 07's first dispatch (`0x004036ec`, mode 2) puts the original's pixels on
the framebuffer.

Required facts:

- [x] producing function/site identified: `0x004036ec`, renderer state derived at
  ESP frame base `+0x20`, camera `(220.0, 100.0, 6.0, 140.0)`, mode written 2 at
  `0x0040342a`.
- [ ] actual inputs extracted. **UNCHECKED.** `k_1.mob`'s vertex, face, normal
  and planar-UV arrays are not dumped, and neither is the 256×256 32-bit texture
  the section builds at `0x004033b8–0x004033de` and stores into renderer state
  `+0x14` at `0x00403426`. Next probe: `dump-mode23.sh` cloned from
  `dump-section03-mesh.sh`, hooking `operator new` by (return VA, size) —
  `0x0040d40e`/0x54 for the mesh object, `0x0040b09f` for `mesh+0x10`,
  `0x0040c630` for `mesh+0x48`, `0x0040b382`/`0x0040b398` for the sort arrays —
  and dumping at the first presentation after order 31.
- [x] constants/tables extracted mechanically (for the parts that are claimed).
- [ ] arithmetic and operand order established. **UNCHECKED.** The rasteriser
  `FUN_0040db5c` (`0x0040db5c–0x0040dfa2`, 1095 bytes) and its callees
  `FUN_0040d591` (per-vertex outcode), `FUN_0040e81e` and `FUN_0040f66d` (the
  span writer), plus the interpolator globals at `0x0041f4a0`/`0x0041f4ac`, are
  not recovered. Next probe: a dedicated extractor on the model of
  `extract-line-primitive-evidence.mjs`, then a micro-oracle over `FUN_0040f66d`.
- [ ] rounding, truncation and overflow established. **UNCHECKED** — the
  rasteriser's 16.16 gradients (`FMUL double ptr [0x0041d258]` at `0x0040dbcc`)
  and its `_ftol` conversions are inside the unrecovered callee.
- [ ] state and boundary behavior established. **UNCHECKED** — clipping is the
  outcode test at `0x0040db97` and the degenerate-triangle reject at
  `0x0040dbb9`/`0x0040dbc2`, both in the unrecovered callee.
- [x] the mode flag's meaning established: `0x0040baa9` re-reads renderer state
  `+0x1c`; value 2 loads `mesh+0x10` at `0x0040babd`, anything else loads
  `mesh+0x14` at `0x0040bac2`, and nothing else in the body branches on it.
  `mesh+0x10` is the averaged vertex-normal array written by `FUN_0040b075`
  (`0x0040b0a0`); `mesh+0x14` is the rotated copy written by `FUN_0040ad6a`
  (`0x0040ae38`). So the value picks the environment-map normal set.

Evidence record(s):
None. `zilog.mode23` deliberately does not claim B.

STOP reason, if any:
**STOP.** Three boxes are open and all three sit behind one missing unit: the
textured-triangle primitive `FUN_0040db5c`. Nothing in `zilog.mode23` authorizes
writing a rasteriser, a clipper, a texture sampler, or any span arithmetic, and
a "plausible" affine texture mapper here would be invention. The next task is
the `FUN_0040db5c` extractor, not an implementation.

## Two facts that belong to section 07, not here

Mode 2 also changes two routines the section calls *before* the dispatch, and
they must not be folded into this unit:

- `FUN_0040ab71` at `0x0040ac28`: modes 0 and 2 read `[submesh+0x8]` as the
  transform SOURCE, i.e. source == destination, so the transform **accumulates**
  frame to frame. Section 06's 0.435 was traced to exactly this aliasing.
- `FUN_0040af6b` at `0x0040afa0`: modes 0 and 2 compute face normals from
  `[mesh+0x8]` (transformed) rather than `[mesh+0x4]` (source), which is what
  makes the environment map track the camera.

## Mode 3

No dispatch site in the image writes 3 into renderer state `+0x1c`. Seventeen of
the eighteen sites are pinned by `render-modes.json`; the eighteenth
(`0x0040292d`, section 04) is derived here as **0** by locating its renderer-state
frame by its four float32 camera immediates and resolving the zeroed `EAX` the
store goes through — the same derivation reproduces section 07's pinned 2 as its
control. Mode 3 is therefore unexecuted code. The `mesh+0x14` selection is still
proven; what is not available is any frame that could contradict a wrong
implementation of it.
