// texture-data.js — CPU-side texture pixels in Direct3D's layout, and the engine's mip chain.
//
// Pixels are kept exactly as the original holds them: 4 bytes per pixel, B G R A, top row
// first (D3DFMT_A8R8G8B8 / X8R8G8B8). Nothing here touches WebGL; d3d/device.js uploads.
//
// MIP CHAIN. Every file-backed texture is created with a full chain, and each level is the
// 2x2 box average of the one above with the sum TRUNCATED: (a + b + c + d) >> 2, per
// channel including alpha. OBSERVED: for four textures of three sizes, levels 1-3 read
// back from the original equal this rule in every byte, while round-to-nearest differs in
// about a third of them (work/re/NOTES.md "Textures"). The generator in the exe has not
// been read; this is the measured behaviour, checked by work/verify/mips-vs-oracle.mjs.

// EVIDENCE: wunderbar.engine-generators [PROVEN]
export function nextMipLevel(src, width, height) {
  const w = Math.max(1, width >> 1);
  const h = Math.max(1, height >> 1);
  const dst = new Uint8Array(w * h * 4);
  // a 1-pixel-wide or -high level repeats its only row/column, as a box filter clamps
  const sx = width > 1 ? 1 : 0;
  const sy = height > 1 ? 1 : 0;
  for (let y = 0; y < h; y++) {
    const r0 = (2 * y) * width;
    const r1 = (2 * y + sy) * width;
    for (let x = 0; x < w; x++) {
      const a = (r0 + 2 * x) * 4; const b = (r0 + 2 * x + sx) * 4; const c = (r1 + 2 * x) * 4; const d = (r1 + 2 * x + sx) * 4;
      const o = (y * w + x) * 4;
      for (let k = 0; k < 4; k++) dst[o + k] = (src[a + k] + src[b + k] + src[c + k] + src[d + k]) >> 2;
    }
  }
  return { data: dst, width: w, height: h };
}

// -> [{data, width, height}] for levels 0..n-1 (n = full chain down to 1x1)
export function mipChain(level0, width, height) {
  const out = [{ data: level0, width, height }];
  while (out[out.length - 1].width > 1 || out[out.length - 1].height > 1) {
    const l = out[out.length - 1];
    out.push(nextMipLevel(l.data, l.width, l.height));
  }
  return out;
}
