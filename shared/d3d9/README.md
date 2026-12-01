# shared/d3d9 — Direct3D 9 on WebGL2, for Noir3D productions

`bytecode.js` parses compiled vs_1_1 / ps_2_0 shader bytecode and translates it
instruction for instruction to GLSL ES 3.00; `device.js` is the slice of the
IDirect3DDevice9 interface the Noir3D engine is observed to call — render and sampler
state, constants by register, streams and declarations, render targets, clears — with
the conventions that change pixels (half-pixel offset, top-row-first targets, clip z,
winding, BGRA vertex colours, `invariant gl_Position` for multi-pass equal-depth).

It is not a general Direct3D 9: only what the oracle recordings exercise. Unimplemented
state warns (`device.warnings`) or throws.

**Consumers** (vendored by `tools/sync-shared-runtime.mjs`; edit here, then re-sync):

| production | engine | vendored at |
|---|---|---|
| wunderbar | Noir 3D, Aug 2005 | `productions/wunderbar/web/js/d3d/` |
| push-the-tempo | Noir 3D 1.0, Jul 2004 | `productions/push-the-tempo/web/js/d3d/` |

**Second consumer (2026-11-29):** push-the-tempo's 34 recorded frames (each frame's own back
buffer, read back before Present) replay through this layer within 2.6 levels mean (its
replay-all states the measured floors). It needed one change: accepting vs_2_0, which its
2004 engine compiles to.

**Evidence:** `work/evidence/claims/d3d9-layer.json` (repository level: it names every vendored copy; `tools/write-repository-evidence.mjs`), previously `productions/wunderbar/work/evidence/claims/d3d-layer.json` (PROVEN by
`replay-all`: the original's own recorded calls replayed through this layer reproduce its
screenshots). It names the canonical files and both vendored copies, and cites both consumers' replay-all.
