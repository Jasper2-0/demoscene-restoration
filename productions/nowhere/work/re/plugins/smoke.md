# smoke.srx — effect plugin RE notes

Binary: `originals/threestate/3s-nowhere/smoke.srx` (image base 0x10000000).
Decomp: `productions/nowhere/work/re/smoke-srx-decomp.c`, disasm: `smoke-srx-disasm.txt`.
Script: runs 169.2–182.4s, sets `hoeveelbobbels=6`. Material `smokemat` = smoke.jpg (primary) + smokeenv.jpg (secondary, `envcalc`).

## 1. Identity
- GetName (0x10002e80) returns **"smoke"** (DAT_1000d130).
- GetEffectInterface @ 0x10002e20: `operator_new(0xd9c)` → **object size 3484 (0xd9c)**, derived ctor FUN_10001000.

## 2. Constructor (FUN_10001000, base ctor FUN_10002740)
Base identical to fire's: SPEED float +0x14 (base default 1.0), RUN bool +0x18, LAYER int +0x1c.
Derived ctor: vtable = PTR 0x1000b150; name "smoke"; **SPEED overridden to 30.0**; registers:
| name | type | member | default | help |
|---|---|---|---|---|
| filename | 2 string | +0xcb4 (cAxStr) | "" | "Filename of zeus file to use" |
| straal | 0 float | +0xd90 | **25.0** | "kleinste straal" (tube radius) |
| bigstraal | 0 float | +0xd94 | **100.0** | "bigstraal1 zelfde zetten als org..." (torus radius) |
| hoeveelBobbels | 0 float | +0xd98 | **4.0** | "hoeveel blobbels erin zitten" (script sets 6) |

Commands: **"reset"** (no handler — no-op) and **"load"**.

## 3. Derived vtable @ 0x1000b150 (base @ 0x1000b1d4)
| slot | addr | meaning |
|---|---|---|
| 0 | 0x10001250 | sets cAxStr +0x08 |
| 1 | 0x10002db0 | (base helper) |
| 2 | 0x10002ab0 | RegisterParam |
| 3 | 0x10002b60 | RegisterCommand |
| 4 | 0x100012a0 | **Load/Start** (started=1, lastMs=now, phase=0) |
| 5 | 0x100012c0 | **Draw** |
| 6 | 0x10002c80 | SetParamByIndex |
| 7 | 0x10002c00 | SetParam(name,val) |
| 8 | 0x10001350 | ExecuteCommand → vcall +0x24 |
| 9 | 0x10001380 | **OnCommand** |
| 10 | 0x10001410 | nop |
| 11 | 0x10002d00 | thunk `jmp [0x1000b10c]` (timeGetTime, same pattern as fire) |
| 12 | 0x100011d0 | scalar deleting dtor |

## 4/5. Load command (OnCommand FUN_10001380 → setup FUN_10001420)
Only "load" handled: `scene(+0xcb8) = LoadZeu(filename)`, then setup:
- `+0xd88 = new cSpline` (position), `+0xd8c = new cSpline` (rotation quats).
- For **Box01..Box07** (in order): `obj = scene->Get3dObject("BoxNN")`; `obj->flags(+0xc0) |= 1` (skip spline anim / external control) **and** `|= 2` (hidden). Samples the box's own placed transform: `pos = obj->posSpline(+0xdc)->GetVector(0)`, `quat = obj->rotSpline(+0xe0)->GetQuat(0)` and adds a key to the effect's own splines:
  - posSpline(+0xd88).AddKey(time=T, ...pos...), quatSpline(+0xd8c).AddKey(time=T, ...quat...)
  - key times T: Box01→**0**, Box02→**100**, Box03→**200**, Box04→**300**, Box05→**400**, Box06→**500**, Box07→**600** (0x42c8=100.0 … 0x4416=600.0).
  - (AddKey import: `?AddKey@cSpline@@QAEXMVcQuat@@0MMMMM@Z`; exact by-value argument layout not fully reconstructed — semantically time + value + zeroed extras. See Uncertainties.)
- `cSpline::InitVector(+0xd88)`, `cSpline::InitQuat(+0xd8c)`.
- Re-fetch `+0xcbc = Get3dObject("Box01")` — used as transform holder + material source for the trails.
- Init **5 trail structs** at +0xcc0 + k*0x28, k=0..4 (FUN_10002050). Trail struct (0x28 bytes):
  - +0x08 rings = 30, +0x0c segs = 20, +0x10 vertCount = 600, +0x14 faceCount = 1200 (0x4b0)
  - +0x1c verts = new[600*0x2c] (FVF 0x252), +0x24 normalsAccum = new[600*16] (x,y,z,count), +0x20 indices = new u16[3600], +0x18 firstTimeFlag = 1
  - Index buffer: closed tube grid — for ring i (0..29), seg j (0..19), quad between ring i and i+1 with **all vertex indices taken mod 600** (so ring 29 wraps to ring 0: a closed torus). Two tris per quad: (i*20+j, i*20+j+1, (i+1)*20+j+1) and (i*20+j, (i+1)*20+j+1, (i+1)*20+j) — j+1 also wraps via `%` on the flat index, see FUN_10002050 for the exact modulo semantics (flat `(idx)%600`).

## 6. Draw (slot 5, FUN_100012c0)
```
if (!RUN) return;   if (!started) vcall Load;
phase += (AxGetTimer()-lastMs) * 0.001f * SPEED;   // 0x1000b184 = 0.001f
lastMs = AxGetTimer();
scene->GetCamera("camera01")->SetAsCurrent();
scene->Render(phase);                     // boxes hidden; camera + rest render
DrawTrails();                             // FUN_10001ff0
```

### DrawTrails (FUN_10001ff0) — verified from disasm
For k = 0..4 (loop counter 0,600..2400, divided by 5):
```
t = fmod(phase + 120.0*k, 600.0)          // 600.0 f64 @ 0x1000b1a0 (CRT _CIfmod)
DrawOneTrail(this, t, &trail[k])          // FUN_10001d20
```

### DrawOneTrail (FUN_10001d20, t, trail) — x87 verified 0x10001d20–0x10001fe8
1. `GenerateTorus(this, trail, t + phase)` (FUN_10002230, below).
2. Alpha fade-in: `a = (int)(t * 255.0f * (1/300.0f))` (0x1000b19c=255.0, 0x1000b198=0.0033333); `if (a>255) a=255` (no lower clamp; t≥0 anyway). All 600 vertex diffuse = `a*0x01010101` → trail is transparent at spline start, opaque from t=300 on.
3. `pos = posSpline->GetVector(t)` → Box01Obj->pos (+0xa4..+0xac).
4. Scale: `s = t * 0.004f` (0x1000b194); `obj->scale.x = obj->scale.y = s` (+0xb0/+0xb4), `scale.z = 1.0`; if `s > 1.0f` (0x1000b190) → clamp to 1.0 (full size at t=250).
5. `q = quatSpline->GetQuat(t)`; build standard 3x3 rotation matrix from quaternion (1.0 as f64 @ 0x1000b188), write into obj local matrix (+0x14), translation row zero, [3][3]=1.
6. `c3dObject::SetupMatrices(obj)` (Zeus import); `d3ddev->SetTransform(WORLD=1, obj->world(+0x54))`.
7. Env-map UVs (FUN_100025e0): `M = matrix( *(scene(+0xcb8)+4) +0x14 ) × obj->localMatrix(+0x14)` (4×4 multiply; scene+4 is most likely the scene's current camera — see Uncertainties). For each vertex v: take accumulated normal N=(x,y,z,w) from trail->normalsAccum(+0x24), `n = N/N.w`; `u = (M00*nx + M10*ny + M20*nz)*0.5 + 0.5`, `v = (M01*nx + M11*ny + M21*nz)*0.5 + 0.5` (0.5 f64 @ 0x1000b1a8). Write to **tex1** (vert+0x24/+0x28) every frame; on the trail's first frame only (flag +0x18) also to **tex0** (vert+0x1c/+0x20), then flag=0. (tex0 = smoke.jpg, frozen after first frame; tex1 = smokeenv.jpg, live env UVs.)
8. `matmgr->SetMaterial(Box01 bucket0 materialId)` → smokemat.
9. `d3ddev->DrawIndexedPrimitive(TRIANGLELIST=4, 0x252, trail->verts, 600, trail->indices, 3600, 0)` — 5 calls/frame.

### GenerateTorus (FUN_10002230, trail, tp) — tp = t + phase; x87 verified 0x10002230–0x100023bx
Saves straal/bigstraal members, uses them as scratch, restores after. For ring i = 0..29:
```
theta   = (2π / 30) * i                       // 2π f64 @ 0x1000b1c8
bigR_i  = ( cos( 0.05f*phase + tp*(1/60.0f) + theta ) * 0.25 + 1.0 ) * bigstraal
          // 0.05f @ 0x1000b1c0, 0.0166667f @ 0x1000b1d0, 0.25 f64 @ 0x1000b1b8
r_i     = ( sin( theta*hoeveelBobbels + (tp+phase)*(1/30.0f) ) * 0.5 + 1.0 ) * straal
          // (1/30)f @ 0x1000b1b0, 0.5 f64 @ 0x1000b1a8; note tp+phase = t + 2*phase
for seg j = 0..19:
    phi = (2π / 20) * j
    rho = bigR_i + sin(phi) * r_i
    vert[i*20+j] = ( rho*cos(theta), rho*sin(theta), cos(phi)*r_i )   // torus in XY plane
```
Then FUN_100023c0: recompute normals — accumulate per-vertex **negated** face normals (n = −(e1×e2), normalized) into normalsAccum (w += 1.0 per face), then vertex normal (+0x0c..+0x14) = accum/np.w. The torus is a smoke ring whose big radius wobbles (0.25 amplitude) and whose tube radius is a `hoeveelBobbels`-lobed sine (0.5 amplitude).

## 7. Zeus manipulation summary
- Box01..Box07: flags |= 3 (hidden + external control); their placed spline transforms (splines at obj+0xdc vector / +0xe0 quat, sampled at t=0) define a 7-point path spline with keys every 100 frames (600 total = 20s at 30fps).
- Box01 object reused as transform holder: pos/scale/local-matrix written every trail draw; SetupMatrices; its bucket material (smokemat) used for all 5 trails. Its own mesh is never drawn.
- camera01 SetAsCurrent per frame; scene->Render(phase).
- 5 tori ride the spline, staggered 120 frames apart, cycling with period 600 frames; each grows (scale 0→1 over 250) and fades in (alpha 0→255 over 300).

## 8. Uncertainties
- `cSpline::AddKey(float,cQuat,cQuat,float×5)` by-value layout: the decomp stack blobs show time + sampled value + zeros; I did not byte-map every one of the 9 args. Semantics (7 keys at t=0..600 through the boxes' placed pos/rot) are solid; exact tension/continuity extras assumed 0.
- `*(scene+4)` in the env-UV matrix: assumed the scene's current-camera pointer (matrix at +0x14, same layout as c3dObject). Not confirmed against Zeus.dll layout docs.
- GetVector/GetQuat sample time in setup: Ghidra shows an uninitialized stack float; by symmetry with key times and the boxes being static placements, t=0 assumed (disasm shows FLD of a local never written — likely pushes 0 from a zeroed slot; flag as low-risk TODO-from-disasm 0x10001480–0x10001cc0 if exactness matters).
- Ring-wrap indices: flat modulo %600 makes ring 29 connect to ring 0 — a *closed* torus tube; that matches the closed-ring geometry (rings already form a closed loop in theta), so the wrap is consistent, but the exact (i,j) triangle orientation should be taken from FUN_10002050 when porting.
