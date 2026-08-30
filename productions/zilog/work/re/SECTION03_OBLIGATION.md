# Section 03 proof obligation

Behavior:

Reproduce Section 03 for tracker orders `[14,19)`, from the `spot.gfx`
background through the framebuffer passed to `FUN_00401160`.

Required facts:

- [x] Producing root window and direct call sites identified
  (`0x004020e9-0x004025ae`).
- [ ] Actual inputs extracted: the three mesh objects, their mutable arrays,
  the point table, image records, clock roles, sync cue, and frame step.
- [ ] Constants and generated data extracted mechanically, including the exact
  result of `FUN_0040cc9c(26,5,800.0)`.
- [ ] Arithmetic and operand order established for `FUN_0040bec7`,
  `FUN_0040c2a6`, the direct `FUN_0041479c` call, render mode 7, the four line
  argument producers, `FUN_0040c40c`, and `FUN_0040c14f`.
- [ ] Rounding, truncation, overflow, fixed-point units, clipping, and lookup
  semantics established for every invoked primitive.
- [ ] State and boundary behavior established: section-base capture, mesh
  mutation/reset rules, cue 1, the mask threshold, and the order-18 exit.

Evidence record(s):

- `zilog.section03.root` covers only the mechanically extracted root
  schedule, initialized renderer state, scalar drivers, direct pass order,
  framebuffer route, and unresolved-dependency inventory. It does not prove
  the behavior of any called geometry or raster routine.

STOP reason, if any:

The generated mesh, monochrome sprite, sphere passes, face passes, triangle
rasterizers, four dynamic line endpoints, and frame-to-frame mutation rules
remain unresolved. No Section 03 renderer or inspector schedule entry may be
added until the records proving its invoked behavior exist. Investigator
patches may add extractors, probes, dumps, annotations, and evidence records;
they must not implement the effect.
