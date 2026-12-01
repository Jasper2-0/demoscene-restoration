#!/bin/sh
# spike.sh — first contact: run contour.exe under Wine and record its DirectDraw / Direct3D calls.
#
#   sh productions/contour/work/oracle/spike.sh [seconds] [name]
#   XVFB_SCREEN=640x480x16 WINEDEBUG_CH=+ddraw,+d3d sh .../spike.sh 90 run2
#
# PURPOSE:    the questions before any oracle can be designed: does the exe start, does a setup
#             dialog block it, which interfaces does it actually call (the GUIDs in .rdata say
#             DirectX 6 — IDirect3D3 — but dxguid.lib links GUIDs nobody uses), what screen mode it
#             asks for, and whether anything renders.
# MODE:       RECORD — writes work/oracle/out/<name>/: ddraw.log (Wine's ddraw/d3d trace channels:
#             every call into ddraw.dll's interfaces, with arguments), stdout.log, xvfb.log,
#             dialog.log, shot-<s>.png (the Xvfb root window at wall-clock second s). Judges nothing.
# OBSERVABLE: the pinned originals/tbl/contour.exe, run by Wine 8.0 (i386, emulated) in the
#             haujobb-winebox image (tools/winebox/Dockerfile.winebox), Mesa llvmpipe behind wined3d.
# UNITS:      wall-clock seconds (the demo's own clock is NOT controlled in this spike).
# LIMITATIONS: wall-clock timing under emulation: frames are slow and their times are not the
#             show's. The oracle with the clock made an input is run.sh (+ ctwinmm/); this
#             spike is kept as the record of what the unhooked original does.
# STATUS:     2026-11-30, spike.
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../../../.." && pwd)
SECS=${1:-60}
NAME=${2:-spike}
OUT="$HERE/out/$NAME"
EXE="$REPO/originals/tbl/contour.exe"
[ -f "$EXE" ] || { echo "SKIP  $EXE missing (node tools/fetch/originals.mjs contour)"; exit 77; }
docker info >/dev/null 2>&1 || { echo "SKIP  no docker daemon"; exit 77; }
docker image inspect haujobb-winebox >/dev/null 2>&1 || { echo "SKIP  no haujobb-winebox image (tools/winebox/README.md)"; exit 77; }
mkdir -p "$OUT"
docker run --rm --platform linux/386 \
  -e SECS="$SECS" -e XVFB_SCREEN="${XVFB_SCREEN:-640x480x16}" -e CH="${WINEDEBUG_CH:-+ddraw}" \
  -v "$EXE:/demo/contour.exe:ro" -v "$OUT:/out" \
  haujobb-winebox sh -c '
    set -u
    # NO SOUND CARD, NO DEMO: with the container'"'"'s missing ALSA device WINMM'"'"'s wave output fails and
    # contour.exe says "crappy sound card detected...quitting now..." (spike1). A null PCM gives
    # Wine'"'"'s winealsa a device that accepts and discards the audio.
    printf "pcm.!default { type null }\nctl.!default { type hw card 0 }\n" > /etc/asound.conf
    mkdir -p /tmp/d && cp /demo/contour.exe /tmp/d/ && cd /tmp/d
    export WINEPREFIX=/wine WINEDLLOVERRIDES="mscoree=d;mshtml=d" LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe
    Xvfb :0 -screen 0 "$XVFB_SCREEN" -nolisten tcp >/out/xvfb.log 2>&1 & XPID=$!
    export DISPLAY=:0
    i=0; while [ $i -lt 50 ] && ! xdotool search --name . >/dev/null 2>&1; do i=$((i+1)); sleep 0.2; done
    WINEDEBUG="$CH" wine contour.exe >/out/stdout.log 2>/out/ddraw.log & WPID=$!
    # a setup dialog, if there is one, gets Return; logged either way
    ( sleep 10; xdotool search --onlyvisible --name "." 2>/dev/null | while read -r w; do
        echo "window $w: $(xdotool getwindowname "$w" 2>/dev/null)"; xdotool windowactivate "$w" 2>/dev/null || true
        xdotool key --window "$w" Return 2>/dev/null || true; done ) >/out/dialog.log 2>&1 &
    t=0
    for s in 8 15 25 40 60 90 120 180 240; do
      [ $s -gt "$SECS" ] && break
      sleep $((s - t)); t=$s
      xwd -root -display :0 2>/dev/null | xwdtopnm 2>/dev/null | pnmtopng > /out/shot-$s.png 2>/dev/null || true
    done
    sleep $((SECS > t ? SECS - t : 0))
    kill $WPID 2>/dev/null; sleep 2; kill -9 $WPID 2>/dev/null; kill $XPID 2>/dev/null
    true'
echo "--- $NAME ---"
wc -l < "$OUT/ddraw.log" | sed 's/^/ddraw.log lines: /'
grep -oE 'ddraw:[a-z0-9_]+' "$OUT/ddraw.log" | sort | uniq -c | sort -rn | head -30
cat "$OUT/dialog.log"
