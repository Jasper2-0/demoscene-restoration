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
