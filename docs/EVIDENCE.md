# The evidence protocol

Every claim about a port's correctness is either a machine artifact or it is
prose, and this repo has been burned by prose: a commit asserting "all clean"
while a schedule test had been red for days (3546e5), the kaleido ellipse
shipping through a wall of green gates that did not include the one that
mattered, and models emitting "fixed, verified" as closing language regardless
of the tree's actual state. External study of agent behaviour says the same
thing the local history does — completion language correlates with wanting to
be done, not with being done. The mitigation with teeth is structural: **the
claim itself is machine-composed from recorded exit codes and measured
deltas, pinned to the tree it ran on.**

This run-evidence protocol answers “did the declared verification pass on this
tree?” The complementary claim registry in `work/evidence/` answers “which
artifact facts are allowed to support this implementation?” Authentic scopes
must be backed by `PROVEN` records and pass `node tools/evidence-check.mjs`
before the gates below can make a correctness claim. An unclassified scope is
not promoted merely because its tests and frame comparisons pass.

## The chain

```
npm run verify:<slug>
  └─ tools/run-gates.mjs <slug>        every gate in work/verify/gates.json,
     │                                 exit codes recorded to gates-result.json
     │                                 stamped with HEAD + dirty flag
     ├─ … the production's CHECK gates (sabotage-proven, see gates.json)
     ├─ verdict     run.json vs the blessed baseline_golden.json,
     │              thresholds from prod.json verify.noise (MEASURED, per
     │              production — never copied from another one)
     ├─ disagree    the metric-conflict shapes (COLOR / INSTRUMENT /
     │              LEVEL-SPLIT), strict
     └─ tools/inspect/claim.mjs <slug> refuses a stale or red record, then
                                       composes work/verify/claim-<head7>.md
```

Rules, few and hard:

1. **A fix commit pastes its claim block into the commit body.** A claim
   without a delta that moved in the fix's direction is not a fix claim —
   it is a change that did not measurably fix anything, and the commit
   message must say that instead.
2. **claim.mjs refuses evidence from another tree.** Gates re-run after every
   change; there is no "it passed earlier".
3. **Bless deliberately.** `node tools/inspect/verdict.mjs <slug> --bless`
   only after a green gate run, and commit the new baseline with the change
   that earned it. Blessing a broken run pins brokenness.
4. **The verdict is a guard, not an arbiter.** A more-correct port can score
   worse against a compressed capture (documented repeatedly, sonnet
   verdict.mjs header). A human owns the exceptions — and takes them by
   re-blessing with a commit that says why, never by editing thresholds to
   make red go green.
5. **`SKIP_VERIFY=1` skips the pre-commit gate run, and is recorded** in
   gates-result.json and carried into the next claim block. An escape hatch
   that launders itself out of the record is a lie with extra steps.
6. **Sabotage is part of the suite.** `npm run test:gates-bite` re-runs every
   gate in its declared sabotage modes and fails if any gate has gone blind.
   A gate that cannot fail is a report (METHOD.md), and a gate that no longer
   fails on its own injected defect has stopped being a gate.

## The fix loop

Generalized from sonnet's `work/re/FIXLOOP_LOG.md`, which carried a 20-entry
campaign without a single "mystery fix". One file per production:
`productions/<slug>/work/FIXLOOP_LOG.md`, one numbered entry per iteration,
newest last. The entry format is the discipline:

```markdown
## #N — YYYY-MM-DD — <part>: <one-line outcome>

* **Target**: the worst ranked finding being attacked, with its numbers
  (part, median r / RMSE / castDelta, issue kind from issues.md).
* **Evidence chain**: how the cause was established, every link citing an
  address, a gate, an oracle read, or a frame — "frames at X show Y →
  disasm at 0xVA says Z → gate W pins it". Inference marked as inference.
* **Landed**: files changed, gates added or extended, spec/ledger rows
  updated. "No port-code change — nothing was wrong" is a valid landing.
* **Verdict**: the claim block's delta line for the touched parts (paste
  it), or "measurement, not regression; baseline untouched".
* **Surfaced**: anything that needs Jasper's call — a hard stop, a taste
  decision, an accepted floor — and, once made, the decision inline.
```

What makes this work is what it forbids: an entry cannot say "fixed the
shading" without the delta, cannot say "root cause found" without the VA
chain, and cannot quietly drop a finding — a target either lands, is
exonerated with evidence, or is surfaced.

## For agents specifically

When a model works on a port, the following are not negotiable:

- Run `npm run verify:<slug>` and paste the claim block **before** writing
  any sentence that asserts success. If the block contradicts the sentence,
  the block wins.
- A new gate lands with its sabotage mode demonstrated (seen to exit 1) and
  recorded in `gates.json`, or it does not land.
- **`node --test` turns a child's `exit(77)` into its own exit 1.** A state test
  therefore cannot carry the exit-77 precondition guard: a tree missing its
  input reports a red gate wearing a green name. Put the guard in the extractor
  that reads the gitignored input, and let the state test FAIL on a missing
  committed dump — which is the right answer anyway, since a committed dump is
  evidence and its absence is a defect, not a missing precondition.
- "The sweep improved" means the verdict said `improved` against the blessed
  baseline — not that one number in scrollback looked bigger than a
  remembered one.
- When the metric and the frames disagree, STOP and surface it (FIXLOOP.md
  rule; b08da63 is why). The disagreement is the finding.
