# Zilog section sweep — 2026-09-20

**Section 03 is missing its reflective mesh A (`3d/b2.mob`).** Its generated
rings, spherical point cloud, background, glow and cross do render. The original
and port comparisons make the missing solid geometry visible at the same
recorded clocks. The asset is available and decodes; its face passes are absent
from the renderer.

Only Sections **01, 02, 03 and 06** currently have active browser renderers.
Sections **04, 05 and 07–11** hold the previous canvas during live playback and
are absent from the ordinary inspector schedule. Recovered helpers for those
sections do not amount to a rendered section.

- [All eleven sections: original / port](runtime/section-sweep-20260920/all-sections.png)
- [Section 03: worst, median and best sampled frames](runtime/section-sweep-20260920/section-03-comparison.png)
- [Machine-readable measurements and input hashes](runtime/section-sweep-20260920/report.json)
- [Evidence record](../evidence/claims/section-sweep-20260920.json)

## Coverage and measurements

These are **OBSERVED** frame comparisons, not new authenticity claims. The audit
reads 418 native framebuffer samples across all eleven section windows and
renders 163 browser comparisons for the four available renderers. Scores are
the median fraction of exactly matching RGB pixels over qualifying lit frames;
they do not certify that every pass is present.

| Section | Browser XM time (seconds) | Native frames / scored frames | Median identical | Current state |
|---|---:|---:|---:|---|
| 01 | 0.000–17.245 | 60 / 40 | 99.68% | Close on cue-0 frames; sampled replay cannot establish persistent blur state |
| 02 | 17.245–48.305 | 44 / 44 | 99.15% | Close in the median; residual differences remain |
| 03 | 48.305–67.290 | 26 / 26 | 86.18% | Mesh A and cue-1 picture overlay absent |
| 04 | 67.290–81.100 | 19 / — | — | No active section renderer |
| 05 | 81.100–94.905 | 20 / — | — | No active section renderer |
| 06 | 94.905–108.710 | 33 / 33 | 96.92% | Deformer and exit camera present; intensity accumulator unwired |
| 07 | 108.710–122.520 | 20 / — | — | No active section renderer |
| 08 | 122.520–143.225 | 29 / — | — | No active section renderer |
| 09 | 143.225–170.840 | 40 / — | — | No active section renderer |
| 10 | 170.840–177.745 | 23 / — | — | No active section renderer |
| 11 | 177.745–208.810* | 104 / — | — | No active section renderer |

*Times are observations from the browser XM player at 5 ms resolution, not native
section-entry timestamps. The final boundary is the first browser XM wrap to
order 1; native terminal order 60 was not observed in this timing probe.*

The overview labels show the score of the displayed frame, not the section
median. Missing-renderer panels are explicitly labelled and contain no invented
port image or pixel score. Their native pictures show what remains to restore.

Section 01's other eight lit samples are retained in the JSON, but excluded from
its cue-0 summary: the persistent horizontal blur depends on every rendered
frame, which these sampled fixtures do not record. Section 02's worst sample
is 76.78% identical (order 7, row 32), so its strong median should not be read as
complete verification; this audit does not establish that residual's mechanism.
Section 06's worst aligned sample is 95.40% identical. Its outgoing order-27
frame is excluded here by the recorded section base, leaving 33 comparisons
instead of the existing fidelity gate's 34; the median is unchanged.

## Section 03 diagnosis

The native evidence establishes the identities and call order before the port
comparison is considered:

1. `zilog.assets.slots` mechanically identifies `3d/b2.mob` as mesh A,
   `3d/sph1024.mob` as mesh B, `textures/max_t2.gfx` as mesh A's texture, and
   `smalpics/jp09.gfx` as the cue-1 overlay.
2. `zilog.section03.root` establishes the two mesh-A face-call sites,
   `FUN_0040c2a6` and `FUN_0040c40c`, within the native pass order. It does not
   establish those callees' arithmetic or rasterization.
3. The browser asset probe successfully decodes `b2.mob`: **1,763 points,
   3,406 faces and 5,108 edges**. These are recorded probe results, not manually
   transcribed disassembly constants.
4. `showSection03` loads `spot.gfx`, `mask2.gfx` and `sph1024.mob`, and supplies
   the generated ring mesh. It does not load or draw `b2.mob` or its texture.
   `renderSection03Native` explicitly documents the two missing face passes.

The port reports 130 drawn ring edges in every sampled Section 03 frame, with
407–487 point sprites across the two point-cloud halves. These counters confirm
which existing paths executed; they are not oracles for the missing face passes.

Across 26 lit frames, exact agreement ranges from **65.01% to 94.80%**, with
median **86.18%**. The worst frame, order 15 row 52, shows large reflective lobes
in the original where the port has only background, points and rings. Its cue
is zero, so the separately missing cue-1 picture cannot explain that absence.
The existing 85% median fidelity floor still passes this incomplete section.

The cue-1 `jp09.gfx` composite is a separate wiring gap: its primitive already
has `PROVEN` evidence under `zilog.overlay`. Recovering the mesh's face passes
remains the larger missing behavior.

## Why the ordinary sweep missed completeness

The ordinary two-second sweep sampled **38 frames across four sections** and
reported **zero issues above its thresholds**. Section 03 still had median
correlation 0.8554 and RMSE 40.24 against the reference video. That report neither
enumerates the seven absent sections nor checks whether every native pass is
implemented. Its zero-issue result is not a whole-production completeness test.

The new `all-sections-sweep.mjs` enumerates all entries in `ZILOG_SECTIONS`,
records the actual inspector schedule, and uses the native fixtures' own T/G/E
and cue when comparing available renderers. It fails if a registered renderer
lacks a clock adapter or a section lacks reference frames. The original
inspector sweep and this audit measure different things; their metrics are not
interchangeable.

## Next bounded recovery: Section 03 mesh A

Behavior: reproduce the missing mesh-A face passes in their proven root order.

Required facts:

- [x] Producing root and direct call sites identified (`zilog.section03.root`).
- [ ] Actual mutable mesh, normal, projected-coordinate and texture inputs
  extracted at both face-pass entries, in addition to the identified assets.
- [ ] All consumed constants and tables extracted mechanically.
- [ ] Arithmetic and operand order established for the normal producers and
  `FUN_0040c2a6` / `FUN_0040c40c`, through their raster callees.
- [ ] Rounding, truncation, overflow and clipping established.
- [ ] State, depth split, degenerate-face and boundary behavior established.

Evidence records: `zilog.section03.root`, `zilog.assets.slots`, and the
**OBSERVED** `zilog.section-sweep.20260920`. The sweep authorizes no effect code.

STOP reason: face-pass and normal-generation behavior is still unproven. The
next task is a deterministic native probe of `b2.mob` after deformation,
transformation and `FUN_0040af6b` / `FUN_0040b075`, plus both face-pass entry
arrays and emitted raster-call arguments. Capture matching inputs and outputs
at the visibly missing-mesh frames and at depth/clipping boundaries; establish
a state/value oracle before wiring any new mesh renderer.

## Reproduction

Requires the unpacked data pack, the five optional local oracle fixture sets
listed in `report.json`, ffmpeg and the repository browser harness.

```sh
node tools/inspect/sweep.mjs zilog --step=2 --tag=section-audit-20260920
node productions/zilog/work/verify/section03-fidelity-check.mjs
node productions/zilog/work/verify/all-sections-sweep.mjs
node productions/zilog/work/verify/make-section-sweep-sheets.mjs
node tools/evidence-check.mjs
```

The bundle pins source snapshots, producer scripts, fixture indices, individual
native frame hashes, browser RGB hashes and selected PNGs. Native fixture clocks
have six decimal places, so the measurements do not establish exact arithmetic
at unrecorded clock precision. This patch adds audit tools and evidence only;
it does not change the section renderers or promote an incomplete section.
