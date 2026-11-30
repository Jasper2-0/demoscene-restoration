#!/bin/sh
# trace-timeline.sh — when did each part of the original actually start?
#
#   sh productions/motus/work/oracle/trace-timeline.sh [vbls]    # default 16000
#
# PURPOSE:    the show's timeline is the source's VBL counts PLUS the CPU time its init
#             routines took (depacking, precalc, the SNDH init: e.g. the music VBL first runs
#             at VBL 254, three frames after motus_demo starts at 251). A native port cannot
#             compute how long 68000 code ran, so those times are OBSERVED here: a breakpoint
#             on every part's init_* and *_mainloop entry, logging the VBL and the cycle in the
#             frame of each hit.
# MODE:       RECORD — writes work/oracle/out/timeline/{labels.txt,hits.txt}.
# OBSERVABLE: Hatari 2.4.1 debugger breakpoints (pc = label address). Addresses: a vasm 1.8f
#             listing of the same source (-L; its build is checked identical to out.tos), plus
#             the load bases under this setup (TEXT $e81c, DATA = TEXT + text size).
# UNITS:      Hatari VBL numbers (show frame = VBL - 251); 68000 cycles within the frame.
# STATUS:     2026-11-29.
set -eu
VBLS=${1:-16000}
HERE=$(cd "$(dirname "$0")" && pwd); U="$HERE/../unpacked"; SRC=$(ls -d "$U"/src/motuspublic-*)
OUT="$HERE/out/timeline"; rm -rf "$OUT"; mkdir -p "$OUT"
docker run --rm -v "$SRC:/src:ro" -v "$OUT:/out" -w /src atari-box sh -c \
  'vasmm68k_mot_1.8f -Ftos -opt-speed -opt-lsl -L /out/motus.lst -o /out/l.tos motus.s >/dev/null 2>&1 && cmp -s /out/l.tos out.tos'
SRC="$SRC" python3 - "$OUT" <<'PY'
import re, struct, sys, os
out = sys.argv[1]
d = open(os.path.join(out, 'l.tos'), 'rb').read(); tl = struct.unpack('>I', d[2:6])[0]
base = {'TEXT': 0xe81c, 'DATA': 0xe81c + tl}
# only what motus.s's sequencer itself calls: each part's init_* and *_mainloop (jsr/jmp
# targets between the part list and musicVbl), plus the music-position helpers. A label the
# parts call per frame (init_dots, init_xblock_aligned …) would hit millions of times and
# stall the run (first attempt: 367 MB of debugger output in 40 min).
src = open(os.path.join(os.environ['SRC'], 'motus.s'), errors='replace').read().split('\n')
lo = next(i for i, l in enumerate(src) if l.startswith('motus_demo')); hi = next(i for i, l in enumerate(src) if l.startswith('musicVbl'))
wanted = {'motus_demo', 'musicVbl'}
for l in src[lo:hi]:
    mm = re.match(r'\s*(?:jsr|jmp)\s+(\w+)', l)
    if mm and (mm.group(1).startswith('init_') or mm.group(1).endswith('_mainloop') or mm.group(1) in ('part2', 'searchMysMyvInSND', 'advanceSNDPos')):
        wanted.add(mm.group(1))
labels = {}
for line in open(os.path.join(out, 'motus.lst'), errors='replace'):
    m = re.match(r'^(\w+) LAB \(0x([0-9a-f]+)\).* sec=(TEXT|DATA)', line)
    if m and m.group(1) in wanted:
        labels[base[m.group(3)] + int(m.group(2), 16)] = m.group(1)
with open(os.path.join(out, 'labels.txt'), 'w') as f:
    for a, n in sorted(labels.items()): f.write(f'{a:x} {n}\n')
with open(os.path.join(out, 'start.ini'), 'w') as f:
    # a *_mainloop label is often its own busy-wait (diagvhs_mainloop's .w2 loop jumps back
    # to it): break on its first entry only, or the run drowns in hits (2026-11-30: 1.9 M
    # hits by VBL 3067, no output)
    for a in sorted(labels): f.write(f'b pc = ${a:x} :trace{" :once" if labels[a].endswith("_mainloop") else ""} :file /out/hit.ini\n')
open(os.path.join(out, 'hit.ini'), 'w').write('e VBL\ne FrameCycles\ne pc\n')
PY
rm -f "$OUT/l.tos" "$OUT/motus.lst"
HD=$(mktemp -d); trap 'rm -rf "$HD"' EXIT; cp "$SRC/out.tos" "$HD/MOTUS.TOS"
docker run --rm --cpus "${WB_CPUS:-2.5}" -v "$HD:/hd" -v "$OUT:/out" atari-box sh -c "cd /out && HOME=/tmp hatari \
  --tos /opt/emutos/etos192uk.img --machine st --memsize 2 --harddrive /hd --auto 'C:\\\\MOTUS.TOS' \
  --run-vbls $VBLS --fast-forward true --borders true --statusbar false --confirm-quit false --sound off \
  --parse /out/start.ini --log-file /out/hatari.log > /out/debugger.txt 2>&1"
python3 - "$OUT" <<'PY' > "$OUT/hits.txt"
import re, sys, os
out = sys.argv[1]
names = dict((int(a, 16), n) for a, n in (l.split() for l in open(os.path.join(out, 'labels.txt'))))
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
rm "$OUT/debugger.txt"; wc -l < "$OUT/labels.txt"; cat "$OUT/hits.txt" | head -60
