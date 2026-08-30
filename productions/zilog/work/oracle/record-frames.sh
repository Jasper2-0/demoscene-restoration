#!/bin/sh
# record-frames.sh — record the ORIGINAL's own framebuffer, addressably.
#
# PURPOSE / INVOCATION
#   record-frames.sh <outdir> [stepNum] [stepDen] [frames] [fromMs] [toMs] [cpus]
#
# `frames` IS A STEP COUNT FROM ZERO, NOT A NUMBER OF FRAMES WRITTEN. The stub
# steps the module from 0 in `step` increments and stops after `frames` of them;
# only the steps landing inside [fromMs,toMs] are dumped, and the f<NNNNNN> index
# is the STEP number, so a late window starts at a high number with gaps below it.
# A window at 94.9 s with step 400 therefore needs frames >= 273, and asking for
# 36 walks to 14.4 s, writes nothing, and then IDLES until the backstop -- which
# looks exactly like a slow run and is why the check below exists.
# MODE        RECORD — writes frames and an index. It judges nothing; the
#             checks that consume it do.
# OBSERVABLE  the 320x200 buffer the demo hands to IDirectDrawSurface::Unlock,
#             verbatim, plus the module position it had latched at that moment.
# UNITS       fromMs/toMs and the step are REAL MILLISECONDS -- wall time, the
#             quantity this tool addresses instants by. frames.idx additionally
#             reports fmodMs, MiniFMOD's OWN counter, which is ticks *
#             trunc(2500/bpm) and runs 5.3% SLOW; the two are NOT
#             interchangeable and the index header says so. Neither is show
#             rows: showRows is moduleSeconds * 18.551218804410908 MINUS a
#             per-section base, so it differs from both by a whole section.
#
# OUTPUT      <outdir>/f<NNNNNN>.bgra  256,000 bytes, 320x200, little-endian
#                                      0x00RRGGBB. THE HIGH BYTE IS PADDING,
#                                      NOT ALPHA, and the demo leaves it zero --
#                                      decode bgr0, or every pixel reads as
#                                      transparent and the frame looks blank.
#             <outdir>/frames.idx      frame ms order row effectRow syncIndex
#             <outdir>/run.json        provenance: exe, stub, image, settings
#
# GRANULARITY IS ONE MIXER BLOCK, about 19 ms. A requested step of 40 ms lands
# on 38 because the position implies a block boundary and the module can only be
# there. frames.idx records WHAT WAS REACHED, never what was asked for, so a
# frame can never claim an instant it did not occupy.
#
# LIMITATIONS  the clock ramps from zero and only the [fromMs,toMs] window is
#             written, because the mixer fills its time record solely for blocks
#             it actually mixes -- so a late instant still costs a walk from the
#             start. Cache the output; do not re-record per query.
# STATUS      active
set -eu
OUT=${1:?usage: record-frames.sh <outdir> [stepNum] [stepDen] [frames] [fromMs] [toMs] [cpus]}
STEP_NUM=${2:-40}; STEP_DEN=${3:-1}; FRAMES=${4:-40}
FROM_MS=${5:-0}; TO_MS=${6:-4294967295}; CPUS=${7:-2}

REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"
[ -f "$DEMO/data.dat" ] || { echo "record-frames: no original — node tools/fetch/originals.mjs zilog" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || { echo "record-frames: no unpacked exe — node productions/zilog/work/unpack.mjs" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "record-frames: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || { echo "record-frames: haujobb-winebox:latest absent" >&2; exit 77; }

# The last instant this run can reach. If it never enters the window the run is
# guaranteed to write nothing, so say so now rather than after a 20-minute walk.
LAST_MS=$(( STEP_NUM * FRAMES / STEP_DEN ))
if [ "$LAST_MS" -lt "$FROM_MS" ]; then
  echo "record-frames: frames=$FRAMES at step ${STEP_NUM}/${STEP_DEN} reaches only ${LAST_MS} ms," >&2
  echo "  which never enters the window starting at ${FROM_MS} ms. The frames argument" >&2
  echo "  counts STEPS FROM ZERO, not frames written: ask for at least" >&2
  echo "  $(( FROM_MS * STEP_DEN / STEP_NUM + 1 )), plus enough to cross the window." >&2
  exit 2
fi

mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
docker build --platform linux/amd64 -q -f "$STUB/Dockerfile.mingw" -t zilog-mingw "$STUB" >/dev/null
docker run --rm --platform linux/amd64 -v "$STUB:/src" -v "$OUT:/out" -w /src zilog-mingw \
  sh -c 'make -s winmm.dll && cp winmm.dll /out/ && make -s clean' >/dev/null
[ -s "$OUT/winmm.dll" ] || { echo "record-frames: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
# Show milliseconds this run must walk, divided by an observed ~0.2x realtime
# under emulation, plus slack for startup.
#
# IT IS THE END OF THE WINDOW THAT COSTS, NOT ITS WIDTH. The mixer walks every
# block from zero, so a 14-second window at 95 s costs the same walk as one at
# 0 s costs to reach 109 s. Sizing the backstop from STEP * FRAMES budgeted 132 s
# for a 604 s walk and the run was killed with no frames written at all -- the
# same failure the fixed-180s version had, surviving in the scaled formula
# because sections 01 and 02 both start at zero and never exposed it.
#
# The walk starts at zero, so it is the END of the window that costs, not its
# width. BACKSTOP can also be overridden outright for a run worth waiting on.
#
# (An earlier revision blamed two empty late-window runs on this budget and cut
# the divisor from 200 to 130. That diagnosis was wrong: those runs had exhausted
# their STEP count at 14.4 s and were idling at 0% CPU, not walking slowly. The
# guard below is the actual fix; the divisor is left at 130 as slack, not as a
# measurement.)
SPAN_MS=$(( STEP_NUM * FRAMES / STEP_DEN ))
END_MS=$(( FROM_MS + SPAN_MS ))
if [ "$TO_MS" -lt "$END_MS" ]; then END_MS=$TO_MS; fi
BACKSTOP=${BACKSTOP:-$(( 90 + END_MS / 130 ))}
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  ${ZILOG_DUMP_GRID:+-e ZILOG_DUMP_GRID="$ZILOG_DUMP_GRID"} \
  -e ZILOG_STEP_NUM="$STEP_NUM" -e ZILOG_STEP_DEN="$STEP_DEN" \
  -e ZILOG_FROM_MS="$FROM_MS" -e ZILOG_TO_MS="$TO_MS" \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_DUMP=/out -e ZILOG_BARRIER_MS=120000 \
  -e BACKSTOP="$BACKSTOP" \
  -v "$DEMO:/demo:ro" -v "$UNPACKED:/unpacked:ro" -v "$OUT:/out" \
  haujobb-winebox:latest sh -eu -c '
    printf "pcm.!default { type null }\nctl.!default { type null }\n" > /etc/asound.conf
    rm -rf /tmp/z; cp -r /demo /tmp/z; chmod -R u+w /tmp/z
    cp /unpacked/zilog_win32.unpacked.exe /tmp/z/zilog.exe
    cp /out/winmm.dll /tmp/z/winmm.dll
    export WINEPREFIX=/wine WINEDEBUG=-all WINEDLLOVERRIDES="winmm=n"
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/z; wine zilog.exe >/dev/null 2>&1 & WP=$!
    # The run self-terminates at ZILOG_FRAMES; this is only a backstop. It must
    # SCALE, because the mixer has to walk every block from zero and that cost is
    # proportional to SHOW TIME, not to how many frames are kept. A fixed 180s
    # silently truncated a 300-frame request to 52 frames and the shorter run
    # looked like a successful one.
    sleep "$BACKSTOP"
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    [ -f /tmp/z/MARK-BARRIER-TIMEOUT.txt ] && cp /tmp/z/MARK-BARRIER-TIMEOUT.txt /out/ || true
    [ -f /tmp/z/MARK-ABORT.txt ] && cp /tmp/z/MARK-ABORT.txt /out/ || true
  ' >/dev/null 2>&1 || true

if [ -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ]; then
  echo "record-frames: BARRIER TIMEOUT — the mixer never settled at a requested instant" >&2
  sed 's/^/  /' "$OUT/MARK-BARRIER-TIMEOUT.txt" >&2
  exit 1
fi
if [ -f "$OUT/MARK-ABORT.txt" ]; then
  echo "record-frames: the stub aborted" >&2; sed 's/^/  /' "$OUT/MARK-ABORT.txt" >&2; exit 1
fi
COUNT=$(find "$OUT" -name 'f*.bgra' | wc -l | tr -d ' ')
[ "$COUNT" -gt 0 ] || { echo "record-frames: no frames produced" >&2; exit 1; }

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/record-frames.sh",
  "exe": "productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe",
  "exeSha256": "$(shasum -a 256 "$UNPACKED/zilog_win32.unpacked.exe" | cut -d' ' -f1)",
  "data": "productions/zilog/work/src/win32/data.dat",
  "dataSha256": "$(shasum -a 256 "$DEMO/data.dat" | cut -d' ' -f1)",
  "stubSource": "productions/zilog/work/oracle/winmmstub/winmmstub.c",
  "stubSourceSha256": "$(shasum -a 256 "$STUB/winmmstub.c" | cut -d' ' -f1)",
  "stubDllSha256": "$(shasum -a 256 "$OUT/winmm.dll" | cut -d' ' -f1)",
  "wineImage": "$IMAGE_ID",
  "stepNum": $STEP_NUM, "stepDen": $STEP_DEN,
  "fromMs": $FROM_MS, "toMs": $TO_MS, "framesRequested": $FRAMES,
  "framesWritten": $COUNT, "cpus": "$CPUS",
  "clock": "minifmod-ms",
  "format": "320x200 little-endian 0x00RRGGBB; the high byte is padding, decode bgr0"
}
JSON
echo "record-frames: $COUNT frame(s) in $OUT (step ${STEP_NUM}/${STEP_DEN} ms, cpus $CPUS)"
