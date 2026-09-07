#!/usr/bin/env node
// Extract the mesh dispatcher's mode-1 body, FUN_0040b44b @ 0x0040bbd9.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-mode1-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  the instruction sites of dispatch body 0x0040bbd9-0x0040bd05, and
//             the per-triangle argument record it builds, derived by abstract
//             interpretation of that range rather than transcribed.
// UNITS       record fields 0 and 1 are screen-space f32 COPIED BIT-FOR-BIT from
//             the projected point array (no arithmetic); fields 2 and 3 are f32
//             in [0,254] for a normal component in [-1,1] — a 256x256 texture
//             coordinate, not a pixel and not a colour.
//
// WHAT IT IS. Body 0x0040bbd9 is reached by mode value 1 AND by mode value 0:
// the chain at 0x0040b7bd is `TEST EAX,EAX / JZ 0x0040bbd9` before
// `CMP EAX,1 / JZ 0x0040bbd9`. render-modes.json misses value 0 because its
// walker only matches `CMP EAX,<imm>`; the body itself re-reads the mode at
// 0x0040bbe9 to tell the two apart. That is the same "the value carries a flag
// the body reads separately" shape PIPELINE.md already records for values 2/3.
//
// It culls and sorts (FUN_0040b23b then FUN_0040b364), then walks the sorted
// visible-face list at [mesh+0x28] and, per face, fills three 20-byte vertex
// records and hands their base to a rasteriser. Each record is
//   +0x0  dword  projected x, copied from [mesh+0x44][v*8+0]     — bit copy
//   +0x4  dword  projected y, copied from [mesh+0x44][v*8+4]     — bit copy
//   +0x8  f32    (n.x + 1.0) * 127.0                             — FSTP dword
//   +0xc  f32    (n.y + 1.0) * 127.0                             — FSTP dword
//   +0x10 dword  NOT written here; the callee's clip outcode
// and n is [mesh+0x14] for mode 1, [mesh+0x10] for mode 0.
//
// THE WINDING IS REVERSED. The three records are filled from face indices
// i0, i2, i1 — record slot 1 takes the face's THIRD index and slot 2 its
// SECOND. That is derived here from the frame-slot offsets the body writes
// (-0x58, -0x44, -0x30 = stride 20), not read off the source order, because
// reading it off the source order is exactly how a port ends up with every
// triangle's parameter interpolation mirrored while the silhouette still looks
// right.
//
// TWO f32 BOUNDARIES PER VERTEX, AND ONLY TWO. The 1.0 add and 127.0 multiply
// happen in the x87 register (the two constants sit in ST1/ST2 across the whole
// loop, loaded once at 0x0040bc1c and reloaded after every call at 0x0040bce3),
// and only the FINAL product is rounded, by FSTP dword. A port that rounds the
// sum to f32 first differs in the last bit for a large fraction of vertices.
//
// SUBMODE 1 DRAWS NOTHING. [descriptor+0x20] selects the rasteriser:
// 0 -> FUN_0040d5dc, 1 -> 0x0040dfa3, anything else -> no call at all. The byte
// at 0x0040dfa3 is a lone C3, one byte before FUN_0040dfa4's PUSH EBP, so the
// submode-1 call returns immediately. This is asserted from the PE bytes and by
// deriving the callee's arity from its own frame reads (zero), never from the
// symbol name — reading it as "FUN_0040dfa4, off by one" would put a second
// rasteriser into the port that the executable does not run.
//
// PAIRING AND COVERAGE  every frame slot the body writes in one loop iteration
//             is accounted for: 12 writes, three records of four fields, no
//             leftovers and no unwritten field except +0x10. The 20-byte stride
//             is cross-checked against the CALLEE, which addresses its second
//             and third vertex as [arg+0x14] and [arg+0x28], and field roles 0/1
//             are cross-checked against FUN_0040d591, which clips on [rec] and
//             [rec+0x4]. The two constants are read from the PE, not the asm.
// VALIDATION  ZILOG_MODE1_SABOTAGE=winding claims the natural face order
//             i0,i1,i2; =normals claims mode 1 reads [mesh+0x10]; =stride claims
//             a 16-byte record; =submode claims submode 1 calls FUN_0040dfa4;
//             =bias claims the additive constant is 0.0; =f32 claims the
//             coordinate leaves the register by FST (no pop, no rounding).
//             =winding and =normals ALSO re-measure against the runtime dump, so
//             they fail twice: once against the disassembly and once against the
//             executable's own bits. Each must make --check exit 1.
// FALSE FINDING PREVENTED  a port that reads the record as {x, y, u, v} in face
//             order. It produces the same silhouette, the same face count, the
//             same fill rate and a texture that is mirrored across the triangle
//             — a defect no draw-count or bounding-box gate can see.
// LIMITATIONS  the rasterisers themselves (FUN_0040d5dc, FUN_0040eeac) are NOT
//             recovered here, so this record does not say what the pair at +0x8
//             indexes or how spans are filled. Neither the cull/sort callees
//             (FUN_0040b23b, FUN_0040b364) nor the normal generators
//             (FUN_0040b075, FUN_0040ad6a) are asserted beyond their call sites
//             and the fields they write. The caller-side facts — that section 05
//             is the only mode-1 call site and passes submode 0 — are recorded
//             as cross-references, not derived here.
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'mode1-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_MODE1_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'winding', 'normals', 'stride', 'submode', 'bias', 'f32']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`mode1: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`mode1: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${v.toString(16).padStart(8, '0')}`;
const failures = [];

// ---- PE addressing --------------------------------------------------------
const peOffset = exe.readUInt32LE(0x3c);
const optionalHeaderSize = exe.readUInt16LE(peOffset + 20);
const imageBase = exe.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const sections = [];
for (let i = 0; i < exe.readUInt16LE(peOffset + 6); i += 1) {
  const at = sectionTable + i * 40;
  sections.push({
    address: imageBase + exe.readUInt32LE(at + 12),
    size: Math.max(exe.readUInt32LE(at + 8), exe.readUInt32LE(at + 16)),
    fileOffset: exe.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const s = sections.find((c) => address >= c.address && address + size <= c.address + c.size);
  if (!s) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return s.fileOffset + address - s.address;
}
function readFloat(address, expected, why) {
  const value = exe.readFloatLE(fileOffsetFor(address, 4));
  if (!Object.is(value, expected)) {
    failures.push(`${hex(address)}: pinned as ${expected}, PE holds ${value} (${why})`);
  }
  return { address: hex(address), type: 'float', value, why };
}
const byteAt = (address) => exe[fileOffsetFor(address, 1)];

// ---- instruction stream and function boundaries ---------------------------
const insLine = /^([0-9a-f]{8})\s+[0-9a-f]+\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const header = /^\/\/ ==== (FUN_[0-9a-f]{8}) @ ([0-9a-f]{8}) ====$/;
const ins = new Map();
const ordered = [];
const functions = [];
for (const raw of asm.split('\n')) {
  const t = raw.trim();
  const h = header.exec(t);
  if (h) { functions.push({ name: h[1], start: parseInt(h[2], 16) }); continue; }
  const m = insLine.exec(t);
  if (!m) continue;
  const e = { va: parseInt(m[1], 16), mn: m[2], ops: m[3].trim() };
  ins.set(e.va, e);
  ordered.push(e);
}
ordered.sort((a, b) => a.va - b.va);
functions.sort((a, b) => a.start - b.start);
for (let i = 0; i < functions.length; i += 1) {
  functions[i].end = i + 1 < functions.length ? functions[i + 1].start : Infinity;
}
const functionAt = (va) => functions.find((f) => f.start === va);

function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}

// A callee's ARITY is derived from the frame offsets it reads, never from a
// name or a call site: 0x0040dfa3 is a one-byte RET whose "name" in Ghidra is
// one byte away from a real 72-instruction rasteriser.
function calleeArity(start) {
  const fn = functionAt(start);
  if (!fn) { failures.push(`${hex(start)}: no function header in the disassembly`); return null; }
  let max = 0;
  for (const e of ordered) {
    if (e.va < fn.start || e.va >= fn.end) continue;
    for (const m of e.ops.matchAll(/\[EBP \+ 0x([0-9a-f]+)\]/g)) {
      const off = parseInt(m[1], 16);
      if (off >= 8) max = Math.max(max, (off - 8) / 4 + 1);
    }
  }
  return { name: fn.name, range: [hex(fn.start), hex(fn.end - 1)],
    bytes: fn.end === Infinity ? null : fn.end - fn.start, arity: max };
}

// ---- the dispatch edges that reach this body ------------------------------
const BODY = 0x0040bbd9;
const BODY_END = 0x0040bd06;                      // one past the RET
const dispatch = [
  assertSite(0x0040b457, 'MOV', 'EAX,dword ptr [ESI + 0x1c]',
    'the mode is descriptor state, read once at entry'),
  assertSite(0x0040b7bd, 'TEST', 'EAX,EAX', 'value 0 is tested by TEST, not by CMP'),
  assertSite(0x0040b7bf, 'JZ', hex(BODY), 'mode 0 reaches this body'),
  assertSite(0x0040b7c5, 'CMP', 'EAX,0x1', 'value 1'),
  assertSite(0x0040b7c8, 'JZ', hex(BODY), 'mode 1 reaches the SAME body'),
  assertSite(0x0040bbe9, 'CMP', 'dword ptr [ESI + 0x1c],0x0',
    'the body re-reads the mode to separate 0 from 1'),
];

// ---- constants ------------------------------------------------------------
const BIAS_ADDR = 0x0041d1c8;
const SCALE_ADDR = 0x0041d360;
const bias = readFloat(BIAS_ADDR, sab === 'bias' ? 0 : 1, 'the additive term, ST2 for the whole loop');
const scale = readFloat(SCALE_ADDR, 127, 'the multiplicative term, ST1 for the whole loop');

// ---- abstract interpretation of the body ----------------------------------
// Values are affine expressions over opaque symbols: { c, t: {sym: coef} }.
const V = (c = 0, t = {}) => ({ c, t });
const sym = (s) => V(0, { [s]: 1 });
const add = (a, b) => {
  const t = { ...a.t };
  for (const [k, v] of Object.entries(b.t)) { t[k] = (t[k] ?? 0) + v; if (!t[k]) delete t[k]; }
  return V(a.c + b.c, t);
};
const scaleV = (a, k) => {
  const t = {};
  for (const [s, v] of Object.entries(a.t)) if (v * k) t[s] = v * k;
  return V(a.c * k, t);
};
const isInt = (a) => Object.keys(a.t).length === 0;
const canon = (a) => {
  const parts = Object.keys(a.t).sort().map((s) => (a.t[s] === 1 ? s : `${a.t[s]}*${s}`));
  const body = parts.join('+');
  if (!a.c) return body || '0x0';
  const c = a.c < 0 ? `-0x${(-a.c).toString(16)}` : `+0x${a.c.toString(16)}`;
  return body ? `${body}${c}` : c.replace(/^\+/, '');
};

// NAMES only LABEL an address the interpreter reached; it never decides which
// address is read. CONCRETE gives the three path selectors a value so the
// branches resolve.
const NAMES = {
  R: 'M',
  'R+0x14': 'R.rasterArg',
  'R+0x1c': 'R.mode',
  'R+0x20': 'R.submode',
  'M+0x10': 'M.normalsObject',
  'M+0x14': 'M.normalsRotated',
  'M+0x1c': 'M.faceTable',
  'M+0x28': 'M.visibleList',
  'M+0x2c': 'M.visibleCount',
  'M+0x44': 'M.projected',
  'M.visibleList': 'face',
  'M.faceTable+12*face': 'i0',
  'M.faceTable+12*face+0x4': 'i1',
  'M.faceTable+12*face+0x8': 'i2',
};
const GLOBALS = {};
const MEMOP = /^(?:(dword|float) ptr )?\[(.+)\]$/;
const REGS = new Set(['EAX', 'EBX', 'ECX', 'EDX', 'ESI', 'EDI', 'EBP', 'ESP']);

function interpret({ mode, submode, visible }) {
  const CONCRETE = { 'R.mode': mode, 'R.submode': submode, 'M.visibleCount': visible };
  const regs = { ESI: sym('R'), EBP: sym('FRAME') };
  const frame = new Map();
  const writes = [];
  const fpu = [];
  const pending = [];
  const calls = [];
  const constLoads = [];
  let flags = null;
  let va = BODY;
  let steps = 0;

  const operand = (s) => {
    if (/^0x[0-9a-f]+$/.test(s)) return V(parseInt(s, 16));
    if (/^-0x[0-9a-f]+$/.test(s)) return V(-parseInt(s.slice(1), 16));
    if (REGS.has(s)) return regs[s] ?? sym(`?${s}`);
    const m = MEMOP.exec(s);
    if (m) return load(address(m[2]));
    throw new Error(`${hex(va)}: unhandled operand "${s}"`);
  };
  const address = (inner) => {
    let acc = V(0);
    for (const term of inner.split(' + ')) {
      const mul = /^([A-Z]{3})\*0x([0-9a-f]+)$/.exec(term);
      if (mul) { acc = add(acc, scaleV(regs[mul[1]] ?? sym(`?${mul[1]}`), parseInt(mul[2], 16))); continue; }
      if (REGS.has(term)) { acc = add(acc, regs[term] ?? sym(`?${term}`)); continue; }
      if (/^-?0x[0-9a-f]+$/.test(term)) { acc = add(acc, operand(term)); continue; }
      throw new Error(`${hex(va)}: unhandled address term "${term}" in "${inner}"`);
    }
    return acc;
  };
  const frameKey = (a) => {
    if (a.t.FRAME !== 1 || Object.keys(a.t).length !== 1) return null;
    return a.c < 0 ? `EBP-0x${(-a.c).toString(16)}` : `EBP+0x${a.c.toString(16)}`;
  };
  const load = (a) => {
    const fk = frameKey(a);
    if (fk) return frame.get(fk) ?? sym(`*(${fk})`);
    if (isInt(a)) {
      constLoads.push(hex(a.c));
      // Label the two loop constants by the value the PE actually holds, so the
      // derived formula cannot read better than the bytes do.
      const k = GLOBALS[hex(a.c)];
      return sym(k === undefined ? `*(${hex(a.c)})` : k);
    }
    const key = canon(a);
    const name = NAMES[key];
    if (name && name in CONCRETE) return V(CONCRETE[name]);
    return sym(name ?? `*(${key})`);
  };
  const store = (a, value, how) => {
    const fk = frameKey(a);
    if (!fk) throw new Error(`${hex(va)}: store to a non-frame address ${canon(a)}`);
    frame.set(fk, value);
    writes.push({ at: fk, offset: a.c, value, how, site: hex(va) });
  };
  const fname = (v) => (isInt(v) ? String(v.c) : canon(v));

  while (va < BODY_END) {
    const e = ins.get(va);
    if (!e) throw new Error(`${hex(va)}: no instruction`);
    if (steps += 1, steps > 4000) throw new Error('interpreter did not terminate');
    const next = ordered[ordered.findIndex((x) => x.va === va) + 1]?.va;
    let jump = null;
    const [dst, src] = e.ops.split(',').length > 1 && !e.ops.startsWith('[')
      ? [e.ops.slice(0, e.ops.indexOf(',')), e.ops.slice(e.ops.indexOf(',') + 1)]
      : [e.ops, null];

    switch (e.mn) {
      case 'PUSH': pending.unshift(operand(e.ops)); break;
      case 'POP': pending.shift(); break;
      case 'MOV': {
        const value = operand(src);
        if (REGS.has(dst)) regs[dst] = value;
        else store(address(MEMOP.exec(dst)[2]), value, 'MOV dword (bit copy)');
        break;
      }
      case 'LEA': regs[dst] = address(MEMOP.exec(src)[2]); break;
      case 'ADD': regs[dst] = add(regs[dst], operand(src)); break;
      case 'DEC': {
        // DEC sets ZF, and the loop's back edge reads it. Leaving the previous
        // CMP's flags standing here is an infinite loop, not a wrong answer.
        const m = MEMOP.exec(dst);
        let value;
        if (m) {
          const a = address(m[2]);
          value = add(frame.get(frameKey(a)), V(-1));
          frame.set(frameKey(a), value);
        } else { value = add(regs[dst], V(-1)); regs[dst] = value; }
        flags = { kind: 'cmp', a: value, b: V(0) };
        break;
      }
      case 'CMP': flags = { kind: 'cmp', a: operand(dst), b: operand(src) }; break;
      case 'TEST': flags = { kind: 'test', a: operand(dst), b: operand(src) }; break;
      case 'JMP': jump = parseInt(e.ops, 16); break;
      case 'JZ': case 'JNZ': case 'JLE': {
        const { a, b, kind } = flags;
        if (!isInt(a) || !isInt(b)) throw new Error(`${hex(va)}: branch on a symbolic value`);
        // CMP sets the flags from a-b, TEST from a&b. JLE reads ZF|(SF^OF), so
        // it must see the TEST result and not a subtraction that never happened.
        const result = kind === 'test' ? (a.c & b.c) : a.c - b.c;
        const take = e.mn === 'JZ' ? result === 0 : e.mn === 'JNZ' ? result !== 0 : result <= 0;
        if (take) jump = parseInt(e.ops, 16);
        break;
      }
      case 'CALL': {
        const target = parseInt(e.ops, 16);
        const callee = calleeArity(target);
        calls.push({ site: hex(va), target: hex(target), callee,
          args: pending.slice(0, callee?.arity ?? 0).map(fname) });
        break;
      }
      case 'FLD': {
        const m = MEMOP.exec(e.ops);
        if (m) fpu.unshift(fname(load(address(m[2]))));
        else fpu.unshift(fpu[parseInt(/ST\(?(\d)/.exec(e.ops)[1], 10)]);
        break;
      }
      case 'FADD': fpu[0] = `(${fpu[0]} + ${fpu[parseInt(/ST(\d)$/.exec(e.ops)[1], 10)]})`; break;
      case 'FMUL': fpu[0] = `(${fpu[0]} * ${fpu[parseInt(/ST(\d)$/.exec(e.ops)[1], 10)]})`; break;
      case 'FSTP': {
        const m = MEMOP.exec(e.ops);
        if (m) store(address(m[2]), sym(`f32(${fpu[0]})`), 'FSTP dword (rounded to f32)');
        fpu.shift();
        break;
      }
      case 'FST': {
        const m = MEMOP.exec(e.ops);
        store(address(m[2]), sym(`f32(${fpu[0]})`), 'FST dword (rounded to f32, NOT popped)');
        break;
      }
      case 'LEAVE': case 'RET': va = BODY_END; continue;
      default: throw new Error(`${hex(va)}: unhandled mnemonic ${e.mn} ${e.ops}`);
    }
    va = jump ?? next;
  }
  return { writes, calls, fpuDepthAtExit: fpu.length, constLoads: [...new Set(constLoads)] };
}

GLOBALS[hex(BIAS_ADDR)] = `${bias.value}f`;
GLOBALS[hex(SCALE_ADDR)] = `${scale.value}f`;

// Mode 1, submode 0, one visible face: the path section 05 actually runs.
const run = interpret({ mode: 1, submode: 0, visible: 1 });
const runMode0 = interpret({ mode: 0, submode: 0, visible: 1 });
const runSub1 = interpret({ mode: 1, submode: 1, visible: 1 });
const runSub2 = interpret({ mode: 1, submode: 2, visible: 1 });
const runEmpty = interpret({ mode: 1, submode: 0, visible: 0 });

// ---- the record, derived from the frame slots the loop writes -------------
const RECORD_BASE = -0x58;
const STRIDE = sab === 'stride' ? 0x10 : 0x14;
const RECORD_END = RECORD_BASE + 3 * 0x14;   // exclusive: -0x1c is the face table slot
const loopWrites = run.writes.filter((w) => w.offset >= RECORD_BASE && w.offset < RECORD_END);
const slots = new Map();
for (const w of loopWrites) {
  const rel = w.offset - RECORD_BASE;
  const slot = Math.floor(rel / STRIDE);
  const field = rel % STRIDE;
  if (!slots.has(slot)) slots.set(slot, new Map());
  slots.get(slot).set(field, w);
}
const record = [...slots.entries()].sort((a, b) => a[0] - b[0]).map(([slot, fields]) => ({
  slot,
  base: `EBP-0x${(-(RECORD_BASE + slot * STRIDE)).toString(16)}`,
  fields: [...fields.entries()].sort((a, b) => a[0] - b[0]).map(([off, w]) => ({
    offset: `+0x${off.toString(16)}`,
    site: w.site,
    store: w.how,
    value: canon(w.value),
  })),
}));
if (record.length !== 3) failures.push(`expected three vertex records, derived ${record.length}`);
for (const r of record) {
  if (r.fields.length !== 4) failures.push(`record slot ${r.slot} has ${r.fields.length} fields, expected 4`);
}
// Which FACE INDEX filled each slot: read it out of the derived field values.
const indexOf = (r) => {
  const m = /\b(i[012])\b/.exec(r.fields.map((f) => f.value).join(' '));
  return m ? m[1] : null;
};
const derivedOrder = record.map(indexOf);
const EXPECTED_ORDER = sab === 'winding' ? ['i0', 'i1', 'i2'] : ['i0', 'i2', 'i1'];
if (derivedOrder.join(',') !== EXPECTED_ORDER.join(',')) {
  failures.push(`record fill order is ${derivedOrder.join(',')}, this claims ${EXPECTED_ORDER.join(',')}`);
}
// Which normal array feeds the pair at +0x8 / +0xc.
const normalSource = (r) => {
  const m = /M\.(normalsRotated|normalsObject)/.exec(r.fields.map((f) => f.value).join(' '));
  return m ? `M.${m[1]}` : null;
};
const EXPECTED_NORMALS = sab === 'normals' ? 'M.normalsObject' : 'M.normalsRotated';
const derivedNormals = [...new Set(record.map(normalSource))];
if (derivedNormals.length !== 1 || derivedNormals[0] !== EXPECTED_NORMALS) {
  failures.push(`mode 1 reads ${derivedNormals.join('/')} for the parameter pair, this claims ${EXPECTED_NORMALS}`);
}
const mode0Normals = [...new Set(runMode0.writes
  .filter((w) => w.offset >= RECORD_BASE && w.offset < RECORD_END)
  .map((w) => /M\.(normalsRotated|normalsObject)/.exec(canon(w.value))?.[0])
  .filter(Boolean))];
if (mode0Normals.join(',') !== 'M.normalsObject') {
  failures.push(`mode 0 should read M.normalsObject, derived ${mode0Normals.join(',')}`);
}
// The f32 boundary: exactly the two parameter fields round, the two coordinate
// fields are bit copies.
for (const r of record) {
  const rounded = r.fields.filter((f) => /^f32\(/.test(f.value)).map((f) => f.offset);
  const EXPECTED_ROUNDED = sab === 'f32' ? [] : ['+0x8', '+0xc'];
  if (rounded.join(',') !== EXPECTED_ROUNDED.join(',')) {
    failures.push(`record slot ${r.slot}: f32-rounded fields are ${rounded.join(',') || '<none>'}, `
      + `this claims ${EXPECTED_ROUNDED.join(',') || '<none>'}`);
  }
}
if (sab === 'f32') {
  // The claim only bites if the instruction really is a popping store.
  assertSite(0x0040bc58, 'FST', 'float ptr [EBP + -0x50]', 'sabotage: claims the value stays live');
}

// ---- the calls, derived ---------------------------------------------------
const preamble = run.calls.filter((c) => parseInt(c.target, 16) < BODY);
const rasterCall = run.calls.find((c) => parseInt(c.target, 16) > BODY);
const rasterSub1 = runSub1.calls.find((c) => parseInt(c.target, 16) > BODY);
const rasterSub2 = runSub2.calls.find((c) => parseInt(c.target, 16) > BODY);
if (preamble.length !== 2) failures.push(`expected two preamble calls, derived ${preamble.length}`);
if (!rasterCall) failures.push('submode 0 derived no rasteriser call');
if (rasterSub2) failures.push(`submode 2 derived a call to ${rasterSub2.target}; it must draw nothing`);
// An empty visible list still culls and sorts — the count test is AFTER the two
// preamble calls — but it must not reach a rasteriser and must write no record.
if (runEmpty.calls.some((c) => parseInt(c.target, 16) > BODY)) {
  failures.push(`an empty visible list still reached ${runEmpty.calls.map((c) => c.target).join(',')}`);
}
if (runEmpty.writes.some((w) => w.offset >= RECORD_BASE && w.offset < RECORD_END)) {
  failures.push('an empty visible list still wrote a vertex record');
}
const EXPECTED_SUB1 = sab === 'submode' ? '0x0040dfa4' : '0x0040dfa3';
if (rasterSub1?.target !== EXPECTED_SUB1) {
  failures.push(`submode 1 calls ${rasterSub1?.target}, this claims ${EXPECTED_SUB1}`);
}
if (rasterCall && rasterCall.args.join(' | ') !== 'FRAME-0x58 | R.rasterArg') {
  failures.push(`the rasteriser argument tuple derived as "${rasterCall.args.join(' | ')}"`);
}
// 0x0040dfa3 is a lone RET, proved from the PE bytes and from its arity.
const sub1 = calleeArity(0x0040dfa3);
if (byteAt(0x0040dfa3) !== 0xc3) failures.push('0x0040dfa3 is not a C3 RET in the PE');
if (byteAt(0x0040dfa4) !== 0x55) failures.push('0x0040dfa4 does not begin with PUSH EBP in the PE');
if (sub1?.bytes !== 1 || sub1.arity !== 0) {
  failures.push(`0x0040dfa3 derived as ${sub1?.bytes} byte(s) / arity ${sub1?.arity}, expected 1 / 0`);
}

// ---- the callee agrees about the stride and the field roles ---------------
const calleeShape = [
  assertSite(0x0040d5e5, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'the callee takes the record base'),
  assertSite(0x0040d5e9, 'LEA', 'EBX,[EDI + 0x14]', 'record 1 is 0x14 bytes on: the stride, from the CALLEE'),
  assertSite(0x0040d5ec, 'LEA', 'ESI,[EDI + 0x28]', 'record 2 is 0x28 bytes on'),
  assertSite(0x0040d5f5, 'MOV', 'dword ptr [EDI + 0x10],EAX', '+0x10 is the callee\'s outcode, not ours'),
  assertSite(0x0040d5fe, 'MOV', 'dword ptr [EBX + 0x10],EAX', 'the same for record 1'),
  assertSite(0x0040d606, 'MOV', 'dword ptr [ESI + 0x10],EAX', 'the same for record 2'),
  assertSite(0x0040d597, 'FLD', 'float ptr [ECX + 0x4]', 'FUN_0040d591 clips on +0x4 as y'),
  assertSite(0x0040d5b9, 'FLD', 'float ptr [ECX]', 'and on +0x0 as x'),
];
const calleeStride = /0x14/.test(ins.get(0x0040d5e9)?.ops ?? '') ? 0x14 : null;
if (calleeStride !== STRIDE) {
  failures.push(`the callee strides by 0x14 but this claims 0x${STRIDE.toString(16)}`);
}

// ---- rejection ------------------------------------------------------------
const rejection = [
  assertSite(0x0040bc11, 'TEST', 'EAX,EAX', '[mesh+0x2c], the sorted visible count'),
  assertSite(0x0040bc16, 'JLE', '0x0040bd01', 'a non-positive visible count draws nothing at all'),
  assertSite(0x0040bc32, 'CMP', 'dword ptr [EBP + 0x8],0x0', 'submode 0 selects FUN_0040d5dc'),
  assertSite(0x0040bcd1, 'JNZ', '0x0040bcf1',
    'a submode other than 0 or 1 skips the call and keeps looping'),
  assertSite(0x0040bcf7, 'JNZ', '0x0040bc2d', 'one iteration per sorted visible face'),
];

// ---- the x87 stack discipline --------------------------------------------
const x87 = [
  assertSite(0x0040bc1c, 'FLD', `float ptr [${hex(BIAS_ADDR)}]`, 'the bias is loaded ONCE, before the loop'),
  assertSite(0x0040bc22, 'FLD', `float ptr [${hex(SCALE_ADDR)}]`, 'and the scale on top of it'),
  assertSite(0x0040bc54, 'FADD', 'ST0,ST2', 'ST2 is the bias for the whole loop'),
  assertSite(0x0040bc56, 'FMUL', 'ST1', 'ST1 is the scale; both operands are symmetric, no reversed op here'),
  assertSite(0x0040bc58, sab === 'f32' ? 'FST' : 'FSTP', 'float ptr [EBP + -0x50]',
    'the ONLY rounding in the expression'),
  assertSite(0x0040bcc1, 'FSTP', 'ST0', 'the two constants are dropped before the call'),
  assertSite(0x0040bce3, 'FLD', `float ptr [${hex(BIAS_ADDR)}]`, 'and reloaded after it'),
  assertSite(0x0040bcfd, 'FSTP', 'ST0', 'and dropped again at loop exit'),
];
if (run.fpuDepthAtExit !== 0) failures.push(`the x87 stack is ${run.fpuDepthAtExit} deep at RET`);
if (runSub2.fpuDepthAtExit !== 0) failures.push(`submode 2 leaves ${runSub2.fpuDepthAtExit} x87 slots`);

// ---- the closed form, RE-MEASURED against the executable's own bits -------
// AGENTS.md: a derivation is not a measurement. dump-mode1.sh patched the two
// CALL rel32s that bracket this body and captured, for one frame of section 05,
// both the arrays it read and every record it produced. The formula above is
// re-evaluated here against them field by field, comparing the f32 BIT PATTERN
// and not a tolerance, and the two rival readings are re-evaluated too — an
// oracle that cannot separate them is not an oracle.
const runtimeDir = resolve(here, 'runtime', 'mode1');
const rt = (name) => readFileSync(resolve(runtimeDir, name));
const f32 = (b) => new Float32Array(b.buffer, b.byteOffset, b.length / 4);
const u32 = (b) => new Uint32Array(b.buffer, b.byteOffset, b.length / 4);
const bitsOf = (() => { const dv = new DataView(new ArrayBuffer(4));
  return (x) => { dv.setFloat32(0, x); return dv.getUint32(0); }; })();
const RT_FILES = ['mode1-layout.u32', 'mode1-projected.f32', 'mode1-normals-rot.f32',
  'mode1-normals-obj.f32', 'mode1-faces.u32', 'mode1-visible.u32',
  'mode1-records.f32', 'run.json'];
let runtime = null;
try {
  const raw = Object.fromEntries(RT_FILES.map((n) => [n, rt(n)]));
  const L = u32(raw['mode1-layout.u32']);
  const [verts, faceCount, visibleCount, tris, rtMode, rtSubmode, texNonNull,
    order, row, fmodMs, frame, rtStride, oneTexture, overflow] = L;
  const proj = f32(raw['mode1-projected.f32']);
  const nRot = f32(raw['mode1-normals-rot.f32']);
  const nObj = f32(raw['mode1-normals-obj.f32']);
  const faces = u32(raw['mode1-faces.u32']);
  const visible = u32(raw['mode1-visible.u32']);
  const records = f32(raw['mode1-records.f32']);
  const measure = (fillOrder, normals) => {
    let mismatched = 0;
    for (let t = 0; t < tris; t += 1) {
      const f = visible[t];
      for (let s = 0; s < 3; s += 1) {
        const v = faces[f * 3 + fillOrder[s]];
        const at = t * 12 + s * 4;
        const want = [proj[v * 2], proj[v * 2 + 1],
          Math.fround((normals[v * 3] + bias.value) * scale.value),
          Math.fround((normals[v * 3 + 1] + bias.value) * scale.value)];
        for (let k = 0; k < 4; k += 1) {
          if (bitsOf(records[at + k]) !== bitsOf(want[k])) mismatched += 1;
        }
      }
    }
    return mismatched;
  };
  const CLAIMED_ORDER = { i0: 0, i1: 1, i2: 2 };
  const claimed = EXPECTED_ORDER.map((k) => CLAIMED_ORDER[k]);
  const claimedNormals = EXPECTED_NORMALS === 'M.normalsRotated' ? nRot : nObj;
  const fields = tris * 12;
  const asClaimed = measure(claimed, claimedNormals);
  const rivals = {
    'face order i0,i1,i2': measure([0, 1, 2], nRot),
    'object-space normals': measure([0, 2, 1], nObj),
  };
  if (overflow) failures.push('the runtime record buffer overflowed; the dump is partial');
  if (rtStride !== 0x14) failures.push(`the dump recorded stride ${rtStride}, not 20`);
  if (rtMode !== 1) failures.push(`the captured dispatch was mode ${rtMode}`);
  if (tris !== visibleCount) {
    failures.push(`${tris} rasteriser calls for ${visibleCount} visible faces: not one per face`);
  }
  if (asClaimed !== 0) {
    failures.push(`the closed form misses ${asClaimed} of ${fields} f32 fields in the runtime dump`);
  }
  for (const [what, n] of Object.entries(rivals)) {
    if (n === 0) failures.push(`the dump cannot distinguish "${what}": it matches too`);
  }
  runtime = {
    producer: 'productions/zilog/work/oracle/dump-mode1.sh',
    files: Object.fromEntries(RT_FILES.map((n) => [`productions/zilog/work/re/runtime/mode1/${n}`,
      sha256(raw[n])])),
    frame: { order, row, fmodMs, presentedFrame: frame },
    descriptor: { mode: rtMode, submode: rtSubmode, rasterArgNonNull: !!texNonNull,
      oneTextureForEveryFace: !!oneTexture },
    mesh: { vertices: verts, faces: faceCount, visibleFaces: visibleCount },
    rasterCalls: tris,
    fieldsCompared: fields,
    mismatchedAsClaimed: asClaimed,
    mismatchedIfRivalReading: rivals,
    comparison: 'f32 bit patterns, not a tolerance',
  };
} catch (e) {
  failures.push(`the runtime micro-oracle could not be read: ${e.message}`);
}

// ---- cross-references, not derived here -----------------------------------
const renderModesPath = resolve(here, 'render-modes.json');
const renderModes = JSON.parse(readFileSync(renderModesPath, 'utf8'));
const mode1Sites = renderModes.callSites.filter((c) => c.mode === 1);
const bodyEntry = renderModes.bodies.find((b) => b.body === hex(BODY));
if (mode1Sites.length !== 1 || mode1Sites[0].site !== '0x00402ccb') {
  failures.push(`render-modes.json no longer says section 05 is the only mode-1 call site`);
}
if (!bodyEntry || bodyEntry.values.includes(0)) {
  failures.push('render-modes.json now lists value 0 for this body; the note below is stale');
}
// The mode-2/3 body at 0x0040ba99 was recovered independently, by a different
// extractor reading a different address range. It must agree about the two
// facts the two bodies share -- the constant pair and the reversed winding --
// and it must NOT agree about the block shape, which is where they differ.
const mode23Path = resolve(here, 'mode23-evidence.json');
const mode23 = JSON.parse(readFileSync(mode23Path, 'utf8'));
const sharedConstants = mode23.constants.filter((k) => k.address === hex(BIAS_ADDR)
  || k.address === hex(SCALE_ADDR));
if (sharedConstants.length !== 2
  || sharedConstants.find((k) => k.address === hex(BIAS_ADDR))?.value !== bias.value
  || sharedConstants.find((k) => k.address === hex(SCALE_ADDR))?.value !== scale.value) {
  failures.push('the mode-2/3 record disagrees about the two shared x87 constants');
}
const siblingOrder = mode23.block.windingFaceIndexPerSlot.map((n) => `i${n}`);
if (siblingOrder.join(',') !== derivedOrder.join(',')) {
  failures.push(`the mode-2/3 body fills slots in ${siblingOrder.join(',')} order and this one in `
    + `${derivedOrder.join(',')}; one of the two derivations is wrong`);
}
if (mode23.block.slotStride === STRIDE) {
  failures.push('the mode-2/3 block stride now equals this one; they are different shapes');
}

if (failures.length) {
  console.error(`mode 1 evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_0040b44b',
    body: [hex(BODY), hex(BODY_END - 1)],
    bytes: BODY_END - BODY,
    reachedByModeValues: [0, 1],
    modeField: '[descriptor+0x1c]',
    submodeField: '[descriptor+0x20]',
  },
  dispatch,
  descriptor: {
    '+0x0': 'mesh object',
    '+0x14': 'forwarded verbatim as the rasteriser\'s second argument',
    '+0x1c': 'render mode; 0 and 1 both select this body',
    '+0x20': 'submode; 0 -> FUN_0040d5dc, 1 -> 0x0040dfa3 (a lone RET), else no call',
  },
  mesh: {
    '+0x10': 'object-space vertex normals, 3 floats each (mode 0 reads these)',
    '+0x14': 'rotated vertex normals, 3 floats each (mode 1 reads these)',
    '+0x1c': 'face table, three dword vertex indices each, stride 12',
    '+0x28': 'sorted visible-face list, one dword per entry',
    '+0x2c': 'sorted visible-face count',
    '+0x44': 'projected screen points, two floats each, stride 8',
  },
  preamble: preamble.map((c) => ({ site: c.site, target: c.target, name: c.callee?.name,
    arity: c.callee?.arity, args: c.args })),
  constants: { bias, scale },
  record: {
    stride: `0x${STRIDE.toString(16)}`,
    count: record.length,
    strideConfirmedByCallee: calleeShape[1].instruction,
    fillOrder: derivedOrder,
    normalArray: derivedNormals[0],
    slots: record,
    unwrittenField: '+0x10, written by FUN_0040d591 through the callee',
  },
  raster: {
    submode0: { target: rasterCall.target, callee: rasterCall.callee, args: rasterCall.args },
    submode1: { target: rasterSub1.target, callee: sub1,
      pe: { '0x0040dfa3': '0xc3 RET', '0x0040dfa4': '0x55 PUSH EBP' },
      effect: 'returns immediately; submode 1 builds every record and draws nothing' },
    submodeOther: 'no call is issued at all',
  },
  calleeShape,
  rejection,
  x87,
  runtime,
  crossReferences: {
    'render-modes.json': {
      sha256: sha256(readFileSync(renderModesPath)),
      mode1CallSites: mode1Sites,
      note: 'its dispatch walker matches CMP EAX,<imm> only, so it does not list '
        + 'value 0 for this body; the TEST EAX,EAX edge at 0x0040b7bd is asserted here instead',
    },
    'mode23-evidence.json': {
      sha256: sha256(readFileSync(mode23Path)),
      agreesAbout: {
        constants: sharedConstants.map((k) => `${k.address} = ${k.value}`),
        fillOrder: siblingOrder,
        cullAndSort: 'FUN_0040b23b, FUN_0040b364 and the quicksort FUN_0040b2bc are '
          + 'recovered there, under zilog.mode23; this record depends on them and does '
          + 'not re-derive them',
      },
      differsAbout: {
        slotStride: [STRIDE, mode23.block.slotStride],
        rasteriser: [rasterCall.target, mode23.call?.callee ?? 'FUN_0040db5c'],
        note: 'two shapes, one dispatcher: 4 fields of 20 bytes into FUN_0040d5dc here, '
          + '6 fields of 28 bytes into FUN_0040db5c there',
      },
    },
  },
  note: 'Mode 1 draws the mesh as environment-mapped triangles. Per sorted visible '
    + 'face it builds three 20-byte vertex records — projected screen x and y copied '
    + 'bit-for-bit from [mesh+0x44], then (n + 1.0) * 127.0 for the x and y components '
    + 'of the ROTATED normal at [mesh+0x14], each rounded to f32 exactly once by FSTP — '
    + 'and passes their base plus [descriptor+0x14] to FUN_0040d5dc. The records are '
    + 'filled in face order i0, i2, i1: the winding is reversed relative to the face '
    + 'table. Mode 0 is the same body reading [mesh+0x10] instead, and no call site in '
    + 'the production selects it.',
  unresolved: [
    {
      what: 'what FUN_0040d5dc does with the record, and what [descriptor+0x14] is to it',
      status: 'UNKNOWN',
      nextProbe: 'recover FUN_0040d5dc (0x0040d5dc-0x0040d86e) and its span filler '
        + 'FUN_0040eeac. Until then the pair at +0x8/+0xc is a MEASURED f32 pair in '
        + '[0,254] per vertex and nothing more; calling it a texture coordinate is an '
        + 'inference from its range and from the 256x256 buffer section 05 puts in '
        + '[descriptor+0x14], not a recovered fact.',
    },
    {
      what: 'whether [descriptor+0x20] is 0 on EVERY frame of section 05, not just the '
        + 'one the oracle captured (order 23, row 8)',
      status: 'HYPOTHESIS',
      nextProbe: 'run dump-mode1.sh with the capture repeated per frame across orders '
        + '23-27 and assert the submode never changes. Statically it is written 0 at '
        + '0x00402b83 in the per-frame block and nothing between there and the call '
        + 'writes that slot, but FUN_0040c615, FUN_0040af6b and FUN_0040ab71 all '
        + 'receive the descriptor first.',
    },
    {
      what: 'the cull and sort in FUN_0040b23b / FUN_0040b364 that produce [mesh+0x28] '
        + 'and therefore the DRAW ORDER',
      status: 'PROVEN ELSEWHERE',
      nextProbe: 'none from this unit: zilog.mode23 recovers both, plus the quicksort '
        + 'FUN_0040b2bc (ascending, NOT stable, so equal keys must be ported literally). '
        + 'mode1-visible.u32 (1802 entries, all distinct) is a ready-made oracle for '
        + 'reproducing that list without another container run.',
    },
    {
      what: 'the normals themselves: FUN_0040b075 builds [mesh+0x10] and FUN_0040ad6a '
        + 'rotates it into [mesh+0x14]',
      status: 'UNKNOWN',
      nextProbe: 'mode1-normals-rot.f32 and mode1-normals-obj.f32 are committed beside '
        + 'this record, so both generators can be extracted and checked against them '
        + 'without another container run.',
    },
    {
      what: 'clipping: the dumped screen coordinates span 23.6 to 466.3, well outside '
        + 'the 320x200 viewport',
      status: 'OBSERVED',
      nextProbe: 'FUN_0040d591 computes a four-bit outcode into record +0x10 from the '
        + 'bounds at 0x0041ffe0/0x0041e7d8 (x) and 0x0041ffe4/0x0041e7dc (y); recovering '
        + 'those bounds and the callee\'s rejection is part of the FUN_0040d5dc unit, not '
        + 'this one. A port that assumes on-screen coordinates will not match.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('mode1-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${record.length} vertex records of ${record[0].fields.length} fields, stride 0x${STRIDE.toString(16)}, `
  + `fill order ${derivedOrder.join(',')} from ${derivedNormals[0]}; `
  + `${preamble.length} preamble calls, submode 0 -> ${rasterCall.target} (arity ${rasterCall.callee.arity}), `
  + `submode 1 -> ${rasterSub1.target} (arity ${sub1.arity}, ${sub1.bytes} byte); `
  + `${dispatch.length} dispatch, ${calleeShape.length} callee, ${rejection.length} rejection, `
  + `${x87.length} x87 sites asserted`);
console.log(`runtime: order ${runtime.frame.order} row ${runtime.frame.row}, `
  + `mode ${runtime.descriptor.mode} submode ${runtime.descriptor.submode}, `
  + `${runtime.mesh.visibleFaces} visible of ${runtime.mesh.faces} faces, `
  + `${runtime.rasterCalls} raster calls, ${runtime.fieldsCompared} f32 fields compared bit-exact, `
  + `${runtime.mismatchedAsClaimed} mismatched; rival readings miss `
  + `${Object.values(runtime.mismatchedIfRivalReading).join(' and ')}`);
