#!/bin/sh
# frame-at.sh <production> <showSeconds> <out.png>
#
# MODE:       REPORT — prints what it selected and where the PNG landed; exits
#             non-zero only when no frame could be produced.
# OBSERVABLE: ONE rendered frame of the ORIGINAL under Wine/llvmpipe, held at an
#             addressable instant, snapshotted by glretrace from an apitrace
#             recording — no video codec, no capture cadence, aligned by
#             construction.
# UNITS:      the argument is SHOW seconds — LOUDLY: this is the one winebox
#             entry point that does NOT take capture seconds, because its
#             consumer (wine-sweep.mjs) samples the port's own timeline.
#             Passing capture seconds here shifts every comparison by the
#             alignment offset.
# COVERAGE:   selects a SETTLED frame (exe-draw-state.sh's rule: the last frame
#             whose draw count repeats, never frame 0/boundary and never the
#             possibly-truncated final frame). Inside particle parts frames
#             never settle byte-wise (BASS_STUB_NOTES.md: emitters advance per
#             rendered frame at a held clock); the draw-count rule still picks
#             a representative held frame there — which for a PARTICLE part it is
#             not: the population is a function of the frame index alone. Set
#             SUNF_HOLD_FRAMES=N to pin the frame instead of settling on one, and
#             see prod.json oracle.unmeasurableWindows.
#
# Exit: 0 ok, 1 probe/snapshot failed, 2 invocation error, 77 no oracle block.
set -eu
[ $# -ge 3 ] || { echo 'usage: frame-at.sh <production> <showSeconds> <out.png>' >&2; exit 2; }
PROD=$1; SHOW=$2; OUTPNG=$3
# Absolute before the cd: docker -v rejects a relative host path, and the
# failure it prints ("Run 'docker run --help'") names neither the flag nor us.
case "$OUTPNG" in /*) ;; *) OUTPNG="$PWD/$OUTPNG" ;; esac
REPO=$(cd "$(dirname "$0")/../.." && pwd)
cd "$REPO"

# The oracle block says how to address an instant for this production; without
# one there is no wine oracle here (same contract as oracle-at.sh: 77).
CONV=$(node --no-warnings - "$PROD" "$SHOW" <<'JS'
import fs from 'node:fs';
import { parseEnvelope, envelopeTimes } from './shared/sunflower/js/envelope.js';
const [prod, showArg] = process.argv.slice(2);
const show = Number(showArg);
const metaPath = `productions/${prod}/prod.json`;
if (!fs.existsSync(metaPath)) { process.stderr.write(`no such production: ${prod}\n`); process.exit(2); }
if (!Number.isFinite(show) || show < 0) { process.stderr.write(`bad show time: ${showArg}\n`); process.exit(2); }
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
const oracle = meta.oracle;
if (!oracle || (oracle.clock !== 'qpc-absolute' && !oracle.orderEnvelope)) {
  process.stderr.write(`${prod} declares no usable "oracle" block in prod.json\n`);
  process.exit(77);
}
const extra = `EXE=${oracle.exe ?? ''}\nSTUB=${oracle.stub ?? ''}\n`;
if (oracle.clock === 'qpc-absolute') {
  // HOLD = show minus the measured hold bias (prod.json oracle.holdBiasNote);
  // shows at or below the bias are unaddressable by this instrument.
  const bias = Number(oracle.holdBiasSeconds ?? 0);
  const hold = show - bias;
  if (hold <= 0) {
    process.stderr.write(`show ${show.toFixed(3)}s is below the addressable floor `
      + `(holdBiasSeconds ${bias})\n`);
    process.exit(2);
  }
  process.stdout.write(`ORDER=\nHOLD=${hold.toFixed(4)}\n${extra}`);
} else {
  const envPath = `productions/${prod}/${oracle.orderEnvelope}`;
  const t = envelopeTimes(parseEnvelope(fs.readFileSync(envPath, 'utf8'), oracle.orderEnvelope));
  let o = 0;
  for (let i = 0; i < t.length; i++) if (t[i] <= show) o = i;
  process.stdout.write(`ORDER=${o}\nHOLD=${(show - t[o]).toFixed(4)}\n${extra}`);
}
JS
)
RC=$?
[ "$RC" -eq 0 ] || exit "$RC"
eval "$CONV"

DEMO=${SUNF_DEMO:-$REPO/productions/$PROD/work/src}
[ -d "$DEMO" ] || { echo "no original distribution at $DEMO (set SUNF_DEMO)" >&2; exit 2; }
OUT=$(dirname "$OUTPNG"); mkdir -p "$OUT"
BASE=$(basename "$OUTPNG")
SECS=${SUNF_SECS:-80}

echo "show ${SHOW}s -> order ${ORDER:-<none>} hold ${HOLD}s  (${EXE:-wONDEr.exe})"

# One container run per instant: record with apitrace under the held clock,
# pick the settled frame from the dump, snapshot exactly that frame's swap.
# wine-sweep.mjs caches the PNGs precisely because each one costs a run.
docker run --rm --platform linux/386 \
  -e SUNF_QPC_HOLD="$HOLD" ${ORDER:+-e SUNF_ORDER="$ORDER" -e SUNF_ORDER_STEP=0} \
  ${EXE:+-e SUNF_EXE="$EXE"} ${STUB:+-e SUNF_STUB="$STUB"} -e SECS="$SECS" -e BASE="$BASE" ${SUNF_HOLD_FRAMES:+-e SUNF_HOLD_FRAMES="$SUNF_HOLD_FRAMES"} \
  -v "$DEMO:/demo:ro" -v "$REPO/tools/winebox:/work:ro" -v "$OUT:/out" \
  haujobb-winebox:latest sh -eu -c '
    EXE=${SUNF_EXE:-wONDEr.exe}; STUB=${SUNF_STUB:-fsoundstub/FSOUND.DLL}
    rm -rf /tmp/w; cp -r /demo /tmp/w; chmod -R u+w /tmp/w
    STUBBASE=$(basename "$STUB")
    for f in /tmp/w/*; do
      [ "$(basename "$f" | tr "[:lower:]" "[:upper:]")" = "$(echo "$STUBBASE" | tr "[:lower:]" "[:upper:]")" ] && rm -f "$f"
    done
    cp "/work/$STUB" "/tmp/w/$STUBBASE"
    export WINEPREFIX=/wine LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe MESA_GL_VERSION_OVERRIDE=2.1
    export SUNF_QPC=0 SUNF_QPC_STEP=0 SUNF_QPC_FREQ=${SUNF_QPC_FREQ:-1000000}
    export WINEDEBUG=-all
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/w
    apitrace trace --api gl -o /tmp/t.trace wine "$EXE" >/dev/null 2>/tmp/trace.err & WP=$!
    ( sleep 8; for i in 1 2 3; do
        xdotool search --onlyvisible --name "." 2>/dev/null | while read -r w; do
          xdotool windowactivate "$w" 2>/dev/null || true
          xdotool key --window "$w" Return 2>/dev/null || true; done
        sleep 3; done ) >/dev/null 2>&1 &
    sleep "$SECS"
    kill $WP 2>/dev/null || true; sleep 2; kill -9 $WP 2>/dev/null || true
    pkill -9 wine 2>/dev/null || true; sleep 1
    T=$(find /tmp /tmp/w -maxdepth 1 -name "*.trace" -size +0 2>/dev/null | head -1)
    [ -n "$T" ] || { echo "no trace produced" >&2; tail -3 /tmp/trace.err >&2 || true; exit 1; }
    # Frame table: draw counts per frame (settle rule) and each frame-ending
    # swap call number (snapshot address), from ONE dump pass.
    apitrace dump "$T" 2>/dev/null | awk "
      /glVertex[234]f/ { n++; next }
      /glBegin\\(/     { n=0; next }
      /glEnd\\(\\)/    { if (n>0) d++; n=0; next }
      /SwapBuffers/    { printf \"%s %d\\n\", \$1, d; d=0 }
    " > /tmp/frames.txt
    F=$(wc -l < /tmp/frames.txt)
    [ "$F" -ge 3 ] || { echo "only $F swap(s) recorded — not enough to settle" >&2; exit 1; }
    # SUNF_HOLD_FRAMES pins WHICH frame is snapshotted instead of settling on one.
    # The settle rule is meaningless inside a particle part: those systems advance
    # once per RENDERED frame at a held clock, so the population is a function of the
    # frame index and nothing else. Measured on the energia mode 4 compositor: one show time
    # gives a 1428-index draw in an 11-frame run and 17352 in a 61-frame run. Picking
    # "the last frame whose draw count repeats" there picks whatever the run happened
    # to reach, which is why prod.json declares those ranges unmeasurable.
    #
    # To make one measurable, ask for the frame real playback would have reached:
    # about (show seconds - part start) * framerate. The run must be long enough to
    # produce it, and this fails loudly rather than silently substituting a nearer one.
    if [ -n "${SUNF_HOLD_FRAMES:-}" ]; then
      [ "$F" -ge "$SUNF_HOLD_FRAMES" ] || {
        echo "SUNF_HOLD_FRAMES=$SUNF_HOLD_FRAMES but only $F frame(s) recorded — raise SUNF_SECS" >&2
        exit 1; }
      HELD=$(awk -v want="$SUNF_HOLD_FRAMES" "NR==want{print \$1, NR}" /tmp/frames.txt)
    else
      HELD=$(awk "BEGIN{best=0} {c[NR]=\$2; call[NR]=\$1}
        END{ for(i=2;i<NR;i++) if(c[i]>0 && c[i]==c[i-1]) best=i
             if(!best) best=NR-1; print call[best], best }" /tmp/frames.txt)
    fi
    CALL=$(echo "$HELD" | cut -d" " -f1); IDX=$(echo "$HELD" | cut -d" " -f2)
    echo "${SUNF_HOLD_FRAMES:+pinned }frame $IDX of $F (swap call $CALL)"
    glretrace --snapshot="$CALL" --snapshot-prefix=/tmp/snap "$T" >/dev/null 2>/tmp/retrace.err || true
    S=$(find /tmp -maxdepth 1 -name "snap*.png" | head -1)
    [ -n "$S" ] || { echo "glretrace produced no snapshot" >&2; tail -3 /tmp/retrace.err >&2 || true; exit 1; }
    cp "$S" "/out/$BASE"
  ' || { echo "frame-at: container run failed" >&2; exit 1; }
[ -s "$OUTPNG" ] || { echo "frame-at: no PNG at $OUTPNG" >&2; exit 1; }
echo "wrote $OUTPNG"
