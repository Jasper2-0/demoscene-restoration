# credits.srx — "credits" (two swirl-mapped credit balls)

Script instances `creditsvic` (8.5s), `creditssrx` (21s), `creditsstv` (35s)
— all REGISTER the `credits` plugin and play credits.zeu (GeoSphere01 +
GeoSphere02, 751 verts each, + Rectangle01 'ringmat'). Addresses at image
base 0x10000000; .text raw == RVA. Sources: `credits-srx-decomp.c`,
`credits-srx-disasm.txt` (ForceDisasm export recovered Draw + deformer).

## 1. Identity

- `GetName` @ 0x10001060 → `"credits"` (0xc030).
- `GetEffectInterface` @ 0x10001000: `operator new(0xcd0)` → ctor
  FUN_10001090. **Object size 0xcd0.**
- `FreeEffectInterface` @ 0x10001040: vcall +0x30(1).

## 2. Ctor (FUN_10001090)

Base ctor FUN_10001a50 (standard layout; registers SPEED f32 def 1.0 @+0x14,
RUN bool @+0x18, LAYER int @+0x1c; param table +0x30, command table +0x800).
Derived:

- name "credits", description = SDK placeholder.
- **SPEED default 30.0** (`param_1[5] = 0x41f00000`) — phase in frames@30fps.

| param | type | offset | default |
|---|---|---|---|
| filename | 2 str | +0xcb4 | "" — "Filename of zeus file to use" |

Commands: `reset` ("Resets the effect"), `load` ("Load the zeusfile").
That's ALL — no tunables beyond the base three + filename.

## 3. Vtable — PTR_FUN_1000a130 (derived); base PTR_FUN_1000a1ec

| slot | addr | role |
|---|---|---|
| 0 +0x00 | 0x10001220 | assigns cAxStr arg into this+8, returns 1 (set-string stub) |
| 1 +0x04 | 0x10001270 | `return 1` |
| 2 +0x08 | 0x10001dc0 | RegisterParam |
| 3 +0x0c | 0x10001e70 | RegisterCommand |
| 4 +0x10 | 0x10001280 | **Load** (loaded=1, stamp AxGetTimer @+0x28, phase=0) |
| 5 +0x14 | 0x100012a0 | **Draw** |
| 6 +0x18 | 0x10001f90 | SetParam(idx) |
| 7 +0x1c | 0x10001f10 | SetParamByName |
| 8 +0x20 | 0x10001390 | ExecuteCommand(idx) → cmd name @ this+0x804+idx*0xc, vcall +0x24 |
| 9 +0x24 | 0x100013c0 | **OnCommand(cAxStr)** |
| 10 +0x28 | 0x10001550 | empty stub |
| 11 +0x2c | 0x10002010 | base |
| 12 +0x30 | 0x100011a0 | dtor (scalar-deleting) |

Zeus imports: 0xa008 cAxStr::cAxStr(char*), 0xa110 cScene::Get3dObject,
LoadZeu, cScene::GetCamera, cCamera::SetAsCurrent, cScene::Render; d3ddev.
CRT: __ftol @0x10002560 (truncating), _CIasin @0x10002590, _CIpow
@0x10002660.

## 4. Load (0x10001280)

Standard: loaded=1, +0x28 = AxGetTimer(), phase(+0x2c) = 0.

## 5. OnCommand (0x100013c0)

Only `"load"` (reset is registered but not handled):

1. `+0xcb8 = LoadZeu(filename)`.
2. Get3dObject("GeoSphere01") → +0xcbc; bucket0: verts→+0xcc0,
   vertCount→+0xcc4; snapshot every vertex's **uv1.u** (dword +0x1c, stride
   0x2c) into new array `+0xcc8`.
3. Same for "GeoSphere02" → snapshot array `+0xccc` (+0xcbc/+0xcc0/+0xcc4
   left pointing at sphere2 — they are per-frame scratch anyway).

NOTE: the two snapshot arrays turn out to be **dead** — see 6b.

## 6. Draw (0x100012a0)

```
if (!RUN) return;
if (!loaded) vcall Load;
t = AxGetTimer(); phase += (t − last)*0.001f*SPEED; last = AxGetTimer();
SetTextureStageState(0, ADDRESS(0xc), CLAMP(3));      // dev vtbl +0x94
SetTextureStageState(1, ADDRESS(0xc), CLAMP(3));
swirlSpheres();                                       // 0x10001560
GetCamera("camera01")->SetAsCurrent();
scene->Render(phase);
SetTextureStageState(0, ADDRESS(0xc), WRAP(1));       // restore
SetTextureStageState(1, ADDRESS(0xc), WRAP(1));
```
No render-state or material calls beyond ADDRESS clamp/wrap; materials come
from the .zeu buckets via the material manager during Render.

### 6a. swirlSpheres (0x10001560) — full x87 read from disasm

Constants (credits .rdata): 1/360 f32 @0xa1e0; 2.0 f32 @0xa1e4; 1/75 f32
@0xa1e8; π f64 @0xa1a8; 2π f32 @0xa1b4, f64 @0xa1b8; ±π/2 f64 @0xa1c8/0xa1c0;
1.0 f64 @0xa1d0; exponents f64 1.2000000476837158 @0xa1d8 (sphere1) and f64
1.5 @0xa170 (sphere2); 0.8 f32 @0xa1a0; 0.25 f64 @0xa198; 0.5 f32 @0xa190;
2.4 f32 @0xa188; 1.8 f32 @0xa18c; 1.2 f32 @0xa184; 0.1 f32 @0xa180; 1.0 f32
@0xa17c; 255 f32 @0xa178; 0.15000000596 f64 @0xa168; 0.0 f32 @0xa1b0.

Every asymmetric x87 instruction in the effect's own code, quoted with its
address so `tools/spec-check.mjs` can hold this file against the export (the
pre-fix version of this spec paraphrased the FPATAN and carried a shipped
bug; quotes are checkable, prose is not). CRT interiors (`__ftol`, `_CIasin`,
`_CIpow`, the exception raiser) are ledgered in `../x87-ledger.json`, not
here — they are not this effect's arithmetic.

```
100015b6  fsubr float [0xa1e4]   ; MEM - st0 = 2.0 - phase/75 (dead loop 1)
100016e5  fpatan                 ; atan2(st1, st0) = atan2(zs, xs) - sphere1 azimuth
100017cd  fsubr float [0xa188]   ; MEM - st0 = 2.4 - 1.8*r (sphere1 v denominator)
100017d5  fsubr float [0xa190]   ; MEM - st0 = 0.5 - (sin*r)/(2.4-1.8r) (sphere1 v)
100017e8  fsubr float [esp+0x20] ; MEM - st0 = ys - 1.2*r (sphere1 grey, pre-clamp)
100018ea  fpatan                 ; atan2(st1, st0) = atan2(zs, xs) - sphere2 azimuth
100019c8  fsubr float [0xa190]   ; MEM - st0 = 0.5 - sin*r (sphere2 v)
100019dd  fsubr double [0xa168]  ; MEM - st0 = 0.15000000596 - |0.1*ys| (sphere2 grey)
```

Structure — four loops in order:

1. sphere1 u-scroll: `u[i] = (2.0 − phase/75) + savedU1[i]` — **dead**,
   fully overwritten by loop 3.
2. sphere2 u-scroll: `u[i] = (phase/75 − 2.0) + savedU2[i]` — **dead**,
   fully overwritten by loop 4.
3. sphere1 swirl (writes uv1.u, uv1.v, diffuse of every GeoSphere01 vert).
   NB: its `scroll` term reads the stack slot last written by loop 2, so
   BOTH spheres effectively use `scroll = phase/75 − 2.0`.
4. sphere2 swirl, `scroll = phase/75 − 2.0` (recomputed identically).

Swirl per vertex (from the ORIGINAL vertex positions — positions are never
modified, this effect is UV+diffuse only):

```
xs = x/360; ys = y/360; zs = z/360
a  = FPATAN with TWO operands = atan2(zs, xs), range (-pi, pi]
     // CORRECTED 2026-08-24. This line previously read "NOT full atan2".
     // The disassembly at 0x100016df is `fld st0` / `fld [esp+0x1c]` /
     // `fpatan`, i.e. two values on the x87 stack, and FPATAN takes the
     // quadrant from both signs. It IS atan2, and it has to be: the branch
     // below wraps `a` into [0, 2pi) and reflects about pi, which is
     // unreachable if `a` can only be (-pi/2, pi/2).
     //
     // Porting it as Math.atan(zs/xs) collapses the sphere's back hemisphere
     // onto its front, forces cos(a') >= 0 for every vertex, and so pins every
     // u at or above scroll + 0.5. Under this effect's CLAMP addressing the
     // whole sphere then samples one edge column and the credit text vanishes.
r  = sqrt(xs² + zs²)
d  = 1 + 2·|xs|·pow(r, e)        // e = 1.2000000477 (sphere1), 1.5 (sphere2)
if (−π/2 < a < π/2)   a' = a / d
else {
  if (a > 2π)  a −= 2π;  if (a < 0)  a += 2π;     // f32 2π
  a' = (a − π)/d + π
}
u = asin(asin(0.8 · r · cos(a'))) · 0.25 + scroll + 0.5
sphere1: v = 0.5 − (sin(a')·r) / (2.4 − 1.8·r)
sphere2: v = 0.5 − sin(a')·r
sphere1: g = clamp(ys − 1.2·r, 0.1, 1.0)
sphere2: g = max(0.15000000596 − |0.1·ys|, 0)     // |·| of (ys·0.1)
diffuse = ftol(g·255) · 0x01010101                // grey in ARGB, incl. alpha
```

Interpretation: the ball is projected on the x/z plane, azimuth divided by a
radius/|x|-dependent factor (the swirl: center twists more than the rim,
argument wrapped so the seam sits at a = ±π/2), then a fisheye-ish
double-asin maps radius·cos to u; u scrolls with phase/75 (one texture
repeat per 75 frames = 2.5 s at SPEED 30). Sphere1 darkens toward the
bottom/rim (min grey 0.1); sphere2 is lit only in a narrow |y| band
(equator ring), fading to black.

## 7. Zeus scene use

- GeoSphere01/GeoSphere02: uv1 + diffuse rewritten per frame in bucket 0.
  Positions/normals untouched (no CalcNormals needed or called).
- camera01 SetAsCurrent + scene->Render(phase); Rectangle01 (ringmat) and
  any splines play straight from the .zeu.
- The credits text lives in the textures; the swirl+scroll makes it wrap
  around the balls.

## 8. Uncertainties / notes

- FPATAN gives atan(zs/xs) with quadrant handling of FPATAN itself
  (x87 FPATAN IS full two-argument atan2(zs,xs), range ±π — so `a` is
  genuine atan2; the else-branch wrap then maps the back hemisphere to
  (π/2..3π/2)/d centered on π).
- The `a > 2π` test before wrapping can only fire via the +2π branch order
  written literally; port the exact if-order (subtract first, then add).
- asin(asin(x)): CRT _CIasin twice — argument stays within domain because
  0.8·r·cos ≤ 0.8·r and r = |pos|/360 (balls are far smaller than 360
  units); no NaN in practice.
- ftol truncates toward zero. diffuse alpha = grey too (byte replicated 4×).
- Loops 1+2 and the snapshot arrays from OnCommand are dead code
  (overwritten every frame). The one live effect of the "saved u" design is
  none; safe to omit in a port, but keep for bit-exactness audits.
- `reset` command: no-op (not matched in OnCommand).
- Draw assumes load has run (no null check on +0xcb8); script PREDEMO does
  `execute load`.
