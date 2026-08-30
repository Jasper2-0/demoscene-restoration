# x87 audit — 37 flagged of 225 functions

Treat DROPPED as un-ported until the asm has been read (METHOD.md §3).

| verdict | function | addr | x87 instrs | C float evidence |
|---|---|---|---:|---:|
| SUSPECT | FUN_0040c877 | 0040c877 | 59 | 9 |
| SUSPECT | FUN_0040cc9c | 0040cc9c | 39 | 5 |
| ftol() | FUN_00401170 | 00401170 | 985 | 411 |
| ftol() | FUN_00415f2d | 00415f2d | 180 | 8 |
| ftol() | FUN_00416322 | 00416322 | 140 | 2 |
| ftol() | FUN_0040a84d | 0040a84d | 139 | 28 |
| ftol() | FUN_0040b44b | 0040b44b | 139 | 84 |
| ftol() | FUN_0040db5c | 0040db5c | 128 | 52 |
| ftol() | FUN_0040a6e5 | 0040a6e5 | 95 | 23 |
| ftol() | FUN_004161ab | 004161ab | 88 | 2 |
| ftol() | FUN_0040d86f | 0040d86f | 84 | 35 |
| ftol() | FUN_0040d5dc | 0040d5dc | 72 | 29 |
| ftol() | FUN_0040dfa4 | 0040dfa4 | 72 | 30 |
| ftol() | FUN_004136e6 | 004136e6 | 69 | 3 |
| ftol() | FUN_0040e251 | 0040e251 | 59 | 25 |
| ftol() | FUN_0040a5e7 | 0040a5e7 | 55 | 18 |
| ftol() | FUN_00413827 | 00413827 | 45 | 2 |
| ftol() | FUN_0040bd06 | 0040bd06 | 28 | 15 |
| ftol() | FUN_0040c01b | 0040c01b | 22 | 12 |
| ftol() | FUN_0040c14f | 0040c14f | 22 | 12 |
| ftol() | FUN_0040b23b | 0040b23b | 21 | 1 |
| ftol() | FUN_0040bec7 | 0040bec7 | 20 | 12 |
| ftol() | FUN_00404d20 | 00404d20 | 18 | 9 |
| ftol() | FUN_00404b80 | 00404b80 | 16 | 2 |
| ftol() | FUN_004051f0 | 004051f0 | 15 | 3 |
| ftol() | FUN_00404ee0 | 00404ee0 | 14 | 1 |
| ftol() | FUN_0040c780 | 0040c780 | 14 | 3 |
| ftol() | FUN_00407dd5 | 00407dd5 | 12 | 3 |
| ftol() | FUN_00407ed2 | 00407ed2 | 12 | 2 |
| ftol() | FUN_00404f60 | 00404f60 | 11 | 2 |
| ftol() | FUN_00407b06 | 00407b06 | 7 | 1 |
| ftol() | FUN_00407991 | 00407991 | 6 | 1 |
| ftol() | FUN_00407086 | 00407086 | 5 | 1 |
| ftol() | FUN_00407a1f | 00407a1f | 4 | 1 |
| ftol() | FUN_0040b364 | 0040b364 | 4 | 1 |
| ftol() | FUN_0040ca2a | 0040ca2a | 4 | 4 |
| ftol() | FUN_004075e6 | 004075e6 | 3 | 8 |
