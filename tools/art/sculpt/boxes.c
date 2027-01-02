// Slack Water art tool: the boxes lying about the streets. Crates, trunks, rows, piles, dumpsters, trash cans, and the rubble at the edge of the map.
// Carved as distance fields and lit from the upper left, in the same view and light as sc8.c. x and y are the ground, z is up, one unit is one world pixel.
//   gcc -O3 -march=native -ffast-math -o boxes boxes.c -lm -lpthread
//   ./boxes out.raw kind variant turned length seed pixels width height left top   (bake-boxes.py does all of them)
#include <math.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
typedef struct { float d; int m; float id; int ax; } H; // distance, material, which board it is, which way the grain runs
enum { WOOD = 1, INSIDE, STEEL, OLIVE, GREEN, RUST, IRON, CONC, BRICK, EARTH, ROPE, CANVAS, RUBBER, PAPER, ZINC, BAG };
enum { PINE, SHIP, AMMO, ROW, PILE, BIN, RUBBLE, SLAB, BERM, CAN };
#define F static inline float
#define VV static inline V
VV v(float x, float y, float z) { return (V){x, y, z}; }
VV add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
VV sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
VV mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
VV mulv(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
F len(V a) { return sqrtf(dot(a, a)); }
VV nrm(V a) { return mul(a, 1 / (len(a) + 1e-9f)); }
F cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
F mx(float a, float b, float t) { return a + (b - a) * t; }
VV mixv(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }
F ss(float a, float b, float x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
F hs(int x, int y, int z) { unsigned n = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)z * 2147483647u * 3u; n = (n ^ (n >> 13)) * 1274126177u; return ((n ^ (n >> 16)) & 0xffffff) / 16777215.f; }
static float vn(V p) {
  int i = floorf(p.x), j = floorf(p.y), k = floorf(p.z);
  float a = p.x - i, b = p.y - j, c = p.z - k, r = 0;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  for (int q = 0; q < 2; q++) r += mx(mx(hs(i, j, k + q), hs(i + 1, j, k + q), a), mx(hs(i, j + 1, k + q), hs(i + 1, j + 1, k + q), a), b) * (q ? c : 1 - c);
  return r;
}
static float fb(V p, int o) { float s = 0, a = .5f, t = 0; while (o--) { s += a * vn(p); t += a; p = v(p.x * 2.03f + 7.1f, p.y * 2.03f + 3.7f, p.z * 2.03f + 1.9f); a *= .5f; } return s / t; }
F smin(float a, float b, float k) { float h = cl(.5f + .5f * (b - a) / k, 0, 1); return mx(b, a, h) - k * h * (1 - h); }
F bx(V p, V b, float r) { V q = v(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); return len(v(fmaxf(q.x, 0), fmaxf(q.y, 0), fmaxf(q.z, 0))) + fminf(fmaxf(q.x, fmaxf(q.y, q.z)), 0) - r; }
F cap(V p, V a, V b, float r) { V ba = sub(b, a), pa = sub(p, a); float t = cl(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, t))) - r; }
VV rz(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.y * s, -p.x * s + p.y * c, p.z); }
VV ry(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
VV rx(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x, p.y * c + p.z * s, -p.y * s + p.z * c); }

static int KIND, VAR, TURN; static float LEN, SEED;
#define U(dd, mm, ii, aa) do { float q_ = (dd); if (q_ < h->d) { h->d = q_; h->m = mm; h->id = ii; h->ax = aa; } } while (0)

/* ---- one crate, nailed together out of boards. o is the middle of its foot, b half its size ---- */
enum { PLAIN = 0, BRACED = 1, SLATTED = 2, GONE = 4 }; // GONE: a board is missing and it is dark in there
static void crate(H *h, V p, V o, V b, int st, int id, float turn, int m) {
  V q = rz(sub(p, o), turn); q.z -= b.z;
  float far = bx(q, v(b.x + 1, b.y + 1, b.z + 1.2f), 0);
  if (far > 13) { h->d = fminf(h->d, far); return; }
  float wr = .16f * (fb(v(q.x * .5f + id, q.y * .5f, q.z * .5f), 2) - .5f); // nothing is quite straight
  U(bx(q, v(b.x - 1.5f, b.y - 1.5f, b.z - 1.1f), .1f), INSIDE, id, 0);
  int n = (int)roundf(2 * b.z / (st & SLATTED ? 6.2f : 5.6f)); if (n < 2) n = 2;
  float bh = 2 * b.z / n, gap = st & SLATTED ? .95f : .2f;
  for (int s = 0; s < 2; s++) { // the long sides, then the ends: boards one over the other
    float al = s ? q.y : q.x, ac = s ? q.x : q.y, L = s ? b.y : b.x, W = s ? b.x : b.y;
    int sd = ac > 0; float i0 = floorf((q.z + b.z) / bh);
    for (int e = -1; e < 2; e++) {
      float i = i0 + e; if (i < 0 || i >= n) continue;
      int k = id * 37 + (int)i * 5 + s * 3 + sd;
      float j = hs(k, 1, 7), j2 = hs(k, 2, 7), j3 = hs(k, 3, 7), L2 = L - .35f - .5f * j2 - (s ? .6f : 0), off = 0;
      if ((st & GONE) && sd && i == (s ? n - 1 : n - 2)) { // snapped off part way
        float bite = L * (s ? .25f : .1f) + 1.5f * fb(v(q.z * 1.7f, id, 3), 2); off = -(L2 - bite) * .5f - .2f; L2 = (L2 + bite) * .5f - .6f;
      }
      float z = q.z + b.z - (i + .5f) * bh - (j3 - .5f) * .05f * al, c = fabsf(ac) - W + .75f + (j - .5f) * .42f;
      V t = v(al - off, c, z);
      U((bx(t, v(L2, .5f, bh * .5f - gap * (.6f + .6f * j2)), .14f) + wr) * .9f, m, k, s);
    }
  }
  float w = st & SLATTED ? 1.5f : 1.75f; // battens at the corners
  for (int s = 0; s < 2; s++) {
    float al = s ? q.y : q.x, ac = s ? q.x : q.y, L = s ? b.y : b.x, W = s ? b.x : b.y;
    int k = id * 37 + 60 + s * 2 + (al > 0) + (ac > 0) * 4;
    V t = v(fabsf(al) - L + w * (s ? .9f : 1) + .1f, fabsf(ac) - W + .1f, q.z + .15f * (hs(k, 4, 4) - .5f));
    U((bx(t, v(w, .55f, b.z - .1f), .16f) + wr) * .9f, m, k, 2);
    if ((st & SLATTED) && L > 9) U((bx(v(al, t.y, q.z), v(w * .8f, .5f, b.z - .1f), .16f) + wr) * .9f, m, k + 9, 2);
    if (st & BRACED) { // a rail top and bottom and one board slantwise between them
      for (int e = -1; e < 2; e += 2) U((bx(v(al, t.y + .06f, q.z - e * (b.z - 1.7f)), v(L - 2 * w, .5f, 1.6f), .16f) + wr) * .9f, m, k + 11 + e, s);
      float dx = L - w * 2, dz = b.z - 3.4f, a = atan2f(dz, dx) * (s ? -1 : 1); V r = ry(v(al, t.y + .1f, q.z), -a);
      float d = bx(r, v(len(v(dx, dz, 0)) + 1.5f, .44f, 1.35f), .14f) + wr; d = fmaxf(d, fmaxf(fabsf(al) - dx, fabsf(q.z) - b.z + 3.2f));
      U(d * .85f, m, k + 17, 3 + s);
    }
  }
  { // the lid, boards running the short way, overhanging a little
    int nl = (int)roundf(2 * b.x / 5.8f); float bw = 2 * b.x / nl, i0 = floorf((q.x + b.x) / bw);
    for (int e = -1; e < 2; e++) {
      float i = i0 + e; if (i < 0 || i >= nl) continue;
      int k = id * 37 + 80 + (int)i; float j = hs(k, 1, 7), j2 = hs(k, 2, 7), L2 = b.y + .25f - .5f * j2, off = 0;
      if ((st & GONE) && i == nl - 2) { off = -b.y * .5f; L2 = b.y * .52f + .8f * fb(v(q.x * 1.7f, id, 5), 2); }
      V t = v(q.x + b.x - (i + .5f) * bw, q.y - off, q.z - b.z + .35f + (j - .5f) * .4f - .02f * (j2 - .5f) * q.y);
      U((bx(t, v(bw * .5f - .14f - .1f * j, L2, .55f), .15f) + wr) * .9f, m, k, 1);
    }
    if (!(st & SLATTED)) for (int e = -1; e < 2; e += 2) U((bx(v(q.x, q.y - e * (b.y - 1.6f), q.z - b.z - .55f), v(b.x - .1f, 1.3f, .5f), .15f) + wr) * .9f, m, id * 37 + 95 + e, 0);
  }
}
/* ---- a steel trunk: pressed ribs, a lipped lid, two hasps, a handle at the end ---- */
static void trunk(H *h, V p, V o, V b, int id, float turn, int m) {
  V q = rz(sub(p, o), turn); q.z -= b.z; float far = bx(q, v(b.x + 1.5f, b.y + 2, b.z + 1), 0);
  if (far > 13) { h->d = fminf(h->d, far); return; }
  float dent = .7f * ss(.55f, .85f, vn(v(q.x * .16f + id, q.y * .16f, q.z * .2f))), lz = b.z * .42f;
  float d = bx(q, v(b.x - .6f, b.y - .6f, b.z), .9f) + dent;
  float ribx = fabsf(fabsf(q.x) - b.x * .52f), riby = fabsf(q.y); // pressed ribs on the faces
  if (q.z < lz - 1) d -= .4f * ss(1.1f, .4f, fabsf(q.y) > b.y - 1.6f ? ribx : riby);
  U(d * .8f, m, id, 0);
  V l = sub(q, v(0, 0, b.z - (b.z - lz) * .5f + .1f)); float ld = bx(l, v(b.x + .1f, b.y + .1f, (b.z - lz) * .5f), .7f) + dent * .8f;
  ld -= .3f * ss(.9f, .2f, fabsf(fabsf(q.x) - b.x * .6f)) * (q.z > b.z - .8f); U(ld * .8f, m, id + 1, 0);
  U(bx(sub(l, v(0, 0, -(b.z - lz) * .5f)), v(b.x + .45f, b.y + .45f, .4f), .2f) + dent * .5f, m, id + 2, 0);
  for (int s = -1; s < 2; s += 2) {
    V t = sub(q, v(s * b.x * .5f, b.y + .35f, lz - .4f));
    U(bx(t, v(1.15f, .4f, 1.9f), .2f), IRON, id, 2); U(cap(t, v(-.9f, .6f, -.3f), v(.9f, .6f, -.3f), .32f), IRON, id, 0);
    V e = sub(q, v(b.x + .2f, s * b.y * .36f, lz - 2.6f)); U(bx(e, v(.5f, .55f, .8f), .2f), IRON, id, 2);
  }
  { V e = sub(q, v(b.x + .7f, 0, 0)); float y = b.y * .36f; U(cap(e, v(0, -y, lz - 2.6f), v(.3f, -y * .8f, lz - 5), .36f), IRON, id, 2); U(cap(e, v(.3f, -y * .8f, lz - 5), v(.3f, y * .8f, lz - 5), .5f), RUBBER, id, 1); U(cap(e, v(.3f, y * .8f, lz - 5), v(0, y, lz - 2.6f), .36f), IRON, id, 2); }
}
/* ---- a lump broken off something bigger: a box with its corners knocked away by planes ---- */
static float lump(V p, V b, int id) {
  float far = len(p) - len(b) - .5f; if (far > 3) return far;
  V q = rx(ry(rz(p, hs(id, 1, 1) * 6.28f), (hs(id, 2, 1) - .5f) * 1.1f), (hs(id, 3, 1) - .5f) * 1.1f);
  float d = bx(q, b, .35f);
  for (int i = 0; i < 6; i++) { V n = nrm(v(hs(id, i, 11) - .5f, hs(id, i, 12) - .5f, hs(id, i, 13) - .5f)); d = fmaxf(d, dot(q, n) - (fabsf(n.x) * b.x + fabsf(n.y) * b.y + fabsf(n.z) * b.z) * (.62f + .22f * hs(id, i, 14))); }
  return (d + 1.1f * (fb(mul(add(q, v(id, 0, 0)), .42f), 3) - .5f) + .25f * (vn(mul(q, 1.7f)) - .5f)) * .72f;
}
static float mound(V p, float X_, float Y_, float Z_, float rough) { // earth, or what a wall turns into
  float e = hypotf(p.x / X_, p.y / Y_) + .22f * (fb(v(p.x * .11f + SEED, p.y * .11f, 2), 2) - .5f), t = ss(1, .12f, e);
  return fmaxf((e - 1.02f) * fminf(X_, Y_) * .7f, (p.z - Z_ * t * (.72f + .56f * fb(v(p.x * .1f, p.y * .1f + SEED, 5), 2)) + .4f + 1.6f * ss(.8f, 1, e) - rough * (fb(mul(p, .5f), 3) - .5f)) * .55f); // gone into the ground before its edge
}
static H map(V p) {
  H hh = {1e9f, WOOD, 0, 0}, *h = &hh; int s0 = (int)SEED;
  if (TURN) { float t = p.x; p.x = p.y; p.y = t; } // the long side runs the other way
  switch (KIND) {
  case PINE: crate(h, p, v(0, 0, 0), v(11.9f, 11.9f, 11.1f), VAR == 1 ? SLATTED : VAR == 2 ? PLAIN | GONE : PLAIN, s0, 0, WOOD); break;
  case SHIP: crate(h, p, v(0, 0, 0), v(11.9f, 11.9f, 11.1f), VAR == 1 ? BRACED | GONE : BRACED, s0, 0, WOOD);
    if (VAR == 0) for (int s = 0; s < 2; s++) { V q = s ? v(p.y, p.x, p.z) : p; float c = fabsf(hypotf(q.x, (q.z - 17.5f) * 1.1f) - 3.2f); U(fmaxf(hypotf(c, q.y - 12.9f) - .5f, q.z - 17.8f), ROPE, s, 0); }
    break;
  case AMMO: // a long army crate: boards under olive paint, steel corners, two hasps, a rope at the end
    crate(h, p, v(0, 0, 0), v(15.2f, 9.2f, 7.9f), PLAIN, s0, 0, GREEN);
    for (int s = -1; s < 2; s += 2) {
      U(bx(sub(p, v(s * 7.4f, 9.5f, 12.6f)), v(1, .5f, 2.4f), .2f), IRON, s, 2); U(cap(p, v(s * 7.4f - .9f, 10.1f, 12), v(s * 7.4f + .9f, 10.1f, 12), .4f), IRON, s, 0);
      for (int e = 0; e < 2; e++) { V q = sub(p, v(s * 14.9f, 9, e ? 14 : 2)); U(bx(q, v(1.5f, .75f, 1.3f), .2f), IRON, 5, 0); q = sub(p, v(15, s * 8.8f, e ? 14 : 2)); U(bx(q, v(.75f, 1.5f, 1.3f), .2f), IRON, 5, 0); }
    }
    { float y = p.y, z = p.z - 11.4f; float c = fabsf(hypotf(y, z * 1.25f) - 3.4f); U(fmaxf(hypotf(c, p.x - 15.9f) - .55f, z - .2f), ROPE, 1, 0); }
    break;
  case ROW: { // crates of a kind, shoved together by more than one pair of hands
    int n = (int)roundf(LEN / 23); float x = -LEN / 2, w0 = LEN / n;
    for (int i = 0; i < n; i++) {
      float w = w0 + (i < n - 1 ? (hs(s0, i, 1) - .5f) * 4 : LEN / 2 - x - w0), z = (i + VAR) % 2 ? 12.6f : 11.2f; int st = (int)(hs(s0, i, 2) * 2.99f);
      int k = st == 0 ? PLAIN : st == 1 ? BRACED : SLATTED; if (hs(s0, i, 5) < .3f) k |= GONE;
      crate(h, p, v(x + w / 2, (hs(s0, i, 3) - .5f) * .7f, 0), v(w / 2 - .45f, 6.9f, z - (k & SLATTED ? 1 : 0)), k, s0 + i * 7, (hs(s0, i, 4) - .5f) * .035f, WOOD); x += w;
    }
    break; }
  case PILE: { // a pallet with two army crates on it, and what was put down on top
    for (int i = 0; i < 3; i++) U(bx(sub(p, v(0, (i - 1) * 12.6f, 1)), v(22.6f, 1.6f, 1), .15f), WOOD, 300 + i, 0);
    { float i = floorf((p.x + 22.6f) / 6.46f); i = cl(i, 0, 6); U(bx(sub(p, v(-22.6f + (i + .5f) * 6.46f, 0, 2.5f)), v(2.5f, 14.6f, .5f), .12f) * .9f, WOOD, 310 + i, 1); }
    crate(h, p, v(-11, .2f, 3), v(10.9f, 13.6f, 5.3f), PLAIN, s0, .012f, GREEN); crate(h, p, v(11.3f, -.2f, 3), v(10.6f, 13.3f, 5.1f), PLAIN | (VAR ? GONE : 0), s0 + 5, -.02f, GREEN);
    if (VAR == 0) {
      crate(h, p, v(-6.6f, -.6f, 14.2f), v(13, 10.4f, 5.3f), BRACED, s0 + 9, .06f, WOOD);
      trunk(h, p, v(15.4f, 2.6f, 14), v(5, 7.4f, 4), s0 + 3, .1f, OLIVE);
    } else {
      crate(h, p, v(6.8f, -1.2f, 14), v(12.4f, 10, 5.6f), SLATTED, s0 + 9, -.07f, WOOD);
      V q = rz(sub(p, v(-14.6f, .6f, 17.4f)), .07f); float r = hypotf(q.x, q.z), a = atan2f(q.z, q.x); // a rolled tarpaulin, tied twice
      float d = fmaxf(r - 3.7f + .22f * sinf(r * 5 + a), fabsf(q.y) - 11.2f) - .35f * (fb(v(a * 1.3f, q.y * .5f, 1), 2) - .5f); U(d * .7f, CANVAS, 1, 1);
      U(hypotf(fabsf(r - 3.9f), fabsf(fabsf(q.y) - 6) - 0) - .42f, ROPE, 2, 0);
    }
    break; }
  case BIN: { // a small dumpster: ribbed steel, lids that no longer shut, rubbish under them
    float L = LEN / 2 - .6f; V q = sub(p, v(0, 0, 14)); float far = bx(q, v(L + 2, 9.5f, 17), 0); if (far > 13) return (H){far, GREEN, 0, 0};
    float dent = 1.1f * ss(.5f, .85f, vn(v(p.x * .1f + SEED, p.y * .1f, p.z * .12f))), tap = .7f * ss(20, 2, p.z);
    float d = bx(q, v(L - .6f - tap, 6.9f - tap, 11), .5f) + dent; float k = fabsf(fmodf(fabsf(p.x) + 100.f + 4.5f, 9) - 4.5f); d -= .65f * ss(1.3f, .7f, k) * (fabsf(p.y) > 5); U(d * .7f, STEEL, 1, 2);
    U(bx(sub(p, v(0, 0, 24.3f)), v(L, 7.5f, 1), .25f) + dent * .5f, STEEL, 2, 0);
    for (int s = -1; s < 2; s += 2) { U(bx(sub(p, v(s * (L - .4f), 0, 15)), v(.9f, 3.4f, 2), .3f), STEEL, 3, 1); for (int e = -1; e < 2; e += 2) { V c = sub(p, v(s * (L - 4), e * 5, 1.5f)); U(fmaxf(hypotf(c.x, c.z) - 1.5f, fabsf(c.y) - .7f), RUBBER, 4, 1); } }
    U((bx(sub(p, v(0, 0, 25)), v(L - 1, 6.3f, .9f), .6f) - 1.6f * (fb(mul(p, .3f), 3) - .45f)) * .6f, CANVAS, 9, 0);
    for (int s = -1; s < 2; s += 2) { V c = sub(p, v(s * L * .5f, -7.3f, 25.6f)); c = rx(c, s > 0 ? .05f + .1f * VAR : .2f - .14f * VAR); c.y -= 7.5f; U((bx(c, v(L * .5f - .35f, 7.7f, .5f), .3f) - .22f * ss(.6f, .2f, fabsf(fabsf(c.x) - L * .2f)) + .5f * (vn(mul(p, .12f)) - .5f)) * .8f, RUBBER, 5 + s, 1); }
    break; }
  case RUBBLE: { // a wall that came down: lumps of concrete, loose brick, rods, all half sunk in their own dirt
    U(mound(p, LEN * .56f, 13.5f, 6.5f, 1.6f), EARTH, 0, 0);
    for (int i = 0; i < 9; i++) { int k = s0 * 13 + i; float t = (i + .5f) / 9 * 2 - 1, r = 3.1f + 4.2f * hs(k, 1, 5) * (1 - .45f * t * t); if (i % 3 == 1) r = fmaxf(r, 5.6f);
      V o = v(t * LEN * .44f, (hs(k, 2, 5) - .5f) * 13, r * (.55f + .35f * hs(k, 3, 5)) + 2.4f * (1 - t * t)); U(lump(sub(p, o), v(r * 1.15f, r * .9f, r * .72f), k), CONC, k, 0); }
    for (int i = 0; i < 14; i++) { int k = s0 * 17 + i + 400; V o = v((hs(k, 1, 6) - .5f) * LEN * 1.05f, (hs(k, 2, 6) - .25f) * 15, .9f + 1.6f * hs(k, 3, 6)); V q = sub(p, o); if (len(q) > 5) continue; q = ry(rz(q, hs(k, 4, 6) * 6.3f), (hs(k, 5, 6) - .5f) * .9f);
      U((bx(q, v(2.3f * (.55f + .45f * hs(k, 6, 6)), 1.15f, .8f), .22f) + .3f * (vn(mul(q, 1.3f)) - .5f)) * .85f, BRICK, k, 0); }
    for (int i = 0; i < 3; i++) { int k = s0 * 19 + i; V a = v((hs(k, 1, 7) - .5f) * LEN * .6f, (hs(k, 2, 7) - .5f) * 6, 5), m = add(a, v((hs(k, 3, 7) - .5f) * 7, (hs(k, 4, 7) - .5f) * 5, 6 + 3 * hs(k, 5, 7))), e = add(m, v((hs(k, 6, 7) - .5f) * 8, 2, 2.5f * hs(k, 7, 7))); U(fminf(cap(p, a, m, .36f), cap(p, m, e, .34f)), RUST, k, 2); }
    break; }
  case SLAB: { // a piece of road stood on its edge
    U(mound(p, LEN * .55f, 12.5f, 7, 1.5f), EARTH, 0, 0); float a = VAR ? .74f : .6f; V q = rx(sub(p, v(0, 1.5f, 9)), -a); q = ry(q, VAR ? .09f : -.07f);
    float ed = 2.4f * (fb(v(q.x * .16f, q.y * .16f, SEED), 3) - .5f); float d = bx(q, v(21 + ed, 14.5f + ed * 1.5f, 2), .3f) + .35f * (fb(mul(q, .5f), 3) - .5f); d = fmaxf(d, -(fabsf(q.x * .9f + q.y * .5f - 4 - 2.5f * sinf(q.y * .4f + SEED) - 1.4f * vn(v(q.y * .6f, 2, SEED))) - .3f)); U(d * .75f, CONC, 7, 0);
    for (int i = 0; i < 6; i++) { V o = v(-17 + i * 6.6f, -14, 0), e = add(o, v((hs(i, s0, 3) - .5f) * 5, -3.5f - 3 * hs(i, s0, 4), (hs(i, s0, 5) - .6f) * 3)); U(cap(q, o, e, .34f), RUST, i, 1); }
    for (int i = 0; i < 6; i++) { int k = s0 * 23 + i; float r = 1.6f + 2.4f * hs(k, 1, 5); U(lump(sub(p, v((hs(k, 2, 5) - .5f) * LEN, 7 + 4 * hs(k, 3, 5), r * .55f)), v(r, r * .8f, r * .7f), k), CONC, k, 0); }
    break; }
  case BERM: { U(mound(p, LEN * .58f, 13.5f, 17, 2.4f), EARTH, 1, 0);
    for (int i = 0; i < 7; i++) { int k = s0 * 29 + i; float r = 1.3f + 2.2f * hs(k, 1, 5); V o = v((hs(k, 2, 5) - .5f) * LEN, (hs(k, 3, 5) - .2f) * 15, 0); o.z = 11 * ss(1, .2f, hypotf(o.x / LEN * 1.9f, o.y / 13)) + .3f; U(lump(sub(p, o), v(r * 1.2f, r, r * .8f), k), CONC, k, 0); }
    break; }
  case CAN: { // a galvanized trash can: fluted sides, rolled hoops, two bail handles. 0 lid on, 1 overfull, 2 lid slid half off, 3 open
    float far = bx(sub(p, v(0, 0, 16)), v(14, 14, 20), 0); if (far > 13) return (H){far, ZINC, 0, 0};
    V q = ry(rx(p, .025f * sinf(SEED * 2)), .03f * cosf(SEED * 3)); q.x += .05f * (q.z - 12) * (VAR == 3) * .5f;
    float a = atan2f(q.y, q.x), r = hypotf(q.x, q.y), dent = 1.5f * ss(.58f, .9f, vn(v(q.x * .17f + SEED * 5, q.y * .17f, q.z * .16f))), oval = .35f * cosf(2 * a + SEED);
    float R = 8.9f + q.z * .068f + oval - dent, mid_ = ss(1.8f, 3.4f, q.z) * ss(23.6f, 22, q.z), flute = .36f * cosf(a * 22) * mid_;
    float wall = fmaxf(r - R - flute, fabsf(q.z - 12.6f) - 12.4f); wall = fmaxf(wall, -fmaxf(r - R + .9f, 3 - q.z)); U(wall * .62f, ZINC, 1, 2);
    U(hypotf(r - R - .15f, q.z - 24.9f) - .55f, ZINC, 2, 0); U(hypotf(r - R - .1f, (q.z - 1.4f) * .7f) - .6f, ZINC, 2, 0); U(hypotf(r - R - .25f, (q.z - 17.2f) * .8f) - .42f, ZINC, 2, 0);
    for (int s = -1; s < 2; s += 2) { V e = rz(q, .785f + (s > 0 ? 0 : 3.1416f) + .5f * sinf(SEED)); e.x -= R + .5f; U(bx(sub(e, v(0, 0, 20.6f)), v(.5f, 2.6f, .9f), .25f), ZINC, 3, 0); V w = v(e.y, e.z, e.x); float c = hypotf(w.x, (w.y - 20.4f) * 1.1f) - 2.3f; U(fmaxf(hypotf(c, w.z - .9f) - .38f, w.y - 20.9f), IRON, 3, 0); }
    float fill = VAR == 1 ? 24.5f : VAR == 3 ? 17.5f : 20; // rubbish
    U(fmaxf(q.z - fill - 2.6f * (fb(mul(q, .42f), 3) - .4f), r - R + .7f) * .55f, CANVAS, 9, 0);
    if (VAR == 1) { // a bag that did not fit, its neck tied, and what was pushed in beside it
      V b = sub(q, v(-1.6f, -1.2f, 28)); float ba = atan2f(b.y, b.x), rr = hypotf(b.x, b.y), cr = 1 - fabsf(2 * vn(v(ba * 2.6f, b.z * .35f, SEED)) - 1); float d = len(v(b.x / 7.6f, b.y / 7.2f, b.z / 5.4f)) - 1; d = d * 5.2f - .75f * cr * cr;
      d = smin(d, fmaxf(rr - 1.1f - .35f * cosf(ba * 7) - .28f * fmaxf(b.z - 6, 0), fabsf(b.z - 6) - 2.1f), 1.4f); U(d * .6f, BAG, 1, 0);
      U(bx(rx(rz(sub(q, v(6, 4, 27)), .5f), .5f), v(2.5f, .5f, 4), .12f) * .9f, PAPER, 1, 0); U(cap(q, v(5.6f, -4, 23), v(8.6f, -5.4f, 30.5f), .95f), PAPER, 2, 0);
    } else if (VAR == 3) { U(bx(rx(rz(sub(q, v(1, 2, 19)), .9f), .7f), v(3.4f, .4f, 3), .1f) * .9f, PAPER, 1, 0); }
    else { // the lid: a shallow dome with a ridge, a skirt and a strap handle
      V l = sub(q, VAR == 2 ? v(3.4f, 2.2f, 25.9f) : v(.3f, .2f, 25.6f)); l = VAR == 2 ? rx(ry(l, .26f), -.20f) : ry(l, -.04f); float lr = hypotf(l.x, l.y) - oval * .5f, la = atan2f(l.y, l.x), dn = .9f * ss(.6f, .9f, vn(v(l.x * .2f + SEED, l.y * .2f, 7)));
      float top = 2.7f - .021f * lr * lr + .32f * ss(.8f, .2f, fabsf(lr - 7.4f)) - dn; float d = fmaxf(fmaxf(l.z - top, lr - 12.1f), -fmaxf(l.z - top + .7f, lr - 11.5f)); d = fmaxf(d, -1.5f - l.z); U(d * .6f, ZINC, 4, 0);
      U(hypotf(lr - 12, l.z + 1.4f) - .5f, ZINC, 4, 0); V h2 = rz(l, la * 0 + .6f); float c = hypotf(h2.x, (h2.z - 2) * 1.15f) - 3; U(fmaxf(bx(v(c, h2.y, 0), v(.32f, .95f, 1), .15f), 2 - h2.z) * .85f, IRON, 4, 0);
    }
    break; }
  }
  return hh;
}
static V grad(V p, float e) { float d = map(p).d; return nrm(v(map(v(p.x + e, p.y, p.z)).d - d, map(v(p.x, p.y + e, p.z)).d - d, map(v(p.x, p.y, p.z + e)).d - d)); }
static float ao(V p, V n, float r) { float s = 0, w = 1, t = 0; for (int i = 1; i < 6; i++) { float e = r * i / 5; s += w * cl(map(add(p, mul(n, e))).d / e, 0, 1); t += w; w *= .75f; } return s / t; }
static float shad(V o, V d, float T, float k) { float r = 1, t = .25f; for (int i = 0; i < 90 && t < T; i++) { float e = map(add(o, mul(d, t))).d; if (e < .01f) return 0; r = fminf(r, k * e / t); t += cl(e, .12f, 3); } return r; }
static const V SUN = {-.30f, .52f, .80f};
static V shade(V p, V rd, H h) {
  V n = grad(p, .05f), c = v(.2f, .2f, .2f), s = add(p, v(SEED * 3.1f, SEED * 1.7f, 0)); if (TURN) { float t = s.x; s.x = s.y; s.y = t; }
  float big = fb(mul(s, .09f), 3), mid = fb(mul(s, .38f), 4), fin = vn(mul(s, 2.6f)), up = cl(n.z, 0, 1), sp = .1f, gl = .6f, edge = 0, rough = .25f;
  float A = ao(p, n, 3.2f); { V m = grad(p, .55f); edge = ss(.03f, .3f, 1 - dot(m, n)); } // where it has been knocked and rubbed
  float mud = ss(7, .5f, p.z + 5 * (mid - .5f)), run = ss(.5f, .75f, vn(v(s.x * .9f + s.y * .9f, 4, s.z * .07f))) * (1 - up);
  switch (h.m) {
  case WOOD: case GREEN: {
    float j = hs((int)h.id, 9, 1), j2 = hs((int)h.id, 9, 2); V g = h.ax == 0 ? v(s.x * .11f, s.y * 1.5f, s.z * 1.5f) : h.ax == 1 ? v(s.x * 1.5f, s.y * .11f, s.z * 1.5f) : h.ax == 2 ? v(s.x * 1.5f, s.y * 1.5f, s.z * .11f) : v(s.x * .5f, s.y * .5f, s.z * .9f); g = add(g, v(h.id * 3.7f, h.id * 1.3f, 0));
    float gr = fb(g, 4), fi = 1 - fabsf(2 * fb(mul(g, 2.1f), 2) - 1), split = ss(.80f, .95f, fi) * ss(.45f, .7f, vn(mul(g, .6f)));
    V old = mixv(v(.150f, .128f, .104f), v(.205f, .182f, .155f), j), raw = mixv(v(.150f, .092f, .050f), v(.235f, .152f, .086f), j); // gray where the weather got at it, brown where it did not
    c = mixv(raw, old, cl(.02f + .75f * j2 + .9f * (big - .5f) + .3f * up, 0, 1)); c = mul(c, .42f + 1.05f * gr); c = mixv(c, v(.022f, .017f, .013f), split * .8f);
    if (h.m == GREEN) { float ch = ss(.57f, .64f, mid * .62f + big * .2f + .24f * gr + .2f * edge); c = mixv(mul(mixv(v(.050f, .060f, .036f), v(.074f, .083f, .050f), j), .6f + .8f * mid), mul(c, .85f), ch); }
    c = mixv(c, mul(c, 1.55f), edge * .5f * (1 - mud)); c = mixv(c, v(.045f, .037f, .028f), .75f * mud); c = mixv(c, v(.050f, .060f, .030f), .35f * ss(.6f, .75f, mid) * ss(8, 2, p.z));
    c = mul(c, 1 - .35f * run); sp = .08f; gl = .75f; rough = .35f; break; }
  case INSIDE: c = v(.010f, .008f, .007f); sp = 0; break;
  case OLIVE: case STEEL: {
    V a = h.m == OLIVE ? v(.060f, .068f, .040f) : v(.040f, .068f, .055f), b = h.m == OLIVE ? v(.088f, .096f, .058f) : v(.062f, .098f, .078f); c = mul(mixv(a, b, big), .72f + .55f * mid);
    if (h.id == 2 && h.m == STEEL) c = mul(c, .8f); float ch = cl(ss(.56f, .66f, mid * .6f + big * .35f + .18f * edge + .1f * mud + .05f * fin), 0, 1);
    V ru = mixv(v(.125f, .052f, .024f), v(.058f, .034f, .024f), ss(.35f, .65f, fb(mul(s, 1.1f), 3))); c = mixv(c, ru, ch); c = mixv(c, v(.095f, .045f, .024f), .55f * run * ss(.42f, .6f, mid)); c = mixv(c, v(.19f, .185f, .17f), .5f * edge * ss(.5f, .7f, fin) * (1 - ch));
    c = mixv(c, v(.046f, .039f, .030f), .7f * mud); sp = .5f * (1 - .7f * ch) * (1 - mud); gl = .42f; rough = .1f; break; }
  case IRON: c = mixv(v(.085f, .083f, .078f), v(.085f, .042f, .022f), ss(.4f, .62f, mid)); sp = .9f; gl = .35f; break;
  case RUST: c = mixv(v(.13f, .056f, .028f), v(.060f, .038f, .028f), ss(.4f, .6f, mid)); sp = .3f; gl = .5f; break;
  case CONC: { float j = hs((int)h.id, 5, 5); c = mul(mixv(v(.150f, .144f, .132f), v(.215f, .205f, .186f), .55f * big + .45f * j), .5f + .9f * mid); c = mul(c, .84f + .32f * fin); float pe = vn(mul(s, 1.15f)); c = mixv(c, mixv(v(.10f, .085f, .07f), v(.26f, .25f, .23f), hs((int)floorf(s.x), (int)floorf(s.y), (int)floorf(s.z))), .5f * ss(.70f, .82f, pe));
    c = mixv(c, mul(c, 1.3f), edge * .4f); c = mixv(c, v(.045f, .040f, .033f), .5f * ss(.5f, .72f, big * .5f + mid * .5f) + .35f * run); c = mixv(c, v(.060f, .066f, .040f), .6f * up * ss(.52f, .64f, mid * .6f + big * .4f)); c = mixv(c, v(.060f, .048f, .036f), .8f * ss(5, .5f, p.z + 4 * (mid - .5f))); sp = .07f; rough = .5f; break; }
  case BRICK: { float j = hs((int)h.id, 5, 6); c = mul(mixv(v(.135f, .050f, .034f), v(.200f, .088f, .056f), j), .55f + .9f * mid); c = mixv(c, v(.20f, .19f, .17f), .55f * ss(.55f, .68f, fb(mul(s, .9f), 2))); c = mixv(c, v(.05f, .042f, .034f), .5f * mud); sp = .05f; rough = .4f; break; }
  case EARTH: { c = mul(mixv(v(.056f, .044f, .032f), v(.098f, .078f, .056f), mid), .6f + .8f * fin); float mo = ss(.44f, .60f, big * .55f + mid * .45f + .12f * up) * (h.id ? 1 : .55f); V gr = mul(mixv(v(.040f, .044f, .024f), v(.092f, .084f, .050f), fb(mul(s, 1.3f), 3)), .55f + .95f * vn(v(s.x * 3.1f, s.y * 3.1f, s.z * .9f))); c = mixv(c, gr, mo * (.35f + .65f * up)); c = mixv(c, v(.17f, .16f, .145f), .6f * ss(.74f, .82f, vn(mul(s, 1.5f))) * (1 - mo)); sp = .04f; rough = .8f; break; }
  case ZINC: { // galvanized once: gray spangle, white bloom, rust from the seams and the foot up
    float sg = hs((int)floorf(s.x * 1.1f + mid * 3), (int)floorf(s.y * 1.1f + big * 3), (int)floorf(s.z * 1.1f)); c = mul(mixv(v(.098f, .102f, .100f), v(.158f, .162f, .156f), big), .62f + .5f * mid + .16f * sg);
    c = mixv(c, v(.20f, .20f, .19f), .4f * ss(.58f, .72f, fb(mul(s, .7f), 3))); float ru = cl(ss(.60f, .70f, mid * .62f + big * .3f + .2f * ss(5, .5f, p.z) + .1f * (h.id == 2)), 0, 1);
    c = mixv(c, mixv(v(.120f, .052f, .025f), v(.058f, .036f, .026f), ss(.35f, .65f, fb(mul(s, 1.1f), 3))), ru); c = mixv(c, v(.085f, .046f, .027f), .6f * run * ss(.4f, .6f, mid)); c = mul(c, .55f + .45f * A); c = mixv(c, v(.046f, .039f, .030f), .6f * mud); sp = .5f * (1 - .8f * ru); gl = .45f; rough = .1f; break; }
  case BAG: c = mul(v(.018f, .018f, .020f), .7f + .8f * mid); sp = 1.1f; gl = .28f; rough = .2f; break;
  case PAPER: c = mul(mixv(v(.20f, .145f, .09f), v(.30f, .27f, .21f), h.id - 1), .55f + .8f * mid); sp = .04f; break;
  case ROPE: c = mul(v(.20f, .155f, .10f), .5f + .9f * (.5f + .5f * sinf((s.x + s.y + s.z) * 4.5f))); sp = .04f; break;
  case CANVAS: c = mul(mixv(v(.070f, .072f, .050f), v(.105f, .104f, .074f), big), .5f + .95f * mid); c = mul(c, .85f + .3f * fin); if (h.id == 9) c = mixv(v(.03f, .03f, .032f), v(.16f, .15f, .13f), ss(.55f, .62f, fb(mul(s, .34f), 2))); sp = .07f; rough = .4f; break;
  case RUBBER: c = mul(v(.040f, .041f, .040f), .6f + .9f * mid); c = mixv(c, v(.10f, .092f, .078f), .45f * up * ss(.45f, .7f, mid)); sp = .25f; gl = .55f; break;
  }
  // stencils and nails: painted on, so they wear off with the wood
  if (KIND == SHIP && h.m == WOOD && n.y > .7f && fabsf(p.z - 11) < 5.5f) { V q = v(p.x + 6.4f, 0, p.z); int a = (int)floorf(q.x / 2.3f); float fx = q.x / 2.3f - a; if (a >= 0 && a < 6 && a != 3 && fabsf(p.z - 15.6f) < 1.5f && fx > .2f && hs(a * 3 + (int)(fx * 3), (int)((p.z + 9) * 1.4f), VAR + 3) < .62f && mid < .56f) c = mul(c, .32f); }
  n = nrm(add(n, mul(v(vn(mul(s, 1.9f)) - .5f, vn(mul(add(s, v(40, 0, 0)), 1.9f)) - .5f, vn(mul(add(s, v(0, 40, 0)), 1.9f)) - .5f), rough)));
  V O = add(p, mul(n, .12f)), vw = mul(rd, -1), L = nrm(SUN); c = mul(c, h.m == WOOD ? .74f : h.m == CONC ? .66f : .86f);
  float ndl = cl(dot(n, L), 0, 1), sh = ndl > 0 ? shad(O, L, 60, 7) : 0, e = mx(140, 6, sqrtf(gl)), spc = sp * powf(cl(dot(n, nrm(add(L, vw))), 0, 1), e) * (e + 8) / 60, fr = powf(1 - cl(dot(n, vw), 0, 1), 4);
  V k = mul(v(2.05f, 1.9f, 1.68f), ndl * sh), sky = mul(v(.86f, .93f, 1.02f), (.26f + .36f * cl(n.z * .5f + .5f, 0, 1)) * A * (.55f + .45f * A));
  V col = mulv(c, add(k, sky)); col = add(col, mul(v(1.15f, 1.08f, .95f), spc * ndl * sh)); return add(col, mul(v(.20f, .225f, .25f), sp * .35f * (fr + .10f) * A * (1.2f - gl)));
}
static int W, HH; static float PX, OX, OY, *IM; static const float KK = .82f, ZS = .98f;
enum { SS = 3 };
static void *work(void *q) {
  for (int y = (int)(long)q; y < HH; y += 4) for (int x = 0; x < W; x++) {
    float r = 0, g = 0, b = 0, a = 0;
    for (int s = 0; s < SS * SS; s++) {
      float sx = (x + (s % SS + .5f) / SS) / PX - OX, sy = (y + (s / SS + .5f) / SS) / PX - OY, e = sx / KK, f = 2 * sy / KK;
      V d = nrm(v(-1, -1, -KK / ZS)), o = sub(v((e + f) / 2, (f - e) / 2, 0), mul(d, 120)); float t = 0; int hit = 0; H h;
      for (int i = 0; i < 420 && t < 300; i++) { V p = add(o, mul(d, t)); if (p.z < 0) break; h = map(p); if (h.d < .018f) { hit = 1; break; } t += h.d * .86f; }
      if (hit) { V c = shade(add(o, mul(d, t)), d, h); r += c.x; g += c.y; b += c.z; a += 1; }
      else { V p = add(o, mul(d, -o.z / d.z)); p.z = .02f; float e2 = map(p).d; if (e2 < 12) { float A = ao(p, v(0, 0, 1), 7), sh = shad(p, nrm(SUN), 30, 5); a += cl((.70f * (1 - A) + .40f * (1 - sh) * ss(12, 3, e2)) * ss(12, 5, e2), 0, .8f); } } // what it does to the ground
    }
    float n = SS * SS, *w = IM + (y * W + x) * 4; w[0] = r / n; w[1] = g / n; w[2] = b / n; w[3] = a / n;
  }
  return 0;
}
int main(int c, char **a) {
  if (c < 12) return 1;
  KIND = atoi(a[2]); VAR = atoi(a[3]); TURN = atoi(a[4]); LEN = atof(a[5]); SEED = atof(a[6]); PX = atof(a[7]); W = atof(a[8]) * PX; HH = atof(a[9]) * PX; OX = atof(a[10]); OY = atof(a[11]);
  IM = calloc(W * HH * 4, 4); pthread_t t[4]; for (long i = 0; i < 4; i++) pthread_create(t + i, 0, work, (void *)i); for (int i = 0; i < 4; i++) pthread_join(t[i], 0);
  unsigned char *o = malloc(W * HH * 4);
  for (int i = 0; i < W * HH; i++) { float A = IM[i * 4 + 3]; for (int k = 0; k < 3; k++) { float x = A > 0 ? IM[i * 4 + k] / A : 0; x = x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f); x = x < .0031308f ? x * 12.92f : 1.055f * powf(x, 1 / 2.4f) - .055f; o[i * 4 + k] = cl(x, 0, 1) * 255 + .5f; } o[i * 4 + 3] = cl(A, 0, 1) * 255 + .5f; }
  FILE *f = fopen(a[1], "wb"); fwrite(o, 1, W * HH * 4, f); fclose(f); printf("%d %d\n", W, HH); return 0;
}
