#!/usr/bin/env node

// Build the machine-derived half of the Zilog recovery ledger. This script
// intentionally does not assign effect names or translate x87 expressions:
// it records what the executable says so semantic notes can be checked against
// stable addresses instead of against decompiler-shaped guesses.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'pipeline-evidence.json');

// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`pipeline: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_PIPELINE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'clock', 'grid', 'presentation']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`pipeline: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const peHeaderOffset = executable.readUInt32LE(0x3c);
const optionalHeaderOffset = peHeaderOffset + 24;
const executableImageBase = executable.readUInt32LE(optionalHeaderOffset + 28);

function peSections(bytes) {
  const pe = bytes.readUInt32LE(0x3c);
  const count = bytes.readUInt16LE(pe + 6);
  const optionalHeaderSize = bytes.readUInt16LE(pe + 20);
  const imageBase = bytes.readUInt32LE(pe + 24 + 28);
  const table = pe + 24 + optionalHeaderSize;
  const sections = [];
  for (let index = 0; index < count; index += 1) {
    const at = table + index * 40;
    sections.push(Object.freeze({
      name: bytes.subarray(at, at + 8).toString('ascii').replace(/\0.*$/, ''),
      address: imageBase + bytes.readUInt32LE(at + 12),
      size: bytes.readUInt32LE(at + 8),
      fileOffset: bytes.readUInt32LE(at + 20),
    }));
  }
  return sections;
}

const sections = peSections(executable);

function fileOffsetFor(address, size) {
  const section = sections.find((candidate) => address >= candidate.address
    && address + size <= candidate.address + candidate.size);
  if (!section) throw new Error(`VA 0x${address.toString(16)} is outside the PE sections`);
  return section.fileOffset + address - section.address;
}

function rvaFileOffset(rva, size = 1) {
  return fileOffsetFor(executableImageBase + rva, size);
}

function cStringAt(offset) {
  const end = executable.indexOf(0, offset);
  if (end < 0) throw new Error(`unterminated PE string at file offset 0x${offset.toString(16)}`);
  return executable.subarray(offset, end).toString('ascii');
}

function peImports() {
  const importRva = executable.readUInt32LE(optionalHeaderOffset + 104);
  const imports = [];
  let descriptor = rvaFileOffset(importRva, 20);
  while (executable.readUInt32LE(descriptor)
      || executable.readUInt32LE(descriptor + 12)
      || executable.readUInt32LE(descriptor + 16)) {
    const originalThunkRva = executable.readUInt32LE(descriptor);
    const nameRva = executable.readUInt32LE(descriptor + 12);
    const firstThunkRva = executable.readUInt32LE(descriptor + 16);
    const dll = cStringAt(rvaFileOffset(nameRva));
    const lookupRva = originalThunkRva || firstThunkRva;
    let index = 0;
    for (;;) {
      const value = executable.readUInt32LE(rvaFileOffset(lookupRva + index * 4, 4));
      if (value === 0) break;
      const symbol = (value & 0x80000000) !== 0
        ? `ordinal-${value & 0xffff}` : cStringAt(rvaFileOffset(value + 2));
      imports.push({
        dll,
        symbol,
        iat: executableImageBase + firstThunkRva + index * 4,
      });
      index += 1;
    }
    descriptor += 20;
  }
  return imports;
}

const marker = /^\/\/ ==== (.+) @ ([0-9a-fA-F]+) ====$/;
const functions = new Map();
const functionList = [];
let active = null;
for (const line of disassembly.split('\n')) {
  const match = marker.exec(line);
  if (match) {
    active = { name: match[1], address: `0x${match[2].toLowerCase()}`, lines: [] };
    functions.set(active.address, active);
    functionList.push(active);
  } else if (active) {
    active.lines.push(line);
  }
}
for (let index = 0; index < functionList.length; index += 1) {
  functionList[index].endAddress = index + 1 < functionList.length
    ? Number.parseInt(functionList[index + 1].address, 16) : null;
}

const main = functions.get('0x00401170');
if (!main) throw new Error('FUN_00401170 is absent from disasm.asm');

const sectionClockCalls = [
  ['section-01', 0, 5, 0x0040190e],
  ['section-02', 5, 14, 0x00401c0a],
  ['section-03', 14, 19, 0x0040221a],
  ['section-04', 19, 23, 0x0040267a],
  ['section-05', 23, 27, 0x00402be2],
  ['section-06', 27, 31, 0x00402f51],
  ['section-07', 31, 35, 0x0040346c],
  ['section-08', 35, 41, 0x004037b1],
  ['section-09', 41, 49, 0x00403a75],
  ['section-10', 49, 51, 0x00403f63],
  ['section-11', 51, 60, 0x004046a9],
];
if (sabotage === 'clock') sectionClockCalls[0][3] += 1;

const instruction = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const parseInstructions = (record) => record.lines.flatMap((line) => {
  const match = instruction.exec(line.trim());
  return match ? [{
    address: Number.parseInt(match[1], 16),
    mnemonic: match[2],
    operands: match[3],
    function: record.name,
  }] : [];
});
const instructions = parseInstructions(main);
const allInstructions = [...functions.values()].flatMap(parseInstructions);

const exactClockCalls = instructions.filter((entry) => entry.mnemonic === 'CALL'
  && entry.operands === '0x004010a0').map((entry) => entry.address);
if (exactClockCalls.length !== sectionClockCalls.length
    || exactClockCalls.some((address, index) => address !== sectionClockCalls[index][3])) {
  throw new Error('the eleven section clock call sites changed');
}

function hex(address) {
  return `0x${address.toString(16).padStart(8, '0')}`;
}

// FUN_00401160 presents its sole stack argument. Recover that argument from
// the immediately preceding PUSH and, for non-EBX registers, the nearest MOV
// from the fixed A pointer. This deliberately performs only the tiny data-flow
// proof needed for the presentation ledger.
const expectedPresentations = [
  [0x00401b94, 'A'], [0x00401dad, 'B'],
  [0x004020d3, 'A'], [0x00402598, 'A'],
  [0x00402b06, 'B'], [0x00402b17, 'A'],
  [0x00402e9c, 'B'], [0x00402ead, 'A'],
  [0x004033a2, 'A'], [0x00403723, 'A'],
  [0x00403908, 'A'], [0x00403ed8, 'A'],
  [0x0040449a, 'A'], [0x00404a46, 'A'],
];
if (sabotage === 'presentation') expectedPresentations[0][0] += 1;

const presentationCalls = instructions.filter((entry) => entry.mnemonic === 'CALL'
  && entry.operands === '0x00401160');
const presentationSites = presentationCalls.map((entry) => {
  const callIndex = instructions.indexOf(entry);
  const push = instructions[callIndex - 1];
  if (push?.mnemonic !== 'PUSH') {
    throw new Error(`presentation at ${hex(entry.address)} has no adjacent pointer PUSH`);
  }
  let source;
  let provenanceSite = null;
  if (push.operands === 'EBX') {
    source = 'B';
  } else {
    const register = push.operands;
    const provenance = instructions.slice(Math.max(0, callIndex - 12), callIndex - 1)
      .reverse().find((candidate) => candidate.mnemonic === 'MOV'
        && candidate.operands.startsWith(`${register},`));
    if (!provenance || !provenance.operands.endsWith('[0x0041f1c4]')) {
      throw new Error(`cannot prove A source for presentation at ${hex(entry.address)}`);
    }
    source = 'A';
    provenanceSite = hex(provenance.address);
  }
  return {
    site: hex(entry.address),
    source,
    pointerPush: hex(push.address),
    provenanceSite,
  };
});
if (presentationSites.length !== expectedPresentations.length
    || presentationSites.some((entry, index) => (
      entry.site !== hex(expectedPresentations[index][0])
      || entry.source !== expectedPresentations[index][1]
    ))) {
  throw new Error('framebuffer presentation sites or sources changed');
}

const expectedTargetSwitches = [
  [0x00402cdb, 'global-target', 'B'],
  [0x00402cf9, 'global-target', 'A'],
  [0x00403bed, 'global-target', 'B'],
  [0x00403bf4, 'renderer-state-target', 'B'],
  [0x00403c11, 'global-target', 'A'],
  [0x00403c17, 'renderer-state-target', 'A'],
];
const targetSwitches = expectedTargetSwitches.map(([address, target, value]) => {
  const entry = instructions.find((candidate) => candidate.address === address);
  const expectedOperands = target === 'global-target'
    ? `dword ptr [0x0041f1c4],${value === 'B' ? 'EBX' : 'ESI'}`
    : `dword ptr [EAX + 0x8],${value === 'B' ? 'EBX' : 'ESI'}`;
  if (!entry || entry.mnemonic !== 'MOV' || entry.operands !== expectedOperands) {
    throw new Error(`${target} switch at ${hex(address)} changed`);
  }
  return { site: hex(address), target, value };
});

const calls = instructions.filter((entry) => entry.mnemonic === 'CALL').map((entry) => ({
  site: `0x${entry.address.toString(16).padStart(8, '0')}`,
  target: entry.operands,
}));

const x87Family = /^(?:F2XM1|FABS|FADD|FADDP|FCHS|FCOM|FCOMP|FCOMPP|FCOS|FDIV|FDIVP|FDIVR|FDIVRP|FIADD|FICOM|FICOMP|FIDIV|FIDIVR|FILD|FIMUL|FINCSTP|FIST|FISTP|FISUB|FISUBR|FLD|FLD1|FLDCW|FLDENV|FLDL2E|FLDL2T|FLDLG2|FLDLN2|FLDPI|FLDZ|FMUL|FMULP|FNSTSW|FPATAN|FPREM|FPREM1|FPTAN|FRNDINT|FSCALE|FSIN|FSINCOS|FSQRT|FST|FSTP|FSUB|FSUBP|FSUBR|FSUBRP|FTST|FUCOM|FUCOMP|FUCOMPP|FXAM|FXCH|FXTRACT|FYL2X|FYL2XP1)$/;
const x87 = instructions.filter((entry) => x87Family.test(entry.mnemonic));
const allX87 = allInstructions.filter((entry) => x87Family.test(entry.mnemonic));
const asymmetricFamily = /^(?:FDIVR|FDIVRP|FIDIVR|FISUBR|FPATAN|FIST|FISTP|FISTTP|FSUBR|FSUBRP)$/;

const selectedVisualFunctions = [
  ['FUN_00404cc0', 0x00404cc0, 0x00404d20],
  ['FUN_004106a4', 0x004106a4, 0x004106f2],
  ['FUN_004110e0', 0x004110e0, 0x00411142],
  ['FUN_00411142', 0x00411142, 0x004111d2],
  ['FUN_00411312', 0x00411312, 0x00411392],
  ['FUN_00411392', 0x00411392, 0x00411410],
  ['FUN_0041171f', 0x0041171f, 0x00411758],
  ['FUN_004117dc', 0x004117dc, 0x00411827],
  ['FUN_00411851', 0x00411851, 0x004119d5],
  ['FUN_004119d5', 0x004119d5, 0x00411b87],
  ['FUN_00411b87', 0x00411b87, 0x00411d49],
  ['FUN_00411fe4', 0x00411fe4, 0x004120ba],
  ['FUN_00412cba', 0x00412cba, 0x00413096],
  ['FUN_00413096', 0x00413096, 0x004133bd],
  ['FUN_00414ec2', 0x00414ec2, 0x004152e2],
  ['FUN_004161ab', 0x004161ab, 0x00416322],
  ['FUN_00416322', sabotage === 'grid' ? 0x00416323 : 0x00416322, 0x0041655f],
].map(([expectedName, address, endAddress]) => {
  const record = functions.get(`0x${address.toString(16).padStart(8, '0')}`);
  if (!record || record.name !== expectedName || !record.endAddress
      || endAddress > record.endAddress) {
    throw new Error(`${expectedName} is absent or moved from 0x${address.toString(16)}`);
  }
  const entries = parseInstructions(record);
  const start = Number.parseInt(record.address, 16);
  const byteLength = endAddress - start;
  const fileOffset = fileOffsetFor(start, byteLength);
  const bytes = executable.subarray(fileOffset, fileOffset + byteLength);
  return {
    name: record.name,
    range: [
      `0x${start.toString(16).padStart(8, '0')}`,
      `0x${endAddress.toString(16).padStart(8, '0')}`,
    ],
    sha256: createHash('sha256').update(bytes).digest('hex'),
    x87InstructionCount: entries.filter((entry) => x87Family.test(entry.mnemonic)).length,
    asymmetricSites: entries.filter((entry) => asymmetricFamily.test(entry.mnemonic)).map((entry) => ({
      site: `0x${entry.address.toString(16).padStart(8, '0')}`,
      mnemonic: entry.mnemonic,
      operands: entry.operands,
    })),
    floatStores: entries.filter((entry) => /^(?:FST|FSTP)$/.test(entry.mnemonic)
      && /float ptr \[EBP/.test(entry.operands)).map((entry) => ({
      site: `0x${entry.address.toString(16).padStart(8, '0')}`,
      mnemonic: entry.mnemonic,
      operands: entry.operands,
    })),
    ftolCalls: entries.filter((entry) => entry.mnemonic === 'CALL'
      && entry.operands === '0x00407036').map((entry) => (
      `0x${entry.address.toString(16).padStart(8, '0')}`
    )),
  };
});

const imports = peImports();
const ftolImport = imports.find((entry) => entry.dll.toLowerCase() === 'msvcrt.dll'
  && entry.symbol === '_ftol');
if (!ftolImport || ftolImport.iat !== 0x0041d034) {
  throw new Error('MSVCRT _ftol import moved from IAT 0x0041d034');
}
const ftolThunk = executable.subarray(fileOffsetFor(0x00407036, 6),
  fileOffsetFor(0x00407036, 6) + 6);
if (ftolThunk.toString('hex') !== 'ff2534d04100') {
  throw new Error('0x00407036 is no longer the _ftol import thunk');
}

const constantSites = new Map();
for (const entry of allX87) {
  const match = /\b(float|double) ptr \[0x(0041d[0-9a-f]{3})\]/i.exec(entry.operands);
  if (!match) continue;
  const type = match[1].toLowerCase();
  const address = Number.parseInt(match[2], 16);
  const key = `${address}:${type}`;
  if (!constantSites.has(key)) constantSites.set(key, { address, type, sites: [] });
  constantSites.get(key).sites.push({
    function: entry.function,
    address: `0x${entry.address.toString(16).padStart(8, '0')}`,
  });
}

const constants = [...constantSites.values()].sort((left, right) => left.address - right.address)
  .map((entry) => {
    const size = entry.type === 'double' ? 8 : 4;
    const offset = fileOffsetFor(entry.address, size);
    return {
      address: `0x${entry.address.toString(16).padStart(8, '0')}`,
      type: entry.type,
      value: entry.type === 'double'
        ? executable.readDoubleLE(offset) : executable.readFloatLE(offset),
      sites: entry.sites,
    };
  });

const sectionEvidence = sectionClockCalls.map(([id, startOrder, endOrder, clockAddress], index) => {
  const nextClock = sectionClockCalls[index + 1]?.[3] ?? 0x00404a50;
  return {
    id,
    orderRange: [startOrder, endOrder],
    clockCall: `0x${clockAddress.toString(16).padStart(8, '0')}`,
    // This is an address-window inventory, not a control-flow ordering. Setup
    // for the next loop and out-of-line branches can occur inside the window.
    addressWindowCalls: calls.filter((entry) => {
      const site = Number.parseInt(entry.site, 16);
      return site >= clockAddress && site < nextClock;
    }),
  };
});

const evidence = {
  schema: 1,
  oracle: 'work/unpacked/win32/zilog_win32.unpacked.exe',
  rootFunction: (() => {
    const start = 0x00401170;
    const end = 0x00404a7c;
    const offset = fileOffsetFor(start, end - start);
    return {
      name: main.name,
      address: main.address,
      range: ['0x00401170', '0x00404a7c'],
      sha256: createHash('sha256').update(executable.subarray(offset, offset + end - start)).digest('hex'),
    };
  })(),
  sections: sectionEvidence,
  framebufferRouting: {
    presentations: presentationSites,
    targetSwitches,
  },
  mainX87: {
    instructionCount: x87.length,
    asymmetricSites: x87.filter((entry) => asymmetricFamily.test(entry.mnemonic)).map((entry) => ({
      site: `0x${entry.address.toString(16).padStart(8, '0')}`,
      mnemonic: entry.mnemonic,
      operands: entry.operands,
    })),
  },
  conversionRuntime: {
    thunk: '0x00407036',
    thunkBytes: ftolThunk.toString('hex'),
    dll: ftolImport.dll,
    symbol: ftolImport.symbol,
    iat: `0x${ftolImport.iat.toString(16).padStart(8, '0')}`,
    behavior: 'signed 64-bit conversion with truncation toward zero; consumes ST0',
  },
  selectedVisualFunctions,
  constants,
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('pipeline-evidence.json is stale; regenerate with extract-pipeline-evidence.mjs');
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log(`${sectionEvidence.length} section clocks, ${x87.length} main x87 instructions, `
  + `${evidence.mainX87.asymmetricSites.length} asymmetric sites, ${constants.length} typed constants, `
  + `${selectedVisualFunctions.length} pinned pipeline functions`);
