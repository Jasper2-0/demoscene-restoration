# Method

How these demoscene productions are restored — the pipeline, the tools, and the
things we learned taking them apart.

This is Dutch demoscene **immaterial heritage** work. The goal is not "get it
running in an emulator": it is to recover *how these intros work*, document that
knowledge durably, and re-implement them so they run on hardware and software
that will still exist in twenty years — in a browser, from plain files, with no
plugins, no WebAssembly blobs, and no external dependencies at runtime.

Two productions from the same compo — **Ambience 2000**, the first party where
hardware-accelerated 64k intros went head to head, roughly nine months before
*fr-08*:

| | engine | textures | music |
|---|---|---|---|
| **please the cookie thing** — Aardbei (1st) | OpenGL 1.1 | ATG opcode scripts | IXS (procedural-sample IT) |
| **lost vegas** — threestate (3rd) | Direct3D 7 | MPEG-1 I-frames | MXM + procedural softsynth |

---

## The binary is the source of truth

**The production always takes precedence over external documentation.** File
format specs, vendor manuals, published tool behaviour and community wisdom
are *hints about where to look* — never statements about what the program
does. When a spec and the executable disagree, the executable is right by
definition, because the executable is the artifact being restored.

This is not a rule about accuracy, it is a rule about what is being made.
A reconstruction that follows the documentation and looks wrong has not
"corrected a bug in the original" — it has stopped being a reconstruction.
Where the original deviates from its own format or from correct rendering,
the deviation *is* the work: `please the cookie thing` never enables
`GL_NORMALIZE`, and its streaked chrome is that omission; `lost vegas` uses
full-range JFIF coefficients where BT.601 is "correct"; its glyph table is
over-read by characters outside its range, and that is how the group's own
title spacing happens.

The rule already appears in this document as advice for one case — confirm a
data layout against *the code that consumes it*, not against your own eyes —
but it governs everything:

- **Parsing.** Read the container with the spec, then confirm which chunks
  the engine actually reads. Fields the program ignores are not part of its
  format however prominent they are in the standard, and a field it
  misreads must be misread identically.
- **Numerics.** Any formula — interpolation, projection, colour conversion,
  attenuation — comes from the disassembly. If a documented formula happens
  to agree, that is a result to be shown, not an assumption to start from.
- **Fitting.** An empirical fit against a capture is a hypothesis, never an
  answer. It is acceptable only as an explicitly marked placeholder, and it
  is dangerous precisely when it looks convincing.

Lapsus is the worked example of getting this wrong: texture coordinates were
implemented from LightWave's documented projection rules rather than from
dm2000, and the response to the mismatch was to fit a pivot to a single
frame. Both steps consulted the wrong authority.

## Executable epistemic provenance

The binary-first rule is now enforced through a machine-readable evidence
registry, not left solely to an investigator's memory. The operational chain
is:

```text
binary -> probe -> evidence record -> implementation -> differential test
```

Every granular claim is one of `PROVEN`, `OBSERVED`, `HYPOTHESIS`, `UNKNOWN`,
or `PLACEHOLDER`. Authentic implementation code may depend only on `PROVEN`
claims. `OBSERVED` describes output without claiming a mechanism;
`HYPOTHESIS` and `UNKNOWN` lead to another probe; `PLACEHOLDER` is an explicit
non-authentic implementation state.

Records live under `work/evidence/claims/` or a production's
`work/evidence/claims/`, following `work/evidence/schema.json`. They pin the
artifact, deterministic evidence/probe output, implementation scope and tests
by SHA-256. `tools/evidence-check.mjs` validates the records, their dependency
graph, source/test markers and hashes. This makes changes to evidence-scoped
code fail closed until the evidence relationship is deliberately reviewed.

Facts should flow from deterministic extraction. Constants, tables, keyframes,
strides, seeds, matrices and offsets are generated from the artifact into data;
they are not copied into source by a person or model after reading a listing.
Tests are claims too and carry the same provenance. Prefer micro-oracles and
internal state—exact input/output mappings, object identity, clock transitions,
and PRNG words—over distant proxies such as counts or visual plausibility.

`AGENTS.md` contains the short stopping rules, proof-obligation template and
investigator/implementer/verifier role boundaries used during repository work.

## The pipeline

### 1. Triage
Read every `.nfo`, `.txt` and `file_id.diz` first — the sceners tell you what
they used. Identify the packer (`file` → usually UPX; modern `upx -d` handles
2000-era *release* builds but often refuses party versions, whose stubs predate
current UPX).

### 2. Map the executable
Parse the PE (`pefile`): sections, imports, resources, overlay. Two questions
matter most:

- **Where does the data live?** A resource directory, an appended overlay, or —
  as in both of these — *nowhere*: `lost vegas` has a `.data` section that is
  1 MB virtual and 60 KB on disk, i.e. everything is generated at runtime.
- **What does it link against?** `lost vegas` statically imports only KERNEL32,
  USER32, WINMM and DSOUND; DirectDraw/Direct3D are resolved through
  `LoadLibraryA`/`GetProcAddress`, so the graphics API is invisible to a naive
  strings dump. `DirectDrawCreateEx` (not `DirectDrawCreate`) is the tell that
  it is a **Direct3D 7** program: in DX7 you obtain `IDirect3D7` *through*
  DirectDraw. Seeing `DDRAW.DLL` and concluding "2D software renderer" is wrong,
  and we made exactly that mistake before checking.

### 3. Decompile, then distrust the decompiler
Ghidra headless does the bulk:

```sh
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
analyzeHeadless <proj> <name> -import prog.exe -overwrite \
  -scriptPath ./ghidra -postScript ExportDecomp.java out.c
```

Ghidra's x86 decompiler **silently drops x87 floating-point expressions** — you
get `ftol()` with no operands, or a function whose entire math has evaporated.
Every one of the visual bugs we shipped and later fixed traced back to trusting
such a function. The rule that emerged:

> If a decompiled function looks too simple for what it draws, disassemble it.

That rule is now automated: `tools/ghidra/ExportDisasm.java` exports a paired
disassembly listing (same function markers as the decomp export), and
`tools/x87-audit.mjs` cross-references the two, flagging every function whose
x87 instructions have no floating-point counterpart in the C. A DROPPED flag
means un-ported until the asm has been read.

**The audit gates porting; it is not a report to consult after something
looks wrong.** Before implementing any numeric behaviour, find the function
that *produces* it and check it against the audit. Doing this in the wrong
order costs a full debugging round and, worse, tends to produce an empirical
fit that looks close enough to get committed and built upon. This happened on
Lapsus: texture coordinates were implemented from LightWave's *documented*
projection rules — an outside assumption, never the engine — and when the
backdrop did not match, the response was to fit a pivot to one frame rather
than to ask which function generated the coordinates at all. It was flagged.

The failure is subtle because the missing step is not "ignore a warning" but
"never locate the producing code": you cannot check a flag on a function you
have not identified. So the question to ask before porting a behaviour is
*which VA computes this?* — and only then, *is it trustworthy?*

**Verification does not spread.** Checking part of a function earns you that
part and nothing else. The Lapsus envelope evaluator was read out of the
disassembly and the key layout confirmed — 24-byte stride, times in absolute
seconds, how the span is searched — and the evaluator was then treated as
"verified" wholesale. The *tangent formula* had never been looked at, and it
was wrong: endpoint tangents were halved by substituting the key itself for
the missing neighbour, turning a straight ramp into an ease-in/ease-out
S-curve. It cost a long detour, because a curve that is right at both ends
and wrong in the middle presents as a *timing* error that varies with time,
which is a convincing disguise.

The data said so plainly. The scene file contained two keys — `0` to
`6.283185` over 12 seconds, tension/continuity/bias all zero — from which a
constant 30°/s follows directly. Nobody read them; a textbook interpolator
was written from memory instead. Before writing any interpolation, decoder or
evaluator, **read the actual values it will be given**: a handful of real
inputs constrain the answer far more sharply than the format's general case,
and they are free to look at.

`ndisasm -b 32` plus hand-tracking the x87 stack recovers the real expression.
Numeric constants are read straight out of `.rdata`/`.data`
(`struct.unpack_from('<f', image, addr - 0x400000)`), and MSVC's
`__real@3f800000`-style symbol names encode their own values.

Things worth knowing before you start:

- MSVC `rand()` is `seed = seed*214013 + 2531011; return (seed >> 16) & 0x7fff`.
  Engines consume one shared stream, so **any** change to the number or order of
  calls shifts every later random value. Adding detail later means forking a
  *local* PRNG, never borrowing from the global one.
- `__ftol` truncates toward zero, which is not what `Math.round` does.
- Fixed-function GL and D3D both hide traps that change how everything looks:
  sphere-map texgen runs on *unnormalised* normals unless `GL_NORMALIZE` is
  enabled (`please the cookie thing` never enables it — that is where its
  streaked chrome comes from); fog is often `GL_EXP`, not linear; D3D's front
  face is clockwise and its depth range is `[0,1]` where GL's is `[-1,1]`.

### 4. Look at unknown data
Before theorising about an unidentified blob, **render it**. Dumping `.data` as
1-bit and 8-bit greyscale at a few candidate widths, and simply looking, found
the `lost vegas` font atlas in about a minute — legible letterforms appear the
moment the stride is right. (We read it as 1bpp/512-wide; it is really 2bpp/256,
which looks equally legible at the same byte stride. Confirm against the code
that *consumes* the data, not against your own eyes.)

Entropy per window separates compressed payloads (~7.8 bits/byte) from tables
and bitmaps (< 4), which tells you where to look at all.

### 5. Port bit-exactly, remaster additively
The reconstruction is bit-exact where it can be: the same PRNG, the same
fixed-point arithmetic, the same truncation, the same integer kernels. Where the
original was resolution-limited we add a **strictly optional** remaster layer —
supersampled procedural textures, denser tessellation of analytic surfaces,
antialiased type — behind a switch, with the authentic build always one URL
parameter away, and a byte-identical regression guard proving the remaster
changes nothing at scale 1.

When one shared PRNG stream feeds every generator, **build order is part of the
spec** and the thing to check is the *exit state*, not the draw count. These
64k intros reseed constantly — in sonnet, 20 of the 28 procedural-texture
programs carry an `srand`, and a generator that runs one mid-body is cut in
two: everything drawn before the reseed is erased, so it cannot be moved across
it. Counting draws is the tempting invariant and it is the wrong one, because
the total is conserved under exactly the reordering that breaks the stream. A
sonnet generator sat for days with its verified-correct 4864 draws in the wrong
order around such a reseed, passing every count-based audit while everything
downstream ran 512 draws early. Pin the LCG word at each boundary instead —
it is one number, it is free to record, and it fails loudly.

### 6. Bake offline, ship plain files
Procedural assets are regenerated *by the ported generator* offline and shipped
as PNG/audio, so the runtime stays small, deterministic, and dependency-free.
Nothing is upscaled: the 4× textures are produced by running the original
generator at 4× with its random lattices pinned to the original sample points,
so every original pixel is reproduced exactly and the new detail is genuinely
interpolated, not invented.

### 7. Verify against the original's own output, then against the tape
Where the original can be run, **its own draw stream is the reference**: record
the calls it makes into the graphics API under emulation (Wine in a container for
Win32, Hatari for the ST, `qemu-user` for pure Amiga code), and diff the port's
calls against them, draw by draw. Frames rasterised from that stream (Mesa
replaying the trace, or the emulator's own framebuffer) are the reference for
pixels. The reasons, and what this approach does not cover, are in
[The draw stream outranks the tape](#the-draw-stream-outranks-the-tape) below.

A video capture of the original (usually from YouTube) still has a job, but it is
**no longer the ground truth**.
- Align it once by **cross-correlating its audio** against our rendered
  soundtrack (`numpy`). That gives the capture's offset to the millisecond.
- From then on, any music position maps to a video timestamp, so a headless
  Chrome harness can seek the port to a scene, screenshot the canvas and montage
  it beside the reference frame.
- The sweep that does this across the whole timeline is the cheap, wide
  regression net and the witness for what no trace covers.

When the net and the stream disagree, the stream decides, and the disagreement
gets written down.

Some things neither source can settle. Those go in the docs as known deviations
rather than being quietly papered over.

### 8. Measure honestly, then believe the measurement
Most of the wasted effort on these ports came from measurements that were
quietly lying, so the harness rules are now explicit:

- **`gl.finish()` on both sides, or you are timing the queue, not the work.**
  A "180x speedup" turned out to be a baseline that had accidentally taken the
  fast path.
- **Assert the frame actually drew, and check `getError`, in the same task as
  the timing.** One convincing win came from writes running past the end of a
  buffer and silently doing nothing.
- **Sample audio-locked behaviour against the audio clock, never against
  `requestAnimationFrame`.** A throttled headless window invented a 77 % sync
  error that did not exist.
- **Warm up before screenshotting.** Cold-start hitches break exactly the
  entry-time fades you are trying to photograph.
- **A headless-vs-GUI disagreement is a hypothesis, not a verdict.** Blaming
  the harness was wrong twice; both times the GUI agreed within 7 % and the
  real cause was in the renderer (`bufferSubData` on ANGLE).

---

## What we found

### please the cookie thing (Aardbei) — OpenGL

- All 17 data files live in one RCDATA resource: 15 **ATG** texture scripts, a
  binary timeline, and the music. ATG is Aardbei's own procedural texture
  generator — and they *published it*, with example source, which is what made
  the format legible at all. Twenty-six years later, their documentation habits
  paid off.
- The timeline is 151 eight-byte events keyed to **music position** `(order,row)`,
  with per-layer clocks in 0.25 ms ticks.
- The soundtrack is *World of Noise* by Crystal Score in **IXS** — Impulse
  Tracker with procedurally synthesised samples, a format from Shortcut that
  Crystal Score co-created. It is rendered offline through Jürgen Wothke's
  `webIXS`, itself a reverse-engineered revival of the lost IXSPlayer.
- The player's position tag deliberately *leads* the audible audio by one row,
  which is why the original's cuts land on the beat rather than just after it.

### lost vegas (threestate) — Direct3D 7

- The whole demo is sequenced by **song position**: the master loop is a ladder
  of `while (musicpos < T)` blocks. There is no script table. Because the port
  plays the module live, its timeline is locked to the music by construction —
  no sync map, no latency calibration.
- The engine uses exactly **two vertex formats** and two primitive types, with
  lighting disabled entirely: all shading is baked into vertex colours and
  textures.
- The credited "DR design generator" is not a procedural generator at all. It is
  a **hand-written MPEG-1 I-frame decoder** — IDCT butterflies, VLC tables,
  zigzag, dequantisation and all. stevie drew the artwork, encoded each image as
  a single-frame MPEG-1 elementary stream, and embedded it: a 64k intro using a
  video codec as a texture compressor, in 2000. Our port decodes the same blobs
  to within a mean absolute error of 0.04/255 of ffmpeg. It uses full-range JFIF
  colour coefficients rather than BT.601, which is "wrong" and therefore
  faithfully preserved.
- Rather than hand-translating each effect's draw calls, the port reimplements
  **Direct3D 7 immediate mode itself** (`minid3d7.js`) on top of WebGL2, keeping
  D3D's conventions instead of converting them away — left-handed coordinates,
  row-major matrices, `[0,1]` depth, clockwise front faces, BGRA colours. The
  effects then read like the disassembly they came from, which makes them
  checkable; and every convention mismatch is fixed once, in one file, instead
  of once per effect.
- Faithfulness and speed turned out to be the same problem. The first shim was
  CPU-bound at exactly the places the original was cheapest, because a
  per-primitive API maps badly onto a driver that wants batches: the fixes were
  buffer-orphaning instead of `bufferSubData`, and hoisting per-vertex work out
  of the inner loops — not simplifying anything the intro actually does.
- The soundtrack is an **MXM** module driving a cosine-additive procedural
  softsynth; both were reconstructed from the binary, so the audio is generated
  rather than sampled, and the timeline rides it directly.
- The typography is a 2-bit alpha atlas with a proportional glyph table and a
  *vertical* kern table. Characters outside `a–z0–9#+` over-read the table;
  `*` lands on zeros and renders as an invisible zero-width glyph — which is how
  `threestate**in***lost***vegas**` gets its spacing. Bug, feature, or typing
  convenience, it is part of the work, so it is ported.

---

## Run the original's own code instead of reimplementing it

> **Planet Potion is retracted (2026-12-06).** Emoon of tbl is porting it with
> the original creators' blessing, so this repository's port is no longer
> published or developed. Its code stays in `productions/planet-potion/` as the
> record of the technique below, which stands on its own.

The Planet Potion work added a technique the earlier restorations did not need,
and it generalises: **where a subsystem is pure computation, execute the
original's code and read its output, rather than deriving what it would produce.**

The test is cheap. Take a function's transitive call closure and ask whether it
touches any library base or OS entry point. For that intro, three of five
subsystems touched none — the procedural texture VM, the scene interpreter and
the whole softsynth were pure functions over memory. Those need no operating
system, no ROM, no accelerated hardware and no emulator of the original machine.
They need a CPU.

So: hand-build a static ELF that maps the executable's hunks at their linked
addresses, set the small-data base register, call one function through a
register-indirect branch, and write the result buffer out with a `write(2)`.
That is an ELF header, a few program headers and a twenty-instruction stub —
no cross-toolchain — under `qemu-user`.

What it bought, repeatedly, was answers where modelling had failed:

- **Texture data.** 69 textures byte-exactly, rather than reimplementing a
  20-opcode image language.
- **Geometry.** Three attempts to model the operand widths failed, because a
  shared prologue's byte consumption depended on a table built at runtime.
  Running the interpreter and reading back the linked list it builds decoded 38
  of 39 programs and made the widths irrelevant.
- **The scene graph.** Blocked statically because operand bytes index structures
  that only exist once earlier passes have run. Running those passes first builds
  them.

Two practical notes. Stub the hardware library by pointing its base at a table of
no-op vectors, and **blanket the vector region rather than placing entries on
their nominal spacing** — Warp3D's globals hold *base + 2*, so real fetches land
on displacements that are not multiples of six. Give the stub an address whose two
halves are identical and fill every slot, so any aligned load returns it. And when
a run faults, `qemu -d in_asm -dfilter <lo>..<hi>` narrows it to a function in one
pass; that is how the missing font-table initialiser was found.

The technique has one cost worth planning for: it makes the project's strongest
checks depend on `qemu-user`, which is **Linux-only** — Homebrew builds system
targets, not user-mode ones, so there is nothing to install on macOS. Half of
Planet Potion's suites therefore could not run on the machine the work was
actually done on, and the gap is easy not to notice, because the portable half
still passes and prints a healthy-looking score. Keep the oracle runnable where
the editing happens: a container with two apt packages and the tool directory
bind-mounted costs a page of Dockerfile
(`productions/planet-potion/work/re/ppcbox.sh`) and it emulates PowerPC on Apple
Silicon perfectly well. If it genuinely cannot run, the tools should exit
**77 — absent**, so a suite that could not run is reported as skipped rather
than counted as a pass.

### And where it is *not* pure, record the calls instead of stubbing them

The obvious limit of the above is that it only covers subsystems touching no
library. Planet Potion's renderer was filed under "needs the original hardware"
for exactly that reason: it ends in Warp3D calls, so it cannot be run as a pure
function.

That was the wrong conclusion from a true premise. **The library calls are the
output.** Point every vector at a stub that writes its arguments down and
returns, and running the renderer produces the program's own draw stream — every
primitive, the texture bound, and the screen-space vertices as the original
computed them, for any frame. No hardware, no driver, no capture.

This is the more transferable half, because a graphics subsystem almost never
qualifies as pure, and every production here reaches its API the same way: a base
pointer or an import table, indirected. Three details make a recorder work where
a no-op stub would not:

- **Give each call a distinct return value.** Have the recorder return the
  address of its own log record. Resource-creating calls then hand back unique
  handles, and every later call that binds one can be tied to which — texture
  identity falls out of allocation order without decoding a single tag list.
- **Redirect shared output buffers, do not just observe them.** The intro built
  every primitive into one reusable vertex array, so a passive log would have
  captured only the last one. The stub repoints the array and advances it past
  each slice. Watch what else lives next to that buffer: the original's sat
  0x500 bytes below a pointer array it would have corrupted within twenty
  vertices.
- **Make time an input.** The frame clock reduced to one counter in memory.
  Writing it directly turns the whole renderer into a deterministic function of
  (scene, frame) — reproducible, samplable out of order, and diffable.

What this yields is not a hint about the renderer, it is a **test oracle**: a
reimplementation that emits the same primitives is right for reasons you can
point at, and one that does not can be diffed primitive by primitive, offline,
before a single pixel is rasterised. It also settles by reading what would
otherwise be fitted — here the projection, the reciprocal *estimate* the original
divides by, texture coordinates in texels rather than normalised, and the clip
planes.

### Prefer a decidable check to a statistical one

A recurring shape: you have N things the code should produce and N things it did.
Counting how many of each *kind* match is the weak test and leaves ambiguity
wherever two producers share a value. Ordering is usually stronger and usually
available — output appended to a cursor comes out in call order, so the Nth call
is the Nth result. That turned "9 of 11 sample lengths agree, two are unclaimed"
into "56 of 56 positions agree", and it resolved a conditional branch and three
computed lengths that counting could not touch.

The limit is honest and worth stating: this recovers *what the original computed*,
not why. It is extraction, not understanding. The naming still has to be done by
reading the code — but it can be done against known-correct output instead of
guesses.

### A check that cannot exit non-zero is a report

`texvmdiff.mjs` opens with the sentence "this is the test that can actually
fail". It printed its differences and exited 0, every time, for months. The
aggregate script ran it as `texvmdiff … || rc=1`, so the one suite whose whole
purpose was to fail could not fail the run, and nobody noticed because it had
nothing to report.

Two habits fall out of that, and they cost nothing:

* **Assert the exit code of your checkers, not just their output.** A checker
  that prints `FAIL` and returns 0 is worse than no checker, because it buys
  the confidence without the coverage.
* **Break it on purpose once.** Swapping two indices in the ARGB→RGBA reorder
  turned the new `texbuildcheck.mjs` red on 34 of 69 textures. Until a check
  has been seen to fail against a defect you introduced, all you know is that
  it passes — which is also what an empty check does.

That second habit is what found the gap this section is about. The reorder had
never been tested at all: `texvmdiff` compares the VM's ARGB output, and the
browser calls a wrapper that reorders it afterwards, so a channel swap would
have put the entire intro in wrong colours with every suite green.

**And the failure mode recurs while you are writing the check.** Three commits
later, `rendercheck.mjs` picked its colour-bearing test frame by sorting every
recorded frame on texture colour spread, then deduplicated that against the
busiest frame. Sabotaging the textures to greyscale to see the colour assertion
fail instead made the two frames *collapse onto each other*, the colour target
was deduped away, and the run reported "all checks passed" against textures with
no colour in them. The assertion did not fail — it stopped existing.

The fix generalises: **assert the precondition your check depends on, before the
check.** "The dataset contains a frame whose textures carry colour" is now its
own line that fails on its own, so the property cannot quietly vanish along with
the thing it was measuring. A check selected from data is only as trustworthy as
the selection, and the selection is code too.

## Ask the instruction, not the arithmetic

A reimplementation can have every structure right — the correct handler, the
correct operands, the correct order — and still miss by one level at scattered
pixels, because the arithmetic the code performs is not the arithmetic the code
means. Three examples from one afternoon on one subsystem:

* `stfs` is not a rounding conversion. PowerPC defines it as a repack of the
  bits, so it **truncates**; a `Float32Array` assignment rounds to nearest.
* `fmadd` and `fnmsub` round once. `a*b + c` rounds twice.
* two reciprocal estimates in the same helper, `fres` and `frsqrte`, do not
  round alike — one comes back single, the other double.

None of these is decidable by reading, and all three are decidable by running:
upload a handful of instructions with known inputs and read the result bits
back. The probe is smaller than the argument about what the manual implies, and
unlike the argument it cannot be wrong.

The corollary is about oracles. A byte oracle cannot see a value that is wrong
by less than a rounding boundary — it reports "correct" for as long as the error
stays small, then reports one wrong pixel when it does not, pointing at the pixel
that crossed rather than at the code that drifted. If the original keeps its
state in memory, dump that state instead: the same harness that returns a
program's output can be pointed at its intermediate surface, and then a wrong
value is measurable in ulps rather than inferred from where it happened to tip
over. Doing that turned "eight subpixels off by one" into "the step is one ulp
high, here is the multiply".

## The claim is the machine's output

Both of nowhere's shipped visual bugs — the kaleido ellipse and the credits
texturing — were one asymmetric x87 instruction read in the wrong direction,
and both were transcribed **correctly from a wrong spec**: the port matched
the `.md`, and only the binary disagreed. Worse, every existing gate stayed
green while they shipped, so "all gates passed" and "all gates I remembered
to run passed" were indistinguishable. Three mechanisms now close that class,
and each one turns a habit into an exit code:

* **The reversed-op ledger** (`work/re/x87-ledger.json`,
  `tools/x87-ledger-check.mjs`): every FDIVR/FSUBR/FPATAN/FIST site in an
  adopted module's disassembly has a per-VA row stating the direction as read
  from the instruction, where the port implements it, and which gate verifies
  it. Coverage is checked both ways — a site without a row and a row without
  a site both fail. Unadopted modules print as counted debt, not silence.
  The shared primitives live in `shared/fp/x87.mjs`, where the direction is
  in the signature and pinned by tests against SDM-derived literals.

* **Anchored specs** (`tools/spec-check.mjs`): a spec that quotes machine
  facts quotes them as address-anchored asm in fenced blocks, and a tool
  holds the quote against the disassembly export. A paraphrase cannot be
  checked against anything; the pre-fix kaleido.md, run through today's
  spec-check, fails — which is the whole point.

* **The evidence protocol** (`docs/EVIDENCE.md`): `verify:<slug>` runs every
  gate a production declares in `work/verify/gates.json` — with each gate's
  sabotage mode re-run as a standing assertion that the gate can still fail —
  rules the sweep against a blessed baseline with per-production **measured**
  noise thresholds, and composes the claim block from recorded exit codes
  pinned to HEAD. A fix commit pastes the block; a claim from a red or stale
  tree refuses to compose. The claim is the machine's output, not the
  author's prose — the author's prose is what shipped "all clean" over a red
  test.

## The draw stream outranks the tape

There are two ways to ask whether a port is right. The first compares its pixels
with a **video of the original**, the capture. The second runs the original under
**emulation** and compares the port's calls into the graphics API with the
original's own, draw by draw. The repository began with the first. It now works
by the second wherever the original can be made to run. The capture stays, but in
a smaller job. This section is the argument for that order, including what it
costs, because both halves were paid for.

### What the draw stream gives that the capture cannot

- **A defect has an address.** A call-stream diff says *which* draw differs and
  in *which* parameter: a matrix entry, a texture binding, a blend mode, a vertex
  count. A pixel score says only that a frame differs somewhere. In a demo whose
  layers overlap, nothing more can be read from it. Energia's pixel campaign
  scored against the capture, then against single frames of the original under
  Wine. It reached r ≈ 0.36 and had several findings withdrawn as confounds. The
  call-stream method that replaced it settled three of the open items and pinned
  the rest to an exact gap (`productions/energia/work/re/INVENTORY.md`).
- **It finds what looks plausible.** Channel 5 drew 37 of its 94 scene layers
  from the wrong camera: Camera01 throughout a run of parts that cycles
  Camera01–05. Every one of those frames was a well-composed picture of the right
  scene. A trace of `morning.exe` showed Camera02 and Camera04 where the script
  names them, and Camera01 nowhere. Sonnet's draw order diverges from the
  original's at draw 11 of one scene. It decides what blends over what, yet a
  pixel score sees it only as a frame that is somewhat off; the stream names the
  draw.
- **The ceiling is 1.0.** A capture is compressed, blurred, rescaled and sampled
  at an unknown frame rate. Its own adjacent frames can correlate at 0.73, which
  caps every score at 0.73 however perfect the port (see the next section). A
  recorded call has no such limit: two recordings of Genoaux were byte-identical
  once thread ids were stripped.
- **Time is an input.** With the clock stepped, any instant can be recorded out
  of order, reproducibly, without playing the show to reach it. A capture shows
  each instant once, at whatever moment the recording machine happened to show
  it.
- **It does not reward fitting the wrong thing.** A port tuned toward a capture
  learns the capture's compression and gamma. At energia's 178.6 s window the
  port is 0.82 (mean |d| per pixel) from the original's own frame replayed in
  Mesa. The capture is 18.7 from that same frame. The capture score dropped
  (r 0.68 → 0.57) as the port moved *toward* the original. Read by the capture,
  that was a regression; read by the stream, it was a fix.
- **It is a test, not a judgement.** A blessed artifact of the original's calls
  makes a gate that fails, can be sabotaged, and runs on a fresh clone without
  the container, because recording needs the emulator and reading does not. A
  capture score can only ever be a threshold somebody chose.

### What the capture gives that the draw stream cannot

The trade has a cost, and it is easy to stop seeing.

- **The stream records what was submitted, not what was seen.** What happens
  after the call is implementation-defined: rasterisation, line coverage,
  dithering, fog tables, texture filtering and gamma. Energia's `GL_LINE_SMOOTH`
  streaks are the whole remaining gap at three windows. Coverage there is
  implementation-defined, Mesa's kernel is not a 2000-era driver, and drivers of
  that era varied. Mesa is a *reference* rasteriser, not the party machine's
  card. Only a capture ever saw that card.
- **The emulator is a different machine.** A Win32 original reaches the
  recorder through Wine, so a Direct3D title's calls pass through Wine's
  translation before they are logged. The stubs that make recording possible (a
  stepped clock, a no-op BASS, a fixed screen mode) are the harness's own code.
  Energia's "+15 s hold bias" was the recorder's own three Return presses, not the
  engine; it was caught by reading the disassembly. A stub that is wrong produces
  a self-consistent wrong oracle, and the capture is the one witness outside the
  apparatus.
- **Cadence is invisible to a stepped clock.** Behaviour that depends on frame
  rate shows up in the trace at whatever rate the recorder ran. Energia's modes
  2–4 advance in fixed 1/24 s steps per displayed frame. Genoaux's tunnel star
  scale depends on frame rate. Only footage carries the rate the original ran at
  in front of an audience, and even footage hides it behind the capture's own
  timing.
- **Coverage.** Some originals do not yet record: Liquid's renderer stopped
  before its first `glClear` until the screen mode was found. Some moments are out
  of a recorder's reach, such as a state only an unbroken show reaches. Some
  productions have no emulator set up. There, the capture is the only evidence.
- **Breadth for free.** Once aligned, one sweep scores the whole show. A
  recording window costs a container run and a parser. As a net for *where to
  look*, the capture is unmatched.

### The order, and what to do when they disagree

1. **The original's call stream**, recorded under emulation, decides *what was
   drawn*: draws, order, matrices, state and resources.
2. **Frames rasterised from that stream** decide *what those calls produce* up
   to implementation-defined behaviour: Mesa replaying the trace, or an
   emulator's own framebuffer, as with Motus under Hatari.
3. **The capture** decides nothing the first two cover. It is the regression net,
   the witness for period hardware and cadence, and the only reference where no
   recording exists.

Fix toward 1 and 2. A capture score that falls while stream agreement rises is
**not a reason to revert**. It is still reported in the claim, because a falling
number left unexplained looks like a regression to the next reader. A gap
between 2 and 3 is a question about the hardware, the driver or the capture, so
it becomes a documented deviation with its bound (energia's D1–D4), not a target
to tune toward. Never move a port away from the original's own calls to gain
correlation with a video of it.

Two limits keep this honest. A stream gate holds only what it parses: energia
lists the texture environment and texture contents per bind as *verification
gaps*, properties no gate holds yet, not as agreements. And the emulator layer is
evidence about the original only as far as its own fidelity has been checked:

- run a positive control through the parser;
- show that the recorded clock is the engine's clock (read from the
  disassembly), not the harness's;
- record twice and get the same bytes.

Where those checks have not been made, the stream is a strong hypothesis, not a
verdict.

## The bar has a name, and the metric has a ceiling

This section is about capture scores: the regression net, and the measure for
productions or moments no recording covers. Two numbers frame every such target,
and both are looked up, not chosen.

**The bar is the best port in the repository, not the sweep's warning
threshold.** Wonder once cleared "no part below 0.55" — the sweep's own
`major` line — at a median of 0.774, and the target was declared met. The
actual expectation was Lapsus: median 0.9499, five of 22 parts below 0.9,
worst part 0.712. Those three numbers — median, count below 0.9, worst
part — are what a bar is, because a good median hides a bad tail. Before
setting a target for a new production, read the benchmark port's current
per-part distribution and quote it; a round number pulled from the air is
how a tool's diagnostic threshold gets mistaken for a goal.

**The ceiling is a property of the capture, not the port.**
`tools/inspect/ceiling.mjs` correlates the reference against its *own* next
frame; a part whose content moves fast enough that adjacent capture frames
only correlate at 0.73 cannot be scored above 0.73 by any port, however
perfect, because the metric cannot resolve differences finer than the
capture's own temporal step. Nine of nowhere's 33 part-entries have ceilings
below 0.925, so "0.925 across the board" was unreachable on the day it was
set — and measuring that on day one is worth more than weeks of chasing it.

The corollary changes what to work on and how to report it. Ranking by raw
score sends you to the wrong part: 0.936 against a ceiling of 0.567 is
saturated and finished, while 0.802 against a ceiling of 1.000 holds two
tenths of real, reachable error. The gap between score and ceiling —
headroom — is the ranking that matters, and the summed *total reachable
gain* is the honest progress figure: nowhere's went 6.11 → 1.48 across a
campaign in which the median only moved 0.729 → 0.940. The sweep files
at-ceiling lows as instrument notes rather than defects for the same reason.

## The sampler must be a pure function

The largest single gain of the nowhere campaign was not a port fix. It was
two bugs in the *measuring* adapter — the `tools/inspect` `render()` that
seeks the demo to a sample — and each is a shape worth knowing.

**First: state that only advances on drawn frames lags a tick-only replay.**
The adapter fast-forwarded with `render: false` and then drew once. But
nowhere evaluates its camera and object splines *inside the draw path*
(`cScene::Render` is `Handle(t)` plus the node walk), so everything the
engine updates while drawing sat a full sample behind — a faithful 16 ms lag
live at 60 Hz became a 2-second-stale camera under the harness. Five of 33
ranked issues evaporated when the fast-forward was made to stop one frame
short, draw that frame, and step onto the sample — median r 0.678 → 0.729
with no port change; sphere, fire, smoke, boarder and animtext had never
been broken. Note the fix reproduces the original's real one-frame lag
rather than removing it, so the port is not flattered. The symptom is
distinctive: the sweep insists the picture is structurally wrong while every
still you pull looks right. When the sweep disagrees with your eyes on a
still, suspect the harness before the port. And when writing any adapter,
ask what the engine only does on a *drawn* frame — that is the state a
tick-only replay will silently desynchronise.

**Second, and worse: the priming draw made `render()` stateful.** The
adapter continued forward from wherever the page happened to be instead of
rewinding, justified by "phase accumulates additively over the same 1/60
steps." Phase does. Geometry does not: effects rebuild meshes in `draw()`,
not `tick()`, so once frames are drawn during a fast-forward, the number of
draws before a sample depends on the *path taken to reach it*.
`repeatability.mjs` measured it: 25 of 40 samples changed with render order.
The contaminated scores were biased low — median 0.918 → 0.940 on the fix,
saturated parts 6 → 10, one part 0.678 → 0.935. Rewinding every sample had
genuinely been too expensive once, but caching scenes as bytes had since
removed that cost, and the shortcut it justified was never revisited: when
the cost that justified an impurity disappears, the impurity does not
disappear with it — someone has to go back.

The tell that caught it is free and general: three parts covering the *same
six capture times* scored 0.978, 0.859 and 0.859. One set of frames cannot
have three scores. Wherever two parts share a capture window, their scores
are a standing consistency check on the instrument.

The rule is one sentence: **an adapter's `render(part, local)` must be a
pure function of its arguments.** Optimising it into a stateful walk
silently makes every score after the first depend on the ones before —
same-order stable, and wrong.

## Count the population before naming a field

Reverse engineering a container tempts you to read structure off a hex dump, and
four samples side by side are very persuasive. In this repository that has now
produced two confident, wrong claims in consecutive commits: a byte pair that
looked like a record delimiter across four scene streams turned out to appear 15
times in a 2-node stream and 23 times in a 29-node one, and a byte called
"constant across all 29" on the strength of the same four samples takes five
distinct values when all 29 are counted.

Both were killed by one command each — count the occurrences, tabulate the field
across every instance — and both would have been believed indefinitely without
it. So the rule is small and worth following literally: **before writing that a
field is constant, count it across the whole population; before writing that a
byte delimits records, count the records.** These are cheaper than the dump that
suggested the pattern.

The worse failure in that pair is the second one. The five values had already
been measured and written down earlier in the same session, and a later
impression from a smaller sample overwrote it. A measurement is only worth what
it costs to take if it is recorded where it will be re-read — and if the document
disagrees with a fresh impression, the document is more likely to be right,
because it was written when someone was looking at the data.

## Let a tool earn the right to be believed

The tools here already have a lineage. `tools/inspect/frame.mjs` records that it was
promoted from Lapsus verification work; `tools/inspect/contrast.mjs` names the Wonder
script whose paths were compiled in. What was missing is the rule that decides when
such a script is evidence, when it belongs to one production, and when it has earned a
place under `tools/`.

The directory does not grant authority. A general-looking program can measure the wrong
layer, and a ten-line probe can settle a question exactly. A tool earns the right to be
believed by naming its observable, asserting its preconditions, and having been seen to
produce both a right answer and a failure.

This matters because the instrument is a real source of wrong findings, not a
hypothetical one. In one Wonder campaign, two of the five dead ends were the
measurement rather than the port: a "global capture zoom" that resampling refuted at a
best scale of exactly 1.00, and a clean one-axis "2/3 V scale defect" that was a trace
scan covering only the last two-thirds of a primitive.

### Three stages, with gates between them

| stage | home | scope |
|---|---|---|
| scratch | `productions/<name>/work/tools/scratch/` | one question, one investigation |
| production-local | `productions/<name>/work/tools/` | repeatable knowledge about that production |
| shared | `tools/inspect/`, `tools/winebox/`, `tools/` | an interface proven across productions |

`/tmp` is fine while a script is only helping choose the next probe. It is not an
evidence store. The first time an output could justify a code change, close a finding,
establish a formula, or become the only way to reach a layer, it moves into
`scratch/` and takes on the gate below.

**A tool may influence a production decision only when all of these hold:**

- its source, exact invocation and input identities are recoverable from the repository;
- its header names the observable, the units and clock domain, the pairing rule, and
  the coverage boundary;
- it asserts the preconditions its conclusion depends on — the instant exists, the held
  frame settled, the scan reached both ends, the primitive closed;
- it has been run against a control whose answer did **not** come from the port
  assumption under test;
- a comparison reports identity when given identical inputs, and a checker has been
  seen to exit non-zero on a deliberate defect;
- a second run over the same pinned inputs reproduces the result.

Before that gate its numbers are directions for the next measurement, not facts.

**Scratch becomes production-local** when any one of these happens: its result is cited
in the RE notes, it causes a port change, it is run in a second session or at a second
instant, or it is the only access to an evidence layer. Promotion means checking it in,
replacing ephemeral inputs with arguments or repo-relative paths, and adding the
validation below. A production-local tool may know its production; it must not depend
on the caller's working directory, a personal absolute path, or a file left in `/tmp`.

**Production-local becomes shared** only when the same observable has been required by a
*second* production, and both pass through the proposed interface without editing the
tool — no production name, schedule, capture offset or asset path compiled in. The
second implementation is part of the proof: `tools/inspect/ADAPTER.md` exists because
Wonder exposed assumptions Lapsus had hidden. Until that second caller exists, a
reusable-looking tool is still production-local.

Shared placement follows the boundary being measured. Capture alignment, frame scoring
and per-frame diagnosis live in `tools/inspect/` and consume `window.__demo`. Running
Win32 originals, clock control, GL recording and original-side state extraction live in
`tools/winebox/`. A bridge between the two sides, or a repository operation, lives
directly under `tools/`.

### Interfaces, names and exit status

A shared tool that resolves production data takes `<production>` as its first argument;
a pure converter takes explicit input and output paths. Name by operation:
`record-*`, `extract-*`, `compare-*`, `*-report`, `*-check`.

**`check` and `verify` are reserved for programs that can fail on the property they
name.** A non-gating diagnostic is a *report*: it may print differences and exit 0,
because differences are its output — but it must say so in its header and must never be
placed behind `&&` as though it were a gate. This is the same rule as *a check that
cannot exit non-zero is a report*, applied at naming time.

Use explicit unit names once a value crosses between tools — `captureSeconds`,
`showSeconds`, `order`, `qpcTicks` — never a bare `time`. An unqualified time is how
capture seconds were passed to a tool expecting show seconds, 83.3 ms apart, producing
a fully-formed false defect ("27× too bright") that survived until the units were named.

Exit status: `0` passed or completed · `1` the measured property failed, or the input
was malformed or incomplete · `2` invocation error · `77` the oracle or platform is
absent, as `tools/winebox/parse-gl-trace.mjs` already uses.

### The header is part of the instrument

The long headers on `tools/inspect/compare.mjs`, `tools/inspect/phase.mjs` and
`tools/winebox/exe-draw-state.sh` are load-bearing: they record the wrong answer the
guard prevents, not just what the code does. Keep that style — but keep it proportionate,
or it becomes ceremony that gets skipped and the protocol dies.

**Every tool, at any stage, states four things:**

```text
PURPOSE / INVOCATION
MODE:        CHECK | REPORT | EXTRACT | RECORD
OBSERVABLE:  what value leaves the instrument, at what semantic layer
UNITS:       time domain, scale, matrix convention, image row order
```

**Promoted tools add**, because they are now being trusted by people who did not write
them:

```text
PAIRING AND COVERAGE:   how the Nth item is joined to the Nth, and how it knows it saw all of them
VALIDATION:             the control that was run, and what it proved
FALSE FINDING PREVENTED: the concrete wrong decision this blocks
LIMITATIONS:            the inputs and conclusions it excludes
STATUS:                 experimental | active | superseded  (+ PROMOTED FROM / SUPERSEDED BY)
```

A function address establishes provenance, not truth. A known answer has to come from
the executable's output, a driver query, or preserved bytes. A hand calculation that
encodes the port's current assumption stays an assumption even with a real address
printed beside it — that is exactly how a unit test asserting `20.9375` kept a wrong
tangent bias green for months.

### Choose the observable before writing the parser

Compare the earliest behaviour both sides must share, not the mechanism each happens to
use. `tools/record-minigl-draws.mjs` records MiniGL's fixed-function boundary rather
than WebGL calls because immediate mode and batching are *supposed* to differ. Inside
that boundary the same rule applies: comparing texture matrices reported 39 of 44 draws
different when the executable bakes scroll into texcoords and the port uses a matrix
translate — the sampled texel was identical, so effective UV was the observable.

In order of preference:

1. output or intermediate state produced by the original's own code;
2. where API semantics decide the answer, ask the implementation that owns them —
   `glretrace -D`, not a regex model of OpenGL's selectors;
3. canonicalise only differences proven not to affect behaviour;
4. pixels and statistical scores last, to rank and diagnose — and then record the
   capture ceiling and noise floor, because a correlation is not proof of a formula.

**Ordering beats counting** wherever both streams preserve order. Pair the Nth draw with
the Nth draw and assert the count sequences first. A vertex count is a coverage value,
not an identity: two live effects both submitted 4719 vertices, and pairing on it cost
three wrong fixes and a −0.14 regression. `sort | uniq -c` is for inventory and is
forbidden before pairing, because it destroys the relation the comparison needs.

**The chain of observables ends in a layer you wrote, and that layer is a
suspect too.** Every port here reaches the screen through a hand-written
shim — `minigl.js`, `minid3d7.js` — that emulates a fixed-function API over
WebGL, and a residual is not "resolved as far as the binary can take it"
until that shim has been explicitly ruled in or out. On one Wonder residual,
every piece of evidence compared the port's *computed* texture coordinates
against the executable's submitted ones — a comparison that was correct and
still could not close the issue, because nothing in it verified what the
shim actually hands WebGL: wrap and clamp state, texture-environment
emulation, precision. Comparing computation against computation leaves the
emulation layer unexamined on both sides. Before closing or down-scoping a
rendering difference, audit the shim path for the affected draws as a
decidable check — what the shim submitted, not what the effect calculated.

### Validation grows with the tool

Scratch, to cross the gate: one independent control, one exercised failure path, a
repeat run, and — if it compares — an identity check.

Promoted, add whichever apply:

- a known-answer fixture from the executable, preserved input, or oracle;
- a reflexive diff proving A against A reports nothing;
- a deliberate defect that makes it exit non-zero;
- a **coverage assertion** — expected counts, balanced begin/end, whole primitive range,
  explicit failure on truncation. A partial scan that happens to contain two-thirds of
  the vertices must fail as incomplete, not return a tidy two-thirds scale;
- a **settled-frame assertion** where startup exists — a repeated tail signature, never
  just "the last frame";
- an **orientation control** where storage order is ambiguous. A texture with readable
  text proves `glretrace` emits rows bottom-up; an image that looks plausible either way
  proves nothing;
- explicit fixtures for foreign value representations. `"GL_TRUE"` and `"GL_FALSE"` are
  both strings, and host truthiness is not a GL boolean parser.

Identity is necessary and insufficient: an empty extractor equals itself. Assert the
control actually contains the property the tool exists to expose —
`parse-gl-trace.mjs` does this by rejecting a long moving run with too few distinct
frame digests.

### Limitations must execute, not merely be remembered

A limitation names the inputs or conclusions it excludes. "Report only; pairing is not
injective" is a limitation. "Experimental" is not.

When a better observable supersedes a tool, change its header in the same commit as the
replacement: `STATUS: superseded`, name `SUPERSEDED BY`, update the callers. Partial
supersession is stated the same way — a parser can stay active for call inventory while
being forbidden for GL state reconstruction, and it should refuse that mode rather than
silently emit the field it is known to get wrong. Keeping a file for archaeology is
compatible with preventing its bad answer from re-entering the investigation.

### Short rules, each paid for

- Don't replay GL selector semantics when a real driver can answer.
- Don't apply host truthiness to `"GL_TRUE"` / `"GL_FALSE"`.
- Don't pair draws by vertex count, texture size, or any non-unique value.
- Don't aggregate, sort or deduplicate until pairing is done.
- Don't pass a naked time between tools; name the domain and the unit.
- Don't compare texture matrices when effective UV is the shared behaviour.
- Don't take a startup or partial tail frame without a settled-frame guard.
- Don't scan part of a primitive and report the fraction as geometry.
- Don't assume image row order; prove it with an asymmetric control.
- Don't manufacture a known answer from the assumption under test.
- Don't call it a check until a real defect has made it exit non-zero.
- Don't accept a score target before measuring each part's capture ceiling.
- Don't rank parts by raw score; rank by headroom against the ceiling.
- Don't close a residual as binary-exhausted until your own shim is audited.
- Don't let a sampler carry state between samples; `render()` is pure.

### Close the scratch ledger before closing the investigation

An investigation that creates scratch code keeps
`productions/<name>/work/tools/SCRATCH.md`: one line per script — purpose, path, the
question it answered, and its disposition. At the end every entry is **promoted**
(locally, or shared if it passed the second-production gate), **kept as a lesson** with
its failing fixture when its wrong measurement is itself the thing another tool must
prevent, or **deleted**, recording only the discarded question.

No investigation closes while an evidence-bearing script exists only in `/tmp` or shell
history. This does not preserve every throwaway; it preserves every instrument the
reconstruction came to depend on.

The same discipline applies one level up. A campaign does not close while its
lessons live only in a session's notes or one person's memory: the final pass
over a production asks *what did this one teach the method*, and promotes the
answer into this document. Every section above arrived that way — the ones
that almost didn't are the ones this rule exists for.

## When two things move together, vary one and hold the other

Three measurements that differ in two variables at once are not evidence about
either, however precise they are. That sounds too obvious to write down, and it
still cost this repository a withdrawn finding, a field added to `prod.json`, a
change to `wine-sweep.mjs` and a rewritten summary document.

Energia's `compositor_mode_4` draws a marching-cubes surface over a particle
system. Three oracle probes gave:

    show 136.367   11 rendered frames    1428 indices
    show 146.600   61 rendered frames   17352 indices
    show 153.500   60 rendered frames   17220 indices

Read down the frame-count column and the conclusion writes itself: the geometry
tracks how many frames the container happened to render, so a held-clock capture
cannot produce a faithful reference, so eighteen of forty-five scored instants are
worthless. There was even a note in `BASS_STUB_NOTES.md` about particle emitters
advancing per rendered frame to make it feel confirmed.

But those are three different SHOW TIMES — local 4.4, 14.6 and 21.5 seconds into
the part. The particles disperse as the part runs, so the surface grows. That is
the effect working correctly. The frame counts differed only because the runs
differed in length, and the two columns were never separated.

The control took one command: re-capture the *same* instant with the frame index
pinned, `SUNF_HOLD_FRAMES=131`, in a run recording 401 frames instead of 11. The
result was byte-identical to the original capture — same sha256, same 664,866
bytes. Twelvefold difference in run length, different frame-selection rule, same
image.

So before naming a cause from a table, check that exactly one thing varies down the
column you are reading. If two do, the cheap move is almost always to hold one
fixed and re-measure, and it is cheaper than the retraction. The tool built to work
around the imagined problem — pinning which frame gets snapshotted — turned out to
be worth keeping for exactly this: it makes "does this depend on run length" an
experiment rather than an argument.

## Confirm the effect issues the call you are collecting

A recorder that cannot see a submission path reports its absence as a defect in
whichever side it *can* see. That has now happened twice in one campaign, in two
disguises, and both times it produced a confident finding backed by real numbers.

The first was `glDrawElements`. `parse-gl-trace.mjs` read only immediate-mode
`glBegin`/`glEnd` blocks, so energia's EXP scenes — which fill each mesh with an
indexed draw *and then* overlay a line pass — looked like they drew wireframe
*instead of* fills. Comparing half of one side against all of the other paired a
wireframe block against a fill and reported "the port draws 240 where the original
draws 84".

The second was `glLoadMatrixf`. Chasing `compositor_mode_4`, an extractor collected
`glLoadMatrixf` calls and recovered camera eyes from them. Mode 4's camera is built
with `glLoadIdentity` followed by `glTranslatef`/`glRotatef` and never issues
`glLoadMatrixf` at all, so every recovered "mode-4 eye" belonged to a different
effect. That produced a rigorous-looking reachable-range bound, a three-instant
comparison, and five carefully rejected candidate compositions — all against the
wrong matrix. The most persuasive detail in the whole thread was that the eye's y
was *identically zero* at three instants, which is exactly the kind of structural
fact that feels like it cannot be coincidence. It was a fact about someone else.

Both were caught the same way: by reading the engine's code for the effect in
question and finding it made calls the recorder was not collecting. So before
comparing a quantity across the two sides, **check that the original actually emits
the call your recorder gathers** — `grep` the disassembly for the effect's own draw
or matrix calls first. It costs one search, and the alternative is a defect report
about a different effect entirely.

The corollary is about *strength* of evidence. In both cases the wrong finding was
supported by more, and more precise, numbers than the right one — 20 groups paired
to the vertex, three instants agreeing to two decimals. Precision measures the
instrument, not the claim.

## Read the port before indicting it

A difference between the binary and the port is not automatically a port defect.
Sometimes the port is right and the difference is a documented, necessary
adaptation — and the fastest way to find out is to read the port's own account of
the code you are about to accuse.

Energia's `compositor_mode_2` cost two commits to this. The executable draws its
particles as three `GL_LINES` passes at widths 1, 4 and 12; the port emits quads.
That looked like a clear finding, and it was written up as "the third
lines-vs-fills mismatch in this port", followed by a second commit reading the
widths out of the disassembly and reporting 1/4/12 as newly recovered. Three lines
below where the reading of the port had stopped:

    // GL line widths above one are not portable in WebGL. Recreate the
    // executable's three paired line passes as clipped screen-space quads.
    for (const width of [1, 4, 12]) { ... }

The port already had the widths, both colour branches, the alpha constant and the
three passes. `minigl.js` clamps `lineWidth` to `ALIASED_LINE_WIDTH_RANGE`, which
is [1,1] on essentially every WebGL implementation, so wide lines are not available
at all and the quad expansion is the only correct implementation.

The detail worth keeping is which way the strongest clue pointed. The port's alpha
constant is named `LINE_ALPHA`, and that was cited in the accusation as evidence
that someone had ported a line routine carelessly and left the name behind. It was
the opposite: evidence that they knew exactly what the routine drew and had
converted it deliberately. **A clue that fits your hypothesis and also fits its
negation is not evidence.**

So: before writing that the port is wrong, read the port — the function, its
comments, and the constants it already carries. The binary tells you what the
original did. Only the port can tell you whether it already knows.

## Reconstruction, not restoration

None of this is the original source code. It is a reconstruction from the
shipped binaries plus whatever the groups published themselves. Where behaviour
was inferred rather than proven, the source says so, and the reverse-engineering
notes record the address the claim came from so the next person can check it.

Original bugs are preserved, not corrected: a light position that overwrites the
same coordinate three times, an asymmetric deblocking pass, a texture stage that
reads past its table. These are how the productions actually looked on the
night, and that is the artefact worth keeping.

## Tools

`upx` · `ghidra` (headless) · `ndisasm` · `pefile` · `numpy` · `ffmpeg` ·
`yt-dlp` · `node-canvas` (offline text rasterising with the period-correct
fonts) · `puppeteer-core` + headless Chrome (verification) · plain WebGL2 ·
a hand-written Direct3D 7 immediate-mode shim over WebGL2.

For the Amiga work: `lhasa` · `amitools` (`hunktool`) · `capstone` · `ghidra`
with the PowerPC processor module · `qemu-user` (running the original's own
subsystems, above) · a hand-written Hunk loader, because stock tooling rejects
the `0xC0000000` memory-flags encoding these executables use.

## Credits

All original code, design, music and artwork remain the work — and the credit —
of **Aardbei** and **threestate**, and of the tool authors whose formats these
intros stand on. Jürgen Wothke's `webIXS` made the *please the cookie thing*
soundtrack recoverable.

Restoration by coat / solar, with Claude (Anthropic).
