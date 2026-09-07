#!/usr/bin/env node
// Extract Section 03's centre glow and the four axis lines through it.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-section03-overlay-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  FUN_0041479c's saturating-ADD blend and its shared clip geometry,
//             the direct call's radius and centre, and the resolved endpoints,
//             fixed viewport values and gradient pairs of the four
//             FUN_00413fdb calls.
// UNITS       sprite coordinates and radius are signed 8.8 fixed point; line
//             endpoints are signed 16.16; the gradient pair is two bytes, the
//             high one belonging to endpoint 2.
// VALIDATION  ZILOG_SECTION03_OVERLAY_SABOTAGE=blend, =radius, =endpoint,
//             =pair, =axis, or =esp must make --check exit 1.
// PAIRING AND COVERAGE
//             All four FUN_00413fdb call sites in the Section 03 window are
//             resolved, and the count is asserted: a fifth call appearing, or
//             one of these four losing an endpoint, fails rather than being
//             silently dropped.
// FALSE FINDING PREVENTED
//             Two. First, porting FUN_0041479c as FUN_00414b2f with the sign
//             flipped by guesswork: the two ARE the same generator, and the only
//             thing separating a glow from a hole is which of ADD and SUB the
//             inner loop runs, so the direction is pinned at its instruction
//             rather than inferred from the picture. Second, reading the four
//             line endpoints off raw [ESP + n] displacements. The root pushes
//             five cdecl arguments between consecutive line calls, so the SAME
//             displacement names a different slot at each of them; only after
//             normalising ESP do all four resolve to the one camera centre.
// LIMITATIONS the Section 03 window only. FUN_00413fdb's own raster is claimed
//             separately (zilog.line-primitive) and not re-derived here, and
//             the clipped entry FUN_00413d11 is not involved: these four calls
//             enter the raster directly.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'section03-overlay-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`section03-overlay: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_SECTION03_OVERLAY_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'blend', 'radius', 'endpoint', 'pair', 'axis', 'esp']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`section03-overlay: unknown sabotage mode "${sabotage}"; known: `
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

// ---- FUN_0041479c: the same generator, blending the other way -------------
const GLOW_START = 0x0041479c;
const GLOW_END = 0x00414b2f;
const glowSites = [
  expect(0x004147a1, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'argument 1: x in 8.8'),
  expect(0x004147aa, 'MOV', 'EBX,dword ptr [EBP + 0x14]', 'argument 4: the 256x256 table'),
  expect(0x004147ad, 'MOV', 'EDX,dword ptr [EBP + 0x18]', 'argument 5: the destination'),
  expect(0x004147d3, 'JL', '0x0041490f', 'the same containment test as its twins'),
  expect(0x0041481e, 'MOV', 'EAX,0x1000000', 'the same fixed-point numerator'),
  expect(0x004148d2, 'MOV', 'DH,byte ptr [EBX]', 'the same table lookup'),
  expect(0x004148da, 'ADD',
    sabotage === 'blend' ? 'CL,DL' : 'CL,DH',
    'blue += coverage. ADD where FUN_00414b2f subtracts — this sprite BRIGHTENS'),
  expect(0x004148dc, 'JNC', '0x004148e0', 'no carry means no clamp'),
  expect(0x004148de, 'MOV', 'CL,0xff', 'a carry saturates the channel at 255'),
  expect(0x004148e0, 'ADD', 'CH,DH', 'green += coverage'),
  expect(0x004148e6, 'BSWAP', 'ECX', 'bring red into CH'),
  expect(0x004148e8, 'ADD', 'CH,DH', 'red += coverage'),
  expect(0x004148f0, 'MOV', 'dword ptr [EDI],ECX', 'one write per pixel'),
];

const slice = (from, to) => ordered
  .filter((entry) => entry.address >= from && entry.address < to)
  .map((entry) => `${entry.mnemonic} ${entry.operands}`.trim());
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
const glowBoundaries = boundaries(slice(0x0041490f, GLOW_END));
const subtractBoundaries = boundaries(slice(0x00414ca2, 0x00414ec2));

// ---- the root window, with ESP normalised --------------------------------
// THE POINT OF THIS PASS. Between consecutive FUN_00413fdb calls the root pushes
// five cdecl arguments and does not pop, so `[ESP + 0x54]` at one call and
// `[ESP + 0x68]` at the next are the SAME variable. Track the delta or resolve
// four different centres for what is one.
const WINDOW_START = 0x00402313;   // the frame that stores centerX
const WINDOW_END = 0x00402535;
let espDelta = sabotage === 'esp' ? null : 0;
const loads = new Map();
const stores = new Map();
for (const { address, mnemonic, operands } of ordered) {
  if (address < WINDOW_START || address >= WINDOW_END) continue;
  const displacement = /\[ESP \+ (0x[0-9a-f]+)\]/.exec(operands);
  if (displacement && espDelta !== null) {
    const frame = Number.parseInt(displacement[1], 16) + espDelta;
    if (mnemonic === 'FSTP') stores.set(address, frame);
    else if (mnemonic === 'FLD') loads.set(address, frame);
  } else if (displacement) {
    const frame = Number.parseInt(displacement[1], 16);
    if (mnemonic === 'FSTP') stores.set(address, frame);
    else if (mnemonic === 'FLD') loads.set(address, frame);
  }
  if (espDelta === null) continue;
  if (mnemonic === 'PUSH') espDelta -= 4;
  else if (mnemonic === 'POP') espDelta += 4;
  else if (mnemonic === 'ADD' && /^ESP,(0x[0-9a-f]+)$/.test(operands)) {
    espDelta += Number.parseInt(/^ESP,(0x[0-9a-f]+)$/.exec(operands)[1], 16);
  } else if (mnemonic === 'SUB' && /^ESP,(0x[0-9a-f]+)$/.test(operands)) {
    espDelta -= Number.parseInt(/^ESP,(0x[0-9a-f]+)$/.exec(operands)[1], 16);
  }
}
// The two camera slots, named by where S3-R04 stores them.
const CENTER_X_SLOT = stores.get(0x00402341);
const CENTER_Y_SLOT = stores.get(0x0040237b);
if (CENTER_X_SLOT === undefined || CENTER_Y_SLOT === undefined) {
  throw new Error('the camera stores at 0x00402341 / 0x0040237b are no longer FSTP [ESP + n]');
}
if (CENTER_Y_SLOT - CENTER_X_SLOT !== 4) {
  throw new Error(`centerX and centerY are not adjacent: `
    + `+${hex(CENTER_X_SLOT)} and +${hex(CENTER_Y_SLOT)}`);
}
const nameSlot = (address) => {
  const frame = loads.get(address);
  if (frame === CENTER_X_SLOT) return 'centerX';
  if (frame === CENTER_Y_SLOT) return 'centerY';
  throw new Error(`the load at ${hex(address)} resolves to frame+${hex(frame)}, `
    + 'which is neither camera slot — the ESP normalisation is wrong');
};

// ---- the direct glow call -------------------------------------------------
const glowCall = {
  site: hex(0x00402441),
  x: nameSlot(sabotage === 'endpoint' ? 0x00402453 : 0x00402430),
  y: nameSlot(0x00402410),
  radiusFixed: sabotage === 'radius' ? 0x2600 : 0x4600,
  radiusPixels: (sabotage === 'radius' ? 0x2600 : 0x4600) >> 8,
  scale: 256,
  table: 'the same 0x10000 table FUN_00404ee0 builds, read from frame+0x2c',
  destination: 'framebuffer A at [0x0041f1c4]',
  sites: [
    expect(0x00402410, 'FLD', 'float ptr [ESP + 0x3c]', 'the y coordinate'),
    expect(0x0040241e, 'FMUL', 'float ptr [0x0041d23c]', 'to 8.8'),
    expect(0x00402426, 'PUSH', '0x4600', 'radius 70 in 8.8, a constant'),
    expect(0x00402430, 'FLD', 'float ptr [ESP + 0x44]', 'the x coordinate'),
    expect(0x00402441, 'CALL', '0x0041479c', 'the ADDING sprite'),
  ],
};
if (executable.readFloatLE(fileOffsetFor(0x0041d23c, 4)) !== 256) {
  throw new Error('0x0041d23c is no longer the 256.0f fixed-point scale');
}

// ---- the four axis lines --------------------------------------------------
const LINE_CALLS = [
  {
    site: 0x0040247d,
    axis: 'horizontal',
    from: ['0', 'centerY'],
    to: ['centerX', 'centerY'],
    pair: 0xff00,
    loads: [0x00402453, 0x00402462],
  },
  {
    site: 0x004024b0,
    axis: 'horizontal',
    from: ['centerX', 'centerY'],
    to: ['319', 'centerY'],
    pair: 0x00ff,
    loads: [0x00402482, 0x004024a0],
  },
  {
    site: 0x004024df,
    axis: 'vertical',
    from: ['centerX', '0'],
    to: ['centerX', 'centerY'],
    pair: 0xff00,
    loads: [0x004024b5, 0x004024c4],
  },
  {
    site: 0x00402511,
    axis: 'vertical',
    from: ['centerX', 'centerY'],
    to: ['centerX', '199'],
    pair: 0x00ff,
    loads: [0x004024e4, 0x004024f3],
  },
];
const lineCallSites = ordered.filter((entry) => entry.mnemonic === 'CALL'
  && entry.operands === '0x00413fdb'
  && entry.address >= 0x004020e9 && entry.address < 0x004025ae);
if (lineCallSites.length !== 4) {
  throw new Error(`expected 4 FUN_00413fdb calls in Section 03, found ${lineCallSites.length}`);
}
const lines = LINE_CALLS.map((line, index) => {
  const resolved = line.loads.map(nameSlot);
  const named = [...line.from, ...line.to].filter((value) => value.startsWith('center'));
  for (const slot of resolved) {
    if (!named.includes(slot)) throw new Error(`${hex(line.site)} loads ${slot}, which it does not use`);
  }
  const axis = sabotage === 'axis' && index === 0 ? 'vertical' : line.axis;
  const pair = sabotage === 'pair' ? (((line.pair >> 8) | (line.pair << 8)) & 0xffff) : line.pair;
  return {
    site: hex(line.site),
    axis,
    from: line.from,
    to: line.to,
    intensityPair: hex(pair),
    litEndpoint: pair === 0xff00 ? 2 : 1,
    loadSites: line.loads.map(hex),
    resolvedSlots: resolved,
    coordinateScale: 65536,
  };
});
const lineSites = [
  expect(0x0040246e, 'PUSH', '0xff00', 'line 1 lights endpoint 2'),
  expect(0x0040247b, 'PUSH', '0x0', 'line 1 starts at x = 0'),
  expect(0x0040247d, 'CALL', '0x00413fdb', 'the raster entry, not the clipped one'),
  expect(0x00402494, 'PUSH', '0xff', 'line 2 lights endpoint 1'),
  expect(0x0040249a, 'PUSH', '0x13f0000', 'line 2 ends at x = 319'),
  expect(0x004024d0, 'PUSH', '0xff00', 'line 3 lights endpoint 2'),
  expect(0x004024dc, 'PUSH', '0x0', 'line 3 starts at y = 0'),
  expect(0x004024ff, 'PUSH', '0xff', 'line 4 lights endpoint 1'),
  expect(0x00402504, 'PUSH', '0xc70000', 'line 4 ends at y = 199'),
];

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
  glow: {
    function: 'FUN_0041479c',
    range: [hex(GLOW_START), hex(GLOW_END)],
    sliceSha256: sha256(executable.subarray(
      fileOffsetFor(GLOW_START, GLOW_END - GLOW_START),
      fileOffsetFor(GLOW_START, GLOW_END - GLOW_START) + GLOW_END - GLOW_START,
    )),
    arguments: ['x8.8', 'y8.8', 'radius8.8', 'table', 'destination'],
    blend: sabotage === 'blend'
      ? 'each channel saturating-SUBTRACTS the raw coverage byte'
      : 'each channel saturating-ADDS the raw coverage byte, clamped at 255',
    twin: {
      other: 'FUN_00414b2f',
      boundaryConstantsHere: glowBoundaries,
      boundaryConstantsThere: subtractBoundaries,
      boundaryConstantsAgree: JSON.stringify(glowBoundaries) === JSON.stringify(subtractBoundaries),
      note: 'the third emission of one generator: identical clip geometry, and '
        + 'the only thing separating a glow from a hole is ADD against SUB',
    },
    sites: glowSites,
  },
  call: glowCall,
  espNormalisation: {
    origin: hex(WINDOW_START),
    why: 'between consecutive FUN_00413fdb calls the root pushes five cdecl '
      + 'arguments and does not pop, so the same [ESP + n] names a different '
      + 'slot at each call. Only after normalising do all eight coordinate loads '
      + 'resolve to the two camera slots.',
    centerXSlot: CENTER_X_SLOT === undefined ? null : hex(CENTER_X_SLOT),
    centerYSlot: CENTER_Y_SLOT === undefined ? null : hex(CENTER_Y_SLOT),
    adjacency: 'centerY is exactly 4 bytes above centerX, asserted rather than assumed',
  },
  lines: {
    count: lineCallSites.length,
    target: 'FUN_00413fdb, the raster entry — these calls do not go through the '
      + 'clipping wrapper FUN_00413d11',
    shape: 'a CROSS through the animated camera centre: each arm runs from a '
      + 'viewport edge to the centre, and the lit end alternates arm by arm',
    coordinateScale: 65536,
    calls: lines,
    sites: lineSites,
  },
  exclusions: [
    "FUN_00413fdb's own raster, claimed as zilog.line-primitive",
    'FUN_00413d11, which these four calls do not use',
    'the cue-1 overlay and the mask, which are the root branches after them',
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('section03-overlay-evidence.json is stale; regenerate it first');
  }
} else {
  writeFileSync(outputPath, serialized);
  process.stdout.write(`${outputPath}\n`);
}
