#!/bin/sh
# state-of-mind — build the macOS (arm64) headless oracle from the pinned
# source release + oracle.patch. Repeatable from a clean checkout:
#
#   node tools/fetch/originals.mjs state-of-mind   # rehydrate the archives
#   node productions/state-of-mind/work/unpack.mjs # stage mind.dat
#   ./build.sh                                     # -> build/mind_v13/build-oracle/mind-oracle
#
# The oracle renders the demo on a synthetic fixed-step clock (bit-exact
# across runs) and dumps raw RGB565 320x200 frames. See README.md.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
ZIP="$HERE/../../../../originals/bomb/mind_src_v13_bug.zip"
BUILD="$HERE/build"

[ -f "$ZIP" ] || { echo "missing $ZIP — run: node tools/fetch/originals.mjs state-of-mind" >&2; exit 1; }

rm -rf "$BUILD"
mkdir -p "$BUILD"
unzip -q "$ZIP" 'mind_v13/*' -d "$BUILD"
cd "$BUILD/mind_v13"
patch -s -p1 < "$HERE/oracle.patch"
make -f Makefile.oracle -j8

echo
echo "built: $BUILD/mind_v13/build-oracle/mind-oracle"
echo "run:   cd <dir with mind.dat (work/src/w32)> && SOM_DUMP=frames ./mind-oracle -nosound"
