#!/usr/bin/env bash
# Assemble a deployable static site for the Energia restoration into
# dist/energia-webgl.
#
#   ./scripts/build-energia.sh [--no-gates]
#
# Derived from build-wonder.sh (2026-12-04); the reasoning below is that script's and holds
# here unchanged. Energia's differences: its 69 assets come from the demo.dat extraction,
# and it also ships remaster/ (the upscaled overlays, re-hashed against their own
# overlays.json by tools/verify-energia-dist.mjs) and data/normal-lines.json.
#
# Then serve it from anywhere:
#
#   (cd dist/energia-webgl && python3 -m http.server 8080)
#
# WHY THIS BUILD IS A COPY AND NOT A TRANSFORM.  Unlike build-sonnet.sh, which
# has to reproduce an out-of-tree module layout and rewrite index.html, the
# Energia runtime is already self-contained: every import specifier is relative
# and stays inside productions/energia/web/, there are no dynamic imports and no bare
# specifiers, and index.html is already at the root of that directory.  So the
# job here is subtraction (authoring-only files) plus deploy furniture, and the
# interesting work is VERIFICATION, not assembly.
#
# NOTHING IS MINIFIED OR BUNDLED.  The deployed code is the code under review,
# character for character — which is the whole point of a restoration whose
# claim is "this is what the executable does".  A bundler would fork the two.
#
# THREE THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. the 69 runtime assets still match the preserved demo.dat extraction,
#   2. the vendored js/shared/ modules have not drifted from shared/sunflower/,
#   3. the assembled tree re-hashes clean and every module resolves (see
#      tools/verify-energia-dist.mjs).
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/energia/web"
OUT="$PWD/dist/energia-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no energia web tree at $SRC" >&2; exit 1; }

GATES=1
for arg in "$@"; do
  case "$arg" in
    --no-gates) GATES=0 ;;
    *) echo "usage: $0 [--no-gates]" >&2; exit 2 ;;
  esac
done

# ---- guard 1: assets vs. the preserved extraction.
# The tool covers Wonder AND Energia and fails as a unit, so its exit code is
# the wrong thing to test. It processes Wonder FIRST and throws on failure, so a
# Wonder problem also stops this build (Energia's line never prints) — a false
# stop, never a false pass. The presence of Energia's own line is the signal.
echo "checking runtime assets against the preserved demo.dat extraction ..."
ASSETS=$(node tools/check-sunflower-assets.mjs 2>&1 || true)
grep -q '^Energia: .* case-exact assets verified$' <<< "$ASSETS" || {
  echo "error: Energia assets do not match the preserved extraction" >&2
  echo "$ASSETS" >&2
  exit 1
}
echo "  $(grep '^Energia:' <<< "$ASSETS")"

# ---- guard 2: vendored shared runtime.
# Same scoping problem, same reasoning: --check reports one repo-relative line
# per drifted file across every vendoring site, so filter to this one. Shipping
# a stale js/shared/ would deploy code that no test in shared/sunflower/ ran
# against.
echo "checking vendored js/shared against shared/sunflower/js ..."
DRIFT=$(node tools/sync-shared-runtime.mjs --check 2>&1 | grep '^\(drifted\|missing\): productions/energia/web/' || true)
[ -z "$DRIFT" ] || {
  echo "error: vendored shared runtime is stale — run: node tools/sync-shared-runtime.mjs" >&2
  echo "$DRIFT" >&2
  exit 1
}
echo "  in sync"

# ---- guard 3: the gates.
# state-of-mind's and nowhere's build scripts both cited THIS script as the one
# that shipped without running its own manifest; they no longer can. A build that
# ships an unverified engine misdescribes itself, and for energia the manifest is
# also the only thing that checks the launcher: the title card, the loading bar
# and the replay are invisible to every static check below.
#
# --no-gates exists for iterating on the assembly step alone. It is not for
# publishing: publish-pages.sh ships whatever is in dist/, so a tree built this
# way must not be the one that goes out.
if [ "${GATES:-1}" = 1 ]; then
  echo "running gates ..."
  node tools/run-gates.mjs energia
else
  echo "SKIPPING GATES (--no-gates) — do not publish this tree"
fi

# ---- assemble.
# test/ is a harness directory and .python-version pins a local toolchain;
# neither is runtime, and both misdescribe the artifact if shipped. README.md is
# excluded because it is rewritten below: the working-tree copy tells the reader
# to serve the repository and points at productions/energia/work/, paths that do
# not exist in a published site.
rm -rf "$OUT"
mkdir -p "$OUT"
rsync -a \
  --exclude '.DS_Store' \
  --exclude 'test/' \
  --exclude '.python-version' \
  --exclude 'README.md' \
  --exclude 'js/shared/envelope.js' \
  "$SRC"/ "$OUT"/
# js/shared/envelope.js is vendored here by sync-shared-runtime.mjs's table (wonder's ENV
# pulses use it) but nothing in energia imports it (grep, 2026-12-04); verify-energia-dist
# fails any module no entry point reaches, so it stays in the source tree, out of the site.

# GitHub Pages runs the tree through Jekyll otherwise, which mangles paths
# beginning with _ and reinterprets .md.
touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"

# A favicon, so the only request the site cannot answer stops being a 404. Not
# cosmetic: an unexplained 404 in the console is exactly the noise that makes a
# real missing asset easy to miss when someone debugs a deploy.
# 1x1 transparent PNG, inline so the build has no binary fixture to carry.
printf 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' \
  | base64 --decode > "$OUT/favicon.png"
cp "$OUT/favicon.png" "$OUT/favicon.ico"

cp "$SRC/LICENSE" "$OUT/LICENSE"

# METHOD.md deliberately does NOT travel with this one: it documents the two
# earlier restorations and says nothing about Energia or Sunflower.
cat > "$OUT/README.md" <<'MD'
# energia — Sunflower (Assembly 2001)

A from-scratch JavaScript/WebGL2 reconstruction of *Energia* by Sunflower.

It plays the original MP3 and drives the show from it. The executable's effects
are recovered from `Energia_FIXED.exe` and re-implemented: the wave field and dot
volume, the texture-cut compositor, the mode-2 particles, the mode-3 spring
lattice, the mode-4 marching-cubes metaballs, the scene layers parsed from the
original SUNF files, the late cylinders and the fades.

**This is an engineering build, not a signed-off faithful release.**

Browser autoplay policy requires the gesture: press **start** on the title card.

**controls**: <kbd>enter</kbd> start · <kbd>space</kbd> pause · <kbd>f</kbd>
fullscreen.

## Remaster and original

By default the page plays the **remaster**: the same show rendered at your
screen's resolution (4:3), with finer meshes for the spheres, metaballs, wave
field and cylinders, line widths scaled with the resolution, and upscaled
versions of six overlay images. Lines and wireframes are design elements and
are not redrawn. Nothing about timing or behaviour changes.

`?original` plays the reconstruction exactly as the evidence describes it, at
the original's 640x480. Every remaster change is checked to leave that path
byte-for-byte unchanged. The title card links between the two.

## URL parameters

| parameter | effect |
|---|---|
| `?original` | the 640x480 reconstruction, without any remaster change |
| `?remaster=<width>` | pin the remaster's render width |
| `?detail=N` | override the remaster's mesh detail (1–6) |
| `?t=10` | render one deterministic frame at that show time (original path) |
| `?debug` | list the clips active at the current time |
| `?embedded` | hide the status line and title-card links |
| `?inspect=1` | install the shared tooling adapter (original path) |

**Requires WebGL2.**

## Provenance

Every file in `assets/` is byte-identical to the repeatable `demo.dat`
extraction, verified by exact path, size and SHA-256 at build time and
re-verified against `assets-manifest.json` after assembly. The six upscaled
overlays under `remaster/` are not original files. They were upscaled by the
maintainer, matched to the originals they replace and brightness-matched to
them; `remaster/overlays.json` records each one's source and hash. The original
executable is unpacked, never modified.

Source, restoration notes and verification:
https://github.com/Jasper2-0/demoscene-restoration

## Original credits

As the release's own `energia.txt` gives them: Unreal, Orion, Yolk and Louie,
with help from Fthr, Thor, Yhurt and Saffron. These names describe the original
production; this reconstruction does not claim their endorsement.

## Licensing

`LICENSE` covers reconstruction source only. The original executable, artwork,
design, text and music remain the property of Sunflower and their credited
authors and are not relicensed.
MD

# ---- guard 4: verify what actually shipped, not what was meant to.
node tools/verify-energia-dist.mjs "$OUT"

# ---- guard 5: boot the assembled tree.
# Static checks cannot see a path assembled at runtime; only a real page load
# produces that request. This runs against dist/, not the source tree, so it is
# the artifact that gets booted rather than the thing it was built from.
if [ "${GATES:-1}" = 1 ]; then
  echo "booting $OUT in headless Chrome ..."
  node tools/smoke-prod.mjs energia "$OUT" /index.html
fi

BYTES=$(du -sk "$OUT" | cut -f1)
echo
echo "built  $OUT  (${BYTES} KB, $(find "$OUT" -type f | wc -l | tr -d ' ') files)"
echo
find "$OUT" -maxdepth 1 -mindepth 1 | sed "s#^$OUT/##" | sort | awk '{print "  " $0}'
echo
# WHEN THIS TREE WAS BUILT, for publish-pages.sh's staleness guard.
# It cannot ask the dist's own files: rsync -a copies the SOURCE mtime onto them,
# at a coarser precision than the filesystem records, so every freshly built file
# reads as fractionally OLDER than the file it came from and the whole tree looks
# stale the moment it is assembled. A stamp touched here is the only mtime in the
# dist that means "the build ran", and it lives beside the tree rather than in it
# so it is never published.
touch "$(dirname "$OUT")/.$(basename "$OUT").stamp"

echo "serve:  (cd $OUT && python3 -m http.server 8080)"
echo
echo "publish: ./scripts/publish-pages.sh energia <sunflower_energia checkout>"
echo "         ./scripts/publish-pages.sh energia /tmp/energia-staging --staging   (look first)"
