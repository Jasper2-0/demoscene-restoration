# Section 03 generated-mesh proof obligation

Behavior:
`FUN_0040cc9c(26,5,800.0f)` constructs the mesh later rendered in mode 7.

Required facts:

- [x] producing function/site identified: caller `0x0040210c`, constructor
  `0x0040cc9c–0x0040cde2`.
- [ ] actual inputs and returned owned arrays extracted from a deterministic
  production-runtime probe.
- [x] allocation sizes, object offsets, counts, and edge topology established
  from the instruction stream.
- [x] typed constants and the x87 vertex formula identified mechanically.
- [ ] every stored vertex float extracted from the production runtime; JS
  `Math.sin`/`Math.cos` is not accepted as an x87 oracle.
- [ ] exact returned object identities, null fields, and array lengths verified
  against the runtime dump.
- [ ] boundary behavior outside the actual `(26,5,800.0f)` call established or
  explicitly excluded from the claim.

Evidence record(s):
Pending a successful deterministic runtime dump and extractor.

STOP reason, if any:
Do not implement the constructor from the decompiler or from JavaScript
trigonometry. Until the runtime probe closes the unchecked facts, the next work
is the probe, not generated-mesh code or Section 03 integration.
