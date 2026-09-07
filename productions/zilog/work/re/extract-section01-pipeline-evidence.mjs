#!/usr/bin/env node
// Extract the complete contract used by Zilog's Section 01 mesh frame.
//
// MODE:       CHECK — with --check, rejects evidence that no longer follows
//             from the pinned PE and disassembly.
// OBSERVABLE: exact PE bytes, constants, and instruction tuples at the root,
//             transform, projection, mode-5/mode-9 dispatcher, and blitters.
// UNITS:      tracker rows, float mesh coordinates, 16.16 line coordinates,
//             8.8 point coordinates/radii, RGB bytes, and 320x200 pixels.
// VALIDATION: ZILOG_SECTION01_EVIDENCE_SABOTAGE selects clock, transform,
//             dispatch, primitive, or routing and must make --check fail.
// FALSE FINDING PREVENTED: a conventional Euler rotation, one shared clock,
//             face drawing in mode 5, or uninverted mode-9 packed colour.
// LIMITATIONS: JS oracles model explicit float stores with Math.fround; they
//             do not claim bit identity for transcendental x87 instructions.
// STATUS:     active

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'section01-pipeline-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section01-pipeline: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_SECTION01_EVIDENCE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'clock', 'transform', 'dispatch', 'primitive', 'routing']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section01-pipeline: unknown sabotage mode "${sabotage}"; known: `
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

function readConstant(address, type, expected) {
  const at = fileOffsetFor(address, type === 'double' ? 8 : 4);
  const value = type === 'double' ? executable.readDoubleLE(at) : executable.readFloatLE(at);
  if (!Object.is(value, expected)) {
    throw new Error(`constant 0x${address.toString(16)} changed; expected ${expected}, got ${value}`);
  }
  return { address: `0x${address.toString(16).padStart(8, '0')}`, type, value };
}

const instructionPattern = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const instructions = new Map();
for (const line of disassembly.split('\n')) {
  const match = instructionPattern.exec(line.trim());
  if (match) instructions.set(Number.parseInt(match[1], 16), {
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
    range: [`0x${start.toString(16).padStart(8, '0')}`, `0x${end.toString(16).padStart(8, '0')}`],
    sha256: sha256(executable.subarray(offset, offset + end - start)),
  };
}

const f32 = Math.fround;
const clampMap = (value, start, end, from, to) => (
  value < start ? from : value > end ? to : from + (to - from) * ((value - start) / (end - start))
);

function cameraOracle(effectRow, localRow, globalRow) {
  const a = f32(3 * Math.sin(0.009 * localRow + Math.cos(0.008 * localRow)));
  const b = f32(3 * Math.sin(0.018 * localRow + Math.cos(0.007 * localRow)));
  const c = f32(3 * Math.sin(0.017 * localRow + Math.cos(0.006 * localRow)));
  const rise = f32(clampMap(globalRow, 0, 86, 240, 0));
  const slide = effectRow > 288 ? f32(clampMap(globalRow, 272, 303, 0, 110)) : 0;
  const centerX = f32(50 * Math.sin(0.0251 * localRow - Math.sin(0.01 * localRow)) + slide + 220);
  const centerY = f32(50 * Math.cos(0.0151 * localRow - Math.sin(0.02 * localRow)) + rise + 100);
  return { effectRow, localRow, globalRow, angles: [a, b, c], center: [centerX, centerY] };
}

function rotateOraclePoint(point, angles) {
  const [x, y, z] = point;
  const [a, b, c] = angles;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const cb = f32(Math.cos(b));
  const sb = f32(Math.sin(b));
  const cc = f32(Math.cos(c));
  const sc = Math.sin(c);
  const m00 = f32(cb * ca);
  const m01 = f32(cb * sa);
  const m10 = f32(cc * sa + sc * sb * ca);
  const m11 = f32(sc * sb * sa - cc * ca);
  const m12 = f32(-sc * cb);
  const m20 = f32(sc * sa - cc * sb * ca);
  const m21 = -sc * ca - cc * sb * sa;
  const m22 = cc * cb;
  const xy = x * y;
  return [
    f32((z * sb + (x + m01) * (y + m00)) - (xy + f32(m01 * m00))),
    f32((z * m12 + (x + m11) * (y + m10)) - (xy + f32(m11 * m10))),
    f32((z * m22 + (x + m21) * (y + m20)) - (xy + f32(m21 * m20))),
  ];
}

const constants = [
  readConstant(0x0041d258, 'double', 65536),
  readConstant(0x0041d280, 'double', 256),
  readConstant(0x0041d598, 'double', 26),
  readConstant(0x0041d588, 'double', 0.83),
  readConstant(0x0041d368, 'double', 1.17),
  readConstant(0x0041d360, 'float', 127),
  readConstant(0x0041d358, 'double', 0.024752475247524754),
  readConstant(0x0041d350, 'double', 255),
];

const clockSites = [
  expect(0x00401913, 'FLD', 'double ptr [0x0041f190]'),
  expect(0x004019c8, 'FLD', 'double ptr [0x0041f1e8]'),
  expect(0x004019ce, 'FMUL', 'double ptr [0x0041e000]'),
  expect(0x004019ee, 'MOV', 'EAX,[0x0041f1d0]'),
  expect(0x00401abc, 'MOV', 'EAX,[0x0041f1d4]'),
  expect(0x00401ac7, 'SHL', 'EAX,0x6'),
  expect(0x00401aca, 'ADD', 'EAX,EDX'),
];

const transformSites = [
  expect(0x0040ab7a, 'FCOS', ''), expect(0x0040ab89, 'FSIN', ''),
  expect(0x0040ab8e, 'FCOS', ''), expect(0x0040ab96, 'FSIN', ''),
  expect(0x0040ab9e, 'FCOS', ''), expect(0x0040aba6, 'FSIN', ''),
  expect(0x0040ac83, 'FSTP', 'float ptr [EDX]'),
  expect(0x0040aca2, 'FSTP', 'float ptr [EDX + -0x8]'),
  expect(0x0040acbd, 'FSTP', 'float ptr [ESI + EAX*0x1]'),
];

const projectionSites = [
  expect(0x0040b1fd, 'FDIV', 'ST0,ST3'),
  expect(0x0040b1ff, 'FADD', 'ST0,ST4'),
  expect(0x0040b201, 'FDIVR', 'float ptr [0x0041d1c8]'),
  expect(0x0040b20b, 'FMUL', 'ST3'),
  expect(0x0040b212, 'FMUL', 'ST1'),
  expect(0x0040b214, 'FMUL', 'double ptr [0x0041d588]'),
];

const mode5Sites = [
  expect(0x0040b45a, 'CMP', 'EAX,0x5'),
  expect(0x0040b466, 'MOV', 'EBX,dword ptr [EAX + 0x44]'),
  expect(0x0040b46c, 'CALL', '0x0040b23b'),
  expect(0x0040b4ab, 'TEST', 'EAX,EAX'),
  expect(0x0040b4b7, 'TEST', 'EDX,EDX'),
  expect(0x0040b4c0, 'PUSH', '0xff'),
  expect(0x0040b506, 'CALL', '0x00413920'),
];

const windingSites = [
  expect(0x0040b287, 'FSUB', 'ST0,ST2'),
  expect(0x0040b28d, 'FMULP', ''),
  expect(0x0040b299, 'FSUBP', ''),
  expect(0x0040b29b, 'CALL', '0x00407036'),
];

const mode9Sites = [
  expect(0x0040b8df, 'CMP', 'EAX,0x9'),
  expect(0x0040b929, 'FMUL', 'double ptr [0x0041d598]'),
  expect(0x0040b938, 'JBE', '0x0040b9c0'),
  expect(0x0040b958, 'NOT', 'EAX'),
  expect(0x0040b95a, 'AND', 'EAX,0xffffff'),
  expect(0x0040b94f, 'FMUL', 'double ptr [0x0041d280]'),
  expect(0x0040b968, 'FMUL', 'double ptr [0x0041d280]'),
  expect(0x0040b976, 'FMUL', 'double ptr [0x0041d280]'),
  expect(0x0040b983, 'CALL', '0x00415702'),
];

const primitiveSites = [
  expect(0x00404bb6, 'FSQRT', ''),
  expect(0x00404bcd, 'FMUL', 'double ptr [0x0041d358]'),
  expect(0x00404bd3, 'FCOS', ''),
  expect(0x00404be7, 'CALL', '0x00407036'),
  expect(0x00404cfc, 'NOT', 'DL'),
  expect(0x00413bef, 'ADD', 'EDI,dword ptr [0x0041f1c4]'),
  expect(0x00415883, 'NOT', 'DL'),
  expect(0x00415889, 'ADD', 'AL,byte ptr [EDX]'),
  expect(0x0041588d, 'MOV', 'AL,0xff'),
];

const routingSites = [
  expect(0x00401b54, 'CALL', '0x004119d5'),
  expect(0x00401b6b, 'MOV', 'dword ptr [0x0041f1cc],0x42480000'),
  expect(0x00401b88, 'CALL', '0x00411851'),
  expect(0x00401d69, 'CMP', 'ECX,0x3'),
  expect(0x00401d7a, 'FSUBR', 'float ptr [0x0041f1cc]'),
  expect(0x00401d99, 'MOV', 'dword ptr [0x0041f1cc],0x40400000'),
  expect(0x00401da6, 'JZ', '0x00401b75'),
];

const textSites = [
  expect(0x00401afb, 'CMP', 'EAX,0x1'),
  expect(0x00401b08, 'PUSH', '0xaf'),
  expect(0x00401b0d, 'PUSH', '0xa'),
  expect(0x00401b14, 'CALL', '0x00410434'),
  expect(0x004103fa, 'OR', 'DL,byte ptr [EAX]'),
  expect(0x00410410, 'MOV', 'word ptr [EDX + EDI*0x2],CX'),
  expect(0x00410417, 'MOV', 'byte ptr [ECX + EDI*0x1],AL'),
  expect(0x00410480, 'CMP', 'AL,0x20'),
  expect(0x00410513, 'CALL', '0x00410568'),
  expect(0x004105d0, 'NOT', 'AL'),
  expect(0x004105d4, 'MOV', 'AH,byte ptr [EAX]'),
];

const cameraInputs = [[0, 0, 0], [93, 93, 93], [195, 195, 195], [289, 280, 300]];
const camera = cameraInputs.map(([effectRow, localRow, globalRow]) => (
  cameraOracle(effectRow, localRow, sabotage === 'clock' ? localRow : globalRow)
));
const rotationAngles = cameraOracle(93, 93, 93).angles;
const rotationPoints = [[1, 2, 3], [-17.5, 4.25, 91], [0, -0.5, 8]];

const facts = {
  clocks: {
    local: sabotage === 'clock' ? 'G' : 'T=G-sectionEntryG',
    cameraAnglesAndOrbit: 'T', riseMap: 'G', slideGate: 'E>288', slideMap: 'G',
    visiblePointCount: 'min(meshPointCount,E)', sites: clockSites,
  },
  transform: {
    formula: sabotage === 'transform'
      ? 'conventional XYZ Euler rotation'
      : [
        "x'=x*(cos(b)*cos(a))+y*(cos(b)*sin(a))+z*sin(b)",
        "y'=x*(cos(c)*sin(a)+sin(c)*sin(b)*cos(a))+y*(sin(c)*sin(b)*sin(a)-cos(c)*cos(a))-z*sin(c)*cos(b)",
        "z'=x*(sin(c)*sin(a)-cos(c)*sin(b)*cos(a))+y*(-sin(c)*cos(a)-cos(c)*sin(b)*sin(a))+z*cos(c)*cos(b)",
      ],
    output: 'float32', sites: transformSites,
  },
  projection: {
    reciprocalDepth: '1/(z/focalLength+zOffset)',
    screenX: 'reciprocalDepth*x+centerX',
    screenY: 'reciprocalDepth*y*0.83+centerY', sites: projectionSites,
  },
  mode5: {
    winding: '(ax-bx)*(cy-by)-(cx-bx)*(ay-by)', conversion: 'trunc64',
    edgeRule: sabotage === 'dispatch' ? 'same-sign adjacent faces' : 'adjacent signs cross or touch zero',
    primitive: 'FUN_00413920 clipped 16.16 white screen-blended line',
    sites: [...mode5Sites, ...windingSites],
  },
  mode9: {
    pointRule: 'index<min(meshPointCount,E)', radiusPixels: 'reciprocalDepth*26',
    drawRule: 'radiusPixels>1', coordinateScale: 256,
    packedColour: sabotage === 'dispatch' ? 'source&0xffffff' : '(~source)&0xffffff',
    primitive: 'FUN_00415702 cosine-mask saturating RGB add', sites: mode9Sites,
  },
  primitives: {
    falloff: 'trunc((cos(min(127,sqrt(x*x+(1.17*y)^2))*0.024752475247524754)+1)*0.5*255)',
    contribution: sabotage === 'primitive'
      ? 'floor(source*coverage/255)' : 'floor(source*coverage/256)',
    lineBlend: '255-floor((255-foreground)*(255-background)/256)', sites: primitiveSites,
  },
  framebuffer: {
    vertical: 'A->B every frame', horizontal: 'B->A only for cue 2 or 3',
    presentation: sabotage === 'routing' ? 'A always' : 'cue2/3:A; otherwise:B',
    horizontalSpan: 'cue2:set 50; cue3:subtract 3*N; clamp minimum 3; retain on other cues',
    sites: routingSites,
  },
  cueText: {
    condition: 'cue==1', text: 'ugly, discrete jumps', x: 10, y: 175,
    glyphSplit: 'zero atlas column', blend: 'mul lookup screen blend', sites: textSites,
  },
};

const oracles = {
  camera,
  rotation: rotationPoints.map((point) => ({
    point, angles: rotationAngles, output: rotateOraclePoint(point, rotationAngles),
  })),
  blend: [[0, 0], [255, 255], [127, 193], [241, 17]].map(([source, coverage]) => ({
    source, coverage, contribution: Math.floor(source * coverage / 256),
  })),
  horizontalSpan: [
    { previous: 0, cue: 0, frameStep: 1, next: 3, apply: false },
    { previous: 3, cue: 2, frameStep: 7, next: 50, apply: true },
    { previous: 50, cue: 3, frameStep: 2, next: 44, apply: true },
    { previous: 44, cue: 0, frameStep: 9, next: 44, apply: false },
  ],
};

const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(executable),
  },
  disassembly: {
    path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(disassembly),
  },
  functions: [
    body('FUN_00401170', 0x00401170, 0x00404a7c),
    body('FUN_00404b80', 0x00404b80, 0x00404c80),
    body('FUN_00404cc0', 0x00404cc0, 0x00404d20),
    body('FUN_0040ab71', 0x0040ab71, 0x0040ad6a),
    body('FUN_0040b148', 0x0040b148, 0x0040b23b),
    body('FUN_0040b23b', 0x0040b23b, 0x0040b2bc),
    body('FUN_0040b44b', 0x0040b44b, 0x0040bd06),
    body('FUN_0041038a', 0x0041038a, 0x00410434),
    body('FUN_00410434', 0x00410434, 0x00410568),
    body('FUN_00410568', 0x00410568, 0x00410605),
    body('FUN_00413920', 0x00413920, 0x00413d11),
    body('FUN_00415702', 0x00415702, 0x00415b2c),
  ],
  constants, facts, oracles,
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section01-pipeline-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log('Section 01 clocks, transform, projection, modes 5/9, primitives, and routing');
