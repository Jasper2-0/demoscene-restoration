#!/bin/sh
# PURPOSE / INVOCATION: dump-s03-completion.sh <empty-outdir> [minimum-T] [step-ms]
# MODE: EXTRACT. Native mesh normal arrays, two face passes, raster arguments,
#       and first cue-overlay before/after. No effect implementation.
# OBSERVABLE: exact consumed arrays, framebuffer bytes, clocks and pointer relations.
# UNITS: f32 points/normals/UV, signed integer depth and area, BGRA pixels.
# VALIDATION: verified CALL patches, completion markers, nonempty dumps and hashes.
# LIMITATIONS: one mesh frame and one overlay call per run; boundaries need probes.
set -eu
OUT=${1:?usage: dump-s03-completion.sh <empty-outdir> [minimum-T] [step-ms]}
T_MIN=${2:-70}
STEP_MS=${3:-400}
REPO=$(cd "$(dirname "$0")/../../../.." && pwd)
STUB="$REPO/productions/zilog/work/oracle/winmmstub"
DEMO="$REPO/productions/zilog/work/src/win32"
UNPACKED="$REPO/productions/zilog/work/unpacked/win32"
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
[ -z "$(ls -A "$OUT")" ] || { echo 'section03: output must be empty' >&2; exit 1; }
docker image inspect haujobb-winebox:latest >/dev/null
BUILD=$(mktemp -d)
trap 'rm -rf "$BUILD"' EXIT
docker build --platform linux/amd64 -q -f "$STUB/Dockerfile.mingw" -t zilog-mingw "$STUB" >/dev/null
docker run --rm --platform linux/amd64 -v "$STUB:/src:ro" -v "$BUILD:/out" zilog-mingw sh -eu -c '
  i686-w64-mingw32-gcc -O2 -Wall -shared -static-libgcc -Wl,--kill-at -Wl,--enable-stdcall-fixup \
    -o /out/winmm.dll /src/section03-probe.c -lkernel32
'
IMAGE_ID=$(docker image inspect -f '{{.Id}}' haujobb-winebox:latest)
docker run --rm --platform linux/386 --cpus=4 \
  -e ZILOG_MARK=1 -e ZILOG_SKIP_DIALOG=1 -e ZILOG_DDRAW=1 -e ZILOG_NO_MMX=1 \
  -e ZILOG_DUMP_S03_COMPLETION=1 -e ZILOG_S03_MIN_T="$T_MIN" -e ZILOG_DUMP=/out \
  -e ZILOG_STEP_NUM="$STEP_MS" -e ZILOG_STEP_DEN=1 -e ZILOG_FRAMES=800 \
  -e ZILOG_FROM_MS=4294967294 -e ZILOG_TO_MS=4294967295 -e ZILOG_BARRIER_MS=120000 \
  -v "$DEMO:/demo:ro" -v "$UNPACKED:/unpacked:ro" -v "$BUILD:/stub:ro" -v "$OUT:/out" \
  haujobb-winebox:latest sh -eu -c '
    printf "pcm.!default { type null }\nctl.!default { type null }\n" > /etc/asound.conf
    mkdir /tmp/z03; cp -r /demo/. /tmp/z03/; chmod -R u+w /tmp/z03
    cp /unpacked/zilog_win32.unpacked.exe /tmp/z03/zilog.exe
    cp /stub/winmm.dll /tmp/z03/winmm.dll
    export WINEPREFIX=/wine WINEDEBUG=-all WINEDLLOVERRIDES="winmm=n"
    Xvfb :0 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
    export DISPLAY=:0; sleep 3
    cd /tmp/z03; wine zilog.exe > /out/wine.log 2>&1 & WP=$!
    i=0
    while [ "$i" -lt 600 ]; do
      if [ -s /out/mesh-layout.u32 ] && [ -s /out/overlay-layout.u32 ]; then break; fi
      if [ -f MARK-section03-patch-failed.txt ] || [ -f MARK-ABORT.txt ] || [ -f MARK-BARRIER-TIMEOUT.txt ]; then break; fi
      sleep 1; i=$((i+1))
    done
    kill -9 $WP 2>/dev/null || true; kill $XP 2>/dev/null || true
    for m in MARK-section03-patched.txt MARK-section03-patch-failed.txt MARK-section03-mesh-dumped.txt \
      MARK-section03-overlay-dumped.txt MARK-ABORT.txt MARK-BARRIER-TIMEOUT.txt; do
      [ ! -f "$m" ] || cp "$m" /out/
    done
  '
for marker in MARK-section03-patched.txt MARK-section03-mesh-dumped.txt MARK-section03-overlay-dumped.txt; do
  [ -f "$OUT/$marker" ] || { echo "section03: missing $marker" >&2; exit 1; }
done
for marker in MARK-section03-patch-failed.txt MARK-ABORT.txt MARK-BARRIER-TIMEOUT.txt; do
  [ ! -f "$OUT/$marker" ] || { echo "section03: failed $marker" >&2; exit 1; }
done
node --input-type=module - "$REPO" "$OUT" "$BUILD/winmm.dll" "$T_MIN" "$STEP_MS" "$IMAGE_ID" <<'NODE'
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const [root, out, dll, minimumT, stepMs, wineImage] = process.argv.slice(2);
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pin = p => ({path: path.relative(root, p), sha256: hash(p)});
const files = fs.readdirSync(out).filter(n => /\.(u32|i32|f32|f64|bgra|gfx)$/.test(n));
const run = {status:'OBSERVED', minimumT:Number(minimumT), stepMs:Number(stepMs), wineImage,
  artifact:pin(path.join(root,'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe')),
  data:pin(path.join(root,'productions/zilog/work/src/win32/data.dat')),
  producers:['dump-s03-completion.sh','winmmstub/winmmstub.c','winmmstub/section03-probe.c','winmmstub/section03-probe.h']
    .map(n=>pin(path.join(root,'productions/zilog/work/oracle',n))),
  dllSha256:hash(dll), files:files.map(n=>({...pin(path.join(out,n)),bytes:fs.statSync(path.join(out,n)).size}))};
fs.writeFileSync(path.join(out,'run.json'), JSON.stringify(run,null,2)+'\n');
console.log(`section03: ${files.length} native files captured in ${out}`);
NODE
