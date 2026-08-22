#!/bin/sh
# sunf-probe.sh <order> <outdir> [seconds]
# Run a Sunflower demo with a stub sound DLL, show time pinned by the stub.
#
# PARAMETERIZED (2026-08-22), not duplicated per production:
#   SUNF_EXE    executable to run              (default wONDEr.exe)
#   SUNF_STUB   stub DLL, relative to /work    (default fsoundstub/FSOUND.DLL)
#   <order>     module order to freeze; pass "" for productions whose clock has
#               no order table (energia: QPC-absolute, SUNF_QPC_HOLD is the
#               whole address; the stub ignores SUNF_ORDER anyway).
#
# WHAT /demo MUST CONTAIN: the ORIGINAL DISTRIBUTION, not the unpacked data.
# wONDEr.exe opens WON.DER at runtime, so a directory holding the 78 files that
# were unpacked OUT of WON.DER is missing the only file the demo actually reads.
# It then puts up a "File systema error" dialog, and dismissing that kills it —
# which looks exactly like a Wine crash and cost most of a day being read as one.
# For wonder that means work/src: wONDEr.exe, FSOUND.DLL and WON.DER together.
# For energia: Energia_FIXED.exe, bass.dll, demo.dat and the MP3 together.
#
# The screen stays 1024x768x24: energia hangs before BASS_Init on a 640x480
# desktop (no matchable display mode), and every production accepts this one.
set -eu
ORDER=$1; OUT=$2; SECS=${3:-60}
EXE=${SUNF_EXE:-wONDEr.exe}
STUB=${SUNF_STUB:-fsoundstub/FSOUND.DLL}
rm -rf /tmp/w; cp -r /demo /tmp/w; chmod -R u+w /tmp/w
# Replace EVERY case-variant of the stub's name: the distribution may ship the
# real DLL as bass.dll while the stub is BASS.DLL, and Wine finds either — so a
# leftover original beside the stub is a coin toss over which one loads.
STUBBASE=$(basename "$STUB")
for f in /tmp/w/*; do
  [ "$(basename "$f" | tr '[:lower:]' '[:upper:]')" = "$(echo "$STUBBASE" | tr '[:lower:]' '[:upper:]')" ] && rm -f "$f"
done
cp "/work/$STUB" "/tmp/w/$STUBBASE"                  # local DLL wins
mkdir -p "$OUT"
export WINEPREFIX=/wine LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe
export SUNF_TRACE=1
# An order is only an input where the production has an order table.
if [ -n "$ORDER" ]; then
  export SUNF_ORDER="$ORDER" SUNF_ORDER_STEP=0
fi
# Wonder and energia read QueryPerformanceCounter, not GetTickCount — pin it.
export SUNF_QPC="${SUNF_QPC:-0}" SUNF_QPC_STEP="${SUNF_QPC_STEP:-0}" SUNF_QPC_FREQ="${SUNF_QPC_FREQ:-1000000}"
Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
export DISPLAY=:0; sleep 3
cd /tmp/w
WINEDEBUG=+opengl wine "$EXE" >/dev/null 2>"$OUT/gl.log" & WP=$!
( sleep 8; for i in 1 2 3; do
    xdotool search --onlyvisible --name '.' 2>/dev/null | while read -r w; do
      xdotool windowactivate "$w" 2>/dev/null || true
      xdotool key --window "$w" Return 2>/dev/null || true; done
    sleep 3; done ) >/dev/null 2>&1 &
sleep "$SECS"
kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
grep -E '\[(fsoundstub|bassstub)\]' "$OUT/gl.log" | head -6 | sed 's/^/  /'
CALLS=$(grep -c 'trace:opengl:' "$OUT/gl.log" || true)
FRAMES=$(grep -c 'opengl:glClear ' "$OUT/gl.log" || true)
echo "  order=${ORDER:-<none>} calls=$CALLS frames=$FRAMES"
# A run that drew nothing is a FAILED run, not a run with a small number in it.
# This previously printed "calls=0 frames=0" and exited 0, so a broken /demo was
# indistinguishable from a demo that legitimately drew nothing.
if [ "$CALLS" -eq 0 ] || [ "$FRAMES" -eq 0 ]; then
  echo "  FAILED: no GL calls recorded. Check that /demo holds the original" >&2
  echo "  distribution (exe + its data archive), not unpacked contents:" >&2
  ls /demo | head -8 | sed 's/^/    /' >&2
  grep -iE "error|Unhandled|illegal" "$OUT/gl.log" | head -3 | sed 's/^/    /' >&2
  exit 1
fi
# MANDATORY hold-took check (wine-oracle plan, phase 2.2): with SUNF_QPC_HOLD
# set, late frames must be the SAME held instant and must DIFFER from the
# boundary frame — a hold that silently failed reproduces the boundary frame
# forever, which looks exactly like a successful run with a wrong answer in it.
# "Same instant" is measured in call counts, not bytes: per-frame simulation
# runs even at a held clock on BOTH Sunflower engines (energia's particle
# emitters append +12 calls/frame in compositor mode 2; wonder varies ~1.6%
# at a held order+hold). Byte- or prefix-identical is reported when true, but
# the failing conditions are boundary reproduction and >5% frame-size drift —
# the two shapes a failed hold actually takes.
if [ -n "${SUNF_QPC_HOLD:-}" ] && [ "$FRAMES" -ge 8 ]; then
  for N in 5 7; do
    F=$((FRAMES - 8 + N))
    grep 'trace:opengl:' "$OUT/gl.log" | awk -v n="$F" '/opengl:glClear /{f++} f==n' \
      | sed 's/^.*opengl://' > "/tmp/hold_$N.txt"
  done
  L5=$(wc -l < /tmp/hold_5.txt); L7=$(wc -l < /tmp/hold_7.txt)
  PFX=$(cmp /tmp/hold_5.txt /tmp/hold_7.txt 2>/dev/null >/dev/null && echo "identical" || {
    head -n "$L5" /tmp/hold_7.txt | cmp -s - /tmp/hold_5.txt && echo "prefix" \
      || { [ $(( (L5 > L7 ? L5 - L7 : L7 - L5) * 100 )) -le $(( L7 * 5 )) ] \
           && echo "quasi-stable" || echo "diverged"; }; })
  B=$(grep 'trace:opengl:' "$OUT/gl.log" | awk '/opengl:glClear /{f++} f==1' | sed 's/^.*opengl://' | md5sum)
  T=$(md5sum < /tmp/hold_7.txt)
  echo "  hold-check: late frames $PFX (${L5}/${L7} calls), boundary $( [ "$B" = "$T" ] && echo SAME || echo differs)"
  if [ "$PFX" = "diverged" ] || [ "$B" = "$T" ]; then
    echo "  FAILED hold-check: the held instant did not take (late frames" >&2
    echo "  $PFX; boundary frame $( [ "$B" = "$T" ] && echo "reproduced" || echo "ok"))." >&2
    exit 1
  fi
fi
