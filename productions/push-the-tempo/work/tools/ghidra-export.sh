#!/bin/sh
# ghidra-export.sh — Ghidra's decompile and disassembly of the unpacked Push the Tempo exe.
#
#   sh productions/push-the-tempo/work/tools/ghidra-export.sh
#
# PURPOSE:    the reading material for re.py `c` (work/re/out/ptt.c, ptt.dis): every function
#             Ghidra finds, decompiled, plus its listing.
# MODE:       EXTRACT — writes work/re/out/{ptt.c,ptt.dis,ghidra.log,proj/}. Decides nothing.
# OBSERVABLE: work/unpacked/push-the-tempo/Push_the_tempo_by_Solar/ptt.unpacked.exe (the UPX-
#             unpacked image written by work/unpack.mjs), auto-analysed by Ghidra 11.3.2.
# UNITS:      functions.
# HOW: image `wunderbar-ghidra-arm` — Ghidra 11.3.2 with the decompiler built NATIVELY for
#             arm64 (the stock x86-64 decompiler hung under emulation on wunderbar). The image
#             was built for wunderbar and is reused unchanged; this script is the record of how
#             it is run, which wunderbar's export did not keep (its command lived in a
#             scratchpad that a reboot wiped).
# LIMITATIONS: METHOD.md §3: Ghidra's decompile drops x87 stack arguments and misnames
#             thunks; it is a reading aid, never evidence. Quote the listing.
# STATUS:     2026-11-29.
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../../../.." && pwd)
EXE="$HERE/../unpacked/push-the-tempo/Push_the_tempo_by_Solar/ptt.unpacked.exe"
OUT="$HERE/../re/out"
[ -f "$EXE" ] || { echo "missing $EXE — run work/unpack.mjs" >&2; exit 2; }
mkdir -p "$OUT"; rm -rf "$OUT/proj"; mkdir -p "$OUT/proj"
cp "$EXE" "$OUT/ptt.unpacked.exe"
docker run --rm --platform linux/arm64 \
  -v "$OUT:/work" -v "$REPO/tools/ghidra:/scripts:ro" wunderbar-ghidra-arm \
  /opt/ghidra_11.3.2_PUBLIC/support/analyzeHeadless /work/proj ptt -import /work/ptt.unpacked.exe \
    -scriptPath /scripts -postScript ExportDecomp.java /work/ptt.c -postScript ExportDisasm.java /work/ptt.dis \
  > "$OUT/ghidra.log" 2>&1
rm -f "$OUT/ptt.unpacked.exe"
grep -E "Exported" "$OUT/ghidra.log"
