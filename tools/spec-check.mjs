#!/usr/bin/env node
// spec-check.mjs — a spec file is an intermediary, and intermediaries drift
//
// PURPOSE / INVOCATION
//   node tools/spec-check.mjs <production>
// MODE        CHECK — exits 1 when an address-anchored asm line in a plugin
//             spec disagrees with the disassembly at that VA, when an
//             anchored reversed-operand line fails to state the reversal,
//             or when a ledger-adopted module's spec never anchors an
//             effect-code reversed-op site at all.
// OBSERVABLE  fenced code blocks in work/re/plugins/*.md whose lines begin
//             with an 8-hex-digit VA, cross-read against the module's
//             work/re/<module>-disasm.txt (and forcedisasm-<module>.txt),
//             plus the adopted-module list in work/re/x87-ledger.json.
// UNITS       anchored lines (one VA-bearing line in a spec is one anchor).
//
// WHY THIS EXISTS. Both of nowhere's shipped x87 bugs were transcribed
// CORRECTLY from a WRONG spec: kaleido.md had written `_22 = _11 /
// (screenW/screenH) = 2.34345` with no instruction anchor at all, and
// credits.md had written "NOT full atan2". The port matched the spec; only
// the binary disagreed. A paraphrased spec cannot be checked against
// anything, so the convention this file enforces is: quote the instruction,
// with its address, and let a tool hold the quote against the export.
//
// PAIRING AND COVERAGE  spec file <name>.md pairs with <name>-srx-disasm.txt
//             (falling back to <name>-disasm.txt); anchors pair with disasm
//             lines by VA, never by order. Every spec is listed with its
//             anchor count — a spec with ZERO anchors is unfalsifiable and
//             is printed as such, which is a fact, not (yet) a failure.
//             Anchored VAs absent from the exports are WARNs, not failures:
//             Ghidra gaps are the norm (re/plugins/README.md) and several
//             bodies were recovered by ndisasm at other bases.
// VALIDATION  SPEC_CHECK_SABOTAGE=flip reads the first anchored
//             reversed-family mnemonic as its forward twin before matching —
//             the disagreement is named, exit 1. =strip deletes reversal
//             markers from anchor comments before rule 2 — exit 1.
//             HISTORICAL: run against the pre-fix kaleido.md (4f373bd^),
//             with today's ledger, rule 3 fails on 0x1000158f — the spec
//             that carried the shipped bug is rejected by this tool
//             (verified 2026-08-24, all three).
// FALSE FINDING PREVENTED  "the port matches the spec, so the port matches
//             the binary" — the syllogism both shipped bugs rode in on. The
//             spec's own quotes are now load-bearing.
// LIMITATIONS  prose is not verified, only anchored quotes and their
//             reversal markers; a wrong READING in a comment that still
//             contains the right marker words passes here. Rule 2's fpatan
//             marker is the literal string atan2, which a determined
//             negation ("NOT atan2") defeats — the pre-fix credits.md would
//             pass rule 2 and is caught only when its module is adopted
//             into the ledger and rule 3 demands the anchor. Specs whose
//             module has no disasm export at all are skipped and said so.
// STATUS      active
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from './harness/index.mjs';

const SABOTAGE = process.env.SPEC_CHECK_SABOTAGE ?? '';
const slug = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!slug) { console.error('usage: spec-check.mjs <production>'); process.exit(2); }

const reDir = path.join(fromRepo('productions'), slug, 'work', 're');
const specDir = path.join(reDir, 'plugins');
let specs = [];
try {
  specs = fs.readdirSync(specDir).filter((f) => f.endsWith('.md') && f !== 'README.md');
} catch { console.log(`no plugin spec directory for ${slug} — nothing to check`); process.exit(0); }

const REVERSED = new Set(['FDIVR', 'FDIVRP', 'FSUBR', 'FSUBRP', 'FIDIVR', 'FISUBR']);
const FORWARD_TWIN = { FDIVR: 'FDIV', FDIVRP: 'FDIVP', FSUBR: 'FSUB', FSUBRP: 'FSUBP' };
const markerOk = (mnemonic, text) =>
  mnemonic === 'FPATAN' ? /atan2/i.test(text) : /(mem|src|m32|m64)\s*[\/-]\s*st|reversed/i.test(text);

/** VA -> mnemonic for one module's exports (disasm + forcedisasm). */
function disasmIndex(module) {
  const index = new Map();
  for (const name of [`${module}-disasm.txt`, `forcedisasm-${module}.txt`]) {
    const p = path.join(reDir, name);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
      const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9]+)\b/.exec(line.trim());
      if (m) index.set(m[1], m[2].toUpperCase());
    }
  }
  return index;
}

let failures = 0, anchors = 0, warns = 0, flipped = false;
const fail = (m) => { console.error(`FAIL  ${m}`); failures++; };

let ledger = null;
try { ledger = JSON.parse(fs.readFileSync(path.join(reDir, 'x87-ledger.json'), 'utf8')); } catch { /* none */ }

for (const spec of specs.sort()) {
  const base = spec.replace(/\.md$/, '');
  const module = fs.existsSync(path.join(reDir, `${base}-srx-disasm.txt`)) ? `${base}-srx`
    : fs.existsSync(path.join(reDir, `${base}-disasm.txt`)) ? base : null;
  const text = fs.readFileSync(path.join(specDir, spec), 'utf8');
  if (!module) { console.log(`skip  ${spec}: no disasm export to check against`); continue; }
  const index = disasmIndex(module);

  // Anchored lines inside fenced blocks: VA, mnemonic, the rest of the line.
  let inFence = false, count = 0;
  for (const raw of text.split('\n')) {
    if (/^\s*```/.test(raw)) { inFence = !inFence; continue; }
    if (!inFence) continue;
    const m = /^\s*([0-9a-f]{8})\s+([a-z_][a-z0-9]*)\b(.*)$/i.exec(raw);
    if (!m) continue;
    count++; anchors++;
    const [, va, rawMnemonic, rest] = m;
    let mnemonic = rawMnemonic.toUpperCase();
    if (SABOTAGE === 'flip' && !flipped && REVERSED.has(mnemonic)) {
      mnemonic = FORWARD_TWIN[mnemonic] ?? mnemonic; flipped = true;
    }
    const inExport = index.get(va.toLowerCase());
    if (!inExport) { warns++; console.log(`warn  ${spec} ${va}: not in ${module}'s exports (Ghidra gap?)`); continue; }
    if (inExport !== mnemonic) {
      fail(`${spec} ${va}: spec quotes ${mnemonic}, disasm says ${inExport}`);
      continue;
    }
    if (REVERSED.has(mnemonic) || mnemonic === 'FPATAN') {
      const comment = SABOTAGE === 'strip' ? rest.replace(/(mem|src|m32|m64|reversed|atan2)/gi, '') : rest;
      if (!markerOk(mnemonic, comment)) {
        fail(`${spec} ${va}: ${mnemonic} anchored without stating the reversal `
          + `(say "mem/st0", "mem - st0", "reversed", or "atan2" in the comment)`);
      }
    }
  }

  // Rule 3: an adopted module's effect-code reversed-op sites must be anchored.
  if (ledger?.adopted?.includes(module)) {
    for (const site of (ledger.sites ?? []).filter((s) => s.module === module && /^web\//.test(s.port ?? ''))) {
      const hex = site.va.replace(/^0x/i, '').toLowerCase();
      if (!text.toLowerCase().includes(hex)) {
        fail(`${spec}: ledger site ${site.va} (${site.mnemonic}, ${site.port.split(' ')[0]}) is never anchored in the spec`);
      }
    }
  }

  console.log(`${String(count).padStart(4)} anchor(s)  ${spec}${count === 0 ? '   (UNFALSIFIABLE — no quoted instructions)' : ''}`);
}

console.log(`\n${specs.length} spec(s), ${anchors} anchor(s), ${warns} warn(s), ${failures} failure(s)`);
if (!specs.length) { console.error('FAIL  scanned nothing — the spec root is wrong'); process.exit(1); }
process.exit(failures ? 1 : 0);
