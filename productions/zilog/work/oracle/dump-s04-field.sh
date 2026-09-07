#!/bin/sh
# dump-s04-field.sh — Section 04 field-stage runtime state dump.
#
# PURPOSE / INVOCATION
#   dump-s04-field.sh <outdir> [stepMs] [frames] [cpus] [tMinRows]
# MODE        EXTRACT — runs the pinned unpacked production under the injected
#             WINMM instrument and writes the state that Section 04's first
#             three routines produce, on the first presented frame of orders
#             20..22 whose section-local clock T has reached tMinRows (default:
#             no clock gate, i.e. the first frame of the order window).
# OBSERVABLE  the 0x31f8 warp grid written by FUN_00415f2d, the 0x40000 texture
#             page at scratch+0x40000 written by FUN_004116b0, the 0x20000 word
#             table FUN_00404e00 filled for it, and the section-local clock T.
# UNITS       grid components are 8.16 fixed point in TEXELS of a 256x256 page
#             (component 3 is a light byte and this section writes it zero);
#             the texture is little-endian 0x00RRGGBB; the word table is
#             little-endian uint16; T is ROWS, section-local, as a double, and
#             is recorded in raw IEEE-754 bits as well as decimal.
# PAIRING AND COVERAGE  the three buffers are dumped in ONE frame or not at all,
#             so the grid and the texture always belong to the same T. The two
#             allocations are caught by size (0x31f8 and 0x20000 each occur once
#             in the image); the texture needs no hook because the scratch base
#             is the global at 0x0041f1a4.
# VALIDATION  refuses to overwrite an existing output; requires
#             MARK-s04-table-caught.txt and MARK-s04-field-dumped.txt; asserts
#             every dump's exact byte count, that the recorded order really is
#             inside 20..22, and — when tMinRows was asked for — that the
#             recorded T really did reach it. A run that reached the mixer
#             barrier or aborted fails rather than producing a short file.
# FALSE FINDING PREVENTED  a texture dumped from a frame of a different section.
#             The section-04 texture page is reused by other sections, so a
#             time-windowed dump would silently hand back somebody else's
#             256 KB; the in-stub gate is the tracker ORDER, and the recorded
#             order is re-checked here. Order 19 is excluded because the root
#             presents before it tests the order, so the first order-19 frame
#             is still section 03 -- the first run of this probe returned
#             max_t2.gfx byte-for-byte as the "texture page" for exactly that
#             reason.
# LIMITATIONS one frame, one instant. This is not a per-frame trace and says
#             nothing about how the grid evolves. It does not dump
#             FUN_004120bc's output — the framebuffer already has its own dump.
#             tMinRows selects an instant, it does not command one: the reachable
#             T values are whatever the virtual clock lands on at stepMs, so the
#             recorded T is the first one at or past the request and run.json
#             carries both numbers. The default (no gate) reproduces every
#             recording taken before this argument existed.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-s04-field.sh <outdir> [stepMs] [frames] [cpus] [tMinRows]}
STEP_MS=${2:-700}
FRAMES=${3:-120}
CPUS=${4:-4}
# Empty means "no clock gate" — the stub applies the gate only when the variable
# is PRESENT, so T = 0 stays a legal request instead of colliding with unset.
T_MIN=${5:-}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "s04-field: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "s04-field: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "s04-field: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "s04-field: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in s04-field-grid.i32 s04-field-warp.u16 s04-field-texture.bgra \
            s04-field-clock.txt run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "s04-field: refusing stale/non-empty output $OUT/$name" >&2
    exit 1
  }
done
BUILD=$(mktemp -d)
trap 'rm -rf "$BUILD"' EXIT

docker build --platform linux/amd64 -q -f "$STUB/Dockerfile.mingw" \
  -t zilog-mingw "$STUB" >/dev/null
docker run --rm --platform linux/amd64 \
  -v "$STUB:/src:ro" -v "$BUILD:/out" zilog-mingw sh -eu -c '
    i686-w64-mingw32-gcc -O2 -Wall -shared -static-libgcc \
      -Wl,--kill-at -Wl,--enable-stdcall-fixup \
      -o /out/winmm.dll /src/winmmstub.c -lkernel32
  '
[ -s "$BUILD/winmm.dll" ] || { echo "s04-field: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_S04_FIELD=1 -e ZILOG_S04_T_MIN="$T_MIN" -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 \
  -e ZILOG_FROM_MS=4294967294 -e ZILOG_TO_MS=4294967295 \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_BARRIER_MS=120000 \
  -v "$DEMO:/demo:ro" -v "$UNPACKED:/unpacked:ro" \
  -v "$BUILD:/stub:ro" -v "$OUT:/out" \
  haujobb-winebox:latest sh -eu -c '
    printf "pcm.!default { type null }\nctl.!default { type null }\n" > /etc/asound.conf
    rm -rf /tmp/z; cp -r /demo /tmp/z; chmod -R u+w /tmp/z
    cp /unpacked/zilog_win32.unpacked.exe /tmp/z/zilog.exe
    cp /stub/winmm.dll /tmp/z/winmm.dll
    export WINEPREFIX=/wine WINEDEBUG=-all WINEDLLOVERRIDES="winmm=n"
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/z; wine zilog.exe >/dev/null 2>&1 & WP=$!
    i=0
    # 600, not 300: a tMinRows request waits out every frame before the chosen
    # instant, and the mixer barrier makes each one cost real seconds. A budget
    # sized for the FIRST order-20 frame reports a late instant as "section 04
    # was never reached", which is a lie about the executable.
    while [ "$i" -lt 600 ] && [ ! -s /out/s04-field-clock.txt ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-s04-table-caught.txt MARK-s04-field-dumped.txt \
             MARK-grid-caught.txt MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "s04-field: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "s04-field: injected runtime aborted" >&2; exit 1; }
[ -f "$OUT/MARK-s04-table-caught.txt" ] || {
  echo "s04-field: the 0x20000 word-table allocation was never seen" >&2; exit 1; }
[ -f "$OUT/MARK-s04-field-dumped.txt" ] || {
  echo "s04-field: section 04 was never reached, or a write failed" >&2; exit 1; }
for pair in s04-field-grid.i32:12792 s04-field-warp.u16:131072 \
            s04-field-texture.bgra:262144; do
  name=${pair%:*}; want=${pair#*:}
  got=$(wc -c < "$OUT/$name" | tr -d ' ')
  [ "$got" -eq "$want" ] || {
    echo "s04-field: $name is $got bytes, expected $want" >&2; exit 1; }
done
ORDER=$(awk 'NR==2 {print $2}' "$OUT/s04-field-clock.txt")
# 20, not 19: the root presents BEFORE it tests the order, so the frame on
# which the order first reads 19 still shows section 03. See the stub.
[ "$ORDER" -ge 20 ] && [ "$ORDER" -le 22 ] || {
  echo "s04-field: dumped at order $ORDER, which is not section 04" >&2; exit 1; }
T_GOT=$(awk 'NR==2 {print $7}' "$OUT/s04-field-clock.txt")
if [ -n "$T_MIN" ]; then
  # The gate lives in the stub; this re-checks its effect from the artifact, so
  # a stub built without the gate cannot hand back the default instant while the
  # run.json claims a chosen one.
  awk -v got="$T_GOT" -v want="$T_MIN" 'BEGIN { exit !(got + 0 >= want + 0) }' || {
    echo "s04-field: asked for T >= $T_MIN, dumped T = $T_GOT" >&2; exit 1; }
fi

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-s04-field.sh",
  "exe": "productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe",
  "exeSha256": "$(shasum -a 256 "$UNPACKED/zilog_win32.unpacked.exe" | cut -d' ' -f1)",
  "data": "productions/zilog/work/src/win32/data.dat",
  "dataSha256": "$(shasum -a 256 "$DEMO/data.dat" | cut -d' ' -f1)",
  "stubSource": "productions/zilog/work/oracle/winmmstub/winmmstub.c",
  "stubSourceSha256": "$(shasum -a 256 "$STUB/winmmstub.c" | cut -d' ' -f1)",
  "stubDllSha256": "$(shasum -a 256 "$BUILD/winmm.dll" | cut -d' ' -f1)",
  "wineImage": "$IMAGE_ID",
  "stepMs": $STEP_MS,
  "framesRequested": $FRAMES,
  "cpus": "$CPUS",
  "tMinRequested": ${T_MIN:-null},
  "order": $ORDER,
  "T": $T_GOT,
  "gridSha256": "$(shasum -a 256 "$OUT/s04-field-grid.i32" | cut -d' ' -f1)",
  "warpSha256": "$(shasum -a 256 "$OUT/s04-field-warp.u16" | cut -d' ' -f1)",
  "textureSha256": "$(shasum -a 256 "$OUT/s04-field-texture.bgra" | cut -d' ' -f1)",
  "clockSha256": "$(shasum -a 256 "$OUT/s04-field-clock.txt" | cut -d' ' -f1)"
}
JSON

echo "s04-field: dumped grid, texture, word table and T=$T_GOT at order $ORDER to $OUT"
