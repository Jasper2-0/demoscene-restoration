#!/usr/bin/env node
// Extract FUN_0040b44b's mode-8 body: the gradient-line mesh renderer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-mode8-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  asserted instruction sites for the mode-8 dispatch test and body,
//             the mesh fields it reads, the five cdecl arguments of its single
//             FUN_00413d11 call derived by abstract interpretation, and the
//             negative facts (no pre-pass, no visibility rejection, no scaling
//             of the intensity operands).
// UNITS       projected coordinates are float32 screen pixels; the four
//             coordinate arguments are signed 16.16 fixed point (pixels << 16);
//             argument five is a packed byte PAIR, not a colour — AL is the
//             intensity at endpoint 1 and AH the intensity at endpoint 2.
//
// WHAT IT IS. FUN_0040b44b dispatches on [rendererState+0x1c]. Value 8 selects
// the body at 0x0040b706, reached from section 08 (0x004038fc) and section 11
// (0x004048a0), each of which writes 8 into the +0x1c slot of the state struct
// it is about to pass. The body walks the SAME edge list mode 7 walks — count
// at [mesh+0x3c], two uint32 vertex indices per 8-byte element at [mesh+0x40],
// projected float32 XY pairs at [mesh+0x44] — and adds a fourth array at
// [mesh+0x48]: one float32 per vertex, 8 bytes apart. That fourth array is the
// per-endpoint intensity. Mode 7 pushes the literal 0xff; mode 8 pushes a pair
// built from two array reads, so mode 8 is mode 7 with a per-vertex gradient.
//
// THE INTENSITY OPERANDS ARE NOT SCALED. Every coordinate is FMULed by the
// pinned double at 0x0041d258 before _ftol. The two intensity loads at
// 0x0040b748 and 0x0040b758 go straight into _ftol with no FMUL. The body
// contains exactly four FMULs against that constant, and this extractor counts
// them rather than trusting the reading: a port that scales the intensities by
// 65536 packs zero into both bytes and the line primitive's OR AX,AX early-out
// draws absolutely nothing.
//
// THE PAIR IS AN UNMASKED 32-BIT OR. 0x0040b755 is SHL EDX,0x8 and 0x0040b76f
// is OR ECX,EAX on full 32-bit registers — neither operand is masked to a byte.
// FUN_00413d11 then reads only AX (0x00413d25 OR AX,AX) and zero-extends AH and
// AL separately (0x00413d2e, 0x00413d3a). So an intensity of 300 does not
// saturate to 255: it contributes AL=0x2c and carries 0x01 into AH. Clamping to
// 0..255 in the port is a different function, and the =mask sabotage mode
// exists to keep that from being "cleaned up" later.
//
// MODE 8 HAS NO REJECTION TEST. Modes 5 and 6 call the pre-pass FUN_0040b23b
// and reject each element by sign-testing the per-vertex word at [mesh+0x4c].
// Mode 8 calls nothing before its loop, never reads +0x4c, and emits exactly
// one FUN_00413d11 call per element. All rejection happens inside the
// primitive: the zero-pair early-out and the parametric clip. Those negatives
// are derived here by scanning the body range, not asserted by absence of a
// line in a listing.
//
// PAIRING AND COVERAGE  every instruction in 0x0040b706-0x0040b7bd is visited
//             by the abstract interpreter; the five call arguments are resolved
//             symbolically and compared against the expected forms, so an
//             argument that arrives through an EBP slot cannot be missed. The
//             instruction count of the range is emitted, so a silent zero-site
//             run cannot pass.
// VALIDATION  ZILOG_MODE8_SABOTAGE=endpoints swaps which vertex index feeds
//             endpoint 1; =intensity claims the intensity operands are scaled
//             by 65536 like the coordinates; =mask claims the packed pair is
//             masked to 0..255; =stride claims the element cursor advances 4
//             bytes; =reject claims a per-element visibility test on
//             [mesh+0x4c]. Each must make --check exit 1.
// FALSE FINDING PREVENTED  reading mode 8 as "mode 7 with a colour argument".
//             The fifth argument of FUN_00413d11 is a pair of endpoint
//             intensities, so a port that passes a single value draws a flat
//             line where the original draws a gradient — visually a near-match
//             at thumbnail size and wrong on every pixel of every edge.
// LIMITATIONS  this pins the BODY as a pure function of the four mesh arrays.
//             It does not establish the values in those arrays, the projection
//             at FUN_0040b148 that fills [mesh+0x44], the meshes sections 08
//             and 11 pass, or _ftol behaviour for NaN, infinity and operands
//             outside signed 64-bit. Those are listed under "unresolved".
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'mode8-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_MODE8_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'endpoints', 'intensity', 'mask', 'stride', 'reject']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`mode8: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`mode8: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${v.toString(16).padStart(8, '0')}`;

// ---- PE addressing ---------------------------------------------------------
const peOffset = exe.readUInt32LE(0x3c);
const optionalHeaderSize = exe.readUInt16LE(peOffset + 20);
const imageBase = exe.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const sections = [];
for (let i = 0; i < exe.readUInt16LE(peOffset + 6); i += 1) {
  const at = sectionTable + i * 40;
  sections.push({
    address: imageBase + exe.readUInt32LE(at + 12),
    size: exe.readUInt32LE(at + 8),
    fileOffset: exe.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const s = sections.find((c) => address >= c.address && address + size <= c.address + c.size);
  if (!s) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return s.fileOffset + address - s.address;
}

// ---- instruction index -----------------------------------------------------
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
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}
function expectValue(label, derived, expected) {
  if (derived !== expected) {
    failures.push(`${label}: derived "${derived}", expected "${expected}"`);
  }
  return derived;
}

const TEST_AT = 0x0040b6fd;
const BODY_START = 0x0040b706;
const BODY_END = 0x0040b7bd; // exclusive: the mode-4/2/3/1 dispatch chain starts here
const inBody = (va) => va >= BODY_START && va < BODY_END;
const bodyOffset = fileOffsetFor(BODY_START, BODY_END - BODY_START);

// ---- the dispatch that reaches this body -----------------------------------
const dispatch = [
  assertSite(0x0040b453, 'MOV', 'ESI,dword ptr [EBP + 0x8]', 'the single argument is the renderer state'),
  assertSite(0x0040b457, 'MOV', 'EAX,dword ptr [ESI + 0x1c]', 'the mode word lives at state+0x1c'),
  assertSite(TEST_AT, 'CMP', 'EAX,0x8', 'select mode 8'),
  assertSite(0x0040b700, 'JNZ', '0x0040b7bd', 'fall through to the 4/2/3/1 chain otherwise'),
];
// The two call sites, each writing 8 into the +0x1c slot of the struct it passes.
const callers = [
  {
    section: 8,
    stateBase: '[ESP + 0x30] at 0x004038e5',
    ...assertSite(0x004038e9, 'MOV', 'dword ptr [ESP + 0x4c],0x8',
      'section 08: 0x4c - 0x30 = 0x1c, the mode word'),
  },
  { section: 8, ...assertSite(0x004038fc, 'CALL', '0x0040b44b', 'section 08 dispatch') },
  {
    section: 11,
    stateBase: '[ESP + 0x110] at 0x0040487d',
    ...assertSite(0x00404884, 'MOV', 'dword ptr [ESP + 0x12c],0x8',
      'section 11: 0x12c - 0x110 = 0x1c, the mode word'),
  },
  { section: 11, ...assertSite(0x004048a0, 'CALL', '0x0040b44b', 'section 11 dispatch') },
];

// ---- the body's mesh reads --------------------------------------------------
const prologue = [
  assertSite(0x0040b706, 'MOV', 'ESI,dword ptr [ESI]', 'the mesh pointer is state+0x00'),
  assertSite(0x0040b708, 'MOV', 'EDX,dword ptr [ESI + 0x3c]', 'element count at mesh+0x3c'),
  assertSite(0x0040b70b, 'MOV', 'ECX,dword ptr [ESI + 0x44]', 'projected float32 XY at mesh+0x44'),
  assertSite(0x0040b70e, 'MOV', 'EAX,dword ptr [ESI + 0x48]',
    'per-vertex float32 intensity at mesh+0x48 — dereferenced unconditionally'),
  assertSite(0x0040b711, 'MOV', 'ESI,dword ptr [ESI + 0x40]', 'element array at mesh+0x40'),
  assertSite(0x0040b714, 'TEST', 'EDX,EDX', 'test the element count'),
  assertSite(0x0040b71c, 'JLE', '0x0040bd01', 'count <= 0 draws nothing and returns'),
];
const loop = [
  assertSite(0x0040b732, 'MOV', 'EDX,dword ptr [EAX]', 'element word 0 = first vertex index'),
  assertSite(0x0040b734, 'MOV', 'EAX,dword ptr [EAX + 0x4]', 'element word 1 = second vertex index'),
  assertSite(0x0040b739, 'SHL', 'EAX,0x3', 'index * 8: both arrays are 8 bytes per vertex'),
  assertSite(0x0040b73c, 'SHL', 'ESI,0x3', 'index * 8'),
  assertSite(0x0040b755, 'SHL', sab === 'stride' ? 'EDX,0x4' : 'EDX,0x8',
    'endpoint 2 intensity moves into AH — a full 32-bit shift, unmasked'),
  assertSite(0x0040b76f, 'OR', 'ECX,EAX', 'pack the pair — a full 32-bit OR, unmasked'),
  assertSite(0x0040b771, 'PUSH', 'ECX', 'the pair is cdecl argument 5, pushed first'),
  assertSite(0x0040b7a3, 'CALL', '0x00413d11', 'the clipped antialiased gradient line'),
  assertSite(0x0040b7a8, 'ADD', sab === 'stride' ? 'dword ptr [EBP + 0x8],0x4' : 'dword ptr [EBP + 0x8],0x8',
    'the element cursor advances one 8-byte element'),
  assertSite(0x0040b7ac, 'ADD', 'ESP,0x14', 'release five cdecl arguments'),
  assertSite(0x0040b7af, 'DEC', 'dword ptr [EBP + -0x10]', 'one iteration per element'),
  assertSite(0x0040b7b2, 'JNZ', '0x0040b72c', 'stored order, no early exit'),
  assertSite(0x0040b7b8, 'JMP', '0x0040bd01', 'straight to the shared epilogue'),
];
if (sab === 'reject') {
  loop.push(assertSite(0x0040b737, 'MOV', 'EAX,dword ptr [ESI + 0x4c]',
    'SABOTAGE: claim a per-element visibility test'));
}

// ---- the constant, cross-checked against the pinned constant table ----------
const K_ADDR = '0x0041d258';
const K_PE = exe.readDoubleLE(fileOffsetFor(parseInt(K_ADDR, 16), 8));
const pinnedConstants = JSON.parse(readFileSync(resolve(here, 'pipeline-evidence.json'), 'utf8')).constants;
const pinnedK = pinnedConstants.find((c) => c.address === K_ADDR);
if (!pinnedK) failures.push(`${K_ADDR}: not in the pinned constant table`);
else if (!Object.is(pinnedK.value, K_PE)) {
  failures.push(`${K_ADDR}: PE holds ${K_PE}, pipeline-evidence pins ${pinnedK.value}`);
}
const K = K_PE;

// ---- abstract interpretation of the body ------------------------------------
// Symbolic values for the integer registers, the EBP slots, the x87 top and the
// cdecl push list. The five arguments of the single FUN_00413d11 call are
// resolved from that, not read off the call site.
const FIELD = {
  '0x3c': 'edgeCount', '0x40': 'edges', '0x44': 'projXY', '0x48': 'vertexIntensity',
};
const REG = /^E(?:AX|BX|CX|DX|SI|DI)$/;
const terms = (v) => String(v).split(' + ');
const addr = (...parts) => {
  const flat = parts.flatMap(terms).filter(Boolean);
  const named = flat.filter((t) => !/^0x/.test(t)).sort();
  const literals = flat.filter((t) => /^0x/.test(t)).sort();
  return [...named, ...literals].join(' + ');
};
const reg = new Map();
const slot = new Map();
let fpu = null;
let pending = [];
let callArgs = null;
let visited = 0;
reg.set('ESI', 'state');
for (const va of [...ins.keys()].sort((a, b) => a - b)) {
  if (!inBody(va)) continue;
  visited += 1;
  const { mn, ops } = ins.get(va);
  let m;
  if (mn === 'MOV' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),dword ptr \\[(${REG.source.slice(1, -1)})\\]$`).exec(ops))) {
    const base = reg.get(m[2]);
    reg.set(m[1], base === 'state' ? 'mesh' : base === 'edges' ? 'edge.i0' : `*(${base})`);
  } else if (mn === 'MOV' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),dword ptr \\[(${REG.source.slice(1, -1)}) \\+ (0x[0-9a-f]+)\\]$`).exec(ops))) {
    const base = reg.get(m[2]);
    if (base === 'mesh') reg.set(m[1], FIELD[m[3]] ?? `mesh+${m[3]}`);
    else if (base === 'edges' && m[3] === '0x4') reg.set(m[1], 'edge.i1');
    else reg.set(m[1], `*(${base} + ${m[3]})`);
  } else if (mn === 'MOV' && (m = new RegExp(`^dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\],(${REG.source.slice(1, -1)})$`).exec(ops))) {
    slot.set(m[1], reg.get(m[2]));
  } else if (mn === 'MOV' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\]$`).exec(ops))) {
    reg.set(m[1], slot.get(m[2]));
  } else if (mn === 'MOV' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),(${REG.source.slice(1, -1)})$`).exec(ops))) {
    reg.set(m[1], reg.get(m[2]));
  } else if (mn === 'SHL' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),(0x[0-9a-f]+)$`).exec(ops))) {
    reg.set(m[1], `(${reg.get(m[1])} << ${parseInt(m[2], 16)})`);
  } else if (mn === 'OR' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),(${REG.source.slice(1, -1)})$`).exec(ops))) {
    reg.set(m[1], `(${reg.get(m[1])} | ${reg.get(m[2])})`);
  } else if (mn === 'LEA' && (m = new RegExp(`^(${REG.source.slice(1, -1)}),\\[(${REG.source.slice(1, -1)}) \\+ (${REG.source.slice(1, -1)})\\*0x1\\]$`).exec(ops))) {
    reg.set(m[1], addr(reg.get(m[2]), reg.get(m[3])));
  } else if (mn === 'FLD' && (m = new RegExp(`^float ptr \\[(${REG.source.slice(1, -1)}) \\+ (${REG.source.slice(1, -1)})\\*0x1\\]$`).exec(ops))) {
    fpu = `f32[${addr(reg.get(m[1]), reg.get(m[2]))}]`;
  } else if (mn === 'FLD' && (m = new RegExp(`^float ptr \\[(${REG.source.slice(1, -1)}) \\+ (0x[0-9a-f]+)\\]$`).exec(ops))) {
    fpu = `f32[${addr(reg.get(m[1]), m[2])}]`;
  } else if (mn === 'FLD' && (m = new RegExp(`^float ptr \\[(${REG.source.slice(1, -1)})\\]$`).exec(ops))) {
    fpu = `f32[${addr(reg.get(m[1]))}]`;
  } else if (mn === 'FMUL' && ops === `double ptr [${K_ADDR}]`) {
    fpu = `${fpu} * ${K.toFixed(1)}`;
  } else if (mn === 'CALL' && ops === '0x00407036') {
    reg.set('EAX', `trunc32(${fpu})`);
    fpu = null;
  } else if (mn === 'PUSH' && REG.test(ops)) {
    pending.push(reg.get(ops));
  } else if (mn === 'CALL' && ops === '0x00413d11') {
    callArgs = pending.slice(-5).reverse();
    pending = [];
  }
}
if (!callArgs) failures.push('no FUN_00413d11 call was resolved in the mode-8 body');
if (fpu !== null) failures.push(`the x87 top is not empty at the end of the body: ${fpu}`);

const I0 = sab === 'endpoints' ? 'edge.i1' : 'edge.i0';
const I1 = sab === 'endpoints' ? 'edge.i0' : 'edge.i1';
const SCALED = ` * ${K.toFixed(1)}`;
const INT = (i) => (sab === 'mask'
  ? `(trunc32(f32[(${i} << 3) + vertexIntensity]) & 0xff)`
  : `trunc32(f32[(${i} << 3) + vertexIntensity]${sab === 'intensity' ? SCALED : ''})`);
const COORD = (i, off) => `trunc32(f32[(${i} << 3) + projXY${off ? ' + 0x4' : ''}]${SCALED})`;
const EXPECT = [
  COORD(I0, 0), COORD(I0, 1), COORD(I1, 0), COORD(I1, 1),
  `((${INT(I1)} << 8) | ${INT(I0)})`,
];
const NAMES = ['x1', 'y1', 'x2', 'y2', 'intensityPair'];
const derived = (callArgs ?? []).map((v, i) => ({
  argument: i + 1,
  name: NAMES[i],
  offsetInCallee: ['0x8', '0xc', '0x10', '0x14', '0x18'][i],
  expression: expectValue(NAMES[i], String(v), EXPECT[i]),
}));

// ---- derived negatives: what the body does NOT contain ----------------------
const inRange = [...ins.entries()].filter(([va]) => inBody(va)).map(([, v]) => v);
const count = (pred) => inRange.filter(pred).length;
const negatives = {
  fmulAgainstScale: count((i) => i.mn === 'FMUL' && i.ops === `double ptr [${K_ADDR}]`),
  ftolCalls: count((i) => i.mn === 'CALL' && i.ops === '0x00407036'),
  lineCalls: count((i) => i.mn === 'CALL' && i.ops === '0x00413d11'),
  otherCalls: count((i) => i.mn === 'CALL' && !['0x00407036', '0x00413d11'].includes(i.ops)),
  prePassCalls: count((i) => i.mn === 'CALL' && i.ops === '0x0040b23b'),
  readsOfMeshVisibility: count((i) => /\+ 0x4c\]/.test(i.ops ?? '')),
  immediateIntensityPushes: count((i) => i.mn === 'PUSH' && /^0x/.test(i.ops ?? '')),
};
const NEG_EXPECT = {
  // four coordinate FMULs and no fifth: the two intensity loads are not scaled
  fmulAgainstScale: sab === 'intensity' ? 6 : 4,
  ftolCalls: 6,
  lineCalls: 1,
  otherCalls: 0,
  prePassCalls: 0,
  readsOfMeshVisibility: sab === 'reject' ? 1 : 0,
  immediateIntensityPushes: 0,
};
for (const [k, want] of Object.entries(NEG_EXPECT)) {
  if (negatives[k] !== want) failures.push(`negatives.${k}: derived ${negatives[k]}, expected ${want}`);
}

// ---- how the callee consumes argument five ----------------------------------
const pairConsumption = [
  assertSite(0x00413d22, 'MOV', 'EAX,dword ptr [EBP + 0x18]', 'argument 5 arrives whole'),
  assertSite(0x00413d25, 'OR', 'AX,AX', 'only the low 16 bits are tested — a zero pair returns'),
  assertSite(0x00413d28, 'JZ', '0x00413fd8', 'zero pair draws nothing'),
  assertSite(0x00413d2e, 'MOVZX', 'EDX,AH', 'AH is endpoint 2, zero-extended'),
  assertSite(0x00413d3a, 'MOVZX', 'EAX,AL', 'AL is endpoint 1, zero-extended'),
];

// ---- who fills [mesh+0x48] before each dispatch -----------------------------
// Derived, not attributed: each producer has exactly one call site in the image.
const producerCallSites = Object.fromEntries(['0x0040c877', '0x0040c780'].map((target) => [target,
  [...ins.entries()].filter(([, i]) => i.mn === 'CALL' && i.ops === target).map(([va]) => hex(va))]));
for (const [target, sites] of Object.entries(producerCallSites)) {
  if (sites.length !== 1) failures.push(`${target}: expected one call site, derived ${sites.length}`);
}
const intensityProducers = [
  { ...assertSite(0x004038bf, 'CALL', '0x0040c877', 'the only call to FUN_0040c877, inside section 08') },
  { fn: 'FUN_0040c877', ...assertSite(0x0040c881, 'CMP', 'dword ptr [ESI + 0x48],0x0', 'allocate once') },
  { fn: 'FUN_0040c877', ...assertSite(0x0040c889, 'SHL', 'EAX,0x3', 'mesh+0x00 vertices * 8 bytes') },
  { fn: 'FUN_0040c877', ...assertSite(0x0040c893, 'MOV', 'dword ptr [ESI + 0x48],EAX', 'publish the array') },
  { fn: 'FUN_0040c877', ...assertSite(0x0040c948, 'FSTP', 'float ptr [EDX]', 'one float32 per slot') },
  { fn: 'FUN_0040c877', ...assertSite(0x0040c94a, 'ADD', 'EDX,0x8', 'slots are 8 bytes apart') },
  { ...assertSite(0x004045ba, 'CALL', '0x0040c780', 'the only call to FUN_0040c780, inside section 11') },
  { fn: 'FUN_0040c780', ...assertSite(0x0040c78b, 'CMP', 'dword ptr [ESI + 0x48],EDI', 'allocate once') },
  { fn: 'FUN_0040c780', ...assertSite(0x0040c792, 'SHL', 'EAX,0x3', 'mesh+0x00 vertices * 8 bytes') },
  { fn: 'FUN_0040c780', ...assertSite(0x0040c79c, 'MOV', 'dword ptr [ESI + 0x48],EAX', 'publish the array') },
  { fn: 'FUN_0040c780', ...assertSite(0x0040c7d7, 'AND', 'dword ptr [EBP + 0x8],0x0', 'negative values clamp to 0') },
  { fn: 'FUN_0040c780', ...assertSite(0x0040c7e4, 'FSTP', 'float ptr [EAX + EBX*0x8]', 'one float32 per 8-byte slot') },
];

// ---- micro-oracle over a synthetic mesh -------------------------------------
// Computed from the derived contract, not transcribed. trunc32 is the low 32
// bits of the imported _ftol's 64-bit truncation toward zero.
const trunc32 = (v) => Math.trunc(v) | 0;
const fixed = (v) => trunc32(Math.fround(v) * K);
function oracle({ edges, projXY, vertexIntensity }) {
  const calls = [];
  for (let e = 0; e < edges.length / 2; e += 1) {
    const i0 = edges[e * 2];
    const i1 = edges[e * 2 + 1];
    const a = trunc32(Math.fround(vertexIntensity[i0]));
    const b = trunc32(Math.fround(vertexIntensity[i1]));
    const pair = ((b << 8) | a) | 0;
    calls.push({
      x1: fixed(projXY[i0 * 2]),
      y1: fixed(projXY[i0 * 2 + 1]),
      x2: fixed(projXY[i1 * 2]),
      y2: fixed(projXY[i1 * 2 + 1]),
      intensityPair: pair,
      endpoint1Intensity: pair & 0xff,
      endpoint2Intensity: (pair >> 8) & 0xff,
      drawnByPrimitive: (pair & 0xffff) !== 0,
    });
  }
  return calls;
}
const ORACLE_INPUTS = [
  {
    why: 'three edges in stored order over three projected points and three intensities',
    edges: [2, 0, 1, 2, 0, 1],
    projXY: [-1.25, 2.5, 3.75, -4.5, 7, 8],
    vertexIntensity: [255, 0, 17.75],
  },
  {
    why: 'an intensity above 255 is NOT saturated: it carries into AH',
    edges: [0, 1],
    projXY: [0, 0, 1, 1],
    vertexIntensity: [300.5, 2],
  },
  {
    why: 'a negative intensity truncates toward zero and its sign bits fill the pair',
    edges: [0, 1],
    projXY: [0, 0, 1, 1],
    vertexIntensity: [-1.5, 4],
  },
  {
    why: 'both intensities zero: the primitive returns before drawing',
    edges: [0, 1],
    projXY: [0, 0, 10, 10],
    vertexIntensity: [0.5, 0.25],
  },
  { why: 'an empty mesh draws nothing', edges: [], projXY: [], vertexIntensity: [] },
];
const oracles = ORACLE_INPUTS.map((input) => ({
  why: input.why,
  input: { edges: input.edges, projXY: input.projXY, vertexIntensity: input.vertexIntensity },
  edgeCount: input.edges.length / 2,
  calls: oracle(input),
}));

if (failures.length) {
  console.error(`mode 8 evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_0040b44b',
    mode: 8,
    range: [hex(TEST_AT), hex(BODY_END)],
    body: [hex(BODY_START), hex(BODY_END)],
    bytes: BODY_END - BODY_START,
    sliceSha256: sha256(exe.subarray(bodyOffset, bodyOffset + (BODY_END - BODY_START))),
    instructionsVisited: visited,
  },
  domain: 'finite float32 array contents whose _ftol conversions fit signed 32-bit; '
    + 'mesh+0x40, mesh+0x44 and mesh+0x48 all non-null and at least edgeCount / vertex-indexed long',
  dispatch,
  callers,
  meshLayout: {
    rendererStateMeshPointer: 'state+0x00',
    modeWord: 'state+0x1c',
    elementCount: 'mesh+0x3c',
    elements: 'mesh+0x40',
    projectedXY: 'mesh+0x44',
    vertexIntensity: 'mesh+0x48',
    element: { strideBytes: 8, members: ['i0:uint32', 'i1:uint32'] },
    projectedPoint: { strideBytes: 8, members: ['x:float32', 'y:float32'] },
    intensitySlot: { strideBytes: 8, members: ['value:float32', 'unused:4 bytes'] },
  },
  prologue,
  loop,
  conversion: {
    scaleAddress: K_ADDR,
    scale: K,
    coordinateOperation: 'trunc32(f32(coordinate) * 65536.0) — signed 16.16 pixels',
    intensityOperation: 'trunc32(f32(intensity)) — NO scale, NO mask',
    target: 'imported MSVCRT _ftol thunk at 0x00407036, truncation toward zero',
    f32Boundaries: 'the FLD float ptr loads are the only float32 rounding boundaries; '
      + 'the product by the exactly-representable 65536.0 introduces none',
  },
  evaluationOrder: [
    'trunc32(f32[(edge.i1 << 3) + vertexIntensity])  @0x0040b748/0x0040b74b',
    'trunc32(f32[(edge.i0 << 3) + vertexIntensity])  @0x0040b758/0x0040b75e',
    'trunc32(f32[(edge.i1 << 3) + projXY + 0x4] * 65536.0)  @0x0040b763/0x0040b772',
    'trunc32(f32[(edge.i1 << 3) + projXY] * 65536.0)  @0x0040b777/0x0040b780',
    'trunc32(f32[(edge.i0 << 3) + projXY + 0x4] * 65536.0)  @0x0040b785/0x0040b78f',
    'trunc32(f32[(edge.i0 << 3) + projXY] * 65536.0)  @0x0040b794/0x0040b79d',
  ],
  call: {
    target: hex(0x00413d11),
    site: hex(0x0040b7a3),
    convention: 'cdecl, five dword arguments, 20 bytes released by the caller',
    arguments: derived,
    intensityPair: {
      construction: '(trunc32(intensity[i1]) << 8) | trunc32(intensity[i0]) — 32-bit, unmasked',
      endpoint1: 'AL = pair & 0xff, the endpoint at edge.i0 (the x1/y1 end)',
      endpoint2: 'AH = (pair >> 8) & 0xff, the endpoint at edge.i1 (the x2/y2 end)',
      consumption: pairConsumption,
    },
    dependency: 'zilog.line-primitive proves FUN_00413d11 / FUN_00413fdb',
  },
  negatives: {
    counts: negatives,
    meaning: {
      fmulAgainstScale: 'four — the four coordinates. The two intensity operands are not scaled.',
      ftolCalls: 'six — four coordinates and two intensities.',
      lineCalls: 'one — exactly one line per element, unconditionally.',
      otherCalls: 'none — mode 8 runs no pre-pass; modes 5, 6 and 4 call FUN_0040b23b, mode 8 does not.',
      readsOfMeshVisibility: 'none — mode 8 never reads mesh+0x4c, so there is no '
        + 'per-element visibility or backface rejection. Rejection happens only inside '
        + 'FUN_00413d11: the zero-pair early-out and the parametric clip.',
      immediateIntensityPushes: 'none — mode 7 pushes the literal 0xff here; mode 8 does not.',
    },
  },
  intensityProducers,
  producerCallSites,
  boundary: {
    emptyWhen: 'element count at mesh+0x3c <= 0 — the body returns before touching any array',
    iterations: 'exactly elementCount when elementCount > 0',
    traversal: 'stored order, cursor advancing 8 bytes per element',
    perElementRejection: 'none in the body',
    unconditionalDereference: 'mesh+0x48 is loaded at 0x0040b70e before the count test '
      + 'and indexed inside the loop, so a null intensity array is a fault, not a skip. '
      + 'A non-null, vertex-length mesh+0x48 is therefore a PRECONDITION this body does '
      + 'not check. The two routines that can establish it are FUN_0040c877 (single call '
      + 'site 0x004038bf, section 08) and FUN_0040c780 (single call site 0x004045ba, '
      + 'section 11); that each of those acts on the mesh later dispatched is NOT derived '
      + 'here — see unresolved.',
  },
  oracles,
  note: 'Mode 8 is mode 7 plus a per-vertex gradient. It walks the same element list '
    + 'with the same 8-byte strides and the same 16.16 coordinate conversion, but instead '
    + 'of mode 7\'s literal 0xff it packs two unscaled per-vertex intensities into the '
    + 'fifth argument — AL from the element\'s first index, AH from its second. The pack '
    + 'is a plain 32-bit SHL/OR with no masking or clamping, and FUN_00413d11 reads only '
    + 'AX, so intensities outside 0..255 alias across the two bytes rather than saturating. '
    + 'The body has no pre-pass and no visibility test: every element becomes exactly one '
    + 'line call, and all rejection is the primitive\'s.',
  unresolved: [
    {
      what: 'the value range of mesh+0x48 at each dispatch. FUN_0040c780 clamps below at 0 '
        + '(0x0040c7d7) but neither producer clamps above 255, so whether the unmasked pack '
        + 'is ever observable in the show is not established.',
      nextProbe: 'clone productions/zilog/work/oracle/dump-section03-mesh.sh to dump '
        + 'elementCount*8 bytes of [mesh+0x48] and [mesh+0x44] at return VAs 0x004038c4 '
        + '(section 08, after FUN_0040c877) and 0x004045bf (section 11, after FUN_0040c780), '
        + 'behind a new ZILOG_DUMP_MODE8 flag in winmmstub.c.',
    },
    {
      what: 'the projection FUN_0040b148 that fills mesh+0x44, and the transform FUN_0040ab71 '
        + 'that precedes it. This record treats both arrays as inputs.',
      nextProbe: 'a separate unit; disassembly of FUN_0040b148 with the same abstract-'
        + 'interpretation extractor.',
    },
    {
      what: 'which mesh object reaches each dispatch, and its element count. Both mesh '
        + 'pointers arrive through root-frame slots and are NOT tracked here; in '
        + 'particular it is not derived that the mesh FUN_0040c780 fills at 0x004045ba '
        + 'is the one dispatched at 0x004048a0, only that each producer has exactly one '
        + 'call site and that both sit in their section\'s address window.',
      nextProbe: 'the same runtime dump, recording mesh+0x00 and mesh+0x3c at both sites.',
    },
    {
      what: '_ftol behaviour for NaN, infinity, and operands outside signed 64-bit; and '
        + 'signed-index behaviour if an element index were negative.',
      nextProbe: 'excluded by the stated domain; a distinguishing probe would be a '
        + 'winebox micro-harness calling the thunk with those operands.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('mode8-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${visited} instructions interpreted in ${hex(BODY_START)}-${hex(BODY_END)}; `
  + `${derived.length} call arguments derived; ${dispatch.length + callers.length + prologue.length
  + loop.length + pairConsumption.length + intensityProducers.length} sites asserted; `
  + `${oracles.reduce((a, o) => a + o.calls.length, 0)} oracle line calls over ${oracles.length} inputs`);
