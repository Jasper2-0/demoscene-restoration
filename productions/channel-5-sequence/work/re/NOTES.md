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
