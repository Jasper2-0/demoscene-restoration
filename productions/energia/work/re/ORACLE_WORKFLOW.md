# Energia — the call-stream oracle (the working method, from 2026-12-03)

`Energia_FIXED.exe`, `demo.dat` and the released soundtrack define the port's behaviour. The
port is right where it submits what the executable submits: the same GL calls, in the same order,
with the same values, at the same instant. That is checked by RUNNING the original under Wine,
recording its GL call stream, and diffing it against the port's — not by comparing pixels.

The previous campaign compared pixels (`archive/`, superseded): against a compressed capture, then
against frames of the original rendered one held instant per container run. In a demo whose
effects overlap, a frame's correlation cannot say which layer is wrong, and every sample cost a
full Wine boot. It reached r ≈ 0.36. The capture stays useful for one thing only: a last look,
after the call streams agree.

## The clock (recovered 2026-12-03, `disasm.asm` 0x40eaaa..0x40eb50)

Energia reads `QueryPerformanceCounter` exactly once per frame (call site `0x40eab7`; plus two
one-time reads at `0x40e682` and `0x40ea84`, the epoch) and keeps two values:

- `dt = (now − previous) / freq` → `[0x55a200]`, the step the simulations integrate;
- `time = (now − epoch) / freq + [0x55a26c]` → `[0x55a1ac]`, the show time. The added constant is
  the "+15.000 s hold bias" the old campaign measured from the draw stream without finding its
  cause: it is the engine's own start offset (`FADD [0x55a26c]` at `0x40eb42`).
- When the byte `[0x55a254]` is set, `time = [0x55a274] (a frame counter) × [0x437644]` instead —
  a fixed-rate mode. Not yet established whether anything sets it.

## The instrument

1. **Stepped clock** — `tools/winebox/bassstub` `SUNF_QPC_FRAME` / `SUNF_QPC_FROM`: QPC reads 0
   through the epoch latch, then `FROM + frames × FRAME` seconds, constant within a frame,
   advancing at `wglSwapBuffers` (hooked through `GetProcAddress`, which is how energia reaches
   opengl32). One container run is a WINDOW of the show at known instants: 8 frames in ~15 s.
2. **Record** — `tools/winebox/record-stepped.sh energia <fromShow> <frames> <step> <outdir>`:
   apitrace (values, not pointers) plus the stub's `swap.log`, one `swap frame=N clock=S` line per
   frame. Show time = clock + 15.000. Outputs go under `work/oracle/out/` (gitignored).
3. **Parse** each frame into a draw-stream record (`tools/DRAWSTREAM.md`).
4. **Record the port** at the same instants with `tools/record-minigl-draws.mjs`.
5. **Diff by submission order**, never by count. The first differing call names the defect.
6. **Gate**: a blessed artifact per recorded window (digests per frame) committed beside
   `work/verify/gates.json`, and a hermetic gate holding the port to it — so a fresh clone without
   Docker still checks fidelity. Every gate declares a sabotage mode.

The clock SEQUENCE is part of the input: the first stepped frame sees `dt = FROM` (a jump from the
epoch), and the three integrating effects (compositor modes 2, 3, 4) depend on every dt since
their clip started. The port must replay the recorded sequence for those, as contour's does.

## Status

- [x] Stepped clock in bassstub; recorder; one-QPC-per-frame and the 15 s offset established.
- [ ] Parser: apitrace dump → draw-stream records.
- [ ] Port recording at recorded instants; first diff (start with the opening, 15–56 s).
- [ ] The blessed artifact + hermetic gate; evidence records as layers go exact.
- [ ] The integrating effects, replaying the recorded clock sequence.

`work/re/EFFECT_STATUS.md` signs a layer off only when its draws agree with the original's.

## Reading the executable

Ghidra's decompilation and the raw disassembly, paired (`decompiled.c` / `disasm.asm`): the
former for ownership and control flow, the latter authoritative for x87 stack behaviour,
comparisons, float width, constants and indirect-call arguments.

```sh
/bin/zsh productions/energia/work/tools/run-oracle-audit.zsh        # refresh both exports + x87_audit.md
/bin/zsh productions/energia/work/tools/disassemble-energia.zsh 0x408680 0x408720
/bin/zsh productions/energia/work/tools/dump-energia-bytes.zsh 0x437608 0x437648
```
