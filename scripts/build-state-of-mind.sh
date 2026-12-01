#!/usr/bin/env bash
# Assemble a deployable static site for the State of Mind restoration into
# dist/state-of-mind-webgl.
#
#   ./scripts/build-state-of-mind.sh
#
# Then serve it from anywhere:
#
#   (cd dist/state-of-mind-webgl && python3 -m http.server 8080)
#
# WHAT SHIPS. The CPU renderer: the show at 320x200, presented by an exact
# integer upscale to 1600x1200. A VIEWER GETS THE 60 Hz REMASTER with the mesh
# weld off; `?original` gives the 25 Hz show and `?weld=1` the original's weld.
# The oracle-verified configuration -- 99.993% identical pixels across 1097
# golden frames -- is `?original&weld=1`, and the shipped README says so in
# those words rather than implying the default is the verified one.
#
# WHAT DOES NOT. Everything under productions/state-of-mind/web-gpu/: the
# experimental WebGL renderer and CPU native-resolution rendering. The
# composite half of that work is verified and the drawing half is known wrong,
# so it is not in a release. Guard 2 below is what makes that true rather than
# intended -- and tools/verify-state-of-mind-dist.mjs checks it again on the
# assembled tree, because a guard on the source proves the source.
#
# NOTHING IS MINIFIED OR BUNDLED. The deployed code is the code under review,
# character for character — which is the whole point of a restoration whose
# claim is "this is what the executable does". A bundler would fork the two.
# ONE file differs from the working tree: js/assets.js, three lines, because
# the data sits beside the page in a deployment and one level up in the repo.
#
# FOUR THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. the runtime data the page fetches is present and staged,
#   2. the released source tree reaches no GPU code (work/verify/release-shape),
#   3. every gate for this production is green,
#   4. the assembled tree resolves, re-hashes clean and contains no GPU path.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/state-of-mind/web"
WORK="$PWD/productions/state-of-mind/work"
OUT="$PWD/dist/state-of-mind-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no state-of-mind web tree at $SRC" >&2; exit 1; }

# ---- guard 1: the runtime data ------------------------------------------
# The page fetches the original pack plus three source-derived tables. They are
# produced by work/unpack.mjs from the preserved archive and are not committed,
# so a clean checkout builds nothing until that has run.
for f in "$WORK/src/w32/mind.dat" "$WORK/unpacked/ffx.json" \
         "$WORK/unpacked/sprites.json" "$WORK/unpacked/lines.json"; do
  [ -f "$f" ] || { echo "error: missing $f — run: node productions/state-of-mind/work/unpack.mjs" >&2; exit 1; }
done
echo "runtime data present"

# ---- guard 2: the released source reaches no GPU code -------------------
# This is the guard the whole separation rests on. It walks every module under
# web/js/ for import specifiers rather than listing directories, because a file
# can be absent from web/js/gpu/ and still be pulled in by a specifier.
echo "checking the release tree is GPU-free ..."
node productions/state-of-mind/work/verify/release-shape.mjs

# ---- guard 3: the gates -------------------------------------------------
# This one gates because its claim is bit-exactness against an oracle and the
# gates are the only thing that says so. A build that ships an unverified engine
# misdescribes itself. (Wonder's build cited here as the counter-example now
# gates too, as of the launcher work — see scripts/build-wonder.sh guard 3.)
echo "running gates ..."
node tools/run-gates.mjs state-of-mind

# ---- assemble -----------------------------------------------------------
rm -rf "$OUT"
mkdir -p "$OUT/data"
# test/ is excluded even though web/ has none today, so a future test page
# cannot ship by accident. README.md likewise: the working-tree one would point
# at repo paths that do not exist in a published site.
rsync -a \
  --exclude '.DS_Store' \
  --exclude 'test/' \
  --exclude 'README.md' \
  "$SRC"/ "$OUT"/

cp "$WORK/src/w32/mind.dat" "$OUT/data/"
mkdir -p "$OUT/data/unpacked" "$OUT/data/src/w32"
mv "$OUT/data/mind.dat" "$OUT/data/src/w32/mind.dat"
cp "$WORK/unpacked/ffx.json" "$WORK/unpacked/sprites.json" \
   "$WORK/unpacked/lines.json" "$OUT/data/unpacked/"

# The one file that differs from the working tree, and the reason it does.
cat > "$OUT/js/assets.js" <<'JS'
// Where the runtime data lives, relative to the page. Written by
// scripts/build-state-of-mind.sh: in a deployment the data sits beside the
// page, and in the repo it is one level up under work/. This is the only
// module whose content differs between what is reviewed and what is
// deployed -- everything else is byte-identical.
export const DATA_BASE = './data/';
JS

touch "$OUT/.nojekyll"
printf '.DS_Store\n' > "$OUT/.gitignore"

# A favicon, so the only request the site cannot answer stops being a 404.
printf 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' \
  | base64 --decode > "$OUT/favicon.png"
cp "$OUT/favicon.png" "$OUT/favicon.ico"

# Per-production, matching every other build here: the licence covers the
# reconstruction source, not the original work.
cp "$SRC/LICENSE" "$OUT/LICENSE"

cat > "$OUT/README.md" <<'MD'
# state-of-mind (canvas port)

A from-scratch JavaScript reconstruction of *State of Mind* by **Bomb**, which
took 2nd place in the demo competition at The Party 1998. Code by Skal, music
by Senser, graphics by Made and Krafton.

Live: **jasper2-0.github.io/bomb_state-of-mind/**

Nothing is emulated. The original's software renderer is ported routine by
routine to JavaScript, and every asset is read out of the shipped `mind.dat` at
runtime by ported parsers — the pack in `data/` is the 1998 file, byte for byte.

    index.html          the launcher
    js/main.js          shell: clock, controls, presentation
    js/avsync.js        holds the picture back to meet the sound
    js/fidelity.js      the engine — the show's parts and their mixers
    js/raster3d.js      the polygon rasteriser
    js/world3ds.js      .3ds parsing, normals, the vertex weld
    js/scene3d.js       camera and world transforms
    js/caustics.js      plasma, caustics, the ray tunnel
    js/bilin.js         the bilinear displacement mapper
    js/mcube.js         marching-cubes blobs
    js/jpeg.js          a ported JPEG decoder, byte-exact with the original's
    js/dat.js           the pack format
    js/present.js       upload and integer upscale
    data/               mind.dat plus three source-derived tables

**controls** — `space` pause · `←`/`→` seek 5s · `f` fullscreen · `esc` stop

## URL parameters

| parameter | effect |
|---|---|
| *(none)* | the 60 Hz remaster, mesh weld off — see below |
| `?original` | the 25 Hz show, as it ran in 1998. `?quality=original` also works |
| `?weld=1` | restore the original's vertex weld |
| `?rate=30` `?rate=50` `?rate=60` | re-time the show to another rate |
| `?present=2d` | force the canvas-2d fallback (default: WebGL) |
| `?scale=1600` | backbuffer width; also `3200` and `4800`, each an exact multiple |
| `?avoffset=120` | if the music still sounds late, how late in ms. The port already corrects for the audio device's own latency; this trims what it cannot measure |
| `?debug` | time / frame / phase readout and a timing overlay |
| `?embedded` | hide the status line, for an iframe |
| `?t=10` | render one deterministic frame at that show time |

## How the original works

The demo is a DOS and Win32 executable rendering at **320x200 in 8-bit**,
presented on a 4:3 monitor — so its pixels are not square, and this port
reproduces that aspect rather than the raw buffer shape.

The show is a **table of 73 phases**. Each names a start time in milliseconds,
an optional `Init_` routine, and a `Loop_` routine run every frame; the timer
advances in fixed **40 ms steps**, so the show is a 25 Hz film rather than
anything frame-rate dependent. Transitions between phases are themselves
phases — the dissolves are `Init_Dissolve` plus `Do_Dissolve_X`/`_Y`, and the
fades and blurs likewise.

Compositing happens in a **packed 777 colour space**: three 7-bit channels held
in one 32-bit word at bits 16-22, 8-14 and 0-6, with the gaps between them
absorbing carries so that a saturating add can be done on all three channels at
once. Everything is table-driven; the framebuffers are 16-bit 565 and the
mixers are lookup tables built at load.

Geometry comes from `.3ds` files in the pack, lit per-vertex and rasterised
with a texture cache. Assets — the meshes, the JPEG textures, the vista tables
and the soundtrack — are all inside `mind.dat`.

Skal later released the source (v1.3), which is what made this port checkable
against something better than screenshots.

## Port notes

**A native oracle, not eyeballing.** The v1.3 source is built as a native
binary that dumps its own framebuffer, and the port is compared against 1097
of its frames spanning the whole 219-second show. **At `?original&weld=1` —
25 Hz with the original's vertex weld — 99.993% of pixels are identical on
average and 99.784% at the worst frame.** That configuration is the one the
oracle describes; the two defaults below deliberately differ from it.

**The 60 Hz remaster is the default, and it is authored.** 25 Hz does not
divide a 60 Hz display evenly (60/25 = 2.4), so the original judders by
construction on modern hardware. The remaster re-times the show and corrects
the nine effects that count frames rather than time, so they keep their
authored speed. No oracle can verify a frame that never existed, so those
corrections are held to *properties* instead of pixels — that each is exactly
the identity at 25 Hz, that no effect changes speed, that nothing decays at a
different rate. `?original` gives the 25 Hz show.

**The vertex weld is off by default, and that is a deviation.** The original
welds nearby mesh vertices together, and its threshold test compares a squared
distance against a linear bound — so the weld radius is far larger than
intended. It deletes 552 of the city's 1974 polygons and empties ten objects
outright. It is a bug, the 1998 executable had it, and `?weld=1` reproduces it.
Turning it off keeps the geometry at the cost of no longer matching the oracle;
measured against a video capture of the original the difference is small and
goes both ways.

**Arithmetic is ported, not approximated.** The original is x87 code compiled
with fast-math, so the C is not the specification — several routines are ported
from the assembly the shipped build actually ran. The JPEG decoder is held
byte-exact against the original's own output rather than swapped for the
browser's.

**The music is the clock.** The soundtrack is the mp3 carried inside
`mind.dat`, and the renderer follows the audio clock rather than counting
frames, so drift shows up as a picture that lags the music instead of
accumulating silently.

## Credits

Original: **Bomb** — code Skal, music Senser, graphics Made and Krafton, 1998.

`LICENSE` covers the reconstruction source in `js/` only. The original
executable, artwork and music remain the property of their authors.
MD

# ---- guard 4: verify what actually shipped ------------------------------
echo "verifying the assembled tree ..."
node tools/verify-state-of-mind-dist.mjs "$OUT"

echo
echo "built $OUT"
du -sh "$OUT"
echo "files: $(find "$OUT" -type f | wc -l | tr -d ' ')"
ls -1 "$OUT"
echo
echo "largest:"
find "$OUT" -type f -exec du -h {} + | sort -rh | head -5
echo
echo "serve:  (cd $OUT && python3 -m http.server 8080)"
