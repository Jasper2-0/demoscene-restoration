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
