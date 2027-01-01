// Slack Water: what is on the inside of a wall. Every room gets one wallpaper, and every stretch of it its own wear,
// its own window dressing and something different hanging there. A room deals from a shuffled deck, so nothing comes up
// twice until the deck runs out. The same building always gets the same walls.
// Coordinates inside a drawing: 0,0 is the top middle of the free space. It is about 44 wide and 30 high.
const wallKit = (g, r) => {
  const B = (x, y, a, b, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, a, b);
    },
    L = (c, lw, ...P) => {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      for (let i = 0; i < P.length; i += 2) i ? g.lineTo(P[i], P[i + 1]) : g.moveTo(P[i], P[i + 1]);
      g.stroke();
    },
    O = (x, y, a, c, lw, b = a) => {
      g.beginPath();
      g.ellipse(x, y, a, b, 0, 0, 7);
      if (lw) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.stroke();
      } else {
        g.fillStyle = c;
        g.fill();
      }
    },
    A = (x, y, a, t0, t1, c, lw) => {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.arc(x, y, a, t0, t1);
      g.stroke();
    },
    Y = (c, ...P) => {
      g.fillStyle = c;
      g.beginPath();
      for (let i = 0; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]);
      g.fill();
    },
    T = (s, x, y, c, px) => {
      g.fillStyle = c;
      g.font = `700 ${px}px Rokkitt, serif`;
      g.textAlign = 'center';
      g.fillText(s, x, y);
    },
    N = (a, b) => a + r() * (b - a),
    I = n => Math.floor(r() * n),
    P = (...a) => a[I(a.length)],
    // turned a little about a nail
    tilt = (x, y, a, fn) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      fn();
      g.restore();
    },
    lines = (x, y, a, n, d, c) => {
      for (let i = 0; i < n; i++) L(c, 0.8, x, y + i * d, x + a * N(0.55, 1), y + i * d);
    },
    // a sheet of paper, pinned
    sheet = (x, y, a, b, c, n = 0) => {
      B(x + 1, y + 1, a, b, '#0004');
      B(x, y, a, b, c);
      if (n) lines(x + 2, y + 3, a - 4, n, (b - 4) / n, '#4b463f');
      O(x + a / 2, y + 1, 0.8, '#8a2f26');
    };
  return { g, r, B, L, O, A, Y, T, N, I, P, tilt, lines, sheet };
};

/* ---------- pictures, and the frames they are in ---------- */
const WALLPIC = [
  // river and hills
  ({ B, Y, O, P, N }, x, y, a, b) => {
    B(x, y, a, b, P('#a9b6ae', '#c6a877', '#8c97a0'));
    O(x + a * N(0.2, 0.8), y + b * 0.25, b * 0.1, '#eadcae');
    Y(
      '#5f7058',
      x,
      y + b * 0.6,
      x + a * 0.3,
      y + b * 0.35,
      x + a * 0.65,
      y + b * 0.55,
      x + a,
      y + b * 0.4,
      x + a,
      y + b,
      x,
      y + b
    );
    B(x, y + b * 0.7, a, b * 0.3, '#4b6670');
  },
  // somebody's face
  ({ B, O, P }, x, y, a, b) => {
    B(x, y, a, b, P('#2b2a22', '#3a2622', '#26323a'));
    O(x + a / 2, y + b * 1.02, a * 0.36, P('#5a6b52', '#6b3a32', '#3f4a5a', '#8a7a52'), 0, b * 0.38);
    O(x + a / 2, y + b * 0.42, a * 0.15, '#c9a26b', 0, b * 0.19);
    O(x + a / 2, y + b * 0.29, a * 0.17, P('#2a1c14', '#8d8781', '#5a3a22'), 0, b * 0.1);
  },
  // a boat
  ({ B, Y }, x, y, a, b) => {
    B(x, y, a, b, '#b5b6a4');
    B(x, y + b * 0.68, a, b * 0.32, '#3f5a63');
    Y(
      '#4a2f22',
      x + a * 0.22,
      y + b * 0.62,
      x + a * 0.8,
      y + b * 0.62,
      x + a * 0.7,
      y + b * 0.8,
      x + a * 0.3,
      y + b * 0.8
    );
    Y('#e6dcc0', x + a * 0.5, y + b * 0.12, x + a * 0.5, y + b * 0.58, x + a * 0.76, y + b * 0.58);
    Y('#cbbf9f', x + a * 0.46, y + b * 0.2, x + a * 0.46, y + b * 0.58, x + a * 0.28, y + b * 0.58);
  },
  // flowers in a jug
  ({ B, O, L, P, N }, x, y, a, b) => {
    B(x, y, a, b, P('#4a4436', '#6a5a4a', '#39443f'));
    B(x + a * 0.4, y + b * 0.58, a * 0.2, b * 0.34, '#8fa0a0');
    for (let i = 0; i < 6; i++) {
      const u = x + a * N(0.22, 0.78),
        v = y + b * N(0.16, 0.48);
      L('#5f7a4a', 0.7, x + a / 2, y + b * 0.6, u, v);
      O(u, v, b * 0.075, P('#c9583a', '#d8b04a', '#d6cfc0', '#9a5a7a'));
    }
  },
  // the iron bridge
  ({ B, L }, x, y, a, b) => {
    B(x, y, a, b, '#c9b894');
    B(x, y + b * 0.72, a, b * 0.28, '#8a8468');
    L('#3f3a34', 1, x, y + b * 0.58, x + a, y + b * 0.58);
    for (let i = 0; i < 4; i++)
      L(
        '#3f3a34',
        0.7,
        x + (a * i) / 4,
        y + b * 0.58,
        x + (a * (i + 0.5)) / 4,
        y + b * 0.3,
        x + (a * (i + 1)) / 4,
        y + b * 0.58
      );
    L('#3f3a34', 0.8, x + a / 8, y + b * 0.3, x + a * 0.875, y + b * 0.3);
  },
  // a heron
  ({ B, L, O }, x, y, a, b) => {
    B(x, y, a, b, '#d3cdb4');
    O(x + a * 0.46, y + b * 0.52, a * 0.16, '#6f8288', 0, b * 0.13);
    L('#6f8288', 1.3, x + a * 0.56, y + b * 0.46, x + a * 0.6, y + b * 0.22, x + a * 0.76, y + b * 0.24);
    L('#4b4238', 0.8, x + a * 0.45, y + b * 0.6, x + a * 0.45, y + b * 0.92);
    L('#4b4238', 0.8, x + a * 0.52, y + b * 0.6, x + a * 0.56, y + b * 0.92);
  },
  // colored shapes
  ({ B, O, P, N }, x, y, a, b) => {
    B(x, y, a, b, '#cfc5ae');
    for (let i = 0; i < 4; i++) {
      const c = P('#a3422f', '#2f5d72', '#c9973a', '#3a3632');
      i % 2
        ? O(x + a * N(0.25, 0.75), y + b * N(0.3, 0.7), b * 0.16, c)
        : B(x + a * N(0, 0.6), y + b * N(0, 0.6), a * 0.36, b * 0.34, c);
    }
  },
  // a street of brick fronts
  ({ B, P }, x, y, a, b) => {
    B(x, y, a, b, '#9fa8a8');
    for (let i = 0; i < 4; i++) {
      const t = P(0.25, 0.35, 0.45);
      B(x + (a * i) / 4, y + b * t, a / 4, b * (1 - t), P('#7b4236', '#8a6a4c', '#5c3f3a', '#77706a'));
      B(x + a * (i / 4 + 0.09), y + b * (t + 0.12), a * 0.08, b * 0.14, '#e0c98a');
    }
  }
];
function wallFrame(k, x, y, a, b, n = k.I(WALLPIC.length)) {
  const { g, B, L, P, r } = k;
  B(x + 1.5, y + 2, a, b, '#0005');
  B(x, y, a, b, P('#b08a34', '#5a3a22', '#2a2421', '#8f8472', '#7a4a2a', '#c4b794'));
  B(x, y, a, 0.8, '#fff3');
  const m = P(1.6, 2, 3),
    u = a - m * 2,
    v = b - m * 2;
  g.save();
  g.beginPath();
  g.rect(x + m, y + m, u, v);
  g.clip();
  WALLPIC[n](k, x + m, y + m, u, v);
  if (r() < 0.25) L('#f4f0e088', 0.6, x + m, y + b * 0.3, x + a * 0.5, y + b * 0.55, x + a * 0.4, y + b); // cracked glass
  g.restore();
}

/* ---------- things on walls ---------- */
const HANG = {
  bare() {},
  /* anywhere people lived */
  picture(k) {
    const a = k.N(24, 34);
    wallFrame(k, -a / 2, k.N(3, 6), a, k.N(18, 22));
  },
  tallpic(k) {
    wallFrame(k, -9, 2, 18, 25, k.P(1, 3, 5));
  },
  pair(k) {
    const n = k.I(WALLPIC.length);
    wallFrame(k, -20, 4, 17, 20, n);
    wallFrame(k, 3, k.N(4, 8), 19, 14, (n + 3) % WALLPIC.length);
  },
  gallery(k) {
    const n = k.I(WALLPIC.length);
    [
      [-21, 3, 12, 14],
      [-7, 6, 16, 11],
      [11, 2, 10, 13],
      [-16, 19, 11, 8],
      [-3, 19, 9, 9],
      [8, 17, 13, 10]
    ].forEach((q, i) => (i < 4 || k.r() < 0.6) && wallFrame(k, ...q, (n + i * 3) % WALLPIC.length));
  },
  crooked(k) {
    k.O(0, 2, 0.9, '#2a2421');
    k.tilt(0, 2, k.P(-1, 1) * k.N(0.16, 0.34), () => wallFrame(k, -12, 2, 24, 18));
  },
  ghost(k) {
    // where a picture hung for years
    const a = k.N(18, 28);
    k.B(-a / 2, 5, a, 19, '#e8dcc01f');
    k.g.strokeStyle = '#1a14103a';
    k.g.lineWidth = 1.2;
    k.g.strokeRect(-a / 2, 5, a, 19);
    k.O(0, 4, 1, '#1c1715');
    k.L('#1c171588', 0.6, 0, 4, 1, 8);
  },
  mirror(k) {
    k.O(1, 15.5, 10, '#0005', 0, 13);
    k.O(0, 14, 10, k.P('#8a6236', '#b08a34', '#4a3a30'), 0, 13);
    k.O(0, 14, 8, '#7d9096', 0, 11);
    k.Y('#c6d4d555', -5, 20, 3, 5, 6, 8, -2, 23);
    if (k.r() < 0.5) k.L('#eef3f3aa', 0.6, 3, 4, 0, 13, 5, 17, 1, 25);
  },
  clock(k) {
    const a = k.r() * 6.28,
      b = k.r() * 6.28,
      c = k.P('#3a2a1e', '#2b3234', '#7a3a2c');
    k.O(1, 15, 10, '#0005');
    k.O(0, 14, 10, c);
    k.O(0, 14, 8, '#d9d2ba');
    for (let i = 0; i < 12; i++) k.O(Math.cos(i * 0.5236) * 6.6, 14 + Math.sin(i * 0.5236) * 6.6, 0.5, '#3a342c');
    k.L('#1d1a17', 1.2, 0, 14, Math.cos(a) * 4, 14 + Math.sin(a) * 4);
    k.L('#1d1a17', 0.8, 0, 14, Math.cos(b) * 6, 14 + Math.sin(b) * 6);
  },
  jars(k) {
    for (const y of [12, 26]) {
      k.B(-21, y + 2, 42, 2, '#0004');
      k.B(-21, y, 42, 2.2, '#6a4c34');
      for (let x = -19; x < 17; x += k.N(5, 8)) {
        const b = k.N(5, 9);
        if (k.r() < 0.2) continue;
        k.B(x, y - b, 4, b, k.P('#8fa39a', '#a8702f', '#6b2f27', '#5f7a4a', '#b9b09a', '#3f5a63'));
        k.B(x, y - b, 4, 1.4, '#2f2a26');
      }
    }
  },
  books(k) {
    k.B(-20, 2, 40, 27, '#2e2018');
    for (const y of [14, 27]) {
      for (let x = -18; x < 15; ) {
        const a = k.N(2, 4),
          b = k.N(7, 10);
        if (k.r() < 0.86)
          k.B(x, y - b, a - 0.4, b, k.P('#7a3a2c', '#3f5a5a', '#8f7a4a', '#4a4058', '#c4b794', '#35503a'));
        x += a;
      }
      k.B(-19, y, 38, 1.6, '#5d432f');
    }
  },
  hooks(k) {
    k.B(-20, 4, 40, 3, '#5a4030');
    for (let x = -16, i = 0; x < 20; x += 11, i++) {
      k.O(x, 7, 1, '#b9b09a');
      const q = k.r(),
        c = k.P('#4a4a3a', '#5a3530', '#38444a', '#6b5a3e');
      if (q < 0.45) {
        k.Y(c, x - 2, 7, x + 2, 7, x + 5, 12, x + 4.4, 27, x - 4.4, 27, x - 5, 12);
        k.L('#0005', 0.8, x, 10, x, 27);
      } else if (q < 0.65) {
        k.O(x, 11, 5, c, 0, 2);
        k.O(x, 9.6, 3, c, 0, 3);
      } else if (q < 0.8) k.L('#8a7a5e', 1.4, x, 7, x - 2, 15, x, 23, x + 2, 15, x, 7);
    }
  },
  calendar(k) {
    k.sheet(-9, 3, 18, 24, '#d8cfb4');
    k.B(-8, 4, 16, 9, k.P('#6f8a8c', '#a8763f', '#5f7a4a'));
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) k.B(-7 + i * 2.5, 15 + j * 2.8, 1.5, 1.6, k.r() < 0.5 ? '#a3322a' : '#8a8270');
  },
  sampler(k) {
    k.B(-13, 4, 26, 21, '#6a4a30');
    k.B(-11, 6, 22, 17, '#ddd2b4');
    for (let i = 0; i < 9; i++) k.O(-9 + i * 2.25, 8, 0.7, i % 2 ? '#a3422f' : '#4f6b4a');
    k.T('HOME', 0, 17, '#7a3a2c', 7);
    k.L('#4f6b4a', 0.9, -8, 20, 8, 20);
  },
  drawings(k) {
    for (const [x, y] of [
      [-20, 6],
      [-6, 13],
      [8, 5]
    ])
      k.tilt(x, y, k.N(-0.14, 0.14), () => {
        k.sheet(0, 0, 12, 14, '#e2dcc8');
        const c = k.P('#a3322a', '#2f5d8a', '#4f7a3a', '#b0762a');
        k.r() < 0.5
          ? (k.O(6, 5, 1.8, c, 0.9),
            k.L(c, 0.9, 6, 7, 6, 10, 4, 13),
            k.L(c, 0.9, 3, 8, 9, 8),
            k.L(c, 0.9, 6, 10, 8, 13))
          : (k.L(c, 0.9, 3, 12, 3, 7, 6, 4, 9, 7, 9, 12, 3, 12), k.O(10, 3, 1.3, '#d8a83a'));
      });
  },
  quilt(k) {
    k.B(-21, 3, 42, 2, '#5a4030');
    const C = [k.P('#7a3a2c', '#3f5a5a'), k.P('#c4b794', '#a8884a'), k.P('#4a4058', '#5f6b42')];
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) {
        const x = -18 + i * 6,
          y = 5 + j * 6;
        k.B(x, y, 6, 6, C[(i + j) % 3]);
        k.Y(C[(i + j + 1) % 3], x, y, x + 6, y, x, y + 6);
      }
  },
  plates(k) {
    const c = k.P('#4f6f8a', '#7a3a2c', '#5f7a4a');
    [
      [-14, 10, 6],
      [0, 7, 5],
      [13, 11, 6],
      [-4, 21, 5.5],
      [9, 23, 4]
    ].forEach(([x, y, a]) => {
      if (k.r() < 0.15) return k.O(x, y - a + 1, 0.8, '#1c1715');
      k.O(x + 0.8, y + 1, a, '#0004');
      k.O(x, y, a, '#d5cfbf');
      k.O(x, y, a * 0.7, c, 0.9);
      k.O(x, y, a * 0.25, c);
    });
  },
  sconce(k) {
    k.B(-3, 10, 6, 12, '#8a6a34');
    k.L('#8a6a34', 1.6, 0, 19, 0, 22, -7, 22, -7, 17);
    k.L('#8a6a34', 1.6, 0, 22, 7, 22, 7, 17);
    for (const x of [-7, 7]) {
      k.Y('#c9b88f', x - 2, 9, x + 2, 9, x + 4, 16, x - 4, 16);
      k.O(x, 6, 5, '#0c080644', 0, 4);
    }
  },
  phone(k) {
    const c = k.P('#1f1d1c', '#7a3a2c', '#a89a72');
    k.B(-5, 5, 12, 17, '#0005');
    k.B(-6, 4, 12, 17, c);
    k.O(0, 14, 3.6, '#cfc7b3', 1.4);
    k.B(-8, 3, 16, 3.4, c);
    k.r() < 0.5 ? k.L(c, 0.9, -6, 20, -9, 24, -6, 27, -8, 30) : k.L(c, 0.9, -6, 20, -4, 25, 2, 26, 8, 22);
  },
  growth(k) {
    // a child, measured
    k.L('#d8cfb4', 0.9, 0, 2, 0, 31);
    for (let y = 29, i = 0; y > 4; y -= k.N(2, 5), i++) {
      k.L('#d8cfb4', 0.9, -4, y, 4, y);
      k.L('#d8cfb499', 0.7, 6, y, 6 + k.N(4, 10), y - 0.6);
    }
  },
  string(k) {
    k.L('#b9ac8c', 0.8, -22, 5, -11, 9, 0, 10, 11, 9, 22, 5);
    for (let x = -18, i = 0; x < 16; x += 9, i++) {
      if (k.r() < 0.15) continue;
      const y = 9 - Math.abs(x) * 0.13;
      k.tilt(x, y, k.N(-0.1, 0.1), () => {
        k.B(0, 0, 7, 9, '#d9d2ba');
        k.B(1, 1, 5, 5.4, k.P('#4f5a58', '#7a6a4c', '#5a4038', '#8a8f86'));
        k.B(2.6, -1.2, 1.8, 2.6, '#6a4c34');
      });
    }
  },
  antlers(k) {
    k.Y('#5a3a22', -5, 14, 5, 14, 4, 24, 0, 27, -4, 24);
    for (const s of [-1, 1]) {
      k.L('#cdbd98', 1.8, s * 2, 17, s * 8, 13, s * 11, 4);
      k.L('#cdbd98', 1.3, s * 8, 13, s * 15, 9);
      k.L('#cdbd98', 1.2, s * 5, 15, s * 5, 7);
    }
  },
  cupboard(k) {
    k.B(-16, 4, 34, 24, '#0005');
    k.B(-17, 3, 34, 24, k.P('#6a5a40', '#54605a', '#7a6a52'));
    const o = k.r() < 0.5;
    k.B(-15, 5, 14.4, 20, '#0002');
    k.B(0.6, 5, 14.4, 20, o ? '#16110e' : '#0002');
    if (o) {
      k.B(1.6, 14, 12, 1, '#6a4c34');
      k.B(3, 9, 3, 5, '#a8702f');
      k.B(9, 18, 4, 6, '#8fa39a');
    }
    k.O(-3, 15, 0.9, '#cdbd98');
  },
  fan(k) {
    const c = k.P('#a3422f', '#3f6a66', '#c9a24a');
    for (let i = 0; i < 9; i++) {
      const a = 3.34 + i * 0.35;
      k.Y(
        i % 2 ? c : '#d8cba4',
        0,
        25,
        Math.cos(a) * 20,
        25 + Math.sin(a) * 20,
        Math.cos(a + 0.35) * 20,
        25 + Math.sin(a + 0.35) * 20
      );
    }
    k.O(0, 25, 2, '#3a2a1e');
  },
  /* wear: the wall itself is what you look at */
  crack(k) {
    let x = k.N(-12, 12),
      y = -4;
    const Q = [x, y];
    while (y < 30) Q.push((x += k.N(-6, 6)), (y += k.N(3, 6)));
    k.L('#0c0908aa', 1.5, ...Q);
    k.L('#e8dcc022', 0.7, ...Q.map((v, i) => v + (i % 2 ? 0.5 : 1)));
    k.L('#0c090888', 0.9, Q[4], Q[5], Q[4] + k.N(6, 14), Q[5] + 5, Q[4] + k.N(8, 20), Q[5] + 12);
  },
  lath(k) {
    // plaster gone, slats showing
    const { g, N } = k,
      x = N(-7, 7),
      P = Array.from({ length: 11 }, (_, i) => [
        x + Math.cos(i * 0.571) * N(10, 17),
        14 + Math.sin(i * 0.571) * N(8, 14)
      ]);
    k.Y('#a89d88', ...P.flatMap(([a, b]) => [x + (a - x) * 1.14, 14 + (b - 14) * 1.14]));
    g.save();
    g.beginPath();
    for (const q of P) g.lineTo(...q);
    g.clip();
    k.B(-30, -4, 60, 40, '#17100c');
    for (let y = 0; y < 30; y += 4) k.B(-30, y + N(-0.4, 0.4), 60, 2.6, k.P('#6b5238', '#7a6044', '#5c4630'));
    g.restore();
  },
  bricks(k) {
    const { B, N, P } = k,
      x = N(-10, 4);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 3; i++)
        if (k.r() < 0.8)
          B(x - 12 + i * 8.6 + (j % 2) * 4, 3 + j * 4.6, 8, 4, P('#7b4236', '#6a3a30', '#8a5040', '#5c3a34'));
  },
  peel(k) {
    for (let i = 0; i < 3; i++) {
      const x = -17 + i * 13 + k.N(-3, 3),
        a = k.N(5, 9),
        b = k.N(12, 26);
      k.Y('#9a8f7a', x, -3, x + a, -3, x + a - 1, b - 3, x + 1, b);
      k.Y('#d3c7a8', x + 1, b, x + a - 1, b - 3, x + a, b - 0.6, x + 1.6, b + 2.4);
      k.L('#0007', 0.8, x + 1.6, b + 2.6, x + a, b - 0.4);
    }
  },
  stain(k) {
    const x = k.N(-10, 10);
    for (let i = 3; i > 0; i--) k.O(x, 2, 5 + i * 5, '#2a1c1030', 0, 3 + i * 6);
    k.O(x, 2, 20, '#3a281838', 1, 21);
    for (let i = 0; i < 4; i++) k.B(x - 9 + i * 5, 6, 1.4, k.N(8, 24), '#1f150d44');
  },
  bullets(k) {
    for (let i = 0; i < 8; i++) {
      const x = -19 + i * 5 + k.N(-2, 2),
        y = 13 + k.N(-7, 8);
      k.O(x, y, k.N(1.8, 3), '#b5aa9466');
      k.O(x, y, 1.1, '#0b0908');
    }
  },
  tally(k) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        if (j === 2 && i > k.N(0, 2)) break;
        const x = -18 + i * 13,
          y = 4 + j * 9;
        for (let n = 0; n < 4; n++) k.L('#d8d0bccc', 0.9, x + n * 2.2, y, x + n * 2.2 + 0.4, y + 6);
        k.L('#d8d0bccc', 0.9, x - 1, y + 5, x + 8, y + 1);
      }
  },
  scrawl(k) {
    const c = k.P('#d8d0bccc', '#a33a2acc', '#1b1715cc');
    k.tilt(0, 16, k.N(-0.1, 0.1), () => {
      k.T(k.P('STAY IN', 'NOT YET', 'IT HUMS', 'NO WAY UP', 'WE LEFT', '3 DAYS'), 0, 2, c, 10);
      k.L(c, 1, -18, 5, k.N(0, 18), 6);
    });
  },
  /* shops and works */
  prices(k) {
    k.B(-19, 3, 38, 25, '#4a3524');
    k.B(-17, 5, 34, 21, '#22302a');
    for (let i = 0; i < 4; i++) {
      k.L('#d8d4c0', 0.9, -14, 9 + i * 4.6, -14 + k.N(8, 17), 9 + i * 4.6);
      k.L('#d8c48a', 0.9, 9, 9 + i * 4.6, 14, 9 + i * 4.6);
    }
  },
  poster(k) {
    const c = k.P('#a3422f', '#2f5d72', '#c9973a', '#4f6b4a');
    k.sheet(-11, 2, 22, 27, '#d6cba9');
    k.B(-9, 4, 18, 14, c);
    k.r() < 0.5
      ? (k.O(0, 11, 5, '#e6dcc0'), k.O(0, 11, 2.6, c))
      : (k.B(-2, 7, 4, 10, '#e6dcc0'), k.B(-1, 5, 2, 3, '#e6dcc0'));
    k.L('#3a342c', 1.5, -7, 21.5, 7, 21.5);
    k.L('#3a342c', 0.8, -6, 25, 5, 25);
    if (k.r() < 0.5) k.Y('#8b8171', 11, 29, 11, 20, 3, 29);
  },
  enamel(k) {
    const c = k.P('#2f4a63', '#7a2f26', '#35503a');
    k.B(-19, 7, 40, 16, '#0005');
    k.B(-20, 6, 40, 16, c);
    k.g.strokeStyle = '#d9d2ba';
    k.g.lineWidth = 1;
    k.g.strokeRect(-18.4, 7.6, 36.8, 12.8);
    k.T(k.P('COLLARS', 'SOAP', 'TOBACCO', 'BREAD', 'STOVES', 'CIDER'), 0, 17.4, '#e6dfc8', 7);
    k.O(k.N(-16, 16), 20, 2.6, '#5a3320aa');
  },
  notices(k) {
    k.B(-20, 3, 40, 26, '#6a4c34');
    k.B(-18.4, 4.6, 36.8, 22.8, '#a08358');
    for (const [x, y] of [
      [-16, 6],
      [-4, 9],
      [7, 6],
      [-13, 17],
      [5, 17]
    ])
      if (k.r() < 0.8)
        k.tilt(x, y, k.N(-0.1, 0.1), () => k.sheet(0, 0, k.N(7, 10), 9, k.P('#e2dcc8', '#d8c48a', '#c4d0cc'), 3));
  },
  pegs(k) {
    // tools on a board, with the outline of the ones that walked off
    k.B(-21, 2, 42, 27, '#6b5840');
    for (let y = 5; y < 28; y += 5) for (let x = -18; x < 20; x += 5) k.O(x, y, 0.5, '#2a2018');
    const t = k.I(5);
    for (let i = 0; i < 4; i++) {
      const x = -16 + i * 10.5,
        c = k.r() < 0.25 ? '#d8cfb455' : '#9aa0a2',
        w = c === '#9aa0a2' ? '#8a5a34' : c;
      const n = (t + i) % 5;
      if (n === 0) k.B(x - 1, 9, 2.4, 16, w), k.B(x - 4, 6, 9, 4.4, c);
      if (n === 1) k.L(c, 2.4, x, 10, x, 25), k.A(x, 8, 2.8, 2.3, 7.1, c, 2);
      if (n === 2) k.Y(c, x - 3, 11, x + 3, 11, x + 1, 26), k.B(x - 3, 5, 6, 6, w);
      if (n === 3)
        k.L(c, 1.4, x - 3, 6, x + 2, 16),
          k.L(c, 1.4, x + 3, 6, x - 2, 16),
          k.L(w, 2, x - 2, 16, x - 3, 25),
          k.L(w, 2, x + 2, 16, x + 3, 25);
      if (n === 4) k.L(c, 1.2, x, 5, x, 16), k.B(x - 1.8, 16, 3.6, 9, w === c ? c : '#a3422f');
    }
  },
  pipes(k) {
    const c = k.P('#6f6a60', '#7a4a34', '#55615f');
    for (const [y, a] of [
      [6, 4],
      [13, 3]
    ]) {
      k.B(-40, y + 1.5, 80, a, '#0005');
      k.B(-40, y, 80, a, c);
      k.B(-40, y, 80, 1, '#fff3');
      for (const x of [-18, 14]) k.B(x, y - 1, 3, a + 2, '#3a3632');
    }
    k.B(2, 13, 3, 30, c);
    k.O(3.5, 21, 5, '#a3322a', 1.8);
    k.L('#a3322a', 1.2, -1.5, 21, 8.5, 21);
  },
  gauges(k) {
    k.B(-30, 23, 60, 2.6, '#55615f');
    for (const x of [-12, 9]) {
      const q = k.N(2.4, 6.8),
        a = k.N(6, 8);
      k.B(x - 1, 15, 2, 9, '#55615f');
      k.O(x, 12, a, '#8a6a34');
      k.O(x, 12, a - 1.6, '#d9d6c6');
      k.L('#a3322a', 1.2, x, 12, x + Math.cos(q) * (a - 3), 12 + Math.sin(q) * (a - 3));
    }
  },
  fuses(k) {
    k.B(-10, 4, 21, 24, '#0005');
    k.B(-11, 3, 21, 24, '#5a625f');
    k.B(-9, 5, 17, 20, '#242827');
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 2; i++) k.B(-7 + i * 7.5, 7 + j * 6, 5, 3.6, k.P('#a8a08a', '#8a2f26', '#3a3f3e'));
    k.L('#1c1a19', 2, -4, 3, -4, -6);
    k.L('#1c1a19', 1.4, 5, 27, 7, 32, 15, 30);
  },
  safety(k) {
    k.Y('#1f1b14', 0, 3, 14, 27, -14, 27);
    k.Y('#c9a23a', 0, 6, 11.5, 25.5, -11.5, 25.5);
    k.B(-1.2, 12, 2.6, 7.4, '#1f1b14');
    k.O(0, 22.4, 1.4, '#1f1b14');
  },
  rope(k) {
    k.O(0, 5, 1.3, '#2a2421');
    for (let i = 0; i < 4; i++) k.O(k.N(-0.8, 0.8), 15, 6 + i * 1.2, k.P('#a08a5e', '#8a744c', '#b59c6a'), 1.3, 9 + i);
    k.L('#a08a5e', 1.5, 5, 24, 9, 31);
  },
  chalk(k) {
    k.B(-22, 3, 44, 25, '#5d432f');
    k.B(-20, 5, 40, 20, '#27342e');
    const c = '#d8d8ccbb';
    const q = k.I(3);
    if (q === 0) for (let i = 0; i < 4; i++) k.L(c, 0.9, -17, 9 + i * 4, -17 + k.N(14, 32), 9 + i * 4);
    if (q === 1)
      k.L(c, 0.9, -15, 22, -15, 8), k.L(c, 0.9, -15, 22, 14, 22), k.L('#d8a83abb', 1, -14, 20, -6, 16, 2, 18, 12, 8);
    if (q === 2)
      k.O(-8, 15, 6, c, 0.9),
        k.L(c, 0.9, -8, 15, 4, 9, 4, 21, -8, 15),
        k.L(c, 0.9, 8, 10, 16, 10),
        k.L(c, 0.9, 8, 14, 14, 14);
    k.O(k.N(-6, 10), 18, 7, '#d8d8cc14', 0, 3);
    k.B(-20, 26, 40, 2, '#7a5a3e');
    k.B(6, 25, 4, 1.4, '#e6e2d4');
  },
  blueprint(k) {
    k.sheet(-20, 4, 40, 23, '#2f4d6b');
    const c = '#c9dbe6aa';
    k.g.strokeStyle = c;
    k.g.lineWidth = 0.8;
    k.g.strokeRect(-17, 8, k.N(12, 18), 12);
    k.O(9, 14, 6, c, 0.8);
    k.L(c, 0.7, 9, 6, 9, 22);
    k.L(c, 0.7, 1, 14, 17, 14);
    k.L(c, 0.7, -17, 23, 3, 23);
  },
  keys(k) {
    k.B(-16, 4, 32, 22, '#4a3524');
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 5; i++) {
        const x = -12 + i * 6,
          y = 8 + j * 9;
        k.O(x, y, 0.7, '#b9b09a');
        if (k.r() < 0.65) k.O(x, y + 2, 1.3, '#b08a34', 0.8), k.L('#b08a34', 1, x, y + 3, x, y + 7);
      }
  },
  /* learning */
  diplomas(k) {
    for (const [x, y, a] of [
      [-21, 4, 20],
      [3, 8, 17]
    ]) {
      k.B(x, y, a, 15, '#2a2019');
      k.B(x + 1.6, y + 1.6, a - 3.2, 11.8, '#ded4b6');
      k.L('#3a342c', 1, x + 5, y + 4.4, x + a - 5, y + 4.4);
      k.lines(x + 4, y + 7, a - 8, 2, 2, '#8a8270');
      k.O(x + a - 5, y + 11, 1.5, '#a3322a');
    }
  },
  map(k) {
    k.sheet(-19, 3, 38, 25, k.P('#cdbf9a', '#c6c9ae', '#d2c4a8'));
    k.L('#4f7f8a', 2.2, k.N(-10, -4), 4, -3, 12, -8, 19, -2, 27);
    for (let i = 0; i < 4; i++) k.L('#8a7a5a', 0.7, -18, 7 + i * 6, 18, 5 + i * 6.4);
    for (let i = 0; i < 3; i++) k.O(k.N(-14, 15), k.N(7, 24), 1.4, '#a3322a');
  },
  specimens(k) {
    k.B(-19, 4, 38, 22, '#3a2a1e');
    k.B(-17, 6, 34, 18, '#d6cdb2');
    for (let i = 0; i < 6; i++) {
      const x = -13 + (i % 3) * 13,
        y = i < 3 ? 11 : 20,
        c = k.P('#7a4a2a', '#3f5a72', '#8a7a2a', '#4a4038');
      k.Y(c, x, y, x - 4.4, y - 3, x - 3.4, y + 2.4);
      k.Y(c, x, y, x + 4.4, y - 3, x + 3.4, y + 2.4);
      k.L('#1d1a17', 0.8, x, y - 2.4, x, y + 2.4);
    }
  },
  /* River Street Pickers: odd objects, kept because they shine */
  masks(k) {
    for (const [x, y, c] of [
      [-13, 13, '#b08a34'],
      [1, 11, '#8a3a2c'],
      [14, 15, '#cfc7b3']
    ]) {
      k.O(x, y, 5, c, 0, 7.4);
      k.O(x - 1.9, y - 1, 1.1, '#15110e');
      k.O(x + 1.9, y - 1, 1.1, '#15110e');
      k.L('#15110e', 0.9, x - 0.3, y - 0.4, x, y + 1.6); // a long nose and a slot of a mouth
      k.L('#15110e', 1, x - k.N(1.2, 2), y + 4, x + 1.5, y + k.N(3.6, 4.6));
      k.L('#0004', 0.7, x + k.N(-3, 3), y - 6, x + k.N(-3, 3), y + k.N(-2, 2));
    }
  },
  fiddle(k) {
    k.tilt(0, 15, 0.3, () => {
      k.O(0, 7, 5.4, '#7a3f20', 0, 5);
      k.O(0, 0, 4.4, '#8a4a26', 0, 4);
      k.B(-3, 1, 6, 5, '#7a3f20');
      k.B(-0.9, -14, 1.8, 20, '#241812');
      k.L('#d8cfb4', 0.4, 0, -13, 0, 9);
    });
    k.L('#5a3a22', 1, 13, 4, 16, 28);
  },
  frames(k) {
    // empty ones, waiting for a picture
    for (const [x, y, a, b, c] of [
      [-20, 4, 18, 22, '#b08a34'],
      [-3, 9, 12, 14, '#8f8472'],
      [12, 3, 10, 24, '#7a4a2a']
    ]) {
      k.g.lineWidth = 2.2;
      k.g.strokeStyle = '#0005';
      k.g.strokeRect(x + 1, y + 1.4, a, b);
      k.g.strokeStyle = c;
      k.g.strokeRect(x, y, a, b);
    }
  },
  clocks(k) {
    for (const [x, y, a] of [
      [-14, 11, 7],
      [3, 8, 5],
      [14, 17, 6.4],
      [-2, 22, 5]
    ]) {
      const q = k.r() * 6.28;
      k.O(x, y, a, k.P('#b08a34', '#5a3a22', '#8f8472'));
      k.O(x, y, a - 1.5, '#ded4b6');
      k.L('#1d1a17', 0.9, x + Math.cos(q) * (a - 2.4), y + Math.sin(q) * (a - 2.4), x, y, x, y - a + 3);
    }
  },
  /* Lockkeepers: the river, measured */
  ring(k) {
    k.O(0.8, 16, 9, '#0005', 4.4);
    k.O(0, 15, 9, '#d6cdb8', 4.4);
    for (let i = 0; i < 4; i++) k.A(0, 15, 9, i * 1.571 + 0.5, i * 1.571 + 1.05, '#a3322a', 4.4);
  },
  tides(k) {
    k.sheet(-16, 3, 32, 25, '#d6cfb4');
    k.L('#4b5553', 0.7, -13, 22, 13, 22);
    k.L('#2f5d72', 1.2, ...Array.from({ length: 28 }, (_, i) => (i % 2 ? 13 + Math.sin(i * 0.55) * 5 : -13 + i)));
    k.lines(-13, 25, 24, 1, 1, '#4b5553');
  },
  oars(k) {
    for (const s of [-1, 1]) {
      k.L('#8a6a44', 1.8, s * 18, 28, s * -11, 7);
      k.L('#b9c7a5', 4.4, s * -11, 7, s * -18, 2);
    }
    k.O(0, 15, 2, '#3b4648');
  },
  marks(k) {
    // how high the water came, and when
    for (let i = 0; i < 4; i++) {
      const y = 6 + i * 6 + k.N(-1, 1);
      k.L('#c9d3cf', 1, -14, y, 6, y);
      k.T(String(1857 + k.I(160)), 14, y + 2, '#c9d3cf', 5.5);
    }
  },
  lantern(k) {
    k.L('#3b4648', 1.6, -4, 2, 5, 2, 5, 6);
    k.B(0, 7, 10, 3, '#3b4648');
    k.B(1, 10, 8, 11, '#9ab7b0');
    k.O(5, 16, 2.2, '#e8c47a');
    k.B(0, 21, 10, 3, '#3b4648');
    k.L('#3b4648', 0.8, 1, 10, 1, 21);
    k.L('#3b4648', 0.8, 9, 10, 9, 21);
  },
  log(k) {
    for (const x of [-18, 2]) k.sheet(x, k.N(3, 6), 16, 21, '#d6cfb4', 6);
  },
  /* Ninth Cordon: orders */
  nine(k) {
    k.T('9', 0, 24, '#d8d4b8cc', 28);
  },
  orders(k) {
    for (let i = 0; i < 4; i++)
      k.sheet(-21 + i * 11, 4 + (i % 2) * 2, 9, k.N(12, 18), i === 2 ? '#c9a23a' : '#d8d4b8', 4);
  },
  helmets(k) {
    k.B(-21, 5, 42, 2.4, '#8a7a5a');
    for (const x of [-13, 1, 15]) {
      if (k.r() < 0.2) {
        k.O(x, 8, 0.9, '#a8882c');
        continue;
      }
      k.Y('#7d8460', x - 6, 15, x - 5, 10, x, 8, x + 5, 10, x + 6, 15);
      k.L('#2c3220', 1.2, x - 7, 15, x + 7, 15);
      k.L('#2c3220', 0.7, x - 4, 15, x, 21, x + 4, 15);
    }
  },
  target(k) {
    k.sheet(-12, 2, 24, 27, '#d8d0b4');
    for (const [a, c] of [
      [10, '#2b2a26'],
      [7.5, '#d8d0b4'],
      [5, '#2b2a26'],
      [2.4, '#a3322a']
    ])
      k.O(0, 15, a, c);
    for (let i = 0; i < 6; i++) k.O(k.N(-8, 8), k.N(7, 24), 0.9, '#0b0908');
  },
  flag(k) {
    k.L('#5a4a30', 1.6, -19, 2, -19, 30);
    k.Y('#3f4a2c', -18, 4, -4, 6, 6, 3, 19, 6, 19, 23, 6, 20, -4, 23, -18, 21);
    k.Y('#a8882c', -18, 10, -4, 12, 6, 9, 19, 12, 19, 16, 6, 13, -4, 16, -18, 14);
  },
  radioset(k) {
    k.B(-14, 8, 30, 18, '#0006');
    k.B(-15, 7, 30, 18, '#6d7352');
    k.B(-13, 9, 12, 9, '#1c211a');
    for (let i = 0; i < 4; i++) k.L('#6a7358', 0.8, -12, 11 + i * 2, -2, 11 + i * 2);
    for (const [x, y] of [
      [4, 12],
      [11, 12],
      [7.5, 20]
    ])
      k.O(x, y, 2.2, '#a8a288');
    k.L('#1c211a', 1, 12, 7, 17, -2);
  },
  stencil(k) {
    k.T(k.P('KEEP LEFT', 'NO LIGHT', 'POST 4', 'HOLD', 'MASKS ON'), 0, 15, '#d8d4b8aa', 9);
    k.Y('#d8d4b8aa', -14, 20, 8, 20, 8, 17, 16, 22, 8, 27, 8, 24, -14, 24);
  },
  /* Hill Survey: working it out */
  graph(k) {
    k.B(-21, 2, 42, 25, '#d9dde0');
    k.B(-21, 26, 42, 2.5, '#8d9196');
    k.L('#8f7fc0', 1.5, -17, 21, -9, k.N(10, 18), -2, k.N(8, 18), 6, k.N(6, 14), 16, k.N(4, 9));
    k.L('#3a3d46', 1, -17, 6, -17, 23, 17, 23);
  },
  formula(k) {
    k.B(-21, 2, 42, 25, '#d9dde0');
    k.B(-21, 26, 42, 2.5, '#8d9196');
    k.O(-9, 14, 6, '#a3322a', 1.3);
    k.O(4, 11, 4, '#2f5d8a', 1.3);
    k.L('#3a3d46', 1, -3, 14, 0, 12);
    k.lines(9, 7, 9, 4, 4, '#3a3d46');
  },
  elements(k) {
    k.sheet(-21, 4, 42, 23, '#e0e0da');
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 13; i++)
        if (j > 2 || i < 2 || i > 8 - j * 2)
          k.B(-19 + i * 3, 7 + j * 3.6, 2.4, 2.9, ['#8f7fc0', '#5f8a8a', '#c9973a', '#a3625a'][(i + j * 2) % 4]);
  },
  stars(k) {
    k.sheet(-17, 3, 34, 25, '#1f2438');
    k.O(0, 15.5, 10.5, '#7f86b0', 0.7);
    k.O(0, 15.5, 6, '#7f86b0', 0.5);
    let p;
    for (let i = 0; i < 9; i++) {
      const q = [k.N(-10, 10), k.N(8, 23)];
      k.O(...q, k.N(0.5, 1.2), '#e6e2d0');
      if (p && i % 3) k.L('#a8a6c866', 0.6, ...p, ...q);
      p = q;
    }
  },
  stickies(k) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++)
        if (k.r() < 0.72)
          k.tilt(-20 + i * 7, 3 + j * 9, k.N(-0.1, 0.1), () => {
            k.B(0, 0, 5.6, 6, k.P('#d8c45a', '#c98a9a', '#8fb0c0', '#a8c07a'));
            k.lines(1, 2, 3.6, 2, 1.8, '#3a3d46');
          });
  },
  screen(k) {
    k.B(-17, 4, 34, 22, '#23252c');
    k.B(-15, 6, 30, 16, '#31405a');
    k.L('#8fd0e0', 1, ...Array.from({ length: 30 }, (_, i) => (i % 2 ? 14 + Math.sin(i * 1.7) * k.N(1, 6) : -14 + i)));
    k.O(13, 24, 0.9, '#8fe08a');
    k.L('#1a1b20', 1.4, 0, 26, 2, 33);
  },
  photos(k) {
    for (let i = 0; i < 6; i++) {
      const x = -20 + (i % 3) * 14,
        y = i < 3 ? 3 : 16;
      k.B(x, y, 12, 11, '#e0e0da');
      k.B(x + 1, y + 1, 10, 7, k.P('#4a5a6a', '#5f626b', '#6a5a7a'));
      k.O(x + k.N(3, 9), y + 4.5, k.N(1.4, 3), k.P('#b9c0e6', '#8f7fc0', '#1f2438'));
    }
    k.L('#a3322a', 0.8, -14, 9, 1, 20, 14, 8);
  },
  /* Wheelwrights: tools, and parts of what broke */
  rail(k) {
    k.B(-22, 6, 44, 3, '#8a8f90');
    const s = k.I(4);
    for (let i = 0, x = -18; x < 20; i++, x += 10) {
      const q = (s + i) % 4;
      if (q === 0) k.B(x, 9, 2.5, 15, '#7a5a38'), k.B(x - 3, 21, 8.5, 5, '#8d9294');
      if (q === 1) k.O(x + 1, 16, 5, '#a8a49c', 2.4);
      if (q === 2) k.B(x, 9, 2.5, 17, '#8d9294'), k.O(x + 1.2, 27, 3, '#8d9294', 2);
      if (q === 3) k.A(x + 1, 18, 5, 2.6, 6.9, '#8d9294', 2.6);
    }
  },
  gears(k) {
    for (const [x, y, a, c] of [
      [-10, 13, 9, '#7a7468'],
      [7, 20, 6.5, '#8a5a34'],
      [13, 8, 5, '#8d9294']
    ]) {
      const n = Math.round(a * 1.4),
        t = k.r();
      for (let i = 0; i < n; i++) {
        const q = t + (i / n) * 6.283;
        k.L(
          c,
          2.2,
          x + Math.cos(q) * a * 0.8,
          y + Math.sin(q) * a * 0.8,
          x + Math.cos(q) * a * 1.16,
          y + Math.sin(q) * a * 1.16
        );
      }
      k.O(x, y, a * 0.78, c, a * 0.34);
      k.O(x, y, a * 0.26, c);
    }
  },
  wheel(k) {
    k.O(0, 15, 12.4, '#5a3f28', 2.8);
    for (let i = 0; i < 8; i++)
      if (k.r() < 0.9) k.L('#6b4c30', 1.8, 0, 15, Math.cos(i * 0.785) * 12, 15 + Math.sin(i * 0.785) * 12);
    k.O(0, 15, 3, '#8d9294');
    k.O(0, 15, 14, '#77716c', 1);
  },
  belts(k) {
    for (let x = -18, i = 0; x < 20; x += 9, i++) {
      k.O(x, 5, 1.2, '#8d9294');
      const b = k.N(7, 11);
      k.O(x, 5 + b, k.N(2.4, 3.6), k.P('#2a211b', '#4a3424', '#1f1c1a'), 1.7, b);
    }
  },
  shoes(k) {
    for (let i = 0; i < 6; i++) {
      if (k.r() < 0.12) continue;
      const x = -14 + (i % 3) * 14,
        y = i < 3 ? 8 : 21;
      k.A(x, y, 4, 2.4, 7, '#8f8a80', 2.4);
    }
  },
  saw(k) {
    k.Y('#9aa0a2', -20, 12, 14, 9, 14, 19, -20, 15);
    for (let x = -19; x < 13; x += 2.6)
      k.Y('#9aa0a2', x, 15 + (x + 20) * 0.11, x + 2.6, 15.3 + (x + 20) * 0.11, x + 1.3, 18 + (x + 20) * 0.11);
    k.O(17, 14, 4, '#7a4a2a', 2.6, 5);
    k.O(-16, 6, 1, '#8d9294');
  },
  /* Detachables: the collar trade */
  collars(k) {
    k.B(-22, 4, 44, 2.5, '#5a4632');
    const s = k.I(4);
    for (let i = 0, x = -17; x < 20; i++, x += 11) {
      k.L('#5a4632', 1, x, 6, x, 10);
      k.A(x, 16, 4.6, -0.9, 4.1, i === s ? '#a3322a' : '#f4f0e6', 3.4);
    }
    k.B(-22, 24, 44, 1, '#0002');
  },
  pattern(k) {
    k.sheet(-19, 3, 38, 25, '#cbb78c');
    k.L('#4a3a28', 1, -15, 10, -8, 7, 0, 10, 8, 7, 15, 10, 12, 16, 0, 19, -12, 16, -15, 10);
    for (let x = -12; x < 12; x += 4) k.L('#a3322a', 0.8, x, 23, x + 2, 23);
  },
  shears(k) {
    k.O(0, 3, 1, '#2a2421');
    k.L('#9aa0a2', 2.4, -4, 4, 4, 20);
    k.L('#9aa0a2', 2.4, 4, 4, -4, 20);
    k.O(-6, 24, 3.6, '#2a2421', 2);
    k.O(6, 24, 3.6, '#2a2421', 2);
    k.B(14, 4, 2.6, 24, '#c9a24a');
    for (let y = 6; y < 27; y += 3) k.L('#3a2a1e', 0.6, 14, y, 15.6, y);
  },
  spools(k) {
    for (let j = 0; j < 3; j++) {
      k.B(-20, 9 + j * 9, 40, 1.4, '#5a4632');
      for (let i = 0; i < 7; i++)
        if (k.r() < 0.85) {
          const x = -18 + i * 5.4;
          k.B(x, 3.4 + j * 9, 3.6, 5.4, k.P('#e6dfce', '#7a3a2c', '#3f5a63', '#c9a24a', '#4a4038', '#8f9a86'));
          k.B(x - 0.5, 8 + j * 9, 4.6, 1, '#a8885c');
        }
    }
  },
  shirt(k) {
    k.L('#5a4632', 1.4, -7, 5, 0, 2, 7, 5);
    k.Y('#d9d2c0', -7, 4, 7, 4, 15, 12, 11, 16, 8, 13, 8, 29, -8, 29, -8, 13, -11, 16, -15, 12);
    k.L('#9a917e', 0.8, 0, 6, 0, 29);
    for (let y = 9; y < 28; y += 5) k.O(1.4, y, 0.6, '#5a4632');
  },
  union(k) {
    k.sheet(-12, 2, 24, 27, '#c9b88f');
    k.B(-10, 4, 20, 15, '#8a2f26');
    k.Y('#e6dfce', -2.6, 18, -2.6, 11, -4, 8, 0, 5.6, 4, 8, 3, 18);
    k.T('STRIKE', 0, 26, '#2a211b', 6.5);
  },
  /* Meridian Recovery: company property */
  monitor(k) {
    k.B(-11, 2, 22, 22, '#23272d');
    k.B(-9.5, 3.5, 19, 12, k.P('#7f9aa6', '#c98a4a', '#5a7a68'));
    k.L('#e9e4d8aa', 0.9, -8, 12, -3, k.N(6, 11), 2, k.N(6, 13), 8, k.N(5, 10));
    k.B(-6, 18, 12, 1.6, '#e9e4d8');
    k.B(-4, 20.5, 8, 1, '#8d9196');
  },
  sector(k) {
    k.B(-20, 3, 40, 24, '#2a2f36');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7; i++)
        k.B(-18 + i * 5.3, 5 + j * 5.2, 4.6, 4.5, k.P('#4a5058', '#4a5058', '#5a7a68', '#d2553f', '#c98a4a'));
  },
  rules(k) {
    k.B(-10, 2, 20, 26, '#e0ddd2');
    k.B(-10, 2, 20, 6, '#d2553f');
    k.T('RULES', 0, 7, '#f4f0e6', 5);
    for (let i = 0; i < 4; i++)
      k.O(-6.6, 12 + i * 4, 1, '#33383f'), k.L('#33383f', 0.9, -4, 12 + i * 4, k.N(2, 7), 12 + i * 4);
  },
  airmasks(k) {
    k.B(-20, 4, 40, 3, '#8d9196');
    for (const x of [-13, 0, 13]) {
      k.O(x, 15, 4.6, '#33383f', 0, 5.6);
      k.O(x - 1.8, 13.6, 1.3, '#9fc5cb');
      k.O(x + 1.8, 13.6, 1.3, '#9fc5cb');
      k.O(x, 19.4, 2, '#d2553f');
      k.L('#33383f', 1, x, 7, x, 10);
    }
  },
  extinguisher(k) {
    k.B(-8, 2, 16, 27, '#d8d5cb');
    k.B(-3.4, 9, 7, 17, '#b0392a');
    k.B(-1.6, 6, 3.4, 3, '#23272d');
    k.L('#23272d', 1.2, 1, 7, 5, 9, 5, 18);
    k.B(-3.4, 14, 7, 4, '#e9e4d8');
  },
  badgewall(k) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        if (k.r() < 0.2) continue;
        const x = -20 + i * 8.4,
          y = 2 + j * 9;
        k.B(x, y, 6.6, 7.6, '#e0ddd2');
        k.B(x, y, 6.6, 1.5, '#d2553f');
        k.O(x + 3.3, y + 4.2, 1.4, k.P('#c9a26b', '#8a5a3c', '#5a3a28'));
      }
  },
  keypad(k) {
    k.B(-9, 5, 18, 21, '#33383f');
    k.B(-7, 7, 14, 4.4, k.P('#5a7a68', '#d2553f'));
    for (let i = 0; i < 9; i++) k.B(-6.4 + (i % 3) * 4.6, 13.4 + Math.floor(i / 3) * 4, 3.4, 2.8, '#8d9196');
    k.L('#23272d', 2, 0, 5, 0, -6);
  },
  /* the Becalmed: water and hands */
  hands(k) {
    const n = 2 + k.I(3);
    for (let i = 0; i < n; i++) {
      const x = -15 + (i * 30) / (n - 1),
        y = k.N(10, 21);
      k.O(x, y + 3, 3.2, '#d8e6da99', 0, 3.8);
      for (let q = -2; q < 3; q++) k.L('#d8e6da99', 1.5, x + q * 1.3, y + 1, x + q * 1.9, y - 5 + Math.abs(q));
    }
  },
  spiral(k) {
    const P = [];
    for (let i = 0; i < 60; i++) P.push(Math.cos(i * 0.32) * i * 0.23, 15 + Math.sin(i * 0.32) * i * 0.23);
    k.L('#a8dccbaa', 1.5, ...P);
  },
  shells(k) {
    k.L('#6a5a42', 1.6, -19, 4, 19, 4);
    for (let x = -16; x < 18; x += 8) {
      const b = k.N(12, 25);
      k.L('#c9c0a8', 0.6, x, 4, x, b);
      for (let y = 8; y <= b; y += 5) k.O(x, y, 1.9, k.P('#e0d6c0', '#c9a99a', '#9ab7b0'), 0, 1.5);
    }
  },
  candles(k) {
    k.B(-20, 23, 40, 2.4, '#5a4a38');
    for (let x = -17; x < 18; x += k.N(4, 7)) {
      const b = k.N(4, 12);
      k.B(x, 23 - b, 2.6, b, '#ded6be');
      if (k.r() < 0.6) k.O(x + 1.3, 21 - b, 3.4, '#ffc46a33'), k.O(x + 1.3, 21.4 - b, 0.9, '#ffd88a', 0, 1.6);
    }
  },
  waves(k) {
    for (let j = 0; j < 4; j++)
      k.L(
        '#8fd0bcaa',
        1.3,
        ...Array.from({ length: 44 }, (_, i) => (i % 2 ? 7 + j * 6 + Math.sin(i * 0.5 + j) * 2.4 : -21.5 + i))
      );
  },
  net(k) {
    for (let i = 0; i < 8; i++) {
      k.L('#b5a98899', 0.8, -20 + i * 5, 3, -8 + i * 3.2, 27);
      k.L('#b5a98899', 0.8, 20 - i * 5, 3, 8 - i * 3.2, 27);
    }
    k.L('#8a7a5a', 1.4, -21, 3, 21, 3);
    for (const x of [-15, -2, 12]) k.O(x, 4, 2.2, k.P('#4f8a7c', '#c9583a', '#d8cba4'));
  },
  verse(k) {
    for (let i = 0; i < 5; i++) {
      const a = k.N(10, 18);
      let x = -a;
      while (x < a) {
        const q = k.N(2, 6);
        k.L('#cfe6da99', 1, x, 5 + i * 5.4, x + q, 5 + i * 5.4 + k.N(-0.6, 0.6));
        x += q + 1.8;
      }
    }
  },
  moon(k) {
    for (let i = 0; i < 5; i++) {
      const x = -17 + i * 8.5;
      k.O(x, 14, 3.6, '#e0e6d4cc');
      if (i !== 2) k.O(x + (i - 2) * 1.5, 14, 3.5, '#35524c');
    }
    k.L('#e0e6d466', 0.8, -19, 21, 19, 21);
  }
};
// what each kind of place draws from
const WEAR = ['crack', 'lath', 'peel', 'stain', 'bare'],
  DECKS = {
    home: 'picture tallpic pair gallery crooked ghost mirror clock jars hooks calendar sampler drawings quilt plates sconce phone growth string antlers cupboard books fan scrawl tally bullets bricks',
    shop: 'prices poster enamel jars notices clock calendar mirror hooks phone ghost picture cupboard sconce keys bullets scrawl bricks plates',
    work: 'pegs pipes gauges fuses safety rope chalk calendar clock hooks blueprint keys belts notices poster bullets scrawl tally bricks',
    study:
      'chalk diplomas map specimens books blueprint notices clock elements stars picture tallpic pair calendar ghost string scrawl bricks',
    pick: 'picture tallpic pair gallery mirror masks fiddle frames clocks plates fan keys jars antlers crooked sconce enamel clock',
    lock: 'gauges tides ring oars marks lantern log rope pipes map clock hooks chalk net fuses calendar',
    cord: 'nine map orders helmets target flag radioset stencil notices tally bullets clock fuses phone safety hooks',
    surv: 'graph formula elements stars stickies screen photos chalk map specimens books diplomas blueprint clock notices',
    whel: 'rail gears wheel belts shoes saw pegs blueprint rope pipes gauges hooks chalk fuses calendar poster',
    coll: 'collars pattern shears spools shirt union tally mirror string drawings hooks poster scrawl clock quilt',
    meri: 'monitor sector rules airmasks extinguisher badgewall keypad screen safety fuses notices map clock phone',
    calm: 'hands spiral shells candles waves net verse moon jars string mirror drawings quilt lantern tides'
  };
for (const k in DECKS) DECKS[k] = [...DECKS[k].split(' '), ...WEAR];

/* ---------- windows ---------- */
const WINDOWS = 'plain drawn closed blinds boards cracked sill taped paper plant torn'.split(' ');
function wallWindow(k, x, kind, col, frame = '#3f2c20') {
  const { g, B, L, O, P, N } = k;
  B(x - 3, 7, 30, 29, frame);
  const q = g.createLinearGradient(0, 10, 0, 33);
  q.addColorStop(0, '#b6cbd2');
  q.addColorStop(1, '#4b6470');
  g.fillStyle = q;
  g.fillRect(x, 10, 24, 23);
  // the roofs across the street
  for (let u = 0; u < 24; ) {
    const a = Math.min(24 - u, N(4, 10)),
      b = N(2, 11);
    B(x + u, 33 - b, a, b, '#3a2c2a');
    u += a + N(0, 3);
  }
  B(x + 11, 10, 2, 23, frame);
  B(x, 20, 24, 2, frame);
  const drape = (u, a, b) => {
    B(u, 8, a, b, col);
    for (let i = 1.5; i < a; i += 3) B(u + i, 8, 1, b, '#0003');
  };
  if (kind === 'drawn') drape(x - 4, 7, 29), drape(x + 21, 7, 29);
  if (kind === 'torn') drape(x - 4, N(8, 12), 29), drape(x + 20, 8, N(9, 16));
  if (kind === 'closed') drape(x - 4, 16.4, 29), drape(x + 12, 16, 29);
  if (['drawn', 'torn', 'closed'].includes(kind)) B(x - 6, 6.4, 36, 1.8, '#8a6a34');
  if (kind === 'blinds') {
    const b = N(9, 23);
    for (let y = 10; y < 10 + b; y += 2.6) B(x, y, 24, 1.9, '#b9b09a');
    L('#d8d0bc', 0.6, x + 20, 10, x + 20, 30);
  }
  if (kind === 'boards')
    for (let y = 9; y < 32; y += P(7, 9))
      k.tilt(x + 12, y + 2, N(-0.12, 0.12), () => B(-17, -2, 34, 4.4, P('#6a5a3e', '#5a4832', '#7a6646')));
  if (kind === 'cracked') {
    const a = x + N(4, 9),
      b = N(13, 18);
    for (let i = 0; i < 6; i++)
      L('#eef3f3bb', 0.6, a, b, a + Math.cos(i * 1.05) * N(3, 7), b + Math.sin(i * 1.05) * N(2, 6));
    k.Y('#10161a', x + 14, 23, x + 22, 23, x + 21, 30, x + 17, 27);
  }
  if (kind === 'taped') L('#c4b794', 2, x, 10, x + 24, 33), L('#c4b794', 2, x + 24, 10, x, 33);
  if (kind === 'paper') {
    B(x, 10, 11, 23, '#b5ac92');
    B(x + 13, 10, 11, N(8, 23), '#aaa088');
    for (let y = 12; y < 32; y += 2.4) L('#5a5448', 0.6, x + 1.5, y, x + N(7, 10), y);
  }
  if (kind === 'sill' || kind === 'plant') B(x - 5, 34, 34, 2.6, '#6a4c36');
  if (kind === 'sill')
    for (let u = 1; u < 22; u += N(4, 7)) B(x + u, 34 - N(4, 8), 2.8, 8, P('#4f6b4a', '#7a4a2a', '#6f8a8c', '#a89a72'));
  if (kind === 'plant') {
    B(x + 8, 28, 8, 6, '#8a4a30');
    const c = P('#5f7a42', '#7a6a42');
    for (let i = 0; i < 7; i++) L(c, 1.3, x + 12, 28, x + 12 + (i - 3) * 1.4, 22, x + 12 + (i - 3) * 3, N(18, 27));
  }
  if (kind === 'plain') O(x + 21, 26, 0.9, '#b9b09a');
}

/* ---------- wallpaper, one to a room ---------- */
const PAPERS = {
    stripe: ({ B }, w, h, c, s) => {
      for (let x = s / 4; x < w; x += s) {
        B(x, 0, s * 0.4, h, '#ffffff12');
        B(x + s * 0.55, 0, 0.9, h, '#00000024');
      }
    },
    damask: ({ O, Y }, w, h, c, s) => {
      for (let j = 0, y = 4; y < h; j++, y += 9)
        for (let x = j % 2 ? s / 2 : 0; x <= w; x += s) {
          Y('#ffffff17', x, y - 4.4, x + 2.8, y, x, y + 4.4, x - 2.8, y);
          O(x, y, 0.9, '#00000030');
        }
    },
    sprig: ({ O, L }, w, h, c, s) => {
      for (let j = 0, y = 6; y < h; j++, y += 8)
        for (let x = j % 2 ? s / 2 : 0; x <= w; x += s) {
          L('#2f402a66', 0.8, x, y + 3, x, y - 1);
          O(x, y - 2, 1.5, '#c98a7a66');
          O(x + 1.8, y + 1, 1, '#8fa07a55');
        }
    },
    check: ({ B }, w, h, c, s) => {
      for (let x = 0; x < w; x += s) B(x, 0, s / 2, h, '#ffffff0d');
      for (let y = 0; y < h; y += s) B(0, y, w, s / 2, '#0000001c');
    },
    boards: ({ B, r }, w, h, c, s) => {
      for (let x = 0; x < w - 1; x += s) {
        B(x, 0, s, h, r() < 0.5 ? '#0000001a' : '#ffffff0b');
        B(x, 0, 1, h, '#0000004d');
      }
    },
    planks: ({ B, r, N }, w, h) => {
      for (let y = 0; y < h; y += 7) {
        B(0, y, w, 7, r() < 0.5 ? '#0000001f' : '#ffffff0c');
        B(0, y, w, 0.9, '#0000005c');
        B(N(4, w - 4), y, 0.9, 7, '#0000005c');
      }
    },
    paint: ({ B }, w, h) => {
      B(0, h * 0.48, w, h, '#0000003b');
      B(0, h * 0.48 - 1, w, 1.6, '#d8cfb455');
    },
    tiles: ({ B, r }, w, h, c, s) => {
      const y0 = Math.round(h * 0.42);
      B(0, y0, w, h, '#a3a594');
      for (let y = y0; y < h; y += 6)
        for (let x = 0; x < w - 1; x += s * 0.75)
          if (r() < 0.93) B(x + 0.4, y + 0.5, s * 0.75 - 0.8, 5.2, r() < 0.3 ? '#b9bba8' : '#c4c5b2');
      B(0, y0 - 2, w, 2.4, '#3f4a46');
    },
    brick: ({ g, r }, w, h, c) => brick(g, w, h, r, c),
    panel: ({ B }, w, h, c, s) => {
      for (let x = s / 2; x < w; x += s) B(x, 0, 0.9, h, '#ffffff14');
      const n = Math.max(1, Math.round(w / 22)),
        a = w / n,
        y = h * 0.5;
      B(0, y, w, h, '#4a3324');
      B(0, y - 1, w, 2, '#7a5840');
      for (let i = 0; i < n; i++) {
        B(i * a + 3, y + 4, a - 6, h * 0.5 - 20, '#0000003d');
        B(i * a + 3, y + 4, a - 6, 0.8, '#ffffff1c');
      }
    }
  },
  PAPERFOR = {
    home: ['stripe', 'damask', 'sprig', 'check', 'panel', 'paint', 'boards'],
    shop: ['stripe', 'boards', 'tiles', 'paint', 'panel', 'check'],
    work: ['brick', 'planks', 'boards', 'paint', 'tiles'],
    study: ['paint', 'panel', 'tiles', 'stripe']
  },
  PAPERCOL = [
    '#5d5a48',
    '#6b5348',
    '#4f5c5a',
    '#6a6250',
    '#5a4a52',
    '#49584a',
    '#6e5a3c',
    '#4a5266',
    '#7a6a58',
    '#5f4038'
  ],
  DRAPES = ['#6b2f27', '#3f4f3a', '#3a4658', '#8a7a52', '#5a3f58', '#7a5a3a'];

/* ---------- dealing a room its walls ---------- */
const shuffled = (L, r) => {
  L = [...L];
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L;
};
function dealWalls(o) {
  const s = o.s,
    up = s.x > W + 900,
    b = up ? roomAt(s.x, s.y) : blockAt(s.x + 1, s.y + 1),
    home = up ? b.b : s.b, // the building, or nothing for a base's own yard walls
    R = up ? b : home || b,
    fl = up ? b.fl : 0,
    mine = (b.segs || []).filter(
      q => q.k === 'wall' && (q.base === 'pl' || q.base === 'win') && (up || (home ? q.s.b === home : !q.s.b))
    );
  if (!mine.includes(o)) mine.push(o);
  const seed = (Math.abs(home ? (home.id | 0) * 7919 + 101 : Math.round(b.x * 31 + b.y * 17) + 53) % 2147483) + 7,
    r0 = seeded(seed),
    kind = home ? (DECKS[home.k] ? home.k : 'home') : 'home',
    decks = {},
    r = seeded(seed + fl * 977 + 1),
    wins = shuffled(WINDOWS, r);
  for (let i = 0; i < 4; i++) r0();
  for (let i = 0; i < 4; i++) r();
  const room = {
    paper: PAPERFOR[kind][Math.floor(r() * PAPERFOR[kind].length)],
    col: PAPERCOL[Math.floor(r() * PAPERCOL.length)],
    drape: DRAPES[Math.floor(r() * DRAPES.length)]
  };
  let nw = 0,
    nh = 0;
  for (const q of mine) {
    if (q.hg) continue;
    const d = q.lf || kind;
    decks[d] ??= shuffled(DECKS[d] || DECKS.home, r0);
    // the face you see from inside: the north wall's south side, the west wall's east side
    const inside = [q.s.w >= q.s.h && q.s.y < R.y + R.h / 2, q.s.h > q.s.w && q.s.x < R.x + R.w / 2],
      win = q.base === 'win',
      any = inside[0] || inside[1];
    q.hg = {
      ...room,
      inside,
      seed: Math.floor(r() * 1e6) + 1,
      it: win ? wins[nw++ % wins.length] : any ? decks[d][(nh++ + fl * 7) % decks[d].length] : 'bare'
    };
  }
  return o.hg;
}
function innerWall(w, h, face, base, o) {
  const H_ = o.hg || dealWalls(o),
    lf = o.lf,
    seed = H_.inside[face] ? H_.seed : (H_.seed % 2) + 5, // the outside of a wall shares two pictures, to spare memory
    win = base === 'win' && w > 40,
    // from the street side there is nothing hanging, and no curtain rail
    it = H_.inside[face] && w > 40 ? H_.it : !win ? 'bare' : H_.seed % 2 ? 'boards' : 'plain';
  return facades(['in', lf || H_.paper + H_.col, seed, it, w, h, face].join(), () => ({
    glow: [],
    c: paint(w, h, FQ, g => {
      const r = seeded(seed),
        k = wallKit(g, r),
        m = w / 2;
      for (let i = 0; i < 4; i++) r();
      if (lf) wallLook(g, w, h, lf, seed % 97, r);
      else {
        k.B(0, 0, w, h, H_.col);
        PAPERS[H_.paper](k, w, h, H_.col, w / Math.round(w / 9));
        // plaster knocked off here and there, more in some places than others
        for (let i = k.I(4); i > 0; i--) {
          const x = r() * w,
            y = r() * h * 0.6;
          k.Y(
            '#8b8171',
            ...Array.from({ length: 7 }, (_, a) => [
              x + Math.cos(a * 0.9) * k.N(4, 13),
              y + Math.sin(a * 0.9) * k.N(3, 10)
            ]).flat()
          );
          if (r() < 0.6) k.B(x - 3, y - 2, k.N(6, 10), 4, '#6b3d32');
        }
        k.B(0, h - 13, w, 13, '#3f2c20');
        k.B(0, h - 14, w, 2, '#6a4c36');
      }
      g.save();
      g.lineCap = g.lineJoin = 'round';
      if (win) wallWindow(k, m - 12, it, H_.drape, lf ? '#2f2620' : '#3f2c20');
      else {
        g.translate(m + k.N(-1, 1) * Math.max(0, m - 24), 5);
        HANG[it](k);
      }
      g.restore();
      grime(g, w, h, r);
      k.B(0, 0, w, 3, '#8d8172');
      if (face) k.B(0, 0, w, h, lf ? '#07060848' : '#07060855');
    })
  }));
}
