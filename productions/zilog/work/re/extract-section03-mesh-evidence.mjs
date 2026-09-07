#!/usr/bin/env node
// Extract FUN_0040cc9c's generated-mesh contract for the actual (26,5,800.0f) call.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-section03-mesh-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE, the disassembly, or the committed
//             runtime dump.
// OBSERVABLE  allocation sizes, the FDIVR radius step and its <= exit test, the
//             2*pi*i/steps angle, the FCOS-then-FSIN store order, the zero z,
//             the modulo ring topology, the 0x54 object field offsets, and the
//             130 vertices and 130 edges the production runtime actually stored.
// UNITS       vertices are little-endian float32 model-space units (the radius
//             argument's units); edge members are little-endian uint32 vertex
//             indices; layout words are little-endian uint32.
// VALIDATION  ZILOG_SECTION03_MESH_SABOTAGE=step, =angle, =order, =topology,
//             =layout, or =runtime must make --check exit 1.
// FALSE FINDING PREVENTED
//             That a closed-form JavaScript generator may stand in for the
//             constructor because trigonometry "should" agree. It may not, and
//             this gate does not assume it: it recomputes the closed form and
//             fails unless every one of the 390 stored floats is BIT-IDENTICAL
//             to what the executable wrote at runtime. The agreement is a
//             MEASUREMENT of this call, not a property of Math.cos.
// LIMITATIONS the actual call (26,5,800.0f) only. Other arguments, x87 control
//             words other than the production runtime's, and every consumer of
//             the returned object are outside this claim.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const runtimeDir = resolve(here, 'runtime', 'section03-mesh');
const outputPath = resolve(here, 'section03-mesh-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section03-mesh: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_SECTION03_MESH_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'step', 'angle', 'order', 'topology', 'layout', 'runtime']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section03-mesh: unknown sabotage mode "${sabotage}"; known: `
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

const BODY_START = 0x0040cc9c;
const BODY_END = 0x0040cde3;
const sliceAt = fileOffsetFor(BODY_START, BODY_END - BODY_START);

const STEPS = 26;
const RINGS = 5;
const RADIUS = 800;
const POINT_COUNT = STEPS * RINGS;

// ---- the arguments, read from the Section 03 call site --------------------
const callSite = [
  expect(0x004020fe, 'PUSH', '0x44480000', 'third argument is the float 800.0'),
  expect(0x00402106, 'PUSH', '0x5', 'second argument is 5 rings'),
  expect(0x0040210a, 'PUSH', '0x1a', 'first argument is 26 steps'),
  expect(0x0040210c, 'CALL', '0x0040cc9c', 'construct the Section 03 generated mesh'),
];
if (executable.readFloatLE(fileOffsetFor(0x004020ff, 4)) !== RADIUS) {
  throw new Error('the pushed radius immediate is not the float 800.0');
}

// ---- allocation, recurrence, vertex and topology sites --------------------
const allocationSites = [
  expect(0x0040cca4, 'MOV', 'ESI,dword ptr [EBP + 0x8]', 'steps'),
  expect(0x0040ccaa, 'IMUL', 'EDI,dword ptr [EBP + 0xc]', 'pointCount = steps * rings'),
  expect(0x0040ccae, 'LEA', 'EBX,[EDI + EDI*0x2]', 'three floats per point'),
  expect(0x0040ccb1, 'SHL', 'EBX,0x2', 'pointBytes = pointCount * 12'),
  expect(0x0040ccb5, 'CALL', '0x00407030', 'allocate the model-space point array'),
  expect(0x0040ccbf, 'SHL', 'EAX,0x3', 'edgeBytes = pointCount * 8'),
  expect(0x0040ccc3, 'CALL', '0x00407030', 'allocate the edge array'),
];

const radiusSites = [
  expect(0x0040ccc8, 'FILD', 'dword ptr [EBP + 0xc]', 'load rings as an integer'),
  expect(0x0040ccd2, 'FDIVR', 'float ptr [EBP + 0x10]',
    'ST0 = radius / rings — FDIVR is mem/ST0, not ST0/mem'),
  expect(0x0040ccd5, 'FLD', 'ST0', 'the first ring radius is the step itself'),
  expect(0x0040ccd7, 'FCOM', 'float ptr [EBP + 0x10]', 'compare the first radius with radius'),
  expect(0x0040ccdd, 'JA', '0x0040cd4b', 'no rings at all when the first radius exceeds radius'),
  expect(0x0040cd39, 'FLD', 'ST2', 'reload the step for the ring advance'),
  expect(0x0040cd3b, 'FADD', 'ST0,ST2', 'radius += step, accumulated in extended precision'),
  expect(0x0040cd41, 'FCOMP', 'float ptr [EBP + 0x10]', 'compare the new radius with radius'),
  expect(0x0040cd47, 'JBE', '0x0040cce2', 'another ring while radius <= the argument'),
];

const vertexSites = [
  expect(0x0040ccfa, 'FLD', 'ST1', 'load the step index i'),
  expect(0x0040ccfc, 'FADD', 'ST0,ST0', '2*i'),
  expect(0x0040ccff, 'FMUL', 'double ptr [0x0041d3c8]', '2*i*pi'),
  expect(0x0040cd05, 'FDIV', 'ST0,ST1', 'angle = 2*i*pi / steps'),
  expect(0x0040cd07, 'FLD', 'ST0', 'keep the angle for FSIN'),
  expect(0x0040cd09, 'FCOS', '', 'cos(angle)'),
  expect(0x0040cd0b, 'FLD', 'ST5', 'load the ring radius'),
  expect(0x0040cd0d, 'FMULP', '', 'radius * cos(angle)'),
  expect(0x0040cd0f, 'FSTP', 'float ptr [ECX + -0x8]', 'store x as float32'),
  expect(0x0040cd12, 'FSIN', '', 'sin(angle) — of the SAME angle, after x is stored'),
  expect(0x0040cd14, 'FLD', 'ST4', 'load the ring radius'),
  expect(0x0040cd16, 'FMULP', '', 'radius * sin(angle)'),
  expect(0x0040cd18, 'FSTP', 'float ptr [ECX + -0x4]', 'store y as float32'),
  expect(0x0040cd1b, 'FLDZ', '', 'the mesh is planar'),
  expect(0x0040cd1d, 'FSTP', 'float ptr [ECX]', 'store z = 0'),
  expect(0x0040cd1f, 'FLD', 'ST1', 'load i'),
  expect(0x0040cd21, 'FADD', 'float ptr [0x0041d1c8]', 'i += 1.0f'),
  expect(0x0040cd27, 'ADD', 'ECX,0xc', 'advance one 12-byte vertex'),
  expect(0x0040cd2e, 'FCOMP', 'ST3', 'compare i with steps'),
  expect(0x0040cd33, 'JC', '0x0040ccfa', 'another vertex while i < steps'),
];

const topologySites = [
  expect(0x0040cd54, 'JLE', '0x0040cd9d', 'no edges when rings <= 0'),
  expect(0x0040cd77, 'MOV', 'EDX,dword ptr [EBP + 0x10]', 'load the ring base index'),
  expect(0x0040cd7a, 'ADD', 'EDX,EAX', 'first member = base + i'),
  expect(0x0040cd7d, 'MOV', 'dword ptr [ECX],EDX', 'store the first member'),
  expect(0x0040cd82, 'CDQ', '', 'sign-extend i+1 for the division'),
  expect(0x0040cd83, 'IDIV', 'ESI', 'EDX = (i + 1) % steps'),
  expect(0x0040cd88, 'ADD', 'ECX,0x8', 'advance one 8-byte edge'),
  expect(0x0040cd8b, 'ADD', 'EDX,dword ptr [EBP + 0x10]', 'second member = base + (i+1) % steps'),
  expect(0x0040cd90, 'MOV', 'dword ptr [ECX + -0x4],EDX', 'store the second member'),
  expect(0x0040cd93, 'JL', '0x0040cd77', 'one edge per step'),
  expect(0x0040cd95, 'ADD', 'dword ptr [EBP + 0x10],ESI', 'base += steps'),
  expect(0x0040cd9b, 'JNZ', '0x0040cd63', 'one closed ring per ring'),
];

const objectSites = [
  expect(0x0040cd9d, 'PUSH', '0x54', 'the returned object is 84 bytes'),
  expect(0x0040cdaa, 'MOV', 'dword ptr [ESI],EDI', '+0x00 = pointCount'),
  expect(0x0040cdac, 'MOV', 'dword ptr [ESI + 0x4],EAX', '+0x04 = model-space points'),
  expect(0x0040cdaf, 'CALL', '0x00407030', 'allocate the transformed point array'),
  expect(0x0040cdb4, 'MOV', 'dword ptr [ESI + 0x8],EAX', '+0x08 = transformed points'),
  expect(0x0040cdba, 'MOV', 'dword ptr [ESI + 0x40],EAX', '+0x40 = edges'),
  expect(0x0040cdc3, 'MOV', 'dword ptr [ESI + 0x3c],EDI', '+0x3c = edgeCount = pointCount'),
  expect(0x0040cdc6, 'CALL', '0x00407030', 'allocate the projected XY array'),
  expect(0x0040cdce, 'MOV',
    `dword ptr [ESI + ${sabotage === 'layout' ? '0x40' : '0x44'}],EAX`,
    '+0x44 = projected XY, which is NOT the edge slot at +0x40'),
  expect(0x0040cdd3, 'MOV', 'dword ptr [ESI + 0xc],EAX', '+0x0c = 0 (no faces)'),
  expect(0x0040cdd6, 'MOV', 'dword ptr [ESI + 0x50],EAX', '+0x50 = 0 at construction'),
  expect(0x0040cdd9, 'MOV', 'dword ptr [ESI + 0x48],EAX', '+0x48 = 0'),
];

// ---- the production runtime's own arrays ---------------------------------
const runtime = {
  points: readFileSync(resolve(runtimeDir, 'section03-mesh-points.f32')),
  edges: readFileSync(resolve(runtimeDir, 'section03-mesh-edges.u32')),
  layout: readFileSync(resolve(runtimeDir, 'section03-mesh-layout.u32')),
  run: JSON.parse(readFileSync(resolve(runtimeDir, 'run.json'), 'utf8')),
};
if (runtime.points.length !== POINT_COUNT * 12) throw new Error('runtime points dump has the wrong size');
if (runtime.edges.length !== POINT_COUNT * 8) throw new Error('runtime edges dump has the wrong size');
if (runtime.layout.length !== 36) throw new Error('runtime layout dump has the wrong size');
if (runtime.run.exeSha256 !== sha256(executable)) {
  throw new Error('the runtime dump was taken from a different executable');
}
const dumpedPoints = new Float32Array(
  runtime.points.buffer, runtime.points.byteOffset, POINT_COUNT * 3,
);
const dumpedEdges = new Uint32Array(
  runtime.edges.buffer, runtime.edges.byteOffset, POINT_COUNT * 2,
);
const dumpedLayout = [...new Uint32Array(runtime.layout.buffer, runtime.layout.byteOffset, 9)];
const LAYOUT_WORDS = [
  'pointCount@+0x00', 'edgeCount@+0x3c', 'points@+0x04 is the allocation',
  'transformed@+0x08 is the allocation', 'edges@+0x40 is the allocation',
  'projectedXY@+0x44 is the allocation', 'zero@+0x0c', 'zero@+0x48',
  'projected@+0x50 is populated before the first presentation',
];
const expectedLayout = [POINT_COUNT, POINT_COUNT, 1, 1, 1, 1, 0, 0, 1];
for (let index = 0; index < 9; index += 1) {
  if (dumpedLayout[index] !== expectedLayout[index]) {
    throw new Error(`runtime layout word ${index} (${LAYOUT_WORDS[index]}) is `
      + `${dumpedLayout[index]}, expected ${expectedLayout[index]}`);
  }
}

// ---- the closed form, MEASURED against those arrays ----------------------
// This is the whole point of the gate. The instruction stream says what the
// constructor computes; only the dump says what it STORED, and a port may use
// the closed form only for as long as the two agree bit for bit.
function generate({ steps, rings, radius }) {
  const points = new Float32Array(steps * rings * 3);
  const edges = new Uint32Array(steps * rings * 2);
  const stepRadius = radius / rings;
  let vertex = 0;
  for (let ringRadius = stepRadius; ringRadius <= radius; ringRadius += stepRadius) {
    for (let index = 0; index < steps; index += 1) {
      const angle = (sabotage === 'angle' ? index : 2 * index) * Math.PI / steps;
      const first = sabotage === 'order' ? Math.sin(angle) : Math.cos(angle);
      const second = sabotage === 'order' ? Math.cos(angle) : Math.sin(angle);
      points[vertex * 3] = Math.fround(first * ringRadius);
      points[vertex * 3 + 1] = Math.fround(second * ringRadius);
      points[vertex * 3 + 2] = 0;
      vertex += 1;
    }
  }
  for (let ring = 0; ring < rings; ring += 1) {
    for (let index = 0; index < steps; index += 1) {
      const edge = ring * steps + index;
      edges[edge * 2] = ring * steps + index;
      edges[edge * 2 + 1] = ring * steps
        + (sabotage === 'topology' ? index + 1 : (index + 1) % steps);
    }
  }
  return { points, edges };
}
const generated = generate({
  steps: STEPS,
  rings: RINGS,
  radius: sabotage === 'step' ? RADIUS * 2 : RADIUS,
});
if (generated.points.length !== dumpedPoints.length) {
  throw new Error('the closed form produced a different vertex count than the runtime');
}
let mismatchedFloats = 0;
for (let index = 0; index < dumpedPoints.length; index += 1) {
  if (!Object.is(generated.points[index], dumpedPoints[index])) mismatchedFloats += 1;
}
let mismatchedIndices = 0;
for (let index = 0; index < dumpedEdges.length; index += 1) {
  if (generated.edges[index] !== dumpedEdges[index]) mismatchedIndices += 1;
}
if (mismatchedFloats !== 0 || mismatchedIndices !== 0) {
  throw new Error(`the closed form does not reproduce the runtime arrays: `
    + `${mismatchedFloats} of ${dumpedPoints.length} floats and `
    + `${mismatchedIndices} of ${dumpedEdges.length} indices differ`);
}

const ringRadii = [];
for (let ring = 0; ring < RINGS; ring += 1) {
  ringRadii.push(Math.hypot(dumpedPoints[ring * STEPS * 3], dumpedPoints[ring * STEPS * 3 + 1]));
}
const sampledVertices = [0, 1, 6, 13, 25, 26, 64, 129].map((index) => ({
  index,
  x: dumpedPoints[index * 3],
  y: dumpedPoints[index * 3 + 1],
  z: dumpedPoints[index * 3 + 2],
}));
const sampledEdges = [0, 24, 25, 26, 128, 129].map((index) => ({
  index, members: [dumpedEdges[index * 2], dumpedEdges[index * 2 + 1]],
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
    name: 'FUN_0040cc9c',
    range: [hex(BODY_START), hex(BODY_END)],
    sliceSha256: sha256(executable.subarray(sliceAt, sliceAt + BODY_END - BODY_START)),
  },
  domain: 'the actual Section 03 call FUN_0040cc9c(26, 5, 800.0f) only',
  callSite: {
    site: hex(0x0040210c),
    arguments: { steps: STEPS, rings: RINGS, radius: RADIUS },
    sites: callSite,
  },
  allocations: {
    pointCount: POINT_COUNT,
    pointBytes: POINT_COUNT * 12,
    edgeCount: POINT_COUNT,
    edgeBytes: POINT_COUNT * 8,
    objectBytes: 0x54,
    sites: allocationSites,
  },
  radius: {
    step: 'radius / rings, through FDIVR (memory operand divided BY ST0)',
    firstRing: 'the step itself, not zero',
    accumulation: 'radius += step in the x87 stack, never recomputed as step*(ring+1)',
    exit: 'continue while the new radius <= the radius argument',
    ringRadii,
    sites: radiusSites,
  },
  vertex: {
    angle: '2 * i * pi / steps',
    pi: readTyped(0x0041d3c8, 'double', Math.PI),
    increment: readTyped(0x0041d1c8, 'float', 1),
    storeOrder: sabotage === 'order'
      ? ['y = radius*sin(angle)', 'x = radius*cos(angle)', 'z = 0']
      : ['x = radius*cos(angle)', 'y = radius*sin(angle)', 'z = 0'],
    strideBytes: 12,
    note: 'FCOS consumes a duplicate of the angle so FSIN sees the same value; '
      + 'both products are rounded to float32 by the store, and z is a hard zero.',
    sites: vertexSites,
  },
  topology: {
    shape: 'rings closed loops of steps vertices; every edge joins consecutive '
      + 'vertices of one ring and the last wraps to the first',
    edge: 'edges[ring*steps + i] = (ring*steps + i, ring*steps + (i+1) % steps)',
    strideBytes: 8,
    crossRingEdges: 0,
    sites: topologySites,
  },
  object: {
    fields: {
      '+0x00': 'pointCount',
      '+0x04': 'model-space points (float32 x,y,z)',
      '+0x08': 'transformed points, same size, uninitialized at construction',
      '+0x0c': '0 — the mesh carries no faces',
      '+0x3c': 'edgeCount, equal to pointCount for this call',
      '+0x40': 'edges (uint32 pairs)',
      '+0x44': 'projected XY (float32 x,y), 8 bytes per point',
      '+0x48': '0',
      '+0x50': '0 at construction',
    },
    sites: objectSites,
  },
  runtime: {
    tool: runtime.run.tool,
    exeSha256: runtime.run.exeSha256,
    dataSha256: runtime.run.dataSha256,
    stubSourceSha256: runtime.run.stubSourceSha256,
    wineImage: runtime.run.wineImage,
    points: {
      path: 'productions/zilog/work/re/runtime/section03-mesh/section03-mesh-points.f32',
      sha256: sabotage === 'runtime' ? sha256('') : sha256(runtime.points),
      bytes: runtime.points.length,
    },
    edges: {
      path: 'productions/zilog/work/re/runtime/section03-mesh/section03-mesh-edges.u32',
      sha256: sha256(runtime.edges),
      bytes: runtime.edges.length,
    },
    layout: {
      path: 'productions/zilog/work/re/runtime/section03-mesh/section03-mesh-layout.u32',
      sha256: sha256(runtime.layout),
      words: Object.fromEntries(LAYOUT_WORDS.map((name, index) => [name, dumpedLayout[index]])),
    },
  },
  closedForm: {
    statement: 'the JavaScript closed form reproduces every float and every '
      + 'index the production runtime stored, bit for bit',
    floatsCompared: dumpedPoints.length,
    floatsDiffering: mismatchedFloats,
    indicesCompared: dumpedEdges.length,
    indicesDiffering: mismatchedIndices,
    note: 'MEASURED for this call, not assumed. Math.cos and Math.sin are not '
      + 'x87 oracles; they are admissible here only because every one of the '
      + '390 stored floats came back identical, and this gate re-measures that '
      + 'on every run.',
  },
  oracles: { sampledVertices, sampledEdges },
  exclusions: [
    'FUN_0040cc9c arguments other than (26, 5, 800.0f)',
    'x87 control words other than the production runtime\'s',
    'the transformed and projected arrays, which the constructor leaves uninitialized',
    'every consumer of the returned object, including transform, projection and mode 7',
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section03-mesh-evidence.json is stale; regenerate it first');
  }
} else {
  writeFileSync(outputPath, serialized);
  process.stdout.write(`${outputPath}\n`);
}
