// Slack Water: the river that stopped, its walls, the far road, the bridges and the dam. Everything here used to be painted flat every time; now it is painted once, worn in like the streets, and laid down.
const RTILE = {},
  rtile = (k, w, h, f, o = {}) =>
    (RTILE[k] ??= (() => {
      const s = CS,
        c = document.createElement('canvas');
      c.width = Math.round(w * s);
      c.height = Math.round(h * s);
      const g = c.getContext('2d');
      g.scale(c.width / w, c.height / h);
      let n = k.length * 7919 + w;
      const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 4; i++) r();
      f(g, r, w, h);
      patina(c, { e: 0.6, n: 0.5, d: 1, s: s * 0.8, t: 'soil', solid: 1, ...o });
      c.sx = w / c.width;
      c.sy = h / c.height;
      return c;
    })());
const softB = (g, x, y, a, b, c, w, h) => {
  for (const [i, j] of w
    ? [
        [0, 0],
        [w, 0],
        [-w, 0],
        [0, h],
        [0, -h]
      ]
    : [[0, 0]]) {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 40);
    q.addColorStop(0, c);
    q.addColorStop(1, c.slice(0, 7) + '00');
    g.save();
    g.translate(x + i, y + j);
    g.scale(a / 40, b / 40);
    g.fillStyle = q;
    g.fillRect(-40, -40, 80, 80);
    g.restore();
  }
};
const asphalt = (g, r, w, h, col = '#4a494f') => {
  g.fillStyle = col;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 7000; i++)
    softB(g, r() * w, r() * h, 30 + r() * 80, 24 + r() * 60, r() < 0.55 ? '#2a2b3255' : '#68656a48', w, h);
  for (let i = 0; i < (w * h) / 380; i++) {
    g.fillStyle = r() > 0.5 ? '#0000001a' : '#ffffff12';
    g.fillRect(r() * w, r() * h, 2 + r() * 16, 1 + r() * 4);
  }
  for (let i = 0; i < (w * h) / 26000; i++) {
    const x = r() * (w - 50),
      y = r() * (h - 34),
      a = 18 + r() * 34,
      b = 12 + r() * 20;
    g.fillStyle = r() < 0.5 ? '#37363bd0' : '#58555ad0';
    g.fillRect(x, y, a, b);
    g.strokeStyle = '#1b1a1d88';
    g.lineWidth = 1.1;
    g.strokeRect(x, y, a, b);
  }
  g.strokeStyle = '#1f1e22b0';
  g.lineWidth = 0.9;
  for (let i = 0; i < (w * h) / 9000; i++) {
    let x = r() * w,
      y = r() * h,
      a = r() * 6;
    g.beginPath();
    g.moveTo(x, y);
    for (let j = 0; j < 7; j++) {
      a += (r() - 0.5) * 1.6;
      g.lineTo((x += Math.cos(a) * (6 + r() * 11)), (y += Math.sin(a) * (6 + r() * 11)));
    }
    g.stroke();
  }
};
const TWATER = () =>
  (RTILE.water ??= (() => {
    const n = 360,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'),
      I = g.createImageData(n, n),
      D = I.data,
      w1 = (x, y, f, o) => {
        const u = x / n,
          v = y / n,
          a = saF(u * f + o, v * f, 4),
          b = saF((u - 1) * f + o + 64, v * f, 4),
          d = saF(u * f + o, (v - 1) * f + 64, 4),
          e = saF((u - 1) * f + o + 64, (v - 1) * f + 64, 4);
        return (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v;
      };
    for (let y = 0, i = 0; y < n; y++)
      for (let x = 0; x < n; x++, i += 4) {
        const deep = w1(x, y, 4, 0),
          rip =
            Math.sin(((x * 2 + y * 6) / n) * 6.2832 * 7 + deep * 26) * 0.5 +
            Math.sin(((x * -3 + y * 11) / n) * 6.2832 * 3 + w1(x, y, 8, 30) * 18) * 0.5,
          k = saS(0.45, 1, rip) * 0.55 + saS(-0.2, -1, rip) * -0.35,
          silt = saS(0.55, 0.75, deep),
          f = 15 + deep * 22;
        D[i] = f * 0.62 + k * 34 + silt * 12;
        D[i + 1] = f * 1.28 + k * 44 + silt * 9;
        D[i + 2] = f * 1.34 + k * 45 + silt * 2;
        D[i + 3] = 255;
      }
    g.putImageData(I, 0, 0);
    g.globalAlpha = 0.5;
    const r = saR(9);
    for (let i = 0; i < 34; i++) {
      g.fillStyle = ['#6d5a3c', '#7d7564', '#4a4a34'][i % 3];
      g.beginPath();
      g.ellipse(r() * n, r() * n, 0.7 + r() * 1.7, 0.5 + r() * 0.8, r() * 3, 0, 7);
      g.fill();
    }
    c.sx = c.sy = 512 / n;
    return c;
  })());
const TROAD = () => rtile('road', 512, 512, (g, r, w, h) => asphalt(g, r, w, h)),
  TDIRT = () => rtile('dirtr', 256, 256, (g, r, w, h) => asphalt(g, r, w, h, '#4d463a'));
const TWALL = () =>
  rtile(
    'quay',
    38,
    256,
    (g, r, w, h) => {
      // the quay from above: capstones, then the drop into the water
      g.fillStyle = '#0a1113';
      g.fillRect(0, 0, 26, h);
      const q = g.createLinearGradient(0, 0, 26, 0);
      q.addColorStop(0, '#0a111300');
      q.addColorStop(1, '#2c302dcc');
      g.fillStyle = q;
      g.fillRect(0, 0, 26, h);
      for (let y = 0; y < h; y += 16) {
        g.fillStyle = r() < 0.5 ? '#2a2c2966' : '#07090966';
        g.fillRect(10, y + 1, 15, 14);
      }
      for (let y = 0; y < h; y += 32) {
        g.fillStyle = ['#75706a', '#67625c', '#7d7872'][(r() * 3) | 0];
        g.fillRect(26, y + 0.6, 12, 30.8);
        g.fillStyle = '#a8a19822';
        g.fillRect(26, y + 0.6, 1.6, 30.8);
      }
      for (let i = 0; i < 12; i++) {
        g.fillStyle = '#4c5a3c77';
        g.beginPath();
        g.ellipse(23 + r() * 5, r() * h, 2 + r() * 3, 5 + r() * 12, 0, 0, 7);
        g.fill();
      }
    },
    { n: 0.6 }
  );
const TKERB = () =>
  rtile(
    'kerb',
    12,
    256,
    (g, r, w, h) => {
      for (let y = 0; y < h; y += 32) {
        g.fillStyle = ['#6f6a64', '#645f59', '#78726c'][(r() * 3) | 0];
        g.fillRect(0, y + 0.6, 12, 30.8);
      }
      g.fillStyle = '#1a181799';
      for (let y = 0; y < h; y += 32) g.fillRect(0, y - 0.4, 12, 1);
    },
    { n: 0.55 }
  );
const TDECK = () =>
  rtile(
    'deck',
    592,
    84,
    (g, r, w, h) => {
      // concrete slabs under old asphalt, steel joints, a walk on each side
      asphalt(g, r, w, h, '#47454a');
      for (const y of [0, 73]) {
        for (let x = 0; x < w; x += 37) {
          g.fillStyle = ['#5f5b59', '#6a6562', '#575351'][(r() * 3) | 0];
          g.fillRect(x + 0.5, y, 36, 11);
        }
        g.fillStyle = '#17151699';
        g.fillRect(0, y ? 72 : 11, w, 1.6);
        g.fillStyle = '#a29a9133';
        g.fillRect(0, y ? 73.6 : 0, w, 1);
      }
      for (let x = 0; x < w; x += 74) {
        g.fillStyle = '#151314';
        g.fillRect(x, 0, 3.4, h);
        g.fillStyle = '#6d6a6677';
        g.fillRect(x + 3.4, 0, 1, h);
        g.fillStyle = '#5a3a2455';
        g.fillRect(x - 5, 8 + r() * 40, 9, 10 + r() * 24);
      }
      for (let i = 0; i < 26; i++)
        softB(g, r() * w, 12 + r() * 60, 8 + r() * 22, 5 + r() * 12, r() < 0.6 ? '#141316aa' : '#5b382466');
      for (let i = 0; i < 9; i++) puddle(g, 30 + r() * (w - 60), 18 + r() * 48, 9 + r() * 13, 0, r);
      g.fillStyle = '#b09a5c';
      for (let x = 20; x < w; x += 46) {
        g.globalAlpha = 0.18 + r() * 0.3;
        g.fillRect(x, 41, 14 + r() * 9, 2.4);
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 50; i++) {
        g.fillStyle = ['#8c6a34a0', '#7a3f22a0', '#4a3a30a0'][i % 3];
        g.beginPath();
        g.ellipse(r() * w, r() * h, 1.4 + r() * 1.6, 0.9 + r(), r() * 3, 0, 7);
        g.fill();
      }
    },
    { n: 0.52 }
  );
function layTile(t, x, y, w, h, ax = 0, ay = 0) {
  const p = X.createPattern(t, 'repeat');
  X.save();
  X.translate(ax, ay);
  X.scale(t.sx, t.sy);
  X.fillStyle = p;
  X.fillRect((x - ax) / t.sx, (y - ay) / t.sy, w / t.sx, h / t.sy);
  X.restore();
}
const washH = (x, y, w, h, a, b) => {
    const q = X.createLinearGradient(x, 0, x + w, 0);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    X.fillStyle = q;
    X.fillRect(x, y, w, h);
  },
  washV = (x, y, w, h, a, b) => {
    const q = X.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    X.fillStyle = q;
    X.fillRect(x, y, w, h);
  };
const riverGround = hookable(function riverGround(r0, r1) {
  const W_ = TWATER(),
    R_ = TROAD(),
    Q_ = TWALL(),
    B_ = TKERB();
  layTile(W_, -900, Math.max(-400, r0 * CH - 500), W + 1800, (r1 - r0 + 1) * CH + 1000);
  for (let r = r0; r <= r1; r++) {
    const wx = OX + westAt(r) * CW,
      bx = OX + bankAt(r) * CW,
      y = r * CH,
      wide = bx - wx - ST;
    washH(wx + ST, y, wide * 0.5, CH + 0.6, '#0a171a88', '#0a171a00');
    washH(wx + ST + wide * 0.5, y, wide * 0.5, CH + 0.6, '#0a171a00', '#08121499'); // darker under the walls
    layTile(Q_, bx - 38, y, 38, CH + 1, bx - 38, 0);
    layTile(R_, wx, y, ST - 12, CH + 1);
    layTile(B_, wx + ST - 12, y, 12, CH + 1, wx + ST - 12, 0);
    washH(wx + ST, y, 22, CH + 0.6, '#05090ac0', '#05090a00');
    X.fillStyle = '#c4aa66';
    for (let i = 112; i < CH; i += 46) {
      X.globalAlpha = 0.16 + ((i * 7 + r * 13) % 10) * 0.03;
      X.fillRect(wx + 49, y + i, 2.6, 13 + ((i * 3 + r) % 10));
    }
    X.globalAlpha = 1;
    if (r > 0 && bankAt(r - 1) > bankAt(r)) {
      for (const x of [bx - 12, wx + ST - 12]) {
        X.save();
        X.translate(x, y);
        X.rotate(-Math.PI / 2);
        layTile(B_, 0, 0, 12, CW);
        X.restore();
      }
    }
  }
  for (const [, r] of BRIDGES) {
    if (Math.abs(r * CH - camy) > 1700) continue;
    const wx = OX + westAt(r) * CW + ST - 6,
      bx = OX + bankAt(r) * CW,
      L = bx - wx,
      y = r * CH + 8;
    washV(wx, y + 78, L, 62, '#03080ae0', '#03080a00');
    layTile(TDECK(), wx, y, L, 84, wx, y);
    X.fillStyle = '#0d0b0c';
    X.fillRect(wx, y + 84, L, 3);
  }
  layTile(TDIRT(), OX + COLS * CW, 0, ST, H);
  {
    const q = ROWS - 1;
    layTile(R_, OX, ROWS * CH, OX + westAt(q) * CW + ST - 6 - OX, ST);
    layTile(R_, OX + bankAt(q) * CW, ROWS * CH, W, ST);
  }
});
/* ---------- steel ---------- */
function girder(a, b, w, col, L, k = 1) {
  // a riveted member: dark web, lit upper flange, rust where water sits
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy) || 1,
    nx = -dy / l,
    ny = dx / l,
    up = nx * -0.5 + ny * -0.8 > 0 ? 1 : -1,
    q = (o, c, lw) => {
      X.strokeStyle = c;
      X.lineWidth = lw;
      X.beginPath();
      X.moveTo(a[0] + nx * o * up, a[1] + ny * o * up);
      X.lineTo(b[0] + nx * o * up, b[1] + ny * o * up);
      X.stroke();
    };
  X.lineCap = 'butt';
  q(0, tint('#0e0d0d', L), w + 0.8);
  q(0, tint(col, L, 0.62 * k), w);
  q(w * 0.18, tint(col, L, 0.95 * k), w * 0.5);
  q(w * 0.36, tint(col, L, 1.34 * k), w * 0.2);
  if (w > 2.4) {
    X.fillStyle = tint(col, L, 0.4);
    for (let i = 3; i < l; i += 5) X.fillRect(a[0] + (dx * i) / l - 0.4, a[1] + (dy * i) / l - 0.4, 0.9, 0.9);
  }
  let n = (((a[0] * 13 + b[1] * 7) | 0) % 9973) + 9973;
  const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  r();
  for (let i = 0; i < l / 13; i++) {
    const t = r();
    if (r() < 0.45) continue;
    X.globalAlpha = 0.35 + r() * 0.4;
    X.fillStyle = tint(r() < 0.5 ? '#6b3c22' : '#472a1c', L);
    X.beginPath();
    X.ellipse(a[0] + dx * t, a[1] + dy * t, 1 + r() * 3, w * (0.2 + r() * 0.3), Math.atan2(dy, dx), 0, 7);
    X.fill();
  }
  X.globalAlpha = 1;
}
const plateAt = (p, r, col, L) => {
  X.fillStyle = tint('#0e0d0d', L);
  X.fillRect(p[0] - r - 0.5, p[1] - r - 0.5, r * 2 + 1, r * 2 + 1);
  X.fillStyle = tint(col, L, 0.82);
  X.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  X.fillStyle = tint(col, L, 0.42);
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ])
    X.fillRect(p[0] + i * r * 0.55 - 0.4, p[1] + j * r * 0.55 - 0.4, 0.9, 0.9);
};
riverWorks = (Q, vis) => {
  {
    const bx = OX + bankAt(DAMROW) * CW,
      y = DAMROW * CH + 150,
      n = 10;
    if (Math.abs(y - camy) < 1300)
      for (let i = 0; i < n; i++) {
        const x = bx - 14 - i * 73;
        if (vis(x - 38, y, 130))
          Q.push([
            x - 38 + y + 17,
            7,
            () =>
              still('dam' + i, x - 38, y + 17, 84, 130, 62, () => {
                const L = lit(bx + 20, y + 60).map(v => v * 0.95 + 0.05);
                prism(x - 73, y, 73, 34, 0, 34, '#6c665f', L);
                prism(x - 73, y + 34, 73, 5, 0, 7, '#544f49', L);
                prism(x - 30, y - 6, 22, 46, 34, 62, '#59544f', L);
                prism(x - 32, y - 8, 26, 50, 62, 65, '#46423e', L);
                for (const e of [-26, -14])
                  flatQuad(
                    [
                      iso(x + e, y + 40.4, 42),
                      iso(x + e + 7, y + 40.4, 42),
                      iso(x + e + 7, y + 40.4, 55),
                      iso(x + e, y + 40.4, 55)
                    ],
                    '#0c0c0e',
                    L
                  );
                const P = (a, z, o = 34.5) => iso(x + a, y + o, z),
                  g = X.createLinearGradient(0, P(-60, 32)[1], 0, P(-45, 0, 46)[1]);
                g.addColorStop(0, tint('#3c5250', L, 0.9));
                g.addColorStop(0.6, tint('#8fa39e', L, 0.9));
                g.addColorStop(1, tint('#c3cfca', L, 0.95));
                X.globalAlpha = 0.82;
                X.fillStyle = g;
                X.beginPath();
                X.moveTo(...P(-66, 32));
                X.lineTo(...P(-38, 32));
                X.lineTo(...P(-34, 0, 48));
                X.lineTo(...P(-71, 0, 48));
                X.fill();
                for (let q = 0; q < 16; q++) {
                  const u = q / 15,
                    a = P(-66 + u * 28, 32),
                    b = P(-71 + u * 37, 0, 48);
                  X.globalAlpha = 0.2 + ((q * 7) % 5) * 0.1;
                  X.strokeStyle = tint(q % 3 ? '#dfe8e4' : '#31403f', L);
                  X.lineWidth = 0.7 + (q % 3) * 0.5;
                  X.beginPath();
                  X.moveTo(...a);
                  X.quadraticCurveTo(a[0] * 0.6 + b[0] * 0.4, a[1] * 0.5 + b[1] * 0.5, ...b);
                  X.stroke();
                }
                X.globalAlpha = 0.5;
                for (let q = 0; q < 9; q++) {
                  const p = P(-70 + q * 4.6, 0, 47 + (q % 2) * 4);
                  X.fillStyle = tint('#c9d4cf', L);
                  X.beginPath();
                  X.ellipse(p[0], p[1], 4 + (q % 3), 2, 0, 0, 7);
                  X.fill();
                }
                X.globalAlpha = 1; // a fall that stopped halfway down
              })
          ]);
      }
  }
  for (const [, r] of BRIDGES) {
    if (Math.abs(r * CH - camy) > 1400) continue;
    const wx = OX + westAt(r) * CW + ST,
      bx = OX + bankAt(r) * CW,
      n = 10,
      st = (bx - wx - 10) / n,
      lift = r === 22,
      col = lift ? '#5a6f62' : r === 19 ? '#6f6a60' : '#4c5c4d';
    for (const yy of [r * CH + 8, r * CH + 90])
      for (let i = 0; i < n; i++) {
        const x = bx - 6 - i * st;
        if (vis(x - st / 2, yy, 120))
          Q.push([
            x - st / 2 + yy,
            7,
            () =>
              still('tr' + r + '_' + yy + '_' + i, x - st / 2, yy, st * 0.5 + 14, st * 0.3 + 58, st * 0.3 + 14, () => {
                const L = lit(x - st / 2, r * CH + 50).map(v => v * 1.02 + 0.05),
                  hi = lift ? 26 : 46,
                  a = iso(x, yy),
                  b = iso(x, yy, hi),
                  c = iso(x - st, yy, hi),
                  d = iso(x - st, yy);
                girder(a, d, 3.4, col, L, 0.8);
                if (!lift) {
                  girder(d, b, 2.4, col, L, 0.86);
                  girder(a, c, 2.4, col, L, 0.92);
                } else {
                  for (const z of [9, 17]) girder(iso(x, yy, z), iso(x - st, yy, z), 1.5, col, L, 0.9);
                  for (let q = 1; q < 5; q++)
                    girder(iso(x - (st * q) / 5, yy), iso(x - (st * q) / 5, yy, hi), 1.3, col, L, 0.8);
                }
                girder(a, b, 3.2, col, L);
                girder(b, c, 3.8, col, L, 1.08);
                plateAt(b, 2.8, col, L);
                plateAt(a, 2.6, col, L);
              })
          ]);
      }
    if (lift) {
      const T = [wx + 170, bx - 180];
      for (const x of T)
        for (const yy of [r * CH + 4, r * CH + 88])
          if (vis(x, yy, 260))
            Q.push([
              x + yy + 10,
              7,
              () => {
                const ga = X.globalAlpha;
                X.globalAlpha = Math.abs(G.x - x) < 90 && Math.abs(G.y - r * CH - 50) < 130 ? 0.35 : 1;
                const near = yy > r * CH + 50;
                still('lt' + x + '_' + yy, x + 10, yy + 4, 120, 280, 34, () => {
                  const L = lit(x + 10, r * CH + 50).map(v => v * 1.02 + 0.06),
                    z1 = 196;
                  prism(x - 6, yy - 5, 32, 18, 0, 9, '#6c665f', L);
                  const leg = (e, f, k) => girder(iso(x + e, yy + f, 9), iso(x + e, yy + f, z1), 4.6, col, L, k);
                  leg(1, 0, 0.6);
                  leg(20, 0, 0.7);
                  for (let z = 12; z < 184; z += 24) {
                    girder(iso(x + 20, yy, z), iso(x + 20, yy + 7, z + 24), 1.2, col, L, 0.6);
                    girder(iso(x + 1, yy + 7, z), iso(x + 20, yy + 7, z + 24), 1.7, col, L, 0.85);
                    girder(iso(x + 20, yy + 7, z), iso(x + 1, yy + 7, z + 24), 1.7, col, L, 0.75);
                    girder(iso(x + 1, yy + 7, z + 24), iso(x + 20, yy + 7, z + 24), 1.5, col, L);
                  }
                  leg(1, 7, 0.95);
                  leg(20, 7, 1);
                  prism(x - 5, yy - 4, 31, 16, z1, z1 + 6, '#44544b', L);
                  prism(x - 1, yy - 1, 23, 10, z1 + 6, z1 + 9, '#38443d', L);
                  const w0 = iso(x + 10, yy + 4, z1 + 17);
                  for (const [R_, c, k] of [
                    [10, '#1a1918', 1],
                    [9, '#4a4f4a', 0.9],
                    [6.6, '#232423', 1]
                  ]) {
                    X.fillStyle = tint(c, L, k);
                    X.beginPath();
                    X.arc(w0[0], w0[1], R_, 0, 7);
                    X.fill();
                  }
                  X.strokeStyle = tint('#7d857d', L, 0.9);
                  X.lineWidth = 1.5;
                  for (let q = 0; q < 6; q++) {
                    X.beginPath();
                    X.moveTo(w0[0], w0[1]);
                    X.lineTo(w0[0] + Math.cos(q * 1.047 + 0.3) * 8, w0[1] + Math.sin(q * 1.047 + 0.3) * 8);
                    X.stroke();
                  }
                  X.strokeStyle = tint('#9aa39a', L);
                  X.lineWidth = 0.8;
                  X.beginPath();
                  X.arc(w0[0], w0[1], 9.4, 3.3, 5.6);
                  X.stroke();
                  X.fillStyle = tint('#5a5f5a', L);
                  X.beginPath();
                  X.arc(w0[0], w0[1], 2.4, 0, 7);
                  X.fill();
                  if (near) {
                    prism(x + 1, r * CH + 9, 19, 82, 180, 192, '#4e6156', L);
                    for (let q = 0; q < 6; q++)
                      girder(
                        iso(x + 20.4, r * CH + 9 + q * 13.6, 180),
                        iso(x + 20.4, r * CH + 22.6 + q * 13.6, 192),
                        1.4,
                        col,
                        L,
                        0.7
                      );
                    prism(x + 2, r * CH + 26, 17, 46, 122, 162, '#77716a', L);
                    for (const f of [34, 50, 66]) {
                      const a = iso(x + 10, r * CH + f, 162),
                        b = iso(x + 10, r * CH + f, 181);
                      X.strokeStyle = tint('#1c1a19', L);
                      X.lineWidth = 1.4;
                      X.beginPath();
                      X.moveTo(...a);
                      X.lineTo(...b);
                      X.stroke();
                    }
                    X.globalAlpha = 0.5;
                    for (let q = 0; q < 9; q++) {
                      const a = iso(x + 19.4, r * CH + 29 + q * 5, 160 - (q % 3) * 4);
                      X.fillStyle = tint(q % 2 ? '#3a3430' : '#8f3f24', L);
                      X.fillRect(a[0], a[1], 1.4, 8 + ((q * 5) % 17));
                    }
                    X.globalAlpha = 1;
                  }
                });
                X.globalAlpha = ga;
              }
            ]);
      for (const yy of [r * CH + 8, r * CH + 90])
        Q.push([
          (T[0] + T[1]) / 2 + yy + 60,
          7,
          () => {
            const L = AMBN.map(v => v / 255 + 0.03),
              a = iso(T[0] + 10, yy, 205),
              b = iso(T[1] + 10, yy, 205);
            for (const [o, s, w, c] of [
              [0, 15, 2.6, '#0d0d0d'],
              [0, 15, 1.1, '#6d746e'],
              [5, 25, 1.2, '#1b1b1a']
            ]) {
              X.strokeStyle = tint(c, L);
              X.lineWidth = w;
              X.beginPath();
              X.moveTo(a[0], a[1] + o);
              X.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + o + s * 2, b[0], b[1] + o);
              X.stroke();
            }
          }
        ]);
    }
  }
};

// ponds, creeks and pools: the river's own water with a mud bank and stones, not a painted gradient
function pondIn(g, x, y, w, h, r2) {
  const oX = X;
  X = g;
  g.save();
  const edge = (m, k) => {
    const n = Math.ceil((w + h) / 11),
      P = [];
    for (let i = 0; i < n; i++) {
      const d = (i / n) * 2 * (w + h),
        a =
          d < w
            ? [d, 0, 0, -1]
            : d < w + h
              ? [w, d - w, 1, 0]
              : d < 2 * w + h
                ? [2 * w + h - d, h, 0, 1]
                : [0, 2 * (w + h) - d, -1, 0],
        q = m + r2(-k, k);
      P.push([x + a[0] + a[2] * q, y + a[1] + a[3] * q]);
    }
    g.beginPath();
    P.forEach((p, i) => {
      const z = P[(i + 1) % n];
      g.quadraticCurveTo(p[0], p[1], (p[0] + z[0]) / 2, (p[1] + z[1]) / 2);
    });
    g.closePath();
  };
  g.fillStyle = '#2f2a2166';
  edge(9, 3);
  g.fill();
  g.fillStyle = '#3a3327';
  edge(5, 2.4);
  g.fill();
  g.fillStyle = '#231f19';
  edge(1.5, 1.6);
  g.fill();
  edge(-2, 1.8);
  g.save();
  g.clip();
  layTile(TWATER(), x - 12, y - 12, w + 24, h + 24);
  g.strokeStyle = '#0a121499';
  g.lineWidth = 12;
  edge(-1, 1.5);
  g.stroke();
  g.strokeStyle = '#0a121455';
  g.lineWidth = 30;
  edge(-1, 2);
  g.stroke();
  g.restore();
  for (let i = 0, n = Math.round((w + h) / 13); i < n; i++) {
    const d = r2(0, 2 * (w + h)),
      px = d < w ? d : d < w + h ? w : d < 2 * w + h ? 2 * w + h - d : 0,
      py = d < w ? 0 : d < w + h ? d - w : d < 2 * w + h ? h : 2 * (w + h) - d,
      s = r2(1.6, 4.6),
      X0 = x + px + r2(-3, 5),
      Y0 = y + py + r2(-3, 5);
    g.fillStyle = '#12100d88';
    g.beginPath();
    g.ellipse(X0 + 1.2, Y0 + 1.2, s, s * 0.8, d, 0, 7);
    g.fill();
    g.fillStyle = ['#5b564c', '#4a463e', '#69635a', '#3f3d38'][i % 4];
    g.beginPath();
    g.ellipse(X0, Y0, s, s * 0.78, d, 0, 7);
    g.fill();
    g.fillStyle = '#a49c8a33';
    g.beginPath();
    g.ellipse(X0 - s * 0.25, Y0 - s * 0.25, s * 0.5, s * 0.35, d, 0, 7);
    g.fill();
  }
  g.restore();
  X = oX;
}
// the falls: wet ledges, and thin water that breaks over them
function fallsAt(x, y, w, h, L) {
  const S = [
      [0, 13.5, 62, 40],
      [14, 27.5, 40, 18],
      [27, 40.5, 18, 0]
    ],
    N = i => {
      const v = Math.sin(i * 127.1 + x) * 43758.5;
      return v - Math.floor(v);
    };
  still('fall' + x + ',' + y, x + w / 2, y + h / 2, 150, 150, 100, () => {
    const M = lit(x + w / 2, y + h).map(v => v * 1.1 + 0.04);
    for (const [a, , z] of S) prism(x + a, y, 13.5, h, 0, z, '#4b4640', M);
    let n = 0;
    for (const [, b, z, z0] of S)
      for (let v = 4; v < h - 6; n++) {
        const q = 7 + N(n) * 15;
        flatQuad(
          [
            iso(x + b + 0.2, y + v, z - 1),
            iso(x + b + 0.2, y + Math.min(h - 3, v + q - 1.6), z - 1 - N(n + 9) * 3),
            iso(x + b + 0.2, y + Math.min(h - 3, v + q - 1.6), z0 + 1 + N(n + 5) * 7),
            iso(x + b + 0.2, y + v, z0 + 1)
          ],
          ['#3b3833', '#57524a', '#2f3230', '#464d42'][n % 4],
          M,
          1
        );
        v += q;
      }
  });
  X.save();
  X.lineCap = 'round';
  let k = 0;
  for (const [, b, z, z0] of S) {
    for (let i = 0; i < 26; i++, k++) {
      const v = y + 12 + ((i + N(k) * 0.9) * (h - 24)) / 26,
        thick = 0.8 + N(k + 40) * 2.6,
        gap = N(k + 80) < 0.2;
      if (gap) continue;
      const g0 = iso(x + b + 0.5, v, z + 0.5),
        g1 = iso(x + b + 2 + N(k + 3) * 2, v + (N(k + 7) - 0.5) * 3, z0);
      X.strokeStyle = tint('#8fa6a2', L, 0.85);
      X.globalAlpha = 0.2 + N(k + 20) * 0.28;
      X.lineWidth = thick * 1.7;
      X.beginPath();
      X.moveTo(...g0);
      X.lineTo(...g1);
      X.stroke();
      const o = (tick * (1.2 + N(k + 11) * 0.8) + N(k + 60)) % 1,
        o2 = Math.min(1, o + 0.28);
      X.strokeStyle = tint('#c9d6d2', L, 0.95);
      X.globalAlpha = 0.55 * Math.sin(Math.PI * Math.min(1, o + 0.1));
      X.lineWidth = thick * 0.55;
      X.beginPath();
      X.moveTo(g0[0] + (g1[0] - g0[0]) * o, g0[1] + (g1[1] - g0[1]) * o);
      X.lineTo(g0[0] + (g1[0] - g0[0]) * o2, g0[1] + (g1[1] - g0[1]) * o2);
      X.stroke();
    }
    if (z0 >= 0)
      for (let i = 0; i < 16; i++) {
        const p = iso(
            x + b + 3 + N(i + z) * 4 + Math.sin(tick * 1.4 + i) * 1.5,
            y + 14 + ((i + N(i + 30 + z)) * (h - 28)) / 16,
            z0 + 1
          ),
          q = 0.5 + 0.5 * Math.sin(tick * 2.2 + i * 1.9);
        X.globalAlpha = (0.1 + 0.14 * q) * (z0 ? 0.8 : 1.1);
        X.fillStyle = tint('#b9c8c3', L, 0.95);
        X.beginPath();
        X.ellipse(p[0], p[1], (z0 ? 4 : 8) + q * 3, (z0 ? 2 : 3.6) + q, 0, 0, 7);
        X.fill();
      }
  }
  X.restore();
}
