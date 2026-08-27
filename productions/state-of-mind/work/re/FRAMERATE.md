# Can the show's fixed 25 Hz be raised to 30 / 60 Hz?

> **Status: IMPLEMENTED at 60 Hz (2026-08-25).** `?remaster` in the web shell.
> The rational clock is in the oracle (`SOM_STEP_NUM`/`SOM_STEP_DEN`) and the
> engine (`RATE_60`); the nine corrections are in `web/js/retime.js`; the
> `remaster-timing` gate guards them. The 25 Hz artifact is untouched and
> remains the default and the verified one — proven, not asserted: the gate
> compares remaster-on against remaster-off at 25 Hz over 149 probe frames
> spanning all 75 phases, and the three original gates are still green.
> Section 8 records what was found while building it.

**Verdict: yes, and it stays provable — but it is a re-timing of the demo, not
a fidelity improvement.** The clock is a one-line change, the oracle can
generate a reference at the new rate so the whole verification chain survives,
and the show is overwhelmingly time-driven. Nine specific effects are
frame-counted and would change speed; all nine have exact corrections. The
real cost is not the work, it is that a re-timed render can never be
pixel-compared to the 25 Hz original, so it needs its own gate and must not
become the default.

Two findings that were not obvious going in:

- **30 Hz is judder-free on a 60 Hz display too** (exactly 2 refreshes per
  frame) and needs a 1.2x correction instead of 60 Hz's 2.4x. If the goal is
  "stop the judder" rather than "more distinct frames", 30 Hz is the cheaper
  target by a wide margin.
- **The blur chains are mostly NOT feedback.** Only three sites in the whole
  show accumulate frame-over-frame. The other blur loops rebuild their buffer
  from the screen every frame and are rate-safe.

---

## 0. Why the question

`?debug` separates cost from cadence. Cost is settled: profiling `advanceTo`
over the whole show gives

    5481 frames, mean 1.06 ms/frame, budget 40 ms, over budget: 0 frames

The engine uses ~2.6 % of its budget. The chug is cadence: the show is a fixed
25 Hz film and 60/25 = 2.4, so on a 60 Hz display frames are held 2,2,3,2,2,3…
That is inherent and no optimisation removes it.

## 1. The clock grid

`Timer` is a `long` in **milliseconds** (`demo_src/demo_drv.c`), and the
oracle's clock is `My_getitimer() = SOM_Base_MS + SOM_Frame_No*SOM_Step_MS`
(`demo_src/timers.c`). So a uniform step must be an integer number of ms:

| rate | step | integer? | correction factor | refreshes on a 60 Hz display |
|---|---|---|---|---|
| 25 Hz (today) | 40 ms | yes | — | 2.40 — **uneven** |
| 30 Hz | 33.3333 ms | **no** → 100/3 | x1.20 | 2.00 — even |
| 50 Hz | 20 ms | yes | x2.00 (integer) | 1.20 — uneven |
| 60 Hz | 16.6667 ms | **no** → 50/3 | x2.40 | 1.00 — even |
| 100 Hz | 10 ms | yes | x4.00 (integer) | 0.60 — display can't keep up |

30 and 60 Hz therefore need a **rational clock**:
`Timer = Base + floor(Frame*Num/Den)`, i.e. 100/3 and 50/3. The per-frame
delta then alternates (17,17,16 ms for 60 Hz) rather than being constant.

**The engine already tolerates that.** We proved it while fixing the particle
bug: at a phase transition the C reassigns `Timer` to the phase's `Timing`, so
the frame lands off the fixed-step grid and the *next* delta is 60 ms rather
than 40 —

    ANIM f2658 Timer=106300 Global_x=0          Global_dx=0.00238095224
    ANIM f2659 Timer=106360 Global_x=0.00363636 Global_dx=0.00363636366
    ANIM f2660 Timer=106400 Global_x=0.00606060 Global_dx=0.00242424244

Irregular stepping is native behaviour, not something we would be introducing.
`Global_dx = _G_dx_*(Timer - prev)` is delta-based by construction.

Show **duration is unaffected** at any step: frames are driven from the audio
clock (`frame = floor(t*1000/STEP_MS)`), so there is no audio desync — only
the number of frames rendered per second changes.

Changes required: `SOM_STEP_NUM`/`SOM_STEP_DEN` in `dem/src/oracle.c` +
`demo_src/timers.c` (a few lines, inside the existing `SOM_ORACLE` block), and
`STEP_MS` in `web/js/fidelity.js:26` becomes a rational pair. `STEP_MS` is
referenced in exactly one place in the engine —
`fidelity.js:3209 st.timer = st.frame * STEP_MS` — so the JS side is a
genuinely small change.

## 2. Rate-safe: what already works at any rate

The show is fundamentally time-driven. Every part file except `part0.c` (the
static advisory screen) and `fx1/fade.c` references `Global_x`/`Tick_x`.

| subsystem | why it is safe | evidence |
|---|---|---|
| phase scheduling | compares `Timer` in ms | `demo_drv.c` `Advance_Timer` |
| camera / object TCB splines | world time from `Global_x` | `scene3d.js` |
| lyric words, font FX | `advanceWord(tickX)` | `fidelity.js:2376` |
| JPEG anim strip frame | `animCnt = trunc(x*animMaxCnt)` | `fidelity.js:722` |
| particles | `Ptr->t += Global_dx*Ptr->dt` — delta-time | `part2.c:339` |
| blur/deform **amplitude** | `Amp` from `Tick_x` | `dsp.c:480` |
| beat | `nextBeat += 1924` — milliseconds | `fidelity.js:720` |
| `Loop_Deform_Blur_I`, `_IV` | rebuild VBLUR from VSCREEN each frame | `dsp.c:401,412` → `Deform_Blur_II` |
| `Loop_Dsp_I`, `_III` | per-frame post-process, no accumulation | `dsp.c:170,203` |

## 3. Frame-coupled: the actual work list

Nine sites. Each changes real-time speed if the rate changes.

### 3.1 True feedback — decay applied once per frame

Only three places accumulate frame-over-frame. The distinguishing test is
whether the blur buffer is read from itself: `Deform_Blur`/`Deform_Blur_III`
do `VBLUR_I <- blur(VBLUR_II)` then `VBLUR_II <- blur(VBLUR_I)`;
`Deform_Blur_II` instead uses `Mix_16_16_Mix_Copy` and refreshes VBLUR_II from
the screen.

| site | what | correction |
|---|---|---|
| `fx1/fade.c:51` `Loop_Fade` | `Init_Fade_Tab_16b(..., 0.98f)` + `Mix_To_Fade_Feedback` — the ending fade | `0.98^(25/N)` |
| `dsp.c:435` `Loop_Deform_Blur_II` (advisory) | `Deform_Blur` — VBLUR_II self-feedback | scale mix level by 25/N |
| `dsp.c:485` `Loop_Deform_Blur_III` (credits) | `Deform_Blur_III` — VBLUR_II self-feedback, fresh content injected each frame (leaky integrator) | scale mix level by 25/N |

The fade is the cleanest illustration of the whole class:

| | retained per second |
|---|---|
| 25 Hz, `0.98` | 0.60346 |
| 60 Hz, `0.98` (uncorrected) | 0.29755 — fades ~2x too fast |
| 60 Hz, `0.98^(25/60)` = `0.991618` | 0.60346 — exact |

Corrected constants: 30 Hz `0.983305`, 50 Hz `0.989949`, 60 Hz `0.991618`.

### 3.2 Free-running per-frame counters

| site | what | correction |
|---|---|---|
| `fx1/janim.c:13` `A_Cnt` | jpaste variant cycle 0..3 | drive from `Timer/40` |
| `fx1/scratch.c:12` `Adv0` | film-scratch plate advance | drive from `Timer/40` |
| `fx1/scratch.c:18` `C_Off` | scratch colour-ramp cycle | drive from `Timer/40` |
| `fx1/scratch.c:80` `Off` | scratch window x-offset | drive from `Timer/40` |

These are the film-grain texture. Left alone they crawl 2.4x faster at 60 Hz.
Cleanest fix is a 25 Hz sub-clock — advance them only when
`floor(Timer/40)` changes — which preserves the original look exactly rather
than approximating it.

### 3.3 Durations in frames, and probabilities per frame

| site | what | correction |
|---|---|---|
| `src/part14.c:169` `Loop_14_Ready` | trigger `(random()&0x3F)==0x01` **per frame**, duration `random()&0x1f` **frames** | duration xN/25; roll the trigger on the 25 Hz sub-clock |
| `src/blb.c:140` | `Count = 10 + (TRandom(0)&0x0f)` frames, `Count--` per frame, plus its own per-frame roll | same |

**Do NOT scale the probability by widening the mask** (the original advice
here, and it shipped broken). `(random() & MASK) === k` fires 1/(MASK+1) of
the time only when MASK is a power of two minus one, and the scaled value
usually is not — it changes the DISTRIBUTION, not the rate:

| rate | scaled mask | P(fire) | fires/s | authored |
|---|---|---|---|---|
| 25 Hz | `0x3f` | 1/64 | 0.39 | 0.39 |
| 50 Hz | `0x7f` | 1/128 | 0.39 | correct, *by luck* |
| 60 Hz | `0x99` | **1/16** | **3.75** | 9.6x too often |
| 30 Hz | `0x4c` | bit 0 clear → **never** | 0.00 | effect vanishes |

Roll on the 25 Hz sub-clock instead: tested exactly 25x/second at any rate,
original mask, original distribution. Guarded by the sub-clock rate check.

`Loop_14_Ready` is the instructive one — it carries both sub-kinds at once. At
60 Hz, uncorrected, the glitch fires 2.4x more often per second and each burst
lasts 2.4x less time.

### 3.4 Marching cubes — NOT frame-coupled. This entry was WRONG.

**Corrected 2026-08-25 after it caused a visible defect.** The original entry
claimed the blob "inflates 2.4x faster at 60 Hz" and prescribed the 25 Hz
sub-clock. Both are wrong.

`MC_Grow_Neighbours` (`3d_src/mcube/mcube3.c:406`) is not an animation. It is
a **spatial tracker**, paired with a prune in the emit pass: grow dilates the
active-cell bitmask by one cell, then `Emit_MC_Polys2` evaluates the field
only where the bit is set and CLEARS the bit wherever the field turned out to
be outside (`mcube.js:290`, `F[f1+off] ^= mcMask`). Dilate and prune are a
matched pair.

The blob's size and position are already time-driven — the five centres are
pure functions of `Global_x` (`blb.c` `Set_Blob_Position`, `fidelity.js:2001`)
— so nothing in the growth encodes speed. At a higher rate the surface moves
LESS per frame, so growing every frame tracks strictly better, and the pair is
self-limiting (after prune the set is just the inside cells again) so it
cannot run away.

Gating the dilate while the prune kept running eroded the one-cell boundary
ring that detects cells the surface has just moved into, and the blob broke up
visibly. Measured over the blob part (mean per-frame change in polygon count,
lower = more stable):

| | mean | max | collapses |
|---|---|---|---|
| 25 Hz reference | 3.14 % | 42.0 % | 5/415 |
| 60 Hz, grow gated (the defect) | 2.09 % | **61.3 %** | 8/996 |
| 60 Hz, grow every frame (correct) | **1.45 %** | 38.3 % | 5/996 |

**Correct treatment: run it every frame at every rate.** Now guarded by the
`remaster-timing` invariant that a higher rate must be temporally smoother.

**The classification test this yielded** — apply it before "correcting"
anything: does the quantity TRACK something that moves, or does it ANIMATE the
look over time? Trackers must run every frame at any rate; only animations can
be re-timed. Growth tracks. The film-grain counters animate.

### 3.5 RNG stream position (not a defect, but a consequence)

`Random()` (`fx1/janim.c:426`, the LCG behind `TRandom`) is called per frame by
several loops, so **the stream position is frame-count dependent**. This is not
a correctness problem — the result is still fully deterministic and
oracle-verifiable — but it does mean a re-timed render diverges from the 25 Hz
one immediately and completely. It can never be pixel-compared to it; it can
only be compared to an oracle run at the same rate. See §5.

### 3.6 The one thing that improves

`TRandom` (`fx1/janim.c:428`) fires when `(Timer - Last_Timer[Slot]) >= 30`.
At a 40 ms step it fires every frame — meaning **at 25 Hz it is already
under-sampling its own 30 ms intent**. At a 16.67 ms step it fires every other
frame, ~30 Hz, which is closer to what the code asks for. No correction needed.

## 4. Cost at 60 Hz

Mean engine cost is per-frame, so it stays ~1.06 ms — about 6 % of a 16.67 ms
budget. Headroom is not the issue. But the profile's worst frames are:

    24.9 ms  t=141.8s  logo
    23.5 ms  t=79.9s   city
    19.3 ms  t=79.2s   city
    18.3 ms  t=134.5s  logo-destroy
    10.9 ms  t=89.5s   blob
    10.8 ms  t=106.3s  galaxy

Every one is the **first frame of a part** — texture cache loads and
precompute. All are comfortably under a 40 ms budget and several are over a
16.67 ms one. So at 60 Hz these become genuine dropped frames at part
boundaries: a visible hitch at each transition, replacing a uniform judder
with an occasional lurch.

**Prerequisite for 60 Hz:** move part-init work off the frame that displays
it (precompute during the preceding part, or amortise). This is arguably worth
doing regardless — it is the only remaining measured cost spike in the port.

## 5. Verification

This is the part that makes the whole thing tractable, and it is already in
place: `dem/src/oracle.c` reads `SOM_STEP_MS` and the clock is
`Base + Frame*Step`. **The oracle can generate a reference at the new rate**,
and `work/verify/fidelity-check.mjs` compares port to goldens without caring
what the step is.

So a rate change costs nothing in verifiability. What it does require:

- The 25 Hz goldens and the three existing gates stay exactly as they are.
  25 Hz remains the default and the fidelity reference.
- A re-timed mode is a **different artifact** and needs its own golden set
  (oracle at the same rational step) and its own gate entry. Nothing existing
  changes.
- Per §3.5, cross-rate pixel comparison is meaningless. The only valid
  question for a 60 Hz render is "does it match the oracle at 60 Hz", and that
  question is answerable bit-exactly.

## 6. Recommendation

If the goal is **to stop the judder**, 30 Hz is the better target and it is
not close: it is judder-free on a 60 Hz display (exactly 2 refreshes per
frame), needs a 1.20x correction rather than 2.40x, and keeps every worst-case
frame inside a 33.3 ms budget so the part-init hitches of §4 never appear.

If the goal is **genuinely smoother motion** — more distinct frames, not just
even ones — then 60 Hz, with §4's part-init work as a prerequisite.

50 Hz is tempting because the step is an exact 20 ms and the correction is an
exact 2, but it does not solve the stated problem: 60/50 = 1.20 is still
uneven.

Ordered by cost:

1. rational clock (`SOM_STEP_NUM`/`DEN` + `STEP_MS`) — small, and the engine
   already handles irregular deltas
2. the four counters in §3.2 and the mcube in §3.4 onto a 25 Hz sub-clock —
   mechanical, and preserves the original look exactly
3. the three feedback constants in §3.1 — one-line reparameterizations
4. the two frame-durations in §3.3
5. a second golden set + gate entry at the new rate
6. (60 Hz only) part-init amortisation

## 7. The charter question

Worth stating plainly, because it is a judgement call and not a technical one.
This port's whole claim is that it reproduces what the 1998 binary did, proven
frame by frame. A re-timed render does not do that — it is a new performance
of the same piece, with the film grain, the trails and the blob growth on a
different clock. Every one of those can be corrected to *look* the same, but
"looks the same" is a weaker claim than the one the rest of this production
makes, and it is not gate-checkable against the original.

The honest framing is an explicit enhancement mode alongside the verified one,
never a replacement for it — the same treatment already agreed for the WebGL
resolution layer and for asset uprez.

---

*Every quantitative claim above is reproducible: engine timings from a
per-frame loop over `advanceTo` across frames 0..5480; rate-coupling
classification from the cited `file:line`; clock behaviour from
`demo_src/timers.c`, `dem/src/oracle.c`, and the transition-frame deltas
recorded in `NOTES.md`.*

---

## 8. Implementation notes (2026-08-25)

Built in two layers, deliberately, because they carry very different
epistemic weight.

**Layer 1 — the rational clock. Oracle-verified.** `My_getitimer()` becomes
`Base + frame*Num/Den`, and `frameForMs` is its inverse in the engine. This
layer changes *when* frames are sampled and nothing else, so the oracle
running the ORIGINAL C at 50/3 is a genuine authority for it. Measured:

    60 Hz clock parity: 201 frames, 128 bit-exact, worst 0.99981

0.99981 is exactly the f32-ulp residual the 25 Hz path already carries, so the
clock plumbing is correct. Frame deltas come out 16,17,17 repeating and frame
12 lands on 200 ms exactly, which is why `SOM_EVERY=12` gives goldens on the
same 200 ms grid as the 25 Hz set.

**Layer 2 — the nine corrections. Authored, NOT oracle-derived.**
`web/js/retime.js`. There is no authority for these: they change what the demo
does, so "correct" is a judgement, not a measurement. They are gated on
properties instead — inertness at 25 Hz, algebraic consistency of each
correction, and phase agreement with the 25 Hz timeline.

Three things worth recording:

- **`frameForMs` was wrong and the gate caught it on its first run.**
  `floor(ms*den/num)` is *not* the inverse of `floor(frame*num/den)` — it
  double-truncates and lands a frame early. At 60 Hz frame 5971 has timer
  99516, and `floor(99516*3/50)` = 5970. The inverse is
  `ceil((ms+1)*den/num) - 1`, in integers. This would have shown up in the
  browser as an occasional stalled frame and nowhere else.
- **The mix-level correction is the only inexact one.** Levels are integers
  0..15, so `decayLevels` lands on the nearest available level rather than the
  ideal. The gate asserts it never lands *further* from the ideal than the
  uncorrected level did; all 14 interior levels improve at all three rates.
- **The counters keep their `TRandom` calls.** Gating the whole block would
  have changed how often the time-quantized slots update and therefore the
  shared LCG stream. Only the accumulator writes are gated; the draws still
  happen every frame, so the RNG state is identical to the uncorrected 60 Hz
  run.

Corrected fade constants, cross-checked against §3.1: 30 Hz `0.983305`,
50 Hz `0.989949`, 60 Hz `0.991618`.

### Correction round 2 (same day) — the audit the first round needed

The metaballs came out visibly distorted. Investigating found **three**
defects in the correction layer, all the same root cause: a scalar correction
applied to something that either is not a temporal quantity at all, or whose
representation cannot express the scaling.

1. **Marching cubes** (§3.4) — growth is a tracker, not an animation. Gating
   it eroded the surface. Fix: never gate it.
2. **`rollMask`** (§3.3) — widening a bit-mask corrupts the probability
   distribution instead of scaling the rate; at 30 Hz it disabled the effect
   entirely. Fix: deleted; triggers roll on the 25 Hz sub-clock.
3. **`blbCount`'s trigger** — never corrected at all (fires ~1.33x too often
   at 60 Hz; partly self-limited because `TRandom` is time-quantized). Fix:
   same sub-clock treatment.

The other six were re-checked against the classification test in §3.4 and are
correct: `loopFade`'s 0.98 and the two leaky-integrator blur levels are
animations; `aCnt`/`adv0`/`cOff`/`scrOff` are pure visual cycles.

Two invariants were added to `remaster-timing` — chosen because each would
have caught one of these without any reference data:

- **A higher rate must be temporally smoother.** The surface moves less
  between frames, so the mesh must change less per frame. 25 Hz 3.14 % →
  30 Hz 2.64 % → 50 Hz 1.66 % → 60 Hz 1.45 %, monotone. The defect measured
  2.09 % with a 61.3 % worst-frame lurch.
- **The 25 Hz sub-clock must tick 25x/second at every rate.** This is the
  mechanism that makes probabilistic triggers rate-invariant. Fire *counts*
  are not comparable across rates — the RNG stream legitimately differs and a
  part yields only a handful of events — so the mechanism is what is checkable.

### Still open

- **Part-init cost (§4) is NOT addressed.** The 24.9 ms / 23.5 ms first frames
  of the logo and city parts still exceed a 16.67 ms budget, so at 60 Hz they
  are dropped frames. This is the one item from the plan's ordered list that
  remains, and it is the reason the remaster will still hitch at part
  boundaries even though the steady state is smooth.
- **No 60 Hz golden set is committed.** Layer 1 parity was measured against a
  freshly generated reference; making it a standing gate means committing a
  second golden set (~1096 frames). Deferred as a size/value call.
- The corrections have not been reviewed visually at 60 Hz by anyone. They are
  self-consistent, not confirmed to look right.
