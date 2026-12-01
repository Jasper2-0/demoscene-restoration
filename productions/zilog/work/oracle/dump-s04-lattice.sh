#!/bin/sh
# dump-s04-lattice.sh — Section 04 lattice + row-filter runtime state dump.
#
# PURPOSE / INVOCATION
#   dump-s04-lattice.sh <outdir> [stepMs] [frames] [cpus] [tMinRows] [orderLo] [orderHi]
# MODE        EXTRACT — runs the pinned unpacked production under the injected
#             WINMM instrument and writes, for ONE frame of Section 04, both of
#             the passes this unit owns: the fixed 2D lattice that calls
#             FUN_004152e2 at 0x0040283e, and the 200-row filter that calls
#             FUN_00411b87 at 0x00402b00.
# OBSERVABLE  every (x, y, size, byte, falloffOffset, isPrimary, mulOffset,
#             index) tuple the lattice passes FUN_004152e2 that frame; the 200
#             int32 row offsets the root built; the two 64 KB byte tables the
#             blob reads (scratch+0x20000 as passed, scratch+0x10000 from the
#             global 0x0041f1ac); whole 320x200 framebuffers before and after
#             the lattice pass and before and after the row pass, plus the row
#             pass's source; and the clock the frame ran at.
# UNITS       x, y and size are 24.8 FIXED POINT in framebuffer pixels — the
#             root multiplies by 256.0 before `_ftol`. byte is an 8-bit
#             zilog2.gfx sample. Row offsets are a plain span COUNT in pixels.
#             T is ROWS, section-local, as a double, recorded in raw IEEE-754
#             bits as well as decimal; moduleSeconds is SECONDS, absolute, and
#             is what the row pass's fade ramp is a function of. Framebuffers
#             are little-endian 0x00RRGGBB (decode bgr0; byte 3 is padding).
# PAIRING AND COVERAGE  the lattice log, the row offsets and all five
#             framebuffers come from ONE frame or the dump does not happen: the
#             probe latches the presented-frame counter at its first intercepted
#             blob and refuses every event that does not carry it. Both call
#             sites are patched or neither, so a lattice with no row filter is
#             a MARK-s04-lattice-patch-failed.txt and not a short dump. The
#             falloff table is copied FROM THE POINTER THE CALL PASSED, not from
#             a scratch offset, so a table at an unexpected address is visible
#             as a mismatching offset word rather than silently substituted.
# VALIDATION  refuses to overwrite an existing output; requires
#             MARK-s04-lattice-patched.txt and MARK-s04-lattice-dumped.txt;
#             asserts every dump's exact byte count; asserts that the recorded
#             order really is inside the requested window; asserts that a run
#             whose recorded order is >= 21 carries the row-filter files and
#             one below 21 does not. A run that reached the mixer barrier or
#             aborted fails rather than producing a short file.
# FALSE FINDING PREVENTED  a "before" framebuffer that is not the one the pass
#             started from. The lattice's own callee mutates the framebuffer in
#             place, so a snapshot taken at presentation — the only place the
#             other section-04 probes could take one — has the mesh pass, the
#             overlays and the cue rectangle drawn over it. Bracketing the pass
#             at its own call site is the only way a reference can be asked to
#             reproduce the pass and nothing else. The second false finding this
#             prevents is a row-offset array read from the wrong frame: the root
#             rebuilds all 200 every frame from T, so an array paired with a
#             neighbouring frame's T looks plausible and is wrong everywhere.
# LIMITATIONS one frame, one instant, per run. This is not a per-frame trace and
#             says nothing about how the lattice evolves. It does not dump
#             zilog2.gfx: the byte value is logged per call and the reference is
#             expected to derive it from the ORIGINAL asset, which is the point.
#             It does not record the lattice's loop counters — they are the
#             reading under test. tMinRows selects an instant, it does not
#             command one: the reachable T values are whatever the virtual clock
#             lands on at stepMs, so the recorded T is the first one at or past
#             the request and run.json carries both numbers.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-s04-lattice.sh <outdir> [stepMs] [frames] [cpus] [tMinRows] [orderLo] [orderHi]}
STEP_MS=${2:-700}
FRAMES=${3:-120}
CPUS=${4:-4}
# Empty means "no clock gate" — the stub applies the gate only when the variable
# is PRESENT, so T = 0 stays a legal request instead of colliding with unset.
T_MIN=${5:-}
ORDER_LO=${6:-19}
ORDER_HI=${7:-22}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "s04-lattice: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "s04-lattice: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "s04-lattice: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "s04-lattice: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
for name in s04-lattice-layout.u32 s04-lattice-calls.u32 s04-lattice-clock.txt \
            s04-lattice-before.bgra s04-lattice-after.bgra run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "s04-lattice: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "s04-lattice: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_S04_LATTICE=1 -e ZILOG_S04L_T_MIN="$T_MIN" \
  -e ZILOG_S04L_ORDER_LO="$ORDER_LO" -e ZILOG_S04L_ORDER_HI="$ORDER_HI" \
  -e ZILOG_DUMP=/out \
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
    # 600, not 300: a tMinRows request waits out every frame before the chosen
    # instant, and the mixer barrier makes each one cost real seconds.
    while [ "$i" -lt 600 ] && [ ! -s /out/s04-lattice-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-s04-lattice-patched.txt MARK-s04-lattice-patch-failed.txt \
             MARK-s04-lattice-dumped.txt MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "s04-lattice: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "s04-lattice: injected runtime aborted" >&2; exit 1; }
[ ! -f "$OUT/MARK-s04-lattice-patch-failed.txt" ] || {
  echo "s04-lattice: a CALL rel32 did not hold the target it names" >&2; exit 1; }
[ -f "$OUT/MARK-s04-lattice-patched.txt" ] || {
  echo "s04-lattice: the two call sites were never patched" >&2; exit 1; }
[ -f "$OUT/MARK-s04-lattice-dumped.txt" ] || {
  echo "s04-lattice: section 04 was never reached, or a write failed" >&2; exit 1; }
for pair in s04-lattice-layout.u32:96 s04-lattice-falloff.u8:65536 \
            s04-lattice-mul.u8:65536 s04-lattice-before.bgra:256000 \
            s04-lattice-after.bgra:256000; do
  name=${pair%:*}; want=${pair#*:}
  got=$(wc -c < "$OUT/$name" | tr -d ' ')
  [ "$got" -eq "$want" ] || {
    echo "s04-lattice: $name is $got bytes, expected $want" >&2; exit 1; }
done
ORDER=$(awk 'NR==2 {print $2}' "$OUT/s04-lattice-clock.txt")
ROW=$(awk 'NR==2 {print $3}' "$OUT/s04-lattice-clock.txt")
T_GOT=$(awk 'NR==2 {print $7}' "$OUT/s04-lattice-clock.txt")
[ "$ORDER" -ge "$ORDER_LO" ] && [ "$ORDER" -le "$ORDER_HI" ] || {
  echo "s04-lattice: dumped at order $ORDER, outside $ORDER_LO..$ORDER_HI" >&2
  exit 1; }
# The row filter is gated at `CMP dword [0x0041f1d4],0x15` (0x00402a28). A run
# that says otherwise has either mis-sampled the order or mis-paired the frame,
# and both are worse than a missing file.
if [ "$ORDER" -ge 21 ]; then
  HAS_ROWS=1
  for pair in s04-lattice-rowoffsets.i32:800 s04-lattice-rows-src.bgra:256000 \
              s04-lattice-rows-before.bgra:256000 \
              s04-lattice-rows-after.bgra:256000; do
    name=${pair%:*}; want=${pair#*:}
    got=$(wc -c < "$OUT/$name" 2>/dev/null | tr -d ' ' || echo 0)
    [ "$got" -eq "$want" ] || {
      echo "s04-lattice: order $ORDER but $name is ${got:-absent}, expected $want" >&2
      exit 1; }
  done
else
  HAS_ROWS=0
  [ ! -e "$OUT/s04-lattice-rowoffsets.i32" ] || {
    echo "s04-lattice: order $ORDER ran the row filter, which is below its gate" >&2
    exit 1; }
fi
if [ -n "$T_MIN" ]; then
  # The gate lives in the stub; this re-checks its effect from the artifact, so
  # a stub built without the gate cannot hand back the default instant while
  # run.json claims a chosen one.
  awk -v got="$T_GOT" -v want="$T_MIN" 'BEGIN { exit !(got + 0 >= want + 0) }' || {
    echo "s04-lattice: asked for T >= $T_MIN, dumped T = $T_GOT" >&2; exit 1; }
fi
CALLS=$(wc -c < "$OUT/s04-lattice-calls.u32" | tr -d ' ')
CALLS=$((CALLS / 32))

cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-s04-lattice.sh",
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
  "tMinRequested": ${T_MIN:-null},
  "orderLo": $ORDER_LO,
  "orderHi": $ORDER_HI,
  "order": $ORDER,
  "row": $ROW,
  "T": $T_GOT,
  "hasRowFilter": $HAS_ROWS,
  "blobCalls": $CALLS,
  "layoutSha256": "$(shasum -a 256 "$OUT/s04-lattice-layout.u32" | cut -d' ' -f1)",
  "callsSha256": "$(shasum -a 256 "$OUT/s04-lattice-calls.u32" | cut -d' ' -f1)",
  "falloffSha256": "$(shasum -a 256 "$OUT/s04-lattice-falloff.u8" | cut -d' ' -f1)",
  "mulSha256": "$(shasum -a 256 "$OUT/s04-lattice-mul.u8" | cut -d' ' -f1)",
  "beforeSha256": "$(shasum -a 256 "$OUT/s04-lattice-before.bgra" | cut -d' ' -f1)",
  "afterSha256": "$(shasum -a 256 "$OUT/s04-lattice-after.bgra" | cut -d' ' -f1)",
  "rowOffsetsSha256": $( [ "$HAS_ROWS" -eq 1 ] && printf '"%s"' "$(shasum -a 256 "$OUT/s04-lattice-rowoffsets.i32" | cut -d' ' -f1)" || echo null ),
  "rowsSrcSha256": $( [ "$HAS_ROWS" -eq 1 ] && printf '"%s"' "$(shasum -a 256 "$OUT/s04-lattice-rows-src.bgra" | cut -d' ' -f1)" || echo null ),
  "rowsBeforeSha256": $( [ "$HAS_ROWS" -eq 1 ] && printf '"%s"' "$(shasum -a 256 "$OUT/s04-lattice-rows-before.bgra" | cut -d' ' -f1)" || echo null ),
  "rowsAfterSha256": $( [ "$HAS_ROWS" -eq 1 ] && printf '"%s"' "$(shasum -a 256 "$OUT/s04-lattice-rows-after.bgra" | cut -d' ' -f1)" || echo null ),
  "clockSha256": "$(shasum -a 256 "$OUT/s04-lattice-clock.txt" | cut -d' ' -f1)"
}
JSON

echo "s04-lattice: dumped $CALLS blob calls, rowFilter=$HAS_ROWS, T=$T_GOT at order $ORDER to $OUT"
