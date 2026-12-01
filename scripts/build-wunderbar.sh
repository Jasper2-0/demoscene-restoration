#!/usr/bin/env bash
# Assemble a deployable static site for the BH-04: Wunderbar port into dist/wunderbar-webgl.
#
#   ./scripts/build-wunderbar.sh
#
# Then serve it from anywhere:
#
#   (cd dist/wunderbar-webgl && python3 -m http.server 8080)
#
# WHAT SHIPS: web/index.html, web/js/ (plain ES modules, character for character the code
# under review — nothing is minified or bundled) and web/assets/ (baked by
# work/tools/bake-assets.mjs from the pinned release plus one oracle recording: the
# release's XML, meshes and music byte for byte, texture pixels as the original's own
# decoders produced them, and the compiled shader bytecode the original executes).
#
# FOUR THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. the baked assets are present and every file in the manifest exists,
#   2. every gate for this production is green,
#   3. no effect runs as a PLACEHOLDER (the page reports them; a build that ships one
#      misdescribes itself as a complete port),
#   4. the ASSEMBLED tree boots in headless Chrome, plays, and requests nothing it lacks.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/wunderbar/web"
OUT="$PWD/dist/wunderbar-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no wunderbar web tree at $SRC" >&2; exit 1; }

# ---- guard 1: the baked assets ------------------------------------------
[ -f "$SRC/assets/manifest.json" ] || { echo "error: no baked assets — run: node productions/wunderbar/work/tools/bake-assets.mjs <recording made with WB_TEXALL=1>" >&2; exit 1; }
node -e '
const fs = require("fs"), path = require("path");
const base = process.argv[1];
const m = JSON.parse(fs.readFileSync(path.join(base, "manifest.json"), "utf8"));
const need = [...Object.values(m.textures).map((t) => t.file), ...m.shaders.map((s) => s.file), ...m.files];
const missing = need.filter((f) => !fs.existsSync(path.join(base, f)));
if (missing.length) { console.error("missing baked files:", missing.slice(0, 10).join(", ")); process.exit(1); }
console.log(`baked assets present: ${need.length} files`);
' "$SRC/assets"

# ---- guard 1b: the vendored shared runtime (shared/d3d9 -> web/js/d3d) has not drifted
node tools/sync-shared-runtime.mjs --check

# ---- guard 2: the gates -------------------------------------------------
echo "running gates ..."
node tools/run-gates.mjs wunderbar

# ---- guard 3: no placeholders -------------------------------------------
echo "checking for placeholder effects ..."
node productions/wunderbar/work/verify/no-placeholders.mjs

# ---- assemble -----------------------------------------------------------
rm -rf "$OUT"
mkdir -p "$OUT"
rsync -a --exclude '.DS_Store' --exclude 'README.md' --exclude '/assets/pcm-left.z' "$SRC"/ "$OUT"/

# THE PUBLISHED SPECTRUM COMES FROM THE .ogg. pcm-left.z (12 MB) is the track as the
# ORIGINAL decoded it, dumped from its DirectSound buffer; the gates need it, because with
# it the spectrum level is exact at every recorded instant and the browser's decode is off
# by up to ~1.5e-6 (g136). Nobody watching can see that, so the site does not ship it:
# without manifest.pcm, demo.js analyses the browser's own decode of verdammt.ogg, the
# buffer it is already playing. The verified configuration stays in the working tree.
node -e '
const fs = require("fs"); const p = process.argv[1];
const m = JSON.parse(fs.readFileSync(p, "utf8"));
if (!m.pcm) { console.error("error: source manifest has no pcm entry; expected one to strip"); process.exit(1); }
delete m.pcm;
fs.writeFileSync(p, JSON.stringify(m));
' "$OUT/assets/manifest.json"
[ ! -e "$OUT/assets/pcm-left.z" ] || { echo "error: pcm-left.z reached the dist" >&2; exit 1; }

# THE LICENCE TRAVELS WITH THE CODE (it is in web/, so the rsync above carried it; assert
# it, because a published repo without one is code nobody may reuse).
[ -f "$OUT/LICENSE" ] || { echo "error: web/LICENSE missing from the assembled tree" >&2; exit 1; }
# favicon.png is in web/ (index.html links it); .ico beside it for the browsers that ask.
cp "$OUT/favicon.png" "$OUT/favicon.ico"
# GitHub Pages runs the tree through Jekyll otherwise.
touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"

cat > "$OUT/README.md" <<'MD'
# wunderbar — Bahnhof (Evoke 2005)

A from-scratch JavaScript/WebGL2 reconstruction of *BH-04: Wunderbar* by Bahnhof,
8th in the PC demo competition at Evoke 2005.

**[Watch it](https://jasper2-0.github.io/bahnhof_wunderbar/)** — WebGL2 required.
Browser autoplay policy means the demo waits for a click before it starts.

The original is a Direct3D 9 / HLSL program built on the Noir3D engine. Nothing here
emulates Direct3D: the engine, its scene graph, materials, renderer passes, stencil
shadows, particles, post-processing filters, the timeline and all 26 effects were
recovered from the executable and rewritten in plain ES modules, and the shader
bytecode the original actually ran is translated instruction for instruction to GLSL.
Arithmetic is float32 per operation, as the original's x87 ran it.

## How it was checked

The original was run under Wine with its clocks pinned, and its Direct3D calls were
recorded at 26 instants (21 on the release's own timeline, three on a timeline that
schedules the four effects the release builds but never shows, two at 1/60 s steps).
Run through the same clock schedule, this port submits the same draws — the same
shader bytecode, shader constants within a few float32 ulps, the same textures,
render state, vertex data and indices — and its picture is within 1.8 levels mean of
the original's screenshot at every one of them. The scheduler reproduces the author's
own run log line for line; meshes, generated textures and 387 mip levels are byte-
identical to the original's. The evidence, the gates and the notes are in the
[demoscene-restoration](https://github.com/Jasper2-0/demoscene-restoration) monorepo
under `productions/wunderbar/`.

## It runs at your display's resolution

The original ran 800x600, and `?scale=1` is that frame exactly — the configuration
every gate verifies. The **default is a remaster**: the same show drawn at the
canvas's size in device pixels (4:3, up to 2880x2160). Geometry, shadows, particles
and filters gain real detail; the 800x600 artwork (frames, overlays, credits) is
upsampled, because there is nothing finer to draw it from. Mosaic keeps its blocks
at their original on-screen size. A gate proves the remaster changes nothing at
scale 1: the frame is byte-identical to the pre-remaster port.

Press `f` for fullscreen — on a laptop that is what actually buys the pixels.

## URL parameters

| parameter | effect |
|---|---|
| `?scale=1` | the original 800x600 frame, as verified |
| `?scale=<n>` | render at 800n x 600n (1 to 8) |
| `?inspect=1` | install the shared tooling adapter; always 800x600 |

## What is not claimed

- No reference capture of the show as released exists yet; the port is checked
  against the original's own frames under Wine, at 26 instants, not continuously.
- Particle magnets, collision and cull planes are implemented from the code but no
  effect creates one, so nothing exercises them.
- The music is decoded by your browser, and the spectrum that drives some effect
  parameters is computed from that decode. The original's own decoder produced
  slightly different samples: at the recorded instants the resulting level differs
  by up to about 1.5e-6, which no one can see but which the verification does not
  accept, so the gates run on the original's decoded track (not shipped, 12 MB).

## Original credits

Code by **bälle** & **blöckchen**, graphics by **mädchen**, music by **skrebbel**.
Bahnhof is the joke-production alter ego of the Dutch group Solar; Pouet and Demozoo
credit skrebbel alone for everything, which is not right. These names describe the
original production; this reconstruction does not claim its authors' endorsement.
The original executable, artwork, design, text and music remain the property of
Solar/Bahnhof and their credited authors.

## Licence

The reconstruction code (`js/`) is MIT (see `LICENSE`). That covers the code and
nothing else: the original artwork, music, shaders and data under `assets/` are not
ours to license.
MD

# ---- guard 4: boot and play what actually shipped ----------------------------------
echo "booting $OUT in headless Chrome ..."
node productions/wunderbar/work/verify/playback-smoke.mjs "$OUT"

echo "assembled $OUT ($(du -sh "$OUT" | cut -f1), $(find "$OUT" -type f | wc -l | tr -d ' ') files)"
# WHEN THIS TREE WAS BUILT, for publish-pages.sh's staleness guard (see build-wonder.sh:
# the dist's own mtimes cannot say it, rsync -a copies the source's).
touch "$(dirname "$OUT")/.$(basename "$OUT").stamp"
echo "publish: ./scripts/publish-pages.sh wunderbar <bahnhof_wunderbar checkout>"
