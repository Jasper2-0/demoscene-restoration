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
// VALIDATION  ZILOG_SECTION06_SABOTAGE=clamp changes a viewport bound, =publish
//             swaps two output globals, =stride changes the point stride,
//             =register claims min y is compared against memory. Each must make
//             --check exit 1.
// FALSE FINDING PREVENTED  swapping min y and max y at publication. Both are
//             floats written to adjacent addresses by the same routine, and the
//             resulting frame is still a rectangle around roughly the right
//             place — it just has the wrong vertical extent.
// LIMITATIONS  the projection that FILLS [mesh+0x44] is not asserted here.
// STATUS      active
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'section06-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_SECTION06_SABOTAGE ?? '';
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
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
  shape, compare, clamps, publish, consumers,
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
console.log(`${shape.length} shape, ${compare.length} compare, ${clamps.length} clamps, `
  + `${publish.length} publish sites; consumers read ${consumers.reduce((a, c) => a + c.readsInSection06, 0)} times in section 06`);
