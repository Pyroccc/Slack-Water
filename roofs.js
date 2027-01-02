// Slack Water: roofs. Tar, gravel, tin, patched felt, moss, each laid differently, and on top of them the things people bolted down and never took away.
const RKIND = 9;
let RATLAS = [];
const roofSkin = n =>
  (RATLAS[n] ??= (() => {
    const c = document.createElement('canvas'),
      S_ = 240;
    c.width = c.height = S_;
    const g = c.getContext('2d'),
      r = seeded(n * 811 + 77),
      q = (a, b) => a + r() * (b - a),
      kind = n % RKIND;
    for (let i = 0; i < 4; i++) r();
    const base = ['#3a3537', '#4b433b', '#40484a', '#3d3a34', '#4a3a34', '#343a37', '#514b43', '#2f3033', '#453f42'][
      kind
    ];
    g.fillStyle = base;
    g.fillRect(0, 0, S_, S_);
    const blot = (k, a, b, C) => {
      for (let i = 0; i < k; i++) softB(g, r() * S_, r() * S_, q(a, b), q(a, b) * 0.7, C[(r() * C.length) | 0], S_, S_);
    };
    if (kind === 1 || kind === 6) {
      for (let i = 0; i < 5200; i++) {
        g.fillStyle = ['#6d655a', '#332e2a', '#857b6d', '#57504a'][(r() * 4) | 0] + 'b0';
        g.fillRect(r() * S_, r() * S_, q(1, 2.6), q(1, 2));
      }
      blot(12, 14, 46, ['#2a262490', '#6d64547a', '#3f4a3070']);
    } // ballast
    else if (kind === 2) {
      for (let x = 0; x < S_; x += 11) {
        g.fillStyle = '#0005';
        g.fillRect(x, 0, 2, S_);
        g.fillStyle = '#ffffff16';
        g.fillRect(x + 2.5, 0, 2, S_);
      }
      for (let i = 0; i < 60; i++) {
        g.fillStyle = ['#7a4426', '#5e3420', '#8a5a34'][(r() * 3) | 0] + '70';
        const x = ((r() * 22) | 0) * 11;
        g.fillRect(x, r() * S_, 11, q(6, 60));
      }
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#5b6466';
        g.fillRect(q(0, 190), q(0, 190), q(24, 50), q(20, 46));
      }
    } // tin
    else if (kind === 3 || kind === 8) {
      const h = kind === 3 ? 30 : 38;
      for (let y = 0; y < S_; y += h) {
        g.fillStyle = ['#0000002a', '#ffffff0c', '#0000'][(r() * 3) | 0];
        g.fillRect(0, y, S_, h);
        g.strokeStyle = '#151214';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= S_; x += 20) g.lineTo(x, y + q(-1.4, 1.4));
        g.stroke();
        const x = q(20, 200);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + h);
        g.stroke();
      }
      for (let i = 0; i < 7; i++) {
        g.fillStyle = ['#262326', '#5a524c', '#2f2a28'][(r() * 3) | 0];
        g.save();
        g.translate(q(10, 220), q(10, 220));
        g.rotate(q(-0.3, 0.3));
        g.fillRect(-14, -9, q(18, 40), q(12, 26));
        g.restore();
      }
    } // felt in strips, patched
    else if (kind === 4) {
      for (let y = 0; y < S_; y += 9)
        for (let x = -((y / 9) % 2) * 7; x < S_; x += 14) {
          g.fillStyle = ['#5b4238', '#4b352e', '#6a4d40', '#3f2e29', '#57473c'][(r() * 5) | 0];
          if (r() > 0.04) g.fillRect(x + 0.6, y + 0.8, 12.6, 7.6);
        }
    } // slates
    else if (kind === 5) {
      blot(40, 10, 34, ['#4c5a30b0', '#3b4a28b0', '#5d6b3aa0', '#2a3320a0']);
      for (let i = 0; i < 700; i++) {
        g.strokeStyle = ['#6f7a40', '#8a8450', '#3f4a28'][(r() * 3) | 0] + 'b0';
        const x = r() * S_,
          y = r() * S_;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - q(1, 5), y - q(1, 5));
        g.stroke();
      }
    } // gone to moss
    else if (kind === 7) {
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = '#17161a';
        g.lineWidth = q(2, 5);
        g.beginPath();
        let x = r() * S_,
          y = r() * S_;
        g.moveTo(x, y);
        for (let k = 0; k < 4; k++)
          g.quadraticCurveTo((x += q(-26, 26)), (y += q(-26, 26)), (x += q(-20, 20)), (y += q(-20, 20)));
        g.stroke();
      }
      blot(8, 18, 44, ['#1b242890', '#40414580']);
    } // tar, brushed on over the cracks
    else {
      blot(16, 12, 40, ['#1a2226a0', '#544a4670', '#2a2628a0']);
      for (let y = q(8, 30); y < S_; y += q(22, 40)) {
        g.strokeStyle = '#1b181a';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(S_, y);
        g.stroke();
      }
    }
    for (let i = 0; i < 4 + r() * 4; i++) {
      const x = r() * S_,
        y = r() * S_,
        w = q(10, 30);
      g.fillStyle = '#12191d99';
      g.beginPath();
      g.ellipse(x, y, w, w * q(0.4, 0.8), r() * 3, 0, 7);
      g.fill();
      g.strokeStyle = '#7f8f9422';
      g.lineWidth = 1.4;
      g.stroke();
    }
    if (r() < 0.45) {
      const x = q(40, 200),
        y = q(40, 200);
      g.fillStyle = '#0d0b0c';
      g.beginPath();
      for (let a = 0; a < 9; a++) g.lineTo(x + Math.cos(a * 0.7) * q(8, 19), y + Math.sin(a * 0.7) * q(7, 16));
      g.fill();
      g.strokeStyle = '#6d5239';
      g.lineWidth = 3;
      for (const k of [-6, 5]) {
        g.beginPath();
        g.moveTo(x - 16, y + k);
        g.lineTo(x + 16, y + k + q(-4, 4));
        g.stroke();
      }
    }
    return c;
  })());
const TARRED = { stone: 1, theatre: 1 }; // landmarks with an ordinary flat roof
{
  const r0 = roof;
  const ROOFS = lru(170);
  roof = o => {
    if (o.k === 'wall' || (o.sty && !TARRED[o.sty]) || o.hs?.st === 'glass' || o.hs?.st === 'shack') return r0(o);
    const w = Math.round(o.w),
      h = Math.round(o.h),
      a = hq_(Math.round(o.x / 7), Math.round(o.y / 7), 401),
      n = (a * 27) | 0,
      fl = (hq_(o.x | 0, o.y | 0, 402) * 8) | 0,
      key = [o.k === 'hs' || o.k === 'mill' ? 1 : 0, n, fl, w, h, o.ex ? 1 : 0, o.ey ? 1 : 0].join();
    return ROOFS(key, () =>
      patina(
        paint(w, h, FQ * 0.75, g => {
          g.save();
          if (fl & 1) {
            g.translate(w, 0);
            g.scale(-1, 1);
          }
          if (fl & 2) {
            g.translate(0, h);
            g.scale(1, -1);
          }
          const s = roofSkin(n),
            k = 0.9 + (fl >> 2) * 0.25;
          for (let x = -((a * 90) | 0); x < w; x += 240 * k)
            for (let y = -(((a * 130) % 70) | 0); y < h; y += 240 * k) g.drawImage(s, x, y, 240 * k, 240 * k);
          g.restore();
          const e = o.k === 'mill' || o.k === 'hs',
            c = ['#6e5b50', '#7d766c', '#5b4a44', '#837060'][n % 4];
          g.fillStyle = c;
          if (e) {
            if (o.ex) g.fillRect(w - 6, 0, 6, h);
            if (o.ey) g.fillRect(0, h - 6, w, 6);
          } else {
            g.strokeStyle = c;
            g.lineWidth = 6;
            g.strokeRect(3, 3, w - 6, h - 6);
          }
          g.fillStyle = '#0005';
          if (!e) {
            g.fillRect(6, 6, w - 12, 4);
            g.fillRect(6, 6, 4, h - 12);
          }
        }),
        { e: 0.75, n: 0.55, d: 1, s: 0.8, t: 'soil', solid: 1, ox: (w * 13) % 256, oy: (h * 17) % 256 }
      )
    );
  };
}
/* ---------- what is up there ---------- */
const RTOP = 62,
  roofBits = o => {
    if (o.rb !== undefined) return o.rb;
    if (
      o.k === 'wall' ||
      o.k === 'gas' ||
      (o.sty && !TARRED[o.sty]) ||
      o.hs?.st === 'glass' ||
      o.hs?.st === 'shack' ||
      !(o.z > 40) ||
      Math.min(o.w, o.h) < 50
    )
      return (o.rb = 0);
    const L = [],
      u = i => hq_(Math.round(o.x) + i * 3, Math.round(o.y), 410 + i),
      n = 1 + ((u(0) * 2.7) | 0) + (o.w * o.h > 12000 ? 1 : 0),
      K_ = [
        'chim',
        'chim',
        'aerial',
        'aerial',
        'vent',
        'ac',
        'ac',
        'dish',
        'hatch',
        'pipe',
        'pipe',
        'tank',
        'pigeon',
        'sat'
      ];
    for (let i = 0; i < n; i++) {
      let k = K_[(u(i * 4 + 1) * K_.length) | 0];
      if (k === 'tank' && (L.some(q => q.k === 'tank') || o.w < 80)) k = 'vent';
      const x = 14 + u(i * 4 + 2) * (o.w - 30),
        y = 14 + u(i * 4 + 3) * (o.h - 30);
      if (L.some(q => hyp(q.x - x, q.y - y) < 26)) continue;
      L.push({ k, x, y, s: u(i * 4 + 4) });
    }
    return (o.rb = L.length ? L.sort((a, b) => a.x + a.y - b.x - b.y) : 0);
  };
function drawBits(o, z0) {
  const L = AMBN.map(v => (v / 255) * 1.05 + 0.02);
  for (const q of o.rb) {
    const x = o.x + q.x,
      y = o.y + q.y,
      s = q.s,
      bx = (dx, dy, w, h, a, b, c) => prism(x + dx, y + dy, w, h, z0 + a, z0 + b, c, L),
      ln = (A, B, c, w) => {
        X.strokeStyle = tint(c, L);
        X.lineWidth = w;
        X.beginPath();
        X.moveTo(...iso(x + A[0], y + A[1], z0 + A[2]));
        X.lineTo(...iso(x + B[0], y + B[1], z0 + B[2]));
        X.stroke();
      };
    X.lineCap = 'round';
    {
      const p = iso(x + 7, y + 7, z0);
      X.fillStyle = '#0005';
      X.beginPath();
      X.ellipse(p[0] + 3, p[1] + 1, 15, 7, 0, 0, 7);
      X.fill();
    }
    if (q.k === 'chim') {
      const h = 20 + s * 20,
        c = ['#7a4a3a', '#6b4038', '#7d6a58'][(s * 3) | 0];
      bx(-6, -5, 13, 10, 0, h, c);
      for (let i = 5; i < h; i += 5) {
        X.fillStyle = tint('#1f1512', L);
        const a = iso(x - 6, y + 5, z0 + i),
          b = iso(x + 7, y + 5, z0 + i);
        X.globalAlpha = 0.4;
        X.beginPath();
        X.moveTo(...a);
        X.lineTo(...b);
        X.strokeStyle = tint('#1f1512', L);
        X.lineWidth = 0.6;
        X.stroke();
        X.globalAlpha = 1;
      }
      bx(-8, -7, 17, 14, h, h + 3, '#8a7a6a');
      if (s > 0.4) for (const d of [-3, 3]) bx(d - 1.5, -1.5, 4, 4, h + 3, h + 9, '#9a5a3c');
    } else if (q.k === 'aerial') {
      const h = 34 + s * 20;
      ln([0, 0, 0], [s * 5 - 2, 0, h], '#8f8b84', 1.8);
      for (let i = 0; i < 4; i++) {
        const z = h - 3 - i * 5,
          w = 11 - i * 1.6;
        ln([-w + 1, -w * 0.5, z], [w + 1, w * 0.5, z + s * 3], '#a8a49a', 1.1);
      }
      ln([0, 0, h * 0.6], [16, 6, 0], '#5b5751', 0.7);
      ln([0, 0, h * 0.6], [-13, 10, 0], '#5b5751', 0.7);
    } else if (q.k === 'sat') {
      const h = 40 + s * 14;
      for (const [a, b] of [
        [-5, -5],
        [5, -5],
        [0, 6]
      ])
        ln([a, b, 0], [a * 0.2, b * 0.2, h], '#7d4434', 1.7);
      for (let i = 1; i < 5; i++) {
        const t = i / 5,
          k = 1 - t * 0.8,
          z = h * t;
        ln([-5 * k, -5 * k, z], [5 * k, -5 * k, z + 5], '#8a5040', 0.9);
        ln([5 * k, -5 * k, z], [0, 6 * k, z + 5], '#8a5040', 0.9);
      }
    } else if (q.k === 'vent') {
      bx(-6, -6, 12, 12, 0, 8, '#6d6a66');
      const p = iso(x, y, z0 + 15);
      X.fillStyle = tint('#8f8b84', L);
      X.beginPath();
      X.ellipse(p[0], p[1], 7.5, 6.6, 0, 0, 7);
      X.fill();
      X.strokeStyle = tint('#4a4744', L);
      X.lineWidth = 1;
      for (let i = -2; i < 3; i++) {
        X.beginPath();
        X.ellipse(p[0], p[1], Math.abs(i) * 3 + 0.4, 6.4, 0, i < 0 ? 1.57 : -1.57, i < 0 ? 4.71 : 1.57);
        X.stroke();
      }
    } else if (q.k === 'ac') {
      bx(-11, -8, 23, 17, 0, 3, '#3a3634');
      bx(-10, -7, 21, 15, 3, 16, s < 0.5 ? '#7d7f78' : '#6e685c');
      const p = iso(x + 0.5, y + 0.5, z0 + 16.2);
      X.fillStyle = tint('#262424', L);
      X.beginPath();
      X.ellipse(p[0], p[1], 8.4, 4.4, 0, 0, 7);
      X.fill();
      X.strokeStyle = tint('#8f8b84', L);
      X.lineWidth = 0.8;
      for (const e of [8.4, 5, 2]) {
        X.beginPath();
        X.ellipse(p[0], p[1], e, e * 0.52, 0, 0, 7);
        X.stroke();
      }
      const a = iso(x - 9, y + 8.2, z0 + 12),
        b = iso(x + 10, y + 8.2, z0 + 12);
      for (let i = 0; i < 4; i++) {
        X.strokeStyle = tint('#46453f', L);
        X.beginPath();
        X.moveTo(a[0], a[1] + i * 2.3);
        X.lineTo(b[0], b[1] + i * 2.3);
        X.stroke();
      }
    } else if (q.k === 'dish') {
      ln([0, 0, 0], [0, 0, 10], '#6d6a66', 2.4);
      const p = iso(x, y, z0 + 16);
      X.save();
      X.translate(p[0], p[1]);
      X.rotate(-0.5 - s * 0.5);
      X.fillStyle = tint('#5e5b56', L);
      X.beginPath();
      X.ellipse(0, 1, 11, 7.4, 0, 0, 7);
      X.fill();
      X.fillStyle = tint('#a8a498', L);
      X.beginPath();
      X.ellipse(0, 0, 10.4, 6.4, 0, 0, 7);
      X.fill();
      X.fillStyle = tint('#7a4a2c', L);
      X.globalAlpha = 0.5;
      X.beginPath();
      X.ellipse(3, 2, 4, 2.4, 0.4, 0, 7);
      X.fill();
      X.globalAlpha = 1;
      X.strokeStyle = tint('#4a4744', L);
      X.lineWidth = 1.1;
      X.beginPath();
      X.moveTo(-6, 3);
      X.lineTo(1, -9);
      X.lineTo(6, 3);
      X.stroke();
      X.restore();
    } else if (q.k === 'hatch') {
      bx(-9, -8, 19, 17, 0, 6, '#5b5650');
      flatQuad(
        s < 0.5
          ? [
              iso(x - 9, y - 8, z0 + 6.3),
              iso(x + 10, y - 8, z0 + 6.3),
              iso(x + 10, y + 9, z0 + 6.3),
              iso(x - 9, y + 9, z0 + 6.3)
            ]
          : [
              iso(x - 9, y - 8, z0 + 6),
              iso(x + 10, y - 8, z0 + 6),
              iso(x + 10, y - 11, z0 + 22),
              iso(x - 9, y - 11, z0 + 22)
            ],
        '#7a6f62',
        L
      );
      if (s >= 0.5)
        flatQuad(
          [
            iso(x - 7, y - 6, z0 + 6.3),
            iso(x + 8, y - 6, z0 + 6.3),
            iso(x + 8, y + 7, z0 + 6.3),
            iso(x - 7, y + 7, z0 + 6.3)
          ],
          '#0d0b0c',
          L
        );
    } else if (q.k === 'pipe') {
      for (const [a, b, h] of [
        [-5, 0, 13 + s * 9],
        [5, 3, 9]
      ]) {
        ln([a, b, 0], [a, b, h], '#2b2826', 5);
        ln([a, b, 0], [a, b, h], '#77716a', 3.4);
        const p = iso(x + a, y + b, z0 + h);
        X.fillStyle = tint('#4a4642', L);
        X.beginPath();
        X.moveTo(p[0] - 5, p[1] + 1);
        X.lineTo(p[0], p[1] - 5);
        X.lineTo(p[0] + 5, p[1] + 1);
        X.fill();
      }
    } else if (q.k === 'tank') {
      for (const [a, b] of [
        [-9, -9],
        [9, -9],
        [-9, 9],
        [9, 9]
      ])
        ln([a, b, 0], [a, b, 15], '#4b3a2c', 2.6);
      ln([-9, 9, 2], [9, 9, 13], '#4b3a2c', 1.2);
      const p = iso(x, y, z0 + 15),
        h = 26,
        g = X.createLinearGradient(p[0] - 16, 0, p[0] + 16, 0);
      g.addColorStop(0, tint('#4d3a2b', L));
      g.addColorStop(0.35, tint('#8a6b4c', L));
      g.addColorStop(1, tint('#3b2c21', L));
      X.fillStyle = g;
      X.beginPath();
      X.moveTo(p[0] - 15, p[1] - h);
      X.lineTo(p[0] - 15, p[1]);
      X.quadraticCurveTo(p[0], p[1] + 12, p[0] + 15, p[1]);
      X.lineTo(p[0] + 15, p[1] - h);
      X.fill();
      X.strokeStyle = tint('#241a13', L);
      X.lineWidth = 1;
      for (const v of [5, 14, 23]) {
        X.beginPath();
        X.moveTo(p[0] - 15, p[1] - v);
        X.quadraticCurveTo(p[0], p[1] - v + 11, p[0] + 15, p[1] - v);
        X.stroke();
      }
      X.fillStyle = tint('#5b4a3c', L);
      X.beginPath();
      X.moveTo(p[0] - 17, p[1] - h);
      X.lineTo(p[0], p[1] - h - 13);
      X.lineTo(p[0] + 17, p[1] - h);
      X.quadraticCurveTo(p[0], p[1] - h + 11, p[0] - 17, p[1] - h);
      X.fill();
    } else {
      bx(-12, -7, 24, 14, 0, 14, '#6b5540');
      bx(-13, -8, 26, 16, 14, 17, '#4a3d32');
      for (let i = 0; i < 4; i++) {
        const p = iso(x - 9 + i * 6, y + 7.3, z0 + 7);
        X.fillStyle = tint('#15100d', L);
        X.beginPath();
        X.arc(p[0], p[1], 2, 0, 7);
        X.fill();
      }
    }
  }
}
