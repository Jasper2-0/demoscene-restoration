# slierten.srx — effect plugin RE notes

Binary: `originals/threestate/3s-nowhere/slierten.srx` (image base 0x10000000).
Decomp: `productions/nowhere/work/re/slierten-srx-decomp.c`, disasm: `slierten-srx-disasm.txt`.
Script: runs 182.4–196.2s, sets `uitslagx/y/z=5`. Material `sliertmat` = slierten.jpg (primary) + sliertenenv.jpg (secondary, `calcenv`).

Two sub-effects in one plugin: (a) sine-wave deformation of the big "Slierten" line mesh, (b) a **2-metaball marching-cubes** blob object written into the "Blobs" mesh.

## 1. Identity
- GetName (0x10002b40) returns **"slierten"** (0x1000c374).
- GetEffectInterface @ 0x10002ae0: `operator_new(0xd2c)` → **object size 3372 (0xd2c)**, derived ctor FUN_100019b0.

## 2. Constructor (FUN_100019b0, base ctor FUN_10002b70)
Base identical pattern: SPEED f +0x14 (1.0), RUN b +0x18, LAYER i +0x1c. Derived: vtable = PTR 0x1000915c; name "slierten"; **SPEED = 30.0**; identity 4×4 written at +0xce0; +0xd28 (helper ptr) = 0. Params:
| name | type | member | default | help |
|---|---|---|---|---|
| filename | 2 string | +0xcb4 | "" | "Filename of zeus file to use" |
| periodx | 0 float | +0xcbc | **2000.0** | "Periode van de sinus" |
| periody | 0 float | +0xcc0 | **2000.0** | " |
| periodz | 0 float | +0xcc4 | **2000.0** | " |
| multi | 0 float | +0xcc8 | 1.0 | "multiplier" — **overwritten every frame** (= phase/30), script value irrelevant |
| uitslagx | 0 float | +0xccc | **20.0** | "Uitslag x" (amplitude; script sets 5) |
| uitslagy | 0 float | +0xcd0 | **20.0** | |
| uitslagz | 0 float | +0xcd4 | **20.0** | |
| maxLength | 0 float | +0xcd8 | **88.0** | "Lengte waarbinnen niets gebeurd" (dead zone radius) |

Commands: **"reset"** (registered, no handler → no-op), **"load"**.

## 3. Derived vtable @ 0x1000915c (base @ 0x100091f0)
| slot | addr | meaning |
|---|---|---|
| 0 | 0x10001da0 | sets cAxStr +0x08 |
| 1 | 0x10001df0 | returns 1 |
| 2 | 0x10002ee0 | RegisterParam |
| 3 | 0x10002f90 | RegisterCommand |
| 4 | 0x10001e00 | **Load/Start** (started(+0x10)=1, lastMs=now, phase=0) |
| 5 | 0x10001e20 | **Draw** |
| 6 | 0x100030b0 | SetParamByIndex |
| 7 | 0x10003030 | SetParam(name,val) |
| 8 | 0x10001ea0 | ExecuteCommand → vcall +0x24 |
| 9 | 0x10001ed0 | **OnCommand** |
| 10 | 0x10002080 | nop |
| 11 | 0x10003130 | thunk `jmp [0x10009104]` = **WINMM timeGetTime** |
| 12 | 0x10001d20 | scalar deleting dtor |

## 4/5. Load command (OnCommand FUN_10001ed0)
Only "load":
1. `scene(+0xcb8) = LoadZeu(filename)`.
2. camera02: `GetCamera("camera02")->SetAsCurrent()`; again GetCamera → vcall slot1 (+4) = **cCamera::Handle** (evaluate transform; time arg not visibly pushed — see Uncertainties); `CalcMatrix()`; copy camera02 matrix (+0x14, 16 floats) → `+0xce0`.
3. `obj = Get3dObject("Slierten")` (AxError "Please name the slierten object 'Slierten'..." if null). Backup ALL original vertices: `+0xcdc = new[vertCount*0x2c]`, memcpy of every 44-byte vertex (vertCount = u16 at obj+0xca).
4. FUN_10002540:
   - `+0xd24 = 2` blobs; `+0xd20 = new blob[2]`, each 0x14 bytes `{x=0,y=0,z=0, r=80.0 (0x42a00000), strength=1.0}`.
   - `Get3dObject("Blobs")` (AxError "Please name the cylinder object 'Blobs'..." if null).
   - `+0xd28 = new(0x60) MarchingHelper(BlobsObj, maxVerts=2000, maxTris=4000)` (FUN_10001000):
     helper layout: +0 grid, +4 c3dObject*, +8 bucket.indices, +0xc index write cursor, +0x10 bucket.verts, +0x14 &bucket.faceCount, +0x18 &bucket.vertCount, +0x1c maxVerts, +0x20 maxTris, +0x28 threshold=**0.7** (0x3f333333), +0x30..0x38 min, +0x3c..0x44 max, +0x48..0x50 cell size, +0x54/58/5c dims.
     Ctor calls FUN_10001610: `c3dObject::FreeVertices/FreePolygons`, `AllocatePolygons(obj,0,maxTris*3=12000)`, `AllocateVertices(obj,0,2000)`; caches bucket0 pointers; sets **all vertex diffuse = 0xffffffff**; vertCount=faceCount=0.
   - `SetCellSize(25.0, 8.0, 8.0)` (FUN_10001500, overrides ctor's 8,8,8).
   - `SetBounds(−140,−140,−140, 140,140,140)` (FUN_10001520) → dims = trunc((max−min)/cell + 1.0) (verified disasm 0x1556–0x1591): **nx=12, ny=36, nz=36**; grid = new[nx·ny·nz·0x28] (40 B/point: pos xyz, field value, 6 edge-vertex cache slots).

## 6. Draw (slot 5, FUN_10001e20)
```
if (!RUN) return;  if (!started) vcall Load;
phase += (AxGetTimer()-lastMs) * 0.001f * SPEED;     // 0x10009194
lastMs = AxGetTimer();
multi(+0xcc8) = phase * (1/30.0f);                   // 0x10009190
DeformSlierten();                                    // FUN_10002090
UpdateBlobs();                                       // FUN_10002770
scene->Render(phase);                                // draws both objects
```
No camera set here — FUN_10002090 leaves **camera01** current (below).

### DeformSlierten (FUN_10002090) — x87 verified 0x10002090–0x1000234c
`obj = Get3dObject("Slierten")`. For each vertex i (orig = backup[i] from +0xcdc, live = bucket0 verts):
- Dominant axis: compare `|trunc(orig.y)|` vs `|trunc(orig.x)|` vs `|trunc(orig.z)|` (integer abs of __ftol):
  axis=0 if |x|>|y| && |x|>|z|; axis=1 if |y|>|x| && |y|>|z|; axis=2 if |z|>|x| && |z|>|y|.
  **NB `axis` is NOT reset per vertex** — on exact ties it silently keeps the previous vertex's value (incl. the skip value 100).
- `len = sqrt(orig.x²+orig.y²+orig.z²)`; if `len < maxLength` → axis=100 (vertex not touched this frame; keeps whatever it had — original .zeu data if never deformed).
- `d = sin( (2·(len−maxLength)·π / period<axis>) · (sin(multi)·8.0 + 12.0) )`
  (π f64 @ 0x100091a0, 8.0 @ 0x100091b0, 12.0 @ 0x100091a8; multi = phase/30)
- axis==0 (periodx/uitslagx): live.x = orig.x; live.y = orig.y + d·uitslagx; live.z = orig.z − d·uitslagx
- axis==1 (periody/uitslagy): live.x = orig.x + d·uitslagy; live.y = orig.y; live.z = orig.z + d·uitslagy
- axis==2 (periodz/uitslagz): live.x = orig.x + d·uitslagz; live.y = orig.y − d·uitslagz; live.z = orig.z
Then:
- `c3dObject::CalcNormals(obj, bucket0)`.
- `obj->flags(+0xc0) ^= 1; vcall obj slot1 (+4) = c3dObject::Handle; flags |= 1` — frame 1: bit0 was 0 → Handle skipped (bit0 momentarily 1), afterwards bit0 stays 1 (external control, scene Render won't re-animate); frames ≥2: ^1 clears bit0 so the explicit Handle evaluates the object's transform, then bit0 set again.
- `GetCamera("camera02")->SetAsCurrent()`; `M = cam02Matrix × objLocalMatrix` where cam02Matrix = `(*(scene+4))->matrix(+0x14)` (scene+4 = current camera per Zeus notes); the camera matrix is also copied to this+0xce0.
- Per vertex: `n = bucketNormals[i].xyz / bucketNormals[i].w` (1.0 f64 @ 0x10009198 / w); **tex1** (vert+0x24/+0x28) = `( (M00·nx+M10·ny+M20·nz)·0.499 + 0.5, (M01·nx+M11·ny+M21·nz)·0.499 + 0.5 )` (0.499 f64 @ 0x10009150, 0.5 f64 @ 0x10009148). Same scheme as smoke's env UVs but with 0.499.
- `matmgr->materials(+4)[bucket0.materialId]->envMode(+0x14) = 0` → **disables Zeus's own CalcEnv** for sliertmat (script declared `calcenv`; the plugin supplies its own env UVs instead).
- `GetCamera("camera01")->SetAsCurrent()` — so the actual scene render uses camera01; camera02 exists only to drive the env-map matrix.

### UpdateBlobs (FUN_10002770) — skipped entirely if helper(+0xd28)==0 (i.e. before "load")
Blob motion (x87 explicit in decomp, φ = phase·0.05f @ 0x100091d8):
```
blob0 = ( sin(φ)·50.0, cos(φ)·60.0, sin(φ)·50.0 )     // 50 @ 0x91d0, 60 @ 0x91c8
blob1 = ( cos(φ)·50.0, sin(φ)·40.0, sin(φ)·(−60.0) )  // 40 @ 0x91c0, −60 @ 0x91b8
```
Then:
1. FUN_10002850 fill grid: x fastest (idx = (z·ny + y)·nx + x), point pos = min + (i·cell); value = **field(p) − 0.7**, field FUN_100026e0: `Σ_blobs (d² ≤ r²) ? strength·(1 − d²/r²)² : 0` (d² = |p−blob|²; r=80, strength=1).
2. FUN_10001060: vertCount=faceCount=0.
3. FUN_10001080 **marching cubes** into the Blobs bucket:
   - Grid-point struct: floats [0..2] pos, [3] value, [4..9] cached edge-vertex indices, reset to 0xffffffff (read back as float == −NaN sentinel) each frame.
   - Corner mapping for cell at p=(x,y,z): v0=(x,y+1,z), v1=(x+1,y+1,z), v2=(x+1,y+1,z+1), v3=(x,y+1,z+1), v4=(x,y,z), v5=(x+1,y,z), v6=(x+1,y,z+1), v7=(x,y,z+1). Bit i of the case index set iff value(v_i) < 0.0.
   - **Edge table @ 0x1000b030** = u16[256], **tri table @ 0x1000b230** = int8[256][16]; first entries match the standard (Bourke) marching-cubes tables exactly (0x000,0x109,0x203,0x30a,… / case1 = {0,8,3,−1}, case3 = {1,8,3,9,8,1,−1}) — treat as the standard tables, extract from binary when porting.
   - Edge interpolation FUN_100016c0(edgeCode, a, b): if cached index (a's slot) valid, reuse; else new vertex idx = vertCount++; pos = a.val==b.val ? a.pos : a.pos + (b.pos−a.pos)·(a.val/(a.val−b.val)); cache into both endpoints: +x edges (codes 0x01,0x23,0x45,0x67) → a[5]/b[4] resp a[4]/b[5] per direction; ±z edges (0x12,0x30,0x56,0x74) → a[8]/b[9] / a[9]/b[8]; −y edges (0x04,0x15,0x26,0x37) → a[7]/b[6].
   - Triangles: for each triple in triTable[case]: FUN_10001950 writes 3 u16 indices, faceCount++; AxError "...MARCHING RENDER, TO MUCH POLYS..." if faceCount ≥ maxTris−2.
4. FUN_10002aa0 → FUN_10002950 per generated vertex: fake normal + UVs:
   `g = Σ_blobs (blob−v)·(1/max(|blob−v|³, 1e-5))` (1e-5 f64 cmp @ 0x91e8, f32 substitute @ 0x91e0); `n = g·(−1.0/|g|)` (−1.0 @ 0x91dc; i.e. normalized, pointing away from blobs); store n at vert+0x0c..0x14; **tex0 AND tex1** (+0x1c/+0x20 and +0x24/+0x28) = `(n.x·0.499+0.5, n.y·0.499+0.5)`.
5. FUN_10001490(helper, 0) — argument 0 → **no-op** (would be CalcNormals+UV path if nonzero).

The Blobs object is never hidden/flagged: `cScene::Render` draws the freshly generated MC mesh (and the deformed Slierten mesh) with their .zeu materials — subject to Zeus's draw-twice quirk (see NOTES.md).

## 7. Zeus manipulation summary
- Get3dObject("Slierten"): vertices deformed in place from a load-time backup; CalcNormals per frame; flags +0xc0 bit0 set (external control) with a per-frame ^1/Handle/|1 dance; its material's env-mode (+0x14) forced 0; tex1 env UVs written by plugin.
- Get3dObject("Blobs"): mesh fully regenerated per frame via AllocateVertices/AllocatePolygons buffers (2000 verts / 4000 tris max), diffuse fixed white.
- Cameras: camera02 = env matrix source (SetAsCurrent + CalcMatrix at load, SetAsCurrent mid-frame), camera01 = render camera (SetAsCurrent last).
- scene->Render(phase) each frame.

## 8. Uncertainties
- `cCamera`/`c3dObject` vcall slot 1 (+4) = Handle(t) per NOTES.md; the float time argument at these call sites is not visibly pushed in the decomp (Ghidra artifact) — behavior assumed "evaluate transform at current/last t". Low impact (camera02 and Slierten transforms appear static in the scene).
- Axis-selection carry-over on exact |x|/|y|/|z| ties (uninitialized `axis` between vertices) is faithful to the binary; a port should replicate the stateful variable, not "fix" it.
- `+0x24` of the marching helper (set 0 in ctor) is never read — purpose unknown, ignorable.
- MC tables verified only for the first 4 cases against the standard tables; extract the full 256-entry tables from the binary (file offsets = RVA 0xb030 / 0xb230, .data raw==RVA in this build — verify with pefile when extracting).
- FUN_10002090 branch signs for axis 1/2 taken from Ghidra's explicit float expressions (x87 fully rendered there); axis-0 branch and everything upstream verified instruction-level.
