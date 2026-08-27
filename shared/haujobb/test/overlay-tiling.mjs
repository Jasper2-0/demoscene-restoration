#!/usr/bin/env node
// overlay-tiling.mjs — assert the four overlay tiles reassemble the source picture.
//
//   node overlay-tiling.mjs
//
// MODE:       CHECK — exits 1 when the screen-to-source map is not the identity.
// OBSERVABLE: for a grid of screen points, which source pixel the overlay shows.
// UNITS:      pixels.
//
// WHY THIS EXISTS SEPARATELY FROM overlay-vs-trace.mjs, WHICH IS THE POINT.
// That gate compares the port's emitted stream with the original's recording, and it
// is exact: the ortho box, the state, all sixteen vertices. It is also STRUCTURALLY
// BLIND to this. How each tile is cut out of the source image and which way round it
// is mirrored is a port-side decision with no counterpart in the recording — the
// original uploads four ready-made tiles and the trace shows only their handles. Flip
// one the wrong way and every recorded quad and texture coordinate still matches
// perfectly while the picture is scrambled. So the tiling needs its own check, and it
// cannot come from the trace.
//
// WHAT MAKES IT NON-CIRCULAR. The assertion is not "the table equals the table". It
// composes four independently-specified stages — the quad layout (OVERLAY_QUADS), the
// texture-coordinate rule (overlayUV, derived from the recording), the texel-to-canvas
// mapping (the tile size and the upload's lack of a y flip), and the crop table
// (OVERLAY_TILES) — and asserts the composition is the IDENTITY. That is a property
// no single one of them states, and any one of them being wrong breaks it.
//
// THE TWO MIRRORS CANCEL. A left-hand tile holds its half of the picture reversed,
// because s grows from the screen centre outwards; drawing it from the centre
// outwards reverses it back. Neither mirror is visible on its own.
//
// VALIDATION: OVERLAY_TILING_SABOTAGE=noflipx drops the horizontal mirror, =noflipy
//             the vertical one, =samehalf points every tile at the top-left crop, and
//             =swaphalves exchanges the upper and lower source halves. All exit 1;
//             a clean run exits 0.
//
// Exit: 0 the tiles reassemble the picture · 1 they do not
import { OVERLAY_TILES, OVERLAY_TILE_SIZE, OVERLAY_QUADS, overlayUV, overlaySourcePixel } from '../js/effects.js';

const SABOTAGE = process.env.OVERLAY_TILING_SABOTAGE ?? '';
const TOL = 1e-6;
const fail = [];

const tiles = OVERLAY_TILES.map((t, i) => {
  const c = { ...t, half: { ...t.half } };
  if (SABOTAGE === 'noflipx') c.flipX = false;
  if (SABOTAGE === 'noflipy') c.flipY = false;
  if (SABOTAGE === 'samehalf') { c.half = { x: 0, y: 0 }; }
  if (SABOTAGE === 'swaphalves') { c.half = { ...c.half, y: 1 - c.half.y }; }
  void i;
  return c;
});

// The map under test, written out here rather than imported, so that the gate states
// the composition it is checking instead of trusting one function to be its own
// witness. It must agree with effects.js's overlaySourcePixel on a clean run — which
// is itself checked below.
function sourcePixel(X, Y, W, H, IW, IH) {
  const { width: TW, height: TH } = OVERLAY_TILE_SIZE;
  const QW = Math.floor(IW / 2), QH = Math.floor(IH / 2);
  const tile = (Y > H / 2 ? 2 : 0) + (X > W / 2 ? 1 : 0);
  const t = tiles[tile];
  const [s, tc] = overlayUV(X / W, Y / H);
  const a = s * TW, b = tc * TH;
  return {
    tile,
    sx: t.half.x * QW + (t.flipX ? QW - a : a),
    sy: t.half.y * QH + (t.flipY ? QH - b : b),
  };
}

// --- 1. the identity, over a grid that lands in every quadrant
const W = 640, H = 480, IW = 640, IH = 480;
let worst = 0, worstAt = null, checked = 0;
for (let gx = 1; gx < 40; gx++) {
  for (let gy = 1; gy < 30; gy++) {
    const X = (gx / 40) * W, Y = (gy / 30) * H;
    const got = sourcePixel(X, Y, W, H, IW, IH);
    // The picture at screen (X, Y) with y UP is the image pixel at (X, IH - Y) with
    // y DOWN, scaled by the screen-to-image ratio — which is 1 here by construction.
    const wantX = X * (IW / W), wantY = (1 - Y / H) * IH;
    const e = Math.max(Math.abs(got.sx - wantX), Math.abs(got.sy - wantY));
    if (e > worst) { worst = e; worstAt = { X, Y, got, wantX, wantY }; }
    checked++;
  }
}
if (worst > TOL) {
  const a = worstAt;
  fail.push(`screen (${a.X}, ${a.Y}) shows source (${a.got.sx.toFixed(2)}, ${a.got.sy.toFixed(2)}) from tile ${a.got.tile}, expected (${a.wantX.toFixed(2)}, ${a.wantY.toFixed(2)})`);
}

// --- 2. each quadrant is served by its own tile, and no tile serves two quadrants
{
  const seen = new Map();
  for (const [X, Y, name] of [[W * 0.25, H * 0.25, 'bottom-left'], [W * 0.75, H * 0.25, 'bottom-right'],
                              [W * 0.25, H * 0.75, 'top-left'], [W * 0.75, H * 0.75, 'top-right']]) {
    const { tile } = sourcePixel(X, Y, W, H, IW, IH);
    if (seen.has(tile)) fail.push(`tile ${tile} serves both ${seen.get(tile)} and ${name}`);
    seen.set(tile, name);
    if (OVERLAY_TILES[tile].quadrant !== name) {
      fail.push(`the ${name} quadrant is served by tile ${tile}, which is labelled ${OVERLAY_TILES[tile].quadrant}`);
    }
  }
}

// --- 3. the crop is inside the tile, and the tile is big enough to hold it
{
  const QW = IW / 2, QH = IH / 2;
  if (QW > OVERLAY_TILE_SIZE.width || QH > OVERLAY_TILE_SIZE.height) {
    fail.push(`a ${QW}x${QH} crop does not fit a ${OVERLAY_TILE_SIZE.width}x${OVERLAY_TILE_SIZE.height} tile`);
  }
  // The recorded texture extents must be exactly the crop's share of the tile.
  const [su, tv] = overlayUV(0, 0);
  if (Math.abs(su - QW / OVERLAY_TILE_SIZE.width) > TOL) fail.push(`u is ${su}, but a ${QW}-wide crop in a ${OVERLAY_TILE_SIZE.width} tile is ${QW / OVERLAY_TILE_SIZE.width}`);
  if (Math.abs(tv - QH / OVERLAY_TILE_SIZE.height) > TOL) fail.push(`v is ${tv}, but a ${QH}-tall crop in a ${OVERLAY_TILE_SIZE.height} tile is ${QH / OVERLAY_TILE_SIZE.height}`);
}

// --- 4. the four tiles cover the screen exactly once — the quad table, independently
{
  const area = OVERLAY_QUADS.map((q) => {
    const xs = q.map((v) => v[0]), ys = q.map((v) => v[1]);
    return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  });
  const total = area.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 1) > TOL) fail.push(`the four quads cover ${total} of the screen, expected exactly 1`);
  for (const [i, a] of area.entries()) if (Math.abs(a - 0.25) > TOL) fail.push(`quad ${i} covers ${a}, expected a quarter`);
}

// --- 5. and the runtime's own function agrees with the composition written above.
// The header says this gate does not trust one function to be its own witness; that
// is only true if the two are actually compared.
if (!SABOTAGE) {
  let d = 0;
  for (let gx = 1; gx < 20; gx++) {
    for (let gy = 1; gy < 15; gy++) {
      const X = (gx / 20) * W, Y = (gy / 15) * H;
      const a = sourcePixel(X, Y, W, H, IW, IH), b = overlaySourcePixel(X, Y, W, H, IW, IH);
      if (a.tile !== b.tile) fail.push(`overlaySourcePixel picks tile ${b.tile} at (${X}, ${Y}), this gate picks ${a.tile}`);
      d = Math.max(d, Math.abs(a.sx - b.sx), Math.abs(a.sy - b.sy));
    }
  }
  if (d > TOL) fail.push(`overlaySourcePixel disagrees with this gate's composition by ${d.toExponential(3)} px`);
}

console.log(`overlay-tiling: ${checked} screen points across 4 quadrants`);
console.log(`  worst source-pixel error  ${worst.toExponential(3)} px  (tolerance ${TOL})`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} problem(s)`);
  for (const m of fail.slice(0, 10)) console.error('  ' + m);
  if (fail.length > 10) console.error(`  … and ${fail.length - 10} more`);
  process.exit(1);
}
console.log('  the four tiles reassemble the source picture exactly, and the two mirrors cancel');
process.exit(0);
