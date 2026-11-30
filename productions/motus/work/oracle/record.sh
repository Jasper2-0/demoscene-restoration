#!/bin/sh
# record.sh — record the original MOTUS running in Hatari, every frame.
#
#   sh productions/motus/work/oracle/record.sh <release|source> <vbls> [outdir]
#
# PURPOSE:    the oracle. "release" runs the party release as shipped (rel/motus/MOTUS.TOS,
#             UPX-packed, with its MOTUS.SND beside it); "source" runs the out.tos that the
#             authors' source assembles to byte for byte (gate source-build).
# MODE:       RECORD — writes <outdir>/motus.avi (PNG frames + PCM audio, one frame per
#             emulated VBL) and hatari.log. Judges nothing.
# OBSERVABLE: Hatari 2.4.1 (atari-box image): Atari ST, 2 MiB, EmuTOS 1.4 (192k UK), the
#             program on a GEMDOS hard disk C: started with --auto, borders on (the full
#             overscan area, 416x276 ST pixels, recorded doubled as 832x552), sound 44100 Hz.
# FRAMES:     --frameskips 0. Without it --fast-forward makes Hatari render only every 6th
#             VBL and the AVI repeats each rendered frame six times (found: the cursor
#             fade's colours each lasted 6 frames, every other step missing).
# UNITS:      VBLs (50 Hz PAL frames) from the start of the emulation — the boot is included,
#             so show frame 0 is at some offset into the AVI, found from the frames.
# LIMITATIONS: EmuTOS, not Atari TOS (see tools/atari-box). The AVI's RGB is Hatari's mapping
#             of the ST palette; compare palettes through the same mapping.
# STATUS:     2026-11-29.
set -eu
WHICH=${1:?release or source}; VBLS=${2:?vbls}
HERE=$(cd "$(dirname "$0")" && pwd); U="$HERE/../unpacked"
OUT=${3:-"$HERE/out/$WHICH-$VBLS"}
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
HD=$(mktemp -d); trap 'rm -rf "$HD"' EXIT
case "$WHICH" in
  release) cp "$U/rel/motus/MOTUS.TOS" "$U/rel/motus/MOTUS.SND" "$HD/" ;;
  source)  SRC=$(ls -d "$U"/src/motuspublic-*); cp "$SRC/out.tos" "$HD/MOTUS.TOS" ;;
  *) echo "release or source" >&2; exit 2 ;;
esac
docker run --rm --cpus "${WB_CPUS:-2.5}" -v "$HD:/hd" -v "$OUT:/out" atari-box sh -c "cd /out && HOME=/tmp hatari \
  --tos /opt/emutos/etos192uk.img --machine st --memsize 2 --harddrive /hd --auto 'C:\\MOTUS.TOS' \
  --avirecord --avi-vcodec png --avi-fps 50 --avi-file /out/motus.avi --run-vbls $VBLS --fast-forward true --frameskips 0 \
  --borders true --statusbar false --drive-led false --confirm-quit false --zoom 1 --sound 44100 \
  --log-file /out/hatari.log >/out/stdout.txt 2>&1"
echo "$WHICH: $(tail -1 "$OUT/hatari.log")"
