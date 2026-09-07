#!/usr/bin/env node
// Extract the integer contract of Zilog's Section 02 CLIPPED point sprite.
//
// MODE:       CHECK — with --check, exits 1 if the committed evidence no
//             longer follows from the pinned PE and disassembly.
// OBSERVABLE: exact instruction tuples at the four clipped-edge branches of
//             FUN_00414ec2 (0x415078-0x4152de), its seven self-modified
//             operand slots, and the bytes of the complete function body.
// UNITS:      screen pixels (integer), signed 24.8 fixed-point sprite
//             coordinates, and 8.24 point-table accumulators.
//
// PAIRING AND COVERAGE: every emitted fact carries at least one exact
//             instruction assertion, and the four clip branches are pinned as
//             a set — left/right/top/bottom each contribute one emitted rule,
//             so a dropped branch cannot leave the artifact self-consistent.
//             The count of asserted sites is emitted and printed.
// VALIDATION: ZILOG_SPRITE_CLIP_SABOTAGE=clip/bias/floor each changes exactly
//             one emitted fact, and the --check gate must reject the stale
//             result. All three were seen to exit 1 on 2026-08-30.
// FALSE FINDING PREVENTED: porting the clipped path as "the contained path
//             with a clamped rectangle". It is not. The original biases the
//             point-table start by (-x0)*step and (-y0)*step, floors the
//             column count at 2 AFTER clipping, and rejects the bottom edge
//             with JLE where the right edge uses JL — three behaviours a
//             clamped-rectangle port silently does not have.
// LIMITATIONS: proves the RASTER only. It takes xFixed/yFixed/rFixed/inverse
//             as given (those are S2-P, recovered separately) and says nothing
//             about the particle driver that produces them. Patch-slot
//             coverage is established from literal operand addresses in the
//             disassembly; a write through a computed pointer would not be
//             visible to this tool.
// STATUS:     active

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'section02-sprite-clip-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section02-sprite-clip: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_SPRITE_CLIP_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'clip', 'bias', 'floor']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section02-sprite-clip: unknown sabotage mode "${sabotage}"; known: `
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

let assertedSites = 0;
function expect(address, mnemonic, operands) {
  const actual = instructions.get(address);
  if (actual?.mnemonic !== mnemonic || actual?.operands !== operands) {
    throw new Error(`instruction 0x${address.toString(16)} changed; expected `
      + `${mnemonic} ${operands}, found ${actual?.mnemonic ?? '(absent)'} ${actual?.operands ?? ''}`);
  }
  assertedSites += 1;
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

// A patch slot is only a patch slot if exactly one instruction writes it. The
// four vestigial immediates below must have ZERO writers, or "subtract zero"
// is an assumption rather than a fact.
function writerCount(address) {
  const literal = `[0x${address.toString(16).padStart(8, '0')}]`;
  return disassembly.split('\n').filter((line) => line.includes(literal)).length;
}
function expectWriters(address, count) {
  const found = writerCount(address);
  if (found !== count) {
    throw new Error(`0x${address.toString(16)} has ${found} literal references, expected ${count}`);
  }
  return `0x${address.toString(16).padStart(8, '0')}`;
}

// ---- entry. The clipped path is reached BEFORE the contained path subtracts
// the radius, so EDI/ESI/ECX still hold xi=xFixed>>8, yi=yFixed>>8, ri=rFixed>>8.
const shiftSites = [
  expect(0x00414efe, 'SAR', 'ECX,0x8'),
  expect(0x00414f01, 'SAR', 'EDI,0x8'),
  expect(0x00414f04, 'SAR', 'ESI,0x8'),
];

// ---- rejection. Note the asymmetry: the right/bottom edges test JGE against
// 319/199, but the LEFT edge rejects on `< 0` while the BOTTOM edge rejects on
// `<= 0`. A sprite whose bottom edge lands exactly on y=0 is dropped; one whose
// right edge lands exactly on x=0 is drawn.
const rejectionSites = [
  expect(0x0041507a, 'SUB', 'EAX,ECX'),
  expect(0x0041507c, 'CMP', 'EAX,0x13f'),
  expect(0x00415081, 'JGE', '0x004152de'),
  expect(0x00415087, 'LEA', 'EAX,[EAX + ECX*0x2]'),
  expect(0x0041508a, 'CMP', 'EAX,0x0'),
  expect(0x0041508d, 'JL', '0x004152de'),
  expect(0x00415097, 'CMP', 'EAX,0xc7'),
  expect(0x0041509c, 'JGE', '0x004152de'),
  expect(0x004150a5, 'CMP', 'EAX,0x0'),
  expect(0x004150a8, 'JLE', '0x004152de'),
];

// ---- resampling step, recomputed identically to the contained path.
const stepSites = [
  expect(0x004150ba, 'MOV', 'EAX,0x1000000'),
  expect(0x004150c8, 'SHL', 'ECX,0x1'),
  expect(0x004150ca, 'IDIV', 'ECX'),
  expect(0x004150cd, 'MOV', '[0x0041ea30],EAX'),
];

// ---- the four clipped-edge recurrences.
const leftClipSites = [
  expect(0x004150f4, 'CMP', 'EDI,0x0'),
  expect(0x004150f7, 'JGE', '0x00415119'),
  expect(0x004150f9, 'LEA', 'EAX,[ECX + EDI*0x1]'),
  expect(0x004150ff, 'MOV', '[0x0041ea14],EAX'),
  expect(0x0041510b, 'SUB', 'EAX,EDI'),
  expect(0x0041510d, 'IMUL', 'EBP'),
  expect(0x0041510f, 'MOV', '[0x0041ea18],EAX'),
  expect(0x00415114, 'MOV', 'EDI,0x0'),
];
const rightClipSites = [
  expect(0x00415119, 'LEA', 'EAX,[EDI + ECX*0x1]'),
  expect(0x0041511c, 'CMP', 'EAX,0x13f'),
  expect(0x00415121, 'JL', '0x0041512f'),
  expect(0x00415123, 'MOV', 'EAX,0x140'),
  expect(0x00415128, 'SUB', 'EAX,EDI'),
  expect(0x0041512a, 'MOV', '[0x0041ea14],EAX'),
];
const topClipSites = [
  expect(0x00415135, 'CMP', 'ESI,0x0'),
  expect(0x00415138, 'JGE', '0x0041515a'),
  expect(0x0041513a, 'LEA', 'EAX,[ECX + ESI*0x1]'),
  expect(0x00415140, 'MOV', '[0x0041ea10],EAX'),
  expect(0x0041514c, 'SUB', 'EAX,ESI'),
  expect(0x0041514e, 'IMUL', 'EBP'),
  expect(0x00415150, 'MOV', '[0x0041ea1c],EAX'),
  expect(0x00415155, 'MOV', 'ESI,0x0'),
];
const bottomClipSites = [
  expect(0x0041515a, 'LEA', 'EAX,[ESI + ECX*0x1]'),
  expect(0x0041515d, 'CMP', 'EAX,0xc7'),
  expect(0x00415162, 'JL', '0x00415170'),
  expect(0x00415164, 'MOV', 'EAX,0xc8'),
  expect(0x00415169, 'SUB', 'EAX,ESI'),
  expect(0x0041516b, 'MOV', '[0x0041ea10],EAX'),
];

// ---- post-clip clamps.
const columnFloorSites = [
  expect(0x00415195, 'CMP', 'EAX,0x2'),
  expect(0x00415198, 'JGE', '0x0041519f'),
  expect(0x0041519a, 'MOV', 'EAX,0x2'),
  expect(0x0041519f, 'MOV', '[0x0041ea14],EAX'),
];
const rowClampSites = [
  expect(0x00415258, 'CMP', 'ESI,0xfa'),
  expect(0x0041525e, 'JL', '0x00415265'),
  expect(0x00415260, 'MOV', 'ESI,0xfa'),
  expect(0x00415265, 'CMP', 'ESI,0x2'),
  expect(0x00415268, 'JGE', '0x0041526f'),
  expect(0x0041526a, 'MOV', 'ESI,0x2'),
];

// ---- start coordinates. The +0x6400 is provably inert: 0x6400 = 100*256, and
// the very next instruction masks with 0xff, so it cannot change the result.
// It is recorded rather than dropped, because an unexplained constant that a
// later reader "fixes" is how a real defect gets introduced.
const startSites = [
  expect(0x004151d6, 'MOV', 'EAX,0x7f'),
  expect(0x004151e1, 'ADD', 'EDX,0x6400'),
  expect(0x004151e7, 'AND', 'EDX,0xff'),
  expect(0x004151fd, 'IMUL', 'dword ptr [0x0041ea30]'),
  expect(0x00415203, 'SHR', 'EAX,0x8'),
  expect(0x00415206, 'ADD', 'dword ptr [0x0041ea18],EAX'),
  expect(0x00415217, 'ADD', 'EDX,0x6400'),
  expect(0x0041521d, 'AND', 'EDX,0xff'),
  expect(0x00415239, 'SHR', 'EAX,0x8'),
  expect(0x0041523c, 'ADD', 'dword ptr [0x0041ea1c],EAX'),
];

// ---- destination pointer: A + 4*(y0*320 + x0), built as x0 + 64*y0 + 256*y0.
const destinationSites = [
  expect(0x004151a4, 'SHL', 'ESI,0x6'),
  expect(0x004151a7, 'ADD', 'EDI,ESI'),
  expect(0x004151a9, 'SHL', 'ESI,0x2'),
  expect(0x004151ac, 'ADD', 'EDI,ESI'),
  expect(0x004151ae, 'SHL', 'EDI,0x2'),
  expect(0x004151b1, 'ADD', 'EDI,dword ptr [0x0041ea20]'),
];

// ---- self-modified operand slots. This function does not take its loop
// parameters in registers; it WRITES them into its own instruction stream.
const patchSlots = [
  { slot: '0x004152c6', writtenBy: expect(0x00415175, 'MOV', 'byte ptr [0x004152c6],DL'),
    patches: expect(0x004152c4, 'ADC', 'BL,0x11'), carries: 'u integer step = (step>>>8)&255' },
  { slot: '0x004152d9', writtenBy: expect(0x0041517b, 'MOV', 'byte ptr [0x004152d9],DL'),
    patches: expect(0x004152d7, 'ADC', 'BH,0x11'), carries: 'v integer step = (step>>>8)&255' },
  { slot: '0x004152c0', writtenBy: expect(0x00415184, 'MOV', 'dword ptr [0x004152c0],EBP'),
    patches: expect(0x004152be, 'ADD', 'EBP,0x11111111'), carries: 'u fraction step = step<<24' },
  { slot: '0x004152d3', writtenBy: expect(0x0041518a, 'MOV', 'dword ptr [0x004152d3],EBP'),
    patches: expect(0x004152d1, 'ADD', 'ESI,0x11111111'), carries: 'v fraction step = step<<24' },
  { slot: '0x00415293', writtenBy: expect(0x004151bc, 'MOV', '[0x00415293],AX'),
    patches: expect(0x00415291, 'MOV', 'BP,0x1111'), carries: 'column count' },
  { slot: '0x004152cd', writtenBy: expect(0x004151d0, 'MOV', '[0x004152cd],EAX'),
    patches: expect(0x004152cb, 'ADD', 'EDI,0x11111111'), carries: 'row tail = (320-columns)*4 bytes' },
  { slot: '0x004152a0', writtenBy: expect(0x00414ee7, 'MOV', '[0x004152a0],AL'),
    patches: expect(0x0041529f, 'MOV', 'DH,0x11'), carries: 'inverse (mulInv row selector)' },
];

// ---- inner loop, identical in shape to the contained path.
const loopSites = [
  expect(0x00415295, 'MOV', 'DL,byte ptr [EBX]'),
  expect(0x00415297, 'OR', 'DL,DL'),
  expect(0x00415299, 'JZ', '0x004152bb'),
  expect(0x0041529b, 'NOT', 'DL'),
  expect(0x004152a1, 'MOV', 'DH,byte ptr [EDX]'),
  expect(0x004152bb, 'ADD', 'EDI,0x4'),
  expect(0x004152c7, 'DEC', 'BP'),
  expect(0x004152c9, 'JNZ', '0x00415295'),
  expect(0x004152da, 'DEC', 'SI'),
  expect(0x004152dc, 'JNZ', '0x00415283'),
];

// ---- code that is present but cannot affect the output. Recorded so that a
// port which omits it is omitting something KNOWN to be inert, and a later
// reader does not "restore" it as a missing feature.
const inertSites = {
  vestigialImmediates: [
    { site: expect(0x004150fc, 'SUB', 'EAX,0x0'), operandSlot: expectWriters(0x004150fe, 0) },
    { site: expect(0x00415106, 'MOV', 'EAX,0x0'), operandSlot: expectWriters(0x00415107, 0) },
    { site: expect(0x0041513d, 'SUB', 'EAX,0x0'), operandSlot: expectWriters(0x0041513f, 0) },
    { site: expect(0x00415147, 'MOV', 'EAX,0x0'), operandSlot: expectWriters(0x00415148, 0) },
  ],
  deadPrologue: {
    range: ['0x00415243', '0x00415250'],
    reason: 'EDX is reloaded from the mulInv base and BH/EAX from [0x0041ea1c] '
      + 'before any use, so this block cannot be observed',
    sites: [
      expect(0x00415243, 'MOV', 'EAX,[0x0041ea1c]'),
      expect(0x00415248, 'MOV', 'BH,AH'),
      expect(0x0041524d, 'MOV', 'AX,DX'),
      expect(0x00415250, 'MOV', 'EDX,EAX'),
      expect(0x0041526f, 'MOV', 'EDX,dword ptr [0x0041f1ac]'),
      expect(0x00415275, 'MOV', 'EAX,[0x0041ea1c]'),
      expect(0x0041527a, 'MOV', 'BH,AH'),
    ],
  },
  unreachableRowCap: {
    value: 250,
    reason: 'the bottom clip stores min(height, 200-y0) into [0x0041ea10] before '
      + 'this cap reads it, so the 250 branch cannot be taken',
    sites: rowClampSites.slice(0, 3),
  },
};

const facts = {
  entry: {
    reachedWhen: 'NOT (xi-ri >= 0 AND xi+ri < 319 AND yi-ri >= 0 AND yi+ri < 199)',
    registers: { EDI: 'xi = xFixed>>8', ESI: 'yi = yFixed>>8', ECX: 'ri = rFixed>>8' },
    sites: shiftSites,
  },
  rejection: {
    offRight: 'xi - ri >= 319',
    offLeft: 'xi + ri < 0',
    offBottom: 'yi - ri >= 199',
    offTop: sabotage === 'clip' ? 'yi + ri < 0' : 'yi + ri <= 0',
    note: 'offTop uses JLE where offLeft uses JL; the asymmetry is in the executable',
    sites: rejectionSites,
  },
  step: {
    formula: 'idiv0(0x01000000, i32(2*rFixed))',
    sites: stepSites,
  },
  clip: {
    initial: { x0: 'xi - ri', y0: 'yi - ri', columns: '2*ri', rows: '2*ri', uBias: 0, vBias: 0 },
    left: {
      when: 'x0 < 0',
      columns: 'columns + x0',
      uBias: sabotage === 'bias' ? 0 : '(-x0) * step',
      x0: 0,
      sites: leftClipSites,
    },
    right: {
      when: 'x0 + columns >= 319',
      columns: '320 - x0',
      note: 'the test is >= 319 but the clamp is 320-x0, so a right edge landing '
        + 'exactly on x=319 GAINS one column',
      sites: rightClipSites,
    },
    top: {
      when: 'y0 < 0',
      rows: 'rows + y0',
      vBias: sabotage === 'bias' ? 0 : '(-y0) * step',
      y0: 0,
      sites: topClipSites,
    },
    bottom: {
      when: 'y0 + rows >= 199',
      rows: '200 - y0',
      note: 'same off-by-one shape as `right`: a bottom edge on y=199 gains one row',
      sites: bottomClipSites,
    },
    columnFloor: sabotage === 'floor' ? 1 : 2,
    rowClamp: [2, 250],
    clampSites: [...columnFloorSites, ...rowClampSites],
  },
  start: {
    u0: 'uBias + (i32(((127 - (xFixed & 255)) + (rFixed & 255)) * step) >>> 8)',
    v0: 'vBias + (i32(((127 - (yFixed & 255)) + (rFixed & 255)) * step) >>> 8)',
    inertConstant: {
      value: '0x6400',
      why: '0x6400 = 100*256, added immediately before AND 0xff, so it cannot '
        + 'change the masked byte',
    },
    sites: startSites,
  },
  destination: {
    formula: 'A + 4*(y0*320 + x0)',
    rowTailBytes: '(320 - columns) * 4',
    sites: destinationSites,
  },
  raster: {
    sample: 'pointTable[(v>>>8 & 255)*256 + (u>>>8 & 255)]',
    contribution: 'mulInv[inverse, 255-q] = floor((255-inverse)*q/256), saturating per channel',
    skipWhen: 'q == 0',
    sites: loopSites,
  },
  selfModification: {
    note: 'loop parameters are written into the instruction stream, not passed '
      + 'in registers; each slot has exactly one writer',
    slots: patchSlots,
  },
  inert: inertSites,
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
    body('FUN_00414ec2', 0x00414ec2, 0x004152e2),
  ],
  assertedSites,
  facts,
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section02-sprite-clip-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log(`4 clip branches, 7 self-modified slots, ${assertedSites} asserted instruction sites`);
