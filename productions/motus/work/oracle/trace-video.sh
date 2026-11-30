#!/bin/sh
# trace-video.sh — trace the original's video hardware writes over a VBL range.
#
#   sh productions/motus/work/oracle/trace-video.sh <fromVbl> <toVbl> [name]
#
# PURPOSE:    the debugging oracle for the frame gates. A frame that differs says THAT the
#             port is wrong; this says what the original wrote and when: every palette write
#             (video_color), screen-address write (video_addr), sync/resolution switch
#             (video_sync, video_res: the border tricks), border decisions (video_border_v/h)
#             and the VBLs, each with Hatari's video cycle/line and the writing PC.
# MODE:       RECORD — writes work/oracle/out/video-<name>/{video.txt.gz,hatari.log}. Judges
#             nothing; a port's timing claims are checked by frames-vs-oracle.mjs, not here.
# OBSERVABLE: Hatari 2.4.1 trace flags, switched on by a debugger breakpoint at VBL = from
#             and off at VBL = to (the run ends at to + 1). Same setup as record.sh (source
#             build, ST, 2 MiB, EmuTOS, borders on, --frameskips 0).
# UNITS:      Hatari VBL numbers (show frame = VBL - 251); video cycles within the frame.
# LIMITATIONS: Hatari's trace texts are its own format, quoted as-is (grep them); they are not
#             parsed into evidence here.
# STATUS:     2026-11-30.
set -eu
FROM=${1:?fromVbl}; TO=${2:?toVbl}; NAME=${3:-$FROM-$TO}
HERE=$(cd "$(dirname "$0")" && pwd); U="$HERE/../unpacked"
OUT="$HERE/out/video-$NAME"; rm -rf "$OUT"; mkdir -p "$OUT"
HD=$(mktemp -d); trap 'rm -rf "$HD"' EXIT
cp "$(ls -d "$U"/src/motuspublic-*)/out.tos" "$HD/MOTUS.TOS"
printf 'b VBL = %s :once :file /out/on.ini\nb VBL = %s :once :file /out/off.ini\n' "$FROM" "$TO" > "$OUT/start.ini"
printf 'trace video_color,video_addr,video_sync,video_res,video_border_v,video_border_h,video_vbl\n' > "$OUT/on.ini"
printf 'trace none\n' > "$OUT/off.ini"
docker run --rm --cpus "${WB_CPUS:-2.5}" -v "$HD:/hd" -v "$OUT:/out" atari-box sh -c "cd /out && HOME=/tmp hatari \
  --tos /opt/emutos/etos192uk.img --machine st --memsize 2 --harddrive /hd --auto 'C:\\MOTUS.TOS' \
  --run-vbls $((TO + 1)) --fast-forward true --frameskips 0 --borders true --statusbar false --confirm-quit false --sound off \
  --trace-file /out/video.txt --parse /out/start.ini --log-file /out/hatari.log > /out/debugger.txt 2>&1"
gzip -9 "$OUT/video.txt"; rm -f "$OUT/debugger.txt"
ls -l "$OUT"
