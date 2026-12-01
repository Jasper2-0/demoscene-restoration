#!/bin/sh
# dump-s06-deformer.sh — the inputs FUN_0040a6e5 actually ran on.
#
# PURPOSE / INVOCATION
#   dump-s06-deformer.sh <outdir> [arm] [events] [stepMs] [frames] [cpus]
# MODE        RECORD — runs the pinned unpacked production under the injected
#             WINMM instrument with ZILOG_DUMP_S06_DEFORMER armed and writes,
#             per captured frame, the clock double the deformer read, the array
#             it wrote, and the stack frame it left behind.
# OBSERVABLE  the double at 0x0041f190 immediately before the CALL at
#             0x00403030; [record+0x8] immediately after it; the ten dwords of
#             FUN_0040a6e5's own frame from [EBP-0x1c] to [EBP+0x8] as they
#             stand at RET; and per frame the effect row, the tracker
#             order/row, the presented-frame index and the module ms.
# UNITS       s06-def-source.f32 / s06-def-deformed.f32 are little-endian
#             IEEE-754 float32, three per point, `count` points per snapshot.
#             s06-def-clock.f64 is little-endian IEEE-754 float64, ONE PER
#             EVENT, and it is T -- the SECTION-LOCAL clock in ROWS
#             (clock-T-evidence.json owns that unit), not seconds and not
#             absolute rows. s06-def-frame.u32 is raw memory: dwords, undecoded.
#
# WHY THIS EXISTS AND dump-s06-accumulate.sh DOES NOT SUFFICE. That probe
# measured what the deformer's output DEPENDS ON and deliberately dumped nothing
# about the arithmetic. Its four frames carry the source array and the deformed
# array but not T, and T is the routine's only non-geometry input. Fitting T out
# of the geometry converges to about 1e-7 -- enough to confirm the shape of the
# formula, four orders of magnitude short of comparing float32 words. At the
# fitted T, 20% of the 2727 components of frame 0 differ from the dump, every one
# of them by a single ulp. A record cannot be PROVEN on that.
#
# THE ARMS. `early` opens at effect row 0 and takes the first four frames in
# which the record binds; `late` opens at 1969 and takes three, inside the window
# where the centerY ramp is running. Two arms, seven frames, seven distinct T.
# The event count is a PARAMETER because the late window physically holds fewer
# frames than the early one and a probe that only writes on a full buffer would
# write nothing at all there.
#
# PAIRING AND COVERAGE  every event carries its own T, its own deformed array
#             and its own frame capture, in the same index order in five files
#             whose lengths are all checked against `events` in the layout. A
#             short file is a failure, not a truncated record. The source array
#             is written ONCE and compared on every later event; the number of
#             events at which it had changed is in the layout, so a moving
#             source is a number rather than a silent average.
# VALIDATION  the script fails on a missing patch marker, a missing catch
#             marker, a missing dump marker, the refusal marker (which means
#             ZILOG_DUMP_S06_ACCUM was also set and the site was already taken),
#             a barrier timeout, an injected abort, an event count other than
#             the one requested, or any file whose size is not the layout's.
#             It also fails if the layout reports a frame capture whose
#             invariants did not hold -- [EBP-0x14] must be the record's own
#             source pointer and [EBP-0x10] must be zero at RET -- which is what
#             stands between "the routine's six scalars" and forty bytes of
#             whatever happened to be under the stack pointer.
# FALSE FINDING PREVENTED  a reference implementation "verified" against a
#             fitted clock. Every quantity this dump carries is read out of the
#             running executable at the instant the routine used it; nothing in
#             it is solved for.
# LIMITATIONS seven frames of one section of one run at one virtual step size.
#             The frame capture is the LAST group's scalars only (group 100 of
#             101) -- the earlier groups' are overwritten in place -- so it
#             corroborates the six formulas at one n per frame and the other 100
#             groups are covered by the point-by-point re-measurement instead.
#             It reads bytes below ESP; the two invariants above are the check.
#             This probe does NOT patch 0x00403051, so the destination it reads
#             back is the deformer's output and not the transform's.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-s06-deformer.sh <outdir> [arm] [events] [stepMs] [frames] [cpus]}
ARM=${2:-early}
EVENTS=${3:-4}
STEP_MS=${4:-400}
FRAMES=${5:-400}
CPUS=${6:-2}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

case "$ARM" in
  early) FROM_ROW=0 ;;
  late)  FROM_ROW=1969 ;;
  *) echo "s06-deformer: arm must be 'early' or 'late'" >&2; exit 2 ;;
esac

[ -f "$DEMO/data.dat" ] || { echo "s06-deformer: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "s06-deformer: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "s06-deformer: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "s06-deformer: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in s06-def-layout.u32 s06-def-source.f32 s06-def-deformed.f32 \
            s06-def-clock.f64 s06-def-frame.u32 s06-def-meta.u32 run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "s06-deformer: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "s06-deformer: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_S06_DEFORMER=1 -e ZILOG_S06D_FROM_ROW="$FROM_ROW" \
  -e ZILOG_S06D_EVENTS="$EVENTS" -e ZILOG_DUMP=/out \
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
    while [ "$i" -lt 900 ] && [ ! -s /out/s06-def-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-s06-deformer-patched.txt MARK-s06-deformer-patch-failed.txt \
             MARK-s06-deformer-refused.txt MARK-s06-deformer-caught.txt \
             MARK-s06-deformer-dumped.txt MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "s06-deformer: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "s06-deformer: injected runtime aborted" >&2; exit 1; }
[ ! -f "$OUT/MARK-s06-deformer-refused.txt" ] || {
  echo "s06-deformer: the accumulation probe already holds 0x00403030" >&2; exit 1; }
[ ! -f "$OUT/MARK-s06-deformer-patch-failed.txt" ] || {
  echo "s06-deformer: the call site did not patch" >&2; exit 1; }
[ -f "$OUT/MARK-s06-deformer-patched.txt" ] || {
  echo "s06-deformer: no patch marker" >&2; exit 1; }
[ -f "$OUT/MARK-s06-deformer-caught.txt" ] || {
  echo "s06-deformer: the deformer never ran with the record bound" >&2; exit 1; }
[ -f "$OUT/MARK-s06-deformer-dumped.txt" ] || {
  echo "s06-deformer: the snapshots were not written" >&2; exit 1; }
[ "$(wc -c < "$OUT/s06-def-layout.u32" | tr -d ' ')" -eq 48 ] || {
  echo "s06-deformer: layout dump has the wrong size" >&2; exit 1; }

lay() { od -An -tu4 -j$(($1 * 4)) -N4 "$OUT/s06-def-layout.u32" | tr -d ' '; }
COUNT=$(lay 0)
GOT=$(lay 1)
WANT=$(lay 2)
FRAME_WORDS=$(lay 6)
SRC_CHANGED=$(lay 8)
META_WORDS=$(lay 11)
[ "$GOT" = "$EVENTS" ] || {
  echo "s06-deformer: captured $GOT events, asked for $EVENTS" >&2; exit 1; }
[ "$WANT" = "$EVENTS" ] || {
  echo "s06-deformer: the stub was built for $WANT events, not $EVENTS" >&2; exit 1; }
[ "$SRC_CHANGED" = "0" ] || {
  echo "s06-deformer: the source array changed under the probe on $SRC_CHANGED events" >&2
  exit 1; }
SPAN=$((COUNT * 12))
[ "$(wc -c < "$OUT/s06-def-source.f32" | tr -d ' ')" -eq "$SPAN" ] || {
  echo "s06-deformer: source dump is not count * 12 bytes" >&2; exit 1; }
[ "$(wc -c < "$OUT/s06-def-deformed.f32" | tr -d ' ')" -eq $((SPAN * GOT)) ] || {
  echo "s06-deformer: deformed dump is not count * 12 * events bytes" >&2; exit 1; }
[ "$(wc -c < "$OUT/s06-def-clock.f64" | tr -d ' ')" -eq $((GOT * 8)) ] || {
  echo "s06-deformer: clock dump is not 8 * events bytes" >&2; exit 1; }
[ "$(wc -c < "$OUT/s06-def-frame.u32" | tr -d ' ')" -eq $((GOT * FRAME_WORDS * 4)) ] || {
  echo "s06-deformer: frame dump is not events * frameWords * 4 bytes" >&2; exit 1; }
[ "$(wc -c < "$OUT/s06-def-meta.u32" | tr -d ' ')" -eq $((GOT * META_WORDS * 4)) ] || {
  echo "s06-deformer: meta dump is not events * metaWords * 4 bytes" >&2; exit 1; }

# THE FRAME CAPTURE HAS TO BE SHOWN TO HAVE LANDED. meta[6] is 1 only when the
# routine's [EBP-0x14] held the record's own source pointer, and meta[7] is its
# group counter, which the loop drives to zero. Forty bytes from under the stack
# pointer that fail either test are not scalars.
e=0
while [ "$e" -lt "$GOT" ]; do
  base=$(((e * META_WORDS) * 4))
  ok=$(od -An -tu4 -j$((base + 24)) -N4 "$OUT/s06-def-meta.u32" | tr -d ' ')
  left=$(od -An -tu4 -j$((base + 28)) -N4 "$OUT/s06-def-meta.u32" | tr -d ' ')
  [ "$ok" = "1" ] || {
    echo "s06-deformer: event $e frame capture missed the source base" >&2; exit 1; }
  [ "$left" = "0" ] || {
    echo "s06-deformer: event $e left $left groups on the counter" >&2; exit 1; }
  e=$((e + 1))
done

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-s06-deformer.sh",
  "arm": "$ARM",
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
  "events": $GOT,
  "eventsRequested": $EVENTS,
  "frameWords": $FRAME_WORDS,
  "metaWords": $META_WORDS,
  "sourceChangedOn": $SRC_CHANGED,
  "sourceSha256": "$(shasum -a 256 "$OUT/s06-def-source.f32" | cut -d' ' -f1)",
  "deformedSha256": "$(shasum -a 256 "$OUT/s06-def-deformed.f32" | cut -d' ' -f1)",
  "clockSha256": "$(shasum -a 256 "$OUT/s06-def-clock.f64" | cut -d' ' -f1)",
  "frameSha256": "$(shasum -a 256 "$OUT/s06-def-frame.u32" | cut -d' ' -f1)",
  "metaSha256": "$(shasum -a 256 "$OUT/s06-def-meta.u32" | cut -d' ' -f1)",
  "layoutSha256": "$(shasum -a 256 "$OUT/s06-def-layout.u32" | cut -d' ' -f1)"
}
JSON

echo "s06-deformer: $ARM arm, $GOT events of $COUNT points to $OUT"
