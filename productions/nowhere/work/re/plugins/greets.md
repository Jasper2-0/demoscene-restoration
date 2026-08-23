# greets.srx — "greets" (helix greetings ribbon)

Script instance `greets` (114.05–128.1s, layer 1 over `greetsback`/backgr),
plays greetings/greets.zeu ("Spring01" 1706 verts / 732 tris in the file —
but the plugin throws that mesh away and rebuilds it, see below). Script
uses ALL param defaults. Addresses at image base 0x10000000; .text raw ==
RVA. Sources: `greets-srx-decomp.c`, `greets-srx-disasm.txt` (ForceDisasm
export covers Draw + builders).

## 1. Identity

- `GetName` @ 0x10001fc0 → `"greets"` (0xc148).
- `GetEffectInterface` @ 0x10001f60: `operator new(0xcd8)` → ctor
  FUN_10001000. **Object size 0xcd8.**
- `FreeEffectInterface` @ 0x10001fa0: vcall +0x30(1).

## 2. Ctor (FUN_10001000)

Base ctor FUN_10001880 (standard: name/help cAxStr, SPEED 1.0 @+0x14, RUN
@+0x18, LAYER @+0x1c, param table 100×0x14 @+0x30, command table 100×0xc
@+0x800; registers SPEED/RUN/LAYER). Derived:

- name "greets", description = SDK placeholder.
- **SPEED default 30.0** (`param_1[5] = 0x41f00000`).

| param | type | offset | default | help (Dutch) |
|---|---|---|---|---|
| filename | 2 str | +0xcb4 | "" | Filename of zeus file to use |
| straal | 0 flt | +0xcbc | 60.0 | Straal enzo (radius) |
| hoogte | 0 flt | +0xcc0 | 20.0 | hoogte van segmentje, lintje voor lars |
| hoogte2 | 0 flt | +0xcc4 | 250.0 | hoogte2 dus hoogte van het geheel |
| designmul | 0 flt | +0xcc8 | 1.2 | hoe hoger hoe meer wit en zwart het hele zaakje wordt |

Commands: `reset` ("Resets the effect"), `load` ("Load the zeusfile").
Script sets only filename + layer 1 + run; all tunables stay at defaults.

## 3. Vtable — PTR_FUN_1000a140 (derived)

| slot | addr | role |
|---|---|---|
| 0 +0x00 | 0x10001290 | assigns cAxStr arg into this+8, returns 1 |
| 1 +0x04 | 0x10001ef0 | base stub |
| 2 +0x08 | 0x10001bf0 | RegisterParam |
| 3 +0x0c | 0x10001ca0 | RegisterCommand |
| 4 +0x10 | 0x100012e0 | **Load** |
| 5 +0x14 | 0x10001300 | **Draw** |
| 6 +0x18 | 0x10001dc0 | SetParam(idx) |
| 7 +0x1c | 0x10001d40 | SetParamByName |
| 8 +0x20 | 0x10001380 | ExecuteCommand(idx) → name @ this+0x804+idx*0xc, vcall +0x24 |
| 9 +0x24 | 0x100013b0 | **OnCommand(cAxStr)** |
| 10 +0x28 | 0x10001440 | empty stub |
| 11 +0x2c | 0x10001e40 | base |
| 12 +0x30 | 0x10001210 | dtor (scalar-deleting) |

Imports: 0xa008 cAxStr::cAxStr(char*), 0xa018 AxGetTimer, 0xa024 AxError,
0xa10c cScene::GetObject(A), 0xa110 c3dObject::FreeVertices, 0xa114
FreePolygons, 0xa118 AllocatePolygons, 0xa11c AllocateVertices, 0xa124
cScene::GetCamera, 0xa128 cCamera::SetAsCurrent, 0xa12c cScene::Render,
LoadZeu. CRT: __ftol @0x10002430 (truncating), _CIpow @0x10002460.

Object fields: +0xcb8 cScene*, +0xccc Spring01 object*, +0xcd0 saved-u
array (2 f32 per segment), +0xcd4 count (1000 while building, ×2 = 2000
vertices afterwards).

## 4. Load (0x100012e0)

Standard: loaded=1, +0x28 = AxGetTimer(), phase(+0x2c) = 0.

## 5. OnCommand (0x100013b0)

Only `"load"` (reset registered but unhandled): `+0xcb8 = LoadZeu(filename)`
then buildSpring (FUN_10001450).

### buildSpring (FUN_10001450) — full read from disasm

GetObject("Spring01") → +0xccc (AxError "Pleas name the object : Spring01"
if missing). FreeVertices + FreePolygons on it, then on bucket 0:
AllocatePolygons(0, 1998) — literally `(u16)((n + 0x7fff) << 1)` with
n=1000, 16-bit overflow ⇒ 2·(n−1) — and AllocateVertices(0, 2000).
`+0xcd0 = new float[2·n]`. n (+0xcd4) = 1000 during the loop, doubled to
2000 at the end (vertex count for the per-frame loop).

Per segment i = 0..999 (constants: 8π f64 @0xa1a8, 1/(8π) f64 @0xa180,
1.0 f64 @0xa178, 1.100000023841858 f64 @0xa1a0, 0.7 f64 @0xa198, 0.5 f64
@0xa190, 0.5 f32 @0xa18c, 80.0 f32 @0xa188):

```
ang = (8π/n)·i                       // 4 helix turns total
p   = pow(i/n, 1.1)                  // _CIpow
h   = p·0.7 + 0.5                    // vertical-pitch modifier
R   = (p + 0.5)·straal               // radius grows 0.5→1.5 × straal
grey = clamp(255 − ftol((zPREV + straal)·designmul), 0, 255)
   // zPREV = the z stored for segment i−1 (stack slot [ESP+0x18], written
   // at the end of the previous iteration). For i=0 the slot is
   // UNINITIALIZED stack garbage — shipped quirk, one bad diffuse pair.
x = R·sin(ang);  z = R·cos(ang)
y1 = (i/n)·h·hoogte2 − hoogte2·0.5 + 80.0
u  = 1.0 − ang·(1/(8π))              // = 1 − i/n
vertex[2i]   = { x, y1,        z, diffuse=grey·0x01010101, uv1=(u, 1.0) }
vertex[2i+1] = { x, y1+hoogte, z, diffuse=grey·0x01010101, uv1=(u, 0.0) }
savedU[2i] = savedU[2i+1] = u        // +0xcd0
if i < n−1:  tri(2i, 2i+1, 2i+2); tri(2i+2, 2i+2, …)  — actual index
  words: [2i, 2i+1, 2i+2] and [2i+2, 2i+3, 2i+1]      // strip as TRILIST
```

Normals are left as allocated (no CalcNormals — the material presumably
doesn't need them / calcenv unused here). Positions, diffuse and v are
static after load; only u scrolls per frame.

## 6. Draw (0x10001300)

```
if (!RUN) return;
if (!loaded) vcall Load;
t = AxGetTimer(); Δ = (i32)(t − last); last = t;      // SINGLE timer read
phase += Δ · 0.002f · SPEED;        // f32 0.002 @0xa174 — NOT the usual 0.001!
scrollU();                          // 0x10001830
GetCamera("camera01")->SetAsCurrent();
scene->Render(phase);
```

**Quirk: the ms→phase constant is 0.002, twice the family-standard 0.001.**
With SPEED left at 30, phase advances 60 units/s, so the .zeu splines
(scene frames 0..400) play at effectively 60 fps — the camera path runs in
~6.7 s and holds its last key for the rest of the 14.05 s slot — and the
u-scroll below is 2× as fast as the same code would be elsewhere. Port the
0.002 literally.

No render-state, texture-state or material calls at all — the bucket
material of Spring01 (greetings texture) does everything via Render.

### scrollU (0x10001830)

For i = 0..1999: `vert[i].uv1.u = savedU[i] + phase·0.001` (f32 0.001
@0xa1b0). Greetings texture slides along the ribbon; with defaults that is
0.001·60 = 0.06 texture repeats per second (u decreases toward the outer
end, so the text appears to crawl outward/along the helix).

## 7. Zeus scene use

- Spring01: geometry REPLACED at load with the procedural 2000-vert /
  1998-tri helix ribbon described above (in bucket 0, keeping the bucket's
  material id from the .zeu); per-frame only uv1.u is rewritten.
- camera01: SetAsCurrent, then scene->Render(phase) — camera/target splines
  from the .zeu (at the doubled rate, see above).

## 8. Uncertainties / notes

- Segment-0 grey is uninitialized-stack garbage (see buildSpring); every
  other segment's grey uses the PREVIOUS segment's z (one-segment lag) —
  both are shipped behaviour; a port can pick z₋₁ = anything visually
  (2 verts of 2000) but should keep the lag to be faithful.
- grey formula sign: z = −straal ⇒ grey = 255·…·(0)·… bright; z max
  (+1.5·straal) ⇒ argument (2.5·straal)·designmul = 180 ⇒ grey 75; with
  garbage/large z it clamps to 0. "hoe hoger hoe meer wit en zwart" —
  designmul steepens the front/back shading.
- ftol truncates toward zero (CRT).
- AllocatePolygons count arithmetic is 16-bit (`add ax,0x7fff; shl ax,1`);
  fine for n ≤ 0x8000 — keep n=1000.
- Draw reads the timer once (33 reads it twice) — no lost tick here.
- `reset` command: no-op (OnCommand matches only "load").
- Draw assumes the scene is loaded (PREDEMO does `execute load`;
  note the script's `PREDEMo` casing on that very line — parser is
  case-insensitive).
