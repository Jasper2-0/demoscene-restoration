#!/usr/bin/env python3
"""re.py — small reading aids over a linear disassembly of synergy.exe (UPX-unpacked: synergy.unpacked.exe).

  python3 -I productions/synergy/work/tools/re.py asm                 # (re)build work/re/out/syn.asm with objdump
  python3 -I productions/synergy/work/tools/re.py fn  <start> <end> [all]   # listing, strings and thunks resolved
  python3 -I productions/synergy/work/tools/re.py xref <addr>...       # who calls/jumps to addr, through thunks
  python3 -I productions/synergy/work/tools/re.py str <regex>          # strings in .rdata/.data + raw code xrefs
  python3 -I productions/synergy/work/tools/re.py f32 <addr>...        # float constants
  python3 -I productions/synergy/work/tools/re.py c <addr>... [--dis]  # Ghidra's decompile (or listing) of the functions at addr
  python3 -I productions/synergy/work/tools/re.py index                # (re)build the function index over syn.c / syn.dis

MODE: REPORT — prints listings. It decides nothing and always exits 0 on valid input.
OBSERVABLE: objdump's LINEAR sweep of .text. A linear sweep desynchronises after data in
            code (jump tables, the debug build's frame-descriptor blobs after `ret`), so a
            missing cross-reference here is not evidence of absence — check-editor-entry
            found a thunk this view had missed. Use byte scans for negatives.
UNITS: virtual addresses, hex, image base 0x400000.
WHICH EXE: SYN_SLUG=synergy (default) or SYN_SLUG=synergy-remix. Solar's remix is a
            sibling build by the same coders, so the same reading aids serve both; each
            production's listings land under its own work/re/out/.
"""
import sys, re, struct, bisect, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.environ.get('SYN_SLUG', 'synergy')
if SLUG not in ('synergy', 'synergy-remix'):
    sys.exit(f'SYN_SLUG must be synergy or synergy-remix, got {SLUG!r}')
WORK = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(HERE))), SLUG, 'work')
EXE = os.path.join(WORK, 'unpacked', SLUG, SLUG + '.unpacked.exe')
ASM = os.path.join(WORK, 're', 'out', 'syn.asm')

def pe():
    d = open(EXE, 'rb').read()
    o = struct.unpack_from('<I', d, 0x3c)[0]; n = struct.unpack_from('<H', d, o + 6)[0]; opt = struct.unpack_from('<H', d, o + 20)[0]
    base = struct.unpack_from('<I', d, o + 52)[0]; secs = []
    for i in range(n):
        s = o + 24 + opt + 40 * i; vs, va, rs, ro = struct.unpack_from('<IIII', d, s + 8)
        secs.append((d[s:s + 8].rstrip(b'\0').decode(), base + va, rs, ro))
    return d, secs
def off(secs, va):
    for _, a, rs, ro in secs:
        if a <= va < a + rs: return ro + va - a
    return None
def lines():
    out = []
    for line in open(ASM, errors='replace'):
        m = re.match(r'\s*([0-9a-f]+):\s+(.*)', line)
        if m: out.append((int(m.group(1), 16), m.group(2).strip()))
    return out
def cstr(d, secs, va):
    o = off(secs, va)
    if o is None: return None
    e = d.find(b'\0', o); s = d[o:e]
    return s.decode() if 1 <= len(s) < 200 and all(32 <= c < 127 for c in s) else None

cmd = sys.argv[1] if len(sys.argv) > 1 else ''
if cmd == 'asm':
    os.makedirs(os.path.dirname(ASM), exist_ok=True)
    with open(ASM, 'w') as f: subprocess.run(['objdump', '-d', '--x86-asm-syntax=intel', '--no-show-raw-insn', EXE], stdout=f, check=True)
    print('wrote', ASM)
elif cmd == 'fn':
    d, secs = pe(); L = lines(); th = {}
    for a, ins in L:
        m = re.match(r'jmp\t0x([0-9a-f]+)', ins)
        if m and a < 0x530000: th[a] = int(m.group(1), 16)
    s, e = int(sys.argv[2], 16), int(sys.argv[3], 16); full = len(sys.argv) > 4
    for a, ins in L:
        if a < s or a > e: continue
        ins = re.sub(r' <\.text\+0x[0-9a-f]+>', '', ins); note = ''
        for h in re.findall(r'0x([0-9a-f]{6,8})', ins):
            v = int(h, 16)
            if v in th: note += f' ->{th[v]:x}'
            c = cstr(d, secs, v)
            if c and v >= 0x7ac000: note += f'  "{c}"'
        if full or note or re.match(r'(cmp|test|j|call|ret)', ins): print(f'{a:x}: {ins}{note}')
elif cmd == 'xref':
    L = lines()
    starts = [L[i][0] for i in range(len(L) - 1) if L[i][1].startswith('push\tebp') and L[i + 1][1].startswith('mov\tebp, esp')]
    fn = lambda a: starts[max(0, bisect.bisect_right(starts, a) - 1)]
    tgt = {}
    for a, ins in L:
        m = re.match(r'(call|jmp|j\w+)\t0x([0-9a-f]+)', ins)
        if m: tgt.setdefault(int(m.group(2), 16), []).append((a, m.group(1)))
    def show(t, depth=0, seen=None):
        seen = seen or set()
        for a, k in tgt.get(t, []):
            if a < 0x530000 and k == 'jmp' and a not in seen:
                seen.add(a); print('  ' * depth + f'thunk {a:x} -> {t:x}'); show(a, depth + 1, seen)
            else: print('  ' * depth + f'{k} at {a:x} in fn {fn(a):x}')
    for h in sys.argv[2:]:
        t = int(h, 16); print(f'== refs to {t:x} (fn {fn(t):x})'); show(t)
elif cmd == 'str':
    d, secs = pe(); pat = re.compile(sys.argv[2].encode(), re.I)
    text = [s for s in secs if s[0] == '.text'][0]; t = d[text[3]:text[3] + text[2]]
    for name, va, rs, ro in secs:
        if name not in ('.rdata', '.data'): continue
        for m in re.finditer(rb'[\x20-\x7e]{2,}', d[ro:ro + rs]):
            if pat.search(m.group()):
                a = va + m.start(); n = struct.pack('<I', a); x = []; i = t.find(n)
                while i >= 0 and len(x) < 6: x.append(hex(text[1] + i)); i = t.find(n, i + 1)
                print(f'{name} {a:08x} {m.group().decode()[:110]!r} xrefs={x}')
elif cmd == 'f32':
    d, secs = pe()
    for h in sys.argv[2:]:
        a = int(h, 16); o = off(secs, a); print(f'{a:x} f32={struct.unpack_from("<f", d, o)[0]!r} f64={struct.unpack_from("<d", d, o)[0]!r} u32={struct.unpack_from("<I", d, o)[0]:#x}')
elif cmd in ('c', 'index'):
    # syn.c / syn.dis come from tools/ghidra/ExportDecomp.java / ExportDisasm.java, with
    # "// ==== name @ address ====" markers. NOTE (METHOD.md §3): Ghidra's decompiler drops
    # x87 expressions silently; for any arithmetic, read the --dis listing beside it.
    import json
    out = os.path.join(WORK, 're', 'out')
    idxp = os.path.join(out, 'index.json')
    if cmd == 'index' or not os.path.exists(idxp):
        idx = {}
        for kind in ('c', 'dis'):
            pos = 0; prev = None
            with open(os.path.join(out, 'syn.' + kind), 'rb') as f:
                for line in f:
                    if line.startswith(b'// ==== '):
                        m = re.match(rb'// ==== (\S+) @ ([0-9a-f]+) ====', line)
                        if prev: idx[prev][kind] = [idx[prev][kind][0], pos]
                        prev = m.group(2).decode().lstrip('0'); idx.setdefault(prev, {'name': m.group(1).decode()})[kind] = [pos, None]
                    pos += len(line)
            if prev: idx[prev][kind] = [idx[prev][kind][0], pos]
        json.dump(idx, open(idxp, 'w')); print('indexed', len(idx), 'functions')
    if cmd == 'c':
        idx = json.load(open(idxp)); kind = 'dis' if '--dis' in sys.argv else 'c'
        for h in [a for a in sys.argv[2:] if not a.startswith('--')]:
            e = idx.get(h.lower().lstrip('0'))
            if not e or kind not in e: print(f'// no function at {h}'); continue
            with open(os.path.join(out, 'syn.' + kind), 'rb') as f:
                f.seek(e[kind][0]); sys.stdout.write(f.read(e[kind][1] - e[kind][0]).decode(errors='replace'))
else:
    print(__doc__); sys.exit(2)
