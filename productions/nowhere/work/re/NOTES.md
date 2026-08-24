# Nowhere (Threestate, Takeover 2000) — reverse engineering notes

Session start 2026-08-22. Demozoo 50646, Pouet 161. 2nd place PC Demo,
Takeover 2000 (2000-06-17). Reference capture designated by Jasper:
https://www.youtube.com/watch?v=8Pr8D_WITfc

## Release inventory

Two scene.org zips (see prod.json for hashes):

- `3s-nowhere.zip` — party release, all payload files dated 2000-06-17/18.
- `3s-nowhere-patched.zip` — identical except `Axiom.dll` and `sound.vic`
  are dated 2014-10-20, plus scene.org boilerplate `scene.org.txt`. No
  changelog shipped. **TODO: diff the two Axiom.dll builds and the two MP3s.**

## Architecture (from export/import tables — all binaries ship full MSVC
## C++ mangled names, nothing is packed except fmod.dll's UPX)

- `demo.exe` (112 KB) — launcher: setup dialog (`DialogBoxParamA`,
  `CheckDlgButton`), `DirectDrawEnumerateExA` device enumeration, then calls
  `?AxiomMain@@YAHPAUHINSTANCE__@@0PADH@Z` with global settings struct
  `?axiomPreSettings@@3UsAxiomSettings@@A` (both imported from Axiom.dll).
- `Axiom.dll` (320 KB) — demo framework: `cAxDemo`, `cAxEffectManager`,
  `cAxScript`/`sAxScriptEvent`/`sAxScriptEffect` (timeline), `cAxMaterial`/
  `cAxMaterialManager`, `cAxTexture`/`cAxTextureManager`, `cAxPicture`,
  `cAxPlayer`, `cAxSystem`, `cFileSys`/`cFile` (the .stv pack), `cAxHelp`,
  `cAxToken`, `AxError`, `AxGetTimer`. Music via fmod.dll:
  `FSOUND_Stream_OpenMpeg` / `_Play` / `_SetPosition` / `_GetTime` /
  `_GetLength` — sound.vic is streamed MP3 and `GetTime` is available as the
  sync clock (whether the script clock uses it or `timeGetTime` is TBD:
  Axiom also imports WINMM `timeGetTime`).
  Exports the engine globals consumed by plugins:
  `?demo@@3PAVcAxDemo@@A`, `?d3ddev@@3PAUIDirect3DDevice7@@A`,
  `?d3dx@@3PAUID3DXContext@@A` (D3DX7 statically linked), `?fsys@@3PAVcFileSys@@A`.
  Graphics: DDRAW.dll `DirectDrawCreateEx` → Direct3D 7, same route as
  lost vegas.
- `Zeus.dll` (92 KB) — 3D scene engine (Jasper's recollection confirmed):
  `cScene`, `cCamera`, `cLight`, `cHelper`, `c3dObject`, `cSceneObject`,
  `cSpline`, `cMatrix`, `cQuat`, `cVector`, `sKey`, `sTLVertex`, `sBucket`,
  `sNormal`, `?LoadZeu@@YAPAVcScene@@VcAxStr@@@Z`, `cScene::Render(float)`,
  `cScene::GetCamera(cAxStr)`. Imports cFileSys/cAxStr/material manager from
  Axiom plus the `d3ddev` global.
- `*.srx` (14 files) — effect plugins, plain PE DLLs with a 3-export C ABI:
  `GetName`, `GetEffectInterface`, `FreeEffectInterface`. Import Axiom
  globals/helpers; scene-based ones (e.g. ZeusPlay.srx) import
  `LoadZeu`/`GetCamera`/`SetAsCurrent`/`cScene::Render` from Zeus.
- `fmod.dll` — FMOD 3.x (UPX-packed as shipped; era-standard).
- `nowhere.stv` — cFileSys pack, 97 files (format below).
- `sound.vic` — renamed MP3, 128 kbps 44.1 kHz joint stereo (`file`), 3.3 MB.
  Script gives its play length as 206488 ms.

## nowhere.stv container — CONFIRMED against the consumer

Hypothesis from crib attack, then confirmed line-by-line in
`cFileSys::OpenLib` @ 0x1000a070 (axiom-decomp.c, incl. the XOR at the line
`local_10c[iVar6] ^ (char)iVar6 + 0x73U`) and `cFileSys::OpenFile`
@ 0x1000a4c0:

```
u16le entryCount            (97 in nowhere.stv)
entryCount × {
  u8    nameLen
  u8[]  name; plain[i] = stored[i] ^ ((0x73 + i) & 0xff)   // names lowercased on load
  u8    flag                // bit0: 1 = compressed, 0 = stored; all 97 are 1
  u32le offset              // absolute file offset
  u32le uncompressedSize
}
per entry at offset: u32le compressedSize, then the stream.
```

Payloads tile the file exactly (checked; last ends at EOF). Loose files on
disk take precedence in OpenFile only when the name is in no open lib; libs
are searched newest-first (backwards iteration).
OpenFile also appends every opened name to a `files.txt` cache list
(`cFileSys::AddToCache` @ 0x1000a760 — error string "WHAAT MEER DAN %d files
gelezen"). Effectively a dev-time asset census; writes files.txt next to cwd.

### Compression — aPLib-family LZ77, read from disasm of FUN_1000a870

Depacker @ 0x1000a870, gamma helper @ 0x1000a97a (axiom-disasm.txt). Bit
stream MSB-first from inline tag bytes (DL=buffer, DH=counter, initial DH=1
so stream leads with a tag byte). Codes, bits in read order:

- `0`   literal byte from stream
- `10`  g = gamma(); if g==2: rep-match — len=gamma(), offset=last;
        else offset=((g-3)<<8)|byte(), len=gamma(), len+=2 iff offset<=0x7f,
        last=offset
- `110` x=byte(); len=2+(x&1); offset=x>>1; offset==0 → END of stream
- `111` o=4 bits; o==0 → emit 0x00 literal; else copy 1 byte from dst-o

gamma(): n=1; do { cont=bit(); n=n*2+bit(); } while(cont);  → n ≥ 2.

Differences from released aPLib: no LWM state, and only the offset<=0x7f
length bonus (no >=0x500 / >=0x7d00 adjustments). `last` lives in EBP and is
uninitialised until the first long match — a stream that opens with a
rep-match would copy from garbage; none of the 97 does.

Extractor: `../unpack-stv.mjs` — ports the depacker exactly, asserts
directory/payload tiling, name printability, and per-type signatures
(JPEG SOI+EOI, PCX 0x0A, text printability). All 97 pass. Output at
`../unpacked/stv/`.

## Content map (97 files)

- `script.txt` — "Demoscript system by sarix3state". C-preprocessor style:
  `#define`, `#include`, `REGISTER <instance> <plugin>` (instances of srx
  plugins), `sound` block (filename sound.vic, start 0, length 206488),
  `PREDEMO` init lines (param setup + `execute load`), then
  `<ms> <instance> <param> <value>` timeline lines.
  Demo ends `000206400 system core exit`. Effect order: sbs(0) →
  creditsvic(8.5s) → creditssrx(21s) → creditsstv(35s) → sphere(45.4s) →
  kaleido(59.2s) → flower/33(72.8s) → flower2/332(86s) → boarder(100.3s) →
  greets(114.05s) → kubus(128.1s) → fire(141.4s) → smoke(169.2s) →
  slierten(182.4s) → sbs+endpic(196.2s) → exit(206.4s).
  Overlay sprite anims (animtext/animscale/animshooter/animbanner/
  animmeter/animsignal) run at layer 2 over several scenes, speed 12,
  4-frame PCX loops.
  Dutch params: `uitslag(x/y/z)`, `hoeveelbobbels`, `bolscale`,
  `bolturbdiv`, `bolanglediv`, `stevieparm`, `stevieadd`.
  NOTE the engine must treat script tokens case-insensitively — several
  lines read `PREDEMo`.
- per-effect dirs: `<name>/<name>.txt` (texture/material defs + extra
  REGISTERs), textures as JPG, alpha masks as PCX, scenes as `.zeu`.
- `.zeu` — Zeus scene, exported from 3ds Max (embedded source paths like
  `E:\test\33scene2a.max`; names Box01, Cylinder01, GeoSphere01,
  Camera01.Target). Header starts 01 00 00 10, then what looks like a
  length-prefixed source name. Mix of f32 and 16-bit quantised fields.
  **Format TBD from `LoadZeu` in Zeus.dll.**
- `loading.jpg` (256×128), `endpic.jpg`+`endpic.pcx` alpha.

## Material model (from the effect .txt files)

`texture <name> primary|secondary <path>` — two texture stages.
`material { name X / texture A / texture B / calcenv | envmodulate }` —
calcenv = generated env-map coords on stage 2; envmodulate = modulate the
two stages. Semantics to be confirmed against cAxMaterialManager +
D3D texture stage setup in Axiom.

## 2014 patch — decoded

The patched Axiom.dll differs from the party build in exactly TWO bytes:
file offset 0x8e1b (VA 0x10008e1b, .text raw==VA here), `74 2e` (JZ +0x2e)
→ `90 90` (NOP NOP), inside `cAxTexture::Create` @ 0x10008d50. The jump
guards the round-up-to-power-of-two path behind caps-flag bit 0x2 of the
byte at 0x1004c06c (bit 0x20 of the same byte = make-square). Patch effect:
**always round texture dimensions up to powers of two** regardless of
reported caps — a compatibility fix for modern drivers/wrappers. sound.vic
in the patched zip is byte-identical to the party one (only re-dated).
Port consequence: the pow2 path is the blessed behaviour.

## ZEU chunk dispatch (Zeus.dll)

`LoadZeu` @ 0x10006b70: u16 version, must be 1 ("Incorrect file version").
Then TWO passes of walker FUN_10006d00 over the whole file; chunk header =
u16 id + u32 size (size includes the 6-byte header; walker advances by it).
Dispatch table @ 0x10014030, 5 entries × 12 bytes {u16 id, u32 namePtr,
u8 recurse, u8 pad, u32 handler} (count DAT_10014f6e = 5):

| id | name | handler |
|---|---|---|
| 0x1000 | CHK_SCENE | 0x10005690 |
| 0x2000 | CHK_MESH | 0x10005750 |
| 0x3000 | CHK_CAMERA | 0x10006680 |
| 0x4000 | CHK_HELPER | 0x100069a0 |
| 0x5000 | CHK_LIGHT | 0x10006ad0 |

All recurse=1. Pass flags in DAT_10014f70..74 (pass 1: 70=1,73=1,72=0,74=0;
pass 2 inverted). Gating read out of the handlers: **pass 1 loads CAMERA
(f73) and LIGHT (f70); pass 2 loads MESH (f74) and HELPER (f72)** — helpers
need cameras to exist because a helper whose first string is "Target" calls
cCamera::SetTarget on its parent camera. SCENE runs in both passes.

### .zeu grammar — CONFIRMED against all 11 shipped files

Full grammar with per-field provenance lives in the header of
`../parse-zeu.mjs` (a CHECK: exact chunk-boundary + EOF + monotonic-key-time
+ index-range assertions; all 11 files pass). Summary:

- chunk: u16 id, u32 size incl the 6-byte header; children follow the
  handler's fixed part inside the chunk. String: u8 len + raw bytes, no NUL.
- SCENE 0x1000: string source (.max name), u16 frameStart, u16 frameEnd
  (→ scene+0xc/+0x10; fire 0..500, credits 0..250, boarder 0..450,
  greetings 0..400).
- MESH 0x2000: name, parent, u16 nverts, u16 npolys,
  verts = { f32 xyz, u8 rgb, f32 uv } × nverts (23-byte records),
  faces = 3×u16 × npolys, u32 nbuckets, buckets =
  { string material, u32 nfaces, u32 nverts, u32 faceIdx[nfaces] }
  (NOTE: nfaces BEFORE nverts — Ghidra's decomp suggested the reverse and
  the file refuted it; engine copies vertices per bucket dedup'd, and emits
  each face's indices in REVERSE (i2,i1,i0) — the Max→D3D winding flip),
  then splines pos(vec)/rot(quat)/scale(vec).
- CAMERA 0x3000: name, parent, splines pos(vec)/**ROLL**(scalar)/**FOV**
  (scalar) — in that order. CORRECTED 2026-08-23: an earlier note said
  pos/fov/roll. Loader 0x10006680 fills camera+0x120/+0x124/+0x128 in file
  order; cCamera::Handle @0x10004b80 puts +0x124 → +0xd4 (→ cMatrix::Roll)
  and +0x128 → +0xd0 (→ SetProjection). Data agrees: the 2nd spline is
  0.000 everywhere except greets (0.227 rad = 13°, a deliberate dutch
  angle), the 3rd is 45.000 / 46.126 / 54.432 / 61.281 / 83.974 / 87.240 —
  degrees, with Max's default camera FOV of 45. Roll is RADIANS, fov is
  DEGREES (CalcMatrix multiplies it by π/180).
- HELPER 0x4000: string type, name, parent, splines pos/rot/scale;
  type=="Target" + parent is a camera (type field +4 == 2) → SetTarget.
- LIGHT 0x5000: name, parent, spline pos(vec). No color field.
- spline: u8 flag, u32 nkeys; key = i32 time (FRAMES, int in file, engine
  converts to float), f32 tension/continuity/bias/easeTo/easeFrom, then
  value = 3 (vec) / 4 (quat) / 1 (scalar) f32.

  **TCB POPULATION, MEASURED over all 8 scenes (2026-08-23, 628 keys in 309
  splines):** 134 keys carry nonzero tension, 155 continuity, 90 bias, 36
  easeTo, 102 easeFrom — but **every one of them is on a SINGLE-KEY spline**.
  All 83 multi-key (animated) splines are tension = continuity = bias =
  ease = 0. So every curve this production actually interpolates is plain
  zero-TCB Hermite = Catmull-Rom with the non-uniform timing correction, and
  the ease warp is inert. (An earlier note generalised "TCB all zero" from a
  single sample — the truth is sharper AND more useful: nonzero params exist
  in quantity, they just never reach the evaluator. Counting the population
  is what separated the two.)
  Consequence for the port: the verified envelope is the zero-TCB path;
  a general TCB curve would need an oracle run of Zeus.dll. This is asserted
  every run by `work/verify/spline-check.mjs` (property 7), so if a scene
  ever violates it the port fails loudly instead of quietly approximating.

Scene inventory (from the parser run): geometry is all primitive — boxes,
GeoSpheres (751/2402 verts), 4-vert rectangles, line meshes ("Line01"…"Line11"
in boarder, "Spring01" 1706 verts in greetings). The visual complexity must
come from the srx plugins deforming these meshes per frame (uitslag,
bolturbdiv, stevieparm …) and the material stages. Vertex colors are baked
(white in fire's box; check others), lights are position-only.

## Reference capture — aligned (audio), piecewise

`work/reference/nowhere_ref.mkv` (sha in prod.json): 2880×2160@60 VP9,
205.427 s. Alignment vs sound.vic by windowed cross-correlation
(`work/tools/scratch/align-capture.py`, mono 8 kHz, r 0.85–0.95 locks):

- show = capture + offset(t), with a ~70 ms capture SKIP between capture
  183–186 s (slierten entry at show 182.4 — capture hiccup during scene
  load, plausibly).
- Segment A (0–183 s): offset = 0.0930 − 53.5e-6·t (0.0925 @10 s →
  0.0834 @180 s).
- Segment B (186 s–end): offset = 0.0233 − 53.5e-6·t. Same drift slope in
  both segments → a single dropped span, not a rate change.
- Capture covers show ≈0.09–205.5; the last ~0.9 s (endpic hold before
  `core exit` at 206.4) is not in the capture.

## Runtime model — clock, main loop, effect ABI (read 2026-08-22)

### The clock is the MP3 (cAxPlayer, 0x100053e0..0x100054b0)

`cAxPlayer::GetPosition` @ 0x100054b0: with sound on, returns
`FSOUND_Stream_GetTime(stream) + demo+0x28` where demo+0x28 is the script's
`sound start` value (0 in nowhere's script.txt). **Script-event times are
milliseconds of MP3 stream position.** With `nosound true` it substitutes
`timeGetTime()` deltas from PlaySound (start pos at this+0x10, timer base at
this+0xc). Port consequence: playing sound.vic in an `<audio>` element and
using `currentTime*1000` reproduces the original clock semantics exactly.

### Master loop (cAxDemo::Run @ 0x10002d70)

```
player.LoadSound(script sound filename)
while RunMessageLoop():
  pos = player.GetPosition()
  while events[i].time < pos:          # strictly-less; catch-up applies
    apply event i; i++                 # events in script order
  if window active: Draw()
```

Event record (cAxScript, 3000 × 0x20 bytes at script+0x10):
`{ i32 timeMs, i32 effectIdx, i32 paramIdx, i32 type, i32/f32 value, … }`.
effectIdx −3 = `system`: paramIdx 1 (`sound`) value 1 → PlaySoundA;
paramIdx 2 (`core`) value 2 → StopSound + PostQuitMessage. Anything else
errors ("Unsupported SYSTEM ... COMMAND").
Other events: vcall on the effect object — type 1 with paramIdx −2 →
slot +0x20 (ExecuteCommand), else slot +0x18 (SetParam(paramIdx)).

`cAxDemo::Draw` @ 0x100028d0: d3dx->Clear(color @ DAT_1004bfe4) →
BeginScene → cAxEffectManager::Draw → EndScene → d3dx->UpdateFrame.
Default D3D viewport 640×480 (cAxDemo::Init @ 0x10002930).

`cAxEffectManager::Draw` @ 0x10003200: computes max layer over all effects,
then for layer = 0..max, calls vtable +0x14 (Draw) on every effect with
`+0x1c (layer) == current` and `+0x18 (run flag) != 0`. **Layer order is
the composition order**; script `layer` params land at +0x1c.

### Effect plugin ABI (.srx)

`GetEffectInterface(&ptr)` news a C++ object (kubus: 0xccc bytes) whose
vtable IS the interface; `FreeEffectInterface` vcalls +0x30 (dtor).
`GetName(buf)` copies the plugin name. Each plugin statically links a common
base class (kubus copy: ctor FUN_10001d50): +0 vtable, +4/+8/+0xc
name/?/help cAxStr, +0x10 u8 ?, +0x14 f32 SPEED (default 1.0), +0x18 u8 RUN,
+0x1c i32 LAYER, then a 100 × 0x14 param table at +0x30 and a 100 × 0xc
command table at +0x800.

Self-describing params: ctors register `(name, helpText, type, memberPtr)`
via vtable slot +0x08 — type 0 = float, 1 = int, 3 = bool — and commands via
slot +0x0c. Base registers SPEED/RUN/LAYER for every effect; derived ctors
add their own (kubus @ 0x10001000: rotation f32 def 0.01, cubes i32 def 100,
colora/r/g/b f32 defs 1.0/0.5/0.1/0.1, command `reset`; help text is Dutch —
"het aantal cubes dat getekend wordt"). Script token → param match is on
lowercased names. Kubus also leaves the SDK placeholder description "Here
you type your description o…" — the plugin API was clearly meant for others
to use.

vtable map (kubus PTR_LAB_10009118; base PTR_LAB_10009168):
| slot | offset | role | evidence |
|---|---|---|---|
| 2 | +0x08 | RegisterParam | called by ctors |
| 3 | +0x0c | RegisterCommand | ctor end |
| 4 | +0x10 | Load? (kubus 0x100012a0) | `execute load` path — TBC |
| 5 | +0x14 | Draw | cAxEffectManager::Draw call site |
| 6 | +0x18 | SetParam(paramIdx) | cAxDemo::Run event dispatch |
| 8 | +0x20 | ExecuteCommand | Run, type 1 / paramIdx −2 |
| 12 | +0x30 | destructor | FreeEffectInterface |
slots 0,1,7,9,10,11 unidentified yet. Slot 4 (+0x10) CONFIRMED as Load for
kubus (0x100012a0: sets +0x10 loaded flag, stamps AxGetTimer at +0x28,
zeroes +0x2c).

### The engine vertex format — FVF 0x252

kubus's plate renderer (FUN_100019a0, called from Draw at 0x100015e0 — NB
Ghidra merges Draw into FUN_100012c0; read the disasm, its x87 is dropped)
calls IDirect3DDevice7::DrawPrimitive (vtbl +0x64) with **FVF 0x252 =
D3DFVF_XYZ | NORMAL | DIFFUSE | TEX2** — 11 dwords, 44 bytes, exactly the
0x2c in-memory vertex cZeus builds from .zeu files (pos, normal, diffuse,
uv1, uv2 — the second UV pair feeds the two-stage materials / calcenv).
One vertex layout engine-wide; the port's shim can hardcode it.

### kubus Draw — first read (to finish next session)

Draw (0x100015e0 region): packs clear color from colora/r/g/b via
ID3DXContext::SetClearColor (d3dx vtbl +0x58), sets SetTransform(VIEW=2, …)
with a matrix containing 400.0 and SetTransform(PROJECTION=3, …) built from
fcos/fsin of the double at 0x10009150 (FOV constant) — cot(fov/2) pattern,
aspect from two FILDs of ints at [0x10009020 → screen dims?] divided.
Constants read from .rdata: [0x10009150] double 60.0, [0x10009158] f32
255.0, [0x1000915c] f32 **−255.0**.
Projection: cos(60.0)/sin(60.0) — the 60.0 is consumed by FSIN/FCOS in
RADIANS (cot(60 rad) ≈ 3.15 ≈ cot of a ~35° half-angle-doubled fov).
Degrees-as-radians or intent, it is the shipped behaviour — replicate.
Plate helper FUN_100019a0(sizeArg, …): a,r,g each = ftol(param × −255.0),
b = ftol(param × 255.0), packed color = b − (((a<<8)+r)<<8+g)<<8, i.e.
ARGB with the negative-accumulator quirk; ftol truncates toward zero, port
the int arithmetic literally. 8 verts with z −11.0(?), then DrawPrimitive
LINESTRIP×5, LINESTRIP×5, LINELIST×8 — **the kubus effect is wireframe
line art**. Rotation math is in the merged x87 that Ghidra dropped — port
ONLY from disasm (x87 audit rule). x87 audits exported for all seven
binaries as re/x87-*.md (flags are mostly CRT; the real dropped case is
kubus Draw merged into FUN_100012c0).

## cSpline — vector/scalar evaluation COMPLETELY specified (2026-08-22)

Key file order confirmed = Max SDK order:
`i32 time, f32 tension, f32 continuity, f32 bias, f32 easeTo, f32 easeFrom,
value`. sKey slots: +0 time, +4 tension, +8 bias, +0xc continuity,
+0x10 easeTo, +0x14 easeFrom, +0x18..0x24 value (4 lanes; vectors use
+0x1c/0x20/0x24, lane +0x18 stays 1.0), +0x28..0x34 incoming tangent (dd),
+0x38..0x44 outgoing tangent (ds), +0x48/+0x58 quat A/B (CompAB),
+0x68 second quat copy, +0x78 next, +0x7c prev. Nodes are 0x80 bytes,
doubly-linked.

- **Tangents (CompDeriv @ 0x10007ed0)** — verbatim Max SDK TCB with the
  |continuity| non-uniform-time adjustment:
  `dt=(t3−t1)/2; fp=(t2−t1)/dt; fn=(t3−t2)/dt; c=|cont|;
  fp+=c−c·fp; fn+=c−c·fn; tm=(1−tens)/2; cm=1−cont; cp=2−cm; bm=1−bias;
  bp=2−bm; dd = fp·(tm·cm·bp·Δprev + tm·cp·bm·Δnext);
  ds = fn·(tm·cp·bp·Δprev + tm·cm·bm·Δnext)` (per lane, helper 0x10008060).
- **Endpoints (CompDerivFirst/Last)**: quadratic fit — at uniform spacing
  first outgoing = (1.5(v2−v1) − 0.5·(v3−v1)/2-ish)·(1−tension); exact
  formula in decomp lines w/ constants 0.25/0.5/1.5; sanity-checked equal to
  −0.25·v3 + 1.5·v2 − 1.25·v1 at uniform spacing.
- **Two keys (CompDerivTwo)**: linear, tangents (v2−v1)·(1−tension_k).
- **Ease (FUN_10009200)** = Max SDK Ease(u, easeFrom_left, easeTo_right):
  s=a+b; s==0→u; s>1→normalize; k=1/(2−a−b);
  u<a → (k/a)u²; u<1−b → k(2u−a); else 1−(k/b)(1−u)².
- **Evaluate (GetVector @ 0x10009400 / GetFloat wraps lane x)**:
  t<1e−? (EPS @0x10011148) → t=0. STATEFUL CURSOR at spline+4 (search
  restarts from last hit — port must keep per-spline cursor for exactness,
  though result is position-independent). Before first / after last key →
  hold key value. Else u=(t−k.t)/(next.t−k.t), e=Ease(u, k.easeFrom,
  next.easeTo), Hermite: h1=2e³−3e²+1, h2=3e²−2e³, h3=e³−2e²+e, h4=e³−e²;
  v = h1·k.v + h2·next.v + h3·k.ds + h4·next.dd.
- **Loops are dead code**: CompDerivLoopFirst/Last exist but InitVector
  never calls them; the spline file flag byte is read and DISCARDED by all
  three loaders.
- **Quats (InitQuat→CompAB, GetQuat @ 0x100095c0)**: log-map Squad-style
  with SlerpLong, plus a multi-revolution lane: GetQuat uses
  (next[+0x18] − k[+0x18]) — the [6] lane of the quat value — scaled by
  [0x100111c0], through FUN_1000a0bf/a18e, added as spin to the slerp angle.
  PARTIALLY READ — port from disasm verbatim; only tv rotations (6 keys),
  boarder Rectangle01 (3), sphere rects (5–6) exercise multi-key rot.

## Effect plugins — read so far (2026-08-22, second pass)

Ghidra initially skipped several vtable-only functions in EVERY srx (the
Draw bodies are reached only via the interface vtable): re-exported all 14
plugins with ForceDisasm.java in the pipeline. When reading a plugin,
check forcedisasm-<name>-srx.txt for what was recovered.

vtable additions: slot 8 (+0x20) ExecuteCommand(idx) resolves the command
name from the table at +0x804 and vcalls slot 9 (+0x24) = OnCommand(cAxStr
name) — the derived class switches on the string.

### Effect time model (applies to every plugin read so far)

phase(+0x2c) += Δms(AxGetTimer) × 0.001 × SPEED — wall-clock driven, NOT
music-locked; only effect start/stop is on the music clock. **Derived ctors
override the base SPEED default of 1.0 with 30.0** (kubus ctor
`param_1[5]=0x41f00000`, ZeusPlay ctor same) — so for scene players the
phase equals FRAMES AT 30 FPS, which is the unit .zeu key times are in
(boarder: camera keys 0..450 = 15 s ≈ its 13.75 s slot; Line01..11 waves
staggered 40 frames). The script CAN override speed per instance (only the
anim* instances do, to 12).

### kubus.srx — fully specified

Draw (FUN_100015e0, recovered by ForceDisasm):
- lazy-Load via slot +0x10 if not loaded; phase per the time model above
  (SPEED default 30 → angle = phase×(1/30) = seconds, i.e. 1 rad/s).
- Set(5,1) [Axiom ?Set@@YAXEE@Z — semantics TBD], SetRenderState:
  ALPHABLENDENABLE=1, SRCBLEND=ONE(2), DESTBLEND=ONE(2) — ADDITIVE.
- FUN_100012c0 = shared camera helper: ID3DXContext::SetClearColor(argb
  from colora/r/g/b), SetTransform(VIEW, translate z≈400), SetTransform
  (PROJECTION, from cos(60.0 rad)/sin(60.0 rad)).
- for i in 0..cubes: WORLD = Rx(a)·Ry(a)·Rz(a) (three Identity+cos/sin
  matrices multiplied via FUN_10001c20), SetTransform(WORLD,·),
  drawPlate(i+1); a starts at phase×(1/30) [0x10009160] and steps by
  `rotation` per plate.
- drawPlate(FUN_100019a0(idx)): color = b·255 − ((ftol(a·−255)<<8 |
  ftol(r·−255))<<8 | ftol(g·−255))<<8 (truncating ftol), size from idx,
  z −11.0; DrawPrimitive LINESTRIP(5)+LINESTRIP(5)+LINELIST(8), FVF 0x252.

### backgr.srx — fully specified (instances: every *back, endpic)

Params: filename, alphaname, zposition (+0xcbc int? at [0x32f]) + base
SPEED/RUN/LAYER; command `load` (help text says "Load the zeusfile" —
copy-paste leftover). OnCommand "load" (FUN_10001690):
- cAxPicture(filename): must be EXACTLY 640×480 or AxError "Please specify
  the picture in di[mensions...]". alphaname ≠ "" → LoadAlpha (PCX).
- Splits into two textures: columns 0..511 → 512-wide buffer, 512..639 →
  128-wide buffer (row loop to ~480); creates cAxTexture pair named
  name+suffix (handles at +0xcc0/+0xcc4). Alpha flag = texture+8 bit 2.
Draw (FUN_10001320):
- ZWRITEENABLE=0, ALPHABLENDENABLE=0, ADDRESS=CLAMP both stages,
  MAG/MINFILTER=POINT (pixel-exact), ZFUNC=ALWAYS(8);
  if texture has alpha: ALPHABLENDENABLE=1 SRCBLEND=SRCALPHA(5)
  DESTBLEND=INVSRCALPHA(6).
- stage1 COLOROP=DISABLE; SetTexture; two TRIANGLEFAN quads, FVF 0x244 =
  XYZRHW|DIFFUSE|TEX2 (36-byte verts): x 0..512..640, y 0..480, z=zposition
  (3rd dword), flags DONOTUPDATEEXTENTS|DONOTLIGHT (0x18).
- Restores: blend off, zwrite on, ADDRESS=WRAP, filters=LINEAR,
  ZFUNC=LESSEQUAL(4).
Port note: the demo's background layer is a POINT-SAMPLED 1:1 640×480
blit — remaster scaling must respect the two-texture seam at x=512 only
if emulating exactly; visually it is a plain full-frame image.

### cCamera::Handle / SetAsCurrent

Handle(t): pos = posSpline.GetVector(t), roll = rollSpline.GetFloat(t) →
+0xd4, fov = fovSpline.GetFloat(t) → +0xd0. NOTE the position lane is
evaluated with the SAME t (Ghidra renders the retbuf as the argument;
the time is the stack arg — see GetVector's `in_stack_00000008`).
SetAsCurrent: CalcMatrix() then SetTransform(VIEW, cam+0x14),
SetTransform(PROJECTION, cam+0xe0), and registers itself as the scene's
current camera (scene+4). So ANY SetAsCurrent both recomputes and binds —
cLight::Render relies on that to restore state after its billboard.

### ZeusPlay.srx — fully specified

Params (ctor FUN_10001000): texture (int? type 1 — check), filename (str),
material (str), tlx/tly (float, default 0/0), brx/bry (float, default
640/480 — a viewport rect, registered but usage TBD in scene render);
commands reset, load. SPEED default 30.0 (see time model).
OnCommand "load" → LoadZeu(filename) → cScene* at +0xcc0.
Draw (0x10001370, verified against ndisasm — matches decomp):
GetMaterial/SetMaterial(materialName) for the scene, advance phase,
GetCamera("camera01")->SetAsCurrent(), scene->Render(phase).

### cScene::Render(t) pipeline (Zeus.dll)

1. HandleNode: per object vcall +4 = Handle(t) — evaluate pos/scale (vec
   splines at obj+0xdc/+0xe4), rot (quat at +0xe0), build local matrix at
   +0x14 (quat→3×3, translation zeroed there; position kept at +0xa4,
   scale at +0xb0); c3dObject::Handle skips everything if flag byte
   +0xc0 bit0 set (external control). Then SetupMatrices combines matrices
   into +0x14 (full local) and +0x54 (a second combined matrix via
   FUN_10004410 — read exact composition when porting). If object is the
   current camera, SetAsCurrent re-derives the view.
2. HiearchyNode: for each object with a parent whose type != 2 (camera
   parents are NOT concatenated — targets hang off cameras), local(+0x14)
   ×= parent(+0x14), +0x54 chain via FUN_10004410, scale (+0xb0/b4/b8)
   *= parent scale componentwise.
3. RenderNode(false) then RenderNode(true): meshes (type 1) render in both
   passes via c3dObject::Render(bool); lights (type 4) only in pass true.
   (Two-pass split semantics: read c3dObject::Render — likely
   opaque/transparent bucket split.)

Object type ids: 1=mesh, 2=camera, 4=light (3=helper presumably).

### c3dObject::Render(bool) @ 0x10004350 — and a preserved quirk

SetTransform(WORLD, this+0x54); skip if hide flag (+0xc0 bit1). Per bucket
(stride 0x1c: +0 verts, +4 vertCount u16, +8 indices, +0xc faceCount u16,
+0x10 normals (4-wide, w = length-related from CalcNormals), +0x14 orig
index map, +0x18 material id): SetMaterial; if material+0x14 (env mode)
> 0 → CalcEnv; DrawIndexedPrimitive(TRIANGLELIST, FVF 0x252, verts, nv,
indices, nf*3, 0).
**QUIRK (verified in disasm): the bool parameter is never read — RenderNode
calls Render in BOTH passes, so every mesh is drawn TWICE per frame.**
Additive-material meshes therefore accumulate double brightness; opaque
meshes redraw over themselves (z LESSEQUAL passes on equality). Preserve.

### cLight::Render @ 0x10005360 — "lights" are billboard sprites

No D3D lighting anywhere. A type-4 light: SetMaterial(this+0xcc),
CULLMODE=NONE, WORLD=identity, position transformed by the current camera
matrix, camera-facing quad of half-size this+0xc8 (TRIANGLEFAN, FVF 0x252,
white diffuse), then SetAsCurrent(camera) restore + CULLMODE=CCW. The
material id and size are NOT in the .zeu light chunk — set at runtime by
plugin code (find per effect).

### cCamera::CalcMatrix @ 0x10004730 + cMatrix::SetProjection @ 0x10001a10

Look-at: requires a target (this+0xc0, the "Target" helper; no target → 
matrix left untouched). dir=normalize(target−pos); up = Gram-Schmidt of
world-Y against dir ((−dx·dy, 1−dy·dy, −dz·dy) normalized); if ‖up‖<1e-6:
the same Y branch is (redundantly) retried, then a Z-axis fallback
(−dx·dz, −dy·dz, 1−dz·dz). right = up × dir. D3D LH view rows [r|u|d] with
−dot translations. Then Roll(−rollSpline). Projection:
SetProjection(near+0xd8, far+0xdc, fovDeg×π/180 [0x10011198], demo[0],
demo[1]). **demo+0 is the HEIGHT (0x1e0 = 480) and demo+4 the WIDTH
(0x280 = 640)** — AxiomMain stores them in that order (axiom-decomp.c:50-51),
so the two arguments are (h, w), not (w, h):
xScale = cot(fov/2), **yScale = cot(fov/2)/(h/w) = cot(fov/2)·(w/h)** —
the vertical field of view is NARROWER than the horizontal one. fov is
HORIZONTAL, in degrees (nonstandard vs D3DX's fovY). Q=far/(far−near),
M[2][2]=Q, M[3][2]=−Q·near, M[2][3]=1.
Reading the pair as (w, h) inverts the aspect term, widens the vertical view
by (4/3)² and shows far too much of every scene — it presents as "the camera
is too far back", not as a projection bug. Caught by comparing greets against
the capture: the helix filled the reference frame and sat small in the port.
Clip planes: cCamera's constructor ends with **SetClip(10.0, 5000.0)**
(0x10004559) and nothing else ever changes them.

### c3dObject::CalcEnv @ 0x10003c60 — sphere-map UV generation

M = objectLocal(+0x14) × currentCameraMatrix(+0x14). Per bucket vertex
normal n (4-wide): u = (M00·nx+M10·ny+M20·nz)·(1/n.w)·0.5+0.5,
v = (M01·nx+M11·ny+M21·nz)·(1/n.w)·0.5+0.5 — written to UV1 when material
+0x14 == 1, else UV2 (env mode 2). Constants: 1.0/0.5 are f64 at
0x10011138/0x10011190.

### Two data quirks the ported loader must reproduce (found 2026-08-23)

- **NaN normals are correct.** `tv01`..`tv04` in flower/flower2 are FLAT
  quads exported as 8-vertex boxes: 4 vertex pairs coincide, so 8 of each
  mesh's 12 faces have zero area. CalcNormals divides by the unguarded
  `sqrt(0)`, so those vertices get NaN normals in the original too (x87:
  1/0 → inf, inf*0 → NaN). Harmless because the `screen` material has no
  `calcenv` and lighting is off. 64 vertices across the corpus.
- **Buckets may declare more vertices than they use.** slierten's
  `sliertmat` declares 3376 and references 3374. AllocateVertices takes the
  declared count and the fill loop only touches referenced ones, so two
  slots stay uninitialised heap in the original; they are unreachable
  through the index buffer. The port zeroes them (deterministic, invisible).

### c3dObject::CalcNormals @ 0x10003a00 — averaged, non-unit normals

Per triangle (v0,v1,v2): n = normalize(cross(v2−v0 × v1−v0 — exact form:
n.x = e2y·e1z − e2z·e1y etc, i.e. cross(e2,e1))); accumulate n onto each
of the 3 vertices in the bucket's 4-wide array, w += 1 per face. Final
vertex normal (vertex+0xc..0x14) = accum.xyz / accum.w — the AVERAGE of
unit face normals, **never renormalized** (length < 1 wherever adjacent
faces disagree). CalcEnv uses the same accum.xyz/accum.w. This softens the
env-map exactly where geometry curves — part of the look, preserve.

### Script language — details that decide behaviour (read 2026-08-23)

- **The whole language is case-insensitive because Load lowercases every
  line as it reads it** (`cAxStr::toLower` at 0x10005fd1, before comments are
  blanked and before defines are substituted). Load-bearing: script.txt
  writes `PREDEMo` on five lines, and without that lowercase they would miss
  the `#define PREDEMO` and be read by atoi as time 0 instead of init.
- `#define true 1` / `#define false 0` are in the script itself, so every
  `run true` line reaches the event table as the value **"1"**, not "true".
- `LoadBaseEffects` @ 0x10003530 scans `*.srx` (and `*.sag`), then registers
  **one instance per plugin under the plugin's own name** — that is why the
  timeline can address `sphere`, `fire`, `kubus` with no REGISTER line.
  Script REGISTERs create ADDITIONAL instances (`332` is a second instance of
  plugin `33`; the three `credits*` are three instances of `credits`). Cap is
  100 base effects ("Sarix is lam! maxbaseEffects is t…").
  Compiled totals for this pack: 27 textures, 23 materials, **36 instances**
  (14 plugins + 22 distinct REGISTER names), 196 events, 85 of them PREDEMO.
- **Material keywords are matched by a chain of equality tests with no else
  and no diagnostic — unknown keywords are silently ignored.** smoke.txt
  writes `envcalc` where it means `calcenv` (the string `envcalc` does not
  exist anywhere in Axiom), so `smokemat` gets NO env mode. Nobody noticed
  because the smoke plugin computes its own env UVs. Preserved.
- `calcenv` resolves against the textures the material ended up with:
  two textures → env mode 2 (UVs into TEX2), one → mode 1 (into TEX1),
  none → 0. `cull none|cw|ccw` maps to D3DCULL 1/2/3. `additive` and
  `envmodulate` are flags.
- Watch out when counting the pack with the shell: `kubus/kubus.txt` has NO
  trailing newline, so `cat script.txt */*.txt | grep -c register` fuses it
  onto the next file and returns 21 instead of 22.

### Script compiler (cAxScript::Load @ 0x10005f80, Translate @ 0x10006530)

Translate tokenizes line-wise; first token lowercased and classified:
numeric (atoi — leading zeros fine) → timeline event {time→+0x10,
effect: "system"→−3 else GetEffectNumber →+0x14, then param/value};
`texture` / `material` / `register` / `sound` → declarations. PREDEMO is
`#define PREDEMO −1000000` so init events fire immediately, in file order,
on the first Run iteration (event applies while time < pos). Port strategy:
reimplement the grammar directly over script.txt; event order = file order.

### GetQuat / CompAB — multi-revolution machinery is INERT for this corpus

The quat sKey [6] lane doubles as a potential accumulated-angle channel:
GetQuat computes Δ[6]·(1/2π) [0x100111c0 f64] → floor/ceil
(FUN_1000a0bf/a18e) → spins added ·π [0x10011158 f64] to the slerp angle;
CompAB forks on |Δ[6]| vs **2π−1.5e-6** [0x100111b0 f64]: below → standard
Squad log-map tangents (hemisphere-align via dot<0 → Inv, relative quat via
FUN_10009a10 multiply, log = atan2(|v|,dot)/|v|·v, TCB-weighted, Exp → A/B
at key+0x48/+0x58; endpoints via CompAB(null,·,·)); at/above → tangent =
value[7..9]·2π (angle-axis export form).
DATA CHECK (measured over the WHOLE corpus, every rot spline in all 8
.zeu files, 2026-08-22): all quat values unit-norm (tolerance 1e-3), and
max |Δ[6]| = 0.3714 (slierten.zeu 'blobs' key 1) ≪ 2π ⇒ the 2π branch and
nonzero spins are UNREACHABLE for all shipped scenes. Port = plain Squad +
Ease; keep the dead branches documented, not implemented; keep the corpus
assert in the port's asset bake.

### Script event value carrier

SetParam (slot 6, e.g. ZeusPlay 0x10001ad0): entry type 0/1 → copy dword
(float/int), 2 → cAxStr assign, 3 → copy dword (bool); the "value" argument
is a cAxStr whose first dword doubles as the raw bits for non-string types.
Slot 7 = SetParamByName(name, value): linear search then slot 6.

## Material system (Axiom) — read 2026-08-22

`?Set@@YAXEE@Z` @ 0x10001450 — global render-state mini-DSL used by plugins:
Set(1,v): stage1 COLOROP → 0:DISABLE(1) 1:ADD(7) 2:MODULATE(4);
Set(2,v): both stages ADDRESS → 0:CLAMP(3) else WRAP(1);
Set(3,v): CULLMODE → 0:NONE(1) 1:CCW(3) 2:CW(2);
Set(5,v): ALPHABLENDENABLE on/off.

`cAxMaterialManager::SetMaterial(idx)` @ 0x10004ad0 (idx −1 = no-op):
material struct: +8 primary tex id (−1 → SetTexture(0,NULL)), +0xc
secondary tex id (−1 → stage1 COLOROP DISABLE + SetTexture(1,NULL)),
+0x19 modulate flag: secondary bound with COLOROP **ADD(7) by default,
MODULATE(4) when set** (the material-script `envmodulate` keyword),
+0x18 additive flag: ZWRITE off + ALPHABLEND on + SRCBLEND=ONE +
DESTBLEND=ONE when set, else ZWRITE on + blend off; +0x1c raw D3D
CULLMODE value passed straight to SetRenderState(22,·).
`calcenv` is NOT stage state — it is geometry-side: Zeus c3dObject::CalcEnv
computes the second UV set from normals (see CalcEnv section), feeding TEX2
of the universal FVF. FUN_10004c10 = rotate-xor string hash (name lookups).

`cAxTextureManager::SetTexture(idx)` @ 0x10009ac0: each cAxTexture carries
its own STAGE number at +0xc (the material-script `primary`/`secondary`
keyword → stage 0/1) and surface at +0x20; flags at +8: bit1 = has-alpha,
and binding an alpha texture AUTO-ENABLES ALPHABLENDENABLE +
SRCBLEND=SRCALPHA + DESTBLEND=INVSRCALPHA as a side effect. SetMaterial
then binds each of its textures to that texture's own stage.

`cAxPicture` dispatches on extension: JPG, **PNG** (supported but unused by
the demo), PCX.

**PCX-as-alpha, CONFIRMED at FUN_10005190 @ 0x10005190** (spot-checked
directly against the binary 2026-08-23, because the plugin spec for `anim`
rests on it): the 8-bit PCX loader builds ARGB as
`pixel = (0xff - paletteIndex) << 24 | 0x00ffffff` — the palette is read
(0x300 bytes) but **discarded**, every texel is white, and the palette
INDEX becomes inverted alpha. So every `.pcx` in the pack is a pure alpha
mask tinted at draw time by the vertex diffuse colour; index 0 = opaque,
index 255 = transparent. Applies to the anim sprite frames and to
backgr/kaleido `alphaname` masks. The JPG decoder is statically linked into Axiom (canonical
Huffman table builder seen around axiom-decomp.c:9863 region) —
identify it when porting (browser JPEG decode + MAE check against ffmpeg is
the likely port strategy, as with lost vegas).

### Texture pipeline (cAxTexture::Create @ 0x10008d50 + enum callback
### FUN_100084b0)

Source kept as full 32-bit RGBA copy at this+4. Surface: DDSD flags
0x101007 (+TEXTURESTAGE), square-if-caps-bit-0x20, pow2-if-caps-bit-0x2
(the 2014 patch forces pow2 always), clamped to max dims
[0x1004c094/98]. Creation flags (param_4): bit0 clear → managed +
**5 mipmap levels** (dwMipMapCount=5, filled by surface blits); bit1 →
alpha format; bit2 → low-alpha format; bit4 → system memory.
EnumTextureFormats callback FUN_100084b0 picks per class the format with
the HIGHEST dwRGBBitCount ≤32 (alpha class also requires DDPF_ALPHAPIXELS
and tie-breaks equal-depth candidates by alpha-mask popcount — more alpha
bits win). On 32-bit-capable hardware all three globals resolve to
ARGB8888 → the port can use plain RGBA8 textures, no 16-bit dithering to
emulate. **CORRECTED 2026-08-24: MIPFILTER IS SET, and the mips are live.** An earlier
pass here concluded "MIPFILTER is never set anywhere seen so far (D3D7
default NONE) — mips exist but are unused". That was wrong, and the port
believed it and created no mip levels at all. Axiom's device setup
(FUN_10008570) does it once for both stages:

```
1000891a  push 0x2      ; D3DTFP_POINT
1000891c  push 0x12     ; D3DTSS_MIPFILTER
1000891e  push 0x0      ; stage 0
10008923  call [edx+0x94]           ; IDirect3DDevice7::SetTextureStageState
1000892e  push 0x2 / push 0x12 / push 0x1   ; and again for stage 1
```

(+0x94 is SetTextureStageState on the D3D7 device vtable, consistent with the
+0x50 SetRenderState and +0x64 DrawPrimitive used everywhere else.) So the
chain is sampled with POINT selection between levels and LINEAR within one —
GL's LINEAR_MIPMAP_NEAREST.

`nomipmap` is a KEYWORD ANYWHERE in a texture declaration's token list, not a
fixed column: the parser at 0x1000750b walks the remaining tokens, and on a
match clears the flag byte at [ESP+0x5c] and consumes the token, everything
else accumulating into the path. That byte is pushed straight into AddTexture
at 0x100075c6 and DEFAULTS SET, so a declaration that says nothing gets mip
levels. Only the three credits RING textures opt out; every other texture in
the pack is mipmapped. The anim sprite path passes it false, so PCX sprites
are not.

Measured when the port started building them (225 samples): kaleido's mean
luma went from 1.23x the reference to 1.03x and its "something scales the
whole frame" issue cleared. Two variants were tried and rejected. Capping the
chain at Axiom's 5 levels (dwMipMapCount=5) changes nothing measurable but is
kept because it is what the engine does. Filling the levels by POINT sampling
— the literal reading of "filled by surface blits", since a 2:1 stretch-blit
on that hardware point-samples — scores WORSE (median r 0.9159 vs 0.9181), so
box filtering is used. That is a measurement, not a reading of the binary: the
Blt's filtering is a driver behaviour and is not in this executable.

## Launcher settings (demo.exe FUN_00401280)

sAxiomSettings defaults set before the dialog: +0 dataFile "nowhere.stv"
(the pack name is a SETTING, not hardcoded in Axiom), +4 title
"n o w h e r e   3STATE   Takeove…", +8 icon, +0xc device=−1, +0x10 0
(windowed?), +0x14 −5 (?), +0x18 **640**, +0x1c **480**, +0x20 **32 bpp**.
Setup dialog (resource 0x66, DLGPROC 0x00401060) may override; the shipped
default mode is 640×480×32 — the port's native resolution. ("dx7 req." per
info.txt; capture is 4:3.)

## Port plan sketch (2026-08-22)

Substrate: `productions/lost-vegas/web/js/minid3d7.js` (1588 lines) already
covers Nowhere's entire D3D surface — SetRenderState/SetTexture/
SetTextureStageState/SetTransform/DrawPrimitive/DrawIndexedPrimitive/
Clear/BeginScene/EndScene, row-major matrices, [0,1] depth, CW front,
BGRA colors, sampler-object stage state. Nowhere is minid3d7's SECOND
consumer → per METHOD this is the trigger to promote the shim to shared
runtime (TODO.md already lists it). Needed extension: FVF **0x252**
(XYZ|NORMAL|DIFFUSE|TEX2, 44-byte stride) — since Zeus never enables D3D
lighting, the normal is unread by the pipeline (env UVs are CPU-baked into
TEX2 by CalcEnv), so the shim just accepts the stride and skips the
attribute. 0x244 already supported.

Module layout (mirroring lost-vegas web/js):
- kernel: canvas 640×480, `<audio>` with sound.vic (MP3) — clock =
  audio.currentTime×1000 (== FSOUND_Stream_GetTime semantics).
- script.js: parse script.txt (grammar per Translate section): #define/
  #include/REGISTER/texture/material/sound + ms events in file order.
- effects/: one module per srx plugin implementing {load(), draw(),
  setParam(), command()}; per-effect wall-clock phase (performance.now
  deltas × 0.001 × speed — NOT the audio clock; speed default 30).
- zeus.js: .zeu parser (done: parse-zeu.mjs — port to browser), cSpline
  (TCB spec above), cScene render pipeline incl. the double-render quirk,
  CalcNormals (averaged non-unit), CalcEnv, cCamera look-at+projection.
- materials.js: material registry, two-stage setup per SetMaterial spec.
- Assets: ship unpacked/stv files directly (JPGs decoded by browser — MAE
  check vs original decoder once identified; PCX needs a small decoder).

## Open questions / next steps

1. ~~`.zeu` grammar~~ DONE · ~~vec/scalar spline evaluation~~ DONE (TCB =
   Max SDK verbatim, see cSpline section). Remaining in Zeus: GetQuat /
   CompAB quaternion details (Squad + spin lane — port from disasm),
   CalcNormals smoothing, CalcEnv texgen formula, cCamera::CalcMatrix (fov
   units, aspect, roll), c3dObject::Render(bool) two-pass semantics +
   bucket→material state, FUN_10004410 (second matrix chain) composition,
   and what sets the min-color clamp byte DAT_10014f71.
2. ~~Clock source~~ DONE · ~~event dispatch + value carrier~~ DONE.
   Remaining script-side: cAxDemo::SetupScript parsing (how #define/
   #include/REGISTER become the event table), WriteEffects (dev leftover?).
3. ~~Plugins~~ — DONE, ALL 14 SPECIFIED. kubus/backgr/ZeusPlay above;
   the other 11 in `plugins/` (see `plugins/README.md` for the index, the
   scene-by-scene map and the cross-cutting findings). Remaining plugin-side
   work is porting, not reading — except the handful of TODO-from-disasm
   items each spec flags.
4. Axiom side still to read: cAxMaterialManager Set/SetMaterial (what
   `Set('\x05',N)` does, texture stage setup for calcenv/envmodulate),
   cAxTexture upload path (pow2 rounding, the 2014-patched branch),
   cAxPicture JPG/PCX decoding (which decoder? strings suggest intel jpeg
   lib or custom — check), cAxSystem device setup (the setup dialog,
   windowed/fullscreen, resolution).
4. ~~Diff party vs 2014 Axiom.dll + sound.vic~~ — DONE, see "2014 patch".
5. x87 audit (tools/x87-audit.mjs) before porting any numeric behaviour.
6. ~~Capture alignment~~ — DONE (piecewise, see above). Remaining: nothing
   in the capture covers show < 0.09 or > ~205.5.
7. Resolution/settings: demo.exe setup dialog contents; what mode did the
   party run use? (info.txt says "dx7 req."; capture is 4:3.)
8. Wine oracle (tools/winebox) — the demo runs under DX7; check whether the
   winebox stack from energia/wonder can host it for draw-stream recording.

## Two residuals that the BINARY does not explain (2026-08-24)

After the capture-geometry calibration, two parts still sit well below their
ceiling. Both were chased to the end of what the executables can settle, and
both are recorded here so the next pass does not repeat the reading.

### credits — 0.582/0.678/0.857 against ceilings 0.804/0.730/0.999

The score collapses in a narrow window ~5–6 s into EACH of the three
instances and recovers by ~8 s. That window is exactly where
`scroll = phase/75 − 2` crosses zero, i.e. where the credit text sweeps across
the sphere and the letterforms are magnified hugely. errmap puts the error on
the letterforms themselves and nowhere else. `phase.mjs` reports NO MATCH
ANYWHERE over ±3 s, which rules out a timing error and is also what a
scroll-only error would look like — so the scroll was re-read too.

VERIFIED against credits.srx, all of it, none of it wrong:

- swirl @0x10001560 instruction by instruction: `fpatan` = atan2 (the fix in
  842d0de), `d = 1 + 2·|xs|·pow(r, e)` with `_CIpow(base=ST1, exp=ST0)`,
  the ±π/2 branch, the wrap-and-reflect `a' = (a−π)/d + π`, `asin(asin(...))`.
- every constant read out of the .rdata: 1/360 @0xa1e0, exponent
  1.2000000476837158 @0xa1d8, d-base 1.0 @0xa1d0, bounds ±π/2 @0xa1c8/c0,
  0.8 @0xa1a0, 0.25 (f64) @0xa198, 0.5 @0xa190, 1.8/2.4/1.2/0.1, π, 2π.
- scroll = phase·(1/75 @0xa1e8) − (2.0 @0xa1e4).
- ms→phase = 0.001 @0xa164 (byte-verified, like all fourteen).
- the loop cursor: [ESI+0xcc0] IS the cursor, advanced 0x2c per iteration, so
  the `EDI`/`EDX` split writes u1 and v1/diffuse to the SAME vertex. (It reads
  like a bug and is not.)
- object names and lookup: GeoSphere01 → exponent 1.2, GeoSphere02 → 1.5;
  both buckets use the `bol` material, Rectangle01 the `ring` material.
- meshes really are drawn twice per frame (the pass flag is never read), which
  the port reproduces, so the additive double-accumulation is not the cause.

WHAT IS LEFT is the letter POSITIONS: ours are more widely spaced than the
capture's (stroke centres ≈75/180/265 px against ≈90/170/250 at creditssrx
local 5.867). Nothing in the plugin accounts for it. The untested suspects are
outside the binary: the sphere textures are 512x64, and cAxTexture::Create
squares/pow2s a surface according to CAPS BITS OF THE PARTY MACHINE'S CARD
(square-if-0x20), which is not knowable from this executable — a 512x64 image
resampled into 512x512 and then mip-selected differently would move exactly
this. A Wine oracle (open item 8) would settle it; measurement alone cannot.

### kubus — 0.691/0.693 against a ceiling of 0.846, plus a colour cast

100 nested wireframe cubes, ~1200 additive line segments a frame: a dense
moiré, where a sub-pixel difference in line rasterisation decorrelates the
whole frame. errmap finds the error evenly spread (middle 82%, bottom 82%,
top 67%) rather than in any region, which is that signature and not a
geometry fault.

VERIFIED against kubus.srx: the plate builder FUN_100019a0 vertex by vertex
(both 5-vertex LINESTRIPs and the 8-vertex LINELIST corner order, which the
port had carried a FIDELITY NOTE about as unreconstructed — it is
reconstructed now and it matched); primitive types 3/3/2; the colour pack
(×−255 for a/r/g, ×+255 for b, `d − EDI`, and the 32-bit wrap, which JS
reproduces exactly because + and × are congruent mod 2^32 below 2^53);
WORLD = Rx(a)·Ry(a)·Rz(a) with `out = A·B` row-major, from the three inline
matrices and FUN_10001c20's argument order; a = phase·(1/30) stepping by
`rotation` per plate; plates 1..cubes.

The new castDelta metric measures a real colour deviation (0.265, noise floor
0.088): our blue runs ~37% low (B 12.9 vs 17.6) while R and G are within 4%.
That is NOT explained by the packed vertex colour, which is 0xFDE6E138
(A 253, R 230, G 225, B 56) and verified above. It remains open.
