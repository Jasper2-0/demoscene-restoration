# Decompiles

Targeted Ghidra decompiles taken during triage, kept because the claims in the
study cite them. Each is a handful of functions, not a whole-program export —
the multi-megabyte full dumps and disassembly listings were deliberately left
out, as were the Ghidra project databases (they embed the analyzed originals;
see the root README's "what is deliberately not in this repository").

Regenerate with `tools/ghidra/ExportDecomp.java` / `DecompileAt.java`; the
working invocation is `productions/wonder/work/tools/run-oracle-audit.zsh`.
Ghidra is not on `$PATH` — it lives at
`/opt/homebrew/Cellar/ghidra/<ver>/libexec/support/analyzeHeadless` and needs
`JAVA_HOME` pointed at openjdk@21.

| file | subject |
|---|---|
| `parser.c` | Genoaux script.txt section parser + dispatcher |
| `effects.c` | the effect-name registry and its switch |
| `hjb.c`, `nodes.c`, `read.c` | .HJB file reader and record tree |
| `mesh.c`, `mat.c`, `morph.c`, `light.c` | mesh bodies, material table, morph tracks, omni lights |
| `tracks.c`, `keys.c`, `evals.c`, `evals2.c` | controller tracks, key layout, TCB tangent precompute and the runtime evaluator |
| `frame.c`, `base.c`, `t35.c` | playback clock and frame timing |
| `elem.c` | Elements-specific notes |
| `drawers.c` | the effect drawers, from **Genoaux.exe**: `FUN_00404650` (tunnel + droid1/2, one function with a mode flag), `FUN_00404df0` (droid3), `FUN_004035e0`/`FUN_00403680` (griddistord2/3), `FUN_00403fe0` (the emit step every grid effect shares), `FUN_00403880` (gridplane, decompiled only as the dead-family probe), `FUN_004044a0` (name → id) |
| `camera.c` | `FUN_00410e90` — the camera node's update: keyframe search, `gluPerspective` + `gluLookAt` onto **GL_PROJECTION**; plus `FUN_00401d40` (frame projection) and `FUN_00412c30`/`FUN_00412c90` (the node walk) |
| `eval.c` | the track samplers: `FUN_004153c0` (scalar) and `FUN_00414ab0` (point3), both cubic Hermite over **tangents stored per key**; plus `FUN_00412e20`/`FUN_00412eb0`, the two draw passes |

Everything in `drawers.c`, `camera.c` and `eval.c` was taken from `Genoaux.exe`
2026-08-27. The older files above predate them and are not all from the same binary —
`hjb.c`/`nodes.c`/`read.c` follow Moments.exe's loader, so do not assume an address in
one file resolves in another production's executable.
