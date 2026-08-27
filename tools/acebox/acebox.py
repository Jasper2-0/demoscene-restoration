#!/usr/bin/env python3
"""acebox.py - recover the ACE archives embedded in the single-file Haujobb releases.

    uv run --with acefile tools/acebox/acebox.py list    <exe>
    uv run --with acefile tools/acebox/acebox.py extract <exe> <outdir>

Elements and We Are ship as ONE executable each, with their whole data directory
appended as an ACE archive and a static UNACE 1.2 decoder linked in to read it back.
Between them they hold the ~80 .HJB files that stand between a 172-file corpus and
the full 252.

THE ARCHIVE DOES NOT END AT EOF, AND THAT IS THE WHOLE PROBLEM. Carving from the
main header to the end of the executable produces a file that opens fine and then
fails with "header CRC failed", because a reader walks headers until it runs out of
file and there are megabytes of executable after the last entry. The extent has to
be found by walking, not assumed.

THE SIGNATURE IS NOT THE ARCHIVE, EITHER. Each of these executables contains THREE
`**ACE**` byte sequences and only one is a real main header: the static UNACE
decoder carries the signature as a comparison constant, and compressed data
coincidentally contains it too. Picking the first hit works here by luck; picking
any hit by pattern alone is how you end up debugging a decoder against a string
literal. The decidable test is the header's own CRC-16 plus type 0 plus the magic
at +3 -- run on all three candidates, exactly one passes in each executable.

WHAT VERIFIES THE RESULT. Unlike the RAR side (see tools/rarbox/) there is no second
free ACE implementation to diff against: The Unarchiver recognises the format and
lists zero entries. The format pays for that itself, twice over:

  1. every entry carries a stored CRC-32, checked here against every extracted file
  2. every .HJB must then parse to byte-exact EOF (`npm run test:haujobb`)

ACE STORES CRC-32 WITHOUT THE FINAL INVERSION. Compare against
`~zlib.crc32(data) & 0xffffffff` or a perfectly good extraction reports every single
entry as corrupt. The same convention applies to the header CRC-16 used above.

`originals/` is READ ONLY. Extract to a scratch directory, never back into the tree.

Exit: 0 extracted and verified - 1 a checksum failed - 77 apparatus or input absent
"""
import os
import struct
import sys
import zlib

MAGIC = b"**ACE**"
TYPE_MAIN, TYPE_FILE = 0, 1


def ace_crc32(buf):
    """ACE's CRC-32: the usual polynomial with NO final inversion."""
    return (~zlib.crc32(buf)) & 0xFFFFFFFF


def ace_crc16(buf):
    return ace_crc32(buf) & 0xFFFF


def read_header(d, o):
    """Return (hcrc, hsize, body) at offset o, or None if it cannot be a header."""
    if o < 0 or o + 4 > len(d):
        return None
    hcrc, hsize = struct.unpack_from("<HH", d, o)
    if hsize == 0 or o + 4 + hsize > len(d):
        return None
    body = d[o + 4 : o + 4 + hsize]
    if ace_crc16(body) != hcrc:
        return None
    return (hcrc, hsize, body)


def walk(d, start):
    """Validate a main header at `start` and walk its file headers.

    Returns (end_offset, n_files) or None. The walk stops at the first header whose
    CRC does not check out, which is where the archive ends and the rest of the
    executable begins -- there is no end marker to look for.
    """
    h = read_header(d, start)
    if not h:
        return None
    _, hsize, body = h
    if body[0] != TYPE_MAIN or body[3:10] != MAGIC:
        return None
    o = start + 4 + hsize
    n = 0
    while True:
        h = read_header(d, o)
        if not h:
            break
        _, hsize, body = h
        if body[0] != TYPE_FILE:
            break
        packsize = struct.unpack_from("<I", body, 3)[0]
        o += 4 + hsize + packsize
        n += 1
    return (o, n)


def find_archives(d):
    """Every real ACE archive in `d`, as (start, end, nfiles). Candidates that fail
    the header CRC are reported by the caller rather than silently dropped."""
    hits, off = [], 0
    while True:
        sig = d.find(MAGIC, off)
        if sig < 0:
            return hits
        start = sig - 7
        got = walk(d, start)
        hits.append((sig, start, got))
        off = sig + 1


def main(argv):
    if len(argv) < 2 or argv[0] not in ("list", "extract"):
        sys.stderr.write(__doc__.split("\n\n")[1] + "\n")
        return 2
    cmd, exe = argv[0], argv[1]
    if not os.path.isfile(exe):
        sys.stderr.write("acebox: no such file: %s (absent)\n" % exe)
        return 77
    try:
        import acefile
    except ImportError:
        sys.stderr.write("acebox: acefile is not installed (absent).\n")
        sys.stderr.write("acebox: run through uv, which supplies it without polluting the environment:\n")
        sys.stderr.write("acebox:   uv run --with acefile tools/acebox/acebox.py %s\n" % " ".join(argv))
        return 77

    d = open(exe, "rb").read()
    hits = find_archives(d)
    real = [(s, g) for (_, s, g) in hits if g]
    print("%s: %d bytes, %d **ACE** signature(s), %d real archive(s)"
          % (os.path.basename(exe), len(d), len(hits), len(real)))
    for sig, start, got in hits:
        if got:
            end, n = got
            print("  0x%08x  ARCHIVE  %3d entries, 0x%x..0x%x (%d bytes)" % (start, n, start, end, end - start))
        else:
            # Named, not hidden: this is the static UNACE decoder's own constant, or
            # a coincidence inside compressed data. Saying so stops the next reader
            # from assuming the tool missed something.
            print("  0x%08x  not a main header (header CRC / type / magic) - decoder constant or coincidence" % start)
    if not real:
        sys.stderr.write("acebox: no valid ACE main header in %s (absent)\n" % exe)
        return 77

    if cmd == "list":
        for start, (end, _) in real:
            with acefile.open_from_bytes(d[start:end]) if hasattr(acefile, "open_from_bytes") \
                    else _open_bytes(acefile, d[start:end]) as f:
                for e in f:
                    print("  %-32s %9d  %s" % (e.filename, e.filesize, e.comment or ""))
        return 0

    if len(argv) < 3:
        sys.stderr.write("acebox: extract needs an output directory\n")
        return 2
    outdir = argv[2]
    os.makedirs(outdir, exist_ok=True)

    total, bad = 0, []
    for start, (end, _) in real:
        with _open_bytes(acefile, d[start:end]) as f:
            for e in f:
                # A corrupt entry can fail two ways and both mean the same thing:
                # the LZ77/Huffman stream can blow up mid-decode, or it can decode
                # to bytes that miss the stored checksum. Report either as a finding
                # rather than letting a decoder traceback out of a tool.
                try:
                    data = f.read(e)
                except Exception as ex:
                    bad.append("%s (%s: %s)" % (e.filename, type(ex).__name__, ex))
                    continue
                # The archive's own claim about its contents, checked rather than
                # trusted -- and checked with ACE's non-inverted CRC, or all of it
                # would look corrupt.
                if e.crc32 is not None and ace_crc32(data) != e.crc32:
                    bad.append("%s (CRC-32 mismatch)" % e.filename)
                    continue
                # Entries carry DOS paths ("DATA\\Alice.HJB"). Flatten to the base
                # name: the engine opens them by name out of one directory anyway,
                # and a backslash is a legal filename character on this host.
                name = e.filename.replace("\\", "/").split("/")[-1]
                with open(os.path.join(outdir, name), "wb") as out:
                    out.write(data)
                total += 1

    if bad:
        for n in bad[:20]:
            sys.stderr.write("acebox: BAD ENTRY: %s\n" % n)
        if len(bad) > 20:
            sys.stderr.write("acebox: ... and %d more\n" % (len(bad) - 20))
        sys.stderr.write("acebox: %d of %d entr(y/ies) did not come out intact; extraction is not usable\n"
                         % (len(bad), len(bad) + total))
        return 1
    print("acebox: %d file(s) extracted, every one matching its stored CRC-32" % total)
    return 0


def _open_bytes(acefile, buf):
    """acefile takes a path or a file object; give it the carved bytes in memory so
    nothing has to be written to disk just to be read back."""
    import io
    return acefile.open(io.BytesIO(buf))


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
