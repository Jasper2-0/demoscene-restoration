#!/usr/bin/env bash
# Assemble a deployable static site for the Push the Tempo port into dist/push-the-tempo-webgl.
#
#   ./scripts/build-push-the-tempo.sh
#
# Then serve it from anywhere:   (cd dist/push-the-tempo-webgl && python3 -m http.server 8080)
#
# WHAT SHIPS: web/index.html, web/js/ (plain ES modules, character for character the code
# under review — nothing minified or bundled) and web/assets/ (work/tools/bake-assets.mjs:
# the release's XML, meshes and music byte for byte, texture pixels and mip levels as the
# original built them, the compiled shader bytecode it executes, and the vertex floats its
# mesh build read from the heap, all taken from the oracle recordings).
#
# FIVE THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. the baked assets are present and every file in the manifest exists,
#   2. the vendored shared runtime (shared/d3d9 -> web/js/d3d) has not drifted,
#   3. every gate for this production is green, the slow ones included,
#   4. no effect, filter or texture runs as a PLACEHOLDER,
#   5. the ASSEMBLED tree boots in headless Chrome, plays, and requests nothing it lacks.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/push-the-tempo/web"
OUT="$PWD/dist/push-the-tempo-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no push-the-tempo web tree at $SRC" >&2; exit 1; }

# ---- guard 1: the baked assets ------------------------------------------
[ -f "$SRC/assets/manifest.json" ] || { echo "error: no baked assets — run: node productions/push-the-tempo/work/tools/bake-assets.mjs" >&2; exit 1; }
node -e '
const fs = require("fs"), path = require("path");
const base = process.argv[1];
const m = JSON.parse(fs.readFileSync(path.join(base, "manifest.json"), "utf8"));
const need = [...Object.values(m.textures).map((t) => t.file), ...m.shaders.map((s) => s.file), ...m.files];
const missing = need.filter((f) => !fs.existsSync(path.join(base, f)));
if (missing.length) { console.error("missing baked files:", missing.slice(0, 10).join(", ")); process.exit(1); }
console.log(`baked assets present: ${need.length} files`);
' "$SRC/assets"

# ---- guard 2: the vendored shared runtime -------------------------------
node tools/sync-shared-runtime.mjs --check

# ---- guard 3: the gates -------------------------------------------------
echo "running gates (slow ones included) ..."
node tools/run-gates.mjs push-the-tempo --slow

# ---- guard 4: no placeholders -------------------------------------------
echo "checking for placeholders ..."
node productions/push-the-tempo/work/verify/no-placeholders.mjs

# ---- assemble -----------------------------------------------------------
rm -rf "$OUT"
mkdir -p "$OUT"
rsync -a --exclude '.DS_Store' --exclude 'README.md' "$SRC"/ "$OUT"/
[ -f "$OUT/LICENSE" ] || { echo "error: web/LICENSE missing from the assembled tree" >&2; exit 1; }
cp "$OUT/favicon.png" "$OUT/favicon.ico"
touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"
cp "$PWD/productions/push-the-tempo/work/release-README.md" "$OUT/README.md"

# ---- guard 5: the assembled tree plays ----------------------------------
node productions/push-the-tempo/work/verify/playback-smoke.mjs "dist/push-the-tempo-webgl"
date -u +%Y-%m-%dT%H:%M:%SZ > "$PWD/dist/.push-the-tempo-webgl.stamp"
echo "built $OUT ($(du -sh "$OUT" | cut -f1))"
