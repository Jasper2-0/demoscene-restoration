# Energia: wine-oracle campaign to r ≥ 0.9

> **Status: IN PROGRESS 2026-08-24.** Phase 0 done (drift synced comment-only,
> test 34 rewritten to exclusive-both-ends with disasm citations, `?only=`
> ported and spot-checked, `verify:energia` green after re-rooting its server
> at the production so main.js can reach prod.json). Phase 1 done (offset
> re-verified 3.023 s at 10/100/210 s, r 0.979/0.990/0.958;
> `alignmentOffsetMs: -3023` adopted and verified at the show-56 cut; aligned
> re-baseline medianR 0.3028; ceiling median 0.9642 with three parts' ceilings
> below 0.9 — the wine-instrument decision is confirmed, not just motivated).
> Phase 2 done except acceptance re-runs (winebox fault GONE — the exe runs,
> 4.9M GL calls; bassstub upgraded with BASS_Stop + SUNF_QPC hold, byte-stable
> held frames verified at t=20; peek verified; oracle block + qpc-absolute
> variant wired; probe parameterized with the hold-took check baked in).
> Measured caveats: particle emitters advance per rendered frame at a held
> clock (+12 calls/frame in mode 2); energia needs a 1024x768 desktop; the
> engine issues two glEnd per glBegin (parse-gl-trace now ignores orphan Ends
> the way GL does). Phase 3: `frame-at.sh` and `wine-sweep.mjs` written and
> smoke-tested, and their first use CAUGHT a +14.9 s hold bias (hold H renders
> show H+14.9, slope 1, constant across opening and EXP scene; mechanism
> unresolved — SUNF_PEEK hunt queued). Tools now compensate via prod.json
> `oracle.holdBiasSeconds`; shows ≤ ~15 s are unaddressable by the wine
> instrument until the mechanism is found; pre-calibration draw-stream
> findings are void. The calibration scan doubles as the instrument's
> validation: held llvmpipe frames match the capture at r 0.959/0.987 —
> which effectively banks the "llvmpipe ceiling ≳0.97" measurement too.
> Calibrated smoke: opening_logo r 0.3618 (was -0.04 uncalibrated).
>
> **Phase 3.5 (2026-08-24): the instrument was measuring the PATH, not the
> frame.** The baseline finished — medianR 0.334, 21 parts, all `structure`,
> 5 failures all at show <= 13.267 (the known ≤15s floor, expected). Before
> ranking anything, `repeatability.mjs` was run for the first time on energia
> and failed: **ORDER 22/40, ISOLATION 1/4**. Five separate pieces of state
> leaked from one rendered frame into the next, so more than half the baseline
> was scoring frames that depended on which samples rendered before them.
> Found by tracing the ACTUAL program uniforms and buffer uploads at each draw
> (the shim's own JS fields all agreed — a deferred-upload cache desyncs
> precisely by making the cache and the hardware disagree, so every probe that
> reads the cache is blind to it):
>
>   1. **`uColor` was never uploaded by `_applyCommonUniforms`** — a genuine
>      shim bug, fixed in `shared/sunflower/js/minigl.js`. It uploads every
>      other deferred uniform and its own comment says every uniform is
>      deferred to that point; the shim's internal draw helpers each upload
>      `uColor` themselves, which is why the omission stayed invisible. The two
>      energia effects that apply the uniforms and then issue their own
>      `drawElements` (`hardcoded-cylinder.js:209`, `late-cylinder.js:226`)
>      therefore drew in whatever colour the last shim draw left: measured
>      (0,0,0,0) cold — invisible under `blendFunc(SRC_ALPHA, ONE)` — and
>      (1,1,1,1) after any EXP scene, against the
>      `color4(1,1,1,TRIANGLE_ALPHA)` actually requested. Provably inert for
>      wonder and lapsus (every internal path writes the same `curColor`
>      immediately before or after); both verified byte-identical.
>   2. **`depthFunc`** — `exp-renderer.js:131` / `mode4-metaballs.js:475` set
>      LEQUAL, nothing sets LESS back.
>   3. **`cullFace`** — `late-overlay.js:333`, `mode4-metaballs.js:473` and
>      `exp-renderer.js:195` enable culling without selecting a face, so they
>      inherit BACK or FRONT from whichever setter ran last. These three
>      effects were EXACTLY the six samples still failing after (1).
>   4. **`curUV` / `curNormal`** — immediate mode stamps them into every vertex,
>      so effects that emit geometry without setting them inherit stale values
>      (one traced "normal" was a leftover POSITION, magnitude 2718).
>   5. **texture matrix + sphere-map texgen** on the per-unit records.
>
> 2–5 are fixed by an explicit `beginFrame()` prologue in energia's `main.js`.
> The face is deliberately NOT set at the three sites in (3): within a frame the
> port submits the native layer order, so inheriting from an earlier layer is
> the executable's own behaviour — what was missing is a defined value to START
> from. **The prologue's values are the COLD-PAGE state, not an oracle finding**
> — cached wine frames cannot arbitrate them (median r 0.4989 cold vs 0.4965
> warm over 14 opening instants, a tie inside the noise of a port this far out).
> Settle them with `exe-draw-state.sh` before treating either as fidelity.
>
> Result: **all four repeatability assertions green at 90 samples.** Re-sweep
> `run-wine-pure.json` medianR 0.334 -> 0.3395; ten parts moved, texture_D2_2
> +0.088, texture_D4_4 +0.077, kurwa2_scene +0.047. The clearest evidence the
> old numbers were wrong is not the median: the four opening parts all start at
> 0 and are scored on IDENTICAL full frames, and they read
> 0.4594/0.4860/0.4965/0.4965 before and all read 0.4993 now.
>
> **RESUME HERE.** Phase 4, on `run-wine-pure.json`. Three things to carry in:
>
>   * **The per-part ranking is a per-INSTANT ranking.** `wine-sweep.mjs`
>     compares FULL frames (`?inspect=1`, no `?only=`), so parts overlapping in
>     time get identical scores — `kurwa2_scene`/`freak_scene` are the same
>     three numbers, as are `effect_40f570`/`late_effect_pair`. Re-base the
>     ordering on instants, or score per part with `?only=` (the adapter
>     declares `features.only`).
>   * **The show ends ~261.5s, not 290.** At show 280.4 the original is pure
>     black (meanRef 0.0) while the port still draws (mean 33);
>     `late_effect_pair_410f90_410470` and `effect_40f570` are gated 233–290 in
>     `show-data.js` and the MP3 is 261.459s. Those samples score the port
>     against black.
>   * **The level deficit runs both signs**, as this plan predicted: the port is
>     far darker at most instants (show 115.2: mean 12.3 vs 121.6) but brighter
>     in the 60–77s band (show 63: 71.8 vs 32.8) and late.
>
> Then the two calibrated draw-stream probes that were voided pre-calibration:
> `oracle-at.sh energia 17` and `oracle-at.sh energia 57` (arguments are CAPTURE
> seconds). Standing rule unchanged: audit the minigl shim before declaring any
> residual binary-exhausted — this round it WAS the shim.
>
> Successor to the parked
> `ENERGIA_IMPROVEMENT_PLAN.md`: incorporates its Phases 0–7, updates its
> stale findings (drift is one comment-only file; test 34 red again at HEAD;
> disasm settles gate semantics as exclusive-both-ends), and re-centers the
> campaign on the winebox oracle proven on wonder. Reviewed by Jasper; the
> instrument decision (wine-rendered frames carry the 0.9 claim) is his.

## Context

Energia (Sunflower, Assembly 2001, Win32/OpenGL/BASS) is the worst-scoring
production in the repo: its only sweep (2026-08-15, tag `unaligned`) reports
**medianR 0.1419** across 353 samples / 21 parts, all below 0.55. The port is
not the prime suspect — all 21 identified layers have executable-derived
implementations (`work/re/EFFECT_STATUS.md`), no row signed off. The
**instrument** is broken: the only reference is a 30fps YouTube capture with
`alignmentOffsetMs: null` (video alignment failed; the sweep ran unaligned, so
its numbers are not a fidelity claim).

Since `docs/ENERGIA_IMPROVEMENT_PLAN.md` was parked (2026-08-20), the winebox
(`tools/winebox/`) was proven end-to-end on wonder: run the original exe under
Wine/llvmpipe with a clock-stub DLL making show time an addressable input,
record its draw stream / apitrace vertex data / per-draw GL state / engine
memory, and diff against the port.

**User decision (2026-08-22): the r ≥ 0.9 claim is carried by wine-rendered
original frames** (glretrace snapshots — aligned by construction, no codec
loss). The audio-aligned capture is repaired too and reported alongside as the
real-hardware cross-check.

Facts verified during planning (not assumptions):
- Disasm at `0x40eb56–0x40eb74`: phase gates are **exclusive both ends**
  (`FCOMP`+`TEST AH,0x41/JNZ` lower, `TEST AH,0x05/JP` upper). So
  `show-data.js` (`inclusiveStart:false`) matches the binary; **test 34 in
  `shared/sunflower/test/runtime.test.mjs` is the wrong party** (red at HEAD).
- Vendored drift is down to ONE file, `web/js/shared/mesh-geometry.js`,
  comment-only — but `check:shared-runtime` exits 1, failing `verify:repo`.
- The capture-duration ledger closes exactly: 255.068s capture + 3.023s head
  + 3.368s missing tail = 261.459s MP3 → **fixed offset model, no rate map**.
  The 3.023s audio alignment in `work/reference/README.md` (r 0.985/0.988/
  0.947 at three windows) stands; the "NOT RESOLVED" note in prod.json was a
  *video*-based probe that fails wherever the picture doesn't match.
- Energia's clock is BASS + **QueryPerformanceCounter** (no BASS position
  query in the import list). `bassstub` today lacks a QPC hook AND the
  `BASS_Stop` export energia imports — the exe won't even load against it.
- `oracle-at.sh` is production-generic via prod.json `oracle` blocks (exit 77
  without one); only wonder has one. Energia needs a no-envelope variant:
  straight QPC hold on absolute show seconds.

## Phase 0 — Hygiene gates (small, blocks everything)

1. **Sync `mesh-geometry.js`**: `node tools/sync-shared-runtime.mjs`; confirm
   via `git diff` only comments changed in
   `productions/energia/web/js/shared/mesh-geometry.js`. Strike the TODO.md
   adjudication item (canonical wins, comment-only ⇒ no effect re-signoff
   needed — say so in the close-out).
2. **Settle 0x40eb50 semantics everywhere**: `show-data.js` and
   `work/tools/verify-browser.mjs` are already correct. Fix
   `shared/sunflower/test/runtime.test.mjs` test 34 to assert exclusive
   starts (`active(0)===[]`, openers at 0+ε, scene clips inclusive via the
   0x4031a0 manager), citing the disasm addresses; correct
   `work/re/TIMELINE.md`'s `44 <= t < 82` notation to `start < t < end`.
   Gates: `npm run test:shared` 63/63; `npm run verify:energia` 0.
3. **Port `?only=` isolation from wonder**: `productions/wonder/web/js/main.js:56-65`
   (parse), `:261-263` (filter), `:497-509` (`render({part,local,only})` with
   finally-restore) → `productions/energia/web/js/main.js` (`renderAt` filter
   ~:286, adapter `render` ~:304). Required by `record-minigl-draws.mjs
   --only` and per-part pixel work. Spot-check `?only=opening_logo_412750`.

## Phase 1 — Repair the cheap instrument (capture alignment + ceiling)

1. **Re-verify 3.023s from audio, don't re-derive**: ffmpeg both sides to
   mono 8kHz PCM (scratchpad), cross-correlate ~10s windows at capture 10/
   100/210s. Accept if argmax = 3.023 ± 0.02s at all three (also re-confirms
   fixed offset).
2. **Adopt with sign check**: main.js semantics are capture = show +
   offset/1000, so set `"alignmentOffsetMs": -3023` in prod.json (same sign
   convention serves `oracle-at.sh`). Verify empirically at a hard cut (show
   56.5 ↔ capture ~53.5) with `tools/inspect/frame.mjs` BEFORE sweeping.
   Update the prod.json capture note (audio alignment adopted; video-probe
   failure explained; duration ledger) and un-park
   `docs/ENERGIA_IMPROVEMENT_PLAN.md`.
3. **Coverage guard**: exclude samples past show 258.0 (capture ends 255.068
   + 3.023) from any claim; note the two double-counted interval pairs
   (`late_effect_pair_410f90_410470`/`effect_40f570`,
   `opening_dots_40c6f0`/`opening_logo_412750`).
4. **Re-baseline + ceiling**: `node tools/inspect/sweep.mjs energia --step=2
   --tag=aligned`, then `node tools/inspect/ceiling.mjs energia aligned`.
   Ceiling < 0.9 (expected) formally moves the 0.9 claim to the wine
   instrument — record the decision in the improvement-plan doc.

## Phase 2 — Winebox bring-up for energia

1. **Re-test the known fault first** (`illegal instruction at 7BC5C165` —
   plausibly stale; wonder worked after it): (a) `wine notepad` in
   `haujobb-winebox:latest`; (b) run `Energia_FIXED.exe` with `/demo` =
   `productions/energia/work/src` (**original distribution**: exe +
   `bass.dll` + `demo.dat` + MP3 — never `work/unpacked`), real bass.dll,
   `WINEDEBUG=+opengl`. Timebox ½ day.
2. **Upgrade `tools/winebox/bassstub/bassstub.c`** (only stub change):
   add `BASS_Stop` export; lift the QPC hold from
   `tools/winebox/fsoundstub/fsoundstub.c` — QueryPerformanceCounter/
   Frequency IAT patches with the **SUNF_QPC_HOLD two-phase latch** (keep env
   names identical so scripts don't fork per stub) — plus the
   SUNF_PEEK/SUNF_SCAN memory block. Confirm energia's import table once
   (winedump/objdump). Rebuild in the amd64 mingw container (DLL stays
   gitignored); update `BASS_STUB_NOTES.md`.
   **Mandatory hold-took check baked into the probe script**: frames 5+ must
   be stable AND differ from frame 0 (frame 0 is always the boundary frame).
3. **Oracle block + `oracle-at.sh` variant**: add to energia prod.json
   `"oracle": {"clock": "qpc-absolute", ...}`; in `oracle-at.sh`'s conversion
   block, `clock === 'qpc-absolute'` → HOLD = show seconds, no order. Keep
   contract: no block → 77, unknown production → 2, wonder path untouched.
   Parameterize `sunf-probe.sh` (STUB=BASS.DLL, ORDER optional) rather than
   duplicating it. Port side needs nothing beyond Phase 0.3.
   Acceptance: `oracle-at.sh energia <cap>` prints per-mesh comparisons at
   two probe times (one phase layer, one EXP scene); `oracle-at.sh wonder`
   still works.

## Phase 3 — glretrace pixel reference (the 0.9 instrument)

Sibling scored report, NOT a new sweep.mjs reference mode (keeps one time
base and one tag namespace per tool; no risk to the trusted capture pipeline).

New files (both REPORT-class, MODE/OBSERVABLE/UNITS headers, exit 0/1/2/77,
must pass `npm run lint:tools`):
- **`tools/winebox/frame-at.sh <production> <showSeconds> <out.png>`** —
  apitrace + QPC hold at showSeconds, `glretrace -s` snapshot of the
  **settled** held frame (reuse `exe-draw-state.sh`'s settled-frame
  selection; never frame 0). UNITS: show seconds, stated loudly.
- **`tools/inspect/wine-sweep.mjs <production> --tag=<x> [--parts=]
  [--samples-per-part=N]`** — per part, N sample times strictly inside
  (start, end) (exclusive starts!); original PNG via `frame-at.sh`, cached
  under `work/verify/inspect/wine-frames/` (each frame ≈ a container run —
  caching is not optional); port screenshot at same show time; score with
  `compare.mjs` corr/classify. Forces a `wine-` tag prefix, writes
  `run-wine-<tag>.json` with a `"reference": {"instrument":
  "glretrace-llvmpipe", ...}` field, refuses tags colliding with
  capture-based runs.
- Measure the llvmpipe-vs-WebGL rasterization ceiling once on a signed-off
  frame pair (expected ≳0.97) and record it in run notes.

Budget: 21 parts × 3 samples ≈ 63 container runs (batch/overnight); re-sweeps
after port fixes cost only the port side thanks to the cache.

## Phase 4 — Fidelity loop (worst part first)

Per part, ordered by `run-aligned.json` r ascending (skip ceiling-saturated):
1. **See it**: `?only=<part>` + `frame.mjs` at 2-3 times; log via `notes.mjs`.
2. **Name it from the draw stream, never from pixel r across overlapping
   clips**: `oracle-at.sh` counts/transforms (`compare-draws.mjs`) →
   apitrace positions (`extract-prims.py`) → per-draw state
   (`exe-draw-state.sh`: blend, color, texenv, matrices) → SUNF_PEEK/SCAN
   memory only if state dead-ends.
3. **Before declaring any residual "binary-exhausted", audit the minigl shim
   side** (standing rule): submission path, wrap state, matrix order,
   texture-env/combine fallthrough, mipmaps, effective UVs — the wonder #40
   audit checklist.
4. **Fix in port** → `verify:energia` + `test:shared` → `wine-sweep
   --parts=<part>` → full capture sweep with a fresh tag per milestone.

Expected bug classes: 4 EXP scenes = camera/material (state diff); level
deficit both signs (17 darker, 4 brighter) = blend/texenv/per-layer color —
both signs must be explained, not tuned; compositor modes 2/4 = draw-count/
point-size first; timing doubts → `phase.mjs` before touching renderers.

## Verification (end-state gates)

1. `npm run test:shared` → 63/63.
2. `npm run check:shared-runtime` → 0 (⇒ `verify:repo` green).
3. `npm run verify:energia` → 0.
4. `npm run lint:tools` → 0 (incl. the two new tools).
5. Wonder unaffected: `scripts/build-wonder.sh` → 0; `oracle-at.sh wonder`
   still works; a fresh wonder sweep tag reproduces medianR 0.7741 within
   `repeatability.mjs` noise.
6. Capture instrument: `run-aligned` baseline + milestone tags; ceiling
   recorded; final capture medianR reported against ceiling.
7. Wine instrument: `run-wine-final.json` with **medianR ≥ 0.9 and every
   part ≥ 0.9** (double-counted pairs noted).
8. The claim written down (improvement-plan doc + run notes): which
   instrument carries 0.9 and why, capture result + ceiling alongside.

## Risks / timeboxes

- **Winebox fault persists**: 1 day total. Ladder: notepad split → correct
  /demo mount → party-version exe → `WINEDEBUG=+seh` → wine point-release
  rebuild. If dead: campaign proceeds capture-only, 0.9 target re-scoped
  "ceiling permitting" — reported, not fudged.
- **Audio re-verify disagrees / shows drift**: only then build the linear
  map (new prod.json field + main.js:289-293 + oracle-at.sh). Not expected.
- **llvmpipe ceiling binds below 0.9 on correct parts**: report per-part
  scores against that measured ceiling, ceiling.mjs-style.
- **Show tail 258–290s**: wine instrument covers it; if the exe stops near
  261.5s that's a show-data end-time finding, not a port bug.

## Non-goals

Publishing (`status.web` stays engineering), `build-energia.sh`, energia.mp3
licensing, any change to sweep.mjs's capture pipeline or wonder tooling
beyond the additive oracle-at.sh variant.

## Critical files

- `productions/energia/web/js/main.js` — `?only=`, `render({only})`
- `productions/energia/prod.json` — `alignmentOffsetMs: -3023`, `oracle` block
- `tools/winebox/bassstub/bassstub.c` — BASS_Stop, QPC hold, peek block
- `tools/winebox/oracle-at.sh` — qpc-absolute variant
- `tools/winebox/frame-at.sh`, `tools/inspect/wine-sweep.mjs` — new
- `shared/sunflower/test/runtime.test.mjs` — test 34 rewrite
- `work/re/TIMELINE.md`, `TODO.md`, `docs/ENERGIA_IMPROVEMENT_PLAN.md` — docs
