#!/bin/sh
# Assemble a DOS-shaped run directory and drive virtri under a headless X.
#
# virtri fakes a case-insensitive filesystem (opendir/readdir/strcasecmp), but
# it looks for the executable by the literal name `tribes.exe`, so the release
# is staged rather than mounted in place.
set -eu

BUILD="${BUILD:-final}"          # final | party
RUN=/run/tribes
mkdir -p "$RUN" "${ORACLE_OUT:-/out}"

case "$BUILD" in
  final) cp /demo/final/Tribes.exe  "$RUN/tribes.exe"; cp /demo/final/TRIBES.TP7 "$RUN/tribes.tp7" ;;
  party) cp /demo/party/TRIBES.EXE  "$RUN/tribes.exe"; cp /demo/party/ENGINE.ARC "$RUN/engine.arc" ;;
  *) echo "unknown BUILD=$BUILD" >&2; exit 2 ;;
esac
cp /demo/wrappers/bod-bin-4/virtri "$RUN/virtri"
chmod +x "$RUN/virtri"

echo "[oracle] build=$BUILD  contents:"; ls -l "$RUN"

cd "$RUN"
export SDL_VIDEODRIVER="${SDL_VIDEODRIVER:-x11}"
export LD_PRELOAD=/oracle/sdlhook.so

# 640x480 is the largest mode TECH.NFO lists, so the virtual display is sized
# for it; the demo also uses 320x200 and switches at runtime.
exec xvfb-run -n 99 -s "-screen 0 800x600x24" ./virtri ${VIRTRI_ARGS:--mute}
