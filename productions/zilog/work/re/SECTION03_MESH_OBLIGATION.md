# Section 03 generated-mesh proof obligation

Behavior:
`FUN_0040cc9c(26,5,800.0f)` constructs the mesh later rendered in mode 7.

Required facts:

- [x] producing function/site identified: caller `0x0040210c`, constructor
      `0x0040cc9c–0x0040cde2`.
- [x] actual inputs and returned owned arrays extracted from a deterministic
      production-runtime probe (`dump-section03-mesh.sh`, run pinned in
      `runtime/section03-mesh/run.json` by executable, data and stub hash).
- [x] allocation sizes, object offsets, counts, and edge topology established
      from the instruction stream.
- [x] typed constants and the x87 vertex formula identified mechanically.
- [x] every stored vertex float extracted from the production runtime; JS
      `Math.sin`/`Math.cos` is not accepted as an x87 oracle.
- [x] exact returned object identities, null fields, and array lengths verified
      against the runtime dump (the nine layout words).
- [x] boundary behavior outside the actual `(26,5,800.0f)` call established or
      explicitly excluded from the claim — it is EXCLUDED. `radius/rings` is an
      FDIVR and the ring loop's exit is `<=`, so a caller with a radius that is
      not a multiple of the step would land differently; nothing here proves
      that case and no other call site exists in the image.

Evidence record(s):
`zilog.section03.mesh`, produced by `extract-section03-mesh-evidence.mjs` and
gated as `section03-mesh-evidence` + `section03-mesh-state`.

STOP reason, if any:
None for the constructor. The closed form in `web/js/section03-renderer.js` is
admissible ONLY because the gate re-measures it against the runtime dump on
every run: all 390 stored float32 values and all 260 edge indices are
bit-identical. If that ever stops holding — a different x87 control word, a
different host `Math.cos` — the gate fails and the port must ship the dumped
table instead of computing it.

This obligation covers construction only. The deformer `FUN_0040a298`, the
projection input ranges, and every Section 03 pass other than mode 7 remain
separate obligations.
