# acebox — reading the single-file Haujobb releases

Elements and We Are ship as **one executable each**. Their whole data directory is
appended as an ACE archive and read back at runtime by a statically linked UNACE
1.2. Between them they hold **80 of the 252 `.HJB` files** — the gap between a
172-file corpus and the whole thing.

```sh
uv run --with acefile tools/acebox/acebox.py extract \
    originals/haujobb/hjb_elef/elements.exe /tmp/hjb/elements
uv run --with acefile tools/acebox/acebox.py extract \
    originals/haujobb/hjb_we/WE_ARE.EXE     /tmp/hjb/we_are
```

No container: `acefile` is pure Python, and `uv run --with` supplies it without
touching the environment. If it is missing the tool says so and exits **77 —
absent**, the same contract as `rarbox.sh` and `ppcbox.sh`.

`originals/` is read-only. Extract to scratch, never back into the tree.

## Measured

| | signatures | real archives | entries | `.HJB` | extent |
|---|---|---|---|---|---|
| `elements.exe` | 3 | 1 | 115 | 39 | `0x560d0..0x2d32ff` (2,609,711 B) |
| `WE_ARE.EXE` | 3 | 1 | 94 | 41 | `0x4b0d0..0x87c56b` (8,590,491 B) |

115 matches the triage's corrected count (the earlier 122 counted header lines in a
listing). Every one of the 209 entries matches its stored CRC-32.

## Two traps, both of which cost time here

**The archive does not end at EOF.** Carving from the main header to the end of the
executable produces a file that opens cleanly and then dies with `header CRC failed`
— because a reader walks headers until it runs out of file, and there are megabytes
of executable after the last entry. The failure names the CRC and means the extent.
`acebox.py` finds the end by walking, stopping at the first header whose CRC does
not check out; there is no end marker to look for.

**The signature is not the archive.** Each executable contains **three** `**ACE**`
byte sequences and only one is a real main header — the static UNACE decoder carries
the signature as a comparison constant, and compressed data throws up coincidences.
Taking the first hit happens to work here; taking any hit by pattern alone is how
you end up debugging a decoder against a string literal. The decidable test is the
header's own CRC-16 plus type 0 plus the magic at +3, and the tool prints its
verdict on **all three** candidates rather than quietly keeping one.

## ACE stores CRC-32 without the final inversion

Compare against `~zlib.crc32(data) & 0xffffffff`, or a perfectly good extraction
reports every entry as corrupt. The same convention governs the header CRC-16 that
identifies a real main header, so getting it wrong makes every archive invisible
rather than merely unverified.

## What verifies the result

Unlike the RAR side there is **no second free ACE implementation to diff against** —
The Unarchiver recognises the format and lists zero entries, and Debian's 7-Zip has
no ACE codec. The format pays for that itself, and the corpus pays again:

1. **Every entry carries a stored CRC-32**, checked here against every extracted
   file. 209/209 match.
2. **Every `.HJB` must then parse to byte-exact EOF.** Over the whole restored
   corpus: **251 of 252 exact**, the single exception being `Strain3D.HJB`'s 24
   trailing zero bytes — which is the *already documented* exception, reproduced
   rather than newly introduced. A mis-decompressed file does not survive a
   recursive grammar to the last byte by accident.
3. **Both readers agree.** `npm run test:haujobb` over the restored corpus:
   **252/252** against the independent Python oracle.

## Corruption propagates forward, so a partial extraction means nothing

Seen to fail: flipping **one byte** at `0x100000` of `elements.exe` — inside the
compressed data, about a quarter of the way through the archive — and re-running:

```
acebox: 85 of 115 entr(y/ies) did not come out intact; extraction is not usable
```

The 30 that survive are entries **0-29**, and every entry from **30** onward fails.
That is not 85 independent corruptions: the LZ77 dictionary is carried across entry
boundaries, so damage anywhere ruins everything after it, even though **no entry
here sets the SOLID flag** (measured: 0 of 115) and the format lets you believe
otherwise.

Which is why this tool fails the whole extraction rather than writing out the good
entries and warning about the rest. "113 of 115 files extracted" from an ACE is not
a partial success, it is an unreliable result with a reassuring number attached.
Healthy runs return 0; a missing input, an executable with no ACE in it, and a
missing `acefile` all return 77.

## The whole corpus, from a clean checkout

```sh
tools/rarbox/rarbox.sh extract originals/haujobb/channel/Satellite/data.rar /tmp/hjb/channel5
tools/rarbox/rarbox.sh extract originals/haujobb/hjb_liqu/liquid.wen        /tmp/hjb/liquid
uv run --with acefile tools/acebox/acebox.py extract originals/haujobb/hjb_elef/elements.exe /tmp/hjb/elements
uv run --with acefile tools/acebox/acebox.py extract originals/haujobb/hjb_we/WE_ARE.EXE     /tmp/hjb/we_are

HAUJOBB_CORPUS="originals/haujobb /tmp/hjb/channel5 /tmp/hjb/liquid /tmp/hjb/elements /tmp/hjb/we_are" \
  npm run test:haujobb                                    # 252/252
```
