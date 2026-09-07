# Proof obligation — fpu-cw

Unit `fpu-cw`, investigator. One question, and it is a question about *process
state*, not about the executable's bytes.

Everything numeric below is produced by
`productions/zilog/work/re/extract-fpu-cw-evidence.mjs` into
`productions/zilog/work/re/fpu-cw-evidence.json`, and the readings by
`productions/zilog/work/oracle/dump-fpu-cw.sh` into
`productions/zilog/work/re/runtime/fpu-cw/run-a` and `.../run-b`.

---

## The question

`zilog.mode4`, `zilog.mode23` and `zilog.mode1` each assert that the arithmetic
of `FUN_0040b23b` (per-face signed area), `FUN_0040b364` (cull and depth key)
and the triangle setup runs **in x87 extended precision** — a 64-bit
significand. mode4 says it in so many words: *"entirely in x87 extended
precision with one `_ftol` truncation"*. mode23 says the addend and the
multiplier *"stay on the x87 stack, so the add and the multiply run in extended
precision and the ONLY f32 rounding is the FSTP into the block"*.

A verifier refuted the basis for that. The precision-control field lives in the
x87 **control word**, and the control word is changed only by `FLDCW`, `FNINIT`,
`FLDENV` or `FRSTOR` — none of which appear anywhere in
`productions/zilog/work/re/disasm.asm`. The field is therefore not a property of
this executable at all. It is state the process inherits: Win32's documented
initial word is `0x027F` (PC = 53-bit double), while a Watcom C startup — and
`prod.json` records this build as *"recompiled with Watcom speed
optimizations"* — is the kind of runtime that installs `0x037F` (PC = 64-bit
extended).

Between those two, external documentation is not evidence (AGENTS.md authority
order: executable bytes and runtime trace first, external specifications last).
So the word is measured inside the running process.

```text
Behavior:
  Which x87 precision-control setting is in force on the thread that runs
  zilog's raster code, from process init through the middle of the show?

Required facts:
  [x] producing function/site identified
        - it has none: no instruction in .text can install a control word
  [x] actual inputs extracted
        - the control and status words themselves, read in-process
  [x] constants/tables extracted mechanically
        - the words come out of FNSTCW/FNSTSW, not out of documentation
  [x] arithmetic and operand order established
        - not applicable; this unit establishes the precision the arithmetic of
          OTHER units runs in, not an arithmetic of its own
  [x] rounding, truncation and overflow established
        - RC and the six exception masks are decoded from the same word;
          overflow is explicitly NOT covered, see "What this does not licence"
  [x] state and boundary behavior established
        - per THREAD, at five sites spanning process init to mid-show, twice

Evidence record(s):
  productions/zilog/work/evidence/claims/fpu-cw.json   (PROVEN)

STOP reason, if any:
  None. The measurement is unambiguous and the two runs agree. What remains
  open is recorded in fpu-cw-evidence.json `unresolved`, and neither entry
  blocks the rescope.
```

---

## Arm 1 — the absence, over the whole image

`grep` over the listing is not an absence claim; a count with a denominator and
a liveness check is. The extractor counts occurrences of every mnemonic that can
**install** a control word (`FLDCW`, `FNINIT`, `FINIT`, `FLDENV`, `FRSTOR`,
`FNSAVE`, `FSAVE`) and every mnemonic that can only **read** one (`FNSTCW`,
`FNSTSW`, `FNSTENV`, …) over all 30,199 disassembled instructions:

| | count |
|---|--:|
| installers (`FLDCW` `FNINIT` `FINIT` `FLDENV` `FRSTOR` `FNSAVE` `FSAVE`) | **0** |
| readers, of which all 86 are `FNSTSW` | 86 |

The 86 are the denominator. A scanner that returned zero for both would have
been looking for nothing. Note what the reader breakdown says on its own:
`FNSTCW` is **0** in the listing too, so this build's `_ftol` does not use the
textbook `FNSTCW` / `FLDCW` / `FISTP` / `FLDCW` truncation dance.

`work/oracle/README.md` records that the listing is **incomplete** — the
converter at `0x00405e30`, the one the demo actually calls, is not in it — so
zero over the listing is not yet zero over the image. The extractor closes that
by construction: the listing's own instruction extents give the covered set
exactly, and the remainder of `.text` is scanned as raw bytes.

| | bytes |
|---|--:|
| `.text` (0x00401000, 0x1b076) | 110,710 |
| covered by the listing | 96,199 |
| **not** covered, in 107 gaps | 14,511 |

Over those 14,511 bytes the raw opcode scan (`D9 /5` FLDCW, `D9 /7` FNSTCW,
`D9 /4` FLDENV, `DD /4` FRSTOR, `DD /6` FNSAVE, `DB E3` FNINIT) finds exactly
**one** candidate, `FNSTCW @ 0x00417ce4`, and it is not code: the aligned dword
there is `0x00417bd9` and its four neighbours are `0x004179c6`, `0x00417ba1`,
`0x00417c16`, `0x00417c4f` — all valid `.text` addresses. It is a jump table,
and the extractor classifies it by that rule rather than by inspection. **Zero
installer candidates, anywhere.**

Readers are held to the same standard on purpose: the textbook `_ftol` prologue
is `FNSTCW` immediately followed by `FLDCW` to force truncation, so an
unexplained `FNSTCW` in undisassembled bytes would be exactly the shape this
absence is about. The `=gap` sabotage mode turns the table classification off
and the check fails on that one candidate.

**Consequence.** Whatever control word the process holds when `main` starts is
the word every x87 instruction in this executable runs under, for the whole
show. There is nothing in the image that can change it.

---

## Arm 2 — the measurement

`ZILOG_DUMP_FPUCW=1` adds a read-only probe to the injected WINMM stub. It
executes `FNSTCW` and `FNSTSW`, stamps the row with `GetCurrentThreadId`, and
ends by restoring with `FLDCW` the exact word it observed — the probe cannot
become the thing that changed the state it measures, and it formats no float,
because CRT float paths are themselves control-word writers.

Five sites, because the C runtime runs between them:

| site | when |
|---|---|
| `dllmain` | process init, before the executable's own C runtime has started |
| `waveOutOpen` | inside `main`, *after* the C runtime — the Watcom question |
| `waveOutGetPosition` #1 | the show has started |
| `waveOutGetPosition` #200, #400 … #12800 | mid-show |
| `present` #1 … #200 | mid-show **and downstream of the frame's triangles** |

### The thread trap, which this unit walked into

The obligation as written expected the 200th `waveOutGetPosition` to be the
mid-show main-loop reading. It is not. In the first run of the probe **every**
`waveOutGetPosition` — all 12,800 of them — arrived on thread `256`, while
`DllMain` and `waveOutOpen` were on thread `36`. The x87 state is per thread and
zilog's mixer runs on its own (`CreateThread` at `0x0041d004`), so those rows
measure the **mixer**, not the raster code. Had the probe stopped there, the
answer would have been a fact about the wrong thread that happened to be right.

The `present` site was added for that reason: presentation is the main loop's
own thread, and it is reached after the frame's triangles have been drawn. Its
rows come back on thread `36`, the same thread process init ran on. The
`=thread` sabotage mode re-injects the mistake — it identifies the main thread
from the last `waveOutGetPosition` row instead of from `dllmain` — and the check
fails.

### What came back

Both runs, both threads, all 28 rows each:

```
dllmain            sampled   0    tid 36  frame   0             cw 0x027f  sw 0x0020
waveOutOpen        sampled   1    tid 36  frame   0             cw 0x027f  sw 0x0020
waveOutGetPosition sampled   1    tid 256 frame   0             cw 0x027f  sw 0x0000
present            sampled   1    tid 36  frame   1  order 0    cw 0x027f  sw 0x0320
waveOutGetPosition sampled 200    tid 256 frame  37  order 2    cw 0x027f  sw 0x4320
present            sampled 100    tid 36  frame 100  order 5    cw 0x027f  sw 0x0320
present            sampled 200    tid 36  frame 200  order 11   cw 0x027f  sw 0x0320
waveOutGetPosition sampled 12800  tid 256 frame 200  order 11   cw 0x027f  sw 0x4320
```

No row is labelled `changed`; the probe watches for a per-thread change on every
single `waveOutGetPosition` call, not only at the scheduled ones, and none
occurred in 12,800 of them.

`0x027F` decodes as:

| field | bits | value | meaning |
|---|---|---|---|
| PC | 8..9 | `0b10` = 2 | **53-bit double** significand |
| RC | 10..11 | `0b00` = 0 | round to nearest even |
| IM DM ZM OM UM PM | 0..5 | `0b111111` | every exception masked |
| IC | 12 | 0 | affine infinity |

**The precision is 53-bit double. It is not extended.**

---

## What this settles for mode1 / mode23 / mode4

x87 `FADD`, `FSUB`, `FMUL`, `FDIV` and `FSQRT` round their result's significand
to the width PC names, before it is written back to the register stack. At
PC = 53 that is exactly IEEE-754 binary64 — a JavaScript `number`.

So the port's existing model is not an approximation that happens to survive a
sweep; it is the hardware's own arithmetic:

> Model each x87 chain as JS doubles, and apply `Math.fround` **only** where the
> original stores through a `float ptr` (`FSTP dword`). That is bit-exact.

This also explains, rather than merely corroborating, the two differential tests
already committed under other units — `mode1.test.mjs`'s *"modelling the
extended-precision chain with doubles is exact over the swept domain"* and
`mode23.test.mjs`'s *"modelling the extended-precision chain with doubles is
exact"*. They did not get lucky over their domain. The chain was never extended.

### What the `mode4-rescope` implementer is authorized to change

Authorized:

1. The **prose** of `zilog.mode4`, `zilog.mode23` and `zilog.mode1` — the
   `claim.details` sentences that say "extended precision" — to say what was
   measured: x87 with PC = 53-bit double (`zilog.fpu.cw`), i.e. binary64
   arithmetic with f32 rounding only at the `FSTP dword` boundaries.
2. Adding `"zilog.fpu.cw"` to each of those three records' `dependsOn`.
3. The **names and comments** of the two differential tests, so they stop
   describing the model as an approximation of something wider.
4. Re-pinning the sha256 of every file those edits touch
   (`node tools/evidence-check.mjs --production zilog` lists them).

**Not** authorized, and this is the point of stating it:

- No change to the port's numeric code. The double model is the *correct* one
  and already what the port does; "extended" was wrong in the prose, not in the
  JS. Nothing here licences an 80-bit software float, and nothing here licences
  widening or loosening any comparison.
- No change to the two differential tests' *assertions*, thresholds or domains.
  They currently pass exactly; this record explains why, it does not relax them.
- No new claim of bit-exactness for anything this record does not cover — see
  below.

### What this does not licence

- **Overflow and underflow.** PC narrows the significand; it does **not** narrow
  the exponent, which stays 15-bit whatever PC says. A chain whose intermediate
  would overflow or go subnormal in binary64 does not overflow on the x87 stack,
  and this record says nothing about those cases.
- **The transcendentals.** `FPATAN`, `FSIN`, `FCOS`, `F2XM1` and friends ignore
  PC and compute internally at full extended width. Any unit that ports one of
  those cannot cite this record.
- **`_ftol`.** The truncation is a separate mechanism (`FISTP` under whatever RC
  the helper installs around it, if any). RC is measured as 0 = nearest here,
  which is a fact about the *ambient* word, and `FUN_00401170` is not in this
  unit's scope. Note that the absence arm proves no `FLDCW` exists in the image,
  so whatever `_ftol` this build uses does **not** flip RC around its
  conversion — but that is a claim for the unit that owns `_ftol`, not this one.

---

## Refutable how

`node productions/zilog/work/re/extract-fpu-cw-evidence.mjs --check` fails if any
of it stops holding. Five sabotage modes are demonstrated to exit 1:

| `ZILOG_FPU_CW_SABOTAGE=` | injects | fails with |
|---|---|---|
| `absence` | one `FLDCW` occurrence in the listing arm | `the listing contains 1 control-word installer(s)` |
| `pc` | expects PC = 3 (extended) | `the measured precision control is 2 (53-bit double), not 3` |
| `thread` | main thread read off the last `waveOutGetPosition` | `no presentation reading is on the main thread (256)` |
| `runs` | one flipped bit in run B's word | `the two runs disagree …: 0x27f vs 0x37f` |
| `gap` | jump-table classification off | `1 raw opcode candidate(s) … unresolved: FNSTCW @ 0x00417ce4` |

Two things would genuinely refute the record rather than the extractor: a
reading of `0x037F` on thread `36` at any site, and a `changed` row. Neither
appeared in 2 runs × 12,800 watched calls.
