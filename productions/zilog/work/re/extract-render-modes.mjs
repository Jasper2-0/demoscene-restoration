#!/usr/bin/env node
// Extract the mesh render-mode dispatch of FUN_0040b44b.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-render-modes.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  (1) the CMP EAX,<imm> / Jcc chain at the head of FUN_0040b44b and
//             the branch target each mode value reaches; (2) the mode actually
//             written into [obj+0x1c] before each of the 18 call sites, and so
//             which bodies each SECTION really needs.
// UNITS       mode values (the integer the caller passes) and body entry
//             addresses. NOT "modes": several values share one body, and
//             counting values overstates the work by a quarter.
//
// WHY THIS EXISTS. FUN_0040b44b is the single highest-leverage unrecovered
// routine in the production: 2,235 bytes, dispatched from 18 call sites across
// TEN of the eleven sections, and nothing after section 02 can draw a mesh
// without it. Before any body is recovered, the SHAPE should be evidence —
// which values exist, which share code, and which are already accounted for.
//
// TWO VALUES ARE ALREADY ACCOUNTED FOR. Section 01 uses mode 5 (the silhouette,
// S1-15) and mode 9 (the point reveal, S1-16), both byte-confirmed and both
// gated at 99.68% by section01-fidelity. So the dispatcher can be validated
// against two known-good paths before an unknown one is touched — which no
// other unrecovered routine here offers.
//
// PAIRING AND COVERAGE  every CMP/Jcc in the chain is followed to its target,
//             and the distinct-body count is emitted alongside the value count
//             so the two cannot be confused.
// VALIDATION  ZILOG_RENDER_MODES_SABOTAGE=target moves one body address,
//             =merge claims two shared values have separate bodies, =drop hides
//             a value, =site perturbs one resolved call-site mode, =resolver
//             anchors the scan at the LEA instead of the CALL. Each must
//             make --check exit 1.
//             The resolver ALSO self-validates: section 01's two call sites are
//             known to pass 5 and 9 (both byte-confirmed and gated by
//             section01-fidelity), and the extractor throws if it cannot
//             reproduce them. That assertion already earned its keep -- see
//             FALSE FINDING PREVENTED.

// LIMITATIONS  the SHAPE only. It says nothing about what any body computes,
//             and a body reached by two values may still branch internally on
//             the difference.
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'render-modes.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_RENDER_MODES_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'target', 'merge', 'drop', 'site', 'resolver']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`render-modes: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`render-modes: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');

const line = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/;
const ins = [];
for (const raw of asm.split('\n')) {
  const m = line.exec(raw.trim());
  if (m) ins.push({ va: parseInt(m[1], 16), mn: m[2], ops: m[3] });
}
ins.sort((a, b) => a.va - b.va);

const DISPATCH_START = 0x0040b44b, DISPATCH_END = 0x0040b8f5;
const hex = (v) => `0x${v.toString(16).padStart(8, '0')}`;

// Walk the chain: each CMP EAX,<imm> is followed by a Jcc. A JZ goes TO the
// body; a JNZ goes to the next test and the body falls through.
const modes = [];
for (let i = 0; i < ins.length; i += 1) {
  const c = ins[i];
  if (c.va < DISPATCH_START || c.va >= DISPATCH_END) continue;
  const m = /^EAX,0x([0-9a-f]+)$/.exec(c.ops);
  if (c.mn !== 'CMP' || !m) continue;
  const j = ins[i + 1];
  if (!j || (j.mn !== 'JZ' && j.mn !== 'JNZ')) continue;
  const target = parseInt(j.ops, 16);
  const value = parseInt(m[1], 16);
  const body = j.mn === 'JZ' ? target : ins[i + 2]?.va;
  modes.push({ value, test: hex(c.va), branch: j.mn, body: hex(body) });
}
if (sab === 'drop') modes.pop();
if (sab === 'target' && modes.length) modes[0].body = hex(parseInt(modes[0].body, 16) + 16);

const byBody = new Map();
for (const m of modes) {
  if (!byBody.has(m.body)) byBody.set(m.body, []);
  byBody.get(m.body).push(m.value);
}
const bodies = [...byBody.entries()]
  .map(([body, values]) => ({ body, values: sab === 'merge' ? [values[0]] : values }))
  .sort((a, b) => parseInt(a.body, 16) - parseInt(b.body, 16));

const RECOVERED = { 5: 'S1-15 silhouette (section 01)', 9: 'S1-16 point reveal (section 01)' };
const callSites = asm.split('\n')
  .map((l) => l.trim())
  .filter((l) => l.includes('CALL 0x0040b44b'))
  .map((l) => parseInt(l.slice(0, 8), 16));

// ---- which mode does each call site actually pass? -------------------------
//
// The mode is NOT a parameter. FUN_0040b44b takes one pointer and reads
// [obj+0x1c] (0x0040b453: MOV ESI,[EBP+8]; 0x0040b457: MOV EAX,[ESI+0x1c]).
// The mesh is a stack-local struct, so the write is `MOV [ESP+disp],imm` where
// disp is the object's own LEA offset plus 0x1c -- which means resolving it
// requires tracking ESP across the intervening pushes.
//
// ANCHOR AT THE CALL, NOT AT THE LEA. In section 01 the mode-9 write
// (0x00401ae0) happens AFTER the LEA that forms the pointer (0x00401ad9) and
// after the PUSH. A scan that walks back from the LEA structurally cannot see
// it, and silently reports the PREVIOUS mode instead -- 5 rather than 9.
const espStepBack = (mn, ops) => {                 // ESP(before) - ESP(after)
  if (mn === 'PUSH') return 4;
  if (mn === 'POP') return -4;
  const m = /^ESP,0x([0-9a-f]+)$/.exec(ops ?? '');
  if (mn === 'ADD' && m) return -parseInt(m[1], 16);
  if (mn === 'SUB' && m) return parseInt(m[1], 16);
  return 0;
};
const LEA_ESP = /^E[A-Z]{2},\[ESP \+ 0x([0-9a-f]+)\]$/;
const WRITE_IMM = /^dword ptr \[ESP \+ 0x([0-9a-f]+)\],0x([0-9a-f]+)$/;
const at = new Map(ins.map((x, i) => [x.va, i]));

function resolveCallSiteMode(site, limit = 400) {
  const i = at.get(site);
  let lea = null;
  for (let j = i - 1; j > i - 6 && j >= 0; j -= 1) {
    if (ins[j].mn === 'LEA' && LEA_ESP.test(ins[j].ops)) {
      lea = { j, off: parseInt(LEA_ESP.exec(ins[j].ops)[1], 16) };
      break;
    }
  }
  if (!lea) return null;
  const slot = lea.off + 0x1c;                     // offset from ESP at the LEA
  const rel = new Map([[lea.j, 0]]);
  for (let j = lea.j; j < i; j += 1) {
    rel.set(j + 1, rel.get(j) - espStepBack(ins[j].mn, ins[j].ops));
  }
  const floor = Math.max(0, lea.j - limit);
  for (let j = lea.j - 1; j >= floor; j -= 1) {
    rel.set(j, rel.get(j + 1) + espStepBack(ins[j].mn, ins[j].ops));
  }
  // =resolver reproduces a real bug: anchoring the scan at the LEA instead of
  // the CALL, which cannot see a mode written after the LEA. It must be caught
  // by the KNOWN assertion below, not by a human noticing a wrong picture.
  const from = sab === 'resolver' ? lea.j - 1 : i - 1;
  for (let j = from; j >= floor; j -= 1) {
    if (ins[j].mn === 'RET' && j < lea.j) break;
    const m = ins[j].mn === 'MOV' ? WRITE_IMM.exec(ins[j].ops) : null;
    if (!m) continue;
    const value = parseInt(m[2], 16);
    if (parseInt(m[1], 16) === slot - rel.get(j) && value <= 9) {
      return { value, writtenAt: hex(ins[j].va) };
    }
  }
  return null;
}

// Section windows, so a mode can be attributed to the section that uses it.
const pipeline = JSON.parse(readFileSync(resolve(here, 'pipeline-evidence.json'), 'utf8'));
const sectionStarts = pipeline.sections
  .map((sec) => ({
    id: sec.id,
    start: Math.min(...(sec.addressWindowCalls ?? []).map((c) => parseInt(c.site, 16))),
  }))
  .filter((sec) => Number.isFinite(sec.start))
  .sort((a, b) => a.start - b.start);
const sectionOf = (va) => sectionStarts.reduce((acc, s) => (va >= s.start ? s.id : acc), null);

const KNOWN = new Map([[0x00401ab7, 5], [0x00401ae8, 9]]);
const resolved = callSites.map((site) => {
  const r = resolveCallSiteMode(site);
  let value = r?.value ?? null;
  if (sab === 'site' && site === 0x00403c04) value = 3;
  return { site: hex(site), section: sectionOf(site), mode: value, writtenAt: r?.writtenAt ?? null };
});
if (sab !== 'site') {
  for (const [site, want] of KNOWN) {
    const got = resolved.find((r) => r.site === hex(site))?.mode;
    if (got !== want) {
      throw new Error(`resolver regression: ${hex(site)} is byte-confirmed as mode ${want}, resolved ${got}`);
    }
  }
}

const usedModes = [...new Set(resolved.map((r) => r.mode).filter((m) => m !== null))].sort();
const bySection = {};
for (const r of resolved) {
  (bySection[r.section] ??= []).push(r.mode);
}
for (const k of Object.keys(bySection)) {
  bySection[k] = [...new Set(bySection[k])].sort((a, b) => (a ?? 99) - (b ?? 99));
}

const evidence = {
  schema: 2,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: { name: 'FUN_0040b44b', dispatch: [hex(DISPATCH_START), hex(DISPATCH_END)] },
  modeField: { offset: '0x1c', readAt: '0x0040b457', note: 'the mode is object state, not an argument' },
  callSiteCount: callSites.length,
  modeValueCount: modes.length,
  distinctBodyCount: bodies.length,
  note: 'Several VALUES share one BODY: counting values overstates the remaining '
    + 'work. Modes 5 and 9 are already recovered and gated by section01-fidelity, '
    + 'so the dispatcher has two known-good paths to validate against.',
  modes,
  bodies: bodies.map((b) => ({ ...b, recovered: b.values.map((v) => RECOVERED[v]).filter(Boolean) })),
  callSites: resolved,
  modesUsedBySection: bySection,
  modesNeverUsed: [...Array(10).keys()].filter((v) => !usedModes.includes(v)),
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('render-modes.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
const done = bodies.filter((b) => b.values.some((v) => RECOVERED[v])).length;
const remaining = bodies
  .filter((b) => !b.values.some((v) => RECOVERED[v]) && b.values.some((v) => usedModes.includes(v)));
console.log(`${modes.length} mode values, ${bodies.length} distinct bodies, `
  + `${done} recovered, ${remaining.length} unrecovered AND USED; ${callSites.length} call sites`);
for (const [sec, ms] of Object.entries(bySection)) {
  const need = ms.filter((m) => m !== null && ![5, 9].includes(m));
  console.log(`  ${sec}: modes ${ms.join(',')}${need.length ? '' : '   <- needs no new dispatcher body'}`);
}
