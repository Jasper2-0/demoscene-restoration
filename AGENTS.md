# Restoration agent rules

These rules apply to the entire repository. `METHOD.md` explains why; this file
defines the stopping conditions an agent must follow while changing it.

## Hard invariant

No evidence means no authentic implementation.

Code presented as recovered or authentic may depend only on `PROVEN` evidence
records. A convincing explanation, conventional formula, visual match, or
decompiler rendering is not proof.

Evidence status has exactly these meanings:

- `PROVEN`: established from the production artifact or a deterministic
  runtime probe, with the artifact identity and verification path recorded.
- `OBSERVED`: measured in a capture or output, but the producing mechanism is
  unknown.
- `HYPOTHESIS`: a falsifiable explanation awaiting a distinguishing probe.
- `UNKNOWN`: deliberately unresolved. The next useful measurement is recorded.
- `PLACEHOLDER`: knowingly approximate code, visibly excluded from authentic
  claims.

Do not silently promote or collapse these states. Existing unclassified code
is not automatically `PROVEN`.

## Required workflow

Use this order:

```text
artifact -> deterministic probe -> evidence record -> implementation
         -> state/value oracle -> frame comparison
```

Before implementation, write a proof obligation:

```text
Behavior:
Required facts:
  [ ] producing function/site identified
  [ ] actual inputs extracted
  [ ] constants/tables extracted mechanically
  [ ] arithmetic and operand order established
  [ ] rounding, truncation and overflow established
  [ ] state and boundary behavior established
Evidence record(s):
STOP reason, if any:
```

An unchecked required fact is a stop condition. The next task is a probe or
extractor, not a plausible implementation.

Verification is granular. Proving a structure layout does not prove its
interpolator; proving a function's middle path does not prove endpoints or
clipping; proving a draw count does not prove PRNG state.

## Authority order

Present and evaluate evidence in this order:

1. executable bytes or runtime trace;
2. mechanically extracted real input values;
3. disassembly and instruction-level arithmetic;
4. existing reconstruction code;
5. external specifications and mathematical conventions.

External documentation may guide investigation but cannot establish authentic
behavior. Decompiler output alone is never enough for numeric code.

A **reference capture** (video of the original) is not on this list for anything a
runtime trace covers. The original's recorded call stream, and frames rasterised
from it (Mesa replay, an emulator's framebuffer), outrank capture pixels. Fix
toward the stream, and report any capture-score drop that comes with it rather
than reverting. Use the capture as the regression net, as the witness for period
hardware and frame cadence, and as the only reference where no trace exists.
METHOD.md, "The draw stream outranks the tape".

## Facts belong to extractors

Do not hand-transcribe nontrivial constants, float tables, keyframes, layouts,
strides, seeds, opcodes, matrices, coefficients, offsets, counts, or generated
assets from a disassembly. Write a deterministic extractor or probe and commit
its output as evidence. The evidence record pins the artifact, output, producer
and verification files by SHA-256.

When extraction is impossible, record `UNKNOWN` or `HYPOTHESIS` and state the
measurement that would distinguish the possibilities.

## Role boundaries

Keep difficult work to one question, one evidence bundle, one patch, and one
test. When separate contexts or agents are used, keep these roles distinct:

- Investigator: may add probes, dumps, annotations and evidence records; must
  not implement the effect.
- Implementer: receives `PROVEN` records and writes only what they authorize;
  must not reinterpret missing facts.
- Verifier: starts fresh and tries to show that every constant, formula, state
  transition, test invariant and data interpretation in the patch is
  unsupported.

“Cannot determine yet” is a valid investigator result when accompanied by a
useful next probe.

## Code and test provenance

Machine-readable records live in `work/evidence/claims/` or
`productions/<slug>/work/evidence/claims/` and follow
`work/evidence/schema.json`.

Authentic implementation symbols must be declared by a `PROVEN` record and
carry an adjacent evidence marker. Placeholder symbols must be declared by a
`PLACEHOLDER` record and carry a placeholder marker. Tests that claim native
behavior also carry a test-evidence marker and are listed in the record.

Run `node tools/evidence-check.mjs` before describing evidence-scoped code as
authentic. The checker rejects non-`PROVEN` authentic dependencies, stale
source/evidence/probe/test hashes, missing symbols, status-marker mismatches,
or orphan markers.

Prefer internal-state and micro-oracles over proxy assertions:

- exact PRNG entry/exit state, not draw count;
- exact object identities/parameters, not object count;
- exact function input/output mappings, not visual plausibility;
- exact clock and state transitions, then aligned frame comparison.

Tests need provenance too. Never introduce an invariant merely because it
would be desirable in a conventional implementation.
