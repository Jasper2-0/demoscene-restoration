# Nowhere — scratch tool ledger

| script | purpose | question answered | disposition |
|---|---|---|---|
| `align-capture.py` | windowed audio cross-correlation, capture vs sound.vic | capture→show offset: piecewise (~70 ms skip at capture 183–186 s, −53.5 µs/s drift both sides) — adopted into prod.json captures[0] | PROMOTED to production-local 2026-08-22 (promoted header added; verify paths stay repo-relative) |

Production-local tools (in `work/`, not scratch):

- `verify/script-check.mjs` — CHECK, the script compiler against the SHIPPED
  script.txt and its includes: counts, the declared end (206400 / sound
  206488), event targets resolving, PREDEMO ordering, calcenv resolution, and
  the preserved `envcalc` typo. Validated by two defects
  (`SCRIPT_CHECK_SABOTAGE=order|env`). It found four real bugs in the
  compiler on its first run — missing case-insensitivity, missing
  plugin-name instances, and two thresholds I had guessed instead of counted.

- `verify/fvf-check.mjs` — CHECK, vertex-format arithmetic of the shared
  minid3d7 shim; pins the two formats lost vegas ships to their historic
  numbers as literals. Validated by `FVF_CHECK_SABOTAGE=offset`.

- `verify/zeu-check.mjs` — CHECK, properties of the ported scene loader
  (`web/js/zeu.js`): per-bucket counts against the file's own declarations,
  index range, reversed winding compared by POSITION against the file, normals
  averaged-not-normalized, camera/Target binding. Validated by two deliberate
  defects (`ZEU_CHECK_SABOTAGE=winding|normalize`), both of which make it
  exit 1. It earned its keep on its first run: it found two real defects in
  the loader (an over-strict dedup assertion, and NaN normals treated as an
  error when they are the original's own behaviour on zero-area faces).

- `verify/spline-check.mjs` — CHECK, 10 decidable properties of the ported
  cSpline evaluator (ease identity/monotonicity, two-key linearity,
  endpoint hold, key continuity, cursor-independence, Catmull-Rom interior
  tangents, plus corpus preconditions). Validated by three deliberate
  defects (`SPLINE_CHECK_SABOTAGE=h1|tangent|cursor`), each of which makes
  it exit 1. A fourth (`ease`) was tried and correctly does NOT fail — no
  animated spline in this production carries ease — which is now an
  asserted precondition rather than a silent assumption.

- `unpack-stv.mjs` — EXTRACT, stv container + aPLib-variant depacker;
  validated by tiling/signature assertions across all 97 entries.
- `parse-zeu.mjs` — CHECK, .zeu grammar; exit 1 on structural violation.
  Seen to fail for real: its first run reported 11/11 files failing on the
  swapped bucket-count hypothesis (nverts/nfaces) — the file data refuted
  the decompiler reading, the fix is documented in re/NOTES.md, and all 8
  files now pass chunk-exact + EOF-exact + monotonic-keys + index-range.

One-off shell/python probes not kept: PE section/import dumps (pefile
one-liners, results in re/NOTES.md), STV header hexdumps and the crib attack
(superseded by the confirmed format in `../unpack-stv.mjs`), the ZEU chunk
table dump (result recorded in re/NOTES.md with addresses).
