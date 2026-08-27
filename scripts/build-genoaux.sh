#!/usr/bin/env bash
# Assemble a deployable static site for the Genoaux restoration into
# dist/genoaux-webgl.
#
#   ./scripts/build-genoaux.sh
#
# Then serve it from anywhere:
#
#   (cd dist/genoaux-webgl && python3 -m http.server 8080)
#
# THE ASSETS ARE SYMLINKS AND MUST BE DEREFERENCED. productions/genoaux/web/assets/
# holds three links — data/, Script.txt and index.json — into work/unpacked/, so the
# site reads the preserved extraction without a second copy of it in the repo. `rsync
# -a` would copy the LINKS, and every asset would 404 for every viewer while the build
# reported success. Hence -aL, and hence tools/verify-genoaux-dist.mjs re-checking that
# no symlink survived.
#
# NOTHING IS MINIFIED OR BUNDLED. The deployed code is the code under review, character
# for character — which is the point of a restoration whose claim is "this is what the
# executable does". A bundler would fork the two.
#
# THREE GUARDS, ANY OF WHICH STOPS THE BUILD:
#   1. the production's own gate manifest is green,
#   2. the vendored js/shared/ has not drifted from shared/haujobb + shared/sunflower,
#   3. the assembled tree verifies on its own terms (verify-genoaux-dist.mjs).
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/genoaux/web"
OUT="$PWD/dist/genoaux-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no genoaux web tree at $SRC" >&2; exit 1; }

# The assets are links into work/unpacked/, which a fresh clone builds with
# work/unpack.mjs. Say so precisely rather than letting rsync fail on a dangling link.
for link in assets/data assets/Script.txt assets/index.json; do
  [ -e "$SRC/$link" ] || {
    echo "error: $link does not resolve — run: node productions/genoaux/work/unpack.mjs" >&2
    exit 1
  }
done

# ---- guard 1: the gates.
echo "running genoaux's gate manifest ..."
node tools/run-gates.mjs genoaux >/dev/null || {
  echo "error: genoaux gates are not green — refusing to build" >&2
  node tools/run-gates.mjs genoaux >&2
  exit 1
}
echo "  all gates green"

# ---- guard 2: the vendored shared runtime.
# --check reports one repo-relative line per drifted file across every vendoring
# site, so filter to this one: an unrelated production's drift must not block this
# build, and shipping a stale js/shared/ would deploy code no test in shared/ ran
# against.
echo "checking vendored js/shared against shared/haujobb and shared/sunflower ..."
DRIFT=$(node tools/sync-shared-runtime.mjs --check 2>&1 | grep '^\(drifted\|missing\): productions/genoaux/web/' || true)
[ -z "$DRIFT" ] || {
  echo "error: vendored shared runtime is stale — run: node tools/sync-shared-runtime.mjs" >&2
  echo "$DRIFT" >&2
  exit 1
}
echo "  in sync"

# ---- assemble. -L dereferences the asset symlinks; see the header.
rm -rf "$OUT"
mkdir -p "$OUT"
rsync -aL \
  --exclude '.DS_Store' \
  --exclude 'test/' \
  --exclude 'README.md' \
  "$SRC"/ "$OUT"/

# GitHub Pages runs the tree through Jekyll otherwise, which mangles paths beginning
# with _ and reinterprets .md.
touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"

cat > "$OUT/README.md" <<'MD'
# genoaux — Haujobb (Alternative Party 2003)

A from-scratch JavaScript/WebGL2 reconstruction of *Genoaux* by Haujobb.

It parses the original `.HJB` scenes and `Script.txt` directly, runs the engine's
layer-chain compositor, evaluates its Kochanek–Bartels animation, draws both live
effects (`render2texture` and the 480-instance `tunnel`), and composites the end
titles through the engine's own four-tile overlay.

**This is an engineering build, not a signed-off faithful release.** Seventeen
machine-checkable gates compare it against the original's own recorded GL stream —
geometry, vertex streams, normals, textures, node matrices, the camera basis, the
lighting, the blend rule, the tunnel's placement and rotation, the frame order and
the overlay — but it has never been scored against a reference capture, because no
confirmed capture of this production has been obtained.

Browser autoplay policy requires the **play** button.
MD

echo
node tools/verify-genoaux-dist.mjs "$OUT"
echo
echo "built $OUT  ($(find "$OUT" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT" | cut -f1))"
