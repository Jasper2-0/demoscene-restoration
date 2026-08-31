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
| G-05 | `T = G - sectionBase`; `sectionBase` is reset before every loop | root stores to `0x41f1f8` | byte-confirmed |
| G-06 | `clampMap` as defined above | `FUN_00401040` | byte-confirmed |
| G-07 | The 256×256 byte table at `0x41f1ac` is `mulInv[a,b] = floor((255-a)*(255-b)/256)` | `FUN_00404cc0`, `0x404cc4–0x404d0f` | byte-confirmed |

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
| MD-02 | Per frame, from `T` at `[0x0041f190]`: `a=f32(0.01*sin(0.03*T))`, `b=f32(0.01*cos(0.04*T+sin(0.1*T)))`, `c=f32(0.0041*T)`, `d=0.0062*T`. **`a`, `b` and `c` are STORED to float32 locals; `d` is not** and stays extended for the whole vertex loop. | `0x40a29e–0x40a2f4`; constants `0x41d1e0`, `0x41d300`, `0x41d2d0`, `0x41d218`, `0x41d478`, `0x41d470` | byte-confirmed |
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

## Later recovered framebuffer formulas

These entries do not imply that Sections 04, 05, 08, or 09 are pixel-adopted.
They close self-contained framebuffer helpers and root transitions discovered
while tracing the whole-show A/B pipeline.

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
| Sections 03–11 geometry | `FUN_0040a5e7`, `FUN_0040a6e5`, `FUN_0040a84d`, `FUN_0040c877`, and related mesh routines |
| Later byte grids | `FUN_00415f2d`, `FUN_004136e6`, `FUN_00413827` |
| Procedural mesh creation | `FUN_0040cc9c` and dependent routines |

No inferred expression should be added to this file. A new formula needs its
instruction range, typed constants, operand direction, integer conversion,
and a verification target.
