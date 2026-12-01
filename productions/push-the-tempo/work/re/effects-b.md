# Effects B: EnormBot, IetsMinderBot, Spikes, Greeble

This is a port-ready reading of four effect classes from `ptt.unpacked.exe` (UPX-unpacked
`Push the tempo.exe`, base 0x400000). The companion file `effects-a.md` covers
PercussionFlits, Smerlap, Bloem and Outtro.

**Evidence status.** Everything below comes from reading the disassembly (authority level 3
in AGENTS.md). Every claim cites the VA that backs it. Nothing here is a `PROVEN` evidence
record yet. Before shipping, the float constants, member layouts and formulas need an
extractor and an evidence record ("facts belong to extractors"). Gaps are marked
**UNKNOWN** or **HYPOTHESIS**.

Tools used: `re.py fn/c/f32/xref`, plus a scratch lister that also resolves strings below
0x7ac000, `dword ptr [abs]` floats and immediate float pushes. Float constants were read
with `re.py f32`. Exact bit patterns for the constants used: see §0.4.

---

## 0. Shared facts (used by all four)

### 0.1 Trig wrappers: the sandbox symbols had sin and cos SWAPPED

| thunk | real fn | executes | is |
|---|---|---|---|
| 0x4fa285 | 0x508ce0 | `call 0x5eab14` → `fcos` at 0x5eab32, error string "cos" (0x74b460) | **cosf** |
| 0x4f9790 | 0x50ab30 | `call 0x5eabf4` → `fsin` at 0x5eac12 | **sinf** |
| 0x4fad8e | 0x51d310 | wraps 0x508ce0 | cos |
| 0x4f07d0 | 0x51d340 | wraps 0x50ab30 | sin |

How the wrappers handle precision: `fld dword arg; fstp qword; call CRT; fst dword [ebp-0x44]`.
The result is left in ST0 (`fst`, not `fstp`), and the caller decides where it gets rounded.
The CRT routine saves the FPU control word. If it is not 0x027f it loads 0x027f (word at
0x6ff758), runs fsin/fcos, and restores the word afterwards. In this document `sin()`/`cos()`
always mean the true functions. Every older note that read 0x4fa285 as sin is wrong.

**x87 precision.** NOTES.md records that CreateDevice runs without FPU_PRESERVE, so D3D9
puts the x87 at 24-bit precision control. Every `fmul`/`fadd`/`fsub` result is therefore
rounded to a float32 significand. The JS model is `Math.fround` after every x87 op. This is
a HYPOTHESIS that rests on documented D3D9 behaviour. Measurement that would settle it: dump
the FPU control word under the Wine oracle after device creation.

Side finding: NOTES.md calls behaviour flag 0x40 "SOFTWARE_VERTEXPROCESSING". In D3D9, 0x40
is HARDWARE_VERTEXPROCESSING and 0x20 is SOFTWARE. The 0x20 call at 0x5c5ebe sits behind a
`byte [ebp-0x45]=0` guard and is skipped.

### 0.2 Engine functions (real VA behind the thunk)

**Node, camera and light**

- **Node::SetPosition(x,y,z)** 0x57acf0 → 0x57ad60 writes +0x24/+0x28/+0x2c. It is a plain
  store.
- **Node::SetRotation(x,y,z)** 0x57ae60 → 0x57aed0 writes +0x30/+0x34/+0x38. It is a plain
  store (it does not accumulate). The radian convention follows the scene XML `ROTATION`.
  How the node world matrix is built from these values is not decoded here (UNKNOWN; lead:
  readers of node +0x30).
- **Camera::SetTarget** 0x5762c0 → 0x576330 writes +0x118..+0x120, then 0x5770e0 (rebuild
  view).
- **Camera::SetUp** 0x576440 → 0x5764b0 writes +0x124..+0x12c, then 0x5770e0.
- **Camera::SetFieldOfView** 0x5767b0 writes +0x13c. **Camera::GetFieldOfView** 0x5767e0
  reads +0x13c.
- **Camera::SetFarPlane** 0x5768a0 (+0x148).
- **Camera::SetRoll(a)** 0x576530 (asm 0x576539–0x5765eb), as JS:
  ```
  loop: twoPi = 2.0 (0x6ea57c) * PI (0x6ee928)          // x87, unrounded under PC=53, f32 under PC=24
        if (a >= twoPi) { a = f32(a - twoPi); goto loop } // fcomp; test ah,0x41; jp → exit when 2pi > a (or NaN)
  if (cam[+0x114] == 1) {                                // 0x576370
      up.x = f32(sin(-a)); up.y = f32(cos(-a)); up.z = 0 // +0x124/+0x128/+0x12c
  }
  cam[+0x130] = a; rebuildView()                         // 0x5770e0
  ```
  There is no lower wrap: a negative `a` passes through unchanged. SetRoll leaves the up
  vector rewritten, and nothing in these effects resets it except an explicit SetUp, which
  only the ctor/Load calls.
- **Camera type +0x114.** The camera ctor 0x576030 sets it to 1, and the copy ctor copies
  it. Its only setter, 0x576280, has a single caller (0x5070a0) that has no found caller.
  HYPOTHESIS: every camera here has type 1 (target camera, up vector from roll). Camera ctor
  defaults: FOV = π·0.25 (0x6ee928·0x6ea880), aspect 1, near 1, far 5000 (0x459c4000).
- **Camera vtbl+0x28** (0x576d90): UpdateMatrices, which is 0x5770e0 then 0x5773b0.
- **Light setters** (`Color4(r,g,b,a)` 0x519f20 stores the args in order):
  - Light::SetAmbient 0x583b50 → +0x12c
  - Light::SetDiffuse 0x583be0 → +0x13c
  - Light::SetSpecular? 0x583c70 → +0x14c (the name is a guess; the offset is certain)
  - 0x5849e0(f) stores +0x168. All effects pass 1e-7 (0x33d6bf95).
  - 0x583d20 writes byte +0x15c = 0.
  - 0x57ac90 writes Node byte +0x20 = 1.
  - The meaning of the last three is UNKNOWN.
  - Point-light ctor 0x584460 defaults: +0x160 = 1000, +0x164 = 1, +0x168 = 0, +0x16c = 0
    (probably range and attenuation 0/1/2; HYPOTHESIS).

**Scene, material and overlay**

- **Scene.** The scene is loaded with `Factory(0x542230)->0x554340(path)`.
  - 0x564340 CreateCamera(name); 0x564120 CreatePointLight(name) ("Creating a pointlight
    node").
  - 0x5660a0 AddCamera; 0x565ef0 AddLight; 0x565d30 AddObject.
  - 0x5664e0 FindCamera(name) (linear search of the camera list, 0x5394c0 name compare);
    0x566910 FindModel(name).
  - 0x566240 SetActiveCamera (0x5692a0; read back by 0x5662a0).
  - **0x5670e0 Scene::Update** walks cameras, lights and nodes (vtbl+0x1c), then active
    camera vtbl+0x28. **0x5672b0 Scene::Render.**
- **Material and pass.** 0x522f10 is the generic `Ptr::operator->` (not "GetUniform").
  - 0x554d90 Factory::CreateMaterial(name); 0x554e60 Factory::LoadMaterial(xmlPath).
  - 0x54fc10 Material +0x7c = f.
  - **0x54fa90(p1,p2,p3,p4) stores Color4(p2,p3,p4,p1)** at +0x4c (argument rotation, asm
    0x54fa99). Every call site here passes four equal values.
  - 0x54fd30(texPtr, stage) sets the texture; 0x5422b0→0x559bd0 loads a texture from a file.
  - 0x506f20(name) sets the technique/pass name ("Overlay3", "Blend").
  - **0x524b50(name, Matrix4 by value)** SetMatrix uniform; **0x5239c0(name, Color4 by
    value)** SetVector uniform.
- **Model.** Model::GetSurface 0x582900 (+0x118); Surface/Overlay GetMaterial 0x546460
  (+0x160); Overlay SetMaterial 0x546400. 0x582940(bool) and 0x5829a0() are model flags,
  UNKNOWN (Spikes uses them on the grid).
- **Overlay ctor** 0x562fc0(out, w=1.0, h=1.0, flag=1).
- **Grid** 0x565050(out, xsegs, ysegs, width, height) ("Creating grid, xsegs:").

**Renderer and timer**

- **Renderer** 0x542250 is the RendererD3D singleton (vtable 0x6f9104):
  - +0x08 0x5c0dd0 SetRenderTarget(rt)
  - +0x10 0x5c1820 Clear
  - +0x14 0x5c1790 BeginScene
  - +0x18 0x5c17e0 EndScene
  - +0x48 0x5c1320 DrawOverlay(overlay)
- 0x5422b0→0x55a860: TextureManager temp render texture. There are at most 10 temporaries;
  the texture is released by the 0x51ae30 dtor at the end of Render.
- **Timer.** 0x542270 (Engine→0x542a40) returns the engine timer; 0x578800 reads its +8
  (float). This is NOT the player clock. The player clock is 0x508180→0x5e1770→0x5e0e70,
  which is `BASS_ChannelBytes2Seconds(BASS_ChannelGetPosition)`, the music position.

**Math types**

- **Matrix4** 0x51a330 is the identity ctor (16 floats, row-major storage).
  - **SetTranslation(x,y,z)** 0x51a360 → 0x51e920 writes indices 3, 7, 11.
  - **SetRotationMatrix(M3)** 0x51a3f0 copies the M3 row-major into the upper 3×3 untransposed
    (M4[0,1,2]=m3[0,1,2], M4[4,5,6]=m3[3,4,5], M4[8,9,10]=m3[6,7,8]). It **zeroes 3, 7, 11
    and 12, 13, 14** and sets 15 to 1. So call it before SetTranslation.
  - 0x51a5b0 is Matrix4 multiply-assign (its uses here are dead).
- **Matrix3** 0x51d170 is the identity ctor. **Matrix3::SetRotation(rx,ry,rz)** 0x51d1a0
  (asm checked):
  ```
  c=f32(cos rx) s=f32(sin rx)  X = [1,0,0, 0,c,-s, 0,s,c]     // ctor 0x520000 takes 9 floats row-major
  c=f32(cos ry) s=f32(sin ry)  Y = [c,0,s, 0,1,0, -s,0,c]
  c=f32(cos rz) s=f32(sin rz)  Z = [c,-s,0, s,c,0, 0,0,1]
  this = (X·Y)·Z               // 0x5201f0 is this·rhs; out[r][c] = f32(f32(f32(a[r0]b[0c]) + a[r1]b[1c]) + a[r2]b[2c])
  ```
  These are standard axis rotations. The "sin on the diagonal" note came from the sin/cos
  swap.
- Vector3 ctor 0x51a0c0(x,y,z); Color4 0x519f20(r,g,b,a).

**Post-processing**

| class | ctor | vtable | constructed by these effects with |
|---|---|---|---|
| StartOperator | 0x50ac60 | 0x6ea6c8 | `new(0xc)` |
| FinalOperator | 0x57f560(enginePtr) | 0x6eeea4 | `new(0x24)`, arg `Engine(0x542220)->0x542a00()` |
| GlowFilter | 0x57fbd0(numPasses) | 0x6eef1c (+4 iface 0x6eef10) | `new(0x98)`, `push 1` → **1 pass** |
| BlurFilter | 0x57f9e0 | 0x6eeef4 | `new(0x70)` |
| RadialBlurFilter | 0x5800f0 | 0x6ef068 | `new(0x7c)` |
| MosaicFilter | 0x5805c0 | 0x6ef140 | `new(0x70)` |

Filter details:

- **GlowFilter ctor.** Sets +0x88 = 0 (count) and +0x8c = 1.0. It builds two sub-filters
  (0x57f260, 0x57f140) and two BlurFilters, then calls `SetPasses(numPasses)` (0x57fe00) and
  `SetThreshold(0.7)` (0x57ffc0).
  - **SetPasses(n)** 0x57fe00 asserts 0 < n < 8 and rebuilds n BlurFilters in the array at
    +0x68. Blur i gets radius (i+1)·scale.
  - **SetThreshold(v)** 0x57ffc0 builds Color4(v,v,v,0) and sends it to sub-filter 0x582130
    (0x57f320).
  - **SetScale(f)** 0x580030 sets blur[i].SetRadius(f32((i+1)·f)) and stores +0x8c = f.
- **BlurFilter.** The ctor makes two 1-D passes, 0x57f660(0) and 0x57f660(1).
  **BlurFilter::SetRadius(f)** 0x57fb40 writes f into +0x68 of both passes (0x57f710).
- **RadialBlurFilter ctor** defaults:
  - center +0x68/+0x6c = 0, 0
  - +0x70 = 0.03 (0x3cf5c28f) and +0x74 = 0.01 (0x3c23d70a)
  - shader "Radial", "lightAmbient" = (0.5,0.5,0.5,0.5), 0x580350(4) (4 passes)
  - **SetStrength(f)** 0x580200 writes +0x70.
  - **SetCenter(x,y)** 0x580280 sets uniform "center" = vec2(x,y) and stores +0x68 = x,
    +0x6c = y.
- **MosaicFilter ctor.** Calls `SetParams(0,0)` and sets "lightAmbient" = (1,1,1,1).
  **SetParams(a,b)** 0x580790 stores +0x68 = clamp01(a) and +0x6c = clamp01(b), where clamp01
  is 0x580750 (`a > 1 → 1; a < 0 → 0`).
- **Wiring.** `X->iface(+4)->vtbl[0](upstream)` connects X's input to the upstream node.
  `Final->vtbl[0](upstream)` connects the FinalOperator. The 0x51ce10, 0x51d430 and 0x51d0d0
  calls are Ptr upcasts.
- **Per-frame use.** Each frame does `Start->0x57f3c0(tempRT)` (SetSource) and then
  `Final->0x57f5e0()` (execute the graph).

### 0.3 Effect base, timeline dispatch, registration

- `Effect` ctor 0x5e5d40: +0 vtable, +4 = name. +8 is not set by the ctor. Base vtable
  0x6ea55c; base Start 0x508930 is `return`. All four effects use the base Start.
- **Registration** 0x5e1470 calls vtbl+4 (Load) and then appends the effect.
- **Dispatch** (EffectLayer, 0x5e4000 events and 0x5e3f90 render):
  - `now` = player time, float32 BASS seconds, read once per frame at 0x5e4028.
  - Event type 0 makes the effect current and sets **effect+8 = now** (frame time, not the
    cue time), then calls Start (0x5e40ea).
  - Event type 2 calls **Sync(param, f32(now − effect+8))** on the layer's current effect
    only (0x5e412a).
  - No type-1 (stop) handling was seen in 0x5e4000 (UNKNOWN whether it is handled
    elsewhere). An effect stays current until the next type-0 event.
  - Render receives `f32(now − effect+8)` (0x5e3fcb).
- **So Sync and Render share one epoch: effect-local seconds.** Greeble is the exception
  (§4): its Render ignores the argument and reads the engine timer.
- Sync params seen inside each effect's window on layer "layer" (computed from
  `web/js/nds/timeline-data.js`; window = own start up to the next effect's start):

| effect | window (s) | syncs by param |
|---|---|---|
| EnormBot | 27 – 54.479 | 0×2, **1×30**, 2×4, **3×30**, 5, 6, 8×2 |
| Greeble | 54.479 – 81.731 | **1×28**, 2×9, 3×28, 5, 6 |
| IetsMinderBot | 81.731 – 108.96 | 0×4, **1×30**, **3×30**, 5, 6, 8×4 |
| Spikes | 108.96 – 136.1 | 0×4, 1×28, **3×28**, 5, 7×49, 8×4 |

  Params in bold are the ones the effect reacts to. Boundary ordering of same-time events is
  not re-derived here.

### 0.4 Main's warm-up (0x507afe–0x507b2d)

After all seven registrations (each runs Load), Main calls Render(0.0) directly on Bloem
(0x50c280), EnormBot, Greeble and IetsMinderBot, in that order. Spikes is not warmed up. Each
call runs a complete frame: Scene::Update, BeginScene, scene render, post chain and EndScene.
The persistent state each one leaves is listed in the effect sections ("warm-up"). Note that
Main does not stack-fill (no `rep stosd`; frame at 0x507749 is `sub esp,0x448`). The effects
live on Main's stack, so **any member a ctor leaves unset holds garbage (UNKNOWN value)**.

Constant addresses (f32): 0x6ea314 0.0, 0x6ea318 1.0, 0x6ea31c 0.3, 0x6ea320 0.005,
0x6ea32c 60, 0x6ea1fc π (0x40490fdb), 0x6ea574 0.2, 0x6ea57c 2.0, 0x6ea580 0.5, 0x6ea640 300,
0x6ea644 260, 0x6ea648 1.534, 0x6ea64c 0.67, 0x6ea650 0.75, 0x6ea654 360, 0x6ea658 50,
0x6ea65c 0.85, 0x6ea660 2.8, 0x6ea664 3.6, 0x6ea690 1.6, 0x6ea694 0.7, 0x6ea698 1.3,
0x6ea69c 0.6, 0x6ea6a0 0.008, 0x6ea6a4 1.5, 0x6ea6a8 100, 0x6ea6ac 1.2, 0x6ea6b0 80,
0x6ea6b4 23, 0x6ea6b8 0.8, 0x6ea6bc −400, 0x6ea6c0 30, 0x6ea7ec 3.0, 0x6ea7f4 0.4,
0x6ea880 0.25, 0x6ea884 0.015, 0x6ea888 0.84, 0x6ea88c 0.78, 0x6ea890 1.1, 0x6ea894 10,
0x6ea898 200, 0x6ea89c 240, 0x6ea8a0 400, 0x6ea8a4 150, 0x6ea8a8 63, 0x6ea8ac 43,
0x6ea8b0 1.4, 0x6ea950 6.0, 0x6ea99c 160, 0x6ea9a0 0.1, 0x6ea9a4 53, 0x6ea9a8 1.8,
0x6ea9ac 0.9, 0x6ea9b0 −350, 0x6ea9fc 2.5, 0x6eaa00 350.

All of these are the float32 nearest the decimal shown (e.g. 0.6 = 0x3f19999a). Immediate
pushes are given in the text with their hex.

### 0.5 Blend weights: 0x507140(surface, &center, unusedScale)

Used by EnormBot, IetsMinderBot and Spikes. All three pass center (0,0,0) and 0.01. **The
0.01 is never read**; [ebp+0x10] is untouched in 0x507140. For each vertex i (0x5071a2 loop,
count 0x545280):

```
d = f32(|pos_i − center|)                // 0x51a280 sub, 0x51a1f0 = sqrt(dot) (fsqrt, CRT 0x5ead24)
w = f32(f32(d * 0.005) - 0.3)            // 0x6ea320, 0x6ea31c
if (w > 1) w = 1                         // test ah,0x41; jne → skip when w<=1 or NaN
if (w < 0) w = 0                         // test ah,5; jp → skip when w>=0 or NaN
weights0[i] = f32(1 - w)                 // 0x5461e0(0) array
weights1[i] = w                          // 0x5461e0(1) array
```

This replaces the "normalise |p| between the mesh's own min and max" model.

UNKNOWN: which weight array feeds `blendWeight` and which feeds `blendWeight2` in the shader.
If array 0 is `blendWeight` (paired with `blendTransform`), then the CORE vertices (w = 0)
take the full blend transform and the outer shell stays at identity. Measurement: trace the
vertex-declaration / stream binding of the two arrays (0x546120(0/1)) in the D3D call
stream.

---

## 1. EnormBot

ctor 0x511030 · vtable 0x6ea9d4 · Load 0x5115b0 · Start (base) · Render 0x512310 ·
Sync 0x512280 · dtor 0x5130f0.

### 1.1 Layout

| off | type | set by | value / meaning |
|---|---|---|---|
| +0x0c | f32 | ctor | −100.0 (0xc2c80000). **lastCut**: overlay-flash trigger time |
| +0x10 | i32 | ctor | 0. **mode** (0..3) |
| +0x14 | Ptr<Overlay> | Load | overlay with material "Test" |
| +0x1c | f32 | ctor | −100.0. **lastHit**: blur and camera-push trigger time |
| +0x20 | Ptr<Scene> | ctor | `./scenes/bot/bot.xml` (0x6ea9b4) |
| +0x28 | Ptr<Model> | Load | FindModel("GeoSphere02") (0x6ea9ec) |
| +0x30 | Ptr | Render | reassigned every frame to `Engine->0x542a00()` (unused) |
| +0x38 | f32 | ctor 0 | prevT, see 1.4 (dead state) |
| +0x3c | f32 | ctor 0 | decay accumulator (dead state) |
| +0x40 | f32 | ctor 0 | read only, in a dead expression |
| +0x44 | GlowFilter* | Load | |
| +0x48 | BlurFilter* | Load | |
| +0x4c | Ptr<Light> | Load | second "light1" |
| +0x54 | Ptr<Light> | Load | first "light1" |
| +0x5c | Ptr<Camera> | ctor | "cam01" from bot.xml |
| +0x64 | Ptr<StartOperator> | Load | |
| +0x68 | container | ctor 0x51ce40 | owned pointers deleted in the dtor. Unused by Load/Render |
| +0x78 | Ptr<FinalOperator> | Load | |

### 1.2 ctor 0x511030

1. Load the scene: `scene = Factory->LoadScene("./scenes/bot/bot.xml")`.
2. `+0x5c = scene.CreateCamera("camera")` (0x564340), then `scene.AddCamera(+0x5c)`
   (0x5660a0).
3. `+0x5c = scene.FindCamera("cam01")`, then assert non-null ("m_camera", line 0x589).
   cam01 comes from bot.xml: FOV 0.785398, near 1, far 5000, pos (0,0,17).
4. Set the camera: `cam.SetPosition(0,0,0)`, `cam.SetUp(0,1,0)`, `cam.SetTarget(0,0,1)`.
   (Pushes: 0x5112d7 0,0,0. 0x5112ef pushes 0, 1.0, 0, giving up (0,1,0). 0x51130a pushes
   1.0, 0, 0, giving target (0,0,1).)

The "camera" camera stays in the scene's camera list but is not used.

### 1.3 Load 0x5115b0

**Overlay material**

```
texA = LoadTexture("a_o01.png"); mat = CreateMaterial("Test")
mat.+0x7c = 15.0 (0x41700000); mat.color(+0x4c) = (0.5,0.5,0.5,0.5)
mat.SetTexture(texA, 0); mat.SetTexture(LoadTexture("o01.png"), 1)
mat.SetTechnique("Overlay3"); mat.SetMatrix("overlayTransform", Identity)
mat.SetVector("kA", Color4(1,1,1,1))
+0x14 = Overlay(w=1.0, h=1.0, flag=1); +0x14.SetMaterial(mat)
```

**Lights**

```
+0x54 = scene.CreatePointLight("light1")
  SetPosition(0, 50, -400)   // pushes −400 (0xc3c80000), 50, 0
  SetAmbient(0.2,0.2,0.2,0)  SetDiffuse(1,1,1,0)  SetSpecular(1,1,1,0)
  0x5849e0(1e-7)  0x583d20()  0x57ac90()  scene.AddLight
+0x4c = scene.CreatePointLight("light1")    // same name again
  SetPosition(0, 50, -400)
  SetAmbient(0.1,0.1,0.1,0)  SetDiffuse(0.7,0.4,0.2,0)   // pushes 0, 0.2, 0.4, 0.7 (0x3f333333)
  SetSpecular(1,1,1,0)  0x5849e0(1e-7)  0x583d20()  0x57ac90()  scene.AddLight
```

**Post chain**

```
+0x64 = new StartOperator
+0x44 = new GlowFilter(1)          // 1 pass, threshold 0.7 from the ctor
glow.input = start
glow.SetThreshold(0.7)             // 0x3f333333, 0x511c76
+0x48 = new BlurFilter;  blur.input = glow
+0x78 = new FinalOperator(Engine->0x542a00());  final.input = blur
```

Chain: **Start → Glow(1 pass) → Blur → Final**.

**Model and camera**

```
+0x28 = scene.FindModel("GeoSphere02")
+0x28.surface.material.SetTechnique("Blend")
BlendWeights(+0x28.surface(0x523200 deref), (0,0,0), 0.01)      // §0.5
cam(+0x5c).UpdateMatrices();  scene.SetActiveCamera(+0x5c)
```

### 1.4 Render(t) 0x512310 (t = effect-local seconds, float32)

```
d  = f32(t - this.lastHit)                        // 0x51233a
d2 = f32(d + d)                                   // fadd st0,st
if (d2 < 1.0) blur.SetRadius(f32(1.0 - d2))       // jp at 0x512356 skips when d2>=1 or NaN
else          blur.SetRadius(0)
a = 0; b = 0
if (d < 0.3) {                                    // 0x6ea31c; same test
    k = f32(PI / 0.6)                             // fld π; fdiv 0x6ea69c
    s = f32(sin(f32(d*k)))                        // 0x4f9790
    a = f32(s * 3.0)                              // 0x6ea7ec
    b = f32(s * 0.1)                              // 0x6ea9a0
}
fov0 = f32(cam.GetFieldOfView())
cam.SetFieldOfView(f32(fov0 + b))
cam.SetTarget(0,0,0)
m = 0.0                                           // [ebp-0x30], constant: every "orbit" below is frozen
switch (this.mode) {                              // jump table 0x512e0f: 0x51244f, 0x512489, 0x5124cf, 0x512514
 case 0: cam.SetPosition(0, 0, f32(f32(sin(m)*200) + -350) - a)            // = (0,0,-350-a)
 case 1: cam.SetPosition(0, 200, f32(350 - f32(sin(f32(m*1.2))*200)) - a)  // fsubr: 350 - x; = (0,200,350-a)
 case 2: cam.SetPosition(f32(cos(f32(m*1.4))*300), f32(200 + a), 300)      // = (300,200+a,300)
 case 3: cam.SetPosition(f32(cos(f32(m*1.4))*300), f32(200 + a), f32(sin(f32(m*1.4))*300))  // = (300,200+a,0)
         cam.SetRoll(t)                                                    // case 3 only; up vector persists afterwards
}                                                                          // mode > 3 is impossible (Sync takes it mod 4)
u = f32(t*0.4); K = f32(3.6*PI)
geo.SetRotation(f32(cos(f32(u*0.2))*2.8), f32(sin(f32(f32(u*0.3)+1))*2), f32(sin(f32(u*0.3))*K))  // DEAD: overwritten below
R = Matrix3(); mm = f32(t*0.6)
R.SetRotation(f32(cos(f32(mm*1.6))*1.4), f32(sin(f32(mm*1.2))*0.7), f32(cos(f32(mm*1.3))*1.5))
M = Matrix4(); M.SetRotationMatrix(R)
n = f32(t*1.2)
M.SetTranslation(f32(cos(n)*50), f32(sin(f32(n*0.7))*63), f32(f32(-cos(f32(n*0.85)))*43))   // fchs before fmul
M2 = Matrix4()                                    // identity
pass = geo.surface.material
pass.SetMatrix("blendTransform", M); pass.SetMatrix("blendTransform2", M2)
pass.color(+0x4c) = (0.2,0.2,0.2,0.2)             // 0x54fa90
K2 = f32(0.5*PI)
geo.SetRotation(f32(cos(f32(mm*0.2))*0.5), 0, f32(sin(f32(mm*0.1))*K2))   // the live rotation
glow.SetScale(1.5)                                // 0x3fc00000 → blur[0].radius = 1.5
glow.SetThreshold(0.65)                           // 0x3f266666, every frame (overrides Load's 0.7)
w = f32(f32(t*1.6) + 1)
light4c.SetPosition(f32(sin(f32(w*0.67))*150), f32(cos(f32(w*0.75))*150), f32(cos(f32(w*0.85))*160))
light54.SetPosition(f32(sin(f32(t*0.67))*150), f32(cos(f32(t*0.75))*150), f32(cos(f32(t*0.85))*160))
light54.SetAmbient(0.2,0.2,0.2,0.2); light54.SetDiffuse(1,1,1,0)
cam.SetFarPlane(50000)                            // 0x47435000, every frame
// dead block 0x512a32..0x512ad5: (t+this[+0x40]), +1, 4.3, sin/cos/1.534/260/300, 0.5π, 90 → locals never read
this[+0x3c] = f32(this[+0x3c] - f32(t - this[+0x38]))   // fsub then fsubr
if (this[+0x3c] < 0) this[+0x3c] = 0              // jp 0x512afb
this[+0x38] = t                                   // +0x3c only ever decreases from 0 → stays 0; nothing reads it
e  = f32(t - this.lastCut); e2 = f32(e*2.5)       // 0x6ea9fc
kA = (e2 < 1.0) ? f32(1.0 - e2) : 0
overlay.material.SetVector("kA", Color4(kA, kA, kA, 0))
scene.Update()
this[+0x30] = Engine->0x542a00()
rt = TempRenderTexture()
R3D.SetRenderTarget(rt); R3D.Clear(); R3D.BeginScene()
scene.Render()
start.SetSource(rt); final.Execute()
R3D.DrawOverlay(+0x14)
R3D.EndScene()
// dead: Matrix3.SetRotation(0,0,t) → Matrix4 → 0x51a5b0 multiply into a local
cam.SetFieldOfView(fov0)                          // restores the FOV after the frame was drawn
```

The FOV punch (fov0 + b) therefore applies only to this frame's render. It does not
accumulate.

### 1.5 Sync(param, ts) 0x512280

```
param 1: this.lastCut = ts; this.mode = (this.mode + 1) % 4    // and 0x80000003 / jns: C remainder; mode >= 0 so plain %
param 3: this.lastHit = ts; this.lastCut = ts
other:   nothing
```

So param 1 is a camera cut plus an overlay flash, and param 3 is a blur flash, a camera push
(a, b for 0.3 s) and an overlay flash.

### 1.6 Warm-up Render(0) state

Before the warm-up, lastHit = lastCut = −100, so d = 100: blur radius 0, no push, kA = 0.
The warm-up leaves:

- mode 0 camera: position (0,0,−350), target (0,0,0), far 50000, FOV restored
- GeoSphere02 rotation (cos 0·0.5, 0, sin 0·π/2) = (0.5, 0, 0)
- blend uniforms set; lights at their t = 0 positions
- glow 0.65/1.5
- +0x38 = 0

None of this differs from what the first real frame writes, because every one of these
values is rewritten each frame. The one exception is the camera up vector, which mode 0
never touches.

---

## 2. IetsMinderBot

ctor 0x50f8e0 · vtable 0x6ea978 · Load 0x50fc80 · Render 0x5104d0 · Sync 0x510440 ·
dtor 0x510ef0.

### 2.1 Layout

| off | type | set by | value / meaning |
|---|---|---|---|
| +0x0c | i32 | ctor 0 | **mode** (0..7) |
| +0x10 | i32 | ctor 0 | never read by Load/Render/Sync |
| +0x14 | u8 | ctor 0 | set to 1 by Sync param 1, never read |
| +0x18 | f32 | ctor −100 | **lastCut** (rotation-wobble trigger) |
| +0x1c | f32 | **not initialised** | **lastHit** (mosaic trigger). UNKNOWN until the first param-3 sync (garbage on Main's stack) |
| +0x20 | Ptr<Scene> | ctor | `./scenes/testmesh/test.xml` (0x6ea954) |
| +0x28 | Ptr<Model> | Load | "Hedra02" (0x6ea990) |
| +0x30 | Ptr | Render | `Engine->0x542a00()` every frame (unused) |
| +0x38 | GlowFilter* | Load | |
| +0x3c | Ptr<Light> | Load | "light1" |
| +0x44 | Ptr<Camera> | ctor | "cam01" |
| +0x4c | Ptr<StartOperator> | Load | |
| +0x50 | Ptr<FinalOperator> | Load | |
| +0x54 | Ptr<MosaicFilter> | Load | |

### 2.2 ctor 0x50f8e0

Same pattern as EnormBot:

1. Load test.xml.
2. CreateCamera("camera") and AddCamera.
3. `+0x44 = FindCamera("cam01")` and assert (line 0x4cc).
4. `SetPosition(0,0,0)`, `SetUp(0,1,0)`, `SetTarget(0,0,1)`.

### 2.3 Load 0x50fc80

```
+0x3c = CreatePointLight("light1"); SetPosition(0,50,-100)          // pushes −100, 50, 0
  SetAmbient(0.1,0.1,0.1,0); SetDiffuse(1.0,0.95,0.95,0)            // 0x3f733333
  SetSpecular(1,1,1,0); 0x5849e0(1e-7); 0x583d20(); 0x57ac90(); AddLight
+0x4c = new StartOperator
+0x38 = new GlowFilter(1); glow.input = start; glow.SetThreshold(0.65)   // 0x3f266666
+0x54 = new MosaicFilter; mosaic.input = glow                            // 0x50ff8c deref + 4
+0x50 = new FinalOperator(Engine->0x542a00()); final.input = mosaic
+0x28 = FindModel("Hedra02"); surface.material.SetTechnique("Blend")
BlendWeights(surface, (0,0,0), 0.01)
cam.UpdateMatrices(); scene.SetActiveCamera(cam)
```

Chain: **Start → Glow(1 pass) → Mosaic → Final**. IetsMinderBot builds no overlay and makes
no DrawOverlay call.

### 2.4 Render(t) 0x5104d0

```
d = f32(t - this.lastHit)
if (d < 1.0) mosaic.SetParams(f32(1-d), f32(1-d))   // clamp01 inside (d<0 → 1)
else         mosaic.SetParams(0, 0)
cam.SetTarget(0,0,0)
z0 = 0.0                                             // [ebp-0x18] constant
if (mode < 2)      { cam.SetPosition(0, 0, f32(f32(sin(z0)*200) + -350))     // (0,0,-350)
                     cam.SetFieldOfView(1.4) }                               // 0x3fb33333
else if (mode < 4) { cam.SetPosition(f32(cos(f32(t*0.9))*-350), f32(sin(f32(t*0.9))*360), 0)
                     cam.SetFieldOfView(1.2) }                               // 0x3f99999a
else if (mode < 6) { cam.SetPosition(0, 0, 200)
                     cam.SetRoll(f32(t*0.7))
                     cam.SetFieldOfView(1.0) }
// mode 6, 7: no camera call. Position, FOV and roll keep their mode-4/5 values
// (0,0,200), FOV 1.0, last roll.
// The roll/up vector is never reset, even when mode wraps back to 0..3.
u = f32(t*0.6); K = f32(3.6*PI)
hedra.SetRotation(f32(1.8*t), f32(sin(f32(f32(u*0.3)+1))*2), f32(sin(f32(u*0.3))*K))   // DEAD (overwritten)
q = f32(t*0.8)                                       // 0x6ea6b8
e = f32(f32(t - this.lastCut)*6.0)                   // 0x6ea950
if (e < 1.0) q = f32(f32(sin(f32(f32(e*PI)+PI))*0.25) + q)   // 0x6ea880
R.SetRotation(f32(cos(f32(q*0.9))*0.7), f32(sin(f32(q*0.8))*0.7), f32(cos(f32(q*1.1))*0.9))
M = Matrix4(); M.SetRotationMatrix(R)
n = f32(t*1.2)
M.SetTranslation(f32(cos(n)*60), f32(sin(f32(n*0.7))*63), f32(f32(-cos(f32(n*0.85)))*53))
pass = hedra.surface.material
pass.SetMatrix("blendTransform", M); pass.SetMatrix("blendTransform2", Identity)
pass.color(+0x4c) = (0.2,0.2,0.2,0.2)
hedra.SetRotation(f32(cos(f32(q*0.2))*0.5), 0, f32(sin(f32(q*0.1))*f32(0.5*PI)))   // live; uses q incl. wobble
glow.SetScale(1.5); glow.SetThreshold(0.65)
w = f32(f32(t*1.6)+1)
light.SetPosition(f32(sin(f32(w*0.67))*150), f32(cos(f32(w*0.75))*150), f32(cos(f32(w*0.85))*160))
cam.SetFarPlane(50000)
// dead block 0x510a32..0x510b61 (2t, t+1, 4.3, sin→cos(·1.534)·260+300, 0.5π, 90)
scene.Update(); this[+0x30] = Engine->0x542a00()
rt = TempRenderTexture(); R3D.SetRenderTarget(rt); R3D.Clear(); R3D.BeginScene()
scene.Render(); start.SetSource(rt); final.Execute(); R3D.EndScene()
```

### 2.5 Sync(param, ts) 0x510440

```
param 1: this.lastCut = ts; this[+0x14] = 1; this.mode = (this.mode + 1) % 8
param 3: this.lastHit = ts
other:   nothing
```

### 2.6 Warm-up Render(0) state

The mosaic parameter depends on the uninitialised +0x1c, so it is UNKNOWN. It is harmless,
because the first real frame recomputes it from the same member. If the garbage float lies
in (−1, 0], the mosaic stays active until the first param-3 sync: the first one in the window
is at 82.154 s, 0.42 s into the effect. The warm-up leaves:

- camera at (0,0,−350), FOV 1.4, far 50000
- Hedra02 rotation (0.5, 0, 0)
- glow 0.65/1.5

---

## 3. Spikes

ctor 0x5093f0 · vtable 0x6ea5f0 · Load 0x509850 · Render 0x50a220 · Sync 0x50a1f0 ·
dtor 0x50ab90. **Not warmed up by Main.**

### 3.1 Layout

| off | type | set by | value / meaning |
|---|---|---|---|
| +0x0c | ? | ctor 0x51c9c0 | unused here |
| +0x10 | Ptr<Scene> | ctor | `./scenes/spike/spike.xml` (0x6ea5cc) |
| +0x18 | Ptr<Model> | Load | "Hedra01" (0x6ea610) |
| +0x20 | Ptr<Model> | Load | grid (the "plaat" plate) |
| +0x28 | Ptr | Render | `Engine->0x542a00()` every frame |
| +0x30 | Ptr | ctor 0x51ace0 | unused here |
| +0x38 | f32 | ctor 0 | prevT (dead state) |
| +0x3c | f32 | ctor 0 | decay accumulator (dead state, stays 0) |
| +0x40 | f32 | ctor 0 | dead |
| +0x44 | f32 | ctor −100 | **lastHit** (radial flash) |
| +0x48 | GlowFilter* | Load | |
| +0x4c | Ptr<Light> | Load | "light1" |
| +0x54 | Ptr<Camera> | ctor | "cam01" |
| +0x5c | Ptr<StartOperator> | Load | |
| +0x60 | container | ctor 0x51ce40 | unused |
| +0x70 | Ptr<FinalOperator> | Load | |
| +0x74 | Ptr<RadialBlurFilter> | Load | |

### 3.2 ctor 0x5093f0

1. Load spike.xml; CreateCamera("camera") and AddCamera.
2. `+0x54 = FindCamera("cam01")` and assert (line 0x18e).
3. `SetPosition(0,0,10)` (0x41200000), `SetUp(0,1,0)`, `SetTarget(0,0,0)`.

### 3.3 Load 0x509850

```
+0x20 = scene.CreateGrid(xsegs=5, ysegs=5, width=2500, height=2500)   // 0x565050; pushes 2500, 2500, 5, 5, out
scene.AddObject(+0x20); grid.SetPosition(0,0,0); grid.0x582940(1); grid.0x5829a0()
+0x4c = CreatePointLight("light1"); SetPosition(0,50,400)            // 0x43c80000
  SetAmbient(0.2,0.2,0.2,0); SetDiffuse(1,1,1,0); SetSpecular(1,1,1,0)
  0x5849e0(1e-7); 0x583d20(); 0x57ac90(); AddLight
grid.surface.SetMaterial(Factory.LoadMaterial("./materials/plaat.xml"))   // 0x554e60
+0x5c = new StartOperator
+0x48 = new GlowFilter(1); glow.input = start
glow.SetThreshold(0.8)       // 0x3f4ccccd
glow.SetPasses(1)            // 0x57fe00
glow.SetScale(3.0)           // 0x40400000 → blur[0].radius 3
+0x74 = new RadialBlurFilter; radial.input = glow
+0x70 = new FinalOperator(Engine->0x542a00()); final.input = radial
+0x18 = FindModel("Hedra01"); surface.material.SetTechnique("Blend")
cam.UpdateMatrices(); scene.SetActiveCamera(cam)
BlendWeights(Hedra01.surface, (0,0,0), 0.01)
```

Chain: **Start → Glow(1 pass, thr 0.8, scale 3) → Radial → Final**. Spikes has no overlay.

About the "SourceOperator" in the older notes: vtable 0x6ea6e0 is written only at 0x50aecf,
inside 0x50aec0. That function is the **base ctor of StartOperator**: 0x50ac60 calls 0x50aec0
and then overwrites the vtable with 0x6ea6c8. So every StartOperator passes through a
SourceOperator base, and no effect builds a separate SourceOperator node.

### 3.4 Render(t) 0x50a220

```
plaat.SetPosition(100, 0, f32(-400 - f32(t*30)))                   // fmul 30; fsubr −400
hedra.SetPosition(f32(cos(f32(t*1.2))*100), f32(sin(t)*80), f32(f32(-cos(f32(f32(t*0.8)+23)))*60))
radial.SetCenter(f32(cos(f32(t*1.2))*0.5), f32(sin(f32(t*1.5))*0.5))
e = f32(t - this.lastHit)
if (e > 1.0) e = 1.0                                               // test ah,0x41; jne skips when e<=1 or NaN
radial.SetStrength(f32(0.008 - f32(0.008*e)))                      // fsubr; 0x6ea6a0
mm = f32(t*0.6)
R.SetRotation(f32(f32(cos(f32(mm*1.6)))*1.0), f32(sin(f32(mm*1.2))*0.7), f32(cos(f32(mm*1.3))*1.2))
M = Matrix4(); M.SetRotationMatrix(R)              // no SetTranslation; translation stays 0
// [ebp-0x80] = t*1.2: dead
pass = hedra.surface.material
pass.SetMatrix("blendTransform", M); pass.SetMatrix("blendTransform2", Identity)
pass.color(+0x4c) = (0.2,0.2,0.2,0.2)
cam.SetPosition(0, 0, 400); cam.SetTarget(0, 0, -200)          // 0xc3480000
v = f32(t*0.7); K = f32(3.6*PI)
hedra.SetRotation(f32(cos(f32(v*0.2))*2.8), f32(sin(f32(f32(v*0.3)+1))*2), f32(sin(f32(v*0.3))*K))   // live, only call
light.SetPosition(f32(sin(f32(t*0.67))*100), f32(cos(f32(t*0.75))*100), f32(f32(cos(f32(t*0.85))*50) + 360))
light.SetAmbient(0.2,0.2,0.2,0.2)
light.SetDiffuse(1.0, f32(f32(cos(t)*0.2) + 0.8), 1.0, 0)      // pushes 0, 1.0, g, 1.0
cam.SetFarPlane(50000)
// dead block (2t, t+this[+0x40], 4.3, sin/cos/1.534/260/300, 0.5π, 90)
this[+0x3c] = f32(this[+0x3c] - f32(t - this[+0x38])); if (<0) = 0; this[+0x38] = t    // dead state
scene.Update(); this[+0x28] = Engine->0x542a00()
rt = Temp; SetRenderTarget(rt); Clear; BeginScene; scene.Render(); start.SetSource(rt); final.Execute(); EndScene
```

The camera never rolls in Spikes. The radial strength is 0.008·(1 − e) with no lower clamp:
it is 0 once e ≥ 1, and before the first param-3 sync e = t + 100, which clamps to 1.

### 3.5 Sync(param, ts) 0x50a1f0

```
param 3: this.lastHit = ts
other:   nothing        // the 49 param-7 cues in Spikes' window do nothing
```

---

## 4. Greeble

ctor 0x50ca20 · vtable 0x6ea820 · Load 0x50cd40 · Render 0x50da50 · Sync 0x50d9b0 ·
dtor 0x50e280.

### 4.1 Layout

| off | type | set by | value / meaning |
|---|---|---|---|
| +0x0c | Ptr<Scene> | ctor | `./scenes/greeble2/greeble.xml` (0x6ea7f8) |
| +0x14 | Ptr<Camera> | Load | **its own camera "camera"**. It does NOT use the scene's Camera01 |
| +0x1c | Ptr<Model> | Load | "Tube01" (0x6ea878) |
| +0x24 | Ptr<Model> | Load | "Tube02" |
| +0x2c | Ptr<Model> | Load | "Tube03" |
| +0x34 | Ptr<Model> | Load | "Sphere01" (looked up, never animated) |
| +0x3c | Ptr<Model> | Load | "Sphere02" |
| +0x44 | Ptr<Light> | Load | "Light1" (0x6ea75c, capital L) |
| +0x4c | f32 | ctor 0 | **roll accumulator** (+π/4 per beat) |
| +0x50 | i32 | ctor 0 | **mode** (0..7) |
| +0x54 | Ptr<Overlay> | Load | overlay with material "Test" |
| +0x5c | f32 | **not initialised** | written 1.0 by Sync; never read |
| +0x60 | f32 | ctor 0 | **lastBeat** |
| +0x64 | Ptr<RadialBlurFilter> | Load | |
| +0x68 | Ptr<StartOperator> | Load | |
| +0x6c | Ptr<FinalOperator> | Load | |

### 4.2 ctor 0x50ca20

Loads greeble.xml into +0x0c and sets +0x4c = 0, +0x50 = 0, +0x60 = 0. Nothing else.

### 4.3 Load 0x50cd40

```
+0x14 = scene.CreateCamera("camera"); scene.AddCamera(+0x14)
cam.SetPosition(0,0,200); cam.SetUp(0,1,0); cam.SetTarget(0,0,0); scene.SetActiveCamera(cam)
+0x1c/+0x24/+0x2c/+0x34/+0x3c = FindModel("Tube01"/"Tube02"/"Tube03"/"Sphere01"/"Sphere02")
+0x44 = CreatePointLight("Light1"); SetPosition(0,50,200)
  SetAmbient(0.2,0.2,0.2,0); SetDiffuse(1,1,1,0); SetSpecular(1,1,1,0)
  0x5849e0(1e-7); 0x57ac90()          // NOTE: no 0x583d20 call, unlike the other three
cam.SetRoll(0.2)                       // 0x3e4ccccd; overwritten every frame by Render
AddLight(+0x44)
overlay material: identical to EnormBot's "Test" (a_o01.png/o01.png, 15.0, (0.5)x4, "Overlay3",
  overlayTransform = I, kA = (1,1,1,1)); +0x54 = Overlay(1,1,1) with that material
+0x68 = new StartOperator; +0x64 = new RadialBlurFilter; radial.input = start
+0x6c = new FinalOperator(Engine->0x542a00()); final.input = radial
```

Chain: **Start → Radial → Final**. The overlay is drawn every frame with kA = (1,1,1,1);
Greeble never animates kA.

### 4.4 Render(arg) 0x50da50: the argument is IGNORED

```
t = f32(EngineTimer.GetTime())       // 0x542270 → 0x578800 reads timer+8; fstp over [ebp+8]
T = t
sphere02.SetRotation(0, -T, 0)        // pushes 0, −T, 0
tube01.SetRotation(T, 0, 0)
tube02.SetRotation(0, 0, T)
tube03.SetRotation(0, T, 0)
// DEAD (built, never bound): R.SetRotation(cos(1.6m)·1.4, sin(1.2m)·0.7, cos(1.3m)·1.5), m = 0.6t;
//   M.SetRotationMatrix(R); M.SetTranslation(cos(n)·50, sin(0.7n)·63, −cos(0.85n)·43), n = 1.2t; M2 = I
light.SetPosition(f32(sin(f32(t*0.67))*150), f32(cos(f32(t*0.75))*150), 160)    // 0x43200000
light.SetAmbient(0.4,0.4,0.4,0.4); light.SetDiffuse(1,1,1,0)
cam.SetTarget(0,0,0)
// [ebp-0xc4] = min(50t, 400): dead
c = f32(cos(t)*1.2)
cam.SetFieldOfView(1.5)               // 0x3fc00000
if (mode < 3)      cam.SetPosition(f32(sin(c)*240), f32(f32(sin(f32(c*0.5))*240) + 0.0), f32(cos(c)*240))
else if (mode < 5) cam.SetPosition(f32(sin(c)*10), f32(f32(sin(f32(c*0.5))*50) + 200), f32(cos(c)*30))
else if (mode < 6) cam.SetPosition(f32(sin(c)*10), f32(f32(f32(-sin(f32(c*1.1)))*50) + 200), f32(sin(f32(c*1.4))*30))
// mode 6, 7: no SetPosition; the camera holds its mode-5 position
cam.SetRoll(this.rollAcc)             // +0x4c, every frame; wrapped to [0, 2π) inside SetRoll, member untouched
scene.Update(); cam.UpdateMatrices(); scene.SetActiveCamera(cam)
r = f32(1.0 - f32(t - this.lastBeat))   // fsub then fsubr
if (r < 0.2) r = 0.2                    // jp 0x50df40 skips when r>=0.2 or NaN
radial.SetCenter(f32(cos(f32(t*0.84))), f32(sin(f32(t*0.78))))   // the result is stored over the arg slot; no add esp
radial.SetStrength(f32(r*0.015))         // 0x6ea884
rt = Temp; SetRenderTarget(rt); Clear; BeginScene; scene.Render(); start.SetSource(rt); final.Execute()
R3D.DrawOverlay(+0x54); R3D.EndScene()
```

### 4.5 Sync(param, ts) 0x50d9b0

```
param 0 or 1: this[+0x5c] = 1.0
              this.lastBeat = ts                          // effect-LOCAL time (§0.3)
              this.rollAcc = f32(f32(0.25*PI) + this.rollAcc)
              this.mode = (this.mode + 1) % 8
other:        nothing
```

The Greeble window contains 28 param-1 cues and no param-0 cues. The roll therefore steps by
π/4 per cue, ending at 28·π/4 = 7π, which SetRoll wraps to π. The mode ends at 28 % 8 = 4.

### 4.6 The time-base mismatch (finding, needs a probe)

Render uses the **engine timer**, while `lastBeat` is stored in **effect-local** time. The
radial flash `r = 1 − (timer − lastBeat)` is therefore only meaningful if the timer and the
local clock coincide. If the timer counts from engine start or from the music start, it is
≥ 54 s ahead of local time in this window, so `r` clamps at 0.2 and the radial strength is
the constant 0.003. The camera orbit phase `c = 1.2·cos(t)` and the ring rotations also run
on the timer.

- HYPOTHESIS: the radial flash is invisible in the shipped demo.
- UNKNOWN: the timer's epoch and units (TimerBase vtable 0x6eeabc; writers of +8 not traced;
  lead: 0x5b9db0, 0x5c0c20/0x5c0dd0, which read it).
- Measurement: record timer+8 alongside the BASS position in the Wine oracle, or
  apitrace the "center"/radial uniform values.

### 4.7 Warm-up Render(0) state

The 0 argument is ignored and the warm-up uses the engine timer value at load time. It leaves:

- the tube/sphere rotations and light at that timer value
- camera: mode 0 orbit at c(timer), FOV 1.5, roll 0 (rollAcc = 0, which replaces Load's 0.2),
  active camera set
- radial center and strength at the timer value

Every one of these is rewritten on the first real frame. The roll is rewritten as well,
because SetRoll runs every frame.

---

## 5. Cross-checks against the older sandbox notes (timeline-recovery.md §5–§9, symbols.md)

All of these are wrong and must not be ported:

- **sin/cos are swapped** throughout. Every "sin" in those notes for thunk 0x4fa285 is cos.
- **The axis matrices are standard.** "sin on the diagonal" is false.
- **EnormBot's camera does not orbit.** `m` is the constant 0, so the cases are fixed
  positions: (0,0,−350−a), (0,200,350−a), (300,200+a,300), (300,200+a,0)+roll(t). The push
  `a` is `3·sin(dπ/0.6)` for d < 0.3, not cos.
- **EnormBot calls Node::SetRotation** on GeoSphere02, twice per frame; the second call is
  the effective one. It also sets the glow threshold to 0.65 and scale to 1.5 every frame,
  animates the blur radius, and punches the FOV.
- **Every glow is 1 pass** (ctor arg 1), not 4. Spikes' glow is threshold 0.8, scale 3.
- **The blend weight** is `clamp(0.005·|p| − 0.3, 0, 1)`, not a min/max-normalised radius.
- **Greeble does not use Camera01.** It has its own camera, orbiting by mode with a
  per-beat roll, and its time comes from the engine timer.
- **Spikes has no separate SourceOperator**; 0x6ea6e0 is StartOperator's base. Its
  Hedra01 position uses cos(1.2t)·100 for X and
  −cos(0.8t+23)·60 for Z.
- **IetsMinderBot's orbit** is X = −350·cos(0.9t), Y = 360·sin(0.9t), Z = 0 (radius ≠ 360,
  in the XY plane), mode < 4 only. Mode 4–5 rolls the camera.

## 6. UNKNOWN list

1. Which vertex weight array (0x5461e0(0) vs (1)) is `blendWeight` vs `blendWeight2`. This
   decides whether the core or the shell takes the blend transform.
2. The engine timer epoch and units (Greeble), and so whether Greeble's radial flash ever
   shows.
3. Camera +0x114 type for cameras created from XML or by CreateCamera. HYPOTHESIS: 1, so
   SetRoll rewrites the up vector.
4. x87 precision control at run time. HYPOTHESIS: 24-bit (no FPU_PRESERVE), so model with
   f32 per operation.
5. IetsMinderBot +0x1c initial value (uninitialised stack). It matters only until the first
   param-3 sync, 0.42 s into the effect.
6. Meaning of Light 0x5849e0 (+0x168 = 1e-7), 0x583d20 (+0x15c = 0) and Node 0x57ac90
   (+0x20 = 1); Model flags 0x582940(1) and 0x5829a0() on the Spikes grid; Material +0x7c
   (15.0) and +0x4c colour, and how the shaders consume them.
7. Node world-matrix composition from SetRotation (+0x30..0x38) and its order relative to
   position. Not decoded here.
8. Shader-side meaning of the GlowFilter sub-filters (0x57f260/0x57f140), the BlurFilter
   radius units, the RadialBlur +0x74 (0.01) and pass weights, and the Mosaic +0x68/+0x6c
   semantics. Parameters are recorded above; the semantics are not.
9. Whether layer stop events (type 1) are dispatched anywhere (not seen in 0x5e4000).
10. Uniform upload convention for the row-major Matrix4 (transpose or not) when bound with
    0x524b50.
