#!/bin/sh
# editor-run.sh — run the original under Wine, unpatched or with the editor toggle removed,
# and grab its screen.
#
#   D3DX9_25=/path/to/d3dx9_25.dll [CLICKS="45:94:393"] [HOLD_SHOW_SECONDS=25] sh productions/wunderbar/work/oracle/editor-run.sh <control|patched> [seconds] [outdir]
#
# PURPOSE:    the experiment behind work/re/NOTES.md "The editor": does removing the one
#             call at VA 0x54cbec leave the built-in editor on screen?
# MODE:       RECORD — writes screenshots and the engine's own log.txt. It judges nothing
#             and exits 0 whether or not an editor appears; look at the pictures.
# OBSERVABLE: the Xvfb root framebuffer (1024x768) every 20 s of WALL time, window titles
#             and geometry from xdotool, and log.txt as the engine wrote it.
# UNITS:      seconds are wall-clock seconds of the run, NOT show seconds. Audio goes to an
#             ALSA null device, so the show clock is whatever that device makes it.
#
# WHAT IT TOOK TO RUN AT ALL (each cost a failed run, 2026-11-27):
#   * d3dx9_25.dll is imported and not shipped. Wine 8.0's builtin one loads, then its HLSL
#     compiler rejects the first pixel shader: `Ambient.psh:9:8: E5005: Function "tex2D" is
#     not defined`. Microsoft's own DLL is required — 9.06.168.0000, sha256 4c54df27…187a,
#     from Apr2005_d3dx9_25_x86.cab inside directx_Jun2010_redist.exe. It is Microsoft's,
#     so it is NOT in this repo: pass its path in D3DX9_25.
#   * No sound device => `DirectSoundCreate8 … Unable to create DirectSound object` and the
#     engine exits. An ALSA `type null` default is enough.
#   * config.xml asks for 800x600 exclusive fullscreen; Xvfb has no such mode. The staged
#     copy is switched to Windowed="true". Nothing else in the release is altered.
#   * Wine 10.0 (Debian trixie, linux/386 under emulation) cannot map the exe at all:
#     `failed to create main module … status c0000018`. Use the Wine 8.0 image.
#
# LIMITATIONS: software GL through wined3d under qemu-i386 — slow, and what is on screen at
#             wall second N is not a known show time. Good for "is the editor there", not
#             for frame comparison. The patched exe exists only in the staging directory.
# STATUS:     experiment runner. Image: tools/winebox/Dockerfile.winebox (haujobb-winebox).
#
# Exit: 0 ran · 2 usage / missing input · 1 staging assertion failed.
set -eu
V=${1:?usage: editor-run.sh <control|patched> [seconds] [outdir]}
SECS=${2:-100}
HERE=$(cd "$(dirname "$0")" && pwd)
SRC="$HERE/../unpacked/wunderbar"
OUT=${3:-"$HERE/out/$V"}
[ -f "$SRC/BH04 wunderbar.exe" ] || { echo "missing extraction — run work/unpack.mjs" >&2; exit 2; }
D3DX9_25=${D3DX9_25:-"$HERE/vendor/d3dx9_25.dll"}
[ -f "${D3DX9_25:-}" ] || { echo "set D3DX9_25 to Microsoft's d3dx9_25.dll (see header)" >&2; exit 2; }
want=4c54df27ce84d21b2924e64ff79b13e7876ce85d8e0c9c1d0abd8da73888187a
got=$(shasum -a 256 "$D3DX9_25" | cut -d' ' -f1)
[ "$got" = "$want" ] || { echo "d3dx9_25.dll sha256 $got is not the one this was run with ($want)" >&2; exit 1; }

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cp -R "$SRC/." "$STAGE/"
rm -rf "$STAGE/DX9Shaders/.svn" "$STAGE/log.txt"
# DEMO_XML=<file>: run the original with a different timeline. The engine reads demo.xml from
# disk at startup (FUN_0068d460), so this schedules effects the release never schedules
# (HierarchyTest, Frame, Frame2, Frame3) to give them an oracle. Logged in the output.
if [ -n "${DEMO_XML:-}" ]; then cp "$DEMO_XML" "$STAGE/demo.xml"; echo "timeline replaced by $DEMO_XML (sha256 $(shasum -a 256 "$DEMO_XML" | cut -d' ' -f1))"; fi
mv "$STAGE/BH04 wunderbar.exe" "$STAGE/wb.exe"
cp "$D3DX9_25" "$STAGE/d3dx9_25.dll"
sed -i.bak 's/Windowed="false"/Windowed="true"/' "$STAGE/config.xml" && rm "$STAGE/config.xml.bak"
grep -q 'Windowed="true"' "$STAGE/config.xml" || { echo "config.xml was not switched to windowed" >&2; exit 1; }

case "$V" in
  control) ;;
  patched)
    # file offset 0x3dbec = VA 0x54cbec, the single call to the editor toggle
    # (check-editor-entry.mjs F4/F5). Refuse to patch anything but those five bytes.
    at=$(dd if="$STAGE/wb.exe" bs=1 skip=252908 count=5 2>/dev/null | od -An -tx1 | tr -d ' \n')
    [ "$at" = "e8b5bffcff" ] || { echo "bytes at 0x3dbec are $at, expected e8b5bffcff" >&2; exit 1; }
    printf '\220\220\220\220\220' | dd of="$STAGE/wb.exe" bs=1 seek=252908 conv=notrunc 2>/dev/null
    ;;
  *) echo "variant must be control or patched" >&2; exit 2 ;;
esac

# HOLD_SHOW_SECONDS pins the SHOW clock. The effect manager's per-frame update
# (VA 0x68c900) takes its time from the Ogg player's virtual slot +0x18, which is the
# function at VA 0x69e6f0: it updates a QueryPerformanceCounter timer and returns its
# float32 seconds (work/re/NOTES.md "The clock"). That function is replaced by
#     fld dword ptr [0x69e6f8] ; ret ; nop      + the float at 0x69e6f8
# so every caller of the player's time gets the same constant. The engine's OTHER timer
# (frame delta, used at 0x57d0d0) is left running — anything driven by it still moves.
if [ -n "${HOLD_SHOW_SECONDS:-}" ]; then
  # THE GUARD IS THE WHOLE FUNCTION, not its prologue. The first version checked 12
  # bytes at a file offset that was 1024 too low; the function there (VA 0x69e2f0, the
  # player's slot +0xc) opens with the same 12 bytes, so the guard passed, the wrong
  # function was overwritten, and the run looked healthy while holding nothing.
  at=$(dd if="$STAGE/wb.exe" bs=1 skip=1636080 count=103 2>/dev/null | shasum -a 256 | cut -d' ' -f1)
  [ "$at" = "5f94f5e88aaa558af372dd124c167188551558fa55443fa274b61c89382beb19" ] || { echo "the 103 bytes at file offset 0x18f6f0 are not the time getter (sha256 $at)" >&2; exit 1; }
  python3 -I -c 'import struct,sys; sys.stdout.buffer.write(bytes.fromhex("d905f8e66900c390")+struct.pack("<f",float(sys.argv[1])))' "$HOLD_SHOW_SECONDS" \
    | dd of="$STAGE/wb.exe" bs=1 seek=1636080 conv=notrunc 2>/dev/null
  echo "show clock held at $HOLD_SHOW_SECONDS showSeconds"
fi
echo "staged $V: wb.exe sha256 $(shasum -a 256 "$STAGE/wb.exe" | cut -d' ' -f1)"

# WBHOOK=1 installs work/oracle/wbhook (a proxy for ijl10.dll) so the engine's clocks
# advance per FRAME and stop at WB_HOLD_SECONDS; see wbhook.c for WB_STEP_US, WB_CURSOR,
# WB_TRACE. Unlike HOLD_SHOW_SECONDS this steps BOTH timers, so integrated effect state
# is reproducible. Do not combine the two.
if [ "${WBHOOK:-0}" = 1 ]; then
  [ -z "${HOLD_SHOW_SECONDS:-}" ] || { echo "WBHOOK and HOLD_SHOW_SECONDS are alternatives" >&2; exit 2; }
  [ -f "$HERE/wbhook/wbhook.dll" ] || { echo "build work/oracle/wbhook first (see its Makefile)" >&2; exit 2; }
  mv "$STAGE/IJL10.DLL" "$STAGE/ijl10_real.dll"
  cp "$HERE/wbhook/wbhook.dll" "$STAGE/ijl10.dll"
  echo "wbhook installed: step_us=${WB_STEP_US:-16667} hold=${WB_HOLD_SECONDS:-none} cursor_model=${WB_CURSOR:-0}"
fi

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
wine wb.exe >/out/stdout.log 2>/out/stderr.log &
WP=$!
# CLICKS: "wallSeconds:rootX:rootY ..." — left clicks in ROOT coordinates (the window's
# client area starts at 4,23). The pointer is walked there and the button HELD for 2 s:
# the engine polls DirectInput once per frame and frames are slow here, so a
# press-and-release inside one frame would never be seen.
( last=0
  for c in ${CLICKS:-}; do
    at=${c%%:*}; xy=${c#*:}; x=${xy%%:*}; y=${xy#*:}
    sleep $((at - last)); last=$((at + 5))
    w=$(xdotool search --onlyvisible --name 'Wunderbar' 2>/dev/null | head -1)
    xdotool windowactivate "$w" 2>/dev/null
    xdotool mousemove $((x - 40)) $((y - 20)); sleep 1
    xdotool mousemove $((x - 20)) $((y - 10)); sleep 1
    xdotool mousemove "$x" "$y"; sleep 1
    xdotool mousedown 1; sleep 2; xdotool mouseup 1
    echo "clicked $x,$y at wallSeconds~$((at + 5))" >> /out/windows.txt
  done ) &
t=0
while [ "$t" -lt "$SECS" ]; do
  sleep 20; t=$((t + 20))
  xwd -root -display :0 2>/dev/null | xwdtopnm 2>/dev/null | pnmtopng > "/out/shot-$t.png" 2>/dev/null
  { echo "== wallSeconds=$t"; for w in $(xdotool search --onlyvisible --name '.' 2>/dev/null); do
      printf '%s name=%s\n' "$(xdotool getwindowgeometry --shell "$w" 2>/dev/null | tr '\n' ' ')" "$(xdotool getwindowname "$w" 2>/dev/null)"
    done; } >> /out/windows.txt
  kill -0 $WP 2>/dev/null || { echo "wine exited by wallSeconds=$t" >> /out/windows.txt; break; }
done
cp /tmp/s/log.txt /out/log.txt 2>/dev/null
cp /tmp/s/wbtrace.log /out/ 2>/dev/null; mkdir -p /out/shaders; cp /tmp/s/wbshader_*.bin /out/shaders/ 2>/dev/null
mkdir -p /out/draws; cp /tmp/s/wbdraw_*.bin /out/draws/ 2>/dev/null
mkdir -p /out/textures; cp /tmp/s/wbtex_*.bin /out/textures/ 2>/dev/null
cp /tmp/s/wbpcm.bin /out/ 2>/dev/null
kill -9 $WP 2>/dev/null; wineserver -k 2>/dev/null; kill $XP 2>/dev/null
EOF

rm -rf "$OUT"; mkdir -p "$OUT"
docker run --rm --platform linux/386 -e SECS="$SECS" -e CLICKS="${CLICKS:-}" -e WB_STEP_US="${WB_STEP_US:-16667}" -e WB_HOLD_SECONDS="${WB_HOLD_SECONDS:-}" -e WB_CURSOR="${WB_CURSOR:-0}" -e WB_TRACE="${WB_TRACE:-0}" -e WB_TRACE_EVERY="${WB_TRACE_EVERY:-60}" -e WB_START_SECONDS="${WB_START_SECONDS:-}" -e WB_FF_STEP_US="${WB_FF_STEP_US:-500000}" -e WB_D3D="${WB_D3D:-0}" -e WB_TEXALL="${WB_TEXALL:-0}" -e WB_PCM="${WB_PCM:-0}" -e WB_D3D_AFTER="${WB_D3D_AFTER:-3}" -e WB_D3D_FRAME="${WB_D3D_FRAME:--1}" -e WINEDLLOVERRIDES="mscoree=d;d3dx9_25=n" \
  -v "$STAGE:/demo:ro" -v "$OUT:/out" haujobb-winebox sh /demo/_run.sh
echo "wrote $OUT: $(ls "$OUT" | tr '\n' ' ')"
