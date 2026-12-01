# Noir3D math types and scene graph — `BH04 wunderbar.exe`

Investigator spec. Artifact: `productions/wunderbar/work/unpacked/wunderbar/BH04 wunderbar.exe`
(sha256 `2b6716f4…4500`, image base 0x400000). Everything below was read from the objdump
listing (`re.py fn … all`) unless marked otherwise; the Ghidra decompile was used for structure
only. Numeric cross-check: `node productions/wunderbar/work/re/specs/math-scene.probe.mjs`
(REPORT mode, output pasted in section 9).

Status words: **PROVEN** (instructions read and quoted, or instructions read + reproduced in a
recording) · **OBSERVED** (seen in a recording / decompile only) · **HYPOTHESIS** · **UNKNOWN**.

Notation: `M[r][c]` is the float at `this + r*0x10 + c*4`. "A × B" is the ordinary matrix
product `(A×B)[r][c] = Σk A[r][k]·B[k][c]`. Vectors are ROW vectors: `v' = v × M`.

---

## 0. The five things an implementer must not get wrong

1. **`a.mul(b)` is `b × a`.** `FUN_00592ab0` (Matrix4f) and `FUN_00591c70` (Matrix3f) return
   *argument × this*, not *this × argument*. PROVEN (§1.4), and reproduced bit-exactly (§9).
2. **Node local matrix = `S × T × R`** (`FUN_005a56e0`): a row vector is scaled, then
   translated, then rotated. The translation is therefore rotated by the node's own rotation.
   PROVEN from the listing; only the T = 0 case is confirmed by a recording (§9).
3. **Rotation component 0 turns about Z, component 1 about Y, component 2 about X**, all in
   radians, composed `Rz(rot[0]) × Ry(rot[1]) × Rx(rot[2])`. PROVEN and reproduced: the effect
   calls setRotation(0, 0, π/2) and the recorded world matrix is an X rotation (§3.3, §9).
4. **World = `parentWorld × local`** (`FUN_005a5060`: `local.mul(parentWorld)`). A row vector
   meets the PARENT matrix first. PROVEN from the listing; NOT confirmed by any recording (every
   recorded parent is identity).
5. **Camera "AspectRatio" multiplies the field of view**: the projection is built from
   `fovX = FieldOfView` and `fovY = AspectRatio * FieldOfView` (radians), so the recorded
   `m11/m00 = 1.365479` is `tan(π/8) / tan(0.75·π/8)`, not 4/3. PROVEN + bit-exact (§4.2, §9).

---

## 1. Matrix4f (0x591da0 – 0x592fc3)

Layout: 4 rows × 4 float32, 0x40 bytes, row r at `+r*0x10`. Each row is a `GVector4<float>`.
Direct3D row-vector convention: translation lives in row 3. PROVEN (accessors below + recorded
view/projection matrices, §9).

### 1.1 Element helpers

| addr | what | evidence |
|---|---|---|
| `FUN_00592fb0(i)` | `&this[i]` on a Vector4 (`lea eax,[ecx+4*eax]`) — callers add the row offset to ECX first | 592fbd |
| `FUN_00592f90(i)` | `fld this[i]` (Vector4 element read) | 592f9d |
| `FUN_00592e50(i)` / `FUN_00592e70(i)` | same pair for Vector3 | 592e5d / 592e7d |
| `FUN_00592ed0(x,y,z,w)` | Vector4 set | 592edd… |
| `FUN_00592e90()` | Vector4 zero | 592e9a… |
| `FUN_00592f00(v)` | Vector4 dot: `((this.x*v.x + this.y*v.y) + this.z*v.z) + this.w*v.w` | below |
| `FUN_00592f50(v3)` | copy 3 floats (x,y,z) into a row, w untouched | 592f5d… |
| `FUN_00568540(v4)` | Vector4 assign (4 floats) — body not listed here, used as row copy | OBSERVED |
| `FUN_0054a880(x,y,z,w)` | Vector4 constructor | 54a88d… |

```
592f0d: fld  dword ptr [eax]        ; this.x
592f0f: fmul dword ptr [ecx]        ; * arg.x
592f17: fld  dword ptr [edx + 0x4]
592f1a: fmul dword ptr [eax + 0x4]
592f1d: faddp st(1), st
592f25: fld  dword ptr [ecx + 0x8]
592f28: fmul dword ptr [edx + 0x8]
592f2b: faddp st(1), st
592f33: fld  dword ptr [eax + 0xc]
592f36: fmul dword ptr [ecx + 0xc]
592f39: faddp st(1), st
```

### 1.2 Constructors / setters (all PROVEN from the listing; no arithmetic)

| addr | operation |
|---|---|
| `FUN_00591da0()` | constructor → identity (`FUN_005921e0`: zero all (`FUN_00592200`), then diagonal 0..3 = 1.0 via `FUN_00592400(1.0)`) |
| `FUN_00592200()` | all 16 = 0 |
| `FUN_00592400(s)` | `M[0][0]=M[1][1]=M[2][2]=M[3][3]=s` (others untouched) |
| `FUN_00591dd0(v3)` | zero, then diagonal = (v.x, v.y, v.z, 1.0) — a scale matrix |
| `FUN_00591e50(v4)` | zero, then diagonal = (v.x, v.y, v.z, v.w) |
| `FUN_00591ed0(a1..a16)` | **column-major argument order**: row0 = (a1,a5,a9,a13), row1 = (a2,a6,a10,a14), row2 = (a3,a7,a11,a15), row3 = (a4,a8,a12,a16) |
| `FUN_00591f60(float* p)` | same transposing load: row r = (p[r], p[r+4], p[r+8], p[r+12]) |
| `FUN_00592020(v4,v4,v4,v4)` | four rows |
| `FUN_00592080(Matrix3f&)` | rows 0..2 = (m3 row, 0); row 3 = (0,0,0,1) |
| `FUN_00592170(Matrix4f&)` / `FUN_00592a20` | copy constructor / assignment (4 row copies) |
| `FUN_00592460(x,y,z)` / `FUN_005924a0(v3)` | set diagonal 0..2 (identical in effect to 592770/5927b0) |
| `FUN_005924f0(x,y,z,w)` / `FUN_00592550(v4)` / `FUN_005925b0` | set / get the 4-element diagonal |
| `FUN_005926d0(x,y,z)` / `FUN_00592720(v3)` | **set translation**: `M[3][0..2]` (ECX += 0x30) |
| `FUN_00592740(out)` | **get translation**: Vector3(`[+0x30]`,`[+0x34]`,`[+0x38]`) |
| `FUN_00592770(x,y,z)` / `FUN_005927b0(v3)` | **set scale**: `M[0][0]`, `M[1][1]`, `M[2][2]` |
| `FUN_00592800(out)` | get (M[0][0], M[1][1], M[2][2]) |
| `FUN_00592850(Matrix3f&)` / `FUN_005929e0` | write the upper-left 3×3 from a Matrix3f (three `FUN_00592f50` row copies; column 3 and row 3 untouched) |
| `FUN_00592890(out)` | extract upper-left 3×3 as Matrix3f (`FUN_00591160`) |
| `FUN_005928b0(i, v4)` | set COLUMN i |
| `FUN_00592920(out, i)` | get COLUMN i = (M[0][i], M[1][i], M[2][i], M[3][i]) |
| `FUN_00592990(i, v4)` / `FUN_005929b0(out, i)` | set / get ROW i |

### 1.3 Transpose — `FUN_00592610(out)`, in place `FUN_005926a0()`  PROVEN

`out[i][j] = this[j][i]` (loops `i`,`j` 0..3; read `this + j*0x10` elem `i` at 592651–59265e,
store `tmp + i*0x10` elem `j` at 592666–59267c).

### 1.4 Multiply — `FUN_00592ab0(out, B)`, `this *= ` variant `FUN_00592a80(B)`  PROVEN

```
for i in 0..3:                       ; [ebp-0x44]
    col = this.column(i)             ; FUN_00592920(i)
    for j in 0..3:                   ; [ebp-0x58]
        out[j][i] = col.dot(B.row(j))    ; FUN_00592f00, ECX=col, arg=B + j*0x10
```
```
592ad9: mov  ecx, [ebp - 0x44]       ; i
592ae1: mov  ecx, [ebp - 0x5c]       ; this
592ae4: call ->592920                ; column i of this -> [ebp-0x54]
592b01: mov  ecx, [ebp - 0x58]       ; j
592b04: shl  ecx, 0x4
592b07: add  ecx, [ebp + 0xc]        ; B + j*16  (row j of the argument)
592b0b: lea  ecx, [ebp - 0x54]
592b0e: call ->592f00                ; dot
592b16: mov  edx, [ebp - 0x44]       ; element index i
592b1a: mov  eax, [ebp - 0x58]
592b1d: shl  eax, 0x4
592b20: lea  ecx, [ebp + eax - 0x40] ; out row j
592b24: call ->592fb0
```
So `out[j][i] = ((this[0][i]*B[j][0] + this[1][i]*B[j][1]) + this[2][i]*B[j][2]) + this[3][i]*B[j][3]`
= `(B × this)[j][i]`. **`this.mul(B) = B × this`.** The `this` element is the `fld` operand,
the `B` element the `fmul` operand; sums are left to right. `FUN_00592a80(B)` does
`this = this.mul(B)` i.e. `this = B × this`.

Reproduced: recorded `transform`, `viewWorldTransform` (§9) are bit-identical with this
summation order under float32 rounding of every operation.

### 1.5 Transform a Vector4 — `FUN_00592b50(out, v)`  PROVEN

`out = (column0·v, column1·v, column2·v, column3·v)` = `v × M` (row vector times matrix);
each component is `FUN_00592f00` with the column as `this` (column element is the `fld` operand).
There is no Vector3 point/direction transform on Matrix4f in this address range.

### 1.6 Perspective — `FUN_00592240(fovA, fovB, near, far)`  PROVEN + bit-exact (§9)

Constants: `[0x7b17ac]` = 0.5, `[0x7b130c]` = 1.0. `FUN_00592d20` = `tan` (CRT `0x6c6f54`,
`fptan`). Angles are **radians**.

```
592249: fld   dword ptr [ebp + 0x8]      ; fovA
59224c: fmul  dword ptr [0x7b17ac]       ; * 0.5
592256: call  ->592d20                   ; tan
59225e: fdivr dword ptr [0x7b130c]       ; 1.0 / tan
592264: fstp  dword ptr [ebp - 0x4]
592267: fld   dword ptr [ebp + 0xc]      ; fovB  (same three steps) -> [ebp-0x8]
592285: fld   dword ptr [ebp + 0x14]     ; far
592288: fsub  dword ptr [ebp + 0x10]     ; far - near
59228b: fdivr dword ptr [ebp + 0x14]     ; far / (far - near)
59228e: fstp  dword ptr [ebp - 0xc]
5922cc: fld   dword ptr [ebp - 0xc]
5922cf: fchs
5922d1: fmul  dword ptr [ebp + 0x10]     ; (-q) * near
```
```
a = float(1.0 / tan(float(fovA * 0.5)))
b = float(1.0 / tan(float(fovB * 0.5)))
q = float(far / float(far - near))
M = 0;  M[0][0] = a;  M[1][1] = b;  M[2][2] = q;  M[3][2] = float(-q * near);  M[2][3] = 1.0
```
(`M[2][3]`: `push 3; add ecx,0x20` at 5922e9–5922f6; `M[3][2]`: `push 2; add ecx,0x30` at
5922d7–5922e7.) This is D3DXMatrixPerspectiveFovLH with two independent field-of-view angles.
Callers: `FUN_005a2df0` (Camera) and `FUN_0058dced` in `FUN_0058d800` (renderer, NOT READ).

### 1.7 Frustum — `FUN_00592310(l, r, b, t, n, f)`  PROVEN (no caller found by `re.py xref`)

`[0x7b1554]` = 2.0.
```
M = 0
M[0][0] = (2.0*n) / (r - l)                ; 592321–592330: fld 2; fmul n; fld r; fsub l; fdivp
M[1][1] = (2.0*n) / (t - b)
M[2] (whole row) = ( (r+l)/(r-l), (t+b)/(t-b), (f+n)/(f-n), -1.0 )   ; 0xbf800000 pushed at 5923b4
M[3][2] = ((2.0*f)*n) / (f - n)            ; 59239d–5923af: fld 2; fmul f; fmul n; fld f; fsub n; fdivp
```
Note `M[3][2]` is positive (not OpenGL's negative). Unused as far as xrefs show.

### 1.8 What does NOT exist

No Matrix4f inverse, determinant, look-at builder, orthographic builder, or axis-angle
builder was found in 0x591da0–0x592fc3. Look-at is open-coded in the camera (§4.1).
"Inverse" transforms in the renderer are done with the TRANSPOSE (§6.3).
`FUN_005a28c0(out, axis, angle)` builds an axis-angle rotation Matrix4f but has **no callers**
(`re.py xref 5a28c0`: thunk only) — NOT READ at instruction level.

---

## 2. Matrix3f (0x590f90 – 0x591d97) and vectors

### 2.1 Matrix3f

3 rows × 3 float32, 0x24 bytes, row r at `+r*0xc`, each row a `GVector3<float>`.

| addr | operation | status |
|---|---|---|
| `FUN_00590f90()` | constructor → identity (`FUN_00591210`: zero, then `FUN_00591260(1,1,1)` diagonal) | PROVEN (decompile + accessor listing) |
| `FUN_00591040(a1..a9)` / `FUN_005913d0(a1..a9)` | ctor / setter, **column-major arguments**: row0 = (a1,a4,a7), row1 = (a2,a5,a8), row2 = (a3,a6,a9) | PROVEN (5913d9–591431) |
| `FUN_00590fc0(float*)` | row r = (p[r], p[r+3], p[r+6]) | OBSERVED (decompile) |
| `FUN_00591160(Matrix4f&)` | rows = first three floats of M rows 0..2 | OBSERVED (decompile) |
| `FUN_00591470(out)` / `FUN_00591440()` | transpose / in place | PROVEN (5914b2–5914df) |
| `FUN_00591500()` | trace `(m00 + m11) + m22` | PROVEN |
| `FUN_00591540()` | determinant (§2.2) | PROVEN |
| `FUN_00591650(a)` `FUN_005916b0(a)` `FUN_00591710(a)` | rotation about X / Y / Z (§2.3) | PROVEN |
| `FUN_00591770(a1,a2,a3)` | Euler (§2.4) | PROVEN + recording |
| `FUN_00591850(out,j)` / `FUN_005918d0(out,i)` | column j / row i | PROVEN |
| `FUN_005917f0(j, v3)` | set column j | PROVEN |
| `FUN_00591c70(out, B)` / `FUN_00591c40(B)` | multiply / `*=` (§2.5) | PROVEN |
| `FUN_00591d20(out, v3)` | `out = (col0·v, col1·v, col2·v)` = `v × M` | PROVEN (591d35–591d82) |
| `FUN_005919a0/5919e0/591a60/591ae0` | assign, `-=`, `+=`, `*= scalar` (row-wise) | OBSERVED (decompile) |
| `FUN_00591b60` / `FUN_00591bd0` | `==` / `!=` | OBSERVED |

### 2.2 Determinant `FUN_00591540`  PROVEN (no caller found)

Accessor map (each is `FUN_00592e50(k)` on a row): 592c00=m00, 592c20=m01, 592c40=m02,
592c60=m10, 592c80=m11, 592ca0=m12, 592cc0=m20, 592ce0=m21, 592d00=m22 — row offsets taken
from the decompile's argument only for the element index; the ROW each accessor reads was NOT
confirmed from the listing (HYPOTHESIS: the conventional 3×3 layout above).
```
d = (m00*m11)*m22
d = d + (m01*m12)*m20          ; 591591–591594: fmul, fadd [ebp-0x10]
d = d + (m02*m10)*m21
d = d - (m02*m11)*m20          ; 5915e8: fsubr [ebp-0x28]  -> [ebp-0x28] - product
d = d - (m01*m10)*m22          ; 591612: fsubr [ebp-0x34]
d = d - (m00*m12)*m21          ; 59163c: fsubr [ebp-0x40]
```

### 2.3 Rotation builders  PROVEN

`c = FUN_0053bf70(a)` is **cos** (CRT `0x6bfbd4`, `fcos` at 6bfbf2); `s = FUN_0053c000(a)` is
**sin** (CRT `0x6bfd44`, `fsin` at 6bfd62). Both take a float, compute in the CRT's double
path and the result is stored as float32 (`fstp dword ptr [ebp-0x8]` / `[ebp-0x4]`).
(`FUN_0053bf50` = cos wrapper, `FUN_0053bfe0` = sin wrapper: they only forward to these.)
Angles are radians. Arguments to `FUN_005913d0` are pushed last-first; with the column-major
argument order of §2.1 the resulting ROWS are:

```
FUN_00591650 (X):  [ 1  0  0 ]     FUN_005916b0 (Y):  [ c  0 -s ]     FUN_00591710 (Z):  [ c  s  0 ]
                   [ 0  c  s ]                        [ 0  1  0 ]                        [-s  c  0 ]
                   [ 0 -s  c ]                        [ s  0  c ]                        [ 0  0  1 ]
```
Evidence for X (the other two read the same way at 5916d7–5916fc and 591737–59175c):
```
591677: mov  edx, [ebp - 0x8]   ; push cos            -> a9
59167b: mov  eax, [ebp - 0x4]   ; push sin            -> a8
59167f: push 0x0                                      ; a7
591681: fld  dword ptr [ebp - 0x4] ; fchs ; push      ; a6 = -sin
59168a: mov  ecx, [ebp - 0x8]   ; push cos            -> a5
59168e: push 0 ; push 0 ; push 0                      ; a4 a3 a2
591694: push 0x3f800000                               ; a1 = 1.0
59169c: call ->5913d0
```
These equal D3DXMatrixRotationX/Y/Z (row-vector convention, positive angle = counter-clockwise
looking down the axis toward the origin in a left-handed frame).

### 2.4 Euler — `FUN_00591770(a1, a2, a3)`  PROVEN + recording

```
591783: lea ecx,[ebp-0x90] ; ctor ; call ->591710     ; A = Rz(a1)     ([ebp+0x8])
5917a1: lea ecx,[ebp-0x48] ; ctor ; call ->5916b0     ; B = Ry(a2)     ([ebp+0xc])
5917b9: lea ecx,[ebp-0x24] ; ctor ; call ->591650     ; C = Rx(a3)     ([ebp+0x10])
5917c8: mov ecx, eax ; call ->591c70                  ; t = C.mul(B)  = B × C
5917cf: mov ecx, eax ; call ->591c70                  ; r = t.mul(A)  = A × (B × C)
5917dd: call ->5919a0                                 ; *this = r
```
`this = Rz(a1) × Ry(a2) × Rx(a3)` — a row vector is rotated about Z first, then Y, then X.
Callers: Node local matrix (§3.3), Camera Euler mode (§4.1), editor `FUN_005ddbb0`.

### 2.5 Matrix3f multiply — `FUN_00591c70(out, B)`  PROVEN

`out[i][j] = B.row(i) · this.column(j)` (591cb1–591cf6; `FUN_005918d0` on the ARGUMENT gives
row i, `FUN_00591850` on `this` gives column j, `FUN_00554800` dot with the column as `this`):
`out[i][j] = (this[0][j]*B[i][0] + this[1][j]*B[i][1]) + this[2][j]*B[i][2]`.
**`this.mul(B) = B × this`**, same as Matrix4f.

### 2.6 GVector3<float> (12 bytes: x, y, z)

| addr | operation | status |
|---|---|---|
| `FUN_0053cfb0(x,y,z)` | constructor | PROVEN |
| `FUN_0053cff0(v)` / `FUN_0053d100(v)` | copy ctor / assignment | PROVEN |
| `FUN_00592d40()` | zero | OBSERVED |
| `FUN_0053d0b0()` | length = `sqrt((x*x + y*y) + z*z)` via `FUN_0053c800` | PROVEN for the sum (53d0bd–53d0db); `FUN_0053c800` target not read — taken as sqrt because normalize reproduces a recorded axis bit-exactly with `sqrt` (§9) |
| `FUN_0053d030()` | **normalize in place**, returns `this` (below) | PROVEN |
| `FUN_0053d180(v)` / `FUN_0053d140(out,v)` | `+=` / `+` | PROVEN |
| `FUN_0053f140(v)` / `FUN_0053d1e0(out,v)` | `-=` / `this - v` (`fld this; fsub arg` at 53f14d) | PROVEN |
| `FUN_0053f1c0(s)` / `FUN_0053d2b0(out,s)` | `*= scalar` / `* scalar` | OBSERVED (decompile) |
| `FUN_0053d220(out, v)` | **cross(this, v)** (below) | PROVEN |
| `FUN_00554800(v)` / `FUN_00554840(v)` | dot `(x*v.x + y*v.y) + z*v.z` (two identical instantiations) | PROVEN |
| `FUN_00592d70` / `FUN_00592de0` | `==` / `!=` | OBSERVED |

Normalize — zero (or negative/NaN) length leaves the vector **unchanged**; otherwise it
multiplies by the reciprocal (one division, three multiplies, reciprocal is the `fld` operand):
```
53d03c: call  ->53d0b0               ; length
53d041: fstp  dword ptr [ebp - 0x4]
53d044: fld   dword ptr [ebp - 0x4]
53d047: fcomp dword ptr [0x7b1b70]   ; 0.0
53d04f: test  ah, 0x41
53d052: jne   0x53d08b               ; skip when length <= 0 (or unordered)
53d054: fld   dword ptr [0x7b130c]   ; 1.0
53d05a: fdiv  dword ptr [ebp - 0x4]  ; 1.0 / length
53d05d: fstp  dword ptr [ebp - 0x8]
53d063: fld   dword ptr [ebp - 0x8]
53d066: fmul  dword ptr [eax]        ; inv * x   (then y, z the same)
```
Cross — pushed z, y, x (last push is the first constructor argument); `fsubp st(1),st` (bytes
`DE E9`) is ST1 − ST0:
```
53d22d: fld  [this.x] ; fmul [v.y] ; fld [this.y] ; fmul [v.x] ; fsubp   -> z = this.x*v.y - this.y*v.x
53d249: fld  [this.z] ; fmul [v.x] ; fld [this.x] ; fmul [v.z] ; fsubp   -> y = this.z*v.x - this.x*v.z
53d265: fld  [this.y] ; fmul [v.z] ; fld [this.z] ; fmul [v.y] ; fsubp   -> x = this.y*v.z - this.z*v.y
```

Static constants (run-time initialised, zero in the file): `0x8a0418` = (0,0,0)
(`FUN_00765690`), `0x8a0428` = (1,0,0) (`FUN_007656b0`), `0x8a0438` = (0,1,0) (`FUN_007656d0`).
Scalar constants: `[0x7b49b8]` = π as float32 (3.1415927410125732); `0x8a6858` = 2.0·π
(`FUN_0076ef90`), `0x8a672c` = 0.5·π (`FUN_0076efb0`), `0x8a67fc` = 0.25·π (`FUN_0076efd0`),
`0x8a6854` = `[0x8a6858] / [0x7b1fd8]` (`FUN_0076eff0`; `[0x7b1fd8]` NOT READ).

### 2.7 GVector4<float>, GVector2<float>, Color, Quaternion

- GVector4 (16 bytes x,y,z,w): ctor `FUN_0054a880`, copy `FUN_0053d330`, dot `FUN_00592f00`,
  `FUN_005909f0(v3, w)` builds (v.x, v.y, v.z, w) (OBSERVED from its use at 58cc0e–58cc1d).
- Colours are four float32 (R,G,B,A), constructed by `FUN_0053cea0(r,g,b,a)` (Light defaults,
  §5). No separate arithmetic was read.
- GVector2 exists as RTTI (`GDataArray<GVector2<float>>`) — no arithmetic read. NOT READ.
- **No Quaternion type**: no RTTI name or string contains "Quaternion" (`re.py str`), and the
  scene graph stores Euler angles. HYPOTHESIS (absence of evidence), not a proof.

---

## 3. Node (`Noir3D::Node`, vtable 0x7b4a64, size 0x124)

### 3.1 Layout (the object is byte-packed after the bool at +0x24)

| offset | member | how known |
|---|---|---|
| +0x00 | vtable | ctor `FUN_005a3050` |
| +0x04 | owner (Scene*) — set later, 0 in ctor | OBSERVED (`FUN_005a3800` getter; used as scene in `FUN_005b1c70`) |
| +0x08 | name (`std::string`, 0x1c bytes) | "Destroying node: " log uses `this+8` |
| +0x24 | bool **enabled** (ctor = 1). `FUN_005a38a0` set 1, `FUN_005a38c0` set 0, `FUN_005a38e0(b)`, `FUN_005a3900` get. Gates RENDER traversal only (§6) | PROVEN (what it gates); the name is mine |
| +0x25 | **position** Vector3 (ctor 0,0,0) | XML "Position" → `add edx,0x25` at 5a542b |
| +0x31 | **rotation** Vector3, radians (ctor 0,0,0) | XML "Rotation" → `add ecx,0x31` at 5a546d |
| +0x3d | **scale** Vector3 (ctor 1,1,1) | XML "Scale" → `add eax,0x3d` at 5a54af |
| +0x49 | local Matrix4f | `FUN_005a56e0` |
| +0x89 | world Matrix4f | `FUN_005a5060`; `FUN_0058f120` returns `this+0x89` |
| +0xcc | node type id (ctor argument): Camera 2, PointLight 4, SpotLight 5; others NOT READ | ctors |
| +0xd8 | children container (iterated by update/render) | 5a509d |
| +0xe8, +0xf8, +0x108 | three more containers (surfaces list among them; which is which NOT READ) | ctor 5a311e–5a315a |
| +0x118 | parent Node* | "Linking node" `FUN_005a5cc0` |
| +0x11c | sibling link | same |
| +0x120 | (Light: head of interaction list) | `FUN_005b1c70` |

### 3.2 Setters (none of them touches a matrix or a dirty flag)

| addr | name justified by | does |
|---|---|---|
| `FUN_005a3920(x,y,z)` → `FUN_005a3950(v)` | writes +0x25 = XML "Position" member (`add ecx,0x25` at 5a395e) | **set position** |
| `FUN_005a3990(x,y,z)` → `FUN_005a39c0` | `+=` on the same member (decompile) | translate (OBSERVED) |
| `FUN_005a39e0(x,y,z)` → `FUN_005a3a10(v)` | getter twin `FUN_005a3a30` reads +0x31 = XML "Rotation"; recording §9 | **set rotation** (radians; component meaning in §3.3) |
| `FUN_005a3a50(x,y,z)` → `FUN_005a3a80` | `+=` (decompile); no callers | rotate (OBSERVED) |
| `FUN_005a3aa0(s)` → `FUN_005a3b00(Vector3(s,s,s))` | getter twin `FUN_005a3b20` reads +0x3d = XML "Scale"; recording §9 | **set uniform scale** |
| `FUN_005a3ad0(x,y,z)` → `FUN_005a3b00` | same member | set scale per axis |
| `FUN_005a3970/3a30/3b20(out)` | | get position / rotation / scale |

`FUN_005a1f30` and `FUN_005a2310` are Camera methods — §4.

### 3.3 Local matrix — vtable +0x20 = `FUN_005a56e0`  PROVEN

```
5a56ef: lea ecx,[ebp-0xe8] ; call ->591da0            ; T = identity
5a5700: add eax,0x25 ; push ; call ->592720           ; T.setTranslation(position)
5a570f: lea ecx,[ebp-0x24] ; call ->590f90            ; R3 = Matrix3 identity
5a571d: mov edx,[ecx+0x39] ; push                     ; a3 = rotation[2]
5a5727: mov ecx,[eax+0x35] ; push                     ; a2 = rotation[1]
5a5731: mov eax,[edx+0x31] ; push                     ; a1 = rotation[0]
5a5738: call ->591770                                 ; R3 = Rz(a1) × Ry(a2) × Rx(a3)
5a573d: lea ecx,[ebp-0xa8] ; call ->591da0 ; ... call ->592850   ; R = identity with 3×3 = R3
5a5757: lea ecx,[ebp-0x68] ; call ->591da0 ; add edx,0x3d ; call ->5927b0   ; S = diag(scale)
5a5771: push &S ; push &tmp2 ; push &T ; push &tmp1
5a578a: lea ecx,[ebp-0xa8]                            ; this = R
5a5790: call ->592ab0                                 ; tmp1 = R.mul(T) = T × R
5a5795: mov ecx,eax ; call ->592ab0                   ; tmp2 = tmp1.mul(S) = S × (T × R)
5a57a3: add ecx,0x49 ; call ->592a20                  ; local = tmp2
```
```
local = S × (T × R)        where R = Rz(rotation[0]) × Ry(rotation[1]) × Rx(rotation[2])
```
Consequences (spelled out because they are unconventional):
- `rotation[0]` (the XML attribute `X`, the first setRotation argument) is the angle about
  **Z**; `rotation[2]` (XML `Z`, third argument) is the angle about **X**.
- local row 3 (the node origin) is `position × R`, i.e. the position is rotated.
- upper 3×3 = `diag(scale) × R`.

Recording check: `S404::UglyObject` frame function `FUN_00532bd0` calls
`FUN_005a39e0(0, 0, 0.5*[0x7ac020])` (`[0x7ac020]` = π; pushes at 532bee–532c0f: the product
is pushed FIRST, i.e. it is the third argument) and `FUN_005a3aa0(0.1)` (`push 0x3dcccccd` at
532c14). The formula above gives exactly the recorded
`worldTransform = [0.1 0 0 0][0 -4.371139e-9 0.1 0][0 -0.1 -4.371139e-9 0][0 0 0 1]`
(16/16 float32-identical, §9): an X rotation by π/2 from the THIRD rotation component.
`-4.371139e-9 = float(0.1 * float(cos(float(π/2))))`.
Not confirmed by a recording: the `T × R` order (no recorded node has both a translation and
a rotation), and any node with two non-zero angles.

### 3.4 World matrix and hierarchy — vtable +0x24 = `FUN_005a5060(parentWorld)`  PROVEN

```
5a5069: mov eax,[ebp-0x4c] ; mov edx,[eax] ; call [edx+0x20]   ; this->updateLocal()   (always)
5a5074: push parentWorld ; push &tmp
5a507f: add ecx,0x49 ; call ->592ab0                           ; tmp = local.mul(parentWorld)
5a508b: add ecx,0x89 ; call ->592a20                           ; world = tmp
5a509a..: for each child in container +0xd8:
5a50e9:     push (this + 0x89) ; call [child.vtable + 0x24]    ; child->updateWorld(this.world)
```
`world = parentWorld × local` (argument × this). **No dirty flags**: every call recomputes the
local matrix of every node from position/rotation/scale, in pre-order (node, then its children
in container order), regardless of the enabled flag (+0x24 is not tested here).

Overrides: `Noir3D::Model` vtable +0x24 = `FUN_005aeba0` calls `FUN_005a5060` first, then
updates its bounding volumes from the world translation (`FUN_00592740` on +0x89) and scale —
arithmetic NOT READ. Camera, Light, PointLight use the base `FUN_005a5060`. All classes use
the base `FUN_005a56e0` for the local matrix.

Not confirmed by a recording: every recorded parent ("Root", type dummy) has identity
transform, so `parentWorld × local` vs `local × parentWorld` is established by the listing only.

### 3.5 Other Node virtuals (structure only, OBSERVED from the decompile)

+0x0c serialize (`FUN_005a5110`), +0x14 deserialize (`FUN_005a53a0`, §7), +0x1c `FUN_005a5b40`
(recursive: enabled children's +0x1c, then +0x1c of each element of a second container;
Light overrides it with `FUN_005b1c70` "Finding interactions for light"), +0x28 / +0x2c
empty hooks on Node (PointLight +0x2c = `FUN_005b29f0`, a debug draw), +0x30 `FUN_005a57b0`
returns 0, +0x34 clone.

---

## 4. Camera (`Noir3D::Camera`, vtable 0x7b49c4, size 0x1dc, node type 2)

| offset | member | default (ctor `FUN_005a1ca0`) | how known |
|---|---|---|---|
| +0x124 | mode: 1 = look-at target, 0 = Euler | 1 (`mov [edx+0x124],1` 5a1cdd) | `FUN_005a1f90`/`5a1fb0` compare with 1 / 0 |
| +0x128 | **Target** Vector3 | (0,0,0) = `0x8a0418` | XML "Target" |
| +0x134 | up Vector3 | (0,1,0) = `0x8a0438` | used as up in §4.1 |
| +0x140 | roll angle (rad) | 0 | `FUN_005a20c0` |
| +0x144 | Euler angle (→ Ry) | 0 | `FUN_005a2230` |
| +0x148 | Euler angle (→ Rz) | 0 | `FUN_005a21a0` |
| +0x14c | **FieldOfView** (rad) | `[0x8a67fc]` = 0.25·π | XML "FieldOfView" |
| +0x150 | **AspectRatio** | 1.0 | XML "AspectRatio" |
| +0x154 | **NearPlane** | 1.0 | XML "NearPlane" |
| +0x158 | **FarPlane** | 5000.0 (0x459c4000) | XML "FarPlane" |
| +0x15c | view Matrix4f (getter `FUN_005a2400`) | identity | |
| +0x19c | projection Matrix4f (getter `FUN_005a2430`) | identity | |

Setters:

| addr | does | recompute |
|---|---|---|
| `FUN_005a1f30(x,y,z)` → `FUN_005a1f60(v)` | **set target** (+0x128; the member serialised as "Target") | view (`FUN_005a2c50`) |
| `FUN_005a2030(x,y,z)` → `FUN_005a2060(v)` | set up vector (+0x134); no callers | view |
| `FUN_005a20c0(a)` | set roll: `a = wrap(a)`; if mode 1: `up = (sin(-a), cos(-a), 0)`; `[+0x140] = a` (5a20e5–5a212c) | view |
| `FUN_005a2140(d)` | if `d != 0`: `FUN_005a20c0([+0x140] + d)` | |
| `FUN_005a21a0(a)` / `FUN_005a2230(a)` | `[+0x148]` / `[+0x144]` = wrap(a) | view |
| `FUN_005a22c0(f)` | **set field of view** (+0x14c) | projection (`FUN_005a2df0`) |
| `FUN_005a2310(r)` | **set aspect ratio** (+0x150) | projection |
| `FUN_005a2360(n)` / `FUN_005a23b0(f)` | set near (+0x154) / far (+0x158) | projection |
| `FUN_005a1ef0(m)` | set mode (+0x124); no callers | none |
| vtable +0x38 `FUN_005a28a0` | `FUN_005a2c50(); FUN_005a2df0();` — called by Scene update (§6.1) | both |

`wrap` = `FUN_005a2eb0(x)`: if `0 <= x <= [0x8a6858]` (2π) return x, else
`x - trunc(x / 2π) * 2π` (`fdiv [0x8a6858]`; `FUN_0053bfc0` = truncate toward zero via
`_ftol2`; `fmul [0x8a6858]`; `fsubr [ebp+0x8]` = x − product). Negative inputs stay negative.

**Node::setPosition does NOT refresh the view matrix.** The view is rebuilt by the camera
setters above and by `Scene::update` (§6.1); an effect that only moves the camera relies on
the latter.

### 4.1 View matrix — `FUN_005a2c50`  PROVEN + recording

Mode 1 (target). `P` = the camera node's own **position member (+0x25)** — not the world
matrix; `Tg` = +0x128; `Up` = +0x134.
```
5a2c75: add ecx,0x25 ; push ; ... add ecx,0x128 ; call ->53d1e0   ; Tg - P
5a2c96: call ->53d030 ; ... -> [ebp-0x24]                         ; z = normalize(Tg - P)
5a2ca4: push &z ; ... add ecx,0x134 ; call ->53d220 ; call ->53d030 ; -> [ebp-0x18]   x = normalize(cross(Up, z))
5a2ccd: push &x ; ... lea ecx,[ebp-0x24] ; call ->53d220 ; call ->53d030 ; -> [ebp-0xc]   y = normalize(cross(z, x))
5a2ced: push 1.0 ; push 0 ; push 0 ; push 0                       ; a16 a15 a14 a13
5a2cf8: (P) ; lea ecx,[ebp-0x24] ; call ->554840 ; fchs ; push    ; a12 = -(z · P)
5a2d10: push z.z ; push z.y ; push z.x                            ; a11 a10 a9
5a2d1c: (P) ; lea ecx,[ebp-0xc]  ; call ->554840 ; fchs ; push    ; a8 = -(y · P)
5a2d34: push y.z ; push y.y ; push y.x                            ; a7 a6 a5
5a2d40: (P) ; lea ecx,[ebp-0x18] ; call ->554840 ; fchs ; push    ; a4 = -(x · P)
5a2d58: push x.z ; push x.y ; push x.x                            ; a3 a2 a1
5a2d6a: call ->591ed0                                             ; column-major ctor (§1.2)
5a2d76: add ecx,0x15c ; call ->592a20                             ; view = that
```
```
view = [ x.x      y.x      z.x      0 ]
       [ x.y      y.y      z.y      0 ]
       [ x.z      y.z      z.z      0 ]
       [ -(x·P)   -(y·P)   -(z·P)   1 ]          (dot: axis is `this`, P the argument)
```
= D3DXMatrixLookAtLH(P, Tg, Up). Normalize leaves a zero vector unchanged (§2.6), so
`Tg == P` or `Up ∥ z` yields a degenerate matrix, not a NaN.

Recording check (§9): the recorded view matrix (particle draw #3 of f25/f5) has
`column0 = normalize(cross((0,1,0), column2))` and `column1 = normalize(cross(column2,
column0))` float32-identically, 4th column (0,0,0,1) and the translation in row 3.
`FUN_00532bd0` sets target (0, v, 0) and position `(80·sin(0.6t), w, 80·cos(0.6t))`
(`[0x7b156c]` = 0.6, `[0x7b17a0]` = 80.0; `v`, `w` are effect parameters read with
`FUN_0053f1a0`); the camera position implied by the recorded view is (45.1714, 45.1253,
66.0269), length in XZ = 80.000. The effect inputs themselves were NOT derived here.

Mode 0 (Euler): `M3 = FUN_00591770([+0x148], [+0x144], [+0x140])` =
`Rz([+0x148]) × Ry([+0x144]) × Rx([+0x140])`, then `FUN_005929e0` writes it into the upper
3×3 of the view matrix. **Row 3 is not written** in this mode (no translation is applied).
No code path that sets mode 0 was found (`FUN_005a1ef0` has no callers; the copy constructor
and nothing else writes +0x124). PROVEN (5a2d95–5a2ddc), unexercised.

### 4.2 Projection — `FUN_005a2df0`  PROVEN + bit-exact

```
5a2dfa: mov ecx,[eax+0x158] ; push                 ; far
5a2e04: mov eax,[edx+0x154] ; push                 ; near
5a2e11: fld  dword ptr [ecx + 0x150]               ; AspectRatio
5a2e17: fmul dword ptr [edx + 0x14c]               ; * FieldOfView
5a2e1d: push ecx ; fstp dword ptr [esp]            ; second argument
5a2e24: mov ecx,[eax+0x14c] ; push                 ; first argument = FieldOfView
5a2e2e: add ecx,0x19c ; call ->592240
```
`projection = FUN_00592240(FieldOfView, float(AspectRatio * FieldOfView), NearPlane, FarPlane)`
(§1.6): `M[0][0] = 1/tan(fov/2)`, `M[1][1] = 1/tan(aspect·fov/2)`.

Recorded `projTransform = [2.414213 0 0 0][0 3.296558 0 0][0 0 1.0002 1][0 0 -1.0002 0]`
is reproduced 16/16 float32-identically with FieldOfView = `float(0.25·π)`, AspectRatio =
0.75, Near = 1, Far = 5000 (§9): `2.414213 = 1/tan(π/8)`, `3.296558 = 1/tan(0.75·π/8)`,
`1.0002 = 5000/4999`, `m11/m00 = 1.365479`.

Where 0.75 comes from: the camera default is 1.0 and the only writers of +0x150 are the XML
reader, the copy constructor, `FUN_005a2310` called from `S404` setup `FUN_00533d60`
(`push 0x3f800000` = 1.0 at 534175, with fov `0x402ccccd` = 2.7 at 53415b) and from the
`Game::SceneView` method `FUN_005dd550`, which computes
```
5dd799: fld  dword ptr [ebp - 0x10]
5dd79c: fdiv dword ptr [ebp - 0x14]        ; [ebp-0x10] / [ebp-0x14]
5dd7d4..5dd7e5: push ; (scene +0x18 camera) ; call ->5a2310
```
on the scene's active camera every time it runs. `[ebp-0x14]` is filled first
(`FUN_005ee700`, or `FUN_0057c1e0` in the other branch) and `[ebp-0x10]` second
(`FUN_005ee740`). 0.75 = 600/800, so `[ebp-0x10]` is a height and `[ebp-0x14]` a width —
HYPOTHESIS for the names (the two getters were not read); OBSERVED for the value.
**The aspect therefore depends on the output/viewport size and overrides the XML value.**

---

## 5. Lights

`Noir3D::Light` (vtable 0x7b513c; base ctor `FUN_005b1b20`) adds to Node:

| offset | member | default | how known |
|---|---|---|---|
| +0x124, +0x13c | two sub-objects (`FUN_00553a90`, `FUN_00553a60`), NOT READ | | ctor 5b1b5f / 5b1b6d |
| +0x14c | **AmbientColor** RGBA float | (0.5, 0.5, 0.5, 0.5) | XML name; `push 0x3f000000`×4 at 5b1b78 |
| +0x15c | **DiffuseColor** RGBA | (1,1,1,1) | XML name; 5b1b9a |
| +0x16c | **SpecularColor** RGBA | (1,1,1,1) | XML name; 5b1bbc |
| +0x17c | bool; set 1 by `FUN_005b22e0`, 0 by `FUN_005b2300`; when set, vtable +0x1c builds the light↔model interaction list | NOT READ in ctor | `FUN_005b2320` |

Setters/getters: ambient `FUN_005b2160(r,g,b,a)` / `FUN_005b21b0`; diffuse `FUN_005b21e0` /
`FUN_005b2230`; specular `FUN_005b2260` / `FUN_005b22b0` (OBSERVED from the decompile).

`Noir3D::PointLight` (vtable 0x7b51b4, size 0x190, node type 4; ctors `FUN_005b23b0`,
`FUN_005b2410`) adds:

| offset | member | default | accessors |
|---|---|---|---|
| +0x180 | **Range** | 1000.0 (0x447a0000) | `FUN_005b28f0` set / `FUN_005b2910` get |
| +0x184 | **LinearAttenuation** | 1.0 | `FUN_005b2930` / `FUN_005b2950` |
| +0x188 | **SquaredAttenuation** | 0 | `FUN_005b2970` / `FUN_005b2990` |
| +0x18c | **ExponentialAttenuation** | 0 | `FUN_005b29b0` / `FUN_005b29d0` |

(names from the XML attribute strings in `FUN_005b2550`/`FUN_005b2720`; defaults from the
decompile's immediate stores — OBSERVED, the ctor listing was not quoted.)
`Noir3D::SpotLight` (type 5) adds three floats at +0x190/+0x194/+0x198 (default 0) — meaning
NOT READ. `Noir3D::DirectionalLight` NOT READ.

How they are read by the renderer (only what touches this subsystem):
- Light position for shading = translation row of the light node's **world** matrix
  (`FUN_0058f120` → +0x89, `FUN_00592740`) — §6.3. Recorded `lightPosition` (0, 1000, 0)
  equals the effect's `FUN_005a3920(0, 1000.0, 0)` on the light (532c2b–532c41), and
  (-86.0762, -106.17, -73.6575) in g45 equals the XML `<Position>` of "Omni01".
- Colours: `FUN_0058ccf0` copies `FUN_005b2230` (diffuse) and `FUN_005b22b0` (specular) into
  shader variables. Recorded `lightDiffuse`, `lightSpecular`.
- Recorded `lightInvRange` = 0.001 with XML `Range="1000"` (g45) and 0.0002 in f25/f5
  (Range 5000, set by the effect — call not read). The site computing `1/Range` and the use of
  the three attenuation members were NOT READ. OBSERVED only.

---

## 6. Scene (`Noir3D::Scene`, vtable 0x7b46cc)

Members used: +0x18 active camera (ref-counted handle; raw pointer at +0x1c, `FUN_0059cc40`),
+0x3c root node handle (`FUN_0059bbd0`), +0x50 an object updated first each frame, +0x58 /
+0x59 / +0x5a bool flags (`FUN_0059c100/c140/c180`), +0x64 an int (`FUN_0059c860`).

### 6.1 `FUN_0059baf0(cameraHandle)` — set active camera  PROVEN

Assigns the handle at `this+0x18` (`add ecx,0x18; call ->59cb70` at 59bb1a) and releases the
by-value argument. Nothing else.

### 6.2 `FUN_0059c660()` — update  PROVEN

```
59c66c: add ecx,0x50 ; call ->59cfc0 ; call ->62d910     ; update member +0x50 (NOT READ)
59c67b: lea ecx,[ebp-0x40] ; call ->591da0               ; I = identity
59c686: call ->59bbd0                                    ; root
59c68e: push &I ; call [root.vtable + 0x24]              ; root->updateWorld(identity)  (§3.4, recursive)
59c6a0: add ecx,0x18 ; call ->59cc20                     ; active camera set?
59c6b5: call ->53d810 ; call [camera.vtable + 0x38]      ; camera->FUN_005a28a0(): view, then projection
```
Order: all world matrices first, then the camera's view and projection. The view uses the
camera's local position member, so the order does not matter for it.

### 6.3 `FUN_0059c6d0()` — render  (call order PROVEN; callee internals belong to the renderer spec)

```
if [this+0x58]:  Renderer.FUN_005898f0(surface built by FUN_0059c1c0)      ; a full-screen overlay first
Renderer.FUN_00588940( FUN_005b02d0(FUN_0059c5e0(this)) )                  ; 8-byte value, NOT READ
Renderer.FUN_0058bbd0(activeCamera raw ptr)                                ; set camera
root.FUN_005a5980()                                                        ; submit
Renderer.FUN_00588ea0(this)                                                ; draw (per-light passes)
root.FUN_005a5a60()                                                        ; un-submit
Renderer.FUN_0058bbd0(NULL)
if [this+0x59]:  root.FUN_005a58f0()                                       ; calls vtable +0x2c post-order (debug draw)
```
- `FUN_0058bbd0(cam)`: stores `cam` at Renderer+0x14c; if non-null copies the camera's
  projection (`FUN_005a2430`) to Renderer+0x84 and its view (`FUN_005a2400`) to Renderer+0x44
  (58bbf8–58bc28). PROVEN.
- `FUN_005a5980` / `FUN_005a5a60` (decompile): skip the whole subtree if the node's enabled
  flag (+0x24) is 0; otherwise recurse into every child FIRST (container order), then for each
  element of the node's surface container call `Renderer.FUN_0058bab0(elem)` (resp.
  `FUN_0058bb40`). Traversal order = post-order. OBSERVED.
- `FUN_0059c7f0`: `root.FUN_005a5860()` — same traversal calling vtable +0x28. OBSERVED.

### 6.4 Composite matrices and "object-space" positions — renderer `FUN_0058ca50`  PROVEN + recording

Renderer members: +0x04 world, +0x44 view, +0x84 projection, +0x14c camera node, +0x154 light
node. Shader-variable block = `FUN_005688a0(this+0x184)`.

| variable offset | value (engine call) | = matrix product | recorded as |
|---|---|---|---|
| +0x94 | `proj.mul(view).mul(world)` (58ca5f–58ca91) | `W × (V × P)` | `transform` |
| +0xd4 | `proj.mul(view)` (58cab4–58cad1) | `V × P` | `projViewTransform` (name by elimination, HYPOTHESIS) |
| +0xe4 | proj | `P` | `projTransform` |
| +0xc4, +0xb4 | `view.mul(world)` (computed twice) | `W × V` | `viewWorldTransform` |
| +0xa4 | world | `W` | `worldTransform` |
| +0x114 | `camera.world.getTranslation()` (Vector3) | | (camera world position) |
| +0x124 | `world.transpose().transform(Vector4(camPos, 1.0))` (58cc0e–58cc3e) | `(camPos,1) × Wᵀ` | `osViewPosition` |
| +0x194 | same with the light node's world translation (58cc8f–58ccc2) | `(lightPos,1) × Wᵀ` | `osLightPosition` |

So "object space" is computed with the **transpose, not the inverse**:
`os.x = ((p.x*W[0][0] + p.y*W[0][1]) + p.z*W[0][2]) + 1.0*W[0][3]`, likewise y, z with rows 1, 2
and `os.w` with row 3 (`= p·translation + 1`). For a scaled world matrix the result is scale²
too large compared with a true inverse, and the world translation is not removed — that is
what the binary does. Recorded f25 draw #1: `osLightPosition = [0 -0.000004371139 -100 1]` from
`lightPosition = [0 1000 0 1]` and the scale-0.1 world matrix — 4/4 float32-identical (§9).

**Registers hold ROWS of the engine matrix**: register `cN+r` = `(M[r][0], M[r][1], M[r][2],
M[r][3])`. PROVEN by the asymmetric projection (§1.6 reads `M[2][3] = 1`, `M[3][2] = -q·near`;
recorded c6 = `[0 0 1.0002 1]`, c7 = `[0 0 -1.0002 0]`). `viewWorldTransform@c8` in the
Interaction shader occupies 3 registers = rows 0..2 of `W × V` (the 4th components are the
zeros of column 3). How the upload produces this (a `FUN_0064ba80` that transposes before
`SetVertexShaderConstantF` exists but its callers were not traced) is UNKNOWN — see §10.

---

## 7. Scene XML → members

`Node::deserialize` = vtable +0x14 `FUN_005a53a0` (PROVEN call order from the listing):
1. attribute `Name` → name;
2. child element `<Position X Y Z>` → +0x25 (`FUN_0060d000`);
3. `<Rotation X Y Z>` → +0x31;
4. `<Scale X Y Z>` → +0x3d;
5. attribute `Type`;
6. every child `<Node>`: read its `Name`/`Type`, create through a factory (`FUN_0060a390`),
   call the child's own vtable +0x14, link it (`FUN_005a3b40`) — children are appended in
   document order.

`FUN_0060d000(name, Vector3*)`: finds the child element, then for attributes `"X"`, `"Y"`,
`"Z"` in that order parses a float (`FUN_0056a2f0`, an iostream extraction) and stores it with
`fstp dword ptr [ebp]` (60d083). **No unit conversion and no reordering**: the XML numbers go
into the members verbatim. A missing attribute leaves the member unchanged (the `je` at
60d06b skips the store). Therefore:
- `<Rotation X= Y= Z=>` are **radians**, and by §3.3 `X` is the angle about Z, `Z` the angle
  about X. (All three shipped scenes have Rotation 0,0,0, so no recording exercises this.)
- Decimal→float32 rounding of the parser was not verified (HYPOTHESIS: correctly rounded).

`Camera::deserialize` = `FUN_005a2720`: base Node, then child `<Target>` → +0x128 (Vector3),
attributes `FieldOfView` → +0x14c, `AspectRatio` → +0x150, `NearPlane` → +0x154, `FarPlane` →
+0x158 (`FUN_005a2fe0`, float attribute). It writes the members directly: the view and
projection matrices are not rebuilt until `Scene::update` or a setter runs. FieldOfView is in
radians (`environment.xml`: `0.785398`). The deserializer does not write mode/up/roll.

`Light::deserialize` = `FUN_005b2070`: base Node, then children `<AmbientColor>`,
`<DiffuseColor>`, `<SpecularColor>` (attributes R, G, B, A via `FUN_0060d5b0`) → +0x14c /
+0x15c / +0x16c. `PointLight::deserialize` = `FUN_005b2720`: Light, then `<Position>` AGAIN
into +0x25 (the files contain a second `<Position>` element; same member), attributes `Range`
→ +0x180, `LinearAttenuation` → +0x184, `SquaredAttenuation` → +0x188,
`ExponentialAttenuation` → +0x18c. Which of two same-named `<Position>` children
`FUN_0060cde0` returns was not read (they are equal in the shipped file).

Shipped values: `environment.xml` — root "MaxScene" dummy (identity); "Hedra03" model scale
3.84934; "Omni01" pointLight at (-86.0762, -106.17, -73.6575), Range 1000, ambient
(0.1,0.1,0.1,1); "cam01" camera at (0,0,17), target (0,0,0), fov 0.785398, aspect 1, near 1,
far 5000. `squidy1.xml` — "Hedra01" identity. `Squidy2.xml` — "Hedra02" position
(0.2849, 0, -0.854701), scale 1.20317.

---

## 8. Precision notes for the implementer

- Every matrix element is produced by `fstp dword` — round to float32 on store.
- Inside a dot product the partial sums stay on the x87 stack. The probe matches the
  recordings best when every multiply and add is rounded to float32 (precision control = 24
  bits, as the GUIDE states): f5 is then identical in all compared values; with double
  intermediates 4 values differ. One value in f25's `transform` and one in the second light's
  `osLightPosition` still differ by 1–2 ulp under the 24-bit model — unexplained, §10.
- `sin`/`cos`/`tan` go through the CRT double routines (`fsin`/`fcos`/`fptan`), argument is a
  float32, result rounded to float32 when stored. `float(cos(float(π/2))) = -4.371139e-8`
  matters: it is visible in the recorded world matrix.

---

## 9. Probe output (2026-11-28, tree `clear` @ 55c4cdc + uncommitted work)

`node productions/wunderbar/work/re/specs/math-scene.probe.mjs` — "P24" rounds every
operation to float32, "P53" only on store. V is taken from the recorded particle draw (#3),
world/proj/light positions from the recording; the probe checks the algebra, not the effect's
inputs.

```
== f25
-- arithmetic model P24
EXACT  projTransform = persp(pi/4, 0.75*pi/4, 1, 5000)          [draw 3]: 16/16 float32-identical, max abs err 3.19e-9
EXACT  worldTransform = S x T x R, rot=(0,0,pi/2), scale 0.1    [draw 1]: 16/16 float32-identical, max abs err 4.90e-10
EXACT  viewWorldTransform rows 0..2 = view.mul(world)           [draw 1]: 12/12 float32-identical, max abs err 4.49e-11
APPROX transform = proj.mul(view).mul(world)                    [draw 1]: 15/16 float32-identical, max abs err 4.57e-8
EXACT  osLightPosition = (lightPosition,1) . transpose(world)   [draw 1]: 4/4 float32-identical, max abs err 2.90e-15
APPROX osLightPosition = (lightPosition,1) . transpose(world)   [draw 2]: 3/4 float32-identical, max abs err 7.68e-6
APPROX osViewPosition = (camPos,1) . transpose(world), camPos from V^-1 [draw 1]: 1/4 float32-identical, max abs err 1.44e-6
EXACT  view column 0 = normalize(cross((0,1,0), zaxis))         [draw 3]: 3/3 float32-identical, max abs err 1.66e-10
EXACT  view column 1 = normalize(cross(zaxis, xaxis))           [draw 3]: 3/3 float32-identical, max abs err 9.29e-11
       camera position implied by V: (45.1714, 45.1253, 66.0269)
-- arithmetic model P53
EXACT  projTransform … 16/16      EXACT  worldTransform … 16/16      EXACT  viewWorldTransform … 12/12
APPROX transform … 14/16          APPROX osLightPosition [draw 2] 3/4

== f5
-- arithmetic model P24
EXACT  projTransform = persp(pi/4, 0.75*pi/4, 1, 5000)          [draw 3]: 16/16 float32-identical, max abs err 3.19e-9
EXACT  worldTransform = S x T x R, rot=(0,0,pi/2), scale 0.1    [draw 1]: 16/16 float32-identical, max abs err 4.90e-10
EXACT  viewWorldTransform rows 0..2 = view.mul(world)           [draw 1]: 12/12 float32-identical, max abs err 4.32e-11
EXACT  transform = proj.mul(view).mul(world)                    [draw 1]: 16/16 float32-identical, max abs err 1.39e-8
EXACT  osLightPosition = (lightPosition,1) . transpose(world)   [draw 1]: 4/4 float32-identical, max abs err 2.90e-15
APPROX osLightPosition = (lightPosition,1) . transpose(world)   [draw 2]: 3/4 float32-identical, max abs err 7.68e-6
APPROX osViewPosition = (camPos,1) . transpose(world), camPos from V^-1 [draw 1]: 2/4 float32-identical, max abs err 1.43e-6
EXACT  view column 0 = normalize(cross((0,1,0), zaxis))         [draw 3]: 3/3 float32-identical, max abs err 3.52e-10
EXACT  view column 1 = normalize(cross(zaxis, xaxis))           [draw 3]: 3/3 float32-identical, max abs err 3.92e-10
       camera position implied by V: (45.1714, 25.4938, 66.0268)
-- arithmetic model P53
APPROX viewWorldTransform … 10/12   APPROX transform … 14/16 (max abs err 7.62e-6)

== g45 draw 3 (transform only; eye (0,0,200) -> target (0,0,0) is an ASSUMED input)
EXACT  transform = proj.mul(view)  (world = identity): 16/16 float32-identical, max abs err 1.81e-7
       lightInvRange recorded 0.00100000005 ; 1/Range(XML 1000) = 0.0010000000474974513
EXACT  osLightPosition = (lightPosition,1) . transpose(world)   [draw 1]: 4/4 float32-identical, max abs err 4.67e-7
       worldTransform row lengths 3.84934 3.84934 3.84934 (XML Scale 3.84934)
```
(P53 blocks abbreviated here; the tool prints them in full. f33 carries the same constants
as f25 and was not run separately.)

Reproduced: `projTransform` (all 16, incl. `m11/m00`), `worldTransform` (all 16), 
`viewWorldTransform` = W×V, `transform` = W×V×P (16/16 in f5, 15/16 in f25), `osLightPosition`
for light 1 (f25, f5) and for g45, the look-at axis construction, the g45 `transform` under an
assumed eye/target, g45 world-matrix row lengths = XML scale.

Not reproduced / not attempted: `osViewPosition` exactly (the camera position is only
recovered approximately from V — agreement is ~1e-6, i.e. consistent, not bit-exact); the
camera position and target themselves (effect inputs); the second light's position;
`lightInvRange` derivation; the g45 world rotation (effect inputs); the 1–2 ulp residuals.

---

## 10. UNKNOWN / NOT READ

1. **`T × R` order and `parentWorld × local` order are unconfirmed by any recording.** Both
   are read from the listing, both are unconventional, and every recorded node has either zero
   translation or zero rotation under an identity parent. Next probe: record a frame of an
   effect that uses `Squidy2.xml` ("Hedra02": position (0.2849, 0, -0.854701)) while it is
   rotated, and compare `worldTransform` row 3 with `position × R` vs `position`.
2. **Two-angle Euler composition** (`Rz × Ry × Rx`) is confirmed only for a single non-zero
   angle. The g45 `worldTransform` (three non-zero angles, scale 3.84934) would settle it once
   that effect's rotation inputs are known.
3. **1–2 ulp residuals** in f25 `transform` (1 of 16) and in `osLightPosition` of light 2
   (1 of 4, both recordings) under the 24-bit model. Candidates: the recorded draw-3 view is
   not bit-identical to the view used for draw 1; the light-2 `lightPosition` register is not
   the value used for the product; x87 precision differs in that path. Next probe: dump
   Renderer+0x04/+0x44/+0x84 and the two results from a debugger/hook at `FUN_0058ca50` exit.
4. **Shader-constant upload path**: registers = engine rows is established by the recording,
   but the code that uploads was not traced (`FUN_0058f440` → virtual calls `[+0x74]`/`[+0x88]`;
   `FUN_0064ba80` transposes then calls `SetVertexShaderConstantF`, callers unknown). Belongs
   to the renderer/shader spec.
5. `FUN_0053c800` (used as sqrt by Vector3 length) — target not read; supported only by the
   bit-exact normalize reproduction.
6. Matrix3 determinant accessor→row mapping (§2.2) — not confirmed from the listing; the
   function has no caller.
7. `FUN_005a28c0` axis-angle builder — exists, no callers, arithmetic not read from the listing.
8. `FUN_005ee700` / `FUN_005ee740` / `FUN_0057c1e0` (the two sizes whose ratio becomes the
   aspect) — not read; which is width and which is height is inferred from 0.75 = 600/800.
   Whether `FUN_005dd550` runs in the shipped (non-editor) demo path, or the recordings were
   made through the editor view, was not established here.
9. Light: the +0x17c flag default, members +0x124 / +0x13c, where `1/Range` is computed, how
   Linear/Squared/Exponential attenuation are consumed, SpotLight's three floats,
   DirectionalLight entirely.
10. Model (`FUN_005aeba0` bounds update after the world matrix), node containers +0xe8 / +0xf8 /
    +0x108, node type ids other than 2 / 4 / 5, the factory `FUN_0060a390`.
11. Scene: member +0x50 and its per-frame update `FUN_0062d910`; `FUN_00588940`'s argument;
    flags +0x58 / +0x59 / +0x5a (only their effect on the render sequence is read); +0x64.
12. Camera mode 0 (Euler) is read but never exercised; no writer of mode 0 was found.
13. XML float parsing rounding (`FUN_0056a2f0`), and which of two same-named child elements
    `FUN_0060cde0` returns.
14. GVector2, Vector4 arithmetic beyond dot/copy, colour arithmetic: not read.
15. `[0x7b1fd8]` (divisor of the constant at 0x8a6854) not read.
