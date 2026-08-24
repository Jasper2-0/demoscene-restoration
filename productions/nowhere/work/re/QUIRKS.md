# Nowhere — the quirk ledger

Preserved original defects and engine oddities the port must REPRODUCE, in
one place, each with the check that defends it. A quirk that lives only in
prose is one an agent (or a tired human) will eventually "fix"; the
`CHECKED-BY` field says which gate would catch that, and `none — prose only`
is an honest hole, not a shrug. Sources: `NOTES.md`, `plugins/README.md`
"Cross-cutting findings", and the individual plugin specs — this file indexes
them, the specs stay authoritative for the reading.

Rule (METHOD.md): a checker that forbids a preserved defect fails on correct
code. These rows are POSITIVE assertions — the quirk must still be there.

| # | quirk | where read from | CHECKED-BY |
|---|---|---|---|
| 1 | `c3dObject::Render(bool)` never reads its bool — RenderNode calls Render in BOTH passes, every mesh draws TWICE per frame | NOTES.md §c3dObject::Render (disasm-verified) | none — prose only (an effect-level draw-count assertion needs the scene walk stood up off-browser) |
| 2 | NaN normals are the original's own output: zero-area quads through unguarded `sqrt(0)`; correct code CONTAINS NaN normals exactly where every incident face is degenerate | NOTES.md §"Two data quirks" | `work/verify/zeu-check.mjs` (positive assertion; sabotage `normalize` proves the guard) |
| 3 | `CalcNormals` averages vertex normals and NEVER renormalizes — part of the look | NOTES.md §CalcNormals | `work/verify/zeu-check.mjs` (sabotage `normalize`) |
| 4 | Buckets may declare more vertices than they use (slierten `sliertmat` 3376 vs 3374) | NOTES.md §"Two data quirks" | `work/verify/zeu-check.mjs` |
| 5 | kaleido/kubus compute cot from `cos(60.0)/sin(60.0)` with 60.0 in RADIANS — a "fix" to 30° must argue with a file | plugins/kaleido.md §6 | `work/verify/projection-check.mjs` property 4 |
| 6 | colour packing multiplies by **−255** and accumulates: unclamped ARGB | plugins/README.md, NOTES.md (kubus) | none — prose only |
| 7 | FVF 0x252/0x244 with `uv2` uninitialised: second UV set is heap garbage unless env mode overwrites it | plugins/README.md | `work/verify/fvf-check.mjs` pins the layout; the garbage itself is unassertable by design |
| 8 | sphere's per-triangle "random" speed is an integer division that always yields exactly 0.2 | plugins/README.md, plugins/sphere.md | none — prose only |
| 9 | greets shades each segment from the PREVIOUS segment's z; segment 0 reads uninitialised stack | plugins/README.md, plugins/greets.md | none — prose only |
| 10 | 33 builds a 256×256 turbulence table that is provably all zeros and never read | plugins/README.md, plugins/33.md | none — prose only (dead code faithfully absent from the port) |
| 11 | fire seeds an automaton buffer with `rand()` and never reads it; `objectsize` is uninitialised in the original — recorded KNOWN DEVIATION, the fit refuses to guess | plugins/fire.md §9 | none — prose only |
| 12 | kaleido's V term reuses one sin period twice where the pattern implies two (author slip, kept) | plugins/kaleido.md §7 | none — prose only |
| 13 | the script language lowercases every line (`PREDEMo` ×5), `true`/`false` are script #defines, shipped typo `envcalc` for `calcenv` preserved | NOTES.md, a09b209 | `work/verify/script-check.mjs` |
| 14 | second texture stage's default COLOROP is ADD; `envmodulate` opts into MODULATE — the reverse of intuition; `SetMaterial` writes stage-1 COLOROP twice, ordered calls matter | c38954f | `work/verify/materials-check.mjs` (sabotage `addop`) |

Six of fourteen are prose-only. When one of those is next touched by a fix
loop, the landing includes promoting its row: either a positive assertion in
an existing gate, or a `quirks-check.mjs` entry with a `fixit` sabotage that
patches the quirk away and must exit 1.
