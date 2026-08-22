# Wonder scratch ledger

Per METHOD.md, *Let a tool earn the right to be believed*. One line per script written
during an investigation, and what became of it. Nothing evidence-bearing may be left
only in `/tmp` when an investigation closes.

## 2026-08-20/21 — the draw-stream campaign

Investigation: why Wonder's parts score 0.78-0.86 when the draw stream matches the
executable. Produced two engine fixes (closing TCB endpoint bias 0.5 -> 0.75 for scalar
tracks; the shite deform's mirrored normal field) and five dead ends, two of which were
the measurement rather than the port.

### Promoted to `scratch/`

| tool | question it answered | why it survived |
|---|---|---|
| `extract-exe-texture.sh` | what image was ACTUALLY bound at a draw | only access to texture content; ids are reused so size cannot identify a texture |
| `decode-exe-texture.py` | ditto, base64 PNG out of `glretrace -D` | carries the bottom-up row-order fact |
| `compare-texture-to-asset.py` | is the port binding the same picture? | CHECK; validated at 1.06 (same) / 24.82 (unflipped control) / 45.16 (unrelated) |
| `check-shite-deform-normals.mjs` | is the modifier fed the engine's normal orientation? | proved the fix two independent ways: fit error 0.066 vs 3.330, survivors 174 vs 178 |
| `check-global-scale.py` | is the reference a scaled version of ours? | killed the "capture is zoomed" lead; fails on 4106a0 (1.06), passes on 40cea0 (1.00) |
| `extract-uv-range.sh` | what texcoords did the executable submit? | the truncated-scan counterexample is now a coverage assertion that exits 1 |

### Kept as lessons, inside the tools above

* **Frame search is underdetermined.** `frames.mjs` searched for the object-clock frame
  reproducing the executable's 174 surviving triangles; dozens of frames in [0,200) give
  exactly 174, and the clock was never wrong. Recorded in
  `check-shite-deform-normals.mjs`'s header as the false finding it prevents.
* **A partial scan manufactures a clean defect.** `uv18.sh`/`uv20.sh` scanned calls
  2664600-2668523 of a 1944-vertex draw and reported a 1.5x V-only scale error. The
  range is now an argument and the vertex count is checked; the failing case is the
  fixture in `extract-uv-range.sh`.
* **Row order is not obvious.** The first texture comparison read as a vertical-flip
  defect. The control is the WONDER text overlay (texture 27 @68.642), which decodes
  upside down. Recorded in `decode-exe-texture.py`.

### Not promoted — question recorded, script let go

Left to expire in `/tmp`. Findings from these are written up in `../re/EFFECT_STATUS.md`; the scripts were
one-shot readers, re-derivable in minutes, and none is the only access to its layer.
Nothing below is cited as evidence anywhere except through the write-ups named here.

* `facing.mjs`, `fitted.mjs`, `solve.mjs`-`solve4.mjs` — successive attempts at the
  facing rule and the deform fit. Superseded by `check-shite-deform-normals.mjs`.
  `facing.mjs`'s negative result (no variant of normals x sign x combine gives 174) is
  what redirected the search from the facing rule to the deform's input.
* `meshes.mjs`, `mat.mjs`, `bm.mjs`, `beg.mjs`, `quv.mjs`, `tracks.mjs`, `rec.mjs`,
  `rec2.mjs`, `shape.mjs`, `snap.mjs` — one-line `.exp` readers (mesh face counts,
  material blendMode/opacity, track keyframe times, stored texcoord ranges). These
  established that `boxical4.exp`'s Box01 is static and that its camera roll is keyed at
  frames 0/50/100, which localised the TCB defect to the final spline segment.
* `pet.sh`, `pet2.sh` — per-primitive state across the 300 batched petals; established
  they share one modelview and one texture pair, so the port's batching into 2x2700 is
  legitimate.
* `texid.sh`, `tp.sh`, `tp2.sh` — texture id/size/filter inventories; established that
  the executable never mipmaps, sets `GL_NEAREST` on 5 of 75 textures, and reuses GL
  ids across sizes (which is why identity-by-size fails).
* `tc.sh`, `tc2.sh`, `tc3.sh` — texcoord dumps, superseded by `extract-uv-range.sh`.
* `imp.mjs` — attempted to resolve GL entry points from the PE import table; Wonder
  resolves them dynamically, so they are not there. Negative result, recorded here only.

## 2026-08-22 — the issue-verification campaign (#31, #39, #42, #43, #44, #45, #32, #40)

Investigation: bring every open `prod:wonder` issue to a truthful state. Closed five
issues (#31, #39, #42, #43, #44) by verifying the port against the executable's own
held draw streams; advanced #45, #32 and #40. All findings in `../re/EFFECT_STATUS.md`.

### Not promoted — question recorded, scripts let go

All one-shot apitrace-dump readers, written in the session scratchpad, re-derivable in
minutes; every finding they produced is written up in EFFECT_STATUS.md and the issue
closes. None is the only access to its layer (the traces and the probe scripts that
produced them are the durable artifacts).

* `framestate.py`, `drawstate2.py`, `drawstate3.py`, `drawstate4.py` — per-frame
  state+draw extractors over `apitrace dump`. drawstate2's false finding is the lesson
  (below). drawstate4 added texcoord ranges and texture matrices (used for #44).
* `drawcolors.py`, `drawmv.py` — per-draw first-color and modelview extractors (used
  for #42/#43 and #44 matrix comparisons).
* quad extractors — pulled the intro overlay's three immediate-mode quads per frame
  (used for #39).

### Lessons, recorded here because the scripts are gone

* **Snapshot draw state at glBegin, not at glEnd.** Wonder tears texturing down
  INSIDE each begin/end block (ActiveTexture/Disable between the last vertex and
  glEnd). A tracker that folds those into the draw's state reports every draw
  untextured — a fully-formed false finding that survived one write-up draft. The
  fix: snapshot at glBegin; state changes inside the block are teardown.
* **`sunf-apitrace-probe.sh` honours SUNF_QPC_HOLD (via the stub), but silently.**
  Two failure modes measured: a frozen counter lands on the order boundary
  (oracle-at.sh's documented warning — this produced #39's initial "sign swap"
  misreading), and SUNF_QPC_LATCH larger than the run's ~58 QPC calls starves the
  jump so every frame is the boundary. Verify per run: an overlay-sensitive value
  must differ between frame 0 and frame 5+. Now in the probe's header.
* **Order-boundary instants are not addressable comparisons.** Two prior findings —
  faceted's "3.82 alpha ratio" and the design tunnel's "0.67 vs 0.3" — were both
  measured at frozen boundaries where beat-pulse envelopes read a different phase.
  Both dissolve at held instants (alphas match to four decimals). Treat any
  boundary-frame number as suspect until re-measured with a hold.
