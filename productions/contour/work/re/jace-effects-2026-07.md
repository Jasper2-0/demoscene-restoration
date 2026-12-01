<!-- Imported 2026-11-30 from the demoscene-archeology sandbox (contour/jace-effects.md, commit a1026ef, 2026-07-25), unchanged but for the removal of one link. Claims here are the sandbox's analysis: treat them as HYPOTHESIS/OBSERVED until an extractor or gate in this repository reproduces them (AGENTS.md). Corrections found since are in NOTES.md. -->

Contour (The Black Lotus, 1999) -- Jace's effects, and a corrected reading of the timeline table.

Generated 2026-07-25 by disassembling contour.exe. Companion to README.md; nothing here has been merged
into that file yet. Where this document and README.md disagree, the disagreements are called out
explicitly below rather than left for the reader to spot.

METHOD
  Disassembly with capstone (x86, 32-bit) over the .text section, plus pefile for the section table.
  One thing matters more than it sounds: a plain linear sweep of .text stops at the first byte that is
  not a valid instruction, which in this binary happens at 0x40da1c -- 51,740 of 200,704 bytes, or 26%
  of the section. Everything from 0x40da1c up, which is where all of the effect code lives, is invisible
  to that sweep. Resyncing (advance one byte, retry) brings coverage to 100.0% and 71,351 instructions.
  Any conclusion below about "where the maths is" depends on having done that.

  Float constants are resolved by reading the absolute operand address in .rdata/.data. Doubles are
  stored little-endian across two dwords, so a per-dword dump shows them as pairs of denormals; they
  have to be paired to be read.


==============================================================================
1. THE TIMELINE TABLE -- 89 RECORDS, NOT 5
==============================================================================

README.md documents a timeline table of 40-byte records in .data and lists five. Those five are real.
They are not, however, the whole table: they are a static prefix, and 84 more records are written at
runtime by an init routine and are invisible to a static scan.

Record layout, confirmed instruction by instruction from the stores that build it:

    +0x00  uint32   0 in every record
    +0x04  char*    class (the coder's namespace)
    +0x08  char*    instance / part name
    +0x0c  uint32   never written
    +0x10  uint32   record kind -- 0 = create, 1 = kill, 2/3/4 = message
    +0x14  uint32   instance id
    +0x18  double   cue time in seconds
    +0x20  void*    handler, or a small message code for kind 3
    +0x24  void*    parameter block

The five static records sit at 0x438948..0x4389e8:

    class    instance    id    handler       params
    -------  ----------  ----  ------------  ---------------------------------
    bally    credit4     2     0x0041a0f0    0x438584
    bally    credit1     7     0x0041a000    0x438584
    bally    credit5     13    0x00419330    c:\todemo\data\scenes\dildo.bin
    nixfx    contlogo    60    0x00418d90    --
    nixfx    zoomer      451   0x0041d8d0    --

Two corrections to README.md's version of this table:

  * The field it reads as a "start" value is the instance id at +0x14, not a time. All five static
    records carry a cue time of 0.0 in the actual time field at +0x18. This also disposes of the open
    question about what unit the start field is in -- it is not a time in any unit.

  * credit4's handler is 0x0041a0f0, not 0x0041a9d0. The latter belongs to the unnamed record one slot
    earlier at 0x438920, so that one pairing was off by a record. The other four are correct, including
    0x00419330 paired with dildo.bin, which is the evidence README.md already cites for TimScene.

The remaining 84 records are built at runtime. An init routine at 0x401560 fills 0x438a10..0x439758
with 770 `mov dword ptr [abs], imm32/reg` stores. 0x438a10 is the next 40-byte slot after the static
five, so it is one contiguous table of 89 records. The reconstruction is safe rather than a guess
because the stores are well behaved: every target address is written exactly once (770 stores, 770
distinct addresses), nine fields per record, and every address is stride-aligned to 0x28.

Reading +0x18 as a little-endian double yields clean cue times -- 12.0, 15.5, 19.0, 51.6, 62.2, 65.3 --
running from 0 to 108.5 seconds. Values such as 51.599998474121094 are float32 literals widened to
double, so the times were authored as float.

Counting the whole table by class:

    jace     55 records
    bally    14 records
    scid     12 records
    nixfx     3 records

and the demo's shape follows: credits from 12 s to 40 s on a 3.5-second grid, contlogo at 45--51.5 s,
and Jace's effects carrying 52 s to the end.


==============================================================================
2. LOCATING EACH EFFECT
==============================================================================

README.md attributes parts to coders from three signals and notes the third is the weakest. A fourth
settles it outright: each effect's constructor registers its own class/instance name pair, so every part
can be pinned to an exact address. This only becomes visible with full .text coverage (see METHOD).

    coder    part        constructor   object size   textures it loads
    -------  ----------  ------------  -----------   ----------------------------
    Nix      zoomer      0x004186b0    --            image0a..image9a, shun, logo
    Nix      contlogo    0x00418df0    --            contourlogo-overlay-*, dildo
    Tim      TimScene    0x004193a0    --            --
    Balance  credit5     0x00419af0    148           credits/cred-thumb.jpg
    Balance  credit1     0x0041a070    --            --
    Balance  credit4     0x0041a5a0    --            --
    Balance  credit3     0x0041aa40    148           --
    Scid     Letters     0x0041c970    --            --
    Jace     rogplay     0x0041d420    1412          fx6.jpg, flare1.jpg
    Jace     flarefx     0x0041db10    172           flare8.jpg
    Jace     grid1fx     0x0041e190    580           fx8.jpg, line6.jpg
    Jace     bloem       0x0041e9f0    208           fx8.jpg
    Jace     linefx      0x0041f4e0    1504          --
    Jace     picflash    0x0041fce0    152           --
    Jace     flash       0x0041ff80    152           --

Object sizes are the argument pushed to operator new (0x4087c0) in each class's factory.

This gives the three loose texture files an owner. Note that line6.jpg belongs to grid1fx, not to
linefx, despite what the names suggest.

A caveat on counting references as a measure of authorship. README.md notes each class is "referenced
from nine to seventeen call sites". That number measures register allocation, not authorship: MSVC
hoisted the repeated string constants into registers, so "jace" is loaded once into ecx at 0x401575 and
reused for all 55 of its stores, while "scid" was re-emitted as a literal each time. A raw xref count
therefore reports 1 for jace and 12 for scid.


==============================================================================
3. JACE'S EFFECTS
==============================================================================

Jace owns 55 of the 89 timeline records and roughly 15 KB of the effect zone, more than the other four
coders together, and his parts carry the demo from 52 s to the end. What is in them is worth stating
plainly, because it is unusual for the period: where the rest of the demo plays back baked assets, three
of Jace's seven effects generate their geometry from closed-form mathematics at runtime.

The seven are built as a small C++ hierarchy. Each has a ten-entry vtable in .rdata, and the first six
slots are byte-identical across all of them (0x420d90, 0x420a40, 0x420b30, 0x420aa0, 0x420d20,
0x420d10) with slots 6--9 overridden per effect; grid1fx and linefx additionally override slots 4 and 5.
A base-class vtable with every slot pointing at the shared implementations sits at 0x4357a4.

The whole binary contains 81 fsin/fcos instructions. They are not spread evenly:

    0x405000--0x408000    ~2,300 FPU ops, ZERO transcendentals   -- the MP3 decoder; IMDCT and
                                                                    subband synthesis are all
                                                                    multiply-accumulate
    0x415000--0x421000    81 fsin/fcos                           -- the effect zone
    0x421000--0x429000    fyl2x, f2xm1, fscale, fprem, fpatan    -- the MSVC runtime's pow/exp/log/
                                                                    fmod/atan primitives, not demo code

The trig belongs almost entirely to Jace.


------------------------------------------------------------------------------
3.1  bloem -- a closed-form flower
------------------------------------------------------------------------------

Dutch for "flower", and it earns the name. The vertex generator at 0x41ec2b walks a UV grid and
evaluates a sphere with a modulated radius. Writing longitude as th = 2*pi*u and polar angle as
ph = pi*v, with u and v running 0..1 across the grid:

    R(th,ph) = ( 3 + 1.5*sin( 5*th + 0.8*pi*sin(2*ph) ) ) * ( 0.7 - 0.3*cos(4*ph) )

    x = R * sin(ph) * cos(th)
    y = R * cos(ph) * 0.8
    z = R * sin(ph) * sin(th)

The interesting term is 5*th + 0.8*pi*sin(2*ph): a carrier at five times longitude, phase-modulated by
latitude with an index of 0.8*pi. That is FM synthesis logic applied to geometry. The 5 gives five
petals; the modulation twists them as they climb toward the poles, so the flower reads as grown rather
than lathe-turned. The trailing factor is a two-lobe latitude envelope that pinches the waist.

Evaluating the formula confirms the reading: exactly five radial maxima around the equator, radius
sweeping 0.6 to 4.5, and the first petal peak drifting from 12 to 61 degrees of longitude as ph goes
from pole to equator.

The whole flower is three sines and a cosine over 208 bytes of object state. No mesh, no modeller.

The x87 stack trace this was read off, for anyone who wants to check it:

    0x41ec2b  fild [esp+24] / fidiv [esi+94]     u = i/Nu
    0x41ec3d  fild [esp+24] / fidiv [esi+98]     v = j/Nv
    0x41ec4f  fmul  pi                           A = u*pi
    0x41ec59  fmul  pi                           B = v*pi
    0x41ec6b  fadd st0,st0 / fsin                sin(2B)
    0x41ec74  fmul  qword 2.5132741928100586     * 0.8*pi          <- 4*pi/5
    0x41ec7c  fmul  10.0 / faddp                 + 10*A
    0x41ec84  fsin / fmul 1.5 / fadd 3.0         3 + 1.5*sin(10A + 0.8pi*sin(2B))
    0x41ec96  fmul 4.0 / fcos                    cos(4B)
    0x41ec9e  fmul 0.3 / fsubr 0.7               0.7 - 0.3*cos(4B)
    0x41ecaa  fmulp                              R
    0x41ecb6  fsin ... fcos                      x, y, z as above


------------------------------------------------------------------------------
3.2  rogplay -- a strange attractor
------------------------------------------------------------------------------

The loop at 0x41d651 is the Pickover attractor, iterated and emitted directly as vertices:

    x' = sin(a*y) - z*cos(b*x)
    y' = z*sin(c*x) - cos(d*y)
    z' = sin(x)

Three parameter sets are selected by a mode variable, with a contraction applied to the source point
after each step:

    mode    a       b        c        d        contraction
    ----    ----    -----    -----    -----    -----------
    0       2.24    0.43     -0.65    -2.43    0.7
    1       0.44    -0.66    0.82     2.22     1.0
    2       0.66    -0.44    0.74     2.14     0.7

The parameters live in a shared constant block at 0x435524..0x435554, stored per set as [d, c, b, a] in
ascending address order, with the 0.7 contraction at 0x435544 shared between sets 0 and 2.

Each iteration feeds its own output back as the next input (`mov eax, ecx` at 0x41d69b), so the vertex
buffer traces the attractor's orbit rather than a mesh. All three sets produce bounded orbits, with z
confined to [-1, 1] exactly as z' = sin(x) requires.

Mode 0 looks like the parameter set most commonly published for this attractor, but that is recollection
rather than something the binary states, and it should be treated as unverified.


------------------------------------------------------------------------------
3.3  grid1fx -- a standing wave
------------------------------------------------------------------------------

A parametric surface whose radius is a separable product of two travelling waves plus a noise term,
with t the effect's local time (read from [ebp+0x8c]):

    R = 100 + 50*sin(1.2*t + 8*v) * sin(0.8*t + 4*u) + 40*f(0.1*t)*sin(pi*v)

A product of two sines is the normal-mode solution for a vibrating membrane -- Chladni-figure
mathematics. The two temporal frequencies, 1.2 and 0.8, are deliberately incommensurate, so the
interference pattern never visibly repeats.

f() is a six-octave summed oscillator at 0x420820, reading six frequency coefficients from [eax+0x10]
through [eax+0x24] and accumulating scale-and-offset terms per octave. The 1/6 constants that appear
throughout grid1fx normalise that sum. It is fBm-style layering used as an animation source rather than
as a texture.


------------------------------------------------------------------------------
3.4  the remaining four
------------------------------------------------------------------------------

flarefx shares rogplay's attractor constant pool and draws flare8.jpg as sprites; it is the smallest of
the geometry effects at 172 bytes of state.

linefx, picflash and flash are plumbing by comparison -- interpolation, 1/255 colour scaling, a 0.999
per-frame decay, a pi/4 constant in picflash -- and are driven almost entirely by the parameter blocks
the timeline hands them rather than by constants of their own. linefx has only two trig sites in 2 KB
of code, against 12 in bloem.

One incidental find: the float RNG at 0x420900 is rand() divided by 30, scaled by 1/1092, times its
argument. 1092 is RAND_MAX / 30 (32767/30 = 1092.2), which is what the otherwise inexplicable constant
0.0009157509193755686 at 0x4357a0 turns out to be. bloem calls it as frand(1.0) - 0.5 for a scatter
variant selected by a mode switch alongside the flower surface.


==============================================================================
4. OPEN QUESTIONS THIS RAISES
==============================================================================

  * The instance id at +0x14 does not fully reconcile. Records of kind 3 carry ids belonging to other
    instances -- a jace/flash record holding id 22, where 22 was created as nixfx/contlogo -- and id 451
    is messaged three times but never created anywhere in the table. Either the field is an argument to
    the message rather than its target, or some instances are registered somewhere not yet found. The
    cue times and the class/instance pairs are solid; this one field is not.

  * Why are five records static and 84 built at runtime? All five statics carry a cue time of 0.0.
    Hand-authored seeds the init routine appends to, or a leftover from an earlier scheme?

  * bally/credit5 is paired with Tim's scene replayer -- handler 0x419330, parameter block
    scenes/dildo.bin. So the record labelled as one of Balance's credit parts actually runs Tim's ARSE
    replayer. Most likely the class/instance pair is a slot label rather than an author attribution in
    that record, but it is worth confirming.

  * Worth asking Jace directly, while he is reachable: is bloem's petal count and phase-modulation
    index (5 petals, 0.8*pi) something he tuned by eye, or derived? And where did the rogplay attractor
    parameter sets come from -- Pickover's book, a magazine listing, or his own search?
