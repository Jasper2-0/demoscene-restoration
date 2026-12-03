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
- `time = (now − epoch) / freq + [0x55a26c]` → `[0x55a1ac]`, the show time. `[0x55a26c]` is a
  SEEK OFFSET, 0 at start, moved only by keys in the window procedure (around `0x40e84a`):
  Return `+= [0x43764c]` = 5.0 s, Up / Down `±= [0x4371e0]` = 1.0 s, Home sets `[0x55a25c]`,
  Escape quits.
- **The old "+15.000 s hold bias" was the recorder, not the demo.** `frame-at.sh` presses Return
  three times to get past a setup dialog energia does not have; each press seeks +5 s. Stepped
  recordings that still pressed Return showed the rotation channel jumping by 50° at the press
  instants. `record-stepped.sh` presses nothing (`prod.json` `oracle.dialog: false`), so there the
  show time IS the stepped clock — verified: the dot field's angle reads 10 × clock, 200 … 208 at
  20.0 … 20.8 s, with no jumps.
- When the byte `[0x55a254]` is set, `time = [0x55a274] (a frame counter) × [0x437644]` instead —
  a fixed-rate mode. Not yet established whether anything sets it.

## The instrument

1. **Stepped clock** — `tools/winebox/bassstub` `SUNF_QPC_FRAME` / `SUNF_QPC_FROM`: QPC reads 0
   through the epoch latch, then `FROM + frames × FRAME` seconds, constant within a frame,
   advancing at `wglSwapBuffers` (hooked through `GetProcAddress`, which is how energia reaches
   opengl32). One container run is a WINDOW of the show at known instants: 8 frames in ~15 s.
2. **Record** — `tools/winebox/record-stepped.sh energia <fromShow> <frames> <step> <outdir>`:
   apitrace (values, not pointers) plus the stub's `swap.log`, one `swap frame=N clock=S swap=K`
   line per frame (K = the absolute swap index, startup frames included). No key presses.
   Outputs go under `work/oracle/out/` (gitignored).
3. **Parse** — `apitrace dump --color=never trace.trace | node tools/winebox/parse-apitrace.mjs
   --swaps swap.log --out original.jsonl`: per stepped frame its ops, and its draws with the
   modelview / projection in effect (tracked from the recorded matrix calls and their values) and
   the vertex bounding box.
4. **Record the port** at the same instants: `node tools/record-minigl-draws.mjs energia --times
   20,20.1,… --matrix --out port.jsonl` (matrices observed in MiniGL, not rebuilt).
5. **Diff** — `node tools/winebox/compare-ops.mjs original.jsonl port.jsonl [--draws]`: ops by
   submission order (LCS), or draws paired by order on mode:count:texture with their matrices and
   bounds compared numerically. The first differing draw names the defect; read the dump around it.
6. **Gate** — `node work/verify/callstream.mjs --bless <window> original.jsonl` condenses the window
   into `work/verify/oracle-callstream-<window>.json.gz` (committed, gzipped); the `callstream` gate records the port
   and compares strictly. Sabotage `CALLSTREAM_SABOTAGE=matrix|order|drop`. A draw the port need not
   make goes in the window's `allowed` list WITH its reason.

The clock SEQUENCE is part of the input: the first stepped frame sees `dt = FROM` (a jump from the
epoch), and the three integrating effects (compositor modes 2, 3, 4) depend on every dt since
their clip started. The port must replay the recorded sequence for those, as contour's does.

## Status

- [x] Stepped clock in bassstub; recorder; one QPC read per frame; the +15 s explained (keys).
- [x] Parser: apitrace dump → draw-stream records with matrices and bounds.
- [x] Port recording at recorded instants (`--times --matrix`); op and draw comparison.
- [x] Blessed window `s20` (20.0–20.4 s) + the `callstream` gate, three sabotage modes.
- [ ] More windows across the show (one per scene; the opening 0–15 s, every compositor mode).
- [ ] Blend / depth / colour state and texcoords in the comparison.
- [ ] The integrating effects (compositor modes 2–4), replaying the recorded clock sequence.
- [ ] Evidence records (`work/evidence/`) for the layers whose agreement is PROVEN by address +
      trace; the wave field's fixes first need a second window (see `EFFECT_STATUS.md`).
- [ ] The `allowed` alpha-0 quad: the startup frames draw the same black quad at alpha 1 —
      probably a fade from black that the 0 → 20 s jump collapsed. Record a window from clock 0
      in small steps and check the port has that fade.

### Window s20 — what the first comparison found (2026-12-03)

Before: 1 of 20 draws per frame agreed. After: every paired draw agrees in all 5 frames.

| effect | defect | fixed from |
|---|---|---|
| dot field (0x410470) | rotations applied z,y,x; the original applies x,y,z (0x4104f5/0x410514/0x410533) | trace + disasm |
| dot field | quads drawn in model space; the original reads the modelview back (`glGetFloatv` 0x410936), loads identity and emits eye-space BILLBOARDS, corners (−,−)(−,+)(+,+)(+,−) | trace: every centre back-projects onto the lattice |
| wave field (0x411e10) | camera built Z-up (shared `lookAtMatrix`) — rolled ~126°; the original's is Y-up | all 10 loaded matrices to < 6e-7 |
| wave field | frustum x/y half-extents swapped (2.9·aspect × 2.9 → 2.9 × 2.9·aspect) | trace projection |
| wave field | second pass reused the first pass's camera; the original loads its own, eye 300 lower in x | trace |
| hardcoded cylinder (0x40f070) | frustum ±1.75; the executable pushes ±0.5 (0x40f0c5/0x40f0bf) | disasm + trace |
| hardcoded cylinder | second placement rotated sin(t·0.3+234234)·400; the executable does t × 10.0 (0x40f367, [0x437418]) | disasm + trace |
| texture cut (0x410080) | equivalent but written in another frame; now the original's ortho(−1,1,−1,1) and ±1 corners | trace |

Open: the first stepped frame carries one extra black quad at alpha 0 (no visible effect AT s20; `allowed`
in oracle-callstream-s20.json.gz). Every one of these defects had been invisible to — or tuned around by — the pixel
correlation.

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
