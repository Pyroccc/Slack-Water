// Slack Water art tool: cars left in the street, and the tents and the watchtower in a base yard.
// Carved as distance fields and lit from the upper left, in the same view and light as sc8.c. x and y are the ground, z is up, one unit is one world pixel.
//   gcc -O3 -march=native -ffast-math -o camp camp.c -lm -lpthread
//   ./camp out.raw kind variant yaw open seed pixels width height left top   (bake-camp.py does all of them)
// Whatever takes the color of its owner (car paint, a faction's cloth) is written as extra green, and the game swaps that for the color: see dyeCast() in cars.js.
#include <math.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
typedef struct { float d; int m; float id; } H;
enum { PAINT = 1, GLASS, TIRE, RIM, TRIM, DARK, SEAT, CHROME, PAPER, CANVAS, FLAP, CLOTH, LOG, PLANK, ROPE, IRON, TIN, BAG, LAMP, WEBB };
enum { SEDAN, WAGON, PICKUP, VAN, TENT, TOWER };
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
F smax(float a, float b, float k) { return -smin(-a, -b, k); }
F bx(V p, V b, float r) { V q = v(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); return len(v(fmaxf(q.x, 0), fmaxf(q.y, 0), fmaxf(q.z, 0))) + fminf(fmaxf(q.x, fmaxf(q.y, q.z)), 0) - r; }
F cap(V p, V a, V b, float r) { V ba = sub(b, a), pa = sub(p, a); float t = cl(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, t))) - r; }
VV rz(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.y * s, -p.x * s + p.y * c, p.z); }
VV ry(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
VV rx(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x, p.y * c + p.z * s, -p.y * s + p.z * c); }
F seg(float x, float y, float ax, float ay, float bx_, float by) { float ex = bx_ - ax, ey = by - ay, t = cl(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9f), 0, 1); return hypotf(x - ax - ex * t, y - ay - ey * t); }

static int KIND, VAR, OPEN, SIDE; static float YAW, SEED;
#define U(dd, mm, ii) do { float q_ = (dd); if (q_ < h->d) { h->d = q_; h->m = mm; h->id = ii; } } while (0)

/* ---------- cars: two outlines seen from the side, body and cabin, each swept across and rounded over ---------- */
enum { GX = 400, GZ = 200 }; static const float GS = .2f, G0 = -40, GZ0 = -6; // the outlines, as distances on a grid
static float GRID[2][GZ][GX];
typedef struct { float u[18][2]; int n; } OUT; // a smooth closed curve through these
static const OUT BODY[4] = {
  {{{-27.6, 4}, {-28.9, 6.6}, {-28.8, 11}, {-27.7, 14}, {-24.5, 15.1}, {-17, 15.5}, {0, 15}, {13, 14.5}, {19.5, 13.5}, {25, 11.7}, {28, 9.4}, {28.9, 6.6}, {27.8, 3.9}, {20, 3}, {0, 2.8}, {-20, 3}}, 16},
  {{{-28.6, 4}, {-29.8, 6.6}, {-29.8, 11}, {-29.2, 14.4}, {-26, 15.6}, {-15, 15.6}, {0, 15.1}, {13, 14.6}, {20, 13.6}, {26, 11.8}, {29, 9.4}, {29.9, 6.6}, {28.8, 3.9}, {20, 3}, {0, 2.8}, {-20, 3}}, 16},
  {{{-30.2, 5.2}, {-30.7, 7.5}, {-30.6, 13}, {-30.2, 16.1}, {-28, 16.6}, {-16, 16.5}, {0, 16.4}, {12, 16.5}, {20, 16}, {27, 14.6}, {30.2, 12.2}, {30.9, 8}, {29.6, 4.8}, {20, 4}, {0, 3.8}, {-20, 4}}, 16},
  {{{-28.8, 4}, {-29.7, 6.5}, {-29.7, 12}, {-29.6, 17}, {-27, 18}, {-12, 18}, {4, 17.8}, {15, 17.4}, {21, 16}, {26.5, 13.6}, {29.2, 10.6}, {29.9, 7}, {28.6, 3.9}, {20, 3.1}, {0, 3}, {-20, 3.1}}, 16}};
static const OUT CABIN[4] = {
  {{{-20.8, 13}, {-20.3, 15}, {-15.5, 18.8}, {-10, 21.5}, {-3, 22.5}, {3, 22}, {7.5, 19.5}, {13.2, 15}, {15, 13}, {0, 11}}, 10},
  {{{-29, 13}, {-29, 15.4}, {-27.6, 19.6}, {-25.4, 22.2}, {-14, 23.1}, {-3, 23}, {3, 22.3}, {7.8, 19.6}, {13.8, 15}, {15.6, 13}, {0, 11}}, 11},
  {{{-6.4, 14}, {-6.6, 17}, {-5.8, 22}, {-4, 24.4}, {2, 24.9}, {5.6, 23.9}, {9, 20.6}, {13.4, 16.6}, {15, 14}, {4, 12}}, 10},
  {{{-29.1, 14}, {-29.3, 18}, {-28.9, 26}, {-27.4, 29.6}, {-20, 30.5}, {0, 30.4}, {8, 29.5}, {12.6, 26}, {18.6, 18.6}, {21, 14}, {0, 12}}, 11}};
static const float WHL[4][3] = {{-17.6, 18.2, 4.7}, {-18.2, 18.8, 4.7}, {-18.4, 19.6, 5.5}, {-18, 19.2, 5}}; // rear, front, how big
static const float HALF[4] = {12.9f, 12.9f, 13.3f, 13.6f}; // half the width
static const float BELT[4] = {15.1f, 15.3f, 16.6f, 18.3f}, ROOF[4] = {22.5f, 23.1f, 24.9f, 30.5f};
static void outline(const OUT *o, float g[GZ][GX]) {
  enum { M = 10 }; static float P[18 * M][2]; int n = o->n, N = n * M;
  for (int i = 0; i < n; i++) for (int j = 0; j < M; j++) for (int k = 0; k < 2; k++) {
    float a = o->u[(i + n - 1) % n][k], b = o->u[i][k], c = o->u[(i + 1) % n][k], d = o->u[(i + 2) % n][k], t = j / (float)M;
    P[i * M + j][k] = .5f * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  }
  for (int z = 0; z < GZ; z++) for (int x = 0; x < GX; x++) {
    float X_ = G0 + x * GS, Z = GZ0 + z * GS, d = 1e9f; int in = 0;
    for (int i = 0, j = N - 1; i < N; j = i++) { d = fminf(d, seg(X_, Z, P[j][0], P[j][1], P[i][0], P[i][1])); if ((P[i][1] > Z) != (P[j][1] > Z) && X_ < (P[j][0] - P[i][0]) * (Z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) in = !in; }
    g[z][x] = in ? -d : d;
  }
}
F prof(int w, float x, float z) { float a = cl((x - G0) / GS, 0, GX - 1.01f), b = cl((z - GZ0) / GS, 0, GZ - 1.01f); int i = a, j = b; a -= i; b -= j; return mx(mx(GRID[w][j][i], GRID[w][j][i + 1], a), mx(GRID[w][j + 1][i], GRID[w][j + 1][i + 1], a), b); }
F wheelR(float f, float u, float *e) { const float *w = WHL[KIND]; *e = f > 0 ? w[1] : w[0]; return hypotf(f - *e, u - w[2] + .5f); }
F bodyW(float f, float u) { // half the width of the body here: rounded off toward the ends, fullest at the crease, swollen over the wheels
  float e, t = fmaxf(0, (fabsf(f) - 13) / 17), w = HALF[KIND] - (KIND == VAN ? 2.1f : KIND == PICKUP ? 2 : 3.6f) * t * t * (f > 0 ? 1.1f : .85f);
  float q = u - 10.5f; w -= (q > 0 ? .030f : .020f) * q * q; w -= .22f * ss(.9f, .1f, fabsf(u - 7.6f)) * ss(24, 20, fabsf(f));
  float r = wheelR(f, u, &e) - WHL[KIND][2]; w += .55f * expf(-(r - 1.6f) * (r - 1.6f) * .35f);
  return w;
}
F cabW(float f, float u) { float q = fmaxf(0, u - BELT[KIND] + 1.2f), t = fmaxf(0, (f - 4) / 14), b = fmaxf(0, (-f - 10) / 20); return HALF[KIND] - .9f - (KIND == VAN ? .085f : .30f) * q - (KIND == VAN ? .006f : .010f) * q * q - 1.7f * t * t - (KIND == SEDAN ? 2.2f : .9f) * b * b; }
// how far inside a window this is: below nought is frame. which: 1 side, 2 front, 3 back
static float pane(float f, float ar, float u, int *which) {
  float pc = prof(1, f, u), w = cabW(f, u), side = ar - w, in; *which = 0;
  if (side > pc - .15f) {
    static const float P0[4][4] = {{-.6f, -11.6f, 99, 99}, {-.4f, -12.4f, 99, 99}, {99, 99, 99, 99}, {5.4f, 99, 99, 99}}; // the posts between side windows
    if (KIND == VAN && f < 5.4f) return -1;
    in = fminf(-pc - (KIND == PICKUP ? 1.5f : 1.35f), u - BELT[KIND] - .55f); for (int i = 0; i < 4; i++) in = fminf(in, fabsf(f - P0[KIND][i]) - .5f); *which = 1; return in;
  }
  float n = prof(1, f + .2f, u) - prof(1, f - .2f, u), top = ROOF[KIND] - (KIND == VAN ? 2.4f : 1.9f);
  if (fabsf(n) < .12f) return -1;
  if (f > 0) { in = fminf(fminf(u - BELT[KIND] - .1f, top - u), -side - .95f); *which = 2; return in; }
  float bot = BELT[KIND] + (KIND == SEDAN ? .7f : .9f); in = fminf(fminf(u - bot, top - .1f - u), -side - (KIND == VAN ? 1.8f : 1.2f)); if (KIND == VAN) in = fminf(in, fabsf(ar) - .5f); *which = 3; return in;
}
static void car(H *h, V p) {
  float f = p.x, r = p.y * SIDE, u = p.z, ar = fabsf(r); const float *W = WHL[KIND]; float hw = HALF[KIND], belt = BELT[KIND], roof = ROOF[KIND]; // r > 0 is the side we see
  float far = bx(sub(p, v(0, 0, roof * .5f)), v(31.5f, 15, roof * .5f + 1), 0); if (!OPEN && far > 18) { h->d = far; return; } if (OPEN && far > 30) { h->d = far - 15; return; }
  f += .12f * sinf(u * .3f);
  float pb = prof(0, f, u), sb = ar - bodyW(f, u), b = smax(pb, sb, 2.1f), e, wr = wheelR(f, u, &e);
  float pc = prof(1, f, u), c = smax(pc, ar - cabW(f, u), KIND == VAN ? 1.8f : 1.5f); int wh;
  if (c < 1.2f) c += .32f * ss(-.1f, .25f, pane(f, ar, u, &wh));
  float d = smin(b, c, .7f); int m = PAINT;
  d += .35f * ss(.55f, .85f, vn(v(f * .17f + SEED, r * .2f, u * .25f))) * ss(.6f, .9f, vn(v(f * .09f, r * .1f + SEED, 3))) * 2; // knocks
  if (KIND == PICKUP) { float q = bx(v(f + 18.3f, ar, u - 15.5f), v(10.9f, 10.9f, 6.5f), .6f); if (-q > d) { d = -q; m = TRIM; } }
  { float q = fmaxf(wr - W[2] - 1.0f, 7.6f - ar); if (-q > d) { d = -q; m = DARK; } }
  if (OPEN) { // the nearer front door is open, and the back
    float q = bx(v(f - (KIND == VAN ? 11.6f : 5.6f), r - hw, u - (5.4f + roof - 2.6f) * .5f), v(KIND == VAN ? 4.6f : 5.4f, 9.5f, (roof - 8) * .5f), 1.2f); if (-q > d) { d = -q; m = DARK; }
    if (KIND == SEDAN) { q = bx(v(f + 23.7f, ar, u - 14.4f), v(3.6f, 9, 6.8f), .8f); if (-q > d) { d = -q; m = DARK; } }
    if (KIND == WAGON || KIND == VAN) { q = bx(v(f + 30, ar, u - (roof + 5) * .5f), v(13, KIND == VAN ? 11 : 9.8f, (roof - 8.5f) * .5f), .8f); if (-q > d) { d = -q; m = DARK; } }
    if (KIND == PICKUP) { q = bx(v(f + 31, ar, u - 14), v(3, 10.9f, 4.9f), .2f); if (-q > d) { d = -q; m = TRIM; } }
  }
  U(d * .72f, m, 0);
  if (ar > 6) for (int i = 0; i < 2; i++) { // wheels, standing on soft tires
    V q = v(f - W[i], ar - 10.9f, u - W[2] + .55f); float a = hypotf(q.x, q.z), R = W[2], o = fmaxf(a - R, fabsf(q.y) - 1.9f - .35f * ss(0, -R, q.z)); if (o > 4) { U(o, TIRE, 0); continue; }
    float t = smax(a - R, fabsf(q.y) - 1.9f - .45f * ss(-R * .3f, -R, q.z), .9f); t = fmaxf(t, -fmaxf(a - R * .66f, .9f - q.y)); U(t * .85f, TIRE, 0);
    float an = atan2f(q.z, q.x), hole = cosf(an * (KIND == PICKUP ? 8 : 6)); float y = 1.15f - .5f * ss(R * .15f, R * .6f, a) + .5f * ss(R * .5f, R * .62f, a);
    U((fmaxf(a - R * .68f, q.y - y) + .5f * ss(.1f, .7f, hole) * ss(R * .2f, R * .3f, a) * ss(R * .6f, R * .5f, a)) * .7f, RIM, i);
  }
  { // bumpers, following the ends round
    float w = bodyW(f, 7) + .55f, lo = KIND == PICKUP ? 5.6f : 4.6f, hi = KIND == PICKUP ? 9 : 8.6f, ends = KIND == PICKUP ? 27.5f : 24.2f;
    if (fabsf(f) > ends - 2) { float q = smax(smax(prof(0, f, 7) - .75f, ar - w, 2), fabsf(u - (lo + hi) * .5f) - (hi - lo) * .5f, .7f); q = fmaxf(q, ends - fabsf(f)); U(q * .7f, KIND == PICKUP || KIND == VAN ? CHROME : TRIM, 1); }
  }
  { float mf = KIND == VAN ? 14.2f : KIND == PICKUP ? 9.6f : 9.2f; V q = v(f - mf, ar - hw - .35f, u - belt - 1.5f); float k = bx(q, v(.8f, 1.25f, KIND > WAGON ? 1.7f : 1.05f), .7f); U(k, KIND == PICKUP ? CHROME : PAINT, 5); U(cap(v(f, ar, u), v(mf + .4f, hw - 2, belt + .3f), v(mf + .2f, hw - .3f, belt + 1.1f), .4f), TRIM, 2); }
  if (KIND == PICKUP || KIND == VAN) U(cap(v(f, r, u), v(KIND == VAN ? 17.5f : 14, -hw + 1.5f, belt - 1), v(KIND == VAN ? 14 : 11, -hw + 1, belt + 12), .16f), IRON, 2); // aerial
  if (KIND == WAGON) for (int i = 0; i < 2; i++) U(cap(v(f, ar, u), v(-24, 7.8f, roof + .7f), v(-1, 8, roof + 1), .33f), TRIM, 3); // roof rails
  if (KIND == VAN) for (int i = 0; i < 3; i++) { float x = -22 + i * 11; U(cap(v(f, ar, u), v(x, 0, roof + 1.5f), v(x, 9.4f, roof + 1.3f), .4f), IRON, 3); U(cap(v(f, ar, u), v(x, 9.4f, roof + 1.3f), v(x, 9.9f, roof - 1.5f), .35f), IRON, 3); }
  if (KIND == PICKUP && VAR == 0) { V q = rz(sub(v(f, r, u), v(-20, 2, 11.6f)), .25f); U(bx(q, v(4, 5, 2.7f), .5f), SEAT, 8); q = sub(v(f, r, u), v(-12.3f, -5.4f, 11)); float a = hypotf(hypotf(q.x, q.y) - 3.2f, q.z) - 1.9f; U(a, TIRE, 1); }
  if (OPEN) {
    float df = KIND == VAN ? 16 : 11; // seats, the door on its hinge, and the lid
    V s = v(f - (KIND == VAN ? 9.5f : 3.2f), ar - 5.6f, u); U(bx(sub(s, v(.6f, 0, 8.6f)), v(3.6f, 3.6f, 1.6f), 1), SEAT, 1); U(bx(ry(sub(s, v(-3.4f, 0, 13.6f)), .2f), v(1.2f, 3.5f, 5.4f), 1), SEAT, 2);
    V q = rz(v(f - df, r - hw + .4f, u), 1.02f); // turned out on its front edge
    float dl = KIND == VAN ? 9 : 10.2f, zb = 5, zt = belt; V w = v(q.x + dl * .5f, q.y + .2f - .012f * (u - 10) * (u - 10) * 0, u - (zb + zt) * .5f);
    float dr = bx(w, v(dl * .5f, .65f, (zt - zb) * .5f), .55f); U(dr * .9f, PAINT, 7);
    V fr = v(q.x + dl * .5f, q.y + .12f * (u - belt), u - (belt + roof - 2.4f) * .5f); float ho = (roof - 2.4f - belt) * .5f + .4f, o = bx(fr, v(dl * .5f - .2f - .35f * fmaxf(0, fr.z), .4f, ho), .3f), i_ = bx(fr, v(dl * .5f - 1.1f - .35f * fmaxf(0, fr.z), 2, ho - .8f), .2f); U(fmaxf(o, -i_) * .85f, PAINT, 7);
    if (KIND == SEDAN) { V l = ry(v(f + 20, ar, u - 15.6f), -1.12f); l.x += 5; U(bx(v(l.x, ar, l.z + .012f * ar * ar), v(5.1f, 9.6f, .5f), .4f) * .9f, PAINT, 7); }
    if (KIND == WAGON) { V l = ry(v(f + 26.6f, ar, u - 22.4f), .18f); l.x += 6.4f; U(bx(v(l.x, ar, l.z + .01f * ar * ar), v(6.6f, 10.2f - .1f * fabsf(l.x), .5f), .4f) * .9f, l.x < 4.6f && l.x > -4.9f && ar < 8.6f && l.x < .5f ? GLASS : PAINT, 7); }
    if (KIND == VAN) { V l = rz(v(f + 29.3f, ar - 12.1f, u - 16.6f), 1.95f); l.x += 5.9f; l.y = -l.y; V l2 = rz(v(f + 29.3f, ar - 12.1f, u - 16.6f), -.45f); l2.x += 5.7f; U(bx(l2, v(5.7f, .55f, 11), .4f) * .9f, PAINT, 7); }
    if (KIND == PICKUP) { V l = ry(v(f + 30.2f, ar, u - 8.3f), .1f); l.x += 3.9f; U(bx(l, v(4, 10.7f, .6f), .3f), PAINT, 7); }
    for (int i = 0; i < 5; i++) { float a = hs(i, KIND, 3), b2 = hs(i, KIND, 5); V o2 = v(-15 + 24 * a, hw + 4.5f + 8 * b2, .25f), t = rz(sub(v(f, r, u), o2), a * 9); // what was in it is on the road
      if (i < 3) U(bx(v(t.x, t.y, t.z - .2f * sinf(t.x * 1.7f)), v(1.5f, 1.1f, .12f), .05f) * .8f, PAPER, i); else U((bx(t, v(2.6f, 1.9f, .8f), .7f) - .8f * (vn(v(t.x * .8f, t.y * .8f, SEED + i)) - .5f)) * .6f, CLOTH, i); }
  }
}

/* ---------- a tent: canvas over a ridge pole, walls laced down, guys and pegs ---------- */
static void tent(H *h, V p) { // 74 along x, 58 along y, the door is at the near end
  float far = bx(sub(p, v(0, 0, 22)), v(39, 31, 24), 0); if (far > 20) { h->d = far; return; }
  const float X_ = 33.5f, Y_ = 22.5f, EA = 15.5f, RI = 42.5f; float x = p.x, y = p.y, z = p.z, ay = fabsf(y);
  float bay = .5f - .5f * cosf((x + X_) / (2 * X_) * 6.2832f * 2); // how far it is from a pole
  float rid = RI - 1.7f * bay, ev = EA - .7f * (.5f - .5f * cosf((x + X_) / (2 * X_) * 6.2832f * 4));
  float s = ay / (Y_ + 2.2f), sag = 2.7f * sinf(fminf(s, 1) * 3.1416f) * (.55f + .45f * bay), top = mx(rid, ev, s) - sag; // the roof, hanging between its edges
  float fold = .45f * sinf(x * .9f + 2 * vn(v(x * .2f, y * .2f, SEED))) * ss(.3f, 1, s) + 1.1f * (fb(v(x * .13f, y * .13f + SEED, z * .1f), 3) - .5f);
  float nz = (RI - EA) / (Y_ + 2), k = 1 / sqrtf(1 + nz * nz * .9f);
  float roofd = (z - top - fold * .6f) * k, sh = fmaxf(roofd, -(roofd + .55f)); sh = fmaxf(sh, fmaxf(fabsf(x) - X_ - 1.1f, ay - Y_ - 2.4f)); U(sh * .62f, CANVAS, 0);
  { float q = fmaxf(fabsf(ay - Y_ - 2.1f) - .22f, fmaxf(fabsf(z - ev + 1.6f + .5f * fabsf(sinf(x * .55f))) - 1.5f, fabsf(x) - X_ - 1)); U(q * .6f, CANVAS, 1); } // the skirt under the eaves
  float pl = .55f * sinf(x * 1.25f + 3 * vn(v(x * .15f, 1, SEED))) * ss(EA, 2, z), wl = ay - Y_ + pl * .6f - .9f * ss(4, 0, z) * (.5f + vn(v(x * .3f, 2, SEED))); // side walls in folds
  float wd = fmaxf(fmaxf(fabsf(wl) - .3f, z - top), fabsf(x) - X_); U(wd * .6f, CANVAS, 2);
  float pe = .5f * sinf(y * 1.1f + 2 * vn(v(y * .2f, 5, SEED))) * ss(EA + 14, 2, z), el = fabsf(x) - X_ + 1 + pe * .6f; // the ends
  float gap = x > 0 ? (VAR ? 2.6f + .10f * fmaxf(0, 26 - z) * .5f : 2.2f + 8.2f * ss(33, 6, z)) : 0, ed = fmaxf(fmaxf(fabsf(el) - .3f, z - top), ay - Y_);
  if (x > 0) ed = fmaxf(ed, -fmaxf(ay - gap, z - 33 + ay * .8f)); U(ed * .6f, CANVAS, 3);
  if (x > 20) { // the flaps, tied back or let hang
    float g = gap + 1.1f, tk = VAR ? .75f : 1.5f - .6f * ss(0, 1, fabsf(z - 15) / 9); V q = v(x - X_ - .2f - .35f * sinf(z * .5f), ay - g, 0); float d = hypotf(q.x * .8f, q.y * .7f) - tk - .3f * sinf(atan2f(q.y, q.x) * 5 + z * .15f); U(fmaxf(d, fmaxf(z - 31 + ay * .6f, .3f - z)) * .6f, FLAP, 1);
    if (!VAR) U(fmaxf(fabsf(d) - .3f, fabsf(z - 15) - .5f) * .6f, ROPE, 1);
  }
  U(fmaxf(bx(sub(p, v(0, 0, 10)), v(X_ - 2, Y_ - 1.5f, 10), 0), 0) + .3f, DARK, 1); // black inside
  for (int i = -1; i < 2; i++) { U(cap(p, v(i * X_ * .985f, 0, RI - 4), v(i * X_ * .985f, 0, RI + 2.6f), .55f), LOG, 9); } // poles through the ridge
  if (x > 20) { U(cap(p, v(X_ + .6f, -8.8f, .5f), v(X_ + .8f, -8.8f, 7), .01f) + 1, ROPE, 9); }
  for (int i = 0; i < 4; i++) { float gx = -X_ + .8f + i * (2 * X_ - 1.6f) / 3; U(cap(v(x, ay, z), v(gx, Y_ + 2.2f, EA - .6f), v(gx, 28.2f, .4f), .17f), ROPE, 2); U(cap(v(x, ay, z), v(gx, 27.8f, 0), v(gx, 28.7f, 2), .4f), LOG, 3); }
  U(cap(v(fabsf(x), y, z), v(X_, 0, RI + 1.5f), v(36.6f, 0, .8f), .01f) + 9, ROPE, 2);
  { float q = ay - 26; (void)q; for (int i = 0; i < 3; i++) { V o = v(X_ - 3.5f - i * 6.6f, Y_ + 1.9f, 1.3f); V t = rz(sub(p, o), .15f * (i - 1)); U((bx(t, v(3.2f, 1.9f, 1.35f), 1.2f) - .2f * (vn(mul(p, .6f)) - .5f)) * .8f, BAG, i); } } // sand on the hem
  if (VAR) { V q = sub(p, v(-15, 10, 0)); float a = hypotf(q.x, q.y); U(fmaxf(a - 1.25f, fabsf(z - 34) - 9), TIN, 5); U(fmaxf(a - 2.1f, fabsf(z - 43.6f) - .5f), TIN, 5); float zt = top + 0.3f; U(fmaxf((fabsf(z - zt) - .5f) * .6f, fmaxf(fabsf(q.x), fabsf(q.y)) - 3), TIN, 6); } // a stove pipe
  { float a = fabsf(x + (VAR ? -9 : 5)), sl = s; if (y > 0) { float q = fmaxf((fabsf(z - top - fold * .6f - .2f) - .22f) * k, fmaxf(a - 9.5f, fabsf(sl - .5f) * 30 - 8.6f)); U(q * .62f, WEBB, 1); } } // whose it is: a cloth sewn to the roof
}

/* ---------- a watchtower: peeled logs, a plank floor, a breastwork of boards and iron, a tin roof ---------- */
F logd(V p, V a, V b, float r, int id) { float d = cap(p, a, b, r); return d < 2 ? d - .28f * (fb(v(p.x * .9f + id, p.y * .9f, p.z * .22f), 2) - .5f) : d; }
static void tower(H *h, V p) { // 40 square at the foot, floor at 78, eaves at 112
  float far = bx(sub(p, v(0, 0, 64)), v(27, 27, 66), 0); if (far > 20) { h->d = far; return; }
  float x = p.x, y = p.y, z = p.z; const float B = 18.2f, T = 15.6f, FL = 78;
  if (z < 84) {
    for (int i = 0; i < 4; i++) { float a = i & 1 ? 1 : -1, b = i & 2 ? 1 : -1; U(logd(p, v(a * B, b * B, 0), v(a * T, b * T, FL), 1.75f, i) * .85f, LOG, i); U(bx(sub(p, v(a * B, b * B, .7f)), v(3, 3, 1.1f), .4f), IRON, 1); }
    for (int s = 0; s < 4; s++) { // each side: three rails and two pairs of braces, bolted on
      V q = s == 0 ? p : s == 1 ? v(-y, x, z) : s == 2 ? v(-x, -y, z) : v(y, -x, z); // q.y > 0 is the outside of this side
      if (q.y < 6) continue;
#define AT(k) mx(B, T, (k) / FL)
      static const float Z[3] = {7, 40, 73};
      for (int i = 0; i < 3; i++) { float w = AT(Z[i]); U(logd(q, v(-w - 1.6f, w + 1.2f, Z[i] + (hs(s, i, 2) - .5f) * 1.5f), v(w + 1.6f, w + 1.2f, Z[i] + (hs(s, i, 3) - .5f) * 1.5f), 1.05f, 10 + s * 3 + i) * .85f, LOG, 10 + s * 3 + i); }
      for (int i = 0; i < 2; i++) { float z0 = Z[i] + 2, z1 = Z[i + 1] - 2, a = AT(z0), b = AT(z1); U(logd(q, v(-a, a + 1.5f, z0), v(b, b + 1.5f, z1), .85f, 30 + s * 4 + i) * .85f, LOG, 30 + s * 4 + i); U(logd(q, v(a, a - .1f, z0), v(-b, b - .1f, z1), .85f, 32 + s * 4 + i) * .85f, LOG, 32 + s * 4 + i);
        float m = AT((z0 + z1) * .5f); U(cap(q, v(0, m, (z0 + z1) * .5f), v(0, m + 2.7f, (z0 + z1) * .5f), .45f), IRON, 2); }
    }
    { // a ladder up the near side
      float t = cl(z / FL, 0, 1), fx = x + 7.5f, fy = y - mx(21.4f, 18.2f, t); if (hypotf(fx, fy) < 9) { U(fmaxf(hypotf(fabsf(fx) - 3.4f, fy) - .62f, z - 84) * .9f, LOG, 50); float c = fabsf(fmodf(z, 5.2f) - 2.6f); U(fmaxf(hypotf(c, fy - .5f) - .5f, fabsf(fx) - 3.9f) * .9f, LOG, 51); } }
  }
  if (z > 66) {
    for (int i = -1; i < 2; i++) U(bx(sub(p, v(i * 12.5f, 0, FL - .2f)), v(1.3f, 21.2f, 1.5f), .25f), PLANK, 200 + i);
    { float i = cl(floorf((y + 22) / 4.4f), 0, 9), j = hs(i, 3, 3); U(bx(sub(p, v((j - .5f) * 1.6f, -22 + (i + .5f) * 4.4f, FL + 2)), v(21.6f + j, 2.05f, .7f), .15f) * .95f, PLANK, 210 + i); }
    for (int i = 0; i < 4; i++) { float a = i & 1 ? 1 : -1, b = i & 2 ? 1 : -1; U(logd(p, v(a * 19.4f, b * 19.4f, FL), v(a * 19, b * 19, 113), 1.25f, 60 + i) * .85f, LOG, 60 + i); }
    for (int s = 0; s < 4; s++) { // the breastwork
      V q = s == 0 ? p : s == 1 ? v(-y, x, z) : s == 2 ? v(-x, -y, z) : v(y, -x, z); if (q.y < 12) continue;
      if (s == 0 && q.x < -2.6f && q.x > -12.6f) { } // (the ladder comes up through the gap between boards)
      U(logd(q, v(-20, 20.2f, 97.6f), v(20, 20.2f, 97.9f), .9f, 70 + s) * .85f, LOG, 70 + s);
      float i = cl(floorf((q.x + 20) / 4), 0, 9); int id = 300 + s * 20 + (int)i; float j = hs(id, 1, 1), j2 = hs(id, 2, 1); int tin = (s == 0 && q.x > 3.9f) || (s == 3 && q.x < -3.9f);
      if (!tin) { V t = ry(sub(q, v(-20 + (i + .5f) * 4, 21.3f, 88.6f + (j - .5f) * 2.6f)), (j2 - .5f) * .05f); U(bx(t, v(1.82f, .5f, 8.6f + j2), .15f) * .9f, PLANK, id); }
      else { float w = .42f * sinf(q.x * 2.3f); V t = v(q.x - (s == 0 ? 12 : -12), q.y - 21.5f - w, q.z - 88.4f - .5f * sinf(q.x * .3f)); U((fmaxf(fabsf(t.y) - .22f, fmaxf(fabsf(t.x) - 8.2f, fabsf(t.z) - 8.8f))) * .6f, TIN, s); }
      if (s == 0 || s == 3) { // whose it is: a cloth hung over the rail
        float cx = s == 0 ? -7 : 7.6f, fo = .5f * sinf(q.x * 1.3f + z * .12f) * ss(99, 84, z), lo = 80.5f + 1.6f * fb(v(q.x * .5f, s, SEED), 2); float d = fmaxf(fabsf(q.y - 22.9f - fo) - .24f, fmaxf(fabsf(q.x - cx) - 7.2f, fmaxf(z - 98.6f, lo - z))); U(d * .6f, WEBB, 2 + s); }
      if (s == 0) for (int b = 0; b < 3; b++) { V t = sub(q, v(7.5f + b * 5.1f, 19.6f, 99.6f + .2f * b)); U((bx(rz(t, .1f * (b - 1)), v(2.7f, 1.9f, 1.3f), 1.2f) - .25f * (vn(mul(q, .6f)) - .5f)) * .8f, BAG, b); }
    }
    { // a pitched roof in rusted sheets, falling toward the front
      float ay = fabsf(y), zt = 123.5f - ay * .46f, w = .38f * sinf(x * 1.9f), sheet = hs(floorf((x + 30) / 9.4f), y > 0, 5); float d = (z - zt - w - (sheet - .5f) * .7f) * .9f; U(fmaxf(fabsf(d) - .28f, fmaxf(fabsf(x) - 24.5f - sheet, ay - 24.3f - 1.3f * sheet)) * .62f, TIN, 10 + (y > 0) + 2 * floorf((x + 30) / 9.4f));
      for (int i = -1; i < 2; i++) { U(cap(v(x, ay, z), v(i * 19, 0, 121.6f), v(i * 19, 23, 111.3f), .85f), LOG, 80 + i); } U(cap(p, v(-23.5f, 0, 121.8f), v(23.5f, 0, 121.8f), .9f), LOG, 84); U(cap(v(x, ay, z), v(-21, 19, 112.3f), v(21, 19, 112.3f), .9f), LOG, 85);
      U(fmaxf(fabsf(z - 124.5f + ay * .5f) * .85f - .35f, fmaxf(ay - 3.2f, fabsf(x) - 25.2f)) * .8f, TIN, 30); // the ridge cap
    }
    { V q = sub(p, v(20.5f, 15.5f, 102)); q = rz(q, .7f); q = ry(q, .28f); float a = hypotf(q.y, q.z); U(fmaxf(a - mx(2, 3.3f, ss(-3, 2, q.x)), fabsf(q.x) - 2.9f), IRON, 5); U(fmaxf(a - 2.7f, fabsf(q.x - 2.9f) - .25f), LAMP, 1); U(cap(p, v(19.6f, 15, 97), v(20.4f, 15.4f, 100.5f), .6f), IRON, 5); } // a searchlight, long dead
  }
}
static H map(V p) {
  H hh = {1e9f, PAINT, 0}, *h = &hh;
  if (KIND <= VAN) car(h, rz(p, YAW)); else if (KIND == TENT) tent(h, p); else tower(h, p);
  return hh;
}
static V grad(V p, float e) { float d = map(p).d; return nrm(v(map(v(p.x + e, p.y, p.z)).d - d, map(v(p.x, p.y + e, p.z)).d - d, map(v(p.x, p.y, p.z + e)).d - d)); }
static float ao(V p, V n, float r) { float s = 0, w = 1, t = 0; for (int i = 1; i < 6; i++) { float e = r * i / 5; s += w * cl(map(add(p, mul(n, e))).d / e / .8f, 0, 1); t += w; w *= .75f; } return s / t; }
static float shad(V o, V d, float T, float k) { float r = 1, t = .25f; for (int i = 0; i < 110 && t < T; i++) { float e = map(add(o, mul(d, t))).d; if (e < .01f) return 0; r = fminf(r, k * e / t); t += cl(e, .12f, 3); } return r; }
static const V SUN = {-.30f, .52f, .80f};
typedef struct { V c, k; } C2; // what has its own color, and what takes its owner's
static C2 shade(V p, V rd, H h) {
  int auto_ = KIND <= VAN; V l = auto_ ? rz(p, YAW) : p; if (auto_) l.y *= SIDE;
  V n = grad(p, .06f), c = v(.2f, .2f, .2f), s = add(l, v(SEED * 3.1f, SEED * 1.7f, 0));
  float big = fb(mul(s, .09f), 3), mid = fb(mul(s, .38f), 4), fin = vn(mul(s, 2.6f)), up = cl(n.z, 0, 1), sp = .1f, gl = .6f, rough = .2f, dye = 0, env = 0;
  float A = ao(p, n, auto_ ? 3.4f : 4), run = ss(.5f, .75f, vn(v(s.x * .9f + s.y * .4f, 4, s.z * .07f))) * (1 - up), mud = ss(6.5f, .8f, p.z + 5 * (mid - .5f)), edge = 0; V rust = mixv(v(.088f, .041f, .022f), v(.040f, .026f, .020f), ss(.35f, .65f, fb(mul(s, 1.1f), 3)));
  float f = l.x, r = l.y, ar = fabsf(r), u = l.z; int m = h.m;
  float line = 9, black = 0; // seams between panels
  if (m == PAINT && h.id == 0) {
    int w = 0; float in = pane(f, ar, u, &w), pc = prof(1, f, u), pb = prof(0, f, u), belt = BELT[KIND];
    if (in > 0 && pc < 1.2f && u > belt - .2f) m = GLASS; else if (in > -.42f && u > belt - .2f && w) black = .8f; // rubber round the glass
    int side = ar - bodyW(f, u) > pb - .4f || (u > belt && w == 1), nose = pb > ar - bodyW(f, u) - .4f && f > 20 && u < belt - .5f, tail = pb > ar - bodyW(f, u) - .4f && f < -24 && u < belt;
    static const float DR[4][3] = {{11.6f, -.6f, -12.4f}, {11.8f, -.4f, -13}, {11.6f, -5, 99}, {16.4f, 5.6f, -9}};
    if (side) { for (int i = 0; i < 3; i++) { float x = DR[KIND][i], lo = 4.8f; if (x > 90) continue; float top = KIND == VAN ? 28.4f : belt; line = fminf(line, seg(f, u, x + (i == 2 ? 2.4f : 0), lo, x + (i == 2 ? -1.3f : 0), u > belt && KIND != VAN ? belt : top)); } line = fminf(line, seg(f, u, DR[KIND][0], 4.8f, KIND == PICKUP ? -5 : DR[KIND][2] + 2, 4.8f));
      for (int i = 0; i < 2; i++) { float x = DR[KIND][i + 1] + 2.2f; if ((KIND >= PICKUP && i) || x > 90) continue; float d = fmaxf(fabsf(f - x) - 1.3f, fabsf(u - belt + 2.1f) - .36f); if (d < 0) black = .85f; } } // handles
    if (!side && f > 12 && u > 10) { line = fminf(line, fabsf(ar - (HALF[KIND] - 2.9f - .012f * (f - 14) * (f - 14))) + (f > 27 ? 1 : 0)); line = fminf(line, fabsf(f - (KIND == VAN ? 19.6f : 15))); } // the hood
    if (KIND == SEDAN && f < -17 && u > 13 && !side) line = fminf(line, fminf(fabsf(ar - 9.3f) + (f < -28 ? 1 : 0), fabsf(f + 20.5f)));
    if ((KIND == WAGON || KIND == VAN) && f < -26 && !side) line = fminf(line, KIND == VAN ? fminf(fabsf(r), fabsf(ar - 10.9f)) : fabsf(ar - 9.9f));
    if (KIND == PICKUP && tail) line = fminf(line, fabsf(ar - 9.6f));
    if (nose) { float gz = KIND == PICKUP ? 12 : KIND == VAN ? 11 : 10; int lamp = ar > 6.4f && ar < 11.6f && fabsf(u - gz - .05f * (ar - 6)) < (KIND >= PICKUP ? 1.9f : 1.35f);
      if (lamp) { m = LAMP; if (ar > 10.2f) h.id = 4; else h.id = 3; } else if (ar < 5.8f && fabsf(u - gz) < (KIND >= PICKUP ? 1.8f : 1.1f)) { m = TRIM; black = fabsf(fmodf(u * 1.5f + 9, 1) - .5f) < .24f ? .2f : .93f; if (hypotf(r, u - gz) < .8f) { m = CHROME; black = 0; } } else if (ar < 7 && u > gz - 3.9f && u < gz - 2.6f && KIND < PICKUP) black = .9f; }
    if (tail) { float a0 = KIND >= PICKUP ? 10.3f : KIND == WAGON ? 9.9f : 6.9f, z0 = KIND == PICKUP ? 10.2f : 10, z1 = KIND == VAN ? 15.4f : KIND == PICKUP ? 15 : KIND == WAGON ? 14.4f : 13.2f; if (ar > a0 && u > z0 && u < z1) { m = LAMP; h.id = u < z0 + (z1 - z0) * .3f ? 6 : 5; } else if (ar < 2.9f && fabsf(u - (KIND == PICKUP ? 8.9f : 10.9f)) < 1.2f) { m = PAPER; h.id = 9; } }
  }
  V m2 = grad(p, .5f); edge = ss(.03f, .3f, 1 - dot(m2, n));
  switch (m) {
  case PAINT: { // enamel that has stood outside for eleven years: dull on top, chalked, rusting from its seams and its feet
    float e, wr = h.id == 0 ? wheelR(f, u, &e) - WHL[KIND][2] : 9, foot = ss(9.5f, 3.5f, u) * .22f + .2f * ss(2.4f, .8f, wr) * (ar > 8) + .12f * ss(1, .2f, line);
    float ch = ss(.60f, .70f, mid * .55f + big * .38f + foot * 1.15f + .05f * fin), dust = cl(up * (.30f + .5f * ss(.4f, .7f, mid * .5f + big * .5f)) + .14f + .2f * run, 0, .8f);
    dye = (1 - ch) * (1 - .62f * dust) * (1 - .8f * mud) * (1 - black); if (h.id == 0) dye *= 1 - .7f * ss(.38f, .12f, line);
    c = mixv(mul(v(.090f, .080f, .064f), dust), rust, ch); c = mixv(c, v(.060f, .049f, .036f), .8f * mud); c = mixv(c, rust, .38f * run * ss(.45f, .6f, mid)); c = mixv(c, v(.012f, .012f, .012f), black);
    sp = .75f * (1 - .85f * ch) * (1 - .75f * dust) * (1 - mud); gl = .24f; rough = .025f + .25f * ch; env = .55f * (1 - ch) * (1 - .8f * dust) * (1 - mud) * (1 - black); break; }
  case GLASS: c = mixv(v(.007f, .009f, .010f), v(.060f, .055f, .045f), cl(.08f + .42f * ss(.45f, .75f, mid) + .25f * up * big + .3f * run * ss(.4f, .6f, mid), 0, .6f)); sp = .04f; gl = .2f; rough = .015f; env = .9f * (1 - .5f * mid); break;
  case TIRE: { float a = mid; c = mul(v(.026f, .025f, .024f), .7f + a); c = mixv(c, v(.085f, .070f, .052f), .6f * ss(.35f, .7f, mid) + .25f * mud); sp = .1f; rough = .3f; break; }
  case RIM: c = mixv(v(.115f, .113f, .106f), rust, ss(.48f, .64f, mid + .1f * h.id)); c = mixv(c, v(.07f, .058f, .044f), .45f); sp = .5f; gl = .4f; break;
  case TRIM: c = mixv(v(.022f, .022f, .022f), v(.075f, .070f, .060f), .55f * ss(.35f, .7f, mid) + .3f * up); c = mixv(c, v(.060f, .049f, .036f), .7f * mud); if (KIND == PICKUP && h.id == 0) c = mixv(c, rust, .7f * ss(.4f, .6f, big)); sp = .15f; break;
  case CHROME: c = mixv(v(.17f, .168f, .16f), rust, ss(.50f, .66f, mid * .7f + big * .4f)); sp = 1; gl = .25f; env = .5f; break;
  case DARK: c = v(.008f, .007f, .007f); sp = 0; break;
  case SEAT: c = mul(v(.085f, .070f, .055f), .5f + mid); sp = .05f; break;
  case PAPER: c = mul(h.id == 9 ? v(.24f, .225f, .18f) : v(.27f, .25f, .20f), .55f + .7f * mid); if (h.id == 9 && fabsf(u - (KIND == PICKUP ? 8.9f : 10.9f)) < .5f && fmodf(ar * 1.6f, 1) > .4f && ar < 2.3f) c = mul(c, .25f); sp = .05f; break;
  case CLOTH: c = mul(mixv(v(.075f, .05f, .042f), v(.055f, .06f, .07f), h.id == 4), .5f + mid); sp = .03f; break;
  case LAMP: { V q = h.id == 3 ? v(.27f, .265f, .235f) : h.id == 4 ? v(.25f, .10f, .022f) : h.id == 5 ? v(.155f, .014f, .010f) : h.id == 6 ? v(.18f, .07f, .03f) : v(.20f, .20f, .18f); c = mul(q, .45f + .5f * mid + .35f * fabsf(sinf(ar * 4.2f))); c = mixv(c, v(.07f, .06f, .045f), .35f * ss(.4f, .7f, mid)); sp = 1; gl = .15f; env = .35f; break; }
  case CANVAS: case FLAP: { // army duck, sun bleached along the ridge, black with mildew where it stays wet
    float wv = .5f + .5f * sinf(s.x * 7) * sinf((s.y + s.z) * 7), hi = ss(8, 40, p.z); c = mixv(v(.088f, .086f, .056f), v(.168f, .156f, .110f), cl(.15f + .55f * hi + 1.1f * (big - .45f), 0, 1)); c = mul(c, .62f + .62f * mid); c = mul(c, .80f + .08f * wv);
    float wet = ss(.48f, .70f, fb(v(s.x * .13f, s.y * .2f, s.z * .05f), 4) + .24f * ss(10, 0, p.z)); c = mixv(c, v(.034f, .035f, .025f), .62f * wet); c = mixv(c, v(.058f, .047f, .034f), .8f * ss(7, .5f, p.z + 5 * (mid - .5f)));
    if (h.id == 0) { float se = fabsf(fmodf(p.x + 100.5f, 11.2f) - 5.6f); c = mul(c, 1 - .42f * ss(.45f, .1f, se)); c = mul(c, 1 + .10f * ss(1.4f, .7f, se)); // seams
      for (int i = 0; i < 3; i++) { int k = i + VAR * 5; float px = (hs(k, 1, 9) - .5f) * 52, py = 7 + 12 * hs(k, 2, 9), a = fabsf(p.x - px) - 2.6f - 1.5f * hs(k, 3, 9), b = fabsf(p.y - py) - 1.9f; float q = fmaxf(a, b); if (p.y > 0 && q < 0) c = mul(mixv(v(.10f, .085f, .060f), v(.075f, .085f, .070f), hs(k, 4, 9)), .6f + .8f * mid); if (p.y > 0 && fabsf(q) < .3f) c = mul(c, fmodf(fabsf(p.x + p.y) * 1.3f, 1) > .5f ? .45f : .8f); } } // patches
    if (m == FLAP) c = mul(c, .85f); sp = .05f; rough = .22f; break; }
  case WEBB: { // dyed cloth, faded
    float wv = .5f + .5f * sinf(s.x * 7) * sinf((s.y + s.z) * 7); dye = (.30f + .62f * mid) * (.9f + .14f * wv) * (1 - .55f * ss(.5f, .72f, fb(v(s.x * .2f, s.y * .2f, s.z * .09f), 4))); c = v(.018f, .017f, .014f); c = mixv(c, v(.06f, .05f, .036f), .25f * mid);
    sp = .04f; break; }
  case LOG: case PLANK: {
    float j = hs((int)h.id, 9, 1), j2 = hs((int)h.id, 9, 2); int fl = h.id >= 210 && h.id < 300; V g = m == PLANK ? (fl ? v(s.x * .11f, s.y * 1.6f, s.z * 1.6f) : h.id < 210 ? v(s.x * 1.6f, s.y * .11f, s.z * 1.6f) : v(s.x * 1.6f, s.y * 1.6f, s.z * .11f)) : v(s.x * .9f, s.y * .9f, s.z * .14f); g = add(g, v(h.id * 3.7f, h.id * 1.3f, 0)); float gr = fb(g, 4), fi = 1 - fabsf(2 * fb(mul(g, 2.1f), 2) - 1), cr = ss(.80f, .95f, fi);
    V old = mixv(v(.135f, .118f, .098f), v(.200f, .180f, .154f), j), raw = mixv(v(.120f, .076f, .044f), v(.190f, .124f, .072f), j); c = mixv(raw, old, cl(.2f + .7f * j2 + .9f * (big - .5f), 0, 1)); c = mul(c, .40f + 1.05f * gr); c = mixv(c, v(.020f, .016f, .012f), cr * .75f); c = mixv(c, mul(c, 1.5f), .4f * edge);
    c = mul(c, 1 - .4f * run); c = mixv(c, v(.045f, .037f, .028f), .7f * ss(10, 1, p.z)); c = mixv(c, v(.048f, .058f, .030f), .4f * ss(.58f, .72f, mid) * ss(50, 5, p.z)); sp = .07f; rough = .35f; break; }
  case ROPE: c = mul(v(.20f, .165f, .115f), .6f + .6f * mid); sp = .03f; break;
  case IRON: c = mixv(v(.060f, .060f, .058f), rust, ss(.42f, .6f, mid)); sp = .6f; gl = .4f; break;
  case TIN: { float j = hs((int)h.id, 4, 4); float ch = ss(.44f, .60f, mid * .5f + big * .4f + .16f * (j - .3f)); c = mul(mixv(v(.125f, .130f, .130f), v(.175f, .178f, .172f), j), .6f + .7f * mid); c = mixv(c, mul(rust, 1.1f), ch); c = mixv(c, mul(rust, .8f), .45f * run); c = mixv(c, v(.050f, .056f, .034f), .4f * up * ss(.6f, .72f, big)); sp = .45f * (1 - ch); gl = .42f; rough = .1f; break; }
  case BAG: c = mul(mixv(v(.13f, .108f, .074f), v(.185f, .158f, .114f), big), .5f + .8f * mid); c = mul(c, .84f + .3f * (.5f + .5f * sinf(s.x * 8) * sinf(s.z * 8))); sp = .03f; rough = .3f; break;
  }
  n = nrm(add(n, mul(v(vn(mul(s, 1.9f)) - .5f, vn(mul(add(s, v(40, 0, 0)), 1.9f)) - .5f, vn(mul(add(s, v(0, 40, 0)), 1.9f)) - .5f), rough)));
  V O = add(p, mul(n, .14f)), vw = mul(rd, -1), L = nrm(SUN); c = mul(c, .84f);
  float ndl = cl(dot(n, L), 0, 1), sh = ndl > 0 ? shad(O, L, 70, 7) : 0, e = mx(160, 6, sqrtf(gl)), spc = sp * powf(cl(dot(n, nrm(add(L, vw))), 0, 1), e) * (e + 8) / 60, fr = powf(1 - cl(dot(n, vw), 0, 1), 4);
  V k = mul(v(2.05f, 1.9f, 1.68f), ndl * sh), sky = mul(v(.86f, .93f, 1.02f), (.26f + .36f * cl(n.z * .5f + .5f, 0, 1)) * A * (.55f + .45f * A)), li = add(k, sky);
  V col = add(mulv(c, li), mul(v(1.15f, 1.08f, .95f), spc * ndl * sh)); col = add(col, mul(v(.20f, .225f, .25f), sp * .35f * (fr + .10f) * A * (1.2f - gl)));
  if (env > 0) { V R = sub(rd, mul(n, 2 * dot(rd, n))); float sk = ss(-.05f, .5f, R.z), hz = ss(.35f, .02f, fabsf(R.z - .12f)); col = add(col, mul(mixv(v(.02f, .019f, .018f), v(.20f, .215f, .23f), sk), env * (.10f + .9f * fr + .12f * hz) * (.4f + .6f * A) * (.55f + .75f * vn(v(R.x * 2.4f + 3, R.y * 2.4f, R.z * 3))))); }
  return (C2){col, mul(li, dye * (auto_ ? .30f : .26f))};
}
static int W, HH; static float PX, OX, OY, *IM; static const float KK = .82f, ZS = .98f;
enum { SS = 3 };
static void *work(void *q) {
  for (int y = (int)(long)q; y < HH; y += 4) for (int x = 0; x < W; x++) {
    V r = {0, 0, 0}, g = {0, 0, 0}; float a = 0;
    for (int s = 0; s < SS * SS; s++) {
      float sx = (x + (s % SS + .5f) / SS) / PX - OX, sy = (y + (s / SS + .5f) / SS) / PX - OY, e = sx / KK, f = 2 * sy / KK;
      V d = nrm(v(-1, -1, -KK / ZS)), o = sub(v((e + f) / 2, (f - e) / 2, 0), mul(d, 240)); float t = 0; int hit = 0; H h;
      for (int i = 0; i < 420 && t < 300; i++) { V p = add(o, mul(d, t)); if (p.z < 0) break; h = map(p); if (h.d < .018f) { hit = 1; break; } t += h.d * .86f; }
      if (hit) { C2 c = shade(add(o, mul(d, t)), d, h); r = add(r, c.c); g = add(g, c.k); a += 1; }
      else { V p = add(o, mul(d, -o.z / d.z)); p.z = .02f; float e2 = map(p).d; if (e2 < 12) { float A = ao(p, v(0, 0, 1), 7), sh = shad(p, nrm(SUN), 34, 5); a += cl((.74f * (1 - A) + .40f * (1 - sh) * ss(12, 3, e2)) * ss(12, 5, e2), 0, .84f); } } // what it does to the ground
    }
    float n = SS * SS, *w = IM + (y * W + x) * 7; w[0] = r.x / n; w[1] = r.y / n; w[2] = r.z / n; w[3] = a / n; w[4] = g.x / n; w[5] = g.y / n; w[6] = g.z / n;
  }
  return 0;
}
F film(float x) { x = x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f); return cl(x < .0031308f ? x * 12.92f : 1.055f * powf(x, 1 / 2.4f) - .055f, 0, 1); }
int main(int c, char **a) {
  if (c < 12) return 1;
  KIND = atoi(a[2]); VAR = atoi(a[3]); YAW = atof(a[4]); OPEN = atoi(a[5]); SEED = atof(a[6]); PX = atof(a[7]); W = atof(a[8]) * PX; HH = atof(a[9]) * PX; OX = atof(a[10]); OY = atof(a[11]);
  SIDE = cosf(YAW) - sinf(YAW) >= 0 ? 1 : -1;
  if (KIND <= VAN) { outline(&BODY[KIND], GRID[0]); outline(&CABIN[KIND], GRID[1]); }
  IM = calloc(W * HH * 7, 4); pthread_t t[4]; for (long i = 0; i < 4; i++) pthread_create(t + i, 0, work, (void *)i); for (int i = 0; i < 4; i++) pthread_join(t[i], 0);
  unsigned char *o = malloc(W * HH * 4);
  for (int i = 0; i < W * HH; i++) {
    float *w = IM + i * 7, A = w[3], q = A > 0 ? 1 / A : 0, R = film(w[0] * q), G = film(w[1] * q), B = film(w[2] * q), g = film((w[1] + (w[4] + w[5] + w[6]) / 3) * q) - G, top = fmaxf(R, B);
    if (G > top) G = top; // green belongs to the dye
    if (g > .004f) G = mx(G, top + g, ss(0, .03f, g));
    o[i * 4] = R * 255 + .5f; o[i * 4 + 1] = cl(G, 0, 1) * 255 + .5f; o[i * 4 + 2] = B * 255 + .5f; o[i * 4 + 3] = cl(A, 0, 1) * 255 + .5f;
  }
  FILE *f = fopen(a[1], "wb"); fwrite(o, 1, W * HH * 4, f); fclose(f); return 0;
}
