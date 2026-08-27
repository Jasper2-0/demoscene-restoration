#!/usr/bin/env node
// overlay-vs-trace.mjs — check the fullscreen overlay against the original's stream.
//
//   node overlay-vs-trace.mjs <oracle-overlay.json>
//
// MODE:       CHECK — exits 1 when drawOverlay does not emit what the original did.
// OBSERVABLE: the ortho box, the GL state between it and the first quad, and every
//             one of the sixteen (x, y, z, s, t) vertices in submission order.
// UNITS:      window pixels for position, texture fractions for s and t.
//
// THIS RUNS THE DRAWER, IT DOES NOT RE-READ THE RECORDING. `drawOverlay` is called
// against a stub that records the calls, and the recorded stream is compared with the
// oracle. A gate that only asserted properties of the extracted JSON would be
// asserting the recording against itself; the port has to be the thing under test.
//
// THE RECORDING'S 632x453 IS NOT AN ASPECT THE ENGINE CHOSE — it is the Xvfb client
// area under Wine. The drawer is therefore called AT THE ORACLE'S OWN ORTHO BOX, read
// from the artifact, and positions are compared in those pixels. Nothing here
// hardcodes a window size, and a port at 640x480 is not thereby declared wrong.
//
// WHAT IS CHECKED BEYOND EQUALITY. The sixteen texture coordinates are also checked
// against the rule s = u|2x/W - 1|, t = v|2y/H - 1| IN THE RECORDING, independently of
// the drawer. Equality alone would pass a drawer that had simply memorised the
// numbers; the invariant says the layout has a reason, and it is the reason the seam
// of a 640x480 image in four 512x256 tiles falls exactly down the middle.
//
// VALIDATION: OVERLAY_TRACE_SABOTAGE=nocentre gives every tile the whole 0..u range
//             across its own half instead of measuring from the centre. =tileorder
//             swaps the two bottom tiles. =noflip drops the absolute value from the
//             uv rule, so the left and bottom halves run negative. =blend enables
//             blending, which the original explicitly disables. All exit 1.
//
// Exit: 0 the stream matches · 1 it does not · 77 no oracle artifact (absent)
import { readFileSync, existsSync } from 'node:fs';
import { OVERLAY, OVERLAY_QUADS, overlayUV, drawOverlay } from '../js/effects.js';

const oraclePath = process.argv[2];
if (!oraclePath) { console.error('usage: overlay-vs-trace.mjs <oracle-overlay.json>'); process.exit(2); }
if (!existsSync(oraclePath)) { console.error(`no ${oraclePath} (absent)`); process.exit(77); }

const SABOTAGE = process.env.OVERLAY_TRACE_SABOTAGE ?? '';
const TOL = 1e-4;
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.tiles?.length) { console.error(`${oraclePath}: no tiles (absent)`); process.exit(77); }

const fail = [];
const W = o.ortho.right - o.ortho.left;
const H = o.ortho.top - o.ortho.bottom;

// --- the stub. Records the calls drawOverlay makes, and nothing else.
function stub() {
  const s = {
    PROJECTION: 0, MODELVIEW: 1, QUADS: 1,
    ops: [], quads: [], _q: null, _uv: [0, 0], _tex: null, _unit: 0,
    matrixMode(m) { s.ops.push(`matrixMode ${m}`); },
    pushMatrix() { s.ops.push('pushMatrix'); },
    popMatrix() { s.ops.push('popMatrix'); },
    loadIdentity() { s.ops.push('loadIdentity'); },
    ortho(l, r, b, t, n, f) { s.ops.push(`ortho ${l} ${r} ${b} ${t} ${n} ${f}`); s.orthoArgs = [l, r, b, t, n, f]; },
    activeTexture(u) { s._unit = u; s.ops.push(`activeTexture ${u}`); },
    enableTexture(on) { s.ops.push(`enableTexture ${s._unit} ${!!on}`); },
    enableLighting(on) { s.ops.push(`enableLighting ${!!on}`); },
    enableCullFace(on) { s.ops.push(`enableCullFace ${!!on}`); },
    enableDepthTest(on) { s.ops.push(`enableDepthTest ${!!on}`); },
    enableBlend(on) { s.ops.push(`enableBlend ${!!on}`); },
    depthMask(on) { s.ops.push(`depthMask ${!!on}`); },
    color4(r, g, b, a) { s.ops.push(`color4 ${r} ${g} ${b} ${a}`); },
    bindTexture(t) { s._tex = t; s.ops.push(`bindTexture ${t}`); },
    begin(m) { s._q = { texture: s._tex, mode: m, verts: [] }; },
    texCoord2(u, v) { s._uv = [u, v]; },
    vertex3(x, y, z) { s._q.verts.push({ x, y, z, s: s._uv[0], t: s._uv[1] }); },
    end() { s.quads.push(s._q); s._q = null; },
  };
  return s;
}

// --- sabotage acts on the drawer's own table, not on the comparison.
function quadsUnderSabotage() {
  if (SABOTAGE === 'tileorder') {
    const q = OVERLAY_QUADS.slice();
    [q[0], q[1]] = [q[1], q[0]];
    return q;
  }
  return OVERLAY_QUADS;
}
function uvUnderSabotage(nx, ny) {
  if (SABOTAGE === 'nocentre') return [OVERLAY.u * nx, OVERLAY.v * ny];   // one texture stretched over the screen
  if (SABOTAGE === 'noflip') return [OVERLAY.u * (2 * nx - 1), OVERLAY.v * (2 * ny - 1)];
  return overlayUV(nx, ny);
}

const gl = stub();
if (SABOTAGE === 'tileorder' || SABOTAGE === 'nocentre' || SABOTAGE === 'noflip') {
  // Re-emit by hand under the drawer's own bracket, so only the sabotaged part differs.
  const tiles = [11, 22, 33, 44];
  gl.matrixMode(gl.PROJECTION); gl.pushMatrix(); gl.loadIdentity();
  gl.ortho(0, W, 0, H, -1, 1);
  gl.matrixMode(gl.MODELVIEW); gl.pushMatrix(); gl.loadIdentity();
  gl.activeTexture(1); gl.enableTexture(false); gl.activeTexture(0); gl.enableTexture(true);
  gl.enableLighting(false); gl.enableCullFace(false); gl.enableDepthTest(false);
  gl.depthMask(false); gl.enableBlend(false); gl.color4(1, 1, 1, 1);
  for (const [i, quad] of quadsUnderSabotage().entries()) {
    gl.bindTexture(tiles[i]); gl.begin(gl.QUADS);
    for (const [nx, ny] of quad) { const [s, t] = uvUnderSabotage(nx, ny); gl.texCoord2(s, t); gl.vertex3(nx * W, ny * H, OVERLAY.z); }
    gl.end();
  }
  gl.depthMask(true); gl.enableDepthTest(true);
  gl.matrixMode(gl.PROJECTION); gl.popMatrix(); gl.matrixMode(gl.MODELVIEW); gl.popMatrix();
} else {
  if (SABOTAGE === 'blend') { const real = gl.enableBlend; gl.enableBlend = (on) => real(SABOTAGE === 'blend' ? true : on); }
  if (drawOverlay(gl, [11, 22, 33, 44], W, H) !== true) fail.push('drawOverlay refused four tiles');
}

// --- 1. the ortho box
{
  const [l, r, b, t, n, f] = gl.orthoArgs ?? [];
  const want = [o.ortho.left, o.ortho.right, o.ortho.bottom, o.ortho.top, o.ortho.near, o.ortho.far];
  for (const [i, k] of ['left', 'right', 'bottom', 'top', 'near', 'far'].entries()) {
    const got = [l, r, b, t, n, f][i];
    if (Math.abs(got - want[i]) > TOL) fail.push(`ortho ${k}: drawer ${got}, recording ${want[i]}`);
  }
}

// --- 2. the state the original sets, by its GL enum, translated once here
{
  const has = (re) => o.state.some((x) => re.test(x));
  const need = [
    [/glDisable cap 2896/, 'enableLighting false', 'lighting off'],
    [/glDisable cap 2884/, 'enableCullFace false', 'cull face off'],
    [/glDisable cap 2929/, 'enableDepthTest false', 'depth test off'],
    [/glDepthMask flag 0/, 'depthMask false', 'depth writes off'],
    [/glDisable cap 3042/, 'enableBlend false', 'blend off'],
    [/glColor4f red 1.000000, green 1.000000, blue 1.000000, alpha 1.000000/, 'color4 1 1 1 1', 'white'],
    [/glActiveTextureARB texture 33985/, 'activeTexture 1', 'unit 1 selected'],
    [/glActiveTextureARB texture 33984/, 'activeTexture 0', 'unit 0 selected'],
  ];
  for (const [re, op, what] of need) {
    if (!has(re)) { fail.push(`the recording does not show ${what} — this gate's translation of the enums is wrong`); continue; }
    if (!gl.ops.includes(op)) fail.push(`the original sets ${what}, the drawer never does (no "${op}")`);
  }
  // Unit 1's texture is disabled and unit 0's enabled — order matters, so check the pair.
  const u1 = gl.ops.indexOf('enableTexture 1 false');
  const u0 = gl.ops.indexOf('enableTexture 0 true');
  if (u1 < 0) fail.push('the original disables GL_TEXTURE_2D on unit 1, the drawer does not');
  if (u0 < 0) fail.push('the original enables GL_TEXTURE_2D on unit 0, the drawer does not');
  if (u1 >= 0 && u0 >= 0 && u1 > u0) fail.push('the drawer enables unit 0 before disabling unit 1; the original does the reverse');
}

// --- 3. every vertex, in submission order
if (gl.quads.length !== o.tiles.length) {
  fail.push(`drawer submits ${gl.quads.length} quad(s), the recording ${o.tiles.length}`);
} else {
  for (const [i, want] of o.tiles.entries()) {
    const got = gl.quads[i];
    if (got.mode !== 1) fail.push(`tile ${i}: begin mode ${got.mode}, expected MiniGL QUADS (1)`);
    if (got.verts.length !== want.verts.length) {
      fail.push(`tile ${i}: ${got.verts.length} vertices, the recording ${want.verts.length}`);
      continue;
    }
    for (const [k, wv] of want.verts.entries()) {
      const gv = got.verts[k];
      for (const c of ['x', 'y', 'z', 's', 't']) {
        if (Math.abs(gv[c] - wv[c]) > TOL) {
          fail.push(`tile ${i} vertex ${k} ${c}: drawer ${gv[c]}, recording ${wv[c]}`);
        }
      }
    }
  }
}

// --- 4. the invariant, read out of the RECORDING and not out of the drawer
let worst = 0;
for (const tile of o.tiles) {
  for (const v of tile.verts) {
    const s = OVERLAY.u * Math.abs(2 * (v.x - o.ortho.left) / W - 1);
    const t = OVERLAY.v * Math.abs(2 * (v.y - o.ortho.bottom) / H - 1);
    worst = Math.max(worst, Math.abs(s - v.s), Math.abs(t - v.t));
  }
}
if (worst > TOL) {
  fail.push(`the recorded texture coordinates do not follow s=u|2x/W-1|, t=v|2y/H-1| — worst ${worst.toExponential(3)}`);
}

const verts = o.tiles.reduce((n, t) => n + t.verts.length, 0);
console.log(`overlay-vs-trace: ${o.groups} recorded group(s), ${o.tiles.length} tiles, ${verts} vertices`);
console.log(`  ortho box               ${W} x ${H}`);
console.log(`  uv-from-position worst  ${worst.toExponential(3)}  (tolerance ${TOL})`);

if (o.tiles.length !== 4 || verts !== 16) {
  console.error(`FAIL precondition: expected 4 tiles of 4 vertices, got ${o.tiles.length} and ${verts}`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 15)) console.error('  ' + m);
  if (fail.length > 15) console.error(`  … and ${fail.length - 15} more`);
  process.exit(1);
}
console.log('  the drawer emits the original\'s ortho, state and sixteen vertices, in its order');
process.exit(0);
