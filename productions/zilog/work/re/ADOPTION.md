# Zilog recovery and Canvas adoption matrix

This file answers two different questions without conflating them:

1. **Recovered?** Has the behavior been derived from the Win32 instruction
   stream and recorded with addresses in `PIPELINE.md` or `FORMULAS.md`?
2. **Adopted?** Does the JavaScript execute that recovered behavior without a
   known semantic substitution?

`byte-confirmed` never means “the current Canvas picture looks plausible”.
`provisional` never supplies evidence for the recovery ledger. Reference-video
comparison may later add capture confirmation, but the capture is not yet
audio-aligned and therefore supplies no formula claims today.

## Whole-show pipeline

| Area | Recovered state | Canvas state |
|---|---|---|
| Initialization, assets, two 320×200 framebuffers, scratch allocations | byte-confirmed | asset loading adopted; native memory aliasing represented only where needed |
| Clock inputs and all eleven section boundaries | byte-confirmed | order/row, effect-row, sync-index and continuous XM clock adopted |
| Root pass order for sections 01–11 | byte-confirmed | section 01 is adopted; section 02 remains a provisional diagnostic; sections 03–11 are unimplemented |
| Internal formulas for every root/callee | incomplete by explicit debt | no unresolved routine may be promoted as native |
| Audio-aligned reference landmarks | unresolved | no matched-frame correctness claim |

The exact eleven-section schedule and pass ordering live in `PIPELINE.md`.
The exact recovered expressions live in `FORMULAS.md`; its final debt table is
the authoritative list of formulas still missing.

## Section 01

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| Three root clocks, angle drivers, rise/slide, camera centers | S1-01–S1-07 | adopted with separate `T`, `G`, and `E` inputs and micro-oracles |
| Mesh transform | S1-14 | adopted from the complete `FUN_0040ab71` expression; conventional Euler approximation removed |
| Projection | S1-08 | adopted and formula-tested |
| Visible-point limit | S1-09 | adopted |
| Mode-5 silhouette and mode-9 points | S1-15–S1-17 | adopted, including `_ftol`, zero crossing, fixed-point scaling, packed-colour inversion, and native blends |
| Cue-1 text placement and blitter | S1-18 | adopted and formula-tested |
| Vertical/horizontal box-filter formula | S1-10–S1-12 | adopted and formula-tested |
| Framebuffer routing and persistent horizontal span | S1-11–S1-13 | adopted; live state retains the span on other cue values |

The complete Section 01 frame pipeline is adopted. Capture comparison remains
a secondary review signal, not proof of the implementation formulas.

## Section 02

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| Reveal/particle/z/exit transitions | S2-01–S2-07 | threshold helpers adopted; complete root state sequencing remains diagnostic |
| Reveal threshold blend | S2-12 | adopted and formula-tested |
| 41×26×3 reveal grid | S2-G1 | **adopted** as `createSimulcraRevealGrid`, with the asymmetric f32/x87 boundaries (`sx` rounded while `sy` stays extended; `rowSin` rounded while `rowCos` stays extended) and the 64-bit truncation. Measured against the provisional generator it replaced: **≤3 units out of 2²⁴, and no pixel changes** |
| 40×25-cell fixed-point warp | S2-W | adopted as an isolated helper, including int32 wrap, z interpolation and all three inversion branches; the diagnostic still feeds provisional G1 u/v values, so this does not adopt the reveal frame |
| Particle root driver | S2-P | **adopted**. Two defects were in the horizontal coordinate: the cosine took `theta - 0.01*T` where the stream takes `P - 0.01*T` (the ring seed, not the angle), and the radial-squared term carried an extra `*T`. Orders 5–9 went 64.84 % → **99.15 %** identical, r 0.9685 → **1.0000** |
| Point-sprite fully-contained core | S2-P | **adopted** — the rasterizer is `drawNativePointSprite` (S2-PC row) and the driver feeding it is now native too |
| Point-sprite clipped path | S2-PC | **adopted** as `drawNativePointSprite` (`FUN_00414ec2`), with micro-oracle tests for the three edge behaviours a clamped-rectangle port lacks. Frame-neutral by construction: for a CONTAINED sprite it agrees with the routine it replaced, so only clipped sprites differ |
| 41×26×3 inversion grid | S2-G2 | **adopted** as `createSimulcraInversionGrid`, including the first-column `D` selector and the mixed C0/C1 fields |
| Order > 9 warped framebuffer inversion | S2-05, S2-06, S2-08–S2-11 | **adopted**. Orders 10+ went from r **−0.5027** (anti-correlated: the port showed uninverted the frame the original inverts) to **+0.8523** |
| `mask5.gfx` exit threshold | S2-07, S2-12 | adopted |

**Section 02 measured, split at order 10** (`section02-probe.mjs`, 44 lit frames
against the original's own framebuffer):

| | orders 5–9 | orders 10+ |
|---|---:|---:|
| identical | 64.84 % | 7.18 % |
| r | 0.9685 | 0.8523 |
| r before the inversion pass | — | **−0.5027** |

The order-10 half was *anti-correlated* until the inversion pass landed. Its r
is now 0.85, while the identical fraction stays low because the reveal grid
S2-G1 feeding the warp is still provisional and the whole frame's base content
depends on it.

**Section 02 is now measured at 99.15 % identical against the executable's own
framebuffer**, above and below order 10 alike, and gated at a measured floor of
0.985 by `work/verify/section02-fidelity-check.mjs`. The sweep against the
reference capture reports **0 issues** at median r 0.9819.

Consequently, what remains is not structural —
**S2-G1 is the remaining blocker, and it is now the only one.**

## Section 01 measured against the original's own pixels — 2026-08-30

The first pixel-level evidence this production has ever had.
`work/verify/fidelity-report.mjs` drives the port to each instant in a 60-frame
golden set recorded by `work/oracle/record-frames.sh` and compares exact RGB
bytes. Frames are paired by the module position the ORACLE recorded, never by a
nominal step.

| set | frames | median identical | median r |
|---|---:|---:|---:|
| all sampled | 60 | 99.69 % | 0.9998 |
| at least 1 % lit | 48 | 99.66 % | 0.9998 |
| **lit, cue 0** | **40** | **99.68 %** | **0.9998** |
| lit, cue 1/2/3 | 8 | 64.42 % | 0.8367 |

Section 01 is very close to bit-exact against the executable's own framebuffer.
A blank frame matches a blank frame perfectly and means nothing, so the report
prints how much of each oracle frame is lit and the `lit` rows are the ones that
count.

**The cue 1/2/3 split is not a port defect, and finding that out is what the
instrument is for.** Every low-scoring frame carries a nonzero cue from
`other/synchros`; every `cue = 0` frame scores ~99.7 %.

* **Cue 1 was a missing argument in the REPORT.** It draws the Cupertino string
  (S1-18) and the port needs `cue` passed. Supplying it moved that frame from
  96.85 % to 99.83 %.
* **Cue 2 and 3 are frame-rate dependent and cannot be settled by a sampled
  comparison.** S1-11 makes the horizontal span persistent — cue 2 sets 50, cue
  3 subtracts `3*frameStep` per RENDERED FRAME, and S1-13 records that the saved
  span survives other cue values. Reconstructing it needs every frame the
  original drew, not the ones we sampled, and the original had no frame limiter
  (`ptc_update` ends in `Sleep(0)`), so there is no authentic rate to reproduce.
  These belong in `oracle.frameRateDependentWindows`, declared rather than
  quietly averaged into a median.

This is a REPORT, not a gate: it exits 0 whatever it finds, because no threshold
has been MEASURED yet. It becomes a CHECK when one has been.

## The section rebase is not implemented anywhere in the port

`FORMULAS.md` G-02 and G-05 separate two continuous clocks: `G = seconds *
18.551218804410908` is **absolute**, and `T = G - sectionBase` is
**section-local**. `extract-clock-sites.mjs` now gates that: the sampler ends
`FLD [0x0041e000] ; FMUL ST1 ; FSUB [0x0041f1f8] ; FSTP [0x0041f190]` at
`0x0040112e`, and `[0x0041f1f8]` is written at **nine** section transitions,
each time as the current `G`.

**The base is now MEASURED, not inferred.** The stub records all three time
bases into `frames.idx`, straight out of the demo:

| frame | ms | order | showRows | sectionBase | moduleSeconds x 18.5512 |
|---:|---:|---:|---:|---:|---:|
| 12 | 17017 | 5 | 315.686090 | 0.000000 | 315.686 |
| 13 | 18439 | 5 | 26.379833 | **315.686090** | 342.066 |
| 29 | 41142 | 12 | 447.548154 | 315.686090 | 763.234 |

Through section 01 the base is exactly zero, so `showRows` and
`moduleSeconds * 18.551218804410908` agree to the digit — which is precisely why
the port's absolute value scores 99.68 % there. At the section 01 -> 02
transition the base becomes the `showRows` of the frame that crossed it, and
everything after is offset by ~316 rows, about 17 seconds of show.

One caveat the measurement makes visible: the base is captured on the FIRST
FRAME of the new section, so its exact value is frame-rate dependent to within
one frame. That bounds how exactly any port can reproduce it, and it is a much
smaller error than the whole-section one being fixed.

**The base cannot be computed from the header, and the reason is a truncation.**
Two earlier revisions of this file got this wrong — first "the module changes
tempo to bpm 141", then "the port replays 5.7 % slow". Neither is true. The
module never changes tempo (no effect-F in orders 0-13) and the port's position
replay matches real time to 21 ms at the section boundary.

What is true: **MiniFMOD's millisecond counter advances by `trunc(2500/bpm)` =
17 ms per tick** where a true tick is 17.9856 ms, so it runs 5.3 % slow against
wall time — verified exactly, 39 ticks reported as 663 ms and 78 as 1326.
`FUN_004010a0` builds `moduleSeconds` and hence `showRows` from that counter, so
the original's animation clock inherits the truncation. See `NOTES.md`.

**The former 5.3 % browser-clock defect is resolved.** `audio.js` advances a
timing-only `XmPlayer` to elapsed `AudioContext` sample frames, then derives
`animationRow` from its `trunc(2500/bpm)` counter. The audible twin runs in an
`AudioWorkletProcessor`, so its render-ahead state is not exposed to visuals.
This is separate from the still-unresolved section base.

**And the base is not a constant of the artifact either.** Two oracle runs of
the same executable, differing only in rendering cadence:

| step | measured section-02 base |
|---:|---:|
| 1500 ms | 315.686090 |
| 700 ms | 307.263837 |

8.422 rows apart — 0.454 s of show. The base is captured on whichever frame
first crosses the boundary, so it is a function of the cadence, and the original
had no frame limiter (`ptc_update` ends in `Sleep(0)`). There is therefore no
single authentic value to port.

What this means for adopting Section 02, stated plainly rather than averaged
away: **T carries an irreducible uncertainty of up to one frame-step**, and
every S2 formula that consumes T inherits it. The original was machine-dependent
here in 1999 too. A port can be correct in form — subtract a base captured the
same way — without being reproducible to the row, and any Section 02 fidelity
threshold has to be set with that in mind rather than against a golden set
recorded at one arbitrary cadence.

The narrow, checkable version of the claim survives: through section 01 the base
is exactly zero, and the port's absolute value is right there.

**The live player still has no `sectionBase`.** `audio.js` exposes one global
`animationRow` derived from the MiniFMOD-style tick counter — that is `G` — and
`main.js` passes it as *both* arguments: `showOpening(cue.effectRow,
{ animationRow, globalRow: animationRow, … })`, and `showSimulcra` derives a
single `animationRow` that feeds both the G-role thresholds (S2-01…S2-07) and
the T-role particle time (S2-P's `130*T`, `0.013*T`).

**Measured, the defect is much narrower than that reading suggested.**
`section02-probe.mjs` renders every Section 02 golden frame twice — once fed `G`,
once fed the `T` the oracle recorded — and compares against the original:

| clock fed to the port | median identical | median r |
|---|---:|---:|
| **G (absolute)** | **64.90 %** | **0.9707** |
| T (section-local) | 0.04 % | 0.0000 |

So the port is already feeding the **right** clock for the effects that dominate
the picture. S2-01…S2-07 map `clampMap(G, 303, 848, …)` on an absolute scale, and
a section-local `T` puts them out of range and collapses the frame entirely. An
earlier revision of this file claimed Section 02 was "wrong from Section 02
onward by the whole accumulated show time"; that was inferred from reading and
the instrument refuted it.

What survives is the narrow claim: the conflation is wrong **only for the T-role
consumer, S2-P**, which is unadopted anyway. It must be separated before S2-P or
S2-PC land, and not before.

**Section 02 baseline: 64.90 % identical, r 0.9707** with the provisional
renderer — the number the S2 adoptions have to improve on.

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| Section-local clock `T = G - sectionBase` | G-05, gated by `clock-sites` | **not implemented**; the port passes `G` for both roles. Correct for the G-role thresholds (measured), wrong only for S2-P |

## Sections 03–11

Their root call order, branches, assets and presentation points are mapped in
`PIPELINE.md`. Section 03 additionally has a `PROVEN` root-only contract for its
normalized renderer states, scalar drivers, pass order, line-call structure and
A routing. It deliberately does not identify the loaded asset slots or prove
the called geometry/raster behavior. Those internals, later grids,
callee-local buffer semantics and raster primitives remain explicit adoption
blockers. Sections 03–05 and 07–11 have no Canvas effect implementation.

## Verification contract

- `extract-pipeline-evidence.mjs --check` verifies that pinned call sites,
  function bodies, x87 sites, constants and the `_ftol` import still match the
  executable/disassembly inputs.
- `extract-section02-warp-evidence.mjs --check` verifies the executable-derived
  41×26×3 layout, fixed-point recurrences, inversion branches, lookup formula
  and Section 02 A/B routing used by the adopted warp helper.
- `extract-clock-sites.mjs --check` verifies the clock chain: one live clock
  (`waveOutGetPosition`), `GetTickCount` dead by reference count, and the
  section rebase with its nine transition writers.
- `extract-ddraw-callsites.mjs --check` verifies every DirectDraw vtable slot
  the demo dispatches and the argument width measured at each call site.
- `injection-check.sh` (slow) verifies that our own code can run inside the
  process before `main`.
- `extract-section02-sprite-clip-evidence.mjs --check` verifies the clipped
  point-sprite contract: the four asymmetric rejection tests, the four
  clipped-edge recurrences and their point-table biases, the post-clip column
  floor and row clamp, the seven self-modified operand slots, and the four
  inert sites. It pins recovery only — nothing in the Canvas executes it yet.
- `formats.test.mjs` tests recovered container, image, font, sync, threshold,
  projection and box-filter behavior.
- `shell-boot.mjs` is a browser/asset/XM smoke test. It exercises provisional
  visual diagnostics but deliberately makes no pixel-correctness assertion
  about them.
- The SHA-256 assertion for decoded `simulcra.gfx` is an asset-decoder oracle,
  not an effect-frame oracle.

No provisional visual frame hash belongs in a correctness gate. A visual
behavior moves to `adopted` only after its complete formula/raster dependency
chain has evidence and focused tests.
