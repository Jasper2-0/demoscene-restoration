# Post-processing: the operator graph, its render targets, and the five filters the show uses

Artifact: `BH04 wunderbar.exe` sha256 `2b6716f4…4500`. Addresses are VAs. Source file per
assert strings: `.\N3D_PostProcessing.cpp` (engine), demo wrappers at 0x54a900–0x54c000.
Status words as in `AGENTS.md`. Values and operand orders were read from the LISTING
(`re.py fn … all`); the decompile was used for call structure only.

Recordings used: `oracle/out/f33` (Mosaic, show 33 s, reached by a 0 -> 32 s JUMP),
`oracle/out/g33` (Mosaic, show 33 s, stepped; its `frame.json` was built with
`d3dframe.mjs` for this spec) and `oracle/out/g45` (Glow, show 45 s). Blur-alone (g65,
in progress), Brightness and Radial blur (g118) recordings did not exist when this was
written — their sections are PROVEN from code where quoted and carry explicit
predictions to check.

## 0. Summary

- The effect manager holds **one** filter pointer (`manager+0x18`). A `FilterEffect`'s
  onStart stores its filter there; **any** FilterEffect's onStop stores NULL. There is no
  chain of several effects: at most one top-level filter per frame, last start wins.
- When the pointer is NULL nothing post-process-related runs: the layers draw straight
  to the back buffer.
- When it is set: the scene is drawn into a pooled 800x600 A8R8G8B8 render-target
  texture (cleared), the filter *pulls* from it and draws full-screen quads into further
  pooled targets, and a final `Copy` quad puts the result on the back buffer.
- The quad is 4 vertices at clip-space (+-1, +-1, 0) with texcoords exactly 0..1 —
  **no half-texel correction anywhere** (OBSERVED in vertex dumps; PROVEN from the
  texcoord arithmetic in `FUN_005ba560`).

## 1. Classes and layouts

`node work/tools/vtables.mjs Filter|Operator|S404`. A `Filter` is
`SourceOperator` (primary vtable at +0) + `SinkOperator` (secondary vtable at +4).

SourceOperator vtable: `+0 produce(Buffer* out)` (returns the result buffer).
SinkOperator vtable: `+0 setSource(SourceOperator*)`, `+4 setViewport(ViewPort*)`.
Filter primary vtable: `+0 produce`, `+4 update()` (called when dirty).

| class | produce | update | sink.setSource | sink.setViewport |
|---|---|---|---|---|
| Filter / BrightnessFilter | 5baa50 (generic one pass) | 5bab20 (dirty=0) | 5ba480 | 5ba530 |
| AddFilter | 5bac00 | 5bab20 | 5ba480 | 5ba530 |
| Blur1DFilter | 5baa50 | **5bb360** (offsets) | 5ba480 | 5ba530 |
| BlurFilter | 5bb7d0 | 5bab20 | 5bb6d0 | 5bb710 |
| GlowFilter | 5bbd10 | 5bab20 | 5bba00 | 5bb950 |
| RadialBlurFilter | 5bbfe0 | 5bab20 | 5ba480 | 5ba530 |
| MosaicFilter | 5bc450 | 5bab20 | 5ba480 | 5ba530 |
| StartOperator | 5bafb0 | — | — | — |
| FinalOperator (a SinkOperator) | — | — | 5ba480 | 5ba530 |

Filter object (offsets from the Filter `this`; the sink sub-object is `this+4`):

| offset | meaning | how known |
|---|---|---|
| +0x00 / +0x04 | source vtable / sink vtable | ctor 5ba760 |
| +0x18 .. | the sink's ViewPort copy (sink+0x14) | 5ba8b0 `add eax,0x18`; 5ba530 copies into it |
| +0x4c | material pointer (sink+0x48), created as "SinkMat" in 5ba350 | 5ba858 `add ecx,0x4c`; string 0x7b55e0 |
| +0x54 | dirty byte; 1 after construction (5ba760), set by 5baae0, cleared by 5bab20 | |
| sources | array reached through `FUN_005bce00(i)` / `FUN_005bcdc0(i)` on the sink; count given to ctor 5ba350 | |

Buffer (`operator new(0x10)` in 5bae50; ctor `FUN_005b9d40`): a ref-counted handle to a
render target. `+0x04` target pointer, `+0x08` pointer to shared int refcount,
`+0x0c` byte "clear before the next pass that draws INTO me" (set 5ba240, cleared
5ba260, read 5ba280). When the count reaches 0 and the target is a texture it is
returned to the pool (`FUN_005ba130` -> `FUN_00573700`).

EffectManager: `+0x18` current Filter* (or NULL), `+0x1c` StartOperator (smart ptr),
`+0x20` FinalOperator (smart ptr), `+0x28` layer list.

## 2. Render targets — the temporary-buffer pool

`FUN_005b9d40` (Buffer ctor) -> TextureManager `FUN_005735b0`:

```
if (freeList.empty()):                      ; FUN_00575c50
    if (m_count /*tm+4*/ < 0xc):            ; else assert + "Maximum number of temporary buffers exceeded" (N3D_TextureManager.cpp)
        t = FUN_00573c80()                  ; create
        freeList.push_back(t); m_count++
t = freeList.back(); freeList.pop_back()    ; LIFO
```

`FUN_00573c80` — PROVEN:

```
573ca5: call ->57c1e0 ; mov eax,[eax+0x48] ; mov [ebp-0x1c],eax     ; width  = window width
573cb0: call ->57c1e0 ; mov ecx,[eax+0x4c] ; mov [ebp-0x18],ecx     ; height = window height
573cbb..573cc6: itoa(m_count)                                        ; 5425a0
573ce2: push 0x7b3638 "Temp"                                         ; name = "Temp" + count
573d00: push 0x0 ; push height ; push width ; push name ; call ->5726c0   ; create render texture
```

- **Size:** the window's width x height (`FUN_0057c1e0()+0x48/+0x4c`). OBSERVED 800x600.
- **Format:** OBSERVED `CreateTexture 800x600 levels=1 usage=0x1 fmt=21 pool=0`
  (D3DUSAGE_RENDERTARGET, D3DFMT_A8R8G8B8, default pool) for each of Temp0/1/2
  (`f33/wbtrace.log` lines 288/303/306). The format argument inside `FUN_005726c0` was
  NOT READ (the trailing `push 0` is its 4th argument).
- **How many:** created lazily, never destroyed, at most 12. A frame needs
  1 (scene) + the filter's own: Brightness 1, Mosaic 2, Blur 2 alive at once,
  Glow 2 alive at once besides the scene, Radial blur 2. So the pool holds 2 or 3
  textures in practice (OBSERVED: exactly three 800x600 RT textures in both recordings).
- **Depth:** the trace shows `SetDepthStencilSurface` only when the window target is
  bound (f33 lines 772, 1041); none is issued when a texture target is bound, i.e. the
  scene renders into Temp0 with the window's depth-stencil still attached (OBSERVED).
- **Clears:** only two places clear. (a) the scene target, once per frame, before the
  layers (section 3, `Clear flags=0x7 color=ff000000 z=1 stencil=0` OBSERVED in both
  recordings); (b) a pass whose destination Buffer has its clear byte set — only
  RadialBlur does that (section 6.5). **No other filter target is cleared**; passes
  overwrite the full target with blending off, except Mosaic's first pass, which leaves
  stale texels outside its shrunken quad (section 6.2).

## 3. Per-frame control flow — `FUN_0068cb70` (EffectManager::render) — PROVEN

```
if (m_filter /*+0x18*/ != 0):                                  ; 68cb94
    vp = currentRenderWindow().viewport()                       ; 57c090 -> 5e6df0
    m_filter->sink.setViewport(vp)                              ; [filter+4]->vtbl[+4]     68cbbf
    m_final->setViewport(vp)                                    ; vtbl[+4]                  68cbee
    FUN_005ba560(m_final)                                       ; quad texcoords, 4.1       68cc05
    FUN_005bae50(m_start)                                       ; begin: bind scene target  68cc17
    FUN_0058a690(renderer)                                      ; clear it                  68cc23
for each layer in file order: FUN_00694320(layer)               ; draws; calls current effect's frame()
if (m_filter != 0):                                             ; 68cc74
    FUN_005bb0f0(m_final)                                       ; pull the chain, copy to window  68cc87
    FUN_005bb010(m_start)                                       ; release the scene Buffer        68cc99
```

`setViewport` (5ba530): copies the ViewPort into the sink (`FUN_005e6460`) and then
overwrites the copy's clear colour with the 4 floats at `0x8a0404` (`FUN_005e5ab0`).
BlurFilter and GlowFilter forward it to every child (5bb710, 5bb950).

### 3.1 Begin — `FUN_005bae50(StartOperator)`

```
assert !m_buffer                                 ; start+4 ; line 0x160
m_buffer = new Buffer()                          ; pops a pool texture (first of the frame)
target = m_buffer->target
target.viewport(0) <- copy of the window's current viewport ; FUN_005e6ce0(0, vp)
target.currentViewport = 0                       ; FUN_005e6d90(0): target+0x24 = 0
target->vtbl[+0x18]()                            ; make it the current render target
```

then `FUN_0058a690(renderer)` — PROVEN:

```
vp = renderer.m_target /*+0x12c*/ ->viewport()                  ; 58a69c..58a6a2
device /*renderer+0x120*/ ->vtbl[+0x13c](vp.clearColor)         ; 5e5ad0
device->vtbl[+0x144](vp.clearDepth)                             ; 5e5a60 (float)
device->vtbl[+0x140](0)                                         ; stencil value
device->vtbl[+0x148](vp.flagA /*5e59a0*/, vp.flagB /*5e59e0*/, 0, vp.flagC /*5e5a20*/)   ; clear
```

OBSERVED result (f33 lines 774–776, g45 783–785): `SetRenderTarget texture=Temp0`,
`SetViewport 0,0,800,600`, `Clear flags=0x7 color=ff000000 z=1 stencil=0`.

`StartOperator::produce` (5bafb0) just returns (a new reference to) `m_buffer`.
`FUN_005bb010` drops it at the end of the frame.

### 3.2 End — `FUN_005bb0f0(FinalOperator)`

```
src = source[0]->produce()                       ; 5bb116..5bb127 — runs the whole filter
assert src.isTexture()                           ; line 0x181
quad.setMaterial(final.material /*+0x48*/)       ; 550800
final.material.setTexture(0, src.texture)        ; 565bd0
renderer.setRenderTarget(final.m_window /*+0x50, ctor arg*/)    ; FUN_0058a500
renderer.renderOverlay(quad)                     ; FUN_005898f0
```

The final material's pass is "Copy" (ctor 5bb060, string at 0x7b5684) = `Ortho.vsh` +
`Copy.psh`, blending off. No clear precedes it. OBSERVED: f33 draw #7, g45 draw #11
(`worldTransform` identity, sampler LINEAR min/mag, `-> backbuffer`).

### 3.3 How a FilterEffect installs its filter — PROVEN

`EffectManager::setFilter` = `FUN_0068bc70(filter)`:

```
68bc95: mov [eax + 0x18], ecx                    ; m_filter = filter
if (filter != 0):
    filter->sink.setSource(m_start)              ; [filter+4]->vtbl[+0]     68bcbe
    m_final->setSource(filter)                   ; vtbl[+0]                 68bce6
else:
    m_final->setSource(m_start)                  ;                          68bd15
```

- `FilterEffect::onStop` (vtbl +0x0c, shared by all six subclasses) = 0x54a920:
  `push 0 ; call 68b8f0 (manager singleton) ; call 68bc70` -> `setFilter(NULL)`.
- each subclass's `onStart` (vtbl +0x08): `setFilter(this->m_filter /*smart ptr at +0x40*/)`
  (54aae0 RadialBlur, 54ac60 Blur, 54adb0 Brightness, 54afa0 Glow, 54b150 Mosaic,
  54b270 Distort).
- each subclass's `frame` (vtbl +0x10) only copies Var values into the filter (section 5).
  It runs inside the layer loop of 68cb70, i.e. after begin and before end, so values set
  in a frame are used by that frame's passes.

Consequences:

- **Order when several are active: there is none.** A second onStart replaces the
  first filter; the first effect keeps running its `frame()` (still updating its own
  filter's parameters) but its filter is not in the graph. An onStop of EITHER effect
  removes whatever filter is installed.
- In `demo.xml` no two filter events overlap (Brightness 0.28–2.57, Mosaic
  30.14–38.593, Glow 38.593–57.89, Blur 58.88–73.8693, Blur 73.8693–75.68, Brightness
  75.83–77.19, Glow 77.22–94.07, Radial blur 113.37–123.02, Brightness 148.64–152.86).
  The two abutting pairs depend on the evaluator processing the stop before the start
  (NOTES.md "The timeline evaluator": file order within a layer, layers in file order):
  Mosaic stop (layer "Bright") / Glow start (later layer "Layer") at 38.593, and the two
  Blur events at 73.8693 (the stopping one is first in the file). If a frame's step
  made start and stop of different events cross in the other order, the screen would be
  unfiltered until the next start — that is evaluator behaviour, not specified here.
- The filter is installed from the frame in which the start is crossed. Because the
  evaluator is edge-triggered, a time JUMP over both start and stop of a filter event
  leaves it uninstalled.

## 4. The full-screen quad and the generic pass

### 4.1 Quad — `FUN_005ba560(sink)` — PROVEN

The quad is one shared engine surface (`FUN_005ba6d0` -> renderer `FUN_00583390`).
Each frame its four texcoords are rewritten from the final operator's viewport
(x, y, w, h in pixels via 5e5cb0/5e5d20/5e5d90/5e5e00) and the window size W, H
(`FUN_0057c1e0()+0x48/+0x4c`, converted with `fild qword`):

```
5ba5bb: fild [x] ; fdiv [W] ; fstp u0            ; u0 = x / W
5ba5d2: fild [w] ; fdiv [W] ; fadd u0 ; fstp u1  ; u1 = w / W + u0
5ba5ec: fild [y] ; fdiv [H] ; fstp v0            ; v0 = y / H
5ba603: fild [h] ; fdiv [H] ; fadd v0 ; fstp v1  ; v1 = h / H + v0
texCoord[0] = (u0, v0); [1] = (u1, v0); [2] = (u0, v1); [3] = (u1, v1)     ; 5ba60f..5ba66e
```

For the full 800x600 viewport: (0,0) (1,0) (0,1) (1,1). OBSERVED vertex stream of every
post draw (`f33/draws/wbdraw_005_s0.bin`, stride 20 = float3 position + float2 uv):

```
v0 (-1,  1, 0)  uv (0,0)        indices: 3,1,0, 2,3,0  (two triangles)
v1 ( 1,  1, 0)  uv (1,0)
v2 (-1, -1, 0)  uv (0,1)
v3 ( 1, -1, 0)  uv (1,1)
```

`Ortho.vsh`'s `worldTransform` is identity in every post draw (OBSERVED), so positions
reach the rasteriser unchanged.

**Half-texel:** none is applied — not in the vertex data, not in a shader constant.
Under Direct3D 9's pixel-centre convention this quad samples each destination pixel at
the CORNER between four source texels, so with a LINEAR sampler every pass would be a
2x2 box average displaced by half a pixel (a cumulative softening and half-pixel shift
per pass; direction not established), and with a POINT sampler the pick is on a
rounding boundary.
This is a statement about D3D9 rasterisation rules (authority level 5, not read from
the artifact): HYPOTHESIS for what the pixels do; the oracle's `replay.png`/screenshot
pairs are the place to measure it. A WebGL port that draws the same quad samples at
texel centres instead and will be sharper unless it adds the half-pixel offset.

### 4.2 One pass — `FUN_005ba7b0(this = filter, Buffer* source, Buffer* dest)` — PROVEN

Argument roles: `[ebp+8]` = source (asserted `source.isTexture()`, line 0xfe),
`[ebp+0xc]` = dest.

```
filter.material.setTexture(0, source.texture)             ; 5ba82e..5ba841  (565bd0, stage 0)
quad.setMaterial(filter.materialPtr /*this+0x4c*/)        ; 5ba855..5ba88f  (550800)
dest.target.viewport(0) <- filter's viewport copy (this+0x18)   ; 5ba8b0..5ba8c3
dest.target.currentViewport = 0                           ; 5ba8f3..5ba8ff
if (filter.dirty /*+0x54*/) filter->update()              ; 5ba913..5ba92a   vtbl[+4]
dest.target->vtbl[+0x18]()                                ; bind as render target
if (dest.clearFlag /*+0xc*/):                             ; 5ba96e..5ba97b
    device->vtbl[+0x13c](&DAT_008a0404)                   ; clear colour
    FUN_0058a690(renderer)                                ; clear (3.1)
renderer.renderOverlay(quad)                              ; 5ba9a4..5ba9b7  (5898f0)
```

Generic `produce` (5baa50 -> 5ba9d0): `src = source[0]->produce(); out = new Buffer();
pass(src -> out); return out` (src released on return).

### 4.3 Pass name -> shaders and blend state

Shader pairs are bound to pass names in the registration function around 0x61b200
(handles: `[ebp-0x2c]` = `Ortho.vsh`, `[ebp-0xb4]` = `Overlay.psh`, `[ebp-0x24]` =
`Blur.vsh`, `[ebp-0x6c]` = `Blur.psh`; e.g. Mosaic1: `61b8ad lea edx,[ebp-0xb4]` /
`61b8da push "Mosaic1.vsh"`) — PROVEN. Blend state per pass comes from a second table
around 0x620c00–0x621800 (`+0x4c` blend-enable byte, `+0x50` src factor, `+0x54` dest
factor in the engine's own enum):

| pass name | vertex shader | pixel shader | blend enable (+0x4c) | set at |
|---|---|---|---|---|
| Overlay | Ortho.vsh | Overlay.psh | 1, src 9, dst 9 | 620ccc / 620cde / 620cf3 |
| Blur | Blur.vsh | Blur.psh | 0 | 621084 |
| Subtract | Ortho.vsh | Subtract.psh | 0 | 62117f |
| Mosaic1 | Mosaic1.vsh | Overlay.psh | 0 | 621274 |
| Mosaic | Mosaic.vsh | Overlay.psh | 0 | 621363 |
| RadialBlur | RadialBlur.vsh | Overlay.psh | **1** | 621452 |
| Copy | Ortho.vsh | Copy.psh | 0 | 621547 |
| Add | (pair "Copy": Ortho.vsh + Copy.psh, 621774) | | **1, src 9, dst 9** | 62174c / 62175b / 62176d |

- Engine blend enum 9 = `D3DBLEND_ONE`: OBSERVED (Overlay draw f33 #4 and Add draw
  g45 #10 both record `SRCBLEND=2 DESTBLEND=2` with `ALPHABLENDENABLE=1`).
- Blur/Subtract/Mosaic1/Mosaic/RadialBlur/Copy are made by `FUN_0062b4c0` (clone under
  a new name) and then only the listed field is changed. That the clone source is the
  Overlay pass (so they inherit src/dst = ONE/ONE and its depth/alpha settings) is a
  HYPOTHESIS from the code (the source object is `[mgr+0x10]`, not resolved) but
  OBSERVED for the passes recorded: g45 #5 (Subtract) issues `SetRenderState 27=0,
  19=2, 20=2`; every recorded filter pass has `ZENABLE=0 ZWRITEENABLE=0 CULLMODE=1
  ALPHATESTENABLE=1 ALPHAFUNC=8(ALWAYS) SRCBLEND=2 DESTBLEND=2`.
- So: **every pass overwrites its target, except `Add` and `RadialBlur`, which are
  additive (dst = src + dst, all four channels, clamped by the 8-bit target)**. For
  RadialBlur the ONE/ONE factors are the inherited ones — HYPOTHESIS until a radial
  recording shows `SRCBLEND/DESTBLEND`.
- Sampler state OBSERVED for the source texture in every recorded filter pass:
  `ADDRESSU = ADDRESSV = WRAP(1)`, `MAGFILTER = LINEAR(2)`, `MIPFILTER = LINEAR`
  (single level, so irrelevant), `MINFILTER = LINEAR(2)` — except the two Mosaic
  passes, which have `MINFILTER = POINT(1)` (section 6.2). WRAP addressing means Blur
  taps that leave [0,1] wrap to the opposite edge.
- `SCISSORTESTENABLE=1` in the filter and final passes of f33 with no scissor rect set
  in the frame: effect unknown (see UNKNOWN).

## 5. FilterEffect parameters: defaults and how a timeline value reaches a filter

Parameters are `Var` objects made by `FUN_0068a1e0(name, a, b, c)` ->
`FUN_006895c0`: `var+0x24 = a`, `var+0x28 = b`, `var+0x2c = c`. `FUN_0053f1a0` (the
getter every `frame()` uses) returns `var+0x2c`; the timeline interpolation and the
spectrum binding write `var+0x2c` (`FUN_0068d680`: `movss [eax+0x2c], xmm0`). So `c` is
the initial VALUE and (a, b) are a range that `frame()` never consults (the names
"min/max" are a guess from the editor's sliders; no clamp to them was found in the
paths read).

Constructor pushes (last push = first argument), all PROVEN from the listing:

| effect (name string) | filter created | Var (member) | a | b | initial value c |
|---|---|---|---|---|---|
| "Radial blur" (ctor 54a940) | RadialBlurFilter, `new(0x6c)`, 5bbd50 | "Zoom Factor" (+0x44) | 0 | 0.05 (0x3d4ccccd) | **0.015** (0x3c75c28f) |
| | | "X Center" (+0x48) | -1.0 | 1.0 | **0** |
| | | "Y Center" (+0x4c) | -1.0 | 1.0 | **0** |
| "Blur" (54ab70) | BlurFilter, `new(0x60)`, 5bb5b0 | "Strength" (+0x44) | 0 | 1.0 | **0.5** (0x3f000000) |
| "Brightness" (54acc0) | BrightnessFilter, `new(0x58)`, 5bacc0 | "Value" (+0x44) | 0 | 1.0 | **0** |
| "Glow" (54ae50) | GlowFilter(1), `new(0x88)`, 5bb810; then `setNumPasses(2)` (54af66) | "CutOff" (+0x44) | 0 | 1.0 | **0.8** (0x3f4ccccd) |
| | | "Strength" (+0x48) | 0 | 2.0 | **1.0** |
| "Mosaic" (54b020) | MosaicFilter, `new(0x60)`, 5bc210 | "X Mosaic" (+0x44) | 0 | 1.0 | **0** |
| | | "Y Mosaic" (+0x48) | 0 | 1.0 | **0** |
| "Distort" (54b1c0) | ctor 5bc830 (pass "Scanline"), no Vars, `frame` empty (54b2a0) | — | | | not used by `demo.xml` |

`frame()` bodies (PROVEN, argument order from the pushes):

```
RadialBlur::frame 54ab10:  filter.setCenter(X Center, Y Center)      ; 5bbec0 ; pushes [+0x4c] then [+0x48]
                           filter.setZoom(Zoom Factor)               ; 5bbe40 : filter+0x60 = v
Blur::frame       54ac90:  filter.setStrength(Strength)              ; 5bb770
Brightness::frame 54ade0:  filter.setColor(Color4(v, v, v, v))       ; 5bad80, v = Value read 4 times
Glow::frame       54afd0:  filter.setStrength(Strength)              ; 5bbc80   (first)
                           filter.setCutOff(CutOff)                  ; 5bbc10   (second)
Mosaic::frame     54b180:  filter.set(X Mosaic, Y Mosaic)            ; 5bc340 ; pushes [+0x48] then [+0x44]
```

`frame()` is called only while the effect is a layer's current effect. In `demo.xml`
the driven parameters are Brightness.Value, Mosaic."X Mosaic" (never "Y Mosaic", which
stays 0), Blur.Strength, "Radial blur"."Zoom Factor"; Glow's two and the radial centre
keep their initial values (no interpolation or binding names them). No filter parameter
is spectrum-bound.

## 6. The filters

Notation: `T(src -> dst, pass, constants)` is one call of 4.2. "new" = a Buffer popped
from the pool. Material constant setters: `FUN_00565960(r,g,b,a)` / `FUN_00565990(Color*)`
set the material's ambient colour (the shader constant `materialAmbient`);
`FUN_005bd590(material, name, Vector2)` and `FUN_005456d0(material, name, float)` set a
named shader constant; `FUN_0053dbd0(material, name)` selects the pass by name.

### 6.1 Brightness — one pass

ctor 5bacc0: Filter(1 source); pass "Subtract"; `materialAmbient = (0.5,0.5,0.5,0.5)`
(pushes 4 x 0x3f000000) — overwritten by the first `frame()`.

`setColor(c)` = 5bad80: `materialAmbient = (1,1,1,1) -sat c`, where `FUN_005bcff0` is a
per-component subtract clamped below at 0:

```
5bcffd: fld  dword ptr [eax]        ; 1.0  (this = temp copy of (1,1,1,1))
5bcfff: fsub dword ptr [ecx]        ; ST0 - c.x   = 1 - c
5bd004: fstp dword ptr [edx]
5bd009: fld  dword ptr [eax] ; fcomp dword ptr [0x7b1b70]   ; compare with 0.0
5bd011: fnstsw ax ; test ah, 0x5 ; jp 0x5bd021              ; skip unless (1-c) < 0
5bd01b: mov  dword ptr [ecx], 0x0                            ; -> 0
(same for y, z, w)
```

So with the effect's value `v`: `materialAmbient = (a, a, a, a)`, `a = max(fround(1 - v), 0)`.

Frame: `T(scene -> new, "Subtract")`, then the final Copy.
`Subtract.psh`: `out = tex2D(ambientMap, uv) - materialAmbient` (all four channels;
the A8R8G8B8 target clamps to [0,1]). `v = 1` -> identity copy; `v = 0` -> black.
Not recorded standalone (prediction: draws = scene…, `Ortho.vsh/Subtract.psh ->
Temp1` with `materialAmbient = max(1-v,0)` x4, `Ortho.vsh/Copy.psh -> backbuffer`).
The same class and arithmetic ARE recorded inside Glow (6.4).

### 6.2 Mosaic — two passes

ctor 5bc210: Filter(1); `set(0, 0)`; `materialAmbient = (1,1,1,1)`; then a call chain on
the material's texture stage ending in `FUN_005bcc30(1)` (5bc2a7 `push 0x1`) —
HYPOTHESIS: this is what makes the min filter POINT (OBSERVED `MINFILTER=1` on both
Mosaic passes in f33, reset to 2 by the final Copy).

`set(x, y)` = 5bc340: `m58 = clamp01(x); m5c = clamp01(y)` with `FUN_005bc300`:

```
5bc303: fld [v] ; fcomp [0x7b130c](1.0) ; test ah,0x41 ; jne -> not greater
5bc313: fld [0x7b130c]                                   ; v > 1  -> 1.0
5bc31b: fld [v] ; fcomp [0x7b1b70](0.0) ; test ah,0x5 ; jp -> not less
5bc32b: fld [0x7b1b70]                                   ; v < 0  -> 0.0
5bc333: fld [v]
```

`produce` = 5bc450:

```
material.pass = "Mosaic1"                                         ; 5bc47f
material["scaleFactor"] = Vector2(1.0 - m58, 1.0 - m5c)           ; 5bc740: fld [0x7b130c] ; fsub [eax+0x58]
A = new Buffer
T(source[0]->produce() -> A, "Mosaic1")
material.pass = "Mosaic"                                          ; 5bc5d8
material["scaleFactor"] = Vector2(1.0 - m58, 1.0 - m5c)
B = new Buffer
T(A -> B, "Mosaic")
return B
```

(Vector2 argument order: `5bc4d2 call 5bc760` (1 - m5c) pushed first = y; `5bc4e9 call
5bc740` (1 - m58) pushed last = x.)

Shaders (`DX9Shaders/`): Mosaic1.vsh `position.xy *= (scaleFactor + 0.01)`, uv
unchanged; Mosaic.vsh `uv = (uv - 0.5) * scaleFactor + 0.5`, position unchanged; both
with Overlay.psh `tex * materialAmbient` (= tex, ambient is 1).

Meaning: pass 1 draws the scene shrunk to `(s.x + 0.01, s.y + 0.01)` of the screen,
centred, into A **without clearing A** (texels outside the small quad are whatever the
pool texture held); pass 2 stretches the central `(s.x, s.y)` window of A back to full
screen. Sampler: min POINT, mag LINEAR, address WRAP (OBSERVED). With `s = 1` the image
is still magnified by 1.01 in pass 1. Only X is driven by the timeline, so only the
horizontal axis is squeezed. At `x = 1`: `s.x = 0`, pass-1 quad 1 % wide, pass 2
samples the single column u = 0.5.

**Reproduced from `oracle/out/f33`** (draws #5, #6, #7):

| draw | recorded | this spec |
|---|---|---|
| scene #0–#4 | `-> texture 0CBB0E00` after `Clear flags=0x7 color=ff000000` | 3.1 |
| #5 | `Mosaic1.vsh / Overlay.psh`, source 0CBB0E00 (scene), `-> 0CBB5090`, `scaleFactor@c0 = [1 1 1 1]`, `materialAmbient = [1 1 1 1]`, blend off, MINFILTER=1, no Clear | pass 1; `1 - 0 = 1` for x and y |
| #6 | `Mosaic.vsh / Overlay.psh`, source 0CBB5090, `-> 00A21EF8`, `scaleFactor = [1 1 1 1]` | pass 2 |
| #7 | `Ortho.vsh / Copy.psh`, source 00A21EF8, `-> backbuffer`, identity `worldTransform`, MINFILTER=2 | 3.2 |

Why `scaleFactor.x` is 1 and not `1 - 0.4614` in f33: f33 was produced with a clock
JUMP 0 -> 32 s (`f33/stderr.log`: "JUMP: frame 1 starts at show 32000000 us"); the
sub-layer holding the "X Mosaic" interpolation then latches its first-in-file
interpolation (Brightness.Value, 0.28–2.57 s) and never releases it (NOTES.md "A time
jump is not a seek"), so "X Mosaic" stays at its initial 0. The recorded 1 therefore
confirms the initial value (section 5) and `1.0 - m58`.

**Reproduced with a live parameter from `oracle/out/g33`** (same show time, reached by
stepping at 0.1 s: "FAST-FORWARD done at frame 64, show 32000000 us"). The value was
computed from this spec BEFORE the recording was readable and then compared:
`X = fround(fround(33 - 30.1392f) / fround(36.3391f - 30.1392f))` = 0.4614267945
(the evaluator's float formula from NOTES.md, StartValue 0, StopValue 1),
`scaleFactor.x = fround(1 - X)` = **0.5385732055**. Recorded
(`g33/wbtrace.log` lines 1008 and 1029, draws #5 and #6):
`SetVertexShaderConstantF reg=0 count=1 : 0.538573205 1 1 1` on both Mosaic passes;
`scaleFactor.y = 1` (Y Mosaic undriven). Same draw sequence, shader pairs and
`materialAmbient = [1 1 1 1]` as f33.

The z, w of the uploaded register read 1, 1 (the constant is a `float2`; the upload is
one 4-float register): OBSERVED, unused by the shader, origin not read.

### 6.3 Blur — two passes (vertical, then horizontal)

`Blur1DFilter` ctor 5bb230(direction): Filter(1); `m58 (strength) = 1.0`; pass "Blur";
`m5c = direction` (5bb320, also sets dirty). `setStrength(s)` = 5bb2e0: `m58 = s;
dirty = 1`.

`update()` = 5bb360, run by 4.2 when dirty — PROVEN:

```
for (i = 0; i != 8; i++):
    v = fround( fround( (float)(i - 4) * m58 ) * 0.005f )     ; 0.005 = 0x3ba3d70a, a stack immediate
    if (direction == 0)  material["offset" + i] = Vector2(0, v)      ; 5bb3b2 test eax,eax / jne
    else                 material["offset" + i] = Vector2(v, 0)
dirty = 0
```

```
5bb3a0: mov  dword ptr [ebp - 0x10], 0x3ba3d70a     ; 0.005f
5bb429: mov  edx, [ebp - 0x34] ; sub edx, 0x4       ; i - 4
5bb435: fild dword ptr [ebp - 0xc8]
5bb441: fmul dword ptr [eax + 0x58]                 ; * strength
5bb444: fmul dword ptr [ebp - 0x10]                 ; * 0.005
5bb44f: push ecx ; fstp dword ptr [esp]             ; pushed first  = 2nd ctor arg (y)
5bb453: push 0x0                                    ; pushed last   = 1st ctor arg (x)
5bb455: call ->53dc50                               ; Vector2(x = 0, y = v)
--- direction != 0:
5bb515: push 0x0                                    ; y = 0
5bb517..5bb532: (i-4) * strength * 0.005
5bb535: push ecx ; fstp dword ptr [esp]             ; x = v
5bb539: call ->53dc50
```

The eight taps are at `-4, -3, -2, -1, 0, 1, 2, 3` steps — **asymmetric**, mean offset
-0.5 step — in UV units (fractions of the whole texture, not texels: at strength 1 one
step is 0.005 x 800 = 4 px horizontally and 0.005 x 600 = 3 px vertically).
`Blur.vsh`: `coord_i = uv + offset_i`; `Blur.psh`: sum of the 8 samples `* 0.125`
(float4, includes alpha). Sampler LINEAR, address WRAP (OBSERVED in g45).

`BlurFilter` ctor 5bb5b0: `m58 = new Blur1DFilter(0)`, `m5c = new Blur1DFilter(1)`
(pushes at 5bb609 / 5bb653), `m5c.sink.setSource(m58)`. `setSource(src)` (5bb6d0):
`m58.sink.setSource(src)`. `produce` (5bb7d0): `return m5c->produce()`.
`setStrength(s)` (5bb770): both children.

Frame with the Blur effect, strength `s` = the Var:
`T(scene -> new, "Blur", offset_i = (0, (i-4)*s*0.005))`,
`T(that -> new, "Blur", offset_i = ((i-4)*s*0.005, 0))`, final Copy.

**Reproduced (as the inner blurs of Glow) from `oracle/out/g45`** draws #6–#9: see
6.4 — direction order, the factor 0.005, the `i - 4` range and the per-pass strength
all match the recorded `offset0..7`. A Blur-effect-alone recording (g65) was still
being produced (no `wbtrace.log` yet) and is wanted for the effect-level wiring.
Prediction for show 65.0 s on a stepped run, to check with
`drawstate.mjs oracle/out/g65`: `pos = fround(fround(65 - 62.4167f) / fround(73.8693f -
62.4167f))`, `s = fround(fround(fround(0.543175f - 0.376045f) * pos) + 0.376045f)` =
0.4137435853; two `Blur.vsh/Blur.psh` draws (scene -> A with y offsets, A -> B with x
offsets) then Copy from B; `offset_i = fround(fround((i-4) * s) * 0.005f)` =
-0.008274872, -0.006206153, -0.004137436, -0.002068718, 0, 0.002068718, 0.004137436,
0.006206153 (i = 0..7).

### 6.4 Glow — bright pass, 2 x (V blur, H blur), additive composite

Layout (ctor 5bb810): `+0x58..+0x74` eight `BlurFilter*` slots, `+0x78`
BrightnessFilter ("Subtract"), `+0x7c` AddFilter, `+0x80` numPasses, `+0x84` strength
(initial 1.0, 5bb910). ctor then calls `setNumPasses(arg)` and `setCutOff(0.7)`
(0x3f333333); the S404 wrapper constructs with 1 and immediately calls
`setNumPasses(2)`.

```
setNumPasses(n) 5bba60:   enforce n < 8 ; enforce n > 0
    release the old blur[0..numPasses-1]
    prev = brightness
    for (i = 0; i != n; i++):
        blur[i] = new BlurFilter
        blur[i].setStrength( fround(strength * (float)(i + 1)) )     ; 5bbb73 fld [+0x84] ; 5bbb81 fimul (i+1)
        blur[i].sink.setSource(prev) ; prev = blur[i]
    add.sink.setSource(1, prev)                                      ; 5bbbdb..5bbbee (index 1)
    numPasses = n
setStrength(s) 5bbc80:    for i < numPasses: blur[i].setStrength( fround((float)(i + 1) * s) ) ; strength = s
                                                                     ; 5bbcb2 fild (i+1) ; 5bbcb5 fmul [s]
setCutOff(c)   5bbc10:    brightness.setColor(Color4(c, c, c, 0))    ; pushes 0, c, c, c
                          -> materialAmbient = (max(1-c,0), max(1-c,0), max(1-c,0), 1)
sink.setSource(src) 5bba00:  brightness.sink.setSource(src) ; add.sink.setSource(0, src) ; own source[0] = src
produce 5bbd10:           return add->produce()
```

`AddFilter` (ctor 5bab40: Filter(2); pass "Add"; `materialAmbient = (1,1,1,1)`),
`produce` = 5bac00:

```
b0 = source[0]->produce()          ; the scene Buffer itself (StartOperator returns it)
b1 = source[1]->produce()          ; runs brightness and the blurs
T(b1 -> b0, "Add")                 ; 5bac6c push &b0 (dest) ; 5bac70 push &b1 (source) ; additive
return b0
```

So the composite is drawn **onto the scene target itself** (no new target), with
`Ortho.vsh + Copy.psh`, blend ONE/ONE: `scene += blurred`. `b0` is fetched before the
chain runs, and the bright pass reads the scene before the Add draw modifies it.

Frame with the Glow effect (CutOff `c`, Strength `g`, 2 passes):

```
1. T(scene -> P, "Subtract", materialAmbient = (1-c, 1-c, 1-c, 1))    ; rgb = scene - (1-c), alpha = scene.a - 1
2. T(P -> Q, "Blur", offsets (0, (i-4)*(1*g)*0.005))
3. T(Q -> P', "Blur", offsets ((i-4)*(1*g)*0.005, 0))
4. T(P' -> Q', "Blur", offsets (0, (i-4)*(2*g)*0.005))
5. T(Q' -> P'', "Blur", offsets ((i-4)*(2*g)*0.005, 0))
6. T(P'' -> scene, "Add")        ; additive
7. final Copy scene -> back buffer
```

(P/Q alternate between the same two pool textures, because each source Buffer is
released after its pass and the pool is LIFO.)

**Reproduced from `oracle/out/g45`** (show 45 s; Glow parameters at their initial
values c = 0.8, g = 1.0):

| draw | recorded | this spec |
|---|---|---|
| #0–#4 | `-> texture 0CBB1028` (scene) after `Clear flags=0x7 color=ff000000` | 3.1 |
| #5 | `Ortho.vsh / Subtract.psh`, source 0CBB1028, `-> 06251258`, `materialAmbient = 0.199999988 x3, 1`, `SetRenderState 27=0, 19=2, 20=2` | step 1: `fround(1 - 0.8f)` = 0.199999988; alpha `1 - 0` = 1 |
| #6 | `Blur.vsh / Blur.psh`, source 06251258, `-> 0F305328`, `offset0..7 = (0, -0.02) (0, -0.015) (0, -0.01) (0, -0.005) (0, 0) (0, 0.005) (0, 0.01) (0, 0.015)` | step 2: `(i-4) * 1.0 * 0.005`, direction 0 = y |
| #7 | same shaders, `-> 06251258`, `offset = (-0.02, 0) … (0.015, 0)` | step 3: direction 1 = x |
| #8 | `-> 0F305328`, `offset = (0, -0.04) (0, -0.03) (0, -0.02) (0, -0.01) (0, 0) (0, 0.01) (0, 0.02) (0, 0.03)` | step 4: strength 2 x 1.0 |
| #9 | `-> 06251258`, `offset = (-0.04, 0) … (0.03, 0)` | step 5 |
| #10 | `Ortho.vsh / Copy.psh`, `-> texture 0CBB1028` (the scene target), `ALPHABLENDENABLE=1 SRCBLEND=2 DESTBLEND=2` | step 6 |
| #11 | `Ortho.vsh / Copy.psh`, `-> backbuffer`, blend off | step 7 |

All eleven constants per blur pass, the target sequence (scene, A, B, A, B, A, scene,
back buffer; checked against the `SetRenderTarget`/`SetTexture` pointers in
`g45/wbtrace.log` lines 1028–1193 — drawstate's "TempN" labels are by-order guesses and
are not relied on), the blend state of the Add and the absence of any Clear after the
scene clear are reproduced. No pass 1–5 target is cleared.

### 6.5 Radial blur — 4 iterations x 2 draws, additive, ping-pong

ctor 5bbd50 — PROVEN (pushes): Filter(1); `setCenter(0, 0)`; `m64 = 0.01`
(0x3c23d70a, via 5bbe80 — a member the render never reads); `m60 (zoom factor) = 0.03`
(0x3cf5c28f, overwritten by the effect's Var every frame); pass "RadialBlur";
`materialAmbient = (0.5, 0.5, 0.5, 0.5)`; `m68 (numPasses) = 4` (5bbf90, enforce > 0).
`setCenter(x, y)` = 5bbec0: `material["center"] = Vector2(x, y)`; `m58 = x; m5c = y`.

`produce` = 5bbfe0 — PROVEN:

```
cur = source[0]->produce()                       ; [ebp-0x1c]
A = new Buffer ; B = new Buffer                  ; [ebp-0x4c], [ebp-0x60] — both popped up front
scale = 1.0f                                     ; [ebp-0x50]
assert m_numPasses > 0                           ; line 0x278
for (i = 0; i != m68; i++):                      ; 5bc0c0 cmp i,[ecx+0x68] / je
    dst = (i % 2 == 0) ? A : B                   ; 5bc0cc..5bc0ea
    material["zoom"] = 1.0f                      ; 5bc0ff push 0x3f800000
    dst.clearFlag = 1                            ; 5ba240
    T(cur -> dst, "RadialBlur")                  ; clears dst first (4.2), then draws
    dst.clearFlag = 0                            ; 5ba260
    z = fround( fround(m60 * scale) + 1.0f )     ; below
    material["zoom"] = z
    T(cur -> dst, "RadialBlur")                  ; second draw, same target, no clear
    scale = fround(scale + scale)                ; 5bc184 fld ; fadd st(0),st ; fstp
    cur = dst                                    ; 5ba2a0 (assignment; releases the previous cur)
return cur
```

```
5bc146: call ->5bbe60              ; fld dword ptr [this + 0x60]   (zoom factor)
5bc14b: fmul dword ptr [ebp - 0x50]   ; * scale
5bc14e: fadd dword ptr [0x7b130c]     ; + 1.0   (re.py f32 7b130c = 1.0)
5bc154: push ecx ; fstp dword ptr [esp]
5bc158: lea  edx, [ebp - 0x3c]        ; "zoom"  (string 0x7b589c)
5bc16c: call ->5456d0
```

`RadialBlur.vsh`: `position.xy = (position.xy - center) * zoom + center` (clip-space
units, centre (0,0) = screen centre, +y up), uv unchanged. `Overlay.psh`:
`tex * materialAmbient` = `0.5 * tex`.

With zoom factor `zf` the four iterations use zoom `1 + zf`, `1 + 2 zf`, `1 + 4 zf`,
`1 + 8 zf`; each iteration writes `dst = clear + 0.5 * cur + 0.5 * cur(magnified by
zoom about centre)` given additive ONE/ONE blending (4.3: blend enable PROVEN, factors
HYPOTHESIS). A magnified quad extends past the clip volume, so no out-of-range texture
coordinates occur. Four iterations end in B, which goes to the final Copy.

Clear colour of the per-iteration clear: the sink viewport's clear colour, which
`setViewport` sets from `0x8a0404`; those 16 bytes are zero in the image and no direct
store to them was found (five `push 0x8a0404` references only) -> (0,0,0,0),
HYPOTHESIS (a writer through a pushed pointer is not excluded). Clear flags come from
the three viewport booleans copied from the window viewport (flags=0x7 for the scene
clear, so presumably the same here).

Predicted draw sequence for a radial recording (g118), to check: scene…; then 8 draws
`RadialBlur.vsh / Overlay.psh`, `materialAmbient = [0.5 0.5 0.5 0.5]`,
`ALPHABLENDENABLE=1`, targets A,A,B,B,A,A,B,B with a `Clear` before draws 1,3,5,7,
sources scene,scene,A,A,B,B,A,A, `zoom` = 1, 1+zf, 1, 1+2zf, 1, 1+4zf, 1, 1+8zf and
`center = (0, 0)`; then `Copy -> backbuffer` from B. `zf` at show 118 s: the
interpolations naming "Zoom Factor" end at 80.26 s with value 0.05, so on a stepped run
`zf = 0.05f` and zoom = 1.05, 1.1, 1.2, 1.4 (float32: `fround(fround(0.05f*scale)+1)`);
on a run that jumps past 58.14–80.26 s it stays at the initial 0.015.

## 7. What was verified numerically against recordings

- f33 (Mosaic, jumped run): the whole post sequence — scene target + clear, Mosaic1
  pass, Mosaic pass, Copy to back buffer; shader pairs; `scaleFactor = 1 - 0` (x, y);
  `materialAmbient = 1`; targets and sources by pointer; quad vertices/uvs/indices;
  blend off; min filter POINT on the two Mosaic passes.
- g33 (Mosaic, stepped run): a timeline-driven parameter end to end —
  `scaleFactor.x = 0.538573205` recorded, 0.5385732055 computed beforehand from
  `1 - clamp01(X Mosaic)` with X from the evaluator's formula; y = 1.
- g45 (Glow): bright-pass constant `fround(1 - 0.8f)` with alpha 1; all 32 blur offset
  pairs (direction order V then H, tap range -4..3, step 0.005 x strength, strengths
  1 and 2); additive Add onto the scene target with Copy.psh; final Copy; target
  ping-pong; no clears.
- Not verified by any recording: Brightness as a top-level effect, Blur as a top-level
  effect (numbers predicted in 6.3), Radial blur (all of 6.5's runtime behaviour;
  prediction in 6.5), Mosaic with `Y Mosaic` != 0, and the clamp branches of
  `FUN_005bc300`.

## UNKNOWN / NOT READ

- **Radial blur at runtime**: blend factors (inherited ONE/ONE assumed), clear colour
  and flags of the per-iteration clear, sampler states, and the `center` upload. Probe:
  `drawstate.mjs oracle/out/g118` against the prediction in 6.5.
- **Clone source of the filter passes** (`FUN_0062b4c0` at 621065 etc. clones from
  `[mgr+0x10]`): assumed to be "Overlay". Only matters for state not recorded (e.g.
  RadialBlur's factors). Probe: resolve what 0x620d0c.. stores at `+0x10`, or the g118
  render states.
- **`FUN_005726c0`** (render-texture creation): format/usage arguments not read;
  A8R8G8B8 / RENDERTARGET / 1 level is OBSERVED only.
- **The Mosaic min-filter mechanism** (`FUN_00565cd0` -> `FUN_005bcc30(1)` in the ctor):
  not read; POINT is OBSERVED. Whether mag is really LINEAR for pass 2 on real hardware
  is OBSERVED only under Wine.
- **Half-pixel behaviour** (4.1): the quad carries no correction (PROVEN/OBSERVED); the
  resulting per-pass softening/shift under D3D9 rules was not measured in pixels. Probe:
  compare a filtered recording's screenshot with its scene target dump, or a ceiling
  measurement on a Brightness(v=1) frame, which should be an identity copy but for this.
- **Stale texels in Mosaic's first target** (not cleared): invisible if pass 2 never
  samples outside the shrunken quad; with LINEAR mag and the 0.01 margin this looks
  safe but the edge texel footprint was not computed.
- **`SCISSORTESTENABLE=1`** on the filter/final passes in f33 (no `SetScissorRect` in the
  recorded frame): where it is set and with what rect was not read.
- **`FUN_005898f0`** (renderOverlay) internals, `FUN_0058a500` (set render target to the
  window), the material constant store (`FUN_005bedf0` / `FUN_00566620`) and why a
  `float2` uploads z = w = 1: not read; behaviour taken from the recorded draws.
- **`0x8a0404`** (sink clear colour): zero in the image; possible runtime writers through
  the pointers pushed at 0x53277e, 0x54c562, 0x5b3b83 not followed.
- **Var range (a, b)**: stored at var+0x24/+0x28; no clamp was seen on the paths read,
  but the interpolation/binding setters were only read as far as the `+0x2c` store.
- Filters the show does not use were not read: NoiseFilter (5bc7c0), ScanlineFilter
  (5bca90) / the "Distort" effect, and RadialBlurFilter's `m64` (0.01) has no reader in
  the code read.
- Device-lost / resize paths, and what happens when more than 12 temporaries would be
  needed (exception string only).
- Interaction with the timeline evaluator at abutting events (3.3) is specified in
  NOTES.md, not here; it was not re-read.

## Added by the post-processing implementer (2026-11-28) — what later recordings showed

OBSERVED with `drawstate.mjs` and `wbtrace.log`, no code read:

- **g118 (Radial blur)** confirms the §6.5 prediction draw for draw: 8 `RadialBlur.vsh /
  Overlay.psh` draws, targets A,A,B,B,A,A,B,B, sources scene,scene,A,A,B,B,A,A,
  `zoom` = 1, 1.05, 1, 1.1, 1, 1.2, 1, 1.4, `center = [0 0 1 1]`,
  `materialAmbient = 0.5 x4`, `ALPHABLENDENABLE=1 SRCBLEND=2 DESTBLEND=2` (the inherited
  ONE/ONE: now OBSERVED), sampler LINEAR/LINEAR/LINEAR WRAP, then Copy from B. The
  per-iteration clear is `Clear rects=0 flags=0x7 color=ff000000 z=1 stencil=0` (g118
  trace, before draws #2, #4, #6, #8) — **colour ff000000, not the (0,0,0,0) guessed
  from 0x8a0404**; where the colour comes from is still not read.
- **g65 / g72 (Blur alone)**: two `Blur.vsh/Blur.psh` draws (V then H) and Copy; g65's
  `offset_i` equal the §6.3 prediction to every printed digit.
- **SCISSORTESTENABLE=1** on every filter pass and the final Copy in f33, g33, g45, g65,
  g72, g118 (set by the first filter pass after an Overlay draw sets 0, g33 trace) — the
  filter passes carry scissor=1, unlike the Overlay pass; consistent with a clone from a
  pass other than Overlay (UNKNOWN which). No `SetScissorRect` other than the window's
  0,0,800,600.
