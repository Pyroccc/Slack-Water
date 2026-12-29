// Slack Water: the shape of the city. Troy was never a clean grid. Avenues bend with the river and the hills, side streets stop dead, and where a street gave up there are lots, gardens, cobbled yards and alleys.
const TV = {},
  TH = {}; // 0 an ordinary street, 1 gone: open ground, 2 an alley, 3 an avenue
const urb = (c, r) => r >= 0 && r < ROWS && c >= 0 && c < COLS && landAt(c, r) && !isRural(c, r),
  segIn = (c, r, v) => (v ? urb(c, r) || urb(c - 1, r) : urb(c, r) || urb(c, r - 1));
{
  const AV = c => [1, 9, 13, 17].includes(c),
    AH = r => [6, 14, 20, 26, 31].includes(r) || BRIDGES.some(b => Math.floor(b[1]) === r),
    S = [],
    keep = (c, r, v) => {
      const q = [BK[c + ',' + r], v ? BK[c - 1 + ',' + r] : BK[c + ',' + (r - 1)]];
      return q.some(b => b && (b.f || b.an || ['square', 'approach', 'campus', 'creek', 'mall'].includes(b.k)));
    },
    nid = (c, r) => r * 100 + c,
    P = {},
    find = a => {
      while (P[a] !== undefined) a = P[a];
      return a;
    },
    deg = {},
    up = (c, r, v, d) => {
      for (const n of [nid(c, r), v ? nid(c, r + 1) : nid(c + 1, r)]) deg[n] = (deg[n] || 0) + d;
    };
  for (let r = 0; r <= ROWS; r++)
    for (let c = 0; c < COLS; c++)
      for (const v of [0, 1]) if (segIn(c, r, v)) S.push([c, r, v, hq_(c, r, v ? 91 : 92)]);
  S.sort((a, b) => a[3] - b[3]);
  for (const [c, r, v] of S) up(c, r, v, 1);
  const lock = new Set();
  for (const pass of [0, 1])
    for (const [c, r, v] of S) {
      const av = v ? AV(c) || c === bankAt(Math.min(r, ROWS - 1)) : AH(r);
      if (pass === 0 && !(av || keep(c, r, v))) continue;
      const a = find(nid(c, r)),
        b = find(v ? nid(c, r + 1) : nid(c + 1, r));
      if (a !== b) {
        P[a] = b;
        lock.add([c, r, v].join());
      }
      if (av) (v ? TV : TH)[c + ',' + r] = 3;
    } // every corner stays reachable by road
  for (const [c, r, v, h] of S.reverse()) {
    const k = c + ',' + r,
      T = v ? TV : TH;
    if (T[k]) continue;
    const ends = [nid(c, r), v ? nid(c, r + 1) : nid(c + 1, r)];
    if (!lock.has([c, r, v].join()) && !keep(c, r, v) && h > 0.18 && ends.every(n => deg[n] > 2)) {
      T[k] = 1;
      up(c, r, v, -1);
    } else if (hq_(c, r, v ? 93 : 94) < 0.3 && !keep(c, r, v)) T[k] = 2;
  }
}
const segT = (c, r, v) => (v ? TV : TH)[c + ',' + r] || 0;
/* ---------- on the ground ---------- */
const TCOB = () =>
  rtile(
    'cobbles',
    256,
    256,
    (g, r, w, h) => {
      g.fillStyle = '#1f1d1c';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16)
        for (let x = -8; x < w; x += 16) {
          const o = ((y / 16) % 2) * 8,
            q = r();
          g.fillStyle = ['#56504a', '#615b53', '#4b4641', '#6a6258'][(q * 4) | 0];
          for (const d of x + o + 15 > w ? [0, -w] : [0]) {
            g.beginPath();
            g.roundRect
              ? g.roundRect(x + o + d + 0.8, y + 0.8, 14.2 + r(), 14.2, 4)
              : g.rect(x + o + d + 0.8, y + 0.8, 14.2, 14.2);
            g.fill();
          }
        }
    },
    { n: 0.6 }
  );
const TLOTG = () =>
  rtile('gravel', 256, 256, (g, r, w, h) => {
    g.fillStyle = '#4a4640';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++)
      softB(
        g,
        r() * w,
        r() * h,
        14 + r() * 40,
        10 + r() * 26,
        ['#33302c70', '#5e574c60', '#474c3460'][(r() * 3) | 0],
        w,
        h
      );
    for (let i = 0; i < 3400; i++) {
      g.fillStyle = ['#6f695f', '#37332f', '#837b6e', '#554f48'][(r() * 4) | 0] + 'c0';
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 1.4);
    }
  });
/* ---------- where one surface becomes another ---------- */
const MELT = 78; // how far the end of a grown-over street takes to turn into the road it meets
const lotKind = b => (GROUND[b.k] || ((b.f || b.an) === 'coll' && [0, 1]) || [0, 0])[1],
  isGreen = b => !!b && (lotKind(b) === 1 || lotKind(b) === 3);

// One spare canvas, the size and scale of a ground tile, for painting a strip before it is blended in.
const SPARE = document.createElement('canvas');
function spareFor(o, x0, y0) {
  if (SPARE.width !== o.width || SPARE.height !== o.height) {
    SPARE.width = o.width;
    SPARE.height = o.height;
  }
  const s = SPARE.getContext('2d');
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-over';
  s.globalAlpha = 1;
  s.clearRect(0, 0, SPARE.width, SPARE.height);
  s.setTransform(CS, 0, 0, CS, -x0 * CS, -y0 * CS);
  return s;
}

// Rubs out both ends of a strip: a slope first, then bites out of the slope, so it frays and never stops at a line.
function frayEnds(s, at, len, rnd_) {
  s.globalCompositeOperation = 'destination-out';
  s.globalAlpha = 1;
  for (const [from, to] of [
    [ST - 24, ST - 24 + MELT],
    [len, len - MELT]
  ]) {
    const a = at(from, 0),
      z = at(to, 0),
      slope = s.createLinearGradient(...a, ...z);
    slope.addColorStop(0, '#000');
    slope.addColorStop(0.35, '#000000b0');
    slope.addColorStop(1, '#0000');
    s.fillStyle = slope;
    const out = from < to ? -60 : 60,
      p = at(from + out, -20),
      q = at(to, ST + 40);
    s.fillRect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
    for (let i = 0; i < 34; i++) {
      const k = rnd_() ** 1.6,
        c = at(from + (to - from) * k * 1.25, rnd_() * (ST + 8) - 4),
        r = (6 + rnd_() * 17) * (1.15 - k * 0.6),
        g = s.createRadialGradient(...c, 0, ...c, r);
      g.addColorStop(0, '#000000d0');
      g.addColorStop(0.6, '#00000070');
      g.addColorStop(1, '#0000');
      s.fillStyle = g;
      s.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
    }
  }
  s.globalCompositeOperation = 'source-over';
}

// The far side of each road: a sidewalk like the one opposite, or a ragged verge where a green lot comes down to it.
function farSide(g, b, at, len, v, rnd_) {
  const n = BK[v ? b.c - 1 + ',' + b.r : b.c + ',' + (b.r - 1)];
  if (!n || n.k === 'creek') return;
  const box = (a0, a1, d0, d1, col) => {
    const p = at(a0, d0),
      q = at(a1, d1);
    g.fillStyle = col;
    g.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]);
  };
  if (isGreen(n)) {
    g.fillStyle = patOf(g, TMEAD());
    g.beginPath();
    for (let i = 0; i < 54; i++) {
      const p = at(ST - 6 + rnd_() * (len - ST + 4), rnd_() * 7 - 3),
        r = 5 + rnd_() * 9;
      g.moveTo(p[0] + r, p[1]);
      g.ellipse(p[0], p[1], r, r * (0.6 + rnd_() * 0.4), rnd_() * 3, 0, 7);
    }
    g.fill();
    return;
  }
  box(ST - 12, len, 0, 15, '#26242699');
  box(ST - 12, len, 0, 12, '#625d59');
  box(ST - 12, len, 11, 12.4, '#827c75');
  g.strokeStyle = '#3a3634';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let a = ST; a < len; a += 25) {
    g.moveTo(...at(a, 0));
    g.lineTo(...at(a, 11));
    if (rnd_() < 0.5) box(a, a + 24, 0, 11, rnd_() < 0.5 ? '#00000018' : '#ffffff10');
  }
  g.stroke();
}

function townOver(o, b) {
  const { c, r } = b,
    L = [
      [1, segT(c, r, 1)],
      [0, segT(c, r, 0)]
    ].filter(q => q[1] === 1 || q[1] === 2),
    main = o.getContext('2d');
  let g = main;
  g.save();
  const x0 = b.x - ST,
    y0 = b.y - ST;
  g.setTransform(CS, 0, 0, CS, -x0 * CS, -y0 * CS);
  let n = c * 173 + r * 619 + 11;
  const R_ = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) R_();
  for (const v of [0, 1])
    if (segT(c, r, v) % 3 === 0)
      farSide(main, b, (a, d) => (v ? [x0 + d, y0 + a] : [x0 + a, y0 + d]), v ? CH : CW, v, R_);
  for (const [v, t] of L) {
    g = spareFor(o, x0, y0);
    const kind = t === 2 ? 3 : (hq_(c, r, v + 95) * 3.2) | 0,
      len = v ? CH : CW,
      soil = patOf(
        g,
        kind === 0 ? TMEAD() : kind === 1 ? TLOTG() : kind === 2 ? TCOB() : kind === 3 ? TLOTG() : TMEAD()
      ),
      green = kind === 0 || kind > 3,
      keepWalk = !isGreen(b) || !green,
      at = (a, d) => (v ? [x0 + d, y0 + a] : [x0 + a, y0 + d]);
    g.fillStyle = soil; // the strip between the corners, its ends frayed into the road
    {
      const p = at(ST - 40, -2),
        q = at(len + 2, keepWalk ? ST - 13 : ST + 2);
      g.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]);
    }
    if (!keepWalk) {
      g.beginPath();
      for (let i = 0; i < 46; i++) {
        const p = at(ST + R_() * (len - ST), ST + R_() * 15),
          s = 6 + R_() * 12;
        g.moveTo(p[0] + s, p[1]);
        g.ellipse(p[0], p[1], s, s * 0.7, R_() * 3, 0, 7);
      }
      g.fill();
    } // grass to grass: no line between them
    if (t === 2) {
      const P = lanePts(c, r, v, 0.55);
      g.save();
      g.beginPath();
      const q0 = at(ST - 26, -4),
        q1 = at(len + 20, ST + 6);
      g.rect(q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1]);
      g.clip();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const [w, s, a] of [
        [48, '#15120f', 0.35],
        [42, hq_(c, r, 97) < 0.5 ? patOf(g, TCOB()) : patOf(g, TROAD()), 1],
        [3, '#1512107a', 0.8]
      ]) {
        g.globalAlpha = a;
        g.strokeStyle = s;
        g.lineWidth = w;
        g.beginPath();
        P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
        g.stroke();
      }
      g.globalAlpha = 1;
      g.restore();
    } else if (kind === 0) {
      const P = lanePts(c, r, v, 0.9);
      layLane(g, P, 0, R_);
      for (let i = 0; i < 5; i++) {
        const p = at(ST + 20 + R_() * (len - ST - 40), R_() < 0.5 ? 8 + R_() * 18 : ST - 8 - R_() * 18);
        softB(g, p[0], p[1], 10 + R_() * 14, 7 + R_() * 9, '#2a331cb0');
      }
    } // a path people wore
    else if (kind === 1) {
      g.strokeStyle = '#c9bfa52e';
      g.lineWidth = 2;
      for (let a = ST + 26; a < len - 24; a += 34)
        if (R_() < 0.75) {
          g.beginPath();
          g.moveTo(...at(a, 6));
          g.lineTo(...at(a, 40));
          g.stroke();
        }
      for (let i = 0; i < 4; i++) {
        const p = at(ST + 20 + R_() * (len - ST - 40), R_() * ST);
        softB(g, p[0], p[1], 12 + R_() * 20, 8 + R_() * 10, '#15131299');
      }
    } // cars used to stand here
    else if (kind === 2) {
      const m = at(ST + (len - ST) / 2, ST / 2);
      g.strokeStyle = '#8d857655';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(m[0], m[1], 30, 0, 7);
      g.stroke();
      g.fillStyle = '#2f3a22';
      g.beginPath();
      g.arc(m[0], m[1], 15, 0, 7);
      g.fill();
      g.strokeStyle = '#7a7265';
      g.lineWidth = 4;
      g.stroke();
    }
    for (let i = 0; i < (kind === 2 ? 30 : 80); i++) {
      const p = at(ST + R_() * (len - ST), R_() * ST),
        l = 4 + R_() * 6;
      g.strokeStyle = ['#6f7448', '#857d52', '#454d30'][(R_() * 3) | 0];
      g.globalAlpha = 0.5;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(...p);
      g.lineTo(p[0] - l * 0.7 + R_() * 2, p[1] - l * 0.7 + R_() * 2);
      g.stroke();
    }
    g.globalAlpha = 1;
    frayEnds(g, at, len, R_);
    g = main;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(SPARE, 0, 0);
    g.restore();
  }
  if (L.length)
    for (const s of b.sol || [])
      if (!s.b && s.t !== 'water' && (s.x < b.x || s.y < b.y))
        for (const [m, a] of [
          [9, '26'],
          [5, '30'],
          [1, '38']
        ]) {
          g.fillStyle = '#0a070a' + a;
          g.fillRect(s.x - m, s.y - m, s.w + m * 2.6, s.h + m * 2.6);
        }
  g.restore();
}
{
  const c0 = chunk;
  chunk = b => {
    const o = c0(b);
    if (o && !o.tw && !isRural(b.c, b.r)) {
      o.tw = 1;
      townOver(o, b);
    }
    return o;
  };
}
{
  const s0 = streetAt;
  streetAt = (x, y) => {
    const c = Math.floor((x - OX) / CW),
      r = Math.floor(y / CH);
    if (!urb(c, r)) return s0(x, y);
    const fx = x - OX - c * CW,
      fy = y - r * CH;
    for (const v of fx < fy ? [1, 0] : [0, 1])
      if ((v ? fx : fy) < 100 && (v ? fy : fx) > 90) {
        const t = segT(c, r, v);
        if (t === 1)
          return ['Overgrown lot', 'Empty lot', 'Old cobble yard', 'Overgrown lot'][(hq_(c, r, v + 95) * 3.2) | 0];
        if (t === 2) return 'Alley off ' + (v ? EW[r] : nsAt(c, r) || EW[r]);
      }
    return s0(x, y);
  };
}
/* ---------- on the map: the same corners, set down the way a surveyor would have found them ---------- */
const BASEC = [
  ...FK.map(f => FACTIONS[f].base),
  ...OUT.map(f => {
    const m = denMid(f);
    return [(m.x - OX) / CW - 1, m.y / CH - 1];
  })
];
function bend(x, y) {
  return [x, y];
} // the paper is laid square: a street on the map is where it is underfoot
let BND = { k: -1, m: new Map() };
function bendN(c, r, k) {
  const kk = Math.round(k * 400);
  if (BND.k !== kk) BND = { k: kk, m: new Map() };
  const i = r * 100 + c;
  let p = BND.m.get(i);
  if (!p) BND.m.set(i, (p = bend(OX + c * CW + 50, r * CH + 50, k)));
  return p;
}
function edgeTo(g, c, r, v, back, X1, Y1, k) {
  const e = back ? bendN(c, r, k) : v ? bendN(c, r + 1, k) : bendN(c + 1, r, k);
  g.lineTo(X1(e[0]), Y1(e[1]));
}
function cellPath(g, b, X1, Y1, k) {
  const { c, r } = b,
    p = bendN(c, r, k);
  g.beginPath();
  g.moveTo(X1(p[0]), Y1(p[1]));
  edgeTo(g, c, r, 0, 0, X1, Y1, k);
  edgeTo(g, c + 1, r, 1, 0, X1, Y1, k);
  edgeTo(g, c, r + 1, 0, 1, X1, Y1, k);
  edgeTo(g, c, r, 1, 1, X1, Y1, k);
  g.closePath();
}
function edgePath(g, c, r, v, X1, Y1, k) {
  const p = bendN(c, r, k);
  g.beginPath();
  g.moveTo(X1(p[0]), Y1(p[1]));
  edgeTo(g, c, r, v, 0, X1, Y1, k);
}
function cityRoads(g, X1, Y1, k, w, h) {
  g.lineCap = g.lineJoin = 'round';
  for (const pass of [0, 1])
    for (const T of [2, 0, 3])
      for (let r = 0; r <= ROWS; r++) {
        if (Y1(r * CH) > h + 40 || Y1((r + 1) * CH) < -40) continue;
        for (let c = 0; c < COLS; c++) {
          if (X1(OX + c * CW) > w + 40 || X1(OX + (c + 1) * CW) < -40) continue;
          for (const v of [0, 1]) {
            if (!segIn(c, r, v) || segT(c, r, v) !== T) continue;
            const wd = T === 3 ? 66 : T === 2 ? 22 : 40;
            g.strokeStyle = pass ? (T === 3 ? '#6d655b' : T === 2 ? '#3a3531' : '#4a443f') : '#100e0e';
            g.lineWidth = pass ? Math.max(T === 3 ? 1.5 : 0.7, wd * k) : wd * k + (T === 2 ? 1.2 : 2.2);
            edgePath(g, c, r, v, X1, Y1, k);
            g.stroke();
          }
        }
      }
}
