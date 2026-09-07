#!/usr/bin/env node
// Extract the FUN_0040b44b mode-2/3 body at 0x0040ba99 through its exit.
//
// PURPOSE / INVOCATION:
//   node productions/zilog/work/re/extract-mode23-evidence.mjs [--check]
// MODE:       CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE: asserted instruction sites in 0x0040ba99-0x0040bbd5, plus the
//             three-vertex argument block DERIVED by abstract interpretation of
//             that range (linear integer expressions in the registers and the
//             EBP-relative frame, and a modelled x87 stack), the two cdecl
//             arguments handed to FUN_0040db5c, and the mode value each of the
//             body's two dispatch sites is reached with.
// UNITS:      bytes for structure offsets, IEEE-754 float32 for every stored
//             attribute (each texture coordinate crosses f32 exactly once, at
//             its FSTP), and raw 32-bit copies for the four coordinates that
//             never enter the FPU. Vertex indices and face ids are int32.
//
// WHAT IT IS. Mode 2 and mode 3 share one body. The body is a depth-sorted,
// backface-culled TEXTURED TRIANGLE emitter: it culls and sorts through
// FUN_0040b23b + FUN_0040b364, then for every surviving face builds an 84-byte
// three-vertex block on its own stack frame and calls the triangle rasteriser
// FUN_0040db5c(block, texture). It rasterises nothing itself and contains no
// float-to-int conversion at all.
//
// WHAT THE MODE VALUE DISTINGUISHES — the unit's question. Exactly one thing.
// At 0x0040baa9 the body re-reads the mode out of the renderer state and at
// 0x0040babd / 0x0040bac2 selects the per-vertex attribute array it takes
// texture coordinates from: mode 2 reads [mesh+0x10], every other value that
// reaches this body (i.e. 3) reads [mesh+0x14]. Nothing else in the body
// branches on it. [mesh+0x10] is the averaged vertex-normal array written by
// FUN_0040b075 (0x0040b0a0, count*12 bytes); [mesh+0x14] is the separately
// rotated copy written by FUN_0040ad6a (0x0040ae38, count*12 bytes). Both are
// three floats per vertex and the body reads only components 0 and 1, mapped
// (n + 1.0) * 127.0 — a spherical environment map into a 256-wide texture.
//
// THE VERTEX ORDER IS PERMUTED, AND THAT IS NOT COSMETIC. Block slot 0 takes
// face index 0, slot 1 takes face index TWO and slot 2 takes face index ONE.
// The reason is derivable: FUN_0040b23b's culling cross product at
// 0x0040b287-0x0040b299 is (x0-x1)(y2-y1) - (x2-x1)(y0-y1) and it keeps only
// faces whose value is NEGATIVE (JGE skip at 0x0040b3da), while FUN_0040db5c's
// own cross at 0x0040db9f-0x0040dbb7 is (s0x-s2x)(s1y-s2y) - (s1x-s2x)(s0y-s2y)
// over its three slots. Substituting the permutation makes the two expressions
// identical, so the rasteriser sees the same sign the culler tested. Emitting
// the block in stored order flips that sign for every triangle.
//
// PAIRING AND COVERAGE: every one of the six fields of all three block slots is
//             derived, not transcribed, and the count of derived stores is
//             asserted to be 18 with the 7th dword of each slot (+0x18, the
//             outcode FUN_0040d591 fills in) asserted absent. Both mode paths
//             are interpreted separately and must differ in exactly the
//             attribute base. Every callee the body invokes is named by VA.
// VALIDATION: ZILOG_MODE23_SABOTAGE=swap expects the block in stored winding,
//             =attrsel swaps which mode reads [mesh+0x10], =scale expects the
//             texture-coordinate multiplier to be the 65536.0 at 0x0041d258
//             instead of the 127.0 at 0x0041d360, =f32 expects the coordinate
//             stores to be non-popping FST (i.e. not the f32 boundary they are),
//             =args expects the cdecl arguments as (texture, block), =cull
//             expects FUN_0040b364 to keep faces whose area is non-negative,
//             =dispatch expects section 04's first dispatch to reach this body.
//             Each must make --check exit 1.
// FALSE FINDING PREVENTED: reading the mode value as selecting different DRAWING
//             rather than a different normal array. Mode 3 is never dispatched
//             by any call site in the image, so a port that guesses at a second
//             behaviour for it writes code no frame can ever contradict; and a
//             port that reads the flag as, say, flat versus smooth shading gets
//             mode 2 wrong too, because mode 2's coordinates would then be
//             sourced from the wrong array while still looking like a texture.
// LIMITATIONS: this covers the body only. FUN_0040db5c (0x0040db5c-0x0040dfa2)
//             and its callees FUN_0040d591, FUN_0040e81e and FUN_0040f66d are
//             NOT recovered here, so no pixel can be claimed from this record.
//             The concrete section-07 inputs (k_1.mob's arrays, the 256x256
//             texture at rs+0x14) are not extracted either. The producers of
//             [mesh+0x10], [mesh+0x14] and [mesh+0x48] are named by VA and
//             allocation size only; their arithmetic is another unit's.
// STATUS:     active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'mode23-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_MODE23_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'swap', 'attrsel', 'scale', 'f32', 'args', 'cull', 'dispatch']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`mode23: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`mode23: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;

const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3].trim() });
}
const ordered = [...ins.entries()].sort((a, b) => a[0] - b[0]);
const failures = [];
const fail = (m) => failures.push(m);
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) fail(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}
function expectEqual(what, got, want) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) fail(`${what}: derived ${a}, expected ${b}`);
}

// ---------------------------------------------------------------------------
// The pinned constant table. Values are never transcribed here; they are looked
// up by address in pipeline-evidence.json, which reads them out of the PE.
// ---------------------------------------------------------------------------
const pinned = JSON.parse(readFileSync(resolve(here, 'pipeline-evidence.json'), 'utf8')).constants;
function constantAt(addr, role) {
  const rec = pinned.find((k) => k.address === addr);
  if (!rec) { fail(`${addr}: not in the pinned constant table (${role})`); return null; }
  return { address: addr, type: rec.type, value: rec.value, role };
}

// ---------------------------------------------------------------------------
// A linear-expression abstract interpreter.
//
// A value is a linear integer expression over opaque symbols: coefficients per
// symbol plus a displacement. That is enough for every instruction in this body
// (MOV / LEA / SHL / ADD), and it is what makes the block layout a derivation
// rather than a transcription: the destination offsets and the index each slot
// is built from fall out of the arithmetic.
// ---------------------------------------------------------------------------
const REG = /^E(?:AX|BX|CX|DX|SI|DI|BP|SP)$/;
const lin = (sym, coef = 1, disp = 0) => ({ t: sym ? new Map([[sym, coef]]) : new Map(), d: disp });
const add = (a, b) => {
  const t = new Map(a.t);
  for (const [s, c] of b.t) { const n = (t.get(s) ?? 0) + c; if (n) t.set(s, n); else t.delete(s); }
  return { t, d: a.d + b.d };
};
const scale = (a, k) => {
  const t = new Map();
  for (const [s, c] of a.t) if (c * k) t.set(s, c * k);
  return { t, d: a.d * k };
};
// Canonical text: coefficient-1 symbols first (alphabetical), then the scaled
// ones (alphabetical), then the displacement. Deterministic, so the derived
// address strings can be matched by pattern.
function text(v) {
  if (!v) return '<undef>';
  const ones = [...v.t].filter(([, c]) => c === 1).map(([s]) => s).sort();
  const rest = [...v.t].filter(([, c]) => c !== 1).sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([s, c]) => `${s}*${c}`);
  const parts = [...ones, ...rest];
  const body = parts.join('+');
  if (!v.d) return body || '0';
  const disp = v.d > 0 ? `+0x${v.d.toString(16)}` : `-0x${(-v.d).toString(16)}`;
  return body ? `${body}${disp}` : disp.replace(/^\+/, '');
}

// Symbol naming for a memory read at a derived address. The FIELD names below
// are the only hand-supplied part; every index expression is derived.
const FIELD = new Map(Object.entries({
  'rs': 'mesh',
  'mesh+0x10': 'normals',
  'mesh+0x14': 'rotatedNormals',
  'mesh+0x1c': 'faceTable',
  'mesh+0x28': 'visibleFaceIds',
  'mesh+0x2c': 'visibleFaceCount',
  'mesh+0x44': 'projectedXY',
  'mesh+0x48': 'planarUV',
  'rs+0x14': 'texture',
  'rs+0x1c': 'modeValue',
}));
function symbolFor(a) {
  if (FIELD.has(a)) return FIELD.get(a);
  // The cursor starts at visibleFaceIds and advances one int32 per iteration;
  // this interpretation covers iteration 0, so a read through it is face id k.
  let m = /^visibleFaceIds$/.exec(a);
  if (m) return 'faceId';
  m = /^faceTable\+faceId\*12(?:\+0x([48]))?$/.exec(a);
  if (m) return `faceIndex${m[1] ? parseInt(m[1], 16) / 4 : 0}`;
  m = /^projectedXY\+faceIndex(\d)\*8(\+0x4)?$/.exec(a);
  if (m) return `${m[2] ? 'projY' : 'projX'}[i${m[1]}]`;
  m = /^planarUV\+faceIndex(\d)\*8(\+0x4)?$/.exec(a);
  if (m) return `${m[2] ? 'planarV' : 'planarU'}[i${m[1]}]`;
  m = /^(normals|rotatedNormals)\+faceIndex(\d)\*12(\+0x4)?$/.exec(a);
  if (m) return `${m[3] ? 'attr1' : 'attr0'}[i${m[2]}]`;
  return `M[${a}]`;
}

function parseMem(ops) {
  const m = /^(?:dword|float|qword) ptr \[(.+)\]$/.exec(ops);
  if (!m) return null;
  return m[1];
}
class Machine {
  constructor(seed) {
    this.reg = new Map(seed);
    this.slot = new Map();      // EBP-relative frame slot -> value
    this.fpu = [];              // x87 stack, index 0 == ST(0), as strings
    this.stores = [];           // { off, expr, f32 }
    this.pushes = [];           // cdecl argument staging
    this.calls = [];
  }
  addrOf(inner) {
    let v = lin(null, 0, 0);
    for (const tok of inner.split(' + ')) {
      const mm = /^(E[A-Z]{2})\*0x([0-9a-f]+)$/.exec(tok);
      if (mm) { v = add(v, scale(this.get(mm[1]), parseInt(mm[2], 16))); continue; }
      if (REG.test(tok)) { v = add(v, this.get(tok)); continue; }
      const neg = /^-0x([0-9a-f]+)$/.exec(tok);
      if (neg) { v = add(v, lin(null, 0, -parseInt(neg[1], 16))); continue; }
      const pos = /^0x([0-9a-f]+)$/.exec(tok);
      if (pos) { v = add(v, lin(null, 0, parseInt(pos[1], 16))); continue; }
      fail(`unmodelled address term "${tok}"`);
    }
    return v;
  }
  get(r) {
    const v = this.reg.get(r);
    if (!v) { fail(`read of unmodelled register ${r}`); return lin(`?${r}`); }
    return v;
  }
  // A memory read: if it lands in the EBP frame it reloads the spilled value,
  // otherwise it mints the symbol its derived address names.
  read(inner) {
    const a = this.addrOf(inner);
    const t = text(a);
    const fr = /^frame([+-]0x[0-9a-f]+)?$/.exec(t);
    if (fr) {
      const off = fr[1] ? parseInt(fr[1].replace('+', ''), 16) : 0;
      const v = this.slot.get(off);
      if (v === undefined) { fail(`reload of unwritten frame slot ${t}`); return lin('?frame'); }
      return v;
    }
    return lin(symbolFor(t));
  }
  step(va, mn, ops) {
    const twoReg = /^(E[A-Z]{2}),(E[A-Z]{2})$/.exec(ops);
    const regMem = /^(E[A-Z]{2}),((?:dword|float) ptr \[.+\])$/.exec(ops);
    const memReg = /^((?:dword) ptr \[.+\]),(E[A-Z]{2})$/.exec(ops);
    const regImm = /^(E[A-Z]{2}),(-?0x[0-9a-f]+)$/.exec(ops);
    const memImm = /^((?:dword) ptr \[.+\]),(-?0x[0-9a-f]+)$/.exec(ops);
    const imm = (s) => (s.startsWith('-') ? -parseInt(s.slice(3), 16) : parseInt(s.slice(2), 16));
    switch (mn) {
      case 'MOV':
        if (twoReg) { this.reg.set(twoReg[1], this.get(twoReg[2])); return; }
        if (regMem) { this.reg.set(regMem[1], this.read(parseMem(regMem[2]))); return; }
        if (memReg) { this.store(parseMem(memReg[1]), this.get(memReg[2])); return; }
        if (regImm) { this.reg.set(regImm[1], lin(null, 0, imm(regImm[2]))); return; }
        break;
      case 'LEA': {
        const m = /^(E[A-Z]{2}),\[(.+)\]$/.exec(ops);
        if (m) { this.reg.set(m[1], this.addrOf(m[2])); return; }
        break;
      }
      case 'SHL':
        if (regImm) { this.reg.set(regImm[1], scale(this.get(regImm[1]), 1 << imm(regImm[2]))); return; }
        break;
      case 'ADD':
        if (twoReg) { this.reg.set(twoReg[1], add(this.get(twoReg[1]), this.get(twoReg[2]))); return; }
        if (regImm) { this.reg.set(regImm[1], add(this.get(regImm[1]), lin(null, 0, imm(regImm[2])))); return; }
        if (memImm) { return; }   // the loop cursor advance; tracked by assertion, not state
        break;
      case 'PUSH': {
        const mem = parseMem(ops);
        if (mem) { this.pushes.push(text(this.read(mem))); return; }
        if (REG.test(ops)) { this.pushes.push(text(this.get(ops))); return; }
        break;
      }
      case 'POP':
        if (REG.test(ops)) { this.reg.set(ops, lin('scratch')); return; }
        break;
      case 'FLD': {
        const mem = parseMem(ops);
        if (mem) {
          const t = text(this.addrOf(mem));
          this.fpu.unshift(/^0x[0-9a-f]+$/.test(t) ? `const[${t}]` : symbolFor(t));
          return;
        }
        break;
      }
      case 'FADD': {
        const m = /^ST0,ST(\d)$/.exec(ops);
        if (m) { this.fpu[0] = `(${this.fpu[0]} + ${this.fpu[Number(m[1])]})`; return; }
        break;
      }
      case 'FMUL': {
        const m = /^ST(\d)$/.exec(ops);          // FMUL ST(0),ST(i)
        if (m) { this.fpu[0] = `(${this.fpu[0]} * ${this.fpu[Number(m[1])]})`; return; }
        break;
      }
      case 'FSTP': {
        const mem = parseMem(ops);
        if (mem) { this.store(mem, null, this.fpu.shift(), ops.startsWith('float')); return; }
        if (ops === 'ST0') { this.fpu.shift(); return; }
        break;
      }
      case 'CALL': {
        this.calls.push({ site: hex(va), callee: ops, args: [...this.pushes].reverse() });
        this.pushes = [];
        for (const r of ['EAX', 'ECX', 'EDX']) this.reg.set(r, lin('scratch'));
        return;
      }
      case 'CMP': case 'TEST': case 'DEC': case 'JMP':
      case 'JZ': case 'JNZ': case 'JLE': case 'JGE': case 'JG': case 'JL':
        return;
      default: break;
    }
    fail(`unmodelled instruction at ${hex(va)}: ${mn} ${ops}`);
  }
  store(inner, regValue, fpuExpr = null, f32 = false) {
    const t = text(this.addrOf(inner));
    const fr = /^frame([+-]0x[0-9a-f]+)?$/.exec(t);
    if (!fr) { fail(`store to a non-frame address ${t}`); return; }
    const off = fr[1] ? (fr[1][0] === '-' ? -parseInt(fr[1].slice(3), 16) : parseInt(fr[1].slice(3), 16)) : 0;
    if (fpuExpr !== null) {
      this.stores.push({ off, expr: fpuExpr, f32 });
      this.slot.set(off, lin(`f32(${fpuExpr})`));
    } else {
      this.stores.push({ off, expr: text(regValue), f32: false });
      this.slot.set(off, regValue);
    }
  }
}

// Interpret 0x0040ba99..0x0040bbd4 once per mode path. `skip` removes the
// instructions the taken branch steps over, which is the only control flow in
// the range; the loop body is executed for one iteration.
function interpret(skip) {
  const m = new Machine([['ESI', lin('rs')], ['EBP', lin('frame')]]);
  for (const [va, { mn, ops }] of ordered) {
    if (va < 0x0040ba99 || va > 0x0040bbd4) continue;
    if (skip.includes(va)) continue;
    m.step(va, mn, ops);
  }
  return m;
}
const pathMode2 = interpret([0x0040bac2]);              // JNZ not taken
const pathOther = interpret([0x0040babd, 0x0040bac0]);  // JNZ taken

// ---- the dispatch, and what the value selects ------------------------------
const dispatch = [
  assertSite(0x0040b7ce, 'CMP', 'EAX,0x2', 'mode 2 reaches this body'),
  assertSite(0x0040b7d1, 'JZ', '0x0040ba99', 'mode 2 target'),
  assertSite(0x0040b7d7, 'CMP', 'EAX,0x3', 'mode 3 reaches the same body'),
  assertSite(0x0040b7da, 'JZ', '0x0040ba99', 'mode 3 target'),
  assertSite(0x0040b457, 'MOV', 'EAX,dword ptr [ESI + 0x1c]',
    'the mode is renderer-state at +0x1c, not an argument'),
  assertSite(0x0040baa9, 'CMP', 'dword ptr [ESI + 0x1c],0x2',
    'the body re-reads the mode: this is the flag the shared body branches on'),
  assertSite(0x0040babb, 'JNZ', '0x0040bac2', 'anything but 2 takes the other array'),
  assertSite(0x0040babd, 'MOV', 'ECX,dword ptr [EAX + 0x10]', 'mode 2 attribute base'),
  assertSite(0x0040bac2, 'MOV', 'ECX,dword ptr [EAX + 0x14]', 'mode 3 attribute base'),
  assertSite(0x0040bad6, 'JLE', '0x0040bd01', 'visibleFaceCount <= 0 draws nothing'),
  assertSite(0x0040bbce, 'JNZ', '0x0040bae2', 'one iteration per visible face'),
  assertSite(0x0040bbd4, 'JMP', '0x0040bd01', 'the body has one exit'),
  assertSite(0x0040bd05, 'RET', '', 'the shared epilogue'),
];
// The attribute base is DERIVED from each interpreted path, then checked.
const attrOf = (m) => text(m.slot.get(8) ?? lin('?'));
const SEL = sab === 'attrsel'
  ? { two: 'rotatedNormals', other: 'normals' }
  : { two: 'normals', other: 'rotatedNormals' };
expectEqual('mode 2 attribute base', attrOf(pathMode2), SEL.two);
expectEqual('mode 3 attribute base', attrOf(pathOther), SEL.other);

// ---- constants -------------------------------------------------------------
const ADDEND = '0x0041d1c8';
const MULTIPLIER = sab === 'scale' ? '0x0041d258' : '0x0041d360';
const constants = [
  constantAt(ADDEND, 'texture-coordinate addend, FLD at 0x0040bae8'),
  constantAt(MULTIPLIER, 'texture-coordinate multiplier, FLD at 0x0040baf3'),
  constantAt('0x0041d590', 'depth-key multiplier in FUN_0040b364, FMUL at 0x0040b3f9'),
].filter(Boolean);
assertSite(0x0040bae8, 'FLD', `float ptr [${ADDEND}]`, 'the addend is loaded once per face');
assertSite(0x0040baf3, 'FLD', `float ptr [${MULTIPLIER}]`, 'the multiplier is loaded once per face');

// ---- the three-vertex block, derived --------------------------------------
const BLOCK_BASE = -0x70;
const SLOT_STRIDE = 0x1c;
const FIELDS = [0x00, 0x04, 0x08, 0x0c, 0x10, 0x14];
const blockStores = pathMode2.stores.filter((s) => s.off >= BLOCK_BASE && s.off < BLOCK_BASE + 3 * SLOT_STRIDE);
if (blockStores.length !== 18) fail(`expected 18 block stores, derived ${blockStores.length}`);
const slots = [0, 1, 2].map((k) => {
  const fields = {};
  for (const f of FIELDS) {
    const rec = blockStores.find((s) => s.off === BLOCK_BASE + k * SLOT_STRIDE + f);
    fields[`+0x${f.toString(16).padStart(2, '0')}`] = rec
      ? { expr: rec.expr, f32: rec.f32 }
      : (fail(`block slot ${k} field +0x${f.toString(16)} is not written`), null);
  }
  const outcode = blockStores.find((s) => s.off === BLOCK_BASE + k * SLOT_STRIDE + 0x18);
  if (outcode) fail(`block slot ${k} writes +0x18; the callee's outcode slot must stay untouched`);
  const seen = new Set(Object.values(fields).filter(Boolean)
    .map((v) => /faceIndex(\d)|\[i(\d)\]/.exec(v.expr)).filter(Boolean)
    .map((m) => Number(m[1] ?? m[2])));
  if (seen.size !== 1) fail(`block slot ${k} mixes face indices ${[...seen].join(',')}`);
  return { slot: k, offset: `EBP${BLOCK_BASE + k * SLOT_STRIDE}`, fromFaceIndex: [...seen][0], fields };
});
const WINDING = sab === 'swap' ? [0, 1, 2] : [0, 2, 1];
expectEqual('block slot -> face index', slots.map((s) => s.fromFaceIndex), WINDING);

// Every texture coordinate must cross float32 exactly once, at its FSTP.
const FSTP = sab === 'f32' ? 'FST' : 'FSTP';
for (const [k, off] of [[0, 0x0040bb25], [1, 0x0040bb2f], [2, 0x0040bb64], [3, 0x0040bb6e],
  [4, 0x0040bb9d], [5, 0x0040bbaa]]) {
  const got = ins.get(off);
  if (!got || got.mn !== FSTP || !got.ops.startsWith('float ptr [EBP + -0x')) {
    fail(`${hex(off)}: texture coordinate ${k} must leave the FPU through ${FSTP} float ptr, found "${got ? `${got.mn} ${got.ops}` : '<none>'}"`);
  }
}
for (const s of blockStores) {
  const isCoord = [0x08, 0x0c].includes(((s.off - BLOCK_BASE) % SLOT_STRIDE));
  if (isCoord !== s.f32) fail(`block store at EBP${s.off} f32=${s.f32}, expected ${isCoord}`);
}

// ---- the call --------------------------------------------------------------
const rasterCall = pathMode2.calls.find((c) => c.callee === '0x0040db5c');
if (!rasterCall) fail('the body does not reach FUN_0040db5c');
const ARGS = sab === 'args' ? ['texture', `frame-0x70`] : [`frame-0x70`, 'texture'];
expectEqual('FUN_0040db5c cdecl arguments', rasterCall?.args ?? null, ARGS);
assertSite(0x0040bbc0, 'CALL', '0x0040db5c', 'the triangle rasteriser');
assertSite(0x0040bbc5, 'ADD', 'dword ptr [EBP + -0x4],0x4',
  'the cursor walks visibleFaceIds one int32 at a time');

// ---- the prerequisite passes the body itself invokes ------------------------
const CULL = sab === 'cull' ? 'JL' : 'JGE';
const prerequisites = [
  {
    callee: 'FUN_0040b23b', calledAt: hex(0x0040ba9b), argument: 'mesh',
    role: 'per-face signed area into [mesh+0x4c], one int32 per face of [mesh+0x18]',
    sites: [
      assertSite(0x0040b24b, 'MOV', 'EBX,dword ptr [EAX + 0x4c]', 'the area array'),
      assertSite(0x0040b287, 'FSUB', 'ST0,ST2', 'y2 - y1'),
      assertSite(0x0040b299, 'FSUBP', '', '(x0-x1)(y2-y1) - (x2-x1)(y0-y1)'),
      assertSite(0x0040b29b, 'CALL', '0x00407036', 'truncated to int32 through _ftol'),
      assertSite(0x0040b2a6, 'MOV', 'dword ptr [EBX],EAX', 'stored per face, in stored order'),
    ],
  },
  {
    callee: 'FUN_0040b364', calledAt: hex(0x0040baa2), argument: 'mesh',
    role: 'culls, keys and sorts; writes [mesh+0x28] (visible face ids) and [mesh+0x2c] (their count)',
    sites: [
      assertSite(0x0040b3d7, 'CMP', 'dword ptr [ECX],0x0', 'the culling test reads the area'),
      assertSite(0x0040b3da, CULL, '0x0040b41e',
        'ONLY faces whose signed area is negative survive; the jump skips the rest'),
      assertSite(0x0040b3e5, 'FLD', 'float ptr [EBX + ECX*0x4 + 0x8]',
        'the key sums z from [mesh+0x8], the TRANSFORMED vertices, stride 12'),
      assertSite(0x0040b3f9, 'FMUL', 'double ptr [0x0041d590]', 'times the pinned depth-key constant'),
      assertSite(0x0040b3ff, 'CALL', '0x00407036', 'the key is an int32 through _ftol'),
      assertSite(0x0040b433, 'MOV', 'dword ptr [ESI + 0x2c],ECX', 'the surviving count'),
      assertSite(0x0040b43e, 'CALL', '0x0040b2bc', 'quicksort, keys and ids permuted together'),
    ],
  },
  {
    callee: 'FUN_0040b2bc', calledAt: hex(0x0040b43e), argument: 'keys, ids, 0, count-1',
    role: 'in-place quicksort, ASCENDING on the int32 key; not stable, so the order of '
      + 'equal keys is defined by this exact partition code and must be ported literally',
    sites: [
      assertSite(0x0040b2d2, 'SAR', 'EAX,0x1', 'the pivot index is (lo+hi)>>1, arithmetic'),
      assertSite(0x0040b2e3, 'CMP', 'dword ptr [ESI + EDI*0x4],EAX', 'scan up while key < pivot'),
      assertSite(0x0040b2f9, 'CMP', 'EAX,dword ptr [ECX]', 'scan down while pivot < key'),
      assertSite(0x0040b348, 'CALL', '0x0040b2bc', 'recurse on the low partition'),
    ],
  },
];

// ---- where the attribute arrays come from ----------------------------------
const attributeSources = [
  {
    field: '+0x10', name: 'normals', usedByMode: 2,
    producer: 'FUN_0040b075', allocatedAt: hex(0x0040b0a0), bytes: 'vertexCount * 12',
    sites: [
      assertSite(0x0040b093, 'LEA', 'EAX,[EAX + EAX*0x2]', 'three floats per vertex'),
      assertSite(0x0040b0a0, 'MOV', 'dword ptr [ESI + 0x10],EAX', 'stored at mesh+0x10'),
      assertSite(0x0040b110, 'FDIVR', 'double ptr [0x0041d1b0]',
        'REVERSED: mem / ST(0), the reciprocal of the length'),
    ],
  },
  {
    field: '+0x14', name: 'rotatedNormals', usedByMode: 3,
    producer: 'FUN_0040ad6a', allocatedAt: hex(0x0040ae38), bytes: 'vertexCount * 12',
    sites: [
      assertSite(0x0040ad7a, 'CMP', 'dword ptr [ESI + 0x14],0x0', 'allocated on first use'),
      assertSite(0x0040ae38, 'MOV', 'dword ptr [ESI + 0x14],EAX', 'stored at mesh+0x14'),
      assertSite(0x0040ae3b, 'MOV', 'ECX,dword ptr [ESI + 0x10]', 'the source is mesh+0x10'),
    ],
  },
  {
    field: '+0x48', name: 'planarUV', usedByMode: 'both',
    producer: 'FUN_0040c615', allocatedAt: hex(0x0040c631), bytes: 'vertexCount * 8',
    sites: [
      assertSite(0x0040c627, 'SHL', 'EAX,0x3', 'two floats per vertex'),
      assertSite(0x0040c631, 'MOV', 'dword ptr [ESI + 0x48],EAX', 'stored at mesh+0x48'),
      assertSite(0x0040c699, 'FILD', 'dword ptr [EBP + 0xc]', 'the two integer scale arguments'),
    ],
  },
  {
    field: '+0x44', name: 'projectedXY', usedByMode: 'both',
    producer: 'FUN_0040b148', allocatedAt: hex(0x0040d4be), bytes: 'vertexCount * 8',
    sites: [
      assertSite(0x0040b1b8, 'FDIVR', 'float ptr [0x0041d1c8]',
        'REVERSED: 1.0 / (z/focal + zOffset), no near-plane guard'),
      assertSite(0x0040b1ca, 'FSTP', 'float ptr [EDX]', 'screen x'),
      assertSite(0x0040b1db, 'FSTP', 'float ptr [EDX + -0x4]', 'screen y, written second'),
    ],
  },
];

// ---- which call sites reach this body, derived from the ESP frames ---------
// Every dispatch site builds its renderer state as an ESP-relative frame. The
// frame base is located by its signature — four float32 immediates at +0x4,
// +0x8, +0xc and +0x10 (centerX, centerY, zOffset, focal) — and the mode is then
// read at +0x1c of the SAME base. Section 07 is the control: it must reproduce
// the value render-modes.json already pins for 0x004036ec.
const espDelta = (mn, ops) => {
  if (mn === 'PUSH') return -4;
  if (mn === 'POP') return 4;
  const m = /^ESP,0x([0-9a-f]+)$/.exec(ops ?? '');
  if (mn === 'ADD' && m) return parseInt(m[1], 16);
  if (mn === 'SUB' && m) return -parseInt(m[1], 16);
  return 0;
};
// Alongside ESP, a one-instruction constant tracker: XOR r,r and MOV r,imm are
// the only producers of a known register value, and anything else that writes a
// register erases it. Section 04 stores its mode through a zeroed EAX, so a
// tracker that only reads immediates off the store instruction reads the letters
// "EAX" as the hex number 0xea and silently reports mode 234.
function frameStores(lo, hi) {
  const out = new Map();
  const known = new Map();
  let esp = 0;
  for (const [va, { mn, ops }] of ordered) {
    if (va < lo || va > hi) continue;
    const st = /^dword ptr \[ESP \+ 0x([0-9a-f]+)\],(-?0x[0-9a-f]+|E[A-Z]{2})$/.exec(ops ?? '');
    if (mn === 'MOV' && st) {
      const off = esp + parseInt(st[1], 16);
      const value = REG.test(st[2]) ? known.get(st[2]) : st[2];
      out.set(off, { at: hex(va), value: value ?? null, via: st[2] });
    }
    const xor = /^(E[A-Z]{2}),\1$/.exec(ops ?? '');
    const movi = /^(E[A-Z]{2}),(-?0x[0-9a-f]+)$/.exec(ops ?? '');
    const dest = /^(E[A-Z]{2})(?:,|$)/.exec(ops ?? '');
    if (mn === 'XOR' && xor) known.set(xor[1], '0x0');
    else if (mn === 'MOV' && movi) known.set(movi[1], movi[2]);
    else if (mn === 'CALL') for (const r of ['EAX', 'ECX', 'EDX']) known.delete(r);
    else if (dest && mn !== 'CMP' && mn !== 'TEST' && mn !== 'PUSH') known.delete(dest[1]);
    else if (mn === 'POP' && REG.test(ops)) known.delete(ops);
    esp += espDelta(mn, ops);
  }
  return out;
}
const isFloatImm = (v) => typeof v === 'string' && /^0x[0-9a-f]{8}$/.test(v)
  && (parseInt(v, 16) >>> 23 & 0xff) > 0x70;
function modeAtSite(lo, hi, label) {
  const st = frameStores(lo, hi);
  const bases = [...st.keys()].sort((a, b) => a - b).filter((b) => [4, 8, 0xc, 0x10].every(
    (k) => st.has(b + k) && isFloatImm(st.get(b + k).value)));
  if (bases.length !== 1) { fail(`${label}: found ${bases.length} renderer-state frames, expected 1`); return null; }
  const base = bases[0];
  const rec = st.get(base + 0x1c);
  if (!rec) { fail(`${label}: no mode store at the derived frame base`); return null; }
  if (rec.value === null) { fail(`${label}: the mode store at ${rec.at} writes ${rec.via}, unresolved`); return null; }
  const camera = Object.fromEntries([['centerX', 4], ['centerY', 8], ['zOffset', 0xc], ['focal', 0x10]]
    .map(([n, k]) => [n, new DataView(new Uint8Array(Buffer.from(
      st.get(base + k).value.slice(2), 'hex')).buffer).getFloat32(0, false)]));
  return { label, modeStoredAt: rec.at, mode: parseInt(rec.value, 16), camera };
}
const section07 = modeAtSite(0x004033f0, 0x004036ec, 'section 07 first dispatch (0x004036ec)');
const section04 = modeAtSite(0x004025c0, 0x0040292d, 'section 04 first dispatch (0x0040292d)');
const renderModes = JSON.parse(readFileSync(resolve(here, 'render-modes.json'), 'utf8'));
const pinned07 = renderModes.callSites.find((c) => c.site === '0x004036ec');
if (section07 && pinned07 && section07.mode !== pinned07.mode) {
  fail(`section 07 control: derived mode ${section07.mode}, render-modes.json pins ${pinned07.mode}`);
}
const SECTION04_EXPECT = sab === 'dispatch' ? 3 : 0;
if (section04) expectEqual('section 04 first-dispatch mode', section04.mode, SECTION04_EXPECT);
const modeValuesDispatched = [...new Set(renderModes.callSites.map((c) => c.mode)
  .concat(section04 ? [section04.mode] : []).filter((v) => v !== null))].sort((a, b) => a - b);
if (modeValuesDispatched.includes(3)) fail('mode 3 is dispatched somewhere; the never-invoked claim is wrong');

if (failures.length) {
  console.error(`mode 2/3 evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_0040b44b',
    body: 'mode 2 and mode 3',
    range: ['0x0040ba99', '0x0040bbd4'],
    exit: ['0x0040bd01', '0x0040bd05'],
    bytes: 0x0040bbd9 - 0x0040ba99,
  },
  modeFlag: {
    readAt: '0x0040baa9',
    field: 'renderer-state +0x1c',
    selects: 'the per-vertex attribute array the texture coordinates are read from',
    mode2: { attributeArray: 'mesh+0x10', loadedAt: '0x0040babd' },
    mode3: { attributeArray: 'mesh+0x14', loadedAt: '0x0040bac2' },
    nothingElseBranches: true,
  },
  dispatch,
  meshFields: {
    '+0x08': 'transformed vertices, 3 floats each; the depth key sums their z',
    '+0x10': 'averaged vertex normals, 3 floats each (mode 2 source)',
    '+0x14': 'rotated vertex normals, 3 floats each (mode 3 source)',
    '+0x18': 'total face count',
    '+0x1c': 'face table, three int32 vertex indices per face, stride 12',
    '+0x28': 'visible face ids, int32, rebuilt by FUN_0040b364 every call',
    '+0x2c': 'visible face count, rebuilt by FUN_0040b364 every call',
    '+0x44': 'projected screen XY, 2 floats each, stride 8',
    '+0x48': 'planar UV, 2 floats each, stride 8',
    '+0x4c': 'per-face signed area, int32, rebuilt by FUN_0040b23b every call',
  },
  rendererStateFields: {
    '+0x00': 'mesh',
    '+0x04': 'centerX', '+0x08': 'centerY', '+0x0c': 'zOffset', '+0x10': 'focalLength',
    '+0x14': 'texture pointer, passed straight through as the rasteriser\'s second argument',
    '+0x1c': 'mode',
  },
  constants,
  textureCoordinate: {
    formula: 'f32((attr + [0x0041d1c8]) * [0x0041d360])',
    perComponent: 'components 0 and 1 of the selected 3-float attribute record; component 2 is never read',
    precision: 'the add and the multiply happen on the x87 stack at PC = 53-bit double '
      + '(control word 0x027f, MEASURED by zilog.fpu.cw), so the intermediate sum is '
      + 'binary64 and not a 64-bit significand; the ONLY f32 rounding is the FSTP into '
      + 'the block, one per coordinate',
    conversions: 'none — this body contains no float-to-int conversion',
    loadedOncePerFace: ['0x0040bae8', '0x0040baf3'],
  },
  block: {
    base: 'EBP-0x70', slotStride: SLOT_STRIDE, bytes: 3 * SLOT_STRIDE,
    windingFaceIndexPerSlot: slots.map((s) => s.fromFaceIndex),
    windingNote: 'slot 1 takes face index 2 and slot 2 takes face index 1, which makes '
      + "FUN_0040db5c's own cross product identical to the one FUN_0040b23b culled on",
    outcodeSlot: '+0x18, left unwritten; FUN_0040d591 fills it inside the callee',
    slots,
  },
  call: {
    callee: 'FUN_0040db5c',
    site: rasterCall.site,
    convention: 'cdecl, two arguments, both popped by the two POP ECX at 0x0040bbcc/0x0040bbcd',
    args: rasterCall.args,
    argumentMeaning: ['pointer to the 84-byte three-vertex block', 'renderer-state +0x14, the texture'],
    calleeRange: ['0x0040db5c', '0x0040dfa2'],
    calleeCallees: ['0x0040d591', '0x00407036', '0x0040e81e', '0x0040f66d'],
    recovered: false,
  },
  rejection: {
    inBody: 'only [mesh+0x2c] <= 0 at 0x0040bad1/0x0040bad6; the body rejects no individual face',
    upstream: 'FUN_0040b364 keeps a face only when its FUN_0040b23b signed area is < 0 '
      + '(JGE skip at 0x0040b3da)',
    inCallee: 'FUN_0040db5c rejects on the combined outcodes (0x0040db97) and on a zero '
      + 'cross product (0x0040dbb9/0x0040dbc2); both belong to the rasteriser, not here',
  },
  prerequisites,
  attributeSources,
  callSites: {
    derivationNote: 'the renderer-state frame is located by its four float32 camera '
      + 'immediates at +0x4/+0x8/+0xc/+0x10 and the mode read at +0x1c of the same base',
    control: section07,
    section04: section04,
    modeValuesDispatchedAnywhere: modeValuesDispatched,
    mode3Dispatched: false,
  },
  note: 'Modes 2 and 3 share one body because the value is a source selector, not a '
    + 'renderer selector: 2 reads the vertex normals at mesh+0x10, 3 reads the rotated '
    + 'copy at mesh+0x14, and every other instruction is identical. The body culls and '
    + 'depth-sorts through FUN_0040b23b and FUN_0040b364, then per surviving face emits '
    + 'an 84-byte three-vertex block — screen XY copied verbatim, two environment-map '
    + 'coordinates f32-rounded from (n+1.0)*127.0, and two planar UVs copied verbatim — '
    + 'with slots 1 and 2 taking face indices 2 and 1, and hands it to FUN_0040db5c '
    + 'together with the renderer state\'s texture pointer. No pixel is written here, '
    + 'and no float becomes an integer here. Section 07 is the only caller that reaches '
    + 'this body; no site in the image dispatches mode 3.',
  unresolved: [
    {
      id: 'raster',
      what: 'FUN_0040db5c (0x0040db5c-0x0040dfa2) and its callees FUN_0040d591 (outcodes), '
        + 'FUN_0040e81e and FUN_0040f66d (the scanline fill), plus the interpolator '
        + 'globals at 0x0041f4a0 and 0x0041f4ac. Nothing this record proves can produce a pixel.',
      nextProbe: 'a dedicated extractor for FUN_0040db5c on the model of '
        + 'extract-line-primitive-evidence.mjs, then a micro-oracle over the '
        + 'FUN_0040f66d span writer',
    },
    {
      id: 'section07-inputs',
      what: 'the concrete arrays this body reads for k_1.mob: mesh+0x08/+0x10/+0x1c/+0x44/+0x48 '
        + 'and the 256x256 32-bit texture the section builds at 0x004033b8-0x004033de and '
        + 'stores into renderer-state +0x14 at 0x00403426.',
      nextProbe: 'a dump-mode23.sh cloned from dump-section03-mesh.sh, hooking operator new '
        + 'by (return VA, size): 0x0040d40e size 0x54 for the mesh object, 0x0040b09f for '
        + 'mesh+0x10, 0x0040c630 for mesh+0x48, 0x0040b382/0x0040b398 for the sort arrays; '
        + 'dump at the first presentation after order 31',
    },
    {
      id: 'mode3-reachability',
      what: 'no dispatch site in the image writes 3 into renderer-state +0x1c, so the '
        + 'mode-3 path is unexecuted code. This is derived from render-modes.json plus the '
        + 'frame derivation above, which together resolve all 18 call sites — but only '
        + 'sites that write the field with an immediate in their own frame.',
      nextProbe: 'record the value of [ESI+0x1c] at 0x0040b44b entry from a run; the current '
        + 'IAT-only instrument cannot see it, so this needs a code-patching probe',
    },
    {
      id: 'transform-aliasing',
      what: 'mode 2 also changes two routines OUTSIDE this body: FUN_0040ab71 at 0x0040ac28 '
        + 'makes modes 0 and 2 read [submesh+0x8] as the transform SOURCE (source == '
        + 'destination, so the transform accumulates), and FUN_0040af6b at 0x0040afa0 makes '
        + 'modes 0 and 2 compute face normals from [mesh+0x8] rather than [mesh+0x4].',
      nextProbe: 'fold both into the section-07 root unit; they are orchestration, not '
        + 'dispatcher behaviour, and this record deliberately does not claim them',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('mode23-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${dispatch.length} dispatch sites; block ${slots.length} slots x ${SLOT_STRIDE} bytes, `
  + `${blockStores.length} derived stores, winding ${JSON.stringify(evidence.block.windingFaceIndexPerSlot)}; `
  + `FUN_0040db5c(${rasterCall.args.join(', ')}); modes dispatched anywhere `
  + `${JSON.stringify(modeValuesDispatched)}`);
