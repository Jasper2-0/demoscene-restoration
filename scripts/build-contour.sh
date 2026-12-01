#!/usr/bin/env bash
# Assemble a deployable static site for the CONTOUR port into dist/contour-webgl.
#
#   ./scripts/build-contour.sh
#
# Then serve it from anywhere:   (cd dist/contour-webgl && python3 -m http.server 8080)
#
# WHAT SHIPS: web/index.html and web/js/ (plain ES modules, character for character the code under
# review — nothing minified or bundled) and web/assets/: filedat.pack (the FILEDAT files contour.exe
# carries, cut by work/tools/extract-filedat.mjs, packed by work/tools/pack-assets.mjs) and music.mp3
# (its test.mp3, unchanged). The JPEGs are decoded in the page by web/js/engine/jpeg.js.
#
# FOUR THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. the assets are what FILEDAT holds (gate assets-pack),
#   2. every gate for this production is green (incl. the 457 blessed frames of the original's
#      Direct3D stream; the oracle-dependent gates skip without the recordings),
#   3. the evidence registry for contour is current (its hash-pinned code and tests unchanged),
#   4. the ASSEMBLED tree boots in headless Chrome, plays, and requests nothing it lacks.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/contour/web"
OUT="$PWD/dist/contour-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no contour web tree at $SRC" >&2; exit 1; }

# ---- guard 1: the assets -------------------------------------------------
for f in filedat.pack music.mp3; do
  [ -f "$SRC/assets/$f" ] || { echo "error: web/assets/$f missing — run productions/contour/work/tools/pack-assets.mjs" >&2; exit 1; }
done

# ---- guard 2: the gates ------------------------------------------------------
echo "running gates ..."
node tools/run-gates.mjs contour

# ---- guard 3: the evidence registry ----------------------------------------
node tools/evidence-check.mjs --production contour

# ---- assemble -----------------------------------------------------------
rm -rf "$OUT"
mkdir -p "$OUT"
rsync -a --exclude '.DS_Store' "$SRC"/ "$OUT"/
diff -r "$SRC" "$OUT" > /dev/null || { echo "error: the assembled tree is not the reviewed web tree" >&2; exit 1; }
touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"

# ---- guard 4: the assembled tree plays ----------------------------------
node productions/contour/work/verify/page-boot.mjs 3 --root=dist/contour-webgl
date -u +%Y-%m-%dT%H:%M:%SZ > "$PWD/dist/.contour-webgl.stamp"
echo "built $OUT ($(du -sh "$OUT" | cut -f1))"
