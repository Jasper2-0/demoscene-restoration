#!/bin/sh
# run.sh — run the original synergy under Wine and grab its screen.
#
#   sh productions/synergy/work/oracle/run.sh [seconds] [outdir]
#   SYN_SLUG=synergy-remix sh productions/synergy/work/oracle/run.sh [seconds] [outdir]
#
# WHICH EXE: SYN_SLUG=synergy (default; Nosferatu 2001, `-win` switch) or synergy-remix (Solar
#             2002, same coders). The remix has no `-win`: it asks "Fullscreen" in a Yes/No
#             MessageBoxA (0x40dcb9, MB_YESNO; any answer but IDYES stores windowed at
#             app+0x7c). The run screenshots that box BEFORE answering (dialog.png) and then
#             presses "n" — a box that is not the question shows up in the shot.
#
# PURPOSE:    does the original run under Wine, and what does it ask of Direct3D 8.
# MODE:       RECORD — writes screenshots, window titles, wine output and (SYNHOOK=1) the
#             recorder's syntrace.log. Judges nothing; exits 0 whether or not a picture appears.
# OBSERVABLE: the Xvfb root framebuffer (1024x768) every 10 s of WALL time, xdotool window
#             list, wine stdout/stderr, syntrace.log.
# UNITS:      wallSeconds of the run, NOT show seconds.
# RECORDING (SYNHOOK=1): the UPX-UNPACKED image runs, with its one d3d8 import renamed
#             "d3d8.dll" -> "synh.dll" in the STAGED copy (asserted: exactly one occurrence
#             before, none after), and work/oracle/synhook/synh.dll beside it. Without
#             SYNHOOK the packed original runs, exactly as shipped.
# ARGS:       "-win" (the readme: windowed mode; the string is in the exe).
# CPU:        docker --cpus ${WB_CPUS:-2.5}, so the host keeps cores free.
# LIMITATIONS: software GL (llvmpipe) under qemu-i386: slow. Audio goes to an ALSA null
#             device, so waveOut's position is whatever that device makes it.
# STATUS:     experiment runner, 2026-11-29 (from push-the-tempo's).
#
# Exit: 0 ran · 2 missing extraction or hook · 1 staging assertion failed.
set -eu
SECS=${1:-90}
HERE=$(cd "$(dirname "$0")" && pwd)
SLUG=${SYN_SLUG:-synergy}
case "$SLUG" in
  synergy)       PACKED=synergy.exe; ARGS=-win; DIALOG=0 ;;
  synergy-remix) PACKED='Solar-Synergy(FINAL-FINAL).exe'; ARGS=; DIALOG=1 ;;
  *) echo "SYN_SLUG must be synergy or synergy-remix" >&2; exit 2 ;;
esac
SRC="$HERE/../../../$SLUG/work/unpacked/$SLUG"
OUT=${2:-"$HERE/../../../$SLUG/work/oracle/out/control"}
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
[ -f "$SRC/$PACKED" ] || { echo "missing extraction — run productions/$SLUG/work/unpack.mjs" >&2; exit 2; }
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cp -R "$SRC/." "$STAGE/"
if [ "${SYNHOOK:-0}" = 1 ]; then
  [ -f "$HERE/synhook/synh.dll" ] || { echo "build work/oracle/synhook first (see its Makefile)" >&2; exit 2; }
  python3 - "$STAGE/$SLUG.unpacked.exe" "$STAGE/syn.exe" <<'PY'
import sys
d = open(sys.argv[1], 'rb').read()
assert d.count(b'd3d8.dll') == 1, 'expected exactly one "d3d8.dll" in the unpacked image'
d = d.replace(b'd3d8.dll', b'synh.dll')
assert d.count(b'd3d8.dll') == 0
open(sys.argv[2], 'wb').write(d)
PY
  rm -f "$STAGE/$SLUG.unpacked.exe" "$STAGE/$PACKED"
  cp "$HERE/synhook/synh.dll" "$STAGE/synh.dll"
  echo "synhook installed (unpacked image, d3d8 import -> synh.dll)"
else
  rm -f "$STAGE/$SLUG.unpacked.exe"; mv "$STAGE/$PACKED" "$STAGE/syn.exe"
fi
echo "staged: syn.exe sha256 $(shasum -a 256 "$STAGE/syn.exe" | cut -d' ' -f1)"

cat > "$STAGE/_run.sh" <<'IN'
set -u
rm -rf /tmp/s; cp -r /demo /tmp/s; chmod -R u+w /tmp/s
export WINEPREFIX=/wine LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe WINEDEBUG=${WINEDEBUG_EXTRA:-err+all,fixme-all}
printf 'pcm.!default { type null }\nctl.!default { type null }\n' > /etc/asound.conf
Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 &
XP=$!
export DISPLAY=:0
sleep 3
cd /tmp/s
wine syn.exe $ARGS >/out/stdout.log 2>/out/stderr.log &
WP=$!
if [ "$DIALOG" = 1 ]; then
  # Wait for the Fullscreen question, photograph it, answer No (windowed).
  i=0; W=
  while [ "$i" -lt 120 ]; do
    W=$(xdotool search --onlyvisible --name '^Synergy$' 2>/dev/null | head -1)
    [ -n "$W" ] && break; sleep 1; i=$((i + 1))
  done
  echo "dialog window=${W:-none} after ${i}s" >> /out/windows.txt
  sleep 2
  xwd -root -display :0 2>/dev/null | xwdtopnm 2>/dev/null | pnmtopng > /out/dialog.png 2>/dev/null
  [ -n "$W" ] && { xdotool windowfocus --sync "$W" 2>/dev/null; xdotool key --window "$W" n 2>/dev/null; xdotool key n 2>/dev/null; }
fi
t=0
while [ "$t" -lt "$SECS" ]; do
  sleep 10; t=$((t + 10))
  xwd -root -display :0 2>/dev/null | xwdtopnm 2>/dev/null | pnmtopng > "/out/shot-$t.png" 2>/dev/null
  { echo "== wallSeconds=$t"; for w in $(xdotool search --onlyvisible --name '.' 2>/dev/null); do
      printf '%s name=%s\n' "$(xdotool getwindowgeometry --shell "$w" 2>/dev/null | tr '\n' ' ')" "$(xdotool getwindowname "$w" 2>/dev/null)"
    done; } >> /out/windows.txt
  kill -0 $WP 2>/dev/null || { echo "wine exited by wallSeconds=$t" >> /out/windows.txt; break; }
done
cp /tmp/s/syntrace.log /out/ 2>/dev/null
kill -9 $WP 2>/dev/null; wineserver -k 2>/dev/null; kill $XP 2>/dev/null
IN
rm -rf "$OUT"; mkdir -p "$OUT"
docker run --rm --platform linux/386 --cpus "${WB_CPUS:-2.5}" -e SECS="$SECS" -e WINEDLLOVERRIDES="mscoree=d" \
  -e SYN_TSS_FIX="${SYN_TSS_FIX:-1}" -e WINEDEBUG_EXTRA="${WINEDEBUG_EXTRA:-}" \
  -e ARGS="$ARGS" -e DIALOG="$DIALOG" \
  -v "$STAGE:/demo:ro" -v "$OUT:/out" haujobb-winebox sh /demo/_run.sh
echo "wrote $OUT: $(ls "$OUT" | tr '\n' ' ')"
