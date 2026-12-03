#!/bin/sh
# callstream-window.sh — record one call-stream window of the ORIGINAL end to end: stepped-clock
# recording under Wine, apitrace dump, parse to draw-stream records.
#
#   tools/winebox/callstream-window.sh <production> <name> <fromShowSeconds> <frames> <frameSeconds>
#   tools/winebox/callstream-window.sh energia s60 60 5 0.1
#
# PURPOSE / INVOCATION: one command per window, so a batch of windows can run unattended. Runs
#             record-stepped.sh, `apitrace dump` inside the winebox image, and parse-apitrace.mjs.
# MODE:       RECORD (needs Docker and the haujobb-winebox image; exits 77 without them).
# OBSERVABLE: productions/<p>/work/oracle/out/<name>/original.jsonl — per stepped frame the
#             original's ops and draws (tools/winebox/parse-apitrace.mjs); the dump itself is
#             kept beside it as dump.txt.gz for reading call context.
# UNITS:      show seconds; frameSeconds per frame.
# LIMITATIONS: the output directory is gitignored and regenerable; blessing a window into a gate
#             is a separate, deliberate step (work/verify/callstream.mjs --bless).
set -eu
[ $# -ge 5 ] || { echo 'usage: callstream-window.sh <production> <name> <fromShowSeconds> <frames> <frameSeconds>' >&2; exit 2; }
PROD=$1; NAME=$2; FROM=$3; FRAMES=$4; STEP=$5
REPO=$(cd "$(dirname "$0")/../.." && pwd)
OUT="$REPO/productions/$PROD/work/oracle/out/$NAME"
"$REPO/tools/winebox/record-stepped.sh" "$PROD" "$FROM" "$FRAMES" "$STEP" "$OUT" || exit $?
docker run --rm --platform linux/386 -v "$OUT:/t" haujobb-winebox:latest \
  sh -c 'apitrace dump --color=never /t/trace.trace 2>/dev/null' > "$OUT/dump.txt"
node "$REPO/tools/winebox/parse-apitrace.mjs" "$OUT/dump.txt" --swaps "$OUT/swap.log" --out "$OUT/original.jsonl"
gzip -f "$OUT/dump.txt"
echo "window $NAME: $(wc -l < "$OUT/original.jsonl") frame(s) -> $OUT/original.jsonl"
