#!/bin/sh
# dump-section03-mesh.sh — deterministic FUN_0040cc9c runtime input dump.
#
# PURPOSE / INVOCATION
#   dump-section03-mesh.sh <outdir> [stepMs] [frames] [cpus]
# MODE        EXTRACT — runs the pinned unpacked production with the injected
#             WINMM instrument and writes the immutable Section 03 constructor
#             arrays plus stable returned-object facts.
# OBSERVABLE  allocator returns whose native callers are exactly 0x0040ccba,
#             0x0040ccc8, 0x0040cda4, 0x0040cdb4, and 0x0040cdcb. The dump is
#             taken at the first presentation after all five were observed.
# UNITS       little-endian IEEE-754 float32 points, little-endian uint32 edge
#             indices, and nine little-endian uint32 layout facts.
# LIMITATIONS actual call `(26,5,800.0f)` only. This is not a general
#             constructor oracle.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-section03-mesh.sh <outdir> [stepMs] [frames] [cpus]}
STEP_MS=${2:-400}
FRAMES=${3:-150}
CPUS=${4:-2}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "section03-mesh: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "section03-mesh: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "section03-mesh: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "section03-mesh: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in section03-mesh-points.f32 section03-mesh-edges.u32 \
            section03-mesh-layout.u32 run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "section03-mesh: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "section03-mesh: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_SECTION03_MESH=1 -e ZILOG_DUMP=/out \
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
    while [ "$i" -lt 240 ] && [ ! -s /out/section03-mesh-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-section03-mesh-caught.txt MARK-section03-mesh-dumped.txt \
             MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "section03-mesh: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "section03-mesh: injected runtime aborted" >&2; exit 1; }
[ -f "$OUT/MARK-section03-mesh-caught.txt" ] || {
  echo "section03-mesh: constructor allocations were not all observed" >&2; exit 1; }
[ -f "$OUT/MARK-section03-mesh-dumped.txt" ] || {
  echo "section03-mesh: constructor arrays were not dumped" >&2; exit 1; }
[ "$(wc -c < "$OUT/section03-mesh-points.f32" | tr -d ' ')" -eq 1560 ] || {
  echo "section03-mesh: points dump has the wrong size" >&2; exit 1; }
[ "$(wc -c < "$OUT/section03-mesh-edges.u32" | tr -d ' ')" -eq 1040 ] || {
  echo "section03-mesh: edges dump has the wrong size" >&2; exit 1; }
[ "$(wc -c < "$OUT/section03-mesh-layout.u32" | tr -d ' ')" -eq 36 ] || {
  echo "section03-mesh: layout dump has the wrong size" >&2; exit 1; }

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-section03-mesh.sh",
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
  "pointsSha256": "$(shasum -a 256 "$OUT/section03-mesh-points.f32" | cut -d' ' -f1)",
  "edgesSha256": "$(shasum -a 256 "$OUT/section03-mesh-edges.u32" | cut -d' ' -f1)",
  "layoutSha256": "$(shasum -a 256 "$OUT/section03-mesh-layout.u32" | cut -d' ' -f1)"
}
JSON

echo "section03-mesh: dumped 130 points and 130 edges to $OUT"
