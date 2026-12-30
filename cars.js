// Slack Water: the cars themselves, turned any way they were left. Sedans, wagons, pickups and vans, in the colors people
// bought them in, with eleven years of river on them.

const CPAINT = ['#6d7a7b', '#84473a', '#97907f', '#46535a', '#5b6b52', '#a08a55', '#3d4a66', '#7c7f82'];
const carCol = s => CPAINT[Math.floor(s.car * 997) % CPAINT.length];
// a pane that has been hit. at(r, q): r runs -1 to 1 across it, q 0 to 1 up it. Laminated glass holds together: it goes white
// around the blow, cracks run out from it and rings run round it. gone: most of it has dropped out and teeth are left in the frame
function brokenPane(at, seed, L, gone) {
  const rn = seeded(seed * 97 + 11);
  for (let i = 0; i < 3; i++) rn();
  const cx = (rn() - 0.5) * 0.7,
    cy = 0.34 + rn() * 0.3,
    n = 13 + ((rn() * 4) | 0),
    A = Array.from({ length: n }, (_, i) => ((i + 0.15 + rn() * 0.7) / n) * 6.2832),
    path_ = pts => {
      X.beginPath();
      pts.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    },
    pt = (a, d) => at(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.62),
    col = (c, k) => tint(c, L, k);
  X.save();
  path_([at(-1, 0), at(1, 0), at(1, 1), at(-1, 1)]);
  X.closePath();
  X.clip();
  X.lineJoin = 'miter';
  X.lineCap = 'butt';
  if (gone) {
    // the dark inside, and a ring of teeth
    X.fillStyle = col('#07080a');
    const T = [];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.2832,
        far = Math.min(1 / Math.max(0.01, Math.abs(Math.cos(a))), 1 / Math.max(0.01, Math.abs(Math.sin(a)))),
        d = far * (i % 2 ? 0.93 : 0.62 + rn() * 0.26);
      T.push(at(Math.cos(a) * d, 0.5 + Math.sin(a) * d * 0.5));
    }
    path_(T);
    X.closePath();
    X.fill();
    X.strokeStyle = col('#93a9ab');
    X.lineWidth = 0.35;
    X.stroke();
    X.globalAlpha = 0.35;
    X.fillStyle = col('#8fa5a8');
    for (let i = 0; i < 9; i++) {
      const t = T[(i * 2 * 3) % 30],
        q = T[((i * 2 * 3) % 30) + 1];
      path_([t, q, [(t[0] + q[0]) / 2 + 1.4, (t[1] + q[1]) / 2 - 0.8]]);
      X.fill();
    }
    X.restore();
    return;
  }
  // crazed white near the blow, a cell at a time
  const rings = [0.13, 0.26, 0.42, 0.62, 0.9];
  for (let k = 0; k < rings.length; k++)
    for (let i = 0; i < n; i++) {
      const a = A[i],
        b = A[(i + 1) % n] + (i === n - 1 ? 6.2832 : 0),
        d0 = k ? rings[k - 1] : 0.05,
        d1 = rings[k] * (0.92 + rn() * 0.16);
      X.globalAlpha = [0.62, 0.44, 0.27, 0.14, 0.06][k] * (0.45 + rn() * 0.9);
      X.fillStyle = col(rn() < 0.3 ? '#dfe8e6' : '#7f9496');
      path_([pt(a, d0), pt(b, d0), pt(b, d1), pt(a, d1)]);
      X.fill();
    }
  // cracks out to the frame, each with a kink or two and sometimes a fork
  for (let i = 0; i < n; i++) {
    let a = A[i];
    const P_ = [pt(a, 0.05)];
    for (let d = 0.2; d < 2.2; d += 0.24 + rn() * 0.2) {
      a += (rn() - 0.5) * 0.13;
      P_.push(pt(a, d));
      if (rn() < 0.2 && d > 0.3) {
        const f = a + (rn() < 0.5 ? -1 : 1) * (0.3 + rn() * 0.3);
        X.globalAlpha = 0.5;
        X.strokeStyle = col('#a9bdbd');
        X.lineWidth = 0.22;
        path_([pt(a, d), pt(f, d + 0.2), pt(f + 0.1, d + 0.45)]);
        X.stroke();
      }
      if (rn() < 0.12 && d > 0.6) break;
    }
    X.globalAlpha = 0.55;
    X.strokeStyle = '#05070a';
    X.lineWidth = 0.55;
    path_(P_.map(p => [p[0] + 0.3, p[1] + 0.3]));
    X.stroke();
    X.globalAlpha = 0.9;
    X.strokeStyle = col('#c9d8d6');
    X.lineWidth = 0.3;
    path_(P_);
    X.stroke();
  }
  // rings, broken here and there
  X.lineWidth = 0.26;
  X.strokeStyle = col('#b4c6c6');
  rings.forEach((r, k) => {
    for (let i = 0; i < n; i++) {
      if (rn() < 0.12 + k * 0.15) continue;
      const b = A[(i + 1) % n] + (i === n - 1 ? 6.2832 : 0);
      X.globalAlpha = 0.85 - k * 0.13;
      path_([pt(A[i], r * (0.95 + rn() * 0.1)), pt((A[i] + b) / 2, r * 0.93), pt(b, r * (0.95 + rn() * 0.1))]);
      X.stroke();
    }
  });
  // the hole itself
  X.globalAlpha = 1;
  X.fillStyle = '#040405';
  path_(A.filter((_, i) => i % 2 === 0).map(a => pt(a, 0.045 + rn() * 0.055)));
  X.closePath();
  X.fill();
  X.restore();
}
function carFrame(s) {
  // a point on the car: f along it, r across it toward us, u up
  const a = s.yaw || 0,
    c = Math.cos(a),
    n = Math.sin(a),
    x = s.x + s.w / 2,
    y = s.y + s.h / 2,
    m = c - n >= 0 ? 1 : -1; // so that positive r is always the side we see
  return {
    P: (f, r, u) => iso(x + c * f - n * r * m, y + n * f + c * r * m, u),
    nose: c + n >= 0, // the front end faces us
    flank: 0.5 + 0.34 * clamp(Math.abs(c) * 0.9 + 0.1, 0, 1), // light on the side we see
    end: 0.5 + 0.34 * clamp(Math.abs(n) * 0.9 + 0.1, 0, 1)
  };
}
function drawCar(s, L) {
  const { P, nose, flank, end } = carFrame(s),
    { L: l, B: b, ck: k } = s,
    v = Math.floor(s.car * 9973),
    c = carCol(s),
    glass = '#1d262a',
    e = nose ? 1 : -1, // the end we see
    op = carOpen(s),
    way = (s.cid || 0) % 3;
  // a slab from f0 to f1, b wide, u0 to u1, pulled in at the top by t (ends) and w (sides)
  const slab = (f0, f1, h, u0, u1, col, t0 = 0, t1 = 0, w = 0, top = 1) => {
    const E = e > 0 ? f1 : f0,
      T = e > 0 ? f1 - t1 : f0 + t0;
    flatQuad([P(T, -h + w, u1), P(T, h - w, u1), P(E, h, u0), P(E, -h, u0)], col, L, end);
    flatQuad([P(f0 + t0, h - w, u1), P(f1 - t1, h - w, u1), P(f1, h, u0), P(f0, h, u0)], col, L, flank);
    if (top)
      flatQuad(
        [P(f0 + t0, -h + w, u1), P(f1 - t1, -h + w, u1), P(f1 - t1, h - w, u1), P(f0 + t0, h - w, u1)],
        col,
        L,
        top
      );
  };
  const line = (A, w, col, q = 1) => {
    X.strokeStyle = tint(col, L, q);
    X.lineWidth = w;
    X.beginPath();
    A.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.stroke();
  };
  X.lineCap = 'butt';
  X.lineJoin = 'round';
  // under it
  flatQuad([P(-l, -b, 0), P(l, -b, 0), P(l, b + 1.5, 0), P(-l, b + 1.5, 0)], '#0b090a', L, 0.8);
  const roof = k === 'van' ? 32 : k === 'pickup' ? 27 : 26,
    belt = k === 'van' ? 17 : 15.5,
    // where the cabin begins and ends, and how far each window leans
    [c0, c1, lean0, lean1] = {
      sedan: [-15, 13, 6, 6],
      wagon: [-27, 12, 2.5, 6],
      pickup: [-5, 14, 1.5, 6],
      van: [-28.5, 20, 0.5, 6]
    }[k];
  slab(-l, l, b, 3.5, belt, c, 0.8, 1.2, 0.5);
  // sill, bumpers and a crease down the side
  flatQuad([P(-l, b + 0.1, 5.4), P(l, b + 0.1, 5.4), P(l, b + 0.1, 3.5), P(-l, b + 0.1, 3.5)], '#231d1c', L, 0.8);
  line([P(-l + 2, b, 11.6), P(l - 2, b, 11.6)], 0.8, c, flank * 1.45);
  slab(e * l - (e > 0 ? 1.2 : 0.4), e * l + (e > 0 ? 0.4 : 1.2), b - 0.6, 5, 7.8, '#8a8880');
  // lights and plate on the end we see
  const Y = e * l + e * 0.3;
  for (const r of [-b + 3.4, b - 3.4])
    flatQuad(
      [P(Y, r - 2.4, 12.6), P(Y, r + 2.4, 12.6), P(Y, r + 2.4, 9.4), P(Y, r - 2.4, 9.4)],
      nose ? (v % 5 ? '#d5cbb0' : '#2a2624') : '#8c2a22',
      L,
      1.05
    );
  if (nose) {
    flatQuad([P(Y, -5.4, 12), P(Y, 5.4, 12), P(Y, 5.4, 9), P(Y, -5.4, 9)], '#191718', L);
    line([P(Y, -5, 10.5), P(Y, 5, 10.5)], 0.6, '#7e7c76');
  } else flatQuad([P(Y, -2.8, 11), P(Y, 2.8, 11), P(Y, 2.8, 8.6), P(Y, -2.8, 8.6)], '#c9c2a4', L);
  // hood seam, and rust where the water stood
  if (nose || k === 'sedan') line([P(c1 + 1, -b + 2, belt + 0.1), P(c1 + 1, b - 2, belt + 0.1)], 0.7, '#1c1817', 0.9);
  for (let i = 0; i < 3; i++) {
    const f = -l + 4 + ((v * (i + 3) * 7) % (l * 2 - 12)),
      w = 3 + ((v >> i) % 5);
    flatQuad(
      [P(f, b + 0.15, 7 + (i % 2) * 2), P(f + w, b + 0.15, 8), P(f + w + 1.4, b + 0.15, 5), P(f - 1, b + 0.15, 5)],
      '#5c3a2a',
      L,
      flank
    );
  }
  if (v % 3 === 0)
    flatQuad(
      [P(l - 12, -6, belt + 0.1), P(l - 5, -4, belt + 0.1), P(l - 6, 3, belt + 0.1), P(l - 13, 1, belt + 0.1)],
      '#5c3a2a',
      L,
      0.8
    );
  // the trunk stands open once somebody has been in it
  const lid = op && way !== 1;
  const trunk = () => {
    const t0 = -l + 2,
      t1 = k === 'pickup' ? -l + 12 : Math.min(c0 - 1, -l + 13);
    if (k === 'pickup' || k === 'van' || k === 'wagon') {
      // tailgate, or a back door swung wide
      const z = k === 'pickup' ? 14 : roof - 2;
      flatQuad([P(-l, -b + 1, 5.5), P(-l, b - 1, 5.5), P(-l, b - 1, z), P(-l, -b + 1, z)], '#0d0b0c', L);
      k === 'pickup'
        ? flatQuad([P(-l, -b + 1, 6), P(-l, b - 1, 6), P(-l - 9, b - 1, 5), P(-l - 9, -b + 1, 5)], c, L, 0.95)
        : flatQuad([P(-l, b - 1, 6), P(-l - 11, b + 4, 6), P(-l - 11, b + 4, z), P(-l, b - 1, z)], c, L, 0.8);
      return;
    }
    flatQuad(
      [P(t0, -b + 2, belt + 0.2), P(t1, -b + 2, belt + 0.2), P(t1, b - 2, belt + 0.2), P(t0, b - 2, belt + 0.2)],
      '#0d0b0c',
      L
    );
    const A = [
      P(t1, -b + 2, belt + 0.4),
      P(t1, b - 2, belt + 0.4),
      P(t1 - 7, b - 2, belt + 17),
      P(t1 - 7, -b + 2, belt + 17)
    ];
    flatQuad(A, c, L, 0.92);
    line([...A, A[0]], 0.9, c, 0.4);
  };
  if (lid && !nose && k === 'sedan') trunk();
  if (k === 'pickup') {
    // the bed, and whatever is still in it
    flatQuad(
      [
        P(-l + 2, -b + 2.4, belt + 0.1),
        P(c0 - 1.4, -b + 2.4, belt + 0.1),
        P(c0 - 1.4, b - 2.4, belt + 0.1),
        P(-l + 2, b - 2.4, belt + 0.1)
      ],
      '#1f1b1a',
      L
    );
    flatQuad(
      [
        P(-l + 2, -b + 2.4, belt + 0.1),
        P(c0 - 1.4, -b + 2.4, belt + 0.1),
        P(c0 - 1.4, -b + 2.4, 9),
        P(-l + 2, -b + 2.4, 9)
      ],
      c,
      L,
      0.42
    );
    if (v % 2) slab(-l + 7, -l + 15, 5, 9, belt + 3, '#6a5a3e');
  }
  // cabin: glass all round, then posts, then the roof
  slab(c0, c1, b - 1.4, belt, roof, glass, lean0, lean1, 1.8, 0);
  const side = u => b - 1.4 - (1.8 * (u - belt)) / (roof - belt),
    at = (f, u) => P(f, side(u) + 0.1, u),
    lerp = (f0, f1, u) => f0 + ((f1 - f0) * (u - belt)) / (roof - belt),
    posts = { sedan: [0, 1], wagon: [-14, -1, 0.5], pickup: [], van: [-9, 6] }[k];
  if (k === 'van') {
    // a panel van has no windows behind the front seats
    flatQuad([at(c0, belt), at(6, belt), at(6, roof), at(c0 + lean0, roof)], c, L, flank);
    line([at(-9, belt), at(-9, roof - 1)], 0.8, c, 0.35);
    if (!nose)
      flatQuad(
        [
          P(c0 - 0.1, -b + 2, belt),
          P(c0 - 0.1, b - 1.4, belt),
          P(c0 + lean0, b - 3.2, roof),
          P(c0 + lean0, -b + 3.6, roof)
        ],
        c,
        L,
        end
      );
  }
  for (const f of posts) line([at(f, belt), at(f, roof)], 1.7, c, flank);
  line([at(c0, belt), at(c0 + lean0, roof)], 2, c, flank);
  line([at(c1, belt), at(lerp(c1, c1 - lean1, roof), roof)], 2, c, flank);
  {
    // light along the pane, or a hole in it
    const E = e > 0 ? [c1, c1 - lean1] : [c0, c0 + lean0],
      h = b - 2.4,
      G_ = (r, q) => P(E[0] + (E[1] - E[0]) * q + e * 0.1, r * (1 - q * 0.12), belt + (roof - belt) * q);
    if (!(k === 'van' && !nose)) {
      if (v % 4 === 1) {
        brokenPane((r, q) => G_(r * h, q), v, L, v % 8 === 5);
      } else flatQuad([G_(-h * 0.7, 0.1), G_(-h * 0.45, 0.1), G_(-h * 0.1, 0.92), G_(-h * 0.35, 0.92)], '#4c5e62', L);
    }
  }
  if (v % 5 === 3 && k !== 'van') {
    const f0 = k === 'pickup' ? 0 : 2,
      f1 = k === 'pickup' ? c1 - 3 : 11.5;
    brokenPane(
      (r, q) => at(f0 + ((r + 1) / 2) * (f1 - f0) * (1 - q * 0.12), belt + 0.6 + (roof - belt - 1.2) * q),
      v + 7,
      L,
      v % 2
    );
  }
  slab(c0 + lean0, c1 - lean1, b - 3.2, roof, roof + 1.2, c);
  if (v % 5 === 2 && k !== 'pickup')
    for (const f of [c0 + lean0 + 4, c1 - lean1 - 4])
      line([P(f, -b + 3, roof + 2), P(f, b - 3, roof + 2)], 1.3, '#3a3634');
  // doors
  for (const f of k === 'pickup' ? [-4, 13] : k === 'van' ? [6, 17] : [-13, 0, 12])
    line([P(f, b + 0.15, 6), P(f, b + 0.15, belt)], 0.7, c, 0.42);
  for (const f of k === 'pickup' ? [-1] : k === 'van' ? [8] : [-10.5, 2.5])
    line([P(f, b + 0.3, 13), P(f + 3, b + 0.3, 13)], 1, '#1c1918');
  if (op && way) {
    const [f0, f1] = k === 'pickup' || k === 'van' ? [5, 16] : [0.5, 12];
    flatQuad([P(f0, b + 0.3, 5), P(f1, b + 0.3, 5), P(f1, b - 1.5, roof - 2), P(f0, b - 1.5, roof - 2)], '#0d0b0c', L);
    flatQuad(
      [P(f0 + 2, b + 0.4, 7), P(f1 - 2, b + 0.4, 7), P(f1 - 2, b + 0.4, 13), P(f0 + 2, b + 0.4, 13)],
      '#4a3a30',
      L,
      0.8
    );
    flatQuad([P(f1, b, 5), P(f1 + 4, b + 13, 5), P(f1 + 4, b + 13, belt), P(f1, b, belt)], c, L, 0.74);
    line(
      [P(f1, b, belt), P(f1 - 0.6, b - 1, roof - 2), P(f1 + 3.6, b + 12, roof - 3), P(f1 + 4, b + 13, belt)],
      1.5,
      c,
      0.9
    );
  }
  // wheels, on the side we see; now and then one is flat or gone
  for (const [f, i] of [
    [-l + 10, 0],
    [l - 10, 1]
  ]) {
    const gone = (v >> (3 + i)) % 7 === 0,
      R_ = gone ? 3.4 : 5.4,
      rim = (q, col, kk) => {
        X.fillStyle = tint(col, L, kk);
        X.beginPath();
        for (let j = 0; j <= 14; j++) {
          const t = (j / 14) * 6.2832,
            p = P(f + Math.cos(t) * q, b + 0.7, R_ + Math.sin(t) * q);
          j ? X.lineTo(...p) : X.moveTo(...p);
        }
        X.fill();
      };
    X.fillStyle = tint('#0c0a0b', L);
    X.beginPath();
    for (let j = 0; j <= 10; j++) {
      const t = (j / 10) * 3.1416,
        p = P(f + Math.cos(t) * 6.8, b + 0.4, 4 + Math.sin(t) * 7.4);
      j ? X.lineTo(...p) : X.moveTo(...p);
    }
    X.fill();
    if (gone) rim(3, '#5d5650', 0.9);
    else {
      rim(5.4, '#1c191a', 1);
      rim(2.7, '#7d7771', 0.95);
      rim(1, '#2c2a2a', 1);
    }
  }
  if (lid && (nose || k !== 'sedan') && !(nose && k !== 'sedan')) trunk();
  if (op)
    for (const [f, r, q] of [
      [-14, b + 9, '#c9bda6'],
      [-5, b + 13, '#7d5a52'],
      [4, b + 8, '#8f8566']
    ]) {
      const p = P(f + (s.cid % 5), r, 0);
      X.fillStyle = tint(q, L, 0.9);
      X.beginPath();
      X.ellipse(p[0], p[1], 3.6, 1.8, f, 0, 7);
      X.fill();
    }
}
{
  const d0 = drawLow0;
  drawLow0 = o => {
    if (o.k !== 'car') return d0(o);
    drawCar(
      o.s,
      lit(o.x + o.w / 2, o.y + o.h + 8).map(v => v * 1.1 + 0.03)
    );
  };
}

/* ---------- painted spaces ---------- */
{
  const c0 = chunk;
  chunk = b => {
    const o = c0(b),
      S = o && !o.spaces && STALLS.get(b.c + ',' + b.r);
    if (!S) return o;
    o.spaces = 1;
    const g = o.getContext('2d'),
      r = seeded(b.c * 131 + b.r * 17 + 5);
    g.save();
    g.setTransform(CS, 0, 0, CS, (ST - b.x) * CS, (ST - b.y) * CS);
    g.lineCap = 'round';
    for (const q of S) {
      const w = 20,
        l = 34,
        side = (n, e) => (q.a ? [q.x + n * w, q.y + e * l] : [q.x + e * l, q.y + n * w]);
      for (const n of q.n ? [1] : [-1, 1]) {
        // worn paint: a few strokes with gaps, never one clean line
        let t = -1;
        while (t < 1) {
          const u = Math.min(1, t + 0.2 + r() * 0.5);
          g.globalAlpha = 0.16 + r() * 0.3;
          g.strokeStyle = '#d8d2bd';
          g.lineWidth = 2 + r();
          g.beginPath();
          g.moveTo(...side(n, t));
          g.lineTo(...side(n, u));
          g.stroke();
          t = u + r() * 0.16;
        }
      }
    }
    g.restore();
    return o;
  };
}
