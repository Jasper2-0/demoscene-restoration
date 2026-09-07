#!/usr/bin/env node
// Extract FUN_0040b44b's mode-7 edge-to-line contract.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-section03-mode7-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  dispatch, mesh-field layout, edge and projected-point strides,
//             coordinate evaluation and cdecl argument order, conversion,
//             intensity, line target, cleanup, and loop boundary.
// UNITS       projected coordinates are float pixels; line arguments are
//             signed 16.16 integers; intensity is a scalar byte value.
// VALIDATION  ZILOG_SECTION03_MODE7_SABOTAGE=dispatch, =layout, =order,
//             =scale, =primitive, or =loop must make --check exit 1.
// LIMITATIONS finite projected coordinates whose scaled values fit signed
//             32-bit only. The generated mesh and its projected ranges are not
//             inferred by this extractor.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'section03-mode7-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section03-mode7: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_SECTION03_MODE7_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'dispatch', 'layout', 'order', 'scale', 'primitive', 'loop']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section03-mode7: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const hex = (value) => `0x${value.toString(16).padStart(8, '0')}`;

// ---- PE addressing and typed constants -----------------------------------
const peOffset = executable.readUInt32LE(0x3c);
const optionalHeaderSize = executable.readUInt16LE(peOffset + 20);
const imageBase = executable.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const sections = [];
for (let index = 0; index < executable.readUInt16LE(peOffset + 6); index += 1) {
  const at = sectionTable + index * 40;
  sections.push({
    address: imageBase + executable.readUInt32LE(at + 12),
    size: executable.readUInt32LE(at + 8),
    fileOffset: executable.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const section = sections.find((candidate) => address >= candidate.address
    && address + size <= candidate.address + candidate.size);
  if (!section) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return section.fileOffset + address - section.address;
}
function readDouble(address, expected) {
  const value = executable.readDoubleLE(fileOffsetFor(address, 8));
  if (!Object.is(value, expected)) {
    throw new Error(`${hex(address)} changed; expected ${expected}, got ${value}`);
  }
  return { address: hex(address), type: 'double', value };
}

// ---- exact instruction evidence ------------------------------------------
const instructionPattern = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const instructions = new Map();
for (const raw of disassembly.split('\n')) {
  const match = instructionPattern.exec(raw.trim());
  if (match) instructions.set(Number.parseInt(match[1], 16), {
    mnemonic: match[2], operands: match[3],
  });
}
function expect(address, mnemonic, operands, why) {
  const actual = instructions.get(address);
  if (actual?.mnemonic !== mnemonic || actual?.operands !== operands) {
    const have = actual ? `${actual.mnemonic} ${actual.operands}`.trim() : '<absent>';
    throw new Error(`${hex(address)}: expected "${mnemonic} ${operands}"; found "${have}" (${why})`);
  }
  return { site: hex(address), instruction: `${mnemonic} ${operands}`.trim(), why };
}

const BODY_START = 0x0040b674;
const BODY_END = 0x0040b6fd;
const sliceAt = fileOffsetFor(BODY_START, BODY_END - BODY_START);
const sites = [
  expect(0x0040b674, 'CMP', 'EAX,0x7', 'select mode 7'),
  expect(0x0040b677, 'JNZ', '0x0040b6fd', 'reject other modes'),
  expect(0x0040b67d, 'MOV', 'ESI,dword ptr [ESI]', 'load mesh from renderer state +0'),
  expect(0x0040b67f, 'MOV', 'EAX,dword ptr [ESI + 0x3c]', 'load edge count'),
  expect(0x0040b682, 'MOV', 'EDI,dword ptr [ESI + 0x44]', 'load projected XY pointer'),
  expect(0x0040b685, 'MOV', 'ESI,dword ptr [ESI + 0x40]', 'load edge-pair pointer'),
  expect(0x0040b68b, 'TEST', 'EAX,EAX', 'test edge count'),
  expect(0x0040b68d, 'JLE', '0x0040bd01', 'empty/non-positive boundary'),
  expect(0x0040b693, 'MOV', 'EBX,ESI', 'initialize edge cursor'),
  expect(0x0040b695, 'MOV', 'dword ptr [EBP + 0x8],EAX', 'initialize loop count'),
  expect(0x0040b69d, 'MOV', 'EAX,dword ptr [EBX + 0x4]', 'load second vertex index'),
  expect(0x0040b6a0, 'PUSH', '0xff', 'push scalar intensity'),
  expect(0x0040b6a5, 'FLD', 'float ptr [EDI + EAX*0x8 + 0x4]', 'load second endpoint y'),
  expect(0x0040b6a9, 'LEA', 'ESI,[EDI + EAX*0x8]', 'address second endpoint'),
  expect(0x0040b6ac, 'MOV', 'EAX,dword ptr [EBX]', 'load first vertex index'),
  expect(0x0040b6ae, 'FMUL', 'double ptr [0x0041d258]', 'scale second y to 16.16'),
  expect(0x0040b6b4, 'LEA', 'EDI,[EDI + EAX*0x8]', 'address first endpoint'),
  expect(0x0040b6b7, 'CALL', '0x00407036', 'truncate second y through _ftol'),
  expect(0x0040b6bc, 'FLD', 'float ptr [ESI]', 'load second endpoint x'),
  expect(0x0040b6be, 'FMUL', 'double ptr [0x0041d258]', 'scale second x to 16.16'),
  expect(0x0040b6c4, 'PUSH', 'EAX', 'push second y'),
  expect(0x0040b6c5, 'CALL', '0x00407036', 'truncate second x through _ftol'),
  expect(0x0040b6ca, 'FLD', 'float ptr [EDI + 0x4]', 'load first endpoint y'),
  expect(0x0040b6cd, 'FMUL', 'double ptr [0x0041d258]', 'scale first y to 16.16'),
  expect(0x0040b6d3, 'PUSH', 'EAX', 'push second x'),
  expect(0x0040b6d4, 'CALL', '0x00407036', 'truncate first y through _ftol'),
  expect(0x0040b6d9, 'FLD', 'float ptr [EDI]', 'load first endpoint x'),
  expect(0x0040b6db, 'FMUL', 'double ptr [0x0041d258]', 'scale first x to 16.16'),
  expect(0x0040b6e1, 'PUSH', 'EAX', 'push first y'),
  expect(0x0040b6e2, 'CALL', '0x00407036', 'truncate first x through _ftol'),
  expect(0x0040b6e7, 'PUSH', 'EAX', 'push first x'),
  expect(0x0040b6e8, 'CALL', '0x00413920', 'draw clipped scalar line'),
  expect(0x0040b6ed, 'ADD', 'ESP,0x14', 'release five cdecl arguments'),
  expect(0x0040b6f0, 'ADD', 'EBX,0x8', 'advance one two-index edge'),
  expect(0x0040b6f3, 'DEC', 'dword ptr [EBP + 0x8]', 'decrement edge count'),
  expect(0x0040b6f6, 'JNZ', '0x0040b69a', 'visit every positive-count edge'),
];

const fixed = (value) => Math.trunc(Math.fround(value) * 65536);
function oracle(projectedXY, edges, edgeCount) {
  const calls = [];
  for (let edge = 0; edge < edgeCount; edge += 1) {
    const first = edges[edge * 2] * 2;
    const second = edges[edge * 2 + 1] * 2;
    calls.push([
      fixed(projectedXY[first]), fixed(projectedXY[first + 1]),
      fixed(projectedXY[second]), fixed(projectedXY[second + 1]), 255,
    ]);
  }
  return calls;
}
const oracleInput = {
  projectedXY: [-1.25, 2.5, 3.75, -4.5, 7, 8],
  edges: [2, 0, 1, 2],
  edgeCount: 2,
};

const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(executable),
  },
  disassembly: {
    path: 'productions/zilog/work/re/disasm.asm',
    sha256: sha256(disassembly),
  },
  function: {
    name: 'FUN_0040b44b', mode: 7,
    range: [hex(BODY_START), hex(BODY_END)],
    sliceSha256: sha256(executable.subarray(sliceAt, sliceAt + BODY_END - BODY_START)),
  },
  domain: 'finite float32 projected coordinates whose products by 65536 fit signed int32',
  dispatch: {
    test: hex(0x0040b674), body: sabotage === 'dispatch' ? hex(0x0040b67e) : hex(0x0040b67d),
  },
  meshLayout: {
    rendererMeshPointer: 'rendererState+0x00',
    edgeCount: 'mesh+0x3c',
    edges: 'mesh+0x40',
    projectedXY: 'mesh+0x44',
    edge: { strideBytes: sabotage === 'layout' ? 4 : 8, members: ['first:uint32', 'second:uint32'] },
    projectedPoint: { strideBytes: 8, members: ['x:float32', 'y:float32'] },
  },
  conversion: {
    scale: sabotage === 'scale' ? 256 : readDouble(0x0041d258, 65536).value,
    operation: 'trunc64(float32Coordinate * 65536.0), low32 passed to line',
    target: 'imported MSVCRT _ftol thunk at 0x00407036',
  },
  evaluationOrder: sabotage === 'order'
    ? ['first.x', 'first.y', 'second.x', 'second.y']
    : ['second.y', 'second.x', 'first.y', 'first.x'],
  call: {
    target: sabotage === 'primitive' ? hex(0x00413d11) : hex(0x00413920),
    cdeclArguments: ['first.x16_16', 'first.y16_16', 'second.x16_16', 'second.y16_16', 255],
    stackCleanupBytes: 20,
    dependency: 'zilog.section01.pipeline proves FUN_00413920',
  },
  loop: {
    emptyWhen: 'edgeCount <= 0',
    traversal: sabotage === 'loop' ? 'reverse' : 'stored order',
    iterations: 'exactly edgeCount when edgeCount > 0',
    edgePointerAdvanceBytes: 8,
  },
  sites,
  oracles: [
    {
      input: oracleInput,
      calls: oracle(oracleInput.projectedXY, oracleInput.edges, oracleInput.edgeCount),
    },
    { input: { projectedXY: [], edges: [], edgeCount: 0 }, calls: [] },
  ],
  exclusions: [
    'generated-mesh construction and topology',
    'Section 03 projected-coordinate inputs and bounds',
    'NaN, infinity, and signed-32-bit _ftol overflow behavior',
    'all FUN_0040b44b modes other than mode 7',
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section03-mode7-evidence.json is stale; regenerate it first');
  }
} else {
  writeFileSync(outputPath, serialized);
  process.stdout.write(`${outputPath}\n`);
}
