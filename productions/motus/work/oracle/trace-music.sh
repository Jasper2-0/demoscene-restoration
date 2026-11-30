#!/bin/sh
# trace-music.sh — trace the original's sound: every YM2149 write and the maxYMiser sync byte.
#
#   sh productions/motus/work/oracle/trace-music.sh [vbls]     # default 16000 (the whole show)
#
# PURPOSE:    the music's oracle. MOTUS.SND is a maxYMiser SNDH (closed replayer code), so
#             the port does not re-implement the tracker: it replays the register writes the
#             original made, through a YM2149 model. The sync byte (SNDH+$b8, read by the
#             demo's VBL handlers to trigger visual events) is logged per VBL alongside.
# MODE:       RECORD — writes work/oracle/out/music-trace/{psg.txt.gz,sync.txt.gz,hatari.log}.
# OBSERVABLE: Hatari 2.4.1 traces `psg_write` (register select + data writes, each with its
#             video cycle and line) and `video_vbl`; the debugger prints the byte at $2d0f0
#             (musicPlayer+$b8; musicPlayer = $2d038 from out.tos's own symbol table with the
#             program's TEXT at $e81c under this setup) on every CHANGE, as `VBL cycle pc byte`:
#             the tune's writes (pc inside the player) and the demo's own clears (pc in its
#             code) — a per-VBL snapshot hides a set and clear made in the same handler.
# UNITS:      Hatari VBL numbers; video cycles within the frame (512 per line, 313 lines).
# LIMITATIONS: runs the SOURCE build (out.tos). The addresses assume TEXT at $e81c, which
#             holds for this exact Hatari/EmuTOS/HD setup; record.sh's runs use the same.
# STATUS:     2026-11-29.
set -eu
VBLS=${1:-16000}
HERE=$(cd "$(dirname "$0")" && pwd); U="$HERE/../unpacked"
OUT="$HERE/out/music-trace"; rm -rf "$OUT"; mkdir -p "$OUT"
HD=$(mktemp -d); trap 'rm -rf "$HD"' EXIT
cp "$(ls -d "$U"/src/motuspublic-*)/out.tos" "$HD/MOTUS.TOS"
# On motus_demo's first instruction ($10854, from out.tos's symbol table) arm a watch on the
# sync byte; every change prints the VBL, the cycle within the frame, the writing PC, the byte.
printf 'b pc = $10854 :trace :once :file /out/arm.ini\n' > "$OUT/start.ini"
printf 'b ($2d0f0).b ! ($2d0f0).b :trace :file /out/hit.ini\n' > "$OUT/arm.ini"
printf 'e VBL\ne FrameCycles\ne pc\nm $2d0f0 1\n' > "$OUT/hit.ini"
docker run --rm --cpus "${WB_CPUS:-2.5}" -v "$HD:/hd" -v "$OUT:/out" atari-box sh -c "cd /out && HOME=/tmp hatari \
  --tos /opt/emutos/etos192uk.img --machine st --memsize 2 --harddrive /hd --auto 'C:\\MOTUS.TOS' \
  --run-vbls $VBLS --fast-forward true --borders true --statusbar false --confirm-quit false --sound off \
  --trace psg_write,video_vbl --trace-file /out/psg.txt --parse /out/start.ini --log-file /out/hatari.log > /out/debugger.txt 2>&1"
# each hit: three "= … #<dec> (dec), $<hex>" lines (VBL, FrameCycles, pc), then the byte
python3 - "$OUT/debugger.txt" <<'PY' | gzip -9 > "$OUT/sync.txt.gz"
import re, sys
vals = []
for line in open(sys.argv[1], errors='replace'):
    m = re.match(r'= .*#(\d+) \(dec\), \$([0-9a-f]+)', line)
    if m: vals.append(m); continue
    if line.startswith('0002D0F0:') and len(vals) >= 3:
        vbl, cyc, pc = int(vals[-3].group(1)), int(vals[-2].group(1)), vals[-1].group(2)
        print(vbl, cyc, pc, line.split()[1]); vals = []
PY
gzip -9 "$OUT/psg.txt"; rm "$OUT/debugger.txt"
ls -l "$OUT"
