#!/bin/sh
# run.sh — run contour.exe under Wine with its show clock made an input (ctwinmm/WINMM.dll).
#
#   sh productions/contour/work/oracle/run.sh <wallSeconds> <name>
#   CT_HOLD_SECONDS=40 CT_START_SECONDS=39 sh .../run.sh 120 hold40
#   WINEDEBUG_CH=+loaddll,+ddraw SHOTS="30 60" sh .../run.sh 60 door
#
# PURPOSE:    the oracle runner: the pinned exe, unmodified, beside a stand-in WINMM.dll
#             (ctwinmm/, read its header) that reports a modelled play position stepped per frame
#             and fires the decoder's timer on that same clock.
# MODE:       RECORD — writes work/oracle/out/<name>/: trace.log (Wine's WINEDEBUG channels and
#             ctwinmm's own lines, interleaved on one stderr: "[ctwinmm] TICK frame=… playUs=…"
#             cuts it by frame), stdout.log, xvfb.log, shot-<s>.png (the Xvfb root at wall
#             second s), frames/frame-NNNNN.raw (with CT_GRAB_EVERY=n: the front buffer right
#             after Flip NNNNN, rows packed, format in its GRAB line). Judges nothing.
# OBSERVABLE: originals/tbl/contour.exe under Wine 8.0 (i386, emulated) in haujobb-winebox, Mesa
#             llvmpipe behind wined3d; WINEDLLOVERRIDES=winmm=n binds the exe's WINMM imports to
#             ctwinmm. There is deliberately NO ALSA device: if Wine's own winmm were bound, the
#             exe would quit with "crappy sound card detected" (spike1) — the door checks itself.
# UNITS:      wallSeconds (container wall clock, for the run length and shots); CT_* in playUs /
#             playSeconds (ctwinmm.c header).
# LIMITATIONS: shots are taken on the wall clock, so they show whatever frame is current; only a
#             held clock (CT_HOLD_SECONDS) makes a shot's show time known.
# STATUS:     2026-11-30.
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../../../.." && pwd)
SECS=${1:-60}
NAME=${2:-run}
OUT="$HERE/out/$NAME"
EXE="$REPO/originals/tbl/contour.exe"
DLL="$HERE/ctwinmm/WINMM.dll"
[ -f "$EXE" ] || { echo "SKIP  $EXE missing (node tools/fetch/originals.mjs contour)"; exit 77; }
[ -f "$DLL" ] || { echo "build work/oracle/ctwinmm first (see its Makefile)" >&2; exit 2; }
docker info >/dev/null 2>&1 || { echo "SKIP  no docker daemon"; exit 77; }
docker image inspect haujobb-winebox >/dev/null 2>&1 || { echo "SKIP  no haujobb-winebox image (tools/winebox/README.md)"; exit 77; }
rm -rf "$OUT"; mkdir -p "$OUT"
docker run --rm --platform linux/386 \
  -e SECS="$SECS" -e XVFB_SCREEN="${XVFB_SCREEN:-640x480x16}" -e CH="${WINEDEBUG_CH:-+ddraw}" \
  -e SHOTS="${SHOTS:-15 30 60 90 120 180 240}" \
  -e CT_STEP_US="${CT_STEP_US:-20000}" -e CT_FF_STEP_US="${CT_FF_STEP_US:-250000}" \
  -e CT_START_SECONDS="${CT_START_SECONDS:-0}" -e CT_HOLD_SECONDS="${CT_HOLD_SECONDS:--1}" -e CT_TRACE="${CT_TRACE:-1}" -e CT_NO_BARRIER="${CT_NO_BARRIER:-0}" -e CT_LOG_MSG="${CT_LOG_MSG:-0}" \
  -e CT_GRAB_EVERY="${CT_GRAB_EVERY:-0}" -e CT_GRAB_FROM="${CT_GRAB_FROM:-1}" -e CT_GRAB_TO="${CT_GRAB_TO:-2147483647}" -e CT_GRAB_DIR="Z:\\out\\frames" -e CT_D3D_FRAMES="${CT_D3D_FRAMES:-}" \
  -v "$EXE:/demo/contour.exe:ro" -v "$DLL:/demo/WINMM.dll:ro" -v "$OUT:/out" \
  haujobb-winebox sh -c '
    set -u
    [ "$CT_HOLD_SECONDS" = "-1" ] && unset CT_HOLD_SECONDS
    mkdir -p /out/frames
    mkdir -p /tmp/d && cp /demo/contour.exe /demo/WINMM.dll /tmp/d/ && cd /tmp/d
    export WINEPREFIX=/wine WINEDLLOVERRIDES="mscoree=d;mshtml=d;winmm=n" LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe
    Xvfb :0 -screen 0 "$XVFB_SCREEN" -nolisten tcp >/out/xvfb.log 2>&1 & XPID=$!
    export DISPLAY=:0
    i=0; while [ $i -lt 50 ] && ! xdotool search --name . >/dev/null 2>&1; do i=$((i+1)); sleep 0.2; done
    WINEDEBUG="$CH" wine contour.exe >/out/stdout.log 2>/out/trace.log & WPID=$!
    t=0
    for s in $SHOTS; do
      [ $s -gt "$SECS" ] && break
      sleep $((s - t)); t=$s
      xwd -root -display :0 2>/dev/null | xwdtopnm 2>/dev/null | pnmtopng > /out/shot-$s.png 2>/dev/null || true
    done
    sleep $((SECS > t ? SECS - t : 0))
    kill $WPID 2>/dev/null; sleep 2; kill -9 $WPID 2>/dev/null; kill $XPID 2>/dev/null
    true'
echo "--- $NAME ---"
grep -a '\[ctwinmm\]' "$OUT/trace.log" | grep -v TICK | head -20
grep -a '\[ctwinmm\] TICK' "$OUT/trace.log" | tail -1
grep -a -i -E 'crappy|err:|illegal|exception' "$OUT/trace.log" "$OUT/stdout.log" | head -10 || true
