/* Section 03 investigation only. Included after winmmstub's common helpers.
 * Every patch verifies E8 and the original target. Dumps contain values and
 * pointer relations, never process addresses. No effect behavior is replaced.
 * See S03_COMPLETION_OBLIGATION.md; this probe is not an implementation. */
#define ZS3M_MAX_CALLS 8192u
static int zs3m_active = 0, zs3m_overlay_done = 0;
static double zs3m_min_t = 70.0;
static unsigned zs3m_layout[24], zs3m_calls[ZS3M_MAX_CALLS * 13];
static unsigned zs3m_count = 0, zs3m_pass = 0;
static unsigned *zs3m_mesh = NULL;
static void *zs3m_texture = NULL;
static void (__cdecl *zs3m_real_fn)(void *) = NULL;
static void (__cdecl *zs3m_real_vn)(void *) = NULL;
static void (__cdecl *zs3m_real_far)(void *) = NULL;
static void (__cdecl *zs3m_real_near)(void *) = NULL;
static void (__cdecl *zs3m_real_raster)(void *, void *) = NULL;
static void (__cdecl *zs3m_real_overlay)(void *, void *) = NULL;

static void zs3m_write(const char *name, const void *p, size_t n) {
  if (!p || !zwrite(name, p, n)) zabort("section03 dump failed");
}
static void zs3m_clock(const char *name) {
  double values[3];
  memcpy(values, (void *)0x0041f190u, 8); /* T */
  memcpy(values + 1, (void *)0x0041f1f8u, 8); /* section base */
  memcpy(values + 2, (void *)0x0041f1e8u, 8); /* module seconds */
  zs3m_write(name, values, sizeof(values));
}
static void __cdecl zs3m_fn(void *state) {
  unsigned *d = state, *m = (unsigned *)d[0];
  int take = !zs3m_active && g_dump && *(double *)0x0041f190u >= zs3m_min_t;
  if (take) {
    if (!m || !m[0] || m[0] > 65536u || !m[6] || m[6] > 65536u)
      zabort("section03 invalid mesh counts");
    zs3m_active = 1; zs3m_mesh = m;
    zs3m_layout[0] = 1; zs3m_layout[1] = m[0]; zs3m_layout[2] = m[6];
    zs3m_layout[3] = d[7]; zs3m_layout[4] = d[8];
    zs3m_layout[5] = g_frames;
    zs3m_layout[6] = *(unsigned *)0x0041f1d4u;
    zs3m_layout[7] = *(unsigned *)0x0041f1d0u;
    zs3m_layout[8] = *(unsigned *)0x0041f1a0u;
    zs3m_layout[9] = m[1] == m[2];
    zs3m_write("mesh-model.f32", (void *)m[1], m[0] * 12u);
    zs3m_write("mesh-transformed.f32", (void *)m[2], m[0] * 12u);
    zs3m_write("mesh-faces.u32", (void *)m[7], m[6] * 12u);
    zs3m_clock("mesh-clock.f64");
  }
  zs3m_real_fn(state);
  if (take) zs3m_write("mesh-face-normals.f32", (void *)m[8], m[6] * 12u);
}
static void __cdecl zs3m_vn(void *mesh) {
  zs3m_real_vn(mesh);
  if (zs3m_active == 1 && mesh == zs3m_mesh) {
    unsigned *m = mesh, *a = (unsigned *)m[12], n = 0, ends = 0;
    unsigned limit = m[6] * 3u + m[0];
    while (n < limit && ends < m[0]) { if (a[n] == 0xffffffffu) ends++; n++; }
    if (ends != m[0]) zabort("section03 adjacency terminators");
    zs3m_layout[10] = n;
    zs3m_write("mesh-adjacency.i32", a, n * 4u);
    zs3m_write("mesh-vertex-normals.f32", (void *)m[4], m[0] * 12u);
  }
}
static void __cdecl zs3m_raster(void *records, void *texture) {
  if (zs3m_active == 1 && zs3m_pass) {
    unsigned v, *out;
    if (zs3m_count >= ZS3M_MAX_CALLS) zabort("section03 raster overflow");
    if (zs3m_texture != texture) zabort("section03 changed texture pointer");
    out = zs3m_calls + zs3m_count * 13u;
    *out++ = zs3m_pass;
    for (v = 0; v < 3; v++) memcpy(out + v * 4u, (char *)records + v * 20u, 16);
    zs3m_count++;
  }
  zs3m_real_raster(records, texture);
}
static void zs3m_face(void *state, int near_pass) {
  unsigned *d = state, *m = (unsigned *)d[0];
  int take = zs3m_active == 1 && m == zs3m_mesh;
  void *fb = *(void **)0x0041f1c4u;
  if (take) {
    zs3m_pass = near_pass ? 2u : 1u;
    if (!near_pass) {
      unsigned *surface = *(unsigned **)0x0041f1f0u;
      unsigned limits[5], i;
      const unsigned sites[5] = {0x0041ffe0u,0x0041ffe4u,0x0041e7d8u,0x0041e7dcu,0x0041e7d4u};
      unsigned short cw;
      __asm__ __volatile__("fnstcw %0" : "=m"(cw));
      zs3m_layout[17] = cw;
      for (i = 0; i < 5; i++) limits[i] = *(unsigned *)sites[i];
      zs3m_write("raster-limits.f32", limits, sizeof(limits));
      zs3m_texture = (void *)d[5];
      zs3m_layout[11] = surface && (void *)surface[2] == fb;
      zs3m_layout[12] = surface ? surface[0] : 0;
      zs3m_layout[13] = surface ? surface[1] : 0;
      zs3m_write("mesh-projected.f32", (void *)m[17], m[0] * 8u);
      zs3m_write("mesh-camera.f32", d + 1, 16);
      zs3m_write("mesh-texture.bgra", zs3m_texture, 256u * 256u * 4u);
    }
    zs3m_write(near_pass ? "mesh-near-before.bgra" : "mesh-far-before.bgra", fb, ZFB_BYTES);
  }
  (near_pass ? zs3m_real_near : zs3m_real_far)(state);
  if (take) {
    zs3m_pass = 0;
    zs3m_write(near_pass ? "mesh-near-after.bgra" : "mesh-far-after.bgra", fb, ZFB_BYTES);
    if (!near_pass) {
      zs3m_layout[14] = m[11]; zs3m_layout[15] = zs3m_count;
      zs3m_write("mesh-areas.i32", (void *)m[19], m[6] * 4u);
      zs3m_write("mesh-depth.i32", (void *)m[9], m[11] * 4u);
      zs3m_write("mesh-visible.u32", (void *)m[10], m[11] * 4u);
    } else {
      zs3m_layout[16] = zs3m_count - zs3m_layout[15];
      zs3m_write("mesh-raster-calls.u32", zs3m_calls, zs3m_count * 52u);
      zs3m_write("mesh-layout.u32", zs3m_layout, sizeof(zs3m_layout));
      zs3m_active = 2;
      mark("MARK-section03-mesh-dumped.txt");
    }
  }
}
static void __cdecl zs3m_far(void *state) { zs3m_face(state, 0); }
static void __cdecl zs3m_near(void *state) { zs3m_face(state, 1); }
static void __cdecl zs3m_overlay(void *fb, void *record) {
  int take = !zs3m_overlay_done && g_dump;
  if (take) {
    unsigned end = 22u, covered = 0;
    unsigned char *bytes = record;
    if (bytes[12] != 8 || bytes[13] != 1) zabort("section03 overlay is not sparse8");
    /* Header +14 is decoded capacity, not consumed sparse-stream length.
       Stop at the actual -1 record; allocator tail is not an input. */
    for (;;) {
      int run;
      if (end > 256022u - 4u) zabort("section03 overlay stream overflow");
      memcpy(&run, bytes + end, 4); end += 4u;
      if (run == -1) break;
      if (run < 0) { end += (unsigned)run & 0x7fffffffu; covered += (unsigned)run & 0x7fffffffu; }
      else covered += (unsigned)run;
      if (covered > 64000u) zabort("section03 overlay destination overflow");
    }
    if (covered != 64000u) zabort("section03 overlay incomplete frame");
    zs3m_write("overlay-record.gfx", record, end);
    zs3m_write("overlay-before.bgra", fb, ZFB_BYTES);
    zs3m_clock("overlay-clock.f64");
  }
  zs3m_real_overlay(fb, record);
  if (take) {
    unsigned layout[4] = { *(unsigned *)0x0041f1d4u, *(unsigned *)0x0041f1d0u,
      *(unsigned *)0x0041f1a0u, g_frames };
    zs3m_write("overlay-after.bgra", fb, ZFB_BYTES);
    zs3m_write("overlay-layout.u32", layout, sizeof(layout));
    zs3m_overlay_done = 1;
    mark("MARK-section03-overlay-dumped.txt");
  }
}
static void zs3m_install(void) {
  const char *t = getenv("ZILOG_S03_MIN_T");
  void *raster2;
  if (t) zs3m_min_t = atof(t);
  zs3m_real_fn = patch_call(0x00402304u, 0x0040af6bu, zs3m_fn);
  zs3m_real_vn = patch_call(0x0040230eu, 0x0040b075u, zs3m_vn);
  zs3m_real_far = patch_call(0x0040240bu, 0x0040c2a6u, zs3m_far);
  zs3m_real_near = patch_call(0x0040251bu, 0x0040c40cu, zs3m_near);
  zs3m_real_raster = patch_call(0x0040c3c7u, 0x0040d5dcu, zs3m_raster);
  raster2 = patch_call(0x0040c52du, 0x0040d5dcu, zs3m_raster);
  zs3m_real_overlay = patch_call(0x00402551u, 0x004106f2u, zs3m_overlay);
  if (!zs3m_real_fn || !zs3m_real_vn || !zs3m_real_far || !zs3m_real_near
      || !zs3m_real_raster || raster2 != (void *)zs3m_real_raster || !zs3m_real_overlay)
    mark("MARK-section03-patch-failed.txt");
  else mark("MARK-section03-patched.txt");
}
