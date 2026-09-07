#!/bin/sh
# dump-rect.sh — deterministic FUN_004114b4 runtime micro-oracle.
#
# PURPOSE / INVOCATION
#   dump-rect.sh <outdir> [stepMs] [frames] [cpus]
# MODE        EXTRACT — runs the pinned unpacked production with the injected
#             WINMM instrument, patches the two CALL rel32s that reach
#             FUN_004114b4, and writes the generated colour table, every
#             argument tuple, and one whole-framebuffer before/after pair.
# OBSERVABLE  the six arguments of every FUN_004114b4 call reached from
#             0x00402a1a (Section 04) and 0x00402e62 (Section 05), the 0x2400
#             bytes of the table argument, and the 320x200x4 destination
#             framebuffer immediately either side of one intercepted call.
# UNITS       rect-calls.u32 is 12 little-endian uint32 per call:
#             site(0=S04,1=S05), x1, y1, x2, y2 (INCLUSIVE-EXCLUSIVE screen
#             pixels, signed, as passed — before the callee's clamps),
#             order, row, cue byte [0x0041f1a0], fbIsPrimary, tableNonNull,
#             presented frame index, fmodMs. rect-table.u32 is 9 columns of 256
#             little-endian int32. rect-before/after.bgra are 256,000 bytes of
#             little-endian 0x00RRGGBB.
# PAIRING AND COVERAGE  both call sites are patched or neither is; the run fails
#             unless MARK-rect-patched.txt, MARK-rect-caught.txt and
#             MARK-rect-dumped.txt are all present, so a run that saw one site
#             and not the other cannot be mistaken for a complete measurement.
# VALIDATION  patch_call refuses unless the site already holds 0xE8 whose
#             displacement resolves to FUN_004114b4, so a shifted address is a
#             missing MARK file and a failed run, never a silently redirected
#             call. Both patched addresses must resolve to the SAME original
#             target or MARK-rect-patched.txt is not written.
# FALSE FINDING PREVENTED  re-deriving the 0x2400 table in JS from the nine
#             doubles and calling the result proven. The table is `_ftol` output
#             and 236 of its 2,304 entries exceed 2^31 and wrap; a re-derivation
#             that truncated, saturated or rounded differently would look
#             entirely reasonable and be wrong for every bright pixel.
# LIMITATIONS one before/after pair, from the FIRST intercepted call, which is a
#             Section 04 call. The per-pixel body is a pure function of the
#             destination pixel and the table, so one call covers it; the two
#             callers' coordinate formulas are covered by the argument log
#             instead. This is not a general rectangle oracle.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-rect.sh <outdir> [stepMs] [frames] [cpus]}
STEP_MS=${2:-200}
FRAMES=${3:-600}
CPUS=${4:-4}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "rect: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "rect: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "rect: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "rect: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in rect-table.u32 rect-calls.u32 rect-layout.u32 \
            rect-before.bgra rect-after.bgra run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "rect: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "rect: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_RECT=1 -e ZILOG_DUMP=/out \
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
    while [ "$i" -lt 900 ] && [ ! -s /out/rect-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-rect-patched.txt MARK-rect-caught.txt MARK-rect-dumped.txt \
             MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "rect: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "rect: injected runtime aborted" >&2; exit 1; }
[ -f "$OUT/MARK-rect-patched.txt" ] || {
  echo "rect: the two call sites were not both patched" >&2; exit 1; }
[ -f "$OUT/MARK-rect-caught.txt" ] || {
  echo "rect: no before/after pair was captured" >&2; exit 1; }
[ -f "$OUT/MARK-rect-dumped.txt" ] || {
  echo "rect: the argument log was never written" >&2; exit 1; }
[ "$(wc -c < "$OUT/rect-table.u32" | tr -d ' ')" -eq 9216 ] || {
  echo "rect: table dump has the wrong size" >&2; exit 1; }
[ "$(wc -c < "$OUT/rect-before.bgra" | tr -d ' ')" -eq 256000 ] || {
  echo "rect: before-frame has the wrong size" >&2; exit 1; }
[ "$(wc -c < "$OUT/rect-after.bgra" | tr -d ' ')" -eq 256000 ] || {
  echo "rect: after-frame has the wrong size" >&2; exit 1; }
[ "$(wc -c < "$OUT/rect-layout.u32" | tr -d ' ')" -eq 48 ] || {
  echo "rect: layout dump has the wrong size" >&2; exit 1; }

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-rect.sh",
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
  "patchedCallSites": [
    "0x00402a1a -> FUN_004114b4",
    "0x00402e62 -> FUN_004114b4"
  ],
  "tableSha256": "$(shasum -a 256 "$OUT/rect-table.u32" | cut -d' ' -f1)",
  "callsSha256": "$(shasum -a 256 "$OUT/rect-calls.u32" | cut -d' ' -f1)",
  "layoutSha256": "$(shasum -a 256 "$OUT/rect-layout.u32" | cut -d' ' -f1)",
  "beforeSha256": "$(shasum -a 256 "$OUT/rect-before.bgra" | cut -d' ' -f1)",
  "afterSha256": "$(shasum -a 256 "$OUT/rect-after.bgra" | cut -d' ' -f1)"
}
JSON

echo "rect: dumped the colour table, the argument log and one before/after pair to $OUT"
