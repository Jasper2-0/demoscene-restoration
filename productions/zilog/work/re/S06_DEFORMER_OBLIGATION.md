# Proof obligation — s06-deformer

Unit `s06-deformer`, investigator. One behavior: **what `FUN_0040a6e5` computes.**
`zilog.s06.accumulate` proved which addresses it touches and said, in its own
"What this unit did NOT establish", that its arithmetic is a separate obligation
and the actual blocker on Section 06. This is that obligation.

Everything below is produced by
`productions/zilog/work/re/extract-s06-deformer-evidence.mjs` into
`productions/zilog/work/re/s06-deformer-evidence.json`, and the runtime
measurement by `productions/zilog/work/oracle/dump-s06-deformer.sh`.

---

## The obligation

```text
Behavior:
  Section 06 calls FUN_0040a6e5 once per frame at 0x00403030 with the cones3.mob
  record. It rewrites all three components of all 909 points of [record+0x8] from
  [record+0x4] and the clock. Recover the arithmetic: every x87 expression with
  its operand order, the per-group scalars and their typed constants, which
  values are rounded to float32 and which stay in the x87 stack, the per-group
  versus per-point structure, the integer conversion at _ftol, and the meaning of
  the group index.

Required facts:
  [x] producing function/site identified
  [x] actual inputs extracted
  [x] constants/tables extracted mechanically
  [x] arithmetic and operand order established
  [x] rounding, truncation and overflow established
  [x] state and boundary behavior established

Evidence record(s):
  productions/zilog/work/evidence/claims/s06-deformer.json  (PROVEN)

STOP reason, if any:
  None. FSIN and FCOS are the one thing this record does not compute the
  executable's own way; see "The one thing that is not the executable's".
```

---

## What the routine is

```text
FUN_0040a6e5(record)                     0x0040a6e5, body 0x0040a6f8-0x0040a84c
  count = record[0]   src = record[1]   dst = record[2]
  if (count <= 0) return                                        0x0040a6fd

  for g in 0 .. (count + 8) / 9 - 1:            ADD 8 / PUSH 9 / DIV  0x0040a706
    n  = _ftol(src[9g].z - 500.0)                       0x0040a726-0x0040a72f
    phi = cos(sin(0.032 T) + 0.02 T) + sin(0.01 T) * n * 0.01
    sinPhi = f32(sin(phi))                                        0x0040a776
    cosPhi = f32(cos(phi))                                        0x0040a77b
    ox = f32(sin(0.13 T) * cos(0.01 T) * n * 0.04)                0x0040a793
    oy = f32(sin(0.07 T) * n * 0.04)                              0x0040a7a4
    sx = f32(sin(0.033 T - 0.0001 n) * n * 0.007)                 0x0040a7bf
    sy = f32(cos(0.014 T - 0.0001 n) * n * 0.007)                 0x0040a7d2
    z0 = cos(0.04 T + 0.008 n) * 200      -- ST(0), never stored  0x0040a7e7

    for i in 0 .. 8:                                    PUSH 9 / POP EDX
      X = (src.x - ox) * sx
      Y = (src.y - oy) * sy
      dst.x = f32(X*cosPhi + Y*sinPhi + ox)                       0x0040a814
      dst.y = f32(X*sinPhi + oy - Y*cosPhi)                       0x0040a826
      dst.z = f32(z0)                     -- FST, does NOT pop    0x0040a830
```

**producing function/site identified.** `zilog.clock.t` already names
`FUN_0040a6e5` as a T reader with exactly one read and exactly one call site,
`0x00403030`, in section 06. Fifty-five instruction sites are asserted verbatim
against `disasm.asm`, including the entry, the group division, the `_ftol`, every
one of the seven stores to a stack slot, all three destination stores and both
back-edges.

**constants/tables extracted mechanically.** Thirteen `.rdata` constants are read
out of the PE **by address**, none transcribed:

| address | value | where |
|---|--:|---|
| `0x0041d300` | 0.01 | phi's slow rate, and `T*0.01` at `0x0040a73c` |
| `0x0041d218` | 0.04 | the offset scale, and z0's rate |
| `0x0041d530` | 0.007 | the geometry scale |
| `0x0041d208` | 0.032 | phi's inner sine |
| `0x0041d2e8` | 0.02 | phi's inner linear term |
| `0x0041d4f8` | 0.13 | ox's rate |
| `0x0041d4e8` | 0.07 | oy's rate |
| `0x0041d520` | 0.0001 | the depth detune shared by sx and sy |
| `0x0041d518` | 0.033 | sx's rate |
| `0x0041d510` | 0.014 | sy's rate |
| `0x0041d340` | 0.008 | z0's depth term |
| `0x0041d4b8` | 200 | z0's amplitude |
| `0x0041d528` | 500 (float) | the group index origin |

**arithmetic and operand order established.** Not transcribed — *interpreted*.
An abstract x87 machine walks `0x0040a711-0x0040a84c` building expression
**trees**, and those same trees are what section E of the extractor evaluates. The
formula this record states and the formula it re-measures are one object, which
is the seam that `s04-field` had to close the hard way.

Three operand orders carry the result and are asserted by site:

* `FMUL ST4` at `0x0040a73c` and `FMUL ST6` at `0x0040a76e` reach `0x0041d300`
  (**0.01**). The three constants are pushed at `0x0040a711-0x0040a71d` and then
  read out of the stack for the rest of the routine, so which one an `FMUL ST(i)`
  names depends on how deep the stack is at that instruction. **Ghidra gets this
  wrong**: its rendering of the routine hoists `_DAT_0041d218` (0.04) into the
  variable it uses at both sites. A port transcribed from the decompiler spins
  phi four times too fast — and still looks like a rotating cone field.
* `FSUBP` at `0x0040a824` is `ST(1) = ST(1) - ST(0)`. That sign is what makes the
  2x2 `[[cosPhi, sinPhi], [sinPhi, -cosPhi]]`, whose determinant is **-1**: the
  transform is a **reflection** about the line at phi/2, not a rotation.
* `FSUB` at `0x0040a729`, `0x0040a7f3` and `0x0040a7ff` is the non-reversed form.
  No `FDIVR` and no `FSUBR` occurs in this routine at all.

**rounding, truncation and overflow established.** Six scalars round to float32
on their way to a stack slot; `T*0.01` is kept as a **double** at `[EBP-0x20]`;
`z0` is **never** stored and lives in `ST(0)` for the whole group, so the only
rounding it takes is the one into `dst.z`. `X` and `Y` are computed once per
point and stay in the x87 stack across both stores — they are never rounded.
`_ftol` at `0x00407036` truncates **toward zero**; rounding toward -infinity
instead moves every group index by one and changes 2673 of 2727 components.

**state and boundary behavior established.** Both loops are shown stack-neutral
by comparing the symbolic x87 stack at each head with the stack at its back-edge,
so the first iteration generalises. A linear-form integer model of the same
instruction window resolves every FPU memory operand: `ESI` is `srcBase`, `EAX`
is `dstBase + 4`, and the `ECX` in `float ptr [ECX + EAX*0x1]` is
`srcBase - dstBase`, which makes that operand the *source y of the point the
destination cursor is on*. The destination is written three times and read zero
times, which re-derives `zilog.s06.accumulate`'s central property from a
different model.

Two aliases in the frame are load-bearing and are checked rather than assumed:

* **`[EBP+0x8]` is the argument slot and it is overwritten.** It holds the record
  pointer, then the `_ftol` result as an int32 (`0x0040a73e`, read by `FILD` at
  `0x0040a74e`), then `ox` as a float32 (`0x0040a793`, read at `0x0040a7f3` and
  `0x0040a811`). The `FILD` is paired with the conversion through the integer
  model's tag on `EAX`, not through the address.
* **`[EBP-0x20]` (a double) and `[EBP-0x1c]` (a float) overlap.** MSVC coloured
  them together. The extractor requires the last read of the double
  (`0x0040a788`) to precede the first write of the float (`0x0040a7d2`) inside a
  group, because a model that let them alias would silently corrupt `sy`.

**the meaning of the group index.** `n = trunc(src[9g].z - 500.0)` is read from
the group's **first** point only. cones3.mob lays its 909 points out as rings of
constant z, ten model units apart, so `n` runs from 0 to -1000 over the 101
groups (measured over 707 group evaluations, not assumed) and every per-group
scalar is a function of **depth** as well as of time. That is the whole shape of
the effect: each ring gets its own reflection angle, its own centre, its own
scale and its own z.

---

## The re-measurement

`dump-s06-deformer.sh` records, per captured frame, the clock double the routine
read, the array it wrote, and the routine's own stack frame as it stands at
`RET`. Two arms are committed under `work/re/runtime/s06-deformer/`.

| | early | late |
|---|--:|--:|
| effect rows | 1740–1762 | 1970–1984 |
| frames | 4 | 3 |
| T (rows) | 7.031 … 28.124 | 224.303 … 238.365 |

Feeding each frame's source array and its recorded T to a float64 evaluation of
the derived trees reproduces that frame's dumped array:

```
re-measured 19089 float32 components, 0 differ
re-measured 42 captured scalars, 0 differ
```

19,089 is 7 frames x 909 points x 3 components, compared **exactly** — not within
a tolerance. The 42 are the six float32 scalars of the last group of each frame,
read out of the routine's own stack slots by the probe and compared against the
derived values.

**Why the probe had to exist.** T is the routine's only non-geometry input and
the `zilog.s06.accumulate` dump does not carry it. Solving for it out of the
geometry converges to about 1e-7 — enough to confirm the shape, and nowhere near
enough to compare float32 words: at the fitted T, **539 of frame 0's 2727
components still differ, every one of them by a single ulp**. That is the
difference between "the formula looks right" and a PROVEN record, and it is why
this unit recorded rather than fitted.

**And the two probes agree.** `s06-def-deformed.f32` is **byte-identical** to
`s06-accum-deformed.f32` for both matching arms — a different hook, in a
different run, patching a different set of call sites, producing the same bytes.
The extractor uses that identity as the pairing key for the centerY measurement
below, so the pairing is measured and not assumed.

---

## The centerY clock role, settled

`zilog.s06.accumulate` established `v = FUN_00401040(G, 1893, 1908, 0, 30)` and
left the relation between G and the effect row explicitly open, with the warning
that a port must drive the ramp from G and never from the effect row scaled. Two
things were still readable two ways, and both are now measured:

1. **The argument is not a clock global.** `0x00402f62` reloads the
   `moduleSeconds` double at `0x0041f1e8` and multiplies it by `rowsPerSecond`
   (`0x0041e000`, 18.551218804410908) *inline*; G is never stored anywhere.
2. **It is rounded to float32 on the way in.** `FSTP float ptr [ESP]` at
   `0x00402f80`.

So `centerY = f32(100.0 - v*v)` with `v = f32(clampedRamp(f32(G), 1893, 1908, 0,
30))`, the **gate** on the effect row (`> 1968`, `0x00402f56`) and the **ramp** on
G. Predicting centerY from the module millisecond count this unit's probe
recorded, and comparing against the value the executable wrote for the same
frames in the accumulate dump:

| arm | effect row | G | v | centerY predicted | executable |
|---|--:|--:|--:|--:|--:|
| early | 1740 | 1676.937 | 0 | 100.0 | 100.0 |
| early | 1747 | 1683.987 | 0 | 100.0 | 100.0 |
| early | 1755 | 1691.018 | 0 | 100.0 | 100.0 |
| early | 1762 | 1698.030 | 0 | 100.0 | 100.0 |
| late | 1970 | 1894.209 | 2.418701 | 94.14988708 | 94.14988708 |
| late | 1977 | 1901.240 | 16.480469 | -171.60585022 | -171.60585022 |
| late | 1984 | 1908.271 | 30 (clamped) | -800.0 | -800.0 |

Seven of seven exact, two of them **inside** the ramp rather than at one of its
clamps. The section-06 base `G - T` is 1669.906512 on every frame of both arms,
which is what makes "G lags the effect row by roughly 76 rows" a consequence
rather than a coincidence.

---

## The one thing that is not the executable's

The reference evaluates the x87 chain in float64. At the measured control word
`0x027F` (PC = 53-bit double, `zilog.fpu.cw`) that is **exact** for `+`, `-` and
`*`. It is **not** exact for `FSIN` and `FCOS`: those ignore precision control and
return extended-precision results, so `Math.sin` and `Math.cos` stand in for
them. They agree on all 19,089 float32 words of both arms — a measurement over
the T this section actually reaches, 7.03 to 238.36 rows, not a proof for every
T. The next probe if that ever breaks is in the record.

---

## What this unit did NOT establish

1. **What Section 06 does with the deformed array.** The mode-0 transform at
   `0x00403051` is `zilog.s06.accumulate`'s and is unchanged by this unit.
2. **The projection singularity.** PIPELINE.md's `z = -420` analysis was done for
   undeformed z in `[-500, +500]`. This routine rewrites z into `[-200, +200]`,
   which is a *different* question — and it belongs to the section root, because
   nothing in `FUN_0040a6e5` projects anything. Clamping the projection would
   still be inventing behaviour.
3. **Why cones3.mob's rings are ten model units apart, or what 500.0 is relative
   to.** This record derives and measures `n`; the asset's layout is the mesh
   unit's business.
4. **Anything about the score.** No pixel changed. The `section06-fidelity`
   gate's floor and its note belong to the commit that lands the implementation.
