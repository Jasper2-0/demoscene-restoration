#!/bin/sh
# state-of-mind — regenerate the golden frame set from the native oracle.
#
# Goldens are NOT committed: the oracle is bit-deterministic (see
# work/oracle/README.md), so the set is fully reproducible on demand.
#   ./gen-golden.sh            -> golden/ (every 200 ms, 1097 frames, ~137 MB)
#   SOM_EVERY=25 ./gen-golden.sh   (every 1 s, quick set)
# Output: golden/f<timer ms>.r565 (raw LE RGB565 320x200) + golden/frames.idx
# + golden/MANIFEST.sha256 over the whole set.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
ORACLE="$HERE/../oracle/build/mind_v13/build-oracle/mind-oracle"
DATDIR="$HERE/../src/w32"
OUT="$HERE/golden"

[ -x "$ORACLE" ] || { echo "oracle missing — run work/oracle/build.sh first" >&2; exit 1; }
[ -f "$DATDIR/mind.dat" ] || { echo "mind.dat missing — run work/unpack.mjs" >&2; exit 1; }

rm -rf "$OUT"
mkdir -p "$OUT"
cd "$DATDIR"
SOM_DUMP="$OUT" SOM_EVERY="${SOM_EVERY:-5}" "$ORACLE" -nosound
cd "$OUT"
find . -name '*.r565' -o -name frames.idx | sort | xargs shasum -a 256 > MANIFEST.sha256
echo "golden set: $(ls *.r565 | wc -l | tr -d ' ') frames -> $OUT"
