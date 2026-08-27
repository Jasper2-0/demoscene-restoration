# Running the remaster natively at 1600×1200

**Verdict: 45 % of the show could genuinely render at native resolution, 30 %
could but only on the GPU, and 20 % cannot at all because a 320×200 bitmap is
the source. The per-pixel work does not fit on the CPU — not marginally, by
1.8× on the mean and 3.5× on the worst part — so a native path means moving
the framebuffer chain to fragment shaders. And a 320×201 film-scratch plate is
composited over 48 % of the show regardless of how the rest is rendered.**

The presenter already gives us a 1600×1200 backbuffer with exact 5×6 integer
blocks (`web/js/present.js`). That is lossless but adds no detail. This
document is about *generating* the image at that resolution.

Companion to [FRAMERATE.md](FRAMERATE.md), which covers the 60 Hz re-timing.

---

## 1. The arithmetic

1600×1200 = 1,920,000 pixels against 320×200 = 64,000. **30×**, not the 25×
one might guess from the 5× horizontal scale — the vertical scale is 6×.

Measured per-loop cost at 320×200, projected by 30×. The projection is an
upper bound: vertex transforms, spline evaluation, texture-cache management
and asset decode do not scale with pixel count. But the full-screen mixer,
blur and displacement chains do, and they appear in most loops.

| loop | 320×200 | ×30 | vs 16.67 ms @ 60 Hz |
|---|---|---|---|
| whole-show mean | 0.99 ms | **29.6 ms** | 1.8× over |
| `Loop_6_08` | 1.94 ms | 58.3 ms | 3.5× over |
| `Loop_W2_01` | 1.91 ms | 57.3 ms | 3.4× over |
| `Loop_D2_Destroy` | 1.67 ms | 50.2 ms | 3.0× over |
| `Loop_6_06` | 1.67 ms | 50.2 ms | 3.0× over |
| `Loop_6_05` | 1.49 ms | 44.6 ms | 2.7× over |
| `Loop_D2` | 1.34 ms | 40.1 ms | 2.4× over |
| `Loop_W4_02` | 1.18 ms | 35.3 ms | 2.1× over |

Even at 25 Hz (40 ms budget) the six heaviest loops miss. **The CPU is out.**

## 2. The three tiers

The classification test is *what is the source of the image*:

- **NATIVE** — the image is *computed* from geometry, vectors or splines.
  Resolution is a free parameter; more pixels means more detail, and the cost
  is mostly fill rate.
- **PROCEDURAL** — per-pixel, but formula-driven (plasma, caustics,
  displacement fields, fades). Computable at any resolution, but the cost is
  the full 30×, so affordable only on the GPU.
- **FIXED** — a bitmap is the source. No further detail exists anywhere.
  Upscaling is the only option and no renderer change improves it.

By show time, taking each part's *primary* layer:

| tier | show time | share |
|---|---|---|
| native (3D / vector) | 99.4 s | 45.3 % |
| procedural (per-pixel, GPU-able) | 66.2 s | 30.2 % |
| fixed (bitmap source) | 44.7 s | 20.4 % |
| idle / held frames | 9.0 s | 4.1 % |

**But almost nothing is purely one tier.** `Loop_W2_03` is `renderCity()` — 3D
and fully resolution-independent — then a full-screen mix with a 320×201
scratch GIF. `Loop_D2` is procedural caustics under a bitmap scroller. The
per-part table below therefore lists *layers*, not a single verdict.

## 3. Per-part inventory

Layers detected by static analysis of each loop body. Cost is measured
ms/frame at 320×200. "Gain" is what native resolution would actually buy.

| show time | loop | layers | gain from native |
|---|---|---|---|
| 24.0 s | `Loop_W4_02` (greets) | 3D geom + dmask overlay | **high** — geometry and flares sharpen; text overlay does not |
| 23.7 s | `Loop_W2_03` (city) | 3D geom + scratch | **high** — the city is the best-looking native candidate |
| 16.2 s | `Loop_D2` (logo) | procedural + scratch + scroller | medium — caustics resolve finely, scroller stays soft |
| 14.3 s | `Loop_Deform_Blur_III` (credits) | procedural + scratch | low — it is a blur; extra pixels barely read |
| 13.5 s | `Loop_Anim_Blb_I` (blob) | 3D geom (marching cubes) + procedural + scroller | **high** — the isosurface is geometry, silhouettes sharpen a lot |
| 12.3 s | `Loop_6_06` (tunnel beat) | 3D geom + zbuf + flares + scratch | **high** |
| 9.7 s | `Loop_Ptcl_I` (galaxy) | procedural + sky bilinear + sprites | medium — positions are native, sprite bitmap is 16×64 |
| 9.0 s | `Loop_0` | held frame | none |
| 7.7 s | `Loop_14_No_Way_II` | dmask + type | **none** — 320×200 mask is the source |
| 7.2 s | `Loop_W3_03` | 3D geom + sky bilinear + scratch | **high** |
| 7.2 s | `Loop_14_End` | → anim strip + scratch | **none** — 160 px strip |
| 6.8 s | `Loop_Ptcl_II` (UFO) | as `Ptcl_I` + UFO bitmap blit | medium |
| 6.6 s | `Loop_14_Ready` | dmask + procedural destroy | none |
| 6.0 s | `Loop_6_08` | 3D geom + typography + scratch | high for the 3D, none for the type |
| 5.8 s | `Loop_Deform_Blur_I` | procedural | low |
| 5.8 s | `Loop_Deform_Blur_II` (advisory) | procedural + scratch | low |
| 5.3 s | `Loop_6_05` | 3D geom + dmask | high |
| 5.0 s | `Loop_14_Anim_Mask_Move_II` | anim strip + dmask + scratch | **none** |
| 4.2 s | `Loop_6_02` | 3D geom + dmask | high |
| 3.5 s | `Loop_14_Anim_Mask_Move_Sprites` | anim strip + dmask + scratch | none |
| 3.5 s | `Loop_14_No_Way` | dmask + type | none |
| 2.8 s | `Loop_14_Powered` | dmask + type | none |
| 2.2 s | `Loop_Appear_II` | 320×200 wipe bitmap + mix | none |
| **2.0 s** | **`Loop_10` (lines)** | **vector** + frozen 320×200 screen grab | **highest relative gain**, but see the correction below |
| 2.0 s | `Loop_Fade` | procedural | none (it fades to black) |
| 1.7 s | `Loop_14_Anim_Mask_Move` | anim strip + dmask + scratch | none |
| 1.6 s | `Loop_14_Anim_Mask_Sat` | anim strip + dmask + scratch | none |
| 1.5 s | `Loop_14_Anim_Mask` | anim strip + scratch | none |
| 1.4 s | `Loop_Disappear` | 320×200 wipe bitmap + mix | none |
| 1.4 s | `Do_Dissolve_X` | procedural displacement | low |
| 1.3 s | `Loop_D2_Destroy` | procedural | medium |
| 1.1 s | `Loop_W2_01` | 3D geom + procedural | high |
| 1.0 s | `Do_Dissolve_X2` | procedural | low |
| 1.0 s | `Loop_Deform_Blur_IV` | procedural | low |
| 0.6 s | `Do_Dissolve` | procedural | low |
| 0.3 s | `Do_Dissolve_Y` | procedural displacement | low |

**The lines part is the standout** — with one correction to an earlier claim
here. `Loop_10` draws `lines4.h`'s 130 vector segments through an anti-aliased
line routine, and the vector layer is genuinely resolution-independent. But it
is *not* free of bitmaps: `Init_10` snapshots the screen into VB(1), and since
the part sits at 96.2–98.2 s between two blob runs, that snapshot is a frozen
blob frame. `Loop_10` crossfades the two — VB(1) at mix level 0→14 and the
lines at 4→1 — so the blob dominates at the part's edges and the lines
dominate its middle. Native rendering sharpens the lines, not the background.

## 4. The asset ceiling — the real limit

Decoded from the pack. These are what native resolution runs into:

| asset | true resolution | magnification to 1600×1200 |
|---|---|---|
| anim strips `anim12/32/72/82/93.jpg` | **160 px wide** | **10×** |
| all 23 `.msk` overlays | **320×200** | 5× / 6× |
| scratch plates `old4/5/6.gif` | 320×201 | 5× / 6× |
| fonts `font32/42/62/632/82/94.gif` | 28–80 px **tall** | ~6× |
| wipe masks `appear2/3.jpg` | 320×200 | 5× / 6× |
| galaxy sprite `sp.jpg` | 16×64 | huge |
| texture atlases `v42`, `nsal` | 512 px wide | ~3× |
| `st.jpg`, `maps1.jpg`, `sky4.gif` | 512×416 / 256×256 | 3–6× |

Two consequences worth stating plainly:

- **The newsreel footage is 160 pixels wide.** At any output resolution it
  will be soft. No renderer change touches this; only rescanned source would,
  which is already tracked as an open thread in `NOTES.md`.
- **The scratch plate is composited over 48.4 % of the show** (106.1 s across
  `W2_03`, `D2`, `Deform_Blur_II/III`, `6_06`, `6_08`, `W3_03`, `14_End` and
  the whole `14_Anim_Mask*` family). Nearly half the running time carries a
  320×201 element however sharply the layer beneath is drawn.

Even the 3D is texture-limited: the city and tunnel atlases are 512 px wide,
so native geometry would be crisp while its surfaces were magnified ~3×. Native
resolution sharpens *edges, silhouettes and geometry*, not surfaces.

## 5. What a GPU path would look like

~28 full-screen per-pixel operations in `fidelity.js` are the shader work
list: the `mix*` family (`mix8_8BlendMaskII`, `mix16_8BlendMaskII`,
`mixSat16_8`, `mix16_16Mix`, `mix16_16Blend`, `mixSat8_8`), `dspSafeX/Y`,
`deformBlur`, `doBlurY`, `destroyScreen`/`XOr`/`III`, `remapAppear`,
`saturateDMaskPal`, `extractDMaskRawCol`, the `paste*` family and
`scratchAndFlash*`.

The boundary falls naturally: **CPU keeps** geometry, splines, the scene
graph, marching cubes, asset decode and all show logic; **GPU takes** the
framebuffer chain, with VSCREEN and the VBLUR ping-pong buffers living as
textures.

Three things to go in with eyes open about:

- **It is a second renderer.** It can never be bit-compared to the oracle, so
  it needs its own verification story — the same problem the remaster's
  correction layer has, one level larger.
- **Resolution is now defined once** — `web/js/screen.js`, imported by
  `fidelity.js`, `raster3d.js`, `bilin.js` and `caustics.js` (done
  2026-08-25; see §8). That removes the duplicate declaration and the baked
  strides, but it does **not** make the engine render at another resolution:
  several algorithms still encode the 320×200 *relationship* rather than the
  constant — the bilinear sky grid is 40×25 cells of 8 px (exactly W/8 × H/8),
  the displacement tables are sized per row and column, and effect amplitudes
  like `deformBlur`'s 7–80 are in pixels. Those are the next layer of work.
- **Screen-space amplitudes are in pixels.** `deformBlur(Amp, …)` takes
  amplitudes of ~7–80 pixels; at native resolution those need scaling, and the
  horizontal and vertical scales differ (5 vs 6). See below.

## 6. Anisotropy: a decision, not a detail

The screen-space tables were authored at 320×200, where a source pixel is
**5:6** — taller than it is wide on a 4:3 display. So `Dsp_Radial`, the
dissolves and the radial blur are *elliptical* on screen, not circular. That
is not a bug; it is what the 1998 audience saw.

At native resolution the pixels are square, so the distortion becomes a
choice. **Decision (Jasper, 2026-08-25): generate the tables in square-pixel
display space, so radial effects become true circles.**

This should be recorded for what it is: a **visible authored change**, on top
of a re-timing. The remaster moves a step further from restoration toward
reinterpretation. `FRAMERATE.md` §7 already makes the general point; it
applies with more force here, because unlike the frame-rate corrections — which
try to *preserve* the authored look at a new rate — this one deliberately
changes the geometry of an effect. The 25 Hz, 320×200 artifact remains the
restored one and the verification target.

## 7. Recommendation

If this is ever built, in order:

1. ~~**Parameterize resolution first.**~~ **DONE 2026-08-25** — `screen.js` is
   now the single definition and the baked strides are gone, with the 320×200
   output proven bit-exact (§8). The *algorithmic* dependencies listed in §5
   remain.
2. **Do the lines part.** Pure vector, no bitmaps, largest relative gain, and
   a self-contained proof of the whole idea.
3. **Then the 3D parts** — city, greets, tunnel, blob, world3. 97.3 s of show
   time (44.4 %), already resolution-independent, and the fill-rate cost is
   the CPU rasterizer's rather than the post chain's.
4. **Only then the GPU post chain.** It is the largest piece and the one that
   forks the renderer.

**Deliberately not worth doing:** the `Loop_14_*` family (41 s), the wipes,
and anything driven by the anim strips. They are 320×200 or 160 px at source
and will be upscaled whatever happens. Effort there buys nothing.

The honest summary: native resolution would visibly improve the 97.3 s of 3D
plus the 2.0 s of vector art — **99.3 s, 45.3 % of the show** — while the
scratch overlay keeps a 320×201 element on screen for 48.4 % of it, and the
3D's own textures (512 px atlases) cap how much the remaining half gains.

---

*Reproducible: cost table from a per-frame timing loop over `advanceTo` across
frames 0–5480; show-time tallies computed over `show-data.js` `PHASES`; asset
resolutions decoded via `jpeg.js` and `parseDMask` from `mind.dat`; layer
composition by static analysis of each loop body in `fidelity.js`; hardcoded
strides at the cited `file:line`.*

---

## 8. Step 1 done: resolution has one definition (2026-08-25)

`web/js/screen.js` now owns `W`/`H`; `fidelity.js` re-exports them for the
gates and the browser shell. Removed on the way:

| was | now | why it was not simply "W" |
|---|---|---|
| `raster3d.js:20` `const W = 320, H = 200` | import | a second, independent declaration of the same fact |
| `raster3d.js:104` `lx: 160, ly: 100, …` | `W/2, H/2` | projection-centre defaults |
| `fidelity.js` JPaste_III `+318`, `+320/321/322` | `2*(w-1)`, `+W/+W+1/+W+2` | **two different parameters.** 318 is SOURCE-derived (159×2, from the 160-wide anim strip); the others are the destination row stride. They coincide only because 2×160 = W |
| `fidelity.js` JPaste_I `d[dr+319] = d[dr+318]` | `2*w-1`, `2*w-2` | source-derived, same reason |
| `fidelity.js` `copyWithin(199*W, 198*W, …)` | `(2*h-1)*W, (2*h-2)*W` | source-derived (2×100) |
| `fidelity.js` scratch wrap `>= 320`, `= 319` | `>= W`, `= W-1` | screen width |
| `bilin.js:22` `DX = 2*8/320` | `2*8/W` | grid step across the screen |
| `bilin.js` `-100.0/160.0` origin | `-(H/2)/(W/2)` | the preserved C quirk is H/2 over W/2 |
| `caustics.js:161` literal `320` | `W` | destination stride |

The instructive ones are the JPaste sites: three constants that *looked* like
the screen width were actually derived from the 160×100 anim strip being
doubled, and only equal 320/200 by coincidence. Writing them as `W` would
have been wrong in exactly the way that survives every test until the day
someone changes the resolution.

Verified behaviour-preserving: `fidelity-check` reports the same numbers as
before the change — 1097 frames, mean 0.99993, worst 0.99784 (frame 3480),
luma r worst 0.99888, max channel delta 198 — and all four gates stay green.

---

## 9. Step 2 done: the high-res mode (2026-08-25)

`?remaster` now renders natively where it can. The engine keeps producing the
320×200 framebuffer either way — downstream parts read it, and the gates
verify it — and a part opts into a native frame per frame via `nativeValid`,
so anything without a native path falls back with no special casing.

Pieces: `screen.js` gains `NW`/`NH` (1600×1200); `createFidelity` takes
`native`, `native3d` and `nativePen`; `present()` takes explicit dimensions so
a native frame uploads 1:1 rather than block-replicated; `drawALine16` and the
vista renderer take a row stride.

### What renders natively, and what it costs

**53.9 s of 219.2 s — 24.6 % of the show — renders at 1600×1200.**

| part | 320×200 | native | 60 Hz (16.67 ms) | 25 Hz (40 ms) |
|---|---|---|---|---|
| lines `Loop_10` | 0.39 ms | **8.38 ms** | fits | fits |
| tunnel `Loop_6_02` | 0.91 ms | **14.98 ms** | fits | fits |
| city `Loop_W2_03` | 1.06 ms | **17.09 ms** | over | fits |
| greets `Loop_W4_02` | 1.36 ms | **39.69 ms** | over | fits |
| tunnel `Loop_6_08` | 1.90 ms | *47.27 ms* | over | **over** |

So the mode has two tiers. 6.2 s (the vector line art and the plain tunnel)
renders natively at 60 Hz and is on by default with `?remaster`. The other
47.7 s — the city and the greets, the two largest 3D blocks — needs
`?native3d` **paired with `?rate=25` or `?rate=30`**: native resolution and
60 Hz are mutually exclusive for the heavy 3D on the CPU.

Three parts deliberately have **no** native path, because presenting the
block-replicated 320×200 frame is the better answer:

- `Loop_6_06` and `Loop_6_05` end in `Loop_Dsp_I`, a beat-driven screen
  displacement. Reproducing it natively needs a `Dsp_Radial` table built for
  1.92 M pixels at the full 30× cost; rendering the tunnel natively and
  silently dropping the displacement would lose a visible effect on every beat.
- `Loop_6_08` measured **47.27 ms** — the tunnel plus a z-buffer pass, flares,
  a mask blend and a scratch composite, all at 1600×1200. That misses the
  40 ms of 25 Hz too, so it would drop frames at *any* rate. `Loop_6_02`
  renders the same tunnel and fits at 14.98 ms; the whole difference is the
  z-buffer, the flares and two extra full-screen composites.

This vindicates §1's projection — `Loop_W4_02` was predicted at 35.3 ms and
measured 39.69 — and is the concrete evidence for §5: the per-pixel work
belongs on the GPU.

### Two findings worth keeping

**A vector line is not automatically resolution-independent.** Drawn one pixel
wide at 1600×1200 it is 5–6× thinner in relative terms, so the artwork gets
sparser and fainter rather than sharper. `drawALine16` gained a pen width, and
the correct value is **not** the 5.5 the pixel aspect suggests:

| pen | ink ratio vs 320×200 | luma r |
|---|---|---|
| 4 | 0.808 | 0.870 |
| 6 | 0.895 | 0.909 |
| **8** | **0.979** | **0.922** |
| 10 | 1.060 | 0.908 |

The optimum is 8 because at 320×200 the two anti-aliasing taps carry a large
share of each stroke's ink, while at native resolution those same taps are one
pixel against an eight-pixel core. Correlation alone would not have caught
this — a 1-pixel pen still reads r = 0.87 while rendering the art 22 % too
faint — which is why the gate checks ink as well as structure.

**Screen-space sprites need the same treatment.** Lens flares are fixed-size
bitmaps pasted in screen space, so natively they kept their pixel size and
shrank to dots. `rc.spriteScale` now scales with the target, which moved the
flare-bearing parts from r 0.76/0.86 to 0.91/0.90 and their ink from
0.968/0.935 to 1.012/1.009. Same trap as the pen, different subsystem: *any*
quantity measured in source pixels has to be rescaled, and only ink catches it.

**Typed arrays hide undersized buffers.** The renderer's per-scanline scratch
was `Int32Array(256)`, ample for 200 rows. At 1200 rows every write past index
255 was silently dropped — no throw, no warning — so all geometry below row
255 simply failed to rasterise, measuring ink 0.560 and r 0.615. Sized by
`NH + 8` now. (A second, self-inflicted one in the same area: the first pass
of the stride parameterization missed six `W`s in the shallow-diagonal branch
of the line drawer, which would have written to the wrong rows natively.)

### Verified

`remaster-timing` gained a native check over ten frames spanning every part
that has a native path, asserting two things: that enabling native rendering
does not perturb the 320×200 framebuffer (the native pass reuses the same
renderer objects, so a leaked clip rectangle would corrupt the next frame
silently), and that the native frame is the same image at higher resolution —
on **ink** and on **structure at 20×13 blocks**.

    native layer: 10 frames, 320x200 perturbed on 0,
                  worst r 0.8175, ink [0.879, 1.038]

Per-pixel correlation is deliberately *not* the measure: a native render
resolves genuinely finer detail, so it falls with scale by design — the city
reads 0.77 per-pixel, 0.93 at 20×13 and 0.99 at 5×3. A per-pixel bar would
punish exactly what the mode exists for.

The 0.80 floor is set by the parts carrying the film-scratch overlay, and the
reason is structural rather than a defect: the plates are 320×201 and
composite through a *saturating* blend, so block-replicating the grain then
saturating is not the same as saturating then replicating. Parts without
scratch measure 0.96–0.99; parts with it, 0.81–0.96. The grain has no further
detail at any resolution, so there is nothing to fix — only to bound.

Sabotage `nativeink` draws the vector art with a 1-pixel pen and must fail
(it measures ink 0.522). All four gates green; the 320×200 output is unchanged
throughout, which the gate asserts directly rather than assuming.

### Still open

- 75 % of the show still presents block-replicated. The remaining 3D parts
  (world3, blob, `Loop_W2_01`) would follow the city's pattern and carry the
  same 60 Hz problem; everything else is procedural (needs the GPU) or
  bitmap-sourced (cannot benefit at all).
- **Nothing here has been looked at in a browser.** Every number above is a
  headless measurement.

---

## 10. The WebGL render path (2026-08-25)

`?gpu` runs the show's full-screen composite chain in WebGL2 fragment shaders
at 1600×1200. The CPU engine still renders 320×200 — that is the verified
artifact and later parts read it — so this evaluates the same chain a second
time at native resolution rather than replacing it.

### Answering the WebGPU question first

Checked against the code rather than in the abstract. The dividing line is
scatter (write to a computed address) versus gather (read from one); gather is
what a fragment shader does natively.

**Of the show's ~28 full-screen operations, all but one are gather.** The
exceptions:

| effect | shape | WebGL2 | WebGPU |
|---|---|---|---|
| `Do_Da_Funky_Caustics` | **true scatter** — photons accumulate into a 65×65 grid at gradient-computed addresses | possible via additive point rendering | exact, atomics in compute |
| `destroyScreenIII` | **serial** — each pixel's hash seed depends on the previous | needs a precomputed index | compute prepass can build it |
| marching cubes | variable-output geometry | transform feedback, awkward | compute + atomic append |

So **WebGPU unlocks nothing WebGL2 strictly cannot do** — it makes three
awkward things natural and is faster for compute-shaped work. The ceiling on
high-resolution coverage is not the API: it is that 20.4 % of the show is
bitmap-sourced (§4), which no GPU changes. Projected coverage with the GPU
path is ~75 % (the native tier plus the procedural tier), against 24.6 % on
the CPU today.

### How it is verified when nothing here can run a shader

Node has no WebGL, no WebGPU and no GL bindings, and the charter forbids
runtime dependencies. The gates that verified every other line of this port
**cannot execute a shader**. Hand-writing GLSL beside the CPU mixers would
have meant two implementations of the same arithmetic with nothing keeping
them in step — how the `-ffast-math` and frame-rate defects happened, except
no gate could ever have caught this class.

So each effect is written **once**, against an abstract operation set
(`web/js/gpu/ops.js`), and evaluated twice: a numeric backend that computes,
and a GLSL backend that emits shader text from the same expression. Two gates
then bracket the path:

- **`gpu-effect-parity`** — the numeric backend reproduces the hand-written
  CPU mixers exactly over 29,239 inputs, and the emitted GLSL is
  deterministic, bracket-balanced and declares every uniform it uses.
- **`gpu-chain-replay`** — the recorded command chain, replayed at 320×200,
  reproduces the engine's own framebuffer **bit for bit on 95 of 95 sampled
  frames**. This validates the recording, the snapshots, the ordering and the
  effect math — everything except the GL calls.

What that proves is the *derivation* and the *logic*. It does not prove the
shader executes correctly: texture formats, fetch semantics, driver integer
precision and framebuffer completeness are unverifiable here, and the browser
remains the only evidence for those.

### Two defects the apparatus caught before a browser could

- **The command recording was incomplete.** 39 of 95 frames failed the replay,
  because parts draw between composites — world4 renders its mask *between*
  two 3D passes, so the second pass and the flares land after the last
  recorded command. The recorder now mirrors what it produced and emits a
  sync whenever the CPU has changed a layer behind its back. 95/95 after.
- **No source sampler was ever declared.** Only table lookups registered
  themselves, so every generated shader referenced `u_screen`, `u_scratch`
  and friends without declaring them — *every shader in the show would have
  failed to compile on the first frame*. Now emitted from the source list,
  and the gate checks used-versus-declared uniforms so it cannot recur.

Also worth recording: the first emitter produced correct but wasteful shaders,
rebuilding the 777 accumulator once per output channel. Sub-expression binding
brought it to 4–15 texture fetches per pixel.

### Scope, measured

Eleven effects are on the GPU: the eight composites plus the displacement
family (`dspX`, `dspY`, `destroyXOr`). Weighted by show time that is
**302 GPU commands against 74 CPU handovers**, and 90 % of sampled frames
issue at least one GPU command.

The displacement family was the second tranche and mattered because
`Deform_Blur` ×4, the dissolves and `Loop_Dsp_I/III` are ~30 s of show whose
whole cost is per-pixel gather. One implementation note: the offset tables
hold SIGNED shifts and no unsigned texture format carries a sign, so the
table is uploaded biased by `DSP_BIAS` and the shader subtracts it back. That
is safe because every operation is modular in both backends and the final
index is provably non-negative — the saturation tables carry a 256-entry
guard band on each side for exactly that reason.

### What is still on the CPU, and why it is the hard part

Remaining handover, weighted by show time:

| show time | syncs/frame | loop | what the CPU still does |
|---|---|---|---|
| 24.0 s | 1.00 | `Loop_W4_02` | 3D passes + flares |
| 16.2 s | 0.97 | `Loop_D2` | caustics, `doBlurY`, scroller |
| 7.7 s | 0.80 | `Loop_14_No_Way_II` | typography |
| 7.2 s | 0.43 | `Loop_W3_03` | 3D + bilinear sky |
| 5.3 s | 1.00 | `Loop_6_05` | 3D, two passes |

**The remaining handovers are dominated by 3D rasterisation.** Small
per-pixel items will not move this: a part that renders 3D hands the screen
over once per frame regardless of how many composites follow.

Moving the 3D fill is tractable in principle — the engine already computes
transformed screen-space vertices, so only the fill needs to move — but it is
a subsystem, not an effect. It needs the mip-page selection (`computeMipMap`,
`mipScale`, `uoMip/voMip`), the cache-IV atlas uploaded as a texture, the
z-buffer, and four shader variants (UVc, env, flat, gouraud). It also forces
a decision the composites did not: the CPU rasteriser uses an affine-per-span
UVc approximation, and GPU hardware interpolates perspective-correctly, so
reproducing the original exactly means implementing the span subdivision in
the shader rather than taking what the hardware gives.

And it is the piece with the weakest verification story here. The composite
chain could be replayed on the CPU and checked bit-for-bit; a GPU rasteriser
cannot be, because replaying it on the CPU just re-runs the CPU rasteriser.

**Nothing here has run in a browser.** `?gpu` is untested against a real
driver.

---

## 11. The 3D fill: built, measured, and why it is not switched on

`web/js/gpu/geometry.js` captures the clipped triangle fan the rasteriser
produces, and `renderer.drawGeometry` draws it at 1600x1200. The CPU keeps all
the vertex work — transform, clip, painter's sort, mip selection — because
none of it scales with resolution and all of it is gated against the oracle.
Only the fill moves.

### What the measurements settled

| | measured per frame |
|---|---|
| triangles | mean 208, max 421 |
| distinct texture pages | max 83 |
| untextured (flat/gouraud) polygons | 7 % |
| **order-preserving draw runs** | **mean 116, max 276** |

**A correction worth recording.** The first version of this table read 6523
triangles and 3652 page-change runs per frame, and on that basis the design
bucketed triangles by texture page and used a depth buffer, on the grounds
that preserving painter's order would cost 220k+ draw calls a second. Those
figures were inflated thirtyfold: the probe summed across all the frames
`advanceTo` walks between samples instead of counting one. The real cost of
keeping the sort is ~7000 draw calls a second, which is nothing.

So **painter's order is preserved** and the depth buffer is gone. Only one
deviation remains: **perspective-correct interpolation instead of the
affine-per-span approximation** — a 1998 fill-rate optimisation rather than an
artistic choice, free on the GPU once the clip-space w carries z, and
consistent with §6's corrected-circles decision.

The lesson generalises: a measurement taken between `advanceTo` calls is a sum
over the frames it walked, not a per-frame figure. That is the second time
this session a wrong number nearly shipped a wrong design.

### Why it is off by default

**A rasteriser cannot be half-moved.** The composite chain could go to the GPU
incrementally because each effect is a pure function of layers: an unported
one simply leaves its pixels on the CPU and a sync ships them over. Drawing
does not decompose that way. The 3D fill, the lens flares, the particle and
font sprites and the line art all write the same buffer, so if the GPU draws
only the triangles then neither the pre-frame snapshot (which lacks them) nor
the post-frame one (which contains everything) describes the frame — the
result is missing flares and sprites, silently.

That is a structural property of the integration, not a bug to be fixed by
more care, and it is the reason this leg stops here rather than shipping a
path that renders most of a frame. `gpuGeometry: true` enables the recording
for development; the default keeps the sync, which is correct.

**What switching it on requires:** capturing the lens flares, the particle
sprites, the font/typography sprites and the line art the same way, so that
every write to the screen is either a captured draw or a captured composite.
Until then the sync is the correctness path.

### Verified as far as anything here can

The capture was checked across 72 geometry frames: max 14541 triangles, 83
buckets, **zero** non-finite vertices and **zero** degenerate triangles. (1713
vertices fall outside ±2000 px, which is expected — the clipper works against
a guard band, not the screen edge, and GL clips them.) All three geometry
shaders pass the same structural check as the effect shaders: balanced
brackets, `#version 300 es`, every identifier declared.

None of it has executed. There is no GPU in this environment.

---

## Status after the release split (2026-08-26)

`?native` and `?native3d` are **held back from the release**. The shipped
version at `productions/state-of-mind/web/` runs the show at 320x200 and
presents it with the exact integer upscale; native CPU rendering moved to
`productions/state-of-mind/web-gpu/` alongside the WebGL work.

This is a SHELL decision, not a code removal. The native implementation stays
in the shared engine, `remaster-timing`'s `nativeink` sabotage still gates it,
and the release simply does not expose a flag to ask for it — so it can be
switched on later without re-verification.

`?remaster` no longer implies `?native`. The two were coupled for convenience
and the coupling was the wrong default: §9's own numbers say the greets cost
~40 ms/frame at native against a 16.67 ms budget, so `?remaster` was asking
for a 60 Hz show it could not deliver. The remaster is now the re-timing and
nothing else.
