# Proof obligation — s06-accumulate

Unit `s06-accumulate`, investigator. Two behaviors are in scope and they are
kept apart, because one of them is a refutation and the other is a recovery.

Everything below is produced by
`productions/zilog/work/re/extract-s06-accumulate-evidence.mjs` into
`productions/zilog/work/re/s06-accumulate-evidence.json`, and the runtime
counterfactual by `productions/zilog/work/oracle/dump-s06-accumulate.sh`.

---

## Behavior A — does Section 06's mode-0 transform accumulate?

```text
Behavior:
  PIPELINE.md's Section 06 entry records, as the section's remaining U and as
  the likely cause of its score, that FUN_0040ab71's branch at 0x0040ac28 makes
  the SOURCE array equal the DESTINATION array for modes 0 and 2, and that
  Section 06 sets mode 0 at 0x00403049 "so rotations ACCUMULATE" frame over
  frame. The obligation is to establish whether that is true, and if it is, what
  [record+0x8] holds on the section's first frame.

Required facts:
  [x] producing function/site identified
  [x] actual inputs extracted
  [x] constants/tables extracted mechanically
  [x] arithmetic and operand order established
  [x] rounding, truncation and overflow established
  [x] state and boundary behavior established

Evidence record(s):
  productions/zilog/work/evidence/claims/s06-accumulate.json  (PROVEN)

STOP reason, if any:
  None for behavior A. The accumulation reading is REFUTED, and the refutation
  is what this unit delivers instead of an implementation.
```

**producing function/site identified.** The aliasing is real and re-derived:
`TEST ECX,ECX` at `0x0040ab84` decides the branch 164 bytes before the `JZ` at
`0x0040ac28` consumes it, so the extractor scans all 65 intervening
instructions and requires every one of them to leave EFLAGS alone rather than
assuming it. Modes 0 and 2 take `0x0040ac38` (`ECX = [record+0x8]`), every other
mode `0x0040ac31` (`ECX = [record+0x4]`), and both write `ESI = [record+0x8]`
(`0x0040ac3b`).

What the reading missed is one instruction earlier in the *caller*. At
`0x00403030` Section 06 calls `FUN_0040a6e5`, and its argument is not pushed
for it: the compiler defers its stack cleanup, so the record pointer that
`0x00402fdd` pushed for a previous call is still at `[ESP]`. The frame model
resolves it to the same value `mesh+0x00` was given at `0x00402ef3` — the same
record `FUN_0040ab71` dereferences eleven instructions later.

**state and boundary behavior established — this is the box the refutation
turns on.** A pointer-provenance model over `0x0040a6f8-0x0040a84c` classifies
every one of `FUN_0040a6e5`'s FPU memory operands as source-based, EBP-local,
absolute, or destination-based. The result:

| | count | addresses |
|---|--:|---|
| destination WRITES | 3 | `dst+0` (`0x0040a814`), `dst+4` (`0x0040a826`), `dst+8` (`0x0040a830`) |
| destination READS | **0** | — |
| source reads | 3 | `src+0`, `src+4`, `src+8` |

The loops write `9 * ((count + 8) / 9)` points, which for cones3.mob's 909
points (read from the asset, not transcribed) is exactly 909 — every point,
every component, from the source array and the clock, with nothing read back.
So the destination array is fully regenerated before every transform, the
mode-0 in-place transform composes with nothing across frames, and the question
"what does `[record+0x8]` hold on the first frame" has the answer "whatever it
likes: it is overwritten before it is read".

The classification generalises from the first iteration only if the loops move
their pointers by constants, so the extractor also requires `EAX`, `ESI`, `EDX`
and `EDI` to still carry exactly one base with weight 1 after the walk.

**And it is measured, not only derived.**
`productions/zilog/work/oracle/dump-s06-accumulate.sh` runs the executable twice
and commits both runs under `work/re/runtime/s06-accumulate/`. The arms differ in
one thing: the poison arm overwrites all 909 points of `[record+0x8]` with
`0x7f7f7f7f` immediately before `FUN_0040a6e5` runs, on every captured frame, and
reads the pattern back before letting the demo continue so an intervention that
did not land is a failure rather than a matching pair of files.

| | control | poison |
|---|--:|--:|
| poison verified on | 0 of 4 events | **4 of 4 events** |
| `s06-accum-source.f32` | — | identical |
| `s06-accum-before.f32` | — | identical |
| `s06-accum-deformed.f32` | — | identical |
| `s06-accum-transformed.f32` | — | **identical** |
| `s06-accum-calls.f32` | — | identical |

Three further facts fall out of the same dump, and the extractor re-derives all
of them from the committed bytes on every `--check`:

* the live source array is **byte-identical to cones3.mob's PNTS payload**, so
  the record is that mesh and not an assumption about a slot;
* `[record+0xc]` is **null**, so the unmasked body at `0x0040ac4e` is the one
  that runs;
* `before(k+1)` is byte-identical to `transformed(k)` for every captured frame.
  The array really does persist from frame to frame. That is why the
  accumulation reading was reasonable, and it is why persistence had to be
  distinguished from dependence by an intervention rather than by a diff.

The four captured frames are the first four in which the record bound — effect
rows 1740 to 1762, mode 0 at the transform, centerY 100.0 — not provably the
section's first, which the poison result makes moot.

**arithmetic and operand order established.** The transform is emulated, not
transcribed: the x87 opcodes are decoded from the byte column (including the
`DC E0+i`/`DC E8+i` reversal quirk), the decoded mnemonics are cross-checked
against the disassembly's own, and 512 deterministic (angle, point) samples are
pushed through both loop bodies. The masked body at `0x0040acd3` and the
unmasked body at `0x0040ac4e` agree on all 512. The matrix is

```
row 0   cosA*cosB                     sinA*cosB                     sinB
row 1   sinB*sinC*cosA + cosC*sinA    sinA*sinB*sinC - cosA*cosC    -(sinC*cosB)
row 2   sinA*sinC - cosA*cosC*sinB    -(cosA*sinC) - sinA*sinB*cosC  cosC*cosB
```

with A, B, C the arguments at `EBP+0xc`, `EBP+0x10`, `EBP+0x14`.

**rounding, truncation and overflow established.** Each component is computed
as `((y + p)*(x + q) + z*r) - (x*y + p*q)`, one multiply traded for a
precomputed correction — algebraically `x*p + y*q + z*r` and numerically not.
Measured: the Karatsuba form is bit-exact on 512/512 samples, a dot product on
504/512. The reference it is measured against is a **double emulation of the
decoded opcodes**, not the instruction stream itself: the emulator runs the x87
chain in float64, which is exact at the measured control word `0x027F` (PC =
53-bit double, `zilog.fpu.cw`), while `FSIN` and `FCOS` ignore PC and compute at
full extended width, so those two are `Math.sin`/`Math.cos`. Twelve prologue
locals round to float32; `m21` and `m22` never do — they live in the x87 stack
for the whole loop.

---

## Behavior B — the provenance of `v` in `centerY = 100.0 - v*v`

```text
Behavior:
  0x00402fd1 loads a stack slot, squares it, and FSUBRs it from 100.0 into
  mesh+0x08 (centerY). PIPELINE.md records the formula as recovered and the
  provenance of v as not. The obligation is to identify what writes that slot.

Required facts:
  [x] producing function/site identified
  [x] actual inputs extracted
  [x] constants/tables extracted mechanically
  [x] arithmetic and operand order established
  [x] rounding, truncation and overflow established
  [x] state and boundary behavior established

Evidence record(s):
  productions/zilog/work/evidence/claims/s06-accumulate.json  (PROVEN)

STOP reason, if any:
  None — but this box was open until it was MEASURED, and the measurement
  contradicted the obvious inference. The ramp runs on G and the gate is on the
  effect row; assuming the two are the same scale gives "the ramp has already
  saturated when the gate opens, so v is 30.0". The `late` arm of the runtime
  dump says otherwise: at effect row 1970 centerY is 94.1499, i.e. v is 2.4187
  and G is about 1894. G LAGS the effect row by roughly 76 rows, and the exit
  ramp therefore plays out over the section's last frames instead of snapping.
  Had this been inferred rather than measured, the port would have got a step
  where the original has a slide.
```

`v` is one frame slot with **two** writers, and reading only the first is what
made it look unresolvable:

| site | writes | when |
|---|---|---|
| `0x00402f39` | `0` | once, in the entry preamble |
| `0x00402f88` | `FUN_00401040(G, 1893.0, 1908.0, 0.0, 30.0)` as float32 | every frame the gate at `0x00402f56` (`effectRow > 1968`) opens |

**Entry once, loop many**, and that distinction is load-bearing. Section 05 falls
into Section 06 at `0x00402ec2` (`JG` at `0x00402bcb`), but the frame loop is
closed by the `JLE` at `0x004033b2`, which jumps to `0x00402f51` — *past* the
preamble. So `0x00402f0d` (centerY 100.0), `0x00402f29` (mode 9), `0x00402f39`
(v = 0) and `0x00402f41` (frame intensity 255.0) each run exactly once per
section entry. Reading them as per-frame code would leave the intensity unable to
decay, which is the cross-check that catches the mistake.

`[ESP+0x48]` at `0x00402f39`, `[ESP+0x5c]` at `0x00402f88` and `[ESP+0x50]` at
`0x00402fd1` are the *same* slot; only an ESP model says so, and the model is
checked by requiring ESP to be zero again at the branch join `0x00402fbe` and
by requiring the mode slot it derives to land exactly on `mesh+0x1c`, where the
three known writes (9, then 0, then 9) are.

Nothing inside the loop re-zeroes the slot, so `v` stays `0` until the gate first
opens and is the ramp from then on.

`FUN_00401040` — which `clock-T-evidence.json` already names `clampedRamp` — is a
clamped linear ramp — `t <= t0 -> v0`, `t >= t1 -> v1`,
otherwise `((t - t0) * (v1 - v0)) / (t1 - t0) + v0` — and its five arguments are
decoded from the pushed immediates' bits, not read off a listing.

So `centerY` is the constant `100.0` for the body of the section (which is what
the immediate at `0x00402f0d` already put there) and dives as the square of the
ramp at its end. The store at `0x00402fe4` is not dead code; it is the
section's vertical exit.

**Measured, over the gate.** The `late` arm aims its capture window at effect row
1969 and reads back what the executable itself wrote to `mesh+0x08`:

| effect row | tracker | centerY | implied v | implied G |
|--:|---|--:|--:|--:|
| 1740–1762 (control arm) | 27:12 … 27:34 | `100.0` | 0 | gate shut |
| 1970 | 30:50 | `94.14989` | 2.4187 | ≈ 1894.2 |
| 1977 | 30:57 | `-171.60585` | 16.4805 | ≈ 1901.2 |
| 1984 | 31:0 | `-800.0` | 30 (clamped) | ≥ 1908 |

`-800.0` is exactly `100 - 30²`, so the high clamp is observed and not assumed.
The extractor re-derives this table from the committed dump on every `--check`
and fails if a frame past the gate still reads `100.0`.

---

## What this unit did NOT establish

1. **`FUN_0040a6e5`'s arithmetic.** Only which addresses it touches. Its
   per-group `ftol` of `src.z - 500.0`, its eight clock-driven scalars and its
   per-point reconstruction are a separate obligation, and they are the actual
   blocker on Section 06: the port does not implement the routine at all
   (`clock-T-evidence.json` already flagged it as an unimplemented T reader).
2. **The exact relation between G and the effect row.** The `late` arm shows G
   lagging the effect row by roughly 76 rows at the end of Section 06, measured
   at three frames of one run at one virtual step size. Three numbers are a
   measurement, not a law, and `clock-T-evidence.json`'s own warning about
   reading one clock as the other stands. A port must drive the ramp from G,
   never from the effect row scaled.
3. **The projection singularity.** PIPELINE.md's `z = -420` analysis was done
   for undeformed z in `[-500, +500]`. The deformer rewrites z, so that analysis
   has to be redone against deformed geometry before anything is concluded from
   it — and clamping the projection would still be inventing behaviour.
4. **Anything about the score.** The `section06-fidelity` gate's note names the
   accumulation reading as the defect. That note is now wrong. Correcting it,
   and re-measuring the floor, belongs to the commit that lands the deformer —
   never to this one.
