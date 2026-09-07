#!/usr/bin/env node
// Extract Zilog Section 03's ROOT contract. This does not recover any callee.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-section03-root-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  section boundary and loop gate; renderer-state stack layout;
//             root scalar drivers; direct call order; normalized object
//             arguments; the four axis-aligned line call shapes; cue/mask
//             branches; and the framebuffer passed to presentation.
// UNITS       G/T in show rows, object camera fields in float pixels, sprite
//             coordinates in signed 24.8, line coordinates in signed 16.16,
//             tracker orders, and a 320x200 framebuffer.
//
// PAIRING AND COVERAGE  the ESP proof starts before FUN_0040cc9c's three
//             arguments and ends after the presentation argument is released.
//             Every LEA that selects the b2/sphere/generated renderer states is
//             normalized back to that one frame base. The pass list covers all
//             direct visual calls from the section clock through presentation.
// VALIDATION  ZILOG_SECTION03_ROOT_SABOTAGE=schedule, =state, =pass,
//             =threshold, =lines, or =routing must make --check exit 1.
// FALSE FINDING PREVENTED  treating the raw ESP offsets at 0x004023f4,
//             0x00402406, 0x00402446 and 0x00402516 as four different objects.
//             Pending cdecl arguments move ESP; normalized offsets prove they
//             are sphere, b2, generated mesh, and b2 respectively.
// LIMITATIONS  no called geometry/raster routine is interpreted here. The
//             four dynamic line-coordinate producers are named by load site,
//             not assigned a geometric meaning. JS scalar oracles model the
//             explicit float stores with Math.fround but do not claim bit-exact
//             x87 transcendental results.
// STATUS      active investigator evidence; no Section 03 implementation

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'section03-root-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section03-root: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_SECTION03_ROOT_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'schedule', 'state', 'pass', 'threshold', 'lines', 'routing']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section03-root: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const hex = (value) => `0x${value.toString(16).padStart(8, '0')}`;

// ---- PE addressing and typed constants ------------------------------------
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
function readConstant(address, type, expected) {
  const size = type === 'double' ? 8 : 4;
  const at = fileOffsetFor(address, size);
  const value = type === 'double' ? executable.readDoubleLE(at) : executable.readFloatLE(at);
  if (!Object.is(value, expected)) {
    throw new Error(`${hex(address)} changed; expected ${expected}, got ${value}`);
  }
  return { address: hex(address), type, value };
}

// ---- instruction map and exact-site assertions ----------------------------
const instructionPattern = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const instructions = new Map();
for (const line of disassembly.split('\n')) {
  const match = instructionPattern.exec(line.trim());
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

const ROOT_START = 0x004020e9;
const ROOT_END = 0x004025ae;
const rootOffset = fileOffsetFor(ROOT_START, ROOT_END - ROOT_START);

const scheduleSites = [
  expect(0x0040211f, 'FLD', 'double ptr [0x0041f1e8]', 'load MiniFMOD seconds'),
  expect(0x00402125, 'FMUL', 'double ptr [0x0041e000]', 'convert seconds to global show rows G'),
  expect(0x0040214c, 'FSTP', 'double ptr [0x0041f1f8]', 'capture Section 03 base before its loop'),
  expect(0x00402152, 'CMP', `EAX,${sabotage === 'schedule' ? '0x13' : '0x12'}`,
    'skip Section 03 only when current order is greater than 18'),
  expect(0x0040221a, 'CALL', '0x004010a0', 'sample clock and sync once per loop'),
  expect(0x004025a5, 'CMP', 'EAX,0x12', 'continue while order is at most 18'),
  expect(0x004025a8, 'JLE', '0x0040221a', 'Section 03 loop back-edge'),
];

const generatedMeshSites = [
  expect(0x004020fe, 'PUSH', '0x44480000', 'FUN_0040cc9c radius argument 800.0f'),
  expect(0x00402106, 'PUSH', '0x5', 'FUN_0040cc9c second integer argument'),
  expect(0x0040210a, 'PUSH', '0x1a', 'FUN_0040cc9c first integer argument 26'),
  expect(0x0040210c, 'CALL', '0x0040cc9c', 'create the Section 03 generated mesh'),
];

// ---- caller ESP proof ------------------------------------------------------
// Frame offset zero is ESP at 0x004020e9 and again after the ADD at 0x00402149.
// Calls do not change caller-visible ESP; cdecl arguments remain until an ADD.
const rootInstructions = [...instructions.entries()]
  .filter(([address]) => address >= ROOT_START && address < ROOT_END)
  .sort((left, right) => left[0] - right[0]);
const depthBefore = new Map();
let stackDepth = 0;
for (const [address, entry] of rootInstructions) {
  depthBefore.set(address, stackDepth);
  if (entry.mnemonic === 'PUSH') stackDepth += 4;
  else if (entry.mnemonic === 'POP') stackDepth -= 4;
  else {
    const change = /^ESP,0x([0-9a-f]+)$/.exec(entry.operands);
    if (entry.mnemonic === 'ADD' && change) stackDepth -= Number.parseInt(change[1], 16);
    if (entry.mnemonic === 'SUB' && change) stackDepth += Number.parseInt(change[1], 16);
  }
  if (stackDepth < 0) throw new Error(`${hex(address)} makes caller stack depth negative`);
}
if (stackDepth !== 0) throw new Error(`Section 03 root leaves ${stackDepth} caller stack bytes pending`);

function normalizedStackSite(address, mnemonic, register, rawOffset, expectedOffset, role) {
  const operands = mnemonic === 'LEA'
    ? `${register},[ESP + 0x${rawOffset.toString(16)}]`
    : mnemonic === 'MOV_LOAD'
      ? `${register},dword ptr [ESP + 0x${rawOffset.toString(16)}]`
      : `dword ptr [ESP + 0x${rawOffset.toString(16)}],${register}`;
  const actualMnemonic = mnemonic === 'LEA' ? 'LEA' : 'MOV';
  expect(address, actualMnemonic, operands, role);
  const depth = depthBefore.get(address);
  const normalizedOffset = rawOffset - depth;
  if (normalizedOffset !== expectedOffset) {
    throw new Error(`${hex(address)} normalizes to frame${normalizedOffset >= 0 ? '+' : ''}`
      + `0x${normalizedOffset.toString(16)}, expected frame+0x${expectedOffset.toString(16)} (${role})`);
  }
  return {
    site: hex(address), raw: `ESP+0x${rawOffset.toString(16)}`, pendingBytes: depth,
    normalized: `frame+0x${expectedOffset.toString(16)}`, role,
  };
}

const stackProof = {
  inputPointers: [
    normalizedStackSite(0x00402111, 'MOV_LOAD', 'ECX', 0x160, 0x154,
      'loaded mesh-A pointer source; asset identity unresolved'),
    normalizedStackSite(0x00402118, 'MOV_LOAD', 'EDX', 0x18c, 0x180,
      'loaded mesh-B pointer source; asset identity unresolved'),
    normalizedStackSite(0x0040212b, 'MOV_STORE', 'ECX', 0x24, 0x18, 'store mesh-A renderer object pointer'),
    normalizedStackSite(0x00402131, 'MOV_STORE', 'EAX', 0xe0, 0xd4, 'store generated renderer object pointer'),
    normalizedStackSite(0x00402179, 'MOV_STORE', 'EDX', 0x94, 0x94, 'store mesh-B renderer object pointer'),
  ],
  passArguments: [
    normalizedStackSite(0x004023b5, 'LEA', 'ECX', 0x18, 0x18, 'project mesh-A renderer state'),
    normalizedStackSite(0x004023cd, 'LEA', 'EDX', 0x98, 0x94, 'project mesh-B renderer state'),
    normalizedStackSite(0x004023e7, 'LEA', 'ECX', 0xe0, 0xd4, 'project generated renderer state'),
    normalizedStackSite(0x004023f4, 'LEA', 'EDX', 0xa4, 0x94, 'FUN_0040bec7 mesh-B argument'),
    normalizedStackSite(0x00402406, 'LEA', 'EAX', 0x30, 0x18, 'FUN_0040c2a6 mesh-A argument'),
    normalizedStackSite(0x00402446, 'LEA', 'EAX', 0x104, 0xd4, 'mode-7 generated-mesh argument'),
    normalizedStackSite(0x00402516, 'LEA', 'ECX', 0x54, 0x18, 'FUN_0040c40c mesh-A argument'),
    normalizedStackSite(0x00402523, 'LEA', 'EDX', 0x94, 0x94, 'FUN_0040c14f mesh-B argument'),
  ],
  centerPropagation: [
    normalizedStackSite(0x00402398, 'MOV_LOAD', 'EAX', 0x60, 0x1c, 'load animated centerX from mesh A'),
    normalizedStackSite(0x0040239c, 'MOV_LOAD', 'ECX', 0x64, 0x20, 'load animated centerY from mesh A'),
    normalizedStackSite(0x004023a0, 'MOV_STORE', 'EAX', 0xdc, 0x98, 'copy centerX to mesh B'),
    normalizedStackSite(0x004023ac, 'MOV_STORE', 'ECX', 0x9c, 0x9c, 'copy centerY to mesh B'),
    normalizedStackSite(0x004023ba, 'MOV_STORE', 'EDX', 0xdc, 0xd8, 'copy centerX to generated mesh'),
    normalizedStackSite(0x004023c1, 'MOV_STORE', 'EAX', 0xe0, 0xdc, 'copy centerY to generated mesh'),
  ],
};

// ---- initialized renderer states ------------------------------------------
const rendererStateSites = [
  expect(0x0040212f, 'XOR', 'ECX,ECX', 'zero used for mesh-A mode and submode'),
  expect(0x00402155, 'MOV', 'dword ptr [ESP + 0x1c],0x435c0000', 'mesh-A centerX starts at 220.0f'),
  expect(0x0040215d, 'MOV', 'dword ptr [ESP + 0x20],0x42c80000', 'mesh-A centerY starts at 100.0f'),
  expect(0x00402165, 'MOV', 'dword ptr [ESP + 0x28],0x430c0000', 'mesh-A focal length is 140.0f'),
  expect(0x0040216d, 'MOV', 'dword ptr [ESP + 0x24],0x40c00000', 'mesh-A z offset is 6.0f'),
  expect(0x0040213d, 'MOV', 'dword ptr [ESP + 0x40],ECX', 'mesh-A mode is zero'),
  expect(0x00402141, 'MOV', 'dword ptr [ESP + 0x44],ECX', 'mesh-A submode is zero'),
  expect(0x00402180, 'MOV', 'dword ptr [ESP + 0x98],0x435c0000', 'mesh-B centerX starts at 220.0f'),
  expect(0x0040218b, 'MOV', 'dword ptr [ESP + 0x9c],0x42c80000', 'mesh-B centerY starts at 100.0f'),
  expect(0x00402196, 'MOV', 'dword ptr [ESP + 0xa4],0x42c80000', 'mesh-B focal length is 100.0f'),
  expect(0x004021a1, 'MOV', 'dword ptr [ESP + 0xa0],0x40c00000', 'mesh-B z offset is 6.0f'),
  expect(0x004021b3, 'MOV', 'dword ptr [ESP + 0xb0],0x9', 'mesh-B mode is 9'),
  expect(0x004021be, 'MOV', 'dword ptr [ESP + 0xb4],0x6', 'mesh-B submode is 6'),
  expect(0x004021c9, 'MOV', 'dword ptr [ESP + 0xd8],0x435c0000', 'generated centerX starts at 220.0f'),
  expect(0x004021d4, 'MOV', 'dword ptr [ESP + 0xdc],0x42c80000', 'generated centerY starts at 100.0f'),
  expect(0x004021df, 'MOV', 'dword ptr [ESP + 0xe4],0x42c80000', 'generated focal length is 100.0f'),
  expect(0x004021ea, 'MOV', 'dword ptr [ESP + 0xe0],0x40c00000', 'generated z offset is 6.0f'),
  expect(0x004021f5, 'MOV', `dword ptr [ESP + 0xf0],${sabotage === 'state' ? '0x8' : '0x7'}`,
    'generated mesh dispatch mode is 7'),
];

const rendererStates = [
  { name: 'meshA', assetIdentity: 'UNKNOWN', frameOffset: '0x18', center: [220, 100], zOffset: 6, focalLength: 140, mode: 0, submode: 0 },
  { name: 'meshB', assetIdentity: 'UNKNOWN', frameOffset: '0x94', center: [220, 100], zOffset: 6, focalLength: 100, mode: 9, submode: 6 },
  { name: 'generated', frameOffset: '0xd4', center: [220, 100], zOffset: 6, focalLength: 100, mode: 7, submode: null },
];

// ---- G/T scalar drivers ----------------------------------------------------
const scalarSites = [
  expect(0x0040220a, 'MOV', 'dword ptr [0x0041f1b8],0xc2000000',
    'threshold state starts at -32.0f before the loop'),
  expect(0x00402232, 'FLD', 'double ptr [0x0041f1e8]', 'threshold uses MiniFMOD seconds'),
  expect(0x00402238, 'FMUL', 'double ptr [0x0041e000]', 'threshold input is absolute G'),
  expect(0x00402241, 'PUSH', `0x${sabotage === 'threshold' ? '44a26000' : '44a24000'}`, 'threshold map output end 1298.0f'),
  expect(0x00402246, 'PUSH', '0x42000000', 'threshold map output start 32.0f'),
  expect(0x0040224b, 'PUSH', '0x4493a000', 'threshold map input end 1181.0f'),
  expect(0x00402250, 'PUSH', '0x44540000', 'threshold map input start 848.0f'),
  expect(0x00402256, 'FSTP', 'float ptr [ESP]', 'round G to the float function argument'),
  expect(0x00402259, 'CALL', '0x00401040', 'evaluate the root threshold map'),
  expect(0x0040225e, 'FSTP', 'float ptr [0x0041f1b8]', 'round and publish the threshold'),
  expect(0x00402264, 'FLD', 'double ptr [0x0041f190]', 'angle 1 reads section-local T'),
  expect(0x0040226a, 'FMUL', 'double ptr [0x0041d340]', 'angle 1 inner cosine rate 0.008'),
  expect(0x00402275, 'FCOS', '', 'angle 1 inner cosine'),
  expect(0x00402277, 'FLD', 'double ptr [0x0041f190]', 'angle 1 outer sine reads T'),
  expect(0x0040227d, 'FMUL', 'double ptr [0x0041d338]', 'angle 1 outer sine rate 0.009'),
  expect(0x00402283, 'FADDP', '', 'angle 1 adds inner cosine'),
  expect(0x00402285, 'FSIN', '', 'angle 1 outer sine'),
  expect(0x00402287, 'FMUL', 'float ptr [0x0041d330]', 'angle 1 amplitude 3'),
  expect(0x00402291, 'FLD', 'double ptr [0x0041f190]', 'angle 2 reads section-local T'),
  expect(0x00402297, 'FMUL', 'double ptr [0x0041d328]', 'angle 2 inner cosine rate 0.007'),
  expect(0x0040229d, 'FCOS', '', 'angle 2 inner cosine'),
  expect(0x0040229f, 'FLD', 'double ptr [0x0041f190]', 'angle 2 outer sine reads T'),
  expect(0x004022a5, 'FMUL', 'double ptr [0x0041d320]', 'angle 2 outer sine rate 0.018'),
  expect(0x004022ab, 'FADDP', '', 'angle 2 adds inner cosine'),
  expect(0x004022ad, 'FSIN', '', 'angle 2 outer sine'),
  expect(0x004022af, 'FMUL', 'float ptr [0x0041d330]', 'angle 2 amplitude 3'),
  expect(0x004022b9, 'FLD', 'double ptr [0x0041f190]', 'angle 3 reads section-local T'),
  expect(0x004022bf, 'FMUL', 'double ptr [0x0041d318]', 'angle 3 inner cosine rate 0.006'),
  expect(0x004022c5, 'FCOS', '', 'angle 3 inner cosine'),
  expect(0x004022c7, 'FLD', 'double ptr [0x0041f190]', 'angle 3 outer sine reads T'),
  expect(0x004022cd, 'FMUL', 'double ptr [0x0041d310]', 'angle 3 outer sine rate 0.017'),
  expect(0x004022d3, 'FADDP', '', 'angle 3 adds inner cosine'),
  expect(0x004022d5, 'FSIN', '', 'angle 3 outer sine'),
  expect(0x004022d7, 'FMUL', 'float ptr [0x0041d330]', 'angle 3 amplitude 3'),
  expect(0x0040228d, 'FSTP', 'float ptr [ESP + 0x58]', 'angle 1 rounds to float'),
  expect(0x004022b5, 'FSTP', 'float ptr [ESP + 0x2c]', 'angle 2 rounds to float'),
  expect(0x004022dd, 'FSTP', 'float ptr [ESP + 0x28]', 'angle 3 rounds to float'),
  expect(0x00402313, 'FLD', 'double ptr [0x0041f190]', 'animated centerX reads T'),
  expect(0x00402319, 'FMUL', 'double ptr [0x0041d2f0]', 'centerX outer sine rate 0.0151'),
  expect(0x0040231f, 'FLD', 'double ptr [0x0041f190]', 'centerX inner sine reads T'),
  expect(0x00402325, 'FMUL', 'double ptr [0x0041d250]', 'centerX inner sine rate 0.05'),
  expect(0x0040232b, 'FSIN', '', 'centerX inner sine'),
  expect(0x00402331, 'FSUBP', '', 'centerX subtracts the inner sine'),
  expect(0x00402333, 'FSIN', '', 'centerX outer sine'),
  expect(0x00402345, 'FLD', 'double ptr [0x0041f190]', 'animated centerY reads T'),
  expect(0x0040234b, 'FMUL', 'double ptr [0x0041d248]', 'centerY outer cosine rate 0.0123'),
  expect(0x00402351, 'FLD', 'double ptr [0x0041f190]', 'centerY inner sine reads T'),
  expect(0x00402357, 'FMUL', 'double ptr [0x0041d240]', 'centerY inner sine rate 0.043'),
  expect(0x0040235d, 'FSIN', '', 'centerY inner sine'),
  expect(0x00402363, 'FSUBP', '', 'centerY subtracts the inner sine'),
  expect(0x0040236d, 'FCOS', '', 'centerY outer cosine'),
  expect(0x00402335, 'FMUL', 'float ptr [0x0041d2fc]', 'centerX amplitude 50.0f'),
  expect(0x0040233b, 'FADD', 'float ptr [0x0041d270]', 'centerX offset 160.0f'),
  expect(0x0040236f, 'FMUL', 'float ptr [0x0041d2fc]', 'centerY amplitude 50.0f'),
  expect(0x00402375, 'FADD', 'float ptr [0x0041d2e0]', 'centerY offset 100.0f'),
  expect(0x00402341, 'FSTP', 'float ptr [ESP + 0x4c]', 'centerX rounds to float'),
  expect(0x0040237b, 'FSTP', 'float ptr [ESP + 0x54]', 'centerY rounds to float'),
];

const constants = [
  readConstant(0x0041e000, 'double', 18.551218804410908),
  readConstant(0x0041d238, 'float', 65536),
  readConstant(0x0041d23c, 'float', 256),
  readConstant(0x0041d240, 'double', 0.043),
  readConstant(0x0041d248, 'double', 0.0123),
  readConstant(0x0041d250, 'double', 0.05),
  readConstant(0x0041d258, 'double', 65536),
  readConstant(0x0041d270, 'float', 160),
  readConstant(0x0041d2c4, 'float', 260),
  readConstant(0x0041d2e0, 'float', 100),
  readConstant(0x0041d2f0, 'double', 0.0151),
  readConstant(0x0041d2fc, 'float', 50),
  readConstant(0x0041d310, 'double', 0.017),
  readConstant(0x0041d318, 'double', 0.006),
  readConstant(0x0041d320, 'double', 0.018),
  readConstant(0x0041d328, 'double', 0.007),
  readConstant(0x0041d330, 'float', 3),
  readConstant(0x0041d338, 'double', 0.009),
  readConstant(0x0041d340, 'double', 0.008),
];

const f32 = Math.fround;
function scalarOracle(localRow) {
  const T = Number(localRow);
  return {
    localRow: T,
    angles: [
      f32(3 * Math.sin(0.009 * T + Math.cos(0.008 * T))),
      f32(3 * Math.sin(0.018 * T + Math.cos(0.007 * T))),
      f32(3 * Math.sin(0.017 * T + Math.cos(0.006 * T))),
    ],
    center: [
      f32(50 * Math.sin(0.0151 * T - Math.sin(0.05 * T)) + 160),
      f32(50 * Math.cos(0.0123 * T - Math.sin(0.043 * T)) + 100),
    ],
  };
}

// ---- direct pass order -----------------------------------------------------
const expectedPasses = [
  [0x0040221a, '0x004010a0', 'clock/sync'],
  [0x0040222d, '0x004106a4', 'root-selected picture to A; asset identity unresolved'],
  [0x00402259, '0x00401040', 'absolute-G threshold map'],
  [0x004022e1, '0x0040a298', 'reset mesh A'],
  [0x004022fa, '0x0040ab71', 'transform mesh A'],
  [0x00402304, '0x0040af6b', 'mesh-A helper 1 (meaning unresolved)'],
  [0x0040230e, '0x0040b075', 'mesh-A helper 2 (meaning unresolved)'],
  [0x0040237f, '0x0040a298', 'reset mesh B'],
  [0x00402393, '0x0040ab71', 'transform mesh B'],
  [0x004023c8, '0x0040b148', 'project mesh A'],
  [0x004023d5, '0x0040b148', 'project mesh B'],
  [0x004023e2, '0x0040a298', 'reset generated mesh'],
  [0x004023ef, '0x0040b148', 'project generated mesh'],
  [0x00402401, '0x0040bec7', 'mesh-B pass 1 (meaning unresolved)'],
  [0x0040240b, sabotage === 'pass' ? '0x0040c2a7' : '0x0040c2a6', 'mesh-A pass 1 (meaning unresolved)'],
  [0x00402441, '0x0041479c', 'direct monochrome sprite (meaning unresolved)'],
  [0x0040244e, '0x0040b44b', 'generated mesh mode 7'],
  [0x0040247d, '0x00413fdb', 'axis line 1'],
  [0x004024b0, '0x00413fdb', 'axis line 2'],
  [0x004024df, '0x00413fdb', 'axis line 3'],
  [0x00402511, '0x00413fdb', 'axis line 4'],
  [0x0040251b, '0x0040c40c', 'mesh-A pass 2 (meaning unresolved)'],
  [0x00402530, '0x0040c14f', 'mesh-B pass 2 (meaning unresolved)'],
  [0x00402551, '0x004106f2', 'cue-1 overlay'],
  [0x00402589, '0x004110e0', 'mask threshold into A'],
  [0x00402598, '0x00401160', 'present A'],
];
const passOrder = expectedPasses.map(([site, target, role]) => {
  expect(site, 'CALL', target, role);
  return { site: hex(site), target, role };
});

const lineSites = [
  expect(0x0040246e, 'PUSH', sabotage === 'lines' ? '0xff' : '0xff00', 'line 1 endpoint intensity pair'),
  expect(0x0040247b, 'PUSH', '0x0', 'line 1 begins at x=0'),
  expect(0x00402494, 'PUSH', '0xff', 'line 2 endpoint intensity pair'),
  expect(0x0040249a, 'PUSH', '0x13f0000', 'line 2 ends at x=319 in 16.16'),
  expect(0x004024d0, 'PUSH', '0xff00', 'line 3 endpoint intensity pair'),
  expect(0x004024dc, 'PUSH', '0x0', 'line 3 begins at y=0'),
  expect(0x004024ff, 'PUSH', '0xff', 'line 4 endpoint intensity pair'),
  expect(0x00402504, 'PUSH', '0xc70000', 'line 4 ends at y=199 in 16.16'),
];
const lines = [
  { call: '0x0040247d', axis: 'horizontal', from: [0, 'load@0x00402453'], to: ['load@0x00402462', 'same-y'], intensityPair: '0xff00' },
  { call: '0x004024b0', axis: 'horizontal', from: ['load@0x004024a0', 'load@0x00402482'], to: [319, 'same-y'], intensityPair: '0x00ff' },
  { call: '0x004024df', axis: 'vertical', from: ['load@0x004024b5', 0], to: ['same-x', 'load@0x004024c4'], intensityPair: '0xff00' },
  { call: '0x00402511', axis: 'vertical', from: ['load@0x004024e4', 'load@0x004024f3'], to: ['same-x', 199], intensityPair: '0x00ff' },
];

const routingSites = [
  expect(0x00402535, 'MOV', 'EAX,[0x0041f1a0]', 'load sync cue'),
  expect(0x0040253d, 'CMP', 'EAX,0x1', 'overlay only for cue 1'),
  expect(0x00402559, 'FLD', 'float ptr [0x0041f1b8]', 'load animated mask threshold'),
  expect(0x0040255f, 'FCOMP', 'float ptr [0x0041d2c4]', 'compare threshold with 260.0f'),
  expect(0x0040257f, 'MOV', 'EAX,[0x0041f1c4]', 'threshold destination is framebuffer A'),
  expect(0x00402591, 'MOV', sabotage === 'routing' ? 'ECX,EBX' : 'ECX,dword ptr [0x0041f1c4]',
    'load framebuffer A for presentation'),
  expect(0x00402597, 'PUSH', 'ECX', 'presentation receives framebuffer A'),
];

const unresolved = [
  ['picture/overlay/mask root-frame source identities',
    'trace the three caller arguments back through their startup GFX loaders'],
  ['mesh-A frame+0x154 and mesh-B frame+0x180 asset identities',
    'trace both root-frame source slots back through the startup MOB loaders'],
  ['FUN_0040cc9c(26,5,800.0)', 'dump the returned mesh object and every owned array at creation'],
  ['FUN_0040af6b / FUN_0040b075', 'dump b2 state before, between, and after both calls'],
  ['FUN_0040bec7 / FUN_0040c14f', 'trace selected point identities and exact FUN_0041479c arguments'],
  ['FUN_0040c2a6 / FUN_0040c40c', 'trace selected faces, branch predicates, and raster callees'],
  ['FUN_0041479c', 'recover contained and clipped fixed-point sprite paths'],
  ['FUN_0040b44b mode 7', 'extract edge traversal and verify scalar line calls'],
  ['four dynamic line endpoint producers', 'trace the root stack values to their producing helpers'],
  ['FUN_004106f2', 'establish cue-overlay pixel and transparency semantics'],
].map(([subject, nextProbe]) => ({ subject, status: 'UNKNOWN', nextProbe }));

const evidence = {
  schema: 1,
  scope: 'Section 03 root only; called-function behavior is explicitly excluded',
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(executable),
  },
  disassembly: {
    path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(disassembly),
  },
  root: {
    function: 'FUN_00401170', range: [hex(ROOT_START), hex(ROOT_END)],
    sha256: sha256(executable.subarray(rootOffset, rootOffset + ROOT_END - ROOT_START)),
    orderRange: [14, 19], framebuffer: 'A @ [0x0041f1c4]',
  },
  scheduleSites,
  generatedMesh: { arguments: [26, 5, 800], sites: generatedMeshSites },
  stackProof,
  rendererStates: { values: rendererStates, sites: rendererStateSites },
  scalarDrivers: {
    clocks: { angles: 'T @ [0x0041f190]', center: 'T @ [0x0041f190]', threshold: 'G' },
    angles: [
      'f32(3*sin(0.009*T + cos(0.008*T)))',
      'f32(3*sin(0.018*T + cos(0.007*T)))',
      'f32(3*sin(0.017*T + cos(0.006*T)))',
    ],
    center: [
      'f32(50*sin(0.0151*T - sin(0.05*T)) + 160)',
      'f32(50*cos(0.0123*T - sin(0.043*T)) + 100)',
    ],
    thresholdCall: 'FUN_00401040(f32(G),848,1181,32,1298)',
    sites: scalarSites,
  },
  constants,
  passOrder,
  lines: { coordinateScale: 65536, calls: lines, sites: lineSites },
  branchesAndRouting: {
    cueOverlay: 'call FUN_004106f2 only when cue == 1',
    mask: 'call FUN_004110e0 only while threshold < 260',
    presentation: 'framebuffer A', sites: routingSites,
  },
  oracles: {
    scalarDrivers: [0, 13, 128.5, 300].map(scalarOracle),
  },
  unresolved,
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section03-root-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log('Section 03 root: orders, three renderer states, scalar drivers, 26 direct passes, and A routing');
