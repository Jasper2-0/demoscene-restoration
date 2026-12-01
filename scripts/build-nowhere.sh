#!/usr/bin/env bash
# Assemble a deployable static site for the Nowhere restoration into
# dist/nowhere-webgl.
#
#   ./scripts/build-nowhere.sh
#
# Then serve it from anywhere:
#
#   (cd dist/nowhere-webgl && python3 -m http.server 8080)
#
# WHAT SHIPS. The whole restoration: the D3D7-over-WebGL2 shim, the Zeus
# engine, fourteen ported effect plugins, the extracted nowhere.stv pack and the
# soundtrack. A VIEWER GETS THE NATIVE-RESOLUTION PRESENT (`?remaster`, on by
# default here); `?original` gives the 640x480 the gates bless. The verified
# configuration is the 640x480 one, and the shipped README says so in those
# words rather than implying the default is the verified one.
#
# THIS SCRIPT EXISTS FOR ONE REASON THE OTHERS DO NOT HAVE: SYMLINKS.
# productions/nowhere/web/assets/ is not a directory of files. It is
#
#   stv       -> ../../work/unpacked/stv                    (3.0 MB, the pack)
#   sound.vic -> ../../../../originals/threestate/...       (3.3 MB, the mp3)
#
# both of them gitignored and both reaching outside web/. The source tree is
# therefore not a site at all, and cannot be published directly the way
# lost-vegas and cookie-thing are. `rsync -aL` below dereferences them, and
# tools/verify-nowhere-dist.mjs fails on any link that survives. Without that,
# publish-pages.sh would rsync two dangling links into a git repo and the
# published page would 404 on every asset -- which is precisely the bug
# tools/smoke-prod.mjs was written for (d468e2d: sound.vic 404'd, the show
# clock IS the mp3 position, and the page served black).
#
# NOTHING IS MINIFIED OR BUNDLED. The deployed code is the code under review,
# character for character — which is the whole point of a restoration whose
# claim is "this is what the executable does". A bundler would fork the two.
#
# AND HERE, NOT ONE LINE IS REWRITTEN EITHER. state-of-mind's build regenerates
# js/assets.js because its data sits outside web/. nowhere has no such
# indirection: `PACK = 'assets/stv'` and `fetch('assets/sound.vic')` in
# js/main.js are already page-relative and already correct in a dist rooted at
# index.html. So every .js here is byte-identical to the file under review, and
# guard 4 asserts that by hash rather than leaving it as a sentence.
#
# FOUR THINGS ARE CHECKED, AND ANY OF THEM STOPS THE BUILD:
#   1. the runtime data the page fetches is present and reachable,
#   2. the vendored shared runtime has not drifted from shared/,
#   3. every gate for this production is green,
#   4. the assembled tree resolves, carries no symlink and re-hashes clean.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="$PWD/productions/nowhere/web"
WORK="$PWD/productions/nowhere/work"
OUT="$PWD/dist/nowhere-webgl"
[ -f "$SRC/index.html" ] || { echo "error: no nowhere web tree at $SRC" >&2; exit 1; }

# ---- guard 1: the runtime data ------------------------------------------
# Both are gitignored, so a clean checkout builds nothing until they are
# rehydrated. -e follows the symlink, which is exactly the question being asked:
# not "is there a link" but "does the link reach a file".
[ -e "$SRC/assets/stv/script.txt" ] || {
  echo "error: $SRC/assets/stv is missing or dangling" >&2
  echo "  run: node tools/fetch/originals.mjs nowhere" >&2
  echo "  then: node productions/nowhere/work/unpack-stv.mjs" >&2
  echo "  then: ln -s ../../work/unpacked/stv $SRC/assets/stv" >&2
  exit 1
}
[ -e "$SRC/assets/sound.vic" ] || {
  echo "error: $SRC/assets/sound.vic is missing or dangling" >&2
  echo "  the soundtrack is NOT inside nowhere.stv; it is a separate file in the release zip" >&2
  echo "  run: node tools/fetch/originals.mjs nowhere" >&2
  echo "  then: ln -s ../../../../originals/threestate/3s-nowhere/sound.vic $SRC/assets/sound.vic" >&2
  exit 1
}
echo "runtime data present"

# ---- guard 2: the vendored shared runtime has not drifted ---------------
# nowhere's analogue of state-of-mind's release-shape check. web/js/shared/
# holds CHECKED VENDORED copies of shared/threestate/js/minid3d7.js and
# shared/present/js/backbuffer.js -- shipped sites stay self-contained, so
# shared code travels by copy rather than by import. Publishing a drifted copy
# would publish code that is not the code under review.
echo "checking the vendored shared runtime ..."
node tools/sync-shared-runtime.mjs --check

# ---- guard 3: every gate is green ---------------------------------------
# state-of-mind's build gates on this, and so, since the launcher work, does
# wonder's. This one must too:
# nowhere's claim is a scored corpus (baseline_golden.json, medianR 0.9402 over
# 225 samples), and verdict/disagree re-score against it on every run, so a
# regression is visible here and nowhere else in the build.
echo "running the gates ..."
node tools/run-gates.mjs nowhere

# ---- assemble ------------------------------------------------------------
rm -rf "$OUT"
mkdir -p "$OUT"

# -L is the whole trick; see the header. --exclude '.DS_Store' is not
# decorative: work/unpacked/stv/.DS_Store exists and -L would follow it in.
rsync -aL --exclude '.DS_Store' --exclude 'test/' --exclude 'README.md' "$SRC"/ "$OUT"/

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
# nowhere (WebGL port)

A from-scratch JavaScript reconstruction of *nowhere* by **threestate**, which
took 2nd place in the demo competition at Takeover 2000. Conceived and realized
by sarix and stevie; music by vic; backing code by sagacity; with an extreme
coding session from kalms.

Live: **jasper2-0.github.io/threestate_nowhere/**

Nothing is emulated. The original's Direct3D 7 calls are served by a small
immediate-mode shim over WebGL2, the engine and all fourteen effect plugins are
ported routine by routine to JavaScript, and every asset is read out of the
shipped `nowhere.stv` pack by ported parsers — the files in `assets/stv/` are
the 2000 originals, byte for byte.

    index.html            the launcher
    js/main.js            shell: clock, controls, presentation
    js/kernel.js          cAxDemo — the two clocks, the event ladder, the draw loop
    js/script.js          the demoscript compiler
    js/scene.js           the Zeus scene graph, camera and projection
    js/zeu.js             .zeu scene parsing
    js/spline.js          the TCB animation splines
    js/materials.js       textures, PCX decoding, material buckets
    js/mctables.js        marching-cubes tables
    js/present.js         the ?remaster backbuffer pick
    js/effects/           the fourteen ported plugins
    js/shared/minid3d7.js the Direct3D 7 shim
    assets/stv/           the extracted pack
    assets/sound.vic      the soundtrack (an mp3 the release misnamed)

**controls** — `space` pause · `←`/`→` seek 5s · `f` fullscreen · `esc` stop

## URL parameters

| parameter | effect |
|---|---|
| *(none)* | native resolution, locked to 4:3 — see below |
| `?original` | the verified artifact: 640x480, the configuration the gates bless |
| `?remaster=1920` | pin the backbuffer width instead of picking one |
| `?mute=1` | build without audio; the wall clock then drives the show |
| `?embedded` | hide the status line and key legend, for an iframe |
| `?t=10` | seek the show clock to that time, then run |
| `?inspect=1` | hand every frame to the verification tooling |

An iframe needs `allow="autoplay; fullscreen"` — the launcher still asks for a
click, because the show clock is the soundtrack and a browser that blocks
autoplay would otherwise leave it pinned at zero.

## How the original works

`demo.exe` is only a launcher. The demo is a **plugin architecture**:
`Axiom.dll` is the framework (`cAxDemo`, the `cAxScript` timeline, `cFileSys`),
`Zeus.dll` is the 3D engine, and fourteen `.srx` files are effect DLLs, each
exporting `GetName` and `GetEffectInterface`. Every plugin describes its own
parameters at runtime through a name-to-member registry — with Dutch help text.

The timeline is a **text file inside the pack**, `script.txt`, headed *"Demoscript
system by sarix3state"*. Every line is a millisecond timestamp, a target, a
parameter and a value; the ladder is applied in order and the demo exits on
`system core exit` at 206400 ms.

**There are two clocks, and conflating them is the bug this port had to avoid.**
The SHOW clock is the mp3 position — literally `FSOUND_Stream_GetTime`, ported
as `audio.currentTime` — and it drives the event ladder. Each EFFECT's phase
runs on the WALL clock at a fixed speed of 30. An effect only accrues phase
while it is running, which is why seeking rewinds and replays rather than
jumping.

Geometry is `.zeu`: chunked scenes of primitive meshes with 23-byte vertices
and TCB splines, deformed at runtime by the plugins rather than baked.

## Port notes

**The claim is a scored corpus, not bit-exactness.** There is no oracle here —
no source was released and the binary is Direct3D — so the port is measured
against a video capture of the original, aligned to the audio with a measured
piecewise fit. **Across 225 samples spanning 33 parts the median correlation is
r = 0.9402**, with a measured noise floor of 0.005. Ten of those 33 parts are
at their measurable ceiling. This is a weaker kind of claim than a byte
comparison and it is stated as such.

**Native resolution is the default, and it is not the verified configuration.**
`?remaster` renders into the largest budgeted 4:3 box the display can show
instead of the original's 640x480. The gates bless the 640x480 path, and
`?original` is the way back to it. Two gates hold the flag honest: one asserts
that at scale 1 it is the artifact *bit for bit*, the other measures what it
actually changes.

**And what it changes is 32.4% of the frame — measured, not estimated.** Ten of
the twelve scenes blit a full-frame 640x480 photograph at layer 0, point
filtered, and all 25 sprite frames are drawn at 1:1. Those pixels cannot gain
anything and deliberately do not try. The 3D — the wireframe cube, the fire
cubes, the credits rings, the sphere, the kaleidoscope — gets the whole
benefit. The demo will still look like a 640x480 bitmap show with 3D drawn over
it, because that is what it is.

**Point filtering is kept, on purpose.** Magnifying the backdrops with POINT is
arithmetically what `image-rendering: pixelated` already did; switching to
LINEAR would have been an authored change, and it would have invalidated the
premise of the capture alignment the whole corpus rests on.

**Lines are drawn as quads above scale 1.** WebGL rasterises lines exactly one
device pixel wide, so at native resolution the wireframes would thin to
invisibility. The shim expands them — and that expansion is gated off at scale
1, so the verified path never sees it.

## Credits

Original: **threestate** — sarix and stevie, music vic, backing code sagacity,
with kalms, 2000.

`LICENSE` covers the reconstruction source in `js/` only. The original
executable, artwork and music remain the property of their authors.
MD

# ---- guard 4: verify what actually shipped ------------------------------
echo "verifying the assembled tree ..."
node tools/verify-nowhere-dist.mjs "$OUT"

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
