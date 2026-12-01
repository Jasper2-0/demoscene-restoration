# Scene mesh -> vertex/index buffer (Noir3D 1.0, Jul 2004)

How `scenes/<Scene>/<Node>.surf` plus its `<NODE TYPE="model"><SURFACE>` becomes the
vertex buffer and index buffer the original draws. Implementation:
`web/js/engine/surf.js` (file format), `web/js/engine/mesh.js` (`buildSurface`). Check:
`work/verify/mesh-vs-oracle.mjs` (MODE: CHECK, sabotage via `MESH_SABOTAGE`).

Addresses are VAs in `ptt.unpacked.exe` (base 0x400000). Calls in the listings go through
incremental-link thunks; `re.py fn` resolves them (`call 0x4f9358 ->546d00`).

Status words below are this note's classification. **No evidence record exists yet**
(`work/evidence/claims/` was out of scope for this patch); until one does, nothing here is
`PROVEN` in the evidence-check sense — "PROVEN" below means "from the artifact AND
reproduced bit-exactly against the original's own dumped buffers", the bar such a record
would need.

## 0. Result (2026-11-29)

`node productions/push-the-tempo/work/verify/mesh-vs-oracle.mjs` over the recordings then
present (19 recordings g1…g82, 222 mesh draws): 8 of the 15 meshes that have a scene node
were drawn (Bloem2 ×7 in 44-byte form, Bot ×1 in 52-byte form with blend weights); every
checked float — blend weights included — is **bit-exact** (max |d| = 0 in every column), every index list equal, no
unpaired mesh draw. Greeble2 (v3), Spike/Hedra01 (v5, seams) and TestMesh/Hedra02 (v5)
were not yet in any recording; their behaviour below is derived from the code only
(HYPOTHESIS until a recording covers them).

## 1. What the reader loads — PROVEN

Member layout of `Noir3D::Surface` (vtable 0x6ed1ac; `TriangleList` 0x6f1e14), from the
accessor bodies 0x545560–0x5462d4 (`add ecx, 0x..` before the DataArray call):

| member | what | how known |
|---|---|---|
| +0x2c | indices (u16) | reader tag 1; `hasIndices` 0x5455e0 |
| +0x34 | texIndices (u16) | reader tag 2; `indices->getSize() == texIndices.getSize()` assert at 0x5c2e83 |
| +0x44 | transformed vertices | "getTransVertices" enforcement at 0x5c... (`545b10`) |
| +0x4c | positions (3×f32) | reader tag 4; assert "positions" 0x5ad37f |
| +0x54 | normals | assert "normals" 0x5ad3b3 (getter 0x545c90) |
| +0x5c | tangents | reader tag 6; assert "tangents" 0x5ad3e7 (getter 0x545de0) |
| +0x64 | (binormals?) | reader tag 7 |
| +0x6c + 8·layer | texCoords[layer] | assert "texCoords" 0x5ad41d (`lea ecx,[ecx+8*eax+0x6c]` 0x5460ad) |
| +0x12c | position count | set by the reader: `mov [ecx+0x12c], eax` 0x546dd6 after reading tag 4 |
| +0x130 | vertex count after upload | `FUN_005452a0` 0x5c3784 |
| +0x134 | index count | `mov [ecx+0x134], eax` 0x546d51 after tag 1 |
| +0x138 | bound box min, +0x144 max | XML BOUNDBOX (0x5468e0), `FUN_00546540` |
| +0x17c | triangle count | XML NUMTRIANGLES (0x5b3870), then overwritten `= +0x134 / 3` (0x5ae4f0) |

`Surface::read` = **FUN_00546d00** (vtable +0x10 of Surface and TriangleList) asks the chunk
reader for exactly these tags (`push 0xe00000..` / `call ->59b820` "has chunk"):

```
546d0f: push 0xe0000001   -> +0x2c   (546d2f push 0xe0000001; call ->59c3c0)
546d57: push 0xe0000002   -> +0x34
546d94: push 0xe0000004   -> +0x4c
546ddc: push 0xe0000006   -> +0x5c
546e11: push 0xe0000007   -> +0x64
```

A byte scan of the whole image for the dwords 0xE0000005 and 0xE000000A finds them only
in the WRITER FUN_00546c00 (0x546cc3, 0x546ced). **So the normals (tag 5) and texcoords
(tag 0xA) in every shipped file are never loaded.** The shipped files carry tags 1,4,5
(v3) and 1,2,4,5,A (v5); tags 6/7 occur in none. The model loader FUN_00582e80 opens
`<name>.surf`, reads root chunk 0xdeadbeef (`push 0xdeadbeef` → 0x59c3c0) and then calls
the surface's vtable +0x40 with the XML node.

## 2. Load-time preparation — PROVEN

TriangleList vtable +0x40 = FUN_005ae4f0: XML (FUN_005b3870 → FUN_005468e0, which reads
MAXVERTICES, MAXINDICES, MATERIAL, **BOUNDBOX → +0x138**, BOUNDSPHERE, then NUMTRIANGLES),
then `+0x17c = +0x134 / 3`, then vtable +0x30 = **FUN_005acf10**:

```
FUN_005ae410()                     box.extend(p) for every position (59c4b0)
vtable+0x38 (FUN_005ae470)         bounding sphere (not part of the vertex buffer)
if !hasNormals:      vtable+0x1c   FUN_005acfb0  normals
if !hasTexCoords(0): vtable+0x28   FUN_005adbd0(0, 1.0f, 1.0f)   (push 0x3f800000 ×2, push 0)
if !hasTangents:     vtable+0x20   FUN_005ad280  tangents
FUN_005adff0; if (..) FUN_005adda0  face normals / edge list (shadow volumes, not the VB)
```

Since the reader never loads normals or texcoords, all three generators run for every
mesh, v3 and v5 alike.

### 2a. Bound box — PROVEN (code), OBSERVED harmless on the shipped data

The box starts as the XML `<BOUNDBOX>` (all-zero in every shipped scene except
TestMesh/Hedra02, whose XML box equals its extent) and is extended per position by
FUN_0059c4b0: `max = 59d080(p, max)` (`p <= max ? max : p`), `min = 59d0b0(p, min)`
(`p < min ? p : min`). So min.x = min(XML min.x, positions). Every shipped mesh straddles
x = 0, so the zero box changes nothing here — but a port that used the bare positions'
extent would be wrong for a mesh entirely on one side of x = 0. `buildSurface` therefore
REQUIRES the XML box (`surfaceAttrsFromXml`).

### 2b. Normals — FUN_005acfb0 — PROVEN

memset 0 (call 0x5ec660, `+0x12c * 0xc` bytes); for t < `+0x134/3`:
`e1 = P[i1] − P[i0]`, `e2 = P[i2] − P[i0]` (FUN_0051a280 → FUN_0051e880 `fld [this]; fsub
[v]`), `n = normalise(cross(e1, e2))`, added to the three corners (FUN_0055ce20 `fld
[this]; fadd [v]`); then every vertex normalised.

- cross FUN_00577af0: `x = this.y*v.z − this.z*v.y` (`fmul` / `fsubr [first]`: first
  product minus second), cyclic.
- **normalise FUN_0055cdb0 has NO zero-length guard** (wunderbar's 2005 one has):
  ```
  55cdbc: call ->51a1f0        ; length
  55cdc1: fdivr dword [0x6ea318] ; 1.0 / length
  55cde8: fld [ebp-4] ; fmul [edx+4*ecx] ; fstp [ecx+4*eax]   ; v[i] = inv * v[i]
  ```
  A degenerate triangle gives 1/0 = inf, inf·0 = NaN, and the NaN spreads into the
  vertex sums. The original's own buffer for Bloem2/GeoSphere1 holds 225 NaN floats
  (35 normals, 40 tangents); the port reproduces exactly those.
- length FUN_0051a1f0 = CRT sqrt (0x5ead24, double) of FUN_0051e810, the squared length
  `s = 0; s = x² + s; s = y² + s; s = z² + s` (fadd [ebp-8] into the running sum).

### 2c. Texture coordinates — FUN_005adbd0(layer, scaleU, scaleV) — PROVEN

One UV **per position** (loop to `+0x12c`; the layer array is created by FUN_00545fb0
with `mov ecx, [eax+0x12c]`). Constants: `[0x6ea57c] = 2.0f`, `[0x6f1e08] =
3.1415927f` (re.py f32).

```
5adc43: call ->5aed60        ; width = max.x − min.x   (5aed7f fsubr: [max] − min)
5adc87: fcomp [0.0]          ; assert "width > 0.0f" (N3D_TriangleList.cpp:0x114)
5adcf7: fld [p.x] ; fsub [min.x] ; fmul [scaleU] ; fdiv [width]       -> u
5add0e: push p.z ; push p.y ; call ->5aecf0                            ; atan2(p.y, p.z)
         (5aecf0: fld [ebp+0xc] -> qword ; fld [ebp+8] -> qword ; call 5f24e0 ; fst dword)
5add25: fld [scaleV] ; fmul [a] ; fld [2.0] ; fmul [PI] ; fdivp      -> v = (scaleV·a) / (2·PI)
```

### 2d. Tangents — FUN_005ad280 — PROVEN

```
5ad311: hasTexIndices? (545780) and !texIndices.empty() (5aec70 -> 597930)
        -> uvIdx = texIndices data ; else uvIdx = position indices   (5ad356..5ad35f)
```

For t < `+0x17c`: corners i0,i1,i2 from the position indices ([ebp-0x3c], 0x5ad49d..),
u0,u1,u2 from uvIdx ([ebp-0x50], 0x5ad4dc..). For each axis k:
`a = (P[i1].k − P[i0].k, UV[u1].u − UV[u0].u, UV[u1].v − UV[u0].v)`, `b` likewise with
corner 2; `c = cross(a, b)`; `tangent.k = |c.x| > 0 ? −c.y / c.x : 0`
(`5ad96a fcomp [0.0]; test ah,0x41` — NaN also takes the 0 branch; `fld [c.y]; fchs; fdiv
[c.x]`). The (−c.z / c.x) values are computed too but unused. The tangent is normalised
(no guard), added to the three POSITION corners (0x5ada12..0x5ada4e), and every
position's sum normalised (0x5ada58..). No orthogonalisation against the normal.

## 3. Upload / unweld — FUN_005c2b10 (RendererD3D vtable +0x58) — PROVEN

Only when the surface has texIndices (v5). `[ebp-0x78]` = indices, `[ebp-0x154]` =
texIndices; an empty texIndices list is first replaced by a copy of the indices
(0x5c2e3d..0x5c2e57).

```
5c2f28..5c2fcb  for i in 0..indexCount-1:
                  node = new {u16 tex = texIndices[i]; int i; next}
                  node.next = bucket[indices[i]]; bucket[indices[i]] = node     ; PREPEND
5c3050..5c31b4  n = 0; for p in 0..posCount-1: for node in bucket[p]:
                  newIdx[node.i] = n (u16)
                  for each later node in the list with the same tex: newIdx[..] = n; delete it
                  n++
5c34bb..5c374b  n = 0; for p: for node in bucket[p]:
                  pos[n] = P[p]; normal[n] = N[p]; tangent[n] = T[p]          ; by POSITION
                  uv[n]  = UV[node.tex]                       (5c3606: push [ebp-0x19c])
                  n++
5c3755          assert newIndex == maxIndex ; +0x130 = n
```

So the vertex order is: positions ascending; within one position, its distinct texIndices
in order of their LATEST occurrence in the index list. Normals and tangents of the copies
are the position's (no split along seams). Mesh with no texIndices: no unweld, vertex =
position. `MESH_SABOTAGE=bucketorder` (earliest-first) and `noweld` fail the check.

Then the static stream is interleaved per vertex (0x5c3... loop to `+0x130`): position,
normal, tangent, [binormal], texcoord layers, then per layer blend weight / blend index —
here POSITION f3 @0, NORMAL @12, TANGENT @24, TEXCOORD0 f2 @36 = 44 bytes (recorded decl
e.g. g8 00814400).

Index count: Hedra02 has 180000 indices but only 29862 distinct (p, t) pairs (position
29862 is unused), so its draw should have 29862 vertices, not the XML's NUMVERTICES 29863 —
HYPOTHESIS until TestMesh is recorded. No mesh needs more than 65535 vertices.

## 4. Stream 1 (16 bytes) — OBSERVED

Every mesh draw also has a 16-byte stream 1 bound, but no declaration any mesh draw uses
references stream 1, so the device ignores it. Its content in g1/g8/g26 is
`(x, y, z, 1)` of **Greeble2/Sphere02**'s positions (vertex 0 = (0, 400, 0); the first 2936
floats-quads equal Sphere02's positions bit for bit): it is the shadow-volume position
buffer that the upload builds (`local_1c4 = count << 5`, two float4 per position, w = 1.0
then 0.0: `fld [1.0]; fsub (float)pass` at the loop 0x5c3... ) for the last surface
uploaded, left bound. Not part of the mesh; not reproduced.

## 4b. Blend weights (52-byte vertex) — PROVEN

The Bot part's draws use a 52-byte stream 0: the 44-byte vertex plus BLENDWEIGHT0/1 FLOAT1
at +44/+48 (decl 0B65B9D0 in g30). They come from **FUN_00507140(surface, &centre, 0.01f)**,
called at Load by three effects (0x509fc0, 0x510213, 0x511f3f — EnormBot / IetsMinderBot /
Spikes per work/re/effects-b.md), each with `centre = Vector3(0,0,0)` (`push 0; push 0; push
0; call ->51a0c0` at 0x509f58 / 0x5101a8 / 0x511ed7); the third argument (0x3c23d70a) is
never read. It creates weight layers 0 and 1 sized by the POSITION count (FUN_00546120)
and per position:

```
5071cf: d = P[i] − centre            (51a280)
5071ee: call ->51a1f0                ; w = |d|  (CRT sqrt of ((0+x²)+y²)+z²)
5071f9: fmul [0x6ea320]              ; × 0.005f (0x3ba3d70a)
507205: fsub [0x6ea31c]              ; − 0.3f   (0x3e99999a)
507211: fcomp [1.0]; test ah,0x41; jne   -> if !(w <= 1) w = 1   (NaN kept)
507228: fcomp [0.0]; test ah,5;   jp     -> if (w < 0) w = 0
50723c: fld [1.0]; fsub w            ; weight0 = 1 − w ; weight1 = w
```

The upload copies weights by position (`507320(p)` at 0x5c3661) and interleaves them after
the texcoords. `buildSurface(surf, attrs, { blendWeights: true })` produces this form
(`DECL_MESH_BLEND`); which draws need it is the effects' business.

## 5. Out-of-range texIndices — UNKNOWN (by nature)

In every shipped v5 file a texIndex either equals its position index or is ≥ the position
count (the seam copies point into the file's extra texcoords, which the engine never
reads): Bot/GeoSphere02 660 corners (245 distinct tex ≥ 17551), Spike/Hedra01 298 (107 ≥
5282), Bloem2/GeoSphere03 18 (not in any scene node). The UV array has one entry per
position, so:

- the tangent loop reads `UV[t]` past the end of the array for those corners, and
- the unweld copies `UV[node.tex]` from past the end (0x5c3606).

The recorded values there are debug-CRT heap bytes: `0xFDFDFDFD` (the no-man's-land
guard) and the next block's `_CrtMemBlockHeader` words (small integers, pointers such as
0x006ebd88) — e.g. Bot UV bit pairs `fdfdfdfd,061000f0`, `1,fdfdfdfd`, `7,5355000e`,
`6ebd88,1`, `c,1`, `0,0` (114 distinct over 245 vertices). The tangents touched by such
corners come out NaN at 533 of 699 affected vertices and arbitrary at the rest. This is
heap layout, not recoverable from the artifact. `buildSurface` flags exactly these floats
in `unknown` (UV of an out-of-range copy; tangent of every position a bad corner touches)
and writes PLACEHOLDER values (UV (0,0) for an out-of-range read, and the tangent that
follows from it). The check excludes and counts them (Bot: 31044 floats over 12 draws).
A port that wants something sensible on those seams must choose it — that choice is not
recovery.

## 6. Arithmetic — PROVEN (bit-exact)

Device created without FPU_PRESERVE, so x87 runs at 24-bit precision: every + − × ÷ √ is
rounded to float32 (`Math.fround` after every operation, operand order as above). atan2
and sqrt go through the CRT in double and are rounded when stored. Result: every checked
float bit-identical to the original over 222 mesh draws in 19 recordings.

## 7. The Spikes grid — Scene::CreateGrid FUN_00565050 — PROVEN (code), see §0 for the run

Spikes' Load: `CreateGrid(out, 5, 5, 2500, 2500)` (log line "Creating grid, xsegs:5 ysegs: 5
width:2500 height:2500" in every recording's log.txt), then the surface's vtable +0x30
(prepare, FUN_005acf10 — 0x5653a8). The geometry is FUN_00563360(out, xsegs, ysegs, width,
height, texcoords=1):

- TriangleList (FUN_00561f80 → ctor FUN_005acd70) with **xsegs·ysegs vertices** and
  (xsegs−1)(ysegs−1)·2 triangles — "segs" are vertex counts per side (25 vertices, 32
  triangles here). Stream flags 0x87 = indices | positions | normals | texcoord 0
  (FUN_005454d0: bit 1 → 545560, 2 → 545960, 4 → 545bc0, 0x80 → 545fb0).
- Positions are value-initialised (Vector3 ctor FUN_00521110 writes 0 to all three), so
  z = 0. For j < ysegs (outer), i < xsegs (inner), vertex j·xsegs + i:
  ```
  563431: fld width; fchs; fmul [0x6ea580=0.5]  -> x0 = −width·0.5
  56343f: fld height; fmul [0.5]                -> y0 = height·0.5
  56348e: fild i; fmul width; fidiv xsegs; fadd x0       -> x
  5634bb: fild j; fmul height; fidiv ysegs; fsubr y0     -> y = y0 − (j·height)/ysegs
  5634e8: push 0x3f800000; push 0; push 0 -> normal (0, 0, 1)
  5635ab: fild i; fadd st,st; fidiv xsegs -> u = 2i / xsegs   (v likewise with j, ysegs)
  ```
  So x runs −1250 … +750 and y +1250 … −750: the grid is NOT centred (last vertex at
  i = xsegs−1), and UVs run 0 … 1.6.
- Indices per cell (j < ysegs−1, i < xsegs−1), a = j·xsegs + i:
  `a, a+xsegs, a+xsegs+1, a, a+xsegs+1, a+1` (u16 via _RTC_Check_4_to_2).
- prepare: normals and texcoords exist, so only tangents are generated (FUN_005ad280, no
  texIndices; mesh.js `computeTangents`, now exported). No unweld. 44-byte vertex.

`web/js/engine/grid.js` `buildGrid(5, 5, 2500, 2500)`.

Model flags on the grid: **0x582940(b)** stores b at model +0x114, read only by
FUN_00582bc0 (`if (+0x114 && !…) renderer.setTransform(model+0x88); renderer.draw(surface)`)
— it is the model's *render/visible* flag. **0x5829a0()** clears +0x115 — the CASTSHADOW
flag (the scene loader sets +0x115 = 1 at 0x582ec1 and serialises it as CASTSHADOW,
0x582cd7; Light::findInteractions 0x583d60 tests it via 0x582a50) — and destroys the
model's existing light interactions (walk of 0x57c4a0 list, virtual destructor). So the
grid is drawn but casts no shadow volume.

## 8. Shadow volumes — PROVEN against f57 (VB, silhouette indices); constants by code

**Which models get a volume that is drawn.** `Light::findInteractions` FUN_00583d60 runs
when the light is added (log "Finding light interactions for light Light1" right after
"Adding light"), only if the light's +0x15c (castShadows) is set. It walks the scene's
object vector (8-byte smart-pointer elements, pushed by Scene::AddObject FUN_00565d30 →
0x569950, i.e. in XML/creation order) and, inside each element, the node chain via
+0x10c (0x57c460). For a node that is a model (0x584320: +200 == 1) with CASTSHADOW
(+0x115, 0x582a50) it creates `ShadowVolume(renderer, model, light)` (FUN_005b5bf0) and
links it. The light's chain uses SV+0x3c (prev) / SV+0x40 (next) and the light's head
+0x110; the model's chain uses SV+0x44/+0x48 and the model's +0x110.
**The bug that decides the result:** the "previous interaction" local [ebp−0x1c] is reset
to 0 at the start of EVERY scene object (0x583e7e, inside the outer loop), and when it is
0 the new volume is written to the light's head (`0x583f46: mov [light+0x110], sv`). So
each caster in a new scene object OVERWRITES the light's list head, and only the volumes
created for the LAST scene object that contains a caster stay reachable from the light.
The others exist (attached to their models) but are never updated (FUN_00583930 walks the
light chain) and never drawn (FUN_005c7700 walks it too). Greeble: five casters (log
"Found 5 light interactions"), each its own scene object; Sphere02 is the last
`<NODE TYPE="model">` in greeble.xml → one volume, Sphere02. f57 draws exactly that.
Rule for the port: per shadow-casting light, at the time the light is added to the scene,
the drawn volumes are the casters found in the last scene object (in AddObject order)
that has any caster — for scenes loaded from XML, the last CASTSHADOW model node.

**Vertex buffer** — every static surface gets one at upload (FUN_005c2b10
0x5c3a22..0x5c3c1b): `bytes = N·32`; for pass 0, 1: for i < N: `(P[i].xyz, 1.0 − pass)`
(`5c3ba4 fild pass; fsubr [1.0]`), P = the upload's position array ([ebp−0xc4], the
UNWELDED one when the surface has texIndices), N = [ebp−0x88] = the position count before
the unweld. Bound by FUN_005c1f90: `SetStreamSource(1, vb, 0, 16)` +
`SetVertexDeclaration(m_shadowDecl)` (renderer +0x18c, created 0x5c0cdf: stream 1 FLOAT4
POSITION). f57 draw #5: 59424 floats bit-exact.

**Edges** (prepare → FUN_005adda0 → +0x190): hash set, bucket count = index count;
triangle t contributes (i0,i1), (i1,i2), (i2,i0) (0x5ade36..0x5adec9); hash FUN_005af720 =
`(max & 0xffff)·(min & 0xffff)·4` mod count (FUN_005af500); unordered equality
(FUN_005af800); new edge {a, b, t1 = t, t2 = −1 (ctor FUN_005aed90)} appended at the end of
its bucket list (0x5b0380); a repeat stores t2 (0x5adf20). Read out bucket 0..n−1, each
front to back (FUN_005af890 / FUN_005afa50 / FUN_005aedc0).
**Face normals** FUN_005adff0: normalise(cross(P[i1] − P[i0], P[i2] − P[i0])) per triangle
(16-byte records, normal at +4) — `this` of the subtraction is P[i1] (0x5ae0a3..0x5ae0b6).

**Silhouette — per light position.** ShadowVolume::update FUN_005b5ec0 computes the
object-space light position and calls the caster surface's vtable +0x2c =
**FUN_005ae1e0(out = SV+8, L)**:
```
5ae2b2: d = P[i0] − L            (51a280, this = P[indices[3t]])
5ae2d6: s = dot(n_t, d)          (577d80: s = 0; s = n.x·d.x + s; … y; … z)
5ae2db: fcomp [0.0]; test ah,0x41 -> facing[t] = s > 0
then for each edge (list order): if t2 != −1 and facing[t1] != facing[t2] (FUN_005aeef0):
   facing[t1] == 0 ? push swapped (b, a) (FUN_005aee40 → 5aeea0) : push (a, b)
```
FUN_005b61c0 then builds, per silhouette edge (a, b) of SV+8 (`add ecx, 0x8` before every
5afbc0 / 5b6c20 call): `a, b, b+N, a, b+N, a+N` (u16; N = caster +0x12c, assert N < 65536).
Caps are dead code (0x5b6095 `mov byte [ebp−0x35], 0` … 0x5b60a8 `test`). The update only
runs when its counter +0x38 was even (0x5b5f04..0x5b5f21: test old value & 1, then
increment) — i.e. on the 1st, 3rd, 5th … call; in between the previous list is redrawn.
f57 draw #5: with the recorded c4 (osLightPosition) as L, 19248 indices, **equal**.
That the update's own L equals the shader constant's xyz is OBSERVED (one frame), the
code path computing it (5b5f28..5b6038: light world position, model+0x88, 5b6d90/5b6cf0)
was not transcribed.

**Draw** FUN_005c1400 (renderer vt +0x5c via FUN_005c1060, skipped when SV+0x24 index
buffer is null): upload, bind stream 1 + shadow decl, SetIndices, then FUN_005c1490(mode 0,
flag 1): `DrawIndexedPrimitive(TRIANGLELIST, 0, 0, 2N, 0, indexCount/3)`.

**Pass order** — FUN_005c7700 (from FUN_005c0f30) per light:
1. light vt+0x28 = FUN_00583930 → update every reachable ShadowVolume (silhouette);
2. shadow pass shaders/states (FUN_005c4de0 …), `extrusionFactor` = renderer +0x178
   (FUN_005c6320, handle 0x765f5c), light constants FUN_005c6350;
3. for each volume on the light chain: renderer vt+0x30(caster model+0x88), FUN_005c5ff0
   (sets projViewTransform 0x765d78, viewWorldTransform 0x76619c, transform 0x765d5c,
   worldTransform 0x7659e4, viewTransform 0x7660d4, osLightPosition 0x765e24,
   osViewPosition 0x765db0 — the setter every lit draw uses), vt+0x5c draw.

Recorded state sequence (g8, a light with no volumes; f57 has the same around draw #5):
```
vs pointshadow (transform c0–c3, osLightPosition c4, extrusionFactor c5), ps shadow
CULLMODE(22)=1 NONE · ZWRITEENABLE(14)=0 · SCISSORTESTENABLE(174)=1 · STENCILENABLE(52)=1
TWOSIDEDSTENCILMODE(185)=1 · STENCILPASS(55)=7 INCR · CCW_STENCILPASS(188)=8 DECR
ALPHABLENDENABLE(27)=1 · DESTBLEND(20)=2 ONE · vc5 = 100000 ×4
[volume draws]
light pass: CULLMODE=3 CCW · SCISSOR=0 · TWOSIDED=205 (0xCD, an uninitialised debug-heap
byte passed as a BOOL) · STENCILPASS=1 KEEP · CCW_STENCILPASS=1 · STENCILFUNC(56)=3 EQUAL
(reference never set: default 0)
```
Shadow.psh outputs (0.1, 0.1, 0.1, 0) with blending on and DESTBLEND ONE; colour writes
are not disabled. Stencil is cleared only by the frame's Clear(flags 7, stencil 0).

## Unresolved

- Greeble2 meshes, Spike/Hedra01 and TestMesh/Hedra02 had not been recorded when this
  was written; the check covers them automatically once a recording draws them.
- What the effects do afterwards (skinning with the weights; any CPU deformation) is
  outside this note. Spike/Hedra01 should also be drawn in the 52-byte form (Spikes calls
  FUN_00507140) — unconfirmed until recorded.
- An evidence record for surf.js / mesh.js (+ the check as its test) is still to be
  written.
