// Slack Water: what stands in the faction rooms, and stairs that lead somewhere.
{
  const F = (x, y, w, h, L) => ({
    s: (a0, a1, z0, z1, c, k = 1) =>
      flatQuad(
        [
          iso(x + a0, y + h + 0.4, z0),
          iso(x + a1, y + h + 0.4, z0),
          iso(x + a1, y + h + 0.4, z1),
          iso(x + a0, y + h + 0.4, z1)
        ],
        c,
        L,
        k
      ),
    e: (b0, b1, z0, z1, c, k = 0.7) =>
      flatQuad(
        [
          iso(x + w + 0.4, y + b0, z0),
          iso(x + w + 0.4, y + b1, z0),
          iso(x + w + 0.4, y + b1, z1),
          iso(x + w + 0.4, y + b0, z1)
        ],
        c,
        L,
        k
      ),
    t: (a0, b0, a1, b1, z, c, k = 1.1) =>
      flatQuad(
        [iso(x + a0, y + b0, z), iso(x + a1, y + b0, z), iso(x + a1, y + b1, z), iso(x + a0, y + b1, z)],
        c,
        L,
        k
      ),
    b: (a, b, p, q, z0, z1, c) => prism(x + a, y + b, p, q, z0, z1, c, L),
    o: (a, b, z, r, c, k = 1) => {
      const p = iso(x + a, y + b, z);
      X.fillStyle = tint(c, L, k);
      X.beginPath();
      X.arc(p[0], p[1], r, 0, 7);
      X.fill();
    },
    l: (c, lw, P, k = 1) => {
      X.strokeStyle = tint(c, L, k);
      X.lineWidth = lw;
      X.lineCap = 'round';
      X.lineJoin = 'round';
      X.beginPath();
      P.forEach((p, i) => {
        const q = iso(x + p[0], y + p[1], p[2]);
        i && !p[3] ? X.lineTo(...q) : X.moveTo(...q);
      });
      X.stroke();
    },
    g: (a, b, z, r, c, al = 1) => {
      const p = iso(x + a, y + b, z);
      X.save();
      X.globalCompositeOperation = 'lighter';
      const q = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      q.addColorStop(0, c);
      q.addColorStop(1, 'rgba(0,0,0,0)');
      X.globalAlpha = al;
      X.fillStyle = q;
      X.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
      X.restore();
    }
  });
  const mk = fn => (x, y, w, h, s, L) => fn(F(x, y, w, h, L), w, h, s, L, x, y);
  Object.assign(PROPS, {
    // up: a flight that meets a landing. down: a shaft you can see into
    stup: mk((q, w, h, s, L, x, y) => {
      const N = 8,
        d = (h - 9) / N,
        r = 7,
        top = N * r,
        a0 = s.sd > 0 ? 0 : -34,
        a1 = s.sd > 0 ? w + 34 : w;
      q.b(a0, -4, a1 - a0, 13, top - 6, top, '#6d5238');
      for (let i = 1; i < 6; i++) {
        const a = a0 + ((a1 - a0) * i) / 6;
        q.l('#3a281c', 0.9, [
          [a, -4, top + 0.2],
          [a, 9, top + 0.2]
        ]);
      }
      q.l('#3a281c', 2.2, [
        [s.sd > 0 ? w + 30 : -30, 9, top - 6],
        [s.sd > 0 ? w + 30 : -30, 0, top - 20]
      ]);
      for (let i = N - 1; i >= 0; i--) q.b(2, h - (i + 1) * d, w - 4, d, 0, (i + 1) * r, i % 2 ? '#7f6145' : '#73573d');
      for (let i = 2; i < N; i++)
        q.t(3, h - (i + 1) * d + 1, w - 3, h - i * d - 1, (i + 1) * r + 0.3, '#ffdca0', 0.35 + i * 0.13); // light from the floor above falls down the steps
      q.g(w / 2, 6, top + 8, 34, 'rgba(255,206,130,.42)');
      const R1 = s.sd > 0 ? [w, w + 33] : [-33, 0];
      q.l('#4a3424', 2.6, [
        [w, h, 0],
        [w, h, 24],
        [w, 8, top + 22]
      ]);
      for (let i = 1; i < 4; i++)
        q.l('#4a3424', 1.6, [
          [w, h - i * 11, i * 13],
          [w, h - i * 11, 24 + i * 13]
        ]);
      q.l('#4a3424', 2.4, [
        [R1[0], 9, top + 20],
        [R1[1], 9, top + 20]
      ]);
      for (let i = 0; i < 4; i++) {
        const a = R1[0] + ((R1[1] - R1[0]) * i) / 3;
        q.l('#4a3424', 1.8, [
          [a, 9, top],
          [a, 9, top + 20]
        ]);
      }
    }),
    stdn: mk((q, w, h, s, L, x, y) => {
      const P = [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h]
      ].map(([a, b]) => iso(x + a, y + b, 0));
      X.save();
      X.beginPath();
      P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      X.closePath();
      X.fillStyle = '#060405';
      X.fill();
      X.clip();
      const D = -64;
      flatQuad([iso(x, y, 0), iso(x + w, y, 0), iso(x + w, y, D), iso(x, y, D)], '#54402e', L, 0.75);
      flatQuad([iso(x, y, 0), iso(x, y + h, 0), iso(x, y + h, D), iso(x, y, D)], '#54402e', L, 0.5);
      for (let z = -9; z > D; z -= 9) {
        q.l('#20140e', 0.9, [
          [0, h, z],
          [0, 0, z],
          [w, 0, z]
        ]);
      }
      const N = 8,
        d = h / N;
      for (let i = N - 1; i >= 0; i--) {
        const z = -(i + 1) * 6.4,
          b1 = h - i * d,
          k = 1.05 - i * 0.07;
        q.t(2, b1 - d, w, b1, z, i % 2 ? '#8a6a4a' : '#7c5e42', k);
        q.t(2, b1 - 1.6, w, b1, z + 0.2, '#c79a68', k);
      }
      q.g(w / 2, 12, -30, 26, 'rgba(255,196,120,.6)');
      X.restore();
      for (const [a, b, c, e] of [
        [-2, -2, w + 4, 2.5],
        [-2, 0, 2.5, h],
        [w, 0, 2.5, h]
      ])
        q.t(a, b, a + c, b + e, 0.4, '#8a6643'); // the glow of the floor below
      q.l('#5a4030', 2.6, [
        [0, h, 0],
        [0, h, 24],
        [0, 0, 24],
        [w, 0, 24],
        [w, h, 24],
        [w, h, 0]
      ]);
      for (const [a, b] of [
        [0, 0],
        [w, 0],
        [0, h / 2],
        [w, h / 2],
        [w / 2, 0]
      ])
        q.l('#5a4030', 1.8, [
          [a, b, 0],
          [a, b, 24]
        ]);
      q.l(
        '#d8c48a',
        2.4,
        [
          [w * 0.5, h + 14, 0.4],
          [w * 0.5, h + 4, 0.4],
          [w * 0.5 - 5, h + 9, 0.4, 1],
          [w * 0.5, h + 4, 0.4],
          [w * 0.5 + 5, h + 9, 0.4]
        ],
        0.8
      );
    }),
    // the shop
    counter: mk((q, w, h, s) => {
      const C = HOMELOOK[s.f]?.goods || ['#8a6643'];
      q.b(0, 0, w, h, 0, 18, '#5a4030');
      for (let i = 0; i < 4; i++)
        q.s(4 + (i * (w - 8)) / 4, ((i + 1) * (w - 8)) / 4, 3, 15, i % 2 ? '#6d4e38' : '#634733', 1.05);
      q.b(-2, -2, w + 4, h + 4, 18, 21, '#8a6643');
      q.b(6, 3, 15, 10, 21, 29, '#3a3430');
      q.b(7, 4, 13, 4, 29, 33, '#55605e');
      q.t(9, 9.5, 19, 12, 29.3, '#cfc7b3');
      q.b(30, 4, 11, 8, 21, 27, C[0]);
      q.b(44, 5, 8, 7, 21, 30, C[1]);
      q.b(56, 3, 14, 10, 21, 23, '#d6c9a6');
      q.o(75, 8, 25, 3.4, '#c9a26b');
      q.o(75, 8, 27, 2, '#8a6236');
    }),
    goods: mk((q, w, h, s) => {
      const C = HOMELOOK[s.f]?.goods || ['#7a3a2c', '#8f8566', '#3f5a5a', '#9c7a3c'],
        n = Math.floor(w / 9);
      q.b(0, 0, w, h, 0, 46, '#33261c');
      for (const [r, z] of [2, 17, 32].entries()) {
        q.s(2, w - 2, z, z + 12, '#130d0a');
        q.s(0, w, z - 2, z, '#7d5a3c', 1.2);
        for (let i = 0; i < n; i++) {
          const e = (i * 7 + r * 5 + w) % 11,
            c = C[(i + r) % C.length],
            a = 3 + i * 9,
            t = 5 + e * 0.55;
          if (e === 4) continue;
          q.s(a, a + 7, z, z + t, c, 1.15);
          if (e % 3 === 0) q.s(a + 1.5, a + 5.5, z + t * 0.45, z + t * 0.7, '#e8dfc8', 1);
          if (e % 5 === 1) q.o(a + 3.5, h + 0.6, z + t + 1, 1.8, c, 1.3);
        }
      }
      q.b(-1, -1, w + 2, h + 2, 46, 48, '#7d5a3c');
      q.b(5, 2, 13, 9, 48, 56, C[1]);
      q.b(w - 20, 3, 14, 8, 48, 53, C[2 % C.length]);
    }),
    // the workshop
    toolwall: mk((q, w, h) => {
      q.b(0, 0, w, h, 14, 52, '#6d543a');
      for (let a = 5; a < w; a += 7) for (let z = 19; z < 51; z += 7) q.s(a, a + 1, z, z + 1, '#2f2218', 1);
      q.l('#9aa0a2', 2.4, [
        [8, h + 0.8, 44],
        [8, h + 0.8, 26]
      ]);
      q.s(4, 13, 42, 47, '#8a4a2c', 1.1);
      q.l('#9aa0a2', 2.6, [
        [21, h + 0.8, 46],
        [21, h + 0.8, 24],
        [18, h + 0.8, 48, 1],
        [21, h + 0.8, 45],
        [24, h + 0.8, 48]
      ]);
      q.s(30, 47, 38, 46, '#a8adae', 1.05);
      q.s(47, 53, 37, 48, '#8a4a2c', 1.1);
      q.l('#c79a4c', 2.4, [
        [34, h + 0.8, 32],
        [50, h + 0.8, 32]
      ]);
      q.l('#9aa0a2', 2, [
        [60, h + 0.8, 47],
        [57, h + 0.8, 34],
        [60, h + 0.8, 26],
        [60, h + 0.8, 47, 1],
        [64, h + 0.8, 34],
        [61, h + 0.8, 26]
      ]);
      q.o(w - 6, h + 0.8, 40, 4, '#c9a227');
      q.o(w - 6, h + 0.8, 40, 1.8, '#6d543a');
    }),
    wbench: mk((q, w, h) => {
      for (const [a, b] of [
        [2, 2],
        [w - 7, 2],
        [2, h - 6],
        [w - 7, h - 6]
      ])
        q.b(a, b, 5, 4, 0, 15, '#4b3526');
      q.b(4, 3, w - 8, h - 6, 4, 6, '#5a4030');
      q.b(12, 4, 16, 9, 6, 13, '#7d2f2a');
      q.b(-1, -1, w + 2, h + 2, 15, 19, '#8a6a46');
      q.b(6, 6, 9, 8, 19, 26, '#55605e');
      q.b(4, 9, 13, 3, 23, 27, '#7d888a');
      q.b(26, 4, 26, 4, 19, 21, '#3a3430');
      q.b(34, 8, 10, 3, 19, 21, '#8a4a2c');
      q.o(60, 6, 22, 3, '#8d9294');
      q.o(66, 11, 21, 2.4, '#c79a4c');
      q.l('#3a3430', 2, [
        [w - 6, 4, 19],
        [w - 6, 4, 34],
        [w - 14, 8, 38]
      ]);
      q.o(w - 15, 9, 37, 3.6, '#ffe3a8', 1.5);
      q.g(w - 15, 9, 32, 20, 'rgba(255,220,150,.4)');
    }),
    // the mess
    mess: mk((q, w, h) => {
      const v = h > w;
      for (const [a, b] of [
        [2, 2],
        [w - 6, 2],
        [2, h - 6],
        [w - 6, h - 6]
      ])
        q.b(a, b, 4, 4, 0, 14, '#4b3526');
      q.b(0, 0, w, h, 14, 17, '#8a6643');
      for (let i = 0; i < 3; i++) {
        const a = v ? (i % 2 ? w - 8 : 7) : 12 + (i * (w - 24)) / 2,
          b = v ? 10 + (i * (h - 20)) / 2 : i % 2 ? h - 7 : 7;
        q.o(a, b, 18, 3.6, '#d9d2c0');
        q.o(a, b, 18.8, 2.2, '#8a4a2c');
      }
      q.b(w / 2 - 3, h / 2 - 3, 6, 6, 17, 24, '#4e5a5c');
      q.o(w / 2, h / 2, 25, 2.4, '#7d888a');
      q.t(w * 0.5 - 8, h * 0.3, w * 0.5 - 2, h * 0.3 + 5, 17.4, '#c9a26b');
    }),
    stool: mk((q, w, h) => {
      for (const [a, b] of [
        [0, 0],
        [w - 2, 0],
        [0, h - 2],
        [w - 2, h - 2]
      ])
        q.b(a, b, 2, 2, 0, 8, '#4b3324');
      q.b(-1, -1, w + 2, h + 2, 8, 10.5, '#8a6238');
    }),
    // the sick bay
    cot: mk((q, w, h) => {
      for (const [a, b] of [
        [1, 1],
        [w - 4, 1],
        [1, h - 4],
        [w - 4, h - 4]
      ])
        q.b(a, b, 3, 3, 0, 9, '#8d9294');
      q.b(0, 0, w, h, 9, 13, '#d9d6cc');
      q.b(3, 2, w - 6, 12, 13, 17, '#f4f1e8');
      q.t(0, 24, w, h, 13.4, '#9fb3b0');
      q.t(w / 2 - 2, 32, w / 2 + 2, 46, 13.8, '#b8322a');
      q.t(w / 2 - 7, 37, w / 2 + 7, 41, 13.8, '#b8322a');
      q.l('#8d9294', 2, [
        [0, 0, 9],
        [0, 0, 24],
        [w, 0, 24],
        [w, 0, 9]
      ]);
    }),
    screen: mk((q, w, h) => {
      const n = 3,
        d = h / n;
      for (let i = 0; i < n; i++) {
        const b = i * d,
          o = i % 2 ? 2.5 : 0;
        q.b(o, b + 1, 2, d - 2, 5, 38, i % 2 ? '#c3cbc4' : '#d5dad2');
        q.l('#6d7a7b', 1.8, [
          [o + 2, b + 1, 0],
          [o + 2, b + 1, 39],
          [o + 2, b + d - 1, 39],
          [o + 2, b + d - 1, 0]
        ]);
        for (let k = 1; k < 4; k++)
          q.l('#9aa59f', 0.8, [
            [o + 2.5, b + (k * d) / 4, 7],
            [o + 2.5, b + (k * d) / 4, 36]
          ]);
      }
    }),
    medcab: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 30, '#c9cdc4');
      q.s(2, w / 2 - 1, 3, 27, '#dfe2d8', 1.05);
      q.s(w / 2 + 1, w - 2, 3, 27, '#dfe2d8', 1.05);
      q.s(w / 2 - 3, w / 2 + 3, 13, 25, '#b8322a', 1.05);
      q.s(w / 2 - 7, w / 2 + 7, 17, 21, '#b8322a', 1.05);
      q.b(4, 3, 5, 5, 30, 38, '#8a4a2c');
      q.b(12, 4, 5, 5, 30, 36, '#5f93a3');
      q.b(20, 3, 12, 8, 30, 32, '#f4f1e8');
    }),
    // the bunk room
    bunk: mk((q, w, h) => {
      for (const [a, b] of [
        [0, 0],
        [w - 3, 0],
        [0, h - 3]
      ])
        q.b(a, b, 3, 3, 0, 42, '#4b3526');
      for (const z of [7, 28]) {
        q.b(0, 0, w, h, z, z + 3, '#5a4030');
        q.b(2, 2, w - 4, h - 4, z + 3, z + 7, '#b3a98f');
        q.b(4, 3, w - 8, 12, z + 7, z + 11, '#e0dac8');
        q.b(2, 22, w - 4, h - 25, z + 7, z + 8.5, z < 9 ? '#4b5a58' : '#6a3f36');
        q.t(2, 22, w - 2, 27, z + 8.8, '#c9c0a6');
      }
      q.b(w - 3, h - 3, 3, 3, 0, 42, '#4b3526');
      for (const z of [14, 21, 28, 35])
        q.l('#7d5a3c', 1.8, [
          [w - 14, h + 0.6, z],
          [w - 3, h + 0.6, z]
        ]);
      q.l('#7d5a3c', 1.8, [
        [w - 14, h + 0.6, 6],
        [w - 14, h + 0.6, 41]
      ]);
    }),
    bunk1: mk((q, w, h, s) => {
      q.b(0, 0, w, h, 0, 9, '#4b3526');
      q.b(1, 1, w - 2, h - 2, 9, 14, '#b3a98f');
      q.b(4, 3, w - 8, 13, 14, 19, '#ece6d4');
      q.b(1, 24, w - 2, h - 26, 14, 16, s.col || '#6a3f36');
      q.t(1, 24, w - 1, 31, 16.2, '#e0dac8');
      q.b(0, -2, w, 3, 0, 30, '#6d4e33');
    }),
    trunk: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 9, '#4f5a48');
      q.b(-0.5, -0.5, w + 1, h + 1, 9, 11, '#5f6b56');
      q.s(w / 2 - 2, w / 2 + 2, 5, 9, '#c9a227', 1.1);
    }),
    nstand: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 16, '#5a4030');
      q.b(-1, -1, w + 2, h + 2, 16, 18, '#8a6643');
      q.s(3, w - 3, 8, 13, '#6d4e38', 1.15);
      q.t(2, 3, 9, 9, 18.3, '#d6c9a6');
      q.o(w - 5, h - 5, 21, 2.8, '#ffd98a', 1.5);
    }),
    sinks: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 20, '#7d888a');
      q.b(-1, -1, w + 2, h + 2, 20, 24, '#d9dde0');
      for (let b = 12; b < h - 8; b += 27) {
        q.t(3, b, w - 3, b + 17, 24.4, '#8fa3a6');
        q.t(5, b + 3, w - 5, b + 14, 24.6, '#5a6d72');
        q.l('#c3cbc4', 2, [
          [w - 1, b + 8, 24],
          [w - 1, b + 8, 34],
          [w - 7, b + 8, 34]
        ]);
      }
    }),
    stove: mk((q, w, h) => {
      q.b(2, 2, w - 4, h - 4, 4, 22, '#3a3633');
      for (const [a, b] of [
        [2, 2],
        [w - 5, 2],
        [2, h - 5],
        [w - 5, h - 5]
      ])
        q.b(a, b, 3, 3, 0, 4, '#26221f');
      q.b(0, 0, w, h, 22, 25, '#4a4541');
      q.s(6, w - 6, 8, 17, '#ff9a4a', 1.5);
      for (const a of [9, 13, 17]) q.s(a, a + 1, 8, 17, '#26221f');
      q.l('#4a4541', 6, [
        [6, 5, 25],
        [6, 5, 46]
      ]);
      q.b(12, 7, 11, 11, 25, 33, '#7d888a');
      q.g(w / 2, h, 12, 26, 'rgba(255,140,60,.5)');
    }),
    chair: mk((q, w, h) => {
      for (const [a, b] of [
        [1, 1],
        [w - 4, 1],
        [1, h - 4],
        [w - 4, h - 4]
      ])
        q.b(a, b, 3, 3, 0, 10, '#4b3324');
      q.b(0, 0, w, h, 10, 13, '#7a3a2c');
      q.b(0, h - 3, w, 3, 13, 26, '#6d4e33');
    }),
    // what only one of them would own
    clock: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 8, '#4a2f1e');
      q.b(2, 2, w - 4, h - 4, 8, 44, '#6d452a');
      q.b(0, 0, w, h, 44, 60, '#5a3822');
      q.b(2, 2, w - 4, h - 4, 60, 64, '#7d5232');
      q.s(5, w - 5, 12, 40, '#1a120d');
      q.l('#c9a227', 1.4, [
        [w / 2, h, 38],
        [w / 2 + 2, h, 20]
      ]);
      q.o(w / 2 + 2, h, 19, 2.6, '#e0b84a');
      q.o(w / 2, h + 0.5, 52, 5, '#ece6d4', 1.15);
      q.l('#1a120d', 1.3, [
        [w / 2 - 2.5, h + 0.6, 54],
        [w / 2, h + 0.6, 52],
        [w / 2 + 1, h + 0.6, 48.5]
      ]);
    }),
    case: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 12, '#5a3822');
      q.b(1, 1, w - 2, h - 2, 12, 14, '#7a2f2a');
      for (let i = 0; i < 6; i++) {
        const a = 6 + (i * (w - 12)) / 5;
        q.o(
          a,
          7 + (i % 2) * 7,
          16,
          2.2 + (i % 3) * 0.7,
          ['#c9a227', '#8fd0c0', '#d9d2c0', '#b8322a', '#8f7fc0', '#e0b84a'][i],
          1.2
        );
      }
      X.globalAlpha *= 0.32;
      q.b(0, 0, w, h, 14, 26, '#bcd6d8');
      X.globalAlpha /= 0.32;
      q.l('#c9a26b', 1.5, [
        [0, h, 26],
        [w, h, 26],
        [w, 0, 26],
        [0, 0, 26],
        [0, h, 26],
        [0, h, 12],
        [w, h, 12, 1],
        [w, h, 26]
      ]);
      q.l(
        '#ffffff',
        1,
        [
          [6, h, 23],
          [14, h, 15]
        ],
        0.8
      );
    }),
    gauge: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 46, '#3b4648');
      for (const [b, z, r] of [
        [10, 34, 6],
        [h - 11, 34, 6],
        [h / 2, 18, 7]
      ]) {
        q.o(w + 0.5, b, z, r + 1.5, '#8a9a9c');
        q.o(w + 0.5, b, z, r, '#e4e8dc', 1.1);
        q.l('#b8322a', 1.4, [
          [w + 0.8, b, z],
          [w + 0.8, b - 2.5, z + 4]
        ]);
      }
      q.l('#c79a4c', 3, [
        [w + 1, 5, 0],
        [w + 1, 5, 26],
        [w + 1, 9, 28]
      ]);
      q.l('#c79a4c', 3, [
        [w / 2, h, 46],
        [w / 2, h, 56]
      ]);
    }),
    valve: mk((q, w, h, s, L, x, y) => {
      q.b(8, 8, w - 16, h - 16, 0, 22, '#4b5a5c');
      q.b(5, 5, w - 10, h - 10, 0, 4, '#6d7a7b');
      const c = iso(x + w / 2, y + h / 2, 30);
      q.l('#8a9a9c', 4, [
        [w / 2, h / 2, 20],
        [w / 2, h / 2, 30]
      ]);
      X.strokeStyle = tint('#b8322a', L, 1.1);
      X.lineWidth = 3.4;
      X.beginPath();
      X.ellipse(c[0], c[1], 15, 7.5, 0, 0, 7);
      for (let i = 0; i < 3; i++) {
        const a = i * 1.047;
        X.moveTo(c[0] - Math.cos(a) * 15, c[1] - Math.sin(a) * 7.5);
        X.lineTo(c[0] + Math.cos(a) * 15, c[1] + Math.sin(a) * 7.5);
      }
      X.stroke();
      q.o(w / 2, h / 2, 31, 3, '#d8a03a');
    }),
    chain: mk((q, w, h, s, L, x, y) => {
      for (let i = 0; i < 3; i++) {
        const p = iso(x + w / 2, y + h / 2, i * 4.5),
          r = 17 - i * 3;
        X.strokeStyle = tint('#1a1614', L);
        X.lineWidth = 5.4;
        X.beginPath();
        X.ellipse(p[0], p[1], r, r / 2, 0, 0, 7);
        X.stroke();
        X.save();
        X.setLineDash([4, 2.5]);
        X.strokeStyle = tint('#8d9294', L);
        X.lineWidth = 3;
        X.stroke();
        X.restore();
      }
    }),
    flag: mk((q, w, h, s, L) => {
      q.b(1, 1, w - 2, h - 2, 0, 4, '#3a3a36');
      q.l('#8d9294', 2.4, [
        [w / 2, h / 2, 4],
        [w / 2, h / 2, 74]
      ]);
      q.o(w / 2, h / 2, 75, 2.6, '#c9a227');
      flatQuad([iso(0, 0, 0), iso(0, 0, 0), iso(0, 0, 0)], '#000', L);
      q.l(s.col || '#7f8a5a', 9, [
        [w / 2 + 3, h / 2 + 2, 68],
        [w / 2 + 6, h / 2 + 5, 54],
        [w / 2 + 4, h / 2 + 4, 40]
      ]);
      q.l('#d8d4b8', 2, [
        [w / 2 + 5, h / 2 + 4, 62],
        [w / 2 + 6, h / 2 + 5, 48]
      ]);
    }),
    sandb: mk((q, w, h) => {
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4 - (r === 2 ? 1 : 0); i++) {
          const a = (i * w) / 4 + (r % 2 ? 4 : 0) + (r === 2 ? 6 : 0);
          q.b(
            a,
            1 + r,
            w / 4 - 1.5,
            h - 2 - r * 2,
            r * 6.5,
            r * 6.5 + 6,
            ['#7d7352', '#6f6749', '#857b5a'][(i + r) % 3]
          );
        }
    }),
    radio: mk((q, w, h) => {
      for (const [a, b] of [
        [2, 2],
        [w - 6, 2],
        [2, h - 6],
        [w - 6, h - 6]
      ])
        q.b(a, b, 4, 4, 0, 14, '#3c4432');
      q.b(0, 0, w, h, 14, 17, '#5a6040');
      q.b(5, 5, 26, 14, 17, 31, '#4a5236');
      q.s(7, 18, 20, 29, '#1d2016');
      q.o(12, 19.5, 25, 3, '#8fe0a4', 1.4);
      q.o(22, 19.5, 27, 1.8, '#d8d4b8');
      q.o(27, 19.5, 27, 1.8, '#d8d4b8');
      q.l('#8d9294', 1.3, [
        [28, 7, 31],
        [32, 4, 60]
      ]);
      q.b(36, 7, 13, 9, 17, 18, '#d8d4b8');
      q.l('#1d2016', 2.6, [
        [38, 16, 19],
        [46, 17, 19]
      ]);
    }),
    rack: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 56, '#2b2e36');
      for (let z = 5; z < 52; z += 7) {
        q.s(2, w - 2, z, z + 5, '#41454f', 1.1);
        q.e(2, h - 2, z, z + 5, '#41454f', 0.8);
        for (let i = 0; i < 3; i++)
          if ((z * 3 + i * 5) % 4) {
            q.o(5 + i * 4, h + 0.5, z + 2.5, 1, ['#8fe0a4', '#ffd98a', '#8f7fff'][(z + i) % 3], 1.8);
            q.o(w + 0.5, h - 5 - i * 4, z + 2.5, 1, ['#8fe0a4', '#ffd98a', '#8f7fff'][(z + i + 1) % 3], 1.6);
          }
      }
      q.l('#1a1614', 2, [
        [4, 4, 56],
        [2, -2, 62],
        [-6, -2, 58]
      ]);
    }),
    wboard: mk((q, w, h) => {
      q.l('#55605e', 2.4, [
        [4, h, 0],
        [10, h - 4, 14],
        [w - 4, h, 0, 1],
        [w - 10, h - 4, 14]
      ]);
      q.b(0, 2, w, 3, 12, 50, '#8d9196');
      const v = (a, z) => [a, 5.5, z],
        q2 = (a0, a1, z0, z1, c) => {
          q.l(c, 1.4, [v(a0, z0), v(a1, z1)], 1);
        };
      q.s(0, 0, 0, 0, '#000');
      q.b(2, 5, w - 4, 0.5, 14, 48, '#e8ebec');
      q2(8, 18, 22, 32, '#8f5fc0');
      q2(18, 27, 32, 27, '#8f5fc0');
      q2(27, 40, 27, 42, '#8f5fc0');
      q.o(47, 6, 38, 4, '#b8322a');
      q.o(47, 6, 38, 2.6, '#e8ebec');
      for (let i = 0; i < 3; i++) q2(40, 54, 28 - i * 4, 28 - i * 4, '#3a3d46');
      q2(8, 8, 18, 44, '#3a3d46');
      q2(8, 36, 18, 18, '#3a3d46');
    }),
    scope: mk((q, w, h) => {
      const m = w / 2;
      q.l('#55605e', 2.8, [
        [4, 4, 0],
        [m, m, 26],
        [w - 3, 6, 0],
        [m, m, 26, 1],
        [m, h - 2, 0]
      ]);
      q.l('#1d1b22', 10, [
        [m - 7, m + 9, 24],
        [m + 10, m - 13, 44]
      ]);
      q.l('#d9dde0', 7.4, [
        [m - 7, m + 9, 24],
        [m + 10, m - 13, 44]
      ]);
      q.l('#8f7fc0', 8.4, [
        [m + 8, m - 11, 42],
        [m + 11, m - 14, 45]
      ]);
      q.o(m - 8, m + 10, 23, 2.6, '#1d1b22');
    }),
    wheelp: mk((q, w, h, s, L) => {
      const n = 22,
        R_ = h / 2 - 1,
        P = Array.from({ length: n + 1 }, (_, i) => [
          w / 2,
          h / 2 + Math.cos((i / n) * 6.2832) * R_,
          R_ + 2 + Math.sin((i / n) * 6.2832) * R_
        ]);
      for (let i = 0; i < 5; i++) {
        const a = i * 0.6283;
        q.l('#7d5a3c', 3, [
          [w / 2, h / 2 - Math.cos(a) * R_, R_ + 2 - Math.sin(a) * R_],
          [w / 2, h / 2 + Math.cos(a) * R_, R_ + 2 + Math.sin(a) * R_]
        ]);
      }
      q.l('#2b2320', 6.4, P);
      q.l('#9a6a3c', 4, P);
      q.o(w / 2 + 2, h / 2, R_ + 2, 4.6, '#8d9294');
    }),
    forge: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 20, '#5a3a30');
      for (let z = 5; z < 20; z += 5) {
        q.s(0, w, z, z + 0.8, '#2b1a14');
        q.e(0, h, z, z + 0.8, '#2b1a14');
      }
      q.b(-1, -1, w + 2, h + 2, 20, 23, '#4a4541');
      q.t(7, 7, w - 7, h - 7, 23.4, '#1a0f0b');
      q.t(10, 10, w - 10, h - 10, 23.7, '#ff7a2c', 1.7);
      for (const [a, b] of [
        [15, 14],
        [24, 20],
        [31, 15],
        [20, 25],
        [28, 25]
      ])
        q.o(a, b, 25, 3, '#ffd07a', 1.7);
      q.b(8, -1, w - 16, 9, 40, 58, '#3a3633');
      q.l('#4a4541', 3, [
        [8, 3, 23],
        [8, 3, 42],
        [w - 8, 3, 23, 1],
        [w - 8, 3, 42]
      ]);
      q.g(w / 2, h / 2, 28, 46, 'rgba(255,130,50,.62)');
    }),
    anvil: mk((q, w, h) => {
      q.b(6, 4, w - 12, h - 8, 0, 10, '#6d4e33');
      q.b(8, 5, w - 16, h - 10, 10, 14, '#3f4446');
      q.b(2, 3, w - 6, h - 6, 14, 20, '#5a6164');
      q.b(w - 5, h / 2 - 2, 7, 4, 15.5, 19, '#6d7578');
      q.l('#8a4a2c', 2.4, [
        [6, h - 6, 21],
        [18, 5, 21]
      ]);
    }),
    mannq: mk((q, w, h, s, L, x, y) => {
      const m = w / 2;
      q.b(2, 2, w - 4, h - 4, 0, 3, '#4b3324');
      q.l('#4b3324', 3, [
        [m, m, 3],
        [m, m, 22]
      ]);
      q.l('#cfb896', 13, [
        [m, m, 26],
        [m, m, 36]
      ]);
      q.l('#cfb896', 5, [
        [m, m, 38],
        [m, m, 44]
      ]);
      const p = iso(x + m, y + m, 41);
      X.strokeStyle = tint('#ffffff', L, 1.15);
      X.lineWidth = 4.4;
      X.beginPath();
      X.ellipse(p[0], p[1], 5, 2.5, 0, -0.5, 6.2);
      X.stroke();
      q.o(m, m + 3, 38, 1.2, '#c9a227');
    }),
    press: mk((q, w, h) => {
      q.b(3, 3, w - 6, h - 6, 0, 16, '#55605e');
      q.b(0, 0, w, h, 16, 19, '#cfc7b3');
      q.b(6, 5, w - 26, h - 10, 24, 28, '#8d9294');
      q.l('#3a3430', 3, [
        [10, 4, 19],
        [10, 4, 34],
        [w - 24, 4, 34],
        [w - 24, 4, 19]
      ]);
      q.l('#7d2f2a', 3, [
        [w / 2 - 8, h - 6, 28],
        [w / 2 - 8, h + 4, 40]
      ]);
      for (let i = 0; i < 4; i++) q.b(w - 17, 5 + i, 12, 12, 19 + i * 2.5, 21 + i * 2.5, i % 2 ? '#f4f0e6' : '#ddd6c4');
      q.g(w * 0.35, h * 0.5, 32, 18, 'rgba(220,225,230,.25)');
    }),
    copier: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 26, '#c3c5c2');
      q.s(3, w - 3, 3, 9, '#8d9196');
      q.s(3, w - 3, 11, 17, '#8d9196');
      q.b(0, 0, w, h * 0.8, 26, 30, '#d9dbd8');
      q.t(4, h * 0.82, w - 10, h - 1, 26.4, '#33383f');
      q.t(w - 9, h * 0.84, w - 4, h - 2, 26.5, '#8fe0a4', 1.5);
      q.t(-6, 6, 2, 18, 20, '#f4f1e8');
      q.b(8, 5, 16, 10, 30, 32, '#f4f1e8');
    }),
    cooler: mk((q, w, h, s, L, x, y) => {
      q.b(1, 1, w - 2, h - 2, 0, 24, '#d9dbd8');
      q.s(4, w - 4, 13, 20, '#33383f');
      q.o(6, h, 18, 1.5, '#4a8ac0', 1.3);
      q.o(w - 6, h, 18, 1.5, '#d2553f', 1.3);
      const p = iso(x + w / 2, y + h / 2, 24),
        g = X.createLinearGradient(p[0] - 8, 0, p[0] + 8, 0);
      g.addColorStop(0, tint('#8fc3dc', L, 1.1));
      g.addColorStop(1, tint('#4a7f9c', L, 0.9));
      X.fillStyle = g;
      X.beginPath();
      X.moveTo(p[0] - 4, p[1]);
      X.lineTo(p[0] - 8, p[1] - 6);
      X.lineTo(p[0] - 8, p[1] - 20);
      X.ellipse(p[0], p[1] - 20, 8, 4, 0, 3.14, 6.28);
      X.lineTo(p[0] + 8, p[1] - 6);
      X.lineTo(p[0] + 4, p[1]);
      X.fill();
    }),
    plantp: mk((q, w, h, s, L, x, y) => {
      q.b(3, 3, w - 6, h - 6, 0, 13, '#d9dbd8');
      q.t(4, 4, w - 4, h - 4, 13.2, '#2b1f16');
      const p = iso(x + w / 2, y + h / 2, 13);
      for (let i = 0; i < 11; i++) {
        const a = -1.57 + (i - 5) * 0.27,
          l = 25 - Math.abs(i - 5) * 1.6;
        X.strokeStyle = tint(i % 2 ? '#3f6a3c' : '#5a8a4c', L, 1.05);
        X.lineWidth = 4;
        X.lineCap = 'round';
        X.beginPath();
        X.moveTo(p[0], p[1]);
        X.quadraticCurveTo(
          p[0] + Math.cos(a) * l * 0.6,
          p[1] + Math.sin(a) * l,
          p[0] + Math.cos(a) * l * 1.2,
          p[1] + Math.sin(a) * l * 0.85
        );
        X.stroke();
      }
    }),
    candles: mk((q, w, h) => {
      q.b(0, 0, w, h, 0, 2, '#5a5850');
      for (const [a, b, z] of [
        [4, 5, 14],
        [11, 4, 19],
        [16, 9, 11],
        [6, 13, 9],
        [13, 15, 15]
      ]) {
        q.l('#ece6d0', 3.6, [
          [a, b, 2],
          [a, b, z]
        ]);
        q.o(a, b, z + 3, 1.8, '#ffe3a0', 1.7);
        q.g(a, b, z + 3, 9, 'rgba(255,214,130,.55)');
      }
    }),
    basin: mk((q, w, h, s, L, x, y) => {
      const p = iso(x + w / 2, y + h / 2),
        R_ = w * 0.62;
      X.fillStyle = tint('#55625c', L, 0.7);
      X.beginPath();
      X.ellipse(p[0], p[1], R_, R_ / 2, 0, 0, 3.15);
      X.lineTo(p[0] - R_, p[1] - 17);
      X.lineTo(p[0] + R_, p[1] - 17);
      X.lineTo(p[0] + R_, p[1]);
      X.fill();
      X.fillStyle = tint('#7d8c84', L, 1.1);
      X.beginPath();
      X.ellipse(p[0], p[1] - 17, R_, R_ / 2, 0, 0, 7);
      X.fill();
      const g = X.createRadialGradient(p[0], p[1] - 17, 0, p[0], p[1] - 17, R_);
      g.addColorStop(0, tint('#9fe8d0', L, 1.5));
      g.addColorStop(1, tint('#1f4a44', L, 1.2));
      X.fillStyle = g;
      X.beginPath();
      X.ellipse(p[0], p[1] - 17, R_ * 0.82, R_ * 0.41, 0, 0, 7);
      X.fill();
      X.strokeStyle = tint('#d8f0e4', L);
      X.lineWidth = 1;
      for (const k of [0.3, 0.55]) {
        X.beginPath();
        X.ellipse(p[0], p[1] - 17, R_ * k, (R_ * k) / 2, 0, 0, 7);
        X.stroke();
      }
    }),
    cushion: mk((q, w, h) => {
      q.b(1, 1, w - 2, h - 2, 0, 6, '#2b5a50');
      q.b(3, 3, w - 6, h - 6, 6, 8, '#74b8a4');
    })
  });
}

/* ---------- keep the stairs clear ---------- */
const STAIRS = [];
for (const q of ROOMS)
  for (const s of q.keep)
    if (s.pr === undefined && s.w === 42 && s.h === 92)
      STAIRS.push({ x: s.x - 6, y: s.y - 4, w: 54, h: 110, r: q.id, up: s.x > W });
const onStair = (x, y, m = 0) => STAIRS.find(s => x > s.x - m && x < s.x + s.w + m && y > s.y - m && y < s.y + s.h + m);
const offStair = o => {
  const s = onStair(o.x, o.y, 8);
  if (!s) return o;
  const q = ROOMS[s.r];
  for (let r = 20; r < 220; r += 14)
    for (let i = 0; i < 16; i++) {
      const x = s.x + s.w / 2 + Math.cos(i * 0.3927) * r,
        y = s.y + s.h + Math.sin(i * 0.3927) * r;
      if (
        x > q.x + 26 &&
        x < q.x + q.w - 26 &&
        y > q.y + 26 &&
        y < q.y + q.h - 26 &&
        !onStair(x, y, 12) &&
        openAt(x, y, 14)
      ) {
        o.x = Math.round(x);
        o.y = Math.round(y);
        return o;
      }
    }
  return o;
};
for (const c of chests) offStair(c);
{
  scatter.after(seed => {
    for (const L of [CRATES, STICKS, RAGS, SCRAPS]) for (const c of L) if (onStair(c.x, c.y, 10)) offStair(c);
  });
  let sT = 0;
  stepWorld.after(dt => {
    if ((sT -= dt) > 0) return;
    sT = 0.4;
    for (const c of corpses)
      if (!c.sOK) {
        c.sOK = 1;
        if (!c.art) offStair(c);
      }
    for (const e of ents)
      if (e.man && !e.fix && !e.tgt && !e.crew && !e.route && Math.abs(e.x - G.x) < 900 && onStair(e.x, e.y)) {
        const p = offStair({ x: e.x, y: e.y });
        e.home = e.guard ? { x: p.x, y: p.y } : e.home;
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        e.x += Math.cos(a) * 16;
        e.y += Math.sin(a) * 16;
        collide(e, e.r);
      }
  });
}
