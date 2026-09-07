#!/usr/bin/env node
// Extract the startup asset-slot map and the renderer-state field layout.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-asset-slots-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed output no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  which loaded asset each of FUN_00401170's stack slots holds, which
//             of those slots each section reads, and the byte offsets of the
//             renderer-state fields that the projection consumes.
// UNITS       slot keys are ESP-NORMALISED byte offsets from the root's frame at
//             function entry, never raw `[ESP + n]` displacements; state offsets
//             are byte offsets from the state object's base.
// VALIDATION  ZILOG_ASSET_SLOTS_SABOTAGE=normalise, =pairing, =consumer,
//             =state, or =maskbranch must make --check exit 1.
// FALSE FINDING PREVENTED
//             Reading `[ESP + 0x17c]` at two sites as the same variable. It is
//             not: FUN_00401170 pushes loader arguments across its whole
//             prologue, so the same displacement names different slots at
//             different addresses. Without normalisation the raw map collides —
//             `[ESP + 0x170]` alone appears to hold both kph2.mob and q1_.mob —
//             and section 03 would be handed the wrong picture and the wrong
//             mesh while every instruction anchor still matched.
// LIMITATIONS FUN_00401170 only, and only slots written as `MOV [ESP+n],EAX`
//             directly after a loader call. Assets whose pointer is consumed
//             without ever reaching a slot are not covered, and neither is what
//             any consumer DOES with the asset.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const outputPath = resolve(here, 'asset-slots-evidence.json');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`asset-slots: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_ASSET_SLOTS_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'normalise', 'pairing', 'consumer', 'state', 'maskbranch']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`asset-slots: unknown sabotage mode "${sabotage}"; known: `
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
  if (!section) return null;
  return section.fileOffset + address - section.address;
}
function readCString(address) {
  const at = fileOffsetFor(address, 1);
  if (at === null) return null;
  let end = at;
  while (end < executable.length && executable[end] !== 0 && end - at < 64) end += 1;
  const text = executable.toString('latin1', at, end);
  return /^[\x20-\x7e]{4,}$/.test(text) ? text : null;
}

// ---- instruction stream ---------------------------------------------------
const instructionPattern = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const stream = [];
const instructions = new Map();
for (const raw of disassembly.split('\n')) {
  const match = instructionPattern.exec(raw.trim());
  if (!match) continue;
  const entry = {
    address: Number.parseInt(match[1], 16),
    mnemonic: match[2],
    operands: match[3],
  };
  stream.push(entry);
  instructions.set(entry.address, entry);
}
function expect(address, mnemonic, operands, why) {
  const actual = instructions.get(address);
  if (actual?.mnemonic !== mnemonic || actual?.operands !== operands) {
    const have = actual ? `${actual.mnemonic} ${actual.operands}`.trim() : '<absent>';
    throw new Error(`${hex(address)}: expected "${mnemonic} ${operands}"; found "${have}" (${why})`);
  }
  return { site: hex(address), instruction: `${mnemonic} ${operands}`.trim(), why };
}

const ROOT_START = 0x00401170;
const ROOT_END = 0x004046a9;
const GFX_LOADER = '0x00409e04';
const MOB_LOADER = '0x0040d3ec';

// ---- ESP normalisation ----------------------------------------------------
// THE WHOLE POINT OF THIS PASS. The root pushes each loader's filename argument
// before calling it and does not pop until later, so a bare `[ESP + 0x170]` is
// not a stable name for anything. Every displacement below is rewritten to a
// frame offset measured from ESP at ROOT_START.
const slots = new Map();
const slotSites = new Map();
const reads = [];
let espDelta = 0;
let pendingName = null;
let loadedName = null;
let loadedKind = null;
for (const { address, mnemonic, operands } of stream) {
  if (address < ROOT_START || address > ROOT_END) continue;
  const displacement = /\[ESP \+ (0x[0-9a-f]+)\]/.exec(operands);
  if (displacement) {
    const raw = Number.parseInt(displacement[1], 16);
    const frame = raw + (sabotage === 'normalise' ? 0 : espDelta);
    if (mnemonic === 'MOV' && /^dword ptr \[ESP \+ 0x[0-9a-f]+\],EAX$/.test(operands)) {
      if (loadedName !== null) {
        slots.set(frame, { asset: loadedName, kind: loadedKind });
        slotSites.set(frame, hex(address));
        loadedName = null;
        loadedKind = null;
      }
    } else if (/,dword ptr \[ESP \+ 0x[0-9a-f]+\]$/.test(operands)) {
      reads.push({ address, frame, operands });
    }
  }
  if (mnemonic === 'PUSH') {
    if (/^0x4[0-9a-f]{5}$/.test(operands)) {
      const text = readCString(Number.parseInt(operands, 16));
      if (text) pendingName = text;
    }
    espDelta -= 4;
  } else if (mnemonic === 'POP') {
    espDelta += 4;
  } else if (mnemonic === 'ADD' && /^ESP,(0x[0-9a-f]+)$/.test(operands)) {
    espDelta += Number.parseInt(/^ESP,(0x[0-9a-f]+)$/.exec(operands)[1], 16);
  } else if (mnemonic === 'SUB' && /^ESP,(0x[0-9a-f]+)$/.test(operands)) {
    espDelta -= Number.parseInt(/^ESP,(0x[0-9a-f]+)$/.exec(operands)[1], 16);
  } else if (mnemonic === 'CALL' && (operands === GFX_LOADER || operands === MOB_LOADER)) {
    // A MOB is a GFX record handed straight to the container reader, so the
    // pending filename belongs to whichever call lands last.
    loadedName = sabotage === 'pairing' ? 'other/dummy.gfx' : pendingName;
    loadedKind = operands === MOB_LOADER ? 'mob' : 'gfx';
  }
}

// Collisions are the failure this pass exists to prevent, so assert their
// absence rather than assuming it: every asset must own exactly one slot.
const byAsset = new Map();
for (const [frame, { asset }] of slots) {
  if (byAsset.has(asset)) {
    throw new Error(`${asset} occupies two normalised slots, `
      + `+${hex(byAsset.get(asset))} and +${hex(frame)}; the ESP normalisation is wrong`);
  }
  byAsset.set(asset, frame);
}
if (slots.size !== 58) {
  throw new Error(`expected 58 distinct asset slots, found ${slots.size}`);
}

// ---- the slots Section 03 reads ------------------------------------------
const SECTION03_CONSUMERS = [
  { site: 0x004020f0, role: 'texture copied into the mesh-A renderer state', expect: 'textures/max_t2.gfx' },
  { site: 0x00402111, role: 'mesh A', expect: '3d/b2.mob' },
  { site: 0x00402118, role: 'mesh B', expect: '3d/sph1024.mob' },
  { site: 0x0040221f, role: 'picture expanded into framebuffer A', expect: 'fullpics/spot.gfx' },
  { site: 0x00402542, role: 'cue-1 overlay', expect: 'smalpics/jp09.gfx' },
  { site: 0x00402577, role: 'mask thresholded into framebuffer A', expect: 'fullpics/mask2.gfx' },
];
const section03Assets = SECTION03_CONSUMERS.map((consumer) => {
  const read = reads.find((candidate) => candidate.address
    === (sabotage === 'consumer' && consumer.site === 0x0040221f ? 0x00402542 : consumer.site));
  if (!read) throw new Error(`${hex(consumer.site)} does not read a normalised stack slot`);
  const slot = slots.get(read.frame);
  if (!slot) throw new Error(`${hex(consumer.site)} reads frame+${hex(read.frame)}, which holds no asset`);
  if (slot.asset !== consumer.expect) {
    throw new Error(`${hex(consumer.site)} (${consumer.role}) reads ${slot.asset}, `
      + `not ${consumer.expect}`);
  }
  return {
    site: hex(consumer.site),
    role: consumer.role,
    frameOffset: hex(read.frame),
    writtenAt: slotSites.get(read.frame),
    asset: slot.asset,
    kind: slot.kind,
  };
});

// ---- renderer-state field layout, read off the projection -----------------
// FUN_0040b148 is where every field earns its name: it is the one routine that
// reads all of them in one pass and writes the result the mesh modes consume.
const STATE_CENTER_Y = sabotage === 'state' ? '0x4' : '0x8';
const projectionSites = [
  expect(0x0040b14e, 'MOV', 'ESI,dword ptr [EBP + 0x8]', 'the argument is the renderer state'),
  expect(0x0040b152, 'MOV', 'EAX,dword ptr [ESI]', 'state+0x00 is the mesh'),
  expect(0x0040b154, 'CMP', 'dword ptr [EAX + 0x50],0x0', 'mesh+0x50 holds the depth array'),
  expect(0x0040b15c, 'SHL', 'EAX,0x2', 'one float of depth per point'),
  expect(0x0040b168, 'MOV', 'dword ptr [ECX + 0x50],EAX', 'allocated lazily on first projection'),
  expect(0x0040b16e, 'FLD', 'float ptr [ESI + 0xc]', 'state+0x0c is the z offset'),
  expect(0x0040b171, 'FLD', 'float ptr [ESI + 0x10]', 'state+0x10 is the focal length'),
  expect(0x0040b176, 'MOV', 'EBX,dword ptr [ESI + 0x4]', 'state+0x04 is centerX'),
  expect(0x0040b179, 'MOV', `ESI,dword ptr [ESI + ${STATE_CENTER_Y}]`, 'state+0x08 is centerY'),
  expect(0x0040b17f, 'MOV', 'EDX,dword ptr [EAX + 0x44]', 'mesh+0x44 receives projected XY'),
  expect(0x0040b185, 'MOV', 'ECX,dword ptr [EAX + 0x8]', 'the projection reads the TRANSFORMED points'),
  expect(0x0040b188, 'MOV', 'EAX,dword ptr [EAX + 0xc]', 'mesh+0x0c selects the masked path'),
  expect(0x0040b196, 'JNZ', '0x0040b1e6', 'a non-zero mesh+0x0c projects through a per-point byte mask'),
  expect(0x0040b1b1, 'FDIV', 'ST0,ST3', 'z / focalLength'),
  expect(0x0040b1b6, 'FADD', 'ST0,ST4', '+ zOffset'),
  expect(0x0040b1b8, 'FDIVR', 'float ptr [0x0041d1c8]',
    'reciprocalDepth = 1.0f / that — an FDIVR, memory divided BY ST(0)'),
  expect(0x0040b1be, 'FST', 'float ptr [ESI]', 'store the reciprocal depth'),
  expect(0x0040b1c7, 'FADD', 'float ptr [EBP + -0x8]', '+ centerX'),
  expect(0x0040b1ca, 'FSTP', 'float ptr [EDX]', 'screenX as float32'),
  expect(0x0040b1d2, 'FMUL', 'double ptr [0x0041d588]', '* the 0.83 vertical scale'),
  expect(0x0040b1d8, 'FADD', 'float ptr [EBP + -0x4]', '+ centerY'),
  expect(0x0040b1db, 'FSTP', 'float ptr [EDX + -0x4]', 'screenY as float32'),
  expect(0x0040b1cc, 'ADD', 'EDX,0x8', 'projected XY stride is 8 bytes'),
];
if (executable.readDoubleLE(fileOffsetFor(0x0041d588, 8)) !== 0.83) {
  throw new Error('0x0041d588 is no longer the 0.83 vertical scale');
}

// The generated mesh's +0x0c is zero (its own evidence record's layout word 6),
// so it takes the UNMASKED path and every one of its points is projected.
const maskBranch = {
  field: 'mesh+0x0c',
  zeroTakes: sabotage === 'maskbranch' ? hex(0x0040b1e6) : hex(0x0040b1a1),
  nonZeroTakes: hex(0x0040b1e6),
  note: 'zero projects every point; non-zero reads a per-point byte at mesh+0x0c '
    + 'and skips the point when it is zero. The Section 03 generated mesh has a '
    + 'zero here, proven by its own runtime layout dump, so it takes the '
    + 'unmasked path.',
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
  root: { function: 'FUN_00401170', range: [hex(ROOT_START), hex(ROOT_END)] },
  loaders: { gfx: GFX_LOADER, mob: MOB_LOADER },
  normalisation: {
    origin: 'ESP at FUN_00401170 entry',
    why: 'the root holds loader arguments pushed across its prologue, so a raw '
      + '[ESP + n] names different slots at different addresses. Without this, '
      + '[ESP + 0x170] alone appears to hold both kph2.mob and q1_.mob.',
    distinctSlots: slots.size,
    collisionsAsserted: 'every asset owns exactly one normalised slot',
  },
  slots: Object.fromEntries([...slots.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([frame, value]) => [hex(frame), { ...value, writtenAt: slotSites.get(frame) }])),
  section03Assets,
  rendererState: {
    fields: {
      '+0x00': 'mesh object',
      '+0x04': 'centerX (float)',
      '+0x08': 'centerY (float)',
      '+0x0c': 'zOffset (float)',
      '+0x10': 'focalLength (float)',
      '+0x14': 'texture, where the mode uses one',
      '+0x1c': 'render mode',
      '+0x20': 'render submode',
    },
    projection: {
      reciprocalDepth: '1.0f / (z / focalLength + zOffset)',
      screenX: 'reciprocalDepth * x + centerX',
      screenY: 'reciprocalDepth * y * 0.83 + centerY',
      source: 'mesh+0x08, the TRANSFORMED points',
      destinations: { xy: 'mesh+0x44, stride 8', depth: 'mesh+0x50, stride 4' },
      verticalScale: { address: hex(0x0041d588), type: 'double', value: 0.83 },
      sites: projectionSites,
    },
    maskBranch,
  },
  exclusions: [
    'assets whose loader result never reaches a stack slot',
    'what any consumer does with the asset it reads',
    'the mode and submode semantics, which live in render-modes.json',
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outputPath, 'utf8') !== serialized) {
    throw new Error('asset-slots-evidence.json is stale; regenerate it first');
  }
} else {
  writeFileSync(outputPath, serialized);
  process.stdout.write(`${outputPath}\n`);
}
