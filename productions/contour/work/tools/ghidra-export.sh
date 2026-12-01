#!/bin/sh
# ghidra-export.sh — Ghidra's decompile and disassembly of contour.exe.
#
#   sh productions/contour/work/tools/ghidra-export.sh
#
# PURPOSE:    reading material for the port (work/re/out/contour.c, contour.dis): every function
#             Ghidra finds, decompiled, plus its listing.
# MODE:       EXTRACT — writes work/re/out/{contour.c,contour.dis,ghidra.log,proj/}. Decides nothing.
# OBSERVABLE: originals/tbl/contour.exe (prod.json, sha256 390d2158…), auto-analysed by Ghidra 11.3.2.
# UNITS:      functions.
# HOW:        image `wunderbar-ghidra-arm` with tools/ghidra/Export*.java, as push-the-tempo's
#             export runs it, after work/tools/ghidra/CreateVtableFunctions.java (functions at
#             vtable targets Ghidra's auto-analysis leaves undefined).
# LIMITATIONS: METHOD.md §3: Ghidra's decompile drops x87 stack arguments and misnames thunks; it is
#             a reading aid, never evidence. Quote the listing.
# STATUS:     2026-11-30.
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../../../.." && pwd)
EXE="$REPO/originals/tbl/contour.exe"
OUT="$HERE/../re/out"
[ -f "$EXE" ] || { echo "SKIP  $EXE missing (node tools/fetch/originals.mjs contour)"; exit 77; }
mkdir -p "$OUT"; rm -rf "$OUT/proj"; mkdir -p "$OUT/proj"
cp "$EXE" "$OUT/contour.exe"
docker run --rm --platform linux/arm64 \
  -v "$OUT:/work" -v "$REPO/tools/ghidra:/scripts:ro" -v "$HERE/ghidra:/cscripts:ro" wunderbar-ghidra-arm \
  /opt/ghidra_11.3.2_PUBLIC/support/analyzeHeadless /work/proj contour -import /work/contour.exe \
    -scriptPath "/scripts;/cscripts" -postScript CreateVtableFunctions.java -postScript ExportDecomp.java /work/contour.c -postScript ExportDisasm.java /work/contour.dis \
  > "$OUT/ghidra.log" 2>&1
rm -f "$OUT/contour.exe"
grep -E "Exported|CreateVtableFunctions:" "$OUT/ghidra.log"
