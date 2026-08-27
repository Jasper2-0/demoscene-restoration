// supersample.mjs — the metric nowhere's native path needs, and lapsus's does
// not.
//
// THE PROBLEM WITH THE OBVIOUS METRIC. lapsus's remaster-native scores a
// whole-frame ink ratio and a coarse-block correlation. Here that would be
// nearly vacuous: 11 instances of the `backgr` plugin blit a 640x480 JPEG over
// the WHOLE frame at layer 0 on 10 of the 12 scenes, plus `kaleidoback` and
// `endpic` on top at layer 1 for another ~24 s. Those pixels are magnified with
// POINT filtering, so at an integer scale they are unchanged by construction —
// a whole-frame number would read ~1.000 on most parts and be blind to whether
// the 3D drawn over them is right at all.
//
// THE SAME FACT IS THE SOLUTION. Because the backdrop tier is EXACT, the pixels
// that are NOT exact are precisely the 3D tier. The mask comes free: no second
// page load, no `?backdrop=0` debug flag added to shipped code, no tolerance to
// argue about.
//
//     M = { p : blockSum(N, p) !== s*s * A[p] }        the 3D
//     identFrac = |¬M| / (W*H)                          the no-regression proof
//
// and `identFrac` is a STRONGER statement than any differencing could make,
// because it is integer equality rather than a threshold. It is the direct
// check on the decision to keep POINT filtering: those pixels are not
// "close enough" to what ships today, they are the same bytes.
//
// WHY THE EQUALITY IS EXACT, and it is worth being able to reproduce the
// argument. backgr draws its quad with u over [0, spanW/texW] and POINT min/mag
// filters (D3DTFG_POINT / D3DTFN_POINT), the texture has no mipmaps, the
// context has no MSAA (MiniD3D7 only enables it when asked, and main.js does
// not ask — the gates assert samples === 0), and there is no sRGB conversion
// anywhere. At scale 3 a device-pixel centre sits at (i + 0.5), so it samples
// texel (i + 0.5)/3 — always a full 1/6 texel from a boundary, orders of
// magnitude above f32 epsilon at that magnitude. Each logical texel therefore
// becomes an exact 3x3 block of identical bytes, and the block sum is exactly
// 9x the byte. If it is not, the render is wrong.
//
// The scale must be an INTEGER for any of this to hold, which is why the gate
// pins 1920 (= 640 x 3) rather than taking a size from the runner's window.
import { rawRGB } from '../../../../tools/inspect/native-metrics.mjs';

/**
 * Per logical pixel, the INTEGER sum of the s x s device pixels under it.
 * Returns three planes (r, g, b) as Int32Array of length W*H.
 */
export function blockSums(png, w, h, s) {
  const b = rawRGB(png);
  const W = w / s, H = h / s;
  if (!Number.isInteger(W) || !Number.isInteger(H)) {
    throw new Error(`supersample: ${w}x${h} is not an integer ${s}x of a logical frame`);
  }
  const out = [new Int32Array(W * H), new Int32Array(W * H), new Int32Array(W * H)];
  for (let y = 0; y < h; y++) {
    const ly = (y / s) | 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3, o = ly * W + ((x / s) | 0);
      out[0][o] += b[i]; out[1][o] += b[i + 1]; out[2][o] += b[i + 2];
    }
  }
  return { planes: out, W, H };
}

/** The same three planes for a 1:1 frame — s = 1, so the "sum" is the byte. */
export function baseBytes(png, w, h) {
  return blockSums(png, w, h, 1);
}

/**
 * Which logical pixels the native render actually CHANGED.
 *
 * @returns {{mask: Uint8Array, identFrac: number, n: number}}
 *   mask[p] = 1 where the native frame differs from an exact supersample of the
 *   640x480 one. That set is the 3D tier; its complement is the proof that the
 *   backdrop tier is untouched.
 */
export function identityMask(base, native, s) {
  const n = base.W * base.H;
  if (native.W !== base.W || native.H !== base.H) {
    throw new Error(`supersample: logical sizes differ, ${native.W}x${native.H} vs ${base.W}x${base.H}`);
  }
  const k = s * s;
  const mask = new Uint8Array(n);
  let same = 0;
  for (let p = 0; p < n; p++) {
    const eq = native.planes[0][p] === k * base.planes[0][p]
            && native.planes[1][p] === k * base.planes[1][p]
            && native.planes[2][p] === k * base.planes[2][p];
    if (eq) same++; else mask[p] = 1;
  }
  return { mask, identFrac: same / n, n };
}

/** BT.601 mean luma over the masked pixels of a block-summed frame. */
export function maskedMean(f, mask, s = 1) {
  const k = s * s;
  let sum = 0, n = 0;
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue;
    sum += (0.299 * f.planes[0][p] + 0.587 * f.planes[1][p] + 0.114 * f.planes[2][p]) / k;
    n++;
  }
  return n ? sum / n : 0;
}

/**
 * Block means over masked pixels only, on a bx x by grid.
 *
 * Blocks holding fewer than `minPix` masked pixels are dropped rather than
 * scored as zero: a block the 3D never touches carries no information about
 * whether the 3D is right, and averaging it in would pull every correlation
 * toward the backdrop's agreement — which is exactly the vacuity this metric
 * exists to avoid.
 */
export function maskedBlocks(f, mask, W, H, bx = 20, by = 15, s = 1, minPix = 32) {
  const k = s * s;
  const sum = new Float64Array(bx * by), cnt = new Int32Array(bx * by);
  const cw = W / bx, ch = H / by;
  for (let y = 0; y < H; y++) {
    const byi = Math.min(by - 1, Math.floor(y / ch));
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (!mask[p]) continue;
      const c = byi * bx + Math.min(bx - 1, Math.floor(x / cw));
      sum[c] += (0.299 * f.planes[0][p] + 0.587 * f.planes[1][p] + 0.114 * f.planes[2][p]) / k;
      cnt[c]++;
    }
  }
  const out = [], keep = [];
  for (let i = 0; i < sum.length; i++) {
    if (cnt[i] >= minPix) { out.push(sum[i] / cnt[i]); keep.push(i); }
  }
  return { values: out, cells: keep };
}

/** Pair two masked-block results on the cells BOTH kept, then correlate. */
export function pairedCorr(a, b) {
  const bi = new Map(b.cells.map((c, i) => [c, i]));
  const xs = [], ys = [];
  for (let i = 0; i < a.cells.length; i++) {
    const j = bi.get(a.cells[i]);
    if (j !== undefined) { xs.push(a.values[i]); ys.push(b.values[j]); }
  }
  const n = xs.length;
  if (n < 3) return null;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += xs[i]; mb += ys[i]; }
  ma /= n; mb /= n;
  let sa = 0, sb = 0, sab = 0;
  for (let i = 0; i < n; i++) {
    const u = xs[i] - ma, v = ys[i] - mb;
    sa += u * u; sb += v * v; sab += u * v;
  }
  // Zero variance makes r undefined, not zero.
  if (sa <= 1e-12 || sb <= 1e-12) return null;
  return sab / Math.sqrt(sa * sb);
}
