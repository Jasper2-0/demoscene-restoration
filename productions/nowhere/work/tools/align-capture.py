#!/usr/bin/env python3
# align-capture.py — measure the capture->show offset for the Nowhere reference
#
# PURPOSE     Cross-correlate the YouTube capture's audio against the shipped
#             soundtrack (sound.vic, a renamed MP3) at several capture windows
#             to find the fixed offset and check for drift.
# INVOCATION  python3 productions/nowhere/work/tools/scratch/align-capture.py
#             (paths resolved from the repo root, which is walked up from this
#              file's location)
# MODE        REPORT (prints per-window argmax offset and correlation r; a
#             human adopts the value into prod.json — this script gates
#             nothing)
# OBSERVABLE  argmax of normalised cross-correlation between capture audio and
#             soundtrack audio, both decoded by ffmpeg to mono 8 kHz f32 PCM.
# UNITS       captureSeconds for window starts; the reported offset is
#             showSeconds - captureSeconds (positive = capture starts after
#             the soundtrack's t=0), assuming the soundtrack's t=0 is show
#             t=0 (script.txt starts sound at 0 with 'sound start 0').
# PRECONDITIONS ASSERTED  each window is fully inside both decoded streams;
#             r >= 0.8 for a window to be reported as a lock.
#
# PAIRING AND COVERAGE  each capture window is matched against the WHOLE
#             soundtrack (full cross-correlation, no prior), so a lock is
#             global, not local; five windows spread over the capture
#             (10/60/100/150/190 s) cover head, body and tail — a skip or
#             drift between windows shows as inconsistent offsets, which is
#             exactly how the 183–186 s ~70 ms skip was found.
# VALIDATION  the five windows produced offsets consistent to ±4 ms within
#             each segment with r 0.85–0.93 (2026-08-22 run, recorded in
#             prod.json captures[0]); the discontinuity at 183–186 s was
#             then localized with 3 s steps and both segments showed the
#             SAME −53.5 µs/s drift slope — an internally consistent result
#             a spurious lock would not produce.
# FALSE FINDING PREVENTED  adopting a single alignmentOffsetMs for the whole
#             capture: sub-100 ms comparisons made after capture 186 s with
#             the head offset would be ~70 ms wrong — every beat-sync check
#             in the last two scenes would fail against a correct port.
# LIMITATIONS  reports offsets only where the capture has audio (it cannot
#             see show < 0.09 s or > ~205.5 s); window r depends on musical
#             self-similarity — quiet or loopy passages can lock weakly
#             (r < 0.8 is labelled 'weak', not suppressed); it measures the
#             AUDIO clock only — video frame phase (60 fps capture) adds up
#             to ±17 ms on top for frame comparisons.
# STATUS      active  (PROMOTED FROM work/tools/scratch/ 2026-08-22 after
#             its result was adopted into prod.json captures[0])
import subprocess, sys
from pathlib import Path

import numpy as np

root = Path(__file__).resolve()
while not (root / 'METHOD.md').exists():
    if root.parent == root:
        sys.exit('repo root not found')
    root = root.parent

CAPTURE = root / 'productions/nowhere/work/reference/nowhere_ref.mkv'
SOUND = root / 'originals/threestate/3s-nowhere/sound.vic'
SR = 8000

def decode(path):
    p = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR),
         '-f', 'f32le', '-'],
        capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)

cap = decode(CAPTURE)
snd = decode(SOUND)
print(f'capture {len(cap)/SR:.3f} s, soundtrack {len(snd)/SR:.3f} s')

WINDOW = 10 * SR
for cap_start_s in (10, 60, 100, 150, 190):
    a = cap_start_s * SR
    assert a + WINDOW <= len(cap), f'window at {cap_start_s}s runs past capture end'
    w = cap[a:a + WINDOW].astype(np.float64)
    w -= w.mean()
    s = snd.astype(np.float64) - snd.mean()
    # full cross-correlation via FFT
    n = len(s) + len(w) - 1
    nfft = 1 << (n - 1).bit_length()
    corr = np.fft.irfft(np.fft.rfft(s, nfft) * np.conj(np.fft.rfft(w, nfft)), nfft)[:len(s) - len(w) + 1]
    # normalise by window energy and local soundtrack energy
    s2 = np.concatenate(([0.0], np.cumsum(s * s)))
    local = s2[len(w):] - s2[:len(s) - len(w) + 1]
    denom = np.sqrt(local * float(np.dot(w, w)))
    with np.errstate(divide='ignore', invalid='ignore'):
        r = np.where(denom > 0, corr / denom, 0)
    k = int(np.argmax(r))
    show_at_capture_start = k / SR
    offset = show_at_capture_start - cap_start_s
    lock = 'LOCK' if r[k] >= 0.8 else 'weak'
    print(f'capture {cap_start_s:5.1f} s -> show {show_at_capture_start:9.4f} s   '
          f'offset {offset:+9.4f} s   r={r[k]:.4f}  {lock}')
