// Slack Water: what is strapped over your clothes. Every strap follows the body it goes round, so it lies flat from the front, the side and behind.

// the surface of a dressed torso. a: 0 is the front, a quarter turn is your right side; u: how far above the hips.
// Gives forward, right and up, pushed out by `out`
function torsoAt(o, a, u, out = 0) {
  const T = TRUNK[o.fem ? 1 : 0];
  let i = 0;
  while (i < T.length - 2 && T[i + 1][0] < u) i++;
  const t = Math.max(0, Math.min(1, (u - T[i][0]) / (T[i + 1][0] - T[i][0]))),
    at = q => T[i][q] + (T[i + 1][q] - T[i][q]) * t,
    c = Math.cos(a),
    s = Math.sin(a);
  let ff = at(1),
    fb = at(2),
    r = at(3);
  if (o.vest) {
    // the plates stand off the chest, and close in toward the shoulder
    const k = smooth(1.5, 3.5, u) * (1 - smooth(13.5, 17, u)),
      f = u < 9 ? 6.6 : 6.6 - (u - 9) * 0.246;
    ff = Math.max(ff, (f + 0.1) * k);
    fb = Math.max(fb, (f + 0.1) * k);
    r = Math.max(r, (u < 9 ? 7.1 : 7.1 - (u - 9) * 0.277) * k);
  }
  if (o.apron && c > 0) ff = Math.max(ff, 6.7 * (1 - smooth(13, 16, u)));
  const x = Math.sign(s) * Math.pow(Math.abs(s), 0.86) * r,
    bust = o.fem && !o.vest && c > 0 ? 1.25 * hump_(Math.abs(x) - 2.9, 1.9) * hump_(u - 11.2, 2.9) : 0,
    f = Math.sign(c) * Math.pow(Math.abs(c), 0.84) * (c > 0 ? ff : fb) + bust,
    // out from the body, and up where it goes over a shoulder
    n = v3.norm([f / (ff * ff), x / (r * r), 0.14 * smooth(14.5, 17.5, u)]);
  return { p: [o.hu * at(4) + f + n[0] * out, x + n[1] * out, o.H + u + n[2] * out], n };
}
// a flat strap along points on the body. hw: half its width, th: how thick
function strapMesh(Q, S, hw, th, m, wave = 0) {
  const n = S.length,
    R = S.map((s, i) => {
      const a = S[Math.max(0, i - 1)].p,
        b = S[Math.min(n - 1, i + 1)].p,
        w = v3.norm(v3.cross(v3.sub(b, a), s.n)),
        h = th + (wave && i % 2 ? wave : 0);
      return [
        [hw, 0],
        [hw * 0.9, h],
        [0, h * 1.08],
        [-hw * 0.9, h],
        [-hw, 0],
        [0, -0.3]
      ].map(([x, y]) => deep(Q(...v3.add(v3.add(s.p, w, x), s.n, y))));
    });
  return loft(R, m, { ku: 1, kv: [1, 2, 3][DETAIL], cap: 0.02 });
}
// a loose end of a scarf: flat cloth that widens to a striped hem and a fringe of threads.
// it is never round, because a round one in a warm color reads as a bare arm
function scarfTail(Q, T, c, L, o, turn) {
  const n = T.length,
    S = T.map((p, i) => {
      const t = v3.norm(v3.sub(T[Math.min(n - 1, i + 1)], T[Math.max(0, i - 1)])),
        a = turn * (1 + i * 0.1),
        side = [0, Math.cos(a), Math.sin(a)],
        w = v3.norm(v3.add(side, t, -v3.dot(side, t)));
      return { p, w, n: v3.cross(w, t) };
    }),
    at = (s, x, y) => deep(Q(...v3.add(v3.add(s.p, s.w, x), s.n, y))),
    wide = i => 1.9 + (1.5 * i) / (n - 1),
    flat = (R, th, m) =>
      loft(
        R.map(([s, hw]) =>
          [
            [1, 0],
            [0.6, 1],
            [0, 0.55],
            [-0.6, 1],
            [-1, 0],
            [-0.6, -1],
            [0, -0.55],
            [0.6, -1]
          ].map(([x, y]) => at(s, x * hw, y * th))
        ),
        m,
        { ku: 1, kv: [1, 2, 3][DETAIL], cap: 0.02 }
      ),
    mix = (i, k) => ({ p: v3.add(S[i].p, v3.sub(S[i + 1].p, S[i].p), k), w: S[i].w, n: S[i].n }),
    weave = cloth(c, L, 0.12, 2, 5),
    dark = cloth(c, L, 0.1, 2, 5, 0.42),
    M_ = [
      flat(
        S.map((s, i) => [s, wide(i)]),
        0.42,
        weave
      )
    ];
  for (const k of [0.1, 0.6])
    M_.push(
      flat(
        [k, k + 0.14, k + 0.28].map(j => [mix(n - 2, j), wide(n - 2 + j) + 0.06]),
        0.6,
        dark
      )
    );
  const e = S[n - 1],
    out = v3.norm(v3.sub(e.p, S[n - 2].p)),
    N = [5, 7, 9][DETAIL];
  for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N) * 2 - 1,
      a = v3.add(e.p, e.w, x * wide(n - 1) * 0.92),
      b = v3.add(v3.add(a, out, 1.5), e.w, x * 0.25);
    b[2] -= 0.5;
    M_.push(
      limbMesh(
        [a, b].map(p => deep(Q(...p))),
        [0.24, 0.14],
        i % 2 ? dark : weave,
        { n: 4, kv: 1, dome: 0.1 }
      )
    );
  }
  partOver(c, o, ...M_);
}
const LEATHER = '#4a3020',
  BRASS = '#c9983f',
  COPPER = '#a8603a';
// over the left shoulder, down across the chest to the right hip and up the back again
const slingAt = (o, t, out) => {
  const a = t * 6.2832;
  return torsoAt(o, a, 10.4 - Math.sin(a) * 7.1, out);
};
function bandolier(o, Q, L) {
  const N = [22, 36, 48][DETAIL],
    S = Array.from({ length: N + 1 }, (_, i) => slingAt(o, i / N, 0.25)),
    M_ = [strapMesh(Q, S, 1.7, 0.4, stuff(MAT.plain, LEATHER, L, 1, { gl: 0.16 }))];
  // rounds stand side by side across the strap, held by a strip of leather sewn down between them
  const n = 9,
    t0 = -0.152,
    t1 = 0.108,
    brass = stuff(MAT.plain, BRASS, L, 1.05, { gl: 0.75 }),
    tip = stuff(MAT.plain, COPPER, L, 1, { gl: 0.5 }),
    fine = { n: [5, 9, 12][DETAIL], kv: 1, dome: 0.25 },
    loops = [];
  for (let i = 0; i < n; i++) {
    const t = t0 + ((t1 - t0) * i) / (n - 1),
      e = 0.004,
      c = slingAt(o, t, 1.05),
      w = v3.norm(v3.cross(v3.sub(slingAt(o, t + e, 1.05).p, slingAt(o, t - e, 1.05).p), c.n)),
      up = w[2] < 0 ? -1 : 1,
      at = d => deep(Q(...v3.add(c.p, w, d * up)));
    M_.push(
      limbMesh([at(-2.1), at(-1.85), at(-1.75), at(1.15)], [0.84, 0.84, 0.7, 0.7], brass, fine),
      limbMesh([at(1.1), at(1.9), at(2.8)], [0.56, 0.5, 0.12], tip, fine)
    );
    loops.push(slingAt(o, t - (t1 - t0) / (n - 1) / 2, 0.75), slingAt(o, t, 1.05));
  }
  loops.push(slingAt(o, t1 + (t1 - t0) / (n - 1) / 2, 0.75));
  M_.push(strapMesh(Q, loops, 0.55, 0.78, stuff(MAT.plain, '#5d3e28', L, 1, { gl: 0.12 })));
  // the buckle, on your back where the strap is let out
  const b = slingAt(o, 0.44, 0.75),
    b1 = slingAt(o, 0.465, 0.75),
    w = v3.norm(v3.cross(v3.sub(b1.p, b.p), b.n)),
    sq = [
      [b, 1.75],
      [b, -1.75],
      [b1, -1.75],
      [b1, 1.75]
    ].map(([s, d]) => deep(Q(...v3.add(s.p, w, d)))),
    steel = stuff(MAT.plain, '#8d8674', L, 1, { gl: 0.5 });
  for (let i = 0; i < 4; i++) M_.push(limbMesh([sq[i], sq[(i + 1) % 4]], [0.32, 0.32], steel, { n: 6, kv: 1 }));
  partOver(S.reduce((a, s) => a + Q(...s.p)[2], 0) / S.length + 2, 2.4, ...M_);
}
// the plain strap other people wear a pouch on
function shoulderStrap(o, Q, L) {
  const N = [16, 28, 40][DETAIL],
    S = Array.from({ length: N + 1 }, (_, i) => slingAt(o, i / N, 0.15));
  partOver(Q(0, 0, o.H + 10)[2] + 1, 2, strapMesh(Q, S, 0.85, 0.35, stuff(MAT.plain, '#2d231d', L, 1, { gl: 0.14 })));
}
// and what holds the plates up
function plateStraps(o, Q, L, col) {
  for (const q of [-1, 1]) {
    const S = [
      [0.72, 13],
      [0.82, 15.2],
      [1.2, 16.9],
      [1.9, 16.9],
      [2.35, 15],
      [2.45, 13]
    ].map(([a, u]) => torsoAt(o, a * q, u, 0.1));
    partOver(
      Q(o.hu, q * 4, o.H + 13)[2] + 1.6,
      0.2,
      strapMesh(Q, S, 1.35, 0.7, stuff(MAT.plain, col, L, 0.85, { gl: 0.15 }))
    );
  }
}
// what holds a pack on: from under each arm, up the chest and over the shoulder
function packStraps(o, Q, L, col, hw = 1.05) {
  for (const q of [-1, 1]) {
    const S = [
      [1.35, 5],
      [1.0, 7],
      [0.78, 10],
      [0.74, 13],
      [0.85, 15.6],
      [1.25, 17],
      [1.9, 16.9],
      [2.3, 15]
    ].map(([a, u]) => torsoAt(o, a * q, u, 0.3));
    partOver(
      Q(o.hu, q * 4, o.H + 13)[2] + 2,
      0.4,
      strapMesh(Q, S, hw, 0.5, stuff(MAT.cloth, col, L, 1, { fold: 0.1, fu: 2, fv: 6 }))
    );
  }
}

// a shoulder guard: three curved plates that lap over each other like slates, with a rolled edge and rivets
const LAMES = [
  // where each begins and ends round the shoulder, how far out, half its length from front to back
  [-0.5, 0.72, 4.6, 4.1],
  [0.6, 1.24, 4.95, 3.9],
  [1.12, 1.78, 5.3, 3.5]
];
function pauldron(Q, q, hu, H, c, L, k, trim) {
  const at = (a, R, f, lift = 0) => {
      // round the shoulder, and a little round it from front to back as well
      const r = R * k * (1 - 0.3 * Math.pow(Math.abs(f), 2.4)) + lift;
      return [r * Math.sin(a), r * Math.cos(a)];
    },
    pt = (a, R, w, f, lift) => {
      const [x, z] = at(a, R, f, lift);
      return deep(Q(hu * 0.9 + f * w * k, q * (7.3 + x), H + 13.4 + z));
    },
    M_ = [],
    m = stuff(MAT.plain, c, L, 1, { gl: 0.3 }),
    edge = stuff(MAT.plain, c, L, 1.25, { gl: 0.3 }),
    last = trim ? stuff(MAT.plain, trim, L, 1.05, { gl: 0.3 }) : edge,
    rivet = stuff(MAT.plain, '#8f887a', L, 1, { gl: 0.5 }),
    E = DETAIL ? [-1, -0.9, -0.5, 0, 0.5, 0.9, 1] : [-1, -0.5, 0.5, 1],
    F = DETAIL ? E : [-1, -0.6, 0, 0.6, 1];
  LAMES.forEach(([a0, a1, R, w], j) => {
    const n = DETAIL ? 3 : 2,
      rings = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n,
        a = a0 + (a1 - a0) * s,
        r = R + s * 0.35;
      rings.push([...F.map(f => pt(a, r, w, f, 0)), ...F.map(f => pt(a, r, w, -f, -0.45))]);
    }
    M_.push(loft(rings, m, { ku: 1, kv: [1, 2, 3][DETAIL], cap: 0.02 }));
    M_.push(
      limbMesh(
        E.map(f => pt(a1, R + 0.35, w, f, 0)),
        E.map(() => (trim && j === 2 ? 0.55 : 0.3)),
        j === 2 ? last : edge,
        { n: [5, 7, 10][DETAIL], kv: [1, 2, 2][DETAIL] }
      )
    );
    if (LV && (DETAIL || j < 2))
      for (const f of [-0.72, 0.72]) M_.push(ballMesh(pt(a0 + (a1 - a0) * 0.62, R + 0.25, w, f, 0.12), 0.38, rivet));
  });
  partOver(Q(hu, q * 11, H + 15)[2] + 3.2, 0.4, ...M_);
}
