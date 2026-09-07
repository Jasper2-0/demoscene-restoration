// overlay.test.mjs — micro-oracles for FUN_004106f2, the cue picture composite
//
// Every expected value here is either read out of overlay-evidence.json /
// asset-slots-evidence.json, or is an invariant of the walk that no oracle blob
// can state: that a picture never darkens a pixel, that lane +3 survives an
// 8-bit picture and does not survive a 32bpp one, that a skip crosses row
// boundaries because there are no rows, and that the gate mask and the index
// mask at the section-04 call site are DIFFERENT so cue 16 draws nothing while
// cue 17 draws jp02.
//
// ZILOG_OVERLAY_STATE_SABOTAGE flips one EXPECTED value (never the port) so the
// gate can be seen to fail on the property it names:
//   lane   — expect the 8-bit bodies to REPLACE lane +3 (the 32bpp behaviour)
//   skip   — expect a skip run to advance one byte per pixel instead of four
//   clamp  — expect the channel add to wrap at 256 instead of clamping at 255
// Each mode must exit 1. A mode that exits 0 means this file stopped measuring.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  SECTION03_OVERLAY_ASSET,
  SECTION04_OVERLAY_ASSETS,
  SECTION09_OVERLAY_ASSETS,
  drawNativeOverlay,
  overlayBodyOf,
  section03OverlayDraws,
  section04OverlaySlotIndex,
  section09OverlaySlotIndex,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/overlay-evidence.json', import.meta.url),
)));
const slotsEvidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/asset-slots-evidence.json', import.meta.url),
)));

const SABOTAGE = process.env.ZILOG_OVERLAY_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'lane', 'skip', 'clamp']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// ---------------------------------------------------------------------------
// Expected values. Only these three helpers are sabotaged.

// ADD then JNC over MOV reg,0xff: the clamp is the carry flag, 255 exactly.
const sat8 = (a, b) => (SABOTAGE === 'clamp' ? (a + b) & 0xff : Math.min(255, a + b));
// SHL ECX,0x2 at 0x004107cf / 0x0041081f: four bytes per skipped pixel.
const skipBytes = (pixels) => pixels * (SABOTAGE === 'skip' ? 1 : 4);
// MOV EAX,dword ptr [EDI] at 0x0041077e / 0x0041082c seeds the 8-bit bodies
// from the DESTINATION, so lane +3 survives.
const eightBitLaneThree = (destination, source) => (SABOTAGE === 'lane' ? source : destination);

const HEADER_BYTES = 22;
const FRAME_BYTES = 320 * 200 * 4;

function record({ bitsPerPixel, flags, width = 320, height = 200, payload = [] }) {
  const bytes = new Uint8Array(HEADER_BYTES + payload.length);
  const view = new DataView(bytes.buffer);
  bytes.set([0x47, 0x46, 0x58, 0x3a], 0x00);      // "GFX:" at +0x00, never read here
  view.setUint32(0x04, width, true);
  view.setUint32(0x08, height, true);
  bytes[0x0c] = bitsPerPixel;
  bytes[0x0d] = flags;
  view.setUint32(0x0e, payload.length, true);     // +0x0e, never read here
  bytes.set(payload, HEADER_BYTES);
  return bytes;
}

// int32LE run headers, little-endian, exactly as the loader emits them.
function stream(...words) {
  const out = [];
  for (const word of words) {
    if (typeof word === 'number') {
      const four = new Uint8Array(4);
      new DataView(four.buffer).setInt32(0, word, true);
      out.push(...four);
    } else out.push(...word);
  }
  return out;
}

const literal = (count) => (count | 0x80000000) | 0;   // OR ECX,0x80000000 at 0x0040a04d
const TERMINATOR = -1;                                 // OR dword ptr [EDX],0xffffffff at 0x0040a05f

function frame(fill) {
  const bytes = new Uint8Array(FRAME_BYTES);
  for (let at = 0; at < bytes.length; at += 4) bytes.set(fill, at);
  return bytes;
}

// ---------------------------------------------------------------------------

// The form test at 0x004106fd is CMP byte ptr [ESI + 0xd],0x1 — an EQUALITY.
// A port that masks bit 0 (as the LOADER does at 0x00409fb7) agrees on every
// committed record and disagrees on a flags byte of 3, which is the case this
// pins. Getting it wrong sends a sparse stream into the dense walker, which
// reads width * height source elements out of a run-length payload.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay dispatch is an equality on +0x0d and a bpp test on +0x0c', () => {
  assert.equal(evidence.dispatch[0].instruction, 'CMP byte ptr [ESI + 0xd],0x1');
  assert.equal(evidence.dispatch[2].instruction, 'CMP byte ptr [ESI + 0xc],0x20');
  assert.equal(evidence.dispatch[4].instruction, 'CMP byte ptr [ESI + 0xc],0x20');

  assert.equal(overlayBodyOf(record({ bitsPerPixel: 0x08, flags: 1 })), 'sparse8');
  assert.equal(overlayBodyOf(record({ bitsPerPixel: 0x20, flags: 1 })), 'sparse32');
  assert.equal(overlayBodyOf(record({ bitsPerPixel: 0x08, flags: 0 })), 'dense8');
  assert.equal(overlayBodyOf(record({ bitsPerPixel: 0x20, flags: 0 })), 'dense32');

  // The equality, not the mask: bit 0 is set in 3 and in 5, and both are DENSE.
  assert.equal(overlayBodyOf(record({ bitsPerPixel: 0x08, flags: 3 })), 'dense8');
  assert.equal(overlayBodyOf(record({ bitsPerPixel: 0x20, flags: 5 })), 'dense32');
  // And any bpp that is not exactly 0x20 is the 8-bit body, 24bpp included.
  assert.equal(overlayBodyOf(record({ bitsPerPixel: 24, flags: 1 })), 'sparse8');

  assert.deepEqual(
    Object.keys(evidence.bodies).sort(),
    ['dense32', 'dense8', 'sparse32', 'sparse8'],
  );
});

// The lane result, per body, against the extractor's own symbolic reading. The
// two 8-bit bodies seed EAX from the DESTINATION so lane +3 survives; the two
// 32bpp bodies seed it from the SOURCE so lane +3 is REPLACED. Three channels
// blend, the fourth never does.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay sparse8 adds one byte to three channels and keeps lane +3', () => {
  assert.equal(evidence.bodies.sparse8.seededFrom, 'destination');
  assert.deepEqual(evidence.bodies.sparse8.destinationLanes, {
    '+0': 'sat8(d0 + s)', '+1': 'sat8(d1 + s)', '+2': 'sat8(d2 + s)', '+3': 'd3',
  });
  assert.equal(evidence.bodies.sparse8.sourceElementBytes, 1);
  assert.equal(evidence.bodies.sparse8.destinationAdvanceBytes, 4);

  const destination = new Uint8Array([10, 20, 30, 40, 200, 200, 200, 7]);
  const picture = record({
    bitsPerPixel: 8, flags: 1, payload: stream(literal(2), [5, 100], TERMINATOR),
  });
  const walk = drawNativeOverlay(destination, picture);

  assert.deepEqual(Array.from(destination.slice(0, 4)), [
    sat8(10, 5), sat8(20, 5), sat8(30, 5), eightBitLaneThree(40, 5),
  ]);
  // 200 + 100 = 300 lands on 255 EXACTLY, by the carry flag. Not 44, not 300.
  assert.deepEqual(Array.from(destination.slice(4, 8)), [
    sat8(200, 100), sat8(200, 100), sat8(200, 100), eightBitLaneThree(7, 100),
  ]);
  assert.equal(destination[4], SABOTAGE === 'clamp' ? 44 : 255);

  assert.equal(walk.body, 'sparse8');
  assert.equal(walk.pixelsComposited, 2);
  assert.equal(walk.pixelsSkipped, 0);
  assert.equal(walk.runs, 1);
  // One source BYTE per pixel (INC ESI at 0x0041084a), four destination bytes.
  assert.equal(walk.sourceBytesConsumed, HEADER_BYTES + 4 + 2);
  assert.equal(walk.destinationBytesAdvanced, 8);
});

// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay sparse32 blends three channels and REPLACES lane +3', () => {
  assert.equal(evidence.bodies.sparse32.seededFrom, 'source');
  assert.deepEqual(evidence.bodies.sparse32.destinationLanes, {
    '+0': 'sat8(s0 + d0)', '+1': 'sat8(s1 + d1)', '+2': 'sat8(s2 + d2)', '+3': 's3',
  });
  assert.equal(evidence.bodies.sparse32.sourceElementBytes, 4);

  const destination = new Uint8Array([10, 20, 30, 40, 200, 200, 200, 40]);
  const picture = record({
    bitsPerPixel: 0x20,
    flags: 1,
    payload: stream(literal(2), [1, 2, 3, 0x7f, 100, 100, 100, 0], TERMINATOR),
  });
  const walk = drawNativeOverlay(destination, picture);

  // Lane +3 is the SOURCE's fourth byte here, in both directions: 0x7f replaces
  // 40, and 0 replaces 40. A port that preserved it would keep 40 twice.
  assert.deepEqual(Array.from(destination.slice(0, 4)), [
    sat8(1, 10), sat8(2, 20), sat8(3, 30), 0x7f,
  ]);
  assert.deepEqual(Array.from(destination.slice(4, 8)), [
    sat8(100, 200), sat8(100, 200), sat8(100, 200), 0,
  ]);
  assert.equal(walk.body, 'sparse32');
  assert.equal(walk.sourceBytesConsumed, HEADER_BYTES + 4 + 8);
});

// There is no colour key in this function. The sibling font blitter
// FUN_00410605 keys on a zero source byte at 0x00410667; this one does not, and
// the difference is VISIBLE in the 32bpp body: an all-zero source colour still
// writes its fourth byte over the destination's.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay has no colour key: a zero source pixel is still written', () => {
  assert.match(evidence.blend.transparency, /no colour key/);
  assert.equal(evidence.boundaries.clipping, 'none, in any body.');

  const destination = new Uint8Array([250, 251, 252, 0x11]);
  drawNativeOverlay(destination, record({
    bitsPerPixel: 0x20, flags: 1, payload: stream(literal(1), [0, 0, 0, 0x7e], TERMINATOR),
  }));
  assert.deepEqual(Array.from(destination), [250, 251, 252, 0x7e]);
});

// A sparse stream has NO row structure: a skip is linear over the whole
// destination and may cross any number of rows, and it advances four bytes per
// pixel whatever the source element size is. A port that scaled the skip by the
// SOURCE element size (one byte for jp*.gfx) would put every picture in the top
// quarter of the frame at a quarter of its width.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay skip runs advance four destination BYTES per pixel and cross rows', () => {
  assert.equal(evidence.bodies.sparse8.stream.skipAdvance.instruction, 'SHL ECX,0x2');
  assert.equal(evidence.bodies.sparse32.stream.skipAdvance.instruction, 'SHL ECX,0x2');
  assert.match(evidence.boundaries.rowWrapping, /^none\./);

  const destination = frame([0, 0, 0, 9]);
  // 321 pixels of skip lands on row 1, column 1 — one past a row boundary.
  const walk = drawNativeOverlay(destination, record({
    bitsPerPixel: 8, flags: 1, payload: stream(321, literal(1), [77], TERMINATOR),
  }));

  const touched = [];
  for (let at = 0; at < destination.length; at += 4) {
    if (destination[at] !== 0) touched.push(at);
  }
  assert.deepEqual(touched, [skipBytes(321)]);
  assert.equal(skipBytes(321), (320 + 1) * 4);
  assert.equal(walk.pixelsSkipped, 321);
  assert.equal(walk.destinationBytesAdvanced, skipBytes(321) + 4);
  // Lane +3 of the touched pixel survives; so does every untouched pixel.
  assert.equal(destination[skipBytes(321) + 3], eightBitLaneThree(9, 77));
});

// The terminator is tested BEFORE the sign bit (CMP ECX,-0x1 at 0x004107bf /
// 0x0041080f, TEST ECX,0x80000000 at 0x004107c7 / 0x00410817), so 0xffffffff
// ends the stream instead of opening a literal run of 0x7fffffff pixels. And
// the JZ leaves ESI ON the terminator, so a well-formed record consumes every
// byte and no more.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay ends on -1, tested before the sign bit, with no trailing bytes', () => {
  for (const body of ['sparse8', 'sparse32']) {
    assert.equal(evidence.bodies[body].stream.terminator.instruction, 'CMP ECX,-0x1');
    assert.equal(evidence.bodies[body].stream.signTest.instruction, 'TEST ECX,0x80000000');
    assert.ok(
      Number(evidence.bodies[body].stream.terminator.site)
      < Number(evidence.bodies[body].stream.signTest.site),
      'the terminator is compared before the sign is tested',
    );
  }

  const picture = record({
    bitsPerPixel: 8, flags: 1, payload: stream(literal(1), [3], TERMINATOR),
  });
  const destination = new Uint8Array([0, 0, 0, 0]);
  const walk = drawNativeOverlay(destination, picture);
  assert.equal(walk.pixelsComposited, 1);
  assert.equal(walk.runs, 1);
  // ESI stops ON the terminator; +4 is the end of the record, no tail.
  assert.equal(walk.sourceBytesConsumed + 4, picture.length);

  // 0xffffffff read as a run would be a literal of 0x7fffffff pixels and would
  // walk off the framebuffer. It ends the stream on the first word instead.
  const empty = drawNativeOverlay(frame([1, 2, 3, 4]), record({
    bitsPerPixel: 8, flags: 1, payload: stream(TERMINATOR),
  }));
  assert.equal(empty.runs, 0);
  assert.equal(empty.pixelsComposited, 0);
  assert.equal(empty.destinationBytesAdvanced, 0);
});

// The per-pixel loops are do-while (DEC ECX / JNZ), so a zero count is 2^32
// iterations in the original, not an empty run. The port refuses instead of
// silently inventing a no-op the executable does not have.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay refuses the zero-length run the original loops 2^32 times on', () => {
  assert.match(evidence.boundaries.zeroLengthRun, /do-while/);
  assert.throws(() => drawNativeOverlay(new Uint8Array(64), record({
    bitsPerPixel: 8, flags: 1, payload: stream(literal(0), TERMINATOR),
  })), /zero-length literal run/);
  assert.throws(() => drawNativeOverlay(new Uint8Array(64), record({
    bitsPerPixel: 8, flags: 0, width: 0, height: 4, payload: [1, 2, 3, 4],
  })), /zero-width dense record/);
  assert.throws(() => drawNativeOverlay(new Uint8Array(64), record({
    bitsPerPixel: 8, flags: 0, width: 4, height: 0, payload: [1, 2, 3, 4],
  })), /zero-height dense record/);
});

// The dense bodies. NOTHING COMMITTED REACHES THEM — every one of the 21
// smalpics records arrives with flags 1 — so this asserts the walk, not that it
// is ever entered. The row advance is the self-modified imm32 (320 - width) * 4.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay dense bodies walk width by height and advance (320 - width) * 4', () => {
  assert.equal(evidence.bodies.dense8.rowAdvance.formula,
    '(320 - width) * 4 bytes, written into the ADD EDI imm32 before the first row');
  assert.equal(evidence.bodies.dense8.rowAdvance.patchedInstruction, '0x004107a3');
  assert.equal(evidence.bodies.dense32.rowAdvance.patchTargetVa, '0x00410753');
  assert.ok(evidence.assets.every((asset) => asset.branchTaken.startsWith('sparse')),
    'no committed asset enters a dense body');

  const destination = frame([0, 0, 0, 8]);
  const walk = drawNativeOverlay(destination, record({
    bitsPerPixel: 8, flags: 0, width: 2, height: 2, payload: [10, 20, 30, 40],
  }));
  assert.equal(walk.body, 'dense8');
  assert.equal(walk.pixelsComposited, 4);
  assert.deepEqual(
    [destination[0], destination[4], destination[320 * 4], destination[320 * 4 + 4]],
    [10, 20, 30, 40],
  );
  assert.equal(destination[3], eightBitLaneThree(8, 10));
  // Two rows of two pixels, plus the patched advance after the LAST row too.
  assert.equal(walk.destinationBytesAdvanced, 2 * (2 * 4 + (320 - 2) * 4));

  const wide = frame([0, 0, 0, 8]);
  drawNativeOverlay(wide, record({
    bitsPerPixel: 0x20, flags: 0, width: 1, height: 1, payload: [1, 2, 3, 0x5a],
  }));
  assert.deepEqual(Array.from(wide.slice(0, 4)), [1, 2, 3, 0x5a]);
});

// The call sites: which picture arrives, and when. Every asset name is read out
// of the gated zilog.assets.slots map at the ESP-normalised frame offset the
// overlay extractor resolved, so nothing here is transcribed from a listing.
// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay call sites select the pictures the slot map owns', () => {
  const slotAsset = (offset) => {
    const key = `0x${offset.toString(16).padStart(8, '0')}`;
    const slot = slotsEvidence.slots[key];
    assert.ok(slot, `no slot at ${key}`);
    return slot.asset;
  };
  const site = (address) => {
    const found = evidence.callSites.find((entry) => entry.site === address);
    assert.ok(found, `no call site ${address}`);
    return found;
  };
  assert.equal(evidence.callSites.length, 3, 'exactly three calls in the image');

  // Section 03, 0x00402551: one fixed slot on cue 1.
  const s03 = site('0x00402551');
  assert.equal(s03.guardExpression, 'cue == 1');
  assert.equal(SECTION03_OVERLAY_ASSET, slotAsset(Number(s03.selection[0].frameOffset)));
  assert.equal(SECTION03_OVERLAY_ASSET, s03.selection[0].asset);
  assert.equal(section03OverlayDraws(1), true);
  for (const cue of s03.cueValuesInRange) {
    assert.equal(section03OverlayDraws(cue), cue === 1, `section 03 cue ${cue}`);
  }

  // Section 04, 0x00402982: the table is base 0x170 + index * 4, all eight.
  const s04 = site('0x00402982');
  assert.equal(s04.tableRead.normalisedBase, '0x00000170');
  assert.equal(SECTION04_OVERLAY_ASSETS.length, 8);
  for (const [index, asset] of SECTION04_OVERLAY_ASSETS.entries()) {
    assert.equal(asset, slotAsset(0x170 + index * 4), `section 04 slot ${index}`);
  }
  for (const entry of s04.selection) {
    const cue = Number(/cue == (\d+)/.exec(entry.when)[1]);
    assert.equal(section04OverlaySlotIndex(cue), entry.index, `section 04 cue ${cue}`);
    assert.equal(SECTION04_OVERLAY_ASSETS[entry.index], entry.asset);
  }
  // The gate mask and the index mask DIFFER: 0xf gates, 0x7 indexes. Cue 16 is
  // in the sync table, passes no low nibble and draws NOTHING, while cue 17
  // draws slot 1 — the same picture as cue 1. A port that used one mask for
  // both would draw jp01 on cue 16 and agree with this table everywhere else.
  assert.equal(section04OverlaySlotIndex(0), -1);
  assert.equal(section04OverlaySlotIndex(16), -1);
  assert.equal(section04OverlaySlotIndex(17), section04OverlaySlotIndex(1));
  assert.equal(section04OverlaySlotIndex(32), -1);
  const reachable = new Set(s04.cueValuesInRange
    .map((cue) => section04OverlaySlotIndex(cue))
    .filter((index) => index >= 0)
    .map((index) => SECTION04_OVERLAY_ASSETS[index]));
  // Slots 0 and 7 need cue 8 or cue 7/15, and neither occurs in orders 19-23.
  assert.deepEqual([...reachable].sort(), [
    'smalpics/jp02.gfx', 'smalpics/jp03.gfx', 'smalpics/jp05.gfx',
    'smalpics/jp08.gfx', 'smalpics/jp10.gfx', 'smalpics/jp11.gfx',
  ]);

  // Section 09, 0x00403ec9: a four-row window on the ABSOLUTE effect row.
  const s09 = site('0x00403ec9');
  assert.equal(s09.guardExpression, '2757 <= effectRow <= 2760');
  for (const [index, asset] of SECTION09_OVERLAY_ASSETS.entries()) {
    assert.equal(asset, slotAsset(0x160 + index * 4), `section 09 slot ${index}`);
  }
  for (const entry of s09.selection) {
    const [, effectRow, row] = /effectRow (\d+) \(order \d+, row (\d+)\)/.exec(entry.when);
    assert.equal(section09OverlaySlotIndex(Number(effectRow), Number(row)), entry.index);
    assert.equal(SECTION09_OVERLAY_ASSETS[entry.index], entry.asset);
  }
  assert.equal(section09OverlaySlotIndex(2756, 4), -1);
  assert.equal(section09OverlaySlotIndex(2761, 9), -1);
  // The window is on E = order * 64 + row, which is ABSOLUTE. A section-local
  // clock would open it in the wrong place entirely.
  assert.equal(evidence.clock.globals['0x0041f1d0'], 'effectRow = order * 64 + row');
});

// The whole-picture decode, against the extractor's independent walk of the same
// file. The assets live under work/unpacked/, which is gitignored, so this skips
// on a fresh clone rather than failing — but when the data is there it is the
// only test that runs the composite over a real run stream.
const dataRoot = fileURLToPath(new URL('../unpacked/data/', import.meta.url));
const sparse8Assets = evidence.assets.filter((asset) => asset.branchTaken === 'sparse8');
const assetsPresent = sparse8Assets.length > 0
  && sparse8Assets.every((asset) => existsSync(dataRoot + asset.file));

// EVIDENCE-TEST: zilog.overlay [PROVEN]
test('Zilog overlay decodes every committed sparse8 picture to exactly 64,000 pixels', {
  skip: assetsPresent ? false : 'work/unpacked/data/smalpics is absent (gitignored)',
}, () => {
  assert.equal(sparse8Assets.length, 17);
  for (const asset of sparse8Assets) {
    const bytes = new Uint8Array(readFileSync(dataRoot + asset.file));
    // The 8-bit records reach FUN_004106f2 with the file payload untouched:
    // the loader only rewrites +0x0c and the flag bits, and both already agree.
    assert.equal(bytes[0x0c], asset.header.bitsPerPixel, `${asset.file} +0x0c`);
    assert.equal(bytes[0x0d], asset.runtimeFlags, `${asset.file} +0x0d`);
    assert.equal(overlayBodyOf(bytes), 'sparse8', asset.file);

    const destination = frame([7, 8, 9, 0xa1]);
    const walk = drawNativeOverlay(destination, bytes);
    assert.equal(walk.pixelsComposited, asset.decode.literalPixels, `${asset.file} literals`);
    assert.equal(walk.pixelsSkipped, asset.decode.skippedPixels, `${asset.file} skips`);
    assert.equal(walk.runs, asset.decode.runs, `${asset.file} runs`);
    assert.equal(
      walk.pixelsComposited + walk.pixelsSkipped, asset.decode.pixelsCovered,
      `${asset.file} covers the whole framebuffer`,
    );
    assert.equal(walk.pixelsComposited + walk.pixelsSkipped, 64000, asset.file);
    assert.equal(walk.destinationBytesAdvanced, FRAME_BYTES, asset.file);
    // Zero trailing bytes: the terminator is the record's last dword.
    assert.equal(bytes.length - (walk.sourceBytesConsumed + 4), asset.decode.trailingBytes);
    assert.equal(bytes.length, walk.sourceBytesConsumed + 4, `${asset.file} tail`);

    // Two invariants the decode statistics cannot state. The composite is
    // ADDITIVE, so no channel of any pixel may come out lower than it went in;
    // and this is an 8-bit body, so lane +3 is untouched across all 64,000
    // pixels — not "255 everywhere", which is what an alpha-writing port gives.
    let brightened = 0;
    for (let at = 0; at < destination.length; at += 4) {
      assert.ok(destination[at] >= 7 && destination[at + 1] >= 8 && destination[at + 2] >= 9,
        `${asset.file} darkened a pixel at ${at}`);
      assert.equal(destination[at + 3], 0xa1, `${asset.file} touched lane +3 at ${at}`);
      if (destination[at] > 7) brightened += 1;
    }
    assert.equal(brightened > 0, true, `${asset.file} must mark the frame`);
  }
});
