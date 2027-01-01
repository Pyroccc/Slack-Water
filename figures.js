// Slack Water: isometric projection, and the people and creatures. Every body is a small 3D skeleton of
// shaded limbs, so it can turn, walk, aim, flinch and fall in any direction.
const K = 0.82,
  ZS = 0.98; // ground scale, height scale
let LIFTON = true;
const iso = (x, y, z = 0) => {
  if (LIFTON && x > APPR.x && y >= APPR.y && y <= APPR.y + APPR.h && x < APPR.x + APPR.w + 20) z += LIFT(x, y);
  return [(x - y) * K, ((x + y) * K) / 2 - z * ZS];
}; // people on the RPI stairs really are higher up
const unvec = (a, b) => [(a / K + (2 * b) / K) / 2, ((2 * b) / K - a / K) / 2]; // screen direction to ground direction
const RGB = {},
  rgbOf = h => (RGB[h] ??= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const DULL = {},
  dull = h =>
    (DULL[h] ??= (() => {
      const c = rgbOf(h),
        l = c[0] * 0.3 + c[1] * 0.56 + c[2] * 0.14;
      return c.map((v, i) => (l + (v - l) * 0.74) * [0.96, 0.955, 0.92][i]);
    })()); // weathered, never bright
const TINTS = new Map(),
  tint = (h, L, k = 1) => {
    const c = dull(h),
      s_ = k < 1 ? 1 - k : 0,
      q = k < 1 ? k * (1 - s_ * 0.18) : k,
      n =
        ((Math.min(255, c[0] * L[0] * q * (1 - s_ * 0.1)) >> 1) << 14) |
        ((Math.min(255, c[1] * L[1] * q) >> 1) << 7) |
        (Math.min(255, c[2] * L[2] * q * (k > 1 ? 1.08 - k * 0.08 : 1 + s_ * 0.2)) >> 1);
    let s = TINTS.get(n);
    if (!s) {
      if (TINTS.size > 9000) TINTS.clear();
      TINTS.set(n, (s = `rgb(${(n >> 14) << 1},${((n >> 7) & 127) << 1},${(n & 127) << 1})`));
    }
    return s;
  }; // colours are reused, not rebuilt

const LOOK = {
  // how each faction dresses
  pick: {
    coat: '#6e5238',
    leg: '#41392f',
    gear: 'cap',
    gc: '#4b4034',
    face: 'scarf',
    fc: '#8a4636',
    pack: '#5d5a41',
    long: 1,
    roll: '#8b7a58'
  },
  lock: {
    coat: '#8d7b3d',
    leg: '#2f3b40',
    gear: 'brim',
    gc: '#7c6a30',
    face: 'beard',
    fc: '#6b5b50',
    pack: '',
    long: 1,
    belt: '#c79a4c'
  },
  cord: {
    coat: '#555b43',
    leg: '#474c3a',
    gear: 'helm',
    gc: '#474d38',
    face: 'mask',
    fc: '#24272a',
    pack: '#4a4e39',
    vest: '#3a3f30',
    pads: 1
  },
  surv: {
    coat: '#a19c8f',
    leg: '#4c4a50',
    gear: 'hood',
    gc: '#8d887c',
    face: 'goggles',
    fc: '#6f62a8',
    pack: '#57536b',
    aerial: 1
  },
  whel: {
    coat: '#5b4a41',
    leg: '#363030',
    gear: 'visor',
    gc: '#3b3a3c',
    face: 'beard',
    fc: '#4a362a',
    bare: 1,
    apron: '#7b4a2c',
    pack: ''
  },
  coll: {
    coat: '#2f2c31',
    leg: '#26242a',
    gear: 'bald',
    gc: '#26242a',
    face: 'cloth',
    fc: '#8f2f28',
    collar: '#ece6d8',
    pack: ''
  },
  meri: {
    coat: '#97473a',
    leg: '#7c3a30',
    gear: 'hard',
    gc: '#d5cdbd',
    face: 'full',
    fc: '#26282b',
    pack: '#33353a',
    vest: '#3a3b40',
    pads: 1
  },
  calm: { coat: '#54746a', leg: '#3a4d47', gear: 'hood', gc: '#486359', face: 'veil', fc: '#b9c4b4', robe: 1, pack: '' }
};
const SUITLOOK = {
  coat: {},
  wax: { coat: '#4d5839', long: 1 },
  vest: { vest: '#3b4039', pads: 1 },
  dive: { coat: '#8b6b3c', leg: '#765a32', collar: '#b98a45', vest: '', pads: 1, long: 0 }
};
const SKINS = [
    '#b48f7c',
    '#a87f69',
    '#a5835f',
    '#97705a',
    '#8d6c49',
    '#8a6049',
    '#7d5842',
    '#76533a',
    '#6b4835',
    '#5d3f2c',
    '#523626',
    '#462d20',
    '#3a251b',
    '#2e1e18'
  ],
  HAIRC = [
    ['Black', '#17120f'],
    ['Dark brown', '#2a1d16'],
    ['Brown', '#4a3121'],
    ['Auburn', '#5a2c1b'],
    ['Copper', '#8a4a22'],
    ['Dark blonde', '#7a6244'],
    ['Blonde', '#a8895a'],
    ['Gray', '#77736c'],
    ['White', '#b9b4aa'],
    ['Faded teal', '#2f5f5c'],
    ['Faded red', '#7a2a2a']
  ];
const HAIRS = [
    'Short',
    'Buzz cut',
    'Shaved',
    'Side part',
    'Curly',
    'Afro',
    'Shoulder length',
    'Long',
    'Ponytail',
    'Bun',
    'Braids',
    'Locs',
    'Mohawk',
    'Undercut'
  ],
  BEARDS = ['Clean', 'Stubble', 'Beard'];
const EYES_ = ['#3b2a1c', '#5a4a2a', '#4a5f4c', '#46606e', '#2b1d14', '#6b7478', '#7a5a26'],
  EYEN = ['Brown', 'Hazel', 'Green', 'Blue', 'Dark brown', 'Gray', 'Amber'];
const LOOK0 = { fem: 0, skin: 5, hair: 0, col: 1, beard: 1 }; // yours, until you choose
// everyone else is one of ten, three of them women
const FOLK_ = [
  { skin: 5, hair: 0, col: 1, beard: 1 },
  { skin: 9, hair: 1, col: 0, beard: 1 },
  { fem: 1, skin: 3, hair: 8, col: 2 },
  { skin: 1, hair: 3, col: 5, beard: 1 },
  { skin: 12, hair: 2, col: 0, beard: 2 },
  { fem: 1, skin: 10, hair: 10, col: 0 },
  { skin: 7, hair: 4, col: 0, beard: 0 },
  { skin: 2, hair: 13, col: 4, beard: 2 },
  { fem: 1, skin: 6, hair: 9, col: 1 },
  { skin: 11, hair: 11, col: 0, beard: 1 }
];
FOLK_.forEach((k, i) => {
  k.fc_ = [3, 5, 1, 2, 7, 4, 0, 6, 3, 1][i];
});
const lookIx = s => Math.abs(Math.round(s || 0)) % 10,
  isFem = e => !!FOLK_[lookIx(e.lk ?? e.id)].fem,
  lookFor = o => o.look || (o.me ? (typeof G !== 'undefined' && G?.look) || LOOK0 : FOLK_[lookIx(o.seed)]);
const blend = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
function hairDo(h, P, c, L, sk, bare) {
  // f forward, r to the right, up from the middle of the skull. Under a hat only what hangs below it shows
  const strand = (P_, w, sh, o = 2.2) =>
    PT.push([
      P_[0][2] / 2 + P_[P_.length - 1][2] / 2 + o,
      () => {
        X.lineCap = 'round';
        X.lineJoin = 'round';
        for (const [a, b] of [
          [w + 0.3, 0.36],
          [w, sh]
        ]) {
          X.strokeStyle = tint(c, L, b);
          X.lineWidth = a;
          X.beginPath();
          X.moveTo(P_[0][0], P_[0][1]);
          for (let i = 1; i < P_.length - 1; i++)
            X.quadraticCurveTo(P_[i][0], P_[i][1], (P_[i][0] + P_[i + 1][0]) / 2, (P_[i][1] + P_[i + 1][1]) / 2);
          const e = P_[P_.length - 1];
          X.lineTo(e[0], e[1]);
          X.stroke();
        }
        X.strokeStyle = tint(c, L, sh * 1.5);
        X.lineWidth = w * 0.28;
        X.beginPath();
        X.moveTo(P_[0][0] - w * 0.22, P_[0][1]);
        if (P_.length > 2) X.quadraticCurveTo(P_[1][0] - w * 0.22, P_[1][1], P_[2][0] - w * 0.2, P_[2][1]);
        X.stroke();
      }
    ]);
  const sweep_ = () => {
    [
      [-0.6, 1.02],
      [0.2, 0.86],
      [1, 1.12]
    ].forEach(([d, s], i) =>
      strand(
        [
          P(2.2 + d * 0.3, -1.3 + d * 0.5, 6.1),
          P(3.5 - i * 0.2, 1.2 + i * 0.5, 5.4 - i * 0.15),
          P(3.4 - i * 0.3, 3.3 + i * 0.2, 3.6 - i * 0.4),
          P(2.2 - i * 0.2, 4.2 + i * 0.1, 1.2 - i)
        ],
        0.95 - i * 0.1,
        s,
        3
      )
    );
    [
      [0, 0.95],
      [0.7, 1.12]
    ].forEach(([d, s], i) =>
      strand(
        [P(2.2, -1.5 - d * 0.4, 6), P(3.2 - i * 0.3, -3.2 - i * 0.3, 4.6), P(1.9 - i * 0.3, -4.3, 1.2 - i)],
        0.9,
        s,
        2.8
      )
    );
  };
  const cap = (k = 1, u = 0, col = c) => {
    skin(
      [
        hoop(P, 3.7 * k, 4.3 * k, 1.4, -1),
        hoop(P, 4 * k, 4.25 * k, 3.5, -0.35),
        hoop(P, 3.5 * k, 3.6 * k, 5.2 + u * 0.5, -0.2),
        hoop(P, 1.6 * k, 1.7 * k, 6.6 + u, -0.4)
      ],
      col,
      L,
      1.5,
      1,
      () => {
        for (let r = -3.6; r < 4; r += 0.8) {
          const j = Math.round(r * 5) % 3;
          crease(
            P(3.7, r, 2.9 + (j ? 0.2 : -0.1)),
            P(-2.4, r * 0.75, 6.2),
            r * 0.12,
            col,
            L,
            [0.55, 1.28, 0.78][Math.abs(j)],
            0.42
          );
        }
      }
    );
    const g1 = P(1.4, -2.6, 5.7),
      g2 = P(2.3, 0, 6),
      g3 = P(1.4, 2.4, 5.7);
    PT.push([
      g2[2] + 2.4,
      () => {
        X.globalAlpha *= 0.3;
        X.strokeStyle = tint(col, L, 2.3);
        X.lineWidth = 0.8;
        X.lineCap = 'round';
        X.beginPath();
        X.moveTo(g1[0], g1[1]);
        X.quadraticCurveTo(g2[0], g2[1] - 0.5, g3[0], g3[1]);
        X.stroke();
        X.globalAlpha /= 0.3;
      }
    ]);
  };
  const curls = (n, R_, up, s, o = 1.8) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        v = (i + 0.5) / n,
        q = Math.sqrt(1 - v * v);
      ball(
        P(-0.9 + Math.cos(a) * q * R_, Math.sin(a) * q * R_ * 1.08, up + v * R_ * 0.95),
        s,
        i % 3 ? c : blend(c, '#8a7a68', 0.16),
        L,
        o
      );
    }
  };
  const hang = (u, w, back) => {
    skin(
      [
        hoop(P, 2.6, 4.3 * w, 2.6, -2),
        hoop(P, 2.7, 4.9 * w, -2, -2.3),
        hoop(P, 2.3, 4.7 * w, (u - 2) / 2, -2.4),
        hoop(P, 1.5, 3.7 * w, u, -2.2)
      ],
      c,
      L,
      -1,
      0.95,
      () => {
        for (let r = -4; r < 5; r += 1.3)
          crease(P(-4.4, r * 0.8, 3), P(-4.3, r * 0.9, u), r * 0.2, c, L, r % 2.6 ? 0.5 : 1.35, 0.55);
      }
    );
    if (!back)
      for (const q of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const e = Math.max(u, -9.5) + ((i * 7) % 3) * 0.7;
          strand(
            [
              P(2.3 - i * 0.75, q * (3.4 + i * 0.12), 4.2),
              P(2.2 - i * 0.7, q * (4.5 + i * 0.05), 0.4),
              P(1.7 - i * 0.75, q * (4.2 + (i % 2) * 0.45), e * 0.5),
              P(1.9 - i * 0.7, q * (3.8 + (i % 2) * 0.5), e)
            ],
            1.05 - i * 0.06,
            [1.1, 0.82, 1, 0.72, 0.9][i],
            2 - i * 0.3
          );
        }
  };
  if (h === 0 && bare) cap();
  else if (h === 1 && bare) cap(0.95, -0.2, blend(sk, c, 0.62));
  else if (h === 2 && bare) {
    cap(0.94, -0.3, sk);
    const p = P(1, -1.4, 6);
    PT.push([
      p[2] + 3.4,
      () => {
        X.globalAlpha *= 0.35;
        X.fillStyle = tint('#ffe9d2', L, 0.8);
        X.beginPath();
        X.ellipse(p[0], p[1], 1.3, 0.7, -0.4, 0, 7);
        X.fill();
        X.globalAlpha /= 0.35;
      }
    ]);
  } else if (h === 3 && bare) {
    cap(1.04, 0.5);
    for (const [d, s_] of [
      [0, 0.72],
      [0.5, 1.1],
      [1, 0.86],
      [1.5, 1.24],
      [2, 0.95]
    ])
      strand(
        [
          P(1.5 + d * 0.2, -3.3 + d * 0.3, 5 + d * 0.35),
          P(3.5, -1 + d * 0.2, 5.6 + d * 0.3),
          P(4 - d * 0.1, 1.3, 5 + d * 0.4),
          P(3.5 - d * 0.3, 3.4 + d * 0.1, 3.2 + d * 0.8)
        ],
        0.85,
        s_,
        2.6 + d * 0.1
      );
  } else if (h === 4) {
    if (bare) {
      cap(1, 0);
      curls(17, 4.5, 2, 1.5, 2);
    }
    for (const q of [-1, 1]) ball(P(-1.6, q * 4.1, 0.4), 1.4, c, L, 1);
  } else if (h === 5) {
    if (bare) {
      skin(
        [
          hoop(P, 4.6, 5.2, -0.6, -1.6),
          hoop(P, 6, 6.5, 2.8, -1.2),
          hoop(P, 5.5, 5.9, 6.4, -1),
          hoop(P, 3.4, 3.7, 8.9, -1),
          hoop(P, 1.2, 1.2, 9.8, -1)
        ],
        c,
        L,
        1.4,
        1,
        () => {
          for (let i = 0; i < 30; i++) {
            const a = i * 2.4,
              r = Math.sqrt(i / 30) * 6,
              p = P(Math.sin(a) * r * 0.5 - 1, Math.cos(a) * r, 4 + Math.sin(a) * r * 0.8);
            X.globalAlpha *= 0.6;
            X.fillStyle = tint(c, L, i % 2 ? 1.7 : 0.5);
            X.beginPath();
            X.arc(p[0], p[1], 0.5, 0, 7);
            X.fill();
            X.globalAlpha /= 0.6;
          }
        }
      );
    } else
      for (const q of [-1, 1]) {
        ball(P(-1.8, q * 4.9, 0.2), 2.5, c, L, 1);
        ball(P(-3.6, q * 2.6, -0.6), 2.4, c, L, -0.6);
      }
  } else if (h === 6) {
    if (bare) {
      cap(1.02);
      sweep_();
    }
    hang(-6.5, 1);
  } else if (h === 7) {
    if (bare) {
      cap(1.02);
      sweep_();
    }
    hang(-13.5, 1);
  } else if (h === 8) {
    if (bare) {
      cap(0.99);
      sweep_();
    }
    tube([P(-4.2, 0, 3.4), P(-7.2, 0, 1.6), P(-7.8, 0.3, -4), P(-6.8, 0.5, -10)], [1.2, 1.7, 1.4, 0.4], c, L, -1);
    for (const r of [-0.7, 0.2, 1])
      strand(
        [P(-4.6, r * 0.5, 3.4), P(-7.8, r, 1.2), P(-8.2, r * 1.3, -4.5), P(-6.9 + r * 0.3, r * 1.2, -10.8 + r)],
        0.6,
        1 + r * 0.18,
        -0.6
      );
    ball(P(-4.8, 0, 3.2), 1.15, '#7a2f27', L, 0);
  } else if (h === 9) {
    if (bare) {
      cap(0.99);
      sweep_();
      ball(P(-3.6, 0, 6.6), 2.3, c, L, 1.4);
      for (const r of [-1, 1]) strand([P(-2, r, 6.6), P(-3.6, r * 2, 8), P(-5.4, r * 0.6, 7)], 0.55, 1.15, 2);
    } else ball(P(-5, 0, -0.8), 2.1, c, L, -0.6);
  } else if (h === 10) {
    if (bare) cap(1);
    for (const q of [-1, 1]) {
      for (let i = 0; i < 7; i++)
        ball(
          P(-2.2 + i * 0.55, q * (4.1 + Math.min(i, 2) * 0.35), 0.4 - i * 1.75),
          1.18 - i * 0.05,
          i % 2 ? c : blend(c, '#8a7a68', 0.14),
          L,
          1.8
        );
      ball(P(1.5, q * 4.6, -11.6), 0.7, '#b08a4c', L, 2);
    }
  } else if (h === 11) {
    if (bare) cap(1.02, 0.3);
    for (let i = 0; i < 9; i++) {
      const a = 1.25 + i * 0.48,
        f = Math.cos(a) * 3.9 - 0.6,
        r = Math.sin(a) * 4.5,
        u = -5.5 - ((i * 5) % 3) * 1.2;
      tube(
        [P(f * 0.8, r * 0.85, 4), P(f, r, 0), P(f * 1.12, r * 1.05, u)],
        [0.8, 0.86, 0.6],
        i % 2 ? c : blend(c, '#8a7a68', 0.12),
        L,
        f > 0 ? 1.8 : -0.4
      );
    }
  } else if (h === 12 && bare) {
    cap(0.94, -0.3, blend(sk, c, 0.45));
    tube([P(3.4, 0, 5.4), P(1, 0, 8.2), P(-2.4, 0, 7.8), P(-4.6, 0, 3.4)], [1, 1.6, 1.6, 0.9], c, L, 2.6);
    for (let i = 0; i < 6; i++) {
      const f = 3 - i * 1.3;
      seg(P(f, 0, 6.6), P(f - 0.9, 0, 9.6 - Math.abs(i - 2) * 0.5), 0.9, c, L, 3);
    }
  } else if (h === 13 && bare) {
    cap(0.95, -0.2, blend(sk, c, 0.5));
    skin([hoop(P, 3.4, 3.1, 4.4, -0.2), hoop(P, 3.4, 3.2, 6, -0.2), hoop(P, 2, 2, 7.4, -0.5)], c, L, 2.2, 1, () => {
      for (let r = -3; r < 3; r += 1) crease(P(3, r, 5), P(-3, r + 0.6, 7), 0.6, c, L, r % 2 ? 0.55 : 1.35, 0.55);
    });
    for (const [d, s_] of [
      [0, 0.75],
      [0.6, 1.15],
      [1.2, 0.9]
    ])
      strand(
        [P(2.4, -2.4 + d * 0.4, 5.8 + d * 0.3), P(3.7, 0, 5.2 + d * 0.3), P(3.3 - d * 0.2, 3, 3.8 + d * 0.6)],
        0.75,
        s_,
        2.7 + d * 0.1
      );
  }
}

let PT = []; // parts of the body being drawn
function rig(x, y, ang, fall = 0, back = 1) {
  // returns a projector for body-local points: forward, right, up
  const c = Math.cos(ang),
    s = Math.sin(ang),
    th = fall * 1.5,
    ct = Math.cos(th),
    st = Math.sin(th) * -back;
  return (f, r, u) => {
    const f2 = f * ct + u * st,
      u2 = Math.max(1.5, u * ct + Math.abs(f) * Math.abs(st) * 0.25 + fall * 3),
      wx = x + c * f2 - s * r,
      wy = y + s * f2 + c * r,
      p = iso(wx, wy, u2);
    return [p[0], p[1], wx + wy + u2 * 0.25];
  };
}
// Soft forms: every limb is a tapered tube, every torso, coat and hat a smooth skin stretched over rings of points.
const path = (P, dx = 0, dy = 0, k = 1, cx = 0, cy = 0) => {
  const n = P.length,
    q = i => {
      const p = P[(i + n) % n];
      return [cx + (p[0] - cx) * k + dx, cy + (p[1] - cy) * k + dy];
    };
  X.beginPath();
  let a = q(0),
    b = q(1);
  X.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  for (let i = 1; i <= n; i++) {
    a = q(i);
    b = q(i + 1);
    X.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  X.closePath();
};
function tubeN(P) {
  // which way each joint faces, and the angle of the two round ends
  const n = P.length,
    N = new Array(n * 2 + 2);
  for (let i = 0; i < n; i++) {
    const a = P[i ? i - 1 : 0],
      b = P[i < n - 1 ? i + 1 : n - 1],
      x = b[0] - a[0],
      y = b[1] - a[1],
      d = Math.sqrt(x * x + y * y) || 1;
    N[i * 2] = -y / d;
    N[i * 2 + 1] = x / d;
  }
  N[n * 2] = Math.atan2(N[1], N[0]);
  N[n * 2 + 1] = Math.atan2(N[n * 2 - 1], N[n * 2 - 2]);
  return N;
}
function tubePath(P, R, k, dx, dy, N = tubeN(P), add = 0) {
  // the outline of a bent, tapering tube
  const n = P.length,
    a0 = N[n * 2],
    a1 = N[n * 2 + 1],
    x = (i, s) => P[i][0] + N[i * 2] * (R[i] + add) * k * s + dx,
    y = (i, s) => P[i][1] + N[i * 2 + 1] * (R[i] + add) * k * s + dy;
  X.beginPath();
  X.moveTo(x(0, 1), y(0, 1));
  for (let i = 0; i < n - 1; i++) {
    const px = x(i, 1),
      py = y(i, 1),
      qx = x(i + 1, 1),
      qy = y(i + 1, 1);
    i === n - 2 ? X.quadraticCurveTo(px, py, qx, qy) : X.quadraticCurveTo(px, py, (px + qx) / 2, (py + qy) / 2);
  }
  X.arc(P[n - 1][0] + dx, P[n - 1][1] + dy, Math.max(0.1, (R[n - 1] + add) * k), a1, a1 + 3.1416, true);
  X.lineTo(x(n - 1, -1), y(n - 1, -1));
  for (let i = n - 1; i > 0; i--) {
    const px = x(i, -1),
      py = y(i, -1),
      qx = x(i - 1, -1),
      qy = y(i - 1, -1);
    i === 1 ? X.quadraticCurveTo(px, py, qx, qy) : X.quadraticCurveTo(px, py, (px + qx) / 2, (py + qy) / 2);
  }
  X.arc(P[0][0] + dx, P[0][1] + dy, Math.max(0.1, (R[0] + add) * k), a0 + 3.1416, a0, true);
  X.closePath();
}
// how many layers of tone a limb gets, thick to thin, for each level of drawing
const TONES = [
  [
    [
      [1, 0, 0.46],
      [0.78, 0.21, 0.78],
      [0.46, 0.39, 1.07]
    ],
    [
      [1, 0, 0.48],
      [0.74, 0.22, 0.8],
      [0.42, 0.4, 1.06]
    ],
    [
      [1, 0, 0.54],
      [0.62, 0.29, 0.96]
    ]
  ],
  [
    [
      [1, 0, 0.43],
      [0.88, 0.11, 0.62],
      [0.71, 0.25, 0.83],
      [0.45, 0.4, 1.06]
    ],
    [
      [1, 0, 0.46],
      [0.78, 0.2, 0.76],
      [0.45, 0.4, 1.06]
    ],
    [
      [1, 0, 0.48],
      [0.8, 0.18, 0.76],
      [0.5, 0.36, 1.04]
    ]
  ],
  [
    [
      [1, 0, 0.42],
      [0.93, 0.07, 0.54],
      [0.83, 0.16, 0.68],
      [0.71, 0.25, 0.83],
      [0.55, 0.35, 0.98],
      [0.34, 0.45, 1.13]
    ],
    [
      [1, 0, 0.45],
      [0.87, 0.13, 0.63],
      [0.68, 0.27, 0.86],
      [0.4, 0.42, 1.1]
    ],
    [
      [1, 0, 0.48],
      [0.8, 0.18, 0.76],
      [0.5, 0.36, 1.04]
    ]
  ]
];
let tube = (P, R, col, L, o = 0) =>
  PT.push([
    P.reduce((a, p) => a + p[2], 0) / P.length + o,
    () => {
      const m = Math.max(...R);
      if (m < 1.3 || (m < 1.62 && Math.min(...R) > m * 0.7)) {
        X.lineCap = X.lineJoin = 'round';
        for (const [w, k] of [
          [m * 2 + 1.1, 0.34],
          [m * 2, 1]
        ]) {
          X.strokeStyle = tint(col, L, k);
          X.lineWidth = w;
          X.beginPath();
          P.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
          X.stroke();
        }
        return;
      }
      const N = tubeN(P);
      X.fillStyle = tint(col, L, 0.36);
      tubePath(P, R, 1, 0, 0, N, 0.25);
      X.fill();
      for (const [k, d, c] of TONES[LV][m > 3.4 ? 0 : m > 2 ? 1 : 2]) {
        X.fillStyle = tint(col, L, c);
        tubePath(P, R, k, -m * d * 0.62, -m * d * 0.7, N);
        X.fill();
      }
    }
  ]);
const seg = (a, b, w, col, L, o = 0) => tube([a, b], [w / 2, w * 0.44], col, L, o);
let ball = (a, r, col, L, o = 0) =>
  PT.push([
    a[2] + o,
    () => {
      X.fillStyle = tint(col, L, 0.36);
      X.beginPath();
      X.arc(a[0], a[1], r + 0.2, 0, 7);
      X.fill();
      if (r < 1.4) {
        X.fillStyle = tint(col, L, 1.05);
        X.beginPath();
        X.arc(a[0], a[1], r, 0, 7);
        X.fill();
        return;
      }
      const g = X.createRadialGradient(
        a[0] - r * 0.38,
        a[1] - r * 0.44,
        r * 0.08,
        a[0] - r * 0.1,
        a[1] - r * 0.12,
        r * 1.18
      );
      g.addColorStop(0, tint(col, L, 1.2));
      g.addColorStop(0.38, tint(col, L, 0.94));
      g.addColorStop(0.78, tint(col, L, 0.55));
      g.addColorStop(1, tint(col, L, 0.36));
      X.fillStyle = g;
      X.beginPath();
      X.arc(a[0], a[1], r, 0, 7);
      X.fill();
    }
  ]);
const soften = P => {
  const O = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length];
    for (const t of [0.14, 0.5, 0.86]) O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return O;
}; // corners go round, sides stay put
const shadeFill = (P, col, L, k = 1) => {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const p of P) {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  }
  const g = X.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.9 + 1, y0 + (y1 - y0) * 0.8 + 1);
  g.addColorStop(0, tint(col, L, 1.18 * k));
  g.addColorStop(0.3, tint(col, L, 0.98 * k));
  g.addColorStop(0.62, tint(col, L, 0.66 * k));
  g.addColorStop(0.9, tint(col, L, 0.38 * k));
  g.addColorStop(1, tint(col, L, 0.46 * k));
  return g;
};
const quad = (P, col, L, k = 1, o = 0) =>
  PT.push([
    P.reduce((a, p) => a + p[2], 0) / P.length + o,
    () => {
      path(soften(P));
      X.fillStyle = shadeFill(P, col, L, k);
      X.fill();
      X.strokeStyle = tint(col, L, 0.4);
      X.lineWidth = 0.4;
      X.lineJoin = 'round';
      X.stroke();
    }
  ]);
const hoop = (Q, f, r, u, cf = 0, cr = 0, n = 12) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 6.2832;
    return Q(cf + Math.cos(a) * f, cr + Math.sin(a) * r, u);
  });
const hullOf = P => {
  const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    half = L => {
      const H = [];
      for (const p of L) {
        while (H.length > 1 && x(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop();
        H.push(p);
      }
      H.pop();
      return H;
    };
  return half(S).concat(half(S.reverse()));
};
const skin = (Rs, col, L, o = 0, k = 1, F) => {
  const A = Rs.flat(),
    dep = A.reduce((a, p) => a + p[2], 0) / A.length + o;
  PT.push([
    dep,
    () => {
      const H = soften(hullOf(A));
      path(H);
      X.fillStyle = shadeFill(H, col, L, k);
      X.fill();
      X.strokeStyle = tint(col, L, 0.4);
      X.lineWidth = 0.4;
      X.stroke();
      if (F) {
        X.save();
        X.clip();
        F();
        X.restore();
      }
    }
  ]);
};
const crease = (a, b, bend, col, L, k = 0.5, w = 0.8) => {
  X.strokeStyle = tint(col, L, k);
  X.lineWidth = w;
  X.lineCap = 'round';
  X.beginPath();
  X.moveTo(a[0], a[1]);
  X.quadraticCurveTo((a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2, b[0], b[1]);
  X.stroke();
};
const web = (root, T, col, L, k = 1, o = 0) =>
  PT.push([
    (root[2] + T.reduce((a, p) => a + p[2], 0) / T.length) / 2 + o,
    () => {
      const P = [root, ...T];
      X.beginPath();
      X.moveTo(root[0], root[1]);
      X.lineTo(T[0][0], T[0][1]);
      for (let i = 1; i < T.length; i++) {
        const mx = (T[i - 1][0] + T[i][0]) / 2,
          my = (T[i - 1][1] + T[i][1]) / 2;
        X.quadraticCurveTo(mx + (root[0] - mx) * 0.26, my + (root[1] - my) * 0.26, T[i][0], T[i][1]);
      }
      X.closePath();
      X.fillStyle = shadeFill(P, col, L, k);
      X.fill();
      X.strokeStyle = tint(col, L, 0.35);
      X.lineWidth = 0.8;
      X.stroke();
      for (const t of T) crease(root, t, 0, '#8d9094', L, 0.8, 0.9);
    }
  ]); // skin stretched between ribs
const flushParts = () => {
  PT.sort((a, b) => a[0] - b[0]);
  for (const p of PT) p[1]();
  PT = [];
};

// an arm hangs from the shoulder, bends once and ends in a hand
// one way of having a face each: jaw width, chin length, cheek hollow, eye size, eye tilt, brow weight, brow arch, nose width, nose length, lip fullness, years
// noses: width, length, bridge, tip up, bulb. eyes: how open, width, tilt, heavy lid, spacing. mouths: width, upper lip, lower lip, corners
const NOSES = [
  ['Straight', 1, 1, 0.4, 0.25, 0],
  ['Narrow', 0.8, 1.02, 0.5, 0.2, -0.5],
  ['Button', 0.88, 0.84, -0.1, 0.8, 0.3],
  ['Upturned', 0.92, 0.9, 0.1, 1.1, 0],
  ['Roman', 0.98, 1.1, 1.1, -0.35, 0],
  ['Broad', 1.34, 0.98, 0.1, 0.1, 0.7],
  ['Wide and flat', 1.5, 0.9, -0.7, 0.25, 0.5],
  ['Long', 0.92, 1.22, 0.5, -0.2, 0.1],
  ['Hooked', 1, 1.16, 1.35, -0.9, 0.2],
  ['Round', 1.18, 1.0, 0.1, 0.2, 1.5],
  ['Small', 0.82, 0.8, 0.1, 0.45, -0.3],
  ['Heavy', 1.32, 1.18, 0.7, -0.2, 1.2]
];
const EYESH = [
  ['Almond', 1, 1.05, 0.16, 0.15, 1],
  ['Wide open', 1.28, 1.04, 0.08, 0, 1],
  ['Round', 1.36, 0.94, 0, 0.05, 1],
  ['Upturned', 1.04, 1.08, 0.42, 0.12, 1],
  ['Downturned', 0.98, 1.02, -0.32, 0.25, 1],
  ['Hooded', 0.84, 1.05, 0.1, 0.85, 1],
  ['Narrow', 0.62, 1.08, 0.14, 0.55, 1],
  ['Wide-set', 1.06, 1, 0.1, 0.15, 1.13],
  ['Close-set', 0.98, 0.96, 0.06, 0.2, 0.9],
  ['Heavy-lidded', 0.72, 1.05, -0.06, 1, 1],
  ['Monolid', 0.82, 1.08, 0.24, 0.7, 1.03],
  ['Small', 0.8, 0.84, -0.05, 0.35, 0.98]
];
const MOUTHS = [
  ['Even', 1, 0.5, 0.55, 0.15],
  ['Full', 1, 1, 1.05, 0.2],
  ['Soft smile', 1.06, 0.62, 0.7, 0.75],
  ['Wide', 1.24, 0.55, 0.65, 0.25],
  ['Small', 0.8, 0.7, 0.8, 0.1],
  ['Thin', 1.04, 0.05, 0.1, 0],
  ['Downturned', 1, 0.4, 0.5, -0.7],
  ['Full lower lip', 0.97, 0.3, 1.15, 0.1],
  ['Full upper lip', 0.94, 1.1, 0.6, 0.1],
  ['Crooked grin', 1.14, 0.4, 0.55, 1],
  ['Tight', 0.86, 0.1, 0.25, -0.25],
  ['Heavy', 1.18, 1.3, 1.35, 0]
];
// faces: jaw, chin, cheek hollow, eye size, eye tilt, brow weight, brow arch, nose width, nose length, lips, years, then the nose, eyes and mouth each comes with
const FACE_M = [
  ['Steady', 1, 0, 0.22, 1, 0, 1, 0, 1, 1, 0.35, 0.25, 0, 0, 0],
  ['Handsome', 1.05, 0.03, 0.3, 1.12, 0.12, 0.95, 0.24, 0.9, 1, 0.62, 0.06, 0, 0, 0],
  ['Boyish', 0.92, -0.05, 0, 1.24, 0.05, 0.7, 0.3, 0.86, 0.84, 0.6, 0, 2, 1, 2],
  ['Hard years', 1.05, 0.05, 0.75, 0.88, -0.1, 1.25, -0.05, 1.15, 1.1, 0.2, 0.62, 4, 5, 10],
  ['Fine-boned', 0.9, 0.02, 0.34, 1.14, 0.2, 0.74, 0.34, 0.8, 1.04, 0.55, 0.05, 1, 3, 1],
  ['Broad', 1.2, -0.02, 0, 0.9, -0.05, 1.3, 0.06, 1.4, 0.92, 0.55, 0.2, 5, 0, 7],
  ['Weathered', 1, 0.07, 0.55, 0.92, -0.16, 0.95, 0.12, 1.12, 1.16, 0.22, 0.8, 7, 4, 5],
  ['Old', 0.94, 0.05, 0.8, 0.84, -0.26, 0.82, 0.2, 1.24, 1.24, 0.12, 1, 9, 9, 6],
  ['Leading man', 1.09, 0.05, 0.42, 1.1, 0.16, 1.15, 0.16, 0.92, 1, 0.7, 0.05, 0, 0, 7],
  ['Rugged', 1.13, 0.05, 0.4, 0.96, 0.04, 1.3, 0.06, 1.02, 1.04, 0.45, 0.32, 4, 5, 0],
  ['Clean-cut', 1, 0.01, 0.18, 1.14, 0.1, 0.9, 0.2, 0.88, 0.96, 0.6, 0, 1, 1, 2],
  ['Plain', 0.97, -0.03, 0.08, 0.95, -0.05, 0.85, 0.05, 1.12, 1.02, 0.35, 0.3, 9, 11, 0],
  ['Gaunt', 0.86, 0.08, 1, 0.95, -0.1, 0.9, 0.1, 0.95, 1.15, 0.2, 0.55, 8, 8, 5],
  ['Heavyset', 1.3, -0.05, -0.5, 0.85, -0.08, 1.05, 0, 1.3, 1, 0.4, 0.4, 11, 11, 10],
  ['Battered', 1.14, 0.02, 0.6, 0.8, -0.2, 1.45, -0.15, 1.35, 1.1, 0.2, 0.85, 11, 6, 6]
];
const FACE_F = [
  ['Steady', 1, 0, 0.12, 1, 0.05, 1, 0.1, 1, 1, 0.8, 0.06, 0, 0, 0],
  ['Striking', 0.94, 0.02, 0.36, 1.2, 0.3, 1.1, 0.3, 0.78, 0.95, 1.25, 0, 1, 3, 1],
  ['Young', 0.92, -0.05, 0, 1.3, 0.08, 0.8, 0.22, 0.8, 0.76, 1, 0, 2, 1, 2],
  ['Soft', 1.03, -0.04, -0.1, 1.14, 0.02, 0.85, 0.3, 0.94, 0.86, 1.12, 0.02, 10, 2, 1],
  ['Sharp', 0.86, 0.04, 0.5, 1.06, 0.34, 1.05, 0.1, 0.84, 1.12, 0.85, 0.1, 7, 3, 0],
  ['Strong jaw', 1.14, 0.03, 0.22, 1, 0.08, 1.25, 0.04, 1.08, 1, 0.8, 0.15, 0, 0, 3],
  ['Weathered', 1, 0.03, 0.5, 0.92, -0.08, 0.9, 0.14, 1.1, 1.08, 0.55, 0.66, 7, 4, 5],
  ['Old', 0.98, 0.02, 0.62, 0.86, -0.2, 0.7, 0.24, 1.16, 1.12, 0.4, 1, 9, 9, 6],
  ['Elegant', 0.9, 0.02, 0.3, 1.16, 0.22, 0.85, 0.36, 0.8, 0.98, 1.1, 0, 1, 0, 1],
  ['Warm', 0.97, -0.03, 0, 1.18, 0.1, 0.9, 0.24, 0.9, 0.88, 1.05, 0, 3, 1, 2],
  ['Bold', 1.02, 0.01, 0.26, 1.1, 0.2, 1.3, 0.16, 1.1, 0.96, 1.35, 0.04, 5, 7, 11],
  ['Plain', 1.02, -0.02, 0.05, 0.94, -0.04, 0.75, 0.06, 1.1, 1.02, 0.5, 0.28, 9, 11, 0],
  ['Gaunt', 0.85, 0.05, 1, 0.98, -0.05, 0.8, 0.12, 0.92, 1.12, 0.4, 0.5, 8, 8, 10],
  ['Heavyset', 1.2, -0.05, -0.5, 0.9, 0, 0.85, 0.08, 1.2, 0.95, 0.7, 0.35, 9, 11, 4],
  ['Battered', 1.08, 0.02, 0.6, 0.82, -0.18, 1.2, -0.1, 1.25, 1.08, 0.4, 0.8, 11, 6, 6]
];
const FACEO = [
  [8, 1, 10, 4, 9, 2, 0, 5, 3, 11, 6, 12, 13, 14, 7],
  [8, 1, 9, 3, 10, 2, 4, 0, 5, 11, 12, 6, 13, 14, 7]
]; // best looking first
const faceRow = K => {
    const T = K.fem ? FACE_F : FACE_M;
    return T[K.fc_ ?? 0] || T[0];
  },
  noseOf = K => NOSES[K.ns ?? faceRow(K)[12]] || NOSES[0],
  eyeOf = K => EYESH[K.ey ?? faceRow(K)[13]] || EYESH[0],
  mouOf = K => MOUTHS[K.mo ?? faceRow(K)[14]] || MOUTHS[0],
  irisOf = K => K.ec ?? (K.skin * 3 + K.col) % 5;
const faceKd = K => {
  const r = faceRow(K);
  if (K.ns === undefined && K.ey === undefined && K.mo === undefined) return r;
  const f = r.slice(),
    n = noseOf(K),
    e = eyeOf(K),
    m = mouOf(K);
  if (K.ey !== undefined) {
    f[4] = 0.55 + e[1] * 0.5;
    f[5] = e[3] * 0.8;
  }
  if (K.ns !== undefined) {
    f[8] = n[1];
    f[9] = n[2];
  }
  if (K.mo !== undefined) f[10] = (m[2] + m[3]) * 0.6;
  return f;
};
function elbow(s, h, dead, pole) {
  if (pole && !dead) {
    const dx = h[0] - s[0],
      dy = h[1] - s[1],
      d = Math.hypot(dx, dy) || 1,
      px = -dy / d,
      py = dx / d,
      k = (pole[0] * px + pole[1] * py) / (Math.hypot(pole[0], pole[1]) || 1),
      b =
        Math.min(5.8, Math.sqrt(Math.max(0, 112 - (d * d) / 4)) * 0.72) *
        Math.sign(k || 1) *
        Math.min(1, Math.abs(k) * 1.5);
    return [s[0] + dx * 0.5 + px * b, s[1] + dy * 0.5 + py * b, (s[2] + h[2]) / 2];
  }
  const dx = h[0] - s[0],
    dy = h[1] - s[1],
    d = Math.hypot(dx, dy) || 1,
    b = dead ? 0 : Math.min(6.2, Math.sqrt(Math.max(0, 110 - (d * d) / 4)) * 0.72),
    up = -dx / d >= 0 ? 1 : -1,
    nx = (-dy / d) * -up,
    ny = (dx / d) * -up;
  const sx = ny >= 0 ? 1 : -1;
  return [s[0] + dx * 0.5 + nx * b * sx, s[1] + dy * 0.5 + ny * b * sx, (s[2] + h[2]) / 2];
}
function limb(s, e, h, w, col, L, bare, glove, grip, k) {
  const c = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    wr = c(e, h, 0.8);
  tube([s, c(s, e, 0.42), e, c(e, h, 0.3), wr], [w * 0.6, w * 0.54, w * 0.4, w * 0.44, w * 0.29], col, L, 1);
  if (!bare)
    tube(
      [c(e, h, 0.7), c(e, h, 0.82)],
      [w * 0.4, w * 0.41],
      col,
      L.map(v => v * 0.8),
      1.6
    );
  handAt(wr, h, glove, L, grip, k);
}
function handAt(w, h, col, L, grip, k = 1) {
  PT.push([
    h[2] + 3,
    () => {
      const dx = h[0] - w[0],
        dy = h[1] - w[1],
        d = Math.hypot(dx, dy) || 1,
        a = dx / d,
        b = dy / d,
        n = -b,
        m = a,
        s = m >= 0 ? 1 : -1,
        P = (f, r) => [h[0] + (a * f + n * r * s) * k, h[1] + (b * f + m * r * s) * k],
        ln = (Q_, wd, c) => {
          X.strokeStyle = c;
          X.lineWidth = wd * k;
          X.beginPath();
          X.moveTo(...Q_[0]);
          Q_.length > 2 ? X.quadraticCurveTo(...Q_[1], ...Q_[2]) : X.lineTo(...Q_[1]);
          X.stroke();
        },
        dk = tint(col, L, 0.3),
        F = [-1.45, -0.5, 0.45, 1.35].map((r, i) =>
          grip
            ? [P(0.5, r), P(1.9 - Math.abs(i - 1.5) * 0.15, r + 0.25), P(1.5, r + 1.1)]
            : [P(0.5, r), P(2 - Math.abs(i - 1.3) * 0.2, r * 1.02), P(3.3 - Math.abs(i - 1.3) * 0.5, r * 0.86 + 0.45)]
        ),
        T = grip ? [P(-1.1, -1.5), P(0.6, -2.5), P(1.7, -1.5)] : [P(-1.2, 1.5), P(0.2, 2.5), P(1.3, 2.4)];
      X.lineCap = X.lineJoin = 'round';
      ln([w, P(-0.3, 0)], 3.1, dk);
      ln([P(-1, 0), P(0.5, 0)], 4.3, dk);
      for (const f of F) ln(f, 1.5, dk);
      ln(T, 1.7, dk); // the shape of it, dark
      ln([w, P(-0.4, 0)], 2.4, tint(col, L, 0.66));
      ln([P(-0.9, 0), P(0.5, 0)], 3.5, tint(col, L, 0.74));
      ln([P(-0.8, -0.4), P(0.3, -0.4)], 2, tint(col, L, 0.96));
      F.forEach((f, i) => ln(f, 0.92, tint(col, L, [1.02, 0.98, 0.9, 0.78][i])));
      ln(T, 1.1, tint(col, L, 0.94));
      X.fillStyle = tint(col, L, 1.18);
      for (const f of F.slice(0, 3)) {
        X.beginPath();
        X.arc(f[0][0] - 0.15, f[0][1] - 0.2, 0.36 * k, 0, 7);
        X.fill();
      }
    }
  ]);
}
function gunShape(Q, k, L, aim, rec, bob) {
  // the gun in the hands: returns hand positions
  const D = GUNS[k],
    pistol = D.kg < 1.2,
    len = D.len * 1.15,
    am = +aim || 0,
    w_ = am * am * (3 - 2 * am),
    mx_ = (a, b) => a + (b - a) * w_,
    u = mx_(30.5 + bob, 41),
    f0 = (pistol ? 14 : 5) - rec * 3.5,
    dz = mx_(-0.74, 0),
    r0 = mx_(2, 3),
    at = d => [f0 + d * mx_(0.62, 1), r0 - mx_(d * 0.34, 0), u + d * dz + rec * d * 0.12],
    p = d => Q(...at(d)),
    st = '#4b4746',
    wd = '#6f4527',
    dn = (d, h) => {
      const a = at(d);
      return Q(a[0], a[1], a[2] - h);
    };
  if (pistol) {
    seg(p(0), p(len), 3, st, L, 2);
    seg(dn(0.5, -1.3), dn(len * 0.8, -1.3), 1, '#77736d', L, 2.6);
    seg(dn(3, 1), dn(3.4, 3.4), 1, '#2a2728', L, 1.4);
    seg(p(len - 1.4), p(len + 0.8), 3.3, '#2f2d2c', L, 2.4);
    seg(p(1), dn(-0.5, 5), 2.8, k === 'tender' || k === 'pepper' || k === 'drayman' ? wd : '#2a2728', L, 1);
    if (k === 'tender' || k === 'pepper') ball(p(4), 2.2, '#5d5856', L, 2.5);
    if (k === 'trolley') seg(p(5), dn(5, 9), 2.2, '#2c2a2a', L, 1.2);
    if (k === 'verdict') seg(p(0), p(len), 4, '#6b6f73', L, 2.2);
  } else longGun(k, len, p, dn, L);
  return pistol ? [p(0), p(1)] : [dn(4, 2), dn(mx_(12.5, 17.5), 1)];
}

const dim0 = L => L.map(v => v * 0.78);
const raised = (Q, up) => (f, r, u) => Q(f, r, u + up);
// where a knee goes, given a hip and an ankle and the two bones between them
function crKnee(h, a, l1, l2) {
  const dx = a[0] - h[0],
    dy = a[1] - h[1],
    d = Math.min(l1 + l2 - 0.05, Math.hypot(dx, dy)),
    t = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
    k = Math.sqrt(Math.max(0, l1 * l1 - t * t)),
    u = dx / (d || 1),
    v = dy / (d || 1);
  return [h[0] + u * t - v * k, Math.max(2.4, h[1] + v * t + u * k)];
}
// the features, each from its own row of numbers, so a choice at the mirror is the face on the street
const poly_ = (pts, c) => {
  X.fillStyle = c;
  X.beginPath();
  pts.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
  X.closePath();
  X.fill();
};
function noseArt(P, hd, K_, skn, L, width, long) {
  const [, , , hump, tip, round] = noseOf(K_),
    f = K_.fem,
    nz = -0.9 * long - (long - 1) * 0.3,
    w = 0.78 * width * (f ? 0.84 : 1),
    a = P(3.95, 0, 1.1),
    m = P(4.2 + hump * 0.42, 0, 0.1),
    b = P(4.75 + (long - 1) * 0.8 + hump * 0.12, 0, nz + tip * 0.32),
    c = P(3.95, w, nz - 0.22),
    d = P(3.95, -w, nz - 0.22),
    under = P(4.2, 0, nz - 0.42);
  PT.push([
    a[2] + 2.6,
    () => {
      if (b[2] < hd[2] - 1.5) return;
      const ga = X.globalAlpha,
        far = c[0] > d[0] ? c : d,
        near = far === c ? d : c,
        ball_ = (p, r, k, al) => {
          X.globalAlpha = ga * al;
          X.fillStyle = tint(skn, L, k);
          X.beginPath();
          X.arc(p[0], p[1], r, 0, 7);
          X.fill();
        };
      X.globalAlpha = ga * (f ? 0.42 : 0.55);
      poly_([a, m, b, under, far], tint(skn, L, 0.5));
      X.globalAlpha = ga * 0.35;
      poly_([a, m, b, under, near], tint(skn, L, 1.12));
      ball_(far, 0.4 + round * 0.08, 0.62, 0.75);
      ball_(near, 0.4 + round * 0.08, 0.86, 0.85);
      ball_(b, 0.46 + Math.max(0, round) * 0.17, 1.05, 0.95);
      ball_([b[0] - 0.12, b[1] - 0.16], 0.2, 1.5, 0.55);
      X.globalAlpha = ga;
      if (tip > -0.5)
        for (const s of [far, near]) {
          X.fillStyle = tint(skn, L, 0.22);
          X.beginPath();
          X.ellipse(
            (s[0] * 2 + under[0]) / 3,
            (s[1] * 2 + under[1]) / 3 + 0.12,
            0.24,
            0.13 + Math.max(0, tip) * 0.07,
            0,
            0,
            7
          );
          X.fill();
        }
      X.globalAlpha = ga * 0.5;
      X.strokeStyle = tint(skn, L, 1.28);
      X.lineCap = 'round';
      X.lineWidth = 0.3 * width;
      X.beginPath();
      X.moveTo(a[0], a[1]);
      X.quadraticCurveTo(m[0], m[1], b[0], b[1] - 0.2);
      X.stroke();
      X.globalAlpha = ga;
    }
  ]);
}
function mouthArt(P, hd, K_, skn, L, mz, years) {
  const [, wide, up, low, smile] = mouOf(K_),
    f = K_.fem,
    mw = (f ? 0.98 : 1.08) * wide,
    fat = f ? 1 : 0.62,
    a = P(3.6, -mw, mz + smile * 0.34),
    b = P(3.6, mw, mz + smile * (smile > 0.9 ? 0.6 : 0.34)),
    m = P(4, 0, mz - smile * 0.08);
  PT.push([
    a[2] + 2.8,
    () => {
      if (P(4, 0, -2.6)[2] <= hd[2] - 1) return;
      const lip = blend(skn, '#a63f3d', (f ? 0.42 : 0.24) - years * 0.12),
        u = 0.18 + up * 0.62 * fat,
        d = 0.2 + low * 0.78 * fat,
        w = (b[0] - a[0]) / 2;
      X.fillStyle = tint(lip, L, 0.74);
      X.beginPath();
      X.moveTo(a[0], a[1]);
      X.quadraticCurveTo(m[0] - w * 0.45, m[1] - u * 1.35, m[0], m[1] - u * 0.72);
      X.quadraticCurveTo(m[0] + w * 0.45, m[1] - u * 1.35, b[0], b[1]);
      X.quadraticCurveTo(m[0], m[1], a[0], a[1]);
      X.fill();
      X.fillStyle = tint(lip, L, 1.02);
      X.beginPath();
      X.moveTo(a[0], a[1]);
      X.quadraticCurveTo(m[0], m[1] + d * 2, b[0], b[1]);
      X.quadraticCurveTo(m[0], m[1], a[0], a[1]);
      X.fill();
      X.fillStyle = tint(lip, L, 1.4);
      X.globalAlpha *= 0.6;
      X.beginPath();
      X.ellipse(m[0], m[1] + d * 0.55, Math.max(0.1, w * 0.4), 0.13 + low * 0.05, 0, 0, 7);
      X.fill();
      X.globalAlpha /= 0.6;
      X.lineCap = 'round';
      X.strokeStyle = tint(skn, L, 0.2);
      X.lineWidth = 0.24;
      X.beginPath();
      X.moveTo(a[0], a[1]);
      X.quadraticCurveTo(m[0], m[1], b[0], b[1]);
      X.stroke();
    }
  ]);
}
function eyeArt(P, hd, K_, skn, hair, L, q, { fT, fY, fB, fA, mild }) {
  const [, open, wide, tilt, lid, apart] = eyeOf(K_),
    f = K_.fem,
    at = 1.52 * apart,
    half = 0.86 * wide * (f ? 1.06 : 0.98),
    t = tilt * 0.55 + fT * 0.25,
    a = P(3.72, q * at, 0.76),
    ic = P(3.98, q * (at - half), 0.66 - t * 0.3),
    oc = P(3.3, q * (at + half), 0.8 + t),
    br = P(3.5, q * (at + 1.12), (f ? 2.12 : 1.86) + fT * 0.4 - fY * 0.18 + tilt * 0.3),
    bi = P(3.95, q * (at - 0.78), (f ? 1.98 : 1.62) + mild * 0.16);
  PT.push([
    a[2] + 2.9,
    () => {
      if (a[2] < hd[2] - 0.4) return;
      const h = (f ? 0.62 : 0.5) * open * (1 - fY * 0.14),
        eye = () => {
          X.beginPath();
          X.moveTo(ic[0], ic[1]);
          X.quadraticCurveTo(a[0], a[1] - h * 2.1, oc[0], oc[1]);
          X.quadraticCurveTo(a[0], a[1] + h * 1.5, ic[0], ic[1]);
        },
        ir = f ? 0.52 : 0.46;
      // the socket, then the eye inside its lids
      X.strokeStyle = tint(skn, L, 0.42);
      X.lineCap = 'round';
      X.globalAlpha *= 0.55;
      X.lineWidth = 0.3 + lid * 0.22;
      X.beginPath();
      X.moveTo(ic[0], ic[1] - 0.3);
      X.quadraticCurveTo(a[0], a[1] - h * 2.1 - 0.75 + lid * 0.42, oc[0], oc[1] - 0.35);
      X.stroke();
      X.globalAlpha /= 0.55;
      X.save();
      eye();
      X.fillStyle = tint('#d9d0c2', L, 0.8);
      X.fill();
      X.clip();
      X.fillStyle = tint(EYES_[irisOf(K_)], L, 1.05);
      X.beginPath();
      X.arc(a[0], a[1] - 0.05, ir, 0, 7);
      X.fill();
      X.fillStyle = tint('#0c0908', L);
      X.beginPath();
      X.arc(a[0], a[1] - 0.05, ir * 0.5, 0, 7);
      X.fill();
      X.fillStyle = '#0a070766';
      X.fillRect(a[0] - 2, a[1] - h * 1.1 - 0.6, 4, 0.6 + h * (0.25 + lid * 0.4));
      X.fillStyle = '#efe9dfcc';
      X.fillRect(a[0] - 0.3, a[1] - 0.32, 0.2, 0.2);
      X.restore();
      X.strokeStyle = tint('#0f0a08', L);
      X.lineWidth = (f ? 0.32 : 0.25) + lid * 0.12;
      X.beginPath();
      X.moveTo(ic[0], ic[1]);
      X.quadraticCurveTo(a[0], a[1] - h * 2.1, oc[0], oc[1] - (f ? 0.14 : 0));
      X.stroke();
      X.strokeStyle = tint(skn, L, 0.45);
      X.lineWidth = 0.14;
      X.beginPath();
      X.moveTo(ic[0], ic[1]);
      X.quadraticCurveTo(a[0], a[1] + h * 1.5, oc[0], oc[1]);
      X.stroke();
      X.strokeStyle = tint(blend(hair, '#1a110c', 0.35), L, 0.85);
      X.lineWidth = (f ? 0.4 : 0.62) * fB;
      X.beginPath();
      X.moveTo(bi[0], bi[1]);
      X.quadraticCurveTo((br[0] + bi[0]) / 2, (br[1] + bi[1]) / 2 - (f ? 0.4 : 0.14) - fA * 0.9, br[0], br[1]);
      X.stroke();
    }
  ]);
}
// Your own coat may have been dyed. The title screen draws you before engrave.js, which knows the dyes, has loaded.
const tinted = (o, look) => (o.me && typeof dyeLook === 'function' ? Object.assign(look, dyeLook(look)) : look);
function person(x, y, o) {
  // o: ang, step, mv, f (faction), suit, gun, aim, rec, fall, back, L, wound, seed, idle, reload
  const l = tinted(o, {
      ...LOOK[o.f],
      ...(o.suit ? SUITLOOK[o.suit] : {}),
      ...(o.me
        ? {
            gear: 'hair',
            gc: '#3a281d',
            face: lookFor(o).beard === 2 && !lookFor(o).fem ? 'beard' : '',
            fc: HAIRC[lookFor(o).col][1],
            pack: ''
          }
        : {}),
      ...(o.hat
        ? {
            ...(o.me ? {} : { face: LOOK[o.f].face === 'full' || LOOK[o.f].face === 'mask' ? LOOK[o.f].face : '' }),
            ...HATLOOK[o.hat]
          }
        : {})
    }),
    L = o.L,
    Q0 = o.ride ? raised(rig(x, y, o.ang), o.ride.up) : rig(x, y, o.ang, o.fall || 0, o.back ?? 1),
    K_ = lookFor(o),
    Q =
      l.exo > 5
        ? (f, r, u) => Q0(f * 1.08, r * 1.1, u * 1.13)
        : K_.fem
          ? (f, r, u) => {
              const a = (u - 38) / 7,
                b = (u - 27) / 4;
              return Q0(f, r * (1 - 0.15 * Math.exp(-a * a) + 0.05 * Math.exp(-b * b)), u * 0.965);
            }
          : Q0,
    dead = (o.fall || 0) > 0.5,
    sp = dead ? 1 : 0;
  const ph = o.step / 12,
    mv = dead ? 0 : clamp(o.mv ?? 0, 0, 1),
    sw = Math.sin(ph) * 9 * mv,
    bob = Math.abs(Math.cos(ph)) * 1.6 * mv + Math.sin(tick * 1.8 + (o.seed || 0)) * 0.35 * (1 - sp),
    fl = o.flinch || 0,
    skn = SKINS[K_.skin] || SKINS[5],
    boot = '#2a2220',
    cr = dead ? 0 : o.cr || 0,
    H = 27 + bob - cr * 12,
    ub = o.use && !dead ? clamp(o.ub ?? 1, 0, 1) : 0,
    handy = o.use === 'work' || o.use === 'skin',
    hunch = 3 + mv * 2 - fl * 5 + cr * 2.5 + (handy ? ub * (2 + cr * 4) : 0) + (o.bash ? o.bash.l : 0);
  if (
    o.use &&
    !o.me &&
    (ITEMS[o.use]?.food || ITEMS[o.use]?.water || o.use === 'smoke') &&
    ['cloth', 'scarf', 'mask', 'veil'].includes(l.face)
  )
    l.face = ''; // you cannot eat through a scarf
  // no gear: a T-shirt, work trousers and boots
  if (o.plain) for (const q in l) if (!['gear', 'gc', 'face', 'fc'].includes(q)) delete l[q];
  if (o.plain) Object.assign(l, { coat: '#77796f', leg: '#3d4550', bare: 1 });
  // legs
  const under = dead ? 0 : (l.long || l.robe ? -14 : -5) * (1 - clamp(cr * 1.6, 0, 1));
  if (o.ride) l.apron = 0;
  for (const q of [-1, 1]) {
    if (o.ride) {
      const S_ = raised(rig(x, y, o.ride.ang), o.ride.up),
        hip = S_(-1, q * 4, H),
        kn = S_(8, q * 11.5, H - 3),
        an = S_(3, q * 12.6, H - 15);
      tube([hip, kn, an], [4, 3.2, 2.3], l.leg, L, 1.5);
      tube([S_(3.4, q * 12.6, H - 13), S_(3, q * 12.6, H - 18)], [2.6, 2.5], boot, L, 2);
      tube([S_(1.6, q * 12.6, H - 18.6), S_(8.4, q * 12.9, H - 18.4)], [2.4, 2], boot, L, 2.4);
      tube([S_(-1, q * 12.6, H - 20.4), S_(7, q * 12.8, H - 20.4)], [1, 1], '#8d8781', L, 2.6);
      continue;
    }
    if (o.sit && !dead) {
      const hip = Q(0, q * 3.8, H),
        kn = Q(11, q * 5.4, H + 0.6),
        ft = Q(11.5, q * 5.2, 3);
      tube([hip, kn, Q(11.3, q * 5.3, 6)], [3.7, 2.9, 2.1], l.leg, L);
      tube([Q(11.2, q * 5.2, 10), Q(11.3, q * 5.2, 5), ft], [2.5, 2.4, 2.5], boot, L, 0.3);
      tube([Q(10, q * 5.2, 2.4), Q(16.5, q * 5.8, 2)], [2.4, 2], boot, L, 0.5);
      continue;
    }
    const s = q * sw,
      lift = Math.max(0, Math.cos(ph) * q) * 5 * mv,
      sr = q * (4.2 + sp * (q > 0 ? 5 : 2)),
      crm = cr * (1 - mv * 0.45),
      sf = s * (1 - cr * 0.35) + crm * (q > 0 ? 6.5 : -8.5),
      kg = crKnee([-0.6 * cr, H], [sf - 0.3, 6 + lift], 12.6, 11.4),
      kf = cr > 0.05 ? kg[0] * cr + (s * 0.55 + 2.5) * (1 - cr) : s * 0.55 + 2.5 + sp * (q > 0 ? 5 : 0),
      kz = cr > 0.05 ? kg[1] * cr + (14.5 + lift * 0.6) * (1 - cr) - lift * 0.6 : 14.5,
      hip = Q(-0.6 * cr, q * 3.8, H),
      kn = Q(kf, sr, kz + lift * 0.6),
      toe = Q(sf + 5, sr + q * 0.8, 2 + lift);
    {
      const c = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
        an = Q(sf - 0.3, sr, 6 + lift);
      tube([hip, c(hip, kn, 0.45), kn, c(kn, an, 0.35), an], [3.5, 3.15, 2.15, 2.2, 1.5], l.leg, L, under);
    }
    tube(
      [Q(sf - 0.7, sr, 10.4 + lift), Q(sf - 0.5, sr, 7 + lift), Q(sf - 0.5, sr, 3.6 + lift)],
      [2.05, 1.8, 1.75],
      boot,
      L,
      0.3 + under
    );
    tube(
      [Q(sf - 1.7, sr, 2.3 + lift), Q(sf + 1.6, sr + q * 0.3, 2.2 + lift), toe],
      [1.75, 1.7, 1.25],
      boot,
      L,
      0.5 + under
    );
    tube([Q(sf - 2, sr, 0.9 + lift), Q(sf + 4.6, sr + q * 0.8, 0.8 + lift)], [0.5, 0.45], '#120e0d', L, 0.55 + under);
    if (l.pads) {
      const u = kz + lift * 0.6,
        bx_ = cr * 1.1;
      tube(
        [Q(kf + 0.9 - bx_ * 0.4, sr, u + 2 + bx_ * 0.3), Q(kf + 1.5, sr, u), Q(kf + 0.9 + bx_ * 0.1, sr, u - 2)],
        [1.9, 2.2, 1.7],
        '#2d2c2a',
        L,
        0.75 + under
      );
    }
  }
  // coat skirt
  const wst = H + 2;
  if (l.long || l.robe) {
    const d = l.robe ? 3 : 15 - cr * 10,
      w = l.robe ? 10.5 : 9,
      sway = sw * 0.3,
      hem = Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * 6.2832,
          c = Math.cos(a),
          s = Math.sin(a);
        const kq = ((s + 1) / 2) * (sw * 0.62 + 2.5) + ((1 - s) / 2) * (-sw * 0.62 + 2.5),
          r0 = l.robe ? 7.5 : 6.2,
          st = 1 - clamp(cr * 1.6, 0, 1),
          f0 = c * r0 + s * sway,
          reach = c > 0 ? Math.max(f0, c * (kq + 4.6)) : Math.min(f0, -c * (kq - 4.8));
        return Q(f0 + (reach - f0) * st + (i % 2) * 0.5, s * w + (i % 2) * 0.4, d + bob + (i % 2 ? 1.1 : 0));
      }),
      top = hoop(Q, 4.4, 6.4, wst + 2, 0, 0, 16);
    skin([top, hem], l.coat, L, 0, 0.92, () => {
      for (let i = 0; i < 16; i += 2) crease(top[i], hem[i], ((i % 4) - 1) * 1.2, l.coat, L, 0.5, 0.8);
      const f = Q(4.6, 0, wst),
        g = Q(6.4 + sway * 0.4, 0, d);
      crease(f, g, 0.6, l.coat, L, 0.28, 1.3);
      X.strokeStyle = tint(l.coat, L, 0.6);
      X.lineWidth = 1.4;
      X.beginPath();
      hem.forEach((p, i) => (i ? X.lineTo(p[0], p[1] - 1.6) : X.moveTo(p[0], p[1] - 1.6)));
      X.closePath();
      X.stroke();
    });
  }
  if (l.exo > 5) {
    l.gear = l.face = '';
    l.long = 0;
  }
  if (l.exo) {
    l.tc = FACTIONS[o.f]?.col || '#c9a26b';
    exoBody(l, Q, H, hunch, sw * (1 - cr), cr, L);
  }
  // torso
  const tR = [
    hoop(Q, 4.3, 5.9, H),
    hoop(Q, 4.7, 6.1, H + 6, hunch * 0.4),
    hoop(Q, K_.fem ? 5.5 : 5.3, 7.9, H + 12, hunch * 0.8),
    hoop(Q, 4.3, K_.fem ? 7.9 : 8.7, H + 15.4, hunch * 0.95),
    hoop(Q, 2.4, 3.8, H + 18.8, hunch)
  ];
  skin(tR, l.coat, L, 0, 1, () => {
    crease(tR[2][3], tR[0][2], 2, l.coat, L, 0.55);
    crease(tR[2][9], tR[0][10], -2, l.coat, L, 0.55);
    crease(tR[1][2], tR[1][10], 0, l.coat, L, 0.62, 0.7);
  });
  if (l.apron)
    quad(
      [
        Q(6, -5, H + 14),
        Q(6, 5, H + 14),
        Q(6.5, 7, H - 3),
        Q(7 + sw * 0.3, 6, 13 - cr * 8),
        Q(7 - sw * 0.3, -6, 13 - cr * 8),
        Q(6.5, -7, H - 3)
      ],
      l.apron,
      L,
      0.95,
      4
    );
  if (l.vest) {
    const v0 = hoop(Q, 6, 7.5, H + 3),
      v1 = hoop(Q, 6.6, 8, H + 9, hunch * 0.55),
      v2 = hoop(Q, 5, 5.6, H + 15.5, hunch);
    skin([v0, v1, v2], l.vest, L, 1.5, 1, () => {
      crease(v1[2], v1[10], 0, l.vest, L, 0.5, 1);
      crease(v0[2], v0[10], 0, l.vest, L, 0.5, 1);
    });
    for (const r of [-4.6, 4.6])
      tube([Q(5, r, H + 14), Q(hunch, r * 1.05, H + 18.5), Q(-3, r, H + 14)], [1.5, 1.6, 1.5], l.vest, L, 3);
    for (const r of [-4, 0, 4]) tube([Q(7, r, H + 3.5), Q(7.2, r, H + 7)], [1.9, 1.8], '#4d4f3d', L, 6);
  } else if (!l.robe && !o.plain) {
    seg(Q(7, -5.5, H + 17), Q(7, 4, H + 2), 1.5, '#2d231d', L, 5);
    seg(Q(6.5, 4.5, H + 1), Q(6.5, 4.5, H - 1), 4.2, '#4c3b2a', L, 5);
  }
  seg(Q(4.5, -6, wst), Q(4.5, 6, wst), 2.6, '#30251e', L, 3.6);
  ball(Q(7, 0, wst), 1.5, l.belt || '#8d7446', L, 4.4);
  if (l.belt) {
    ball(
      Q(4, 8, wst - 4),
      2.8,
      '#e0b15a',
      L.map(v => Math.max(v, 0.9)),
      4
    );
  }
  if (o.pk) packBody(o.pk, Q, H, hunch, L);
  else if (l.pack) {
    const b0 = hunch * 0.15,
      b1 = hunch * 0.92;
    for (const r of [-2.9, 2.9]) {
      seg(Q(b0 - 5.6, r, H + 1.6), Q(b1 - 6.2, r, H + 14.4), 8.6, l.pack, L, -2.4);
      seg(Q(b1 + 4.4, r * 1.5, H + 9), Q(b1 + 1.8, r * 1.6, H + 17.4), 1.9, '#2b231b', L, 4.6);
      seg(Q(b1 + 1.8, r * 1.6, H + 17.4), Q(b1 - 4.6, r * 1.3, H + 15.6), 1.9, '#2b231b', L, 0.4);
    }
    seg(Q(b0 - 9.8, -3, H + 3), Q(b0 - 9.8, 3, H + 3), 5.2, l.pack, L, -4.4);
    if (l.roll) seg(Q(b1 - 7.2, -6, H + 17.2), Q(b1 - 7.2, 6, H + 17.2), 5, l.roll, dim0(L), -2.6);
    if (l.aerial) {
      seg(Q(hunch * 0.9 - 6.6, 4, H + 14), Q(hunch * 0.9 - 8, 5, H + 38), 1, '#8d8781', L, -3);
      ball(Q(hunch * 0.9 - 8, 5, H + 38), 1.1, '#b8463c', L, -3);
    }
  }
  if (o.wound > 0.25) {
    const n = Math.ceil(o.wound * 4);
    for (let i = 0; i < n; i++) {
      const a = Q(7.2 * (i % 2 ? 1 : -0.8), -4 + i * 3, H + 4 + i * 3);
      PT.push([
        a[2] + (i % 2 ? 7 : -3),
        () => {
          X.fillStyle = tint('#7a1410', L);
          X.beginPath();
          X.ellipse(a[0], a[1], 3 + o.wound * 1.8, 2.6 + o.wound * 2.4, 0.4 + i, 0, 7);
          X.fill();
          X.fillRect(a[0] - 0.6, a[1], 1.3, 5 + o.wound * 4);
        }
      ]);
    }
  }
  if (!l.exo && !o.plain) kitOut(o, l, Q, H, hunch, sw * (1 - sp), L, sp);
  // arms
  const aw = l.exo > 5 ? 8.6 : l.bare ? 4.1 : 4.5,
    sho = l.exo > 5 ? 11.5 : K_.fem ? 7.6 : 8.2,
    ac = l.bare ? skn : l.coat,
    glove = l.bare ? skn : '#3a2e27';
  let h1, h2;
  const hand = (q, f, r, u) => {
    const R0 = [4, q * 9.5, H + 1],
      T = [f, r, u].map((v, i) => R0[i] + (v - R0[i]) * ub),
      S = [hunch, q * 8, H + 15.2],
      d = Math.hypot(T[0] - S[0], T[1] - S[1], T[2] - S[2]),
      k = Math.min(1, 19 / d);
    return T.map((v, i) => S[i] + (v - S[i]) * k);
  }; // an arm is only so long
  if (o.arms) {
    h1 = Q(o.arms[0][0], o.arms[0][1], H + o.arms[0][2]);
    h2 = Q(o.arms[1][0], o.arms[1][1], H + o.arms[1][2]);
  } else if (o.use === 'skin') {
    const a = Math.sin(tick * 9),
      b = Math.sin(tick * 2.3),
      g = hand(1, 18 + a * 3, 3 + b * 4, H - 4 + Math.abs(a) * 2);
    h1 = Q(...g);
    h2 = Q(...hand(-1, 17, -5, H - 4));
    if (ub > 0.5) seg(h1, Q(g[0] + 7, g[1] - 2, g[2] - 5), 2, '#c9c4bc', L, 7);
  } else if (o.use === 'chop') {
    const a = (tick * 1.62) % 1,
      w = a < 0.6 ? a / 0.6 : 1 - (a - 0.6) / 0.4,
      up = 8 + w * 30;
    h1 = Q(15 - w * 13, 4, H - 4 + up);
    h2 = Q(12 - w * 9, -3, H - 9 + up);
    const e = Q(25 - w * 34, 3, H - 6 + up * 1.35);
    seg(h2, e, 2.2, '#7a5434', L, 6);
    seg(e, Q(27 - w * 38, 3, H - 11 + up * 1.35), 5, '#b9b4ae', L, 7);
  } else if (o.use === 'work') {
    const a = Math.sin(tick * 7),
      b = Math.sin(tick * 3.1),
      u = H + 7 - cr * 10;
    h1 = Q(...hand(1, 17 + b * 2, 4 + a * 2.5, u + a * 1.8));
    h2 = Q(...hand(-1, 17 - b * 2, -4 + b * 2, u - a * 1.8));
  } else if (o.use === 'read') {
    const n = tick * 0.19 + (o.seed || 0),
      pg = n % 1,
      u = H + 8.4,
      f = 11.5;
    h1 = Q(f, 4.2, u - 0.6);
    h2 = Q(f, -4.2, u - 0.6);
    const c = ['#5e2f2a', '#2f4a48', '#4d4530', '#33405a'][Math.abs(Math.round(o.seed || 0)) % 4],
      P0 = Q(f + 0.6, 0, u - 1.2),
      P1 = Q(f + 3.2, 0, u + 6),
      l0 = Q(f - 0.8, 5.4, u + 0.2),
      l1 = Q(f + 1.8, 5.6, u + 7.2),
      r0 = Q(f - 0.8, -5.4, u + 0.2),
      r1 = Q(f + 1.8, -5.6, u + 7.2);
    PT.push([
      P0[2] + 9,
      () => {
        const q = (a, b, c_, d, col, k = 1) => {
          X.fillStyle = tint(col, L, k);
          X.beginPath();
          X.moveTo(a[0], a[1]);
          X.lineTo(b[0], b[1]);
          X.lineTo(c_[0], c_[1]);
          X.lineTo(d[0], d[1]);
          X.closePath();
          X.fill();
        };
        X.strokeStyle = tint('#15100d', L);
        X.lineWidth = 1.4;
        for (const [a, b] of [
          [l0, l1],
          [r0, r1]
        ]) {
          X.beginPath();
          X.moveTo(P0[0], P0[1] + 0.8);
          X.lineTo(a[0], a[1] + 0.8);
          X.lineTo(b[0], b[1]);
          X.lineTo(P1[0], P1[1]);
          X.closePath();
          X.stroke();
        }
        const back = Q(f + 4, 0, u)[2] > Q(f - 4, 0, u)[2];
        q(P0, l0, l1, P1, back ? c : '#d8ceb4', back ? 1 : 0.95);
        q(P0, r0, r1, P1, back ? c : '#e4dabf', back ? 0.85 : 1);
        if (pg > 0.9) {
          const s = Math.sin((pg - 0.9) * 15.7),
            t0 = Q(f - 0.8 + s * 2, 5.4 - (pg - 0.9) * 108, u + 0.2 + s * 3),
            t1 = Q(f + 1.8 + s * 2, 5.6 - (pg - 0.9) * 112, u + 7.2 + s * 3);
          q(P0, t0, t1, P1, '#f1e8cf', 1.05);
        }
      }
    ]);
  } else if (o.use === 'smoke') {
    const c = (tick * 0.16 + (o.seed || 0) * 0.37) % 1,
      up = c < 0.12 ? c / 0.12 : c < 0.3 ? 1 : c < 0.42 ? 1 - (c - 0.3) / 0.12 : 0,
      e = up * up * (3 - 2 * up);
    h1 = Q(9 - e * 1.4 + hunch * e, 6.4 - e * 5, H + 3.5 + e * 17.5);
    h2 = Q(8, -5.5, H + 1.5);
    const tip = Q(12.2 - e * 0.6 + hunch * e, 5.6 - e * 5, H + 5.4 + e * 17),
      hot = c > 0.13 && c < 0.28,
      mo = Q(hunch + 6.4, 0, H + 24.4);
    PT.push([
      h1[2] + 9,
      () => {
        X.lineCap = 'round';
        X.strokeStyle = tint('#e8e0cf', L);
        X.lineWidth = 0.9;
        X.beginPath();
        X.moveTo(h1[0], h1[1] - 0.6);
        X.lineTo(tip[0], tip[1]);
        X.stroke();
        X.fillStyle = hot ? '#ffb45e' : '#d0562c';
        X.beginPath();
        X.arc(tip[0], tip[1], hot ? 0.95 : 0.7, 0, 7);
        X.fill();
        if (LV) {
          const wisp = (p, k, w, al) => {
            X.fillStyle = `rgba(205,200,190,${al * (1 - k)})`;
            X.beginPath();
            X.ellipse(
              p[0] + Math.sin(tick * 1.3 + k * 5) * 2.4 * k + k * 5,
              p[1] - k * 22,
              w * (0.5 + k * 1.8),
              w * (0.4 + k * 1.5),
              0,
              0,
              7
            );
            X.fill();
          };
          for (let i = 0; i < 3; i++) wisp(tip, (tick * 0.42 + i / 3) % 1, 1.5, 0.2);
          if (c > 0.34 && c < 0.66)
            for (let i = 0; i < 3; i++) {
              const k = (c - 0.34) / 0.32 - i * 0.11;
              if (k > 0 && k < 1) wisp(mo, k, 3.2, 0.3);
            }
        }
      }
    ]);
  } else if (o.use) {
    const med = !ITEMS[o.use].food && !ITEMS[o.use].water && !['aspirin', 'antib', 'flush'].includes(o.use),
      a = Math.sin(tick * (med ? 7 : 3.4));
    if (med) {
      h1 = Q(9 + Math.cos(tick * 7) * 3, 3 + a * 4, H + 6 + Math.cos(tick * 7) * 3);
      h2 = Q(8, -5, H + 5);
      seg(h2, h1, 2, '#e6dcc8', L, 6);
    } else {
      const up = clamp(a * 1.4 + 0.4, 0, 1);
      h1 = Q(8 + hunch, 2 * (1 - up) + 1, H + 8 + up * 13);
      h2 = Q(6, -7, H + 4);
      {
        const w_ = ITEMS[o.use].water > 20 || o.use === 'flush',
          y_ = H + 10 + up * 13,
          f_ = 10 + hunch;
        if (w_) {
          const t_ = up * 5;
          tube(
            [
              Q(f_ + 1.6 + t_ * 0.5, 1, y_ - 3.4 + t_ * 0.6),
              Q(f_ + 0.4, 1, y_ + 1.6),
              Q(f_ - 1 - t_ * 0.3, 1, y_ + 4.4 - t_ * 0.5)
            ],
            [1.9, 1.8, 0.9],
            '#6f9a98',
            L,
            7
          );
          tube(
            [Q(f_ - 1 - t_ * 0.3, 1, y_ + 4.4 - t_ * 0.5), Q(f_ - 1.5 - t_ * 0.4, 1, y_ + 5.6 - t_ * 0.6)],
            [0.9, 0.85],
            '#33424a',
            L,
            7.4
          );
        } else {
          tube([Q(f_, -1.6, y_ - 0.4), Q(f_ + 0.7, 1, y_ + 0.3), Q(f_, 3.6, y_)], [1.3, 1.9, 1.5], '#9a6a38', L, 7);
          tube([Q(f_ + 0.9, 0, y_ + 1.2), Q(f_ + 1, 2, y_ + 1.3)], [0.45, 0.4], '#cfa267', L, 8.6);
        }
      }
    }
  } else if (o.warm && !dead) {
    h1 = Q(15, 4, H + 9);
    h2 = Q(15, -4, H + 8.4);
  } else if (dead) {
    h1 = Q(-2, 19, H + 20);
    h2 = Q(4, -17, H + 6);
  } else if (o.gun) {
    const B = o.bash,
      gq = (f, r, u) => Q(f + hunch * 0.6, r, u + H - 27 - fl * 4 + cr * 3);
    [h1, h2] = gunShape(
      B
        ? (f, r, u) => {
            const a = f - 13,
              b = r - 3,
              c = u - 41,
              x = a * Math.cos(B.p) - c * Math.sin(B.p),
              z = a * Math.sin(B.p) + c * Math.cos(B.p);
            return gq(
              13 + B.f + x * Math.cos(B.y) - b * Math.sin(B.y),
              3 + B.r + x * Math.sin(B.y) + b * Math.cos(B.y),
              41 + B.u + z
            );
          }
        : gq,
      o.gun,
      L,
      B ? 1 : o.aim,
      B ? 0 : o.rec || 0,
      0
    );
    if (o.reload) h2 = Q(8 + hunch, -2 + Math.sin(tick * 9) * 3, H + 3 + Math.cos(tick * 9) * 4);
  } else {
    const g = Math.sin(tick * 1.1 + (o.seed || 0));
    h1 = o.role === 'trader' ? Q(11, 4, H + 6 + g) : Q(4 + sw * 0.6, 9.5, H + 1);
    h2 = o.role ? Q(10, -4, H + 5 - g) : Q(4 - sw * 0.6, -9.5, H + 1);
    if (o.role === 'tech' || o.role === 'smith') seg(h1, Q(15, 5, H + 10 + g), 2, '#9a958f', L, 3);
    if (o.role === 'medic') {
      quad([Q(11, -3, H + 8), Q(11, 3, H + 8), Q(14, 3, H + 3), Q(14, -3, H + 3)], '#cfc6b2', L, 1, 4);
    }
  }
  if (o.mel && !dead) {
    const t = clamp(o.mel.t / o.mel.T, 0, 1),
      a = 1.5 - t * 3;
    if (o.mel.kind !== 'bash') {
      const f = 9 + Math.cos(a) * 15,
        r = Math.sin(a) * 17;
      h1 = Q(f, r, H + 12 + Math.cos(a) * 3);
      if (o.mel.kind === 'knife') {
        seg(
          h1,
          Q(f + Math.cos(a - 0.5) * 13, r + Math.sin(a - 0.5) * 13, H + 13),
          2.6,
          '#d5d9da',
          L.map(v => v + 0.15),
          6
        );
      }
    }
  }
  if (o.emo && !dead && typeof emoHands === 'function') [h1, h2] = emoHands(o.emo, Q, H, h1, h2, L, skn);
  const s1 = Q(hunch, sho, H + 15.2),
    s2 = Q(hunch, -sho, H + 15.2),
    po_ = q => {
      const a = Q(0, 0, 20),
        b = Q(-3.2, q * 6, 15);
      return [b[0] - a[0], b[1] - a[1]];
    },
    e1 = elbow(s1, h1, dead, po_(1)),
    e2 = elbow(s2, h2, dead, po_(-1));
  {
    const sl = K_.fem && !l.exo ? 0.84 : 1,
      w = aw * sl;
    for (const [s_, e_, h_] of [
      [s1, e1, h1],
      [s2, e2, h2]
    ])
      limb(s_, e_, h_, w, ac, L, l.bare, glove, dead ? 0 : o.gun || o.mel || o.use || o.warm ? 1 : 0, sl);
  }
  if (l.bare)
    for (const [s_, e_] of [
      [s1, e1],
      [s2, e2]
    ]) {
      const m = (k, d = 0) => s_.map((v, i) => v + (e_[i] - v) * k + (i === 1 ? d : 0));
      tube([m(-0.06, -1), m(0.2), m(0.5)], [2.5, 2.85, 2.7], l.coat, L, 0.8);
      tube([m(0.45), m(0.52)], [2.85, 2.8], blend(l.coat, '#14100d', 0.35), L, 1);
    }
  if (o.band && !l.bare) {
    const t = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    for (const [a, b] of [
      [s1, e1],
      [s2, e2]
    ])
      seg(
        t(a, b, 0.56),
        t(a, b, 0.64),
        aw + 1,
        o.band,
        L.map(v => v * 0.8),
        1.4
      );
  }
  if (l.exo) {
    exoArms(
      l,
      [
        [s1, e1, h1],
        [s2, e2, h2]
      ],
      L
    );
    if (l.exo > 5) {
      flushParts();
      return;
    }
  }
  // head
  const hf = hunch + 2 - fl * 3,
    hu = H + 26,
    hd = Q(hf, 0, hu),
    P = (f, r, u) => Q(hf + f, r, hu + u),
    nk = L.map(v => v * 0.78);
  tube([Q(hunch * 0.9, 0, H + 17), P(-0.2, 0, -2.4)], [2.5, 2.1], skn, nk, 0.2);
  if (l.collar) seg(Q(hunch + 1, -3.5, H + 20.5), Q(hunch + 1, 3.5, H + 20.5), 6.5, l.collar, L, 1);
  if (l.gear === 'breach') {
    // rubber over the skull, a hard pale face, amber glass, a filter out to one side and a hose from the other
    const bar = (a, b, w, c, z) => seg(P(...a), P(...b), w, c, L, z);
    ball(P(-1.8, 0, 0.8), 7, '#232526', L, 0);
    tube([P(-1, 0, -4), Q(hunch, 0, H + 17)], [5.6, 6.2], '#1e2021', nk, 0.4);
    bar([-7, 0, 3], [2, 0, 6.6], 2, '#3b3d3c', 1);
    ball(P(1.9, 0, 0), 6.5, l.gc, L, 2);
    bar([6.6, 0, 5], [8.2, 0, -1.4], 1.5, '#a3a695', 4);
    for (const q of [1, -1]) {
      bar([7.9, q * 1.3, 1.5], [6.2, q * 5.1, 2.4], 4.1, '#1b1c1d', 5);
      bar([8.5, q * 1.7, 1.6], [7, q * 4.6, 2.3], 2.5, '#d9811f', 6);
      bar([4.4, q * 6.3, 3.6], [-4, q * 6, 4.4], 1.3, '#2c2e2e', 3);
    }
    bar([8.1, -2.4, -2.1], [8.1, 2.4, -2.1], 0.8, '#26282a', 5);
    ball(P(7.9, 0, -4), 2.6, '#2e3031', L, 6);
    ball(P(9.3, 0, -4.1), 1.7, '#777a70', L, 7);
    bar([5.6, 4.2, -4.6], [8.6, 7.2, -5.6], 5.2, '#59623f', 6);
    ball(P(9, 7.6, -5.7), 2.1, '#242627', L, 7);
    tube([P(7, -3.6, -4.6), P(6.5, -7.4, -9), P(0, -7.2, -10)], [1.5, 1.5, 1.4], '#1c1e1f', L, 5);
    flushParts();
    return;
  }
  if (l.gear === 'cowl') {
    // scales of dark cloth drawn down over an iron face with three pairs of slits
    const bar = (a, b, w, c, z) => seg(P(...a), P(...b), w, c, L, z);
    tube([P(0, 0, 1), P(-1, 0, -5), Q(hunch * 0.9, 0, H + 14.5)], [7.2, 8.2, 11.2], l.gc, nk, 0.2);
    ball(P(-1.4, 0, 1.6), 8, l.gc, L, 1);
    tube([P(-2, 0, 7), P(3, 0, 9.6), P(7.4, 0, 9)], [5, 3.2, 0.7], l.gc, L, 1.6);
    for (let i = 0; i < 4; i++)
      for (const q of [1, -1])
        bar(
          [2.5 - i * 1.2, q * (7.4 + i * 0.3), 5.4 - i * 3.3],
          [-6.5, q * (4.2 + i * 0.6), 6 - i * 3.3],
          0.8,
          '#1f1830',
          2
        );
    ball(P(3.4, 0, -0.4), 6, '#2b2d2f', L, 3);
    ball(P(4.2, 0, -0.5), 5.3, '#060507', L, 4);
    ball(P(4.6, 0, -0.9), 4.3, '#3c3e40', L, 5);
    bar([8.9, 0, 2.8], [9, 0, -3.4], 0.9, '#64676a', 6.5);
    for (let i = 0; i < 3; i++)
      for (const q of [1, -1])
        seg(
          P(8.5, q * 1, 2 - i * 1.9),
          P(7.3, q * (3.3 - i * 0.3), 2.5 - i * 1.9),
          0.95,
          '#c3adff',
          [1.5, 1.5, 1.5],
          6
        );
    bar([7.5, -1.6, -4.4], [7.5, 1.6, -4.4], 0.9, '#1a1b1c', 6);
    for (const q of [1, -1])
      seg(Q(hunch + 9.4, 0, H + 11.4), Q(hunch + 6.4, q * 7.5, H + 13.6), 0.8, '#8a72d8', [0.95, 0.95, 0.95], 4);
    flushParts();
    return;
  }
  if (!l.robe && !o.plain && l.gear !== 'hood') {
    const c0 = hoop(Q, 3.6, 4.4, H + 16, hunch),
      c1 = hoop(Q, 3.7, 4.1, H + 20.6, hunch + 0.3);
    skin([c0, c1], l.collar || l.coat, L, 0.6, 0.9, () => crease(c1[2], c1[10], 0, l.collar || l.coat, L, 0.45, 1));
  }
  const hooded = l.gear === 'hood',
    hair = (HAIRC[K_.col] || HAIRC[1])[1],
    bareH = l.gear === 'hair' || l.gear === 'bald' || !l.gear,
    cov = ['scarf', 'cloth', 'mask', 'full', 'veil'].includes(l.face),
    dim = (a, k) => a.map(v => v * k);
  // the skull: chin, jaw, cheekbones, brow. What shows of it is shaded, not outlined
  const [, fJ, fC, fH, fE, fT, fB, fA, fN, fL_, , fY] = faceKd(K_),
    mild = (1 - fY) * (fE > 1 ? 1 : 0.6);
  skin(
    [
      ...(K_.fem
        ? [
            hoop(P, 1, 0.95 * fJ, -4.5 - fC, 2.1),
            hoop(P, 2.1, 2.1 * fJ, -3.4 - fC * 0.5, 1.5),
            hoop(P, 3.1, 3.25 * (0.55 + fJ * 0.45) - fH * 0.22, -1.2, 0.6)
          ]
        : [
            hoop(P, 1.6, 1.75 * fJ, -4.6 - fC, 1.9),
            hoop(P, 2.7, 2.95 * fJ, -3.2 - fC * 0.5, 1.2),
            hoop(P, 3.3, 3.45 * (0.55 + fJ * 0.45) - fH * 0.22, -1.2, 0.5)
          ]),
      hoop(P, 3.5, 3.8, 1.2, 0.3),
      hoop(P, 3.5, 3.7, 3.6, 0.1)
    ],
    skn,
    L,
    1,
    0.96,
    () => {
      const ga = X.globalAlpha,
        close = M0[0] > 7,
        dab = (p, rx, ry, c, a) => {
          X.globalAlpha = ga * a;
          X.fillStyle = c;
          X.beginPath();
          if (close) {
            // near enough to see an edge, so it has none
            X.save();
            X.translate(p[0], p[1]);
            X.scale(rx * 1.45, ry * 1.45);
            const g = X.createRadialGradient(0, 0, 0.1, 0, 0, 1);
            g.addColorStop(0, c);
            g.addColorStop(0.45, c.replace(')', ',.72)').replace('rgb(', 'rgba('));
            g.addColorStop(1, c.replace(')', ',0)').replace('rgb(', 'rgba('));
            X.fillStyle = g;
            X.arc(0, 0, 1, 0, 7);
            X.fill();
            X.restore();
            return;
          }
          X.ellipse(p[0], p[1], rx, ry, 0, 0, 7);
          X.fill();
        };
      if (!cov) {
        for (const r of [-1.6, 0, 1.6])
          dab(P(3.2, r, -3.1), 1.9, 1.7, tint(hair, L, 0.8), K_.fem ? 0 : [0.05, 0.2, 0.1][K_.beard ?? 1]);
      }
      for (const q of [-1, 1]) {
        dab(P(3.4, q * 1.5, 0.9), 1.5, 1, tint(skn, L, 0.34), (K_.fem ? 0.24 : 0.38) * (1.15 - mild * 0.5) + fY * 0.1);
        dab(P(2.8, q * 2.6, -1.7), 1.1, K_.fem ? 1.1 : 1.5, tint(skn, L, 0.5), 0.08 + fH * 0.5);
        dab(P(3, q * 2.35, -0.2), 1, 0.5, tint(skn, L, 1.35), 0.16 + fH * 0.25);
        if (fY > 0.4) dab(P(3.6, q * 1.45, -0.15), 0.8, 0.32, tint(blend(skn, '#5a3038', 0.4), L, 0.55), fY * 0.5);
        if (K_.fem) {
          dab(P(3.2, q * 2.1, -0.7), 1, 0.7, tint(blend(skn, '#b0473d', 0.4), L, 0.95), 0.3);
        }
        dab(P(3.4, q * 1.9, 0.1), 0.8, 0.4, tint(skn, L, 1.3), 0.3);
      }
      if (!cov) {
        // light reaches the front of the jaw too
        dab(P(3.3, 0, -3), 2.2 * fJ, 2.2, tint(skn, L, 1.05), K_.beard ? 0.6 : 0.8);
        dab(P(3.1, 0, -4.2 - fC), 0.95 * fJ, 0.6, tint(skn, L, 1.22), 0.4);
      }
      dab(P(2, 0, 4), 4, 1, tint(skn, L, 0.45), 0.22);
      X.globalAlpha = ga;
      if (fY > 0.25 && !cov) {
        X.lineCap = 'round';
        X.strokeStyle = tint(skn, L, 0.5);
        X.globalAlpha = ga * Math.min(0.75, fY * 0.75);
        X.lineWidth = 0.24;
        const ln_ = (a, b, m) => {
          X.beginPath();
          X.moveTo(a[0], a[1]);
          X.quadraticCurveTo(m[0], m[1], b[0], b[1]);
          X.stroke();
        };
        for (const q of [-1, 1]) {
          ln_(P(4, q * 0.95, -1), P(3.6, q * 1.75, -2.9), P(3.9, q * 1.6, -1.8));
          if (fY > 0.55)
            for (const d of [0, 0.45])
              ln_(P(3.2, q * 2.7, 0.9 - d), P(2.7, q * 3.3, 1.15 - d * 2), P(3, q * 3, 1 - d * 1.4));
        }
        if (fY > 0.5)
          for (const u of fY > 0.8 ? [2.7, 3.25, 3.8] : [2.9, 3.5])
            ln_(P(3.6, -1.7, u), P(3.6, 1.7, u), P(4, 0, u + 0.16));
        X.globalAlpha = ga;
      }
    }
  );
  if (l.face === 'beard') {
    if (K_.fem) l.face = '';
    else if (!o.me) l.fc = blend(l.fc, hair, 0.55);
  }
  if (!hooded)
    skin(
      [
        hoop(P, 2.6, 3.6, -2.6, -1.9),
        hoop(P, 3.4, 4.2, 0.8, -1.5),
        hoop(P, 4.1, 4.2, 3.7, -0.3),
        hoop(P, 2, 2.1, 5.7, -0.6)
      ],
      K_.hair === 2 ? skn : [1, 12, 13].includes(K_.hair) ? blend(skn, hair, 0.55) : hair,
      L,
      -0.6
    );
  else
    for (const q of [-1, 1])
      tube([P(-1.2, q * 4.2, -5), P(-1, q * 4.7, 0), P(-1, q * 3.6, 4.6)], [3, 3.1, 2.4], l.gc, L, 2.2);
  if (!hooded)
    for (const q of [-1, 1]) tube([P(-0.5, q * 3.8, 1), P(-0.3, q * 3.9, -0.7)], [0.62, 0.5], skn, dim(L, 0.56), 0.9);
  noseArt(P, hd, K_, skn, L, fN, fL_);
  if (!cov && l.face !== 'beard') mouthArt(P, hd, K_, skn, L, -2.6 - fC * 0.5 - (fL_ - 1) * 0.5, fY);
  for (const q of [-1, 1]) eyeArt(P, hd, K_, skn, hair, L, q, { fT, fY, fB, fA, mild });
  if (l.face === 'scarf' || l.face === 'cloth') {
    const lo = l.face === 'scarf';
    skin(
      [hoop(P, 3.7, 4, -0.9, 0.7), hoop(P, 3.8, 3.9, -2.6, 0.8), hoop(P, 2.6, 2.8, -4.9, 1.2)],
      l.fc,
      L,
      2.6,
      0.92,
      () => {
        for (const r of [-2.4, -0.6, 1.4, 3]) crease(P(4.4, r, -1.1), P(3, r * 0.5, -4.8), r * 0.3, l.fc, L, 0.5, 0.6);
      }
    );
    if (lo)
      skin(
        [hoop(Q, 4.7, 5.2, H + 17.6, hunch + 0.6), hoop(Q, 4.4, 4.8, H + 21, hunch + 0.9)],
        l.fc,
        L,
        1.6,
        0.8,
        () => {
          crease(Q(hunch + 5, -4, H + 20.4), Q(hunch + 5, 4, H + 18.4), 0, l.fc, L, 0.45, 0.8);
          crease(Q(hunch + 5, -4, H + 18.8), Q(hunch + 5, 3, H + 17.8), 0, l.fc, L, 0.5, 0.7);
        }
      );
    if (lo && !dead)
      for (const [f0, r0, n, ph_] of [
        [4.2, 2.6, 6, 0],
        [-3.6, -2.4, 7, 1.7]
      ]) {
        const wv = tick * 2.3 + (o.seed || 0) * 1.7 + ph_,
          w_ = (G?.wx?.wd || 0.1) * 6,
          T_ = [],
          bk = f0 < 0;
        for (let i = 0; i < n; i++) {
          const k = i / (n - 1),
            sw_ = Math.sin(wv - i * 0.85) * k * (0.9 + mv * 1.8 + w_ * 0.5) + Math.sin(ph * 1 - i * 0.6) * mv * k * 1.6;
          T_.push(
            Q(
              hunch + f0 + (bk ? -k * (2 + mv * 13 + w_) : k * (1.4 - mv * 1.5)),
              r0 + sw_,
              H + 19 - k * (bk ? 15 - mv * 7 : 12)
            )
          );
        }
        tube(
          T_,
          T_.map((_, i) => 1.9 - i * 0.06),
          l.fc,
          L,
          bk ? -5.2 : 5.6
        );
      }
  }
  if (l.face === 'shield') quad([P(6.5, -4.6, 3), P(6.5, 4.6, 3), P(7, 4, -6), P(7, -4, -6)], '#9fb9c2', L, 1.15, 5);
  if (l.face === 'beard')
    skin(
      [hoop(P, 3.1, 3.4, -1.7, 0.9), hoop(P, 2.9, 3, -3.4, 1.3), hoop(P, 1.3, 1.4, -6.4, 2)],
      l.fc,
      L,
      2.4,
      0.95,
      () => {
        for (let r = -2.6; r < 3; r += 0.9)
          crease(P(3.9, r, -1.8), P(3.2, r * 0.4, -6), r * 0.2, l.fc, L, r % 1.8 ? 0.5 : 1.25, 0.45);
      }
    );
  if (l.face === 'veil')
    skin(
      [hoop(P, 3.7, 3.9, 0.1, 0.7), hoop(P, 3.9, 3.9, -3, 0.9), hoop(P, 3, 3.6, -8.4, 1.6)],
      l.fc,
      L,
      2.7,
      0.74,
      () => {
        for (const r of [-2.8, -1.2, 0.6, 2.2])
          crease(P(4.4, r, -0.4), P(4.2, r * 1.1, -8.2), r * 0.5, l.fc, L, 0.42, 0.7);
      }
    );
  if (['mask', 'full', 'goggles'].includes(l.face)) {
    if (l.face !== 'goggles') {
      skin(
        [
          hoop(P, 3.4, 3.7, 2.6, 0.7),
          hoop(P, 3.8, 3.9, 0, 0.8),
          hoop(P, 3.2, 3.1, -2.6, 1.3),
          hoop(P, 1.8, 1.8, -4.7, 1.9)
        ],
        l.fc,
        L,
        2.6
      );
      tube([P(4.4, 0, -2.6), P(6.3, 0, -3.8)], [1.75, 1.6], l.face === 'full' ? '#77726a' : '#3f413e', L, 5);
      ball(P(6.6, 0, -4), 1.15, '#1c1b1a', L, 5.6);
    } else tube([P(2.2, -3.7, 1), P(4.1, 0, 0.9), P(2.2, 3.7, 1)], [0.9, 1, 0.9], '#232124', L, 3.2);
    for (const q of [-1, 1]) {
      const g = P(4.35, q * 1.6, 0.9);
      ball(g, 1.62, '#1a1917', L, 4.6);
      ball(P(4.75, q * 1.62, 0.9), 1.18, l.face === 'full' ? '#a3763a' : '#55716f', L, 5.2);
      PT.push([
        g[2] + 5.8,
        () => {
          if (g[2] < hd[2]) return;
          X.fillStyle = tint('#dfe6e2', L, 0.9);
          X.beginPath();
          X.arc(g[0] - 0.3, g[1] - 0.5, 0.3, 0, 7);
          X.fill();
        }
      ]);
    }
  }
  if (!hooded && l.gear !== 'sallet') hairDo(K_.hair, P, hair, L, skn, bareH);
  if (l.gear === 'cap') {
    const c0 = hoop(P, 5, 4.9, 2.2, -0.2),
      c1 = hoop(P, 5.5, 5.4, 4.6, -0.3);
    skin([c0, c1, hoop(P, 3.2, 3.2, 7.2, -0.6)], l.gc, L, 2.5, 1, () => crease(c0[2], c0[10], 0, l.gc, L, 0.5, 1.1));
    quad([P(3.6, -3.8, 3), P(7.8, -2.6, 1.7), P(8.6, 0, 1.4), P(7.8, 2.6, 1.7), P(3.6, 3.8, 3)], l.gc, L, 0.82, 4);
    ball(P(-0.6, 0, 7.2), 0.45, l.gc, L, 3);
  }
  if (l.gear === 'hood') {
    skin(
      [hoop(P, 5.6, 6, -5, -1.6), hoop(P, 6, 6, 1, -1.8), hoop(P, 4.4, 4.6, 6, -1.4), hoop(P, 1.6, 1.6, 8.6, -2.6)],
      l.gc,
      L,
      -0.8
    );
    tube(
      [P(1.6, 4.9, -5), P(3, 4.7, 0), P(3, 3, 4.8), P(3, 0, 6.2), P(3, -3, 4.8), P(3, -4.7, 0), P(1.6, -4.9, -5)],
      [1.5, 1.6, 1.7, 1.7, 1.7, 1.6, 1.5],
      l.gc,
      L,
      3.8
    );
    quad([P(2, -5, -4.6), P(2, 5, -4.6), P(4, 5.6, -8), P(4, -5.6, -8)], l.gc, L, 0.8, 2);
  }
  if (l.gear === 'helm' || l.gear === 'hard') {
    const b0 = hoop(P, 6.3, 6, 1.2, -0.3),
      b1 = hoop(P, 5.9, 5.6, 4.4, -0.3);
    skin([b0, b1, hoop(P, 4.4, 4.2, 7.4, -0.4), hoop(P, 1.8, 1.8, 8.8, -0.5)], l.gc, L, 2.4, 1, () =>
      crease(b0[2], b0[10], 1, l.gc, L, 0.45, 1.2)
    );
    if (l.gear === 'hard') {
      quad([P(4.6, -4, 2.4), P(8, -2.4, 1.4), P(8, 2.4, 1.4), P(4.6, 4, 2.4)], l.gc, L, 0.9, 5.5);
    } else for (const q of [-1, 1]) tube([P(1.4, q * 5, 1), P(2.4, q * 3.4, -4.4)], [0.6, 0.6], '#2a211a', L, 3);
  }
  if (l.gear === 'sallet') {
    skin(
      [
        hoop(P, 6.4, 5.8, -3.4, -1),
        hoop(P, 6.4, 5.9, 1.4, -0.4),
        hoop(P, 4.8, 4.6, 6, -0.4),
        hoop(P, 1.8, 1.8, 8.6, -0.4)
      ],
      l.gc,
      L,
      2.4
    );
    quad([P(-4, -5.6, -2.6), P(-4, 5.6, -2.6), P(-10, 4, -5), P(-10, -4, -5)], l.gc, L, 0.85, -1);
    tube([P(4.6, -4.6, 0.8), P(6.4, 0, 0.6), P(4.6, 4.6, 0.8)], [0.75, 0.9, 0.75], '#0d0b0b', L, 6);
    seg(P(-4, 0, 8), P(4, 0, 7.5), 1.6, '#a39c95', L, 5);
  }
  if (l.gear === 'brim') {
    skin([hoop(P, 7, 6.6, 2.5, -0.6), hoop(P, 6.7, 6.3, 3.1, -0.6)], l.gc, L, 2.2, 0.86);
    skin([hoop(P, 4.5, 4.5, 3, -0.5), hoop(P, 4.2, 4.2, 5.2, -0.5), hoop(P, 2.4, 2.4, 7.4, -0.5)], l.gc, L, 3, 1, () =>
      crease(P(4, -4, 3.7), P(4, 4, 3.7), 0, l.gc, L, 0.4, 1)
    );
  }
  if (l.gear === 'visor') {
    seg(P(-2, 0, 4), P(1, 0, 4.5), 9, '#3a2c25', L, 2);
    quad([P(6, -4.5, 9), P(6, 4.5, 9), P(8, 4.5, 3), P(8, -4.5, 3)], l.gc, L, 1.1, 4);
  }
  flushParts();
}

function creature(e, L) {
  // the first five; the other three live in haul.js
  const s = (e.step || 0) / 9,
    fall = e.fall || 0,
    Q = rig(e.x, e.y, e.ang, 0),
    u = z => Math.max(2, z * (1 - fall * 0.82)),
    q = (f, r, z) => Q(f, r + fall * 6, u(z)),
    sw = a => Math.sin(s + a) * (1 - fall),
    fl = e.hurt > 0 ? 1.7 : 1,
    LL = L.map(v => v * fl),
    glow = [1.15, 1.15, 1.15],
    br = Math.sin(tick * 2.2 + (e.id || 0)) * (1 - fall);
  if (e.k === 'lark') {
    // a gutter salamander: wet, long, all mouth
    const C = '#46533c',
      w = i => sw(-i * 0.75) * (1 + i * 1.15),
      sp = [
        [15, 0, 8],
        [9, w(1), 8.6 + br * 0.3],
        [2, w(2), 8.4],
        [-6, w(3), 7],
        [-14, w(4), 5.4],
        [-22, w(5), 4],
        [-30, w(6), 3]
      ].map(p => q(...p));
    tube(sp, [4.6, 6.1, 6.4, 5.2, 3.6, 2.3, 0.9], C, LL);
    PT.push([
      sp[2][2] + 6,
      () => {
        for (let i = 0; i < 9; i++) {
          const a = sp[1 + (i % 4)],
            x = a[0] - 1 + Math.sin(i * 2.4) * 3.4,
            y = a[1] - 2.2 + Math.cos(i * 1.7) * 1.8;
          X.fillStyle = tint(i % 3 ? '#6f7f4e' : '#2a3324', LL, 1.05);
          X.beginPath();
          X.ellipse(x, y, 1.3 + (i % 2) * 0.5, 0.9, 0.4, 0, 7);
          X.fill();
        }
        X.strokeStyle = tint('#b9cba0', LL, 0.9);
        X.lineWidth = 0.8;
        X.beginPath();
        X.moveTo(sp[0][0] - 2, sp[0][1] - 3);
        X.quadraticCurveTo(sp[1][0] - 2, sp[1][1] - 5.4, sp[2][0] - 2, sp[2][1] - 4.6);
        X.stroke();
      }
    ]);
    for (let i = 1; i < 5; i++) {
      const a = [9 - i * 5, w(i), 13.5 - i * 0.9],
        b = [6 - i * 5, w(i) * 1.02, 17 - i * 1.3];
      quad([q(a[0] + 3, a[1], a[2] - 2.5), q(...b), q(a[0] - 3, a[1], a[2] - 2.5)], '#6e4a34', LL, 1, 5);
    }
    for (const [f, a, k] of [
      [9, 0, 12],
      [-7, 3.1, 11]
    ])
      for (const r of [-1, 1]) {
        const m = sw(a + r) * 5,
          kn = q(f + m * 0.4, r * 9, 7.5),
          ft = q(f + 2 + m, r * k, 1);
        tube([q(f, r * 4, 7), kn, ft], [2.2, 1.7, 1.3], C, LL, r);
        for (const d of [-1.8, 0.4, 2.4]) tube([ft, q(f + 6 + m, r * k + d, 0.8)], [0.8, 0.4], '#59664a', LL, r);
      }
    tube([q(12, 0, 8.6), q(19, 0, 8.4), q(26, 0, 6.6)], [5, 5, 3.4], '#57643f', LL, 2);
    tube([q(17, 0, 4.4), q(24.5, 0, 3.6)], [3.6, 2.6], '#8c927a', LL, 1);
    quad([q(27.5, -3.4, 5.8), q(27.5, 3.4, 5.8), q(21, 3.6, 3.8), q(21, -3.6, 3.8)], '#6a1d18', LL, 1, 4);
    {
      const bt =
        e.rush > 0 || e.leap > 0 ? 1 : e.rw > 0 || e.wind > 0 ? 1.7 : 1 + Math.sin(tick * 3.1 + (e.id || 0)) * 0.16;
      for (const r of [-1, 1]) {
        tube(
          [q(23, r * 3.6, 6.2), q(28.5, r * 6.4 * bt, 6.4), q(34, r * 4.6 * bt, 5.4), q(37.4, r * 1.1 * bt, 4.4)],
          [1.7, 1.5, 1.05, 0.22],
          '#3a2f22',
          LL,
          6.4
        );
        tube([q(28, r * 6 * bt, 7.3), q(33.4, r * 4.5 * bt, 6.4)], [0.45, 0.28], '#a08a62', LL, 7);
        for (const k of [30, 32.8])
          tube([q(k, r * 5 * bt, 5.6), q(k - 0.3, r * 3.2 * bt, 5)], [0.5, 0.14], '#2a2118', LL, 6.8);
      }
    }
    for (const r of [-1, 1]) {
      ball(q(20, r * 3.5, 12), 2, '#57643f', LL, 3);
      ball(q(21, r * 3.7, 12.6), 1.2, '#d9efb0', glow, 5);
      ball(q(21.7, r * 3.8, 12.7), 0.5, '#10140a', glow, 6);
    }
  }
  if (e.k === 'wader') {
    // a heron that grew umbrellas
    for (const r of [-1, 1]) {
      const k = sw(r * 1.57) * 9;
      tube([q(-1, r * 4, 31), q(k * 0.4 - 6, r * 5, 17), q(k, r * 5, 1.5)], [1.9, 1.3, 0.9], '#74777a', LL);
      ball(q(k * 0.4 - 6, r * 5, 17), 1.7, '#5c5f63', LL);
      for (const d of [-3.4, 0, 3.4]) tube([q(k, r * 5, 1.4), q(k + 7.5, r * 5 + d, 0.8)], [0.8, 0.4], '#5c5f63', LL);
      tube([q(k, r * 5, 1.4), q(k - 4, r * 5, 0.8)], [0.8, 0.4], '#5c5f63', LL);
    }
    tube(
      [q(-17, 0, 31), q(-9, 0, 34 + br * 0.4), q(1, 0, 38 + br * 0.4), q(6, 0, 41)],
      [1.8, 6, 6.8, 4],
      '#4d473e',
      LL
    );
    for (let i = 0; i < 4; i++)
      tube(
        [q(-10 - i * 2, -3 + i * 2, 33 - i), q(-23 - i * 1.4, -4.6 + i * 3, 25 - i)],
        [1.6, 0.5],
        i % 2 ? '#3d3830' : '#5a5348',
        LL,
        -2
      );
    for (const r of [-1, 1]) {
      const flap = sw(r) * 3 + br * 1.4,
        T = [
          [8, r * 13, 27],
          [-1, r * (19 + flap * 0.3), 25 + flap],
          [-11, r * (22 + flap * 0.4), 28 + flap],
          [-21, r * (19 + flap * 0.3), 32 + flap * 0.6],
          [-26, r * 11, 35]
        ].map(p => q(...p));
      web(q(3, r * 4, 43), T, '#30333b', LL, r > 0 ? 1.06 : 0.85, r * 3);
      for (const t of T) ball(t, 0.8, '#a9adb0', LL, 4);
    }
    tube([q(4, 0, 41), q(11, 0, 45), q(9, 0, 51), q(13, 0, 56 + br * 0.3)], [3.6, 2.5, 2.1, 2.3], '#6a6255', LL, 1);
    tube([q(10, 0, 57), q(15, 0, 57), q(19, 0, 55.6)], [2.6, 3.3, 2.1], '#746b5d', LL, 2);
    tube([q(19, 0, 56), q(28, 0, 52.6), q(37, 0, 47.4)], [1.9, 1.15, 0.3], '#c19a56', LL, 3);
    tube([q(18, 0, 54), q(29, 0, 49.6)], [1.1, 0.3], '#8f6c38', LL, 2.4);
    for (const [a, b] of [
      [4, 61],
      [1, 59]
    ])
      tube([q(11, 0, 59), q(a, 0, b)], [0.9, 0.3], '#30333b', LL, 1.6);
    for (const r of [-1, 1]) {
      ball(q(16.6, r * 2.8, 57.6), 1.25, '#ffd27a', glow, 5);
      ball(q(17.2, r * 3, 57.6), 0.5, '#1a0f08', glow, 6);
    }
  }
  if (e.k === 'toll') {
    // a bell on a robe that is not empty
    const sway = sw(0) * 1.6,
      w = Math.sin(tick * 2.6 + (e.id || 0)) * 1.6 * (1 - fall) + sway * 0.6,
      hem = Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * 6.2832;
        return q(
          Math.cos(a) * (10 + (i % 2)) + sway * Math.sin(a),
          Math.sin(a) * (13.5 + (i % 2)),
          1.5 + (i % 3) * 0.9
        );
      }),
      top = hoop(q, 5.4, 8, 38, 0, 0, 18),
      C = '#54463a';
    skin([top, hoop(q, 7, 10, 22, 0, 0, 18), hem], C, LL, 0, 1, () => {
      for (let i = 0; i < 18; i += 2) crease(top[i], hem[i], ((i % 4) - 1) * 2.4, C, LL, i % 4 ? 0.45 : 0.62, 1.1);
      for (let i = 0; i < 18; i += 3) crease(hem[i], [hem[i][0] + 1, hem[i][1] - 7], 1, '#2a211b', LL, 0.8, 1.4);
    });
    for (const r of [-1, 1]) {
      const h = q(12 + sw(r) * 2, r * 15, 17 + sw(r) * 2);
      tube([q(0, r * 8, 38), q(3, r * 15, 29), h], [4.4, 3.8, 3.4], '#65543f', LL, 1);
      for (let i = 0; i < 4; i++)
        tube([h, q(14 + sw(r) * 2 + (i % 2), r * 15 - 2.4 + i * 1.6, 8.5 + (i % 2))], [0.9, 0.35], '#a08a6c', LL, 2);
    }
    skin([hoop(q, 5.8, 9, 35), hoop(q, 5, 8.4, 40), hoop(q, 3, 4, 43)], '#5e4c3a', LL, 1);
    const bz = (f, z, d = 0) => hoop(q, f, f, z, 2 + (w * (62 - z)) / 14 + d, w * 0.4, 14),
      lip = bz(10.6, 41),
      B = [lip, bz(9.6, 43), bz(7.6, 48), bz(6.8, 53), bz(5.6, 57), bz(2.6, 60)];
    skin(B, '#b58a3e', LL, 5, 1.05, () => {
      for (const z of [44.4, 55]) {
        const a = bz(z > 50 ? 6.5 : 9.7, z);
        crease(a[2], a[10], 0, '#6b4e20', LL, 0.8, 1.3);
      }
      crease(B[1][13], B[4][13], -1.5, '#f4d891', LL, 1.1, 2);
      crease(B[2][2], B[0][3], 2, '#4f7a62', LL, 0.9, 2.2);
      crease(B[3][1], B[1][1], 1, '#4f7a62', LL, 0.7, 1.2);
    });
    ball(q(3 + w * 2, w * 1.4, 38.4), 3.1, '#5e4a26', LL, 9);
    tube([q(2, -2, 60), q(2, -1.6, 65), q(2, 1.6, 65), q(2, 2, 60)], [1, 1, 1, 1], '#8d6f34', LL, 7);
  }
  if (e.k === 'fitter') {
    // a dress form that takes your measurements
    tube([q(0, 0, 3), q(0, 0, 27)], [1.6, 1.4], '#5b3a26', LL, -1);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      tube(
        [q(0, 0, 11), q(Math.cos(a) * 7, Math.sin(a) * 7, 6), q(Math.cos(a) * 12, Math.sin(a) * 12, 1.4)],
        [1.6, 1.4, 1.2],
        '#6d4a33',
        LL
      );
      ball(q(Math.cos(a) * 12.6, Math.sin(a) * 12.6, 1.6), 1.6, '#c79a4c', LL);
    }
    const C = '#cdbda0',
      R_ = [
        hoop(q, 6.4, 7.6, 26),
        hoop(q, 6.6, 7.8, 30),
        hoop(q, 4.4, 5.2, 36.5),
        hoop(q, 6.4, 7.2, 43, 0.8),
        hoop(q, 4.4, 7.4, 48.5),
        hoop(q, 1.9, 2.1, 52)
      ];
    skin([R_[0], R_[1], R_[2]], C, LL, 0, 0.95);
    skin([R_[2], R_[3], R_[4], R_[5]], C, LL, 0.5, 1.03, () => {
      crease(R_[5][0], R_[2][0], 1.4, '#8a6f4e', LL, 1, 0.8);
      for (const i of [2, 10]) crease(R_[4][i], R_[2][i], i > 5 ? -2 : 2, '#8a6f4e', LL, 1, 0.8);
    });
    tube([q(0, 0, 51), q(0, 0, 55)], [2, 1.9], '#6d4a33', LL, 1);
    ball(q(0, 0, 57.4), 2.5, '#7d5638', LL, 1.4);
    tube([q(1, -7.4, 49), q(6.8, -3, 40), q(6.6, 3, 34), q(8, 5.4, 22)], [0.75, 0.75, 0.75, 0.7], '#d9b25b', LL, 7);
    quad([q(6.8, -2.6, 33), q(7, 1.6, 32), q(6.4, 1.4, 28.6), q(6.4, -2.6, 29.4)], '#8f3a2c', LL, 1, 7);
    for (const r of [-1, 1]) {
      const m = sw(r) * 2 + br,
        el = q(10, r * 14, 44 + m),
        h = q(20, r * 7, 41 + m * 1.6);
      tube([q(0, r * 7.4, 48), el, h], [1.7, 1.3, 1], '#9a948c', LL, 1);
      ball(el, 1.6, '#c79a4c', LL, 2);
      ball(q(0, r * 7.4, 48), 2.2, '#c79a4c', LL, 1);
      for (let i = 0; i < 4; i++)
        tube([h, q(29 - (i % 2) * 2, r * 5 - 3 + i * 2, 42 + m * 1.6 - i)], [0.8, 0.22], '#d5d9da', LL, 3);
    }
    for (let i = 0; i < 6; i++)
      ball(q(6.6, -4 + i * 1.6, 42 + (i % 3) * 2.4), 0.85, i % 2 ? '#d8442f' : '#f0e6d2', LL, 8);
  }
  if (e.k === 'mule') {
    // a canal mule, drowned and still working
    const c = '#4a3a31',
      bob = Math.abs(sw(0.8)) * 1.2;
    for (const [f, r, a, bk] of [
      [13, 5.6, 0, 0],
      [13, -5.6, 3.1, 0],
      [-15, 5.6, 3.1, 1],
      [-15, -5.6, 0, 1]
    ]) {
      const k = sw(a) * 9,
        kn = q(f + k * 0.45 + (bk ? -4 : 1.6), r, 15),
        ft = q(f + k + (bk ? -1 : 0), r, 4);
      tube([q(f, r, 30), q(f + k * 0.25 + (bk ? 1 : 0), r, 22), kn, ft], [5.4, 4, 2.6, 2], c, LL);
      ball(kn, 2.5, '#3b2d26', LL, 0.2);
      tube([ft, q(f + k + 1.6 + (bk ? -1 : 0), r, 1.6)], [2.3, 3], '#97917f', LL, 0.6);
    }
    const sp = [q(-23, 0, 35), q(-15, 0, 37 + bob), q(-3, 0, 34.5 + bob), q(9, 0, 36 + bob), q(17, 0, 39)];
    tube(sp, [7, 10.6, 10.2, 10.8, 7.6], c, LL);
    PT.push([
      sp[2][2] + 12,
      () => {
        for (let i = 0; i < 6; i++) {
          const a = q(5 - i * 3.4, 9.6, 41 + bob),
            b = q(3 - i * 3.4, 11, 29 + bob);
          crease(a, b, -2, '#8f7f6c', LL, 0.72, 1.5);
        }
      }
    ]);
    for (let i = 0; i < 5; i++)
      tube([q(8 - i * 6, 9.6, 29), q(7 - i * 6, 11 + (i % 2), 19 - (i % 3) * 3)], [1, 0.3], '#4f6350', LL, 13);
    tube([q(14, 0, 39), q(21, 0, 47 + bob), q(27, 0, 57 + bob)], [8, 6, 4.8], c, LL, 1);
    tube([q(25, 0, 58 + bob), q(32, 0, 54 + bob), q(40, 0, 46 + bob)], [5, 4.3, 3], '#58473c', LL, 2);
    tube([q(33, 0, 52 + bob), q(41.6, 0, 44.6 + bob)], [2.9, 2.9], '#c3b89f', LL, 3);
    PT.push([
      q(41, 0, 44)[2] + 6,
      () => {
        for (const r of [-1.5, 1.5]) {
          const p = q(43, r, 46 + bob);
          X.fillStyle = tint('#1c1410', LL);
          X.beginPath();
          X.ellipse(p[0], p[1], 0.9, 1.2, 0.3, 0, 7);
          X.fill();
        }
        crease(q(36, 3, 46 + bob), q(43, 1.6, 43 + bob), 0, '#5f5340', LL, 0.9, 1);
      }
    ]);
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      tube(
        [q(15 + t * 12, 0, 48 + t * 13 + bob), q(11 + t * 11, (i % 2 ? 1 : -1) * 4.4, 42 + t * 12 + bob)],
        [1.5, 0.4],
        '#241c19',
        LL,
        4
      );
    }
    for (const r of [-1, 1]) {
      tube([q(25, r * 2.6, 60 + bob), q(22, r * 5.6, 67 + bob), q(21.6, r * 6.6, 73 + bob)], [1.9, 1.7, 0.4], c, LL, 1);
      ball(q(31, r * 4, 56.6 + bob), 1.9, '#241a15', LL, 5);
      ball(q(31.5, r * 4.3, 56.8 + bob), 1.2, '#9ff0de', glow, 6);
    }
    tube(
      [q(16, 0, 53 + bob), q(17.4, 8.4, 47 + bob), q(18.6, 10, 36), q(18.4, 5, 27), q(18.4, 0, 25.4)],
      [2.2, 2.6, 2.9, 2.6, 2.2],
      '#8b6c42',
      LL,
      6
    );
    tube(
      [q(16, 0, 53 + bob), q(17.4, -8.4, 47 + bob), q(18.6, -10, 36), q(18.4, -5, 27), q(18.4, 0, 25.4)],
      [2.2, 2.6, 2.9, 2.6, 2.2],
      '#8b6c42',
      LL,
      3
    );
    tube([q(17, 11, 36), q(0, 13, 30 - br), q(-20, 11.6, 32)], [0.7, 0.7, 0.7], '#7d776d', LL, 14);
    tube([q(-27, 0, 40), q(-33, sw(0) * 3, 32), q(-35, sw(0) * 6, 18)], [2.2, 2, 0.5], '#241c19', LL);
  }
  beastKit(e, q, LL, sw);
  flushParts();
}
