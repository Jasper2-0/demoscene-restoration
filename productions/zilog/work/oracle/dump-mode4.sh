#!/bin/sh
# dump-mode4.sh — deterministic FUN_0040b44b mode-4 runtime argument dump.
#
# PURPOSE / INVOCATION
#   dump-mode4.sh <outdir> [stepMs] [frames] [waitSeconds] [cpus]
# MODE        EXTRACT — runs the pinned unpacked production with the injected
#             WINMM instrument, whose ZILOG_DUMP_MODE4 hook rewrites the rel32
#             of the four internal calls inside the mode-4 dispatcher body, and
#             writes the first mode-4 frame's mesh arrays and rasterizer calls.
# OBSERVABLE  which of FUN_0040d86f / FUN_0040dfa4 / FUN_0040d5dc the submode at
#             state+0x20 actually selects at the image's only mode-4 call site
#             (section 11, 0x00404760), together with the exact per-element
#             argument bytes and the mesh state either side of FUN_0040b364.
# UNITS       little-endian IEEE-754 float32 for projected xy and texture uv,
#             little-endian int32 for face indices, signed face areas and depth
#             keys, and 60-byte call records (calleeVA, arg2Stable, arg3, then
#             48 bytes = three 20-byte vertex records minus the callee-written
#             +0x10 outcode of each).
# LIMITATIONS one frame of one call site. It proves what section 11 does; it
#             does not prove what any other submode value would do, and it does
#             not open the rasterizers themselves. No heap address is written to
#             any output — arg2 appears only as "same pointer as the first call".
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-mode4.sh <outdir> [stepMs] [frames] [waitSeconds] [cpus]}
STEP_MS=${2:-400}
FRAMES=${3:-900}
WAIT_S=${4:-900}
CPUS=${5:-2}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "mode4: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "mode4: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "mode4: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "mode4: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in mode4-layout.u32 mode4-calls.bin mode4-projxy.f32 mode4-uv.f32 \
            mode4-faces.u32 mode4-areas.i32 mode4-visible.u32 mode4-keys.i32 \
            run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "mode4: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "mode4: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_MODE4=1 -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 \
  -e ZILOG_FROM_MS=4294967294 -e ZILOG_TO_MS=4294967295 \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_BARRIER_MS=120000 \
  -e ZM4_WAIT="$WAIT_S" \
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
    while [ "$i" -lt "$ZM4_WAIT" ] && [ ! -s /out/mode4-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-mode4-patched.txt MARK-mode4-patch-failed.txt \
             MARK-mode4-caught.txt MARK-mode4-dumped.txt \
             MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-mode4-patch-failed.txt" ] || {
  echo "mode4: a call site did not hold the expected E8 displacement" >&2; exit 1; }
[ -f "$OUT/MARK-mode4-patched.txt" ] || {
  echo "mode4: the call sites were never patched" >&2; exit 1; }
[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "mode4: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "mode4: injected runtime aborted" >&2; exit 1; }
[ -f "$OUT/MARK-mode4-caught.txt" ] || {
  echo "mode4: the dispatcher never reached mode 4" >&2; exit 1; }
[ -f "$OUT/MARK-mode4-dumped.txt" ] || {
  echo "mode4: mode 4 was entered but never dumped" >&2; exit 1; }
[ "$(wc -c < "$OUT/mode4-layout.u32" | tr -d ' ')" -eq 40 ] || {
  echo "mode4: layout dump has the wrong size" >&2; exit 1; }

sha() { shasum -a 256 "$1" | cut -d' ' -f1; }
cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-mode4.sh",
  "exe": "productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe",
  "exeSha256": "$(sha "$UNPACKED/zilog_win32.unpacked.exe")",
  "data": "productions/zilog/work/src/win32/data.dat",
  "dataSha256": "$(sha "$DEMO/data.dat")",
  "stubSource": "productions/zilog/work/oracle/winmmstub/winmmstub.c",
  "stubSourceSha256": "$(sha "$STUB/winmmstub.c")",
  "stubDllSha256": "$(sha "$BUILD/winmm.dll")",
  "wineImage": "$IMAGE_ID",
  "stepMs": $STEP_MS,
  "framesRequested": $FRAMES,
  "cpus": "$CPUS",
  "layoutSha256": "$(sha "$OUT/mode4-layout.u32")",
  "callsSha256": "$(sha "$OUT/mode4-calls.bin")",
  "projxySha256": "$(sha "$OUT/mode4-projxy.f32")",
  "uvSha256": "$(sha "$OUT/mode4-uv.f32")",
  "facesSha256": "$(sha "$OUT/mode4-faces.u32")",
  "areasSha256": "$(sha "$OUT/mode4-areas.i32")",
  "visibleSha256": "$(sha "$OUT/mode4-visible.u32")",
  "keysSha256": "$(sha "$OUT/mode4-keys.i32")"
}
JSON

echo "mode4: dumped $(wc -c < "$OUT/mode4-calls.bin" | tr -d ' ') bytes of call records to $OUT"
