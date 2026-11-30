#!/bin/sh
# dump-mem.sh — the original's RAM at a breakpoint: the state oracle for the port's memory.
#
#   sh productions/motus/work/oracle/dump-mem.sh <name> '<hatari condition>' <hexaddr:hexlen> ...
#   e.g. dump-mem.sh diag-init 'pc = $2f1a0' f0000:20000 d0000:20000
#        dump-mem.sh vbl2300   'VBL = 2300'  d0000:20000
#        DISASM='7f00-8f00 3000-3200' dump-mem.sh checker 'VBL = 6950' 2000:1000
#
# PURPOSE:    frames say THAT the port differs; a table or buffer a part built in its init says
#             where. This stops the original (out.tos, same setup as record.sh) the first time
#             the condition holds and saves each requested range of its memory.
# MODE:       RECORD — writes work/oracle/out/mem-<name>/<addr>.bin, cond.txt, hatari.log;
#             with DISASM='from-to ...' (hex) also the debugger's disassembly of each range, into
#             debugger.txt (code a part builds or depacks at run time, e.g. the checker's).
#             Judges nothing; work/verify/mem-vs-oracle.mjs compares.
# OBSERVABLE: Hatari 2.4.1 debugger: a breakpoint `<condition> :once` whose action file runs
#             `savebin` per range. With 'VBL = v' the stop is at the first instruction after the
#             VBL counter became v, i.e. the start of VBL v's handler: memory as the main line
#             left frame v-1. With 'pc = $addr' (an address from work/tools/where.mjs) it is
#             the first time that instruction is about to run.
# UNITS:      68000 addresses and byte lengths, hex.
# LIMITATIONS: one breakpoint per run; the run ends shortly after it (--run-vbls).
# STATUS:     2026-11-30.
set -eu
NAME=${1:?name}; COND=${2:?condition}; shift 2
HERE=$(cd "$(dirname "$0")" && pwd); U="$HERE/../unpacked"
OUT="$HERE/out/mem-$NAME"; rm -rf "$OUT"; mkdir -p "$OUT"
HD=$(mktemp -d); trap 'rm -rf "$HD"' EXIT
cp "$(ls -d "$U"/src/motuspublic-*)/out.tos" "$HD/MOTUS.TOS"
: > "$OUT/save.ini"
for r in "$@"; do a=${r%%:*}; l=${r##*:}; printf 'savebin /out/%s.bin $%s $%s\n' "$a" "$a" "$l" >> "$OUT/save.ini"; done
for r in ${DISASM:-}; do printf 'd $%s-$%s\n' "${r%%-*}" "${r##*-}" >> "$OUT/save.ini"; done
printf 'quit\n' >> "$OUT/save.ini"
printf 'b %s :once :file /out/save.ini\n' "$COND" > "$OUT/start.ini"
printf '%s\n' "$COND" > "$OUT/cond.txt"
docker run --rm --cpus "${WB_CPUS:-2.5}" -v "$HD:/hd" -v "$OUT:/out" atari-box sh -c "cd /out && HOME=/tmp hatari \
  --tos /opt/emutos/etos192uk.img --machine st --memsize 2 --harddrive /hd --auto 'C:\\MOTUS.TOS' \
  --run-vbls 23000 --fast-forward true --frameskips 0 --borders true --statusbar false --confirm-quit false --sound off \
  --parse /out/start.ini --log-file /out/hatari.log > /out/debugger.txt 2>&1" || true
ls -l "$OUT"/*.bin
