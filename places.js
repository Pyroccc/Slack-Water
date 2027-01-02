// Slack Water: places. Landmarks and their props, the RPI stairs, three-floor bases with leaders, buildings for sale, and the two outcast camps.

/* ---------- the Approach: Broadway climbs to Eighth Street on granite ---------- */
const APPH = 50,
  LIFT = (x, y) => {
    // how far off the street you are: two flights up, a landing at the top, two flights down
    const u = x - APPR.x - 16,
      v = y - APPR.y,
      L = APPR.w - 2;
    if (u < 0 || u > L || v < 0 || v > APPR.h) return 0;
    const q = Math.min(u, L - u) / (L * 0.39);
    if (q >= 1) return APPH;
    const s = q * 2,
      n = Math.floor(s);
    return Math.min(APPH, (APPH / 2) * (n + Math.min(1, (s - n) / 0.74)));
  };
function drawApproach(Q, vis) {
  if (!vis(APPR.x + 160, APPR.y + 85, 260)) return;
  const { x, y, w, h } = APPR,
    N = 10,
    S0 = 16,
    S1 = w + 14,
    dx = (S1 - S0) / N;
  for (let i = 0; i < N; i++) {
    const a = x + S0 + i * dx,
      b = a + dx;
    Q.push([
      a + y - 18,
      7,
      () =>
        still('ap' + i, a + dx / 2, y + h / 2, h * 0.62, h * 0.34 + APPH + 14, h * 0.34 + 10, () => {
          const L = lit(a, y + h / 2).map(v => v * 1.12 + 0.04),
            T = 8;
          for (let j = 0; j < T; j++) {
            const p = a + (dx * j) / T,
              q = p + dx / T + 0.4,
              z = LIFT(p + 0.1, y + 5),
              z2 = LIFT(q - 0.1, y + 5);
            flatQuad(
              [iso(p, y), iso(q, y), iso(q, y + h), iso(p, y + h)],
              Math.abs(z2 - z) < 0.05 ? '#a8a193' : j % 2 ? '#8f897d' : '#b5aea0',
              L,
              1
            );
            if (Math.abs(z2 - z) > 0.05) {
              X.strokeStyle = tint('#5b564e', L);
              X.lineWidth = 0.9;
              X.beginPath();
              X.moveTo(...iso(p, y));
              X.lineTo(...iso(p, y + h));
              X.stroke();
            }
          }
          const g = (px, py) => {
              const l = LIFT(px, py),
                p = iso(px, py);
              return [p[0], p[1] + l * ZS];
            },
            e = y + h - 0.5;
          flatQuad([iso(a, e), iso(b, e), g(b, e), g(a, e)], '#7d776c', L, 0.72);
          X.strokeStyle = tint('#4b463f', L, 0.8);
          X.lineWidth = 0.8;
          for (const f of [0.34, 0.67]) {
            const A = iso(a, e),
              B = iso(b, e),
              C = g(a, e),
              D = g(b, e);
            X.beginPath();
            X.moveTo(A[0], A[1] + (C[1] - A[1]) * f);
            X.lineTo(B[0], B[1] + (D[1] - B[1]) * f);
            X.stroke();
          }
        })
    ]);
    for (const [yy, k] of [
      [y - 7, -14],
      [y + h + 1, 10]
    ])
      Q.push([
        a + yy + k,
        7,
        () =>
          still('ra' + i + (k > 0 ? 'f' : 'b'), a + dx / 2, yy + 4, dx * 0.7 + 14, 130, 34, () => {
            LIFTON = false;
            const L = lit(a, yy + 8).map(v => v * 1.12 + 0.04),
              za = LIFT(a + 0.5, y + 5),
              zb = LIFT(b - 0.5, y + 5),
              P = (px, z, d) => iso(px, yy + d, z);
            flatQuad([P(a, za + 20, 0), P(b, zb + 20, 0), P(b, zb + 20, 8), P(a, za + 20, 8)], '#c0b9aa', L, 1.1);
            flatQuad([P(a, 0, 8), P(b, 0, 8), P(b, zb + 20, 8), P(a, za + 20, 8)], '#8f897d', L, 0.85);
            if (i % 3 === 0) {
              prism(a - 2, yy - 2, 12, 12, 0, za + 28, '#a29b8d', L);
              const p = iso(a + 4, yy + 4, za + 36);
              X.fillStyle = tint('#c9c2b3', L);
              X.beginPath();
              X.arc(p[0], p[1], 6, 0, 7);
              X.fill();
            }
            LIFTON = true;
          })
      ]);
  }
}

/* ---------- props ---------- */
const sign_ = (a, b, z0, z1, t, col, L, bg = '#1c1715') => {
  const P = [iso(a[0], a[1], z1), iso(b[0], b[1], z1), iso(b[0], b[1], z0), iso(a[0], a[1], z0)];
  flatQuad(P, bg, L, 1);
  const w = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]),
    k = (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]);
  X.save();
  X.transform(1, k, 0, 1, (P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2);
  X.fillStyle = tint(col, L, 1.2);
  X.textAlign = 'center';
  X.textBaseline = 'middle';
  let s = 13;
  X.font = `700 ${s}px Rokkitt, serif`;
  while (X.measureText(t).width > w * 0.86 && s > 5) X.font = `700 ${--s}px Rokkitt, serif`;
  X.fillText(t, 0, 0);
  X.restore();
};
const PROPS = {
  nil() {},
  front(x, y, w, h, s, L) {
    const st = '#a49c8c',
      f = y + h;
    if (s.v === 'marquee') {
      for (const a of [10, w - 16]) prism(x + a, y + h - 8, 6, 6, 0, 44, '#3a3432', L);
      prism(x, y, w, h, 44, 62, '#7e2a1c', L);
      sign_([x, f + 0.5], [x + w, f + 0.5], 46, 60, s.tx, '#ffe3a4', L, '#5c1c14');
      prism(x + w / 2 - 9, f - 12, 18, 10, 62, 120, '#7e2a1c', L);
      for (let i = 0; i < 11; i++) {
        const p = iso(x + 8 + (i * (w - 16)) / 10, f + 1, 44);
        X.fillStyle = '#ffd98a';
        X.beginPath();
        X.arc(p[0], p[1], 2, 0, 7);
        X.fill();
      }
      return;
    }
    prism(x - 6, y, w + 12, h + 6, 0, 5, '#8f897d', L);
    const n = s.v === 'loggia' ? 6 : 6,
      H_ = s.v === 'loggia' ? 58 : 74;
    for (let i = 0; i < n; i++) {
      const a = x + 6 + (i * (w - 20)) / (n - 1);
      prism(a, f - 12, 9, 9, 5, H_, '#c0b9aa', L);
    }
    if (s.v === 'loggia')
      for (let i = 0; i < n - 1; i++) {
        const a = x + 15 + (i * (w - 20)) / (n - 1),
          b = a + (w - 20) / (n - 1) - 9,
          p = iso(a, f - 2, H_ - 14),
          q = iso(b, f - 2, H_ - 14),
          m = iso((a + b) / 2, f - 2, H_ + 4);
        X.fillStyle = tint('#17120f', L);
        X.beginPath();
        X.moveTo(...iso(a, f - 2, 5));
        X.lineTo(...p);
        X.quadraticCurveTo(m[0], m[1], ...q);
        X.lineTo(...iso(b, f - 2, 5));
        X.fill();
      }
    prism(x - 3, y, w + 6, h, H_, H_ + 15, st, L);
    sign_([x, f + 0.5], [x + w, f + 0.5], H_ + 1, H_ + 14, s.tx, '#2b231c', L, '#b0a898');
    if (s.v === 'columns') {
      const a = iso(x - 3, f, H_ + 15),
        b = iso(x + w + 3, f, H_ + 15),
        c = iso(x + w / 2, f, H_ + 38);
      X.fillStyle = tint('#b5ad9d', L);
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.lineTo(...c);
      X.fill();
      X.strokeStyle = tint('#6d675c', L);
      X.lineWidth = 1.4;
      X.stroke();
    }
  },
  sam(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 16, '#8a8478', L);
    prism(x + 5, y + 5, w - 10, h - 10, 16, 30, '#a29b8d', L);
    const cx = x + w / 2,
      cy = y + h / 2,
      B = '#8a7a52',
      p = (a, b, z) => {
        const q = iso(cx + a, cy + b, z + 30);
        return [q[0], q[1], cx + cy];
      };
    tube([p(-3, -3, 26), p(-3, -4, 13), p(0, -4, 0)], [3.4, 2.8, 2.6], B, L);
    tube([p(3, 3, 26), p(4, 4, 13), p(6, 4, 0)], [3.4, 2.8, 2.6], B, L);
    tube([p(0, 0, 24), p(0, 0, 38), p(0, 0, 46)], [6, 7, 4], B, L);
    tube([p(0, 6, 44), p(6, 10, 36), p(12, 6, 40)], [2.4, 2.2, 1.8], B, L);
    tube([p(0, -6, 44), p(-3, -10, 34), p(1, -9, 26)], [2.4, 2.2, 1.8], B, L);
    ball(p(0, 0, 53), 4.4, B, L);
    tube([p(1, 0, 49), p(3, 0, 43)], [2, 0.6], '#a8986c', L, 3);
    tube([p(0, 0, 57), p(0, 0, 68)], [4.6, 5], B, L, 2);
    tube([p(-5, -5, 57), p(5, 5, 57)], [1.6, 1.6], B, L, 2);
    flushParts();
  },
  willard(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 22, '#7d7668', L);
    const cx = x + w / 2,
      cy = y + h / 2,
      B = '#6f8a72',
      p = (a, b, z) => {
        const q = iso(cx + a, cy + b, z + 22);
        return [q[0], q[1], cx + cy];
      };
    tube([p(0, 0, 0), p(0, 0, 18), p(0, 0, 30)], [11, 9, 5], B, L);
    tube([p(0, 0, 28), p(1, 0, 36)], [6.4, 5], B, L, 1);
    ball(p(1, 0, 43), 4.2, B, L, 1);
    ball(p(-1, 0, 46), 3.6, B, L);
    tube([p(1, 6, 34), p(8, 5, 26)], [2.2, 1.8], B, L, 2);
    quad([p(7, 1, 26), p(7, 9, 26), p(12, 9, 24), p(12, 1, 24)], '#8fae94', L, 1, 3);
    flushParts();
  },
  fount(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 9, '#8a8478', L);
    prism(x + 4, y + 4, w - 8, h - 8, 9, 10, '#3c5a5c', L);
    prism(x + w / 2 - 4, y + h / 2 - 4, 8, 8, 9, 24, '#a29b8d', L);
    prism(x + w / 2 - 10, y + h / 2 - 10, 20, 20, 24, 28, '#b5ad9d', L);
    prism(x + w / 2 - 2, y + h / 2 - 2, 4, 4, 28, 36, '#a29b8d', L);
  },
  samrock(x, y, w, h, s, L) {
    prism(x - 6, y - 4, w + 12, h + 10, 0, 4, '#6d675c', L);
    const c = (a, b, z) => iso(x + a, y + b, z),
      P = [
        c(0, h, 3),
        c(w, h, 3),
        c(w + 2, h * 0.4, 14),
        c(w * 0.8, h * 0.3, 38),
        c(w * 0.3, h * 0.2, 42),
        c(-2, h * 0.5, 20)
      ];
    X.fillStyle = tint('#77716a', L);
    X.beginPath();
    P.forEach((q, i) => (i ? X.lineTo(...q) : X.moveTo(...q)));
    X.fill();
    flatQuad([c(8, h + 0.5, 8), c(w - 8, h + 0.5, 8), c(w - 10, h - 3, 25), c(10, h - 3, 25)], '#8d7a4a', L, 1.1);
    X.fillStyle = tint('#33280f', L);
    for (const z of [12, 16, 20]) {
      const a = c(14, h - 1, z),
        b = c(w - 14, h - 1, z);
      X.strokeStyle = tint('#33280f', L);
      X.lineWidth = 1.2;
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.stroke();
    }
    const a = c(w + 8, h, 0),
      b = c(w + 8, h, 50);
    X.strokeStyle = tint('#b9b2a4', L);
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(...a);
    X.lineTo(...b);
    X.stroke();
    for (let i = 0; i < 5; i++) {
      X.fillStyle = tint(i % 2 ? '#e6dfd0' : '#a3322a', L);
      X.fillRect(b[0], b[1] + i * 3, 20, 3);
    }
    X.fillStyle = tint('#33415f', L);
    X.fillRect(b[0], b[1], 8, 7);
  },
  anchor(x, y, w, h, s, L) {
    prism(x, y + 8, w, 14, 0, 6, '#6d675c', L);
    const c = (a, z) => iso(x + a, y + 15, z);
    X.strokeStyle = tint('#17120f', L);
    X.lineCap = 'round';
    for (const [lw, col] of [
      [7, '#17120f'],
      [4.4, '#4b4d50']
    ]) {
      X.strokeStyle = tint(col, L, 1.1);
      X.lineWidth = lw;
      X.beginPath();
      X.moveTo(...c(22, 34));
      X.lineTo(...c(22, 7));
      X.moveTo(...c(12, 27));
      X.lineTo(...c(32, 27));
      const p = c(4, 16),
        q = c(22, 0),
        r = c(40, 16);
      X.moveTo(...p);
      X.quadraticCurveTo(q[0] - 9, q[1] + 2, ...c(22, 7));
      X.quadraticCurveTo(q[0] + 11, q[1] + 2, ...r);
      X.stroke();
    }
  },
  cannon(x, y, w, h, s, L) {
    prism(x + 14, y + 4, 24, 5, 0, 13, '#5d4632', L);
    prism(x + 14, y + h - 9, 24, 5, 0, 13, '#5d4632', L);
    const p = (a, z) => {
      const q = iso(x + a, y + h / 2, z);
      return [q[0], q[1], x + y];
    };
    tube([p(6, 16), p(30, 18), p(w, 23)], [7, 6, 4.4], '#3f4a45', L, 2);
    ball(p(3, 16), 3, '#3f4a45', L, 1);
    flushParts();
  },
  lockg(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 24, '#4a3726', L);
    prism(x - 6, y - 3, 10, h + 6, 0, 32, '#8a8478', L);
    prism(x + w - 4, y - 3, 10, h + 6, 0, 32, '#8a8478', L);
    prism(x + 6, y + h / 2 - 2, w - 12, 4, 24, 30, '#6d5236', L);
  },
  fall(x, y, w, h, s, L) {
    fallsAt(x, y, w, h, L);
  },
  desk(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 17, '#4b3324', L);
    prism(x - 2, y - 2, w + 4, h + 4, 17, 20, '#7d5a3a', L);
    prism(x + 12, y + 8, 22, 14, 20, 21, '#e0d6bd', L);
    prism(x + 40, y + 6, 16, 18, 20, 21, '#cfc3a4', L);
    prism(x + w - 26, y + 8, 14, 10, 20, 27, s.col || '#7e2a1c', L);
    const p = iso(x + 70, y + 12, 21);
    X.fillStyle = '#ffd98a';
    X.beginPath();
    X.arc(p[0], p[1] - 7, 3, 0, 7);
    X.fill();
    X.fillStyle = tint('#3a3430', L);
    X.fillRect(p[0] - 3, p[1] - 4, 6, 5);
  },
  maptab(x, y, w, h, s, L) {
    prism(x + 4, y + 4, w - 8, h - 8, 0, 16, '#4b3324', L);
    prism(x, y, w, h, 16, 19, '#6d4e33', L);
    flatQuad(
      [
        iso(x + 6, y + 6, 19.5),
        iso(x + w - 6, y + 6, 19.5),
        iso(x + w - 6, y + h - 6, 19.5),
        iso(x + 6, y + h - 6, 19.5)
      ],
      '#cdbf9a',
      L
    );
    X.strokeStyle = tint('#4f7f8a', L);
    X.lineWidth = 3;
    X.beginPath();
    X.moveTo(...iso(x + 22, y + 6, 20));
    X.lineTo(...iso(x + 30, y + h / 2, 20));
    X.lineTo(...iso(x + 24, y + h - 6, 20));
    X.stroke();
    for (const [a, b, c] of [
      [44, 14, '#a3322a'],
      [60, 30, '#2f5d46'],
      [72, 18, '#a3322a'],
      [50, 42, '#c79a4c']
    ])
      prism(x + a, y + b, 4, 4, 19.5, 27, c, L);
  },
  banner(x, y, w, h, s, L) {
    prism(x - 2, y, w + 4, 3, 66, 69, '#4b3a2a', L);
    flatQuad(
      [iso(x, y + 3, 66), iso(x + w, y + 3, 66), iso(x + w, y + 3, 16), iso(x + w / 2, y + 3, 9), iso(x, y + 3, 16)],
      s.col,
      L,
      0.95
    );
    const p = iso(x + w / 2, y + 3.5, 44);
    X.save();
    X.transform(1, 0.5, 0, 1, p[0], p[1]);
    X.globalAlpha = 0.92;
    stampEmblem(X, holdOf(s.f), 0, 0, 20);
    X.restore();
  },
  candle(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 5, '#3a2320', L);
    for (const [a, b, z] of [
      [3, 4, 15],
      [11, 2, 22],
      [8, 11, 12],
      [15, 12, 18]
    ]) {
      prism(x + a, y + b, 4, 4, 5, 5 + z, '#c9b9a0', L);
      const p = iso(x + a + 2, y + b + 2, 7 + z),
        k = 4 + Math.sin(tick * 9 + a) * 1.3;
      X.fillStyle = '#ff5a36';
      X.beginPath();
      X.ellipse(p[0], p[1] - k * 0.7, 2, k, 0, 0, 7);
      X.fill();
      X.fillStyle = '#ffd0a0';
      X.beginPath();
      X.ellipse(p[0], p[1] - 2, 1, 2, 0, 0, 7);
      X.fill();
    }
  },
  well(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 20, '#4f4844', L);
    prism(x + 7, y + 7, w - 14, h - 14, 20, 20.5, '#3d0f0d', L);
    const c = iso(x + w / 2, y + h / 2, 21);
    X.strokeStyle = '#c23a2c';
    X.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const q = (tick * 0.22 + i / 3) % 1;
      X.globalAlpha = 1 - q;
      X.beginPath();
      X.ellipse(c[0], c[1], 24 * (1 - q) + 2, 12 * (1 - q) + 1, 0, 0, 7);
      X.stroke();
    }
    X.globalAlpha = 1;
    for (const [a, b] of [
      [2, 2],
      [w - 8, 2],
      [2, h - 8],
      [w - 8, h - 8]
    ])
      prism(x + a, y + b, 6, 6, 20, 27, '#c9b9a0', L);
  },
  totem(x, y, w, h, s, L) {
    prism(x + 6, y + 6, 10, 10, 0, 6, '#3a2c20', L);
    const c = (a, b, z) => {
      const q = iso(x + 11 + a, y + 11 + b, z);
      return [q[0], q[1], x + y];
    };
    tube([c(0, 0, 0), c(0, 0, 50)], [3, 2.4], '#6d4e33', L);
    tube([c(0, 0, 46), c(1, 0, 58)], [4.6, 3.4], '#ddd2b8', L, 2);
    for (const q of [-1, 1]) {
      tube([c(0, q * 3, 57), c(0, q * 13, 64), c(0, q * 15, 76)], [1.8, 1.5, 0.5], '#c9bb98', L, 1);
      tube([c(0, q * 10, 62), c(0, q * 20, 66)], [1.3, 0.4], '#c9bb98', L, 1);
    }
    tube([c(0, -4, 40), c(4, -7, 26)], [2.2, 0.8], '#d9701f', L, 3);
    tube([c(0, 4, 40), c(4, 6, 24)], [2.2, 0.8], '#d9701f', L, 3);
    flushParts();
  },
  hoard(x, y, w, h, s, L) {
    for (const [a, b, p, q, z, c] of [
      [4, 6, 26, 20, 16, '#5d4632'],
      [30, 4, 24, 24, 22, '#6d6a50'],
      [10, 30, 36, 22, 14, '#4b4640'],
      [18, 16, 22, 18, 30, '#7a4a2c']
    ])
      prism(x + a, y + b, p, q, 0, z, c, L);
    const c = (a, b, z) => {
      const q = iso(x + a, y + b, z);
      return [q[0], q[1], x + y + 60];
    };
    for (const [a, b, z] of [
      [24, 40, 16],
      [40, 20, 24],
      [16, 14, 18]
    ]) {
      ball(c(a, b, z), 4.6, '#d9cdb2', L);
      tube([c(a + 2, b + 2, z - 2), c(a + 4, b + 4, z - 4)], [2.8, 2.2], '#c9bb98', L);
      ball(c(a + 5, b + 1, z + 0.5), 1.3, '#1c1511', L, 2);
      ball(c(a + 1, b + 5, z + 0.5), 1.3, '#1c1511', L, 2);
    }
    flushParts();
  }
};
const LIVE = new Set(['fall', 'candle', 'well', 'desk']);
{
  const d0 = drawLow,
    l0 = drawLow0;
  drawLow0 = o => {
    const s = o.s,
      f = s?.pr && PROPS[s.pr];
    if (!f) return l0(o);
    if (s.pr === 'nil') return;
    const L = lit(o.x + o.w / 2, o.y + o.h + 8).map(v => v * 1.1 + 0.04);
    X.lineCap = 'round';
    X.lineJoin = 'round';
    f(o.x, o.y, o.w, o.h, s, L);
  };
  drawLow = o => {
    const s = o.s;
    if (s?.pr === 'nil') return;
    if (LIVE.has(s?.pr)) return drawLow0(o);
    d0(o);
  };
}

/* ---------- who leads, and what they will tell you ---------- */
const ASK = [
  ['who', 'Who are you?'],
  ['us', 'Tell me about your people.'],
  ['stand', 'What do you make of the Stand?'],
  ['foe', 'Who should I look out for?'],
  ['out', 'Tell me about the outcasts.']
];
const LEAD = {
  pick: {
    who: 'Dot Verhoeven. I had the second stall from the left for thirty-one years. Buttons, mostly. When the buses came I asked who was going to mind the buttons, and nobody had an answer, so here I am.',
    us: 'We buy it, we sell it, we do not ask whose pocket it was in. A price agreed is a price paid. Somebody broke that rule once. He runs a very small stall now, out past the last lamp, in the rain.',
    stand:
      'It stopped at 4:10 in the morning. I know because every clock in the Arcade that was wrong became right. I have sold eleven of them. Two came back by themselves. That was when we packed up River Street and pushed it up here to Albia.',
    foe: 'The Detachables. They rob the stalls on Tuesdays. We tried closing on Tuesdays and they started coming on Wednesdays, apologizing.',
    out: "This was the Rawbone's camp before it was ours. One came back the first winter to trade pelts. Polite. Barefoot, in January. I gave him a fair price and he left a tooth on the counter as change. I still have it. It is not from an animal I know."
  },
  lock: {
    who: 'Ansel Roy, chief operator. I relieved the night man on the ninth of October and nobody has relieved me. That is not a complaint. It is an entry in the log.',
    us: 'Six of us, then twenty, now a good many more. Every fifteen minutes somebody reads the gauge and writes it down. It has said the same thing for a long time. You would be surprised how hard it is to write the same number and mean it.',
    stand:
      'People say the river stopped. It did not. It is being held. I have run this dam for nineteen years and I know what a held river looks like. I would like to know who has their hand on the other gate.',
    foe: 'Meridian offered to buy the dam. Then they offered not to take it. The Becalmed want the gates open for prayer. I drowned a good man getting them off my catwalk.',
    out: 'The Undertow have the old flight locks at Waterford. They fill the chambers and never empty them. I have heard knocking from inside the gates. I logged it. I did not answer it.'
  },
  cord: {
    who: 'Major Quill, Ninth Cordon. You will not see a relief order on that wall because there has never been one. You will see forty-one extensions.',
    us: 'Reservists, bridge police and two corrections officers who outrank everyone in the kitchen. Half of them have family inside the line. I put those on the food trucks. I am not made of stone.',
    stand:
      'I was briefed that it was a chemical spill. Then a gas main. Then I was briefed that there would be no more briefings.',
    foe: 'The Detachables run drift under my bridge in laundry carts. I have a standing order on laundry.',
    out: 'Two patrols went to Waterford after the Undertow. One came back. They had wet boots and they would not say why they were smiling. I do not send patrols to Waterford.'
  },
  surv: {
    who: 'Imogen Pell. Doctor, technically, though the committee never signed the last page. Three of them are buried behind the gym. I think it still counts.',
    us: 'We named the snags. We mapped the safe streets. We read it all out on shortwave every Sunday, free, because a map you charge for is just a slower way to kill people.',
    stand:
      'The river is not still. It is moving at exactly the speed that makes it look still from here. I can prove it on paper. I cannot make anybody sleep after I have proved it.',
    foe: 'Meridian. They read our Sunday broadcast and then send men to stand on whatever we just described. The Cordon jams the broadcast and calls it public safety. We have started leaving things out.',
    out: 'I interviewed a man who left the Undertow. He said they do not worship the river. He said they are listening to it dictate. I asked what it says. He asked me for a pen, and then he wrote my address.'
  },
  whel: {
    who: 'Marguerite Kearns. Big Marguerite, if you are behind me. I was laid off from three plants on this street and I have the keys to all of them now.',
    us: 'We make what the city cannot buy. Guns, plates, pumps, a very good soup ladle. If it has a bolt in it we can fix it. If it has a feeling in it, see the farrier.',
    stand:
      'Henry Burden built a water wheel sixty feet across, right up that hill. All I want is to see one turn. You cannot turn a wheel with a river that is standing there looking at you.',
    foe: 'The Becalmed came and asked us to stop hammering, because it makes ripples. We hammered. Meridian sends invoices for things they stole from us.',
    out: 'The Rawbone string their bows with our wire. They walk it all the way back to the Gap, four miles in the dark, and leave venison for it at our gate. I have never once seen them do it, and I have watched that gate all night.'
  },
  coll: {
    who: 'You do not need my name. You can have my collar size. Fifteen and a half.',
    us: 'Every collar in America came from this town, and every girl who starched one went home with her hands in rags. We are what is left when you detach the collar. They burned us out of the Works, so we cut, stitched and starched ourselves a town. Push that wall. Go on. That is a bedsheet.',
    stand:
      'Best thing that ever happened to rent. I have two hundred and forty-seven acres now, and nobody has come to collect.',
    foe: 'Everybody with a uniform. Cordon shoots, Meridian subcontracts the shooting, and the Pickers scream as if we did not leave a receipt. The dam crew brought the torches. I keep a list, and it is pressed.',
    out: 'We rob people. The Undertow keep them. The Rawbone, out past Hoosick Road, wear them. There is a line, and I was surprised to find out I had one.'
  },
  meri: {
    who: 'Regional lead, Meridian Recovery. My name is on a lanyard I am not permitted to show you. You may call me the regional lead.',
    us: 'We are contracted to recover assets displaced by the event. The contract does not say whose assets. That was my idea, and I got a very nice pen for it.',
    stand:
      'Our position is that the Stand is a temporary supply condition. Our internal position is that it has asked twice for the name of whoever is in charge, and we have decided that is not us.',
    foe: 'The Survey gives away for nothing what we charge for. That is the most hostile thing anyone has ever done to me.',
    out: 'We priced an operation against the Rawbone. Legal asked what the asset was. The team lead said the asset was his team. We did not proceed.'
  },
  calm: {
    who: 'I was Brother Anselm. I put the name down by the water and when I went back it was gone, so I suppose it was needed.',
    us: 'We sit with the river. It was hurried for ten thousand years, and now it is resting, and it seems rude to shout at it. That is all we believe. People find it very upsetting.',
    stand: 'You say it stopped. Sit down for an hour and tell me what stopped.',
    foe: 'The Lockkeepers mean well. They have their hand on its throat, and they write down how it is breathing.',
    out: 'People confuse us with the Undertow. We both love the water. But we do not feed it. If a thing at rest asks you for something, it is not resting, and it is not the river.'
  }
};
const HCOST = 9000,
  houseOwned = f => !!G?.houses?.[f];
VIEW.leader = () => {
  const f = view.f,
    F = FACTIONS[f],
    at = view.at || f, // the base, which is not always the faction's own
    heir = heirAt(at),
    q = heir ? '' : view.q;
  return `<div class="ldr"><div class="lface">${emblem(f, 'emb')}</div><div><div class="ph"><h2>${heir || F.lead}</h2><span class="held">${money(G.cash)}</span></div><small>${F.name}. ${RANKS[rankOf(f)]} standing with them.</small><p class="say">"${heir ? HEIRSAY[rankOf(f) > 1 ? 1 : 0] : q ? LEAD[f][q] : { 1: 'You again. Good. Sit, if you can find somewhere.', 0: 'Mind the rug. What do you need?' }[rankOf(f) > 1 ? 1 : 0]}"</p></div></div>
  ${heir ? '' : `<div class="asks">${ASK.map(([k, l]) => btn('ask', l, k, '', 0, q === k ? 'on' : '')).join('')}</div>`}
  <h3>A place of your own</h3>${houseOwned(at) ? '<p class="ok">You own the building in the northeast corner of the yard. It has a bed, a workbench, a stove, a radio, a big chest and a fire you can save beside.</p>' : `<p>The two-floor building in the northeast corner of the yard stands empty and boarded up. For ${money(HCOST)} it is yours for good, with a bed, a workbench, a stove, a radio, twice the chest space at this base, and a fire you can save beside.</p>${btn('house', `Buy it for ${money(HCOST)}`, at, '', G.cash < HCOST, 'go')}${purse()}${short(HCOST)}`}`;
};
ACT.ask = k => {
  view.q = k;
  foley('cloth', 0.3);
};
ACT.house = f => {
  if (houseOwned(f) || G.cash < HCOST || hostileAt(f)) return;
  G.cash -= HCOST;
  (G.houses ??= {})[f] = 1;
  msg = 'It is yours. They hand you a key that has been cut twice.';
  foley('metal', 1);
  foley('bell', 0.6, 0.2);
};

/* ---------- a building of your own ---------- */
const inHouse = f => {
    const b = HOUSE[f],
      o = here();
    return !G.in && o.x > b.x && o.x < b.x + b.w && o.y > b.y && o.y < b.y + b.h;
  },
  houseHere = () => FK.find(f => houseOwned(f) && inHouse(f)) || null,
  hearthAt = f => {
    const b = HOUSE[f];
    return { x: b.x + b.w - 48, y: b.y + 128 };
  },
  houseFire = () => {
    const f = houseHere();
    if (!f) return null;
    const h = hearthAt(f);
    return hyp(h.x - G.x, h.y - G.y) < 105 ? { id: 'h' + f, ...h, camp: f } : null;
  };

const PLUG = {};
for (const f of FK) {
  const b = HOUSE[f];
  PLUG[f] = [
    { x: b.x + b.w / 2 - 31, y: b.y + b.h - 13, w: 62, h: 13, t: 'wall', b },
    { x: b.x, y: b.y + b.h / 2 - 31, w: 13, h: 62, t: 'wall', b }
  ];
  for (const s of PLUG[f]) {
    s.x0 = s.x;
    for (let i = Math.floor(s.x / GC); i <= Math.floor((s.x + s.w) / GC); i++)
      for (let j = Math.floor(s.y / GC); j <= Math.floor((s.y + s.h) / GC); j++) {
        const k = gk(i, j);
        (grid.get(k) || grid.set(k, []).get(k)).push(s);
      }
  }
}
const plugs = () => {
  for (const f of FK) for (const s of PLUG[f]) s.x = houseOwned(f) ? -9999 : s.x0;
}; // boarded up until somebody buys it
{
  startWorld.after(() => {
    plugs();
    for (const f of FK)
      if (!houseOwned(f) && inHouse(f)) {
        const b = HOUSE[f];
        G.x = b.x + b.w / 2;
        G.y = b.y + b.h + 40;
      }
  });
  const h0 = ACT.house;
  ACT.house = f => {
    h0(f);
    plugs();
  };
}
function boards(b) {
  still('bd' + b.x, b.x + b.w / 2, b.y + b.h + 2, 60, 80, 40, () => boards0(b));
}
function boards0(b) {
  const f = b.y + b.h + 0.8,
    m = b.x + b.w / 2,
    L = lit(m, f + 14).map(v => v * 1.1 + 0.05);
  flatQuad([iso(m - 31, f, 0), iso(m + 31, f, 0), iso(m + 31, f, 46), iso(m - 31, f, 46)], '#2b211b', L);
  for (const [z, d, c] of [
    [5, 3, '#6b4c30'],
    [17, -3, '#7d5a3a'],
    [29, 2, '#5f4229'],
    [39, -2, '#75532f']
  ])
    flatQuad(
      [
        iso(m - 35, f + 0.6, z),
        iso(m + 35, f + 0.6, z + d),
        iso(m + 35, f + 0.6, z + d + 7),
        iso(m - 35, f + 0.6, z + 7)
      ],
      c,
      L
    );
}
function drawHouse(Q, vis) {
  if (G.in) return;
  for (const f of FK) {
    const b = HOUSE[f];
    if (!vis(b.x + 113, b.y + 107, 220) || shutAt(b.x + 113, b.y + 107)) {
      if (!houseOwned(f) && !hostileAt(f) && vis(b.x + 60, b.y + b.h + 20))
        (Q.push([b.x + 40 + b.y + b.h + 4, 7, () => forSale(b), { x: b.x + 6, y: b.y + b.h, w: 74, h: 2, z: 70 }]),
          Q.push([
            b.x + b.w / 2 + b.y + b.h + 14,
            7,
            () => boards(b),
            { x: b.x + b.w / 2 - 38, y: b.y + b.h, w: 76, h: 2, z: 70 }
          ]));
      continue;
    }
    if (!houseOwned(f)) {
      if (!hostileAt(f))
        (Q.push([b.x + 40 + b.y + b.h + 4, 7, () => forSale(b), { x: b.x + 6, y: b.y + b.h, w: 74, h: 2, z: 70 }]),
          Q.push([
            b.x + b.w / 2 + b.y + b.h + 14,
            7,
            () => boards(b),
            { x: b.x + b.w / 2 - 38, y: b.y + b.h, w: 76, h: 2, z: 70 }
          ]));
      continue;
    }
    // each with the ground it covers: x and y from its middle, then width and depth
    const put = (dx, dy, [x0, y0, w, h], fn) => {
      const x = b.x + dx,
        y = b.y + dy;
      Q.push([
        x + y,
        7,
        () =>
          fn(
            x,
            y,
            lit(x, y + 20).map(v => v * 1.15 + 0.05)
          ),
        { x: x + x0, y: y + y0, w, h, z: 40 }
      ]);
    };
    put(84, 50, [-16, -28, 32, 60], (x, y, L) => {
      prism(x - 16, y - 28, 32, 60, 0, 9, '#5a4030', L);
      prism(x - 15, y - 27, 30, 58, 9, 14, '#a59a80', L);
      prism(x - 15, y - 4, 30, 35, 14, 16, FACTIONS[holdOf(f)].col, L);
      prism(x - 11, y - 24, 22, 13, 14, 18, '#e0d8c4', L);
    });
    put(136, 40, [-34, -14, 68, 28], (x, y, L) => {
      prism(x - 32, y - 12, 64, 24, 0, 17, '#6b4c30', L);
      prism(x - 34, y - 14, 68, 28, 17, 20, '#93704a', L);
      prism(x - 24, y - 6, 12, 8, 20, 26, '#5c5a58', L);
      prism(x + 4, y - 4, 20, 6, 20, 22, '#8a8680', L);
    });
    put(
      40,
      160,
      [-16, -10, 32, 20],
      (x, y, L) =>
        cast(
          'trunk',
          x,
          y,
          L.map(v => v + 0.12)
        ) ||
        kist(
          x,
          y,
          L.map(v => v + 0.1)
        )
    );
    put(130, 170, [-16, -12, 32, 24], (x, y, L) => {
      prism(x - 16, y - 12, 32, 24, 0, 16, '#5b4636', L);
      prism(x - 10, y - 7, 20, 13, 16, 30, '#56707a', L);
    });
    const h = hearthAt(f);
    Q.push([
      h.x + h.y,
      7,
      () => {
        const L = lit(h.x, h.y + 20).map(v => v * 1.1 + 0.05);
        prism(h.x - 14, h.y - 14, 28, 28, 0, 28, '#2f2b2b', L);
        prism(h.x - 16, h.y - 16, 32, 32, 28, 32, '#4a4443', L);
        prism(h.x - 4, h.y - 6, 8, 8, 32, 74, '#383433', L);
        const p = iso(h.x, h.y + 14.5, 14),
          k = Math.sin(tick * 9);
        X.fillStyle = '#ff9a3e';
        X.beginPath();
        X.ellipse(p[0], p[1], 7, 6 + k, 0, 0, 7);
        X.fill();
        X.fillStyle = '#ffe0a0';
        X.beginPath();
        X.ellipse(p[0], p[1] + 1, 3.5, 3 + k * 0.5, 0, 0, 7);
        X.fill();
      }
    ]);
  }
}
// pasted straight on the brick: bills over older bills, half of them torn away, and the only offer left sprayed across the lot
let SALE_ = null;
const saleTile = () =>
  (SALE_ ??= (() => {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 256;
    const g = c.getContext('2d'),
      r = seeded(9041),
      q = (a, b) => a + r() * (b - a);
    const sheet = (x, y, w, h, col, a) => {
      g.save();
      g.translate(x + w / 2, y + h / 2);
      g.rotate(a);
      g.beginPath();
      const n = 11,
        P = [];
      for (let i = 0; i <= n; i++) P.push([-w / 2 + (w * i) / n, -h / 2 + q(-2, 3)]);
      for (let i = 0; i <= n; i++) P.push([w / 2 + q(-4, 2), -h / 2 + (h * i) / n]);
      for (let i = 0; i <= n; i++) P.push([w / 2 - (w * i) / n, h / 2 - q(0, i % 3 ? 7 : 26)]);
      for (let i = 0; i < n; i++) P.push([-w / 2 + q(-1, 5), h / 2 - (h * i) / n]);
      P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.closePath();
      g.shadowColor = '#000a';
      g.shadowBlur = 5;
      g.shadowOffsetY = 2;
      g.fillStyle = col;
      g.fill();
      g.shadowColor = 'transparent';
      g.clip();
      for (let i = 0; i < 9; i++) {
        g.strokeStyle = i % 2 ? '#fff2' : '#0002';
        g.lineWidth = q(0.6, 2);
        g.beginPath();
        const u = q(-w / 2, w / 2);
        g.moveTo(u, -h / 2);
        g.quadraticCurveTo(u + q(-14, 14), 0, u + q(-9, 9), h / 2);
        g.stroke();
      }
      const s_ = g.createLinearGradient(0, -h / 2, 0, h / 2);
      s_.addColorStop(0, '#2a1a0c00');
      s_.addColorStop(1, '#2a1a0c99');
      g.fillStyle = s_;
      g.fillRect(-w / 2, -h / 2, w, h);
    };
    sheet(22, 26, 118, 168, '#8a7a5e', -0.05);
    g.fillStyle = '#2a211a88';
    for (let i = 0; i < 9; i++) g.fillRect(-44, -60 + i * 13, q(40, 88), 4);
    g.restore();
    sheet(232, 18, 124, 178, '#7b6c57', 0.06);
    g.fillStyle = '#5a1d1577';
    g.fillRect(-50, -74, 100, 30);
    g.fillStyle = '#2a211a77';
    for (let i = 0; i < 8; i++) g.fillRect(-46, -34 + i * 13, q(40, 92), 4);
    g.restore();
    sheet(88, 44, 206, 160, '#b9a884', -0.02);
    g.fillStyle = '#231a14';
    g.font = '700 50px Oswald, Impact, sans-serif';
    g.textAlign = 'center';
    g.fillText('FOR SALE', 0, -26, 184);
    g.font = '600 15px Barlow, sans-serif';
    g.fillText('AS IS. NO POWER. NO QUESTIONS.', 0, 0, 176);
    g.fillStyle = '#5a4a38';
    for (let i = 0; i < 3; i++) g.fillRect(-80, 16 + i * 12, q(90, 158), 3.4);
    g.restore();
    g.lineCap = g.lineJoin = 'round';
    scrawl(g, r, 'STILL', 46, 176, 66, '#a3211a', 150);
    scrawl(g, r, 'STANDING', 78, 238, 60, '#a3211a', 280);
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 240; i++) {
      g.fillStyle = i % 3 ? `rgba(24,16,10,${q(0.05, 0.26)})` : `rgba(230,214,180,${q(0.04, 0.14)})`;
      g.beginPath();
      g.ellipse(q(0, 384), q(0, 256), q(1, 9), q(1, 6), q(0, 3), 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      const x = q(20, 364),
        y = q(30, 220);
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) g.lineTo(x + q(-12, 14), y + q(-9, 12));
      g.fill();
    }
    return c;
  })());
const SDIM = {};
const saleDim = k => {
  const n = Math.round(k * 8);
  return (SDIM[n] ??= (() => {
    const t = saleTile(),
      c = document.createElement('canvas');
    c.width = t.width;
    c.height = t.height;
    const g = c.getContext('2d');
    g.drawImage(t, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(12,12,18,${n / 8})`;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  })());
};
function forSale(b) {
  const f = b.y + b.h + 1.2,
    x = b.x + 8,
    w = 70,
    h = 46,
    z = 62,
    o = iso(x, f, z),
    u = iso(x + w, f, z),
    v = iso(x, f, z - h),
    k = 0;
  still('sale' + b.x, x + w / 2, f, 60, 70, 40, () => {
    if (LITO && !LITO[0]) return;
    X.save();
    X.transform((u[0] - o[0]) / 384, (u[1] - o[1]) / 384, (v[0] - o[0]) / 256, (v[1] - o[1]) / 256, o[0], o[1]);
    X.drawImage(saleDim(k), 0, 0);
    X.restore();
  });
}

/* ---------- inside the bases ---------- */
{
  offerActions.after(t => {
    const r = G.in && ROOMS[G.in.r];
    if (r?.spots && r.b.f && !isOut(r.b.f) && !hostileAt(r.b.f)) {
      const f = r.b.f;
      if (r.spots.beds) {
        for (const [x, y] of r.spots.beds) t(x, y, { t: 'bed', f, l: 'Sleep' }, 8);
        t(...r.spots.chest, { t: 'chest5', f, l: 'Your chest' }, 6);
      }
    }
    if (G.in) return;
    const f = houseHere();
    if (f) {
      const b = HOUSE[f],
        h = hearthAt(f);
      t(b.x + 84, b.y + 96, { t: 'bed', f, l: 'Your bed' }, -4);
      t(b.x + 136, b.y + 66, { t: 'hbench', l: 'Workbench' });
      t(b.x + 40, b.y + 176, { t: 'chest5', f, l: 'Your big chest' }, 4);
      t(b.x + 130, b.y + 190, { t: 'hradio', f, l: 'Trade by radio' });
      if (hyp(h.x - G.x, h.y - G.y) < 70) t(h.x, h.y + 24, { t: 'save', l: 'Save the game' }, 6);
    }
  });
}
{
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'hbench') return openPanel(null, 'make');
    if (o?.t === 'hradio') return openPanel({ t: 'trade', f: o.f, role: 'trader', remote: 1, mode: 'buy' });
    if (o?.t === 'talk' && o.e.role === 'leader') return openPanel({ t: 'leader', f: o.e.f, at: atOf(o.e) });
    u0();
  };
}
{
  spawnStaff.after(() => {
    for (const f of FK) {
      const r = HQ[f].rooms[2];
      ents.push(
        mkMan(f, r.spots.lead[0], r.spots.lead[1], {
          role: 'leader',
          rk: 6,
          hp: 600,
          max: 600,
          arm: 40,
          fix: 1,
          ang: 1.57,
          room: r.id,
          nm: FACTIONS[f].lead,
          lk: { pick: 2, cord: 8, surv: 5, whel: 2, calm: 8 }[f] ?? { lock: 3, coll: 1, meri: 7 }[f] ?? 0
        })
      );
    }
    for (const f of OUT) denStaff(f);
  });
}

/* ---------- the outcasts ---------- */
Object.assign(FGUNS, { under: ['kestrel', 'kestrel', 'stoop'], raw: ['xbow', 'xbow', 'xbow'] });
Object.assign(FWEAR, { under: ['linesman', 'oilhood'], raw: ['apron', 'mask'] });
Object.assign(LOOK, {
  under: {
    coat: '#4a1d1b',
    leg: '#2a1614',
    gear: 'hood',
    gc: '#5e2320',
    face: 'veil',
    fc: '#c9b9a0',
    robe: 1,
    pack: ''
  },
  raw: {
    coat: '#5a4632',
    leg: '#3a3026',
    gear: 'bald',
    gc: '#4a3a28',
    face: 'cloth',
    fc: '#c9601c',
    bare: 1,
    apron: '#7a5a38',
    pack: '#4f4028'
  }
});
EMB.under ||
  Object.assign(EMB, {
    under: {
      beast: 'The swallowing eye',
      why: 'It watches the candle go under.',
      a: [
        ['M4 52Q50 6 96 52Q50 98 4 52Z', EK],
        ['M50 52A5 5 0 0 1 60 52A12 12 0 0 1 36 52A19 19 0 0 1 74 52A25 25 0 0 1 24 52A31 31 0 0 1 86 52', '', EP, 5],
        ['M50 52A5 5 0 0 1 60 52A12 12 0 0 1 36 52A19 19 0 0 1 74 52', '', '#e2402e', 2.2],
        ['M45 34H55V56H45Z', EP, EK, 2.2],
        ['M50 12C59 22 57 31 50 32C43 31 42 23 50 12Z', '#ff8a3c', EK, 2.2],
        ['M50 21C53 25 53 29 50 30C47 29 47 25 50 21Z', '#ffe0a0'],
        ['M45 40Q42 46 45 49', '', EP, 3],
        ['M12 70L6 80M28 82L24 93M50 87V98M72 82L76 93M88 70L94 80', '', EK, 4]
      ]
    },
    raw: {
      beast: 'Antlered jaw',
      why: 'What is left when the woods are finished.',
      a: [
        ['M33 52L24 38L8 36M24 38L26 18L16 8M26 24L38 10M67 52L76 38L92 36M76 38L74 18L84 8M74 24L62 10', '', EK, 11],
        ['M33 52L24 38L8 36M24 38L26 18L16 8M26 24L38 10M67 52L76 38L92 36M76 38L74 18L84 8M74 24L62 10', '', EP, 5.5],
        ['M20 46Q24 84 50 94Q76 84 80 46L67 50Q66 70 50 76Q34 70 33 50Z', EP, EK, 3],
        ['M35 57L39 47L43 63L48 52L50 67L53 52L57 63L61 47L65 57Q62 70 50 75Q38 70 35 57Z', EK],
        ['M27 56Q31 78 48 87M73 56Q69 78 54 87', '', '#8d5a2c', 2.2],
        [dot(29, 52, 2), EK],
        [dot(71, 52, 2), EK]
      ]
    }
  });
const outWear = (f, rk) => ({ suit: rk > 4 ? FWEAR[f][0] : 'coat', hat: rk > 4 ? FWEAR[f][1] : null });
const denStaff = hookable(function denStaff(f) {
  const m = denMid(f),
    S2 = [
      [-190, 60],
      [-40, 110],
      [60, -40],
      [170, 60],
      [240, -110],
      [220, 120],
      [-20, -130],
      [0, 20]
    ];
  S2.forEach(([x, y], i) =>
    ents.push(
      mkMan(f, m.x + x, m.y + y, { guard: 1, rk: [2, 2, 3, 3, 4, 4, 5, 6][i], home: { x: m.x + x, y: m.y + y } })
    )
  );
});
{
  const p0 = populate;
  populate = dt => {
    const t = spawnT;
    p0(dt);
    if (!(t - dt <= 0) || G.in) return;
    for (const f of OUT) {
      const m = denMid(f),
        d = hyp(m.x - G.x, m.y - G.y);
      const D = postOf(f);
      if (d > 1800 && D.day !== G.day) {
        D.day = G.day;
        D.lost = 0;
        ents = ents.filter(e => !(e.f === f && e.guard && !e.hunt && !e.elite && !e.raid));
        denStaff(f);
      }
    } // they rebuild once a day, while you are away
    if (ents.filter(e => !e.fix && !e.guard && hyp(e.x - G.x, e.y - G.y) < 1750).length > 11) return;
    const f =
      OUT.find(f => {
        const d = hyp(denMid(f).x - G.x, denMid(f).y - G.y);
        return d < 3600 && rnd() < 0.05;
      }) || (G.day > 3 && rnd() < 0.006 ? pick(OUT) : null);
    if (!f) return;
    const nq = nearNode(G.x, G.y),
      nc = nq.c + RI(-4, 4),
      nr = nq.r + RI(-4, 4);
    if (!okN(nc, nr)) return;
    const n = node(nc, nr),
      d = hyp(n.x - G.x, n.y - G.y);
    if (d < 700 || d > 1500 || FK.some(o => hyp(campOf(o).x - n.x, campOf(o).y - n.y) < 700)) return;
    const sq = uid++;
    for (let i = 0, k = RI(2, 3); i < k; i++) ents.push(mkMan(f, n.x + R(-35, 35), n.y + R(-35, 35), { sq }));
    if (f === 'raw' && (G.lvl || 1) > 5 && rnd() < 0.4)
      ents.push(mkRider(n.x, n.y, clamp(Math.floor(G.lvl / 6), 1, 6), { sq }));
  };
}
{
  const g0 = gunSound;
  gunSound = (g, v, far) => {
    if (g.k !== 'xbow') return g0(g, v, far);
    if (!AC || AC.state !== 'running' || !G.vol) return;
    const t = AC.currentTime;
    layerT(t, 190, 0.16, 0.28 * v, 'triangle', 70);
    layerN(t, 1500, 0.05, 0.3 * v);
    layerN(t + 0.02, 420, 0.12, 0.2 * v, 'lowpass');
  };
}
{
  const s0 = gunShape;
  gunShape = (Q, k, L, aim, rec, bob) => {
    if (k !== 'xbow') return s0(Q, k, L, aim, rec, bob);
    const a = smooth(0, 1, +aim || 0),
      u = 31 + bob + (10 - bob) * a,
      dz = -0.5 * (1 - a),
      r0 = 2 + a,
      p = (d, r = 0, h = 0) => Q(5 + d * (0.8 + 0.2 * a), r0 - d * 0.3 * (1 - a) + r, u + d * dz + h);
    tube([p(-6), p(6), p(20)], [2.4, 2, 1.6], '#6f4a2c', L, 2);
    tube(
      [p(13, -13, 1), p(18, -6, 1), p(20, 0, 1), p(18, 6, 1), p(13, 13, 1)],
      [0.9, 1.5, 1.8, 1.5, 0.9],
      '#4b4746',
      L,
      2.4
    );
    tube([p(13, -13, 1), p(4 + rec * 9, 0, 2), p(13, 13, 1)], [0.45, 0.45, 0.45], '#d9d0b8', L, 2.8);
    if (rec < 0.3 && RLP.arrow) tube([p(4, 0, 2.6), p(23, 0, 2.6)], [0.8, 0.5], '#c9a86a', L, 3);
    return [p(2, 0, -2), p(13, 0, -1.5)];
  };
}

/* ---------- old saves in a changed city ---------- */
function worldMoved(was = 6) {
  // the Detachables went up the hill, and every stash, car and tree after them has a new number: find each marked one again by where it lay
  G.wv = 9;
  if (G.neu) {
    delete G.neu;
    return;
  }
  if (was < 8)
    for (const k in OWN0) if (G.own[k] === 'pick' || (OWN0[k] === 'pick' && G.own[k] !== G.f)) G.own[k] = OWN0[k];
  for (const k of ['used', 'cars', 'metal', 'felled', 'shelf', 'sticks', 'rags', 'broken']) if (G[k]) G[k] = {};
  const L = chests.filter(c => !c.room && c.plate === undefined),
    near = (q, no) =>
      L.filter(c => !no.has(c.id)).sort((a, b) => hyp(a.x - q.x, a.y - q.y) - hyp(b.x - q.x, b.y - q.y))[0],
    got = new Set(),
    old = G.smark;
  G.smark = null;
  for (const m of G.marks || []) {
    const c = near(m, got),
      was = m.id;
    got.add(c.id);
    m.id = c.id;
    m.x = c.x;
    m.y = c.y;
    if (was === old) G.smark = c.id;
  }
  for (const t of G.tasks || [])
    if (t.t === 'find' && t.spot && !t.ok) {
      const c = near(t.spot, got);
      got.add(c.id);
      t.spot = { x: c.x, y: c.y, id: c.id };
    }
  for (let i = 0; i < 3; i++)
    if ((G.plates >> i) & 1) {
      const c = chests.find(c => c.plate === i);
      if (c) G.used[c.id] = 1;
    }
  const o = G.in ? G.in.gate : { x: G.x, y: G.y },
    p = { x: o.x, y: o.y };
  G.in = null;
  collide(p, 12);
  if (
    blockedAt(p.x, p.y) ||
    inBld(blockAt(p.x, p.y), p.x, p.y) ||
    hyp(p.x - o.x, p.y - o.y) > 40 ||
    solids.some(s => s.t === 'water' && p.x > s.x - 8 && p.x < s.x + s.w + 8 && p.y > s.y - 8 && p.y < s.y + s.h + 8)
  ) {
    const n = nearNode(o.x, o.y);
    Object.assign(p, node(n.c, n.r));
  }
  G.x = p.x;
  G.y = p.y;
  if (G.way?.mark !== undefined) G.way = null;
  G.rooms = {};
  G.fires = {};
  placeSnags();
  setTimeout(
    () =>
      note(
        was < 8
          ? `${was < 7 ? 'The Detachables live in Frear Park now. ' : ''}The Pickers have moved the Arcade up to Albia, and the Rawbone have gone east to the Gap. Stashes have been refilled.`
          : 'Buildings have grown, and you can walk up their stairs now. Stashes have been refilled.',
        9
      ),
    1600
  );
}
function worldFix() {
  if (G.wv === 9) return;
  if (G.wv >= 6) return worldMoved(G.wv);
  if (G.wv > 1) {
    G.wv = 9;
    const has = id => chests.some(c => c.id === id);
    G.marks = (G.marks || []).filter(m => has(m.id));
    G.smark = G.marks.some(m => m.id === G.smark) ? G.smark : null;
    for (const t of G.tasks || [])
      if (t.t === 'find' && t.spot && !t.ok && !has(t.spot.id)) {
        const c = chests
          .filter(c => !c.room && c.plate === undefined)
          .sort((a, b) => hyp(a.x - t.spot.x, a.y - t.spot.y) - hyp(b.x - t.spot.x, b.y - t.spot.y))[0];
        t.spot = { x: c.x, y: c.y, id: c.id };
      }
    if (G.in) {
      const r = ROOMS[G.in.r];
      if (r.b.dead || (r.b.f && r.w < 400)) {
        const p = G.in.gate;
        if (r.b.dead) {
          G.in = null;
          const n = nearNode(p.x, p.y);
          Object.assign(G, node(n.c, n.r));
        } else {
          G.x = r.down.x;
          G.y = r.down.y;
        }
      }
    } else {
      const p = { x: G.x, y: G.y };
      collide(p, 12);
      if (blockedAt(p.x, p.y) || hyp(p.x - G.x, p.y - G.y) > 40) {
        const n = nearNode(G.x, G.y);
        Object.assign(p, node(n.c, n.r));
      }
      G.x = p.x;
      G.y = p.y;
    }
    return;
  }
  G.wv = 9;
  G.houses ??= {};
  if (G.neu) {
    delete G.neu;
    return;
  }
  const o = G.in ? G.in.gate : { x: G.x, y: G.y };
  G.in = null;
  const p = { x: o.x, y: o.y };
  collide(p, 12);
  const bad =
    blockedAt(p.x, p.y) ||
    solids.some(s => s.t === 'water' && p.x > s.x - 8 && p.x < s.x + s.w + 8 && p.y > s.y - 8 && p.y < s.y + s.h + 8) ||
    hyp(p.x - o.x, p.y - o.y) > 60;
  if (bad) {
    const n = nearNode(o.x, o.y);
    Object.assign(p, node(n.c, n.r));
  }
  G.x = p.x;
  G.y = p.y;
  G.used = {};
  G.shelf = {};
  G.broken = {};
  G.cars = {};
  G.felled = {};
  G.sticks = {};
  G.rags = {};
  G.metal = {};
  G.rooms = {};
  G.fires = {};
  const L = chests.filter(c => !c.room && c.plate === undefined),
    near = (q, no) =>
      L.filter(c => !no.has(c.id)).sort((a, b) => hyp(a.x - q.x, a.y - q.y) - hyp(b.x - q.x, b.y - q.y))[0],
    no = new Set();
  for (const m of G.marks || []) {
    const c = near(m, no);
    no.add(c.id);
    if (G.way?.mark === m.id) G.way = null;
    m.id = c.id;
    m.x = c.x;
    m.y = c.y;
  }
  for (const t of G.tasks || [])
    if (t.t === 'find' && t.spot && !t.ok) {
      const c = near(t.spot, no);
      no.add(c.id);
      t.spot = { x: c.x, y: c.y, id: c.id };
    }
  if (G.stash?.length) {
    const C = ((G.chest ??= {})[G.f] ??= []);
    for (const i of G.stash) i.id ? C.push(i) : give(i.k, i.n, C);
    G.stash = [];
    G.movedStash = 1;
  }
  placeSnags();
  for (const f in G.boards) delete G.boards[f];
}
{
  let mv = false;
  startWorld.before(() => {
    mv = G.wv === 6 || G.wv === 7;
    worldFix();
  });
  startWorld.after(() => {
    if (mv)
      for (const c of [campOf('coll'), campOf('pick'), denMid('raw')]) {
        const clear = s => Math.abs(s.x - c.x) > 700 || Math.abs(s.y - c.y) > 520;
        G.snags = G.snags.filter(clear);
      }
    if (G.movedStash) {
      delete G.movedStash;
      setTimeout(
        () =>
          note(
            'The city has changed. Everything from your old room is in your chest, on the second floor of your base.',
            9
          ),
        1500
      );
    }
  });
}
{
  drawExtras.after((Q, vis) => {
    if (!G.in) {
      drawApproach(Q, vis);
      drawHouse(Q, vis);
    } else {
      const r = ROOMS[G.in.r];
      if (r.spots?.chest) {
        const [x, y] = r.spots.chest;
        Q.push([
          x + y,
          7,
          () => {
            const L = lit(x, y + 14).map(v => v * 1.2 + 0.1);
            cast('trunk', x, y, L) || kist(x, y, L);
          }
        ]);
      }
    }
  });
}
