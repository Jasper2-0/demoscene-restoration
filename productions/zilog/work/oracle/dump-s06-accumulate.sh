#!/bin/sh
# dump-s06-accumulate.sh — does Section 06's mode-0 transform accumulate?
#
# PURPOSE / INVOCATION
#   dump-s06-accumulate.sh <outdir> [arm] [fromRow] [stepMs] [frames] [cpus]
# MODE        EXTRACT — runs the pinned unpacked production under the injected
#             WINMM instrument with the Section 06 probe armed, and writes the
#             transformed vertex array at three points of four consecutive
#             frames plus the arguments the transform was called with.
# OBSERVABLE  [record+0x8] immediately before FUN_0040a6e5 (0x00403030), after
#             it, and after FUN_0040ab71 (0x00403051); the record's count,
#             source pointer and mask pointer; and per frame the mode at
#             mesh+0x1c, centerY at mesh+0x08, the three rotation arguments, the
#             effect row and the tracker order/row.
# UNITS       little-endian IEEE-754 float32, three per point, `count` points
#             per snapshot, four snapshots per file in capture order.
#
# THE ARMS. `control` and `poison` differ in one thing and are diffed against
# each other; `late` is a control arm aimed at the end of the section with
# `fromRow`, so the centerY ramp past effect row 1968 is measured rather than
# inferred from the ramp's constants.
#
# THE SECOND ARGUMENT IS THE WHOLE POINT. `poison` overwrites the destination
# array with 0x7f7f7f7f words immediately before the deformer runs, every
# captured frame. Run it twice — once without, once with — and diff
# s06-accum-transformed.f32. Identical files mean last frame's contents cannot
# reach this frame's output, which is what "the rotations do not accumulate"
# has to mean to be a fact rather than a reading of a branch. Different files
# would mean the static evidence is wrong and must be withdrawn.
#
# PAIRING AND COVERAGE  both call sites are patched or neither is
#             (MARK-s06-accum-patched.txt), and each snapshot triple is written
#             only when the transform's mesh+0x00 is the same record the
#             deformer was given, so a frame from another section cannot land in
#             the dump.
# VALIDATION  the script fails on a missing patch marker, a missing catch
#             marker, a missing dump marker, a barrier timeout, an injected
#             abort, or a file whose size is not count * 12 * events. Deleting
#             either patch site's marker is the sabotage: with the hooks absent
#             no layout file appears and the run exits 1 rather than 0.
# FALSE FINDING PREVENTED  a describe-only dump. Reading the array back shows
#             what it holds; only the counterfactual shows what it depends on.
# LIMITATIONS four frames of one section of one run, at one virtual step size,
#             and they are the first four in which the record bound rather than
#             provably the section's first. The `late` arm is what exercises the
#             effect-row-1968 gate. It measures dependence, not the deformer's
#             arithmetic.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-s06-accumulate.sh <outdir> [arm] [fromRow] [stepMs] [frames] [cpus]}
POISON=${2:-control}
FROM_ROW=${3:-0}
STEP_MS=${4:-400}
FRAMES=${5:-400}
CPUS=${6:-2}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

case "$POISON" in
  control) POISON_ENV=0 ;;
  poison)  POISON_ENV=1 ;;
  late)    POISON_ENV=0 ;;
  *) echo "s06-accumulate: arm must be 'control', 'poison' or 'late'" >&2; exit 2 ;;
esac

[ -f "$DEMO/data.dat" ] || { echo "s06-accumulate: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "s06-accumulate: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "s06-accumulate: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "s06-accumulate: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in s06-accum-layout.u32 s06-accum-before.f32 s06-accum-deformed.f32 \
            s06-accum-transformed.f32 s06-accum-calls.f32 s06-accum-source.f32 run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "s06-accumulate: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "s06-accumulate: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_S06_ACCUM=1 -e ZILOG_S06_POISON="$POISON_ENV" \
  -e ZILOG_S06_FROM_ROW="$FROM_ROW" -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 \
  -e ZILOG_FROM_MS=4294967294 -e ZILOG_TO_MS=4294967295 \
  -e ZILOG_FRAMES="$FRAMES" -e ZILOG_BARRIER_MS=240000 \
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
    while [ "$i" -lt 900 ] && [ ! -s /out/s06-accum-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-s06-accum-patched.txt MARK-s06-accum-caught.txt \
             MARK-s06-accum-dumped.txt MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "s06-accumulate: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "s06-accumulate: injected runtime aborted" >&2; exit 1; }
[ -f "$OUT/MARK-s06-accum-patched.txt" ] || {
  echo "s06-accumulate: one of the two call sites did not patch" >&2; exit 1; }
[ -f "$OUT/MARK-s06-accum-caught.txt" ] || {
  echo "s06-accumulate: the section-06 deformer never ran" >&2; exit 1; }
[ -f "$OUT/MARK-s06-accum-dumped.txt" ] || {
  echo "s06-accumulate: the snapshots were not written" >&2; exit 1; }
[ "$(wc -c < "$OUT/s06-accum-layout.u32" | tr -d ' ')" -eq 36 ] || {
  echo "s06-accumulate: layout dump has the wrong size" >&2; exit 1; }

COUNT=$(od -An -tu4 -N4 "$OUT/s06-accum-layout.u32" | tr -d ' ')
EVENTS=$(od -An -tu4 -j4 -N4 "$OUT/s06-accum-layout.u32" | tr -d ' ')
POISONED=$(od -An -tu4 -j32 -N4 "$OUT/s06-accum-layout.u32" | tr -d ' ')
# The intervention has to be observed, not requested: the stub reads the pattern
# back out of the destination before letting the demo continue, and an arm that
# asked to poison and did not is a failure, not a matching pair of files.
if [ "$POISON_ENV" = "1" ]; then
  [ "$POISONED" = "$EVENTS" ] || {
    echo "s06-accumulate: poison landed on $POISONED of $EVENTS events" >&2; exit 1; }
else
  [ "$POISONED" = "0" ] || {
    echo "s06-accumulate: the control arm poisoned $POISONED events" >&2; exit 1; }
fi
SPAN=$((COUNT * 12))
[ "$(wc -c < "$OUT/s06-accum-source.f32" | tr -d ' ')" -eq "$SPAN" ] || {
  echo "s06-accumulate: source dump is not count * 12 bytes" >&2; exit 1; }
for name in before deformed transformed; do
  [ "$(wc -c < "$OUT/s06-accum-$name.f32" | tr -d ' ')" -eq $((SPAN * EVENTS)) ] || {
    echo "s06-accumulate: $name dump is not count * 12 * events bytes" >&2; exit 1; }
done

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-s06-accumulate.sh",
  "arm": "$POISON",
  "fromEffectRow": $FROM_ROW,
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
  "pointCount": $COUNT,
  "events": $EVENTS,
  "poisonedEvents": $POISONED,
  "sourceSha256": "$(shasum -a 256 "$OUT/s06-accum-source.f32" | cut -d' ' -f1)",
  "beforeSha256": "$(shasum -a 256 "$OUT/s06-accum-before.f32" | cut -d' ' -f1)",
  "deformedSha256": "$(shasum -a 256 "$OUT/s06-accum-deformed.f32" | cut -d' ' -f1)",
  "transformedSha256": "$(shasum -a 256 "$OUT/s06-accum-transformed.f32" | cut -d' ' -f1)",
  "callsSha256": "$(shasum -a 256 "$OUT/s06-accum-calls.f32" | cut -d' ' -f1)",
  "layoutSha256": "$(shasum -a 256 "$OUT/s06-accum-layout.u32" | cut -d' ' -f1)"
}
JSON

echo "s06-accumulate: $POISON arm, $EVENTS events of $COUNT points to $OUT"
