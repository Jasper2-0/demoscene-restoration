#!/bin/sh
# run-verify.sh — the Sonnet verification pipeline, one command. Since 2026-12-04 it is a thin
# wrapper over the REPO tools, so there is one definition of "verified" for sonnet, the one claim
# blocks and pre-commit use (work/verify/gates.json):
#
#   ./run-verify.sh              # every fast gate (sonnet's own suites, oracle, inspect gates)
#   ./run-verify.sh --sabotage   # ... and prove every gate still bites
#   ./run-verify.sh --full       # sweep the AUTHENTIC path first, then the gates (verdict rules on it)
#   ./run-verify.sh --bless      # --full, and on a green run adopt the sweep as the baseline
#
# It used to delegate to web/test/run_all.mjs, sonnet's private tier runner. That runner was
# invisible to run-gates/claim/pre-commit, and when Node 26 dropped a flag it passed, its tier 1
# failed and — tiers being fail-fast — the oracle tier silently stopped running. Its tiers 0–2 are
# gates now; its tier 3 (web/test/sweep.mjs + verdict.mjs) is tools/inspect's sweep + verdict.
#
# The sweep is tagged `original`: ?quality=original is sonnet's authentic path (the default page
# is the remaster), and it is the path the evidence describes. Never compare the two.
set -eu
cd "$(dirname "$0")/../../.." || exit 1

MODE=fast; PASS=""
for a in "$@"; do
  case "$a" in
    --full) MODE=full ;;
    --bless) MODE=bless ;;
    --fast) ;;
    --sabotage|--slow) PASS="$PASS $a" ;;
    *) echo "usage: $0 [--fast|--full|--bless] [--sabotage] [--slow]" >&2; exit 2 ;;
  esac
done

if [ "$MODE" != fast ]; then
  node tools/inspect/sweep.mjs sonnet --query=quality=original --tag=original
fi
# shellcheck disable=SC2086
node tools/run-gates.mjs sonnet $PASS
if [ "$MODE" = bless ]; then
  node tools/inspect/verdict.mjs sonnet original --bless
fi
node tools/inspect/claim.mjs sonnet original
