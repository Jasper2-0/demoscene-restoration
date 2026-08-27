# Resolution — `?remaster`, and the production that needed nothing corrected

Wonder shipped at 640×480 and the web restoration reproduced that literally.
`?remaster` renders into the largest budgeted 4:3 box the display can show
instead, in device pixels.

Written 2026-08-27, from measurements. Every number below is reproducible with
the commands in §10.

Read alongside `productions/lapsus/work/re/RESOLUTION.md` and
`productions/nowhere/work/re/RESOLUTION.md`. Those two documents are mostly about
things that had to be **fixed** before the resolution could change. This one is
mostly about their absence, and the absences are the content: wonder is the third
consumer of `shared/present`, it is the cheapest by a wide margin, and knowing
*why* is what tells the next production which of the three it resembles.

---

## 1. What the original was, and both traps that are not here

640×480, square pixels at 4:3.

**There is no anamorphic stretch to preserve.** Lapsus's §1 warns at length that
its frustum's aspect is `tan(fovX/2) / tan(0.375·fovX) ≈ 1.3514`, about 1.4 %
wider than 4:3, and that rendering must not touch it. Wonder has no analogue.

**There is no integer ladder to stay on.** state-of-mind is 320×200 shown at 4:3
— a 5:6 pixel aspect — so its native mode had to pick 1600×1200 to make each
source pixel an exact 5×6 block. Wonder's pixels are already square. An honest
4:3 box of *any* size is faithful, which is why the pick is a continuum.

Both are stated because a reader arriving from either campaign will go looking,
and finding nothing is the finding.

### The aspect ratio is consumed as a RATIO, everywhere, and must stay that way

Wonder builds its projection in three places and not one of them contains a pixel
count:

- `shared/exp-renderer.js:127-140` — `perspectiveMatrix(camera.fov, width / height, 1, 10000)`,
  with `width`/`height` read from `mgl.gl.canvas`;
- ten effects inline the same frustum — `halfWidth = tan(fov / 2)`,
  `halfHeight = halfWidth * canvas.height / canvas.width` — in `faceted.js:43-45`,
  `clock.js:30-32`, `credits-design.js:7-9`, `woah3.js:35-37`, `boxical4.js:29-31`,
  `end.js:45-47`, `check.js:19-21`, `spherical.js:35-37`, `energy.js:29-31`,
  `shite-design.js:89-93`. `shite-design.js:90-91` carries the provenance:
  *"Wonder stores horizontal FOV. FUN_00403340 uses tan(fov / 2) for left/right
  and multiplies top/bottom by the 3:4 viewport ratio."*;
- six more assert 4:3 as a literal frustum `(-0.5, 0.5, -0.375, 0.375, …)` —
  `dark-horizon.js:74`, `dust-tunnel.js:71`, `max-texture-tunnel.js:80`,
  `design-tunnel.js:335`, `intro-overlay.js:50`, `bubble.js:272`. `-0.375` is
  `0.5 × 3/4`.

So a 4:3 box of any size reproduces the geometry **exactly**, and `?remaster`
changes pixel count and nothing else. The two forms must not be reconciled: the
literal-frustum six are correct as they stand, and the ten canvas-derived ones
are correct *only while the pick is locked to 4:3*, which it is by construction
(`shared/present/js/backbuffer.js`, `w = 4c, h = 3c`). If a non-4:3 mode is ever
wanted it must pillarbox with the viewport, never by adjusting the frustum.

---

## 2. The pick

`shared/present/js/backbuffer.js`, vendored to `web/js/shared/backbuffer.js`.
Unchanged from lapsus and nowhere, and unchanged **by** wonder — the third
consumer needed no new arithmetic, which is the argument for the module having
been promoted out of lapsus in the first place.

Sizes are `w = 4c, h = 3c`; `c` is picked as the largest even cell count that
fits the display in device pixels, is inside the 8.3 Mpx budget, is inside the
hardware limits, and is at least 160 (= 640×480, the floor). `?remaster=<width>`
overrides and ignores the budget, which is how the gates pin 1920 on every
machine.

`web/js/present.js` is 8 lines of code under a long comment, and the comment is
the interesting part: it records that wonder needs **neither** resize hook.

---

## 3. Why wonder needs no pen, and no shim change

This is the headline difference from both precedents.

**Lapsus** had `glLineWidth(3.0f)` @0x424173 in device pixels, expanded to
triangles in `HAIR_VS`; it had to fit an AA margin against its own hair at three
scales to get `penWidth(s)` right. **Nowhere** had it worse — GL lines are one
device pixel and cannot be widened at all (`ALIASED_LINE_WIDTH_RANGE` is `[1,1]`
on ANGLE), so `minid3d7` grew a whole line-expansion path, and the survey
initially named kubus the biggest winner when it was in fact the one part that
*regressed*.

**Wonder draws no lines and no points.** Grepped across
`productions/wonder/web/js/**`:

```
LINES · POINTS · lineWidth · pointSize      → no matches
640 · 480 · 320 · 240                       → no matches
createFramebuffer · createRenderbuffer
  · bindFramebuffer · readPixels
  · copyTexImage2D · copyTexSubImage2D      → no matches
```

The capability exists in the shim and wonder never enters it: `minigl.js:855-858`
clamps `lineWidth` to the hardware range, `:859-862` stores a point size, `:70`
writes `gl_PointSize`, and `:1005-1092` hold the line draw paths. Every particle
and billboard in the show is world-unit geometry submitted through
`mgl.begin(QUADS)` or `mgl.begin(TRIANGLES)` inside a perspective frustum, so it
scales with the projection.

There is therefore **no constant to fit and no shim to modify**. Nowhere's
campaign had to fix four latent bugs in `setRenderScale` before it could be used;
wonder does not use it, because MiniGL has no logical-viewport concept and wonder
has no screen-pixel 2D coordinates that would need one. Every 2D pass sets a
normalised ortho — `wonder-backdrop.js:33` and `introduction-poem.js:30` are
`ortho(-1, 1, -1, 1, -1, 1)`, `beginning.js:100` is `(-1, 1, -1.4, 1.4, …)`,
`end.js:74` is `(-0.95, 0.95, -1.5, 1.5, …)`, `scene-mask.js:48` slides an ortho
in world units.

---

## 4. The one real hazard: the latched viewport

`mgl.viewport` (`shared/minigl.js:863`) is a bare passthrough to `gl.viewport`,
and it is called from **exactly one place** in the whole port:
`shared/exp-renderer.js:127-129`, which derives it from `mgl.gl.canvas`.

Effects that never enter `ExpSceneRenderer.render()` — bubble, bubblebath,
dark-horizon, design-tunnel, dust-tunnel, intro-overlay, introduction-poem,
max-texture-tunnel, scene-mask, wonder-backdrop — never touch the viewport at
all. They inherit whatever is latched, which at boot is the implicit viewport
WebGL sized from the drawing buffer at `getContext` time and **never updates
again**. Resizing a canvas does not move it.

So sizing the canvas without a `gl.viewport` would put those ten in the
bottom-left 640×480 corner of a 1920×1440 buffer — silently, with no GL error and
no exception.

**`applySize` already makes the viewport part of the sizing operation rather than
a separate step**, and it does so because lapsus learned it the hard way: its boot
loading screen drew before any of its three `gl.viewport` calls ran, and put
`loading.jpg` in the corner of a 2304×1728 buffer. That fix, made for a different
production against a different renderer, is what makes wonder's remaster a
two-line change. It is the clearest payoff the shared module has produced.

Wonder has no early-draw trap of its own: everything between `new MiniGL(canvas)`
and the first `renderAt()` is asset loading and texture upload.

### The signature, and how the assertion found its own shape

`remaster-native`'s VIEWPORT check asserts the viewport **at the start of every
frame**. Two weaker proxies were tried first and both were measured wrong:

1. *"the clip declares no `.exp` asset"* — wrong in both directions.
   `effect_40fe10` (wonder-backdrop) and `effect_40f2f0` (scene-mask) name an
   `.exp` in their clip data but are drawn by their own classes and never call
   `ExpSceneRenderer.render()`, so the proxy labelled two genuinely latched clips
   as EXP and shrank the tier being checked.
2. *"the frame made zero `mgl.viewport` calls"* — measuring it is what showed it
   is too weak. Only **1 sample of 44** makes zero calls, because wonder's clips
   overlap and at nearly every instant some concurrent EXP layer re-sets the
   viewport. That says nothing about ordering *within* a frame: a non-EXP effect
   compositing before the frame's first `mgl.viewport` call still inherits the
   latch.

The state a frame *begins* in is the property that governs the inherited case, it
is defined for every frame, and it is what is asserted — 44/44.

Under the `viewport` sabotage the whole-frame ink reads **0.1111 = exactly 1/9**,
which is `1/SCALE²`. That is not a coincidence to smooth over: it is the
arithmetic signature of a correct render confined to the bottom-left ninth, and
it is the fastest way to recognise this specific bug from a log alone.

---

## 5. Filtering — there is no decision to make

Nowhere had to argue at length for keeping `D3DTFG_POINT`, because its backdrops
are 640×480 blits whose pixels *are* the output pixels, and POINT-magnifying them
is arithmetically what `image-rendering: pixelated` already produced.

**Wonder's situation is not that.** Its backdrops are 256×256 and 512×256 —
`backg.jpg` 512×256, `overtake.jpg` / `d1_.jpg` / `y1.jpg` /
`DarkHorizonOfDreams1__.jpg` 256×256, `vsz_d2.jpg` 512×512 — stretched over a
640×480 frame. They are **already** magnified before `?remaster` exists. There is
no 1:1 blit to preserve and no blocky character to lose.

The filter is `GL_LINEAR` everywhere, and that is the executable's, not a choice:
`js/raw-assets.js:21-32` records an apitrace of the whole show containing *"70
GL_LINEAR and 5 GL_NEAREST across 75 filter calls"* and no `*_MIPMAP_*` filter
anywhere. Every upload passes `mipmap = false` (`main.js:159`,
`exp-renderer.js:91`, `raw-assets.js:33-41`), so `minigl.js:650` sets
`TEXTURE_MIN_FILTER = LINEAR` on a single level. Zero code change.

**One thing improves for free.** With a single mip level and `LINEAR`
minification, aliasing is entirely a function of the on-screen texel:pixel ratio.
Raising the resolution moves that ratio toward magnification, so mesh textures
shimmer less. It is a gain by omission rather than by any constant, and it is not
separately measured.

---

## 6. What the native path measures

`remaster-native` at 1920×1440 — scale 3 exactly, and `1920/20 = 1440/15 = 96`,
so the 20×15 block grid is exact on both sides with no partial blocks. 44
samples, two per part, all 22 parts:

```
ink       median 0.9999   worst 0.9991 (effect_40c760)   all within [0.98, 1.02]
r@20x15   median 1.0000   worst 0.9999
viewport  44/44 frames begin at 0,0,1920,1440
coverage  44/44 samples carry content
```

**The bounds are tighter than either precedent's, and that is earned rather than
strict taste.** Lapsus needs `[0.90, 1.10]` because its accumulator quantizes to
1/255 and its pen is a fitted constant; nowhere needs room because its wireframe
is rasterised differently at each scale. Wonder has neither — no lines, no
feedback buffer, no pixel-unit constant anywhere — so the same geometry is simply
sampled more finely. The measured spread is 0.0011 wide and the band is 0.04, about
18× that, and still an order of magnitude tighter than the other two. Real defects
land nowhere near it: the precedents measured 0.53 (un-scaled pen), 0.79 (thin
wireframe), 0.92 (UV warp) and 0.0055 (no foreground).

### The tiers, and the payoff

`changedFrac` — the native frame box-downsampled to 640×480, counting pixels that
differ from the base render by more than 1 LSB. **Reported, never floored**:
nowhere planned a per-part floor for the same quantity and found it would have
failed a correct frame, since its kaleido legitimately changes only 3.7 %.

Median **24.6 %** of frame area changes, range 8.3 % – 43.6 %:

| clip | effect | changed | | clip | effect | changed |
|---|---|---|---|---|---|---|
| `effect_40c760` | boxical | 43.6 % | | `effect_40cea0` | boxical4 | 24.6 % |
| `effect_40f8e0` | bubblebath | 37.9 % | | `effect_40ccc0` | check | 23.7 % |
| `effect_40d060` | max-texture-tunnel | 36.6 % | | `effect_40d790` | dark-horizon | 23.6 % |
| `effect_40dab0` | dust-tunnel | 33.2 % | | `effect_410100` | spherical | 22.9 % |
| `effect_410300` | woah3 | 32.7 % | | `effect_4138a0` | introduction-poem | 21.0 % |
| `effect_40b040` | design-tunnel | 29.6 % | | `effect_40c990` | faceted | 18.4 % |
| `effect_40ec40` | shite-design | 29.3 % | | `effect_40de00` | intro-overlay | 13.9 % |
| `effect_40f2f0` | scene-mask | 29.3 % | | `effect_4106a0` | beginning | 12.0 % |
| `effect_408ca0` | bubble | 28.0 % | | `effect_40fa30` | credits-design | 9.5 % |
| `effect_40ea30` | energy | 25.2 % | | `effect_40fc00` | clock | 9.5 % |
| `effect_40fe10` | wonder-backdrop | 24.6 % | | `effect_40bfa0` | end | 8.3 % |

**Wonder gains more evenly than nowhere and for a different reason.** Nowhere's
distribution is bimodal — 96.3 % on kaleido against 3.5 % on fire — because
eleven full-frame 640×480 POINT backdrops are *exact* at integer scale and
everything drawn over them is not. Wonder has no exact tier at all: its backdrops
are low-resolution and already interpolated, so they shift slightly everywhere,
while the mesh scenes sharpen properly. Nothing here is bit-identical between the
two scales, which is also why nowhere's `identFrac` masking trick could not be
reused and the metrics are lapsus's whole-frame form.

The honest headline: **the meshes are the gain.** The lowest rows — end, clock,
credits — are the parts where a single large textured surface dominates the frame
and a finer sampling of a 256×256 source has little to add.

---

## 7. What the sabotages showed, including where they contradicted the plan

| mode | ink | r@20×15 | what else fired |
|---|---|---|---|
| `nosize` | 1.0000 | 1.0000 | SIZE alone — every metric trivially perfect |
| `viewport` | **0.1111** | −0.3162 | INK, STRUCTURE, VIEWPORT, both ISOLATIONs |
| `warp` | 0.6305 | −0.0190 | INK, STRUCTURE, VIEWPORT, one ISOLATION |
| `flat` | 0.0000 | *(flat)* | INK, STRUCTURE, VIEWPORT, COVERAGE |
| `stale` | 0.9991 | 0.9999 | ROUND-TRIP alone |

**INK and STRUCTURE are not independently load-bearing here, and `warp` is where
that was expected to show and did not.** Lapsus can demonstrate the separation as
a matched pair — its `wmul=2` moves r to 0.4954 while ink stays *inside* bounds at
0.9183 — so the same UV doubling was chosen here to reproduce it. It does not:
wonder's textures are neither uniform nor tileable, so doubling the UVs changes
how much light is on screen as much as where it is, and ink falls to 0.6305. Every
sabotage that trips one trips the other, which is nowhere's result rather than
lapsus's.

Both are kept anyway, for nowhere's reason rather than a principled one: they fail
with different **numbers**, and the numbers are diagnostic. 1/9 says viewport,
0.0000 says nothing drew, 0.63 alongside a healthy median says the geometry is
intact and the sampling is wrong. The weaker claim is the true one, so it is the
one made.

**Two reporting bugs the sabotages found in the gate itself**, both fixed:

- under `nosize` the changed-area report box-downsampled a 640×480 frame by 3 and
  read out of bounds, printing a confident `11.0 %` median computed from nothing.
  It now prints `n/a` unless SIZE passed.
- `pearson` returns `null` for a frame with no variance, so with every sample flat
  the structure floor was compared against `undefined`. Written as
  `rs[0] < R_FLOOR` that would have **passed** a show in which nothing drew at
  all; it is written `!(rs[0] >= R_FLOOR)` for exactly that reason. COVERAGE would
  also have objected, but a gate should not need a second assertion to notice its
  first one had no input.

---

## 8. Inertness — the gate with an external anchor

`remaster-inert`: `?remaster=640` must be the artifact, bit for bit. **122 samples
over 22 parts, 0 differing** — and the same-vs-same control is *itself*
bit-identical on this machine, so the claim is exact rather than noise-bounded.

Three page loads, not two: wonder's engine is a browser page holding a WebGL2
context, so the two configurations must be two page loads and cross-page
bit-identity is not free. The reference is a paired difference against a control.

Shape assertions carry what pixels cannot: `?remaster=640` gives 640×480 at scale
1 with no fallback, the GL viewport agrees with the canvas, the CSS box is pinned,
and — the one that matters most — **`?inspect=1` alone leaves the flag off, sets
no `data-remaster`, pins no CSS box, and gives a 640×480 canvas**.

**MSAA is asserted EQUAL, not zero.** MiniGL asks for `{ antialias: true }`
(`minigl.js:357-358`), so wonder renders with 4× MSAA. Nowhere asserts
`samples === 0` because its shim asks for none; copying that form here would have
failed a perfectly correct page. What matters is that the two configurations
agree.

### Why `leak` is one of wonder's three sabotage modes

`tools/inspect` reads the canvas **backing store** via `toDataURL()` and rescales
to 640×480 with ffmpeg (`compare.mjs:27,44-49`). A `remaster` leaking into a plain
`?inspect=1` would not break one harness — it would silently move every score in
the corpus.

Nowhere's gate can point at a blessed `baseline_golden.json` that would move.
**Wonder has none yet**: `work/verify/gates-result.json` shows `verdict` and
`disagree` both at 77 because no baseline has been blessed. So today a leak would
perturb nothing committed, and the day the first baseline is blessed it would be
baked into it invisibly and for good. That is an argument for arming the guard
now, not later.

`leak` patches **both** the A and A′ loads, because a real leak would live in
shipped code and be present on every unflagged load. Patching only A made the
control diff 122/122 and printed a reassuring *"no worse than the control —
machine noise"* while the leak was total. That is precisely the misreading this
gate exists to prevent, so the sabotage was corrected to model the defect
honestly.

---

## 9. Presentation

`<canvas width="640" height="480">` stays as the HTML attribute — it remains the
definition of the no-flag backbuffer, and `present.js` writes nothing without
`?remaster`.

**`index.html` needed no change at all**, which differs from both precedents.
Wonder never had `image-rendering: pixelated`, so there is no rule to scope off
and the un-flagged path is byte-for-byte what it was. `data-remaster` is purely a
signal for the gates and for anyone with devtools open.

Under the flag `applySize` pins the CSS box inline to `w/dpr × h/dpr`, which
overrides `index.html:10`'s `min(100vw, calc(100vh * 4 / 3))` rule. Since `w`/`h`
are whole device pixels that maps back to exactly `w` device px and the browser
resamples nothing. When the pick is capped the box is deliberately smaller than
the window's 4:3 box and `body { display: grid; place-items: center }` lets the
browser upscale it once with its own filter — display fitting, not image
reconstruction, and the one place smoothing is wanted.

### Resize and fullscreen

Debounced 250 ms on `resize` + `fullscreenchange`, sharing one timer so entering
fullscreen coalesces to a single apply. The listener never touches GL: it sets a
flag and `draw()` applies it between frames.

Installed only when `present.active && !headless`, and the `!headless` is
load-bearing rather than tidy — it covers both `?t=` and `?inspect=1`, and a
sweep's backbuffer must be fixed for the life of the page or its samples are not
reproducible. `remaster-native` drives resizes explicitly through
`__wonderPresent.set()` instead.

**Nothing has to be freed and nothing restarts.** Lapsus must drop its feedback
ping-pong pair and its in-flight trail restarts from black; wonder owns no
size-dependent GPU resources, so `present.beforeResize` and `present.afterResize`
are both null. The round-trip 1920 → 1280 → 1920 returns a **byte-identical**
frame, asserted as exact equality rather than against a drift control, because
`renderAt` is a pure function of show time — the adapter contract requires it and
the sweep depends on it.

---

## 10. Verified, and how

```
node tools/run-gates.mjs wonder --sabotage    # 5 gates, 8 sabotage modes, 0 blind
npm run check:shared-runtime                  # no vendored drift
npm run test:tools                            # the pick arithmetic, no browser
./scripts/build-wonder.sh                     # asset + drift + dist guards
```

Two new gates in `work/verify/gates.json`, **neither marked `slow`** —
`run-gates.mjs` skips sabotage for slow gates, which would silently un-arm every
mode and make the arrays decorative. Neither may ever exit 77: they compare the
port against itself and have no precondition, and under `--sabotage` a 77 counts
as *survival* and is reported as `BLIND`.

**Then look at it.** Nowhere's `remaster-native` passed green while kubus's
wireframe was completely absent, and it was found by a side-by-side rather than by
a number. The instants worth opening are a mesh-heavy one (woah3, faceted,
boxical, which head the gain table) and one driven only by latched-viewport
effects (wonder-backdrop, dust-tunnel, intro-overlay) — for the latter the failure
signature is content confined to the bottom-left ninth.

---

## 11. Decisions, named and dated

All 2026-08-27.

- **4:3 locked, frustum untouched** — *not a change.* The remaster changes pixel
  count, not geometry. The literal-frustum sites and the canvas-ratio sites must
  not be reconciled; see §1.
- **Device pixels, not CSS pixels** — inherited from lapsus. A Retina display
  renders natively rather than at half resolution.
- **Follow resize and fullscreen** — Jasper's call, and free here.
- **Resolution only** — no framerate change, no filtering or anisotropy change.
  One story per flag, the convention state-of-mind settled on.
- **`GL_LINEAR` kept** — not a decision so much as the absence of one; §5.
- **8.3 Mpx budget** — the shared default, unchanged and still unmeasured.
- **Bounds set from measurement, not copied** — `[0.98, 1.02]` and `r ≥ 0.995`;
  §6. Copying lapsus's `[0.90, 1.10]` would have been a gate that could not see a
  10 % error in a production whose real spread is 0.1 %.

---

## 12. Still open

- **The budget is not measured.** Inherited from lapsus §2 unchanged, and wonder
  adds a wrinkle: MSAA is on (`antialias: true`), so the default framebuffer
  scales with sample count *and* resolution and is the dominant allocation at the
  cap. Nowhere's §10 already asks for this before the next production reuses
  `shared/present`; wonder is that production, and it still has not been taken.
- **Frame cost is unmeasured.** Fill rate rises 9× at 1920 and ~27× at the budget
  cap. Wonder has no `cost.mjs` and no timing gate.
- **No ground truth exists above 640×480.** The capture is 640×480-class, so every
  native number is the port against itself. This is why `remaster-inert` is the
  more important gate.
- **Not yet looked at by a human on a real display.** The gates confirm ink,
  structure, viewport, coverage, isolation and the resize round-trip; none of them
  can say it looks right. §10 names the instants to open.
- **The port itself is not signed off.** `prod.json` still carries
  `status.web: "engineering"`, and no `baseline_golden.json` has been blessed. The
  remaster is orthogonal — both gates compare the port against itself, so neither
  churns as the port improves — but §8's `leak` guard matters more the sooner that
  baseline exists.
