# Channel 5 Sequence — reverse-engineering notes

- demozoo: https://demozoo.org/productions/26203/
- pouet: https://www.pouet.net/prod.php?which=5591
- party: Mekka & Symposium 2002, PC Demo, released 2002-03-31

**Ported 2026-08-27 as the shared runtime's SECOND consumer.** It renders. The
sections below record what porting it measured; the background is in two places:

- the triage report — [`docs/haujobb/triage/05-satellite.md`](../../../../docs/haujobb/triage/05-satellite.md)
- the cross-production study — [`docs/HAUJOBB_PORT_STUDY.md`](../../../../docs/HAUJOBB_PORT_STUDY.md)

The runtime it uses is [`shared/haujobb/`](../../../../shared/haujobb/README.md),
and it goes through that interface with **no production-specific change to it** —
which is METHOD.md's promotion rule, and what earns the directory its name.

## Why this one was the right second consumer

Not because it was easiest. Because it leans on the half Genoaux does not:

| | Genoaux | Channel 5 |
|---|---|---|
| parts | 2 | **92** |
| layers | 7 | **94** |
| effects | 2 (`render2texture`, `tunnel`) | **none at all** |
| overlays | 1 | **19 distinct, on 77 parts** |
| render-texture layers | yes | none |
| clock | anchors ONCE, free-runs 144 s | reaches the part-boundary re-anchor |

So the scene path, the overlay path, the show clock and the script reader are each
now driven by a production that actually leans on them. Genoaux's clock, in
particular, could never exercise the re-anchor rule `clock-properties` gates.

## What porting it found

**Scene textures were upside down — in BOTH productions.** The engine decodes JPEG
into a Windows DIB and uploads it, and a DIB is bottom-up. Genoaux had rendered
mirrored for a whole session behind green gates, because its UVs were checked against
the recording (right), its uploads were checked for mip choice and order (right), and
the orientation of pixels *inside* a texture is not in the draw stream at all. Every
Genoaux texture is abstract and looks equally plausible either way up. Channel 5's
first frame has a clock face and a paragraph of English. Fixed in
`shared/haujobb/js/textures.js`, whose header carries the reasoning.

The shape of that is worth naming: the second production did not need the interface
**changed**, it needed the interface **corrected**. A gate cannot ask a question
nobody thought to ask; a production whose content can only look right one way can.

**`Start.jpg` does not exist.** Part 0 names it as its `overlayBefore`, and the file
is in neither `Data/` nor `data.rar` nor the `[textures]` list — a dangling reference
in the original's own script. The port skips the overlay, which is what the engine's
own lookup would do. Not a defect to fix.

**The script names one file in two casings.** `Broadcast.jpg` and `broadcast.jpg` are
both `overlayBefore` values and resolve to one texture. `textureKey` already folded
case for the `.bmp`/`.jpg` remap, so this needed nothing — worth recording because it
confirms the folding is load-bearing rather than defensive.

**`Poem.HJB` is single-sourced.** `tools/rarbox/` runs two independent decoders and
cross-checks them; 24 of `data.rar`'s 25 members agreed byte-for-byte and unar
declined this one, so it rests on unrar alone. The manifest is the record.

**Eight scenes in `data.rar` are never scripted** — `LandS`, `LandSW`, `More_N`,
`Print`, `Render_Wheel`, `Test2`, `World1`, `World2` — along with `STAR.OB3`, which
this production carries and never draws (it has no effects). `work/unpack.mjs` keeps
only what `script.txt` names.

## RESOLVED: a scene runs on its PART's clock (2026-08-27)

Reported by a viewer: *"later scenes are missing all their animation."* They are, and
the cause is established even though the fix is not.

Each `.HJB` carries an `nframes` and all its track keys lie in `0..nframes`, and that
range is **per scene and short**: Noise1 38, Station 120, Flower 160, Line 300, Torso
500, Poem 1410. The port drives every scene with the ABSOLUTE show frame,
`showMs * 30/1000` — which is 3000 at 100 s and 3900 at 130 s. Every track is therefore
clamped at its final key from a few seconds in, and the scene holds one pose forever.
Measured directly: Channel 5's frames at t=100.0 and t=100.5 are byte-identical, as are
130.0 and 130.5.

**Genoaux could not show this.** Its part 0 runs 0–144.115 s, i.e. frames 0..4323,
against scenes authored at nframes 4000 — so the absolute show frame stays inside the
authored range and Genoaux animates correctly (t=30.0, 30.5 and 31.0 are three distinct
frames). A production whose parts start at zero cannot distinguish absolute time from
part-relative time. Channel 5's 92 parts can.

**THE RULE, from `FUN_00406df0`:**

    sceneFrame = layer.param + (showMs - partStartMs) * 30/1000

The frame loop passes `(float)(int)puVar5[1] + fStack_30` to the scene draw:
`puVar5[1]` is the layer's own integer — the third field of its `[part]` or
`[addpart]` block, which `script.js` already kept as `param` — and `fStack_30` is the
part's running time, held in the part record at `+0x18`.

**The per-layer offset is an editing device.** `Cartoon.hjb` (nframes 1000) appears in
seventeen parts cycling param **700, 600, 500, 400** — each ~1.2 s part shows a
different WINDOW of one animation. On absolute time all seventeen collapse to the same
clamped pose.

**The fit, measured over all 94 layers**: part-relative + param leaves all but **1**
inside its scene's authored range; absolute time overruns **91**. Gated by
`scene-clock.mjs`, which compares the two hypotheses against the data rather than
asserting the port equals itself — there can be no recording for this, because node
transforms reach GL as `glMultMatrixf(POINTER)`.

Genoaux's hashes are byte-identical before and after the change, which is the check
that matters: for a production whose part 0 begins at 0 with param 0 the new rule
reduces exactly to the old one.

**Superseded, kept for the reasoning:** Two candidates fit the
symptom — part-relative time (`(showMs - partStartMs) * 30/1000`) and absolute time
wrapped (`showFrame mod nframes`) — and the data does not yet separate them:

- "the scene plays exactly once per part" is REFUTED: the ratio of part duration to
  scene `nframes` over all 92 parts has median 0.095, min 0.008, max 1.143.
- `+opengl` cannot settle it either way. Node transforms reach GL as
  `glMultMatrixf(pointer)`, so the cheap recorder shows no node animation at all, and
  the camera translations it does log are static across the window recorded.

**The experiment that would settle it**: an apitrace (not `+opengl`) of `morning.exe`
at two instants inside ONE part — part 91 is PartOf.hjb over 149.6–159.6 s, whose
camera has three keys spanning frames 0..182 — and compare the node matrices. Two
attempts with `HJB_TICK_STEP=0.05` captured only init frames, because the step must be
large enough for the engine's millisecond spin to advance; the working recording used
`HJB_TICK_STEP=1`, which advances the show and so needs the two instants to be
separated by seek rather than by waiting.

### The generalised fit went blind, and the rate now has its own assertion (2026-09-15)

`scene-clock`'s first check was an absolute threshold — more than 10% of layers
outrunning their scene's `nframes` meant fail. Preparing the gate for Liquid...Wen?
showed that does not travel. Liquid overruns **34 of 115 layers under the CORRECT
clock**, and every one of them is content rather than a wrong rule: `Black.hjb` is 450
frames and part 8 holds it for 42.6 s (1,278 frames), `Binary.hjb` is 70 frames in the
same part, and a dozen others miss by 3 to 20 frames at the very end of a part. No
clock makes a 450-frame scene fill a 42.6-second part; the engine clamps and holds,
which is what a black backdrop is *for*.

So the fit became comparative — does this clock beat absolute time decisively — and
**that rewrite lost the frame RATE.** `SCENE_CLOCK_SABOTAGE=doublerate` runs the scene
track at 60 fps instead of 30; it overruns 13 of Channel 5's 94 layers against absolute
time's 91, a **ratio of 0.14** that sails under any bar Liquid's honest 0.30 must also
clear. Without `--sabotage` the manifest still read 7/7 green.

Two things about the fix are the point:

- **Raising the bar would have been fitting the threshold to the sabotage**, and it
  would have rejected the very production the rewrite was for. A threshold that has to
  be tuned until the injected defect trips is not measuring anything.
- **The offset check could not have caught it either, by construction.** It samples
  every layer at the *same* elapsed time into its part, so a rate error is identical on
  both sides of the difference and cancels.

The coefficient is therefore now asserted where the rule states it: two instants inside
one part, same layer, and the scene frame must advance by exactly `dt * 30/1000`.
Measured on **86 of the 94 layers** — a part shorter than 300 ms advances fewer than
nine frames and is skipped, and a run that can measure none exits 77 rather than pass
vacuously. All four sabotage modes bite; `doublerate` is named as a rate error on all
86, not inferred from a count downstream of it.

## RESOLVED: a layer is drawn from the camera its [part] NAMES (2026-08-28)

Reported by a viewer: *"in channel-5-sequence, at ~80 seconds we keep seeing the 3d
scene from the same camera, while in the reference it switches cameras."* They do, and
the rule is now read out of `morning.exe` itself rather than inferred.

**THE FOURTH FIELD OF A `[part]` BLOCK IS A CAMERA NAME.** `script.js` has parsed and
carried it as `camera` since the first commit; nothing ever read it back. `setCamera`
took `flattenNodes(scene).find(n => n.kind === 'camera')` — the FIRST camera in the
scene, forever.

    [part]
    Station.hjb
    81798        <- end ms
    0            <- param, the scene-clock offset
    Camera02     <- THIS
    standard     <- overlayBefore
    standard     <- overlayAfter

**THE RULE, from `FUN_00412b70`**, reached from the frame loop as
`FUN_00412b60(scene, &record[+0xc])`, whose non-null result is stored to the scene's
`+0x10c` and is the pointer `FUN_00412980` hands to the camera update `FUN_00410e90`:

    the first node, depth-first, whose NAME CONTAINS the script's string

Three things in that sentence are load-bearing, and each fails differently:

- **CONTAINS, not equals.** `FUN_00412b70` calls `FUN_00431d4b` — `std::string::find`,
  the same helper the frame loop uses to test a scene name against `"standard"`. `.HJB`
  is a 3ds Max export and stores the node name with the scene handle baked in,
  `"Camera02 (4C7A290)"`, while the script writes the bare `"Camera02"`. **Under
  equality the lookup would resolve nothing, ever.**
- **FIRST, in tree order.** The walk does not filter by node kind, and a camera's
  TARGET carries the byte-identical name. Camera and target are separated only by
  their order in the tree — the camera precedes it in all 252 `.HJB` files on hand —
  so taking the last match aims the view from the thing it was supposed to look AT.
- **PER LAYER.** The lookup runs inside the per-layer loop, on every frame.

**THE DEFAULT IS THE LAST CAMERA, NOT THE FIRST.** `FUN_00413ea0` walks the tree at
load and, for every camera it passes, assigns it to `+0x10c` **unconditionally** — no
"only if unset" guard — so the survivor is the last camera in depth-first order. The
port took the first. In a single-camera scene those are the same node, which is why
Genoaux never noticed.

**The cost, measured over all 94 scene layers: 37 were drawn from the wrong camera.**
48 name a camera explicitly; the 11 naming `Camera01` happened to agree with the first-
camera rule and the other 37 did not. The reported symptom is the worst of them:
`Station.hjb` is drawn by **thirteen consecutive parts** over 79.927–95.504 s cycling
`Camera01 → 02 → 03 → 04 → 05 → 05 → 04 → 03 → 02 → 01 → 02 → 03 → 04`, and every one
of them rendered from Camera01. Four scenes carry more than one camera — Flower 4,
Station 5, Cartoon 4, ChannelCity 3 — and ChannelCity's three shots at 47.2/52.0/57.0 s
were the same shot too.

**NOT REPRODUCED, deliberately: the stickiness.** `+0x10c` lives on the shared scene
OBJECT and a failed lookup leaves it alone, so in the original a `standard` layer
inherits whatever camera the previous part left on that scene. This port resolves
statelessly to the load-time default instead. Nothing on hand separates them: all 46
of Channel 5's `standard` layers name single-camera scenes, and Genoaux has no
multi-camera scene at all. The stateless form is preferred until a production
distinguishes them, because `render()` must stay a pure function of show time — a
renderer carrying state between frames cannot be seeked, and the verify harness draws
pinned instants.

**GATED TWICE, and the pair is the point.**

`camera-select` is hermetic: it checks the port's answer against the script and the
`.HJB`. All 48 explicit names must resolve to a camera node, and all 284 pairs of parts
naming different cameras of one scene must give a different eye/target **at a common
frame**. That last qualifier is the gate's own near-miss — sampling each part at its own
scene frame lets an animated camera position masquerade as a camera change, and scored
the shipped defect 84 of 284 "moved".

`camera-select-vs-trace` closes the half the hermetic gate structurally cannot reach:
that the rule is the ORIGINAL's, not merely self-consistent. `morning.exe` was recorded
under `tools/winebox/bassstub` at two pinned instants and asked, in its own GL calls,
which camera it aimed from — the engine closes its view with `glTranslated(-eye)`, so
the eye is **read, not fitted**:

| pinned | part | script says | recorded eye | is |
|---|---|---|---|---|
| 80.5 s | #45 80.402–81.798 | `Camera02` | (78.914, 139.215, 0) ×1252 | **Camera02** |
| 83.5 s | #47 83.026–84.293 | `Camera04` | (478.028, 0, 158.504) | **Camera04** |

`Camera01`, which the port used to pick, is at (−138.31, −135.12, 213.40) and appears
nowhere in either recording. **And both runs creep off the pinned camera onto another
of the same scene** — 80.5 s onto `Camera03`, 83.5 s onto `Camera05`. That is the
viewer's report restated as a measurement: the reference does switch cameras.

Three things about that gate are worth keeping, because each was a wrong turn first:

- **The seek is `HJB_POS_MS`, not `HJB_TICKS`** — see the corrected section below.
- **It tests IDENTITY, not a fitted frame.** The recorder's tick must creep, so a
  setup's instant is not exactly the pinned one; fitting a frame would be fitting the
  clock, which `scene-clock` owns. The recorded eye is instead required to lie ON the
  scripted camera's position track somewhere in its authored range and on NO OTHER
  camera of that scene anywhere in theirs — decidable without knowing the frame.
- **The pinned setup is neither the most numerous eye nor the first.** Not the most
  numerous: the 83.5 s run creeps across an animated camera, so its 1,954 setups come
  back 1,841 distinct with every count 1. Not the first: both recordings open with two
  frames of PART 0 before the engine's part index catches up. It is the first eye lying
  on any camera of the pinned part's scene.

Genoaux exits 77 on both — it has no choice to get wrong, which is exactly why this
survived its twenty-one green gates.

## A morph mesh is not display-list-compiled (2026-08-27)

`blend-vs-trace` reproduced 64 of this production's 66 meshes and disagreed on two.
The cause is not a tolerance and not an ordering guess.

The recording compiles **132 display lists for 66 meshes** — 65 pairs, one short. A
texture-identity search over every single-deletion alignment (requiring the
list-id ↔ texture-name relation to stay a function) found exactly one skip that leaves
**zero** contradictions: `Molecule.hjb` contributes one mesh, not two.

`Molecule.HJB` holds `Molecule03` and `Molecule01`, both **4142 verts / 8280 faces** —
the same geometry twice. Only `Molecule03` carries a morph track (7 keys), and it is
the one with no display list. **A display list is static geometry; a morph mesh's
vertices change every frame, so the engine cannot compile it** and must submit it
directly.

Two details that confirm it rather than merely fitting it: `Molecule03`'s material
names `Guy.bmp`, which the script never lists in `[textures]` and the engine therefore
never uploads, while the compiled list binds texture 29 — 128x128, which is
`Cartoon_E.jpg`, `Molecule01`'s material. And Molecule is the ONLY Channel 5 scene with
a morph track at all, which is why exactly one pair is missing rather than several.

**Morph is now implemented** (`shared/haujobb/js/mesh.js`: `hasMorph`, `morphVerts`,
`morphGeometry`; rebuilt per frame in `show.js` via `MiniGL.updateMesh`). It reuses
`evalValue` unchanged — that function is generic over component count, so a morph key
presented as `{ frame, v: verts, tcb }` goes through the same Kochanek–Bartels path as
a three-component position track, which is the claim that the engine treats them
identically rather than a convenience. `Molecule03`'s 7 keys sit at frames 0, 97, 195,
297, 420, 558 and 750, and its first vertex sweeps z from −59.699 to −47.699 across
them. Normals are recomputed with the positions, or a lit morph would be shaded as its
rest pose while its silhouette moved.

**It changes nothing on screen here, and that is worth saying plainly**: `Molecule.hjb`
is listed in `[scenes]`, so the engine loads it and compiles its display lists — which
is why it appears in the list accounting at all — but **no `[part]` or `[addpart]` in
the whole script draws it**. The morph path is therefore verified numerically and
unexercised visually by this production.

## Not done here yet

**Superseded — this said there was no draw-stream oracle.** There is:
`work/verify/gates.json` declares six gates, three of them
(`overlay-vs-trace`, `frame-order`, `blend-vs-trace`) against `morning.exe`'s own
recording, made with the BASS stub. All six are green and all 22 sabotage modes bite.

A camera oracle now exists too — `work/verify/oracle-camera-select.json`, two pinned
instants recorded from `morning.exe` on 2026-08-28 — so the count is **seven gates,
four of them trace-backed**.

**THE SEEK IS `HJB_POS_MS`, NOT `HJB_TICKS`**, and this is the part that costs an hour
if you get it wrong. The frame loop takes its base as `GetTickCount() - positionMs` at
startup and thereafter reports the difference, so the tick measures ELAPSED time from
the position. Forcing `HJB_TICKS` to the target instant records the show from ZERO with
a large constant offset: an attempt on 2026-08-28 did exactly that and captured 1,926
frames of part 0 (Shadow+Clock+Poem) while claiming to be at 80.5 s. `HJB_TICK_STEP`
must still be nonzero, or the loop spins forever on an unchanging millisecond.

What remains is a REFERENCE CAPTURE. `prod.json`'s `captures[]` is still an unfetched
candidate with a null `sha256`, so nothing here has been scored against video the way
the Sunflower productions are — every gate above measures the draw stream or the data,
not the picture.

The reference capture is an unfetched candidate with a null `sha256`, as it was.

## Background

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs channel-5-sequence`.
