// Slack Water: how you go. The street keeps the last few seconds, then the screen says it.
let DIE = null;
const K01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
  eI = u => u * u,
  eS = u => u * u * (3 - 2 * u),
  LIMP = [
    [-2, 19, 20],
    [4, -17, 6]
  ],
  armTo = (A, B, u) => A.map((p, i) => p.map((v, j) => v + (B[i][j] - v) * u));
const DWHY = {
  'a Pilot Light': 'fire',
  'a Molotov': 'fire',
  'a Stoker': 'fire',
  'a Lamplighter': 'fire',
  'a Live Wire': 'shock',
  'a Collar Press': 'crush',
  'the Gyre': 'gyre',
  'an Undertow': 'sink',
  'High Water': 'sink',
  'an Updraft': 'up',
  'a Bell Jar': 'choke',
  'silt sickness': 'choke',
  'a silt grenade': 'choke',
  'a Gullet': 'choke',
  'the Loom': 'loom',
  'your Second Shift': 'twin',
  'the void': 'gone',
  'the Turn': 'gone',
  'pain and fear': 'mind',
  'a Grenade': 'blast',
  'a Towmule': 'blast',
  'a Boar': 'blast',
  thirst: 'faint',
  hunger: 'faint',
  'blood loss': 'bleed'
};
let deathOf = (why, part) =>
  part === 'mind'
    ? 'mind'
    : DWHY[why] ||
      (/molotov|fire|burn/i.test(why)
        ? 'fire'
        : /grenade|blast|explo/i.test(why)
          ? 'blast'
          : /silt/i.test(why)
            ? 'choke'
            : SHOTS.has(why)
              ? part === 'head'
                ? 'head'
                : pick(['shot', 'spin', 'knees'])
              : /^a |^an /.test(why)
                ? 'mauled'
                : 'bleed');
const flail = (t, s = 1) => [
  [6 + Math.sin(t * 19) * 9 * s, 10 + Math.sin(t * 13) * 5, 20 + Math.sin(t * 17) * 13 * s],
  [6 + Math.cos(t * 18) * 9 * s, -10 + Math.sin(t * 15) * 5, 20 + Math.cos(t * 16) * 13 * s]
];
const thud = (v = 1) => {
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerT(t, 92, 0.22, 0.9 * v, 'triangle', 36);
    layerN(t, 340, 0.16, 0.7 * v, 'lowpass');
    layerN(t + 0.05, 1300, 0.09, 0.22 * v);
  }
  shake = Math.min(10, shake + 5 * v);
  for (let i = 0; i < 4; i++)
    fx.push({
      t: 'sm',
      x: DIE.px + R(-24, 24),
      y: DIE.py + R(-24, 24),
      z: 2,
      vx: R(-34, 34),
      vy: R(-34, 34),
      l: R(0.2, 0.5)
    });
};
const gore = (n, z = 34, a = null, v0 = 160) => {
  if (!SET.blood) n = (n / 4) | 0;
  for (let i = 0; i < n; i++) {
    const q = a === null ? R(0, 6.3) : a + R(-0.7, 0.7),
      v = R(30, v0);
    fx.push({
      t: 'p',
      x: DIE.x,
      y: DIE.y,
      z: z + R(-6, 8),
      vx: Math.cos(q) * v,
      vy: Math.sin(q) * v,
      vz: R(-10, 120),
      c: i % 4 ? '#7a1712' : '#a8261c',
      s: R(1.8, 4.4),
      l: R(0.3, 0.8)
    });
  }
};
const zap = v => {
    if (AC?.state !== 'running' || !G.vol) return;
    const t = AC.currentTime;
    layerT(t, R(90, 130), 0.12, 0.3 * v, 'sawtooth', R(50, 80));
    layerN(t, R(3000, 6000), 0.07, 0.4 * v, 'bandpass', 2);
  },
  crack = v => {
    if (AC?.state !== 'running' || !G.vol) return;
    const t = AC.currentTime;
    layerN(t, R(700, 2400), R(0.02, 0.06), R(0.12, 0.4) * v, 'bandpass', 2.5);
    layerN(t, 190, 0.24, 0.28 * v, 'lowpass');
  },
  gasp = (f, v) => {
    if (AC?.state === 'running' && G.vol) sweep(AC.currentTime, f, f * 0.45, 0.34, v, 3);
  };
/* every way to go: how long, what happens when, and the shape of the body at each moment */
const FALLS = {
  shot: {
    T: 2.2,
    ev: [
      [
        0,
        () => {
          gore(18, 38, DIE.a, 230);
          foley('wet', 1);
        }
      ],
      [0.98, () => thud()],
      [1.5, () => gore(4, 6)]
    ],
    at: t => {
      const j = Math.sin(K01(t, 0, 0.22) * 3.14),
        f = eI(K01(t, 0.42, 0.98));
      return {
        go: 11 * eS(K01(t, 0, 0.5)) + 12 * f,
        flinch: j * 0.9,
        cr: 0.35 * K01(t, 0.2, 0.5) * (1 - f),
        fall: f,
        back: 1,
        arms: armTo(
          [
            [2 - j * 9, 13, 22 + j * 10],
            [-2 - j * 9, -14, 17 + j * 12]
          ],
          LIMP,
          f
        ),
        pool: K01(t, 1.1, 2.2)
      };
    }
  },
  spin: {
    T: 2.3,
    ev: [
      [
        0,
        () => {
          gore(16, 38, DIE.a, 230);
          foley('wet', 1);
        }
      ],
      [1.06, () => thud()]
    ],
    at: t => {
      const s = 1 - (1 - K01(t, 0, 0.7)) ** 2,
        f = eI(K01(t, 0.5, 1.06));
      return {
        go: 16 * s,
        turn: 2.6 * s,
        flinch: 0.7 * (1 - s),
        mv: 0.5 * (1 - f),
        step: t * 90,
        fall: f,
        back: -1,
        arms: armTo(
          [
            [-3, 17, 23],
            [7, -16, 14]
          ],
          LIMP,
          f
        ),
        pool: K01(t, 1.2, 2.3)
      };
    }
  },
  knees: {
    T: 3,
    ev: [
      [
        0,
        () => {
          gore(12, 34, DIE.a, 200);
          foley('wet', 1);
        }
      ],
      [
        0.72,
        () => {
          thud(0.4);
        }
      ],
      [1.1, () => gasp(900, 0.35)],
      [2.1, () => thud()]
    ],
    at: t => {
      const k = eI(K01(t, 0.2, 0.72)),
        f = eI(K01(t, 1.55, 2.1));
      return {
        go: 7 * K01(t, 0, 0.4),
        cr: k,
        flinch: 0.5 * (1 - K01(t, 0, 0.3)),
        lean: 3 * k + Math.sin(t * 5) * 1.2 * k,
        fall: f,
        back: -1,
        arms: armTo(
          [
            [8, 2, 7],
            [8, -3, 4]
          ],
          LIMP,
          f
        ),
        pool: K01(t, 0.9, 3)
      };
    }
  },
  head: {
    T: 1.9,
    ev: [
      [
        0,
        () => {
          gore(26, 52, DIE.a, 260);
          foley('wet', 1.2);
        }
      ],
      [0.46, () => thud(1.1)]
    ],
    at: t => {
      const f = eI(K01(t, 0.06, 0.46));
      return {
        go: 16 * f,
        flinch: 1 - f,
        cr: 0.5 * K01(t, 0.04, 0.3) * (1 - f),
        fall: f,
        back: 1,
        arms: armTo(
          [
            [1, 10, 3],
            [1, -10, 3]
          ],
          LIMP,
          f
        ),
        pool: K01(t, 0.6, 1.9)
      };
    }
  },
  bleed: {
    T: 3.1,
    ev: [
      [0.1, () => gasp(700, 0.3)],
      [0.95, () => thud(0.4)],
      [2.3, () => thud(0.9)]
    ],
    at: t => {
      const k = eI(K01(t, 0.45, 0.95)),
        f = eI(K01(t, 1.7, 2.3));
      return {
        mv: 0.3 * (1 - k),
        step: t * 40,
        sway: Math.sin(t * 3.4) * 4 * (1 - k),
        cr: k,
        lean: 2 + 4 * k + Math.sin(t * 2.6) * 1.5,
        fall: f,
        back: -1,
        arms: armTo(
          [
            [8, 1, 6],
            [7, -5, 1]
          ],
          LIMP,
          f
        ),
        pool: K01(t, 0, 2.9) * 1.25
      };
    }
  },
  faint: {
    T: 3,
    ev: [
      [0.2, () => gasp(600, 0.25)],
      [1.15, () => thud(0.3)],
      [2.25, () => thud(0.8)]
    ],
    at: t => {
      const k = eI(K01(t, 0.7, 1.15)),
        f = eI(K01(t, 1.7, 2.25));
      return {
        sway: Math.sin(t * 2.8) * 6 * (1 - k),
        cr: k,
        lean: 4 * k + 2,
        fall: f,
        back: -1,
        arms: armTo(
          [
            [6, 8, -2 - 6 * k],
            [6, -8, -2 - 6 * k]
          ],
          LIMP,
          f
        ),
        grey: 0.4 * K01(t, 0.5, 2.5)
      };
    }
  },
  mauled: {
    T: 2.4,
    ev: [
      [
        0,
        () => {
          gore(22, 34, DIE.a, 240);
          foley('wet', 1.2);
          foley('stab', 0.8);
        }
      ],
      [0.5, () => thud(1.1)],
      [
        0.95,
        () => {
          gore(9, 8);
          foley('wet', 0.7);
        }
      ],
      [
        1.35,
        () => {
          gore(7, 8);
          foley('wet', 0.5);
        }
      ]
    ],
    at: t => {
      const u = K01(t, 0, 0.5),
        f = eS(K01(t, 0.02, 0.44)),
        w = t > 0.6 ? Math.exp(-(t - 0.6) * 1.7) : 0;
      return {
        go: 34 * (1 - (1 - u) ** 2),
        z: 15 * 4 * u * (1 - u),
        fall: f,
        back: 1,
        sway: w * Math.sin(t * 26) * 2.4,
        arms: armTo(flail(t), LIMP, K01(t, 0.9, 1.8)),
        pool: K01(t, 0.7, 2.3)
      };
    }
  },
  blast: {
    T: 2.5,
    ev: [
      [
        0,
        () => {
          gore(16, 30);
          for (let i = 0; i < 14; i++)
            fx.push({
              t: 'sm',
              x: DIE.x + R(-14, 14),
              y: DIE.y + R(-14, 14),
              z: R(4, 40),
              vx: R(-70, 70),
              vy: R(-70, 70),
              l: R(0.6, 1.3)
            });
        }
      ],
      [0.82, () => thud(1.5)],
      [1.12, () => thud(0.5)]
    ],
    at: t => {
      const u = K01(t, 0, 0.82),
        b = K01(t, 0.82, 1.12),
        f = eS(K01(t, 0, 0.3));
      return {
        go: 78 * u + 12 * b,
        z: 62 * 4 * u * (1 - u) + 9 * 4 * b * (1 - b),
        fall: 0.92 * f,
        back: 1,
        rot: -DIE.dir * (1 - u) * u * 5,
        turn: 1.2 * u,
        arms: armTo(flail(t * 0.8), LIMP, b),
        char: 0.4,
        pool: K01(t, 1.2, 2.5)
      };
    }
  },
  fire: {
    T: 3.7,
    ev: [
      [
        0,
        () => {
          crack(1.4);
          if (AC?.state === 'running' && G.vol) sweep(AC.currentTime, 200, 1400, 0.4, 0.8, 0.7);
        }
      ],
      [0.35, () => gasp(1300, 0.5)],
      [0.95, () => gasp(1500, 0.55)],
      [1.55, () => gasp(1100, 0.5)],
      [2.15, () => thud(0.4)],
      [2.72, () => thud(0.9)]
    ],
    tick(t) {
      if (rnd() < 0.5) crack(t < 3 ? 0.8 : 0.5);
      for (let i = 0; i < 2; i++)
        fx.push({
          t: 'em',
          x: DIE.px + R(-9, 9),
          y: DIE.py + R(-9, 9),
          z: R(4, t < 2.6 ? 54 : 16),
          vx: R(-20, 20),
          vy: R(-20, 20),
          l: R(0.5, 1.3)
        });
      if (rnd() < 0.5)
        fx.push({
          t: 'sm',
          x: DIE.px + R(-6, 6),
          y: DIE.py + R(-6, 6),
          z: 50,
          vx: R(-8, 8),
          vy: R(-8, 8),
          l: R(0.8, 1.5)
        });
    },
    at: t => {
      const run = 1 - K01(t, 1.7, 1.95),
        a = t * 4.6,
        k = eI(K01(t, 1.85, 2.15)),
        f = eI(K01(t, 2.3, 2.72)),
        r = 19 * K01(t, 0, 0.4) * (0.35 + 0.65 * run);
      return {
        ox: Math.cos(a) * r,
        oy: Math.sin(a) * r,
        face: a + 1.57 + Math.sin(t * 11) * 0.5,
        mv: run,
        step: t * 210,
        cr: k,
        fall: f,
        back: -1,
        arms: armTo(flail(t, 1 - k * 0.5), LIMP, f),
        flame: K01(t, 0, 0.35),
        flat: f,
        char: 0.9 * K01(t, 0.5, 3),
        warm: 1
      };
    }
  },
  shock: {
    T: 2.8,
    ev: [
      [
        1.18,
        () => {
          zap(1.4);
        }
      ],
      [1.62, () => thud(1)],
      [2.05, () => zap(0.5)]
    ],
    tick(t) {
      if (t < 1.2 && rnd() < 0.55) zap(1);
      if (t > 0.7 && rnd() < 0.3)
        fx.push({
          t: 'sm',
          x: DIE.px + R(-5, 5),
          y: DIE.py + R(-5, 5),
          z: t < 1.4 ? 58 : 10,
          vx: R(-6, 6),
          vy: R(-6, 6),
          l: R(0.8, 1.5)
        });
    },
    at: t => {
      const on = t < 1.18,
        f = eI(K01(t, 1.22, 1.62)),
        tw = t > 2.02 && t < 2.2;
      return {
        sway: (on || tw ? R(-1, 1) : 0) * 3.2,
        z: on ? 2 + R(0, 3) : 0,
        flinch: on ? 0.4 + R(0, 0.4) : 0,
        fall: f,
        back: 1,
        go: 10 * f,
        arms: armTo(
          [
            [9 + R(-2, 2) * on, 15, 13 + R(-3, 3) * on],
            [8 + R(-2, 2) * on, -15, 15 + R(-3, 3) * on]
          ],
          LIMP,
          f
        ),
        arc: on ? 1 : tw ? 0.5 : 0,
        char: 0.55 * K01(t, 0.3, 1.3),
        blue: on && rnd() < 0.5 ? 0.75 : 0
      };
    }
  },
  crush: {
    T: 2.1,
    ev: [
      [
        0.2,
        () => {
          thud(2);
          gore(34, 6, null, 260);
          foley('metal', 1.4);
          foley('wet', 1.4);
          shake = 12;
        }
      ]
    ],
    at: t => {
      const s = K01(t, 0.16, 0.21),
        b = K01(t, 0.21, 0.5);
      return {
        cr: 0.9 * K01(t, 0, 0.16),
        arms: [
          [5, 7, 34],
          [5, -7, 34]
        ],
        sy: 1 - s * (0.88 - 0.05 * Math.sin(b * 9) * (1 - b)),
        sx: 1 + s * 0.75,
        press: K01(t, 0, 0.2) * (1 - K01(t, 0.45, 1)),
        pool: K01(t, 0.2, 0.7) * 1.35
      };
    }
  },
  gyre: {
    T: 2.7,
    ev: [
      [0, () => gasp(1200, 0.5)],
      [
        2.05,
        () => {
          thud(1.4);
          gore(20, 24, null, 300);
          for (let i = 0; i < 16; i++)
            fx.push({
              t: 'p',
              x: DIE.x,
              y: DIE.y,
              z: 26,
              vx: R(-190, 190),
              vy: R(-190, 190),
              c: i % 2 ? '#8f86c8' : '#d9d4f2',
              s: R(2, 4),
              l: R(0.3, 0.7)
            });
        }
      ]
    ],
    tick(t) {
      if (t < 2 && AC?.state === 'running' && G.vol && rnd() < 0.3)
        layerT(AC.currentTime, 60 + t * 90, 0.3, 0.3, 'sine', 90 + t * 120);
    },
    at: t => {
      const u = K01(t, 0, 2.05),
        r = 34 * (1 - u) * K01(t, 0, 0.3),
        a = u * u * 22;
      return {
        ox: Math.cos(a) * r,
        oy: Math.sin(a) * r,
        z: 34 * eS(u),
        rot: u * u * 26,
        sx: 1 - 0.93 * u ** 3,
        sy: 1 - 0.93 * u ** 3,
        arms: flail(t),
        alpha: t < 2.05 ? 1 : 0,
        swirl: 1 - K01(t, 2.05, 2.5)
      };
    }
  },
  sink: {
    T: 3.3,
    ev: [
      [
        0,
        () => {
          foley('wet', 1);
          gasp(800, 0.4);
        }
      ],
      [0.9, () => gasp(1000, 0.45)],
      [1.8, () => foley('wet', 0.7)],
      [
        2.5,
        () => {
          if (AC?.state === 'running' && G.vol)
            for (let i = 0; i < 5; i++) layerT(AC.currentTime + i * 0.13, R(280, 480), 0.09, 0.14, 'sine', R(560, 800));
        }
      ]
    ],
    at: t => ({
      sink: 74 * (1 - (1 - K01(t, 0.1, 2.5)) ** 1.6),
      sway: Math.sin(t * 9) * 2.4 * (1 - K01(t, 1.6, 2.4)),
      arms: [
        [4 + Math.sin(t * 7) * 5, 6, 24 + 12 * K01(t, 0.3, 1.2)],
        [3 + Math.cos(t * 6) * 4, -7, 20 + 13 * K01(t, 0.5, 1.4)]
      ],
      water: K01(t, 0, 0.5)
    })
  },
  up: {
    T: 2.7,
    ev: [
      [
        0,
        () => {
          if (AC?.state === 'running' && G.vol) sweep(AC.currentTime, 200, 1800, 0.9, 0.8, 0.8);
        }
      ],
      [
        1.5,
        () => {
          thud(1.9);
          gore(24, 6, null, 220);
          foley('wet', 1.2);
        }
      ],
      [1.78, () => thud(0.4)]
    ],
    at: t => {
      const u = K01(t, 0, 1.12),
        d = K01(t, 1.12, 1.5),
        b = K01(t, 1.5, 1.78);
      return {
        z: 150 * eS(u) * (1 - d * d) + 7 * 4 * b * (1 - b),
        rot: DIE.dir * (Math.sin(t * 2.2) * 0.5 * (1 - d)),
        turn: t * 2.4 * (1 - d) + 2.7 * d,
        fall: 0.95 * eS(K01(t, 0.7, 1.4)),
        back: 1,
        arms: armTo(flail(t * 0.7), LIMP, d),
        pool: K01(t, 1.55, 2.7),
        dust: 1 - K01(t, 1.1, 1.3)
      };
    }
  },
  choke: {
    T: 3.2,
    ev: [
      [0.1, () => gasp(1500, 0.5)],
      [0.7, () => gasp(1700, 0.45)],
      [1.1, () => thud(0.3)],
      [1.5, () => gasp(1300, 0.35)],
      [2.55, () => thud(0.8)]
    ],
    tick(t) {
      if (DIE.why !== 'a Bell Jar' && t < 2.4 && rnd() < 0.5)
        fx.push({
          t: 'sm',
          x: DIE.px + Math.cos(DIE.f0) * 10 + R(-4, 4),
          y: DIE.py + Math.sin(DIE.f0) * 10 + R(-4, 4),
          z: t > 1.1 ? 38 : 52,
          vx: Math.cos(DIE.f0) * 20,
          vy: Math.sin(DIE.f0) * 20,
          l: R(0.6, 1.1)
        });
    },
    at: t => {
      const k = eI(K01(t, 0.75, 1.1)),
        f = eI(K01(t, 2, 2.55)),
        h = Math.sin(t * 13) * (1 - K01(t, 1.6, 2.1));
      return {
        sway: h * 1.6,
        cr: k,
        lean: 2 + h * 1.6 + 3 * k,
        fall: f,
        back: -1,
        arms: armTo(
          [
            [6, 2.4 + h, 19],
            [6, -2.4 + h, 18]
          ],
          LIMP,
          f
        ),
        grey: 0.55 * K01(t, 0.4, 2.6),
        jar: DIE.why === 'a Bell Jar' ? K01(t, 0, 0.4) : 0
      };
    }
  },
  loom: {
    T: 2.6,
    ev: [0, 0.13, 0.24, 0.36, 0.46, 0.57, 0.7]
      .map((s, i) => [
        s,
        () => {
          gore(9, R(14, 50), R(0, 6.3), 210);
          foley('blade', 0.7);
          DIE.cuts.push([t => t, i, R(-1.1, 1.1), R(8, 58), s]);
        }
      ])
      .concat([
        [1.12, () => thud(0.5)],
        [1.5, () => thud(0.8)]
      ]),
    at: t => {
      const j = t < 0.8 ? Math.sin(t * 60) : 0,
        k = eI(K01(t, 0.86, 1.12)),
        f = eI(K01(t, 1.15, 1.5));
      return {
        sway: j * 2.2,
        flinch: t < 0.8 ? 0.5 : 0,
        cr: k,
        fall: f,
        back: DIE.dir,
        arms: armTo(
          [
            [3 + j * 3, 14, 18],
            [3 - j * 3, -14, 18]
          ],
          LIMP,
          f
        ),
        threads: 1 - K01(t, 0.9, 1.3),
        pool: K01(t, 0.5, 2.2) * 1.2
      };
    }
  },
  twin: {
    T: 2.6,
    ev: [
      [0.1, () => gasp(500, 0.3)],
      [
        0.82,
        () => {
          thud(1.3);
          gore(14, 36, DIE.a, 230);
          if (AC?.state === 'running' && G.vol) strike(AC.currentTime, 330, 1.6, 0.2, [1, 2.02, 3.01]);
        }
      ],
      [1.35, () => thud(0.8)]
    ],
    at: t => {
      const f = eI(K01(t, 0.84, 1.35));
      return {
        go: 22 * f,
        fall: f,
        back: 1,
        flinch: t > 0.82 ? 1 - f : 0,
        arms: armTo(
          t < 0.82
            ? [
                [9, 6, 17],
                [9, -6, 17]
              ]
            : flail(t),
          LIMP,
          f
        ),
        twin: t < 0.86 ? 1 - K01(t, 0, 0.82) : -1,
        flash: 1 - Math.abs(K01(t, 0.74, 0.98) * 2 - 1),
        pool: K01(t, 1.4, 2.6)
      };
    }
  },
  gone: {
    T: 3,
    ev: [
      [
        0,
        () => {
          if (AC?.state === 'running' && G.vol) {
            layerT(AC.currentTime, 220, 2.6, 0.3, 'sine', 40);
            layerT(AC.currentTime, 223, 2.6, 0.3, 'sine', 38);
          }
        }
      ]
    ],
    tick(t) {
      if (t > 0.5 && t < 2.2)
        for (let i = 0; i < 3; i++)
          fx.push({
            t: 'p',
            x: DIE.px + R(-9, 9),
            y: DIE.py + R(-9, 9),
            z: R(4, 62),
            vx: R(-16, 16),
            vy: R(-16, 16),
            vz: R(40, 130),
            c: i ? '#0a0812' : '#8f8ab0',
            s: R(2, 5),
            l: R(0.6, 1.3)
          });
    },
    at: t => ({
      z: 16 * eS(K01(t, 0.3, 2)),
      fall: 0,
      arms: [
        [-4, 12 + 3 * K01(t, 0, 1), 12 + 6 * K01(t, 0.2, 1.4)],
        [-4, -12, 12 + 6 * K01(t, 0.2, 1.4)]
      ],
      lean: -5 * K01(t, 0.1, 1),
      night: K01(t, 0, 1),
      alpha: 1 - eS(K01(t, 1.2, 2.4))
    })
  },
  mind: {
    T: 3.3,
    ev: [
      [
        0,
        () => {
          gasp(900, 0.4);
          if (AC?.state === 'running' && G.vol) layerT(AC.currentTime, 52, 3, 0.5, 'sine', 47);
        }
      ],
      [0.95, () => thud(0.4)],
      [1.4, () => gasp(1100, 0.35)],
      [2.65, () => thud(0.8)]
    ],
    at: t => {
      const k = eI(K01(t, 0.5, 0.95)),
        f = eI(K01(t, 2.1, 2.65));
      return {
        sway: Math.sin(t * 7) * 2.2 * (1 - f),
        cr: k,
        lean: 3 + Math.sin(t * 3.5) * 3,
        fall: f,
        back: DIE.dir,
        arms: armTo(
          [
            [3, 5, 27],
            [3, -5, 27]
          ],
          LIMP,
          f
        ),
        iris: K01(t, 0.2, 2.8)
      };
    }
  }
};
const DCV = document.createElement('canvas'),
  DS_ = 200;
function dieBody(q, o) {
  // the figure on its own sheet, weathered like everyone else, then set down however he fell
  const z = M0[0],
    n = Math.ceil(DS_ * z);
  if (DCV.width !== n) DCV.width = DCV.height = n;
  const g = DCV.getContext('2d'),
    oX = X,
    oM = M0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, n, n);
  X = g;
  M0 = [z, (DS_ / 2) * z, DS_ * 0.72 * z];
  upright();
  try {
    person(0, 0, {
      f: G.f,
      suit: G.suit?.k,
      hat: G.head?.k,
      me: 1,
      pk: G.back?.k,
      seed: 3,
      wound: o.pool ? 0.24 + 0.26 * Math.min(1, o.pool) : 0.1,
      ...o
    });
  } finally {
    X = oX;
    M0 = oM;
  }
  patina(DCV, FIGH(z));
  const over = (c, a) => {
    if (!(a > 0)) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = Math.min(1, a);
    g.fillStyle = c;
    g.fillRect(0, 0, n, n);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  };
  over('#0b0807', o.char);
  over('#8d8a86', (o.grey || 0) * 0.5);
  over('#dfeaff', o.blue);
  over('#05040a', o.night);
  over(o.ghost ? '#a9c4d6' : '#fff', o.ghost ? 0.75 : o.flash);
  X.save();
  X.globalAlpha = o.alpha ?? 1;
  if (o.sink) {
    X.beginPath();
    X.rect(q[0] - 90, q[1] - 190, 180, 194);
    X.clip();
  }
  X.translate(q[0], q[1] - (o.z || 0) * ZS + (o.sink || 0) * ZS);
  X.scale(o.sx ?? 1, o.sy ?? 1);
  if (o.rot) {
    X.translate(0, -26);
    X.rotate(o.rot);
    X.translate(0, 26);
  }
  X.drawImage(DCV, -DS_ / 2, -DS_ * 0.72, DS_, DS_);
  X.restore();
}
function dieDraw() {
  const D = DIE,
    t = D.t,
    o = D.k.at(t),
    c = Math.cos(D.a),
    s = Math.sin(D.a),
    L = lit(D.x, D.y).map(v => v * 1.32 + 0.13 + (o.warm ? 0.35 : 0)),
    x = (D.px = D.x + c * (o.go || 0) + (o.ox || 0) - s * (o.sway || 0)),
    y = (D.py = D.y + s * (o.go || 0) + (o.oy || 0) + c * (o.sway || 0)),
    p = iso(x, y),
    p0 = iso(D.x, D.y),
    ang0 = o.face ?? D.f0 + (o.turn || 0);
  X.lineCap = 'round';
  if (o.pool && SET.blood) {
    const q = iso(
        x - Math.cos(ang0) * (o.back || 1) * 26 * (o.fall || 0),
        y - Math.sin(ang0) * (o.back || 1) * 26 * (o.fall || 0)
      ),
      w = 30 * Math.sqrt(o.pool),
      g = X.createRadialGradient(q[0], q[1], 0, q[0], q[1], w);
    g.addColorStop(0, '#4a0b08ee');
    g.addColorStop(0.8, '#3a0806dd');
    g.addColorStop(1, '#3a080600');
    X.save();
    X.translate(q[0], q[1]);
    X.scale(1, 0.5);
    X.translate(-q[0], -q[1]);
    X.fillStyle = g;
    X.beginPath();
    X.arc(q[0], q[1], w, 0, 7);
    X.fill();
    X.restore();
  }
  if (o.water) {
    X.save();
    X.translate(p0[0], p0[1]);
    X.scale(1, 0.5);
    const w = 44 * o.water,
      g = X.createRadialGradient(0, 0, 0, 0, 0, w);
    g.addColorStop(0, '#050d10f8');
    g.addColorStop(0.75, '#0d2226ee');
    g.addColorStop(1, '#0d222600');
    X.fillStyle = g;
    X.beginPath();
    X.arc(0, 0, w, 0, 7);
    X.fill();
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.7 + i / 3) % 1;
      X.strokeStyle = `rgba(160,196,196,${0.5 * (1 - u) * o.water})`;
      X.lineWidth = 1.4;
      X.beginPath();
      X.arc(0, 0, 8 + u * 40, 0, 7);
      X.stroke();
    }
    X.restore();
  } else {
    const h = o.z || 0,
      w = Math.max(5, 15 - h * 0.06);
    X.fillStyle = `rgba(4,3,5,${0.45 * Math.max(0.2, 1 - h / 190) * (o.alpha ?? 1)})`;
    X.beginPath();
    X.ellipse(p[0], p[1] + 2, w + 16 * (o.fall || 0), w * 0.5 + 3 * (o.fall || 0), 0, 0, 7);
    X.fill();
  }
  if (o.swirl) {
    X.save();
    X.translate(p0[0], p0[1] - 8);
    X.scale(1, 0.5);
    for (let i = 0; i < 4; i++) {
      X.strokeStyle = `rgba(150,140,210,${0.55 * o.swirl})`;
      X.lineWidth = 2.4;
      X.beginPath();
      for (let k = 0; k < 26; k++) {
        const a = k * 0.22 + i * 1.57 - t * 9,
          r = 4 + k * 2.1;
        k ? X.lineTo(Math.cos(a) * r, Math.sin(a) * r) : X.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      X.stroke();
    }
    X.restore();
  }
  const G1 = (col, r, a, dy = 24) => {
    X.save();
    X.globalCompositeOperation = 'lighter';
    const g = X.createRadialGradient(p[0], p[1] - dy, 0, p[0], p[1] - dy, r);
    g.addColorStop(0, `rgba(${col},${a})`);
    g.addColorStop(1, `rgba(${col},0)`);
    X.fillStyle = g;
    X.fillRect(p[0] - r, p[1] - dy - r, r * 2, r * 2);
    X.restore();
  };
  if (o.flame) G1('255,130,44', 170, (0.3 + 0.06 * Math.sin(t * 31)) * o.flame, 18);
  if (o.arc) G1('150,190,255', 150, R(0.12, 0.42) * o.arc);
  const ang = o.face ?? D.f0 + (o.turn || 0);
  if (o.flame && !o.flat) flames(p[0], p[1] + 3, 26 * o.flame, 62 * o.flame, D.x);
  if (o.twin > 0) {
    const d = o.twin * 92,
      q = iso(D.x - c * d - c * 12, D.y - s * d - s * 12);
    dieBody(q, {
      ang: D.a,
      mv: 1,
      step: t * 190,
      arms: [
        [14, 5, 16],
        [14, -5, 16]
      ],
      L,
      ghost: 1,
      alpha: 0.7 * K01(t, 0, 0.25),
      wound: 0
    });
  }
  dieBody(p, { ang, step: 0, mv: 0, L, ...o, hunchUp: 0, bash: o.lean ? { l: o.lean } : 0, gun: 0, alpha: o.alpha });
  if (o.flame) {
    const f = o.flat,
      k = o.flame * (1 - 0.35 * K01(t, 3, 3.7));
    if (f < 0.6) {
      flames(p[0] - 5, p[1] + 5, 20 * k, 46 * k * (1 - f), D.x + 40);
      flames(p[0] + 6, p[1] + 5, 17 * k, 58 * k * (1 - f), D.x + 90);
    }
    if (f > 0.15)
      for (let i = 0; i < 4; i++) {
        const u = -4 + i * 15,
          q = iso(x + Math.cos(ang) * u, y + Math.sin(ang) * u);
        flames(q[0], q[1] + 4, 17 * k * f, (24 + 9 * (i % 2)) * k * f, D.x + i * 37);
      }
  }
  if (o.arc) {
    X.save();
    X.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      let ax = p[0] + R(-9, 9),
        ay = p[1] - R(8, 62) * ZS - (o.z || 0);
      const bx = p[0] + R(-46, 46),
        by = p[1] + R(-14, 18);
      X.strokeStyle = i % 2 ? '#e8f1ff' : '#7fb0ff';
      X.lineWidth = i % 2 ? 1.1 : 2.2;
      X.globalAlpha = o.arc * R(0.5, 1);
      X.beginPath();
      X.moveTo(ax, ay);
      for (let k = 1; k <= 6; k++)
        X.lineTo(ax + ((bx - ax) * k) / 6 + (k < 6 ? R(-7, 7) : 0), ay + ((by - ay) * k) / 6 + (k < 6 ? R(-7, 7) : 0));
      X.stroke();
    }
    X.restore();
  }
  if (o.press) {
    const h = 130 * (1 - K01(t, 0, 0.2)),
      q = [p0[0], p0[1] - h];
    X.save();
    X.globalAlpha = o.press * 0.85;
    for (const [dy, col] of [
      [0, '#1c1210'],
      [-13, '#3b2420'],
      [-15, '#54332a']
    ]) {
      X.fillStyle = tint(col, L, 1.1);
      X.beginPath();
      X.ellipse(q[0], q[1] - 6 + dy, 46, 23, 0, 0, 7);
      X.fill();
    }
    X.restore();
  }
  if (o.threads) {
    X.save();
    for (const [, i, a, zz, s0] of D.cuts) {
      const u = K01(t, s0, s0 + 0.28),
        y0 = p[1] - zz * ZS;
      X.globalAlpha = (1 - u) * 0.95;
      X.strokeStyle = i % 2 ? '#fff' : '#e8d9b0';
      X.lineWidth = 2.6 * (1 - u) + 0.4;
      X.beginPath();
      X.moveTo(p[0] - Math.cos(a) * 54, y0 - Math.sin(a) * 54);
      X.lineTo(p[0] + Math.cos(a) * 54, y0 + Math.sin(a) * 54);
      X.stroke();
    }
    X.globalAlpha = 0.35 * o.threads;
    X.strokeStyle = '#d8cfae';
    X.lineWidth = 0.7;
    for (let i = 0; i < 9; i++) {
      X.beginPath();
      X.moveTo(p[0] - 58 + i * 14, p[1] + 14);
      X.lineTo(p[0] - 40 + i * 10, p[1] - 110);
      X.stroke();
    }
    X.restore();
  }
  if (o.jar) {
    X.save();
    X.globalAlpha = o.jar;
    const g = X.createLinearGradient(p0[0] - 44, 0, p0[0] + 44, 0);
    g.addColorStop(0, '#cfe3e655');
    g.addColorStop(0.3, '#cfe3e61a');
    g.addColorStop(0.8, '#8fa6aa22');
    g.addColorStop(1, '#cfe3e666');
    X.fillStyle = g;
    X.strokeStyle = '#d9ecee99';
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(p0[0] - 44, p0[1] + 2);
    X.lineTo(p0[0] - 44, p0[1] - 50);
    X.bezierCurveTo(p0[0] - 44, p0[1] - 112, p0[0] + 44, p0[1] - 112, p0[0] + 44, p0[1] - 50);
    X.lineTo(p0[0] + 44, p0[1] + 2);
    X.ellipse(p0[0], p0[1] + 2, 44, 20, 0, 0, 3.1416);
    X.fill();
    X.stroke();
    X.fillStyle = `rgba(214,226,226,${0.4 * K01(t, 0.3, 2.4)})`;
    X.beginPath();
    X.ellipse(p0[0], p0[1] - 42, 38, 40, 0, 0, 7);
    X.fill();
    X.restore();
  }
  if (o.flash) {
    X.save();
    X.globalCompositeOperation = 'lighter';
    X.globalAlpha = o.flash * 0.8;
    const g = X.createRadialGradient(p[0], p[1] - 30, 0, p[0], p[1] - 30, 90);
    g.addColorStop(0, '#dcecff');
    g.addColorStop(1, '#dcecff00');
    X.fillStyle = g;
    X.fillRect(p[0] - 90, p[1] - 120, 180, 180);
    X.restore();
  }
  if (o.dust && rnd() < 0.6)
    fx.push({ t: 'sm', x: D.x + R(-14, 14), y: D.y + R(-14, 14), z: R(0, 90), vx: 0, vy: 0, l: 0.5 });
  D.iris = o.iris || 0;
}
const IRIS = document.createElement('div');
IRIS.style.cssText =
  'position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 48%,#0000 8%,#050304d0 30%,#050304 60%)';
document.body.append(IRIS);
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.dying .hud{opacity:0!important;pointer-events:none!important;transition:opacity .3s}.dying .hud *{pointer-events:none!important}.dying #cv{transform:scale(1.14);transition:transform 3s cubic-bezier(.2,.6,.3,1)}</style>'
);
let dieEnd = null;
{
  const d0 = onDeath;
  onDeath = (why, part) => {
    if (DIE) return;
    if (SCH || calm || !G) return d0(why, part);
    if (G.mode === 'core') for (const s of metas()) if (s && s.run && s.run === G.run) dropSlot(s.n); // Hardcore ends now, not when the curtain comes down
    let e = null,
      bd = 420;
    for (const q of ents)
      if (q.hp > 0 && (!q.man || q.tgt === P0 || hostile(q.f))) {
        const d = hyp(q.x - G.x, q.y - G.y);
        if (d < bd) {
          bd = d;
          e = q;
        }
      }
    const kind = deathOf(why, part),
      a =
        e && ['shot', 'spin', 'knees', 'head', 'mauled', 'blast', 'twin'].includes(kind)
          ? Math.atan2(G.y - e.y, G.x - e.x)
          : G.ang + Math.PI;
    document.body.className = 'dying';
    inp.fire = inp.mx = inp.my = 0;
    if (using) {
      using = null;
      UE().hidden = true;
    }
    mel = null;
    kneel = null;
    riding = null;
    bullets = [];
    red = Math.min(red, 0.4);
    DIE = {
      why,
      part,
      kind,
      k: FALLS[kind],
      t: 0,
      i: 0,
      a,
      f0: a + Math.PI,
      x: G.x,
      y: G.y,
      px: G.x,
      py: G.y,
      dir: rnd() < 0.5 ? 1 : -1,
      cuts: [],
      me: G
    };
    const D = DIE;
    let last = performance.now(),
      acc = 0;
    const done = () => {
      if (DIE !== D) return;
      dieEnd = null;
      if (G !== D.me || !G.dead) {
        DIE = null;
        IRIS.style.opacity = 0;
        return;
      }
      document.body.className = 'over';
      IRIS.style.opacity = 0;
      d0(why, part);
    };
    dieEnd = () => {
      if (D.t > 0.6) {
        D.t = D.k.T;
        D.skip = 1;
      }
    };
    const step_ = now => {
      if (DIE !== D || G !== D.me || !G.dead) {
        if (DIE === D) {
          DIE = null;
          IRIS.style.opacity = 0;
        }
        return;
      }
      let dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      dt *= D.t < 0.3 && !D.skip ? 0.55 : 1; // time drags for a moment
      D.t += dt;
      tick += dt;
      while (D.i < D.k.ev.length && D.k.ev[D.i][0] <= D.t) {
        if (!D.skip) D.k.ev[D.i][1]();
        D.i++;
      }
      acc += dt;
      while (acc > 0.033) {
        acc -= 0.033;
        if (!D.skip) D.k.tick?.(D.t);
      }
      for (const f of fx) {
        f.l -= dt;
        if (f.vx) {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
        }
        if (f.vz) {
          f.z = Math.max(1, (f.z ?? 28) + f.vz * dt);
          f.vz -= 300 * dt;
        }
      }
      fx = fx.filter(f => f.l > 0);
      if (fx.length > 260) fx.splice(0, fx.length - 260);
      drops = [];
      shake = Math.max(0, shake - dt * 14);
      red = Math.max(0, red - dt * 0.5);
      camx += (D.px - camx) * Math.min(1, dt * 3);
      camy += (D.py - camy) * Math.min(1, dt * 3);
      try {
        draw();
      } catch (x) {
        console.error(x);
        D.t = 99;
      }
      IRIS.style.opacity = D.iris || 0;
      if (D.t >= D.k.T) return done();
      requestAnimationFrame(step_);
    };
    requestAnimationFrame(step_);
  };
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => dieEnd?.(), true); // seen it before? press anything
  startWorld.before(() => {
    DIE = null;
    dieEnd = null;
    IRIS.style.opacity = 0;
  });
}
{
  const p0 = openGear;
  openGear = () => {
    if (DIE && G?.dead && document.body.className === 'dying') return;
    p0();
  };
}
