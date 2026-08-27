# Oracle for Tribes: run the ORIGINAL's own 32-bit code, not a reimplementation.
#
# bod's `virtri` is not an emulator — it is a loader. It maps the DOS4GW LE (or
# PMODE/W) image, MD5s it to identify which release it is, patches the ~23 libc
# and DOS entry points that release uses, and then executes the original 386
# code NATIVELY, with SDL 1.2 standing in for the video and audio hardware.
#
# That is why this image is linux/386: the demo's own instructions run on the
# CPU. On Apple Silicon that means qemu underneath Docker, which is slow but
# faithful — we want determinism, not speed.
#
# SDL 1.2 is the interception point. PTC's job (hand out a truecolor surface,
# blit it) maps one-for-one onto SDL_CreateRGBSurfaceFrom / SDL_Flip, so
# SDL_Flip is exactly "one finished frame".
FROM --platform=linux/386 debian:bullseye-slim

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update -qq && apt-get install -y --no-install-recommends \
      libsdl1.2debian xvfb xauth \
      gcc libc6-dev libsdl1.2-dev \
      ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /oracle
COPY sdlhook.c /oracle/sdlhook.c
# -m32 is redundant in a linux/386 image but stated so a mis-tagged base fails
# loudly here rather than producing a 64-bit shim that silently never loads.
RUN gcc -m32 -shared -fPIC -O2 -o /oracle/sdlhook.so /oracle/sdlhook.c -ldl

COPY run-oracle.sh /oracle/run-oracle.sh
RUN chmod +x /oracle/run-oracle.sh
ENTRYPOINT ["/oracle/run-oracle.sh"]
