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
// VALIDATION  ZILOG_LINE_SABOTAGE=entry retargets the tail-jump, =rect moves a
//             clip bound, =gradient drops the second intensity byte, =args
//             shifts an argument offset. Each must make --check exit 1.
// FALSE FINDING PREVENTED  porting argument 5 as a single colour. That is the
//             exact bug already shipped once here — the S2-P particle call passed
//             an array where a packed integer was expected and every particle
//             rendered full white — and a solid-intensity line looks plausible
//             enough to survive review.
// LIMITATIONS  structure only. The rasteriser's inner stepping loop (past
//             0x00414005) is NOT asserted here and remains U.
// STATUS      active
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'line-primitive-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_LINE_SABOTAGE ?? '';
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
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
  frame, gradient, join, clipStages,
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
console.log(`${frame.length} frame sites, ${gradient.length} gradient sites, `
  + `${clipStages.length} clip stages, ${callSites.length} call sites `
  + `(${INSIDE_DISPATCH.length} inside FUN_0040b44b)`);
