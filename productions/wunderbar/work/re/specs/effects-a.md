# effects-a — startup, the Effect base class, and the nine non-procedural effects

Artifact: `productions/wunderbar/work/unpacked/wunderbar/BH04 wunderbar.exe`
(sha256 `2b6716f4…4500`, image base 0x400000). Everything below was read with
`work/tools/re.py` (`fn … all` objdump listings, `c` decompile for structure only,
`f32` for every constant) and checked, where a recording exists, against
`work/oracle/out/{f5,f25,f33,g45}` with `work/tools/drawstate.mjs`.

Status words as in `AGENTS.md`: **PROVEN** = read from instructions (quoted or cited by
address); **OBSERVED** = seen in a recording, mechanism not read; **HYPOTHESIS**;
**UNKNOWN**. This is an investigator's spec. It contains no port code and authorises
none by itself: a port needs evidence records made from it.

Conventions used in the pseudocode

- `f32(x)` = round to float32. Per GUIDE §4 every x87 result here is rounded to float32
  after each operation (precision control 24 bit); the pseudocode writes the operations
  in the original order so that rounding can be reproduced.
- **`sin` = `FUN_0053bfe0`, `cos` = `FUN_0053bf50`. PROVEN**: `0x53bfe0 → 0x53c000 →
  call 0x6bfd44`, whose body is `6bfd62: fsin` and names itself `"sin"` (0x89e130);
  `0x53bf50 → 0x53bf70 → call 0x6bfbd4`, body `6bfbf2: fcos`, `"cos"` (0x89e120). Both
  wrappers widen the float argument to double (`fstp qword ptr [esp]`), and return the
  result in ST(0) after `fst dword ptr [ebp-4]` (a store that does not pop, so the value
  the caller multiplies is whatever ST(0) holds; whether the CRT routine leaves a
  53-bit or 24-bit rounded value there is NOT READ — see the UNKNOWN list).
- `π` = the float at `0x7ac020` = `0x40490fdb` = 3.1415927410125732.
- `2π` = the float at `0x8a0b1c`, a runtime static: `FUN_00764620` does
  `fld [0x7b1554] (2.0); fmul [0x7ac020]; fstp [0x8a0b1c]` → f32(2.0·π). PROVEN.
- A call written `obj.FUN_xxxxxxxx(a, b, c)` has `obj` in ECX and `a` as the LAST value
  pushed. Smart-pointer dereference thunks (`53d810`, `53e020`, `53e320`, `53d550`,
  `53e0b0`, `53d750`, `53da80`, `53de60` — each returns the raw pointer held at
  `[handle+4]`, e.g. `FUN_0053d550` throws "Unable to dereference pointer" if it is
  null) are omitted from the pseudocode.

---

## 0. Startup — `FUN_0054c2d0`

### 0.1 Before "Creating demo effects" (outline only, call order PROVEN, callees NOT READ)

`0x54c2d0`: `FUN_0057c3a0("NOIR", 1)`; four search paths registered through
`FUN_005e9030 / FUN_005ea0b0` in this order: `.\textures`, `.\maps`, `.\fonts`, `.\gui`;
`FUN_005e8800("config.xml")`; window title `"BAHNHOF - Wunderbar!"` (vtbl +0x2c of the
object returned by `FUN_0057c090`); music object (`FUN_0068b8f0()->FUN_0068c540()`)
vtbl+4 with `"./oggs/loading.ogg"` and vtbl+8 with 0; `FUN_0054c020` (the loading
screen, NOT READ); `.\textures` again into `FUN_0057c140()->FUN_00572430`;
`Renderer(FUN_0057c0c0).FUN_00588820(0)`; log `"Creating demo effects"`.

### 0.2 Effects constructed, in order (PROVEN, listing 0x54c6a7–0x54ca8e)

Every effect is a local object of `FUN_0054c2d0` (stack frame offsets given so the
objects can be told apart); nothing is heap allocated here. "Name" is the string the
constructor passes to the Effect base constructor, i.e. the name `demo.xml` refers to.

| # | call site | constructor | class (vtable) | this | arguments (first … last) | Name |
|---|-----------|-------------|----------------|------|--------------------------|------|
| 1 | 54c6e3 | `FUN_0052f470` | Lyrics (7b1384) | ebp-0xc4 | name `"Ich lieb dich"`, texture `"text1"` | Ich lieb dich |
| 2 | 54c742 | `FUN_0052f470` | Lyrics | ebp-0x27c | `"Ich brauch dich"`, `"text2"` | Ich brauch dich |
| 3 | 54c7a1 | `FUN_0052f470` | Lyrics | ebp-0x50c | `"Ich will dich"`, `"text3"` | Ich will dich |
| 4 | 54c800 | `FUN_0052f470` | Lyrics | ebp-0x3fc | `"Nicht"`, `"text4"` | Nicht |
| 5 | 54c85f | `FUN_0052f470` | Lyrics | ebp-0x39c | `"Verlieren"`, `"text5"` | Verlieren |
| 6 | 54c888 | `FUN_0052ec50` | Wunderbar (7b12c8) | ebp-0x8ac | — | Wunderbar |
| 7 | 54c897 | `FUN_0052fd50` | Greets (7b1420) | ebp-0x1c4 | — | Greets |
| 8 | 54c8c6 | `FUN_005302c0` | ParticleMorpher (7b14c8) | ebp-0x9c4 | name `"Morpher"`, maxParticles `0x1388` = 5000 | Morpher |
| 9 | 54c8e0 | `FUN_00531450` | Environment (7b1610) | ebp-0x164 | — | Environment |
| 10 | 54c8ef | `FUN_00531bb0` | Squidy (7b16c8) | ebp-0x794 | — | Squidy |
| 11 | 54c8fe | `FUN_00532420` | UglyObject (7b1770) | ebp-0x63c | — | UglyObject |
| 12 | 54c90d | `FUN_00538540` | HierarchyTest (7b1b00) | ebp-0x4ac | — | HierarchyTest |
| 13 | 54c91c | `FUN_00532db0` | StaticTunnel (7b17e8) | ebp-0x91c | — | StaticTunnel |
| 14 | 54c92b | `FUN_00535dc0` | Harmonics (7b19c4) | ebp-0x85c | — | Harmonics |
| 15 | 54c94f | `FUN_005347c0` | BlobTunnel (7b18f4) | ebp-0x6cc | `0x14, 0x14, 0x14, 10.0 (0x41200000), 10.0 (0x41200000), 100.0 (0x42c80000)` | BlobTunnel |
| 16 | 54c95e | `FUN_00536e80` | Plasma (7b1a7c) | ebp-0x33c | — | Plasma |
| 17 | 54c988 | `FUN_0052f960` | Overlay (7b13d4) | ebp-0xa84 | `"Frame"` | Frame |
| 18 | 54c9bd | `FUN_0052f960` | Overlay | ebp-0xb2c | `"Frame2"` | Frame2 |
| 19 | 54c9f2 | `FUN_0052f960` | Overlay | ebp-0x21c | `"Frame3"` | Frame3 |
| 20 | 54ca27 | `FUN_0052f960` | Overlay | ebp-0x72c | `"Frame4"` | Frame4 |
| 21 | 54ca41 | `FUN_0052f140` | Flash (7b1338) | ebp-0x55c | — | Flash |
| 22 | 54ca50 | `FUN_0054a940` | RadialBlur (7b2110) | ebp-0x5cc | — | Radial blur |
| 23 | 54ca5f | `FUN_0054ab70` | Blur (7b2144) | ebp-0xad4 | — | Blur |
| 24 | 54ca6e | `FUN_0054ae50` | Glow (7b21a4) | ebp-0x2cc | — | Glow |
| 25 | 54ca7d | `FUN_0054acc0` | Brightness (7b2178) | ebp-0x7dc | — | Brightness |
| 26 | 54ca89 | `FUN_0054b020` | Mosaic (7b21e8) | ebp-0x64 | — | Mosaic |

Listing for the argument order of the two-argument constructors (last push = first
argument, so the effect NAME is argument 1 and the texture stem argument 2):

```
54c6a7: push 0x7b2498 "text1"          ; -> string at ebp-0xc58
54c6bb: push 0x7b2488 "Ich lieb dich"  ; -> string at ebp-0xc74
54c6cf: lea  ecx, [ebp - 0xc58]
54c6d5: push ecx                       ; arg 2 = "text1"
54c6d6: lea  edx, [ebp - 0xc74]
54c6dc: push edx                       ; arg 1 = "Ich lieb dich"
54c6dd: lea  ecx, [ebp - 0xc4]
54c6e3: call ->52f470
…
54c8b4: push 0x1388                    ; arg 2 = 5000
54c8b9: lea  edx, [ebp - 0xd70]        ; "Morpher"
54c8bf: push edx                       ; arg 1
54c8c0: lea  ecx, [ebp - 0x9c4]
54c8c6: call ->5302c0
```

The classes `Sphere`, `Tunnel`, `Credits`, `Distort`, `FilterEffect` have vtables in the
image but no constructor call in `FUN_0054c2d0` (PROVEN for this function; whether
anything else constructs them is NOT READ). `HierarchyTest`, `Frame`, `Frame2`,
`Frame3` are constructed and registered but never named by `demo.xml`.

Because each constructor registers itself with the manager (0.4), the registration
index of an effect is its row number − 1.

### 0.3 After the effects (call order PROVEN, callees mostly NOT READ)

```
54ca92  EffectManager(FUN_0068b8f0).FUN_0068d460("demo.xml")      ; load the timeline
54cace  FUN_005bfa50(local ebp-0xfc)                              ; NOT READ
54cae5  FUN_0053ef30()->FUN_005aab40(out, 0) ; ->FUN_0054d4c0 ; ->FUN_005ddaa0   NOT READ
54cb1f  Renderer.FUN_00588920(0)
54cb2b  EffectManager.FUN_0068c540()                               ; music object
54cb3d  EffectManager.FUN_0068bfc0()        ; calls vtbl+4 of every registered effect, then FUN_0068c810(0)
54cb49  EffectManager.FUN_0068c900()        ; one per-frame update before the music starts
54cb55  FUN_0057c080()->FUN_0057d0d0()      ; one frame
54cb61  music->vtbl[+0x0c]()                ; (arguments not read)
54cb91  music->vtbl[+0x04]("./oggs/verdammt.ogg")
54cbda  EffectManager.FUN_0068c730()        ; music->vtbl[+8](0); manager[+0x24] = 1
loop 54cbf1:
        EffectManager.FUN_0068c900()        ; update (clock, Finish check, spectrum, bindings, layers)
        FUN_0057c080()->FUN_0057d0d0()      ; frame
        message pump (imports at 0x8c1810/181c/1820/1824); leave when message == 0x12 (WM_QUIT)
```

`FUN_0068c730` (PROVEN, decompile + no arithmetic): `music->vtbl[+8](0)` then
`*(u8*)(manager+0x24) = 1`.

### 0.4 The Effect base class

**Constructor `FUN_00689e70(this, const std::string& name)`** (PROVEN, decompile; no
arithmetic):

```
this[+0x00] = vtable 0x829370 (base; derived ctor overwrites)
FUN_005aafb0(this+0x04)          ; a 8-byte handle {?, ptr}: [this+0x08] = 0
string copy-construct at this+0x0c from name      (MSVC7 std::string, 28 bytes: 0x0c..0x27)
this[+0x2c] = float at 0x7b1b70 = 0.0             ; startTime
FUN_0068a600(this+0x30)          ; empty container of parameter pointers (0x30..0x3f)
EffectManager.FUN_0068be50(this) ; log "Registering effect <name>", append to the
                                 ; manager's effect list, this[+0x28] = list size − 1
```

Member layout common to all effects:

| offset | meaning | how known |
|--------|---------|-----------|
| +0x00 | vtable | ctor |
| +0x04 | 8-byte handle; every effect that owns a scene assigns the scene to it (`FUN_00545650` with ECX = this+4) and dereferences it with `FUN_0053e0b0` | PROVEN (UglyObject 5325ac–5325b5, Environment, Squidy, Morpher) |
| +0x0c | name (std::string) | `FUN_0068a040` returns this+0x0c for the "Registering effect" log |
| +0x28 | index in the manager's list | `FUN_0068be50` |
| +0x2c | startTime (float), initial 0.0 | ctor; NOTES.md "effect interface" for its use |
| +0x30 | container of parameter (Var) pointers | `FUN_0068a600`, `FUN_0068a350` appends |
| +0x40 … | derived-class members | every derived ctor below |

**Registering a float parameter: `FUN_0068a1e0(this, name, a, b, c)`** (thiscall,
`ret 0x10`). PROVEN:

```
0068a212  push 0x34 ; operator new                 ; Var object, 0x34 bytes
0068a22c  push [ebp+0x14] ; push [ebp+0x10] ; push [ebp+0xc] ; push [ebp+8] ; push this(effect)
0068a243  call FUN_006895c0                        ; Var ctor (ECX = new object)
0068a26e  call FUN_0068a350                        ; append to effect's container (ECX = effect)
          return the Var*
006895d9  call FUN_00689400(effect, name)          ; var[+0]=vtbl 0x8292f8, var[+4]=effect, var[+8]=name string
006895e1  var[+0x00] = vtable 0x829310
006895ea  movss xmm0,[ebp+0x10] ; movss [eax+0x24],xmm0     ; a
006895f7  movss xmm0,[ebp+0x14] ; movss [ecx+0x28],xmm0     ; b
00689604  movss xmm0,[ebp+0x18] ; movss [edx+0x2c],xmm0     ; c
00689611  mov   dword ptr [eax+0x30], 0
```

- `var[+0x2c]` (the THIRD float) is the parameter's **current value**: it is what
  `FUN_0053f1a0` returns (`fld dword ptr [ecx+0x2c]`, the whole function) and what the
  timeline writes (below). So the third float is the DEFAULT/initial value. PROVEN.
- `var[+0x24]`, `var[+0x28]` (first and second float) are **minimum and maximum —
  HYPOTHESIS**. Every call site is consistent with it (−200/200, 0/1, −π/π, 0/300,
  0/500), but no reader of +0x24/+0x28 was found in the release paths read here, and
  neither setter below clamps to them. What would settle it: the readers of var+0x24 in
  the editor code (0x5d…–0x5f…, `ParamItem`, `ParamScheduler`).

**Registering a Vector3 parameter: `FUN_0068a290(this, name, const Vec3* value)`**:
`operator new(0x48)`, `FUN_00689880(effect, name, &0x8a0418, &0x8a0418, value)` — two
copies of the static zero vector `0x8a0418` (constructed (0,0,0) by the static
initialiser at 0x765690) followed by the value. `FUN_0053f210(var)` returns `var+0x3c`,
the address of the current Vec3 value (PROVEN: `return param_1 + 0x3c`). The two
vectors before it (+0x24, +0x30 by size arithmetic) are min/max by analogy —
HYPOTHESIS.

**Writing a parameter.**

- Spectrum binding, in `FUN_0068c900` (PROVEN):

```
68c9cc  level = 0.0 (0x7b1b70)
68c9eb  for i = 0 .. 15:  (cmp [i],0x10 ; je)
68c9f7      movss xmm0,[spec + 4*i] ; divss xmm0,[0x8297ac] (500000.0) ; addss xmm0,level ; level = xmm0
68ca10  level = level / [0x7b89dc] (16.0)                  ; divss
68ca22  level = clamp(level, 0, 1.0)                       ; FUN_005457a0(level, 0, 0x3f800000)
        for each binding b (list at manager+0x48):
68ca80      Min = b[+4] (FUN_00689bc0) ; Max = b[+8] (FUN_00689be0)
68ca96      fld Min ; fsubr [Max] ; fmul [level] ; fadd [Min]   ; (Max − Min)·level + Min
68caab      var = FUN_00689b50(b)       ; asserts 'No spectrum parameter', returns b[+0]
            FUN_0068d680(var, value)    ; var[+0x2c] = value      (no clamp)
```
  `spec` is `music->vtbl[+0x20](0, 2)` (a float array; what it contains is another
  investigation's subject).
- Interpolation: `FUN_00691de0` computes the value (NOTES.md "The timeline evaluator");
  the store into `var[+0x2c]` for floats / `var+0x3c` for vectors was NOT READ here
  (the setter `FUN_0068d680` is `var[+0x2c] = arg`, whole function).

**Reading a parameter**: `FUN_0053f1a0(var)` = `fld dword ptr [var+0x2c]`; result in ST(0).

### 0.5 Where the show's duration comes from

`EffectManager+0x14` is written once, by the manager's constructor `FUN_0068b910`:

```
0068b953  mov   dword ptr [eax], 0x8297a8          ; vtable
0068b95c  movss xmm0, dword ptr [0x008297a4]       ; 0x431b0000 = 155.0
0068b964  movss dword ptr [ecx + 0x14], xmm0
```

A search of `out/wb.dis` for stores of the forms `MOV/MOVSS/FSTP dword ptr [reg+0x14],…`
in 0x68b000–0x68efff and 0x690000–0x69afff finds four: this one, 0x691a93 and 0x691d06
(interpolation objects — `FUN_00691cf0` is a one-line setter on a different class) and
0x69520c (`MOV [EDX+0x14],ECX`, an integer store, not examined). 0x68f000–0x68ffff and
stores through a computed pointer were not searched, so "written once" is PROVEN for
the constructor and a HYPOTHESIS for "nowhere else". It is a hard-coded **155.0 s**, not read from
`demo.xml` or `config.xml`. The editor has a "Demo duration:" field (string 0x7b8190,
referenced at 0x5d6b85); whether the editor can change +0x14 is NOT READ and does not
matter for the release run.

The comparison (PROVEN):

```
68c95a  call dword ptr [edx + 0x18]      ; music->vtbl[+0x18]() -> time in ST(0)
68c964  mov  eax, [ebp - 0x10]           ; manager
68c967  fld  dword ptr [eax + 0x14]      ; ST0 = 155.0, ST1 = time
68c96a  fxch st(1)                       ; ST0 = time, ST1 = 155.0
68c96c  fcompi st, st(1)                 ; compare time with 155.0
68c96e  fstp st(0)
68c970  jbe  0x68c9a6                    ; skip the throw when time <= 155.0
68c972  … "Exception 'Finish' occurred in file '.\NDS_EffectManager.cpp'" line 0xdb
```

So 'Finish' is raised in the first update whose time is **strictly greater than 155.0**.
The whole of `FUN_0068c900` is skipped while `FUN_0068c7f0()` returns 0 (68c934–68c940).

---

## Shared building blocks used by the effects below

Read only as far as needed to state arguments. Names in quotes are descriptions, not
established names.

| address | what the call does here | status |
|---------|-------------------------|--------|
| `FUN_0053ef30()` → `FUN_005aaa80(out, path)` | "load scene file" (scene manager singleton) | PROVEN call; body NOT READ |
| `FUN_0053ef30()` → `FUN_005aa9f0(out, name)` | "create empty scene named" (Morpher) | PROVEN call; body NOT READ |
| `scene.FUN_0059bbd0()` | returns the scene's root node | call only |
| `root.FUN_005a4130(out, name)` | **creates** a camera node (`FUN_0059a950`: `operator new(0x1dc)`) | PROVEN it allocates; not a lookup |
| `root.FUN_005a3ff0(out, name)` | **creates** a light node (`FUN_0059a720`: `operator new(400)`) | PROVEN it allocates |
| `root.FUN_005a3dd0(out, name)` | creates a particle-system node (`FUN_0059a450`) | call only |
| `root.FUN_005a4330(out, name, int, int, float, float)` | creates a plane model (`FUN_0059b530`) | call only |
| `scene.FUN_0059bef0(out, name)` | **finds** an existing node by name (the model from the XML) | decompile: lookup in a map |
| `scene.FUN_0059c5e0()` → `FUN_005afed0(out, path)` | "load material file" (logs "Reading material file: ") | PROVEN call |
| `model.FUN_005ae7a0(material)` | assign material to the model's surface (`FUN_005ae780` = model+0x174 surface, `FUN_00550800`) | PROVEN call chain |
| `node.FUN_005a3920(x, y, z)` / `FUN_005a3950(&v)` | set a Vec3 on the node — **position** | OBSERVED: equals `lightPosition` in f5 draws #1/#2 and g45 draw #2 |
| `node.FUN_005a39e0(a1, a2, a3)` | set a Vec3 — **rotation**; world rotation = `Rz(a1)·Ry(a2)·Rx(a3)` (row vectors, D3D) | OBSERVED: fits g45 draw #1 `worldTransform` to 1e-7 (see §7) and f5 draw #1 |
| `node.FUN_005a3aa0(s)` | set a Vec3 (s,s,s) — **uniform scale** | OBSERVED: f5 draw #1 `worldTransform` has scale 0.1 |
| `camera.FUN_005a1f30(x, y, z)` / `FUN_005a1f60(&v)` | set a Vec3 then `FUN_005a2c50` — camera **target** (by the parameter name "Camera Target") | HYPOTHESIS for the name; call PROVEN |
| `camera.FUN_005a20c0(r)` | camera **roll** (by the parameter name "Camera Roll"); stores sin(−r), cos(−r) at +0x134/+0x138, r at +0x140 | decompile |
| `camera.FUN_005a3970(out)` | copies the Vec3 at node+0x94 (the position set by 5a3920) | PROVEN (`param_1 + 0x25` dwords) |
| `light.FUN_005b21e0(r,g,b,a)` | colour at light+0x15c — **diffuse** | OBSERVED: `lightDiffuse [1 1 0.8 0]` f5 draw #1 |
| `light.FUN_005b2160(r,g,b,a)` | colour at light+0x14c | which uniform: UNKNOWN |
| `light.FUN_005b28f0(r)` | light+0x180 = r — **range** | OBSERVED: `lightInvRange` = 1/r (0.0002 for 5000, 0.001 for 1000) |
| `scene.FUN_0059baf0(cameraHandle)` | set the scene's active camera | call only |
| `scene.FUN_0059c660()` | per-frame scene update | call only |
| `scene.FUN_0059c6d0()` | render the scene | call only |
| `SurfaceMgr(FUN_0057c180).FUN_00581970(out, name, hw, hh, bool uv)` | builds a quad (below) | decompile |
| `new(0x3bc)` + `FUN_00565010(mat, name)` | new material, default shader "blinn" | decompile |
| `material.FUN_0053dbd0(shaderName)` | set the material's shader name | call only; OBSERVED effect: `ps Overlay.psh` |
| `material.FUN_00565bd0(slot, textureHandle)` | set texture in slot; slot 0 is `ambientMap` | OBSERVED in f25 #4, g45 #3/#4 |
| `material.FUN_00565960(r,g,b,a)` | colour → `materialAmbient` | OBSERVED f25 #4/#5 |
| `material.FUN_00566350(&S, &T)` | copies two Vec4 to material+0x80 / +0x90 — **bump texture matrix S/T** | PROVEN stores; OBSERVED `bumpTexMatrixS [4 0 0 0]` g45 #1 |
| `surface.FUN_00550800(material)` | assign material | call only |
| `surface.FUN_00550860(out)` | get the surface's material handle | call only |
| `surface.FUN_005508c0(&M)` | set the surface's own matrix (`FUN_00592a20`) | call only |
| `TextureMgr(FUN_0057c140).FUN_00571f80(out, name)` | get/load a texture by name | call only |
| `texture.FUN_0056b3f0()` | `*(u8*)(texture+0x44) = 0` | PROVEN; meaning UNKNOWN |
| `Matrix4f.FUN_00591da0()` | identity | GUIDE |
| `Matrix4f.FUN_00592770(sx, sy, sz)` | writes the diagonal | GUIDE |
| `Matrix4f.FUN_005926d0(x, y, z)` | writes m[3][0..2] | GUIDE |
| `Renderer.FUN_00588c60(&M)` | set world matrix | GUIDE |
| `Renderer.FUN_005898f0(surface)` | render an overlay surface | GUIDE |
| `Renderer.FUN_00589850(surface)` | render a surface (Morpher); sets renderer+0x134 = 4 during, 5 after | decompile; body NOT READ |

**The quad `FUN_00581970(out, name, hw, hh, uv)`** (decompile, no arithmetic beyond
negation): 4 vertices, 2 triangles, 6 uint16 indices `3,1,0, 2,3,0`; positions
v0 = (−hw, +hh, 0), v1 = (+hw, +hh, 0), v2 = (−hw, −hh, 0), v3 = (+hw, −hh, 0); if `uv`:
texcoord set 0 = v0 (0,0), v1 (1,0), v2 (0,1), v3 (1,1). So `hw`, `hh` are HALF sizes in
the overlay's (−1…1) space (drawn with `Ortho.vsh`; that mapping is OBSERVED, not read).

Asset file names are passed exactly as written in the binary; the files on disk differ
in case (`.\materials\ugly.xml` vs `Ugly.xml`, `.\misc\Frame4.png` vs `frame4.png`,
`.\scenes\squidy2.xml` vs `Squidy2.xml`). The original runs on a case-insensitive file
system; a port's asset table must map them explicitly.

---

## 6. UglyObject — ctor `FUN_00532420`, frame `FUN_00532bd0` (vtable 0x7b1770)

### Members

| offset | content | set at |
|--------|---------|--------|
| +0x04 | scene `.\scenes\squidy1.xml` | 532561–5325b5 |
| +0x40 | Var "Target" | 5324d9–53250e |
| +0x44 | Var "Pos" | 53251d–532552 |
| +0x48 | camera "Cam" (created) | 53280b–53286f |
| +0x50 | model "Hedra01" (found in the scene) | 532a2c–532ab5 |
| +0x58 | light "Light1" (created) | 5328c4–532928 |
| +0x60 | light "Light2" (created) | 53298b–5329ef |
| +0x68 | particle system "Smoke" (created) | 5325d8–53263c |

### Constructor, in order (PROVEN; listing 0x532444–0x532b99)

```
Effect::Effect("UglyObject")
Var "Target" = addFloat("Target", -200.0 (0xc3480000), 200.0 (0x43480000), 10.0 (0x41200000))   -> this+0x40
Var "Pos"    = addFloat("Pos",    -200.0 (0xc3480000), 200.0 (0x43480000), 30.0 (0x41f00000))   -> this+0x44
scene  = load ".\scenes\squidy1.xml"                         -> this+0x04
smoke  = scene.root.FUN_005a3dd0("Smoke")                    -> this+0x68
smoke.FUN_005b4a20(0.9   (0x3f666666))
smoke.FUN_005b4a90(20.0  (0x41a00000))
smoke.FUN_005b4ab0(0.5   (0x3f000000))
smoke.FUN_005b48e0(2.0   (0x40000000))
smoke.FUN_005b4920(4.0   (0x40800000))
smoke.FUN_005b4b60(0.2   (0x3e4ccccd))
smoke.FUN_005b4860(10.0  (0x41200000))
smoke.FUN_005b49e0(4.0   (0x40800000))
smoke.FUN_005b4ba0(-10.0 (0xc1200000))
smoke.FUN_005b4c20(&Color4(0.1 (0x3dcccccd), 0.2 (0x3e4ccccd), 0.1 (0x3dcccccd), 0.1 (0x3dcccccd)))   ; FUN_0053cea0, pushes 0.1,0.1,0.2,0.1
smoke.FUN_005b4c70(&static 0x8a0404)        ; static 4-float built as (0, 0, 0, 1.0) by the initialiser at 0x765670
smoke.FUN_005b4810(&Vec3(0, 0, 0))          ; FUN_0053cfb0(0,0,0)
smoke.FUN_005b4650(texture "particle04.jpg")            ; TextureMgr.FUN_00571f80
cam    = scene.root.FUN_005a4130("Cam")                      -> this+0x48
cam.FUN_005a1f30(0, 0, 0)
cam.FUN_005a20c0(0)
light1 = scene.root.FUN_005a3ff0("Light1")                   -> this+0x58
light1.FUN_005b21e0(1.0, 1.0, 0.8 (0x3f4ccccd), 0)           ; pushes 0, 0.8, 1.0, 1.0
light1.FUN_005b28f0(5000.0 (0x459c4000))
light2 = scene.root.FUN_005a3ff0("Light2")                   -> this+0x60
light2.FUN_005b28f0(5000.0 (0x459c4000))                     ; no colour call: stays at its default
hedra  = scene.FUN_0059bef0("Hedra01") (via FUN_00545850)    -> this+0x50
mat    = scene.FUN_0059c5e0().FUN_005afed0(".\materials\ugly.xml")
hedra.FUN_005ae7a0(mat)
scene.FUN_0059baf0(cam)
```

The scene file contributes one model node "Hedra01" (position 0, rotation 0, scale 1,
10082 vertices / 60480 indices, `CastShadow="true"`) under the root "MaxScene"; it has
no light or camera of its own (read from `scenes/squidy1.xml`).

OBSERVED in f5 (draws #0–#3): Hedra01 drawn once with `Ambient` and once per light with
`Interaction`; `lightDiffuse` = [1 1 0.8 0] for Light1 and [1 1 1 1] for Light2 (the
default); `lightInvRange` 0.0002 = 1/5000 for both; material maps 059metal.jpg /
040metal.jpg / tegels_bump.png, shininess 5, as `materials/Ugly.xml` says; particles
drawn last with `particle04.jpg`, additive (SRCBLEND=2, DESTBLEND=2), ZWRITE off.

### Per-frame `FUN_00532bd0(this, float t)` (t = local time, [ebp+8])

Constants: `0x7b17ac` = 0.5; `0x7ac020` = π; `0x7b17a8` = 2.2 (0x400ccccd);
`0x7b17a4` = 1000.0; `0x7b1554` = 2.0; `0x7b1558` = 1.2 (0x3f99999a);
`0x7b16f0` = 700.0; `0x7b156c` = 0.6 (0x3f19999a); `0x7b17a0` = 80.0.

```
1  hedra.FUN_005a39e0(0, 0, f32(0.5 · π))                    ; rotation, every frame the same
2  hedra.FUN_005a3aa0(0.1 (0x3dcccccd))                      ; uniform scale
3  light1.FUN_005a3920(0, 1000.0 (0x447a0000), 0)
4  z2 = f32( cos(f32(t · 2.2)) · 1000.0 )                    ; computed and pushed FIRST  (arg 3)
   y2 = f32( sin(f32(f32(2.0 · t) · 1.2)) · 1000.0 )         ; second                     (arg 2)
   x2 = f32( sin(f32(t · 2.2)) · 700.0 )                     ; third                      (arg 1)
   light2.FUN_005a3920(x2, y2, z2)
5  a = f32(t · 0.6)                                          ; stored to [ebp-0x18]
6  target = FUN_0053f1a0(this[+0x40])                        ; "Target", stored float
   cam.FUN_005a1f30(0, target, 0)
7  pos = FUN_0053f1a0(this[+0x44])                           ; "Pos", stored float
   cz = f32( cos(a) · 80.0 )                                 ; computed first (arg 3)
   cx = f32( sin(a) · 80.0 )                                 ; computed after `pos` is pushed (arg 1)
   cam.FUN_005a3920(cx, pos, cz)
8  scene.FUN_0059baf0(cam)
9  scene.FUN_0059c660()
10 scene.FUN_0059c6d0()
```

Listing for steps 4–7:

```
532c46: fld  dword ptr [ebp + 0x8]
532c49: fmul dword ptr [0x7b17a8]        ; t * 2.2
532c4f: push ecx ; fstp dword ptr [esp]
532c53: call ->53bf50                    ; cos
532c5b: fmul dword ptr [0x7b17a4]        ; * 1000
532c61: push ecx ; fstp dword ptr [esp]  ; arg 3
532c65: fld  dword ptr [0x7b1554]        ; 2.0
532c6b: fmul dword ptr [ebp + 0x8]       ; * t
532c6e: fmul dword ptr [0x7b1558]        ; * 1.2
532c74: push ecx ; fstp dword ptr [esp]
532c78: call ->53bfe0                    ; sin
532c80: fmul dword ptr [0x7b17a4]        ; * 1000
532c86: push ecx ; fstp dword ptr [esp]  ; arg 2
532c8a: fld  dword ptr [ebp + 0x8]
532c8d: fmul dword ptr [0x7b17a8]        ; t * 2.2
532c97: call ->53bfe0                    ; sin
532c9f: fmul dword ptr [0x7b16f0]        ; * 700
532ca5: push ecx ; fstp dword ptr [esp]  ; arg 1
532ca9: mov ecx,[ebp-0x20] ; add ecx,0x60 ; call ->53e320 ; mov ecx,eax
532cb6: call ->5a3920                    ; light2
532cbb: fld  dword ptr [ebp + 0x8]
532cbe: fmul dword ptr [0x7b156c]        ; t * 0.6
532cc4: fstp dword ptr [ebp - 0x18]      ; a
532cca: mov ecx,[eax+0x40] ; call ->53f1a0 ; fstp [ebp-0x14]     ; Target
532cd5: push 0 ; push [ebp-0x14] ; push 0 ; (cam = this+0x48) ; call ->5a1f30
532cf2: mov ecx,[edx+0x44] ; call ->53f1a0 ; fstp [ebp-0x10]     ; Pos
532cfd: push [ebp-0x18] ; call ->53bf50 ; fmul [0x7b17a0] ; push ; fstp [esp]   ; cos(a)*80 = arg 3
532d13: push [ebp-0x10]                                                         ; Pos       = arg 2
532d17: push [ebp-0x18] ; call ->53bfe0 ; fmul [0x7b17a0] ; push ; fstp [esp]   ; sin(a)*80 = arg 1
532d2d: (cam) ; call ->5a3920
```

### Timeline parameters

- "Pos" → the camera's Y coordinate (step 7). "Target" → the Y of the camera target
  (step 6). Both are overwritten by the `Interpolation` elements in `demo.xml`
  (0.404894–11.5394 s: 11.6992 → 45.1253; 0.531423–11.1598 s: 0.557098 → 22.8412).
  Before any interpolation applies they are 30.0 and 10.0.

### Verified numerically

Recording f5 (local t = 1.0: see "Local time in the recordings" at the end):

| quantity | spec, float32 | recorded (f5) |
|----------|---------------|---------------|
| Light2 position | (565.94745, 675.46313, −588.50116) | `lightPosition` draw #2 = [565.9474 675.4631 −588.5012] |
| Light1 position | (0, 1000, 0) | draw #1 [0 1000 0] |
| camera (sin 0.6·80, Pos, cos 0.6·80) | (45.171398, 25.493839, 66.026848), Pos from the interpolation at show time 5.0 | `osViewPosition` = [4.51714 6.602685 −2.549384] = (x, z, −y)/10 in Hedra's object space |
| Hedra world matrix | scale 0.1, rotation a3 = f32(0.5π) | `worldTransform` [0.1 0 0 0] [0 −4.371139e-9 0.1 0] [0 −0.1 −4.371139e-9 0]: 0.1·cos(f32(π/2)) = −4.371139e-9 |

f25 and f33 show the same Light2 position and camera x/z (local t = 1.0 again) with
`osViewPosition.z` = −4.512531, i.e. Pos = 45.1253, the interpolation's stop value.

---

## 1. Lyrics — ctor `FUN_0052f470(this, name, texName)`, frame `FUN_0052f890` (vtable 0x7b1384)

### Members

| offset | content |
|--------|---------|
| +0x40 | Var "Hop" |
| +0x44 | texture handle (the lyric image) |
| +0x4c | a second texture handle, default-constructed (`FUN_0053db10`) and never assigned in the ctor or frame |
| +0x54 | quad surface |

### Constructor (PROVEN; listing 0x52f4a6–0x52f841)

```
Effect::Effect(name)
Var "Hop" = addFloat("Hop", 0, 1.0 (0x3f800000), 0)                      -> this+0x40
path = ".\misc\" + texName + ".png"          ; FUN_00542460 then FUN_00542500, strings 0x7b1370, 0x7b1368
tex  = TextureMgr.FUN_00571f80(path)                                     -> this+0x44
tex.FUN_0056b3f0()                           ; tex[+0x44] = 0
quad = SurfaceMgr.FUN_00581970("LyricsQuad", 1.0 (0x3f800000), 0.2 (0x3e4ccccd), true)   -> this+0x54
mat  = new Material("Lyrics")                ; FUN_00565010
mat.FUN_0053dbd0("Overlay")
mat.FUN_00565bd0(0, tex)
mat.FUN_00565960(1.0, 1.0, 1.0, 1.0)
quad.FUN_00550800(mat)
```

Texture files: text1…text5.png, 512×100 RGBA (text1 checked with `file`).

### Per-frame `FUN_0052f890(this, float t)`

Constants: `0x7b13a4` = 2.3 (0x40133333); `0x7b13b0` = 1.8 (0x3fe66666);
`0x7b13ac` = 0.2 (0x3e4ccccd); `0x7b13a8` = 0.8 (0x3f4ccccd).

```
M = identity                                             ; FUN_00591da0
sy = f32( f32( sin(f32(t · 1.8)) · 0.2 ) + 0.8 )         ; computed first (arg 2)
sx = f32( f32( sin(f32(t · 2.3)) · 0.2 ) + 0.8 )         ; computed second (arg 1)
M.FUN_00592770(sx, sy, 1.0)                              ; diagonal
hop = FUN_0053f1a0(this[+0x40])
M.FUN_005926d0(0, hop, 0)                                ; translation row
quad.FUN_005508c0(&M)
Renderer.FUN_00588c60(&M)
Renderer.FUN_005898f0(quad)
```

```
52f8a1: push 0x3f800000                  ; arg 3 = 1.0
52f8a6: fld  dword ptr [ebp + 0x8]
52f8a9: fmul dword ptr [0x7b13b0]        ; t * 1.8
52f8b3: call ->53bfe0                    ; sin
52f8bb: fmul dword ptr [0x7b13ac]        ; * 0.2
52f8c1: fadd dword ptr [0x7b13a8]        ; + 0.8
52f8c7: push ecx ; fstp dword ptr [esp]  ; arg 2
52f8cb: fld  dword ptr [ebp + 0x8]
52f8ce: fmul dword ptr [0x7b13a4]        ; t * 2.3
52f8d8: call ->53bfe0                    ; sin
52f8e0: fmul dword ptr [0x7b13ac]
52f8e6: fadd dword ptr [0x7b13a8]
52f8ec: push ecx ; fstp dword ptr [esp]  ; arg 1
52f8f0: lea ecx,[ebp-0x40] ; call ->592770
52f8f8: push 0x0                         ; arg 3
52f8fd: mov ecx,[eax+0x40] ; call ->53f1a0 ; push ecx ; fstp [esp]   ; arg 2 = Hop
52f909: push 0x0                         ; arg 1
52f90b: lea ecx,[ebp-0x40] ; call ->5926d0
```

### Timeline parameter

"Hop" is the quad's vertical translation. Only "Ich lieb dich" (Max 0.6) and
"Ich brauch dich" (Max 0.605519) have a spectrum binding; for "Ich will dich", "Nicht",
"Verlieren" Hop stays 0.

### Verified

Nothing numerically: no recording with a Lyrics effect existed when this was written
(g95/g100/g108 pending). Blend mode and the on-screen sign of +Y are therefore UNKNOWN.

---

## 2. Flash — ctor `FUN_0052f140`, frame `FUN_0052f3c0` (vtable 0x7b1338)

Members: +0x40 Var "Strength"; +0x44 quad surface.

### Constructor (PROVEN; listing 0x52f16e–0x52f385)

```
Effect::Effect("Flash")
Var "Strength" = addFloat("Strength", 0, 1.0 (0x3f800000), 1.0 (0x3f800000))     -> this+0x40
quad = SurfaceMgr.FUN_00581970("LyricsQuad", 1.0 (0x3f800000), 1.0 (0x3f800000), true)   -> this+0x44
mat  = new Material("Flash")
mat.FUN_0053dbd0("Overlay")
quad.FUN_00550800(mat)                       ; no texture is assigned
```

(The quad's name really is "LyricsQuad", string 0x7b1318, the same one Lyrics uses.)

### Per-frame `FUN_0052f3c0(this, float t)` — t is not used

```
s = FUN_0053f1a0(this[+0x40])                ; fstp [ebp-0x10]
quad.material.FUN_00565960(s, s, s, s)       ; 52f412–52f42c: four pushes of [ebp-0x10]
Renderer.FUN_005898f0(quad)
```

No world matrix is set and the surface matrix is never touched.

### Timeline parameter

"Strength" is bound to the spectrum with Min 0, Max 0.74604 and becomes all four
components of the material colour.

### Verified

f25 draw #5 and f33 draw #4: `Ortho.vsh`/`Overlay.psh`, `worldTransform` identity (even
though Wunderbar set a scaled renderer world matrix just before in f25 — so the uniform
does not come from `Renderer.FUN_00588c60` alone; OBSERVED), `ambientMap` =
`AmbientMap_Identity` 1×1 (no texture assigned, as read), `materialAmbient` =
[0.08353891 ×4] (f25) and [0.134035 ×4] (f33) = Strength; additive blend
(SRCBLEND=2, DESTBLEND=2), ZENABLE=0. The Strength VALUES are not checked here (they
depend on the spectrum).

---

## 3. Wunderbar — ctor `FUN_0052ec50`, frame `FUN_0052ef60` (vtable 0x7b12c8)

Members: +0x40 quad surface; +0x48 Var "Intensity".

### Constructor (PROVEN; listing 0x52ec7e–0x52ef1b)

```
Effect::Effect("Wunderbar")
Var "Intensity" = addFloat("Intensity", 0, 1.0 (0x3f800000), 1.0 (0x3f800000))   -> this+0x48
quad = SurfaceMgr.FUN_00581970("Nein", 0.7 (0x3f333333), 0.7 (0x3f333333), true) -> this+0x40
tex  = TextureMgr.FUN_00571f80(".\misc\wunderbar.png")
tex.FUN_0056b3f0()
tex.vtbl[+0x1c]()                            ; NOT READ
mat  = new Material("Wonder")
mat.FUN_00565bd0(0, tex)
mat.FUN_0053dbd0("Overlay")
quad.FUN_00550800(mat)
```

### Per-frame `FUN_0052ef60(this, float t)`

Constants: `0x7b1314` = 2.256 (0x4010624e); `0x7b1310` = 0.3 (0x3e99999a);
`0x7b130c` = 1.0; `0x7b1308` = 3.0.

```
M = identity
sy = f32( f32( sin(f32(t · 2.256)) · 0.3 ) + 1.0 )           ; computed first  (arg 2)
sx = f32( f32( (−cos(f32(3.0 · t))) · 0.3 ) + 1.0 )          ; computed second (arg 1)
M.FUN_00592770(sx, sy, 1.0)
quad.FUN_005508c0(&M)
Renderer.FUN_00588c60(&M)
i = FUN_0053f1a0(this[+0x48])
quad.material.FUN_00565960(i, i, i, i)
quad.material.FUN_005423d0("worldTransform", M)              ; a by-value Matrix4f copy (FUN_00592170 into 0x40 bytes of stack)
Renderer.FUN_005898f0(quad)
```

```
52ef8c: push 0x3f800000                  ; arg 3 = 1.0
52ef91: fld  dword ptr [ebp + 0x8]
52ef94: fmul dword ptr [0x7b1314]        ; t * 2.256
52ef9e: call ->53bfe0                    ; sin
52efa6: fmul dword ptr [0x7b1310]        ; * 0.3
52efac: fadd dword ptr [0x7b130c]        ; + 1.0
52efb2: push ecx ; fstp dword ptr [esp]  ; arg 2
52efb6: fld  dword ptr [0x7b1308]        ; 3.0
52efbc: fmul dword ptr [ebp + 0x8]       ; * t
52efc3: call ->53bf50                    ; cos
52efcb: fchs
52efcd: fmul dword ptr [0x7b1310]        ; * 0.3
52efd3: fadd dword ptr [0x7b130c]        ; + 1.0
52efd9: push ecx ; fstp dword ptr [esp]  ; arg 1
52efdd: lea ecx,[ebp-0x54] ; call ->592770
```

### Timeline parameter

"Intensity" (interpolated 0 → 1 over 19.7653–21.781 s) is the material colour, all
four components.

### Verified

f25 draw #4, local t = 1.0: spec gives sx = 1.2969978, sy = 1.2322870; recorded
`worldTransform` = [1.296998 0 0 0] [0 1.232287 0 0] [0 0 1 0] [0 0 0 1].
`materialAmbient` = [1 1 1 1] (Intensity after its interpolation), `ambientMap` =
`.\misc\wunderbar.png` 512×100, `Ortho.vsh`/`Overlay.psh`, additive
(SRCBLEND=2, DESTBLEND=2), ZENABLE=0.

---

## 4. Overlay ("Frame" … "Frame4") — ctor `FUN_0052f960(this, name)`, frame `FUN_0052fd20` (vtable 0x7b13d4)

Members: +0x44 texture handle; +0x4c quad surface. No parameters.

### Constructor (PROVEN; listing 0x52f996–0x52fcd5)

```
Effect::Effect(name)
path = ".\misc\" + name + ".png"             ; the EFFECT NAME is the file stem
tex  = TextureMgr.FUN_00571f80(path)                                     -> this+0x44
tex.FUN_0056b3f0()
quad = SurfaceMgr.FUN_00581970("GreetQuad", 1.0 (0x3f800000), 1.0 (0x3f800000), true)   -> this+0x4c
mat  = new Material("Overlay")
mat.FUN_0053dbd0("MulOverlay")               ; string 0x7b13b4
mat.FUN_00565bd0(0, tex)
mat.FUN_00565960(1.0, 1.0, 1.0, 1.0)
quad.FUN_00550800(mat)
```

### Per-frame `FUN_0052fd20(this, float t)` — the whole function

```
Renderer.FUN_005898f0(quad)                  ; 52fd2a add ecx,0x4c ; ->53d6c0 ; push eax ; Renderer ; ->5898f0
```

### Verified

g45 draw #4: full-screen quad, `ambientMap` = `.\misc\Frame4.png` 800×600,
`materialAmbient` [1 1 1 1], `worldTransform` identity, `vs Ortho.vsh`,
`ps Overlay.psh`, ZENABLE=0, **SRCBLEND=4, DESTBLEND=3** (D3DBLEND_INVSRCCOLOR /
D3DBLEND_SRCCOLOR as recorded numbers). OBSERVED: the shader NAME "MulOverlay" selects
this blend state while the pixel shader file is still Overlay.psh; the mapping from
shader name to blend state and file is NOT READ.

---

## 5. Greets — ctor `FUN_0052fd50`, frame `FUN_00530140` (vtable 0x7b1420)

Members: +0x40 Var "Brightness"; +0x44 array of 13 texture handles (`FUN_0053e140(13)`);
+0x54 quad surface.

### Constructor (PROVEN; listing 0x52fd7e–0x530110)

```
Effect::Effect("Greets")
Var "Brightness" = addFloat("Brightness", 0, 1.0 (0x3f800000), 1.0 (0x3f800000))   -> this+0x40
for i = 0 .. 12:                                             ; cmp [i],0xd ; je
    path = ".\misc\greet" + decimal(i + 1) + ".png"          ; FUN_005425a0(i+1) -> FUN_005455b0 -> FUN_00542500
    tex  = TextureMgr.FUN_00571f80(path)
    tex.FUN_0056b3f0()
    tex.vtbl[+0x1c]()                                        ; NOT READ
    textures[i] = tex                                        ; FUN_0053e200(i) / FUN_0053d8f0
quad = SurfaceMgr.FUN_00581970("GreetQuad", 0.8 (0x3f4ccccd), 0.3 (0x3e99999a), true)   -> this+0x54
mat  = new Material("Greet")
mat.FUN_0053dbd0("Overlay")
quad.FUN_00550800(mat)
```

So the textures are greet1.png … greet13.png in index order 0 … 12. (The directory also
holds greet2a.png / greet2b.png; they are not loaded.) greet1.png is 256×40 RGBA.

### Per-frame `FUN_00530140(this, float t)`

Constants: `0x7b144c` = 120.0; `0x7b1448` = 199.0; `0x7ac020` = π.

```
f    = f32( f32(t / 120.0) · 199.0 )             ; fst [ebp-0x14]; the same ST(0) goes to ftol
n    = ftol(f)                                   ; FUN_006bfc9c
idx  = n % 13                                    ; cdq ; idiv 13 ; remainder (signed)
tex  = textures[idx]
frac = f32( f − (float)ftol(f) )                 ; FUN_0053bfa0(f): `fsubr dword ptr [ebp+8]`
s    = f32( sin( f32(frac · π) ) )               ; fstp [ebp-0x3c]
b    = f32( Brightness · s )                     ; FUN_0053f1a0 then `fmul dword ptr [ebp-0x3c]`
quad.material.FUN_00565bd0(0, tex)
quad.material.FUN_00565960(b, b, b, b)
Renderer.FUN_005898f0(quad)
```

```
53015e: fld  dword ptr [ebp + 0x8]
530161: fdiv dword ptr [0x7b144c]        ; t / 120
530167: fmul dword ptr [0x7b1448]        ; * 199
53016d: fst  dword ptr [ebp - 0x14]      ; f (not popped)
530170: call ->6bfc9c                    ; ftol
530175: mov  [ebp-0x10], eax
53017b: cdq
53017c: mov  ecx, 0xd
530181: idiv ecx
530183: mov  [ebp-0x10], edx             ; idx = n % 13
…
5301a5: mov eax,[ebp-0x14] ; push eax ; call ->53bfa0     ; frac(f)
5301b1: fmul dword ptr [0x7ac020]        ; * π
5301bb: call ->53bfe0                    ; sin
5301c0: fstp dword ptr [ebp - 0x3c]
5301c9: mov ecx,[ecx+0x40] ; call ->53f1a0
5301d1: fmul dword ptr [ebp - 0x3c]
5301d4: fstp dword ptr [ebp - 0x18]      ; b

53bfa0: … call ->53bfc0 (fld [ebp+8]; call 6bfc9c; fild result)
53bfaf: fsubr dword ptr [ebp + 0x8]      ; arg − (float)ftol(arg)
```

`FUN_006bfc9c` is the MSVC `_ftol2` pattern (`fistp qword` then a correction by the
sign of the remainder) → truncation toward zero; for t ≥ 0 it equals floor. The body
after 0x6bfccb was not read to the end — HYPOTHESIS that it is exact truncation in
every case; it is the same routine the rest of the program uses.

One greet lasts 120/199 s (≈ 0.603 s); the 13 textures cycle with period 13·120/199 s;
brightness follows a half sine over each greet. No world matrix is set in this
function: the quad is drawn with whatever the surface matrix is (identity, never
written) — see the Flash note on `worldTransform`.

### Timeline parameter

"Brightness" is not referenced by `demo.xml`; it stays 1.0.

### Verified

Nothing numerically (g128 pending). Blend state UNKNOWN until then (HYPOTHESIS: the
same additive state as the other "Overlay" materials).

---

## 7. Environment — ctor `FUN_00531450`, frame `FUN_00531a20` (vtable 0x7b1610)

### Members

| offset | content |
|--------|---------|
| +0x04 | scene `.\scenes\environment.xml` |
| +0x40 | Vec3 Var "Camera Target" |
| +0x44 | Vec3 Var "Camera Pos" |
| +0x48 | Var "Camera Roll" |
| +0x4c | Var "Punch" |
| +0x50 | camera "EnvCam" (created) |
| +0x58 | model "Hedra03" (found) |
| +0x60 | light "Light1" (created) |

### Constructor (PROVEN; listing 0x531474–0x5319e9)

```
Effect::Effect("Environment")
Var "Punch"         = addFloat("Punch", 0, 300.0 (0x43960000), 0)                         -> this+0x4c
Var "Camera Target" = addVec3("Camera Target", &static 0x8a0418 = (0,0,0))                -> this+0x40
Var "Camera Pos"    = addVec3("Camera Pos", &Vec3(0, 0, 200.0 (0x43480000)))              -> this+0x44
Var "Camera Roll"   = addFloat("Camera Roll", f32(−π), π, 0)                              -> this+0x48
        ; 5315c1 push 0 ; 5315c3 push [0x7ac020] ; 5315ca fld [0x7ac020] ; fchs ; push ; fstp [esp]
scene  = load ".\scenes\environment.xml"                                                  -> this+0x04
cam    = scene.root.FUN_005a4130("EnvCam")                                                -> this+0x50
cam.FUN_005a1f30(0, 0, 0)
cam.FUN_005a20c0(0)
light1 = scene.root.FUN_005a3ff0("Light1")                                                -> this+0x60
light1.FUN_005a3920(0, 0, 0)
light1.FUN_005b2160(1.0, 1.0, 1.0, 1.0)              ; the colour at light+0x14c
light1.FUN_005b28f0(1000.0 (0x447a0000))
hedra  = scene.FUN_0059bef0("Hedra03")                                                    -> this+0x58
hedra.FUN_005ae780()->vtbl[+0x18]()                  ; on the model's surface (model+0x174); Surface vtable slot +0x18 = FUN_00550910, NOT READ
mat    = scene.FUN_0059c5e0().FUN_005afed0(".\materials\environment.xml")
mat.FUN_00566350( &(static 0x8a0448 · 4.0), &(static 0x8a045c · 4.0) )
        ; FUN_0053d2f0(out, 4.0 (0x40800000)) with ECX = 0x8a0448 = (1,0,0,0) and 0x8a045c = (0,1,0,0)
        ; (statics built by the initialisers at 0x7656f0 / 0x765710) -> S = (4,0,0,0), T = (0,4,0,0)
hedra.FUN_005ae7a0(mat)
scene.FUN_0059baf0(cam)
```

`scenes/environment.xml` itself contains (read from the file): model "Hedra03"
(position 0, rotation 0, **scale 3.84934**, 12300 vertices / 74148 indices), a point
light "Omni01" (position (−86.0762, −106.17, −73.6575), Range 1000) and a camera
"cam01" (not used: the effect makes "EnvCam" active). So the scene has TWO lights.

### Per-frame `FUN_00531a20(this, float t)`

Constants: `0x7b1644` = 0.3754 (0x3ec0346e); `0x7b1640` = 0.7 (0x3f333333); π.

```
1  a3 = t                                                    ; pushed first (arg 3)
   a2 = f32( cos(f32(t · 0.3754)) · π )                      ; arg 2
   a1 = f32( sin(f32(t · 0.7)) · π )                         ; arg 1
   hedra.FUN_005a39e0(a1, a2, a3)
2  cam.FUN_005a20c0( FUN_0053f1a0(this[+0x48]) )             ; "Camera Roll"
3  p = copy of the Vec3 at FUN_0053f210(this[+0x44])         ; "Camera Pos" value (FUN_0053cff0 copy into [ebp-0x18])
   p.z = f32( Punch + p.z )                                  ; FUN_0053f1a0(this[+0x4c]) ; fadd [ebp-0x10] ; fstp [ebp-0x10]
   cam.FUN_005a3950(&p)                                      ; position
4  cam.FUN_005a1f60( FUN_0053f210(this[+0x40]) )             ; "Camera Target" value
5  light1.FUN_005a3950( cam.FUN_005a3970(&tmp) )             ; Light1 position := the camera position just set
6  scene.FUN_0059baf0(cam)
7  scene.FUN_0059c660()
8  scene.FUN_0059c6d0()
```

```
531a3e: mov eax,[ebp+0x8] ; push eax         ; arg 3 = t
531a42: fld  dword ptr [ebp + 0x8]
531a45: fmul dword ptr [0x7b1644]            ; t * 0.3754
531a4f: call ->53bf50                        ; cos
531a57: fmul dword ptr [0x7ac020]            ; * π
531a5d: push ecx ; fstp dword ptr [esp]      ; arg 2
531a61: fld  dword ptr [ebp + 0x8]
531a64: fmul dword ptr [0x7b1640]            ; t * 0.7
531a6e: call ->53bfe0                        ; sin
531a76: fmul dword ptr [0x7ac020]            ; * π
531a7c: push ecx ; fstp dword ptr [esp]      ; arg 1
531a80: (this+0x58) ; call ->5a39e0
…
531ab6: mov ecx,[edx+0x44] ; call ->53f210 ; push eax ; lea ecx,[ebp-0x18] ; call ->53cff0   ; p = Camera Pos
531aca: mov ecx,[eax+0x4c] ; call ->53f1a0                                                  ; Punch
531ad2: fadd dword ptr [ebp - 0x10]          ; + p.z   ([ebp-0x18] is x, -0x14 y, -0x10 z)
531ad5: fstp dword ptr [ebp - 0x10]
```

### Timeline parameters

- "Punch": spectrum binding Min 0, Max 37.5575 → added to the camera's Z.
- "Camera Target": two Vector3 interpolations in `demo.xml` (38.7558–41.919 s: 0 → 0;
  71.5226–77.1859 s: (0,0,0) → (0,150,0), the latter after the effect has stopped).
- "Camera Pos" and "Camera Roll" are not in `demo.xml`: (0,0,200) and 0.

### Verified numerically (g45, show time 45.0, local t = 6.0)

- **Rotation convention.** With a1 = f32(sin(f32(6·0.7))·π), a2 = f32(cos(f32(6·0.3754))·π),
  a3 = 6, the recorded `worldTransform` of draw #1, divided by 3.84934, equals
  `Rz(a1)·Ry(a2)·Rx(a3)` to 9.8e-8 (max abs element error), where
  `Rx(a) = [1 0 0][0 c s][0 −s c]`, `Ry(a) = [c 0 −s][0 1 0][s 0 c]`,
  `Rz(a) = [c s 0][−s c 0][0 0 1]` (row-vector convention). It is the ONLY one of the
  6 axis assignments × 6 orders × 8 sign patterns that fits, and only at t = 6.0 on a
  0.05 s grid from 0 to 7 s. OBSERVED fit; the code that builds the matrix was not read.
  The 3.84934 is the node scale from the XML (the effect never calls the scale setter).
- Camera at (0, 0, 217.8514) = (0, 0, 200 + Punch): `lightPosition` of draw #2 is
  [0 0 217.8514] (Light1 = camera position, step 5) and the projection row 3 of the
  morph particles confirms z. Punch itself (17.8514) is the spectrum value, unchecked.
- Draw #1 is lit by Omni01 from the XML: `lightPosition` [−86.0762 −106.17 −73.6575],
  `lightInvRange` 0.001. Draw #2 by Light1: `lightInvRange` 0.001 (range 1000),
  `lightDiffuse` [1 1 1 1].
- `bumpTexMatrixS` = [4 0 0 0], `bumpTexMatrixT` = [0 4 0 0]; diffuse/specular texture
  matrices identity: `FUN_00566350` sets the BUMP texture matrix.
- Material maps as in `materials/Environment.xml`: 040metal.jpg / 059metal.jpg /
  dier.png, shininess 5.

---

## 8. Squidy — ctor `FUN_00531bb0`, frame `FUN_005322b0` (vtable 0x7b16c8)

### Members

| offset | content |
|--------|---------|
| +0x04 | scene `.\scenes\squidy2.xml` |
| +0x40 | Var "Punch" |
| +0x44 | camera "SquidCam" (created) |
| +0x4c | model "Hedra02" (found) |
| +0x54 | light "Light1" (created) |
| +0x5c | model "ShadowPlane" (created) |

### Constructor (PROVEN; listing 0x531bd4–0x532278)

```
Effect::Effect("Squidy")
Var "Punch" = addFloat("Punch", 0, 500.0 (0x43fa0000), 0)                -> this+0x40
scene  = load ".\scenes\squidy2.xml"                                     -> this+0x04
cam    = scene.root.FUN_005a4130("SquidCam")                             -> this+0x44
cam.FUN_005a1f30(0, 0, 0)
cam.FUN_005a20c0(0)
light1 = scene.root.FUN_005a3ff0("Light1")                               -> this+0x54
light1.FUN_005b28f0(4000.0 (0x457a0000))
light1.vtbl[+0x1c]()                 ; Light vtable slot +0x1c = FUN_005b1c70, logs "Finding interactions for light: " — NOT READ further
hedra  = scene.FUN_0059bef0("Hedra02")                                   -> this+0x4c
hedra.surface(FUN_005ae740 -> model+0x174).FUN_00552d20()                ; NOT READ
hedra.surface.FUN_00552ae0()                                             ; NOT READ
mat    = scene.FUN_0059c5e0().FUN_005afed0(".\materials\squid.xml")
hedra.FUN_005ae7a0(mat)
plane  = scene.root.FUN_005a4330("ShadowPlane", 10, 10, 2200.0 (0x45098000), 2200.0 (0x45098000))   -> this+0x5c
        ; pushes: 0x45098000, 0x45098000, 0xa, 0xa, &name, &out
plane.FUN_005ae910(0)                ; arg 0 -> FUN_005ae960: model[+0x125] = 0 and its interaction list is unlinked
plane.FUN_005a3920(0, 0, −500.0 (0xc3fa0000))
mat2   = scene.FUN_0059c5e0().FUN_005afed0(".\materials\plane.xml")
mat2.FUN_00566350( &(0x8a0448 · 2.0), &(0x8a045c · 2.0) )                ; bump texture matrix S = (2,0,0,0), T = (0,2,0,0)
plane.FUN_005ae7a0(mat2)
scene.FUN_0059baf0(cam)
```

`scenes/Squidy2.xml`: model "Hedra02", position (0.2849, 0, −0.854701), rotation 0,
scale 1.20317, 5904 vertices / 36000 indices, `CastShadow="true"`; no light, no camera.

### Per-frame `FUN_005322b0(this, float t)`

Constants: `0x7b16f4` = 0.754 (0x3f410625); `0x7b156c` = 0.6; π; `0x7b1548` = 100.0;
`0x7b16f0` = 700.0.

```
1  Renderer.FUN_00588820(1)                                  ; *(u8*)(renderer+0x11a) = 1
2  Renderer.FUN_00588860(1)                                  ; *(u8*)(renderer+0x11b) = 1
3  a3 = t                                                    ; arg 3
   a2 = f32( cos(f32(t · 0.754)) · π )                       ; arg 2
   a1 = f32( sin(f32(t · 0.6)) · π )                         ; arg 1
   hedra.FUN_005a39e0(a1, a2, a3)
4  light1.FUN_005a3920(0, f32( cos(t) · 100.0 ), 500.0 (0x43fa0000))
5  cam.FUN_005a3920(0, 0, f32( Punch + 700.0 ))              ; FUN_0053f1a0(this[+0x40]) ; fadd [0x7b16f0]
6  scene.FUN_0059baf0(cam)
7  scene.FUN_0059c660()
8  scene.FUN_0059c6d0()
9  Renderer.FUN_00588820(0)                                  ; renderer+0x11a = 0 ; +0x11b is NOT reset here
```

```
5322ce: push 0x1 ; Renderer ; call ->588820
5322dc: push 0x1 ; Renderer ; call ->588860
5322ea: mov eax,[ebp+0x8] ; push eax         ; arg 3 = t
5322ee: fld  dword ptr [ebp + 0x8]
5322f1: fmul dword ptr [0x7b16f4]            ; t * 0.754
5322fb: call ->53bf50                        ; cos
532303: fmul dword ptr [0x7ac020]            ; * π       -> arg 2
53230d: fld  dword ptr [ebp + 0x8]
532310: fmul dword ptr [0x7b156c]            ; t * 0.6
53231a: call ->53bfe0                        ; sin
532322: fmul dword ptr [0x7ac020]            ; * π       -> arg 1
53232c: (this+0x4c) ; call ->5a39e0
53233e: push 0x43fa0000                      ; arg 3 = 500.0
532343: mov ecx,[ebp+0x8] ; push ecx ; call ->53bf50     ; cos(t)
53234f: fmul dword ptr [0x7b1548]            ; * 100     -> arg 2
532359: push 0x0                             ; arg 1
53235b: (this+0x54) ; call ->5a3920
532370: mov ecx,[edx+0x40] ; call ->53f1a0   ; Punch
532378: fadd dword ptr [0x7b16f0]            ; + 700
53237e: push ecx ; fstp [esp] ; push 0 ; push 0 ; (this+0x44) ; call ->5a3920
```

What the two renderer bytes do is NOT READ (HYPOTHESIS from context: +0x11a enables
stencil shadow volumes — startup sets it to 0, only Squidy sets it, and this is the one
effect with a "ShadowPlane" and a light that runs "Finding interactions").

### Timeline parameter

"Punch": spectrum binding Min 0, Max 304.037 → camera Z = 700 + Punch.

### Verified

Nothing numerically (g128 pending). The rotation convention is the one fitted for
Environment (same setter).

---

## 9. ParticleMorpher ("Morpher") — ctor `FUN_005302c0(this, name, maxParticles)`, set-count `FUN_00530e50`, set-target `FUN_00530ed0`, frame `FUN_00531160` (vtable 0x7b14c8)

### Members

| offset | content | how known |
|--------|---------|-----------|
| +0x04 | scene "MorphScene" (created empty) | 5303b9–53040d |
| +0x40 | array of 5 image handles (`FUN_0053def0(5)`) | 530319 |
| +0x50 | int: current target index, initial −1 | 530333 `mov [edx+0x50], 0xffffffff` |
| +0x54 | Vec3[maxParticles] — "shape" positions | written by set-target, read by frame |
| +0x64 | Color4b[maxParticles] — current colours | 4-byte entries |
| +0x74 | Vec3[maxParticles] — random "scatter" positions | written once in ctor |
| +0x84 | Color4b[maxParticles] — a copy of +0x64 written by set-target; not read by the frame function | |
| +0x94 | int m_maxParticles | assert string "numParticles<=m_maxParticles" at 530e6f |
| +0x98 | int current particle count | 530eb9 |
| +0x9c | surface handle | |

### Constructor (PROVEN; listing 0x5302f7–0x530e04)

```
Effect::Effect(name)                                         ; "Morpher"
arrays sized maxParticles (5000) at +0x54, +0x64, +0x74, +0x84; this[+0x94] = maxParticles
scene = SceneMgr.FUN_005aa9f0("MorphScene")                  -> this+0x04
cam   = scene.root.FUN_005a4130("Cam")                       ; local handle, not a member
cam.FUN_005a3920(0, 0, 200.0 (0x43480000))
cam.FUN_005a1f30(0, 0, 0)
scene.FUN_0059baf0(cam)
surf  = SurfaceMgr.FUN_00580550("ParticleMorph" + name, 0, 0)        -> this+0x9c
surf.FUN_0054f0e0(0x22)                                      ; = FUN_0054edf0(0x22, 1)   NOT READ
surf.FUN_0054edf0(0x81, 0)                                   ; NOT READ
indices = surf.FUN_0054fe00(); indices.vtbl[+0x18](maxParticles · 6)             ; resize
for i = 0 .. maxParticles−1:     uint16 (via FUN_006bfee0), 6 per particle:
    4i, 4i+1, 4i+2,   4i, 4i+2, 4i+3
tex0 = surf.FUN_00550500(0); tex0.vtbl[+0x18](maxParticles · 4)
for i = 0 .. maxParticles−1:     Vec2 (FUN_0053dc50(u, v)), 4 per particle:
    (0, 0), (1.0, 0), (1.0, 1.0), (0, 1.0)
surf.FUN_0054ea40(maxParticles · 4)                          ; vertex count
surf.FUN_00553070(maxParticles · 2)                          ; primitive count
surf.FUN_0054e960()                                          ; NOT READ
surf.FUN_005500e0().vtbl[+0x18](maxParticles · 4)            ; positions array resize
surf.FUN_00550280().vtbl[+0x18](maxParticles · 4)            ; colours array resize
mat = new Material("Particle")
mat.FUN_0053dbd0("Particle2")
mat.FUN_00565bd0(0, TextureMgr.FUN_00571f80("particle01.jpg"))
mat.FUN_005456d0("particleSize", 5.0 (0x40a00000))
surf.FUN_00550800(mat)

srand(0x3e582)                                               ; FUN_0053c030 -> FUN_006bffb0
for i = 0 .. maxParticles−1:                                 ; first loop -> +0x54[i]
    z = rnd(−200, 200) ; y = rnd(−200, 200) ; x = rnd(−200, 200)     ; IN THIS CALL ORDER
    shape[i] = (x, y, z)
for i = 0 .. maxParticles−1:                                 ; second loop -> +0x74[i]
    z = rnd(−200, 200) ; y = rnd(−200, 200) ; x = rnd(−200, 200)
    scatter[i] = (x, y, z)
for j = 0 .. 4:
    images[j] = ImageMgr(FUN_0053ea70).FUN_00593240(".\misc\credits" + decimal(j + 1) + ".png")   ; logs "Loading image "
this.FUN_00530ed0(0)                                         ; set-target 0
```

The texcoord pushes, showing (u, v) order (last push = u):

```
5307e7: push 0x0 ; push 0x0                 -> FUN_0053dc50(0, 0)
530829: push 0x0 ; push 0x3f800000          -> (1.0, 0)
53086e: push 0x3f800000 ; push 0x3f800000   -> (1.0, 1.0)
5308b6: push 0x3f800000 ; push 0x0          -> (0, 1.0)
```

`rnd(lo, hi)` = `FUN_0053c050(lo, hi)`:

```
53c054: call ->6bffd0                    ; rand()
53c059: mov [ebp-4], eax ; fild dword ptr [ebp-4]
53c05f: fdiv dword ptr [0x7b14e8]        ; / 32767.0 (0x46fffe00)
53c065: fld  dword ptr [ebp + 0xc]       ; hi
53c068: fsub dword ptr [ebp + 0x8]       ; hi − lo
53c06b: fmulp st(1), st                  ; · (rand/32767)
53c06d: fadd dword ptr [ebp + 0x8]       ; + lo           (result left in ST0; caller stores as float)
```

`rand` = `FUN_006bffd0`: `state = state · 0x343fd + 0x269ec3; return (state >> 16) & 0x7fff`
(6bffe2 `imul ecx,ecx,0x343fd`; 6bffe8 `add ecx,0x269ec3`; 6bfffa `shr eax,0x10`;
6bfffd `and eax,0x7fff`), state per thread at `[FUN_006d0930() + 0x14]`; `srand` stores
the seed there. The three 200.0 bounds are the locals [ebp-0x10], [ebp-0x30],
[ebp-0x24] (all 0x43480000); the call order z, y, x is from the push order:

```
530bac: mov eax,[ebp-0x24] ; push eax ; fld [ebp-0x24] ; fchs ; push ; fstp [esp] ; call ->53c050 ; fstp [esp]   ; arg 3 (z)
530bc4: mov ecx,[ebp-0x30] ; push ecx ; fld [ebp-0x30] ; fchs ; push ; fstp [esp] ; call ->53c050 ; fstp [esp]   ; arg 2 (y)
530bdc: mov edx,[ebp-0x10] ; push edx ; fld [ebp-0x10] ; fchs ; push ; fstp [esp] ; call ->53c050 ; fstp [esp]   ; arg 1 (x)
530bf4: lea ecx,[ebp-0x160] ; call ->53cfb0     ; Vec3(x, y, z)
```

The random state is the C runtime's: any other `rand()` caller on the same thread
between `srand(0x3e582)` and the end of the two loops would shift the sequence. None is
visible inside the two loops (PROVEN for the loop bodies 530b9b–530ca2).

### `FUN_00530e50(this, n)` — set particle count

```
assert n <= this[+0x94]            ("numParticles<=m_maxParticles", Effects.cpp line 0xf1; cmp ; jle)
surf.FUN_0054ea40(n · 4)           ; vertex count
surf.FUN_00553070(n · 2)           ; primitive count
this[+0x98] = n
```

### `FUN_00530ed0(this, k)` — set target image

```
k = k % 5                                    ; cdq ; idiv 5 ; remainder (signed)
if this[+0x50] == k: return                  ; 530eeb cmp ; jne ; jmp end
                                             ; this[+0x50] is never written after the ctor's −1 (see below),
                                             ; so this test is always false
img = images[k]
px  = img.FUN_005ac1c0()                     ; img[+0x34]: pointer to pixel bytes
w   = img.FUN_005ac120()                     ; img[+0x20]
h   = img.FUN_005ac140()                     ; img[+0x24]
this.FUN_00530e50(w · h)
origin = Vec2(50.0 (0x42480000), 12.5 (0x41480000))
stepX = f32( 100.0 [0x7b1548] / (float)w )   ; fild w ; fdivr [0x7b1548]
stepY = f32(  25.0 [0x7b1544] / (float)h )   ; fild h ; fdivr [0x7b1544]
n = 0
for y = 0 .. h−1:
    for x = 0 .. w−1:
        b0 = *px++ ; b1 = *px++ ; b2 = *px++ ; b3 = *px++        ; b3 is read and discarded
        shape[n].x = f32( 50.0 − f32((float)x · stepX) )         ; fild x ; fmul stepX ; fsubr [origin.x]
        shape[n].y = f32( 12.5 − f32((float)y · stepY) )         ; fild y ; fmul stepY ; fsubr [origin.y]
        shape[n].z = 0
        colour[n]  = Color4b(b0, b1, b2, 0xff)                   ; this+0x64
        colour2[n] = colour[n]                                   ; this+0x84
        n = n + 1
```

```
530f92: fild dword ptr [ebp - 0x34]      ; w
530f95: fdivr dword ptr [0x7b1548]       ; 100.0 / w
530f9b: fstp dword ptr [ebp - 0x18]      ; stepX
530fbe: fild dword ptr [ebp - 0x38]      ; h
530fc1: fdivr dword ptr [0x7b1544]       ; 25.0 / h
530fc7: fstp dword ptr [ebp - 0x4]       ; stepY
…
53108b: fild dword ptr [ebp - 0x24]      ; x
53108e: fmul dword ptr [ebp - 0x18]      ; * stepX
531091: fsubr dword ptr [ebp - 0xc]      ; 50.0 − …
531094: fstp dword ptr [ebp - 0x3c]
5310ab: fild dword ptr [ebp - 0x20]      ; y
5310ae: fmul dword ptr [ebp - 0x4]       ; * stepY
5310b1: fsubr dword ptr [ebp - 0x8]      ; 12.5 − …
5310b4: fstp dword ptr [ebp - 0x40]
```

The five images are 128×24 RGBA PNGs (checked with `file`), so w·h = 3072 particles,
stepX = 0.78125, stepY = f32(25/24). Only the first 3072 of the 5000 shape/scatter
entries are used; EVERY pixel becomes a particle, whatever its colour or alpha.

### Per-frame `FUN_00531160(this, float t)`

Constants: `0x7b1570` = 0.547 (0x3f0c0831); π; `0x7b156c` = 0.6; `0x7b1568` = 0.4
(0x3ecccccd); `0x7b1564` = 0.9 (0x3f666666); `0x8a0b1c` = f32(2π); `0x7b1560` = 4.5;
`0x7b155c` = 2.45 (0x401ccccd); `0x7b1558` = 1.2; `0x7b1554` = 2.0; `0x7b1550` = 4.0;
`0x7b154c` = 1.5; `0x7b130c` = 1.0.

```
pos = surf.FUN_005500e0() data pointer (FUN_0053dd10)        ; Vec3 per vertex, 12 bytes
col = surf.FUN_00550280() data pointer (FUN_0053de40)        ; uint32 per vertex
a = f32( f32(t · 0.547) · π )                                ; fstp [ebp-0xc]
k = clamp( f32( f32( cos(a) · 0.6 ) + 0.4 ), 0, 1.0 )        ; FUN_005457a0(x, 0, 0x3f800000) ; fstp [ebp-0x10]
if k > 0.9:                                                  ; strictly; see the branch note below
    this.FUN_00530ed0( ftol( a / f32(2π) ) )                 ; fld a ; fdiv [0x8a0b1c] ; call 6bfc9c
for i = 0 .. this[+0x98] − 1:
    d = scatter[i] − shape[i]                                ; FUN_0053d1e0: per component `fld [this]; fsub [arg]`
    d = d · k                                                ; FUN_0053d2b0: per component `fld k; fmul [v]`
    p = shape[i] + d                                         ; FUN_0053d140: per component `fld [this]; fadd [arg]`
    p.x = f32( f32( sin( f32( f32(t · 4.5) + f32((float)i · 2.45) ) ) · 1.2 ) + p.x )
    p.y = f32( f32( (−cos( f32( f32(f32(2.0 · t) · 4.0) + f32((float)i · 1.5) ) )) · 1.0 ) + p.y )
    write p to four consecutive position entries (pos += 12 each)
    c = colour[i]                                            ; bytes b0, b1, b2 from this+0x64 ; 4th byte := 0
    v = (0 << 24) | (b0 << 16) | (b1 << 8) | b2              ; FUN_0053c230
    write v to four consecutive colour entries (col += 4 each)
surf.FUN_005ae440(0)                                         ; *(u8*)(surf+0x24) = 0
scene.FUN_0059c660()
scene.FUN_0059c6d0()
Renderer.FUN_00589850(surf)
```

```
5311a7: fld  dword ptr [ebp + 0x8]
5311aa: fmul dword ptr [0x7b1570]        ; t * 0.547
5311b0: fmul dword ptr [0x7ac020]        ; * π
5311b6: fstp dword ptr [ebp - 0xc]       ; a
5311b9: push 0x3f800000 ; push 0x0       ; clamp hi = 1.0, lo = 0
5311c0: push [ebp-0xc] ; call ->53bf50   ; cos(a)
5311cc: fmul dword ptr [0x7b156c]        ; * 0.6
5311d2: fadd dword ptr [0x7b1568]        ; + 0.4
5311d8: push ecx ; fstp [esp] ; call ->5457a0 ; fstp dword ptr [ebp - 0x10]    ; k
5311e7: fld  dword ptr [0x7b1564]        ; 0.9
5311ed: fcomp dword ptr [ebp - 0x10]     ; 0.9 ? k
5311f0: fnstsw ax
5311f2: test ah, 0x5                     ; C0 | C2
5311f5: jp   0x53120e                    ; skip the call unless exactly one of C0/C2 is set
5311f7: fld  dword ptr [ebp - 0xc]
5311fa: fdiv dword ptr [0x8a0b1c]        ; a / 2π
531200: call ->6bfc9c                    ; ftol
531205: push eax ; mov ecx,[ebp-0x44] ; call ->530ed0
…
531286: fld  dword ptr [ebp + 0x8]
531289: fmul dword ptr [0x7b1560]        ; t * 4.5
53128f: fild dword ptr [ebp - 0x14]      ; i
531292: fmul dword ptr [0x7b155c]        ; * 2.45
531298: faddp st(1), st
53129e: call ->53bfe0                    ; sin
5312a6: fmul dword ptr [0x7b1558]        ; * 1.2
5312ac: fadd dword ptr [ebp - 0x24]      ; + p.x
5312af: fstp dword ptr [ebp - 0x24]
5312b2: fld  dword ptr [0x7b1554]        ; 2.0
5312b8: fmul dword ptr [ebp + 0x8]       ; * t
5312bb: fmul dword ptr [0x7b1550]        ; * 4.0
5312c1: fild dword ptr [ebp - 0x14]      ; i
5312c4: fmul dword ptr [0x7b154c]        ; * 1.5
5312ca: faddp st(1), st
5312d0: call ->53bf50                    ; cos
5312d8: fchs
5312da: fmul dword ptr [0x7b130c]        ; * 1.0
5312e0: fadd dword ptr [ebp - 0x20]      ; + p.y
5312e3: fstp dword ptr [ebp - 0x20]
```

Note on the branch at 5311f5: after `fcomp` of ST0 = 0.9 against k, C0 = (0.9 < k),
C2 = unordered, C3 = equal. `test ah,5 ; jp` jumps (skips the call) when the two tested
bits have even parity: both clear (0.9 > k, or 0.9 == k since C3 is not tested) or both
set (unordered). The set-target call is therefore made exactly when C0 = 1 and C2 = 0,
i.e. when **k > 0.9** (0.9 = the float 0x3f666666), and skipped when k <= 0.9.

Note on `p`: in the faddp sequences the two operands are each rounded products (24-bit
precision), added, and passed to sin/cos as a float (`push ecx ; fstp dword ptr [esp]`
at 53129a / 5312cc, elided above).

Meaning: `k` swings between 1.0 (clamped; the unclamped maximum is exactly 1.0) and
0 (clamped from −0.2) with period 2/0.547 s ≈ 3.656 s; k = 0 shows the image, k = 1 the
random cloud. While k > 0.9 the target index is `trunc(a / 2π)` = number of completed
cycles, mod 5: the picture is swapped while the particles are scattered. All four
vertices of a particle get the SAME position; the quad is expanded in the vertex shader
`Particle2.vsh` from the texcoords and `particleSize` (OBSERVED uniform, shader not
read here).

**The "current target" test never fires.** `FUN_00530ed0` returns early when
`this[+0x50] == k`, but the only store of the form `[reg + 0x50]` in
0x530000–0x531fff is the constructor's `mov dword ptr [edx+0x50], 0xffffffff` at
0x530333 (PROVEN by searching `out/wb.dis` for that operand; the function's one other
`+0x50` reference, 0x530eeb, is the read). k is 0…4 for non-negative input, never −1,
so every frame with k > 0.9 rewrites the shape positions and colours from the image.
The result is the same as if the test worked; a port need not cache.

### Timeline parameters

None registered (the constructor makes no `FUN_0068a1e0` call).

### Verified (g45, show time 45.0)

Draw #3: `vs Particle2.vsh`, `ps Interface.psh`, `particleSize` = [5 5 5 5],
`ambientMap` = particle01.jpg 32×32, prims = 6144 = 2·3072, verts = 12288 = 4·3072
(128×24 image → 3072 particles), `transform` = [−2.414213 0 0 0] [0 3.296558 0 0]
[0 0 −1.0002 −1] [0 0 199.0398 200] — a camera at distance 200 on the Z axis looking at
the origin, as the constructor sets. Blend additive (SRCBLEND=2, DESTBLEND=2),
ZENABLE=1, ZWRITEENABLE=0. Particle POSITIONS and colours were not compared (they are
in the vertex buffer, which `drawstate.mjs` does not print) — the motion formulas rest
on the listing alone.

*Added by the Morpher implementer (2026-11-28), OBSERVED:* the port (`web/js/nds/effects/morpher.js`)
reproduces g45 draw #3's POSITION0 and COLOR0 streams with max |diff| 0 over all 12288 vertices, when
`.\misc\credits1.png` … `credits5.png` are decoded as plain 8-bit RGBA PNG, rows top-down (bottom-up
gives 272 colour mismatches). The active image at g45 is credits1 (index 0): with 0.5 s fast-forward
steps the Morpher's local t runs 0, 0.5, …, 3.5 (k = 0.977 > 0.9, trunc(a/2π) = 0), 4.0 (k = 0.898,
no call), so index 1 is never set before t = 6.0. Byte order R,G,B vs B,G,R (UNKNOWN 15) is
unobservable in this show: all five images are grey (R = B in every pixel) with a single alpha value.

---

## Local time in the recordings (OBSERVED)

An effect's `t` is show time minus the clock value of the frame in which its start was
crossed. Fitting the recorded numbers above:

- f5, f25, f33: every effect that started before the recording's (t − 1) s has local
  t = **1.0** (Light2 position, camera angle, Wunderbar scale all fit t = 1.0 to the
  last printed digit). These three recordings evidently jumped the clock to (t − 1) s
  in one step.
- g45: Environment (start 38.593) has local t = **6.0** = 45.0 − 39.0, i.e. the start
  was crossed on a 0.5 s fast-forward step. Morpher and Frame4 start at the same
  38.593, so their t is 6.0 as well (HYPOTHESIS — not separately measurable from the
  uniforms).

---

## Established while implementing (effects-a implementer, 2026-11-28)

- **Environment, 0x5318f9**: `hedra.surface->vtbl[+0x18]()` is TriangleList slot +0x18 =
  `FUN_005520d0` (compute normals; vtable 0x7b2968 via `vtables.mjs`) — the .surf normals are
  replaced by recomputed ones (g45 draw #0 NORMAL0 agrees with it, not with the file).
- **Squidy plane** `FUN_005a4330 → FUN_0059b530 → SurfaceMgr FUN_00581f00(name, 10, 10,
  2200, 2200, uv=1)` then the surface's prepare (vtbl+0x2c). Listing 0x581fc5–0x5822c7:
  x = f32(f32(f32(i·w)/xs) + f32(−w·0.5)), y = f32(f32(h·0.5) − f32(f32(j·h)/ys)), z = 0;
  u = f32(i·1.0/xs), v = f32(j·1.0/ys); cell (j, i): k, k+X, k+X+1, k, k+X+1, k+1 with
  X = xs+1. g128 draw #1/#4 agree.
- **Squidy `FUN_00552d20` / `FUN_00552ae0`** on Hedra02 are the shadow face normals and
  edge list (renderer.md §6), not a normal recompute.
- **MulOverlay** writes SCISSORTESTENABLE = 1 (g45 op 639); it is created by copying
  (`0x62b4c0` → copy ctor `0x62a860`) the pass at manager+0x10, not from "Overlay".
- Greets (g128 #5), Lyrics "Ich lieb dich" (g95 #2), Squidy (g128 #0–#4) now verified.

## UNKNOWN / NOT READ

Arithmetic and precision

1. Whether `sin`/`cos` results reach the following `fmul` rounded to 24 or 53 bits.
   The wrappers `0x53bf70` / `0x53c000` leave ST(0) as returned by the CRT routines
   `0x6bfbd4` / `0x6bfd44`, which test the control word against 0x27f and may `fldcw
   [0x82df18]` around `fcos`/`fsin`; the exit path was not read. All four numeric
   checks above agree with "double sin/cos, rounded to float32, then float32 multiply"
   to the 7 digits `drawstate.mjs` prints, which does not discriminate the two. Next
   probe: read 0x6bfbd4–0x6bfc40 and 0x6d2025, or compare a recorded uniform at full
   bit precision from `frame.json`.
2. `FUN_006bfc9c` (ftol) was read only as far as 0x6bfccb; "truncation toward zero" is
   the MSVC `_ftol2` pattern, HYPOTHESIS for negative and exactly-integral inputs.
   Only non-negative inputs occur here.
3. `FUN_005457a0` clamp: taken from GUIDE; its behaviour for the Morpher's `k` at
   exactly 0 / 1.0 not re-read.

Effect base / parameters

4. The meaning of Var +0x24 / +0x28 (min / max — HYPOTHESIS) and whether anything in
   the release path clamps to them. The Vec3 Var's layout before +0x3c.
5. The store that an Interpolation performs into a Var (float: assumed +0x2c; Vec3:
   assumed +0x3c) — the read side is PROVEN, the write side for interpolations was not
   read here.
6. `EffectManager.FUN_0068bfc0` (calls vtbl+4 of each effect at startup: for all nine
   effects here that slot is the shared stub `0x53f290`, NOT READ) and
   `FUN_0068c810(0)`.
7. Whether the editor path can change the duration at manager+0x14.

Scene / renderer calls (named by address only; another investigation owns them)

8. `FUN_005a39e0` rotation: the Euler convention is an OBSERVED fit (one recording,
   one time, plus the degenerate f5 case); the matrix construction is not read.
   `FUN_005a1f30` / `FUN_005a1f60` "camera target" and `FUN_005a20c0` "roll" are named
   from the parameter strings only; how the view matrix is built from position, target
   and roll is NOT READ (the f5 view matrix is consistent with a look-at toward
   (0, Target, 0), not checked numerically).
9. Every particle-system setter in UglyObject (`FUN_005b4a20`, `4a90`, `4ab0`, `48e0`,
   `4920`, `4b60`, `4860`, `49e0`, `4ba0`, `4c20`, `4c70`, `4810`, `4650`): only address,
   order and argument are given. The particle simulation itself is not in this spec.
10. `light.FUN_005b2160` (colour at light+0x14c): which uniform it feeds. Light2 of
    UglyObject and Light1 of Squidy never get a colour call; their defaults come from
    the light constructor (NOT READ; OBSERVED diffuse [1 1 1 1] for Light2).
11. `Renderer+0x11a` / `+0x11b` (set by Squidy), `Surface vtbl+0x18` (`FUN_00550910`,
    called on Hedra03's surface), `FUN_00552d20` / `FUN_00552ae0` (called on Hedra02's
    surface), `FUN_005ae910(0)` on the ShadowPlane (clears model+0x125), the plane
    builder `FUN_0059b530` (orientation, UVs, which axis the 2200×2200 extent spans),
    `Light vtbl+0x1c` (`FUN_005b1c70`).
12. `Renderer.FUN_005898f0` and `FUN_00589850`: how blend state, depth state, shader
    file and the `worldTransform` uniform are chosen. OBSERVED only: "Overlay" → Ortho.vsh
    + Overlay.psh, additive ONE/ONE, Z off; "MulOverlay" → same shaders, blend 4/3;
    "Particle2" → Particle2.vsh + Interface.psh, additive, Z test on, Z write off.
    In particular why Flash's `worldTransform` is identity right after Wunderbar set a
    scaled renderer world matrix (surface matrix vs renderer matrix) is not read.
13. `texture.FUN_0056b3f0` (texture+0x44 = 0) and `texture.vtbl[+0x1c]` (called for the
    Wunderbar and Greets textures only): meaning unknown.
14. `FUN_0054f0e0(0x22)`, `FUN_0054edf0(0x81, 0)`, `FUN_0054e960`, `FUN_005ae440(0)` on
    the Morpher surface (buffer usage / dirty flags, presumably).
15. The image loader `FUN_00593240`: byte order and row order of the pixel data that
    `FUN_00530ed0` reads (HYPOTHESIS R,G,B,A top-down, giving colour = 0x00RRGGBB), and
    whether it converts/pads formats.

Not verified against a recording

16. Lyrics (scale, Hop translation, blend), Greets (index, brightness, blend), Squidy
    (everything), the Morpher's particle positions/colours and its target switching.
    Recordings g95/g100/g108/g128 were not available; a Morpher check needs the vertex
    buffer contents of g45 draw #3 (`frame.json` / `draws/`), which was not opened.
17. Morpher `+0x50`: the search in §9 covers direct `[reg+0x50]` operands in
    0x530000–0x531fff only; a store through a computed pointer elsewhere is not
    excluded (none is expected: the member is private to this class).
18. Startup before "Creating demo effects" and after `demo.xml` is loaded is an outline
    of call order only (§0.1, §0.3); `FUN_0054c020`, `FUN_005bfa50`, `FUN_005aab40`,
    `FUN_0054d4c0`, `FUN_005ddaa0`, `FUN_0057d0d0` and the shutdown sequence
    (0x54cc81–0x54ce16, destructors in reverse order) were not read.
