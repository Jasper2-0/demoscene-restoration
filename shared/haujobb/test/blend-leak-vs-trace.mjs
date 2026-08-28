#!/usr/bin/env node
// blend-leak-vs-trace.mjs — the blend state the engine leaves behind, and inherits.
//
//   node blend-leak-vs-trace.mjs <oracle-blend-leak.json> <scene-dir>
//
// MODE:       CHECK — exits 1 when the port tidies up where the original does not.
// OBSERVABLE: whether `drawTunnel` leaves GL_BLEND enabled, and whether `drawScene`'s
//             opaque pass forces it off before drawing — both as CALL STREAMS, through
//             a recording stub in place of MiniGL.
// UNITS:      call names and GL enum values.
//
// THIS GATE IS ABOUT TWO CALLS THAT MUST NOT HAPPEN, which is why it checks streams and
// not pixels. The engine's display lists tidy up after themselves: an opaque material's
// list enables texture and cull, draws, disables them; a blended material's list does
// the same for GL_BLEND. THE TUNNEL EFFECT IS IMMEDIATE MODE AND DOES NOT — and it is
// the last link in Genoaux's chain. Its glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA)
// survives the frame boundary. The recording proves it: 31 state calls separate the
// tunnel's last star from the next frame's first draw and NONE of them touches
// GL_BLEND, and the list that is drawn first does not touch it either.
//
// What inherits it is Silhuets, whose materials are amount 1 — so glColor4f(1,1,1,1),
// so alpha 1, so `src + dst`. An "opaque" BLACK mesh then adds nothing and STOPS
// OCCLUDING. Its silhouettes vanish, its white sphere saturates, and the
// render-to-texture capture that Tunnel_Plane's three spheres resample is a far
// brighter image.
//
// It was most of the remaining difference from the original, and the port hid it TWICE:
// `drawScene` disabled blend defensively before its opaque pass, and `?t=` renders one
// cold frame, while the defect only exists from FRAME TWO. Measured at a pinned
// t = 20 s: frame 1 gives 172.4 over the rectangle that differed most and frame 2
// onward gives 218.3, against the original's 218.7 — and whole-frame mean |diff| went
// 3.99 to 2.77, pixels-within-8 92.9% to 93.7%.
//
// A DEFENSIVE RESET IS A SILENT CORRECTION. Putting state back "to be safe" is the
// habit that produced this: it is invisible, it looks like hygiene, and it quietly
// fixes a bug the original ships.
//
// VALIDATION: BLEND_LEAK_SABOTAGE=restore has drawTunnel disable blend at the end.
//             =forceoff has drawScene's opaque pass disable it before drawing.
//             =claimdisabled inverts the recording's premise. All exit 1.
//
// Exit: 0 the port inherits as the original does · 1 it does not · 77 no artifact
import { readFileSync, existsSync } from 'node:fs';
import { drawTunnel } from '../js/effects.js';
import { drawScene } from '../js/scene.js';
import { parseHjb } from '../js/hjb.js';

const [oraclePath, sceneDir] = process.argv.slice(2);
if (!oraclePath || !sceneDir) {
  console.error('usage: blend-leak-vs-trace.mjs <oracle-blend-leak.json> <scene-dir>');
  process.exit(2);
}
for (const p of [oraclePath, sceneDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}
const SABOTAGE = process.env.BLEND_LEAK_SABOTAGE ?? '';
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.callsBetween?.length) { console.error(`${oraclePath}: no recorded gap (absent)`); process.exit(77); }

const recorder = () => {
  const rec = [];
  const noop = () => {};
  return { rec, PROJECTION: 0, MODELVIEW: 1,
    matrixMode: noop, loadIdentity: noop, multMatrix: noop, pushMatrix: noop, popMatrix: noop,
    translate: noop, rotate: noop, scale: noop,
    enableTexture: noop, bindTexture: noop, texGenSphereMap: noop, color4: noop,
    enableBlend(on) { rec.push(['blend', !!on]); },
    blendFunc(s, d) { rec.push(['blendFunc', s, d]); },
    drawMesh() { rec.push(['draw']); },
    enableDepthTest: noop, depthMask: noop, enableCullFace: noop,
    material: noop, lightModelAmbient: noop, setLights: noop, enableLighting: noop };
};

const fail = [];

// The recording's premise, stated so it can be refuted rather than assumed.
const disabled = SABOTAGE === 'claimdisabled' ? true : o.blendDisabledBeforeNextDraw;
if (disabled) fail.push('the recording DOES disable GL_BLEND before the next frame\'s first draw — the premise of this gate is gone');
if (o.firstDrawListTouchesBlend) fail.push('the first list of the next frame touches GL_BLEND, so it does not inherit');
if (!o.firstDrawListFound) fail.push('the first list of the next frame was not found in the recording');
if (o.tunnelBlend.sfactor !== 770 || o.tunnelBlend.dfactor !== 770) {
  fail.push(`the tunnel blends ${o.tunnelBlend.sfactor}/${o.tunnelBlend.dfactor}, not 770/770`);
}

// 1. drawTunnel must LEAVE blend enabled.
{
  const gl = recorder();
  drawTunnel(gl, { mesh: {}, texture: 1, fov: 85, aspect: 632 / 453 });
  let stream = gl.rec;
  if (SABOTAGE === 'restore') stream = [...stream, ['blend', false]];
  const last = [...stream].reverse().find((c) => c[0] === 'blend');
  if (!last) fail.push('drawTunnel never touches GL_BLEND at all');
  else if (last[1] !== true) fail.push('drawTunnel DISABLES blend on the way out; the original leaves it enabled for the next frame');
}

// 2. drawScene's opaque pass must not force blend off before it draws.
{
  const file = ['Silhuets.HJB', 'Silhuets.hjb'].find((f) => existsSync(`${sceneDir}/${f}`));
  if (!file) fail.push(`no Silhuets scene in ${sceneDir}`);
  else {
    const scene = parseHjb(new Uint8Array(readFileSync(`${sceneDir}/${file}`)), { source: file });
    const gl = recorder();
    drawScene(gl, scene, 0, { meshOf: () => ({}), textureOf: () => 1 });
    let stream = gl.rec;
    if (SABOTAGE === 'forceoff') stream = [['blend', false], ...stream];
    const firstDraw = stream.findIndex((c) => c[0] === 'draw');
    const off = stream.findIndex((c) => c[0] === 'blend' && c[1] === false);
    if (firstDraw < 0) fail.push('drawScene drew nothing');
    else if (off >= 0 && off < firstDraw) {
      fail.push(`drawScene disables GL_BLEND at call ${off}, before its first draw at ${firstDraw} — an opaque list does not, it inherits`);
    }
  }
}

console.log(`blend-leak-vs-trace: ${o.source}`);
console.log(`  the tunnel blends ${o.tunnelBlend.sfactor}/${o.tunnelBlend.dfactor} and never turns it off`);
console.log(`  ${o.callsBetween.length} state call(s) to the next frame's first draw (list ${o.firstDrawOfNextFrame}); GL_BLEND touched: ${o.blendCallsBetweenFramesv.length}`);
console.log(`  that list touches GL_BLEND itself: ${o.firstDrawListTouchesBlend}`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail) console.error('  ' + m);
  process.exit(1);
}
console.log('  drawTunnel leaves blend enabled and the opaque pass inherits it, as the original does');
process.exit(0);
