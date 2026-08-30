#!/bin/sh
# shot.sh — one PNG of the ORIGINAL zilog running under Wine.
#
# PURPOSE / INVOCATION
#   productions/zilog/work/oracle/shot.sh <outdir> [seconds] [grab_after]
# MODE        EXTRACT — writes a PNG of the original's own output. It judges
#             nothing and asserts nothing.
# OBSERVABLE  the Xvfb root framebuffer, cropped to the demo's own 320x200
#             window, while zilog_win32.exe runs under Wine in the winebox
#             container.
# UNITS       WALL-CLOCK seconds from process start. This tool is NOT
#             addressable by show time -- see LIMITATIONS.
# STATUS      experimental (spike, 2026-08-30). Superseded once the clock stub
#             and the ddraw Flip recorder land; see README.md in this directory.
#
# WHY THIS EXISTS. Zilog had no executable oracle of any kind: every claim about
# the port rested on the instruction stream, and PIPELINE.md still records that
# no section is pixel-adopted. tools/winebox/ is built around GL call streams
# (WINEDEBUG=+opengl, apitrace), which a software rasterizer never touches. This
# is the first route to the original's PIXELS.
#
# TWO THINGS HAD TO BE SOLVED AND BOTH ARE LOAD-BEARING:
#
#  1. A NULL ALSA DEVICE, or the demo divides by zero before drawing anything.
#     With no sound card the mixer init at 0x00407524 takes its `TEST EAX,EAX /
#     JNZ 0x004075c8` early-out, so [0x004272e4] is never written, and
#     FUN_004071ec's `IDIV dword ptr [0x004272e4]` at 0x004071f3 faults. The
#     audio cannot merely be disabled: zilog's show clock IS the MiniFMOD
#     millisecond count, so a silent card is required but a missing one is fatal.
#
#  2. A WINE VIRTUAL DESKTOP, or ddraw cannot hand it a usable surface and the
#     COM call at 0x00405ca4 (`MOV ECX,[EAX]` / `CALL [ECX+0x6c]`, i.e.
#     IDirectDrawSurface::Restore) faults on a null interface.
#
# With both, the demo runs windowed at exactly 320x200 and Wine's own ddraw
# channel reports `ddraw_surface1_Flip` once per frame -- which is the
# presentation call a recorder must hook, named by the runtime rather than
# guessed.
#
#  3. THE SETUP DIALOG MUST BE PRESSED. zilog opens a 162x145 window titled
#     "zilog by sunflower - setup" and waits. An earlier revision of this file
#     dropped the keypress loop and still exited 0, having written a perfectly
#     valid PNG of the empty Wine desktop -- the demo had never started. The
#     window search below therefore requires a window that is EXACTLY 320x200
#     and fails when there is none, rather than trusting a fixed crop origin.
#
# LIMITATIONS  ONE PNG PER CONTAINER RUN, and the clock is free-running: the
#             grab lands wherever wall-clock puts it, which is NOT the same as
#             an instant a port can be asked to render. Do not compare a port
#             frame against this and call the difference a defect. Making it
#             addressable needs the waveOutGetPosition/GetTickCount stub, which
#             is the next piece of work.
#             The window search takes the FIRST 320x200 window; Wine's virtual
#             desktop adopts the demo's size, so two windows match and both sit
#             at the same origin. If that ever stops being true the crop origin
#             becomes ambiguous and this must select by name instead.
set -eu
OUT=${1:?usage: shot.sh <outdir> [seconds] [grab_after]}
SECS=${2:-70}
GRAB=${3:-55}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
[ -f "$DEMO/zilog_win32.exe" ] || {
  echo "shot.sh: no original at $DEMO — run node tools/fetch/originals.mjs zilog" >&2
  exit 77
}
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)

docker run --rm --platform linux/386 \
  -e GRAB="$GRAB" -e SECS="$SECS" \
  -v "$DEMO:/demo:ro" -v "$OUT:/out" \
  haujobb-winebox:latest sh -eu -c '
    printf "pcm.!default { type null }\nctl.!default { type null }\n" > /etc/asound.conf
    rm -rf /tmp/z; cp -r /demo /tmp/z; chmod -R u+w /tmp/z
    export WINEPREFIX=/wine WINEDEBUG=-all
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/z
    wine explorer /desktop=zbox,1024x768 zilog_win32.exe \
      >/out/stdout.log 2>/out/stderr.log & WP=$!
    # Press the setup dialog. Logged, so a run that never got past it is visible
    # in the output rather than silently returning a picture of the desktop.
    ( sleep 8
      for i in 1 2 3 4; do
        for w in $(xdotool search --onlyvisible --name "." 2>/dev/null); do
          xdotool windowactivate "$w" 2>/dev/null || true
          xdotool key --window "$w" Return 2>/dev/null || true
        done
        sleep 5
      done ) >/out/dialog.log 2>&1 &
    sleep "$GRAB"
    # Ask xdotool for the rect; never infer it from where the bright pixels are,
    # and never assume the origin -- the setup dialog is also called "zilog".
    for w in $(xdotool search --onlyvisible --name "." 2>/dev/null); do
      xdotool getwindowgeometry --shell "$w" 2>/dev/null | tr "\n" " "
      printf "\tname=%s\n" "$(xdotool getwindowname "$w" 2>/dev/null || echo ?)"
    done > /out/geometry.txt 2>/dev/null || true
    RECT=$(sed -n "s/.*X=\([0-9]*\) Y=\([0-9]*\) WIDTH=320 HEIGHT=200 .*/\1 \2/p" \
      /out/geometry.txt | head -1)
    xwd -root -display :0 2>/dev/null > /tmp/s.xwd || true
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    if [ -z "$RECT" ]; then
      echo "shot.sh: no 320x200 demo window — the setup dialog was not dismissed" >&2
      exit 1
    fi
    set -- $RECT
    [ -s /tmp/s.xwd ] && xwdtopnm < /tmp/s.xwd 2>/dev/null \
      | pnmcut -left "$1" -top "$2" -width 320 -height 200 2>/dev/null \
      | pnmtopng > /out/shot.png 2>/dev/null || true
    echo "shot.sh: demo window at $1,$2"
  '

[ -s "$OUT/shot.png" ] || { echo "shot.sh: no screenshot produced" >&2; exit 1; }
echo "shot.sh: wrote $OUT/shot.png (grab at ${GRAB}s wall clock — NOT an addressable show instant)"
[ -s "$OUT/geometry.txt" ] && sed 's/^/  /' "$OUT/geometry.txt"
