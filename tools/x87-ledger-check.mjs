#!/usr/bin/env node
// x87-ledger-check.mjs — every reversed-operand x87 site, accounted for by VA
//
// PURPOSE / INVOCATION
//   node tools/x87-ledger-check.mjs <production>
// MODE        CHECK — exits 1 when an adopted module's disassembly contains an
//             asymmetric x87 instruction with no ledger entry, when a ledger
//             entry names a VA or mnemonic the disassembly does not have, when
//             an entry is marked TODO or has an empty reading/port, or when an
//             adopted module has no disasm file at all.
// OBSERVABLE  the VA and mnemonic columns of work/re/*-disasm.txt for the
//             ASYMMETRIC x87 family — FDIVR, FDIVRP, FSUBR, FSUBRP, FIDIVR,
//             FISUBR, FPATAN, FIST, FISTP, FISTTP — cross-referenced against
//             work/re/x87-ledger.json both ways.
// UNITS       instruction sites (one VA is one site).
//
// WHY THIS EXISTS. Both of nowhere's shipped visual bugs were one asymmetric
// x87 instruction read in the wrong direction — FDIVR at 0x1000158f as a
// plain divide, FPATAN at 0x100016df as a one-argument atan — and
// x87-audit.mjs, which only counts mnemonics against float evidence, was
// structurally unable to see either: a reversed divide and a plain divide
// count the same. The ledger turns "did anyone confirm the direction at this
// site?" from a memory into a per-VA record with the reading written down,
// and this check makes the record load-bearing: an adopted module cannot
// gain a reversed-operand instruction, or lose a ledger entry, silently.
//
// PAIRING AND COVERAGE  sites are paired by (module, VA), never by count or
//             order. Modules the ledger does not list as "adopted" are
//             scanned and their uncovered sites printed as visible debt — a
//             module with unaudited sites reads as a number, not as silence.
//             Both directions are checked: disasm site without entry AND
//             entry without disasm site both fail.
// VALIDATION  X87_LEDGER_SABOTAGE=drop ignores the first ledger entry — the
//             uncovered VA is named and this exits 1. =fake injects an entry
//             for VA 0xdeadbeef — the phantom entry is named and this exits
//             1. (Both verified on nowhere, 2026-08-24.)
// FALSE FINDING PREVENTED  "the module is ported, the formulas are right"
//             while one FDIVR of its sixteen was transcribed forward — the
//             audit trail names each site, so the claim decomposes into
//             checkable rows instead of one unfalsifiable sentence.
// LIMITATIONS  proves the LEDGER is complete and consistent with the
//             disassembly, not that any reading in it is correct — a wrong
//             reading with a confident ledger entry passes here and dies (if
//             it dies) at the effect gate named in its "verified" field. The
//             disasm files themselves are trusted as the ground truth; a
//             module whose draw bodies Ghidra hid (re/plugins/README.md,
//             "Ghidra gaps are the norm") is only as covered as its disasm.
// STATUS      active
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from './harness/index.mjs';

const SABOTAGE = process.env.X87_LEDGER_SABOTAGE ?? '';
const slug = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!slug) { console.error('usage: x87-ledger-check.mjs <production>'); process.exit(2); }

const reDir = path.join(fromRepo('productions'), slug, 'work', 're');
let ledger;
try {
  ledger = JSON.parse(fs.readFileSync(path.join(reDir, 'x87-ledger.json'), 'utf8'));
} catch (e) { console.error(`FAIL  no readable x87-ledger.json for ${slug}: ${e.message}`); process.exit(1); }

let sites = ledger.sites ?? [];
if (SABOTAGE === 'drop') sites = sites.slice(1);
if (SABOTAGE === 'fake') {
  sites = [...sites, {
    module: ledger.adopted?.[0] ?? 'nomodule', va: '0xdeadbeef', mnemonic: 'FDIVR',
    reading: 'sabotage', port: 'sabotage', verified: 'sabotage',
  }];
}

const FAMILY = new Set(['FDIVR', 'FDIVRP', 'FSUBR', 'FSUBRP', 'FIDIVR', 'FISUBR',
  'FPATAN', 'FIST', 'FISTP', 'FISTTP']);
const LINE = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9]+)\b\s*(.*)$/;

/** All asymmetric-family sites in one disasm file, as {va, mnemonic, rest}. */
function scan(file) {
  const found = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = LINE.exec(line.trim());
    if (m && FAMILY.has(m[2].toUpperCase())) {
      found.push({ va: `0x${m[1]}`, mnemonic: m[2].toUpperCase(), rest: m[3] });
    }
  }
  return found;
}

const disasmOf = (module) => path.join(reDir, `${module}-disasm.txt`);
const modules = fs.readdirSync(reDir)
  .filter((f) => f.endsWith('-disasm.txt') && !f.startsWith('forcedisasm'))
  .map((f) => f.replace(/-disasm\.txt$/, ''));

let failures = 0, scanned = 0, covered = 0, debt = 0;
const fail = (m) => { console.error(`FAIL  ${m}`); failures++; };
const byKey = new Map(sites.map((s) => [`${s.module}@${s.va.toLowerCase()}`, s]));

for (const module of ledger.adopted ?? []) {
  let found;
  try { found = scan(disasmOf(module)); } catch {
    fail(`adopted module ${module} has no disasm at ${path.relative(fromRepo('.'), disasmOf(module))}`);
    continue;
  }
  scanned += found.length;
  for (const site of found) {
    const entry = byKey.get(`${module}@${site.va}`);
    if (!entry) { fail(`${module} ${site.va} ${site.mnemonic} ${site.rest} — no ledger entry`); continue; }
    if (entry.mnemonic.toUpperCase() !== site.mnemonic) {
      fail(`${module} ${site.va}: ledger says ${entry.mnemonic}, disasm says ${site.mnemonic}`);
      continue;
    }
    const empty = ['reading', 'port', 'verified'].filter((k) => !entry[k] || /\bTODO\b/.test(entry[k]));
    if (empty.length) { fail(`${module} ${site.va}: ${empty.join('/')} missing or TODO`); continue; }
    covered++;
  }
  // The other direction: an entry the disassembly does not back.
  const foundVas = new Set(found.map((s) => s.va));
  for (const s of sites.filter((s) => s.module === module)) {
    if (!foundVas.has(s.va.toLowerCase())) {
      fail(`${module} ${s.va}: ledger entry has no matching disasm instruction — stale or invented`);
    }
  }
}

for (const module of modules.filter((m) => !(ledger.adopted ?? []).includes(m))) {
  const n = scan(disasmOf(module)).length;
  if (n) { debt += n; console.log(`debt  ${module}: ${n} unaudited site(s)`); }
}

console.log(`\n${scanned} site(s) in ${ledger.adopted?.length ?? 0} adopted module(s): `
  + `${covered} covered, ${failures} failure(s); ${debt} site(s) of visible debt elsewhere`);
if (!scanned && !debt) { console.error('FAIL  scanned nothing — the disasm roots are wrong'); process.exit(1); }
process.exit(failures ? 1 : 0);
