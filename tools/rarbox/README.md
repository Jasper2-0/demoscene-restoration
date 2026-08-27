# rarbox — reading the Haujobb productions' embedded RAR payloads

Three of the nine productions do not ship their scenes as loose files. Channel 5
keeps them in `data.rar` and Liquid in `liquid.wen` — both plain RAR 2.0 despite
the extension, both read at runtime through `urarlib`. Together they hold **110 of
the 252 `.HJB` files** in the corpus, so without them `npm run test:haujobb` checks
62 files and says so.

```sh
tools/rarbox/rarbox.sh list    originals/haujobb/channel/Satellite/data.rar
tools/rarbox/rarbox.sh extract originals/haujobb/channel/Satellite/data.rar /tmp/hjb/channel5
tools/rarbox/rarbox.sh extract originals/haujobb/hjb_liqu/liquid.wen        /tmp/hjb/liquid

HAUJOBB_CORPUS="originals/haujobb /tmp/hjb/channel5 /tmp/hjb/liquid" npm run test:haujobb
```

`originals/` is mounted **read-only**; nothing in this repo may write to it. Extract
to a scratch directory, never back into the tree.

## Why a container

Homebrew ships `unrar` from a cask as an unsigned binary, and a current macOS
Gatekeeper kills it on exec. The shell then reports **"no such file or directory"
for a symlink that plainly resolves** — which reads like a broken install rather
than a signing refusal, and sends you to `brew reinstall` instead of to a
container. Same contract as `ppcbox.sh` and `winebox`: if the apparatus cannot run,
exit **77 — absent**, never pass silently.

## Two decoders, and why that is not paranoia

| | |
|---|---|
| `unrar` | RARLAB's own UnRAR 6.21 — the reference implementation. **Primary.** |
| `unar` | The Unarchiver 1.10.1, a wholly separate codebase. **The check.** |

`extract` runs both into staging trees and compares every file by sha256. A
**content disagreement exits 1** and promotes nothing: two decoders reading the
same bytes differently means one is wrong and neither result is usable. A
**coverage gap** — one decoder declining a file the other read — prints
`UNCONFIRMED` and does not fail, because it is a limitation rather than a
contradiction, and hiding it would be worse than naming it.

That check earned its keep on the first archive it saw.

## What it found

`unar` fails on **12 of the 112 entries** across the two archives — one in Channel
5 (`Poem.HJB`, "Attempted to read more data than was available") and eleven in
Liquid — where `unrar` reads all 112.

The tie is broken by a third oracle that knows nothing about RAR: **a correctly
extracted `.HJB` parses to byte-exact EOF.** All 112 of unrar's files do, including
`Poem.HJB` (1410 frames, 3 nodes, 1 material). A mis-decompressed file does not
survive a recursive grammar to the last byte by accident, so `unrar` is right and
`unar` has a real decoder bug on these RAR 2.0 entries. Recorded here so nobody
re-litigates it from the `UNCONFIRMED` lines alone.

## Two dead ends, so they are not retried

- **libarchive / `bsdtar`** lists these archives perfectly and then cannot extract
  them: `Prefix found: Inappropriate file type or format` after the first entry,
  identically on libarchive 3.6.2 (Debian) and 3.7.4 (macOS). **Listing is not
  reading** — do not re-add it as a decoder on the strength of a working
  `bsdtar -tf`.
- **7-Zip** in Debian ships without the RAR codec, so `7zz x` fails with "Cannot
  open the file as archive", which looks exactly like a corrupt payload and is not.
  `7zz i | grep -i rar` is empty in that image.

## Still out of reach

Elements and We Are embed **ACE**, not RAR, and are not served by this tool. Their
decoder is `docs/haujobb/tools/ace2.py`, which needs no container. That is the
remaining ~80 files between 172/252 and the full corpus.

## Licence

UnRAR is in Debian `non-free` because its source may not be used to build a RAR
*compressor*. Extraction — and building this image locally to do it — is what the
licence exists to permit. The image is not published anywhere.
