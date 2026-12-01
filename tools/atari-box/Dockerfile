# atari-box — the Atari ST toolchain and oracle for the repo's first ST production (motus).
#
#   docker build -t atari-box tools/atari-box
#
# PURPOSE:    assemble the authors' 68000 source (vasm) and run ST programs headless
#             (Hatari + EmuTOS), so builds are reproducible and oracles hermetic — the
#             winebox idea, for the ST.
# PINS:       vasm 2.0f from StarWolf3000/vasm-mirror at commit a13e7e7 (the upstream site
#             refuses automated downloads: HTTP 403, 2026-11-29), and vasm 1.8f (tag
#             release-v1.8f, 2019-07-04) as vasmm68k_mot_1.8f: the version motus was built
#             with (its source reproduces the published out.tos byte for byte only with 1.8f); EmuTOS 1.4 192k ROMs, zip
#             sha256 59abac06…; Hatari from Debian bookworm (2.4.1+dfsg-2).
# LIMITATIONS: EmuTOS is not Atari's TOS. A demo that drives the hardware directly rarely
#             cares, but anything it reads from the ROM (system variables, line-A, fonts)
#             can differ from a real TOS 1.x/2.x machine.
# STATUS:     2026-11-29.
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential ca-certificates curl unzip git hatari xvfb python3 \
    && rm -rf /var/lib/apt/lists/*
ARG VASM_COMMIT=a13e7e728a3dd5a9ba468bf479119e0bc23e70fd
RUN git clone -q https://github.com/StarWolf3000/vasm-mirror /tmp/vasm && cd /tmp/vasm \
    && git checkout -q ${VASM_COMMIT} && make -s CPU=m68k SYNTAX=mot \
    && cp vasmm68k_mot /usr/local/bin/ \
    && git checkout -q release-v1.8f && make -s clean >/dev/null 2>&1; make -s CPU=m68k SYNTAX=mot \
    && cp vasmm68k_mot /usr/local/bin/vasmm68k_mot_1.8f && cd / && rm -rf /tmp/vasm
ARG EMUTOS_SHA256=59abac06a2d29b0864c5a7cfb2af65f022c337aed34188e174a9a08cc737e4bc
RUN curl -sL -o /tmp/emutos.zip "https://sourceforge.net/projects/emutos/files/emutos/1.4/emutos-192k-1.4.zip/download" \
    && echo "${EMUTOS_SHA256}  /tmp/emutos.zip" | sha256sum -c - \
    && mkdir -p /opt/emutos && unzip -q -j /tmp/emutos.zip 'emutos-192k-1.4/etos192uk.img' -d /opt/emutos \
    && rm /tmp/emutos.zip
ENV SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy
