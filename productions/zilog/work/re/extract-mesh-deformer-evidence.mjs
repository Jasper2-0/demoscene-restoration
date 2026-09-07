#!/usr/bin/env node
// Extract FUN_0040a298, the shared spherical radial-wave vertex deformer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-mesh-deformer-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  the four per-frame scalar drivers and which of them are rounded to
//             float32, the per-vertex spherical decomposition, the radial wave's
//             operand order, the reconstruction, the source/destination arrays,
//             and the empty-mesh boundary.
// UNITS       T is section-local show rows ([0x0041f190], G minus the section
//             base); vertex components are float32 model-space units; angles are
//             radians.
// VALIDATION  ZILOG_MESH_DEFORMER_SABOTAGE=phase, =amplitude, =round,
//             =spherical, =clock, or =arrays must make --check exit 1.
// FALSE FINDING PREVENTED
//             Treating phi and theta as live x87 values. They are STORED to
//             float32 locals and re-read, so the reconstruction sees ROUNDED
//             angles while the radius and the wave do not — a port that keeps
//             them in double drifts by up to a float32 ulp of angle on every
//             vertex of every frame, which is visible at r = 800.
//             Second, and stated so nobody spends a day on it: the reversed-op
//             reading of `FSUB ST0,ST2` at 0x0040a347 is UNOBSERVABLE here. The
//             difference feeds a cosine, which is even, so `r*B - D` and
//             `D - r*B` produce the same value. This gate therefore does NOT
//             claim to catch it, and does not pretend to with a sabotage mode
//             that only edits its own prose. The observable sign error is on D
//             itself (`r*B + D`), and that is the mode.
// LIMITATIONS this routine only, over finite float32 vertices. The callers'
//             mesh identities, the projection that consumes the result, and the
//             behaviour of atan2/sqrt at coincident-origin vertices (x=y=z=0)
//             are outside the claim.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'mesh-deformer-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`mesh-deformer: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_MESH_DEFORMER_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'phase', 'amplitude', 'round', 'spherical', 'clock', 'arrays']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`mesh-deformer: unknown sabotage mode "${sabotage}"; known: `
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
function readTyped(address, kind, expected) {
  const size = kind === 'double' ? 8 : 4;
  const at = fileOffsetFor(address, size);
  const value = kind === 'double' ? executable.readDoubleLE(at) : executable.readFloatLE(at);
  if (!Object.is(value, expected)) {
    throw new Error(`${hex(address)} changed; expected ${expected}, got ${value}`);
  }
  return { address: hex(address), type: kind, value };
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

const BODY_START = 0x0040a298;
const BODY_END = 0x0040a3a2;
const sliceAt = fileOffsetFor(BODY_START, BODY_END - BODY_START);

// ---- the four per-frame scalar drivers -----------------------------------
const CLOCK = sabotage === 'clock' ? 0x0041f1e8 : 0x0041f190;
const driverSites = [
  expect(0x0040a29e, 'FLD', `double ptr [${hex(CLOCK)}]`,
    'the deformer runs on T, the SECTION-LOCAL clock at 0x0041f190'),
  expect(0x0040a2a6, 'FMUL', 'double ptr [0x0041d1e0]', 'T * 0.03'),
  expect(0x0040a2b0, 'FSIN', '', 'sin(0.03*T)'),
  expect(0x0040a2bc, 'FMUL', 'double ptr [0x0041d300]', '* 0.01'),
  expect(0x0040a2c2, 'FSTP', 'float ptr [EBP + -0x10]', 'A is ROUNDED to float32'),
  expect(0x0040a2c7, 'FMUL', 'double ptr [0x0041d2d0]', 'T * 0.1'),
  expect(0x0040a2cd, 'FSIN', '', 'sin(0.1*T)'),
  expect(0x0040a2d1, 'FMUL', 'double ptr [0x0041d218]', 'T * 0.04'),
  expect(0x0040a2d7, 'FADDP', '', '0.04*T + sin(0.1*T)'),
  expect(0x0040a2d9, 'FCOS', '', 'cos of that sum'),
  expect(0x0040a2db, 'FMUL', 'double ptr [0x0041d300]', '* 0.01'),
  expect(0x0040a2e1, 'FSTP', 'float ptr [EBP + -0xc]', 'B is ROUNDED to float32'),
  expect(0x0040a2e6, 'FMUL', 'double ptr [0x0041d478]', 'T * 0.0041'),
  expect(0x0040a2ec, 'FSTP', 'float ptr [EBP + -0x14]', 'C is ROUNDED to float32'),
  expect(0x0040a2ef, 'FMUL', 'double ptr [0x0041d470]',
    'D = T * 0.0062 and is NEVER stored — it stays on the x87 stack for the '
    + 'whole vertex loop, so unlike A, B and C it is not rounded to float32'),
];

// ---- the per-vertex body --------------------------------------------------
const vertexSites = [
  expect(0x0040a2b2, 'MOV', 'EDI,dword ptr [EAX]', 'pointCount from mesh+0x00'),
  expect(0x0040a2b4, 'MOV', 'EDX,dword ptr [EAX + 0x4]',
    sabotage === 'arrays' ? 'source is the transformed array' : 'SOURCE is the model array at mesh+0x04'),
  expect(0x0040a2b7, 'MOV', 'ECX,dword ptr [EAX + 0x8]',
    'DESTINATION is the transformed array at mesh+0x08'),
  expect(0x0040a2ba, 'TEST', 'EDI,EDI', 'test the point count'),
  expect(0x0040a2f5, 'JLE', '0x0040a39d', 'a mesh with no points deforms nothing'),
  expect(0x0040a303, 'FLD', 'float ptr [EAX + -0x8]', 'load x'),
  expect(0x0040a306, 'FLD', 'float ptr [EAX + -0x4]', 'load y'),
  expect(0x0040a30d, 'FPATAN', '', 'phi = atan2(y, x) — FPATAN is atan2(ST1, ST0)'),
  expect(0x0040a314, 'FSTP', 'float ptr [EBP + -0x4]', 'phi is ROUNDED to float32'),
  expect(0x0040a31b, 'FSTP', 'float ptr [EBP + 0x8]', 'y*y is ROUNDED to float32'),
  expect(0x0040a322, 'FMULP', '', 'x*x stays in extended precision'),
  expect(0x0040a326, 'FADD', 'float ptr [EBP + 0x8]', 'x*x + f32(y*y)'),
  expect(0x0040a329, 'FSQRT', '', 'the xy-plane radius'),
  expect(0x0040a32e, 'FPATAN', '', 'theta = atan2(sqrt(x*x + y*y), z)'),
  expect(0x0040a330, 'FSTP', 'float ptr [EBP + -0x8]', 'theta is ROUNDED to float32'),
  expect(0x0040a336, 'FMUL', 'float ptr [EBP + -0x18]', 'z*z from the float32 z'),
  expect(0x0040a339, 'FADD', 'ST0,ST1', '+ x*x'),
  expect(0x0040a33b, 'FADD', 'float ptr [EBP + 0x8]', '+ f32(y*y)'),
  expect(0x0040a33e, 'FSQRT', '', 'r = sqrt(x*x + y*y + z*z), NOT rounded'),
  expect(0x0040a344, 'FMUL', 'float ptr [EBP + -0xc]', 'r * B'),
  expect(0x0040a347, 'FSUB', 'ST0,ST2',
    'r*B - D. FSUB ST0,ST2 is ST(0) - ST(2), and D is the SECOND operand — but '
    + 'see operandOrderObservability: the difference feeds an even function, so '
    + 'the reversed reading is numerically identical and this site is pinned for '
    + 'the record rather than for the pixels'),
  expect(0x0040a349, 'FCOS', '', 'cos(r*B - D)'),
  expect(0x0040a34d, 'FMUL', 'float ptr [EBP + -0x10]', 'r * A'),
  expect(0x0040a350, 'FADD', 'float ptr [EBP + -0x14]', '+ C'),
  expect(0x0040a353, 'FADDP', '', 'r*A + C + cos(r*B - D)'),
  expect(0x0040a355, 'FSIN', '', 'the radial wave'),
  expect(0x0040a357, 'FMUL', 'float ptr [0x0041d46c]', '* 140.0f'),
  expect(0x0040a35d, 'FADDP', '', 'R = r + 140*sin(...)'),
  expect(0x0040a362, 'FSIN', '', 'sin(theta), from the ROUNDED theta'),
  expect(0x0040a367, 'FCOS', '', 'cos(phi), from the ROUNDED phi'),
  expect(0x0040a36f, 'FSTP', 'float ptr [ECX]', "x' = R*cos(phi)*sin(theta)"),
  expect(0x0040a374, 'FSIN', '', 'sin(phi)'),
  expect(0x0040a376, 'ADD', 'ECX,0xc', 'advance one 12-byte destination vertex'),
  expect(0x0040a37f, 'FSTP', 'float ptr [ECX + -0x8]', "y' = R*sin(phi)*sin(theta)"),
  expect(0x0040a387, 'FCOS', '', 'cos(theta)'),
  expect(0x0040a38d, 'FSTP', 'float ptr [ESI + EAX*0x1]', "z' = R*cos(theta)"),
  expect(0x0040a390, 'ADD', 'EAX,0xc', 'advance one 12-byte source vertex'),
  expect(0x0040a396, 'JNZ', '0x0040a303', 'one iteration per point'),
];

const callSites = [
  expect(0x004022e1, 'CALL', '0x0040a298', 'section 03 mesh A'),
  expect(0x0040237f, 'CALL', '0x0040a298', 'section 03 mesh B'),
  expect(0x004023e2, 'CALL', '0x0040a298', 'section 03 generated mesh'),
  expect(0x0040485d, 'CALL', '0x0040a298', 'section 11'),
];

// ---- the semantics, stated once and used to compose micro-oracles ---------
const AMPLITUDE = readTyped(0x0041d46c, 'float', 140).value;
const constants = {
  waveRadiusRate: readTyped(0x0041d1e0, 'double', 0.03),
  waveAmplitudeScale: readTyped(0x0041d300, 'double', 0.01),
  phaseInnerRate: readTyped(0x0041d2d0, 'double', 0.1),
  phaseOuterRate: readTyped(0x0041d218, 'double', 0.04),
  waveTimeRate: readTyped(0x0041d478, 'double', 0.0041),
  phaseTimeRate: readTyped(0x0041d470, 'double', 0.0062),
  radialAmplitude: readTyped(0x0041d46c, 'float', 140),
};

function drivers(sectionRow) {
  const scale = constants.waveAmplitudeScale.value;
  return {
    // A, B and C are stored to float32 locals; D never is.
    a: Math.fround(Math.sin(constants.waveRadiusRate.value * sectionRow) * scale),
    b: Math.fround(Math.cos(constants.phaseOuterRate.value * sectionRow
      + Math.sin(constants.phaseInnerRate.value * sectionRow)) * scale),
    c: Math.fround(constants.waveTimeRate.value * sectionRow),
    d: constants.phaseTimeRate.value * sectionRow,
  };
}

function deform(points, sectionRow) {
  const { a, b, c, d } = drivers(sectionRow);
  const round = sabotage === 'round' ? (value) => value : Math.fround;
  const output = new Float32Array(points.length);
  for (let at = 0; at < points.length; at += 3) {
    const x = points[at];
    const y = points[at + 1];
    const z = points[at + 2];
    const phi = round(Math.atan2(y, x));
    const yy = Math.fround(y * y);
    const xx = x * x;
    const theta = round(Math.atan2(Math.sqrt(xx + yy), z));
    const radius = Math.sqrt(z * z + xx + yy);
    const inner = sabotage === 'phase' ? radius * b + d : radius * b - d;
    const displaced = radius
      + (sabotage === 'amplitude' ? 1 : AMPLITUDE)
      * Math.sin(radius * a + c + Math.cos(inner));
    const sinTheta = Math.sin(theta);
    output[at] = Math.fround(
      displaced * (sabotage === 'spherical' ? Math.sin(phi) : Math.cos(phi)) * sinTheta,
    );
    output[at + 1] = Math.fround(
      displaced * (sabotage === 'spherical' ? Math.cos(phi) : Math.sin(phi)) * sinTheta,
    );
    output[at + 2] = Math.fround(displaced * Math.cos(theta));
  }
  return output;
}

// Micro-oracle inputs chosen to exercise the parts a plausible-looking port gets
// wrong: a planar vertex (the generated mesh is entirely planar, so theta is
// pinned at atan2(+r, +0)), a negative-z vertex, an axis vertex where phi is
// exactly 0 or pi, and a T large enough that the wave has wrapped many times.
const oracleInputs = [
  { sectionRow: 0, points: [160, 0, 0, -113.14, 113.14, 0, 0, -800, 0] },
  { sectionRow: 37.5, points: [160, 0, 0, 320, 0, 0, 480, 0, 0, 640, 0, 0, 800, 0, 0] },
  { sectionRow: 213.75, points: [12, -34, 56, -78, 90, -12, 0, 0, 400, 0, 0, -400] },
];
const oracles = oracleInputs.map((input) => ({
  sectionRow: input.sectionRow,
  drivers: drivers(input.sectionRow),
  points: input.points,
  // JSON cannot carry the sign of a zero, so the oracle normalises -0 to 0 and
  // the claim excludes it. It is unobservable downstream anyway: the projection
  // adds a centre to it and mode 7's trunc(-0 * 65536) lands in an Int32Array.
  deformed: [...deform(new Float32Array(input.points), input.sectionRow)]
    .map((value) => (Object.is(value, -0) ? 0 : value)),
}));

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
    name: 'FUN_0040a298',
    range: [hex(BODY_START), hex(BODY_END)],
    sliceSha256: sha256(executable.subarray(sliceAt, sliceAt + BODY_END - BODY_START)),
  },
  role: 'per-frame spherical radial-wave vertex deformer; it is NOT a reset',
  operandOrderObservability: {
    site: hex(0x0040a347),
    instruction: 'FSUB ST0,ST2',
    stream: 'radius*b - d',
    reversedReading: 'd - radius*b',
    observable: false,
    why: 'the difference is consumed by FCOS, and cosine is even, so both '
      + 'readings produce the same displaced radius. IEEE subtraction is exactly '
      + 'antisymmetric (a-b is exactly -(b-a) away from signed zero), so the two '
      + 'arguments are exact negatives. The port implements the stream order; no '
      + 'gate in this repository can distinguish them, and none claims to.',
    observableNeighbour: 'radius*b + d, a sign error on d rather than on the '
      + 'subtraction, which does change the value and IS the sabotage mode',
  },
  domain: 'finite float32 vertices of one mesh object, at one section-local row',
  argument: {
    kind: 'the MESH object, not the renderer state',
    fields: { '+0x00': 'pointCount', '+0x04': 'source points', '+0x08': 'destination points' },
  },
  clock: {
    address: hex(CLOCK),
    role: 'T, the section-local row count (G minus the section base)',
    note: 'gated separately by clock-sites: [0x0041f1f8] is subtracted at nine '
      + 'section transitions, so this is not the absolute clock G',
  },
  constants,
  drivers: {
    a: 'f32(0.01 * sin(0.03 * T))',
    b: 'f32(0.01 * cos(0.04 * T + sin(0.1 * T)))',
    c: 'f32(0.0041 * T)',
    d: '0.0062 * T, extended precision, never stored',
    sites: driverSites,
  },
  vertex: {
    phi: 'f32(atan2(y, x))',
    theta: 'f32(atan2(sqrt(x*x + f32(y*y)), z))',
    radius: 'sqrt(z*z + x*x + f32(y*y)), extended precision, never stored',
    displaced: sabotage === 'phase'
      ? 'radius + 140 * sin(radius*a + c + cos(radius*b + d))'
      : 'radius + 140 * sin(radius*a + c + cos(radius*b - d))',
    reconstruction: sabotage === 'spherical'
      ? ["x' = R*sin(phi)*sin(theta)", "y' = R*cos(phi)*sin(theta)", "z' = R*cos(theta)"]
      : ["x' = R*cos(phi)*sin(theta)", "y' = R*sin(phi)*sin(theta)", "z' = R*cos(theta)"],
    roundedToFloat32: sabotage === 'round' ? [] : ['a', 'b', 'c', 'phi', 'theta', 'y*y', "x'", "y'", "z'"],
    keptExtended: ['d', 'x*x', 'radius', 'R'],
    strideBytes: 12,
    sites: vertexSites,
  },
  callSites,
  oracles,
  exclusions: [
    'which mesh each call site passes',
    'the projection and render modes that consume the destination array',
    'vertices at the origin, where atan2(0, 0) and a zero radius are unproven',
    'the SIGN of a zero output component, which JSON cannot carry and which '
      + 'neither the projection nor mode 7\'s 16.16 conversion can observe',
    'x87 control words other than the production runtime\'s',
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('mesh-deformer-evidence.json is stale; regenerate it first');
  }
} else {
  writeFileSync(outputPath, serialized);
  process.stdout.write(`${outputPath}\n`);
}
