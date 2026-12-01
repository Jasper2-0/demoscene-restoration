#!/bin/sh
# dump-tunnel.sh — deterministic micro-oracle for FUN_0040c572, the solid pass
# sections 10 and 11 run between projection and their mode-6 dispatch.
#
# PURPOSE / INVOCATION
#   dump-tunnel.sh <outdir> [stepMs] [frames] [cpus] [waitS] [hit2]
# MODE        EXTRACT — runs the pinned unpacked production with the injected
#             WINMM instrument and writes, for THREE instants (section 10 entry
#             0, section 10 entry <hit2>, section 11 entry 0), the mesh arrays
#             FUN_0040c572 read and every triangle it handed to FUN_0040e251.
# OBSERVABLE  the argument of each CALL 0x0040e251 issued from 0x0040c602, and
#             mesh+0x00/+0x18/+0x1c/+0x24/+0x28/+0x2c/+0x44/+0x48/+0x4c live at
#             the moment the section's CALL 0x0040c572 returns. All four CALL
#             sites are patched by rel32 and each patch refuses unless the
#             displacement already resolves to the named target.
# UNITS       *.f32 are little-endian IEEE-754 float32; *.u32 little-endian
#             uint32; *.i32 little-endian int32. tunnel-eN-projxy.f32 is SCREEN
#             PIXELS at 8-byte stride; tunnel-eN-shade.f32 is the per-vertex
#             record at 8-byte stride of which only the float32 at +0 is read;
#             tunnel-eN-tris.f32 is 36 bytes per triangle — three 20-byte vertex
#             records of which only the 12 written bytes are recorded.
# PAIRING AND COVERAGE  inputs and outputs come from the SAME call: the
#             triangles are captured between FUN_0040c572 and its rasteriser and
#             the arrays right after that call returns, and FUN_0040c572 writes
#             none of the three arrays the records are built from. So
#             tunnel-eN-tris.f32 must be reproducible bit-exactly from
#             tunnel-eN-projxy.f32, tunnel-eN-shade.f32, tunnel-eN-faces.u32 and
#             tunnel-eN-visible.u32, and extract-tunnel-evidence.mjs re-evaluates
#             it. A dump of one side proves nothing. FUN_0040e251 has exactly one
#             call site in the image, so no triangle can arrive from elsewhere.
# VALIDATION  the run FAILS, rather than writing a partial oracle, when the mixer
#             barrier times out, when the injected runtime aborts, when any of
#             the four CALL patches did not install (MARK-tunnel-patched.txt
#             absent), when no instant was captured (MARK-tunnel-caught.txt
#             absent), when the triangle buffer overflowed, when a captured
#             dispatch was not mode 6, when the triangle count differs from the
#             visible-face count the same call published, or when any array
#             length disagrees with the layout header written beside it.
# FALSE FINDING PREVENTED  "FUN_0040c572 prepares state for mode 6". It calls
#             the same cull and depth sort mode 4 uses, so a reader who stops at
#             the two CALLs concludes it exists to fill mesh+0x24/+0x28/+0x2c for
#             the dispatch that follows. Mode 6 reads none of those and refills
#             mesh+0x4c itself. Recording the visible list on BOTH sides of the
#             call, and every triangle it drew, is what separates a pre-pass from
#             a render pass.
# LIMITATIONS three instants and two meshes (cub_tun2.mob in section 10,
#             zilog1.mob in section 11) only. It says nothing about the
#             rasteriser FUN_0040e251 it feeds beyond the argument it receives,
#             nothing about section 09's site — which is hooked and counted but
#             deliberately not dumped — and nothing about frames other than the
#             three the layout header stamps with their order, row and ms.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-tunnel.sh <outdir> [stepMs] [frames] [cpus] [waitS] [hit2]}
STEP_MS=${2:-400}
FRAMES=${3:-900}
CPUS=${4:-4}
WAIT_S=${5:-900}
HIT2=${6:-10}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "tunnel: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "tunnel: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "tunnel: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "tunnel: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
EVENTS='0 1 2'
for ev in $EVENTS; do
  for stem in projxy.f32 shade.f32 faces.u32 areas.i32 visible.u32 keys.i32 tris.f32; do
    [ ! -e "$OUT/tunnel-e$ev-$stem" ] || {
      echo "tunnel: refusing stale/non-empty output $OUT/tunnel-e$ev-$stem" >&2
      exit 1
    }
  done
done
for name in tunnel-layout.u32 run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "tunnel: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "tunnel: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_TUNNEL=1 -e ZILOG_TUNNEL_HIT2="$HIT2" -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 \
  -e ZILOG_FROM_MS=4294967294 -e ZILOG_TO_MS=4294967295 \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_BARRIER_MS=120000 \
  -e ZT_WAIT="$WAIT_S" \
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
    while [ "$i" -lt "$ZT_WAIT" ] && [ ! -s /out/tunnel-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-tunnel-patched.txt MARK-tunnel-patch-failed.txt \
             MARK-tunnel-caught.txt MARK-tunnel-dumped.txt \
             MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "tunnel: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "tunnel: injected runtime aborted" >&2; exit 1; }
[ ! -f "$OUT/MARK-tunnel-patch-failed.txt" ] || {
  echo "tunnel: one or more of the four CALL sites did not patch" >&2; exit 1; }
[ -f "$OUT/MARK-tunnel-patched.txt" ] || {
  echo "tunnel: the probe did not install" >&2; exit 1; }
[ -f "$OUT/MARK-tunnel-caught.txt" ] || {
  echo "tunnel: FUN_0040c572 was never entered at a wanted instant" >&2; exit 1; }
[ -f "$OUT/MARK-tunnel-dumped.txt" ] || {
  echo "tunnel: not all three instants were captured" >&2; exit 1; }
[ "$(wc -c < "$OUT/tunnel-layout.u32" | tr -d ' ')" -eq 224 ] || {
  echo "tunnel: layout header has the wrong size" >&2; exit 1; }

read_u32() { od -An -tu4 -j "$(($1 * 4))" -N4 "$OUT/tunnel-layout.u32" | tr -d ' '; }
size_of() { wc -c < "$OUT/$1" | tr -d ' '; }
[ "$(read_u32 51)" -eq 0 ] || { echo "tunnel: the triangle buffer overflowed" >&2; exit 1; }
SUMMARY=''
for ev in $EVENTS; do
  B=$((ev * 16))
  SITE=$(read_u32 $((B + 0)));  VERTS=$(read_u32 $((B + 1)))
  FACES=$(read_u32 $((B + 2))); VIS0=$(read_u32 $((B + 3)))
  VIS1=$(read_u32 $((B + 4)));  TRIS=$(read_u32 $((B + 5)))
  MODE=$(read_u32 $((B + 6)));  ORDER=$(read_u32 $((B + 8)))
  ROW=$(read_u32 $((B + 9)));   MS=$(read_u32 $((B + 10)))
  OK=$(read_u32 $((B + 15)))
  [ "$OK" -eq 1 ] || { echo "tunnel: event $ev did not complete" >&2; exit 1; }
  [ "$MODE" -eq 6 ] || {
    echo "tunnel: event $ev was dispatched with mode $MODE, not 6" >&2; exit 1; }
  [ "$TRIS" -eq "$VIS1" ] || {
    echo "tunnel: event $ev drew $TRIS triangles for $VIS1 visible faces" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-projxy.f32")"  -eq $((VERTS * 8))  ] || {
    echo "tunnel: event $ev projected length disagrees with the vertex count" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-shade.f32")"   -eq $((VERTS * 8))  ] || {
    echo "tunnel: event $ev shade length disagrees with the vertex count" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-faces.u32")"   -eq $((FACES * 12)) ] || {
    echo "tunnel: event $ev face table length disagrees with the face count" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-areas.i32")"   -eq $((FACES * 4))  ] || {
    echo "tunnel: event $ev area length disagrees with the face count" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-visible.u32")" -eq $((VIS1 * 4))   ] || {
    echo "tunnel: event $ev visible list disagrees with the visible count" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-keys.i32")"    -eq $((VIS1 * 4))   ] || {
    echo "tunnel: event $ev depth keys disagree with the visible count" >&2; exit 1; }
  [ "$(size_of "tunnel-e$ev-tris.f32")"    -eq $((TRIS * 36))  ] || {
    echo "tunnel: event $ev triangle dump disagrees with the call count" >&2; exit 1; }
  SUMMARY="$SUMMARY
    {
      \"event\": $ev,
      \"callSite\": \"0x$(printf '%08x' "$SITE")\",
      \"vertexCount\": $VERTS,
      \"faceCount\": $FACES,
      \"visibleCountBefore\": $VIS0,
      \"visibleCountAfter\": $VIS1,
      \"triangles\": $TRIS,
      \"mode\": $MODE,
      \"order\": $ORDER,
      \"row\": $ROW,
      \"moduleMs\": $MS
    },"
done
SUMMARY=$(printf '%s' "$SUMMARY" | sed '$ s/,$//')

hash_of() { shasum -a 256 "$OUT/$1" | cut -d' ' -f1; }
cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-tunnel.sh",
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
  "hit2": $HIT2,
  "patchedCallSites": [
    "0x00403bf7 -> FUN_0040c572 (section 09, counted only)",
    "0x004040c5 -> FUN_0040c572 (section 10)",
    "0x00404846 -> FUN_0040c572 (section 11)",
    "0x0040c602 -> FUN_0040e251 (the only call site in the image)"
  ],
  "entriesSection09": $(read_u32 48),
  "entriesSection10": $(read_u32 49),
  "entriesSection11": $(read_u32 50),
  "events": [$SUMMARY
  ],
  "layoutSha256": "$(hash_of tunnel-layout.u32)",
  "files": {
$(for ev in $EVENTS; do
  for stem in projxy.f32 shade.f32 faces.u32 areas.i32 visible.u32 keys.i32 tris.f32; do
    printf '    "tunnel-e%s-%s": "%s",\n' "$ev" "$stem" "$(hash_of "tunnel-e$ev-$stem")"
  done
done | sed '$ s/,$//')
  }
}
JSON

echo "tunnel: 3 instants, $(read_u32 49) section-10 and $(read_u32 50) section-11 entries -> $OUT"
