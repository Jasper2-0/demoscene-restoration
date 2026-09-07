# Mode-6 proof obligation

Behavior:
`FUN_0040b44b` mode 6 — body `0x0040b532–0x0040b66f`, exit `0x0040bd01` — refills
the mesh's per-face winding words, walks every edge in stored order, keeps the
silhouette edges, and turns each surviving edge into one five-argument 16.16 line
call with a per-endpoint intensity gradient. Called from sections 04
(`0x00402956`), 09 (`0x00403c04`), 10 (`0x004040cf`) and 11 (`0x00404850`).

This obligation covers the body: what it iterates, what it rejects, and the exact
argument tuple it produces. It does **not** cover the rasterisation performed by
either callee, and it does not cover the arrays the body reads.

Required facts:

- [x] **producing function/site identified.** The mode word is read at
  `0x0040b457` from `renderer+0x1c`; the value 6 is tested at `0x0040b529`
  (`CMP EAX,0x6`) and selects `0x0040b532`. All 110 instructions of the body are
  examined by `extract-mode6-evidence.mjs` — an instruction reached by neither
  the abstract interpreter, the rejection-chain walk nor an `assertSite` is a
  failure, and the run reports `110/110 body instructions examined`.
- [x] **actual input layout extracted.** `mesh = *renderer`. Fields used:
  `+0x38` adjacency (two adjacent **face** indices per edge, stride 8), `+0x3c`
  edgeCount, `+0x40` edges (two **vertex** indices per edge, stride 8), `+0x44`
  projected XY (float32 pair, stride 8), `+0x48` per-point record (stride 8, only
  the float32 at `+0` is read), `+0x4c` per-face int32 winding. These roles are
  not asserted from a comment: the extractor tracks every address as a linear
  form over the six field pointers and the loop counter, so `[p + EBX]` with
  `p = adjacency - edges` (`0x0040b572`) and `EBX = edges + 4` (`0x0040b575`) is
  *folded* to `adjacency + 4 + 8i` rather than read. Independent corroboration:
  `FUN_0040b23b` writes `mesh+0x4c[face]` for `mesh+0x18` faces from the
  `mesh+0x1c` triples; `FUN_0040c572` indexes `+0x44` and `+0x48` with the same
  `vertexIndex*8`; `FUN_0040c615` allocates `+0x48` as `pointCount*8`;
  `FUN_0040d327` fills `+0x38` with two face indices per edge.
- [x] **constants/tables extracted mechanically.** The only constant in the body
  is the double at `0x0041d258`; it is read from the PE **and** cross-checked
  against the pinned constant table in `pipeline-evidence.json`, which already
  lists `0x0040b566` and `0x0040b654` among its sites. Value `65536.0`. The
  submode literal `5` is asserted at its site, not transcribed.
- [x] **arithmetic and operand order established.** The five cdecl arguments,
  derived by abstract interpretation of each branch separately, are
  `(ftol(f32(projected[edge[2i]].x) * 65536), ftol(f32(projected[edge[2i]].y) *
  65536), ftol(f32(projected[edge[2i+1]].x) * 65536), ftol(f32(projected[edge[2i+1]].y)
  * 65536), ((ftol(f32(shade[edge[2i+1]])) << 8) | ftol(f32(shade[edge[2i]]))))`.
  Evaluation order is endpoint 2 before endpoint 1 and y before x within each
  endpoint; the two shade values are truncated **first**, before any coordinate.
  The multiplier is held in `ST(1)` and applied as `FMUL ST(0),ST(1)`
  (`0x0040b5e6` and its three repeats) — the same 65536.0, cached rather than
  re-loaded. The extractor derives both branches independently and records that
  the argument lists are identical.
- [x] **rounding, truncation and overflow established** for finite float32
  coordinates whose products by 65536.0 fit signed int32. Every value crosses to
  integer through the imported MSVCRT `_ftol` thunk at `0x00407036`, i.e.
  truncation toward zero. **No intermediate is stored back to float32**: the
  coordinate loads are already f32 in memory, the multiply and the truncation
  both happen in the x87 register — at the MEASURED control word `0x027F`,
  PC = 53-bit double (`zilog.fpu.cw`), so binary64 and not the extended
  significand this line used to claim — and no `FSTP dword` appears in the
  body. The intensities go through `_ftol` with **no** multiply. NaN,
  infinity and int32 `_ftol` overflow are deliberately outside this claim.
- [x] **state and boundary behavior established.** `edgeCount <= 0`
  (`0x0040b55b/0x0040b560`) draws nothing. Otherwise both cursors advance 8 bytes
  per iteration (`0x0040b65d`, `0x0040b661`) and the loop runs exactly
  `edgeCount` times in stored order (`0x0040b664/0x0040b667`). x87 discipline: the
  multiplier is pushed once before the loop (`0x0040b566`), popped immediately
  before each line call (`0x0040b60e` / `0x0040b64d`), reloaded after it
  (`0x0040b654`), left untouched on the reject path, and popped on exit
  (`0x0040b66d`) — the stack depth is 1 at every loop head. The rejection is
  derived by walking the `TEST`/`Jcc` chain at `0x0040b591–0x0040b5a3` with
  concrete sign classes: **skip iff both windings are strictly positive or both
  strictly negative**, draw otherwise (a zero winding always draws). The same
  walk applied to mode 5's chain at `0x0040b4ab` yields the identical 3x3 table,
  which ties this body to the already-adopted section-01 silhouette. There is no
  depth test and no near-plane guard in the body; clipping belongs to the callee.

Evidence record(s):
`zilog.mode6`, depending on `zilog.line-primitive`, `zilog.section01.pipeline`
and `zilog.section03.mesh`.

STOP reason, if any:
None for the body. Two facts are open, and both are **outside** this obligation —
they gate *adoption into a section*, not the contract above. They are recorded as
`unresolved` entries in `mode6-evidence.json` with their next probes.

Facts required before mode 6 can be adopted into a section
(not required by this obligation, and not closed by it):

- [ ] **the rasterisation of `FUN_00414257`.** `0x0040b5cf` compares
  `renderer+0x20` against 5. Not-equal calls `FUN_00413d11`, which is `PROVEN`
  as `zilog.line-primitive`. Equal calls `FUN_00414257`
  (`0x00414257–0x0041479a`, 1348 bytes; `0x0040b64f` is its only call site),
  which has **no evidence record**. Its five-argument signature, its `AL`/`AH`
  pair decode into `0x0041e9f4` / `0x0041ea08` and its clip-rect globals match
  `FUN_00413d11`, but it does not tail-jump into `FUN_00413fdb` — it carries its
  own rasteriser, and that rasteriser is unrecovered.
- [ ] **the submode value at two of the four call sites.** Derived by a linear
  ESP walk over a window the extractor asserts to be branch-free: section 04
  sets `renderer+0x20 = 5` at `0x0040294e`, section 11 sets it to `0` at
  `0x00404834`. Sections 09 and 10 write only the mode word inside their
  branch-free windows (`0x00403ba8–0x00403c04`, `0x00404099–0x004040cf`); every
  wider window contains conditional jumps, so a linear ESP model is unsound there
  and the extractor refuses to answer.

What those two open facts mean in practice:

1. **Section 04's mode-6 dispatch cannot be rasterised.** It sets submode 5, so
   it draws through the unrecovered `FUN_00414257`. Drawing it with
   `FUN_00413d11` instead would be a guess wearing a proven record's marker.
2. **Sections 09 and 10 cannot be routed yet.** Their submode is unknown, so
   which primitive they use is unknown. Only section 11 is proven to take the
   recovered branch.
3. The body itself is closed on both branches, so producing the argument tuples
   is authorized everywhere; only the rasterisation is gated.

Next probes, in the order they unblock work:

1. A `ZILOG_DUMP_MODE6` hook in `productions/zilog/work/oracle/winmmstub`, keyed
   on the return VA `0x0040b5d3`, recording `[EBP-0x1c]` per dispatch. That
   settles sections 09 and 10 and independently re-measures 04 and 11.
2. An extractor over `FUN_00414257` modelled on
   `extract-line-primitive-evidence.mjs`, paired with an apitrace or framebuffer
   capture of section 04 through `tools/winebox`.
3. Extractors for the three input arrays this claim treats as given:
   `FUN_0040d327` (adjacency — in particular what a boundary edge with one
   adjacent face leaves in the second slot), `FUN_0040c615` (the per-point shade
   record), and the projector that fills `mesh+0x44`.
