# fire.srx — effect plugin RE notes

Binary: `originals/threestate/3s-nowhere/fire.srx` (image base 0x10000000).
Decomp: `productions/nowhere/work/re/fire-srx-decomp.c`, disasm: `fire-srx-disasm.txt`.
Script: layer 2, runs 141.4–169.2s, sets `stevieparm=24`, `stevieadd=5`. Material `firemat` = fire.jpg, **additive**.

## 1. Identity
- GetName (export ord 3, 0x100023a0) returns **"fire"** (DAT_1000b12c).
- GetEffectInterface @ 0x10002340: `operator_new(0xce4)` → **object size 3300 (0xce4)**, then derived ctor FUN_10001000.

## 2. Constructor (FUN_10001000 @ 0x10001000, base ctor FUN_10001c70 @ 0x10001c70)
Base ctor registers (via RegisterParam FUN_10001fe0):
| name | type | member | default |
|---|---|---|---|
| SPEED | 0 float | +0x14 | 1.0 (base) → **overridden to 30.0 (0x41f00000) by derived ctor** |
| RUN | 3 bool | +0x18 | 0 |
| LAYER | 1 int | +0x1c | 0 |

Derived ctor: vtable = PTR 0x10009130; name "fire"; description "Here you type your description of your effect"; then registers:
| name | type | member | default | help |
|---|---|---|---|---|
| filename | 2 string | +0xcb4 (cAxStr) | "" | "Filename of zeus file to use" |
| objectsize | 0 float | +0xcd8 | **10.0** | "size of the object" |
| stevieparm | 0 float | +0xcdc | **30.0** | "iets met de kleur standaar op 32 hoe groter hoe donkerder ofzo" |
| stevieadd | 0 float | +0xce0 | **4.0** | "iets met adden (standaard 7)" |

Commands (RegisterCommand FUN_10002090): **"reset"** ("Resets the effect"), **"load"** ("Load the zeusfile").

Other base-ctor state: +0x10 startedFlag=0, +0x20 paramCount, +0x24 cmdCount; param table at +0x30 (stride 0x14 ×100), command table at +0x800 (stride 0xc ×100).

## 3. Derived vtable @ 0x10009130 (base @ 0x1000918c)
| slot | addr | meaning |
|---|---|---|
| 0 (+0x00) | 0x10001250 | sets cAxStr member +0x08 (returns 1) |
| 1 (+0x04) | 0x100012a0 | returns 1 |
| 2 (+0x08) | 0x10001fe0 | RegisterParam |
| 3 (+0x0c) | 0x10002090 | RegisterCommand |
| 4 (+0x10) | 0x100012b0 | **Load/Start** |
| 5 (+0x14) | 0x100012d0 | **Draw** |
| 6 (+0x18) | 0x100021b0 | SetParamByIndex |
| 7 (+0x1c) | 0x10002130 | SetParam(name,val) |
| 8 (+0x20) | 0x10001360 | ExecuteCommand → vcall +0x24 |
| 9 (+0x24) | 0x10001390 | **OnCommand** |
| 10 (+0x28) | 0x10001420 | nop |
| 11 (+0x2c) | 0x10002230 | thunk → `jmp [0x1000910c]` = **WINMM timeGetTime** |
| 12 (+0x30) | 0x100011d0 | scalar deleting dtor |

## 4. Load (slot 4, FUN_100012b0)
`+0x10 = 1; +0x28 = AxGetTimer(); phase(+0x2c) = 0.` Nothing else.

## 5. OnCommand (FUN_10001390)
Only handles **"load"**: `scene(+0xcb8) = LoadZeu(filename(+0xcb4))`, then setup FUN_10001430.
"reset" is registered but has **no handler** (falls through, no-op).

### Setup FUN_10001430
- `obj(+0xccc) = scene->Get3dObject("Box01")`; AxError "Please name the minimal object 'Box01'..." if null.
- Caches: `+0xcc4 = (u16)obj[0xca]` (vertex count, 26 for fire.zeu Box01), `+0xcc8 = (u16)obj[0xcc]` (face count) — NB read from the **object**, not the bucket; `+0xcbc = bucket0->verts` (obj+0xc4[0]+0), `+0xcc0 = bucket0->indices` (obj+0xc4[0]+8).
- `obj->flags(+0xc0) |= 2` → **Box01 hidden** from scene render; plugin draws it manually.
- Allocates `+0xcd0 = new byte[27000]` (zeroed) and `+0xcd4 = new byte[900]` (zeroed); `srand(AxGetTimer())`; then 900× MSVC `rand()`: `buf27000[i] = ((rand()&0xff) < 0x80) ? 0 : 0xff`.
  **DEAD CODE**: these two buffers (a classic 30×30×30 fire automaton seed) are never referenced by Draw or anything else — leftover from an abandoned fire implementation. rand() is only used here (900 calls at load time, seeded from timer → non-deterministic but irrelevant to visuals).

## 6. Draw (slot 5, FUN_100012d0 → FUN_10001b30 → FUN_10001560)
```
if (!RUN) return;
if (!started) vcall Load;                    // slot 4
phase += (AxGetTimer()-lastMs) * 0.001f * SPEED;   // 0.001f @ 0x10009164
lastMs = AxGetTimer();
scene->GetCamera("camera01")->SetAsCurrent();
scene->Render(phase);                        // Box01 hidden, renders rest/camera
RenderFire();                                // FUN_10001b30
```

### RenderFire (FUN_10001b30) — x87 verified from disasm 0x10001b30–0x10001c6d
Setup:
- `d3ddev->SetTransform(D3DTRANSFORMSTATE_WORLD=1, obj->worldMatrix(+0x54))`
- `matmgr->SetMaterial(bucket0->materialId (obj+0xc4[0]+0x18))` → firemat (additive blend)
- `i = (int)objectsize` (__ftol trunc; half-size of each cube)
- `tp = phase * (1/30.0f)` (0.0333333f, raw 0x3d088889 @ 0x10009188) — phase is in frames@30fps, so tp = seconds×(SPEED/30)

Loop `for (t = 0.0f; t < 1.371f; t += 0.0015f)` (consts @ 0x10009168 / 0x1000916c; 914 iterations):
```
a  = t + tp
s1 = sin( sin(a) + 2*cos(a) ) + 1.5          // 1.5 is f64 @ 0x10009180
R  = s1 * sqrt(1.87f - t*t)                  // 1.87f @ 0x1000917c
x  =  75.0f * R * sin(100.0f * t)            // 75.0f @ 0x10009170, 100.0f @ 0x10009178
y  = 150.0f * R * cos(100.0f * t)            // = 2*R*cos(100t) * 75
z  = 150.0f * t                              // = 2*t * 75
c  = clamp( (int)(255.0f - (2*R*cos(100*t) + stevieadd) * stevieparm), 0, 255 )
     // 255.0f @ 0x10009174; lower clamp to 0 present (JGE)
color = c * 0x01010101                       // grey ARGB (alpha=c too)
DrawCube(i, x, y, z, color)                  // FUN_10001560
```

### DrawCube (FUN_10001560)
Rewrites Box01's 26 bucket vertices **in place** (FVF 0x252, stride 0x2c; only pos +0x00..+0x08 and diffuse +0x18 are written — normals/UVs keep .zeu content). Each vertex is set to a corner of the axis-aligned cube `[x−i,x+i]×[y−i,y+i]×[z−i,z+i]`:
- (+,+,+): verts 0,14,18,19 · (+,+,−): 4,20 · (+,−,+): 3,9 · (+,−,−): 5,8,13,15 · (−,+,+): 1,17,23,24 · (−,+,−): 7,16,21 · (−,−,+): 2,10,11 · (−,−,−): 6,12,25,26-index-order per offsets in decomp lines 322–432 (offsets 0x00,0x2c,…,0x44c).
Then per call: `d3ddev->DrawIndexedPrimitive(TRIANGLELIST=4, 0x252, verts(+0xcbc), vertCount(+0xcc4)=26, indices(+0xcc0), faceCount(+0xcc8)*3, 0)` → **914 draw calls per frame**, each a 26-vert box mesh at a point of a spiral curve.

No explicit render-state changes — blending comes entirely from the material (`firemat` additive) via SetMaterial.

## 7. Zeus manipulation summary
- Get3dObject("Box01"); flags |= 2 (hidden); bucket0 verts/indices/materialId used directly; vertex+diffuse rewritten in place per particle; world matrix of Box01 used as WORLD transform.
- camera01 SetAsCurrent every frame; scene->Render(phase).

## 8. Uncertainties
- +0xcc4/+0xcc8 vert/face counts are read from c3dObject+0xca/+0xcc (u16), not from the bucket (+4/+0xc as in established layout). For single-bucket Box01 they agree; noted in case the c3dObject layout note needs amending.
- Vertex-corner ordering above is derived from write offsets; exact mapping only matters if the .zeu box's normals/UVs per corner matter (they are untouched originals).
- Slot 0's semantic (writes cAxStr at +0x08) is unknown (likely SetOwner/group name). Harmless.
- __ftol uses default FPU rounding in these builds (round-to-nearest via CRT __ftol truncates: it sets truncation mode) — `i = trunc(objectsize)`, `c = trunc(colorf)`.


## 9. KNOWN DEVIATION and an uninitialised parameter (2026-08-23)

**`objectsize` has no initialiser.** The ctor's disassembly does
`LEA EBP,[ESI + 0xcd8]` to register the parameter and then never writes that
dword; only `+0xcdc` (stevieparm = 30.0) and `+0xce0` (stevieadd = 4.0) get
defaults. The shipped script sets stevieparm and stevieadd for `fire` but
never objectsize. So the half-size of every cube is whatever
`operator_new(0xce4)` handed back — uninitialised heap.

That value cannot be recovered by reading, and it cannot be recovered from the
capture either. Fitting it against the reference frame at show 155.3 s gives a
flat SSIM curve — 5:0.416, 10:0.523, 15:0.532, 20:0.516, 25:0.512, 30:0.504,
40:0.486 — a shallow bump with no real peak, which says the cube size is NOT
what makes the port differ from the capture. Taking the 15 would be exactly
the kind of convincing-looking empirical fit METHOD.md warns about. The port
keeps 10 as an explicitly marked placeholder.

**The scene still does not match the capture.** An SSIM scan of the port's
frame against reference frames from 143 s to 167 s is flat at 0.47-0.54 with
no peak, so it is not a phase offset either. All the curve constants were
re-read from .rdata and are exactly as documented above (including that
`sqrt(1.87 - t*t)` genuinely goes negative for the last two of the 914
iterations, so the original produces two NaN cubes as well).

What would settle it: running the original under the Wine oracle and reading
back both the objectsize dword and the actual draw stream. Until then fire is
a KNOWN DEVIATION — right curve family, right colours, right camera, wrong
cube field density.
