#!/bin/sh
# rarbox.sh — read the Haujobb productions' embedded RAR payloads in a container.
#
#   ./rarbox.sh list    <archive>
#   ./rarbox.sh extract <archive> <outdir>
#
# Three of these productions do not ship their scenes as loose files. Channel 5
# keeps them in `data.rar` and Liquid in `liquid.wen`, both read at runtime through
# urarlib, and both plain RAR 2.0 despite the extension. Together they hold ~112 of
# the 252 .HJB files in the corpus, so the full-corpus checks cannot run without
# them.
#
# WHY A CONTAINER. Homebrew ships `unrar` from a cask as an unsigned binary, and on
# a current macOS Gatekeeper kills it on exec — the shell then reports "no such file
# or directory" for a symlink that plainly resolves, which reads like a broken
# install rather than a signing refusal. Rather than ask every machine to fight
# that, the readers live in an image. Same reasoning as ppcbox.sh and winebox: if
# the apparatus cannot run, say 77 — absent, and never pass silently.
#
# EXTRACTION IS CHECKED, NOT TRUSTED. `extract` runs BOTH decoders into separate
# trees and compares every file by sha256:
#
#   unrar  is primary — RARLAB's own implementation, so it defines the answer
#   unar   is the check — a separate codebase that must reach the same bytes
#
# A CONTENT disagreement exits 1: two decoders reading the same bytes differently
# means one of them is wrong and neither result is usable. A COVERAGE gap — one
# decoder declining a file the other read — is printed as UNCONFIRMED and does not
# fail, because it is a decoder limitation rather than a contradiction, and hiding
# it would be worse than naming it. Channel 5's `Poem.HJB` is exactly this case.
#
# The residual check is downstream and stronger than either: a correctly extracted
# .HJB parses to byte-exact EOF (`npm run test:haujobb`), and a mis-decompressed one
# does not survive a recursive grammar by accident.
#
# originals/ is mounted READ-ONLY. Nothing in this repo may write to it.
set -eu

IMAGE=${RARBOX_IMAGE:-hjb-rarbox}
HERE=$(cd "$(dirname "$0")" && pwd)

# Docker Desktop on macOS keeps docker-credential-desktop inside the app bundle,
# and /usr/local/bin/docker alone cannot pull an image without it. Harmless where
# the directory does not exist. (Lifted from ppcbox.sh, which learned it the hard way.)
DESKTOP_BIN=/Applications/Docker.app/Contents/Resources/bin
if [ -d "$DESKTOP_BIN" ]; then
  case ":$PATH:" in
    *":$DESKTOP_BIN:"*) ;;
    *) PATH="$PATH:$DESKTOP_BIN"; export PATH ;;
  esac
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "rarbox: no docker on PATH." >&2
  echo "rarbox: on Linux, skip this wrapper — apt install unrar unar and use them directly." >&2
  exit 77
fi
if ! docker info >/dev/null 2>&1; then
  echo "rarbox: docker is installed but the daemon is not running (start Docker Desktop)." >&2
  exit 77
fi

if [ "${RARBOX_REBUILD:-0}" = "1" ] || ! docker image inspect "$IMAGE" >/dev/null 2>&1; then
  echo "rarbox: building $IMAGE (once) ..." >&2
  docker build -q -t "$IMAGE" -f "$HERE/Dockerfile.rarbox" "$HERE" >&2
fi

CMD=${1:?usage: rarbox.sh list <archive> | rarbox.sh extract <archive> <outdir>}
ARC=${2:?usage: rarbox.sh list <archive> | rarbox.sh extract <archive> <outdir>}
[ -f "$ARC" ] || { echo "rarbox: no such archive: $ARC" >&2; exit 77; }
ARCDIR=$(cd "$(dirname "$ARC")" && pwd)
ARCNAME=$(basename "$ARC")

case "$CMD" in
list)
  docker run --rm -v "$ARCDIR:/arc:ro" "$IMAGE" \
    sh -c "unrar lb '/arc/$ARCNAME'"
  ;;
extract)
  OUT=${3:?usage: rarbox.sh extract <archive> <outdir>}
  mkdir -p "$OUT"
  OUTDIR=$(cd "$OUT" && pwd)
  docker run --rm -v "$ARCDIR:/arc:ro" -v "$OUTDIR:/out" "$IMAGE" sh -c '
    set -eu
    ARC="/arc/'"$ARCNAME"'"
    rm -rf /out/.a /out/.b && mkdir -p /out/.a /out/.b

    # RARLAB UnRAR. -o+ overwrite, -idq quiet, x keeps stored paths.
    # It exits non-zero on a per-file failure; we want the files it DID read, so the
    # exit code is captured rather than allowed to abort the run under set -e.
    (cd /out/.a && unrar x -o+ -idq "$ARC" >/dev/null 2>&1) || echo "rarbox: unrar reported a failure" >&2
    # The Unarchiver. -D writes entries flat instead of inventing a wrapper
    # directory named after the archive, -f overwrites, -q keeps the log to findings.
    unar -q -f -D -o /out/.b "$ARC" >/dev/null 2>&1 || echo "rarbox: unar reported a failure" >&2

    # unar leaves a zero-byte stub where it failed; a real empty file would be
    # listed with size 0, so treat only stubs-for-nonempty-entries as absent.
    find /out/.b -type f -size 0 -delete

    (cd /out/.a && find . -type f | sort) > /out/.f.a
    (cd /out/.b && find . -type f | sort) > /out/.f.b

    both=0; differ=0; only_a=0; only_b=0
    while read -r f; do
      if [ -f "/out/.b/$f" ]; then
        both=$((both+1))
        ha=$(sha256sum "/out/.a/$f" | cut -d" " -f1)
        hb=$(sha256sum "/out/.b/$f" | cut -d" " -f1)
        if [ "$ha" != "$hb" ]; then
          differ=$((differ+1)); echo "rarbox: CONTENT DISAGREEMENT: $f" >&2
        fi
      else
        only_a=$((only_a+1)); echo "rarbox: UNCONFIRMED (unrar only, unar declined it): $f" >&2
      fi
    done < /out/.f.a
    while read -r f; do
      [ -f "/out/.a/$f" ] || { only_b=$((only_b+1)); echo "rarbox: UNCONFIRMED (unar only): $f" >&2; }
    done < /out/.f.b

    if [ "$differ" -gt 0 ]; then
      echo "rarbox: $differ file(s) decoded differently by the two implementations." >&2
      echo "rarbox: neither extraction is usable. Nothing promoted." >&2
      rm -rf /out/.a /out/.b /out/.f.a /out/.f.b
      exit 1
    fi

    # unrar is primary, so its tree is what gets promoted — including any file unar
    # could not read.
    (cd /out/.a && find . -type f -exec sh -c "mkdir -p \"/out/\$(dirname \"\$1\")\" && cp -p \"\$1\" \"/out/\$1\"" _ {} \;)
    n=$(wc -l < /out/.f.a | tr -d " ")
    rm -rf /out/.a /out/.b /out/.f.a /out/.f.b
    echo "rarbox: $n file(s) extracted; $both confirmed byte-identical by unar, $only_a unconfirmed"
  '
  ;;
*)
  echo "rarbox: unknown command $CMD (want: list, extract)" >&2
  exit 2
  ;;
esac
