# anim.srx — sprite frame-loop overlay plugin

Read 2026-08-22/23 from `re/anim-srx-decomp.c` + `re/anim-srx-disasm.txt` +
raw binary (`originals/threestate/3s-nowhere/anim.srx`, base 0x10000000).
Script instances: animtext / animscale / animshooter / animbanner /
animmeter / animsignal (all `REGISTER <inst> anim`), layer 2 overlays,
speed 12, zpos 0, per-instance tlx/tly.

## 1. GetName / object

- `GetName` @ 0x10001a80 copies `"anim"` (0x1000a30c).
- `GetEffectInterface` @ 0x10001a20: `new(0xdfc)` → ctor FUN_10001000.
  **Object size 0xdfc.** Not zero-initialized (MSVC new) — see quirk §6.
- Description string: "displays an picture on the screen" (sic — shared with
  the picture plugin; anim is clearly derived from picture.srx's source).

### Object layout (derived part; base per NOTES.md)

| offset | member |
|---|---|
| +0x00 | vtable → 0x10008128 |
| +0x04/0x08/0x0c | name / instance / help cAxStr |
| +0x10 | u8 loaded | +0x14 f32 SPEED | +0x18 u8 RUN | +0x1c i32 LAYER |
| +0x20/+0x24 | param count / command count |
| +0x28 | u32 lastTimerMs | +0x2c | f32 phase |
| +0x30 | param table 100×0x14 | +0x800 | command table 100×0xc |
| +0xcb4 | i32 frameCount |
| +0xcb8..0xcf3 | cAxStr frameName[15] (4 B each) |
| +0xcf4..0xd2f | i32 texId[15] (texture-manager indices) |
| +0xd30 | cAxStr filename | +0xd34 | cAxStr material (registered, **never used**) |
| +0xd38..0xd44 | f32 colora, colorr, colorg, colorb |
| +0xd48 | f32 zpos |
| +0xd4c/0xd50 | f32 tlx, tly | +0xd54/0xd58 | f32 brx, bry |
| +0xd5c/0xd60 | f32 tlu, tlv | +0xd64/0xd68 | f32 bru, brv |
| +0xd6c..0xdfb | 4 × 36-byte vertex, FVF 0x244 (XYZRHW\|DIFFUSE\|TEX2) |

## 2. Ctor (FUN_10001000) — params, defaults, commands

Base ctor FUN_10001ab0 registers SPEED(f32, 1.0) / RUN(bool) / LAYER(int);
derived ctor then sets **SPEED default = 30.0** (0x41f00000) and registers
(param index = registration order, used by script SetParam):

| idx | name | type | offset | default |
|---|---|---|---|---|
| 0 | SPEED | 0 f32 | +0x14 | 30.0 (script sets 12) |
| 1 | RUN | 3 bool | +0x18 | 0 |
| 2 | LAYER | 1 int | +0x1c | 0 (script sets 2) |
| 3 | material | 2 str | +0xd34 | "" — **dead, Draw ignores it** |
| 4 | colora | 0 f32 | +0xd38 | 1.0 |
| 5 | colorr | 0 f32 | +0xd3c | 1.0 |
| 6 | colorg | 0 f32 | +0xd40 | 1.0 |
| 7 | colorb | 0 f32 | +0xd44 | 1.0 |
| 8 | zpos | 0 f32 | +0xd48 | 0x3f7fff58 = 0.99998999 (script sets 0) |
| 9 | tlx | 0 f32 | +0xd4c | 0.0 |
| 10 | tly | 0 f32 | +0xd50 | 0.0 |
| 11 | brx | 0 f32 | +0xd54 | 640.0 — **overwritten every Draw** |
| 12 | bry | 0 f32 | +0xd58 | 480.0 — **overwritten every Draw** |
| 13 | tlu | 0 f32 | +0xd5c | 0.0 |
| 14 | tlv | 0 f32 | +0xd60 | 0.0 |
| 15 | bru | 0 f32 | +0xd64 | 1.0 |
| 16 | brv | 0 f32 | +0xd68 | 1.0 |
| 17 | filename | 2 str | +0xd30 | "" |

Commands: 0 = `reset` ("Resets the effect"), 1 = `load` ("Load the
animation"). Ctor also pre-sets the four vertex rhw fields (+0xd78/0xd9c/
0xdc0/0xde4) to 1.0. Help text partly Dutch ("De kleur van de plaat...").

## 3. Vtable @ 0x10008128 (derived; base @ 0x10008168)

| slot | off | addr | role |
|---|---|---|---|
| 0 | +0x00 | 0x10001550 | SetInstanceName (assign cAxStr at +0x08) |
| 1 | +0x04 | 0x10002120 | base helper (shared) |
| 2 | +0x08 | 0x10001e20 | RegisterParam |
| 3 | +0x0c | 0x10001ed0 | RegisterCommand |
| 4 | +0x10 | 0x100015a0 | **Load** |
| 5 | +0x14 | 0x100015c0 | **Draw** |
| 6 | +0x18 | 0x10001ff0 | SetParam(idx) |
| 7 | +0x1c | 0x10001f70 | SetParamByName |
| 8 | +0x20 | 0x10001810 | ExecuteCommand → vcall slot 9 |
| 9 | +0x24 | 0x10001840 | **OnCommand** |
| 10 | +0x28 | 0x10002190 | base helper |
| 11 | +0x2c | 0x10002070 | base helper |
| 12 | +0x30 | 0x100014b0 | dtor (scalar-deleting) |

## 4. Load (slot 4, 0x100015a0)

`loaded=1; lastTimerMs=AxGetTimer(); phase=0.` Called lazily by Draw on the
first RUN frame (the script's `execute load` goes through OnCommand, which
does NOT set the loaded flag — so phase restarts when the effect first draws).

## 5. OnCommand (0x10001840) — only `load` is handled

`reset` is registered but **matches nothing → no-op** (base OnCommand not
called either).

`load`:
1. `cFileSys::OpenFile(filename)` (+0xd30; e.g. `.\anim\shooteranim.txt`).
2. `frameCount=0`; then a `cFile::ReadScriptString` loop appends one entry
   per LINE: ReadScriptString (Axiom @ 0x10001940) copies chars up to the
   next `'\n'`, drops the final char before it (the `'\r'` — files are
   CRLF), advances pos by len+2. Loop: read tok; while pos<size
   { list[count++]=tok; tok=read next }; after the loop the last tok is
   appended once. All six shipped lists end WITHOUT a trailing newline →
   count = exact line count (shooter/scale: 8, text/banner/meter/signal: 4).
   Array capacity 15; names land at +0xcb8+4i.
3. Per entry i: `cAxTextureManager::AddTexture(name=list[i], "primary",
   filename=list[i], false, "ALPHA")` (bool arg is literal 0, PUSH 0 @
   0x10001975), then `texId[i] = texmgr.count-1` (+0xcf4+4i).
4. CloseFile.

### What "ALPHA" + PCX means (Axiom side — the alpha path)

- `AddTexture` (Axiom 0x100098a0): type must be "primary"/"secondary" (else
  MessageBox + exit). Flags built in EBP: "secondary" → bit 0x8 (→ texture
  stage 1); 5th arg == `"ALPHA"` → **bit 0x2 (has-alpha) set WITHOUT loading
  a separate alpha file** (disasm 0x1000996a–0x10009981); a real path in the
  5th arg → bit 0x2 + `cAxPicture::LoadAlpha`.
- `cAxPicture` PCX loader (0x10005190 via RLE/palette reader 0x10005050):
  **the 256-color palette is DISCARDED.** Every pixel becomes
  `ARGB = ((255 - index) << 24) | 0xFFFFFF` — i.e. white RGB, alpha =
  255 − palette index (index 0 = opaque, 255 = transparent). The sprite
  artwork's shape lives entirely in the index values.
- `cAxTexture::Create` (0x10008d50): stores flags at tex+0x8 (bit2 alpha,
  checked by SetTexture), stage at tex+0xc (=flags>>3&1), original w/h at
  tex+0x10/0x14 (256×256 for all 24 anim PCXs — already pow2, so the 2014
  pow2 patch is a no-op here).
- `cAxTextureManager::SetTexture(idx)` (0x10009ac0): if tex has alpha flag →
  `Set(5,1)` + SRCBLEND=SRCALPHA(5) + DESTBLEND=INVSRCALPHA(6); then
  `d3ddev->SetTexture(stage, iface)`.

## 6. Draw (slot 5, 0x100015c0) — fully recovered from disasm

```
if (!RUN) return;
if (!loaded) vcall Load;                      // slot 4
phase += (AxGetTimer()-lastTimer) * 0.001f * SPEED;   // 0.001f @ 0x10008164
lastTimer = AxGetTimer();                     // second timer call

// diffuse: ftol = C truncation toward zero (CRT __ftol @ 0x10002734)
a = ftol(colora * -255.0f);  r = ftol(colorr * -255.0f);   // -255.0f @ 0x10008160
g = ftol(colorg * -255.0f);  b = ftol(colorb * +255.0f);   // +255.0f @ 0x1000815c
diffuse = b - (((a<<8) + r)<<8 + g)<<8;       // == ARGB(trunc(255*colora),
                                              //    trunc(255*colorr), ...g, ...b)
                                              // for params in [0,1]; defaults → 0xFFFFFFFF

// size comes from frame 0's texture, EVERY frame:
tex0 = texmgr[texId[0]];                      // demo+0x1c manager, entry texId[0]*4+4
brx = tlx + (float)tex0.width;                // FILD int at tex+0x10  (=256)
bry = tly + (float)tex0.height;               // FILD int at tex+0x14  (=256)
                                              // (script-set brx/bry are dead)
// quad, FVF 0x244 XYZRHW|DIFFUSE|TEX2, rhw=1 (ctor), z=zpos all 4:
v0=(tlx,tly)  uv1=(tlu,tlv)                   // vertices at +0xd6c, stride 36
v1=(brx,tly)  uv1=(bru,tlv)
v2=(brx,bry)  uv1=(bru,brv)
v3=(tlx,bry)  uv1=(tlu,brv)                   // uv2 fields NEVER written (heap garbage)

frame = ftol(phase) % frameCount;             // signed IDIV remainder; phase>=0
texmgr.SetTexture(texId[frame]);              // → SRCALPHA/INVSRCALPHA + stage0 bind (§5)
Set(5,1);                                     // ALPHABLENDENABLE = TRUE
d3ddev->DrawPrimitive(TRIANGLEFAN=6, 0x244, &v0, 4, 0x18);  // 0x18 = DONOTUPDATEEXTENTS|DONOTLIGHT
Set(5,0);                                     // blend off
```

Net behavior: a 256×256 white-shape sprite at (tlx,tly), alpha-blended
(alpha = 255−PCX index), tinted by colorr/g/b × modulate-with-diffuse
(D3D7 stage-0 default MODULATE(texture,current)), cycling frames at
`SPEED` frames/sec (script: 12 fps) in a `frameCount` loop. z = zpos with
whatever ZFUNC/zwrite state is current (script zpos 0 = nearest).

Timing: phase is wall-clock (AxGetTimer), NOT music-locked; frame index is
absolute (`trunc(phase) % N`), so a speed change rescales the whole
animation position, and phase=0 restarts on first draw after Load.

## 7. Uncertainties / preserved quirks

- **uv2 of all four vertices is uninitialized heap memory** (FVF says TEX2
  but only TEX1 is written). Harmless as long as stage 1 is disabled —
  which depends on the LAST SetMaterial issued by lower-layer effects that
  frame. Faithful port: disable stage 1 unless emulating state leakage.
- Draw sets no filter/address/zfunc states: inherits POINT/LINEAR, WRAP/
  CLAMP, ZFUNC from whatever ran before (contrast backgr, which restores
  LINEAR/WRAP/LESSEQUAL). At 640×480 the quads are 1:1 texels so filtering
  is invisible; port can use either.
- `material` param and `reset` command are dead code (picture.srx leftovers).
- brx/bry/bru-type params: brx/bry recomputed from tex0 dims each frame;
  tlu/tlv/bru/brv are live but script never changes them (full 0..1 range).
- The bool arg to AddTexture (false) — purpose inside Axiom not fully read
  (mip flag suspected); anim always passes 0.
- Base vtable slots 1/10/11 (0x10002120/0x10002190/0x10002070) unread —
  registration/introspection helpers, not used by the runtime dispatch.
