# state-of-mind — experimental renderers

**This is not the release.** The release is `../web/`: the show at 320x200,
presented by an exact integer upscale. A viewer gets the 60 Hz remaster; the
25 Hz show the oracle goldens are of is behind `?original`, and the
oracle-verified configuration is `?original&weld=1`.

Everything here is either unfinished or unverified. Two separate experiments
share this directory:

| flag | what it does | status |
|---|---|---|
| `?gpu` | replays the full-screen composite chain in WebGL2 at 1600x1200 | composites **verified**, see below |
| `?gpugeo=1` | also lets the GPU draw geometry, sprites and type | **known wrong** |
| `?native` | renders natively at 1600x1200 on the CPU | works, costs too much for 60 Hz |
| `?native3d` | also renders the 3D parts natively (implies `?native`) | ~17-40 ms/frame; pair with `?rate=25` or `30` |

The engine is **shared, not forked**. Everything under `../web/js/` is the same
code the release runs and the gates check. What differs is the shell in
`js/main.js` and the capture injected into `createFidelity`.

## What is verified

`npm run test:gpu-page` executes the path in headless Chrome. As of the last
run:

- WebGL 2.0 via ANGLE/Metal; `R16UI`, `R8UI` and `RGBA8` render targets are all
  framebuffer-complete, and `copyTexSubImage2D` works on integer formats. This
  was the question that mattered — if integer colour buffers had not been
  renderable the whole ping-pong design would have needed replacing.
- 25 shader programs compile and link.
- **Composites reproduce the CPU exactly**: 13 of 13 sampled frames across the
  show, 100% of block centres.
- `bilinUVMap` run standalone against the numeric gate's own fixture is
  768/768 exact, so the GLSL emitted from the abstract op set computes
  bit-identically to the engine's own function on real hardware.

Two Node gates cover the arithmetic without a browser: `gpu-effect-parity`
(15 effects, 62,655 input combinations, each written once against an abstract
op set and evaluated both numerically and as GLSL) and `gpu-chain-replay`
(the recorded chain replayed on the CPU and required to equal the engine's own
framebuffer bit for bit).

## What is wrong

**The drawing paths render a wrong image.** They raise no GL error; they simply
do not match. Coarse block-mean correlation and ink ratio say where:

| probe | ink vs CPU | block-mean r |
|---|---|---|
| t=62s sponsor | **2.163** | 0.239 |
| t=178s greets | 1.500 | 0.292 |
| t=165s | 1.369 | −0.025 |
| t=137s logo (ray tunnel) | 0.573 | 0.007 |
| t=78s city | 0.900 | 0.300 |

Composites-only is 100% for every one of those frames, so the chain around
them is right and the rasterisers are not. That split is the one the
architecture predicted: every effect is written once against an abstract op
set and gated numerically against the CPU mixer, a rasteriser has no such
route, and the parts with no numeric gate are the parts that are wrong.

## How to work on it

The method is **isolation, not hypothesis**. Three plausible guesses — null
integer samplers, an unseeded geometry target, glyphs attributed to the wrong
layer — each cost a full headless run and each changed the numbers by nothing.
The one isolation test answered its question on the first attempt.

So for each remaining path: run the pass **alone**, at 1:1 scale, against a
fixture whose expected output comes from the engine's own function, and
compare. `test/gpu.html` has that shape already for `bilinUVMap`; copy it.

Since the emitter is proven correct on hardware, every remaining defect is
plumbing — texture setup, uniforms, attribution, ordering — not arithmetic.

Two rules that cost a run each to learn:

- **Anything that varies per frame must be a uniform, or it must be in the
  program cache key.** `scrollDesc` folded the scroll offset into the GLSL
  string while the cache keyed only on effect, source shapes and destination
  size, so the first frame's shader was reused all part and the scroll froze.
  The numeric backend cannot catch this class; it never caches.
- **Never fall back to the render target.** Binding `out.tex` to a sampler
  while `out` is the attached colour buffer is a feedback loop, and
  `GL_INVALID_OPERATION` is what it looks like from outside.

`work/re/NOTES.md` legs 21-27 and `work/re/RESOLUTION.md` have the full record.
