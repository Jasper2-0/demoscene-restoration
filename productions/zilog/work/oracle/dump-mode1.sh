#!/bin/sh
# dump-mode1.sh — deterministic micro-oracle for the mesh dispatcher's mode-1 body.
#
# PURPOSE / INVOCATION
#   dump-mode1.sh <outdir> [stepMs] [frames] [cpus] [waitS]
# MODE        EXTRACT — runs the pinned unpacked production with the injected
#             WINMM instrument and writes, for ONE frame of section 05, the mesh
#             arrays body 0x0040bbd9 reads and every vertex record it produced.
# OBSERVABLE  the argument of each CALL 0x0040d5dc issued from 0x0040bcc6, and
#             the six mesh/descriptor arrays live at the moment the dispatch call
#             at 0x00402ccb returns. Both CALL sites are patched by rel32 and the
#             patch refuses unless the displacement already resolves to
#             FUN_0040b44b and FUN_0040d5dc respectively.
# UNITS       little-endian IEEE-754 float32 throughout except *.u32, which are
#             little-endian uint32. Record fields 0/1 are SCREEN PIXELS as f32;
#             fields 2/3 are (normal component + 1.0) * 127.0, i.e. [0,254], a
#             256x256 texture coordinate and not a pixel.
# PAIRING AND COVERAGE  inputs and outputs are dumped from the SAME frame: the
#             records are captured during the dispatch call and the arrays right
#             after it returns, so mode1-records.f32 must be reproducible from
#             mode1-projected.f32, mode1-normals-rot.f32, mode1-faces.u32 and
#             mode1-visible.u32 bit-exactly. A dump of one side proves nothing.
# VALIDATION  the run FAILS, rather than writing a partial oracle, when the
#             mixer barrier times out, when the injected runtime aborts, when
#             either CALL patch did not install (MARK-mode1-patched.txt absent),
#             when the body was never entered (MARK-mode1-caught.txt absent),
#             when the record buffer overflowed, or when any array length
#             disagrees with the layout header it was written beside.
# FALSE FINDING PREVENTED  a records dump with no inputs. Recording only the
#             produced tuples would confirm the record LAYOUT while leaving the
#             (n + 1.0) * 127.0 formula, the f32 rounding boundary and the
#             i0,i2,i1 fill order entirely unmeasured — exactly the three facts
#             a port gets wrong without any visible symptom.
# LIMITATIONS one frame of section 05 and one mesh (q1_.mob) only. It says
#             nothing about the rasteriser it feeds, nothing about modes other
#             than 1, and nothing about submodes other than the 0 this frame
#             happened to carry — the layout header records which submode that
#             was rather than assuming it.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-mode1.sh <outdir> [stepMs] [frames] [cpus] [waitS]}
STEP_MS=${2:-400}
FRAMES=${3:-900}
CPUS=${4:-4}
WAIT_S=${5:-600}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "mode1: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "mode1: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "mode1: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "mode1: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in mode1-layout.u32 mode1-records.f32 mode1-projected.f32 \
            mode1-normals-rot.f32 mode1-normals-obj.f32 mode1-faces.u32 \
            mode1-visible.u32 run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "mode1: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "mode1: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_MODE1=1 -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 \
  -e ZILOG_FROM_MS=4294967294 -e ZILOG_TO_MS=4294967295 \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_BARRIER_MS=120000 \
  -e ZM1_WAIT="$WAIT_S" \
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
    while [ "$i" -lt "$ZM1_WAIT" ] && [ ! -s /out/mode1-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-mode1-patched.txt MARK-mode1-caught.txt MARK-mode1-dumped.txt \
             MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "mode1: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "mode1: injected runtime aborted" >&2; exit 1; }
[ -f "$OUT/MARK-mode1-patched.txt" ] || {
  echo "mode1: one or both CALL sites did not patch" >&2; exit 1; }
[ -f "$OUT/MARK-mode1-caught.txt" ] || {
  echo "mode1: the mode-1 dispatch was never reached" >&2; exit 1; }
[ -f "$OUT/MARK-mode1-dumped.txt" ] || {
  echo "mode1: the dispatch was reached but nothing was dumped" >&2; exit 1; }
[ "$(wc -c < "$OUT/mode1-layout.u32" | tr -d ' ')" -eq 56 ] || {
  echo "mode1: layout header has the wrong size" >&2; exit 1; }

read_u32() { od -An -tu4 -j "$(($1 * 4))" -N4 "$OUT/mode1-layout.u32" | tr -d ' '; }
VERTS=$(read_u32 0); FACES=$(read_u32 1); VIS=$(read_u32 2); TRIS=$(read_u32 3)
MODE=$(read_u32 4); SUBMODE=$(read_u32 5); OVERFLOW=$(read_u32 13)
size_of() { wc -c < "$OUT/$1" | tr -d ' '; }
[ "$OVERFLOW" -eq 0 ] || { echo "mode1: the record buffer overflowed" >&2; exit 1; }
[ "$MODE" -eq 1 ] || { echo "mode1: the captured dispatch was mode $MODE" >&2; exit 1; }
[ "$(size_of mode1-projected.f32)"   -eq $((VERTS * 8))  ] || {
  echo "mode1: projected points length disagrees with the vertex count" >&2; exit 1; }
[ "$(size_of mode1-normals-rot.f32)" -eq $((VERTS * 12)) ] || {
  echo "mode1: rotated normals length disagrees with the vertex count" >&2; exit 1; }
[ "$(size_of mode1-normals-obj.f32)" -eq $((VERTS * 12)) ] || {
  echo "mode1: object normals length disagrees with the vertex count" >&2; exit 1; }
[ "$(size_of mode1-faces.u32)"       -eq $((FACES * 12)) ] || {
  echo "mode1: face table length disagrees with the face count" >&2; exit 1; }
[ "$(size_of mode1-visible.u32)"     -eq $((VIS * 4))    ] || {
  echo "mode1: visible list length disagrees with the visible count" >&2; exit 1; }
[ "$(size_of mode1-records.f32)"     -eq $((TRIS * 48))  ] || {
  echo "mode1: record dump length disagrees with the call count" >&2; exit 1; }

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-mode1.sh",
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
  "patchedCallSites": ["0x00402ccb -> FUN_0040b44b", "0x0040bcc6 -> FUN_0040d5dc"],
  "vertexCount": $VERTS,
  "faceCount": $FACES,
  "visibleCount": $VIS,
  "rasterCalls": $TRIS,
  "mode": $MODE,
  "submode": $SUBMODE,
  "layoutSha256": "$(shasum -a 256 "$OUT/mode1-layout.u32" | cut -d' ' -f1)",
  "projectedSha256": "$(shasum -a 256 "$OUT/mode1-projected.f32" | cut -d' ' -f1)",
  "normalsRotatedSha256": "$(shasum -a 256 "$OUT/mode1-normals-rot.f32" | cut -d' ' -f1)",
  "normalsObjectSha256": "$(shasum -a 256 "$OUT/mode1-normals-obj.f32" | cut -d' ' -f1)",
  "facesSha256": "$(shasum -a 256 "$OUT/mode1-faces.u32" | cut -d' ' -f1)",
  "visibleSha256": "$(shasum -a 256 "$OUT/mode1-visible.u32" | cut -d' ' -f1)",
  "recordsSha256": "$(shasum -a 256 "$OUT/mode1-records.f32" | cut -d' ' -f1)"
}
JSON

echo "mode1: mode $MODE submode $SUBMODE — $VERTS vertices, $FACES faces, $VIS visible, $TRIS raster calls -> $OUT"
