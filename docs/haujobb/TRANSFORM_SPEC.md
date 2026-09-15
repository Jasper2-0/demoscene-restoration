# The Haujobb node transform, read from Genoaux.exe

Everything below was read out of `Genoaux.exe` on 2026-08-27 and is kept in
[`re/eval.c`](re/eval.c), [`re/camera.c`](re/camera.c) and [`re/drawers.c`](re/drawers.c).
Addresses are Genoaux VAs; **do not assume they resolve in another production's
executable** — the older files in `re/` come from Moments.exe.

This is the spec a renderer implements, and **it is implemented**: the evaluator is
`shared/haujobb/js/track.js` and the node composition is `shared/haujobb/js/scene.js`.
Both are held against the engine's own composed node matrices by
`shared/haujobb/test/matrices-vs-trace.mjs` — median residual 3.1e-7 over two
recordings covering the first-key endpoint, both interior formulas and the last-key
endpoint. An earlier evaluator in `hjb.js` got rotation and both endpoints wrong; it
was kept unused until this one was gated and deleted on 2026-09-15.

---

## 1. What a node produces

Each node holds a composed 4×4 at `+0x54` and a position at `+0x48`. The draw pass
(`FUN_00412e20` opaque, `FUN_00412eb0` blended) does nothing but replay it:

```
glPushMatrix()
glMultMatrixf(node + 0x54)
if (visible() && node[0x2e] == 0) draw()
recurse into children
glPopMatrix()
```

So the whole of "animation" is: build that matrix from three tracks.

### Matrix layout at `+0x54` — column-major, GL order

| offset | element | value |
|---|---|---|
| `+0x54 +0x58 +0x5c` | m0 m1 m2 | column 0, scaled by **sx** |
| `+0x60` | m3 | `0` |
| `+0x64 +0x68 +0x6c` | m4 m5 m6 | column 1, scaled by **sy** |
| `+0x70` | m7 | `0` |
| `+0x74 +0x78 +0x7c` | m8 m9 m10 | column 2, scaled by **sz** |
| `+0x80` | m11 | `0` |
| `+0x84 +0x88 +0x8c` | m12 m13 m14 | position (also mirrored at `+0x48`) |
| `+0x90` | m15 | `1.0` |

Scale is applied **per column**, i.e. `M = R · diag(sx, sy, sz)` — scale first, then
rotate. `glMultMatrixf` takes this verbatim; no transpose.

---

## 2. The three tracks

A node samples, at show time `t`:

| track | node offset | sampler | result |
|---|---|---|---|
| position | inline (cursor `+0x2c`, keys `+0x38`, count `+0x3c`) | cubic Hermite | 3 floats → `+0x48` |
| **rotation** | `+0xd4` | `FUN_00408740` | quaternion → the 3×3 block |
| scale | `+0xf4` | `FUN_00414ab0` | 3 floats → the column scales |

`FUN_004153c0` is the same sampler for a lone scalar (the camera's fov and roll).

### 2a. The keyframe cursor

Every sampler shares one preamble: a **stateful** index, advanced forward while the
next key's frame is `<= t`, then walked back while the current key's frame is `> t`.
It is stored back into the track. A stateless binary search reaches the same segment
for monotonic time; the cursor exists so sequential playback is O(1).

**Early-out:** if `nkeys == 1`, or the cursor sits on the last key, return that key's
value with no interpolation. The TCB slots of a single-key track hold exporter
garbage — this is why trusting them corrupts the simplest tracks.

### 2b. Hermite, for scalar and point3

Tangents are **not** computed at sample time. They were written onto each key at load.

```
u  = (t - a.frame) / (b.frame - a.frame)
u2 = u*u ;  u3 = u2*u

value = (u3 - u2)         * b.inTangent
      + (3*u2 - 2*u3)     * b.value
      + (2*u3 - 3*u2 + 1) * a.value
      + (u3 - 2*u2 + u)   * a.outTangent
```

Runtime key layout — scalar: `+0x04` frame, `+0x1c` in, `+0x20` value, `+0x24` out.
Point3: `+0x04` frame, `+0x1c…` in, `+0x28…` value, `+0x34…` out.

---

## 3. Rotation

### 3a. The primitive — slerp (`FUN_00409140`)

```
θ = acos(dot(a, b))            // via the CRT, argument arrives in ST0
out = a · sin(θ(1-u))/sin(θ)  +  b · sin(θ·u)/sin(θ)
```

**No shortest-arc sign flip.** The engine does not negate `b` when the dot product is
negative. Preserve that; adding the usual guard changes the animation.

There is also **no guard for θ → 0**. `sin(θ)` in the denominator is undefined for
identical quaternions, and the decompile shows no special case. An implementation has
to choose something; returning `a` is the limit, and that choice must be recorded as
a deviation rather than passed off as the original's behaviour.

### 3b. The evaluator (`FUN_00408740`) — six slerps, three levels

Over the four control points of the segment — `value[i]`, `out[i]`, `in[i+1]`,
`value[i+1]` — de Casteljau, **with the same `u` at every level**:

```
q0 = slerp(value[i],  out[i],     u)
q1 = slerp(out[i],    in[i+1],    u)
q2 = slerp(in[i+1],   value[i+1], u)

r0 = slerp(q0, q1, u)
r1 = slerp(q1, q2, u)

result = slerp(r0, r1, u)
```

This is plain de Casteljau on a cubic quaternion Bézier — **not** the `2u(1−u)` outer
parameter that textbook *squad* uses.

Runtime rotation-key layout: `+0x04` frame, `+0x08` tension, `+0x0c` continuity,
`+0x10` bias, `+0x1c…` in-tangent quaternion, `+0x2c…` value quaternion, `+0x3c…`
out-tangent quaternion. On disk the key is still the 40-byte
`{frame, tcb[5], quat[4]}` the reader already parses, quaternion in **(w, x, y, z)**
order — the tangents are built at load.

### 3c. The load-time tangent precompute (`FUN_004082d0`)

Three cases:

| keys | behaviour |
|---|---|
| 1 | nothing written; the evaluator's early-out returns the value |
| 2 | `key0.out = slerp(q0, q1, (1 − t0)·⅓)`; `key1.in = slerp(q1, q0, (1 − t1)·⅓)` — **note the reversed pair** on the second |
| ≥3 | first key → `FUN_00408a40`, interior → `FUN_00408b40`, last → `FUN_00408ac0` |

**Endpoints, transcribed:**

```
first.out = slerp(q_first, q_next,  (1 − tension) · (bias·continuity + 1) · ⅓)
last.in   = slerp(q_last,  q_prev,  (1 − tension) · (1 − bias·continuity) · ⅓)
```

with `tension`, `continuity`, `bias` read from that key. Note `last.in` slerps from
the last quaternion **toward** the previous one — the argument pair is swapped
relative to `first.out`.

**Interior — transcribed.** `FUN_00408b40` writes `key[i].in` (`+0x1c`) and
`FUN_00408e40` writes `key[i].out` (`+0x3c`); the caller runs them over
`i = 1 … n−2`. Both build the same two neighbour points and differ in exactly two
places:

```
A = slerp(q[i], q[i−1], (bias + 1) · (−⅓))
B = slerp(q[i], q[i+1], (1 − bias) · (+⅓))

adj(r) = (r − ½)·(1 − |continuity|) + ½
wIn    = (tension − 1) · adj( dtPrev / (dtPrev + dtNext) )
wOut   = (tension − 1) · adj( dtNext / (dtPrev + dtNext) )     <-- NOT the same ratio

in [i] = slerp(q[i], slerp(A, B, (1 + continuity)/2), +2·wIn)
out[i] = slerp(q[i], slerp(A, B, (1 − continuity)/2), −2·wOut)
```

**The two time ratios are complements, not a shared term.** `FUN_00408b40` divides by
`dtPrev`, `FUN_00408e40` by `dtNext`. They coincide exactly when keys are evenly
spaced, which is why using `dtPrev` for both passed every check until a recording
reached the *second* segment of a track keyed at 0/1500/3001/4000 — 1500 against 1501
differ by 3.3e-4 in the ratio and about 1e-5 in the resulting matrix. The scalar
precompute (`FUN_004150f0`) has the same asymmetry.

The `+2` and `−2` are literal constants in the binary (`_DAT_0043cc28 = −2`), and the
continuity sign flips between the two. **That the pair are exact mirrors through
`q[i]` is the check that this transcription is coherent** — in and out tangents
should be, and nothing in the reading was arranged to make them so.

Sanity, with all TCB zero and uniform key spacing: `ratio = ½`, so `w = −½`, giving
`out[i] = slerp(q[i], C, +1) = C` and `in[i] = slerp(q[i], C, −1)`, the reflection of
`C` through `q[i]`. Textbook, and it falls out rather than being imposed.

**One mercy:** every TCB float in every multi-key track across all 252 corpus files is
`0.0`. With `tension = continuity = bias = 0` the endpoint weights above both collapse
to `⅓`, and the interior weights collapse likewise. The formulas still have to be
implemented, but **no shipped scene can exercise the TCB terms**, so they cannot be
validated against this corpus either — implement them, and do not claim they are
verified.

---

## 4. Quaternion → matrix, with a √2 pre-scale

Before building the matrix, **all four quaternion components are multiplied by
√2** (`1.41421354`). That is what removes the factor of 2 from every product below —
`2xy` becomes `x'y'`.

With `q' = √2·(w, x, y, z)` and scales `(sx, sy, sz)`:

```
m0  = (1 − y'² − z'²) · sx      m4  = (w'z' + y'x') · sy      m8  = (z'x' − w'y') · sz
m1  = (y'x' − w'z')  · sx      m5  = (1 − x'² − z'²) · sy    m9  = (x'w' + z'y') · sz
m2  = (w'y' + z'x')  · sx      m6  = (z'y' − x'w')  · sy     m10 = (1 − x'² − y'²) · sz
```

Transcribe the signs exactly. This is the transpose of the convention many references
print, and "fixing" it inverts every rotation.

---

## 5. The camera (`FUN_00410e90`)

```
glMatrixMode(GL_PROJECTION); glLoadIdentity();
gluPerspective(fovTrack(t) · 360/π, aspect, near, far);
gluLookAt(eye, target, up);          // up rotated by the roll track
glMatrixMode(GL_MODELVIEW); glLoadIdentity();
```

Two consequences:

- **`gluLookAt` lands on GL_PROJECTION**, and MODELVIEW is identity at the start of
  every layer. The view lives in the projection matrix. Put the camera in the
  modelview and the picture looks right until something *reads* the modelview —
  lighting and sphere-map texgen, both of which this family uses.
- The `glMultMatrixd` that `WINEDEBUG=+opengl` logs as a bare pointer is
  `gluPerspective`'s output, so it is four scalars, not sixteen opaque doubles.
  Counted: 865 `glMatrixMode(GL_PROJECTION)` against 864 `glMultMatrixd`, one per layer.

The `360/π` factor is measured (`_DAT_0043cd78 = 360`, `_DAT_0043cd70 = 1/π`). Reading
it as "the track holds a half-angle in radians and this yields the full angle in
degrees" is **inferred**, not established.

The eye position comes from the camera's own point3 track; the target is a separate
node linked **by identical name**, sampled through its own update.

---

## 6. How to verify an implementation

Do not verify this by re-reading the decompile. The engine's own answers are
recordable:

`tools/winebox/record-apitrace.sh` on `Genoaux.exe` yields the composed node matrices
in full — `WINEDEBUG=+opengl` logs `glMultMatrixf`'s argument as a pointer, but
apitrace serialises the pointed-at floats:

```
159190 glMultMatrixf(m = {0.992547, -0.01590634, -0.1208195, 0, …})
159197 glMultMatrixf(m = {1, -0, 0, 0, …, -723.9492, -3.875, 22.97601, 1})
```

That is ground truth for the whole chain at once — cursor, Hermite, tangent
precompute, de Casteljau, √2 pre-scale, column scaling and layout. An implementation
that reproduces those matrices in submission order is right for a reason that can be
pointed at; one that does not can be diffed element by element, offline, before a
pixel is rasterised.

Recorded 2026-08-27: 1,487,318 calls over a 70 s capture at `[mp3]` offset 0, and a
second run at offset 100. Together they cover show frames **0..4000** — all three
segments of a track keyed at 0/1500/3001/4000 — so the first-key endpoint, both
interior formulas and the last-key endpoint are each exercised. Median residual
3.4e-7 over 55 scene layers. `tools/winebox/extract-matrices.mjs` turns the dump into a per-frame,
per-layer artifact — measured on that recording: **240 frames, 1,680 layers, 17,280
node matrices**, with each layer's `gluPerspective` projection and `gluLookAt` view
kept separate from the node transforms.

**Each node's matrix is submitted three times per layer.** The extracted stream shows
groups of six repeating three times in an 18-matrix layer, and it matches the three
functions that emit `glMultMatrixf` — `FUN_00412c90`, `FUN_00412e20` (opaque) and
`FUN_00412eb0` (blended). A port that submits each node once will not be wrong on
screen, but it will not line up against this artifact either; pair against one pass,
or reproduce all three.

Pair **by submission order**, never by matrix content: several of these nodes are axis
aligned and agree to several decimals, so content-pairing would match the wrong node
and read as success.

---

## 7. Mesh geometry, and the one material that generates its own UVs

The engine compiles each mesh into a display list, binds a vertex array, and per face
corner emits a texture coordinate then `glArrayElement(index)`. So geometry is an
**ordered corner stream**; UVs sit on the corner, not the vertex, and a port must
expand to three independent vertices per face rather than index them together.

**`.HJB` does not flip V.** `.OB3` does, and borrowing that convention would be
wrong: 26 of Genoaux's 28 compiled lists reproduce exactly with the UVs as stored,
and **zero** reproduce with `1 − v`.

**The other two are sphere-map texgen.** `Twist.HJB`'s material carries
`Galaxies.bmp` in **map slot 9** rather than slot 1, and its display list holds one
single texture coordinate — `(0.7498, 0.5)` — repeated for all 21,168 corners. That
is the stale current texcoord, because the engine submits none. The trace says why:

```
glTexGenf(coord=GL_S, pname=GL_TEXTURE_GEN_MODE, param=GL_SPHERE_MAP)
glTexGenf(coord=GL_T, pname=GL_TEXTURE_GEN_MODE, param=GL_SPHERE_MAP)
glEnable(GL_TEXTURE_GEN_S) · glEnable(GL_TEXTURE_GEN_T)
```

Its index stream still matches the file exactly. So: **a material whose map is not in
slot 1 means enable sphere-map texgen and upload no UVs.** `minigl` already provides
`texGenSphereMap`, so the substrate needs nothing new. This closes the "what the
engine does with slot 9 is unread" question from the triage.

### Vertex normals — computed at load, and only where they are needed

`.HJB` stores no normals. The rule was decided against the values the original
submitted (596 sampled vertices of `Twist.HJB`'s torus, from apitrace):

| candidate | worst error |
|---|---|
| **summed unnormalised cross products, file winding** | **1.72e-7** |
| summed unnormalised cross products, flipped winding | 2.00e+0 |
| summed *normalised* face normals, file winding | 1.73e+0 |
| summed *normalised* face normals, flipped winding | 2.00e+0 |

```
normal[v] = normalise( Σ over incident faces of cross(b − a, c − a) )
```

Each face is therefore weighted by twice its area, which is what an unnormalised
cross product carries. Normalising each face normal first is **not** a subtler
smoothing — it is wrong by order one.

**Only two of Genoaux's 28 compiled display lists carry normals**, one per corner,
and both are the sphere-map pair: `GL_SPHERE_MAP` derives its coordinates from the
normal and the eye vector, so a texgen mesh needs them and an unlit textured mesh
does not. A port does not need general normal computation, only normals for texgen
meshes.

(`extract-lists.mjs` reported `hasNormals=false` for those two lists until
2026-08-27: it never parsed `glNormal3fv` at all and read the vertex array, which is
empty on the array path. Fixed; it now counts the calls.)

## 8. Textures

The engine uploads its textures in the order `script.txt`'s `[textures]` section
lists them, and both flags are visible in the recorded call stream.

| flag | upload sequence |
|---|---|
| `nomipmap` | one `glTexImage2D` at level 0 |
| *(none)* | `glTexImage2D` level 0, then `gluBuild2DMipmaps` — which re-uploads level 0 **again** and then every level down to 1×1 |
| `fullscreen` | **four** uploads: 512×256 **RGBA** tiles, at its position in the list |

**`fullscreen` changes how a texture loads, not whether.** GL 1.1 has no
non-power-of-two textures and 640×480 is neither, so `End_Titles.jpg` is split into
four 320×240 tiles, each uploaded into a 512×256 RGBA texture, at exactly its
position in `[textures]` — after Galaxies, before Star.

**The overlay draws them as a 2×2 grid in screen space.** At the tail of
`FUN_00406df0`, when a part's overlay name is not `standard`:

```
glMatrixMode(GL_PROJECTION); glPushMatrix(); glLoadIdentity();
glOrtho(0, width, 0, height, -1, 1);
… four textured quads, each covering one screen quadrant, at z = -1 …
glPopMatrix();
```

with UVs running to `s = 0.625` and `t = 0.9375` — which is `320/512` and `240/256`,
the used corner of each tile. Lighting, depth test, depth writes, culling and blending
are all off.

Four *other* 512×256 RGBA uploads precede every script texture: those are
`render2texture`'s targets, and they are a different thing at the same size.

**This entry was wrong for one commit**, and the way it was wrong is worth keeping:
filtering the upload sequence to RGB made the fullscreen tiles invisible, and the
absence was written up as "never uploaded". Formats belong *in* the comparison, not
as a filter applied before it.

**Materials name `.bmp`, the script ships `.jpg`.** A material's map path reads
`D:\Textures\Black.bmp` while the shipped file is `Black.jpg`; resolution is by
basename with the extension replaced, case-insensitively (the engine opens
`data\Star.jpg`, the archive holds `Data/Star.jpg`, and the script uses a third
casing). Reading each JPEG's real dimensions is what makes a wrong resolution visible
in the sequence rather than only at the first rendered frame.

Four 512×256 **RGBA** uploads bracket the sequence; those are `render2texture`'s own
targets, not script textures, and are told apart by format (`GL_RGBA` vs `GL_RGB`).

## 9. The `tunnel` drawer

`FUN_00404650`, shared with `droid1`/`droid2` through a mode flag. It sets its own
projection (`gluPerspective`), draws to `GL_BACK`, disables lighting, depth test,
depth writes and culling, blends `(GL_SRC_ALPHA, GL_SRC_ALPHA)`, and replays
`STAR.OB3`'s display list once per instance.

```
glTranslatef(0, 0, 36000)                 base depth
for ring in 0..119:                       120 rings
    glPushMatrix; glTranslatef(0, 0, -600 * ring)
    for i in 0..3:                        4 instances per ring
        glPushMatrix
        glTranslatef(x, y, 100 * i)       x,y from sin/cos of the instance phase
        glRotatef(a,  0, 0, 1)            a  steps by  45 per instance
        glRotatef(90, 0, 1, 0)            constant
        glRotatef(b,  0, 0, 1)            b  steps by 360 per instance
        glRotatef(c,  4, 5, 7)            c  steps by 230; axis is UNNORMALISED
        glScalef(s, s, s)                 uniform
        glColor3f(r, g, b)
        glCallList(STAR.OB3)
        glPopMatrix
    glPopMatrix
```

**Provenance, per fact, because it is not uniform.** The ring count 120 has two
independent sources: it is `_DAT_0043c958`, used as the loop bound in the decompiled
drawer, and it is what the recording shows. The −600 ring step likewise appears
literally in the decompile as `iVar3 * -600`. Everything else in the table above —
the `(4, 5, 7)` axis, the 45 / 360 / 230 angle steps, the 100-unit sub-step, the
36000 base — is **measured from the recording only**: these are integer immediates in
the instruction stream rather than pooled float constants, so scanning `.rdata`
cannot see them and their presence in the decompile is not independently confirmed.

`(4, 5, 7)` is not normalised, and GL normalises the axis itself. Pass it as it
stands rather than pre-normalising — the values are the fingerprint.

**The placement, recovered.** Every constant is a double in the binary:

```
phase(ring, i) = time + ring·0.4291845 + i
radius(i)      = ((2000 − 250·i) + 3000) · 0.5
x = (cos(phase·0.7856145) + 0.5·cos(phase·3.142458)) · radius(i)
y = (sin(phase·0.7856145) + 0.5·sin(phase·3.142458)) · radius(i)
z = 100·i                     within the ring
```

The two frequencies are exactly **4:1** (`3.142458 / 0.7856145 = 4.0000`), which is
what makes each ring four-lobed rather than circular.

**The per-ring phase step hid behind the period.** Fitting each ring separately gave
steps of 8.42698, −31.562 and 80.407 — apparently unrelated, until you notice the
placement repeats every `2π/0.7856145 = 7.9976` in phase, so each fit is only
determined modulo that. Reduced, all three collapse to **0.4291845**, a constant
already sitting in the binary.

Verified: one fitted time phase reproduces all 8 sampled rings × 4 instances — 64
constraints against 1 unknown — to a relative error of **6.3e-7**.

**What is not derived.** The four rotations step by 45, 0, 360 and 230 degrees per
instance and those steps are checked, as is the unnormalised `(4,5,7)` axis. Their
per-frame BASE angles are time-dependent, are not derived, and the drawer takes them
from its caller — `tunnel-vs-trace` says nothing about them.

The gate exists now because there is something to compare. While the effect was only
recorded and specified, a check would have asserted the recording against itself.

## Constants

| symbol | value |
|---|---|
| `_DAT_0043cc20` | `1/3` |
| `_DAT_0043cc24` | `−1/3` |
| `_DAT_0043cc28` | `−2` (the out-tangent mirror) |
| `_DAT_0043c658` | `1/2` |
| `_DAT_0043c668` | `3.0` |
| `_DAT_0043c71c`, `_DAT_0043c548` | `1.0` |
| `_DAT_0043cc90` | `√2` (the quaternion pre-scale) |
| `_DAT_0043cd78`, `_DAT_0043cd70` | `360`, `1/π` |
