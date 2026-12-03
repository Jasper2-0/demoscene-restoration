#!/bin/sh
# record-stepped.sh — record a WINDOW of a Sunflower production's show, frame by frame, on a
# stepped clock: the original's call stream at N known instants from ONE container run.
#
#   tools/winebox/record-stepped.sh <production> <fromShowSeconds> <frames> <frameSeconds> <outdir>
#   tools/winebox/record-stepped.sh energia 20 30 0.1 productions/energia/work/oracle/out/s20
#
# PURPOSE / INVOCATION: the call-stream oracle's recorder. bassstub's SUNF_QPC_FRAME freezes
#             QueryPerformanceCounter within a frame and advances it by <frameSeconds> at every
#             wglSwapBuffers, starting at <fromShowSeconds>. The run is traced with apitrace
#             (values, not pointers) and stopped once <frames> frames have been presented.
#             KEYS ARE INPUT: a production that declares prod.json oracle.dialog: false gets NO
#             key presses. Energia's window procedure seeks its clock on keys (Return +5.0 s,
#             arrows ±1.0 s, 0x40e879..0x40e8fa) — the "+15.000 s hold bias" that frame-at.sh
#             compensates for is its own three Return presses, meant for a dialog energia does
#             not have. With no presses its show time IS the stepped clock.
# MODE:       RECORD (needs Docker and the haujobb-winebox image; exits 77 without them).
# OBSERVABLE: every GL call the original makes, in order, per presented frame; the stub's swap
#             log (one `swap frame=N clock=S` line per frame) ties each frame to its instant.
# UNITS:      <fromShowSeconds> is SHOW seconds; <frameSeconds> seconds of show per frame;
#             swap.log's clock is the engine's elapsed clock, = show time with no key presses.
# OUTPUT:     <outdir>/trace.trace (apitrace binary), swap.log, run.json (what was asked).
#             Large and regenerable: keep it under a gitignored path.
# LIMITATIONS: frames presented during startup (before the latch ends) are not counted; the
#             first counted frame is the first one drawn at the start instant.
set -eu
[ $# -ge 5 ] || { echo 'usage: record-stepped.sh <production> <fromShowSeconds> <frames> <frameSeconds> <outdir>' >&2; exit 2; }
PROD=$1; FROM=$2; FRAMES=$3; STEP=$4; OUT=$5
REPO=$(cd "$(dirname "$0")/../.." && pwd)
case "$OUT" in /*) ;; *) OUT="$REPO/$OUT" ;; esac
command -v docker >/dev/null 2>&1 && docker image inspect haujobb-winebox:latest >/dev/null 2>&1 \
  || { echo "SKIP  no docker or no haujobb-winebox image" >&2; exit 77; }
META="$REPO/productions/$PROD/prod.json"
[ -f "$META" ] || { echo "no such production: $PROD" >&2; exit 2; }
CONF=$(node -e '
  const m = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).oracle ?? {};
  if (m.clock !== "qpc-absolute") { console.error("prod.json oracle.clock is not qpc-absolute"); process.exit(2); }
  if (m.dialog !== false) { console.error("record-stepped needs prod.json oracle.dialog: false (no key presses: keys can be input)"); process.exit(2); }
  const clock = Number(process.argv[2]);
  if (!(clock >= 0)) { console.error("bad show time " + process.argv[2]); process.exit(2); }
  console.log("CLOCK=" + clock.toFixed(6) + "\nEXE=" + (m.exe ?? "") + "\nSTUB=" + (m.stub ?? ""));
' "$META" "$FROM") || exit 2
eval "$CONF"
DEMO=${SUNF_DEMO:-$REPO/productions/$PROD/work/src}
[ -d "$DEMO" ] || { echo "no original distribution at $DEMO" >&2; exit 2; }
mkdir -p "$OUT"
printf '{"production":"%s","fromShowSeconds":%s,"fromClockSeconds":%s,"frames":%s,"frameSeconds":%s,"exe":"%s","stub":"%s"}\n' \
  "$PROD" "$FROM" "$CLOCK" "$FRAMES" "$STEP" "$EXE" "$STUB" > "$OUT/run.json"
echo "record $PROD: show $FROM s (clock $CLOCK) + $FRAMES frames x $STEP s -> $OUT"
docker run --rm --platform linux/386 \
  -e SUNF_QPC_FRAME="$STEP" -e SUNF_QPC_FROM="$CLOCK" -e SUNF_TRACE=1 ${SUNF_QPC_LOG:+-e SUNF_QPC_LOG=1} -e FRAMES="$FRAMES" \
  -e SUNF_EXE="$EXE" -e SUNF_STUB="$STUB" -e SECS="${SUNF_SECS:-3600}" \
  -v "$DEMO:/demo:ro" -v "$REPO/tools/winebox:/work:ro" -v "$OUT:/out" \
  haujobb-winebox:latest sh -eu -c '
    STUBBASE=$(basename "$SUNF_STUB")
    rm -rf /tmp/w; cp -r /demo /tmp/w; chmod -R u+w /tmp/w
    for f in /tmp/w/*; do
      [ "$(basename "$f" | tr "[:lower:]" "[:upper:]")" = "$(echo "$STUBBASE" | tr "[:lower:]" "[:upper:]")" ] && rm -f "$f"
    done
    cp "/work/$SUNF_STUB" "/tmp/w/$STUBBASE"
    export WINEPREFIX=/wine LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe MESA_GL_VERSION_OVERRIDE=2.1
    export SUNF_QPC_FREQ=${SUNF_QPC_FREQ:-1000000} WINEDEBUG=-all
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/w
    apitrace trace --api gl -o /tmp/t.trace wine "$SUNF_EXE" >/dev/null 2>/out/swap.raw & WP=$!
    # NO key presses (see the header): the demo window takes keys as clock seeks
    t=0
    while [ "$t" -lt "$SECS" ]; do
      n=$(grep -c "swap frame=" /out/swap.raw 2>/dev/null || true)
      [ "${n:-0}" -ge "$FRAMES" ] && break
      kill -0 $WP 2>/dev/null || break
      sleep 2; t=$((t + 2))
    done
    kill $WP 2>/dev/null || true; sleep 2; kill -9 $WP 2>/dev/null || true
    pkill -9 wine 2>/dev/null || true; sleep 1
    grep "\[bassstub\]" /out/swap.raw > /out/swap.log || true
    rm -f /out/swap.raw
    T=$(find /tmp /tmp/w -maxdepth 1 -name "*.trace" -size +0 2>/dev/null | head -1)
    [ -n "$T" ] || { echo "no trace produced" >&2; exit 1; }
    cp "$T" /out/trace.trace
    echo "frames presented: $(grep -c "swap frame=" /out/swap.log || true) (asked $FRAMES), elapsed ~${t}s"
  ' || { echo "record-stepped: container run failed" >&2; exit 1; }
ls -la "$OUT" | tail -4
