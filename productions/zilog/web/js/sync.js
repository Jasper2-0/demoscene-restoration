const ORDER_CAPACITY = 64;
const ROW_STRIDE = 100;
const TABLE_BYTES = ORDER_CAPACITY * ROW_STRIDE;

// The eleven consecutive loops recovered from FUN_00401170. Names remain neutral
// until each renderer has been ported; the order boundaries are executable
// evidence and are useful immediately for inspection and audio alignment.
export const ZILOG_SECTIONS = Object.freeze([
  [0, 5], [5, 14], [14, 19], [19, 23], [23, 27],
  [27, 31], [31, 35], [35, 41], [41, 49], [49, 51], [51, 60],
].map(([startOrder, endOrder], index) => Object.freeze({
  id: `section-${String(index + 1).padStart(2, '0')}`,
  startOrder,
  endOrder,
})));

function asBytes(value, name) {
  const bytes = value instanceof Uint8Array
    ? value
    : ArrayBuffer.isView(value)
      ? new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
      : new Uint8Array(value);
  if (bytes.length !== TABLE_BYTES) {
    throw new Error(`${name}: expected ${TABLE_BYTES} bytes, got ${bytes.length}`);
  }
  return bytes;
}

export function createZilogSync(synchrosSource, nbvblsSource) {
  const synchros = asBytes(synchrosSource, 'synchros');
  const nbvbls = asBytes(nbvblsSource, 'nbvbls');

  const lookup = (order, row) => {
    if (!Number.isInteger(order) || order < 0 || order >= ORDER_CAPACITY
        || !Number.isInteger(row) || row < 0 || row >= ROW_STRIDE) {
      throw new RangeError(`sync position outside ${ORDER_CAPACITY}x${ROW_STRIDE}: ${order}:${row}`);
    }
    const tableOffset = order * ROW_STRIDE + row;
    return Object.freeze({
      order,
      row,
      // This deliberately overlaps orders after a pattern's 64th row. It is
      // the executable's arithmetic, including the 96-row pattern at order 18.
      effectRow: order * 64 + row,
      tableOffset,
      cue: synchros[tableOffset],
      frameStep: nbvbls[tableOffset],
    });
  };

  const sectionAt = (order) => ZILOG_SECTIONS.find(
    (section) => order >= section.startOrder && order < section.endOrder,
  ) ?? null;

  return Object.freeze({
    orderCapacity: ORDER_CAPACITY,
    rowStride: ROW_STRIDE,
    lookup,
    sectionAt,
  });
}
