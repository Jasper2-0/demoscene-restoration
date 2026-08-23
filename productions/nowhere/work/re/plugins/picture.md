# picture.srx — effect plugin spec

Source: `productions/nowhere/work/re/picture-srx-decomp.c`, `picture-srx-disasm.txt`, binary `originals/threestate/3s-nowhere/picture.srx` (image base 0x10000000).

## 1. Identity

- **GetName** @ 0x100017f0 returns `"picture"` (string @ 0x1000a36c).
- Help string: `"displays an picture on the screen"` (0x1000a374).
- **GetEffectInterface** @ 0x10001790: `operator_new(0xd7c)` → **object size 0xd7c**, ctor `FUN_10001000`.
- **FreeEffectInterface** @ 0x100017d0.
- Imports: Axiom (AxGetTimer, d3ddev, demo, material manager, cAxStr) + winmm only. **No Zeus.dll, no `Set` DSL.**

## 2. Constructor (FUN_10001000 @ 0x10001000)

Base ctor `FUN_10001820` @ 0x10001820 (base vtable 0x10008158): `SPEED` (float, +0x14, 1.0), `RUN` (bool, +0x18, 0), `LAYER` (int, +0x1c, 0).

Derived ctor: vtable = 0x10008118; name "picture"; **SPEED = 30.0**; also presets the 4 vertex `rhw` fields (+0xcf8/+0xd1c/+0xd40/+0xd64) = 1.0. Registered params (helps are in Dutch):

| name | type | member | default | help |
|---|---|---|---|---|
| `material` | 2 (string) | +0xcb4 | "" | "Material which contains the pict…" |
| `colora` | 0 (float) | +0xcb8 | 1.0 | "De kleur van de plaat alpha van 0…" |
| `colorr` | 0 (float) | +0xcbc | 1.0 | red 0..1 |
| `colorg` | 0 (float) | +0xcc0 | 1.0 | green 0..1 |
| `colorb` | 0 (float) | +0xcc4 | 1.0 | blue 0..1 |
| `zpos` | 0 (float) | +0xcc8 | 0x3f7fff58 ≈ 0.99999 | "De zpositie van de picture" |
| `tlx` | 0 (float) | +0xccc | 0.0 | top-left X (screen px) |
| `tly` | 0 (float) | +0xcd0 | 0.0 | top-left Y |
| `brx` | 0 (float) | +0xcd4 | 640.0 | bottom-right X |
| `bry` | 0 (float) | +0xcd8 | 480.0 | bottom-right Y |
| `tlu` | 0 (float) | +0xcdc | 0.0 | top-left U |
| `tlv` | 0 (float) | +0xce0 | 0.0 | top-left V |
| `bru` | 0 (float) | +0xce4 | 1.0 | bottom-right U |
| `brv` | 0 (float) | +0xce8 | 1.0 | bottom-right V |

Commands: `"reset"` ("Resets the effect"), `"load"` ("Load the zeusfile") — **both no-ops** (OnCommand slot 9 = FUN_10001770 only destroys its argument; no Zeus despite the help text).

Vertex buffer: 4 × 36-byte vertices at **+0xcec** (FVF 0x244 = XYZRHW|DIFFUSE|TEX2: x,y,z,rhw,diffuse,u1,v1,u2,v2). v0 @+0xcec, v1 @+0xd10, v2 @+0xd34, v3 @+0xd58.

## 3. Derived vtable @ 0x10008118

| slot | addr | role |
|---|---|---|
| 0 | 0x100014d0 | SetInstanceName (+0x20) |
| 1 | 0x10001520 | returns 1 |
| 2 | 0x10001b90 | RegisterParam |
| 3 | 0x10001c40 | RegisterCommand |
| 4 | 0x10001530 | Load |
| 5 | 0x10001550 | **Draw** |
| 6 | 0x10001d60 | SetParam(index, value) |
| 7 | 0x10001ce0 | SetParamByName |
| 8 | 0x10001740 | ExecuteCommand → vcalls slot 9 |
| 9 | 0x10001770 | OnCommand — **no-op** |
| 10 | 0x10001780 | nop |
| 11 | 0x10001de0 | framework helper |
| 12 | 0x10001450 | dtor |

(Base vtable @ 0x10008158: 0x10001e80, 0x10001520, 0x10001b90, 0x10001c40, 0x10001e90, 0x10001e90, 0x10001d60, 0x10001ce0, 0x10001ee0, 0x10001ea0, 0x10001780, 0x10001de0, 0x100019a0.)

## 4. Load (slot 4, FUN_10001530 @ 0x10001530)

loaded (+0x10) = 1; lastTimerMs (+0x28) = AxGetTimer(); phase (+0x2c) = 0.

## 5. OnCommand

No-op (`reset`/`load` registered but ignored).

## 6. Draw (slot 5, FUN_10001550 @ 0x10001550) — verified against asm

```
if (!RUN) return;
if (!loaded) vcall Load;
phase += (AxGetTimer() - lastTimerMs) * 0.001 * SPEED;   // 0.001 f32 @0x10008154 (phase is otherwise unused!)
lastTimerMs = AxGetTimer();

// diffuse, from asm 0x1000159f–0x10001600:
A = __ftol(colora * -255.0);   // f32 −255.0 @0x10008150
R = __ftol(colorr * -255.0);
G = __ftol(colorg * -255.0);
B = __ftol(colorb * +255.0);   // f32 +255.0 @0x1000814c
D = B - ((((A << 8) + R) << 8) + G) << 8;
  // arithmetically: D = (255*colora)<<24 | (255*colorr)<<16 | (255*colorg)<<8 | (255*colorb)
  // (negation trick; NO clamping — components outside 0..1 corrupt neighbouring channels)

// quad (screen-space, rhw = 1.0 from ctor):
v0 = { tlx, tly, zpos, 1, D, tlu, tlv }     // +0xcec
v1 = { brx, tly, zpos, 1, D, bru, tlv }     // +0xd10
v2 = { brx, bry, zpos, 1, D, bru, brv }     // +0xd34
v3 = { tlx, bry, zpos, 1, D, tlu, brv }     // +0xd58

if (material != "NONE")   // compare vs 0x1000a398; note default is "", which also != "NONE" ⇒ lookup runs
    demo->materialMgr(+0x10)->SetMaterial(GetMaterial(material));

d3ddev->DrawPrimitive(6 /*TRIANGLEFAN*/, 0x244, &v0, 4,
                      0x18 /*D3DDP_DONOTUPDATEEXTENTS|D3DDP_DONOTLIGHT*/);
```

- **No render states are touched.** Alpha (`colora`) only lands in the vertex diffuse; visible blending depends on whatever state the framework/previous effect left (backgr-style plugins enable blending themselves; picture does not).
- `u2`/`v2` of all four vertices are **never written** (not in ctor, not in Draw) — uninitialized heap bytes; harmless while texture stage 1 is off.
- phase/SPEED are maintained but never used for anything visible.

## 7. Zeus scene manipulation

None.

## 8. Script context

**No instance in the shipped script uses this plugin.** `script.txt` REGISTER lines map: credits*→credits, anim*→anim, 332→33, endpic→backgr; the per-effect .txt files register only backgr/zeusplay instances. The only "picture" occurrences in the data are a *texture* named `picture` in flower/flower2.txt (material `screen` for the 33/flower scenes — unrelated to this plugin). picture.srx ships in the demo directory but appears unused at runtime (auto-registration by plugin filename exists for other plugins as implicit instances, but no script line addresses a `picture` instance).

## 9. Uncertainties

- DrawPrimitive flags 0x18 decoded as D3DDP_DONOTUPDATEEXTENTS (0x08) | D3DDP_DONOTLIGHT (0x10) — standard DX7 values.
- Default zpos is the odd float 0x3f7fff58 (0.999990… — hand-typed "almost 1.0" so the quad sits at the far Z of the viewport range).
- Whether the engine auto-creates an instance named "picture" from the DLL name was not verified in demo-exe; irrelevant since no script line sets RUN for it.
