#!/usr/bin/env python3
"""Draw-stream oracle — what the ORIGINAL submits to Direct3D 8, per frame.

MODE:       REPORT — prints the stream and writes a fixture. Exits 1 only when
            nothing was recorded, which is an invocation failure, not a verdict.
OBSERVABLE: the ORDERED list of primitives the original submits for one frame,
            with the D3D8 state in force at each. State is OBSERVED — the fake
            device is the state machine the binary talks to — never reconstructed.
UNITS:      `vertexCount` is vertices, never triangles. `stride` is bytes.
            `--ms` is MUSIC milliseconds; one simulation step is 1000/30 ms.

  .venv/bin/python targets/drawstream.py --scenes 0,1,2,3,4 --render 4
  .venv/bin/python targets/drawstream.py --scenes 4 --render 4 --frames 2   # smoke

Writes the tools/DRAWSTREAM.md envelope, so the PORT's side — recorded by an
entirely different machine (tools/record-minid3d8-draws.mjs) — is diffable
against it, draw for draw, in submission order.

WHY THIS AND NOT WINEBOX. Two properties of sonnet specifically:

  * Its geometry is DrawPrimitiveUP / DrawIndexedPrimitiveUP only
    (re/engine/D3D8_API.md) — the USER-POINTER variants. A text log records the
    pointer, so Wine's +d3d8 channel is blind to every vertex, exactly as
    +opengl was blind to Wonder's 84% submitted through glVertex3fv. Here the
    pointer is an address in a memory we own.
  * winebox addresses an instant by holding QueryPerformanceCounter
    (tools/winebox/oracle-at.sh), which works because QPC is a DLL call. Sonnet's
    clock is MiniFMOD's own time table, statically linked into a 65,536-byte
    binary with nothing to hook. Under emulation the clock is not a problem to
    work around — it is an input (see CLOCK_VA below).

THE RNG STREAM IS SEQUENTIAL AND SHARED. Scene 4's build state only exists
after scenes 0-3 have drawn their numbers, so `--scenes` builds in object order
from the image seed exactly as the timeline's init pass does. `--scenes 4`
alone is a MACHINERY SMOKE TEST and its geometry is not the original's.
"""

import argparse
import base64
import json
import pathlib
import struct
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from emu import SonnetEmu, INIT_VA, fixture_dir  # noqa: E402
import d3d8fake  # noqa: E402

CTOR_VA = 0x408d72      # __fastcall(this)
BUILD_VA = 0x4082a9     # __thiscall(this, sceneIdx)
VTBL_PTRS = 0x418e68    # PTR array the FACTORY installs: reset/render/event/dtor
CLOCK_VA = 0x402f01     # returns "now" in ms — FUN_004060c9 calls it for lastMs
INIT_POSITION = 0xffff  # the script's setup sentinel (js/timeline.js)
TIMELINE = pathlib.Path(__file__).resolve().parents[4] / 'web' / 'assets' / 'timeline.json'

BORDER_CTOR_VA = 0x406539   # FUN_00406539 — the BORDER/camera object's ctor,
                            # objects[2] in js/scenes.js and constructed BEFORE
                            # every scene. It draws from the shared RNG and then
                            # RESEEDS it (srand(4000), srand(5000)), so the seed
                            # every scene build starts from is whatever this
                            # leaves — NOT 1. Omitting it put this target at the
                            # wrong stream position for every scene, which is
                            # what made its per-scene seeds disagree with the
                            # port's own warm-store record everywhere but one.
                            # `new 0x38` then the ctor, per FUN_00402cdf.

SPRITE_INIT_VA = 0x4026be   # FUN_004026be — allocates DAT_00474880, the 2D
                            # sprite MATERIAL, and its image surface. The real
                            # program calls it from the D3D device init
                            # (FUN_00401575, D3D8_API.md §1.1) — which the oracle
                            # skips, because the fake device is installed
                            # directly rather than created. Without it
                            # DAT_00474880 is NULL and FUN_00401d12 (the material
                            # state helper) faults reading flags at +0xc, 135
                            # draws into the frame.

PASS_VA = 0x406004         # FUN_00406004(this, t) — one scene pass: six masked walks
TRAVERSAL_VA = 0x405f8b     # FUN_00405f8b(this, mask, t, mode) — the MASKED scene
                            # graph walk. FUN_00406004 calls it four times per
                            # pass (masks 2, 0xc, 2, 4), and `#drawAll` in the
                            # port collapses all four into one traversal. Tagging
                            # each draw with the walk that issued it is what turns
                            # "the order differs" into "which mask each mesh is in".

SHADOW_DRAWS = 2 * 65536 * 16   # PINNED, as in scenebuild.py
STEP_MS = 1000.0 / 30.0         # one simulation step: FRAME_BASE / rate, rate=30
ROW_SECONDS = 6 * 2.5 / 92      # js/timeline.js — one script row


def pos_to_ms(p):
    return (((p >> 8) * 64 + (p & 0xff)) * ROW_SECONDS) * 1000.0


def ms_to_pos(ms):
    rows = int((ms / 1000.0) / ROW_SECONDS)
    return ((rows // 64) << 8) | (rows % 64)


# scene index -> timeline OBJECT index, read off the port's own scene*.js
# `new Landscape(d3d, sceneIdx, {objIndex})` calls. They are not the same number:
# scene 4 (beach) is object 7.
#
# ⚠ THERE IS NO SCENE 6. The demo builds indices 0,1,2,3,4,5,7,8 — eight scenes
# through nine slots — and index 6 is simply never constructed. Building it
# consumes RNG the original never consumes, which silently corrupts every seed
# comparison downstream while looking like a more thorough run.
OBJ_FOR_SCENE = {0: 3, 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 7: 9, 8: 10}
BUILT_SCENES = sorted(OBJ_FOR_SCENE)          # 0,1,2,3,4,5,7,8 — no 6


def lcg_advance(seed, n):
    for _ in range(n):
        seed = (seed * 214013 + 2531011) & 0xffffffff
    return seed


def set_clock(emu, ms):
    """Make time an INPUT: patch the ms source to `mov eax, imm32; ret`.

    Strictly better than winebox's SUNF_QPC_HOLD — no binary patch ships, no
    environment variable, and the value is exact rather than a held counter that
    the demo samples whenever it happens to look.

    THE PATCH MUST BE FLUSHED, and for months it was not. Unicorn (QEMU) caches
    the translated block at CLOCK_VA the first time it runs, and a later
    mem_write to that code does NOT invalidate it, so every call returned the
    FIRST value written — 0, from the setup call. Every frame then saw
    dt = 0: the m8 sunset ramp sat at t = 0 although m8 fired and +0x145 read 1,
    and re/scenes/DRAW_ORDER.md blamed the event replay ("flag145 never armed")
    and ruled per-draw state and vertex data out of every comparison.
    Measured 2026-12-04: writes of 100, 200, 300 returned 100, 100, 100 without
    the flush and 100, 200, 300 with it. The read-back below keeps it that way."""
    emu.write(CLOCK_VA, b'\xb8' + struct.pack('<I', int(ms) & 0xffffffff) + b'\xc3')
    emu.uc.ctl_remove_cache(CLOCK_VA, CLOCK_VA + 6)
    got = emu.call(CLOCK_VA)
    if got != (int(ms) & 0xffffffff):
        raise RuntimeError(f'set_clock({ms}): the clock returns {got} — a stale '
                           f'translation of the patched code at {CLOCK_VA:#x}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--scenes', default='0,1,2,3,4')
    ap.add_argument('--render', type=int, default=4, help='which built scene to render')
    ap.add_argument('--frames', type=int, default=48,
                    help='frames to advance before the one that is kept')
    ap.add_argument('--ms', type=float, default=None,
                    help='music ms of the LAST frame (default: frames * one step)')
    ap.add_argument('--layer', type=int, default=None,
                    help='default: the layer the script assigns (event m252)')
    ap.add_argument('--pos', default=None,
                    help='music position, e.g. 0x151f — replays the script up to it')
    ap.add_argument('--verts', action='store_true', help='keep vertex bytes in the fixture')
    args = ap.parse_args()
    scenes = [int(x) for x in args.scenes.split(',') if x != '']
    bad = [x for x in scenes if x not in OBJ_FOR_SCENE]
    if bad:
        print(f'no such scene {bad} — the demo builds {BUILT_SCENES} (there is no '
              f'scene 6). Building one it never builds consumes RNG it never '
              f'consumes.', file=sys.stderr)
        return 2
    if args.render not in scenes:
        print(f'--render {args.render} is not among --scenes {scenes}', file=sys.stderr)
        return 2

    emu = SonnetEmu(heap_mb=1024)
    d3d = d3d8fake.install(emu)
    emu.call(INIT_VA)
    assert emu.seed == 1, f'image init should leave seed 1, got {emu.seed:#x}'
    # The part of device init that is NOT device creation, and that the render
    # path needs. See SPRITE_INIT_VA.
    emu.call(SPRITE_INIT_VA)

    # objects[2] BEFORE the scenes — see BORDER_CTOR_VA. __fastcall(this).
    border = emu.alloc(0x38)
    emu.call(BORDER_CTOR_VA, this=border)
    print(f'border built, seed {emu.seed:#010x} (was 0x00000001)', flush=True)

    # Fast-forward the shadow bake exactly as scenebuild.py does: its ~10^9
    # instruction ray march is minutes each under TCG and its only STREAM effect
    # is SHADOW_DRAWS unconditional draws.
    emu.write(0x40e923, b'\xc2\x0c\x00')
    from unicorn import UC_HOOK_CODE
    from unicorn.x86_const import UC_X86_REG_ECX, UC_X86_REG_ESP

    # Per-scene bake boundaries, in the SAME units the port records for its warm
    # store (js/warmstore.js `shadows[]`: streamEntry / streamExit around
    # FUN_0040e923). Directly comparable, which is what makes a bisect possible.
    bakes = []

    def on_bake(uc, address, size, user):
        this = uc.reg_read(UC_X86_REG_ECX)
        buf = emu.u32(this + 0x24)
        if buf:
            emu.write(buf, b'\xff' * 0x10000)
        entry = emu.seed
        emu.seed = lcg_advance(emu.seed, SHADOW_DRAWS)
        bakes.append({'scene': cur_scene[0],
                      'streamEntry': f'0x{entry:08x}',
                      'streamExit': f'0x{emu.seed:08x}'})
    emu.uc.hook_add(UC_HOOK_CODE, on_bake, begin=0x40e923, end=0x40e923)

    # PRNG state at the ENTRY of each array builder FUN_00407983 calls, in build
    # order. The port records the same points (scene7.js, `__bakeProbe`), so a
    # wrong build order or a stray rand() shows up as the first entry that differs.
    # Added 2026-12-05 for scene 5's tree (wrong leaf count in either order).
    BUILDERS = {0x409d45: 'E tree', 0x40c1b2: 'B curtain', 0x40b0b0: 'C/D cluster',
                0x40c721: 'F prop', 0x40bc63: 'A spire', 0x40f803: 'G bird',
                0x4080e0: 'glitter', 0x40ec28: 'clouds', 0x40d1f1: 'precip'}
    builder_entries = []

    def on_builder(uc, address, size, user):
        builder_entries.append({'scene': cur_scene[0], 'builder': BUILDERS[address],
                                'seed': f'0x{emu.seed:08x}'})
    for va in BUILDERS:
        emu.uc.hook_add(UC_HOOK_CODE, on_builder, begin=va, end=va)

    # FUN_00416036(id, w, h, buf) — every texgen program run (cdecl; id at [esp+4]).
    # A cache HIT draws no randoms, so the seed trail shows which runs were live.
    def on_texgen(uc, address, size, user):
        esp = uc.reg_read(UC_X86_REG_ESP)
        builder_entries.append({'scene': cur_scene[0], 'builder': f'texgen {emu.u32(esp + 4) & 0xff}',
                                'seed': f'0x{emu.seed:08x}'})
    emu.uc.hook_add(UC_HOOK_CODE, on_texgen, begin=0x416036, end=0x416036)
    # Texgen already ran (the border build) before this hook existed, so its
    # translation block is cached WITHOUT the hook: flush it, as set_clock does.
    emu.uc.ctl_remove_cache(0x416036, 0x416037)

    # Tag draws by traversal. __thiscall: this in ECX, mask/t/mode on the stack.
    from unicorn.x86_const import UC_X86_REG_ESP
    # `pass` counts FUN_00406004 calls IN THIS FRAME (reset with the frame below);
    # `n` is the walk within that pass, 0..5. FUN_00405f8b has no other caller
    # (out/sonnet.c), and FUN_00406004 calls it exactly six times — masks 1, 4, 2,
    # 0xc, 2, 4 — so (pass, n) names a walk without depending on which walks
    # happened to emit draws. The PORT tags its draws with the same `pass`
    # (tools/record-minid3d8-draws.mjs: one #drawAll per FUN_00406004 call), which
    # is what lets tools/compare-drawstream.mjs pair streams pass by pass.
    # `in` says where the draw happened: 'walk' (inside FUN_00405f8b), 'pass'
    # (inside FUN_00406004 but between walks — the camera node's render), or None
    # (outside any pass). A TAG MUST END WHEN ITS CALL RETURNS: before 2026-12-04
    # nothing cleared it, so every draw the Landscape issues AFTER its pass (the
    # render tail) inherited the last walk's mask/mode — which is how DRAW_ORDER.md
    # came to read "mask 4, mode 2: 37 draws, terrain among them" off a stale tag.
    # The end of each call is caught by a code hook on its return address.
    walk = {'pass': -1, 'n': -1, 'mask': None, 'mode': None, 'in': None}
    returns = {}            # return address -> 'walk' | 'pass'

    def on_return(uc, address, size, user):
        kind = returns.get(address)
        if kind == 'walk' and walk['in'] == 'walk':
            walk['in'] = 'pass'
            walk['mask'] = walk['mode'] = None
            walk['node'] = walk['flags'] = walk['nodeVtbl'] = None
        elif kind == 'pass' and walk['in'] in ('pass', 'walk'):
            walk['in'] = None
            walk['n'] = -1
            walk['mask'] = walk['mode'] = None
            walk['node'] = walk['flags'] = walk['nodeVtbl'] = None

    def arm_return(uc, kind):
        ret = struct.unpack('<I', uc.mem_read(uc.reg_read(UC_X86_REG_ESP), 4))[0]
        if ret not in returns:
            returns[ret] = kind
            uc.hook_add(UC_HOOK_CODE, on_return, begin=ret, end=ret)

    def on_pass(uc, address, size, user):
        walk['pass'] += 1
        walk['n'] = -1
        walk['mask'] = walk['mode'] = None
        walk['in'] = 'pass'
        arm_return(uc, 'pass')

    # THE NODE behind each draw. FUN_00405f8b reads each child's flags at
    # node+0xa4 (`this_00[0x29]`) before routing it, so the last such read
    # before a draw names the node that issued it. At walk entry `this` (ECX)
    # holds the child array (+0) and count (+4); `flag_at` maps each child's
    # +0xa4 address to (index, node). A memory-read hook is costly, so it is
    # armed for the KEPT frame only (see the step loop).
    from unicorn.x86_const import UC_X86_REG_ECX, UC_X86_REG_EIP
    flag_at = {}

    def on_walk(uc, address, size, user):
        esp = uc.reg_read(UC_X86_REG_ESP)
        mask, _t, mode = struct.unpack('<III', uc.mem_read(esp + 4, 12))
        walk['n'] += 1
        walk['mask'] = mask
        walk['mode'] = mode & 0xff
        walk['node'] = walk['flags'] = walk['nodeVtbl'] = None
        walk['in'] = 'walk'
        arm_return(uc, 'walk')
        root = uc.reg_read(UC_X86_REG_ECX)
        arr, count = struct.unpack('<II', uc.mem_read(root, 8))
        flag_at.clear()
        for i in range(min(count, 4096)):
            node = struct.unpack('<I', uc.mem_read(arr + 4 * i, 4))[0]
            flag_at[node + 0xa4] = (i, node)

    def on_flag_read(uc, access, address, size, value, user):
        hit = flag_at.get(address)
        if hit is None or size != 4:
            return
        eip = uc.reg_read(UC_X86_REG_EIP)
        if not (TRAVERSAL_VA <= eip < PASS_VA):
            return
        i, node = hit
        walk['node'] = i
        walk['flags'] = struct.unpack('<I', uc.mem_read(address, 4))[0]
        walk['nodeVtbl'] = f'0x{struct.unpack("<I", uc.mem_read(node, 4))[0]:08x}'
    emu.uc.hook_add(UC_HOOK_CODE, on_pass, begin=PASS_VA, end=PASS_VA)
    emu.uc.hook_add(UC_HOOK_CODE, on_walk, begin=TRAVERSAL_VA, end=TRAVERSAL_VA)
    d3d.walk = walk

    # THE REAL RENDER, which is the whole difference from scenebuild.py — that
    # target deliberately stubs slot 1 because it only wants the build stream.
    render_va = emu.u32(VTBL_PTRS + 4)
    vt = emu.alloc(0x10)
    for i in range(4):
        emu.set_u32(vt + i * 4, emu.u32(VTBL_PTRS + i * 4))

    set_clock(emu, 0)
    objs = {}
    cur_scene = [None]

    # CONSTRUCT EVERY OBJECT FIRST, THEN BUILD THEM — the port's order
    # (js/scenes.js `buildScenes`: nine constructors, then a loop of `build()`).
    # Interleaving ctor/build per scene, which is what scenebuild.py does and
    # what this target did first, consumes the SHARED stream in a different
    # order, and build order is part of the spec (re/scenes/TREE_IMPOSTOR.md).
    # Comparing per-scene seeds against the port is meaningless until the two
    # sequences match.
    for idx in scenes:
        this = emu.alloc(0x2000)
        emu.set_u32(this, vt)
        # THE TIME BASE, which the FACTORY sets and no constructor does.
        # FUN_00402e4e creates each object, stores `+0x0c = 0x41f00000` (30.0f),
        # and only then calls slot 0. Skipping the store left +0x0c = 0, so
        # FUN_004060db's dt = elapsed / (1000 / +0x0c) was elapsed / inf = 0 on
        # every frame: with the clock also frozen (set_clock), no ramp, camera or
        # cloud ever advanced. Measured 2026-12-04 at the beach: m8 fired, +0x145
        # read 1, lastMs advanced once the clock was flushed, and dt stayed 0
        # until this store.
        emu.set_u32(this + 0x0c, 0x41f00000)
        emu.call(CTOR_VA, this=this)
        objs[idx] = this
    print(f'constructed {len(scenes)} objects, seed {emu.seed:#010x}', flush=True)

    for idx in scenes:
        cur_scene[0] = idx
        this = objs[idx]
        print(f'scene {idx}: build …', flush=True)
        try:
            emu.call(BUILD_VA, idx, this=this, timeout_s=3600)
        except Exception as e:
            print(f'scene {idx}: FAIL {e}')
            print(f'  unknown D3D method: {d3d.unknown_hit}')
            print(f'  unmapped: {emu.unmapped}')
            print(f'  api tail: {emu.api_log[-6:]}')
            raise
        print(f'scene {idx}: built, seed {emu.seed:#010x} '
              f'({emu.last_call_seconds:.0f} s)', flush=True)
        for b in [x for x in bakes if x['scene'] == idx]:
            print(f'  bake  scene {idx}  entry {b["streamEntry"]}  '
                  f'exit {b["streamExit"]}', flush=True)
        for e in [x for x in builder_entries if x['scene'] == idx]:
            print(f'  enter scene {idx}  {e["builder"]:12} seed {e["seed"]}', flush=True)

    this = objs[args.render]

    # REPLAY THE SCRIPT, or the object never draws. reset() clears `visible`
    # (+0x15) and the build tail calls it, so a freshly built Landscape renders
    # NOTHING — which is what the first run of this target reported, and it
    # reads exactly like a broken recorder.
    #
    # The events come from web/assets/timeline.json, which is extracted from
    # this same binary, so replaying it is not a second source of truth. Order
    # is the port's (js/timeline.js): every t == 0xffff setup event first, then
    # the rest in script order up to the position.
    obj_index = OBJ_FOR_SCENE.get(args.render, args.render)
    events = json.loads(TIMELINE.read_text())
    events = events.get('events', events) if isinstance(events, dict) else events
    mine = [e for e in events if e.get('obj') == obj_index]
    pos = int(args.pos, 16) if args.pos else None
    event_va = emu.u32(VTBL_PTRS + 8)

    def fire(e):
        # __thiscall event(method, float param, u32 raw) — the float is passed
        # by its BITS, which is what the script stores in `u32`.
        emu.call(event_va, e['m'], e.get('u32', 0), this=this)

    # Setup events first, as js/timeline.js's init() does.
    # EXCEPT m3, which IS the build (FUN_00409acb case 3 -> FUN_004082a9): the
    # loop above already performed it, in the demo's order. Replaying it built
    # the rendered scene a SECOND time from the stream state after every build,
    # so each fixture drew a different random instance of its own scene. Scene
    # 5's tree had 1365 leaves instead of the 1348 its load-time build makes,
    # which the port matches exactly. The port's build() is idempotent
    # (scene7.js `if (this.built) return`). Found 2026-12-05 by hooking every
    # FUN_00409d45 call: two trees in a single "scene 5" run.
    for e in mine:
        if e['t'] == INIT_POSITION and e['m'] != 3:
            fire(e)
    timed = sorted([e for e in mine if e['t'] != INIT_POSITION], key=lambda e: e['t'])

    # WHERE TO START STEPPING, and why it is exact rather than a shortcut.
    # An object does nothing before its first script event: reset() zeroed its
    # timers at build and it is not `visible`, so render returns immediately and
    # nothing accumulates. Starting the clock at that first event therefore
    # reproduces the state at target exactly, without emulating the thousands of
    # frames the demo spends in earlier scenes.
    start_pos = timed[0]['t'] if timed else 0
    start_ms = pos_to_ms(start_pos)
    last_ms = args.ms if args.ms is not None else (
        pos_to_ms(pos) if pos is not None else start_ms + args.frames * STEP_MS)
    nsteps = max(1, int(round((last_ms - start_ms) / STEP_MS)) + 1)
    print(f'obj {obj_index}: {len(mine)} script events; stepping '
          f'{nsteps} frames from {start_pos:#06x} ({start_ms:.0f} ms) '
          f'to {last_ms:.0f} ms', flush=True)

    layer = args.layer if args.layer is not None else 0

    # ADVANCE IN WHOLE SIMULATION STEPS, the same grid the port now steps
    # (web/js/scene7.js #stepsDue). Both sides on one grid means a difference
    # between them is a difference in the demo rather than in the cadence.
    d3d.recording = True
    d3d.frames = 0
    cursor = 0
    try:
        for k in range(nsteps):
            ms = start_ms + k * STEP_MS
            # DISPATCH AS WE STEP, not all up front. obj 7's script fires at
            # 0x1200, 0x1300 and 0x1500 — spread across the scene — and firing
            # them together would put the object in a state it is never in.
            # This is js/timeline.js's dispatchUpTo, on the same grid.
            p = ms_to_pos(ms)
            while cursor < len(timed) and timed[cursor]['t'] <= p:
                fire(timed[cursor]); cursor += 1
            set_clock(emu, ms)
            # Keep only the LAST frame: the fake device clears on Present, and
            # nothing calls Present here, so clear explicitly per frame.
            d3d.draws = []
            walk['pass'] = -1; walk['n'] = -1; walk['mask'] = walk['mode'] = None
            walk['in'] = None
            if k == nsteps - 1:
                from unicorn import UC_HOOK_MEM_READ
                emu.uc.hook_add(UC_HOOK_MEM_READ, on_flag_read)
            d3d.frames += 1
            emu.call(render_va, layer, this=this, timeout_s=3600)
        partial = None
    except Exception as e:
        # KEEP WHAT WAS RECORDED. The frame stops where the emulator runs out of
        # implemented surface, and the draws before that point are real — the
        # extend-as-encountered contract is meant to leave evidence, not to
        # discard it. The fixture is MARKED partial so nothing downstream can
        # mistake a truncated frame for a short one.
        partial = {'error': str(e), 'unknownD3D': d3d.unknown_hit,
                   'unmapped': emu.unmapped, 'apiTail': emu.api_log[-8:],
                   'drawsBefore': len(d3d.draws)}
        print(f'render: STOPPED after {len(d3d.draws)} draws — {e}')
        print(f'  unknown D3D method: {d3d.unknown_hit}')
        print(f'  unmapped: {emu.unmapped}')
        print(f'  api tail: {emu.api_log[-8:]}')
    d3d.recording = False

    draws = d3d.draws
    for d in draws:
        d['vertsDigest'] = 'sha256:' + __import__('hashlib').sha256(
            d['verts'].encode()).hexdigest()[:16]
        if not args.verts:
            d.pop('verts', None)
            d.pop('indices', None)

    record = {
        'api': {'name': 'd3d8', 'version': 8},
        'side': 'original',
        # The command that reproduces THIS fixture: --pos when it was given (it
        # decides the instant; --frames is then unused), else --frames/--ms.
        'source': f'oracle/targets/drawstream.py --scenes {args.scenes} '
                  f'--render {args.render} '
                  + (f'--pos {args.pos}' if args.pos else
                     f'--frames {args.frames}' + (f' --ms {args.ms}' if args.ms is not None else '')),
        'at': {'position': (f'0x{int(args.pos, 16):04x}' if args.pos else None),
               'scene': args.render, 'songMs': last_ms},
        'frame': d3d.frames - 1,
        'partial': partial,
        'draws': draws,
    }

    print(f'\nscene {args.render} @ {last_ms:.1f} ms  '
          f'{len(draws)} draws, {sum(d["vertexCount"] for d in draws)} vertices  '
          f'(last of {d3d.frames} rendered frames)')
    for d in draws[:8]:
        print(f'  {d["i"]:3}  {d["prim"]:<14} {d["vertexCount"]:6}v  '
              f'stride {d["stride"]}  tex {d["textures"]}')
    if len(draws) > 8:
        print(f'  … {len(draws) - 8} more')

    out = fixture_dir('drawstream', f'scene{args.render}_{int(last_ms)}ms')
    (out / 'draws.jsonl').write_text(json.dumps(record) + '\n')
    print(f'wrote {out}/draws.jsonl')

    if not draws:
        print('FAIL: the original submitted nothing. An empty stream and a perfect\n'
              '      match are the same JSON, so this is loud rather than written out\n'
              '      as a clean diff.', file=sys.stderr)
        return 1
    if partial:
        print(f'PARTIAL: the frame stopped early — {partial["drawsBefore"]} draws are\n'
              f'         real, the rest of the frame is missing. Not a comparison.',
              file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
