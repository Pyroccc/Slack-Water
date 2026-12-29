// Slack Water: places to steer by. Real ones where the city has them, set down on the nearest block that was empty enough.
// Each one replaces trees and parked cars only, so nothing older loses its number.
const SITES = [
  // name, wanted column and row, what the ground is, what stands on it
  [
    'Blue water tower',
    22,
    17,
    'green',
    o => {
      o.P(108, 96, 104, 104, 'wtower', 236);
      o.P(20, 250, 46, 30, 'pile', 26);
      o.T([20, 24], [282, 30], [280, 280], [34, 180]);
      o.car(200, 270);
    }
  ],
  [
    'Samaritan Hospital',
    13,
    20,
    'lot',
    o => {
      o.M(8, 8, 304, 116, 'rpi', 0.3);
      o.P(92, 125, 136, 26, 'front', 96, { v: 'marquee', tx: 'SAMARITAN' });
      o.P(30, 190, 62, 28, 'ambul', 30);
      o.P(220, 226, 62, 28, 'ambul', 30);
      o.car(120, 270);
      o.car(30, 268);
    }
  ],
  [
    'Hudson Valley Community College',
    11,
    35,
    'campus',
    o => {
      o.M(8, 8, 304, 104, 'rpi', 0.6);
      o.P(110, 113, 100, 24, 'front', 96, { v: 'columns', tx: 'HVCC' });
      o.P(40, 170, 16, 16, 'flagp', 100);
      o.seat(90, 210);
      o.seat(190, 210);
      o.T([20, 260], [280, 260], [280, 170], [150, 286]);
    }
  ],
  [
    'Knickerbacker Park',
    13,
    5,
    'green',
    o => {
      o.P(16, 16, 150, 44, 'bleach', 40);
      o.P(244, 220, 60, 60, 'backst', 62);
      o.seat(40, 120);
      o.seat(230, 40);
      o.T([20, 290], [120, 296], [292, 130]);
    }
  ],
  [
    'Powers Park',
    10,
    9,
    'park',
    o => {
      o.P(120, 120, 78, 78, 'gazebo', 76);
      o.T([24, 24], [276, 24], [24, 276], [276, 276], [150, 20]);
      o.seat(60, 150);
      o.seat(224, 150);
      o.seat(140, 250);
    }
  ],
  [
    'Lansingburgh Academy',
    11,
    6,
    'green',
    o => {
      o.M(56, 20, 208, 120, 'stone', 0.4);
      o.P(104, 141, 112, 24, 'front', 94, { v: 'columns', tx: 'ACADEMY' });
      o.P(146, 200, 28, 28, 'bellp', 70);
      o.T([24, 200], [280, 200], [40, 290], [270, 290]);
    }
  ],
  [
    'Gardner Earl Chapel',
    15,
    11,
    'grave',
    o => {
      o.M(86, 40, 150, 110, 'stone', 0.8);
      o.M(34, 60, 52, 52, 'spire', 0.8);
      for (const [a, e] of [
        [60, 200],
        [130, 210],
        [210, 200],
        [280, 210],
        [90, 270],
        [180, 280],
        [250, 270]
      ])
        o.G_(a, e);
      o.T([280, 40], [20, 160]);
    }
  ],
  [
    'Old Mount Ida Cemetery',
    13,
    31,
    'grave',
    o => {
      o.P(116, 292, 88, 14, 'arch', 74);
      for (let i = 0; i < 14; i++) if (i % 5 !== 3) o.G_(30 + (i % 5) * 58, 40 + Math.floor(i / 5) * 72 + (i % 2) * 14);
      o.T([16, 230], [290, 40], [288, 230]);
    }
  ],
  [
    'Van Schaick Mansion',
    3,
    10,
    'green',
    o => {
      o.M(70, 30, 180, 112, undefined, 0.55);
      o.P(110, 143, 100, 22, 'front', 90, { v: 'columns', tx: '1735' });
      o.P(40, 220, 60, 26, 'cannon', 28);
      o.T([20, 40], [286, 60], [260, 250], [150, 280]);
    }
  ],
  [
    'Old Ford plant',
    2,
    15,
    'lot',
    o => {
      o.M(8, 8, 304, 96, undefined, 0.2);
      for (const a of [40, 142, 244]) o.P(a, 130, 34, 34, 'stack', 214);
      o.car(40, 260);
      o.car(200, 230);
      o.P(130, 260, 46, 30, 'pile', 26);
    }
  ],
  [
    'Hudson Shores Park',
    2,
    31,
    'park',
    o => {
      o.P(36, 50, 78, 78, 'gazebo', 76);
      o.P(200, 60, 44, 30, 'anchor', 34);
      o.seat(190, 160);
      o.seat(80, 200);
      o.seat(200, 250);
      o.T([280, 30], [20, 280], [280, 290], [140, 20]);
    }
  ],
  [
    'Country Club of Troy',
    19,
    27,
    'park',
    o => {
      o.M(20, 20, 186, 88, 'stone', 0.5);
      o.P(50, 109, 120, 22, 'front', 90, { v: 'loggia', tx: 'CLUBHOUSE' });
      o.P(250, 220, 12, 12, 'flagp', 66);
      o.P(80, 260, 12, 12, 'flagp', 66);
      o.T([270, 30], [288, 130], [20, 200], [180, 290]);
    }
  ],
  [
    'Troy High School',
    17,
    20,
    'campus',
    o => {
      o.M(8, 8, 304, 100, undefined, 0.9);
      o.P(96, 109, 128, 24, 'front', 96, { v: 'marquee', tx: 'TROY HIGH' });
      o.P(20, 236, 150, 44, 'bleach', 40);
      o.P(238, 180, 16, 16, 'flagp', 100);
      o.car(230, 270);
    }
  ],
  [
    'Garfield School',
    25,
    31,
    'green',
    o => {
      o.M(86, 40, 150, 104, undefined, 0.35);
      o.P(118, 145, 86, 22, 'front', 88, { v: 'columns', tx: 'GARFIELD' });
      o.P(40, 60, 28, 28, 'bellp', 70);
      o.P(250, 220, 16, 16, 'flagp', 100);
      o.seat(90, 250);
      o.T([20, 200], [288, 50], [180, 288]);
    }
  ],
  [
    'Forest Park Cemetery',
    23,
    31,
    'grave',
    o => {
      o.M(20, 24, 96, 66, 'stone', 0.2);
      o.P(206, 70, 30, 30, 'angel', 74);
      for (let i = 0; i < 15; i++)
        if (i % 4 !== 2) o.G_(34 + (i % 5) * 58, 130 + Math.floor(i / 5) * 58 + (i % 2) * 12);
      o.T([150, 30], [292, 30], [292, 292], [16, 292]);
    }
  ],
  [
    'Little Red Schoolhouse',
    26,
    14,
    'field',
    o => {
      o.M(104, 70, 112, 84, undefined, 0.1);
      o.P(56, 96, 28, 28, 'bellp', 70);
      o.P(240, 110, 16, 16, 'flagp', 90);
      o.T([30, 30], [280, 260], [40, 260]);
      o.P(150, 230, 46, 30, 'pile', 26);
    }
  ],
  [
    'Tamarac School',
    26,
    17,
    'campus',
    o => {
      o.M(8, 8, 304, 96, 'rpi', 0.9);
      o.P(100, 105, 120, 24, 'front', 96, { v: 'marquee', tx: 'TAMARAC' });
      o.P(150, 230, 150, 44, 'bleach', 40);
      o.P(50, 190, 16, 16, 'flagp', 100);
      o.car(40, 270);
    }
  ],
  [
    'Bald Mountain fire tower',
    26,
    1,
    'woods',
    o => {
      o.P(134, 124, 52, 52, 'ftower', 206);
      o.T([20, 20], [100, 40], [220, 30], [290, 90], [30, 140], [40, 270], [130, 280], [230, 270], [292, 220]);
    }
  ],
  [
    'Old trolley barn',
    17,
    34,
    'lot',
    o => {
      o.M(8, 8, 304, 110, undefined, 0.65);
      o.P(40, 160, 120, 36, 'trolly', 46);
      o.P(170, 226, 120, 36, 'trolly', 46);
      o.P(40, 270, 46, 30, 'pile', 26);
    }
  ],
  [
    'Radio mast',
    19,
    3,
    'field',
    o => {
      o.P(150, 140, 20, 20, 'mast', 262);
      o.P(60, 60, 60, 40, 'hutch', 34);
      o.T([280, 30], [20, 280], [290, 280]);
    }
  ],
  [
    'Drive-in screen',
    20,
    13,
    'lot',
    o => {
      o.P(50, 24, 220, 18, 'screen', 116);
      for (const [a, e] of [
        [30, 120],
        [130, 110],
        [230, 124],
        [70, 200],
        [190, 204],
        [110, 274]
      ])
        o.car(a, e);
    }
  ],
  [
    'Fairground wheel',
    19,
    23,
    'green',
    o => {
      o.P(76, 130, 168, 40, 'wheel', 186);
      o.P(30, 40, 60, 40, 'hutch', 34);
      o.P(230, 40, 60, 40, 'hutch', 34);
      o.seat(130, 240);
      o.T([20, 280], [290, 280]);
    }
  ],
  [
    'Grain silos',
    24,
    34,
    'field',
    o => {
      for (const a of [60, 128, 196]) o.P(a, 60, 56, 56, 'silo', 150);
      o.P(120, 200, 46, 30, 'pile', 26);
      o.P(200, 220, 46, 30, 'pile', 26);
      o.T([20, 20], [290, 180]);
    }
  ]
];
function placeSites() {
  const used = new Set(),
    bldAt = new Set(
      BLD.filter(b => !b.dead).map(b => Math.floor((b.x + b.w / 2) / CW) + ',' + Math.floor((b.y + b.h / 2) / CH))
    ),
    named = new Set(LANDMARKS.map(l => l[1] + ',' + l[2])),
    OKK = ['row', 'lot', 'green', 'park', 'woods', 'grave', 'field', 'orchard', 'campus', 'mire'];
  for (const [n, c0, r0, k, f] of SITES) {
    let b = null,
      bd = 99;
    for (const q of blocks) {
      const d = Math.max(Math.abs(q.c - c0), Math.abs(q.r - r0)) + (Math.abs(q.c - c0) + Math.abs(q.r - r0)) * 0.1,
        id = q.c + ',' + q.r;
      if (
        d > 4.5 ||
        d >= bd ||
        q.f ||
        q.an ||
        q.dn ||
        q.lm ||
        (PLAN[id] && !['park', 'grave'].includes(PLAN[id])) ||
        !OKK.includes(q.k) ||
        bldAt.has(id) ||
        used.has(id) ||
        named.has(id) ||
        q.c < bankAt(q.r) !== c0 < bankAt(r0)
      )
        continue;
      bd = d;
      b = q;
    }
    if (!b) continue;
    used.add(b.c + ',' + b.r);
    const { x, y, w, h } = b;
    for (let i = solids.length - 1; i >= 0; i--) {
      const s = solids[i],
        u = s.x + s.w / 2,
        v = s.y + s.h / 2;
      if (u > x - 1 && u < x + w + 1 && v > y - 1 && v < y + h + 1 && s.t !== 'wall') solids.splice(i, 1);
    }
    const n0 = solids.length,
      add = s => solids.push({ ...s, x: x + s.x, y: y + s.y });
    f({
      M: (a, e, p, q, sty, s = 0.5) => add({ x: a, y: e, w: p, h: q, t: 'mill', s, sty }),
      P: (a, e, p, q, pr, z, o) => add({ x: a, y: e, w: p, h: q, t: 'low', pr, z, ...o }),
      T: (...L) => {
        for (const [a, e] of L) add({ x: a, y: e, w: 16, h: 16, t: 'tree', s: ((a * 7 + e * 3) % 10) / 10 });
      },
      seat: (a, e) => add({ x: a, y: e, w: 46, h: 14, t: 'low', pr: 'seat', z: 13 }),
      car: (a, e) => add({ x: a, y: e, w: 58, h: 28, t: 'low', car: ((a * 13 + e) % 10) / 10 }),
      G_: (a, e) => add({ x: a, y: e, w: 24, h: 10, t: 'low', g: 1 })
    });
    b.k = k;
    b.site = n;
    const L = solids.slice(n0),
      bad = (p, q) => L.some(s => p > s.x - 22 && p < s.x + s.w + 22 && q > s.y - 22 && q < s.y + s.h + 22);
    for (const c of chests)
      if (!c.room && c.x > x && c.x < x + w && c.y > y && c.y < y + h && bad(c.x, c.y)) {
        let m = null,
          md = 1e9;
        for (let p = x + 28; p < x + w - 20; p += 14)
          for (let q = y + 28; q < y + h - 20; q += 14) {
            const d = hyp(p - c.x, q - c.y);
            if (d < md && !bad(p, q)) {
              md = d;
              m = [p, q];
            }
          }
        if (m) {
          c.x = Math.round(m[0]);
          c.y = Math.round(m[1]);
        }
      }
    LANDMARKS.push([n, b.c, b.r]);
  }
}

/* ---------- what they look like ---------- */
const stk = (L, c, w, ...P) => {
  X.lineCap = X.lineJoin = 'round';
  for (const [k, a] of [
    ['#120e0d', 1.8],
    [c, 0]
  ]) {
    X.strokeStyle = a ? tint(k, L) : tint(c, L);
    X.lineWidth = w + a;
    X.beginPath();
    for (const p of P) p.forEach((q, i) => (i ? X.lineTo(...q) : X.moveTo(...q)));
    X.stroke();
  }
};
const drum = (cx, cy, r, z0, z1, c, L, top) => {
  const a = iso(cx, cy, z0),
    b = iso(cx, cy, z1),
    rx = r * K * 1.414,
    ry = rx * 0.5,
    g = X.createLinearGradient(a[0] - rx, 0, a[0] + rx, 0);
  g.addColorStop(0, tint(c, L, 0.8));
  g.addColorStop(0.35, tint(c, L, 1.25));
  g.addColorStop(1, tint(c, L, 0.45));
  X.fillStyle = g;
  X.beginPath();
  X.moveTo(a[0] - rx, b[1]);
  X.lineTo(a[0] - rx, a[1]);
  X.ellipse(a[0], a[1], rx, ry, 0, 3.1416, 0, true);
  X.lineTo(a[0] + rx, b[1]);
  X.ellipse(b[0], b[1], rx, ry, 0, 0, 3.1416);
  X.fill();
  X.fillStyle = tint(top || c, L, 1.15);
  X.beginPath();
  X.ellipse(b[0], b[1], rx, ry, 0, 0, 7);
  X.fill();
  X.strokeStyle = tint(c, L, 0.35);
  X.lineWidth = 0.9;
  X.stroke();
  return { a, b, rx, ry };
};
const SITEP = {
  wtower(x, y, w, h, s, L) {
    const cx = x + w / 2,
      cy = y + h / 2,
      B = '#4d97c9',
      top = 150;
    const leg = (a, b) => {
      prism(x + a - 5, y + b - 5, 10, 10, 0, 5, '#8a8478', L);
      const f = iso(x + a, y + b, 5),
        t = iso(cx + (a - w / 2) * 0.62, cy + (b - h / 2) * 0.62, top + 6);
      stk(L, '#5fa3cf', 4.6, [f, t]);
    };
    leg(4, 4);
    leg(w - 4, 4);
    leg(4, h - 4);
    for (const z of [52, 100]) {
      const k = 1 - (0.38 * z) / top,
        P = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
          [-1, -1]
        ].map(([a, b]) => iso(cx + a * (w / 2 - 4) * k, cy + b * (h / 2 - 4) * k, z));
      stk(L, '#4a86b0', 2.2, P);
    }
    drum(cx, cy, 9, 0, top + 4, '#5b9ec8', L);
    leg(w - 4, h - 4);
    const c = iso(cx, cy, 190),
      R1 = 66,
      R2 = 45,
      g = X.createRadialGradient(c[0] - 24, c[1] - 20, 6, c[0], c[1], 78);
    g.addColorStop(0, tint('#a9dcf6', L, 1.15));
    g.addColorStop(0.4, tint(B, L, 1.1));
    g.addColorStop(1, tint('#1d4a6e', L, 0.75));
    X.fillStyle = g;
    X.strokeStyle = tint('#143248', L);
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(c[0] - R1, c[1]);
    X.bezierCurveTo(c[0] - R1, c[1] - R2 * 1.25, c[0] + R1, c[1] - R2 * 1.25, c[0] + R1, c[1]);
    X.bezierCurveTo(c[0] + R1 * 0.96, c[1] + R2 * 0.8, c[0] + 22, c[1] + R2, c[0] + 11, c[1] + R2 + 9);
    X.lineTo(c[0] - 11, c[1] + R2 + 9);
    X.bezierCurveTo(c[0] - 22, c[1] + R2, c[0] - R1 * 0.96, c[1] + R2 * 0.8, c[0] - R1, c[1]);
    X.fill();
    X.stroke();
    X.strokeStyle = tint('#2f6d97', L);
    X.lineWidth = 3;
    X.beginPath();
    X.ellipse(c[0], c[1] + 2, R1, 15, 0, 0, 3.1416);
    X.stroke();
    X.strokeStyle = tint('#dff2fb', L, 0.9);
    X.lineWidth = 1.2;
    X.beginPath();
    X.ellipse(c[0], c[1] - 3, R1, 15, 0, 0.1, 3.04);
    X.stroke();
    X.fillStyle = tint('#8a4a26', L);
    X.globalAlpha = 0.5;
    for (const [a, b, q] of [
      [-42, 12, 16],
      [-18, 20, 20],
      [9, 19, 13],
      [33, 15, 19],
      [50, 8, 10]
    ])
      X.fillRect(c[0] + a, c[1] + b, 2.2, q);
    X.globalAlpha = 1;
    stk(L, '#6d7f8a', 1.6, [iso(cx, cy, 236), [c[0], c[1] - R2 - 12]]);
    X.fillStyle = '#ff5a3a';
    X.beginPath();
    X.arc(c[0], c[1] - R2 - 14, 2.6, 0, 7);
    X.fill();
  },
  stack(x, y, w, h, s, L) {
    const cx = x + w / 2,
      cy = y + h / 2;
    prism(x, y, w, h, 0, 14, '#6d5c50', L);
    const a = iso(cx, cy, 14),
      b = iso(cx, cy, 206),
      g = X.createLinearGradient(a[0] - 20, 0, a[0] + 20, 0);
    g.addColorStop(0, tint('#7a4636', L, 0.9));
    g.addColorStop(0.35, tint('#95584a', L, 1.15));
    g.addColorStop(1, tint('#4d2a22', L, 0.7));
    X.fillStyle = g;
    X.beginPath();
    X.moveTo(a[0] - 19, a[1]);
    X.lineTo(b[0] - 11, b[1]);
    X.lineTo(b[0] + 11, b[1]);
    X.lineTo(a[0] + 19, a[1]);
    X.ellipse(a[0], a[1], 19, 9, 0, 0, 3.1416);
    X.fill();
    X.strokeStyle = tint('#2c1712', L);
    X.lineWidth = 1;
    for (let i = 1; i < 16; i++) {
      const k = i / 16,
        r = 19 - 8 * k,
        q = a[1] + (b[1] - a[1]) * k;
      X.beginPath();
      X.ellipse(a[0], q, r, r * 0.46, 0, 0.1, 3.04);
      X.stroke();
    }
    X.lineWidth = 4;
    X.strokeStyle = tint('#5c3429', L);
    X.beginPath();
    X.ellipse(b[0], b[1], 11, 5, 0, 0, 7);
    X.stroke();
    X.fillStyle = '#0c0908';
    X.beginPath();
    X.ellipse(b[0], b[1], 8, 3.4, 0, 0, 7);
    X.fill();
  },
  gazebo(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 7, '#8a7a62', L);
    const V = [
      [6, 6],
      [w / 2, 2],
      [w - 6, 6],
      [2, h / 2],
      [w - 2, h / 2],
      [6, h - 6],
      [w / 2, h - 2],
      [w - 6, h - 6]
    ];
    for (const [a, b] of V) stk(L, '#d9cfb8', 3.2, [iso(x + a, y + b, 7), iso(x + a, y + b, 46)]);
    stk(
      L,
      '#cfc3a8',
      2,
      [iso(x + 6, y + h - 6, 20), iso(x + w / 2, y + h - 2, 20)],
      [iso(x + w - 2, y + h / 2, 20), iso(x + w - 6, y + 6, 20)]
    );
    const t = iso(x + w / 2, y + h / 2, 80),
      E = [
        [-6, -6],
        [w + 6, -6],
        [w + 6, h + 6],
        [-6, h + 6]
      ].map(([a, b]) => iso(x + a, y + b, 46));
    for (const [i, j, k] of [
      [0, 1, 0.7],
      [0, 3, 0.85],
      [3, 2, 1.15],
      [2, 1, 0.8]
    ]) {
      X.fillStyle = tint('#4f6d5c', L, k);
      X.beginPath();
      X.moveTo(...E[i]);
      X.lineTo(...E[j]);
      X.lineTo(...t);
      X.fill();
      X.strokeStyle = tint('#24332b', L);
      X.lineWidth = 1;
      X.stroke();
    }
    stk(L, '#c9b48a', 2, [t, [t[0], t[1] - 10]]);
  },
  bellp(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 8, '#8a8478', L);
    for (const [a, b] of [
      [3, 3],
      [w - 3, 3],
      [3, h - 3],
      [w - 3, h - 3]
    ])
      stk(L, '#c9c0ac', 3, [iso(x + a, y + b, 8), iso(x + a, y + b, 48)]);
    const c = iso(x + w / 2, y + h / 2, 42);
    X.fillStyle = tint('#b98a45', L, 1.1);
    X.strokeStyle = tint('#3a2a14', L);
    X.lineWidth = 1.2;
    X.beginPath();
    X.moveTo(c[0] - 4, c[1] - 8);
    X.quadraticCurveTo(c[0] - 6, c[1] + 4, c[0] - 9, c[1] + 9);
    X.lineTo(c[0] + 9, c[1] + 9);
    X.quadraticCurveTo(c[0] + 6, c[1] + 4, c[0] + 4, c[1] - 8);
    X.closePath();
    X.fill();
    X.stroke();
    prism(x - 2, y - 2, w + 4, h + 4, 48, 53, '#5a3a2c', L);
    const t = iso(x + w / 2, y + h / 2, 72),
      a = iso(x - 2, y + h + 2, 53),
      b = iso(x + w + 2, y + h + 2, 53),
      d = iso(x + w + 2, y - 2, 53);
    for (const [p, q, k] of [
      [a, b, 1.1],
      [b, d, 0.7]
    ]) {
      X.fillStyle = tint('#6d4436', L, k);
      X.beginPath();
      X.moveTo(...p);
      X.lineTo(...q);
      X.lineTo(...t);
      X.fill();
    }
  },
  bleach(x, y, w, h, s, L) {
    for (let i = 4; i >= 0; i--) {
      prism(x, y + h - ((i + 1) * h) / 5, w, h / 5 - 2, i * 7, i * 7 + 3, i % 2 ? '#8d949a' : '#777e84', L);
    }
    for (let a = 4; a < w; a += 34)
      stk(
        L,
        '#5c6266',
        2,
        [iso(x + a, y + 2, 0), iso(x + a, y + 2, 30)],
        [iso(x + a, y + h - 2, 0), iso(x + a, y + 4, 29)]
      );
    stk(L, '#9aa2a8', 1.8, [iso(x, y, 30), iso(x, y, 42), iso(x + w, y, 42), iso(x + w, y, 30)]);
  },
  backst(x, y, w, h, s, L) {
    const P = [
      [0, 0],
      [w, 0],
      [w, h]
    ].map(([a, b]) => [iso(x + a, y + b, 0), iso(x + a, y + b, 60)]);
    X.strokeStyle = tint('#aab0b2', L, 0.8);
    X.lineWidth = 0.7;
    X.globalAlpha = 0.7;
    for (let q = 0; q < 2; q++) {
      const [a, b] = [P[q], P[q + 1]];
      for (let i = 0; i <= 9; i++) {
        const k = i / 9,
          m = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
        X.beginPath();
        X.moveTo(...m(a[0], b[0], k));
        X.lineTo(...m(a[1], b[1], k));
        X.moveTo(...m(a[0], a[1], k));
        X.lineTo(...m(b[0], b[1], k));
        X.stroke();
      }
    }
    X.globalAlpha = 1;
    stk(L, '#7d8486', 3, ...P);
    stk(
      L,
      '#7d8486',
      2.4,
      P.map(p => p[1])
    );
  },
  arch(x, y, w, h, s, L) {
    for (const a of [0, w - 14]) {
      prism(x + a, y, 14, 14, 0, 50, '#7b756a', L);
      prism(x + a - 2, y - 2, 18, 18, 50, 55, '#8f897c', L);
    }
    const a = iso(x + 10, y + 7, 52),
      b = iso(x + w - 10, y + 7, 52),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 32];
    X.strokeStyle = tint('#1f1c1b', L);
    X.lineWidth = 3;
    for (const k of [0, 9]) {
      X.beginPath();
      X.moveTo(a[0], a[1] + k);
      X.quadraticCurveTo(m[0], m[1] + k, b[0], b[1] + k);
      X.stroke();
    }
    X.lineWidth = 1.3;
    for (let i = 1; i < 8; i++) {
      const t = i / 8,
        q = (1 - t) ** 2,
        u = 2 * t * (1 - t),
        v = t * t,
        px = q * a[0] + u * m[0] + v * b[0],
        py = q * a[1] + u * m[1] + v * b[1];
      X.beginPath();
      X.moveTo(px, py);
      X.lineTo(px, py + 9);
      X.stroke();
    }
  },
  angel(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 10, '#6d695f', L);
    prism(x + 4, y + 4, w - 8, h - 8, 10, 26, '#88847a', L);
    const cx = x + w / 2,
      cy = y + h / 2,
      C = '#a6a59a',
      p = (a, b, z) => {
        const q = iso(cx + a, cy + b, z + 26);
        return [q[0], q[1], cx + cy];
      };
    tube([p(0, 0, 0), p(0, 0, 16), p(0, 0, 30)], [8, 6, 5], C, L);
    tube([p(1, 6, 27), p(7, 5, 20), p(9, 0, 24)], [2.2, 1.8, 1.4], C, L, 2);
    tube([p(1, -6, 27), p(-1, -9, 18)], [2.2, 1.6], C, L, 1);
    ball(p(0, 0, 33), 2.3, '#77766c', L, 1);
    for (const q of [-1, 1])
      quad(
        [p(-4, q * 3, 28), p(-7, q * 14, 40), p(-7, q * 16, 22), p(-4, q * 5, 8)],
        '#8f8e83',
        L,
        q > 0 ? 1 : 0.7,
        -2
      );
    flushParts();
  }, // it lost its head long before the Stand
  ftower(x, y, w, h, s, L) {
    const cx = x + w / 2,
      cy = y + h / 2,
      C = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ],
      q = (a, z) => {
        const k = 1 - (0.5 * z) / 160;
        return iso(cx + ((a[0] * w) / 2) * k, cy + ((a[1] * h) / 2) * k, z);
      };
    for (let z = 0; z < 160; z += 32)
      for (let i = 0; i < 4; i++) {
        const a = C[i],
          b = C[(i + 1) % 4];
        stk(L, '#6d6a64', 1.3, [q(a, z), q(b, z + 32)], [q(a, z + 32), q(b, z + 32)]);
      }
    for (const a of C) stk(L, '#8a867c', 3, [q(a, 0), q(a, 160)]);
    prism(cx - 17, cy - 17, 34, 34, 160, 164, '#4b3a2c', L);
    prism(cx - 14, cy - 14, 28, 28, 164, 186, '#7d8f86', L);
    prism(cx - 12, cy + 14, 24, 0.5, 170, 181, '#1b2326', L);
    prism(cx + 14, cy - 12, 0.5, 24, 170, 181, '#1b2326', L);
    const t = iso(cx, cy, 206),
      e = [
        [-18, 18],
        [18, 18],
        [18, -18]
      ].map(([a, b]) => iso(cx + a, cy + b, 186));
    for (const [a, b, k] of [
      [0, 1, 1.1],
      [1, 2, 0.7]
    ]) {
      X.fillStyle = tint('#7a3a2c', L, k);
      X.beginPath();
      X.moveTo(...e[a]);
      X.lineTo(...e[b]);
      X.lineTo(...t);
      X.fill();
    }
  },
  trolly(x, y, w, h, s, L) {
    prism(x + 6, y + 4, w - 12, h - 8, 3, 9, '#1c1a1a', L);
    prism(x, y, w, h, 9, 23, '#8f3528', L);
    prism(x + 1, y + 1, w - 2, h - 2, 23, 38, '#d5c8a4', L);
    prism(x + 4, y + 4, w - 8, h - 8, 38, 45, '#5c4a3a', L);
    for (let i = 0; i < 6; i++) {
      const a = x + 7 + (i * (w - 14)) / 6;
      flatQuad(
        [iso(a, y + h - 0.4, 25), iso(a + 13, y + h - 0.4, 25), iso(a + 13, y + h - 0.4, 35), iso(a, y + h - 0.4, 35)],
        i === 3 ? '#0d0f12' : '#53707a',
        L,
        0.9
      );
    }
    flatQuad(
      [
        iso(x + w - 0.4, y + 5, 25),
        iso(x + w - 0.4, y + h - 5, 25),
        iso(x + w - 0.4, y + h - 5, 35),
        iso(x + w - 0.4, y + 5, 35)
      ],
      '#53707a',
      L,
      0.7
    );
  },
  mast(x, y, w, h, s, L) {
    const cx = x + 10,
      cy = y + 10,
      q = (a, b, z) => iso(cx + a, cy + b, z);
    prism(x, y, w, h, 0, 6, '#8a8478', L);
    for (const [a, b] of [
      [-62, 40],
      [62, -40],
      [50, 60]
    ]) {
      X.strokeStyle = tint('#8d8a84', L, 0.8);
      X.lineWidth = 0.9;
      X.beginPath();
      X.moveTo(...q(a, b, 0));
      X.lineTo(...q(0, 0, 190));
      X.stroke();
    }
    for (let z = 6; z < 246; z += 20) {
      const c = Math.floor(z / 40) % 2 ? '#c9402c' : '#d9d2c4';
      stk(L, c, 2, [q(-6, 6, z), q(-6, 6, z + 20)], [q(6, -6, z), q(6, -6, z + 20)]);
      stk(L, c, 1, [q(-6, 6, z), q(6, -6, z + 20)], [q(6, -6, z), q(-6, 6, z + 20)]);
    }
    const t = q(0, 0, 256);
    stk(L, '#b9b4aa', 1.6, [q(0, 0, 246), t]);
    X.fillStyle = '#ff4a34';
    X.beginPath();
    X.arc(t[0], t[1], 3, 0, 7);
    X.fill();
  },
  hutch(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 26, '#6a5a44', L);
    prism(x - 3, y - 3, w + 6, h + 6, 26, 30, '#3f3a36', L);
    flatQuad(
      [
        iso(x + 10, y + h + 0.4, 2),
        iso(x + 26, y + h + 0.4, 2),
        iso(x + 26, y + h + 0.4, 22),
        iso(x + 10, y + h + 0.4, 22)
      ],
      '#2a221c',
      L
    );
  },
  screen(x, y, w, h, s, L) {
    for (let a = 10; a < w; a += 50) stk(L, '#5a5652', 3.4, [iso(x + a, y, 0), iso(x + a, y + h / 2, 108)]);
    const P = (a, z) => iso(x + a, y + h, z);
    flatQuad([P(0, 34), P(w, 34), P(w, 112), P(0, 112)], '#c9c6ba', L, 1.05);
    X.strokeStyle = tint('#3a3632', L);
    X.lineWidth = 3;
    X.beginPath();
    [P(0, 34), P(w, 34), P(w, 112), P(0, 112)].forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.closePath();
    X.stroke();
    X.lineWidth = 0.8;
    X.strokeStyle = tint('#8a877c', L);
    for (let i = 1; i < 8; i++) {
      X.beginPath();
      X.moveTo(...P((w * i) / 8, 35));
      X.lineTo(...P((w * i) / 8, 111));
      X.stroke();
    }
    flatQuad([P(w * 0.62, 58), P(w * 0.75, 54), P(w * 0.74, 80), P(w * 0.64, 84)], '#1a1716', L);
  },
  wheel(x, y, w, h, s, L) {
    const cx = x + w / 2,
      cy = y + h / 2,
      hub = 98,
      R1 = 78,
      c = iso(cx, cy, hub),
      at = (a, r) => {
        const p = iso(cx + Math.cos(a) * r, cy, hub + Math.sin(a) * r);
        return p;
      };
    for (const b of [2, h - 2])
      stk(L, '#6d6660', 4, [iso(cx - 40, y + b, 0), iso(cx, cy, hub), iso(cx + 40, y + b, 0)]);
    for (const r of [R1, R1 - 12])
      stk(
        L,
        '#b0583c',
        2.4,
        Array.from({ length: 33 }, (_, i) => at((i / 32) * 6.2832, r))
      );
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236 + 0.2;
      stk(L, '#8d8478', 1.3, [c, at(a, R1)]);
      if (i === 4) continue;
      const p = at(a, R1),
        k = ['#c9973f', '#4f7f8a', '#a3432f'][i % 3];
      X.fillStyle = tint(k, L);
      X.strokeStyle = tint('#17100e', L);
      X.lineWidth = 1;
      X.beginPath();
      X.moveTo(p[0] - 8, p[1] + 5);
      X.lineTo(p[0] + 8, p[1] + 5);
      X.lineTo(p[0] + 6, p[1] + 14);
      X.lineTo(p[0] - 6, p[1] + 14);
      X.closePath();
      X.fill();
      X.stroke();
    }
    X.fillStyle = tint('#d9cdb0', L);
    X.beginPath();
    X.arc(c[0], c[1], 6, 0, 7);
    X.fill();
  },
  silo(x, y, w, h, s, L) {
    const cx = x + w / 2,
      cy = y + h / 2,
      d = drum(cx, cy, w / 2 - 2, 0, 122, '#8f979a', L);
    X.strokeStyle = tint('#4d5356', L);
    X.lineWidth = 0.8;
    for (let z = 14; z < 120; z += 15) {
      const p = iso(cx, cy, z);
      X.beginPath();
      X.ellipse(p[0], p[1], d.rx, d.ry, 0, 0.05, 3.09);
      X.stroke();
    }
    X.fillStyle = tint('#a9b2b5', L, 1.1);
    X.beginPath();
    X.moveTo(d.b[0] - d.rx, d.b[1]);
    X.quadraticCurveTo(d.b[0], d.b[1] - 46, d.b[0] + d.rx, d.b[1]);
    X.ellipse(d.b[0], d.b[1], d.rx, d.ry, 0, 0, 3.1416);
    X.fill();
    X.fillStyle = tint('#7a4a2c', L);
    X.globalAlpha = 0.45;
    for (const a of [-14, 4, 17]) X.fillRect(d.b[0] + a, d.b[1] + d.ry - 2, 3, 40 + a);
    X.globalAlpha = 1;
  },
  ambul(x, y, w, h, s, L) {
    prism(x + 4, y + 2, w - 8, h - 4, 2, 7, '#171515', L);
    prism(x, y, w * 0.72, h, 7, 29, '#c9c4b8', L);
    prism(x + w * 0.72, y + 1, w * 0.28, h - 2, 7, 18, '#c9c4b8', L);
    flatQuad(
      [
        iso(x, y + h + 0.3, 12),
        iso(x + w * 0.72, y + h + 0.3, 12),
        iso(x + w * 0.72, y + h + 0.3, 15.5),
        iso(x, y + h + 0.3, 15.5)
      ],
      '#a3322a',
      L
    );
    const c = iso(x + w * 0.34, y + h + 0.5, 22);
    X.strokeStyle = tint('#a3322a', L);
    X.lineWidth = 3;
    X.beginPath();
    X.moveTo(c[0] - 5, c[1] - 2.5);
    X.lineTo(c[0] + 5, c[1] + 2.5);
    X.moveTo(c[0], c[1] - 5);
    X.lineTo(c[0], c[1] + 5);
    X.stroke();
    prism(x + w * 0.5, y + 6, 6, h - 12, 29, 32, '#b8402e', L);
  },
  flagp(x, y, w, h, s, L) {
    prism(x, y, w, h, 0, 5, '#8a8478', L);
    const a = iso(x + w / 2, y + h / 2, 5),
      b = iso(x + w / 2, y + h / 2, s.z - 4);
    stk(L, '#c4beb2', 1.8, [a, b]);
    X.fillStyle = tint('#a3322a', L, 1.1);
    X.beginPath();
    X.moveTo(b[0], b[1] + 1);
    X.lineTo(b[0] + 25, b[1] + 6);
    X.lineTo(b[0] + 18, b[1] + 11);
    X.lineTo(b[0] + 22, b[1] + 17);
    X.lineTo(b[0], b[1] + 14);
    X.fill();
  }
};
