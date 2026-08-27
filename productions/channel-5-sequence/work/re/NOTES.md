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

No draw-stream oracle: `tools/winebox/` has never been run on `morning.exe`, so
nothing in this production is checked against the original's own GL calls the way
Genoaux's eleven gates are. Everything above is measured against the *script and the
files*, and the rendering is measured only as "it draws, and the text reads the right
way up". That is the next piece, and until it lands this production has **no gate
manifest**.

The reference capture is an unfetched candidate with a null `sha256`, as it was.

## Background

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs channel-5-sequence`.
