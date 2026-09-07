#!/bin/sh
# dump-fpu-cw.sh — measure the x87 control word inside the running original.
#
# PURPOSE / INVOCATION
#   dump-fpu-cw.sh <outdir> [stepMs] [frames] [cpus]
# MODE        EXTRACT — runs the pinned unpacked production with the injected
#             WINMM instrument in its ZILOG_DUMP_FPUCW mode and writes the
#             control and status words the process actually holds, per site and
#             per thread.
# OBSERVABLE  FNSTCW and FNSTSW, read at DllMain (process init, before the
#             executable's C runtime has run), at the first waveOutOpen, at the
#             first waveOutGetPosition, at scheduled later waveOutGetPosition
#             calls including the 200th, and at scheduled presentations, which
#             are on the MAIN LOOP's thread and downstream of the frame's raster
#             code. Every reading is stamped with GetCurrentThreadId, and any
#             reading that differs from the previous one on the same thread is
#             recorded whether it was scheduled or not.
# UNITS       raw 16-bit x87 control and status words, hex. In the control word
#             bits 8..9 are PC (2 = 53-bit double, 3 = 64-bit extended), bits
#             10..11 are RC, bits 0..5 the exception masks. `frames` counts
#             presented frames; `order`/`row` are MiniFMOD's latched position.
# LIMITATIONS the reading is of the process as WINE runs it. Wine initialises
#             the x87 state per thread from its own defaults, so a word that
#             matches Win32's documented default cannot by itself distinguish
#             "the executable's runtime installed it" from "the host did"; what
#             it does settle is the word the raster code runs under in the
#             configuration every other zilog runtime dump was taken in. No
#             reading is taken inside the raster functions themselves: the
#             `present` rows are the nearest available, on the same thread and
#             after the frame's triangles. The DllMain row is buffered until
#             ZILOG_DUMP has been parsed, a few instructions later in the same
#             call. The mixer thread's rows are not evidence about the raster
#             code and the extractor does not treat them as such.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-fpu-cw.sh <outdir> [stepMs] [frames] [cpus]}
STEP_MS=${2:-200}
FRAMES=${3:-300}
CPUS=${4:-2}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "fpu-cw: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "fpu-cw: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "fpu-cw: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "fpu-cw: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in fpu-cw.txt run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "fpu-cw: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "fpu-cw: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
# ZILOG_FROM_MS/TO_MS are set past the end of the run on purpose: this probe
# wants the show to RUN, not to leave 300 framebuffers behind.
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_FPUCW=1 -e ZILOG_DUMP=/out \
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
    # The frame limit makes the demo call ExitProcess itself, so WAIT for it
    # rather than polling for a file: the probe rewrites fpu-cw.txt on every
    # reading, and a poller would race a rewrite.
    i=0
    while [ "$i" -lt 300 ] && kill -0 $WP 2>/dev/null; do sleep 1; i=$((i + 1)); done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt MARK-waveOutOpen.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "fpu-cw: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "fpu-cw: injected runtime aborted" >&2; exit 1; }
[ -s "$OUT/fpu-cw.txt" ] || {
  echo "fpu-cw: no control-word readings were written" >&2; exit 1; }

# The three sites the obligation names, plus a mid-show one. A file that is
# missing any of them is a run that did not reach the state being measured, not
# a smaller answer.
for want in 'dllmain ' 'waveOutOpen ' 'waveOutGetPosition sampled 1 '; do
  grep -q "^$want" "$OUT/fpu-cw.txt" || {
    echo "fpu-cw: no reading at site '$want'" >&2; exit 1; }
done
grep -q '^waveOutGetPosition sampled 200 ' "$OUT/fpu-cw.txt" || {
  echo "fpu-cw: the show never reached the 200th waveOutGetPosition" >&2; exit 1; }
# The main-thread mid-show reading is the load-bearing one. A run that presented
# fewer than 100 frames measured startup, not the show.
grep -q '^present sampled 100 ' "$OUT/fpu-cw.txt" || {
  echo "fpu-cw: the show never reached the 100th presentation" >&2; exit 1; }

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-fpu-cw.sh",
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
  "readingsSha256": "$(shasum -a 256 "$OUT/fpu-cw.txt" | cut -d' ' -f1)"
}
JSON

echo "fpu-cw: $(grep -c '^[a-z]' "$OUT/fpu-cw.txt") readings written to $OUT/fpu-cw.txt"
