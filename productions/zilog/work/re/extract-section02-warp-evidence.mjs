#!/usr/bin/env node
// Extract the integer contract of Zilog's Section 02 41x26x3 warp raster.
//
// MODE:       CHECK — with --check, exits 1 if the committed evidence no
//             longer follows from the pinned PE and disassembly.
// OBSERVABLE: exact PE bytes and instruction tuples at the warp, lookup-table,
//             and Section 02 caller addresses named below.
// UNITS:      signed int32 grid components, byte samples, cells, pixels, and
//             repository-relative virtual addresses.
//
// PAIRING AND COVERAGE: pins the complete FUN_00412cba body plus the lookup
//             generator and root call sites; every emitted arithmetic fact has
//             at least one exact instruction assertion in this file.
// VALIDATION: ZILOG_WARP_EVIDENCE_SABOTAGE=stride/branch/lookup changes one
//             emitted fact, and the --check gate must reject the stale result.
// FALSE FINDING PREVENTED: replacing the native 3-component fixed-point warp
//             with a conventional two-coordinate bilinear texture sampler.
// LIMITATIONS: does not recover either x87 grid generator. It treats their
//             41x26x3 signed-int output as input and proves only the raster.
// STATUS:     active

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'section02-warp-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section02-warp: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_WARP_EVIDENCE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'stride', 'branch', 'lookup']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section02-warp: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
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
  if (!section) throw new Error(`VA 0x${address.toString(16)} is outside the PE sections`);
  return section.fileOffset + address - section.address;
}

const instructionPattern = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const instructions = new Map();
for (const line of disassembly.split('\n')) {
  const match = instructionPattern.exec(line.trim());
  if (!match) continue;
  instructions.set(Number.parseInt(match[1], 16), {
    mnemonic: match[2], operands: match[3],
  });
}

function expect(address, mnemonic, operands) {
  const actual = instructions.get(address);
  if (actual?.mnemonic !== mnemonic || actual?.operands !== operands) {
    throw new Error(`instruction 0x${address.toString(16)} changed; expected ${mnemonic} ${operands}`);
  }
  return `0x${address.toString(16).padStart(8, '0')}`;
}

function body(name, start, end) {
  const marker = `// ==== ${name} @ ${start.toString(16).padStart(8, '0')} ====`;
  if (!disassembly.includes(marker)) throw new Error(`${name} marker is absent`);
  const offset = fileOffsetFor(start, end - start);
  return {
    name,
    range: [
      `0x${start.toString(16).padStart(8, '0')}`,
      `0x${end.toString(16).padStart(8, '0')}`,
    ],
    sha256: sha256(executable.subarray(offset, offset + end - start)),
  };
}

// Cell counts, source stride, and 8x8 destination topology.
const rowCountSite = expect(0x00412cda, 'MOV', 'dword ptr [0x0041e9ac],0x19');
const columnCountSite = expect(0x00412ce4, 'MOV', 'dword ptr [0x0041e9b0],0x28');
const vertexStrideSite = expect(0x00412f35, 'ADD', 'dword ptr [0x0041e9b8],0xc');
const cellAdvanceSite = expect(0x00412f3c, 'ADD', 'dword ptr [0x0041e9bc],0x8');
const rowAdvanceSite = expect(0x00412f56, 'ADD', 'dword ptr [0x0041e9bc],0x8c0');
expect(0x00412e5f, 'MOV', 'BP,0x8');
expect(0x00412e81, 'MOV', 'SI,0x8');

// u/v use wrapped (delta << 8) >> 11; z uses wrapped delta >> 3.
const stepSites = [
  expect(0x00412d05, 'SHL', 'EAX,0x8'),
  expect(0x00412d08, 'SAR', 'EAX,0xb'),
  expect(0x00412d0b, 'SHL', 'EBX,0x8'),
  expect(0x00412d0e, 'SAR', 'EBX,0xb'),
  expect(0x00412d11, 'SAR', 'EDI,0x3'),
  expect(0x00412ddc, 'SAR', 'ECX,0x3'),
  expect(0x00412ddf, 'SAR', 'EDX,0x3'),
  expect(0x00412de2, 'SAR', 'EBP,0x3'),
];

// The middle-high byte of each signed component is the sample byte.
const sampleSites = [
  expect(0x00412e30, 'MOV', 'BL,byte ptr [ESI + 0x2]'),
  expect(0x00412e36, 'MOV', 'BH,byte ptr [ESI + 0x6]'),
  expect(0x00412e0a, 'MOV', 'AL,byte ptr [ESI + 0xa]'),
];

// OR of the four z bytes selects zero; AND selects all-0xff.
const zeroBranchSite = expect(0x00412e50, 'JZ', '0x00412f70');
const fullBranchSite = expect(0x00412e59, 'JZ', '0x0041303c');
const zeroOutputSite = expect(0x00412f8c, 'NOT', 'AL');
const fullOutputSite = expect(0x00413044, 'MOV', 'dword ptr [EDI],0x0');

// The mixed branch indexes the startup mulInv table generated by FUN_00404cc0.
const lookupLoadSite = expect(0x00412df7, 'MOV', 'ECX,dword ptr [0x0041f1ac]');
const lookupReadSite = expect(0x00412e8f, 'MOV', 'AL,byte ptr [ECX]');
const lookupGeneratorSites = [
  expect(0x00404cc6, 'MOV', 'ECX,0xfe01'),
  expect(0x00404ccb, 'MOV', 'EDI,0xffffff01'),
  expect(0x00404cdc, 'SAR', 'EDX,0x8'),
  expect(0x00404cdf, 'SUB', 'BL,DL'),
  expect(0x00404cfc, 'NOT', 'DL'),
];

// Both Section 02 branches write the warp result to B; the inversion branch
// then combines B into A in place before A is presented.
const callerSites = [
  expect(0x00401ce0, 'CALL', '0x004161ab'),
  expect(0x00401cec, 'CALL', '0x00412cba'),
  expect(0x00401d05, 'CALL', '0x004110e0'),
  expect(0x0040200f, 'CALL', '0x00416322'),
  expect(0x0040205e, 'CALL', '0x00412cba'),
  expect(0x0040206a, 'CALL', '0x00411392'),
  expect(0x004020d3, 'CALL', '0x00401160'),
];

const facts = {
  grid: {
    vertexColumns: 41,
    vertexRows: 26,
    components: ['u', 'v', 'z'],
    componentType: 'signed-int32',
    vertexStrideBytes: sabotage === 'stride' ? 8 : 12,
    sites: [rowCountSite, columnCountSite, vertexStrideSite],
  },
  raster: {
    cellColumns: 40,
    cellRows: 25,
    cellWidthPixels: 8,
    cellHeightPixels: 8,
    outputWidth: 320,
    outputHeight: 200,
    destinationAdvanceBytes: { cell: 8, rowTail: 2240 },
    sites: [cellAdvanceSite, rowAdvanceSite],
  },
  interpolation: {
    uvStep: 'i32(i32(b-a)<<8)>>11',
    zStep: 'i32(b-a)>>3',
    rowCurveStep: 'i32(bottomStep-topStep)>>3',
    sampleByte: '(component>>>16)&255',
    sites: [...stepSites, ...sampleSites],
  },
  branches: {
    allZeroZ: sabotage === 'branch' ? 'sourceByte' : '255-sourceByte',
    allFullZ: 0,
    mixedZ: 'floor((255-zByte)*(255-sourceByte)/256)',
    sites: [zeroBranchSite, fullBranchSite, zeroOutputSite, fullOutputSite],
  },
  lookup: {
    address: '0x0041f1ac',
    formula: sabotage === 'lookup'
      ? 'floor((256-a)*(256-b)/256)'
      : 'floor((255-a)*(255-b)/256)',
    sites: [lookupLoadSite, lookupReadSite, ...lookupGeneratorSites],
  },
  rootRouting: {
    reveal: 'G1 -> warp(texture,grid,B) -> threshold(A,B) -> A',
    inversion: 'G2 -> optional z write -> warp(texture,grid,B) -> invert(A,B) -> A',
    presentation: 'A',
    sites: callerSites,
  },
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
  functions: [
    body('FUN_00401170', 0x00401170, 0x00404a7c),
    body('FUN_00404cc0', 0x00404cc0, 0x00404d20),
    body('FUN_00412cba', 0x00412cba, 0x00413096),
  ],
  facts,
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section02-warp-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log('41x26x3 grid, 40x25 cells, 320x200 output, 3 z branches');
