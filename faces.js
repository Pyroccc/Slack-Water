// Slack Water: heads. A skull, a face pushed out of it, skin, eyes, brows, hair and beards, all from the same few
// numbers the mirror has always kept, so a face saved long ago is the same person, only better looked at.
// Here f is forward, r to the right and u up, from the middle of the head. The eyes are at .72 and the chin near -4.8.
const LOWER = [
  // how the head is cut at each height: front, widest place, back, half width
  [-4.9, 2.5, 1.5, 0.4, 0.75],
  [-4.62, 3.3, 1.5, -0.1, 1.4],
  [-4.15, 3.64, 1.25, -1, 2.04],
  [-3.35, 3.66, 0.7, -2.4, 2.76],
  [-2.45, 3.7, 0.3, -3.5, 3.17],
  [-1.4, 3.78, 0, -4.4, 3.48],
  [-0.2, 3.88, -0.3, -4.95, 3.7],
  [0.8, 3.98, -0.5, -5.2, 3.77],
  [1.6, 4.1, -0.6, -5.3, 3.78]
];
const lerpT = (T, x, out) => {
  // a row of a table, smoothly between the rows there are
  let i = 0;
  while (i < T.length - 2 && x > T[i + 1][0]) i++;
  const a = T[Math.max(0, i - 1)],
    b = T[i],
    c = T[i + 1],
    d = T[Math.min(T.length - 1, i + 2)],
    t = Math.max(0, Math.min(1, (x - b[0]) / (c[0] - b[0])));
  for (let k = 1; k < b.length; k++) out[k] = cr4(a[k], b[k], c[k], d[k], t);
  return out;
};
const LRow = [0, 0, 0, 0, 0];
function skull(th, u, Z_, h = 0) {
  // a point on the head with no features, h outside it
  const c = Math.cos(th),
    s = Math.sin(th);
  let F,
    w,
    B,
    W_,
    up = 0;
  if (u >= 1.6) {
    const e = Math.min(1, (u - 1.6) / 4.7),
      k = Math.pow(Math.max(0, 1 - Math.pow(e, 2.25)), 1 / 2.25);
    w = -0.6;
    F = w + 4.7 * k;
    B = w - 4.7 * k;
    W_ = 3.78 * k;
    up = e;
  } else {
    lerpT(LOWER, u, LRow);
    [, F, w, B, W_] = LRow;
    const low = smooth(-0.6, -4, u);
    const j = u < -0.6 ? smooth(0.6, 4, -u) : 0;
    W_ *= 1 + (Z_.jaw - 1) * j + low * 0;
    if (Z_.fem) {
      const q = u < -1 ? smooth(1, 4.8, -u) : 0;
      W_ *= 1 - 0.09 * q;
      F -= 0.12 * q;
    }
  }
  const p = 0.9,
    cc = Math.sign(c) * Math.pow(Math.abs(c), c > 0 ? p : 1),
    ss = Math.sign(s) * Math.pow(Math.abs(s), c > 0 ? 0.94 : 1);
  let f = w + cc * (c > 0 ? F - w : w - B),
    r = ss * W_;
  if (h) {
    const q = Math.sqrt(1 - up * up);
    const a = c * q,
      b = s * q,
      l = Math.hypot(a, b, up) || 1;
    f += (a / l) * h;
    r += (b / l) * h;
    u += (up / l) * h;
  }
  return [f, r, u];
}
const hump_ = (x, s) => Math.exp(-(x * x) / (s * s));
// the numbers behind a face, worked out once
function faceNum(K_) {
  const [, jaw, chin, hollow, eye, tilt, brow, arch, nw_, nl, lips, years] = faceKd(K_),
    [, , , hump, tip, bulb] = noseOf(K_),
    [, open, wide, et, lid, apart] = eyeOf(K_),
    [, mw, up, low, smile] = mouOf(K_),
    fem = K_.fem ? 1 : 0;
  return {
    fem,
    jaw: 1 + (jaw - 1) * 0.72,
    chin,
    hollow,
    brow,
    arch,
    nw: nw_ * (fem ? 0.86 : 1),
    nl,
    lips,
    years,
    hump,
    tip,
    bulb,
    e0: 1.5 * apart,
    ew: 0.93 * wide * (0.92 + eye * 0.08) * (fem ? 1.02 : 1),
    eh: 0.51 * Math.pow(open, 0.75) * (0.75 + eye * 0.25) * (fem ? 0.95 : 0.92),
    et: et * 0.34 + tilt * 0.16,
    lid,
    nb: -1.36 - (nl - 1) * 1.4,
    mu: -2.62 - chin * 1.5 - (nl - 1) * 0.8,
    mw: (fem ? 1.2 : 1.26) * (0.45 + mw * 0.55),
    lu: 0.11 + up * (fem ? 0.23 : 0.15),
    ll: 0.15 + low * (fem ? 0.27 : 0.19),
    smile: smile + 0.85
  };
}
function features(r, u, Z_) {
  // how far the face stands out of the skull in front
  const x = Math.abs(r),
    { fem, nb, mu } = Z_,
    male = 1 - fem;
  let d = 0;
  // brow, and the hollow of the eye under it
  d += (0.14 + 0.2 * male * Z_.brow) * hump_(u - 1.72, 0.5) * hump_(x - 1.45, 1.5);
  d -= 0.5 * hump_(x - 1.42, 0.98) * hump_(u - 0.72, 0.72);
  d += 0.34 * hump_(x - Z_.e0, 0.78) * hump_(u - 0.68, 0.46);
  d -= 0.1 * hump_(r, 0.7) * hump_(u - 1.45, 0.45) * male;
  // cheekbones, the hollow below them and the flesh in front
  d += (0.16 + 0.04 * fem + Math.max(0, Z_.hollow) * 0.12) * hump_(x - 2.25, 1.1) * hump_(u + 0.55, 0.9);
  d -= Z_.hollow * 0.34 * hump_(x - 2.35, 0.95) * hump_(u + 2.2, 1);
  d += 0.16 * hump_(x - 1.5, 1) * hump_(u + 1.3, 1);
  // the nose: a ridge from between the eyes to the tip, and a wing either side
  const top = 1.5,
    t = (top - u) / (top - nb);
  if (t > -0.3 && t < 1.5) {
    const q = Math.max(0, Math.min(1, t)),
      under = 1 - smooth(0.98, 1.3, t),
      hi =
        (0.13 + 1.02 * Math.pow(q, 1.35) + Z_.hump * 0.28 * hump_(q - 0.42, 0.28)) * (t < 0 ? 1 + t / 0.3 : 1) * under,
      w = (0.56 + 0.3 * q * q) * (0.5 + Z_.nw * 0.5);
    d += hi * Math.exp(-Math.pow(x / w, 1.8) * 0.9) * (0.86 + Z_.nl * 0.14);
    d +=
      (0.26 + 0.14 * Math.max(0, Z_.bulb)) *
      hump_(r, 0.5 + 0.1 * Math.max(0, Z_.bulb)) *
      hump_(u - nb - 0.4 - Z_.tip * 0.16, 0.34);
    d +=
      0.5 *
      hump_(x - 0.72 * Z_.nw, 0.3 + 0.06 * Z_.nw) *
      (u < nb + 0.1 ? hump_(u - nb - 0.1, 0.26) : hump_(u - nb - 0.1, 0.42));
  }
  // the mouth sits on a low mound, with a groove down to it
  d += 0.24 * hump_(r, 1.5) * hump_(u - mu, 1.15);
  d -= 0.09 * hump_(r, 0.2) * hump_(u - mu - 0.85, 0.36);
  const mx = Math.pow(Math.max(0, 1 - Math.pow(x / (Z_.mw * 1.12), 2)), 1.6),
    line = mu + Z_.smile * 0.16 * (x / Z_.mw) * (x / Z_.mw);
  d += (0.09 + Z_.lu * 0.42) * mx * hump_(u - line - Z_.lu * 0.62, 0.22 + Z_.lu * 0.4);
  d += (0.13 + Z_.ll * 0.46) * mx * hump_(u - line + Z_.ll * 0.66, 0.18 + Z_.ll * 0.42);
  d -= 0.12 * Math.sqrt(mx) * hump_(u - line, 0.1);
  d -= 0.07 * hump_(x - Z_.mw * 1.1, 0.3) * hump_(u - line, 0.26);
  // chin
  d -= 0.13 * hump_(r, 1) * hump_(u - mu + 0.84, 0.3);
  d += (0.26 + 0.1 * male + Z_.chin * 2) * hump_(r, 0.95) * hump_(u - mu + 1.5, 0.5);
  // years: folds from nose to mouth, bags, a lined forehead
  const y = Z_.years * 0.72 + 0.03,
    fx = 0.98 * Z_.nw * 0.6 + 0.42 + (nb - u) * 0.42;
  if (u < nb + 0.3 && u > mu - 0.5)
    d -= 0.15 * y * hump_(x - fx, 0.22) * smooth(mu - 0.5, mu + 0.1, u) * (1 - smooth(nb - 0.2, nb + 0.3, u));
  if (y > 0.3) {
    d -= 0.1 * y * hump_(x - Z_.e0, 0.75) * hump_(u + 0.12, 0.13);
    if (u > 2.2)
      d -= 0.045 * y * (0.5 + 0.5 * Math.cos((u - 2.9 + r * r * 0.03) * 10.5)) * hump_(r, 2) * hump_(u - 3.1, 0.8);
  }
  return d;
}
const facePt = (th, u, Z_) => {
  const p = skull(th, u, Z_),
    w = smooth(0.05, 0.62, Math.cos(th));
  if (w > 0) p[0] += features(p[1], u, Z_) * w;
  if (u < -0.2 && u > -3.6)
    p[1] -= Math.sign(p[1]) * Z_.hollow * 0.22 * hump_(u + 2, 0.9) * smooth(0.5, 0.9, Math.abs(Math.sin(th)));
  p[1] += Math.sign(p[1]) * 0.13 * hump_(u + 0.45, 0.6) * hump_(Math.abs(th) - 1.05, 0.4); // cheekbone, from the side
  return p;
};
const thAt = x => 3.14159 * (0.4 * x + 0.6 * x * x * x); // more of the net goes to the face than to the back of the head
function headNet(nu, nv, fn) {
  const nl = Math.round(nv * 0.74),
    P = new Float32Array(nu * nv * 3),
    A = new Float32Array(nu * nv * 3);
  let k = 0;
  for (let v = 0; v < nv; v++) {
    let u;
    if (v <= nl) u = -4.9 + (7.5 * v) / nl;
    else u = 1.6 + 4.7 * Math.sin(0.2144 + (1.3564 * (v - nl)) / (nv - 1 - nl));
    for (let i = 0; i < nu; i++) {
      fn(thAt((2 * i) / nu - 1), u, v, P, A, k);
      k += 3;
    }
  }
  return { P, N: normals(P, nu, nv), A, T: netOf(nu, nv) };
}
const NETS = [
  [32, 30],
  [84, 76],
  [132, 124]
];
// flesh is soft: what the light sees is part way to the plain shape under the features. by(i): how far
const plainHead = (nu, nv, Z_) =>
  headNet(nu, nv, (th, u, v, P, A, k) => {
    const b = v ? skull(th, u, Z_) : [1.6, 0, -4.85];
    for (let i = 0; i < 3; i++) P[k + i] = b[i];
  });
function softN(M_, S, by) {
  const N = M_.N;
  for (let i = 0; i < N.length; i += 3) {
    const t = by(i),
      x = N[i] + (S.N[i] - N[i]) * t,
      y = N[i + 1] + (S.N[i + 1] - N[i + 1]) * t,
      z = N[i + 2] + (S.N[i + 2] - N[i + 2]) * t,
      l = Math.hypot(x, y, z) || 1;
    N[i] = x / l;
    N[i + 1] = y / l;
    N[i + 2] = z / l;
  }
}
// how sunk each point is beside the flesh around it: above 0 in a hollow, where less light gets in, below 0 on a ridge
function hollows(M_, S, nu, nv, times) {
  const n = M_.P.length,
    D = new Float32Array(n),
    C = new Float32Array(n / 3);
  for (let i = 0; i < n; i++) D[i] = M_.P[i] - S.P[i];
  let a = D.slice(),
    b = new Float32Array(n);
  for (let q = 1; q <= times; q++) {
    for (let v = 0; v < nv; v++) {
      const up = Math.min(nv - 1, v + 1) * nu,
        dn = Math.max(0, v - 1) * nu,
        at = v * nu;
      for (let u = 0; u < nu; u++) {
        const e = (at + ((u + 1) % nu)) * 3,
          w = (at + ((u + nu - 1) % nu)) * 3,
          i = (at + u) * 3;
        for (let c = 0; c < 3; c++)
          b[i + c] = a[i + c] * 0.2 + (a[e + c] + a[w + c] + a[(up + u) * 3 + c] + a[(dn + u) * 3 + c]) * 0.2;
      }
    }
    [a, b] = [b, a];
    // a small ring round it for the creases, a wide one for the sockets
    if (q === times || q === Math.ceil(times / 8))
      for (let i = 0; i < n; i += 3)
        C[i / 3] +=
          ((a[i] - D[i]) * M_.N[i] + (a[i + 1] - D[i + 1]) * M_.N[i + 1] + (a[i + 2] - D[i + 2]) * M_.N[i + 2]) *
          (q === times ? 1 : 1.6);
  }
  return C;
}
function faceMesh(Z_, lod) {
  const [nu, nv] = NETS[lod],
    M_ = headNet(nu, nv, (th, u, v, P, A, k) => {
      if (!v) {
        P[k] = 1.6;
        P[k + 1] = 0;
        P[k + 2] = -4.85;
      } else {
        const p = facePt(th, u, Z_);
        P[k] = p[0];
        P[k + 1] = p[1];
        P[k + 2] = p[2];
      }
      const b = skull(th, u, Z_);
      A[k] = b[1];
      A[k + 1] = u;
      A[k + 2] = b[0];
    });
  const S = plainHead(nu, nv, Z_);
  M_.C = hollows(M_, S, nu, nv, [4, 24, 56][lod]);
  softN(M_, S, () => 0.2);
  return M_;
}
function earMesh(q, lod) {
  const n = [8, 14, 22][lod],
    nv = [6, 10, 16][lod],
    P = new Float32Array(n * nv * 3),
    A = new Float32Array(n * nv * 3);
  let k = 0;
  for (let v = 0; v < nv; v++) {
    // rings out from the middle of the ear: a dip, the curl of the rim, then round the back of it
    const t = v / (nv - 1),
      s = t < 0.72 ? t / 0.72 : 1 - (t - 0.72) * 0.9,
      up = t < 0.72 ? 0.16 + 0.34 * smooth(0.55, 0.9, s) - 0.1 * hump_(s - 0.5, 0.2) : 0.5 - (t - 0.72) * 2.6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832,
        c = Math.cos(a),
        b = Math.sin(a),
        wide = b > 0 ? 0.92 : 0.62 + 0.1 * Math.abs(c),
        f = c * s * wide,
        u = b * s * 1.42;
      P[k] = -0.72 + f - u * 0.2 - up * 0.25;
      P[k + 1] = q * (3.62 + up + (f < 0 ? -f * 0.42 : 0));
      P[k + 2] = 0.05 + u;
      A[k] = 0;
      A[k + 1] = 0;
      A[k + 2] = t < 0.5 ? 0.42 + t * 0.9 : t < 0.72 ? 0.95 : 0.7; // how deep in shade
      k += 3;
    }
  }
  return { P, N: normals(P, n, nv), A, T: netOf(n, nv) };
}

/* ---------- where hair grows ---------- */
const HLINE = [
  // how far round from the front, and the lowest the hair comes there
  [0, 4.25],
  [0.4, 4.2],
  [0.75, 3.7],
  [1.02, 2.7],
  [1.2, 1],
  [1.33, -0.5],
  [1.46, -0.5],
  [1.58, 1.35],
  [1.95, 1.35],
  [2.12, -1.1],
  [2.5, -2.7],
  [3.15, -3.3]
];
const HL_ = [0, 0],
  hairU = th => lerpT(HLINE, Math.abs(th), HL_)[1];
const thOf = (f, r) => Math.atan2(r / 3.78, (f + 0.5) / 4.6);
const onHead = (f, r, u, h, Z_) => {
  // the nearest place on the scalp to a point near it
  if (u <= 1.6) return skull(thOf(f, r), u, Z_, h);
  const a = (f + 0.6) / 4.7,
    b = r / 3.78,
    c = (u - 1.6) / 4.7,
    l = Math.hypot(a, b, c) || 1;
  return skull(Math.atan2(b, a), 1.6 + (4.7 * c) / l, Z_, h);
};
function mergeMesh(L_) {
  let n = 0,
    t = 0;
  for (const M_ of L_) {
    n += M_.P.length;
    t += M_.T.length;
  }
  const P = new Float32Array(n),
    N = new Float32Array(n),
    A = new Float32Array(n),
    T = new Uint32Array(t);
  let i = 0,
    j = 0;
  for (const M_ of L_) {
    P.set(M_.P, i);
    N.set(M_.N, i);
    A.set(M_.A, i);
    const o = i / 3;
    for (let k = 0; k < M_.T.length; k++) T[j++] = M_.T[k] + o;
    i += M_.P.length;
  }
  return { P, N, A, T };
}
// every style as shells close to the scalp and locks that leave it
function hairMesh(style, Z_, lod) {
  let s = 77 + style * 131;
  const rr = () => (s = (s * 16807) % 2147483647) / 2147483647,
    R_ = (a, b) => a + (b - a) * rr(),
    on = [],
    back = [],
    some = [0.62, 1, 1][lod],
    fat = [1.3, 1, 1][lod];
  const lock = (pts, w, o = {}) => {
    const n = pts.length,
      mid_ = pts[n >> 1],
      side = o.side || [mid_[0] + 0.6, mid_[1], Math.max(0, mid_[2] - 1.6)],
      flat = o.flat ?? 0.42,
      W_ = pts.map((_, i) => {
        const t = i / (n - 1);
        return (
          w *
          fat *
          (o.even
            ? Math.min(1, 0.45 + t * 6)
            : t < 0.25
              ? (o.root ?? 0.62) + t * 4 * (0.995 - (o.root ?? 0.62))
              : 1 - Math.pow((t - 0.25) / 0.75, 2.2) * (1 - (o.tip ?? 0.12)))
        );
      }),
      M_ = limbMesh(pts, W_, null, {
        n: [5, 7, 10][lod],
        kv: [1, 3, o.kv || 4][lod],
        side,
        dome: 0.5,
        prof: q => 1 / Math.hypot(Math.cos(q) / flat, Math.sin(q))
      }),
      N_ = v3.norm(side),
      tone = R_(0, 60),
      n_ = [5, 7, 10][lod],
      A = M_.A;
    for (let i = 0; i < A.length; i += 3) {
      const a = ((i / 3) % n_) / n_,
        v = A[i + 1];
      A[i] = (a < 0.5 ? a : 1 - a) * w * 0.55 + tone;
      A[i + 1] = M_.P[i + 2];
      A[i + 2] = v;
      // a lock is a flat bundle, so it takes the light as the head under it does
      const f = o.round ?? 0.5;
      for (let j = 0; j < 3; j++) M_.N[i + j] = M_.N[i + j] * f + N_[j] * (1 - f);
    }
    (o.back ? back : on).push(M_);
  };
  const shell = (thick, line, o = {}) => {
    const [nu, nv] = NETS[lod],
      M_ = headNet(nu, nv, (th, u, v, P, A, k) => {
        const e = Math.max(0, (u - 1.6) / 4.7),
          p = skull(th, u, Z_, Math.max(0.02, thick(th, u, e)));
        P[k] = p[0];
        P[k + 1] = p[1];
        P[k + 2] = p[2];
        A[k] = o.grain ? o.grain(th, u) : Math.abs(th) * 1.1 * (1 - e * 0.35);
        A[k + 1] = p[2];
        A[k + 2] = (u - (line ? line(th) : hairU(th))) * 0.9;
      });
    M_.shell = o.cut ?? 1.5;
    on.push(M_);
  };
  const row = (n, fn) => {
    n = Math.round(n * some);
    for (let i = 0; i < n; i++) fn((i + 0.5) / n, i);
  };
  // comb: hair lying on the head from one place on it to another, lifting as it goes
  const comb = (A, w, lift, o) =>
    lock(
      A.map((p, i) => onHead(p[0], p[1], p[2], Array.isArray(lift) ? lift[i] : lift, Z_)),
      w,
      o
    );
  const edgeIn = th => smooth(0, 0.9, Math.abs(th));

  if (style === 0) {
    // short: cropped at the sides, longer and pushed forward on top
    shell((th, u, e) => 0.16 + 0.4 * smooth(-1, 3, u) + e * 0.3, null);
    // the crown, where it all turns
    row(11, t => {
      const th = t * 6.283 + R_(-0.2, 0.2);
      lock(
        [
          onHead(-1.6, 0.2, 6.3, 0.5, Z_),
          onHead(-1.3 + Math.cos(th) * 1, Math.sin(th) * 1, 6.2, 0.95, Z_),
          onHead(-0.9 + Math.cos(th + 0.3) * 2.3, Math.sin(th + 0.3) * 2.1, 5.8, 0.9, Z_),
          onHead(-0.6 + Math.cos(th + 0.5) * 3.5, Math.sin(th + 0.5) * 2.9, 4.9, 0.6, Z_)
        ],
        R_(0.5, 0.62),
        { flat: 0.34 }
      );
    });
    for (const [p, n] of [
      [6.2, 12],
      [5.9, 20],
      [5.4, 28],
      [4.8, 34],
      [4.1, 38],
      [3.2, 38],
      [2.1, 34],
      [0.9, 26]
    ])
      row(n, t => {
        const th = (t * 2 - 1) * 3.14 + R_(-0.1, 0.1),
          u0 = p + R_(-0.2, 0.2),
          hl = hairU(th),
          front = smooth(0.1, 0.7, Math.cos(th));
        if (u0 < hl + 0.2) return;
        const u1 = Math.max(hl - front * 0.35, u0 - R_(1.7, 2.9)),
          tw = R_(0.12, 0.4) * (0.5 + front),
          top_ = smooth(2, 5, u0),
          l = 0.16 + 0.5 * top_;
        lock(
          [
            skull(th, Math.min(6.25, u0 + 0.3), Z_, l * 0.5),
            skull(th + tw * 0.4, (u0 * 2 + u1) / 3, Z_, l + 0.22 + R_(0, 0.2) * top_),
            skull(th + tw * 0.8, (u0 + u1 * 2) / 3, Z_, l + 0.12 + front * 0.2),
            skull(th + tw, u1, Z_, 0.1 + front * 0.35)
          ],
          R_(0.3, 0.46),
          { flat: 0.34 }
        );
      });
  } else if (style === 3) {
    // side part: a clean line on the left, everything else swept across and back
    shell((th, u, e) => 0.18 + 0.42 * smooth(-1, 3, u) + e * 0.35, null);
    row(34, t => {
      const f = 3.5 - t * 7.4,
        k = R_(-0.12, 0.12);
      comb(
        [
          [f, -1.95 + k, 5],
          [f + 0.5, -0.5, 6.2],
          [f + 0.3, 1.5, 5.8],
          [f - 0.5, 3.1, 4.1],
          [f - 1.1, 3.8, 2.1 + R_(0, 0.7)]
        ],
        R_(0.55, 0.72),
        [0.28, 1.05 - t * 0.3, 1.1 - t * 0.3, 0.72, 0.25]
      );
    });
    row(15, t => {
      const f = 3.3 - t * 7;
      comb(
        [
          [f, -2.05, 4.9],
          [f - 0.3, -3.1, 3.9],
          [f - 0.8, -3.8, 2.2 + R_(0, 0.5)]
        ],
        0.5,
        [0.26, 0.5, 0.18]
      );
    });
    row(9, t => {
      const r = 3 - t * 6;
      comb(
        [
          [-3.6, r * 0.7, 4.6],
          [-5, r, 2.4],
          [-5, r, -0.4 - R_(0, 0.9)]
        ],
        0.66,
        [0.5, 0.5, 0.15]
      );
    });
  } else if (style === 4) {
    // curls: short springs of hair, thick on top and close at the neck
    shell(
      (th, u, e) => 0.45 + 0.5 * smooth(0, 3, u) + e * 0.2,
      th => hairU(th) + 0.15
    );
    for (const [u, n, big] of [
      [6.2, 12, 1],
      [5.8, 20, 1],
      [5.1, 28, 1],
      [4.3, 32, 1],
      [3.4, 34, 0.95],
      [2.4, 34, 0.9],
      [1.3, 30, 0.8],
      [0.2, 24, 0.7],
      [-1.2, 20, 0.6]
    ])
      row(n, t => {
        const th = (t * 2 - 1) * 3.14 + R_(-0.14, 0.14),
          v = u + R_(-0.35, 0.35);
        if (v < hairU(th) - 0.1) return;
        const c = skull(th, Math.min(6.2, v), Z_, 0.8 * big + R_(0, 0.55)),
          turn = R_(0, 6.28),
          rad = R_(0.36, 0.58) * big,
          nrm = v3.norm([c[0] + 0.6, c[1], Math.max(0, c[2] - 1.6)]),
          e1 = v3.norm(v3.cross(nrm, [0.3, 0.2, 1])),
          e2 = v3.cross(nrm, e1),
          S = [];
        for (let i = 0; i < 7; i++) {
          const a = turn + i * 0.95;
          S.push(v3.add(v3.add(v3.add(c, e1, Math.cos(a) * rad), e2, Math.sin(a) * rad), nrm, 0.35 - i * 0.14));
        }
        lock(S, 0.3 * (0.7 + big * 0.3), { side: nrm, flat: 0.4, kv: 2, tip: 0.06, root: 0.2, round: 0.5 });
      });
  } else if (style === 5) {
    // afro: a cloud with a soft uneven edge, that takes no notice of ears
    const puffU = th => 4.15 - 4.3 * smooth(0.55, 1.35, Math.abs(th)) - 2.3 * smooth(1.8, 2.7, Math.abs(th));
    const puff = (th, u) => {
      const p = skull(th, u, Z_);
      return nz(p[0] * 2.6 + 40, p[1] * 2.6 + p[2] * 2.1) - 0.5 + (nz(p[0] * 7 + p[2] * 5, p[1] * 7 + 9) - 0.5) * 0.8;
    };
    shell(
      (th, u) => {
        const hl = puffU(th),
          k = Math.sqrt(smooth(hl - 0.5, hl + 2, u));
        return 0.1 + 2.3 * k + puff(th, u) * 0.75 * k;
      },
      th => puffU(th) - 0.3,
      { grain: (th, u) => Math.abs(th) * 2.3 + Math.sin(u * 3) * 0.4, cut: 0.5 }
    );
    for (const [u, n] of [
      [6.2, 8],
      [5.3, 20],
      [4.2, 26],
      [2.8, 28],
      [1.2, 24],
      [-0.4, 18]
    ])
      row(n, t => {
        const th = (t * 2 - 1) * 3.14 + R_(-0.12, 0.12),
          v = u + R_(-0.5, 0.5);
        if (v < puffU(th) + 1.1) return;
        const c = skull(th, Math.min(6.25, v), Z_, 2.25 + R_(-0.2, 0.28)),
          nrm = v3.norm([c[0] + 0.6, c[1], Math.max(0, c[2] - 1.6)]),
          e1 = v3.norm(v3.cross(nrm, [R_(-1, 1), R_(-1, 1), 1])),
          a = R_(0.3, 0.5);
        lock([v3.add(c, e1, -a), v3.add(v3.add(c, nrm, 0.2), e1, 0), v3.add(c, e1, a)], R_(0.4, 0.58), {
          side: nrm,
          flat: 0.75,
          kv: 2,
          tip: 0.6
        });
      });
  } else if (style === 6 || style === 7) {
    // loose: parted near the middle, falling past the ears
    const end = style === 6 ? -6.3 : -13,
      long = style === 7;
    shell((th, u, e) => 0.3 + 0.3 * smooth(-1, 3, u) + e * 0.1, null);
    for (const q of [-1, 1]) {
      row(21, t => {
        const f = 3.5 - t * 8.6,
          front = t < 0.26,
          w = R_(-0.14, 0.14),
          z = end + R_(-0.7, 0.7) + (front ? 0.6 : 0),
          side_ = f - 0.5,
          out = front ? 4.05 : 4.45,
          // what hangs in front rests on the chest; the rest goes behind the shoulder
          rest = front ? Math.max(3.6, side_) + (long ? 1.6 : 0.2) : side_ - (long ? 4 : 1.6),
          P_ = [
            onHead(f, 0.35 + q * 0.12, 6.1, 0.35, Z_),
            onHead(f + 0.1, q * 1.9 + 0.2, 5.6, 0.72, Z_),
            onHead(side_ + 0.35, q * 3.5, 3.6, 0.66, Z_),
            [side_ + (front ? 0.1 : -0.1), q * (out + 0.1 + w), 1],
            [front ? side_ + 0.25 : side_ - 0.5, q * (out + 0.28 - w), -2]
          ];
        if (long) P_.push([(side_ + rest) / 2, q * (out + 0.15 + w), -6], [rest, q * (out - 0.5 - w), z]);
        else P_.push([front ? side_ + 0.5 : side_ - 0.9, q * (out - 0.35 + w), z]);
        lock(P_, R_(0.78, 0.98), { tip: 0.55 });
      });
    }
    // the front edge, combed off the forehead either side of the part
    for (const q of [-1, 1])
      row(6, t => {
        const u = 4.15 + t * 1.7;
        lock(
          [
            onHead(3.9 - t * 1.6, 0.25 - q * 0.3, u, 0.3, Z_),
            onHead(3.5 - t * 1.2, q * 1.5 + 0.15, u + 0.1, 0.62, Z_),
            onHead(2.7 - t, q * 3.1, u - 1.5, 0.66, Z_),
            [2.5 - t, q * 4.05, 0.9],
            [2.6 - t, q * 4.2, -2],
            [2.8 - t, q * 3.9, -4.6 - t]
          ],
          R_(0.6, 0.75),
          { tip: 0.3, root: 0.3 }
        );
      });
    row(13, t => {
      const r = (t * 2 - 1) * 4.1,
        w = R_(-0.2, 0.2),
        P_ = [
          onHead(-1.6, r * 0.3, 6.2, 0.4, Z_),
          onHead(-4, r * 0.75, 4.2, 0.66, Z_),
          [-5.9 + Math.abs(r) * 0.12, r, 1],
          [-6 + Math.abs(r) * 0.16, r * 1.08 + w, -3]
        ];
      if (long) P_.push([-6.7, r * 1.12 - w, -8]);
      P_.push([-5.6 - (long ? 1.3 : 0), r * 1.02 + w, end + R_(-0.8, 0.5)]);
      lock(P_, R_(0.95, 1.15), { back: 1, side: [-1, 0, 0], tip: 0.6 });
    });
  } else if (style === 8 || style === 9) {
    // tied back or up, pulled tight enough to follow the skull
    const K0 = style === 8 ? [-5.3, 0, 3.6] : [-3.3, 0, 6.1];
    shell((th, u, e) => 0.24 + 0.22 * smooth(-1, 3, u) + e * 0.1, null);
    row(40, t => {
      const th = (t * 2 - 1) * 2.9,
        a = skull(th, Math.max(hairU(th) + 0.7, -2.2), Z_, 0.02),
        p = k =>
          onHead(
            a[0] + (K0[0] - a[0]) * k,
            a[1] * (1 - k),
            a[2] + (K0[2] - a[2]) * k + Math.sin(k * 3.14) * 0.8,
            0.5,
            Z_
          );
      lock([a, p(0.3), p(0.62), v3.mix(p(0.9), K0, 0.5), K0], 0.6, { tip: 0.5, root: 0.05 });
    });
    // a strand that got away
    for (const q of [-1, 1])
      lock(
        [
          onHead(2.2, q * 2.8, 3.8, 0.3, Z_),
          [1.7, q * 3.95, 2.2],
          [1.5, q * 4.1, 0.4],
          [1.8, q * 3.95, -1.5 + q * 0.3]
        ],
        0.34,
        { tip: 0.2 }
      );
    if (style === 8) {
      lock(
        [
          [-4.9, -0.9, 3.5],
          [-5.6, 0, 3.9],
          [-4.9, 0.9, 3.5]
        ],
        0.5,
        { side: [-1, 0, 0.4], flat: 0.8, even: 1, back: 1 }
      );
      row(13, t => {
        const a = t * 6.28,
          x = Math.cos(a),
          y = Math.sin(a),
          e = R_(-1.2, 1);
        lock(
          [
            [-5.3, y * 0.4, 3.6 + x * 0.35],
            [-7.1 - x * 0.3, y * 0.8, 3.3 + x * 0.5],
            [-8.2 - x * 0.7, y * 1.15, -0.4],
            [-8.1 - x * 0.65, y * 1.2, -4.8],
            [-7.3 - x * 0.3, y * 0.6, -9.6 + e]
          ],
          0.7,
          { back: 1, flat: 0.7, tip: 0.15 }
        );
      });
    } else
      row(15, (t, i) => {
        const a = t * 6.28,
          c = [-3.9, 0, 7.7],
          R2 = 1.5,
          S = [];
        for (let j = 0; j < 6; j++) {
          const b = a + j * 0.52,
            l = -1.1 + j * 0.44 + (i % 2) * 0.2,
            k = Math.cos(l);
          S.push([c[0] + Math.cos(b) * k * R2, c[1] + Math.sin(b) * k * R2, c[2] + Math.sin(l) * R2 * 0.85]);
        }
        lock(S, 0.62, { side: v3.sub(S[3], c), flat: 0.6, tip: 0.4 });
      });
  } else if (style === 10) {
    // two braids, each three strands crossing over
    shell((th, u, e) => 0.24 + 0.2 * smooth(-1, 3, u) + e * 0.1, null);
    for (const q of [-1, 1]) {
      const K0 = [-1.9, q * 4.05, -0.9];
      row(17, t => {
        const f = 3.5 - t * 7.6,
          a = onHead(f, q * 0.25, 6, 0.22, Z_),
          p = k =>
            onHead(
              a[0] + (K0[0] - a[0]) * k,
              a[1] + (K0[1] - a[1]) * Math.sin(k * 1.57),
              a[2] + (K0[2] - a[2]) * k * (0.6 + 0.4 * k),
              0.72,
              Z_
            );
        lock([a, p(0.3), p(0.55), p(0.8), K0], 0.56, { tip: 0.6 });
      });
      const line = k => [
        -1.9 + 5 * smooth(0, 0.75, k) + k * 0.7,
        q * (4.15 + Math.sin(k * 3) * 0.35 - k * 0.5),
        -0.9 - k * 11
      ];
      for (let i = 0; i < 13; i++) {
        const k = i / 13,
          g = i % 2 ? 1 : -1,
          w = 0.95 - k * 0.3,
          a = line(k - 0.02),
          b = line(k + 0.1),
          x = g * w * 0.62;
        lock(
          [
            [a[0] + x * 0.9, a[1] + x * 0.5, a[2] + 0.35],
            [(a[0] + b[0]) / 2 + x * 0.55 + 0.25, (a[1] + b[1]) / 2 + x * 0.35 + q * 0.3, (a[2] + b[2]) / 2],
            [b[0] - x * 0.6, b[1] - x * 0.3, b[2] - 0.1]
          ],
          w * 0.68,
          { side: [0.6, q, 0], flat: 0.8, tip: 0.7, kv: 3 }
        );
      }
      const e = line(1.02);
      lock([e, [e[0], e[1], e[2] - 0.8], [e[0] + 0.1, e[1], e[2] - 1.9]], 0.5, { flat: 0.8 });
    }
  } else if (style === 11) {
    // locs: ropes of hair, each a little different
    shell((th, u, e) => 0.28 + 0.2 * smooth(-1, 3, u) + e * 0.1, null);
    for (const [u, n, drop] of [
      [6.18, 9, 0],
      [5.7, 12, 0],
      [4.5, 17, 1],
      [2.9, 19, 2],
      [0.9, 13, 3]
    ])
      row(n, t => {
        const th = (t * 2 - 1) * 3.1 + R_(-0.08, 0.08);
        if (u < hairU(th) - 0.1) return;
        const a = skull(th, u, Z_, 0.25),
          front = Math.cos(th) > 0.3,
          q = Math.sign(a[1]) || 1,
          th2 = front ? q * Math.max(1.2, Math.abs(th)) : th, // off the face, to the side
          z = -5.2 - R_(0, 2.6) + (front ? 0.5 : 0),
          m1 = skull(th + (th2 - th) * 0.55, Math.max(1.8, u - 1), Z_, 0.95 - drop * 0.08),
          m2 = skull(th2, 1.2, Z_, 1.15 - drop * 0.12),
          m3 = skull(th2, -0.6, Z_, 1.1 - drop * 0.1),
          k = 1.02 + R_(-0.03, 0.06),
          w = R_(0.38, 0.5),
          bk = Math.cos(th2) < -0.45;
        lock(
          [a, m1, m2, m3, [m3[0] * k + 0.1, m3[1] * k, -3], [m3[0] * k + (front ? 0.5 : -0.2), m3[1] * (k - 0.06), z]],
          w,
          { back: bk, flat: 0.95, round: 0.85, even: 1, kv: 4 }
        );
      });
  } else if (style === 12) {
    row(26, t => {
      const a = 0.66 + t * 2.3, // from the brow over to the nape
        up = [Math.cos(a), 0, Math.sin(a)],
        b = onHead(-0.6 + up[0] * 4.7, 0, 1.6 + up[2] * 4.7, 0, Z_),
        h = 2.5 * Math.pow(Math.sin(0.35 + t * 2.3), 0.7) + 0.4;
      for (const r of [-0.8, -0.4, 0, 0.4, 0.8]) {
        const l = R_(0.86, 1.1) * h * (r ? 0.9 : 1);
        lock(
          [
            [b[0], r * 1.1, b[2] - 0.2],
            [b[0] + up[0] * l * 0.5 - 0.1, r * 0.8, b[2] + up[2] * l * 0.5],
            [b[0] + up[0] * l - 0.55, r * 0.35, b[2] + up[2] * l]
          ],
          0.52,
          { side: [0, r || 0.3, 0], flat: 0.55 }
        );
      }
    });
  } else if (style === 13) {
    // undercut: clipped at the sides, long on top and thrown back

    shell(
      (th, u, e) => 0.2 + e * 0.6,
      th => 3.55 + 0.5 * edgeIn(th) * hump_(Math.abs(th) - 1.5, 1),
      { cut: 0.9 }
    );
    row(21, (t, i) => {
      const r = (t * 2 - 1) * 2.75,
        k = R_(-0.25, 0.25);
      comb(
        [
          [3.3 - Math.abs(r) * 0.3, r, 4.1],
          [2.9, r * 0.98 + 0.25, 5.5],
          [0.6, r * 0.92 + 0.7, 6.3],
          [-2.4, r * 0.86 + 0.7 + k, 5.7],
          [-4.4, r * 0.7 + 0.4 + k, 3.7 + (i % 3) * 0.3]
        ],
        0.66,
        [0.18, 1.35, 1.5, 0.95, 0.35]
      );
    });
  }
  const A = { on: null, shells: on.filter(m => m.shell), back: back.length ? mergeMesh(back) : null };
  const L_ = on.filter(m => !m.shell);
  if (L_.length) A.on = mergeMesh(L_);
  return A;
}
// how much hair shows as color on the scalp itself
const SCALP = [0.75, 0.82, 0.34, 0.75, 0.8, 0.9, 0.7, 0.7, 0.75, 0.75, 0.62, 0.62, 0.62, 0.66];
const beardAt = (x, u, f, Z_) => {
  // above 0 where a beard grows. x: out from the middle
  const { mu, nb, mw } = Z_,
    cheek = mu + 0.35 + Math.max(0, x - 1.5) * 0.52 + Math.max(0, 1.9 - f) * 0.75,
    jaw = (cheek - u) * 1.5,
    lip = 1 - Math.hypot(x / (mw * 0.96), u > mu ? (u - mu) / (Z_.lu * 1.05 + 0.02) : (mu - u) / (Z_.ll * 1.15 + 0.03)),
    tash = 1.5 * (1 - Math.hypot(x / (mw * 1.5), (u - (mu + nb) * 0.5 + 0.12 + x * x * 0.24) / ((nb - mu) * 0.52)));
  return Math.min(Math.max(jaw, tash), -lip * 1.1, (f + 0.3) * 1.4 + 1);
};
function beardMesh(Z_, lod) {
  const [nu, nv] = NETS[lod],
    M_ = headNet(nu, nv, (th, u, v, P, A, k) => {
      const b = skull(th, u, Z_),
        x = Math.abs(b[1]),
        m = u < 1 ? beardAt(x, u, b[0], Z_) : -3,
        t =
          0.06 +
          0.5 * smooth(0, 1.6, m) * (1 - 0.55 * hump_(u - (Z_.mu + Z_.nb) * 0.5, 0.5) * hump_(b[1], 1.4)) +
          0.3 * (nz(b[1] * 9 + 3, u * 1.6) - 0.5) * smooth(0, 0.8, m) +
          0.35 * hump_(b[1], 1.5) * hump_(u + 4.5, 0.9),
        p = facePt(th, Math.max(-4.85, u), Z_),
        c = Math.cos(th);
      P[k] = v ? p[0] + c * t : 1.6;
      P[k + 1] = v ? p[1] + Math.sin(th) * t : 0;
      P[k + 2] = (v ? p[2] : -4.95) - 0.7 * smooth(3.3, 4.8, -u) * smooth(0, 0.8, c);
      A[k] = b[1] * 0.42 + (p[2] + 3) * 0.05 * b[1];
      A[k + 1] = P[k + 2];
      A[k + 2] = m * 0.9;
    });
  softN(M_, plainHead(nu, nv, Z_), () => 0.5);
  M_.shell = 0.9;
  return M_;
}

/* ---------- skin, and what is painted on it ---------- */
// a tile of skin seen close: pits, fine creases running every way, and the grain between them. Made the first time a
// face is looked at closely. It keeps the height, and how it slopes across and up
let GRAIN = null;
const GRN = [0, 0, 0];
function grainTile() {
  const n = 256,
    H = new Float32Array(n * n),
    at = (x, y) => (y & 255) * n + (x & 255);
  let s = 4211;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
    W = H.map(() => r());
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      H[at(x, y)] =
        0.9 * ((W[at(x, y)] * 2 + W[at(x + 1, y)] + W[at(x - 1, y)] + W[at(x, y + 1)] + W[at(x, y - 1)]) / 6 - 0.5);
  const pit = (x, y, w, k) => {
    for (let j = Math.floor(y - w * 2); j <= y + w * 2; j++)
      for (let i = Math.floor(x - w * 2); i <= x + w * 2; i++)
        H[at(i, j)] -= k * Math.exp(-((i - x) * (i - x) + (j - y) * (j - y)) / (w * w));
  };
  for (let i = 0; i < 3400; i++) pit(r() * n, r() * n, 0.8 + r() * 0.7, 0.25 + r() * 0.5);
  for (let i = 0; i < 900; i++) {
    let x = r() * n,
      y = r() * n,
      a = r() * 6.3;
    for (let q = 4 + r() * 9; q > 0; q--) {
      pit(x, y, 0.8, 0.16);
      a += r() - 0.5;
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  const X_ = new Float32Array(n * n),
    Y_ = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      X_[at(x, y)] = H[at(x + 1, y)] - H[at(x - 1, y)];
      Y_[at(x, y)] = H[at(x, y + 1)] - H[at(x, y - 1)];
    }
  GRAIN = [H, X_, Y_];
}
function grain(x, y) {
  if (!GRAIN) grainTile();
  const fx = Math.floor(x),
    fy = Math.floor(y),
    u = x - fx,
    v = y - fy,
    a = fx & 255,
    b = (fx + 1) & 255,
    c = (fy & 255) << 8,
    d = ((fy + 1) & 255) << 8;
  for (let i = 0; i < 3; i++) {
    const T = GRAIN[i];
    GRN[i] = (T[c + a] * (1 - u) + T[c + b] * u) * (1 - v) + (T[d + a] * (1 - u) + T[d + b] * u) * v;
  }
  return GRN[0];
}
function skinMat(K_, L, more) {
  const base = SKINS[K_.skin] || SKINS[5],
    c = rgbOf(base),
    light = (c[0] * 0.3 + c[1] * 0.56 + c[2] * 0.14) / 150;
  return stuff(MAT.skin, base, L, 1, { light: Math.min(1, light), ...more });
}
function skinDot(m, nx, ny, nw, a, b, c, sh, px, d) {
  let r = m.r,
    g = m.g,
    bl = m.b,
    oil = 0.1,
    dark = 1,
    gloss = 0,
    lx_ = 0, // how the grain of the skin leans this dot, across the face and up it
    ly_ = 0;
  const lt = m.light,
    Z_ = m.face;
  if (Z_) {
    const x = Math.abs(a),
      u = b,
      f = c,
      n1 = nz(a * 3.1 + 50, u * 3.1 + f * 2) - 0.5,
      n2 = nz(a * 8 + 7, u * 8 + f * 6) - 0.5,
      near = DETAIL ? 1 - smooth(0.05, 0.13, px) : 0, // from far off none of this can be seen
      fine = Math.max(8, Math.min(24, 0.5 / px)), // as fine as the picture can show
      lip = hump_(x / (Z_.mw * 1.15), 1) * hump_((u - Z_.mu) / 0.5, 1);
    let k = 1 + n1 * 0.1 + n2 * 0.06;
    // blood near the surface: cheeks, nose, ears. The brow is sallower, and it is never even
    let red = 0.1 * n1 + 0.06 * n2;
    if (f > 1) {
      const nose = hump_(x, 0.75) * hump_(u - Z_.nb - 0.45, 0.6),
        cheek = hump_(x - 2, 1) * hump_(u + 0.9, 0.9);
      red +=
        (0.045 + 0.015 * Z_.fem) * cheek * (0.7 + 1.2 * nz(a * 6 + 90, u * 6)) +
        0.055 * nose +
        0.025 * hump_(x - Z_.e0, 1) * hump_(u - 0.5, 0.6) -
        0.04 * hump_(x, 2) * hump_(u - 2.8, 1);
      oil += 0.2 * nose + 0.12 * hump_(x, 1.5) * hump_(u - 2.7, 1) + 0.07 * hump_(x - 2, 0.7) * hump_(u + 0.3, 0.5);
      // the eye sits in a little shade
      k *= 1 - 0.07 * hump_(x - Z_.e0 + 0.15, 1) * hump_(u - 0.85, 0.7);
      k *= 1 - (0.05 + 0.12 * Z_.years) * hump_(x - 1.15, 0.6) * hump_(u - 0.02, 0.24);
    }
    if (near > 0) {
      const th = Math.atan2(a, f + 0.5) * 3.9,
        rough =
          near *
          (0.75 + 0.5 * Z_.years - 0.2 * Z_.fem) *
          (1 - 0.75 * lip) *
          (1 - 0.6 * hump_(x - Z_.e0, 1) * hump_(u - 0.75, 0.6)),
        pore = rough * (0.75 + 0.6 * (f > 1 ? hump_(x, 1.9) * hump_(u + 0.7, 1.3) : 0));
      let h = grain(th * fine, u * fine);
      lx_ = GRN[1] * pore * 0.21;
      ly_ = GRN[2] * pore * 0.21;
      k *= 1 + h * pore * 0.07;
      oil *= 1 + h * 0.9 * near;
      // the lie of the flesh under that
      h = grain(th * 5.3 + 90, u * 5.3 + 40);
      lx_ += GRN[1] * rough * 0.035;
      ly_ += GRN[2] * rough * 0.035;
      k *= 1 + h * rough * 0.03;
      red += h * 0.05 * near;
      if (f > 0) {
        // creases: across the brow, out from the corner of the eye, and under it
        const y = 0.12 + Z_.years,
          br = hump_(x, 2.4) * hump_(u - 3, 0.75),
          ex = x - Z_.e0 - Z_.ew * 1.15,
          crow = ex > 0 ? hump_(ex - 0.3, 0.45) * hump_(u - 0.72, 0.6) : 0,
          bag = hump_(x - Z_.e0, 0.9) * hump_(u + 0.05, 0.3);
        if (br > 0.05) {
          grain(th * 1.6, u * 9 + 11);
          ly_ += GRN[2] * br * y * near * 0.3;
        }
        if (crow > 0.05) {
          grain(ex * 2.5, ((u - 0.72) / (ex + 0.7)) * 9 + 60);
          ly_ += GRN[2] * crow * y * near * 0.36;
        }
        if (bag > 0.05) {
          grain(th * 2.6 + 30, u * 13 - x * 3);
          ly_ += GRN[2] * bag * y * near * 0.2;
        }
        if (lip > 0.3) {
          // lips crease up and down
          grain(a * 13 + 20, u * 2.2);
          lx_ += GRN[1] * smooth(0.3, 0.8, lip) * near * 0.3;
        }
      }
      // a few freckles and sun spots, where skin is pale enough to show them
      const sp = nz(th * 5.5 + 11, u * 5.5 + 70) * 0.6 + nz(th * 19, u * 19 + 9) * 0.4,
        fr = smooth(0.6, 0.72, sp) * smooth(0.55, 1, lt) * (0.35 + hump_(x - 1, 1.6) * hump_(u + 0.3, 1)) * near * 0.16;
      k *= 1 - fr;
      red += fr * 0.5;
    }
    r *= k * (1 + red);
    g *= k * (1 - red * 0.55);
    bl *= k * (1 - red * 0.6);
    // stubble, and the shadow of a shave
    if (m.beard > 0 && u < 0.6 && f > -0.6) {
      const q = beardAt(x, u, f, Z_);
      if (q > 0) {
        const s = Math.min(1, q * 1.1) * m.beard * (0.55 + 0.9 * nz(a * 31, u * 23));
        r += (m.hr * 0.8 - r) * s;
        g += (m.hg * 0.8 - g) * s;
        bl += (m.hb * 0.85 - bl) * s;
      }
    }
    // the scalp
    if (m.scalp > 0 && u > -3.6) {
      const th = Math.atan2(a / 3.78, (f + 0.5) / 4.6),
        e = (u - hairU(th)) * 0.9 + (nz(a * 13 + f * 9, u * 7) - 0.5) * 1.3;
      if (e > 0) {
        const s = Math.min(1, e * 1.6) * m.scalp * (0.8 + 0.4 * nz(a * 29 + f * 23, u * 27));
        r += (m.hr * 0.9 - r) * s;
        g += (m.hg * 0.9 - g) * s;
        bl += (m.hb * 0.9 - bl) * s;
      }
    }
    if (f > 0.9 && u < 2.9 && u > -4.2) {
      const soft = Math.max(0.035, px * 0.8);
      // lips
      if (x < Z_.mw * 1.1 && Math.abs(u - Z_.mu) < 1.1) {
        const e = x / Z_.mw,
          line = Z_.mu + Z_.smile * 0.16 * e * e,
          q = Math.sqrt(Math.max(0, 1 - e * e)),
          bow = 1 - 0.13 * hump_(x, 0.2) + 0.05 * hump_(x - 0.36, 0.24),
          hi = line + Z_.lu * 1.5 * Math.pow(q, 1.7) * bow,
          lo = line - Z_.ll * 1.62 * Math.pow(q, 1.35),
          in_ = Math.min(smooth(-soft, soft * 1.6, hi - u), smooth(-soft, soft * 2.2, u - lo)) * smooth(1.04, 0.9, e);
        const mask =
          e < 1.04
            ? Math.min(smooth(-soft, soft * 1.6, hi - u), smooth(-soft, soft * 2.2, u - lo)) *
              (1 - smooth(0.9, 1.04, e))
            : in_ * 0;
        if (mask > 0) {
          const s = mask * (Z_.fem ? 0.52 : 0.34) * (1 - Z_.years * 0.35),
            up = u > line ? 0.8 : 1;
          r += (r * 0.55 + 74 * m.L[0] * (0.45 + lt * 0.55) * 0.9 - r) * s;
          r *= 1 - mask * (1 - up) * 0.9;
          g *= 1 - s * 0.42 - mask * (1 - up) * 0.9;
          bl *= 1 - s * 0.3 - mask * (1 - up) * 0.9;
          gloss = u < line ? mask * (Z_.fem ? 0.2 : 0.06) : 0;
          dark *= 1 - 0.14 * mask * nz(a * 34, 5);
        }
        // the line between them
        dark *= 1 - 0.62 * hump_((u - line) / (0.055 + px * 0.45), 1) * (1 - smooth(0.7, 1.08, e));
      }
      // nostrils
      if (x < 1.2 * Z_.nw && Math.abs(u - Z_.nb) < 0.5)
        dark *=
          1 -
          0.62 *
            hump_((x - 0.38 * Z_.nw) / (0.2 * Z_.nw), 1) *
            hump_((u - Z_.nb - 0.02 - 0.1 * (x - 0.36)) / (0.085 + px * 0.3), 1);
      // the fold round the wing of the nose
      if (x < 1.9 * Z_.nw && Math.abs(u - Z_.nb) < 1) {
        const wx = (x - 0.66 * Z_.nw) / (0.47 * Z_.nw),
          wy = (u - Z_.nb - 0.14) / 0.44,
          q = Math.hypot(wx, wy) - 1;
        dark *= 1 - 0.3 * hump_(q, 0.2) * smooth(-0.1, 0.7, wx) * smooth(1.1, 0.5, wy);
      }
      // brows
      if (u > 1 && x > 0.3 && x < 3.2) {
        const e = (x - 0.56) / 2.1,
          mid =
            1.74 +
            Z_.fem * 0.14 +
            (0.03 + 0.08 * Z_.fem) * (1 - smooth(0, 0.5, e)) +
            (0.13 + 0.06 * Z_.fem) * Math.sin(Math.min(1, Math.max(0, e)) * 2.6) +
            Z_.arch * 0.34 * Math.sin(Math.min(1.1, Math.max(0, e)) * 2.5) +
            e * (Z_.et * 0.7 + 0.03) -
            0.34 * Math.max(0, e - 0.72),
          wide = (0.26 - 0.05 * Z_.fem) * (0.5 + Z_.brow * 0.5) * (1 - 0.62 * smooth(0.35, 1.05, e)),
          // each hair leans out and up, flatter toward the temple
          lean = 0.75 - 0.6 * Math.min(1, Math.max(0, e)),
          hairs = nz((u - x * lean) * 30 + 9, (x + u * lean) * 4.5),
          t = 1 - Math.abs(u - mid) / wide + (hairs - 0.5) * (DETAIL ? 2.6 : 1.15),
          s = smooth(-0.1, 0.8 + soft, t) * smooth(-0.16, 0.24, e) * (1 - smooth(0.96, 1.14, e));
        if (s > 0) {
          const q = s * 0.86;
          r += (m.br - r) * q;
          g += (m.bg - g) * q;
          bl += (m.bb - bl) * q;
          oil *= 1 - s;
        }
      }
      // eyes
      const e = (x - Z_.e0) / Z_.ew;
      if (e > -1.45 && e < 1.5 && u > -0.4 && u < 1.9) {
        const yc = 0.72 + e * Z_.et,
          in_ = Math.max(0, 1 - e * e),
          hi = yc + 0.88 * Z_.eh * Math.pow(in_, 0.62) * (1 - 0.16 * e) * (1 - Z_.lid * 0.16),
          lo = yc - Z_.eh * 0.62 * Math.pow(in_, 0.8) * (1 + 0.16 * e),
          open = e > -1 && e < 1 ? Math.min(smooth(-soft, soft, hi - u), smooth(-soft, soft, u - lo)) : 0;
        // the fold above the lid, and the rim below
        const fold = hi + 0.17 - Z_.lid * 0.1 + 0.05 * (1 - in_);
        dark *=
          1 -
          (0.34 - Z_.lid * 0.12) *
            hump_((u - fold) / (0.055 + px * 0.4), 1) *
            smooth(-1.25, -0.7, e) *
            (1 - smooth(1, 1.35, e));
        if (u < lo) {
          const q = hump_((lo - u) / 0.13, 1) * (Math.abs(e) < 1 ? 1 : 0) * 0.35;
          r += (r * 1.12 - r) * q;
          g *= 1 - q * 0.12;
        }
        if (open > 0) {
          // a wet ball with an iris set in it
          const ex = e * Z_.ew - m.gaze * (a > 0 ? 1 : -1) * 0.12,
            ey = u - 0.74 - Z_.eh * 0.1,
            di = Math.hypot(ex, ey),
            ri = 0.49 + 0.03 * Z_.fem;
          const cap = 1 - 0.55 * smooth(0.34, 0, hi - u); // the lid's shade
          let er = 206 - 26 * Math.abs(e),
            eg = 196 - 40 * Math.abs(e),
            eb = 186 - 44 * Math.abs(e);
          // pink at the inner corner, and fine veins toward the ends
          const pink =
            0.3 * smooth(-0.72, -1, e) + 0.1 * smooth(0.45, 1, Math.abs(e)) * (0.5 + nz(ex * 22, ey * 9 + ex * 6));
          eg *= 1 - pink;
          eb *= 1 - pink;
          const ball = (0.84 + 0.16 * lt) * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - Math.pow(di / 1.15, 2))));
          er *= ball * 0.77;
          eg *= ball * 0.76;
          eb *= ball * 0.74;
          const iw = 1 - smooth(ri - soft * 0.7, ri + soft * 0.7, di);
          if (iw > 0) {
            const an = Math.atan2(ey, ex),
              ray = 0.6 + 0.5 * nz(an * 9 + 30, di * 9) + 0.34 * nz(an * 30 + 60, di * 5),
              t = di / ri,
              lim = 1 - 0.62 * smooth(0.72, 1, t),
              lit_ = 1.05 + 0.65 * hump_(t - 0.62, 0.3) * (1 - 0.9 * smooth(-0.3, 0.3, ey)),
              pu = smooth(0.38, 0.54, t),
              q = ray * lim * lit_ * pu * 0.84;
            er += (m.ir * q + 5 - er) * iw;
            eg += (m.ig * q + 5 - eg) * iw;
            eb += (m.ib * q + 6 - eb) * iw;
          }
          er *= cap * m.L[0];
          eg *= cap * m.L[1];
          eb *= cap * m.L[2];
          const gl =
            (1 - smooth(0.035, 0.035 + soft * 1.2 + 0.02, Math.hypot(ex + 0.13 * (a > 0 ? 1 : -1), ey - 0.15))) * 0.9;
          const wet = (1 - Math.min(1, sh) * 0.45) * (1 - 0.3 * smooth(0.3, 1, Math.abs(e))),
            kd = 0.5 + 0.48 * Math.max(0, d);
          er = er * kd * wet + gl * 205 * m.L[0];
          eg = eg * kd * wet + gl * 205 * m.L[1];
          eb = eb * kd * wet + gl * 200 * m.L[2];
          if (open >= 0.995) {
            const q = lash(hi - u, e, Z_, px);
            PXO[0] = er * q;
            PXO[1] = eg * q;
            PXO[2] = eb * q;
            return;
          }
          m.mix = open;
          m.er = er;
          m.eg = eg;
          m.eb = eb;
        }
        // lashes, thicker outward
        if (e > -1.02 && e < 1.28) {
          const q = lash(u - hi, e, Z_, px);
          dark *= q;
          if (u < lo) dark *= 1 - (0.22 + 0.16 * Z_.fem) * hump_((lo - u) / (0.035 + px * 0.3), 1) * (e < 1 ? 1 : 0);
        }
      }
    }
  } else if (m.ear) {
    // an ear: red at the rim, dark inside
    dark = c;
    r *= 1.05;
  } else {
    if (DETAIL && px < 0.1) {
      const th = Math.atan2(c, a) * 3,
        q = 1 - smooth(0.03, 0.1, px),
        h = grain(th * 22, b * 150) * q;
      dark *= 1 + h * 0.07;
      d += (GRN[1] + GRN[2]) * 0.07 * q;
      const n1 = nz(th * 3, b * 18) - 0.5;
      r *= 1 + n1 * 0.16;
      g *= 1 + n1 * 0.06;
    }
    const n = nz(a * 20, b * 16) - 0.5;
    r *= 1 + n * 0.14;
    g *= 1 + n * 0.12;
    bl *= 1 + n * 0.1;
  }
  if (m.ax) {
    // lean the surface by its grain, then light it again
    const q = lx_ * m.ax[2] + ly_ * m.az[2];
    nx -= lx_ * m.ax[0] + ly_ * m.az[0];
    ny -= lx_ * m.ax[1] + ly_ * m.az[1];
    nw -= q;
    const l = 1 / Math.sqrt(nx * nx + ny * ny + nw * nw);
    nx *= l;
    ny *= l;
    nw = Math.max(0.02, nw * l);
  }
  // Light gets into skin a little way: red goes furthest, so the edge of a shadow is warm and never hard. Less of the
  // sky reaches a hollow, and what does has bounced off skin on the way
  const d0 = d,
    under = Z_ && c > 1 ? hump_(a, 1.5) * hump_(b - Z_.nb + 0.62, 0.62) : 0, // what the lip throws back up under the nose
    sunk = HOLE > 0 ? (1 - Math.exp(-HOLE * 3.1)) * (1 - 0.6 * under) : 0,
    rise = HOLE < 0 ? Math.min(1, -HOLE * 1.6) : 0;
  d = nx * LTX + ny * LTY + nw * LTZ;
  sh *= 1 - 0.6 * under;
  d += Math.max(0, 0.34 - d) * under * 0.75;
  const soft_ = (d0 + Math.max(0, 0.3 - d0) * under) * 0.55 + d * 0.45,
    lit = 1 - Math.min(1, sh),
    lr = 1 - Math.min(1, sh) * (Z_ ? 0.84 : 0.84),
    w0 = Math.max(0, (soft_ + 0.24) / 1.24) * lr,
    w1 = Math.max(0, (d + 0.17) / 1.17) * (lit * 0.8 + lr * 0.2),
    hemi = 0.5 - ny * 0.5,
    e1 = 1 - nw,
    back = Math.max(0, nx * 0.86 + ny * 0.1 + nw * 0.1), // a little cold light from the far side
    amb = (0.2 + 0.13 * hemi) * (1 - sunk * 0.72),
    ao = 1 - sunk * 0.42,
    hs = nx * HFX + ny * HFY + nw * HFZ,
    hp = hs > 0 ? hs : 0,
    sp =
      (Math.pow(hp, 9) * oil * 0.42 + Math.pow(hp, 38) * (oil * 0.75 + gloss) + e1 * e1 * e1 * 0.12 * w1) *
      (lit * 0.9 + 0.1) *
      ao *
      (1 + rise * 0.5) *
      (62 + 40 * lt);
  const kr = (amb * 1.12 + 0.98 * w0) * (1 - sunk * 0.36) + back * 0.1,
    kg = (amb + 0.95 * w1) * ao + back * 0.115,
    kb = (amb * 1.06 + 0.93 * w1) * ao + back * 0.15;
  r = r * kr * dark + sp * m.L[0];
  g = g * kg * dark + sp * 0.94 * m.L[1];
  bl = bl * kb * dark + sp * 0.88 * m.L[2];
  if (m.mix) {
    const t = m.mix;
    r += (m.er - r) * t;
    g += (m.eg - g) * t;
    bl += (m.eb - bl) * t;
    m.mix = 0;
  }
  PXO[0] = r;
  PXO[1] = g;
  PXO[2] = bl;
}
const lash = (d, e, Z_, px) => {
  const w = (0.045 + 0.035 * Z_.fem) * (0.75 + 0.5 * smooth(-0.6, 1, e)) + px * 0.35;
  return 1 - (0.8 + 0.12 * Z_.fem) * hump_(d / w, 1) * (e > 1 ? 1 - smooth(1, 1.14, e) : 1);
};

/* ---------- the whole head, kept once made ---------- */
const HEADS = new Map();
const keepHead = (k, fn) => {
  let M_ = HEADS.get(k);
  if (!M_) {
    if (HEADS.size > 150) for (const q of [...HEADS.keys()].slice(0, 60)) HEADS.delete(q);
    HEADS.set(k, (M_ = fn()));
  }
  return M_;
};
// P: points on the head, from person(); o.bare: no hat; o.hood: hair hidden; o.beard: a beard is worn, in o.bc
function headParts(P, K_, L, o) {
  const Z_ = keepHead('z' + JSON.stringify([K_.fem | 0, K_.fc_, K_.ns, K_.ey, K_.mo]), () => faceNum(K_)),
    id = JSON.stringify([K_.fem | 0, K_.fc_, K_.ns, K_.ey, K_.mo, DETAIL]),
    jw = Z_.jaw.toFixed(2) + Z_.fem + DETAIL,
    hair = (HAIRC[K_.col] || HAIRC[1])[1],
    st = K_.hair || 0,
    hc = rgbOf(hair),
    bc = rgbOf(blend(hair, '#1a110c', hc[0] > 110 ? 0.42 : 0.3)),
    ic = rgbOf(EYES_[irisOf(K_)] || EYES_[0]),
    F = frameOf(P);
  const put = (M_, m) => place(M_, F.o, F.x, F.y, F.z, m),
    face = skinMat(K_, L, {
      t: MAT.face,
      ax: v3.norm(F.y),
      az: v3.norm(F.z),
      face: Z_,
      gaze: 0,
      hr: hc[0] * L[0],
      hg: hc[1] * L[1],
      hb: hc[2] * L[2],
      br: bc[0] * 0.78 * L[0],
      bg: bc[1] * 0.78 * L[1],
      bb: bc[2] * 0.78 * L[2],
      ir: ic[0] * 0.86 + 3,
      ig: ic[1] * 0.86 + 3,
      ib: ic[2] * 0.86 + 3,
      beard: K_.fem ? 0 : o.beard ? 0.75 : [0.07, 0.4, 0.5][K_.beard ?? 1],
      scalp: SCALP[st] ?? 0.7
    }),
    out = [
      put(
        keepHead('f' + id, () => faceMesh(Z_, DETAIL)),
        face
      )
    ],
    hm = (more, c = hair) => stuff(MAT.hair, c, L, 0.84, { shine: 0.55, root: 0.4, top: o.bare ? 1e9 : 1.9, ...more });
  let back = null;
  if (!o.hood) {
    for (const q of [-1, 1])
      out.push(
        put(
          keepHead('e' + q + DETAIL, () => earMesh(q, DETAIL)),
          skinMat(K_, L, { ear: 1 })
        )
      );
    if (st !== 2 && st !== 1) {
      const H_ = keepHead('h' + st + jw, () => hairMesh(st, Z_, DETAIL));
      for (const s of H_.shells) out.push(put(s, hm({ cut: s.shell, root: 1 })));
      if (H_.on) out.push(put(H_.on, hm()));
      if (H_.back) back = put(H_.back, hm());
    }
  }
  if (o.beard)
    out.push(
      put(
        keepHead('b' + id, () => beardMesh(Z_, DETAIL)),
        hm({ cut: 0.9, root: 1, top: 1e9, shine: 0.2, soft: 1 }, o.bc)
      )
    );
  return { parts: out, back };
}
