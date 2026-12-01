# Reading guide for `BH04 wunderbar.exe`

For anyone (human or agent) recovering a subsystem. Read `AGENTS.md` at the repo root
first: an investigator adds probes, annotations and specs; it does NOT implement the port.

## The artifact

`productions/wunderbar/work/unpacked/wunderbar/BH04 wunderbar.exe`, sha256 `2b6716f4…4500`,
PE32, image base 0x400000, MSVC 7 **debug build**: no inlining, every local on the stack,
`0xcccccccc` stack fill, `__RTC_CheckEsp` calls after every call (ignore them), and an
incremental-link jump table (`thunk_FUN_…` in Ghidra, `->addr` in `re.py fn`).

Engine "Noir 3D" (classes `Noir3D::*`), demo system (`NDS_*`), demo effects
(`Noir3D::S404::*`, code at 0x52e000–0x54c200). Source file names appear in assert
strings (`.\N3D_Surface.cpp`), and assert EXPRESSIONS are in the image — they name
members and are the best free documentation there is.

## Tools (run from the repo root)

```sh
R="python3 -I productions/wunderbar/work/tools/re.py"
$R c <addr>...            # Ghidra decompile of the function(s) STARTING at addr (hex, no 0x)
$R c <addr> --dis         # Ghidra listing of the same function
$R fn <start> <end> all   # objdump listing of an address range, strings + thunk targets resolved
$R fn <start> <end>       # same, only calls / compares / jumps / strings
$R xref <addr>...         # callers of a function (through thunks)
$R str '<regex>'          # strings in .rdata/.data with the code addresses that reference them
$R f32 <addr>...          # a float/double/u32 constant at an address
node productions/wunderbar/work/tools/vtables.mjs [filter]   # C++ vtables by RTTI class name, slot -> function
node productions/wunderbar/work/tools/drawstate.mjs productions/wunderbar/work/oracle/out/<rec>   # a recorded frame's draws
```

`grep -n` over `productions/wunderbar/work/re/out/wb.c` (10 MB decompile) and `wb.dis` is
fine too. Function markers are `// ==== FUN_00532bd0 @ 00532bd0 ====`.

## How to read this binary without being fooled

1. **The decompiler loses arguments and x87 math.** In this build Ghidra often shows a
   call's pushed arguments as assignments to unrelated locals (`local_30 = 0.1;`) and
   drops the `this` pointer (ECX) entirely. It also silently drops x87 expressions.
   Use the decompile for STRUCTURE (loops, branches, call order) and the listing
   (`c --dis` or `fn … all`) for VALUES: which constant is pushed, in what order, which
   object is in ECX, the exact order of `fld/fmul/fadd/fsub/fdiv(r)`.
2. **Calling conventions.** Methods are `thiscall`: `this` in ECX, arguments pushed right
   to left, so the LAST push before the call is the FIRST argument. Floats are pushed as
   `push ecx; fstp dword ptr [esp]` or as immediates (`push 0x3f800000` = 1.0f).
   Float results come back in ST(0).
3. **x87 operand order matters.** `fsub [m]` is ST0 − m; `fsubr [m]` is m − ST0;
   `fdiv [m]` is ST0 / m; `fdivr [m]` is m / ST0. Quote the instruction when you state a
   subtraction or division. Both shipped visual bugs in an earlier production were one
   reversed x87 op.
4. **Precision.** The render thread runs with x87 precision control at 24 bits (the
   Direct3D device is created without FPU_PRESERVE), and the SSE code is scalar single.
   Treat every arithmetic result as rounded to float32 after each operation. `sin`/`cos`
   are `FUN_0053bfe0` / `FUN_0053bf50` wrappers around the C runtime's double routines:
   establish which is which from the callee (`fsin`/`fcos`) rather than assuming.
5. **Constants are read, never guessed.** `$R f32 <addr>` for every `_DAT_007b…` a
   formula uses. An immediate like `0x41200000` is a float: say `10.0 (0x41200000)`.
6. **Names are not established by guessing.** A function is "setPosition" only if an
   assert string, an XML attribute it parses, a log string, or its effect on a recorded
   draw says so. Otherwise call it by address and describe what it does.

## What is already known (see NOTES.md for evidence)

- `FUN_0068b8f0` EffectManager singleton; `FUN_0068c900` its per-frame update (clock,
  spectrum level, bindings, layers); `FUN_0068cb70` its render (post-processing begin,
  each layer's `FUN_00694320`, post-processing end); `FUN_0068c6e0` show time.
- Effect vtable: +0x08 onStart(time), +0x0c onStop(time), +0x10 frame(localTime).
  `node …/vtables.mjs S404` lists every effect class with its functions.
- `FUN_0057c0c0` Renderer singleton; `FUN_00588c60` set world matrix; `FUN_005898f0`
  render an overlay surface; `FUN_00588ea0` a per-light render with two modes.
- Matrix4f: 16 floats in rows of 4, Direct3D row-vector convention (translation in the
  fourth row: `FUN_005926d0` writes m[3][0..2]; `FUN_00592770` writes the diagonal).
- `FUN_005457a0` clamp(x, lo, hi). `FUN_0053f1a0` reads an effect parameter (Var) as float.
- Surface members by assert name: +0x44 positions, +0x4c normals, +0x54 tangents,
  +0x6c texCoords, +0x2c indices, +0x34 texIndices.
- Recorded draws name every shader uniform (via the bytecode constant table) and every
  texture; `drawstate.mjs` prints them. USE THEM: a formula you recover should reproduce
  the numbers in a recorded draw, and saying which draw and which number is the best
  evidence a spec can carry.

## Deliverable

One Markdown file under `productions/wunderbar/work/re/specs/`, written for someone who
will implement from it WITHOUT reopening the binary:

- for each function: its address, what it does, its inputs, and pseudocode in the
  original's operation order with every constant given as value + address;
- the instruction-level evidence for anything arithmetic: a short quoted listing excerpt
  with addresses (5–15 lines), especially for subtractions, divisions, comparisons and
  loop bounds;
- object layouts you relied on (member offset → meaning, and how you know);
- an explicit **UNKNOWN / NOT READ** list. "Cannot determine yet" plus the next probe is
  a valid and valued result; a confident guess is not.

Status words: PROVEN (read from instructions, quoted) · OBSERVED (seen in a recording,
mechanism not read) · HYPOTHESIS (plausible, say what would settle it) · UNKNOWN.
Do not edit files outside `work/re/specs/`.
