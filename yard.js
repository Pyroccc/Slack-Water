// Slack Water: cars worth searching, loose scrap, stashes that look like what they are, a proper chest, sleeping only when tired, the medic's shelf, and perception.

/* ---------- cars ---------- */
const CARS = solids
  .filter(s => s.car !== undefined)
  .map((s, id) => {
    s.cid = id;
    return { id, s, x: s.x + s.w / 2, y: s.y + s.h / 2 };
  });
const CARLOOT = [
    ['scrap', 3, 8],
    ['cloth', 2, 5],
    ['wire', 2, 5],
    ['oil', 1, 1],
    ['water', 1, 1],
    ['bandage', 1, 2],
    ['aspirin', 1, 4],
    ['perox', 2, 5],
    ['matches', 1, 1],
    ['batt', 1, 1],
    ['batt', 1, 1], // twice: cars are the likeliest place
    ['coffee', 1, 1],
    ['whet', 1, 1],
    ['tin', 1, 1],
    ['amk', 1, 1],
    ['gk1', 1, 1],
    ['chalk', 3, 6],
    ['stew', 1, 1]
  ],
  CARAMMO = [
    ['a38s', 6, 14],
    ['a9s', 8, 18],
    ['a12s', 4, 9],
    ['a30s', 4, 9],
    ['a556s', 6, 14]
  ];
const carOpen = s => G?.cars && G.cars[s.cid] !== undefined;
function carRoll() {
  const inv = luckBag([]);
  if (rnd() < 0.25)
    for (let i = 0; i < 1 + (rnd() < 0.4); i++) {
      const [k, a, b] = pick(CARLOOT);
      give(k, ITEMS[k].cond ? 1 : scavN(RI(a, b)), inv);
    }
  if (rnd() < 0.05) {
    const [k, a, b] = pick(CARAMMO);
    give(k, RI(a, b), inv);
  }
  return inv;
}
function searchCar(c) {
  timed({
    T: 2.6,
    label: 'Searching the car',
    art: { k: 'tool1', n: 1 },
    low: 1,
    at: c,
    snd: 'can',
    snd2: 'cloth',
    done() {
      G.cars[c.id] = G.day;
      addXp(3);
      foley('can', 1);
      foley('metal', 0.5, 0.12);
      const inv = carRoll();
      if (!inv.length)
        return note(
          pick([
            'Nothing but wet upholstery.',
            'Somebody got here first.',
            'A parking ticket from the week before.',
            'Empty. Even the radio is gone.'
          ])
        );
      const b = {
        name: 'Car',
        bag: 1,
        hid: 1,
        man: 1,
        f: 'pick',
        inv,
        x: clamp(G.x, c.s.x - 16, c.s.x + c.s.w + 16),
        y: c.s.y + c.s.h + 14,
        l: 200,
        ang: 0
      };
      corpses.push(b);
      openPanel({ t: 'loot', c: b });
    }
  });
}
function drawCarOpen(x, y, w, h, s, c, L, early) {
  // before and after: the lid is up, the doors hang open, and what was inside is on the road
  const way = s.cid % 3,
    dk = '#0d0b0c',
    P = (a, b, z) => iso(x + a, y + b, z);
  if (early) {
    if (way !== 1) {
      flatQuad([P(1.5, 3, 15.3), P(12.5, 3, 15.3), P(12.5, h - 3, 15.3), P(1.5, h - 3, 15.3)], dk, L);
      flatQuad([P(12.8, 2, 15.5), P(12.8, h - 2, 15.5), P(4, h - 2, 35), P(4, 2, 35)], c, L, 0.95);
      X.strokeStyle = tint(c, L, 0.35);
      X.lineWidth = 1;
      X.stroke();
      flatQuad([P(11, 6, 19), P(11, h - 6, 19), P(6, h - 6, 31), P(6, 6, 31)], c, L, 0.62);
    }
    return;
  }
  if (way !== 0)
    for (const [a, b] of way === 2
      ? [[19, 33]]
      : [
          [17, 29],
          [30, 41]
        ]) {
      flatQuad([P(a, h + 0.3, 5), P(b, h + 0.3, 5), P(b, h + 0.3, 23), P(a, h + 0.3, 23)], dk, L);
      flatQuad(
        [P(a + 2, h + 0.4, 8), P(b - 2, h + 0.4, 8), P(b - 2, h + 0.4, 14), P(a + 2, h + 0.4, 14)],
        '#4a3a30',
        L,
        0.8
      );
      flatQuad([P(b, h, 5), P(b + 5, h + 14, 5), P(b + 5, h + 14, 15), P(b, h, 15)], c, L, 0.72);
      X.strokeStyle = tint(c, L, 0.3);
      X.lineWidth = 1;
      X.stroke();
      X.lineWidth = 1.6;
      X.strokeStyle = tint(c, L, 0.9);
      X.beginPath();
      X.moveTo(...P(b, h, 15));
      X.lineTo(...P(b, h, 24));
      X.lineTo(...P(b + 5, h + 14, 23));
      X.lineTo(...P(b + 5, h + 14, 15));
      X.stroke();
    }
  for (const [a, b, q] of [
    [8, h + 9, '#c9bda6'],
    [16, h + 13, '#7d5a52'],
    [24, h + 8, '#8f8566']
  ]) {
    const p = P(a + (s.cid % 5), b, 0);
    X.fillStyle = tint(q, L, 0.9);
    X.beginPath();
    X.ellipse(p[0], p[1], 3.6, 1.8, a, 0, 7);
    X.fill();
  }
}

/* ---------- loose scrap: a little easier to find than cloth ---------- */
const SCRAPS = [];
const scatterScrap = hookable(function scatterScrap(seed) {
  SCRAPS.length = 0;
  const want = Math.round(RAGS.length * 1.15),
    q = seeded((seed % 2147483000) + 173);
  q();
  q();
  for (let t = 0; SCRAPS.length < want && t < want * 14; t++) {
    const b = blocks[Math.floor(q() * blocks.length)];
    if (b.f || b.k === 'home' || b.k === 'none') continue;
    const st = q() < 0.55,
      x = st ? b.x - 84 + q() * (b.w + 60) : b.x + 20 + q() * (b.w - 40),
      y = st ? b.y - 24 - q() * 20 : b.y + 20 + q() * (b.h - 40),
      clr = L => !L.some(s => Math.abs(s.x - x) < 40 && Math.abs(s.y - y) < 40);
    if (freeAt(x, y, 9) && !inBld(b, x, y) && clr(RAGS) && clr(STICKS))
      SCRAPS.push({ id: SCRAPS.length, x, y, a: q() * 6, v: Math.floor(q() * 3) });
  }
});
function grabScrap(t) {
  timed({
    T: 2,
    label: 'Gathering scrap',
    art: { k: 'scrap', n: 1 },
    low: 1,
    at: t,
    snd: 'can',
    done() {
      G.metal[t.id] = G.day;
      const n = scavN(RI(2, 4));
      give('scrap', n);
      give('chalk', 1);
      for (const i of luckBag([])) {
        give(i.k, i.n);
        note(`And a ${nameOf(i).toLowerCase()}!`, 5);
      }
      buzz(10);
      note(`Picked up ${n} scrap metal. +1 to the scrap bag.`);
      stats();
    }
  });
}
function drawScrap(t) {
  if (!LITO) return still('m' + t.id, t.x, t.y, 24, 22, 14, () => drawScrap(t));
  const L = lit(t.x, t.y).map(v => v * 1.2 + 0.1),
    P = (a, r, z) => iso(t.x + Math.cos(a + t.a) * r, t.y + Math.sin(a + t.a) * r, z),
    rod = (a, b, w, c) => {
      X.lineCap = 'round';
      for (const [k, d] of [
        [0.35, 1.6],
        [1, 0]
      ]) {
        X.strokeStyle = tint(c, L, k);
        X.lineWidth = w + d;
        X.beginPath();
        X.moveTo(...a);
        X.lineTo(...b);
        X.stroke();
      }
    };
  const p0 = iso(t.x, t.y);
  for (const [k_, a_] of [
    [1.15, 0.16],
    [0.95, 0.2],
    [0.7, 0.22]
  ]) {
    X.fillStyle = `rgba(6,5,6,${a_})`;
    X.beginPath();
    X.ellipse(p0[0] + 1, p0[1] + 1, 15 * k_, 7.5 * k_, 0, 0, 7);
    X.fill();
  }
  flatQuad([P(0.3, 13, 1), P(1.7, 11, 3), P(3.2, 9, 5), P(5, 10, 2)], '#63452f', L);
  X.strokeStyle = tint('#2b1c14', L);
  X.lineWidth = 0.8;
  X.stroke();
  rod(P(2.4, 14, 1), P(5.6, 12, 7), 2.6, '#74777a');
  rod(P(0.4, 12, 2), P(3.4, 13, 5), 2, '#7d4c30');
  if (t.v === 1) {
    const c = P(4, 5, 7);
    X.strokeStyle = tint('#6d7072', L);
    X.lineWidth = 3;
    X.beginPath();
    X.ellipse(c[0], c[1], 6, 4, 0.3, 0, 7);
    X.stroke();
    X.lineWidth = 1.4;
    X.beginPath();
    for (let i = 0; i < 8; i++) {
      X.moveTo(c[0] + Math.cos(i * 0.785) * 6.5, c[1] + Math.sin(i * 0.785) * 4.4);
      X.lineTo(c[0] + Math.cos(i * 0.785) * 9, c[1] + Math.sin(i * 0.785) * 6);
    }
    X.stroke();
  } else if (t.v === 2) flatQuad([P(5, 9, 5), P(5.8, 9, 6), P(0.6, 6, 10), P(1.6, 5, 9)], '#8f9a9c', L);
}

/* ---------- where people hide things ---------- */
const HIDE_ = [
    ['backpack', 'Open backpack'],
    ['chest', 'Open chest'],
    ['box', 'Open box'],
    ['trunk', 'Reach into the hollow trunk'],
    ['tires', 'Search the pile of tires'],
    ['duffel', 'Open duffel bag']
  ],
  hideOf = c => {
    const L = c.room ? [0, 1, 2, 5] : [0, 1, 2, 3, 4, 5];
    return L[(c.id * 7 + (c.id >> 2)) % L.length];
  };
const tire = (px, py, L, r = 11, t = 5) => {
  X.fillStyle = tint('#1d1b1c', L);
  X.beginPath();
  X.ellipse(px, py, r, r * 0.52, 0, 0, 3.1416);
  X.lineTo(px - r, py - t);
  X.ellipse(px, py - t, r, r * 0.52, 0, 3.1416, 6.2832);
  X.lineTo(px + r, py);
  X.fill();
  X.fillStyle = tint('#3a3638', L);
  X.beginPath();
  X.ellipse(px, py - t, r, r * 0.52, 0, 0, 7);
  X.fill();
  X.strokeStyle = tint('#0f0d0e', L);
  X.lineWidth = 0.8;
  X.stroke();
  for (let i = 1; i < 9; i++) {
    const a = i * 0.349;
    X.beginPath();
    X.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.52 - t + 1);
    X.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.52 - 0.5);
    X.stroke();
  }
  X.fillStyle = tint('#0c0a0b', L);
  X.beginPath();
  X.ellipse(px, py - t, r * 0.55, r * 0.28, 0, 0, 7);
  X.fill();
};
const blob = (p, pts, c, L, k = 1) => {
  X.fillStyle = tint(c, L, k);
  X.strokeStyle = tint(c, L, 0.3);
  X.lineWidth = 1;
  X.beginPath();
  X.moveTo(p[0] + pts[0][0], p[1] + pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const q = pts[i];
    q.length > 2
      ? X.quadraticCurveTo(p[0] + q[0], p[1] + q[1], p[0] + q[2], p[1] + q[3])
      : X.lineTo(p[0] + q[0], p[1] + q[1]);
  }
  X.closePath();
  X.fill();
  X.stroke();
};
function kist(x, y, L, w = 40, d = 24, h = 13, c = '#6b452b', m = '#a98a4a') {
  // a real chest: planks, a rounded lid, iron bands and a lock
  const x0 = x - w / 2,
    y0 = y - d / 2,
    P = (a, b, z) => iso(x0 + a, y0 + b, z),
    arc = t => [d / 2 + (Math.cos(t) * d) / 2, h + Math.sin(t) * d * 0.42];
  prism(x0, y0, w, d, 0, h, c, L);
  X.lineWidth = 0.8;
  X.strokeStyle = tint('#2a1910', L);
  for (const z of [h * 0.35, h * 0.7]) {
    X.beginPath();
    X.moveTo(...P(0, d, z));
    X.lineTo(...P(w, d, z));
    X.lineTo(...P(w, 0, z));
    X.stroke();
  }
  const N = 9,
    strip = (a0, a1, col, o = 0) => {
      for (let i = N - 1; i >= 0; i--) {
        const [b0, z0] = arc((i / N) * 3.1416),
          [b1, z1] = arc(((i + 1) / N) * 3.1416),
          k = 0.72 + 0.5 * Math.sin(((i + 0.5) / N) * 3.1416 * 0.9 + 0.25);
        flatQuad([P(a0, b0, z0 + o), P(a1, b0, z0 + o), P(a1, b1, z1 + o), P(a0, b1, z1 + o)], col, L, k);
      }
    };
  strip(0, w, c);
  X.fillStyle = tint(c, L, 0.5);
  X.beginPath();
  for (let i = 0; i <= N; i++) {
    const [b, z] = arc((i / N) * 3.1416);
    i ? X.lineTo(...P(w, b, z)) : X.moveTo(...P(w, b, z));
  }
  X.closePath();
  X.fill();
  X.strokeStyle = tint('#2a1910', L);
  X.stroke();
  X.lineWidth = 0.7;
  for (const t of [0.7, 1.25, 1.8]) {
    const [b, z] = arc(t);
    X.beginPath();
    X.moveTo(...P(0, b, z));
    X.lineTo(...P(w, b, z));
    X.stroke();
  }
  for (const a of [4, w - 8]) {
    strip(a, a + 4, m, 0.5);
    flatQuad([P(a, d + 0.4, 0), P(a + 4, d + 0.4, 0), P(a + 4, d + 0.4, h), P(a, d + 0.4, h)], m, L, 0.85);
  }
  flatQuad([P(0, d + 0.3, h - 1), P(w, d + 0.3, h - 1), P(w, d + 0.3, h + 1), P(0, d + 0.3, h + 1)], '#2a1910', L);
  flatQuad(
    [
      P(w / 2 - 4, d + 0.8, h - 6),
      P(w / 2 + 4, d + 0.8, h - 6),
      P(w / 2 + 4, d + 0.8, h + 3),
      P(w / 2 - 4, d + 0.8, h + 3)
    ],
    '#d9b25b',
    L,
    1.05
  );
  const k = P(w / 2, d + 1, h - 2);
  X.fillStyle = tint('#1a0f0a', L);
  X.beginPath();
  X.arc(k[0], k[1], 1.5, 0, 7);
  X.fill();
  X.fillRect(k[0] - 0.6, k[1], 1.2, 3);
  const g = P(w + 0.4, d / 2, h * 0.62);
  X.strokeStyle = tint(m, L);
  X.lineWidth = 1.8;
  X.beginPath();
  X.ellipse(g[0], g[1], 3, 3.4, 0, 0, 3.4);
  X.stroke();
}
function drawHide(o, band) {
  // band: the color of a marked stash
  const id = 'h' + o.id + (band || '');
  if (!LITO) return still(id, o.x, o.y, 44, 48, 26, () => drawHide(o, band));
  const L = lit(o.x, o.y + 10).map(v => v * 1.25 + 0.09),
    p = iso(o.x, o.y),
    x = o.x,
    y = o.y,
    k = hideOf(o),
    tag = band && L.map(v => v + 0.25);
  if ((k === 0 || k === 5) && cast(k ? 'duf' : 'bpk', x, y, L)) {
    if (tag) {
      X.fillStyle = tint(band, tag);
      X.save();
      X.translate(p[0] + (k ? 1 : 0), p[1] - (k ? 6 : 9));
      X.rotate(k ? 0.42 : 0.05);
      X.fillRect(-4.5, -2.5, 9, 5);
      X.restore();
    }
    return;
  }
  X.fillStyle = 'rgba(5,4,6,.45)';
  X.beginPath();
  X.ellipse(p[0], p[1] + 2, 20, 9, 0, 0, 7);
  X.fill();
  if (k === 0) {
    blob(
      p,
      [
        [-11, 3],
        [-14, -14, -8, -22],
        [0, -29, 8, -22],
        [14, -14, 11, 3],
        [0, 9, -11, 3]
      ],
      '#5d6340',
      L
    );
    blob(
      p,
      [
        [-9, -13],
        [-9, -24, 0, -25],
        [9, -24, 9, -13],
        [0, -9, -9, -13]
      ],
      '#6f754d',
      L,
      1.05
    );
    blob(
      p,
      [
        [-7, 3],
        [-8, -8, -6, -8],
        [0, -6, 6, -8],
        [8, -8, 7, 3],
        [0, 6, -7, 3]
      ],
      '#525839',
      L
    );
    X.strokeStyle = tint('#2e2a1c', L);
    X.lineWidth = 2;
    X.beginPath();
    X.moveTo(p[0] - 4, p[1] - 23);
    X.lineTo(p[0] - 4, p[1] - 7);
    X.moveTo(p[0] + 4, p[1] - 23);
    X.lineTo(p[0] + 4, p[1] - 7);
    X.stroke();
    X.beginPath();
    X.moveTo(p[0] - 11, p[1] - 4);
    X.quadraticCurveTo(p[0] - 22, p[1] + 3, p[0] - 16, p[1] + 7);
    X.stroke();
    X.strokeStyle = tint('#8a5a38', L);
    X.lineWidth = 5;
    X.lineCap = 'round';
    X.beginPath();
    X.moveTo(p[0] - 8, p[1] - 27);
    X.lineTo(p[0] + 8, p[1] - 27);
    X.stroke();
    if (tag) {
      X.fillStyle = tint(band, tag);
      X.fillRect(p[0] - 5, p[1] - 4, 10, 5);
    }
  } else if (k === 1) {
    kist(x, y, L, 34, 20, 11, '#5f4129', '#6d6a64');
    if (tag)
      flatQuad(
        [iso(x - 6, y + 10.9, 3), iso(x + 6, y + 10.9, 3), iso(x + 6, y + 10.9, 7), iso(x - 6, y + 10.9, 7)],
        band,
        tag
      );
  } else if (k === 2) {
    prism(x - 14, y - 11, 28, 22, 0, 15, '#7d5f43', L);
    X.strokeStyle = tint('#2f2016', L);
    X.lineWidth = 0.8;
    for (const z of [5, 10]) {
      X.beginPath();
      X.moveTo(...iso(x - 14, y + 11, z));
      X.lineTo(...iso(x + 14, y + 11, z));
      X.lineTo(...iso(x + 14, y - 11, z));
      X.stroke();
    }
    prism(x - 16, y - 8, 28, 22, 15, 17, '#96744f', L);
    flatQuad(
      [
        iso(x + 12.5, y - 10.5, 15.4),
        iso(x + 14, y - 10.5, 15.4),
        iso(x + 14, y + 10, 15.4),
        iso(x + 12.5, y + 10, 15.4)
      ],
      '#0c0908',
      L
    );
    if (tag)
      flatQuad(
        [iso(x - 7, y + 11.4, 4), iso(x + 7, y + 11.4, 4), iso(x + 7, y + 11.4, 10), iso(x - 7, y + 11.4, 10)],
        band,
        tag
      );
  } else if (k === 3) {
    const g = X.createLinearGradient(p[0] - 14, 0, p[0] + 14, 0);
    g.addColorStop(0, tint('#7a6248', L, 1.15));
    g.addColorStop(1, tint('#3f3024', L));
    X.fillStyle = g;
    X.strokeStyle = tint('#1f1610', L);
    X.lineWidth = 1;
    X.beginPath();
    X.moveTo(p[0] - 19, p[1] + 5);
    X.quadraticCurveTo(p[0] - 11, p[1], p[0] - 11, p[1] - 28);
    X.lineTo(p[0] - 6, p[1] - 34);
    X.lineTo(p[0] - 2, p[1] - 27);
    X.lineTo(p[0] + 4, p[1] - 38);
    X.lineTo(p[0] + 11, p[1] - 27);
    X.quadraticCurveTo(p[0] + 11, p[1], p[0] + 20, p[1] + 4);
    X.quadraticCurveTo(p[0] + 8, p[1] + 4, p[0] + 4, p[1] + 10);
    X.quadraticCurveTo(p[0], p[1] + 4, p[0] - 7, p[1] + 9);
    X.quadraticCurveTo(p[0] - 9, p[1] + 4, p[0] - 19, p[1] + 5);
    X.fill();
    X.stroke();
    X.strokeStyle = tint('#2f2319', L);
    for (const a of [-8, -5, 7, 9]) {
      X.beginPath();
      X.moveTo(p[0] + a, p[1] - 24);
      X.quadraticCurveTo(p[0] + a - 1.5, p[1] - 12, p[0] + a, p[1]);
      X.stroke();
    }
    X.fillStyle = '#080506';
    X.beginPath();
    X.ellipse(p[0] + 1, p[1] - 9, 5.5, 9, 0.08, 0, 7);
    X.fill();
    X.fillStyle = tint('#8a7a58', L);
    X.beginPath();
    X.ellipse(p[0] + 1, p[1] - 3, 4.4, 3.4, 0, 0, 7);
    X.fill();
    X.fillStyle = tint('#5d6b3c', L);
    for (const [a, b] of [
      [-14, 3],
      [12, 3],
      [-9, -20]
    ]) {
      X.beginPath();
      X.ellipse(p[0] + a, p[1] + b, 4, 2, 0.3, 0, 7);
      X.fill();
    }
    if (tag) {
      X.strokeStyle = tint(band, tag);
      X.lineWidth = 4;
      X.beginPath();
      X.moveTo(p[0] - 11, p[1] - 21);
      X.quadraticCurveTo(p[0], p[1] - 17, p[0] + 11, p[1] - 21);
      X.stroke();
    }
  } else if (k === 4) {
    tire(p[0] - 10, p[1] - 1, L);
    tire(p[0] + 11, p[1] + 3, L);
    tire(p[0] - 9, p[1] - 6, L);
    tire(p[0] + 10, p[1] - 2, L);
    tire(p[0], p[1] - 10, L, 12, 6);
    if (tag) {
      X.strokeStyle = tint(band, tag);
      X.lineWidth = 3;
      X.beginPath();
      X.ellipse(p[0], p[1] - 14, 12, 6.2, 0, 0.2, 2.9);
      X.stroke();
    }
  } else {
    blob(
      p,
      [
        [-19, 0],
        [-21, -13, -13, -14],
        [0, -18, 14, -11],
        [21, -8, 19, 4],
        [10, 10, -3, 7],
        [-15, 6, -19, 0]
      ],
      '#3f4a52',
      L
    );
    X.strokeStyle = tint('#22272b', L);
    X.lineWidth = 2.4;
    for (const a of [-9, 8]) {
      X.beginPath();
      X.moveTo(p[0] + a, p[1] - 14);
      X.quadraticCurveTo(p[0] + a + 3, p[1] - 4, p[0] + a - 1, p[1] + 7);
      X.stroke();
    }
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(p[0] - 8, p[1] - 14);
    X.quadraticCurveTo(p[0] + 1, p[1] - 28, p[0] + 9, p[1] - 12);
    X.stroke();
    X.strokeStyle = tint('#c9bda6', L);
    X.lineWidth = 1;
    X.beginPath();
    X.moveTo(p[0] - 14, p[1] - 11);
    X.quadraticCurveTo(p[0], p[1] - 14, p[0] + 15, p[1] - 7);
    X.stroke();
    if (tag) {
      X.fillStyle = tint(band, tag);
      X.fillRect(p[0] - 5, p[1] - 8, 11, 6);
    }
  }
}

/* ---------- reaching for it ---------- */
function yardInit() {
  G.cars ??= {};
  G.metal ??= {};
  G.med ??= {};
  G.medDay ??= {};
  scatterScrap(G.cs);
  NEAR.t = -9;
}
function yardInteract(t) {
  if (G.in) return;
  const N = closeBy();
  for (const c of N.v)
    if (Math.abs(c.x - G.x) < 90 && Math.abs(c.y - G.y) < 80 && G.cars[c.id] === undefined)
      t(clamp(G.x, c.s.x, c.s.x + c.s.w), clamp(G.y, c.s.y, c.s.y + c.s.h), { t: 'car', q: c, l: 'Search car' }, -22);
  for (const c of N.m)
    if (Math.abs(c.x - G.x) < 70 && Math.abs(c.y - G.y) < 70 && G.metal[c.id] === undefined)
      t(c.x, c.y, { t: 'metal', q: c, l: 'Gather scrap' });
}
let yardT = 0;
function yardTick(dt) {
  crewTick(dt);
  yardT -= dt;
  if (yardT < 0) {
    yardT = 5;
    for (const [M, d, src] of [
      [G.metal, 2, SCRAPS],
      [G.cars, 5, CARS]
    ])
      for (const k in M) if (G.day - M[k] >= d && src[k] && hyp(src[k].x - G.x, src[k].y - G.y) > 900) delete M[k];
  }
}
const yardDraw = hookable(function yardDraw(Q, vis) {
  if (G.in) return;
  for (const t of closeBy().m)
    if (G.metal[t.id] === undefined && vis(t.x, t.y)) Q.push([t.x + t.y - 8, 7, () => drawScrap(t), undefined, t]);
});

/* ---------- sleep, and the medic's shelf ---------- */
const TIRED = 15,
  tired = () => G.rest <= TIRED;
ITEMS.pills = {
  name: 'Sleeping pills',
  kg: 0.02,
  val: 95,
  t: 'med',
  d: 'Makes you tired enough to sleep. Your aim suffers until you do.',
  drowsy: 8
};
USET.pills = 1.4;
VERB.pills = 'Taking a sleeping pill';
MATK.pills = 'pills';
ART.pills = () =>
  pa('M11 9h18v4H11z', '#d9d2c2') +
  pa('M9 13h22v22H9z', '#3f4f7a') +
  pa('M9 18h22v11H9z', '#e2d9c4') +
  pa('M23 20a5 5 0 11-4 7.500 4 4 0 004-7.500z', '#3f4f7a') +
  ln('M12 24h4M12 27h5', '#8a7c68', 1.4) +
  ci(33, 34, 3.4, '#c9d3e8') +
  ln('M31 34h4', '#7d8bb0', 1);
{
  const m0 = useMed;
  useMed = (d, k) => {
    if (!d.drowsy) return m0(d, k);
    if (tired()) {
      msg = 'You can barely stand already. Find a bed.';
      return false;
    }
    G.rest = d.drowsy;
    msg = 'Heavy eyelids. Find a bed.';
    return true;
  };
  const s0 = ACT.sleep;
  ACT.sleep = h => {
    if (!tired()) {
      msg = `You are not tired enough. Rest is ${Math.round(G.rest)}%, and you can sleep at ${TIRED}% or less.`;
      return;
    }
    s0(h);
  };
}
VIEW.bed = () => {
  const ok = tired();
  return `<h2>${view.f ? FACTIONS[view.f].name + ': bunks' : 'Your cot'}</h2><p>Sleeping restores rest, sets patches and heals you a little. You wake hungry and thirsty.</p><div class="parts"><div><span>Rest</span>${bar(G.rest, 100, condC(G.rest))}<small>${Math.round(G.rest)}%</small></div></div>${ok ? '' : `<p><b>You are not tired enough.</b> You can only sleep when rest is ${TIRED}% or less. A medic sells sleeping pills.</p>${count('pills') ? `<div class="acts">${btn('takepill', `Take a sleeping pill (${count('pills')})`)}</div>` : ''}`}<div class="acts">${[2, 4, 8].map(h => btn('sleep', `Sleep ${h} hours`, h, '', !ok, h === 8 && ok ? 'go' : '')).join('')}</div>`;
};
ACT.takepill = () => {
  if (take('pills')) {
    useMed(ITEMS.pills, 'pills');
    foley('pills', 1);
  }
};
function medStock(f) {
  if (G.medDay[f] === G.day) return G.med[f];
  G.medDay[f] = G.day;
  const L = (G.med[f] = []),
    hi = G.rep[f] > 25 ? 1 : 0,
    add = (k, n, lot = 1) => n > 0 && L.push({ k, n: n * lot, lot });
  add('pills', RI(2, 4));
  add('bandage', RI(5, 9));
  add('kit', RI(2, 5));
  add('dband', RI(2, 4));
  add('aspirin', RI(1, 2), 10);
  add('antib', RI(1, 2), 10);
  add('alcohol', RI(1, 3), 10);
  add('perox', RI(1, 2), 15);
  add('herb', RI(2, 5));
  add('flush', RI(2, 4));
  add('trauma', hi + (rnd() < 0.4 ? 1 : 0));
  add('water', 3);
  add('coffee', RI(1, 3));
  return L;
}
{
  const m0 = VIEW.medic;
  VIEW.medic = () => {
    const m = view.mode || 'treat';
    view.med = 1;
    return `${`<div class="ph">${emblem(view.f, 'emb side')}<h2>Medic</h2></div><p class="sum">${money(G.cash)}<span>${FACTIONS[view.f].name}</span></p><div class="seg">${[
      ['treat', 'Treatment'],
      ['buy', 'Buy'],
      ['sell', 'Sell']
    ]
      .map(([k, n]) => btn('mode', n, k, '', 0, m === k ? 'on' : ''))
      .join('')}</div>`}${m === 'treat' ? m0().replace(/<h2>.*?<\/h2>/, '') : VIEW.trade()}`;
  };
}

/* ---------- perception: how far you can sense and hear ---------- */
PERKS.per = [
  'Perception',
  'In shooting stance, sense enemies 7 m further off. Hear creatures and gunfire from further away.'
];
const senseR = () => 540 + perk('per') * 84,
  hearR = () => 750 + perk('per') * 55,
  shotR = () => 1000 + perk('per') * 80; // 12 to the metre
