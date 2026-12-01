# BH-04: Wunderbar — what a JS/WebGL2 port needs

Written 2026-11-27, before any port code exists. Every count below was read off the
pinned release (`work/MANIFEST.sha256`) or its shipped `log.txt`; nothing here is
recovered behaviour yet, and no row is `PROVEN` in the AGENTS.md sense — this is the
list of what has to become so. "Have" means the artifact ships the fact as data;
"recover" means it is compiled code and needs the usual probe → evidence → port path.

## 0. Is there a Direct3D 9 layer to port against? No — and one should not be built

The repo has three API shims, all fixed-function: `shared/sunflower/js/minigl.js`
(OpenGL 1.x), `shared/threestate/js/minid3d7.js` (Direct3D 7) and the D3D8 one sonnet
uses. Nothing speaks D3D9, and none of the three has a programmable pipeline.

A `minid3d9` is the wrong boundary for this production, for reasons the binary gives:

- **The exe uses none of D3D9's fixed function.** Every draw goes through a
  vertex + pixel shader pair; the log compiles 90 pairs and never sets a
  fixed-function transform. A shim would be a `SetRenderState` table plus a shader
  compiler, and the shader compiler is the whole problem.
- **The only D3DX import is `D3DXCompileShaderFromFileA`.** No D3DX math, no D3DX
  mesh or texture loaders. All matrix arithmetic is the engine's own code, which is
  good news (it is in the exe, recoverable, and not Microsoft's) and means there is
  no D3DX surface to emulate.
- **The engine already has its own renderer abstraction.** Class and file names
  (`N3D_RenderContextDX9.cpp`, `N3D_EngineDX9.cpp` beside API-neutral
  `N3D_Renderer.cpp`, `N3D_RenderPass.cpp`, `N3D_Material.cpp`) and the assertion
  `shader.isHLSL()` say D3D9 was one backend behind an interface.

So the port boundary is the engine's **RenderContext**, not `IDirect3DDevice9`: a
small WebGL2 context implementing the calls `N3D_RenderContextDX9` implements, with
the shaders translated once, offline. That is closer to how the Haujobb runtime was
done (port the engine, share it) than to how lost vegas was (emulate the API).

What must still be carried over from D3D9, because it changes pixels:

| D3D9 convention | consequence in WebGL2 |
|---|---|
| clip-space z in [0, 1] | projection matrices are the engine's own; remap z in the vertex stage or use them as-is with a matching depth range — decide once, in the context |
| pixel centres at integers, texel centres at +0.5 (the "half-pixel offset") | every full-screen pass (Blur, RadialBlur, Mosaic, Glow, Brightness, Copy) samples half a texel off unless the engine compensated; whether it did is a fact to recover per pass, not to assume |
| render-target origin top-left, texture v down | post-process chains flip unless handled in the context |
| left-handed, clockwise front faces by default; materials say `CullMode="CW"` / `"None"` | winding and cull state must follow the material XML, not GL defaults |
| HLSL `mul(matrix, vector)` — used 26 times, always matrix-first | column-vector convention; how the engine lays out and uploads `float4x4` (transposed or not) is a fact to recover from `SetVertexShaderConstantF` call sites |
| `vs_1_0`/`ps_2_0` profile strings in the exe | ps_2_0 has no dynamic branching and limited dependent reads; anything a GLSL ES 3.00 translation can do beyond that is not in the original |
| `half` types | declared precision only; ps_2_0 hardware of 2005 evaluated at ≥24-bit float. Bit-exactness against a capture is not available at the shader level |
| two-sided stencil for shadow volumes | `StencilShadowZFail` / `StencilShadowZPass` passes exist; WebGL2 has `stencilOpSeparate` |

## 1. Rendering architecture (recover)

The pass list in `log.txt` is a 2004-style per-light forward renderer with stencil
shadow volumes:

`Ambient` → per light: `StencilShadowZFail` or `StencilShadowZPass` → `Interaction`
(additive) → `Overlay`, `UserInterface`, `Debug`.

- `Interaction.psh` samples `normalMap`, `diffuseMap`, `specularMap`,
  `reflectionMap`, two attenuation lookups, and declares a cube `normalizer` and
  `shadowMap` it no longer uses (the shadow-buffer code is commented out in the
  shipped source).
- `Shadow.vsh` extrudes vertices with `w < 0.99` away from the light — the shadow
  volume geometry is built on the CPU ("Building shadow shader" ×23, and
  `N3D_ShadowVolume.cpp`) with extrusion in the shader.
- Material permutations come from four macros (`ENABLE_AMBIENTMAP`,
  `ENABLE_DIFFUSEMAP`, `ENABLE_SPECULARMAP`, `ENABLE_NORMALMAP`), each defined 46
  times in the log; which combinations occur is countable from the log.

To recover: pass order and per-pass state (blend, depth, stencil, cull), the uniform
set per pass and where each value comes from, the attenuation textures (generated at
runtime — no file), shadow-volume construction (silhouette or all-edges, caps), light
and camera node transforms, the render-target chain for post-processing.

## 2. Shaders (have — as source)

38 HLSL files, 745 lines, in `DX9Shaders/`. 32 are loaded per the log; 6 are never
loaded (`Blend_Ambient.vsh`, `Blend_PointPhong.vsh`, `Projected.vsh`,
`AlphaOverlay.psh`, `Mosaic.psh`, `pcf_16sample.psh`).

The language subset is small: `mul` 26, `tex2D` 26, `dot` 17, `normalize` 7, `frac`
4, `texCUBE` 2, `max` 2, `length` 2, `cross` 2, and one each of `sin`, `cos`,
`reflect`, `pow`. No loops over samplers, no `clip`, no MRT.

Needed: an **offline, deterministic HLSL → GLSL ES 3.00 translation** of these 32
files, committed with its source hashes (AGENTS.md: facts belong to extractors — a
hand-retyped shader is a hand-transcribed formula). At this size a purpose-built
translator for exactly this subset is tractable, and its output is reviewable line
against line. Implicit HLSL behaviours that the translation must make explicit:
vector truncation on assignment (`half3 bump = tex2D(...)`), scalar-from-vector
(`float attenuation1 = tex2D(...)`), `float3 = scalar expression` broadcast, and
semantic-based varyings (`TEXCOORD0..7`).

## 3. Assets

| what | count | state |
|---|---|---|
| textures (`textures/`, `misc/`, `text/`) | 47 + 41 + 6, PNG/JPG/TGA/BMP | have; browser-decodable except TGA/BMP — decode offline to a fixed format. JPEG decoding differs between `ijl10.dll` and a browser by ±1 LSB: decode offline, once, and ship pixels |
| materials | 11 XML | have; schema is self-describing (shader name, blend/depth/cull mode, five maps with filter + address modes, eight tex-matrix rows) |
| scenes | 3 XML | have; node tree with position/rotation/scale, lights, cameras. Rotation convention (order, units) is a recover |
| meshes | 3 `.surf` (`Hedra01/02/03`), magic `EF BE AD DE` | **format read** (gate `surf`) and confirmed byte-equal to the vertex buffer the engine draws: indices, positions, normals. UVs and tangents are not in the files — the engine generates them (non-zero in the drawn buffer); recover that generator |
| fonts | 4 `.ini` + atlases | only `verdana`/`arial` load; needed only if on-screen text uses them (the lyrics are PNG quads) |
| music | `oggs/verdammt.ogg` 154.517 s, `loading.ogg` 25.835 s | have; browsers decode Vorbis |
| editor GUI art (`gui/`) | 28 files | not needed for the demo |

## 4. Timeline (have the data, recover the evaluator)

`demo.xml`: 6 layers, 48 events, linear `Interpolation`s on named parameters, 7
`SpectrumBinding`s. To recover from `NDS_EffectManager.cpp` / `NDS_EffectLayer.cpp` /
`NDS_Effect.cpp`:

- layer composition order and what "layer" means for rendering (the post effects
  `Blur`, `Glow`, `Brightness`, `Mosaic`, `Radial blur` sit in layers beside scene
  effects, so layer order is the post-process chain);
- event edge rule (inclusive/exclusive at `StartTime`/`StopTime`; several events
  abut exactly, e.g. 38.593);
- interpolation outside its interval (hold, or revert to default?) and when two
  target the same parameter;
- sub-layers; `Active`;
- **the clock**: established (gate `clock`, NOTES "The clock") — a QueryPerformanceCounter
  timer, float32 seconds, independent of the audio position. Events and interpolations
  are edge-triggered on crossings (NOTES "The timeline evaluator").

The editor is an oracle here: its Timeline tab renders this file's structure, and
its time readout shows the engine's own clock.

## 5. Audio spectrum (recover)

7 parameters are spectrum-driven (`Hop` ×2, `Flash.Strength`, `Plasma.Height`,
`Plasma.Radius 2`, `Squidy.Punch`, `Environment.Punch`), all at `Frequency="0"`. The
binding side is read (NOTES "The clock"): one level for all bindings,
`clamp(mean of 16 bins / 500000, 0, 1)`, mapped linearly into `[Min, Max]`. The
`SpectrumAnalyzer` class is the engine's own. To recover: window size and function,
FFT or filter bank, which bin "Frequency 0" is, scaling into `[Min, Max]`, smoothing
or decay, and which samples it reads relative to the play cursor. A WebAudio
`AnalyserNode` is a different analyzer and is not a substitute; the port needs the
PCM (decode the Ogg once) and the engine's arithmetic.

## 6. Effects (recover — this is the bulk)

26 registered, 22 scheduled. From the log's registration blocks and `demo.xml`:

| group | effects | what each needs |
|---|---|---|
| lyric quads | Ich lieb dich, Ich brauch dich, Ich will dich, Nicht, Verlieren, Flash | one textured quad (`LyricsQuad`); placement, blend, the `Hop` / `Strength` response |
| title | Wunderbar | quad + one texture; the warp seen on screen is in the effect or its shader; param `Intensity` |
| greets | Greets | 13 textures on a quad; sequencing rule |
| frames | Frame4 (Frame, Frame2, Frame3 unscheduled) | overlay quad |
| mesh scenes | Environment (`Hedra03`, 2 lights, particles), Squidy (`Hedra02`, shadow plane, grid, particles), UglyObject (`Hedra01`, 3 particle systems incl. smoke) | scene XML + `.surf` + camera animation; params `Camera Target`, `Punch`, `Pos`, `Target` |
| procedural geometry | StaticTunnel, BlobTunnel (`TunnelGeom`), Harmonics (`SphereGeom`), Plasma (`PlasmaGrid`) | per-frame CPU mesh generation in `Effects.cpp`; params `Displace 2/3`, `Movement`, `Strengt`, `Height`, `Radius 1/2` |
| particles | Morpher (`ParticleMorph`), plus a system in most scene effects | `N3D_ParticleSystem.cpp`: emission, integration, the PRNG and its seed — verify PRNG state, not particle counts |
| post-process | Blur, Glow, Brightness, Mosaic, Radial blur | shader source is on disk; recover the render-target sizes, pass counts, tap offsets (`Blur.vsh` builds 8 coordinates) and the half-pixel question in §0 |

Unscheduled and skippable for the show: `HierarchyTest`, `Frame`, `Frame2`, `Frame3`.

## 7. Verification apparatus

| need | state |
|---|---|
| the original running | **works** under Wine 8.0 + Microsoft `d3dx9_25.dll` + null audio (`work/oracle/editor-run.sh`); software GL, slow |
| a pinned clock | **works, and frames are reproducible**: `WBHOOK=1` on `work/oracle/editor-run.sh` steps both engine timers a fixed amount per frame, models the sound cursor, and holds at a show time. Two independent runs give byte-identical screenshots (NOTES "The clock") |
| a call-stream oracle | **works**: `WB_D3D=1` records one frame of the program's own Direct3D 9 calls with constant values and per-draw vertex/index dumps, and does not change the frame. A decoder for the log is the next tool |
| the editor as instrument | **works** with mouse input (`CLICKS=`). It exposes the timeline, per-effect parameters and the scene graph of the running engine |
| reference capture | not fetched; Pouet's YouTube link is an unverified candidate in `prod.json` |
| inspector adapter (`window.__demo`, `tools/inspect/ADAPTER.md`) | to implement with the port |
| gates.json, evidence claims | none yet |

One hazard specific to this exe: it is a **debug build**. Uninitialised stack reads
are `0xcccccccc`, not garbage, and float code is unoptimised x87 with every
intermediate stored to memory at declared precision. That makes it easier to read
and to match, and it means a behaviour that depends on an uninitialised variable is
deterministic here in a way it would not be in a release build.

## 8. Suggested order

1. **Clock**: find what time value the effect manager consumes; pin it in the oracle.
2. **`.surf` parser**, count-checked against the scene XML.
3. **Timeline evaluator**, checked against the editor's Timeline tab and the log's
   effect start/stop order.
4. **Shader translation tool** + the RenderContext skeleton, with one full-screen
   pass (`Brightness`) as the first thing on screen.
5. **A D3D9 call-stream recording**, so pass order and state stop being inferred.
6. One effect end to end — a lyric quad, then `Plasma` (procedural, no mesh, three
   interpolated parameters, one spectrum binding).
7. Spectrum analyzer, then the remaining effects by group.
