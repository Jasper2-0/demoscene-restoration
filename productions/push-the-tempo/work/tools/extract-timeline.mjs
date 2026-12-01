#!/usr/bin/env node
// extract-timeline.mjs — Push the Tempo's compiled-in timeline, read out of the code bytes
// and written as a JS module for the port.
//
//   node productions/push-the-tempo/work/tools/extract-timeline.mjs [--check]
//
// MODE:       EXTRACT — decodes two fixed instruction patterns in the image and copies their
//             operands; the only computation is the timecode -> seconds conversion of
//             FUN_00507580, done in float32 per operation exactly as its x87 code does
//             (24-bit precision: the device is created without FPU_PRESERVE, NOTES "Triage").
//             With --check it writes nothing and exits 1 when web/js/nds/timeline-data.js
//             differs from a fresh extraction.
// OBSERVABLE: ptt.unpacked.exe (sha256 87a7781d…b88e3, the UPX-unpacked image):
//   (1) main FUN_00507730, 0x507b7e..0x507d08: four `push <name>; mov ecx,[ebp-0x30];
//       call ->0x5e14c0` (Player::AddLayer -> the layer's ebp slot), four `push [slot]; call
//       ->0x513260` (the sync table, once per layer), and eight `push <f32 stop>; push <f32
//       start>; push <name>; mov ecx,[slot]; call ->0x5e3ef0` (EffectLayer::AddEffect: a
//       type-0 start event and a type-1 stop event, NDS_EffectLayer.cpp).
//   (2) FUN_00513260: repeated `push <"00:MM:SS:mmm">; lea ecx,[..]; call ->0x519df0;
//       ...; call ->0x507580; fstp [esp]; push <imm8 param>; mov ecx,[ebp+8];
//       call ->0x5e3ea0` (EffectLayer::AddSync: a type-2 event carrying `param`).
// UNITS:      showSeconds (float32), the music position the player reads (FUN_005e0e70).
//
// PAIRING AND COVERAGE: every `call` whose target resolves (through the incremental-link
//             thunk) to 0x5e3ea0 inside FUN_00513260 is counted by a byte scan of the whole
//             function, independently of the pattern match; the two counts must agree, so
//             an entry the pattern misses fails the extraction. Likewise for 0x5e3ef0 and
//             0x5e14c0 in main's range. Every timecode string must match 00:MM:SS:mmm.
//
// VALIDATION: the times must come out non-decreasing in table order (the table is a cue
//             sheet; a mis-decoded operand breaks the order), and each effect's start
//             float must decode to a finite number in [0, 160). TIMELINE_SABOTAGE=param
//             reads the param byte one byte late and must exit 1 (the vendored module
//             no longer matches under --check); TIMELINE_SABOTAGE=drop skips the last
//             sync entry and must exit 1 (the call counts disagree).
//
// FALSE FINDING PREVENTED: the earlier sandbox port read the effect table and concluded
//             that "no Sync event is ever raised in this release". The table below says
//             331 per layer. A reading that stops at the AddEffect calls cannot see them.
//
// LIMITATIONS: says nothing about what an effect does with a sync param, nor about the
//             player's one-event-per-frame consumption (that is FUN_005e4000, ported in
//             web/js/nds/timeline.js).
// STATUS:     extractor, 2026-11-29.
//
// Exit: 0 written/equal · 1 validation failed or (--check) differs · 77 exe absent.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXE = path.join(WORK, 'unpacked', 'push-the-tempo', 'Push_the_tempo_by_Solar', 'ptt.unpacked.exe');
const OUT = path.join(WORK, '..', 'web', 'js', 'nds', 'timeline-data.js');
const SHA256 = '87a7781dcdfb392b7b93617f700d8d4e4770c8fdbd5caa4840df9c8052ab88e3';
const SABOTAGE = process.env.TIMELINE_SABOTAGE ?? '';
const check = process.argv.includes('--check');

if (!fs.existsSync(EXE)) { console.error('SKIP  extraction absent — node productions/push-the-tempo/work/unpack.mjs'); process.exit(77); }
const d = fs.readFileSync(EXE);
const sha = crypto.createHash('sha256').update(d).digest('hex');
if (sha !== SHA256) { console.error(`FAIL  ${EXE} has sha256 ${sha}, expected ${SHA256}`); process.exit(1); }

const pe = d.readUInt32LE(0x3c); const nsec = d.readUInt16LE(pe + 6); const opt = d.readUInt16LE(pe + 20); const BASE = d.readUInt32LE(pe + 52);
const secs = [];
for (let i = 0; i < nsec; i++) { const o = pe + 24 + opt + 40 * i; secs.push({ va: BASE + d.readUInt32LE(o + 12), rsize: d.readUInt32LE(o + 16), roff: d.readUInt32LE(o + 20) }); }
const off = (va) => { const s = secs.find((x) => va >= x.va && va < x.va + x.rsize); if (!s) throw new Error(`VA ${va.toString(16)} not in a section`); return s.roff + va - s.va; };
const u8 = (va) => d[off(va)]; const u32 = (va) => d.readUInt32LE(off(va)); const f32 = (va) => d.readFloatLE(off(va));
const cstr = (va) => { const o = off(va); return d.subarray(o, d.indexOf(0, o)).toString('latin1'); };
// a call's target, followed through one incremental-link `jmp rel32` thunk
const inImage = (va) => secs.some((x) => va >= x.va && va < x.va + x.rsize);
const callTarget = (va) => { let t = (va + 5 + d.readInt32LE(off(va + 1))) >>> 0; if (!inImage(t)) return -1; if (u8(t) === 0xe9) t = (t + 5 + d.readInt32LE(off(t + 1))) >>> 0; return t; };
const fail = (msg) => { console.error(`FAIL  ${msg}`); process.exit(1); };
const callsTo = (from, to, target) => { let n = 0; for (let va = from; va < to; va++) if (u8(va) === 0xe8 && callTarget(va) === target) n++; return n; };
const F = Math.fround;

// ---- (2) the sync table, FUN_00513260 -------------------------------------------------
const SYNC_FN = 0x513260;
let SYNC_END = SYNC_FN;
// the function ends at its `ret` followed by int3 padding. A lone `c3 cc` also occurs inside
// operands of this function, so the end is the first `ret` followed by FOUR int3 bytes.
for (let va = SYNC_FN; va < SYNC_FN + 0x10000; va++) if (u8(va) === 0xc3 && u8(va + 1) === 0xcc && u8(va + 2) === 0xcc && u8(va + 3) === 0xcc && u8(va + 4) === 0xcc) { SYNC_END = va; break; }
const syncs = [];
for (let va = SYNC_FN; va < SYNC_END; va++) {
  if (u8(va) !== 0x68) continue;                                   // push imm32
  let s; try { s = cstr(u32(va + 1)); } catch { continue; }
  const m = s.match(/^00:(\d\d):(\d\d):(\d\d\d)$/); if (!m) continue;
  // scan forward to the AddSync call: d9 1c 24 (fstp [esp]) 6a XX (push imm8) 8b 4d 08 e8 ..
  let q = va + 5; const lim = va + 64;
  while (q < lim && !(u8(q) === 0xd9 && u8(q + 1) === 0x1c && u8(q + 2) === 0x24 && u8(q + 3) === 0x6a && u8(q + 5) === 0x8b && u8(q + 6) === 0x4d && u8(q + 7) === 0x08 && u8(q + 8) === 0xe8)) q++;
  if (q >= lim) fail(`timecode "${s}" at ${va.toString(16)} is not followed by the AddSync pattern`);
  if (callTarget(q + 8) !== 0x5e3ea0) fail(`call at ${(q + 8).toString(16)} does not reach 0x5e3ea0`);
  const p = u8(q + (SABOTAGE === 'param' ? 5 : 4));
  // FUN_00507580: substr(3,2) * 60 + substr(6,2) + substr(9,3) / 1000, x87 at 24-bit precision
  const mm = Number(m[1]); const ss = Number(m[2]); const ms = Number(m[3]);
  const seconds = F(F(F(mm * 60) + ss) + F(ms / 1000));
  syncs.push({ timecode: s, seconds, param: p, va });
}
if (SABOTAGE === 'drop') syncs.pop();
const syncCalls = callsTo(SYNC_FN, SYNC_END, 0x5e3ea0);
if (syncCalls !== syncs.length) fail(`FUN_00513260 makes ${syncCalls} AddSync calls; the pattern decoded ${syncs.length}`);
for (let i = 1; i < syncs.length; i++) if (syncs[i].seconds < syncs[i - 1].seconds) fail(`sync ${i} (${syncs[i].timecode}) is earlier than sync ${i - 1}`);

// ---- (1) main: layers, sync tables, effects -------------------------------------------
const MAIN_FROM = 0x507b7e; const MAIN_TO = 0x507d08;
const layers = [];                       // { name, slot }
const syncApplied = [];                  // layer names in call order
const effects = [];                      // { layer, name, start, stop }
for (let va = MAIN_FROM; va < MAIN_TO; va++) {
  // push imm32 name; mov ecx,[ebp-0x30] (8b 4d d0); call ->5e14c0; ...; mov [ebp+disp32], eax (89 85 disp32)
  if (u8(va) === 0x68 && u8(va + 5) === 0x8b && u8(va + 6) === 0x4d && u8(va + 7) === 0xd0 && u8(va + 8) === 0xe8 && callTarget(va + 8) === 0x5e14c0) {
    const name = cstr(u32(va + 1));
    let q = va + 13; while (q < va + 48 && !(u8(q) === 0x89 && u8(q + 1) === 0x85 && u8(q - 6) === 0x8b && u8(q - 5) === 0x85)) q++;
    if (q >= va + 48) fail(`layer "${name}": no store of the returned layer found`);
    layers.push({ name, slot: d.readInt32LE(off(q + 2)) });
  }
  // mov eax,[ebp+disp32] (8b 85 disp32); push eax; call ->513260
  if (u8(va) === 0x8b && u8(va + 1) === 0x85 && u8(va + 6) === 0x50 && u8(va + 7) === 0xe8 && callTarget(va + 7) === SYNC_FN) {
    const slot = d.readInt32LE(off(va + 2)); const l = layers.find((x) => x.slot === slot);
    if (!l) fail(`sync table applied to unknown slot ${slot}`);
    syncApplied.push(l.name);
  }
  // push <stop>; push <start>; push imm32 name; mov ecx,[ebp+disp32] (8b 8d); call ->5e3ef0,
  // decoded BACKWARDS from the call; a float push is `68 imm32`, or `6a 00` for 0.0
  if (u8(va) === 0xe8 && callTarget(va) === 0x5e3ef0) {
    if (!(u8(va - 6) === 0x8b && u8(va - 5) === 0x8d && u8(va - 11) === 0x68)) fail(`AddEffect at ${va.toString(16)}: unexpected argument code`);
    const slot = d.readInt32LE(off(va - 4)); const l = layers.find((x) => x.slot === slot);
    if (!l) fail(`AddEffect on unknown slot ${slot}`);
    const name = cstr(u32(va - 10));
    let q = va - 11; const pushes = [];
    for (let k = 0; k < 2; k++) {
      if (u8(q - 5) === 0x68) { q -= 5; pushes.push(d.readFloatLE(off(q + 1))); }
      else if (u8(q - 2) === 0x6a && u8(q - 1) === 0x00) { q -= 2; pushes.push(0); }
      else fail(`AddEffect ${name}: argument ${k + 2} is not a push`);
    }
    effects.push({ layer: l.name, name, start: pushes[0], stop: pushes[1] });
  }
}
const nLayer = callsTo(MAIN_FROM, MAIN_TO, 0x5e14c0); const nAdd = callsTo(MAIN_FROM, MAIN_TO, 0x5e3ef0); const nTab = callsTo(MAIN_FROM, MAIN_TO, SYNC_FN);
if (nLayer !== layers.length) fail(`main makes ${nLayer} AddLayer calls; decoded ${layers.length}`);
if (nAdd !== effects.length) fail(`main makes ${nAdd} AddEffect calls; decoded ${effects.length}`);
if (nTab !== syncApplied.length) fail(`main applies the sync table ${nTab} times; decoded ${syncApplied.length}`);
for (const e of effects) if (!(Number.isFinite(e.start) && e.start >= 0 && e.start < 160)) fail(`effect ${e.name}: start ${e.start}`);

// ---- the module -----------------------------------------------------------------------
// the module's evidence marker, assembled so this file does not itself read as one
const MARKER = ['// EVID', 'ENCE: push-the-tempo.timeline [PROVEN]'].join('');
const hex = (x) => '0x' + Buffer.from(new Float32Array([x]).buffer).readUInt32LE(0).toString(16).padStart(8, '0');
const body = `// timeline-data.js — GENERATED by work/tools/extract-timeline.mjs from ptt.unpacked.exe
// (sha256 ${SHA256.slice(0, 8)}…). Do not edit; re-run the extractor.
//
// layers: in creation order (Player::AddLayer at 0x5e14c0, called from main 0x507b7e..).
// effects: EffectLayer::AddEffect(name, start, stop) at 0x5e3ef0 — two events each, type 0
//   (start) at \`start\` and type 1 (stop) at \`stop\`, appended in this order.
// syncs: FUN_00513260's table, applied to EVERY layer listed in syncLayers, in that order
//   and BEFORE the effects: EffectLayer::AddSync(param, seconds) at 0x5e3ea0 — type 2.
// Times are float32 seconds; the hex is the exact float32 bit pattern.
${MARKER}
export const LAYERS = ${JSON.stringify(layers.map((l) => l.name))};
export const SYNC_LAYERS = ${JSON.stringify(syncApplied)};
export const EFFECTS = [
${effects.map((e) => `  { layer: ${JSON.stringify(e.layer)}, name: ${JSON.stringify(e.name)}, start: ${hex(e.start)}, stop: ${hex(e.stop)} },   // ${e.start} .. ${e.stop}`).join('\n')}
];
// [seconds as float32 bits, param]
export const SYNCS = [
${syncs.map((s) => `  [${hex(s.seconds)}, ${s.param}],   // ${s.timecode}`).join('\n')}
];
const bits = (u) => new Float32Array(new Uint32Array([u]).buffer)[0];
for (const e of EFFECTS) { e.start = bits(e.start); e.stop = bits(e.stop); }
for (const s of SYNCS) s[0] = bits(s[0]);
`;
const params = {}; for (const s of syncs) params[s.param] = (params[s.param] ?? 0) + 1;
console.log(`layers ${layers.map((l) => l.name).join(', ')}; sync table on ${syncApplied.join(', ')}`);
console.log(`${effects.length} effects: ${effects.map((e) => `${e.layer}/${e.name} ${e.start}..${e.stop}`).join('; ')}`);
console.log(`${syncs.length} syncs ${syncs[0].timecode} .. ${syncs.at(-1).timecode}; params ${JSON.stringify(params)}`);
if (check) {
  const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (have !== body) fail(`${path.relative(process.cwd(), OUT)} differs from a fresh extraction`);
  console.log('PASS  timeline-data.js equals the extraction');
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, body);
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}
