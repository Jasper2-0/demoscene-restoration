# Resolution — `?remaster`, what it gains, and what it cannot

Nowhere shipped at 640×480 and the web restoration reproduced that literally,
letting the browser upscale with `image-rendering: pixelated`. `?remaster`
renders into the largest budgeted 4:3 box the display can show instead, in
device pixels.

Written 2026-08-27, from measurements. Every number below is reproducible with
the commands in §11.

Read alongside `productions/lapsus/work/re/RESOLUTION.md` — same idea, and
almost none of the same engineering. Where the two differ, the difference is
this document's content.

---

## 1. What the original was, and the trap that ISN'T here

640×480, from `sAxiomSettings +0x18/+0x1c` (`js/kernel.js:29-30`). Square
pixels at 4:3.

**There is no anamorphic stretch to preserve.** Lapsus's §1 warns at length that
its engine's aspect is `tan(fovX/2)/tan(0.375·fovX)` ≈ 1.3514, not 4:3, and that
the frustum must not be touched. Nowhere has no analogue: `js/scene.js:73` is

```js
m[5] = cot * (width / height);
```

and `width`/`height` are consumed **only** as that ratio. All eleven sites that
pass `640, 480` into the camera path — `setCameraAsCurrent` in nine effects,
plus inlined `cot * (640 / 480)` in `kubus.js:76` and `kaleido.js:121` — are
correct unchanged at 4:3, and must **not** be rewritten to canvas dimensions.
`scene.js:347`'s `renderScene(..., { width = 640, height = 480 } = {})` defaults
are always in force; all eight call sites pass no options object.

Stated explicitly because a reader arriving from the lapsus campaign will go
looking for the trap, and finding none is the finding.

---

## 2. Where the work happens: the shim, not the engine

`shared/threestate/js/minid3d7.js` is a Direct3D 7 immediate-mode shim over
WebGL2, and it already carried `setRenderScale(s)`. Only half the viewport
scales:

* `gl.viewport` is multiplied by `s`, so the 3D rasterises across the whole
  drawing buffer and gets more samples;
* the `uViewport` uniform — what the XYZRHW path maps screen pixels through —
  stays **logical**, so every hard-coded 2D coordinate lands where it always did.

So nothing in `scene.js` or `effects/` had to change. Every XYZRHW call site
uses literal 640/480 rather than `canvas.*`: `backgr.js:32-33`, `picture.js:22`,
`sbs.js:68-69`, `zeusplay.js:23`, `kaleido.js:28`. The whole wiring in
`main.js` is: size the buffer, tell the shim the scale.

**The shim owns no size-dependent GPU resources** — zero `createFramebuffer` /
`createRenderbuffer` / `renderbufferStorage` / `framebufferTexture2D`;
`gl.createTexture` only where the caller supplies dimensions. Its only depth is
the default framebuffer's, which the browser reallocates on `canvas.width =`.
That is why nowhere's resize is three lines where lapsus needs `accFree()` plus
a trail restart, and why `present.beforeResize` stays null here.

`setRenderScale` was nevertheless **shipping untested in four ways**, all closed
before nowhere used it (see the commit): `renderScale` was never initialised;
`readPixel` treated logical coordinates as device pixels; `_applyViewport`
computed its y-flip from `canvas.height` rather than `gl.drawingBufferHeight`,
which a silent drawing-buffer clamp would have made wrong; and neither the API
doc nor the shim test mentioned it. The test now asserts the logical viewport
survives a scale, the GL viewport covers the buffer, and — pointedly —
**idempotence**, which is a direct detector for the double-apply bug
`setRenderScale`'s own comment records, where the 3D crops to a zoomed centre
while the 2D overlay coincidentally still lands correctly.

---

## 3. The R/S/G audit

Method from sonnet's `work/re/REMASTER_WIRING.md` §7: **R** = a sampling rate of
a continuous function (scale it) · **S** = a unit, threshold or count (must not
change) · **G** = a bound expressed in texels.

Grepped 2026-08-27 across `productions/nowhere/web/js/`, excluding the vendored
shim:

* **zero** references to `canvas.width` / `canvas.height` / `devicePixelRatio` /
  `innerWidth` — `main.js` was the only consumer and now goes through
  `present.js`;
* **zero** screen-derived typed arrays. No `307200`, nothing pixel-indexed.
  Every allocation is mesh topology, an algorithm grid (`slierten`'s
  marching-cubes field is resolution-independent), a matrix, or an asset-decode
  buffer sized from a file header;
* **zero** procedural per-pixel effects. All 14 are geometric or asset-bound —
  fire, smoke, kaleido and the flower move *vertices*, not pixels.

Two things that look like R and are **S**, both left alone:

* `effects/eff33.js:139` — `strip.yBase = -480 + 45 * i` is a **world-space** Y
  origin decoded from `33.srx`'s `.rdata`, neighbouring `-100.0`, `-130.0`,
  `400`, `375 - 15*i` from the same table. It has nothing to do with screen
  height and is the only constant in the production that could be mistaken for
  one.
* the `640, 480` pairs in the camera path — §1.

sonnet's transferable rule, which held here: *a screen-space size that divides
by its own logical 640 is correct at any render scale; one that divides by
`canvas.width` is not.*

---

## 4. The tiers, and the payoff ceiling

This section has no lapsus analogue, and it is the honest headline.

**Tier 0 — no gain, deliberately.** Eleven instances of the `backgr` plugin
blit a 640×480 JPEG over the **whole frame** at layer 0 on 10 of the 12 scenes
(`effects/backgr.js:139-140` sets `D3DTFG_POINT`/`D3DTFN_POINT`; it is the
most-used plugin in the demo). `kaleidoback` and `endpic` put a 640×480 bitmap
**on top** at layer 1 for a further ~24 s ≈ 12 % of runtime. All 25 anim PCX
sprites are 128×64 … 512×64, drawn at 1:1 logical size. `prod.json`'s own
capture note states it flatly: *"sliertenback.jpg's pixels ARE the demo's output
pixels."*

**Tier 1 — full gain.** kubus (303 line draws), fire (917 draws / 10 984 tris),
credits, sphere, kaleido, eff33/flower, greets, smoke, slierten, zeusplay.

**MEASURED, not estimated: 32.4 % of pixel area changes.** The survey estimated
25–35 % before the gate existed; `remaster-native` now computes it per part as
`1 − identFrac` and prints it on every run. Per-part, at 1920×1440:

| | changed | | changed |
|---|---|---|---|
| kaleido / kaleidoback | 96.3 % | slierten | 17.0 % |
| sbs, credits ×3 | 65.8 % | animscale, sphere | 15.8 % |
| endpic / sbs-2 | 64.9 % | boarderplay | 13.9 % |
| kubus | 49.3 % | greets | 11.5 % |
| 33 / flower | 23.2 % | fire | **3.5 %** |

`fire` is the shape of the whole production in one row: 914 cubes over a
full-frame photograph, and 96.5 % of the frame is the photograph.
`kaleido` is the opposite extreme for a reason worth knowing — `kaleidoback` is
an **alpha-blended** overlay at layer 1, so it inherits every changed pixel
underneath it rather than masking them.

**The demo will still look like a 640×480 bitmap show with 3D drawn over it,
because that is what it is.** This was worth doing because it is cheap and the
wireframes deserved it, not because it remasters the frame.

---

## 5. Why POINT and not LINEAR

The backdrops are magnified at scale > 1. Keeping `D3DTFG_POINT` is a provable
no-regression: POINT-magnifying 640×480 to 1920×1440 in GL is arithmetically
what `index.html`'s `image-rendering: pixelated` already produces today.

Switching to LINEAR would have been an authored change, and a worse one than it
looks. `backgr.js:11` documents the 1:1 POINT blit from the binary, and
`prod.json`'s `captureRectNote` grounds the **entire capture alignment** on it:
the affine fit that produced `captureRect` — and therefore `frameRect` — works
because that file's pixels are the demo's output pixels. A LINEAR backdrop would
invalidate the premise of the measurement the verification corpus rests on.

The decision is not merely documented but **checked**: see `identFrac` in §8.

---

## 6. `frameRect()` — the one thing that fails silently

`js/main.js` returns the band the capture never recorded, demo (0,0)-(637,472),
measured by `work/verify/capture-geometry.mjs`. It used to return those as
constants.

`tools/inspect/ADAPTER.md:291` says the rect is in **canvas backing-store
pixels**; `tools/inspect/compare.mjs:34-47` hands it to ffmpeg as `crop`
**before** the scale to 640×480; `demo.mjs:181` captures the backing store via
`toDataURL()`. At 3× an unscaled 637×472 crops the top-left **device** corner —
about 212×157 logical pixels — and stretches that fragment over the reference.
ffmpeg does not error. Nothing throws. Every score in a 225-sample sweep becomes
plausible garbage.

lost-vegas dodges this only by declaring no `frameRect` at all; **nowhere is the
only production in the repo that has one.**

It now derives from `canvas.width`, deliberately rather than from
`device.renderScale`: `canvas.width` is the same quantity ffmpeg's crop is
measured in and the same one `toDataURL` emits, so the rect and the image cannot
disagree even if a future resize path forgets to call `setRenderScale`. It
landed alone and inert, ahead of everything else.

Guarded twice: `remaster-inert` asserts exactly `{0,0,637,472}` at scale 1, and
`remaster-native` asserts exactly `{0,0,1911,1416}` at scale 3, before any
metric runs. A third guard — teaching `verdict.mjs`'s provenance check to
compare `frameRect` and `canvasSize`, which would protect every production
permanently — is **deferred**, and is the most valuable open item here.

---

## 7. The line expansion — nowhere's pen, one layer down

**GL lines are one device pixel and cannot be widened.** WebGL2 on ANGLE reports
`ALIASED_LINE_WIDTH_RANGE` as `[1,1]`, and the shim never called `gl.lineWidth`
anyway. Invisible at scale 1, where a device pixel *is* a logical pixel; at
scale 3 a wireframe keeps its 1 px and loses two thirds of its angular
thickness.

I had this exactly backwards while surveying: kubus's 303 line draws were named
the biggest single winner, and were in fact the one part that **regressed**, by
the largest margin in the show. It is lapsus's hair-pen trap with no uniform to
fit.

`minid3d7` now expands each segment into two triangles carrying the same FVF
bytes as its endpoints, plus a second stream naming the other endpoint and a
side, offset perpendicular in screen space by `lineWidth * renderScale` device
pixels. Because the expanded vertices keep the caller's vertex format, lighting,
fog, both texture stages and the flat-shade path work unchanged.

**Gated on `renderScale !== 1`, and the distinction from lapsus matters.**
Lapsus's pen formula `3s + C(s−1)` is exactly 3.0 at s = 1 for any C — inert by
*construction*. This cannot be: a rasterised quad does not reproduce GL's line
rasteriser (the diamond-exit rule), so scale 1 would shift pixels. It is inert
because it is switched **off**, which is a weaker guarantee, and
`remaster-inert` is what enforces it.

No ink fit was needed. With no MSAA on either page (`samples === 0`, asserted),
a 1-logical-pixel stroke conserves ink by construction, and the measurement
agrees: kubus reads whole-frame 1.009–1.019 against the 640×480 render at all
five plan instants, and ink|M 1.0172. Before the fix: 0.806–0.824.

The shim test measures thickness directly — 1 device px at scale 1, 2 at scale
2, 3 at scale 3, strictly increasing, and scale 1 unchanged after scaled draws.

### Two bugs it took, both worth keeping

**The perpendicular flips between the endpoints.** The shader derives its
direction as `(other − self)`, so an A vertex sees `B−A` and a B vertex sees
`A−B` — opposite. A raw side of −1 therefore offset the two ends in opposite
directions and the quad came out a bowtie. It rendered cleanly, with no GL
error, at exactly half the requested width. **The tell was not the width**: it
was that the lit rows *ended* at the line's centre instead of straddling it —
472..479 for a centre at 480. A symmetric error is a calibration problem; a
one-sided one is a frame-of-reference problem. I chased the factor of two
through the viewport algebra first; the probe that settled it dumped the
expanded attribute buffer and the lit row indices instead of reasoning about
NDC.

**GL never culls lines, so the expansion must not be culled.** That is precisely
why an effect can draw wireframe without ever touching `D3DRS_CULLMODE` — kubus
does, and the shim's default is `D3DCULL_CCW`, culling on. Handing those
segments to a cull test they had never been subject to made kubus's wireframe
disappear completely at scale 3. See §9: this one is a lesson about the gate,
not just about the shim.

---

## 8. What the native path measures

`remaster-native` at 1920×1440 (scale 3 exactly — an integer is required for the
box-downsample, and 1920/20 = 1440/15 = 96 makes the 20×15 grid exact on both
sides), one sample per part, 33 parts:

```
identFrac   median 0.824, range 0.037 (kaleido) .. 0.965 (fire)
ink|M       median 0.9996, range 0.9976 .. 1.0172
r|M @20x15  median 0.9989, worst 0.9934
```

**The metric is not lapsus's, and the measurements are why.** A whole-frame ink
ratio would be near-vacuous here: eleven full-frame POINT-magnified backdrops
read ~1.000 and are blind to the 3D. The same fact supplies the fix — because
the backdrop tier is *exact*, the pixels that are **not** exact are the 3D tier:

```
M = { p : blockSum(N, p) !== 9 * A[p] }
```

The mask comes free — no second page load, no `?backdrop=0` in shipped code, no
tolerance. Its complement is simultaneously §5's no-regression proof, and a
stronger one than differencing could give: those pixels are not close enough to
what ships today, they are the same bytes. `work/verify/supersample.mjs` carries
the argument for why the equality is exact (POINT min/mag, no mipmaps, no MSAA,
no sRGB, and a device-pixel centre landing a full 1/6 texel from any boundary at
scale 3).

There is deliberately **no per-sample identFrac floor**: kaleido legitimately
reads 0.037 (§4), and the floor originally planned would have failed a correct
frame.

### What the sabotages showed, including where they contradicted me

| mode | effect | result |
|---|---|---|
| `nosize` | run at scale 1 | SIZE alone; every metric trivially perfect |
| `linear` | force LINEAR filtering | EXACTNESS 0.824 → 0.152, **ink and r unmoved** |
| `nofg` | drop every 3D draw | ink 0.0055, r −0.3245 — **GAIN still passed at 35.3 %** |
| `thin` | restore the 1-device-px wireframe | ink 0.7949 (kubusback), r 0.9228 |
| `stale` | skip the resize return leg | ROUND-TRIP alone |

`linear` is the clean one: it moves EXACTNESS and nothing else, which is the
evidence that check earns its place.

**Two claims the sabotages disproved, corrected rather than left standing:**

* **GAIN does not catch a vanished foreground**, which is what I first wrote.
  `nofg` removes every 3D draw and GAIN still read 35.3 %, because pixels the 3D
  *should* have covered are still different from the artifact, so the mask stays
  large. What catches it is INK and STRUCTURE. GAIN is kept for the narrower
  claim it supports: the native path is not a no-op, and how far it reaches.
* **INK and STRUCTURE are not independently load-bearing here.** Every sabotage
  that trips one trips the other. Lapsus's gate could show that separation with
  a matched pair; over a mask this sparse the two measure nearly the same thing.
  Both stay because they fail with different *numbers* and the numbers are
  diagnostic — not because either is redundant in principle.

---

## 9. The gate was blind, and how that was closed

`remaster-native` **passed while kubus was completely broken.**

It renders 33 parts in one page. By the time kubus's turn came, some earlier
effect had left `CULLMODE` at `NONE`, so the un-culled expansion survived and
ink|M measured 1.0172. Rendered alone, on a cold page, the same instant read
0.6542 — the wireframe simply absent.

**It was found by looking at it.** The numeric gate was green; a 640-vs-native
side-by-side of kubus showed no wireframe at all. That is why *"then look at
it"* is a step and not a courtesy.

The gate now re-renders the parts most exposed to leaked state on a **cold
page**, at both scales — `repeatability.mjs`'s ISOLATION assertion narrowed to
the native path. Its teeth are demonstrated against the real defect rather than
an injected one: with the cull fix reverted it prints, in one run,

```
kubus   cold ink|M 0.6542   warm 1.0172
```

the warm number passing and the cold one failing side by side.

The general lesson, which is not specific to this production: **a whole-show
gate cannot see an order-dependent fault, and will report it as healthy.**

---

## 10. Cost — not measured

nowhere has no `cost.mjs` or `livetrace.mjs`, and no timing gate.

What is known: fire submits **917 draw calls / 10 984 triangles per frame**, and
the shim's own measured figure (`minid3d7.js`, the `bufferData` strategy note)
is 7.8 µs/call — roughly **7.2 ms/frame of submission before any GL work**, at
640×480, already close to a 60 Hz budget. The bottleneck is JS-side submission,
not fill: peak fill goes from 307 k pixels to 2.76 M, which is nothing for a
GPU that can run WebGL2. So native resolution should add ~0 % CPU and a rounding
error of GPU time.

That is an argument, not a measurement. The flag is opt-in and the budget is
clamped, so it did not block shipping — but the number to beat is 7.2 ms, and it
is worth taking before the *next* production reuses `shared/present`.

---

## 11. Verified, and how

```
node tools/run-gates.mjs nowhere --sabotage      # 15 green, 29 bites, 0 blind
node tools/run-gates.mjs lapsus --sabotage       # the shared refactor changed nothing
node tools/run-gates.mjs lost-vegas --sabotage   # the shim changed nothing
npm run test:shims                               # 53 assertions, incl. renderScale + lines
npm run test:tools                               # the pick arithmetic, no browser
npm run check:shared-runtime                     # no vendored drift
```

Two gates, in `work/verify/gates.json`, **neither marked `slow`** —
`run-gates.mjs` skips sabotage for slow gates, which would make the arrays
decorative. Neither may exit 77: they compare the port against itself and have
no precondition, and a 77 under sabotage counts as survival.

**`remaster-inert`** — `?remaster=640` must be the artifact. 173 samples over 33
parts, three page loads with a same-vs-same control, **0 differing**. Its header
says what lapsus's could not: here `verdict` and `disagree` do **not** skip, so
an inertness break silently moves a blessed corpus (`baseline_golden.json`,
medianR 0.9402, 225 samples, blessed 2026-08-24) by more than its own noise
floor of 0.005. Sabotages `scale`, `flat`, and `viewport` — the last drives
`setRenderScale(2)` *without* resizing the canvas, the double-apply failure the
shim's own comment records, caught twice over.

---

## 12. Still open

* **The third `frameRect` guard** (§6) — teaching `verdict.mjs`'s provenance
  check to compare `frameRect` and `canvasSize`, which converts "every score
  silently becomes garbage" into "provenance mismatch, exit 1" for every
  production. Deferred only because the inspect tooling had uncommitted work in
  it at the time.
* **Cost** (§10).
* **No ground truth above 640×480.** The capture is 640×480-class, so both
  native metrics are the port against its own verified render. `remaster-inert`
  is the only claim with an external anchor — and here that anchor is live.
* **Whether POINT-at-3× is what the original "would have looked like"** at
  1920×1440 is not a question the artifact can answer. What `identFrac` verifies
  exactly is that it is bit-identical to what ships today; the gate claims no
  more.
* **`dist/lost-vegas-webgl/js/minid3d7.js`** is a checked-in copy that
  `check:shared-runtime` does not cover, and there is no build script for it. It
  is now stale with respect to the shim changes.
* **`productions/lost-vegas/work/verify/fade.mjs:24`** calls raw `gl.readPixels`
  in device coordinates on a page that defaults to scale > 1 — a pre-existing
  latent bug in a script no gate runs.
* **Backdrop uprez** is the only thing that would move §4's ceiling, and it is a
  separate campaign: supersampled source art, off by default, with the
  1:1-POINT-blit alignment premise (§5) re-established for the new assets.
