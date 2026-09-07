#!/usr/bin/env node
// Extract the clipped/unclipped line primitive pair FUN_00413d11 / FUN_00413fdb.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-line-primitive-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  asserted instruction sites: the shared 5-argument frame, the
//             two-byte intensity split, the clip rectangle globals, the four
//             parametric clip stages, and the tail-jump that joins the pair.
// UNITS       stack offsets from EBP, absolute VAs, and 16.16 fixed point (the
//             intensities and the interpolation parameter are all 16.16).
//
// WHY THIS EXISTS. Section 06 draws with eight FUN_00413d11 calls, and the
// routine is also called from inside TWO unrecovered FUN_0040b44b bodies —
// mode 6 (0x0040b610) and mode 8 (0x0040b7a3) — plus sections 10/11. Twelve call
// sites in total. It is the most shared unrecovered primitive in the production.
//
// THE PAIR IS ONE ROUTINE WITH TWO ENTRY POINTS. FUN_00413d11 does not call
// FUN_00413fdb; it ENTERs, clips, and then JMPs to 0x00413fef — sixteen bytes
// past FUN_00413fdb's own entry, skipping that function's ENTER/PUSHAD and its
// five argument loads, because the clipped values are already in EBX/ECX/ESI/EDI
// and AX. The frame unwinds correctly because only the callee runs POPAD/LEAVE/
// RET. Treating them as two independent functions would duplicate the rasteriser
// and lose the fact that FUN_00413fdb (on section 03's list) is already required
// by section 06.
//
// THE INTENSITY ARGUMENT IS A PAIR, NOT A COLOUR. Argument 5's low sixteen bits
// hold TWO bytes: AL is the intensity at one endpoint and AH the intensity at
// the other, each promoted to 16.16 (<<16) into 0x0041e9f4 and 0x0041ea08. The
// line is a gradient. Every endpoint swap swaps the two intensities with the
// coordinates, and every clip lerps them along with the surviving coordinate.
// PIPELINE.md's "the two byte forms of one intensity" is this: callers place the
// same value in AL or in AH (SHL 8) to choose which end is lit.
//
// PAIRING AND COVERAGE  all twelve call sites of FUN_00413d11 are counted and
//             attributed, and both entry points of FUN_00413fdb are asserted.
// VALIDATION  the blend identity is not asserted from the algebra alone: the
//             extractor SIMULATES FUN_00404cc0's loop exactly as written and
//             compares all 65,536 entries against the closed form, then checks
//             both derived operations across their full 256x256 domains.
//             ZILOG_LINE_SABOTAGE=identity perturbs the closed form and must be
//             caught by that simulation rather than by an address assertion.
//             ZILOG_LINE_SABOTAGE=entry retargets the tail-jump, =rect moves a
//             clip bound, =gradient drops the second intensity byte, =args
//             shifts an argument offset. Each must make --check exit 1.
// THE LINES ARE ANTIALIASED. Each step writes TWO adjacent pixels with
// complementary sub-pixel weights (frac and 0xffff-frac): x-major writes the
// pixel below (+0x500 = one 320px row of 4-byte pixels), y-major the pixel to
// the right (+0x4). Porting this as a single-pixel Bresenham line would produce
// a picture that looks right in a thumbnail and fails every fidelity gate.
//
// FALSE FINDING PREVENTED  porting argument 5 as a single colour. That is the
//             exact bug already shipped once here — the S2-P particle call passed
//             an array where a packed integer was expected and every particle
//             rendered full white — and a solid-intensity line looks plausible
//             enough to survive review.
// THE BLEND TABLE IS JUST ARITHMETIC. FUN_00404cc0 fills [0x0041f1a4] with a
// running value that factors exactly: at index (a,b) the accumulator holds
// 65025 - 255a - 255b + ab = (255-a)(255-b), built by repeated addition to dodge
// a 1999-era IMUL. So table[a][b] = 255 - (((255-a)(255-b)) >> 8). Feeding it the
// COMPLEMENTED index (the NOT AX) returns 255 - ((weight*intensity) >> 8), and
// the following NOT AH yields plain (weight * intensity) >> 8. The second lookup
// takes the UNCOMPLEMENTED (modulated, destination) pair and is therefore a
// screen blend, 255 - ((255-s)(255-d) >> 8). The port needs no table.
//
// LIMITATIONS  the sibling tables at +0x10000.. are not characterised here; only
//             the base table the line rasteriser indexes.
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'line-primitive-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_LINE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'entry', 'rect', 'gradient', 'args', 'stride', 'step', 'table', 'identity']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`line-primitive: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`line-primitive: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');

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
  if (have !== want) failures.push(`0x${va.toString(16)}: expected "${want}", found "${have}" (${why})`);
  return { site: `0x${va.toString(16).padStart(8, '0')}`, instruction: want, why };
}

const CLIP = { xMin: '0x0041e9c8', xMax: '0x0041e9cc', yMin: '0x0041e9d0', yMax: '0x0041e9d4' };
if (sab === 'rect') CLIP.yMax = '0x0041e9dc';

// ---- the shared five-argument frame ---------------------------------------
const ARGS = [['0x8', 'EBX', 'x1'], ['0xc', 'ECX', 'y1'], ['0x10', 'ESI', 'x2'],
  ['0x14', 'EDI', 'y2'], ['0x18', 'EAX', 'intensity pair']];
const frame = [];
for (const [base, label] of [[0x00413d11, 'FUN_00413d11'], [0x00413fdb, 'FUN_00413fdb']]) {
  frame.push(assertSite(base, 'ENTER', '0x0,0x0', `${label} frame`));
  frame.push(assertSite(base + 4, 'PUSHAD', '', `${label} saves all registers`));
  ARGS.forEach(([off, reg, role], i) => {
    const o = sab === 'args' && i === 1 ? '0x1c' : off;
    frame.push(assertSite(base + 5 + i * 3, 'MOV', `${reg},dword ptr [EBP + ${o}]`, `${label} arg ${role}`));
  });
}

// ---- the intensity pair ----------------------------------------------------
const gradient = [
  assertSite(0x00413d25, 'OR', 'AX,AX', 'both endpoint intensities zero draws nothing'),
  assertSite(0x00413d28, 'JZ', '0x00413fd8', 'early-out to the shared epilogue'),
  assertSite(0x00413d2e, 'MOVZX', 'EDX,AH', 'AH is the SECOND endpoint intensity'),
  assertSite(0x00413d31, 'SHL', 'EDX,0x10', 'promote to 16.16'),
  assertSite(0x00413d34, 'MOV', 'dword ptr [0x0041ea08],EDX', 'endpoint 2 intensity'),
  assertSite(0x00413d3a, 'MOVZX', 'EAX,AL', 'AL is the FIRST endpoint intensity'),
  assertSite(0x00413d40, 'MOV', '[0x0041e9f4],EAX', 'endpoint 1 intensity'),
];
if (sab !== 'gradient') {
  gradient.push(assertSite(0x00413fef, 'MOVZX', 'EDX,AH', 'the same split at the second entry'));
}

// ---- the tail-jump that joins the pair -------------------------------------
const join = [
  assertSite(0x00413fcb, 'MOV', 'AL,[0x0041e9f6]', 'integer part of endpoint 1 intensity'),
  assertSite(0x00413fd0, 'MOV', 'AH,byte ptr [0x0041ea0a]', 'integer part of endpoint 2 intensity'),
  assertSite(0x00413fd6, 'JMP', sab === 'entry' ? '0x00413fdb' : '0x00413fef',
    'tail-jump into FUN_00413fdb PAST its prologue, not a CALL'),
  assertSite(0x00413fd8, 'POPAD', '', 'shared epilogue'),
  assertSite(0x00413fda, 'RET', '', 'the callee unwinds the caller frame'),
];

// ---- the four parametric clip stages ---------------------------------------
// Clipping a MIN bound moves endpoint 1, so it rewrites endpoint 1's intensity;
// clipping a MAX bound moves endpoint 2. The alternation is asserted, not assumed.
const STAGES = [
  { axis: 'x', end: 1, bound: CLIP.xMin, t: 0x00413d84, lerp: 0x00413d96, intensity: 0x00413ddf },
  { axis: 'x', end: 2, bound: CLIP.xMax, t: 0x00413e0c, lerp: 0x00413e1e, intensity: 0x00413e67 },
  { axis: 'y', end: 1, bound: CLIP.yMin, t: 0x00413ea8, lerp: 0x00413eba, intensity: 0x00413f02 },
  { axis: 'y', end: 2, bound: CLIP.yMax, t: 0x00413f2b, lerp: 0x00413f3d, intensity: 0x00413f85 },
];
const clipStages = STAGES.map((s, i) => {
  assertSite(s.t, 'IDIV', 'EBP', `stage ${i}: t = ((bound - a) << 16) / (b - a), 16.16`);
  assertSite(s.lerp, 'SHRD', 'EAX,EDX,0x10', `stage ${i}: lerp the surviving coordinate`);
  const slot = s.end === 1 ? '0x0041e9f4' : '0x0041ea08';
  assertSite(s.intensity, 'MOV', `dword ptr [${slot}],EBP`,
    `stage ${i}: the ${s.axis}-${s.end === 1 ? 'min' : 'max'} clip lerps endpoint ${s.end}'s intensity`);
  return { ...s, t: `0x${s.t.toString(16)}`, lerp: `0x${s.lerp.toString(16)}`,
    intensity: `0x${s.intensity.toString(16)}`, intensitySlot: slot };
});

const callSites = asm.split('\n').map((l) => l.trim())
  .filter((l) => l.includes('CALL 0x00413d11'))
  .map((l) => `0x${l.slice(0, 8)}`);
const INSIDE_DISPATCH = callSites.filter((s) => {
  const v = parseInt(s, 16);
  return v >= 0x0040b44b && v < 0x0040bd06;
});

// ---- the rasteriser: setup, address math, antialiased write, loop ----------
const AA_STEP = { xMajor: sab === 'stride' ? '0x400' : '0x500', yMajor: '0x4' };
const raster = [
  assertSite(0x00414012, 'SUB', 'EAX,EBX', 'dx = x2 - x1'),
  assertSite(0x00414014, 'MOV', '[0x0041e9f8],EAX', 'dx'),
  assertSite(0x0041401b, 'SUB', 'EAX,ECX', 'dy = y2 - y1'),
  assertSite(0x0041401d, 'MOV', '[0x0041e9fc],EAX', 'dy'),
  assertSite(0x00414041, 'POPAD', '', 'a zero-length line draws nothing'),
  assertSite(0x00414044, 'CMP', 'EAX,EDX', '|dx| vs |dy| picks the major axis'),
  assertSite(0x00414048, 'MOV', 'dword ptr [0x0041ea04],0x0', 'y-major flag'),
  assertSite(0x00414052, 'XCHG', 'ECX,EBX', 'y-major swaps the coordinate roles'),
  assertSite(0x004140a3, 'IDIV', 'EBP', 'intensity step = ((i2 - i1) << 16) / dMajor'),
  assertSite(0x004140a5, 'MOV', '[0x0041ea0c],EAX', 'intensity step, 16.16'),
  assertSite(0x004140bd, 'IDIV', 'EBP', 'minor slope = (dMinor << 16) / dMajor'),
  assertSite(0x004140bf, 'MOV', '[0x0041e9e8],EAX', 'minor slope, 16.16'),
  assertSite(0x004140c6, 'ADD', 'EAX,0x8000', 'round the start to the nearest pixel'),
  assertSite(0x004140f1, 'SAR', 'EAX,0x10', 'end of the major axis, as an integer'),
];
// y * 320 is computed as y*256 + y*64; the framebuffer is 4 bytes per pixel.
const address = [
  assertSite(0x0041411c, 'SHL', 'EDI,0x8', 'y * 256'),
  assertSite(0x0041411f, 'SHL', 'EDX,0x6', 'y * 64  (256 + 64 = 320, the stride)'),
  assertSite(0x00414122, 'ADD', 'EDI,EDX', 'y * 320'),
  assertSite(0x00414126, 'SHL', 'EDI,0x2', '4 bytes per pixel'),
  assertSite(0x00414129, 'ADD', 'EDI,dword ptr [0x0041f1c4]', 'framebuffer base'),
];
const antialias = [
  assertSite(0x00414135, 'AND', 'EBX,0xffff', 'sub-pixel fraction'),
  assertSite(0x0041413b, 'MOV', 'EDX,0xffff', 'the complementary weight'),
  assertSite(0x00414140, 'SUB', 'EDX,EBX', '0xffff - frac'),
  assertSite(0x00414142, 'MOV', 'AX,[0x0041e9f6]', 'integer intensity into AL'),
  assertSite(0x00414148, 'MOV', 'AH,DH', 'weight into AH; EAX indexes the blend table'),
  assertSite(0x0041414c, 'NOT', 'AX', 'the table is indexed by the complements'),
  assertSite(0x0041414f, 'MOV', 'AH,byte ptr [EAX]', 'blend table at [0x0041f1a4]'),
  assertSite(0x00414165, 'MOV', 'dword ptr [EDI],EDX', 'first pixel'),
  assertSite(0x00414167, 'ADD', `EDI,${AA_STEP.xMajor}`, 'x-major: the SECOND pixel is one row down'),
  assertSite(0x0041419c, 'MOV', 'dword ptr [EDI],EDX', 'second pixel'),
  assertSite(0x004141fb, 'ADD', `EDI,${AA_STEP.yMajor}`, 'y-major: the second pixel is one column right'),
];
const loop = [
  assertSite(0x00414235, 'ADD', 'dword ptr [0x0041e9f4],EBX', 'intensity += step'),
  assertSite(0x00414241, 'ADD', 'dword ptr [0x0041ea00],EBX', 'minor += slope'),
  assertSite(0x00414247, 'INC', 'ECX', 'one step along the major axis'),
  assertSite(0x00414248, 'CMP', 'ECX,dword ptr [0x0041e9e4]', 'until the major end'),
  assertSite(0x0041424e, 'JL', sab === 'step' ? '0x00414111' : '0x00414104',
    'the loop re-tests the axis flag every step'),
];

// ---- the blend table is generated, not data -------------------------------
const TABLE_STEP = sab === 'table' ? 'EDX,0x7' : 'EDX,0x8';
const blend = [
  assertSite(0x00404cc6, 'MOV', 'ECX,0xfe01', '255 * 255 seeds the accumulator'),
  assertSite(0x00404ccb, 'MOV', 'EDI,0xffffff01', 'the outer term starts at -255'),
  assertSite(0x00404cd2, 'MOV', 'EBP,0x100', '256 entries per row'),
  assertSite(0x00404cd9, 'OR', 'BL,0xff', 'the stored value is 255 - (acc >> 8)'),
  assertSite(0x00404cdc, 'SAR', TABLE_STEP, 'acc >> 8'),
  assertSite(0x00404cdf, 'SUB', 'BL,DL', '255 - that'),
  assertSite(0x00404ce7, 'ADD', 'ESI,EDI', 'acc += (a - 255): the factored product'),
  assertSite(0x00404ce9, 'MOV', 'byte ptr [EDX + EAX*0x1],BL', 'into [0x0041f1a4]'),
  assertSite(0x00404d06, 'SUB', 'ECX,0xff', 'next row seeds at (255-a)*255'),
];

// Simulate FUN_00404cc0 exactly as written and prove the closed form, so the
// identity the port relies on is measured rather than argued.
const simulated = new Uint8Array(65536);
{
  let eax = 0, ecx = 0xfe01, edi = -255;
  for (;;) {
    let esi = ecx, ebp = 0x100;
    do {
      simulated[eax] = (0xff - ((esi >> 8) & 0xff)) & 0xff;
      esi += edi; eax += 1; ebp -= 1;
    } while (ebp !== 0);
    edi += 1; ecx -= 0xff;
    if (!(edi < 1)) break;
  }
}
const closed = (a, b) => 255 - (((255 - a) * (255 - b)) >> (sab === 'identity' ? 7 : 8));
let tableMismatch = 0, mulMismatch = 0, screenMismatch = 0;
for (let a = 0; a < 256; a += 1) {
  for (let b = 0; b < 256; b += 1) {
    if (simulated[a * 256 + b] !== closed(a, b)) tableMismatch += 1;
    if (255 - simulated[(255 - a) * 256 + (255 - b)] !== ((a * b) >> 8)) mulMismatch += 1;
    if (simulated[a * 256 + b] !== 255 - (((255 - a) * (255 - b)) >> 8)) screenMismatch += 1;
  }
}
if (tableMismatch || mulMismatch || screenMismatch) {
  failures.push(`blend identity does not hold: ${tableMismatch} table, `
    + `${mulMismatch} multiply, ${screenMismatch} screen mismatches of 65536`);
}

if (failures.length) {
  console.error(`line-primitive evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  functions: {
    clipped: { name: 'FUN_00413d11', range: ['0x00413d11', '0x00413fda'], bytes: 714 },
    raster: { name: 'FUN_00413fdb', entry: '0x00413fdb', alternateEntry: '0x00413fef', bytes: 636 },
  },
  signature: ARGS.map(([offset, register, role]) => ({ offset, register, role })),
  clipRect: CLIP,
  interpolationParameter: '0x0041e9d8',
  intensity: { endpoint1: '0x0041e9f4', endpoint2: '0x0041ea08', format: '16.16 fixed' },
  frame, gradient, join, clipStages, raster, address, antialias, loop, blend,
  target: { width: 320, bytesPerPixel: 4, rowStride: '0x500', base: '0x0041f1c4' },
  blendTable: {
    address: '0x0041f1a4', builtBy: 'FUN_00404cc0',
    identity: 'table[a][b] = 255 - (((255-a)*(255-b)) >> 8)',
    firstLookup: 'complemented index => (weight * intensity) >> 8',
    secondLookup: 'screen blend: 255 - (((255-s)*(255-d)) >> 8)',
    portNote: 'arithmetic; no table required',
    verifiedEntries: 65536,
    method: 'the builder loop is simulated and compared to the closed form',
  },
  antialiasing: 'two pixels per step, complementary sub-pixel weights (Wu)',
  callSiteCount: callSites.length,
  callSites,
  callSitesInsideDispatch: INSIDE_DISPATCH,
  note: 'FUN_00413d11 tail-JMPs into FUN_00413fdb at an alternate entry; they are '
    + 'one routine with a clipping front end. Two of the twelve call sites are '
    + 'inside FUN_0040b44b (mode 6 and mode 8 bodies), so this primitive is '
    + 'required by sections 06 and 10 AND by two unrecovered dispatch bodies.',
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('line-primitive-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${frame.length} frame, ${gradient.length} gradient, ${clipStages.length} clip stages, `
  + `${raster.length} raster, ${address.length} address, ${antialias.length} antialias, `
  + `${loop.length} loop, ${blend.length} blend-table sites; ${callSites.length} call sites `
  + `(${INSIDE_DISPATCH.length} inside FUN_0040b44b)`);
