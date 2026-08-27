# shared/haujobb — the Haujobb engine runtime

One engine served **nine productions** released 2000–2003 (Mikrostrange, Art,
Moments, Mosaik, Elements, Channel 5 Sequence, Liquid... Wen?, We Are, Genoaux).
The formats never drifted, because the group carried one accreting data directory
forward release after release — `STAR.OB3` is byte-identical across five of them,
and `Black.HJB`, dated 2001-02-08, ships unchanged in four.

So this is shared code by construction rather than by refactoring. The
cross-production study is **[docs/HAUJOBB_PORT_STUDY.md](../../docs/HAUJOBB_PORT_STUDY.md)**.

## Modules

| module | reads |
|---|---|
| `js/hjb.js` | `.HJB` — the 3ds Max scene export: node tree, meshes, cameras, lights, TCB controller tracks, baked vertex-morph tracks, material table |
| `js/ob3.js` | `.OB3` — compact fixed-point geometry |
| `js/script.js` | `script.txt` — the show language, both generations, the 16-effect registry, and the ordered **layer chain** each `[part]` draws |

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

Two of the three are wired into `productions/genoaux/work/verify/gates.json` and run
as `npm run verify:genoaux`. They are **hermetic** — they read only tracked files: the
six `.HJB` and `Script.txt` under `productions/genoaux/work/unpacked/`, and two
blessed oracle artifacts (`oracle-lists.json`, `oracle-layers.json`) recorded from the
original under Wine and committed the way `baseline_golden.json` is. No Docker, no
rehydrated `originals/`, no network.

`test:haujobb` is deliberately **not** in that manifest: the 252-file corpus needs
`originals/haujobb/`, which the repo does not ship, so on a fresh clone it exits 77 —
and `run-gates.mjs --sabotage` counts a 77 as *survival*, which would launder both of
its sabotage modes into blindness. It stays an npm script.

All seven sabotage modes have been seen to exit 1:

| gate | modes |
|---|---|
| `hjb-vs-oracle` (npm only) | `consumed` (a wrong key stride, downstream), `types` (a loop-termination bug) |
| `geometry-vs-trace` | `dropface`, `extralist` |
| `layers-vs-trace` | `flat`, `reorder`, `dropaddpart` |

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

## Two known defects in `evalTrack`, recorded rather than hidden

Both measured 2026-08-27 against `Genoaux.exe` — see `docs/haujobb/re/eval.c`. The
*parsing* is fine; the *evaluation* is not.

**1. Rotation is interpolated as four independent numbers.** `evalTrack` runs the same
component-wise Hermite over a rotation track that it runs over a position track, and
does not renormalise. The engine (`FUN_00408740`) does **six slerps in three
de Casteljau levels** over `{value[i], out[i], in[i+1], value[i+1]}`, with a slerp
primitive that takes `acos` of the dot product and applies **no shortest-arc sign
flip**. Component-wise Hermite is not slerp, and the results diverge as soon as the
arc is wide. Genoaux alone has nine multi-key rotation tracks.

**2. The tangents at track ends are wrong.** The engine reads tangents **stored on each
key at load** by a Kochanek-Bartels precompute whose first-key and last-key formulas
differ from the interior ones (`FUN_004153c0` scalar, `FUN_00414ab0` point3). With
every shipped TCB zero the interior agrees exactly; **the first and last segment of
every track do not.**

Neither is fixed yet, because no gate can currently fail on either — `hjb-vs-oracle`
checks the record structure, not the evaluation. The fixes and their tests land
together.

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

The 16 effect *drawers* (`tunnel`, `render2texture`, `droid1-3`, the `grid*`
family) and the GL 1.1 + `ARB_multitexture` + `glCopyTexSubImage2D` layer over
WebGL2. The draw-stream oracle in [`tools/winebox/`](../../tools/winebox/) exists
to check them: it records the original's own GL calls per frame, with the show
clock pinned, so a reimplementation can be diffed primitive by primitive before a
pixel is rasterised.
