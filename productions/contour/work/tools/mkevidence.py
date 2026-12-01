#!/usr/bin/env python3
"""mkevidence.py — (re)write productions/contour/work/evidence/claims/*.json with current hashes.

MODE: EXTRACT. Run from the repository root after the gates are green; tools/evidence-check.mjs then
holds the records against the files. The claim text is the reviewed statement of what is proven.
OBSERVABLE: the files the records pin (port modules with EVIDENCE markers, tests, extractor outputs,
notes, the pinned exe), hashed as they are on disk.
UNITS: files (sha256 per file).
"""
import re, hashlib, json, glob, os
R = 'productions/contour/'
h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
MARK = '// EVIDENCE: contour.show [PROVEN]'
impl = []
for f in sorted(glob.glob(R + 'web/js/engine/*.js') + glob.glob(R + 'web/js/effects/*.js')):
    if f.endswith('index.js'): continue
    src = open(f).read()
    if MARK not in src: continue
    region = src[src.index(MARK):]
    syms = re.findall(r'^(?:export )?(?:class|function|async function) ([A-Za-z_]\w*)', region, re.M)
    if not syms: syms = re.findall(r'^export const ([A-Za-z_]\w*)', region, re.M)
    for y in syms[:12]: impl.append({'path': f, 'symbol': y, 'mode': 'authentic', 'sha256': h(f)})
tests = [('work/verify/plan-digests.mjs', 'plan-digests'), ('work/verify/plan-vs-oracle.mjs', 'plan-vs-oracle'), ('work/verify/frames-vs-oracle.mjs', 'frames-vs-oracle')]
exe = 'originals/tbl/contour.exe'
artifact = {'path': exe, 'sha256': h(exe), 'availability': 'optional'}
def produced(out, prod, cmd, anchors):
    return {'kind': 'extractor-output', 'path': R + out, 'anchors': anchors, 'producer': {'path': R + prod, 'command': ['node', R + prod] + cmd, 'sha256': h(R + prod)}, 'sha256': h(R + out)}
ev = [
    produced('web/js/timeline-data.js', 'work/tools/extract-timeline.mjs', ['--check'], ['the 91 timeline events after the CRT initialisers ran']),
    produced('web/js/image-data.js', 'work/tools/extract-timeline.mjs', ['--check'], ['.rdata and initialised .data, read by VA']),
    produced('work/verify/filedat-manifest.json', 'work/tools/extract-filedat.mjs', ['--check'], ['the FILEDAT files the JPEG textures, scenes and MP3 come from']),
    produced('work/verify/oracle-plan.json', 'work/verify/plan-digests.mjs', ['--bless'], ['457 traced frames, 6 oracle runs, blessed after plan-vs-oracle passed on each']),
]
notes = lambda f, a: {'kind': 'analysis', 'path': R + f, 'sha256': h(R + f), 'anchors': a}
show = {
    '$schema': '../../../../../work/evidence/schema.json', 'schemaVersion': 1, 'id': 'contour.show', 'production': 'contour', 'status': 'PROVEN',
    'claim': {
        'summary': "Contour's show as the pinned contour.exe draws it: every Direct3D 6 call of 457 traced frames (6 oracle runs at 100 ms of show time per frame, covering every part from the first frame to the exit at 192.5 s) is identical in the port, every float bit for bit, every texture by content hash.",
        'details': "Proven differentially against the original running under Wine 8.0 with its clock made an input (work/oracle/run.sh + ctwinmm: the waveOut position is a model stepped per Flip): work/verify/plan-vs-oracle.mjs replays the port on each run's own per-frame clock and finds all 457 traced frames identical (dense100 63, full100 77, jace-fx 115, contlogo-dense 135, letters-ends 37, bally-edges 30); plan-digests.mjs holds the port to those frames hermetically (oracle-plan.json). Pixels: frames-vs-oracle.mjs over 78 grabs of full100 (drawn the Wine way, ?wine), mean 99.08% of pixels within 4 steps of 565, every frame >= 91.3% (thresholds in prod.json verify.noise; the residual is rasteriser and 16-bit blend rounding). The page itself draws Direct3D's texture wrapping, which Wine lacks: contour.wine-rendering. Data comes only from extractors: the timeline and .data/.rdata image (extract-timeline.mjs, emulating the CRT initialisers), FILEDAT (extract-filedat.mjs), JPEG textures decoded bit-exactly with libjpeg (engine/jpeg.js, gate jpeg-decoder). NOT covered: frames between traced ones and step sizes other than 100 ms (contour.untraced-steps), the audio (contour.audio), the exit mechanism (contour.exit), heap/stack values the original never initialises (contour.uninitialised), and the REMASTER: the page's viewer default (?remaster; ?original and every harness URL get the port) is a deliberate departure, every change of it behind show.remaster / the backend's remaster option (engine/uvmap.js; the remaster branches in effects/bally.js, contlogo.js, jace.js, letters.js, zoomer.js; backend-gl.js mapNext and remasterQuad). The proof above is of the port's path through those files; plan-digests holds it, since the remaster draws nothing in that path.",
    },
    'artifact': artifact,
    'evidence': ev + [notes('work/re/ENGINE.md', ['A frame (0x415d90', 'The display context API']), notes('work/re/NOTES.md', ['The oracle (2026-11-30'])],
    'dependsOn': [], 'implementation': impl,
    'tests': [{'path': R + p, 'name': n, 'kind': 'differential', 'sha256': h(R + p)} for p, n in tests],
}
nb = notes('work/re/NOTES.md', ['The oracle (2026-11-30'])
trace = {'kind': 'runtime-trace', 'path': R + 'work/verify/oracle-plan.json', 'sha256': h(R + 'work/verify/oracle-plan.json')}
others = [
    ('untraced-steps', 'UNKNOWN', 'Frames not traced, and frame steps other than 100 ms, are not compared.',
     "The show keeps state across frames (timers, posted messages, credit3's accumulating smear, the zoomer's plate-7 time), so the original's picture is a function of the sequence of frame times. The page steps at the display's rate from the audio clock; only 100 ms steps were traced, and step independence was checked only for 0..7.8 s (runs pixA vs step10).",
     'Record a run at CT_STEP_US=16667 with CT_D3D_FRAMES over the whole show and run plan-vs-oracle on it.'),
    ('audio', 'UNKNOWN', "The music is the FILEDAT MP3 decoded by the browser, not by the exe's decoder; nothing compares the two.",
     'The exe decodes test.mp3 with its own layer III decoder (0x404000..0x408000) into a 256 KiB ring; the port plays the browser decode of the same bytes. Sample-level agreement is not measured.',
     "Record the ring's bytes in ctwinmm (waveOutWrite buffer at each timer tick) and compare with a reference decode."),
    ('exit', 'HYPOTHESIS', 'The show ends at 192.5 s because the MP3 decoder reads the ID3v1 trailer as a frame header and exits.',
     'OBSERVED: "Error:MPEG2.0 unsupported" and exit after the Flip at playUs 192.4 s in every full run. The mechanism (fill rule of 0x403160 against 7,425 frames) predicts the 192.5 s tick exactly (engine/mp3end.js) but was not traced.',
     'Log 0x404010 calls and the decoder read offset in ctwinmm around 192 s.'),
    ('uninitialised', 'UNKNOWN', 'Values the original never initialises are modelled by what Wine gave them.',
     "flash and linefx vertex UVs (no texture bound: recorded as wildcards), bloem/grid1fx base fields +0x78/+0x88/+0x90 (GlobalAlloc'd, never written: behave as 0 under the oracle), the clock before the music opens (uninitialised MMTIME on the stack).",
     'Run the original on real Windows / another Wine version and compare the first frames and the bloem/grid1fx layers.'),
]
cap = 'productions/contour/work/reference/contour_party.avi'
wine_rec = {'$schema': '../../../../../work/evidence/schema.json', 'schemaVersion': 1, 'id': 'contour.wine-rendering', 'production': 'contour', 'status': 'OBSERVED',
  'claim': {'summary': "The oracle's pictures are Wine's rendering, which lacks Direct3D 6 texture wrapping (WRAPU/WRAPV); the port implements wrapping and is closer to the original on real hardware there.",
            'details': "Jace's bloem, grid1fx and flash write each vertex's UV as frac(u + t) and switch WRAPU/WRAPV on. Wine 8 does not wrap, so seam triangles smear the whole texture and the scroll moves in steps (reported from the original). On the party capture at bloem's swirl the port drawn with wrapping is closer than drawn the Wine way: mean |Δ| per channel 8.76 vs 12.33 at 82 s, 10.58 vs 13.61 at 83 s (work/tools/compare-hardware.mjs). The capture's alignment is assumed (its length equals the show's). frames-vs-oracle draws with ?wine so that it still tests everything else against the oracle."},
  'artifact': {'path': cap, 'sha256': '7dff1e83345dcba07c83e45f6dfb4449b67a070e94ceacda06d6d4cfa8e2de7d', 'availability': 'optional'},
  'evidence': [{'kind': 'runtime-trace', 'path': R + 'work/verify/oracle-wine-wrap.json', 'anchors': ['82.0', '83.0'], 'sha256': h(R + 'work/verify/oracle-wine-wrap.json')}, notes('work/re/ENGINE.md', ['Drawing it'])],
  'dependsOn': [], 'implementation': [], 'tests': []}
out = R + 'work/evidence/claims/'
os.makedirs(out, exist_ok=True)
json.dump(show, open(out + 'show.json', 'w'), indent=2)
for rid, st, summ, det, probe in others:
    rec = {'$schema': '../../../../../work/evidence/schema.json', 'schemaVersion': 1, 'id': 'contour.' + rid, 'production': 'contour', 'status': st,
           'claim': {'summary': summ, 'details': det}, 'artifact': artifact, 'evidence': [nb], 'dependsOn': [], 'implementation': [], 'tests': [], 'nextProbe': probe}
    json.dump(rec, open(out + rid + '.json', 'w'), indent=2)
json.dump(wine_rec, open(out + 'wine-rendering.json', 'w'), indent=2)
print(len(impl), 'implementation entries;', len(others), 'other records')
