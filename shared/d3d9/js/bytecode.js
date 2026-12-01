// bytecode.js — Direct3D 9 shader bytecode (vs_1_1 / vs_2_0 / ps_2_0) -> GLSL ES 3.00.
//
// WHY BYTECODE AND NOT THE HLSL. The release ships its shaders as HLSL source, but what
// the original EXECUTES is what D3DXCompileShaderFromFileA made of that source on the
// day: register allocation, the constant-register layout the engine then writes to by
// number, implicit conversions, dead-code removal. The oracle records those compiled
// streams (work/oracle/wbhook, wbshader_NNN.bin). Translating the token stream is
// mechanical — one GLSL statement per instruction, same registers, same constants — so
// the engine's own SetVertexShaderConstantF(register, values) calls apply unchanged and
// nothing about HLSL semantics has to be re-derived.
//
// Token layout per the Direct3D 9 shader-code format (d3d9types.h):
//   version      0xFFFE0101 vs_1_1 · 0xFFFE0200 vs_2_0 · 0xFFFF0200 ps_2_0
//   (vs_2_0 since push-the-tempo, whose 2004 engine compiles its vertex shaders to it.
//   What vs_2_0 adds over vs_1_1 — static flow control, integer/bool constants, relative
//   addressing with an index token — is refused below, as for ps_2_0; the instructions
//   push-the-tempo's vs_2_0 shaders use are all vs_1_1 / ps_2_0 ones already here.)
//   instruction  bits 0-15 opcode · 16-23 opcode-specific (texld: 1 = project, 2 = bias)
//   comment      opcode 0xFFFE, DWORD count in bits 16-30 (the CTAB lives in one)
//   destination  bits 0-10 number · 11-12 + 28-30 register type · 16-19 write mask
//                · 20-23 modifier (1 = saturate)
//   source       bits 0-10 number · 11-12 + 28-30 type · 13 relative · 16-23 swizzle
//                · 24-27 modifier (1 = negate, 11 = abs, 12 = -abs)
//
// NOT IMPLEMENTED, and refused loudly rather than approximated: flow control, SM3,
// ps_1_x, integer/bool constants, relative addressing with a separate token. None of the
// 180 shaders wunderbar compiles uses them (its work/tools/check-shaders.mjs), nor do the
// 17 push-the-tempo creates by 8 s (op census of its first recording).

const OPS = {
  0: ['nop', 0], 1: ['mov', 2], 2: ['add', 3], 3: ['sub', 3], 4: ['mad', 4], 5: ['mul', 3],
  6: ['rcp', 2], 7: ['rsq', 2], 8: ['dp3', 3], 9: ['dp4', 3], 10: ['min', 3], 11: ['max', 3],
  12: ['slt', 3], 13: ['sge', 3], 14: ['exp', 2], 15: ['log', 2], 16: ['lit', 2], 17: ['dst', 3],
  18: ['lrp', 4], 19: ['frc', 2], 20: ['m4x4', 3], 21: ['m4x3', 3], 22: ['m3x4', 3],
  23: ['m3x3', 3], 24: ['m3x2', 3], 31: ['dcl', 2], 32: ['pow', 3], 33: ['crs', 3],
  34: ['sgn', 4], 35: ['abs', 2], 36: ['nrm', 2], 37: ['sincos', 4], 46: ['mova', 2],
  65: ['texkill', 1], 66: ['texld', 3], 78: ['expp', 2], 79: ['logp', 2], 80: ['cnd', 4],
  81: ['def', 5], 88: ['cmp', 4], 90: ['dp2add', 4],
};
const USAGE = ['POSITION', 'BLENDWEIGHT', 'BLENDINDICES', 'NORMAL', 'PSIZE', 'TEXCOORD', 'TANGENT',
  'BINORMAL', 'TESSFACTOR', 'POSITIONT', 'COLOR', 'FOG', 'DEPTH', 'SAMPLE'];
const regType = (t) => ((t >>> 28) & 7) | ((t >>> 8) & 0x18);
const XYZW = 'xyzw';

// EVIDENCE: repository.d3d9-layer [PROVEN]
export function parseShader(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tok = (i) => dv.getUint32(i * 4, true);
  const version = tok(0);
  const kind = (version >>> 16) === 0xfffe ? 'vs' : (version >>> 16) === 0xffff ? 'ps' : null;
  if (!kind) throw new Error(`not a shader: version token ${version.toString(16)}`);
  const major = (version >>> 8) & 0xff;
  const minor = version & 0xff;
  if (!((kind === 'vs' && (major === 1 || (major === 2 && minor === 0))) || (kind === 'ps' && major === 2))) throw new Error(`unsupported ${kind}_${major}_${minor}`);
  const out = { kind, major, minor, instructions: [], dcl: [], def: new Map(), ctab: null };
  let i = 1;
  for (;;) {
    if (i * 4 >= bytes.length) throw new Error('ran off the end without an END token');
    const t = tok(i);
    if (t === 0x0000ffff) break;
    const op = t & 0xffff;
    if (op === 0xfffe) {
      const n = (t >>> 16) & 0x7fff;
      if (n >= 1 && tok(i + 1) === 0x42415443) out.ctab = parseCtab(new Uint8Array(bytes.buffer, bytes.byteOffset + (i + 2) * 4, (n - 1) * 4));
      i += 1 + n;
      continue;
    }
    const spec = OPS[op];
    if (!spec) throw new Error(`opcode ${op} at token ${i} is not implemented`);
    const [name, count] = spec;
    const args = [];
    for (let k = 0; k < count; k++) args.push(tok(i + 1 + k));
    if (name === 'dcl') {
      const u = args[0];
      const r = args[1];
      out.dcl.push({ type: regType(r), number: r & 0x7ff, usage: u & 0x1f, usageIndex: (u >>> 16) & 0xf, sampler: (u >>> 27) & 0xf, mask: (r >>> 16) & 0xf });
    } else if (name === 'def') {
      out.def.set(args[0] & 0x7ff, [1, 2, 3, 4].map((k) => dv.getFloat32((i + 1 + k) * 4, true)));
    } else {
      for (const [k, a] of args.entries()) {
        if (k > 0 && (a & 0x2000) && major >= 2) throw new Error(`relative addressing with an index token at ${i}`);
      }
      out.instructions.push({ name, flags: (t >>> 16) & 0xff, args });
    }
    i += 1 + count;
  }
  out.byteLength = (i + 1) * 4;
  return out;
}

// The constant table D3DX embeds: which HLSL global landed in which register.
// Offsets are relative to the start of the table (the byte after the 'CTAB' fourcc).
export function parseCtab(b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const str = (o) => { let s = ''; for (let i = o; i < b.length && b[i]; i++) s += String.fromCharCode(b[i]); return s; };
  const count = dv.getUint32(12, true);
  const info = dv.getUint32(16, true);
  const constants = [];
  for (let k = 0; k < count; k++) {
    const o = info + 20 * k;
    const ti = dv.getUint32(o + 12, true);
    constants.push({
      name: str(dv.getUint32(o, true)),
      set: ['bool', 'int4', 'float4', 'sampler'][dv.getUint16(o + 4, true)],
      index: dv.getUint16(o + 6, true), count: dv.getUint16(o + 8, true),
      rows: dv.getUint16(ti + 4, true), columns: dv.getUint16(ti + 6, true),
      class: dv.getUint16(ti, true), type: dv.getUint16(ti + 2, true),
    });
  }
  return { creator: str(dv.getUint32(4, true)), target: str(dv.getUint32(24, true)), constants };
}

const f = (x) => {
  if (!Number.isFinite(x)) throw new Error(`non-finite shader constant ${x}`);
  const s = Math.fround(x).toString();
  return /[.e]/.test(s) ? s : `${s}.0`;
};

// -> { glsl, kind, inputs: [{register, usage, usageIndex}], samplers: [{register, type}],
//      outputs/varyings used, constants: highest uniform register referenced }
export function toGLSL(sh) {
  const vs = sh.kind === 'vs';
  const C = vs ? 'uVC' : 'uPC';
  const temps = new Set();
  const varyOut = new Set();
  const lines = [];
  let maxConst = -1;
  const samplerType = new Map(sh.dcl.filter((d) => d.type === 10).map((d) => [d.number, d.sampler]));

  const regName = (type, n, isDest) => {
    switch (type) {
      case 0: temps.add(n); return `r${n}`;
      case 1: return vs ? `v${n}` : `vD${n}`;
      case 2:
        if (sh.def.has(n)) return `k${n}`;
        maxConst = Math.max(maxConst, n);
        return `${C}[${n}]`;
      case 3: if (vs) return 'a0'; varyOut.add(`vT${n}`); return `vT${n}`;
      case 4: if (!vs) break; return ['oPos', 'oFog', 'oPts'][n];
      case 5: if (!vs) break; varyOut.add(`vD${n}`); return `vD${n}`;
      case 6: if (!vs) break; varyOut.add(`vT${n}`); return `vT${n}`;
      case 8: return `oC${n}`;
      case 10: return `s${n}`;
      default: break;
    }
    throw new Error(`register type ${type} (${isDest ? 'dest' : 'source'}) is not implemented in a ${sh.kind}`);
  };
  const src = (t) => {
    const type = regType(t);
    const n = t & 0x7ff;
    let e;
    if (type === 2 && (t & 0x2000)) { maxConst = Math.max(maxConst, 95); e = `${C}[a0 + ${n}]`; } else e = regName(type, n, false);
    const sw = [0, 1, 2, 3].map((k) => XYZW[(t >>> (16 + 2 * k)) & 3]).join('');
    if (sw !== 'xyzw') e = `${e}.${sw}`;
    const mod = (t >>> 24) & 0xf;
    if (mod === 0) return e;
    if (mod === 1) return `(-${e})`;
    if (mod === 11) return `abs(${e})`;
    if (mod === 12) return `(-abs(${e}))`;
    throw new Error(`source modifier ${mod} is not implemented`);
  };
  const assign = (t, expr) => {
    const type = regType(t);
    const n = t & 0x7ff;
    const mask = (t >>> 16) & 0xf;
    const mod = (t >>> 20) & 0xf;
    if (mod & ~3) throw new Error(`destination modifier ${mod} is not implemented`);
    let e = expr;
    if (mod & 1) e = `clamp(${e}, 0.0, 1.0)`;
    if (type === 3 && vs) { lines.push(`a0 = int(floor((${e}).x));`); return; }
    const name = regName(type, n, true);
    const m = [0, 1, 2, 3].filter((k) => mask & (1 << k)).map((k) => XYZW[k]).join('');
    lines.push(m === 'xyzw' ? `${name} = ${e};` : `${name}.${m} = (${e}).${m};`);
  };
  const rows = (t, k) => { // matrix operand: k consecutive constant registers, unswizzled
    if (regType(t) !== 2) throw new Error('matrix operand is not a constant register');
    const n = t & 0x7ff;
    return Array.from({ length: k }, (_, j) => regName(2, n + j, false));
  };

  for (const { name, flags, args: a } of sh.instructions) {
    const s = (k) => src(a[k]);
    switch (name) {
      case 'nop': break;
      case 'mov': assign(a[0], s(1)); break;
      case 'mova': lines.push(`a0 = int(floor((${s(1)}).x + 0.5));`); break;
      case 'add': assign(a[0], `(${s(1)} + ${s(2)})`); break;
      case 'sub': assign(a[0], `(${s(1)} - ${s(2)})`); break;
      case 'mul': assign(a[0], `(${s(1)} * ${s(2)})`); break;
      case 'mad': assign(a[0], `(${s(1)} * ${s(2)} + ${s(3)})`); break;
      case 'rcp': assign(a[0], `vec4(1.0 / (${s(1)}).x)`); break;
      case 'rsq': assign(a[0], `vec4(inversesqrt(abs((${s(1)}).x)))`); break;
      case 'dp3': assign(a[0], `vec4(dot((${s(1)}).xyz, (${s(2)}).xyz))`); break;
      case 'dp4': assign(a[0], `vec4(dot(${s(1)}, ${s(2)}))`); break;
      case 'min': assign(a[0], `min(${s(1)}, ${s(2)})`); break;
      case 'max': assign(a[0], `max(${s(1)}, ${s(2)})`); break;
      case 'slt': assign(a[0], `vec4(lessThan(${s(1)}, ${s(2)}))`); break;
      case 'sge': assign(a[0], `vec4(greaterThanEqual(${s(1)}, ${s(2)}))`); break;
      case 'exp': case 'expp': assign(a[0], `exp2(${s(1)})`); break;
      case 'log': case 'logp': assign(a[0], `log2(abs(${s(1)}))`); break;
      case 'frc': assign(a[0], `fract(${s(1)})`); break;
      case 'abs': assign(a[0], `abs(${s(1)})`); break;
      case 'sgn': assign(a[0], `sign(${s(1)})`); break;
      case 'pow': assign(a[0], `pow(abs(${s(1)}), ${s(2)})`); break;
      case 'crs': assign(a[0], `vec4(cross((${s(1)}).xyz, (${s(2)}).xyz), 0.0)`); break;
      case 'nrm': assign(a[0], `(${s(1)} * inversesqrt(dot((${s(1)}).xyz, (${s(1)}).xyz)))`); break;
      case 'lrp': assign(a[0], `mix(${s(3)}, ${s(2)}, ${s(1)})`); break;
      case 'cmp': assign(a[0], `mix(${s(3)}, ${s(2)}, vec4(greaterThanEqual(${s(1)}, vec4(0.0))))`); break;
      case 'cnd': assign(a[0], `mix(${s(3)}, ${s(2)}, vec4(greaterThan(${s(1)}, vec4(0.5))))`); break;
      case 'dp2add': assign(a[0], `vec4(dot((${s(1)}).xy, (${s(2)}).xy) + (${s(3)}).x)`); break;
      case 'sincos': assign(a[0], `vec4(cos((${s(1)}).x), sin((${s(1)}).x), 0.0, 0.0)`); break;
      case 'lit': lines.push(`{ vec4 q = ${s(1)}; float p = clamp(q.w, -127.9961, 127.9961);`); assign(a[0], 'vec4(1.0, max(q.x, 0.0), (q.x > 0.0 && q.y > 0.0) ? pow(q.y, p) : 0.0, 1.0)'); lines.push('}'); break;
      case 'dst': assign(a[0], `vec4(1.0, (${s(1)}).y * (${s(2)}).y, (${s(1)}).z, (${s(2)}).w)`); break;
      case 'm4x4': { const r = rows(a[2], 4); assign(a[0], `vec4(${r.map((x) => `dot(${s(1)}, ${x})`).join(', ')})`); break; }
      case 'm4x3': { const r = rows(a[2], 3); assign(a[0], `vec4(${r.map((x) => `dot(${s(1)}, ${x})`).join(', ')}, 0.0)`); break; }
      case 'm3x4': { const r = rows(a[2], 4); assign(a[0], `vec4(${r.map((x) => `dot((${s(1)}).xyz, ${x}.xyz)`).join(', ')})`); break; }
      case 'm3x3': { const r = rows(a[2], 3); assign(a[0], `vec4(${r.map((x) => `dot((${s(1)}).xyz, ${x}.xyz)`).join(', ')}, 0.0)`); break; }
      case 'm3x2': { const r = rows(a[2], 2); assign(a[0], `vec4(${r.map((x) => `dot((${s(1)}).xyz, ${x}.xyz)`).join(', ')}, 0.0, 0.0)`); break; }
      case 'texkill': lines.push(`if (any(lessThan((${src(a[0])}).xyz, vec3(0.0)))) discard;`); break;
      case 'texld': {
        if (flags & ~3) throw new Error(`texld flags ${flags}`);
        const n = a[2] & 0x7ff;
        const ty = samplerType.get(n);
        const c = s(1);
        if (ty === 2) assign(a[0], flags & 1 ? `textureProj(s${n}, ${c})` : flags & 2 ? `texture(s${n}, (${c}).xy, (${c}).w)` : `texture(s${n}, (${c}).xy)`);
        else if (ty === 3) assign(a[0], flags & 2 ? `texture(s${n}, (${c}).xyz, (${c}).w)` : `texture(s${n}, (${c}).xyz)`);
        else throw new Error(`sampler s${n} has undeclared or unsupported type ${ty}`);
        break;
      }
      default: throw new Error(`no emitter for ${name}`);
    }
  }

  const inputs = sh.dcl.filter((d) => d.type === 1 && vs).map((d) => ({ register: d.number, usage: USAGE[d.usage], usageIndex: d.usageIndex }));
  const samplers = [...samplerType].map(([register, type]) => ({ register, type: type === 3 ? 'cube' : '2d' }));
  const head = ['#version 300 es', 'precision highp float;', 'precision highp int;'];
  const decl = [];
  for (const [n, v] of sh.def) decl.push(`const vec4 k${n} = vec4(${v.map(f).join(', ')});`);
  if (maxConst >= 0) decl.push(`uniform vec4 ${C}[${vs ? 96 : 32}];`);
  const body = [];
  if (vs) {
    for (const d of inputs) decl.push(`layout(location = ${d.register}) in vec4 v${d.register};`);
    for (const v of [...varyOut].sort()) decl.push(`out vec4 ${v};`);
    // uD3D = (1/targetWidth, -1/targetHeight): Direct3D 9 samples a pixel at its integer
    // coordinate, GL at +0.5, so geometry moves half a pixel right and down. y is then
    // negated so that row 0 of the render target is the TOP row, as in Direct3D, and z
    // goes from D3D's [0, w] to GL's [-w, w].
    decl.push('uniform vec2 uD3D;');
    // The engine draws one mesh several times with DIFFERENT vertex shaders (Ambient, then
    // Interaction once per light) and relies on equal depth: the later passes use
    // ZFUNC = LESSEQUAL with blending off and overwrite the earlier one. Without this
    // qualifier a GLSL compiler may contract the same position arithmetic differently in
    // each program, and the later pass then fails the depth test in patches (seen on the
    // first replay of the Environment scene, where the ambient pass showed through).
    decl.push('invariant gl_Position;');
    body.push('vec4 oPos = vec4(0.0, 0.0, 0.0, 1.0); vec4 oFog = vec4(0.0); vec4 oPts = vec4(1.0); int a0 = 0;');
    for (const v of [...varyOut].sort()) body.push(`${v} = vec4(0.0, 0.0, 0.0, 1.0);`);
  } else {
    const ins = new Set(sh.dcl.filter((d) => d.type === 3 || d.type === 1).map((d) => (d.type === 3 ? `vT${d.number}` : `vD${d.number}`)));
    for (const v of varyOut) ins.add(v);
    for (const v of [...ins].sort()) decl.push(`in vec4 ${v};`);
    for (const { register, type } of samplers) decl.push(`uniform ${type === 'cube' ? 'samplerCube' : 'sampler2D'} s${register};`);
    decl.push('uniform vec2 uAlphaTest;   // x: D3DCMP function (0 = test off), y: reference in [0,1]');
    decl.push('layout(location = 0) out vec4 oC0;');
    body.push('oC0 = vec4(0.0);');
  }
  for (const n of [...temps].sort((x, y) => x - y)) body.push(`vec4 r${n} = vec4(0.0);`);
  const tail = vs
    ? ['gl_Position = vec4(oPos.x + uD3D.x * oPos.w, -(oPos.y + uD3D.y * oPos.w), 2.0 * oPos.z - oPos.w, oPos.w);', 'gl_PointSize = oPts.x;']
    : ['if (uAlphaTest.x > 0.5) { float a = oC0.a, r = uAlphaTest.y; int fn = int(uAlphaTest.x);',
      '  bool pass = fn == 1 ? false : fn == 2 ? a < r : fn == 3 ? a == r : fn == 4 ? a <= r : fn == 5 ? a > r : fn == 6 ? a != r : fn == 7 ? a >= r : true;',
      '  if (!pass) discard; }'];
  const glsl = [...head, ...decl, 'void main() {', ...[...body, ...lines, ...tail].map((l) => `  ${l}`), '}', ''].join('\n');
  return { glsl, kind: sh.kind, inputs, samplers, varyings: [...varyOut].sort(), maxConst };
}
