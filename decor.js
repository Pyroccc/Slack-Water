// Slack Water: how each faction keeps house. Floors, walls, lamp color and layouts for the eight bases. Loaded before the city is built.
const HOMELOOK = {
  pick: {
    light: [255, 200, 130],
    floor: 'check',
    fc: ['#6b5a45', '#3d342b'],
    wall: '#4f5a44',
    rug: '#6b2f27',
    goods: ['#b08a34', '#7a3a2c', '#3f6a66', '#c9b88f'],
    sig: ['clock', 16, 14, 60],
    sg: [
      ['case', 54, 22, 26],
      ['case', 54, 22, 26]
    ],
    off: [
      ['case', 60, 22, 26],
      ['case', 60, 22, 26],
      ['clock', 16, 14, 60],
      ['case', 60, 22, 26]
    ]
  },
  lock: {
    light: [160, 214, 220],
    floor: 'slab',
    fc: ['#4d5656', '#414a4b'],
    wall: '#56605e',
    rug: '#23474d',
    goods: ['#5f7a80', '#8a6a3c', '#3d4a4c', '#9aa5a2'],
    sig: ['gauge', 14, 40, 46],
    sg: [
      ['valve', 30, 30, 34],
      ['chain', 34, 24, 14]
    ],
    off: [
      ['gauge', 14, 44, 46],
      ['valve', 30, 30, 34],
      ['chain', 34, 24, 14],
      ['goods', 50, 14, 44]
    ]
  },
  cord: {
    light: [222, 230, 226],
    floor: 'conc',
    fc: ['#56564f', '#4c4d47'],
    wall: '#5c6349',
    rug: '#3b4230',
    goods: ['#4f5a3c', '#6a6d4c', '#3c4432', '#8f8566'],
    sig: ['flag', 14, 14, 74],
    sg: [
      ['sandb', 60, 20, 20],
      ['radio', 50, 24, 34]
    ],
    off: [
      ['radio', 56, 24, 34],
      ['flag', 14, 14, 74],
      ['sandb', 60, 20, 20],
      ['sandb', 60, 20, 20]
    ]
  },
  surv: {
    light: [202, 196, 255],
    floor: 'tile',
    fc: ['#6d7077', '#5f626b'],
    wall: '#7a7d86',
    rug: '#3b3560',
    goods: ['#8f7fc0', '#4a5a6a', '#b9c0c6', '#5a6b52'],
    sig: ['rack', 22, 26, 56],
    sg: [
      ['wboard', 60, 10, 52],
      ['rack', 26, 22, 56]
    ],
    off: [
      ['scope', 30, 30, 50],
      ['wboard', 60, 10, 52],
      ['rack', 26, 22, 56],
      ['wboard', 60, 10, 52]
    ]
  },
  whel: {
    light: [255, 158, 88],
    floor: 'plate',
    fc: ['#4a4643', '#3f3b39'],
    wall: '#5a3f34',
    rug: '#50301f',
    goods: ['#8d9294', '#8a4a2c', '#4e5a5c', '#a06a2c'],
    sig: ['wheelp', 12, 44, 48],
    sg: [
      ['forge', 46, 36, 40],
      ['anvil', 26, 18, 20]
    ],
    off: [
      ['forge', 46, 36, 40],
      ['anvil', 26, 18, 20],
      ['wheelp', 12, 46, 50],
      ['goods', 50, 14, 44]
    ]
  },
  coll: {
    light: [255, 234, 206],
    floor: 'plank',
    fc: ['#8a7a62', '#75674f'],
    wall: '#a19680',
    rug: '#6e2b2b',
    goods: ['#e9e4d8', '#cfc7b3', '#7d2f2a', '#b7ab92'],
    sig: ['mannq', 16, 16, 50],
    sg: [
      ['press', 60, 26, 26],
      ['mannq', 16, 16, 50]
    ],
    off: [
      ['mannq', 16, 16, 50],
      ['press', 60, 26, 26],
      ['mannq', 16, 16, 50],
      ['mannq', 16, 16, 50]
    ]
  },
  meri: {
    light: [240, 238, 230],
    floor: 'carpet',
    fc: ['#4a5058', '#434850'],
    wall: '#8d9196',
    rug: '#7a2f25',
    goods: ['#d2553f', '#d9d6cc', '#3a4048', '#8d9196'],
    sig: ['plantp', 18, 18, 46],
    sg: [
      ['copier', 36, 26, 30],
      ['cooler', 16, 16, 40]
    ],
    off: [
      ['plantp', 18, 18, 46],
      ['copier', 36, 26, 30],
      ['cooler', 16, 16, 40],
      ['plantp', 18, 18, 46]
    ]
  },
  calm: {
    light: [176, 236, 204],
    floor: 'flag',
    fc: ['#4a544c', '#3d4741'],
    wall: '#33504b',
    rug: '#2b5a50',
    goods: ['#74b8a4', '#d8cfb0', '#4b5a58', '#8a7a5a'],
    sig: ['candles', 20, 20, 18],
    sg: [
      ['basin', 44, 44, 20],
      ['cushion', 22, 22, 7]
    ],
    off: [
      ['basin', 44, 44, 20],
      ['candles', 22, 22, 18],
      ['cushion', 22, 22, 7],
      ['candles', 22, 22, 18]
    ]
  }
};
// [kind, x, y, w, h, height] inside the main hall: a shop in the north-west, a workshop in the north-east, the mess in the south-west, the sick bay in the south-east
const HALL = f => {
    const s = HOMELOOK[f].sig;
    return [
      ['goods', 22, 21, 50, 14, 46],
      ['goods', 76, 21, 46, 14, 46],
      ['counter', 34, 74, 82, 16, 21],
      ['goods', 272, 21, 68, 14, 46],
      ['mess', 300, 66, 50, 24, 17],
      ['stool', 286, 74, 10, 10, 10],
      ['stool', 320, 98, 10, 10, 10],
      [s[0], 368 - s[1], 21, s[1], s[2], s[3]],
      ['mess', 88, 246, 24, 50, 17],
      ['stool', 72, 252, 10, 10, 10],
      ['stool', 72, 276, 10, 10, 10],
      ['stool', 118, 268, 10, 10, 10],
      ['cot', 338, 236, 28, 54, 14],
      ['cot', 298, 236, 28, 54, 14],
      ['screen', 280, 234, 5, 46, 40],
      ['medcab', 330, 308, 36, 14, 30],
      ['bench', 226, 124, 42, 15, 19],
      ['seat', 164, 268, 56, 18, 13],
      ['stool', 110, 200, 10, 10, 10],
      ['stool', 154, 200, 10, 10, 10],
      ['chair', 226, 182, 16, 16, 24],
      ['chair', 196, 176, 16, 16, 24],
      ['seat', 352, 366, 50, 16, 13],
      ['seat', 466, 398, 16, 50, 13],
      ['stool', 352, 412, 10, 10, 10]
    ];
  },
  HALLX = 68,
  HALLY = 22, // how far the hall reaches past its block
  HALLDOOR = 'e'; // the one way into the hall, from the yard. The sides that face the street are solid
const HALLAT = {
  trader: [76, 56],
  medic: [266, 290],
  guards: [
    [130, 36],
    [258, 40],
    [172, 142],
    [256, 230]
  ],
  supply: [104, 318],
  plate: [262, 318],
  sboard: [24, 310],
  board: [24, 246],
  fire: [134, 222],
  lamps: [
    [76, 50],
    [302, 50],
    [324, 272]
  ]
};

const HALLRUG = [
  [26, 62, 100, 46],
  [252, 66, 100, 44],
  [62, 238, 74, 68]
];
function floorLook(g, h, f, rr) {
  // a floor of their own, worn in the middle
  const K_ = HOMELOOK[f],
    { x, y, w, h: H } = h,
    [A, B] = K_.fc,
    box = (a, b, c, d, col) => {
      g.fillStyle = col;
      g.fillRect(
        x + Math.max(0, a),
        y + Math.max(0, b),
        Math.min(c + Math.min(0, a), w - Math.max(0, a)),
        Math.min(d + Math.min(0, b), H - Math.max(0, b))
      );
    },
    grid_ = (s, fn) => {
      for (let j = 0; j < H; j += s) for (let i = 0; i < w; i += s) fn(i, j, Math.round(i / s), Math.round(j / s));
    };
  g.save();
  g.beginPath();
  g.rect(x, y, w, H);
  g.clip();
  box(0, 0, w, H, A);
  if (K_.floor === 'check')
    grid_(20, (i, j, a, b) => {
      box(i, j, 19.4, 19.4, (a + b) % 2 ? B : A);
      if (rr() < 0.3) box(i, j, 19.4, 19.4, rr() < 0.5 ? '#0000001c' : '#ffffff10');
      if (rr() < 0.04) {
        g.strokeStyle = '#15100c88';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x + i + 2, y + j + 4);
        g.lineTo(x + i + 11, y + j + 9);
        g.lineTo(x + i + 17, y + j + 18);
        g.stroke();
      }
    });
  if (K_.floor === 'slab') {
    grid_(36, (i, j, a, b) => {
      const o = b % 2 ? 18 : 0;
      box(i - o, j, 35, 35, rr() < 0.5 ? A : B);
      if (rr() < 0.3) box(i - o, j, 35, 35, '#ffffff0a');
    });
    for (let i = 0; i < 9; i++) {
      const a = x + rr() * w,
        b = y + rr() * H,
        r = 12 + rr() * 26;
      g.fillStyle = '#16272b99';
      g.beginPath();
      g.ellipse(a, b, r, r * 0.6, rr() * 3, 0, 7);
      g.fill();
      g.strokeStyle = '#9fc5cb44';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(a - 2, b - 1, r * 0.8, r * 0.42, 0, 3.3, 5.2);
      g.stroke();
    }
  }
  if (K_.floor === 'conc') {
    grid_(74, (i, j) => {
      box(i, j, 73, 73, rr() < 0.5 ? A : B);
    });
    for (let i = 0; i < 60; i++)
      box(rr() * w, rr() * H, 4 + rr() * 20, 2 + rr() * 6, rr() < 0.6 ? '#0000001e' : '#ffffff0c');
    for (let i = 0; i < w; i += 18)
      for (const b of [15, H - 21]) {
        g.fillStyle = (i / 18) % 2 ? '#a8882c' : '#1d1b16';
        g.globalAlpha = 0.55;
        g.fillRect(x + i, y + b, 18, 6);
        g.globalAlpha = 1;
      }
  }
  if (K_.floor === 'tile')
    grid_(16, (i, j) => {
      box(i, j, 15.3, 15.3, rr() < 0.8 ? A : B);
      if (rr() < 0.06) box(i, j, 15.3, 15.3, '#8f7fc044');
    });
  if (K_.floor === 'plate')
    grid_(48, (i, j) => {
      box(i, j, 47, 47, rr() < 0.5 ? A : B);
      g.strokeStyle = '#ffffff10';
      g.lineWidth = 1.2;
      for (let u = 6; u < 46; u += 9)
        for (let v = 6; v < 46; v += 9) {
          const s = ((u + v) / 9) % 2 < 1 ? 1 : -1;
          g.beginPath();
          g.moveTo(x + i + u - 2.4, y + j + v - 2.4 * s);
          g.lineTo(x + i + u + 2.4, y + j + v + 2.4 * s);
          g.stroke();
        }
      g.fillStyle = '#17131199';
      for (const [u, v] of [
        [3, 3],
        [44, 3],
        [3, 44],
        [44, 44]
      ])
        g.fillRect(x + i + u, y + j + v, 2, 2);
    });
  if (K_.floor === 'plank') {
    for (let j = 0; j < H; j += 14) for (let i = -((j * 5) % 70); i < w; i += 70) box(i, j, 69, 13, rr() < 0.5 ? A : B);
    for (let i = 0; i < 26; i++) {
      const a = x + 16 + rr() * (w - 32),
        b = y + 16 + rr() * (H - 32),
        t = rr() * 6;
      g.strokeStyle = '#e9e4d8b0';
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(a, b, 5, t, t + 4.6);
      g.stroke();
    }
  } // paper collars, trodden in
  if (K_.floor === 'carpet')
    grid_(30, (i, j, a, b) => {
      box(i, j, 30, 30, (a + b) % 2 ? A : B);
      for (let u = 2; u < 30; u += 4)
        (a + b) % 2 ? box(i + u, j, 1, 30, '#ffffff09') : box(i, j + u, 30, 1, '#ffffff09');
      if (rr() < 0.05) box(i, j, 30, 30, '#d2553f33');
    });
  if (K_.floor === 'flag') {
    grid_(40, (i, j, a, b) => {
      const o = (b * 13) % 40;
      box(i - o, j, 38.5, 38.5, rr() < 0.5 ? A : B);
    });
    for (let i = 0; i < 40; i++) {
      g.fillStyle = '#4f7a4a44';
      g.beginPath();
      g.ellipse(x + rr() * w, y + Math.round((rr() * H) / 40) * 40, 8 + rr() * 16, 2.5, 0, 0, 7);
      g.fill();
    }
  }
  for (let i = 0; i < 7; i++) {
    g.fillStyle = '#0d090833';
    g.beginPath();
    g.ellipse(x + 30 + rr() * (w - 60), y + 30 + rr() * (H - 60), 12 + rr() * 30, 8 + rr() * 18, rr() * 3, 0, 7);
    g.fill();
  }
  if (h.rug)
    for (const [a, b, c, d, col] of h.rug) {
      box(a, b, c, d, col || K_.rug);
      g.strokeStyle = '#d8c48a77';
      g.lineWidth = 2;
      g.strokeRect(x + a + 5, y + b + 5, c - 10, d - 10);
      g.strokeStyle = '#0003';
      g.lineWidth = 1;
      for (let i = a + 12; i < a + c - 8; i += 8) {
        g.beginPath();
        g.moveTo(x + i, y + b + 8);
        g.lineTo(x + i, y + b + d - 8);
        g.stroke();
      }
      g.strokeStyle = '#d8c48a66';
      for (let i = b + 2; i < b + d; i += 5) {
        g.beginPath();
        g.moveTo(x + a - 4, y + i);
        g.lineTo(x + a, y + i);
        g.moveTo(x + a + c, y + i);
        g.lineTo(x + a + c + 4, y + i);
        g.stroke();
      }
    }
  g.restore();
}
const wallLook = hookable(function wallLook(g, w, h, f, v, r) {
  // one stretch of wall, about five meters long. What hangs on it is in walls.js
  const K_ = HOMELOOK[f],
    C = K_.wall,
    B = (x, y, a, b, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, a, b);
    },
    L = (c, lw, ...P) => {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      P.forEach((p, i) => (i % 2 ? 0 : i ? g.lineTo(p, P[i + 1]) : g.moveTo(p, P[i + 1])));
      g.stroke();
    },
    O = (x, y, a, c, lw) => {
      g.beginPath();
      g.arc(x, y, a, 0, 7);
      if (lw) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.stroke();
      } else {
        g.fillStyle = c;
        g.fill();
      }
    };
  B(0, 0, w, h, C);
  if (f === 'pick') {
    for (let x = 4; x < w; x += 10) {
      B(x, 3, 4, h - 16, '#5f6b52');
      for (let y = 8; y < h - 16; y += 11) O(x + 7, y, 1.1, '#8a8a62');
    }
    B(0, h - 14, w, 14, '#3d2a1c');
    B(0, h - 15, w, 2, '#8a6236');
  }
  if (f === 'lock') {
    for (let y = 0; y < h; y += 10)
      for (let x = ((y / 10) % 2) * -11; x < w; x += 22)
        B(x + 0.6, y + 0.6, 21, 9, ['#5f6a68', '#535d5b', '#4b5553'][Math.floor(r() * 3)]);
    B(0, h - 19, w, 19, '#1f3a3e88');
    B(0, h - 20, w, 1.6, '#b9c7a588');
    B(0, 7, w, 4, '#3b4648');
    B(0, 7, w, 1.2, '#8a9a9c');
  }
  if (f === 'cord') {
    B(0, h * 0.5, w, h * 0.5, '#3f4631');
    B(0, h * 0.5 - 1.5, w, 2.5, '#a8882c');
    for (let x = 0; x < w; x += 20) L('#0003', 0.8, x, 0, x, h);
  }
  if (f === 'surv') {
    B(0, 0, w, h, C);
    for (let x = 0; x < w; x += 24) B(x, 0, 1, h, '#0002');
    B(0, h - 9, w, 9, '#3a3d46');
  }
  if (f === 'whel') {
    for (let y = 0; y < h; y += 6)
      for (let x = ((y / 6) % 2) * -6; x < w; x += 12)
        if (r() < 0.7) B(x + 0.5, y + 0.5, 11, 5, ['#6a4838', '#52382e', '#463029'][Math.floor(r() * 3)]);
    {
      const q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, '#0c0806aa');
      q.addColorStop(0.7, '#0c080600');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    }
  }
  if (f === 'coll') {
    for (let x = 0; x < w; x += 13) B(x, 0, 1, h - 12, '#0001');
    B(0, h - 12, w, 12, '#6b5a45');
    B(0, h - 13, w, 1.5, '#cfc7b3');
  }
  if (f === 'meri') {
    for (let x = 0; x < w; x += 31) {
      B(x, 0, 30, h, C);
      B(x + 30, 0, 1, h, '#4a5058');
    }
    B(0, h * 0.62, w, 5, '#d2553f');
    B(0, h - 6, w, 6, '#33383f');
  }
  if (f === 'calm') {
    for (let i = 0; i < 9; i++) {
      g.fillStyle = '#4f7a7033';
      g.beginPath();
      g.ellipse(r() * w, r() * h, 10 + r() * 16, 5 + r() * 9, 0, 0, 7);
      g.fill();
    }
    L(
      '#74b8a488',
      1.5,
      ...Array.from({ length: 18 }, (_, i) => (i % 2 ? h - 15 + Math.sin(i * 1.5) * 2 : (i / 17) * w))
    );
  }
});
function smithFit(r) {
  // the smith on the left, the technician on the right, and a wall of guns behind them
  const { x, y } = r,
    b = r.b,
    f = b.f,
    ne = b.doors === 'ne',
    P = (pr, px, py, pw, ph, z, o) => {
      const s = { x: x + px, y: y + py, w: pw, h: ph, t: 'low', pr, z, f, col: b.col, ...o };
      solids.push(s);
      r.keep.push(s);
    },
    a = ne ? 22 : 46,
    t = ne ? 148 : 172;
  P('grack', 18, 16, 78, 8, 52);
  P('toolwall', 176, 17, 74, 5, 52);
  P('counter', a, 74, 82, 16, 21);
  P('wbench', t, 74, 78, 17, 19);
  b.at = { smith: [a + 40, 52], tech: [t + 40, 50] };
  if (ne) {
    P('forge', 17, 112, 46, 36, 40);
    P('anvil', 82, 122, 26, 18, 20);
    P('astand', 20, 200, 18, 18, 50, { v: 0 });
    P('astand', 48, 200, 18, 18, 50, { v: 1 });
    P('astand', 76, 200, 18, 18, 50, { v: 2 });
    P('shroud', 186, 192, 28, 28, 66, { v: 5 });
    P('shroud', 224, 192, 28, 28, 66, { v: 6 });
    b.at.forge = [40, 130];
    b.at.exo = [218, 206];
    r.rug = [[118, 60, 34, 110]];
  } else {
    P('forge', 208, 112, 46, 36, 40);
    P('anvil', 164, 122, 26, 18, 20);
    P('astand', 20, 164, 18, 18, 50, { v: 0 });
    P('astand', 20, 196, 18, 18, 50, { v: 1 });
    P('astand', 50, 200, 18, 18, 50, { v: 2 });
    P('shroud', 186, 192, 28, 28, 66, { v: 5 });
    P('shroud', 224, 192, 28, 28, 66, { v: 6 });
    b.at.forge = [231, 130];
    b.at.exo = [218, 206];
    r.rug = [[52, 104, 96, 60]];
  }
}
function hqLayout(r, i) {
  // muster room, bunk room, office
  const { x, y, w, h } = r,
    f = r.b.f,
    K_ = HOMELOOK[f],
    P = (pr, px, py, pw, ph, z, o) => {
      const s = { x: x + Math.round(px), y: y + Math.round(py), w: pw, h: ph, t: 'low', pr, z, f, col: r.b.col, ...o };
      solids.push(s);
      r.keep.push(s);
      return s;
    };
  r.spots = {};
  if (i === 0) {
    const [a, b] = K_.sg;
    P(a[0], 26, h * 0.62 - a[2] / 2, a[1], a[2], a[3]);
    P(b[0], w - 34 - b[1], h * 0.62, b[1], b[2], b[3]);
    P('maptab', w / 2 - 45, h - 96, 90, 50, 20);
    P('lock', 24, h - 34, 40, 16, 38);
    P('lock', w - 64, h - 34, 40, 16, 38);
    r.rug = [[w / 2 - 62, h - 112, 124, 82]];
  }
  if (i === 1) {
    r.spots.beds = [];
    for (const a of [84, 143, 202]) {
      P('bunk', a, 19, 32, 60, 42);
      r.spots.beds.push([x + a + 16, y + 96]);
    }
    for (const a of [108, 162, 216, 270]) {
      P('bunk', a, h - 77, 32, 60, 42);
      r.spots.beds.push([x + a + 16, y + h - 94]);
    }
    r.spots.chest = [x + 40, y + 206];
    P('nil', 26, 194, 28, 24, 20);
    P('nstand', 18, 236, 16, 16, 18);
    P('lock', 18, h - 34, 40, 16, 38); // your corner
    P('mess', w / 2 - 34, h / 2 - 8, 70, 24, 17);
    for (const a of [-20, 14]) P('stool', w / 2 + a, h / 2 + 22, 10, 10, 10);
    P('stove', w - 44, h / 2 + 18, 26, 24, 26);
    r.rug = [
      [w / 2 - 58, h / 2 - 26, 118, 66],
      [16, 178, 66, 84, '#4b4a30']
    ];
  }
  if (i === 2) {
    P('desk', w / 2 - 62, 84, 120, 30, 20);
    P('banner', 52, 18, 26, 6, 74);
    P('banner', w - 100, 18, 26, 6, 74);
    P('chair', w / 2 - 42, 150, 18, 18, 24);
    P('chair', w / 2 + 20, 150, 18, 18, 24);
    P('maptab', 22, h - 78, 90, 50, 20);
    P('seat', w / 2 - 4, h - 38, 60, 20, 13);
    const at = [
      [18, 116],
      [w - 18, 130, 1],
      [w - 18, h - 72, 1]
    ];
    K_.off.slice(0, 3).forEach((o, n) => {
      const [a, b, e] = at[n];
      P(o[0], e ? a - o[1] : a, b, o[1], o[2], o[3]);
    });
    r.spots.lead = [x + w / 2, y + 62];
    r.spots.talk = [x + w / 2, y + 138];
    r.keep.push({ x: x + w / 2 - 62, y: y + 20, w: 124, h: 64 });
    r.rug = [[w / 2 - 80, 68, 160, 116]];
  }
}
