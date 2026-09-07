# Proof obligation — unit clock-T (`zilog.clock.t`)

Written before implementation, per `AGENTS.md`. Investigator role: this file
adds no port code and authorizes none beyond what the boxes below carry.

The id is `zilog.clock.t`, not `zilog.clock.T`. `work/evidence/schema.json`
constrains claim ids to `^[a-z0-9]+(?:[._-][a-z0-9]+)+$`, so an uppercase
segment is rejected by `tools/evidence-check.mjs` before anything else runs.

```text
Behavior:
  The show runs on TWO continuous clocks, and the live player currently has
  one. G = moduleSeconds * 18.551218804410908 is ABSOLUTE. T = G - sectionBase
  is SECTION-LOCAL: FUN_004010a0 ends `FSUB [0x0041f1f8]` at 0x0040112e and
  stores the difference to [0x0041f190]. Nine sites in FUN_00401170 write
  [0x0041f1f8]. Which transition each writer serves, what value it writes, and
  which consumers want T rather than G is what this unit establishes.

Required facts:
  [x] producing function/site identified
  [x] actual inputs extracted
  [x] constants/tables extracted mechanically
  [x] arithmetic and operand order established
  [x] rounding, truncation and overflow established
  [x] state and boundary behavior established

Evidence record(s):
  productions/zilog/work/evidence/claims/clock-T.json     (zilog.clock.t, PROVEN)
  productions/zilog/work/evidence/claims/clock-sites.json (zilog.clock-sites, PROVEN)
  productions/zilog/work/evidence/claims/fpu-cw.json      (zilog.fpu.cw, PROVEN)

STOP reason, if any:
  None for the rebase mechanism, the writer/section pairing, the captured
  value, the T/G role split, or the float32 boundary on either side of the
  clamped ramp. Four narrower things are UNKNOWN and are carried in
  clock-T-evidence.json `unresolved` rather than papered over; none of them
  blocks the live-player rebase, and each is named in "What this does NOT
  authorize" below.
```

## Why `zilog.fpu.cw` is a dependency and not a footnote

The x87 control word is process state, not an instruction, so nothing in the
image can settle what precision these chains run in. `zilog.fpu.cw` measured it
twice, on both threads, at three sites: **0x027f — PC = 53-bit, RC = nearest
even, everything masked**. This unit reads that record and re-asserts the word
mechanically (`ZILOG_CLOCK_T_SABOTAGE=precision` flips the expectation to
0x037f and must exit 1). Two things follow that this obligation used to argue
instead of state:

1. **Nothing here is extended.** Every value this document calls "the unrounded
   result" is a `double`, i.e. a JavaScript number exactly. The word *extended*
   should not appear in port comments about `mapClamped` — it did, at
   `software-renderer.js:625`, and it is wrong.
2. **The sampler's product and the writers' product are the same bits.** T comes
   from `FMUL ST1` against the moduleSeconds the non-popping `FST` at
   `0x0040110f` left in `ST(0)`; the writers reload `[0x0041f1e8]` and multiply
   that. At PC = 53 the register already holds a 53-bit significand, so the
   `FST` to a `double` is lossless and the two products are identical. The
   "extended-versus-double" item this record used to carry as UNRESOLVED is
   answered, and has been removed from `unresolved` rather than left to rot.

## What each box rests on

Everything below is emitted by
`productions/zilog/work/re/extract-clock-T-evidence.mjs` into
`clock-T-evidence.json` and re-derived on every `--check`. Nothing here is
hand-transcribed; the addresses are quoted so a reader can follow, not so a
port can copy them.

### producing function/site identified

`FUN_004010a0` (`0x004010a0-0x00401154`) is the only producer of T, and it has
eleven call sites, one per section loop of `FUN_00401170`. The rebase is the
last four instructions of its float chain. The nine writers of `[0x0041f1f8]`
are found by scanning the image for `FSTP double ptr [0x0041f1f8]`, not from a
list; the extractor fails if the count changes.

Each writer is paired to the section it bases by control flow — the next
section loop head after it — and the pairing is asserted to be injective. The
eleven section loops are themselves derived: a section loop is the backward
`JLE` that encloses exactly one `CALL FUN_004010a0`. Their order bounds come
from tracking whether `EAX` still holds `[0x0041f1d4]` and reading the
immediate of the `CMP` at both the entry test and the exit test; the extractor
fails if those two immediates disagree, which is the check that the derived
bound is the loop's real bound and not a nearby comparison.

### actual inputs extracted

The base is not a constant of the artifact. Its value at every presented frame
was recorded from the executable's own memory by
`productions/zilog/work/oracle/dump-clock-T.sh`, which runs the pinned unpacked
binary under the injected WINMM instrument with the virtual clock and keeps the
per-frame index the stub already writes — `moduleSeconds` from `[0x0041f1e8]`,
`showRows` (T) from `[0x0041f190]`, `sectionBase` from `[0x0041f1f8]`. No stub
change was needed and none was made; what the probe adds is coverage across all
sixty orders instead of parking inside one section.

The recording is committed at `work/re/runtime/clock-T/` with `run.json` pinning
the exe, data.dat, stub source, built stub DLL and Wine image by SHA-256.

### constants/tables extracted mechanically

`rowsPerSecond` at `0x0041e000` and the millisecond scale at `0x0041d0f8` are
read out of the PE's raw data, with a bounds check that refuses to read a
global that lies past `SizeOfRawData` (a BSS read would invent a value). The
same read proves `[0x0041f1e8]`, `[0x0041f1f8]` and `[0x0041f190]` are all zero
in the image, which is what makes section 01's base zero a fact rather than an
inference from `MOV dword ptr [0x0041f1f8],0x0`.

### arithmetic and operand order established

`0x0040112e` is `FSUB double ptr [0x0041f1f8]` — `ST(0) = G - base`. It is
**not** FSUBR. Read as FSUBR the section clock runs backwards from a large
positive number, which in section 01 (base 0) is indistinguishable from correct
and everywhere after it is not. `ZILOG_CLOCK_T_SABOTAGE=fsub` injects exactly
that misreading.

`0x00401124` is `FMUL ST1`, i.e. `ST(0) = rowsPerSecond * ST(1)`, and `ST(1)` is
the moduleSeconds the `FST` (not `FSTP`) at `0x0040110f` left on the stack. The
leftover is finally popped at `0x0040114b`, which is how the stack depth is
confirmed rather than assumed.

The clamped ramp `FUN_00401040` is `ST(1) = ST(1)/ST(0)` at its `FDIVP`
(`0x00401082`), i.e. `(t-t0)*(v1-v0)` divided by `(t1-t0)`, and its five
parameters are all `float ptr`.

### rounding, truncation and overflow established

* T is stored as a **double** at `[0x0041f190]`. It is not rounded to float32
  by the clock.
* The base is stored as a **double** at `[0x0041f1f8]`.
* The ramp argument is rounded to **float32** at `FSTP float ptr [ESP]` before
  every one of the fifteen `CALL FUN_00401040`s. `FUN_00401040` then loads all
  five parameters as float32.
* **The ramp's RESULT crosses the same boundary on the way out, at every one of
  the fifteen sites.** See "The result boundary" below; this is the fact the
  record was missing, and it is the one the port gets wrong.
* T is built from the moduleSeconds still in `ST(0)`; the base from the copy
  reloaded from `[0x0041f1e8]`. Under CW 0x027f those are the **same bits** —
  see above. Not an approximation, a consequence.
* No overflow surface: the largest T in the recording is 859 rows and the
  largest base 3130 rows.

### state and boundary behavior established

Statically, and re-measured against the recording:

| fact | how |
|---|---|
| nine writers over eleven sections | scan of `FSTP double ptr [0x0041f1f8]`, paired to loop heads |
| sections 09 and 10 have **no** writer and carry section 08's base | derived as the sections no writer pairs to; refuted-if-wrong by the recording |
| the base is the OUTGOING section's last sample | no `CALL FUN_004010a0` lies between a writer and the loop it bases |
| the crossing frame is rendered by the OUTGOING section | the two frames straddling every recorded transition report the **same** order |
| T restarts above zero, at one frame of G | `base_new == G_prev` at every recorded transition, so `T_new == G_new - G_prev` |
| the base never decreases and T never rewinds within an epoch | checked over every consecutive pair in the recording |
| section 01's base is exactly zero | the image bytes, plus the writer at `0x00401902` running before any sample |
| the show stops on the module's loop, not on order 60 | section 11's second guard, `CMP EAX,0x2 ; JLE 0x00404a5c` at its loop head; the recording's last frame is the wrapped order |

## The result boundary: what happens to the ST(0) the ramp returns

`FUN_00401040` (`0x00401040-0x00401088`) contains **no store instruction at
all** and **no reversed-operand op** — every subtraction is plain `FSUB`
(`ST(0) - mem`) and the single division is `FDIVP`, `ST(1)/ST(0)`, at
`0x00401082`. The helper is pure `ST(0)`-out, so *every* rounding decision on
the result belongs to the caller. Its three return paths are not equivalent:

| path | at | returns |
|---|---|---|
| `t < t0` | `0x0040104f` | `FLD float ptr [ESP + 0x10]` — v0 verbatim, **already f32** |
| `t > t1` | `0x00401063` | `FLD float ptr [ESP + 0x14]` — v1 verbatim, **already f32** |
| in window | `0x00401084` | `(t-t0)*(v1-v0)/(t1-t0)+v0` — a **53-bit double** built from five f32 inputs |

So the boundary only changes anything on the interpolating path, and only there
— which is exactly why it survived every clamped-endpoint unit test in the tree.

The extractor now enumerates all fifteen sites (image-wide count asserted equal
to the in-root count, so "there are no others" is a census and not a sample) and
follows each returned `ST(0)` to its first FPU consumer. The totals, asserted:

```
sites 15 · storesFloat32 15 · storesDouble 0 · storeAndPop 10 · storeAndKeep 5
        · residualComparedUnrounded 3 · residualConvertedUnrounded 2
```

**All fifteen store the result through a `float ptr`.** Ten pop at the store
(`FSTP float`) and the double is gone. Five store *without* popping (`FST
float`) and then use the still-unrounded double: three compare it against an f32
constant with `FCOMP` (which pops), and two convert it to an integer through
`CALL 0x00407036`.

`0x00407036` is not in the listing. It is six bytes — `ff 25 34 d0 41 00`, i.e.
`JMP dword ptr [0x0041d034]` — and the import directory names that IAT slot
**`MSVCRT.dll!_ftol`**. The extractor parses the import table and asserts the
name; it is not inferred from the call's shape. What this unit establishes is
*which value the conversion is handed* — the unrounded double in `ST(0)`, not
the f32 the `FST` just stored. What `_ftol` then does with it is another
record's: `zilog.mode6` already carries "truncation toward zero" for this exact
thunk, measured against a dump, so a port that truncates stands on that. Note
also what this settles for `FPU_CW_OBLIGATION.md`, which parked the question:
`_ftol` lives in `msvcrt.dll`, so "no `FLDCW` anywhere in this image" says
nothing about the rounding mode of *that* conversion, and the two facts do not
conflict. Carried here as `unresolved.ftol-rounding-mode` with no probe owed.

Each destination is then swept image-wide: every reference to
`[0x0041f1b8]`, `[0x0041f1cc]`, `[0x0041f170]` and `[0x0041f174]` is either an
f32 FPU access or a `MOV dword ptr` of an f32 bit pattern. **Not one `double
ptr` touch anywhere.** The value never widens back.

### The per-site table the implementer applies literally

`G` is the absolute clock at every site. `window` is the four f32 immediates
decoded from the argument pushes. "fround?" is what the port's consumer must do
with the value `mapClamped` returns.

| # | site | section | window `clampMap(G, t0, t1, v0, v1)` | result store | residual | port symbol | fround? |
|---|---|---|---|---|---|---|---|
| 1 | `0x004019e9` | 01 | `(0, 86, 240, 0)` | `FSTP float [ESP+0x48]` | popped | `openingCamera` → `rise` | **YES** — already correct |
| 2 | `0x00401a22` | 01 | `(272, 303, 0, 110)` | `FSTP float [ESP+0xe0]` | popped | `openingCamera` → `slide` | **YES** — already correct |
| 3 | `0x00401c33` | 02 | `(303, 848, -32, 1492)` | `FSTP float [0x0041f1b8]` | popped | `simulcraRevealThreshold` | **YES** — missing |
| 4 | `0x00401c6c` | 02 | `(303, 424, 0, 9.66)` | `FSTP float [0x0041f1cc]` | popped | `simulcraParticleAmount`, order < 7 | **YES** — missing |
| 5 | `0x00401ca4` | 02 | `(545, 787, 9.66, 0)` | `FSTP float [0x0041f1cc]` | popped | `simulcraParticleAmount`, order > 8 | **YES** — missing |
| 6 | `0x00401ffc` | 02 | `(606, 848, 255, -616)` | `FSTP float [0x0041f170]` | popped | `simulcraZControl` | **YES** — missing |
| 7 | `0x004020a2` | 02 | `(787, 848, 270, -26)` | `FST float [0x0041f174]` | **`_ftol`** | `simulcraExitThreshold` | **NO** — see below |
| 8 | `0x00402259` | 03 | `(848, 1181, 32, 1298)` | `FSTP float [0x0041f1b8]` | popped | `section03MaskThreshold` | **YES** — missing |
| 9 | `0x00402a55` | 04 | `(1303, 1328, EDI, 1)` | `FST float [0x0041f1cc]` | `FCOMP` vs 1.0 | *unported* | — |
| 10 | `0x00402da0` | 05 | `(1636, 1658, 0, 90)` | `FSTP float [0x0041f1cc]` | popped | *unported* | — |
| 11 | `0x00402f83` | 06 | `(1893, 1908, 0, 30)` | `FSTP float [ESP+0x5c]` | popped | `section06CenterY` | **YES** — already correct |
| 12 | `0x004034c1` | 07 | `(1908, 1934, -200, 0)` | `FST float [ESP+0x5c]` | `FCOMP` vs 0.0 | *unported* | — |
| 13 | `0x00403a9b` | 09 | `(2514, 2577, 20, 0)` | `FST float [0x0041f1cc]` | `FCOMP` vs 0.0 | *unported* | — |
| 14 | `0x00403c3e` | 09 | `(2877, 2999, 260, -176)` | `FST float [0x0041f1b8]` | **`_ftol`** | *unported* | — |
| 15 | `0x00403fad` | 10 | `(3059, 3120, 0, -218)` | `FSTP float [ESP+0xe0]` | popped | *unported* | — |

Site 9's `v0` is `PUSH EDI`, a register, so its value is not a compile-time
constant and the extractor records it as such rather than inventing one.

**Site 7 is the one that must NOT be rounded, and it is the only one.** The
store at `0x004020a7` is `FST`, so `[0x0041f174]` receives an f32 — and that
global is **never read again anywhere in the image** (its only other reference
is the `MOV dword ptr [0x0041f174],0x43870000` initialiser at `0x00401be6`). The
sole consumer of the value is the `_ftol` at `0x004020ad`, which is handed the
**unrounded double** left in `ST(0)`, and whose `EAX` becomes the threshold
argument of `FUN_004110e0`. A port that rounds `simulcraExitThreshold` before
truncating it is wrong at exactly the frames where the f32 rounds up across an
integer.

**Sites 3, 4, 5, 6, 8 must be rounded, and the back-reads say why**, all inside
their own section:

* `[0x0041f1b8]` (site 3) — `FLD float` at `0x00401cc5` (compared against the
  f32 `260.0` at `[0x0041d2c4]`, which is the port's `threshold < 260`) and
  `FLD float` at `0x00401cf1` (then `_ftol`, then the mask call). Both read f32.
* `[0x0041f1cc]` (sites 4, 5) — `FLD float` at `0x00401d0d`, and a whole chain
  through `0x00401e27`. Note the consequence for orders 7 and 8, where neither
  ramp runs: the global still holds the **f32** `9.66` that site 4 saturated to,
  not the double literal `9.66` the port currently returns.
* `[0x0041f170]` (site 6) — `FLD float` at `0x00402014` (the `zControl > 0`
  test) and `FLD float` at `0x00402037` (then `× 65536`, then `_ftol`).
* `[0x0041f1b8]` (site 8) — `FLD float` at `0x00402559` and `0x0040256c`, the
  same compare-then-`_ftol` shape as site 3.

The rounding therefore belongs at the **consumer**, not inside `mapClamped`:
putting a `Math.fround` in the shared helper would corrupt site 7 and, if the
unported sections are ever wired, sites 9, 12, 13 and 14 as well.

## The role split, which is the part the port gets wrong

| role | who reads it | count |
|---|---|---|
| **T** (`[0x0041f190]`, section-local) | the root's camera/deformer drivers in all eleven sections, plus fourteen callees that read the global themselves | 119 reads: 101 in the root, 18 in callees |
| **G** (recomputed inline from `[0x0041f1e8]`, absolute) | all fifteen `FUN_00401040` clamped ramps, each rounded to f32 at the push | 15 |
| **effectRow** (`[0x0041f1d0]`, absolute integer) | the integer thresholds and cue gates | counted by the extractor |

The fourteen T-reading callees matter because they read the **global**: a port
that passes a clock into their equivalents must pass T. For the ported
sections that is
`FUN_004161ab` (S2-G1) and `FUN_00416322` (S2-G2) in section 02,
`FUN_0040a298` (MD-01..MD-05, three calls) in section 03,
and `FUN_0040a6e5` in section 06 — which the port does not implement at all.

`ADOPTION.md` currently says the conflation "is wrong only for the T-role
consumer, S2-P". That is narrower than the instructions support: S2-G1 and
S2-G2 read T from the global too. The measurement it cites is still right —
feeding T to the G-role thresholds collapses section 02 — but the T-role set is
three consumers, not one.

## The extractor IS a gate

`docs/EVIDENCE.md`: "a gate on disk but absent from gates.json is invisible".
`extract-clock-T-evidence.mjs` is on disk, exits 1 on the property it names, and
has **ten** sabotage modes all seen to exit 1. This unit was forbidden from
editing `work/verify/gates.json`, so it recorded the entry to be added here;
that entry has since landed, and `clock-T-evidence` and `clock-T-state` both run
under `npm run verify:zilog`. The declaration, kept for the record:

```json
{
  "name": "clock-T-evidence",
  "note": "The section-local clock and the clamped ramp's two float32 boundaries. Nine writers over eleven sections — 09 and 10 have none — each storing the OUTGOING section's last G, so T starts a section one frame in, not at zero. All fifteen ramps take G as f32 and store the result as f32; ten pop, five keep the unrounded double for a comparison or MSVCRT _ftol. Cross-checked against a whole-show recording that crosses every boundary.",
  "cmd": ["node", "productions/zilog/work/re/extract-clock-T-evidence.mjs", "--check"],
  "sabotage": {
    "ZILOG_CLOCK_T_SABOTAGE": [
      "fsub", "writers", "boundary", "carry", "role", "runtime",
      "census", "store", "residual", "precision"
    ]
  },
  "timeoutMs": 30000
}
```

Before that entry existed, nothing in the repo re-checked any of this.

The extractor exits **77**, not throw, when the gitignored unpacked PE or the
recording is absent, so a fresh clone skips it instead of failing; it exits
**1** for the two committed inputs it needs (`disasm.asm`,
`fpu-cw-evidence.json`), and it **refuses an unrecognised**
`ZILOG_CLOCK_T_SABOTAGE` value rather than silently running with no injection —
a typo in a sabotage mode would otherwise turn `--sabotage` into ten green
no-ops.

## The runtime tolerance is the FILE's precision, not the port's

`winmmstub.c` writes `moduleSeconds`, `showRows` and `sectionBase` into
`frames.idx` with `%.6f`. Two independently rounded six-decimal values can
differ by up to `1e-6` for reasons that are entirely the file's, so the
extractor's `TOL = 2e-6` is that print width doubled and is the *smallest*
bound available against this recording. **This is a limit of the probe.** Any
test that compares a port's base against these columns inherits it and must say
so in as many words; it is not an epsilon the port is allowed, and it must not
be described as one.

Making the comparison exact is a probe change, not a smaller number: the stub
already writes `%.17g` plus the raw IEEE-754 halves for the s04-field clock, so
the same treatment for the three clock columns (a sidecar `frames-bits.idx`, or
hex columns) plus a re-run of `dump-clock-T.sh` turns the check into `Object.is`
with no tolerance at all. Carried as `unresolved.runtime-index-precision`.

## What this does NOT authorize

* **No base VALUE.** The base is the G of whichever frame first crossed the
  boundary and the original had no frame limiter, so it is a function of the
  cadence: two runs of this executable measured the section-02 base 8.422 rows
  apart. Only the FORM is proven — capture it the same way, on the same frame.
* **No callee arithmetic.** This unit proves which clock each of the fourteen
  callees reads. It proves nothing about what they compute. In particular
  `FUN_0040a6e5`, called by section 06 at `0x00403030`, is unrecovered.
* **No claim that section 01 was wrong.** Its base is exactly zero, so T and G
  coincide there and the 99.68 % adoption is unaffected by anything here.
* **No new fidelity floor.** A floor is MEASURED after the port renders. This
  unit changes what the port feeds its renderers; whether that moves section
  02's 64.90 % / r 0.9707 baseline is a measurement the implementer owes, and
  a PASS on an unchanged threshold would mean nothing.
* **No inspector change.** `window.__demo.render()` must stay a pure function of
  its arguments; it already derives T from the section start rather than from
  captured live state, and must keep doing so.
* **No `Math.fround` inside `mapClamped`.** The boundary is the caller's store,
  not the callee's return: site 7 hands the unrounded double to `_ftol` and
  sites 9, 12, 13, 14 hand it to an `FCOMP`. Rounding in the shared helper is
  the symmetric error to not rounding at all, and it is the more tempting one
  because it is a single edit.
* **No claim about what `_ftol` does.** It is `MSVCRT.dll!_ftol`, reached
  through the IAT thunk at `0x00407036` — that much is read out of the import
  directory, and so is the fact that it is handed the **unrounded** double. Its
  rounding mode is set inside `msvcrt.dll`, which `zilog.fpu.cw`'s scan of *this
  image* does not cover; `zilog.mode6` is the record that carries truncation
  toward zero for this thunk, and a port that truncates cites that, not this.

## What the implementer may change, exactly

Port code only; this unit writes none of it.

1. `productions/zilog/web/js/simulcra-renderer.js` — wrap the returns of
   `simulcraRevealThreshold` (site 3), `simulcraParticleAmount`'s two
   `mapClamped` branches (sites 4 and 5) and `simulcraZControl` (site 6) in
   `Math.fround`. **Leave `simulcraExitThreshold` unrounded** and say why in a
   comment: `[0x0041f174]` is dead and the only consumer is the `_ftol` at
   `0x004020ad`.
   The `9.66` literal `simulcraParticleAmount` returns for orders 7-8 is the
   port's own model of a frame where **neither** ramp runs and `[0x0041f1cc]`
   simply keeps whatever site 4 last stored — an f32, so at minimum the literal
   should be `Math.fround(9.66)` for internal consistency. That the retained
   value is exactly `v1` is NOT proven by this unit: it holds only if `G` had
   already passed 424 on order 6's last frame. Flagged, not authorized.
   Note the collision: `work/verify/formats.test.mjs:207` currently asserts
   `simulcraParticleAmount(545) === 9.66` (the double literal) while `:206`
   asserts `simulcraParticleAmount(424) === Math.fround(9.66)`. Those two cannot
   both survive; the f32 one is the one the instructions support.
2. `productions/zilog/web/js/section03-renderer.js` — wrap the return of
   `section03MaskThreshold` (site 8) in `Math.fround`.
3. `productions/zilog/web/js/software-renderer.js:625-626` — replace "the
   quotient stays extended until the caller's own FST float" with the measured
   statement: the quotient is a **53-bit double** (CW 0x027f, `zilog.fpu.cw`) and
   is rounded to float32 by the caller's own store, at all fifteen sites.
   `openingCamera` already applies it for sites 1 and 2; nothing there changes.
4. `productions/zilog/work/verify/clock-T.test.mjs` — the ramp-boundary test
   must cover the split, not just the argument side: an interpolating input
   whose `mapClamped` result is NOT an f32, asserted `Object.is`-equal to
   `Math.fround(...)` through the five rounded consumers and NOT equal through
   `simulcraExitThreshold`. Keep `RUNTIME_TOLERANCE = 2e-6` **and rename or
   re-comment it** to say it is `frames.idx`'s `%.6f` print width doubled — an
   exact comparison is not available against this recording at any tolerance,
   and the probe change that would make it exact is named above.
5. `productions/zilog/work/verify/gates.json` — the entry above, with all ten
   sabotage modes.

Everything else in this document's "does NOT authorize" list still stands, in
particular the base VALUE, the fidelity floor, and the inspector.
