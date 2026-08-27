// state-of-mind — the GPU renderer's recording of what the engine did.
//
// This is the real implementation of the interface documented in
// web/js/capture.js. The engine renders on the CPU at 320x200 and that
// framebuffer is the verified artifact; this records the chain of composites
// and the drawing that produced it, so web-gpu/js/gpu/frame.js can replay the
// same sequence at 1600x1200.
//
// It lives HERE and not in the engine on purpose. Everything in this file is
// record-only -- nothing it does may influence a pixel the CPU produces -- and
// keeping it on this side of the boundary makes that structural rather than a
// promise: the released CPU build never loads this file, so there is no sink
// to attach and no log to fill.
//
// RECORDING IS ON WHENEVER A CAPTURE IS INJECTED. There is no separate flag,
// which closes a trap the earlier arrangement had: the flag used to live in
// the engine's state object, which reset() rebuilds and advanceTo() rebuilds
// again on any backward seek, so it was unset before the first reset and
// silently cleared by every seek afterwards. An injected object cannot be
// cleared by a reset it does not live in.

import { W, H } from '../../web/js/screen.js';
import { createGeometrySink } from './gpu/geometry.js';

// `records` asks for DRAWING as well as the composite chain -- triangles,
// sprites and glyphs. It is separate because a rasteriser cannot be
// half-moved: the composite chain decomposes (each effect is a pure function
// of layers, so an unported one just leaves its pixels on the CPU and a sync
// ships them over) while drawing does not. The 3D fill, the flares, the
// particle and font sprites all write the same buffer, so capturing only some
// of them yields a frame that neither the pre-frame snapshot nor the
// post-frame one describes.
export function createGPUCapture({ records = false } = {}) {
  const geoSink = createGeometrySink();
  let buffers = null;
  let log = [];
  const snap = new Map();
  const mirror = new Map();
  let geoMark = 0, glyphMark = 0, sprMark = 0;
  let covMask = null;

  // Stable per-layer names. The chain is recorded as {effect, layer names},
  // because object identity does not survive the boundary to the renderer.
  function nameBuffers(b) {
    for (const [name, buf] of Object.entries(b)) {
      if (buf && typeof buf === 'object' && !Array.isArray(buf)) {
        Object.defineProperty(buf, '_layer', { value: name, enumerable: false });
      }
    }
    return b;
  }

  // Which layer does this raw bits array belong to? The drawing capture points
  // receive the array, not the buffer, and a range has to name its destination
  // -- attributing every glyph to whichever layer happened to trigger the
  // check replayed type that belongs in the letter buffer onto the screen as
  // well, which showed up as roughly twice the light.
  function layerNameOf(bits) {
    if (typeof bits === 'string') return bits;
    if (!buffers || !bits) return null;
    for (const k of Object.keys(buffers)) {
      if (buffers[k] && buffers[k].bits === bits) return k;
    }
    return null;
  }

  function sameBits(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  // Does the captured glyph range account for every pixel that changed?
  // A changed pixel OUTSIDE every glyph rect proves something else drew into
  // this layer, so the recording cannot describe it and the CPU's pixels have
  // to be handed over. Inside a rect it is taken as the glyph's doing --
  // rects are a superset of ink, so this is the conservative direction for
  // pixels that did change, and it is the same assumption the GPU pass makes.
  function changeCoveredByGlyphs(prev, bits, from, to) {
    if (!prev || !bits || prev.length !== bits.length) return false;
    if (!covMask || covMask.length !== W * H) covMask = new Uint8Array(W * H);
    geoSink.glyphCoverage(from, to, covMask, W, H);
    const n = Math.min(bits.length, W * H);
    for (let i = 0; i < n; i++) {
      if (prev[i] !== bits[i] && !covMask[i]) return false;
    }
    return true;
  }

  // Emit the drawing captured since the last marker as GPU commands, and say
  // whether it ACCOUNTS FOR the layer's change -- if it does, the CPU's
  // 320x200 pixels need not be shipped and the GPU keeps native resolution.
  // Capturing a subsystem changes nothing until this returns true: the sync
  // that follows would overwrite the native render a moment later, which is
  // exactly what happened when glyphs were first captured.
  //
  // GLYPHS are checked against the pixels that actually changed. GEOMETRY and
  // SPRITES are TRUSTED: a triangle's bounding box is not a superset of what
  // it covered the way a glyph's rect is, so there is no cheap sound test, and
  // re-rasterising on the CPU to check would cost more than the pass saves.
  // Trusting them IS what enabling drawing capture means; without it the path
  // is composites-only and every drawn pixel is handed over. The CPU
  // framebuffer is untouched either way -- what is at stake is only what the
  // GPU displays.
  function emitDrawing(name, prev, bits) {
    if (!records) return false;
    let drew = false;
    if (geoSink.count > geoMark) {
      log.push({ geo: [geoMark, geoSink.count] });
      geoMark = geoSink.count;
      drew = true;
    }
    if (geoSink.spriteCount > sprMark) {
      // Lens flares: additive over this layer through the level-0 fade tables.
      // The particles take the other fold (over an 8-bit sky) and record
      // themselves explicitly through sprites().
      log.push({
        effect: 'spriteOver16', srcs: { base: name },
        spr: [sprMark, geoSink.spriteCount], out: name,
      });
      sprMark = geoSink.spriteCount;
      drew = true;
    }
    let glyphsExplain = false, glyphsDrew = false;
    if (geoSink.glyphCount > glyphMark) {
      const from = glyphMark, to = geoSink.glyphCount;
      // One range per DESTINATION, in submission order.
      let runFrom = from, runDst = geoSink.glyphDst(from) ?? name;
      for (let i = from + 1; i <= to; i++) {
        const d = i < to ? (geoSink.glyphDst(i) ?? name) : null;
        if (i === to || d !== runDst) {
          log.push({ glyph: [runFrom, i], out: runDst });
          runFrom = i; runDst = d;
        }
      }
      glyphMark = to;
      glyphsDrew = true;
      // The coverage test compares against EVERY pixel that changed, so it
      // only decides anything when glyphs are the sole explanation. When
      // geometry or sprites also drew -- the greets draw 3D, flares and text
      // into one frame -- their pixels lie outside every glyph rect and the
      // test would reject a frame that is in fact fully captured.
      glyphsExplain = drew || changeCoveredByGlyphs(prev, bits, from, to);
      drew = true;
    }
    return drew && (glyphsDrew ? glyphsExplain : true);
  }

  return {
    // This capture records; the null one does not. Guards the call sites that
    // would allocate to build an argument.
    active: true,
    records,
    // Only hand the rasteriser a sink when drawing is actually wanted. The
    // previous arrangement attached it unconditionally while resetting it only
    // when recording was on, so a plain CPU run captured every triangle of the
    // whole show into an array that doubled forever.
    geoSink: records ? geoSink : null,

    attach(b) { buffers = nameBuffers(b); },

    begin() {
      log.length = 0;
      snap.clear();
      mirror.clear();
      geoSink.begin();
      geoMark = 0; glyphMark = 0; sprMark = 0;
    },

    // `extra` carries per-command payload the replay needs but that is neither
    // a layer nor a scalar uniform -- the scroller's strip, palette and band.
    composite(effect, srcs, uniforms, out, extra) {
      for (const name of Object.values(srcs)) {
        const b = buffers?.[name];
        if (!b || !b.bits) continue;
        const prev = mirror.get(name);
        if (!prev) {
          // First read this frame: the chain needs the pre-chain value, since
          // the CPU mutates layers in place.
          if (!snap.has(name)) snap.set(name, b.bits.slice());
        } else if (!sameBits(prev, b.bits)) {
          // The CPU changed this layer since the recording last wrote it -- a
          // 3D pass, a sprite paste, a blur, a scroll. None of those are
          // composites, so the replay cannot derive the new contents; it has
          // to be handed them. Whatever the GPU can draw itself is emitted as
          // a range instead, and only what it cannot gets pixels shipped over.
          const bits = b.bits.slice();
          if (!emitDrawing(name, prev, b.bits)) log.push({ sync: name, bits });
          mirror.set(name, bits);
        }
      }
      log.push({ effect, srcs, uniforms, out: out?._layer ?? null, ...extra });
    },

    out(buf) {
      if (!buf || !buf.bits || !buf._layer) return;
      mirror.set(buf._layer, buf.bits.slice());
    },

    // A composite whose second input is the sprite accumulation rather than a
    // layer. The sprites were captured as they were drawn; this records the
    // RANGE of them belonging to this pass. Without drawing capture there is
    // no stream, so it declines and the caller falls back to an ordinary sync.
    sprites(effect, srcs, out, from) {
      if (!records) return false;
      for (const name of Object.values(srcs)) {
        const b = buffers?.[name];
        if (b && b.bits && !snap.has(name)) snap.set(name, b.bits.slice());
      }
      log.push({ effect, srcs, spr: [from, geoSink.spriteCount], out: out?._layer ?? null });
      sprMark = geoSink.spriteCount;
      return true;
    },

    // Called once the frame's loop has finished. Unrecorded CPU work AFTER the
    // last composite is the common case -- world4 composites its mask between
    // two 3D passes, so the flares and the second pass land after the final
    // recorded command and no later composite exists to notice.
    endFrame() {
      const scr = buffers?.screen;
      const prev = mirror.get('screen');
      if (prev && scr && scr.bits && !sameBits(prev, scr.bits)) {
        if (!emitDrawing('screen', prev, scr.bits)) {
          log.push({ sync: 'screen', bits: scr.bits.slice() });
        }
        mirror.set('screen', scr.bits.slice());
      }
    },

    glyph(x0, y0, x1, y1, u0, v0, u1, v1, sheet, mode, dst) {
      if (!records) return;
      geoSink.glyph(x0, y0, x1, y1, u0, v0, u1, v1, sheet, mode, layerNameOf(dst));
    },

    sprite(...a) {
      if (!records) return;
      geoSink.sprite(...a);
    },

    // ---- read side, for the renderer and the gates ------------------------
    get log() { return log; },
    get snapshots() { return snap; },
    get layers() { return buffers ?? {}; },
    get geometry() { return geoSink; },
    get spriteCount() { return geoSink.spriteCount; },
  };
}
