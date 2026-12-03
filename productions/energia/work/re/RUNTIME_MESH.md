# Energia's runtime mesh: the two records, and how they link

Recovered 2026-08-24 while chasing the missing streak pass (`productions/energia/work/re/archive/ENERGIA_WINE_ORACLE_PLAN.md (superseded)`).
Written down because **the two records collide at both `+0x18` and `+0x24`**, and
that collision caused two wrong readings before it was noticed. Check the STRIDE
in the loop you are reading before trusting an offset.

## The owning object

Allocated by `FUN_0041a8b0` (vtable `PTR_FUN_00437994` slot 4), which sizes every
array from three counts:

| field | meaning |
|---|---|
| `+0x300` | VERTEX array — `operator_new(count << 6)`, stride **0x40** |
| `+0x304` | vec3 array — `malloc(count2 * 0xc)` |
| `+0x308` | `operator_new(count3 << 5)`, stride 0x20 |
| `+0x30c` | FACE array — `operator_new(count3 * 0x3c)`, stride **0x3c** |
| `+0x354`, `+0x358` | `operator_new(count3 * 6)` |
| `+0x360` | vertex count |
| `+0x364` | count2 |
| `+0x368` | face count |
| `+0x2cc` / `+0x2d8` | dedup accumulator array (stride 12) and its count |

## VERTEX record — stride 0x40

| offset | meaning |
|---|---|
| `+0x18..+0x20` | unit direction, **three floats** |
| `+0x24..+0x2c` | position |

`FUN_0041b490` draws the streak pass straight off this: `glVertex3f(pos)` then
`glVertex3f(pos + S * dir)` with `S` = the float at `0x00440a38` = **500.0**.

## FACE record — stride 0x3c

| offset | meaning |
|---|---|
| `+0x00..+0x08` | **three POINTERS** to the corner VERTEX records |
| `+0x18..+0x20` | **three POINTERS** to shared 12-byte normal vectors, one per corner |
| `+0x24..+0x2c` | the face normal, normalised |

`FUN_0041abf0` builds the linkage and pins both strides in one expression:
`faceIndex * 3 * 5 * 4` = 60 for the face slot, `vertexIndex << 6` = 64 for the
vertex pointer stored into it.

## How normals are built — `FUN_0041adc0`

1. `0x41ae90`-`0x41af3d`: cross product of two edge vectors, sum of squares,
   `FSQRT`, `FDIVR` by the double at `0x004371b0` (**1.0**), scale, store to the
   face's `+0x24`. Stride `ADD ECX,0x3c`.
2. `0x41b1a2`-`0x41b1ea`: for each corner, linear-search the accumulator list at
   `+0x2cc` comparing componentwise `FABS(acc[i] - faceNormal[i])` against the
   double at `0x004379b0` = **0.0001**. All three inside tolerance merges into that
   entry; otherwise `0x41b200` appends a new one. `0x41b263` records the corner's
   group index. **So faces group by NORMAL SIMILARITY, not by `faceFlags`.**
3. `0x41b333`-`0x41b3a9`: walk the face's three corner pointers; a null one gets
   `operator_new(12)` initialised to that face's own normal (a flat fallback); then
   normalise each in place.

## The open gap

**Nothing read so far writes the VERTEX record's float `+0x18`.** Step 3 normalises
through the FACE record's corner pointers; the vertex array is the UV-SPLIT render
array (210 entries for `kurwa2_.exp`'s 200 positions, matching `texcoordCount`), and
whatever builds it decides which corner's normal a split vertex inherits.

That gap matters because the measured streak directions match **no** recomputed
vertex-normal rule: unit-weighted 7.93 deg, area-weighted 8.25, `faceFlags`-grouped
8.59, `buildWonderVertexNormals` 7.93, nearest incident face 10.13, radial 16.53 —
and 144 of 192 vertices sit in a tight band under every one of them, merely shifted.
The port does NOT re-triangulate (`exp.js:160-168` reads face indices straight from
the file), so the mesh data is not the difference.

Known consumers of the vertex array, neither of which writes `+0x18`:
`FUN_0041b490` (the streak pass) and `FUN_0041b8c0` (reads `FMUL [EAX+0x18]`).

## 2026-12-03 — what the port does meanwhile (OBSERVED, not recovered)

The streak pass is in the port (`shared/sunflower/js/exp-renderer.js` `normalLines`), drawing
from the ORIGINAL's own directions: `productions/energia/work/tools/extract-normal-lines.mjs`
reads the LINES segments off a recorded call stream (kurwa2_/freak: window s60, kurwa: s90) into
`web/data/normal-lines.json`. Render-vertex ORDER is recovered: one per distinct (position,
texcoord) corner pair in first-appearance order through the face list (32 of 32 starts checked;
the call-stream gate now holds every segment in s90). The rule that writes vertex `+0x18` is
still the open gap above; when it is found, the data file goes.

Also settled from the same windows: these scenes are lit on the CPU (`FUN_0041b8c0` writes
vertex colours from `+0x18`; the trace has a COLOR_ARRAY and no `glEnable(GL_LIGHTING)` anywhere
in 56–157). The port's GL lighting is a stand-in; colour is not held by any gate yet.
