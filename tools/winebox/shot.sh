#!/bin/sh
# shot.sh <exe> <pos_ms> <outdir> [seconds] [grab_after]
#
# MODE:       EXTRACT — writes a PNG of the ORIGINAL's own output. It judges nothing.
# OBSERVABLE: the Xvfb root framebuffer while the demo runs with its clock pinned.
# UNITS:      the position argument is SHOW milliseconds, as bassstub takes it.
#
# WHY THIS EXISTS. Every finding in the Haujobb campaign so far came from the CALL
# STREAM — what the program asked GL to do — because there was no way to see what it
# actually drew. The apitrace route (glretrace --snapshot) SEGFAULTS under qemu-i386
# in this image, and tools/winebox/frame-at.sh needs a prod.json `oracle` block that no
# Haujobb production has. Grabbing the live framebuffer sidesteps both.
#
# THE CLOCK MUST BE FROZEN, NOT CREEPING — and getting this wrong makes the tool lie.
# bassstub freezes the BASS position at <pos_ms> and patches GetTickCount. HJB_TICK_STEP
# defaults to 0 here, which is the whole point: the grab is then AT <pos_ms>. An earlier
# version defaulted to 1, so the tick advanced a millisecond per call and by the time the
# frame was grabbed — a couple of minutes of wall clock later — the show was far past the
# position it claimed to be at. The picture still looked plausible, which is exactly why
# it was worth catching: a mismatched instant compared against a port renders as a
# brightness or content difference and reads as a defect.
#
# The tension with record-gl.sh is real. A recording wants MANY frames and so needs a
# nonzero step, because the engine's frame loop spins until the millisecond changes and
# a fully frozen tick never lets it advance. A screenshot wants ONE frame at a known
# instant. BASS_STUB_NOTES.md records that Genoaux renders 29 frames with both clocks
# frozen, so step 0 is sufficient here; if a production renders nothing at 0, raise it
# and treat the grab as approximate rather than addressable.
#
# GRAB LATE, NOT EARLY. The first frames render before the effect state has advanced
# and read as a rest pose whatever the pinned time is. `grab_after` defaults to most of
# the window. With the tick frozen this costs nothing: later frames are the same instant,
# just further into the engine's own settling.
set -eu
EXE=${1:?usage: shot.sh <exe> <pos_ms> <outdir> [seconds] [grab_after]}
POS=$2; OUT=$3; SECS=${4:-240}; GRAB=${5:-$((SECS - 30))}
mkdir -p "$OUT"

rm -rf /tmp/s; cp -r "$(dirname "$EXE")" /tmp/s; chmod -R u+w /tmp/s
[ -f /work/bassstub/BASS.DLL ] && cp /work/bassstub/BASS.DLL /tmp/s/BASS.DLL

export WINEPREFIX=/wine LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe
export MESA_GL_VERSION_OVERRIDE=2.1 WINEDEBUG=-all
export HJB_POS_MS="$POS" HJB_POS_STEP_MS=0 HJB_TRACE=1
export HJB_TICKS="${HJB_TICKS:-$POS}" HJB_TICK_STEP="${HJB_TICK_STEP:-0}"

Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 &
XP=$!
export DISPLAY=:0
sleep 3

cd /tmp/s
wine "$(basename "$EXE")" >"$OUT/stdout.log" 2>"$OUT/stderr.log" &
WP=$!

# The setup dialog blocks until something presses it. Logged either way, so a run that
# never got past it is visible in the output rather than silently black.
( sleep 10
  for i in 1 2 3; do
    xdotool search --onlyvisible --name '.' 2>/dev/null | while read -r w; do
      xdotool windowactivate "$w" 2>/dev/null || true
      xdotool key --window "$w" Return 2>/dev/null || true
    done
    sleep 4
  done ) >"$OUT/dialog.log" 2>&1 &

sleep "$GRAB"
# The root window, so this works whether the demo is windowed or fullscreen.
xwd -root -display :0 2>/dev/null > "$OUT/shot.xwd" || true
sleep 2
kill -9 $WP 2>/dev/null || true
kill $XP 2>/dev/null || true

if [ -s "$OUT/shot.xwd" ]; then
  xwdtopnm < "$OUT/shot.xwd" 2>/dev/null | pnmtopng > "$OUT/shot.png" 2>/dev/null || true
  rm -f "$OUT/shot.xwd"
fi
[ -s "$OUT/shot.png" ] && echo "shot.sh: wrote $OUT/shot.png at pos=$POS ms" \
  || { echo "shot.sh: no screenshot produced" >&2; exit 1; }
