#!/bin/sh
# record.sh — make the recording g<T> of Push the Tempo: the original's frame at show time T.
#
#   sh productions/push-the-tempo/work/oracle/record.sh <T> [<T> ...]
#   FF_US=200000 PREFIX=f sh .../record.sh <T> ...     # fast-forward step and directory prefix
#
# MODE:       RECORD — writes work/oracle/out/g<T>/ (trace, draws, shaders, every created
#             texture, the frame's own back buffer) and its frame.json. Judges nothing.
# OBSERVABLE: work/oracle/run.sh with WBHOOK=1 under the schedule below.
# UNITS:      T in show seconds (the music position, which IS the show clock here).
# WHY FF_US:  the player consumes at most ONE event per layer per frame (NOTES "The timeline"),
#             and the 331 sync cues sit before the effect starts in each layer's vector. At
#             0.5 s per fast-forward frame the cues arrive faster than they drain and the
#             later effects never start (g47, g60 still show Bloem). 0.2 s drains: recordings
#             made with it are named f<T>.
# SCHEDULE:   WB_FF_STEP_US=${FF_US:-500000} up to T-1 s, then WB_STEP_US=100000 up to T, held; the
#             frame recorded is the 3rd held iteration (WB_D3D_AFTER=3). The same schedule
#             string goes into run.json, which the port's verification replays exactly.
# STATUS:     recorder driver, 2026-11-29.
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
for T in "$@"; do
  S=$(python3 -c "print(max(0.0, $T - 1))")
  FF=${FF_US:-500000}
  OUT="$HERE/out/${PREFIX:-g}$T"
  # wall-time cap: ~1.2 s per frame at 2.5 cores, scaled up for a smaller WB_CPUS cap
  SECS=$(python3 -c "print(int((240 + 1.2 * $T * 1e6 / $FF) * max(1.0, 2.5 / float('${WB_CPUS:-2.5}'))))")
  WBHOOK=1 WB_CURSOR=1 WB_D3D=1 WB_TEXALL=1 WB_TRACE=1 WB_STEP_US=100000 WB_FF_STEP_US="$FF" \
    WB_START_SECONDS="$S" WB_HOLD_SECONDS="$T" sh "$HERE/run.sh" "$SECS" "$OUT" > "$OUT.runlog" 2>&1 || true
  python3 -c "import json;print(json.dumps({'schedule':'ff=%d,start=%d,step=100000,hold=%d'%($FF,round($S*1e6),round($T*1e6)),'recorder':'record.sh'}))" > "$OUT/run.json"
  # a clock BASS could not convert (-1) invalidates the recording (see ptthook.c item 8)
  if grep -q "seconds=0xbf800000" "$OUT/wbtrace.log" 2>/dev/null; then echo "${PREFIX:-g}$T: INVALID — BASS returned -1 seconds"; mv "$OUT" "$OUT.invalid"; continue; fi
  node "$HERE/../tools/d3dframe.mjs" "$OUT" > "$OUT.d3dframe.log" 2>&1 || echo "${PREFIX:-g}$T: d3dframe failed (see $OUT.d3dframe.log)"
  echo "${PREFIX:-g}$T: $(grep -c '^Draw' "$OUT/wbtrace.log" 2>/dev/null || echo 0) draw lines; $(tail -1 "$OUT/windows.txt" 2>/dev/null)"
done
