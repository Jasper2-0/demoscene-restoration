#!/usr/bin/env bash
# Assemble a deployable static site for the MOTUS port into dist/motus-webgl.
#
#   ./scripts/build-motus.sh
#
# Then serve it from anywhere:   (cd dist/motus-webgl && python3 -m http.server 8080)
#
# WHAT SHIPS: web/index.html and web/js/ (plain ES modules, character for character the code
# under review — nothing minified or bundled), and web/assets/: data.bin.z (the tables,
# palettes, packed pictures and code-as-data the show reads, cut from out.tos by label,
# work/tools/extract-data.mjs) and music.bin.z (the YM2149 writes the original made,
# work/tools/extract-music.mjs). The page renders the ST frame on a 2D canvas: no WebGL is
# needed; the -webgl suffix is the repository's dist naming.
#
# FOUR THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. both assets are present and are what their extractors produce (data-extract, music-data),
#   2. every gate for this production is green (frames 0..21748 against the original in Hatari),
#   3. the evidence registry for motus is current (its hash-pinned code and tests unchanged),
#   4. the ASSEMBLED tree boots in headless Chrome, plays, and requests nothing it lacks.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/motus/web"
OUT="$PWD/dist/motus-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no motus web tree at $SRC" >&2; exit 1; }

# ---- guard 1: the assets -------------------------------------------------
for f in data.bin.z music.bin.z; do
  [ -f "$SRC/assets/$f" ] || { echo "error: web/assets/$f missing — run its extractor in productions/motus/work/tools" >&2; exit 1; }
done

# ---- guard 2: the gates (they include the extractors' --check) -------------
echo "running gates ..."
node tools/run-gates.mjs motus

# ---- guard 3: the evidence registry ----------------------------------------
node tools/evidence-check.mjs --production motus

# ---- assemble -----------------------------------------------------------
rm -rf "$OUT"
mkdir -p "$OUT"
rsync -a --exclude '.DS_Store' "$SRC"/ "$OUT"/
diff -r "$SRC" "$OUT" > /dev/null || { echo "error: the assembled tree is not the reviewed web tree" >&2; exit 1; }
touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"

# ---- guard 4: the assembled tree plays ----------------------------------
node productions/motus/work/verify/page-boot.mjs 3 --root=dist/motus-webgl
date -u +%Y-%m-%dT%H:%M:%SZ > "$PWD/dist/.motus-webgl.stamp"
echo "built $OUT ($(du -sh "$OUT" | cut -f1))"
