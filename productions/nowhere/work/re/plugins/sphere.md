# sphere.srx — effect plugin spec

Source: `productions/nowhere/work/re/sphere-srx-decomp.c`, `sphere-srx-disasm.txt`, binary `originals/threestate/3s-nowhere/sphere.srx` (image base 0x10000000).

## 1. Identity

- **GetName** (export @ 0x10001a40) returns `"Sphere"` (string @ 0x1000a094).
- Effect description string (member +0x0c): `"Triangled Sphere"` (0x1000a09c).
- **GetEffectInterface** @ 0x100019e0: `operator_new(0xcc8)` → **object size 0xcc8**, ctor `FUN_10001000`.
- **FreeEffectInterface** @ 0x10001a20: vcalls slot 12 (dtor) with flag 1.

## 2. Constructor (FUN_10001000 @ 0x10001000)

Calls base ctor `FUN_10001a70` @ 0x10001a70 (base vtable 0x10008198), which registers the standard params:

| name | type | member | default |
|---|---|---|---|
| `SPEED` | 0 (float) | +0x14 | 1.0 (base) |
| `RUN` | 3 (bool) | +0x18 | 0 |
| `LAYER` | 1 (int) | +0x1c | 0 |

Derived ctor then:
- sets vtable = 0x10008138
- name = "Sphere", help = "Triangled Sphere"
- **SPEED = 30.0** (0x41f00000 written to +0x14)
- constructs `cAxStr` at **+0xcb8** and registers:

| name | type | member | default | help |
|---|---|---|---|---|
| `filename` | 2 (string) | +0xcb8 | "" | "Filename of zeus file to use" |

- RegisterCommand `"reset"` ("resets the effect"), `"load"` ("load the zeusfile").

Plugin-specific object fields:

| offset | type | meaning |
|---|---|---|
| +0xcb8 | cAxStr | filename (.zeu) |
| +0xcbc | cScene* | loaded Zeus scene |
| +0xcc0 | void* | per-triangle workspace, numTris × 0x110 bytes |
| +0xcc4 | int | numTris (polygon count of GeoSphere01) |

## 3. Derived vtable @ 0x10008138

| slot | addr | role |
|---|---|---|
| 0 (+0x00) | 0x10001190 | SetInstanceName (copies cAxStr into +0x20) |
| 1 (+0x04) | 0x100011e0 | returns 1 |
| 2 (+0x08) | 0x10001de0 | RegisterParam |
| 3 (+0x0c) | 0x10001e90 | RegisterCommand |
| 4 (+0x10) | 0x100011f0 | Load |
| 5 (+0x14) | 0x10001210 | **Draw** |
| 6 (+0x18) | 0x10001fb0 | SetParam(index, value) |
| 7 (+0x1c) | 0x10001f30 | SetParamByName → vcalls slot 6 |
| 8 (+0x20) | 0x100012a0 | ExecuteCommand(index) → vcalls slot 9 |
| 9 (+0x24) | 0x100012d0 | OnCommand(name) |
| 10 (+0x28) | 0x10001380 | nop |
| 11 (+0x2c) | 0x10002030 | framework helper |
| 12 (+0x30) | 0x10001110 | dtor |

(Base vtable @ 0x10008198: 0x100020d0, 0x100011e0, 0x10001de0, 0x10001e90, 0x100020e0, 0x100020e0, 0x10001fb0, 0x10001f30, 0x10002130, 0x100020f0, 0x10001380, 0x10002030, 0x10001bf0.)

## 4. Load (slot 4, FUN_100011f0 @ 0x100011f0)

Sets loaded flag (+0x10) = 1, lastTimerMs (+0x28) = AxGetTimer(), phase (+0x2c) = 0.0.
Does **not** load the scene — that happens only via the `load` command (script does `sphere execute load` in PREDEMO).

## 5. OnCommand (slot 9, FUN_100012d0 @ 0x100012d0)

- `"load"`: `scene = LoadZeu(filename)` → +0xcbc; `cScene::GetCamera("camera01")` → `cCamera::SetAsCurrent`; then setup `FUN_10001390`.
- `"reset"` (and anything else): no-op.

### Setup FUN_10001390 @ 0x10001390

1. `GetObject("GeoSphere01")` — AxError `"Please name the minimal object GeoSphere01"` if missing.
2. `GetObject("GeoSphere02")` — AxError `"Please name the maximal object GeoSphere02"` if missing.
3. numTris (+0xcc4) = GeoSphere01 poly count (u16 at obj+0xcc). Checks mesh bucket poly count (`*(u16*)(*(int*)(obj+0xc4)+0xc)`) equals it, else AxError `"Please don't put 2 materials on the GeoSpheres"`.
4. Allocates workspace numTris × **0x110** at +0xcc0. Per-triangle record:
   - +0x00/+0x2c/+0x58: the 3 **source** vertices (44 bytes each: pos3, normal3, diffuse, uv1, uv2) copied from GeoSphere01's mesh (vertex base `mesh[0]`, u16 index triples `mesh[2]`, vertex stride 0x2c).
   - +0x84/+0xb0/+0xdc: the 3 **target** vertices copied from GeoSphere02's mesh (same triangle index).
   - +0x108: morph factor f, **initialized to 10.0** (0x41200000).
   - +0x10c: per-tri "random" speed, see below.
5. `srand(AxGetTimer())` (FUN_10002571) followed by 20 000 discarded `rand()` calls.
6. GeoSphere02 gets `*(u32*)(obj+0xc0) |= 2` (scene-object flag: taken out of normal rendering / under plugin control).
7. Per tri: `speed = (float)(rand() / 0x1fffc) + 0.2`  ← **the division is INTEGER division** (asm 0x1000158b–0x100015bf: idiv-by-131068 magic 0x80010003 then `FILD` quotient, `FADD f64 0.2` @0x10008170). Since `rand()` ≤ 0x7fff, quotient is always 0 ⇒ **speed ≡ 0.2 for every triangle** (original bug; a float division was probably intended).
8. GeoSphere01: `FreeVertices`, `FreePolygons`, `AllocatePolygons(0, numTris*7)`, `AllocateVertices(0, numTris*6)`, fill via `FUN_10001750` (with f still 10.0 for this first fill), `CalcNormals(obj, mesh)`.

## 6. Draw (slot 5, FUN_10001210 @ 0x10001210)

```
if (!RUN) return;
if (!loaded) vcall slot4 (Load);
phase += (AxGetTimer() - lastTimerMs) * 0.001 * SPEED;   // 0.001 f32 @0x1000816c
lastTimerMs = AxGetTimer();
d3ddev->SetRenderState(22 /*CULLMODE*/, 1 /*D3DCULL_NONE*/);
FUN_100016e0(this);   // update morph factors
FUN_10001750(this);   // rebuild GeoSphere01 mesh
cScene::Render(scene, phase);   // phase in frames @30fps (SPEED=30)
```

### Factor update FUN_100016e0 @ 0x100016e0 (formula from asm 0x100016f1–0x10001735)

For each triangle i (0 ≤ i < numTris):

```
f[i] = ( sin( ((i & 0xf) + 10) * speed[i] * PI * (phase * 0.01) ) + 1.0 ) * 0.5
```

x87 order: `FILD ((i&15)+10)`; `FMUL speed[i]` (+0x10c, ≡0.2); `FMUL f64 PI` @0x10008190; `FLD phase`; `FMUL f32 0.01` @0x10008188; `FMULP`; `FSIN`; `FADD f64 1.0` @0x10008180; `FMUL f64 0.5` @0x10008178; store f32 to +0x108.
So f oscillates in [0,1] with per-triangle period depending only on (i mod 16).

### Mesh rebuild FUN_10001750 @ 0x10001750

For each triangle i, writes 6 vertices (stride 0x2c) into GeoSphere01's vertex array starting at vertex 6i:
- verts 6i+0..2 = source verts copied verbatim (44 bytes each);
- verts 6i+3..5 = target verts copied verbatim, then their **positions only** overwritten with the lerp
  `pos = srcPos + (dstPos − srcPos) * f[i]` (x,y,z of all three; normals/diffuse/uv stay = target's).

Index array (u16, written from index 0, 21 indices = 7 triangles per source tri, s = 6i):

```
(s+4,s+3,s) (s,s+2,s+4) (s+4,s+5,s+3) (s+5,s+4,s+2) (s+2,s+1,s+5) (s+3,s+5,s+1) (s+1,s,s+3)
```

Rendering itself is done by `cScene::Render` (Zeus draws the modified GeoSphere01; GeoSphere02 flagged with bit 2 at +0xc0).

## 7. Zeus scene manipulation

- `LoadZeu(filename)`, camera `"camera01"` set current.
- Objects `"GeoSphere01"` (morph source & the object actually rendered) and `"GeoSphere02"` (morph target; flag +0xc0 |= 2).
- GeoSphere01 vertex/polygon buffers reallocated to 6/7 per original triangle and rewritten every frame; `CalcNormals` only once at load.

## 8. Script context

`stv/sphere/sphere.txt`: textures sphere-rect.jpg / sphere.jpg, materials `sphererect`, `spheremat` (used by sphere.zeu); registers `sphereback` (backgr). Script: PREDEMO `filename=.\sphere\sphere.zeu`, `execute load`, `layer 1`; RUN true @45.4 s, false @59.2 s.

## 9. Uncertainties

- Scene-object layout (+0xc0 flags, +0xc4 mesh bucket, +0xcc poly count) taken from usage here; bit 2 of +0xc0 assumed "hidden/plugin-controlled" (consistent with Zeus RE notes).
- The `rand()/0x1fffc` integer-division result (speed ≡ 0.2) is certain from the asm; the *intent* (probably rand/0x1fffc as float ⇒ speeds 0.2–0.45) is inference.
- First mesh fill at load runs with f = 10.0 (extrapolated positions) until the first Draw recomputes factors — visible only if the scene rendered before first Draw.
- Slot 11 (0x10002030) / base slots 0x100020d0, 0x10002130, 0x100020f0 are framework boilerplate; not fully traced.
