#!/bin/sh
# trace-pc.sh — when (VBL, cycle in the frame) the original executed given labels, in a VBL window.
#
#   sh productions/motus/work/oracle/trace-pc.sh <name> <fromVbl> <toVbl> <label> [<label> ...]
#   labels as the vasm listing prints them: 'removeSMFX', 'removeSMFX .lll'; or '$a9a5c' (an address)
#
# PURPOSE:    beam races. A part that writes into the screen being displayed shows, per row,
#             the old or the new bytes depending on whether the write came before the beam.
#             When the write happens is CPU time; this measures it: a breakpoint on each label
#             (e.g. a routine's entry and its per-row loop head) logging VBL and FrameCycles.
# MODE:       RECORD — writes work/oracle/out/pc-<name>/{labels.txt,hits.txt,hatari.log}.
#             hits.txt: `VBL cycle label` per hit. Judges nothing.
# OBSERVABLE: Hatari 2.4.1 debugger breakpoints `pc = $addr && VBL > from-1 && VBL < to+1` (the debugger has no >=),
#             addresses from the listing (work/tools/where.mjs's load bases); same machine
#             setup as record.sh.
# UNITS:      Hatari VBL; 68000 cycles from the start of that frame (FrameCycles).
# STATUS:     2026-11-30.
set -eu
NAME=${1:?name}; FROM=${2:?fromVbl}; TO=${3:?toVbl}; shift 3
HERE=$(cd "$(dirname "$0")" && pwd); U="$HERE/../unpacked"; SRC=$(ls -d "$U"/src/motuspublic-*)
OUT="$HERE/out/pc-$NAME"; rm -rf "$OUT"; mkdir -p "$OUT"
: > "$OUT/labels.txt"
for l in "$@"; do
  case "$l" in \$*) printf '%s %s\n' "${l#\$}" "$l" >> "$OUT/labels.txt"; continue ;; esac
  a=$(L="$l" LST="$HERE/out/listing/motus.lst" node -e '
    const fs = require("fs"); const base = { TEXT: 0xe81c, DATA: 0x249ce };   // load bases (where.mjs)
    for (const line of fs.readFileSync(process.env.LST, "latin1").split("\n")) {
      const m = line.match(/^(\s?\S+(?: \.\S+)?) LAB \(0x([0-9a-f]+)\)(?:\s+\w+)* sec=(TEXT|DATA)\s*$/);
      if (m && m[1].trim() === process.env.L) { console.log((base[m[3]] + parseInt(m[2], 16)).toString(16)); break; }
    }')
  [ -n "$a" ] || { echo "no address for $l" >&2; exit 2; }
  printf '%s %s\n' "$a" "$l" >> "$OUT/labels.txt"
done
: > "$OUT/start.ini"
while read -r a l; do printf 'b pc = $%s && VBL > %s && VBL < %s :trace :file /out/hit.ini\n' "$a" "$((FROM - 1))" "$((TO + 1))" >> "$OUT/start.ini"; done < "$OUT/labels.txt"
printf 'e VBL\ne FrameCycles\ne pc\n' > "$OUT/hit.ini"
HD=$(mktemp -d); trap 'rm -rf "$HD"' EXIT; cp "$SRC/out.tos" "$HD/MOTUS.TOS"
docker run --rm --cpus "${WB_CPUS:-2.5}" -v "$HD:/hd" -v "$OUT:/out" atari-box sh -c "cd /out && HOME=/tmp hatari \
  --tos /opt/emutos/etos192uk.img --machine st --memsize 2 --harddrive /hd --auto 'C:\\MOTUS.TOS' \
  --run-vbls $((TO + 1)) --fast-forward true --frameskips 0 --borders true --statusbar false --confirm-quit false --sound off \
  --parse /out/start.ini --log-file /out/hatari.log > /out/debugger.txt 2>&1"
python3 - "$OUT" <<'PY' > "$OUT/hits.txt"
import re, sys, os
out = sys.argv[1]
names = {}
for l in open(os.path.join(out, 'labels.txt')):
    a, n = l.rstrip('\n').split(' ', 1); names[int(a, 16)] = n
v = []
for line in open(os.path.join(out, 'debugger.txt'), errors='replace'):
    m = re.match(r'= .*#(\d+) \(dec\), \$([0-9a-f]+)', line)
    if not m: continue
    v.append(m)
    if len(v) == 3:
        pc = int(v[2].group(2), 16)
        if pc in names: print(v[0].group(1), v[1].group(1), names[pc])
        v = []
PY
gzip -f "$OUT/debugger.txt"; wc -l < "$OUT/hits.txt"
