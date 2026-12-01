# Zilog deterministic formula ledger

Only formulas whose operand order and constants have been read from
`disasm.asm` belong here. “Looks right”, decompiler pseudocode, and the current
Canvas output are not admissible evidence.

Notation:

- `S`: MiniFMOD time in seconds;
- `G = S * 18.551218804410908`: continuous module time in row units;
- `T = G - sectionBase`: section-local continuous time;
- `E = order * 64 + row`: integer effect row;
- `N = nbvbls[order * 100 + row]`;
- `clampMap(x,a,b,c,d)`: `c` below `a`, `d` above `b`, otherwise linear;
- `x87(expr)`: evaluate in the live x87 register stack; no implicit binary32
  rounding is inserted;
- `f32(expr)`: the explicit `FST`/`FSTP float` rounding boundary named in the
  evidence;
- `trunc64(expr)`: the imported MSVCRT `_ftol` contract: signed 64-bit
  truncation toward zero, returned in `EDX:EAX`, consuming `ST0`. The thunk is
  byte-pinned at `0x407036 -> [0x41d034]` in `pipeline-evidence.json`.
- `trunc32(expr) = low32(trunc64(expr))`;
- `i32(expr)`: wrap to signed 32-bit after the native integer operation.
- `idiv0(a,b)`: signed x86 `IDIV`, whose quotient truncates toward zero.

## Global formulas

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| G-01 | `seconds = MiniFMODMilliseconds * 0.001` | `FUN_004010a0`, `0x41d0f8 = 0.001` | byte-confirmed |
| G-02 | `G = seconds * 18.551218804410908` | `FUN_004010a0`, `0x41e000` | byte-confirmed |
| G-03 | `E = order * 64 + row` | `FUN_004010a0` | byte-confirmed |
| G-04 | `syncIndex = order * 100 + row` | `FUN_004010a0` | byte-confirmed |
| G-05 | `T = x87(G) - sectionBase`, stored as a **double** to `0x41f190`. `FSUB double ptr [0x0041f1f8]` at `0x40112e` — the memory operand is the SUBTRAHEND, not FSUBR. `G` is the 53-bit double the non-popping `FST` at `0x40110f` left in ST(0) — PC = 53-bit at CW `0x027f` (`zilog.fpu.cw`), so nothing on this chain is extended and the `FST` to a `double` is lossless (`FMUL ST1` at `0x401124`); nothing here is rounded to f32. **`sectionBase` is NOT reset before every loop** — see G-08. | `FUN_004010a0`, `0x4010e7–0x40114b`; `clock-T-evidence.json` `clocks.T` | byte-confirmed |
| G-06 | `clampMap(t,t0,t1,v0,v1) = v0` for `t < t0`, `v1` for `t > t1`, else `x87((f32(t) - t0) * (v1 - v0) / (t1 - t0)) + v0`. All five parameters are loaded `float ptr`, and every one of the fifteen call sites pushes its argument through `FSTP float ptr [ESP]`, so **`f32` is the argument boundary**; the divide is `FDIVP` at `0x401082`, `ST(1)/ST(0)`; the quotient is a **53-bit double** (CW `0x027f`, PC = 53-bit — `zilog.fpu.cw`; it is NOT extended) and is rounded by the caller's own store. **The result boundary belongs to the caller**: `FUN_00401040` contains no store instruction at all, and all fifteen sites store through a `float ptr` — ten pop (`FSTP float`, so the consumer sees an f32) and five do not (`FST float`), keeping the unrounded double for an `FCOMP` or an MSVCRT `_ftol`. A `Math.fround` inside the shared helper is therefore wrong at those five. | `FUN_00401040`, `0x401040–0x401096`; `clock-T-evidence.json` `roles.gRole.rampShape`, `roles.gRole.resultBoundary` | byte-confirmed |
| G-07 | The 256×256 byte table at `0x41f1ac` is `mulInv[a,b] = floor((255-a)*(255-b)/256)` | `FUN_00404cc0`, `0x404cc4–0x404d0f` | byte-confirmed |
| G-08 | **NINE writers of `sectionBase` over ELEVEN section loops.** `FSTP double ptr [0x0041f1f8]` at `0x401902` (section 01, base exactly `0.0`), `0x401bc4` (02), `0x40214c` (03), `0x402648` (04), `0x402bc5` (05), `0x402ee9` (06), `0x403460` (07), `0x4037a2` (08), `0x404694` (11). **Sections 09 and 10 have no writer** and carry section 08's base across orders 41–51, about 46 s of show. Rebase order boundaries: 5, 14, 19, 23, 27, 31, 35, 51 — never 41 or 49. | `FUN_00401170`; `clock-T-evidence.json` `sectionBase.writers`, cross-checked against `work/re/runtime/clock-T/frames.idx` (8 rebases in 300 frames) | byte-confirmed |
| G-09 | **The capture rule.** No `CALL FUN_004010a0` lies between a writer and the loop it bases, so the value stored is the moduleSeconds of the OUTGOING section's last sample: `sectionBase_new = G(frame that first crossed)`, and that frame was rendered by the OUTGOING section with the OLD base. Therefore `T` on the incoming section's first frame is `G_new - G_prev` — one frame of `G`, **strictly greater than zero, never zero**. The VALUE is cadence-dependent (no frame limiter; `ptc_update` ends in `Sleep(0)`), so only the form is proven: two recordings measured the section-02 base 8.422 rows apart. | `clock-T-evidence.json` `sectionBase.rule`, `runtimeCheck.transitions` | byte-confirmed (form); value UNKNOWN by construction |
| G-10 | **Role split.** `T` (`0x41f190`) is read 119 times — 101 in the root across all eleven sections, 18 inside fourteen callees that read the global themselves. `G` is recomputed inline from the double at `0x41f1e8` and is read by exactly the fifteen `clampMap` sites, each `f32`-rounded at the push. `E` (`0x41f1d0`) and `syncIndex` stay ABSOLUTE integers. Callees reached from ported sections: `FUN_004161ab` (S2-G1), `FUN_00416322` (S2-G2), `FUN_0040a298` (MD-01..05), `FUN_0040a6e5` (section 06, **unrecovered**). | `clock-T-evidence.json` `roles` | byte-confirmed |

## Startup textures

| ID | Formula | Evidence | Status |
|---|---|---|---|
| P-01 | Point byte at `(x,y)`, `x,y ∈ [-128,127]`: `d = min(127, sqrt(x² + (1.17*y)²))`; `trunc32((cos(d * 0.024752475247524754) + 1) * 0.5 * 255)` | `FUN_00404b80`, `0x404b80–0x404bec`; typed constant `0x41d358` | byte-confirmed |
| P-02 | Procedural byte texture: `trunc32((cos(y*2π/256 + π)+1) * (cos(x*2π/256 + π)+1) * 56 + 16)` | `FUN_00404ee0`, `0x404ee0–0x404f3a` | byte-confirmed |

## Section 01 root formulas

| ID | Formula / state transition | Evidence | Status |
|---|---|---|---|
| S1-01 | `a = 3*sin(0.009*T + cos(0.008*T))` | `0x401913–0x401944` | byte-confirmed |
| S1-02 | `b = 3*sin(0.018*T + cos(0.007*T))` | `0x401948–0x401970` | byte-confirmed |
| S1-03 | `c = 3*sin(0.017*T + cos(0.006*T))` | `0x401974–0x4019a2` | byte-confirmed |
| S1-04 | `rise = clampMap(G, 0, 86, 240, 0)` | `0x4019c8–0x4019ee` | byte-confirmed |
| S1-05 | if `E > 288`, `slide = clampMap(G,272,303,0,110)`; otherwise retain initialized zero | `0x4019fa–0x401a2e` | byte-confirmed |
| S1-06 | `centerX = 50*sin(0.0251*T - sin(0.01*T)) + slide + 220` | `0x401a31–0x401a6b` | byte-confirmed |
| S1-07 | `centerY = 50*cos(0.0151*T - sin(0.02*T)) + rise + 100` | `0x401a6f–0x401aa1` | byte-confirmed |
| S1-08 | Projection: `q = 1 / (z/140 + 6.5)`; `screenX=q*x+centerX`; `screenY=q*y*0.83+centerY` | `FUN_0040b148` and section struct constants | byte-confirmed |
| S1-09 | visible point count `min(meshPointCount, E)` | `0x401abc–0x401ade` | byte-confirmed |
| S1-10 | vertical span `trunc32(3*sin(0.1*T + cos(0.5*T)) + 7)` | `0x401b1c–0x401b54` | byte-confirmed |
| S1-11 | cue 2: `horizontalSpan=50`; cue 3: `horizontalSpan -= 3*N`, then if `<3`, set to 3 | `0x401b62–0x401b88`, out-of-line `0x401d69–0x401da6` | byte-confirmed |
| S1-12 | For positive integer span `n`, `before=floor(n/2)`, `after=n-before`; each output RGB channel at coordinate `i` is `floor(sum(source[j], j=i-before..i+after-1, in bounds)/n)`. Out-of-bounds samples are zero because the divisor remains `n`. | `FUN_004117dc`, `FUN_00411851`, `FUN_004119d5` | byte-confirmed |
| S1-13 | Every frame: vertical `A -> B`. Cue 2/3: horizontal `B -> A`, present A. Other cues: present B. The saved horizontal span is not reset by other cue values. | callers `0x401b4b–0x401b99`, `0x401d69–0x401db2`; destination patches `0x411856–0x4118c0`, `0x4119da–0x411a58` | byte-confirmed |
| S1-14 | With `ca=cos(a)`, `sa=sin(a)`, `cb=cos(b)`, `sb=sin(b)`, `cc=cos(c)`, `sc=sin(c)`: `x'=x*cb*ca+y*cb*sa+z*sb`; `y'=x*(cc*sa+sc*sb*ca)+y*(sc*sb*sa-cc*ca)-z*sc*cb`; `z'=x*(sc*sa-cc*sb*ca)+y*(-sc*ca-cc*sb*sa)+z*cc*cb`. The body evaluates each row through an expanded multiply/subtract form and stores output as float32. | `FUN_0040ab71`; extractor transform sites and micro-oracles | byte-confirmed |
| S1-15 | Mode 5 first stores `trunc32((ax-bx)*(cy-by)-(cx-bx)*(ay-by))` for every face. It draws an EDGE exactly when its adjacent results cross or touch zero, through a clipped 16.16 white screen-blended line. | `FUN_0040b23b`, mode-5 branch of `FUN_0040b44b`, `FUN_00413920` | byte-confirmed |
| S1-16 | Mode 9 visits the first `min(meshPointCount,E)` vertices. With projected reciprocal depth `q`, it draws only when `26*q > 1`, passing 8.8 `x`, `y`, and radius `26*q`, plus `(~sourceRGB)&0xffffff`, to `FUN_00415702`. | root `0x401abc–0x401aed`; mode-9 branch `0x40b8df–0x40ba94` | byte-confirmed |
| S1-17 | Point contribution per channel is `floor(source*coverage/256)`, saturating-added. Line screen blend is `255-floor((255-foreground)*(255-background)/256)`. Coverage comes from P-01. | `FUN_00404cc0`, `FUN_00413920`, `FUN_00415702` | byte-confirmed |
| S1-18 | Cue 1 draws `"ugly, discrete jumps"` at `(10,175)` using the Cupertino atlas. A zero atlas column terminates a glyph cell; the plain glyph blitter uses the same screen lookup as S1-17. | root `0x401af6–0x401b19`; `FUN_0041038a`, `FUN_00410434`, `FUN_00410568` | byte-confirmed |

The executable facts and independent value oracles for S1-01–S1-18 are emitted
by `extract-section01-pipeline-evidence.mjs`.

## Section 02 root formulas

| ID | Formula / state transition | Evidence | Status |
|---|---|---|---|
| S2-01 | `revealThreshold = clampMap(G,303,848,-32,1492)` | `0x401c0f–0x401c40` | byte-confirmed |
| S2-02 | orders `<7`: `particleAmount = clampMap(G,303,424,0,9.66)` | `0x401c46–0x401c77` | byte-confirmed |
| S2-03 | orders `7–8`: retain `9.66`; orders `>8`: `particleAmount = clampMap(G,545,787,9.66,0)` | initialization plus `0x401c7a–0x401caf` | byte-confirmed |
| S2-04 | cue 1/2 sets text intensity 255; every frame then applies `intensity -= 3*N`; draw only if positive | `0x401f26–0x401fc3` | byte-confirmed |
| S2-05 | orders `>9`: `zControl = clampMap(G,606,848,255,-616)` | `0x401fcb–0x402004` | byte-confirmed |
| S2-06 | if `zControl > 0`, write **`trunc32(zControl * 65536)`** to the z member of every one of the 1,066 grid vertices; otherwise leave the generator's zero z values. The z is in the SAME 16.16 scale as u and v, because S2-W samples every component as `(value >>> 16) & 255`. `0x0040203d` does `FMUL double ptr [0x0041d258]`, and that constant is exactly `65536.0`, before the `_ftol` at `0x00407036` and the store at `0x00402048`. **An earlier revision of this row omitted the multiply**; a port following it writes a z whose sampled byte is 0 for any plausible `zControl`, which is the all-zero branch — full inversion on every cell where the original wants almost none. | `0x40200f–0x402052`, constant `0x41d258` | byte-confirmed |
| S2-07 | after `E > 831`, `exitThreshold = clampMap(G,787,848,270,-26)` | `0x402070–0x4020c5` | byte-confirmed |
| S2-08 | Warp cell topology: 40×25 cells, each expanded to 8×8 pixels from a 41×26×3 signed-int grid | `FUN_00412cba` | byte-confirmed |
| S2-09 | Warp z special cases: four zero z sample-bytes select `~sourceByte`; four `0xff` values select zero | classification `0x412e03–0x412e59`; branches `0x412f70` and `0x41303c` | byte-confirmed |
| S2-10 | For mask `m` and channel `p`, `FUN_00411392` emits `p` at `m=0`, `255-p` at `m=255`, otherwise `mulInv[m,255-p] + mulInv[255-m,p] = floor((255-m)*p/256) + floor(m*(255-p)/256)` | `0x411392–0x411410` | byte-confirmed |
| S2-11 | `FUN_00412cba` writes its 320×200 byte mask into B. `FUN_004110e0(A,B,threshold)` and `FUN_00411392(A,B)` mutate A in place; neither pass replaces A with B. | root callers `0x401cdb–0x401d0a`, `0x402057–0x40206f` | byte-confirmed |
| S2-12 | Reveal threshold channel output for `d = mask-threshold`: retain `p` when `d<=0`; zero when `d>=32`; otherwise `mulInv[8*d,255-p] = floor((255-8*d)*p/256)` | `FUN_004110e0`, `0x411104–0x41113c` | byte-confirmed |

### S2-W — 41×26×3 warp raster (`FUN_00412cba`)

For each cell `(cx,cy)`, `cx=0..39`, `cy=0..24`, name its signed-int32
vertices `TL`, `TR`, `BL`, and `BR`, each containing `(u,v,z)`. Define the
native eighth-step separately for each component:

```text
step24(a,b) = i32(i32(b-a) << 8) >> 11  # u and v
step32(a,b) = i32(b-a) >> 3             # z

top    = (step24(TL.u,TR.u), step24(TL.v,TR.v), step32(TL.z,TR.z))
bottom = (step24(BL.u,BR.u), step24(BL.v,BR.v), step32(BL.z,BR.z))
left   = (step24(TL.u,BL.u), step24(TL.v,BL.v), step32(TL.z,BL.z))
curve  = ((bottom.u-top.u)>>3,
          (bottom.v-top.v)>>3,
          (bottom.z-top.z)>>3)
```

The raster starts `rowStart=TL`, `rowStep=top`. For each of eight output rows,
it starts `sample=rowStart`, emits eight pixels while applying
`sample=i32(sample+rowStep)` component-wise, then applies
`rowStart=i32(rowStart+left)` and `rowStep=i32(rowStep+curve)`. Texture and z
sampling use the middle-high byte:

```text
s  = texture[((sample.v >>> 16) & 255) * 256
             + ((sample.u >>> 16) & 255)]
zw = (sample.z >>> 16) & 255
```

The four vertex `z` sample-bytes choose one branch for the whole cell:

```text
all four 0x00: out = 255-s
all four 0xff: out = 0
otherwise:     out = mulInv[zw,s]
                     = floor((255-zw)*(255-s)/256)
```

The exact fixed-point setup is `0x412cee–0x412df1`; cell classification is
`0x412e03–0x412e59`; mixed, zero, and all-`0xff` bodies begin at `0x412e5f`,
`0x412f70`, and `0x41303c`. The function body is hash-pinned in
`pipeline-evidence.json`.

### S2-P — particle driver and sprite

Let `m` be the binary32 particle amount from S2-02/S2-03. The root runs 16
rings with integer `P = 0x1400, 0x2300, ..., 0xf500` and alternating
`dir = +1,-1,...`. Each ring resets binary32 `theta=0` and executes the body,
then `theta=f32(theta+0.06)`, while the updated value is below `6.28`.

```text
ri      = trunc32(x87(130*T + P)) & 0xffff
radial  = f32(0.003 * ri)
radius  = x87(4*sin(x87(dir*T*0.14 + theta + P)) + 5)
inverse = trunc32(x87(255 - 12*m + radius*m)) & 0xff
rFixed  = trunc32(x87(radius * 256))

yFixed  = trunc32(x87(256 * x87(
            60*sin(x87(0.013*T + 0.3*P))
            + radial*sin(theta) + 100)))

xFixed  = trunc32(x87(256 * x87(
            60*sin(x87(0.02*T + 0.2*P - cos(x87(P - 0.01*T))))
            + 0.01*radial*radial*cos(theta) + 160)))
```

The root calls `FUN_00414ec2(xFixed,yFixed,rFixed,inverse,pointTable,A)`.
There is no factor of `T` on `radial*radial*cos(theta)`; the instruction stream
loads the same stored `radial` twice at `0x401ebf`/`0x401ec3`. Root evidence is
`0x401d24–0x401f20`; conversions are at `0x401dcc`, `0x401e2f`, `0x401e3b`,
`0x401e78`, and `0x401ed9`.

The sprite coordinates and radius are signed 24.8 fixed point. For positive
`rFixed`, its point-table resampling step and starting coordinates are:

```text
step = idiv0(0x01000000, i32(2*rFixed))
u0   = i32(((127 - (xFixed & 255)) + (rFixed & 255)) * step) >>> 8
v0   = i32(((127 - (yFixed & 255)) + (rFixed & 255)) * step) >>> 8
```

It traverses the clipped `2*(rFixed>>8)` square, advancing `u/v` by `step` and
sampling `pointTable[(v>>8 & 255)*256 + (u>>8 & 255)]`. `inverse==255` skips
the sprite. Otherwise each nonzero coverage byte `q` contributes the same
saturating RGB amount
`mulInv[inverse,255-q] = floor((255-inverse)*q/256)` to A. This is
`FUN_00414ec2`, `0x414ec2–0x4152e2`, whose complete body is hash-pinned.
The formula above covers the fully-contained body; the clipped path is S2-PC.

### S2-PC — clipped point sprite (`FUN_00414ec2`, `0x415078–0x4152de`)

Reached whenever the contained test fails, i.e. NOT (`xi-ri >= 0` and
`xi+ri < 319` and `yi-ri >= 0` and `yi+ri < 199`), with `xi = xFixed>>8`,
`yi = yFixed>>8`, `ri = rFixed>>8` (`0x414efe–0x414f04`; the branch is taken
before the contained path subtracts the radius).

| id | formula | evidence | status |
|---|---|---|---|
| S2-PC-01 | Reject entirely when `xi-ri >= 319`, `xi+ri < 0`, `yi-ri >= 199`, or `yi+ri <= 0` | `0x41507c`, `0x41508a`, `0x415097`, `0x4150a5` | byte-confirmed |
| S2-PC-02 | Start from `x0 = xi-ri`, `y0 = yi-ri`, `columns = rows = 2*ri`, `uBias = vBias = 0` | `0x4150b4–0x4150ea` | byte-confirmed |
| S2-PC-03 | If `x0 < 0`: `columns += x0`; `uBias = i32((-x0) * step)`; `x0 = 0` | `0x4150f4–0x415114` | byte-confirmed |
| S2-PC-04 | If `x0 + columns >= 319`: `columns = 320 - x0` | `0x415119–0x41512a` | byte-confirmed |
| S2-PC-05 | If `y0 < 0`: `rows += y0`; `vBias = i32((-y0) * step)`; `y0 = 0` | `0x415135–0x415155` | byte-confirmed |
| S2-PC-06 | If `y0 + rows >= 199`: `rows = 200 - y0` | `0x41515a–0x41516b` | byte-confirmed |
| S2-PC-07 | After clipping, `columns = max(columns, 2)` and `rows = clamp(rows, 2, 250)` | `0x415195`, `0x415258–0x41526a` | byte-confirmed |
| S2-PC-08 | `u0 = uBias + (i32(((127 - (xFixed & 255)) + (rFixed & 255)) * step) >>> 8)`, and `v0` likewise from `yFixed` | `0x4151d6–0x41523c` | byte-confirmed |
| S2-PC-09 | Destination `A + 4*(y0*320 + x0)`; row tail `(320 - columns)*4` bytes | `0x4151a4–0x4151b1`, `0x4151d0` | byte-confirmed |

The raster body is the contained one: sample
`pointTable[(v>>>8 & 255)*256 + (u>>>8 & 255)]`, skip a zero byte `q`, else add
`mulInv[inverse,255-q]` saturating per channel (`0x415295–0x4152dc`).

**Three things a clamped-rectangle port does not have**, and each is in the
executable rather than inferred:

1. **The rejection tests are asymmetric.** The left edge rejects on `< 0`
   (`JL`, `0x41508d`) but the bottom edge rejects on `<= 0` (`JLE`,
   `0x4150a8`). A sprite whose bottom edge lands exactly on `y = 0` is dropped;
   one whose right edge lands exactly on `x = 0` is drawn.
2. **Both far-edge clamps gain a pixel.** The test is `>= 319` / `>= 199` but
   the clamp is `320 - x0` / `200 - y0`, so an edge landing exactly on 319 or
   199 produces one more column or row than it had.
3. **The column floor is applied after clipping.** A sprite clipped to a single
   column still draws two (`0x415195`).

**Self-modified operand slots.** The loop does not receive its parameters in
registers; the setup writes them into its own instruction stream. Each slot has
exactly one writer:

| slot | written by | patches | carries |
|---|---|---|---|
| `0x4152c6` | `0x415175` | `ADC BL,imm8` `0x4152c4` | u integer step `(step>>>8)&255` |
| `0x4152d9` | `0x41517b` | `ADC BH,imm8` `0x4152d7` | v integer step |
| `0x4152c0` | `0x415184` | `ADD EBP,imm32` `0x4152be` | u fraction step `step<<24` |
| `0x4152d3` | `0x41518a` | `ADD ESI,imm32` `0x4152d1` | v fraction step |
| `0x415293` | `0x4151bc` | `MOV BP,imm16` `0x415291` | column count |
| `0x4152cd` | `0x4151d0` | `ADD EDI,imm32` `0x4152cb` | row tail bytes |
| `0x4152a0` | `0x414ee7` | `MOV DH,imm8` `0x41529f` | `inverse` |

**Present but inert**, recorded so a port omitting it omits something known to
be dead, and a later reader does not restore it as a missing feature:

* `ADD EDX,0x6400` at `0x4151e1` and `0x415217` is immediately followed by
  `AND EDX,0xff`. `0x6400 = 100*256`, so it cannot change the masked byte.
* `SUB EAX,0x0` (`0x4150fc`, `0x41513d`) and `MOV EAX,0x0` (`0x415106`,
  `0x415147`) sit in patch-slot shape but have **zero** writers anywhere in the
  image, so they are the constants they appear to be.
* `0x415243–0x415250` is dead: `EDX` is reloaded from the `mulInv` base at
  `0x41526f` and `BH`/`EAX` from `[0x41ea1c]` at `0x415275`–`0x41527a`.
* The `250` row cap at `0x415258` is unreachable: S2-PC-06 already bounds
  `rows` by `200 - y0`.

`extract-section02-sprite-clip-evidence.mjs` pins all of the above — 106
instruction sites and the complete hash-pinned body.

### S2-G1 — reveal grid (`FUN_004161ab`)

This function writes 1,066 triples in row-major order. Rows are
`r = -13..12`; columns are `c = -20..20`. All unmarked intermediates below
remain live x87 values. The body, asymmetric divide, float stores, and two
`_ftol` sites are pinned under `selectedVisualFunctions` in
`pipeline-evidence.json`.

```text
A      = x87(3 * sin(x87(0.012*T + sin(0.013*T))))
ca     = f32(cos(A))
sa     = f32(sin(A))
center = f32(0.09 + 0.01*sin(0.12*T))
ox     = f32(6*sin(x87(0.05*T - sin(0.02*T))))
oy     = f32(6*cos(x87(0.063*T - sin(0.026*T))))
sx     = f32(1 + 0.9*sin(0.09*T))
sy     = x87(1 + 0.9*sin(0.07*T))
K      = 524288

R      = x87(r*1.2 + oy)
rowSq  = f32(R*R*sy)
rowSin = f32(R*sa)
rowCos = x87(R*ca)
C      = x87(c + ox)
q      = x87(1.0f / x87(0.0010000000474974513f
                       * x87(C*C*sx + rowSq) + center))

u = low32(trunc64(x87(K*q*x87(C*ca - rowSin)))) & 0x00ffffff
v = low32(trunc64(x87(K*q*x87(C*sa + rowCos)))) & 0x00ffffff
z = 0
```

Evidence ranges: setup `0x4161b1–0x416274`, row state
`0x41627a–0x4162a2`, column state `0x4162a5–0x4162fb`. `FDIVR` at
`0x4162c0` proves `1.0f / denominator`, not its reciprocal ordering.

### S2-G2 — inversion grid (`FUN_00416322`)

This function has the same 41×26×3 output shape and loop bounds. It uses two
coordinate fields and deliberately mixes them in the second output. The first
column of every row also follows a different x87-stack path from the remaining
40 columns; the `D` definition below records the instructions rather than
normalizing that path.

```text
A       = x87(3 * sin(x87(0.012*T + sin(0.013*T))))
ca      = f32(cos(A))
sa      = f32(sin(A))
center  = f32(0.3 + 0.01*sin(0.12*T))

ox0     = f32(16*sin(x87(0.02*T - sin(0.02*T))))
oy0     = f32(16*cos(x87(0.033*T - sin(0.026*T))))
sx0     = f32(1 + 0.9*sin(0.09*T))
sy0     = f32(0.5 + 0.1*sin(0.07*T))

ox1     = f32(16*sin(x87(0.03*T - sin(0.04*T))))
oy1     = f32(16*cos(x87(0.023*T - sin(0.016*T))))
sx1     = f32(1 + 0.9*sin(0.04*T))
sy1     = f32(0.5 + 0.1*sin(0.05*T))
K       = 524288

RBx     = x87(r*1.2)
RB      = f32(RBx)
R0      = x87(RBx + oy0)
rowSq0  = f32(R0*R0*sy0)
rowSin0 = f32(R0*sa)
R1      = x87(RB + oy1)
rowSq1  = f32(R1*R1*sy1)
rowCos1 = f32(R0*ca)          <- R0, NOT R1: 0x416499 pops R1 first

C0x     = x87(c + ox0)
C0      = f32(C0x)
q0      = x87(1.0f / x87(0.0010000000474974513f
                         * x87(C0x*C0x*sx0 + rowSq0) + center))
D       = T, always           <- see the correction note below
u       = low32(trunc64(x87(K * x87(q0*x87(C0x*ca - rowSin0)
                                      + 0.1*D)))) & 0x00ffffff

C1      = x87(f32(c) + ox1)
q1      = x87(1.0f / x87(0.0010000000474974513f
                         * x87(C1*C1*sx1 + rowSq1) + center))
v       = low32(trunc64(x87(K*q1*x87(C0*sa + rowCos1)))) & 0x00ffffff
z       = 0
```

Evidence ranges: setup `0x416328–0x41644a`, row state
`0x41645d–0x41649e`, column state `0x4164a3–0x416548`. The first column jumps
directly to `0x4164a9`; later columns pass through `FLD [0x41f190]` at
`0x4164a3`. At `0x4164da`, `FLD ST3` therefore selects `R0` once and `T`
thereafter.

**TWO CORRECTIONS, both from comparing this generator's output against the
original's OWN grid** — dumped by hooking `operator new` for the unique `0x31f8`
allocation (`work/oracle/`). Both were recorded here wrongly, and a port built
faithfully from the earlier text inherited them:

* `rowCos1` multiplies **R0**, not R1. `0x416496` stores `rowSq1` and pops,
  `0x416499` pops R1, and `0x41649b` multiplies what remains — R0 — by `ca`.
  This is the field mix this section gestures at, in a place the old text did
  not locate. It accounted for ~1,100 of the ~1,200 differing components.
* `D` is **T for every column**, not R0 on the first. `FLD ST3` at `0x4164da`
  reaches past the two C0x copies to whatever the row/column entry left on the
  stack, and both loops push T. This was the last structural difference: exactly
  26 components per frame, one per row, all in column 0.

With both corrected the generator reproduces the original's grid to **|Δ| ≤ 2
out of 2²⁴** — x87-versus-double rounding — on every frame measured, and Section
02 above order 10 went from 14.70 % to 99.15 % identical. `FDIVR` at `0x4164ca` and `0x416515` fixes both reciprocal operand
directions. The second numerator loads rounded `C0` at `0x41651b`, while its
denominator uses `C1`; that mixed-field behavior is byte-confirmed.

## Section 03 root formulas

This section is deliberately limited to the root window
`0x004020e9–0x004025ae`. The two loaded MOB pointers are called mesh A and
mesh B here: their root-frame source slots and all later consumers are proven,
but the startup-loader trace assigning filenames to those slots is not yet.
Likewise, these rows do not establish the behavior of any geometry or raster
callee.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| S3-R01 | Before entering the loop, capture `sectionBase=G`; sample clock/sync once per frame while tracker order is at most 18. | `0x40211f–0x40214c`, `0x402152–0x40221a`, `0x40259d–0x4025a8` | byte-confirmed |
| S3-R02 | Initialize threshold state to `-32.0f`; each frame call `FUN_00401040(f32(G),848,1181,32,1298)` and round its result into the threshold float. | `0x40220a`, `0x402232–0x40225e` | byte-confirmed |
| S3-R03 | `a=f32(3*sin(0.009*T+cos(0.008*T)))`; `b=f32(3*sin(0.018*T+cos(0.007*T)))`; `c=f32(3*sin(0.017*T+cos(0.006*T)))`. | `0x402264–0x4022dd` | byte-confirmed |
| S3-R04 | `centerX=f32(50*sin(0.0151*T-sin(0.05*T))+160)`; `centerY=f32(50*cos(0.0123*T-sin(0.043*T))+100)`. The two floats are copied from mesh A to mesh B and the generated mesh before projection. | `0x402313–0x40237b`, normalized stack proof `0x402398–0x4023c1` | byte-confirmed |
| S3-R05 | Mesh A starts `(centerX,centerY,zOffset,focalLength,mode,submode)=(220,100,6,140,0,0)`; mesh B starts `(220,100,6,100,9,6)`; the generated mesh starts `(220,100,6,100,7,UNKNOWN)`. | `0x40212f–0x4021f5`; normalized frame offsets `+0x18`, `+0x94`, `+0xd4` | byte-confirmed |
| S3-R06 | The four `FUN_00413fdb` calls are axis-aligned and un-clipped at the caller: left horizontal with `0xff00`, right horizontal with `0x00ff`, top vertical with `0xff00`, bottom vertical with `0x00ff`; fixed viewport endpoints are `0`, `319<<16`, `0`, and `199<<16`. Dynamic endpoint producers remain unresolved. | `0x402453–0x402511` | byte-confirmed structure; dynamic values UNKNOWN |
| S3-R07 | Cue 1 alone calls the overlay helper. The mask helper runs only while threshold is below 260. The root always presents framebuffer A. | `0x402535–0x402598` | byte-confirmed |
| MD-01 | `FUN_0040a298` is a per-frame SPHERICAL RADIAL-WAVE DEFORMER, not a reset. It reads `pointCount@+0x00`, source`@+0x04` and destination`@+0x08` of one MESH object (not a renderer state) and writes every destination vertex. Called four times: section 03's mesh A, mesh B and generated mesh, and once in section 11. | `0x40a298–0x40a3a2`; call sites `0x4022e1`, `0x40237f`, `0x4023e2`, `0x40485d` | byte-confirmed |
| MD-02 | Per frame, from `T` at `[0x0041f190]`: `a=f32(0.01*sin(0.03*T))`, `b=f32(0.01*cos(0.04*T+sin(0.1*T)))`, `c=f32(0.0041*T)`, `d=0.0062*T`. **`a`, `b` and `c` are STORED to float32 locals; `d` is not** and stays in the x87 register — a 53-bit double, not an extended value (CW `0x027f`, `zilog.fpu.cw`) — for the whole vertex loop. | `0x40a29e–0x40a2f4`; constants `0x41d1e0`, `0x41d300`, `0x41d2d0`, `0x41d218`, `0x41d478`, `0x41d470` | byte-confirmed |
| MD-03 | Per vertex: `phi=f32(atan2(y,x))`, `yy=f32(y*y)`, `theta=f32(atan2(sqrt(x*x+yy),z))`, `r=sqrt(z*z+x*x+yy)`, then `R = r + 140.0f*sin(r*a + c + cos(r*b - d))`. `phi` and `theta` are ROUNDED before the reconstruction reads them; `x*x`, `r` and `R` never are. | `0x40a303–0x40a35d`; amplitude `0x41d46c` | byte-confirmed |
| MD-04 | Reconstruction: `x'=f32(R*cos(phi)*sin(theta))`, `y'=f32(R*sin(phi)*sin(theta))`, `z'=f32(R*cos(theta))`, stride 12, source and destination advancing independently. | `0x40a35f–0x40a396` | byte-confirmed |
| MD-05 | The `FSUB ST0,ST2` at `0x40a347` is `r*b - d`, and that operand order is **UNOBSERVABLE**: the difference is consumed by `FCOS`, cosine is even, and IEEE subtraction is exactly antisymmetric, so `d - r*b` yields the same `R`. No gate here distinguishes them and none claims to. The observable neighbour is a sign error on `d` itself (`r*b + d`), which is the sabotage mode. | `0x40a347`, `0x40a349` | byte-confirmed; difference measured as nil |
| S3-G01 | `FUN_0040cc9c(steps,rings,radius)` allocates `steps*rings` vertices of 12 bytes and the same number of 8-byte edges. The ring radius starts at `radius/rings` — an **FDIVR**, memory divided BY ST(0) — is ACCUMULATED as `r += step` on the x87 stack, and the loop continues while the new `r <= radius`. For the Section 03 call `(26,5,800.0f)` that is five rings at 160, 320, 480, 640 and exactly 800, and 130 vertices. | `0x40cc9c–0x40cde3`; call site `0x40210c`; `FDIVR` at `0x40ccd2`; `FCOMP`/`JBE` at `0x40cd41–0x40cd47` | byte-confirmed |
| S3-G02 | Vertex `i` of a ring is `x=f32(r*cos(2*i*pi/steps))`, `y=f32(r*sin(2*i*pi/steps))`, `z=0`. `FCOS` runs and x is STORED before `FSIN` sees the same duplicated angle; z is a hard `FLDZ`, so the generated mesh is planar before the deformer runs. | `0x40ccfa–0x40cd33`; `pi` at `0x41d3c8`; `1.0f` at `0x41d1c8` | byte-confirmed |
| S3-G03 | `edges[ring*steps+i] = (ring*steps+i, ring*steps+((i+1) % steps))`. The `IDIV` closes every ring and no edge joins two rings. The object stores `pointCount@+0x00`, points`@+0x04`, transformed`@+0x08`, `0@+0x0c`, `edgeCount@+0x3c`, edges`@+0x40`, projected XY`@+0x44`, and zeroes `+0x48`/`+0x50`. | `0x40cd4b–0x40cd9b`; object stores `0x40cd9d–0x40cdd9` | byte-confirmed |
| S3-G04 | The closed form above reproduces all 390 float32 values and all 260 edge indices the PRODUCTION RUNTIME stored, bit for bit. `Math.cos`/`Math.sin` are not x87 oracles; they are admissible here only because that agreement is re-MEASURED by the gate on every run against `work/re/runtime/section03-mesh/`. | `dump-section03-mesh.sh`; `extract-section03-mesh-evidence.mjs` | measured against the runtime |
| S3-PC01 | `FUN_0040bec7` and `FUN_0040c14f` are ONE loop with the depth predicate inverted: the far pass draws vertices whose TRANSFORMED z is `> 0` and the near pass those `< 0`. The root issues them either side of the mesh-A passes and the ring mesh, so the pair is a painter split, not one pass called twice. Both run only for mode 9, both take scale `17.0f`, and a vertex exactly on `z = 0` is drawn by neither. | `0x40bec7-0x40c01a`, `0x40c14f-0x40c2a5`; predicates `0x40bf26` (JBE) and `0x40c1ae` (JNC); call sites `0x402401`, `0x402530`; scale `0x4023fb`, `0x40252a` | byte-confirmed |
| S3-PC02 | Per vertex: `size = scale * reciprocalDepth[i]`, drawn only when strictly greater than `1.0f`. The half is chosen on the TRANSFORMED z at `+8` of a 12-byte vertex; the size comes from the separate reciprocal-depth array the projection wrote to `mesh+0x50`. Coordinates and radius reach the sprite as 8.8 fixed point (`* 256.0`, `_ftol`). | `0x40bf19-0x40bf43`; constants `0x41d2c0` (0.0f), `0x41d1c8` (1.0f), `0x41d280` (256.0) | byte-confirmed |
| S3-PC03 | The submode at `state+0x20` selects the sprite: 3 -> `FUN_00415702` (the section-01 colour sprite), 6 -> `FUN_00414b2f`, anything else -> `FUN_0041479c`. The table each receives is `state+0x14`. Mesh B is submode 6. | `0x40bf49-0x40bff3`, `0x40c1d4-0x40c282` | byte-confirmed |
| S3-PC04 | `FUN_00414b2f` is `FUN_00414ec2`'s twin. Same 8.8 rejection tests, same `step = 0x1000000/(2*r)`, same `u0 = ((127 - (x & 255)) + (r & 255)) * step >> 8`, same `(320 - diameter)*4` row tail, and the same clipped-edge recurrences: the two clipped paths test and clamp against the SAME multiset of screen-boundary constants (319, 320, 199, 200, 250 and the column floor 2, with identical counts). It takes NO colour argument. | `0x414b2f-0x414ec2` versus `0x414ec2-0x4152de` | byte-confirmed |
| S3-PC05 | The blend is a SATURATING SUBTRACT: each of B, G and R has the raw coverage byte subtracted and a borrow clamps that channel to zero. `FUN_00414ec2` saturating-ADDS a `mulInv`-scaled value instead, so porting this as "the section-02 sprite with another table" brightens exactly the pixels the original darkens. The pad byte is written back unchanged. | `0x414c6b-0x414c83` | byte-confirmed |
| S3-PC06 | One rejection test differs from the twin: `y + r` is rejected on `< 0` here (`JL`, `0x414cd2`) and on `<= 0` there (`JLE`, `0x4150a8`), so a sprite whose bottom edge lands exactly on `y = 0` is drawn by this routine and dropped by the other. | `0x414cd2`, `0x4150a8` | byte-confirmed |
| S3-PC07 | The sprite table is `base + 0x20000`, the THIRD of five 64K-aligned sub-buffers carved out of one `0x100000` allocation at `0x4012f4`, pushed at `0x401365` to **`FUN_00404b80`** -- the RADIAL falloff section 01 already builds, `trunc((cos(min(127, hypot(x, 1.17*y)) * pi/127) + 1) * 0.5 * 255)`. It reaches ZERO at the clamp radius, so the sprite's zero-coverage skip does fire and the dots have soft round edges. The 64K alignment is load-bearing: the sprite indexes its table by overwriting `BL` and `BH` of the pointer. **`FUN_00404ee0`'s separable cosine table, which floors at 16, fills a DIFFERENT buffer that no section-03 pass reads** -- an earlier revision of this row named it, and measured against the golden frames that table scores 52.81% where this one scores 86.18%. | `0x4012f4-0x401393`, `0x404b80-0x404c0d`; constants `0x41d360`, `0x41d358`, `0x41d1b0`, `0x41d2d8`, `0x41d350`, `0x41d368` | byte-confirmed |
| S3-T01 | `FUN_0040ab71` picks its SOURCE array on the mode: modes 0 and 2 read `mesh+0x08`, every other mode reads `mesh+0x04`, and all write `mesh+0x08`. So in section 03 mesh A (mode 0) chains deformer -> transform, mesh B (mode 9) reads the MODEL and **discards** what the deformer had just written, and the generated mesh (mode 7, never transformed) keeps the deformer's output. | `0x40ab84`, `0x40ac28-0x40ac3b` | byte-confirmed |
| S3-OV01 | `FUN_0041479c` is the THIRD emission of the sprite generator: identical clip geometry to `FUN_00414b2f` and `FUN_00414ec2` (the three clipped paths test against the same multiset of screen-boundary constants), and a blend that saturating-ADDS the raw coverage byte to B, G and R, clamping at 255. | `0x41479c-0x414b2f`; blend `0x4148da-0x4148f0` | byte-confirmed |
| S3-OV02 | Section 03 calls it once directly: `FUN_0041479c(centerX*256, centerY*256, 0x4600, table, A)` -- a radius-70 glow at the animated camera centre, sampling the SAME table as the point cloud. | `0x402410-0x402441`; scale `0x41d23c` | byte-confirmed |
| S3-OV03 | The four `FUN_00413fdb` calls enter the raster directly, not through the clipping wrapper `FUN_00413d11`, and all eight of their coordinate loads resolve to the one camera centre once ESP is normalised. They form a CROSS: `(0,cY)->(cX,cY)` pair `0xff00`; `(cX,cY)->(319,cY)` pair `0x00ff`; `(cX,0)->(cX,cY)` pair `0xff00`; `(cX,cY)->(cX,199)` pair `0x00ff`. | `0x402453-0x402511` | byte-confirmed |
| S3-M07 | Render mode 7 walks the mesh's `edgeCount` stored pairs in order. For each `(i0,i1)`, it loads projected float XY points at 8-byte stride, applies `trunc32(coord*65536.0)`, and calls the clipped scalar line primitive as `(x0,y0,x1,y1,255)`. Counts at or below zero draw nothing. This statement is limited to finite coordinates whose scaled values fit signed 32-bit. | `0x40b674–0x40b6f8`; typed constant `0x41d258`; `FUN_00413920` | byte-confirmed |

`extract-section03-root-evidence.mjs` mechanically normalizes every ESP-relative
object argument, pins all typed constants and instruction sites above, emits
scalar micro-oracles, and lists each unresolved callee with its next probe.
`extract-section03-mode7-evidence.mjs` separately pins S3-M07 and emits exact
edge-to-line-call micro-oracles; it does not prove the generated mesh or its
projected coordinate range.

## Mesh dispatcher formulas (`FUN_0040b44b`)

The dispatcher's bodies are not section formulas — one body serves several
sections — so they live here, one block per mode value. `PIPELINE.md`'s pass
table carries the per-body recovery mark.

### M6 — mode 6, the silhouette gradient renderer (`0x40b532–0x40b66f`)

Called from sections 04 (`0x402956`), 09 (`0x403c04`), 10 (`0x4040cf`) and 11
(`0x404850`). `mesh = *renderer`; the mode word is `renderer+0x1c` and the
submode word `renderer+0x20`. Field roles: `+0x38` adjacency (two adjacent FACE
indices per edge, stride 8), `+0x3c` edgeCount, `+0x40` edges (two VERTEX
indices per edge, stride 8), `+0x44` projected float32 XY (stride 8), `+0x48`
per-point record (stride 8, only the float32 at `+0` read), `+0x4c` int32
winding per face.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| M6-01 | The body refills `mesh+0x4c` through `FUN_0040b23b`, then runs exactly `edgeCount` iterations in stored order; `edgeCount <= 0` draws nothing. Both cursors advance 8 bytes per iteration. No f32 boundary. Verified by `mode6-evidence` (110/110 body instructions examined) and by the `edgeCount <= 0` case in `mode6-state`. | `0x40b53b` (`CALL FUN_0040b23b`), `0x40b55b`/`0x40b560` (`TEST`/`JLE`), `0x40b65d`, `0x40b661`, `0x40b664`/`0x40b667` | byte-confirmed |
| M6-02 | **Rejection.** With `w1 = faceWinding[adj[2i]]` and `w2 = faceWinding[adj[2i+1]]`, the edge is SKIPPED iff `(w1 > 0 && w2 > 0) || (w1 < 0 && w2 < 0)` — a **zero winding always draws**, on either side. Derived by walking the `TEST`/`Jcc` chain with concrete sign classes, and the same walk over mode 5's chain at `0x40b4ab` yields the identical 3×3 table. Integers throughout; no f32 boundary. Verified by the nine-entry table replay in `mode6-state`. | `0x40b591–0x40b5a3`; mode 5 at `0x40b4ab` | byte-confirmed |
| M6-03 | **Coordinate conversion.** Each of the four coordinates is `trunc32(f32(projected[v].c) * 65536.0)`. The multiplier is the pinned double at `0x41d258`, pushed ONCE before the loop and applied as `FMUL ST(0),ST(1)` — the memory operand is not re-loaded per coordinate. **The f32 boundary is the array LOAD only**: no `FSTP dword` appears in the body, so the product stays in the register — a 53-bit double at CW `0x027f` (`zilog.fpu.cw`), not an extended value — until `_ftol`, and re-rounding it to float32 is wrong. `_ftol` truncates toward zero (not the `SHRD`-style floor the line primitive itself uses). Verified by the float32-boundary and toward-zero cases in `mode6-state`. | `0x40b566`, `0x40b654` (`FLD [0x41d258]`); `FMUL ST0,ST1` at `0x40b5e6`, `0x40b5f0`, `0x40b5fb`, `0x40b605`; `_ftol` thunk `0x407036` | byte-confirmed |
| M6-04 | **Intensity pair.** `intensityPair = i32((trunc32(f32(shade[edge[2i+1]])) << 8) \| trunc32(f32(shade[edge[2i]])))` — endpoint 2 in the HIGH byte, endpoint 1 in the low one, matching the primitive's `AH`/`AL`. The shades are truncated **first**, before any coordinate, and pass through **without** the 65536 multiply, without a clamp and without a byte mask: `SHL EAX,0x8` shifts the whole register, so a negative shade reaches the callee as a negative pair. f32 boundary: the load only. Verified by the packing and unscaled-shade cases in `mode6-state`. | `0x40b5b6`/`0x40b5b9` and `0x40b5c7`/`0x40b5ca` (`FLD`/`_ftol`); `SHL` `0x40b5e0`; `OR` `0x40b5e3` | byte-confirmed |
| M6-05 | **Primitive selection.** `renderer+0x20 != 5` calls `FUN_00413d11` (`PROVEN` as `zilog.line-primitive`); `renderer+0x20 == 5` calls `FUN_00414257` (`0x414257–0x41479a`, 1348 bytes, sole call site), which has **no evidence record**. The five cdecl arguments are derived independently for each branch and are identical, and `ADD ESP,0x14` confirms five of them. Section 04 sets submode 5 at `0x40294e`; section 11 sets 0 at `0x404834`; sections 09 and 10 write only the mode word inside their branch-free windows, so their submode is **UNKNOWN**. | `CMP` `0x40b5cf`, `JZ` `0x40b5d6`, calls `0x40b610` / `0x40b64f`, `ADD ESP,0x14` `0x40b65a` | byte-confirmed; the submode-5 rasteriser and two call-site submodes UNKNOWN |
| M6-06 | **The two arrays are not interchangeable.** `mesh+0x38` and `mesh+0x40` are both `edgeCount` int32 pairs at stride 8 walked by one cursor, and the adjacency load is written `[p + EBX]` with `p = adjacency - edges` (`0x40b572`) and `EBX = edges + 4` (`0x40b575`), which **folds to `adjacency + 4 + 8i`** — an edges access only if the fold is not performed. Adjacency indexes FACES into `mesh+0x4c`; edges indexes VERTICES into `mesh+0x44`/`mesh+0x48`. Swapping them renders a plausible wrong picture and nothing errs. Verified by the swap case in `mode6-state`. | `0x40b572`, `0x40b575`, `0x40b586–0x40b58e`, `0x40b5a9`, `0x40b5ac` | byte-confirmed |

`extract-mode6-evidence.mjs` tracks every address in the body as a linear form
over the six field pointers and the loop counter, so the field roles above are
folded rather than read from a comment; it emits the exact Int32 argument tuples
for three synthetic meshes and refuses to answer where a linear ESP model is
unsound. It does **not** prove the contents or producers of `mesh+0x38`,
`mesh+0x44` or `mesh+0x48` — those are inputs — nor `FUN_00414257`.

### M8 — mode 8, the gradient edge renderer (`0x40b706–0x40b7bd`)

Selected by `CMP EAX,0x8` at `0x40b6fd`; called from sections 08 (`0x4038fc`)
and 11 (`0x4048a0`), each writing `8` into the mode word `renderer+0x1c`
(`0x4038e9`, `0x404884`). `mesh = *renderer` (`0x40b706`). Field roles:
`+0x3c` elementCount, `+0x40` elements (two `uint32` VERTEX indices, stride 8),
`+0x44` projected float32 XY (stride 8), `+0x48` per-vertex record (stride 8,
only the float32 at `+0` read). Mode 8 is mode 7's edge walk with mode 7's
literal `PUSH 0xff` replaced by a per-vertex gradient pair.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| M8-01 | `elementCount <= 0` returns before touching any array; otherwise the loop runs exactly `elementCount` times in stored order, the element cursor advancing 8 bytes per iteration and the counter decrementing. One `FUN_00413d11` call per element, unconditionally. No f32 boundary. Verified by `mode8-evidence` (56/56 body instructions interpreted) and the empty/negative-count cases in `mode8-state`. | `0x40b714`/`0x40b71c` (`TEST`/`JLE`), `0x40b7a8`, `0x40b7af`, `0x40b7b2`, `0x40b7b8` | byte-confirmed |
| M8-02 | **Coordinate conversion.** Each of the four coordinates is `trunc32(f32(projected[v].c) * 65536.0)`, `v` being the element's first index for `x1`/`y1` and its second for `x2`/`y2`. Both float arrays are addressed `index << 3`. The multiplier is the double at `0x41d258`, read from the PE and cross-checked against `pipeline-evidence.json`; `65536.0` is exactly representable, so the product introduces no rounding and **the `FLD float ptr` load is the only f32 boundary**. `_ftol` truncates toward zero. Verified by the float32-boundary and toward-zero cases in `mode8-state`. | `0x40b739`, `0x40b73c`; `FMUL [0x41d258]` ×4; `_ftol` thunk `0x407036` | byte-confirmed |
| M8-03 | **Intensity pair, unmasked.** `intensityPair = i32((trunc32(f32(intensity[element[2i+1]])) << 8) \| trunc32(f32(intensity[element[2i]])))` — endpoint 2 in the HIGH byte, endpoint 1 in the low one, matching the primitive's `AH`/`AL`. The two operands are the only `FLD`s in the body with **no** `FMUL` (four FMULs against `0x41d258`, counted, all coordinates), and the pack is a full 32-bit `SHL`/`OR` with **no mask, no clamp and no saturation**. `FUN_00413d11` reads only `AX` and zero-extends `AH` and `AL` separately, so `300` gives `AL=0x2c` and carries `0x01` into `AH`, and `-1.5` gives a pair of `-1` with both bytes `0xff`. Neither producer of `+0x48` clamps above 255. f32 boundary: the load only. Verified by the above-255, negative and unscaled cases in `mode8-state`. | `FLD`/`_ftol` `0x40b748`/`0x40b74b` and `0x40b758`/`0x40b75e`; `SHL EDX,0x8` `0x40b755`; `OR ECX,EAX` `0x40b76f` | byte-confirmed |
| M8-04 | **No rejection.** Mode 8 runs **no pre-pass** (`otherCalls = 0`; modes 4, 5 and 6 call `FUN_0040b23b`) and **never reads `mesh+0x4c`** (`readsOfMeshVisibility = 0`), so there is no visibility, backface, z or degenerate-edge test, and no dedupe. All rejection belongs to `FUN_00413d11`: the `OR AX,AX` zero-pair early-out and the parametric clip. Both counts are derived over the body range, not argued from a listing, and the `=reject` sabotage mode defends them. Verified by the degenerate/duplicate/self-edge case in `mode8-state`. | derived over `0x40b706–0x40b7bd`; primitive `0x413d25`, `0x413d28` | byte-confirmed |
| M8-05 | **Evaluation and push order.** `intensity(i1)`, `intensity(i0)`, `y2`, `x2`, `y1`, `x1`; the pushes run argument 5 first and argument 1 last, so the cdecl frame arrives in signature order and `ADD ESP,0x14` releases five dwords. Four of the five arguments arrive in `EAX` from separate `_ftol` calls and the fifth through the `EBP-0x18` spill slot, so none can be read off the call site — they are derived by abstract interpretation. | `0x40b748`…`0x40b79d`; `PUSH ECX` `0x40b771`; `CALL` `0x40b7a3`; `ADD ESP,0x14` `0x40b7ac` | byte-confirmed |
| M8-06 | **`mesh+0x48` is a precondition, not a check.** It is loaded at `0x40b70e` before the count test and indexed inside the loop, so a null intensity array faults rather than skipping. The two routines that can establish it each have exactly one derived call site — `FUN_0040c877` at `0x4038bf` (section 08) and `FUN_0040c780` at `0x4045ba` (section 11) — and both allocate `mesh+0x00 * 8` bytes and store one float32 per 8-byte slot, corroborating the stride independently of this reader. `FUN_0040c780` clamps below at 0; **neither clamps above 255**, so whether the unmasked pack is observable in the show is UNKNOWN. | `0x40b70e`; `0x40c889`/`0x40c893`/`0x40c948`/`0x40c94a`; `0x40c792`/`0x40c79c`/`0x40c7d7`/`0x40c7e4` | byte-confirmed layout; the value range UNKNOWN |

`extract-mode8-evidence.mjs` interprets all 56 instructions in the body range,
tracking integer registers, `EBP` spill slots, the x87 top and the push list,
and asserts 45 sites; it emits exact five-argument tuples for five synthetic
meshes. It does **not** prove the contents of any of the four arrays, the
projection `FUN_0040b148` that fills `mesh+0x44`, which mesh object reaches
either dispatch, or `_ftol` outside signed 64 bits.

### M4 — mode 4, the filled-triangle path (`0x40b7e9–0x40b8da`)

Selected by `CMP EAX,0x4` at `0x40b7e0` / `JNZ 0x40b8df` at `0x40b7e3` on the
mode word `renderer+0x1c`; exit through the shared epilogue `0x40bd01`. The
image has **exactly one** mode-4 call site, section 11 at `0x00404760`
(`render-modes.json`) — `0x00403e2d` in section 09 is mode **9**. Field roles:
`+0x00` mesh, `+0x14` the second rasterizer argument, `+0x20` submode; on the
mesh, `+0x08` transformed xyz (stride 12, f32), `+0x18` faceCount, `+0x1c` face
triples (stride 12, three `uint32`), `+0x24` int32 depth keys, `+0x28` uint32
visible face ids, `+0x2c` visible count, `+0x44` projected f32 xy (stride 8),
`+0x48` planar f32 uv (stride 8 — mode 4 reads **both** floats of the slot where
mode 8 reads only the first), `+0x4c` int32 signed area per face.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| M4-01 | **Signed area** (`FUN_0040b23b`, called at `0x40b7eb`), for every face in `[0, mesh+0x18)` in stored order, from the PROJECTED xy at `mesh+0x44` into `mesh+0x4c`: `area[i] = trunc32((c.y - b.y) * (a.x - b.x) - (c.x - b.x) * (a.y - b.y))` with `a,b,c = face[0],face[1],face[2]`. The `FSUBP` is `ST1 - ST0` — the FIRST product minus the SECOND; the other direction negates every area and inverts every cull. f32 boundaries: the six `FLD float ptr` loads ONLY — the four differences and both products stay on the x87 stack, which runs at the MEASURED `PC = 53-bit double` (cw `0x027F`, no `FLDCW` in `.text`, `zilog.fpu.cw`), so the stack **is** binary64 and a JS double is the bit-exact model rather than an approximation of a wider format. (Each intermediate is in any case exactly representable in a double, ≤24 and ≤48 significant bits.) One `_ftol`, toward zero. Verified by the 210-face dump replay and the direction/toward-zero cases in `mode4-state`. | `0x40b245`, `0x40b287`, `0x40b28b`, `0x40b28d`, `0x40b291`, `0x40b295`, `0x40b297`, `FSUBP` `0x40b299`, `_ftol` `0x407036` at `0x40b29b`, store `0x40b2a6`, cursor `0x40b2a8` | byte-confirmed |
| M4-02 | **Rejection** (`FUN_0040b364`, called at `0x40b7f2`): a face is kept **iff `area[i] < 0`, strictly**. `CMP dword ptr [ECX],0x0` / `JGE` skips, so a **zero area is rejected**. `mesh+0x24` and `mesh+0x28` are allocated at `faceCount * 4` bytes on FIRST USE only, so later frames reuse them. Integers only; no f32 boundary. Verified against the dumped 99-of-210 visible list in `mode4-state`. | `0x40b3d7`/`0x40b3da`; `0x40b370`, `0x40b379`, `0x40b386`, `0x40b38f` | byte-confirmed |
| M4-03 | **Depth key**, for a kept face: `key = trunc32((z[face[0]] + z[face[2]] + z[face[1]]) * -100.0)`, `z` read f32 from `mesh+0x08 + index*12 + 8` and summed in **that** order. The multiplier is the double in `.rdata` at `0x41d590`, read out of the PE by the extractor. The sum accumulates on the x87 stack with no float32 store, at the MEASURED `PC = 53-bit double` (`zilog.fpu.cw`), so a JS double sum reproduces it bit-exactly; floating addition is not associative, so the `(0,2,1)` order is part of the formula (`mode4-state` witnesses it with `z = 2^53, -2^53, 1`, which separates the two orders only because the 53-bit `FADD` rounds `2^53 + 1` back down). Whether `-100.0` sorts far-to-near or near-to-far depends on the sign convention of `mesh+0x08` z, which is a producer fact **outside** this claim: **no painter's-algorithm direction is asserted**. Verified by the summation-order case in `mode4-state`. | `FLD` `0x40b3e5`, `FADD` `0x40b3ec`, `FADD` `0x40b3f5`, `FMUL [0x41d590]` `0x40b3f9`, `_ftol` `0x40b3ff`; publish `0x40b40d`/`0x40b413`, count `0x40b433` | byte-confirmed |
| M4-04 | **Order** (`FUN_0040b2bc`, called at `0x40b43e` as `(keys, visibleFaces, 0, count-1)`): keys ASCENDING, in place, carrying the face-id array. It is an **UNSTABLE Hoare partition** whose pivot is the VALUE at `(lo+hi)>>1` (arithmetic shift) taken once per partition; the scans are strict (`key[i] < pivot`, `pivot < key[j]`), the partition stops at `i > j`, the swap is followed by `i++`/`j--`, then it recurses on the low half and tail-iterates on the high half. `count == 0` calls it with `(0,-1)`, which loads a pivot before the array and returns. **A library sort is not a substitute**: any other sort changes the element order — and therefore the overdraw — whenever two faces share a key. Verified by the two hand-derived traces in `mode4-state`, one of which a stable sort fails. | `0x40b2d2`, `0x40b2d6`, `0x40b2e3`, `0x40b2f1`, `0x40b2f9`, `0x40b303`, `0x40b313`, `0x40b32f`, `0x40b329`/`0x40b32a`, `0x40b339`, `0x40b348`, `0x40b35a` | byte-confirmed |
| M4-05 | **The element loop and the vertex records.** The count is `mesh+0x2c`, **not** `mesh+0x18`; `visibleCount <= 0` draws nothing. Otherwise the loop runs exactly `visibleCount` times over `mesh+0x28` at 4 bytes per element, and each element's face record is `mesh+0x1c + visibleFaces[n]*12`. It builds three contiguous 20-byte records based at `EBP-0x58`: `+0x00` f32 projected x, `+0x04` f32 projected y, `+0x08` f32 planar u, `+0x0c` f32 planar v — all four **copied verbatim as 32-bit words**, with **no** float conversion, scaling, rounding or integer conversion anywhere in the body. `+0x10` is an **OUTPUT**: the dispatcher never writes it and the callee stores `FUN_0040d591`'s 4-bit clip outcode there, so treating it as an input reads uninitialised stack. **THE WINDING IS SWAPPED**: record 0 ← `face[0]`, record 1 ← `face[2]`, record 2 ← `face[1]`. That is derived, not transcribed — the three assignments are interleaved, so reading the body top to bottom gives the natural order and the wrong orientation — and the runtime dump measures **0** argument mismatches for `(0,2,1)` against **756** for `(0,1,2)`. Verified bit for bit against all 1,188 dumped argument dwords in `mode4-state`. | count `0x40b816`, `TEST`/`JLE` `0x40b819`/`0x40b81b`, cursor `0x40b8ce`, `DEC`/`JNZ` `0x40b8d1`/`0x40b8d4`, `LEA`×2 `0x40b82b`/`0x40b82e`, stores `0x40b839`–`0x40b891`; outcode `0x40d5f5`/`0x40d5fe`/`0x40d606` | byte-confirmed |
| M4-06 | **Rasterizer selection**, cdecl, caller cleans. `submode == 2` → `FUN_0040d86f(records, state+0x14)`; `submode == 4` → `FUN_0040dfa4(records, state+0x14, 0x140)`; anything else → `FUN_0040d5dc(records, state+0x14)`. `state+0x14` and `state+0x20` are each read **once**, before the loop, and spilled, so the submode cannot change between elements. **At section 11 the live callee is `FUN_0040dfa4` with third argument 320** — MEASURED by `dump-mode4.sh` (99 calls, one constant second argument), and it CONTRADICTS the decompiler, which reads the section-11 submode slot as 0 and would have wired mode 4 to `FUN_0040d5dc`. No store of 4 into that slot has been located, so the measured value is pinned and no submode *derivation* is ported. | `0x40b7f9`/`0x40b7fd`, `0x40b806`/`0x40b80d`; `CMP` `0x40b882`, `0x40b8a4`; calls `0x40b89d`, `0x40b8b6`, `0x40b8c7`; `PUSH 0x140` `0x40b8aa`; `POP`/`POP` `0x40b8cc`, `ADD ESP,0xc` `0x40b8bb` | byte-confirmed; where the submode becomes 4 UNKNOWN |

`extract-mode4-evidence.mjs` resolves all twelve record dwords to
`(array, component, face slot)` by abstract interpretation and fails if a slot
is unresolved or the slot set is not three `0x14`-strided groups of four; its
runtime arm re-measures the rejection set, the key order, the callee, the third
argument and every argument dword against `work/re/runtime/mode4/`. It proves
**nothing** about the three rasterizers themselves (only which is called with
what), about what `state+0x14` points at (the measured uv range `[0,320]×[0,200]`
and the `320` argument are *consistent* with a 320-wide image; Ghidra's reading
of the same section is `FUN_0040c615(mesh,0x100,0x100)`, a 256×256 space, and
consistency is not proof), about the projection `FUN_0040b148` that fills
`mesh+0x44` or the pass that fills `mesh+0x48`, about submodes other than the
one section 11 uses, or about `_ftol` outside the finite signed-32 domain.

### M23 — modes 2 and 3, the textured-triangle path (`0x40ba99–0x40bbd4`)

Reached by `CMP EAX,0x2` / `JZ` at `0x40b7ce`/`0x40b7d1` **and** by `CMP EAX,0x3`
/ `JZ` at `0x40b7d7`/`0x40b7da` — two mode values, one body; exit through the
shared epilogue `0x40bd01`–`0x40bd05`. The image has exactly one call site that
reaches it, section 07 at `0x004036ec` with mode **2** (`render-modes.json`,
mode written at `0x0040342a`, camera `(220.0, 100.0, 6.0, 140.0)`). Fields, over
and above those M4 names: on the mesh `+0x10` averaged vertex normals (f32,
stride 3) and `+0x14` the rotated copy (f32, stride 3); on the renderer state
`+0x14` the texture pointer and `+0x1c` the mode.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| M23-01 | **What the mode value distinguishes: exactly one thing.** The body RE-READS the mode word and selects the per-vertex attribute array the texture coordinates come from — value 2 takes `mesh+0x10`, every other value that reaches the body (i.e. 3) takes `mesh+0x14`. **No other instruction in `0x40ba99–0x40bbd4` branches on it**, which is derived by interpreting both mode paths separately and requiring them to differ in exactly the attribute base. `mesh+0x10` is written by `FUN_0040b075` (allocated `0x40b09f`/`0x40b0a0`, `count*12`), `mesh+0x14` by `FUN_0040ad6a` (allocated `0x40ae38`, `count*12`); their arithmetic is **outside** this claim. Verified by the mode-switch case in `mode23-state`. | `CMP` `0x40baa9`, `JNZ` `0x40babb`, `MOV ECX,[EAX+0x10]` `0x40babd`, `MOV ECX,[EAX+0x14]` `0x40bac2` | byte-confirmed |
| M23-02 | **The two pre-passes are the same machine code mode 4 uses**, at this body's own call sites: `FUN_0040b23b` (M4-01, the signed area into `mesh+0x4c`) then `FUN_0040b364` (M4-02/M4-03/M4-04, the strictly-negative cull, the `-100.0` key at `0x41d590` and the unstable Hoare sort). `mesh+0x28` and `mesh+0x2c` are OUTPUTS of the second and are read only after it. No f32 boundary is added here; the `_ftol` sites in the chain are `0x40b29b` and `0x40b3ff` and **there is no third one**. Verified by the stale-list and cull cases in `mode23-state`. | `PUSH`/`CALL` `0x40ba99`/`0x40ba9b`, `PUSH`/`CALL` `0x40baa0`/`0x40baa2`; `0x40b3d7`/`0x40b3da`; `0x40b3f9`, `0x40b3ff`; `0x40b43e` | byte-confirmed |
| M23-03 | **The element loop and the 84-byte block.** The count is `mesh+0x2c`; `count <= 0` draws nothing. Otherwise the loop runs exactly `count` times over `mesh+0x28` at 4 bytes per element, and each element's face record is `mesh+0x1c + faceId*12`. It builds three contiguous **28-byte** slots based at `EBP-0x70`: `+0x00` f32 projected x, `+0x04` f32 projected y, `+0x08` f32 texture u, `+0x0c` f32 texture v, `+0x10` f32 planar u, `+0x14` f32 planar v. The four screen/planar values are **copied verbatim as 32-bit words** and never enter the FPU. `+0x18` is an **OUTPUT**: the dispatcher never writes it and `FUN_0040d591` stores the clip outcode there from inside the callee. **THE SLOT ORDER IS PERMUTED**: slot 0 ← face index 0, slot 1 ← face index **2**, slot 2 ← face index **1** — derived, not transcribed (all 18 stores are resolved to `(array, component, slot)` and the 7th dword of each slot asserted absent), and derivable independently: substituting the permutation makes `FUN_0040db5c`'s own cross product identical to the one `FUN_0040b23b` culled on, so the rasteriser sees the sign the culler tested. Attribute component 2 is never read. Verified by the block, winding and copy cases in `mode23-state`. | count `0x40bad1`/`JLE` `0x40bad6`, loop head `0x40bae2`, cursor `0x40bbc5`, `JNZ` `0x40bbce`, `JMP` `0x40bbd4`; stores `0x40bb25`–`0x40bbaa`; callee outcode `0x40d591` | byte-confirmed |
| M23-04 | **The texture coordinate**, the body's only arithmetic: `texCoord = f32((f32(attribute) + 1.0) * 127.0)` for components 0 and 1 of the selected attribute record — a spherical environment map into a 256-wide axis (`-1 → 0`, `0 → 127`, `+1 → 254`), **not** clamped, wrapped or converted to an integer. The addend (float at `0x41d1c8`) and the multiplier (float at `0x41d360`) are resolved by address against the PE constant table and are `FLD`'d **once per face**, staying on the x87 stack for all six coordinates, so the `FADD` and the `FMUL` run at the MEASURED `PC = 53-bit double` (`zilog.fpu.cw`) — binary64, so a JS double with `Math.fround` only at the store is the bit-exact model. **f32 boundaries: the six `FLD float ptr` loads and the six `FSTP float ptr` stores, and nothing between them** — re-rounding the intermediate sum changes the stored word (`mode23-state` names a float32 witness for which the two chains differ in the last bit). **This body performs no float-to-int conversion at all.** What still needs proving is narrower than it used to read: that the two roundings the chain really performs (53 bits at the `FMUL`, then 24 at the `FSTP`) never differ from rounding the exact product to float32 once — proven rather than assumed: `1 + attr` is exact in a double for `\|attr\| >= 2^-29` and irrelevant below it, and the double rounding of the product can only bite within `2^-47` of a float32 midpoint, which needs `\|127m - j*2^(29+q)\| <= 2^q` for odd `j` and `q in [0,5]` — impossible because `2^7 = 1 (mod 127)`. `mode23-state` re-runs that lattice argument and compares 20k attributes against a BigInt single-rounding reference. | `FLD [0x41d1c8]` `0x40bae8`, `FLD [0x41d360]` `0x40baf3`; `FSTP` `0x40bb25`, `0x40bb2f`, `0x40bb64`, `0x40bb6e`, `0x40bb9d`, `0x40bbaa`; stack rebalance `0x40bbbb`/`0x40bbbe` | byte-confirmed |
| M23-05 | **Rejection.** In the body: `mesh+0x2c <= 0` only — **it rejects no individual face**. Backface rejection is upstream (`area < 0` in `FUN_0040b364`); the combined-outcode reject and the zero-cross degenerate reject are inside the callee and belong to the rasteriser, not here. | `0x40bad1`/`0x40bad6`; upstream `0x40b3da`; callee `0x40db97`, `0x40dbb9`/`0x40dbc2` | byte-confirmed |
| M23-06 | **The call**, cdecl with the caller cleaning up: `FUN_0040db5c(blockPointer, texture)` **in that argument order**, even though the texture is the earlier `PUSH`. `texture` is renderer state `+0x14`, carried through opaquely: what it points at is section 07's 256×256 build at `0x4033b8–0x4033de`, which is **not** extracted. Both the texture and the mode are read once, in the prologue. | `PUSH [EBP-0x18]` `0x40baf0`, `PUSH` `0x40bbbd`, `CALL` `0x40bbc0`, `POP`/`POP` `0x40bbcc`/`0x40bbcd`; texture store `0x00403426` | byte-confirmed; the callee itself UNKNOWN |

`extract-mode23-evidence.mjs` interprets the whole range over linear integer
forms and a modelled x87 stack, resolves all 18 block stores and both cdecl
arguments, and derives the mode each dispatch site reaches the body with —
including section 04's unpinned `0x0040292d`, which resolves to mode **0** (a
tracker that reads immediates off the store instruction parses the letters
`EAX` as `0xea` and reports mode 234). It proves **nothing** about the
rasteriser `FUN_0040db5c` (`0x40db5c–0x40dfa2`) or its callees `FUN_0040d591`,
`FUN_0040e81e` and `FUN_0040f66d`, nothing about `k_1.mob`'s arrays or the
texture, nothing about the arithmetic of the three attribute producers, and
nothing about the mode-2 aliasing in `FUN_0040ab71` (`0x40ac28`) and
`FUN_0040af6b` (`0x40afa0`), which is section-07 orchestration. **Mode 3 is
unexecuted code**: no site in the image writes 3 into `state+0x1c`, so the
`mesh+0x14` selection is proven from the branch but no frame could contradict a
wrong implementation of it.

### M1 — modes 1 and 0, the third record-building path (`0x40bbd9–0x40bd05`)

Reached by `TEST EAX,EAX` / `JZ` at `0x40b7bd`/`0x40b7bf` (**value 0**) and by
`CMP EAX,0x1` / `JZ` at `0x40b7c5`/`0x40b7c8` (**value 1**) — two mode values,
one body, 301 bytes, exit through the shared epilogue `0x40bd01`–`0x40bd05`.
`render-modes.json` lists value 1 alone because `extract-render-modes.mjs`
walks the chain by matching `CMP EAX,<imm>`; the `TEST` edge is asserted in
`mode1-evidence.json` instead and the correction is written up in
`MODE1_OBLIGATION.md`. The one call site whose mode resolves is section 05's
`0x00402ccb` with mode **1**; section 04's `0x0040292d` does not resolve, so
mode 0 is *unselected by the static inventory*, which is weaker than dead.
Fields, over and above those M4 and M23 name: on the descriptor `+0x14` the
word forwarded to the rasteriser, `+0x1c` the mode and `+0x20` the submode.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| M1-01 | **What the mode value distinguishes: exactly one thing.** The body RE-READS the mode at `0x40bbe9` and the `JNZ` picks the per-vertex normal array — fall-through takes `mesh+0x10` (mode 0, the object-space normals `FUN_0040b075` builds), `JNZ` takes `mesh+0x14` (mode 1, the rotated copy `FUN_0040ad6a` builds). **Nothing else in `0x40bbd9–0x40bd05` branches on it**, derived by interpreting all four paths (mode 0/1 × submode 0/1/other × empty/non-empty visible list) and requiring them to differ in exactly the normal base. Both generators are **outside** this claim. Verified by the mode-switch case in `mode1-state`. | `CMP dword ptr [ESI+0x1c],0x0` `0x40bbe9`; `MOV EDI,[EAX+0x10]` `0x40bbfa`, `MOV EDI,[EAX+0x14]` `0x40bbff`; dispatch `0x40b457`, `0x40b7bd`/`0x40b7bf`, `0x40b7c5`/`0x40b7c8` | byte-confirmed |
| M1-02 | **The two pre-passes are the same machine code modes 2/3 and 4 use**, at this body's own call sites: `FUN_0040b23b` (M4-01, the signed area into `mesh+0x4c`) then `FUN_0040b364` (M4-02/M4-03/M4-04, the strictly-negative cull, the `-100.0` key at `0x41d590` and the **unstable** Hoare sort `FUN_0040b2bc`). Both arity 1 with the mesh. `mesh+0x28`/`mesh+0x2c` are OUTPUTS of the second and are read only after it, and **the calls happen before the count test**, so an empty frame still rebuilds them. No f32 boundary and no `_ftol` is added here. Verified by the stale-list and preamble cases in `mode1-state`. | `PUSH [ESI]`/`CALL` `0x40bbd9`/`0x40bbdb`, `PUSH [ESI]`/`CALL` `0x40bbe0`/`0x40bbe2`; upstream `0x40b3da`, `0x40b3f9`, `0x40b3ff`, `0x40b43e` | byte-confirmed |
| M1-03 | **The element loop and the 60-byte block.** The count is `mesh+0x2c` and a non-positive one returns having written no record. Otherwise the loop runs exactly that many times over `mesh+0x28` at 4 bytes per element, and each element's face record is `mesh+0x1c + faceId*12` (three int32 indices `i0,i1,i2`). It builds three contiguous **20-byte** records based at `EBP-0x58`: `+0x00` f32 projected x, `+0x04` f32 projected y, `+0x08` f32 parameter u, `+0x0c` f32 parameter v. The two coordinates are **copied verbatim as 32-bit words** and never enter the FPU; normal component 2 is never read. `+0x10` is an **OUTPUT**: the dispatcher never writes it and `FUN_0040d591` stores the clip outcode there from inside the callee, which is also where the `0x14` stride is independently confirmed. **THE FILL ORDER IS REVERSED**: record 0 ← `i0`, record 1 ← `i2`, record 2 ← `i1` — derived from the three frame bases, not transcribed, and **refuted-alternative-wise measured**: the natural order `i0,i1,i2` misses **14,416** of 21,624 f32 fields of a real section-05 frame. Verified bit for bit against all 21,624 dumped fields in `mode1-state`. | count `0x40bc11`/`JLE` `0x40bc16`, loop head `0x40bc2d`, cursor `ADD ESI,0x4` `0x40bcf1`, `DEC`/`JNZ` `0x40bcf4`/`0x40bcf7`; stores `0x40bc41`, `0x40bc4b`, `0x40bc58`, `0x40bc62`, `0x40bc6b`, `0x40bc75`, `0x40bc82`, `0x40bc8c`, `0x40bc95`, `0x40bc9f`, `0x40bcac`, `0x40bcb6`; callee `LEA [EDI+0x14]` `0x40d5e9`, `LEA [EDI+0x28]` `0x40d5ec`, outcode `0x40d5f5`/`0x40d5fe`/`0x40d606` | byte-confirmed |
| M1-04 | **The parameter pair**, the body's only arithmetic: `parameter = f32((f32(n) + 1.0) * 127.0)` for components 0 and 1 of the selected normal record. The bias (float at `0x41d1c8`) and the scale (float at `0x41d360`) are resolved by address against the PE and are `FLD`'d **once before the loop** — not once per face as in M23-04 — living in ST2/ST1 for every face, dropped by two `FSTP ST0` before each call and reloaded after it. **f32 boundaries: the `FLD float ptr` of the component and the single `FSTP float ptr`, and nothing between them** — the sum `n + 1.0` is **not** rounded (`mode1-state` names a float32 witness for which the two chains differ in the last bit). **Both arithmetic ops are symmetric** (`FADD ST0,ST2`, `FMUL ST1`): there is **no `FDIVR`, `FSUBR` or `FPATAN` anywhere in this body**, so no `shared/fp/x87.mjs` call belongs here and the test asserts the site list contains none. **This body performs no float-to-int conversion at all.** The `FADD`/`FMUL` pair runs at the MEASURED `PC = 53-bit double` (`zilog.fpu.cw`), so the port's doubles are this chain's own arithmetic; that its two roundings never differ from a single exact rounding to float32 is the same expression and the same lattice proof as M23-04, adopted rather than re-argued and re-run against this function over 20k synthetic components plus all 6,699 real ones. **What the pair indexes is NOT recovered**: it is a measured f32 pair in `[0.0086, 253.996]`, and calling it a texture coordinate is inference from that range and from the 256×256 buffer section 05 copies into `descriptor+0x14` at `0x00402b44`. | `FLD [0x41d1c8]` `0x40bc1c`, `FLD [0x41d360]` `0x40bc22`; `FADD ST0,ST2` `0x40bc54`, `FMUL ST1` `0x40bc56`; `FSTP` `0x40bc58`, `0x40bc62`, `0x40bc82`, `0x40bc8c`, `0x40bcac`, `0x40bcb6`; drop `0x40bcc1`/`0x40bcc4`, reload `0x40bce3`/`0x40bce9`, final drop `0x40bcfd` | byte-confirmed; what the pair indexes UNKNOWN |
| M1-05 | **Rejection, all three.** (1) `mesh+0x2c <= 0` returns without writing a record — but **after** the two preamble calls. (2) The submode at `descriptor+0x20` is compared to 0 and to 1 **inside the loop** (the test is loop-invariant but re-evaluated every iteration, and the records are built **before** it): any other value builds every record and issues **no call at all**. (3) Submode 1's callee `0x0040dfa3` is a **lone `0xc3` RET**, one byte, verified in the PE between `FUN_0040db5c`'s terminating `0xc3` at `0x40dfa2` and `FUN_0040dfa4`'s `0x55 PUSH EBP` at `0x40dfa4` — so submode 1 draws nothing either. Its arity is **0**, derived from its own absent frame reads. Two further sites (`0x40c3df`, `0x40c545`) call it, so it is not a disassembly artefact; reading it as an off-by-one for `FUN_0040dfa4` — which `0x40b8b6` really does call from the mode-4 body — would put a second rasteriser into the port that the executable never runs. The body rejects **no individual face**: the backface test is upstream in `FUN_0040b364` and the clip outcode is inside the callee. | `TEST`/`JLE` `0x40bc11`/`0x40bc16`; `CMP [EBP+0x8],0x0` `0x40bc32`, `CMP` `0x40bcd1`, `JNZ` `0x40bcf1`; `CALL 0x0040dfa3` `0x40bcde`; PE bytes `0x40dfa2`/`0x40dfa3`/`0x40dfa4` | byte-confirmed |
| M1-06 | **The call**, cdecl with the caller cleaning up: `FUN_0040d5dc(&record0, descriptor+0x14)` **in that argument order**, even though the descriptor word is the earlier `PUSH`. Arity 2, derived from the callee's own frame reads. `descriptor+0x14` is forwarded **verbatim** and is **not named**: what it points at is section 05's `memcpy` at `0x00402b44`, which is not extracted. The mode is read once and both the pushed word and the submode come out of frame slots, so neither can change between elements. **`[descriptor+0x20] == 0` is MEASURED on one frame only** (order 23, row 8) — `HYPOTHESIS` for the rest of section 05, so the port reads the slot and honours all three branches. | `PUSH [EBP-0x14]` `0x40bcbb`, `LEA [EBP-0x58]`/`PUSH EAX` `0x40bcc3`, `CALL 0x0040d5dc` `0x40bcc6`, `POP`/`POP` `0x40bcef`/`0x40bcf0`; callee frame `0x40d5e5`; descriptor copy `0x00402b44` | byte-confirmed; the callee itself UNKNOWN |

`extract-mode1-evidence.mjs` interprets the whole range over affine integer
forms, a modelled x87 stack, the frame slots and the pending call stack on all
four paths, resolves every record store to `(array, component, face slot)`, and
asserts the fifth dword of each record **absent**. Its runtime arm replays the
closed form against the executable's own state at section 05's call site —
`dump-mode1.sh` patches the `CALL rel32` at `0x00402ccb` and at `0x40bcc6`, each
patch refusing unless the existing displacement already resolves to the named
target — and matches **21,624 of 21,624** f32 fields by bit pattern while
refuting both rival readings (14,416 and 10,812 mismatches). It proves
**nothing** about the rasteriser `FUN_0040d5dc` (`0x40d5dc–0x40d86e`, 659 bytes)
or its span filler `FUN_0040eeac`, nothing about `FUN_0040d591`'s clip rectangle
(`0x41ffe0`/`0x41e7d8` x, `0x41ffe4`/`0x41e7dc` y), nothing about the normal
generators `FUN_0040b075` and `FUN_0040ad6a`, nothing about the projection
`FUN_0040b148` that fills `mesh+0x44`, and nothing about section 05's
orchestration. The dumped screen coordinates span **23.6 to 466.3** against a
320×200 viewport, so a large fraction of these triangles cross the edge and what
happens to them lives in the unrecovered callee — **a port that clamps them here
is a different function**.

## Later recovered framebuffer formulas

These entries do not imply that Sections 04, 05, 08, or 09 are pixel-adopted.
They close self-contained framebuffer helpers and root transitions discovered
while tracing the whole-show A/B pipeline.

### Section 04 field stage (`FUN_004116b0`, `0x40267f`, `FUN_00415f2d`)

The three routines called back to back at `0x4026dc` / `0x4026e9` / `0x4026f6`,
plus the scroll phase the root computes for the first at `0x40267f`. `T` is the
**section-local** clock at `0x41f190`, in rows, rebased at `0x402648` — not
seconds and not absolute rows. The process runs with x87 control word `0x027F`,
PC = 53-bit double (`zilog.fpu.cw`), so every `x87(...)` below is a plain double
and `f32(...)` marks a store through `FST`/`FSTP dword` and nothing else.

```text
# S4F-02, the scroll phase, argument 5 of the call at 0x4026dc
# ONE truncation, and it truncates the SUM.
A       = int32(trunc(cos(T*0.074) * 120.0f) << 8)   # _ftol 0x402693, SHL 0x402698
phase16 = int32(trunc(A + sin(T*0.061) * 120.0f)) & 0xffff   # _ftol 0x4026bd, ONCE

# S4F-01, per texel i in 0..0xffff
k        = uint16(wordTable[i] + phase16)        # SIXTEEN-bit, ADD BP,DX
a        = byteTable[k]
dst[i].b = min(255, src[i].b + a)                # clamp, not wrap
dst[i].g = min(255, src[i].g + a)
dst[i].r = min(255, src[i].r + a)
dst[i].3 = src[i].3                              # never touched

# S4F-03, loop-invariant in T (term names are the record's, in program order)
t1  = x87(T*0.013)
B   = x87(3 * sin(x87(sin(x87(T*0.013)) + T*0.012)))
t2  = f32(cos(B))                 t3  = f32(sin(B))
t4  = x87(sin(T*0.02))            t6  = x87(sin(T*0.026))
t5  = f32(14*sin(x87(T*0.01 - t4)))
t11 = f32(14*sin(x87(T*0.01 + 0.3 - t4)))
t16 = f32(14*sin(x87(T*0.02 + 0.3 - sin(x87(T*0.01)))))   <- factors SWAPPED
t7  = f32(11*cos(x87(t1 - t6)))
t12 = f32(11*cos(x87(t1 + 0.3 - t6)))
t17 = f32(11*cos(x87(T*0.033 + 0.3 - sin(x87(T*0.036)))))  <- 0.033/0.036 only
t8  = f32(1 + 0.5*sin(T*0.09))    t9,t10 = f32(1 + 0.5*sin(T*0.07))
t13,t14 = f32(1 + 0.5*sin(T*0.05))                t15 = f32(1 + 0.5*sin(T*0.03))

# S4F-04, per row r = -13..12 and column c = -20..20
y    = x87(r * 1.2)
yF1  = x87(y + t7)                # EXTENDED: FST at 0x4160b4 does NOT pop
t18  = f32(yF1)                   # the ROUNDED one
t19  = f32(yF1*yF1*t10)           t20 = f32(x87(y+t12)*x87(y+t12)*t15)
t21  = f32(t18*t2)                p3  = x87(y+t17)*x87(y+t17)*t13   # never f32
t22  = f32(c + t5)                t23 = f32(c + t5)   t24 = f32(c + t11)
s3   = x87(c + t16)                                   # never f32

L1 = x87(1.0f / x87(0.0010000000474974513f * x87(t23*t23*t8  + t19) + 0.2f))
L2 = x87(1.0f / x87(0.0010000000474974513f * x87(t24*t24*t14 + t20) + 0.2f))
L3 = x87(1.0f / x87(0.0010000000474974513f * x87(s3*s3*t9    + p3 ) + 0.2f))
V  = x87(x87(L1 - L2) - L3)

# S4F-05, the three components of node (r,c)
u     = low32(trunc64(x87(x87(t22*t2 - x87(t18*t3)) * V * 196608))) & 0x00ffffff
v     = low32(trunc64(x87(x87(t22*t3 + t21)         * V * 196608))) & 0x00ffffff
light = 0
```

The anisotropy coefficients are **reused across lobes, not paired**: the pairs
are `(t8,t10)`, `(t14,t15)`, `(t9,t13)`. `t9`/`t10` and `t13`/`t14` are separate
stores of the same value into different slots, and the routine copies the two it
still needs to `EBP-0x54` / `EBP-0x30` at `0x41603c–0x416048` before the column
loop reuses `EBP-0x8`/`-0xc`/`-0x10`. Collapsing them by name silently corrupts
lobe 3.

| ID | Range | Formula / behavior (operand direction; f32 boundaries) | Evidence | Verification target |
|---|---|---|---|---|
| S4F-01 | `0x4116b0–0x41171e` | The per-texel rule above. **`ADD BP,DX` at `0x4116e7` is SIXTEEN-BIT**: `EBP` is zeroed once at `0x4116d8` and only `BP` is written afterwards, so the index wraps at 65,536 and the scroll's low byte carries into its high byte — that carry is how one addend scrolls the table in both axes, and a 32-bit add reads past `lites2`. The three channel adds **clamp** at `0xff` on carry (`JNC` over `MOV reg,0xff` at `0x4116f9`/`0x4116ff`/`0x411708`); they do not wrap. Byte 3 is never touched: `ROR EAX,0x8` at `0x411703` and `ROL EAX,0x8` at `0x41170c` rotate channel 2 through `AH` and back, and the store at `0x41170f` is the source dword with three bytes modified. Argument order is fixed by the **self-patched immediates**, not by the call site: arg1 dst (`EDI` at `0x4116b5`), arg2 src dwords (field `0x4116f3`), arg3 byte table (field `0x4116ec`), arg4 word table (field `0x4116e3`), arg5 phase (`EDX`). No f32 | `s04-field-evidence.json` `composite.perTexel`, `composite.selfPatch` (each field bound to its prologue write by placeholder byte offset), `composite.saturation`, `composite.scrollIsSixteenBit`; wiring at `0x4026dc` resolved to scratch+`0x40000`, `pipesd.gfx`+`0x16`, `lites2.gfx`+`0x16`, `new(0x20000)` | `s04-field-evidence` modes `scroll` and `argorder`; `s04-field-state` (“scrolls sixteen-bit, clamps at 255 and keeps byte 3”, and all 262,144 dumped texture-page bytes reproduced) |
| S4F-02 | `0x40267f–0x4026bd` | The phase above. **`cos` for the y term and `sin` for the x term, at DIFFERENT rates**: `0.074@0x41d230` and `0.061@0x41d220`, amplitude `120.0f@0x41d228`. The `<< 8` at `0x402698` round-trips through a 32-bit stack slot (`MOV [ESP+0x74],EAX` at `0x40269b`, `FILD dword` at `0x40269f`), so a negative y term stays negative rather than becoming an unsigned scroll. The `FXCH` pair at `0x4026b1`/`0x4026b3` is an identity. One f32 boundary, the amplitude load. **ONE TRUNCATION, AND IT TRUNCATES THE SUM**: `FADDP` at `0x4026bb` runs immediately before the only `_ftol` in `0x40269f–0x4026bd`, so the x term is never rounded on its own, and the `<< 8` round trip has already made the y term an exact integer — which is the only reason the two readings can differ at all. The formula is DERIVED by the same symbolic x87 interpreter that emits `gridGenerator.terms` (`composite.phase.derivation`, `truncationsOfTheSum: 1`), not written beside it; the rejected reading `A + trunc(x)` is kept in `composite.phase.rejected`. The two differ by exactly 1 whenever `cos(0.074T)` and `sin(0.061T)` have opposite signs — 1404 of 1777 instants (79%) sampled every 0.125 rows over `T = 12..234`, the range section 04 reaches, first at `T = 21.375` — and they COINCIDE at `T = 61.163368398142893`, the order-20 dump, which is why a green runtime check once sat on the wrong reading. Decided by the executable at `runtime/s04-field/phase-discriminator/run-a` and `run-b` (order 21, `T = 159.59613537434711`, two independent runs with identical grid/texture/warp/clock SHA-256): the texture page pins `0x56db`, this reading, against the rejected reading's `0x56dc`. This code belongs to the section-04 root (`s04-field-evidence.json` `unresolved[1]`) | `s04-field-evidence.json` `composite.phase.sites`, `.constants`, `.derivation`, `.formula`, `.rejected` | `s04-field-evidence` modes `phase` and `phase2` (the two-truncation reading, refuted on the `_ftol` count, on the operand identity and on both discriminator dumps); `s04-field-state` (“is the 0xe9be the dumped texture page pins”, unique among 65,536 candidates; “readings coincide at the dumped T and diverge elsewhere”; “discriminator dumps are reproducible and separate the two readings”; “phase at the discriminator instant is the 0x56db both dumped pages pin”), mode `phase1`; `s04-field-oracle` cannot decide it and says so |
| S4F-03 | `0x415f2d–0x416099` (setup; the row loop head is `0x41609f`) | The loop-invariant terms above, each named by its store site and width. Three asymmetries that must not be tidied: **the three lobes do not share a frequency pair** — lobe 3 adds `0.3` to `0.02T` rather than to `0.01T` (`0x416032`) and uses `0.033`/`0.036` (`0x416076`), which appear nowhere else in the routine; the anisotropy coefficients are **reused, not paired**; and `t9`/`t10`, `t13`/`t14` are two stores of one value into two slots (`FST` then `FSTP` at `0x415fd8`/`0x415fdb` and `0x416015`/`0x416018`). f32 at every `FSTP float` site listed above; `t1`, `t4`, `t6` stay f64 | `s04-field-evidence.json` `gridGenerator.terms` (24 stores with widths), `.lobePhases` | `s04-field-evidence` mode `f32`; `s04-field-state` (readings `sharedlobe3`, `swapaniso` and `nofround` each measured to DISAGREE with the dump) |
| S4F-04 | `0x41609f–0x41613d` (row head `0x41609f`, column head `0x4160ef`) | The per-row and per-column terms and the three lobes. **The reciprocals are `FDIVR ST0,ST(i)` = ST(i)/ST(0)** at `0x416118`/`0x41612a`/`0x41613b` — `1.0f` over the denominator, not its reciprocal ordering; read as `FDIV` the field turns inside out. **`FST float [EBP-0x8]` at `0x4160b4` does not POP**, so `t19` squares the EXTENDED `(y + F1)` while the rotation reloads the f32-ROUNDED `t18`: same value, two precisions, inside one node. `V` is `(L1 - L2) - L3`, two `FSUBP`s at `0x41612c` and `0x41613d` in that order. `p3` and `s3` are never stored and so never rounded | `s04-field-evidence.json` `gridGenerator.shape`, `.terms`, `.loopStackNeutrality` (both loops asserted x87-stack-neutral across their back edges) | `s04-field-evidence` modes `fdivr` and `f32`; `s04-field-state` (readings `fdiv`, `roundedp1` and `addlobe3` each measured to DISAGREE; `roundedp1` moves a named, non-zero, non-total count of nodes) |
| S4F-05 | `0x41613f–0x4161aa`; loop bounds `0x41604b`/`0x416193` and `0x4160a2`/`0x416184` | 26 rows (`r = -13..12`, `0x41604b`/`0x416193`) × 41 columns (`c = -20..20`, `0x4160a2`/`0x416184`), three int32 per node, stride 12, row-major, `0x31f8` bytes. Both outputs pass through `_ftol` (**truncate toward zero**) and are masked with `MOV EDI,0xffffff` at `0x416052`, which is what forces the texture-PAGE byte — the top byte of component 0, read by the rasteriser at `0x412205` — to zero on every node. `196608@0x41d600` is `3 << 16`, so components are **8.16 fixed point in texels** of a 256×256 page. The third component is written zero outright by `AND dword ptr [ESI+0x4],0x0` at `0x416177`. The column counter reuses the **argument slot** `[EBP+0x8]`, so the grid pointer is consumed into `ESI` first (`0x41603f`) | `s04-field-evidence.json` `gridGenerator.componentWrites`, `.shape`, `.scaleConstant`, `.rows`, `.columns` | `s04-field-evidence` mode `light`; `s04-field-state` (all 1,066 dumped nodes reproduced with EXACT integer equality on both components; “writes a zero light component on every node”, 0 of 1,066; “26 rows of 41 nodes written row-major and nothing else”, with guard words either side) |
| S4F-06 | `0x4120bc–0x4124b8` | **Recovery only — deliberately NOT implemented.** 25×40 cells of 8×8 pixels; grid node stride 12, row stride `0x1ec` = 492 = 41 nodes (`MOV ECX,dword ptr [ESI + 0x1ec]` at `0x41216a` reads the node below, so the grid is 41 WIDE and the 41st column is the right edge of the last cell); destination 320×200×4 with `+0x20` per cell, `+0x4e0` per pixel row, `+0x2300` per cell row. `du`/`dv` sign-extend from **24** bits (`SHL 8` at `0x412107`/`0x41210d` then `SAR 11` at `0x41210a`/`0x412110`) but `dlight` is a plain `SAR EDI,0x3` on the full 32-bit word at `0x412113` — the three components are not treated alike. The texel index is `(v_int << 8) | u_int` into a `0x40000`-aligned page with `ADD`/`ADC` fraction-carry stepping. **In section 04 the light is always zero**, so the `OR AL,AL` at `0x412255` never fires and only the UNLIT path at `0x41238e` (a verbatim texel copy, `MOV [EDI],EAX` at `0x4123bf`) can execute; the lit path at `0x41226a` and the saturated path at `0x41245f` are dead here and no runtime state exercises them. The record does **not** bind the six self-patched immediates (`0x412295`, `0x4122a1`, `0x4122b7`, `0x4122bd`, `0x4123b1`, `0x4123b9`) to the per-pixel and per-row steps — `rasteriser.selfPatch` carries no `fromArgument`, unlike `composite.selfPatch` — nor say how the diagonal node at `[ESI+0x1f8]` enters the interpolation, so the inner loop is not written | `s04-field-evidence.json` `rasteriser.cells`, `.grid`, `.destination`, `.layout`, `.fixedPoint`, `.paths`, `.lightPaths`, `.selfPatch` | `s04-field-evidence` mode `stride`; `s04-field-state` (“writes a zero light component on every node”, which is the fact that makes the two unwritten paths dead rather than skipped) |

Measured against the original running, not argued: one order-20 section-04 frame
at `T = 61.163368398142893`, dumped by hooking `operator new` for the unique
`0x31f8` and `0x20000` allocations (`work/oracle/dump-s04-field.sh`). **1,066 of
1,066 grid nodes and 262,144 of 262,144 texture-page bytes reproduce exactly.**
Bit-exactness is claimed at that instant and nowhere else: float64 reproducing
x87 here is a measurement, consistent with the 53-bit precision control
`zilog.fpu.cw` pins, that survives `Math.sin` ≠ `FSIN` only because `_ftol`'s
granularity is ~10⁷ times the transcendental error. A ±1 disagreement in a
component's last unit (1/65536 of a texel) at some other `T` would not be a
defect in this record.

Not recovered by these rows, and deliberately not implemented: the lit and
saturated paths of `FUN_004120bc` and its interpolator; and everything Section
04 does after `FUN_004120bc` returns, including the `zilog2.gfx` lattice,
`kph2.mob`, the `jp0*` overlays and the row filter. The CONTENTS of the
`0x20000` word table used to be on that list — an opaque input, so the texture
page could be reproduced from the dump but not generated from the originals.
They are now S4W-01–S4W-05 below, and the page builds from the originals.

### Section 04 warp table (`FUN_00404e00`)

`FUN_00404e00(dst, src)` is the only producer of the 65,536-word table S4F-01
indexes as `byteTable[uint16(wordTable[i] + phase16)]`. It is **integer-only** —
0 x87 instructions in `0x404e00–0x404ed9`, 66 in total — it reads nothing but
its two arguments (no clock, no global, no second texture), and it is called
**exactly once** in the program, at `0x402618`, which is **before** the
section-04 frame-loop head at `0x402673`. The table is therefore a pure function
of `textures/pip_h.gfx` built once per section entry, and nothing in it is a
formula in `T`.

```text
# S4W-01, per cell, y = 0..255 outer and x = 0..255 inner
lo = (src[y*256 + ((x-1) & 255)] - src[y*256 + ((x+2) & 255)] + x) & 0xff
hi = (src[((y-1) & 255)*256 + x] - src[((y+2) & 255)*256 + x] + y) & 0xff
dst[y*256 + x] = lo | (hi << 8)          # ONE 16-bit store, stride 2
```

`src` is `pip_h.gfx`'s **decoded** 8-bit page — the record's `+0x16` pixels
after the GFX cumulative-delta pass (`0x4025d1` `ADD EDX,0x16`) — not its stored
bytes. Everything is integer and modulo 256 per byte; both index axes wrap by
masking, so the page is sampled **toroidally**; there is no saturation and no
clamp anywhere in the routine.

| ID | Range | Formula / behavior (operand direction; masks) | Evidence | Verification target |
|---|---|---|---|---|
| S4W-01 | `0x404e00–0x404ed9` | The transfer above. 256 rows × 256 columns = 65,536 entries of 2 bytes = `0x20000`; the destination pointer is initialised once (`0x404e03`) and advanced by 2 **continuously across rows** (`0x404ea4`), so the store order is strictly row-major with no per-row reset. The outer row base runs `-256, 0, 256, …, 0xfe00` and exits at `0xff00` (`CMP EDX,0xff00` at `0x404ec2`), which is exactly 256 iterations with `y = 0..255` in lockstep; the inner bound is `CMP ECX,0x100` at `0x404ea7`. The identity ramp — `ADD AL,CL` (`+x`) at `0x404e6e` and `ADD EAX,ESI` (`+y`) at `0x404e91` — is what makes this a **displacement map** rather than a difference image: without it 65,535 of 65,536 words are wrong | `s04-warp-table-evidence.json` `transfer`, `sites.frame`, `sites.counters`, `sites.store`, `function` (66 instructions, 0 x87) | `s04-warp-table-evidence` mode `ramp`; `s04-warp-table-state` (“is the identity ramp `x \| (y << 8)` on a flat page”, and “65536 words row-major and samples the page toroidally”) |
| S4W-02 | `0x404e45–0x404e60`, `0x404e20`, `0x404e10` | **THE TAPS ARE THREE APART AND OFF-CENTRE.** `LEA EAX,[ECX + -0x1]` and `LEA EBX,[EAX + 0x3]` give `x-1` and `x+2` — a difference centred half a texel to the **right** of the cell — and the vertical pair is the same shape, seeded by `MOV EDX,0xffffff00` (row `y-1`) and reached by `LEA ESI,[EDX + 0x300]` (row `y+2`). A symmetric central difference is not a rounding difference: it changes **53,205** of the 65,536 words horizontally and **45,606** vertically | `s04-warp-table-evidence.json` `sites.low`, `sites.counters`, `refuted[1]`, `refuted[2]` | `s04-warp-table-evidence` mode `taps`; `s04-warp-table-state` (“horizontal taps are x-1 and x+2”, and the vertical pair, each decided on a page lit in exactly one column/row so the SET of moved cells names both offsets) |
| S4W-03 | `0x404e68`, `0x404e8b` | **THE SUBTRACTION IS EARLIER MINUS LATER.** Both are `SUB EAX,EBX` = `tap(-1) - tap(+2)`, so the displacement is the **negated** gradient of the height field. Reversed, the refraction still looks like refraction and **59,437** words are wrong. This is the integer form of the x87 reversed-operand trap this repository has shipped bugs for (`FDIVR`/`FSUBR`); the operand order is asserted by instruction text at both VAs and re-measured | `s04-warp-table-evidence.json` `sites.low`, `sites.high`, `refuted[3]` | `s04-warp-table-evidence` mode `reverse`; `s04-warp-table-state` (the two moved columns carry `+40` and `-40`, so the sign is **read off** the table rather than asserted) |
| S4W-04 | `0x404e72`, `0x404e79–0x404e96`, `0x404ea1` | **THE LOW BYTE IS A HORIZONTAL PAIR AND THE HIGH BYTE A VERTICAL ONE, of the same page** (`SHL EAX,0x8` at `0x404e93`), and **the two halves are DISJOINT, not summed**: `AND EAX,0xff` at `0x404e72` masks the low half before the shift, so `XOR EBX,EAX` at `0x404e96` is a packing OR and nothing carries from the u axis into the v axis. Swapping the halves changes **65,278** words; shifting by 4 changes **65,219**. The loads are asymmetric and it does not matter: the horizontal pair is `MOV AL`/`MOV BL` into registers whose upper bytes still hold the index and the vertical pair is `MOVZX BX`/`MOVZX AX` over partly-stale halves, but only bits 0..7 of each 32-bit difference survive, so both readings agree mod 256 — **signed or unsigned is not a question here** | `s04-warp-table-evidence.json` `transfer.packing`, `sites.high`, `sites.store`, `refuted[5]`, `refuted[6]` | `s04-warp-table-evidence` modes `order` and `shift`; `s04-warp-table-state` (“packs two disjoint halves and carries nothing between them”: one changed pixel moves the LOW byte one column on and the HIGH byte one row on and neither the other half of either, and the mask is exhibited on the cells whose unmasked low expression really leaves `0..255`) |
| S4W-05 | `0x4025c6–0x40262e`, `0x40266c`, `0x4012fe`/`0x40134c` | **The two arguments, and the trap in the source.** `src` is read at `0x4025c6` from `[ESP + 0xf8]` — normalised root slot `0xd4`, `textures/pip_h.gfx` — and that **same slot is overwritten with `pipesd.gfx`+`0x16` at `0x40266c`**, after the call and before the frame loop, which is what S4F-01 resolves at `0x4026c9`. Resolving the displacement without ordering the writes says this table is built from `pipesd`. It is not: only `pip_h` reproduces the dumped table and every other 8-bit 256×256 texture in the archive misses on more than 65,400 words, so **the static slot name is corroboration and the re-measurement is the proof**. `dst` is normalised slot `0x100`, bound to S4F-01's `new(0x20000)` by two independent routes — the slot is unrewritten across `0x4025ec–0x4026d1` with ESP tracked linearly and asserted net-zero, and there is exactly **one** `PUSH 0x20000` in the program (`0x4012fe`) with no ESP movement before the `operator new` at `0x40134c` that consumes it, the analogue of the unique `PUSH 0x31f8` that pins the 41×26 grid. The ESP normalisation offset `0x24` is **solved** from the `lites2.gfx` anchor at `0x4026c2` and cross-checked on `pipesd` and `pip_h` | `s04-warp-table-evidence.json` `arguments`, `slotReuse`, `allocation`, `espNormalisation`, `source` (header and both SHA-256) | `s04-warp-table-evidence` mode `source` (the raw record bytes instead of the delta-decoded page); `s04-warp-table-state` (the port refuses a record that is not `GFX:` 256×256 depth 8 encoding 2 / 65,536 / offset 0, and its own decode is checked against a second, independent transcription of the container) |

Measured against the original running, not argued: **65,536 of 65,536 words**
reproduced against **each** of the two committed dumps —
`runtime/s04-field/s04-field-warp.u16` (order 20) and
`runtime/s04-field/phase-discriminator/run-a/s04-field-warp.u16` (order 21, a
different `T`, an independent Wine run). The two are byte-identical
(`warpSha256 ae2faa58…`), which is the measured half of “built once per section
entry”. Seven wrong readings are re-measured rather than asserted and their
mismatch counts committed into the record (45,606 to 65,535 words each); a
reading that also fitted would appear there as a **zero**, and a zero is a
failure.

Not recovered by these rows: **why** the taps are three apart and offset by half
a texel — the routine is asserted instruction by instruction and reproduced
exactly, but the author's intent is not an observable; whether normalised slot
`0x100` is read anywhere outside `0x4025ec–0x4026d1`; and `pip_h.gfx`'s own
extraction from `data.dat`. How the table is **consumed** is S4F-01's and stays
there — `buildTexturePage` still takes the table as a parameter and does not
call `buildWarpTable`.

### Section 04 per-row filter

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| S4-01 | For each row `y`, let `n=rowSpan[y]`. If `n<3`, copy the 320 source pixels from A to B. Otherwise replace `n` with `min(n,63)` and apply the horizontal S1-12 box filter to that row, reading A and writing B. | root `0x402af1–0x402b06`; `FUN_00411b87`, `0x411b87–0x411d49` | byte-confirmed |

### Section 05 mask and blur

For a `mask7.gfx` byte `m` and corresponding RGB channel values `a` from A
and `b` from B, `FUN_00411312` mutates A as follows:

```text
m == 0:   out = a
m == 255: out = b
otherwise:
  out = floor((255-m)*a/256) + floor(m*b/256)
```

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| S5-01 | The mask formula above; A is the destination, B the second source | root caller `0x402d62–0x402d6b`; `FUN_00411312`, `0x411312–0x411392` | byte-confirmed |
| S5-02 | Initialize `blurSpan=0`. Once `E>1696`, set `blurSpan=clampMap(G,1636,1658,0,90)` and cap it at 90. If `blurSpan>3`, apply vertical S1-12 filter `A -> B` and present B; otherwise present A. | `0x402d78–0x402dad`, `0x402e70–0x402ead` | byte-confirmed |

### Section 06 transform source and centerY (`0x402ec0–0x403051`, `FUN_0040a6e5`)

These rows record what Section 06 feeds `FUN_0040ab71` and what it writes to
`mesh+0x08`. The SOURCE-selection rule itself is **S3-T01** and is not restated
here; S6-01 is the caller fact that changes what S3-T01 means for this section.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| S6-01 | **Mode 0 in place does NOT accumulate.** Section 06 sets mode 0 at `0x403049` for the transform and 9 at `0x40305a` for the dispatch, so by S3-T01 source == destination == `[record+0x8]`. One instruction earlier, at `0x403030`, it calls `FUN_0040a6e5` with the SAME record (the compiler defers that call's stack cleanup, so `0x402fdd`'s push is still at `[ESP]`), and that routine REGENERATES the destination: 3 destination writes (`0x40a814`, `0x40a826`, `0x40a830`), **0 destination reads**, 3 source reads, over `9*((count+8)/9)` = 909 points. The destination array does persist across frames — `before(k+1)` is byte-identical to `transformed(k)` — but poisoning all 909 points with `0x7f7f7f7f` immediately before the deformer leaves the transformed array byte-identical. Persistence, not dependence. **No accumulating buffer may be written.** | `0x40ab84`, `0x40ac28–0x40ac3b`; `0x403030`, `0x40a6f8–0x40a84c`; `s06-accumulate-evidence.json` `regeneration`, `runtime`; `work/re/runtime/s06-accumulate/{control,poison}` | byte-confirmed; refutation measured against the runtime |
| S6-02 | **The transform is Karatsuba, and the order is part of the spec.** Each component of `FUN_0040ab71` is `dest = f32(((y + p)*(x + q) + z*r) - (x*y + c))` with `(p,q,r,c)` = `(m00,m01,m02,c0)`, `(m10,m11,m12,c1)`, `(m20,m21,m22,c2)` and `c_k = f32(m_k1 * m_k0)` — algebraically S1-14's dot product and numerically not: 512/512 sampled points are bit-exact against the emulated instruction stream where a dot product manages 504/512. `x*y` is computed ONCE per point and reused by all three rows. `f32` at the named `FSTP`: `cosB` `0x40ab90`, `sinB` `0x40ab98`, `cosC` `0x40aba0`, `m00` `0x40abad`, `m01` `0x40abb5`, `m10` `0x40abc8`, `m11` `0x40abd4`, `m12` `0x40abde`, `m20` `0x40abf1`, `c0` `0x40ac14`, `c1` `0x40ac1d`, `c2` `0x40ac25`. NOT rounded, register-resident for the whole loop: `cosA`, `sinA`, `sinC`, `m21` (`0x40abfe`, parked by `FSTP ST4` at `0x40ac00`) and `m22 = cosC*cosB` (`0x40ac0b`). The masked body at `0x40acd3` computes the identical formula and skips points whose mask byte is zero; `[record+0xc]` is measured NULL here, so the unmasked body at `0x40ac4e` is the one that runs | `0x40ab71–0x40ad69`; `s06-accumulate-evidence.json` `transform`; refines S1-14 | byte-confirmed; form measured 512/512 |
| S6-03 | **`centerY = f32(100.0 - v*v)`**, `FSUBR` at `0x402fde` = `mem - ST(0)`, stored to `mesh+0x08` at `0x402fe4`. `v` is ONE frame slot with TWO writers: `0`, written once by the entry preamble at `0x402f39`, and — only while the gate at `0x402f56` (`E > 1968`) is open — `f32(clampMap(G,1893,1908,0,30))` at `0x402f88`. `v*v` is never stored and stays at working precision. **The ramp runs on `G`, the gate on the absolute effect row `E`, and they are NOT interchangeable**: measured at effect row 1970 the executable wrote `94.14989`, i.e. `v = 2.4187` and `G ≈ 1894.21` — `G` lags `E` by about 76 rows at the section's end, so a port that fed `E` to the ramp would snap to the `-800.0` clamp where the original is a fifth of the way up it. Measured centerY: `100.0` at `E` = 1740/1747/1755/1762, `94.14989` at 1970, `-171.60585` at 1977, `-800.0` (= `100 - 30²`, clamped) at 1984 | `0x402f39`, `0x402f56–0x402f88`, `0x402fd1–0x402fe4`; `FUN_00401040` (G-06); `s06-accumulate-evidence.json` `sectionFrame`; `work/re/runtime/s06-accumulate/late` | byte-confirmed; values measured |
| S6-04 | **Entry once, loop many.** Section 05 falls into Section 06 at `0x402ec2` (`JG` at `0x402bcb`) and the frame loop is closed by the `JLE` at `0x4033b2`, which jumps to `0x402f51` — *past* the preamble. So `0x402f0d` (centerY 100.0), `0x402f29` (mode 9), `0x402f39` (`v` = 0) and `0x402f41` (frame intensity 255.0) each run exactly ONCE per section entry. Reading them as per-frame code leaves the intensity unable to decay, which is the cross-check that catches the mistake | `0x402bcb`, `0x402ec2`, `0x402f0d–0x402f41`, `0x4033b2`; `s06-accumulate-evidence.json` `sectionFrame.entryPreamble` | byte-confirmed |

`FUN_0040a6e5`'s arithmetic is now **PROVEN** in `zilog.s06.deformer`.
`s06-deformer-evidence.json` contains the mechanically derived scalar and
per-point expressions, typed constants, group structure and exact runtime
comparisons. The port consumes generated `section06-deformer-data.js` so the
binary double immediately below 0.007 is preserved. `S06_DEFORMER_OBLIGATION.md`
and `S06_DEFORMER_ADOPTION.md` delimit its finite, complete-group input domain.

The caller's three camera angles also cross f32 stores before `FUN_0040ab71`:
`0x402ffc`, `0x403014`, `0x40302c`. The extractor derives their rates, scale and
argument order, and matches all 21 captured angle words. Omitting those stores
changes 41 transformed components in the first captured frame. With them, both
the deformed and transformed arrays match all 19,089 native components.

### Section 08 palette conversion

`FUN_0041171f(destination, lowBytes, highBytes, palette)` processes 64,000
pixels. For each position:

```text
index       = lowBytes[i] | (highBytes[i] << 8)
destination = palette[index]    # one native 0x00RRGGBB dword
```

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| S8-01 | In the root caller, destination is A, `highBytes` is B, and `lowBytes` is the byte field produced by `FUN_00411fe4` | root `0x4037f2–0x40381d`; `FUN_0041171f`, `0x41171f–0x411758` | byte-confirmed |

### Section 09 mask transition

Let `h` be the `hmask2.gfx` byte and
`d = h - trunc32(clampMap(G,2877,2999,260,-176))`. For corresponding RGB
channels `a` from A and `b` from B, `FUN_00411142` mutates A:

```text
d <= 0: out = a
d > 31: out = b
otherwise:
  out = floor((255-8*d)*a/256) + floor((8*d)*b/256)
```

The runtime threshold is written into the immediate operand of `SUB BX,imm16`
at `0x411181`; treating the disassembly placeholder as a literal constant would
be an error.

| ID | Formula / behavior | Evidence | Status |
|---|---|---|---|
| S9-01 | Threshold expression and A/B/mask routing above | root `0x403c1a–0x403c5b`; `FUN_00411142`, `0x411142–0x4111d2` | byte-confirmed |

### Cue picture composite (`FUN_004106f2`)

`FUN_004106f2(destination, picture)` — cdecl, **destination first** (`EDI` from
`[EBP+0x8]` at `0x4106f7`, `ESI` from `[EBP+0xc]` at `0x4106fa`). All three call
sites pass framebuffer A's base from `[0x41f1c4]`. **There is no placement
argument**: the picture's position lives in its own run stream. **There is no
floating point in the range** — the extractor asserts zero `F*` instructions in
`0x4106f2–0x410856` — so no row below has an `f32` boundary, an `x87` operand
order, or a rounding mode. `sat8(a,b)` below is the unsigned 8-bit saturating
add the carry flag produces: `ADD`, then `JNC` over `MOV reg,0xff`, at all
twelve add sites. Lane indices are byte positions inside the little-endian
destination dword; lane 0 is the lowest address.

| ID | Range | Formula / behavior (operand direction; f32 boundaries) | Evidence | Verification target |
|---|---|---|---|---|
| OV-01 | `0x4106fd–0x41070b`, `0x4107b4–0x4107b8` | Body select: `sparse = (header[+0x0d] == 1)` — an **equality**, not a mask, so a flags byte of 3 takes the DENSE path even though bit 0 is set (the loader masks the same byte with `AND AL,0x1` at `0x409fb7`); `bpp32 = (header[+0x0c] == 0x20)`. No f32 | `CMP byte ptr [ESI + 0xd],0x1` at `0x4106fd`; `CMP byte ptr [ESI + 0xc],0x20` at `0x410707` and `0x4107b4`; `overlay-evidence.json` `dispatch` | `overlay-evidence`; `overlay-state` (“dispatch is an equality on +0x0d”) |
| OV-02 | `0x41082c–0x410848` (sparse8), `0x41077e–0x41079a` (dense8) | 8-bit bodies, `EAX` seeded from the **DESTINATION**: `out[+0]=sat8(d0,s)`, `out[+1]=sat8(d1,s)`, `out[+2]=sat8(d2,s)`, `out[+3]=d3` **preserved**. One source byte feeds all three channels; source advances 1 (`INC ESI` at `0x41084a` / `0x41079c`), destination 4. No f32 | `MOV EAX,dword ptr [EDI]` at `0x41082c` / `0x41077e`; `MOV BL,byte ptr [ESI]` at `0x41082e` / `0x410780`; `overlay-evidence.json` `bodies.sparse8`, `bodies.dense8` | `overlay-state` (“sparse8 … keeps lane +3”, and lane +3 unchanged across all 64,000 pixels of every committed picture) |
| OV-03 | `0x4107dc–0x4107fb` (sparse32), `0x410727–0x410746` (dense32) | 32bpp bodies, `EAX` seeded from the **SOURCE**: `out[+0]=sat8(s0,d0)`, `out[+1]=sat8(s1,d1)`, `out[+2]=sat8(s2,d2)`, `out[+3]=s3` — lane +3 is **replaced**, including when the whole source pixel is zero. Both cursors advance 4. No f32 | `MOV EAX,dword ptr [ESI]` at `0x4107dc` / `0x410727`; `overlay-evidence.json` `bodies.sparse32`, `bodies.dense32` | `overlay-state` (“sparse32 … REPLACES lane +3”, “no colour key”) |
| OV-04 | `0x410830–0x410845` and the other three add triples | `sat8(a,b) = a + b > 255 ? 255 : a + b`. The clamp is the **carry flag**, so it is 255 exactly — never a wrap, never a shift, never `>>8`. Addition commutes, so operand order is unobservable here; the **seed** (OV-02 vs OV-03) is not | `ADD` + `JNC` over `MOV reg,0xff` at all twelve sites; `overlay-evidence.json` `blend.saturation` | `overlay-state` (200 + 100 lands on 255, not 44) |
| OV-05 | `0x4107bd–0x4107d6`, `0x41080d–0x410826` | Sparse grammar. Read `int32LE` at the cursor; **`-1` ends the stream and is tested BEFORE the sign bit**, so `0xffffffff` is never a literal run of `0x7fffffff`, and the cursor stops ON the terminator. Otherwise advance 4; if `(run & 0x80000000) == 0` advance the **destination** by `run * 4 BYTES` (`SHL ECX,0x2`, four — *not* the source element size) and continue; else composite `run & 0x7fffffff` elements. No width, no height, no row structure: a skip is linear over the whole 64,000-pixel destination and may cross any number of rows | `CMP ECX,-0x1` at `0x4107bf` / `0x41080f`; `TEST ECX,0x80000000` at `0x4107c7` / `0x410817`; `SHL ECX,0x2` at `0x4107cf` / `0x41081f`; `AND ECX,0x7fffffff` at `0x4107d6` / `0x410826` | `overlay-state` (“skip runs advance four destination BYTES … and cross rows”, “ends on -1 … with no trailing bytes”); `overlay-evidence` modes `skip` and `terminator` |
| OV-06 | `0x41070d–0x41071d`, `0x410764–0x410774` | Dense bodies read `width` at `+0x04` and `height` at `+0x08` and walk `width` pixels per row, then advance the destination by `(320 - width) * 4` **bytes** — a value the routine patches into the imm32 of its own `ADD EDI,0x11111111` (`0x410751`/`0x410753`, `0x4107a3`/`0x4107a5`). `width > 320` makes it negative and nothing rejects it. No committed asset reaches these bodies. No f32 | `MOV EAX,0x140` at `0x410713` / `0x41076a`; `SUB EAX,EBP`; `SHL EAX,0x2` at `0x41071a` / `0x410771`; `overlay-evidence.json` `bodies.*.rowAdvance` | `overlay-state` (“dense bodies walk width by height…”, and every committed asset asserted `sparse*`) |
| OV-07 | whole function | **Absences, asserted by census rather than by reading**: six memory writes (four per-pixel stores plus the two self-modifying patches) and seven comparisons (three header tests, two terminators, two sign tests) in 136 instructions. No clipping, no viewport bound, no colour key, no zero-source rejection — the sibling font blitter `FUN_00410605` keys on a zero source byte at `0x410667` and this routine contains no such instruction. Every per-pixel loop is `DEC ECX / JNZ`, so a zero-length run is a 2^32 hazard, not a case | `overlay-evidence.json` `safety`, `boundaries`, `siblings` | `overlay-state` (“no colour key…”, “refuses the zero-length run…”) |
| OV-08 | `0x402551`, `0x402982`, `0x403ec9` | Scheduling. Section 03: draw the slot at frame offset `0x14c` when `cue == 1` (`CMP EAX,0x1` at `0x40253d`). Section 04: gate on `(cue & 0xf) != 0` (`TEST AL,0xf` at `0x402965`) but index with `cue & 7` (`AND EAX,0x7` at `0x402971`) into the table based at frame offset `0x170` — **the two masks differ**, so cue 16 draws nothing and cue 17 draws the same slot as cue 1. Section 09: `2757 <= E <= 2760` (`0xac5`/`0xac8` at `0x403ea3`/`0x403eaa`) indexed by `(trackerRow - 1) & 3` from frame offset `0x160`, reached from **both** section-09 branches (`0x403e3c` joins at `0x403e9e`). `E = order * 64 + row` and `cue = synchros[order * 100 + row]` are G-03/G-04, absolute | `overlay-evidence.json` `callSites`, resolved by ESP normalisation against the gated `asset-slots-evidence.json` slot map | `overlay-state` (“call sites select the pictures the slot map owns”); `overlay-evidence` modes `index` and `argorder` |

Not recovered by these rows, and deliberately not implemented: how the runtime
sparse32 stream for `aph1–4` is BUILT (`FUN_00409e04`'s 24→32 expansion and its
zero-dword-key encoder, `overlay-evidence.json` `unresolved[0]`), so section 09
cannot be rendered from `zilog.overlay` alone; and the section-05 composite,
which is `FUN_004109ba` at `0x402de5` — a different routine with no record.

### Cue-0x10 rectangle (`FUN_004114b4`, `0x4114b4–0x4115b9`)

`FUN_004114b4(dest, x1, y1, x2, y2, table)` — cdecl, six dwords, **destination
first** (`EBP+0x8/0xc/0x10/0x14/0x18/0x1c` at `0x4114b9`–`0x4114c8`), caller
cleans (`ADD ESP,0x18`). Sections 04 and 05 call it when bit `0x10` of the
synchro byte at `0x41f1a0` is set. **It is not a fill, an inversion or a
darken, and argument 6 is not a colour**: it is a 3×3 colour-matrix pass over
the image already in the rectangle, and argument 6 points at 9,216 bytes of
generated `int32` columns. **There is no floating point in the callee** — nine
table loads, two 32-bit `ADD`s per output byte, one unsigned `SHR`, one `ADD`,
one byte store — so no row below has an `f32` boundary or an operand-order
question; the callers do, and RC-05 names them. Byte indices are positions
inside the little-endian destination dword, so byte 0 is blue, 1 green, 2 red
and 3 padding.

| ID | Range | Formula / behavior (operand direction; f32 boundaries) | Evidence | Verification target |
|---|---|---|---|---|
| RC-01 | `0x4114ce–0x411506` | Clamps, applied **BEFORE** the spans, so the spans are of the clamped rectangle — and asymmetric, with one against the wrong axis: `x1 = max(x1, 0)`, **`y1 = min(y1, 0x13f)` = 319, the X maximum, on the Y axis**, `x2 = max(x2, 0)` (raised to 0, never lowered to 319), `y2 = min(y2, 0xc7)` = 199. Then `columns = x2 - x1`, `rows = y2 - y1`, **half-open**: columns `x1..x2-1`, rows `y1..y2-1`. No f32 | `CMP EAX,0x0` at `0x4114ce`; `CMP EBX,0x13f` / `MOV EBX,0x13f` at `0x4114d8`/`0x4114e0`; `CMP ECX,0x0` at `0x4114e5`; `CMP EDX,0xc7` at `0x4114ef`; `SUB ECX,EAX` at `0x4114fc`; `SUB EDX,EBX` at `0x411504`; `rect-evidence.json` `clamps` | `rect-evidence` mode `clamp`; `rect-state` (“clamps x1 and x2 up to 0, y2 down to 199 and y1 down to 319”, including the invariant that the `y1` clamp can only ever leave a negative row span) |
| RC-02 | `0x41150c–0x411521`, `0x411594–0x4115b0` | Addressing and loop shape. `base = dest + (x1 + y1*320)*4`, `+4` per column, then rewind by `columns*4` and `+0x500` per row — **linear**, so an unguarded `x2` past 320 spills into the following row. **There is NO rejection test**: both loops are do-while (`DEC ESI` / `JNZ`, `DEC [0x41e800]` / `JNZ`), so a zero or negative span wraps its counter and runs 2^32 iterations rather than drawing nothing. No f32 | `SHL EBX,0x6` / `ADD EAX,EBX` / `SHL EBX,0x2` / `SHL EAX,0x2` / `ADD EDI,EAX` at `0x41150c`–`0x411519`; `ADD EDI,0x4` at `0x411594`; `JNZ 0x411533` at `0x411598`; `ADD EDI,0x500` at `0x4115a4`; `JNZ 0x41152d` at `0x4115b0`; `rect-evidence.json` `geometry` | `rect-state` (“refuses the spans the original loops 2^32 times on”; the port refuses rather than inventing a no-op the executable lacks) |
| RC-03 | `0x411533–0x411591` | Per pixel, in place: read `b = p[0]`, `g = p[1]`, `r = p[2]` **once, before any store** (so the transform is a pure function of the original pixel), then for each output byte `c` in 0,1,2: `out[c] = ((((col[3c+0][b] + col[3c+1][g] + col[3c+2][r]) | 0) >>> 24) + 0x70) & 0xff`. The two adds are 32-bit **wrapping**, the shift is **UNSIGNED** (a negative sum becomes a large positive value, it does not sign-extend), the bias is `0x70` = 112, and the byte store is the only thing that bounds the result — **there is no clamping anywhere**. Byte 3 is never read and never written. No f32 | `MOV EAX,dword ptr [EDI]` at `0x411533`; `MOV BL,AL` / `MOV CL,AH` / `ROR EAX,0x8` / `MOV DL,AH` at `0x411535`–`0x41153c`; `SHR EAX,0x18` at `0x411550`/`0x41156d`/`0x41158b`; `ADD EAX,0x70` at `0x411553`/`0x411570`/`0x41158e`; column displacements `0x0000`–`0x2000` at `0x41153e`–`0x411584`; `rect-evidence.json` `perPixel` | `rect-evidence` modes `bias` and `column`; `rect-state` (“leaves byte 3 alone and is a pure function of the pixel it read”, and the modulo-256 store measured to actually wrap) |
| RC-04 | `0x4013c5–0x4013d8`, `FUN_00404d20` `0x404d20–0x404dea` | The table: 9 columns × 256 `int32` at `base + k*0x400`, `column[k][i] = int32(trunc(i * c_k))` for the nine doubles at `0x41d3b0 - 8k`. The conversion is MSVCRT `_ftol` (`0x407036` is `JMP dword ptr [0x41d034]`, named by the import descriptors): **truncate toward zero**, then keep the **low 32 bits** — the qword `FISTP` means a product above 2^31 wraps rather than saturating or becoming the integer indefinite. Both halves are measured, not read off the CRT contract: against the dumped table flooring disagrees in **1,530** of 2,304 entries and saturating in exactly the **236** entries above 2^31. No entry depends on the x87 precision-control setting (0 of 2,304, checked with exact dyadic arithmetic), so a plain double multiply reproduces the column. **The closed form `out[c] = c - 0.94*luma + 112` describes these coefficients to a few times 1e-7 and must not replace the table**: it does not reproduce the wrapped entries, which is where the effect is most visible | `PUSH 0x2400` at `0x4013c5`; `CALL 0x404d20` at `0x4013d8`; `LEA ESI,[EAX + 0x800]` at `0x404d2d`; `FILD dword ptr [ESP + 0x8]` at `0x404d33`; the nine `FSTP`/store sites `0x404d4c`–`0x404dd6`; `rect-evidence.json` `table`; `runtime/rect/rect-table.u32` | `rect-evidence` mode `ftol`; `rect-state` (“builds its table by truncation toward zero, wrapping modulo 2^32” — bit-exact against the block the intercepted CALL passed, all 2,304 entries) |
| RC-05 | `0x40298f–0x402a1a`, `0x402df2–0x402e62` | The two call sites. `a = sin(T + T) * 7` (`FADD ST0,ST0`) and `b = sin(T * 1.3) * 7`, computed once and reused; `T` is the **section-local** clock at `0x41f190`, in rows. Section 04 (`0x402a1a`): `x1 = trunc(order*10 - a)`, `y1 = trunc(100 - b)`, `x2 = trunc(order*10 + 60 + a)`, `y2 = trunc(b + 160)`. Section 05 (`0x402e62`): `x1 = trunc(20 - a)`, `y1 = trunc(20 - b)`, `x2 = trunc(a + 300)`, `y2 = trunc(b + 40)`. **All four subtractions are `FSUB ST0,ST1` = ST(0) − ST(1), NOT `FSUBR`.** `order*10` and `order*10+60` are integer (`LEA [ESI + ESI*4 (+0x1e)]` / `SHL 1`). **No f32 boundary exists on this path**: there is no `FST`/`FSTP` to memory in either window, so nothing is rounded to float32 and the only conversion is the final `_ftol`. Guard: bit `0x10` of the synchro byte, a bit test and not an equality. The table pointer is root frame slot 52, which Section 06 overwrites at `0x40316e`, so it is passed in rather than held | `FSUB ST0,ST1` at `0x4029eb`, `0x402a09`, `0x402e40`, `0x402e50`; `FADD ST0,ST0` at `0x402995`/`0x402df8`; `FADD ST0,ST2` at `0x4029de`; `TEST AL,0x10` at `0x402997`/`0x402dfa`; float constants `7.0f@0x41d2c8`, `1.3@0x41d1d0`, `160.0f@0x41d270`, `100.0f@0x41d2e0`, `40.0f@0x41d188`, `300.0f@0x41d184`, `20.0f@0x41d180`; `rect-evidence.json` `callers`, `x87` | `rect-evidence` modes `caller` and `fsubr`; `rect-state` (“call sites build both rectangles from two sines with FSUB ST0,ST1”, with a clock exhibited where `Math.fround` would move a coordinate; “coordinates reproduce every logged argument tuple exactly”, all 24) |

Measured against the original running, not argued: one whole-framebuffer
before/after pair around the Section 04 call at order 19 row 23, rectangle
`(196,94)`–`(243,165)`. Replaying RC-01–RC-04 on the before-frame reproduces
the after-frame in **all 256,000 bytes**; the call changed 10,011 of them and
**0 outside the rectangle**.

Not recovered by these rows, and deliberately not implemented: what the
rectangle sits ON — Sections 04 and 05 are unrecovered, so a fidelity
comparison of this unit can only mean *no worse*, never *right* — and whether
either call site can ever produce a span that reaches a clamp
(`rect-evidence.json` `unresolved[0]`; on the 24 sampled calls every clamp is
inert, which is a property of the orders sampled and not a proof).

## Explicit unresolved formula debt

These are not absent from the executable; they are absent from the recovered
set because Ghidra emitted empty `ftol()` calls or too little float evidence.
`x87-audit.md` is a mechanical discovery list, not a status list: it continues
to flag recovered routines such as S2-G1/S2-G2 because they still contain
`_ftol` calls. This table and the entries above are the authoritative adoption
status.

| Area | Blocking functions |
|---|---|
| Section 01 primitives | `FUN_0040b23b`, `FUN_0040b44b` |
| Sections 03–11 geometry | `FUN_0040a5e7`, `FUN_0040a84d`, `FUN_0040c877`, and related mesh routines |
| Later byte grids | `FUN_004136e6`, `FUN_00413827` (`FUN_00415f2d` is recovered as S4F-03–S4F-05 under `zilog.s04.field`) |
| Section 04 field stage, still open | `FUN_004120bc`'s interpolator and two dead light paths (S4F-06). `FUN_00404e00`, the `0x20000` word table, is no longer on this list: it is recovered as S4W-01–S4W-05 under `zilog.s04.warp-table` and re-measured against both runtime dumps |
| Procedural mesh creation | `FUN_0040cc9c` and dependent routines |

No inferred expression should be added to this file. A new formula needs its
instruction range, typed constants, operand direction, integer conversion,
and a verification target.
