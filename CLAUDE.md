# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

Reverse-engineered browser reconstructions of classic demoscene productions. Each
restoration recovers *how the original executable works*, records that knowledge as
machine-checkable evidence, and re-implements it in plain JS + WebGL2 that runs from
static files with no bundler, no dependencies and no WASM.

The real product is the **evidence**, not the pixels. Two documents are binding and
must be read before changing anything in a production:

- **`AGENTS.md`** — the stop rules. `PROVEN / OBSERVED / HYPOTHESIS / UNKNOWN /
  PLACEHOLDER`, the proof obligation, the authority order, "facts belong to
  extractors". *No evidence means no authentic implementation.*
- **`docs/EVIDENCE.md`** — the run-evidence protocol: gates, sabotage, the
  machine-composed claim block, the fix loop.
- `METHOD.md` (long) — why all of the above exists, plus per-production findings.

Do not describe code as authentic, fixed, or verified without pasting the machine
output that says so. Completion language is not evidence.

## Commands

```sh
npm install                                   # authoring toolchain only (esbuild, puppeteer-core, canvas)
node tools/fetch/originals.mjs --all          # rehydrate originals/ (gitignored, sha256-verified)
node tools/serve.mjs <slug>                   # watch a production (case-exact server, like Pages)
```

Verification — the load-bearing part:

```sh
npm run verify:<slug>                         # run-gates.mjs <slug> && inspect/claim.mjs <slug>
npm run verify:gates                          # every production's gates.json
npm run test:gates-bite                       # re-run every gate in its sabotage modes; fails if a gate went blind
npm run verify:repo                           # evidence + lint + tools + shared-runtime drift + fp + shims + sabotage
npm run verify:all                            # verify:repo + shared tests
```

Running one thing:

```sh
node tools/run-gates.mjs <slug> --list        # what this production declares
node tools/run-gates.mjs <slug> [--slow]      # slow gates are opt-in
node shared/haujobb/test/<gate>.mjs <args>    # a gate is just a child process — copy its cmd from gates.json
node --test shared/fp/test/x87.test.mjs       # a single node:test file
GEOMETRY_TRACE_SABOTAGE=dropface node shared/haujobb/test/geometry-vs-trace.mjs …   # prove a gate still bites
```

Inspection against the reference capture:

```sh
node tools/inspect/sweep.mjs <slug> [--step=1] [--parts=a,b] [--tag=after-fix]
node tools/inspect/serve.mjs <slug>           # port beside reference, scrub, take notes
node tools/inspect/verdict.mjs <slug> [--bless]
node tools/inspect/issues.mjs <slug>          # dry run by default
```

Builds: `./scripts/build-<slug>.sh` → `dist/<slug>-webgl`. Each build script *gates on
its own verification* (assets vs. the preserved extraction, vendored-runtime drift,
then re-verifies the assembled tree) and refuses to assemble if any guard fails.
Nothing is minified or bundled — the deployed code must be character-for-character the
code under review.

Exit-code convention across all tools: `0` pass · `1` the measured property failed or
input was malformed · `2` invocation error · `77` oracle/platform absent (skip).

## Layout

```
productions/<slug>/prod.json   provenance: demozoo/pouet ids, original URLs + sha256, capture manifest + offsets
productions/<slug>/work/       re/ (notes, disasm, decomp) · verify/ (gates.json, oracles, baselines) · tools/ · unpacked/
productions/<slug>/web/        the deployable site; js/shared/ is VENDORED, not imported across boundaries
shared/<pkg>/js                canonical runtime (sunflower, haujobb, threestate, present) + fp/ (x87 semantics)
tools/                         repo toolchain: harness/, inspect/, winebox/, fetch/, gates + evidence checkers
scripts/                       build-*.sh, publish-pages.sh, hooks/pre-commit
originals/ dist/ work/reference/   gitignored; regenerable or deliberately undistributed
```

## Architecture

**Per-production anatomy.** `prod.json` is the provenance root — it pins the original
archive by SHA-256, the reference capture path, `trackOffsetsMs` /
`visualTrackOffsetsMs`, and the *measured* `verify.noise` thresholds. Thresholds are
per-production data; never copy them from another production.

**Shared runtime travels by checked vendoring.** Shipped sites are self-contained, so
no page imports across production boundaries. `tools/sync-shared-runtime.mjs` owns the
canonical-source → vendor-site table; `--check` fails on drift and runs in the
pre-commit hook and every build script. Editing `productions/*/web/js/shared/*` is
almost always wrong — edit `shared/<pkg>/js/` and re-sync.

**One adapter, all the tooling.** Everything production-specific behind the inspector
lives in `window.__demo` under `?inspect=1` (`tools/inspect/ADAPTER.md`):
`schedule() / plan() / render() / state()`. `render()` must be a **pure function of its
arguments** and must leave the frame *on the canvas* — a frame-skip optimisation or a
tick-only replay yields black or desynced readbacks with no error anywhere, and has
produced entire fake parts scoring 0.000 and a fake 1.000. Adding a production to the
tooling means implementing this contract and nothing else.

**Two registries, two questions.**
- `work/evidence/` (+ `productions/<slug>/work/evidence/claims/`, schema in
  `work/evidence/schema.json`) answers *which artifact facts may back this code*.
  Records are hash-pinned to their source, probe and test files and carry in-source
  markers, so editing evidence-scoped code fails `node tools/evidence-check.mjs` until
  the record is reviewed.
- `productions/<slug>/work/verify/gates.json` answers *did the declared verification
  pass on this tree*. The manifest **is** the claim: a gate on disk but absent from
  gates.json is invisible. Every gate declares sabotage modes, and
  `run-gates.mjs --sabotage` fails if an injected defect no longer trips it. Results
  land in `gates-result.json` stamped with HEAD + dirty flag; `inspect/claim.mjs`
  refuses to compose a claim from another tree.

**Oracles come from the original running.** `tools/winebox/` runs the Windows binary
under Wine in Docker and records its GL call stream (`WINEDEBUG=+opengl`, or apitrace
when values matter — `+opengl` prints *pointers* for `glMultMatrixf`). `extract-*.mjs`
turn a recording into a small blessed artifact committed beside `gates.json`.
Recording needs the container; reading the artifact does not, which is what keeps gates
hermetic on a fresh clone. Diffing draw streams (port vs. trace) finds defects pixels
cannot.

**Harness.** `tools/harness/index.mjs` (`withPage`, `serve`, `fromRepo`, `assertClean`)
is the only sanctioned way to stand up a page: case-exact static server + headless
Chrome, torn down even on throw. Use `fromRepo(...)` rather than computing `../../..`.

## Conventions with teeth

- **Tool headers are load-bearing and linted** (`npm run lint:tools`, rules from
  METHOD.md). Every tool states `PURPOSE / INVOCATION`, `MODE: CHECK|REPORT|EXTRACT|RECORD`,
  `OBSERVABLE`, `UNITS`; promoted tools add `PAIRING AND COVERAGE`, `VALIDATION`,
  `FALSE FINDING PREVENTED`, `LIMITATIONS`, `STATUS`. Record the wrong answer the guard
  prevents, not just what the code does.
- **`check`/`verify` names are reserved for programs that can fail on the property they
  name.** A diagnostic that always exits 0 is a *report*, must say so, and must never
  sit behind `&&`.
- **Name units once a value crosses a tool boundary** — `captureSeconds`, `showSeconds`,
  `order`, `qpcTicks`. A bare `time` manufactured a fully-formed false defect.
- **Asymmetric x87 goes through `shared/fp/x87.mjs`**, first parameter is ST(0), so the
  call reads like the disasm line. `tools/x87-ledger-check.mjs` accounts for every
  FDIVR/FSUBR/FPATAN/FIST… site by VA; `tools/spec-check.mjs` holds address-anchored asm
  quotes in `work/re/plugins/*.md` against the disassembly. Both of nowhere's shipped
  visual bugs were one reversed x87 op transcribed correctly from a wrong spec.
- **Verify internal state, not proxies**: exact PRNG entry/exit words, not draw counts
  (build order is part of the spec and reordering conserves the total); exact parameters,
  not object counts.
- **Port bit-exactly, remaster additively** — remaster behind a URL switch, with a
  byte-identical regression guard proving it changes nothing at scale 1.
- **Pre-commit** (`scripts/hooks/pre-commit`) refuses staged files >10 MB, PE/`MZ` and
  Amiga-hunk executables, then runs the fast repo checks plus the gate manifest of any
  production the commit touches. `SKIP_VERIFY=1` skips verification *and is recorded*
  into the next claim block; `--no-verify` also drops the content-safety guard and is for
  conscious exceptions only.
- **A fix commit pastes its claim block.** No delta in the fix's direction ⇒ it is not a
  fix claim, and the message must say so. Bless a new baseline only after a green run,
  in the commit that earned it — never by loosening thresholds.
- Original binaries, captures and Ghidra project databases stay out of git; recovered
  knowledge lives as text under `work/re/`.

## When the metric and the frames disagree

Stop and surface it. The disagreement is the finding, not an obstacle to the finding.
A more-correct port can legitimately score worse against a compressed capture, and a
ceiling measurement (`tools/inspect/ceiling.mjs`) can show a part physically cannot
reach a target score.
