# Noir3D renderer, materials, mesh preparation — `BH04 wunderbar.exe`

Investigator spec. Artifact: `productions/wunderbar/work/unpacked/wunderbar/BH04 wunderbar.exe`
(sha256 `2b6716f4…4500`, image base 0x400000). Everything below was read with
`work/tools/re.py` (listing = `fn … all`, decompile = `c`), constants with `re.py f32`,
and checked against the recordings under `work/oracle/out/{f5,f25,f33,g45}`.

Status words: **PROVEN** (read from instructions, quoted or cited by address) ·
**OBSERVED** (seen in a recording, mechanism not read) · **HYPOTHESIS** · **UNKNOWN**.

Conventions used throughout:

- `M[r][c]` is a Matrix4f, 16 floats in rows of 4, row-vector convention (translation in row 3).
- "f32(x)" means the value is stored/rounded to float32. The x87 runs at 24-bit precision
  on this thread, so every `fadd/fsub/fmul/fdiv` result is a float32. This is not an
  assumption here: the tangent check in §5.4 fails for 19597 of 30246 components when
  the intermediate products are kept in double, and passes for all of them with per-op
  float32 rounding.
- All SharedPtr deref helpers (`0x5688a0`, `0x58fcf0`, `0x58fc80`, `0x58f960`) are
  treated as "the pointee".

---

## 0. What was verified numerically (summary)

| Claim | Check | Result |
|---|---|---|
| UV generator §5.3 | all 10082 vertices of `f25/draws/wbdraw_000_s0.bin` | u: 0 mismatches, v: 0 mismatches (bit-equal float32) |
| Tangent generator §5.4 | all 10082 × 3 tangent components, same buffer | 0 mismatches (bit-equal) with float32 per-op rounding; 19597 mismatches with double intermediates |
| Index buffer | `wbdraw_000_idx.bin` vs `Hedra01.surf` tag 1 | byte-equal, 120960 bytes |
| AttenuationMap1 §4.1 | all 65536 pixels of `wbtex_00975910_0_0.bin` | 0 mismatches (B,G,R bytes) |
| AttenuationMap2 §4.1 | all 65536 pixels of `wbtex_009CBAB8_0_0.bin` | 0 mismatches; fixes which loop variable is x |
| `transform`, `viewWorldTransform` §2.2 | f25 draw #1, from recorded world/view/proj | equal to the 7 printed digits |
| `osViewPosition`, `osLightPosition` §2.3 | f25 draws #1, #2 | `[4.51714 6.602685 -4.512531 1]`, `[0 -4.371139e-6 -100 1]`, `[56.59474 -58.85012 -67.54631 1]` reproduced |
| Pass state §1.4 | f25 call stream `wbtrace.log` lines 768–1000 | every `SetRenderState` between draws accounted for (see §1.6) |

The throwaway scripts are not in the repo. Their logic is restated in §5 and §4 precisely
enough to re-create them.

---

## 1. Renderer

Singleton getter `FUN_0057c0c0`. Class `Noir3D::Renderer` (vtable 0x7b3dc8).

### 1.1 Renderer object layout (members relied on)

| offset | meaning | how known |
|---|---|---|
| +0x004 | world matrix (16 f32) | `0x588c60` copies its argument here (`add ecx,4; call 0x592a20`) |
| +0x044 | view matrix | `0x588c80` (`add ecx,0x44`) |
| +0x084 | projection matrix | `0x588ca0` (`add ecx,0x84`) |
| +0x118 | bool "Ambient enabled" | stats string at `0x58b24b` prints this byte; ctor `0x58802f` sets 1 |
| +0x119 | bool "Lights enabled" | stats string; ctor `0x58803c` sets 1 |
| +0x11a | bool "Shadows enabled" | stats string `0x58b3db`; ctor `0x588049` sets 1; setter `0x588820` |
| +0x11b | bool "Shadow geometry enabled" | stats string; ctor sets 0; setter `0x588860` |
| +0x11c / +0x11d | bool: draw FPS text / draw statistics text | `0x58a850` |
| +0x120 | `RenderContext*` (DX9: vtable 0x7c3da4) | every state call goes through it |
| +0x124 | SharedPtr<Material> default material | `0x588940` assigns it; used when a surface has none |
| +0x12c | current viewport | `0x58a500` |
| +0x130 | int shadow technique: 0 = stencil volumes, 1 = shadow buffer (cube map) | `0x588ea0` branches; ctor sets 0; setter `0x588920` |
| +0x134 | int **current pass id** (see §1.3) | written by every pass function |
| +0x13c | list of lights registered for this frame | iterated in `0x58d5e0`, `0x588ea0` |
| +0x14c | camera node | `0x58ca50` reads its world matrix |
| +0x150 | last material set | `0x58c8f5` |
| +0x154 | current light (or 0) | `0x58c920` |
| +0x17c | shadow-volume vertex declaration | `0x589703`, `0x58e1cf` |
| +0x184 | SharedPtr to the shader-variable table (§2.1) | every uniform write |
| +0x194 | debug-lines surface ("DebugLines", material "DebugMtl") | `0x5883a3`, `0x588463` |
| +0x1ac | scene being rendered | `0x588ea0` |
| +0x1b0 | RenderPass "Transparency" (shader "Interaction") | `0x58e2d0` |
| +0x1b8 | RenderPass "Particle" | `0x58e2d0` |
| +0x1c8 | RenderPass "StencilLightPass" | `0x58e2d0` |

PROVEN, constructor `0x587fb0`:

```
58802f: mov byte ptr [ecx + 0x118], 0x1
58803c: mov byte ptr [edx + 0x119], 0x1
588049: mov byte ptr [eax + 0x11a], 0x1
588056: mov byte ptr [ecx + 0x11b], 0x0
5880a1: mov dword ptr [eax + 0x130], 0x0
```

**The demo turns shadows off globally.** PROVEN: the demo's start-up `0x54c2d0` calls
`Renderer.0x588820(0)` at `0x54c670` (just before the log line "Creating demo effects")
and `Renderer.0x588920(0)` at `0x54cb26`. Only one effect touches it again: the frame
function `0x5322b0` calls `0x588820(1)` and `0x588860(1)` before rendering its scene
(`0x5323f4`) and `0x588820(0)` after (`0x532402`). So stencil shadows exist only inside
that one effect (the one whose setup references the string "ShadowPlane" at `0x5320c0`).
Consistent with OBSERVED: none of f5/f25/f33/g45 contains a stencil clear, a
`STENCILENABLE=1` or a `Shadow.vsh` draw.

### 1.2 The three frame functions asked about

- **`FUN_0058a500(viewport)`** — begin rendering into a viewport. PROVEN (decompile +
  call order): updates the shader manager's time uniform (`0x57c100` → `0x615240` →
  `0x5e6ff0`), stores `viewport` at +0x12c, `ctx->vt[0xa4](viewport)`,
  `ctx->vt[0xac](viewport->0x5e6df0())` (render target of the viewport). The bodies of
  vt[0xa4]/vt[0xac] (`0x64ab90`, `0x64ada0`) were NOT READ.
- **`FUN_0058a690()`** — set viewport rectangle and clear. PROVEN call order:
  `ctx->vt[0x13c](viewport rect)`, `ctx->vt[0x144](viewport->0x5e5a60())` (a float —
  HYPOTHESIS clear depth), `ctx->vt[0x140](0)` (HYPOTHESIS clear stencil value),
  `ctx->vt[0x148](flags…)` (the clear; `0x58d580` calls the same slot as
  `vt[0x148](0,0,0,1)` to clear only stencil). Bodies NOT READ.
  Callers: EffectManager render `0x68cc23`, the cube-map loop `0x58dd09`…, `0x54c267`.
- **`FUN_0058a850()`** — end of frame. PROVEN: computes frame delta
  (`now − [this+0x138]`), optionally draws the FPS text (+0x11c) and the statistics block
  (+0x11d: "Available texture memory", "Number of models/lights/particle systems/
  vertices/…", "Ambient enabled", "Lights enabled", "Shadows enabled", "Shadow geometry
  enabled"), flushes the 2D text batch (`0x6246e0`), then `ctx->vt[0x150]()`,
  `ctx->vt[0x160]()`, resets the per-frame counters (`0x588a80/0x588bc0/0x588b20`),
  `0x58ed60`, `0x58ed80`, `ctx->vt[0x14c]()`. Which of vt[0x150]/[0x160]/[0x14c] is
  EndScene / Present was NOT READ.

### 1.3 How a scene reaches the renderer

`FUN_0059c6d0` is **Scene::render** (called from every 3D effect's frame function, e.g.
`0x53142a`, `0x5323f4`). PROVEN call order from the listing `0x59c6f5..0x59c7dd`:

```
if (scene[+0x58])                       // has a background overlay
    Renderer.0x5898f0(scene.0x59c1c0()) // render overlay surface (§1.7)
Renderer.0x588940( (*(scene+0x48))->[+0x28] )   // default material := the scene's
Renderer.0x58bbd0( scene.0x59cc40() )   // set camera (stores +0x14c, view/proj) — body NOT READ
root.0x5a5980()                         // traverse nodes; for each registered light: Renderer.0x58bab0(light)  (adds to +0x13c if absent)
Renderer.0x588ea0(scene)                // the pass loop, §1.5
root.0x5a5a60()                         // traverse; Renderer.0x58bb40(light)  (remove)
Renderer.0x58bbd0(0)
if (scene[+0x59]) root.0x5a58f0()       // debug traverse: node->vt[0x2c]()
```

Node traversal `0x5a5860` (used by every geometry pass through `0x59c7f0`): PROVEN —
if `node.0x5a3900()` (visible/enabled) then recurse into children **first**, then call
`node->vt[0x28]()`.

- `Model::vt[0x28]` = `0x5aecf0`: if `model[+0x124]` (byte, `0x5ae8f0`) and the
  SharedPtr at `model + 0x174` is non-null (`0x5843d0`): `Renderer.setWorld(model + 0x89)`
  and `Renderer.0x589a60(surface at model+0x174)` → `0x5891f0(surface)` (§1.6). The
  matrix address is byte offset 0x89 as written in the listing (`5aed20: add edx, 0x89`)
  — an odd offset, so the Model has a packed/1-byte-aligned region before it; which
  transform that matrix holds (local or accumulated world) was NOT READ. OBSERVED: it is
  what arrives as `worldTransform`.
- `ParticleSystem::vt[0x28]` = `0x5b6a60` is an **empty function**. Particle systems are
  not drawn by the traversal; they are drawn by `0x62d990` after the lights (§1.5).
- `Light` / `Camera` nodes use the base `0x5a2e40` (NOT READ, HYPOTHESIS empty).

### 1.4 Render passes and their state

A `Noir3D::RenderPass` (vtable 0x7bc714, 0x108 bytes, ctor `0x62a5f0`) is a bag of
state. `FUN_0058bc40(pass)` applies it: PROVEN from the listing `0x58bc7f..0x58c05e`,
each line is "load pass field, call context slot":

| pass field | ctx slot | Direct3D state written (`0x64c630(state, value)`) | translation |
|---|---|---|---|
| +0x30 shader (if non-null) | — | `Renderer.0x58c070(shader)` | |
| +0x38 cull | 0xc4 `0x64bae0` | CULLMODE (22) | 0→2 (CW), 1→3 (CCW), 2→1 (NONE) |
| +0x40 fill | 0xc8 `0x64bb50` | FILLMODE (8) | 0→1, 1→2, 2→3 |
| +0x44 byte | 0xcc | ZENABLE (7) | `!= 0` |
| +0x45 byte | 0xd0 | ZWRITEENABLE (14) | `!= 0` |
| +0x48 | 0xd4 | COLORWRITEENABLE (168) | raw |
| +0x64 byte | 0xd8 | SCISSORTESTENABLE (174) | `!= 0` |
| +0x66 byte | 0xe0 | TWOSIDEDSTENCILMODE (185) | `!= 0` |
| +0x6c,+0x70,+0x74 | 0xe4 | STENCILFAIL (53), STENCILZFAIL (54), STENCILPASS (55) | op table below |
| +0x78,+0x7c,+0x80 | 0xe8 | CCW_STENCILFAIL (186), CCW_STENCILZFAIL (187), CCW_STENCILPASS (188) | op table |
| +0x68 | 0xec `0x64bd90` | STENCILFUNC (56) | **raw, not translated** |
| +0x84 | 0xf0 | STENCILREF (57) | raw |
| +0x88 | 0xf4 | STENCILMASK (58) | raw |
| +0x8c | 0xf8 | STENCILWRITEMASK (59) | raw |
| +0x4c byte | 0xfc | ALPHABLENDENABLE (27) | `!= 0` |
| +0x50, +0x54 | 0x100 | SRCBLEND (19), DESTBLEND (20) | blend table |
| +0x58 byte | 0x104 | ALPHATESTENABLE (15) | `!= 0` |
| +0x5c, +0x60 (f32) | 0x108 `0x64beb0` | ALPHAFUNC (25) = cmp table; ALPHAREF (24) = ftol(ref × 255.0 `0x7b3454`) | |
| +0xf5, +0xd4, +0xec, +0xf0, +0xe8, +0xd8 | 0x10c,0x118,0x124,0x128,0x120,0x11c | FOGENABLE (28), FOGTABLEMODE (35), FOGSTART (36), FOGEND (37), FOGDENSITY (38), FOGCOLOR (34) | |
| +0xf6, +0xf7, +0xf8, +0xfc..+0x104 | 0x12c,0x130,0x134,0x138 | POINTSPRITEENABLE (156), POINTSCALEENABLE (157), POINTSIZE (154), POINTSCALE_A/B/C (158–160) | |

**STENCILENABLE (52) is not part of a pass.** Its only setter is ctx slot 0xdc; the
field +0x65 that the pass definitions write looks like "stencil test" but `0x58bc40`
never reads it (PROVEN: no `+0x65` load in `0x58bc40`). Slot 0xdc is called with 0 at the
end of `0x58e250` and in the cube-map setup; who calls it with 1 was NOT FOUND (UNKNOWN —
the shadow-volume draw path `0x589050`/`0x589ab0` is the place to look).

`0x64c630(state, value)` reads the device's current value with `GetRenderState` and only
calls `SetRenderState` when it differs (PROVEN, decompile). This is why the recorded
stream contains only deltas.

Translation tables (PROVEN, switch bodies):

- blend `0x646670`: 0→ZERO(1) 1→SRCALPHA(5) 2→DESTALPHA(7) 3→INVSRCALPHA(6)
  4→INVDESTALPHA(8) 5→SRCCOLOR(3) 6→DESTCOLOR(9) 7→INVSRCCOLOR(4) 8→INVDESTCOLOR(10) 9→ONE(2)
- stencil op `0x646720`: 1→DECR(8) 2→DECRSAT(5) 4→INCR(7) 8→INCRSAT(4) 0x10→INVERT(6)
  0x20→KEEP(1) 0x40→REPLACE(3) 0x80→ZERO(2)
- compare `0x646850` (alpha func only): 1→ALWAYS(8) 2→NEVER(1) 3→LESS(2) 4→LESSEQUAL(4)
  5→EQUAL(3) 6→NOTEQUAL(6) 7→GREATER(5) 8→GREATEREQUAL(7)

RenderPass constructor defaults (PROVEN, `0x62a62d..0x62a830`): +0x2c=1, cull +0x38=0,
+0x3c=8 (never applied; UNKNOWN meaning), fill +0x40=2, z +0x44=1, zwrite +0x45=1,
colorwrite +0x48=0xffffffff, blend +0x4c=0, src +0x50=9, dst +0x54=0, alphafunc +0x5c=1,
alpharef +0x60=1.0, scissor +0x64=0, +0x65=0, stencilfunc +0x68=1, all six stencil ops
0x20, ref +0x84=0, mask +0x88=0xffffffff, writemask +0x8c=0xffffffff, pointsprite
+0xf6=0, pointscale +0xf7=0, pointsize +0xf8=0.

**Two fields are never initialised by the constructor: +0x58 (alpha test enable) and
+0x66 (two-sided stencil).** PROVEN: the ctor range `0x62a5f0..0x62a851` contains no
write to `+0x58` or `+0x66`. OBSERVED: every recorded draw of every pass that does not
set them explicitly has `ALPHATESTENABLE=1` and `TWOSIDEDSTENCILMODE=1`. HYPOTHESIS: the
object comes from `operator new(0x108)` and the debug heap's fill byte is non-zero, and
the setters test `!= 0`. A port should emit 1 for both wherever the pass definition is
silent (alpha test is harmless: ALPHAFUNC=ALWAYS, ALPHAREF=255).

#### Pass definitions

Default passes, `FUN_00620310` ("Creating default render passes"), registered by name in
the RenderPassManager (`0x57c1c0`). Only fields that differ from the ctor defaults are
listed; values are the engine enums, with the resulting D3D value in brackets.
PROVEN from the `mov … [eax + off], imm` lines at the cited addresses.

| name | fields written | shader |
|---|---|---|
| **Ambient** (`0x620376`) | z=1, zwrite=1, cull=1 [CCW 3], blend=0, +0x2c=1 | `ShaderManager.0x61cb60()` (the generic ambient shader) |
| **Interaction** (`0x6204d7`) | z=1, zwrite=0, cull=1, blend=1, src=9 [ONE], dst=9 [ONE], stencilfunc=5, ref=0, +0x65=1; three colours via `0x568600` (1,1,1,1),(0,0,0,0),(1,1,1,1) — NOT READ what they are | none set here |
| **StencilShadowZPass** (`0x6206d6`) | z=1, zwrite=0, cull=2 [NONE], blend=1, src=9, dst=9, twosided +0x66=1, stencil PASS +0x74=4 [INCR], CCW PASS +0x80=1 [DECR], func=1, +0x65=1, scissor +0x64=1 | none |
| **StencilShadowZFail** (`0x62086c`) | z=1, zwrite=0, cull=2, blend=1, src=9, dst=9, twosided=1, stencil FAIL +0x6c=4 [INCR], CCW FAIL +0x78=1 [DECR], +0x65=0, scissor=1 | none |
| **Debug** (`0x6209ea`) | z=1, zwrite=1, cull=2 [NONE], blend=0 | "Debug" (Debug.vsh/Debug.psh) |
| **UserInterface** (`0x620b4e`) | cull=2, z=1, zwrite=1, blend=1, src=1 [SRCALPHA], dst=3 [INVSRCALPHA], alphafunc=7 [GREATER] | none |
| **Overlay** (`0x620c0f`) | z=0, zwrite=0, cull=2 [NONE 1], blend=1, src=9 [ONE], dst=9 [ONE], +0x2c=1 | "Overlay" (Ortho.vsh/Overlay.psh) |
| **MulOverlay** (`0x620db8`) | as Overlay (copied) with src=7 [INVSRCCOLOR 4], dst=5 [SRCCOLOR 3] | |
| **BorderOverlay** | src=1, dst=3; shader "BorderOverlay" | |
| **TransOverlay** | blend=1 | |
| **AlphaOverlay** | src=1 [SRCALPHA], dst=3 [INVSRCALPHA] | |
| Blur, Subtract, Mosaic1, Mosaic, Copy, Scanline | blend=0 (Scanline also cull=2); shader of the same name | |
| RadialBlur | blend=1 | |
| Add | blend=1, src=9, dst=9; shader "Copy" | |
| Interface | z=1, blend=0, zwrite=1, alphatest +0x58=1, alphafunc=3 [LESS], alpharef=1.0, cull=2 | "Interface" |
| Color / TColor | alphatest=0, scissor=1 | "Color" / "TColor" |
| Font | src=1, dst=3, blend=1, z=1, zwrite=1, cull=2, alphatest=1, alpharef=0.0, alphafunc=7 | "Interface" |
| Console | blend=1, alphatest=0, src=1, dst=3 | "Console" |
| Wire | fill=1 [WIREFRAME], blend=0, cull=2, zwrite=0, z=1 | "Ambient" |

Whether the Overlay-family passes are created by copying the previous pass (so that
unlisted fields inherit) was read only as far as "the listing writes just these fields
after a `0x6223f0` create"; the *base* each starts from is PROVEN only for passes created
with `0x6223f0` (fresh ctor defaults). The recorded Overlay draws (f25 #4,#5) match
"ctor defaults + the fields listed".

Renderer-owned passes, `FUN_0058e2d0` (called from the Renderer ctor at `0x588353`):

| member | name | fields written | shader |
|---|---|---|---|
| +0x1b0 | "Transparency" | z=1, zwrite=0, cull=2, blend=1, src=9, dst=9, +0x65=0 | "Interaction" |
| +0x1b8 | "Particle" | cull=2 [NONE], fill=2, blend=1, src=9, dst=9, z=1, zwrite=0, alphatest +0x58=0, scissor=0, pointsprite +0xf6=1, pointscale +0xf7=0, pointsize +0xf8=50.0 (0x42480000) | "Particle" |
| +0x1c8 | "StencilLightPass" | cull=1 [CCW], fill=2, z=1, zwrite=0, colorwrite=0xffffffff, scissor=0, twosided=1, all six stencil ops 0x20 [KEEP], blend=1, src=9, dst=9, stencilfunc=5, ref=0, +0x65=1, mask +0x88=0xff, writemask +0x8c=0 | none |

```
58e948: mov dword ptr [eax + 0x68], 0x5      ; StencilLightPass stencil func
58e990: mov dword ptr [eax + 0x88], 0xff     ; stencil mask
58e9ab: mov dword ptr [eax + 0x8c], 0x0      ; stencil write mask
```

Note: STENCILFUNC is sent untranslated, so the engine value 5 arrives as D3DCMP_GREATER
(5), not as the engine's own "EQUAL" (which the alpha-func table would map 5→3).
OBSERVED `STENCILFUNC=5` in every Interaction draw. Irrelevant while STENCILENABLE=0.

### 1.5 Pass order — `FUN_00588ea0(scene)`

PROVEN from the listing `0x588eba..0x589047`:

```
this[+0x1ac] = scene
this[+0x154] = 0                                   // 0x58c920(0): no current light
ambientPass()                                      // 0x58d5e0
if (this[+0x119])                                  // lights enabled
  for light in this[+0x13c]:
    if (!light.0x5a3900()) continue                // light enabled/visible
    this[+0x154] = light
    if (this[+0x130] == 0):                        // stencil technique
        if (this[+0x11a]):                         // shadows enabled
            if (counter(3) > 0) ctx->vt[0x148](0,0,0,1)   // 0x58d580: clear stencil — only from the 2nd light on
            stencilShadowPass(light)               // 0x58de70, pass id 1
        lightPass(light)                           // 0x58e250, pass id 2
        counter(3) += 1                            // 0x588ac0(3,1)
    elif (this[+0x130] == 1):                      // shadow-buffer technique
        if (this[+0x11a]) renderShadowCube(light)  // 0x58d800, six faces
        lightPassShadowBuffer(light)               // 0x58dd70, pass "Interaction" by name
        counter(3) += 1
this[+0x134] = 5
0x58e9d0():  scene.0x59c620();  0x62d990()         // particle systems, pass id 4 inside
Renderer.setWorld(identity @0x8a5bb8)
0x589bd0(debug surface this+0x194)                 // debug lines; then 0x584430/0x551b90 empties it
this[+0x1ac] = 0
```

So the answers to the brief's questions: `+0x130` selects the **shadow technique**
(0 stencil volumes, 1 shadow cube map), `+0x119` is "lights enabled" (skips every
per-light pass), `+0x11a` is "shadows enabled" (skips only the shadow part of a light).
Whether a stencil pass is z-pass or z-fail is not decided here — see §6.

**Ambient pass `0x58d5e0`** (pass id 0). PROVEN from the listing:

1. `this[+0x134] = 0`; apply the pass the RenderPassManager returns from `0x58f140`
   (argument lost in the listing excerpt I read; OBSERVED state = "Ambient").
2. `if (scene.0x59c1a0()) ctx->vt[0xc8](1)` — wireframe when the scene asks for it.
3. `ctx->vt[0xd4](this[+0x118] ? 0xffffffff : 0)` — "ambient disabled" still lays down
   depth, with colour writes off.
4. `setMaterial(default material)` (`0x58c570(this+0x124)`).
5. `lightAmbient` (§2.4).
6. `scene.0x59c7f0()` → traversal → every Model surface through `0x5891f0`.

**Light pass `0x58e250(light)`** (pass id 2). PROVEN, complete listing:

```
58e25a: mov dword ptr [eax + 0x134], 0x2
58e267: add ecx, 0x1c8            ; StencilLightPass
58e276: call ->58bc40             ; apply pass
58e27e: add ecx, 0x124            ; default material
58e28d: call ->58c570             ; setMaterial(default)
58e299: call ->58ccf0             ; light uniforms (§2.4)
58e2a7: call ->59c7f0             ; draw the scene
58e2ac: push 0x0
58e2c4: call dword ptr [edx + 0xdc]   ; STENCILENABLE = 0
```

**Particles `0x62d990`** — PROVEN: `Renderer.setWorld(identity 0x8a5bb8)`, then for each
entry of the particle-system list (`0x62dcf0..`), `Renderer.0x589850(system surface)`:

```
this[+0x134] = 4                         ; 0x58985c
applyPass(this+0x1b8 "Particle");  setShader(pass[+0x30])
0x5891f0(surface)                         // §1.6; setMaterial case 4 picks the shader by material name
counters; this[+0x134] = 5
```

**Overlays and post-processing** are not part of `0x588ea0`. Effects call
`Renderer.0x5898f0(surface)` themselves, after their scene (callers: `0x52f126`,
`0x52f453`, `0x52f94c`, `0x52fd3a`, `0x53029a`, `0x54c27c`, and Scene::render for the
background). At that time the pass id is 5 (left by `0x588ea0`), so `setMaterial` takes
the default branch: the pass is looked up **by the material's shader name** (§1.6).

### 1.6 `setMaterial` `FUN_0058c570(material)` and `renderSurface` `FUN_005891f0(surface)`

`0x58c570`, PROVEN from the listing `0x58c570..0x58c908` and its jump table at
`0x58c90b` (entries 0x58c5d0, 0x58c612, 0x58c5f1, 0x58c69f, 0x58c637):

```
if (material == 0) material = this[+0x124]
material.0x567fd0()                        // upload on first use ("Uploading material: ")
switch (this[+0x134]):                     // pass id
  0: setShader( material[+0x3a4] )         // the material's ambient shader
  1: setShader( ShaderManager[+0x18] )     // 0x61cba0: shared shadow shader
  2: setShader( material[+0x3ac] )         // the material's interaction shader
  4: applyPass(this+0x1b8 "Particle"); setShader( ShaderManager.0x61cc60( material.shaderName ) )
  3, >4: applyPass( RenderPassManager.0x622690( material.shaderName ) )   // pass carries the shader
if (passId == 2 || passId == 0):
    switch (material[+0x38c]):             // BlendMode
      0: ctx.blendFunc(9, 0) [ONE, ZERO];  ALPHABLENDENABLE = 0
      1: ctx.blendFunc(9, 9) [ONE, ONE];   ALPHABLENDENABLE = 1
      (2 "Mul": nothing)
    switch (material[+0x388]):             // DepthBufferMode
      0: ZENABLE=1, ZWRITEENABLE=1
      1: ZENABLE=1, ZWRITEENABLE=0
      2: ZENABLE=0, ZWRITEENABLE=0
    ctx.cull( material[+0x390] )           // CullMode through the 0x64bae0 table
0x58ce90(material)                         // textures + material uniforms, §2.5
this[+0x150] = material
```

```
58c758: push 0x0
58c75a: push 0x9
58c770: call dword ptr [edx + 0x100]     ; BlendMode 0: src=9 (ONE), dst=0 (ZERO)
58c776: push 0x0
58c78e: call dword ptr [edx + 0xfc]      ; ALPHABLENDENABLE 0
```

**Consequence, PROVEN + OBSERVED:** with `BlendMode="Replace"` (all 11 shipped material
files) the light pass is drawn with blending OFF and depth writes ON, although the
StencilLightPass itself asks for additive blending and no depth writes. The recorded
stream shows exactly this toggle (f25 `wbtrace.log`, between draw #0 and draw #1):

```
SetRenderState 14 = 0      ; StencilLightPass: zwrite off
SetRenderState 56 = 0x5    ; stencil func
SetRenderState 58 = 0xff   ; stencil mask
SetRenderState 59 = 0      ; stencil write mask
SetRenderState 27 = 0x1    ; blend on
SetRenderState 20 = 0x2    ; dest ONE
… setMaterial(default material, BlendMode 0, DepthBufferMode 0) …
SetRenderState 20 = 0x1    ; dest ZERO
SetRenderState 27 = 0      ; blend off
SetRenderState 14 = 0x1    ; zwrite on
```

So each light's Interaction draw **replaces** the colour laid down by the ambient pass
and by earlier lights (ZFUNC is LESSEQUAL, same geometry). With two lights the visible
result is the last enabled light's Interaction output. This is the original's behaviour,
not an inference about intent.

`0x5891f0(surface)`, PROVEN from the call/branch listing `0x589222..0x5895d1`:

```
material = surface.material (0x550860);  if none → this[+0x124]
if (passId == 0 && material[+0x384] != 0) return        // Transparent: not in the ambient pass
if (passId == 3 && material[+0x384] != 0) return        // (0x5662f0 reads the same field)
if (material[+0x384] != 0):
    if (passId == 1) return                             // transparent surfaces cast no shadow
    ZWRITEENABLE = 0                                    // ctx->vt[0xd0](0)
else:
    ZWRITEENABLE = 1
setMaterial(material)                                   // may set ZWRITE again from DepthBufferMode
updateTransforms()                                      // 0x58ca50, §2.2
ctx->vt[0x28](surface …)                                // 0x649640: bind/upload the surface's buffers
if (passId != 1) ctx->vt[0x154]( surface.0x54ed50() )   // vertex declaration
if (surface has no sub-surfaces (0x5507d0 == 0)):
    ctx->vt[0x15c](…)                                   // draw whole surface
else for each sub-surface: 0x5895e0(sub)                // own material: setMaterial, updateTransforms, vt[0x28], vt[0x24], vt[0x154], vt[0x158]
```

The exact comparison used on `material[+0x384]` (`0x6bfe50`) was NOT READ; all shipped
materials have `Transparent="false"`.

### 1.7 Overlay surface `FUN_005898f0(surface)`

PROVEN call order (`0x589922..0x58998f`): `Renderer.setWorld( surface.0x5508e0() )` (the
surface's own matrix), `setMaterial( surface.material )`, `0x5891f0(surface)`; on an
exception logs "Failed to render overlay <name>".

Reproduced from f25 draws #4 and #5 (pass "Overlay" selected by the material's shader
name, pass id 5): `ZENABLE=0 ZWRITEENABLE=0 CULLMODE=1 ALPHABLENDENABLE=1 SRCBLEND=2
DESTBLEND=2`, shaders Ortho.vsh + Overlay.psh. g45 draw #4 shows `SRCBLEND=4
DESTBLEND=3` = pass "MulOverlay" (7→INVSRCCOLOR, 5→SRCCOLOR).
How the effect computes the overlay's `worldTransform` (e.g. `[1.296998 0 0 0][0
1.232287 0 0]…`) and `materialAmbient` belongs to the effects specs, not here.

### 1.8 Recorded draw order reproduced (f25)

| draw | produced by | state reproduced |
|---|---|---|
| #0 Ambient.vsh/psh, 20160 tris | `0x58d5e0` → traversal → Model `0x5aecf0` → `0x5891f0` | Ambient pass: ZENABLE=1 ZWRITE=1 CULLMODE=3 blend off (and BlendMode 0 → SRC=2 DEST=1), COLORWRITE=0xffffffff, STENCILFUNC=1, masks 0xffffffff (ctor defaults) |
| #1, #2 Interaction.vsh/psh | `0x58e250(light)` once per enabled light, in list order | StencilLightPass + material override: CULLMODE=3, STENCILFUNC=5, STENCILREF=0, STENCILMASK=255, STENCILWRITEMASK=0, ZWRITE=1, ALPHABLENDENABLE=0, SRC=2, DEST=1, STENCILENABLE=0 |
| #3 Particle.vsh / Interface.psh | `0x62d990` → `0x589850` | Particle pass: ZENABLE=1 ZWRITE=0 ALPHATEST=0 CULLMODE=1 blend ONE/ONE; world = identity (recorded `viewWorldTransform` = the view matrix) |
| #4, #5 Ortho.vsh / Overlay.psh | effect → `0x5898f0` | Overlay pass (see §1.7) |

Also reproduced: `ALPHAREF=255` (1.0 × 255.0), `ALPHAFUNC=8` (engine 1 → ALWAYS).
NOT explained by anything read: `ZFUNC=4` (no pass writes ZFUNC; HYPOTHESIS set once at
device init), `BLENDOP=1`.

---

## 2. Shader constants

### 2.1 The shader-variable table

`Renderer[+0x184]` points to one object holding a `ShaderVar` (16 bytes) per engine
uniform/sampler. The binder `0x614140..0x614dda` (source `N3D_Shader.cpp`) looks each
name up in the compiled shader's constant table. PROVEN from the `push "name"` /
`add reg, offset` pairs:

Samplers: +0x004 `normalizer`, +0x014 `shadowMap`, +0x024 `attenuationMap1`,
+0x034 `attenuationMap2`, +0x044 `ambientMap`, +0x054 `diffuseMap`, +0x064 `specularMap`,
+0x074 `normalMap`, +0x084 `reflectionMap`.

Uniforms: +0x094 `transform`, +0x0a4 `worldTransform`, +0x0b4 `viewTransform`,
+0x0c4 `viewWorldTransform`, +0x0d4 `projViewTransform`, +0x0e4 `projTransform`,
+0x0f4 `blendMatrix1`, +0x104 `blendMatrix2`, +0x114 (name not captured — the camera
world position is written here; HYPOTHESIS `viewPosition`), +0x124 `osViewPosition`,
+0x134 `materialAmbient`, +0x144 `materialDiffuse`, +0x154 `materialSpecular`,
+0x164 `shininess`, +0x174 `lightDirection`, +0x184 `lightPosition`,
+0x194 `osLightPosition`, +0x1a4 `tsLightPosition`, +0x1b4 `lightAmbient`,
+0x1c4 `lightDiffuse`, +0x1d4 `lightSpecular`, +0x1e4 `lightAttenuation`,
+0x1f4 `lightRange`, +0x204 `lightInvRange`, +0x214 `extrusionFactor`,
+0x224 `shadowMapScale`, +0x234/+0x244 `ambientTexMatrixS/T`,
+0x254/+0x264 `diffuseTexMatrixS/T`, +0x274/+0x284 `specularTexMatrixS/T`,
+0x294/+0x2a4 `bumpTexMatrixS/T`.

A ShaderVar is `{ +4 vertex-shader decl or 0, +8 fragment-shader decl or 0, +0xc
context }`; a setter uploads to whichever side has a decl (PROVEN for the float setter
`0x58f690`: `if ([this+4]) ctx->vt[0x84](decl, value); if ([this+8]) ctx->vt[0x98](decl,
value)`). A variable the current shader does not declare is silently skipped — this is
why e.g. `worldTransform` is absent from the Ambient draw.

Setter family: `0x58f440` matrix, `0x58f4b0` vec3, `0x58f520` vec4, `0x58f590` colour,
`0x58f690` float. How a float or vec3 is widened to the 4-float register was NOT READ;
OBSERVED: floats arrive replicated (`shininess = [5 5 5 5]`, `lightInvRange = [0.0002 ×4]`),
vec3 positions arrive with w = 1 (`lightPosition = [0 1000 0 1]`). Matrices arrive
un-transposed, row 0 first (recorded `transform@c0` row 3 = `[0 -72.53586 88.19241
89.17477]`); a `float4x3` declaration takes the first three rows' registers
(`viewWorldTransform@c8` occupies c8..c10 while the call sends 4 rows).

### 2.2 Transform uniforms — `FUN_0058ca50`

Called from `0x5891f0` for every surface (after `setMaterial`).

Matrix multiply `0x592ab0` (`this` = A, argument = B, result returned): PROVEN

```
592ae1: mov ecx, [ebp-0x5c]  ; A
592ae4: call ->592920        ; col = (A[0][i], A[1][i], A[2][i], A[3][i])   (0x592920 reads this+0x30,+0x20,+0x10,+0 at index i)
592b01: mov ecx, [ebp-0x58] ; j
592b04: shl ecx, 0x4
592b07: add ecx, [ebp+0xc]   ; row j of B
592b0e: call ->592f00        ; dot4
592b1d: shl eax, 0x4 … call ->592fb0 (index i)  ; out[j][i] = …
```

i.e. `A.mul(B)[j][i] = dot4(column i of A, row j of B)` = the ordinary product **B × A**.
`dot4` (`0x592f00`) is `((a0*b0 + a1*b1) + a2*b2) + a3*b3`, each product and each sum a
float32:

```
592f0d: fld [eax]       592f0f: fmul [ecx]
592f17: fld [edx+4]     592f1a: fmul [eax+4]    592f1d: faddp
592f25: fld [ecx+8]     592f28: fmul [edx+8]    592f2b: faddp
592f33: fld [eax+0xc]   592f36: fmul [ecx+0xc]  592f39: faddp
```

with a = the column of A and b = the row of B.

PROVEN assignments (listing `0x58ca5f..0x58cbb9`), W = +0x04, V = +0x44, P = +0x84:

| uniform | expression in the original's call form | meaning |
|---|---|---|
| `transform` (+0x94) | `(P.mul(V)).mul(W)` | W × (V × P), inner product first |
| `projViewTransform` (+0xd4) | `P.mul(V)` | V × P |
| `projTransform` (+0xe4) | P | |
| `viewWorldTransform` (+0xc4) | `V.mul(W)` | W × V |
| `worldTransform` (+0xa4) | W | |
| `viewTransform` (+0xb4) | `V.mul(W)` — the listing at `0x58cb81..0x58cbb9` is the same two operands as `viewWorldTransform` | W × V (sic) |

Note the association order for `transform`: first `T = V × P`, then `W × T`. This is not
the same float32 result as `(W × V) × P`.

Reproduced from f25 draw #1 (inputs: recorded `worldTransform`, the view matrix recorded
as the Particle draw's `viewWorldTransform`, recorded `projTransform`): `transform` row 0
= `-0.1992536 -0.04994737 -0.05440433 -0.05439345` and `viewWorldTransform` row 0 =
`-0.08253356 -0.01515137 -0.05439345 0`, both equal to the recording's printed digits
(inputs only had 7 digits, so this is agreement to print precision, not a bit test).

### 2.3 `osViewPosition`, `osLightPosition` — the "object space" positions

PROVEN from the listing `0x58cbc4..0x58cce0`:

```
if (this[+0x14c]):                                   // camera
    cam = translation( cameraNode.worldMatrix )      // 0x58f120 → 0x592740
    var[+0x114] = cam                                // vec3
    v = (cam.x, cam.y, cam.z, 1.0)                   // 0x5909f0, push 0x3f800000
    osViewPosition = W.transposed().0x592b50(v)      // 0x592610 then 0x592b50
if (this[+0x154]):                                   // current light
    L = translation( lightNode.worldMatrix )
    osLightPosition = W.transposed().0x592b50( (L.x, L.y, L.z, 1.0) )
```

`0x592610` is a plain transpose (`out[j][i] = in[i][j]`, PROVEN decompile).
`0x592b50(T, v)` returns `( dot4(col0(T), v), dot4(col1(T), v), dot4(col2(T), v),
dot4(col3(T), v) )` using the same `0x592920` column fetch and `0x592f00` dot. Composed:

```
os[i] = ((W[i][0]*v.x + W[i][1]*v.y) + W[i][2]*v.z) + W[i][3]*v.w        for i = 0..3
```

**This is W applied as a column-vector matrix, not the inverse of the world transform.**
It ignores the model's translation (W[i][3] = 0 for i < 3, so the `+ 0*1`) and it
multiplies by the model's scale instead of dividing. For the recorded model (scale 0.1,
rotation about X) a light at world (0,1000,0) becomes (0, −4.37e−6, −100), whereas a true
inverse would give 10000 units. The recording confirms the engine's arithmetic, not the
"correct" one:

| input | computed | recorded (f25) |
|---|---|---|
| light (0,1000,0) | (0, −4.371139e−6, −100, 1) | `osLightPosition [0 -0.000004371139 -100 1]` draw #1 |
| light (565.9474, 675.4631, −588.5012) | (56.59474, −58.85012, −67.54631, 1) | `[56.59475 -58.85012 -67.54632 1]` draw #2 |
| camera (45.1714, 45.1253, 66.0269) (from the view matrix) | (4.51714, 6.602685, −4.512531, 1) | `osViewPosition [4.51714 6.602685 -4.512531 1]` |

The fourth component is `dot4(row 3 of W, v)` = translation · v + 1; it was 1 in every
recorded draw because the model's translation is 0. A port must compute it, not write 1.

### 2.4 Light uniforms

`lightAmbient` (ambient pass only, `0x58d6dd..0x58d77a`), PROVEN:

```
c = (0,0,0,0)                                       // 0x568580
for light in this[+0x13c]: if light.0x5a3900():
    c += light[+0x14c]  (4 floats), each component: c[k] = c[k] + a[k]; if (1.0 < c[k]) c[k] = 1.0   // 0x58f260
c[k] = clamp(c[k], 0, 1.0)                          // 0x58f330 → 0x5457a0
lightAmbient := c
```

OBSERVED `lightAmbient = [1 1 1 1]` in every frame.

`FUN_0058ccf0(light)` (called in every light pass and the shadow pass), PROVEN from
`0x58cd00..0x58ce7b`:

```
lightDiffuse  (+0x1c4) = light[+0x15c]   (colour, 4 floats)
lightSpecular (+0x1d4) = light[+0x16c]
lightPosition (+0x184) = translation( lightNode.worldMatrix )        // vec3
if (dynamic_cast<PointLight>(light)):
    lightAttenuation (+0x1e4) = (0,0,0)
    lightRange       (+0x1f4) = light[+0x180]
    lightInvRange    (+0x204) = 1.0 / light[+0x180]
else if (dynamic_cast<DirectionalLight>(light)):
    lightDirection   (+0x174) = light.0x5b3010()
```

```
58cdf4: call ->5b2910            ; fld [light+0x180]
58cdf9: fdivr dword ptr [0x7b130c]   ; 1.0 / range   (0x7b130c = 1.0)
58cdff: fstp dword ptr [ebp-0x54]
```

Reproduced: `lightInvRange = 0.0002` ⇒ range 5000; `lightDiffuse [1 1 0.8 0]`,
`lightSpecular [1 1 1 1]`, `lightPosition [0 1000 0 1]` are the light's own values
passed through. SpotLight is not handled here (falls through both casts).

### 2.5 Material uniforms and textures — `FUN_0058ce90(material)`

PROVEN from the listing `0x58ceba..0x58d56f`. Order matters (it is the order of the
recorded `SetTexture` / `SetVertexShaderConstantF` calls):

1. Textures. For each of (sampler var, material layer index): (+0x44 `ambientMap`, 0),
   (+0x54 `diffuseMap`, 1), (+0x64 `specularMap`, 2), (+0x74 `normalMap`, 5),
   (+0x84 `reflectionMap`, 6): if the current shader declares the sampler
   (`var[+8] != 0`) and the material's layer SharedPtr is non-null (`0x568760`), bind
   `layer` through `0x58c940`.
   OBSERVED order in f25: stages 0, 1, 3, 2 = diffuse, specular, normal, reflection.
2. Texture-matrix rows (vec4 each): `ambientTexMatrixS` ← `0x566430`, `…T` ← `0x566460`,
   `diffuseTexMatrixS` ← `0x5664d0`, `…T` ← `0x566500`, `specularTexMatrixS` ←
   `0x566570`, `…T` ← `0x5665a0`, `bumpTexMatrixS` ← `0x566390`, `…T` ← `0x5663c0`.
   Ctor defaults are the globals 0x8a0448 / 0x8a045c; OBSERVED `[1 0 0 0]` / `[0 1 0 0]`.
3. `blendMatrix1` ← `material.0x566600(0)`, `blendMatrix2` ← `material.0x566600(1)`.
4. `materialAmbient` ← `0x5659b0`, `materialDiffuse` ← `0x565a20`, `materialSpecular` ←
   `0x565a90` (colours).
5. `shininess` ← `material[+0x300]` (`0x565ad0`: `fld dword ptr [eax + 0x300]`).
6. The material's custom variables (`0x566760..`, `0x58b5e0` / `0x58b890`) — NOT READ.

`attenuationMap1/2` are not bound here. OBSERVED: `SetTexture stage=4/5` is issued twice
right after each `SetVertexShader` of the Interaction shader, i.e. inside the
set-shader function `0x58c070` (NOT READ).

### 2.6 The 0xCCCCCCCC `shininess`

OBSERVED (f25 `wbtrace.log` lines 831 and 889; also f5, f33, g45): in each light pass

```
… setMaterial(default material): SetTexture 0,1,3,2 = the 1x1 *_Identity textures, tex matrices …
SetPixelShaderConstantF reg=3 count=1 : -431602080 ×4        ← shininess of the DEFAULT material
SetPixelShaderConstantF reg=0 … lightDiffuse, reg=1 lightSpecular, reg=13 lightPosition, reg=2 lightInvRange
… setMaterial(the surface's material): SetTexture 059metal/040metal/tegels_bump …
SetPixelShaderConstantF reg=3 count=1 : 5 5 5 5              ← overwritten before the draw
DrawIndexedPrimitive #1
```

Where: `0x58e250` calls `setMaterial(this+0x124)` before the scene traversal, and
`0x58ce90` step 5 uploads that material's `[+0x300]`.

Why: PROVEN — the Material constructor `0x565010` never writes +0x300. In the whole image
only two instructions store to `[reg + 0x300]`: the setter `0x565abd` and the copy
constructor `0x565883` (and the XML reader gets `&this[+0x300]` at `0x5673fb`, which
`0x569c70` leaves untouched when the element is absent). The scene's default material is
created by the MaterialManager (`0x5afdb0`: `operator new(0x3bc)` + ctor) and nobody sets
its shininess.

UNKNOWN: why the garbage is 0xCC (the stack fill) rather than the debug heap's fill. Not
needed for a port, because —

**Visibility: none in any recorded frame.** The uninitialised value is always replaced
by the surface material's own shininess before the draw call (every surface goes through
`setMaterial` in `0x5891f0`). It could only reach a draw for a surface with **no
material**, which then uses the default material. Next probe if that case matters: break
on `0x58d4d4` with `[ebp+8] == Renderer[+0x124]` and read `[eax+0x300]`.

### 2.7 Which shader files

Shader "programs" are registered by name in `0x61aa60..` (ShaderManager, "Loading NV30
shaders", directory `.\DX9Shaders`). PROVEN name → files from the pushes:
Ambient = Ambient.vsh + Ambient.psh; Shadow = Shadow.vsh + Shadow.psh (Transformed.vsh is
pushed next to it — role NOT READ); ShadowBuffer = ShadowBuffer.vsh + .psh; Interaction =
Interaction.vsh + Interaction.psh; Debug = Debug.vsh + Debug.psh; Overlay = Ortho.vsh +
Overlay.psh. The rest of the table (Blur, Subtract, Mosaic…, Interface, Color, TColor,
Font, Console, Particle) continues to `0x61c9bf`; OBSERVED pairs: Particle = Particle.vsh
+ Interface.psh, Copy = Ortho.vsh + Copy.psh, Subtract = Ortho.vsh + Subtract.psh,
Mosaic1 = Mosaic1.vsh + Overlay.psh, Mosaic = Mosaic.vsh + Overlay.psh, Blur = Blur.vsh +
Blur.psh. g45 also shows Particle2.vsh + Interface.psh for one particle system
(selection NOT READ).

| pass id | shader used | uniforms that reach it |
|---|---|---|
| 0 ambient | material's ambient shader (Ambient.vsh/psh compiled per material) | transform, ambientTexMatrixS/T, lightAmbient; ambientMap |
| 1 shadow | ShaderManager's "Shadow" | §6 |
| 2 light | material's interaction shader (Interaction.vsh/psh + macros) | transform, worldTransform, viewWorldTransform, osViewPosition, osLightPosition, lightPosition, bump/diffuse/specular TexMatrixS/T, lightDiffuse, lightSpecular, lightInvRange, shininess; diffuseMap, specularMap, reflectionMap, normalMap, attenuationMap1/2 |
| 4 particle | by material shader name | viewWorldTransform, projTransform; ambientMap |
| 5 overlay / post | the named pass's shader | worldTransform, materialAmbient; ambientMap |

---

## 3. Materials

Class `Noir3D::Material`, 0x3bc bytes, `N3D_Material.cpp`. Ctor `0x565010`, copy ctor
`0x565770`, serialise `0x566800`, deserialise `0x567270` ("Deserializing material ").

### 3.1 Layout

| offset | meaning | evidence |
|---|---|---|
| +0x24 | byte "uploaded" | `0x567fd0` sets 1 |
| +0x34 | std::string shader name | ctor pushes "blinn"; `0x58efc0` copies it |
| +0x300 | f32 shininess | `0x565ad0`; **not initialised by the ctor** |
| +0x304 + 8·n | SharedPtr<TextureLayer> for map n | `0x565b90`: `this + 0x304 + n*8` |
| +0x384 | int Transparent | deserialise `0x567b36` |
| +0x388 | int DepthBufferMode | ctor 0 |
| +0x38c | int BlendMode | ctor 0 |
| +0x390 | int CullMode | ctor 1 |
| +0x3a4 | SharedPtr ambient shader | `0x567e50` |
| +0x3ac | SharedPtr interaction shader | `0x567ef0` |

Map index n (PROVEN from the identity-texture table §3.4 and the bindings §2.5):
0 Ambient, 1 Diffuse, 2 Specular, 3 not seen (HYPOTHESIS Displacement), 4 Opacity,
5 Normal, 6 Reflection, 7 Refraction.

Ctor defaults (PROVEN, pushes at `0x565062..0x565203`): shader "blinn"; one colour
(0.2,0.2,0.2,0.2) (0x3e4ccccd ×4) and two colours (1,1,1,1) — in ctor order ambient,
diffuse, specular (matches the XML of every shipped material); eight texture-matrix rows
alternating the globals 0x8a0448, 0x8a045c; +0x384 = 0, +0x388 = 0, +0x38c = 0,
+0x390 = 1; then five TextureLayers are created, named "Ambient", "Diffuse", "Specular",
"Reflection", "Normal" (`0x565278..0x565663`).

### 3.2 XML → fields (deserialise `0x567270`)

Element/attribute names read, in order (PROVEN from the string pushes): `Shader`,
`AmbientColor`, `DiffuseColor`, `SpecularColor`, `Shininess`, `AmbientMap`, `DiffuseMap`,
`SpecularMap`, `OpacityMap`, `NormalMap`, `ReflectionMap`, `RefractionMap`,
`DisplacementMap`, `BumpTexMatrixS/T`, `AmbientTexMatrixS/T`, `DiffuseTexMatrixS/T`,
`SpecularTexMatrixS/T`, `Transparent`, `DepthBufferMode`, `BlendMode`, `CullMode`.

PROVEN enum mapping (`0x567b4b..0x567da5`), then the render state it produces through
§1.6:

| attribute | value → field | effect in pass 0 and 2 |
|---|---|---|
| `DepthBufferMode` | "Off" → 2, "ReadOnly" → 1, "On" → 0, anything else → 0 | 0: Z test + write; 1: test only; 2: neither |
| `BlendMode` | "Replace" → 0, "Add" → 1, "Mul" → 2, else → 0 | 0: blend off, ONE/ZERO; 1: blend on, ONE/ONE; 2: left as the pass set it |
| `CullMode` | "ACW" → 0, "CW" → 1, "None" → 2, else → 1 | 0 → D3DCULL_CW (2); 1 → D3DCULL_CCW (3); 2 → D3DCULL_NONE (1) |
| `Transparent` | stored at +0x384 | non-zero: skipped in the ambient pass and the shadow pass, ZWRITE off before `setMaterial` |
| `Shader` | +0x34 | only used as a pass/shader **name** for pass ids 3, 4, 5 (overlays, particles); in passes 0–2 the shader is the material's compiled ambient/interaction shader regardless |

Shipped values (grep over `materials/*.xml` and `scenes/*.xml`): `Shader="blinn"` ×15,
`Transparent="false"` ×15, `DepthBufferMode="On"` ×11, `BlendMode="Replace"` ×11,
`CullMode="CW"` ×9, `CullMode="None"` ×2. Reproduced: `CullMode="CW"` → recorded
`CULLMODE=3`.

`Shininess` is an **element** (`<Shininess>5</Shininess>`), read by `0x569c70` into
+0x300; reproduced `shininess = [5 5 5 5]`.

Texture layers: each `<XxxMap Name="…">` holds `<Texture Name=… Levels=… Usage=…
Width=… Height=…/>`, `<MagFilter>`, `<MinFilter>`, `<MipmapFilter>`, `<AddressMode_U/V/W>`
(shipped values: `linear` and `wrap` throughout the file read, materials/Green.xml).
The TextureLayer parser and the sampler-state setter (`N3D_TextureLayer.cpp`,
`0x58c940` → context) were **NOT READ**. OBSERVED only: material layers arrive as
`ADDRESSU=1 ADDRESSV=1` (WRAP) `MAGFILTER=2 MINFILTER=2 MIPFILTER=2` (LINEAR); the
attenuation maps as `ADDRESSU=3 ADDRESSV=3` (CLAMP), linear; post-process render targets
show `MINFILTER=1` in f33 draws #5/#6.

Shipped materials name their ambient map texture literally `OpacityMap_Identity`
(materials/Green.xml: `<AmbientMap Name="Ambient"><Texture Name="OpacityMap_Identity" …`).
That is the 1×1 **black** texture (§3.4), which is what the recorded Ambient draw binds
(f25 draw #0: `ambientMap@s0 OpacityMap_Identity`). So the ambient pass of those
materials samples black. (g45 shows `NormalMap_Identity` on the same sampler for another
material — presumably that file names it so; not checked.)

### 3.3 Shader macros

Three builders in the ShaderManager, each compiling the generic source with
`#define NAME 1` pairs added through `0x614090`:

- `0x61ce20` "Building ambient shader for material: " — `ENABLE_SKINNING` if
  `material.0x566320()`.
- `0x61cfe0` "Building shadow shader for material: " — `ENABLE_SKINNING` likewise.
- `0x61d1a0` (interaction; no log string) — PROVEN from the call/test pairs
  `0x61d237..0x61d528`:

| macro | defined when |
|---|---|
| `ENABLE_SKINNING` | `material.0x566320()` true (NOT READ what it tests) |
| `ENABLE_AMBIENTMAP` | `material[+0x304]` (layer 0, via `0x565cd0`) is a non-null pointer |
| `ENABLE_DIFFUSEMAP` | `material[+0x30c]` (layer 1, `0x565d70`) non-null |
| `ENABLE_SPECULARMAP` | `material[+0x314]` (layer 2, `0x565e10`) non-null |
| `ENABLE_NORMALMAP` | `material[+0x32c]` (layer 5, `0x565ff0`) non-null |

The test is `0x568760`: `*(ptr + 4) != 0` on the SharedPtr the getter returns. Whether
the getters return the layer or the layer's texture (they do `0x568400` on the layer slot
and then something at the *next* slot's address) was not fully read — HYPOTHESIS: "the
layer has a texture". Since the ctor always creates layers 0, 1, 2, 5 and 6 and shipped
XML gives each a texture (identity ones where nothing else is wanted), all four map
macros are expected to be defined for every shipped material. OBSERVED support: the
recorded Interaction shader declares diffuseMap, specularMap, normalMap and
reflectionMap samplers. The per-material bytecode is in `oracle/out/*/shaders/`; diffing
two materials' Interaction bytecode would settle it.

### 3.4 The 1×1 identity textures

Created by `FUN_00573050` (TextureManager), PROVEN from the pushes: each is
`0x573d70(name, colour)` (a `SolidTextureGenerator`, §4.3) stored at
`TextureManager + 0x28 + 8·mapNr` (the accessor asserts `m_identityMap[mapNr]`,
`0x57357f`):

| name | slot (mapNr) | colour argument | colour |
|---|---|---|---|
| AmbientMap_Identity | +0x28 (0) | global 0x8a3a58 | (255,255,255,255) |
| DiffuseMap_Identity | +0x30 (1) | 0x8a3a58 | white |
| SpecularMap_Identity | +0x38 (2) | 0x8a3a58 | white |
| NormalMap_Identity | +0x50 (5) | built in place: `push 0; push 0xff; push 0x7f; push 0x7f; call 0x575520` | (r,g,b,a) = (0x7f, 0x7f, 0xff, 0) |
| OpacityMap_Identity | +0x48 (4) | global 0x8a3a68 | (0,0,0,255) |
| ReflectionMap_Identity | +0x58 (6) | 0x8a3a58 | white |
| RefractionMap_Identity | +0x60 (7) | 0x8a3a68 | (0,0,0,255) |

The two globals are built by static initialisers: `0x76b040` pushes 0xff,0xff,0xff,0xff
into 0x8a3a58; `0x76b070` pushes 0xff,0,0,0 (so the last-pushed = first argument is 0)
into 0x8a3a68. The argument order of `0x575520` is taken as (r,g,b,a) from the
NormalMap case and its dump.

Checked against the dumps in `f25/textures` (format 21, bytes B G R A):
`AmbientMap_Identity` = `ff ff ff 00`, `DiffuseMap_Identity` = `ff ff ff 00`,
`SpecularMap_Identity` = `ff ff ff 00`, `ReflectionMap_Identity` = `ff ff ff 00`,
`NormalMap_Identity` = `ff 7f 7f 00` (B=ff G=7f R=7f ✓), `OpacityMap_Identity` =
`00 00 00 00`. RGB agrees for all six. **The alpha byte is 00 in every dump**, including
the white ones whose colour argument has alpha 255 — UNKNOWN whether the generator writes
0 or the dumper does not capture the fourth byte (the attenuation maps, written as
(b,b,b,b), also dump with 00 there, which points at the dumper). Next probe: dump a
texture known to have alpha (e.g. `.\misc\wunderbar.png`) and look at byte 3.

---

## 4. Generated textures

Created by `FUN_00572a40` (attenuation maps) and `FUN_00572e00` (normalizer).

### 4.1 `AttenuationMapGenerator::generate` — `FUN_00574740`

Object: `{vtable 0x7b33fc, +4 int mode}`; `AttenuationMap1` uses mode 0 (`0x572bac:
push 0`), `AttenuationMap2` mode 1 (`0x572d60: push 1`). Both 256×256
(`push 0x100; push 0x100`), recorded as format 22 (X8R8G8B8), 9 mip levels.

PROVEN from the full listing. K = −2.0 (`0x7b3458`), 0.5 = `0x7b17ac`, 1.0 = `0x7b130c`,
255.0 = `0x7b3454`:

```
halfY = f32( (f32)dimA * 0.5 )          ; 0x56bb90 — the outer loop bound
halfX = f32( (f32)dimB * 0.5 )          ; 0x56bb70 — the inner loop bound
invY  = f32( 1.0 / halfY )
invX  = f32( 1.0 / halfX )
for y in 0 .. dimA-1:                   ; cursor set by 0x573f20(0, y)
    a = f32( f32(y - halfY) * invY )
    for x in 0 .. dimB-1:
        b = f32( f32(x - halfX) * invX )
        if mode == 0:  e = exp( f32( f32( f32(b*b) + f32(a*a) ) * K ) )
        else:          e = exp( f32( f32(K * b) * b ) )
        e = f32(e)
        v = clamp(e, 0, 1.0)            ; 0x5457a0
        byte = ftol( f32(v * 255.0) )   ; truncation
        write pixel (byte, byte, byte, byte) and advance      ; 0x575520, 0x573f40
```

```
5748bc: fild dword ptr [ebp-0x98]      ; y
5748c2: fsub dword ptr [ebp-0x88]      ; − halfY
5748ce: fmul dword ptr [ebp-0x8c]      ; × invY
…
574944: fld  [ebp-0xa8]  57494a: fmul [ebp-0xa8]      ; b*b
574950: fld  [ebp-0x9c]  574956: fmul [ebp-0x9c]       ; a*a
57495c: faddp st(1), st                                ; b*b + a*a
57495e: fmul dword ptr [0x7b3458]                      ; × −2.0
574968: call ->574af0                                  ; (float) CRT 0x6c6530( (double)arg )
…
574978: fld dword ptr [0x7b3458]   57497e: fmul [ebp-0xa8]   574984: fmul [ebp-0xa8]   ; mode 1: (K*b)*b
…
5749b8: fmul dword ptr [0x7b3454]  ; × 255.0
5749be: call ->6bfc9c              ; ftol
```

`0x6c6530` is the CRT transcendental reached through `__ctrandisp1`; it is identified as
**exp** by the result, not by name: with `Math.exp` the formula reproduces all 65536
pixels of both dumps exactly. Truncation (not rounding) is likewise confirmed: rounding
mismatches 32747 pixels of map 1.

Which loop is x: map 2 depends only on the inner variable, and the dump varies along a
row (`px(0,0)=34, px(128,0)=255, px(0,128)=34`), so inner = x (column), outer = y.

Byte layout as dumped (X8R8G8B8, B G R X, top row first): B = G = R = byte, X = 00 (see
the alpha caveat in §3.4). Spot values: map 1 `(0,0) = 4`, `(128,0) = 34`,
`(128,128) = 255`, `(200,100) = 123`; map 2 `(0,0) = 34`, `(128,y) = 255`,
`(200,100) = 135`.

Only mip level 0 was checked. How levels 1..8 are produced (D3DX filter, engine box
filter?) is UNKNOWN — the dumps `wbtex_<ptr>_0_1.bin … _0_8.bin` are available for it.
The generator also saves `attenuation.png` / `attenuation2.png` through the image writer
(`0x574a34`, `0x574a78`); irrelevant to rendering.

### 4.2 `NormalizerGenerator` — `0x574b80` (vtable 0x7b3488 slot +0xc)

NOT READ. Known from `0x572e00`: texture "Normalizer", size argument 0x100, a cube
texture path (`0x571e40`, `0x56e490(…, 0x100, 4)`). Sampler `normalizer` (+0x04) is not
declared by any shader in the four recordings, so no recorded draw uses it.

### 4.3 `SolidTextureGenerator` — `0x5711b0` (vtable 0x7b3644 slot +0x10)

NOT READ beyond its use: `0x573d70(name, colour)` produces a 1×1 texture filled with the
colour (§3.4, RGB verified against six dumps).

---

## 5. Mesh preparation and upload

### 5.1 Class and stream layout

The mesh class drawn by models is `Noir3D::TriangleList` (vtable 0x7b2968), derived from
`Noir3D::Surface` (vtable 0x7b26fc). Members (assert names + `0x54edf0`, the "allocate
streams by flag mask" function):

| offset | stream | flag bit in `0x54edf0` |
|---|---|---|
| +0x2c | indices (u16) | 0x01 |
| +0x34 | texIndices (u16, optional second index list) | |
| +0x44 | positions (3 f32) | 0x02 |
| +0x4c | normals (3 f32) | 0x04 |
| +0x54 | tangents (3 f32) | 0x08 |
| +0x5c | third vec3 stream (HYPOTHESIS binormals) | 0x10 |
| +0x64 | colours | 0x20 |
| +0x6c + 8·k | texCoords layer k (2 f32), k = 0..7 | 0x80 |
| +0xac + 8·k, +0xec + 8·k | two more 8-layer families | 0x400, 0x800 |
| +0x12c | vertex count | loop bounds below |
| +0x134 | index count | `0x5520d0` uses `[+0x134] / 3` |
| +0x138 | triangle count | loop bound in `0x5522d0` |
| +0x13c | bounding box: min (3 f32) at +0, max at +0xc | `0x554600`, `0x554610`, `0x554630` |

TriangleList virtuals (slots that differ from Surface):

| slot | function | what |
|---|---|---|
| +0x18 | `0x5520d0` | compute normals (per-triangle cross products accumulated, then normalised) — NOT READ in detail; the shipped files carry normals so it does not run |
| +0x1c | `0x5522d0` | **compute tangents** (§5.4) |
| +0x20 | `0x5528d0` | texcoords from normals: `u = 0.5*n.x + 0.5`, `v = 0.5*n.y + 0.5` (decompile only) |
| +0x24 | `0x552990` | **cylindrical texcoords** (§5.3) |
| +0x28 | `0x552ea0` | shadow-silhouette extraction (§6) |
| +0x2c | `0x552050` | **prepare** (§5.2) |

### 5.2 `prepare` — `FUN_00552050`

PROVEN (decompile; plain call sequence):

```
0x550a10()        // bounding box: for each position, 0x6114a0(box, p)  (per-component min/max)
0x550ac0()        // second bound (0x554170; strings "BoundSphere") — NOT READ
if (!hasNormals   (0x550180))  this->vt[0x18]()                 // compute normals
if (!hasTexCoords (0x5504d0(0))) this->vt[0x24](0, 1.0f, 1.0f)  // cylindrical, layer 0, scaleU = scaleV = 1.0 (0x3f800000 twice)
if (!hasTangents  (0x550320))  this->vt[0x1c]()                 // compute tangents
```

Order is load-bearing: UVs first, tangents from those UVs.
The caller of `prepare` (it is only reachable through the vtable) was NOT FOUND.

### 5.3 Cylindrical texture coordinates — `FUN_00552990(layer, scaleU, scaleV)`

PROVEN, full listing read. `width = box.max.x − box.min.x`
(`0x554630`: `fld [eax+0xc]; fsub [ecx]`); asserts `width > 0.0f`. `TWO_PI` is the
runtime global `0x8a287c`, written by the static initialiser `0x767850`:

```
767853: fld  dword ptr [0x7b1554]     ; 2.0
767859: fmul dword ptr [0x7b2544]     ; 3.1415927410125732 (0x40490fdb)
76785f: fstp dword ptr [0x8a287c]     ; = f32(2.0 * 3.1415927f) = 6.2831854820251465
```

Per vertex i (loop `0x552a54..0x552acd`, bound `[this+0x12c]`):

```
552a7d: fld  dword ptr [ebp-0x40]     ; p.x
552a80: fsub dword ptr [ebp-0xc]      ; − box.min.x
552a83: fmul dword ptr [ebp+0xc]      ; × scaleU
552a86: fdiv dword ptr [ebp-0x18]     ; ÷ width
552a89: fstp dword ptr [ebp-0x34]     ; u
552a8c: mov  ecx, [ebp-0x38]  push ecx        ; p.z   (second argument)
552a90: mov  edx, [ebp-0x3c]  push edx        ; p.y   (first argument)
552a94: call ->5545b0                          ; atan2 wrapper
552a9c: fstp dword ptr [ebp-0x30]
552a9f: fld  dword ptr [ebp+0x10]     ; scaleV
552aa2: fmul dword ptr [ebp-0x30]     ; × angle
552aa5: fdiv dword ptr [0x8a287c]     ; ÷ TWO_PI
552aab: fstp dword ptr [ebp-0x2c]     ; v
```

```
u = f32( f32( f32(p.x − min.x) * scaleU ) / width )
a = f32( atan2( (double)p.y, (double)p.z ) )          // 0x5545d0: pushes arg2 then arg1 as doubles, calls CRT 0x6c5a60
v = f32( f32( scaleV * a ) / TWO_PI )
texCoords[layer][i] = (u, v)
```

The CRT routine `0x6c5a60` (dispatches through `__ctrandisp2`) is identified as
`atan2(y, x)` by the result, with first argument = p.y, second = p.z.

**Verified:** recomputed for all 10082 vertices of Hedra01 from the positions in
`f25/draws/wbdraw_000_s0.bin` (which are byte-equal to the .surf positions), with
`min.x = −272.16766357421875`, `width = 544.3353271484375`, `scaleU = scaleV = 1`,
`Math.atan2` in double then `Math.fround`: **u bit-equal for 10082/10082, v bit-equal
for 10082/10082.** This replaces the OBSERVED fit in NOTES.md (`u = 0.5 + x/(maxX−minX)`
is the same thing only because the mesh is symmetric in x; the arithmetic is
`(x − minX)/width`).

The bounding box is the per-component min/max of the positions (`0x6114a0`, decompile
only: `box[3+k] = 0x547160(p[k], box[3+k])`, `box[k] = 0x547190(p[k], box[k])`); its
initial value was NOT READ. The check above used a plain min/max over the positions and
matched.

### 5.4 Tangents — `FUN_005522d0`

PROVEN, full listing read (`0x5522d0..0x5528c3`). Asserts in order: `positions`,
`normals`, `tangents`, `texCoords` (N3D_Surface.cpp lines 0x61f–0x625). `EPS` below is
`0x7b1b70` = 0.0.

Helpers, all PROVEN from their listings:

- `cross(a, b)` `0x53d220` (`this` = a): `( a.y*b.z − a.z*b.y , a.z*b.x − a.x*b.z ,
  a.x*b.y − a.y*b.x )`, each product a float32, then the difference a float32:
  ```
  53d265: fld [edx+4]  53d268: fmul [eax+8]     ; a.y*b.z
  53d271: fld [ecx+8]  53d274: fmul [edx+4]     ; a.z*b.y
  53d277: fsubp st(1), st                        ; a.y*b.z − a.z*b.y   → x
  ```
- `normalize(v)` `0x53d030`: `len = f32(sqrt( ((v.x*v.x + v.y*v.y) + v.z*v.z) ))`
  (`0x53d0b0`, sum rounded to f32 before the double sqrt `0x53c820`); if `len > 0.0`:
  `inv = f32(1.0 / len)` (`fld [1.0]; fdiv [len]`), `v.k = f32(inv * v.k)`; else unchanged.
- `add(v, w)` `0x53d180`: `v.k = f32(v.k + w.k)`.
- `fabs` `0x55dbb0` / `0x554570` (two implementations, same result).

```
memset(tangents, 0, vertexCount * 12)
idx  = indices                                     // u16 triples
tidx = (texIndices present and non-empty) ? texIndices : indices
for t in 0 .. triangleCount-1:                     // bound [this+0x138]
    i0,i1,i2 = idx [3t], idx [3t+1], idx [3t+2]
    t0,t1,t2 = tidx[3t], tidx[3t+1], tidx[3t+2]
    du1 = f32(uv[t1].u − uv[t0].u);  dv1 = f32(uv[t1].v − uv[t0].v)
    du2 = f32(uv[t2].u − uv[t0].u);  dv2 = f32(uv[t2].v − uv[t0].v)
    for k in x, y, z:
        e1 = ( f32(P[i1].k − P[i0].k), du1, dv1 )
        e2 = ( f32(P[i2].k − P[i0].k), du2, dv2 )
        c  = cross(e1, e2)
        T.k = (fabs(c.x) > EPS) ? f32( −c.y / c.x ) : 0.0
        // also computed and discarded: (fabs(c.x) > EPS) ? −c.z / c.x : 0.0   (the bitangent component)
    T = normalize( (T.x, T.y, T.z) )               // per-triangle tangent, unit length
    tangents[i0] += T;  tangents[i1] += T;  tangents[i2] += T      // position indices, in this order
for i in 0 .. vertexCount-1:
    tangents[i] = normalize(tangents[i])
```

Quoted evidence for the operand orders:

```
55255c: fld  dword ptr [edx + eax]     ; P[i1].x
55255f: fsub dword ptr [esi + ecx]     ; − P[i0].x
552571: fld  dword ptr [ecx + 8*eax]   ; uv[t1].u
552574: fsub dword ptr [esi + 8*edx]   ; − uv[t0].u
5525e6: lea  ecx, [ebp-0x1c]           ; this = e1
5525db: lea  eax, [ebp-0x40] / push    ; arg  = e2
5525e9: call ->53d220                  ; cross(e1, e2)
552610: call ->55dbb0                  ; fabs(c.x)
552618: fcomp dword ptr [0x7b1b70]     ; vs 0.0
552620: test ah, 0x41 / jne → 0        ; taken when fabs(c.x) <= 0
552625: fld  dword ptr [ebp-0x80]      ; c.y
552628: fchs
55262a: fdiv dword ptr [ebp-0x68]      ; (−c.y) / c.x
552811..552829: push T.z ([ebp-0x8c]); push T.y ([ebp-0x90]); push T.x ([ebp-0x78]); call ->53cfb0
552837: call ->53d030                  ; normalize(T)
552843..552873: add into tangents[i0], [i1], [i2]   (indices [ebp-0x6c], [ebp-0x64], [ebp-0x88])
5528a4: cmp edx, [ecx + 0x12c] … call ->53d030      ; final per-vertex normalize
```

Answers to the brief: accumulation is **per triangle, unweighted** (each triangle
contributes a unit vector to its three vertices); the result is **normalised** per
vertex; there is **no orthogonalisation** against the normal and no handedness/bitangent
output. The normals are fetched and asserted but not used.

**Verified:** the algorithm above, run over Hedra01 (positions and UVs from the dumped
vertex buffer, indices from the dumped index buffer = the .surf index list) with
`Math.fround` after every operation, reproduces **all 30246 tangent floats of
`wbdraw_000_s0.bin` bit-for-bit** (0 mismatches). Feeding it the UVs recomputed by §5.3
instead of the dumped ones gives the same 0 mismatches. Keeping the cross products in
double precision gives 19597 mismatches (max error 2.7e−6), so the per-operation float32
rounding is part of the specification. Spot values: vertex 0 tangent
`(1, 4.943714e−8, −5.941964e−9)`, uv `(0.5, 0.25)`; vertex 1 tangent
`(0.87003338, −0.45657441, 0.18596169)`, uv `(0.54763085, 0.30806985)`.

### 5.5 Vertex layout and upload

OBSERVED (f25 `frame.json` declarations and the call stream), mechanism NOT READ:

- Models: declaration `0F302DF8` = stream 0: POSITION float3 @0, NORMAL float3 @12,
  TANGENT float3 @24, TEXCOORD0 float2 @36; `SetStreamSource stream=0 … stride=44`.
  Positions and normals in the buffer are byte-equal to the .surf streams (NOTES.md);
  tangents and UVs are §5.4 / §5.3. One shared static vertex buffer and index buffer
  hold several meshes (`offset=771328`, `startIndex=74148`).
- The other streams visible in a model draw (`stream=2 … stride=16`, and `stream=1
  stride=24` in the dump list) are left over from other declarations: the model
  declaration references stream 0 only.
- Other declarations seen: POSITION float3 + TEXCOORD0 float2 (stride 20, overlays);
  stream 1 POSITION float3 + COLOR D3DCOLOR @12 (+ TEXCOORD0 float2 @16 → stride 24);
  the particle declaration `0F303E68` = stream 0 TEXCOORD0 float2, stream 1 POSITION
  float3 @0, COLOR @12, PSIZE-like float1 usage 1 @16 (BLENDWEIGHT) and usage 2 @20
  (BLENDINDICES) → stride 24.

The DX9 context's `vt[0x28]` (`0x649640`, "bind/upload surface"), the GeometryManager
(`N3D_GeometryManager.cpp`), `surface.0x54ed50()` (which declaration a surface gets) and
the interleaving code were **NOT READ**.

---

## 6. Shadow volumes (partial)

Reached only when `Renderer[+0x11a]` is set, which in this demo is one effect (§1.1).

**`FUN_0058de70(light)` — stencil shadow pass** (pass id 1). PROVEN from the listing:

1. `this[+0x134] = 1`; `light.0x5b1c30()` (HYPOTHESIS: update the light's shadow
   volumes; calls `0x636470`).
2. Lazily creates a RenderPass named **"StencilShadow"** with shader "Shadow"
   (Shadow.vsh/psh) and these fields (`0x58dfd0..0x58e14c`): colourwrite +0x48 = a
   register value (NOT READ which; HYPOTHESIS 0), scissor 0, z = 1, zwrite = 0,
   cull = 2 [NONE], blend = 1, src = 9, dst = 9, twosided +0x66 = 1, stencilfunc = 1,
   +0x65 = 1, front ops: FAIL +0x6c = 0x20 [KEEP], ZFAIL +0x70 = 4 [INCR], PASS +0x74 =
   0x20 [KEEP]; mask +0x88 = 0, writemask +0x8c = 0xff; CCW ops: FAIL +0x78 = 0x20,
   ZFAIL +0x7c = 1 [DECR], PASS +0x80 = 0x20.
   So the technique actually wired up is **z-fail** (Carmack's reverse) with two-sided
   stencil: front faces INCR on depth fail, back faces DECR on depth fail. The default
   passes "StencilShadowZPass" / "StencilShadowZFail" of §1.4 exist by name but this
   function does not use them.
3. Applies the pass, sets a float uniform through `0x58f690` (HYPOTHESIS
   `extrusionFactor`; its offset was not captured), `0x58ccf0(light)`,
   `ctx->vt[0x154](this[+0x17c])` (shadow vertex declaration, created at "Creating
   shadow vertex declaration" `0x588cdf`).
4. Iterates a list (`0x58f1b0 / 0x58f1d0 / 0x58f1f0` — HYPOTHESIS the light's
   interactions, built by "Finding interactions for light: " `0x5b1cdb`): for each,
   `setWorld(node world matrix)`, `updateTransforms()`, `0x589050(volume)`.

**`0x589050(volume)`** draws three parts through `0x589ab0`, each optional (pointer
tests), with the error strings "Failed to render shadow volume sides" (`0x58ea60`),
"… light cap" (`0x58eaa0`), "… dark cap" (`0x58ea80`) — sides, front cap and extruded
back cap, as z-fail requires.

**Geometry — `TriangleList::vt[0x28]` = `FUN_00552ea0(out, lightPos)`** (decompile only,
NOT listing-verified): per triangle, stores a 13-byte record `{ byte facing, vec3 … }`
where `facing = (0x554800(…) > 0.0)` evaluated with the light position against the
triangle (HYPOTHESIS plane distance / dot with the face normal); then walks an edge list
(`0x555700..`), and for each edge with two adjacent triangles (`second != −1`) whose
facing flags differ (`0x554780`) emits the edge — reversed (`0x5546f0`) when the first
triangle faces away. This is the classic silhouette extraction; `Noir3D::ShadowVolume`
(vtable 0x7bd5ec, `N3D_ShadowVolume.cpp`, code near 0x636000) builds the buffers and was
NOT READ. `CastShadow` is parsed by the Model (`0x5af297`).

**Established by the effects-a implementer (2026-11-28), against g128 (Squidy, show 128.0):**

- `extrusionFactor` = `Renderer+0x168`, written once by the ctor: `588120: mov dword ptr
  [ecx + 0x168], 0x51ba43b7` (= 99999997952.0); uploaded at `58e1a0..58e1b5` through
  `0x58f690`. PROVEN; recorded `extrusionFactor@c5` = [99999998000 ×4].
- Colour write of "StencilShadow": `58deaa: mov [ebp-0x14], 0xffffffff` → `58dfd0: mov
  [eax+0x48], edx`. PROVEN; so the pass writes colour.
- **Nobody enables STENCILENABLE.** The whole g128 op stream has one write of state 52,
  the initial 0. So in the original the volume is drawn additively (ONE/ONE) into the colour
  buffer with stencil OFF, and the following light pass is not masked. OBSERVED.
- Draw path: `0x589050` tests three sub-surfaces (sides `0x58ea60`, light cap `0x58eaa0`,
  dark cap `0x58ea80`); `0x589ab0` draws one only if its count (`vt+0x24`) is non-zero, doing
  `updateTransforms` then `0x5895e0`. g128 has ONE shadow draw (3364 tris) and three
  updateTransforms uploads: the caps are empty. OBSERVED.
- Volume geometry (g128 draw #2, declaration `{stream 2, FLOAT4, POSITION}`): 2N vertices,
  (p, 1) for every mesh vertex then (p, 0); per silhouette edge (a, b) the triangles
  (a, b, b+N), (a, b+N, a+N). OBSERVED; the builder in N3D_ShadowVolume.cpp not read.
- Edge list `FUN_00552ae0` (decompile): a hash table with bucket count = index count
  (+0x134), hash `FUN_005567c0` = min(a,b)·max(a,b)·4 (`5567f0`/`556830`) mod buckets,
  equality `556870` = same unordered pair; a new edge {a, b, tri1 = t, tri2 = −1
  (`554650`)} is appended to its bucket (`5588e0` before end()), a repeat sets tri2 = t;
  the edge array is the table walked bucket by bucket. Face normals `FUN_00552d20` =
  normalize(cross(p1 − p0, p2 − p0)). Silhouette `FUN_00552ea0`: back[t] =
  `0.0 (0x7b1b70) < dot(n_t, p0_t − L)`; an edge with tri2 ≠ −1 and differing flags is
  emitted as (a, b) when back[tri1], else reversed (`5546f0`).
- **The light position L is `osLightPosition.xyz`** (rows of W dotted with (light, 1), §2.3),
  not the inverse-transformed light: probe (scratch, Hedra02.surf + recorded W and light)
  — with osLightPosition, all 1682 silhouette edges match draw #2's index list IN ORDER;
  with the true inverse, 4 of 1670. OBSERVED (the computation in `0x5b1c30 → 0x636470`
  was not read).
- Implemented in `web/js/engine/shadows.js`; g128 passes port-vs-oracle in full.

The alternative technique (`+0x130 == 1`, `0x58d800`): renders the scene six times with
pass id 3 into a cube map with a 90° projection (`0x592240(π·0.5, π·0.5, 1.0, 5000.0)` —
constants `0x7b3d84` = 3.1415927, `0x7b17ac` = 0.5, immediates 0x3f800000, 0x459c4000),
then `0x58dd70` does the light pass with the named "Interaction" pass. Never selected by
this demo (`0x588920(0)` at start-up). Not specified further.

---

## 7. UNKNOWN / NOT READ

Things a port needs and this spec does not establish:

1. **Sampler state** (filters, address modes): TextureLayer parsing and `0x58c940` not
   read; only recorded values are known (§3.2).
2. **Set-shader `0x58c070`**: where `attenuationMap1/2` (and `normalizer`, `shadowMap`)
   get bound; how lazily compiled shaders are created.
3. **Uniform widening** (`0x58f4b0`, `0x58f520`, `0x58f590`, `0x58f690` → context
   `0x64b740`/`0x64b910`…): float → 4 floats and vec3 → w=1 are OBSERVED only.
4. **Camera**: `0x58bbd0` (how view and projection matrices are produced from the camera
   node) not read. The recorded `projTransform` is `[2.414213 0 0 0][0 3.296558 0 0]
   [0 0 1.0002 1][0 0 -1.0002 0]`.
5. **`viewTransform`** is uploaded as W × V, identical to `viewWorldTransform` (§2.2).
   Read from the listing twice; no recorded shader declares `viewTransform`, so there is
   no recording to cross-check.
6. **Stencil enable**: who calls ctx slot 0xdc with 1; the shadow-volume draw path
   `0x589ab0`; ShadowVolume construction; the `extrusionFactor` value; the sign
   convention of the facing test in `0x552ea0`. No recording contains a shadow draw — a
   recording of the effect at `0x5322b0` is the next probe.
7. **Why shininess garbage is 0xCC** (§2.6). Not port-relevant.
8. **Alpha byte of generated textures** (§3.4, §4.1): dumps show 00.
9. **Mip levels** of the attenuation maps (levels 1..8 not checked, generator of the
   chain not read).
10. **NormalizerGenerator**, **SolidTextureGenerator** bodies (§4.2, §4.3).
11. **Mesh upload**: `0x649640`, GeometryManager, declaration choice, buffer packing
    (§5.5). The caller of `prepare` (`0x552050`).
12. **Bounding box initial value** and the second bound `0x550ac0` (§5.3).
13. **ZFUNC = LESSEQUAL (4) and BLENDOP = 1**: OBSERVED in every draw, no writer found
    in the pass code.
14. **RenderPass +0x58 / +0x66 non-zero** is OBSERVED + "ctor does not write them";
    the heap-fill explanation is a HYPOTHESIS (§1.4).
15. **Interaction default pass**: the three colours set with `0x568600`, and whether the
    Overlay-family passes start from a copy of "Overlay" (§1.4).
16. **`0x58f140`** argument in the ambient pass (which named pass); OBSERVED = "Ambient".
17. **`ENABLE_SKINNING` condition** `0x566320`; whether the map macros test the layer or
    its texture (§3.3).
18. **Transparent** comparison `0x6bfe50`; the "Transparency" pass (+0x1b0) is created
    but no use of it was found in the functions read.
19. **Material custom variables** (`0x58b5e0`, `0x58b890`) and `blendMatrix1/2`.
20. **Frame begin/end** context slots (0xa4, 0xac, 0x13c–0x160): order known, bodies
    not read (§1.2).
21. **`0x5520d0` compute normals** and **`0x5528d0`** read from the decompile only.
22. **Sub-surface draw path** `0x5895e0` read for call order only.
