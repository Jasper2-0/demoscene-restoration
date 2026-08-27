// state-of-mind — capture the 3D fill for the GPU path.
//
// The CPU keeps the vertex work: transform, clip, the painter's sort, mip
// selection. None of it scales with resolution, and it is where the show's
// bit-exactness lives — every one of those steps is gated against the oracle.
// What moves is the FILL, which is the part that costs 30x at 1600x1200.
//
// A LINEAR STREAM, not pre-bucketed. A frame can render 3D more than once
// with composites in between (world4 draws, composites its mask, then draws
// again), so the recording marks RANGES of this stream and each range is
// bucketed at draw time. Pre-bucketing would merge passes that the composite
// chain has to separate.
//
// PAINTER'S ORDER IS PRESERVED. Draws are issued in submission order, one
// per run of consecutive same-page triangles, with no depth test — so the
// CPU's per-polygon back-to-front sort is exactly what reaches the screen.
//
// An earlier version bucketed by page and used a depth buffer instead,
// because a measurement said the show produced 3652 page-change runs per
// frame (1.8 triangles per draw call, 220k+ calls a second). That figure was
// wrong by a factor of thirty: it summed across all the frames advanceTo
// walks between samples instead of counting a single frame. The real numbers
// are 208 triangles and 116 runs per frame on average, 421 and 276 at worst
// — about 7000 draw calls a second at 60 Hz, which any GPU handles without
// noticing. Keeping the sort removes a deviation rather than adding one.
//
// PERSPECTIVE. The CPU interpolates UV affinely within 8-pixel spans — a
// 1998 fill-rate optimisation, not an artistic choice. The GPU interpolates
// perspective-correctly for free once the clip-space w carries z, and the
// engine already has 1/z per vertex. Taking the hardware's interpolation is
// a visible (better) deviation on steeply-angled surfaces, consistent with
// the corrected-circles decision in work/re/RESOLUTION.md §6.

// x, y, invZ, u, v, uvOff, mipMask, uvBias
export const FLOATS_PER_VERTEX = 8;
export const VERTS_PER_TRI = 3;
const STRIDE = FLOATS_PER_VERTEX * VERTS_PER_TRI;
const INITIAL_TRIS = 8192;

// A screen-space sprite: a scaled blit whose blend is a SATURATING ADD in
// 777 space. That is the property that makes the GPU path tractable — adds
// commute, so every sprite in a frame can accumulate into one additively
// blended buffer and fold into the screen with a single composite, instead
// of ping-ponging the render target once per sprite (the galaxy draws 900).
//
// RGBA8 with ONE/ONE saturates each channel at 255 while the engine's
// sat777 saturates at 127. That still matches, because saturation is
// monotone: clamping late gives the same answer as clamping at every step.
export const SPRITE_FLOATS = 8;   // x0,y0,x1,y1, u0,v0,u1,v1

// GLYPHS are a SEPARATE stream, because they do not blend the way sprites do.
// fonts.c Print_Letter has three modes and only one of them commutes:
//
//   set8   dst[p] = c            overwrite, into an 8-bit layer
//   map16  dst[p] = cmap[c]      overwrite, into a 565 layer
//   or16   dst[p] |= cmap[c]     read-modify-write, into a 565 layer
//
// Overwrites are exact in submission order -- a later fragment replacing an
// earlier one is precisely what the CPU loop does. `or16` is not: a fragment
// shader can only read a texture it is not writing, so a pass reads a copy
// taken BEFORE the pass, and two glyphs overlapping within one pass would
// both read the pre-pass value and one contribution would be lost.
//
// Measured across the show: 23304 inked pixels are claimed by more than one
// same-mode glyph, in 183 of 393 glyph-drawing frames. So `or16` is split
// into batches that do not overlap, one ping-pong pass each. The split is on
// bounding RECTS, which is conservative -- disjoint rects cannot have
// overlapping ink, so every batch it produces is certainly safe, and it only
// ever errs by making one batch too many. At most 34 glyphs reach one frame.
export const GLYPH_FLOATS = 8;

export function createGeometrySink() {
  let data = new Float32Array(INITIAL_TRIS * STRIDE);
  let pages = new Array(INITIAL_TRIS).fill(null);
  let flatCols = new Uint32Array(INITIAL_TRIS);
  let count = 0;

  // Sprites are kept in their own stream: they blend additively and are not
  // depth-tested, so they cannot share the triangle path.
  let sprData = new Float32Array(1024 * SPRITE_FLOATS);
  let sprSrc = new Array(1024).fill(null);
  let sprCount = 0;

  let glyData = new Float32Array(256 * GLYPH_FLOATS);
  let glySrc = new Array(256).fill(null);
  let glyCount = 0;

  function growGly() {
    const d = new Float32Array(glyData.length * 2); d.set(glyData); glyData = d;
    glySrc = glySrc.concat(new Array(glySrc.length).fill(null));
  }

  function growSpr() {
    const d = new Float32Array(sprData.length * 2); d.set(sprData); sprData = d;
    sprSrc = sprSrc.concat(new Array(sprSrc.length).fill(null));
  }

  function grow() {
    const d = new Float32Array(data.length * 2); d.set(data); data = d;
    pages = pages.concat(new Array(pages.length).fill(null));
    const c = new Uint32Array(flatCols.length * 2); c.set(flatCols); flatCols = c;
  }

  return {
    begin() { count = 0; sprCount = 0; glyCount = 0; },
    get count() { return count; },
    get spriteCount() { return sprCount; },
    get glyphCount() { return glyCount; },

    // One glyph quad. `sheet` carries the font bitmap and, for the two 565
    // modes, the palette its indices go through.
    // `dst` is the LAYER the CPU drew into. Without it the recorder cannot
    // tell which layer a captured glyph belongs to, and attributes every
    // pending glyph to whichever layer happened to trigger the check -- so a
    // frame that draws type into the letter buffer and composites it onto the
    // screen replays the type TWICE, once inside the uploaded letter buffer
    // and once drawn straight onto the screen. That is a 2x ink signature.
    glyph(x0, y0, x1, y1, u0, v0, u1, v1, sheet, mode, dst) {
      if ((glyCount + 1) * GLYPH_FLOATS > glyData.length) growGly();
      const o = glyCount * GLYPH_FLOATS;
      glyData[o] = x0; glyData[o + 1] = y0; glyData[o + 2] = x1; glyData[o + 3] = y1;
      glyData[o + 4] = u0; glyData[o + 5] = v0; glyData[o + 6] = u1; glyData[o + 7] = v1;
      glySrc[glyCount] = { sheet, mode, dst: dst ?? null };
      glyCount++;
    },

    // The destination of glyph `i`, so the recorder can emit one range per
    // layer instead of lumping them together.
    glyphDst(i) { return glySrc[i]?.dst ?? null; },

    // Paint the footprint of glyphs [from, to) into a coverage mask, in the
    // engine's own screen space. The recorder uses this to decide whether a
    // layer's change is fully accounted for by captured glyphs -- if it is,
    // the CPU's pixels need not be shipped and the GPU can draw the text at
    // native resolution instead of having it overwritten.
    //
    // Rects, not ink: a rect is a SUPERSET of what the glyph touched, which
    // is the safe direction only for deciding coverage of pixels that DID
    // change. A changed pixel outside every rect proves something else drew.
    glyphCoverage(from, to, mask, w, h) {
      mask.fill(0);
      for (let i = from; i < to; i++) {
        if (!glySrc[i]) continue;
        const o = i * GLYPH_FLOATS;
        const x0 = Math.max(0, Math.floor(glyData[o]));
        const y0 = Math.max(0, Math.floor(glyData[o + 1]));
        const x1 = Math.min(w, Math.ceil(glyData[o + 2]));
        const y1 = Math.min(h, Math.ceil(glyData[o + 3]));
        for (let y = y0; y < y1; y++) mask.fill(1, y * w + x0, y * w + x1);
      }
      return mask;
    },

    // Glyphs [from, to) as a list of passes, IN SUBMISSION ORDER. Each entry
    // is one draw into the destination; `readsPrev` marks the ones that need
    // the destination's prior contents bound as a texture (`or16`).
    //
    // Consecutive glyphs sharing a mode and a sheet form one pass, except
    // that an `or16` pass is cut whenever the next glyph's rect touches any
    // rect already in it. Cutting on rects rather than ink is conservative:
    // it can only produce an extra pass, never an unsafe one.
    glyphBatches(from, to) {
      const out = [];
      let cur = null;
      const overlaps = (r, list) => list.some((q) =>
        r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3]);
      for (let i = from; i < to; i++) {
        const g = glySrc[i];
        if (!g) continue;
        const r = glyData.subarray(i * GLYPH_FLOATS, i * GLYPH_FLOATS + 4);
        const cut = !cur || cur.mode !== g.mode || cur.sheet !== g.sheet
          || (g.mode === 'or16' && overlaps(r, cur.rects));
        if (cut) {
          cur = { sheet: g.sheet, mode: g.mode, readsPrev: g.mode === 'or16',
            idx: [], rects: [] };
          out.push(cur);
        }
        cur.idx.push(i);
        cur.rects.push([r[0], r[1], r[2], r[3]]);
      }
      for (const b of out) {
        b.data = new Float32Array(b.idx.length * GLYPH_FLOATS);
        let o = 0;
        for (const i of b.idx) {
          b.data.set(glyData.subarray(i * GLYPH_FLOATS, (i + 1) * GLYPH_FLOATS), o);
          o += GLYPH_FLOATS;
        }
        b.count = b.idx.length;
        // The batch's bounding rect, in the engine's 320x200 space. `or16`
        // copies exactly this much of the destination into a scratch texture
        // instead of duplicating the whole target.
        b.x0 = Math.min(...b.rects.map((r) => r[0]));
        b.y0 = Math.min(...b.rects.map((r) => r[1]));
        b.x1 = Math.max(...b.rects.map((r) => r[2]));
        b.y1 = Math.max(...b.rects.map((r) => r[3]));
        delete b.idx; delete b.rects;
      }
      return out;
    },

    // One sprite quad. `dst` is the destination rect in the engine's 320x200
    // space; `src` the source rect in the sprite sheet's own pixels. `sheet`
    // carries the bitmap and its palette; `mode` distinguishes the additive
    // 777 blit (flares, particles) from the palette-indexed one.
    sprite(x0, y0, x1, y1, u0, v0, u1, v1, sheet, mode) {
      if ((sprCount + 1) * SPRITE_FLOATS > sprData.length) growSpr();
      const o = sprCount * SPRITE_FLOATS;
      sprData[o] = x0; sprData[o + 1] = y0; sprData[o + 2] = x1; sprData[o + 3] = y1;
      sprData[o + 4] = u0; sprData[o + 5] = v0; sprData[o + 6] = u1; sprData[o + 7] = v1;
      sprSrc[sprCount] = { sheet, mode };
      sprCount++;
    },

    // Sprites [from, to), grouped by sheet so each becomes one instanced
    // draw into the accumulation buffer.
    spriteGroups(from, to) {
      const groups = new Map();
      for (let i = from; i < to; i++) {
        const r = sprSrc[i];
        if (!r) continue;
        const key = r.sheet;
        let g = groups.get(key);
        if (!g) { g = { sheet: r.sheet, mode: r.mode, quads: [] }; groups.set(key, g); }
        g.quads.push(i);
      }
      const out = [];
      for (const g of groups.values()) {
        const buf = new Float32Array(g.quads.length * SPRITE_FLOATS);
        let o = 0;
        for (const i of g.quads) {
          buf.set(sprData.subarray(i * SPRITE_FLOATS, (i + 1) * SPRITE_FLOATS), o);
          o += SPRITE_FLOATS;
        }
        out.push({ sheet: g.sheet, mode: g.mode, data: buf, count: g.quads.length });
      }
      return out;
    },

    // One triangle, vertices already clipped and in the engine's 320x200
    // screen space. `page` is null for flat/gouraud polygons.
    tri(a, b, c, page, uvOff, mipMask, uvBias, flatColor) {
      if ((count + 1) * STRIDE > data.length) grow();
      let o = count * STRIDE;
      const d = data;
      for (const v of [a, b, c]) {
        d[o] = v.xp; d[o + 1] = v.yp; d[o + 2] = v.invZ;
        d[o + 3] = v.u; d[o + 4] = v.v;
        d[o + 5] = uvOff; d[o + 6] = mipMask; d[o + 7] = uvBias;
        o += FLOATS_PER_VERTEX;
      }
      pages[count] = page || null;
      flatCols[count] = flatColor >>> 0;
      count++;
    },

    // Draw runs in SUBMISSION order: consecutive triangles sharing a page.
    // This is what preserving the painter's sort costs, and the number that
    // decides whether the sort can be kept or has to be replaced by a depth
    // test.
    runs(from, to) {
      const out = [];
      let i = from;
      while (i < to) {
        const page = pages[i];
        let j = i;
        while (j < to && pages[j] === page) j++;
        const buf = new Float32Array((j - i) * STRIDE);
        buf.set(data.subarray(i * STRIDE, j * STRIDE));
        if (!page) {
          for (let k = 0; k < j - i; k++) {
            for (let v = 0; v < VERTS_PER_TRI; v++) {
              buf[k * STRIDE + v * FLOATS_PER_VERTEX + 5] = flatCols[i + k];
            }
          }
        }
        out.push({ page, data: buf, count: j - i });
        i = j;
      }
      return out;
    },

    // Group triangles [from, to) by texture page, copying each group into a
    // contiguous buffer ready for one draw call. Flat polygons land in a
    // single null-page group and carry their colour in the uvOff slot, which
    // the fragment shader reads directly when u_flat is set.
    bucketize(from, to) {
      const groups = new Map();
      for (let i = from; i < to; i++) {
        const key = pages[i];
        let g = groups.get(key);
        if (!g) { g = { page: key, tris: [] }; groups.set(key, g); }
        g.tris.push(i);
      }
      const out = [];
      for (const g of groups.values()) {
        const buf = new Float32Array(g.tris.length * STRIDE);
        let o = 0;
        for (const i of g.tris) {
          buf.set(data.subarray(i * STRIDE, (i + 1) * STRIDE), o);
          if (!g.page) {
            // uvOff slot carries the flat colour for the untextured path.
            for (let v = 0; v < VERTS_PER_TRI; v++) {
              buf[o + v * FLOATS_PER_VERTEX + 5] = flatCols[i];
            }
          }
          o += STRIDE;
        }
        out.push({ page: g.page, data: buf, count: g.tris.length });
      }
      return out;
    },
  };
}
