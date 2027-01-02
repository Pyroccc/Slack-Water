// Slack Water: the city map, used in play and to choose where a new game starts.
const BN = {
  pick: 'The Arcade',
  lock: 'Federal Dam',
  cord: 'Checkpoint',
  surv: 'RPI and EMPAC',
  whel: 'Ironworks',
  coll: 'The Shacks',
  meri: 'Depot',
  calm: 'Oakwood'
};
const ST_ = {
  you: ['Yours', '#efe4cf'],
  ally: ['Allies', '#7fc4a6'],
  wary: ['Neutral', '#c9a35a'],
  enemy: ['Enemies', '#e2563a'],
  free: ['Unclaimed', '#8b8580']
};
function firstOwn() {
  const o = {};
  for (const b of blocks) {
    let best = '',
      bd = 3.05;
    for (const f of FK) {
      const [c, r] = FACTIONS[f].base,
        n = (Math.abs(Math.sin(b.c * 37.1 + b.r * 91.7 + FK.indexOf(f) * 5.3) * 999) % 1) * 0.9,
        d = hyp(c + 0.5 - b.c, r + 0.5 - b.r) + n + (b.c < bankAt(b.r) !== c < bankAt(r) ? 9 : 0);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    o[b.c + ',' + b.r] = best;
  }
  return o;
}
const startRep = (f, o) =>
  o === f ? 45 : relOf(f, o) * 38 + (['coll', 'calm'].includes(o) && relOf(f, o) === 0 ? -5 : 0);
const stand = (rep, me) => f =>
  !f ? 'free' : f === me ? 'you' : rep(f) < -30 ? 'enemy' : rep(f) > 25 ? 'ally' : 'wary';
/* the paper is turned so that up on the map is up on your screen: the city's own north lies along the diagonal */
const mvXY = p => mapXY({ _k: [MV.k, MV.x, MV.y] }, p.x, p.y),
  MS = Math.SQRT1_2,
  RW = (W + H) * MS,
  toM = (x, y) => [(x - y) * MS, (x + y) * MS],
  ofM = (u, v) => [(u + v) * MS, (v - u) * MS],
  mapXY = (c, x, y) => {
    const [k, u0, v0] = c._k,
      [u, v] = toM(x, y);
    return [(u - u0) * k, (v - v0) * k];
  },
  mapAt = (c, px, py) => {
    const [k, u0, v0] = c._k,
      [x, y] = ofM(px / k + u0, py / k + v0);
    return { x, y };
  },
  viewOn = (x, y, w, h, k) => {
    const [u, v] = toM(x, y);
    return { k, x: u - w / k / 2, y: v - h / k / 2 };
  };
// one window on the paper: w by h screen pixels, k screen pixels to a world pixel, its corner at x0, y0
function mapFrame(w, h, d, k, x0, y0) {
  const CR_ = [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h]
    ].map(([a, b]) => ofM(a / k + x0, b / k + y0)),
    bx0 = Math.min(...CR_.map(p => p[0])),
    by0 = Math.min(...CR_.map(p => p[1])),
    lw = (Math.max(...CR_.map(p => p[0])) - bx0) * k,
    lh = (Math.max(...CR_.map(p => p[1])) - by0) * k,
    TX = ((bx0 - by0) * MS - x0) * k,
    TY = ((bx0 + by0) * MS - y0) * k;
  return {
    bx0,
    by0,
    lw,
    lh,
    X1: x => (x - bx0) * k,
    Y1: y => (y - by0) * k,
    turned: g => g.setTransform(d * MS, d * MS, -d * MS, d * MS, d * TX, d * TY),
    flat: g => g.setTransform(d, 0, 0, d, 0, 0)
  };
}
const inkSheet = (g, F, k) => {
  g.fillStyle = svInk(g, 'sheet', F.X1, F.Y1, k);
  g.fillRect(-9, -9, F.lw + 18, F.lh + 18);
};
// Only what is measured on the ground, so a picture of it can be stretched to any zoom and still be the same drawing. Whatever keeps
// its size on the screen belongs in paintMap. Anything new that is read here has to be in landSig too, in mapland.js.
function paintLand(g, F, k, own, st) {
  const { X1, Y1, lw, lh } = F,
    inL = (x, y, m = 40) => x > -m && x < lw + m && y > -m && y < lh + m;
  F.turned(g);
  inkSheet(g, F, k);
  // the sheet it is drawn on, with a margin and a ruled edge
  for (const [m, c_] of [
    [150, '#0b0909'],
    [128, '#8b7c61'],
    [116, '#2a2523'],
    [30, '#6b5f4b'],
    [18, '#23201f']
  ]) {
    g.fillStyle = c_;
    const e = m * k;
    g.fillRect(X1(0) - e, Y1(0) - e, W * k + e * 2, H * k + e * 2);
  }
  {
    const line = (off, wd, c) => {
      g.lineWidth = wd;
      g.strokeStyle = c;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(X1(OX + bankAt(0) * CW + off), Y1(0));
      for (let r = 0; r < ROWS; r++) {
        const x = X1(OX + bankAt(r) * CW + off),
          nx = X1(OX + bankAt(r + 1) * CW + off);
        if (nx === x) g.lineTo(x, Y1((r + 1) * CH));
        else {
          g.lineTo(x, Y1((r + 0.6) * CH));
          g.bezierCurveTo(x, Y1((r + 1) * CH), nx, Y1((r + 1) * CH), nx, Y1((r + 1.4) * CH));
        }
      }
      g.lineTo(X1(OX + bankAt(ROWS - 1) * CW + off), Y1(H));
      g.stroke();
    };
    line(-CW * 0.88, CW * 1.86 * k, '#6f7f7a44');
    line(-CW * 0.88, CW * 1.76 * k, '#1d3a3e');
    for (let i = 1; i < 6; i++) line(-CW * 0.88, CW * (1.76 - i * 0.27) * k, '#142b3038'); // deeper toward the channel
    line(-CW * 0.88, CW * 1.76 * k, svInk(g, 'water', X1, Y1, k));
  }
  for (const [n, r] of [...BRIDGES, ['', DAMROW + 0.4]]) {
    const q = Math.floor(r),
      x0_ = X1(OX + westAt(q) * CW + 60),
      x1_ = X1(OX + bankAt(q) * CW + 30),
      y = Y1(r * CH + 50);
    g.strokeStyle = n ? '#a79e92' : '#77706a';
    g.lineWidth = (n ? 60 : 80) * k;
    g.beginPath();
    g.moveTo(x0_, y);
    g.lineTo(x1_, y);
    g.stroke();
    if (r === 22) {
      g.fillStyle = '#8fb39c';
      for (const x of [x0_ + 110 * k, x1_ - 110 * k]) g.fillRect(x - 24 * k, y - 60 * k, 48 * k, 120 * k);
    }
  }
  const RB_ = blocks.filter(b => isRural(b.c, b.r) && !own[b.c + ',' + b.r]),
    TREES_ = gdLay(g, own, X1, Y1, k, lw, lh).trees;
  ruralLand(g, RB_, X1, Y1, k);
  ruralRoads(g, X1, Y1, k);
  const INK = {},
    WASH = [],
    HATCH = [];
  for (const b of blocks) {
    const f = own[b.c + ',' + b.r];
    if (!f && isRural(b.c, b.r)) continue;
    const s = st(f),
      x = X1(b.x - 34),
      y = Y1(b.y - 34),
      bw = (b.w + 68) * k,
      bh = (b.h + 68) * k;
    if (x > lw || y > lh || x + bw < 0 || y + bh < 0) continue;
    if (f) WASH.push([b, FACTIONS[f].col, s === 'enemy' ? 0.3 : s === 'wary' ? 0.36 : s === 'you' ? 0.62 : 0.44]);
    if (b.k === 'pond' || b.k === 'creek') {
      const p = (INK.wet ??= new Path2D());
      if (b.k === 'pond') {
        p.moveTo(x + bw * 0.8, y + bh / 2);
        p.ellipse(x + bw / 2, y + bh / 2, bw * 0.3, bh * 0.26, 0, 0, 6.2832);
      } else p.rect(x, Y1(b.y + 90), bw, 150 * k);
    }
    if (s === 'enemy') HATCH.push([b, x, y, bw, bh]);
  }
  if (INK.wet) svWater(g, INK.wet, X1, Y1, k);
  svRelief(g, X1, Y1, k, lw, lh);
  // whose ground it is goes over the top as a wash, so the land still shows through it
  for (const [b, col, al] of WASH) {
    g.globalAlpha = al;
    g.fillStyle = col;
    cellPath(g, b, X1, Y1, k);
    g.fill();
  }
  g.globalAlpha = 1;
  for (const [b, x, y, bw, bh] of HATCH) {
    g.save();
    cellPath(g, b, X1, Y1, k);
    g.clip();
    g.strokeStyle = '#e2563a99';
    g.lineWidth = 11 * k;
    g.beginPath();
    for (let i = -bh * 1.6; i < bw * 1.6; i += 56 * k) {
      g.moveTo(x + i, y + bh * 1.4);
      g.lineTo(x + i + bh * 1.8, y - bh * 0.4);
    }
    g.stroke();
    g.restore();
  }
  cityRoads(g, X1, Y1, k, lw, lh);
  gdTrees(g, TREES_, X1, Y1, k, lw, lh);
  siltMap(g, X1, Y1, k);
  const bent = s => {
    const x = s.x + s.w / 2,
      y = s.y + s.h / 2,
      p = bend(x, y, k);
    return [p[0] - x, p[1] - y];
  };
  const RFS = [];
  for (const s of solids)
    if (opaque(s) && s.x > OX && s.x < W && !s.b && inL(X1(s.x), Y1(s.y), 60)) {
      const [bx, by] = bent(s);
      RFS.push([X1(s.x) + bx * k, Y1(s.y) + by * k, s.w * k, s.h * k, (s.x * 3 + s.y * 7) | 0]);
    }
  for (const q of BLD) {
    if (!inL(X1(q.x), Y1(q.y), q.w * k + 60)) continue;
    const [bx, by] = bent(q);
    RFS.push([X1(q.x) + bx * k, Y1(q.y) + by * k, q.w * k, q.h * k, (q.x * 3 + q.y * 7) | 0]);
  }
  svRoofs(g, RFS, k);
}
function paintMap(c, { own, st, me, sel, way, home, snags, marks, tasks, jobs }) {
  const w = c.clientWidth || 340,
    h = c.clientHeight || 300,
    d = Math.min(2, DPR()),
    V = (c._v ??= { k: w / RW, x: -H * MS, y: 0 });
  holdView(c, w, h);
  const { k, x: x0, y: y0 } = V;
  c.width = w * d;
  c.height = h * d;
  const g = c.getContext('2d'),
    F = mapFrame(w, h, d, k, x0, y0),
    { bx0, by0, lw, lh, X1, Y1 } = F,
    flat = () => F.flat(g),
    XY = (x, y) => [((x - y) * MS - x0) * k, ((x + y) * MS - y0) * k],
    inV = (x, y, m = 40) => x > -m && x < w + m && y > -m && y < h + m;
  c._k = [k, x0, y0];
  const Z = clamp(0.42 + ((k - 0.03) / 0.13) * 0.58, 0.42, 1),
    near = k > 0.075,
    // names come and go over a little stretch of the zoom, so that none of them is suddenly there
    seen = at => clamp((k - at) / (at * 0.09), 0, 1),
    ico = (x, y, fn) => {
      g.save();
      g.translate(x, y);
      g.scale(Z, Z);
      g.translate(-x, -y);
      fn();
      g.restore();
    }; // icons shrink as you pull back, and names drop away

  landShow(c, g, { w, h, d, k, x0, y0, F, own, st });
  F.turned(g);
  const inL = (x, y, m = 40) => x > -m && x < lw + m && y > -m && y < lh + m;
  // the lines below keep their width at every zoom, so they are drawn on the glass and not in the picture of the land
  const BORD = new Map();
  for (const b of blocks) {
    const f = own[b.c + ',' + b.r];
    if (!f || !inL(X1(b.x), Y1(b.y), (b.w + b.h) * k)) continue;
    for (const [q, r, dx, dy, dh] of [
      [0, -1, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [-1, 0, 0, 0, 1],
      [1, 0, 1, 0, 1]
    ]) {
      const o = own[b.c + q + ',' + (b.r + r)],
        col = ST_[st(f)][1];
      if (o === undefined || o === f) continue;
      if (!BORD.has(col)) BORD.set(col, svPath());
      edgePath(BORD.get(col), b.c + dx, b.r + dy, dh, X1, Y1, k);
    }
  }
  g.lineCap = g.lineJoin = 'round';
  for (const [col, p] of BORD) {
    g.strokeStyle = col;
    g.globalAlpha = 0.2;
    g.lineWidth = clamp(90 * k, 5, 16);
    g.stroke(p);
    g.globalAlpha = 1;
    g.lineWidth = 1.8;
    g.stroke(p);
  }
  for (const f of FK) {
    const m = campOf(f),
      s = st(me ? holdOf(f) : f),
      x = X1(m.x),
      y = Y1(m.y),
      q = 370 * k;
    for (const [lw_, col] of s === 'you'
      ? [
          [7, '#0d0a0b'],
          [4, '#ffd98a']
        ]
      : [[2, ST_[s][1]]]) {
      g.strokeStyle = col;
      g.lineWidth = lw_;
      g.strokeRect(x - q, y - q, q * 2, q * 2);
      for (const o of [ANNEX[f].H, ANNEX[f].M]) g.strokeRect(X1(o.x - 8), Y1(o.y - 8), (o.w + 16) * k, (o.h + 16) * k);
    }
  }
  for (const f of OUT) {
    const m = denMid(f),
      x = X1(m.x),
      y = Y1(m.y);
    g.strokeStyle = '#e2402e';
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.strokeRect(x - 400 * k, y - 215 * k, 800 * k, 430 * k);
    g.setLineDash([]);
  }
  if (sel) {
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.strokeRect(X1(sel.x - 40), Y1(sel.y - 40), (sel.w + 80) * k, (sel.h + 80) * k);
  }
  flat();
  g.font = '600 13px Barlow, sans-serif';
  g.textAlign = 'center';
  const slant = (t, x, y, a, col) => {
      const [u, v] = XY(x, y);
      if (!inV(u, v, 30)) return;
      g.save();
      g.translate(u, v);
      g.rotate(a);
      g.lineWidth = 3;
      g.lineJoin = 'round';
      g.strokeStyle = '#0d0a0be0';
      g.strokeText(t, 0, 4);
      g.fillStyle = col;
      g.fillText(t, 0, 4);
      g.restore();
    },
    lab = (t, x, y, c = '#efe4cf') => {
      if (!inV(x, y, 26)) return;
      const tw = g.measureText(t).width / 2 + 4;
      x = clamp(x, tw, w - tw);
      g.lineWidth = 3.5;
      g.strokeStyle = '#0d0a0be0';
      g.lineJoin = 'round';
      g.strokeText(t, x, y);
      g.fillStyle = c;
      g.fillText(t, x, y);
    };
  if (snags)
    for (const s of snags)
      if (s.show > 0) {
        const [x, y] = XY(s.x, s.y);
        g.fillStyle = '#fff';
        g.fillRect(x - 2, y - 2, 4, 4);
      }
  siltNames(g, XY, k);
  if (k > 0.15) {
    g.globalAlpha = seen(0.15);
    g.font = '12px Barlow, sans-serif';
    const r0 = Math.max(0, Math.floor(by0 / CH)),
      r1 = Math.min(ROWS, Math.ceil((by0 + lh / k) / CH)),
      c0 = Math.max(0, Math.floor(bx0 / CW)),
      c1 = Math.min(COLS - 1, Math.ceil((bx0 + lw / k) / CW));
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        if (!landAt(c, Math.min(r, ROWS - 1)) || isRural(c, r)) continue;
        if ((c + r * 2) % 4 === 0 && segT(c, r, 0) % 3 === 0)
          slant(EW[r] || '', c * CW + 260, r * CH + 50, 0.7854, '#9a9185');
        const n = nsAt(c, Math.min(r, ROWS - 1));
        if ((c * 2 + r) % 4 === 1 && n && segT(c, r, 1) % 3 === 0)
          slant(n, c * CW + 50, r * CH + 265, -0.7854, '#9a9185');
      }
    g.globalAlpha = 1;
  } // street names, once you are close enough to read them
  g.font = '600 12px Barlow, sans-serif';
  g.globalAlpha = seen(0.045);
  if (k > 0.045)
    for (const [t, c, r] of [
      ['Lansingburgh', 11.5, 3.5],
      ['Frear Park', 16.5, 17.5],
      ['North Central', 10.5, 15.2],
      ['Sycaway', 18.5, 20.5],
      ['Beman Park', 13, 22.2],
      ['Downtown', 6.6, 20.9],
      ['Prospect Park', 9.6, 28.2],
      ['Little Italy', 6.3, 28.6],
      ['Eastside', 17.5, 26],
      ['South Troy', 9.8, 32.2],
      ['Albia', 17, 32],
      ['Waterford', 3, 3.5],
      ['Van Schaick Island', 2.8, 13.6],
      ['Green Island', 1.9, 18],
      ['Watervliet', 1.5, 29.5]
    ])
      lab(t, ...XY(OX + c * CW, r * CH), '#b9ad9c');
  g.globalAlpha = seen(0.075);
  if (near) slant('Poesten Kill', OX + 14 * CW, 29 * CH + 285, 0.7854, '#a9cbc8');
  if (near) slant('Wynants Kill', OX + 14 * CW, 33 * CH + 285, 0.7854, '#a9cbc8');
  g.font = '11.5px Barlow, sans-serif';
  if (near)
    for (const [t, r] of BRIDGES) {
      const n = t.replace(' Bridge', '').replace(' Street', ' St');
      slant(n, OX + (bankAt(r) - 0.88) * CW, r * CH - 14 / k, 0.7854, '#c3d3cf');
    }
  g.globalAlpha = 1;
  g.save();
  g.translate(...XY(OX + 6.2 * CW, 11.6 * CH));
  g.rotate(-0.7854);
  lab0(g, 'Hudson');
  g.restore();
  const LR = FK.map(f => {
    const m = campOf(f),
      n = g.measureText(BN[f]).width / 2 + 14;
    const [x, y] = XY(m.x, m.y);
    return [x - n, y - 34, x + n, y + 16];
  });
  for (const [t, c, r] of LANDMARKS)
    if (k > 0.065 && !['Prospect Park', 'Frear Park', 'RPI campus'].includes(t)) {
      const [x, y] = XY(OX + (c + 0.62) * CW, (r + 0.62) * CH);
      if (!inV(x, y, 60)) continue;
      g.globalAlpha = seen(0.065);
      g.fillStyle = '#f0dfae';
      g.strokeStyle = '#0d0a0b';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628 - 1.57,
          q = i % 2 ? 2.6 : 6;
        g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      g.closePath();
      g.stroke();
      g.fill();
      g.font = '600 11.5px Barlow, sans-serif';
      if (k > 0.1) {
        g.globalAlpha = seen(0.1);
        const n = t.replace('Old gasholder house', 'Gasholder').replace('Troy Music Hall', 'Music Hall'),
          q = g.measureText(n).width / 2 + 3;
        for (const [dx, dy] of [
          [0, 17],
          [0, -9],
          [q + 8, 4],
          [-q - 8, 4]
        ]) {
          const B = [x + dx - q, y + dy - 12, x + dx + q, y + dy + 4];
          if (LR.some(o => B[0] < o[2] && B[2] > o[0] && B[1] < o[3] && B[3] > o[1])) continue;
          LR.push(B);
          lab(n, x + dx, y + dy, '#f0dfae');
          break;
        }
      }
    }
  g.globalAlpha = 1;
  g.font = '600 13px Barlow, sans-serif';
  for (const f of [...FK].sort((a, b) => (st(a) === 'you') - (st(b) === 'you') || (home?.b === a) - (home?.b === b))) {
    const m = campOf(f),
      own_ = me ? holdOf(f) : f,
      s = st(own_),
      [x, y] = XY(m.x, m.y),
      c = ST_[s][1],
      q = 370 * k,
      you = s === 'you',
      lit = home?.b === f, // the one you picked
      R1 = (you ? 21 : lit ? 17 : 14) * Math.max(lit ? 0.75 : 0.55, Z);
    if (you) {
      const r = Math.max(46, q * 1.9),
        a = g.createRadialGradient(x, y, 6, x, y, r);
      a.addColorStop(0, '#ffd98a99');
      a.addColorStop(0.5, '#ffd98a3a');
      a.addColorStop(1, '#ffd98a00');
      g.fillStyle = a;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (you) {
      g.fillStyle = '#0d0a0b';
      g.beginPath();
      g.arc(x, y, R1 + 5, 0, 7);
      g.fill();
      g.fillStyle = '#ffd98a';
      g.beginPath();
      g.arc(x, y, R1 + 2.5, 0, 7);
      g.fill();
      g.font = '700 17px Barlow, sans-serif';
    }
    if (lit) {
      // the icon itself lights up: a glow in the base's own color and a white ring
      const r0 = R1 + (you ? 5 : 2),
        h = g.createRadialGradient(x, y, r0, x, y, r0 * 2.3),
        hc = homeCol(f);
      h.addColorStop(0, hc + 'e6');
      h.addColorStop(0.45, hc + '66');
      h.addColorStop(1, hc + '00');
      g.fillStyle = h;
      g.beginPath();
      g.arc(x, y, r0 * 2.3, 0, 7);
      g.fill();
      for (const [q_, c_] of [
        [r0 + 5, '#0d0a0b'],
        [r0 + 3.5, '#ffffff'],
        [r0 + 0.5, '#0d0a0b']
      ]) {
        g.fillStyle = c_;
        g.beginPath();
        g.arc(x, y, q_, 0, 7);
        g.fill();
      }
      if (you) {
        g.fillStyle = '#ffd98a';
        g.beginPath();
        g.arc(x, y, R1 + 2.5, 0, 7);
        g.fill();
      }
    }
    g.fillStyle = you ? FACTIONS[own_].col : c;
    g.beginPath();
    g.arc(x, y, R1, 0, 7);
    g.fill();
    stampEmblem(g, own_, x, y, (R1 * 12) / 7);
    if (!you && !lit) g.globalAlpha = seen(0.04);
    if (you || lit || k > 0.04)
      lab(
        (s === 'enemy' ? '\u2715 ' : you ? '\u2605 ' : '') + BN[f],
        x,
        y - R1 - (you ? 9 : 5) - (lit ? 5 : 0),
        lit ? '#ffffff' : you ? '#ffe3a4' : c
      );
    g.globalAlpha = 1;
    g.font = '600 13px Barlow, sans-serif';
  }
  for (const f of FK)
    if (me && houseOwned(f)) {
      const b = HOUSE[f];
      {
        const [x, y] = XY(b.x + b.w / 2, b.y + b.h / 2);
        lab('Your building', x, y - 8, '#ffd98a');
      }
    }
  for (const f of OUT) {
    const m = denMid(f),
      [x, y] = XY(m.x, m.y);
    g.fillStyle = '#17090a';
    g.beginPath();
    g.arc(x, y, 14 * Math.max(0.55, Z), 0, 7);
    g.fill();
    stampEmblem(g, f, x, y, 24 * Math.max(0.55, Z));
    g.font = '600 13px Barlow, sans-serif';
    g.globalAlpha = seen(0.04);
    if (k > 0.04) lab(FACTIONS[f].name, x, y - 19, '#ff8a6b');
    g.globalAlpha = 1;
  }
  for (const t of tasks || []) {
    if (t.ok) continue;
    if (t.area) {
      const [x, y] = XY(t.area.x, t.area.y);
      g.fillStyle = '#ff8a5c40';
      g.strokeStyle = '#ff9a70';
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.arc(x, y, Math.max(13, t.area.r * k), 0, 7);
      g.fill();
      g.stroke();
      g.setLineDash([]);
    }
    if (t.spot && !jobs) {
      const [x, y] = XY(t.spot.x, t.spot.y);
      g.fillStyle = '#ffd98a';
      g.strokeStyle = '#0d0a0b';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(x, y, 7, 0, 7);
      g.stroke();
      g.fill();
      g.fillStyle = '#0d0a0b';
      g.font = '700 12px Barlow, sans-serif';
      g.fillText(t.spot.room ? ROOMS[t.spot.room].fl + 1 : '?', x, y + 4.5);
    }
  }
  if (me)
    for (const p of PYRES) {
      const [x, y] = XY(p.x, p.y),
        on = G.fires[p.id] > 0;
      if (!near && !on) continue;
      ico(x, y, () => {
        g.fillStyle = on ? '#ffb35c' : '#8a5a3c';
        g.beginPath();
        g.moveTo(x, y - 6);
        g.quadraticCurveTo(x + 6, y + 1, x, y + 4);
        g.quadraticCurveTo(x - 6, y + 1, x, y - 6);
        g.fill();
      });
    }
  for (const m of marks || []) {
    const [x, y] = XY(m.x, m.y);
    ico(x, y, () => {
      g.fillStyle = TIER[m.tier].c;
      g.strokeStyle = '#0d0a0b';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x, y - 9);
      g.lineTo(x + 8, y);
      g.lineTo(x, y + 9);
      g.lineTo(x - 8, y);
      g.closePath();
      g.stroke();
      g.fill();
      g.fillStyle = '#0d0a0b';
      g.fillRect(x - 3, y - 1, 6, 2);
      if (me && G.smark === m.id) {
        g.strokeStyle = '#0d0a0b';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(x, y, 15, 0, 7);
        g.stroke();
        g.strokeStyle = TIER[m.tier].c;
        g.lineWidth = 2.5;
        g.stroke();
      }
    });
  }
  const pin = (p, c) => {
    const [x, y] = XY(p.x, p.y);
    g.fillStyle = c;
    g.strokeStyle = '#0d0a0b';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x - 13, y - 14, x - 7, y - 24, x, y - 24);
    g.bezierCurveTo(x + 7, y - 24, x + 13, y - 14, x, y);
    g.stroke();
    g.fill();
  };
  if (way) pin(way, '#6fe08f');
  c._jobs = [];
  if (jobs) c._jobs.push(...supplyRow(c, g, jobs, { XY, Z, k, close: k >= closeK(w), inV, lab, near }));
  if (jobs)
    for (const { t, has } of jobs) {
      // jobs: hollow on the board, gold once taken, white where the arrow points
      const p = jobPos(t);
      if (!p || t.t === 'fetch') continue;
      let [x, y] = XY(p.x, p.y);
      y -= ['raid', 'run'].includes(t.t) || canTurn(t, t.f) ? 34 * Z : 0;
      for (let n = 1, x1 = x, y1 = y; n < 30 && c._jobs.some(q => hyp(q.x - x, q.y - y) < 24 * Z); n++) {
        x = x1 + (n % 5) * 31 * Z;
        y = y1 - Math.floor(n / 5) * (near ? 42 : 30) * Z;
      }
      if (!inV(x, y, 12)) continue;
      const trk = has && G.track === t.id && !G.way,
        on = JOBSEL === t.id,
        q = on ? 15 : 12 * Z,
        col = trk ? '#ffffff' : has ? '#f0c465' : on ? '#d8cfbf' : '#9d958a';
      if (t.area && !has && on) {
        g.strokeStyle = '#efe6d6';
        g.lineWidth = 2;
        g.setLineDash([4, 4]);
        g.beginPath();
        g.arc(x, y, Math.max(20, t.area.r * k), 0, 7);
        g.stroke();
        g.setLineDash([]);
      }
      if (has) {
        const h = g.createRadialGradient(x, y, q * 0.6, x, y, q * 1.9);
        h.addColorStop(0, 'rgba(240,196,101,.55)');
        h.addColorStop(1, 'rgba(240,196,101,0)');
        g.fillStyle = h;
        g.beginPath();
        g.arc(x, y, q * 1.9, 0, 7);
        g.fill();
      }
      g.fillStyle = has ? col : '#2a2624d9';
      g.strokeStyle = '#0d0a0b';
      g.lineWidth = on ? 6 : 6 * Z;
      g.beginPath();
      g.arc(x, y, q, 0, 7);
      g.stroke();
      g.strokeStyle = on ? '#fff' : col;
      g.lineWidth = on ? 2.5 : (has ? 2.5 : 1.5) * Z;
      g.fill();
      g.stroke();
      g.save();
      g.translate(x - q * 0.62, y - q * 0.62);
      g.scale((q * 1.24) / 24, (q * 1.24) / 24);
      g.fillStyle = has ? '#17100e' : col;
      g.fill(new Path2D(JSEC.find(s => s[1].includes(t.t))[2]), 'evenodd');
      g.restore();
      if (on || trk || k > 0.13) {
        g.font = '700 12px Barlow, sans-serif';
        lab(
          gotAll(t)
            ? 'Ready'
            : jobM(t) === null
              ? `${Math.min(count(t.k), t.need)}/${t.need}`
              : jobM(t).toLocaleString('en-US') + ' m',
          x,
          y + q + 13,
          gotAll(t) ? '#8fe39f' : col
        );
      }
      c._jobs.push({ id: t.id, x, y });
    }
  if (me)
    for (const e of crew()) {
      const [x, y] = XY(e.x, e.y);
      g.fillStyle = '#6fe08f';
      g.strokeStyle = '#0d0a0b';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 5.5 * Math.max(0.6, Z), 0, 7);
      g.stroke();
      g.fill();
    }
  if (me) {
    const a = me.ang;
    g.save();
    g.translate(...XY(here().x, here().y));
    g.rotate(a + 0.7854);
    g.fillStyle = '#fff';
    g.strokeStyle = '#0d0a0b';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(10, 0);
    g.lineTo(-7, 7);
    g.lineTo(-3, 0);
    g.lineTo(-7, -7);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
  }
}
/* ---------- supply jobs on the map: one row over the base, what you have claimed in green at the right-hand end ---------- */
const SUPROW = { f: '', at: new Map(), from: null, t0: 0, raf: 0, run: 0 },
  SUPMS = 720;
// a claimed supply job is not something to pick: it is simply on, until there is enough to hand over
const settled = t => t.t === 'fetch' && G.tasks.includes(t) && !canTurn(t, t.f);
function supplyRow(c, g, jobs, { XY, Z, close, inV, lab }) {
  const rows = new Map();
  for (const q of jobs)
    if (q.t.t === 'fetch' && jobPos(q.t) && (close || JOBSEL === q.t.id || canTurn(q.t, q.t.f)))
      rows.get(q.t.f)?.push(q) || rows.set(q.t.f, [q]);
  const out = [],
    draw = [];
  cancelAnimationFrame(SUPROW.raf);
  const run = ++SUPROW.run; // painted twice in one go, only the last one moves
  for (const [f, L] of rows) {
    const p = XY(...Object.values(mid(baseOf(f)))),
      row = [...L.filter(q => !q.has), ...L.filter(q => q.has)],
      at = new Map(row.map((q, i) => [q.t.id, i])),
      place = i => p[0] + (i - (row.length - 1) / 2) * 33 * Z,
      y = p[1] - 38 * Z;
    if (f === baseHere()) {
      const old = SUPROW.at,
        moved = SUPROW.f === f && [...at].some(([id, i]) => old.has(id) && old.get(id) !== i);
      if (moved && !calm) {
        SUPROW.from = new Map([...at].map(([id, i]) => [id, (old.get(id) ?? i) - (old.size - 1) / 2]));
        SUPROW.t0 = performance.now();
      }
      SUPROW.f = f;
      SUPROW.at = at;
    }
    for (const q of row) {
      const x = place(at.get(q.t.id));
      if (!inV(x, y, 12)) continue;
      out.push({ id: q.t.id, x, y });
      draw.push([q, x, y, f === SUPROW.f && SUPROW.from?.has(q.t.id) ? p[0] + SUPROW.from.get(q.t.id) * 33 * Z : x]);
    }
  }
  const paint = u => {
    // whoever is carried goes on top
    for (const [q, x, y, x0] of draw.toSorted((a, b) => a[0].has - b[0].has)) {
      const far = q.has && x - x0 > 1,
        s = far ? clamp(u * 1.05, 0, 1) : clamp((u - 0.22) / 0.62, 0, 1),
        e = s * s * (3 - 2 * s),
        up = far ? Math.sin(Math.PI * e) : 0;
      supplyPin(g, q, x0 + (x - x0) * e, y - up * 20 * Z, Z * (1 + up * 0.22), lab);
    }
  };
  if (!SUPROW.from || performance.now() - SUPROW.t0 > SUPMS) {
    SUPROW.from = null;
    paint(1);
    return out;
  }
  // the map underneath is painted once; only the row moves over it
  const M = g.getTransform(),
    v = JSON.stringify(c._v);
  queueMicrotask(() => {
    if (run !== SUPROW.run) return;
    const under = document.createElement('canvas');
    under.width = c.width;
    under.height = c.height;
    under.getContext('2d').drawImage(c, 0, 0);
    const go = () => {
      if (!c.isConnected || JSON.stringify(c._v) !== v) return (SUPROW.from = null);
      const u = clamp((performance.now() - SUPROW.t0) / SUPMS, 0, 1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(under, 0, 0);
      g.setTransform(M);
      paint(u);
      if (u < 1) SUPROW.raf = requestAnimationFrame(go);
      else SUPROW.from = null;
    };
    go();
  });
  return out;
}
function supplyPin(g, { t, has }, x, y, Z, lab) {
  const on = JOBSEL === t.id,
    q = (on && !has ? 15 : 13) * (on && !has ? 1 : Z),
    col = has ? '#6fe08f' : on ? '#ffffff' : '#c9bfae';
  if (has) {
    const h = g.createRadialGradient(x, y, q * 0.6, x, y, q * 2);
    h.addColorStop(0, 'rgba(111,224,143,.6)');
    h.addColorStop(1, 'rgba(111,224,143,0)');
    g.fillStyle = h;
    g.beginPath();
    g.arc(x, y, q * 2, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.arc(x, y, q, 0, 7);
  g.strokeStyle = '#0d0a0b';
  g.lineWidth = 6 * Math.max(0.7, Z);
  g.stroke();
  g.fillStyle = has ? '#6fe08f' : '#2a2624';
  g.fill();
  g.strokeStyle = has ? '#c8f7d5' : col;
  g.lineWidth = has || on ? 2.5 : 1.5;
  g.stroke();
  g.save();
  g.translate(x - q * 0.62, y - q * 0.62);
  g.scale((q * 1.24) / 24, (q * 1.24) / 24);
  g.fillStyle = has ? '#0f2115' : col;
  g.fill(new Path2D(JSEC[1][2]), 'evenodd');
  g.restore();
  g.font = '700 12px Barlow, sans-serif';
  lab(
    gotAll(t) ? 'Ready' : `${Math.min(count(t.k), t.need)}/${t.need}`,
    x,
    y + q + 13,
    has || gotAll(t) ? '#8ff0aa' : col
  );
}
const lab0 = (g, t) => {
  g.fillStyle = '#8fb0ae';
  g.fillText(t, 0, 0);
};
const mapHit = (c, e) => {
  const b = boxOf(c),
    [] = c._k;
  return mapAt(c, lx(e) - b.left, ly(e) - b.top);
};
/* pinch to zoom, drag to move, double tap to jump in: the same for both maps */
const ZSPRING = 17, // how briskly the map takes up a zoom
  KMAX = 0.42,
  closeK = w => Math.min(0.34, w / (8 * CW)), // from here in, supply jobs show as well
  kMin = (w, h) => Math.min(w / RW, h / RW);
function holdView(c, w, h) {
  const V = c._v;
  V.k = clamp(V.k, kMin(w, h), KMAX);
  const sw = w / V.k,
    sh = h / V.k;
  const px = Math.min(96, w * 0.2) / V.k,
    py = Math.min(96, h * 0.24) / V.k;
  const U0 = -H * MS;
  V.x =
    sw >= RW ? clamp(V.x, U0 + (RW - sw) / 2 - px, U0 + (RW - sw) / 2 + px) : clamp(V.x, U0 - px, U0 + RW - sw + px);
  V.y = sh >= RW ? clamp(V.y, (RW - sh) / 2 - py, (RW - sh) / 2 + py) : clamp(V.y, -py, RW - sh + py);
} // a little slack past the edge, so nothing sits stuck under the buttons or out of the cursor's reach
function zoomable(c, paint_) {
  const P = new Map();
  let tt_ = 0,
    tx_ = 0,
    ty_ = 0,
    went = 0;
  const at = e => {
    const b = boxOf(c);
    return [lx(e) - b.left, ly(e) - b.top];
  };
  c._paint = paint_;
  // fingers say where the map should be as often as they like; it is painted once a frame
  let raf = 0,
    t0 = 0,
    Z = null; // the zoom still to come: to (log), v (how fast), and the spot under the pointer, on the glass and on the land
  const lo = () => kMin(c.clientWidth, c.clientHeight),
    put = (k, x, y) => {
      const V = c._v,
        wx = V.x + x / V.k,
        wy = V.y + y / V.k,
        k0 = V.k;
      V.k = clamp(k, lo(), KMAX);
      V.x = wx - x / V.k;
      V.y = wy - y / V.k;
      zoomSay(k0, V.k, lo());
    },
    soon = () => {
      if (raf) return;
      t0 = performance.now();
      raf = requestAnimationFrame(step);
    },
    step = now => {
      raf = 0;
      if (!c.isConnected || !c.clientWidth) return (Z = null);
      const dt = clamp((now - t0) / 1000, 0.004, 0.05);
      t0 = now;
      if (Z) {
        // a soft spring: it sets off gently, a second click while it runs only sends it further, and it never swings past
        const a = Math.log(c._v.k),
          q = a - Z.to,
          e = Math.exp(-ZSPRING * dt),
          r = (Z.v + ZSPRING * q) * dt,
          to = calm ? Z.to : a + clamp(Z.to + (q + r) * e - a, -0.12, 0.12);
        Z.v = (Z.v - ZSPRING * r) * e;
        const end = Math.abs(to - Z.to) < 0.0015 && Math.abs(Z.v) < 0.05;
        put(Math.exp(end ? Z.to : to), Z.x, Z.y);
        if (end || calm) Z = null;
      }
      mapMove(c);
      if (Z) raf = requestAnimationFrame(step);
    },
    by = (f, x, y) => {
      const from = Z ? Z.to : Math.log(c._v.k),
        way = Math.log(f);
      // turning back answers at once, from where the map is now
      const base = Z && Math.sign(Z.to - Math.log(c._v.k)) !== Math.sign(way) ? Math.log(c._v.k) : from;
      Z = { to: clamp(base + way, Math.log(lo()), Math.log(KMAX)), v: Z?.v || 0, x, y };
      soon();
    };
  c.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    Z = null;
    try {
      c.setPointerCapture(e.pointerId);
    } catch (e_) {
      oops(e_, 'map');
    }
    P.set(e.pointerId, at(e));
    if (P.size === 1) {
      went = 0;
      c._moved = false;
    } else c._moved = true;
  });
  c.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId);
    if (!p) return;
    const n = at(e),
      o = [...P.values()].find(q => q !== p);
    if (o) {
      const d0 = hyp(p[0] - o[0], p[1] - o[1]) || 1,
        d1 = hyp(n[0] - o[0], n[1] - o[1]) || 1,
        V = c._v;
      V.x -= (n[0] - p[0]) / 2 / V.k;
      V.y -= (n[1] - p[1]) / 2 / V.k;
      P.set(e.pointerId, n);
      put(V.k * (d1 / d0), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2);
      soon();
      return;
    }
    went += hyp(n[0] - p[0], n[1] - p[1]);
    if (went < 7) return;
    c._moved = true;
    const V = c._v;
    V.x -= (n[0] - p[0]) / V.k;
    V.y -= (n[1] - p[1]) / V.k;
    P.set(e.pointerId, n);
    soon();
  });
  const end = e => {
    const p = P.get(e.pointerId);
    if (!p) return;
    P.delete(e.pointerId);
    if (P.size) return;
    const t = performance.now();
    if (!c._moved && e.type === 'pointerup') {
      if (t - tt_ < 330 && hyp(p[0] - tx_, p[1] - ty_) < 34) {
        c._moved = true;
        tt_ = 0;
        by(2, p[0], p[1]);
      } else {
        tt_ = t;
        tx_ = p[0];
        ty_ = p[1];
      }
    }
  };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);
  c.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      by(Math.exp(-clamp(e.deltaY, -160, 160) * 0.0022), ...at(e));
    },
    { passive: false }
  );
  c._glide = f => by(f, c.clientWidth / 2, c.clientHeight / 2);
}
const zoomBtns = me =>
  `<div class="zb"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button>${me ? '<button data-z="me" aria-label="Show where I am"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5"/></svg></button>' : ''}</div>`;
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-z]');
    if (!b) return;
    e.stopPropagation();
    const c = b.closest('.mz').querySelector('canvas');
    if (b.dataset.z === 'me') {
      mapToMe();
      drawMap();
    } else c._glide(b.dataset.z === 'in' ? 1.8 : 1 / 1.8);
  },
  true
);
const sides = st =>
  Object.keys(ST_)
    .filter(s => s !== 'you')
    .map(s => {
      const L = FK.filter(f => st(f) === s);
      if (s === 'free') return '';
      return `<div class="side ${s}"><b>${ST_[s][0]}</b><span>${L.map(f => `<i style="background:${FACTIONS[f].col}"></i>${FACTIONS[f].name}`).join('<br>') || 'None'}</span></div>`;
    })
    .join('');

/* ---------- in play ---------- */
const myStand = () => stand(f => (G.feud?.[f] > 0 ? -99 : G.rep[f]), G.f);
PAGE.map = () =>
  `<div class="mapw"><div class="mz"><canvas id="mapc" aria-label="Map of the city. Tap to set a marker, pinch to zoom."></canvas>${zoomBtns(1)}${jobCard()}</div><div><p>Pinch to zoom, drag to move, tap to set a marker for the arrow. Double-tap a job to take it and go. ${G.way ? 'Marker is set.' : ''}</p>${G.way ? btn('unway', 'Clear marker') : ''}${jobList()}<h3>Stashes</h3>${G.marks.map(m => `<button class="mk" data-a="goto" data-v="${m.id}"><i style="background:${TIER[m.tier].c}"></i>${TIER[m.tier].n} stash, ${Math.round(hyp(m.x - G.x, m.y - G.y) / 12)} m${G.smark === m.id ? ' (marked)' : ''}</button>`).join('') || '<p>None marked. Finish a job to get one.</p>'}<div class="sides">${sides(myStand())}</div><p><small>Striped blocks are held by enemies. Dark blocks belong to nobody. Orange rings are hunting grounds and small flames are bonfires. Borders shift as factions fight, and standing changes with what you do.</small></p></div></div>`;
let MV = null;
function mapToMe() {
  const c = $('#mapc'),
    w = c?.clientWidth || LW * 0.6,
    h = c?.clientHeight || LH * 0.6,
    k = Math.max(w / (11 * CW), kMin(w, h));
  MV = viewOn(here().x, here().y, w, h, k);
  if (c) c._v = MV;
}
drawMap = () => {
  const c = $('#mapc');
  if (!c._glide) zoomable(c, () => paintIt(c));
  if (!MV) view?.t === 'gate' ? gateFit() : mapToMe();
  c._v = MV;
  paintIt(c);
};
const paintIt = c => {
  view?.t === 'gate'
    ? paintGates(c)
    : paintMap(c, {
        own: G.own,
        st: myStand(),
        me: G,
        way: G.pin,
        home: G.home,
        snags: G.snags,
        marks: G.marks,
        tasks: G.tasks,
        jobs: mapJobs()
      });
  pinsPlace();
};
ACT.goto = v => pickMark(+v);
/* jobs on the map: yours, and what is pinned to the board */
let JOBSEL = null,
  JOBF = null;
const mapJobs = () => {
    const f = JOBF && JOBF === baseHere() ? JOBF : baseHere();
    return [...(f ? boardOf(f) : []).map(t => ({ t, has: 0 })), ...G.tasks.map(t => ({ t, has: 1 }))];
  },
  jobBy = id => mapJobs().find(q => q.t.id === +id);
function pickJob(id) {
  const q = jobBy(id);
  if (!q || settled(q.t)) return;
  JOBSEL = q.t.id;
  msg = '';
  jobMark(q);
  if (q.has && q.t.t !== 'fetch') {
    G.track = q.t.id;
    G.way = null;
  }
} // tapping a job you hold turns the arrow to it
function showJob(id) {
  const q = jobBy(id),
    p = q && jobPos(q.t),
    c = $('#mapc'),
    w = c?.clientWidth || LW * 0.6,
    h = c?.clientHeight || LH * 0.6;
  if (!p) return;
  const o = here(),
    A = toM(p.x, p.y),
    B = toM(o.x, o.y),
    k = clamp(
      Math.min(w / (Math.abs(A[0] - B[0]) + 1500), (h - 130) / (Math.abs(A[1] - B[1]) + 1300)),
      kMin(w, h),
      0.11
    );
  MV = { k, x: (A[0] + B[0]) / 2 - w / k / 2, y: (A[1] + B[1]) / 2 - (h - 130) / k / 2 };
} // you and the job, both in view
const jobCard = () => {
  const q = JOBSEL && jobBy(JOBSEL);
  if (!q) return '';
  const { t, has } = q,
    on = G.track === t.id && !G.way;
  return `<div class="jcard"><b>${skulls(t)}${t.name}</b><small>${t.t === 'fetch' ? `<b>You have ${haveOf(t)}.</b> ` : ''}${distOf(t)}. Pays ${money(t.pay)}.${has ? '' : ' From the ' + FACTIONS[t.f].name.replace('The ', '') + ' board.'}</small><div class="acts">${baseHere() === t.f && (has ? canTurn(t, t.f) : gotAll(t)) ? btn('hand', `${t.t === 'fetch' ? 'Hand over' : 'Collect pay'}, ${money(t.pay)}`, t.id, '', 0, 'go') : has ? (t.t === 'fetch' ? `<small>${gotAll(t) ? 'You have enough. Bring them here.' : 'Claimed. They show in green when you come across them.'}</small>` : on ? '<small class="ok">The white arrow points here.</small>' : btn('mtrack', 'Point the white arrow here', t.id, '', 0, 'go')) : btn('mtake', t.t === 'fetch' ? 'Take it' : 'Take it and go', t.id, '', jfull(t), 'go')}${has && !t.sch ? (MQUIT === t.id ? btn('mquit2', `Yes, abandon it`, t.id, '', 0, 'bad') + btn('mkeep', 'Keep it') : btn('mquit', 'Abandon', t.id, '', 0, 'bad')) : ''}${btn('mclose', 'Close')}</div>${has && MQUIT === t.id ? `<small class="bad">Abandoning this costs you <b>${quitCost(t)} standing</b> with ${FACTIONS[t.f].name}. You have ${Math.round(G.rep[t.f])} now.</small>` : ''}${!has && jfull(t) ? `<small class="bad">${fullMsg(t)}</small>` : ''}</div>`;
};
const jobList = () => {
  const J = mapJobs().sort((a, b) => b.has - a.has || (jobM(a.t) ?? 1e9) - (jobM(b.t) ?? 1e9)),
    row = ({ t, has }) =>
      has && settled(t)
        ? `<div class="jl jsup" data-job="${t.id}"><i class="sup"></i><span>${t.name}</span><em>${Math.min(count(t.k), t.need)}/${t.need}</em></div>`
        : `<button class="jl ${JOBSEL === t.id ? 'on' : ''}" data-a="mpick" data-v="${t.id}"><i class="${has ? (G.track === t.id && !G.way ? 'trk' : t.t === 'fetch' ? 'sup' : 'has') : ''}"></i><span>${skulls(t)}${t.name}</span><em>${jobM(t) === null ? '' : jobM(t).toLocaleString('en-US') + ' m'}</em></button>`,
    mine = J.filter(q => q.has),
    free = J.filter(q => !q.has);
  return `<h3>Your jobs</h3>${mine.map(row).join('') || (baseHere() ? '<p>None yet. Tap one below, or a pale circle on the map.</p>' : '<p>None yet.</p>')}${baseHere() ? '' : '<p>New jobs are only handed out inside a base.</p>'}${free.length ? `<h3>On the board</h3>${free.map(row).join('')}` : ''}`;
};
ACT.mpick = v => {
  pickJob(v);
  showJob(v);
  $('#pb').scrollTop = 0;
};
ACT.mtrack = v => {
  G.track = +v;
  G.way = null;
  foley('dial', 0.8);
};
ACT.mclose = () => {
  JOBSEL = null;
};
ACT.mtake = v => {
  const q = jobBy(v);
  if (!q || q.has) return;
  if (jfull(q.t)) {
    msg = fullMsg(q.t);
    return;
  }
  const L = boardOf(q.t.f),
    i = L.findIndex(t => t.id === q.t.id);
  if (i < 0) return;
  const t = L.splice(i, 1)[0];
  G.tasks.push(t);
  if (t.t === 'fetch') {
    needT = -9;
    JOBSEL = null; // it takes its place in the green row and that is that
    msg = `Claimed. ${ITEMS[t.k].name} now shows in green when you come across it.`;
  } else {
    G.track = t.id;
    G.way = null;
  }
  hintSeen(t.t === 'fetch' ? 2 : 1);
  foley('tear', 0.9);
  foley('thump', 0.7, 0.1);
};
ACT.jobmap = v => {
  JOBF = view.f;
  JOBSEL = +v;
  view = null;
  tab = 'map';
  msg = '';
  showJob(v);
};
ACT.unway = () => {
  // the green one first, then the one to a base
  if (G.pin) G.pin = null;
  else G.home = null;
};
$('#pb').addEventListener('click', e => {
  const mine = e.target.closest('.jsup');
  if (mine) return jobGlow(+mine.dataset.job);
  if (e.target.id !== 'mapc' || e.target._moved) return;
  const b = boxOf(e.target);
  mapTap(e.target, lx(e) - b.left, ly(e) - b.top);
});
function mapTap(c, px, py) {
  const [k] = c._k,
    p = mapAt(c, px, py),
    jb = (c._jobs || []).map(q => [hyp(q.x - px, q.y - py), q.id]).sort((a, b) => a[0] - b[0])[0];
  if (jb && jb[0] < 30) {
    if (settled(jobBy(jb[1])?.t || {})) return jobGlow(jb[1]); // claimed: nothing to pick
    pickJob(jb[1]);
    render();
    return;
  }
  if (JOBSEL) {
    JOBSEL = null;
    render();
    return;
  }
  mapPick(p, k);
  render();
}
