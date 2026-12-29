// Slack Water: paint on the walls. Every letter is a hand moving: skeleton strokes pushed around, sprayed, dripped, and crossed out by whoever came next. Painted once, into the wall itself.
const HAND_ = (() => {
  const o = {};
  for (const s of `A 0,6 2,0 4,6|.8,4 3.4,3.8;B .2,6 .2,0 3,.4 3,2.6 .4,3 3.6,3.6 3.4,5.8 0,6;C 3.8,.8 2,0 .2,2 .2,4.4 2,6 3.9,5.2;D .2,0 .3,6 2.8,5.4 3.9,3 2.6,.4 0,.1;E 3.7,.2 .3,.2 .2,5.9 3.9,5.8|.3,3 3,2.8;F 3.8,.2 .3,.2 .2,6.2|.3,3 2.9,2.8;G 3.8,.9 2,0 .2,2 .3,4.8 2,6 3.8,5 3.8,3.3 2.3,3.3;H .2,0 .3,6.1|3.8,0 3.7,6|.3,3.2 3.8,2.8;I 1,0 1,6.1;J 3.2,0 3.2,4.8 1.8,6 .2,4.8;K .2,0 .3,6|3.8,0 .4,3.2 3.9,6.2;L .3,0 .2,5.9 3.8,5.8;M 0,6 .5,0 2.4,3.8 4.2,0 4.7,6;N .1,6 .3,0 3.7,6 3.9,0;O 2,0 .2,1.8 .3,4.6 2.1,6 3.9,4.4 3.7,1.4 1.8,0;P .2,6.2 .3,.1 3.4,.4 3.6,2.8 .4,3.4;Q 2,0 .2,1.8 .3,4.6 2.1,6 3.9,4.4 3.7,1.4 1.8,0|2.4,4.4 4.2,6.6;R .2,6.1 .3,.1 3.4,.4 3.4,2.7 .5,3.2 4,6.2;S 3.7,.7 1.9,0 .3,1.4 1.8,2.8 3.7,4.2 2.4,6 .1,5.2;T 0,.2 4.2,0|2.1,.1 2,6.3;U .2,0 .3,4.6 2,6 3.8,4.6 3.8,0;V 0,0 2,6 4.1,0;W 0,0 1,6 2.4,2.2 3.6,6 4.9,0;X 0,0 4,6.1|4,0 0,6.1;Y 0,0 2.1,3|4.2,0 1.6,6.2;Z .1,.2 3.9,.1 0,5.9 4.1,5.8;1 .4,1.2 1.6,0 1.6,6;8 2,2.8 .5,1.4 2,0 3.5,1.4 2,2.8 .2,4.5 2,6 3.8,4.5 2,2.8;? .3,1.2 2,0 3.6,1.4 2,3.4 2,4.4|2,5.7 2,6.1;! 1,0 1,4|1,5.6 1,6.1`.split(
    ';'
  ))
    o[s[0]] = s
      .slice(2)
      .split('|')
      .map(l => l.split(' ').map(p => p.split(',').map(Number)));
  return o;
})();
const SCRAWL = [
    'NO FUTURE',
    'NO HOPE',
    'NOBODY IS COMING',
    'THEY KNEW',
    'TROY IS DEAD',
    'LAST ONE OUT',
    'WHO SOLD US',
    'NO KINGS',
    'BURN IT',
    'ALL LIES',
    'TOMORROW IS OFF',
    'IT RINGS',
    'TURN BACK',
    'STILL HERE',
    'THE RIVER WON',
    'OBEY NOTHING',
    'WE WERE HERE',
    'GOD LEFT FIRST',
    'NOT YOURS',
    'WAKE UP',
    'YOU ARE LATE',
    'NO MAPS',
    'HOPE IS A TRAP',
    'EAT THE CLOCK'
  ],
  BOMBS = [
    'VOID',
    'ROT',
    'NULL',
    'SILT',
    'RUIN',
    'HEX',
    'DREG',
    'GHOST',
    'NOPE',
    'RUST',
    'OMEN',
    'ZERO',
    'VEX',
    'GRIM'
  ];
const NEON_ = [
  ['#e0356f', '#5a1030'],
  ['#22b8b0', '#0b4346'],
  ['#e6b422', '#5c3b06'],
  ['#7d52d6', '#28134f'],
  ['#d9502a', '#4e1408'],
  ['#8ec641', '#243c0c'],
  ['#d6d2c6', '#3c3a38']
];
function handRun(word, r, S, slant) {
  const L = [];
  let x = 0;
  for (const ch of word) {
    if (ch === ' ') {
      x += S * 0.42;
      continue;
    }
    const G_ = HAND_[ch] || HAND_['?'],
      k = S * (0.88 + r() * 0.3),
      dy = (r() - 0.5) * S * 0.24,
      a = (r() - 0.5) * 0.2,
      W = Math.max(...G_.flat().map(p => p[0]));
    L.push(
      G_.map(s =>
        s.map(([u, v]) => {
          const X_ = ((u + (r() - 0.5) * 0.55) * k) / 6.4,
            Y_ = ((v - 6 + (r() - 0.5) * 0.55) * k) / 6;
          return [x + X_ - Y_ * (slant + a), Y_ + dy];
        })
      )
    );
    x += (W * k) / 6.4 + S * (0.1 + r() * 0.09);
  }
  return { L, w: x };
}
const handPath = (g, s) => {
  g.beginPath();
  g.moveTo(...s[0]);
  if (s.length < 3) {
    g.lineTo(...s[1]);
    return;
  }
  for (let i = 1; i < s.length - 1; i++) {
    const a = s[i],
      b = s[i + 1],
      e = i === s.length - 2;
    g.quadraticCurveTo(a[0], a[1], e ? b[0] : a[0] * 0.62 + b[0] * 0.38, e ? b[1] : a[1] * 0.62 + b[1] * 0.38);
  }
};
const mist = (g, r, x, y, R_, n, c) => {
  g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28,
      d = R_ * Math.sqrt(r()) * (r() < 0.2 ? 1.7 : 1),
      s = 0.25 + r() * 0.55;
    g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s);
  }
};
const runs = (g, r, x, y, l, c, w = 0.8) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + (r() - 0.5) * 0.8, y + l);
  g.stroke();
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y + l, w * 0.72, 0, 7);
  g.fill();
};
function scrawl(g, r, word, x, y, S, c, max) {
  let H = handRun(word, r, S, 0.1 + r() * 0.22);
  const k = Math.min(1, max / H.w),
    lw = S * (0.1 + r() * 0.05);
  g.save();
  g.translate(x, y);
  g.scale(k, Math.max(k, 0.8));
  g.rotate((r() - 0.5) * 0.09);
  for (const G_ of H.L)
    for (const s of G_) {
      // a soft pass, the line, then where the can stopped
      for (const [m, a] of [
        [2.7, 0.14],
        [1.65, 0.26],
        [1, 0.92],
        [0.5, 0.5]
      ]) {
        g.globalAlpha = a;
        g.strokeStyle = c;
        g.lineWidth = lw * m;
        handPath(g, s);
        g.stroke();
      }
      g.globalAlpha = 0.5;
      for (const p of [s[0], s.at(-1)]) mist(g, r, p[0], p[1], lw * 1.9, 9, c);
      g.globalAlpha = 0.85;
      if (r() < 0.42) {
        const p = s[(r() * s.length) | 0];
        runs(g, r, p[0], p[1], S * (0.2 + r() * 0.75), c, lw * 0.42);
      }
    }
  g.restore();
  return H.w * k;
}
function bomb(g, r, word, x, y, S, col, max) {
  const H = handRun(word, r, S, 0.05),
    k = Math.min(1, max / H.w),
    lw = S * 0.34,
    [c, d] = col;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.rotate((r() - 0.5) * 0.1);
  for (const [w, st, a, ox, oy] of [
    [1.75, '#0a0809', 0.5, S * 0.1, S * 0.1],
    [1.55, '#0c0a0b', 0.95, 0, 0],
    [1.12, d, 1, 0, S * 0.03],
    [0.92, c, 0.96, -S * 0.015, -S * 0.02]
  ])
    for (const G_ of H.L)
      for (const s of G_) {
        g.globalAlpha = a;
        g.strokeStyle = st;
        g.lineWidth = lw * w;
        g.save();
        g.translate(ox, oy);
        handPath(g, s);
        g.stroke();
        g.restore();
      }
  for (const G_ of H.L) {
    const s = G_[0],
      p = s[s.length > 2 ? 1 : 0];
    g.globalAlpha = 0.7;
    g.strokeStyle = '#fff';
    g.lineWidth = lw * 0.13;
    g.beginPath();
    g.moveTo(p[0] - lw * 0.24, p[1] - lw * 0.1);
    g.quadraticCurveTo(p[0] - lw * 0.1, p[1] - lw * 0.34, p[0] + lw * 0.2, p[1] - lw * 0.3);
    g.stroke();
    const q = s.at(-1);
    g.globalAlpha = 0.8;
    if (r() < 0.7) runs(g, r, q[0], q[1] + lw * 0.4, S * (0.12 + r() * 0.4), r() < 0.5 ? c : '#0c0a0b', lw * 0.15);
  }
  g.globalAlpha = 0.4;
  for (let i = 0; i < 6; i++) mist(g, r, r() * H.w, -S * r(), S * 0.3, 9, c);
  g.restore();
  return H.w * k;
}
const STENC = {
  // cut from cardboard, one color, held on badly
  skull: g => {
    g.beginPath();
    g.arc(0, -4, 6.4, 0, 7);
    g.rect(-3.6, 0, 7.2, 6);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
  },
  eye: g => {
    g.beginPath();
    g.moveTo(-9, 0);
    g.quadraticCurveTo(0, -8, 9, 0);
    g.quadraticCurveTo(0, 8, -9, 0);
    g.arc(0, 0, 3.4, 0, 7, true);
    g.fill('evenodd');
    g.beginPath();
    g.arc(0, 0, 1.6, 0, 7);
    g.fill();
    g.lineWidth = 1;
    for (const x of [-5, 0, 5]) {
      g.beginPath();
      g.moveTo(x, 5 - Math.abs(x) * 0.3);
      g.lineTo(x, 10 - Math.abs(x) * 0.3);
      g.stroke();
    }
  },
  mask: g => {
    g.beginPath();
    g.moveTo(-6.5, -7);
    g.quadraticCurveTo(0, -11, 6.5, -7);
    g.quadraticCurveTo(8, 1, 3.4, 5);
    g.lineTo(-3.4, 5);
    g.quadraticCurveTo(-8, 1, -6.5, -7);
    for (const s of [-1, 1]) {
      g.moveTo(s * 3 + 2.1, -3);
      g.arc(s * 3, -3, 2.1, 0, 6.29);
    }
    g.moveTo(2.2, 4);
    g.arc(0, 4, 2.2, 0, 6.29);
    g.fill('evenodd');
    g.beginPath();
    g.arc(0, 7.4, 2.6, 0, 7);
    g.fill();
  },
  hour: g => {
    g.beginPath();
    g.moveTo(-6, -9);
    g.lineTo(6, -9);
    g.lineTo(-6, 9);
    g.lineTo(6, 9);
    g.closePath();
    g.fill();
    g.fillRect(-7.4, -10.6, 14.8, 1.4);
    g.fillRect(-7.4, 9.4, 14.8, 1.4);
  },
  crown: g => {
    g.beginPath();
    g.moveTo(-8, 5);
    g.lineTo(-9, -5);
    g.lineTo(-4, 0);
    g.lineTo(0, -8);
    g.lineTo(4, 0);
    g.lineTo(9, -5);
    g.lineTo(8, 5);
    g.closePath();
    g.fill();
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(-10, -9);
    g.lineTo(10, 8);
    g.stroke();
  }
};
function stencil(g, r, x, y, S, c) {
  const n = Object.keys(STENC),
    k = n[(r() * n.length) | 0];
  g.save();
  g.translate(x, y);
  g.rotate((r() - 0.5) * 0.2);
  g.scale(S / 18, S / 18);
  g.fillStyle = g.strokeStyle = c;
  g.globalAlpha = 0.13;
  g.beginPath();
  g.ellipse(0, 0, 13, 13, 0, 0, 7);
  g.fill();
  g.globalAlpha = 0.84;
  if (k === 'skull') {
    g.beginPath();
    g.arc(0, -4, 6.6, 0, 6.29);
    g.moveTo(3.8, 0);
    g.rect(-3.8, 1.2, 7.6, 5.4);
    for (const s of [-1, 1]) {
      g.moveTo(s * 2.7 + 1.9, -3.6);
      g.arc(s * 2.7, -3.6, 1.9, 0, 6.29);
    }
    for (const u of [-1.7, 0, 1.7]) g.rect(u - 0.3, 3.6, 0.6, 3);
    g.fill('evenodd');
  } else STENC[k](g);
  mist(g, r, 0, 0, 13, 40, c);
  if (r() < 0.6) runs(g, r, (r() - 0.5) * 8, 5, 4 + r() * 9, c, 0.8);
  g.restore();
}
function paintUp(g, r, w, h) {
  // what goes where. Some walls get nothing, some get three people arguing
  const m = r(),
    c = NEON_[(r() * NEON_.length) | 0],
    y = h - 7 - r() * 7,
    S = Math.min(h * 0.4, 13 + r() * 9);
  if (m < 0.24) return;
  g.lineCap = g.lineJoin = 'round';
  if (m < 0.5 && w > 60) {
    const q = bomb(g, r, BOMBS[(r() * BOMBS.length) | 0], 8, y - 3, Math.min(S * 1.12, h * 0.42), c, w - 18);
    if (r() < 0.5) {
      g.save();
      scrawl(g, r, r() < 0.5 ? 'LIES' : 'TOY', 6 + q * 0.3, y - r() * 6, S * 0.6, '#c9281c', w * 0.5);
      g.restore();
    }
    if (q < w - 44 && r() < 0.6) stencil(g, r, q + 26, y - S * 0.6, 15, '#d8d2c4');
  } else if (m < 0.84 && w > 60) {
    let t = SCRAWL[(r() * SCRAWL.length) | 0],
      a = t.split(' '),
      k = r() < 0.55 ? '#b8261a' : r() < 0.62 ? '#d8d2c4' : c[0];
    if (a.length > 2 || (a.length === 2 && w < 110)) {
      const n = Math.ceil(a.length / 2),
        l1 = a.slice(0, n).join(' '),
        l2 = a.slice(n).join(' '),
        s = Math.min(S, h * 0.27);
      scrawl(g, r, l1, 7 + r() * 5, y - s * 1.34, s, k, w - 18);
      scrawl(g, r, l2, 9 + r() * 12, y, s * 1.06, k, w - 24);
    } else {
      const q = scrawl(g, r, t, 8 + r() * 6, y - 2, S, k, w - 20);
      if (r() < 0.22) {
        g.globalAlpha = 0.85;
        g.strokeStyle = c[0];
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(4, y - S * 0.4);
        g.quadraticCurveTo(q * 0.5, y - S * 0.8, q + 10, y - S * 0.35);
        g.stroke();
      }
    }
  } else {
    for (let i = 0, x = 14 + r() * 12; x < w - 12 && i < 3; i++, x += 24 + r() * 16)
      if (r() < 0.75) stencil(g, r, x, y - 9 - r() * 5, 15 + r() * 5, r() < 0.5 ? c[0] : '#d8d2c4');
      else {
        g.globalAlpha = 0.8;
        g.strokeStyle = '#d8d2c4';
        g.lineWidth = 1.1;
        for (let j = 0; j < 5; j++) {
          g.beginPath();
          if (j < 4) {
            g.moveTo(x - 6 + j * 3.4, y - 14 + r() * 2);
            g.lineTo(x - 6.6 + j * 3.4, y - 4);
          } else {
            g.moveTo(x - 9, y - 6);
            g.lineTo(x + 7, y - 12);
          }
          g.stroke();
        }
      }
  }
  if (r() < 0.3 && w > 90)
    scrawl(
      g,
      r,
      ['XO', 'RIP', 'K8', '518', 'NO', '1 LEFT'][(r() * 6) | 0].replace(/[^A-Z18? ]/g, '1'),
      w * 0.66,
      h * 0.42,
      8,
      '#d8d2c4',
      w * 0.28
    );
  g.globalAlpha = 1;
}
// a drawer full of finished pieces; each stretch of wall pulls its own out by where it stands, so no two walls along a street match
const GRAF = [];
const grafTile = i =>
  (GRAF[i] ??= (() => {
    const c = document.createElement('canvas'),
      k = FQ,
      g = c.getContext('2d'),
      r = seeded(i * 977 + 31);
    c.width = (142 * k) | 0;
    c.height = (54 * k) | 0;
    g.scale(k, k);
    for (let j = 0; j < 5; j++) r();
    let n = 0;
    do {
      paintUp(g, r, 142, 54);
    } while (++n < 4 && !inked(g, c));
    if (i % 7 === 1)
      for (let j = 0, x = 98; j < 1 + (i % 3); j++, x += 14) {
        g.save();
        g.translate(x, 20 + r() * 5);
        g.rotate(-0.09 + r() * 0.18);
        g.globalAlpha = 0.9;
        g.fillStyle = ['#a8997a', '#8f4a38', '#7d8876'][(r() * 3) | 0];
        g.fillRect(0, 0, 11, 15);
        g.fillStyle = '#1b1614bb';
        g.fillRect(2, 3, 7, 5);
        g.fillRect(2, 10, 7, 1);
        g.fillRect(2, 12, 5, 1);
        g.restore();
      }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-out';
    for (let j = 0; j < 90; j++) {
      g.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.5})`;
      g.fillRect(r() * 142, ((r() * 11) | 0) * 5, 2 + r() * 8, 0.7 + r() * 0.6);
    }
    return c;
  })()); // the mortar shows through
const inked = (g, c) => {
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 64) if (d[i] > 80) n++;
  return n > (d.length / 64) * 0.03;
};
const GPLACED = [];
function clearRun(o, side, len) {
  // stretches of plain wall between the openings: never over a door, a shop window or a loading bay
  if (o.k === 'hs') {
    const st = o.hs?.st;
    if (o.hs?.f || !['brick', 'works', undefined].includes(st) || o.z < 56) return [];
    return (side ? o.de : o.ds)
      ? [
          [4, len / 2 - 42],
          [len / 2 + 42, len - 4]
        ]
      : [[4, len - 4]];
  }
  if (o.k === 'bld') {
    if (!side && o.v % 5 > 2 && len > 50) return [];
    const n = Math.max(1, Math.round(len / 27)),
      cw = len / n,
      x = cw * ((o.v % n) + 0.5) - 6.5;
    return [
      [3, x - 6],
      [x + 20, len - 3]
    ];
  }
  if (o.k === 'mill' || o.k === 'wall') return [[4, len - 4]];
  return [];
}
function grafOn(o, side, len, z) {
  const G_ = (o.gf ??= []);
  if (G_[side] !== undefined) return G_[side];
  const u = i => hq_(Math.round(o.x) + side * 37, Math.round(o.y), 500 + i),
    rare = isRural(Math.floor((o.x - OX) / CW), Math.floor(o.y / CH))
      ? 0.1
      : o.k === 'hs'
        ? 0.5
        : o.k === 'wall'
          ? 0.3
          : 0.36;
  if (o.base || o.sty || o.x > W || z < 34 || u(0) > rare) return (G_[side] = 0);
  const R_ = clearRun(o, side, len).filter(q => q[1] - q[0] > 46);
  if (!R_.length) return (G_[side] = 0);
  const [a, b] = R_[(u(1) * R_.length) | 0],
    room = b - a,
    hmax = o.k === 'hs' ? 47 : 54,
    s = Math.min(1.35, room / 142, (z - 6) / 54, (hmax / 54) * 1.2);
  if (s < 0.42) return (G_[side] = 0);
  const near = new Set();
  for (const q of GPLACED) if (Math.abs(q[0] - o.x) < 1700 && Math.abs(q[1] - o.y) < 1700) near.add(q[2]);
  let i = (u(2) * 84) | 0,
    n = 0;
  while (near.has(i % 84) && n++ < 84) i++;
  if (n > 80) return (G_[side] = 0);
  i %= 84;
  GPLACED.push([o.x, o.y, i]);
  return (G_[side] = { i, x: a + u(3) * Math.max(0, room - 142 * s), y: z - 54 * s - 1, w: 142 * s, h: 54 * s });
}
const GDY = new Map();
function grafDyed(i, r, g, b) {
  r = Math.min(10, Math.round(r / 25));
  g = Math.min(10, Math.round(g / 25));
  b = Math.min(10, Math.round(b / 25));
  const k = i * 1331 + r * 121 + g * 11 + b;
  let o = GDY.get(k);
  if (o) {
    GDY.delete(k);
    GDY.set(k, o);
    return o;
  }
  const t = grafTile(i);
  if (GDY.size >= (lowQ ? 36 : 70)) {
    const f = GDY.keys().next().value;
    o = GDY.get(f);
    GDY.delete(f);
  } else o = document.createElement('canvas');
  const x = fresh(o, t.width, t.height);
  x.drawImage(t, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = `rgb(${r * 25},${g * 25},${b * 25})`;
  x.fillRect(0, 0, t.width, t.height);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(t, 0, 0);
  x.globalCompositeOperation = 'source-over';
  GDY.set(k, o);
  return o;
}
