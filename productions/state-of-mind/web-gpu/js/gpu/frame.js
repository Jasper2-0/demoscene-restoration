// state-of-mind — replay one frame's composite chain on the GPU.
//
// The engine records what it composited (gpuLog) and the value each layer had
// before the chain touched it (gpuSnapshots). This module uploads those,
// replays the same sequence of passes at 1600x1200, and blits the result.
//
// The CPU still does the work at 320x200 — that framebuffer is the verified
// artifact and downstream parts read it — so this is a parallel evaluation of
// the same chain at a higher resolution, not a replacement. Once a part's 3D
// is on the GPU too, the CPU pass for it can be dropped; until then the win
// is that the per-pixel composites cost nothing extra at 30x the pixels.
//
// PING-PONG. The chain is overwhelmingly `screen -> screen` (2643 of the
// show's 4-and-a-bit thousand composites are the film-scratch overlay alone),
// and a GL pass cannot read the texture it writes. So each layer that is
// written keeps two targets and swaps after every pass.

import { W, H, NW, NH } from '../../../web/js/screen.js';
import { DSP_BIAS } from './ops.js';

const MIX_LEVELS = 16;

// Which commands in a recorded log write the screen, in order. Pure and
// exported so the gate can check it without a GL context, because this one
// decision has no other evidence: the chain replay proves the COMPOSITES are
// right, and every gate reads the CPU's own framebuffer, so a driver that
// picks the wrong command to display is invisible to all of them.
//
// It was wrong. `recEndFrame` emits a screen sync as the last command of 57%
// of frames -- the CPU draws fonts, flares and line art after the final
// composite -- and the driver skipped syncs when deciding what to blit, so
// those frames displayed an image predating everything drawn late.
export function screenWrites(log) {
  const out = [];
  if (!log) return out;
  for (let i = 0; i < log.length; i++) {
    const c = log[i];
    // A sync hands over pixels the chain cannot derive; for the screen that
    // IS the newest image, even though the layer drops to CPU resolution.
    if (c.sync) { if (c.sync === 'screen') out.push(i); continue; }
    // Geometry ranges are recorded against the screen. Sprite and glyph
    // ranges name their own destination, and only the screen counts.
    if (c.geo) { out.push(i); continue; }
    if (c.spr || c.glyph) { if (c.out === 'screen') out.push(i); continue; }
    if (c.out === 'screen') out.push(i);
  }
  return out;
}

export function createGPUFrame(renderer) {
  const uploadedTables = { done: false };
  const tables = {};
  const cmapTex = new Map();     // layer name -> uploaded palette
  const pong = new Map();        // layer name -> {a, b, cur}
  const syncedThisFrame = new Set();
  // Texture caches keyed by the engine's own arrays. A cache page or sprite
  // sheet is stable for the life of a part, so identity is the right key and
  // re-uploading is only needed when the array itself is replaced.
  const pageTexCache = new WeakMap();
  const sheetTexCache = new WeakMap();
  let seq = 0;

  function pageTex(page) {
    if (!page) return null;
    let t = pageTexCache.get(page);
    if (!t) {
      const rows = Math.max(1, Math.floor(page.length / 256));
      t = renderer.upload(`page_${seq++}`, page.subarray(0, 256 * rows), 256, rows, 'u16').tex;
      pageTexCache.set(page, t);
    }
    return t;
  }

  // Keyed by the BITMAP, not the sprite record: the galaxy's four sprite
  // entries are four vertical windows into one shared Uint32Array, so keying
  // by record would upload the same 128 KB four times.
  function sheetTex(sheet) {
    // A solid fill carries a colour, not a bitmap.
    if (!sheet || !sheet.bits) return null;
    let t = sheetTexCache.get(sheet.bits);
    if (!t) {
      const bits = sheet.bits;
      const w = sheet.w ?? sheet.bps ?? 256;
      const rows = Math.max(1, Math.floor(bits.length / w));
      const kind = bits.BYTES_PER_ELEMENT === 4 ? 'u32'
        : bits.BYTES_PER_ELEMENT === 2 ? 'u16' : 'u8';
      t = renderer.upload(`sheet_${seq++}`, bits.subarray(0, w * rows), w, rows, kind).tex;
      sheetTexCache.set(sheet.bits, t);
    }
    return t;
  }

  // A sprite sheet's palette, when it has one. The galaxy sprites do not:
  // Pre_Cmp_Ptcl converts sp.jpg to 777 once at load, so their bitmap holds
  // colours outright and the shader's raw mode reads it directly.
  const palTexCache = new WeakMap();
  function sheetPal(sheet) {
    if (!sheet?.convert) return null;
    let t = palTexCache.get(sheet.convert);
    if (!t) {
      t = renderer.upload(`pal_${seq++}`, Uint32Array.from(sheet.convert), 256, 1, 'u32').tex;
      palTexCache.set(sheet.convert, t);
    }
    return t;
  }

  // Flatten a level-indexed table (16 x 256) into one 256-wide, 16-tall
  // R32UI texture; the shader's lut2 indexes it by (byte, level).
  function flatten2D(rows) {
    const out = new Uint32Array(256 * rows.length);
    for (let l = 0; l < rows.length; l++) out.set(rows[l], l * 256);
    return out;
  }

  function uploadTables(T) {
    if (uploadedTables.done) return;
    const t1 = (name, data, w, h) => {
      const tex = renderer.upload(name, data, w, h, 'u32');
      return { sampler: `u_${name}`, tex: tex.tex };
    };
    tables.lo = t1('lo', flatten2D(T.lo), 256, T.lo.length);
    tables.hi = t1('hi', flatten2D(T.hi), 256, T.hi.length);
    // rgb71 rows are Uint16 in the engine; widen for a single u32 format.
    const widen = (a) => Uint32Array.from(a);
    tables.rgb71_0 = t1('rgb71_0', widen(T.rgb71[0]), 256, 1);
    tables.rgb71_1 = t1('rgb71_1', widen(T.rgb71[1]), 256, 1);
    tables.rgb71_2 = t1('rgb71_2', widen(T.rgb71[2]), 256, 1);
    if (T.sat) {
      tables.sat0 = t1('sat0', T.sat[0], 256, 1);
      tables.sat1 = t1('sat1', T.sat[1], 256, 1);
      tables.sat2 = t1('sat2', T.sat[2], 256, 1);
    }
    if (T.appearLo) {
      // appear tables are flat 32*256 indexed by (blend<<8)|byte, which is
      // already the row-major layout of a 256-wide, 32-tall texture.
      tables.appearLo = t1('appearLo', T.appearLo, 256, T.appearLo.length / 256);
      tables.appearHi = t1('appearHi', T.appearHi, 256, T.appearHi.length / 256);
    }
    if (T.fadeLo) {
      tables.fadeLo = t1('fadeLo', widen(T.fadeLo), 256, 1);
      tables.fadeHi = t1('fadeHi', widen(T.fadeHi), 256, 1);
    }
    uploadedTables.done = true;
  }

  // The fade table is rebuilt every frame of the ending fade, so unlike the
  // others it cannot be uploaded once.
  function refreshFade(T) {
    if (!T.fadeLo) return;
    const widen = (a) => Uint32Array.from(a);
    tables.fadeLo = { sampler: 'u_fadeLo', tex: renderer.upload('fadeLo', widen(T.fadeLo), 256, 1, 'u32').tex };
    tables.fadeHi = { sampler: 'u_fadeHi', tex: renderer.upload('fadeHi', widen(T.fadeHi), 256, 1, 'u32').tex };
  }

  function layerSource(name, layers, snapshots, nativeTex) {
    const buf = layers[name];
    if (!buf) return null;
    // A layer already written by an earlier pass reads from its current
    // ping-pong target, at native resolution.
    const pp = pong.get(name);
    if (pp && pp.written) {
      // A rendered target: flipped relative to engine space (see sourceDesc).
      const d = renderer.sourceDesc(`u_${name}`, NW, NH, cmapFor(name, buf), true);
      d.tex = pp.cur.tex;
      return d;
    }
    // Otherwise it is a CPU layer: upload the pre-chain snapshot (or the
    // live bits if it was never read before being written).
    // After a sync the uploaded texture IS the layer, so prefer it over the
    // pre-chain snapshot.
    const bits = syncedThisFrame.has(name)
      ? buf.bits
      : (snapshots.get(name) ?? buf.bits);
    if (!bits) return null;
    const kind = bits.BYTES_PER_ELEMENT === 2 ? 'u16' : 'u8';
    // The film scratch is a window into a taller plate, so its texture is as
    // tall as the plate rather than the screen.
    // The texture is as tall as the buffer (the film-scratch plates are 201
    // rows), but it MAPS to the 320x200 screen window: dividing by the plate
    // height instead would squash the overlay by half a percent.
    const rows = Math.max(1, Math.floor(bits.length / W));
    const tex = renderer.upload(`layer_${name}`, bits.subarray(0, W * rows), W, rows, kind);
    const d = renderer.sourceDesc(`u_${name}`, W, rows, cmapFor(name, buf), false, W, H);
    d.tex = tex.tex;
    return d;
  }

  function cmapFor(name, buf) {
    if (!buf.cmap) return null;
    // A palette is 256 entries; u32 carries a 777 colour, u16 a 565 one, and
    // which of the two a mixer means is not interchangeable (see the
    // gpu-effect-parity fixture note).
    const data = Uint32Array.from(buf.cmap.u32);
    const tex = renderer.upload(`cmap_${name}`, data, 256, 1, 'u32');
    const desc = { sampler: `u_cmap_${name}`, tex: tex.tex };
    cmapTex.set(name, desc);
    return desc;
  }

  // A source descriptor reading an existing render target. Rendered targets
  // hold engine row 0 in their TOP texel row, hence flipped.
  function targetSrc(sampler, t) {
    const d = renderer.sourceDesc(sampler, t.w, t.h, null, true);
    d.tex = t.tex;
    return d;
  }

  function targetFor(name, kind = 'u16') {
    let pp = pong.get(name);
    if (!pp || pp.kind !== kind) {
      pp = {
        a: renderer.target(`${name}_a`, NW, NH, kind),
        b: renderer.target(`${name}_b`, NW, NH, kind),
        written: false, kind,
      };
      pp.cur = pp.a;
      pong.set(name, pp);
    }
    return pp;
  }


  return {
    // Replay one frame. `log`/`snapshots` come from the engine; `nativeTex`
    // is an optional already-native layer (a part that rendered its 3D at
    // 1600x1200 on the CPU) to seed `screen` from.
    draw(log, snapshots, layers, T, nativeBits, dsp, geo) {
      if (!log || log.length === 0) return false;
      uploadTables(T);
      refreshFade(T);
      renderer.setSize(NW, NH);
      for (const pp of pong.values()) pp.written = false;
      syncedThisFrame.clear();

      // Seed `screen` from the native CPU render when there is one, so the
      // GPU chain composites over the same image the CPU chain did.
      if (nativeBits) {
        const seed = renderer.upload('nativeSeed', nativeBits, NW, NH, 'u16');
        const pp = targetFor('screen');
        // An uploaded CPU buffer, so NOT flipped.
        const d = renderer.sourceDesc('u_screen', NW, NH, null, false);
        d.tex = seed.tex;
        renderer.runPass({
          effect: 'copy', sources: { screen: d }, tables,
          out: pp.cur,
        });
        pp.written = true;
      }

      // Displacement maps and saturation tables. Which half of dspRadial and
      // which of r1/r2 is live changes per part, so these are re-uploaded per
      // frame rather than once; they are 64000 bytes, against the 1.92M-pixel
      // passes they drive.
      let dspTables = null;
      if (dsp) {
        const mk = (n, data, w, h, kind) =>
          ({ sampler: `u_${n}`, tex: renderer.upload(n, data, w, h, kind).tex });
        dspTables = {
          dspSatX: mk('dspSatX', Uint32Array.from(dsp.satX), dsp.satX.length, 1, 'u32'),
          dspSatY: mk('dspSatY', Uint32Array.from(dsp.satY), dsp.satY.length, 1, 'u32'),
        };
        renderer.upload('dspMapX', dsp.x, W, H, 'u8');
        renderer.upload('dspMapY', dsp.y, W, H, 'u8');
      }

      // Accumulation buffer for sprites: RGBA8 with ONE/ONE blending, folded
      // into the screen once per geometry range.
      const accum = renderer.target('sprAccum', NW, NH, 'rgba8');
      const accumDesc = renderer.accumDesc('u_accum');
      accumDesc.tex = accum.tex;

      // The planner decides which commands reach the display; the loop below
      // records the target each of them wrote. Consuming it rather than
      // duplicating the rule is the point -- a second copy of this logic is
      // exactly what went wrong before.
      const writes = screenWrites(log);
      const finalIdx = writes.length ? writes[writes.length - 1] : -1;
      let last = null;
      let idx = -1;
      for (const cmd of log) {
        idx++;
        const isFinal = idx === finalIdx;
        // A geometry range: the CPU rasterised these triangles at 320x200 and
        // the GPU redraws them at native resolution, in the CPU's painter's
        // order. Sprites captured in the same span accumulate additively and
        // fold in afterwards.
        if (cmd.geo) {
          if (!geo) continue;
          const pp = targetFor('screen');
          const runs = geo.runs(cmd.geo[0], cmd.geo[1]);
          if (!runs.length) continue;
          // SEED FIRST. Triangles are drawn ONTO an image -- the screen as it
          // stood before the pass -- and without this they landed on whatever
          // the target held from an earlier frame. The result still looked
          // like the show at a glance, which is why only an INK check caught
          // it: the city and the greets came out half again as bright as the
          // CPU's, because two frames of geometry were accumulating. The
          // glyph branch already seeded; the geometry branch did not.
          if (!pp.written) {
            const d = layerSource('screen', layers, snapshots, null);
            if (d) renderer.runPass({ effect: 'copy', sources: { screen: d }, tables, out: pp.cur });
          }
          renderer.drawGeometry(runs, pp.cur, pageTex);
          pp.written = true;
          if (isFinal) last = pp.cur;
          continue;
        }

        // A glyph range: fonts.c Print_Letter, drawn at native resolution in
        // submission order. `or16` batches read the destination's PRIOR
        // contents, so they ping-pong; the overwrite modes draw in place.
        if (cmd.glyph) {
          if (!geo) continue;
          const batches = geo.glyphBatches(cmd.glyph[0], cmd.glyph[1]);
          if (!batches.length) continue;
          // The target's width follows the LAYER, not the modes present: a
          // clear is a `solid` quad whatever the layer's element size, so
          // inferring width from the batch modes put the 8-bit letter buffer
          // in an R16UI target as soon as its clear was captured.
          const el = layers[cmd.out]?.bits?.BYTES_PER_ELEMENT ?? 2;
          const pp = targetFor(cmd.out, el === 1 ? 'u8' : 'u16');
          // Seed the target from the layer's pre-glyph contents when the
          // chain has not written it yet this frame -- the glyphs land ON an
          // existing image, and drawing quads leaves everything else alone.
          if (!pp.written) {
            const d = layerSource(cmd.out, layers, snapshots, null);
            if (d) {
              renderer.runPass({ effect: 'copy', sources: { screen: d }, tables, out: pp.cur });
              pp.written = true;
            }
          }
          // One call: `or16` batches snapshot their own bounding rect into a
          // scratch texture, so the target is never ping-ponged and the
          // batches stay in submission order within a single draw sequence.
          renderer.drawGlyphs(batches, pp.cur, null, sheetTex, sheetPal);
          pp.written = true;
          if (isFinal) last = pp.cur;
          continue;
        }

        // A composite whose second input is the sprite accumulation. The
        // sprites in [from, to) are drawn into an RGBA8 buffer with ONE/ONE
        // blending -- one pass for all 900 of the galaxy's, because the
        // engine's own blend is a saturating add and adds commute -- and the
        // recorded effect folds that over its base layer.
        if (cmd.spr) {
          if (!geo) continue;
          const groups = geo.spriteGroups(cmd.spr[0], cmd.spr[1]);
          if (!groups.length) continue;
          renderer.drawSprites(groups, accum, sheetTex, sheetPal);
          const sources = { accum: accumDesc };
          let ok = true;
          for (const [role, name] of Object.entries(cmd.srcs)) {
            const d = layerSource(name, layers, snapshots, null);
            if (!d) { ok = false; break; }
            sources[role] = d;
          }
          if (!ok || !cmd.out) continue;
          const pp = targetFor(cmd.out);
          const dst = pp.cur === pp.a ? pp.b : pp.a;
          renderer.runPass({ effect: cmd.effect, sources, tables, out: dst });
          pp.cur = dst; pp.written = true;
          if (isFinal) last = dst;
          continue;
        }
        // Sync: the CPU drew into this layer between composites, so its
        // contents cannot be derived from the chain. Upload them and drop
        // the layer back to CPU resolution until a pass writes it again.
        if (cmd.sync) {
          const kind = cmd.bits.BYTES_PER_ELEMENT === 2 ? 'u16' : 'u8';
          const rows = Math.max(1, Math.floor(cmd.bits.length / W));
          const up = renderer.upload(`layer_${cmd.sync}`, cmd.bits.subarray(0, W * rows), W, rows, kind);
          const pp = pong.get(cmd.sync);
          // Later composites read the UPLOADED texture, so the layer drops
          // back to CPU resolution until a pass writes it again.
          if (pp) pp.written = false;
          syncedThisFrame.add(cmd.sync);
          // But the screen also has to reach the display. recEndFrame emits a
          // screen sync as the LAST command of 57% of frames -- the CPU's
          // fonts, flares and line art are all drawn after the final
          // composite -- and simply continuing here left `last` pointing at a
          // target written before any of that, so the GPU blitted a stale
          // frame missing everything drawn late. Copy the synced pixels into
          // the screen target (block-replicated, orientation corrected by
          // sourceDesc) so the blit shows what the CPU actually produced.
          if (cmd.sync === 'screen' && kind === 'u16') {
            const d = renderer.sourceDesc('u_screen', W, rows, null, false, W, H);
            d.tex = up.tex;
            const spp = targetFor('screen');
            const dst = spp.cur === spp.a ? spp.b : spp.a;
            renderer.runPass({ effect: 'copy', sources: { screen: d }, tables, out: dst });
            spp.cur = dst;
            if (isFinal) last = dst;
          }
          continue;
        }
        const sources = {};
        let ok = true;
        for (const [role, name] of Object.entries(cmd.srcs)) {
          // The ray tunnel's UV map: a 256x256 texture plus two small
          // integer grids. `cellW/cellH` are the cell's size in DESTINATION
          // pixels, so at 1600x1200 the same grid endpoints are subdivided
          // more finely than the C's eight steps -- which is the gain.
          if (name === '#plasma' || name === '#uvgrid' || name === '#uvacc') {
            const uv = cmd.uv;
            const mk = (n2, data, w2, h2, kind) => {
              const t = renderer.upload(n2, data, w2, h2, kind);
              const d = renderer.sourceDesc(`u_${n2}`, w2, h2, null, false, w2, h2);
              d.tex = t.tex;
              return d;
            };
            if (name === '#plasma') sources[role] = mk('plasma', uv.map, 256, 256, 'u8');
            else if (name === '#uvgrid') {
              sources[role] = mk('uvgrid', uv.grid, uv.n, uv.grid.length / uv.n, 'u16');
            } else {
              sources[role] = mk('uvacc', uv.acc, uv.n, Math.floor(uv.acc.length / uv.n), 'u16');
            }
            continue;
          }
          if (name === '#scroll') {
            const sc = cmd.scroll;
            const tex = renderer.upload(`scroll_${seq++}`, sc.bits, sc.w,
              Math.max(1, Math.floor(sc.bits.length / sc.w)), 'u8');
            const pal = renderer.upload(`scrollpal_${seq++}`, sc.cmap, 256, 1, 'u32');
            const d = renderer.scrollDesc('u_scroll', sc.w,
              { sampler: 'u_cmap_scroll', tex: pal.tex });
            d.tex = tex.tex;
            sources[role] = d;
            continue;
          }
          if (name === '#dspX' || name === '#dspY') {
            if (!dsp) { ok = false; break; }
            const texName = name === '#dspX' ? 'dspMapX' : 'dspMapY';
            const d = renderer.sourceDesc(`u_${texName}`, W, H, null, false, W, H);
            d.tex = renderer.textureNamed(texName);
            sources[role] = d;
            continue;
          }
          const d = layerSource(name, layers, snapshots, null);
          if (!d) { ok = false; break; }
          sources[role] = d;
        }
        if (!ok || !cmd.out) continue;

        // `off` is a 256-entry table, not a scalar: hand it to the shader as
        // a texture (biased, see ops.js DSP_BIAS) and keep it out of the
        // uniform list, which only carries scalars.
        let passTables = tables;
        const scalars = {};
        for (const [k, v] of Object.entries(cmd.uniforms ?? {})) {
          if (k === 'off') {
            const biased = Uint32Array.from(v, (n) => (n + DSP_BIAS) >>> 0);
            passTables = {
              ...tables, ...dspTables,
              dspOff: { sampler: 'u_dspOff', tex: renderer.upload('dspOff', biased, 256, 1, 'u32').tex },
            };
          } else scalars[k] = v;
        }
        const pp = targetFor(cmd.out);
        const dst = pp.cur === pp.a ? pp.b : pp.a;
        // A banded pass writes only its rows, so the rest of the destination
        // has to be carried across the ping-pong first.
        // The displacement effects index tables sized for the 320x200 screen,
        // so they need the destination-to-engine scale to work in that space.
        if (cmd.effect === 'dspX' || cmd.effect === 'dspY') {
          scalars.sclX = Math.round(NW / W);
          scalars.sclY = Math.round(NH / H);
        }
        if (cmd.uv) {
          scalars.cellW = Math.round((NW / W) * 8);
          scalars.cellH = Math.round((NH / H) * 8);
          scalars.stride = cmd.uv.n;
        }
        if (cmd.scroll) {
          // Per-frame, so uniforms rather than baked constants.
          scalars.scrU1 = cmd.scroll.u1;
          scalars.scrRow = cmd.scroll.srcRow;
          scalars.scrY0 = cmd.scroll.y0;
        }
        let scissor;
        if (cmd.scroll) {
          const sy = NH / H, sx = NW / W;
          renderer.runPass({
            effect: 'copy', sources: { screen: targetSrc('u_screen', pp.cur) },
            tables, out: dst,
          });
          const y0 = Math.round((H - cmd.scroll.y0 - cmd.scroll.h) * sy);
          scissor = [0, y0, Math.round(W * sx), Math.round(cmd.scroll.h * sy)];
        }
        renderer.runPass({
          effect: cmd.effect, sources, tables: passTables,
          uniforms: scalars, out: dst, scissor,
        });
        pp.cur = dst;
        pp.written = true;
        if (isFinal) last = dst;
      }
      // Fall back to whatever the screen target last held: a frame whose
      // final write could not be replayed (missing geometry, an unrecorded
      // source) still has to show something rather than a black flash.
      if (!last) last = pong.get('screen')?.cur ?? null;
      if (last) renderer.blitToScreen(last);
      return !!last;
    },
    dispose() { pong.clear(); cmapTex.clear(); uploadedTables.done = false; },
  };
}

export { W, H, NW, NH, MIX_LEVELS };
