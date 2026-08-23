# kaleido.srx — effect plugin spec

Source: `productions/nowhere/work/re/kaleido-srx-decomp.c`, `kaleido-srx-disasm.txt`, binary `originals/threestate/3s-nowhere/kaleido.srx` (image base 0x10000000). Ghidra dropped most of the x87 math in Draw and the mesh builder; all formulas below were re-derived from the disassembly.

## 1. Identity

- **GetName** @ 0x100026a0 returns `"kaleido"` (string @ 0x1000b134).
- Help string: `"Here you type your description o..."` (0x1000b13c — the author never filled it in).
- **GetEffectInterface** @ 0x10002640: `operator_new(0xcc8)` → **object size 0xcc8**, ctor `FUN_10001000`.
- **FreeEffectInterface** @ 0x10002680.

## 2. Constructor (FUN_10001000 @ 0x10001000)

Base ctor `FUN_10001f70` @ 0x10001f70 (base vtable 0x1000920c) registers `SPEED` (float, +0x14, default 1.0), `RUN` (bool, +0x18, 0), `LAYER` (int, +0x1c, 0).

Derived ctor: vtable = 0x10009140; name "kaleido"; **SPEED = 30.0**; then:

| name | type | member | default | help |
|---|---|---|---|---|
| `material` | 2 (string) | +0xcb4 | `"NONE"` | "Material to use" |
| `vtlx` | 0 (float) | +0xcb8 | 0.0 | "Viewport top left x (default 0)" |
| `vtly` | 0 (float) | +0xcbc | 0.0 | "Viewport top left y (default 0)" |
| `vbrx` | 0 (float) | +0xcc0 | 640.0 | "Viewport top left x (default 640" (sic — bottom-right) |
| `vbry` | 0 (float) | +0xcc4 | 480.0 | "Viewport top left y (default 480" (sic) |

Commands: `"reset"` ("Resets the effect"), `"load"` ("Load the zeusfile") — **both are no-ops**: OnCommand (slot 9, FUN_10001b30 @ 0x10001b30) only destroys its string argument. No Zeus usage at all despite the help text.

## 3. Derived vtable @ 0x10009140

| slot | addr | role |
|---|---|---|
| 0 | 0x10001290 | SetInstanceName (+0x20) |
| 1 | 0x100012e0 | returns 1 |
| 2 | 0x100022e0 | RegisterParam |
| 3 | 0x10002390 | RegisterCommand |
| 4 | 0x100012f0 | Load |
| 5 | 0x10001310 | **Draw** |
| 6 | 0x100024b0 | SetParam(index, value) |
| 7 | 0x10002430 | SetParamByName |
| 8 | 0x10001b00 | ExecuteCommand → vcalls slot 9 |
| 9 | 0x10001b30 | OnCommand — **no-op** |
| 10 | 0x10001b40 | nop |
| 11 | 0x10002530 | framework helper |
| 12 | 0x10001210 | dtor |

(Base vtable @ 0x1000920c: 0x100025d0, 0x100012e0, 0x100022e0, 0x10002390, 0x100025e0, 0x100025e0, 0x100024b0, 0x10002430, 0x10002630, 0x100025f0, 0x10001b40, 0x10002530, 0x100020f0.)

## 4. Load (slot 4, FUN_100012f0 @ 0x100012f0)

loaded (+0x10) = 1; lastTimerMs (+0x28) = AxGetTimer(); phase (+0x2c) = 0.

## 5. OnCommand

No-op (see above).

## 6. Draw (slot 5, FUN_10001310 @ 0x10001310) — from asm

```
if (!RUN) return;
if (!loaded) vcall Load;
phase += (AxGetTimer() - lastTimerMs) * 0.001 * SPEED;    // 0.001 f32 @0x1000918c
lastTimerMs = AxGetTimer();

if (material != "NONE") {                                  // every frame
    id = demo->materialMgr(+0x10)->GetMaterial(material);
    demo->materialMgr->SetMaterial(id);
}
SetRenderState(22 CULLMODE, 1 = D3DCULL_NONE);
SetRenderState(14 ZWRITEENABLE, 0);

rot = phase * 0.02;                                        // f32 @0x10009188

// VIEW: identity except _43 = 100.0 (0x42c80000)  → camera looking at z=+100 plane
SetTransform(2 /*VIEW*/, view);

// PROJECTION: cMatrix::Clear, then
//   _11 = cos(60.0)/sin(60.0)      // f64 60.0 @0x10009180, RADIANS → ≈ 3.12460
//   _22 = _11 / (demo[0]/demo[1])  // = _11 * (W/H) ≈ 4.16613 at 4:3 — see below
//   _33 = 1.0, _34 = 1.0, _43 = 0
SetTransform(3 /*PROJECTION*/, proj);

// Viewport: writes the Axiom global  ?vp@@3PAU_D3DVIEWPORT7@@A  (import @0x10009020)
vp->dwX = (int)vtlx; vp->dwY = (int)vtly;
vp->dwWidth = (int)vbrx; vp->dwHeight = (int)vbry;         // br params used as w/h
vp->dvMinZ = 0.0; vp->dvMaxZ = 1.0;
// (no SetViewport call from the plugin; the framework applies vp)

// --- 6 fan draws ---
SetTransform(1 /*WORLD*/, Identity);            DrawFan();   // #1 opaque
Set(5, 1);                                       // ALPHABLENDENABLE on
SetRenderState(19 SRCBLEND, 2 = D3DBLEND_ONE);
SetRenderState(20 DESTBLEND, 2 = D3DBLEND_ONE);              // additive
W = I·RotX(0)·RotY(0)·RotZ(+rot);   SetTransform(1, W); DrawFan();   // #2
W = (I × M(θ))·RotY(0)·RotZ(−rot);  SetTransform(1, W); DrawFan();   // #3
W = (I × M(θ))·RotY(0)·RotZ(0);     SetTransform(1, W); DrawFan();   // #4
W = I·RotX(0)·RotY(0)·RotZ(2·rot);  SetTransform(1, W); DrawFan();   // #5
W = I·RotX(0)·RotY(0)·RotZ(−2·rot); SetTransform(1, W); DrawFan();   // #6  (rot × −2.0 f32 @0x10009174)

// restore
Set(5, 0);
SetRenderState(22 CULLMODE, 3 = D3DCULL_CCW);
SetRenderState(14 ZWRITEENABLE, 1);
vp = { (int)vtlx, (int)vtly, 639 (0x27f), 479 (0x1df), 0.0, 1.0 };
```

Notes:
- **`_22`'s aspect term, read instruction by instruction** (0x100014c3–0x10001593), because
  writing it backwards squashes the disc into an ellipse and nothing else in this plugin
  can produce that symptom:

  ```
  100014c3  fld  qword [0x10009180]   ; 60.0
  100014c9  fcos
  1000157a  fld  qword [0x10009180]
  10001580  fsin
  10001582  fdivp                     ; st0 = cos(60)/sin(60) = 3.124600
  10001584  fstp qword [esp+0x5c]     ; cot
  10001588  fild dword [eax]          ; demo+0  = HEIGHT = 480
  1000158a  fild dword [eax+4]        ; demo+4  = WIDTH  = 640
  1000158d  fdivp                     ; st0 = 480/640 = 0.75   (h/w)
  1000158f  fdivr qword [esp+0x5c]    ; st0 = MEM / st0 = cot/0.75 = cot*(4/3)
  10001593  fstp dword [esp+0x54]     ; _22 = 4.166133
  ```

  `FDIVR m64fp` is *reversed* divide — `st0 = mem / st0`, not `st0 / mem` — and `eax` is
  the cAxDemo object (`[0x10009030]` dereferenced twice; the same base is used at
  0x10001390 for `+0x10`, the material manager). So `_22 = _11·(W/H)`, and the two pixel
  scales come out equal at 320·cot: the disc is a **circle**, 1:1. Reading either the
  FDIVR or the demo-field order backwards gives `_11·(H/W)` and a disc 1.78× too wide.
- `M(θ)` (built inline at 0x10001806–0x1000184a and reused at 0x100018b4–0x100018e8) is `[1][1]=cosθ, [1][2]=sinθ, [2][1]=−sinθ, [2][2]=cosθ` on top of a fresh `cMatrix()`, with **θ = f64 @0x10009178 = 0.0** ⇒ M is the identity. So effectively: draws #3 = RotZ(−rot), #4 = identity (the base wedge drawn twice — brighter under additive blend).
- Matrix multiply helper `FUN_10001e40 @ 0x10001e40`: `out = A·B` (row-major 4×4, out[i][j] = Σk A[i][k]·B[k][j]).
- Zeus imports used only for matrix math: `cMatrix::Identity` 0x10009120, `Clear` 0x10009124, `RotateX/Y/Z` 0x10009128/2c/30, ctor 0x10009134.

## 7. The fan mesh — FUN_10001b50 @ 0x10001b50 (all from asm)

30 vertices, FVF **0x252** (pos3, normal3, diffuse, uv1, uv2 — 44 bytes). Every vertex initialized: pos=(0,0,0), normal=(0,0,**−1**), diffuse=0xFFFFFFFF, u1=v1=u2=v2=0.5. Only x, y, u1, v1 are then overwritten; z stays 0, uv2 stays (0.5,0.5).

Let `t = phase`:

```
p  = 0.5 * t                                    // f32 0.5 @0x10009208
U  = 200*cos(p*2π/256) + 130*sin(p*2π/260) + 128*cos(p*2π/456)
V  = 130*cos(p*2π/660) + 128*sin(p*2π/456) + 200*sin(p*2π/456)
   = 130*cos(p*2π/660) + 328*sin(p*2π/456)      // sin(p*2π/456) genuinely used twice (author slip, kept)
uu = U * (2π/652);   s = sin(uu);  c = cos(uu)
R  = (V * 0.1) * (2π/656)                       // mesh rotation angle
```

Constant pool (all f64 unless noted): 2π/256=0.024543671875 @0x100091f8, 200.0 @0x100091f0, 2π/260=0.0241660769 @0x100091e8, 130.0 @0x100091e0, 2π/456=0.0137789035 @0x10009200, 128.0 @0x100091d8, 2π/660=0.0095199697 @0x100091d0, 2π/652=0.0096367791 @0x100091c0, 2π/656=0.0095780264 @0x10009198, 0.1 f32 @0x100091c8, 0.25 @0x100091a8, −0.25 @0x100091b8, 0.5 @0x100091b0, 100.0 @0x100091a0, 2π/10=0.6283185307 @0x10009190, start angle 0.0 @0x10009178.

**Geometry**: 10 triangles (i = 0..9), vertices written in order [rim(i), rim(i+1), center]:

```
rim(k):  θk = k*(2π/10) + 0.0
         x = −100*cos(θk + R),  y = 100*sin(θk + R),  z = 0
center:  (0, 0, 0)
```

(asm computes x = py·sinR − px·cosR, y = px·sinR + py·cosR with px=100cosθk, py=100sinθk, seeded from θ0=0.0 — algebraically the closed form above.)

**UVs** (same for all 10 triangles; three points 90° apart on a circle of radius 0.25·√2 around (0.5,0.5), rotating with uu):

```
rim(i)   → u1 = 0.5 + 0.25*(c − s),   v1 = 0.5 − 0.25*(s + c)
rim(i+1) → u1 = 0.5 − 0.25*(s + c),   v1 = 0.5 + 0.25*(s − c)
center   → u1 = 0.5 + 0.25*(s − c),   v1 = 0.5 + 0.25*(s + c)
```

Sanity check: vertex counter must be 30, else `AxError("t: %d")` (0x1000b16c).

Draw call: `DrawIndexedPrimitive(4 /*TRIANGLELIST*/, 0x252, verts, 30, indices=[0,1,...,29], 30, 0)` (dev vtable +0x68).

## 8. Zeus scene manipulation

None. (Zeus.dll is only imported for cMatrix.)

## 9. Script context

`stv/kaleido/kaleido.txt`: texture kaleido.jpg → material `kaleidomat`; registers `kaleidoback` (backgr, kaleidooverlay.jpg + pcx alpha, layer 1). Script: PREDEMO `kaleido material kaleidomat`; RUN true @59.2 s, false @72.8 s.

## 10. Uncertainties

- The plugin never calls `IDirect3DDevice7::SetViewport`; it only rewrites the Axiom-exported `vp` D3DVIEWPORT7 struct. Assumed the framework applies `vp` per frame/draw (consistent with it restoring 639×479 afterwards). Restore uses 639×479, not vtlx/vtly-relative sizes — as written.
- `cos(60.0)/sin(60.0)` is computed with 60.0 in **radians** (≈3.12460); almost certainly a degrees/radians slip in the original, but the shipped visual results from the literal value.
- cMatrix::RotateX/Y/Z semantics (in-place multiply order) come from Zeus RE; not re-verified here.
- Draw #4's world matrix is exactly identity at θ=0.0 — i.e. the base wedge is drawn twice. Certain from the asm; noted because it looks unintentional but affects brightness.
