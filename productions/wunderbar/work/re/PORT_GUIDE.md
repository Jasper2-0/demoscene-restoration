# Implementing a piece of the Wunderbar port

For implementers. Read `AGENTS.md` (repo root) first: an implementer writes only what the
specs authorise and does not reinterpret missing facts — an unknown stays visibly unknown
(a comment saying so, or a PLACEHOLDER), it is not filled with a plausible guess.

## What exists

`productions/wunderbar/web/js/` is the port. Plain ES modules, no bundler, no deps.

| module | what | status |
|---|---|---|
| `d3d/device.js`, `d3d/bytecode.js` | the Direct3D 9 slice on WebGL2; compiled shader bytecode → GLSL | validated: 14 recorded frames replay within ≤1.8 levels mean |
| `engine/math.js` | Matrix4f/Vector3 as the engine computes them (`mul(a,b)` = b × a!) | used by the pilot, exact |
| `engine/mesh.js` | `TriangleList` (normals/UV/tangent generators, bit-exact), `Surface` (any layout), `makeQuad`, `DECL_OVERLAY` | exact on Hedra01 |
| `engine/scene.js` | `Node`, `Camera`, `PointLight`, `Model`, `Scene` (update/render, XML load) | exact on UglyObject |
| `engine/material.js`, `engine/textures.js` | materials (XML), texture manager, identity + attenuation maps, render-target pool | |
| `engine/renderer.js` | passes, `setMaterial`, shader variables by constant-table NAME, `renderScene`, `renderOverlay(surface)`, `renderParticles(ps)`, `PASSES` / `PROGRAMS` tables | exact on UglyObject |
| `engine/particles.js` | `ParticleSystem`: update, emission (8 draws), vertex build; magnets/planes not ported | port = original on the smoke draw (g5/g25/g33), max diff 0 |
| `nds/timeline.js` | scheduler (gate `timeline-vs-log`) | |
| `nds/effect.js` | `Effect` base: `addFloat(name, a, b, value)`, `addVector`, `param(name)`, `onStart/onStop/frame(localTime)` | |
| `nds/effects/index.js` | the 26 effects in construction order; a class missing from `all.js` runs as a placeholder | |
| `nds/effects/uglyobject.js` | the pilot effect — copy its shape | port = original on its 3 mesh draws |
| `demo.js` | startup, `update(now)`, `render(now)`, `frame(now)`, `run(clocks)`; `demo.postfx`, `demo.spectrum` hooks | |
| `crt.js` | MSVC `rand()/srand()` — ONE global stream, order matters | |

An effect module exports a class with `static async create(demo, ...ctorArgs)` returning the
effect; `demo` gives `loadScene(path)`, `loadMaterial(path)`, `textures.load(name)`,
`renderer`, `device`, `engineTime` (seconds), `text(path)`, `bytes(path)`. Asset paths are
the original's strings (`'.\\scenes\\squidy1.xml'`, `'.\\misc\\text1.png'`); lookups are
case-insensitive as on Windows. Baked textures are named as the engine named them
(`.\misc\text1.png`, `particle04.jpg`, …; `web/assets/manifest.json` lists them).

## Arithmetic

Every `+ − × ÷ √` on floats is rounded to float32 immediately (`f = Math.fround` per
operation, in the original's order — `engine/math.js` header). `sinf`/`cosf` from math.js.
Read x87 operand order from the spec's quoted listings (`fsubr`, `fdivr`).

## The one instrument

```sh
node productions/wunderbar/work/verify/port-vs-oracle.mjs productions/wunderbar/work/oracle/out/g45 [--verbose] [--draw=N]
```

runs the port in headless Chrome through exactly the clock schedule of an oracle recording
and compares its last frame with the original's, draw by draw: shader files, every named
shader constant, texture names and sampler state, render state, every vertex attribute by
usage, the index list, and finally the pixels (`port.png` is written beside the
recording's `shot-*.png`). It exits 0 only when everything agrees. **That is the
definition of done for any piece.** When it disagrees, the disagreement is the finding:
read the spec / the listing again rather than adjusting numbers to fit.

Recordings (each a frame of the ORIGINAL at show time T, reached with 0.5 s steps to T−1 s
and 0.1 s steps after): `g5 g25 g33 g45 g65 g72 g85 g95 g100 g108 g118 g128 g136 g144`
(and `g150` if present) under `productions/wunderbar/work/oracle/out/`. Which effects run
at T: `demo.xml`, or `grep "Starting\|Stopping" <rec>/log.txt`. To see a recording's draws
in the engine's terms: `node productions/wunderbar/work/tools/drawstate.mjs <rec>`.
Do NOT start Docker/Wine recordings (heavy, shared machine).

Effects that run at the same time share the frame: a draw-count mismatch caused by
ANOTHER group's placeholder is expected while that group is unfinished — compare the
draws that are yours (`--draw=N`, and the order in drawstate) and say so.

## Reading the binary

`productions/wunderbar/work/re/GUIDE.md` (tools: `re.py c <addr>`, `re.py c <addr> --dis`,
`re.py fn`, `re.py f32`, `vtables.mjs`). The specs are in `work/re/specs/`; where a spec
says NOT READ and you need it, read it (listing, not decompile, for any arithmetic) and
add what you established to the spec file you used, marked as yours.

## Rules for shared files

You own the files your brief names. `engine/renderer.js`, `engine/scene.js`,
`engine/mesh.js`, `demo.js` are shared: change them only with small, additive Edit-tool
edits (a new PASSES/PROGRAMS entry, a hook), never by rewriting the file, and say in your
report exactly what you changed there. Never edit the `d3d/` layer without a replay
failure (`work/verify/replay-frame.mjs`) that proves it wrong.

Report: what you implemented, the port-vs-oracle output for the recordings that cover your
pieces (paste the summary lines), and every place you could not reach agreement and why.
