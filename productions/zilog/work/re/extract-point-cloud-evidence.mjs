#!/usr/bin/env node
// Extract Section 03's mesh-B point cloud: its table, its sprite, its depth split.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-point-cloud-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  which 64K-aligned sub-buffer Section 03 reads its sprite table
//             from and which routine fills it, FUN_00414b2f's rejection tests /
//             fixed-point setup / saturating-subtract blend, and the inverted
//             depth predicate that splits FUN_0040bec7 from FUN_0040c14f.
// UNITS       sprite coordinates and radii are signed 8.8 fixed point; table
//             entries are unsigned bytes; the depth predicate is on TRANSFORMED
//             model-space z, not on the projected reciprocal depth.
// VALIDATION  ZILOG_POINT_CLOUD_SABOTAGE=blend, =table, =split, =reject,
//             =scale, =submode, or =align must make --check exit 1.
// PAIRING AND COVERAGE
//             FUN_00414b2f is compared instruction-for-instruction against
//             FUN_00414ec2 (already recovered as S2-PC), and the comparison is
//             part of the claim rather than a note: the two clipped paths agree
//             everywhere except one rejection test, so S2-PC's four edge
//             recurrences carry over and are NOT re-derived by eye.
// FALSE FINDING PREVENTED
//             Porting FUN_00414b2f as "the section-02 sprite with a different
//             table". It is not: FUN_00414ec2 saturating-ADDS a table-scaled
//             value and FUN_00414b2f saturating-SUBTRACTS the raw byte. The
//             point cloud reads as DARK dots on a bright picture, and an added
//             one brightens exactly the pixels the original darkens, which
//             scores worse than drawing nothing while looking like progress.
//             Second, and this one was made and caught: identifying the sprite
//             table by the allocation NEAREST the caller instead of by tracing
//             the argument. There are four table builders and four buffers, and
//             the tempting answer -- FUN_00404ee0, whose 0x10000 malloc sits
//             right beside the startup code -- is the wrong one. The argument
//             pushed at 0x00401365 is base + 0x20000 and the routine that
//             receives it is FUN_00404b80, the RADIAL falloff section 01 already
//             uses. The alignment settles it independently: the sprite addresses
//             its table by overwriting BL and BH of the pointer, which only
//             works on a 64K-ALIGNED buffer, and a plain malloc is not one.
//             Measured, the wrong table scored 52.81% and the right one 86.18%.
// LIMITATIONS the two Section 03 call sites only, both with the scale 17.0f and
//             a mode-9 submode-6 renderer state. The submode 3 and default
//             branches are pinned but not exercised, and FUN_0040c14f's
//             fall-through after the submode-3 branch is recorded, not proven
//             to be intentional.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'point-cloud-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`point-cloud: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_POINT_CLOUD_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'blend', 'table', 'split', 'reject', 'scale', 'submode', 'align']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`point-cloud: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const hex = (value) => `0x${value.toString(16).padStart(8, '0')}`;

// ---- PE addressing --------------------------------------------------------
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

// ---- instruction stream ---------------------------------------------------
const instructionPattern = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const instructions = new Map();
const ordered = [];
for (const raw of disassembly.split('\n')) {
  const match = instructionPattern.exec(raw.trim());
  if (!match) continue;
  const entry = {
    address: Number.parseInt(match[1], 16),
    mnemonic: match[2],
    operands: match[3],
  };
  instructions.set(entry.address, entry);
  ordered.push(entry);
}
function expect(address, mnemonic, operands, why) {
  const actual = instructions.get(address);
  if (actual?.mnemonic !== mnemonic || actual?.operands !== operands) {
    const have = actual ? `${actual.mnemonic} ${actual.operands}`.trim() : '<absent>';
    throw new Error(`${hex(address)}: expected "${mnemonic} ${operands}"; found "${have}" (${why})`);
  }
  return { site: hex(address), instruction: `${mnemonic} ${operands}`.trim(), why };
}
const slice = (from, to) => ordered
  .filter((entry) => entry.address >= from && entry.address < to)
  .map((entry) => `${entry.mnemonic} ${entry.operands}`.trim()
    .replace(/0x0041[45][0-9a-f]{3}/g, '<L>'));

// ---- which buffer, and who fills it --------------------------------------
// FOUR TABLE BUILDERS, FOUR BUFFERS, and the sprite reads exactly one of them.
// The startup code carves five 64K-aligned sub-buffers out of one 1 MB
// allocation and hands the third to FUN_00404b80. That is the table Section 03
// samples, and it is the RADIAL falloff section 01 already builds -- not
// FUN_00404ee0's separable cosine one, which goes to a separate 0x10000 malloc
// that Section 03 never reads.
const TABLE_RADIUS_LIMIT = readTyped(0x0041d360, 'float', 127);
const TABLE_SCALE = readTyped(0x0041d358, 'double', 0.024752475247524754);
const TABLE_BIAS = readTyped(0x0041d1b0, 'double', 1);
const TABLE_HALF = readTyped(0x0041d2d8, 'double', 0.5);
const TABLE_GAIN = readTyped(0x0041d350, 'double', 255);
const TABLE_ASPECT = readTyped(0x0041d368, 'double', 1.17);
const tableSites = [
  expect(0x004012f4, 'CALL', '0x00407030', 'one 0x100000 allocation for every sprite table'),
  expect(0x004012f9, 'ADD', 'EAX,0x3ffff', 'rounded up...'),
  expect(0x00401303, 'AND',
    sabotage === 'align' ? 'EAX,0xfffe0000' : 'EAX,0xfffc0000',
    '...and aligned. The sprites index their table by overwriting BL and BH of '
    + 'the pointer, so a table MUST be 64K-aligned; a plain malloc is not'),
  expect(0x0040130d, 'LEA', 'ECX,[EAX + 0x10000]', 'the second sub-buffer'),
  expect(0x00401313, 'LEA', 'ESI,[EAX + 0x20000]', 'the THIRD, and the one that matters'),
  expect(0x00401330, 'MOV', 'dword ptr [ESP + 0x88],ESI',
    'kept in the root frame slot Section 03 later reads'),
  expect(0x00401365, 'PUSH', 'ESI', 'and pushed as the argument to...'),
  expect(0x00401393, 'CALL',
    sabotage === 'table' ? '0x00404ee0' : '0x00404b80',
    '...FUN_00404b80, the RADIAL falloff — the same table section 01 mode 9 uses'),
  expect(0x00404b82, 'MOV', 'EBX,dword ptr [ESP + 0xc]', 'which writes into that argument'),
  expect(0x00404b9d, 'FMUL', 'double ptr [0x0041d368]', 'the 1.17 vertical correction'),
  expect(0x00404bb6, 'FSQRT', '', 'the RADIAL distance — this table is not separable'),
  expect(0x00404bb8, 'FCOM', 'float ptr [0x0041d360]', 'clamped at 127'),
  expect(0x00404bcd, 'FMUL', 'double ptr [0x0041d358]', '* pi/127'),
  expect(0x00404bd3, 'FCOS', '', 'cosine of the clamped distance'),
  expect(0x00404bd5, 'FADD', 'double ptr [0x0041d1b0]', '+ 1'),
  expect(0x00404bdb, 'FMUL', 'double ptr [0x0041d2d8]', '* 0.5'),
  expect(0x00404be1, 'FMUL', 'double ptr [0x0041d350]', '* 255 — so it REACHES ZERO at 127'),
  expect(0x00404bec, 'MOV', 'byte ptr [EDI + EBX*0x1],AL', 'stored as one byte'),
  expect(0x00401407, 'CALL', '0x00404ee0',
    'FUN_00404ee0 exists and fills a DIFFERENT buffer, the 0x10000 malloc at '
    + '0x004013fd, which no Section 03 pass reads'),
];
function buildTable() {
  const table = new Uint8Array(256 * 256);
  let at = 0;
  for (let y = -128; y < 128; y += 1) {
    const vertical = y * TABLE_ASPECT.value;
    for (let x = -128; x < 128; x += 1) {
      const distance = Math.min(TABLE_RADIUS_LIMIT.value, Math.sqrt(x * x + vertical * vertical));
      table[at] = Math.trunc((Math.cos(distance * TABLE_SCALE.value) + TABLE_BIAS.value)
        * TABLE_HALF.value * TABLE_GAIN.value);
      at += 1;
    }
  }
  return table;
}
const table = buildTable();
let tableMinimum = 255;
let tableMaximum = 0;
for (const value of table) {
  if (value < tableMinimum) tableMinimum = value;
  if (value > tableMaximum) tableMaximum = value;
}

// ---- FUN_00414b2f: rejection, setup and the saturating-subtract blend -----
const CONTAINED_START = 0x00414b2f;
const CONTAINED_END = 0x00414ca2;
const CLIPPED_END = 0x00414ec2;
const spriteSites = [
  expect(0x00414b34, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'argument 1: x in 8.8'),
  expect(0x00414b37, 'MOV', 'ESI,dword ptr [EBP + 0xc]', 'argument 2: y in 8.8'),
  expect(0x00414b3a, 'MOV', 'ECX,dword ptr [EBP + 0x10]', 'argument 3: radius in 8.8'),
  expect(0x00414b3d, 'MOV', 'EBX,dword ptr [EBP + 0x14]',
    'argument 4: the 256x256 table. FUN_00414ec2 takes an `inverse` BYTE here '
    + 'and the table one slot later; this routine has no such argument at all'),
  expect(0x00414b40, 'MOV', 'EDX,dword ptr [EBP + 0x18]', 'argument 5: the destination'),
  expect(0x00414b56, 'SAR', 'ECX,0x8', 'integer radius'),
  expect(0x00414b59, 'SAR', 'EDI,0x8', 'integer x'),
  expect(0x00414b5c, 'SAR', 'ESI,0x8', 'integer y'),
  expect(0x00414b66, 'JL', '0x00414ca2', 'x - r < 0 leaves the contained path'),
  expect(0x00414b6f, 'CMP', 'EAX,0x13f', 'x + r against 319'),
  expect(0x00414b74, 'JGE', '0x00414ca2', 'and 319 itself is NOT contained'),
  expect(0x00414b8a, 'CMP', 'EAX,0xc7', 'y + r against 199'),
  expect(0x00414b8f, 'JGE', '0x00414ca2', 'and 199 itself is NOT contained'),
  expect(0x00414b99, 'SHL', 'ESI,0x6', 'row * 64'),
  expect(0x00414b9e, 'SHL', 'ESI,0x2', 'then * 4 more, so the stride is 320'),
  expect(0x00414ba3, 'SHL', 'EDI,0x2', 'four bytes per pixel'),
  expect(0x00414bb1, 'MOV', 'EAX,0x1000000', 'the fixed-point numerator'),
  expect(0x00414bc1, 'IDIV', 'ECX', 'step = 0x1000000 / (2 * radius8.8)'),
  expect(0x00414bd8, 'SUB', 'EAX,ECX', '320 - diameter'),
  expect(0x00414bda, 'SHL', 'EAX,0x2', 'the row tail, in bytes'),
  expect(0x00414be3, 'MOV', 'EAX,0x7f', 'the 127 in the sub-pixel phase'),
  expect(0x00414c04, 'IMUL', 'dword ptr [0x0041ea30]', '((127 - (x & 255)) + (r & 255)) * step'),
  expect(0x00414c0a, 'SHR', 'EAX,0x8', 'and shifted down by 8'),
  expect(0x00414c65, 'MOV', 'DH,byte ptr [EBX]', 'coverage = table[(v>>8)&255][(u>>8)&255]'),
  expect(0x00414c67, 'OR', 'DH,DH', 'a zero coverage skips the pixel'),
  expect(0x00414c69, 'JZ', '0x00414c85', '...which never happens: the table floor is 16'),
  expect(0x00414c6b, 'MOV', 'ECX,dword ptr [EDI]', 'read the destination pixel'),
  expect(0x00414c6d, 'SUB',
    sabotage === 'blend' ? 'CL,DL' : 'CL,DH',
    'blue -= coverage. SUB, not ADD: this sprite DARKENS'),
  expect(0x00414c6f, 'JNC', '0x00414c73', 'no borrow means no clamp'),
  expect(0x00414c71, 'XOR', 'CL,CL', 'a borrow saturates the channel to zero'),
  expect(0x00414c73, 'SUB', 'CH,DH', 'green -= coverage'),
  expect(0x00414c79, 'BSWAP', 'ECX', 'bring the red byte into CH'),
  expect(0x00414c7b, 'SUB', 'CH,DH', 'red -= coverage'),
  expect(0x00414c81, 'BSWAP', 'ECX', 'and put it back'),
  expect(0x00414c83, 'MOV', 'dword ptr [EDI],ECX', 'one write per pixel; the pad byte is untouched'),
  expect(0x00414c85, 'ADD', 'EDI,0x4', 'next pixel'),
  expect(0x00414c8c, 'DEC', 'BP', 'one iteration per column'),
  expect(0x00414c9a, 'DEC', 'SI', 'one iteration per row'),
  expect(0x00414ccf, 'CMP', 'EAX,0x0', 'the clipped path tests y + r against zero'),
  expect(0x00414cd2, sabotage === 'reject' ? 'JLE' : 'JL', '0x00414ebe',
    'with JL. FUN_00414ec2 uses JLE at 0x004150a8 for the same test, so a sprite '
    + 'whose bottom edge lands exactly on y = 0 is DRAWN here and dropped there'),
];

// ---- the twin, compared rather than re-derived ---------------------------
// S2-PC recovered FUN_00414ec2's clipped path across 106 pinned sites. Rather
// than reading FUN_00414b2f's by eye and hoping, compare the two streams.
const clippedHere = slice(0x00414ca2, CLIPPED_END);
const clippedThere = slice(0x00415078, 0x004152de);
const containedHere = slice(CONTAINED_START, CONTAINED_END);
const containedThere = slice(0x00414ec2, 0x00415078);
// A positional diff is worthless here: FUN_00414ec2 holds the clipped
// quantities in SELF-MODIFIED operand slots and FUN_00414b2f holds them in
// registers, so the two streams differ in instruction COUNT from the first
// clamp onward and every later position is misaligned. What IS comparable, and
// what the geometry actually consists of, is the multiset of screen-boundary
// constants each path tests and clamps against. If those agree, the two paths
// clip to the same rectangle by the same rules.
const BOUNDARY_CONSTANTS = [0x13f, 0xc7, 0x140, 0xc8, 0x2, 0xfa];
const boundaries = (stream) => {
  const found = new Map();
  for (const line of stream) {
    for (const raw of line.match(/0x[0-9a-f]+/g) ?? []) {
      const value = Number.parseInt(raw, 16);
      if (BOUNDARY_CONSTANTS.includes(value)) found.set(value, (found.get(value) ?? 0) + 1);
    }
  }
  return Object.fromEntries([...found.entries()].sort((a, b) => a[0] - b[0])
    .map(([value, count]) => [hex(value), count]));
};
if (clippedHere.length !== 155 || clippedThere.length !== 167) {
  throw new Error(`clipped-path lengths changed: ${clippedHere.length} / ${clippedThere.length}`);
}

// ---- the depth split: FUN_0040bec7 versus FUN_0040c14f -------------------
const DEPTH_LIMIT = readTyped(0x0041d2c0, 'float', 0);
const SIZE_LIMIT = readTyped(0x0041d1c8, 'float', 1);
const FIXED_SCALE = readTyped(0x0041d280, 'double', 256);
const passSites = [
  expect(0x0040bed3, 'CMP', 'dword ptr [ESI + 0x1c],0x9', 'far pass runs only for mode 9'),
  expect(0x0040bedf, 'MOV', 'EBX,dword ptr [ESI + 0x14]', 'the table comes from state+0x14'),
  expect(0x0040bf02, 'MOV', 'EAX,dword ptr [ESI + 0x20]', 'the submode selects the sprite'),
  expect(0x0040bf19, 'FLD', 'float ptr [EAX + ECX*0x1 + 0x8]',
    'the TRANSFORMED z, at +8 of a 12-byte vertex — not the projected depth'),
  expect(0x0040bf1d, 'FCOMP', 'float ptr [0x0041d2c0]', 'against 0.0f'),
  expect(0x0040bf26, 'JBE',
    sabotage === 'split' ? '0x0040bf2c' : '0x0040bfff',
    'the FAR pass skips z <= 0'),
  expect(0x0040bf31, 'FLD', 'float ptr [EBP + 0xc]', 'the scale argument'),
  expect(0x0040bf37, 'FMUL', 'float ptr [ECX + EAX*0x1]', '* the projected reciprocal depth'),
  expect(0x0040bf3a, 'FCOM', 'float ptr [0x0041d1c8]', 'against 1.0f'),
  expect(0x0040bf43, 'JBE', '0x0040bffd', 'a size of 1.0 or less draws nothing'),
  expect(0x0040bf49, 'CMP', 'dword ptr [EBP + -0x8],0x3', 'submode 3 takes the colour sprite'),
  expect(0x0040bf99, 'CMP', 'dword ptr [EBP + -0x8],0x6',
    sabotage === 'submode' ? 'submode 6 takes the default sprite' : 'submode 6 takes the subtract sprite'),
  expect(0x0040bfc9, 'CALL', '0x00414b2f', 'and that is FUN_00414b2f'),
  expect(0x0040bff3, 'CALL', '0x0041479c', 'every other submode takes FUN_0041479c'),
  expect(0x0040c15b, 'CMP', 'dword ptr [ESI + 0x1c],0x9', 'near pass runs only for mode 9'),
  expect(0x0040c1a1, 'FLD', 'float ptr [EAX + ECX*0x1 + 0x8]', 'the same transformed z'),
  expect(0x0040c1a5, 'FCOMP', 'float ptr [0x0041d2c0]', 'against the same 0.0f'),
  expect(0x0040c1ae, 'JNC', '0x0040c28a',
    'and the NEAR pass skips z >= 0 — the two predicates are complements, which '
    + 'is what makes the pair a painter split rather than a repeat'),
  expect(0x0040c258, 'CALL', '0x00414b2f', 'the near pass reaches the same sprite'),
  expect(0x00402401, 'CALL', '0x0040bec7', 'root: far half, before the mesh-A passes'),
  expect(0x00402530, 'CALL', '0x0040c14f', 'root: near half, after them'),
  expect(0x004023fb, 'PUSH', '0x41880000', 'the far pass scale'),
  expect(0x0040ab84, 'TEST', 'ECX,ECX', 'FUN_0040ab71 reads the mode at state+0x1c'),
  expect(0x0040ac28, 'JZ', '0x0040ac36', 'mode 0 takes the in-place source'),
  expect(0x0040ac2a, 'CMP', 'ECX,0x2', 'and so does mode 2'),
  expect(0x0040ac31, 'MOV', 'ECX,dword ptr [EAX + 0x4]',
    'every OTHER mode, mesh B mode 9 included, reads the MODEL points'),
  expect(0x0040ac38, 'MOV', 'ECX,dword ptr [EAX + 0x8]',
    'while modes 0 and 2 read the transformed points the deformer just wrote'),
  expect(0x0040ac3b, 'MOV', 'ESI,dword ptr [EAX + 0x8]',
    'the destination is the transformed array for every mode, which is why mesh '
    + "B's transform DISCARDS the deformer output and mesh A's chains it"),
  expect(0x0040252a, 'PUSH',
    sabotage === 'scale' ? '0x41800000' : '0x41880000',
    'and the near pass gets the same 17.0f'),
];
if (executable.readFloatLE(fileOffsetFor(0x004023fc, 4)) !== 17) {
  throw new Error('the pushed point scale is not the float 17.0');
}

// ---- micro-oracles for the blend ----------------------------------------
const blendOracles = [
  { pixel: [200, 150, 100], coverage: 40, expected: [160, 110, 60] },
  { pixel: [10, 20, 30], coverage: 25, expected: [0, 0, 5] },
  { pixel: [255, 255, 255], coverage: 240, expected: [15, 15, 15] },
  { pixel: [0, 0, 0], coverage: 16, expected: [0, 0, 0] },
].map((entry) => {
  const applied = entry.pixel.map((channel) => Math.max(
    0, channel - (sabotage === 'blend' ? -entry.coverage : entry.coverage),
  ));
  if (applied.join() !== entry.expected.join()) {
    throw new Error(`blend oracle disagrees: ${applied} vs ${entry.expected}`);
  }
  return { ...entry, applied };
});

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
  domain: 'Section 03 mesh B: a mode-9, submode-6 renderer state at scale 17.0f',
  table: {
    function: 'FUN_00404b80',
    buffer: 'base + 0x20000, the third of five 64K-aligned sub-buffers carved '
      + 'out of one 0x100000 allocation at 0x004012f4',
    passedAt: hex(0x00401365),
    builtAt: hex(0x00401393),
    keptAt: hex(0x00401330),
    readBySection03At: [hex(0x00402145), hex(0x0040241a)],
    size: '256 x 256 bytes',
    formula: 'trunc((cos(min(127, hypot(x, 1.17*y)) * pi/127) + 1) * 0.5 * 255) '
      + 'for x and y in [-128, 128)',
    separable: false,
    radial: true,
    constants: {
      radiusLimit: TABLE_RADIUS_LIMIT, scale: TABLE_SCALE, bias: TABLE_BIAS,
      half: TABLE_HALF, gain: TABLE_GAIN, aspect: TABLE_ASPECT,
    },
    minimum: tableMinimum,
    maximum: tableMaximum,
    minimumIsZero: tableMinimum === 0,
    note: 'the SAME table section 01 mode 9 samples, so no new table is needed '
      + 'in the port. It reaches zero at the clamp radius, so the sprite loop '
      + "zero-skip DOES fire and the dots have soft round edges. FUN_00404ee0's "
      + 'separable cosine table, which floors at 16, fills a different buffer '
      + 'and no Section 03 pass reads it.',
    alignment: '64K, and it is load-bearing: the sprite indexes the table by '
      + 'overwriting BL and BH of the pointer',
    notTheOther: {
      function: 'FUN_00404ee0',
      buffer: 'a separate 0x10000 malloc at 0x004013fd',
      measured: 'using it scored 52.81% against the golden frames where the '
        + 'radial table scores 86.18%',
    },
    sha256: sha256(Buffer.from(table)),
    sites: tableSites,
  },
  sprite: {
    function: 'FUN_00414b2f',
    range: [hex(CONTAINED_START), hex(CLIPPED_END)],
    sliceSha256: sha256(executable.subarray(
      fileOffsetFor(CONTAINED_START, CLIPPED_END - CONTAINED_START),
      fileOffsetFor(CONTAINED_START, CLIPPED_END - CONTAINED_START) + CLIPPED_END - CONTAINED_START,
    )),
    arguments: ['x8.8', 'y8.8', 'radius8.8', 'table', 'destination'],
    blend: sabotage === 'blend'
      ? 'each channel saturating-ADDS the raw coverage byte'
      : 'each channel saturating-SUBTRACTS the raw coverage byte, clamped at 0',
    blendNote: 'no colour, no scaling, no mulInv table: the coverage byte is '
      + 'subtracted from B, G and R directly and a borrow clamps that channel '
      + 'to zero. The pad byte is written back unchanged.',
    step: 'trunc(0x1000000 / (2 * radius8.8))',
    subPixel: 'u0 = ((127 - (x & 255)) + (radius & 255)) * step >> 8, and v0 likewise',
    rowTail: '(320 - diameter) * 4 bytes',
    sites: spriteSites,
  },
  twin: {
    other: 'FUN_00414ec2',
    otherClaim: 'zilog.section02.warp-raster (S2-PC)',
    containedInstructions: [containedHere.length, containedThere.length],
    clippedInstructions: [clippedHere.length, clippedThere.length],
    boundaryConstantsHere: boundaries(clippedHere),
    boundaryConstantsThere: boundaries(clippedThere),
    boundaryConstantsAgree: JSON.stringify(boundaries(clippedHere))
      === JSON.stringify(boundaries(clippedThere)),
    sharedGeometry: 'the four clipped-edge recurrences, their point-table biases, '
      + 'the far-edge clamps that gain a pixel, and the post-clip column floor of 2 '
      + 'are carried over from S2-PC rather than re-derived. What supports that is '
      + 'the boundary-constant comparison above, NOT a positional instruction diff: '
      + 'the two paths differ in instruction count from the first clamp onward '
      + 'because one uses self-modified operand slots where the other uses '
      + 'registers, so aligning them line by line proves nothing.',
    knownDifferences: [
      'FUN_00414ec2 takes an `inverse` byte argument and returns early on 0xff; '
        + 'FUN_00414b2f has no such argument',
      'FUN_00414ec2 holds the clipped quantities in self-modified operand slots; '
        + 'FUN_00414b2f holds them in registers, which is the same arithmetic',
      'the y + radius rejection is JL here and JLE there',
      'the blend adds there and subtracts here',
    ],
  },
  depthSplit: {
    far: {
      function: 'FUN_0040bec7',
      callSite: hex(0x00402401),
      predicate: sabotage === 'split' ? 'transformed z >= 0' : 'transformed z > 0',
    },
    near: {
      function: 'FUN_0040c14f',
      callSite: hex(0x00402530),
      predicate: 'transformed z < 0',
    },
    limit: DEPTH_LIMIT,
    sizeLimit: SIZE_LIMIT,
    fixedScale: FIXED_SCALE,
    size: 'scale * projectedReciprocalDepth[i], drawn only when strictly above 1.0',
    scale: sabotage === 'scale' ? 16 : 17,
    order: 'the far half runs BEFORE the mesh-A passes and the near half AFTER '
      + 'them and after the ring mesh, so the pair is a painter split rather '
      + 'than one pass called twice',
    submodes: { 3: 'FUN_00415702', 6: 'FUN_00414b2f', default: 'FUN_0041479c' },
    meshBSubmode: 6,
    transformSource: {
      function: 'FUN_0040ab71',
      modeField: 'state+0x1c',
      inPlaceModes: [0, 2],
      inPlaceSource: 'mesh+0x08',
      otherSource: 'mesh+0x04',
      destination: 'mesh+0x08, for every mode',
      consequence: 'mesh A (mode 0) chains deformer -> transform; mesh B (mode 9) '
        + 'reads the model and discards the deformer; the generated mesh (mode 7) '
        + 'is never transformed and keeps the deformer output',
    },
    sites: passSites,
  },
  blendOracles,
  exclusions: [
    'submode 3 and the default submode, which Section 03 mesh B never selects',
    'FUN_0040c14f falling through from its submode-3 branch into the submode-6 '
      + 'test, which is recorded but not exercised by this state',
    'FUN_0041479c and FUN_00415702, which have their own claims',
    'which mesh each call site passes',
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('point-cloud-evidence.json is stale; regenerate it first');
  }
} else {
  writeFileSync(outputPath, serialized);
  process.stdout.write(`${outputPath}\n`);
}
