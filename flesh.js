// Slack Water: people with some weight to them. Everything a person is made of is a real surface here: it is laid into
// a picture with depth, and the light is worked out for every dot, so a cheek turns away from it and a chin throws a
// shadow on a neck. figures.js says where the bones are; this file gives them flesh, cloth and hair.
let PILED = 0; // a body on the ground is drawn nearly flat, so there its parts are stacked in order instead
let FLESH = 0; // above 0 while a person is being drawn: tubes, balls and skins become surfaces
const SIG = K * Math.SQRT2; // dots per unit, seen square on
const unDep = 0.25 / ZS;
// a point from rig(), which is where it lands on the screen and how it sorts, as a point with real depth
const deep = p => {
  const S = (p[2] + unDep * p[1]) / (1 + (unDep * K) / 2);
  return [p[0], p[1], SIG * (0.6124 * S + 0.5 * (((S * K) / 2 - p[1]) / ZS))];
};
const v3 = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => {
    const d = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / d, a[1] / d, a[2] / d];
  },
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};
const smooth = (a, b, x) => {
  // from 0 at a to 1 at b, whichever is the greater
  const q = (x - a) / (b - a),
    t = q < 0 ? 0 : q > 1 ? 1 : q;
  return t * t * (3 - 2 * t);
};

/* ---------- a tile of soft noise, for skin, cloth and hair ---------- */
const NZ = (() => {
  const n = 128,
    o = new Float32Array(n * n);
  let s = 9127;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [f, a] of [
    [8, 0.34],
    [16, 0.28],
    [32, 0.22],
    [64, 0.16]
  ]) {
    const G_ = Array.from({ length: f * f }, r),
      q = n / f;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const gx = x / q,
          gy = y / q,
          ix = gx | 0,
          iy = gy | 0,
          u = smooth(0, 1, gx - ix),
          v = smooth(0, 1, gy - iy),
          at = (i, j) => G_[((j + f) % f) * f + ((i + f) % f)];
        o[y * n + x] +=
          a *
          ((at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - v) +
            (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * v);
      }
  }
  return o;
})();
const nz = (x, y) => {
  // 0 to 1, about a half, repeating every 128
  const fx = Math.floor(x),
    fy = Math.floor(y),
    u = x - fx,
    v = y - fy,
    a = fx & 127,
    b = (fx + 1) & 127,
    c = (fy & 127) * 128,
    d = ((fy + 1) & 127) * 128;
  return (NZ[c + a] * (1 - u) + NZ[c + b] * u) * (1 - v) + (NZ[d + a] * (1 - u) + NZ[d + b] * u) * v;
};

/* ---------- surfaces ---------- */
const TRI = new Map(); // the same net of triangles serves every surface with as many rows
function netOf(nu, nv) {
  const k = nu * 4096 + nv;
  let T = TRI.get(k);
  if (T) return T;
  T = new Uint16Array(nu * (nv - 1) * 6);
  let i = 0;
  for (let v = 0; v < nv - 1; v++)
    for (let u = 0; u < nu; u++) {
      const a = v * nu + u,
        b = v * nu + ((u + 1) % nu),
        c = a + nu,
        d = b + nu;
      T[i++] = a;
      T[i++] = b;
      T[i++] = c;
      T[i++] = b;
      T[i++] = d;
      T[i++] = c;
    }
  TRI.set(k, T);
  return T;
}
// a surface goes round (nu points, closed) and along (nv rows). P: x y z for each; A: three numbers the painter reads
function normals(P, nu, nv) {
  const N = new Float32Array(P.length);
  let sum = 0;
  for (let v = 0; v < nv; v++) {
    const v0 = (v ? v - 1 : 0) * nu,
      v1 = (v < nv - 1 ? v + 1 : nv - 1) * nu;
    let cx_ = 0,
      cy_ = 0,
      cz = 0;
    for (let u = 0; u < nu; u++) {
      const i = (v * nu + u) * 3;
      cx_ += P[i];
      cy_ += P[i + 1];
      cz += P[i + 2];
    }
    cx_ /= nu;
    cy_ /= nu;
    cz /= nu;
    for (let u = 0; u < nu; u++) {
      const i = (v * nu + u) * 3,
        a = (v * nu + ((u + 1) % nu)) * 3,
        b = (v * nu + ((u + nu - 1) % nu)) * 3,
        c = (v1 + u) * 3,
        d = (v0 + u) * 3;
      let ax = P[a] - P[b],
        ay = P[a + 1] - P[b + 1],
        az = P[a + 2] - P[b + 2];
      const bx = P[c] - P[d],
        by = P[c + 1] - P[d + 1],
        bz = P[c + 2] - P[d + 2];
      if (ax * ax + ay * ay + az * az < 1e-9) {
        // the very end of it: borrow the ring beside it
        const w = v < nv / 2 ? v1 : v0,
          e = (w + ((u + 1) % nu)) * 3,
          f = (w + ((u + nu - 1) % nu)) * 3;
        ax = P[e] - P[f];
        ay = P[e + 1] - P[f + 1];
        az = P[e + 2] - P[f + 2];
      }
      let x = ay * bz - az * by,
        y = az * bx - ax * bz,
        z = ax * by - ay * bx;
      const l = Math.sqrt(x * x + y * y + z * z) || 1;
      x /= l;
      y /= l;
      z /= l;
      N[i] = x;
      N[i + 1] = y;
      N[i + 2] = z;
      sum += x * (P[i] - cx_) + y * (P[i + 1] - cy_) + z * (P[i + 2] - cz);
    }
  }
  if (sum < 0) for (let i = 0; i < N.length; i++) N[i] = -N[i];
  for (const [v, w] of [
    [0, 1],
    [nv - 1, nv - 2]
  ]) {
    // a closed end points the way it ends
    const i = v * nu * 3;
    if (nv < 3 || Math.abs(P[i] - P[i + 3]) + Math.abs(P[i + 1] - P[i + 4]) + Math.abs(P[i + 2] - P[i + 5]) > 1e-6)
      continue;
    let x = 0,
      y = 0,
      z = 0;
    for (let u = 0; u < nu; u++) {
      const j = (w * nu + u) * 3;
      x += P[i] - P[j];
      y += P[i + 1] - P[j + 1];
      z += P[i + 2] - P[j + 2];
    }
    const l = Math.hypot(x, y, z) || 1;
    for (let u = 0; u < nu; u++) {
      N[i + u * 3] = x / l;
      N[i + u * 3 + 1] = y / l;
      N[i + u * 3 + 2] = z / l;
    }
  }
  return N;
}
const cr4 = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); // a smooth line through points
let DETAIL = 0; // 0 in the street, 1 a whole figure close up, 2 a face in the mirror
// rings of points, already in deep space, all with as many points: smoothed along, and round when it is near
function loft(R, m, o = {}) {
  const ku = o.ku || [1, 2, 3][DETAIL],
    kv = o.kv || [2, 3, 5][DETAIL],
    n0 = R[0].length,
    nu = n0 * ku,
    rows = [];
  const ringUp = r => {
    if (ku === 1) return r;
    const O = [];
    for (let i = 0; i < n0; i++)
      for (let j = 0; j < ku; j++) {
        const a = r[(i + n0 - 1) % n0],
          b = r[i],
          c = r[(i + 1) % n0],
          d = r[(i + 2) % n0],
          t = j / ku;
        O.push([cr4(a[0], b[0], c[0], d[0], t), cr4(a[1], b[1], c[1], d[1], t), cr4(a[2], b[2], c[2], d[2], t)]);
      }
    return O;
  };
  const U = R.map(ringUp),
    mid = r => r.reduce((a, p) => v3.add(a, p, 1 / r.length), [0, 0, 0]),
    cap = (r, s, out) => {
      // ends are domed, not cut
      const c = mid(r),
        e = v3.add(c, out);
      return [r.map(p => v3.add(v3.mix(p, c, 1 - s), out, 0.8)), r.map(() => e)];
    };
  for (let i = 0; i < U.length - 1; i++) {
    const a = U[Math.max(0, i - 1)],
      b = U[i],
      c = U[i + 1],
      d = U[Math.min(U.length - 1, i + 2)];
    for (let j = 0; j < kv; j++) {
      const t = j / kv;
      rows.push(
        b.map((_, q) => [
          cr4(a[q][0], b[q][0], c[q][0], d[q][0], t),
          cr4(a[q][1], b[q][1], c[q][1], d[q][1], t),
          cr4(a[q][2], b[q][2], c[q][2], d[q][2], t)
        ])
      );
    }
  }
  rows.push(U.at(-1));
  const nr = rows.length;
  let pre = [],
    post = [];
  if (!o.open) {
    const k = o.cap ?? 0.12,
      a = v3.sub(mid(U[0]), mid(U[1])),
      b = v3.sub(mid(U.at(-1)), mid(U.at(-2))),
      wide = r => {
        const c = mid(r);
        return (
          Math.min(...r.slice(0, r.length / 2).map((p, i) => v3.len(v3.sub(p, r[i + r.length / 2])))) / 2 ||
          v3.len(v3.sub(r[0], c))
        );
      };
    pre = cap(
      U[0],
      0.72,
      v3.norm(a).map(v => v * wide(U[0]) * k)
    ).reverse();
    post = cap(
      U.at(-1),
      0.72,
      v3.norm(b).map(v => v * wide(U.at(-1)) * k)
    );
  }
  const all = [...pre, ...rows, ...post],
    nv = all.length,
    P = new Float32Array(nu * nv * 3),
    A = new Float32Array(nu * nv * 3);
  let i = 0;
  for (let v = 0; v < nv; v++) {
    const t = Math.max(0, Math.min(1, (v - pre.length) / (nr - 1)));
    for (let u = 0; u < nu; u++) {
      const p = all[v][u];
      A[i] = Math.cos((u / nu) * 6.2832);
      A[i + 1] = t;
      A[i + 2] = Math.sin((u / nu) * 6.2832);
      P[i++] = p[0];
      P[i++] = p[1];
      P[i++] = p[2];
    }
  }
  if (o.shape) o.shape(P, A, nu, nv);
  const N = normals(P, nu, nv);
  return { P, N, A, T: netOf(nu, nv), m };
}
// a bent, tapering limb. S: points in deep space, R: how thick at each; o.prof(angle, along) makes it other than round
function limbMesh(S, R, m, o = {}) {
  const kv = o.kv || [2, 4, 6][DETAIL],
    n = o.n || [8, 14, 22][DETAIL],
    L_ = [],
    W_ = [];
  for (let i = 0; i < S.length - 1; i++)
    for (let j = 0; j < kv; j++) {
      const a = S[Math.max(0, i - 1)],
        b = S[i],
        c = S[i + 1],
        d = S[Math.min(S.length - 1, i + 2)],
        t = j / kv,
        g = q => cr4(a[q], b[q], c[q], d[q], t),
        h = q => R[Math.max(0, Math.min(R.length - 1, q))];
      L_.push([g(0), g(1), g(2)]);
      W_.push(Math.max(0.05, cr4(h(i - 1), h(i), h(i + 1), h(i + 2), t)));
    }
  L_.push(S.at(-1));
  W_.push(R.at(-1));
  const nr = L_.length,
    D = o.dome ?? 0.85,
    nv = nr + 4,
    P = new Float32Array(n * nv * 3),
    A = new Float32Array(n * nv * 3);
  let side = o.side ? v3.norm(o.side) : null,
    k = 0;
  const ring = (c, a, w, t) => {
    // o.side is where angle 0 points; the frame is carried along so nothing twists
    if (!side) side = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    side = v3.norm(v3.add(side, a, -v3.dot(side, a)));
    const b = v3.cross(a, side);
    for (let i = 0; i < n; i++) {
      const q = (i / n) * 6.2832,
        r = w * (o.prof ? o.prof(q, t) : 1),
        x = Math.cos(q) * r,
        y = Math.sin(q) * r;
      A[k] = Math.cos(q);
      A[k + 1] = t;
      A[k + 2] = Math.sin(q);
      P[k++] = c[0] + side[0] * x + b[0] * y;
      P[k++] = c[1] + side[1] * x + b[1] * y;
      P[k++] = c[2] + side[2] * x + b[2] * y;
    }
  };
  const dir = i => v3.norm(v3.sub(L_[Math.min(nr - 1, i + 1)], L_[Math.max(0, i - 1)]));
  const d0 = dir(0),
    d1 = dir(nr - 1);
  ring(v3.add(L_[0], d0, -W_[0] * D), d0, 0, 0);
  ring(v3.add(L_[0], d0, -W_[0] * D * 0.7), d0, W_[0] * 0.7, 0);
  for (let i = 0; i < nr; i++) ring(L_[i], dir(i), W_[i], i / (nr - 1));
  ring(v3.add(L_[nr - 1], d1, W_[nr - 1] * D * 0.7), d1, W_[nr - 1] * 0.7, 1);
  ring(v3.add(L_[nr - 1], d1, W_[nr - 1] * D), d1, 0, 1);
  return { P, N: normals(P, n, nv), A, T: netOf(n, nv), m };
}
const BALLS = new Map();
function ballMesh(c, r, m) {
  const n = r < 1.3 ? 7 : [10, 16, 24][DETAIL];
  let B = BALLS.get(n);
  if (!B) {
    const nv = Math.ceil(n * 0.6) + 2,
      N = new Float32Array(n * nv * 3);
    for (let v = 0, i = 0; v < nv; v++)
      for (let u = 0; u < n; u++) {
        const a = (u / n) * 6.2832,
          b = (v / (nv - 1)) * 3.1416;
        N[i++] = Math.cos(a) * Math.sin(b);
        N[i++] = Math.cos(b);
        N[i++] = Math.sin(a) * Math.sin(b);
      }
    BALLS.set(n, (B = { N, A: new Float32Array(N.length), T: netOf(n, nv) }));
  }
  const P = new Float32Array(B.N.length);
  for (let i = 0; i < P.length; i += 3) {
    P[i] = c[0] + B.N[i] * r;
    P[i + 1] = c[1] + B.N[i + 1] * r;
    P[i + 2] = c[2] + B.N[i + 2] * r;
  }
  return { P, N: B.N, A: B.A, T: B.T, m };
}
function slabMesh(Q_, m) {
  // a flat piece with a little thickness, such as an apron or a visor
  const n = Q_.length,
    c = Q_.reduce((a, p) => v3.add(a, p, 1 / n), [0, 0, 0]),
    O = [];
  for (let i = 0; i < n; i++) for (const t of [0.06, 0.35, 0.65, 0.94]) O.push(v3.mix(Q_[i], Q_[(i + 1) % n], t));
  let N_ = [0, 0, 0];
  for (let i = 0; i < n; i++) N_ = v3.add(N_, v3.cross(v3.sub(Q_[i], c), v3.sub(Q_[(i + 1) % n], c)));
  N_ = v3.norm(N_);
  if (N_[2] < 0) N_ = N_.map(v => -v);
  const nu = O.length,
    nv = 4,
    P = new Float32Array(nu * nv * 3),
    N = new Float32Array(nu * nv * 3),
    A = new Float32Array(nu * nv * 3);
  let i = 0;
  [
    [1, -0.5, 1],
    [1, 0, 0.5],
    [0.9, 0.3, 0.12],
    [0, 0.35, 0]
  ].forEach(([s, h, e], v) => {
    for (const p of O) {
      const q = v3.add(v3.mix(c, p, s), N_, h),
        d = v3.norm(v3.sub(p, c)),
        w = v3.norm(v3.add(N_, d, e));
      A[i] = (i / 3 / nu) % 1;
      A[i + 1] = v / 3;
      P[i] = q[0];
      P[i + 1] = q[1];
      P[i + 2] = q[2];
      N[i] = w[0];
      N[i + 1] = w[1];
      N[i + 2] = w[2];
      i += 3;
    }
  });
  return { P, N, A, T: netOf(nu, nv), m };
}
// a surface made once in its own space, set down where it is wanted: o the middle, x y z the three ways it points
function place(M_, o, x, y, z, m = M_.m) {
  const n = M_.P.length,
    P = new Float32Array(n),
    N = new Float32Array(n),
    a = M_.P,
    b = M_.N,
    s = 1 / v3.len(y);
  for (let i = 0; i < n; i += 3) {
    const f = a[i],
      r = a[i + 1],
      u = a[i + 2],
      p = b[i] * s,
      q = b[i + 1] * s,
      w = b[i + 2] * s;
    P[i] = o[0] + x[0] * f + y[0] * r + z[0] * u;
    P[i + 1] = o[1] + x[1] * f + y[1] * r + z[1] * u;
    P[i + 2] = o[2] + x[2] * f + y[2] * r + z[2] * u;
    N[i] = x[0] * p + y[0] * q + z[0] * w;
    N[i + 1] = x[1] * p + y[1] * q + z[1] * w;
    N[i + 2] = x[2] * p + y[2] * q + z[2] * w;
  }
  return { P, N, A: M_.A, T: M_.T, C: M_.C, m };
}

/* ---------- what a surface is made of ---------- */
const MAT = { plain: 0, cloth: 1, skin: 2, face: 3, hair: 4, boot: 5, pot: 6 };
// c: color already dulled and lit; gl: how it shines
function stuff(t, col, L, k = 1, more) {
  const c = dull(col);
  const hi = Math.max(c[0], c[1], c[2]),
    lo = Math.min(c[0], c[1], c[2]);
  return {
    t,
    r: c[0] * L[0] * k,
    g: c[1] * L[1] * k,
    b: c[2] * L[2] * k,
    L,
    gl: t === MAT.plain ? (hi - lo < hi * 0.16 && hi > 60 ? 0.42 : 0.14) : 0,
    cut: 0,
    top: 1e9,
    ...more
  };
}

/* ---------- laying surfaces down, with depth ---------- */
const GBUF = { n: 0, x0: 0, y0: 0, x1: 0, y1: 0 }; // and the box that has been laid into since it was last shown
function gbufFor(n) {
  if (GBUF.n >= n) return;
  n = Math.ceil(n * 1.25);
  GBUF.n = n;
  GBUF.z = new Float32Array(n);
  GBUF.id = new Uint16Array(n); // 0 nothing; else which surface
  GBUF.t = new Uint32Array(n); // and which triangle of it
}
let CORN = new Float32Array(9000); // where each corner lands
function rasterize(M_, id, first, lift, S, ox, oy, w, h) {
  // first: surfaces numbered below it are covered, however near they are
  const { P, N, A, T, m } = M_,
    { z: Z, id: I_, t: TR } = GBUF,
    cut = m.cut,
    top = m.top,
    test = cut > 0 || top < 1e8;
  if (CORN.length < P.length) CORN = new Float32Array(P.length * 1.5);
  const C = CORN;
  let X0 = w,
    Y0 = h,
    X1 = -1,
    Y1 = -1;
  for (let i = 0; i < P.length; i += 3) {
    C[i] = P[i] * S - ox - 0.5;
    C[i + 1] = P[i + 1] * S - oy - 0.5;
    C[i + 2] = P[i + 2] + lift;
  }
  for (let t = 0; t < T.length; t += 3) {
    const i0 = T[t] * 3,
      i1 = T[t + 1] * 3,
      i2 = T[t + 2] * 3;
    if (!m.both && N[i0 + 2] < -0.25 && N[i1 + 2] < -0.25 && N[i2 + 2] < -0.25) continue;
    if (test && A[i0 + 1] > top && A[i1 + 1] > top && A[i2 + 1] > top) continue;
    const x0 = C[i0],
      y0 = C[i0 + 1],
      x1 = C[i1],
      y1 = C[i1 + 1],
      x2 = C[i2],
      y2 = C[i2 + 1];
    let ya = y0 < y1 ? (y0 < y2 ? y0 : y2) : y1 < y2 ? y1 : y2,
      yb = y0 > y1 ? (y0 > y2 ? y0 : y2) : y1 > y2 ? y1 : y2,
      xa = x0 < x1 ? (x0 < x2 ? x0 : x2) : x1 < x2 ? x1 : x2,
      xb = x0 > x1 ? (x0 > x2 ? x0 : x2) : x1 > x2 ? x1 : x2;
    ya = ya < 0 ? 0 : Math.ceil(ya);
    yb = yb >= h ? h - 1 : Math.floor(yb);
    xa = xa < 0 ? 0 : Math.ceil(xa);
    xb = xb >= w ? w - 1 : Math.floor(xb);
    if (xa > xb || ya > yb) continue;
    const d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (d > -1e-7 && d < 1e-7) continue;
    if (xa < X0) X0 = xa;
    if (xb > X1) X1 = xb;
    if (ya < Y0) Y0 = ya;
    if (yb > Y1) Y1 = yb;
    const q = 1 / d,
      // how far toward corner 1 and corner 2 each step goes
      b1x = (y2 - y0) * q,
      b1y = (x0 - x2) * q,
      b2x = (y0 - y1) * q,
      b2y = (x1 - x0) * q,
      z0 = C[i0 + 2],
      z1 = C[i1 + 2] - z0,
      z2 = C[i2 + 2] - z0,
      zx = b1x * z1 + b2x * z2;
    for (let y = ya; y <= yb; y++) {
      const dy = y - y0;
      let u = (xa - x0) * b1x + dy * b1y,
        v = (xa - x0) * b2x + dy * b2y,
        z = z0 + u * z1 + v * z2;
      for (let x = xa, i = y * w + xa; x <= xb; x++, i++, u += b1x, v += b2x, z += zx) {
        if (u < -1e-5 || v < -1e-5 || u + v > 1.00002) continue;
        if (I_[i] && I_[i] >= first && Z[i] >= z) continue;
        if (test) {
          const k = 1 - u - v,
            b = A[i0 + 1] * k + A[i1 + 1] * u + A[i2 + 1] * v;
          if (b > top) continue;
          if (cut) {
            const c = A[i0 + 2] * k + A[i1 + 2] * u + A[i2 + 2] * v;
            if (c < cut && c + (nz((A[i0] * k + A[i1] * u + A[i2] * v) * 9.7 + 31, b * 1.3) - 0.5) * cut < 0) continue;
          }
        }
        Z[i] = z;
        I_[i] = id;
        TR[i] = t;
      }
    }
  }
  if (X0 < GBUF.x0) GBUF.x0 = X0;
  if (Y0 < GBUF.y0) GBUF.y0 = Y0;
  if (X1 > GBUF.x1) GBUF.x1 = X1;
  if (Y1 > GBUF.y1) GBUF.y1 = Y1;
}
const LTX = -0.5,
  LTY = -0.62,
  LTZ = 0.604, // the light comes over your left shoulder
  HFX = -0.279,
  HFY = -0.346,
  HFZ = 0.896; // halfway between it and the eye
const FLCV = document.createElement('canvas');
let FLG = null;
const PXO = [0, 0, 0]; // the painter's answer
const unlit = m => !(m.r || m.g || m.b || m.L[0] || m.L[1] || m.L[2] || m.paint?.some(v => v));
let HOLE = 0; // how sunk the dot being painted is, on a face
function paintDots(i0, M_, S, ss, w, ox, oy, from) {
  // light every dot laid down since `from`, and hand them to the page
  const { z: Z, id: I_, t: TR } = GBUF,
    bx = Math.floor(GBUF.x0 / ss),
    by = Math.floor(GBUF.y0 / ss),
    W_ = Math.floor(GBUF.x1 / ss) + 1 - bx,
    H_ = Math.floor(GBUF.y1 / ss) + 1 - by;
  if (W_ < 1 || H_ < 1) return;
  const img = FLG.createImageData(W_, H_),
    D = img.data,
    q = 255 / (ss * ss),
    px = 1 / S,
    up = DETAIL ? 1 : 1.3, // small figures in a dark street have to be made out
    s1 = Math.max(1, Math.round(S * 0.7)),
    s2 = Math.max(2, Math.round(S * 1.7));
  for (let Y = 0; Y < H_; Y++)
    for (let X_ = 0; X_ < W_; X_++) {
      let r = 0,
        g = 0,
        b = 0,
        n = 0,
        was = 0; // dots side by side on one surface are lit once
      for (let j = 0; j < ss; j++)
        for (let k = 0; k < ss; k++) {
          const y = (by + Y) * ss + j,
            x = (bx + X_) * ss + k,
            i = y * w + x,
            id = I_[i];
          if (id < from) continue;
          n++;
          if (id === was) {
            r += PXO[0];
            g += PXO[1];
            b += PXO[2];
            continue;
          }
          was = id;
          const { P, N, A, T, m } = M_[id];
          if (unlit(m)) {
            // painted for its glow alone, with the lights off: nothing to work out
            PXO[0] = PXO[1] = PXO[2] = 0;
            continue;
          }
          const t = TR[i],
            i0_ = T[t] * 3,
            i1 = T[t + 1] * 3,
            i2 = T[t + 2] * 3,
            x0 = P[i0_],
            y0 = P[i0_ + 1],
            ax = P[i1] - x0,
            ay = P[i1 + 1] - y0,
            bx_ = P[i2] - x0,
            by_ = P[i2 + 1] - y0,
            dx = (x + 0.5 + ox) * px - x0,
            dy = (y + 0.5 + oy) * px - y0,
            e = 1 / (ax * by_ - bx_ * ay),
            u = (dx * by_ - bx_ * dy) * e,
            v = (ax * dy - dx * ay) * e,
            o = 1 - u - v;
          let nx = N[i0_] * o + N[i1] * u + N[i2] * v,
            ny = N[i0_ + 1] * o + N[i1 + 1] * u + N[i2 + 1] * v,
            nw = N[i0_ + 2] * o + N[i1 + 2] * u + N[i2 + 2] * v;
          const l = 1 / (Math.sqrt(nx * nx + ny * ny + nw * nw) || 1);
          nx *= l;
          ny *= l;
          nw *= l;
          const inside = nw < (m.t === MAT.skin || m.t === MAT.face ? -0.24 : -0.02) ? 0.9 : 0;
          if (nw < 0) {
            nx = -nx;
            ny = -ny;
            nw = -nw;
          }
          // is something between it and the light?
          let sh = inside;
          const C = M_[id].C;
          HOLE = C ? C[i0_ / 3] * o + C[i1 / 3] * u + C[i2 / 3] * v : 0;
          if (C && DETAIL) {
            // a face is looked at closely: walk toward the light, so a nose or a fringe throws a soft-edged shadow
            let most = 0;
            for (let q = 1; q < 9; q++) {
              const t = q * q * 0.055 + 0.12,
                a = Math.round(y + t * S * LTY) * w + Math.round(x + t * S * LTX);
              if (a < 0 || !I_[a]) continue;
              const k = (Z[a] - Z[i] - t * LTZ - 0.05) / (0.16 + t * 0.45);
              if (k > most && Z[a] - Z[i] < 9) most = k;
            }
            sh += Math.min(1, most) * 0.58;
          }
          const z = Z[i],
            ya = y - Math.round(s1 * 0.78),
            xa = x - Math.round(s1 * 0.63),
            yb = y - Math.round(s2 * 0.78),
            xb = x - Math.round(s2 * 0.63);
          if (!(C && DETAIL) && ya >= 0 && xa >= 0) {
            const a = ya * w + xa;
            if (I_[a]) {
              const d = Z[a] - z;
              if (d > 0.75) sh += d > 1.5 ? 0.5 : ((d - 0.75) / 0.75) * 0.5;
            }
          }
          if (!(C && DETAIL) && yb >= 0 && xb >= 0) {
            const a = yb * w + xb;
            if (I_[a]) {
              const d = Z[a] - z;
              if (d > 1.7) sh += d > 3 ? 0.42 : ((d - 1.7) / 1.3) * 0.42;
            }
          }
          shadeDot(
            m,
            nx,
            ny,
            nw,
            A[i0_] * o + A[i1] * u + A[i2] * v,
            A[i0_ + 1] * o + A[i1 + 1] * u + A[i2 + 1] * v,
            A[i0_ + 2] * o + A[i1 + 2] * u + A[i2 + 2] * v,
            sh,
            px * ss
          );
          for (let c = 0; c < 3; c++) PXO[c] = PXO[c] < 0 ? 0 : PXO[c] * up > 255 ? 255 : PXO[c] * up;
          r += PXO[0];
          g += PXO[1];
          b += PXO[2];
        }
      if (!n) continue;
      const o = (Y * W_ + X_) * 4;
      D[o] = r / n;
      D[o + 1] = g / n;
      D[o + 2] = b / n;
      D[o + 3] = n * q;
    }
  FLG.putImageData(img, 0, 0);
  X.save();
  const T = i0.T;
  if (T.b === 0 && T.c === 0) {
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(FLCV, 0, 0, W_, H_, i0.x + bx, i0.y + by, W_, H_);
  } else X.drawImage(FLCV, 0, 0, W_, H_, (i0.x + bx) / i0.s, (i0.y + by) / i0.s, W_ / i0.s, H_ / i0.s);
  X.restore();
}
function shadeDot(m, nx, ny, nw, a, b, c, sh, px) {
  let d = nx * LTX + ny * LTY + nw * LTZ;
  const t = m.t,
    edge = 1 - nw;
  if (t === MAT.face || t === MAT.skin) return skinDot(m, nx, ny, nw, a, b, c, sh, px, d);
  if (t === MAT.pot) return potDot(m, nx, ny, nw, a, b, c, sh, px);
  if (t === MAT.hair) {
    if (m.soft) {
      sh *= 0.4;
      d = d * 0.6 + 0.2;
    }
    // light runs across a head of hair in a band, broken up by the strands
    const s = nz(a * 26, b * 0.8 + c * 2),
      s2 = nz(a * 85 + 40, b * 0.5),
      // single hairs, when it is near enough to see them
      s3 = DETAIL ? nz(a * 240 + 11, b * 0.9 + c) * 0.6 + nz(a * 120 + 77, b * 1.6) * 0.4 : s2,
      st = Math.max(0, Math.min(1, (s * 0.3 + s2 * 0.3 + s3 * 0.4 - 0.5) * (DETAIL ? 2.6 : 1.7) + 0.5)),
      k0 = Math.max(0, (d + 0.3) / 1.3) * (1 - sh * 0.7),
      band = Math.max(0, nx * HFX + ny * HFY + nw * HFZ + (st - 0.5) * (DETAIL ? 0.26 : 0.17)),
      hi = Math.pow(band, 22) * (1 - sh) * m.shine * (DETAIL ? 0.25 + st * 0.95 : 1),
      amb = 0.25 + 0.16 * (0.5 - ny * 0.5),
      k =
        (amb + 0.82 * k0) * (0.36 + st * 1.28) * (1 - edge * edge * 0.4) * (0.66 + 0.34 * Math.min(1, c * 3 + m.root));
    PXO[0] = m.r * k + (m.r * 0.9 + 34 * m.L[0]) * hi;
    PXO[1] = m.g * k + (m.g * 0.9 + 30 * m.L[1]) * hi;
    PXO[2] = m.b * k + (m.b * 0.9 + 27 * m.L[2]) * hi;
    return;
  }
  let wear = 1;
  if (t === MAT.cloth) {
    // folds: the surface leans a little this way and that
    const f = m.fold,
      u = a * m.fu * 0.5 + b * m.fv * 0.3,
      v = b * m.fv + c * m.fu * 0.4,
      n0 = nz(u, v),
      e = 0.35;
    nx += (nz(u + e, v) - n0) * f * 6;
    ny += (nz(u, v + e) - n0) * f * 6;
    d = nx * LTX + ny * LTY + nw * LTZ;
    wear = DETAIL ? 0.8 + nz(u * 5 + 13, v * 5) * 0.28 + nz(u * 19, v * 19) * 0.12 : 1;
    wear *= 1 - 0.34 * smooth(0.52, 0.72, nz(u * 2.3 + 71, v * 2.3 + 20)); // grime, where it settles
  }
  const kd = d > 0 ? d * (1 - sh) : 0,
    hemi = 0.5 - ny * 0.5;
  if (DETAIL && t === MAT.plain && m.gl < 0.3) {
    // wool, webbing and leather are never smooth when they are near
    const th = Math.atan2(c, a) * 2.5;
    wear =
      0.78 +
      nz(th * 3 + 9, b * 14) * 0.22 +
      nz(th * 16, b * 90 + 30) * 0.2 +
      0.07 * Math.sin(b * 120 + th * 3) * Math.sin(th * 14 - b * 20);
  }
  let k = (0.27 + 0.2 * hemi + 0.7 * kd) * (1 - edge * edge * 0.42) * (1 - sh * 0.22) * wear;
  let sp = 0;
  if (m.gl) {
    const s = nx * HFX + ny * HFY + nw * HFZ;
    sp = s > 0 ? Math.pow(s, 30) * m.gl * (1 - sh) * 150 : 0;
  }
  if (t === MAT.boot) {
    // a welt and a sole
    if (c < 0.2) k *= 0.42;
    else if (c < 0.26) k *= 1.25;
    k *= 0.86 + nz(a * 40, b * 30) * 0.28;
    const s = nx * HFX + ny * HFY + nw * HFZ;
    sp = s > 0 ? Math.pow(s, 20) * 26 * (1 - sh) : 0;
  }
  const cool = k < 0.8 ? (0.8 - k) * 0.16 : 0; // shade is cooler than light
  PXO[0] = m.r * k * (1 - cool) + sp * m.L[0];
  PXO[1] = m.g * k + sp * m.L[1];
  PXO[2] = m.b * k * (1 + cool) + sp * m.L[2];
  if (DETAIL) {
    // pale cloth under a near lamp goes pale, not yellow: the brightest part is held back evenly
    const hi = Math.max(PXO[0], PXO[1], PXO[2]);
    if (hi > 190) {
      const q = (190 + 55 * (1 - Math.exp((190 - hi) / 75))) / hi;
      for (let i = 0; i < 3; i++) PXO[i] *= q;
    }
  }
}
// something drawn by hand, kept to where it can be seen: on the surface it is a mark on, or in front of what is nearer
// than z. What soaks in shows only on what it touches
const INKCV = document.createElement('canvas'),
  MASKCV = document.createElement('canvas');
let INKG = null,
  MASKG = null;
function inkDots(at, F, id, { on, z, soak }, ss, w) {
  const { z: Z, id: I_ } = GBUF,
    { T } = at;
  let x0 = 0,
    y0 = 0,
    W_ = at.w,
    H_ = at.h;
  if (on) {
    // only the box round that surface
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (let i = 0; i < on.P.length; i += 3) {
      a = Math.min(a, on.P[i]);
      b = Math.min(b, on.P[i + 1]);
      c = Math.max(c, on.P[i]);
      d = Math.max(d, on.P[i + 1]);
    }
    const e = T.b === 0 && T.c === 0 ? T.e : 0,
      f = T.b === 0 && T.c === 0 ? T.f : 0;
    x0 = Math.max(0, Math.floor(a * at.s + e) - at.x);
    y0 = Math.max(0, Math.floor(b * at.s + f) - at.y);
    W_ = Math.min(W_, Math.ceil(c * at.s + e) - at.x + 1) - x0;
    H_ = Math.min(H_, Math.ceil(d * at.s + f) - at.y + 1) - y0;
    if (W_ < 1 || H_ < 1) return;
  }
  if (INKCV.width < W_ || INKCV.height < H_)
    for (const c of [INKCV, MASKCV]) {
      c.width = Math.max(INKCV.width, W_);
      c.height = Math.max(INKCV.height, H_);
    }
  INKG ??= INKCV.getContext('2d');
  MASKG ??= MASKCV.getContext('2d', { willReadFrequently: true });
  const img = MASKG.createImageData(W_, H_),
    D = img.data;
  let some = 0;
  for (let y = 0, o = 3; y < H_; y++)
    for (let x = 0; x < W_; x++, o += 4) {
      const i = (y + y0) * ss * w + (x + x0) * ss;
      if (id ? I_[i] === id : I_[i] ? Z[i] < z && !(soak && Z[i] < z - 7) : !soak) D[o] = some = 255;
    }
  if (!some) return;
  MASKG.putImageData(img, 0, 0);
  const was = X,
    flat = T.b === 0 && T.c === 0;
  INKG.setTransform(1, 0, 0, 1, 0, 0);
  INKG.clearRect(0, 0, W_, H_);
  INKG.save();
  INKG.setTransform(at.s, 0, 0, at.s, (flat ? T.e : 0) - at.x - x0, (flat ? T.f : 0) - at.y - y0);
  X = INKG;
  try {
    F();
  } finally {
    X = was;
    INKG.restore();
  }
  INKG.globalCompositeOperation = 'destination-in';
  INKG.drawImage(MASKCV, 0, 0, W_, H_, 0, 0, W_, H_);
  INKG.globalCompositeOperation = 'source-over';
  X.save();
  if (flat) {
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(INKCV, 0, 0, W_, H_, at.x + x0, at.y + y0, W_, H_);
  } else X.drawImage(INKCV, 0, 0, W_, H_, (at.x + x0) / at.s, (at.y + y0) / at.s, W_ / at.s, H_ / at.s);
  X.restore();
}
// draw a run of parts: every dot goes to whatever is nearest, so nothing on the far side shows. Marks drawn by hand
// come in the order they sort, between surfaces
function flushFlesh() {
  PT.sort((a, b) => a[0] - b[0]);
  const L_ = PT;
  PT = [];
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9,
    any = 0;
  for (const p of L_) {
    if (typeof p[1] === 'function') continue;
    for (const M_ of p[1]) {
      const P = M_.P;
      any = 1;
      for (let i = 0; i < P.length; i += 3) {
        if (P[i] < x0) x0 = P[i];
        if (P[i] > x1) x1 = P[i];
        if (P[i + 1] < y0) y0 = P[i + 1];
        if (P[i + 1] > y1) y1 = P[i + 1];
      }
    }
  }
  const T = X.getTransform(),
    s = Math.hypot(T.a, T.b),
    flat = T.b === 0 && T.c === 0,
    at = { T, s, x: 0, y: 0 };
  let w = 0,
    h = 0,
    ss = 1,
    ox = 0,
    oy = 0;
  if (any) {
    // only as much of it as the page shows
    const e = flat ? T.e : 0,
      f = flat ? T.f : 0;
    at.x = Math.floor(x0 * s + e) - 1;
    at.y = Math.floor(y0 * s + f) - 1;
    let X1 = Math.ceil(x1 * s + e) + 1,
      Y1 = Math.ceil(y1 * s + f) + 1;
    if (flat) {
      at.x = Math.max(0, at.x);
      at.y = Math.max(0, at.y);
      X1 = Math.min(X.canvas.width, X1);
      Y1 = Math.min(X.canvas.height, Y1);
    }
    w = X1 - at.x;
    h = Y1 - at.y;
    at.w = w;
    at.h = h;
    if (w < 1 || h < 1) any = 0;
    else {
      // on Low the street is drawn plainly, and so is what is painted with the lights off, where only the glow will show
      ss =
        w * h > 420000 || (!LV && !DETAIL) || L_.every(p => typeof p[1] === 'function' || p[1].every(M_ => unlit(M_.m)))
          ? 1
          : 2;
      ox = (at.x - e) * ss;
      oy = (at.y - f) * ss;
      if (FLCV.width < w || FLCV.height < h) {
        FLCV.width = Math.max(FLCV.width, w);
        FLCV.height = Math.max(FLCV.height, h);
      }
      FLG ??= FLCV.getContext('2d', { willReadFrequently: true });
      w *= ss;
      h *= ss;
      gbufFor(w * h);
      GBUF.id.fill(0, 0, w * h);
    }
  }
  const mats = [null];
  let from = 1;
  GBUF.x0 = GBUF.y0 = 1e9;
  GBUF.x1 = GBUF.y1 = -1;
  const show = () => {
    if (any && mats.length > from) paintDots(at, mats, s * ss, ss, w, ox, oy, from);
    from = mats.length;
    GBUF.x0 = GBUF.y0 = 1e9;
    GBUF.x1 = GBUF.y1 = -1;
  };
  for (const p of L_) {
    if (typeof p[1] === 'function') {
      show();
      if (p[2] && any && at.w) inkDots(at, p[1], p[2].on ? mats.indexOf(p[2].on) : 0, p[2], ss, w);
      else p[1]();
      continue;
    }
    if (!any) continue;
    const first = PILED ? mats.length : 1;
    for (const M_ of p[1]) {
      mats.push(M_);
      rasterize(M_, mats.length - 1, first, p[2] || 0, s * ss, ox, oy, w, h);
    }
  }
  show();
}

/* ---------- the mill hard hat: a pressed steel pot with two yellow stripes over the crown ---------- */
// from the rolled lip up to the crown: how far forward, how far to the side, how high
const POTLINE = [
  [7.15, 6.7, 0.1],
  [7.2, 6.75, 0.5],
  [6.75, 6.35, 1.15],
  [6.4, 6.05, 1.9],
  [6.3, 5.95, 3],
  [5.95, 5.6, 4.8],
  [5.1, 4.8, 6.7],
  [3.7, 3.45, 8.2],
  [1.9, 1.8, 9.05],
  [0, 0, 9.3]
];
const POTSTRIPE = { at: 1.75, half: 0.72 }; // each stripe's middle, either side of the center line, and half its width
const POTDENTS = [
  [2.8, -3.9, 5.8, 1.5, 0.75],
  [-3.4, 3.2, 6.4, 1.8, 0.7],
  [-3.2, -3.9, 4.8, 1.3, 0.6]
]; // where, how wide, how deep
// lift: a little nearer than it is, so no hair shows through it
function steelPot(P, col, L, lift = 0) {
  const at = (f, r, u) => {
      const p = deep(P(f, r, u));
      p[2] += lift;
      return p;
    },
    nu = [18, 32, 52][DETAIL],
    kv = [1, 2, 3][DETAIL],
    rows = [];
  for (let i = 0; i < POTLINE.length - 1; i++)
    for (let j = 0; j < kv; j++)
      rows.push(
        [0, 1, 2].map(q =>
          cr4(
            POTLINE[Math.max(0, i - 1)][q],
            POTLINE[i][q],
            POTLINE[i + 1][q],
            POTLINE[Math.min(POTLINE.length - 1, i + 2)][q],
            j / kv
          )
        )
      );
  rows.push(POTLINE.at(-1));
  const nv = rows.length,
    V = new Float32Array(nu * nv * 3),
    A = new Float32Array(nu * nv * 3);
  let i = 0;
  for (const [f, r, u] of rows)
    for (let k = 0; k < nu; k++) {
      const a = (k / nu) * 6.2832,
        low = 1 - smooth(0.4, 4, u), // the lip sits higher over the eyes than over the neck
        x0 = Math.cos(a) * f - 0.3,
        y0 = Math.sin(a) * r,
        // knocked in toward the middle where it has been hit
        in_ = POTDENTS.reduce(
          (n, [df, dr, du, w, k]) => n + k * Math.exp(-((x0 - df) ** 2 + (y0 - dr) ** 2 + (u - du) ** 2) / (w * w)),
          0
        ),
        x = x0 * (1 - in_ / 6),
        y = y0 * (1 - in_ / 6),
        z = u * (1 - in_ / 9) + low * (Math.cos(a) * 1.15 + 0.6),
        p = at(x, y, z);
      for (let q = 0; q < 3; q++) {
        V[i + q] = p[q];
        A[i + q] = [x, y, u][q];
      }
      i += 3;
    }
  const paint = dull('#c4941c');
  const bowl = {
      P: V,
      N: normals(V, nu, nv),
      A,
      T: netOf(nu, nv),
      m: stuff(MAT.pot, col, L, 1, { both: 1, paint: paint.map((v, q) => v * L[q]) })
    },
    steel = stuff(MAT.plain, '#8d8b84', L),
    strap = stuff(MAT.plain, '#3b2c20', L);
  return [
    bowl,
    ...[0.5, 1.57, 2.64, 3.64, 4.71, 5.78].map(a =>
      ballMesh(at(Math.cos(a) * 6.25 - 0.3, Math.sin(a) * 5.9, 2.9 + Math.cos(a) * 0.15), 0.4, steel)
    ),
    ...[-1, 1].map(q =>
      limbMesh(
        [
          [0.4, q * 5, 1.6],
          [1.5, q * 4.5, -2],
          [3.1, q * 1.9, -5.3]
        ].map(p => at(...p)),
        [0.42, 0.42, 0.42],
        strap
      )
    )
  ];
}
// f, r, u: where on the helmet the dot is
function potDot(m, nx, ny, nw, f, r, u, sh, px) {
  const x = f * 4 + u * 2.3,
    y = r * 4 - u * 1.7,
    blot = nz(x * 0.55 + 20, y * 0.55),
    fine = nz(x * 2.6 + 9, y * 2.6 + 50);
  if (DETAIL) {
    nx += (nz(x * 1.1 + 3, y * 1.1) - 0.5) * 0.16;
    ny += (nz(x * 1.1 + 70, y * 1.1) - 0.5) * 0.16;
  }
  const d = Math.max(0, nx * LTX + ny * LTY + nw * LTZ) * (1 - sh),
    lip = 1 - smooth(0.5, 0.95, u),
    groove = Math.exp(-(((u - 1.75) / 0.22) ** 2)), // where the brim is pressed out of the bowl
    edge = 1 - nw,
    // the yellow is old: chipped along its edges, thin where hands and beams have rubbed it
    off = Math.abs(Math.abs(r) - POTSTRIPE.at) - POTSTRIPE.half + (fine - 0.5) * 0.34,
    soft = Math.max(0.06, px * 0.6),
    chip = smooth(0.55, 0.61, blot * 0.5 + fine * 0.5 + lip * 0.1),
    yellow = (1 - smooth(-soft, soft, off)) * (1 - chip * 0.9) * (u > 0.5 ? 1 : 0),
    rust =
      smooth(0.54, 0.72, nz(x * 0.8 + 90, y * 0.8 + 11) + (1 - smooth(0.6, 3, u)) * 0.1) * 0.6 * (1 - yellow * 0.7),
    bare = lip * 0.5 + (DETAIL ? smooth(0.68, 0.74, nz(f * 1.3 + r * 14, f * 2.2 + 33)) * 0.5 : 0),
    grime = 0.5 + blot * 0.55 + fine * 0.22 - groove * 0.3;
  const k =
      (0.26 + 0.2 * (0.5 - ny * 0.5) + 0.78 * d) *
      (1 - edge * edge * 0.35) *
      (1 - sh * 0.22) *
      grime *
      (1 + bare * 0.6),
    s = Math.max(0, nx * HFX + ny * HFY + nw * HFZ),
    sp =
      (Math.pow(s, 24) * 46 + Math.pow(s, 6) * 13) * (1 - sh) * (1 - rust) * (1 - yellow * 0.6) * (0.55 + fine * 0.9);
  const base = [m.r, m.g, m.b],
    brown = [1.1, 0.68, 0.42];
  for (let q = 0; q < 3; q++) {
    const c = base[q] * (1 + (brown[q] - 1) * rust);
    PXO[q] = (c + (m.paint[q] - c) * yellow) * k + sp * m.L[q];
  }
}
