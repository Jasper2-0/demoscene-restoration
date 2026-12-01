# Contour's engine ("ISM") — what the port has to reproduce

Status labels per AGENTS.md. Addresses are VAs in the pinned contour.exe. Reading aids:
`work/tools/ghidra-export.sh` (work/re/out/contour.c, contour.dis; reading aid, never evidence) and
the oracle's value traces (`work/oracle/run.sh` with `CT_D3D_FRAMES`, ctwinmm/d3dtrace.c), which ARE
evidence for what reaches Direct3D.

## Code map (OBSERVED: string references per function, ghidra-export 2026-11-30)

| range | what |
|---|---|
| 0x401000–0x403fff | WinMain (0x402bb0), FILEDAT reader, MP3 player + clock (0x402e00), timeline (0x403840 ctor, 0x403ce0 pass) |
| 0x404000–0x407fff | MP3 decoder (layer 3 only: "layer2 unsupported", "MPEG2.0 unsupported") |
| 0x408000–0x418000 | ISM: a COM-style engine. `CreateISMObject` (0x409270, the exe's one export) → APIs looked up by (`STDAPI`, name): SYSTEM, MSGSYS, TIMER, IMAGE, ISMMATRIX, DISPLAY(+INSTANCE). JPEG loader 0x408e20(path) |
| 0x4186b0–0x420cff | the effects, each in its author's class region (nixfx, bally, TimScene, scid Letters, jace) |
| 0x421000– | MSVC CRT |

## The two threads (OBSERVED, run "threads"; NOTES.md "The oracle")

WinMain's loop runs the TIMELINE (`work/tools/extract-timeline.mjs` → `web/js/timeline-data.js`):
91 events — create / destroy / message an effect instance, start the music. Effects are created
at t=0 and started by message 0x20; later messages 0x9004/0x9005/0x9010/0xa001 are per effect.
A render thread draws every frame: the display manager's frame function 0x415d90 (reached only
through a vtable; Ghidra's auto-analysis missed it — read the listing).

## A frame (0x415d90; OBSERVED against value trace d3d1 frame 201)

1. A display context is created (0x417960 → ctor 0x417ca0): `BeginScene`, then RS ZENABLE=1,
   ZFUNC=LESSEQUAL(4), CULLMODE=NONE(1), TEXTUREMIN=LINEAR(2), TEXTUREMAG=LINEAR(2). Context
   fields: +0x24/+0x28 = 640.0/480.0 (screen size), +0x3c = 0.99 (0x3f7d70a4).
2. For each display layer (linked list at manager+0xc, from the head) not yet drawn this frame:
   ctx.SetMode(1,0) [cull none], ctx.SetMode(5,0) [opaque], ctx.SetTexture(null), two
   `SetViewport2` (0x417c70 sets the layer's source rect +0x50.., 0x417c40 its dest rect
   +0x40..; each recomputes the viewport in 0x417a80), SetMode(3,0) [wrap], SetMode(2,0)
   [no U/V wrap], ctx[3](0.999…), then 0x417820 posts message 0x1001 to the layer's instance,
   which draws itself through the context.
3. Present (0x4179e0): SetTexture(0,null), EndScene, Flip(WAIT), then viewport Clear2 of
   (0,0,640,480) with TARGET|ZBUFFER, colour 0, z 1.0 — the clear is for the NEXT frame.

Layer list operations: add at head (0x415be0: node {next, prev, rect[4], drawn, instance}),
remove (0x415c80), bring to front = move to head (0x4160b0), send to back = move to tail
(0x416130), invalidate a rect (0x415ce0: clears `drawn` on overlapping layers).

## The display context API (vtable 0x434324) — what effects call

| slot | VA | does (Direct3D calls, OBSERVED in the listing) |
|---|---|---|
| 0 | 0x418280 | SetMode(kind, v). kind 1 cull: v 0/1/2 → CULLMODE 1/2/3. kind 2 wrap: bit0 → WRAPU(5), bit1 → WRAPV(6). kind 3 address: v==1 → TEXTUREADDRESS(3)=CLAMP(3) else WRAP(1). kind 5 blend: v==0 → ALPHABLEND(0x1b)=0, ZWRITE(0xe)=1; v==1 → SRC=ONE(2), DST=ONE(2), ALPHABLEND=1, ZWRITE=0; bit 1 → SRC=SRCALPHA(5), DST=INVSRCALPHA(6), ALPHABLEND=1, ZWRITE=0; bit 2 → ALPHABLEND=1, SRCALPHA/INVSRCALPHA, stage0 COLOROP=MODULATE(4) COLORARG1=TEXTURE(2) COLORARG2=DIFFUSE(0) ALPHAOP=MODULATE ALPHAARG1=TEXTURE ALPHAARG2=DIFFUSE, stage1 COLOROP=ALPHAOP=DISABLE(1), ZWRITE=0 |
| 1 | 0x418040 | SetTexture(image): stage 0, the image's texture (0x416070: cached per image) or null |
| 2 | 0x4180a0 | Matrices: PROJECTION(3) = 0x4181f0(near 0.2, far 4000, fovX = fovY = 1.2217 rad) — [cot(fov/2) 0 0 0; 0 cot 0 0; 0 0 Q 1; 0 0 −Q·near 0], Q = far/(far−near); VIEW(2) = the ISMMATRIX camera's 4x4 or identity; WORLD(1) = identity |
| 3 | 0x418030 | +0x3c = v (the z written by the 2D draws) |
| 4 | 0x417da0 | a 2D quad: DrawPrimitive(TRIANGLEFAN, 0x144 XYZRHW|DIFFUSE|TEX1, 4 vertices) |
| 5 | 0x417ef0 | the same with other corners (read before porting) |
| 6 | 0x418550 | DrawPrimitive(TRIANGLELIST, 0x142 XYZ|DIFFUSE|TEX1, 3 vertices given) |
| 7 | 0x4185b0 | 2D triangle: DrawPrimitive(TRIANGLELIST, 0x144, 3), x,y mapped through the layer's scale/offset (+0x14..+0x20), z = +0x3c, rhw 1 |
| 8 | 0x418510 | DrawIndexedPrimitive(TRIANGLELIST, 0x142, verts, nverts, indices, nfaces·3, 0x18) |

The viewport (0x417a80) is computed from the layer's rects; in every traced frame so far it is
(0,0,640,480) with clip (−1, 1, 2, 2) and z (−1, 1).

## Time (OBSERVED in the listing)

TIMER (0x40df70 / 0x40dfc0; 0x40e050): an effect asks for a timer when it starts (message 0x20);
the timer remembers the show clock (0x402e00) then; each frame 0x40e050 reads the clock again and
returns clock − start, which effects store as float32. So an effect's local time is
float32(showSeconds − startShowSeconds), both read on the RENDER thread.

## The jace effects' base class (0x420930, vtable 0x4357a4, "leeg_effect")

Slots: [0] 0x420d90 per-frame entry (time from TIMER into +0x8c, then [9], then [4] unless
+0x90 set); [1] 0x420a40 init (identity 4x4 at +0x20, [6] load textures, [8] allocate geometry,
texture of +0x68 via DISPLAY); [2] 0x420b30 register for messages; [3] 0x420aa0 free; message
handler 0x420b80: 0x20 start (TIMER, DISPLAY register, rect (0,0,1,1), then bring to front if
+0x88==1, send to back if −1), 0x1001 draw (+0x14 = the context; [0]; DISPLAY +0x10), 0x9010 /
0x9011 → DISPLAY front/back, 0x9003 → DISPLAY +0xc, 0x10 destroy. Per effect: [6] textures, [8]
geometry, [9] update. Vertex buffer +0x60 (24-byte XYZ|DIFFUSE|TEX1), index buffer +0x64.

## Resolved since (the effect ports, work/re/effects/*.md)

- Context slot 5 (0x417ef0) is a 2D quad with a uv rect (`Context.quad`), slot 7 (0x4185b0) the 2D
  triangle (`tri2d`); slot 4 has slot 5's corners with fixed UVs (never called by this show).
- The viewport 0x417a80 is ported in full (`Context._viewport`): contlogo's flying layer exercises
  it (clamps compare unsigned; the clip values come from the dest rect's centre on the x87 stack).
- Every message reaches the effect's vtable [5] first (0x420b94); only grid1fx overrides it (0x9005).
- rand() (0x423091) is the multithreaded CRT's: per-thread state. All callers are constructors on
  WinMain's thread at t = 0, so one sequence per show (Show resets it: srand(1) per show).
- bloem and grid1fx chain to the bally base 0x41b360/0x41b060, which never writes +0x78/+0x88/+0x90
  (GlobalAlloc'd heap): they behave as 0 under the oracle (evidence record contour.uninitialised).
- 0x408e80 (colour + alpha JPEG) passes the COLOUR file's size to the alpha decoder: the contlogo
  overlay's alpha stops at row 335 (Assets.imageWithAlpha).

## Drawing it (web/js/engine/backend-gl.js; pixels: work/verify/frames-vs-oracle.mjs)

- The frame ends Flip → Clear2: on WebGL's single drawing buffer the clear is held until the next
  BeginScene (it had wiped every frame).
- 640x480x16: the shim draws into an RGB565 + DEPTH16 framebuffer, blitted at Flip.
- VIEWPORT2 dvMinZ −1 / dvMaxZ 1 is the clip volume's z range: geometry is clipped at z = −w, not 0
  (the opening light blades); the projection's z column is remapped for such viewports.
- WRAPU/WRAPV are IMPLEMENTED (per triangle, the shortest way round the 0/1 seam). The oracle's Wine 8
  does not implement them ("Texture wrapping not yet supported"), so the oracle is WRONG here: Jace's
  bloem/grid1fx/flash write UVs as frac(u + t) per vertex and rely on wrapping; without it the seam
  triangles smear the whole texture and the scroll moves in steps. Reported from the original
  (2026-11-30) and confirmed against the party capture (scene.org contour.avi, bloem at 82 s: no seam
  on real hardware, a seam under Wine, none in the port with wrapping). Matching the Wine oracle had
  looked better (frames-vs-oracle) precisely because the oracle shares the bug; the pixel gate now
  draws with ?wine to stay a test of everything else.
