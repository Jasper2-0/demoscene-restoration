// replay.js — execute one recorded Direct3D 9 frame (work/tools/d3dframe.mjs) through
// web/js/d3d/device.js. No engine code runs here: the calls, their order, the shader
// constants, the vertex bytes and the textures are all the original's. What this page
// tests is therefore exactly two things — the bytecode translation and the device layer.
//
//   index.html?frame=/work/oracle/out/<recording>/frame.json[&stop=N]   (stop after N draws)
import { Device } from '/web/js/d3d/device.js';

const q = new URLSearchParams(location.search);
const url = q.get('frame');
const stopAfter = q.has('stop') ? Number(q.get('stop')) : Infinity;
const base = url.slice(0, url.lastIndexOf('/') + 1);
const bin = async (f) => new Uint8Array(await (await fetch(base + f)).arrayBuffer());

async function run() {
  const frame = await (await fetch(url)).json();
  const dev = new Device(document.getElementById('c'), 800, 600);
  // &sabotage=cull: swap the two culling directions — replay-all.mjs must notice
  if (q.get('sabotage') === 'cull') { const set = dev.setRenderState.bind(dev); dev.setRenderState = (st, v) => set(st, st === 22 && v !== 1 ? 5 - v : v); }
  const shaders = {};
  for (const [p, s] of Object.entries(frame.shaders)) shaders[p] = dev.createShader(await bin(s.bytecode));
  const textures = {};
  for (const [p, t] of Object.entries(frame.textures)) {
    if (t.kind !== '2d') throw new Error('cube textures: not needed yet');
    const tex = dev.createTexture(t.width, t.height, t.levels, t.format, t.renderTarget);
    if (!t.renderTarget) for (let lv = 0; lv < t.levels; lv++) dev.setTextureLevel(tex, lv, await bin(`textures/wbtex_${p}_0_${lv}.bin`));
    textures[p] = tex;
  }
  const decls = Object.fromEntries(Object.entries(frame.decls).map(([p, e]) => [p, dev.createVertexDeclaration(e)]));
  // The engine clears the back buffer right after Present, so the clear that the recorded
  // frame STARTS from is the one logged after its Present; it is applied first. Clears
  // before the Present belong to this frame (render-target clears, e.g. once per radial
  // blur iteration) and are executed where they occur.
  const presentAt = frame.ops.findIndex((o) => o.op === 'present');
  const trailing = frame.ops.slice(presentAt + 1).find((o) => o.op === 'clear');
  if (trailing) dev.clear(trailing.flags, trailing.color, trailing.z, trailing.stencil);
  let draws = 0;
  let currentDecl = null;
  for (const [k, o] of frame.ops.entries()) {
    if (presentAt >= 0 && k > presentAt) break;
    switch (o.op) {
      case 'rs': dev.setRenderState(o.state, o.value); break;
      case 'samp': dev.setSamplerState(o.sampler, o.type, o.value); break;
      case 'tex': dev.setTexture(o.stage, o.texture ? textures[o.texture] : null); break;
      case 'vs': dev.setVertexShader(o.shader ? shaders[o.shader] : null); break;
      case 'ps': dev.setPixelShader(o.shader ? shaders[o.shader] : null); break;
      case 'vc': dev.setVertexShaderConstantF(o.reg, o.values); break;
      case 'pc': dev.setPixelShaderConstantF(o.reg, o.values); break;
      case 'decl': currentDecl = o.decl; dev.setVertexDeclaration(o.decl ? decls[o.decl] : null); break;
      case 'rt': dev.setRenderTarget(o.texture ? textures[o.texture] : null); break;
      case 'ds': dev.setDepthStencilSurface(o.surface ? dev.depthStencil : null); break;
      case 'viewport': dev.setViewport(o.x, o.y, o.w, o.h, o.minZ, o.maxZ); break;
      case 'clear': dev.clear(o.flags, o.color, o.z, o.stencil); break;
      case 'scissor': dev.setScissorRect(...o.rect); break;
      case 'present': dev.present(); break;
      case 'drawIndexed': case 'draw': {
        if (draws >= stopAfter) break;
        const made = [];
        for (const s of o.streams) {
          const bytes = await bin(s.file);
          const swapped = new Set();
          for (const el of frame.decls[currentDecl]) if (el.stream === s.stream && el.type === 4) { Device.swapColorElement(bytes, s.stride, el.offset); swapped.add(`${el.offset}/${s.stride}`); }
          const b = dev.createBuffer(bytes); b.bgraSwapped = swapped; made.push(b);
          dev.setStreamSource(s.stream, b, 0, s.stride);
        }
        if (o.op === 'drawIndexed') {
          // the dump starts at vertex base+minIndex and at index startIndex
          const raw = await bin(o.index.file);
          const idx = o.index.bytesPerIndex === 4 ? new Uint32Array(raw.buffer) : new Uint16Array(raw.buffer);
          for (let i = 0; i < idx.length; i++) idx[i] -= o.minIndex;
          const ib = dev.createBuffer(idx, true); made.push(ib);
          dev.setIndices(ib, o.index.bytesPerIndex);
          dev.drawIndexedPrimitive(o.type, 0, 0, o.numVertices, 0, o.prims);
        } else dev.drawPrimitive(o.type, 0, o.prims);
        for (const b of made) dev.destroyBuffer(b);
        draws++;
        break;
      }
      default: throw new Error(`op ${o.op}`);
    }
  }
  // &show=<texture pointer>: put an intermediate render target on the canvas instead
  if (q.has('show')) dev.backBuffer = textures[q.get('show')];
  dev.present();
  return { draws, warnings: [...dev.warnings], glError: dev.gl.getError() };
}

run().then((r) => { window.__replay = r; }, (e) => { window.__replay = { error: String(e.stack ?? e) }; });
