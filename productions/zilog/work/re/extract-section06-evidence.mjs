#!/usr/bin/env node
// Extract Section 06's projected-bounds routine FUN_0040d0f3.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-section06-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  asserted instruction sites for the bounds loop, the viewport
//             clamps, and the four globals the result is published to.
// UNITS       screen pixels as f32. The clamps are 0.0 / 319.0 / 199.0, i.e. the
//             320x200 viewport in inclusive pixel indices.
//
// WHAT IT IS. FUN_0040d0f3(mesh) walks the projected 2D point array at
// [mesh+0x44] ([mesh+0x0] points, stride 8 = two floats) and computes the
// screen-space bounding box, clamped to the viewport. It publishes to
// 0x0041f1d8 (min x), 0x0041f1dc (max x), 0x0041f1e0 (min y), 0x0041f1e4
// (max y) — which are exactly the four globals Section 06's eight
// FUN_00413d11 calls read back at 0x004030c5, 0x004030a5, 0x00403087 and
// 0x004030eb. Section 06 draws a frame around the projected mesh's extent.
//
// MIN Y IS A LOOP-CARRIED x87 REGISTER. The FST at 0x0040d10e stores y[0]
// WITHOUT popping, so ST0 holds the running minimum for the whole loop and the
// FCOMP at 0x0040d13a compares against ST1, not against memory. Min/max x and
// max y round-trip through 32-bit FST float; min y stays in the register until
// the final FSTP at 0x0040d1b0. A port that reads that FCOMP as a memory
// compare computes a different box, and a wrong box is a plausible-looking
// frame rather than an obvious failure.
//
// PAIRING AND COVERAGE  all four bounds are asserted at both their loop update
//             and their publication site; the two single-use clamp constants are
//             checked against the pinned constant table.
// VALIDATION  =fsubr claims the decay is a plain FSUB, =inset moves the 5.0
//             pixel inset, =gate moves the row-1968 threshold, =lines drops one
//             of the eight calls. Each must make --check exit 1.
//             ZILOG_SECTION06_SABOTAGE=clamp changes a viewport bound, =publish
//             swaps two output globals, =stride changes the point stride,
//             =register claims min y is compared against memory. Each must make
//             --check exit 1.
// FALSE FINDING PREVENTED  swapping min y and max y at publication. Both are
//             floats written to adjacent addresses by the same routine, and the
//             resulting frame is still a rectangle around roughly the right
//             place — it just has the wrong vertical extent.
// THE SECTION DRAWS TWO NESTED RECTANGLES. The eight FUN_00413d11 calls are
// derived here by abstract interpretation of 0x00402fa0-0x004033a2 rather than
// transcribed: the FPU value, the integer registers and the ESP-relative spill
// slots are tracked, so each call's five arguments are resolved symbolically.
// Four of them come back through spill slots and cannot be read off the call
// site at all. The result is the raw bounding box and a 5.0-pixel inset of it,
// each drawn top/bottom/left/right, with the gradient direction alternating and
// the two boxes in opposite phase.
//
// THE DECAY IS AN FSUBR. At 0x00402f9b the intensity update is
// FSUBR [0x0041f204], which computes mem - ST(0), i.e. intensity -= step * 4.0.
// Reading it as FSUB inverts the sign and the frame brightens instead of fading.
// Both of Nowhere's shipped visual bugs in this repo were exactly one reversed
// x87 op, so it is asserted by mnemonic and defended by a sabotage mode.
//
// LIMITATIONS  the projection that FILLS [mesh+0x44] is not asserted here, and
//             neither is the per-frame step at [0x0041e00c].
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'section06-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_SECTION06_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'clamp', 'publish', 'stride', 'register', 'fsubr', 'inset', 'gate', 'lines']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`section06: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`section06: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');

const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3].trim() });
}
const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`0x${va.toString(16)}: expected "${want}", found "${have}" (${why})`);
  return { site: `0x${va.toString(16).padStart(8, '0')}`, instruction: want, why };
}

const shape = [
  assertSite(0x0040d0fc, 'MOV', 'EAX,dword ptr [ECX + 0x44]', 'projected 2D point array'),
  assertSite(0x0040d0ff, 'MOV', 'ECX,dword ptr [ECX]', 'point count'),
  assertSite(0x0040d103, 'FLD', 'float ptr [EAX]', 'seed from point 0'),
  assertSite(0x0040d10e, 'FST', 'float ptr [EBP + -0x8]',
    'FST, NOT FSTP: min y stays in ST0 for the whole loop'),
  assertSite(0x0040d157, 'ADD', sab === 'stride' ? 'EDX,0xc' : 'EDX,0x8',
    'stride 8 = two floats per projected point'),
  assertSite(0x0040d15a, 'DEC', 'ECX', 'one iteration per point'),
  assertSite(0x0040d15b, 'JNZ', '0x0040d115', 'the bounds loop'),
];
const compare = [
  assertSite(0x0040d117, 'FCOM', 'float ptr [EBP + 0x8]', 'min x is a memory compare'),
  assertSite(0x0040d128, 'FCOM', 'float ptr [EBP + -0x4]', 'max x is a memory compare'),
  assertSite(0x0040d13a, sab === 'register' ? 'FCOM' : 'FCOMP', sab === 'register' ? 'float ptr [EBP + -0x8]' : '',
    'min y compares ST0 against ST1, the loop-carried register'),
  assertSite(0x0040d149, 'FCOMP', 'float ptr [EBP + -0x8]', 'max y is a memory compare'),
];
const CLAMPS = [
  { site: 0x0040d160, addr: '0x0041d2c0', value: 0, role: 'min x floor' },
  { site: 0x0040d170, addr: sab === 'clamp' ? '0x0041d5cc' : '0x0041d5d0', value: 319, role: 'max x ceiling' },
  { site: 0x0040d187, addr: '0x0041d2c0', value: 0, role: 'min y floor' },
  { site: 0x0040d196, addr: '0x0041d5cc', value: 199, role: 'max y ceiling' },
];
const pinned = JSON.parse(readFileSync(resolve(here, 'pipeline-evidence.json'), 'utf8')).constants;
const clamps = CLAMPS.map((c) => {
  const rec = pinned.find((k) => k.address === c.addr);
  if (!rec) failures.push(`${c.addr}: not in the pinned constant table`);
  else if (rec.value !== c.value) {
    failures.push(`${c.addr}: pinned as ${rec.value}, this claims ${c.value} (${c.role})`);
  }
  return { ...c, site: `0x${c.site.toString(16)}` };
});
const PUB = sab === 'publish'
  ? [['0x0041f1e0', 'min y'], ['0x0041f1d8', 'min x']]
  : [['0x0041f1d8', 'min x'], ['0x0041f1e0', 'min y']];
const publish = [
  assertSite(0x0040d1b0, 'FSTP', `float ptr [${PUB[1][0]}]`, `${PUB[1][1]} leaves the register here`),
  assertSite(0x0040d1b6, 'MOV', `[${PUB[0][0]}],EAX`, PUB[0][1]),
  assertSite(0x0040d1be, 'MOV', '[0x0041f1dc],EAX', 'max x'),
  assertSite(0x0040d1c6, 'MOV', '[0x0041f1e4],EAX', 'max y'),
];
// The consumers: section 06's eight line calls read these four globals back.
const consumers = ['0x0041f1d8', '0x0041f1dc', '0x0041f1e0', '0x0041f1e4'].map((g) => ({
  global: g,
  readsInSection06: asm.split('\n').map((l) => l.trim())
    .filter((l) => l.includes(`FLD float ptr [${g}]`))
    .map((l) => parseInt(l.slice(0, 8), 16))
    .filter((va) => va >= 0x00402fa0 && va <= 0x004033a2).length,
}));

// ---- the eight line calls, derived rather than transcribed -----------------
const GLOBAL = { '0x0041f1d8': 'minX', '0x0041f1dc': 'maxX', '0x0041f1e0': 'minY', '0x0041f1e4': 'maxY' };
const INSET = sab === 'inset' ? '0x0041d298' : '0x0041d290';
const REGISTER = /^E(?:AX|BX|CX|DX|SI|DI)$/;
const espDelta = (mn, ops) => {
  if (mn === 'PUSH') return 4;
  if (mn === 'POP') return -4;
  const m = /^ESP,0x([0-9a-f]+)$/.exec(ops ?? '');
  if (mn === 'ADD' && m) return -parseInt(m[1], 16);
  if (mn === 'SUB' && m) return parseInt(m[1], 16);
  return 0;
};
const ordered = [...ins.entries()].sort((a, b) => a[0] - b[0]);
const lineCalls = [];
{
  let fpu = null, esp = 0, pending = [];
  const reg = new Map(), slot = new Map();
  for (const [va, { mn, ops }] of ordered) {
    if (va < 0x00402fa0 || va > 0x004033a2) continue;
    const glob = /\[(0x[0-9a-f]+)\]/.exec(ops ?? '');
    const store = new RegExp(`^dword ptr \\[ESP \\+ 0x([0-9a-f]+)\\],(${REGISTER.source.slice(1, -1)})$`).exec(ops ?? '');
    const load = new RegExp(`^(${REGISTER.source.slice(1, -1)}),dword ptr \\[ESP \\+ 0x([0-9a-f]+)\\]$`).exec(ops ?? '');
    const move = new RegExp(`^(${REGISTER.source.slice(1, -1)}),(${REGISTER.source.slice(1, -1)})$`).exec(ops ?? '');
    if (mn === 'FLD' && ops.startsWith('float ptr [') && glob) fpu = GLOBAL[glob[1]] ?? glob[1];
    else if (mn === 'FADD' && glob && glob[1] === INSET) fpu = `${fpu}+5`;
    else if (mn === 'FSUB' && glob && glob[1] === INSET) fpu = `${fpu}-5`;
    else if (mn === 'CALL' && ops === '0x00407036') reg.set('EAX', fpu);
    else if (mn === 'SHL' && ops === 'EDI,0x8') reg.set('EDI', `endpoint2:${reg.get('EDI')}`);
    else if (mn === 'MOV' && store) slot.set(parseInt(store[1], 16) - esp, reg.get(store[2]));
    else if (mn === 'MOV' && load) reg.set(load[1], slot.get(parseInt(load[2], 16) - esp) ?? null);
    else if (mn === 'MOV' && move) reg.set(move[1], reg.get(move[2]));
    else if (mn === 'PUSH' && REGISTER.test(ops)) pending.push(reg.get(ops) ?? null);
    else if (mn === 'CALL' && ops === '0x00413d11') {
      const a = pending.slice(-5).reverse();
      lineCalls.push({
        site: `0x${va.toString(16).padStart(8, '0')}`,
        x1: a[0], y1: a[1], x2: a[2], y2: a[3],
        lit: String(a[4]).startsWith('endpoint2:') ? 'endpoint2' : 'endpoint1',
        box: a.slice(0, 4).some((v) => /[+-]5$/.test(String(v))) ? 'inset5' : 'bounds',
      });
      pending = [];
    }
    esp += espDelta(mn, ops);
  }
}
if (sab === 'lines') lineCalls.pop();
if (lineCalls.length !== 8) failures.push(`expected 8 line calls, derived ${lineCalls.length}`);
for (const c of lineCalls) {
  for (const k of ['x1', 'y1', 'x2', 'y2']) {
    if (c[k] === null || c[k] === undefined) failures.push(`${c.site}: argument ${k} unresolved`);
  }
}
if (lineCalls.filter((c) => c.box === 'inset5').length !== 4
  || lineCalls.filter((c) => c.box === 'bounds').length !== 4) {
  failures.push('expected four inset lines and four bounding-box lines');
}

// ---- the frame intensity ---------------------------------------------------
const intensity = [
  assertSite(0x00402f41, 'MOV', 'dword ptr [0x0041f204],0x437f0000', 'the frame starts at 255.0'),
  assertSite(0x00402f56, 'CMP', `dword ptr [0x0041f1d0],${sab === 'gate' ? '0x7b1' : '0x7b0'}`,
    'the fade only begins past effect row 1968'),
  assertSite(0x00402f8c, 'FLD', 'float ptr [0x0041e00c]', 'the per-frame step'),
  assertSite(0x00402f92, 'FMUL', 'float ptr [0x0041d294]', 'times 4.0'),
  assertSite(0x00402f9b, sab === 'fsubr' ? 'FSUB' : 'FSUBR', 'float ptr [0x0041f204]',
    'REVERSED: ST(0) = intensity - step*4, not step*4 - intensity'),
  assertSite(0x00402fa1, 'FST', 'float ptr [0x0041f204]', 'stored back without popping'),
  assertSite(0x00402fb4, 'MOV', 'dword ptr [0x0041f204],0x0', 'clamped at zero once negative'),
];

if (failures.length) {
  console.error(`section 06 evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: { name: 'FUN_0040d0f3', range: ['0x0040d0f3', '0x0040d1cc'], bytes: 218 },
  mesh: { countAt: '+0x0', projectedPointsAt: '+0x44', stride: 8 },
  viewport: { width: 320, height: 200, clampedTo: '[0,319] x [0,199] inclusive' },
  bounds: { minX: '0x0041f1d8', maxX: '0x0041f1dc', minY: '0x0041f1e0', maxY: '0x0041f1e4' },
  shape, compare, clamps, publish, consumers, intensity,
  frame: {
    lines: lineCalls,
    structure: 'two nested rectangles: the raw bounding box and a 5.0px inset, '
      + 'each drawn top/bottom/left/right with alternating gradient direction',
    intensitySource: '0x0041f204',
    decay: 'intensity = max(0, intensity - framestep * 4.0), only past effect row 1968',
  },
  note: 'Section 06 draws a frame around the projected mesh extent: this routine '
    + 'computes the box, and the eight FUN_00413d11 calls at 0x004030e6-0x00403397 '
    + 'read the four globals back.',
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('section06-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${lineCalls.length} line calls derived, ${intensity.length} intensity sites; `
  + `${shape.length} shape, ${compare.length} compare, ${clamps.length} clamps, `
  + `${publish.length} publish sites; consumers read ${consumers.reduce((a, c) => a + c.readsInSection06, 0)} times in section 06`);
