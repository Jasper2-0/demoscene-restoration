# Noir3D particle system (`Noir3D::ParticleSystem`, `Noir3D::Magnet`)

Artifact: `productions/wunderbar/work/unpacked/wunderbar/BH04 wunderbar.exe` (sha256 `2b6716f4…4500`).
Source file per assert strings: `.\N3D_ParticleSystem.cpp`. Code range **0x5b34b0–0x5b6fd0** plus
container helpers to ~0x5b9500 (Magnet 0x5b34b0–0x5b3a40, ParticleSystem 0x5b3a40–0x5b6a60,
`Particle` accessors 0x5b6ad0–0x5b6d20). Manager: 0x62d530 (create), 0x62d910 (update), 0x62d990 (render).

Status words as in `AGENTS.md`. "Listing" = `re.py fn … all` (objdump). All constants were read with
`re.py f32` or are immediates quoted from the listing.

Investigator output only. No port code was written. The decode/replay scripts used for the numeric
checks in §8 were throwaway (session scratchpad) and are not in the repo; §8 says exactly what they
computed so the checks can be rebuilt as a gate.

---

## 0. Summary of what a port must reproduce

1. One particle system exists in the whole demo (OBSERVED: one `Allocating 5000 particles` /
   `Adding particlesystem: Smoke` in each of three run logs): the UglyObject "Smoke" system.
2. `update(now)` is called by the scene update, which only runs while an effect's frame function calls
   it. `now` is the **engine timer's float32 seconds**, not the effect's local time.
3. `dt = now − lastTime`, and `lastTime` starts at **0.0**, so the first update takes one step of
   `dt = now` and emits `trunc(500·now·rate)` particles at once (PROVEN + reproduced in three recordings).
4. Emission count is `trunc(500.0 · dt · EmissionRate)` per update. **There is no fractional
   accumulator**: the remainder is dropped every frame, so emission is frame-rate dependent.
5. Each emitted particle consumes exactly **8 CRT `rand()` draws** in a fixed order (§4). The stream is
   the C runtime's per-thread LCG, seeded once by `srand(255362)` in the ParticleMorpher constructor.
6. Newly emitted particles are integrated in the same call with the full `dt`.
7. Two parameters do not do what their names say (both PROVEN from the listing, both reproduced):
   initial speed is `rand(Speed, SpeedVariance)` and initial energy is
   `rand(Energy − EnergyVariance, 2·EnergyVariance)`.

---

## 1. Object layouts

### 1.1 `Particle` (0x28 bytes) — PROVEN

`FUN_005b4470` allocates `n * 0x28` bytes (`5b454f: imul edx, edx, 0x28`) and default-constructs each
with `FUN_005b6ad0`.

| off | type | meaning | how known |
|---|---|---|---|
| +0x00 | Vec3 | position (world space) | set `5b6b20`, get `5b6c20`; written to the POSITION stream |
| +0x0c | Vec3 | velocity | set `5b6b40`, get `5b6c40` |
| +0x18 | f32 | energy = remaining life, seconds | set `5b6b60`, get `5b6c60`; decremented by dt, kill test |
| +0x1c | f32 | size | set `5b6b80`, get `5b6c80`; written to the BLENDWEIGHT stream = shader `particleSize` |
| +0x20 | f32 | rotation angle, radians | set `5b6ba0`, get `5b6ca0`; written to BLENDINDICES = shader `rotation` |
| +0x24 | f32 | angular speed, rad/s | set `5b6bc0`, get `5b6cc0` |

Default ctor `5b6ad0`: position = velocity = (0,0,0) (copies of the static zero vector `0x8a0418`),
+0x18 = +0x1c = +0x20 = 0. **+0x24 is not initialised by the ctor** (debug heap fill until first emit).

### 1.2 `ParticleSystem` (0x204 bytes: `operator new(0x204)` at `62d530`) — PROVEN unless noted

Base class is the scene-node class constructed by `FUN_005a3050` (vtable `0x7b53e8`, 14 slots;
+0x0c `5b5010` serialize, +0x14 `5b5600` deserialize). Node members used here: `+0x89` node matrix
(16 floats; getter `FUN_0058f120` returns `this + 0x89` — yes, an odd offset, the listing has
`5b5d98: add ecx, 0x89`), `+0x24` bool tested by `FUN_005a3900`.

| off | type | meaning | setter / getter | ctor default |
|---|---|---|---|---|
| +0x124 | smart ptr | geometry ("ParticleSystem_<name>") | get `5b4610` | created in ctor |
| +0x12c | smart ptr | (ctor `53db10`) not read | – | – |
| +0x134 | vector<Particle*> | allocated blocks (freed in dtor `5b4330`) | – | one block of 5000 |
| +0x144 | std::list<Particle*> | **live** particles, in emission order | – | empty |
| +0x150 | int | live count (see §3.6 for a leak) | – | 0 |
| +0x154 | std::list<Particle*> | **dead** pool (`m_deadParticles`, assert string) | – | 5000 entries |
| +0x160 | std::list<Magnet*> | magnets | add `5b4cc0`, remove `5b4ce0` | empty |
| +0x16c | vector<Plane> | collision planes | add `5b4d70`, count `5b4d90` | empty |
| +0x17c | vector<Plane> | cull planes | add `5b4ec0`, count `5b4ee0` | empty |
| +0x18c | 4 bytes | set `5b4790` / get `5b47b0`; only caller is the scene-file loader `5cb090`. Not used by update. UNKNOWN meaning | | not set in ctor |
| +0x190 | 4 bytes | set `5b47d0` / get `5b47f0`; same | | not set in ctor |
| +0x194 | Vec3 | `Position` (emitter, node-local) | `5b4810` / `5b4830` | (0,0,0) |
| +0x1a0 | Vec3 | `WindVelocity` | `5b4b10` / `5b4b30` | (0,0,0) |
| +0x1ac | Color4f rgba | `Color` | `5b4c20` / `5b4c40` | copy of `0x8a8fac` = (1,1,0,1) |
| +0x1bc | Color4f rgba | `FadeColor` | `5b4c70` / `5b4c90` | copy of `0x8a0404` = (0,0,0,1) |
| +0x1cc | f32 | `Speed` | `5b4860` / `5b48a0` | 100.0 (0x42c80000) |
| +0x1d0 | f32 | `SpeedVariance` | `5b4880` / `5b48c0` | 20.0 (0x41a00000) |
| +0x1d4 | f32 | `AngularVariance` | `5b4960` / `5b4980` | 0.25 (0x3e800000) |
| +0x1d8 | f32 | `EmissionRate` | `5b4b60` / `5b4b80` | 1.0 (0x3f800000) |
| +0x1dc | f32 | `Size` | `5b49e0` / `5b4a50` | 0.2 (0x3e4ccccd) |
| +0x1e0 | f32 | `SizeVariance` | `5b4a20` / `5b4a70` | 0.1 (0x3dcccccd) |
| +0x1e4 | f32 | `Energy` | `5b4a90` / `5b4ad0` | 1.0 (0x3f800000) |
| +0x1e8 | f32 | `EnergyVariance` | `5b4ab0` / `5b4af0` | 0.5 (0x3f000000) |
| +0x1ec | f32 | `WeightVariance` | `5b49a0` / `5b49c0` | 0.25 (0x3e800000) |
| +0x1f0 | f32 | `Friction` | `5b4be0` / `5b4c00` | 0.7 (0x3f333333) |
| +0x1f4 | f32 | last update time (engine seconds); `< 0` = paused | `5b5f00` / `5b5f20` | −1.0 at `5b3b9f`, then **0.0** at `5b42f1` |
| +0x1f8 | f32 | angular speed (not serialized; no name in image) | `5b48e0` / `5b4900` | 0.0 |
| +0x1fc | f32 | angular speed variance (not serialized) | `5b4920` / `5b4940` | 2.0 (0x40000000) |
| +0x200 | f32 | `Gravity` | `5b4ba0` / `5b4bc0` | 10.8 (0x412ccccd) |

Names in quotes are the attribute strings the serializer `5b5010` writes for that member, in this
order: `Name`, `Position`(+0x194), `EmissionRate`(+0x1d8), `Size`(+0x1dc), `SizeVariance`(+0x1e0),
`Energy`(+0x1e4), `EnergyVariance`(+0x1e8), `Speed`(+0x1cc), `SpeedVariance`(+0x1d0),
`Friction`(+0x1f0), `AngularVariance`(+0x1d4), `WeightVariance`(+0x1ec), `WindVelocity`(+0x1a0),
`Gravity`(+0x200), `Color`(+0x1ac), `FadeColor`(+0x1bc), `CollisionPlane`*, `CullPlane`*, `Texture`.
The names are PROVEN as names; what each member actually does is in §3–§4 and in two cases differs.
`WeightVariance` has a string reference only in the serializer (`0x5b530b`), none in the
deserializer `5b5600` — it is written but apparently not read back (deserializer body NOT READ).

Static vectors/colours used (each initialised by a static constructor; all 69 initialiser sites for
the four vectors were tallied mechanically and agree):

| address | value | evidence |
|---|---|---|
| `0x8a0418` | Vec3 (0,0,0) | 32 sites, all `push 0;push 0;push 0` → `53cfb0` |
| `0x8a0428` | Vec3 (1,0,0) | 30 sites `push 0;push 0;push 0x3f800000` (last push = x) |
| `0x8a0438` | Vec3 (0,1,0) | 4 sites `push 0;push 0x3f800000;push 0` |
| `0x8a8fbc` | Vec3 (0,0,1) | 1 site `774ab3: push 0x3f800000;push 0;push 0` |
| `0x8a964c` | f32 2π | `FUN_00773c40`: `[0x7b1554]=2.0 * [0x7b5380]=3.1415927` |
| `0x8a8fac` | Color (1,1,0,1) | `774a33`: pushes 1.0, 0, 1.0, 1.0 (last push = r) → `53cea0` |
| `0x8a0404` | Color (0,0,0,1) | `765673`: pushes 1.0, 0, 0, 0 |
| `0x8a5bb8` | Matrix4f identity | `76dd73…76dd9f`: 16 pushes, 1.0 on the diagonal → `591ed0` |

### 1.3 Setters with side effects — PROVEN

`FUN_00547190(a, b)` is **min**: `fld a; fcomp b; test ah,5; jp → return b` else return a
(returns `a` iff `a < b`).

```
5b49e0 setSize(x):          [this+0x1dc] = x;  [this+0x1e0] = min([this+0x1dc], [this+0x1e0])
5b4a20 setSizeVariance(x):  [this+0x1e0] = min([this+0x1dc], x)
```
```
5b4a27: mov eax,[ebp+0x8] ; push eax          ; b = x
5b4a2e: mov edx,[ecx+0x1dc] ; push edx        ; a = size
5b4a35: call 547190 ; fstp dword ptr [eax+0x1e0]
```
So call order matters. UglyObject calls `setSizeVariance(0.9)` while Size is still the default 0.2
→ SizeVariance = 0.2; later `setSize(4.0)` → Size 4.0, SizeVariance min(4.0, 0.2) = **0.2**.
Reproduced: recorded sizes lie in [3.8037, 4.1983] (§8).

All other setters are plain stores.

### 1.4 `Magnet` — PROVEN (layout), demo use: none found

vtable `0x7b538c`. ctor `5b34b0(ParticleSystem smart ptr)`; +0x124 smart ptr to its particle system,
`+0x12c` `Strength` (set `5b3640`/get `5b3660`), `+0x130` `LinearAttenuation` (`5b3680`/`5b36a0`),
`+0x134` `SquaredAttenuation` (`5b36c0`/`5b36e0`); all three 0 in the ctor (`param_1[0x4b..0x4d]=0`).
The ctor and the deserializer `5b3880` register the magnet with the system (`5b4cc0`); the dtor
`5b3570` unregisters (`5b4ce0`). Serialized attributes: `ParticleSystem`, `Strength`,
`LinearAttenuation`, `SquaredAttenuation`. Only callers of the ctor/deserializer are scene
factory/loader paths (`59a500`, loader); the string `Magnet` does not occur in the run logs, and the
integration check in §8 fits with zero magnet acceleration. Whether any scene file in the demo
instantiates one: not exhaustively checked (UNKNOWN, see §9).

### 1.5 `Plane` (0x10 bytes) — PROVEN

+0 Vec3 normal (`5b6be0`), +0xc f32 d. `5b6c00` distance(p) = `(n.x*p.x + n.y*p.y) + n.z*p.z − d`
(`554800` dot in x,y,z order, then `5b6c16: fsub dword ptr [ecx+0xc]`).

---

## 2. Construction — `FUN_005b3a40` (PROVEN)

In order:

1. Base ctor, vtable, containers, `Position` = `WindVelocity` = 0, `Color`/`FadeColor` defaults,
   `[+0x1f4] = −1.0`.
2. Geometry named `"ParticleSystem_" + name` created through the renderer (`57c180` → `580550`), stored
   at +0x124.
3. Streams enabled: `54f0e0(0xc22)` (= `54edf0(0xc22, 1)`) then `54edf0(0x81, 0)`. In `54edf0` each bit
   creates one stream: 0x1 indices(+0x2c), 0x2 positions(+0x44), 0x20 (+0x64) colours, 0x80 texCoords
   (+0x6c), 0x400 (+0xac) and 0x800 (+0xec) two float streams. So the per-frame streams
   (positions, colours, size, angle) are created with flag 1 and the constant ones (indices, texCoords)
   with flag 0. Meaning of the flag (dynamic buffer?) is a HYPOTHESIS; not read.
4. **Indices** (`54fe00`, resized to 0x15f90 = 90000): for `i` in 0..14999, six uint16:
   `4i, 4i+1, 4i+2, 4i, 4i+2, 4i+3`.
   ```
   5b3cb5: cmp dword ptr [ebp-0x24], 0x3a98      ; 15000
   5b3cdc: mov ecx,[ebp-0x24] ; shl ecx,2        ; 4i
   5b3d10: lea ecx,[4*ecx+0x1]                   ; 4i+1
   5b3d45: lea ecx,[4*edx+0x2]                   ; 4i+2
   5b3d77: mov ecx,[ebp-0x24] ; shl ecx,2        ; 4i
   5b3dab: lea ecx,[4*eax+0x2]                   ; 4i+2
   5b3de0: lea ecx,[4*ecx+0x3]                   ; 4i+3
   ```
5. **TexCoords** (`550500(0)`, resized to 0xea60 = 60000): per particle four Vec2 (u,v):
   `(0,0), (1,0), (1,1), (0,1)`. (`53dc50(u, v)`, last push = u:
   `5b3e77: push 0;push 0` / `5b3eb6: push 0;push 0x3f800000` / `5b3ef8: push 1.0;push 1.0` /
   `5b3f3d: push 0x3f800000;push 0`.)
6. Vertex count set to 60000 (`54ea40`), primitive count 30000 (`553070`), then positions, colours and
   the two float streams resized to 60000.
7. Material: a new material object from shader program **"Particle"** (`5b409d`, `5b4121`), texture
   stage 0 = `particle01.jpg` (`5b41ab`). `5b4650` replaces the stage-0 texture (UglyObject:
   `particle04.jpg`), `5b4700` reads it.
8. `WindVelocity = (0,0,0)`, then the scalar defaults of §1.2, then `FUN_005b4470(5000)` (logs
   `Allocating 5000 particles`, pushes the 5000 pointers onto the dead list in address order, records
   the block), then **`[+0x1f4] = 0.0`**:
   ```
   5b42db: push 0x1388
   5b42e6: call 5b4470
   5b42f1: mov dword ptr [edx+0x1f4], 0x0
   ```

Shader program registration (ShaderManager, `0x61c53d…0x61c779`, PROVEN from the string pushes and
confirmed by the run log lines 182–191): `"Particle"` = `Particle.psh` + `Particle.vsh`;
`"Particle2"` = `Particle.psh` + `Particle2.vsh`.

---

## 3. Per-frame update — `FUN_005b5f40(this, float now)`

### 3.1 Who calls it and with what time — PROVEN

```
62d919: call 57c100          ; engine timer object (Renderer singleton, member +0x14)
62d920: call 615240          ; fld dword ptr [timer+8]  -> float32 seconds
62d925: fstp dword ptr [ebp-0x4]
...                           ; for each system in the list at [[manager]+0xc]:
62d964: mov edx,[ebp-0x4] ; push edx
62d979: call 5b5f40
```
`FUN_0062d910` (particle-system manager update) is called from the scene update `FUN_0059c660`,
which is called from effect frame functions (`531418`, `531b81`, `5323e2`, `532d89`, `533d30`,
`534799`, `535d98`, `536e4b`, `537b4f`, `53814e`, `538d17`). So a system is advanced only on frames
where an effect updates the scene that owns it, and the time is the engine timer's seconds, **not** a
value passed by the effect.

`FUN_005b5f00` (`[+0x1f4] = engine timer seconds`, i.e. "restart without a burst") and
`FUN_005b5f20` (`[+0x1f4] = −1.0`, "pause") exist but **have no callers** in the image (`re.py xref`
finds only their thunks, and neither is in a vtable). So `[+0x1f4]` is only ever the ctor's 0.0 and
then the previous `now`.

How the engine timer relates to show time is outside this subsystem. OBSERVED: in the three
recordings the first update's `dt` equals the start jump exactly (4.0, 24.0, 32.0 s; §8).

### 3.2 Guard, dt, damping, emission count — PROVEN

```
5b5f55: fld  dword ptr [eax+0x1f4]
5b5f5b: fcomp dword ptr [0x7b1b70]        ; 0.0
5b5f61: fnstsw ax ; test ah,0x5 ; jp 5b5f6d ; jmp 5b6a4f(return)
```
Runs iff `lastTime >= 0` (C0 clear). If it does not run, **nothing** happens, including the vertex
rebuild.

```
5b5f83: fld  dword ptr [ebp+0x8]          ; now
5b5f86: fsub dword ptr [ecx+0x1f4]        ; now - lastTime
5b5f8c: fstp dword ptr [ebp-0x20]         ; dt (float32)
5b5f95: mov eax,[ebp+0x8] ; mov [edx+0x1f4],eax     ; lastTime = now
5b5f9e: mov ecx,[ebp-0x20] ; push ecx     ; arg2 = dt
5b5fa8: fld  dword ptr [0x7b130c]         ; 1.0
5b5fae: fsub dword ptr [edx+0x1f0]        ; 1.0 - Friction
5b5fb4: push ecx ; fstp dword ptr [esp]   ; arg1
5b5fb8: call 53c890                       ; -> 53c8b0 -> _pow((double)a,(double)b)
5b5fc0: fstp dword ptr [ebp-0x8]          ; damp (float32)
5b5fc3: fld  dword ptr [0x7b55a8]         ; 500.0
5b5fc9: fmul dword ptr [ebp-0x20]         ; * dt
5b5fd2: fmul dword ptr [eax+0x1d8]        ; * EmissionRate
5b5fd8: call 6bfc9c                       ; _ftol2: truncate toward zero
5b5fdd: mov  dword ptr [ebp-0x54], eax    ; newParticles
5b5fe0: cmp ..,0 ; jge ; assert "0<=newParticles" line 599
```

```
dt   = f32(now - lastTime);  lastTime = now
damp = f32(pow(f64(f32(1.0 - Friction)), f64(dt)))
newParticles = trunc((500.0 * dt) * EmissionRate)        // [0x7b55a8] = 500.0
for i in 0..newParticles-1: emit()                       // §4
```

- No fractional accumulation. `lastTime` always becomes `now`; the dropped fraction is gone.
- `FUN_006bfc9c` is the CRT `_ftol2` (fistp, then a correction toward zero; listing read).
- Very large step: nothing clamps `dt`. `newParticles` grows linearly; the pool grows by 1000 whenever
  it is empty (§4 step 0), so the count is unbounded; all of them are integrated once with the big
  `dt` (and most die at once when `dt` exceeds their energy). Only the first 15000 live particles are
  drawn (§5). A negative `dt` trips the assert in a debug build.
- With the ctor's `lastTime = 0.0`, the first update is such a step: `dt = now`.

### 3.3 Per-particle loop — PROVEN

Iterates the live list from begin to end; particles emitted in §3.2 this very call are at the tail
and are processed too, with the same `dt`.

```
for each p in live (list order):
    accel = (0,0,0)                                  // 5b6072: copy of 0x8a0418
    if !( (p.energy - dt) > 0 ):                     // kill
        erase p from live; push_back p on dead; liveCount -= 1; continue
    p.energy = p.energy - dt
    p.angle  = p.angularSpeed * dt + p.angle
    for each magnet m in +0x160:  (§3.4)   accel += ...
    p.velocity = ((p.velocity + dt * (accel + WindVelocity)) * damp)
    p.velocity = p.velocity - ((0,1,0) * dt) * Gravity
    p.position = p.position + p.velocity * dt
    for each collision plane (§3.5)
    for each cull plane (§3.6)
```

Kill test and the two scalar updates:
```
5b6082: call 5b6c60            ; fld p.energy
5b6087: fsub dword ptr [ebp-0x20]       ; energy - dt
5b608a: fcomp dword ptr [0x7b1b70]      ; vs 0.0
5b6090: fnstsw ax ; test ah,0x41 ; jp 5b60fc   ; taken (alive) iff (energy-dt) > 0
...
5b60ff: call 5b6c60 ; fsub dword ptr [ebp-0x20] ; -> 5b6b60     ; energy = energy - dt
5b6116: call 5b6ca0 ; fstp [ebp-0x27c]          ; angle
5b6124: call 5b6cc0                             ; angularSpeed
5b6129: fmul dword ptr [ebp-0x20]               ; * dt
5b612c: fadd dword ptr [ebp-0x27c]              ; + angle  -> 5b6ba0
```

Velocity and position (vector helpers: `53d140(a,out,b)` = a+b, `53d1e0(a,out,b)` = a−b,
`53d2b0(a,out,s)` = each component `s * a.c`, `545af0(out,s,v)` = same as `v*s`; every one is three
independent float32 operations):
```
5b6283: mov ecx,[ebp-0x8] ; push ecx        ; damp
5b6294: add eax,0x1a0 ; push eax            ; &WindVelocity
5b62a1: lea ecx,[ebp-0x60] ; call 53d140    ; accel + wind
5b62aa: mov edx,[ebp-0x20] ; push edx       ; dt
5b62b5: call 545af0                         ; dt * (accel + wind)
5b62cc: mov ecx,[ebp-0x6c] ; call 5b6c40    ; p.velocity
5b62d6: call 53d140                         ; velocity + dt*(accel+wind)
5b62dd: call 53d2b0                         ; * damp
5b62e6: call 5b6b40                         ; store velocity
5b62f1: mov ecx,[eax+0x200] ; push ecx      ; Gravity
5b62ff: push 0x8a0438                       ; (0,1,0)
5b6304: mov eax,[ebp-0x20] ; push eax       ; dt
5b630f: call 545af0                         ; (0,1,0) * dt
5b6319: call 53d2b0                         ; * Gravity
5b6330: call 5b6c40 ; 5b6337: call 53d1e0   ; velocity - that
5b6340: call 5b6b40                         ; store velocity
5b6345: mov ecx,[ebp-0x20] ; push ecx       ; dt
5b635a: call 5b6c40 ; 5b6361: call 53d2b0   ; velocity * dt   (the NEW velocity)
5b6378: call 5b6c20 ; 5b637f: call 53d140   ; position + velocity*dt
5b6388: call 5b6b20                         ; store position
```
Component-level (each line one float32 op, in this order):
```
t   = dt * (accel.c + wind.c)
v.c = damp * (v.c + t)
v.c = v.c - Gravity * (dt * Y.c)          // Y = (0,1,0): only y changes (x,z subtract 0)
p.c = p.c + dt * v.c
```
Positive `Gravity` pulls toward −Y. UglyObject sets −10, so its smoke accelerates upward.

`pow` is the C runtime's double `pow`; bit-exact reproduction in JS is not guaranteed by
`Math.pow` (see §9).

### 3.4 Magnets — PROVEN (not exercised by any recording)

For each magnet `m` whose node bool `[m+0x24]` (`5a3900`) is non-zero:
```
d      = translation(m.nodeMatrix) - p.position      // 592740: floats at matrix +0x30,+0x34,+0x38
len    = sqrt((d.x*d.x + d.y*d.y) + d.z*d.z)         // 53d0b0, called twice
distSq = len * len
s      = sqrt(distSq)                                 // 53c820
f      = m.Strength / ((1.0 - s * m.LinearAttenuation) + distSq * m.SquaredAttenuation)
accel += d * f                                        // d is NOT normalised
```
```
5b61d2: call 592740 ; 5b61d9: call 53d1e0     ; magnetPos - particlePos
5b61ea: call 53d0b0 ; fstp [ebp-0x280]
5b61f8: call 53d0b0 ; fmul dword ptr [ebp-0x280] ; fstp [ebp-0x28]     ; distSq
5b6210: call 5b36a0 ; fstp [ebp-0x48]          ; LinearAttenuation
5b6222: call 5b36e0 ; fstp [ebp-0xc]           ; SquaredAttenuation
5b6234: call 5b3660 ; fstp [ebp-0x284]         ; Strength
5b6243: call 53c820                            ; sqrt(distSq)
5b624b: fmul  dword ptr [ebp-0x48]             ; * lin
5b624e: fsubr dword ptr [0x7b130c]             ; 1.0 - (that)
5b6254: fld   dword ptr [ebp-0x28]
5b6257: fmul  dword ptr [ebp-0xc]              ; distSq * sq
5b625a: faddp st(1), st
5b625c: fdivr dword ptr [ebp-0x284]            ; Strength / (...)
5b6270: call 53d2b0 ; 5b6279: call 53d180      ; accel += d * f
```
Note the sign: the linear term is **subtracted** (`fsubr`), as read.

### 3.5 Collision planes — PROVEN (not exercised by any recording)

For each plane in +0x16c, using the already-updated position:
```
dist = plane.distance(p.position)
if p.size > dist:                                   // skip when size <= dist
    v' = p.velocity - ((p.velocity ⊙ n) * 2.0) ⊙ n  // ⊙ = COMPONENT-WISE product (5b76c0), not a dot
    p.velocity = v'
    p.position = p.position + n * (p.size - dist)
```
```
5b63f2: call 5b6c00 ; fst [ebp-0x28] ; fstp [ebp-0x288]   ; dist
5b6403: call 5b6c80                                        ; size
5b6408: fcomp dword ptr [ebp-0x288] ; fnstsw ax ; test ah,0x41 ; jne 5b6522(skip)
5b645f: call 5b6c40 ; 5b6466: call 5b6d20     ; velocity ⊙ n
5b646c: push 0x40000000 ; call 545af0         ; * 2.0
5b6482: call 5b6d20                           ; ⊙ n
5b6499: call 5b6c40 ; 5b64a0: call 53d1e0     ; velocity - that
5b64ce: call 5b6c80 ; fsub dword ptr [ebp-0x28]          ; size - dist
5b64e1: call 545af0                           ; n * (size - dist)
5b64fb: call 5b6c20 ; 5b6502: call 53d140     ; position + that
```
`5b76c0` is `a.c = a.c * b.c` per component — so this "reflection" is `v.c − 2·v.c·n.c²` per axis,
which equals a true reflection only for axis-aligned normals.

### 3.6 Cull planes — PROVEN (not exercised)

After the collision loop, for each plane in +0x17c: `if p.size > plane.distance(p.position)` → erase
`p` from live, push_back on dead, stop testing planes. **The live count at +0x150 is not decremented
on this path** (`5b65c2…5b65f3` has no write to +0x150, unlike `5b60dc…5b60f1`). The count is not
read by the update or the vertex build, so this only affects whoever reads +0x150 (not traced).

---

## 4. Emission — `FUN_005b5b90(this)`; randomness

### 4.1 The random source — PROVEN

`FUN_0053c050(a, b)` (cdecl, last push = `a`):
```
53c054: call 6bffd0                 ; CRT rand()
53c059: mov [ebp-0x4],eax ; fild dword ptr [ebp-0x4]
53c05f: fdiv dword ptr [0x7b14e8]   ; / 32767.0
53c065: fld  dword ptr [ebp+0xc]    ; b
53c068: fsub dword ptr [ebp+0x8]    ; b - a
53c06b: fmulp st(1), st
53c06d: fadd dword ptr [ebp+0x8]    ; + a
```
`randRange(a, b) = ((b − a) * (rand() / 32767.0)) + a`, both ends inclusive.

`rand` at `0x6bffd0` is the standard MSVC LCG on the per-thread `_holdrand` (`_getptd()+0x14`):
```
6bffdf: mov ecx,[eax+0x14]
6bffe2: imul ecx,ecx,0x343fd        ; 214013
6bffe8: add ecx,0x269ec3            ; 2531011
6bfff1: mov [edx+0x14],ecx
6bfffa: shr eax,0x10 ; and eax,0x7fff
```
`srand` at `0x6bffb0` (`mov [eax+0x14], arg`). `_initptd` sets `_holdrand = 1`.

**Every `srand` call in the image:** one. `srand` has one caller, the wrapper `FUN_0053c030`, which
has one caller:
```
530b85: push 0x3e582                ; 255362
530b8a: call 53c030                 ; srand(255362)
```
in `FUN_005302c0`, the `S404::ParticleMorpher` constructor (constructed once, at `54c8c6`, with
count `0x1388` = 5000).

**Every `rand` consumer in the image:** `rand` has two callers: `FUN_0053c050` (above; called from
the ParticleMorpher ctor ×6 sites and from emit ×8 sites — nothing else) and `FUN_005bca60`
(`(rand() mod 32768) / 32768.0` (`[0x7b5920]`), used by `FUN_005bca90`, a function that builds a
value named `"random"`; it has no direct caller — reached only indirectly, not traced).

Stream position: the ParticleMorpher ctor draws `6 × 5000 = 30000` values right after seeding
(two loops of 5000, three `randRange(−200, 200)` each, `[0x43480000]`). OBSERVED in all three
recordings: the Smoke system's first emitted particle starts exactly 30000 draws after
`srand(255362)`, and nothing else consumed the stream between consecutive particles (§8). So in
these runs the particle system's k-th particle uses draws `30000 + 8k … 30000 + 8k + 7` (0-based)
of the stream seeded with 255362.

### 4.2 Emit one particle — PROVEN, order of draws verified in §8

```
0. if dead.empty(): allocate(1000)          // 5b5bb7: push 0x3e8 ; call 5b4470
   assert !dead.empty()                      // line 548
   p = dead.front(); dead.pop_front()

1. r1 = randRange(-WeightVariance,  +WeightVariance)       // draw 1
   dir   = ((0,0,1) * 0.2) * r1
2. r2 = randRange(-AngularVariance, +AngularVariance)      // draw 2
   dir  += ((1,0,0) * 0.2) * r2
3. r3 = randRange(-AngularVariance, +AngularVariance)      // draw 3
   dir  += (0, r3, 0) * 0.2
   normalize(dir)          // len = sqrt((x*x + y*y) + z*z); if len > 0: f = 1.0/len; c = f*c
4. r4 = randRange(Speed, SpeedVariance)                    // draw 4   (sic: a=Speed, b=SpeedVariance)
   dir  = dir * r4
   p.velocity = dir
   p.position = xyz of (Position.x, Position.y, Position.z, 1.0) * nodeMatrix   // §4.3
5. p.size   = randRange(Size - SizeVariance, Size + SizeVariance)          // draw 5
6. p.energy = randRange(Energy - EnergyVariance, EnergyVariance + EnergyVariance)   // draw 6 (sic)
7. p.angle  = randRange(0, 2π)                              // draw 7,  2π = [0x8a964c]
8. p.angularSpeed = randRange([+0x1f8] - [+0x1fc], [+0x1f8] + [+0x1fc])   // draw 8
   live.push_back(p); liveCount += 1
```
So `dir` before normalisation is `(0.2·r2, 0.2·r3, 0.2·r1)`: x and y come from AngularVariance, z
from WeightVariance. The constant is `0.2 (0x3e4ccccd)`. If all three are 0 the vector is left
unnormalised (zero velocity).

Draws 1–3 (each `53d2b0` is `s * component`):
```
5b5c2b: mov edx,[ecx+0x1ec] ; push edx          ; b = +WeightVariance
5b5c38: fld dword ptr [eax+0x1ec] ; fchs        ; a = -WeightVariance
5b5c40: push ecx ; fstp dword ptr [esp]
5b5c44: call 53c050
5b5c49: add esp,4 ; fstp dword ptr [esp]        ; r1 becomes the scalar argument
5b5c53: push 0x3e4ccccd                         ; 0.2
5b5c5c: mov ecx,0x8a8fbc ; call 53d2b0          ; (0,0,1) * 0.2
5b5c66: mov ecx,eax      ; call 53d2b0          ; * r1
5b5c71: call 53d100                             ; dir = ...
5b5c7c: mov ecx,[eax+0x1d4] ... fld [edx+0x1d4] ; fchs ... call 53c050     ; r2
5b5ca4: push 0x3e4ccccd
5b5cad: mov ecx,0x8a0428 ; call 53d2b0 ; call 53d2b0 ; 5b5cc2: call 53d180 ; dir += (1,0,0)*0.2*r2
5b5cc7: push 0x0                                ; z = 0
5b5ccf: mov eax,[edx+0x1d4] ... fchs ... call 53c050 ; fstp [esp]          ; y = r3
5b5cf3: push 0x0                                ; x = 0
5b5cf8: call 53cfb0                             ; Vec3(0, r3, 0)
5b5cfe: push 0x3e4ccccd ; 5b5d07: call 545af0   ; * 0.2
5b5d13: call 53d180                             ; dir +=
5b5d1b: call 53d030                             ; normalize
```
Draw 4 — the argument order is the finding:
```
5b5d26: mov ecx,[eax+0x1d0] ; push ecx          ; b = SpeedVariance   (pushed first = 2nd arg)
5b5d33: mov eax,[edx+0x1cc] ; push eax          ; a = Speed
5b5d3a: call 53c050
5b5d48: call 53f1c0                             ; dir *= r4
5b5d54: call 5b6b40                             ; p.velocity = dir
```
i.e. speed is uniform between `Speed` and `SpeedVariance` (defaults: between 100 and 20; UglyObject:
between 10 and the default 20).

Draws 5, 6, 8 (`b` is computed and pushed first, then `a`):
```
5b5dcf: fld [eax+0x1dc] ; fadd [ecx+0x1e0] ; push/fstp      ; b = Size + SizeVariance
5b5deb: fld [edx+0x1dc] ; fsub [eax+0x1e0] ; push/fstp      ; a = Size - SizeVariance
5b5dfb: call 53c050 ; ... 5b5e09: call 5b6b80                ; p.size
5b5e1a: fld [ecx+0x1e8] ; fadd [edx+0x1e8] ; push/fstp      ; b = EnergyVariance + EnergyVariance
5b5e36: fld [eax+0x1e4] ; fsub [ecx+0x1e8] ; push/fstp      ; a = Energy - EnergyVariance
5b5e46: call 53c050 ; ... 5b5e54: call 5b6b60                ; p.energy
5b5e59: mov edx,[0x8a964c] ; push edx ; push 0x0             ; b = 2π, a = 0
5b5e62: call 53c050 ; ... 5b5e70: call 5b6ba0                ; p.angle
5b5e81: fld [eax+0x1f8] ; fadd [ecx+0x1fc]                   ; b
5b5e9d: fld [edx+0x1f8] ; fsub [eax+0x1fc]                   ; a
5b5ead: call 53c050 ; ... 5b5ebb: call 5b6bc0                ; p.angularSpeed
```
The energy upper bound reads `+0x1e8` twice (`5b5e1a`/`5b5e20`), not `+0x1e4 + +0x1e8`. For
UglyObject (Energy 20, EnergyVariance 0.5) the lifetime is uniform between 19.5 and 1.0 seconds,
not 19.5–20.5. Reproduced in §8.

### 4.3 Emission position — PROVEN (formula), node-matrix semantics partly UNKNOWN

`54a880` builds Vec4 `(Position.x, Position.y, Position.z, 1.0)`; `592b50` on the node matrix at
`this+0x89` returns, for j = 0..3, `dot4(column j of M, v)` where column j is
`(M[0+j], M[4+j], M[8+j], M[12+j])` and `dot4 = ((a0*b0 + a1*b1) + a2*b2) + a3*b3` (`592f00`).
With the engine's row-vector convention this is `v · M`. The xyz of the result is stored
(`5b5da3…5b5dbe`); w is dropped. Particles therefore live in the space `M` maps to and are drawn
with an identity world matrix (§5.3). Whether `this+0x89` is the node's local or accumulated world
matrix was not read (it is the matrix other code passes to the renderer's set-world-matrix,
`5aecf0`). In the recordings it is indistinguishable from identity translation (emitter at the
origin to 1e-5).

---

## 5. Vertex building and drawing

### 5.1 Vertex build — second half of `FUN_005b5f40` (PROVEN; layout verified against bytes, §8)

Runs every update call that passed the guard, after the particle loop:

```
pos   = geometry.positions data   (5500e0 → 53dd10)     // 12 bytes per vertex
col   = geometry.colours data     (550280 → 53de40)     // u32 per vertex
sizeS = geometry float stream A   (5505e0(0) → 5b7450)  // f32 per vertex
angS  = geometry float stream B   (5506c0(0) → 5b7450)  // f32 per vertex
n = 0
for each p in live (list order = emission order, oldest first):
    pos[4n .. 4n+3]   = p.position            (four identical copies)
    sizeS[4n .. 4n+3] = p.size
    angS[4n .. 4n+3]  = p.angle
    t = min(p.energy, 1.0)                                // 547190(energy, 1.0)
    c = (Color * t) + (FadeColor * (1.0 - t))             // per component, then clamped: if c > 1.0: c = 1.0
    bytes r,g,b,a = trunc(255.0 * c.r), trunc(255.0 * c.g), trunc(255.0 * c.b), trunc(255.0 * c.a)
    col[4n .. 4n+3] = (a << 24) | (r << 16) | (g << 8) | b
    n += 1
    if n == 15000: break
geometry.[+0x24] = 0                                       // 5ae440(0); meaning not read
geometry.vertexCount    (+0x12c) = n * 4                   // 54ea40
geometry.primitiveCount (+0x138) = n * 2                   // 553070 (also sets index count n*2*3)
```
```
5b68e0: push 0x3f800000 ; 5b68eb: call 5b6c60 ; push/fstp ; 5b68f4: call 547190   ; t = min(energy, 1.0)
5b6902: fld dword ptr [0x7b130c] ; fsub dword ptr [ebp-0x94]                      ; 1.0 - t
5b6918: add ecx,0x1bc ; 5b6926: call 5b94b0          ; FadeColor * (1 - t)   (583f20: s * c, 4 comps)
5b693d: add edx,0x1ac ; 5b6951: call 5b94b0          ; Color * t
5b695b: call 5b6ce0                                  ; (Color*t) + (FadeColor*(1-t)), 58f260 clamps > 1.0 to 1.0
5b6978: call 583e70                                  ; * 255.0 (0x437f0000), four _ftol2
5b6981: call 53c230                                  ; b[3]<<24 | b[0]<<16 | b[1]<<8 | b[2]
5b69e8: cmp dword ptr [ebp-0x50], 0x3a98 ; jne (continue) ; else break
5b6a12: mov edx,[ebp-0x50] ; shl edx,2 ; push edx ; ... call 54ea40
5b6a31: mov eax,[ebp-0x50] ; shl eax   ; push eax ; ... call 553070
```
No sorting: order is the live list's (emission order; dead ones removed in place). There is no
alpha in the fade other than through the colour's own alpha component, and no size-over-life.

A local built at `5b670a` (`5b7660(0, 10.0, colourBytes, fadeBytes)`) is written and never read
again in this function (dead code as far as the listing shows).

The four corners differ only in the constant texCoord stream; the quad is expanded in the vertex
shader (`Particle.vsh`, read from the shipped HLSL):
```
tPos.x = (texCoord.x < 0.5) ? -particleSize : +particleSize
tPos.y = (texCoord.y < 0.5) ? +particleSize : -particleSize
rPos   = mul(viewWorldTransform, pos)
rPos.xy += (cos(rot)*tPos.x - sin(rot)*tPos.y,  sin(rot)*tPos.x + cos(rot)*tPos.y)
out.pos = mul(projTransform, rPos);  out.texCoord = texCoord;  out.color = color
```
So `size` is the half-extent of a view-space quad (side = 2·size), rotated about the view axis by
`angle`. Corner order: v0 uv(0,0) → (−s,+s); v1 uv(1,0) → (+s,+s); v2 uv(1,1) → (+s,−s);
v3 uv(0,1) → (−s,−s); triangles (v0,v1,v2), (v0,v2,v3). Pixel shader: `tex2D(ambientMap, uv) * color`.

### 5.2 Vertex format — OBSERVED (declaration from `frame.json`, draw #3 of f25; same in f5, f33)

| stream | stride | offset | D3DDECLTYPE | usage | content |
|---|---|---|---|---|---|
| 0 | 8 | 0 | FLOAT2 (1) | TEXCOORD0 (5) | corner uv, constant |
| 1 | 24 | 0 | FLOAT3 (2) | POSITION (0) | particle position |
| 1 | 24 | 12 | D3DCOLOR (4) | COLOR0 (10) | packed colour (ARGB value, BGRA bytes) |
| 1 | 24 | 16 | FLOAT1 (0) | BLENDWEIGHT0 (1) | size |
| 1 | 24 | 20 | FLOAT1 (0) | BLENDINDICES0 (2) | angle |

Indices 16-bit. The recorder also dumps a stream 2 (stride 16) for this draw; the declaration does
not reference it — it is the previous mesh draw's stale stream binding and must be ignored.

How the geometry's separate arrays (§5.1) are interleaved into stream 1 is renderer code, NOT READ.

### 5.3 Draw — PROVEN (call path), OBSERVED (state)

`FUN_0062d990` (manager render, called from `58e9d0`): sets the renderer world matrix to the static
identity `0x8a5bb8` (`62d9ae: push 0x8a5bb8 … call 588c60`), then for each system (iterating a
second, associative container at `[manager]`, value at node +0x1c) calls
`FUN_00589850(renderer, system.geometry)`. `589850` body (state setup, shader binding) NOT READ.

OBSERVED in f25 draw #3: `DrawIndexedPrimitive` TRIANGLELIST, numVertices = 4·n, primCount = 2·n;
vs `Particle.vsh` constants `viewWorldTransform@c0` (a pure view matrix: unit-length rotation rows,
i.e. world = identity, while the mesh draws in the same frame carry the 0.1 world scale) and
`projTransform@c4`; sampler 0 = `particle04.jpg` 64×64, clamp addressing, linear min/mag/mip;
`ZENABLE=1 ZWRITEENABLE=0 ALPHATESTENABLE=0 ALPHABLENDENABLE=1 SRCBLEND=2(ONE) DESTBLEND=2(ONE)
BLENDOP=1(ADD) CULLMODE=1(NONE) ZFUNC=4(LESSEQUAL)`.

The recording tool labels the pixel shader `Interface.psh`. The engine registers the "Particle"
program with `Particle.psh` (§2, and log lines 182–185). In `frame.json` one bytecode hash
(`85e60088`) carries the `Interface.psh` label for two shader objects and no shader is labelled
`Particle.psh`; the two HLSL files compute the same expression. HYPOTHESIS: identical bytecode, the
label is the first file name the tool saw for that hash. Settle by compiling both or diffing the two
dumped blobs' creation lines in `wbtrace.log`.

*Added by the particle implementer (2026-11-28):* `web/assets/manifest.json` (baked from the
recording's compiled shaders) maps both `Particle.psh` and `Interface.psh` to the same bytecode file
`shaders/85e60088.bin` — the two compile to identical bytecode, so the label is the recorder's first
name for that hash (OBSERVED). The port keeps "Particle" = Particle.vsh + Particle.psh (§2), and
`port-vs-oracle.mjs` reports this one label difference on every particle draw.

---

## 6. The UglyObject configuration (context for the checks; setter semantics from §1–§4)

`FUN_00532420`, listing `53265f…532806`, in call order:

| call | arg | effect |
|---|---|---|
| `5b4a20` | 0.9 (0x3f666666) | SizeVariance = min(Size=0.2, 0.9) = 0.2 |
| `5b4a90` | 20.0 | Energy = 20 |
| `5b4ab0` | 0.5 | EnergyVariance = 0.5 → life = randRange(19.5, 1.0) |
| `5b48e0` | 2.0 | angular speed = 2 |
| `5b4920` | 4.0 | angular speed variance = 4 → randRange(−2, 6) rad/s |
| `5b4b60` | 0.2 (0x3e4ccccd) | EmissionRate → trunc(500·dt·0.2) per update |
| `5b4860` | 10.0 | Speed = 10 → speed = randRange(10, 20) (SpeedVariance default 20) |
| `5b49e0` | 4.0 | Size = 4, SizeVariance = min(4, 0.2) = 0.2 → size = randRange(3.8, 4.2) |
| `5b4ba0` | −10.0 (0xc1200000) | Gravity = −10 (upward) |
| `5b4c20` | Color(0.1, 0.2, 0.1, 0.1) | pushes 0.1, 0.1, 0.2, 0.1 (last = r) |
| `5b4c70` | `0x8a0404` = (0,0,0,1) | FadeColor |
| `5b4810` | Vec3(0,0,0) | Position |
| `5b4650` | texture `particle04.jpg` | |

Not called, so defaults apply: Friction 0.7 (damp = pow(0.3, dt)), AngularVariance 0.25,
WeightVariance 0.25, WindVelocity 0. None of these setters is called anywhere else except from the
scene-file loader `5cb090` (xref list checked for each).

---

## 7. ParticleMorph / ParticleMorpher — engine side

`Noir3D::S404::ParticleMorpher` (ctor `FUN_005302c0`, frame `FUN_00531160`) does **not** use
`Noir3D::ParticleSystem`. The engine's contribution is only:

- shader program `"Particle2"` = `Particle.psh` + `Particle2.vsh` (registered at `0x61c697…0x61c779`).
  `Particle2.vsh` (HLSL read): `out.pos = mul(transform, pos); out.pos.xy += tPos` with the same
  ±`particleSize` corner selection as `Particle.vsh`, but `particleSize` is a **uniform**, the offset
  is added in clip space after projection (so the on-screen size scales with w and with aspect), and
  there is no rotation. Inputs: POSITION, TEXCOORD0, COLOR0 only.
- the generic material/geometry classes; the effect sets material variable `"particleSize"` to
  5.0 (`530aec: push "particleSize"`, `530b00: push 0x40a00000`) and texture `particle01.jpg`.
- the shared `randRange` and the `srand(255362)` described in §4.1 (the ctor is where the seed is
  set, and its 30000 draws precede the particle system's).

The string `"ParticleMorph"` (`0x7b14a0`, one reference at `0x5304ee`) is used in the effect ctor to
build a name. Everything else about the morpher is effect code (0x5302c0–0x5322b0), not part of this
spec.

---

## 8. Verification against recordings

Recordings `productions/wunderbar/work/oracle/out/{f5,f25,f33}` (frame 15 of each; show time 5, 25,
33 s; fixed 100 ms step). Draw #3's streams decoded with the declaration of §5.2.

| # | check | f5 | f25 | f33 |
|---|---|---|---|---|
| 1 | particles n; numVertices = 4n, prims = 2n, index count = 6n | 407 | 98 | 94 |
| 2 | index pattern `4i,4i+1,4i+2,4i,4i+2,4i+3` for every i | all | all | all |
| 3 | stream 0 uv = (0,0),(1,0),(1,1),(0,1) for every particle | all | all | all |
| 4 | the 4 vertices of a particle are byte-identical in stream 1 | all | all | all |
| 5 | size ∈ [3.8, 4.2] and `(size−3.8)/0.4·32767` within 0.021 of an integer | yes | yes | yes |
| 6 | recovered LCG state: size of consecutive list entries are 8 draws apart; list order = stream order | yes (85 gaps = deaths) | yes, no gap | yes, no gap |
| 7 | state before the first emitted particle = seed 255362 advanced by | 30000 | 49200 = 30000 + 8·2400 | 55600 = 30000 + 8·3200 |
| 8 | predicted size (draw 5) vs recorded, max abs error | – | 2.5e-7 | 2.4e-7 |
| 9 | `(angle − 2π·r7) / (−2 + 8·r8)` (draws 7, 8) is a multiple of 0.1 s for every particle | yes | yes | yes |
| 10 | position replay (draws 1–4, §3.3 integration, emitter at origin): max abs error, any axis | 2.4e-6 (87 stepwise) / 4.5e-5 (315 burst) | 9.9e-6 (98) | 2.2e-5 (94) |
| 11 | particles emitted per update, oldest→newest | 400, 9,9,10,9,9,9,9,10,9,9 | 2400, 10,10,9,10,10,10,10,9,10,10 | 3200, 9,10,9,10,9,9,10,9,10,9 |
| 12 | every non-base colour explained by §5.1 for some t ∈ [0,1] | 20 colours | 2 | 1 |

Details:

- Row 6/7: for the last (or first) six particles the 15 output bits of draw 5 fix the 31 observable
  state bits uniquely; the whole list was then walked through the stream. Every listed particle sits
  at a block boundary of 8 draws; in f5 85 blocks have no listed particle (died: remaining energy ≤ 0),
  the survivors' minimum remaining energy by the §4.2 formula is 0.089 > 0, i.e. consistent with the
  `rand(19.5, 1.0)` lifetime and the `(energy − dt) > 0` test.
- Row 7: 30000 = 6 × 5000 ParticleMorpher draws. The remainder is the first update's burst:
  `trunc(500 · dt · 0.2)` with dt = 4.0 / 24.0 / 32.0 = the recording's start time, i.e. the update
  ran with `lastTime = 0.0` (§2 step 8, §3.2). In f25/f33 all burst particles were dead by the
  recorded frame (max life 19.5 s < 24 s); in f5, 315 of 400 survive.
- Row 10: replay in float64 with dt = 0.1 per step, `damp = pow(0.3, dt)`; for the f5 burst particles
  the fit is "one step of dt = 4.0, then 10 steps of 0.1" — a single large step, as §3.2 says, and
  not 40 small ones (that alternative misses by > 100 units). This row checks the axis mapping
  `(x,y,z) ← (r2, r3, r1)`, the normalisation, `rand(Speed, SpeedVariance)` = [10, 20], damping
  before gravity, the gravity sign, position using the new velocity, and that emitted particles are
  integrated in the emitting call.
- Row 11: the stepwise counts are reproduced exactly (all 30 updates) by
  `s_k = float32(base + 0.1·k)`, `dt_k = float32(s_k − s_{k−1})`, `n = trunc(500·dt_k·0.2f)` —
  the 9s and 10s are the float32 timer's rounding showing through the missing accumulator. Both a
  24-bit and a 53-bit x87 model give the same counts here, so this does not discriminate precision.
- Row 12: base colour `0x19193319` = trunc(255·(0.1, 0.2, 0.1, 0.1)) packed A,R,G,B; faded ones such
  as `0xa7091309` fit t ≈ 0.38 with FadeColor (0,0,0,1).

Not verified numerically (no recording exercises them): magnets, collision planes, cull planes, wind,
the 15000 cap, pool growth by 1000, the colour clamp at 1.0, bit-exact float32 results of the
integration (errors above are float64-replay tolerances, not bit comparisons).

---

## 9. UNKNOWN / NOT READ

1. **Bit-exactness of the integration.** Checked to ~1e-5, not bit-for-bit. Needs: the exact float32
   `dt` sequence (derivable as in §8 row 11), an x87-precision decision (GUIDE says 24-bit on the
   render thread; not re-verified here), and the CRT `pow` (`_pow`, double) — `Math.pow` may differ
   in the last ulp before the float32 rounding. Next probe: a gate that replays f25 bit-for-bit
   against stream 1 with `Math.fround` after every op; if positions differ in the last bit, log
   `damp` from the original with a hook at `0x5b5fc0`.
2. **Engine timer vs show time.** `update` reads `[timer+8]` of the renderer's timer (`57c100` /
   `615240`). Its zero point and whether it pauses are not part of this subsystem. In a real (not
   jump-started) run the first update's `dt` is whatever that timer reads when UglyObject's first
   frame runs; that sets the size of the initial burst (`trunc(100·dt)` for Smoke) and with it the
   RNG stream position of every later particle. Next probe: record a run from t = 0 and repeat §8
   row 7.
3. **Which effects call the scene update that owns "Smoke"**, and whether updates stop/resume during
   the show (a gap produces another burst). Callers of `59c660` are listed in §3.1; which scene each
   uses was not traced.
4. **Other consumers of the `rand` stream at run time**: `FUN_005bca60`/`5bca90` (`"random"`) has no
   direct caller; not traced whether it runs in the demo. §8 shows it did not run between the
   particle emissions of those three recordings, nor before the first one.
5. **Thread identity**: `_holdrand` is per thread. The 30000-draw result shows the ParticleMorpher
   ctor and the particle update ran on the same thread in the recordings; not established from code.
6. **Node matrix at `this+0x89`**: local or accumulated? (§4.3). Recordings only show identity-like.
7. **`FUN_00589850`** (renderer particle draw: render states, shader constant upload, how the
   geometry arrays become stream 1) — NOT READ; §5.2/§5.3 state is OBSERVED only.
8. **Geometry flag semantics** in `54edf0(mask, flag)` and `5ae440(geom, 0)` (`geom+0x24 = 0`) — NOT READ.
9. **`FUN_005b5600`** (deserialize) body — NOT READ beyond its string references; relevant only if a
   scene file defines a particle system. The scene-file loader `5cb090` (calls most setters, with
   strings like `Particle energy`, `Particle size`) — NOT READ; whether the demo loads any system or
   magnet from a file is not established from code (logs show only "Smoke").
10. **Members +0x18c / +0x190 / +0x12c** — purpose unknown; no use in update or emit.
11. **The manager's two containers** (`[manager]+0xc` list used by update, `[manager]` associative
    container used by render) — key and ordering NOT READ. Irrelevant with one system and additive
    blending.
12. **`Particle.psh` vs `Interface.psh` label** — HYPOTHESIS in §5.3.
13. **`Magnet` enable bool `[node+0x24]`** — which setter drives it (visible? enabled?) NOT READ.
