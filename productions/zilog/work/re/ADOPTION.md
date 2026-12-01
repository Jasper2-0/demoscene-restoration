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
| Root pass order for sections 01–11 | byte-confirmed | section 01 is adopted; section 02 is adopted too — `section02-fidelity` measures a median 0.9915 identical over 44 lit frames against the original's own framebuffer and its floor is 0.985, so calling it a provisional diagnostic, as this row did, is stale; section 03 renders partially (median 0.8618 identical over 26 lit frames, `section03-fidelity` floor 0.85); section 06 renders with its deformer and exit camera adopted (median 0.9692 over 34 lit frames, `section06-fidelity` floor 0.96; frame-intensity decay remains unwired); sections 04, 05 and 07–11 are unimplemented |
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
| 41×26×3 reveal grid | S2-G1 | **adopted** as `createSimulcraRevealGrid`, with the asymmetric f32/x87 boundaries (`sx` rounded while `sy` stays in the register; `rowSin` rounded while `rowCos` stays in the register — a 53-bit double at CW `0x027f`, `zilog.fpu.cw`, not an extended value) and the 64-bit truncation. Measured against the provisional generator it replaced: **≤3 units out of 2²⁴, and no pixel changes** |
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

## The section rebase — how the port got it wrong, and what it does now

*(Section title as of the `zilog.clock.t` unit. It read "the section rebase is
not implemented anywhere in the port"; the paragraphs below are kept because
they are the measurements that made the case, and the outcome is at the end.)*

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

**The live player HAS a `sectionBase` as of the `zilog.clock.t` unit.** It used
not to: `audio.js` exposed one global `animationRow` derived from the
MiniFMOD-style tick counter — that is `G` — and `main.js` passed it as *both*
arguments: `showOpening(cue.effectRow, { animationRow, globalRow: animationRow,
… })`, and `showSimulcra` derived a single `animationRow` that fed both the
G-role thresholds (S2-01…S2-07) and the T-role particle time (S2-P's `130*T`,
`0.013*T`). `main.js` also captured a `section03Base`, on the FIRST frame of
section 03 — one frame late, and for that one section only.

`ZilogSectionClock` (`audio.js`) now reproduces the root's own mechanism:
nine writers over eleven sections (G-08), the base taken from the OUTGOING
section's last sample so `T` restarts one frame of `G` in rather than at zero
(G-09), and the role split fed section by section (G-10). See the row table at
the end of this section for what that changed and what it did not.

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

What survives is the narrow claim: the conflation is wrong for the **T-role
consumers**. That sentence used to end "only for S2-P"; the `zilog.clock.t`
extractor widened it. S2-G1 (`FUN_004161ab`, called at `0x401ce0`) and S2-G2
(`FUN_00416322`, called at `0x40200f`) read `T` from `[0x0041f190]` **inside the
callee**, so section 02's T-role set is three consumers, not one. The
measurement above is unaffected — it is about the G-role thresholds, and they
still take `G`.

**Section 02 baseline: 64.90 % identical, r 0.9707** with the provisional
renderer — the number the S2 adoptions have to improve on. Whether wiring `T`
moves it is a MEASUREMENT owed against a golden run, not something this row
asserts.

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| Section-local clock `T = G - sectionBase` | G-05, G-08, G-09, G-10; gated by `clock-sites`, `clock-T-evidence`, `clock-T-state` | **adopted** as `ZilogSectionClock` (`audio.js`), driven once per rendered frame from `main.js`. Replays the executable's own 300-frame recording to the printed precision, rebasing at 5/14/19/23/27/31/35/51 and not at 41/49 |
| The capture rule: base = the OUTGOING frame's `G` | G-09 | **adopted**. `sample()` returns the pre-rebase view and applies the rebase after it, so the crossing frame is rendered by the outgoing section at the old base and `T` restarts above zero. The previous `section03Base` was one frame late |
| `f32` boundary on the fifteen `clampMap` arguments | G-06 | **adopted** in all three `mapClamped` copies. MEASURED as frame-neutral, 2026-09-05: section 01 `99.68 %` / r `0.9998` over 40 cue-0 lit frames, section 02 `99.15 %` over 44, section 03 `86.18 %` over 26, section 06 `50.15 %` over 34 — every median identical to the pre-unit tree, and the synthetic-fixture digests in `clock-T.test.mjs` are byte-identical. No floor was moved. What it *did* expose: `clampMap`'s clamped endpoint is now the f32 constant, so `simulcraParticleAmount(424)` is `f32(9.66)` and not the double `9.66` the port used to return |
| `f32` boundary on the ramp's RESULT, at the CONSUMER | G-06, `clock-T-evidence.json` `roles.gRole.resultBoundary`; gated by `clock-T-evidence` (modes `census`, `store`, `residual`) and `clock-T-state` (mode `resultround`) | **adopted** at five of the six ported sites: `simulcraRevealThreshold` (`0x00401c33`), both `simulcraParticleAmount` branches (`0x00401c6c`, `0x00401ca4`), `simulcraZControl` (`0x00401ffc`) and `section03MaskThreshold` (`0x00402259`) now round their return, because each caller pops through `FSTP float`. **`simulcraExitThreshold` (`0x004020a2`) deliberately does NOT**: `0x004020a7` is `FST`, its stored copy at `[0x0041f174]` is never read anywhere in the image, and the only consumer is the `_ftol` at `0x004020ad`, handed the unrounded 53-bit double. The rounding is at the consumer and NOT inside `mapClamped`, which would corrupt that site and the four unported `FST` ones. MEASURED after the change, 2026-09-06: section 02 `99.15 %` over 44 lit frames and section 03 `86.18 %` over 26 — both medians unchanged, both floors untouched, and `clock-T.test.mjs`'s synthetic-fixture digests still byte-identical. What moved: `shell-boot`'s reveal threshold at `G = 320` is now `15.537614822387695` and not the double `15.537614678899082`, and `simulcraParticleAmount(545)` is `f32(9.66)` — the two lines of `formats.test.mjs` that contradicted each other now agree |
| Section 06 in the live loop | G-10, `zilog.s06.deformer`, `zilog.s06.accumulate` | **wired**: T drives the deformer and f32 camera angles; E gates the centerY exit and G drives its ramp. The inspector receives the same three clock roles. The separate frame-intensity accumulator remains unwired |
| Sections 04, 05, 07–11 | — | **not driven**. The clock samples them so that the rebase they carry is right for the next ported section, and nothing is drawn |

## Sections 03–11

Their root call order, branches, assets and presentation points are mapped in
`PIPELINE.md`.

**Section 03 renders partially.** It has `PROVEN` records for its root contract
(`zilog.section03.root`), the generated ring mesh (`zilog.section03.mesh`), the
mode-7 edge renderer (`zilog.section03.mode7`), the per-frame spherical deformer
(`zilog.mesh.deformer`), the two-half point cloud (`zilog.section03.point-cloud`),
the glow-and-cross overlay (`zilog.section03.overlay`) and the loader asset slots
(`zilog.assets.slots`). Measured against the executable's own framebuffer:
**median 0.8618 identical over 26 lit golden frames**, gated by
`section03-fidelity` at floor **0.85**. The floor guards a partial section — a
PASS means *no worse*, never *right* — because mesh A (`b2.mob`) with its face
passes `FUN_0040c2a6` / `FUN_0040c40c` and the cue-1 `jp09.gfx` overlay are still
absent from every frame.

**Section 06 now includes its native deformer and vertical exit camera.**
Measured on 2026-09-20 at **median 0.96921875 identical over the same 34 lit
frames**, up from **0.5015**. `section06-fidelity` now guards a **0.96** floor.
The full state oracle first matches **19,089 deformed words, 42 group scalars,
21 camera arguments, and 19,089 transformed words** exactly. It exposed missing
f32 stores on all three camera angles; those caller boundaries are now adopted.

This remains a partial section: the frame-intensity accumulator is unwired,
residual pixel differences remain, and the first recorded order-27 frame belongs
to the outgoing section. The golden clocks are printed to six decimals, whereas
the state oracle uses binary clocks. Per-frame results and golden hashes are in
`work/re/s06-fidelity-evidence.json`. The next useful measurement is the
native frame-intensity state and the raster output at matching binary clocks.

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| What the mode-0 transform consumes, and whether it accumulates | S6-01, S6-02 (`zilog.s06.accumulate`), `zilog.s06.deformer` | **adopted**: each frame deforms the pristine model, then transforms that output. All 19,089 transformed float32 words match the paired native dumps. No accumulation buffer is needed; the poison intervention remains the evidence for that distinction |
| `centerY = f32(100 - v*v)` and the provenance of `v` | S6-03, S6-04 (`zilog.s06.accumulate`) | **adopted** with E for the gate and G for the ramp, including the two unsaturated native exit-camera samples. Wired in playback, inspection and the native-frame comparison |

**Sections 04, 05 and 07–11 have no Canvas effect implementation.** Their
internals, later grids, callee-local buffer semantics and raster primitives
remain explicit adoption blockers. Section 04 now has two *implemented, not
wired* units — its field stage, `zilog.s04.field`, and the word table that stage
consumes, `zilog.s04.warp-table` — which does not change that sentence: nothing
calls either, no pixel they would produce has been compared against the
original's framebuffer, and no fidelity floor exists for the section.

### Mesh render-mode dispatcher (`FUN_0040b44b`)

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| Mode 5 silhouette, mode 9 point reveal | S1-15–S1-17 | **adopted**, section 01 |
| Mode 7 edge renderer | S3-M07 | **adopted** as `drawMeshMode7`, section 03 |
| Mode 6 silhouette gradient renderer | M6-01–M6-06 (`zilog.mode6`) | **implemented, not wired.** `meshMode6LineArguments` / `drawMeshMode6` in `software-renderer.js`, gated by `mode6-evidence` and `mode6-state`. No section calls it: section 04's submode 5 routes to the unrecovered `FUN_00414257`; sections 09 and 10 have an UNKNOWN submode; section 11 is proven to take the recovered branch but its three input arrays have producers outside the claim |
| Mode 8 gradient edge renderer | M8-01–M8-06 (`zilog.mode8`) | **implemented, not wired.** `meshMode8LineArguments` / `drawMeshMode8` in `software-renderer.js`, gated by `mode8-evidence` and `mode8-state`. No section calls it: the claim is a pure function of four mesh arrays, and the contents of all four, the projection `FUN_0040b148` that fills `mesh+0x44`, and which mesh object reaches either dispatch (sections 08 and 11) are all outside it |
| Mode 4 filled-triangle path | M4-01–M4-06 (`zilog.mode4`) | **implemented, not wired, and cannot draw.** `meshFaceAreas` / `meshCullAndDepthSort` / `meshDepthSortAscending` / `meshMode4VertexRecords` / `meshMode4RasterCalls` / `drawMeshMode4` in `software-renderer.js`, gated by `mode4-evidence` and `mode4-state`. The body ends at the raster call boundary and returns the call list: the three rasterizers `FUN_0040d86f` / `FUN_0040dfa4` / `FUN_0040d5dc` have no evidence record, what `state+0x14` points at is unproven, and which meshes have a non-NULL `mesh+0x48` is a caller fact. The one live call site (section 11, `0x00404760`) is measured to use `FUN_0040dfa4` with third argument 320, contradicting the decompiler's submode 0 |
| Modes 2 and 3, the textured-triangle path | M23-01–M23-06 (`zilog.mode23`) | **implemented, not wired, and cannot draw.** `meshMode23AttributeArray` / `meshMode23VertexBlock` / `meshMode23RasterCalls` / `drawMeshMode2` in `software-renderer.js`, gated by `mode23-evidence` and `mode23-state`. The two values share one body because the value only selects the attribute array (`mesh+0x10` for 2, `mesh+0x14` for anything else), so there is one implementation and mode 3 — which no dispatch site in the image reaches — is that switch and nothing more. **Adopted from `zilog.mode4` rather than reimplemented**: the two pre-passes are the same machine code at different call sites, so `meshFaceAreas` / `meshCullAndDepthSort` / `meshDepthSortAscending` are reused as-is (no `dependsOn` edge is declared, because `zilog.mode4` already declares one to `zilog.mode23` and the checker rejects cycles). The body ends at the raster call boundary and returns the call list: `FUN_0040db5c` (`0x0040db5c–0x0040dfa2`) and its callees `FUN_0040d591` / `FUN_0040e81e` / `FUN_0040f66d` have no evidence record, `k_1.mob`'s arrays and section 07's 256×256 texture are not extracted, and the mode-2 aliasing in `FUN_0040ab71` / `FUN_0040af6b` belongs to the section-07 root. Section 07 draws nothing until the rasteriser has its own obligation |
| Modes 1 and 0, the environment-parameter triangle path | M1-01–M1-06 (`zilog.mode1`) | **implemented, not wired, and cannot draw.** `meshMode1NormalArray` / `meshMode1VertexRecords` / `meshMode1RasterCalls` / `drawMeshMode1` in `software-renderer.js`, gated by `mode1-evidence` and `mode1-state`. Two values share one body for the same reason modes 2 and 3 do — the value only selects the normal array (`mesh+0x10` for 0, `mesh+0x14` for 1) — so there is one implementation, and mode 0, which no *resolved* dispatch site reaches (section 04's `0x0040292d` does not resolve, which is weaker than dead), is that switch and nothing more. **Adopted from `zilog.mode23` rather than reimplemented**: `meshFaceAreas` / `meshCullAndDepthSort` / `meshDepthSortAscending` are the same machine code at this body's own call sites and are reused as-is, and the `f32((n + 1.0) * 127.0)` double-modelling proof is adopted from the header above `mode23TextureCoordinate` and re-run against this body's function (`dependsOn: ["zilog.mode23"]`). The body ends at the raster call boundary and returns the call list: `FUN_0040d5dc` (`0x0040d5dc–0x0040d86e`) and its span filler `FUN_0040eeac` have no evidence record, `FUN_0040d591`'s clip rectangle is unrecovered while the dumped coordinates span 23.6 to 466.3 against 320×200, the normal generators `FUN_0040b075` / `FUN_0040ad6a` and the projection `FUN_0040b148` are outside the claim, and what the `+0x8`/`+0xc` pair indexes is **not named** — it is a measured f32 pair in `[0.0086, 253.996]`. Submode 1 calls the lone `RET` at `0x0040dfa3` and draws nothing; any other submode issues no call at all; `[descriptor+0x20] == 0` is measured on one frame and stays `HYPOTHESIS` for the rest of section 05. Section 05 draws nothing until the rasteriser has its own obligation |

A "not wired" primitive is deliberately not counted as adopted: the pixels it
would produce have never been compared against the original's own framebuffer,
and no fidelity floor has been measured for any section that calls it.

### Cue picture composite (`FUN_004106f2`)

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| The additive picture composite and its three call sites (section 03 cue 1, section 04 low cue bits, section 09 effect rows 2757–2760) | OV-01–OV-08 (`zilog.overlay`) | **implemented, not wired.** `drawNativeOverlay` / `overlayBodyOf` / `SECTION03_OVERLAY_ASSET` / `section03OverlayDraws` / `SECTION04_OVERLAY_ASSETS` / `section04OverlaySlotIndex` / `SECTION09_OVERLAY_ASSETS` / `section09OverlaySlotIndex` in `software-renderer.js`, gated by `overlay-evidence` and `overlay-state`. All four dispatch bodies are implemented, including the two dense ones no committed asset reaches. The 8-bit sparse body — the one section 03 and section 04 actually use — is measured against every one of the 17 committed `smalpics` sparse8 records: each decodes to exactly 64,000 pixels with zero trailing bytes, matching the extractor's independent walk run for run, and neither darkens a pixel nor touches lane +3. **Section 09 cannot be rendered from this claim**: `aph1–4` are raw 24bpp on disk and the sparse32 stream the composite consumes is built at run time by `FUN_00409e04`'s expander and zero-dword-key encoder, which has no record. No section root calls the composite yet, so no picture reaches a frame and section 03's cue-1 `jp09.gfx` is still absent from the fidelity measurement above |

### Cue-0x10 rectangle (`FUN_004114b4`)

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| The colour-matrix rectangle and both call sites (section 04 `0x402a1a`, section 05 `0x402e62`, guarded by bit `0x10` of the synchro byte) | RC-01–RC-05 (`zilog.rect`) | **implemented, not wired.** `applyNativeRect` / `nativeRectSpans` / `buildNativeRectTable` / `NATIVE_RECT_COEFFICIENTS` / `NATIVE_RECT_COLUMNS` / `NATIVE_RECT_BIAS` / `nativeRectDrivers` / `section04RectArguments` / `section05RectArguments` / `rectDrawsOnCue` in `software-renderer.js`, gated by `rect-evidence` and `rect-state`. This is the strongest evidence any zilog primitive has: the generated 9,216-byte table is reproduced bit-for-bit against the block the intercepted CALL itself passed (2,304 of 2,304 entries), and replaying the routine on a captured before-frame reproduces the original's own after-frame in **all 256,000 bytes** — 10,011 changed, 0 outside the rectangle. All 24 logged argument tuples are reproduced exactly from the single sine pair each implies. Two readings that would have shipped as plausible bugs are ruled out by measurement rather than argument: the closed form `c - 0.94*luma + 112` (within ~1e-7 of the coefficients, wrong on the 236 entries that wrap past 2^31) and any saturating or flooring `_ftol`. **Nothing wires it**: sections 04 and 05 have no Canvas effect implementation, so the rectangle has nothing to recolour and no fidelity floor exists for either section. When one is measured, a PASS on this unit will mean *no worse*, never *right* |

### Section 04 field stage (`FUN_004116b0`, `0x40267f`, `FUN_00415f2d`)

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| The 256×256 texture-page composite, the scroll phase the root computes for it, and the 41×26×3 warp grid — the first three things Section 04 does every frame (`0x4026dc`, `0x40267f`, `0x4026e9`) | S4F-01–S4F-05 (`zilog.s04.field`) | **implemented, not wired.** `buildTexturePage` / `sectionPhase` / `buildWarpGrid` in `section04-field.js` — a new file, because none of this belongs to `software-renderer.js`'s primitives — gated by `s04-field-evidence`, `s04-field-state` and `s04-field-oracle`. **The scroll phase truncates ONCE, and it truncates the SUM** (`FADDP` `0x4026bb`, then the only `_ftol` at `0x4026bd`) — derived by the same x87 interpreter that emits the grid's terms, and decided against the executable at a SECOND instant chosen for it: at `T = 159.59613537434711` (order 21, `runtime/s04-field/phase-discriminator/run-a` and `run-b`) the texture page pins `0x56db`, refuting the two-truncation reading's `0x56dc`. The order-20 instant below cannot decide it — both readings give `0xe9be` there, which is exactly how a green runtime check once sat on the wrong reading. Measured against the executable's own state at order 20: **1,066 of 1,066 grid nodes** reproduced with exact integer equality on both 24-bit components, and **262,144 of 262,144 texture-page bytes** reproduced from `pipesd.gfx` + `lites2.gfx` + the dumped word table at the scroll phase `0xe9be`, which is the unique 16-bit value of 65,536 that reproduces the sampled texels. Six rival readings are recomputed against the same dump and each measured to disagree with it, including the one that would have shipped invisibly: `FST` at `0x4160b4` does not pop, so one node squares the EXTENDED `(y + F1)` while the rotation reloads the f32-ROUNDED one, and a port that collapsed the two precisions moves only a fraction of the nodes. **Three things are deliberately absent and named in the file itself**: the CONTENTS of the `0x20000` word table (`FUN_00404e00` is unrecovered — the table is a parameter and must never be generated, so the page can be reproduced from the dump but not built from the originals); `FUN_004120bc`, the cell rasteriser, whose geometry and light paths the record pins but whose six self-patched immediates it does not bind to the per-pixel steps (`rasteriser.selfPatch` carries no `fromArgument`, unlike `composite.selfPatch`); and its lit and saturated paths, which cannot execute here because the grid's light component is measured zero on all 1,066 nodes. **Nothing wires it**: the section-04 root, the `zilog2.gfx` lattice, `kph2.mob`, the `jp0*` overlays and the row filter are a separate unit, so the grid and the page are built and then dropped. Bit-exactness is claimed at the dumped `T` and nowhere else — see S4F's closing note on why float64 reproduces x87 here |

### Section 04 warp table (`FUN_00404e00`)

| Behavior | Recovery evidence | Canvas status |
|---|---|---|
| The `0x20000` word table the field stage indexes — filled once per section entry at `0x402618`, before the frame loop, from `textures/pip_h.gfx` alone | S4W-01–S4W-05 (`zilog.s04.warp-table`) | **implemented, not wired.** `buildWarpTable` in `section04-field.js`, gated by `s04-warp-table-evidence` and `s04-warp-table-state`. This closes the first of the five items `zilog.s04.field` left open — that record takes the table as an OPAQUE INPUT and forbids inventing it — so the 256×256 texture page can now be built **from the originals** and not only reproduced from a dump. Measured against the executable's own table: **65,536 of 65,536 words** exact against **each** of the two committed dumps (order 20, and order 21 at a different `T` in an independent Wine run), which are byte-identical, so “built once per section entry” is measured and not only read off the control flow. Seven rival readings are re-measured against the same dump and each is wrong on a committed count — 45,606 to 65,535 words — so a reading that also fitted would show up as a zero. **Four asymmetries would each have shipped as a plausible bug**: the taps are three apart and off-centre (`x-1`, `x+2`; symmetric changes 53,205 words), the subtraction is earlier minus later (reversed, the refraction still looks like refraction and 59,437 words are wrong), the low byte is the HORIZONTAL pair and the high byte the VERTICAL one (swapped, 65,278), and the two halves are disjoint because `AND EAX,0xff` at `0x404e72` precedes the shift (`SHL 4`, 65,219). The state gate decides each on a page constructed for it rather than on the dump, because one source image through one routine pins the answer without exhibiting its shape. **The source slot is a trap and ordering settles it**: normalised slot `0xd4` is `pip_h.gfx` at `0x4025c6` and `pipesd.gfx`+`0x16` from `0x40266c` onward, which is what the field stage resolves — and the static name is only corroboration, since only `pip_h` reproduces the table. **Nothing wires it**: `buildTexturePage` still takes the table as a parameter and does not call this, because HOW the table is read belongs to `zilog.s04.field`; the section-04 root is a separate unit, so the table is built and then dropped. One hazard found while landing it and defended in the port: `gfx.js`'s cumulative-delta pass writes back into `payload.slice(...)`, which **copies** for a plain `Uint8Array` and **aliases** for a node `Buffer`, so a `Buffer` record would be delta-decoded in place — `buildWarpTable` copies, and the state gate requires its argument to survive the call |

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
- `extract-s04-field-evidence.mjs --check` verifies Section 04's field stage
  against the pinned PE and disassembly: the eight call arguments resolved by
  ESP normalisation, every self-patched immediate bound to the prologue write
  that fills it, the 24-term x87 expression tree of `FUN_00415f2d` with its
  store widths, and both loops' x87-stack neutrality. It exits 77 when the
  gitignored unpacked executable is absent. `s04-field.test.mjs` re-measures the
  port against the executable's own order-20 state and against six rival
  readings that must each disagree with it.

No provisional visual frame hash belongs in a correctness gate. A visual
behavior moves to `adopted` only after its complete formula/raster dependency
chain has evidence and focused tests.
