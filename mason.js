// Slack Water: masonry. Brick, cut stone, iron and glass for the buildings you steer by, and the brick every other wall is made of.
// Each surface is laid once as a tile and then rolled over the walls, so a front costs a few fills instead of thousands of bricks.

/* ---------- the tiles: see-through wear over whatever color the wall is ---------- */
const MTS = 256, // a tile is this many street units across
  MTILE = lru(4),
  tileOf = k =>
    MTILE(k, () =>
      paint(MTS, MTS, FQ, g => {
        const r = seeded(k.length * 4421 + 97);
        for (let i = 0; i < 4; i++) r();
        (k === 'brick' ? layBrick : layStone)(g, r);
      })
    );
function layBrick(g, r) {
  // common bond: five courses of long bricks, then one of ends. Mortar is a shade lighter than dirt
  const H = 3.2;
  g.fillStyle = '#1a1512a8';
  g.fillRect(0, 0, MTS, MTS);
  g.fillStyle = '#8d827030';
  g.fillRect(0, 0, MTS, MTS);
  for (let j = 0; j < 80; j++) {
    const ends = j % 6 === 5,
      W_ = ends ? 4 : 8;
    for (let x = ends ? -2 : j % 2 ? -4 : 0; x < MTS; x += W_) {
      const q = x < 0 ? 0.5 : r(),
        y = j * H;
      g.clearRect(x + 0.35, y + 0.4, W_ - 0.7, H - 0.75);
      g.fillStyle =
        q < 0.07
          ? '#120c0c85' // burnt in the kiln
          : q < 0.3
            ? '#1a0f0c38'
            : q < 0.5
              ? '#00000014'
              : q < 0.74
                ? '#c08a6014'
                : q < 0.94
                  ? '#d8a07a26'
                  : '#b9a48a3c';
      g.fillRect(x + 0.35, y + 0.4, W_ - 0.7, H - 0.75);
      if (q > 0.965 || (q > 0.2 && q < 0.215)) {
        g.fillStyle = '#0c0808a0';
        g.fillRect(x + 1 + q * 2, y + 0.8, 2.6, 1.8);
      } // spalled
    }
  }
}
function layStone(g, r) {
  // ashlar, 32 by 12.8, each block drawn a little darker or lighter than the next
  const H = 12.8;
  for (let j = 0; j < 20; j++)
    for (let i = -1; i < 8; i++) {
      const x = i * 32 + (j % 2) * 16,
        y = j * H,
        q = i < 0 ? 0.5 : r();
      g.fillStyle =
        q < 0.28 ? '#0d0b0a30' : q < 0.5 ? '#3a2e2018' : q < 0.72 ? '#00000000' : q < 0.9 ? '#e6dcc414' : '#5c482c2c';
      g.fillRect(x, y, 32, H);
      for (let k = 0; k < 5; k++) {
        g.fillStyle = r() < 0.6 ? '#0a08081c' : '#efe6d012';
        g.fillRect(x + r() * 28, y + 1 + r() * 9, 2 + r() * 7, 0.8 + r() * 1.6);
      }
      g.fillStyle = '#efe6d01e';
      g.fillRect(x + 0.6, y + 0.6, 31, 0.7);
      g.fillStyle = '#0a080872';
      g.fillRect(x, y + H - 0.6, 32, 0.7);
      g.fillRect(x + 31.5, y, 0.6, H);
    }
}
function roll(g, k, x, y, w, h, c, ox = 0, oy = 0) {
  // a color, then the tile over it
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
  const p = g.createPattern(tileOf(k), 'repeat');
  p.setTransform(new DOMMatrix([1 / FQ, 0, 0, 1 / FQ, x + ox, y + oy]));
  g.fillStyle = p;
  g.fillRect(x, y, w, h);
}
let SPAN = null; // the stretch of a long front being painted: what falls outside it is skipped
const unseen = (x, w) => SPAN && (x > SPAN[1] || x + w < SPAN[0]),
  box_ = (g, x, y, w, h, c) => {
    if (unseen(x, w)) return;
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  },
  stain = (g, x, y, a, b, c) => unseen(x - a, a * 2) || softB(g, x, y, a, b, c),
  fall_ = (g, x, y, w, h, a, b) => {
    if (unseen(x, w)) return;
    const q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    box_(g, x, y, w, h, q);
  };
// what runs down a wall: soot, lime, rust
function drips(g, r, w, h, n, C = ['#0b090966', '#0b090940', '#b8ad982a', '#6a3a1c38']) {
  for (let i = 0; i < n; i++) {
    const x = r() * w,
      y = r() * r() * h * 0.7,
      l = 12 + r() * h * 0.45,
      c = C[(r() * C.length) | 0];
    fall_(g, x, y, 0.8 + r() * 3.4, l, c, c.slice(0, 7) + '00');
  }
}
function brick(g, w, h, r, c) {
  roll(g, 'brick', 0, 0, w, h, mute(c, 0.94), -((r() * 32) | 0) * 8, -((r() * 13) | 0) * 19.2);
  // whole stretches weathered differently, and a patch somebody laid again with whatever brick there was
  for (let i = 0; i < 2 + (w * h) / 2600; i++)
    stain(
      g,
      r() * w,
      r() * h,
      12 + r() * 34,
      8 + r() * 26,
      ['#0a07073c', '#0a07072c', '#c4a07a20', '#5a5a4a24'][(r() * 4) | 0]
    );
  if (w > 60 && h > 60 && r() < 0.3) {
    const x = (((r() * (w - 40)) / 8) | 0) * 8,
      y = (((r() * (h - 40)) / 3.2) | 0) * 3.2;
    for (let j = 0; j < 7; j++) box_(g, x + ((j * 5) % 3) * 2, y + j * 3.2, 24 + ((j * 7) % 4) * 3, 2.7, '#a9917a24');
  }
}

/* ---------- openings ---------- */
const hole = (g, x, y, w, h, rise) => {
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, y + rise);
  if (rise) g.ellipse(x + w / 2, y + rise, w / 2, rise, 0, 3.1416, 6.2832);
  else g.lineTo(x + w, y);
  g.lineTo(x + w, y + h);
  g.closePath();
};
function sash(
  g,
  r,
  x,
  y,
  w,
  h,
  { rise = 0, n = 2, m = 4, sill = '#8f8778', bar = '#3b3833', trim, boards = 0.1 } = {}
) {
  // a window set back in its wall: dark room, old uneven glass, steel bars, a stained sill
  r = seeded(((r() * 1e6) | 0) + 1);
  if (unseen(x - 5, w + 10)) return;
  if (trim) {
    hole(g, x - 2.6, y - 2.6, w + 5.2, h + 2.6, rise && rise + 2.6);
    g.fillStyle = trim;
    g.fill();
    g.strokeStyle = '#0a080855';
    g.lineWidth = 0.6;
    g.stroke();
    if (rise) {
      g.beginPath();
      for (let i = 1; i < 8; i++) {
        const a = 3.1416 + i * 0.3927,
          c = x + w / 2,
          d = y + rise;
        g.moveTo(c + (Math.cos(a) * w) / 2, d + Math.sin(a) * rise);
        g.lineTo(c + Math.cos(a) * (w / 2 + 2.6), d + Math.sin(a) * (rise + 2.6));
      }
      g.stroke();
    }
  }
  g.save();
  hole(g, x, y, w, h, rise);
  g.clip();
  fall_(g, x, y, w, h, '#0a0a0c', '#15130f');
  if (r() < boards) {
    for (let j = 1; j < h; j += 5.4) {
      const k = 0.55 + r() * 0.5;
      box_(g, x, y + j, w, 4.9, mute('#6a5742', k, 0.6));
      box_(g, x, y + j + 4.2, w, 0.7, '#0008');
      if (r() < 0.14) box_(g, x + r() * w * 0.5, y + j, w * 0.5, 4.9, '#0a090a');
    }
  } else {
    const a = w / n,
      b = h / m,
      sky = 0.5 + r() * 0.5;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const q = r(),
          u = x + i * a,
          v = y + j * b;
        if (q < 0.13) continue; // no pane left
        g.globalAlpha = sky * (0.55 + r() * 0.45);
        box_(g, u, v, a, b, q < 0.45 ? '#20292c' : q < 0.8 ? '#2a3538' : '#39423f');
        g.globalAlpha = 1;
        if (q > 0.9) {
          g.fillStyle = '#09090bd8';
          g.beginPath();
          g.moveTo(u + a * 0.2, v);
          g.lineTo(u + a * 0.75, v + b * 0.2);
          g.lineTo(u + a * 0.55, v + b * 0.55);
          g.lineTo(u + a * 0.9, v + b);
          g.lineTo(u + a * 0.15, v + b * 0.7);
          g.fill();
        }
      }
    fall_(g, x, y, w, h * 0.5, '#8fa0a022', '#8fa0a000');
    for (let i = 0; i <= n; i++) box_(g, x + i * a - 0.5, y, 1, h, bar);
    for (let j = 1; j <= m; j++) box_(g, x, y + j * b - 0.45, w, 0.9, bar);
  }
  // the wall is thick: its edge hides the top and the left of the glass
  fall_(g, x, y, w, 6, '#040304d8', '#04030400');
  box_(g, x, y, 1.8, h, '#040304b8');
  g.restore();
  box_(g, x - 2, y + h, w + 4, 2.4, sill);
  box_(g, x - 2, y + h, w + 4, 0.6, '#efe4cc38');
  fall_(g, x - 2, y + h + 2.4, w + 4, 3, '#05040490', '#05040400');
  for (let i = 0; i < 3; i++)
    fall_(g, x - 1 + r() * w, y + h + 2.4, 1 + r() * 2, 7 + r() * 15, '#0907076a', '#09070700');
}
function band(g, x, y, w, h, c, teeth) {
  // a projecting course of stone: lit on top, its shadow on the wall below
  roll(g, 'stone', x, y, w, h, c, 7, 0);
  box_(g, x, y, w, 0.8, '#f2e8d240');
  box_(g, x, y + h - 0.8, w, 0.8, '#05040488');
  if (teeth) for (let u = x + 1; u < x + w; u += 5) box_(g, u, y + h - 3.4, 2.4, 3, '#05040478');
  fall_(g, x, y + h, w, h * 0.7 + 2, '#050404a0', '#05040400');
}
const foot = (g, w, h, d = 30) => {
  // wet and dirt climbing from the sidewalk
  fall_(g, 0, h - d, w, d, '#0a080800', '#0a0808b0');
  box_(g, 0, h - 5, w, 5, '#2c34222e');
};

/* ---------- the fronts ---------- */
const LIMEST = '#78736a';
function stoneFront(g, r, T, h) {
  roll(g, 'stone', 0, 0, T, h, LIMEST);
  for (let i = 0; i < T / 12; i++)
    stain(
      g,
      r() * T,
      r() * h,
      10 + r() * 30,
      8 + r() * 30,
      ['#0b0a0a40', '#0b0a0a30', '#5a482c28', '#d8ccb01c'][(r() * 4) | 0]
    );
  const n = Math.max(1, Math.round(T / 36)),
    c = T / n;
  for (let i = 0; i < n; i++) {
    const x = c * (i + 0.5) - 9;
    sash(g, r, x, 30, 18, 44, { rise: 9, n: 2, m: 5, trim: '#8a8478' });
    sash(g, r, x, h - 66, 18, 30, { n: 2, m: 3, trim: '#827c70' });
    // a sunk panel between the floors
    box_(g, x, 80, 18, 7, '#0504042c');
    box_(g, x, 80, 18, 0.7, '#05040466');
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(T - 6, Math.max(0, c * i - 3));
    box_(g, x, 17, 6, h - 43, '#efe4cc12');
    box_(g, x + 5.4, 17, 1, h - 43, '#05040470');
    box_(g, x - 1, 17, 8, 4, '#948d80');
    box_(g, x - 1, 21, 8, 0.8, '#05040488');
  }
  // the basement course is cut rough
  roll(g, 'stone', 0, h - 27, T, 27, '#625d55', 11, 0);
  for (let y = h - 27; y < h; y += 12.8) box_(g, 0, y, T, 1.4, '#05040480');
  band(g, 0, h - 31, T, 4, '#857f73');
  band(g, 0, 0, T, 13, '#817b70', 1);
}
function spireFront(g, r, T, h) {
  roll(g, 'stone', 0, 0, T, h, '#736e65');
  for (let i = 0; i < 9; i++)
    stain(g, r() * T, r() * h, 12 + r() * 16, 10 + r() * 34, r() < 0.7 ? '#0b0a0a48' : '#5a482c30');
  for (const x of [0, T - 7]) {
    box_(g, x, 10, 7, h, '#efe4cc14');
    box_(g, x ? x - 1 : 7, 10, 1.1, h, '#05040480');
  }
  // the belfry has slats, not glass
  const x = T / 2;
  hole(g, x - 8.6, 20, 17.2, 37, 11);
  g.fillStyle = '#857f73';
  g.fill();
  hole(g, x - 6, 23, 12, 34, 9);
  g.fillStyle = '#08070a';
  g.fill();
  for (let y = 32; y < 56; y += 4) {
    box_(g, x - 6, y, 12, 1.9, '#4a453d');
    box_(g, x - 6, y, 12, 0.5, '#8a82742e');
  }
  sash(g, r, x - 5, 74, 10, 30, { rise: 8, n: 2, m: 4, trim: '#857f73', boards: 0 });
  band(g, 0, 62, T, 4, '#857f73');
  band(g, 0, 112, T, 4, '#857f73');
  hole(g, x - 13, h - 46, 26, 46, 15);
  g.fillStyle = '#857f73';
  g.fill();
  doors(g, r, x - 10, h - 42, 20, 42, 12, '#3f3024');
  band(g, 0, 0, T, 8, '#817b70', 1);
}
function doors(g, r, x, y, w, h, rise, c) {
  // a pair of plank doors on iron straps
  g.save();
  hole(g, x, y, w, h, rise);
  g.clip();
  box_(g, x, y, w, h, c);
  for (let u = x; u < x + w; u += 2.6) {
    box_(g, u, y, 0.5, h, '#05040499');
    if (r() < 0.5) box_(g, u, y, 2.6, h, '#05040430');
  }
  box_(g, x + w / 2 - 0.6, y, 1.2, h, '#050404');
  for (const k of [0.34, 0.74]) box_(g, x, y + h * k, w, 1.5, '#121110');
  fall_(g, x, y, w, 7, '#050404d0', '#05040400');
  box_(g, x, y, 1.6, h, '#050404a0');
  fall_(g, x, y + h - 12, w, 12, '#2e2a2000', '#2e2a20a0');
  g.restore();
}
function campusFront(g, r, T, h) {
  brick(g, T, h, r, '#74432f');
  const n = Math.max(1, Math.round(T / 29)),
    c = T / n;
  for (let i = 0; i < n; i++)
    for (let y = 21; y < h - 44; y += 41) {
      const x = c * (i + 0.5) - 8;
      box_(g, x - 2, y - 6, 20, 6, '#8d8576');
      box_(g, x + 6, y - 7, 4, 7, '#a0977f');
      box_(g, x - 2, y - 0.8, 20, 0.8, '#05040480');
      sash(g, r, x, y, 16, 27, { n: 2, m: 4, sill: '#8d8576', bar: '#57544c' });
    }
  // stone corners, long and short
  for (const e of [0, T])
    for (let y = 10, i = 0; y < h - 24; y += 6.4, i++) {
      const w = i % 2 ? 6 : 10;
      box_(g, e ? T - w : 0, y, w, 5.9, mute('#8a8272', 0.86 + r() * 0.2));
    }
  roll(g, 'stone', 0, h - 23, T, 23, '#6b665c', 4, 0);
  band(g, 0, h - 26, T, 4, '#857d6e');
  band(g, 0, 57, T, 3, '#857d6e');
  // a copper gutter, gone green, bleeding down the brick
  fall_(g, 0, 0, T, 8, '#6a8375', '#33473f');
  for (let x = 0; x < T; x += 14 + r() * 9) box_(g, x, 0, 0.7, 8, '#0c141080');
  fall_(g, 0, 8, T, 7, '#050404b0', '#05040400');
  drips(g, r, T, h * 0.6, T / 9, ['#5f85743c', '#4f756430', '#0b090950']);
}
const PAINTED = ['PROCTOR’S', 'VAUDEVILLE', '& PHOTOPLAYS'];
function theatreFront(g, r, T, h, face) {
  if (face) {
    // the side nobody was meant to look at: plain brick, a sign painted long ago, windows blocked up
    brick(g, T, h, r, '#5f3c31');
    for (let i = 0; i < 5; i++) {
      const x = 14 + (i * (T - 44)) / 4,
        y = 92 - (i % 2) * 2;
      if (i % 2) {
        box_(g, x, y - 22, 15, 22, '#1a131166');
        roll(g, 'brick', x + 1, y - 21, 13, 21, mute('#77604e', 0.8), 3, 1);
        box_(g, x + 1, y - 21, 13, 1.4, '#050404a0');
        box_(g, x - 1, y, 17, 2, '#7d7464');
      } else sash(g, r, x, y - 22, 14, 22, { n: 2, m: 3, boards: 0.5 });
    }
    g.save();
    g.globalAlpha = 0.34;
    box_(g, 20, 15, T - 44, 46, '#15191c');
    g.fillStyle = '#c9bda0';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    PAINTED.forEach((t, i) => {
      g.font = `700 ${[17, 11, 8][i]}px Rokkitt, serif`;
      g.fillText(t, T / 2 - 2, [25, 40, 53][i], T - 56);
    });
    g.restore();
    // and the brick coming back through the paint
    for (let i = 0; i < 90; i++)
      box_(g, 20 + r() * (T - 50), 15 + ((r() * 14) | 0) * 3.2, 4 + r() * 11, 2.6, '#5a392ea0');
    drips(g, r, T, h, T / 7);
    box_(g, 0, 0, T, 4, '#6d6558');
    fall_(g, 0, 4, T, 6, '#050404a0', '#05040400');
    return;
  }
  // the street front: glazed tile that used to be cream
  roll(g, 'stone', 0, 0, T, h, '#877b66');
  for (let i = 0; i < 26; i++)
    stain(
      g,
      r() * T,
      r() * h,
      10 + r() * 26,
      8 + r() * 26,
      ['#0b0a0a50', '#0b0a0a38', '#4a3a2434', '#d8ccb01a'][(r() * 4) | 0]
    );
  const n = 7,
    c = T / n;
  for (let i = 0; i < n; i++) {
    const x = c * (i + 0.5),
      mid = i === 3;
    for (const d of mid ? [-15, -4.5, 6] : [-11.5, 1.5])
      sash(g, r, x + d, 24, mid ? 9 : 10, 28, { rise: 4, n: 1, m: 3, sill: '#9a8e78', bar: '#2c2622', boards: 0.06 });
    for (const d of mid ? [-15, -4.5, 6] : [-11.5, 1.5])
      sash(g, r, x + d, 60, mid ? 9 : 10, 15, { n: 1, m: 2, sill: '#9a8e78', bar: '#2c2622' });
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(T - 7, Math.max(0, c * i - 3.5));
    box_(g, x, 14, 7, 66, '#efe2c414');
    for (const d of [1.6, 3.4, 5.2]) box_(g, x + d, 20, 0.6, 56, '#05040455');
    box_(g, x + 6.6, 14, 1, 66, '#05040480');
    box_(g, x - 1, 14, 9, 4, '#9c907a');
    box_(g, x - 1, 76, 9, 3, '#9c907a');
  }
  for (let i = 0; i < 9; i++) {
    // tiles that have let go of the wall
    const x = r() * T,
      y = 14 + r() * 62;
    roll(g, 'brick', x, y, 5 + r() * 9, 4 + r() * 7, mute('#5f3c31', 0.8), 0, 0);
    box_(g, x, y, 9, 0.9, '#050404a0');
  }
  band(g, 0, 79, T, 5, '#8f836d');
  // at the sidewalk: poster cases, a ticket window, five pairs of doors
  box_(g, 0, 84, T, h - 84, '#191513');
  for (let i = 0; i < 5; i++) {
    const x = 62 + i * 34;
    box_(g, x - 1.5, 90, 29, h - 90, '#4d4230');
    for (const d of [0, 13.4]) {
      fall_(g, x + d, 92, 12.6, h - 96, '#0b0c0e', '#1a1a18');
      box_(g, x + d, 92, 12.6, 9, r() < 0.5 ? '#2a3436' : '#0b0b0d');
      box_(g, x + d, 101, 12.6, 1, '#57492f');
      box_(g, x + d + (d ? 1 : 10.6), 110, 1, 9, '#8a7444');
      if (r() < 0.45) {
        box_(g, x + d, 105 + r() * 4, 12.6, 5, '#57452f');
        box_(g, x + d, 114 + r() * 3, 12.6, 5, '#4a3a28');
      }
    }
  }
  for (const x of [8, 33, 236, 262]) {
    box_(g, x, 90, 20, 30, '#54472f');
    box_(g, x + 1.6, 91.6, 16.8, 26.8, '#0d0d0e');
    box_(g, x + 3, 93, 14, 24, ['#5c4f3a', '#4a3430', '#3b4442', '#564a38'][(x / 9) & 3]);
    box_(g, x + 4.5, 96, 11, 3, '#0d0b0b90');
    box_(g, x + 5, 101, 7, 10, '#0d0b0b60');
    g.fillStyle = '#0d0d0e';
    g.beginPath();
    g.moveTo(x + 17, 93);
    g.lineTo(x + 9 + r() * 5, 93);
    g.lineTo(x + 17, 106 + r() * 8);
    g.fill();
    box_(g, x + 1.6, 91.6, 16.8, 3, '#050404a0');
  }
  band(g, 0, 0, T, 11, '#8b7f69', 1);
  drips(g, r, T, h * 0.8, T / 8);
}
function hallFront(g, r, w, h, face, glow) {
  // the hall on the hill: a cedar hull behind a wall of glass
  fall_(g, 0, 0, w, h, '#11181b', '#0b0e10');
  const cx = w * (face ? 0.42 : 0.55);
  g.save();
  g.beginPath();
  g.moveTo(cx - w * 0.37, h * 0.16);
  g.bezierCurveTo(cx - w * 0.43, h * 0.62, cx - w * 0.2, h * 0.86, cx, h * 0.87);
  g.bezierCurveTo(cx + w * 0.2, h * 0.86, cx + w * 0.43, h * 0.62, cx + w * 0.37, h * 0.16);
  g.closePath();
  g.clip();
  box_(g, 0, 0, w, h, '#5b402c');
  // strips of cedar, each its own brown, following the belly of the hull
  const cedar = ['#3a281c', '#4c3525', '#694a31', '#7a583a'].map(c => [c, new Path2D()]);
  for (let j = 0, y = h * 0.1; y < h * 0.95; y += 3.1, j++) {
    const d = 16 * Math.min(1, j / 20),
      f = u => y + d * (1 - ((u - cx) / (w * 0.5)) ** 2);
    for (let x = -r() * 50; x < w;) {
      const l = 24 + r() * 50,
        q = r(),
        p = cedar[q < 0.3 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3][1];
      p.moveTo(x, f(x));
      p.lineTo(x + l - 0.6, f(x + l));
      x += l;
    }
  }
  g.lineWidth = 2.5;
  for (const [c, p] of cedar) {
    g.strokeStyle = c;
    g.stroke(p);
  }
  const q = g.createRadialGradient(cx - w * 0.08, h * 0.3, h * 0.05, cx, h * 0.4, w * 0.44);
  q.addColorStop(0, '#f0c89018');
  q.addColorStop(0.5, '#08060530');
  q.addColorStop(1, '#080605d8');
  box_(g, 0, 0, w, h, q);
  fall_(g, 0, h * 0.5, w, h * 0.4, '#08060500', '#080605b8');
  g.restore();
  glow.push([cx - w * 0.3, h * 0.2, w * 0.6, h * 0.5]);
  for (let y = h * 0.3; y < h - 50; y += 44) {
    box_(g, 0, y, w, 4.4, '#0b0e10d8');
    box_(g, 0, y, w, 0.8, '#8d9a9a30');
  }
  // no two panes hold the sky the same way
  const a = 19.4,
    b = 23;
  for (let x = 0; x < w; x += a)
    for (let y = 8; y < h; y += b) {
      const u = r();
      box_(g, x, y, a, b, u < 0.35 ? '#05080a40' : u < 0.7 ? '#7d959a14' : u < 0.93 ? '#8fa6aa22' : '#9db0b03a');
      if (u < 0.075) {
        g.fillStyle = '#060709ea';
        g.beginPath();
        g.moveTo(x + 1, y + 1);
        g.lineTo(x + a * (0.5 + r() * 0.5), y + 1);
        g.lineTo(x + a * 0.62, y + b * (0.2 + r() * 0.2));
        g.lineTo(x + a * 0.95, y + b * (0.5 + r() * 0.3));
        g.lineTo(x + a * 0.5, y + b * 0.6);
        g.lineTo(x + a * 0.36, y + b * (0.7 + r() * 0.3));
        g.lineTo(x + a * 0.2, y + b * 0.52);
        g.lineTo(x + 1, y + b * 0.66);
        g.fill();
      } else if (u > 0.955) box_(g, x, y, a, b, '#4f463ad0'); // plywood
    }
  fall_(g, 0, 8, w, h * 0.45, '#93a8ac24', '#93a8ac00');
  for (let x = 0; x <= w; x += a) {
    box_(g, x - 0.9, 8, 1.8, h, '#3c4243');
    box_(g, x - 0.9, 8, 0.6, h, '#8c959440');
    box_(g, x + 0.9, 8, 1.2, h, '#05060788');
  }
  for (let y = 8; y < h; y += b) {
    box_(g, 0, y - 0.5, w, 1.1, '#3c4243');
    box_(g, 0, y + 0.6, w, 0.9, '#05060788');
  }
  drips(g, r, w, h, w / 8, ['#0b090950', '#a8a89a1c', '#5a46302c']);
  foot(g, w, h, 40);
  box_(g, 0, 0, w, 8, '#6c7170');
  for (let x = 0; x < w; x += 38.8) box_(g, x, 0, 0.8, 8, '#05040470');
  box_(g, 0, 0, w, 0.8, '#d8dcd650');
  fall_(g, 0, 8, w, 5, '#050404b0', '#05040400');
}
function grandFace(sty, v, w, h, face, o = {}) {
  // one piece of a long front. The whole front is laid out at once, so its windows and stains run on from piece to piece
  const n = (face ? o.nj : o.ni) || 1,
    i = face ? n - 1 - (o.j || 0) : o.i || 0;
  return facades(['gr', sty, v, w, h, face, n, i].join(), () => ({
    glow: [],
    c: paint(w, h, FQ, g => {
      const r = seeded(v * 977 + n * w * 13 + face * 7 + 5),
        T = w * n;
      for (let k = 0; k < 4; k++) r();
      g.save();
      g.translate(-w * i, 0);
      SPAN = [w * i, w * (i + 1)];
      ({ stone: stoneFront, spire: spireFront, rpi: campusFront, theatre: theatreFront })[sty](g, r, T, h, face);
      if (sty !== 'theatre') drips(g, r, T, h * 0.8, T / 8);
      foot(g, T, h);
      if (face) box_(g, 0, 0, T, h, '#07060862');
      SPAN = null;
      g.restore();
    })
  }));
}

function copperRoof(g, r, w, h, o) {
  // standing seams. No two sheets have weathered to the same green
  for (let x = 0; x < w; x += 12)
    for (let y = -r() * 50; y < h; y += 50) {
      box_(g, x, y, 12, 50, ['#3f564c', '#465d51', '#4d6457', '#3b4f48', '#54604e'][(r() * 5) | 0]);
      box_(g, x, y, 12, 0.9, '#0a100e70');
    }
  for (let i = 0; i < (w * h) / 420; i++)
    stain(
      g,
      r() * w,
      r() * h,
      5 + r() * 24,
      6 + r() * 30,
      ['#1c241f50', '#4f3e2c50', '#8fb0a01e', '#1c241f38'][(r() * 4) | 0]
    );
  for (let x = 0; x <= w; x += 12) {
    box_(g, x, 0, 1.5, h, '#6b8678');
    box_(g, x + 1.5, 0, 1.3, h, '#0a100e90');
  }
  for (let i = 0; i < w / 5; i++)
    fall_(g, r() * w, r() * h * 0.6, 1 + r() * 3, 14 + r() * 50, '#3a2c204c', '#3a2c2000');
  g.fillStyle = '#4b5d52';
  if (o.ex) g.fillRect(w - 5, 0, 5, h);
  if (o.ey) g.fillRect(0, h - 5, w, 5);
}
function hallRoof(g, r, w, h) {
  // pale membrane in wide strips, walked on, ponded, patched. The hull pushes up through the middle
  for (let y = 0; y < h; y += 24) {
    box_(g, 0, y, w, 24, mute('#6c6f6e', 0.92 + r() * 0.16));
    box_(g, 0, y, w, 1, '#0a0a0a70');
    for (let x = r() * 60; x < w; x += 60 + r() * 60) box_(g, x, y, 0.8, 24, '#0a0a0a50');
  }
  const ring = (k, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(w / 2, h / 2, w * 0.33 * k, h * 0.37 * k, 0, 0, 7);
    g.fill();
  };
  ring(1.05, '#0a0a0a60');
  ring(1, '#7b7f7d');
  ring(0.975, '#4b4846');
  g.save();
  g.beginPath();
  g.ellipse(w / 2, h / 2, w * 0.322, h * 0.361, 0, 0, 7);
  g.clip();
  for (let x = w * 0.16; x < w * 0.84; x += 11) {
    box_(g, x, 0, 11, h, ['#4f4a45', '#57504a', '#4a4644', '#5c5248'][(r() * 4) | 0]);
    box_(g, x, 0, 1.2, h, '#8a847a60');
    box_(g, x + 1.2, 0, 1, h, '#0a0a0a80');
  }
  const q = g.createLinearGradient(w * 0.2, h * 0.2, w * 0.8, h * 0.8);
  q.addColorStop(0, '#efe4cc20');
  q.addColorStop(0.5, '#0a0a0a00');
  q.addColorStop(1, '#0a0a0a90');
  box_(g, 0, 0, w, h, q);
  g.restore();
  for (let i = 0; i < 34; i++)
    stain(
      g,
      r() * w,
      r() * h,
      12 + r() * 46,
      6 + r() * 24,
      ['#14181a50', '#4a402e40', '#c9ccc61c', '#14181a38'][(r() * 4) | 0]
    );
  for (let i = 0; i < 7; i++) {
    const x = r() * (w - 30),
      y = r() * (h - 20);
    box_(g, x, y, 10 + r() * 22, 8 + r() * 12, r() < 0.5 ? '#4a4c4cb0' : '#85888690');
  }
  box_(g, w - 5, 0, 5, h, '#7a7e7c');
  box_(g, 0, h - 5, w, 5, '#7a7e7c');
}

/* ---------- wood and cloth on ordinary fronts ---------- */
function clapboard(g, w, h, r) {
  // white paint once. The sun side has lost most of it
  for (let y = 0; y < h; y += 4) {
    box_(g, 0, y, w, 4, mute('#827c6c', 0.84 + r() * 0.16, 0.6));
    for (let i = 0; i < w / 26; i++) {
      const x = r() * w;
      box_(g, x, y, 3 + r() * r() * 26, 3.3, r() < 0.7 ? '#4b433ab8' : '#5a5044a0');
    }
    box_(g, r() * w, y, 0.6, 4, '#0a0808a0');
    box_(g, 0, y + 3.2, w, 0.9, '#0a080890');
    box_(g, 0, y, w, 0.5, '#efe6d020');
  }
}
function awning(g, w, y, c, r) {
  // canvas on a bent frame: sun-bleached, split, hanging in strips
  for (let x = 0; x < w; x += 9) {
    const d = 9 + r() * 4,
      q = r();
    if (q < 0.1) {
      box_(g, x, y, 9, 2.4, '#2b2724');
      continue;
    }
    g.fillStyle = (x / 9) % 2 ? mute(c, 0.8 + r() * 0.14, 0.55) : mute('#8d8370', 0.78 + r() * 0.16, 0.7);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 9, y);
    g.lineTo(x + 9, y + d);
    g.lineTo(x + 6 + r() * 2, y + d + (q > 0.8 ? 5 : 1.5));
    g.lineTo(x + 3, y + d - r() * 2);
    g.lineTo(x, y + d + 1);
    g.fill();
  }
  fall_(g, 0, y, w, 4, '#efe6d01c', '#efe6d000');
  fall_(g, 0, y + 4, w, 9, '#0a080800', '#0a08087a');
}

/* ---------- round things: a flat picture wrapped on a drum ---------- */
const darkOf = L => L[0] + L[1] + L[2] < 0.15; // painted with the lights off, to see what shines by itself
const outlineOnly = () => X === TCG; // still() is only asking how big it is
const lift = (x, y, w, h) => {
  // what stands in the street catches a third more light than the wall behind it
  X.globalCompositeOperation = 'color-dodge';
  box_(X, x, y, w, h, '#484642');
  X.globalCompositeOperation = 'source-over';
};
function wrapped(c, cx, y1, y0, r1, r0, L, step = 1.5) {
  // c is half the way round, y1 and r1 the top, y0 and r0 the foot. Seen from above, so the near side hangs lower
  const H = y0 - y1,
    n = Math.ceil((r0 * 2) / step);
  const side = () => {
    X.beginPath();
    X.moveTo(cx - r1, y1);
    X.lineTo(cx - r0, y0);
    X.ellipse(cx, y0, r0, r0 * 0.5, 0, 3.1416, 0, true);
    X.lineTo(cx + r1, y1);
    X.ellipse(cx, y1, r1, r1 * 0.5, 0, 0, 3.1416);
  };
  if (darkOf(L) || outlineOnly()) {
    X.fillStyle = '#000';
    side();
    return X.fill();
  }
  X.save();
  side();
  X.clip();
  for (let i = 0; i < n; i++) {
    const a0 = Math.acos(1 - (2 * i) / n),
      a1 = Math.acos(1 - (2 * (i + 1)) / n),
      m = (a0 + a1) / 2,
      xb = cx - Math.cos(a0) * r0,
      xt = cx - Math.cos(a0) * r1,
      db = Math.sin(m) * r0 * 0.5,
      dt = Math.sin(m) * r1 * 0.5,
      hh = H + db - dt;
    X.save();
    X.transform(1, 0, (xb - xt) / hh, 1, xt, y1 + dt);
    X.drawImage(
      c,
      (a0 / 3.1416) * c.width,
      0,
      Math.max(0.5, ((a1 - a0) / 3.1416) * c.width),
      c.height,
      0,
      0,
      step * (r1 / r0) * 0.5 + step * 0.5 + 0.5,
      hh
    );
    X.restore();
  }
  const q = X.createLinearGradient(cx - r0, 0, cx + r0, 0);
  q.addColorStop(0, 'rgba(6,5,6,.46)');
  q.addColorStop(0.16, 'rgba(6,5,6,.12)');
  q.addColorStop(0.34, 'rgba(255,240,214,.06)');
  q.addColorStop(0.6, 'rgba(6,5,6,.26)');
  q.addColorStop(1, 'rgba(6,5,6,.78)');
  box_(X, cx - r0 - 1, y1 - 1, r0 * 2 + 2, H + r0, q);
  lift(cx - r0 - 1, y1 - 1, r0 * 2 + 2, H + r0);
  X.restore();
}
const gasRad = o => (o.w / 2) * K * 1.32,
  gasWall = o =>
    facades('gasholder' + o.w + ',' + o.z, () => {
      const h = o.z,
        T = Math.round(gasRad(o) * 3.1416);
      return {
        glow: [],
        c: paint(T, h, FQ, g => {
          const r = seeded(7741);
          for (let i = 0; i < 4; i++) r();
          brick(g, T, h, r, '#8a5741');
          const n = 9,
            c = T / n;
          for (let i = 0; i < n; i++) {
            // blind arches between the buttresses, most of them bricked up when the gas went out of use
            const x = c * (i + 0.5) - 8,
              k = i === 3;
            if (k) {
              hole(g, x - 4, 20, 24, h - 20, 11);
              g.fillStyle = '#857b6a';
              g.fill();
              doors(g, r, x - 1.5, 23, 19, h - 23, 9, '#37302a');
              continue;
            }
            hole(g, x - 3, 17, 22, 46, 11);
            g.fillStyle = mute('#5a3226', 0.9);
            g.fill();
            g.strokeStyle = '#0a080890';
            g.lineWidth = 0.6;
            for (let a = 3.3; a < 6.2; a += 0.21) {
              g.beginPath();
              g.moveTo(x + 8 + Math.cos(a) * 8, 28 + Math.sin(a) * 8);
              g.lineTo(x + 8 + Math.cos(a) * 11, 28 + Math.sin(a) * 11);
              g.stroke();
            }
            if (i % 3 === 1) sash(g, r, x, 20, 16, 42, { rise: 8, n: 3, m: 6, sill: '#857b6a', boards: 0 });
            else {
              g.save();
              hole(g, x, 20, 16, 42, 8);
              g.clip();
              roll(g, 'brick', x, 20, 16, 42, mute('#6d5142', 0.72), i * 3, 1);
              fall_(g, x, 20, 16, 7, '#050404c0', '#05040400');
              box_(g, x, 20, 1.8, 42, '#050404a0');
              if (i % 3) box_(g, x + 4, 34, 7, 9, '#08070a');
              g.restore();
              box_(g, x - 2, 62, 20, 2.4, '#857b6a');
              fall_(g, x - 2, 64.4, 20, 3, '#05040490', '#05040400');
            }
          }
          for (let i = 0; i <= n; i++) {
            const x = c * i - 4;
            roll(g, 'brick', x, 9, 8, h - 9, mute('#935f48', 0.98), 0, 0);
            box_(g, x, 9, 0.8, h, '#f2dcc026');
            box_(g, x + 8, 9, 2.4, h, '#05040470');
            box_(g, x - 1, h - 15, 10, 15, '#6f6759');
            box_(g, x - 1, h - 15, 10, 0.8, '#efe4cc40');
          }
          // brick stepped out under the eave, and the iron hoop that holds the wall in
          for (let x = 0; x < T; x += 5) box_(g, x, 8, 2.6, 5, '#05040488');
          box_(g, 0, 4, T, 4.4, mute('#7a4a36', 0.9));
          box_(g, 0, 70, T, 1.8, '#1d1a19');
          box_(g, 0, 71.8, T, 1.4, '#05040466');
          fall_(g, 0, 0, T, 16, '#050404e0', '#05040400');
          drips(g, r, T, h, 34);
          foot(g, T, h, 26);
          g.globalCompositeOperation = 'color-dodge';
          box_(g, 0, 0, T, h, '#524e4a');
          g.globalCompositeOperation = 'source-over';
          patina(g.canvas, { e: 0.7, n: 0.46, d: FQ > 1.4 ? 2 : 1, s: FQ * 0.62, solid: 1 });
        })
      };
    }).c;
function dome(cx, t, rad, up, L, n = 28) {
  // sheets of iron plate on a shallow dome, painted black once, rusting along every lap
  const r = seeded(6151),
    at = (a, k) => [cx + Math.cos(a) * rad * k, t + Math.sin(a) * rad * 0.5 * k - up * (1 - k * k)],
    R_ = [1.02, 0.84, 0.66, 0.48, 0.3, 0.12],
    S = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) S.push([((i + 0.5) / n) * 6.2832, j, r(), r()]);
  S.sort((a, b) => Math.sin(a[0]) - Math.sin(b[0]));
  const d = 3.1416 / n;
  X.lineJoin = 'round';
  for (const [a, j, q, u] of S) {
    const k0 = R_[j],
      k1 = R_[j + 1],
      P = [at(a - d, k0), at(a + d, k0), at(a + d, k1), at(a - d, k1)],
      // how squarely this plate faces the light, which comes from the upper left
      f = 0.66 + 0.3 * Math.cos(a - 3.7) * k0 + 0.14 * (1 - k0) + (q - 0.5) * 0.16,
      c = tint(u < 0.6 ? '#929392' : u < 0.84 ? '#8f8176' : '#96735c', L, f);
    X.fillStyle = X.strokeStyle = c;
    X.lineWidth = 0.7;
    X.beginPath();
    P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.closePath();
    X.fill();
    X.stroke();
    if (Math.sin(a) < -0.55 && k0 > 0.5) continue;
    X.strokeStyle = tint('#1c191a', L, 0.8);
    X.lineWidth = 0.8;
    X.beginPath();
    X.moveTo(...P[1]);
    X.lineTo(...P[2]);
    X.lineTo(...P[3]);
    X.stroke();
    if (q > 0.55) {
      // rust starts at a lap and runs to the eave
      const e = a + (u - 0.5) * d,
        A = at(e, k1),
        B = at(e, k1 + (k0 - k1) * (0.4 + q * 0.6)),
        g = X.createLinearGradient(A[0], A[1], B[0], B[1]);
      g.addColorStop(0, 'rgba(112,62,34,.55)');
      g.addColorStop(1, 'rgba(112,62,34,0)');
      X.strokeStyle = darkOf(L) ? '#000' : g;
      X.lineWidth = 1.5 + u * 2.4;
      X.beginPath();
      X.moveTo(...A);
      X.lineTo(...B);
      X.stroke();
    }
  }
}
function drawGas(o) {
  // the gasholder house on Jefferson Street: a drum of brick under an iron dome, with a lantern to let the gas out
  const p = iso(o.x + o.w / 2, o.y + o.h / 2),
    rad = gasRad(o),
    t = p[1] - o.z * ZS,
    L = LITO || AMBN.map(v => v / 255),
    up = rad * 0.47;
  wrapped(gasWall(o), p[0], t, p[1], rad, rad, L);
  // the eave, and what it hides
  const ring = (k, y, c) => {
    X.fillStyle = tint(c, L);
    X.beginPath();
    X.ellipse(p[0], t + y, rad + k, (rad + k) * 0.5, 0, 0, 3.1416);
    X.ellipse(p[0], t + y - 3, rad + k, (rad + k) * 0.5, 0, 3.1416, 0, true);
    X.fill();
  };
  ring(4, 3, '#191617');
  ring(4.4, 1.2, '#4b4743');
  dome(p[0], t - 1, rad + 3, up, L);
  const y = t - up;
  X.fillStyle = tint('#1f1c1c', L);
  X.beginPath();
  X.ellipse(p[0], y + 3, 15, 7, 0, 0, 7);
  X.fill();
  for (let i = 0; i < 6; i++) {
    // eight-sided, louvered
    const a = 3.1416 - (i * 3.1416) / 6,
      b = a - 3.1416 / 6,
      x0 = p[0] + Math.cos(a) * 11,
      x1 = p[0] + Math.cos(b) * 11,
      y0 = y + Math.sin(a) * 5,
      y1 = y + Math.sin(b) * 5,
      k = [0.8, 1, 0.92, 0.7, 0.52, 0.4][i];
    X.fillStyle = tint('#57504a', L, k);
    X.beginPath();
    X.moveTo(x0, y0);
    X.lineTo(x1, y1);
    X.lineTo(x1, y1 - 17);
    X.lineTo(x0, y0 - 17);
    X.fill();
    X.strokeStyle = tint('#151213', L);
    X.lineWidth = 1;
    X.beginPath();
    for (let z = 3; z < 15; z += 2.6) {
      X.moveTo(x0 + 1, y0 - z);
      X.lineTo(x1 - 1, y1 - z);
    }
    X.stroke();
  }
  dome(p[0], y - 17, 14, 12, L, 10);
  X.strokeStyle = tint('#3b3735', L);
  X.lineWidth = 1.4;
  X.beginPath();
  X.moveTo(p[0], y - 28);
  X.lineTo(p[0], y - 40);
  X.stroke();
}

/* ---------- flat pieces of a front, set up in the street ---------- */
function facing(p, len, high, side, L, k, fn) {
  // p: its upper left corner on the screen. side 1 faces down the left of the picture, -1 down the right, 0 lies flat
  X.save();
  if (side) X.transform(K, (K / 2) * side, 0, ZS, p[0], p[1]);
  else X.transform(K, K / 2, -K, K / 2, p[0], p[1]);
  X.beginPath();
  X.rect(0, 0, len + 0.4, high + 0.4);
  X.clip();
  if (darkOf(L) || outlineOnly()) box_(X, 0, 0, len + 1, high + 1, '#000');
  else {
    fn(X, len, high);
    lift(0, 0, len + 1, high + 1);
    if (k < 1) box_(X, 0, 0, len + 1, high + 1, `rgba(7,6,8,${1 - k})`);
  }
  X.restore();
}
function slab(x, y, w, h, z0, z1, L, fn, top, right = fn) {
  facing(iso(x, y + h, z1), w, z1 - z0, 1, L, 1, fn);
  facing(iso(x + w, y + h, z1), h, z1 - z0, -1, L, 0.58, right);
  if (top) facing(iso(x, y, z1), w, h, 0, L, 1, top);
}
const ashlar =
  (c, seed = 1) =>
  (g, w, h) => {
    roll(g, 'stone', 0, 0, w, h, mute(c), seed * 9, seed * 5);
    box_(g, 0, 0, w, 0.9, '#f2e8d23c');
    fall_(g, 0, h * 0.4, w, h * 0.6, '#08070700', '#08070760');
  };
function letters(g, t, x, y, w, size, col, cut) {
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${size}px Rokkitt, serif`;
  if (cut) {
    g.fillStyle = '#efe4cc60';
    g.fillText(t, x + 0.6, y + 0.7, w);
  }
  g.fillStyle = col;
  g.fillText(t, x, y, w);
}
function column(x, y, z0, z1, L, rad = 4.6) {
  // a fluted shaft between a square foot and a square head
  prism(x - rad - 1, y - rad - 1, rad * 2 + 2, rad * 2 + 2, z0, z0 + 3, '#8a8375', L);
  const a = iso(x, y, z0 + 3),
    b = iso(x, y, z1 - 4),
    R0 = rad * 1.05,
    R1 = rad * 0.9,
    g = X.createLinearGradient(a[0] - R0, 0, a[0] + R0, 0);
  for (const [t, k] of [
    [0, 0.55],
    [0.3, 1.02],
    [0.55, 0.74],
    [1, 0.3]
  ])
    g.addColorStop(t, tint('#8f887a', L, k));
  X.fillStyle = g;
  X.beginPath();
  X.moveTo(b[0] - R1, b[1]);
  X.lineTo(a[0] - R0, a[1]);
  X.ellipse(a[0], a[1], R0, R0 * 0.5, 0, 3.1416, 0, true);
  X.lineTo(b[0] + R1, b[1]);
  X.fill();
  if (!darkOf(L)) {
    X.strokeStyle = 'rgba(8,7,7,.34)';
    X.lineWidth = 0.6;
    X.beginPath();
    for (const k of [-0.72, -0.4, -0.05, 0.3, 0.62]) {
      X.moveTo(b[0] + R1 * k, b[1] + 2);
      X.lineTo(a[0] + R0 * k, a[1] + 1.6);
    }
    X.stroke();
    fall_(X, a[0] - R0, a[1] - 24, R0 * 2, 26, 'rgba(8,7,7,0)', 'rgba(8,7,7,.42)');
    fall_(X, b[0] - R1, b[1], R1 * 2, 12, 'rgba(8,7,7,.6)', 'rgba(8,7,7,0)');
  }
  prism(x - rad - 1.4, y - rad - 1.4, rad * 2 + 2.8, rad * 2 + 2.8, z1 - 4, z1, '#8f887a', L);
}
function pitched(A, B, P, c, L, k, rows = 11) {
  // one slope of a pointed roof, shingle by shingle
  const r = seeded(((A[0] + B[1]) & 1023) + 313),
    mix = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  X.fillStyle = tint(c, L, k);
  X.beginPath();
  X.moveTo(...A);
  X.lineTo(...B);
  X.lineTo(...P);
  X.fill();
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  for (let j = 0; j < rows; j++) {
    const a0 = mix(A, P, j / rows),
      b0 = mix(B, P, j / rows),
      a1 = mix(A, P, (j + 1) / rows),
      b1 = mix(B, P, (j + 1) / rows),
      n = Math.max(1, Math.round((len * (1 - j / rows)) / 3.4));
    for (let i = 0; i < n; i++) {
      const q = r();
      if (q > 0.62) continue;
      X.fillStyle = tint(c, L, k * (q < 0.022 ? 0.3 : q < 0.34 ? 0.82 : 1.14));
      X.beginPath();
      X.moveTo(...mix(a0, b0, i / n));
      X.lineTo(...mix(a0, b0, (i + 1) / n));
      X.lineTo(...mix(a1, b1, (i + 1) / n));
      X.lineTo(...mix(a1, b1, i / n));
      X.fill();
    }
    X.strokeStyle = tint('#0e0d0e', L, 0.8);
    X.lineWidth = 0.55;
    X.beginPath();
    X.moveTo(...a0);
    X.lineTo(...b0);
    X.stroke();
  }
}
const flashing = (L, c, w, ...P) => {
  X.strokeStyle = tint(c, L);
  X.lineWidth = w;
  X.lineJoin = 'round';
  X.beginPath();
  P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
  X.stroke();
};
function spireTop(o, L) {
  // slate, with a copper ridge and an iron cross
  const { x, y, w, h, z } = o,
    A = iso(x - 2, y + h + 2, z),
    B = iso(x + w + 2, y + h + 2, z),
    C = iso(x + w + 2, y - 2, z),
    P = iso(x + w / 2, y + h / 2, z + 74);
  pitched(A, B, P, '#4b4d4e', L, 1, 25);
  pitched(B, C, P, '#4b4d4e', L, 0.56, 25);
  flashing(L, '#5f7469', 1.8, A, P);
  flashing(L, '#5f7469', 1.8, B, P);
  flashing(L, '#3a3f3c', 2.2, A, B, C);
  flashing(L, '#2a2727', 2.4, [P[0], P[1] + 2], [P[0], P[1] - 17]);
  flashing(L, '#2a2727', 2.2, [P[0] - 5, P[1] - 11], [P[0] + 5, P[1] - 11]);
}

/* ---------- what stands in front of them ---------- */
const NOTICE = ['CLOSED BY ORDER', 'OF TH  C TY'];
function marquee(x, y, w, h, s, L) {
  const f = y + h,
    rust = (g, a, b, n) => {
      const r = seeded(a * 31 + 9);
      for (let i = 0; i < n; i++)
        fall_(g, r() * a, r() * b * 0.5, 0.8 + r() * 2.6, 4 + r() * b * 0.7, '#6a3a1e90', '#6a3a1e00');
    };
  // rods back to the wall
  for (const a of [14, w / 2 + 40, w - 14]) flashing(L, '#2a2625', 1.3, iso(x + a, y + 1, 92), iso(x + a, f - 3, 68));
  for (const a of [12, w - 15]) {
    prism(x + a - 1, f - 8, 6, 6, 0, 3, '#57524b', L);
    prism(x + a, f - 7, 4, 4, 3, 44, '#2f2b2a', L);
  }
  const face = (g, a, b) => {
    const r = seeded(a * 17 + 3);
    box_(g, 0, 0, a, b, '#2c1a17');
    box_(g, 0, 0, a, 9.6, mute('#5e2a20', 0.9, 0.8));
    if (a > 60) {
      // tin letters, and the clean shapes where two of them were
      letters(g, s.tx, a / 2, 5.6, a - 30, 11, '#0a0707b0');
      letters(g, s.tx, a / 2 - 0.5, 5, a - 30, 11, mute('#bba983', 1));
    }
    box_(g, 2, 11, a - 4, b - 14, mute('#a39a84', 0.86));
    for (let i = 0; i < a / 7; i++)
      box_(g, 2 + r() * (a - 12), 11 + r() * (b - 15), 2 + r() * 9, 1 + r() * 3, r() < 0.5 ? '#3a2e2030' : '#3a2e2048');
    for (let u = 2; u < a; u += 22) box_(g, u, 11, 0.6, b - 14, '#0a080870');
    for (const q of [0, 1]) box_(g, 2, 15.4 + q * 5, a - 4, 0.5, '#0a080850');
    if (a > 60) NOTICE.forEach((t, i) => letters(g, t, a / 2 + i * 7, 14 + i * 5.2, a - 20, 5.4, '#171314'));
    box_(g, 0, 9.4, a, 1.4, '#171213');
    box_(g, 0, b - 2.6, a, 2.6, '#171213');
    for (let u = 4; u < a - 2; u += 6) {
      box_(g, u, 9.5, 1.5, 1.2, '#6d6350');
      box_(g, u, b - 2, 1.5, 1.2, '#6d6350');
    }
    box_(g, 0, 0, a, 0.8, '#c9a88a3c');
    rust(g, a, b, a / 6);
  };
  slab(x, y, w, h, 44, 68, L, face, (g, a, b) => {
    // tar paper, leaves and a puddle
    box_(g, 0, 0, a, b, '#2b2827');
    const r = seeded(77);
    for (let u = 0; u < a; u += 24) box_(g, u, 0, 0.8, b, '#0a0808a0');
    for (let i = 0; i < 60; i++)
      box_(g, r() * a, r() * b, 1 + r() * 4, 0.8 + r() * 2, ['#4a4035', '#1a1817', '#5a4a34'][(r() * 3) | 0]);
    stain(g, a * 0.7, b * 0.6, 22, 7, '#11171ac0');
    box_(g, 0, b - 1.6, a, 1.6, '#4b4039');
    box_(g, a - 1.6, 0, 1.6, b, '#4b4039');
  });
  // most of the bulbs are dead
  for (let i = 0; i < 15; i++) {
    const p = iso(x + 6 + (i * (w - 12)) / 14, f + 0.6, 44),
      on = i === 4 || i === 11;
    X.fillStyle = on ? '#d9a55c' : tint(i % 3 ? '#6f685a' : '#211d1c', L);
    X.beginPath();
    X.arc(p[0], p[1], 1.4, 0, 7);
    X.fill();
  }
  // the upright sign, edge on to the wall
  const bx = x + w / 2 - 28,
    by = f - 20;
  flashing(L, '#2a2625', 1.2, iso(bx + 2, y, 118), iso(bx + 2, by + 9, 126));
  slab(
    bx,
    by,
    5,
    20,
    68,
    136,
    L,
    (g, a, b) => {
      box_(g, 0, 0, a, b, mute('#4e261e', 0.9, 0.8));
      rust(g, a, b, 5);
    },
    (g, a, b) => box_(g, 0, 0, a, b, '#37241e'),
    (g, a, b) => {
      box_(g, 0, 0, a, b, mute('#7c382a', 1, 0.8));
      box_(g, 1.6, 1.6, a - 3.2, b - 3.2, mute('#4a221b', 1, 0.8));
      const n = s.tx.length;
      for (let i = 0; i < n; i++)
        if (i !== 5) letters(g, s.tx[i], a / 2, 6.6 + (i * (b - 12)) / (n - 1), a - 5, 10, '#d8c8a0');
      for (let z = 3; z < b - 1; z += 4) for (const u of [0.3, a - 1.5]) box_(g, u, z, 1.2, 1.2, '#a89a7c');
      rust(g, a, b, 7);
    }
  );
}
function canopy(x, y, w, h, s, L) {
  // hospitals and schools: a flat concrete lid on brick piers, the name in metal letters
  const f = y + h,
    ward = s.v === 'ward';
  slab(x - 4, y, w + 8, h + 5, 0, 4, L, ashlar('#6d685e'), ashlar('#6d685e', 2));
  facing(iso(x, y + 1, 50), w, 46, 1, L, 1, (g, a, b) => {
    const r = seeded(a * 7 + 1);
    box_(g, 0, 0, a, b, '#100e0e');
    const n = Math.floor(a / 21);
    for (let i = 0; i < n; i++) {
      const u = (a / n) * i + 2;
      box_(g, u, 7, a / n - 3, b - 7, '#38403d');
      box_(g, u + 1.6, 9, a / n - 6.2, b - 12, i % 3 === 1 ? '#0a0a0b' : '#1b2325');
      if (r() < 0.4) box_(g, u, 20 + r() * 6, a / n - 3, 5, '#58472f');
      box_(g, u, 25, a / n - 3, 1.2, '#5d625c');
    }
    fall_(g, 0, 0, a, 22, '#050404f0', '#05040400');
  });
  const n = ward ? 4 : 5;
  for (let i = 0; i < n; i++)
    slab(x + 2 + (i * (w - 12)) / (n - 1), f - 10, 8, 8, 4, 50, L, (g, a, b) => {
      if (ward) roll(g, 'stone', 0, 0, a, b, mute('#77736a'), 3, i * 5);
      else roll(g, 'brick', 0, 0, a, b, mute('#70432f', 0.94), 0, i * 3.2);
      fall_(g, 0, 0, a, 12, '#050404b0', '#05040400');
      fall_(g, 0, b - 16, a, 16, '#08070700', '#080707a0');
    });
  slab(
    x - 4,
    y,
    w + 8,
    h + 4,
    50,
    66,
    L,
    (g, a, b) => {
      const r = seeded(a * 13 + 5);
      box_(g, 0, 0, a, b, mute('#7d786d', 0.92));
      for (let i = 0; i < a / 8; i++)
        stain(g, r() * a, r() * b, 5 + r() * 12, 3 + r() * 6, r() < 0.6 ? '#0b0a0a40' : '#c9bfa824');
      for (let u = 30; u < a; u += 30) box_(g, u, 0, 0.6, b, '#08070788');
      if (a > 60) {
        letters(g, s.tx, a / 2 + 0.7, b / 2 + 1, a - 24, 11.5, '#050404a0');
        letters(g, s.tx, a / 2, b / 2 + 0.2, a - 24, 11.5, '#2c2a29');
      }
      for (let i = 0; i < a / 6; i++) fall_(g, r() * a, 0, 0.8 + r() * 2.4, 4 + r() * 11, '#0b09097a', '#0b090900');
      if (ward && a > 60) {
        box_(g, 3, b - 4, 34, 4, mute('#6d2a22', 0.9, 0.8));
        letters(g, 'EMERGENCY', 20, b - 1.9, 31, 4, '#c9bda4');
      }
      box_(g, 0, 0, a, 0.8, '#f2e8d240');
      box_(g, 0, b - 0.9, a, 0.9, '#050404a0');
    },
    (g, a, b) => {
      const r = seeded(51);
      box_(g, 0, 0, a, b, '#4c4944');
      for (let i = 0; i < 90; i++)
        box_(g, r() * a, r() * b, 1 + r() * 5, 0.8 + r() * 2.4, r() < 0.6 ? '#1c1a1970' : '#8a847440');
      stain(g, a * 0.3, b * 0.5, 18, 6, '#14191bb0');
      box_(g, 0, b - 2, a, 2, '#6d685e');
      box_(g, a - 2, 0, 2, b, '#6d685e');
    }
  );
}
function portico(x, y, w, h, s, L) {
  const f = y + h,
    arches = s.v === 'loggia',
    H_ = arches ? 58 : 74;
  // two steps, worn in the middle
  slab(x - 9, y, w + 18, h + 10, 0, 2.5, L, ashlar('#6f6a60', 3), ashlar('#77726a', 1));
  slab(x - 6, y, w + 12, h + 6, 2.5, 5, L, ashlar('#6f6a60', 2), ashlar('#7a756b', 4));
  // the porch is deep: what you see between the columns is a dark wall and a pair of doors
  facing(iso(x, y + 1, H_), w, H_ - 5, 1, L, 1, (g, a, b) => {
    roll(g, 'stone', 0, 0, a, b, '#3c3934', 5, 0);
    const r = seeded(a + 41);
    doors(g, r, a / 2 - 13, b - 48, 26, 48, 0, '#33281f');
    for (const u of [a / 2 - 40, a / 2 + 28])
      sash(g, r, u, b - 44, 12, 28, { n: 2, m: 4, sill: '#4a463f', boards: 0.4 });
    fall_(g, 0, 0, a, b, '#050404f4', arches ? '#050404b0' : '#05040450');
  });
  const n = 6,
    at = i => x + 9 + (i * (w - 18)) / (n - 1);
  if (arches)
    facing(iso(x - 3, f - 2, H_), w + 6, H_ - 5, 1, L, 1, (g, a, b) => {
      // an arcade cut through one sheet of stone
      g.beginPath();
      g.rect(0, 0, a, b);
      const c = a / 5;
      for (let i = 0; i < 5; i++) {
        const u = c * i + 5,
          q = c - 10;
        g.moveTo(u, b);
        g.lineTo(u + q, b);
        g.lineTo(u + q, 10 + q / 2);
        g.ellipse(u + q / 2, 10 + q / 2, q / 2, q / 2, 0, 0, 3.1416, true);
        g.closePath();
      }
      g.save();
      g.clip('evenodd');
      roll(g, 'stone', 0, 0, a, b, mute('#827b6e'), 0, 3);
      fall_(g, 0, b - 26, a, 26, '#08070700', '#08070790');
      fall_(g, 0, 0, a, 9, '#050404a0', '#05040400');
      g.restore();
      for (let i = 0; i < 5; i++) {
        const u = c * i + c / 2,
          q = c / 2 - 5;
        g.strokeStyle = '#9a927f';
        g.lineWidth = 2.6;
        g.beginPath();
        g.ellipse(u, 10 + q, q + 1.3, q + 1.3, 0, 3.1416, 6.2832);
        g.stroke();
        g.strokeStyle = '#08070770';
        g.lineWidth = 0.6;
        g.beginPath();
        for (let k = 0; k < 9; k++) {
          const e = 3.1416 + k * 0.3927;
          g.moveTo(u + Math.cos(e) * q, 10 + q + Math.sin(e) * q);
          g.lineTo(u + Math.cos(e) * (q + 2.6), 10 + q + Math.sin(e) * (q + 2.6));
        }
        g.stroke();
        box_(g, u - q - 6, 9 + q, 7, 2.4, '#9a927f');
        box_(g, u - q - 6, 11.4 + q, 7, 0.8, '#08070790');
      }
    });
  else for (let i = 0; i < n; i++) column(at(i), f - 6, 5, H_, L);
  slab(
    x - 3,
    y,
    w + 6,
    h + 1,
    H_,
    H_ + 15,
    L,
    (g, a, b) => {
      const r = seeded(a * 3 + 11);
      roll(g, 'stone', 0, 0, a, b, mute('#857e71'), 2, 0);
      box_(g, 0, 0, a, 2.6, mute('#968e7f'));
      box_(g, 0, 2.6, a, 1.1, '#050404a0');
      for (let u = 1; u < a; u += 4) box_(g, u, 2.8, 1.8, 1.8, '#968e7f');
      if (a > 50) letters(g, s.tx, a / 2, 9.8, a - 16, 9.5, '#1d1917', 1);
      for (let i = 0; i < a / 6; i++) fall_(g, r() * a, 3, 0.7 + r() * 2.4, 4 + r() * 10, '#0b090970', '#0b090900');
      box_(g, 0, b - 0.8, a, 0.8, '#05040490');
    },
    ashlar('#6a655b', 6)
  );
  if (arches) return;
  const z = H_ + 15,
    A = iso(x - 6, f + 2, z),
    B = iso(x + w + 6, f + 2, z),
    P = iso(x + w / 2, f + 2, z + 24),
    Q = iso(x + w / 2, y, z + 24),
    C = iso(x + w + 6, y, z),
    D = iso(x - 6, y, z);
  for (const [a, b, c, d, k] of [
    [A, P, Q, D, 0.9],
    [P, B, C, Q, 0.6]
  ]) {
    X.fillStyle = tint('#4c4c4a', L, k);
    X.beginPath();
    [a, b, c, d].forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.fill();
  }
  const tri = k => {
    const c = [(A[0] + B[0] + P[0]) / 3, (A[1] + B[1] + P[1]) / 3];
    X.beginPath();
    [A, B, P].forEach((p, i) => {
      const q = [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];
      i ? X.lineTo(...q) : X.moveTo(...q);
    });
    X.closePath();
  };
  // a raised edge all round, the field sunk behind it
  X.fillStyle = tint('#8a8375', L);
  tri(1);
  X.fill();
  X.fillStyle = tint('#5d584f', L);
  tri(0.74);
  X.fill();
  X.save();
  tri(0.74);
  X.clip();
  flashing(L, '#26221f', 4, A, P, B);
  X.translate(0, 3);
  flashing(L, '#3a3630', 3, A, P, B);
  X.restore();
  flashing(L, '#a39b8a', 1.1, A, P, B);
  flashing(L, '#26221f', 0.9, A, B);
}
Object.assign(PROPS, {
  front(x, y, w, h, s, L) {
    (s.v === 'marquee' ? marquee : s.v === 'ward' || s.v === 'school' ? canopy : portico)(x, y, w, h, s, L);
  },
  stack(x, y, w, h, s, L) {
    // a mill chimney: brick, iron hoops, a century of soot round the lip
    slab(x, y, w, h, 0, 14, L, ashlar('#5f594f', 2), ashlar('#6a645a', 3));
    const c = facades('stack' + s.z, () => ({
        glow: [],
        c: paint(60, 192, FQ, g => {
          const r = seeded(3119);
          brick(g, 60, 192, r, '#6e4132');
          for (let z = 26; z < 190; z += 21) {
            box_(g, 0, z, 60, 1.5, '#1d1a19');
            box_(g, 0, z + 1.5, 60, 1.1, '#05040460');
          }
          fall_(g, 0, 0, 60, 74, '#080707e0', '#08070700');
          box_(g, 0, 0, 60, 7, mute('#54372d', 0.7));
          for (let x = 0; x < 60; x += 4) box_(g, x, 7, 2, 3, '#050404a0');
          drips(g, r, 60, 192, 16);
          foot(g, 60, 192, 30);
        })
      })).c,
      a = iso(x + w / 2, y + h / 2, 14),
      b = iso(x + w / 2, y + h / 2, 206);
    wrapped(c, a[0], b[1], a[1], 11, 19, L, 1);
    for (const [k, col] of [
      [1, '#4a3530'],
      [0.72, '#0c0908']
    ]) {
      X.fillStyle = tint(col, L);
      X.beginPath();
      X.ellipse(b[0], b[1], 11 * k, 5.5 * k, 0, 0, 7);
      X.fill();
    }
  },
  silo(x, y, w, h, s, L) {
    // corrugated steel rings under a dome of plate
    const c = facades('silo' + w, () => ({
        glow: [],
        c: paint(80, 122, FQ, g => {
          const r = seeded(4019);
          for (let i = 0; i < 4; i++) r();
          box_(g, 0, 0, 80, 122, '#70757a');
          for (let z = 0; z < 122; z += 2) box_(g, 0, z, 80, 0.9, '#0a0a0c30');
          for (let z = 0, j = 0; z < 122; z += 15, j++) {
            for (let u = (j % 2) * -13; u < 80; u += 26) {
              box_(g, u, z, 26, 15, r() < 0.5 ? '#0a0a0c20' : '#d8dcd80e');
              box_(g, u, z, 0.6, 15, '#0a0a0c80');
            }
            box_(g, 0, z, 80, 1, '#0a0a0c90');
          }
          for (let i = 0; i < 12; i++) stain(g, r() * 80, r() * 122, 4 + r() * 12, 4 + r() * 20, '#5e3a2250');
          drips(g, r, 80, 122, 26, ['#6a3a1c90', '#6a3a1c60', '#0b090950']);
          foot(g, 80, 122, 26);
        })
      })).c,
      a = iso(x + w / 2, y + h / 2, 0),
      b = iso(x + w / 2, y + h / 2, 122),
      R_ = (w / 2 - 2) * K * 1.414;
    wrapped(c, a[0], b[1], a[1], R_, R_, L);
    dome(a[0], b[1], R_ + 1, 23, L, 18);
  },
  wtower(x, y, w, h, s, L) {
    const cx = x + w / 2,
      cy = y + h / 2,
      top = 150,
      S = '#5d7380',
      leg = (a, b) => {
        slab(x + a - 6, y + b - 6, 12, 12, 0, 5, L, ashlar('#6d685e'), ashlar('#77726a', 2));
        const f = iso(x + a, y + b, 5),
          t = iso(cx + (a - w / 2) * 0.62, cy + (b - h / 2) * 0.62, top + 6);
        flashing(L, '#23292d', 5.4, f, t);
        flashing(L, S, 3.6, f, t);
        flashing(L, '#84959c', 0.9, [f[0] - 1, f[1]], [t[0] - 1, t[1]]);
      };
    leg(4, 4);
    leg(w - 4, 4);
    leg(4, h - 4);
    let Z0 = null;
    for (const z of [5, 52, 100, top]) {
      const k = 1 - (0.38 * z) / top,
        P = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
          [-1, -1]
        ].map(([a, b]) => iso(cx + a * (w / 2 - 4) * k, cy + b * (h / 2 - 4) * k, z));
      if (z > 5 && z < top) flashing(L, '#4f6069', 2, ...P);
      // tie rods, corner to corner
      if (Z0)
        for (let i = 0; i < 4; i++) {
          flashing(L, '#3d4a51', 0.8, Z0[i], P[i + 1]);
          flashing(L, '#3d4a51', 0.8, Z0[i + 1], P[i]);
        }
      Z0 = P;
    }
    const d = iso(cx, cy, 0),
      e = iso(cx, cy, top + 4);
    flashing(L, '#23292d', 15, d, e);
    flashing(L, '#56696f', 12.4, d, e);
    flashing(L, '#74868c', 3, [d[0] - 3, d[1]], [e[0] - 3, e[1]]);
    flashing(L, '#39454a', 3.4, [d[0] + 4.4, d[1]], [e[0] + 4.4, e[1]]);
    leg(w - 4, h - 4);
    const c = iso(cx, cy, 190),
      R1 = 66,
      R2 = 45,
      g = X.createRadialGradient(c[0] - 26, c[1] - 22, 8, c[0] - 4, c[1] - 2, 80),
      r = seeded(2207);
    for (const [t, k] of [
      [0, 1.22],
      [0.45, 0.94],
      [1, 0.3]
    ])
      g.addColorStop(t, tint('#57788c', L, k));
    X.save();
    X.beginPath();
    X.moveTo(c[0] - R1, c[1]);
    X.bezierCurveTo(c[0] - R1, c[1] - R2 * 1.25, c[0] + R1, c[1] - R2 * 1.25, c[0] + R1, c[1]);
    X.bezierCurveTo(c[0] + R1 * 0.96, c[1] + R2 * 0.8, c[0] + 22, c[1] + R2, c[0] + 11, c[1] + R2 + 9);
    X.lineTo(c[0] - 11, c[1] + R2 + 9);
    X.bezierCurveTo(c[0] - 22, c[1] + R2, c[0] - R1 * 0.96, c[1] + R2 * 0.8, c[0] - R1, c[1]);
    X.fillStyle = g;
    X.fill();
    X.clip();
    if (!darkOf(L)) {
      // welded plates, chalked paint, and rust wherever water sits
      X.strokeStyle = 'rgba(10,18,24,.5)';
      X.lineWidth = 0.8;
      for (let i = -5; i < 6; i++) {
        X.beginPath();
        X.ellipse(
          c[0],
          c[1] - 2,
          Math.max(0.5, Math.abs(i) * 12),
          60,
          0,
          i < 0 ? 1.5708 : -1.5708,
          i < 0 ? 4.7124 : 1.5708
        );
        X.stroke();
      }
      for (const [dy, k] of [
        [-22, 0.8],
        [22, 0.84]
      ]) {
        X.beginPath();
        X.ellipse(c[0], c[1] + dy, R1 * k, 13, 0, 0, 3.1416);
        X.stroke();
      }
      for (let i = 0; i < 34; i++)
        stain(
          X,
          c[0] + (r() - 0.5) * 130,
          c[1] + (r() - 0.5) * 90,
          4 + r() * 16,
          3 + r() * 10,
          ['#c3ccc81c', '#0a101430', '#6a402640'][(r() * 3) | 0]
        );
      for (let i = 0; i < 30; i++) {
        const u = (r() - 0.5) * 124,
          v = c[1] + 15 * Math.sqrt(1 - (u / 66) ** 2) + 2;
        fall_(X, c[0] + u, v, 0.8 + r() * 2.6, 6 + r() * 26, 'rgba(104,56,30,.8)', 'rgba(104,56,30,0)');
      }
      for (let i = 0; i < 16; i++)
        fall_(
          X,
          c[0] + (r() - 0.5) * 90,
          c[1] - 30 + r() * 14,
          0.8 + r() * 2,
          10 + r() * 24,
          'rgba(12,16,20,.3)',
          'rgba(12,16,20,0)'
        );
    }
    X.restore();
    // the catwalk round its waist
    const ring = (y_, c_, w_) => {
      X.strokeStyle = tint(c_, L);
      X.lineWidth = w_;
      X.beginPath();
      X.ellipse(c[0], c[1] + y_, R1 + 2, 16, 0, 0, 3.1416);
      X.stroke();
    };
    ring(2, '#22292d', 4);
    ring(1, '#5c6e76', 1.6);
    ring(-9, '#4d5c63', 0.9);
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * 3.1416,
        u = c[0] + Math.cos(a) * (R1 + 2),
        v = c[1] + Math.sin(a) * 16;
      flashing(L, '#4d5c63', 0.8, [u, v], [u, v - 9]);
    }
    flashing(L, '#4b565c', 1.6, [c[0], c[1] - R2 - 14], [c[0], c[1] - R2 + 6]);
    X.fillStyle = '#c04a34';
    X.beginPath();
    X.arc(c[0], c[1] - R2 - 14, 2, 0, 7);
    X.fill();
  }
});
