# Procedural-geometry effects: Plasma, StaticTunnel, Harmonics, BlobTunnel (+ unused Sphere, Tunnel)

Investigator spec for `BH04 wunderbar.exe` (sha256 `2b6716f4…4500`). Everything below was
read from the listing (`re.py fn <a> <b> all`) unless marked otherwise; the decompile was
used for structure only. Status words as in `AGENTS.md`.

**Numeric verification against recordings** — see section 9 for exactly what was and was
not checked. In short: the engine's normal and tangent algorithms (1.3, 1.4) reproduce
recorded vertex buffers bit for bit; the effect-specific formulas are
PROVEN-from-instructions and were held against submitted vertex bytes only where section 9
says so.

Conventions used in the pseudocode

- `f(x)` = round to float32. Every `fstp dword` rounds; under the 24-bit precision control
  (NOTES "Arithmetic") every x87 `+ - * /` and `sqrt` rounds too, so write each operation
  as `fround(a op b)` in the order shown. Expressions are written left to right in the
  x87 evaluation order; `(a*b)*c` means `a*b` first.
- `(float)i` is `fild` of a 32-bit int.
- `sin` = `FUN_0053bfe0` (→ `FUN_0053c000` → CRT `0x6bfd44`, which executes `fsin` at
  `0x6bfd62` and references the string "sin"). `cos` = `FUN_0053bf50` (→ `FUN_0053bf70` →
  CRT `0x6bfbd4`, `fcos` at `0x6bfbf2`, string "cos"). PROVEN. Some call sites call the
  inner `0x53c000` (sin) / `0x53bf70` (cos) directly.
- `sqrt` = `FUN_0053c800` (→ `0x53c820` → CRT `0x6c0934`, `fsqrt` at `0x6c095c`, "sqrt"). PROVEN.
- `pow(x,y)` = `FUN_0053c890(x, y)` (→ `0x53c8b0` → CRT `0x6c0a10`; Ghidra's library
  matcher names it `_pow`, the callee itself was not read). OBSERVED-by-signature.
- `atan(x)` = `FUN_0053c7b0` (→ `0x53c7d0` → CRT `0x6c07c0`; x87 path `fld1; fpatan` at
  `0x6c086d`, string "atan"). One argument. PROVEN.
- `clamp(x, lo, hi)` = `FUN_005457a0`: `max` first (`0x547160`: returns x if x > lo else lo),
  then `min` (`0x547190`: returns it if < hi else hi). PROVEN.
- `P.value` for an effect parameter = `FUN_0053f1a0` = `fld [param + 0x2c]`. PROVEN.

Constants (all from `re.py f32`):

| address | value | | address | value |
|---|---|---|---|---|
| `0x7ac020` | 3.1415927410125732 (PI, float32) | | `0x7b17ac` | 0.5 |
| `0x8a0b1c` | TWO_PI: static init `0x764620` = `f(2.0[0x7b1554] * PI[0x7ac020])`, a float32 global | | `0x7b130c` | 1.0 |
| `0x7b13ac` | 0.2 (0x3e4ccccd) | | `0x7b1308` | 3.0 |
| `0x7b1554` | 2.0 | | `0x7b1550` | 4.0 |
| `0x7b154c` | 1.5 | | `0x7b1568` | 0.4 (0.4000000059604645) |
| `0x7b1640` | 0.7 (0.699999988079071) | | `0x7b1838` | 0.05 (0.05000000074505806) |
| `0x7b1b70` | 0.0 | | `0x7b0430` | 1000.0 |

Global vectors, built by static initialisers (zero in the file, so read from the
initialiser code, not from `.data`): `0x8a0448` = (1,0,0,0) (`0x76db60`), `0x8a045c` =
(0,1,0,0) (`0x76db80`), `0x8a03f0` = (1,1,1,1) (`0x771f70`), `0x8a0438` = Vector3 (0,1,0)
(`0x7656d0`), `0x8a0418` = Vector3 (0,0,0) (`0x765690`). PROVEN (several translation
units each have an identical initialiser for the same address; only the ones named were read).

---

## 0. Which classes the show uses

`FUN_0054c2d0` ("Creating demo effects") constructs, in this order, StaticTunnel
(`0x54c91c`), Harmonics (`0x54c92b`), BlobTunnel (`0x54c94f`), Plasma (`0x54c95e`). PROVEN.

- **`Noir3D::S404::Sphere`** (vtable `0x7b1878`, ctor `0x533d60`) and
  **`Noir3D::S404::Tunnel`** (vtable `0x7b1ab8`, ctor `0x537b80`) are **never
  constructed**: `re.py xref` finds the incremental-link thunks (`0x51531b`, `0x51b888`)
  but no call to either, and the shipped `log.txt` has no "Registering effect Sphere" /
  "… Tunnel" line (it lists 26 effects; neither is among them). PROVEN for "no direct
  call"; an indirect call is not excluded by xref but nothing suggests one. Sphere is not
  a base class of Harmonics: Harmonics has its own vtable with its own functions and its
  constructor calls the common effect base `FUN_00689e70` directly, exactly as Sphere's does.
  Harmonics merely reuses the strings "Sphere" (model name) and "SphereGeom".
  Neither class is specified further here (section 8 has what was skimmed).

Common effect layout (PROVEN from the constructors): `this+0x04` scene smart pointer
(`FUN_0053e0b0` dereferences it); parameters are objects created by
`FUN_0068a1e0(name, a, b, initial)` (thiscall on the effect) whose constructor
`FUN_006895c0` stores `a → +0x24`, `b → +0x28`, `initial → +0x2c`, and `+0x2c` is what
`FUN_0053f1a0` reads. That `a`/`b` are min/max is a HYPOTHESIS (not needed by the port).

Engine calls that recur (addresses + what was read; names are for the parallel investigation):

| function | what it does (PROVEN unless noted) |
|---|---|
| `FUN_005a3920(x,y,z)` on a node | builds Vector3 and calls `FUN_005a3950`, which copies it to `node+0x25` |
| `FUN_005a3970(out)` on a node | copies `node+0x25` to `out` (getter of the same vector) |
| `FUN_005a39e0(x,y,z)` on a node | → `FUN_005a3a10` (not read; a different node vector) |
| `FUN_005a3aa0(s)` on a node | builds (s,s,s), `FUN_005a3b00` copies it to `node+0x3d` |
| `FUN_005a1f30(x,y,z)` / `FUN_005a1f60(vec)` on a camera node | copies to `node+0x128`, then calls `FUN_005a2c50` (not read) |
| `FUN_005a38a0()` on a node | `byte [node+0x24] = 1` |
| `FUN_005b2210(vec4)` / `FUN_005b21e0(r,g,b,a)` on a light | copies 4 floats (`FUN_00568600`) into the light (member offset not read) |
| `FUN_005b2290(vec4)` / `FUN_005b2260(r,g,b,a)` on a light | same, a second colour |
| `FUN_005b2160(r,g,b,a)` on a light | → `FUN_005b2190`, a third colour |
| `FUN_005b28f0(f)` on a light | `[light+0x180] = f` |
| `FUN_005afed0(out, name)` on the material manager (`FUN_0059c5e0(scene)`) | get/create material by file name |
| `FUN_005ae7a0(material)` on a model | assign material |
| `FUN_00566350(S, T)` on a material | two `FUN_00568540` copies. The shipped `materials/Plasma.xml` carries `BumpTexMatrixS X="1.5"` / `BumpTexMatrixT Y="1.5"`, the values Plasma passes, so this is the bump texture matrix (OBSERVED via the XML) |
| `FUN_00566490(S,T)`, `FUN_005663f0(S,T)` on a material | same shape, two other texture matrices (which ones: UNKNOWN; Plasma passes identity rows) |
| `FUN_00565ab0(f)` on a material | `[material+0x300] = f`; matches `<Shininess>` in the shipped XML for Plasma (1), green (5), (Tunnel passes 20, its XML says 10 — see 2.1) |
| `FUN_0059baf0(cameraPtr)` on a scene | set the scene's camera (`FUN_0059cb70`) |
| `FUN_0059c660()` on a scene | scene update (calls root node vtbl `+0x24` with a matrix, then camera vtbl `+0x38`) — body not read |
| `FUN_0059c6d0()` on a scene | scene render through the Renderer singleton — body not read |

---

## 1. Engine geometry (N3D_GeometryManager.cpp / N3D_Surface.cpp)

### 1.1 Surface / TriangleList members

By assert text in `0x5522d0` (PROVEN): `+0x44` positions, `+0x4c` normals, `+0x54`
tangents, `+0x6c` texCoords (set 0). From the loops in `0x5520d0`/`0x5522d0`:
`+0x12c` vertex count (set by `FUN_0054ea40(n)`), `+0x134` index count, `+0x138` triangle
count (set by `FUN_00553070(nTriangles)`), `+0x34` separate texture-index array. Accessors:
`FUN_005500e0` positions array, `FUN_005501b0` normals, `FUN_00550350` tangents,
`FUN_00550500(set)` texcoord set, `FUN_0054fe00` indices (uint16). Array element access:
`FUN_0053dce0(i)` (Vector3, 12 bytes), `FUN_0053dcb0(i)` (Vector2, 8 bytes),
`FUN_0053de10(i)` (uint16), `FUN_0053dde0(&v)` push_back on the index array; array vtbl
`+0x18` = resize(n). `FUN_0054d5e0(1)` on an array sets `byte [array+9] = 1`
(meaning UNKNOWN; Plasma sets it on positions, normals, tangents).

`FUN_0054edf0(flags, bool)` creates streams: `1` indices, `2` positions, `4` normals,
`8` tangents, `0x10` (+0x5c), `0x20` (+0x64), `0x80` texcoord set 0, `0x400`, `0x800`.
`FUN_0054f0e0(flags)` = `FUN_0054edf0(flags, 1)`. What the bool changes: not read.

`FUN_00580550(out, name, nVertices, nTriangles)` on the GeometryManager (`FUN_0057c180`)
creates a TriangleList and logs "Creating triangle list <name>, NumVertices: … numTriangles:…".

### 1.2 `FUN_00552050` — TriangleList vtbl `+0x2c` ("finish")

```
FUN_00550a10(); FUN_00550ac0();          // iterate sub-objects; not read
if (!hasNormals  [FUN_00550180]) this->vtbl[+0x18]();               // 1.3
if (!hasTexCoords(0) [FUN_005504d0]) this->vtbl[+0x24](0, 1.0f, 1.0f); // FUN_00552990, NOT READ
if (!hasTangents [FUN_00550320]) this->vtbl[+0x1c]();               // 1.4
```
PROVEN (structure from decompile; the three callees by vtable slot). None of the four
used effects reaches the `+0x24` texcoord generator: all create texcoords themselves.

### 1.3 `FUN_005520d0` — TriangleList vtbl `+0x18`: recompute normals

```
create the normal stream if absent; normals.resize(vertexCount)
memset(normals, 0, vertexCount * 12)
for t in 0 .. (indexCount / 3) - 1:            // unsigned div, 0x552193
    i0,i1,i2 = idx[3t], idx[3t+1], idx[3t+2]
    e1 = P[i1] - P[i0]                         // FUN_0053d1e0: this - arg, per component fsub
    e2 = P[i2] - P[i0]
    n  = cross(e1, e2)                         // FUN_0053d220
    normalize(n)                               // FUN_0053d030
    N[i0] += n; N[i1] += n; N[i2] += n         // FUN_0053d180
for v in 0 .. vertexCount-1: normalize(N[v])
```
Unweighted unit face normals accumulated per vertex, then normalised. PROVEN:
```
5521d1: call ->53d1e0     ; this = &P[i1] (ecx), arg = &P[i0]  -> e1
55220b: call ->53d1e0     ; this = &P[i2],      arg = &P[i0]  -> e2
552221: lea ecx,[ebp-0xc] ; this = e1, arg = e2
552224: call ->53d220     ; cross
552235: call ->53d030     ; normalize
55224e..55228b: three  ->53d180  (N[i] += n)
5522be: call ->53d030     ; per-vertex normalize
```
`cross(a,b)` (`0x53d220`, a = this): `x = a.y*b.z - a.z*b.y`, `y = a.z*b.x - a.x*b.z`,
`z = a.x*b.y - a.y*b.x` (each product rounded, then the difference).
`normalize(v)` (`0x53d030`): `len = sqrt((v.x*v.x + v.y*v.y) + v.z*v.z)`; **only if
`len > 0.0`** (`fcomp [0x7b1b70]; test ah,0x41; jne skip`): `inv = 1.0 / len`
(`fld [0x7b130c]; fdiv len`), then `v.c = inv * v.c` for x, y, z. A zero vector stays zero.

### 1.4 `FUN_005522d0` — TriangleList vtbl `+0x1c`: recompute tangents

```
create tangent stream if absent; tangents.resize(vertexCount)
I  = position indices
TI = (surface has texture indices [FUN_0054ff10] && that array's vtbl+0x20() == 0)
        ? texture indices : I              // for all four effects TI == I (HYPOTHESIS: none creates stream +0x34)
memset(tangents, 0, vertexCount*12)
for t in 0 .. triangleCount-1:             // [this+0x138]
    i0,i1,i2 = I[3t..];  t0,t1,t2 = TI[3t..]
    for axis a in x, y, z:
        e1 = ( P[i1].a - P[i0].a,  UV[t1].u - UV[t0].u,  UV[t1].v - UV[t0].v )
        e2 = ( P[i2].a - P[i0].a,  UV[t2].u - UV[t0].u,  UV[t2].v - UV[t0].v )
        c  = cross(e1, e2)
        T.a = (|c.x| > 0.0) ? (-c.y) / c.x : 0.0
        (a second value (-c.z)/c.x is computed and discarded)
    normalize(T)
    Tan[i0] += T; Tan[i1] += T; Tan[i2] += T
for v in 0..vertexCount-1: normalize(Tan[v])
```
PROVEN for the x axis from the listing (y and z follow the same code with `+4`/`+8`):
```
55255c: fld  [P + i1*12]      ; 55255f: fsub [P + i0*12]     -> e1.x
552571: fld  [UV + 8*t1]      ; 552574: fsub [UV + 8*t0]     -> e1.y
552586: fld  [UV + 8*t1 + 4]  ; 55258a: fsub [UV + 8*t0 + 4] -> e1.z
5525e9: call ->53d220         ; this = e1, arg = e2
552610: call ->55dbb0 (abs)   ; 552618: fcomp [0x7b1b70] ; test ah,0x41 ; jne -> 0
552625: fld [c.y] ; fchs ; fdiv [c.x]                         -> T.x
552829: call ->53cfb0         ; (T.x[-0x78], T.y[-0x90], T.z[-0x8c])
55283a: call ->53d030
```
`0x55dbb0` and `0x554570` are both abs (the first read: compare with 0, `fchs` if below;
the second only seen to forward to `0x554590`, HYPOTHESIS abs).

### 1.5 Upload

After rewriting streams the effects call `FUN_005ae440(0)` on the surface:
`byte [surface+0x24] = 0`. The same flag is read by `FUN_005ae460` in the DX9
RenderContext's upload paths (`0x647db0` is the texture one: "Uploading texture: " runs
when the flag is 0). HYPOTHESIS: `+0x24` is Resource "uploaded"; clearing it makes the
render context re-upload the vertex streams at the next draw. The vertex/index upload
functions themselves were NOT READ. Settle with a recording: consecutive frames must show
different vertex buffer contents for the same draw.

### 1.6 Grid generator `FUN_00581f00`

`FUN_00581f00(out, name, xsegs, ysegs, width, height, bool texcoords)` on the
GeometryManager. Reached from `FUN_005a4330(out, name, xsegs, ysegs, width, height)` (on
the scene root node) → `FUN_0059b530` (logs "Creating grid, xsegs:… ysegs: … width:…
height:…", calls the generator with `texcoords = 1`, calls the surface's vtbl `+0x2c`,
creates a model node named **"Grid"**, adds it to the node).

```
nx = xsegs + 1; ny = ysegs + 1
surface = TriangleList(name, nx*ny vertices, xsegs*ysegs*2 triangles)
streams: 3 (indices, positions) | 0x80 (texcoords) if the bool is set
x0 = f( (-width) * 0.5 )                 // fld width; fchs; fmul [0x7b17ac]
y0 = f( height * 0.5 )
k = 0
for j in 0 .. ny-1:                      // outer = rows (y)
  for i in 0 .. nx-1:
    P[k].x = f( f( f((float)i * width) / xsegs ) + x0 )      // fild i; fmul width; fidiv xsegs; fadd x0
    P[k].y = f( y0 - f( f((float)j * height) / ysegs ) )     // fild j; fmul height; fidiv ysegs; fsubr y0
    P[k].z = 0
    k++
if texcoords:  (same loop order)
    UV[k].u = f( f((float)i * 1.0) / xsegs )                 // fild i; fmul [0x7b130c]; fidiv xsegs
    UV[k].v = f( f((float)j * 1.0) / ysegs )
indices, for j in 0..ysegs-1, for i in 0..xsegs-1 (6 per cell):
    j*nx+i, (j+1)*nx+i, (j+1)*nx+i+1,   j*nx+i, (j+1)*nx+i+1, j*nx+i+1
```
PROVEN (positions and texcoords from the listing, index pattern from the decompile, whose
integer arithmetic is reliable):
```
58201a: fild [i] ; 58201d: fmul [width] ; 582020: fidiv [xsegs] ; 582023: fadd [x0]
58203a: fild [j] ; 58203d: fmul [height]; 582040: fidiv [ysegs] ; 582043: fsubr [y0]
5820d9: fild [i] ; 5820dc: fmul [0x7b130c] ; 5820e2: fidiv [xsegs]
```
The generator writes no normals or tangents; `FUN_0059b530`'s call of vtbl `+0x2c` (1.2)
computes both (normals of the flat grid, tangents from the UVs).

The shipped log confirms the counts for both uses: "Creating grid, xsegs:50 ysegs: 50
width:13 height:10" / "PlasmaGrid, NumVertices: 2601 numTriangles:5000". OBSERVED.

### 1.7 Other generators

The log names "Creating toroid" (`0x59adc4`, used by HierarchyTest) and "Creating plane"
(`0x59b125`). Neither is used by the four effects here; NOT READ. There is no engine
"Sphere" or "Tunnel" generator in play: StaticTunnel, Harmonics and BlobTunnel build their
surfaces themselves (the log shows their triangle lists created with `NumVertices: 0`, or
with a capacity, and filled by effect code). PROVEN by the constructors below.

---

## 2. StaticTunnel (vtable `0x7b17e8`)

`+0x08`/`+0x0c` (`0x533b00`, `0x533b10`) are empty. Members: `+0x40` light, `+0x48`
camera, `+0x50` model, `+0x58` GlowFilter, `+0x5c` RadialBlurFilter, `+0x60`
MosaicFilter, `+0x64` (ctor `FUN_0053d380`, not read).

### 2.1 Constructor `FUN_00532db0`

In order (PROVEN):

1. scene "StaticTunnel" → `this+4`.
2. `surface = FUN_005334f0(out, 1000.0 [0x7b0430], 40.0 (0x42200000), 400 (0x190), 30 (0x1e))` (2.2).
3. model node "Tunnel" from that surface: `FUN_005a41d0(out, "Tunnel", surfacePtr)` on the root node → `+0x50`.
4. camera node "Camera" (`FUN_005a4130`) → `+0x48`; point light "Light" (`FUN_005a3ff0`) → `+0x40`.
5. `new GlowFilter` (`FUN_005bb810(1)`, 0x88 bytes) → `+0x58`; `new RadialBlurFilter`
   (`FUN_005bbd50`, 0x6c) → `+0x5c`; `new MosaicFilter` (`FUN_005bc210`, 0x60) → `+0x60`.
   Class names from the vtables the constructors install (`0x7b56e0`, `0x7b57f4`, `0x7b58b4`).
   Only the radial blur object is touched per frame (2.3), and nothing in this class
   applies any of the three; whether they affect the picture is UNKNOWN (post-processing
   investigation).
6. material `.\materials\Tunnel.xml` → `model.FUN_005ae7a0`.
   `material.FUN_00566350(1.0 * (1,0,0,0), 1.0 * (0,1,0,0))`; `material.FUN_00565ab0(20.0 (0x41a00000))`.
   (The shipped Tunnel.xml says `<Shininess>10</Shininess>`; the constructor's 20.0 is
   written after the file is loaded and is what the recorded draw uses: `shininess` = 20
   in `g65` draw 1. OBSERVED.)
7. `model.FUN_005a3920(0,0,0)`.
8. `light.FUN_005b2210((1,1,1,1))`; `light.FUN_005b2290((1,1,1,1))`;
   `light.FUN_005b28f0(5000.0 (0x459c4000))`; `light.FUN_005a38a0()`.
9. With `x = 0.0`: `a = clamp(0.5 + x, 0, 1)` = 0.5; `b = clamp(2.0*x + 0.5, 0, 1)` = 0.5
   (`0x533333`–`0x53336d`). Then, overriding step 8's colours:
   `light.FUN_005b21e0(a, a, a, 0)`; `light.FUN_005b2160(a, a, 1.0 - a, 0)`;
   `light.FUN_005b2260(b, b, b, 0)` → (0.5,0.5,0.5,0), (0.5,0.5,0.5,0), (0.5,0.5,0.5,0).
10. `scene.FUN_0059baf0(camera)`.

No parameters are registered (no `FUN_0068a1e0` call), so the timeline cannot drive
this effect. PROVEN.

### 2.2 Geometry: `FUN_00533460` (path) and `FUN_005334f0` (builder) — built ONCE

`path(u, S)` = `FUN_00533460(out, u, S)` (cdecl), PROVEN:
```
x = f( cos( f(1.0 * u) ) * f(S * -1.0  [0x7b1818]) )
y = f( sin( f(2.0 [0x7b1554] * u) ) * f(S * -15.0 [0x7b181c]) )
z = f( (-sin( f(1.0 * u) )) * f(S * 13.0 [0x7b1820]) )
```
```
533466: fld [S] ; fmul [0x7b1820] ; fstp [-4]
533472: fld [0x7b130c] ; fmul [u] ; call sin(53bfe0) ; 533487: fchs ; fmul [-4]   -> pushed first  = z
533490: fld [S] ; fmul [0x7b181c] ; 53349c: fld [0x7b1554] ; fmul [u] ; call sin ; fmul -> y
5334b8: fld [S] ; fmul [0x7b1818] ; 5334c4: fld [0x7b130c] ; fmul [u] ; call cos(53bf50) ; fmul -> x (pushed last)
5334e3: call ->53cfb0 (x, y, z)
```
With S = 1000: a closed curve, x = −1000·cos u, y = −15000·sin 2u, z = −13000·sin u.

Builder `FUN_005334f0(out, S = 1000.0, R = 40.0, N = 400, M = 30)`:

```
surface "TunnelGeom" (created empty), streams 0x83 (indices, positions, texcoords)
uScale = f(2.0   / TWO_PI)          // 0x533575: mov 0x40000000 ; fld ; fdiv [0x8a0b1c]
vScale = f(100.0 / TWO_PI)          // 0x533588: 0x42c80000
nVerts = N*M = 12000 ; nTris = (N-1)*(M-1)*2 = 23142
positions.resize(nVerts); texcoords.resize(nVerts)
up = (0,1,0)                        // copy of [0x8a0438]; CARRIED from ring to ring
k = 0
for i in 0 .. N-1:
    a0 = f( f((float)i     * TWO_PI) / (N-1) )       // fild; fmul [0x8a0b1c]; fidiv (N-1)
    a1 = f( f((float)(i+1) * TWO_PI) / (N-1) )
    P0 = path(a0, S);  P1 = path(a1, S)
    T  = P1 - P0;            normalize(T)             // FUN_0053d1e0 this=P1 arg=P0
    up = cross(up, T);       normalize(up)            // 0x533718, 0x533729
    up = cross(T, up)                                 // 0x53373c  (not normalised)
    W  = cross(up, T)                                 // 0x533758  (not normalised)
    for j in 0 .. M-1:
        ang = f( f((float)j * TWO_PI) / (M-1) )
        r   = f( f( cos( f( f( f(TWO_PI * 4.0 [0x7b1550]) * j ) / (M-1) ) ) * 10.3 [0x7b1824] ) + R )
        c = cos(ang);  s = sin(ang)
        D = (W * c) + (up * s)                        // FUN_0053d2b0 scale, FUN_0053d140 add (this + arg)
        positions[k] = P0 + (D * r)
        texcoords[k] = ( f(ang * uScale), f(a0 * vScale) )
        k++
indices, for i in 0 .. N-2: r0 = i*M; r1 = (i+1)*M
         for j in 0 .. M-2: j0 = j; j1 = j+1
             push  r1+j1, r0+j1, r0+j0,   r1+j0, r1+j1, r0+j0
FUN_0054ea40(nVerts); FUN_00553070(nTris)
surface->vtbl[+0x2c]()      // 1.2: normals (1.3) then tangents (1.4) computed by the engine
```
Listing evidence for the arithmetic (PROVEN):
```
53364f: fild [i] ; fmul [0x8a0b1c] ; 533664: fidiv [N-1] ; fstp [a0]
5337ab: fld [0x8a0b1c] ; 5337b1: fmul [0x7b1550] ; 5337b7: fimul [j] ; 5337c9: fidiv [M-1]
5337d3: call cos ; 5337db: fmul [0x7b1824] ; 5337e1: fadd [R] ; fstp [r]
533814..533825: up.scale(s) ; 533832..533846: W.scale(c) ; 53384d: ->53d140 (W*c + up*s)
533852..533866: D.scale(r) ; 533876: P0 + that ; 53388a: store positions[k]
53388f: fld [a0] ; fmul [vScale] -> pushed first (v) ; 53389c: fld [ang] ; fmul [uScale] -> u
```
`r` ranges 29.7 … 50.3 with four lobes around the ring. The last ring (i = N−1) uses
`a1` one step past 2π. Both ends of each ring (j = 0 and j = M−1) coincide in angle
(`ang` = 0 and 2π) but are distinct vertices, so engine normals have a seam there; likewise
ring 0 and ring N−1.

Vector helpers used: `FUN_0053d2b0(out, s)`: `out.c = f(s * this.c)` (`0x53f1c0`: `fld s;
fmul [c]`). `FUN_0053d140(out, v)`: `out.c = f(this.c + v.c)`.

Geometry is static: nothing in the per-frame function touches the surface. PROVEN.

### 2.3 Per-frame `FUN_00533b20(t)`

```
model.FUN_005a3920(0, 0, 0)
model.FUN_005a39e0(0, 0, 0)
scene.FUN_0059baf0(camera)
radialBlur(+0x5c).FUN_005bbec0( cos( f(t * 0.84 [0x7b1840]) ), sin( f(t * 0.78 [0x7b1844]) ) )
        // shader parameter "center" = (x, y); also stored at filter+0x58/+0x5c
radialBlur.FUN_005bbe40( f(0.2 (0x3e4ccccd) * 0.015 [0x7b183c]) )   // [filter+0x60]
a = f( f(t * 0.05 [0x7b1838]) * 3.0 [0x7b1308] )      // fst -> stored as float32
b = f( a + 0.05 [0x7b1838] )
camPos = path(a, 1000.0 [0x7b0430])
target = path(b, 1000.0)
scene.FUN_0059baf0(camera)
camera.FUN_005a3920(0, 150.0 (0x43160000), 0)        // immediately overwritten:
camera.FUN_005a3950(camPos)                          // node+0x25
camera.FUN_005a1f60(target)                          // node+0x128
light.FUN_005a3950(target)                           // the light sits at the look-at point
scene.FUN_0059c660()
scene.FUN_0059c6d0()
```
PROVEN:
```
533bb2: fld [t] ; fmul [0x7b1844] ; call 53c000 (sin) -> stays in the arg slot (2nd argument)
533bc7: fld [t] ; fmul [0x7b1840] ; call 53bf70 (cos) -> 1st argument ; 533be9: call ->5bbec0
533c0d: fld [t] ; 533c10: fmul [0x7b1838] ; 533c16: fmul [0x7b1308] ; 533c1c: fst [a] ; 533c1f: fadd [0x7b1838] ; fstp [b]
```
The camera travels along the tunnel's centre curve: `a` advances 0.15 rad/s, one lap in
41.9 s; the look-at point is 0.05 rad ahead.

Timeline: events 57.8894–77.1859 and 94.0704–113.367 in layer "Effect". No parameters.

---

## 3. Harmonics (vtable `0x7b19c4`)

`+0x08`/`+0x0c` (`0x536460`, `0x536470`) are empty. Members: `+0x40` light, `+0x48`
surface, `+0x50` camera, `+0x58` `Vector3* base` (rest positions, `new[]`), `+0x5c`
model, `+0x64` N, `+0x68` M, parameters `+0x6c` Strengt, `+0x70` Displace 1, `+0x74`
Displace 2, `+0x78` Displace 3, `+0x7c` Movement.

### 3.1 Constructor `FUN_00535dc0`

Parameters, `FUN_0068a1e0(name, a, b, initial)` (PROVEN, push order read):

| name | a | b | initial | member |
|---|---|---|---|---|
| "Strengt" | 0 | 3.0 | 1.0 | `+0x6c` |
| "Movement" | 0 | 5.0 | 1.0 | `+0x7c` |
| "Displace 1" | 0 | 5.0 | 3.0 | `+0x70` |
| "Displace 2" | 0 | 5.0 | 3.0 | `+0x74` |
| "Displace 3" | 0 | 5.0 | 3.0 | `+0x78` |

Then: scene "HarmonicsScene"; `surface = FUN_00536480(out, 10.0 (0x41200000), 35 (0x23), 35)`
(3.2); model node "Sphere" from it → `+0x5c`; camera "Camera" → `+0x50`; point light
"Light" → `+0x40`; material `.\materials\Harmonics.xml` → model;
`material.FUN_00566350(2.0 * (1,0,0,0), 2.0 * (0,1,0,0))`; `material.FUN_00565ab0(1.0)`;
`model.FUN_005a3920(0,0,0)`; `light.FUN_005b2210((1,1,1,1))`; `light.FUN_005b2290((1,1,1,1))`;
`light.FUN_005b28f0(5000.0)`; `light.FUN_005a38a0()`; `scene.FUN_0059baf0(camera)`.

### 3.2 Base sphere `FUN_00536480(out, R = 10.0, N = 35, M = 35)` — topology built once

```
this.N = N; this.M = M
nVerts = N*M = 1225 ; nTris = (N-1)*M*2 = 2380
base = new Vector3[nVerts]                     -> this+0x58
surface "SphereGeom" (created empty) -> this+0x48
FUN_0054edf0(0x81, 0)   // indices + texcoords
FUN_0054f0e0(0xc)       // normals + tangents
FUN_0054f0e0(2)         // positions
positions.resize(nVerts); texcoords.resize(nVerts)
du = f(1.0 / M)                                // fild M ; fdivr [0x7b130c]
dv = f(1.0 / N)
k = 0
for i in 0 .. N-1:
    th = f( f((float)i * PI [0x7ac020]) / (N-1) )
    rs = f( sin(th) * R )
    y  = f( cos(th) * R )
    for j in 0 .. M-1:
        ph = f( f((float)j * TWO_PI [0x8a0b1c]) / M )
        base[k] = positions[k] = ( f(cos(ph) * rs),  y,  f(sin(ph) * rs) )
        texcoords[k] = ( f((float)i * du), f((float)j * dv) )   // u from the RING index i, scaled by 1/M
        k++
indices, for i in 0 .. N-2: r0 = i*M; r1 = ((i+1) % N) * M
         for j in 0 .. M-1: j0 = j; j1 = (j+1) % M
             push  r0+j0, r0+j1, r1+j0,   r1+j1, r1+j0, r0+j1
FUN_0054ea40(nVerts); FUN_00553070(nTris)
this.deform(0.0)            // 3.3
surface->vtbl[+0x2c]()
```
PROVEN:
```
536666: fild [M] ; fdivr [0x7b130c] ; fstp [du]      (1.0 / M)
5366a3: fild [i] ; fmul [0x7ac020] ; 5366b8: fidiv [N-1] ; fstp [th]
5366c5: call 53c000 (sin) ; fmul [R] -> rs ;  5366d7: call 53bf70 (cos) ; fmul [R] -> y
536703: fild [j] ; fmul [0x8a0b1c] ; 53670c: fidiv [M] ; fstp [ph]
536716: cos(ph) ; fmul [rs] -> .x ;  53677f: sin(ph) ; fmul [rs] -> .z
5367bf: fild [j] ; fmul [dv] -> pushed first (v) ;  5367c9: fild [i] ; fmul [du] -> u
53684b: (i+1) cdq idiv N -> remainder * M = r1 ;  536880: (j+1) idiv M -> j1
```
The sphere wraps in longitude by index (j1 modulo M), so there is no duplicated seam
column; the texture coordinate therefore jumps across the last column.

### 3.3 Deformer `FUN_00536a00(t)` — positions rewritten EVERY frame

```
tm = f( Movement.value * t )                     // fst back into the argument slot
A  = f( tm * 0.35 [0x7b19f0] )
B  = f( (-tm) * 0.4 [0x7b1568] )                 // fld tm ; fchs ; fmul
m0 = f( f( cos(B) * f( sin(A) * Displace1.value ) ) + 4.0 [0x7b1550] )
m1 = 3.0 (0x40400000)
m2 = f( f( cos(A) * f( sin(A) * Displace2.value ) ) + 4.0 )
m3 = 3.0
m4 = 2.0 (0x40000000)
m5 = 2.0
m6 = f( f( sin(A) * f( sin(B) * Displace3.value ) ) + 4.0 )
m7 = 0.0
k = 0
for i in 0 .. N-1:                               // jge on this+0x64
    phi = f( f((float)i * TWO_PI) / N )
    for j in 0 .. M-1:                           // jge on this+0x68
        theta = f( f((float)j * PI) / M )
        r =      pow( sin( f(m0 * theta) ), m1 )
        r = f( pow( cos( f(m2 * theta) ), m3 ) + r )
        r = f( pow( sin( f(m4 * phi)   ), m5 ) + r )
        r = f( pow( cos( f(m6 * phi)   ), m7 ) + r )
        s = f( Strengt.value * r )
        positions[k] = base[k] * s               // FUN_0053d2b0: f(s * base.c)
        k++
surface->vtbl[+0x18]()      // normals, 1.3
surface->vtbl[+0x1c]()      // tangents, 1.4
surface.FUN_005ae440(0)     // 1.5
```
PROVEN:
```
536a27: call 53f1a0 (Movement) ; 536a2c: fmul [t] ; 536a2f: fst [t] ; 536a32: fmul [0x7b19f0] ; fstp [A]
536a3b: fld [t] ; 536a3e: fchs ; 536a40: fmul [0x7b1568] ; fstp [B]
536a4f: Displace1 -> [-0x58] ; 536a5b: sin(A) ; fmul [-0x58] ; 536a6d: cos(B) ; fmul ; 536a78: fadd [0x7b1550] -> m0
536a9a: sin(A) ; fmul D2 ; 536aac: cos(A) ; fmul ; fadd 4.0 -> m2
536ae7: sin(B) ; fmul D3 ; 536af9: sin(A) ; fmul ; fadd 4.0 -> m6
536b3c: fild [i] ; fmul [0x8a0b1c] ; 536b48: fidiv [N] -> phi
536b6f: fild [j] ; fmul [0x7ac020] ; 536b7b: fidiv [M] -> theta
536b81: push m1 ; 536b85: fld m0 ; fmul theta ; sin ; 536b97: call 53c890 (pow)
536ba2: push m3 ; fld m2 ; fmul theta ; cos ; pow ; 536bc0: fadd [prev]
536bc6: push m5 ; fld m4 ; fmul phi ; sin ; pow ; fadd
536bea: push m7 ; fld m6 ; fmul phi ; cos ; pow ; fadd
536c14: Strengt ; 536c19: fmul [r] -> s ; 536c33: base[k].scale(s) ; 536c47: store
```
Things a port must keep rather than tidy:

- The "longitude-like" angle `phi` (0…2π) is driven by the **ring** index `i` and the
  "latitude-like" `theta` (0…π) by the column index `j` — the opposite of the base sphere's
  own parametrisation. Divisors are N and M (not N−1).
- `pow(x, 0.0)` = 1 for every x, so the fourth term is the constant 1.0 and `m6` (hence
  "Displace 3") has **no effect on the geometry**. PROVEN from `m7 = 0` at `0x536b0d`;
  rests on the CRT's `pow(x, 0) = 1`.
- `pow(negative, 3.0)` is negative; `r` can be negative or zero, turning parts of the
  surface inside out. Exponents are exact floats 3.0 and 2.0.
- `pow` goes through the CRT in double; results are not guaranteed bit-identical to
  `Math.pow` (same caveat as sin/cos in NOTES).

### 3.4 Per-frame `FUN_00536cc0(t)`

```
rc = FUN_0057c0e0()                 // render-context getter
rc->vtbl[+0x148](0, 1, 0, 0)        // FUN_0064c2f0: clear; flags: arg1 -> D3DCLEAR_TARGET(1),
                                    // arg2 -> ZBUFFER(2), arg4 -> STENCIL(4)  => clears DEPTH ONLY
this.deform(t)                      // 3.3
c7 = cos( f(t * 0.7 [0x7b1640]) )
camera.FUN_005a3920(
    x = f( cos(t) * 10.0 [0x7b19f8] ),
    y = f( c7 * -10.0 [0x7b19f4] ),                         // computed with its own cos call
    z = f( sin( f( f(c7' + c7') + t ) ) * 10.0 [0x7b19f8] ) // c7' = a separate cos(f(t*0.7)) call
)
camera.FUN_005a1f30(0, 0, 0)
model.FUN_005a3920(0, 0, 0)
model.FUN_005a3aa0(0.1 (0x3dcccccd))
light.FUN_005a3950( camera.FUN_005a3970() * 50.0 (0x42480000) )   // FUN_0053d2b0
scene.FUN_0059baf0(camera)
scene.FUN_0059c660()
scene.FUN_0059c6d0()
```
PROVEN:
```
536ce6..536cf6: push 0 ; push 0 ; push 1 ; push 0 ; call [vtbl+0x148]
536d08: fld [t] ; fmul [0x7b1640] ; cos ; 536d1d: fadd st0,st0 ; 536d1f: fadd [t] ; sin ; 536d2e: fmul [0x7b19f8] -> pushed first = z
536d38: fld [t] ; fmul [0x7b1640] ; cos ; 536d4d: fmul [0x7b19f4] -> y
536d57: push t ; cos ; 536d63: fmul [0x7b19f8] -> x (pushed last)
```
The depth-only clear is what lets this layer ("Bright", 57.8894–77.1236) draw over the
StaticTunnel layer.

### 3.5 Timeline use

- "Strengt": interpolation 57.8659 → 74.0616, 1.04457 → 1.54596 (layer "Bright"). It
  multiplies every rest position (3.3).
- "Movement", "Displace 2", "Displace 3", and a second "Strengt": zero-length
  interpolations at 97.6044, i.e. 20 s after Harmonics' only event has stopped. They do
  not affect a frame in which Harmonics renders in a run from t = 0. What a zero-length
  interpolation computes (0/0) is the evaluator's business (NOTES) — not examined here.
- "Displace 1" has no timeline entry: 3.0 throughout. "Movement" = 1.0, "Displace 2" =
  3.0 while the effect shows (barring the time-jump caveat in NOTES).

---

## 4. Plasma (vtable `0x7b1a7c`)

`+0x08`/`+0x0c` (`0x5375a0`, `0x5375b0`) are empty (`ret 4`). Members: `+0x40` light,
`+0x48` camera, `+0x50` model, parameters `+0x58` Radius 1, `+0x5c` Radius 2, `+0x60`
Height, `+0x64` Movement A, `+0x68` Movement B.

### 4.1 Constructor `FUN_00536e80`

Parameters (PROVEN):

| name | a | b | initial | member |
|---|---|---|---|---|
| "Radius 1" | 0 | 1.0 | 0.5 (0x3f000000) | `+0x58` |
| "Radius 2" | 0 | 1.0 | 0.3 (0x3e99999a) | `+0x5c` |
| "Height" | 0 | 2.5 (0x40200000) | 1.5 (0x3fc00000) | `+0x60` |
| "Movement A" | 1.0 | 1.5 | 1.25 (0x3fa00000) | `+0x64` |
| "Movement B" | 1.0 | 1.5 | 1.25 | `+0x68` |

Then, in order:

1. scene "PlasmaScene".
2. `model = root.FUN_005a4330(out, "PlasmaGrid", 50, 50, 13.0 (0x41500000), 10.0 (0x41200000))`
   → grid generator 1.6 with xsegs = ysegs = 50, width 13, height 10 → 51×51 = 2601
   vertices, 5000 triangles, model node named "Grid" → `+0x50`.
   ```
   537106: push 0x41200000 ; 53710b: push 0x41500000 ; 537110: push 0x32 ; 537112: push 0x32 ; name ; out
   ```
3. camera "Camera" → `+0x48`; point light "Light" → `+0x40`.
4. material `.\materials\Plasma.xml` → `model.FUN_005ae7a0`.
5. `material.FUN_00566350(1.5 * (1,0,0,0), 1.5 * (0,1,0,0))` (bump texture matrix, see table in section 0);
   `material.FUN_00566490((1,0,0,0), (0,1,0,0))`; `material.FUN_005663f0((1,0,0,0), (0,1,0,0))`;
   `material.FUN_00565ab0(1.0)`.
6. `model.FUN_005a3920(0,0,0)`.
7. `light.FUN_005b2210((1,1,1,1))`; `light.FUN_005b2290((1,1,1,1))`;
   `light.FUN_005b28f0(1000.0 (0x447a0000))`; `light.FUN_005a38a0()`.
8. `scene.FUN_0059baf0(camera)`.
9. `FUN_0054d5e0(1)` on the surface's positions, normals and tangents arrays (`byte [array+9] = 1`).

No particle systems, no `FUN_005b4xxx` calls, in this or any of the four constructors. PROVEN
(the full call lists were read).

### 4.2 Deformer `FUN_005375c0(t)` — every frame; writes ONLY z

```
P = surface.positions
ax = f( cos( f(MovementA.value * t) ) * 25.0 )      // 25 is an int local, fild -> float
ay = f( sin( f(MovementA.value * t) ) * 25.0 )
bx = f( cos( f(MovementB.value * t) ) * 25.0 )      // computed, NEVER USED
by = f( sin( f(MovementB.value * t) ) * 25.0 )
ph1 = f( t * 0.2 [0x7b13ac] )
ph2 = f( t * 0.2 )
k = 0
for j in 0 .. 49:                                    // cmp 0x32 ; jge   (50 rows, NOT 51)
    fy1 = f( (float)j + ay )
    fy2 = f( (float)j + by )
    for i in 0 .. 50:                                // cmp 0x33 ; jge   (51 columns)
        fx1 = f( (float)i + ax )
        fx2 = f( (float)i + by )                     // by again, not bx  (0x53775c: fadd [ebp-0x10])
        d1 = f( sqrt( f( f((fx1-25)*(fx1-25)) + f((fy1-25)*(fy1-25)) ) ) * Radius1.value )
        d2 = f( sqrt( f( f((fx2-25)*(fx2-25)) + f((fy2-25)*(fy2-25)) ) ) * Radius2.value )
        c1 = cos( f( f(t + t) + f((float)i * 0.2) ) )
        h1 = f( clamp( f(Height.value - 0.5 [0x7b17ac]), 0, 1.0 ) * c1 )
        s1 = sin( f( f(t + t) + f((float)j * 0.2) ) )
        h2 = f( clamp( f(Height.value - 0.5), 0, 1.0 ) * s1 )
        cA = cos( f(d2 + ph2) )
        cB = cos( f(d1 + ph1) )
        P[k].z = f( f( f( f(Height.value * cB) * cA ) + h2 ) + h1 )
        k++
surface->vtbl[+0x18]()      // normals, 1.3
surface->vtbl[+0x1c]()      // tangents, 1.4
surface.FUN_005ae440(0)     // 1.5
```
(`fx-25`: each difference is rounded separately; the listing computes it twice per square.)

PROVEN:
```
537629: mov [ebp-0x18],0x19 ; 537630: mov [ebp-0x24],0x19
537646: call 53f1a0 (this+0x64) ; fmul [t] ; 537652: call 53bf50 (cos) ; fmul 25 ; fstp [-0x34]  = ax
537672: (this+0x64) ; fmul [t] ; 53767e: call 53bfe0 (sin) ; fmul 25 ; fstp [-0x28]              = ay
53769e: (this+0x68) ... cos ... fstp [-0x14] = bx ;  5376ca: (this+0x68) ... sin ... fstp [-0x10] = by
5376e7: fld [t] ; fmul [0x7b13ac] ; fstp [-0x2c] ; 5376f3: same ; fstp [-0x20]
537718: cmp [j],0x32 ; jge  |  537746: cmp [i],0x33 ; jge
537722: fild [j] ; fadd [-0x28] -> fy1 ; 53772b: fild [j] ; fadd [-0x10] -> fy2
537750: fild [i] ; fadd [-0x34] -> fx1 ; 537759: fild [i] ; fadd [-0x10] -> fx2
537773: fild 25 ; 537776: fsubr [fx1]  (= fx1 - 25) ; again ; fmulp ; 537781..53778d same for fy1 ; faddp ; sqrt ; 53779d: fmul [Radius1]
537804: fld [t] ; fadd st0,st0 ; 537809: fild [i] ; fmul [0x7b13ac] ; faddp ; 537818: cos
537833: Height ; 537838: fsub [0x7b17ac] ; clamp(.,0,1.0) ; 53784a: fmul [c1]
537856: fld [t] ; fadd st0 ; fild [j] ; fmul 0.2 ; faddp ; 53786a: sin ; ... 53789c: fmul
5378a8: fld [d2] ; fadd [ph2] ; cos -> [-0xb0] ; 5378c0: fld [d1] ; fadd [ph1] ; cos -> [-0xb4]
5378de: Height ; 5378e3: fmul [-0xb4] ; 5378e9: fmul [-0xb0] ; 5378ef: fadd [h2] ; 5378f5: fadd [h1] ; 5378fb: fstp [esi+8]
```
Consequences to reproduce:

- **The last grid row is never deformed.** The grid has 51 rows of 51 vertices (2601);
  the loop writes `k` = 0 … 2549. Vertices 2550 … 2600 (the row at y = −5) keep z = 0.
  x and y of every vertex stay as the generator left them.
- Vertex `k = j*51 + i` is grid vertex (column i, row j) in the generator's order (1.6),
  so `i` runs along x (−6.5 … +6.5) and `j` along y (+5 downward).
- "Movement B"'s cosine term is dead; both coordinates of the second ripple centre use `by`.
- Normals and tangents are recomputed from the triangles every frame by the engine
  (1.3, 1.4); texcoords are the generator's and never change.

### 4.3 Per-frame `FUN_00537a40(t)`

```
this.deform(t)                                   // 4.2
camera.FUN_005a3920(0, 0, 5.4 (0x40accccd))      // push 0x40accccd ; push 0 ; push 0
camera.FUN_005a1f30(0, 0, 0)
model.FUN_005a3920(0, 0, 0)
model.FUN_005a3aa0(0.4 (0x3ecccccd))             // node+0x3d = (0.4, 0.4, 0.4)
light.FUN_005a3950( camera.FUN_005a3970() * 5.0 (0x40a00000) )   // = (0, 0, 27)
scene.FUN_0059baf0(camera)
scene.FUN_0059c660()
scene.FUN_0059c6d0()
```
PROVEN. Camera and light are constant; all motion is in the mesh.

### 4.4 Timeline use

- "Height": spectrum binding (Min 0, Max 0.843127); interpolation 77.1859 → 94.0704 holds
  it at 1.00975 (an interpolation that is current overrides the binding, NOTES). Used
  three times per vertex: as the amplitude of the product term and, as
  `clamp(Height − 0.5, 0, 1)`, as the amplitude of the two travelling waves. With
  Height ≤ 0.5 only the ripple product remains.
- "Radius 1": interpolations 77.3797 → 94.0704 (0.362117 → 0.389972), and in the third
  layer 113.184 → 115.209 (0.0417827 → 1) and 126.723 → 130.645 (1 → 0). Spatial frequency
  of the first ripple (`d1`).
- "Radius 2": spectrum binding (Min 0, Max 1); interpolations 77.2185 → 94.0387
  (0.194986 → 0.208914), 115.082 → 119.384 (0 → 0.793872), 124.192 → 130.519
  (0.696379 → 0.194986). Spatial frequency of the second ripple (`d2`).
- "Movement A" / "Movement B": no timeline entry → 1.25 each.
- Events: 77.2185–94.0704 and 132.663–147.124 (layer "Effect"). The second showing gets
  whatever the evaluator leaves in the three parameters after the 113–130 s interpolations
  and under the spectrum bindings; that state is the evaluator's to establish (NOTES), and
  `g136` is the recording to hold it against.

---

## 5. BlobTunnel (vtable `0x7b18f4`) — marching cubes over a 20³ field, every frame

`+0x08`/`+0x0c` are the shared base stubs (`0x53f2a0`, `0x53f2b0`). Members: `+0x40`
(ctor arg 2), `+0x44` n, `+0x58` parameter "IsoValue", `+0x60` model, `+0x68` surface,
`+0x70` camera, `+0x78` light, `+0x80` `Cell* grid` (16 bytes per cell: Vector3 pos at
+0, float value at +0xc), `+0x84` sx, `+0x88` sy, `+0x8c` sz.

### 5.1 Constructor `FUN_005347c0(20, 20, 20, 10.0, 10.0, 100.0)`

Call site (PROVEN): `54c934: push 0x42c80000 ; push 0x41200000 ; push 0x41200000 ; push 0x14 ; push 0x14 ; push 0x14`.
Only the third int (`[ebp+0x10]`, stored at `+0x44`) is used as `n` for every dimension.

1. surface `"TunnelGeom"` with capacity `n³*12` = 96000 vertices and `n³*16` = 128000
   triangles (`0x53493a`–`0x53496d`; the log line "TunnelGeom, NumVertices: 96000
   numTriangles:128000" agrees, OBSERVED) → `+0x68`.
2. model node "BlobTunnel" from it → `+0x60`; camera "Camera" → `+0x70`; point light
   "Light1" → `+0x78`.
3. `light.FUN_005a3920(0,0,0)`; `light.FUN_005b28f0(5000.0)`. (No colour setters, no `FUN_005a38a0`.)
4. material `.\materials\green.xml` → model; `material.FUN_00565ab0(5.0 (0x40a00000))`.
5. parameter `FUN_0068a1e0("IsoValue", 0, 1.0, 0.2 (0x3e4ccccd))` → `+0x58`. Not on the
   timeline → 0.2 always.
6. `grid = new Cell[n³]` → `+0x80`.
7. cell positions:
   ```
   origin = ( f(-0.5 [0x7b18b8] * sx), f(-0.5 * sy), f(0.5 [0x7b17ac] * sz) )     = (-5, -5, 50)
   dx = f(sx / n); dy = f(sy / n); dz = f(sz / n)       // fild n ; fdivr [s]    = 0.5, 0.5, 5.0
   idx = 0
   for a in 0..n-1: for b in 0..n-1: for c in 0..n-1:
       grid[idx++].pos = origin + ( f((float)a * dx), f((float)b * dy), f((float)(-c) * dz) )
   ```
   So `idx = (a*n + b)*n + c`; x = −5 + 0.5a, y = −5 + 0.5b, z = 50 − 5c. PROVEN
   (`534dda: neg edx` before the `fild` for z).
8. `surface.FUN_0054f0e0(0x8f)` (indices, positions, normals, tangents, texcoords).
9. `this.FUN_005359a0(0.0)` (5.2 + 5.3), then `surface->vtbl[+0x2c]()`.

### 5.2 Field `FUN_005359a0(T)`

`centre(s)` = `FUN_00535900(out, s)` returns a Vector2 (PROVEN):
```
A  = f( f( cos(s) * 0.02 [0x7b1930] ) + 0.12 [0x7b192c] )
Bv = f( f( sin( f(1.245 [0x7b1928] * s) ) * 0.05 [0x7b1838] ) + 0.14 [0x7b1924] )
x  = f( sin( f( f(s + s) + f(0.5 [0x7b17ac] * PI [0x7ac020]) ) ) * A )
y  = f( sin( f(1.5 [0x7b154c] * s) ) * Bv )
```
```
53590a: cos(s) ; fmul [0x7b1930] ; fadd [0x7b192c] -> [-4]
535921: fld [0x7b1928] ; fmul [s] ; sin ; fmul [0x7b1838] ; fadd [0x7b1924] -> [-8]
535945: fld [0x7b154c] ; fmul [s] ; sin ; fmul [-8]  -> pushed first = y
535961: fld [s] ; fadd st0,st0 ; fld [0x7b17ac] ; fmul [0x7ac020] ; faddp ; sin ; fmul [-4] -> x
```

```
inv = f(1.0 / n)                  // used for both a and b
dz  = f(PI / n)                   // fild n ; fdivr [0x7ac020]
idx = 0
for a in 0..n-1: for b in 0..n-1: for c in 0..n-1:
    s  = f( f((float)c * dz) + T )
    p0 = centre(s)
    p1.x = f( sin( f(s + s) ) * f( sin( f( f(3.0 [0x7b1308] * T) + f((float)c * dz) ) ) * 0.2 [0x7b13ac] ) )
    p1.y = f( (-cos(s)) * 0.2 )
    p2.x = f( (-cos(s)) * 0.2 )
    p2.y = f( (-sin( f(s * 3.0) )) * 0.2 )
    gx = f( f((float)a * inv) + -0.5 [0x7b18b8] )      // recomputed for each use
    gy = f( f((float)b * inv) + -0.5 )
    d0x = f(gx + p0.x); d0y = f(gy + p0.y)
    d1x = f(gx + p1.x); d1y = f(gy + p1.y)
    d2x = f(gx + p2.x); d2y = f(gy + p2.y)
    v =      f( 1.0 / f( sqrt( f( f(d0x*d0x) + f(d0y*d0y) ) ) * 60.0 [0x7b193c] ) )
    v = f( f( 1.0 / f( sqrt( f( f(d1x*d1x) + f(d1y*d1y) ) ) * 55.0 [0x7b1938] ) ) + v )
    v = f( f( 1.0 / f( sqrt( f( f(d2x*d2x) + f(d2y*d2y) ) ) * 50.0 [0x7b1934] ) ) + v )
    grid[idx++].value = v            // stored (rounded) after each of the three steps
this.polygonise(T)                   // 5.3, with the same T
```
PROVEN (`535bbf: fmul [0x7b193c] ; 535bc5: fdivr [0x7b130c]` = 1.0 / (…), etc.; the three
`fild [a]; fmul [inv]; fadd [0x7b18b8]; fadd [p.x]` groups at `0x535b39`–`0x535ba2`).
Three 2-D "metaballs" (1/distance fields) whose centres depend on depth index `c` and time:
the iso-surface is three intertwined tubes along z. A cell exactly on a centre gives
1/0 = +inf.

### 5.3 Polygoniser `FUN_00534f60(T)`

Tables in the image (extract them mechanically; do not transcribe): `edgeTable` at
`0x7ac030`, 256 × uint32 (first entries 0x0, 0x109, 0x203); `triTable` at `0x7ac430`,
256 rows × 16 × int32, −1 terminated (row 1 = 0, 8, 3, −1). These opening values are those
of the widely published marching-cubes tables; that the WHOLE tables equal them was not checked.

```
iso = IsoValue.value
g = grid                                    // eight walking pointers, in cells:
v0 = g ; v1 = g+1 ; v2 = g+1+n*n ; v3 = g+n*n ; v4 = g+n ; v5 = g+1+n ; v6 = g+n*n+1+n ; v7 = g+n*n+n
nv = 0 ; nt = 0
for a = 0 ; a != n-1 ; a++:
    for b = 0 ; b < n-1 ; b++:
        for c = 0 ; c < n-1 ; c++:
            cube = 0
            if v0.value < iso: cube |= 1        ... v1 -> 2, v2 -> 4, v3 -> 8, v4 -> 0x10, v5 -> 0x20, v6 -> 0x40, v7 -> 0x80
            e = edgeTable[cube]
            if e != 0:
                for bit k in 0..11 in order, if e & (1<<k):
                    P[nv] = interp(iso, A_k, B_k) ; edgeVert[k] = nv ; nv++
                    // (A,B): 0:(v0,v1) 1:(v1,v2) 2:(v2,v3) 3:(v3,v0) 4:(v4,v5) 5:(v5,v6)
                    //        6:(v6,v7) 7:(v7,v4) 8:(v0,v4) 9:(v1,v5) 10:(v2,v6) 11:(v3,v7)
                for p = &triTable[cube][0] ; *p != -1 ; p += 3:
                    idx[3*nt+0] = edgeVert[p[0]] ; idx[3*nt+1] = edgeVert[p[1]] ; idx[3*nt+2] = edgeVert[p[2]] ; nt++
            all eight pointers += 1 cell
        all eight pointers += 1 cell           // skips the last c of the row
    // NOTHING here: the pointers are NOT advanced past the last b row
```
`interp(iso, A, B)` = `FUN_005358a0` (PROVEN):
```
mu  = f( f(iso - A.value) / f(B.value - A.value) )     // 5358a9: fld iso ; fsub A ; fld B ; fsub A ; fdivp st(1)
out = A.pos + f(mu * (B.pos - A.pos))                  // B - A (53d1e0, this = B), scaled (545af0), added to A (53d140)
```
Compare (PROVEN): `fld [v.value] ; fcomp [iso] ; fnstsw ax ; test ah,0x5 ; jp skip` — the
bit is set exactly when value < iso (unordered sets nothing).

**The slab drift must be reproduced.** Each `b` iteration advances the pointers by n cells
(n−1 in the c loop plus one), each `a` iteration therefore by n·(n−1) cells — not n². So
"slab a" starts at cell `a*n*(n-1)`, and the walk as a whole visits rows
`r = 0 … (n-1)² − 1` of the flattened (a,b) row list (`r = A*n + B`), each once, c = 0…n−2.
For n = 20: rows 0…360. Rows with `B = 19` are processed as cubes whose "+n" corners
(v4…v7) lie in row `(A+1, B=0)` — a cube stretched across the whole y extent — and rows
(A = 18, B ≥ 1) and A = 19 are never the base of a cube. PROVEN from the loop tail:
```
53568b..5356d6: eight "add 0x10" ; 5356d9: jmp c-loop increment
5356de..535729: eight "add 0x10" ; 53572c: jmp b-loop increment
535731: jmp a-loop increment              ; no pointer arithmetic
```
Whether the stretched cubes emit triangles depends on the field at y = ±5. A throwaway
JS model of 5.2 + 5.3 (tables read from the exe at the two addresses above) gives, for
T = 0, 3 and 7.5: 4960 / 4780 / 4664 vertices, 2480 / 2390 / 2332 triangles, **no**
triangle spanning more than 5 units in y, and x, y within about ±4.2 — i.e. the drift is
predicted to be invisible and the vertex count far below 65536. That is a prediction of
this spec's own formulas, not a measurement: HYPOTHESIS until a `g118` buffer is compared.
The port must implement the walk literally either way.

Vertices are not shared between cubes (each cube emits up to 12 of its own).

After the walk (same function):
```
centre = (0,0,0)                        // [0x8a0418]  -- CORRECTED by the implementer, see below
centre.z = -sz                          // 535749: fld [this+0x8c] ; fchs ; fstp [ebp-0x74] (= centre+8)
for v in 0 .. nv-1:
    d = centre - P[v] ; normalize(d)    // 53d1e0 this = centre ; 53d030
    N[v] = d                            // normals stream written directly
    vv = f( f(P[v].z * 0.05 [0x7b1838]) + T )
    uu = atan( f(d.y / d.x) )           // 5357ec: fld d.y ; fdiv d.x ; one-argument atan
    UV[v] = (uu, vv)
FUN_00553070(nt) ; FUN_0054ea40(nv)
surface->vtbl[+0x1c]()                  // tangents only (1.4); normals are NOT recomputed
surface.FUN_005ae440(0)
```
PROVEN. Notes: the "normal" is the unit vector from the vertex to the point (0, 0, −sz) =
(0, 0, −100) (including its z component), not a surface normal. *(Implementer, 2026-11-28: the
first version of this spec said "to the world origin"; the listing at 0x535736–0x535751 copies
[0x8a0418] and then overwrites its z with −[this+0x8c]. g118's recorded normals point at
(0,0,−100), and the port with this correction reproduces them — 9.3.)* `uu` is in (−π/2, π/2) radians, not
normalised to 0…1, and has the single-argument atan's discontinuity at d.x = 0
(d.y/d.x = ±inf or NaN there). The index and vertex streams keep their capacity; only the
counts change per frame.

### 5.4 Per-frame `FUN_00535c90(t)`

```
this.FUN_005359a0( f(t * 1.5 [0x7b154c]) )            // field + polygonise with T = 1.5 t
p = centre(t)                                          // FUN_00535900 with the UNSCALED t
px = f(p.x * sx) ; py = f(p.y * sy)
camera.FUN_005a3920( -px, -py, f(sz * 0.455 [0x7b1940]) )      // z = 45.5
camera.FUN_005a1f30( -px, -py, 0 )
scene.FUN_0059baf0(camera)
scene.FUN_0059c660()
scene.FUN_0059c6d0()
```
PROVEN (`535cae: fld [t] ; fmul [0x7b154c]` → argument; `535cf4: fld [this+0x8c] ; fmul
[0x7b1940]` pushed first = z; `fchs` on both x and y). The light stays at the origin; the
model node is never moved.

Timeline: event 113.367–123.015 in layer "Bright", together with "Radial blur" in the
third layer. "IsoValue" is not driven.

---

## 6. What reaches the GPU (expectations to check, none verified)

| effect | vertices | indices | rebuilt |
|---|---|---|---|
| Plasma | 2601 | 15000 | z of vertices 0…2549, all normals and tangents: every frame |
| StaticTunnel | 12000 | 69426 | never |
| Harmonics | 1225 | 7140 | positions, normals, tangents: every frame |
| BlobTunnel | variable (≤ 96000) | variable (≤ 384000) | everything, every frame |

BlobTunnel's vertex count can exceed 65535 only if more than 5461 cubes emit geometry;
indices are stored as uint16 through a checked narrowing (`0x6bfee0`, an RTC
"4 to 2" check) — whether it can overflow in the show was not examined.

The vertex layout and the world/view/projection the engine derives from the node vectors
(`+0x25`, `+0x3d`, `+0x128`) are outside this subsystem.

## 7. Timeline summary

| effect | parameter | driven by | used as |
|---|---|---|---|
| Plasma | Height | spectrum binding; interpolation (constant 1.00975) | 4.2: amplitude ×3 |
| Plasma | Radius 1 | three interpolations | 4.2: `d1` scale |
| Plasma | Radius 2 | spectrum binding; three interpolations | 4.2: `d2` scale |
| Plasma | Movement A/B | nothing (1.25) | 4.2: ripple-centre orbit speed |
| Harmonics | Strengt | interpolation 57.87–74.06 | 3.3: radial scale |
| Harmonics | Movement, Displace 1–3 | nothing while visible (1, 3, 3, 3) | 3.3; Displace 3 has no effect |
| BlobTunnel | IsoValue | nothing (0.2) | 5.3 threshold |
| StaticTunnel | — | — | — |

## 8. Sphere and Tunnel (unused classes) — skimmed only

- Sphere: ctor `0x533d60` (scene "SphereScene", builder `FUN_00534230` producing
  "SphereGeom" with sin/cos loops like 3.2, material `.\materials\Sphere.xml`, camera
  setters `FUN_005a22c0`/`FUN_005a2310`), frame `0x534670` (four sin/cos calls → camera
  `FUN_005a3920`, target (`FUN_005a1f30`), model and light `FUN_005a3920`, then
  `59baf0/59c660/59c6d0`). Call lists only; arithmetic NOT READ.
- Tunnel: ctor `0x537b80(a, b)` ("TunnelGeom" with a·b vertices and (a−1)(b−1)·2
  triangles, streams 0x87, parameter "Radius" (0, 1.0, 0), material green.xml, camera
  "Cam" at (0,0,5) looking at the origin, light "Lampje"); frame `0x5380c0` calls
  `FUN_00538170` (rebuilds positions, normals and texcoords with sin/cos per vertex), sets
  the light position, `59baf0`, `59c660` — and, in the call list read, **no `59c6d0`**.
  Arithmetic NOT READ.

Both are dead code for the show (section 0).

## 9. Verification against recordings, UNKNOWN / NOT READ

### 9.1 Checks that were run

Method: a throwaway JS transcription of the pseudocode above (`Math.fround` after every
operation, `Math.sin/cos/pow`), kept outside the repo, compared component by component
with the float32 values in `work/oracle/out/<rec>/draws/wbdraw_NNN_*.bin`. "Bit-equal"
means the float32 values are identical. These are investigator checks, not gates; nothing
was committed.

| recording, draw | what was compared | result |
|---|---|---|
| `g65` draw 1 (StaticTunnel, 12000 verts, 23142 prims) | 2.2 positions, texcoords, index list | 36000/36000 position components, 24000/24000 texcoord components bit-equal; 69426/69426 indices equal |
| same draw | 1.3 normals and 1.4 tangents recomputed from the recorded positions/UVs/indices | 36000/36000 and 36000/36000 bit-equal |
| `g65` draw 3 (Harmonics, 1225 verts, 2380 prims) | 3.2 texcoords and index list | 2450/2450 bit-equal; 7140/7140 equal |
| same draw | 3.3 positions, local time and Strengt fitted (2 free numbers against 3675 components) | best at t = 7.0 exactly and Strengt = 1.2654290 (float32); 3608/3675 bit-equal, worst difference 5.7e-6 on a value of 26.3 (the rest are last-bit differences, expected from `pow`/`sin`/`cos`) |
| same draw | 1.3 normals, 1.4 tangents from recorded data | 3675/3675 and 3675/3675 bit-equal |
| `g45` draw 0 (Environment mesh, 12300 verts) | 1.3 and 1.4 from recorded data | 36900/36900 and 36900/36900 bit-equal |
| `g5` draw 0 (10082 verts) | 1.4 tangents from recorded data | 30246/30246 bit-equal (its normals come from the `.surf` file, and 1.3 correctly does NOT reproduce them: 5/30246) |

Also read off `drawstate.mjs` for `g65` (OBSERVED):

- StaticTunnel draw: `shininess` = 20 (the constructor's value, not Tunnel.xml's 10);
  `lightDiffuse` = (0.5, 0.5, 0.5, 0) (2.1 step 9); `lightInvRange` = 0.0002 = 1/5000, so
  `[light+0x180]` (`FUN_005b28f0`) is the light range; `bumpTexMatrixS` = (1,0,0,0);
  world matrix identity.
- Harmonics draw: world matrix = scale 0.1 (so `node+0x3d`, `FUN_005a3aa0`, is the scale);
  `bumpTexMatrixS` = (2,0,0,0) (so `FUN_00566350` is the bump texture matrix);
  `shininess` 1; `osLightPosition` = 50 × `osViewPosition` (3.4); object-space view
  position x = 0.7539 = cos(7) and y = −0.1865 = −cos(4.9), i.e. the 3.4 camera x and y
  at t = 7 expressed in the engine's object space (the z component was not worked through).
- The fitted Strengt 1.26543 equals the timeline interpolation at show time 65.0
  (1.04457 + (1.54596 − 1.04457)·(65 − 57.8659)/(74.0616 − 57.8659)); local time 7.0
  means the start (57.8894) was crossed in the frame whose clock read 58.0.
- Harmonics is submitted as split streams: stream 0 = texcoord (8 bytes), stream 1 =
  position + normal + tangent (36 bytes). StaticTunnel is one 44-byte stream. So the bool
  of `FUN_0054edf0` / `FUN_0054f0e0` selects a separate (dynamic) vertex stream. HYPOTHESIS
  from this one pairing.

What this does and does not establish: sections 1.3, 1.4, 2.2 and 3.2 are reproduced
exactly; 3.3 to within library rounding at one time value (t = 7; "Displace 3 has no
effect" and behaviour at other parameter values rest on the listing). 2.3 and 3.4 (camera
and light motion) were only checked through the object-space view/light constants above,
not through the matrices. **Plasma (section 4), the grid generator (1.6) and BlobTunnel
(section 5) were not compared with any recording**: `g85`, `g118` and `g136` did not exist
when this was finished (`g72` was still being recorded).

### 9.2 Checks not run, in rising order of strength

1. (done for StaticTunnel and Harmonics, see 9.1) Vertex and index counts per draw against
   section 6 for Plasma and BlobTunnel.
2. (done, 9.1.)
3. Plasma (`g85`): z of vertices 0…2549 against 4.2 with local time = show time − start
   frame clock, Height = 1.00975, Radius 1/2 from the evaluator; **vertices 2550…2600
   must have z = 0**; x, y, UV against 1.6.
4. Harmonics (`g65`, `g72`): positions against 3.3 with Strengt from the evaluator; check
   that changing "Displace 3" in a model of it changes nothing.
5. BlobTunnel (`g118`): normals must equal normalize(−position); `v − 0.05·z` must be the
   same constant (T = 1.5·local time) for every vertex — which pins the local time
   independently; u = atan(n.y/n.x); then vertex count and positions against 5.2/5.3,
   including whether any triangle spans the full y extent (the slab drift).
6. (done: 20, see 9.1.) A second Harmonics time value (`g72`) to test 3.3 away from t = 7.

UNKNOWN / NOT READ:

- `FUN_0059c660` (scene update) and `FUN_0059c6d0` (scene render) bodies; how node
  vectors `+0x25`, `+0x31`(?), `+0x3d` and camera `+0x128` become matrices; `FUN_005a2c50`;
  `FUN_005a3a10` (target of `FUN_005a39e0`).
- Light colour member offsets behind `FUN_005b2210 / 5b2290 / 5b2190`; meaning of
  `[light+0x180]` (1000 for Plasma, 5000 for the others) and of `byte [node+0x24]`.
- Which texture matrices `FUN_00566490` and `FUN_005663f0` set; `FUN_00566350` is "bump"
  only by agreement with the shipped XML.
- Whether StaticTunnel's GlowFilter / RadialBlurFilter / MosaicFilter objects are ever
  applied, and what `[filter+0x60]` (set to 0.2·0.015 each frame) and "center" do.
- `FUN_00552990` (TriangleList vtbl `+0x24`, the texcoord generator used when a surface
  has none) — not reached by these effects; this is presumably the generator NOTES is
  looking for (cylindrical UVs on the `.surf` meshes). HYPOTHESIS.
- `FUN_00550a10` / `FUN_00550ac0` at the head of vtbl `+0x2c`; the bool of `FUN_0054edf0`;
  `byte [array+9]` (`FUN_0054d5e0`).
- The vertex/index upload path and the exact meaning of `byte [surface+0x24]` (1.5).
- CRT `pow` (`0x6c0a10`) body; `0x554570` (assumed abs).
- Whether the full marching-cubes tables equal the published ones; whether uint16 index
  narrowing can overflow in BlobTunnel.
- The toroid and plane generators (`0x59adc4`, `0x59b125` and what they call).
- Sphere and Tunnel arithmetic (section 8).
- Parameter fields `+0x24`/`+0x28` (min/max?) and whether anything clamps to them.
- Zero-length interpolations on Harmonics parameters at 97.6044 s (evaluator behaviour).

### 9.3 Implementer results (2026-11-28, `web/js/nds/effects/procedural.js`)

`node productions/wunderbar/work/verify/port-vs-oracle.mjs <rec>` with the port built from
sections 1–5 (and the 5.3 correction above):

- `g65`, `g72` (StaticTunnel + Harmonics), `g85` (Plasma), `g118` (BlobTunnel): PASS — every
  shader constant, every vertex element by usage and every index of these effects' draws.
- `g118`: BlobTunnel's positions, texcoords, tangents and indices agree, so the slab-drift walk
  (5.3) as implemented literally is what the original does; 4692 vertices / 2346 triangles.
- `g85` Plasma: an offline model of 4.2 reproduces all 2601 recorded z values bit for bit with the
  port's parameter values (local t = 7.5; vertices 2550…2600 have z = 0).
- `g136` Plasma: the same model is bit-exact on 2601/2601 z values with Radius 2 = 0.747428298
  and Height = 0.630176961; the port's evaluator/spectrum gives 0.7474278808 and 0.6301766634
  (7 and 5 float32 ulps lower — both are the same spectrum level times Max 1 / 0.843127). The
  geometry formula is therefore not the disagreement; the spectrum level at 136 s is.
- HierarchyTest (`0x538540`): its direct-call closure reaches neither rand nor srand nor the
  scene update; it loads green.xml through its own scene's material manager (`scene+0x48`), and
  its bump-matrix 3.0 does not appear on BlobTunnel's green.xml draw (g118: 1.0).
