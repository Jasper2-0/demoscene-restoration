# Zilog fix loop

One numbered entry per iteration, newest last. The format is the discipline:
an entry cannot say "fixed" without the delta, cannot say "root cause" without
the address chain, and cannot quietly drop a target — it lands, is exonerated
with evidence, or is surfaced. See `docs/EVIDENCE.md`.

Zilog's instrument is not a sweep against a reference video: it is the
executable's own framebuffer (`work/oracle/`). Deltas here are
identical-pixel fractions against the original, not correlations against a
capture.

## #1 — 2026-08-30 — section 02: S2-P cannot be partially adopted

* **Target**: Section 02 baseline 64.90 % identical / r 0.9707 over 20 lit
  golden frames (`work/verify/section02-probe.mjs`). `ADOPTION.md` lists the
  particle driver as **not adopted**, and `FORMULAS.md` S2-P records a specific
  byte-confirmed defect: the horizontal radial-squared term has **no** time
  factor, while `simulcra-renderer.js:232` had
  `Math.cos(theta) * radial * radial * time * 0.01`.

* **Evidence chain**: S2-P is byte-confirmed from root evidence
  `0x401d24–0x401f20`, and records that the instruction stream loads the same
  stored `radial` twice at `0x401ebf`/`0x401ec3` — there is no `T` in that
  term. Removing `* time` is therefore a correction to a proven formula, not a
  guess.

* **Landed**: **nothing. The change was made, measured, and reverted.**
  Removing the factor moved the section from 64.90 % → **42.39 %** identical and
  r 0.9707 → 0.9437. A change whose delta moves the wrong way is not a fix
  (`docs/EVIDENCE.md` rule 1), so it did not ship.

* **Why it got worse, which is the actual finding**: every S2-P expression
  consumes **T**, the section-local clock — `130*T`, `dir*T*0.14`, `0.013*T`,
  `0.02*T`, `0.01*T`. The port's driver takes `time = animationRow`
  (`simulcra-renderer.js:215`) and both `main.js` and the probe pass **G**, the
  absolute clock. So the whole driver is already fed the wrong clock, and
  correcting one sub-term inside it removed an error that was partly
  cancelling another. **S2-P must be adopted as a unit, together with the T/G
  separation, or not at all** — partial adoption here is not merely incomplete,
  it is measurably harmful. This is why `ADOPTION.md` lists the driver rather
  than its individual expressions.

* **Verdict**: measurement, not regression; the tree is unchanged and the
  Section 02 baseline stands at 64.90 % / r 0.9707.

* **Surfaced**: the T/G separation is now a prerequisite for S2-P and S2-PC
  rather than a tidy-up, and it interacts with a limitation of the subject —
  the section base is frame-rate dependent (315.686 at a 1500 ms step, 307.264
  at 700 ms), so a live port cannot reproduce it exactly. Verification is
  unaffected: the oracle records the `showRows` the original actually had, and
  feeding that back removes the uncertainty from the comparison.

## #2 — 2026-08-30 — section 02: separate T from G (prerequisite, not a fix)

* **Target**: the prerequisite #1 surfaced. S2-P consumes **T** throughout while
  S2-01…S2-07 consume **G**, and `renderSimulcraDiagnostic` derived a single
  `animationRow` for both.

* **Evidence chain**: `FORMULAS.md` G-02/G-05 separate the two; `clock-sites`
  gates the rebase at `0x0040112e`; `section02-probe.mjs` measured that the
  thresholds need G (feeding them T scores 0.04 % identical against 64.90 %).

* **Landed**: `renderSimulcraDiagnostic` now takes `globalRow` (G) and
  `animationRow` (T) separately. `simulcraRevealThreshold`,
  `simulcraExitThreshold` and `simulcraParticleAmount` take G — those are
  S2-01/S2-07/S2-02/S2-03 and their windows are on the absolute scale. The grid
  and the particle driver take T. `globalRow` defaults to `animationRow`, so
  every existing caller keeps its behaviour exactly and `main.js` is unchanged.

* **Verdict**: **measurement-neutral, and the commit says so rather than
  claiming a fix.** Over 20 lit golden frames: identical 64.90 % → 64.69 %,
  r 0.9707 → 0.9731. One metric slightly down, the other slightly up, both
  inside what two provisional consumers can explain. This is a STRUCTURAL
  prerequisite that does not regress, not an improvement — `docs/EVIDENCE.md`
  rule 1.

* **Surfaced**: the grid's clock is still undetermined. `FORMULAS.md` does not
  record which one `FUN_004161ab` reads, so T was chosen here to match the
  driver; that is a placement, not a finding, and it should be settled from the
  instruction stream when S2-G1 is recovered.

## #3 — 2026-08-30 — section 02: adopt S2-PC, and find out why frames cannot see it

* **Target**: `ADOPTION.md` listed S2-PC as "recovered in full … unimplemented".
  Section 02 baseline 64.69 % identical / r 0.9731.

* **Evidence chain**: S2-PC is byte-confirmed across 106 pinned instruction
  sites (`section02-sprite-clip-evidence.json`), gated by `ddraw`-independent
  static extraction. The particle driver was calling `drawNativeColourSprite`,
  which is `FUN_00415702` — **section 01's mode-9 sprite, a different routine**.
  S2-P calls `FUN_00414ec2`, which takes 24.8 fixed coordinates, a single
  `inverse` byte and the point table.

* **Landed**: `drawNativePointSprite` in `software-renderer.js`, implementing
  `FUN_00414ec2` with both paths, and the particle driver now calls it.

* **Verdict**: **frame-neutral, and that is a prediction confirmed rather than a
  disappointment.** Identical 64.69 %, r 0.9731 — unchanged to four decimals.
  The S2-PC recovery said the interior was probably already equivalent and that
  the differences are the three edge behaviours; the measurement agrees, because
  in these frames almost every particle is fully contained. A frame comparison
  structurally cannot see this change.

* **So it is gated by micro-oracles instead**, which is what METHOD.md asks for
  when the observable is finer than a picture: five assertions in
  `formats.test.mjs` covering the asymmetric rejection (`yi+ri <= 0` rejected
  while `xi+ri == 0` draws), full-past-edge rejection, the post-clip column
  floor of 2, `inverse == 255` drawing nothing, and the contained path covering
  exactly 2r x 2r. Gate `pack-and-gfx-formats`, sabotage re-verified.

* **Surfaced**: the DRIVER is still provisional — S2-P's coordinate expressions
  and their x87 float-store boundaries are unadopted, so the rasterizer is now
  native while its inputs are not. That is the next unit, and #1 established it
  has to move as one.

## #4 — 2026-08-30 — section 02: the order-10 inversion, and a NEGATIVE correlation

* **Target**: `ADOPTION.md` listed the order > 9 warped framebuffer inversion as
  "recovered; **completely absent** from the Canvas" — a whole pass missing.

* **Evidence chain**: `PIPELINE.md` section 02 step 5 gives the order: generate
  the second grid (S2-G2, `FUN_00416322`), optionally write one z into all 1,066
  vertices (S2-06), warp the byte texture into B, then invert A in place through
  it (S2-10, `FUN_00411392`) — after the particles and cue text, before the
  `mask5` exit threshold. S2-05 supplies `zControl`. All byte-confirmed.

* **Landed**: `createSimulcraInversionGrid` (S2-G2, including the first-column
  `D` selector at `0x004164da` and the mixed C0/C1 fields at `0x0041651b`),
  `simulcraZControl` (S2-05), `applyWarpedInversionNative` (S2-10), and the pass
  itself at its recorded position.

* **Verdict**: orders 10+, 20 lit frames —

  | | identical | r |
  |---|---:|---:|
  | without the pass | 0.00 % | **−0.5027** |
  | with it | 7.18 % | **+0.8523** |

  The correlation was NEGATIVE. The port was showing, uninverted, the frame the
  original inverts — which is exactly what a missing inversion pass looks like,
  and is the single clearest signal this instrument has produced. Orders 5–9 are
  untouched at 64.84 % / 0.9685, and section 01 is unmoved at 99.68 %.

* **Surfaced**: the identical fraction stays at 7 % because the REVEAL grid
  S2-G1 is still provisional and the whole frame's base content depends on it.
  **S2-G1 is now the only remaining Section 02 blocker**, and it is the one that
  needs `FUN_004161ab`'s x87 recovered rather than approximated.

## #5 — 2026-08-30 — section 02: adopt S2-G1, and rule it out as the blocker

* **Target**: `ADOPTION.md` had called S2-G1 the remaining Section 02 blocker —
  "its u/v translation still lacks an original-output oracle for the x87/f32
  boundaries" — with orders 10+ sitting at 7.18 % identical.

* **Evidence chain**: S2-G1 is byte-confirmed (`FUN_004161ab`, ranges
  `0x4161b1`–`0x4162fb`), including the two asymmetries a tidy rewrite would
  never guess: `sx` is stored to f32 while `sy` stays extended, and `rowSin` is
  stored to f32 while `rowCos` stays extended. `FDIVR` at `0x004162c0` fixes the
  reciprocal direction.

* **Landed**: `createSimulcraRevealGrid`, faithful to those boundaries and to the
  64-bit truncation (`Math.trunc(x) & 0xffffff` is only equivalent while the
  value fits in int32). The provisional generator stays reachable behind
  `grid: 'provisional'` so the difference can be measured rather than asserted.

* **Verdict**: **no pixel changed.** Against the provisional generator the native
  one differs by **at most 3 units out of 2²⁴** — 562/3198 components at T=12,
  1450 at T=50, 933 at T=120, max |Δ| 3 — which the warp raster's 8-bit output
  quantises away entirely. Frame scores are identical to four decimals.

* **So S2-G1 was NOT the blocker**, and the entry that named it was wrong. The
  x87/f32 boundaries are real and now correctly implemented; they were simply
  never worth a pixel. Adopting it is still right — the port now executes the
  recovered routine instead of an approximation — but it buys correctness of
  form, not of output.

* **Surfaced — what the orders-10+ residual is NOT.** Ruled out this iteration:
  the reveal grid (≤3 units, no pixel), the warp texture (the built-in table is
  *exactly* P-02, `trunc32((cos(y·2π/256+π)+1)(cos(x·2π/256+π)+1)·56+16)`), and
  the base picture (its decoded RGBA is hash-gated). What remains: the
  provisional particle driver's coordinates, S2-G2's own accuracy, and the
  rounding in the inversion blend. The next iteration should bisect those by
  rendering with each disabled, the way the inversion pass was isolated in #4.

## #6 — 2026-08-30 — section 02: bisect the orders-10+ residual

* **Target**: orders 10+ at 7.18 % identical / r 0.8523 — structurally right,
  almost every pixel slightly off. #5 ruled out the reveal grid, the warp
  texture and the base picture; this bisects what is left.

* **Method**: render the same 20 lit frames with each remaining suspect
  disabled, the way #4 isolated the inversion pass.

  | configuration | identical | r |
  |---|---:|---:|
  | all on | 7.18 % | 0.8523 |
  | **no particles** | **7.18 %** | **0.8524** |
  | no inversion | 0.00 % | −0.5027 |
  | neither | 0.00 % | −0.5020 |

* **Verdict**: **the particle driver is not the cause.** Disabling it moves the
  score by 0.0001 in r and not at all in identical pixels — at orders 10+ the
  particle amount has ramped down (S2-03) and the sprites barely contribute. The
  residual lives entirely inside the inversion path.

* **Landed**: nothing in the port. This is a measurement.

* **Surfaced**: the suspects are now three, all inside that path — S2-G2's grid
  accuracy, the S2-06 z handling (at these instants `zControl` is negative, so
  every vertex keeps z = 0 and every cell takes the all-zero-z branch,
  `mask = ~sourceByte`), and the rounding in the S2-10 blend. The blend was
  re-derived from G-07 and matches: `mulInv[m,255-p] + mulInv[255-m,p]` expands
  to `floor((255-m)*p/256) + floor(m*(255-p)/256)`, and `m == 0` leaves the
  channel untouched. The next iteration should compare the port's warped MASK
  against the original's directly rather than comparing finished frames — the
  mask is the last unmeasured intermediate, and whole-frame diffing tells you a
  stage is wrong, never which one (state-of-mind's oracle README).

## #7 — 2026-08-30 — the port and the original disagree about how fast the module plays

* **Target**: Phase 3 opened by installing the inspector adapter, whose schedule
  needs order → seconds. The tempo finding from #5 said the header could not be
  trusted, so the boundaries are found by stepping the port's own `XmPlayer`,
  which honours tempo changes. The schedule it produced put section 02 at
  17.245 s — and the oracle had the original already inside section 02 at
  16.563 s.

* **Evidence chain**: rendered the same module milliseconds through both and
  compared position directly.

  | module ms | original (oracle) | port `XmPlayer` |
  |---:|---|---|
  | 16563 | order 5 row 4 | order 4 row 51 |
  | 17207 | order 5 row 17 | order 4 row 63 |
  | 17870 | order 5 row 30 | order 5 row 11 |

  By its own clock the original covers 350 rows in 17.870 s — 51.06 ms/row,
  bpm ≈ 147 at speed 3. The port covers 331 — 53.99 ms/row, bpm ≈ 139, which is
  the header default. Ratio 1.0574, and the gap widens.

* **Landed**: the adapter (sections 01 and 02 only; an unported section is not a
  part), and a correction to `NOTES.md` and `ADOPTION.md`.

* **The correction matters more than the adapter.** #5 read this same
  discrepancy off ONE oracle sample and recorded it as "the module changes tempo
  to bpm 141". That was wrong twice over: the module does not change tempo, and
  the disagreement is between the two REPLAYERS. Reading a rate from a single
  point, when the quantity is a rate, is how that happened.

* **Verdict**: no score moved — this iteration is a measurement and a retraction.

* **Surfaced, and it is the largest open defect in the port**: the show clock
  drives everything. A ~5.7 % tempo error puts every part progressively out of
  position, and it is invisible to the section-01 fidelity gate because that
  gate drives the port from the ORACLE's own effectRow rather than from the
  port's clock. The next iteration should find where MiniFMOD's row advance
  differs — `FUN_004075e6` mixes one block per tick and writes the time record,
  so the tick length is the thing to compare, not the row.

## #8 — 2026-08-30 — RETRACTION: the port's clock is not slow; MiniFMOD's is truncated

* **Target**: #7 claimed "the port and the original disagree about how fast the
  module plays" and called it the largest open defect. That claim is wrong and
  this entry withdraws it.

* **What #7 actually compared**: the port's REAL seconds against the `ms` column
  of `frames.idx`, which is MiniFMOD's own counter — two different units. The
  index invited it by naming the column `ms` with nothing to distinguish it from
  wall time.

* **Evidence chain**:
  - the module never changes tempo: **zero** effect-F commands in orders 0-13;
  - the mixrate really is 44100 and a block really is 884 samples, read out of
    the running process, so the virtual clock's assumption was right;
  - at the COMMANDED real time the position is exact at bpm 139 — 700 ms
    commanded against 13 rows (701.4 ms), 1400 against 26 rows (1402.9);
  - and MiniFMOD's counter is `ticks * trunc(2500/bpm)` = `ticks * 17`:
    39 ticks reported as **663**, 78 as **1326**, both exact.

  A true tick is 17.9856 ms, so the truncation makes that counter 5.3 % slow —
  measured 0.9471 against a predicted 0.9452.

* **Verdict**: no defect in the port's position replay. The adapter's section
  01/02 boundary at 17.245 s agrees with the real boundary (320 rows =
  17.266 s) to 21 ms.

* **But a real defect survives, correctly characterised this time.**
  `FUN_004010a0` builds `moduleSeconds`, and hence `showRows`, from that
  truncated counter; `audio.js` builds `animationRow` from
  `AudioContext.currentTime`, which is wall time. **The port's animation clock
  runs 5.3 % fast.** It is invisible to every fidelity measurement so far
  because those feed the port the ORACLE's own `showRows` rather than letting
  the port derive it.

* **Surfaced**: three successive readings of one discrepancy, each wrong in a
  different way, and the common cause is comparing quantities in different units
  without saying which. METHOD.md's rule — name the unit once a value crosses
  between tools — exists for exactly this, and `frames.idx` broke it.

## #9 — 2026-08-30 — fix the animation clock: derive it from the truncated counter

* **Target**: the real defect #8 isolated. `FUN_004010a0` builds `moduleSeconds`
  — and hence `showRows` — from MiniFMOD's counter, which advances by
  `trunc(2500/bpm)` per tick. `audio.js` built `animationRow` from
  `AudioContext.currentTime`, so the port's animation clock ran **5.3 % fast**
  and every effect driven by it drifted progressively out of position.

* **Evidence chain**: the counter relation is exact — 39 ticks reported as
  663 ms, 78 as 1326 (#8). A true tick is 17.9856 ms; `trunc(2500/139)` is 17.

* **Landed**: `zilogFmodMs(player)` and `zilogAnimationRow(player)` in
  `audio.js`, accumulating `rows * speed + tick` and multiplying by
  `trunc(2500/bpm)`. `state()` and the inspector adapter both take the animation
  clock from there instead of from wall time.

* **Verdict**: measured against the original at the same REAL instants, over the
  first eight section-01 golden frames —

  | realMs | original showRows | port animationRow | Δ |
  |---:|---:|---:|---:|
  | 250 | 4.563600 | 4.415190 | −0.148 |
  | 750 | 13.356878 | 13.245570 | −0.111 |
  | 1250 | 22.150155 | 22.075950 | −0.074 |
  | 1750 | 30.924882 | 30.906331 | −0.019 |

  Worst |Δ| 0.352 rows, and it **oscillates around zero rather than growing** —
  the signature of quantisation, not drift. One tick is 17 ms = 0.315 rows, so
  the residual is the tick grid itself. Before the fix the same instants were
  5.3 % high and diverging without bound (at 1750 ms, 32.46 against 30.92).

* **Surfaced**: `zilogFmodMs` accumulates ticks as `rows * speed + tick`, exact
  only while `speed` is constant. There is no effect-F in orders 0-13, the
  ported range, so it holds; extending past section 02 needs the count
  accumulated during playback instead. Recorded in the function's own comment.

## #10 — 2026-08-30 — align, sweep, measure noise, bless

* **Target**: close Phase 3 — the capture had never been aligned, zilog had
  never been swept, and there was no baseline to rule against.

* **Alignment**: `work/tools/align-capture.mjs` correlates 100 Hz energy
  envelopes of the capture against our own rendered `ana.xm`. **6/6 windows
  correlate 0.84–0.97**, which also settles that this capture is of the module
  we port. It is a LINE, not a constant: lag rises monotonically 30 ms at 20 s
  to 70 ms at 170 s, drift 0.2571 ms/s, R² 0.961 — a 0.026 % rate difference.
  `alignmentOffsetMs = 60` is the median, recorded for coarse seeking, with the
  fit in the capture note.

* **First sweep**: 23 samples over 2 parts, median r 0.9203, median RMSE 21.35.

  | part | samples | median r | ceiling | headroom |
  |---|--:|--:|--:|--:|
  | section-02 | 15 | 0.944 | 0.997 | −0.053 |
  | section-01 | 8 | 0.920 | 0.928 | **−0.007** |

  **Section 01 is AT its ceiling.** The 576×360@30 capture cannot resolve a
  finer difference, and the same section measures 99.68 % bit-identical against
  the executable's own framebuffer. That is the ceiling doctrine in one line:
  rank by headroom, never by raw score.

* **Noise**: two full step-2 sweeps of the same tree differed by **exactly
  0.00000** in every per-part and global metric — the adapter's `render()` is a
  pure function and Canvas 2D has no GL nondeterminism. `verify.noise` records
  0.002/0.002/0.2/0.5, which is that zero plus margin for a different host, and
  says so.

* **Landed**: the baseline, blessed after a green gate run, plus three gates —
  `verdict` (sabotage `regress` seen to exit 1), `disagree --strict`, and
  `plan-identity`. 13 fast gates, all green.

* **Surfaced**: the sweep raised one issue on its own —
  **section-02 r ranges −0.68 … 1.00**, worst at local 17.6 s. A NEGATIVE
  correlation at one instant inside a part that medians 0.944 is a timing
  boundary, and the obvious candidate is the order-10 inversion switching on at
  a different instant than the original. That is the next fix-loop target, and
  it is the first defect the capture found that the oracle had not.

## #11 — 2026-08-30 — read the index by NAME, and refine #6

* **Target**: chasing the sweep's section-02 issue, the order-10 boundary needed
  comparing between port and original.

* **What went wrong first**: the comparison printed tracker rows of 649 and 713.
  A tracker row cannot exceed 63. The index gained a `realMs` column partway
  through this session, so the two older golden sets have one fewer field and a
  POSITIONAL reader shifts every column by one against them — `order` reads as
  `row`, `row` reads as `effectRow`, and the numbers stay plausible. Both
  consumers had just been rewired positionally and would have silently misread
  every old set.

* **Landed**: `work/verify/frames-index.mjs`, which parses the `# frame …`
  header and indexes BY NAME, returning null for a column a given set does not
  have. Both consumers use it. `fidelity-report` now feeds the ORIGINAL's own
  recorded `showRows` and `moduleSeconds` rather than re-deriving them from a
  millisecond column — which is what broke when a second such column appeared.

* **Verdict**: section 01 back to **99.68 %** and the full section-02 probe
  reproduces its earlier numbers exactly (orders 5-9 64.84 % / r 0.9685; orders
  10+ 7.18 % / r 0.8523), so the prior measurements stand.

* **AND IT REFINES #6.** That entry concluded "the particle driver is not the
  cause" from a bisection run only at orders 10+, where the particle amount has
  ramped down. Over the full set the driver costs **3.5 points where it is
  actually active**:

  | | orders 5-9 identical |
  |---|---:|
  | with particles | 64.84 % |
  | **without** | **68.35 %** |

  So the provisional driver IS a defect, in the half of the section #6 did not
  look at. #6's claim was true of its sample and false as stated — the same
  shape of error as reading a rate from one point.

* **Surfaced**: S2-P's coordinate expressions and their x87 float-store
  boundaries are the next adoption, and #1 established the driver has to move as
  one unit with the clock separation that has since landed.

## #12 — 2026-08-30 — the z member is 16.16, and the ledger did not say so

* **Target**: the sweep's own issue — section-02 r ranging −0.68 … 1.00, worst
  at local 17.611667 s (capture 34.916667 s).

* **Evidence chain**, in order, each step ruling out the previous suspect:
  1. the order-10 boundary is NOT the cause: the original crosses into order 10
     between realMs 34500 and 34600, the port between 34493 and 34513 —
     agreement to the sampling resolution;
  2. the capture and the oracle show the SAME picture at that instant, which
     also settles that this capture is of the version we port;
  3. the port's frame there is r **−0.6683** against the original and
     **+0.6683** when inverted — an exact colour negative;
  4. `zControl` matches on both sides (238.60 against 238.3), so S2-05 and the
     clock are right;
  5. so the fault is the z the grid receives. `0x0040203d` does
     `FMUL double ptr [0x0041d258]` before the `_ftol` and the store, and that
     constant is exactly **65536.0**.

* **The recorded formula was incomplete.** S2-06 said "write `trunc32(zControl)`
  to the z member". The z is in the same 16.16 scale as u and v, because S2-W
  samples every component as `(value >>> 16) & 255`. Writing the raw integer
  makes the sampled z byte 0 for any plausible `zControl` — the all-zero branch,
  full inversion on every cell, where the original wants almost none. The port
  followed the ledger faithfully and inherited the error.

* **Landed**: `trunc(zControl * 65536)` in the port, and S2-06 corrected in
  `FORMULAS.md` with the constant, the sites, and a note that an earlier
  revision omitted the multiply.

* **Verdict**: the machine's, against the blessed baseline —

  ```
  improved
    ✓ global medianR    0.9203 -> 0.9332 (+0.0129)
    ✓ global medianRmse  21.35 -> 19.93  (-1.42)
    ✓ part section-02   0.9438 -> 0.9491 (+0.0053)
  ```

  The sample that started this went from **r −0.680 to +0.9610**. Orders 10+
  against the oracle went 7.18 % → 9.65 % identical, r 0.8523 → 0.8950. Section
  01 unmoved at 99.68 %. Reblessed, and the baseline is committed with the change
  that earned it.

* **Surfaced**: two samples remain — local 19.645 s improved to r 0.468 and
  local 23.745 s is unchanged at −0.173. Both sit where `zControl` has gone
  negative (it crosses zero at G ≈ 676.8), so the z is 0 and every cell takes
  the all-zero branch. That the original is not fully inverted there either
  means the all-zero branch is not the whole story, and S2-09's four-corner
  classification is the next thing to read.

## #13 — 2026-08-30 — adopt S2-P; orders 5–9 reach r 1.0000

* **Target**: the last unadopted Section 02 unit, and the live suspect after #12
  left two samples at r 0.468 and −0.173. #11 had measured the provisional
  driver costing 3.5 points where it is active.

* **Evidence chain**: comparing the driver line by line against S2-P showed
  **two** defects in the horizontal coordinate, not the one #1 attacked:

  | | provisional | S2-P |
  |---|---|---|
  | cosine argument | `cos(theta - 0.01*T)` | `cos(P - 0.01*T)` |
  | radial² term | `radial*radial*T*0.01` | `0.01*radial*radial` |

  The first takes the ANGLE where the instruction stream takes the RING SEED.
  That is why #1's attempt — removing only the `*T` — made things worse: two
  errors were partly cancelling, and removing one unbalanced the pair.

* **Landed**: both corrections, and the function renamed from
  `drawSimulcraParticlesProvisional` to `drawSimulcraParticles`. It was only
  possible to move it now because #2 separated the clocks and #3 gave it the
  native rasterizer — the unit #1 said it had to be.

* **Verdict**: against the oracle —

  | | before | after |
  |---|---:|---:|
  | orders 5–9 identical | 64.84 % | **99.15 %** |
  | orders 5–9 r | 0.9685 | **1.0000** |
  | orders 10+ identical | 9.65 % | 14.70 % |
  | orders 10+ r | 0.8950 | 0.9283 |

  and against the capture, the machine's: `improved` — global medianRmse
  19.93 → 15.21 (−4.72), part section-02 medianR 0.9491 → **0.9819** (+0.0328).
  Section 01 unmoved at 99.68 %. Reblessed.

* **Surfaced**: orders 5–9 are now essentially exact, so what remains in Section
  02 is entirely above order 10, at 14.70 % identical with r 0.9283 — high
  structure, wrong values, which is the signature of the inversion path rather
  than of geometry. S2-G2's grid and the S2-09 four-corner classification are
  the two things in it not yet measured against the original in isolation.

## #14 — 2026-08-30 — narrow the orders-10+ residual to S2-G2's grid VALUES

* **Target**: after #13, Section 02 below order 10 is 99.15 % identical and
  everything left is above it — 14.70 % at r 0.9283. High structure, wrong
  values.

* **Split by z branch**, since `zControl`'s sign selects entirely different
  paths (positive writes `trunc(zControl*65536)` so the sampled z byte is
  nonzero, the MIXED branch; negative leaves z at 0 and every cell takes the
  ALL-ZERO branch, `mask = ~sourceByte`):

  | | frames | identical | r |
  |---|--:|--:|--:|
  | 10+, zControl > 0 | 6 | 13.56 % | 0.8761 |
  | 10+, zControl ≤ 0 | 14 | 17.26 % | 0.9825 |

  **Neither branch is clean**, so the fault is not in the branch selection.

* **Ruled out this iteration, each read from the bytes rather than the ledger**
  (S2-06 having already proved a row can be incomplete):
  - the root guard is `CMP [0x0041f1d4],0x9 / JLE` — plain `order > 9`;
  - the `clampMap` arguments pushed at `0x00401fe4`–`0x00401ff3` decode as
    floats to exactly −616, 255, 848, 606, matching S2-05;
  - S2-G2's four constants are as implemented: `[0x41d2d0]` = 0.1,
    `[0x41d630]` = 524288.0, `[0x41d348]` = 0.0010000000474974513,
    `[0x41d1c8]` = 1.0;
  - the S2-10 blend re-derives correctly from G-07;
  - the warp and the texture are exonerated by orders 5–9 scoring 99.15 % using
    the same code with the reveal grid.

* **Verdict**: no change landed; this is a measurement.

* **Surfaced — and the next step needs a new instrument.** What is left is
  S2-G2's grid VALUES: its x87/f32 boundaries, implemented from the ledger row
  and never compared against the original's output. That is exactly the shape of
  the S2-06 error. Comparing frames cannot separate it, so the grid itself has
  to be dumped — and its pointer is a STACK LOCAL in `main` (`[ESP+0x80]` at
  `0x00402001`), not a global, so the stub cannot read it the way it reads the
  clock. Hooking `FUN_00416322`'s return, or capturing ESI at the call, is the
  work required. state-of-mind's oracle README records the same conclusion
  reached the same way: whole-frame diffing tells you a stage is wrong, never
  which one.

## #15 — 2026-08-30 — dump the GRID, and find the ledger disagreeing with the bytes

* **Target**: #14 left the orders-10+ residual isolated to S2-G2's grid values,
  and said the next step needed an instrument that did not exist.

* **The instrument**: the grid pointer is a stack local in `main`, so it cannot
  be read like the clock — but the buffer is allocated once through
  **`operator new`**, which IS an import (`0x0041d040`; `FUN_00407030` is a jump
  thunk straight to it), and `PUSH 0x31f8` occurs **exactly once** in the image.
  So hooking the allocation identifies the grid unambiguously with no code
  patch: an interface hook, not a coincidence. `ZILOG_DUMP_GRID=1` now writes
  `g<frame>.grid` beside each frame.

* **The measurement**, ours against the original at the same `showRows`, over
  five frames at orders 10–11: **~1,100–1,300 of 3,198 components differ**, with
  max |Δ| in the tens of millions. And the pattern is diagnostic:

  | component | original | ours |
  |---|---:|---:|
  | vertex 0 `u` | 15366997 | 11733291 ✗ |
  | vertex 0 `v` | 2890568 | 2592750 ✗ |
  | **vertex 1 `u`** | **15187145** | **15187145** ✓ |
  | vertex 1 `v` | 2770593 | 2461350 ✗ |

  `u` agrees from the SECOND vertex onward and not the first — which is exactly
  the `D` selector, the first-column x87 stack path. `v` disagrees everywhere.

* **And the ledger contradicts the bytes.** `FORMULAS.md` S2-G2 says "the second
  numerator loads rounded `C0` at `0x0041651b`". The disassembly shows
  `0x004164a3 fldl 0x0041f190` (T), then `0x004164ac fsts -0x8(%ebp)` and
  `0x004164b2 fsts -0x48(%ebp)` — **both slots receive T** — and nothing writes
  `-0x48` before `0x0041651b flds -0x48(%ebp)` reads it. So that load is T, not
  C0. This is the same shape as the S2-06 omission: a row that cites its
  address range correctly and describes it wrongly.

* **Verdict**: no change landed. Correcting S2-G2 needs the full column loop
  tracked through the x87 stack, which is a recovery task and not a patch, and
  guessing at it would be curve-fitting against five frames.

* **Surfaced**: two concrete targets, both now measurable frame-by-frame with
  the grid dump — the first-column `D` path, and the whole `v` numerator.

## #16 — 2026-08-30 — S2-G2 recovered against its own output; section 02 reaches 99.15 %

* **Target**: the orders-10+ residual, 14.70 % identical at r 0.9283, isolated
  by #14 to S2-G2's grid values and made measurable by #15's grid dump.

* **Method**: compare OUR grid against the ORIGINAL's at the same `showRows`,
  then read the disassembly wherever they disagree. Two structural errors, both
  in the ledger and both inherited by the port:

  1. **`rowCos1` multiplies R0, not R1.** `0x416496` stores `rowSq1` and pops,
     `0x416499` pops R1, and `0x41649b` multiplies what remains — R0 — by `ca`.
     Differing components fell from ~1,200 to 26–318.
  2. **`D` is T for every column**, not R0 on the first. What remained after
     fix 1 was exactly **26 components per frame, one per row, all in column 0**
     — the shape named the culprit before the bytes did. `FLD ST3` at `0x4164da`
     reaches past the two C0x copies to whatever the row/column entry left, and
     both loops push T.

* **Verdict**: the grid now reproduces the original to **|Δ| ≤ 2 out of 2²⁴** on
  every frame measured — x87-versus-double rounding, nothing structural. Frames:

  | | before | after |
  |---|---:|---:|
  | orders 10+ identical | 14.70 % | **99.15 %** |
  | orders 10+ r | 0.9283 | 0.9916 |
  | whole section identical | 81.10 % | **99.15 %** |

  And the machine's, against the blessed baseline: `improved` — global medianR
  0.9332 → **0.9819**, medianRmse 15.21 → 11.99, section-02 0.9819 → 0.9916.
  **The sweep now reports 0 issues.** Section 01 unmoved at 99.68 %. Reblessed.

* **A correction to #15.** That entry claimed `0x0041651b` loads T rather than
  the rounded C0, from a partial dump that started mid-instruction-stream. The
  fuller disassembly shows `0x004164ac fsts -0x8` storing `f32(c)` and
  `0x004164b2 fsts -0x48` storing `f32(C0x)`, so the ledger's "loads rounded C0"
  was right and my reading of it was not. The two REAL errors were elsewhere.

* **Surfaced**: nothing structural remains in Section 02 that this instrument
  can see. What is left is ±2 grid rounding and the 0.85 % of pixels still not
  bit-identical, which is where x87 80-bit intermediates would show up.

## #17 — 2026-08-30 — gate Section 02 at the level it now holds

* **Target**: nothing was guarding Section 02. It reached 99.15 % identical in
  #16 and could have regressed silently — which is exactly what it did all day
  in the other direction, sitting between 0.02 and 0.65 while thirteen
  instruction-level gates stayed green.

* **Landed**: `section02-fidelity-check.mjs`, floor **0.985**, measured 0.9915
  over 44 lit frames. Registered as a slow gate. Sabotage `shift`, `floor` and
  `clock` all seen to exit 1.

* **`clock` is the interesting mode**: it feeds G where T belongs, which is the
  specific error that collapsed this section to 0.04 % identical earlier today
  (#2). A gate that cannot detect the failure the production actually had is
  decoration, so that failure is one of its sabotage modes.

* **Not cue-split, unlike Section 01**, and the reason is worth stating: Section
  01 must exclude cue 2/3 because S1-11's horizontal blur span is frame-rate
  dependent and a sampled comparison cannot reconstruct it. Section 02 has no
  such state — every consumer is a pure function of `(effectRow, T, G)` — so all
  lit frames count and none are excluded.

* **Verdict**: 17 gates now (13 fast, 4 slow), all green.

* **Surfaced**: both fidelity gates depend on golden sets that are NOT committed
  (correctly — they are reproducible and large). Both exit 77 without them, so a
  fresh clone sees `skip`, not a false pass. The commands are in each header.

## #18 — 2026-08-30 — is 99.15 % a ceiling or a plateau?

* **Target**: not a defect — a question. Section 02 sits at 99.15 % identical
  and Section 01 at 99.68 %. Is the remainder an irreducible precision floor, or
  another structural error like the four found today?

* **Characterised** across all 44 lit Section 02 frames:
  - **12 of 44 are BIT-IDENTICAL** — zero differing pixels;
  - the worst have ~20 % of pixels differing but **max |Δ| of only 9–12**, in
    runs of 40–74;
  - the worst are orders 7–8, exactly where S2-03 holds `particleAmount` at its
    maximum 9.66.

  Low amplitude, spatially clustered, and scaling with particle density. A
  structural error gives large deltas; this does not.

* **Two candidates eliminated, both by reading the binary**:
  - the **falloff table** is correct. `FUN_00404b80` multiplies y by
    `[0x0041d368]`, and that constant is **1.17** — what the port uses. I first
    sampled `[0x0041d35c]` (1.198), a neighbouring value, and would have
    "corrected" a correct table had I not checked which address the `FMUL`
    actually names.
  - the **amount constant** is stored f32 (`9.65999984741211`, two occurrences
    at `0x00401c58`/`0x00401c92`) where the port uses the double `9.66`. The
    relative difference is 1.5e-7, and through `12*m + radius*m` that is ~1e-6 —
    orders of magnitude too small to move a channel by 9.

* **Verdict**: **a plateau, not a ceiling with a defect in it.** The evidence is
  consistent with x87 80-bit intermediates in the particle coordinate chain:
  sub-subpixel shifts change which texel each sprite samples, and in dense
  regions those accumulate through the saturating additive blend into exactly
  this signature. That is consistent with, not proof of — the distinguishing
  probe would be an 80-bit evaluation of S2-P's trigonometry.

* **Surfaced**: `shared/fp/x87.mjs` exists but covers only the asymmetric
  operations (FDIVR/FSUBR/FPATAN), not extended-precision arithmetic. Closing
  the last 0.85 % would mean 80-bit emulation of the whole coordinate chain,
  which is a much larger undertaking than anything today and should be weighed
  against porting sections 03–11, which are 76.9 % of the show and currently
  render nothing.

## #19 — 2026-08-30 — the page renders fast; its clock was published at 12 Hz

* **Target**: explain why Sections 01 and 02 did not look like 60 fps before
  returning to Section 06.

* **Measured**: representative Section 01/02 frames, including the second blur
  and the order-10 inversion, take about **0.8–1.5 ms** including
  `putImageData`. A live 3.2-second run presented 365 frames over 368 rAF
  callbacks on a 120 Hz host. Raster cost is not the limiter.

* **Cause**: `audio.js` used `createScriptProcessor(4096)`. At 48 kHz one
  callback represents **85.3 ms**, or 11.72 callbacks/s. Although the callback
  called `XmPlayer.render()` in 512-frame pieces, the main thread cannot sample
  between synchronous calls, so every rAF between callbacks redrew the same
  order/row/tick state.

* **Landed**: the audible `XmPlayer` now runs in `xm-worklet.js`, an
  `AudioWorkletProcessor`. A separate timing-only player on the main thread
  advances through `XmPlayer.skip()` to elapsed `AudioContext` sample frames.
  The two paths share `advanceTick()` and `nextTickLength()`, but the visual
  clock can no longer see the audible mixer's render-ahead buffer. The proof
  obligation is `work/re/AUDIOWORKLET_OBLIGATION.md`.

* **Verification**: a unit gate checks sample-frame advancement and forbids
  rewinds/rebasing. The live browser gate requires the AudioWorklet backend and
  at least 10 distinct production-clock states in 500 ms; the old 4096-frame
  transport can expose only about six in that window.

* **Surfaced**: this removes buffer quantisation, not the original clock's own
  granularity. MiniFMOD's counter still changes at tracker ticks (~18 ms), as
  the oracle requires; synthesising sub-tick interpolation would be smoother
  but would not be authentic. The separate live-player `sectionBase` debt also
  remains unchanged.

## #20 — 2026-08-30 — section 06: 50.15 % against the oracle, and it is not an adoption

* **Target**: Section 06 had a capture-sweep score of r 0.435 and no oracle
  measurement at all. Sections 01 and 02 were at 99.68 % and 99.15 % identical;
  Section 06 was ungated in either instrument.

* **Evidence chain**: measured against the executable's own framebuffer rather
  than the capture — `lit section-06 frames: 34    median identical: 50.15%`.
  The oracle independently confirms the sweep's r 0.435, which is what makes the
  reading a fact about the port rather than about video compression. Roughly
  half the frame that matches is the background; the mesh is wrong.

* **Landed**: `section06-fidelity-check.mjs` with floor **0.49**, registered as
  a slow gate, sabotage `shift` / `floor` / `clock` all seen to bite. The PASS
  line says in words what the floor is: *"NOT an adoption: this section is known
  wrong"*. It guards a broken state against getting worse while the defect is
  open, and is raised in the commit that fixes the mesh, never by loosening it.

* **Verdict**: `Gates 20 executed / 25 declared, 0 failed, 64 sabotage bites,
  0 blind.` Measurement, not regression; the baseline was untouched.

* **Surfaced**: two of the author's own errors, both caught by machinery rather
  than by reading. (1) The `__zilog.section06` publish **never applied** — a
  replace on six-space indentation where the file has four, with no assertion,
  silently no-opped; the `__demo` adapter path still worked, so the sweep ran
  and the absence went unnoticed. Third silent-anchor failure of that session.
  (2) `ZILOG_FRAMES` counts **steps from zero**, not frames written: asking for
  36 frames walks to 14.4 s, never enters a 94.9 s window, writes nothing, then
  idles — misread twice as a watchdog-budget problem, and once "measured" as a
  walk rate from runs that were not walking. `docker stats` showing 0.00 % CPU
  settled it; `record-frames.sh` now refuses an unreachable request in under a
  second, exit 2, naming the count needed.

## #21 — 2026-08-30 — mesh: section 03 generates five rings, and the runtime says so to the bit

* **Target**: `FUN_0040cc9c(26, 5, 800.0f)` carried an explicit STOP —
  *"do not implement the constructor from the decompiler or from JavaScript
  trigonometry."* Nothing in Section 03 can be drawn without the mesh it
  returns.

* **Evidence chain**: the deterministic runtime probe the obligation asked for
  already existed. The ring radius starts at `radius/rings` through an **FDIVR**
  — memory divided BY ST(0), the reversed-operand shape this repo keeps a ledger
  for — and is accumulated on the x87 stack while the new value is `<=` the
  radius argument. That admits five rings at 160 / 320 / 480 / 640 and exactly
  800, and rejects the sixth at 960. Each ring is 26 vertices of
  `(r*cos(2*i*pi/26), r*sin(2*i*pi/26), 0)`, with x stored before FSIN ever
  runs, and the IDIV at `0x0040cd83` closes every ring so no edge crosses one.

* **Landed**: `section03-renderer.js` ring generator, `section03-mesh.json`
  (`zilog.section03.mesh`), `extract-section03-mesh-evidence.mjs`,
  `section03-mesh.test.mjs`, and a FORMULAS row. `Math.cos` is still not an x87
  oracle; what is admissible is **measuring** a closed form against what the
  executable stored, and all **390 float32 values and all 260 edge indices come
  back bit-identical**. The gate re-measures on every run, so a different host
  or control word breaks the gate and forces the port to ship the dumped table
  instead of computing it. Also resolved on the way past, from the startup
  loader with ESP normalised across the root: section 03's assets are `spot.gfx`
  to A, `mask2.gfx` as the threshold, `jp09.gfx` on cue 1, `b2.mob` as mesh A
  and `sph1024.mob` as mesh B.

* **Verdict**: **NOT a fix claim** — nothing rendered section 03 yet, so there
  was no delta in any direction and no score is asserted. This is recovery plus
  its gate.

  ```
  node tools/run-gates.mjs zilog
  planned 22, executed 22, failed 0
  all gates green

  node tools/run-gates.mjs zilog --sabotage
  planned 22, executed 22, failed 0, sabotage bites 70, blind 0
  ```

* **Surfaced**: the difference between a generator that is *legal* and one that
  merely looks right is the re-measurement, not the derivation. If the gate ever
  fails on a different host the port ships the dump.

## #22 — 2026-08-31 — deformer: FUN_0040a298 is not a reset, and its reversed op does not matter

* **Target**: the Section 03 root ledger read the three `FUN_0040a298` calls as
  "reset mesh A / B / generated" — a label taken from the call graph, never from
  the body.

* **Evidence chain**: the body opens `FLD [0x0041f190]` / FSIN / FCOS and does
  an **FPATAN per vertex**. It is a per-frame spherical radial-wave deformer on
  the section-local clock, source `mesh+0x04` into destination `mesh+0x08`, and
  section 11 calls it too.

  ```
  phi   = f32(atan2(y, x))
  theta = f32(atan2(sqrt(x*x + f32(y*y)), z))
  r     = sqrt(z*z + x*x + f32(y*y))
  R     = r + 140.0f * sin(r*a + c + cos(r*b - d))
  (x,y,z)' = R * (cos(phi)sin(theta), sin(phi)sin(theta), cos(theta))
  ```

  The load-bearing half is which values are **rounded**: `a`, `b`, `c`, `phi`,
  `theta` and `y*y` are stored to float32 locals and re-read; `d`, `x*x`, `r`
  and `R` never leave the x87 stack. A port that keeps `phi` and `theta` in
  double is wrong by up to a float32 ulp of angle on every vertex, and at
  r = 800 that is pixels.

* **Landed**: `deformNativeMesh` in `software-renderer.js`,
  `mesh-deformer.json` (`zilog.mesh.deformer`),
  `extract-mesh-deformer-evidence.mjs`, `mesh-deformer.test.mjs`, FORMULAS
  MD-05. **And a correction to the first reading, caught by the test rather than
  by the author**: the `FSUB ST0,ST2` at `0x0040a347` was written up as the
  reversed-operand trap and given a sabotage mode. It is not one — the
  difference feeds FCOS, cosine is even, and IEEE subtraction is exactly
  antisymmetric, so `r*b - d` and `d - r*b` produce the same radius. The
  differential test written to prove the mode bit proved the opposite, and the
  mode had been "biting" only because it edited the extractor's own prose:
  **a blind gate wearing a green badge**. The mode is now `phase` — a sign error
  on `d`, `r*b + d`, which does change the value — and the unobservability is
  recorded as a fact in FORMULAS MD-05 so nobody re-derives it.

* **Verdict**: **NOT a fix claim** — no renderer consumed the deformer yet, so
  no score moved.

  ```
  node tools/run-gates.mjs zilog --sabotage
  planned 24, executed 24, failed 0, sabotage bites 76, blind 0
  ```

* **Surfaced**: a sabotage mode that mutates the extractor's prose instead of a
  measured value passes for a bite. The counter-measure that worked here was a
  differential test on the numbers; nothing structural yet prevents the class.

## #23 — 2026-08-31 — section 03: it renders, and the rings land where the original put them

* **Target**: section 03 rendered nothing. Sections 03–11 were 76.9 % of the
  show (#18) and the whole block was dark.

* **Evidence chain**: the chain that landed, and only the part with evidence —
  `spot.gfx` into A → generated ring mesh (#21) → `FUN_0040a298` deformer (#22)
  → projection with the section's **own** `zOffset` 6 and focal 100 → render
  mode 7 → `mask2.gfx` while the threshold is under 260 → present A. The asset
  identities stopped being a root-CFG inventory: `FUN_00401170` pushes each
  loader filename across its prologue, so a raw `[ESP + 0x170]` appears to hold
  **both** `kph2.mob` and `q1_.mob`; normalising every displacement to
  ESP-at-entry gives **58 slots with no asset owning two**, and the gate asserts
  that absence rather than assuming it. Section 03 reads six of them: `spot.gfx`
  to A, `mask2.gfx` as the threshold, `jp09.gfx` on cue 1, `b2.mob` as mesh A,
  `sph1024.mob` as mesh B, and `max_t2.gfx` as mesh A texture at `state+0x14`.

* **What the 54 % actually measures**, because half a frame of matching
  background is not a result: against the same 26 golden frames `spot.gfx`
  **alone** scores a mean of **51.04 %**. The rings add **1.68 points** on top,
  and the delta is **positive on every single frame** — a misplaced wireframe
  would *subtract*, since it overwrites correct background with white. That is
  what says the chain from generated mesh through deformer, animated centre,
  projection and mode 7 lands on the original's own ring pixels rather than
  merely being present.

* **Landed**: `main.js` dispatch, `section03-renderer.js`,
  `assets-slots.json` (`zilog.assets.slots`),
  `extract-asset-slots-evidence.mjs`, `section03-root.test.mjs`, and
  `section03-fidelity-check.mjs` at floor **0.53**. Absent by design and named
  in the code: `b2.mob` and `sph1024.mob`, their four unrecovered passes
  `FUN_0040bec7` / `FUN_0040c2a6` / `FUN_0040c40c` / `FUN_0040c14f`, the direct
  `FUN_0041479c` sprite, the four axis lines whose endpoint producers were still
  **U**, and the cue-1 `jp09.gfx` overlay.

* **Verdict**:

  ```
  node productions/zilog/work/verify/section03-fidelity-check.mjs
  section-03 golden frames: 26 at sectionBase 859.570723, 1 dropped as
    previous-section frames
  lit section-03 frames: 26  median identical: 54.32%

  node tools/inspect/sweep.mjs zilog --step=2
  38 samples across 4 parts
  median r 0.9179   median RMSE 19.93
    section-02  r 0.9916  ceiling 0.9968
    section-01  r 0.9203  ceiling 0.9278
    section-03  r 0.6405  ceiling 0.9033   <- new
    section-06  r 0.4347  ceiling 0.9574

  node tools/run-gates.mjs zilog --sabotage
  planned 26, executed 26, failed 0, sabotage bites 81, blind 0
  ```

  Baseline re-blessed in the same commit, on the green run above, because the
  sweep plan gained a part.

* **Surfaced**: the 0.53 floor guards a **partial** section — a PASS means "no
  worse", never "right". It is raised in the commit that lands the next pass,
  never by loosening it.

## #24 — 2026-08-31 — point cloud: the sphere DARKENS, and section 03 goes 0.6405 → 0.7553

* **Target**: the largest named absence from #23 — `sph1024.mob` and the two
  passes `FUN_0040bec7` / `FUN_0040c14f`, listed there as two unrecovered
  routines.

* **Evidence chain**: they are **not two passes**. They are one loop with the
  depth predicate inverted — `JBE` on `z <= 0` in the first, `JNC` on `z >= 0`
  in the second — and the root issues them either side of the mesh-A passes and
  the ring mesh. That makes the pair a **painter split**, and a vertex sitting
  exactly on `z = 0` is drawn by neither. The sprite they reach for submode 6 is
  `FUN_00414b2f`, `FUN_00414ec2`'s twin: same 8.8 rejection tests, same
  `step = 0x1000000/(2r)`, same sub-pixel phase, same `(320 - diameter)*4` row
  tail, same clipped-edge recurrences. That last one is **not** asserted from
  reading — a positional diff of the two streams is worthless, because one holds
  its clipped quantities in self-modified operand slots and the other in
  registers, so the instruction counts diverge at the first clamp. What *is*
  comparable is the multiset of screen-boundary constants each path tests
  against, and 319 / 320 / 199 / 200 / 250 plus the column floor 2 appear with
  **identical counts** in both. S2-PC's geometry carries over on that basis
  rather than on faith.

* **The difference that matters is the blend.** `FUN_00414ec2`
  saturating-**adds** a scaled coverage; `FUN_00414b2f` saturating-**subtracts**
  the raw byte from B, G and R. The sphere reads as **dark** dots on a bright
  picture. Porting it as "the section-02 sprite with another table" would have
  brightened exactly the pixels the original darkens — worse than drawing
  nothing, while looking like progress. One more thing fell out: `FUN_0040ab71`
  picks its **source** on the mode — modes 0 and 2 read `mesh+0x08`, everything
  else reads `mesh+0x04`, all write `mesh+0x08`. Section 03 therefore has three
  different chains at once: mesh A (mode 0) runs deformer then transform, mesh B
  (mode 9) reads the model and **discards** what the deformer just wrote, and
  the generated mesh (mode 7) is never transformed and keeps it.

* **Landed**: `drawNativePointCloudHalf` and the sprite in
  `software-renderer.js`, `section03-point-cloud.json`
  (`zilog.section03.point-cloud`), `extract-point-cloud-evidence.mjs`,
  `point-cloud.test.mjs`, FORMULAS rows, and floor raised to **0.55**.
  The table was recorded as `FUN_00404ee0`'s — separable, a product of two
  cosines, floor 16 rather than zero — **which #25 shows was wrong.**

* **Verdict**:

  ```
  node tools/inspect/sweep.mjs zilog --step=2
  median r 0.9203 (was 0.9179)
    section-02  r 0.9916  ceiling 0.9968  headroom -0.0052
    section-01  r 0.9203  ceiling 0.9278  headroom -0.0075
    section-03  r 0.7553  ceiling 0.9033  headroom -0.1480   (was 0.6405)
    section-06  r 0.4347  ceiling 0.9574  headroom -0.5227

  node productions/zilog/work/verify/section03-fidelity-check.mjs
  lit section-03 frames: 26  median identical: 55.38%   (was 54.32%)

  node tools/run-gates.mjs zilog --sabotage
  planned 28, executed 28, failed 0, sabotage bites 87, blind 0
  ```

  Floor raised to 0.55 on that green run; baseline re-blessed in the same
  commit.

* **Surfaced**: **the two metrics disagree, and the disagreement is the
  finding.** The same change moved r by eleven points and byte-identical by one.
  r rewards putting the structure in the right place; byte-identical punishes
  every sub-pixel difference within it. Both are recorded; neither is adjusted.

## #25 — 2026-08-31 — overlay: the glow, the cross, and the table I had wrong — 0.7553 → 0.8554

* **Target**: the remaining named absences from #23 — the direct `FUN_0041479c`
  sprite and the four axis lines whose endpoint producers were still **U** — and
  the fact that section 03 existed only behind `?inspect=1` and the `__zilog`
  console API.

* **Evidence chain**: `FUN_0041479c` is the **third** emission of one sprite
  generator. Same clip geometry as `FUN_00414b2f` and `FUN_00414ec2` — the three
  clipped paths test against the same multiset of screen-boundary constants —
  and the only thing separating a glow from a hole is **ADD against SUB**.
  Section 03 calls it once, radius 70 at the camera centre. The four line
  endpoints stop being U: the root pushes five cdecl arguments between
  consecutive `FUN_00413fdb` calls, so the same `[ESP + n]` names a different
  slot at each of them; normalised, all **eight** coordinate loads resolve to
  the one camera centre. The four arms are a cross through it, each running from
  a viewport edge to the middle with the lit end alternating.

* **And the sprite table was wrong in #24, with a green gate over it.** There
  are four table builders at startup, and the sprite's was identified by the
  allocation nearest the caller — `FUN_00404ee0`'s separable cosine table, floor
  16. Tracing the *pushed argument* instead: `0x00401313` carves
  `base + 0x20000` out of a 1 MB block, `0x00401365` pushes **that**, and the
  routine that receives it is `FUN_00404b80` — the radial falloff section 01
  already builds. The alignment settles it independently: the sprites index
  their table by overwriting BL and BH of the pointer, which only works on a
  64K boundary, and a plain malloc is not one.

  ```
  wrong table (FUN_00404ee0, separable):  52.81%
  right table (FUN_00404b80, radial):     86.18%
  ```

  It was invisible until this pass, and that is the instructive part: a radius-3
  dot only ever reads the **peak** of the table, where any plausible falloff
  looks the same, so the point cloud measured positive on every frame with the
  wrong table. It took a radius-70 sprite to expose it.

* **Landed**: `section03-overlay.json` (`zilog.section03.overlay`),
  `extract-section03-overlay-evidence.mjs`, the glow and cross in
  `section03-renderer.js`, the corrected table in `software-renderer.js`,
  FORMULAS S3-PC07 corrected in place and saying which table it used to name,
  and floor raised to **0.85**. Section 03 also now runs in the **browser**: the
  playback loop was gated on `order < 14` and branched between sections 01 and
  02 only, and it now dispatches through order 19, capturing `sectionBase` on
  the frame that first crosses in — the form S3-R01 describes. That capture is
  frame-rate dependent by construction (two oracle runs measured it **8.4 rows**
  apart), so this reproduces how the original does it rather than pretending
  there is one authentic number. It is live-playback state only; the inspector
  adapter still derives T from the section start, because `render()` there must
  stay a pure function.

* **Verdict**:

  ```
  node tools/inspect/sweep.mjs zilog --step=2
  median r 0.9203
    section-02  r 0.9916  ceiling 0.9968  headroom -0.0052
    section-01  r 0.9203  ceiling 0.9278  headroom -0.0075
    section-03  r 0.8554  ceiling 0.9033  headroom -0.0479   (was 0.7553)
    section-06  r 0.4347  ceiling 0.9574  headroom -0.5227

  node productions/zilog/work/verify/section03-fidelity-check.mjs
  lit section-03 frames: 26  median identical: 86.18%   (was 55.38%)

  node tools/run-gates.mjs zilog --sabotage
  planned 29, executed 29, failed 0, sabotage bites 94, blind 0
  ```

  Floor raised to 0.85 on the green run above; baseline re-blessed in the same
  commit.

* **Surfaced**: what is left in section 03 is mesh A — `b2.mob` through
  `FUN_0040c2a6` and `FUN_0040c40c`, still **U**. The 0.85 floor still guards a
  **partial** section: a PASS means "no worse", never "right".

## #26 — 2026-09-05 — ledger-sync: the ledgers said "sections 03–11 render nothing" long after they did

* **Target**: three documents that had gone stale against the tree, and nothing
  else. `FIXLOOP_LOG.md` stopped at #19 while six commits with measured numbers
  had landed; `PIPELINE.md`'s "Adoption blockers" paragraph and `ADOPTION.md`
  line 21 and its "## Sections 03–11" section still asserted that sections
  03–11 render nothing; and the `main.js` comment above the section-03 dispatch
  still called `FUN_0040bec7` / `FUN_0040c14f` unrecovered. No port code, no
  gate, no threshold.

* **Evidence chain**: every number in entries #20–#25 is transcribed from the
  body of the commit it logs (`git show --stat --format=%b` of `6cfdb2f`,
  `fa24c27`, `4395d18`, `88b7295`, `5f04e2a`, `6a5b2f8`) and from the claim
  files those bodies name — nothing recomputed, nothing invented. The medians
  and floors written into `PIPELINE.md` and `ADOPTION.md` were read back out of
  the gate headers that own them, not out of the commit bodies:
  `section03-fidelity-check.mjs:56` "MEASURED 2026-08-31 … median 0.8618 over
  26 lit frames" with `FLOOR` default `0.85` at `:68`, and
  `section06-fidelity-check.mjs:55` "median 0.5015 over 34 lit frames" with
  `FLOOR` default `0.49` at `:61`. The corrected `main.js` comment is held to
  the bytes: `0040bf1d FCOMP dword ptr [0x0041d2c0]` / `0040bf25 SAHF` /
  `0040bf26 JBE 0x0040bfff` skips `z <= 0.0f`, and `0040c1a5 FCOMP dword ptr
  [0x0041d2c0]` / `0040c1ad SAHF` / `0040c1ae JNC 0x0040c28a` skips `z >= 0.0f`
  — one loop with the depth predicate inverted, which is `zilog.section03.point-cloud`
  (`[0x0041d2c0]` pinned as float `0` in `point-cloud-evidence.json`), i.e.
  `drawNativePointCloudHalf`, not two unrecovered functions. Gate names
  touching these documents by hash pin: `evidence-registry`, `pipeline-evidence`,
  `line-primitive`, `mode4/6/8`, `rect`, `s04-field`, `s06-accumulate`,
  `section01-pipeline-evidence`, `section03-mesh-evidence`, `section06-evidence`.

* **Landed**: entries #20–#25 in this file; the "Adoption blockers" paragraph of
  `PIPELINE.md`; `ADOPTION.md` line 21 and the "## Sections 03–11" section; the
  comment block at `main.js:323`; and forced sha256 re-pins in the claim records
  that pin those three documents (`line-primitive`, `clock-T`, `mode6`, `mode8`,
  `section01-pipeline`, `section03-mesh`, `section06-bounds`). Zero executable
  lines changed.

* **Verdict**: measurement, not regression; baseline untouched. No claim block
  was composed, because the tree is red:

  ```
  node tools/run-gates.mjs zilog --sabotage
  planned 39, executed 39, failed 1, sabotage bites 126, blind 0
  FAIL  shell-boot (exit 1)
        AssertionError [ERR_ASSERTION]: animation clock is still
        buffer-quantised: 1 states in 500 ms
            at productions/zilog/work/verify/shell-boot.mjs:146:10

  npm run verify:zilog
  planned 39, executed 39, failed 1

  node tools/inspect/claim.mjs zilog
  FAIL  1 gate(s) red in the record (shell-boot) — no claim from a red tree
  ```

  Both of `shell-boot`'s sabotage modes still bit (`cover`, `clock`, each exit
  1), so the gate is failing, not blind. This unit changed a comment block, three
  markdown files and a set of sha256 fields; none of those can move a live-clock
  cadence measurement, so attribution is **UNKNOWN** and belongs to whichever
  unit rewrote `main.js` `animateStatus` / `audio.js`. Next probe: sample
  `window.__zilog.tracker().animationRow` over 2 s against HEAD's `audio.js` and
  `main.js` versus the working tree's, and read the page console before the
  cadence assertion.

* **Surfaced**, from the verifier pass over this unit:
  - `shell-boot` is red in this tree and no claim block may be composed from it
    until that is settled (above).
  - `PIPELINE.md:197–206` now contradicts the paragraph this unit rewrote: the
    Section 03 subsection still says the MOB/GFX names "remain a root-CFG
    inventory until their startup loader slots are traced" and that the dynamic
    line endpoints "remain **U** and block implementation", both false since
    `88b7295` (`zilog.assets.slots`, 58 slots), `5f04e2a` and `6a5b2f8`.
  - `section03-fidelity-check.mjs:9–12` still calls the four axis lines and the
    glow "absent by design"; they landed in `6a5b2f8`. Out of scope here ("no
    gate change") — for the next gate-touching unit.
  - `FIXLOOP_LOG.md` #23 says spot.gfx alone scores a mean of **51.04 %**;
    `section03-fidelity-check.mjs:63` says **52.02 %**. The entry transcribes
    commit `88b7295` verbatim, so two committed sources disagree and neither
    states which frame set or which statistic it means.
  - `ADOPTION.md:21` still opens "section 02 remains a provisional diagnostic"
    while `ADOPTION.md:74–76` records 99.15 % identical at floor 0.985.
  - The re-pin rewrote the claim JSON files whole (em/en dashes re-serialised as
    `—` / `–`), not only their `sha256` fields. Semantically identical
    and `evidence-check` PASSes, but a repin script that rewrites every byte of
    an evidence record could silently drop or reorder a field.
  - A concurrent writer touched `overlay.json` / `overlay-evidence.json` /
    `extract-overlay-evidence.mjs` during the implementer's session; any gate run
    in this tree can be a torn read until the units are serialised.

## #27 — 2026-09-05 — clock-T: the live player finally has a sectionBase, and T is not G

* **Target**: the section-local clock in the LIVE player only. `ADOPTION.md`
  "The live player still has no sectionBase" recorded that `audio.js` exposed a
  single `animationRow` (= G) and `main.js` passed it as both `animationRow` and
  `globalRow`, so every T-role consumer in the already-ported sections 01/02/03/06
  was being driven by the absolute clock. No section was newly adopted, no
  threshold was set or moved, and the inspect adapter's `render()` was not
  touched.

* **Evidence chain**: the rebase is PROVEN by gate `clock-sites`
  (`extract-clock-sites.mjs`) and re-derived by the new gate `clock-T-evidence`
  (`extract-clock-T-evidence.mjs`) with six sabotage modes. Sampler
  `FUN_004010a0`: `004010e7 FILD qword [ESP+0xc]` → `004010f3 FMUL double
  [0x0041d0f8]` → `0040110f FST` (non-popping) `double [0x0041f1e8]` (= G) →
  `00401115 FLD double [0x0041e000]` → `00401124 FMUL ST1` → `0040112e FSUB
  double ptr [0x0041f1f8]` — a plain `FSUB`, so `ST0 = G − base`, not the
  reversed form — → `00401134 FSTP double [0x0041f190]` (= T). Nine base writers
  `FSTP double ptr [0x0041f1f8]` at `0x00401902`, `0x00401bc4`, `0x0040214c`,
  `0x00402648`, `0x00402bc5`, `0x00402ee9`, `0x00403460`, `0x004037a2`,
  `0x00404694`, over eleven sections, so sections 09 and 10 carry section 08's
  base; init `MOV [0x0041f1f8],0` at `0x00401870`. Loop bounds from the entry /
  exit `CMP` immediates (`0x004018ff`…`0x00404673` / `0x00401b9c`…`0x00404a53`)
  give `[0,5) [5,14) [14,19) [19,23) [23,27) [27,31) [31,35) [35,41) [41,49)
  [49,51) [51,60)` = `sync.js ZILOG_SECTIONS`; every exit test reads
  `[0x0041f1d4]` sampled at the loop head, so the crossing frame is rendered by
  the OUTGOING loop at the OLD base — which is exactly the order `sample()`
  implements (pre-rebase view returned, rebase applied after). Role split:
  `grep -c 0x0041f1e8` = 25 = 1 `FST` + 9 writer `FLD`s + 15 ramp `FLD`s, and
  `grep -c 0x0041f190` = 120 = 1 store + 119 T reads, so "G is read by exactly
  the fifteen `FUN_00401040` ramps" is a counted fact, not an assertion. Ramp
  `FUN_00401040` divides with `def9 FDIVP ST(1),ST(0)` at `0x00401082`, i.e.
  `(t1−t0)` into the numerator, and takes all five parameters as `float ptr` —
  hence the `Math.fround` at the three `mapClamped` call boundaries. Gates:
  `clock-sites`, `clock-T-evidence` (sabotage `fsub`, `writers`, `boundary`,
  `carry`, `role`, `runtime` — each SEEN to exit 1, control exit 0),
  `clock-T-state` (`clock-T.test.mjs`, 12/12 pass), `evidence-registry`.

* **Landed**: `audio.js` (`ZILOG_SECTION_BASE_WRITERS`, `ZilogSectionClock`,
  `state().globalRow`), `main.js` (module-level `sectionClock`, `animateStatus`
  dispatch on `clock.sectionId`, T fed to `openingCamera` localRow,
  `showSimulcra` animationRow, `showSection03` sectionRow, `showSection06`
  localRow; G kept for every `mapClamped` threshold),
  `software-renderer.js` / `section03-renderer.js` / `simulcra-renderer.js`
  (`mapClamped` f32 argument boundary), `work/verify/clock-T.test.mjs`,
  two `gates.json` entries, `work/evidence/claims/clock-T.json` (+ mechanical
  sha256 re-pins in `section01-pipeline.json`, `section03-mesh.json`,
  `section06-bounds.json`), and the `FORMULAS.md` / `PIPELINE.md` /
  `ADOPTION.md` rows.

* **Verdict**: measurement, not regression; baseline untouched. No claim block
  was composed, because the tree is red:

  ```
  node tools/run-gates.mjs zilog --sabotage
  planned 39, executed 39, failed 1, sabotage bites 126, blind 0
  FAIL  shell-boot (exit 1)
        AssertionError [ERR_ASSERTION]: animation clock is still
        buffer-quantised: 1 states in 500 ms
            at productions/zilog/work/verify/shell-boot.mjs:146:10

  npm run verify:zilog
  planned 39, executed 39, failed 1

  node tools/inspect/claim.mjs zilog
  FAIL  1 gate(s) red in the record (shell-boot) — no claim from a red tree
  ```

  No fidelity floor was set or moved. All four slow fidelity gates were run
  individually on this tree and every median is identical to the pre-unit tree,
  which is the expected result: they render through `window.__demo.render()`,
  whose T derivation this unit did not touch.

  ```
  node productions/zilog/work/verify/section01-fidelity-check.mjs
  cue-0 lit frames: 40  median identical: 99.68%  median r: 0.9998
  PASS  section 01 holds at or above the measured floor 99.50%          EXIT=0

  node productions/zilog/work/verify/section02-fidelity-check.mjs
  lit section-02 frames: 44  median identical: 99.15%
  PASS  section 02 holds at or above the measured floor 98.50%          EXIT=0

  node productions/zilog/work/verify/section03-fidelity-check.mjs
  lit section-03 frames: 26  median identical: 86.18%
  PASS  section 03 has not regressed below 85.00% — NOT an adoption:
        mesh A and its two face passes are still unported               EXIT=0

  node productions/zilog/work/verify/section06-fidelity-check.mjs
  lit section-06 frames: 34  median identical: 50.15%
  PASS  section 06 has not regressed below 49.00% — NOT an adoption:
        this section is known wrong (see PIPELINE.md)                   EXIT=0
  ```

  A PASS on sections 03 and 06 means no worse, never right.

  `shell-boot` is red and both of its sabotage modes still bit (`cover`,
  `clock`, each exit 1), so the gate is failing, not blind. It was reproduced
  identically on a clean `git archive HEAD` export, so it predates this unit;
  the instrumented cause is `AudioContext.currentTime` frozen after one
  256-frame render quantum in this headless Chrome, upstream of `audio.js`.
  Attribution is environment/harness, and it is the same red recorded in #26.

* **Surfaced**, from the verifier pass over this unit:
  - `clock-T-state` declares no sabotage mode, so `run-gates.mjs --sabotage` /
    `npm run test:gates-bite` never re-run it and cannot detect it going blind.
    `run-gates.mjs:142` gates the bite on `gate.sabotage`. Repo-wide: every
    `*-state` gate in this manifest is in the same position, but
    `docs/EVIDENCE.md` rule 6 is not met by any of them.
  - T is built by the original from the EXTENDED `moduleSeconds` left in ST(0)
    by the non-popping `FST` at `0x0040110f`, while the port computes G as a
    double product and subtracts a double base. Below f32 for every consumer
    that frounds, but `section06-renderer.js:100–102` consumes T in doubles.
    Carried honestly as `unresolved.extended-vs-double-product`; UNKNOWN. Next
    probe: log the raw MiniFMOD millisecond integer beside both doubles.
  - `clock-T.test.mjs:57 RUNTIME_TOLERANCE = 2e-6` because `frames.idx` prints
    six decimals, where an exact comparison was available: `winmmstub.c:755`
    already has a `T_bits_hi T_bits_lo` print path in another dump mode.
  - `main.js:468–469` (the inspect adapter, pre-existing at HEAD) still says
    "The frame fades only past effect row 1968, which is beyond this section".
    That is FALSE and was measured: `FADE_AFTER_EFFECT_ROW = 0x7b0 = 1968`,
    section 06 is orders `[27,31)`, `ana.xm` patterns 27–30 are 64 rows each, so
    max `E = 30*64+63 = 1983` and rows 49–63 of order 30 do cross the gate at
    `0x00402f56`. The live-loop copy of the sentence was corrected by this unit;
    the adapter copy belongs to `zilog.section06.bounds` and was left alone.
  - `extract-clock-T-evidence.mjs:103–107` exits 77 only when `frames.idx` is
    absent; a missing (gitignored) unpacked executable throws `ENOENT` and exits
    1, so on a fresh clone the gate reads as a failed property rather than an
    absent precondition. 23 of the 25 zilog extractor gates share this shape.
  - An unknown `ZILOG_CLOCK_T_SABOTAGE` value is silently a control run
    (`=bogus` exits 0), so a typo in `gates.json` would read as a bite.
  - The show's end is the section-11 head guard `CMP EAX,0x2 ; JLE 0x00404a5c`
    at `0x004046a0`, but the port ends on `player.loops > 0` — same frame in
    practice, different predicate. Relatedly the original's `moduleSeconds`
    keeps counting across the module wrap while the port's `zilogFmodMs` would
    rewind; unobservable only because playback stops, so "G is monotone" is
    enforced in the recording and not on the live G producer.
  - Still absent by authorization, each named: `FUN_0040a6e5` (the T reader
    section 06 calls at `0x00403030`) is UNRECOVERED; section 06's intensity
    fade accumulator is a known absence of `zilog.section06.bounds`; sections
    04, 05 and 07–11 have no renderer and are not driven; `b2.mob` /
    `FUN_0040c2a6` / `FUN_0040c40c` and the cue-1 `jp09.gfx` overlay remain U.

## #28 — 2026-09-05 — mode 6: the edge-and-winding line pass, recovered but wired to nothing

* **Target**: the mesh render-mode dispatcher's mode-6 body, `FUN_0040b44b` at
  `0x0040b532` through its exit, including the line-primitive call at
  `0x0040b610`. Recover what the body iterates, the exact per-element argument
  production for the line call (`x1,y1,x2,y2`, the AL/AH intensity pair), the
  16.16 conversions, which arrays at which object offsets, the depth/visibility
  rejection, and how the submode word is read. No section was adopted, no
  threshold was set or moved, and `window.__demo.render()` was not touched.

* **Evidence chain**: dispatch `0x0040b45a CMP EAX,5` / `0x0040b45d JNZ
  0x0040b529` / `0x0040b529 CMP EAX,6` / `0x0040b52c JNZ 0x0040b674` → body
  `0x0040b532`. Prologue: `mesh=[ESI]` (`0x0040b532`), `projected=[mesh+0x44]`
  (`0x0040b535`), `CALL FUN_0040b23b` (`0x0040b53b`, the winding refill of
  `mesh+0x4c`), `submode=[renderer+0x20]` (`0x0040b542`) → `[EBP-0x1c]`,
  `shade=[mesh+0x48]` (`0x0040b549`), `edgeCount=[mesh+0x3c]` (`0x0040b54c`),
  `faceWinding=[mesh+0x4c]` (`0x0040b54f`), `edges=[mesh+0x40]` (`0x0040b555`),
  `adjacency=[mesh+0x38]` (`0x0040b558`); `TEST EDX` / `JLE 0x0040bd01`
  (`0x0040b55b` / `0x0040b560`) is the non-positive-count exit. The loop indexes
  windings by the ADJACENCY pair (`0x0040b586`, `0x0040b588`, the folded
  `[EBP+8]=adjacency-edges` at `0x0040b572` with `EBX=edges+4` at `0x0040b575`)
  and points by the EDGE pair (`v1=[EBX-4]` at `0x0040b5a9`, `v2=[EBX]` at
  `0x0040b5ac`). Rejection chain `0x0040b591`–`0x0040b5a3`, all nine sign pairs
  walked: skip iff `(w1>0 && w2>0) || (w1<0 && w2<0)`; a zero winding always
  draws. Intensity: `shade[v1]` `0x0040b5b6` → `_ftol`, `shade[v2]`
  `0x0040b5c7` → `_ftol`, then `SHL EAX,8` (`0x0040b5e0`) / `OR` (`0x0040b5e3`)
  = `(i2<<8)|i1`, unmasked and unscaled. Coordinates `y2 0x0040b5d8`,
  `x2 0x0040b5ee`, `y1 0x0040b5f8`, `x1 0x0040b603`, each `FMUL ST(0),ST(1)`
  (`d8c9`, the multiplier being the `65536` double at `0x0041d258` read from the
  PE) then `_ftol` — truncation toward zero, 16.16. `0x00407036` is
  `ff2534d04100` = `JMP [0x0041d034]`, the MSVCRT `_ftol` IAT slot pinned by
  `extract-pipeline-evidence.mjs:292–300`. Pushes are `pair,y2,x2,y1,x1` with
  `ADD ESP,0x14` at `0x0040b65a`, i.e. cdecl `(x1,y1,x2,y2,pair)`. Cursors
  `+8/+8` (`0x0040b65d`/`0x0040b661`), `DEC`/`JNZ` (`0x0040b664`/`0x0040b667`),
  `FSTP ST0` exit (`0x0040b66d`). Submode split `0x0040b5cf CMP
  [EBP-0x1c],0x5` / `0x0040b5d6 JZ 0x0040b617`: the two branches are
  instruction-for-instruction identical except the call target — `0x0040b610
  CALL 0x00413d11` (PROVEN, `zilog.line-primitive`) versus `0x0040b64f CALL
  0x00414257` (UNRECOVERED). No `FDIVR`/`FSUBR`/`FPATAN`/`FIST`/`FSTP dword` in
  the body; the only x87 ops are `FLD`, `FMUL ST1`, `FSTP ST0` and `_ftol`.
  Gates: `mode6-evidence` (`extract-mode6-evidence.mjs --check`, sabotage
  `submode`, `primitive`, `intensity`, `rejection`, `scale`, `stride`, `arrays`
  — each SEEN to exit 1, control exit 0, and an unknown mode name exits 0 as a
  control), `mode6-state` (`mode6.test.mjs`, 8/8 pass), `line-primitive`,
  `render-modes`, `evidence-registry`.

* **Landed**: `software-renderer.js` (`meshMode6LineArguments`,
  `drawMeshMode6`), `work/re/extract-mode6-evidence.mjs` +
  `work/re/mode6-evidence.json`, `work/verify/mode6.test.mjs`, two `gates.json`
  entries, `work/evidence/claims/mode6.json`, and the `FORMULAS.md` (M6-01…
  M6-06) / `PIPELINE.md` / `ADOPTION.md` rows.

* **Verdict**: measurement, not regression; baseline untouched. No claim block
  was composed, because the tree is red:

  ```
  node tools/run-gates.mjs zilog --sabotage
  planned 39, executed 39, failed 1, sabotage bites 126, blind 0
  FAIL  shell-boot (exit 1)
        AssertionError [ERR_ASSERTION]: animation clock is still
        buffer-quantised: 1 states in 500 ms
            at productions/zilog/work/verify/shell-boot.mjs:146:10

  npm run verify:zilog
  planned 39, executed 39, failed 1

  node tools/inspect/claim.mjs zilog
  FAIL  1 gate(s) red in the record (shell-boot) — no claim from a red tree
  ```

  No fidelity gate was added, run or moved, and none could be: mode 6 is not a
  section root, and `grep -rn "MeshMode6\|drawMeshMode6"
  productions/zilog/web/js/` returns nothing outside `software-renderer.js`, so
  no section renders it and there is no port output to measure a floor against.
  Both `mode6-evidence` and `mode6-state` are `ok`. `shell-boot` is the same red
  recorded in #26 and #27, both of its sabotage modes still bit (`cover`,
  `clock`, each exit 1) so the gate is failing and not blind, and it is
  unreachable from this unit's two unreferenced exports.

* **Surfaced**, from the verifier pass over this unit:
  - The claim asserts the `FUN_0040b23b` winding refill (`0x0040b53b`) as
    behaviour and does not list it under EXCLUDED, yet both marked symbols take
    `faceWinding` as a caller-supplied input. The source comment justifies that
    by saying the only existing port (`nativeFaceWinding`) is stride-3 and
    re-deriving from a stride-2 array is out of scope — that is factually wrong:
    `meshFaceAreas` (`software-renderer.js:1024`, `zilog.mode4` [PROVEN],
    `FORMULAS` M4-01) IS `FUN_0040b23b` over the stride-2 `mesh+0x44` array
    (`0x0040b245 MOV EDI,[EAX+0x44]`; `0x0040b25f FLD float ptr [EDI + EAX*0x8]`;
    `0x0040b299 FSUBP`; `0x0040b29b CALL 0x00407036`; `0x0040b2a6 MOV [EBX],EAX`).
    `claims/mode6.json` `dependsOn` omits `zilog.mode4`. A caller supplying
    windings from anything else feeds the proven rejection an unproven input.
  - `software-renderer.js:800–801` (`faceWinding[adjacency[edge * 2]] | 0`): an
    out-of-range adjacency index — including the `-1` that `unresolved[4]` says
    `FUN_0040d327` may leave in a boundary edge's second slot — coerces
    `undefined` to `0` and therefore always DRAWS. The original reads the int32
    outside `mesh+0x4c` (`0x0040b58e MOV ECX,[EDI + ECX*4]`), sign UNKNOWN.
    Neither the evidence `domain` string nor the claim states an index-range
    precondition, so the port has chosen a behaviour the bytes do not support.
    It should be a stated precondition or a throw, as `meshFaceAreas` does.
  - `extract-mode6-evidence.mjs:493–494` (`callSiteSubmode`): the linear ESP
    walk models `ADD ESP,imm` as `esp -= imm` and `SUB ESP,imm` as `esp += imm`
    — the reverse of the real direction given `PUSH` is `esp -= 4` — and does
    not model callee-popped arguments. Latent only: none of the four call-site
    windows (`0x00402941`–`0x00402956`, `0x0040480b`–`0x00404850`,
    `0x00403ba8`–`0x00403c04`, `0x00404099`–`0x004040cf`) contains `ADD/SUB
    ESP`, and all four were re-walked by hand to the recorded results. The model
    would mis-resolve any window with a cdecl cleanup.
  - The oracle tuples the state gate consumes come from a hand-written JS model
    (`mode6Calls`, `:519–541`), not from the abstract-interpretation output
    (`argsA`), and nothing asserts the two agree. So `intensity`, `arrays`,
    `scale` and `rejection` bite only through the "`mode6-evidence.json` is
    stale; regenerate it first" comparison, and `rejection` additionally
    disables the closed-form-vs-derived check (`:429 sab !== 'rejection'`). All
    seven modes were SEEN to exit 1 with the control at 0, so none is blind, and
    this mirrors the `extract-section03-mode7-evidence.mjs` `oracle()`
    precedent — but it is a weaker bite than a named assertion.
  - `mode6.test.mjs:190–224` asserts, under an `EVIDENCE-TEST: zilog.mode6
    [PROVEN]` marker, two invariants with no provenance in the executable:
    `lit(blank) === 0` at submode 5 is a port-only absence (the original
    rasterises through `FUN_00414257` at `0x0040b64f`), and `sites['09'] ===
    null` / `sites['10'] === null` pin UNKNOWN as an invariant, so the test must
    be edited the moment the probe resolves them. AGENTS.md: never introduce an
    invariant merely because it would be desirable.
  - Still absent by authorization, each named: `FUN_00414257`
    (`0x00414257`–`0x0041479a`, 1348 bytes, sole call site `0x0040b64f`) has NO
    evidence record, so SECTION 04 (`0x00402956`, which sets submode 5 at
    `0x0040294e`) CANNOT BE DRAWN; sections 09 (`0x00403c04`) and 10
    (`0x004040cf`) write only the mode word, so their submode — and therefore
    their primitive — is UNKNOWN (`callSites['09']`/`['10']` are `null`);
    section 11 (`0x00404850`) is the only site proven to set submode 0, but its
    three input arrays (`mesh+0x38`, `mesh+0x44`, `mesh+0x48`) have producers
    outside `zilog.mode6`. Next probes, in order: the `ZILOG_DUMP_MODE6`
    `winmmstub` hook on return VA `0x0040b5d3` recording `[EBP-0x1c]` (settles
    09/10 and replaces the two `null` assertions with measured values); an
    extractor over `FUN_0040d327` for what a boundary edge leaves in
    `adjacency[2i+1]`; then `FUN_00414257`, the twelfth line primitive and the
    single thing standing between this claim and section 04.

## #29 — 2026-09-05 — mode 8: the flat two-endpoint line pass, recovered but wired to nothing

* **Target**: the mesh render-mode dispatcher's mode-8 body, `FUN_0040b44b` at
  `0x0040b706` through its exit, including the line-primitive call at
  `0x0040b7a3`. Recover what the body iterates, the exact per-element argument
  production for the line call (`x1,y1,x2,y2`, the AL/AH intensity pair), the
  16.16 conversions, which arrays at which object offsets, and the rejection
  tests (there are none). Callers are section 08 (`0x004038fc`) and section 11
  (`0x004048a0`). No section was adopted, no threshold was set or moved, and
  `window.__demo.render()` was not touched.

* **Evidence chain**: dispatch `0x0040b453 MOV ESI,[EBP+8]` / `0x0040b457 MOV
  EAX,[ESI+0x1c]` / `0x0040b6fd CMP EAX,8` / `0x0040b700 JNZ 0x0040b7bd` → body
  `0x0040b706`, 56 instructions in `0x0040b706`–`0x0040b7bd`. Mode word written
  by section 08 at `0x004038e9 MOV [ESP+0x4c],8` (Δ=0x1c from `LEA
  EAX,[ESP+0x30]` at `0x004038e5`) and by section 11 at `0x00404884 MOV
  [ESP+0x12c],8` (Δ=0x1c from `LEA EDX,[ESP+0x110]` at `0x0040487d`); both
  sites independently recorded in `render-modes.json`. Count test `0x0040b714
  TEST EDX,EDX` / `0x0040b71c JLE 0x0040bd01` is signed. Per element:
  `i0=[EAX]` (`0x0040b732`), `i1=[EAX+4]` (`0x0040b734`), both scaled by the
  8-byte slot (`0x0040b739 SHL EAX,3`, `0x0040b73c SHL ESI,3`); coordinates
  `x1,y1` from `i0` and `x2,y2` from `i1` out of the projected array
  (`mesh+0x44`), intensities out of `mesh+0x48` — four `FMUL double ptr
  [0x0041d258]` at `0x0040b769`/`0x0040b779`/`0x0040b788`/`0x0040b796`, the
  constant read from the PE as `65536`, then `_ftol`, i.e. truncation toward
  zero, 16.16. Intensity pair `0x0040b755 SHL EDX,8` / `0x0040b76f OR ECX,EAX`
  / `0x0040b771 PUSH ECX` = `(trunc(shade[i1])<<8)|trunc(shade[i0])`, full
  32-bit and UNMASKED — no `AND ...,0xff`, no clamp, no scale. Zero calls to
  `FUN_0040b23b`, zero reads of `mesh+0x4c`, zero visibility/backface/degenerate
  tests: one line call per element unconditionally. Cursor `0x0040b7a8 ADD
  [EBP+8],8`, cdecl cleanup `0x0040b7ac ADD ESP,0x14`, `DEC [EBP-0x10]` / `JNZ
  0x0040b72c`. `0x00407036` is `ff2534d04100` = `JMP [0x0041d034]`, the MSVCRT
  `_ftol` IAT slot pinned by `extract-pipeline-evidence.mjs`. x87 audit of the
  range: NO `FSTP dword`, NO `FDIVR`/`FSUBR`/`FPATAN`/`FIST`/`FISTP` — only
  `FLD`, `FMUL` by an exact power of two, and `_ftol`, so `shared/fp/x87.mjs` is
  correctly not imported. Consumption of the unmasked pair by the proven
  primitive: `0x00413d22 MOV EAX,[EBP+0x18]` / `0x00413d25 OR AX,AX` /
  `0x00413d28 JZ` / `0x00413d2e MOVZX EDX,AH` / `0x00413d3a MOVZX EAX,AL`
  (`zilog.line-primitive`, PROVEN, depended on). Producers of `mesh+0x48`:
  `FUN_0040c877` (sole call site `0x004038bf`) and `FUN_0040c780` (sole call
  site `0x004045ba`), both allocating `[mesh+0x00]<<3` and storing one float32
  per 8-byte slot. Gates: `mode8-evidence` (`extract-mode8-evidence.mjs
  --check`; sabotage `endpoints`, `intensity`, `mask`, `stride`, `reject` — each
  SEEN to exit 1, control exit 0), `mode8-state` (`mode8.test.mjs`, 7/7 pass),
  `line-primitive`, `render-modes`, `evidence-registry`.

* **Landed**: `software-renderer.js` (`meshMode8LineArguments`,
  `drawMeshMode8`), `work/re/extract-mode8-evidence.mjs` +
  `work/re/mode8-evidence.json`, `work/verify/mode8.test.mjs`, two `gates.json`
  entries, `work/evidence/claims/mode8.json`, and the `FORMULAS.md` (M8-01…
  M8-06) / `PIPELINE.md` / `ADOPTION.md` rows.

* **Verdict**: measurement, not regression; baseline untouched. No claim block
  was composed, because the tree is red:

  ```
  node tools/run-gates.mjs zilog --sabotage
  planned 39, executed 39, failed 1, sabotage bites 126, blind 0
  FAIL  shell-boot (exit 1)
        AssertionError [ERR_ASSERTION]: animation clock is still
        buffer-quantised: 1 states in 500 ms
            at productions/zilog/work/verify/shell-boot.mjs:146:10

  npm run verify:zilog
  planned 39, executed 39, failed 1

  node tools/inspect/claim.mjs zilog
  FAIL  1 gate(s) red in the record (shell-boot) — no claim from a red tree
  ```

  No fidelity gate was added, run or moved, and none could be: mode 8 is not a
  section root, and `grep -rn "Mode8\|mode8" productions/zilog/web/` returns
  only the two definitions and one internal call inside
  `software-renderer.js`, so no page code executes it and there is no port
  output to measure a floor against. Both `mode8-evidence` and `mode8-state`
  are `ok`. `shell-boot` is the same red as in #28 and #27: the failing
  assertion reads `window.__zilog.tracker().animationRow`, the transport clock,
  and belongs to the clock-T unit's `main.js` rewrite — a file this unit did
  not touch. It reproduced in isolation, so it is not the known
  "remaster gates flake under batch load" pattern.

* **Surfaced**:
  - Verifier, minor: `mode8-state` declares no sabotage block, so
    `tools/run-gates.mjs --sabotage` exempts it (`run-gates.mjs:142 if
    (sabotage && gate.sabotage …)`). CLAUDE.md's "every gate declares sabotage
    modes" is not met by this gate. Precedent, not a regression — 13 `*-state`
    and companion gates in the manifest are in the same position
    (`mesh-deformer-state`, `section03-root-state`, `section03-mesh-state`,
    `point-cloud-state`, `section03-mode7-state`, `mode6-state`,
    `mode8-state`, `mode4-state`, `mode23-state`, `audio-worklet-timeline`,
    `clock-T-state`, `disagree`, `plan-identity`). The bite proof for mode 8
    therefore rests on `mode8-evidence`'s five modes plus the test's explicit
    anti-clamp / anti-scale assertions.
  - Verifier, minor: the micro-oracle tuples in
    `extract-mode8-evidence.mjs` (`trunc32`, `fixed`, `oracle()`) come from a
    hand-written JS model, and the link between that model and the abstractly
    derived expression strings is by authorship, not mechanically asserted —
    the same pattern as `extract-section03-mode7-evidence.mjs:124–125`. The
    mechanical guarantee is the expression-string equality plus 45 site
    assertions; the verifier re-traced the body by hand and the model matches
    the bytes.
  - Verifier, minor: `gates-result.json` for this tree (head `6a5b2f8`,
    dirty) is red, so `inspect/claim.mjs` cannot compose a claim block for any
    commit that includes this unit until the `shell-boot` owner resolves it.
    Recorded so the red state is not laundered into a fix claim.
  - Still UNKNOWN, with next probes named: whether `mesh+0x48` ever holds
    values outside `0..255` in the running show — the unmasked pack is
    implemented bit-exactly rather than argued about, and the probe is a
    `ZILOG_DUMP_MODE8`-guarded `winmmstub.c` hook at return VAs `0x004038c4`
    and `0x004045bf` (UNRUN; `winmmstub.c` is shared and the data belongs to
    the sections-08/11 units). And which mesh object reaches each dispatch:
    that travels through root-frame slots and is not derived, so mode 8 is
    deliberately NOT wired into `main.js` `RENDERED` or the render dispatch.
    `FUN_0040b148` (projection) and `FUN_0040ab71` (transform) remain U and are
    separate units.

## #30 — 2026-09-05 — mode 2/3: the textured triangle pass, recovered but stopped at the call boundary

* **Target**: the mesh render-mode dispatcher's shared mode-2/mode-3 body,
  `FUN_0040b44b` at `0x0040ba99` through its exit. Establish what the mode
  value distinguishes inside the body, recover the per-face block that is
  built, the raster callee VA, the exact argument production, and the
  rejection. Caller is section 07 (`0x004036ec`, mode 2). No section was
  adopted, no threshold was set or moved, no fidelity gate exists for this
  unit (nothing renders yet), and `window.__demo.render()` was not touched.

* **Evidence chain**: prologue `0x0040ba99 PUSH [ESI]` / `0x0040ba9b CALL
  0x0040b23b` (per-face signed areas) then `0x0040baa0 PUSH [ESI]` /
  `0x0040baa2 CALL 0x0040b364` (strictly-negative cull, `0x0040b3d7 CMP
  [ECX],0` / `0x0040b3da JL`, depth key `_ftol((z0+z2+z1) * double
  [0x0041d590] = -100.0)`, unstable ascending quicksort), and only then
  `0x0040bacb`/`0x0040bace` read `mesh+0x28`/`mesh+0x2c` — the stale-list test
  asserts that order. `0x0040baa9 CMP [ESI+0x1c],2` / `0x0040babb JNZ
  0x0040bac2` / `0x0040babd MOV ECX,[EAX+0x10]` vs `0x0040bac2 MOV
  ECX,[EAX+0x14]` is the ONLY mode-dependent instruction: the value selects
  the attribute array and nothing else. Block: 3 slots × 28 bytes at
  `EBP-0x70`, face→slot winding `[0,2,1]` (`[EAX]`→`-0x70`, `[EAX+4]`→`-0x38`,
  `[EAX+8]`→`-0x54`); the four coordinate fields are `MOV dword` copies from
  `mesh+0x44`/`mesh+0x48` and never enter the FPU; `+0x18` of each slot is
  never written by this body (an OUTPUT of the callee, poisoned to NaN in the
  port, never 0 — 0 is a valid outcode). Texture coordinates: `FLD float
  [0x0041d1c8]`=1.0 (`0x0040bae8`), `FLD float [0x0041d360]`=127.0
  (`0x0040baf3`), then per component `FADD ST0,ST2` / `FMUL ST(0),ST(1)` /
  `FSTP dword` — six `FSTP dword` at `0x0040bb25/2f/64/6e/9d/aa` are the only
  f32 boundaries, both ops symmetric, and no `FDIVR`/`FSUBR`/`FPATAN`/`FIST`
  occurs in the range. Call: `0x0040baf0 PUSH [EBP-0x18]` (texture from
  `[ESI+0x14]`), `0x0040bbb8 LEA EAX,[EBP-0x70]` / `PUSH EAX`, `CALL
  0x0040db5c`, two `POP ECX` — cdecl `(block, texture)`, one per surviving
  face. Rejection: `0x0040bad1 TEST EAX,EAX` / `0x0040bad6 JLE 0x0040bd01` —
  a non-positive visible count emits no call and dereferences nothing. PE
  constants read by the extractor, not transcribed: `0x0041d1c8`=1.0f,
  `0x0041d360`=127.0f, `0x0041d590`=-100.0, `0x0041d258`=65536.0. Gates:
  `mode23-evidence` (`extract-mode23-evidence.mjs --check`, sabotage `swap /
  attrsel / scale / f32 / args / cull / dispatch`, all seven seen to exit 1,
  none blind) and `mode23-state` (`node --test mode23.test.mjs`, 11 tests,
  pass 11 fail 0).

* **Landed**: `drawMeshMode2` in
  `productions/zilog/web/js/software-renderer.js` (returning the call list
  `[{callee: 0x0040db5c, args: [block, texture]}]`), plus
  `MODE23_TEXCOORD_ADDEND / MODE23_TEXCOORD_SCALE / MODE23_RASTERIZER /
  MODE23_SLOT_WINDING / meshMode23AttributeArray / meshMode23VertexBlock /
  meshMode23RasterCalls`; `work/verify/mode23.test.mjs`; the two gates in
  `gates.json`; `work/evidence/claims/mode23.json`; `FORMULAS.md`
  M23-01..M23-06; the `0x0040ba99` row in `PIPELINE.md`; the `ADOPTION.md`
  row. Deliberately absent: the rasteriser `FUN_0040db5c` and every pixel;
  section 07 is NOT wired into `main.js`.

* **Verdict**: measurement, not regression; baseline untouched. No claim
  block: `node tools/inspect/claim.mjs zilog` exits with `FAIL  1 gate(s) red
  in the record (shell-boot) — no claim from a red tree`. Gate run on this
  tree (head `6a5b2f8`, dirty): `planned 41, executed 41, failed 1, sabotage
  bites 132, blind 0`; `mode23-evidence` ok, `mode23-state` ok. The one red is
  `shell-boot` (`AssertionError: animation clock is still buffer-quantised: 1
  states in 500 ms`, `shell-boot.mjs:146`), the same red recorded in #27, #28
  and #29 and not this unit's: no `mode23` symbol is imported by `main.js`.
  Diagnosed one step further by the implementer: the headless `AudioContext`
  reports state `running` but `currentTime` freezes at `0.005333333333333333`
  s (one 256-frame quantum at 48 kHz), so the transport publishes a single
  state. Owner: `shell-boot` / harness Chrome flags. `node
  tools/evidence-check.mjs --production zilog` now exits 0 (`23 record(s);
  PROVEN 23`, `84 authentic, 0 placeholder, 75 test(s)`), so the verifier's
  blocking stale-hash finding is resolved on this tree.

* **Surfaced**:
  - Verifier, blocking at review time, now CLEARED: all eight
    `zilog.mode23` implementation hashes were stale after the mode1 unit
    rewrote `software-renderer.js` at 19:35; re-pinned since, and
    `evidence-check` exits 0 above. Recorded because the window existed.
  - Verifier, minor: the declared dependency graph is the reverse of the call
    graph. `drawMeshMode2` calls `meshFaceAreas` / `meshCullAndDepthSort`,
    which carry `zilog.mode4` markers, yet `mode23.json` declares `dependsOn
    [zilog.section01.pipeline]` only, because `mode4.json:134` already
    declares `zilog.mode23` and `evidence-check.mjs:358` rejects cycles.
    `mode4.json` gives no reason for that edge anywhere. Fix: drop
    mode4→mode23 and declare mode23→mode4.
  - Verifier, minor: `claim.details` states the add and the multiply run in
    extended precision as PROVEN, but no `FLDCW`/`FNINIT`/`FNSTCW` occurs in
    `disasm.asm` at all, so the control word is not in the bytes. The value is
    invariant between PC=53 and PC=64 in the reachable domain; only PC=24
    would differ (`122.61824798583984` vs `122.61824035644531`), and PC=24 is
    refuted only by `zilog.mode1`'s runtime dump (21624/21624 f32 fields
    bit-exact). Next probe: cite that dump, or run
    `work/oracle/dump-mode23.sh`.
  - Verifier, minor: the `|attr| >= 2^-29 ⇒ 1 + attr is EXACT in a double`
    proof at `software-renderer.js:1385-1404` and the test titled "modelling
    the extended-precision chain with doubles is exact" over-generalise —
    the model diverges from single-rounding above `2^53` under 64-bit PC
    (447/6656 sampled mantissas disagree). Unreachable for unit normals
    (`mesh+0x10` is normalised through `FDIVR` at `0x0040b110`), but the
    test's sweep cannot see it. Fix: bound the claim to `|attr| < 2^53` or
    extend the sweep.
  - Verifier, minor, cross-unit: `mode23-evidence.json` derives section 04's
    first dispatch `0x0040292d` as mode 0 (`0x004025e1 XOR EAX,EAX` /
    `0x004025e4 MOV [ESP+0x38],EAX`) and lists 0 in
    `modeValuesDispatchedAnywhere`, while `mode1.json` states "no resolved
    call site selects 0" and `render-modes.json` lists 0 under
    `modesNeverUsed`. One of the two is wrong; the mode1 unit should
    reconcile. This unit's own claim (no site writes 3) is unaffected — the
    `dispatch` sabotage bites (`derived 0, expected 3`).
  - Verifier, minor precedent: `mode23-state`, like the 13 other `*-state`
    and companion gates, declares no sabotage block, so `--sabotage` exempts
    it; the bite proof rests on `mode23-evidence`'s seven modes.
  - Still UNKNOWN: what `FUN_0040db5c` draws. Next probes, in order:
    `extract-triangle-primitive-evidence.mjs` over
    `0x0040db5c`–`0x0040dfa2` on the model of
    `extract-line-primitive-evidence.mjs`; then
    `work/oracle/dump-mode23.sh` for concrete inputs; then a code-patching
    probe recording `[ESI+0x1c]` at `0x0040b44b` entry, since the IAT-only
    instrument cannot see mode-3 reachability.

## #31 — 2026-09-06 — ledger-sync gate run: the pins were stale, and one marker is not mine

*Records a red run — `evidence-registry` red on the `zilog.overlay` marker scope, no claim block composed. Superseded by #34, where that gate is green and the tree composes a claim.*

* **Target**: re-measure the tree after the ledger-sync unit's documentation
  edits (`FIXLOOP_LOG.md` #20–#25, the `PIPELINE.md` "Adoption blockers"
  paragraph, `ADOPTION.md` line 21 and the "Sections 03–11" section, the
  `main.js` comment at ~line 319) and record what the machine says. No port
  code, no gate file, no threshold and no evidence semantics were changed by
  this run; `window.__demo.render()` was not touched. This unit affects no
  `sectionNN-fidelity-check.mjs`, so step 2 (measure and set a FLOOR) does
  not apply.

* **Evidence chain**: `node tools/evidence-check.mjs --production zilog`
  opened at **61 findings** — 53 `stale hash for
  productions/zilog/web/js/software-renderer.js` spread over thirteen claims
  (`line-primitive` 3, `mesh-deformer` 2, `mode1` 8, `mode23` 8, `mode4` 11,
  `mode6` 2, `mode8` 2, `section01-box-filter` 2, `section01-pipeline` 8,
  `section03-mode7` 2, `section03-overlay` 1, `section03-point-cloud` 3,
  `section06-bounds` 1) plus 8 `EVIDENCE marker for zilog.overlay is outside
  its declared scope`. The 53 were re-pinned field-only to the file's actual
  digest `06ec6876fe5f7fbcda67becae9352d068d0ceb81dc39e46e63094eec1d414090`
  (a scratchpad script that rewrites only the `"sha256"` line following a
  `"path"` line naming that file; key order, indentation, non-ASCII and the
  trailing newline untouched — `git diff -U0` on the tracked ones shows
  `"sha256"` lines only). The remaining 8 belong to claim id `zilog.overlay`
  in the untracked `work/evidence/claims/overlay.json`, another in-flight
  unit's record, and were left as the brief directs. Gates:
  `node tools/run-gates.mjs zilog --sabotage` → `planned 41, executed 41,
  failed 1, sabotage bites 132, blind 0`; the one red is `evidence-registry`
  and its eight findings are exactly the `zilog.overlay` marker-scope lines.
  `shell-boot` is **ok** on this tree, in both the plain and the sabotage run
  (`bite shell-boot fails under ZILOG_SHELL_SABOTAGE=cover (exit 1)`,
  `… =clock (exit 1)`) — the Chrome-152 red recorded in #27–#30 is gone.

* **Landed**: 53 `sha256` fields across thirteen files under
  `productions/zilog/work/evidence/claims/`, and this entry. Nothing else.
  Deliberately absent: no fix to the `zilog.overlay` marker scope (not this
  unit's claim id), no gate added, no floor set or moved, no port-code or
  `gates.json` change.

* **Verdict**: measurement, not regression; baseline untouched. **No claim
  block**: `npm run verify:zilog` stops at `run-gates.mjs` with `planned 41,
  executed 41, failed 1`, so `claim.mjs` never runs behind the `&&`; invoked
  alone it prints `FAIL  1 gate(s) red in the record (evidence-registry) — no
  claim from a red tree`. No `claim-<head7>.md` was written. Re-pinning cut
  evidence-check from 61 findings to 8; it still exits 1, so the tree is red
  and green=false for this unit.

* **Surfaced**:
  - **Blocking, not ours**: `zilog.overlay`'s eight EVIDENCE markers in
    `productions/zilog/web/js/software-renderer.js` sit outside the scope
    `overlay.json` declares. Only the owning unit may widen
    `implementation[]`/`tests[]` to cover them. Until it does, no claim block
    can be composed from this tree by anybody.
  - Concurrent writers confirmed again: eleven untracked claim records
    (`clock-T`, `clock-sites`, `mode1`, `mode23`, `mode4`, `mode6`, `mode8`,
    `overlay`, `rect`, `s04-field`, `s06-accumulate`) and FIXLOOP entries
    #26–#30 dated 2026-09-05 that the ledger-sync implementer did not report.
    Any gate run here can be a torn read; the 53 stale pins are the same
    hazard realised.
  - Verifier, minor, still open: `PIPELINE.md:200-206` still says the MOB/GFX
    filenames "remain a root-CFG inventory until their startup loader slots
    are traced" and that the dynamic line endpoints "remain **U** and block
    implementation", contradicting the rewritten "Adoption blockers"
    paragraph at `PIPELINE.md:383-390` and the green `asset-slots-evidence` /
    `section03-overlay-evidence` gates.
  - Verifier, minor, still open: `ADOPTION.md:21` still opens "section 02
    remains a provisional diagnostic" while the same file records section 02
    at 99.15 % identical over 44 frames (`ADOPTION.md:53`, `:74`, `:244`).
  - Verifier, minor, still open: `work/verify/section03-fidelity-check.mjs:9-12`
    still says "the four axis lines and the cue-1 overlay are absent by
    design"; 6a5b2f8 landed both and is why the floor is 0.85. A gate file, so
    out of this unit's scope — for the next gate-touching unit.
  - Verifier, minor, still open: FIXLOOP #26 (this unit's own entry, written
    by the implementer and absent from its report) names `rect`, `s04-field`
    and `s06-accumulate` as gate names; no gate by those names exists in
    `gates.json`, and its verdict snapshot (`planned 39 … FAIL shell-boot`)
    no longer describes the tree.
  - UNKNOWN: why the `shell-boot` `AudioContext` red of #27–#30 does not
    reproduce here. Next probe: re-run `node
    productions/zilog/work/verify/shell-boot.mjs` under batch load, since
    remaster-style gates in this repo have flaked that way before.

## #32 — 2026-09-06 — mode 6 gate run: eight gates green, seven bites, and the same overlay marker holding the claim shut

*Records a red run — `evidence-registry` red on the `zilog.overlay` marker scope, no claim block composed. Superseded by #34, where that gate is green and the tree composes a claim.*

* **Target**: measure the mode-6 landing (`meshMode6LineArguments`,
  `drawMeshMode6` in `productions/zilog/web/js/software-renderer.js`; gates
  `mode6-evidence`, `mode6-state`; claim `zilog.mode6` covering the
  dispatcher body `FUN_0040b44b` mode 6 at `0x0040b532`–`0x0040b66f` and the
  line call at `0x0040b610` into the PROVEN `FUN_00413d11`). Record what the
  machine says. No port code, no gate file, no threshold, no evidence
  semantics and no `window.__demo.render()` path were changed by this run —
  every hash pinned in `claims/mode6.json` was already current, so nothing
  needed re-pinning. Mode 6 is wired to no section, so it affects no
  `sectionNN-fidelity-check.mjs` and step 2 (measure and set a FLOOR) does
  not apply.

* **Evidence chain**: `node tools/evidence-check.mjs --production zilog` →
  `evidence: 23 record(s); PROVEN 23, OBSERVED 0, HYPOTHESIS 0, UNKNOWN 0,
  PLACEHOLDER 0` / `scopes: 84 authentic, 0 placeholder, 76 test(s)` /
  `FAIL  productions/zilog/web/js/software-renderer.js: EVIDENCE marker for
  zilog.overlay is outside its declared scope` ×8 / `evidence check failed
  with 8 finding(s)`, exit 1. **Zero stale-hash findings** — the re-pin of
  #31 still holds. All eight remaining findings carry claim id
  `zilog.overlay`, whose record declares `implementation: []`; none names
  `zilog.mode6`, and mode 6's two symbols and eight test markers resolve
  clean. That claim file belongs to another unit, so it was left alone.
  `node tools/run-gates.mjs zilog --sabotage` → `planned 41, executed 41,
  failed 1, sabotage bites 132, blind 0`; the single red is
  `evidence-registry`, the gate that wraps the check above. Mode 6's own
  rows: `ok mode6-evidence`, then `bite` under each of
  `ZILOG_MODE6_SABOTAGE=submode | primitive | intensity | rejection | scale |
  stride | arrays` (exit 1, seven for seven, none blind), and `ok
  mode6-state`. `shell-boot` is `ok` with both its modes biting
  (`cover`, `clock`), so the Chrome-152 fix holds under this run.
  `npm run verify:zilog` → same `planned 41, executed 41, failed 1`, so
  `claim.mjs` never runs behind the `&&`; invoked alone it prints `FAIL  1
  gate(s) red in the record (evidence-registry) — no claim from a red tree`.
  No `claim-<head7>.md` was written.

* **Landed**: nothing. Measurement only.

* **Verdict**: measurement, not regression; baseline untouched. No claim
  block exists because the tree is red on someone else's record, so
  green=false for this run despite every mode-6 gate being green with no
  blind sabotage mode.

* **Surfaced**:
  - **Blocking, not ours** (unchanged from #31): `zilog.overlay` declares
    `implementation: []` while eight `// EVIDENCE: zilog.overlay [PROVEN]`
    markers stand in `software-renderer.js` over `overlayBodyOf`,
    `drawNativeOverlay`, `SECTION03_OVERLAY_ASSET`, `section03OverlayDraws`,
    `SECTION04_OVERLAY_ASSETS`, `section04OverlaySlotIndex`,
    `SECTION09_OVERLAY_ASSETS`, `section09OverlaySlotIndex`. Until that unit
    registers them and re-pins, **no** zilog claim block can be composed by
    anybody.
  - Verifier, minor: `drawMeshMode6` omits the winding refill the body does
    at `0x0040b53b` (`CALL FUN_0040b23b`) and takes `faceWinding` as an
    input. The code comment's reason ("outside zilog.mode6") is stale —
    `meshFaceAreas` (`software-renderer.js:1023`, `zilog.mode4 [PROVEN]`,
    M4-01) is exactly that function. A future wiring that forgets to call it
    first draws with stale windings and no gate notices.
  - Verifier, minor: `FORMULAS.md:425` (M6-03) claims re-rounding the product
    to float32 "is wrong" and that `mode6-state` defends it. Unfalsifiable:
    `f32 * 65536.0` is an exact power-of-two scale, and a scratch copy with
    the product re-frounded passes all 8 tests (exit 0). The load-rounding
    half does bite. The prose should say the no-`FSTP dword` fact has no
    observable consequence here.
  - Verifier, minor: `faceWinding[adjacency[edge*2]] | 0` silently turns an
    out-of-range adjacency index (the `-1` terminator, or an unwritten second
    slot of a boundary edge) into `0`, which the rejection table reads as
    "draw". The claim's domain says nothing about index range. Should fault,
    or be stated in the domain, until the `FUN_0040d327` probe lands.
  - Verifier, minor: `claims/mode6.json` `tests[0].kind = "state-oracle"`,
    but the tuples come from a hand-written JS model inside
    `extract-mode6-evidence.mjs` (`mode6Calls`) that is never cross-checked
    against the extractor's own abstract-interpreter strings. The verifier
    re-derived all four from the disasm: 0 mismatches, so the numbers are
    right and only the provenance label overstates.
  - Verifier, minor: `PIPELINE.md:352` (section-09 ledger, step 4) still says
    "dispatch mode 4" where `0x00403bca` stores `6` into the mode word
    immediately before the call at `0x00403c04`. The byte wins; the line
    belongs to the section-09 unit.
  - UNKNOWN, next probes unchanged: renderer `+0x20` at `0x00403c04` and
    `0x004040cf` (sections 09 and 10 never write it in-window) — a
    `ZILOG_DUMP_MODE6` hook on return VA `0x0040b5d3` reading `[EBP-0x1c]`;
    the `FUN_00414257` rasteriser (submode 5's callee, its only caller, no
    evidence record — this is what blocks section 04); and
    `FUN_0040d327`'s second slot for boundary edges.

## #33 — 2026-09-06 — mode 8 gate run: two gates green, five bites, and the overlay marker still holding the claim shut

*Records a red run — `evidence-registry` red on the `zilog.overlay` marker scope, no claim block composed. Superseded by #34, where that gate is green and the tree composes a claim.*

* **Target**: measure the mode-8 landing (`meshMode8LineArguments`,
  `drawMeshMode8` in `productions/zilog/web/js/software-renderer.js`; gates
  `mode8-evidence`, `mode8-state`; claim `zilog.mode8` covering the
  dispatcher body `FUN_0040b44b` mode 8 at `0x0040b706`–`0x0040b7b8` and the
  line call at `0x0040b7a3` into the PROVEN `FUN_00413d11`, called by
  sections 08 `0x004038fc` and 11 `0x004048a0`). Record what the machine
  says. No port code, no gate file, no threshold, no evidence semantics and
  no `window.__demo.render()` path were changed by this run — every hash
  pinned in `claims/mode8.json` was already current, so nothing needed
  re-pinning. Mode 8 is wired to no section, so it affects no
  `sectionNN-fidelity-check.mjs` and step 2 (measure and set a FLOOR) does
  not apply; no fidelity floor is claimed for this unit.

* **Evidence chain**: `node tools/evidence-check.mjs --production zilog` →
  `evidence: 23 record(s); PROVEN 23, OBSERVED 0, HYPOTHESIS 0, UNKNOWN 0,
  PLACEHOLDER 0` / `scopes: 84 authentic, 0 placeholder, 76 test(s)` /
  `FAIL  productions/zilog/web/js/software-renderer.js: EVIDENCE marker for
  zilog.overlay is outside its declared scope` ×8 / `evidence check failed
  with 8 finding(s)`, exit 1. **Zero stale-hash findings** — the re-pin of
  #31 still holds and step 0 had nothing to do. All eight remaining findings
  carry claim id `zilog.overlay`, whose record declares `implementation:
  []`; none names `zilog.mode8`, whose two source markers (`:900`, `:937`)
  and eight `EVIDENCE-TEST` markers resolve clean. That claim file belongs
  to another unit, so it was left alone.
  `node tools/run-gates.mjs zilog --sabotage` → `planned 41, executed 41,
  failed 1, sabotage bites 132, blind 0`; the single red is
  `evidence-registry`, the gate that wraps the check above. Mode 8's own
  rows: `ok mode8-evidence`, then `bite` under each of
  `ZILOG_MODE8_SABOTAGE=endpoints | intensity | mask | stride | reject`
  (exit 1, five for five, none blind), and `ok mode8-state`. `shell-boot` is
  `ok` with both its modes biting (`cover`, `clock`), so the Chrome-152 fix
  holds under this run.
  `npm run verify:zilog` → same `planned 41, executed 41, failed 1`, so
  `claim.mjs` never runs behind the `&&`; invoked alone it prints `FAIL  1
  gate(s) red in the record (evidence-registry) — no claim from a red tree`.
  No `claim-<head7>.md` was written.

* **Landed**: nothing. Measurement only.

* **Verdict**: measurement, not regression; baseline untouched. No claim
  block exists because the tree is red on someone else's record, so
  green=false for this run despite both mode-8 gates being green with no
  blind sabotage mode.

* **Surfaced**:
  - **Blocking, not ours** (unchanged from #31/#32): `zilog.overlay`
    declares `implementation: []` while eight `// EVIDENCE: zilog.overlay
    [PROVEN]` markers stand in `software-renderer.js` (lines 2038, 2056,
    2193, 2196, 2205, 2215, 2226, 2231). Until that unit registers them and
    re-pins, **no** zilog claim block can be composed by anybody.
  - Verifier, minor: the port's representation of `mesh+0x48` is compact
    (one entry per vertex) for modes 6 and 8 but interleaved (stride 2
    floats, the executable's 8-byte record) for modes 4 and 23, while the
    executable indexes all of them `index << 3` (`0x0040b739`/`0x0040b73c`).
    Documented (renderer header 865–871; `mode8-evidence.json`
    `meshLayout.intensitySlot`) and self-consistent with the extractor's
    oracles, so not a refutation — but no gate pins the conversion at the
    wiring boundary: a sections-08/11 unit handing `drawMeshMode8` a
    stride-2 `Float32Array` would read vertex *v*'s intensity from slot *v*
    with every mode-8 test still green.
  - Verifier, minor: `mode8-state` declares no sabotage block, so
    `run-gates --sabotage` / `test:gates-bite` exempt it
    (`tools/run-gates.mjs:142`) and its ability to fail is not re-checked by
    the suite. Campaign-wide convention — all 11 `-state` gates lack
    sabotage — so not this unit's defect. The verifier re-demonstrated the
    bite on scratch copies without touching the tree: mask pair to bytes →
    `# pass 6 # fail 2`; scale intensities by 65536 → `# pass 2 # fail 6`;
    swap pair bytes → `# pass 4 # fail 4`; drop `Math.fround` from
    `toFixed` → `# pass 7 # fail 1`; unmodified → `# pass 8 # fail 0`.
  - Not amended, named by the implementer: `FORMULAS.md` M8-05 carries no
    pointer to the new evaluation-order case in `mode8-state`; the order and
    its addresses are already recorded there, so the pointer is cosmetic and
    re-pinning the 15 claims that hash `FORMULAS.md` is outside this unit.
  - UNKNOWN, next probes unchanged: the `ZILOG_DUMP_MODE8` winmmstub hook
    (dump `mesh+0x44` / `mesh+0x48` at return VAs `0x004038c4` and
    `0x004045bf`) — whether the unmasked `(second << 8) | first` pack is
    ever observable in the show; `FUN_0040b148`, the projection that fills
    `mesh+0x44`, still U; which mesh object reaches each of the two
    dispatches and its element count; `_ftol` on NaN/inf/out-of-int64.

## #34 — 2026-09-07 — wave 1 closes: 51 gates, 195 bites, 0 blind, a claim block at last — and not one pixel moved

* **Target**: close wave 1 of the Zilog port and record what the machine says
  about the tree it left behind. Wave 1 landed fourteen units — `ledger-sync`,
  `clock-T`, `mode6`, `mode8`, `mode4`, `mode23`, `mode1`, `overlay`, `rect`,
  `fpu-cw`, `goldens-10-11`, `s06-accumulate`, `s04-field` — each investigated,
  implemented and refuted. This entry is a gate run, not a fix: **no port code,
  no gate file, no threshold, no evidence record and no `window.__demo.render()`
  path was changed by it.** The measurement it has to make is whether the four
  fidelity floors moved (they did not), whether the tree can compose a claim
  block at all (it can — #31/#32/#33 could not), and whether anything in the
  port looks different (**nothing does**; see Verdict).

* **Evidence chain**: the run, in the order it was made.

  1. `node tools/run-gates.mjs zilog --sabotage` →
     `planned 51, executed 51, failed 0, sabotage bites 195, blind 0` /
     `all gates green and all sabotage modes bite`.
  2. `node tools/run-gates.mjs zilog --slow` →
     `planned 57, executed 57, failed 0` / `all gates green`. No gate exited 77;
     the six slow gates all ran: `section01-fidelity`, `section02-fidelity`,
     `section03-fidelity`, `section06-fidelity`, `oracle-injection`,
     `oracle-determinism` (the last with the Docker Wine container up).
     `run-gates.mjs` swallows a passing gate's stdout (`tools/run-gates.mjs:83-140`
     keeps `out` only to print the tail of a FAIL), so the four fidelity gates
     were re-run directly for their median lines — quoted under Verdict.
  3. `npm run verify:zilog` → the same `planned 51, executed 51, failed 0`, then
     `claim.mjs` composed `productions/zilog/work/verify/claim-6a5b2f8.md`. This
     is the first zilog claim block since 2026-08-31: #31, #32 and #33 each
     stopped at `FAIL 1 gate(s) red in the record (evidence-registry) — no claim
     from a red tree`, and each of those three entries now carries a line saying
     so.
  4. `npm run verify:repo` → `EXIT=1`, on one blind gate belonging to another
     production; itemised under Surfaced.

  The units, each with the claim id its gates hang off and what its refuter did
  to it. **The refutation outcomes below are the wave's own reports; this run
  re-ran their gates rather than re-deriving their findings** — except the two
  fact-changing ones, which are quoted from the records in this tree.

  | unit | claim id | refutation outcome |
  |---|---|---|
  | ledger-sync | *(no claim id — documentation unit)* | claim-free; #26/#31 |
  | clock-T | `zilog.clock.t`, `zilog.clock-sites` | held; refuter forced the f32 **result**-boundary fix (gate `clock-T-state`, sabotage mode `resultround`; `clock-T-evidence` mode `precision`) |
  | mode6 | `zilog.mode6` | held |
  | mode8 | `zilog.mode8` | held |
  | mode4 | `zilog.mode4` | **FACT CHANGED** — rescoped to the measured 53-bit precision (below) |
  | mode23 | `zilog.mode23` | held |
  | mode1 | `zilog.mode1` | held |
  | overlay | `zilog.overlay` | held; its eight out-of-scope `EVIDENCE` markers — the thing that held #31–#33 shut — are registered, and `evidence-registry` is `ok` |
  | rect | `zilog.rect` | held |
  | fpu-cw | `zilog.fpu.cw` | probe unit; it is the refutation that changed mode4 |
  | goldens-10-11 | *(no claim id — oracle recording)* | recorded, not refuted |
  | s06-accumulate | `zilog.s06.accumulate` | **PREMISE REFUTED** (below) |
  | s04-field | `zilog.s04.field` | **FACT CHANGED** — the scroll phase (below) |

  **The two refutations that changed facts**, quoted from the records they
  landed in:

  - **mode4 precision → the fpu-cw measurement.** `claims/fpu-cw.json`:
    "the control word measured inside the running process is **0x027F** at every
    site on every thread in two independent runs, and no instruction anywhere in
    .text can install a different one"; `work/re/fpu-cw-evidence.json` carries
    `"word": "0x027f"` and `"mainThreadWord": 639`. 0x027F decodes as PC = 2,
    53-bit double — so the x87 stack **is** IEEE-754 binary64, modelling these
    chains with JS numbers plus `Math.fround` only at `float ptr` stores is
    exact rather than approximate, and no 80-bit software float is warranted.
    mode4 was rescoped onto that measurement instead of an assumed extended
    precision. Gate `fpu-cw-evidence` is in the manifest and green.
  - **s04-field phase → the discriminator dump.** `claims/s04-field.json`:
    the two candidate readings "differ by exactly 1 at 1624 of 2561 instants
    sampled every 0.125 rows over T = 0..320, and at 1404 of 1777 (79 %) over
    T = 12..234, which is the range section 04 actually reaches"; the single
    instant that had ever been dumped gives 0xe9be under **both** readings,
    "which is why a green runtime check sat on the wrong reading". At the
    deliberately chosen second instant T = 159.59613537434711 (order 21, two
    independent runs) "the texture page pins **0x56db**, which is the
    one-truncation reading, and REFUTES the two-truncation reading's 0x56dc".
    The phase is therefore ONE truncation of the sum. Held by
    `s04-field-evidence` (mode `phase2`), `s04-field-state` (modes `phase`,
    `phase1`) and `s04-field-oracle` (mode `phase`) — all green, all biting.

  **The premise refutation.** `claims/s06-accumulate.json`'s summary: "Section 06's
  mode-0 transform does **NOT** accumulate. FUN_0040ab71's branch at
  `0x0040ac28` does make the source array equal the destination for modes 0 and
  2, but FUN_0040a6e5 — called one instruction earlier at `0x00403030` with the
  same record — rewrites all three components of all 909 points of
  `[record+0x8]` from `[record+0x4]` and the clock and reads no destination
  address, so the in-place transform composes with nothing across frames." What
  the unit *did* prove — the transform's source selection, and
  `centerY = 100.0 - v*v` at `0x00402fd1` with `v` the frame slot zeroed at
  `0x00402f39` and written only past effect row 1968 by
  `FUN_00401040(G, 1893.0, 1908.0, 0.0, 30.0)` at `0x00402f88` — is PROVEN and
  **not wired**. Its `nextProbe` names the real gap: "Recover FUN_0040a6e5
  itself … That routine, not accumulation, is what Section 06's port is
  missing."

  **The goldens.** `work/verify/oracle-s10-11/` holds 131 `.bgra` frames beside
  `run.json` and `frames.idx` (`framesRequested` 720, `framesWritten` 131,
  `fromMs` 170000 → `toMs` 212000, format "320x200 little-endian 0x00RRGGBB; the
  high byte is padding, decode bgr0"). Reading the index by column NAME through
  `work/verify/frames-index.mjs`, the `order` column spans
  `1,48,49,50,51,52,53,54,55,56,57,58,59` — the orders 49–59 the unit set out to
  record, plus two boundary frames. Nothing consumes them yet; they are the
  input sections 10 and 11 will be measured against.

* **Landed**: nothing this entry did except itself and three one-line
  supersession notes on #31/#32/#33. What **wave 1** left in the tree, counted
  from `git status --short productions/zilog` — 114 entries, 43 modified and 71
  untracked:

  | category | files |
  |---|---|
  | `work/re/` (notes, obligations, extractors, evidence JSON) | 58 |
  | `work/evidence/` (claim records) | 24 |
  | `work/verify/` (gates.json, tests, checks, oracle sets) | 15 |
  | `work/oracle/` (dump scripts, winmmstub hooks) | 9 |
  | `web/js/` (port code) | 7 |
  | `work/FIXLOOP_LOG.md` | 1 |

  Gates, `git show HEAD:productions/zilog/work/verify/gates.json` against the
  worktree manifest: **fast gates 29 → 51** (total 35 → 57; the 6 slow gates are
  unchanged), and **declared fast sabotage modes 94 → 195** — every one of which
  was SEEN to bite in step 1, with `blind 0`. The evidence registry now holds 24
  zilog claim records, all `PROVEN`.

* **Verdict**: **measurement, not regression; baseline untouched.** The claim
  block's delta line, verbatim from
  `productions/zilog/work/verify/claim-6a5b2f8.md`:

  ```
  Sweep of 2026-08-31T04:55:27.109Z vs baseline blessed 2026-08-31T04:55:29.068Z:

  - global medianR 0.9203 -> **0.9203** (+0.0000)
  - global medianRmse 19.93 -> **19.93** (+0.00)
  - instrument: median ceiling 0.9574, 2/4 parts saturated

  _no part moved beyond the measured noise._
  ```

  That is the honest result and it is the expected one: **wave 1 wired nothing.**
  Every primitive it recovered — the mode 1/2/3/4/6/8 mesh passes, the line
  primitive, the overlay, the rect, the section-04 field, the section-06 source
  selection and centerY, T — is implemented and gated but reaches no section
  root, so **nothing in the port is visibly different**. A claim block with a
  zero delta is not a fix claim, and this entry does not make one.

  The four fidelity floors have not moved, and neither have the medians
  (`node productions/zilog/work/verify/sectionNN-fidelity-check.mjs`, each run
  directly for its median line):

  | gate | frames | median identical | floor | result |
  |---|---|---|---|---|
  | section01-fidelity | 40 cue-0 lit | **99.68 %** (median r 0.9998) | 99.50 % | PASS |
  | section02-fidelity | 44 lit | **99.15 %** | 98.50 % | PASS |
  | section03-fidelity | 26 lit | **86.18 %** | 85.00 % | PASS — "NOT an adoption: mesh A and its two face passes are still unported" |
  | section06-fidelity | 34 lit | **50.15 %** | 49.00 % | PASS — "NOT an adoption: this section is known wrong (see PIPELINE.md)" |

  `oracle-injection` and `oracle-determinism` both `ok`; no slow gate skipped at
  77.

* **Surfaced**:
  - **The port is not visibly different, and will not be until a wiring wave.**
    Say it plainly: fourteen units, 22 new fast gates, 101 new sabotage modes,
    and zero pixels. Every primitive is a function nothing calls from a section
    root. This is the wave's designed outcome, not a shortfall — but the next
    wave is a wiring wave, and its claim block is the one that has to show a
    delta.
  - **`npm run verify:repo` is RED, and not because of zilog.** `EXIT=1`. Every
    step before the last passed: `check:evidence` `PASS evidence registry is
    internally supported and current` (25 records repo-wide; PROVEN 24, OBSERVED
    0, HYPOTHESIS 0, UNKNOWN 0, PLACEHOLDER 1; scopes 112 authentic, 1
    placeholder, 109 tests) · `lint:tools` `scanned 128 tool file(s) across 7
    root(s)` / `PASS no protocol violations` · `test:tools` `# fail 0` ·
    `check:shared-runtime` `shared runtime verified (83 vendored files across 17
    sites)` · `test:fp` `# pass 9 # fail 0` · `test:shims` `53 assertion(s),
    aggregate PASS`. The red is `test:gates-bite`
    (`node tools/run-gates.mjs --all --sabotage`):
    `planned 140, executed 140, failed 0, sabotage bites 393, blind 1`. The one
    blind gate is **channel-5-sequence / `scene-clock`**:
    `BLIND scene-clock survived SCENE_CLOCK_SABOTAGE=doublerate — the gate can no
    longer fail`. Reproduced in isolation, not under batch load — control
    `exit=0`, `SCENE_CLOCK_SABOTAGE=doublerate` `exit=0`, both printing
    `layers outrunning their scene 13/94 (absolute time: 91/94, ratio 0.14)`.
    Its command is `node shared/haujobb/test/scene-clock.mjs …` and that file is
    ` M` in `git status`: uncommitted shared-runtime work from an earlier
    session. **Not attributable to zilog** — zilog's block of the same run is 51
    gates, 195 bites, zero `BLIND`, zero `FAIL`. Not fixed here; outside this
    production.
  - **The tree this claim is pinned to is dirty far beyond zilog.** The claim
    block says `6a5b2f81e545 **DIRTY — evidence from an uncommitted working
    tree**`. Repo-wide `git status --short` is 198 entries (97 modified, 98
    untracked, 3 deleted); 114 are `productions/zilog`, and **84 are not** (54
    modified, 27 untracked, 3 deleted) — earlier sessions' work across
    channel-5-sequence, genoaux, lapsus, state-of-mind, tribes, wonder and
    `shared/`. Among the untracked is **`tools/evidence-check.mjs` itself**: the
    program every claim in this repo is checked by is not in git. Jasper's call.
  - **`lint:tools` does not scan `work/re` or `work/oracle`.** It reports
    `scanned 128 tool file(s) across 7 root(s)`, and zilog's extractors under
    `productions/zilog/work/re/extract-*.mjs` and the dump scripts under
    `work/oracle/` are not among them. Their linted headers are therefore
    unenforced by the repo check.
  - **The section-05 composite is `FUN_004109ba`, not `FUN_004106f2`.** For the
    unit that wires section 05.
  - **Sections 05, 07 and 11 rest on the fpu-cw ABSENCE arm, not on a reading.**
    `fpu-cw-evidence.json`: "That the word is still 0x027f while sections 05, 07
    and 11 run — the sections whose mode-1, mode-2/3 and mode-4 bodies these
    claims are about — rests on the ABSENCE arm (nothing in .text can install a
    control word), not on a reading taken there." Main-thread readings stop at
    presented frame 200 / module order 11. Next probe already named in the
    record: `dump-fpu-cw.sh <out> 400 900`.
  - **Unrecovered, and each one blocks a wiring:**
    `FUN_004120bc` (section 04's rasteriser) and its `FUN_00404e00` 0x20000-word
    table; `FUN_0040a6e5` (section 06's real per-point transform — the
    `s06.accumulate` nextProbe); `FUN_00414257` (mode 6 submode 5's callee, its
    only caller, no evidence record); and the triangle rasteriser cluster that
    modes 1, 2/3 and 4 all call into. Until that cluster lands, four of the six
    recovered mesh modes cannot be wired to anything.
