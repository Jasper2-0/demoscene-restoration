#!/bin/sh
# dump-clock-T.sh — record the section-local clock across the WHOLE show.
#
# PURPOSE / INVOCATION
#   dump-clock-T.sh <outdir> [stepMs] [frames] [cpus]
# MODE        RECORD — runs the pinned unpacked production under the injected
#             WINMM instrument with the virtual clock, and keeps the per-frame
#             time-base index it already writes. It records; it decides nothing.
# OBSERVABLE  one row per PRESENTED frame of the three time bases the demo
#             computes in FUN_004010a0, read straight out of its own memory:
#             moduleSeconds [0x0041f1e8], showRows [0x0041f190] and sectionBase
#             [0x0041f1f8], beside order/row/effectRow/syncIndex.
# UNITS       moduleSeconds = MiniFMOD milliseconds / 1000 (ABSOLUTE, and 5.3%
#             slow against wall time). showRows = T, SECTION-LOCAL rows.
#             sectionBase = the G subtracted from it, in rows. realMs is the
#             virtual-clock instant the frame was commanded at, WALL-clock
#             units; fmodMs is the module's own counter. Never mix the two.
#
# WHY A WHOLE-SHOW RUN. The nine writers of [0x0041f1f8] are static facts, but
# WHICH order boundary each one serves, and the absence of any writer for
# sections 09 and 10, are claims about the root's control flow that only a run
# crossing every boundary can refute. A recording that stops at order 31 cannot
# tell "section 09 inherits section 08's base" from "we never looked".
#
# NO STUB CHANGE. winmmstub.c has recorded sectionBase into frames.idx since the
# section-03 mesh dump; this probe needs no new hook and adds none. What it adds
# is coverage: step the virtual clock across all sixty orders instead of parking
# in one section.
#
# PAIRING AND COVERAGE  every presented frame inside the window writes exactly
#             one index row, and run.json records the requested step and frame
#             count beside the first/last order actually reached, so a run that
#             died early is visible as a short order span rather than as a
#             confident partial answer.
# VALIDATION  the run FAILS (exit 1) when the mixer barrier times out, when the
#             injected runtime aborts, when no index row was written, or when
#             the recorded order span does not reach the last section boundary
#             it was asked to cross. A recording that quietly stops mid-show is
#             the boundary-frame bug this whole design exists to prevent.
# FALSE FINDING PREVENTED  concluding "sections 09 and 10 do not rebase" from a
#             recording that never reached order 41.
# LIMITATIONS the per-frame BGRA dumps are the price of the index row — the stub
#             writes the row inside the frame-write branch — so they are written
#             and then DELETED here: this unit's observable is the time bases,
#             not the pixels, and 80 MB of regenerable framebuffers does not
#             belong in git. The captured base VALUE is cadence-dependent by up
#             to one frame step (ADOPTION.md); this records the FORM.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-clock-T.sh <outdir> [stepMs] [frames] [cpus]}
STEP_MS=${2:-700}
FRAMES=${3:-320}
CPUS=${4:-4}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "clock-T: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "clock-T: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "clock-T: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "clock-T: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in frames.idx run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "clock-T: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "clock-T: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
WAIT_S=$((FRAMES * 6 + 120))
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_BARRIER_MS=120000 \
  -e WAIT_S="$WAIT_S" \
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
    while [ "$i" -lt "$WAIT_S" ] && kill -0 $WP 2>/dev/null; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
    rm -f /out/*.bgra
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "clock-T: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "clock-T: injected runtime aborted" >&2; exit 1; }
[ -s "$OUT/frames.idx" ] || { echo "clock-T: no index rows" >&2; exit 1; }
rm -f "$OUT"/*.bgra

ROWS=$(grep -vc '^#' "$OUT/frames.idx" || true)
FIRST_ORDER=$(grep -v '^#' "$OUT/frames.idx" | head -1 | awk '{print $4}')
LAST_ORDER=$(grep -v '^#' "$OUT/frames.idx" | tail -1 | awk '{print $4}')
# THE LAST ROW IS NOT THE FARTHEST ROW. The module loops: past order 59 the
# tracker wraps to a low order and the root's second section-11 guard
# (`CMP EAX,0x2 ; JLE`) ends the show. Taking the tail row as the coverage
# figure reported "reached only order 1" on a run that had covered all sixty.
MAX_ORDER=$(grep -v '^#' "$OUT/frames.idx" | awk '{print $4}' | sort -n | tail -1)
[ "$ROWS" -gt 0 ] || { echo "clock-T: index has no data rows" >&2; exit 1; }
# The whole point is crossing boundaries. Section 11 starts at order 51; a run
# that never gets there cannot speak about the ninth writer.
[ "$MAX_ORDER" -ge 51 ] || {
  echo "clock-T: reached only order $MAX_ORDER; the run must cross order 51" >&2
  exit 1
}

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-clock-T.sh",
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
  "indexRows": $ROWS,
  "firstOrder": $FIRST_ORDER,
  "lastOrder": $LAST_ORDER,
  "maxOrder": $MAX_ORDER,
  "framesIdxSha256": "$(shasum -a 256 "$OUT/frames.idx" | cut -d' ' -f1)"
}
JSON

echo "clock-T: $ROWS index rows, orders $FIRST_ORDER..$MAX_ORDER (last row $LAST_ORDER), in $OUT"
