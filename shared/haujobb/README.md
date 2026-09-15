# shared/haujobb — the Haujobb engine runtime

**Two consumers, and it goes through unmodified for both.** Genoaux (2003) and
Channel 5 Sequence (2002) render on these modules with no production-specific change
to them, which is METHOD.md's promotion rule and what earns the directory its name.
They were paired on purpose: Genoaux is 2 parts, 7 layers, two effects, one overlay
and a clock that anchors once; Channel 5 is 92 parts, 94 layers, no effects at all,
nineteen overlays and enough part boundaries to exercise the clock's re-anchor. What
one leaves untested the other leans on.

The second consumer did not need the interface **changed**; it needed it
**corrected** — see `js/textures.js` for the upside-down textures that eleven green
gates could not see.

One engine served **nine productions** released 2000–2003 (Mikrostrange, Art,
Moments, Mosaik, Elements, Channel 5 Sequence, Liquid... Wen?, We Are, Genoaux).
The formats never drifted, because the group carried one accreting data directory
forward release after release — `STAR.OB3` is byte-identical across five of them,
and `Black.HJB`, dated 2001-02-08, ships unchanged in four.

So this is shared code by construction rather than by refactoring. The
cross-production study is **[docs/HAUJOBB_PORT_STUDY.md](../../docs/HAUJOBB_PORT_STUDY.md)**.

## Modules

**Readers** — the file formats:

| module | reads |
|---|---|
| `js/hjb.js` | `.HJB` — the 3ds Max scene export: node tree, meshes, cameras, lights, TCB controller tracks, baked vertex-morph tracks, material table |
| `js/ob3.js` | `.OB3` — compact fixed-point geometry |
| `js/script.js` | `script.txt` — the show language, both generations, the 16-effect registry, and the ordered **layer chain** each `[part]` draws |

**Runtime** — what turns those into frames:

| module | does |
|---|---|
| `js/track.js` | evaluates the TCB controllers: Kochanek–Bartels tangents, and rotation by six slerps in three de Casteljau levels |
| `js/mesh.js` | face-corner expansion, vertex normals, and which materials need sphere-map texgen |
| `js/scene.js` | node transforms, the camera (projection **and** view both on `GL_PROJECTION`, up = world **Z**, because Max is Z-up), lighting from the scene's `omni` nodes, and the two-pass draw — opaque, then **additive** for every material whose map `amount` is below 1 |
| `js/show.js` | one frame: head clear, **then the overlay**, then the layer chain — and the scene clock, `layer.param + partElapsed × 30/1000` |
| `js/assets.js` | resolving a scripted name to the file that shipped, case-insensitively as the engine's filesystem did |
| `js/launcher.js` | the button a person presses, and the clock anchored to that press |
| `js/clock.js` | the show clock — wall time anchored to the audio, re-anchored only at part boundaries |
| `js/effects.js` | the live effect drawers: `render2texture`, `tunnel`, and the fullscreen title overlay |

| `js/textures.js` | the load pass — scene textures **bottom-up**, and `fullscreen` entries cut into four overlay tiles |

The substrate is [`shared/sunflower/js/minigl.js`](../sunflower/js/minigl.js) — GL 1.x
fixed-function over WebGL2 — not `minid3d7`. `tools/sync-shared-runtime.mjs` vendors
all of it into both `productions/genoaux/web/js/shared/` and
`productions/channel-5-sequence/web/js/shared/`; `--check` is a hard build gate.

Every grammar here was read out of a decompiled loader, not inferred from hex
dumps. `hjb.js` follows Moments.exe's record tree (`FUN_0040db10`/`FUN_0040dbe0`);
`script.js` follows Genoaux's parser (`FUN_00405830`).

## Verification

```sh
npm run test:haujobb                               # the 62 loose .HJB in originals/

# Four productions keep their scenes inside a container rather than loose on disk.
# Channel 5 and Liquid use RAR; Elements and We Are append an ACE to the executable.
tools/rarbox/rarbox.sh extract originals/haujobb/channel/Satellite/data.rar /tmp/hjb/channel5
tools/rarbox/rarbox.sh extract originals/haujobb/hjb_liqu/liquid.wen        /tmp/hjb/liquid
uv run --with acefile tools/acebox/acebox.py extract originals/haujobb/hjb_elef/elements.exe /tmp/hjb/elements
uv run --with acefile tools/acebox/acebox.py extract originals/haujobb/hjb_we/WE_ARE.EXE     /tmp/hjb/we_are

HAUJOBB_CORPUS="originals/haujobb /tmp/hjb/channel5 /tmp/hjb/liquid /tmp/hjb/elements /tmp/hjb/we_are" \
  npm run test:haujobb                                                                     # 252/252
```

```sh
node tools/winebox/extract-layers.mjs out/gl.log --out layers.json
HAUJOBB_LAYERS=layers.json npm run test:haujobb-layers    # the script vs the frame loop
```

`test/hjb-vs-oracle.mjs` checks this reader against the **independent Python
oracle** (`docs/haujobb/tools/hjb_exact.py`, derived separately from the same
loader) over the whole corpus: byte consumption, frame count, material count and
the record-type sequence in tree order. Two implementations agreeing is a much
stronger statement than either succeeding, and it is how the earlier `.HJB`
parser dispute was settled.

**Result: 252/252 agree**, re-measured 2026-08-27 with every container payload
restored from the originals by `tools/rarbox/` and `tools/acebox/`. 251 of the 252
also close byte-exact; the one exception is the documented `Strain3D.HJB`. Exit 0 agree · 1 disagreement or corpus below floor ·
**77 corpus absent**. It has been seen to fail: widening the rotation key from 40
to 44 bytes drops it to 129/252 and returns 1.

**Twenty-one** gates are wired into `productions/genoaux/work/verify/gates.json`
(`npm run verify:genoaux`) and **seven** into
`productions/channel-5-sequence/work/verify/gates.json`
(`npm run verify:channel-5-sequence`). As of 2026-09-15 all 28 are green and all
**107** declared sabotage modes bite — 82 and 25. They are **hermetic**: they read
only tracked files — the `.HJB` and script under each production's
`work/unpacked/`, and the blessed `oracle-*.json` artifacts recorded from the
originals under Wine and committed the way `baseline_golden.json` is. No Docker, no
rehydrated `originals/`, no network.

The per-gate table below is not maintained by hand and will drift; **gates.json is
the manifest and the authority**, and `node tools/run-gates.mjs <slug> --list` prints
what a production actually declares.

`test:haujobb` is deliberately **not** in that manifest: the 252-file corpus needs
`originals/haujobb/`, which the repo does not ship, so on a fresh clone it exits 77 —
and `run-gates.mjs --sabotage` counts a 77 as *survival*, which would launder both of
its sabotage modes into blindness. It stays an npm script.

Every sabotage mode has been seen to exit 1 — 35 bites, 0 blind:

| gate | checks | modes |
|---|---|---|
| `hjb-vs-oracle` (npm only) | the reader vs the Python oracle | `consumed`, `types` |
| `geometry-vs-trace` | meshes vs the compiled display lists | `dropface`, `extralist` |
| `layers-vs-trace` | the script's layer chain vs the frame loop | `flat`, `reorder`, `dropaddpart` |
| `track-properties` | the TCB evaluator's own invariants | `lerp`, `endpoints`, `notangent` |
| `matrices-vs-trace` | node transforms vs recorded `glMultMatrixd` | `noprescale`, `rowmajor`, `noslerp` |
| `streams-vs-trace` | vertex streams vs the recorded corners | `vflip`, `order`, `uvswap` |
| `normals-vs-trace` | vertex normals vs the recorded `glNormal3fv` | `equalweight`, `flip`, `raw` |
| `textures-vs-trace` | uploads, mip choice and order | `allmip`, `nomip`, `order`, `nofullscreen`, `notiles` |
| `clock-properties` | wall-vs-audio drift behaviour | `audioclock`, `periodic`, `noskip` |
| `tunnel-vs-trace` | tunnel instance placement | `onefreq`, `nophasestep`, `normaxis` |
| `overlay-vs-trace` | the title overlay's emitted stream | `nocentre`, `tileorder`, `noflip`, `blend` |
| `overlay-tiling` | that the four tiles reassemble the picture | `noflipx`, `noflipy`, `samehalf`, `swaphalves` |
| `frame-order` | that the overlay is drawn BEFORE the chain | `after`, `nohead`, `perlayer` |
| `assets-resolve` | that every scripted name reaches a file over HTTP | `nofold`, `stale`, `lowercase` |
| `blend-vs-trace` | that the map `amount` decides additive blending | `opaque`, `alwaysblend`, `modulate`, `alpha1` |
| `camera-vs-trace` | that the camera's up axis is world **Z** | `yup`, `negup`, `noortho` |
| `tunnel-base-vs-trace` | that the tunnel's rotation bases advance with the clock | `atrest`, `nospeed`, `swap`, `constant` |
| `lighting-vs-trace` | that the `omni` nodes are the engine's lights | `nolights`, `allscenes`, `intcolor`, `falloff` |
| `scene-clock` (Channel 5) | that a scene runs on its PART's clock | `absolute`, `noparam`, `negparam`, `doublerate` |
| `camera-vs-trace` | that the camera's up axis is world Z | `yup`, `negup`, `noortho` |

**Three of these exist because `WINEDEBUG=+opengl` PRINTS POINTERS.** Matrices, light
and material parameters, and node transforms all reach GL through a pointer, which
Wine's channel renders as a hex address — so the camera, the lighting and the scene
clock had no observable at all in the cheap recorder, and each shipped broken behind a
wall of green gates until a viewer looked at the picture. `tools/winebox/record-apitrace.sh`
serialises the values; reach for it whenever the question is a VALUE rather than a call.

`overlay-vs-trace` and `overlay-tiling` are a pair worth reading together, because they
show where a trace oracle stops. `overlay-vs-trace` compares the port's emitted stream with the
original's recording and is exact about it — ortho box, GL state, all sixteen
vertices in submission order. It is nonetheless **structurally blind** to how each
tile was cut out of the source image and which way round it was mirrored: the
original uploads four ready-made tiles and the trace shows only their handles. Flip
one the wrong way and every recorded quad still matches perfectly while the picture is
scrambled. `overlay-tiling` covers that gap without a trace at all, by composing the
quad layout, the texture-coordinate rule, the texel mapping and the crop table and
asserting the result is the **identity map** — a property none of them states alone.

`test/layers-vs-trace.mjs` checks the **script** reader the same way, against the
original's own frame loop. The engine emits `glViewport` + `glPushMatrix` +
`glClear(DEPTH)` once per layer, so the layer *sequence* is observable from
outside the program — and that is the thing a count cannot check. Measured on
Genoaux: `rt rt* win win win win win` for part 0 and `win` for part 1, matching
`Script.txt` exactly, where `*` is the layer that copied the frame buffer.
Seen to fail three ways: ignoring the sticky `[parameter]` flag, appending the
effects after the addparts instead of interleaving them, and dropping one
`[addpart]` — all exit 1. Absent data exits 77.

## Order is semantics, and counts cannot see it

The triage validated this script reader on per-production **counts** — parts,
`[addpart]`s, `[addeffect]`s — and it reproduced every one of them while still
being unable to describe a correct frame. Two reasons, both fixed:

1. The engine draws **one chain in file order**. An `[addeffect]` written above
   the `[addpart]`s draws *before* them, and Genoaux's `render2texture` does
   exactly that. `addParts[]` and `effects[]` as separate arrays cannot say so;
   `parts[].layers` can, and is what anything rendering should read.
2. **`[parameter]` is positional and sticky.** The parser holds one byte —
   0 `renderfullscreen`, 1 `rendertexturesize` — and stamps whatever is in force
   into every record it builds after that point, which the frame loop reads back
   per record to choose the viewport. Genoaux's first two layers render at
   512x256 (the size `render2texture`'s `glCopyTexSubImage2D` hardcodes) and its
   next five at the window size, purely because of where the two `[parameter]`
   lines sit. `layers[].renderTexture` carries it; the flat `parameters` array is
   kept only because the triage counts cite it.

## The two `evalTrack` defects, both closed

Recorded here while they were open, and kept because how they closed is the useful
part. Both were measured 2026-08-27 against `Genoaux.exe` (`docs/haujobb/re/eval.c`):
the *parsing* was always fine, the *evaluation* was not.

**1. Rotation was interpolated as four independent numbers.** The old evaluator ran
the same component-wise Hermite over a rotation track that it ran over a position
track, and did not renormalise. The engine (`FUN_00408740`) does **six slerps in three
de Casteljau levels** over `{value[i], out[i], in[i+1], value[i+1]}`, with a slerp
primitive that takes `acos` of the dot product and applies **no shortest-arc sign
flip**. Genoaux alone has nine multi-key rotation tracks.

**2. The tangents at track ends were wrong.** The engine reads tangents **stored on
each key at load** by a Kochanek-Bartels precompute (`FUN_004082d0`) whose first-key
and last-key formulas differ from the interior ones. With every shipped TCB zero the
interior agreed exactly; the first and last segment of every track did not.

**Both are implemented in `js/track.js`**, which is what `scene.js` and `mesh.js`
import, and both are gated by `matrices-vs-trace`: two recordings, at `[mp3]` offset 0
and offset 100, cover all three segments of a track whose keys sit at 0/1500/3001/4000,
so the first-key endpoint, both interior formulas and the last-key endpoint are each
exercised. **Median residual 3.1e-7**, with `lerp`, `endpoints` and `noprescale`
sabotage modes that all bite.

The wrong evaluator lived on in `hjb.js` as `evalTrack` — unused, but exported and
carrying a long defect notice — until **2026-09-15**, when it was deleted. Keeping a
known-wrong second answer beside a gated right one is how a later reader picks the
wrong one.

## Three things the data will mislead you about

All three were established by counting the whole population, not by sampling it.
They are the difference between a reader that works on the files you looked at
and one that works.

1. **Every TCB float in every multi-key track in all 252 files is `0.0`.** The
   Kochanek-Bartels machinery is real code that no shipped scene exercises;
   everything runs the Catmull-Rom path. Implement it, but do not "verify" it
   against data that cannot exercise it.
2. **Single-key tracks hold exporter garbage in their TCB slots**, and the engine
   skips them with an `n == 1` early-out. Trusting those bytes corrupts exactly
   the tracks that look simplest. `evalTrack` reproduces the early-out.
3. **In Moments the `[part]` number is parsed and never read back.** Its real
   timing is a hardcoded table of absolute seconds in the executable; Art and
   Mikrostrange keep their whole sequence in code as well. Driving those three
   from the script alone gives a plausible, wrong show.

## Conventions preserved, not corrected

- `.OB3`'s **V coordinate is flipped** relative to GL. That is the format.
- `.HJB` UVs live on the **face corner**, not the vertex, so a shared vertex
  carries different UVs per face and the port must split rather than index.
- Rotation keys are quaternions in **(w, x, y, z)** order.
- Scale-track times are in **ticks = frame × 160** (30 fps 3ds Max ticks).
- Names are **latin1** and carry the 3ds Max scene handle: `"Camera01 (4BB64E0)"`.
  A camera's target is linked to it **by identical name**, not by index.

## Not here yet

**The other three live drawers.** Of the 16 registered effects only 5 are ever
invoked by a shipped show; `render2texture` and `tunnel` are done, and `droid3`,
`griddistord2` and `griddistord3` — all three used only by *Liquid* — are not. The
remaining 11 are **measured dead** in every binary that carries them, and that
question is closed rather than open.

**The tunnel is complete**: steps, per-ring twist, the unnormalised `(4, 5, 7)` axis
and now the rotation BASES, which advance linearly with the part clock. Measuring them
needed `bassstub` to pin both clocks so a recording became a reading at a known show
time; two of them, at 20 s and 40 s, gave bases exactly double at exactly double the
time. The rates are measured rather than decomposed into the binary's constants, and
only one production's `speed` has been observed — see the gate note.

The per-ring twist is worth a note as a *method* failure, not just a missing feature.
It was absent for as long as the tunnel has existed, and the placement gate was clean
at 6e-7 throughout — every instance was exactly where the original put it while all
120 rings sat rotationally aligned. **A placement check cannot see a rotation.** The
gate now asserts the ring-to-ring twist separately, with a sabotage mode
(`noringtwist`) that reproduces the defect precisely: perfect translations, wrong
picture.

**A confirmed reference capture.** `prod.json`'s `captures[0]` is still an unfetched
candidate with a null `sha256`, so nothing here has a correlation score against real
footage — only against the original's own draw stream.

**The other six productions.** Genoaux, Channel 5 and Liquid render; We Are,
Elements, Moments, Mosaik, Art and Mikrostrange do not. Liquid draws every layer
except the six (SCRIPT.TXT) and two (SCRIPT2.TXT) that need the three unwritten
drawers above, and has **no gate manifest yet**, which is the largest verification
hole in the family. The 2002 pair should need
least — Elements is ACE assets and `waveOut`-era audio with no BASS, Moments takes its
timing from a hardcoded 21-double table rather than its script, and Art and
Mikrostrange are separate enough problems to be their own campaigns.

**A draw-stream oracle for Liquid.** Channel 5's exists — `morning.exe` has been
recorded under `bassstub`, and four of its seven gates rest on it. Liquid's does not:
three attempts produced **826 GL calls and zero frames**, localised to a fullscreen
mode-set under Xvfb (it records `glViewport(0,0,640,480)` where the other two record
`632x453`, an Xvfb *client area*). `record-gl.sh` drives the setup dialog by pressing
Return and that default differs per production. The image now carries `x11-apps`,
`netpbm` and `xdotool`, so the next attempt should **look at the dialog** with
`tools/winebox/shot.sh` and drive it to the windowed option rather than guess another
keystroke.
