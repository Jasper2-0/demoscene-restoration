#!/usr/bin/env node
// Extract the mesh render-mode dispatch of FUN_0040b44b.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-render-modes.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  the CMP EAX,<imm> / Jcc chain at the head of FUN_0040b44b, and
//             the branch target each mode value reaches.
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
//             a value. Each must make --check exit 1.
// FALSE FINDING PREVENTED  planning the remaining work as "seven modes" when it
//             is six distinct bodies, and losing the fact that 0/1 and 2/3 are
//             the same code — which is exactly the kind of structure that makes
//             a recovery cheaper than its byte count suggests.
// LIMITATIONS  the SHAPE only. It says nothing about what any body computes,
//             and a body reached by two values may still branch internally on
//             the difference.
// STATUS      active
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'render-modes.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_RENDER_MODES_SABOTAGE ?? '';
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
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
  .map((l) => `0x${l.slice(0, 8)}`);

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: { name: 'FUN_0040b44b', dispatch: [hex(DISPATCH_START), hex(DISPATCH_END)] },
  callSiteCount: callSites.length,
  callSites,
  modeValueCount: modes.length,
  distinctBodyCount: bodies.length,
  note: 'Several VALUES share one BODY: counting values overstates the remaining '
    + 'work. Modes 5 and 9 are already recovered and gated by section01-fidelity, '
    + 'so the dispatcher has two known-good paths to validate against.',
  modes,
  bodies: bodies.map((b) => ({
    ...b,
    recovered: b.values.map((v) => RECOVERED[v]).filter(Boolean),
  })),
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
console.log(`${modes.length} mode values, ${bodies.length} distinct bodies, `
  + `${done} already recovered, ${bodies.length - done} to go; ${callSites.length} call sites`);
