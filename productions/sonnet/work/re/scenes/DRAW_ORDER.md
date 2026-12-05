# Sonnet — submission order, and the traversal the port does not have

Opened 2026-08-22 out of issue #50, "scene 4 — beach / sunset: ground / beach is
missing". It is not missing. The port submits the ground, and the geometry is
identical to the original's — what differs is **where in the frame it is
submitted**, and the reason is a scene-graph traversal the port never modelled.

Measured with the D3D8 draw-stream oracle (`re/oracle/targets/drawstream.py`)
against the port (`tools/record-minid3d8-draws.mjs`), compared by
`tools/compare-drawstream.mjs`. See `tools/DRAWSTREAM.md` for the contract.

## 1. What is NOT wrong

At 0x151f, obj 7, both sides submit **the same 171 draws**. Identical
vertex-count multiset:

    {6:6, 12:128, 90:32, 768:1, 5766:1, 23040:1, 23814:2}

and identical pass structure — reflection (world-matrix Y negated) is draws
0–66, main pass 67–170, on both sides. Nothing is missing, nothing is extra, no
primitive type or stride differs.

This is worth stating plainly because the port also *measurably* draws ground:
bottom-third luma 149.8, `groundTex true`, 83 quads, and identical under the new
default, `?quality=original` and `?texscale=2` alike. Every cheap check says the
ground is there. It is. It is in the wrong place in the stream.

## 2. What is wrong

| | original | port |
|---|--:|--:|
| terrain (23814v) in the reflection pass | draw 0 | draw 0 |
| terrain in the MAIN pass | draw **136** | draw **67** |

    original main pass:  6 6 12x...  5766 768  [23814]  23040 6 90x32
    port     main pass:  [23814]  6 6 12x...  768 5766  23040   90x32

69 draws early. Two smaller transpositions ride along: `5766`↔`768`, and a `6v`
draw against the `90v` block.

Order is not cosmetic in a fixed-function pipeline. Every prop and grass draw the
original places between 67 and 136 is composited against the ground in the
opposite direction, under z-writes and alpha blending.

## 3. The mechanism — mask and mode routing

`FUN_00406004` (the main pass) walks the scene graph **four times**, with
different masks:

    FUN_00405f8b(root, 2,   t, 0);      ; the LIT passes
    FUN_00405f8b(root, 0xc, t, 1);
    FUN_00405f8b(root, 2, 0.0, 0);      ; trailing, unlit
    FUN_00405f8b(root, 4,   t, 2);

and `FUN_00405f8b` routes each node on the node's OWN flags (`node[0x29]`, i.e.
`+0xa4`) — not on its material:

```c
if ((mask & flags) != 0) {
  if ((flags & 4) == 0)  { ...normal draw... }
  else if (mode == 0)      FUN_0040520d(node);
  else if (mode == 1)      FUN_004050ed(node, t);
  else                     goto normal_draw;
}
```

MEASURED by hooking `FUN_00405f8b` and tagging every draw with the walk that
issued it (`--scenes 4`, scene 4):

| traversal | draws | terrain? |
|---|--:|---|
| reflection — mask `0xc`, mode 1 | 0–66 (**67**) | yes, at 0 |
| main — mask `0xc`, mode 1 | 67–132 (**66**) | **no** |
| main — mask `0x4`, mode 2 | 133–169 (37) | yes, at **135** |

Two things fall straight out. **Only three traversals emit draws**, not four —
the mask-2 walks contribute nothing in this scene. And **the main pass's first
walk is exactly one draw shorter than the reflection's**: that missing draw is
the terrain, which reappears in a later walk.

The terrain node carries **bit 4**. Mask `0xc` matches it (`0xc & 4`), but at
mode 1 it is routed through `FUN_004050ed` rather than drawn; under mask `0x4`
at mode 2 it falls through to the normal draw. The reflection pass differs
because it **suppresses the flare first** — `flare->+0xac = 0` immediately
before `FUN_00408dfc`, restored to 1 after — so the same node is handled
differently in the two passes.

So the asymmetry is real and is *in the original*. The port cannot reproduce it:

```js
#drawAll(d3d, reflected) {
  for (const m of this.meshes) drawMesh(d3d, m);
}
```

One walk, registration order, and the `reflected` parameter is **accepted and
ignored** — which is why the port is necessarily symmetric across the two passes
while the original is not.

The collapse was known about. The comment at the main-pass call site says it
outright: "`#drawAll` collapses the four masked passes into one traversal, so the
bracket has to be closed here instead." It was known to change **lighting** —
that comment exists because the ribbons saturated to white without a
compensating bracket. What was not known is that it also changes **submission
order**, and nothing in the pixel metrics could have attributed that: scene 4's
median RMSE is unremarkable and every direct check says the ground is drawn.

## 4. What a fix needs

Not a reordering of `this.meshes`. Three pieces:

1. **Model `+0xa4` node flags** on the drawables. `scene7.js:1553` already
   records the default is 8 (`[esi+0xa4] = 8` @0x404322, "neither builder
   overrides it"), so most meshes are bit-3 only and the interesting ones are
   the exceptions.
2. **Replace `#drawAll`'s single walk** with `FUN_00406004`'s traversal
   sequence, honouring mask and mode — including the `FUN_004050ed` /
   `FUN_0040520d` routing for bit-4 nodes.
3. **Reproduce the reflection pass's flare suppression**, since that is what
   legitimately makes the two passes asymmetric.

⚠ This moves every draw in every scene. It wants its own full-sweep A/B and
probably a re-bless, the same shape of landing as the fixed timestep (bc08221).

**A good check on whether the mask assignment is right:** the two smaller
transpositions in §2 should resolve *together with* the terrain. If they do not,
the masks are wrong — which makes them a test rather than loose ends.

## 5. Related, and probably the same bug

`#51` reports "in ours clouds are visible that are not visible in the original".
The decompile shows the sky being hidden by exactly this flag mechanism —
`if (flags & 0x200) cloudMesh.flags |= 2` before the refraction render target,
cleared after — which is the same `+0xa4` byte this section is about. A mesh the
original hides for one traversal and the port draws unconditionally would
present precisely as "visible when it should not be".

Not yet measured. Scene 5's stream is only 16 draws and has no reflection pass,
so it is a much cheaper place to confirm the mechanism than scene 4 was.

---

# Scene 5 — 70 fewer leaves, and where the stream parts

Same instruments, different scene. Issue #52/#53, "leaves are in different
positions", at 0x1916 (show 264.5 s).

## The measurement

Both sides submit **14 draws** for obj 8 and thirteen agree on primitive type
and vertex count. The branch mesh matches **exactly** at 8184 vertices — the
figure ORACLE.md validated for scene 2's tree — so the tree generator is not
broadly wrong. One mesh differs:

| | vertices | leaves (4 verts each) |
|---|--:|--:|
| original | 10920 | **2730** |
| port | 10640 | **2660** |
| deficit | 280 | **70** |

"Different positions" understates it. There are seventy fewer, and a generator
that emits a different number consumes a different number of RNG draws, so
every leaf after the first divergence moves.

## It is a STREAM difference, not an off-by-one

Leaf emission is stochastic — `meshgen.mjs`'s tree builder runs
`TREE.LEAF_TRIES` (16) attempts per ring and emits when
`rand() < TREE.LEAF_THRESHOLD` (4000 of 32767, ~12 %). Seventy fewer successes
out of ~22,000 tries is not a loop bound; it is the shared LCG arriving in a
different place.

## Where it parts

Oracle build seeds, all eight real scenes from image seed 1:

    scene 0  0x1f818a28      scene 4  0x90b31246
    scene 1  0x71224a04      scene 5  0xd1adf447
    scene 2  0x2d4f124f      scene 7  0x42165e3c
    scene 3  0x2e4e9b0b      scene 8  0xabe15a5b

Scenes 0–4 reproduce `fixtures/scenebuild/scenes_0_1_2_3_4` **exactly** —
recorded in an earlier session, before the draw-stream work — so the
instrumentation does not perturb the build and the emulator is reproducible
across sessions. ORACLE.md records those boundaries matching the port.

With the branch mesh also agreeing, that places the divergence **inside scene
5's own build**. Something specific to that scene consumes RNG differently: its
tree parameters, or the order it draws them in.

## What is still needed

The port's per-scene exit seeds, to confirm scene 4 leaves both sides on
`0x90b31246` and scene 5 does not. The port does not expose them:
`buildSceneN(d3d, opts)` DEFERS the build, so constructing the scenes from a
page probe consumes no RNG at all — measured, the state stayed at `0x00000001`
through all eight. A hook is needed inside the build, not around it.

## ⚠ There is no scene 6

The demo builds Landscape indices **0,1,2,3,4,5,7,8** — eight scenes through
nine object slots, read off the `scene*.js` `new Landscape(d3d, sceneIdx,
{objIndex})` calls. Index 6 is never constructed, and building it consumes RNG
the original never consumes. `--scenes 0,1,2,3,4,5,6,7,8` reads like the
thorough option and silently corrupts every seed comparison downstream;
`drawstream.py` now rejects it.

---

# The RNG divergence — what is measured, and what is not

`#51`, `#52` and `#53` are one bug (see above): everything RNG-derived in scene 5
differs while everything descriptor-derived matches. This section records how far
the hunt for *where* the stream parts actually got, including a probe that turned
out to measure nothing.

## Cloud parameters — the same bug as the leaves

At 0x173c the cloud scroll is draw 0, two full-screen layers, 8 vertices.

| | original | port |
|---|---|---|
| layer 0 / 1 colour | `0xff3f3f3f` / `0xff7e7e7e` | identical ✅ |
| layer 0 UV span | **3.1468** | 2.2040 |
| layer 1 UV span | **2.4685** | 1.0658 |

The colours are exactly right, so the grey ramp and the alpha are faithful — the
alpha was the obvious suspect and it is innocent. The UV **span** is `p0`, since
`FUN_0040f27e` lays the quad out as `(u*p0, v*p0) … ((u+1)*p0, (v+1)*p0)`, and
`p0` is drawn from the shared LCG at build time:

```js
const s  = F(F(MG.rand01() * K.CLOUD_UV_SPAN) + 1.0);   // rand01()*4 + 1 -> [1,5)
```

Both sides land inside the legal range. They are different draws from a diverged
stream, not a mis-transcribed constant. Clouds tiled at a different scale is
exactly "a different tint of orange, and clouds visible that are not in the
original": same texture, same greys, different pattern.

## ⚠ A probe that measured nothing

Rebuilding the scenes inside an already-booted page — `MG.srand(1)`, then each
`buildSceneN(d3d)` followed by `build()`, reading `MG.randState()` between —
produced seeds that disagreed with the oracle at EVERY scene, including scene 0,
which contradicts ORACLE.md's recorded match. The right conclusion was to
distrust the probe, and it was then measured directly:

**a warm rebuild of scene 0 consumes 240 RNG draws. A cold one consumes
344,078,249.**

The texture cache is already populated, so texgen draws nothing the second time.
The probe was self-consistent — the same value twice — which is precisely why
self-consistency is not evidence of correctness.

Getting the port's real per-scene seeds needs a hook INSIDE the cold boot, not a
rebuild after it.

## A lead worth checking: the gap is one shadow bake

Walking the LCG from seed 1 and recording where each observed state falls:

    240             port, warm rebuild of scene 0   (i.e. nothing)
    344,078,249     oracle scene 0 exit
    1,417,885,946   PORT at __scenesReady
    1,419,983,994   oracle scene 8 exit

The gap between the port's final state and the oracle's is **2,098,048** draws.
One shadow bake is **2,097,152** (`2 × 65536 × 16`, the count scenebuild.py pins
and fast-forwards in closed form). The two differ by **896**.

That is close enough to be worth chasing and not close enough to assert: the
oracle appears to fast-forward one more bake than the port performs, or the port
skips one. If so the divergence is not in a generator at all — it is in how many
landscapes run the bake.

⚠ **These counts are modulo the LCG period** (2³² = 4,294,967,296), so any of
them may be short by whole wraps. The two above are only comparable because they
are near neighbours; **per-scene deltas derived from this table are ambiguous and
must not be used.** The scene exits do not even come out monotonic, which is the
tell.

---

# The RNG hunt, and where it actually stands

⚠ **Read this before trusting the scene-5 numbers above.** The leaf and cloud
findings are real measurements of two streams, but WHOSE stream is wrong is not
settled, and one measurement in the set is provably inconsistent.

## Both sides, at the same semantic point

The port already records the shared-RNG state around each scene's shadow bake,
for its warm store (`js/warmstore.js`, `manifest.shadows[] = {sceneIdx,
streamEntry, streamExit}`); `?warm=record` exposes it on a COLD boot. The oracle
records the same point by hooking `FUN_0040e923`. Directly comparable.

| scene | port entry | oracle entry (1st bake) | |
|---|---|---|---|
| 0 | `0xec790f32` | `0x89d29c2f` | differ |
| 1 | `0x803d556a` | `0x7b4ba91d` | differ |
| **2** | `0x8b6be7d9` | `0x8b6be7d9` | **EXACT MATCH** |
| 3 | `0x70d500cf` | `0x3b7d0100` | differ |
| 4 | `0x442310eb` | `0x8ae9e52c` | differ |
| 5 | `0xacbe7a07` | `0x44887db1` | differ |
| 7 | `0xc0887601` | `0x9611cbd8` | differ |
| 8 | `0xe772cd8b` | `0xb3098f45` | differ |

**Scene 2 matches exactly, on entry AND exit, while every neighbour is hundreds
of millions of draws away.** Two LCG streams that part do not re-converge. So
one of these measurements is not measuring what it appears to. That is the
first thing to resolve; everything else here is provisional until it is.

## Three hypotheses tested and killed

* **A missing shadow bake.** The gap between the port's `__scenesReady` state and
  the oracle's scene-8 exit is 2,098,048 draws against a bake of 2,097,152 — off
  by 896, which looked like a smoking gun. It is not. Counting 2²¹-advances
  between each side's own entry and exit gives **2 bakes for scenes 0–5 and 7,
  1 for scene 8, on BOTH sides**. The `terrainOpt8` gate is faithful:
  `param_14 = (desc[0x4f] & 0x100) != 0` is bit 8, which is what the port reads.
  The apparent coincidence was the modulo-2³² ambiguity already flagged above.

* **Build ORDER.** `js/scenes.js` runs nine constructors and then a loop of
  `build()`, while this target interleaved ctor/build per scene — and
  `scenes.js` itself warns that "the shared RNG stream makes build ORDER part of
  the spec". Fixed to match, and it changed **nothing**: the emulator reports
  `constructed 8 objects, seed 0x00000001`. The Landscape constructors draw no
  random numbers at all, so the interleaving never mattered.

* **The missing `Border` object.** `objects[2]` is constructed before every scene
  and it both draws from the stream and RESEEDS it (`srand(4000)`,
  `srand(5000)`, `scene_camera.js` ~135). The oracle never built it. Added
  (`FUN_00406539`, `BORDER_CTOR_VA`) — it leaves the seed at `0xb0737aef` rather
  than 1, and scene 0's build STILL exits at `0x1f818a28`. **The scene builds
  are seed-independent**; they reseed internally. Kept in the target because it
  is the faithful sequence, but it is not the divergence.

## What that leaves

The difference is in draws consumed INSIDE a scene's own build, before its
shadow bake — texgen, terrain, trees. Not in the surrounding sequence, not in
the bake gate, not in build order.

## ⚠ A probe that measured nothing

Rebuilding the scenes inside an already-booted page (`MG.srand(1)`, then
`buildSceneN(d3d)` + `build()`, reading `randState()` between) disagreed with the
oracle at every scene, contradicting ORACLE.md. The probe was wrong, not the
record: **a warm rebuild of scene 0 consumes 240 RNG draws where a cold one
consumes 344,078,249** — the texture cache is already populated, so texgen draws
nothing. It returned the same numbers twice, which is exactly why
self-consistency is not evidence of correctness.

Use the warm-store record (`?warm=record`) instead. It is a cold boot and the
port maintains it for its own purposes.

---

# ⚠ WHAT THE ORACLE CAN AND CANNOT ANSWER

> **CORRECTED 2026-12-04 — the diagnosis below is wrong; the scoping it led to is lifted.**
> The event replay always worked: probed in the emulated object, `m8` fires at 0x1500
> and `+0x145` reads 1. Time never advanced, for two reasons in the harness:
>
> 1. `set_clock` patched the code at `0x402f01` and Unicorn kept executing its FIRST
>    translation (writes of 100, 200, 300 returned 100, 100, 100), so the clock read 0
>    forever. Fixed by flushing the translated block (`uc.ctl_remove_cache`) and
>    reading the clock back after every patch.
> 2. The time base `+0x0c` was 0: the FACTORY (`FUN_00402e4e`) stores 30.0f there
>    before calling slot 0, and the oracle called slot 0 on a zeroed allocation, so
>    `dt = elapsed / (1000 / 0) = 0` even with a working clock.
>
> With both fixed the beach at 0x151f gives fog **0xFFBCA1B2** (ramp t ≈ 0.30) against
> the port's **0xFFBDA1B1** — no longer 0xFFC8C8FF. The remaining ±1 in R and B, in
> opposite directions, fits truncation (ftol) where the port rounds: open, not fixed.
> Per-draw state and vertex data ARE comparable now, with one caveat: the port
> captures SETTLE_MS (half a row) later than the position it is given, so time-evolved
> values need the oracle at the port's songMs, not its position.
> Every drawstream fixture was re-recorded on the fixed harness, tagged per pass.
>
> **The §3 table is mis-attributed too.** The traversal tag was never cleared when
> `FUN_00405f8b` returned, so draws issued AFTER the scene pass kept the last walk's
> mask/mode. With tags ended at each call's return (and the issuing node read from
> the `+0xa4` access), the beach at 4 frames shows: reflection pass, walk 3 (mask
> 0xc, mode 1), 67 draws from flag-8 nodes starting at node 64; main pass, walk 3,
> 66 draws starting at node 65; and **37 draws outside any pass** — the Landscape's
> render tail (5766, 768, 23814, 23040 vertices…). There is no "mask 4, mode 2"
> traversal of the terrain: of 167 nodes only one has bit 4 (node 164, the Flare,
> FUN_00405082 sets `+0xa4 = 4`). The 64 flag-1 nodes and the flag-2 node 166 issue
> no draws. So #50 is: the original draws those meshes AFTER FUN_00406004 returns,
> and the port draws them inside `#drawAll`. The port tags every #drawAll draw with
> the walk its node flags route it to (scene7.js `walkFor`), and the comparer pairs
> walk by walk and counts the tail separately.


Scoping statement for everything above. Learned by getting it wrong twice.

`targets/drawstream.py` replays the script and steps a clock, but **its
time-evolved state does not advance correctly**. Demonstrated at the beach:

| | fog colour at 0x151f | implied ramp `t` |
|---|---|---|
| port | `0xFFBDA1B1` | **0.30** |
| oracle | `0xFFC8C8FF` | **0.00** |

The m8 sunset ramp is `R = 163t + 200(1-t)`, `G = 71t + 200(1-t)`,
`B = 255(1-t) + t`, `t += dt*0.002`. m8 fires at 0x1500; 0x151f is 31 rows
later, i.e. 152 steps at 30 Hz, so `t` should be **0.303**. The port is right to
three decimals. The oracle never armed `flag145` — its event replay reaches the
object but does not take effect.

So:

* **VALID** — draw counts, primitive types, vertex counts, stride, submission
  ORDER, pass structure, and the traversal tagging. All structural, none of it
  depends on a ramp.
* **NOT VALID** — per-draw render STATE and VERTEX DATA. That is why
  `compare-drawstream.mjs` reports "vertex-data agreement 0/171": the oracle's
  ramps sit at t=0 while the port's have advanced, so every position, colour and
  UV differs for a reason that is the harness's, not the port's.

Two conclusions I drew and then had to withdraw, both from this:

1. **"The fog colour is wrong (pink vs blue)"** — no. The port's ramp matches
   the disassembled formula and the elapsed step count exactly. The difference
   is the oracle's un-advanced `t`. (The pink cast FIXLOOP_LOG reports against
   the VIDEO is a separate, still-open question — this oracle cannot speak to
   it until the event replay works.)
2. **"The misordered terrain is why the beach looks missing"** — no. With
   z-test and z-write on, the submission order of OPAQUE geometry cannot change
   the image. Fixing the order left obj 7's median at 30.61, unchanged. See the
   commit for `#drawAll`.

**Next, for anyone continuing:** fix the event replay first. Until `m8` arms
`flag145` in the emulated object, no per-frame comparison from this target means
anything, and the leaf/cloud findings above — which are BUILD-time and so not
affected by ramps — still carry the separate caveat about stream position.

## 2026-12-05 — the sky and the terrain, from the oracle's tail tags

The walk-tagged fixtures (all eight scenes, `walk.in`) settle two placements the port had wrong:

- **The cloud sky is not a scene-graph child.** In every cloud scene the original issues its
  1350/48-vertex draw *outside* any FUN_00406004 pass, after the flare marker: FUN_00408eef
  draws it explicitly (`if (desc[0x50] & 2) (+0xa8)->vtbl[1](0)`, decomp line 383). The port
  pushed it onto `this.meshes`, i.e. drew it inside both walks. Now `#drawSky` in the tail.
- **The terrain is drawn in registration order (first)** in every walk except the main pass
  of a `hiResWater` scene (desc[0x4f] & 0x2000, the beach), where line 373 draws it in the
  tail instead. The port had generalised the beach to "terrain last in every main pass",
  which painted over everything lying on the ground — scene 2's dandelion heads, visible in
  the reference capture, were invisible. Restoring the order costs scene 2 medianR
  0.9099 -> 0.8879 (the heads now render, slightly out of phase with the capture), and the
  baseline was re-blessed for it on the user's decision.

Still open, from the same comparison: the flare's marker/readback/sprite sit at the very end
of the port's frame, where the original has marker (372) -> hiResWater terrain (374) ->
curtain (378) -> readback (381) -> sky (383) -> sprite (387) -> precip (391) -> ribbons (396);
the port draws glitter before the water surface (the original: water 350, glitter 353);
scene 2 lacks one 720-vertex draw; scene 5's walk orders its 30-vertex meshes first and
builds 15960 vertices where the original has 16380. The port's draws after the original's
last one are objects 0/1 (the recorder never skips them), not scene divergences.

## 2026-12-05 (later) — status of that open list

- **Flare marker / readback / sprite, glitter vs water:** fixed in db63169. The render tail
  is now the original's order (water -> glitter -> marker -> hiResWater terrain -> curtain ->
  readback -> sky -> sprite -> precip -> ribbons). See FLARE.md round 3.
- **Scene 2's missing 720-vertex draw:** the dandelion STEM. The original issues it, and it
  does not show. The authentic path skips it on purpose. Accepted divergence, documented in
  DANDELIONS.md ("the stem draw IS issued").
- **Scene 5's walk order:** the trees are now built before array B, as FUN_00407983 does.
- **Every scene build's PRNG stream:** matches the emulated original at every builder and
  texgen entry in scenes 0-5, 7, 8 (9b2c79d, d8ff63f). Method: `__bakeProbe` in the port,
  builder + texgen entry hooks in `targets/drawstream.py`, compared seed for seed.
- **Scene 5's tree height** (y 10.75 vs 11.5): the texgen output quantiser truncated where
  the original rounds (FUN_00414dbe, frndint + fistp). Fixed in ebf699d. Heightmaps and
  terrain heights are now the original's.
- **Scene 5's leaf count** (16176 indices vs the original's 16380): an ORACLE artifact.
  `targets/drawstream.py` built scenes 0..N and then replayed the rendered object's setup
  events, which include m3, the build itself (FUN_00409acb case 3). So it built the rendered
  scene a second time from the post-build stream, and every fixture drew a different random
  instance of its scene. Hooking every FUN_00409d45 call showed two trees in one "scene 5"
  run: 1348 leaves at load (the port's count), 1365 in the rebuild. The replay now skips m3,
  and all nine fixtures were re-recorded. Scene 5 at 0x173c now agrees on every draw.
- **apitrace:** tested and negative on this host; see `work/re/oracle/ORACLE.md`
  ("apitrace under winebox"). The draw-stream oracle (`targets/drawstream.py`) is the
  instrument that replaced it.

## 2026-12-05 (evening) — scene 8 by eye

Scene 8's RMSE (~23.3) was first read as the authentic build's distance from the capture.
**The frames said otherwise:** the port's ice carried dense, hard-edged marble stripes where
the capture has broad, soft swirls. Every other input was checked against the emulated
original at 0x241f first: terrain vertex bytes identical, render state and texture
matrices identical, the stage-1 sphere-map texture within 1 in 3 values, and the stage-0
ground bake within 2 in every value. (Correction, same day: the ground bake's
difference is not scattered noise. It is one-sided: the port is +1 in about 99.5% of
its RGB values. That is a systematic rounding bias, too small to explain the stripes,
but still OPEN.) The textures were dumped from `d3d8fake`'s backing
store (creation-order id 98/99) and read back from GL on the port side. That left the
shim. Its camera-space normal for `D3DTSS_TCI_CAMERASPACENORMAL` used the plain
WORLD*VIEW, not its inverse transpose, so the world scale (2,1,2) ran the sphere map 4x too
fast. Fixed in b788889 (minid3d8_test.html §9 holds it).

Still open in scene 8: during the fade around local 39.7 s (capture 407.45 s) the port is
brighter than the capture (frame mean 108 vs 83) with the same geometry. That is a fade
level or timing difference, not yet investigated. Also open: the port's camera appears
about 0.5 s ahead of the capture in this scene.
