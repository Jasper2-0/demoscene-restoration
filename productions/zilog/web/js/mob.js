const HEADER_BYTES = 8;
const CHUNK_HEADER_BYTES = 8;
const CHUNK_WIDTHS = Object.freeze({ PNTS: 3, FACE: 3, EDGE: 2 });

function asBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return new Uint8Array(value);
}

function ascii(bytes, offset, length) {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

function deriveEdgeFaces(faces, edges) {
  const byPair = new Map();
  for (let face = 0; face < faces.length / 3; face += 1) {
    const a = faces[face * 3];
    const b = faces[face * 3 + 1];
    const c = faces[face * 3 + 2];
    for (const [left, right] of [[a, b], [b, c], [c, a]]) {
      const key = left < right ? `${left}:${right}` : `${right}:${left}`;
      const adjacent = byPair.get(key) ?? [];
      if (adjacent.length < 2) adjacent.push(face);
      byPair.set(key, adjacent);
    }
  }

  // The Win32 adjacency buffer is zero-initialized. A boundary edge therefore
  // keeps face 0 in its unused slot; preserving that quirk matters to the
  // silhouette test in the original renderer.
  const result = new Uint32Array(edges.length);
  for (let edge = 0; edge < edges.length / 2; edge += 1) {
    const left = edges[edge * 2];
    const right = edges[edge * 2 + 1];
    const key = left < right ? `${left}:${right}` : `${right}:${left}`;
    const adjacent = byPair.get(key) ?? [];
    result[edge * 2] = adjacent[0] ?? 0;
    result[edge * 2 + 1] = adjacent[1] ?? 0;
  }
  return result;
}

export function parseMob(source) {
  const bytes = asBytes(source);
  if (bytes.length < HEADER_BYTES || ascii(bytes, 0, 4) !== 'MOB:') {
    throw new Error('MOB: missing MOB: header');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const declaredBytes = view.getUint32(4, true);
  if (declaredBytes !== bytes.length - HEADER_BYTES) {
    throw new Error(`MOB: header declares ${declaredBytes} bytes, record has ${bytes.length - HEADER_BYTES}`);
  }

  const chunks = new Map();
  let offset = HEADER_BYTES;
  while (offset < bytes.length) {
    if (offset + CHUNK_HEADER_BYTES > bytes.length) throw new Error('MOB: truncated chunk header');
    const id = ascii(bytes, offset, 4);
    const width = CHUNK_WIDTHS[id];
    const count = view.getUint32(offset + 4, true);
    if (!width) throw new Error(`MOB: unknown chunk ${JSON.stringify(id)}`);
    if (chunks.has(id)) throw new Error(`MOB: duplicate ${id} chunk`);
    const values = count * width;
    const byteLength = values * 4;
    const dataOffset = offset + CHUNK_HEADER_BYTES;
    if (dataOffset + byteLength > bytes.length) throw new Error(`MOB: truncated ${id} chunk`);

    const data = id === 'PNTS' ? new Float32Array(values) : new Uint32Array(values);
    for (let index = 0; index < values; index += 1) {
      data[index] = id === 'PNTS'
        ? view.getFloat32(dataOffset + index * 4, true)
        : view.getUint32(dataOffset + index * 4, true);
    }
    chunks.set(id, Object.freeze({ id, count, width, data }));
    offset = dataOffset + byteLength;
  }

  const points = chunks.get('PNTS');
  const faces = chunks.get('FACE');
  if (!points || !faces) throw new Error('MOB: PNTS and FACE chunks are required');
  for (const index of faces.data) {
    if (index >= points.count) throw new Error(`MOB: face vertex ${index} exceeds ${points.count} points`);
  }
  const edges = chunks.get('EDGE') ?? null;
  if (edges) {
    for (const index of edges.data) {
      if (index >= points.count) throw new Error(`MOB: edge vertex ${index} exceeds ${points.count} points`);
    }
  }
  const edgeData = edges?.data ?? new Uint32Array(0);

  const minimum = [Infinity, Infinity, Infinity];
  const maximum = [-Infinity, -Infinity, -Infinity];
  for (let point = 0; point < points.count; point += 1) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = points.data[point * 3 + axis];
      if (!Number.isFinite(value)) throw new Error('MOB: non-finite point coordinate');
      minimum[axis] = Math.min(minimum[axis], value);
      maximum[axis] = Math.max(maximum[axis], value);
    }
  }

  return Object.freeze({
    declaredBytes,
    points: points.data,
    faces: faces.data,
    edges: edgeData,
    edgeFaces: deriveEdgeFaces(faces.data, edgeData),
    pointCount: points.count,
    faceCount: faces.count,
    edgeCount: edges?.count ?? 0,
    bounds: Object.freeze({ minimum: Object.freeze(minimum), maximum: Object.freeze(maximum) }),
  });
}
