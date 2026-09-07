# Mesh render mode 4 proof obligation

Behavior:
`FUN_0040b44b` mode 4 (body `0x0040b7e9`–`0x0040b8da`, exit `0x0040bd01`) is the
FILLED-TRIANGLE path of the mesh dispatcher. It computes a signed area per face
(`FUN_0040b23b`), rejects and depth-sorts (`FUN_0040b364`), then for every
surviving face builds three 20-byte vertex records — projected screen xy from
`mesh+0x44` and texture uv from `mesh+0x48` — and passes their address, with the
raster argument at `state+0x14`, to one of three rasterizers selected by the
submode at `state+0x20`.

This obligation covers the DISPATCHER BODY and its element selection. It does
not cover the three rasterizers, only which one is called with which arguments.

At the image's only mode-4 call site — section 11, `0x00404760` — the callee is
`FUN_0040dfa4` with third argument `0x140`, i.e. the submode is 4. That is
**measured**, not read off the decompiler: Ghidra reads section 11 as leaving 0
in the submode slot, which would select `FUN_0040d5dc`. It is wrong, and a port
built on it would have been wired to the wrong rasterizer with nothing in the
gate suite able to see it.

Required facts:

- [x] producing function/site identified: dispatch test `0x0040b7e0`
  (`CMP EAX,0x4`), body `0x0040b7e9`–`0x0040b8da`, shared epilogue `0x0040bd01`.
  Callees `FUN_0040b23b` (`0x0040b7eb`), `FUN_0040b364` (`0x0040b7f2`),
  `FUN_0040d86f` (`0x0040b89d`), `FUN_0040dfa4` (`0x0040b8b6`),
  `FUN_0040d5dc` (`0x0040b8c7`). The image has exactly one mode-4 call site,
  section 11 at `0x00404760` (`render-modes.json`); `0x00403e2d` in section 09
  is mode **9**, not mode 4.
- [x] actual inputs extracted: the input layout is derived by abstract
  interpretation of the body in `extract-mode4-evidence.mjs`, and the actual
  input VALUES at the one live call site come from the deterministic runtime
  probe `dump-mode4.sh` — 245 vertices of projected xy and planar uv, 210 face
  triples, the `mesh+0x4c` areas before `FUN_0040b364`, and the 99-entry
  `mesh+0x28`/`mesh+0x24` visible list and depth keys after it, pinned in
  `runtime/mode4/run.json` by executable, data, stub-source and stub-DLL hash
  and by wine image id. The extractor re-measures its own derivation against
  that dump on every run: the rejection set face by face, the ascending key
  order, the callee, the third argument, and all 1,188 argument dwords of all 99
  raster calls — 0 mismatches, against 756 for the natural winding.
- [x] constants/tables extracted mechanically: the depth-key scale is read out
  of the PE `.rdata` at `0x0041d590` (`-100.0`, double) by the extractor, and
  `FUN_0040dfa4`'s third argument `0x140` is asserted at its `PUSH` site. No
  table is involved; nothing is transcribed.
- [x] arithmetic and operand order established:
  * area `= trunc32((c.y - b.y) * (a.x - b.x) - (c.x - b.x) * (a.y - b.y))`
    with `a,b,c = face[0],face[1],face[2]`, asserted instruction by instruction
    including the `FSUBP` at `0x0040b299`, which is `ST1 - ST0` — the first
    product minus the second, not the other way round;
  * key `= trunc32((z[face[0]] + z[face[2]] + z[face[1]]) * -100.0)`, summed in
    that order from `mesh+0x08` stride 12 offset `+8`;
  * **the record winding is swapped**: `face[0]` goes to record 0, `face[1]` to
    record **2** and `face[2]` to record **1**. Derived, not transcribed — the
    three assignments are interleaved in the instruction stream, so reading the
    body top-to-bottom yields the wrong orientation;
  * cdecl argument orders: `(records, state+0x14)` for `FUN_0040d86f` and
    `FUN_0040d5dc`, `(records, state+0x14, 0x140)` for `FUN_0040dfa4`.
- [x] rounding, truncation and overflow established for the body: the twelve
  record dwords are raw 32-bit copies — the dispatcher performs **no** float
  conversion at all, so there is no f32/register boundary inside it. Both values
  it does produce indirectly (the area and the depth key) are computed entirely
  on the x87 stack from f32 inputs and truncated toward zero exactly once, by
  the imported `_ftol` at `0x00407036`. That stack is **not** extended, which
  this obligation used to claim: the process runs at control word `0x027F`,
  PC = 53-bit double, MEASURED by `zilog.fpu.cw`, so both chains are binary64
  and a JS double reproduces them exactly rather than approximately. NaN, infinity and signed-32-bit
  `_ftol` overflow are deliberately OUTSIDE this claim.
- [x] state and boundary behavior established: `visibleCount <= 0`
  (`mesh+0x2c`, tested at `0x0040b819`) draws nothing; the loop runs exactly
  `visibleCount` times over `mesh+0x28` advancing 4 bytes; the submode is read
  ONCE into `EBP-0x14` at `0x0040b806` and therefore cannot change between
  elements; `FUN_0040b364` allocates `mesh+0x24` and `mesh+0x28` at
  `faceCount * 4` bytes on first use and calls the sort with `(0, count-1)`,
  which returns immediately when the count is zero; record `+0x10` is an OUTPUT
  the callee writes (`0x0040d5f5`/`0x0040d5fe`/`0x0040d606`) and the dispatcher
  never touches it.

Evidence record(s):
`zilog.mode4`, produced by `extract-mode4-evidence.mjs` (`mode4-evidence.json`)
and `dump-mode4.sh` (`runtime/mode4/`). Depends on `zilog.section03.mode7` for
the `mesh+0x44` stride-8 f32 layout and the `_ftol` truncation at `0x00407036`,
and on `zilog.fpu.cw` for the 53-bit precision control the area and depth-key
chains run under. It does **not** depend on `zilog.mode23`, and this file used
to say the reverse: `FUN_0040b23b` / `FUN_0040b364` and the `[0,2,1]` winding
are recovered HERE, and `zilog.mode23` lists `zilog.mode4` in its own
`dependsOn` for them. That the mode-2/3 extractor derives the same facts from
the same bytes without sharing code is a cross-check between two records, not a
dependency of this one. It does NOT depend on
`zilog.line-primitive`: mode 4 draws no lines and its rasterizer clips against a
different rectangle (`0x0041ffe0`/`0x0041e7d8`/`0x0041ffe4`/`0x0041e7dc` through
`FUN_0040d591`) than `FUN_00413d11` does.

STOP reason, if any:

**Three facts are open, and none of them is a mode-4 body fact.** The
implementer may write `drawMeshMode4` — the culling, the sort, the record
construction and the callee selection — and may not write any of the following:

1. **The rasterizers.** `FUN_0040d86f`, `FUN_0040dfa4` and `FUN_0040d5dc` are
   200+ instruction x87 routines and nothing here proves what they draw. Only
   their call arguments are proven. Each needs its own obligation; start with
   `FUN_0040d5dc`, fast path `0x0040d693`, clipped path `0x0040d75d`.
2. **`state+0x14`.** Proven to be the second argument of all three rasterizers
   and proven, from the runtime probe, to be the same pointer for every element
   of the frame. Its contents are not proven. The dumped planar uv spans
   `[0,320] x [0,200]` and the third argument is `320`, which is consistent with
   a 320-wide image, but consistency is not proof — and note that Ghidra's
   reading of the same section (`FUN_0040c615(mesh,0x100,0x100)`, a 256x256
   space) does not match the measured uv range either. Nothing may be written
   about what this pointer addresses until it is dumped.
3. **`mesh+0x48` must exist.** `FUN_0040d3ec` zeroes it at `0x0040d448` and
   never allocates it, so a mesh straight off a `.mob` load has a NULL uv array
   and mode 4 would read the null page. Only `FUN_0040c615` and the
   generated-mesh constructors allocate it. Which meshes have been through that
   pass is a caller fact, unproven here.
4. **Where the submode becomes 4.** The callee is measured, so the port may pin
   the submode; but no store of 4 into that slot has been located, and Ghidra's
   map of the root frame says the last preceding write is 0. Do not port a
   submode *computation* from the decompiler — pin the measured value, or run
   the ESP-tracking pass over `FUN_00401170` first.

Additionally: the sort at `FUN_0040b2bc` is an **unstable** Hoare-partition
quicksort with the pivot taken as the value at `(lo+hi)>>1`. A port that
substitutes any other sort produces a different element order whenever two faces
share a depth key, and therefore different overdraw. The implementer must
transcribe the partition, not call a library sort.
