# Fix-loop log — nowhere

One entry per iteration (docs/EVIDENCE.md). Newest last.

## #1 — 2026-08-24 — instrument: render() is order-dependent; ascending is canonical

* **Target**: repeatability.mjs, first wired run (slow gate set): ORDER
  26/40 samples hash differently across ascending/descending/shuffled
  (RMSE up to 19.5 at r 0.96), ISOLATION 2/4 differ from a fresh page.
  STATE and REPEAT pass.
* **Evidence chain**: the adapter's `render()` only resets on rewind
  (heap exhaustion at ~225 replays forced that, 842d0de), so descending
  order replays from 0 each sample while ascending continues forward →
  different draw histories. Draw-history state is REAL and faithful
  (greets shades from the previous drawn segment's z; the camera Handles
  on drawn frames — b08da63), so identical states across orders are not
  achievable without replaying the whole show per sample.
* **Landed**: nothing in code. prod.json verify.noise documents that the
  measured thresholds hold for the sweep's canonical ASCENDING order and
  that a reordered sweep is a different instrument. Two same-tree
  ascending sweeps agree to |dR| <= 0.0005 per part.
* **Verdict**: measurement, not regression; baseline untouched.
* **Surfaced to Jasper**: accept ascending-order as the sweep's defined
  instrument (recommended — it is also the closest to what a viewer's
  continuous playback does), or fund a replay-per-sample mode for a
  periodic honesty check. Also: a `--parts=` sweep overwrites the
  untagged run.json the verdict baseline rules against — it should
  probably refuse to run without `--tag`.

## #2 — 2026-08-24 — kubus/animmeter window: the plates' missing blue — tint mechanism proven in the port, untextured-line hypothesis KILLED

* **Target**: the colour channel's first-sweep finding — castDelta
  ~0.27 (measured noise ceiling 0.088) across the kubus window (kubus,
  kubusback, animmeter all sample the same frames), at median r ~0.69
  against a ceiling of 0.846.
* **Evidence chain**:
  - Channel means: ours adds R+G and almost no B versus the reference;
    dark-band (luma 10-60) RGB identical → background exonerated.
  - Packing exonerated: port `packColorNegative(1.0, 255, 230, 200)` ==
    the spec's negative-accumulator expression with per-step 32-bit
    wrap, byte for byte: 0xFDE6E138 (R230 G225 B56). The diffuse HAS
    blue.
  - Runtime probe (device.DrawPrimitive wrapped in-page): all 600 line
    draws of a kubus frame run with the 128x512 kubusback right-sliver
    texture bound at stage 0 and line uv=(0,0) (zero-filled scratch).
    Stage 0 is MODULATE — so our lines are tinted by texel(0,0) =
    (85,69,9): effective line colour (77,61,2). Blue annihilated. The
    port-side mechanism is PROVEN.
  - The original: InitRenderer (axiom-decomp 0x10008850) sets stage0
    COLOROP=MODULATE; cAxEffectManager::Draw (0x10003200) is a bare
    layer loop resetting nothing; backgr's Draw (backgr disasm
    0x1455-0x1542) unbinds both stages at its START, then binds left,
    binds right, and exits with the right sliver BOUND. So the
    original's state at kubus's draws is the same as ours — yet the
    capture's lines carry substantially more blue (bright-band B 51 vs
    our 20), and no texel of kubusback.jpg has B > 10.
  - Hypothesis: DX7-era hardware rasterized line primitives untextured
    → pure diffuse. TESTED by forcing the shim's line path to sample
    white: kubus window median r 0.693 -> 0.397, RMSE 90 — pure
    diffuse is far TOO BRIGHT. **Hypothesis killed by measurement**;
    shim change reverted, drift gate re-verified, lost-vegas 35/35.
* **Landed**: nothing in port code — two exonerations (packing,
  background), one proven port-side mechanism, one killed hypothesis.
* **Verdict**: measurement; baseline untouched (the experiment ran
  tagged/parts-scoped and was reverted).
* **Surfaced to Jasper (hard stop: needs the original executing)**: the
  original's lines are tinted less than texel(0,0)-modulation and more
  than not-at-all. The decisive instrument is the original under
  winebox (nowhere has no `oracle` block yet — FMOD clock stub needed,
  as bassstub did for energia) reading the actual texture-stage state
  and line colour at a kubus frame; second-best is period-hardware
  D3D7 documentation on line texturing (D3DDEVCAPS line caps bits).
  Until then the kubus colour issue stays open with its mechanism
  half-proven, and "fix" attempts that only chase the score are
  exactly what the verdict gate exists to reject.
