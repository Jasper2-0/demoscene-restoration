#!/bin/sh
# run.sh — run the original Push the Tempo under Wine and grab its screen.
#
#   sh productions/push-the-tempo/work/oracle/run.sh [seconds] [outdir]
#
# PURPOSE:    the first question of the restoration: does the original run under Wine at
#             all (the earlier sandbox port never ran it), and what does it log.
# MODE:       RECORD — writes screenshots, window titles and the engine's own log.txt.
#             Judges nothing; exits 0 whether or not a picture appears.
# OBSERVABLE: the Xvfb root framebuffer (1024x768) every 10 s of WALL time, xdotool window
#             list, log.txt, wine stdout/stderr.
# UNITS:      wallSeconds of the run, NOT show seconds (nothing pins the clock yet).
# DIFFERENCES FROM wunderbar's runner: no D3DX DLL to supply (Push the Tempo links D3DX
#             statically — its imports are d3d9, DINPUT8, BASS, ijl10, libpng13); config.xml
#             spells the attribute WINDOWED="false" in capitals; the exe is the UPX-PACKED
#             original as shipped (the unpacked image is for reading, not for running).
# LIMITATIONS: software GL (llvmpipe) under qemu-i386: slow. Audio goes to an ALSA null
#             device, so BASS's play position is whatever that device makes it.
# STATUS:     experiment runner, 2026-11-29. Image: tools/winebox/Dockerfile.winebox.
#
# RECORDING: WBHOOK=1 plus the WB_* variables of work/oracle/ptthook/ptthook.c.
#
# Exit: 0 ran · 2 missing extraction · 1 staging assertion failed.
set -eu
SECS=${1:-90}
HERE=$(cd "$(dirname "$0")" && pwd)
SRC="$HERE/../unpacked/push-the-tempo/Push_the_tempo_by_Solar"
OUT=${2:-"$HERE/out/control"}
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)   # docker -v needs an absolute path; a relative one is read as a volume NAME
[ -f "$SRC/Push the tempo.exe" ] || { echo "missing extraction — run work/unpack.mjs" >&2; exit 2; }
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cp -R "$SRC/." "$STAGE/"
rm -f "$STAGE/log.txt"
# WBHOOK=1: record. The recorder patches import slots by address, which needs the UPX-
# UNPACKED image (the packed stub fills its imports itself; see ptthook.c), so that is what
# runs. Without WBHOOK the packed original runs, exactly as shipped.
if [ "${WBHOOK:-0}" = 1 ]; then
  [ -f "$HERE/ptthook/ptthook.dll" ] || { echo "build work/oracle/ptthook first (see its Makefile)" >&2; exit 2; }
  mv "$STAGE/ptt.unpacked.exe" "$STAGE/ptt.exe"; rm -f "$STAGE/Push the tempo.exe"
  mv "$STAGE/IJL10.DLL" "$STAGE/ijl10_real.dll"
  cp "$HERE/ptthook/ptthook.dll" "$STAGE/ijl10.dll"
  echo "ptthook installed (unpacked image): step_us=${WB_STEP_US:-16667} hold=${WB_HOLD_SECONDS:-none} start=${WB_START_SECONDS:-0} cursor_model=${WB_CURSOR:-0} d3d=${WB_D3D:-0}"
else
  rm -f "$STAGE/ptt.unpacked.exe"; mv "$STAGE/Push the tempo.exe" "$STAGE/ptt.exe"
fi
sed -i.bak 's/WINDOWED="false"/WINDOWED="true"/' "$STAGE/config.xml" && rm "$STAGE/config.xml.bak"
grep -q 'WINDOWED="true"' "$STAGE/config.xml" || { echo "config.xml was not switched to windowed" >&2; exit 1; }
echo "staged: ptt.exe sha256 $(shasum -a 256 "$STAGE/ptt.exe" | cut -d' ' -f1)"

cat > "$STAGE/_run.sh" <<'EOF'
set -u
rm -rf /tmp/s; cp -r /demo /tmp/s; chmod -R u+w /tmp/s
export WINEPREFIX=/wine LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe WINEDEBUG=err+all,fixme-all
printf 'pcm.!default { type null }\nctl.!default { type null }\n' > /etc/asound.conf
Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 &
XP=$!
export DISPLAY=:0
sleep 3
cd /tmp/s
wine ptt.exe >/out/stdout.log 2>/out/stderr.log &
WP=$!
t=0
while [ "$t" -lt "$SECS" ]; do
  sleep 10; t=$((t + 10))
  xwd -root -display :0 2>/dev/null | xwdtopnm 2>/dev/null | pnmtopng > "/out/shot-$t.png" 2>/dev/null
  { echo "== wallSeconds=$t"; for w in $(xdotool search --onlyvisible --name '.' 2>/dev/null); do
      printf '%s name=%s\n' "$(xdotool getwindowgeometry --shell "$w" 2>/dev/null | tr '\n' ' ')" "$(xdotool getwindowname "$w" 2>/dev/null)"
    done; } >> /out/windows.txt
  kill -0 $WP 2>/dev/null || { echo "wine exited by wallSeconds=$t" >> /out/windows.txt; break; }
  # a recording is complete once its frame is written: stop early rather than at SECS
  grep -q "^FRAME END" /tmp/s/wbtrace.log 2>/dev/null && { echo "frame recorded by wallSeconds=$t" >> /out/windows.txt; break; }
done
cp /tmp/s/log.txt /out/log.txt 2>/dev/null
cp /tmp/s/wbtrace.log /tmp/s/wbframe.bin /out/ 2>/dev/null; mkdir -p /out/shaders; cp /tmp/s/wbshader_*.bin /out/shaders/ 2>/dev/null
mkdir -p /out/draws; cp /tmp/s/wbdraw_*.bin /out/draws/ 2>/dev/null
mkdir -p /out/textures; cp /tmp/s/wbtex_*.bin /out/textures/ 2>/dev/null
kill -9 $WP 2>/dev/null; wineserver -k 2>/dev/null; kill $XP 2>/dev/null
EOF
rm -rf "$OUT"; mkdir -p "$OUT"
# CPU cap per container (WB_CPUS, default 2.5): three recordings in parallel stay under
# 8 of the host's cores, so the machine stays responsive.
docker run --rm --platform linux/386 --cpus "${WB_CPUS:-2.5}" -e SECS="$SECS" -e WINEDLLOVERRIDES="mscoree=d" \
  -e WB_STEP_US="${WB_STEP_US:-16667}" -e WB_HOLD_SECONDS="${WB_HOLD_SECONDS:-}" -e WB_CURSOR="${WB_CURSOR:-0}" -e WB_TRACE="${WB_TRACE:-0}" \
  -e WB_TRACE_EVERY="${WB_TRACE_EVERY:-60}" -e WB_START_SECONDS="${WB_START_SECONDS:-}" -e WB_FF_STEP_US="${WB_FF_STEP_US:-500000}" \
  -e WB_D3D="${WB_D3D:-0}" -e WB_TEXALL="${WB_TEXALL:-0}" -e WB_D3D_AFTER="${WB_D3D_AFTER:-3}" -e WB_D3D_FRAME="${WB_D3D_FRAME:--1}" -e WB_D3D_LOADING="${WB_D3D_LOADING:-0}" \
  -v "$STAGE:/demo:ro" -v "$OUT:/out" haujobb-winebox sh /demo/_run.sh
echo "wrote $OUT: $(ls "$OUT" | tr '\n' ' ')"
