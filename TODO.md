# TODO — open decisions and planned phases

Open items from the 2026-08-13 monorepo migration. Each of the decisions is
deliberately *not* automated: they change published sites or preserved
behavior, so a human signs off.

## Decisions

- [x] **Energia vendored-runtime drift.** CLOSED 2026-08-22. By the time of
  adjudication the drift was down to ONE file, `mesh-geometry.js`, and the
  diff was comment-only (the woah3 facing-rule notes canonical gained during
  the wonder campaign — no code paths differ). Canonical wins:
  `node tools/sync-shared-runtime.mjs` applied, `check:shared-runtime` green.
  Comment-only ⇒ no energia effect re-signoff needed.

- [ ] **Push the synced Pages checkouts** (all rsynced at `~/Developer/pages/`,
  none pushed):
  - `ptct-webgl` — METHOD.md update only.
  - `lost-vegas-webgl` — comment-only diffs from the layout migration.
  - ~~`sonnet-webgl`~~ — published 2026-12-06 and renamed `threestate_sonnet`
    (jasper2-0.github.io/threestate_sonnet/), built from `sonnet-debug-setup`.
  - `wonder-webgl` — repo not created yet; `scripts/publish-pages.sh wonder`
    arm is wired and `dist/wonder-webgl` passes its gates. Publication policy
    (SUNFLOWER_PORTS_TODO §5): after the 4:3 chronological signoff.

- [ ] **energia.mp3.** The licensed RinneRadio track is gitignored
  (`productions/energia/web/assets/energia.mp3`) until the energia site's
  publication story is decided. Local builds have it; fresh clones rehydrate
  it from `originals/sunflower/energia_fixed.zip` (see the
  check-sunflower-assets skip message).

## Planned phases

- [ ] **ixalance-js import.** Clean the dirty tree at
  `~/Developer/xx-sandbox/ixalance-js` (~10 modified files, remote solar-nl),
  audit history for large blobs (`git filter-repo --analyze`) BEFORE any
  subtree add — history is public forever after. Then
  `git subtree add --prefix=productions/ixalance/src`, flip
  `build-ixalance.sh`'s default SRC (keep `IXALANCE_SRC` override), add
  `productions/ixalance/prod.json` mapping the haujobb / aardbei / maturefurk
  / alien-prophets entries in `originals/`, and audit overlap with
  `productions/ptct/work/ixalance/` (currently gitignored).

- [ ] **Shared runtime unification** — one library at a time, each behind its
  consumers' verify gates (see the table stub in
  `tools/sync-shared-runtime.mjs`):
  - `minigl` (ptct copy vs sunflower copy — diff first; sunflower's carries
    multitexture/texture-env/normalize extensions)
  - `minid3d7` (lost-vegas), `minid3d8` (sonnet)
  - `xm` replayer (lost-vegas, sonnet, sunflower pair) — extra gate:
    `tools/audio_ab.mjs` sample-for-sample A/B per consumer before/after.

- [ ] **build-energia.sh** — mirror of build-wonder.sh (asset gate, drift
  gate, dist verify), plus a `publish-pages.sh energia` arm once it exists.

- [ ] **Top-level asset viewer for 3D scene formats** (`tools/`) — a browser
  viewer for LightWave (`.lwo` / `.lws`) and 3DS (`.3ds`) content, so
  extracted geometry, materials, UVs and animation can be *looked at* rather
  than inferred from parser output. METHOD.md §4 already says it: "before
  theorising about an unidentified blob, render it" — that rule currently
  only has tooling for raw bitmaps, not for scene formats.
  Foundations exist: `productions/lapsus/work/js/{lwo,lws}.mjs` parse all 50
  LWO2 objects and all 23 LWSC scenes cleanly, so the viewer is mostly a
  renderer plus a file picker. Promote those parsers to `shared/` when it is
  built, since 3DS shows up across the sunflower/maturefurk era too.
  Useful beyond Lapsus: it doubles as a diffing surface (original asset vs
  ported render) and as the eyeball check for n-gon triangulation and UV
  splitting.

- [ ] **Generic work/testing environment** (`tools/harness/`) — replace the
  per-production, per-script HTTP servers with one shared harness. Today
  nearly every verification script stands up its own `http.createServer`
  with its own MIME table, its own server root computation, its own 
  puppeteer launch (Chrome path and `--use-angle=metal` hardcoded), and its
  own error collection: ~28 files under
  `productions/lost-vegas/work/verify/`, ~20 under
  `productions/sonnet/web/test/`, the three `tools/*_mashi.mjs` harnesses,
  `shared/sunflower/test/*-smoke.mjs`, and
  `productions/wonder/work/tools/compare-reference.mjs`. The monorepo
  migration had to hand-patch the root computation in every one of them,
  which is the clearest possible evidence they should have been one module.

  **Confirmed the hard way, 2026-08-21.** Four defects of exactly this shape
  were sitting in the sonnet harness, all dating from the migration, all found
  only because a routine change made somebody run the suite end to end:
  1. `web/test/generate_test.mjs` — four dynamic imports and one fetch named
     `/js/…` and `/audio/…`, which stopped resolving once the server root was
     the production dir. Tier 1 died on import, so **`run-verify.sh --full`
     never reached the sweep at all.**
  2. The warm-store equivalence block sat unreachable behind (1), so it had
     never run since the migration.
  3. `web/js/warmstore.js` fetched its freshness sources from the WORK root
     while the manifest's keys are production-root relative — so every source
     404'd, every store read as stale, and every boot was cold. **Silently**:
     a miss is a `console.info` and a cold boot is still correct, only slower.
     The part worth internalising is that the three "warm vs cold" assertions
     underneath were therefore comparing a cold boot to a cold boot and passing
     vacuously — a green check that proved nothing at all.
  4. `web/test/sweep.mjs` called `sceneAt()` without importing it — a plain
     ReferenceError, i.e. the sweep could never have run either.

  Two rules for the shared harness fall out of this. **Paths come from one
  module, never from a literal in a test.** And **a degraded mode must be loud
  or fatal, never an info** — (3) survived eight days precisely because its
  failure path was indistinguishable from normal operation.
    
  Build it in **Node**, not Python: `puppeteer-core` is already hoisted at
  the workspace root, every existing harness is already `.mjs`, and Python
  appears only as a `python3 -m http.server` convenience and the sonnet
  oracle venv. Provide: a static server (root, MIME, case-exact serving,
  404 capture), a Chrome launcher with discovery instead of a hardcoded
  `/Applications` path, page-error/console/404 collection, and
  screenshot + montage helpers.
      
  The real prize is encoding **METHOD.md §8's measurement rules once**
  rather than trusting each script to remember them: `gl.finish()` on both
  sides of a timing comparison, assert the frame actually drew and check
  `getError` in the same task, sample audio-locked behavior against the
  audio clock rather than `requestAnimationFrame`, and warm up before
  screenshotting. Every one of those rules exists because a harness that
  ignored it produced a confidently wrong number.
      
  Per-production harnesses then become thin: pick a root, drive a page,
  assert. Do this before writing Lapsus's verification scripts so it starts
  on the shared harness instead of adding a 50th bespoke server.
    
  Two things I'd flag while you're deciding the shape of it. The Chrome executable path is hardcoded to /Applications/Google Chrome.app/Contents/MacOS/Google Chrome across many of these, which makes the whole suite
  machine-specific — worth fixing centrally as part of the same change. And the sonnet harnesses serve a production
  root while the mashi ones serve a dist/ tree, so the server needs to take a root rather than assume one; that
  difference is why a naive "one server, one port" design would fight the existing tests instead of replacing them.


- [ ] **Silhouette-based timing probe** (`tools/harness/` or
  `productions/lapsus/work/verify/`) — whole-frame luma correlation is badly
  conditioned for judging *animation timing* whenever a static backdrop fills
  most of the frame: it mostly measures the time-invariant background and
  only weakly the motion being judged. That is why sweeping `pene`'s render
  time gave a real but unstable peak (+0.60s at local t=2, +0.40s at t=4,
  +0.00s at t=6 — see `productions/lapsus/work/re/NOTES.md`).
  Build a probe that masks the backdrop and tracks the moving object instead
  — silhouette centroid, area and edge position — so a time offset produces a
  sharp, well-conditioned peak. Generic: the same problem appears in any
  restoration with a static background, and it belongs beside METHOD.md §8's
  other "measurements that quietly lie" rules.

- [ ] **Capture alignment backfill** — `alignmentOffsetMs` is recorded for
  ptct (+4031 ms, re-measured), lapsus (+6410 ms), planet-potion (+120 ms),
  lost-vegas (+80 ms) and sonnet (+2430 ms). **Sonnet and lost-vegas are done**
  — this item claimed both were still null until 2026-08-21, which they had not
  been for some time.
  Still open, each for a recorded reason:
  - `wonder` — the measured offset is **+83.3 ms**, but it lives as
    `captureOffsetMs` in `productions/wonder/web/js/main.js` (comparison-only);
    prod.json's `alignmentOffsetMs: 0` is not read by any tool (see the
    provenance note in prod.json).
  - `genoaux` — never measured.
  - `energia` — measured and NOT resolved: five probes disagree by 2.6 s, best
    mean correlation 0.4298, one probe negatively correlated at every offset.
    prod.json carries −3023 ms beside that note; do not treat it as a measurement.
  - `planet-potion`'s **fallback** capture — the primary's 120 ms was measured
    against the primary's own audio and must not be assumed to carry over.
