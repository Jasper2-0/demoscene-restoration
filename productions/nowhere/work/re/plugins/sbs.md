# sbs.srx — full-screen two-stage UV-wobble plugin (intro/outro)

Read 2026-08-22/23 from `re/sbs-srx-decomp.c` + `re/sbs-srx-disasm.txt` +
raw ndisasm of 0x10001230–0x100014d0 (Ghidra export gap; bytes from
`originals/threestate/3s-nowhere/sbs.srx`, base 0x10000000).
Script: `PREDEMO sbs material sbsmat`; run true @0, false @45400 (it keeps
drawing under the credits scenes until 45.4 s), true again @196200 until
`core exit` @206400. Layer stays default 0; SPEED never overridden (30).

## 1. GetName / object

- `GetName` @ 0x10001e50 copies `"sbs"` (0x1000a0a0).
- `GetEffectInterface` @ 0x10001df0: `new(0xcbc)` → ctor FUN_10001000.
  **Object size 0xcbc.**
- Description is the SDK placeholder ("Here you type your description o…").

### Object layout (derived part)

| offset | member |
|---|---|
| +0x00 | vtable → 0x10008118 (base 0x100081b8) |
| +0x04/0x08/0x0c | name / instance / help cAxStr |
| +0x10 loaded, +0x14 SPEED, +0x18 RUN, +0x1c LAYER, +0x20/24 counts, +0x28 lastTimerMs, +0x2c phase |
| +0x30 / +0x800 | param / command tables (base) |
| +0xcb4 | cAxStr material (default `"NONE"`, 0x1000a098) |
| +0xcb8 | ptr → UV grid, `new(0x3200)` = 40×20 nodes × 16 B {f32 u1,v1,u2,v2} |

The grid is allocated in **vtable slot 0 (SetInstanceName, 0x100011a0)**:
it assigns the instance name to +0x08 AND does the `new(0x3200)` → +0xcb8
(disasm 0x100011ce–0x100011df). The engine calls slot 0 at REGISTER time.
The dtor (0x10001140) frees the cAxStr but **never deletes the grid** —
a one-shot leak, freed by process exit.

## 2. Ctor (FUN_10001000) — params, defaults, commands

Base ctor FUN_10001710 registers SPEED/RUN/LAYER; derived ctor sets
**SPEED default = 30.0** and registers one param + two commands:

| idx | name | type | offset | default |
|---|---|---|---|---|
| 0 | SPEED | 0 f32 | +0x14 | 30.0 |
| 1 | RUN | 3 bool | +0x18 | 0 |
| 2 | LAYER | 1 int | +0x1c | 0 |
| 3 | material | 2 str | +0xcb4 | `"NONE"` ("Material that is put on the plas[ma?]") |

Commands: 0 = `reset`, 1 = `load` ("Load the zeusfile" — copy-paste
leftover). **Both are no-ops**: OnCommand (slot 9, 0x100014b0) is
3 instructions — it destructs the name argument and returns. The script's
lack of `sbs execute load` is therefore harmless; loading is lazy in Draw.

## 3. Vtable @ 0x10008118

| slot | off | addr | role |
|---|---|---|---|
| 0 | +0x00 | 0x100011a0 | SetInstanceName + **grid alloc** (see §1) |
| 1 | +0x04 | 0x10001d80 | base helper |
| 2 | +0x08 | 0x10001a80 | RegisterParam |
| 3 | +0x0c | 0x10001b30 | RegisterCommand |
| 4 | +0x10 | 0x10001210 | **Load** |
| 5 | +0x14 | 0x10001230 | **Draw** |
| 6 | +0x18 | 0x10001c50 | SetParam(idx) |
| 7 | +0x1c | 0x10001bd0 | SetParamByName |
| 8 | +0x20 | 0x10001480 | ExecuteCommand → vcall slot 9 |
| 9 | +0x24 | 0x100014b0 | **OnCommand — NO-OP** (destroys arg, returns) |
| 10 | +0x28 | 0x100014c0 | `ret 0x10` stub |
| 11 | +0x2c | 0x10001cd0 | base helper |
| 12 | +0x30 | 0x10001120 | dtor (grid NOT freed) |

## 4. Load (slot 4, 0x10001210)

`loaded=1; lastTimerMs=AxGetTimer(); phase=0.` Lazy-called by Draw's first
RUN frame (phase restarts at show-time 0 and again is NOT reset at 196.2 s —
the effect object stays loaded, so the outro resumes from accumulated
wall-clock phase).

## 5. Draw (slot 5, 0x10001230) — fully recovered from raw disasm

```
if (!RUN) return;
if (!loaded) vcall Load;
if (material != "NONE")                         // cAxStr::op==(char*), 0x1000a098
    matmgr.SetMaterial(matmgr.GetMaterial(material));   // demo+0x10, EVERY frame

phase += (AxGetTimer()-lastTimer) * 0.001f * SPEED;     // 0.001f @ 0x100081b4
lastTimer = AxGetTimer();

// UV grid: 20 rows (iy) x 40 cols (ix), node = grid[iy*40+ix] = {u1,v1,u2,v2}
// ubase starts 0.0 each row, += 0.025f per column; vbase starts 0.0, += 0.05f per row
u1 = 0.025*ix + 0.0125f * sin(0.05f*phase + 0.52*ix + 0.423*iy)
v1 = 0.05*iy  + 0.025f  * cos(0.05f*phase + 0.22*ix + 0.821*iy)
u2 = 0.025*ix - 0.0125f * cos(0.025f*phase + 0.12*ix + 0.907*iy)
v2 = 0.05*iy  - 0.025f  * sin(0.0416666679f*phase + 0.72*ix + 0.642*iy)

*vp = {x=0, y=15, w=500, h=420, minZ=0, maxZ=1.0};      // DEAD STORE, see §6
DrawGrid(grid, z=0.999f, cols=40, rows=20, 0.f, 0.f, 640.f, 480.f);  // 0x100014d0
```

Constant provenance (sbs.srx .rdata): f32 0x100081b4=0.001,
0x100081b0=0.0 (both uv-base starts), 0x1000816c=**0.025** (column step
AND v-amplitude), 0x1000814c=0.05 (row step), 0x10008178=0.0125 (u amp),
0x10008188=0.05 (phase coeff, stage-0 u AND v), 0x10008168=0.025 (phase
coeff u2), 0x10008158=0.0416666679≈1/24 (phase coeff v2); f64
0x10008180=0.52, 0x10008170=0.22, 0x10008160=0.12, 0x10008150=0.72 (ix
coeffs), 0x100081a8=0.423, 0x100081a0=0.821, 0x10008198=0.907,
0x10008190=0.642 (iy coeffs). Angles in radians, x87 fsin/fcos.
With SPEED=30 the phase rates are 1.5 rad/s (stage 0), 0.75 rad/s (u2),
1.25 rad/s (v2).

### DrawGrid helper (FUN_100014d0, cdecl)

For i in 0..rows-2 (19), j in 0..cols-2 (39): one 4-vertex TRIANGLEFAN
(FVF 0x244 = XYZRHW|DIFFUSE|TEX2, 36 B verts, flags 0x18) per cell —
**741 DrawPrimitive calls per frame**:

- screen: x_j = 0 + j·(640/39) ≈ 16.410·j, y_i = i·(480/19) ≈ 25.263·i
  (spans the full 640×480; divisors are cols-1/rows-1)
- v0=(x_j,y_i)+node(i,j), v1=(x_{j+1},y_i)+node(i,j+1),
  v2=(x_{j+1},y_{i+1})+node(i+1,j+1), v3=(x_j,y_{i+1})+node(i+1,j)
- each vertex: z=0.999f (0x3f7fbe77), rhw=1.0, diffuse=0xffffffff,
  uv1=node.{u1,v1} (stage 0), uv2=node.{u2,v2} (stage 1).

Net visual: the 256×256 `sbs1.jpg` (stage 0) stretched over the screen and
modulated by the 640×480 `sbs2.jpg` (stage 1, sbsmat's `envmodulate` →
COLOROP MODULATE per Axiom material system), both layers rippling
independently — amplitudes ±0.0125 u / ±0.025 v texture widths. UV bases
span 0..0.975 (u) / 0..0.95 (v), so the right 2.5% / bottom 5% of each
texture never shows (plus wobble). Note `cAxTexture::Update` point-stretches
the source into the (pow2-rounded) surface, so UV 0..1 = full image
regardless of the pow2 patch.

Render state: sbs sets NOTHING itself — sbsmat is non-additive
(zwrite on, blend off) with two stages modulated; z=0.999 fills the depth
buffer near the far plane under default ZFUNC LESSEQUAL.

## 6. The `vp` dead store

Draw fills the Axiom-exported global `?vp@@3PAU_D3DVIEWPORT7@@A`
(a pointer to a heap D3DVIEWPORT7, initialized {0,0,640,480,0,1} in
cAxDemo init @ ~0x10002acb) with **{0, 15, 500, 420, 0, 1.0}**. Axiom
itself never reads `vp` after init (byte-scan: all 6 references are the
init writes) and sbs never calls SetViewport → no runtime effect in sbs.
CAVEAT for other readers: **kaleido.srx also imports `vp`** — if kaleido
applies it via SetViewport, it would pick up sbs's 500×420@(0,15) values
(sbs draws frames 0–45.4 s, kaleido starts 59.2 s). Check when reading
kaleido.

## 7. Uncertainties / quirks

- The `vp` write is dead in sbs but possibly live via kaleido (§6).
- `sbs.txt` also defines material `mat` (sbs1 only, single stage) — never
  referenced by the script; dead asset.
- GetMaterial-by-name runs every frame (rotate-xor hash lookup) — cost
  only, no behavioral impact.
- The grid memory is uninitialized until the first Draw; all 800 nodes are
  fully written before DrawGrid reads them, so no garbage ever renders.
- Outro phase continuity: phase accumulates only while RUN (Draw skips the
  timer update when not running BUT lastTimer is also not updated) → on
  re-enable at 196.2 s the first frame adds the ENTIRE 150.8 s gap ×
  0.001 × 30 to phase in one step (Δms from the stale +0x28 stamp). The
  wobble pattern jumps to what it would have been had it run continuously —
  effectively continuous, no reset. Preserve in a port.
- Base vtable slots 1/10/11 unread (registration/introspection helpers).
