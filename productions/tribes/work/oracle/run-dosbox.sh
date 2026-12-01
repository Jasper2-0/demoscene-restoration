#!/bin/sh
# Stage the release into a DOS drive and run it under DOSBox, headless.
#
# Unlike the virtri path this runs the shipped executable directly: the only
# things between the 1997 code and the captured pixels are DOSBox and the SDL
# capture shim.
set -eu

BUILD="${BUILD:-final}"          # final | party
RUN=/run/tribes
OUT="${ORACLE_OUT:-/out}"
mkdir -p "$RUN" "$OUT"

case "$BUILD" in
  final) cp /demo/final/Tribes.exe "$RUN/TRIBES.EXE"; cp /demo/final/TRIBES.TP7 "$RUN/TRIBES.TP7" ;;
  party) cp /demo/party/TRIBES.EXE "$RUN/TRIBES.EXE"; cp /demo/party/ENGINE.ARC "$RUN/ENGINE.ARC" ;;
  *) echo "unknown BUILD=$BUILD" >&2; exit 2 ;;
esac

# --- skip the Useless Sound System setup menu -------------------------------
#
# The menu is NOT optional from outside. At the call site the "ask the user"
# flag is a hardcoded constant -- `mov eax,1` in the final build, `mov eax,edi`
# with edi=1 in the party build -- there is no command-line switch for it, and
# USS writes no config file, so a choice cannot be remembered between runs
# either. Left alone it sits in a do/while(true) polling the keyboard, which is
# indistinguishable from a hang in a headless run.
#
# Passing 0 instead selects USS's own autodetect path: probe each driver in the
# table at 0x750bb, initialise the first that answers.
#
# DEFAULT OFF, BECAUSE IT CRASHES. The menu is not cosmetic: as the user steps
# through its sub-prompts it writes the device/port/IRQ/DMA/mixing-rate/output-
# mode globals (DAT_00078c7a/7c/7d/7e/80). The autodetect path does not, so the
# driver then dereferences uninitialised state:
#
#   Illegal read from a309c2a2, CS:IP 70: 53e8
#   terminate called after throwing an instance of 'char*'   -> SIGABRT
#
# Making this usable means ALSO pre-seeding those globals with Sound Blaster 16
# values, which is a much more invasive patch. Kept here, disabled, so the dead
# end is recorded rather than rediscovered.
#
# THE PINNED ORIGINAL IS NEVER MODIFIED -- only the staged copy. The bytes are
# verified before being overwritten, so a build other than the two we know fails
# loudly instead of taking a byte at a meaningless offset. Both patches keep the
# instruction length identical.
patch_byte() {  # file offset expected-hex replacement-hex
  got=$(dd if="$1" bs=1 skip="$2" count=$(( ${#3} / 2 )) 2>/dev/null | od -An -tx1 | tr -d ' 
')
  if [ "$got" != "$3" ]; then
    echo "[oracle] setup-skip: bytes at $2 are '$got', expected '$3' -- refusing to patch" >&2
    exit 3
  fi
  printf "$(printf '\\x%s' $(echo "$4" | sed 's/../& /g'))"     | dd of="$1" bs=1 seek="$2" conv=notrunc 2>/dev/null
  echo "[oracle] setup-skip: patched $2 ($3 -> $4)"
}
if [ "${ORACLE_SKIP_SETUP:-0}" = "1" ]; then
  case "$BUILD" in
    final) patch_byte "$RUN/TRIBES.EXE" 118183 "b801000000" "b800000000" ;;  # 0x1cda7
    party) patch_byte "$RUN/TRIBES.EXE" 115631 "89f8"       "31c0"       ;;  # 0x1c3af
  esac
fi

# The extender is the one non-original component, so it is selectable.
EXTENDER="${EXTENDER:-dos4gw}"
case "$EXTENDER" in
  # The genuine extender: the stub finds DOS4GW.EXE itself, so the demo is
  # launched directly and nothing stands between it and DOS but DOSBox.
  dos4gw) cp /oracle/DOS4GW.EXE "$RUN/DOS4GW.EXE"; LAUNCH="TRIBES.EXE" ;;
  # DOS/32A replaces the stub's job, so it is invoked as the loader instead.
  dos32a) cp /oracle/DOS32A.EXE "$RUN/DOS32A.EXE"; LAUNCH="DOS32A.EXE TRIBES.EXE" ;;
  *) echo "unknown EXTENDER=$EXTENDER" >&2; exit 2 ;;
esac

# DOS4GW prints a banner unless told not to; silence keeps the captured frames
# clean without changing what the demo does.
CONF=/tmp/run.conf
cp /oracle/dosbox.conf "$CONF"
{
  echo "[autoexec]"
  echo "set DOS4G=quiet"
  echo "mount c $RUN"
  echo "c:"
  echo "$LAUNCH ${DEMO_ARGS:-}"
  echo "exit"
} >> "$CONF"

echo "[oracle] build=$BUILD extender=$EXTENDER launch=$LAUNCH"; ls -l "$RUN"

export SDL_VIDEODRIVER="${SDL_VIDEODRIVER:-x11}"
# No sound device exists in the container, but DOSBox must still EMULATE the
# card (see dosbox.conf [mixer]); the dummy driver discards the samples DOSBox
# produces without touching ALSA.
export SDL_AUDIODRIVER="${SDL_AUDIODRIVER:-dummy}"
export LD_PRELOAD=/oracle/sdlhook.so
export HOME=/tmp

# The demo ALWAYS opens FreddyV's Useless Sound System setup menu before it
# touches the video mode -- `mov eax,1` at 0x12fa7 is a hardcoded constant, not
# a command-line flag, so there is no way to switch it off from outside. It sits
# in a do/while(true) polling the keyboard, which is why a headless run looks
# exactly like a hang. ORACLE_KEYS types past it.
# --- X session -------------------------------------------------------------
#
# Xvfb is started explicitly rather than via xvfb-run so a WINDOW MANAGER can be
# started inside it. Without a WM, nothing ever holds the X input focus: SDL
# never treats its window as active and every synthetic keystroke is dropped
# silently. That is why earlier key injection appeared to work (xdotool exits 0)
# while the menu cursor never moved.
export DISPLAY=:99
Xvfb :99 -screen 0 800x600x24 -nolisten tcp &
XVFB_PID=$!
sleep 2
matchbox-window-manager -use_titlebar no >/dev/null 2>&1 &
WM_PID=$!
sleep 1

cleanup() { kill "$WM_PID" "$XVFB_PID" 2>/dev/null || true; }
trap cleanup EXIT

# --- drive the Useless Sound System setup menu ------------------------------
#
# The menu cannot be skipped (see the block above and work/re/NOTES.md leg 4):
# the flag is hardcoded, USS saves no config, and patching it out crashes
# because the menu is what populates the driver's configuration globals. So it
# is driven for real, leaving the binary untouched.
#
# The highlight does NOT start at the top of the device list, so the cursor is
# first clamped upward (the list stops at the top), then driven DOWN SEVEN to
# "Sound Blaster 16".
#
# Picking the device explicitly is load-bearing, not tidiness. "Autodetect best
# device" selects something DOSBox does not emulate -- the menu's own highlight
# sits on Gravis UltraSound by default -- and the Useless Sound System then dies
# with its own error, `Memory Error: Memory heap corrupted.`, after the display
# is already open. That message comes from USS's error table, NOT the demo's
# mem.c (whose vocabulary is "Pointer x%x underrun/overrun"), which is what made
# it look like an engine bug. Choosing Sound Blaster 16 -- matching
# [sblaster] sbtype=sb16 -- clears it completely and the demo runs.
#
# Trailing Returns answer any follow-up prompts; the .graphics marker stops the
# loop before they can reach the running demo, where a keypress would quit it.
ORACLE_KEYS="${ORACLE_KEYS:-Up Up Up Up Up Up Up Up Up Up Up Up Down Down Down Down Down Down Down Return Return Return Return Return Return}"
if [ -n "$ORACLE_KEYS" ]; then
  (
    sleep "${ORACLE_KEY_DELAY:-20}"
    # Find it by NAME: DOSBox leaves WM_CLASS empty, so --class never matches.
    W=$(xdotool search --name "DOSBox" 2>/dev/null | head -1)
    if [ -z "$W" ]; then echo "[oracle] no DOSBox window found" >&2; exit 0; fi
    # windowactivate needs a WM; it is the thing that actually gives SDL focus.
    xdotool windowactivate --sync "$W" 2>/dev/null || xdotool windowfocus --sync "$W" 2>/dev/null || true
    sent=""
    for k in $ORACLE_KEYS; do
      # Stop as soon as the demo leaves text mode: further keys would reach the
      # running demo, where any keypress quits it.
      if [ -f "${ORACLE_OUT:-/out}/.graphics" ]; then
        echo "[oracle] graphics mode reached -- stopping input after: $sent" >&2
        exit 0
      fi
      # XTEST, not `key --window`: the latter sends synthetic XSendEvent keys,
      # which SDL 1.2 ignores -- they look delivered and do nothing.
      xdotool key "$k" 2>/dev/null || true
      sent="$sent $k"
      sleep "${ORACLE_KEY_GAP:-1}"
    done
    echo "[oracle] typed all of: $ORACLE_KEYS" >&2
  ) &
fi

dosbox -conf "$CONF" -exit ${DOSBOX_ARGS:-}
