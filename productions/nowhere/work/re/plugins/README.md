# Effect plugin specs — Nowhere (threestate, Takeover 2000)

One file per `.srx`. Each names the addresses it was read from in that
plugin (image base 0x10000000) and marks anything inferred rather than read.
The shared ABI, the effect time model and the engine-side services these
specs assume are in `../NOTES.md`; read that first.

All 14 shipped plugins are now specified: the 11 here plus **kubus**,
**backgr** and **ZeusPlay**, whose specs live in `../NOTES.md` (they were
read before this directory existed).

**All 14 are also ported** — `productions/nowhere/web/js/effects/` — and every
scene of the demo renders. `work/verify/sweep.mjs` drives the show front to
back and reports per scene; its stub list is empty.

| plugin | what it is | script instances | slot |
|---|---|---|---|
| `sbs.md` | 40×20 UV-rippled double-textured fullscreen grid (intro + outro) | sbs | 0–8.5 s, 196.2–206.4 s |
| `credits.md` | two spheres with procedural swirl UVs + grey shading | creditsvic/srx/stv | 8.5–45.4 s |
| `sphere.md` | per-triangle morph between two geospheres | sphere | 45.4–59.2 s |
| `kaleido.md` | 10-triangle disc fan drawn 6× with rotating UV triangles | kaleido | 59.2–72.8 s |
| `33.md` | flower: procedural stem, metaball-deformed sphere, ribbons, TV screens | 33, 332 | 72.8–100.3 s |
| `greets.md` | 4-turn helix ribbon with scrolling UVs | greets | 114.05–128.1 s |
| `fire.md` | 914 cubes swept along a spiral, additive | fire | 141.4–169.2 s |
| `smoke.md` | 5 torus trails riding sampled splines, env-mapped | smoke | 169.2–182.4 s |
| `slierten.md` | sine-displaced mesh + marching-cubes metaballs | slierten | 182.4–196.2 s |
| `anim.md` | PCX sprite-loop overlays (alpha-only sprites) | animtext/scale/shooter/banner/meter/signal | layered over several scenes |
| `picture.md` | screen-space textured quad | *(none — ships unused)* | — |

Not covered here: `boarder` has no plugin of its own — the boarder scene is
played by `ZeusPlay` (see `../NOTES.md`).

## Cross-cutting findings

- **Ghidra gaps are the norm, not the exception.** Draw bodies are reached
  only through the effect vtable, so several were absent from BOTH the decomp
  and the disasm export even after a `ForceDisasm` pass (33, sbs). They were
  recovered by extracting bytes from the `.srx` and running `ndisasm -b 32`.
  When reading a plugin: dump its derived vtable from the binary first, then
  confirm every slot address appears in the export before trusting a grep.
- **x87 is dropped silently**; every formula in these specs was read from
  instruction-level disassembly and every constant resolved by width from the
  binary's pool (several are f64 where Ghidra typed f32).
- `__ftol` truncates toward zero — it appears in frame indices, colour
  packing and cube sizes.
- Colour packing uses a shared idiom: components are multiplied by **−255**
  and accumulated, giving an unclamped ARGB (see kubus in `../NOTES.md`).
- Several plugins leave `uv2` uninitialised while declaring FVF 0x252/0x244
  (TEX2): the second UV set is heap garbage unless the material's env mode
  overwrites it.
- Preserved original defects worth naming: sphere's per-triangle "random"
  speed is an integer division that always yields exactly 0.2; greets shades
  each segment from the *previous* segment's z (segment 0 reads uninitialised
  stack); 33 builds a 256×256 turbulence table that is provably all zeros and
  never read; fire seeds an automaton buffer with `rand()` and never reads it;
  kaleido's V term reuses one period twice where the pattern implies two.
