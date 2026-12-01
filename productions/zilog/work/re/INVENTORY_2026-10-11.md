# Zilog port — inventory of remaining work (as of 2026-10-11)

## Context
User asked for an inventory of what is left on the Zilog restoration. This is a
read-only survey of `productions/zilog/` (ADOPTION.md, PIPELINE.md, FORMULAS.md debt
table, every `*_OBLIGATION.md` STOP section, the 30 evidence claims, gates.json /
gates-result.json, main.js wiring, git status). No numbers below were re-measured;
they are what the committed/working-tree documents say. Fidelity = median fraction
of bit-identical RGB pixels vs the executable's own framebuffer (lit frames).

## 0. Housekeeping — the tree is ahead of its own verification
- **The evidence registry is RED on this tree.** `node tools/evidence-check.mjs` →
  `evidence check failed with 20 finding(s)`: stale hashes for `section03-renderer.js`
  and `main.js` in `section03-mesh`, `-overlay`, `-point-cloud`, `-root` (the cue-overlay
  wiring edited evidence-scoped code without re-reviewing those records), and
  `EVIDENCE marker for zilog.section03.cue-overlay is outside its declared scope` in both
  the renderer and its test — that record has `implementation: []`, `tests: []`.
  So `verify:zilog` would fail at its first gate (`evidence-registry`) today.
- **~80 uncommitted zilog paths** (34 modified, ~45 untracked), incl. whole units:
  `s06.deformer` (+ `section06-deformer*.js`), `s04.warp-table`, `s04.raster`,
  `tunnel`, `section03.cue-overlay`, the 2026-09-20 section sweep, `s04-lattice` probe.
- **Last gate run predates all of that**: `gates-result.json` is stamped at current HEAD
  `55c4cdc` but *dirty*, 2026-09-20, 55/55 pass. `run-gates --list` plans 55; the other
  6 declared gates (4 fidelity, `oracle-injection`, `oracle-determinism`) are `--slow`.
- **Proven claims with no gate in gates.json**: `zilog.s04.raster`, `zilog.tunnel`,
  `zilog.section03.cue-overlay` (all three also carry empty `implementation`/`tests`).
  A test exists for cue-overlay; none for raster/tunnel (neither has a JS port).
- **`s04-lattice` is a half-unit**: extractor + `runtime/s04-lattice/` (orders 20–22)
  exist, but no claim, no obligation doc, no gate.
- **Section 03 cue-1 overlay is now wired** (`drawSection03CueOverlay`) and
  `section03-fidelity-check.mjs` was edited to pass the cue, but no slow run since —
  the 86.18% median / 0.85 floor is the pre-overlay measurement; re-measure, then raise.
- **Doc drift**: FORMULAS.md debt table and PIPELINE.md §Section 04 ("stays U") still list `FUN_004120bc` as open although
  `zilog.s04.raster` is PROVEN; ADOPTION.md has no rows for s04.raster, tunnel,
  cue-overlay; web/README still says Section 03 lacks jp09; PIPELINE §Section 09 omits
  the third `FUN_0040c572` call site (recorded in TUNNEL_OBLIGATION).
- `lint:tools` does not scan `work/re`/`work/oracle` extractors (FIXLOOP_LOG).
- Commit with claim blocks after a green `npm run verify:zilog` (+ `--slow` for fidelity).

## 1. Show coverage
| Sec | Orders | ≈ s | State | Fidelity / floor |
|---|---|---:|---|---|
| 01 | 0–5 | 17.2 | adopted | 99.68% / gated |
| 02 | 5–14 | 31.1 | adopted | 99.15% / 0.985 |
| 03 | 14–19 | 19.0 | partial | 86.18% / 0.85 (pre-overlay) |
| 04 | 19–23 | 13.8 | units built, **no renderer** | — |
| 05 | 23–27 | 13.8 | **no renderer** | — |
| 06 | 27–31 | 13.8 | partial | 96.92% / 0.96 |
| 07 | 31–35 | 13.8 | **no renderer** | — |
| 08 | 35–41 | 20.7 | **no renderer** | — |
| 09 | 41–49 | 27.6 | **no renderer** | — |
| 10 | 49–51 | 6.9 | **no renderer** | — |
| 11 | 51–60 | 31.1 | **no renderer** | — |

Adopted: 23% of show; partial: 16%; nothing drawn: ~61% (≈128 s).

## 2. Per-section remaining work

**01** — done. Cue 2/3 frames (persistent blur span) are frame-rate dependent; should be
declared in `oracle.frameRateDependentWindows` rather than averaged.

**02** — done at 99.15%; worst frame 76.78% (order 7 row 32), mechanism unexplained.
T carries ±1 frame-step base uncertainty (irreducible).

**03** — biggest single gap: **mesh A `b2.mob`** (1,763 pts / 3,406 faces) with normal
producers `FUN_0040af6b`/`FUN_0040b075`, face passes `FUN_0040c2a6`/`FUN_0040c40c` and
their textured-triangle rasteriser (texture `max_t2.gfx`). S03_COMPLETION_OBLIGATION:
5 of 6 facts unchecked; STOP until a native probe dumps both normal producers, both
face-pass entry arrays, raster args, and before/after framebuffers. Then re-floor.

**04** — have: texture page, phase, warp grid, warp table (all built, *not wired*),
rasteriser `FUN_004120bc` PROVEN (no JS port yet), overlay + rect primitives. Missing:
port of the rasteriser; the `zilog2.gfx` lattice → `FUN_004152e2` (s04-lattice in
progress); `kph2.mob` two-pass dispatch + `FUN_0040c7f1`; submode-5 callee
`FUN_00414257`; row filter `FUN_00411b87` (order ≥21); the section root that wires it
all; fidelity gate. Note the loop overshoots by one frame (`order < 23` is wrong).
Open raster items: page byte 3 derived but never exercised; lit/saturated paths dead here.

**05** — have: rect primitive. Missing: `q1_.mob` dispatch into two buffers (mode 1 path →
rasteriser `FUN_0040d5dc` + span filler `FUN_0040eeac`, normal gens `FUN_0040b075`/
`FUN_0040ad6a`, projection `FUN_0040b148`); root string draw; `mask7.gfx` combine
`FUN_00411312`; composite **`FUN_004109ba`** (not the proven `FUN_004106f2`); vertical blur
`FUN_004119d5` after E>1696; fpu-cw only proven by absence here (`dump-fpu-cw.sh <out> 400 900`).

**06** — remaining: **frame-intensity accumulator** (unwired, recorded omission); residual
pixel diffs (worst 95.40%), mechanism unmeasured.

**07** — missing everything: `plzm.gfx` row → grid `FUN_004136e6` → warp `FUN_004133bd` →
composite `FUN_00410b3e`; `k_1.mob` mode 2 (rasteriser `FUN_0040db5c` + `FUN_0040d591`/
`FUN_0040e81e`/`FUN_0040f66d`, 256×256 texture) then mode 5.

**08** — grid `FUN_00413827`, warp `FUN_00413096`, `FUN_00411fe4(...,6)`, palette convert
`FUN_0041171f`; Verdana-small text; generated mesh `FUN_0040a3a2`/`FUN_0040c877` → mode 8
(implemented, not wired; needs projection `FUN_0040b148` and mesh-object identity).

**09** — two branches: hand-drawn (`handdraw.gfx`, from order 47 `cub_tun2.mob` into
secondary via `FUN_00411142` + `hmask2.gfx`, `cyl.mob` + `FUN_0040c01b`/`FUN_0040c14f`,
render-target swap around the tunnel site) and alternate (section-08 chain, text,
`hexp_on2.mob` + `FUN_0040bd06` + mode 4). `aph1–4` overlay blocked on the runtime
sparse32 encoder in `FUN_00409e04`.

**10** — have: tunnel pass `FUN_0040c572` PROVEN (triangle stream). Missing: its
rasteriser `FUN_0040e251` + clippers `FUN_0040e494`/`FUN_0040e4bd`/`FUN_0040e4e8` +
span filler `FUN_0040fd99`; mode 6 wiring (submode 5 → `FUN_00414257`); lattice
`FUN_00413d11` line pairs (line primitive is PROVEN); horizontal exit.

**11** — `zilog1_o.mob` mode 4 (`FUN_0040dfa4`, measured arg 320) + mode 5;
`zilog1.mob` deform `FUN_0040aa4b` + tunnel + mode 6; procedural mesh `FUN_0040cad8`/
`FUN_0040cc9c` → mode 8; four Verdana credit strings with intensity decay; order-60 exit.

## 3. Cross-cutting blockers (ranked by how many sections they unlock)
1. **Triangle rasteriser cluster** — `FUN_0040d5dc`, `FUN_0040d86f`, `FUN_0040dfa4`,
   `FUN_0040db5c`, `FUN_0040e251`, shared clipper `FUN_0040d591`, span fillers. Unlocks
   the four recovered-but-undrawable mesh modes (1, 2/3, 4) and the tunnel → sections
   03 (likely), 05, 07, 09, 10, 11.
2. **Projection `FUN_0040b148` + normal generators** `FUN_0040b075`/`FUN_0040ad6a`/
   `FUN_0040af6b` — inputs to every mesh mode beyond 01/03/06.
3. **Mode-6 submode-5 callee `FUN_00414257`** — sections 04, 09, 10.
4. **Later grid/warp family** — `FUN_004136e6`, `FUN_00413827`, `FUN_004133bd`,
   `FUN_00413096`, palette `FUN_0041171f` — sections 07, 08, 09.
5. **Mesh deformers / procedural meshes** — `FUN_0040a5e7`, `FUN_0040a84d`,
   `FUN_0040aa4b`, `FUN_0040c877`, `FUN_0040cc9c`/`FUN_0040cad8`.
6. **Text** — controlled root strings + Verdana-small (05, 08, 09, 11).
7. **Composites/filters with no record** — `FUN_004109ba`, `FUN_00410b3e`, `FUN_00411312`,
   `FUN_00411142`, `FUN_00411b87`, `FUN_004119d5`, `FUN_00411fe4`; sparse32 encoder in
   `FUN_00409e04`.
8. **Framebuffer routing after section 02** (multi-buffer sections 05, 09).
9. **Audio-aligned reference capture** — still unresolved; no matched-frame review.

## 4. Suggested order
1. Housekeeping (§0), registry first: complete the cue-overlay record's scope, re-review
   the four section-03 records against the new hashes until `evidence-check` is green;
   then gate the three ungated claims, finish or park s04-lattice, re-run
   `section03-fidelity` with the overlay and re-floor, fix doc drift, verify + commit.
2. Section 06 frame-intensity accumulator (small, closes a partial section).
3. Section 04 end-to-end (most units already PROVEN; port `FUN_004120bc`, lattice,
   root, then `kph2.mob` once blocker 3/1 allow) → first new section with a floor.
4. Triangle rasteriser cluster (blocker 1) — then 03 mesh A, 10, 11, 05, 07 in turn.
5. Grid/warp family → 08, then 09 (needs nearly everything).

## Verification (for the work items above)
`npm run verify:zilog`; `node tools/run-gates.mjs zilog --slow` for fidelity floors;
`npm run test:gates-bite`; `node productions/zilog/work/verify/all-sections-sweep.mjs`
for whole-show coverage (the ordinary sweep does not detect missing sections).
