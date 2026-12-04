# The inspector adapter contract

`tools/inspect/` is deliberately production-agnostic. It knows how to sweep a
timeline against a reference capture, rank what it finds, and draw an
inspector; it knows nothing about any particular demo. Everything specific
lives behind one object the production's page exposes as `window.__demo` when
loaded with `?inspect=1`.

Adding a production to the tooling means implementing this and nothing else.

```js
window.__demo = {
  id: 'lapsus',

  /** Parts in show order. `captureStart` is where the part begins in the
   *  reference video, which is the only thing the tools need in order to line
   *  our frames up against it. */
  schedule() -> [{ name, phase, start, dur, captureStart }],

  /** One entry per instant to compare. The production decides what is worth
   *  sampling — skipping fade ramps, say, where a frame is mostly veil and
   *  scoring it measures the fade table rather than the renderer. */
  plan(stepSeconds) -> [{ part, phase, local, captureTime }],

  /** Draw exactly that sample, deterministically. Must NOT depend on previous
   *  calls: a sweep has to be reproducible and is free to sample out of order.
   *  Returns whatever the production knows about the frame (see below). */
  async render({ part, local, only }) -> info | null,

  /** What is on screen right now — the inspector's resource panel. */
  state() -> object | null,

  /** OPTIONAL. What this adapter supports beyond the required surface, so the
   *  inspector can hide controls that would silently do nothing. */
  features: { only: true },
};
```

## `render()` must leave the frame ON THE CANVAS

Every consumer of this contract screenshots the canvas immediately after
`render()` resolves — the sweep via `toDataURL`, the inspector for its live
score and its note evidence. So `render()` is not finished when the engine has
advanced; it is finished when the canvas shows that frame.

This is easy to break without noticing, and expensive when you do. A demo
driving a 25 Hz show from a 60 Hz `requestAnimationFrame` loop is asked for the
same frame about 2.4 times in a row, so skipping the upload when the frame
number has not changed is an obvious and correct optimisation for playback —
and fatal here. A WebGL drawing buffer is discarded once it has been
composited, so a skipped upload hands back a **fully black PNG with no error
anywhere**. state-of-mind did exactly this: 19 of 368 sweep samples read back
black, 13 scored r=0.000, and two whole parts reported a median of 0.000 built
entirely from frames that render correctly. A third part scored a perfect 1.000
because a black readback was compared against a black reference.

If the production keeps such an optimisation, it must be disabled whenever the
adapter is installed. `productions/state-of-mind/web/js/main.js` gates it on
its own `?inspect=1` flag for this reason.

A schedule row must also have a **positive `dur`**. `plan.mjs` refuses a
non-positive one rather than clamping it: a row whose duration is negative
produces samples at negative `local` times, and since a sample renders
`start + local`, those land elsewhere in the show while still carrying the
part's name. A terminal marker phase should simply not be published.

## `render()`'s return value, and `state()`

Both return a free-form object. The tools display whatever is there and only
special-case a few conventional keys, so a production can report as much or as
little as it can cheaply know:

| key | meaning |
|---|---|
| `objects` | count of drawn objects |
| `triangles` | triangles submitted |
| `texturedGroups` | draw groups that bound a texture |
| `camera` | which camera is live |
| `glError` | non-zero is always an issue, whatever the pixels say |

Anything else is shown as-is. Lapsus adds `hairLines`, `particleCount`, `zoom`,
`fovXdeg` and `near`, which is exactly the sort of thing that makes a bad frame
diagnosable without opening a debugger.

## Two clocks

The one genuinely awkward thing a real demo does is run more than one clock.
Lapsus has two MP3s with a load between them, so part-local time and capture
time are related by a per-phase offset rather than a single constant. That is
why a plan entry carries BOTH `local` (what to render) and `captureTime` (what
to compare against) instead of one timestamp: a production with a single clock
just returns `captureTime = offset + local`, and the tools never learn the
difference.

## Where the reference comes from

`prod.json` — `captures[0].path` and `captures[0].trackOffsetsMs`. The tools
read the capture; the adapter owns the offsets, because only the production
knows which track a part belongs to.

A production may also carry `captures[0].visualTrackOffsetsMs`. When an engine
starts its audio and its frame clock at measurably different instants, the two
cannot share one origin: the audio offset is what an amplitude-envelope
correlation measures, and the visual offset is where the *pictures* line up.
Lapsus splits by 40ms in phase 2 because the binary resets its QPC timer only
after the synchronous `FSOUND_PlaySound` returns. Anything comparing frames
takes `visualTrackOffsetsMs ?? trackOffsetsMs`; anything measuring or aligning
audio keeps reading `trackOffsetsMs`, or it would re-measure its own output.

## What the SECOND implementation taught us

Wonder (`productions/wonder/web/js/main.js`, `?inspect=1`) is the contract's
second implementer, and it was chosen precisely because it is not shaped like
Lapsus. It needed **no changes to any tool** — which is the result this contract
was hoping for — but it did expose three things the first implementer had hidden.

**1. "Part" is not always exclusive.** Lapsus parts own the screen one at a
time. Wonder's manager (0x410bf0) runs a LAYERED timeline where several effects
are live at once: a sample at t=37.5s has four clips active. So a per-part score
means "the whole frame while this part was active", and a low score indicts the
frame rather than that part alone. Adapters for layered productions should
expose the full active set in `state()` so the inspector can show what actually
contributed. Do not assume a part is a scene.

**2. `plan()` is boilerplate and should not be.** Both adapters implement the
same sampler — inset from the ends, at least five samples per part however
short. Five is a correctness property, not taste: three cannot show a spread,
and a coarse grid over an uneven part reports the good half and hides the
defect. Because it is copied, it can drift between productions and silently
make two ports incomparable. It belongs in the sweep, defaulted from
`schedule()`, with `plan()` becoming an optional override for productions with a
genuinely irregular timeline.

**3. Capture phase is universal, and both ports found it independently.** Lapsus
needed `visualTrackOffsetsMs` because its QPC timer resets after
`FSOUND_PlaySound`. Wonder's `work/reference/README.md` documents the same class
of split from the other direction: `FSOUND_SetMixAhead(30)` plus visuals driven
from `FMUSIC_GetOrder` make the picture lead audible output by ~30ms, and its
30fps capture adds 0-33ms of frame phase on top. Only the engine's 30ms belongs
in playback; the rest is a comparison-only quantity. **Two independent engines,
the same distinction** — it should be a first-class `prod.json` field rather
than something each production discovers for itself.

Note also that a production may deliberately not retain its capture (Wonder's
is fetched on demand and is explicitly "not a pixel-exact oracle" — 30fps,
recompressed, resolution-converted). `sweep.mjs` fails clean in that case and
names the fetch command, which is the right behaviour: the adapter is still
worth implementing, because the inspector, the schedule and the asset map do
not need a reference.

## Readiness

Set **`window.__demoReady = true`** after `window.__demo` is assigned and the
page can accept `render()` calls. Assign the adapter LAST, so that a harness
waiting on either signal cannot race a half-built object.

This was unspecified until Wonder became the second implementer, and the cost is
worth recording. `sweep.mjs` waited on `window.__lapsusReady` — the first
implementer's PRIVATE flag name — so Wonder, which set `__wonderReady`, never
satisfied it. The wait had a 600s timeout but CDP's own `protocolTimeout` fires
at 180s, so the failure surfaced as `Runtime.callFunctionOn timed out` from deep
inside puppeteer, naming neither the production nor the missing flag. The sweep
now waits on `__demoReady === true || !!window.__demo` and contains no
production name at all.

## Optional: `positionAt(showTime)` — a musical coordinate

Return a SHORT LABEL for where `showTime` sits in the music, or `null`. The
inspector prints it beside the sample and knows nothing about what it means, so
a production can return whatever coordinate it actually thinks in.

Show time is monotonic but says nothing about musical position, and for engines
that drive visuals from the music the two are not interchangeable. Wonder's
executable reads `FMUSIC_GetOrder`, so its own coordinate is the XM ORDER, and
`mystified.env` maps order boundaries to seconds — `positionAt` returns
`"order 11"`. A production with no musical structure omits the method.

## Layered timelines

A "part" is not always exclusive. If several parts can be live at once, the
inspector needs to say so, and it derives that from `schedule()` alone — any
part whose `[captureStart, captureStart + dur)` contains the cursor. No adapter
work is required, but two things follow that are worth knowing when reading a
sweep of a layered production:

- **A per-part score indicts the FRAME, not the part.** The sample is filed
  under one part; the picture is everything live at that instant. The inspector
  now lists the others as "also live".
- **Parts must be drawn in LANES.** Packed into one row they paint over each
  other and only the last drawn survives. The inspector greedily first-fits by
  start time, which degenerates to a single lane exactly when parts never
  overlap, so exclusive productions are unaffected.

### Isolating layers: `render({ only })`

A layered production cannot be diagnosed from its scores alone. When three clips
are live, one number describes three layers, and improving one of them need not
move it at all. So `render()` takes an optional `only`:

```js
render({ part, local, only })
//  only: array of clip ids to composite — a WHITELIST, exactly ?only= semantics.
//        Omitted or null = every live clip, the unchanged behaviour.
//        An EMPTY array means composite nothing, NOT "no filter". Those are
//        different requests and an adapter that collapses them will draw the whole
//        frame at the moment the user has unchecked every layer.
```

**Layers need not be parts.** By default the panel's layers are the schedule's parts live at
the instant. An adapter whose frame is layered differently reports its layers for the frame
just rendered as `state().objects = [{ id, … }]`, and the panel lists those ids instead —
each must be valid in `only`. Sonnet does this: its bands are exclusive, so by schedule every
frame has one layer, while the frame is the text (`obj 1`), the border (`obj 2`) and the
band's scene object; `only` takes those ids, and the band's own name keeps everything.

Declare `features: { only: true }` when you support it. The inspector hides its
layer panel otherwise, and every existing caller that never passes `only` is
unaffected.

Pass it **per call**; do not add a setter. `render()` must stay deterministic and
`state()` must stay pure (below), and a mutator puts the enabled set somewhere
`state()` would then have to report.

**An isolated render is not "the composite minus that layer."** Effects inherit GL
state from whatever drew before them. Wonder's `0x4106a0` never sets a blend function
at all: at capture 18.692 it draws additively only because `effect_408ca0`'s 300
petals left `GL_SRC_ALPHA/GL_ONE` in force, and muting that layer composites the
survivors differently than they were in the full frame. So the inspector's per-layer
delta is a *contribution to this frame's score*, not that layer's score — and a
plausible-looking isolated frame is not evidence about how the layer behaves in situ.

**And it does not stop at the frame boundary.** Genoaux's `tunnel` is the last link in
its chain and, being immediate mode rather than a display list, ends with `GL_BLEND`
still enabled — so the NEXT frame's first layer inherits it, and its "opaque" black
meshes stop occluding. Frame 1 and frame 2 are different pictures, and frame 2 onward
is the one a viewer sees. A one-shot `render()` from a cold context therefore returns a
frame that never appears during playback.

If a production's engine leaves state standing across frames, **`render()` must prime**
— draw the frame, then draw it again — so that its result is the settled one and the
call is repeatable, as required above. Genoaux and Channel 5 do this in `primeFrame`.
A harness cannot do it for you: it cannot know how many frames the state takes to
settle, and calling `render()` twice from outside would be indistinguishable from a
caller that simply wanted two frames.

Related: the sweep now sorts every sample by capture time before drawing.
`plan()` is built part-by-part, and a layered production's parts are not in
start order — Wonder's clip table begins at 0s, jumps to 9.862s, then back to
0s — so the score trace zigzagged across the canvas and "next sample" jumped
around the show. Sorting is correct for exclusive timelines too, where it is
already the order.

## The one-instant tools

Four tools sit beside the sweep and go through the same adapter, so a spot check
and a sweep sample are the same frame:

```
node tools/inspect/score1.mjs   <prod> <part> <local> [k=v ...]   how close
node tools/inspect/frame.mjs    <prod> <part> <local> [k=v ...]   what differs
node tools/inspect/channels.mjs <prod> <part> <local> [--box=…]   colour/cast
node tools/inspect/phase.mjs    <prod> <part> <local> [span step] wrong time?
```

They were written per-production first, with the schedule compiled in, and that
cost more than duplication: the lapsus copies extracted their reference frame at
full resolution and scaled during comparison, while the sweep scaled at
extraction. The two renditions differ by 0.24 mean luma and correlate at
0.999957 — enough to move a score by ~1e-4, so a tool and the gate never quite
agreed about what "the reference at time T" was. Sharing `demo.mjs` and
`compare.mjs` makes them agree by construction.

`--query=` on the sweep and bare `k=v` arguments on these tools are the same
mechanism: they reach the renderer, so an authenticity path (`?quality=original`)
or a one-variable experiment can be scored rather than only eyeballed.

## `state()` must be pure

`state()` must be a function of the last `render()` argument and nothing else —
no accumulation across calls. `render()` is already required to be repeatable;
this makes the requirement checkable, because a pixel assertion only says
"different" while a `state()` assertion says *which field*.

## `prod.json` capture fields

The comparison tools read `captures[0]`. Four fields carry meaning beyond
"where the file is":

| field | why it exists |
|---|---|
| `path` | gitignored; `tools/fetch/capture.mjs <slug>` rehydrates it |
| `sha256` | pins OUR capture. A mismatch on refetch means the ground truth changed, which is a warning and not routine noise |
| `captureFps` | the capture's own frame rate. A 30fps capture of a 60fps demo carries an irreducible 0–33ms frame phase; a 60fps one does not. Record it so that ambiguity is visible rather than discovered |
| `alignmentOffsetMs` / `trackOffsetsMs` | where the port's clock sits against the capture |

**Audio alignment and VISUAL alignment are different measurements**, and both
ports that looked found the same thing from opposite directions: lapsus's engine
resets its QPC timer *after* `FSOUND_PlaySound` returns (40ms), wonder's calls
`FSOUND_SetMixAhead(30)` and drives visuals from `FMUSIC_GetOrder` (~30ms lead).
So a production may carry `visualTrackOffsetsMs` beside `trackOffsetsMs`, and
anything comparing FRAMES takes `visualTrackOffsetsMs ?? trackOffsetsMs` while
anything measuring or aligning AUDIO keeps reading `trackOffsetsMs` — otherwise
the alignment tool re-measures its own output.

**Never carry an offset across a change of capture.** When wonder's capture was
replaced with a 60fps source, its `alignmentOffsetMs` was reset to null rather
than inherited: the old 0ms pin and its 0.7634 correlation score belonged to the
superseded video and said nothing about the new one. Re-measure, or record null.

## Optional: `frameRect()` — when the canvas is not the frame

Return `{x, y, w, h}` in canvas pixels: the sub-rect the demo actually draws
into. Omit it when the canvas *is* the frame, which is the usual case.

The tooling assumed canvas == frame until ptct, whose backing store is square
(960×960 under the harness) with the demo occupying a 960×800 band at `y = H/12`
— baked letterbox bars that its own CSS crops away for display. Comparing the
whole store against a full-frame reference scored a published, well-verified port
at median **r 0.1405**, while a single side-by-side showed the same scene at the
same moment. Declaring the rect took it to **0.3438** on the same samples.

The page must declare it rather than the tooling detect it. Bar detection would
be actively dangerous: a legitimately dark frame has no content to bound, and
lapsus's `empt` ends on black. The page already computes this rect to lay itself
out, so it is free and exact there.

Note the rect can depend on a query parameter. ptct's `?aspect=classic` shows the
whole 4:3 frame *including* the bars, so `frameRect()` returns the whole canvas
in that mode — and scoring it against a capture of the band collapses to 0.053,
which is a useful confirmation that the rect is doing real work.
