// Read a frames.idx BY COLUMN NAME, never by position.
//
// PURPOSE   shared reader for the oracle's frame index.
// MODE      (library)
// OBSERVABLE the `# frame ...` header line, used to build a name -> column map.
// UNITS      whatever each column declares. `realMs` is WALL TIME; `fmodMs` is
//            MiniFMOD's own counter and runs 5.3% slow. They are not
//            interchangeable and reading one as the other has already produced
//            three retracted findings (work/FIXLOOP_LOG.md #5, #7, #8).
//
// WHY THIS EXISTS. The index gained a `realMs` column partway through, so old
// golden sets have one fewer field. A positional reader silently shifts EVERY
// column by one against them: `order` reads as `row`, `row` reads as
// `effectRow`, and the numbers stay plausible — rows of 649 and 713 looked like
// data until someone noticed a tracker row cannot exceed 63. Parsing the header
// makes a missing column a null instead of a lie.
import { readFileSync } from 'node:fs';

export function readFramesIndex(path) {
  const lines = readFileSync(path, 'utf8').split('\n');
  const header = lines.find((l) => l.startsWith('# frame'));
  if (!header) throw new Error(`${path}: no '# frame ...' header — cannot read by name`);
  const names = header.replace(/^#\s*/, '').trim().split(/\s+/);
  const rows = [];
  for (const line of lines) {
    if (!line.trim() || line.startsWith('#')) continue;
    const parts = line.trim().split(/\s+/).map(Number);
    const row = {};
    names.forEach((n, i) => { row[n] = i < parts.length ? parts[i] : null; });
    // Old sets predate `realMs`; say so rather than inventing one.
    if (row.realMs === undefined) row.realMs = null;
    if (row.fmodMs === undefined) row.fmodMs = row.ms ?? null;
    rows.push(row);
  }
  return { columns: names, rows };
}
