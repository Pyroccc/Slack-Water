// Slack Water: arms, hands, legs, boots and the body they hang from. Lengths are in street units, thickness in dots.
const unview = p => {
  // back from a point with depth to one that sorts with the rest of a figure
  const S = (p[2] / SIG + (0.5 * p[1]) / ZS) / (0.6124 + (0.25 * K) / ZS);
  return [p[0], p[1], S + unDep * ((S * K) / 2 - p[1])];
};
// where a part sits and which way it points, kept square even when the figure has fallen and is drawn flat
function frameOf(Qf, up = 0) {
  // measured a little way up, since nothing is ever drawn below the ground
  const a = deep(Qf(0, 0, up)),
    y = v3.sub(deep(Qf(0, 1, up)), a),
    ln = v3.len(y) || 1,
    z0 = v3.sub(deep(Qf(0, 0, up + 1)), a),
    z = v3.norm(v3.add(z0, y, -v3.dot(z0, y) / (ln * ln))).map(v => v * ln * 0.97);
  let x = v3.cross(v3.norm(y), v3.norm(z)).map(v => v * ln);
  if (v3.dot(x, v3.sub(deep(Qf(1, 0, up)), a)) < 0) x = x.map(v => -v);
  return { o: v3.add(a, z, -up), x, y, z };
}
const cloth = (col, L, fold = 0.5, fu = 5, fv = 9, k = 1) => stuff(MAT.cloth, col, L, k, { fold, fu, fv });
const part = (key, ...M_) => PT.push([key, M_]);
// how far a part worn over another is lifted toward you, in dots. Enough to lie on top of what it touches, never
// enough to show through a body from the far side
// Some things are built of parts inside parts, so there the order they were given counts for more: 1 what is in the
// hands, 2 masks, hats and powered suits
let NEST = 0;
const nudge = o =>
  NEST > 1
    ? Math.max(-2, o * 0.75)
    : NEST
      ? Math.max(-1.5, Math.min(4, (o - 1.5) * 1.3))
      : Math.max(-1.2, Math.min(1.4, o * 0.4));
const partOver = (key, o, ...M_) => PT.push([key, M_, nudge(o)]);

function elbowAt(s, h, pole) {
  // the upper arm and the forearm are as long as each other
  const d = v3.sub(h, s),
    l = v3.len(d) || 1,
    a = v3.norm(d),
    p = v3.norm(v3.add(pole, a, -v3.dot(pole, a))),
    b = Math.min(6.4, Math.sqrt(Math.max(0.5, 118 - (l * l) / 4)));
  return v3.add(v3.mix(s, h, 0.5), p, b);
}
function handMesh(w, h, side, grip, k, m, near) {
  // side: out from the back of the hand
  const a = v3.norm(v3.sub(h, w)),
    z = v3.norm(v3.add(side, a, -v3.dot(side, a))),
    y = v3.norm(v3.cross(z, a)),
    th = v3.dot(y, near) < 0 ? -1 : 1, // the thumb goes to the front
    at = (f, r, u) => v3.add(v3.add(v3.add(h, a, f * k), y, r * th * k), z, u * k),
    O = [
      limbMesh([w, at(-1.1, 0, 0), at(0.4, 0.05, 0.05), at(1.25, 0, 0)], [1.05 * k, 1.35 * k, 1.62 * k, 1.5 * k], m, {
        side: z,
        dome: 0.4,
        prof: q => 1 / Math.hypot(Math.cos(q) / 0.56, Math.sin(q))
      })
    ],
    c = grip ? 1.25 : 0.3,
    n = [5, 8, 12][DETAIL],
    finger = (r, l, t, c0) => {
      const P_ = [];
      let f = 1.1,
        u = 0.1,
        g = c0;
      for (let i = 0; i < 4; i++) {
        P_.push(at(f, r * (1 + i * 0.03), u));
        f += Math.cos(g) * l;
        u -= Math.sin(g) * l;
        g += c * (i ? 0.75 : 1);
      }
      return limbMesh(
        P_,
        [t, t * 1.02, t * 0.94, t * 0.72].map(v => v * k),
        m,
        { n, kv: [1, 2, 3][DETAIL] }
      );
    };
  for (const [r, l, t] of [
    [1.12, 0.86, 0.46],
    [0.4, 0.98, 0.48],
    [-0.34, 0.92, 0.46],
    [-1.02, 0.72, 0.4]
  ])
    O.push(finger(r, l, t, c * 0.4));
  O.push(
    limbMesh(
      grip
        ? [at(-0.6, 1.1, 0), at(0.5, 1.9, -0.6), at(1.4, 1.3, -1.4)]
        : [at(-0.7, 1.1, 0), at(0.35, 1.95, -0.35), at(1.5, 2.1, -0.75)],
      [0.62 * k, 0.56 * k, 0.4 * k],
      m,
      { n }
    )
  );
  return O;
}
// one arm, from the shoulder to the fingers. o: bare, sleeve (a short one), col, glove, grip, w, k, out, fwd
function armParts(s, e, h, L, o) {
  const c = v3.mix,
    { w, k } = o,
    by = T => T.map(v => v * w),
    wr = c(e, h, 0.86),
    low = [c(s, e, 0.55), c(s, e, 0.85), e, c(e, h, 0.22), c(e, h, 0.5), c(e, h, 0.74), wr],
    top = [o.inn, v3.add(s, o.out, 0.3)], // from inside the collarbone, so a shoulder slopes
    O = [];
  if (o.bare)
    O.push(
      limbMesh(low, by([0.5, 0.43, 0.42, 0.475, 0.44, 0.33, 0.275]), o.skin, {
        side: o.out,
        prof: (q, t) => 1 - 0.1 * Math.cos(2 * q) * smooth(0.6, 1, t)
      }),
      limbMesh([...top, c(s, e, 0.3), c(s, e, 0.52), c(s, e, 0.6)], by([0.5, 0.6, 0.6, 0.6, 0.62]), o.sleeve, {
        side: o.out,
        dome: 0.3
      })
    );
  else
    O.push(
      limbMesh(
        [...top, c(s, e, 0.26), ...low],
        by([0.5, 0.62, 0.63, 0.6, 0.54, 0.54, 0.55, 0.5, 0.45, 0.43]),
        o.sleeve,
        {
          side: o.out,
          dome: 0.5,
          // cloth bunches at the elbow and the cuff
          prof: (q, t) =>
            1 + 0.035 * Math.sin(t * 46 + Math.cos(q) * 1.6) * (hump_(t - 0.52, 0.16) + 0.8 * smooth(0.78, 0.95, t))
        }
      ),
      limbMesh([c(e, h, 0.77), c(e, h, 0.87)], [w * 0.47, w * 0.47], o.cuff, { dome: 0.25 })
    );
  O.push(...handMesh(wr, h, o.out, o.grip, k, o.hand, o.fwd));
  return O;
}
const BOOTS = new Map();
function bootNet() {
  let M_ = BOOTS.get(DETAIL);
  if (M_) return M_;
  const n = [8, 14, 18][DETAIL],
    R = [
      // front or top of each ring, back or bottom of it, half width
      [2.0, 9.7, -2.0, 9.9, 1.95],
      [1.95, 7.4, -2.0, 7.4, 1.9],
      [1.85, 5.4, -1.9, 4.4, 1.74],
      [2.1, 4.3, -2.2, 1.6, 1.7],
      [2.7, 3.7, -1.9, 0.05, 1.72],
      [3.5, 3.1, 1.3, 0.25, 1.62],
      [4.9, 2.45, 4.2, 0, 1.86],
      [6.2, 1.9, 6, 0.05, 1.62],
      [7, 1.2, 7, 0.3, 0.95]
    ].map(([f, u, g, v, w]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 6.2832,
          c = Math.cos(a),
          s = Math.sin(a),
          k = Math.sign(c) * Math.pow(Math.abs(c), 0.72);
        return [(f + g) / 2 + ((f - g) / 2) * k, s * w * (c < 0 ? 1.06 : 1), (u + v) / 2 + ((u - v) / 2) * k];
      })
    );
  M_ = loft(R, null, {
    ku: 1,
    kv: [2, 4, 5][DETAIL],
    cap: 0.3,
    shape: (P, A) => {
      for (let i = 0; i < P.length; i += 3) {
        A[i] = P[i] * 0.2;
        A[i + 1] = P[i + 1] * 0.2;
        A[i + 2] = P[i + 2] < 8 ? P[i + 2] * 0.24 : 0.5;
      }
    }
  });
  BOOTS.set(DETAIL, M_);
  return M_;
}
const putBoot = (Qf, L, col = '#4a3a30') => {
  const F = frameOf(Qf, 6);
  return place(
    bootNet(),
    F.o,
    F.x.map(v => v * 0.94),
    F.y,
    F.z,
    stuff(MAT.boot, col, L)
  );
};
function legMesh(hip, kn, an, m, big) {
  const c = v3.mix;
  return limbMesh(
    [hip, c(hip, kn, 0.3), c(hip, kn, 0.68), kn, c(kn, an, 0.28), c(kn, an, 0.62), an],
    [3.7 * big, 3.7 * big, 3.2 * big, 2.75, 2.85, 2.5, 2.35],
    m,
    {
      dome: 0.4,
      prof: (q, t) => 1 + 0.025 * Math.sin(t * 52 + Math.cos(q) * 2) * (hump_(t - 0.53, 0.1) + 1.2 * smooth(0.82, 1, t))
    }
  );
}
// the trunk: rings from hip to collar. fem and male differ in more than width
const TRUNK = [
  [
    // up from the hip, front, back, half width, how much of the lean it takes
    [-3.4, 4.5, 4.7, 6, 0],
    [0, 4.45, 4.5, 5.85, 0.05],
    [3.8, 4.4, 4, 5.75, 0.24],
    [7.6, 4.8, 4.5, 6.7, 0.5],
    [11.4, 5.2, 5, 7.65, 0.78],
    [14, 4.7, 4.9, 7.7, 0.92],
    [16.2, 3.6, 4.2, 6.1, 0.98],
    [17.9, 2.95, 3.5, 4.2, 1],
    [18.9, 2.75, 3.1, 3.3, 1]
  ],
  [
    [-3.4, 4.4, 5.1, 6.5, 0],
    [-0.4, 4.2, 4.8, 6.1, 0.05],
    [4.4, 3.7, 3.5, 4.9, 0.26],
    [7.8, 4.2, 4, 5.8, 0.5],
    [11.4, 4.7, 4.6, 7.4, 0.78],
    [14, 4.1, 4.5, 7.7, 0.92],
    [16.2, 3.2, 3.9, 6.2, 0.98],
    [17.9, 2.6, 3.2, 4.1, 1],
    [18.9, 2.4, 2.8, 3.1, 1]
  ]
];
const trunkRings = (Q, H, hunch, fem, T = TRUNK[fem ? 1 : 0], grow = 0, dip = 0) =>
  T.map(([u, ff, fb, r, k]) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = ((i + 8) / 16) * 6.2832,
        c = Math.cos(a),
        s = Math.sin(a),
        x = Math.sign(s) * Math.pow(Math.abs(s), 0.86) * (r + grow);
      let f = Math.sign(c) * Math.pow(Math.abs(c), 0.84) * ((c > 0 ? ff : fb) + grow);
      if (c > 0)
        f += fem
          ? 1.25 * hump_(Math.abs(x) - 2.9, 1.9) * hump_(u - 11.2, 2.9)
          : 0.35 * hump_(Math.abs(x) - 3, 2) * hump_(u - 12, 2.4);
      return deep(Q(hunch * k + f, x, H + u - (c > 0 && u > 17 ? dip * c : 0)));
    })
  );
