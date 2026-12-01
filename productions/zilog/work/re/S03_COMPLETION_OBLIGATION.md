# Section 03 completion obligations

Written before implementation, following the 2026-09-20 sweep.

## Cue overlay wiring

Behavior: load the existing `smalpics/jp09.gfx` record and composite it into
Section 03's framebuffer on cue 1, after the near point-cloud pass and before
the mask threshold.

Required facts:

- [x] Producing function/site identified: `FUN_004106f2`, call `0x00402551`.
- [x] Actual input asset and framebuffer extracted by `zilog.assets.slots` and
  `zilog.overlay`; the sparse8 stream is directly usable without the unproven
  sparse32 loader conversion.
- [x] Constants/tables extracted mechanically by the existing overlay extractor.
- [x] Arithmetic and operand order established by `zilog.overlay`; order within
  this section established by `zilog.section03.root`.
- [x] Rounding, truncation and overflow established: the existing byte-saturating
  primitive needs no new numeric implementation.
- [x] State and boundary behavior established: cue equality, sparse terminator,
  framebuffer base and following mask are covered by those records.

Evidence records: `zilog.overlay`, `zilog.assets.slots`, `zilog.section03.root`.

STOP reason: none for this narrow wiring change. Capture a native before/after
overlay pair and verify the caller integration as well as the existing primitive.

## Mesh A and textured faces

Behavior: reproduce `b2.mob`'s normal production, two face passes and their
textured triangle rasterization, in the Section 03 root's established order.

Required facts:

- [x] Producing sites identified: `FUN_0040af6b`, `FUN_0040b075`,
  `FUN_0040c2a6`, `FUN_0040c40c`; the root and asset identities are proven.
- [ ] Actual mutable arrays, texture, renderer state and raster arguments
  extracted at their consuming sites.
- [ ] Constants, array layouts and lookup tables extracted mechanically.
- [ ] Arithmetic and operand order established through the raster callees.
- [ ] Rounding, truncation, overflow and clipping established.
- [ ] State and boundary behavior established, including depth split, adjacency
  traversal, degenerate triangles, clipped triangles and drawing order.

Evidence records: `zilog.section03.root`, `zilog.assets.slots`, and the scoped
face sorting/attribute helpers' records guide the investigation; none proves
the missing rasterizer.

STOP reason: unchecked mesh facts prohibit an effect implementation. First
intercept both normal producers, both face passes, their raster arguments, and
the framebuffers immediately before and after each pass in the pinned native
executable. Distinguish contained, clipped and degenerate triangles with direct
callee probes before adopting any pixel-writing code.
