// script.js — the "Demoscript system by sarix3state" compiler.
//
// Ported from Axiom.dll: cAxScript::Load @ 0x10005f80 (text gathering and the
// preprocessor) and cAxScript::Translate @ 0x10006530 (the statement
// classifier and the material/texture/register/sound declarations).
//
// The pack ships one script.txt plus one .txt per effect directory, pulled in
// with #include. The output of this module is everything the runtime needs:
// the declared textures and materials, the effect instances, the sound block,
// and the timeline as a flat list of events in FILE ORDER — which is the order
// cAxDemo::Run applies them in, including the PREDEMO initialisation block
// that fires on the first iteration because its timestamp is -1000000.
import { Material, Texture, ENV_NONE, ENV_UV1, ENV_UV2 } from './materials.js';
import { D3DCULL_NONE, D3DCULL_CW, D3DCULL_CCW } from './shared/minid3d7.js';

/** effect index -3 is the built-in `system` pseudo-effect (cAxDemo::Run). */
export const EFFECT_SYSTEM = -3;

/**
 * Strip comments. The script uses both C forms; `//#define ...` lines in
 * script.txt are commented-out settings and must NOT be preprocessed, which
 * falls out of stripping before anything else looks at the text.
 *
 * The original replaces comments with SPACES rather than deleting them
 * (replaceCommentWithSpaces, called from Load); the result is the same for
 * a tokeniser that splits on whitespace.
 */
function stripComments(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end === -1 ? text.length : end + 1;
      continue;
    }
    if (text[i] === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
      continue;
    }
    out += text[i];
  }
  return out;
}

const tokens = (line) => line.trim().split(/[\s]+/).filter(Boolean);

/**
 * Compile a script and everything it includes.
 *
 * `readFile(path)` returns the text of a pack file for a script-style path
 * (`.\flower\flower.txt`); the caller owns the pack, so this module stays a
 * pure function of the text it is given.
 */
export function compileScript(rootText, readFile, { plugins = [] } = {}) {
  const defines = new Map();
  const textures = [];
  const materials = [];
  const instances = [];          // { name, plugin } in REGISTER order
  const events = [];             // { timeMs, target, param, value } in file order
  const sound = { filename: null, start: 0, length: 0, nosound: false };
  const warnings = [];

  const instanceIndex = new Map();
  // cAxEffectManager::LoadBaseEffects @ 0x10003530 scans *.srx (and *.sag),
  // then registers ONE INSTANCE PER PLUGIN under the plugin's own name. So
  // `sphere`, `fire`, `kubus` and friends are addressable by the timeline
  // without ever appearing in a REGISTER line; script REGISTERs create
  // ADDITIONAL named instances (`332` is a second instance of plugin `33`,
  // the three `credits*` are three instances of `credits`).
  const registerInstance = (name, plugin) => {
    const key = name.toLowerCase();
    if (instanceIndex.has(key)) return instanceIndex.get(key);
    const id = instances.length;
    instances.push({ name, plugin });
    instanceIndex.set(key, id);
    return id;
  };

  for (const plugin of plugins) registerInstance(plugin, plugin);

  // A #define substitutes whole tokens only, and PREDEMO is just a #define
  // whose value is -1000000 — that is the entire mechanism by which the
  // initialisation block runs before the music starts.
  const substitute = (tok) => (defines.has(tok) ? defines.get(tok) : tok);

  const compileText = (text, sourceName, depth) => {
    if (depth > 8) throw new Error(`script: #include nested too deeply at ${sourceName}`);
    // cAxScript::Load @ 0x10005f80 lowercases EVERY LINE the moment it reads
    // it (`cAxStr::toLower` at 0x10005fd1), before comments are blanked and
    // before defines are substituted. That single call is why the whole script
    // language is case-insensitive — and it is load-bearing: script.txt writes
    // `PREDEMo` on five lines, and without the lowercase those would not match
    // the `#define PREDEMO` and would be read by atoi as time 0 instead of
    // initialisation.
    const lines = stripComments(text.toLowerCase()).split(/\r?\n/);

    for (let ln = 0; ln < lines.length; ln++) {
      const raw = lines[ln];
      const t = tokens(raw);
      if (!t.length) continue;
      const head = t[0].toLowerCase();

      if (head === '#define') {
        if (t.length >= 3) defines.set(t[1], t[2]);
        continue;
      }
      if (head === '#include') {
        const included = readFile(t[1]);
        if (included == null) { warnings.push(`${sourceName}:${ln + 1}: #include ${t[1]} not found in the pack`); continue; }
        compileText(included, t[1], depth + 1);
        continue;
      }

      if (head === 'texture') {
        // texture <name> primary|secondary [nomipmap] <path>
        const kind = (t[2] ?? '').toLowerCase();
        if (kind !== 'primary' && kind !== 'secondary') {
          // Axiom errors here: "Only primary or secondary are valid".
          throw new Error(`${sourceName}:${ln + 1}: texture '${t[1]}': only primary or secondary are valid, got '${t[2]}'`);
        }
        // `nomipmap` is a KEYWORD ANYWHERE IN THE TOKEN LIST, not a fixed
        // column: Axiom's parser (0x1000750b) walks the remaining tokens and
        // compares each against the literal, clearing the mip flag at
        // [ESP+0x5c] and consuming the token when it matches; everything else
        // accumulates into the path. The flag is pushed straight into
        // AddTexture at 0x100075c6, and defaults SET — so a texture that says
        // nothing gets mipmaps, which is nearly all of them here.
        const rest = t.slice(3).filter(Boolean);
        const mipmap = !rest.some((x) => x.toLowerCase() === 'nomipmap');
        const path = rest.find((x) => x.toLowerCase() !== 'nomipmap');
        textures.push({ name: t[1], stage: kind === 'primary' ? 0 : 1, path, mipmap });
        continue;
      }

      if (head === 'material') {
        // material { name X / texture A [/ texture B] / [calcenv] [additive]
        //            [envmodulate] [cull none|cw|ccw] }
        //
        // UNKNOWN KEYWORDS ARE SILENTLY IGNORED — the parser is a chain of
        // equality tests with no else and no diagnostic. smoke.txt writes
        // `envcalc` where it means `calcenv`, and the typo therefore does
        // nothing at all: smokemat ends up with no env mode. It goes
        // unnoticed because the smoke plugin computes its own env UVs. The
        // typo is recorded as a warning here and otherwise preserved.
        const mat = { name: null, texNames: [], env: ENV_NONE, envRequested: false, additive: false, modulate: false, cull: D3DCULL_CCW };
        let closed = false;
        while (++ln < lines.length) {
          const m = tokens(lines[ln]);
          if (!m.length) continue;
          const k = m[0].toLowerCase();
          if (k === '}') { closed = true; break; }
          if (k === '{') continue;
          else if (k === 'name') mat.name = m[1];
          else if (k === 'texture') mat.texNames.push(m[1]);
          else if (k === 'calcenv') mat.envRequested = true;
          else if (k === 'additive') mat.additive = true;
          else if (k === 'envmodulate') mat.modulate = true;
          else if (k === 'cull') {
            const c = (m[1] ?? '').toLowerCase();
            if (c === 'none') mat.cull = D3DCULL_NONE;
            else if (c === 'cw') mat.cull = D3DCULL_CW;
            else if (c === 'ccw') mat.cull = D3DCULL_CCW;
          } else {
            warnings.push(`${sourceName}:${ln + 1}: material '${mat.name ?? '?'}': unknown keyword '${m[0]}' ignored (as the original ignores it)`);
          }
        }
        if (!closed) throw new Error(`${sourceName}: material '${mat.name ?? '?'}' is not closed`);
        materials.push(mat);
        continue;
      }

      if (head === 'register') {
        registerInstance(t[1], t[2]);
        continue;
      }

      if (head === 'sound') {
        const key = (t[1] ?? '').toLowerCase();
        if (key === 'filename') sound.filename = t[2];
        else if (key === 'start') sound.start = parseInt(t[2], 10);
        else if (key === 'length') sound.length = parseInt(t[2], 10);
        else if (key === 'nosound') sound.nosound = String(t[2]).toLowerCase() === 'true';
        continue;
      }

      // Otherwise: a timeline line. The first token is a time, either a
      // literal (leading zeros are fine, atoi) or a #define such as PREDEMO.
      const timeTok = substitute(t[0]);
      const timeMs = parseInt(timeTok, 10);
      if (!Number.isFinite(timeMs)) {
        warnings.push(`${sourceName}:${ln + 1}: unrecognised statement '${t[0]}' ignored`);
        continue;
      }
      const target = (t[1] ?? '').toLowerCase();
      const param = (t[2] ?? '').toLowerCase();
      const valueTok = substitute(t[3] ?? '');
      events.push({ timeMs, target, param, value: valueTok, source: `${sourceName}:${ln + 1}` });
    }
  };

  compileText(rootText, 'script.txt', 0);

  // `calcenv` resolves against the textures the material ended up with — the
  // engine picks UV2 when there are two textures, UV1 when there is only a
  // primary, and no env at all when there is no primary (Translate @ 0x1000561f).
  for (const mat of materials) {
    if (!mat.envRequested) continue;
    if (mat.texNames.length === 0) mat.env = ENV_NONE;
    else if (mat.texNames.length === 1) mat.env = ENV_UV1;
    else mat.env = ENV_UV2;
  }

  // Every REGISTER may also appear inside an effect's own .txt (several do),
  // and the timeline references instances by name, so the map is what the
  // runtime binds against.
  return { defines, textures, materials, instances, events, sound, warnings };
}

/**
 * Build the runtime texture/material tables from a compiled script.
 * Kept separate so the compiler stays free of device concerns.
 */
export function buildMaterials(compiled, { textureManager, materialManager, loadTexture }) {
  const texIds = new Map();
  for (const decl of compiled.textures) {
    const tex = loadTexture(decl);       // caller decodes the image and makes the GL texture
    if (!tex) continue;
    tex.stage = decl.stage;
    texIds.set(decl.name.toLowerCase(), textureManager.add(tex));
  }
  for (const decl of compiled.materials) {
    const ids = decl.texNames.map((n) => texIds.get(String(n).toLowerCase()) ?? -1);
    materialManager.add(new Material(decl.name, {
      primary: ids[0] ?? -1,
      secondary: ids[1] ?? -1,
      modulate: decl.modulate,
      additive: decl.additive,
      cull: decl.cull,
      env: decl.env,
    }));
  }
  return texIds;
}
