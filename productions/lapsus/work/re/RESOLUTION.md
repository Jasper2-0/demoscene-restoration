# Resolution — `?remaster`, and what native rendering costs here

Lapsus shipped at 640×480 and the web restoration reproduced that literally: a
0.31-megapixel drawing buffer upscaled by the browser with
`image-rendering: pixelated`. `?remaster` renders into the largest budgeted 4:3
box the display can show instead, in device pixels.

Written from measurements taken 2026-08-26. Every number below is reproducible
with the commands in §10.

---

## 1. What the original was

`Display` ctor `FUN_0040b050`, `new Display(0x280, 0x1e0, fullscreen=1, ...)` —
640×480, `glutGameModeString("%dx%d:%d@%d", 640, 480, 32, 60)`
(ENGINE.md §2, RENDER.md:770-780). **Square pixels at 4:3.**

That last part is a finding by its absence, and the first thing to say to
anyone arriving from the state-of-mind campaign. That production is 320×200
shown at 4:3 — a 5:6 pixel aspect — so its native mode had to pick 1600×1200 to
make each source pixel an exact 5×6 block, and it inherited an integer ladder
(1600/3200/4800) it must stay on. **Lapsus has no pixel-aspect correction to
make and no ladder to preserve.** An honest 4:3 box of any size is faithful,
which is why the pick below is a continuum rather than a set of rungs.

### The aspect ratio is not 4:3, and must not be touched

`main.js:1284-1287`:

```js
fovX  = 2 * Math.atan(1 / zoomAt);
right = Math.tan(fovX / 2)     * NEAR;
top   = Math.tan(0.375 * fovX) * NEAR;   // fovY = 0.75*fovX AS AN ANGLE
```

The frustum's aspect is `tan(fovX/2) / tan(0.375·fovX)`, which is 4:3 only in
the small-angle limit — at the common `zoom = 3.2` it is **≈ 1.3514**, about
1.4 % wider than 4:3. That slight anamorphic stretch is the engine's, and it is
baked into the *projection*, not the viewport.

Two consequences:

- The frustum contains **no canvas term at all**, so rendering into a 4:3 box of
  any size reproduces the original geometry exactly, stretch included.
  `?remaster` changes pixel count, not geometry.
- RENDER.md:869 already states the rule as a checklist item: *"Viewport = full
  canvas; do not derive aspect from it."* If a non-4:3 mode is ever wanted, it
  must pillarbox with the viewport — never by adjusting `right`/`top`.

The original engine worked the same way (RENDER.md:186-195): a hardcoded virtual
640×480 space with `glViewport(0,0,w,h)` from the reshape callback (0x40b870)
doing the stretching. Rendering at another resolution is something this engine
was always structured to do.

---

## 2. The pick

`web/js/present.js`. Sizes are `w = 4c, h = 3c` — the 4:3 primitive cell — so
the aspect is exact with integer dimensions for free, and 640×480 is `c = 160`.

1. device pixels: `dw = floor(innerWidth·dpr)`, `dh = floor(innerHeight·dpr)`
2. largest box: `c = floor(min(dw/4, dh/3))`
3. budget: `c = min(c, floor(sqrt(budgetPx / 12)))` — since `w·h = 12c²`
4. hardware: clamped by `MAX_TEXTURE_SIZE`, `MAX_RENDERBUFFER_SIZE`,
   `MAX_VIEWPORT_DIMS`
5. **`c` snapped even** — a backing store odd in either axis cannot map to a
   whole number of device pixels under any centred fit, which puts the browser's
   resampler back in the path the mode exists to remove
6. **floor at `c = 160`** — `?remaster` must never render *worse* than the
   artifact, and this is also what guarantees `scale ≥ 1`, which the pen formula
   depends on to stay positive

`?remaster=<width>` overrides and **ignores the budget** (steps 4-6 still
apply): an explicit width is a deliberate request, and the gates pin theirs.
`?remaster`, `=1`, `=auto` and anything unparseable all mean auto — `=1` is the
presence idiom every other flag in `main.js` uses and would otherwise mean a
one-pixel-wide demo.

### The budget, and why it is not yet measured

`DEFAULT_BUDGET_PX = 8_300_000`.

| backbuffer | Mpx | ×640×480 | acc pair (2×RGBA8 + 2×D16) | 4× MSAA default FB |
|---|---|---|---|---|
| 640×480 | 0.31 | 1× | 3.7 MB | ~11 MB |
| 1280×960 | 1.23 | 4× | 14.7 MB | ~39 MB |
| 1920×1440 | 2.76 | 9× | 33.2 MB | ~88 MB |
| 2304×1728 | 3.98 | 12.96× | 47.8 MB | ~127 MB |
| 3200×2400 | 7.68 | 25× | 92 MB | ~246 MB |
| 3840×2880 | 11.06 | 36× | 133 MB | ~354 MB |

**This is reasoned from memory, not from frame time, and it should be lowered by
measurement.** The knee is nearer 4 Mpx (2304×1728, scale 3.6), where the two
framebuffers total ~175 MB and a 2560×1440 display at DPR 1 still renders
*exactly* natively. The measurement that should decide it: parameterise `W`/`H`
in `work/verify/livetrace.mjs` and `cost.mjs` (both hardcode 640×480 today), run
them at 640/1280/1920/2304/2880 on the reference machine, find where p99 crosses
16.7 ms in the heaviest parts (kartonki, krediili, hairball), and set the budget
one step below. `?remaster=<width>` overrides either way, so this is a default
rather than a ceiling.

The acc pair is only allocated when a feedback part first draws, so the cost is
not paid by a viewer who never reaches silli.

---

## 3. The tiers

**NATIVE — real detail gained.** Every mesh in all 22 parts, hair (krediili,
hairball), particle billboards (world units throughout — `work/js/particles.mjs`
never touches screen pixels), the fades (clip-space fullscreen quads). Mesh
textures also sharpen for free: they are `LINEAR_MIPMAP_NEAREST` with mipmaps
generated (`main.js:703-707`), so a larger target simply selects a finer level.

**FIXED — magnified, and the ceiling on how good this looks.** Backdrops
(640×512), loading screens (640×512), empt's 256×256 stamp. Blown up 3× with
LINEAR these go soft; that is inherent to the assets, not a defect.

**PROCEDURAL — none.** This is the single biggest structural difference from
state-of-mind and the reason this remaster is ~250 lines where that one forked a
renderer. Lapsus has no per-pixel effect chain: the accumulator is a 1:1
`texelFetch(ivec2(gl_FragCoord.xy))` copy (`main.js:891-900`) with no kernel
offsets and no pixel constants, so it scales for free. Nothing had to be ported.

---

## 4. Everything measured in screen pixels, with a verdict

| site | what | verdict |
|---|---|---|
| `main.js:914,925` | acc colour/depth allocation | canvas-driven; **needs reallocation** — §5 |
| `main.js:938,959,1304` | the only three `gl.viewport` calls | already canvas-driven, correct |
| `main.js:1824` | `uViewport` for the hair expansion | already canvas-driven, correct |
| `main.js:1841` | `uLineWidth`, **device pixels** | scaled — §6 |
| `main.js:1332-1333` | backdrop crop | **was a latent bug** — §7 |
| `main.js:868` | virtual 640×480 ortho for `drawPicture` | pure NDC mapping, scales free |
| `main.js:1864,1994` | `Math.trunc` on empt/paleksi stamps | **faithful** — virtual space, leave it |
| `ACC_FS` `floor(c)` | 1/255 decay quantization | a real effect at scale — §8 |
| `main.js:177` | `antialias: true` on the default FB only | pre-existing asymmetry, unchanged |
| `index.html` | `image-rendering: pixelated` | scoped off under the flag — §9 |

Nothing in `work/js/hair.mjs` or `work/js/particles.mjs` is in screen units:
hair's only screen-space work is `HAIR_VS`, and it is topological
(`toLineVerts` emits ±1 sides). No GLSL in the tree contains `640.0` or `480.0`.

---

## 5. Two things that only bite once something reallocates

Both were latent — correct while the buffer was allocated once and never freed,
wrong the moment a resize exists.

**`acc` never kept its depth renderbuffers.** `main.js:907` was
`{ fb: [], tex: [], cur: 0, ready: false }` and the renderbuffer at
`main.js:921` was a **loop local**. Deleting a framebuffer does not delete its
attachments, so every reallocation would have leaked ~13 MB of depth,
invisibly, until the context was lost. `acc.depth[]` and `accFree()` exist now.

**WebGL never updates the viewport when the drawing buffer is resized.** It is
set once, from the drawing-buffer size at `getContext` time. All three
`gl.viewport` calls live inside `renderAt`/`accDecay`/`accBlit` — but the boot
loading screen (`main.js:2637-2642` → `drawLoadingScreen` → `drawPicture`) draws
**before any of them run** and sets no viewport of its own. Sizing the canvas
without `gl.viewport` puts `loading.jpg` in the bottom-left 640×480 corner of a
2304×1728 buffer. Sizing is therefore one operation in `present.js`, never two.

`accInit` also now checks `checkFramebufferStatus` and falls back to 640×480
rather than rendering silli, pehko and empt silently black on a constrained GPU.

### The resize path

Debounced 250 ms on `resize` + `fullscreenchange`, sharing one timer so entering
fullscreen coalesces to a single apply. **The listener never touches GL** — it
sets a flag and `tick()` applies it, between frames, where `rendering === false`
by construction. Installed only past the `single` and `inspect` early returns: a
sweep's backbuffer must be fixed for the life of the page or its samples are not
reproducible.

`present.beforeResize` is the hook `main.js` registers `accFree` on, so there is
no resize path — the player's handler or a harness calling
`__lapsusPresent.set()` — that can forget to drop the buffers.

**The in-flight trail restarts from black.** That is the code's own semantics,
not a new rule: `renderLive` already passes `keep = 0` when
`accOwner !== part`, so clearing `accOwner` makes a resize "a new owner" through
one already-verified line. Rescaling the old trail would be a lie about the
decay — the accumulator holds history drawn at the old pen width and old mip
levels, quantized to 1/255, so LINEAR would blend history samples and NEAREST
would decay in blocks; either way it shows a trail neither resolution would ever
produce. The cost is bounded by `fbWindow`: silli ≈ 0.35 s, empt ≈ 0.7 s,
pehko ≈ 1.5 s, once, just after the drag stops.

---

## 6. The pen — measured zero, and why that is a result

`glLineWidth(3.0f)` @0x424173 is in **device pixels**, and `HAIR_VS` expands
wide lines to triangles by exactly that many. At scale 3 a strand keeps its
three pixels and loses two thirds of its angular thickness.

The model (`present.js`): ink of a stroke is `length_px · (pen + c)`, `c` the
per-edge coverage margin, which does *not* scale. Comparing by **mean** luma —
the scale-free form, since total light and pixel count both grow as `s²`:

```
mean(s,p) ∝ s·L·(p+c) / (s²·N)  ⟹  p = s(3+c) − c  ==  3s + c(s−1)
```

Written in the `3s + c(s−1)` form because that returns **exactly** 3.0 at
`s = 1` in floating point for any `c` — inertness by construction, which
`remaster-inert.mjs` then asserts.

`work/verify/penfit.mjs`, hair isolated by differencing with `?nohair=1`, raw
RGB at each frame's own resolution:

| scale | width | c\* | ink at c=0 | r@20×15 at c=0 |
|---|---|---|---|---|
| 2.0 | 1280 | 0.003 | 0.9997 | 1.0000 |
| 3.0 | 1920 | 0.004 | 0.9997 | 1.0000 |
| 3.6 | 2304 | 0.005 | 0.9996 | 0.9999 |

Spread 0.002 across three scales, so **one constant holds and the model's shape
is right**. Structure agrees independently: r@20×15 *peaks* at c = 0 and falls
either side (0.9993 at c = −0.5, 0.9981 at c = 1). Ink and structure choose the
same pen. `PEN_AA_MARGIN = 0` — naive linear scaling is correct here.

**Why lapsus is not state-of-mind**, which fitted a pen of 8 where the pixel
aspect said 5.5 (that campaign's RESOLUTION.md:313-330):

1. the base pen here is 3, not 1, so a fixed ~0.5 px margin is 14 % of the inked
   width rather than 36 %;
2. `HAIR_VS` expands **axis-aligned** — `off = (d.x >= d.y) ? (0,1) : (1,0)` —
   so a stroke quad's long edges are always axis-aligned and 4× MSAA lays down
   almost no coverage ramp. Their line drawer wrote an explicit AA ramp through
   a palette, and **that ramp is their margin**.

So the trap is real and the correction is production-specific. Transplanting
their constant would have made the hair ~8 % too bright; assuming linear without
checking would have been right by luck. Neither was knowable without measuring.

### The measurement found a bug in its own instrument first

`?nohair=1` originally reused Part_Pehko's `hairSuppressed`, on the strength of
the source comment saying it is *"a draw suppression, not a skip"*. That is true
of the **simulation** and not of the flag: `hairSuppressed` is pehko's whole
mode and also switches the particle systems **on**, via `(parP && hairSuppressed)`
in `onStep`. On krediili and hairball it removed the hair *and* started stepping
particles that are not otherwise there.

The tell was a **sign**. Hair blends `ONE/ONE`, so its ink cannot be negative —
and hairball read −88 mean luma. `penfit.mjs` now refuses to fit at all on
non-positive ink rather than reporting a number, and `?nohair=1` is its own
branch below pehko's, stopping at the draw and nowhere else.

---

## 7. The backdrop crop (fixed standalone, ahead of everything)

`main.js:1332-1333` computed the crop from `canvas.width/height`. Backdrops are
640×512 — 640×480 of artwork padded to a power-of-two height whose pad must fall
off the bottom (`main.js:713-721`). At any canvas ≠ 640×480 that yields `fv = 1`,
un-crops the pad and squashes every backdrop by 6.7 %: exactly the misalignment
the comment above it warns about. `drawLoadingPicture` (`main.js:2208-2209`) has
always used the right form.

It is a no-op at 640×480, so it landed alone and byte-identically: 110 samples
over 22 parts, 0 differing. The check has teeth — setting the divisor to 512
moves 30 samples across 6 parts (pene, loadpart2, kuubiotekniikka, diskojea,
turska, made).

---

## 8. What native rendering actually costs, measured

`remaster-native.mjs` at 1920×1440, 66 samples, 3 per part across all 22:

- **ink** worst 0.9161, median ≈ 1.000 — every part inside [0.90, 1.10]
- **structure** r@20×15 median 1.0000, worst 0.9976
- 66/66 samples carry content

The one real deviation is **empt at 0.916**, and it is the predicted one: the
accumulator quantizes to 1/255 in `ACC_FS` (`floor(value·255·keep)`), so the
thinner per-pixel additive contributions of a native render truncate to zero
more often and the trail is slightly shorter. `?accmode=round` exists for the
A/B. This is reasoned from the arithmetic and confirmed by which part it lands
on; it has not been separately isolated.

**Per-pixel correlation, and a finding that does *not* match the precedent.**
state-of-mind gates on coarse blocks because a native render there resolves
detail an upscale cannot, so per-pixel r falls with scale by design (their city:
0.77 per-pixel, 0.93 at 20×13, 0.99 at 5×3) and a per-pixel bar would reject a
correct frame. **Lapsus does not behave that way** — measured per-pixel r is
0.9863 worst, because both sides are GPU renders of the same geometry rather
than a replicated upscale against a native rasterisation. A per-pixel bar would
in fact pass here. 20×15 is kept anyway as the robust choice and because it is
what the other campaign's tooling speaks, but the claim "per-pixel would be
wrong here" would be false, so it is not made.

---

## 9. Presentation

`<canvas width="640" height="480">` stays as the HTML attribute — it remains the
definition of the no-flag backbuffer, and `present.js` writes nothing without
`qs.has('remaster')`.

`image-rendering: pixelated` is scoped to `canvas:not([data-remaster])`. Under
the flag it is not merely redundant but harmful: once the backing store is not an
integer multiple of the CSS box in device pixels it renders **uneven** pixels —
some three device px wide, some four. At 640×480 that never happens; at native it
always does.

Under the flag `present.js` pins the CSS box to `w/dpr × h/dpr`. Since `w`/`h`
are whole device pixels that maps back to exactly `w` device px and the browser
resamples nothing. When the pick is `capped` the box is deliberately smaller than
the window's 4:3 box and the browser upscales it once with its own filter — that
is display fitting, not image reconstruction, and is the one place smoothing is
wanted.

---

## 10. Verified, and how

Two gates, in `work/verify/gates.json`, neither marked `slow` — `run-gates.mjs:135`
reads `if (sabotage && gate.sabotage && !gate.slow)`, so marking them slow for
runtime would silently un-arm every sabotage. Neither may ever exit 77: they
compare the port against itself and have no precondition, and a 77 under
sabotage counts as *survival*.

### `remaster-inert.mjs` — the gate with an external anchor

`?remaster=640` must be the artifact, bit for bit. 110 samples over 22 parts,
**0 differing**.

**Three page loads, not two**, and this is the structural difference from
state-of-mind. Its engine is importable JS, so `remaster-timing.mjs` builds two
engines in one node process and hashes framebuffers directly. Lapsus's engine is
a browser page holding a WebGL2 context: no importable engine, no framebuffer in
node, so the two configurations must be two page loads. Cross-page bit-identity
is therefore not free — `repeatability.mjs:70-88` already treats sub-LSB
cross-page differences as GPU nondeterminism. So the reference is a paired
difference against a **same-vs-same control**: if the control is bit-identical
and the test pair is not, that is a real finding; if both differ equally, it is
the machine. On this machine the control is itself bit-identical, so the claim
is exact.

The shape assertions carry what pixels cannot, and one is load-bearing beyond
this gate: **`?inspect=1` alone must leave the flag off and set no
`data-remaster`.** `tools/inspect` reads the canvas *backing store* via
`toDataURL()` and rescales to 640×480 with ffmpeg, so a leaked flag would break
no harness at all — it would quietly move every score in the corpus, and only
`verdict.mjs:94-97`'s query-identity check would notice.

Sabotages: `scale` (=648) 110/110 differ · `pen` (=4) exactly 10/110, all
krediili and hairball, which is what proves the grid reaches the hair ·
`flat` fires the coverage floor.

### `remaster-native.mjs` — the shape of the native path

Width pinned at 1920: scale 3 exactly, and `1920/20 = 1440/15 = 96`, so the
block grid is exact on both sides with no partial blocks. A gate that took its
size from the runner's window would report different numbers on every machine.

**SIZE is asserted first**, because a bug that silently fell back to 640×480
makes every metric read exactly 1.000 and the gate pass perfectly while testing
nothing — which the `nosize` sabotage demonstrates.

**Ink and structure are independently load-bearing**, shown as a matched pair
rather than asserted:

| sabotage | what it injects | ink | structure |
|---|---|---|---|
| `ink` | `pen=3`, the un-scaled pen — the real defect | **0.5319** | 0.9536 (passes) |
| `warp` | `wmul=2`, a UV distortion | 0.9183 (passes) | **0.4954** |

Each is invisible to the other metric. state-of-mind's warning holds exactly: a
badly wrong pen renders the art nearly half as bright while correlating fine.

`stale` (never restores 1920) and `nosize` cover the size assertions.

**The resize round-trip needed a control too.** `empt` carries a per-part RNG
that advances per render, so one instant rendered three times running drifts
0.06–0.16 mean luma with **no resize anywhere near it** — the same magnitude a
round trip produces. An absolute threshold reported a resize bug that did not
exist. The assertion is now relative to each sample's own no-resize control
(silli and pehko measure 0.0000 drift on both). A stale FBO is not a subtle
fault — `texelFetch` would read a corner of a stale texture — so a generous
multiple of the control still catches it.

```
node tools/run-gates.mjs lapsus --sabotage      # 5 green, 7 bites, 0 blind
node productions/lapsus/work/verify/penfit.mjs  # the pen table in §6
node --test tools/test/lapsus-present.test.mjs  # the pick arithmetic, no browser
./scripts/build-lapsus.sh
```

---

## 11. Decisions, named and dated

All 2026-08-26 unless noted.

- **4:3 locked, frustum untouched** — *not a change.* The ~1.3514 anamorphic
  stretch is preserved exactly. The remaster changes pixel count, not geometry.
- **Device pixels, not CSS pixels** — Jasper's call. A Retina display renders
  natively rather than at half resolution.
- **Follow resize and fullscreen** — Jasper's call. Cost: the ping-pong pair
  becomes reallocatable, and the in-flight trail restarts.
- **Restart the trail from black on resize** — *a visible authored change*,
  bounded at ≤ 1.5 s, and the alternative would be a trail neither resolution
  produces.
- **Resolution only** — Jasper's call. No framerate change, no filtering or
  anisotropy change. One story per flag, which is the convention state-of-mind
  settled on after `?remaster` there used to imply native resolution and had to
  be split apart.
- **Drop `image-rendering: pixelated` under the flag** — part of the resolution
  story, and required rather than cosmetic (§9).
- **8.3 Mpx budget** — Jasper's call, and the one number here that is reasoned
  rather than measured. §2 names the measurement that should replace it.

---

## 12. Still open

- **The budget is not measured.** §2.
- **No ground truth exists above 640×480.** The capture is 640×480-class, so
  nothing at scale > 1 is compared to the tape — every native number is the port
  against itself. This is why `remaster-inert` is the more important gate.
- **Frame cost is unmeasured.** Fill rate rises ~9× at 1920 and ~27× at the
  budget cap. The show clock is audio-eased (`main.js:2436-2446`), so dropped
  frames judder rather than desync, but nobody has profiled it.
- **The `?accmode` interaction at high resolution is reasoned, not isolated.** §8.
- **Not yet looked at by a human on a real display.** The gates confirm ink,
  structure, size and reallocation; none of them can say it looks right.
- **The eight local harnesses hardcode 640×480** — `allparts`, `partclock`,
  `timing`, `hairdt`, `boot`, `cost`, `flicker`, `livetrace`, `loadingpic`.
  `loadingpic.mjs:25-26` does `gl.readPixels(0,0,640,480,…)` and under the flag
  would read the bottom-left corner and report nonsense. None passes the flag —
  **but do not add it without parameterising W/H first.**

  **AND THREE OF THEM NO LONGER RELY ON NOT PASSING IT** (2026-08-31, when
  native became the viewer default — §13). `boot`, `livetrace` and `loadingpic`
  load the plain URL with NO query, which now synthesises `remaster`. They are
  safe for a reason that is worth stating rather than rediscovering: they set a
  **640×480 viewport**, and the pick's floor is `c = 160` (§2 step 6), so
  `min(dw/4, dh/3) = 160` and the backbuffer resolves to exactly 640×480.
  `present.active` is true and `data-remaster` is set, but the buffer, the
  viewport and `penWidth()` (exactly 3.0 at scale 1, by construction) are
  unchanged. Both were re-run after the flip and still pass — `loadingpic`
  still reports 0.99999 for the 1:1 hypothesis against 0.65409 for the squashed
  one. **A harness that loads the plain URL at any viewport LARGER than
  640×480 will now get a larger backbuffer**, which is the trap that replaced
  the old one.

---

## 13. Native became the default, and Lapsus was published

**2026-08-31, Jasper's call.** Everything above was written while `?remaster`
was opt-in. It is now what a viewer gets, and Lapsus ships as
`https://jasper2-0.github.io/maturefurk_lapsus/`. Nothing in §§1-9 changed —
the pick, the pen, the tiers and the crop are the same arithmetic. What changed
is which query string the presenter is handed.

### The flip is three lines, and where they sit is the whole argument

`main.js`, beside `applyBackbuffer`:

```js
const presentParams = new URLSearchParams(qs);
if (!headless && !qs.has('remaster') && !qs.has('original')) {
  presentParams.set('remaster', '');
}
const present = applyBackbuffer(canvas, gl, presentParams);
```

Three properties, in the order they matter:

1. **`qs` is not mutated.** Some thirty sites below read it, and `present.active`
   must remain the single truth about what was actually picked.
2. **The shared arithmetic is untouched.** `createPresenter` still decides on
   `qs.has('remaster')` alone; `shared/present/js/backbuffer.js` is
   checked-vendored into both lapsus and nowhere and `npm run
   check:shared-runtime` gates the drift. The flip is made by synthesising the
   query, not by teaching the shared module about defaults. This is nowhere's
   pattern (`nowhere/web/js/main.js:126-143`) followed deliberately.
3. **`headless` never flips.** `single` (`?scene=&t=`) and `inspect`
   (`?inspect=1`) moved to module scope so the pick — which happens before
   anything draws — can see them. Every harness URL is one of three shapes:
   `?inspect=1` plus extras, `?scene=&t=`, or a pinned `?remaster=<width>`.
   The first two are headless; the third asks for its own size.

`?original` is the viewer's way back to the blessed configuration.

Measured immediately after the change, at a 1600×1200 viewport:

| URL | backbuffer | `data-remaster` | `present.active` | scale | pen |
|---|---|---|---|---|---|
| *(plain)* | 1600×1200 | `1600` | true | 2.5 | 7.5 |
| `?original` | 640×480 | null | false | — | — |
| `?inspect=1` | 640×480 | null | false | — | — |
| `?scene=&t=` | 640×480 | null | false | — | — |
| `?remaster=1280` | 1280×960 | `1280` | true | 2.0 | 6.0 |

### The launcher, and why it needed a gate of its own

The page grew a title card over the demo's **own loading screen** — `bootFrame`
already drew `pics/loading.jpg` with the engine's fade `clamp0((t-0.5)*0.5)`,
so there is no poster asset and nothing to keep in sync — plus a `#start`
button and a loading bar over `load()`'s known list.

That put presentation state on the measured paths for the first time:
`body:not(.playing) canvas` dims the canvas to opacity .55 under a filter.
`tools/inspect` reads the backing store via `toDataURL()`, which CSS does not
touch, so the dim alone could not move a score — but a launcher rendering over
a measured page would corrupt anything that composites instead. `html.headless`
removes it outright and kills the transitions, and
`work/verify/launcher-inert.mjs` asserts all of it across three page loads with
four sabotage modes.

**The dim turned out to be defended twice, and the sabotage modes measured that
rather than assuming it.** `body:not(.playing) canvas` and `html.headless
canvas` sit at equal specificity with the headless rule later, so dropping
`body.playing` (mode `dim`) trips the playing-state assertion while the canvas
stays at opacity 1; only dropping `html.headless` (mode `poster`) removes both.
Keep both rules.

### Two findings the new watched-path gate produced immediately

`tools/smoke-prod.mjs` had never been pointed at Lapsus, because it hardcoded
`productions/<slug>/web` as the server root and this page reaches out of `web/`
into `../../work/js/`. It now takes `smoke.root` / `smoke.path` from
`prod.json`. On its first real run it failed twice, both genuinely:

- **A deliberate 404.** `makePart` fetched `<part>.lws` unconditionally and used
  the 404 as the signal that Part_Empt has no scene — a fact known before the
  request. Every other harness drives one part at a time and never loaded
  `empt`, so nothing had ever seen it. Now `NO_SCENE` skips the fetch. Shipping
  a deliberate 404 is exactly the console noise `build-lapsus.sh` adds a favicon
  to avoid, and it makes a real missing asset harder to see.
- **The freeze sabotage did not bite**, and the reason is a property of the
  clock worth recording: **the show clock is double-anchored.** `showClock()`
  free-runs on `performance.now` and eases toward `audio.currentTime`, and its
  "a real seek" branch snaps to the audio whenever the two differ by more than
  `SEEK = 0.25`. So pausing the audio leaves the wall clock driving — and the
  easing floor guarantees at least half the wall time, which is precisely what
  `smoke-prod`'s clock check tests — while pinning `performance.now` alone makes
  the seek branch fire every frame and track the audio instead. Only both
  together stall it. `smoke.freezeExpr` does both.

### What publication itself found, and no local harness could

Three defects surfaced only once the site was served over a network, and all
three were invisible on `tools/serve.mjs` because PHASE1 loads there in **0.5 s**
against **15-35 s** from GitHub Pages. Measured 2026-08-31 after the first
publish, reported as "it hangs after finishing loading having pressed start".

- **The progress bar could never be seen.** `#bar` lives inside `#launch`, and
  `body.playing #launch` sets `opacity: 0` — and `begin()` added `playing` as
  its FIRST action. The bar faded out at the instant it began reporting. The
  viewer got a static `loading.jpg` and nothing else for the whole download.
  The launcher now holds until the parts are in, and `playing` is added only
  when there is something to hand the screen over to.
- **The soundtrack downloaded strictly last.** Assigning `audio.src` is what
  starts the fetch and `startPhase` did it only after every part was in —
  measured at 15.3 s against parts finishing at 15.2 s. 868 KB that had fifteen
  idle seconds to arrive in was a serial wait instead. `primeTrack(1)` in
  `begin()` now overlaps it: the mp3 is requested at 0.0 s, before the first
  `.lws` at 0.9 s. `primeTrack` is idempotent per track because assigning the
  same `src` restarts the media load algorithm and would throw the prime away.
- **Nothing drew between the loading screen and the first frame.** `booting`
  was cleared BEFORE `await startPhase(1)`, so the boot loop stopped while
  `tick()` had not started — a frozen canvas for as long as `play()` took to
  resolve on an unbuffered mp3. `booting = false` now happens after.

**And a fourth, latent, that the same reading exposed:** if `play()` is refused,
`audio.currentTime` stays 0 while the wall clock advances, so the "a real seek"
branch fires every frame and pins `shown` back to 0 — the demo runs at time zero
forever and looks hung, with no error anywhere. The easing that makes this clock
robust with the audio alive is what freezes it with the audio dead. `audioLive`,
set from `play()`'s own outcome, drops the easing entirely in that case and lets
the wall clock be the whole model — which is what the engine's QPC clock was.

**And one the network had nothing to do with**, reported straight after: the show
did not come back to its initial state when it ended. `Demo::update` quits at
`t > 112.0` and that was the whole of it — `stopped = true` and a status line.
The player loop then returned every frame forever, leaving the last frame of
hedi frozen under no launcher, with no way to start again: the page had a dead
end in it. index.html's `body.ended #launch` rule had been written for exactly
this moment and was never reached, because nothing ever set the class.

`finish()` now does the inverse of `begin()` in the same order — pause the
track, restart the boot loop so the POSTER is what the title card fades in over
rather than a frozen final frame, drop `playing`, add `ended`, and offer
`replay` on the button. The run half of `begin()` was split out as `runShow()`
so replay is the same code rather than a second copy that drifts, and the four
pieces of state a second run must not inherit — `stopped`, `phase`,
`handingOver` and `accOwner` (the feedback trail is per-part history) — are
reset in one place. The phase-2 parts deliberately stay loaded, so a replay
hands over on the track instead of fetching 6 MB again.

`launcher-inert` covers the whole arc now, and reaches the end in about forty
seconds rather than 220 by driving `audio.currentTime` through the clock's own
seek branch — the production's real path to the end, not a back door into
`finish()`. Its `deadend` mode is precisely the shipped bug.

**The lesson for the next production.** Every gate in this tree serves assets
from local disk, so none of them can see a defect whose only symptom is
*duration*. `tools/smoke-prod.mjs` watches the right path but at the wrong
speed. Throttling the harness (`Network.emulateNetworkConditions`, 700 KB/s) is
what made all three reproducible on demand, and is the cheapest way to see this
class of defect before a viewer does.

### Still open, unchanged by publication

Publication did **not** close §12. In particular `verdict` and `disagree` still
exit 77: there is no `work/verify/inspect/run.json` and no blessed
`baseline_golden.json`, so the two gates that score against the reference
capture do not rule on a now-live artifact. nowhere's `remaster-inert.mjs:20-28`
names this as the difference between the two productions, and publishing turns
its hypothetical into a real one. The published README says so in as many words.
