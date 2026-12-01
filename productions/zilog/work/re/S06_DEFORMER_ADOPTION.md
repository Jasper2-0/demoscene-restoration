# Section 06 deformer adoption obligation

Behavior:
Run `FUN_0040a6e5` on the model points before Section 06's mode-0 transform,
and apply the proven vertical exit camera to that regenerated geometry.

Required facts:
  [x] producing function/site identified: `0x0040a6e5`, called at `0x00403030`
      before `0x00403051`; `s06-accumulate` resolves the shared mesh argument.
  [x] actual inputs extracted: both `runtime/s06-deformer/` arms contain the
      source points and exact binary T for seven calls; the matching
      `s06-accumulate` arrays identify the transform input and output.
  [x] constants/tables extracted mechanically: the extractor reads all thirteen
      typed PE constants and generates `section06-deformer-data.js`; it retains
      the actual double below 0.007 instead of copying the rounded prose value.
  [x] arithmetic and operand order established: the extractor interprets the
      x87 stream, including the reflection's subtraction and each f32 store.
      Every interpreted instruction's bytes are checked against the PE.
  [x] rounding, truncation and overflow established within the scope below:
      the group index truncates toward zero; six scalars round to f32, X/Y do
      not, and all three outputs round to f32. The runtime control word is
      pinned by `zilog.fpu.cw`.
      The adoption test exposed a second caller boundary: all three transform
      angles cross FSTP float stores at `0x00402ffc`, `0x00403014`, and
      `0x0040302c`. The extractor now derives each five-instruction chain,
      resolves the stores to transform arguments, extracts their rates and
      scale, and matches all 21 captured angle words. Without these stores,
      the first transformed array differs in 41 components despite an exact
      deformer output.
  [x] state and boundary behavior established: every call regenerates the
      destination from the model; groups contain nine points and read their
      leader's z. The centerY gate uses E and its ramp uses G, independently
      of the T passed to the deformer. `zilog.s06.accumulate` owns that ramp.

Evidence record(s):
  `zilog.s06.deformer`, `zilog.s06.accumulate`, `zilog.section06.bounds`,
  `zilog.section01.pipeline`, `zilog.clock.t`, `zilog.fpu.cw`.

STOP reason, if any:
  None for the finite, complete nine-point groups in Section 06's cones3.mob.

Scope and exclusions:

- The port accepts finite float32 triples in complete groups of nine, with
  group indices representable as int32. Empty input produces empty output.
  Partial groups are refused: the executable walks a full final group even
  when count is not divisible by nine, but no padding contract is proven.
- JavaScript sine/cosine are measured against the recorded x87 results, not
  claimed bit-exact for arbitrary inputs. Compare the full output words at all
  seven binary clocks before any frame comparison.
- The renderer receives E and G explicitly. Inspection calls without them use
  the entry camera; no relation between T, G and E is invented by the renderer.
- The frame-intensity accumulator remains a separate, recorded omission.
  Frame agreement must be measured after adoption, with the actual recorded
  clocks, and cannot promote that omission or the remaining raster differences.

Verification:
`s06-deformer.test.mjs` compares the port's deformed and transformed arrays and
camera against the paired native dumps, then `section06-fidelity-check.mjs`
compares the rendered section against the original framebuffer. The test's
expected words come from the dumps, never from a second copy of the formula.
