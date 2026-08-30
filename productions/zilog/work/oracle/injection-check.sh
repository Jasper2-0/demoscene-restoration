#!/bin/sh
# injection-check.sh — can we get code into zilog's process before main()?
#
# PURPOSE / INVOCATION
#   productions/zilog/work/oracle/injection-check.sh
# MODE        CHECK — exits 1 when the app-directory WINMM.dll is not loaded
#             NATIVE, when its DllMain does not run, when the DialogBoxParamA
#             IAT patch does not install, or when the demo never reaches
#             waveOutGetPosition. Each independently kills the oracle design.
# OBSERVABLE  marker files written by the DLL's own entry points into the
#             process CWD, plus Wine's `+loaddll` classification of the module.
# UNITS       entry points reached (files), not calls.
#
# WHY THIS EXISTS. The oracle design rests on getting a synthetic DirectDraw and
# a pinned clock into the process, and both need code running before main() --
# main's FIRST act is DialogBoxParamA (0x0041d0b8), which returns zero and exits
# unless something answers it. The chosen vector is a WINMM.DLL beside the exe:
# WINMM is statically imported, so its DllMain runs at process init, and it is
# also the audio library, so it carries the clock too.
#
# THE ASSUMPTION THAT VECTOR RESTS ON IS FALSE BY DEFAULT, which is the whole
# reason this file exists. Wine finds an app-directory winmm.dll, LOGS ITS EXACT
# PATH, and loads its own implementation anyway:
#
#   Loaded L"Z:\\tmp\\z\\WINMM.dll" at 6F240000: builtin      <- not ours
#
# No marker appears, no error is printed, and a hook written against that vector
# would simply never fire. `WINEDLLOVERRIDES=winmm=n` flips it:
#
#   Loaded L"Z:\\tmp\\z\\WINMM.dll" at 639C0000: native       <- ours
#
# PAIRING AND COVERAGE  asserts the module classification AND the DllMain marker
#             AND the dialog patch AND waveOutGetPosition -- four independent
#             facts, because a load without a running DllMain, a DllMain whose
#             patch did not install, and a patch that installed but left the show
#             stalled are different failures with the same symptom. The run uses
#             NO xdotool: the dialog patch is what gets past the setup box, so if
#             it fails the clock marker is absent rather than papered over by a
#             keypress.
# VALIDATION  ZILOG_INJECTION_SABOTAGE=override drops WINEDLLOVERRIDES, which is
#             the real-world default and must be seen to exit 1. =nodll removes
#             the built DLL entirely. Both verified 2026-08-30.
# FALSE FINDING PREVENTED  building a synthetic DirectDraw and a clock stub
#             against a vector that silently does not load, then reading the
#             absent frames as an oracle bug.
# LIMITATIONS proves that our code RUNS. It proves nothing about DirectDraw
#             interception, the clock's determinism, or the frames.
#             It runs the UNPACKED image. That is forced, not preferred: the
#             packed original's load-time import table is UPX's stub -- USER32
#             lists one function, LoadIconA -- so at DllMain time there is no
#             DialogBoxParamA thunk to patch. UPX rebuilds the real table only
#             after our code has run. The unpacked image is byte-pinned in
#             work/MANIFEST.sha256 and is what every extractor here reads.
# STATUS      active
set -eu
SAB=${ZILOG_INJECTION_SABOTAGE:-}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
STUB="$REPO/productions/zilog/work/oracle/winmmstub"
[ -f "$DEMO/data.dat" ] || {
  echo "injection-check: no original at $DEMO — node tools/fetch/originals.mjs zilog" >&2; exit 77; }
[ -f "$UNPACKED/zilog_win32.unpacked.exe" ] || {
  echo "injection-check: no unpacked exe — node productions/zilog/work/unpack.mjs" >&2; exit 77; }
command -v docker >/dev/null 2>&1 || { echo "injection-check: no docker" >&2; exit 77; }
docker image inspect haujobb-winebox:latest >/dev/null 2>&1 || {
  echo "injection-check: haujobb-winebox:latest absent — build tools/winebox/Dockerfile.winebox" >&2; exit 77; }

WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
if [ "$SAB" != "nodll" ]; then
  docker build --platform linux/amd64 -q -f "$STUB/Dockerfile.mingw" -t zilog-mingw "$STUB" >/dev/null
  docker run --rm --platform linux/amd64 -v "$STUB:/src" -v "$WORK:/out" -w /src zilog-mingw \
    sh -c 'make -s winmm.dll && cp winmm.dll /out/ && make -s clean' >/dev/null
  [ -s "$WORK/winmm.dll" ] || { echo "injection-check: stub did not build" >&2; exit 1; }
fi

OVERRIDES="winmm=n"
[ "$SAB" = "override" ] && OVERRIDES=""

RESULT=$(docker run --rm --platform linux/386 \
  -e OVERRIDES="$OVERRIDES" -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 \
  -v "$DEMO:/demo:ro" -v "$UNPACKED:/unpacked:ro" -v "$WORK:/stub:ro" \
  haujobb-winebox:latest sh -eu -c '
    printf "pcm.!default { type null }\nctl.!default { type null }\n" > /etc/asound.conf
    rm -rf /tmp/z; cp -r /demo /tmp/z; chmod -R u+w /tmp/z
    # THE UNPACKED IMAGE, not the packed one. At DllMain time UPX has not yet
    # rebuilt the real import table: in the packed image the USER32 descriptor
    # lists exactly one function (LoadIconA), so there is no DialogBoxParamA
    # thunk to patch. No apostrophes in this block -- it is inside sh -c "...".
    cp /unpacked/zilog_win32.unpacked.exe /tmp/z/zilog.exe
    [ -f /stub/winmm.dll ] && cp /stub/winmm.dll /tmp/z/winmm.dll
    export WINEPREFIX=/wine WINEDEBUG=+loaddll
    [ -n "$OVERRIDES" ] && export WINEDLLOVERRIDES="$OVERRIDES"
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/z
    # NO xdotool. If the DialogBoxParamA patch installed, the setup dialog never
    # runs and the show starts on its own -- which is the point: a keypress race
    # is not a deterministic instrument. If the patch did NOT install, nothing
    # answers the dialog and the clock marker never appears, which is the
    # failure this check is for.
    wine explorer /desktop=zbox,1024x768 zilog.exe >/dev/null 2>/tmp/loaddll.log & WP=$!
    sleep 35
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    CLASS=$(grep -i "WINMM.dll" /tmp/loaddll.log | grep -o "builtin\|native" | head -1)
    echo "class=${CLASS:-none}"
    # `|| true` is load-bearing under `set -e`: without it a MISSING last marker
    # makes the loop exit 1, kills this inner shell, fails the command
    # substitution and aborts the outer script before it prints anything -- so
    # the one case this check exists to report would report nothing at all.
    for m in winmm-dllmain dialog-patched waveOutOpen waveOutGetPosition; do
      [ -f "/tmp/z/MARK-$m.txt" ] && echo "mark=$m" || true
    done
  ')
echo "$RESULT" | sed 's/^/  /'

fail=0
echo "$RESULT" | grep -q "^class=native"            || { echo "FAIL  WINMM.dll was not loaded native" >&2; fail=1; }
echo "$RESULT" | grep -q "^mark=winmm-dllmain"      || { echo "FAIL  DllMain did not run" >&2; fail=1; }
echo "$RESULT" | grep -q "^mark=dialog-patched"     || { echo "FAIL  the DialogBoxParamA IAT patch did not install" >&2; fail=1; }
echo "$RESULT" | grep -q "^mark=waveOutGetPosition" || { echo "FAIL  the clock entry point was never reached" >&2; fail=1; }
[ "$fail" -eq 0 ] || exit 1
echo "PASS  injection works: WINMM.dll native, DllMain ran, dialog patched, clock reached"
