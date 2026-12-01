#!/bin/sh
# dump-s04-raster.sh — FUN_004120bc before/after micro-oracle.
#
# PURPOSE / INVOCATION
#   dump-s04-raster.sh <outdir> [stepMs] [frames] [cpus] [tMinRows] [light]
# MODE        EXTRACT — runs the pinned unpacked production under the injected
#             WINMM instrument and captures ONE call of FUN_004120bc, Section
#             04's field rasteriser: every input it reads, and the whole
#             framebuffer either side of it.
# OBSERVABLE  the 320x200x4 framebuffer BEFORE and AFTER the call, the 0x31f8
#             warp grid AS PASSED, the 0x40000 texture page, the 64 KB blend
#             table at the scratch base that the lit path indexes, the 0x20000
#             word table the texture was built from, the section-local clock T,
#             and a layout record of the sizes and pointer relations the routine
#             depends on.
# UNITS       framebuffer and texture texels are little-endian 0x00RRGGBB, 4
#             bytes each; grid components are 8.16 fixed point in TEXELS of a
#             256x256 page, with component 3 a LIGHT byte in the same 8.16 form;
#             the blend table is 256 rows of 256 bytes indexed [light][channel];
#             the word table is little-endian uint16; T is ROWS, section-local,
#             recorded in raw IEEE-754 bits as well as decimal.
# PAIRING AND COVERAGE  the inputs, the before frame and the after frame are
#             written for ONE intercepted call or not at all, so a reference can
#             be held to `after == raster(before, inputs)` with nothing left to
#             argue about. The call is caught by patching the ONE CALL rel32
#             that reaches FUN_004120bc, so a captured call is a section-04 call
#             by construction rather than by a time window. With `light`
#             non-empty the probe injects a light pattern into the grid for the
#             duration of that one call and restores the original grid straight
#             after, which is the only way to reach the lit (0x0041226a) and
#             saturated (0x0041245f) paths at all: section 04's own grid is
#             unlit on every one of its 1066 nodes.
# VALIDATION  refuses to overwrite an existing output; requires
#             MARK-s04-raster-patched.txt (a patch that did not install is a
#             silent no-op, and dumping nothing would read as "the section was
#             never reached"), MARK-s04-table-caught.txt and
#             MARK-s04-raster-dumped.txt; asserts every dump's exact byte count;
#             asserts out of the layout record that the texture argument really
#             is scratch+0x40000, that the scratch base really is 64 KB aligned,
#             that the grid really is 41x26x12, that the light flag recorded
#             matches the one requested and that a requested injection was read
#             back; asserts that the recorded order is inside section 04 and
#             that a requested tMinRows was really reached. A run that hit the
#             mixer barrier or aborted fails rather than producing a short file.
# FALSE FINDING PREVENTED  a "proof" of the rasteriser taken from a frame whose
#             inputs were not the ones it read. The grid and texture live in
#             buffers the rest of the show reuses, so a dump taken at
#             presentation — as the field probe's is — is the state AFTER the
#             frame, not the state the call consumed. Here the buffers are
#             copied at the call boundary. The second false finding this guards
#             is subtler: a light injection that silently failed would produce a
#             lit-arm dump identical to the control arm, and a reference that
#             only implements the unlit path would reproduce it perfectly.
#             MARK plus layout[10] make that visible.
# LIMITATIONS one call, one instant per run. Byte 3 of the u component selects a
#             256 KB texture PAGE (0x00412205); it is zero at every node section
#             04 produces, and this probe does not inject one, so the page
#             select is dumped as unexercised rather than measured. The injected
#             light is NOT what section 04 computes and is never evidence about
#             section 04's pixels — it is evidence about the ROUTINE. Requires
#             docker and the gitignored unpacked executable and data.dat; exits
#             77 when any of those is absent.
# STATUS      active deterministic runtime probe
set -eu

OUT=${1:?usage: dump-s04-raster.sh <outdir> [stepMs] [frames] [cpus] [tMinRows] [light]}
STEP_MS=${2:-700}
FRAMES=${3:-120}
CPUS=${4:-4}
# Empty means "no clock gate" — the stub applies the gate only when the variable
# is PRESENT, so T = 0 stays a legal request instead of colliding with unset.
T_MIN=${5:-}
# Empty means the CONTROL arm. By value, not by presence: an arm that also
# injects makes the diff between the two arms vacuously empty.
LIGHT=${6:-}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"

[ -f "$DEMO/data.dat" ] || { echo "s04-raster: no data.dat" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "s04-raster: no unpacked executable" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "s04-raster: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "s04-raster: haujobb-winebox:latest absent" >&2; exit 77; }

mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
DUMPS="s04-raster-grid.i32 s04-raster-grid-orig.i32 s04-raster-texture.bgra \
s04-raster-blend.u8 s04-raster-warp.u16 s04-raster-before.bgra \
s04-raster-after.bgra s04-raster-clock.txt s04-raster-layout.u32"
for name in $DUMPS run.json; do
  [ ! -e "$OUT/$name" ] || {
    echo "s04-raster: refusing stale/non-empty output $OUT/$name" >&2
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
[ -s "$BUILD/winmm.dll" ] || { echo "s04-raster: stub did not build" >&2; exit 1; }

IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
# ZILOG_DUMP_S04_FIELD is NOT optional here: it is what installs the
# `operator new` catch for the 0x20000 word table, and it also writes the field
# stage's own dump beside this one, so the two can be cross-checked by hash.
# ZILOG_S04_T_MIN mirrors ZILOG_S04_RASTER_T_MIN so both probes land on the same
# frame.
docker run --rm --platform linux/386 --cpus="$CPUS" \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_S04_FIELD=1 -e ZILOG_S04_T_MIN="$T_MIN" \
  -e ZILOG_DUMP_S04_RASTER=1 -e ZILOG_S04_RASTER_T_MIN="$T_MIN" \
  -e ZILOG_S04_RASTER_LIGHT="$LIGHT" -e ZILOG_DUMP=/out \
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
    # Poll for the LAST file the stub writes, never the first: a partially
    # written set that still hashes is worse than no set at all.
    while [ "$i" -lt 600 ] && [ ! -s /out/s04-raster-layout.u32 ]; do
      sleep 1; i=$((i + 1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-s04-raster-patched.txt MARK-s04-raster-patch-failed.txt \
             MARK-s04-raster-dumped.txt MARK-s04-table-caught.txt \
             MARK-s04-field-dumped.txt MARK-BARRIER-TIMEOUT.txt MARK-ABORT.txt; do
      [ -f "$m" ] && cp "$m" /out/ || true
    done
  '

[ ! -f "$OUT/MARK-BARRIER-TIMEOUT.txt" ] || {
  echo "s04-raster: mixer barrier timed out" >&2; exit 1; }
[ ! -f "$OUT/MARK-ABORT.txt" ] || {
  echo "s04-raster: injected runtime aborted" >&2; exit 1; }
[ ! -f "$OUT/MARK-s04-raster-patch-failed.txt" ] || {
  echo "s04-raster: the CALL at 0x004026f6 did not resolve to 0x004120bc" >&2; exit 1; }
[ -f "$OUT/MARK-s04-raster-patched.txt" ] || {
  echo "s04-raster: the call patch never installed" >&2; exit 1; }
[ -f "$OUT/MARK-s04-table-caught.txt" ] || {
  echo "s04-raster: the 0x20000 word-table allocation was never seen" >&2; exit 1; }
[ -f "$OUT/MARK-s04-raster-dumped.txt" ] || {
  echo "s04-raster: FUN_004120bc was never intercepted, or a write failed" >&2; exit 1; }

for pair in s04-raster-grid.i32:12792 s04-raster-grid-orig.i32:12792 \
            s04-raster-texture.bgra:262144 s04-raster-blend.u8:65536 \
            s04-raster-warp.u16:131072 s04-raster-before.bgra:256000 \
            s04-raster-after.bgra:256000 s04-raster-layout.u32:80; do
  name=${pair%:*}; want=${pair#*:}
  got=$(wc -c < "$OUT/$name" | tr -d ' ')
  [ "$got" -eq "$want" ] || {
    echo "s04-raster: $name is $got bytes, expected $want" >&2; exit 1; }
done

# The layout record, read by INDEX out of the stub's own array. Checking these
# here rather than only in the extractor means a run whose pointer relations do
# not hold never becomes a committed artifact in the first place.
set -- $(od -An -v -tu4 "$OUT/s04-raster-layout.u32" | tr -s ' ' '\n' | grep -v '^$')
L_W=$1; L_H=$2; L_COLS=$3; L_ROWS=$4; L_NODEB=$5; L_GRIDB=$6; L_TEXB=$7
L_BLENDB=$8; L_LIGHT=${10}; L_INJ=${11}; L_CALLS=${12}; L_PRIMARY=${13}
L_TEXOFF=${14}; L_SCRATCHLOW=${15}; L_NODES=${16}; L_ORDER=${17}
[ "$L_W" = 320 ] && [ "$L_H" = 200 ] || {
  echo "s04-raster: framebuffer is ${L_W}x${L_H}" >&2; exit 1; }
[ "$L_COLS" = 41 ] && [ "$L_ROWS" = 26 ] && [ "$L_NODEB" = 12 ] \
  && [ "$L_GRIDB" = 12792 ] && [ "$L_NODES" = 1066 ] || {
  echo "s04-raster: grid layout ${L_COLS}x${L_ROWS}x${L_NODEB} is not 41x26x12" >&2; exit 1; }
[ "$L_TEXB" = 262144 ] && [ "$L_BLENDB" = 65536 ] || {
  echo "s04-raster: texture/blend sizes $L_TEXB/$L_BLENDB" >&2; exit 1; }
[ "$L_TEXOFF" = 262144 ] || {
  echo "s04-raster: the texture argument is scratch+$L_TEXOFF, not scratch+0x40000" >&2
  exit 1; }
[ "$L_SCRATCHLOW" = 0 ] || {
  echo "s04-raster: the scratch base is not 64 KB aligned (low16 = $L_SCRATCHLOW)" >&2
  exit 1; }
if [ -n "$LIGHT" ] && [ "$LIGHT" != 0 ]; then
  [ "$L_LIGHT" = 1 ] || { echo "s04-raster: light was requested and not recorded" >&2; exit 1; }
  [ "$L_INJ" = 1 ] || { echo "s04-raster: the light pattern did not read back" >&2; exit 1; }
else
  [ "$L_LIGHT" = 0 ] || { echo "s04-raster: the control arm recorded an injection" >&2; exit 1; }
  [ "$L_INJ" = 0 ] || { echo "s04-raster: the control arm injected" >&2; exit 1; }
fi
# 19, not 20: this probe is gated by the CALL SITE, which is inside section
# 04's own frame loop, so the tracker order is provenance here and not the
# gate. Section 04 runs from order 19 (its rebase is already in force) through
# order 22; anything outside that band means the site moved.
[ "$L_ORDER" -ge 19 ] && [ "$L_ORDER" -le 22 ] || {
  echo "s04-raster: intercepted at order $L_ORDER, which is not section 04" >&2; exit 1; }

T_GOT=$(awk 'NR==2 {print $7}' "$OUT/s04-raster-clock.txt")
if [ -n "$T_MIN" ]; then
  awk -v got="$T_GOT" -v want="$T_MIN" 'BEGIN { exit !(got + 0 >= want + 0) }' || {
    echo "s04-raster: asked for T >= $T_MIN, captured T = $T_GOT" >&2; exit 1; }
fi

sha() { shasum -a 256 "$1" | cut -d' ' -f1; }
cat > "$OUT/run.json" <<JSON
{
  "tool": "productions/zilog/work/oracle/dump-s04-raster.sh",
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
  "tMinRequested": ${T_MIN:-null},
  "lightInjected": $([ -n "$LIGHT" ] && [ "$LIGHT" != 0 ] && echo true || echo false),
  "callSite": "0x004026f6",
  "callTarget": "0x004120bc",
  "callsBeforeCapture": $L_CALLS,
  "framebufferIsPrimary": $([ "$L_PRIMARY" = 1 ] && echo true || echo false),
  "order": $L_ORDER,
  "T": $T_GOT,
  "gridSha256": "$(sha "$OUT/s04-raster-grid.i32")",
  "gridOrigSha256": "$(sha "$OUT/s04-raster-grid-orig.i32")",
  "textureSha256": "$(sha "$OUT/s04-raster-texture.bgra")",
  "blendSha256": "$(sha "$OUT/s04-raster-blend.u8")",
  "warpSha256": "$(sha "$OUT/s04-raster-warp.u16")",
  "beforeSha256": "$(sha "$OUT/s04-raster-before.bgra")",
  "afterSha256": "$(sha "$OUT/s04-raster-after.bgra")",
  "layoutSha256": "$(sha "$OUT/s04-raster-layout.u32")",
  "clockSha256": "$(sha "$OUT/s04-raster-clock.txt")"
}
JSON

echo "s04-raster: captured FUN_004120bc at order $L_ORDER T=$T_GOT" \
     "(light=${LIGHT:-0}, call #$L_CALLS) to $OUT"
