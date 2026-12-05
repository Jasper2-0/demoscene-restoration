#!/usr/bin/env python3
"""Float-state checkpoints inside the ORIGINAL texgen VM (FUN_00416036).

The texgen oracle (targets/texgen.py) compares OUTPUT BYTES. A float that is one
float32 step off rarely flips a byte, so output bytes cannot hold the port's
float32 arithmetic: on 2026-12-05 replacing op 12's exp with Math.exp changed no
output byte at all while every one of program 14's blend inputs differed. These
checkpoints hash the canvas FLOATS (16-byte texels, native order) at fixed points:

  prog 7  @ 0x413ed9 (box blur entry, 1st call)  -> op 3's output (lattice noise)
  prog 14 @ 0x4154e5 (layer blend entry, 1st)    -> src = op 12's output (gaussian)
  prog 17 @ 0x413434 (op 16 epilogue, 1st)       -> canvas after op 16 (white noise)

Only SHA-256 digests are committed (fixtures/texgen_floats/checkpoints.json).
web/test/oracle_test.mjs recomputes them from the port's runTexgen probe.

  .venv/bin/python targets/texgen_floats.py
"""
import hashlib
import json
import pathlib
import struct
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from emu import SonnetEmu, INIT_VA  # noqa: E402
from unicorn import UC_HOOK_CODE  # noqa: E402
from unicorn.x86_const import UC_X86_REG_ESP, UC_X86_REG_EBX  # noqa: E402

TEXGEN_VA = 0x416036
W = H = 256


def canvas_at_arg(uc, argoff):
    """Canvas object pointer at [esp+argoff] on function entry -> its float data."""
    esp = uc.reg_read(UC_X86_REG_ESP)
    canvas = struct.unpack('<I', bytes(uc.mem_read(esp + argoff, 4)))[0]
    data = struct.unpack('<I', bytes(uc.mem_read(canvas, 4)))[0]
    return bytes(uc.mem_read(data, W * H * 16))


def blend_src(uc):
    esp = uc.reg_read(UC_X86_REG_ESP)
    src = struct.unpack('<I', bytes(uc.mem_read(esp + 0x10, 4)))[0]   # (w,h,dst,SRC,...)
    return bytes(uc.mem_read(src, W * H * 16))


def op16_end(uc):
    # ebx walked one past the last texel (0x41342b add ebx,0x10 per texel)
    return bytes(uc.mem_read(uc.reg_read(UC_X86_REG_EBX) - W * H * 16, W * H * 16))


CHECKPOINTS = [
    ('prog07_blur_in', 7, 0x413ed9, lambda uc: canvas_at_arg(uc, 4)),
    ('prog14_blend0_src', 14, 0x4154e5, blend_src),
    ('prog17_op16_out', 17, 0x413434, op16_end),
]


def main():
    out = {'note': 'SHA-256 of canvas floats at fixed points inside the emulated original '
                   '(targets/texgen_floats.py). Recorded, not edited.', 'checkpoints': {}}
    for name, pid, va, grab in CHECKPOINTS:
        emu = SonnetEmu(heap_mb=256)
        got = []

        def on(uc, addr, size, ud, grab=grab, got=got):
            if not got:
                got.append(grab(uc))
        emu.uc.hook_add(UC_HOOK_CODE, on, begin=va, end=va)
        emu.uc.ctl_remove_cache(va, va + 1)
        emu.call(INIT_VA)
        o = emu.alloc(W * H * 4)
        emu.call(TEXGEN_VA, pid, W, H, o, timeout_s=900)
        assert got, f'{name}: {va:#x} never reached'
        out['checkpoints'][name] = {'program': pid, 'va': hex(va), 'floats': W * H * 4,
                                    'sha256': hashlib.sha256(got[0]).hexdigest()}
        print(f'{name}: {out["checkpoints"][name]["sha256"][:16]}', flush=True)
    d = pathlib.Path(__file__).resolve().parent.parent / 'fixtures' / 'texgen_floats'
    d.mkdir(parents=True, exist_ok=True)
    (d / 'checkpoints.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
