# Effects A — PercussionFlits, Smerlap, Bloem, Outtro (+ Solar)

Reading-task output (investigator role, AGENTS.md). Source: `ptt.unpacked.exe` (UPX-unpacked
`Push the tempo.exe`) through `work/tools/re.py fn|f32|xref|c` and the vtable dump
`work/tools/vtables.mjs`; one cross-check against the recorded frame
`work/oracle/out/g8/frame.json` (show clock held at 8.000 s, frame 28).

**Status of this document.** Every statement is labelled. `PROVEN(asm)` = read instruction by
instruction from the disassembly listed at the given VA. `OBSERVED(g8)` = measured in the
recording. Nothing here is an evidence record: the constants below were read with
`re.py f32`, by hand. Under "facts belong to extractors" an implementer still needs an
extractor (or a probe) to back each constant and the order of calls before writing authentic
code. Treat this file as the proof obligation's `producing function/site identified` and
`arithmetic and operand order established` columns, not as the evidence.

Notation in the pseudo-code:
- `f32(x)` = round to float32. The device is created **without** D3DCREATE_FPU_PRESERVE
  (NOTES.md), so x87 runs with precision control = 24 bits: **every** `fadd/fsub/fmul/fdiv`
  result is rounded to a 24-bit mantissa (exponent range stays extended). A JS port writes
  `Math.fround` around each such operation. `fstp dword` also rounds to float32 (a no-op
  under PC24 unless the value came from a transcendental).
- `cosf(x)` / `sinf(x)`: see the "CRT trig" row of the API table. The argument is always a
  float32 pushed with `fstp dword [esp]`; the result is returned in ST0 **unrounded**
  (the wrapper does `fst`, not `fstp`), so it enters the next `fmul` at extended precision,
  and that `fmul` rounds the product once to 24 bits.
- Operand order is written out: `fsubr m` → `ST0 = m - ST0` is written as `m - x`.
- x87 compares: `fld a; fcomp b; fnstsw ax` sets C0 (ah&0x01) = a<b, C3 (ah&0x40) = a==b,
  C2 (ah&0x04) = unordered (NaN sets C0, C2 and C3).

---

## 0. The player contract these methods run under

PROVEN(asm), `0x5e17a0` / `0x5e4000` / `0x5e3f90` / `0x5e5420` / `0x5e4670`:

- Per frame, for each layer in creation order (`layer`, `flits`, `smerrig`, `hulp`):
  `update(layer)` (0x5e4000), then `render(layer)` (0x5e3f90). Each one reads the music
  clock again (0x5e1770 → BASS position). The two reads can differ in a live run; the
  recorder holds them equal.
- `update`: `now = musicSeconds`. It walks the layer's event vector in order and takes the
  **first** event with `last <= event.time <= now` (both ends inclusive; 0x5e5420:
  `test ah,0x41 / jp` then `test ah,0x01 / jne`). It handles that one event, **erases it**
  (0x5e4670 = vector erase, copy down, end -= 0x10) and returns **without** updating
  `last`. Only a frame in which no event fired sets `last = now` (0x5e414e). So **at most
  one event per layer per frame**; a burst queues across frames.
  - type 0 (start): `layer.current = effect; effect[+8] = now` (the frame clock, **not** the
    event time); `effect->Start()` (vtable +8; base 0x508930 is empty for all four effects).
  - type 2 (sync): if `layer.current`: `current->Sync(param, f32(now - current[+8]))`.
    So the second Sync argument is the **current frame's** local time, not the cue time.
  - type 1 (stop): **not handled** (no branch for 1). A stop event does nothing except
    being consumed.
- `render`: if layer enabled (byte +4, 0x5e3e80) and `current`:
  `current->Render(f32(musicSeconds - current[+8]))`.
- The sync table (331 cues, `web/js/nds/timeline-data.js`) is added to **every** layer, so
  every effect sees every cue while it is current on its layer.

Effect base (`Noir3D::Effect`, vtable 0x6ea55c; ctor 0x5e5d40): `+0` vtable, `+4` name
(`char*`), `+8` start time (float, written by the player at the start event; the ctor does
**not** initialise it). Base Load 0x508910, Start 0x508930, Render 0x508950 (`ret 4`),
Sync 0x508970 (`ret 8`) are all empty. PROVEN(asm).

---

## 1. Engine API used by these effects (shared table)

"Ptr::->" rows are the smart-pointer dereference (`n3d_ptrbase.inl`, throws on null). The
"via thunk" column is what the effect code calls; the VA is the real function.

| VA (thunk) | meaning | evidence |
|---|---|---|
| 0x5e5d40 (0x4f58a2) | `Effect::Effect(const char* name)` — vtable 0x6ea55c, `+4 = name` | PROVEN(asm) |
| 0x5e1470 (0x4f64dc) | `Player::RegisterEffect(Effect*)` — calls `effect->vtbl[+4]` (Load), then appends to the list at player+0x10 | PROVEN(asm) |
| 0x542220 (0x4f39a8) | `GetEngine()` → 0x542880 singleton | PROVEN(asm) |
| 0x542230 (0x4f359d) | `GetEngine()->[+0x30]` = **Factory** (no args; the caller's pushes belong to the next call) | PROVEN(asm) |
| 0x542250 (0x4f46ff) | `GetEngine()->[+0x1c]` = **Renderer** (RendererD3D, vtable 0x6f9104) | PROVEN(asm) |
| 0x5422b0 (0x4f0ac3) | `GetEngine()->[+0x24]` = **TextureManager** | PROVEN(asm) |
| 0x542a00 (0x4f97b8) | `Engine::GetRenderWindow(out)` — copies Engine+0x14 | PROVEN(asm) (name: HYPOTHESIS) |
| 0x554d90 (0x4f7c83) | `Factory::CreateMaterial(out Ptr<Material>, const String& name)` — logs "Factory is creating material: ", `new(0x120)` | PROVEN(asm/C) |
| 0x554340 (0x4f0edd) | `Factory::LoadScene(out Ptr<Scene>, const char* path)` | HYPOTHESIS (only the call shape and the path string read) |
| 0x559bd0 (0x4f6e37) | `TextureManager::Load(out Ptr<Texture>, const String& file)` | PROVEN(call shape) / name HYPOTHESIS |
| 0x55a860 (0x4f6d10) | `TextureManager::GetTemporaryBuffer(out Ptr<RenderTexture>)` — "Maximum number of temporary buffers exceeded"; g8 names them `Temp1`, `Temp2` | PROVEN(asm strings) + OBSERVED(g8) |
| 0x522f10 (0x4f86ab) | `Ptr<Material>::->` | PROVEN(asm) |
| 0x5232d0 (0x4f2bac) | `Ptr<Overlay>::->` | PROVEN(asm) |
| 0x523200 (0x4f45ab) | `Ptr<Overlay>::get()` (raw pointer, pushed to DrawOverlay) | PROVEN(asm) |
| 0x523570 (0x4f99cf) | `Ptr<Camera>::->` | PROVEN(asm) |
| 0x524c50 (0x4f3c96) | `Ptr<Scene>::->` | PROVEN(asm) |
| 0x524d20 (0x4f24cc) | `Ptr<Model>::->` (Bloem's NGon nodes) | PROVEN(asm) |
| 0x524df0 (0x4f610d) | `Ptr<PointLight>::->` | PROVEN(asm) |
| 0x5233a0 (0x4f029e) | `Ptr<BlurFilter>::->` | PROVEN(asm) |
| 0x524ec0 / 0x524f90 | `Ptr<StartOperator>::->` / `Ptr<FinalOperator>::->` | PROVEN(asm) |
| 0x54fc10 (0x4fafaf) | `Material::SetShininess(f)` — `material+0x7c = f` (Serialize names +0x7c "SHININESS") | PROVEN(asm) |
| 0x54fa90 (0x4f1608) | `Material::SetAmbientColor(p1,p2,p3,p4)` → `Color4(p2,p3,p4,p1)` → `material+0x4c` ("AMBIENTCOLOR"). **First argument lands in .w.** All call sites here pass four equal values. | PROVEN(asm) |
| 0x54fd30 (0x4f3e3a) | `Material::SetMap(int slot, Ptr<Texture>)` — `material+0x80+8*slot`. Slot 0 → sampler stage 0, slot 1 → stage 1 | PROVEN(asm) + OBSERVED(g8: a_ds_overlay on stage 0, ds_overlay on stage 1) |
| 0x506f20 (0x4f75bc) | `Material::SetShader(const String& pass)` — String at `material+0x30` ("SHADER") | PROVEN(asm) |
| 0x5239c0 (0x4f7adf) | `Material::SetParameter(const String& name, Color4 v)` — parameter type 5 (float4) | PROVEN(asm/C) |
| 0x524b50 (0x4f42c7) | `Material::SetParameter(const String& name, Matrix4 m)` — parameter type 6 (matrix); `m` passed by value (0x40 bytes) | PROVEN(asm/C) |
| 0x562fc0 (0x4fa7d0) | `Overlay::Create(out, float halfWidth, float h, bool flag)` — cdecl; quad x = ±halfWidth, y = ±1 (h does not reach the positions, per C); flag selects vertex format 0x83 vs 3 | PROVEN(call shape); geometry HYPOTHESIS (decompiler) |
| 0x546400 (0x4f4286) | `Overlay::SetMaterial(Ptr<Material>)` | PROVEN(asm shape) |
| 0x546460 (0x4faf05) | `Overlay::GetMaterial(out)` — copies overlay+0x160 | PROVEN(asm) |
| 0x519f20 (0x4f53f2) | `Color4(a,b,c,d)` → `+0=a, +4=b, +8=c, +c=d` | PROVEN(asm) |
| 0x51a0c0 | `Vector3(x,y,z)` → `+0,+4,+8` | PROVEN(asm) |
| 0x51a330 (0x4fa1bd) | `Matrix4()` = identity | PROVEN(asm shape) |
| 0x51a360 (0x4f19f5) | `Matrix4::SetTranslation(x,y,z)` — writes float indices 3, 7, 11 (byte 0xc, 0x1c, 0x2c) via 0x51e920 | PROVEN(asm) |
| 0x51a3f0 (0x4f6edc) | `Matrix4::SetRotation(out, const Matrix3&)` — `M[r][c] = m[r][c]` for r,c<3; `M[0..2][3] = 0`, `M[3][0..2] = 0`, `M[3][3] = 1`; modifies `this` and returns a copy | PROVEN(asm) |
| 0x51a5b0 (0x4f713e) | `Matrix4::operator*=(const Matrix4&)` | PROVEN(asm shape) |
| 0x50ab60 (0x4f73af) | `Matrix4(const Matrix4&)` copy ctor | PROVEN(asm) |
| 0x51d170 (0x4fa483) | `Matrix3()` identity | lead (symbols.md), not re-read |
| 0x51d1a0 (0x4f32be) | `Matrix3::SetRotation(rx, ry, rz)` = `(Rx·Ry)·Rz`, row-major; `Rz = [[c,-s,0],[s,c,0],[0,0,1]]` with `c = f32(cosf(rz))`, `s = f32(sinf(rz))` (both stored `fstp dword`), `-s` by `fchs` | PROVEN(asm) for Rz; Rx per coordinator |
| 0x508ce0 (0x4fa285) | **`cosf`** — `fld dword arg; fstp qword; call 0x5eab14` (**FCOS**) ; `fst dword` (ST0 left unrounded) | PROVEN(asm). **symbols.md has sin/cos swapped.** |
| 0x50ab30 (0x4f9790) | **`sinf`** — same shape, `call 0x5eabf4` (**FSIN**) | PROVEN(asm) |
| 0x5eab14 / 0x5eabf4 | CRT `cos` / `sin`: saves CW, loads CW 0x027f (53-bit PC) if different, `fcos`/`fsin` (FPREM1 reduction if out of range), restores CW. FSIN/FCOS are not affected by PC anyway | PROVEN(asm) |
| 0x57acf0 (0x4f40b5) | `Node::SetPosition(x,y,z)` → node+0x24..+0x2c | PROVEN(asm) |
| 0x57ae60 (0x4f7ba2) | `Node::SetRotation(x,y,z)` → node+0x30..+0x38 (Serialize "ROTATION") | PROVEN(asm) |
| 0x5762c0 (0x4f6abd) | `Camera::SetTarget(x,y,z)` → camera+0x118, then 0x5770e0 | PROVEN(asm) |
| 0x576440 (0x4f8e3f) | `Camera::SetUp(x,y,z)` → camera+0x124, then 0x5770e0 | PROVEN(asm) |
| 0x564340 (0x4f6b62) | `Scene::CreateCamera(out, const String& name)` — "Creating camera node: '", `new(0x1cc)` | PROVEN(C strings) |
| 0x5660a0 (0x4faaa0) | `Scene::AddCamera(Ptr<Camera>)` — "Adding camera '…' to scene" | PROVEN(C strings) |
| 0x566240 (0x4fa7b7) | `Scene::SetActiveCamera(Ptr<Camera>)` (stores the pointer, 0x5692a0) | HYPOTHESIS (name) |
| 0x564120 (0x4f2b07) | `Scene::CreatePointLight(out, const String& name)` — "Creating a pointlight node: '", `new(0x170)` | PROVEN(C strings) |
| 0x565ef0 (0x4f3660) | `Scene::AddLight(Ptr<Light>)` — "Adding light '…' to scene"; then 0x583d60 finds light interactions **only if** light+0x15c != 0 | PROVEN(C) |
| 0x566910 (0x4f5cee) | `Scene::FindModel(out, const String& name)` — null Ptr if absent or not a model | HYPOTHESIS (C shape) |
| 0x5670e0 (0x4f591a) | `Scene::Update()` — calls Engine vtbl+0x10 (EngineD3D 0x5b9db0: **ticks the QPC timer**, `timer->vtbl[+8]`, then `TimerBase::GetTime` → `Engine[+0x20]->vtbl[+8](time)`), then updates cameras / lights / models | PROVEN(asm) for the timer call; consumers of that time UNKNOWN |
| 0x5672b0 (0x4f2729) | `Scene::Render()` | HYPOTHESIS (name; shape) |
| 0x583b50 (0x4f92e0) | `Light::SetAmbient(r,g,b,a)` → light+0x12c | PROVEN(asm/C + Serialize) |
| 0x583be0 (0x4f2d5a) | `Light::SetDiffuse(r,g,b,a)` → light+0x13c | PROVEN(Serialize offsets) |
| 0x583c70 (0x4f86d8) | `Light::SetSpecular(r,g,b,a)` → light+0x14c | PROVEN(asm) |
| 0x5849e0 (0x4f1fd6) | `PointLight::SetSquaredAttenuation(f)` → +0x168 ("SQUARED_ATTENUATION") | PROVEN(asm + Serialize) |
| 0x583d20 (0x4f5370) | `Light::SetCastShadows(false)` → byte +0x15c = 0 (the flag 0x583d60 tests before "Finding light interactions") | PROVEN(C); name HYPOTHESIS |
| 0x57ac90 (0x4fadcf) | `Node::+0x20 = 1` (byte flag; meaning UNKNOWN) | PROVEN(asm) |
| 0x50ac60 | `new StartOperator` (vtable 0x6ea6c8), 0xc bytes | PROVEN(asm) |
| 0x57f9e0 (0x4f23d7) | `new BlurFilter` (vtable 0x6eeef4), 0x70 bytes; owns two `Blur1DFilter` (`+0x68` dir 0, `+0x6c` dir 1) | PROVEN(C shape) |
| 0x57f560 (0x4f9dda) | `new FinalOperator(renderWindow)` (vtable 0x6eeea4), 0x24 bytes | PROVEN(asm) |
| `filter[+4]->vtbl[0](src)` | connect the filter's input to `src` (Bloem/Outtro: Start → Blur → Final) | PROVEN(asm shape); name HYPOTHESIS |
| 0x57fb40 (0x4f7e04) | `BlurFilter::SetRadius(r)` → both Blur1D `+0x68 = r` (0x57f710) and dirty flag `+100 = 1` (0x57f0e0) | PROVEN(asm) |
| Blur1D tap offsets | `offset[i] = (i-4)·r·0.005`, i = 0..7, per direction | decompiler (0x57f790) + **OBSERVED(g8)**: at t=8 s, r = cos(8)·0.4+0.6 = 0.5418 → offsets −0.010836 … +0.008127 exactly as recorded |
| 0x57f3c0 (0x4f6536) | `StartOperator::SetSource(Ptr<RenderTexture>)` | HYPOTHESIS (name; shape) |
| 0x57f5e0 (0x4f79fe) | `FinalOperator::Execute()` — runs the graph | HYPOTHESIS (name); OBSERVED(g8): two 4-vertex blur draws Temp1→Temp2→back buffer |
| Renderer vtbl+0x08 = 0x5c0dd0 | `SetRenderTarget(Ptr<RenderTexture>)` (8-byte arg, `ret 8`) | OBSERVED(g8: `rt Temp1`) |
| Renderer vtbl+0x10 = 0x5c1820 | `Clear()` — `IDirect3DDevice9::Clear` | PROVEN(asm string) |
| Renderer vtbl+0x14 = 0x5c1790 | `BeginScene()` | PROVEN(asm string) |
| Renderer vtbl+0x18 = 0x5c17e0 | `EndScene()` | PROVEN(asm string) |
| Renderer vtbl+0x1c = 0x5c1980 | `Present()` (main loop / loading screen only) | HYPOTHESIS |
| Renderer vtbl+0x48 = 0x5c1320 | `DrawOverlay(Overlay*)` — binds the overlay's material pass and draws the quad | OBSERVED(g8: one 4-vertex draw per call) |
| 0x508180 → 0x508150 | `GetPlayer()` (static at 0x753d48) → `player->music` (+0x20) | PROVEN(asm) |
| 0x5e0fa0 (0x4f78a5) | `Music::SetVolume(v)` — `BASS_SetConfig(BASS_CONFIG_GVOL_STREAM=5, __ftol(v·100.0f))` (truncation) | PROVEN(asm + enforcement string) |
| IAT 0x774870 | called with `0` by Outtro → **HYPOTHESIS `PostQuitMessage(0)`** (USER32 neighbourhood: 0x774874 is called `(0)` at startup and every frame = ShowCursor, 0x774878 = PeekMessageA; the main loop exits on msg 0x12 = WM_QUIT) | HYPOTHESIS |

Material passes (engine built-ins, 0x615670 "Creating default render passes"):

| pass name | shaders (OBSERVED(g8)) | parameters it reads |
|---|---|---|
| `Overlay` | vs#0 (no constants: **ignores `overlayTransform`**) + ps#1 (one sampler, c0) = `ambient.psh`: `tex2D(ambientMap) * lightAmbient` | `lightAmbient` (c0) |
| `Overlay3` | vs#2 = `overlay.vsh` (`mul(overlayTransform, pos)`) + ps#3 = `overlay.psh` (`a = tex2D(ambientMap)·kA` → scalar = **.x** component; `rgb = tex2D(diffuseMap).rgb`) | `overlayTransform` (c0..c3), `kA` (c0) |
| `Overlay2` | not in g8 | UNKNOWN (Outtro "Back" only) |

The g8 upload of `overlayTransform` at t=8 is `[1,0,0,0, 0,1,0,0, 0,0,1,0, -1.8,0,0,1]`
(registers c0..c3): the engine's row-major matrix (translation at indices 3/7/11) arrives
transposed into the registers, which is what `mul(M, pos)` with HLSL's default
column-major packing expects. OBSERVED(g8). Blend/render states of the passes are in the
recording (not decoded here).

---

## 2. PercussionFlits — vtable 0x6ea594, ctor 0x508df0

Slots: dtor 0x509330, Load 0x508910 (base, empty), Start 0x508930 (base), Render 0x509180,
Sync 0x509150. Layer `flits`, 0 .. 142 s.

### Layout (ctor 0x508df0, PROVEN(asm))

| off | type | init |
|---|---|---|
| +0x0 | vtable | 0x6ea594 |
| +0x4 | name | "PercussionFlits" |
| +0x8 | start time | (player) |
| +0xc | float `flashT` | **-10000.0f** (0xc61c4000) |
| +0x10 | Ptr<Overlay> | see below |

Ctor body, in order:
```
mat = Factory.CreateMaterial("Test")
mat.SetShininess(15.0)                        // push 0x41700000
mat.SetAmbientColor(0.5, 0.5, 0.5, 0.5)
mat.SetMap(0, TextureManager.Load("kahki.png"))
mat.SetShader("Overlay")
mat.SetParameter("lightAmbient", Color4(0,0,0,0))
mat.SetParameter("overlayTransform", Matrix4())        // identity (unused by pass Overlay)
this[+0x10] = Overlay.Create(1.0, 1.0, true)            // pushes 1, 1.0, 1.0
this[+0x10].SetMaterial(mat)
```

### Sync 0x509150 (PROVEN(asm))
```
if (param == 0) this.flashT = localSecondsOfSync   // raw 32-bit copy of the float
// every other param: nothing
```

### Render 0x509180 (PROVEN(asm))
```
d = f32(local - this.flashT)                 // fld [ebp+8]; fsub [this+0xc]; fstp
// fcomp 0.2f @0x6ea574 (0x3e4ccccd); test ah,0x41; jp skip
//   -> body runs iff d <= 0.2f  (d < 0.2 or d == 0.2); skipped if d > 0.2 or NaN
if (!(d <= 0.2f)) return                    // NOTHING is drawn, no Begin/EndScene
v = f32(1.0f - f32(5.0f * d))               // fld 5.0 @0x6ea5ac; fmul d; fsubr 1.0 @0x6ea318
overlay.GetMaterial().SetParameter("lightAmbient", Color4(v, v, v, v))
R.BeginScene(); R.DrawOverlay(overlay); R.EndScene()
```
- Constants: 0.2f @0x6ea574, 5.0f @0x6ea5ac, 1.0f @0x6ea318.
- No lower bound on `d`: `d` is 0 in the frame whose `update` delivered the sync (same
  frame clock in the recorder) → `v = 1.0`; `v` reaches `0.0` at `d = 0.2`. If the live
  render clock were read **before** the sync's clock, `d < 0` and `v > 1` — impossible in
  the recorder, possible in principle live.
- The overlay is a full-screen kahki.png quad multiplied by `lightAmbient` (pass `Overlay`
  ignores `overlayTransform`). Its blend state is UNKNOWN here (it must be additive or
  alpha to read as a flash; read it from a recording with a flash in it).
- State carried between frames: `flashT` only. No timer reads.
- Reacts to **param 0**: 14 cues, at 0.030, 0.879, 13.643, 14.490, 40.877, 41.730, 81.733,
  82.581, 95.346, 96.198, 108.963, 109.815, 122.580, 123.432 s (timeline-data.js).

---

## 3. Smerlap — vtable 0x6ea540, ctor 0x508330

Slots: dtor 0x508d10, Load 0x508910 (base), Start base, Render 0x508b00, Sync 0x5089e0.
Layer `smerrig`, 0 .. 142 s.

### Layout (ctor 0x508330, PROVEN(asm))

| off | type | init |
|---|---|---|
| +0xc | Ptr<Overlay> | Overlay.Create(1.0, 1.0, true) |
| +0x14, +0x1c, +0x24 | Ptr<Texture>[3] (`eh vector ctor` 0x5eaa30, stride 8, count 3) | `a_splat01.png`, `a_splat02.png`, `a_splat03.png` |
| +0x2c | int32 `splatIndex` | **0** |
| +0x30 | float `splatT` | **-1000.0f** (0xc47a0000) |

Ctor material (`"Test"`), in order: SetShininess(15.0); SetAmbientColor(0.5×4);
`SetMap(0, textures[0])` (a copy of +0x14 = a_splat01); `SetMap(1, Load("rood.png"))`;
`SetShader("Overlay3")`; `SetParameter("kA", Color4(1,1,1,1))`;
`SetParameter("overlayTransform", identity)`; overlay.SetMaterial(mat).

### Sync 0x5089e0 (PROVEN(asm))
```
if (param == 1) {
  i = this.splatIndex % 3              // cdq; idiv 3 — signed remainder (index is never negative)
  this.splatIndex = i
  overlay.GetMaterial().SetMap(0, this.textures[i])   // lea [this + 8*i + 0x14]
  this.splatT = localSecondsOfSync
  this.splatIndex = i + 1
}
// every other param: nothing
```
So the splat mask cycles 01, 02, 03, 01 … one step per param-1 cue; `rood.png` (stage 1)
stays.

### Render 0x508b00 (PROVEN(asm))
```
d = f32(local - this.splatT)
// fcomp 0.5f @0x6ea580; test ah,0x05; jp skip
//   -> body runs iff d < 0.5f STRICTLY; skipped if d >= 0.5 or NaN
//   (equality sets only C3, ah&5 == 0, PF=1 -> skip)
if (!(d < 0.5f)) return                         // nothing drawn
a = f32(1.0f - f32(2.0f * d))                   // fld 2.0 @0x6ea57c; fmul d; fsubr 1.0 @0x6ea318
x = f32(local * 15.0f)                          // fld [ebp+8]; fmul 15.0 @0x6ea578; fstp [esp]
v = f32(f32(cosf(x) * 0.2f) + a)                // COSF (0x508ce0); fmul 0.2 @0x6ea574; fadd a
overlay.GetMaterial().SetParameter("kA", Color4(v, v, v, v))
R.BeginScene(); R.DrawOverlay(overlay); R.EndScene()
```
- The wobble uses the **absolute local time** (`local·15`), not `d`. It is **cos**, not sin
  (CRT check above).
- `v` can exceed 1 (up to 1.2 at d=0) and goes below 0 near the end of the window.
- State carried: `splatIndex`, `splatT`, and the material's current map 0.
- Reacts to **param 1**: 116 cues, 27.255 … 131.942 s.

---

## 4. Bloem — vtable 0x6ea718, ctor 0x50aef0

Slots: dtor 0x50c870, **Load 0x50b0c0**, Start base, Render 0x50c280, Sync 0x50c250.
Layer `layer`, 0 .. 26.999 s.

### Layout (ctor 0x50aef0 + Load 0x50b0c0, PROVEN(asm))

| off | type | set by |
|---|---|---|
| +0xc | Ptr<Scene> | ctor: `Factory.LoadScene("./scenes/bloem2/bloem.xml")` |
| +0x14 | Ptr<PointLight> | Load: "Light1" |
| +0x1c | Ptr<Camera> | Load: "camera" |
| +0x24 | Ptr<StartOperator> | Load |
| +0x28 | Ptr<BlurFilter> | Load |
| +0x2c | Ptr<FinalOperator> | Load |
| +0x30 | Ptr<Model> | Load: "NGon03" |
| +0x38 | Ptr<Model> | Load: "NGon050" |
| +0x40 | Ptr<Model> | Load: "NGon04" |
| +0x48 | Ptr<Model> | Load: "NGon02" |
| +0x50 | Ptr<Model> | Load: "NGon05" |
| +0x58 | Ptr<Overlay> | Load: background |
| +0x60 | Ptr<Overlay> | Load: ds_overlay |
| +0x68 | Ptr<Overlay> | Load: loeigroot (the red letterbox frame) |

### Load 0x50b0c0 (PROVEN(asm)), in call order
```
cam = scene.CreateCamera("camera");            this[+0x1c] = cam
cam.SetPosition(750.0, 500.0, 800.0)           // pushes 800, 500, 750
cam.SetUp(0.0, 1.0, 0.0)
cam.SetTarget(750.0, 500.0, 0.0)
scene.AddCamera(cam)
scene.SetActiveCamera(cam)

m1 = Factory.CreateMaterial("DropShadow")      // NOTE: no shininess / ambient color set
m1.SetMap(0, Load("a_loeigroot.png")); m1.SetMap(1, Load("loeigroot.png"))
m1.SetShader("Overlay3")
m1.SetParameter("overlayTransform", identity); m1.SetParameter("kA", Color4(1,1,1,1))
this[+0x68] = Overlay.Create(4.0, 1.0, true)   // pushes 1, 1.0, 4.0  -> half-width 4
this[+0x68].SetMaterial(m1)

m2 = Factory.CreateMaterial("DropShadow")      // second material, same name
m2.SetShininess(15.0)
m2.SetMap(0, Load("a_ds_overlay.png")); m2.SetMap(1, Load("ds_overlay.png"))
m2.SetShader("Overlay3")
m2.SetParameter("overlayTransform", identity); m2.SetParameter("kA", Color4(1,1,1,1))
this[+0x60] = Overlay.Create(4.0, 1.0, true); this[+0x60].SetMaterial(m2)

m3 = Factory.CreateMaterial("Background")
m3.SetMap(0, Load("background.jpg"))
m3.SetShader("Overlay")
m3.SetParameter("lightAmbient", Color4(1,1,1,1))
this[+0x58] = Overlay.Create(1.0, 1.0, true); this[+0x58].SetMaterial(m3)

L = scene.CreatePointLight("Light1");          this[+0x14] = L
L.SetPosition(0.0, 500.0, 600.0)               // pushes 600, 500, 0
L.SetAmbient (0.2f, 0.2f, 0.2f, 0.0)           // 0x3e4ccccd ×3, then 0
L.SetDiffuse (1.0, 1.0, 1.0, 0.0)
L.SetSpecular(1.0, 1.0, 1.0, 0.0)
L.SetSquaredAttenuation(1.0000000116860974e-07)  // 0x33d6bf95
L.SetCastShadows(false)                        // byte +0x15c = 0
L.[+0x20] = 1                                  // 0x57ac90, meaning UNKNOWN
scene.AddLight(L)                              // no interaction search: shadows off

this[+0x30] = scene.FindModel("NGon03")
this[+0x38] = scene.FindModel("NGon050")
this[+0x40] = scene.FindModel("NGon04")
this[+0x48] = scene.FindModel("NGon02")
this[+0x50] = scene.FindModel("NGon05")

this[+0x24] = new StartOperator
this[+0x28] = new BlurFilter;   blur.input  <- start
this[+0x2c] = new FinalOperator(GetRenderWindow());  final.input <- blur
```
The camera, light and node defaults not set here (FOV, aspect, near/far, attenuation
other than squared, scene-file transforms) come from the engine/scene file — not decoded
here.

### Sync 0x50c250 — no-op (PROVEN(asm): reads `param` into a local and returns).

### Render 0x50c280 (PROVEN(asm)), in order
```
// 1. blur radius
r = f32(f32(cosf(local) * 0.4f) + 0.6f)            // COSF(arg = local as pushed dword);
                                                    // fmul 0.4 @0x6ea7f4; fadd 0.6 @0x6ea69c
blur.SetRadius(r)                                   // range [0.2, 1.0]; OBSERVED(g8) at t=8

// 2. camera dolly
s  = f32(f32(local * 1.3f) * 50.0f)                 // fmul 1.3 @0x6ea698; fmul 50 @0x6ea658; fstp
x  = f32(-850.0f + s)                               // fld -850 @0x6ea7f0; fadd s
cam.SetPosition(x, 500.0, 400.0)                    // pushes 400, 500, x
cam.SetUp(0.0, 1.0, 0.0)
x2 = f32(-850.0f + s)                               // recomputed, identical
cam.SetTarget(x2, 500.0, 0.0)

// 3. five stems, rotation about X only
w = f32(local * 0.8f)                               // fmul 0.8 @0x6ea6b8; fstp
NGon03 .SetRotation(f32(cosf(w)                 * 0.5f), 0, 0)   // 0.5 @0x6ea580
NGon050.SetRotation(f32(cosf(f32(w + 2.0f))     * 0.5f), 0, 0)   // 2.0 @0x6ea57c
NGon04 .SetRotation(f32(cosf(f32(w + 3.0f))     * 0.5f), 0, 0)   // 3.0 @0x6ea7ec
NGon02 .SetRotation(f32(cosf(f32(w + 4.0f))     * 0.5f), 0, 0)   // 4.0 @0x6ea7e8
NGon05 .SetRotation(f32(cosf(f32(w + 5.0f))     * 0.5f), 0, 0)   // 5.0 @0x6ea5ac
//   (fld w; fadd k; fstp [esp] -> cosf; fmul 0.5; fstp [esp]; SetRotation pushes 0, 0 first)

// 4. the frame slides along x
T  = Matrix4();  T2 = Matrix4()
T.SetTranslation(f32(f32(local * 0.4f) + (-5.0f)), 0, 0)   // fmul 0.4 @0x6ea7f4; fadd -5 @0x6ea7e4
T2 *= T                                             // dead: T2 is never used
this[+0x60].GetMaterial().SetParameter("overlayTransform", T)    // ds_overlay
this[+0x68].GetMaterial().SetParameter("overlayTransform", T)    // loeigroot
//   OBSERVED(g8): t=8 -> c3 = (-1.8, 0, 0, 1)

// 5. draw
scene.Update()                                      // ticks the engine QPC timer (see table)
rt = TextureManager.GetTemporaryBuffer()
R.SetRenderTarget(rt)
R.Clear()
R.DrawOverlay(this[+0x58])                          // background.jpg      (into rt)
R.DrawOverlay(this[+0x60])                          // ds_overlay          (into rt)
R.BeginScene()
scene.Render()                                      // the flower          (into rt)
start.SetSource(rt)
final.Execute()                                     // rt -> blur (2 passes) -> back buffer
R.DrawOverlay(this[+0x68])                          // loeigroot frame, unblurred, on the back buffer
R.EndScene()
// rt released (Ptr dtor 0x51ae30)
```
- The two background overlays are drawn **before** `BeginScene` — and they do land:
  OBSERVED(g8) sequence `rt Temp1, clear, background.jpg draw, a_ds_overlay/ds_overlay
  draw, 2+12 scene draws, rt Temp2 + Temp1 draw, rt backbuffer + Temp2 draw, loeigroot
  draw, present`.
- All five stem phases are cos with phases 0, 2, 3, 4, 5 (no 1) — symbols.md/prior notes
  wrote sin.
- State carried between frames: none in the effect (everything is re-set every call);
  engine-side, the camera/node/material values persist until the next set.
- No timer read by the effect itself. `Scene::Update` ticks the engine QPC timer; whether
  anything in the Bloem scene consumes that time is UNKNOWN.

### Render(0) warm-up (main 0x507b00)
`main` calls `Bloem::Render(0.0f)` directly (on the stack object at main `[ebp-0xf8]`),
before any music runs. It executes the whole body above with `local = 0`: blur r = 1.0,
camera x = -850, stems at `cos(k)·0.5`, frame translation −5; it acquires and releases a
temp buffer, draws a complete frame into the back buffer (no Present), and ticks the
engine timer once via `Scene::Update`. Every value it sets is overwritten by the first real
`Render`, so the effect-visible state it leaves is nil; what persists is engine-side
(shaders compiled, textures uploaded, temp buffers allocated, timer ticked). main then
calls `Renderer::Clear()` (vtbl+0x10) after the four warm-ups. PROVEN(asm) for the call
sequence; "nothing persists" is an inference from the method body (all writes are
unconditional sets).

---

## 5. Outtro — vtable 0x6ea8f0, ctor 0x50e2d0 (and the embedded `Solar`)

Slots: dtor 0x50f7c0, Load 0x508910 (**base**, confirmed by the vtable dump), Start base,
Render 0x50f2d0, Sync 0x50f290. Constructed and registered **after** the warm-up and the
`Clear` (main 0x507b60). Layer `layer`, start 136.1 s (its stop, 6.0, is behind its start
and type-1 events are ignored anyway).

### Layout (ctor 0x50e2d0, PROVEN(asm))

| off | type | init |
|---|---|---|
| +0xc | Ptr<Overlay> `back` | material "Back" (below) |
| +0x14 .. +0x33 | **embedded `Solar` effect object** (ctor 0x50eb70 run in place) | see §6 |
| +0x34 | byte `kicked` | **0** |
| +0x38 | Ptr<Overlay> `credits` | material "Solar" (below) |
| +0x40 | float `kickT` | **not initialised** (only read when `kicked`) |
| +0x44 | Ptr<StartOperator> | new |
| +0x48 | Ptr<BlurFilter> | new; `SetRadius(0.0)` in the ctor |
| +0x4c | Ptr<FinalOperator> | new(GetRenderWindow()); Start → Blur → Final |

Ctor materials, in order:
```
mc = Factory.CreateMaterial("Solar")
mc.SetShininess(15.0); mc.SetAmbientColor(0.5×4)
mc.SetMap(0, Load("a_credits.png")); mc.SetMap(1, Load("bruin.png"))
mc.SetParameter("kA", Color4(1,1,1,1)); mc.SetShader("Overlay3")
this.credits = Overlay.Create(1.0, 1.0, true); credits.SetMaterial(mc)

mb = Factory.CreateMaterial("Back")
mb.SetMap(0, Load("background.jpg"))
mb.SetParameter("overlayTransform", identity)
mb.SetShader("Overlay2")
mb.SetParameter("lightAmbient", Color4(1,1,1,1))
this.back = Overlay.Create(1.0, 1.0, true); back.SetMaterial(mb)
```

### Sync 0x50f290 (PROVEN(asm))
```
if (param == 4) { this.kicked = 1; this.kickT = localSecondsOfSync }
```
**The shipped cue table has exactly one param-4 cue, at 25.875 s** (timeline-data.js),
110 s before Outtro becomes current on `layer` (Bloem is current then, and ignores it).
So with the shipped timeline `kicked` stays 0 and the `kicked` branch below is dead code.
(PROVEN from the table + the dispatch rule in §0.)

### Render 0x50f2d0 (PROVEN(asm)), in order
```
// 1. end of demo
// fcomp 6.0 @0x6ea950; test ah,0x41; jne -> skip when local <= 6.0 (or NaN)
if (local > 6.0f) IAT[0x774870](0)                // HYPOTHESIS PostQuitMessage(0);
                                                  // the frame still renders below

// 2. blur ramps in after 3 s
// fcomp 3.0 @0x6ea7ec; test ah,0x41; jne -> skip when local <= 3.0
if (local > 3.0f) blur.SetRadius(f32(local - 3.0f))

// 3. credits alpha
a = f32(local - 1.0f)                             // 1.0 @0x6ea318
if (a > 1.0f) a = 1.0f                            // same jne-on-(C0|C3) test: clamp only when a > 1
                                                  // NO lower clamp: a < 0 for local < 1
credits.GetMaterial().SetParameter("kA", Color4(a, a, a, a))
credits.GetMaterial().SetParameter("overlayTransform", Matrix4())   // identity

// 4. Solar spin speed
solar.speed = 2.0f                                // 0x50f790: Solar+0xc = Outtro+0x20
if (this.kicked) {                                // dead with the shipped cue table
  u = f32(local - this.kickT); u = f32(u * 0.5f)  // 0.5 @0x6ea580
  if (u > 1.0f) u = 1.0f
  A = f32(0.25f * PI_F)                           // fld 0.25 @0x6ea880; fmul pi @0x6ea1fc (0x40490fdb)
  B = f32(f32(u * 0.25f) * PI_F)
  s = sinf(f32(A + B))                            // faddp st(1),st -> A + B; fstp [esp]; SINF 0x50ab30
  solar.speed = f32(s + s)                        // fadd st(0),st -> 2·s (one PC24 rounding); fstp [esp]
}                                                 // speed ranges sqrt(2) .. 2

// 5. draw
rt = TextureManager.GetTemporaryBuffer()
R.SetRenderTarget(rt)
R.BeginScene()
R.Clear()
R.DrawOverlay(this.back)                          // background.jpg, pass Overlay2
R.DrawOverlay(this.credits)                       // a_credits / bruin, pass Overlay3
R.EndScene()
solar.Render(local)                               // vtbl+0xc of the embedded object (§6):
                                                  // its own Begin/Draw/End, still into rt
R.BeginScene()
start.SetSource(rt); final.Execute()              // rt -> blur(radius above) -> back buffer
R.EndScene()

// 6. music fade
f = f32(1.0f - f32(local * 0.15f))                // fmul 0.15 @0x6ea94c; fsubr 1.0 @0x6ea318
// fcomp QWORD 0.1 @0x6ea940 (double 0.1!); test ah,0x05; jp -> skip unless f < 0.1(double)
if (f < 0.1 /*double*/) f = 0.1f                  // stores 0x3dcccccd
GetPlayer().music.SetVolume(f)                    // BASS GVOL_STREAM = __ftol(f*100.0f)
// rt released
```
Note the clamp compares the float32 `f` against the **double** 0.1, so `f == 0.1f`
(0.100000001…) is *not* clamped (it is > 0.1); the clamp value written is the float32 0.1f.

- The blur radius is never reset below 3 s within Outtro (it starts at 0.0 from the ctor and
  is only set while local > 3).
- State carried between frames: the BlurFilter radius (only written after 3 s); the embedded
  Solar's integrator (§6). The `kicked`/`kickT` pair is inert in the shipped timeline.
- No timer read; the clock is the `local` argument only. `__ftol(v·100)` truncates.

---

## 6. `Solar` — vtable 0x6ea928, ctor 0x50eb70 (the spinning logo inside Outtro)

Slots: dtor 0x50f1d0, Load base, Start base, Render 0x50ef20, Sync base (0x508970).
**Used only embedded in Outtro at Outtro+0x14** (the only stores of vtable 0x6ea928 are in
0x50eb70; the only call of the ctor is the Outtro ctor; Solar is never registered with the
player and never on a layer). It is **not** the loading screen: the loading screen is the
separate function 0x506ae0 (called by main before the first effect is constructed) — its
own material "LoadingScreen", `loading.jpg`, pass `Overlay`, `lightAmbient`, then
Clear / BeginScene / DrawOverlay / EndScene / Present. PROVEN(asm).

Offsets below are relative to the Solar object (add 0x14 for Outtro-relative).

| off | type | init |
|---|---|---|
| +0xc | float `speed` | **2.0f** (overwritten by Outtro every frame, §5 step 4) |
| +0x10 | float `angle` | **NOT INITIALISED by any constructor** — see UNKNOWN U1 |
| +0x14 | float `prevT` | **0** (int 0 = +0.0f) |
| +0x18 | Ptr<Overlay> | material "Solar": SetShininess(15), SetAmbientColor(0.5×4), map0 `a_solar.png`, map1 `solar.jpg`, `Overlay3`, `kA = (1,1,1,1)`; Overlay.Create(1.0, 1.0, true) |

### Render 0x50ef20 (PROVEN(asm))
```
a = local
// fcomp 1.0 @0x6ea318; test ah,0x41; jne -> keep when local <= 1.0 (or NaN)
if (local > 1.0f) a = 1.0f                         // fade-in, no lower clamp
overlay.GetMaterial().SetParameter("kA", Color4(a, a, a, a))

dt = f32(local - this.prevT)                       // fld [ebp+8]; fsub [this+0x14]; fstp
this.angle = f32(f32(-this.speed * dt) + this.angle)   // fld speed; fchs; fmul dt; fadd angle; fstp
m = Matrix3(); m.SetRotation(0, 0, this.angle)     // pushes angle, 0, 0 -> rz = angle
M = Matrix4(); M.SetRotation(tmp, m)               // M = [[c,-s,0,0],[s,c,0,0],[0,0,1,0],[0,0,0,1]]
                                                   //   c = f32(cosf(angle)), s = f32(sinf(angle))
overlay.GetMaterial().SetParameter("overlayTransform", M)
R.BeginScene(); R.DrawOverlay(overlay); R.EndScene()
this.prevT = local
```
- **Integrates per call**: the angle is a running sum of `-speed·dt` with float32 rounding
  at every step, so it depends on the frame schedule, not only on `local`. The first call
  has `dt = local - 0`.
- With the shipped timeline `speed` is 2.0 every frame.

---

## 7. Which sync params each effect reacts to

| effect (layer) | params | action |
|---|---|---|
| PercussionFlits (`flits`) | **0** (14 cues) | `flashT = syncLocal` → 0.2 s flash |
| Smerlap (`smerrig`) | **1** (116 cues) | next splat mask, `splatT = syncLocal` → 0.5 s splat |
| Bloem (`layer`) | none | Sync is a no-op |
| Outtro (`layer`) | **4** | `kicked = 1, kickT = syncLocal` — the only param-4 cue (25.875 s) is outside Outtro's lifetime |
| Solar | n/a | never receives syncs (not on a layer) |

Params 2, 3, 5, 6, 7, 8 are ignored by these four (they are for effects-b.md's effects, or
nothing). Because syncs are added to every layer before the effects and each layer consumes
at most one event per frame (§0), a sync and a start that fall in the same frame window on
the same layer are delivered on consecutive frames — the port's event queue must reproduce
that, including `syncLocal` being the frame clock of the delivering frame.

---

## UNKNOWN / HYPOTHESIS list

- **U1 — Solar's initial `angle` (Outtro+0x24).** No constructor writes it. Outtro lives on
  `main`'s stack frame (`[ebp-0x304]`), and `main` (0x507730) does **not** fill its frame
  with 0xcccccccc, so the value is whatever earlier code left there. If it happens to be
  the debug fill 0xcccccccc (= -107374176.0f), the float32 ulp there is 8, `-2·dt` never
  changes it, and the logo would sit at a **fixed** angle. Next probe: in ptthook, read the
  dword at the Outtro object +0x24 when 0x50ef20 is first entered (or record the Solar
  overlay's `overlayTransform` c0..c1 in two frames after 136.1 s: equal ⇒ frozen angle).
- **U2 — IAT 0x774870** = PostQuitMessage(0)? (HYPOTHESIS). Probe: resolve the slot in the
  hook with `GetProcAddress` comparisons, as ptthook already does for its patched slots.
- **U3 — `Overlay2` pass shaders** (Outtro background). Not in g8. Probe: a recording at
  show time ≥ 136.2 s.
- **U4 — blend / render states of `Overlay`, `Overlay2`, `Overlay3`** and therefore how the
  PercussionFlits flash and the Smerlap splat composite. In the recordings; not decoded
  here (engine pass setup 0x615670 … 0x616d11 sets them through 0x6176b0…0x617890).
- **U5 — `overlay.psh` alpha**: `pixel.a = tex2D(ambientMap)·kA` assigns a float4 to a
  scalar; HLSL takes `.x`. The compiled ps#3 bytecode in g8 is the authority (shared/d3d9
  translates it) — check its first instruction rather than the source.
- **U6 — `Scene::Update`'s engine time.** It ticks the QPC timer and hands the time to
  Engine+0x20; whether any Bloem scene node animates from it is not established. Probe:
  two g-recordings at the same show time but different frame indices; diff Bloem's world
  matrices.
- **U7 — Overlay geometry** (`Overlay::Create` half-width/height/flag semantics) is from
  the decompiler only; the g8 vertex streams (`draws/wbdraw_000_s0.bin`, `_001_`,
  `_018_`) hold the actual vertices and settle it.
- **U8 — Camera defaults** (FOV, aspect, near/far) for Bloem's created camera and the
  meaning of `Node+0x20` (0x57ac90) and `Scene::SetActiveCamera` (0x566240) — names are
  hypotheses.
- **U9 — CRT trig precision.** FSIN/FCOS produce a 64-bit-mantissa result that is then
  rounded once by the following PC24 `fmul`/`fadd`; JS `Math.cos` gives a double that is
  rounded again by `Math.fround` — a double-rounding difference of ≤1 float32 ulp is
  possible in rare cases. Measure with a probe over the actual argument sequence if a gate
  needs bit-exactness.
- Not decoded here (by design): EnormBot, IetsMinderBot, Greeble, Spikes (effects-b.md).
