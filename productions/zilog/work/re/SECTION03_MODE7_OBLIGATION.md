# Section 03 mode-7 proof obligation

Behavior:
`FUN_0040b44b` mode 7 converts the generated mesh's projected edge endpoints
to native line arguments and draws them through `FUN_00413920`.

Required facts:

- [x] producing function/site identified: dispatch test `0x0040b674` and body
  `0x0040b67d–0x0040b6f8`.
- [x] actual input layout extracted: mesh edge count at `+0x3c`, edge-pair
  pointer at `+0x40`, and projected XY pointer at `+0x44`.
- [x] constants/tables extracted mechanically: the multiplier at
  `0x0041d258` is the PE double `65536.0`; scalar intensity is `0xff`.
- [x] arithmetic and operand order established: two 32-bit vertex
  indices per edge, 8-byte XY point stride, second endpoint evaluated before
  the first, and cdecl arguments presented as `(x0,y0,x1,y1,255)`.
- [x] rounding, truncation and overflow established for finite coordinates
  whose 16.16 products fit signed 32-bit: every product passes through the
  imported `_ftol`, i.e. truncation toward zero. NaN and overflow behavior is
  deliberately outside this claim.
- [x] state and boundary behavior established: `edgeCount <= 0` draws no
  lines; otherwise the edge pointer advances by 8 bytes and the loop executes
  exactly `edgeCount` times in stored order.

Evidence record(s):
`zilog.section03.mode7`.

STOP reason, if any:
This obligation authorizes only the generic mode-7 edge renderer over the
stated finite input domain. It does not prove the generated mesh, Section 03
projection inputs/ranges, the other Section 03 mesh modes, or orchestration.
