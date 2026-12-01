// effects.js — the Haujobb effect drawers.
//
// The engine's registry holds sixteen names and its dispatch switch has sixteen
// cases, but ELEVEN OF THEM ARE DEAD: no shipped script across the whole family
// invokes them, and the four binaries that carry no registry at all (Art,
// Mikrostrange, Moments, Mosaik) cannot reach them from compiled-in sequences
// either. Only five are ever drawn:
//
//   render2texture   34 uses   Genoaux, Liquid x2, We Are     <-- implemented here
//   droid3            4        Liquid
//   griddistord3      3        Liquid x2
//   tunnel            2        Elements, Genoaux
//   griddistord2      1        Liquid
//
// So this module grows to five drawers, not sixteen. The dead eleven are recorded as
// measured-dead in docs/HAUJOBB_PORT_STUDY.md rather than stubbed here, because a
// stub that is never called is indistinguishable from one that is broken.

import { EFFECTS } from './script.js';
import { perspective } from './scene.js';

/** The render-texture size is hardcoded in the original's glCopyTexSubImage2D. */
export const RENDER_TEXTURE = Object.freeze({ width: 512, height: 256 });

/**
 * `render2texture` — case 6, and the only effect read straight out of the decompile
 * rather than inferred from a recording. Three calls, in this order:
 *
 *     glBindTexture(GL_TEXTURE_2D, tex)
 *     glCopyTexSubImage2D(GL_TEXTURE_2D, 0, 0,0, 0,0, 512, 256)
 *     glClear(GL_COLOR_BUFFER_BIT)
 *
 * THE CLEAR IS PART OF THE EFFECT, not tidying up after it. Every layer before this
 * one in the chain has drawn into the colour buffer; the copy captures them and the
 * clear wipes them, so the layers that follow composite onto black while the captured
 * image survives as a texture. Genoaux's Tunnel_Plane then samples it at three
 * different material amounts (0.99, 0.34, 0.11) — which is how the show gets its
 * feedback without a framebuffer object anywhere.
 *
 * Confirmed in the recording: exactly one mid-frame glClear(COLOR) per frame, inside
 * the layer whose glCopyTexSubImage2D is 512x256.
 */
export function renderToTexture(gl, texture) {
  if (texture == null) return false;
  gl.copyTexSubImage(texture, { x: 0, y: 0, ...RENDER_TEXTURE });
  gl.clear({ depth: false });          // COLOUR only — the depth range is the layer's
  return true;
}

/**
 * `tunnel` — case 4, and `droid1`/`droid2` are the same function with a mode flag.
 *
 * 120 rings of 4 instances, each replaying STAR.OB3's geometry. Every constant below
 * is a double in the binary, and the placement was then checked against the original's
 * own recorded stream: ONE fitted time phase reproduces all 8 sampled rings x 4
 * instances — 64 constraints against 1 unknown — to a relative error of 6.3e-7.
 *
 *   phase(ring, i) = time + ring*0.4291845 + i
 *   radius(i)      = ((2000 - 250*i) + 3000) * 0.5
 *   x = (cos(phase*0.7856145) + 0.5*cos(phase*3.142458)) * radius(i)
 *   y = (sin(phase*0.7856145) + 0.5*sin(phase*3.142458)) * radius(i)
 *
 * THE PER-RING PHASE STEP HID BEHIND THE PERIOD. Fitting each ring separately gave
 * steps of 8.42698, -31.562 and 80.407, which look unrelated — until you notice the
 * placement repeats every 2*PI/0.7856145 = 7.9976 in phase, so each fit is only
 * determined modulo that. Reduced, all three collapse to 0.4291845, which is a
 * constant already sitting in the binary.
 *
 * The two frequencies are exactly 4:1 (3.142458 / 0.7856145 = 4.0000), which is what
 * gives the ring its four-lobed shape rather than a circle.
 *
 * ROTATIONS: the four glRotatef calls per instance step by 45, 0, 360 and 230 degrees
 * respectively, and the (4,5,7) axis is UNNORMALISED — GL normalises it, so pass it
 * as it stands. Their per-frame BASE angles are time-dependent and are not derived
 * here; `rotationBase` is supplied by the caller. The steps are verified, the bases
 * are not.
 */
export const TUNNEL = Object.freeze({
  rings: 120, perRing: 4, ringStep: -600, instanceStep: 100, baseDepth: 36000,
  phaseStep: 0.4291845, freqLow: 0.7856145, freqHigh: 3.142458, mix: 0.5,
  radiusBase: 2000, radiusStep: 250, radiusOffset: 3000, radiusScale: 0.5,
  angleStep: [45, 0, 360, 230],
  // EACH RING IS TWISTED RELATIVE TO THE ONE BEFORE IT, and this was missing until
  // it was measured. The angle of rotation k on ring r, instance i, is
  //
  //     base[k] + angleStep[k] * (i + angleRingPhase[k] * r)
  //
  // so the ring contributes on the same scale as the instance index. Measured over
  // 14,735 ring-to-ring gaps across all 123 recorded frames, the per-ring steps are
  // 19.31329, 0, 838.80078 and 535.89844 degrees, constant to float32 precision;
  // dividing by angleStep gives 0.4291842, 0, 2.3300022 and 2.3299932.
  //
  // Rotations 2 and 3 share 2.33 exactly (2.33 x 360 = 838.8, 2.33 x 230 = 535.9).
  // Rotation 0's multiplier is `phaseStep` — the SAME constant that advances the
  // translation phase per ring, agreeing to seven digits, which is as far as float32
  // carries at these magnitudes. Treating them as one constant is an inference from
  // that agreement, not something read out of the binary; the gate checks the
  // measured steps, so if they are ever two constants the gate says so rather than
  // this comment being quietly wrong.
  angleRingPhase: [0.4291845, 0, 2.33, 2.33],
  // THE ROTATION BASES ADVANCE LINEARLY WITH SHOW TIME, in degrees per millisecond,
  // per unit of the effect's `speed` parameter. Measured with both clocks pinned by
  // `bassstub` at two independent instants — 20 s and 40 s — where every base was
  // EXACTLY double at double the time:
  //
  //     showMs   rot0        rot2          rot3
  //     20000    347.6395    15278.4004    9706.2002
  //     40000    695.2790    30556.8008    19412.4004
  //
  // An exact factor of two at an exact factor of two in time is what establishes
  // proportionality with zero intercept; two arbitrary samples would not.
  //
  // Genoaux's tunnel declares `speed` 90 in its [addeffect] block, so the rates below
  // are the measured degrees-per-millisecond divided by 90. Rotation 0's works out to
  // its own per-ring twist times 1e-5 exactly (19.31329 x 1e-5 x 90 = 0.01738197,
  // against 347.6395/20000 = 0.017381975); rotations 2 and 3 do NOT reduce to that
  // form, and no decomposition into the binary's own constants is claimed for them —
  // what is claimed is the measurement, which `tunnel-base-vs-trace` re-checks.
  //
  // ONLY ONE PRODUCTION'S `speed` HAS BEEN OBSERVED. Dividing by it is the natural
  // reading of a per-effect speed parameter, but a second tunnel at a different speed
  // would be the thing that confirms it, and Elements is the only other user.
  angleBaseRate: [0.017381975 / 90, 0, 0.76392002 / 90, 0.48531001 / 90],
  // THE PLACEMENT PHASE, in phase units per millisecond per unit of `speed`. Measured
  // the same way as the rotation bases and with the same evidence — both clocks pinned
  // by bassstub at two independent instants, and an EXACT doubling at double the time:
  //
  //     showMs 20000 -> fitted phase -0.272474   (residual 4.5e-3 world units)
  //     showMs 40000 -> fitted phase -0.544950   (residual 3.8e-3)
  //
  // The port previously used an invented `(showMs / 1000) * 0.1`, i.e. +1e-4 per ms:
  // the WRONG SIGN and 7.3x too large. It went unnoticed because `tunnel-vs-trace`
  // FITS the phase per recording — one unknown against 8 rings x 4 instances x 3
  // components — so it verifies the placement FORMULA while saying nothing about the
  // phase's relationship to the clock. The pixel route is what exposed it: the port
  // drew stars across rows the original leaves untouched.
  timePhaseRate: -0.272474 / 20000 / 90,
  // The drawer sets its OWN projection and leaves the scene camera out of it. In the
  // original the perspective actually lands on MODELVIEW — `FUN_00404650` makes
  // PROJECTION identity, switches to MODELVIEW, and only then calls gluPerspective —
  // and the trace shows exactly that. With lighting and fog off the two splits give
  // the same clip coordinates, so the port keeps the conventional one.
  //
  // THE FIELD OF VIEW IS THE EFFECT'S OWN p3 AND IS NOT A CONSTANT — it is passed in;
  // see drawTunnel. This said "fovY exactly 45" for most of the campaign, read off
  // the WRONG MATRIX. 45 is the FRAME HEAD's projection (camera.c's literal
  // 0x40468000_00000000), which the dump prints a few calls after the tunnel's. The
  // tunnel's own matrix carries cot(fov/2) = 1.091308501069271 — 85.000000 degrees —
  // and the script line is
  //
  //     [addeffect] tunnel / Star.jpg / 0 / 90 / 85
  //
  // Across the corpus p3 is 85 (Genoaux tunnel), 100 (Elements tunnel), 90 (Liquid)
  // and 0 (every render2texture, which draws a fullscreen quad and needs no
  // perspective) — angle-shaped values wherever a frustum is used at all.
  //
  // THE FAR PLANE WAS WRONG WITH IT, and only the same matrix could say so. Inverting
  // the recorded pair m10 = -(f+n)/(f-n), m14 = -2fn/(f-n) gives near 0.1 and far
  // 80000, reproducing both to 1e-8; the frame head's pair gives 0.1 and 10000, which
  // is where the 10000 came from. At far 10000 only 16 of the 120 rings survive the
  // frustum. At 80000, 60 do — so the port was drawing a quarter of the tunnel.
  near: 0.1, far: 80000,
  // EVERY INSTANCE GETS ITS OWN glColor3f, AND THE PORT SET NO COLOUR AT ALL.
  //
  // That is the defect these two constants exist to close, and it was the largest
  // single pixel error left in the frame. `glColor3f` sets alpha to 1 BY DEFINITION,
  // so with glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA) the tunnel is PURELY ADDITIVE:
  // dst*1 + src*1. Drawing without setting a colour inherits whatever MiniGL last
  // held — and the layer before the tunnel is a scene whose additive materials set
  // alpha 0.99, 0.34 or 0.11 (see isBlended in scene.js). At 0.11 the tunnel scales
  // the DESTINATION by 0.11: the star field was eating the frame instead of lighting
  // it. Measured against the original at a pinned t = 20 s: saturated-white pixels
  // 0.399% against the original's 3.793%, and mean |diff| 6.67. With the colour set,
  // 3.05% and 3.99.
  //
  // IT ALSO INVALIDATED A MEASUREMENT. A scale sweep run under the stale alpha said
  // smaller stars were monotonically better (0.390 beating 0.695 beating 1.0),
  // because a larger sprite attenuated more. Under the correct blend the order
  // reverses and 0.695 is the best of the three. A sweep of one parameter is only
  // meaningful if every other parameter in the same pipeline stage is right.
  //
  // BOTH OF THESE ARE MIDPOINTS OF A RANGE, NOT CONSTANTS IN THE BINARY. Over the 480
  // recorded instances the colour spans 0.847412..0.999985 on each channel
  // independently and the scale spans 0.389679..0.999985 — the SAME maximum, with the
  // colour's amplitude exactly a quarter of the scale's, so the two come off one
  // generator with a phase per channel. Neither is a function of the show clock:
  // with both clocks pinned the values still advance frame to frame, so the original
  // is frame-rate dependent here and there is no rate to port (see work/re/NOTES.md).
  //
  // The port therefore draws the EXPECTED VALUE rather than inventing a determinism
  // the original does not have. What it must not do is ship 1.0, which is what it did
  // for the scale — 0.999985 is the observed MAXIMUM, so "1" was not a neutral
  // default but the brightest, largest star the original ever draws.
  // The MEAN over the 480 recorded instances, not the midpoint of their range. Both
  // estimate the same centre and they agree to 0.002, but the midpoint rests on two
  // samples — the observed extremes, which move between recordings (one gives a scale
  // minimum of 0.389679 and another 0.389694) — while the mean uses all 480.
  //   red 0.924162  green 0.923698  blue 0.923762   -> one base, one phase per channel
  color: 0.923874,
  scale: 0.696671,
  // PER-INSTANCE, and the constants above are only its mean. Fitted over all 480
  // recorded instances against a running index k = ring*perRing + i.
  scaleBase: 0.696671, scaleAmp: 0.305126, scaleOmega: 0.55874985, scalePhase: -0.011059,
});

/**
 * The per-instance star scale. A single sinusoid in a RUNNING INSTANCE COUNTER
 * k = ring*perRing + i reproduces all 480 recorded glScalef values to an RMS of
 * 0.0026 and a worst case of 0.0053 — so it is not frame-driven after all, and the
 * constant TUNNEL.scale is only its mean.
 */
export const tunnelScale = (ring, i) =>
  TUNNEL.scaleBase + TUNNEL.scaleAmp
    * Math.sin(TUNNEL.scaleOmega * (ring * TUNNEL.perRing + i) + TUNNEL.scalePhase);

/** The world position of one instance, in the effect's own space. */
export function tunnelPlacement(ring, i, timePhase = 0) {
  const T = TUNNEL;
  const p = timePhase + ring * T.phaseStep + i;
  const r = ((T.radiusBase - T.radiusStep * i) + T.radiusOffset) * T.radiusScale;
  return [
    (Math.cos(p * T.freqLow) + T.mix * Math.cos(p * T.freqHigh)) * r,
    (Math.sin(p * T.freqLow) + T.mix * Math.sin(p * T.freqHigh)) * r,
    T.instanceStep * i,
  ];
}

/**
 * Draw the tunnel. `mesh` is STAR.OB3 as a MiniGL mesh; without one the effect
 * declines rather than drawing nothing invisibly.
 */
/**
 * The angle of the tunnel's rotation `k` for ring `r`, instance `i`.
 *
 *     base[k] + angleStep[k] * (i + angleRingPhase[k] * r)
 *
 * The ring term is what twists each ring against the one before it. Without it the
 * 120 rings sit rotationally aligned and the tunnel reads as a corridor of identical
 * slices rather than a spiral — a difference no placement check catches, because
 * every instance is still exactly where the original put it.
 *
 * `base` is supplied by the caller and is not derived; see drawTunnel.
 */
export const tunnelAngle = (k, ring, i, base = [0, 90, 0, 0]) =>
  base[k] + TUNNEL.angleStep[k] * (i + TUNNEL.angleRingPhase[k] * ring);

/**
 * The tunnel's rotation bases at a show time, for an effect declaring `speed`.
 *
 * Rotation 1 is a constant 90 and does not advance; the other three are linear in
 * show time. See TUNNEL.angleBaseRate for the measurement.
 */
export const tunnelBase = (showMs, speed = 90) =>
  TUNNEL.angleBaseRate.map((r, k) => (k === 1 ? 90 : r * speed * showMs));

/** The tunnel's placement phase at a show time. See TUNNEL.timePhaseRate. */
export const tunnelTimePhase = (showMs, speed = 90) => TUNNEL.timePhaseRate * speed * showMs;

export function drawTunnel(gl, { mesh, texture, fov, aspect = 4 / 3, timePhase = 0, rotationBase = [0, 90, 0, 0], scale = null }) {
  if (!mesh) return false;
  const T = TUNNEL;
  // NO DEFAULT FOV. A default is how the wrong one survived: 45 read plausibly, drew
  // a picture, and no gate could see the matrix it came from. An effect without a
  // field of view is a caller bug, so it fails loudly here rather than looking fine.
  if (!Number.isFinite(fov)) throw new TypeError('drawTunnel: fov is required (the effect\'s p3)');
  // Its own projection, identity modelview. With the base at z=+36000 and rings
  // stepping -600, only the slice that lands within [near, far] is visible — about
  // seventeen of the hundred and twenty. The rest are clipped, as they are in the
  // original.
  gl.matrixMode(gl.PROJECTION);
  gl.loadIdentity();
  gl.multMatrix(perspective(fov, aspect, T.near, T.far));
  gl.matrixMode(gl.MODELVIEW);
  gl.loadIdentity();
  if (texture != null) { gl.enableTexture(true); gl.bindTexture(texture); }
  gl.enableBlend(true);
  gl.blendFunc(770, 770);            // GL_SRC_ALPHA, GL_SRC_ALPHA — unusual, and what it asks for
  // ALPHA 1 IS NOT A CHOICE — the original calls glColor3f, which sets it. With the
  // blend above that makes the tunnel purely additive. Setting it here rather than
  // leaving it is the whole point: see TUNNEL.color.
  gl.color4(TUNNEL.color, TUNNEL.color, TUNNEL.color, 1);
  gl.enableDepthTest(false);
  gl.depthMask(false);
  gl.enableCullFace(false);
  gl.translate(0, 0, T.baseDepth);
  for (let ring = 0; ring < T.rings; ring++) {
    gl.pushMatrix();
    gl.translate(0, 0, T.ringStep * ring);
    for (let i = 0; i < T.perRing; i++) {
      const [x, y, z] = tunnelPlacement(ring, i, timePhase);
      gl.pushMatrix();
      gl.translate(x, y, z);
      gl.rotate(tunnelAngle(0, ring, i, rotationBase), 0, 0, 1);
      gl.rotate(rotationBase[1], 0, 1, 0);          // a constant 90; step and ring phase are both 0
      gl.rotate(tunnelAngle(2, ring, i, rotationBase), 0, 0, 1);
      gl.rotate(tunnelAngle(3, ring, i, rotationBase), 4, 5, 7);
      const s = scale ?? tunnelScale(ring, i);
      gl.scale(s, s, s);
      gl.drawMesh(mesh);
      gl.popMatrix();
    }
    gl.popMatrix();
  }
  // NO RESTORE. The engine's display lists tidy up after themselves; this effect is
  // immediate mode and does not, and it is the last link in the chain — so its blend
  // state survives into the next frame on purpose. Putting it back here is a
  // reasonable-looking defensive habit that silently corrects the original. See the
  // opaque-pass note in scene.js for what inherits it and what that does.
  gl.enableDepthTest(true);
  gl.depthMask(true);
  return true;
}

/**
 * Draw one `[addeffect]` link. Returns false when the effect is known but not yet
 * written, so a caller can leave the layer alone rather than approximate it.
 */
export function drawEffect(gl, effect, { textureOf = () => null, starMesh = null, timePhase = 0, rotationBase, aspect } = {}) {
  switch (EFFECTS[String(effect.name).toLowerCase()]) {
    case 4: return drawTunnel(gl, {
      mesh: starMesh, texture: textureOf(effect.texture), timePhase, rotationBase, aspect,
      // p3 IS THE FIELD OF VIEW — see TUNNEL's frustum note for the matrix it was read
      // out of. p2 (the speed) still is not wired in.
      fov: effect.fov,
      // The midpoint of the recorded range, not 1 — 1 is its MAXIMUM. See TUNNEL.scale.
      // null = the per-instance tunnelScale; see TUNNEL.scaleBase.
      scale: null,
    });
    case 6: return renderToTexture(gl, textureOf(effect.texture));
    default: return false;             // droid3, griddistord2/3 — specified, not drawn
  }
}

/**
 * The fullscreen overlay — the tail of `FUN_00406df0`, taken when a part's overlay
 * name is not `standard`.
 *
 * GL 1.1 has no non-power-of-two textures and 640x480 is neither, so the image is
 * carried as FOUR 320x240 tiles in 512x256 textures and drawn as a 2x2 grid in screen
 * space. Recorded UV extents: 320/512 = 0.625 and 240/256 = 0.9375.
 *
 * EVERY TILE'S ORIGIN IS THE MIDDLE OF THE SCREEN. In all four quads s runs 0.625 at
 * the outer x edge to 0 at the centre, and t runs 0.9375 at the outer y edge to 0 at
 * the centre — so the tiles radiate outward from the middle rather than tiling
 * left-to-right. Transcribed from the recording; a port that lays them out the
 * obvious way gets a four-way mirror of the right image.
 *
 * @param tiles four textures, in the order [bottom-left, bottom-right, top-left, top-right]
 */
export const OVERLAY = Object.freeze({ u: 320 / 512, v: 240 / 256, z: -1 });

/**
 * The four quads, in the order the original submits them, as fractions of the
 * window. 0.5 is the screen centre; 0 and 1 are its edges.
 *
 * THE WINDING IS INCONSISTENT BETWEEN TILES and that is not a transcription slip —
 * bottom-left and top-right run one way round, bottom-right and top-left the other.
 * Four hand-written quads. Culling is off for all of them, so nothing observable
 * depends on it, but reproducing the submission order costs nothing and means the
 * gate can compare streams rather than argue about what is observable.
 */
export const OVERLAY_QUADS = Object.freeze([
  Object.freeze([[0, 0.5], [0.5, 0.5], [0.5, 0], [0, 0]]),        // bottom-left
  Object.freeze([[1, 0], [1, 0.5], [0.5, 0.5], [0.5, 0]]),        // bottom-right
  Object.freeze([[0, 0.5], [0, 1], [0.5, 1], [0.5, 0.5]]),        // top-left
  Object.freeze([[1, 0.5], [0.5, 0.5], [0.5, 1], [1, 1]]),        // top-right
]);

/**
 * How each tile is cut out of the source image, in the same order as OVERLAY_QUADS.
 *
 * `half` is which half of the SOURCE to take, in image coordinates — so `y: 1` is the
 * LOWER half of the picture, because an image's y runs down while the overlay's ortho
 * runs up. `flipX`/`flipY` mirror that crop as it is written into the tile.
 *
 * THE MIRRORING IS NOT DECORATION AND IT IS NOT OPTIONAL. Every tile's texture origin
 * is the middle of the screen (see overlayUV), so a tile on the left must hold its
 * half of the picture reversed: s grows from the centre outwards, and the mirror is
 * what turns that back into an unreversed image on screen. The two flips cancel. Get
 * one of them wrong and the picture is scrambled while every recorded quad and
 * texture coordinate still matches perfectly — which is exactly why
 * overlay-vs-trace.mjs cannot see this and overlay-tiling.mjs exists.
 */
export const OVERLAY_TILES = Object.freeze([
  Object.freeze({ quadrant: 'bottom-left',  half: { x: 0, y: 1 }, flipX: true,  flipY: false }),
  Object.freeze({ quadrant: 'bottom-right', half: { x: 1, y: 1 }, flipX: false, flipY: false }),
  Object.freeze({ quadrant: 'top-left',     half: { x: 0, y: 0 }, flipX: true,  flipY: true  }),
  Object.freeze({ quadrant: 'top-right',    half: { x: 1, y: 0 }, flipX: false, flipY: true  }),
]);

/**
 * The tile size the engine uploads into. 640x480 splits into four 320x240 crops, each
 * placed at the origin of a 512x256 texture — the next powers of two up, which is what
 * GL 1.1 without ARB_texture_non_power_of_two requires.
 */
export const OVERLAY_TILE_SIZE = Object.freeze({ width: 512, height: 256 });

/**
 * Which SOURCE pixel a screen point ends up showing, all four stages composed:
 * screen position -> texture coordinate -> texel -> tile-canvas pixel -> source pixel.
 *
 * If the layout is right this is the identity map (up to the screen-to-image scale),
 * and that is the whole of what overlay-tiling.mjs asserts.
 *
 * @param {number} X  screen x, 0..width
 * @param {number} Y  screen y, 0..height, running UP
 * @returns {{tile: number, sx: number, sy: number}} source pixel, y running DOWN
 */
export function overlaySourcePixel(X, Y, width, height, imgWidth, imgHeight) {
  const { width: TW, height: TH } = OVERLAY_TILE_SIZE;
  const QW = Math.floor(imgWidth / 2), QH = Math.floor(imgHeight / 2);
  // Which quadrant, in OVERLAY_QUADS order [BL, BR, TL, TR].
  const right = X > width / 2, top = Y > height / 2;
  const tile = (top ? 2 : 0) + (right ? 1 : 0);
  const t = OVERLAY_TILES[tile];

  const [s, tc] = overlayUV(X / width, Y / height);
  // The texel, in tile-canvas pixels. The canvas is uploaded without a y flip, so
  // its first row is t = 0 and tc grows DOWNWARD through the canvas.
  const a = s * TW, b = tc * TH;
  // Undo the mirror the crop was written with.
  const a2 = t.flipX ? QW - a : a;
  const b2 = t.flipY ? QH - b : b;
  return { tile, sx: t.half.x * QW + a2, sy: t.half.y * QH + b2 };
}

/**
 * The texture coordinate of a vertex, from where it sits on the screen.
 *
 * EVERY TILE'S ORIGIN IS THE MIDDLE OF THE SCREEN. Across all sixteen recorded
 * vertices s = u|2x/W - 1| and t = v|2y/H - 1|, so the coordinate is zero at the
 * centre and grows to the tile's extent at the outer edge — which is what puts the
 * seam of a 640x480 image split into four 512x256 tiles exactly down the middle.
 *
 * 0.625 is 320/512 and 0.9375 is 240/256: the used fraction of each tile.
 */
export const overlayUV = (nx, ny) => [OVERLAY.u * Math.abs(2 * nx - 1), OVERLAY.v * Math.abs(2 * ny - 1)];

/**
 * Draw the fullscreen overlay: four tiles, meeting at the centre of the screen.
 *
 * `tiles` is [bottom-left, bottom-right, top-left, top-right] — the submission
 * order, which is not the order the original uploads them in.
 *
 * ONE DIVERGENCE FROM THE RECORDING, DELIBERATELY. The original pushes GL_PROJECTION
 * and pops GL_MODELVIEW: the pop pairs with the enclosing layer's push and the
 * projection push is simply leaked. It does not show, because the frame head reloads
 * the projection for every layer. This brackets both matrices, so it is correct
 * standing alone as well as inside the loop.
 *
 * @returns {boolean} false when the four tiles are not all present, so a caller can
 *          report a skipped overlay rather than a drawn blank one.
 */
export function drawOverlay(gl, tiles, width, height) {
  if (!tiles || tiles.length !== 4 || tiles.some((t) => t == null)) return false;
  const { z } = OVERLAY;

  gl.matrixMode(gl.PROJECTION);
  gl.pushMatrix();
  gl.loadIdentity();
  gl.ortho(0, width, 0, height, -1, 1);
  gl.matrixMode(gl.MODELVIEW);
  gl.pushMatrix();
  gl.loadIdentity();

  // Unit 1 is turned OFF explicitly. A scene layer drawn earlier in the same frame
  // may have left a sphere-map on it, and the overlay is a plain single-textured
  // blit — leaving unit 1 as the last scene set it is how a second texture bleeds
  // into the titles.
  gl.activeTexture(1);
  gl.enableTexture(false);
  gl.activeTexture(0);
  gl.enableTexture(true);

  gl.enableLighting(false);
  gl.enableCullFace(false);
  gl.enableDepthTest(false);
  gl.depthMask(false);
  gl.enableBlend(false);
  gl.color4(1, 1, 1, 1);

  for (const [i, quad] of OVERLAY_QUADS.entries()) {
    gl.bindTexture(tiles[i]);
    gl.begin(gl.QUADS);
    for (const [nx, ny] of quad) {
      const [s, t] = overlayUV(nx, ny);
      gl.texCoord2(s, t);
      gl.vertex3(nx * width, ny * height, z);
    }
    gl.end();
  }

  gl.depthMask(true);
  gl.enableDepthTest(true);
  gl.matrixMode(gl.PROJECTION);
  gl.popMatrix();
  gl.matrixMode(gl.MODELVIEW);
  gl.popMatrix();
  return true;
}
