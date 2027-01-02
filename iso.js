// Slack Water: the isometric scene. Ground first, then light, then everything that stands up, sorted back to front
// and shaded from the light map at its own feet.
const lru =
  (max, m = new Map()) =>
  (k, make) => {
    let v = m.get(k);
    if (v) return v;
    if (m.size >= max) m.delete(m.keys().next().value);
    m.set(k, (v = make()));
    return v;
  };
const paint = (w, h, s, f) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * s);
  c.height = Math.ceil(h * s);
  const g = c.getContext('2d');
  g.scale(s, s);
  f(g);
  return c;
};
const fresh = (c, w, h = w) => {
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.shadowBlur = 0;
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
  g.clearRect(0, 0, w, h);
  return g;
}; // wiping a canvas is far cheaper than asking for a new one
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const PANE = paint(32, 48, 1, g => {
  let q = g.createRadialGradient(17, 34, 2, 16, 28, 34);
  q.addColorStop(0, '#ffdf9e');
  q.addColorStop(0.4, '#e89a48');
  q.addColorStop(1, '#6d3516');
  g.fillStyle = q;
  g.fillRect(0, 0, 32, 48);
  g.fillStyle = '#2a140a66';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(8, 0);
  g.quadraticCurveTo(7, 26, 2, 48);
  g.lineTo(0, 48);
  g.moveTo(32, 0);
  g.lineTo(25, 0);
  g.quadraticCurveTo(26, 24, 30, 48);
  g.lineTo(32, 48);
  g.fill();
  g.fillStyle = '#170c08cc';
  g.fillRect(0, 22.5, 32, 2.6);
  g.fillRect(15, 0, 1.8, 48);
  g.fillStyle = '#0a060566';
  g.fillRect(0, 0, 32, 4);
}); // a lit window seen from the street
const FQ = matchMedia('(pointer:coarse)').matches ? 1.25 : 1.6,
  facades = lru(500),
  roofs = lru(280);
// a wall already multiplied by its light, kept until the light changes: one draw instead of two blends
const LIT_ = new Map(),
  LPOOL = [];
let fid = 0;
function dyed(c, r, g, b) {
  c.uid ??= ++fid;
  r = Math.min(21, Math.round(r / 12));
  g = Math.min(21, Math.round(g / 12));
  b = Math.min(21, Math.round(b / 12));
  const k = c.uid * 10648 + r * 484 + g * 22 + b;
  let o = LIT_.get(k);
  if (o) return o;
  if (LIT_.size >= (COARSE ? 210 : 520)) {
    const f = LIT_.keys().next().value;
    LPOOL.push(LIT_.get(f));
    LIT_.delete(f);
  }
  o = LPOOL.pop() || document.createElement('canvas');
  const x = fresh(o, c.width, c.height);
  x.drawImage(c, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = `rgb(${r * 12},${g * 12},${b * 12})`;
  x.fillRect(0, 0, o.width, o.height);
  LIT_.set(k, o);
  return o;
}
// things that never move are painted once per light level, then stamped
const STLAST = new Map(),
  STILL = new Map(),
  SPOOL = [];
let LITO = null,
  stN = 0;
const QS = () => (LV ? 2 : 3);
const TIGHT = new Map(),
  TC = document.createElement('canvas'),
  TCG = TC.getContext('2d', { willReadFrequently: true });
function tight(id, p, A, U, D, fn) {
  // paint it once very small and see how much of its box it fills
  let T = TIGHT.get(id);
  if (T) return T;
  const s = 0.25,
    w = Math.ceil(A * 2 * s),
    h = Math.ceil((U + D) * s),
    oX = X,
    oL = LITO;
  if (TC.width < w || TC.height < h) {
    TC.width = Math.max(TC.width, w);
    TC.height = Math.max(TC.height, h);
  }
  X = TCG;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalAlpha = 1;
  X.globalCompositeOperation = 'source-over';
  X.clearRect(0, 0, TC.width, TC.height);
  X.setTransform(s, 0, 0, s, (A - p[0]) * s, (U - p[1]) * s);
  LITO = [1, 1, 1];
  try {
    fn();
  } finally {
    X = oX;
    LITO = oL;
  }
  const d = TCG.getImageData(0, 0, w, h).data;
  let x0 = w,
    x1 = -1,
    y0 = h,
    y1 = -1;
  for (let y = 0, i = 3; y < h; y++)
    for (let x = 0; x < w; x++, i += 4)
      if (d[i] > 3) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  const m = 2;
  T =
    x1 < 0
      ? [-2, -2, 2, 2]
      : [
          Math.max(-A, x0 / s - A - m),
          Math.max(-U, y0 / s - U - m),
          Math.min(A, (x1 + 1) / s - A + m),
          Math.min(D, (y1 + 1) / s - U + m)
        ];
  if (TIGHT.size > 3000) TIGHT.clear();
  TIGHT.set(id, T);
  return T;
}
function still(id, ox, oy, A, U, D, fn, snug) {
  const l = lit(ox, oy + 12),
    z = M0[0],
    S = STLAST.get(id),
    p = iso(ox, oy);
  let k = id + '|' + ((z * 100) | 0),
    o = STILL.get(k);
  if (!o && (lateOn() || PNT > qPB()) && S && (o = STILL.get(S))) k = S;
  else if (!o && lateOn()) return;
  else STLAST.set(id, k);
  const B = snug ? [-A, -U, A, D] : tight(id, p, A, U, D, fn);
  if (o) {
    if (stT++ % 7 === 0) {
      STILL.delete(k);
      STILL.set(k, o);
    }
  } else {
    if (STILL.size >= 190) {
      const f = STILL.keys().next().value;
      SPOOL.push(STILL.get(f));
      STILL.delete(f);
    }
    PNT++;
    o = SPOOL.pop() || document.createElement('canvas');
    const w = Math.ceil((B[2] - B[0]) * z),
      h = Math.ceil((B[3] - B[1]) * z),
      go = (L, q) => () => {
        X.setTransform(z * q, 0, 0, z * q, (-B[0] - p[0]) * z * q, (-B[1] - p[1]) * z * q);
        LITO = L;
        try {
          fn();
        } finally {
          LITO = null;
        }
      };
    bake(
      o,
      w,
      h,
      { e: 0.66, n: 0.42, d: Math.max(1, (z * 0.7) | 0), s: z * 0.5, ox: (ox * 7) % 256, oy: (oy * 5) % 256 },
      go([1, 1, 1], 1)
    );
    o.z_ = z;
    o.lu = ++lfid;
    o.wl = null;
    if (glowsIn('s' + id, w, h, z, q => go([0, 0, 0], q)()))
      bake(o.em || (o.em = document.createElement('canvas')), w, h, null, go([0, 0, 0], 1));
    else o.em = null;
    STILL.set(k, o);
  }
  const c = litCopy(o, l);
  if (o.z_ === z) blit(c, p[0] + B[0], p[1] + B[1]);
  else X.drawImage(c, p[0] + B[0], p[1] + B[1], c.width / o.z_, c.height / o.z_); // painted for another zoom, until its turn comes
}
let stT = 0;
const blit = (o, x, y) => {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.drawImage(o, Math.round(M0[1] + x * M0[0]), Math.round(M0[2] + y * M0[0]));
  upright();
}; // pixel for pixel, no resampling
// is this spot hidden behind something tall? (for glows and sparks, which are painted last)
function masked(o, up = 20) {
  if (!o.occ) {
    const x = o.x,
      y = o.y,
      p = iso(x, y, up),
      c = Math.floor((x - OX) / CW),
      r = Math.floor(y / CH);
    o.occ = [];
    if (x < W)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          for (const s of BK[c + i + ',' + (r + j)]?.segs || []) {
            if (s.z < 50 || s.key <= x + y || (s.ib && !s.hs)) continue;
            const l = iso(s.x, s.y + s.h),
              f = iso(s.x + s.w, s.y + s.h),
              e = iso(s.x + s.w, s.y),
              k = iso(s.x, s.y),
              px = p[0];
            if (px <= l[0] || px >= e[0]) continue;
            const lo =
                px < f[0]
                  ? l[1] + ((f[1] - l[1]) * (px - l[0])) / (f[0] - l[0])
                  : f[1] + ((e[1] - f[1]) * (px - f[0])) / (e[0] - f[0]),
              hi =
                (px < k[0]
                  ? l[1] + ((k[1] - l[1]) * (px - l[0])) / (k[0] - l[0])
                  : k[1] + ((e[1] - k[1]) * (px - k[0])) / (e[0] - k[0])) -
                s.z * ZS;
            if (p[1] < lo && p[1] > hi) o.occ.push(s.s);
          }
  }
  return o.occ.some(s => (s.fa ?? 1) > 0.5);
}
// the next streets are painted a piece at a time before you reach them
let PNT = 0; // sprites painted this frame: past a few, the rest wear what they had on for one more frame
let RAWC = 0;
const WARM = [];
let warmN = 0;
const AHEAD = [];
let ahN = 0;
function warmAhead() {
  // cars, trees and litter a little way past the edge, one at a time, on frames with time to spare
  if (((G.in || moving < 6) && !AHEAD.length) || BKT > 2 || LOADING) return;
  if (!AHEAD.length) {
    if (ahN++ % 6) return;
    const z = M0[0],
      hw = vw / zoom / 2,
      hh = vh / zoom / 2,
      c = camIso(),
      v = iso(Math.cos(G.ang), Math.sin(G.ang)),
      o0 = iso(0, 0),
      ux = (v[0] - o0[0]) * 130,
      uy = (v[1] - o0[1]) * 130;
    for (const b of blocks) {
      if (hyp(b.x + b.w / 2 - G.x, b.y + b.h / 2 - G.y) > 1300) continue;
      for (const o of b.segs) {
        if (o.z || (o.wz_ === z && tick - o.wt_ < 25)) continue;
        const p = iso(o.x + o.w / 2, o.y + o.h / 2),
          dx = Math.abs(p[0] - c[0] - ux) - hw,
          dy = Math.abs(p[1] - c[1] - uy) - hh;
        if (dx < 220 && dy < 220 && (Math.abs(p[0] - c[0]) > hw + 60 || Math.abs(p[1] - c[1]) > hh + 90)) AHEAD.push(o);
      }
    }
    if (AHEAD.length > 40) AHEAD.length = 40;
    if (!AHEAD.length) return;
  }
  const t = performance.now(),
    ga = X.globalAlpha;
  upright();
  do {
    const o = AHEAD.shift();
    o.wz_ = M0[0];
    o.wt_ = tick;
    try {
      drawLow(o);
    } catch (e_) {
      oops(e_, 'iso');
    }
  } while (AHEAD.length && BKT < 0.5 && performance.now() - t < 1);
  X.globalAlpha = ga;
  X.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function warmUp() {
  if (G.in || (target && warmN++ % 5)) return;
  /* not in the middle of a fight */ if (!WARM.length) {
    if (warmN++ % 20) return;
    let best = null,
      bd = 1250;
    for (const b of blocks) {
      if (b.wm) continue;
      const d = hyp(b.x + b.w / 2 - G.x - Math.cos(G.ang) * 260, b.y + b.h / 2 - G.y - Math.sin(G.ang) * 260);
      if (d < bd) {
        bd = d;
        best = b;
      }
    }
    if (!best) return;
    best.wm = 1;
    WARM.push(
      () => {
        RAWC = 1;
        try {
          chunk(best);
        } finally {
          RAWC = 0;
        }
      },
      () => chunk(best)
    );
    for (const o of best.segs)
      if (o.z && o.k !== 'gas') {
        if (o.ey) WARM.push(() => facade(o.k, o.v, o.w, o.z, 0, o.base, o.col, o));
        if (o.ex) WARM.push(() => facade(o.k, o.v, o.h, o.z, 1, o.base, o.col, o));
        WARM.push(() => roof(o));
      }
  }
  const t = performance.now();
  do WARM.shift()();
  while (WARM.length && performance.now() - t < 1.5);
}

/* ---------- walls and roofs ---------- */
const TALL = { bld: 104, mill: 128, wall: 50 },
  STYZ = { rpi: 122, stone: 158, spire: 176 };
for (const b of blocks) {
  b.segs = [];
  b.sol = [];
  b.blds = [];
}
const roomAt = (x, y) => ROOMS[Math.floor((y - 900) / PGAP) * 24 + Math.floor((x - PX0 + 100) / PGAP)];
for (const h of BLD) {
  const b = blockAt(h.x + 1, h.y + 1);
  b.blds.push(h);
  const sh = h.st === 'shack',
    nx = h.st !== 'glass' && h.w > 200 ? 3 : 1,
    ny = h.st !== 'glass' && h.h > 200 ? 3 : 1,
    z = sh ? 60 + (h.floors - 1) * 26 : h.st === 'glass' ? 168 : 52 + (h.floors - 1) * 46 + 14,
    D = h.doors;
  h.z = z;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const o = {
        s: h,
        x: h.x + (h.w * i) / nx,
        y: h.y + (h.h * j) / ny,
        w: h.w / nx,
        h: h.h / ny,
        z: sh
          ? Math.max(58, z + [6, 22, -8, 14, 30, 2, -10, 8, -4][(j * 3 + i + h.v) % 9] * (h.floors > 1 ? 1 : 0.5))
          : z,
        k: 'hs',
        v: h.v + (sh ? i + j * 3 : 0),
        ex: sh || i === nx - 1,
        ey: sh || j === ny - 1,
        hs: h,
        ds: D.includes('s') && j === ny - 1 && i === nx >> 1,
        de: D.includes('e') && i === nx - 1 && j === ny >> 1,
        lit: h.f
      };
      o.key = o.x + o.w / 2 + o.y + o.h / 2;
      b.segs.push(o);
    }
}
const inBld = (b, x, y) => b?.blds.find(h => x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h),
  shutAt = (x, y) => {
    if (x > W) return false;
    const h = inBld(blockAt(x, y), x, y);
    return h ? (h.fa ?? 1) > 0.5 || h === CUT : false;
  };
for (const s of solids) {
  if (s.river || s.pr === 'strail') continue;
  const up = s.x > W + 900,
    b = up ? roomAt(s.x, s.y) : blockAt(s.x + 1, s.y + 1);
  if (!b) continue;
  if (!up) b.sol.push(s);
  if (s.t === 'water') continue;
  const ib = up ? null : s.b || inBld(b, s.x + 3, s.y + 3),
    add = o => b.segs.push({ s, key: o.x + o.w / 2 + o.y + o.h / 2, ex: 1, ey: 1, ib, ...o });
  if (!opaque(s)) {
    add({
      x: s.x,
      y: s.y,
      w: s.w,
      h: s.h,
      z: 0,
      k: s.pr
        ? 'pr'
        : s.mon
          ? 'mon'
          : s.cv
            ? 'cv'
            : s.t === 'tree'
              ? 'tree'
              : s.car !== undefined
                ? 'car'
                : s.g
                  ? 'grave'
                  : 'low'
    });
    continue;
  }
  const z = s.t === 'bld' ? 92 + Math.floor(s.s * 4) * 11 : STYZ[s.sty] || TALL[s.t],
    v = Math.floor((s.s ?? ((s.x * 7 + s.y) % 5) / 5) * 5),
    st = s.t === 'wall' ? 62 : s.t === 'mill' ? 108 : 999,
    lf = up
      ? b.b.f && HOMELOOK[b.b.f]
        ? b.b.f
        : 0
      : s.hin ||
        (['hq', 'smith'].includes(s.b?.k) &&
        HOMELOOK[s.b.f] &&
        ((s.x < s.b.x + 1 && s.w < 14) || (s.y < s.b.y + 1 && s.h < 14))
          ? s.b.f
          : 0),
    nx = s.rd ? 1 : Math.max(1, Math.round(s.w / st)),
    ny = s.rd ? 1 : Math.max(1, Math.round(s.h / st)),
    fc = b.f || s.fw;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      add({
        x: s.x + (s.w * i) / nx,
        y: s.y + (s.h * j) / ny,
        w: s.w / nx,
        h: s.h / ny,
        z: s.rd ? 78 : z,
        k: s.rd ? 'gas' : s.t,
        v: up
          ? (b.b.v + i + j) % 5
          : (b.f || b.an) === 'coll'
            ? (v + i * 3 + j * 5 + ((s.x + s.y) | 0)) % 23
            : s.b
              ? v + i * 7 + j * 11
              : v,
        col: !up && s.t === 'wall' && (b.f || b.an) === 'coll' ? FACTIONS.coll.col : s.col,
        ex: i === nx - 1,
        ey: j === ny - 1,
        sty: s.sty,
        lf,
        base:
          up || lf || (s.b && !s.b.f)
            ? (up || lf) && (i + j) % 2
              ? 'win'
              : 'pl'
            : fc
              ? (i + j) % 5 === 1
                ? fc
                : 'x'
              : ''
      });
}
const mute = (h, k = 1, s = 0.68) => {
  const c = rgbOf(h),
    l = c[0] * 0.32 + c[1] * 0.54 + c[2] * 0.14;
  return `rgb(${c.map((v, i) => Math.min(255, (l + (v - l) * s) * k * [1, 0.97, 0.94][i]) | 0)})`;
};
function brick(g, w, h, r, c, dark) {
  // every brick laid by hand, mortar sunk behind it
  g.fillStyle = mute(c, 0.5, 0.4);
  g.fillRect(0, 0, w, h);
  const P = [0.72, 0.84, 0.92, 1, 1.06, 1.18].map(k => mute(c, k * 0.97));
  P.push(mute('#4a3f3a', 0.9), mute('#8a7a68', 0.9));
  let sx = r() * 40,
    sy = r() * 40;
  for (let y = 0; y < h; y += 5)
    for (let x = ((y / 5) % 2) * -5; x < w; x += 10) {
      const q = r(),
        m = Math.sin((x + sx) * 0.045) + Math.sin((y + sy) * 0.07 + x * 0.02);
      g.fillStyle =
        q < 0.035 ? P[6] : q > 0.975 ? P[7] : P[Math.max(0, Math.min(5, Math.floor(q * 4 + 1.1 + m * 0.7)))];
      g.fillRect(x + 0.5, y + 0.6, 9.1, 4);
      if (q > 0.9) {
        g.fillStyle = '#0b080833';
        g.fillRect(x + 2 + q * 3, y + 1, 4, 3.4);
      }
      g.fillStyle = '#fff1dc12';
      g.fillRect(x + 0.5, y + 0.6, 9.1, 0.8);
    }
}
function grime(g, w, h, r) {
  for (let i = 0; i < w / 9; i++) {
    const x = r() * w,
      l = 14 + r() * h * 0.5,
      q = g.createLinearGradient(0, 0, 0, l);
    q.addColorStop(0, '#0c090a55');
    q.addColorStop(1, '#0c090a00');
    g.fillStyle = q;
    g.fillRect(x, 0, 2 + r() * 5, l);
  }
  const q = g.createLinearGradient(0, h - 26, 0, h);
  q.addColorStop(0, '#0a080900');
  q.addColorStop(1, '#0a0809a0');
  g.fillStyle = q;
  g.fillRect(0, h - 26, w, 26);
  g.fillStyle = '#3d46302e';
  g.fillRect(0, h - 9, w, 9);
}
// a finished wall: weather it, sink it at the foot, and let the cornice throw a shadow
function aged(F, face, k) {
  if (F.aged) return F;
  F.aged = 1;
  const c = F.c,
    g = c.getContext('2d'),
    h = c.height / FQ,
    w = c.width / FQ;
  if (h > 55) {
    let q = g.createLinearGradient(0, 8, 0, 30);
    q.addColorStop(0, '#05040566');
    q.addColorStop(1, '#05040500');
    g.fillStyle = q;
    g.fillRect(0, 8, w, 24);
    q = g.createLinearGradient(0, h - 44, 0, h);
    q.addColorStop(0, '#07060700');
    q.addColorStop(1, '#07060788');
    g.fillStyle = q;
    g.fillRect(0, h - 44, w, 44);
  }
  patina(c, {
    e: 0.8,
    n: 0.46,
    d: FQ > 1.4 ? 2 : 1,
    s: FQ * 0.62,
    solid: 1,
    ox: ((c.uid || w * 7 + h) * 53) % 256,
    oy: (h * 31) % 256
  });
  return F;
}
function facade(k, v, w, h, face, base, col, o) {
  const F = facade0(k, v, w, h, face, base, col, o);
  if (!F.dr) {
    F.dr = 1;
    dressWall(F, k, v, w, h, face, base, o);
  }
  return aged(F, face, k);
}
const recess = (g, x, y, w, h) => {
  g.fillStyle = '#040304b0';
  g.fillRect(x, y, w, 2.6);
  g.fillRect(x, y, 2, h);
  g.fillStyle = '#04030455';
  g.fillRect(x, y + 2.6, w, 2.4);
  g.fillStyle = '#e8d8bc26';
  g.fillRect(x, y + h - 0.6, w, 1);
};
// Glass that has been hit, on buildings. It breaks the way car glass does (brokenPane in cars.js): white and crazed around the
// blow, thin cracks running out to the frame, rings between them. gone: it has dropped out and shards are left in the frame.
// Drawn once into a wall's stored picture, so it costs nothing while you play. u: line width, for pictures kept larger than life
const GLASSTEETH = ['#52686ccc', '#b4c6c699'];
function glassTeeth(g, x, y, w, h, r, n) {
  // adds splinters to the path in hand, standing on the edges of a pane and leaning every way
  for (let i = 0; i < n; i++) {
    const side = (i + (r() < 0.3 ? 1 : 0)) % 4,
      a = side % 2 ? h : w,
      deep = Math.min(w, h) * (0.12 + r() * r() * 0.5),
      b = Math.min(a, deep * (0.5 + r() * 1.1) + a * 0.1),
      t = r() * (a - b),
      tip = t + b * (r() * 1.3 - 0.15),
      at = (p, d) =>
        side === 0
          ? [x + p, y + d]
          : side === 1
            ? [x + w - d, y + p]
            : side === 2
              ? [x + p, y + h - d]
              : [x + d, y + p];
    g.moveTo(...at(t, 0));
    g.lineTo(...at(Math.max(0, Math.min(a, tip)), deep));
    g.lineTo(...at(t + b, 0));
    g.closePath();
  }
}
function glassTeethDone(g, lw) {
  g.fillStyle = GLASSTEETH[0];
  g.fill();
  g.strokeStyle = GLASSTEETH[1];
  g.lineWidth = lw;
  g.stroke();
}
function glassGone(g, L, seed) {
  // a wall's small empty panes, [x, y, w, h] each, all in one stroke. They keep their own dice, so the rest of the wall stays as it was
  const r = seeded(Math.round(seed) * 131 + 7);
  for (let i = 0; i < 3; i++) r();
  g.beginPath();
  for (const q of L) glassTeeth(g, ...q, r, q[2] * q[3] > 60 ? 6 : 3);
  glassTeethDone(g, 0.2);
}
function hitGlass(g, x, y, w, h, seed, gone, u = 1) {
  const r = seeded((Math.abs(Math.round(seed)) % 90001) * 97 + 11),
    line = (P, c, a, lw) => {
      g.globalAlpha = a;
      g.strokeStyle = c;
      g.lineWidth = lw * u;
      g.beginPath();
      for (const L of P) L.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    };
  for (let i = 0; i < 3; i++) r();
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.lineJoin = 'miter';
  g.lineCap = 'butt';
  if (gone) {
    g.fillStyle = '#07080a';
    g.fillRect(x, y, w, h);
    g.beginPath();
    glassTeeth(g, x, y, w, h, r, Math.round(Math.min(26, 9 + (w + h) / (7 * u))));
    glassTeethDone(g, 0.35 * u);
    g.restore();
    return;
  }
  const R = Math.min(h * 0.85, Math.max(w, h) * 0.62),
    cx = x + w * (0.3 + r() * 0.4),
    cy = y + h * (0.34 + r() * 0.3),
    n = (R > 15 * u ? 13 : 9) + ((r() * 4) | 0),
    A = Array.from({ length: n }, (_, i) => ((i + 0.15 + r() * 0.7) / n) * 6.2832),
    next = i => A[(i + 1) % n] + (i === n - 1 ? 6.2832 : 0),
    pt = (a, d) => [cx + Math.cos(a) * d * R, cy + Math.sin(a) * d * R],
    rings = R > 15 * u ? [0.13, 0.26, 0.42, 0.62, 0.9] : [0.2, 0.45, 0.8];
  // crazed white near the blow, a cell at a time
  rings.forEach((d1, k) => {
    for (let i = 0; i < n; i++) {
      g.globalAlpha = [0.62, 0.44, 0.27, 0.14, 0.06][k] * (0.45 + r() * 0.9);
      g.fillStyle = r() < 0.3 ? '#dfe8e6' : '#7f9496';
      const d0 = k ? rings[k - 1] : 0.05;
      g.beginPath();
      g.moveTo(...pt(A[i], d0));
      g.lineTo(...pt(next(i), d0));
      g.lineTo(...pt(next(i), d1));
      g.lineTo(...pt(A[i], d1));
      g.fill();
    }
  });
  // cracks out to the frame, each with a kink or two and sometimes a fork
  const far = Math.hypot(w, h) / R,
    C = [],
    F = [];
  for (let a of A) {
    const P = [pt(a, 0.05)];
    for (let d = 0.2; d < far + 0.3; d += 0.24 + r() * 0.2) {
      a += (r() - 0.5) * 0.13;
      P.push(pt(a, d));
      if (r() < 0.2 && d > 0.3) {
        const f = a + (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.3);
        F.push([pt(a, d), pt(f, d + 0.2), pt(f + 0.1, d + 0.45)]);
      }
      if (r() < 0.14 && d > 0.6) break;
    }
    C.push(P);
  }
  line(F, '#a9bdbd', 0.5, 0.28);
  line(
    C.map(P => P.map(p => [p[0] + 0.3 * u, p[1] + 0.3 * u])),
    '#05070a',
    0.55,
    0.6
  );
  line(C, '#c9d8d6', 0.75, 0.36);
  // rings, broken here and there
  rings.forEach((d, k) => {
    const P = [];
    for (let i = 0; i < n; i++)
      if (r() > 0.12 + k * 0.15)
        P.push([
          pt(A[i], d * (0.95 + r() * 0.1)),
          pt((A[i] + next(i)) / 2, d * 0.93),
          pt(next(i), d * (0.95 + r() * 0.1))
        ]);
    line(P, '#b4c6c6', 0.8 - k * 0.13, 0.3);
  });
  // the hole itself
  g.globalAlpha = 1;
  g.fillStyle = '#040405';
  g.beginPath();
  for (let i = 0; i < n; i += 2) g.lineTo(...pt(A[i], 0.05 + r() * 0.06));
  g.fill();
  g.restore();
}
function facade0(k, v, w, h, face, base, col, o) {
  w = Math.round(w);
  if (k === 'hs') return houseFace(o, w, h, face);
  if (k === 'wall' && (base === 'pl' || base === 'win')) return innerWall(w, h, face, base, o); // walls.js
  if (o?.sty) return grandFace(o.sty, v, w, h, face);
  return facades([k, v, w, h, face, base, col].join(), () => {
    const r = seeded(v * 991 + w * 7 + face * 53 + 11),
      glow = [],
      BRK = ['#7b4236', '#6a4a3c', '#8a6a4c', '#5c3330', '#746a5c'][v % 5];
    const c = paint(w, h, FQ, g => {
      if (k === 'wall') {
        // broken interior and compound walls
        brick(g, w, h, r, base ? '#6b4439' : '#66413a');
        g.fillStyle = '#8b8171';
        for (let i = 0; i < 3; i++) {
          const x = r() * w,
            y = r() * h * 0.6;
          g.globalAlpha = 0.5;
          g.beginPath();
          g.moveTo(x, y);
          for (let a = 0; a < 7; a++) g.lineTo(x + Math.cos(a) * (8 + r() * 15), y + Math.sin(a) * (6 + r() * 11));
          g.fill();
        }
        g.globalAlpha = 1;
        if (base) {
          g.fillStyle = '#17131399';
          g.fillRect(0, 9, w, 15);
          g.fillStyle = col;
          g.globalAlpha = 0.72;
          g.fillRect(0, 11, w, 11);
          g.globalAlpha = 1;
          for (let i = 0; i < 7; i++) {
            g.fillStyle = '#4d2f28aa';
            g.fillRect(r() * w, 11 + r() * 7, 3 + r() * 9, 2 + r() * 4);
          }
        } else if (r() < 0.4) {
          g.strokeStyle = ['#c9c0ab', '#a53a2c', '#5d8c86'][Math.floor(r() * 3)] + 'aa';
          g.lineWidth = 2;
          g.beginPath();
          let x = 8;
          g.moveTo(x, 30);
          for (let i = 0; i < 6; i++) g.lineTo((x += 6), 20 + r() * 16);
          g.stroke();
        }
        if (EMB[base] && w > 40) {
          g.fillStyle = '#0d0a0b99';
          g.fillRect(w / 2 - 14, 5, 30, 42);
          g.fillStyle = deepCol(FACTIONS[base].col, 0.5);
          g.beginPath();
          g.moveTo(w / 2 - 15, 3);
          g.lineTo(w / 2 + 15, 3);
          g.lineTo(w / 2 + 15, 40);
          g.lineTo(w / 2, 46);
          g.lineTo(w / 2 - 15, 40);
          g.fill();
          stampEmblem(g, base, w / 2, 21, 27, 1);
          g.fillStyle = '#17131355';
          for (let i = 0; i < 5; i++) g.fillRect(w / 2 - 15 + r() * 26, 4 + r() * 30, 2 + r() * 4, 3 + r() * 9);
        }
        g.fillStyle = '#968e82';
        g.fillRect(0, 0, w, 3.5);
      } else if (k === 'bld') {
        // rowhouse
        brick(g, w, h, r, BRK);
        const gone = [],
          n = Math.max(1, Math.round(w / 27)),
          fl = Math.round((h - 22) / 34),
          cw = w / n;
        for (let f = 0; f < fl; f++)
          for (let i = 0; i < n; i++) {
            const x = cw * (i + 0.5) - 6.5,
              y = 17 + f * 33,
              door = f === fl - 1 && i === v % n;
            if (door) {
              g.fillStyle = '#4d443e';
              g.fillRect(x - 3, y - 2, 19, h - y);
              g.fillStyle = ['#3b2420', '#263634', '#39331f'][v % 3];
              g.fillRect(x, y + 5, 13, h - y - 6);
              g.fillStyle = '#121011';
              g.fillRect(x, y, 13, 5);
              g.fillStyle = '#827a70';
              g.fillRect(x - 4, h - 5, 21, 5);
              continue;
            }
            g.fillStyle = '#968a7a';
            g.fillRect(x - 2, y - 4, 17, 4);
            g.fillRect(x - 2, y + 21, 17, 3);
            g.fillStyle = '#0f0d0f';
            g.fillRect(x, y, 13, 21);
            const q = r();
            if (q < 0.34) {
              g.fillStyle = '#6d543c';
              g.fillRect(x - 1, y + 2, 15, 5);
              g.fillRect(x - 1, y + 9, 15, 5);
              g.fillStyle = '#5b4531';
              g.save();
              g.translate(x + 7, y + 17);
              g.rotate(-0.2);
              g.fillRect(-9, -2, 18, 4);
              g.restore();
            } else {
              g.fillStyle = '#2d3b40';
              g.fillRect(x + 1, y + 1, 11, 9);
              if (q < 0.75) g.fillRect(x + 1, y + 11, 11, 9);
              else gone.push([x + 1, y + 11, 11, 9]);
              g.fillStyle = '#8fa3a62e';
              g.beginPath();
              g.moveTo(x + 2, y + 9);
              g.lineTo(x + 8, y + 1);
              g.lineTo(x + 11, y + 1);
              g.lineTo(x + 5, y + 9);
              g.fill();
              g.fillStyle = '#5b5048';
              g.fillRect(x, y + 9.5, 13, 1.6);
              if (q > 0.9) glow.push([x + 1, y + 1, 11, 19]);
            }
            recess(g, x, y, 13, 21);
          }
        glassGone(g, gone, w + v);
        if (!face && v % 5 > 2 && w > 50) {
          const y = h - 40,
            c = ['#5e2f28', '#2f4a48', '#4d4527'][v % 3];
          g.fillStyle = '#2b2522';
          g.fillRect(3, y - 6, w - 6, 40);
          g.fillStyle = '#1a2226';
          g.fillRect(8, y + 4, w - 34, 24);
          g.fillStyle = '#8fa3a62a';
          g.beginPath();
          g.moveTo(12, y + 28);
          g.lineTo(30, y + 4);
          g.lineTo(38, y + 4);
          g.lineTo(20, y + 28);
          g.fill();
          g.fillStyle = c;
          g.fillRect(3, y - 10, w - 6, 10);
          g.fillStyle = '#d8c79a99';
          for (let i = 0; i < 6; i++) g.fillRect(10 + i * 7, y - 7, 4, 4);
          g.fillStyle = '#120f10';
          g.fillRect(w - 22, y + 2, 14, 38);
          if (r() < 0.5) glow.push([9, y + 5, w - 36, 22]);
        } else if (!face && v % 2) {
          g.strokeStyle = '#1c1a1b';
          g.lineWidth = 1.6;
          for (let y = 48; y < h - 24; y += 33) {
            g.strokeRect(w * 0.3, y - 6, w * 0.55, 7);
            g.beginPath();
            g.moveTo(w * 0.3, y + 1);
            g.lineTo(w * 0.75, y + 27);
            g.stroke();
          }
        } // iron fire escapes
        if (r() < 0.35) {
          g.fillStyle = '#3f4a2c';
          for (let i = 0; i < 70; i++) {
            const a = r();
            g.globalAlpha = 0.5 + r() * 0.4;
            g.fillRect(w * 0.02 + r() * w * 0.4 * a, h - a * h * 0.7 + r() * 8, 3, 3);
          }
          g.globalAlpha = 1;
        }
        g.fillStyle = ['#584a40', '#4a4f4a', '#5e3e34'][v % 3];
        g.fillRect(0, 0, w, 9);
        g.fillStyle = '#8d7c6a';
        g.fillRect(0, 0, w, 3);
        g.fillStyle = '#2f2622';
        for (let x = 3; x < w; x += 8) g.fillRect(x, 9, 3, 4);
        if (v % 2) {
          g.fillStyle = '#4b4a49';
          g.fillRect(w - 5, 8, 3, h - 10);
        }
      } else {
        // mill
        const gone = [];
        brick(g, w, h, r, ['#6b4034', '#5d3631', '#704a3b'][v % 3]);
        for (let y = 16; y < h - 30; y += 38)
          for (let x = 6; x < w - 18; x += 25) {
            g.fillStyle = '#82766a';
            g.fillRect(x - 1, y + 27, 20, 3);
            g.fillStyle = '#100f11';
            g.beginPath();
            g.moveTo(x, y + 27);
            g.lineTo(x, y + 5);
            g.quadraticCurveTo(x + 9, y - 4, x + 18, y + 5);
            g.lineTo(x + 18, y + 27);
            g.fill();
            for (let a = 0; a < 3; a++)
              for (let b = 0; b < 4; b++)
                if (r() < 0.66) {
                  g.fillStyle = ['#33454a', '#3f5355', '#28363b', '#566a68'][Math.floor(r() * 4)];
                  g.fillRect(x + 1.5 + a * 5.5, y + 3 + b * 6, 4.3, 5);
                } else gone.push([x + 1.5 + a * 5.5, y + 3 + b * 6, 4.3, 5]);
            g.fillStyle = '#04030477';
            g.fillRect(x, y + 4, 2, 23);
            if (r() < 0.05) glow.push([x + 1, y + 3, 16, 23]);
          }
        glassGone(g, gone, w + v);
        g.fillStyle = '#4b3b35';
        g.fillRect(0, 0, w, 7);
        g.fillStyle = '#85776b';
        g.fillRect(0, 0, w, 2.5);
        g.fillStyle = '#0003';
        for (let x = 25; x < w; x += 50) g.fillRect(x - 2, 7, 4, h);
      }
      grime(g, w, h, r);
      if (face) {
        g.fillStyle = '#07060862';
        g.fillRect(0, 0, w, h);
      }
    });
    return { c, glow };
  });
}
const doorway = (g, w, h, wood) => {
  const x = w / 2 - 25;
  g.fillStyle = '#8b8171';
  g.fillRect(x - 5, h - 49, 60, 49);
  g.fillStyle = '#0a0809';
  g.fillRect(x, h - 44, 50, 44);
  const q = g.createLinearGradient(0, h - 44, 0, h);
  q.addColorStop(0, '#0a080900');
  q.addColorStop(1, '#6e553844');
  g.fillStyle = q;
  g.fillRect(x, h - 44, 50, 44);
  g.fillStyle = wood;
  g.fillRect(x, h - 44, 9, 44);
  g.fillStyle = '#0006';
  g.fillRect(x + 6, h - 44, 3, 44);
  g.fillStyle = '#a89d8b';
  g.fillRect(x - 8, h - 53, 66, 5);
};
function houseFace(o, w, h, face) {
  // the outside of a building you can enter; doors are where the doors are
  const s = o.hs,
    door = face ? o.de : o.ds,
    st = s.st;
  return facades(['hs', st, s.v, w, h, face, door ? 1 : 0, s.f ? holdOf(s.f) : ''].join(), () => {
    const r = seeded(s.v * 733 + w * 7 + face * 53 + h + (door ? 9 : 0)),
      glow = [];
    for (let i = 0; i < 4; i++) r();
    const c = paint(w, h, FQ, g => {
      const win = (x, y, ww, hh, lit_) => {
        g.fillStyle = '#978b7b';
        g.fillRect(x - 2.5, y - 4, ww + 5, 4);
        g.fillRect(x - 2.5, y + hh, ww + 5, 3);
        g.fillStyle = '#0f0d0f';
        g.fillRect(x, y, ww, hh);
        const q = r();
        if (q < 0.3) {
          g.fillStyle = '#6d543c';
          for (let i = 2; i < hh - 4; i += 8) g.fillRect(x - 1.5, y + i, ww + 3, 5);
          g.fillStyle = '#0005';
          g.fillRect(x + 2, y + 3, 2, 2);
        } else {
          g.fillStyle = '#2b3a40';
          g.fillRect(x + 1, y + 1, ww - 2, hh - 2);
          g.fillStyle = '#8fa3a630';
          g.beginPath();
          g.moveTo(x + 2, y + hh - 2);
          g.lineTo(x + ww * 0.6, y + 1);
          g.lineTo(x + ww - 1, y + 1);
          g.lineTo(x + ww * 0.4, y + hh - 2);
          g.fill();
          g.fillStyle = '#5b5048';
          g.fillRect(x, y + hh / 2 - 0.8, ww, 1.6);
          g.fillRect(x + ww / 2 - 0.7, y, 1.4, hh);
          if (lit_ > r()) glow.push([x + 1, y + 1, ww - 2, hh - 2]);
        }
        recess(g, x, y, ww, hh);
      };
      if (st === 'glass') {
        // the hall on the hill: a cedar hull behind a wall of glass
        const q = g.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, '#2c3d44');
        q.addColorStop(1, '#141c20');
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
        const cx = w * (face ? 0.42 : 0.55),
          hull = () => {
            g.beginPath();
            g.moveTo(cx - w * 0.37, h * 0.16);
            g.bezierCurveTo(cx - w * 0.43, h * 0.62, cx - w * 0.2, h * 0.86, cx, h * 0.87);
            g.bezierCurveTo(cx + w * 0.2, h * 0.86, cx + w * 0.43, h * 0.62, cx + w * 0.37, h * 0.16);
            g.closePath();
          };
        g.save();
        hull();
        g.clip();
        const p = g.createLinearGradient(cx - w * 0.4, 0, cx + w * 0.4, 0);
        p.addColorStop(0, '#5e3118');
        p.addColorStop(0.35, '#b06a34');
        p.addColorStop(0.6, '#94552a');
        p.addColorStop(1, '#4a2714');
        g.fillStyle = p;
        g.fillRect(0, 0, w, h);
        for (let y = h * 0.14; y < h * 0.9; y += 4.5) {
          g.strokeStyle = r() < 0.5 ? '#3a1d0e88' : '#d08a4a44';
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(0, y);
          g.quadraticCurveTo(cx, y + 15, w, y);
          g.stroke();
        }
        g.restore();
        glow.push([cx - w * 0.3, h * 0.2, w * 0.6, h * 0.5]);
        for (let y = h * 0.3; y < h - 50; y += 44) {
          g.fillStyle = '#0d1214aa';
          g.fillRect(0, y, w, 5);
        }
        g.fillStyle = '#b9d2d822';
        for (let i = 0; i < 6; i++) {
          const x = r() * w;
          g.beginPath();
          g.moveTo(x, h);
          g.lineTo(x + 50, 0);
          g.lineTo(x + 50 + 14 * r(), 0);
          g.lineTo(x + 14, h);
          g.fill();
        }
        g.strokeStyle = '#8b979a';
        g.lineWidth = 1.3;
        for (let x = 0; x <= w; x += 19.4) {
          g.beginPath();
          g.moveTo(x, 8);
          g.lineTo(x, h);
          g.stroke();
        }
        g.lineWidth = 0.8;
        for (let y = 8; y < h; y += 23) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(w, y);
          g.stroke();
        }
        for (let i = 0; i < 14; i++) {
          g.fillStyle = '#0a0d0fcc';
          g.beginPath();
          const x = Math.floor((r() * w) / 19.4) * 19.4,
            y = 8 + Math.floor((r() * h) / 23) * 23;
          g.moveTo(x + 2, y + 2);
          g.lineTo(x + 17, y + 6);
          g.lineTo(x + 11, y + 12);
          g.lineTo(x + 15, y + 21);
          g.lineTo(x + 4, y + 15);
          g.fill();
        }
        g.fillStyle = '#d3d6d2';
        g.fillRect(0, 0, w, 8);
        g.fillStyle = '#8b8f8d';
        g.fillRect(0, 6, w, 2);
        if (door) doorway(g, w, h, '#8f7a5c');
        return;
      }
      const col =
        st === 'works'
          ? ['#5d3a32', '#6a4538', '#4f3a36'][s.v % 3]
          : st === 'rpi'
            ? '#7d4a38'
            : st === 'hq'
              ? '#5e4a42'
              : ['#7a4a3a', '#6b5a48', '#84604a', '#5c4a4a', '#6f4238'][s.v];
      brick(g, w, h, r, col);
      if (st === 'brick' && s.v === 1) {
        for (let y = 0; y < h; y += 6) {
          g.fillStyle = y % 12 ? '#8a8574' : '#7f7a6a';
          g.fillRect(0, y, w, 5.2);
        }
      } // painted clapboard
      const g0 = h - 52;
      for (let f = 0; g0 - f * 46 > 24; f++) {
        const y = g0 - 34 - f * 46;
        if (y < 12) break;
        const n = Math.max(1, Math.floor(w / (st === 'works' ? 40 : 34))),
          cw = w / n;
        for (let i = 0; i < n; i++)
          st === 'works'
            ? win(cw * (i + 0.5) - 13, y, 26, 26, 0.12)
            : win(cw * (i + 0.5) - 8, y, 16, 25, s.f ? 0.55 : 0.14);
        g.fillStyle = '#0003';
        g.fillRect(0, y + 34, w, 3);
      }
      if (st === 'store') {
        const c = ['#6b2f27', '#28524c', '#6a5a2a', '#3a4560', '#5a3a52'][s.v];
        g.fillStyle = '#2b2522';
        g.fillRect(2, h - 46, w - 4, 46);
        if (!door) {
          g.fillStyle = '#182226';
          g.fillRect(8, h - 38, w - 16, 28);
          g.fillStyle = '#8fa3a62e';
          g.beginPath();
          g.moveTo(14, h - 10);
          g.lineTo(34, h - 38);
          g.lineTo(46, h - 38);
          g.lineTo(26, h - 10);
          g.fill();
          hitGlass(g, 8, h - 38, w - 16, 28, w * 3 + s.v * 41 + face * 7, (s.v + face) % 3 === 2);
          glow.push([9, h - 37, w - 18, 26]);
        }
        for (let x = 0; x < w; x += 9) {
          g.fillStyle = (x / 9) % 2 ? c : '#b7ab92';
          g.beginPath();
          g.moveTo(x, h - 52);
          g.lineTo(x + 9, h - 52);
          g.lineTo(x + 9, h - 42);
          g.quadraticCurveTo(x + 4.5, h - 37, x, h - 42);
          g.fill();
        }
      } else if (!door) {
        const n = Math.max(1, Math.floor(w / 38)),
          cw = w / n;
        for (let i = 0; i < n; i++) win(cw * (i + 0.5) - 9, h - 40, 18, 24, s.f ? 0.6 : 0.1);
      }
      if (door) doorway(g, w, h, ['#5b3a2a', '#2f4a48', '#5e5030'][s.v % 3]);
      if (s.f) {
        g.fillStyle = deepCol(FACTIONS[holdOf(s.f)].col, 0.5);
        g.globalAlpha = 0.8;
        g.fillRect(0, 13, w, 5);
        g.globalAlpha = 1;
        if (door && EMB[s.f]) {
          g.beginPath();
          const y = h > 90 ? h - 98 : h - 60;
          g.fillStyle = deepCol(FACTIONS[holdOf(s.f)].col, 0.5);
          g.fillRect(w / 2 - 17, y, 34, 40);
          stampEmblem(g, holdOf(s.f), w / 2, y + 19, 30, 1);
        }
      } else if (r() < 0.3) {
        g.fillStyle = '#3f4a2c';
        for (let i = 0; i < 110; i++) {
          const a = r();
          g.globalAlpha = 0.5 + r() * 0.4;
          g.fillRect(w - r() * w * 0.5 * a, h - a * h * 0.85, 3.4, 3.4);
        }
        g.globalAlpha = 1;
      }
      g.fillStyle = '#4b423c';
      g.fillRect(0, 0, w, 10);
      g.fillStyle = '#93877a';
      g.fillRect(0, 0, w, 3);
      g.fillStyle = '#2f2622';
      for (let x = 3; x < w; x += 9) g.fillRect(x, 10, 4, 4);
      grime(g, w, h, r);
      if (face) {
        g.fillStyle = '#07060862';
        g.fillRect(0, 0, w, h);
      }
    });
    return { c, glow };
  });
}
function grandFace(sty, v, w, h, face) {
  return facades(['gr', sty, v, w, h, face].join(), () => {
    const r = seeded(w * 13 + face * 7 + 5),
      glow = [];
    return {
      glow,
      c: paint(w, h, FQ, g => {
        if (sty === 'rpi') {
          brick(g, w, h, r, '#84503c');
          g.fillStyle = '#a99e8a';
          g.fillRect(0, h - 22, w, 22);
          g.fillStyle = '#0002';
          for (let x = 0; x < w; x += 18) g.fillRect(x, h - 22, 1, 22);
          for (let y = 20; y < h - 40; y += 40)
            for (let x = 7; x < w - 16; x += 26) {
              g.fillStyle = '#b3a893';
              g.fillRect(x - 3, y - 5, 20, 5);
              g.fillRect(x - 3, y + 26, 20, 4);
              g.fillStyle = '#141a1d';
              g.fillRect(x, y, 14, 26);
              g.fillStyle = '#33464c';
              for (let a = 0; a < 2; a++)
                for (let b = 0; b < 3; b++) if (r() < 0.8) g.fillRect(x + 1 + a * 6.5, y + 1 + b * 8.4, 5.6, 7.4);
              if (r() < 0.1) glow.push([x + 1, y + 1, 12, 24]);
            }
          g.fillStyle = '#5f8073';
          g.fillRect(0, 0, w, 9);
          g.fillStyle = '#86a898';
          g.fillRect(0, 0, w, 2.5);
        } else {
          g.fillStyle = '#7f7a70';
          g.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 13)
            for (let x = ((y / 13) % 2) * -14; x < w; x += 28) {
              g.fillStyle = ['#0000001c', '#ffffff12', '#00000008', '#6a553a1c'][Math.floor(r() * 4)];
              g.fillRect(x + 0.6, y + 0.6, 27, 12);
            }
          g.strokeStyle = '#0000003a';
          g.lineWidth = 0.8;
          for (let y = 0; y < h; y += 13) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(w, y);
            g.stroke();
          }
          if (sty === 'spire') {
            const x = w / 2;
            g.fillStyle = '#161317';
            for (const y of [26, 74]) {
              g.beginPath();
              g.moveTo(x - 7, y + 30);
              g.lineTo(x - 7, y + 8);
              g.quadraticCurveTo(x, y - 6, x + 7, y + 8);
              g.lineTo(x + 7, y + 30);
              g.fill();
            }
            g.fillStyle = '#4a2f22';
            g.beginPath();
            g.moveTo(x - 11, h);
            g.lineTo(x - 11, h - 30);
            g.quadraticCurveTo(x, h - 46, x + 11, h - 30);
            g.lineTo(x + 11, h);
            g.fill();
          } else
            for (let x = 10; x < w - 20; x += 36) {
              g.fillStyle = '#9a9488';
              g.fillRect(x - 5, 26, 32, h - 40);
              g.fillStyle = '#17151a';
              g.beginPath();
              g.moveTo(x, h - 20);
              g.lineTo(x, 48);
              g.quadraticCurveTo(x + 11, 28, x + 22, 48);
              g.lineTo(x + 22, h - 20);
              g.fill();
              g.fillStyle = '#35474e';
              for (let a = 0; a < 2; a++)
                for (let y = 50; y < h - 28; y += 13) if (r() < 0.72) g.fillRect(x + 2 + a * 9.5, y, 8, 11);
              g.fillStyle = '#8a8478';
              g.fillRect(x - 2, h * 0.52, 26, 7);
              if (r() < 0.25) glow.push([x + 2, 50, 18, h * 0.4]);
            }
          g.fillStyle = '#968f82';
          g.fillRect(0, 0, w, 16);
          g.fillStyle = '#b7b0a2';
          g.fillRect(0, 0, w, 4);
          g.fillStyle = '#0004';
          for (let x = 2; x < w; x += 8) g.fillRect(x, 11, 4, 4);
        }
        grime(g, w, h, r);
        if (face) {
          g.fillStyle = '#07060862';
          g.fillRect(0, 0, w, h);
        }
      })
    };
  });
}
function roof(o) {
  const w = Math.round(o.w),
    h = Math.round(o.h);
  return roofs([o.k, o.v, w, h, o.ex ? 1 : 0, o.ey ? 1 : 0, o.col, o.sty, o.hs?.st, o.hs?.f].join(), () => {
    const r = seeded(o.v * 77 + w * 3 + h + 5);
    return patina(
      paint(w, h, FQ * 0.75, g => {
        if (o.k === 'wall') {
          g.fillStyle = o.col === 'shk' ? '#5a4530' : '#7b7268';
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 14; i++) {
            g.fillStyle = r() < 0.5 ? '#0003' : '#fff2';
            g.fillRect(r() * w, r() * h, 5, 3);
          }
          return;
        }
        const gl = o.hs?.st === 'glass';
        g.fillStyle =
          o.sty === 'rpi' ? '#4f6d60' : o.sty ? '#4a4c50' : gl ? '#8b9092' : ['#3b3638', '#463b36', '#36393c'][o.v % 3];
        g.fillRect(0, 0, w, h);
        if (gl) {
          g.fillStyle = '#8a4f28';
          g.beginPath();
          g.ellipse(w * 0.5, h * 0.5, w * 0.3, h * 0.34, 0, 0, 7);
          g.fill();
          g.strokeStyle = '#5a3016';
          g.lineWidth = 1.5;
          for (let i = -5; i < 6; i++) {
            g.beginPath();
            g.ellipse(w * 0.5, h * 0.5, w * 0.3, Math.abs(i) * h * 0.06 + 1, 0, 0, 7);
            g.stroke();
          }
          g.strokeStyle = '#c3d3d6';
          g.lineWidth = 7;
          g.beginPath();
          g.ellipse(w * 0.5, h * 0.5, w * 0.33, h * 0.37, 0, 0, 7);
          g.stroke();
        }
        if (o.sty === 'rpi') {
          g.strokeStyle = '#7da08f88';
          g.lineWidth = 1.5;
          for (let x = 6; x < w; x += 12) {
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x, h);
            g.stroke();
          }
        }
        for (let i = 0; i < 5; i++) {
          g.fillStyle = '#1a2226aa';
          g.beginPath();
          g.ellipse(r() * w, r() * h, 8 + r() * 20, 5 + r() * 11, r() * 3, 0, 7);
          g.fill();
        }
        for (let i = 0; i < 40; i++) {
          g.fillStyle = r() < 0.6 ? '#0000001f' : '#ffffff0b';
          g.fillRect(r() * w, r() * h, 6 + r() * 26, 3 + r() * 11);
        }
        g.strokeStyle = '#1b181a';
        g.lineWidth = 1;
        for (let y = 22; y < h; y += 26) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(w, y);
          g.stroke();
        }
        g.strokeStyle = '#6e5b50';
        g.lineWidth = 6;
        {
          const e = o.k === 'mill' || o.k === 'hs';
          if (e) {
            if (o.ex) g.fillRect(w - 5, 0, 5, h);
            g.fillStyle = '#6e5b50';
            if (o.ex) g.fillRect(w - 5, 0, 5, h);
            if (o.ey) g.fillRect(0, h - 5, w, 5);
          } else g.strokeRect(3, 3, w - 6, h - 6);
        }
        if (gl) return;
        g.fillStyle = '#0006';
        g.fillRect(w * 0.28 + 5, h * 0.3 + 5, 18, 14);
        g.fillStyle = '#5b5857';
        g.fillRect(w * 0.28, h * 0.3, 18, 14);
        g.fillStyle = '#2d2b2c';
        g.fillRect(w * 0.28 + 3, h * 0.3 + 3, 12, 8);
        if (r() < 0.6) {
          g.fillStyle = '#151214';
          g.beginPath();
          const x = w * 0.6,
            y = h * 0.62;
          for (let a = 0; a < 7; a++)
            g.lineTo(x + Math.cos(a * 0.9) * (7 + r() * 10), y + Math.sin(a * 0.9) * (6 + r() * 10));
          g.fill();
          g.strokeStyle = '#6d5239';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x - 11, y + 3);
          g.lineTo(x + 11, y - 1);
          g.stroke();
        }
      }),
      { e: 0.75, n: 0.55, d: 1, s: 0.8, t: 'soil', solid: 1, ox: (w * 13) % 256, oy: (h * 17) % 256 }
    );
  });
}
let M0 = [1, 0, 0]; // zoom, tx, ty of the current frame
const flat = (z = 0) =>
  X.setTransform(M0[0] * K, (M0[0] * K) / 2, -M0[0] * K, (M0[0] * K) / 2, M0[1], M0[2] - z * ZS * M0[0]);
const upright = () => X.setTransform(M0[0], 0, 0, M0[0], M0[1], M0[2]);
function lightRow(x, y, dx, dy, len) {
  const n = Math.max(1, Math.ceil(len / 42)),
    C = [];
  let lo = 9,
    hi = 0;
  for (let i = 0; i <= n; i++) {
    const c = lit(x + (dx * len * i) / n, y + (dy * len * i) / n),
      m = c[0] + c[1] + c[2];
    if (m < lo) lo = m;
    if (m > hi) hi = m;
    C.push([Math.min(255, c[0] * 290 + 6) | 0, Math.min(255, c[1] * 290 + 6) | 0, Math.min(255, c[2] * 290 + 6) | 0]);
  }
  if (hi - lo < 0.15) return C[C.length >> 1];
  const g = X.createLinearGradient(0, 0, len, 0);
  C.forEach((c, i) => g.addColorStop(i / n, `rgb(${c})`));
  return g;
}
// whole lit buildings, painted once and stamped until their light changes
const BOXES = new Map(),
  BPOOL = [];
let boxN = 0,
  boxF = 0;
function rowKey(x, y, dx, dy, len, out) {
  const n = Math.max(1, Math.ceil(len / 42));
  for (let i = 0; i <= n; i++) {
    const c = lit(x + (dx * len * i) / n, y + (dy * len * i) / n);
    out.push(c[0] * 255, c[1] * 255, c[2] * 255);
  }
}
function drawBox(o, need_) {
  if (o.k === 'gas') {
    if ((o.s.fa ?? 1) < 0.97) return drawGas(o);
    o.s.n ??= ++stN;
    return still('g' + o.s.n, o.x + o.w / 2, o.y + o.h / 2, o.w * 1.12 + 12, o.w * 0.56 + 190, o.w * 0.56 + 14, () =>
      drawGas(o)
    );
  }
  if ((o.s.fa ?? 1) < 0.97 || o.sty === 'spire') return paintBox(o, need_);
  const V = [AMBN[0], AMBN[1], AMBN[2], (need_ > 0.3 ? need_ : 0) * 120],
    { x, y, w, h, z } = o;
  if (o.ey) rowKey(x, y + h + 15, 1, 0, w, V);
  if (o.ex) rowKey(x + w + 15, y + h, 0, -1, h, V);
  if (o.k === 'wall') rowKey(x + w / 2, y + h / 2, 0, 0, 1, V);
  const id = (o.bid ??= ++boxN),
    e = BOXES.get(id),
    m = M0[0];
  let same = e && e.m === m && e.V.length === V.length;
  if (same) {
    let d = 0;
    for (let i = 0; i < V.length; i++) {
      const q = Math.abs(V[i] - e.V[i]);
      if (q > d) d = q;
    }
    same =
      d <= [34, 20, 13][LV] ||
      boxF >= [1, 2, 3][LV] ||
      (d < [130, 90, 60][LV] && Math.abs(tick - e.at) < [0.8, 0.45, 0.22][LV]);
  } // firelight flickers: a wall catches up a few times a second, not every frame
  const l = iso(x, y + h),
    k = iso(x, y);
  if (same) {
    BOXES.delete(id);
    BOXES.set(id, e);
  } else {
    if (boxF >= 4) return paintBox(o, need_);
    boxF++;
    if (e) BOXES.delete(id);
    else if (BOXES.size >= (lowQ ? 90 : 130)) {
      const f = BOXES.keys().next().value;
      BPOOL.push(BOXES.get(f).c);
      BOXES.delete(f);
    }
    const c = e?.c || BPOOL.pop() || document.createElement('canvas'),
      W0 = (w + h) * K + 4,
      up_ = LV && roofBits(o) ? RTOP : 0,
      H0 = ((w + h) * K) / 2 + z * ZS + 4 + up_;
    const oX = X,
      oM = M0;
    X = fresh(c, Math.ceil(W0 * m), Math.ceil(H0 * m));
    M0 = [m, (2 - l[0]) * m, (2 + z * ZS + up_ - k[1]) * m];
    X.setTransform(1, 0, 0, 1, 0, 0);
    try {
      paintBox(o, need_);
    } finally {
      X = oX;
      M0 = oM;
    }
    BOXES.set(id, { c, V, m, at: tick, up_ });
  }
  blit(BOXES.get(id).c, l[0] - 2, k[1] - z * ZS - 2 - (BOXES.get(id).up_ || 0));
}
function paintBox(o, need_) {
  const { x, y, w, h, z } = o,
    f = o.s.fa ?? 1,
    m = M0[0],
    a = iso(x, y + h, z),
    b = iso(x + w, y + h, z);
  const ghost = f < 0.97;
  const face = (c, p, len, kx, side, lx, ly, dx, dy, gf) => {
    X.setTransform(m * kx, ((m * K) / 2) * side, 0, m * ZS, M0[1] + p[0] * m, M0[2] + p[1] * m);
    X.globalAlpha = f;
    const lr = ghost ? 0 : lightRow(lx, ly, dx, dy, len);
    if (lr && lr.length) X.drawImage(dyed(c.c, ...lr), 0, 0, len + 0.6, z);
    else X.drawImage(c.c, 0, 0, len + 0.6, z);
    if (gf) {
      X.drawImage(lr && lr.length ? grafDyed(gf.i, ...lr) : grafTile(gf.i), gf.x, gf.y, gf.w, gf.h);
    }
    if (ghost) {
      X.fillStyle = `rgba(8,7,8,${0.9 * f})`;
      X.fillRect(0, 0, len, z);
    } else if (!(lr && lr.length)) {
      // one light level for the whole wall; a row of them is already in the picture
      X.globalCompositeOperation = 'multiply';
      X.fillStyle = lr;
      X.fillRect(0, 0, len + 0.6, z);
      X.globalCompositeOperation = 'source-over';
    }
    if (need_ > 0.3 && c.glow.length) {
      X.globalAlpha = need_ * 0.85 * f;
      for (const q of c.glow) {
        X.drawImage(PANE, q[0], q[1], q[2], q[3]);
      }
    }
    X.globalAlpha = 1;
  };
  if (o.ey) face(facade(o.k, o.v, w, z, 0, o.base, o.col, o), a, w, K, 1, x, y + h + 15, 1, 0, grafOn(o, 0, w, z));
  if (o.ex)
    face(facade(o.k, o.v, h, z, 1, o.base, o.col, o), b, h, K, -1, x + w + 15, y + h, 0, -1, grafOn(o, 1, h, z));
  if (f < 0.03) return;
  flat(z);
  X.globalAlpha = f;
  if (ghost) X.drawImage(roof(o), x, y, w + 0.5, h + 0.5);
  else {
    const A = o.k === 'wall' ? lit(x + w / 2, y + h / 2).map(v => v * 255) : AMBN;
    X.drawImage(dyed(roof(o), ...A), x, y, w + 0.5, h + 0.5);
  }
  X.globalAlpha = 1;
  upright();
  if (LV && !ghost && roofBits(o)) drawBits(o, z);
  if (o.sty === 'spire' && !ghost) {
    const L = AMBN.map(v => v / 255),
      p = iso(x + w / 2, y + h / 2, z + 74),
      A = iso(x, y + h, z),
      B = iso(x + w, y + h, z),
      C = iso(x + w, y, z);
    for (const [a, b, k] of [
      [A, B, 1],
      [B, C, 0.62]
    ]) {
      X.fillStyle = tint('#4f6d60', L, k);
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.lineTo(...p);
      X.fill();
    }
    X.strokeStyle = tint('#a8a294', L);
    X.lineWidth = 2;
    X.beginPath();
    X.moveTo(p[0], p[1] + 2);
    X.lineTo(p[0], p[1] - 16);
    X.moveTo(p[0] - 5, p[1] - 10);
    X.lineTo(p[0] + 5, p[1] - 10);
    X.stroke();
  }
}
function drawGas(o) {
  // the round brick gasholder house
  const cx = o.x + o.w / 2,
    cy = o.y + o.h / 2,
    r = (o.w / 2) * K * 1.32,
    h = r * 0.5,
    p = iso(cx, cy),
    t = p[1] - o.z * ZS,
    f = o.s.fa ?? 1,
    A = lit(o.x + o.w * 0.2, o.y + o.h + 24),
    B = lit(o.x + o.w + 24, o.y + o.h * 0.3),
    g = X.createLinearGradient(p[0] - r, 0, p[0] + r, 0);
  g.addColorStop(0, tint('#7c4537', A, 0.75));
  g.addColorStop(0.35, tint('#8a4f3f', A, 1.15));
  g.addColorStop(1, tint('#5a3029', B, 0.6));
  X.globalAlpha = f;
  X.fillStyle = g;
  X.beginPath();
  X.moveTo(p[0] - r, t);
  X.lineTo(p[0] - r, p[1]);
  X.ellipse(p[0], p[1], r, h, 0, 3.1416, 0, true);
  X.lineTo(p[0] + r, t);
  X.closePath();
  X.fill();
  X.strokeStyle = tint('#2b1814', A);
  X.lineWidth = 0.7;
  for (let y = 5; y < o.z; y += 6) {
    X.beginPath();
    X.ellipse(p[0], p[1] - y, r, h, 0, 0.05, 3.09);
    X.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const a = 0.22 + i * 0.337,
      x = p[0] + Math.cos(a) * r * 0.985,
      y = p[1] + Math.sin(a) * h - 20,
      w = 7 * Math.sin(a) + 1.5;
    X.fillStyle = tint('#17151a', A);
    X.beginPath();
    X.moveTo(x - w, y);
    X.lineTo(x - w, y - 30);
    X.quadraticCurveTo(x, y - 40, x + w, y - 30);
    X.lineTo(x + w, y);
    X.fill();
  }
  const D = AMBN.map(v => v / 255),
    q = X.createLinearGradient(p[0] - r, t - 50, p[0] + r, t);
  q.addColorStop(0, tint('#6b6d70', D, 1.2));
  q.addColorStop(1, tint('#2f3134', D, 0.8));
  X.fillStyle = q;
  X.beginPath();
  X.ellipse(p[0], t, r + 4, h + 2, 0, 0, 3.1416);
  X.bezierCurveTo(p[0] - r * 0.8, t - r * 0.62, p[0] + r * 0.8, t - r * 0.62, p[0] + r + 4, t);
  X.fill();
  X.strokeStyle = tint('#1f2022', D);
  X.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * 3.1416;
    X.beginPath();
    X.moveTo(p[0] + Math.cos(a) * r, t + Math.sin(a) * h);
    X.quadraticCurveTo(p[0] + Math.cos(a) * r * 0.7, t - r * 0.3, p[0], t - r * 0.47);
    X.stroke();
  }
  X.fillStyle = tint('#4a4240', D);
  X.fillRect(p[0] - 11, t - r * 0.47 - 16, 22, 18);
  X.fillStyle = tint('#6b6d70', D);
  X.beginPath();
  X.moveTo(p[0] - 15, t - r * 0.47 - 15);
  X.lineTo(p[0], t - r * 0.47 - 32);
  X.lineTo(p[0] + 15, t - r * 0.47 - 15);
  X.fill();
  X.globalAlpha = 1;
}
function prism(x, y, w, h, z0, z1, col, L) {
  const p = (a, b, c) => iso(a, b, c),
    poly = (P, k) => {
      X.beginPath();
      P.forEach((q, i) => (i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])));
      X.closePath();
      if (k.length) {
        const [a, b, u, v] = k,
          g = X.createLinearGradient(u[0], u[1], v[0], v[1]);
        g.addColorStop(0, tint(col, L, a));
        g.addColorStop(1, tint(col, L, b));
        X.fillStyle = g;
      } else X.fillStyle = tint(col, L, k);
      X.fill();
    },
    A = p(x, y + h, z1),
    B = p(x + w, y + h, z1),
    C = p(x + w, y, z1),
    D = p(x, y, z1),
    A0 = p(x, y + h, z0),
    B0 = p(x + w, y + h, z0),
    C0 = p(x + w, y, z0),
    big = (z1 - z0) * (w + h) > 90;
  poly([A0, B0, B, A], big ? [0.92, 0.56, [A[0], A[1]], [A[0] + (B0[0] - A[0]) * 0.35, B0[1]]] : 0.78);
  poly([C0, B0, B, C], big ? [0.54, 0.3, [B[0], B[1]], [B[0], B0[1]]] : 0.44);
  poly([D, C, B, A], w * h > 60 ? [1.2, 0.94, A, C] : 1.12);
  if (big && z1 - z0 > 9) {
    const c = rgbOf(col);
    if (c[0] - c[2] > 30 && c[0] > c[1]) {
      X.lineCap = 'butt';
      X.lineWidth = 0.7;
      X.beginPath();
      for (let z = z0 + 6; z < z1 - 3; z += 6) {
        const a = p(x, y + h, z),
          b = p(x + w, y + h, z),
          d = p(x + w, y, z);
        X.moveTo(a[0], a[1]);
        X.lineTo(b[0], b[1]);
        X.lineTo(d[0], d[1]);
      }
      if (w * h > 160) {
        const al = w >= h;
        for (let i = 7; i < (al ? h : w) - 3; i += 7) {
          const a = al ? p(x, y + i, z1) : p(x + i, y, z1),
            b = al ? p(x + w, y + i, z1) : p(x + i, y + h, z1);
          X.moveTo(a[0], a[1]);
          X.lineTo(b[0], b[1]);
        }
      }
      X.strokeStyle = tint(col, L, 0.3);
      X.stroke();
    }
  } // boards
  X.lineCap = 'butt';
  X.strokeStyle = tint(col, L, 1.42);
  X.lineWidth = 0.7;
  X.beginPath();
  X.moveTo(A[0], A[1]);
  X.lineTo(B[0], B[1]);
  X.lineTo(C[0], C[1]);
  X.stroke();
  X.strokeStyle = tint(col, L, 0.28);
  X.lineWidth = 0.6;
  X.beginPath();
  X.moveTo(A[0], A[1]);
  X.lineTo(A0[0], A0[1]);
  X.lineTo(B0[0], B0[1]);
  X.lineTo(C0[0], C0[1]);
  X.stroke();
}
const TREES = [1, 2, 3, 4].map(n =>
  patina(
    paint(120, 150, 1.6, g =>
      growTree(g, seeded(n * 4001), 60, 146, 42, 10, ['#1f1a18', '#3b332e', '#574c43', '#75685a'], 5)
    ),
    { e: 0.7, n: 0.8, d: 1, s: 0.6 }
  )
);
const TREEB = new Map(),
  SIZED = lru(48);
function snugOf(s) {
  // the part of a tree picture with tree in it
  let B = TREEB.get(s);
  if (B) return B;
  const k = 0.25,
    w = Math.ceil(s.width * k),
    h = Math.ceil(s.height * k);
  if (TC.width < w || TC.height < h) {
    TC.width = Math.max(TC.width, w);
    TC.height = Math.max(TC.height, h);
  }
  TCG.setTransform(1, 0, 0, 1, 0, 0);
  TCG.globalAlpha = 1;
  TCG.globalCompositeOperation = 'source-over';
  TCG.clearRect(0, 0, w, h);
  TCG.drawImage(s, 0, 0, w, h);
  const d = TCG.getImageData(0, 0, w, h).data;
  let x0 = w,
    x1 = 0,
    y0 = h,
    y1 = 0;
  for (let y = 0, i = 3; y < h; y++)
    for (let x = 0; x < w; x++, i += 4)
      if (d[i] > 3) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  B = [Math.max(0, x0 - 1) / k, Math.max(0, y0 - 1) / k, Math.min(w, x1 + 2) / k, Math.min(h, y1 + 2) / k];
  TREEB.set(s, B);
  return B;
}
function treeAt(s, tag, q, px, py, W0, H0, foot) {
  // s: the picture, W0 x H0: how big it stands, foot: how far down the picture the ground is
  const z = M0[0],
    n = Math.round(W0 / 8) * 8,
    r = n / W0,
    hh = H0 * r,
    B = snugOf(s),
    fx = n / s.width,
    fy = hh / s.height,
    c = SIZED(tag + q + '|' + n + '|' + z.toFixed(3), () => {
      const w = Math.max(1, Math.ceil((B[2] - B[0]) * fx * z)),
        h = Math.max(1, Math.ceil((B[3] - B[1]) * fy * z)),
        o = document.createElement('canvas');
      o.width = w;
      o.height = h;
      const g = o.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(s, B[0], B[1], B[2] - B[0], B[3] - B[1], 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = `rgba(7,6,8,${1 - q / 6})`;
      g.fillRect(0, 0, w, h);
      return o;
    });
  blit(c, px - n / 2 + B[0] * fx, py - hh * foot + B[1] * fy);
}
function drawLow(o) {
  if (o.k === 'tree') return drawLow0(o);
  const { x, y, w, h, s } = o,
    e = o.k === 'mon' ? 84 : 0,
    u = (w + h + e) * K,
    z = s.pr === 'tower' ? 130 : s.pr === 'appr' ? 78 : s.pr ? Math.max(48, s.z + 10) : e ? 236 : 48;
  s.n ??= ++stN;
  still(
    's' + s.n + ((s.pr === 'shelf' && G.shelf?.[s.sid] !== undefined) || (o.k === 'car' && carOpen(s)) ? 'd' : ''),
    x + w / 2,
    y + h / 2,
    u / 2 + 16,
    u / 4 + z + 8,
    u / 4 + 18,
    () => drawLow0(o)
  );
}
function drawLow0(o) {
  const { x, y, w, h, s } = o,
    L = lit(x + w / 2, y + h + 8).map(v => v * 1.1 + 0.03);
  if (o.k === 'tree') {
    const p = iso(x + 8, y + 8),
      q = clamp(Math.round((L[0] + L[1] + L[2]) * 2.3), 1, 6),
      i = Math.floor(s.s * 4) % 4,
      k = 0.8 + s.s * 0.4,
      f = s.fa ?? 1;
    X.globalAlpha = f;
    treeAt(TREES[i], 'g' + i + '|', q, p[0], p[1], 120 * k, 150 * k, 146 / 150);
    X.globalAlpha = 1;
    return;
  }
  if (o.k === 'pr') return drawProp(o, L);
  if (o.k === 'mon') {
    const c = '#a8a193';
    prism(x - 40, y - 40, w + 80, h + 80, 0, 4, '#7d776c', L);
    prism(x - 28, y - 28, w + 56, h + 56, 4, 9, '#8d877b', L);
    prism(x - 16, y - 16, w + 32, h + 32, 9, 16, '#978f83', L);
    prism(x - 7, y - 7, w + 14, h + 14, 16, 44, c, L);
    prism(x - 10, y - 10, w + 20, h + 20, 44, 48, '#8d877b', L);
    prism(x + 2, y + 2, w - 4, h - 4, 48, 74, c, L);
    prism(x + 6, y + 6, w - 12, h - 12, 74, 178, '#b3ab9b', L);
    for (const z of [98, 124, 150]) prism(x + 4.5, y + 4.5, w - 9, h - 9, z, z + 3, '#8d877b', L);
    prism(x + 2, y + 2, w - 4, h - 4, 178, 185, '#8d877b', L);
    const br = '#5f8073',
      p = iso(x + w / 2, y + h / 2, 185),
      ln_ = (a, b, q, d, e_) => {
        X.strokeStyle = tint(br, L);
        X.lineWidth = e_;
        X.lineCap = 'round';
        X.beginPath();
        X.moveTo(p[0] + a, p[1] + b);
        X.lineTo(p[0] + q, p[1] + d);
        X.stroke();
      };
    X.fillStyle = tint(br, L, 0.8);
    X.beginPath();
    X.moveTo(p[0] - 7, p[1]);
    X.quadraticCurveTo(p[0] - 5, p[1] - 14, p[0] - 4, p[1] - 21);
    X.lineTo(p[0] + 4, p[1] - 21);
    X.quadraticCurveTo(p[0] + 6, p[1] - 12, p[0] + 8, p[1]);
    X.fill();
    ln_(2, -19, 10, -29, 3);
    ln_(10, -29, 17, -32, 2);
    ln_(-3, -19, -9, -12, 3);
    ln_(-9, -12, -9, -2, 1.6);
    X.fillStyle = tint(br, L, 1.1);
    X.beginPath();
    X.arc(p[0], p[1] - 25, 4, 0, 7);
    X.fill();
    for (const [a, b] of [
      [-30, w + 22],
      [w + 22, -30],
      [w + 22, w + 22]
    ]) {
      const q = iso(x + a, y + b, 9);
      X.fillStyle = tint('#4c6a5e', L);
      X.beginPath();
      X.ellipse(q[0], q[1] - 7, 5, 9, 0, 0, 7);
      X.fill();
      X.beginPath();
      X.arc(q[0], q[1] - 18, 3.4, 0, 7);
      X.fill();
    }
    return;
  }
  if (o.k === 'cv') {
    drawCover(o, L);
    return;
  }
  if (o.k === 'grave') {
    const v = Math.floor(x * 3 + y) % 4,
      c = ['#89867a', '#77786f', '#94897a', '#6f7a70'][v],
      z = 19 + (x % 7);
    prism(x, y, w, 8, 0, 3, '#5a5850', L);
    if (v === 1) {
      prism(x + 7, y + 1, 10, 6, 3, 38, c, L);
      prism(x + 5, y, 14, 8, 38, 41, c, L);
      return;
    }
    prism(x + 3, y + 1, w - 6, 5, 3, z, c, L);
    const p = iso(x + w / 2, y + 6, z);
    X.fillStyle = tint(c, L, 0.82);
    X.beginPath();
    X.ellipse(p[0], p[1] + 1, 8, 5.5, 0.46, 3.14, 6.28);
    X.fill();
    X.strokeStyle = tint('#2f2f2a', L);
    X.lineWidth = 0.8;
    for (const u of [8, 12]) {
      const a = iso(x + 7, y + 6.5, u),
        b = iso(x + w - 8, y + 6.5, u);
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.stroke();
    }
    return;
  }
  if (o.k === 'low') {
    prism(x, y, w, h, 0, 15, '#6b4d33', L);
    prism(x - 1, y - 1, w + 2, h + 2, 15, 17.5, '#8a6643', L);
    const v = Math.floor(x + y) % 3;
    prism(x + 8, y + 5, 12, 9, 17.5, 25, ['#66705a', '#7d4c36', '#8b8169'][v], L);
    prism(x + 26, y + 6, 7, 6, 17.5, 22 + v * 3, '#9a9385', L);
    prism(x + w - 18, y + 4, 9, 8, 17.5, 21, '#4e5a5c', L);
    return;
  }
  const c = ['#6d7a7b', '#84473a', '#97907f', '#46535a'][Math.floor(s.car * 4)],
    rust = '#5c3a2a',
    wheel = (a, b) => {
      const p = iso(a, b, 5);
      X.fillStyle = tint('#1c191a', L);
      X.beginPath();
      X.ellipse(p[0], p[1], 4.6, 5.8, 0.4, 0, 7);
      X.fill();
      X.fillStyle = tint('#7d7771', L);
      X.beginPath();
      X.ellipse(p[0], p[1], 2, 2.6, 0.4, 0, 7);
      X.fill();
    };
  prism(x, y, w, h, 4, 15, c, L);
  prism(x + 2, y + h - 0.5, w * 0.3, 0.6, 5, 9, rust, L);
  const op = carOpen(s);
  if (op) drawCarOpen(x, y, w, h, s, c, L, 1);
  prism(x + 14, y + 3, 28, h - 6, 15, 25, '#20282b', L);
  prism(x + 15, y + 3, 26, h - 6, 24.5, 26, c, L);
  prism(x + w - 0.4, y + 3, 0.6, 5, 9, 12, '#cfc5a8', L);
  prism(x + w - 0.4, y + h - 8, 0.6, 5, 9, 12, '#cfc5a8', L);
  wheel(x + 11, y + h);
  wheel(x + w - 12, y + h);
  if (op) drawCarOpen(x, y, w, h, s, c, L, 0);
}

const flatQuad = (P, c, L, k = 1) => {
  X.fillStyle = tint(c, L, k);
  X.beginPath();
  P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
  X.closePath();
  X.fill();
};
function drawProp(o, L) {
  // furniture, stairs, tents, towers
  const { x, y, w, h, s } = o,
    z = s.z,
    P = (a, b, c) => iso(x + a, y + b, c);
  if (s.pr === 'shelf') {
    const v = w > h,
      done = G.shelf?.[s.sid] !== undefined,
      wood = '#5d4530';
    prism(x, y, w, h, 0, z, '#3a2b20', L);
    {
      const e = v
          ? [
              [w + 0.3, 0],
              [w + 0.3, h]
            ]
          : [
              [w, h + 0.3],
              [0, h + 0.3]
            ],
        q = (k, u) => P(e[0][0] + (e[1][0] - e[0][0]) * k, e[0][1] + (e[1][1] - e[0][1]) * k, u);
      flatQuad([q(0, 0), q(1, 0), q(1, z), q(0, z)], wood, L, v ? 1.05 : 0.92);
      flatQuad([q(0.16, 4), q(0.84, 4), q(0.84, z - 4), q(0.16, z - 4)], '#49351f', L, v ? 1 : 0.86);
    }
    for (const q of [3, 16, 29]) {
      if (!v) {
        flatQuad(
          [P(w + 0.3, 2, q), P(w + 0.3, h - 2, q), P(w + 0.3, h - 2, q + 11), P(w + 0.3, 2, q + 11)],
          '#120c0a',
          L
        );
        flatQuad([P(w + 0.6, 0, q - 2.5), P(w + 0.6, h, q - 2.5), P(w + 0.6, h, q), P(w + 0.6, 0, q)], wood, L, 1.1);
      } else {
        flatQuad(
          [P(2, h + 0.3, q), P(w - 2, h + 0.3, q), P(w - 2, h + 0.3, q + 11), P(2, h + 0.3, q + 11)],
          '#120c0a',
          L
        );
        flatQuad([P(0, h + 0.6, q - 2.5), P(w, h + 0.6, q - 2.5), P(w, h + 0.6, q), P(0, h + 0.6, q)], wood, L, 1.25);
      }
      for (let i = 0; i < 6; i++) {
        const e = (s.sid * 7 + i * 5 + q) % 11;
        if (done ? e > 1 : e > 7) continue;
        const a = 5 + i * 6.6,
          t = 5 + e * 0.8,
          c = ['#7a3a2c', '#8f8566', '#3f5a5a', '#9c7a3c', '#6a6d70', '#5a4a6a'][(e + i) % 6];
        v
          ? flatQuad(
              [P(a, h + 0.7, q), P(a + 5, h + 0.7, q), P(a + 5, h + 0.7, q + t), P(a, h + 0.7, q + t)],
              c,
              L,
              1.15
            )
          : flatQuad(
              [P(w + 0.7, a, q), P(w + 0.7, a + 5, q), P(w + 0.7, a + 5, q + t), P(w + 0.7, a, q + t)],
              c,
              L,
              0.9
            );
      }
    }
    return;
  }
  if (s.pr === 'bed') {
    prism(x, y, w, h, 0, 8, '#4c3a2c', L);
    prism(x + 1, y + 1, w - 2, h - 2, 8, 13, '#8d846f', L);
    prism(x + 1, y + 22, w - 2, h - 24, 13, 15, ['#5a4a3a', '#4b5a58', '#6a3f36'][Math.floor(x) % 3], L);
    prism(x + 5, y + 3, w - 10, 12, 13, 17, '#cfc7b3', L);
    return;
  }
  if (s.pr === 'table' || s.pr === 'bench') {
    const c = s.pr === 'bench' ? '#6b4c30' : '#75563a';
    for (const [a, b] of [
      [2, 2],
      [w - 6, 2],
      [2, h - 6],
      [w - 6, h - 6]
    ])
      prism(x + a, y + b, 4, 4, 0, z - 4, '#4b3526', L);
    prism(x, y, w, h, z - 4, z, c, L);
    prism(x + 6, y + 6, 11, 8, z, z + 6, '#8b8169', L);
    prism(x + w - 18, y + 7, 9, 9, z, z + 9, s.pr === 'bench' ? '#5a5d5f' : '#7d4c36', L);
    prism(x + w * 0.45, y + h - 11, 12, 6, z, z + 2, '#d6c9a6', L);
    return;
  }
  if (s.pr === 'drum') {
    const p = iso(x + w / 2, y + h / 2),
      c = ['#5b3a2c', '#3f5458', '#6a6040'][Math.floor(x + y) % 3],
      g = X.createLinearGradient(p[0] - 11, 0, p[0] + 11, 0);
    g.addColorStop(0, tint(c, L, 1.25));
    g.addColorStop(1, tint(c, L, 0.5));
    X.fillStyle = g;
    X.beginPath();
    X.ellipse(p[0], p[1], 11, 6, 0, 0, 3.15);
    X.lineTo(p[0] - 11, p[1] - z);
    X.lineTo(p[0] + 11, p[1] - z);
    X.lineTo(p[0] + 11, p[1]);
    X.fill();
    X.strokeStyle = tint('#1f1512', L);
    X.lineWidth = 1.2;
    for (const q of [8, 16]) {
      X.beginPath();
      X.ellipse(p[0], p[1] - q, 11, 6, 0, 0, 3.15);
      X.stroke();
    }
    X.fillStyle = tint(c, L, 1.4);
    X.beginPath();
    X.ellipse(p[0], p[1] - z, 11, 6, 0, 0, 7);
    X.fill();
    X.stroke();
    return;
  }
  if (s.pr === 'lock') {
    for (let i = 0; i < 2; i++) prism(x + i * 20, y, 19, h, 0, z, '#55605e', L);
    return;
  }
  if (s.pr === 'seat') {
    prism(x + 3, y + 3, 5, h - 6, 0, 9, '#55514b', L);
    prism(x + w - 8, y + 3, 5, h - 6, 0, 9, '#55514b', L);
    prism(x, y, w, h, 9, 13, '#6a5238', L);
    return;
  }
  if (s.pr === 'pile') {
    prism(x, y, w, h, 0, 14, '#54604e', L);
    prism(x + 4, y + 3, w - 16, h - 6, 14, 26, '#6a5a3e', L);
    prism(x + w - 11, y + 5, 9, 12, 14, 21, '#7a6a48', L);
    return;
  }
  if (s.pr === 'tent') {
    const c = '#6b6a50',
      a = [P(0, h, 0), P(w, h, 0), P(w, h / 2, z), P(0, h / 2, z)],
      b = [P(w, 0, 0), P(w, h, 0), P(w, h / 2, z)];
    flatQuad([P(0, 0, 0), P(w, 0, 0), P(w, h / 2, z), P(0, h / 2, z)], c, L, 0.7);
    flatQuad(a, c, L, 1.05);
    flatQuad(b, c, L, 0.55);
    flatQuad([P(w + 0.5, h * 0.33, 0), P(w + 0.5, h * 0.67, 0), P(w + 0.5, h / 2, z * 0.82)], '#0d0a0a', L);
    X.strokeStyle = tint('#2f2c20', L);
    X.lineWidth = 1.3;
    for (const t of [0.25, 0.5, 0.75]) {
      X.beginPath();
      X.moveTo(...P(w * t, h, 0));
      X.lineTo(...P(w * t, h / 2, z));
      X.stroke();
    }
    const q = [
      P(w * 0.3, h * 0.8, z * 0.4),
      P(w * 0.5, h * 0.8, z * 0.4),
      P(w * 0.5, h * 0.62, z * 0.75),
      P(w * 0.3, h * 0.62, z * 0.75)
    ];
    flatQuad(q, s.col, L, 0.8);
    return;
  }
  if (s.pr === 'tower') {
    const c = '#5d4530';
    X.lineCap = 'round';
    const leg = (a, b) => {
        X.strokeStyle = tint('#2b1f16', L);
        X.lineWidth = 5;
        X.beginPath();
        X.moveTo(...P(a, b, 0));
        X.lineTo(...P(a * 0.9 + w * 0.05, b * 0.9 + h * 0.05, 78));
        X.stroke();
        X.strokeStyle = tint(c, L, 1.2);
        X.lineWidth = 3;
        X.stroke();
      },
      br = (a, b, d, e) => {
        X.strokeStyle = tint(c, L);
        X.lineWidth = 2;
        for (const [u, v] of [
          [8, 40],
          [40, 74]
        ]) {
          X.beginPath();
          X.moveTo(...P(a, b, u));
          X.lineTo(...P(d, e, v));
          X.moveTo(...P(d, e, u));
          X.lineTo(...P(a, b, v));
          X.stroke();
        }
      };
    leg(0, 0);
    leg(w, 0);
    leg(0, h);
    br(0, h, w, h);
    br(w, h, w, 0);
    leg(w, h);
    prism(x - 5, y - 5, w + 10, h + 10, 78, 82, '#6a4c33', L);
    prism(x - 5, y + h + 1, w + 10, 4, 82, 97, s.col, L);
    prism(x + w + 1, y - 5, 4, h + 10, 82, 97, s.col, L);
    for (const [a, b] of [
      [-3, h + 1],
      [w + 1, h + 1],
      [w + 1, -3]
    ])
      prism(x + a, y + b, 3, 3, 97, 118, '#4b3526', L);
    prism(x - 9, y - 9, w + 18, h + 18, 118, 123, '#5a5049', L);
    return;
  }
  if (s.pr === 'appr') {
    // the granite stair up to the campus
    const c = '#9a9488';
    for (let i = 0; i < 8; i++)
      prism(x + 0 + i * 22, y + 14, w - i * 22, h - 28, i * 7, i * 7 + 7, i % 2 ? c : '#a39c8f', L);
    for (const q of [0, h - 14])
      for (let i = 0; i < 4; i++) prism(x + i * 48, y + q, 48, 14, 0, 16 + i * 15, '#857f74', L);
    for (const q of [0, h - 14]) {
      prism(x - 2, y + q - 2, 18, 18, 0, 34, '#8d877b', L);
      const p = iso(x + 7, y + q + 7, 40);
      X.fillStyle = tint('#a8a193', L);
      X.beginPath();
      X.arc(p[0], p[1], 6.5, 0, 7);
      X.fill();
    }
    return;
  }
  prism(x, y, w, h, 0, z || 15, '#6b4d33', L);
}

/* ---------- blood, brass and smoke ---------- */
const SPLAT = {};
function splat(col) {
  return (SPLAT[col] ??= [1, 2, 3, 4, 5, 6].map(n =>
    paint(80, 80, 1, g => {
      const r = seeded(n * 773);
      g.fillStyle = col;
      const blob = (x, y, s) => {
        g.beginPath();
        for (let a = 0; a < 6.3; a += 0.5)
          g.lineTo(x + Math.cos(a) * s * (0.75 + r() * 0.5), y + Math.sin(a) * s * (0.75 + r() * 0.5));
        g.fill();
      };
      blob(38, 40, 13);
      for (let i = 0; i < 15; i++) {
        const a = r() * 6.3,
          d = 14 + r() * 23;
        blob(40 + Math.cos(a) * d, 40 + Math.sin(a) * d, 1 + r() * 3.5);
        if (r() < 0.4) {
          g.lineWidth = 1 + r() * 2;
          g.strokeStyle = col;
          g.beginPath();
          g.moveTo(40, 40);
          g.lineTo(40 + Math.cos(a) * d, 40 + Math.sin(a) * d);
          g.stroke();
        }
      }
      g.fillStyle = '#ffffff12';
      g.beginPath();
      g.ellipse(34, 35, 6, 3, 0.5, 0, 7);
      g.fill();
    })
  ));
}
let decals = [],
  drops = [],
  scr = [],
  kick = [0, 0],
  slowT = 0,
  hitv = null,
  bloodyFeet = 0,
  stepD = 0;
const HUE = e =>
  e.man
    ? '#5e0d0b'
    : {
        fitter: '#7d6846',
        toll: '#3a2a18',
        gullet: '#2f3a1c',
        crab: '#1b2326',
        spindle: '#6b5a48',
        stoker: '#26140c',
        vacant: '#4d2f86',
        orb: '#2c4f86'
      }[e.k] || '#4a1512';
const decal = (x, y, s, c, a = R(0, 6), al = 0.85) => {
  decals.push({ x, y, s, c, a, al, n: RI(0, 5) });
  if (decals.length > 170) decals.shift();
};
function bleedFx(e, dmg, dead) {
  // spray follows the shot out the far side
  const c = HUE(e),
    m = SET.blood ?? 1,
    a = hitv ? Math.atan2(hitv[1], hitv[0]) : R(0, 6),
    n = Math.round((dead ? 22 : 7 + dmg * 0.22) * (m ? 1 : 0.25));
  e.fl = 1;
  if (hitv) {
    const k = planted(e) ? 0 : Math.min(9, dmg * 0.13) * (e.k === 'mule' ? 0.15 : 1);
    e.x += Math.cos(a) * k;
    e.y += Math.sin(a) * k;
    collide(e, e.r);
    e.stag = 0.22;
  }
  for (let i = 0; i < n; i++) {
    const q = i % 5 === 0 ? a + 3.14 + R(-0.5, 0.5) : a + R(-0.42, 0.42),
      v = R(40, 260) * (dead ? 1.25 : 1);
    drops.push({
      x: e.x,
      y: e.y,
      z: R(24, 42),
      vx: Math.cos(q) * v,
      vy: Math.sin(q) * v,
      vz: R(-10, 95),
      c,
      s: R(1, 3.2)
    });
  }
  if (m) {
    fx.push({
      t: 'mi',
      x: e.x + Math.cos(a) * 8,
      y: e.y + Math.sin(a) * 8,
      z: 34,
      l: 0.4,
      c,
      s: 9 + Math.min(16, dmg * 0.2)
    });
    if (dmg > 14) decal(e.x + Math.cos(a) * R(18, 44), e.y + Math.sin(a) * R(18, 44), R(0.35, 0.7), c, a, 0.75);
  }
  if (hyp(e.x - G.x, e.y - G.y) < 600) sfx(dead ? 'meat' : 'thud', 0.8);
}
function goreTick(dt) {
  for (const d of drops) {
    d.vz -= 330 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.z += d.vz * dt;
    if (blockedAt(d.x, d.y)) {
      d.vx = d.vy = 0;
    }
    if (d.z <= 0) {
      d.dead = 1;
      if (d.brass) {
        if (d.b++ < 2) {
          d.dead = 0;
          d.z = 0.1;
          d.vz = R(25, 50);
          d.vx *= 0.5;
          d.vy *= 0.5;
          if (d.b === 1) sfx('brass', 0.5);
        } else fx.push({ t: 'cs', x: d.x, y: d.y, l: 25, a: R(0, 6) });
      } else if (rnd() < 0.45) decal(d.x, d.y, R(0.05, 0.16), d.c);
    }
  }
  drops = drops.filter(d => !d.dead);
  if (drops.length > 190) drops.splice(0, 60);
  for (const c of corpses)
    if (!c.bag) {
      c.age = (c.age || 0) + dt;
      c.fall = Math.min(1, c.age * 3.4);
      if (c.age < 0.3 && c.push) {
        c.x += c.push[0] * dt;
        c.y += c.push[1] * dt;
        collide(c, 8);
      }
    }
  for (const s of scr) s.l -= dt;
  scr = scr.filter(s => s.l > 0);
  kick[0] *= 0.8;
  kick[1] *= 0.8;
  for (const e of ents) if (e.fl > 0) e.fl = Math.max(0, e.fl - dt * 5);
  stepD += moving * dt;
  if (stepD > 24) {
    stepD = 0;
    if (corpses.some(c => !c.bag && c.age > 2 && hyp(c.x - G.x, c.y - G.y) < 26)) bloodyFeet = 9;
    if (bloodyFeet-- > 0) {
      const q = bloodyFeet % 2 ? 4 : -4;
      decal(G.x - Math.sin(G.ang) * q, G.y + Math.cos(G.ang) * q, 0.09, '#5e0d0b', G.ang, bloodyFeet / 11);
    }
    sfx('step', 0.35 + moving / 700);
  }
}

/* ---------- things that stand ---------- */
function drawFixture(l) {
  if (l.k === 'glow') return;
  const { x, y } = l,
    L = lit(x, y + 10).map(v => v + 0.05);
  if (l.k === 'fire') {
    const p = iso(x, y);
    still('br' + x + ',' + y, x, y, 16, 34, 12, () => {
      const L = lit(x, y + 10).map(v => v + 0.05);
      X.fillStyle = tint('#5b3525', L);
      X.beginPath();
      X.ellipse(p[0], p[1], 10, 5, 0, 0, 3.15);
      X.lineTo(p[0] - 10, p[1] - 22);
      X.lineTo(p[0] + 10, p[1] - 22);
      X.lineTo(p[0] + 10, p[1]);
      X.fill();
      X.strokeStyle = tint('#33201a', L);
      X.lineWidth = 1.5;
      for (const z of [7, 15]) {
        X.beginPath();
        X.ellipse(p[0], p[1] - z, 10, 5, 0, 0, 3.15);
        X.stroke();
      }
      X.fillStyle = '#ff9a3e';
      for (const [a, b, r] of [
        [-5, -6, 2],
        [3, -11, 1.6],
        [6, -4, 1.5]
      ]) {
        X.beginPath();
        X.arc(p[0] + a, p[1] + b, r, 0, 7);
        X.fill();
      }
      X.fillStyle = '#1a0f0b';
      X.beginPath();
      X.ellipse(p[0], p[1] - 22, 10, 5, 0, 0, 7);
      X.fill();
    });
    flames(p[0], p[1] - 19, 21, 34, x);
    X.globalAlpha = 1;
    if (running && rnd() < 0.16 && !masked(l))
      fx.push({ t: 'em', x, y, z: 34, vz: R(28, 60), vx: R(-10, 10), vy: R(-10, 10), l: R(0.6, 1.3) });
  } else if (l.k === 'oil') {
    const p = iso(x, y, 20);
    X.fillStyle = tint('#3b3430', L);
    X.fillRect(p[0] - 4, p[1] - 1, 8, 4);
    X.fillStyle = '#ffd796';
    X.fillRect(p[0] - 3, p[1] - 9, 6, 8);
    X.strokeStyle = tint('#5a504a', L);
    X.lineWidth = 1.2;
    X.strokeRect(p[0] - 3.5, p[1] - 9, 7, 8);
    X.beginPath();
    X.arc(p[0], p[1] - 10, 4, 3.14, 0);
    X.stroke();
  } else
    still('lm' + x + ',' + y + (l.on > 0.5), x, y, 18, 104, 14, () => {
      const L = lit(x, y + 10).map(v => v + 0.05),
        a = iso(x - 6, y - 6),
        t = iso(x - 6, y - 6, 88),
        e = iso(x + 6, y + 6, 90);
      X.lineCap = 'round';
      X.strokeStyle = tint('#2f2c2d', L);
      X.lineWidth = 4;
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...t);
      X.lineTo(...e);
      X.stroke();
      X.strokeStyle = tint('#6b6663', L);
      X.lineWidth = 1;
      X.beginPath();
      X.moveTo(a[0] - 1, a[1]);
      X.lineTo(t[0] - 1, t[1]);
      X.stroke();
      X.fillStyle = tint('#2f2c2d', L);
      X.fillRect(a[0] - 4, a[1] - 8, 8, 9);
      X.fillStyle = l.on > 0.5 ? '#ffe3b4' : '#57504a';
      X.beginPath();
      X.ellipse(e[0], e[1] + 3, 7, 3.5, 0, 0, 7);
      X.fill();
    });
}
function groundSnag(s) {
  const D = SNAGS[s.k],
    r = D.r,
    known = s.show > 0,
    t = tick + s.ph;
  X.save();
  X.translate(s.x, s.y);
  X.lineWidth = 2;
  X.strokeStyle = D.col;
  X.fillStyle = D.col;
  X.globalAlpha = known ? 0.95 : 0.5;
  if (s.k === 'under')
    for (let i = 0; i < 6; i++) {
      const q = r * (1 - ((t * 0.35 + i / 6) % 1));
      X.beginPath();
      X.arc(0, 0, q, i + t, i + t + 4.2);
      X.stroke();
    }
  if (s.k === 'press') {
    const c = ((tick + s.ph) % 2.6) / 2.6;
    X.globalAlpha = 0.12 + c * c * 0.55;
    X.fillStyle = '#0d0708';
    X.beginPath();
    X.arc(0, 0, r * (0.55 + c * 0.45), 0, 7);
    X.fill();
    X.globalAlpha = 0.5;
    X.strokeStyle = '#2b2322';
    for (let i = 0; i < 7; i++) {
      X.beginPath();
      X.moveTo(0, 0);
      X.lineTo(Math.cos(i * 0.9 + s.ph) * r * 0.8, Math.sin(i * 0.9 + s.ph) * r * 0.8);
      X.stroke();
    }
  }
  if (s.k === 'jar') {
    X.globalAlpha *= 0.2;
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.fill();
    X.globalAlpha = 0.6;
    X.stroke();
  }
  if (s.k === 'shift') {
    X.setLineDash([7, 10]);
    X.beginPath();
    X.arc(0, 0, r, t * 0.3, t * 0.3 + 6.28);
    X.stroke();
    X.setLineDash([]);
  }
  if (s.k === 'high') {
    const l = Math.max(0, Math.sin(tick * 0.8 + s.ph));
    X.globalAlpha = 0.22 + l * 0.5;
    X.beginPath();
    X.arc(0, 0, r * (0.62 + 0.38 * l), 0, 7);
    X.fill();
    X.globalAlpha = 0.8;
    X.strokeStyle = '#a5cfc6';
    X.stroke();
  }
  if (s.k === 'loom') {
    X.globalAlpha *= 0.3;
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.stroke();
  }
  if (known) {
    X.globalAlpha = 0.9;
    X.setLineDash([4, 6]);
    X.strokeStyle = '#fff';
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.stroke();
    X.setLineDash([]);
    LBL.push([D.name, s.x, s.y, '', 62]);
  }
  X.restore();
}
function standSnag(s) {
  const D = SNAGS[s.k],
    p = iso(s.x, s.y),
    r = D.r * K,
    t = tick + s.ph,
    k = s.show > 0 ? 1 : 0.6;
  X.lineWidth = 1.2;
  X.strokeStyle = D.col;
  if (s.k === 'jar') {
    const g = X.createLinearGradient(p[0] - r, p[1] - r, p[0] + r, p[1]);
    g.addColorStop(0, 'rgba(226,238,244,.32)');
    g.addColorStop(0.4, 'rgba(180,200,210,.05)');
    g.addColorStop(1, 'rgba(200,220,228,.16)');
    X.fillStyle = g;
    X.beginPath();
    X.arc(p[0], p[1], r * 1.18, 3.14, 0);
    X.ellipse(p[0], p[1], r * 1.18, r * 0.6, 0, 0, 3.14);
    X.fill();
    X.globalAlpha = 0.7 * k;
    X.beginPath();
    X.arc(p[0], p[1], r * 1.02, 3.6, 4.5);
    X.lineWidth = 3;
    X.strokeStyle = '#eef5f7';
    X.stroke();
  }
  if (s.k === 'loom')
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4 + s.ph,
        d = D.r * ((i * 0.37) % 1),
        q = iso(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d),
        a2 = a + 2.2,
        w = iso(s.x + Math.cos(a2) * D.r * 0.9, s.y + Math.sin(a2) * D.r * 0.9, 12 + (i % 4) * 7);
      X.globalAlpha = k * (0.25 + 0.5 * Math.max(0, Math.sin(t * 2.2 + i)));
      X.beginPath();
      X.moveTo(q[0], q[1] - 12 - (i % 3) * 8);
      X.lineTo(w[0], w[1]);
      X.stroke();
    }
  if (s.k === 'under' || s.k === 'press') {
    X.fillStyle = s.k === 'press' ? '#a99a90' : '#7a8a8a';
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + t * (s.k === 'under' ? 1.4 : 0.1),
        d = D.r * (0.25 + ((i * 0.31) % 0.6)),
        q = iso(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 8 + Math.sin(t * 1.3 + i) * 8 + (i % 3) * 5);
      X.globalAlpha = 0.7 * k;
      X.fillRect(q[0], q[1], 2.5 + (i % 3), 2);
    }
  }
  if (s.k === 'lamp') {
    const a = iso(s.x, s.y, 74);
    X.globalAlpha = 0.7;
    X.strokeStyle = '#2c2522';
    X.lineWidth = 4;
    X.beginPath();
    X.moveTo(p[0], p[1]);
    X.lineTo(a[0], a[1]);
    X.stroke();
    X.globalAlpha = 1;
    X.fillStyle = '#ffcd7c';
    X.beginPath();
    X.moveTo(a[0] - 5, a[1]);
    X.lineTo(a[0] + 5, a[1]);
    X.lineTo(a[0] + 7, a[1] - 13);
    X.lineTo(a[0] - 7, a[1] - 13);
    X.fill();
    X.fillStyle = '#2c2522';
    X.fillRect(a[0] - 8, a[1] - 16, 16, 4);
  }
  if (s.dr && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound) {
    const y = p[1] - 18 - Math.sin(tick * 2.4) * 4;
    X.globalAlpha = 0.4;
    X.fillStyle = '#d5fff1';
    X.beginPath();
    X.arc(p[0], y, 13 + Math.sin(tick * 5) * 2, 0, 7);
    X.fill();
    X.globalAlpha = 1;
    X.fillStyle = D.col;
    X.strokeStyle = '#fff';
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(p[0], y - 9);
    X.lineTo(p[0] + 7, y);
    X.lineTo(p[0], y + 9);
    X.lineTo(p[0] - 7, y);
    X.closePath();
    X.fill();
    X.stroke();
  }
  X.globalAlpha = 1;
  if (s.k === 'shift' && s.on > 2.2 && s.gx) {
    X.globalAlpha = 0.55;
    person(s.gx, s.gy, {
      ang: G.ang,
      step: tick * 90,
      mv: 1,
      f: G.f,
      suit: G.suit?.k,
      gun: gun()?.k,
      L: [0.7, 0.55, 1.15]
    });
    X.globalAlpha = 1;
  }
}

/* ---------- blood, on the ground and in the air ---------- */
function drawDecals(vis) {
  // one matrix each instead of a save, two transforms and a restore
  if (!decals.length) return;
  const B = X.getTransform();
  for (const d of decals) {
    if (!vis(d.x, d.y, 50)) continue;
    const c = Math.cos(d.a),
      s = Math.sin(d.a),
      r = 40 * d.s;
    X.setTransform(
      B.a * c + B.c * s,
      B.b * c + B.d * s,
      B.c * c - B.a * s,
      B.d * c - B.b * s,
      B.a * d.x + B.c * d.y + B.e,
      B.b * d.x + B.d * d.y + B.f
    );
    X.globalAlpha = d.al;
    X.drawImage(splat(d.c)[d.n], -r, -r, r * 2, r * 2);
  }
  X.setTransform(B);
}
const HAZE = new Map();
function hazeOf(c) {
  let o = HAZE.get(c);
  if (!o)
    HAZE.set(
      c,
      (o = paint(32, 32, 1, g => {
        const q = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        q.addColorStop(0, c);
        q.addColorStop(0.4, c + '88');
        q.addColorStop(1, c + '00');
        g.fillStyle = q;
        g.fillRect(0, 0, 32, 32);
      }))
    );
  return o;
}
const DROPB = new Map(); // drops that share a color and a thickness go down in one stroke
function drawDrops() {
  if (!drops.length) return;
  DROPB.clear();
  for (const d of drops) {
    const L = lit(d.x, d.y),
      lv = Math.round((L[0] + L[1] + L[2]) * 1.4),
      p = iso(d.x, d.y, d.z);
    if (d.brass) {
      X.fillStyle = tint(
        '#e0b566',
        L.map(v => v + 0.3)
      );
      X.fillRect(p[0] - 1.6, p[1] - 0.8, 3.4, 1.8);
      continue;
    }
    const w = d.s < 1.7 ? 1.3 : d.s < 2.5 ? 2.1 : 2.9,
      key = d.c + lv + '|' + w;
    let b = DROPB.get(key);
    if (!b)
      DROPB.set(
        key,
        (b = {
          col: tint(
            d.c === '#5e0d0b' ? '#86100c' : d.c,
            L.map(v => v * 1.1 + 0.12)
          ),
          w,
          P: []
        })
      );
    const q = iso(d.x - d.vx * 0.022, d.y - d.vy * 0.022, d.z - d.vz * 0.022);
    b.P.push(q[0], q[1], p[0], p[1]);
  }
  X.lineCap = 'round';
  for (const { col, w, P } of DROPB.values()) {
    X.strokeStyle = col;
    X.lineWidth = w;
    X.beginPath();
    for (let i = 0; i < P.length; i += 4) {
      X.moveTo(P[i], P[i + 1]);
      X.lineTo(P[i + 2], P[i + 3]);
    }
    X.stroke();
  }
}

/* ---------- the frame ---------- */
let target = null,
  faders = new Set();
const BIN = [];
function covers(o, x, y, sy) {
  if (x + y > o.key + 6) return false;
  const p = iso(x, y),
    l = iso(o.x, o.y + o.h)[0] - 12,
    r = iso(o.x + o.w, o.y)[0] + 12,
    t = iso(o.x, o.y, o.z || 120)[1] - 4,
    b = iso(o.x + o.w, o.y + o.h)[1];
  return p[0] > l && p[0] < r && p[1] > t && p[1] - 50 < b;
}
let GS = document.createElement('canvas'),
  GSX = GS.getContext('2d', { alpha: false }),
  GS2 = document.createElement('canvas'),
  GSX2 = GS2.getContext('2d', { alpha: false });
let GSK = null;
const PAD = 130;
function groundSheet(cx, cy, z, hw, hh) {
  const cx0 = cx,
    cy0 = cy;
  const k = [z, cv.width, cv.height].join();
  const far = GSK && GSK.k === k ? Math.max(Math.abs(cx - GSK.x), Math.abs(cy - GSK.y)) : 1e9;
  if (far > 30) {
    const w = Math.ceil(cv.width + PAD * 2 * z),
      h = Math.ceil(cv.height + PAD * 2 * z),
      oX = X,
      oM = M0;
    let strips = null;
    if (GS.width !== w || GS.height !== h) {
      GS.width = GS2.width = w;
      GS.height = GS2.height = h;
    }
    if (far < PAD) {
      // slide what is already painted, by whole pixels, and paint only the edge that came into view
      const dx = Math.round((cx - GSK.x) * z),
        dy = Math.round((cy - GSK.y) * z);
      GSX2.globalAlpha = 1;
      GSX2.setTransform(1, 0, 0, 1, 0, 0);
      GSX2.drawImage(GS, -dx, -dy);
      [GS, GS2] = [GS2, GS];
      [GSX, GSX2] = [GSX2, GSX];
      cx = GSK.x + dx / z;
      cy = GSK.y + dy / z;
      strips = [];
      if (dx) strips.push([dx > 0 ? w - dx - 1 : 0, 0, Math.abs(dx) + 1, h]);
      if (dy) strips.push([0, dy > 0 ? h - dy - 1 : 0, w, Math.abs(dy) + 1]);
    }
    GSK = { k, x: cx, y: cy };
    X = GSX;
    if (strips) {
      X.save();
      X.setTransform(1, 0, 0, 1, 0, 0);
      X.beginPath();
      for (const q of strips) X.rect(...q);
      X.clip();
    }
    M0 = [z, w / 2 - cx * z, h / 2 - cy * z];
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.globalAlpha = 1;
    X.fillStyle = '#1b3336';
    X.fillRect(0, 0, w, h);
    const vis = (x, y, m = 60) => {
      const p = iso(x, y);
      return Math.abs(p[0] - cx) < hw + PAD + m && Math.abs(p[1] - cy) < hh + PAD + m;
    };
    {
      flat();
      const r0 = Math.max(0, Math.floor((camy - 1500) / CH)),
        r1 = Math.min(ROWS - 1, Math.ceil((camy + 1500) / CH));
      riverGround(r0, r1);
      const inStrip = b => {
        if (!strips) return true;
        const x0 = b.x - ST,
          y0 = b.y - ST,
          l = iso(x0, y0 + CH),
          r = iso(x0 + CW, y0),
          t = iso(x0, y0),
          e = iso(x0 + CW, y0 + CH),
          L = M0[1] + l[0] * z - 3,
          R_ = M0[1] + r[0] * z + 3,
          T = M0[2] + t[1] * z - 3,
          B = M0[2] + e[1] * z + 3;
        return strips.some(q => L < q[0] + q[2] && R_ > q[0] && T < q[1] + q[3] && B > q[1]);
      };
      for (const b of blocks)
        if (vis(b.x + b.w / 2 - 50, b.y + b.h / 2 - 50, 350) && inStrip(b))
          X.drawImage(chunk(b), b.x - ST, b.y - ST, CW + 1, CH + 1);
    }
    if (strips) X.restore();
    X = oX;
    M0 = oM;
    cx = cx0;
    cy = cy0;
  }
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.drawImage(
    GS,
    Math.round(cv.width / 2 - GS.width / 2 + (GSK.x - cx) * z),
    Math.round(cv.height / 2 - GS.height / 2 + (GSK.y - cy) * z)
  );
}
// A picture is painted and worn once, in full light. What the light does to it afterwards is three cheap strokes, so walking past a lamp no longer means painting the whole street again.
const LF_ = new Map(),
  LFP = [],
  GLK_ = new Map();
let lfid = 0,
  RELIT = 0;
function litCopy(c, L) {
  c.lu ??= ++lfid;
  const a = clamp(Math.round(L[0] * 15), 0, 33),
    b = clamp(Math.round(L[1] * 15), 0, 33),
    d = clamp(Math.round(L[2] * 15), 0, 33);
  if (!c.em && a === 15 && b === 15 && d === 15) return c;
  // a flame wavers all the time: a sixteenth of a change is not worth painting for
  const wl = c.wl;
  let o;
  if (wl && Math.abs(wl[0] - a) < 2 && Math.abs(wl[1] - b) < 2 && Math.abs(wl[2] - d) < 2 && (o = LF_.get(c.lw)))
    return o;
  const k = c.lu * 39304 + a * 1156 + b * 34 + d;
  o = LF_.get(k);
  if (o) {
    c.lw = k;
    c.wl = [a, b, d];
    if (lfT++ % 5 === 0) {
      LF_.delete(k);
      LF_.set(k, o);
    }
    return o;
  }
  // too many to relight in one picture: the rest keep the light they had for one more
  const was = c.lw && LF_.get(c.lw);
  if (was && ++RELIT > [2, 3, 5][LV]) return was;
  c.lw = k;
  c.wl = [a, b, d];
  if (LF_.size >= (COARSE ? [120, 170, 230] : [260, 480, 720])[LV]) {
    const f = LF_.keys().next().value;
    LFP.push(LF_.get(f));
    LF_.delete(f);
    if (LFP.length > (COARSE ? 14 : 40)) LFP.shift();
  }
  const w = c.width,
    h = c.height,
    i = LFP.findIndex(q => q.width === w && q.height === h);
  o = i >= 0 ? LFP.splice(i, 1)[0] : LFP.length > (COARSE ? 9 : 30) ? LFP.shift() : document.createElement('canvas');
  const g = fresh(o, w, h);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.drawImage(c, 0, 0);
  /* on black, so a soft shadow stays a shadow */ g.globalCompositeOperation = 'multiply';
  g.fillStyle = `rgb(${Math.min(255, a * 17)},${Math.min(255, b * 17)},${Math.min(255, d * 17)})`;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(c, 0, 0);
  const m = (a + b + d) / 45 - 1;
  if (m > 0.04) {
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'color-dodge';
    const v = Math.min(150, m * 128) | 0;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(c, 0, 0);
  }
  if (c.em) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 1;
    g.drawImage(c.em, 0, 0);
  }
  g.globalCompositeOperation = 'source-over';
  LF_.set(k, o);
  return o;
}
let lfT = 0;
const EMC = document.createElement('canvas'),
  EMG = ((EMC.width = EMC.height = 48), EMC.getContext('2d', { willReadFrequently: true }));
function glowsIn(k, w, h, z, fn) {
  // does anything in it shine by itself? Painted once, tiny, with the lights off
  let r = GLK_.get(k);
  if (r !== undefined) return r;
  const s = Math.min(48 / w, 48 / h),
    oX = X,
    oM = M0;
  X = EMG;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalAlpha = 1;
  X.globalCompositeOperation = 'source-over';
  X.clearRect(0, 0, 48, 48);
  try {
    fn(s);
  } catch (e_) {
    oops(e_, 'iso');
  } finally {
    X = oX;
    M0 = oM;
  }
  const d = EMG.getImageData(0, 0, 48, 48).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && Math.max(d[i], d[i + 1], d[i + 2]) > 46) n++;
  r = n > 0;
  if (GLK_.size > 900) GLK_.clear();
  GLK_.set(k, r);
  return r;
}
// other people are drawn once per pose, angle and light level, then stamped
const calmL = (o, L, k, m) => {
  const S = o._L,
    N = [Math.min(m, Math.round(L[0] * k)), Math.min(m, Math.round(L[1] * k)), Math.min(m, Math.round(L[2] * k))];
  if (S && S.k === k && Math.abs(S[0] - N[0]) < QS() && Math.abs(S[1] - N[1]) < QS() && Math.abs(S[2] - N[2]) < QS())
    return S;
  N.k = k;
  Object.defineProperty(o, '_L', { value: N, writable: true, configurable: true });
  return N;
}; // held until it changes by more than a step
const FIGP = z => ({ e: 0.62, n: 0.5, d: Math.max(1, (z * 0.8) | 0), s: z * 0.4, t: 'cloth', shade: 0.34, rim: 1 }),
  FIGH = z => ({ ...FIGP(z), e: 0.14, n: 0.32, shade: 0.16 }), // people are lit already, and only want a little grain
  MEC = document.createElement('canvas');
const WRN = new WeakMap();
function worn(x, y, S_, fn, who, wear = FIGP) {
  // anyone moving too freely to be kept by pose: painted afresh about 25 times a second, and carried along in between
  const z = M0[0],
    n = Math.ceil(S_ * z),
    p = iso(x, y),
    W_ = who && WRN.get(who);
  if (
    W_ &&
    W_.n === n &&
    tick >= W_.t &&
    tick - W_.t < (PNT > qPB() ? (who === G ? 0.11 : 0.2) : [0.075, 0.055, 0.038][LV]) &&
    Math.abs(who.ang - W_.a) < 0.3
  )
    return blit(W_.c, p[0] - S_ / 2, p[1] - S_ * 0.72);
  PNT++;
  const c = who ? W_?.c || document.createElement('canvas') : MEC;
  const oM = M0,
    ga = X.globalAlpha;
  bake(c, n, n, wear(z), () => {
    M0 = [z, Math.round((S_ / 2 - p[0]) * z), Math.round((S_ * 0.72 - p[1]) * z)];
    upright();
    try {
      fn();
    } finally {
      M0 = oM;
    }
  });
  if (who) WRN.set(who, { c, n, t: tick, a: who.ang });
  X.globalAlpha = ga;
  blit(c, p[0] - S_ / 2, p[1] - S_ * 0.72);
}
let MEL = null;
const PEC = new Map();
const cosSig = () => {
  const g = gun();
  return (
    (G.suit?.dye || '') +
    '.' +
    (g?.fin || '') +
    (g?.charm || '') +
    (g?.att?.sup ? 's' : '') +
    (g?.att?.scope ? 'c' : '') +
    (G.fe?.sc || '')
  );
};
function person1(x, y, a) {
  // you, and anyone being hit: kept for as long as the pose holds
  const lively = a.emo || a.fall || a.use || a.mel || a.reload || a.flinch > 0 || (a.wound > 0.25 && LV > 1 && a.me),
    z = M0[0];
  if (lively) return worn(x, y, 170, () => person(x, y, a), a.bash ? undefined : a.me && !a.co ? G : a.who, FIGH);
  const wk = a.mv > 0.06,
    NA = [24, 32, 40][LV],
    NP = [8, 10, 12][LV],
    an = Math.round((a.ang / 6.2832) * NA),
    ph = wk ? Math.round((a.step / 12 / 6.2832) * NP) % NP : Math.floor(tick * 3) % 4,
    L = a.L,
    k = [
      an,
      wk ? 'w' + Math.round(a.mv * 4) : 's',
      ph,
      a.f,
      a.suit,
      a.hat,
      a.pk,
      a.gun,
      Math.round((a.aim || 0) * 6),
      Math.round((a.rec || 0) * 3),
      Math.round((a.cr || 0) * 4),
      Math.round(a.wound * 8),
      a.band,
      a.seed,
      z.toFixed(2),
      a.co ? a.who?.csig : a.me ? cosSig() : ''
    ].join();
  let c = PEC.get(k),
    S_ = 132,
    n = Math.ceil(S_ * z);
  if (!c && a.me && !a.co && lateOn() && MEL && MEL.z === z && MEL.n < 2 && PEC.get(MEL.k)) {
    MEL.n++;
    c = PEC.get(MEL.k);
  } else if (a.me && !a.co) MEL = { k, z, n: 0 };
  if (!c) {
    if (PEC.size > (COARSE ? 170 : 260)) {
      const f = PEC.keys().next().value;
      c = PEC.get(f);
      PEC.delete(f);
    } else c = document.createElement('canvas');
    const oM = M0,
      oT = tick,
      go = (l, q) => () => {
        M0 = [z * q, (S_ / 2) * z * q, S_ * 0.8 * z * q];
        if (q === 1) M0 = M0.map((v, i) => (i ? Math.round(v) : v));
        upright();
        if (!wk) tick = ph / 3;
        try {
          person(0, 0, { ...a, ang: (an / NA) * 6.2832, step: wk ? (ph / NP) * 6.2832 * 12 : a.step, L: l });
        } finally {
          M0 = oM;
          tick = oT;
        }
      };
    bake(c, n, n, FIGH(z), go([1, 1, 1], 1), 1);
    c.lu = ++lfid;
    c.wl = null;
    const lk = [a.f, a.suit, a.hat, a.pk, a.gun, a.me ? cosSig() : ''].join();
    if (LV > 1 && glowsIn(lk, n, n, z, q => go([0, 0, 0], q)()))
      bake(c.em || (c.em = document.createElement('canvas')), n, n, null, go([0, 0, 0], 1), c.box);
    else c.em = null;
    PEC.set(k, c);
  }
  const p = iso(x, y);
  blit(litCopy(c, L), p[0] - S_ / 2 + (c.box?.[0] || 0) / z, p[1] - S_ * 0.8 + (c.box?.[1] || 0) / z);
}
// getting down to a thing and back up again: k is what the hands do, b how far into it they are, d how low he is
const POSE = { k: 0, b: 0, d: 0, low: 0 },
  KNEEL = 0.24;
let kneel = null;
function poseTick(dt) {
  const u = using,
    w = u ? (u.skin ? 'skin' : u.chop ? 'chop' : u.k === 'act' ? 'work' : u.k) : kneel ? 'work' : 0,
    low = u ? !!u.low : !!kneel;
  if (w) {
    POSE.k = w;
    POSE.low = low;
  }
  const go = w ? 1 : 0,
    v = dt / (go ? 0.2 : 0.26);
  POSE.b = clamp(POSE.b + (go ? v : -v), 0, 1);
  const to = go && low ? 1 : 0,
    s = dt / 0.27;
  POSE.d += clamp(to - POSE.d, -s, s);
  if (!w && (POSE.b <= 0 || !['work', 'skin'].includes(POSE.k))) {
    POSE.k = 0;
    POSE.b = 0;
  }
  if (kneel) {
    kneel.t += dt;
    if (inp.fire || dash || stance) kneel = null;
    else if (kneel.t >= KNEEL) {
      const f = kneel.f;
      kneel = null;
      const o = interact();
      if (o && KNEELS.has(o.t)) f();
    }
  }
}
const KNEELS = new Set(['loot', 'chest', 'mark']);
const FIGS = new Map(),
  FP = [];
function stamp(o, a) {
  const L = a.L,
    wk = a.mv > 0.06,
    ph = wk ? ((Math.round((a.step / 12 / 6.2832) * 8) % 8) + 8) % 8 : 0,
    an = ((Math.round((a.ang / 6.2832) * 16) % 16) + 16) % 16,
    w = Math.min(3, Math.round(a.wound * 3)),
    cr = Math.round((a.cr || 0) * 2);
  let k = [
    a.f,
    a.suit,
    a.hat,
    a.role,
    a.gun,
    Math.round((a.aim || 0) * 3),
    a.rec,
    wk | 0,
    ph,
    an,
    w,
    cr,
    lookIx(a.seed),
    a.sit | 0,
    a.warm | 0,
    M0[0].toFixed(2)
  ].join();
  let c = FIGS.get(k),
    S_ = 124,
    z = M0[0];
  const lt = !c && lateOn();
  if (!c && (lt || PNT > qPB()) && o._f && o._f[1] === z && FIGS.get(o._f[0])) {
    k = o._f[0];
    c = FIGS.get(k);
  } else if (lt) return;
  else if (!o._f || o._f[0] !== k)
    Object.defineProperty(o, '_f', { value: [k, z], writable: true, configurable: true });
  if (!c) {
    if (FIGS.size >= 340) {
      const f = FIGS.keys().next().value;
      FP.push(FIGS.get(f));
      FIGS.delete(f);
    }
    PNT++;
    c = FP.pop() || document.createElement('canvas');
    const oT = tick,
      n_ = Math.ceil(S_ * z),
      go = (l, q) => () => {
        X.setTransform(z * q, 0, 0, z * q, (S_ / 2) * z * q, S_ * 0.8 * z * q);
        tick = 0;
        try {
          person(0, 0, {
            ...a,
            ang: (an / 16) * 6.2832,
            step: (ph / 8) * 6.2832 * 12,
            mv: wk ? 0.8 : 0,
            wound: w / 3,
            cr: cr / 2,
            seed: lookIx(a.seed),
            L: l
          });
        } finally {
          tick = oT;
        }
      };
    bake(c, n_, n_, FIGH(z), go([1, 1, 1], 1), 1);
    c.lu = ++lfid;
    c.wl = null;
    if (LV > 1 && glowsIn([a.f, a.suit, a.hat, a.role, a.gun].join(), n_, n_, z, q => go([0, 0, 0], q)()))
      bake(c.em || (c.em = document.createElement('canvas')), n_, n_, null, go([0, 0, 0], 1), c.box);
    else c.em = null;
    FIGS.set(k, c);
  }
  const p = iso(o.x, o.y);
  {
    const B = c.box,
      q = S_ / Math.ceil(S_ * z);
    X.drawImage(litCopy(c, L), p[0] - S_ / 2 + B[0] * q, p[1] - S_ * 0.8 + B[1] * q, B[2] * q, B[3] * q);
  }
}
function riverWorks(Q, vis) {
  // the dam, the bridge trusses, and the lift towers of the Green Island Bridge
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
            () => {
              const L = lit(bx + 20, y + 60).map(v => v * 0.9 + 0.05);
              prism(x - 73, y, 73, 34, 0, 34, '#77706a', L);
              prism(x - 30, y - 6, 22, 46, 34, 62, '#5e5955', L);
              const p = iso(x - 50, y + 35, 30),
                q = iso(x - 50, y + 44, 0);
              X.fillStyle = 'rgba(190,215,218,.28)';
              X.beginPath();
              X.moveTo(p[0] - 12, p[1] - 6);
              X.lineTo(p[0] + 12, p[1] + 6);
              X.lineTo(q[0] + 14, q[1] + 8);
              X.lineTo(q[0] - 14, q[1] - 6);
              X.fill();
            }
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
      col = lift ? '#5d7a68' : r === 19 ? '#7a7468' : '#4d6350';
    for (const yy of [r * CH + 8, r * CH + 90])
      for (let i = 0; i < n; i++) {
        const x = bx - 6 - i * st;
        if (vis(x - st / 2, yy, 120))
          Q.push([
            x - st / 2 + yy,
            7,
            () => {
              const L = lit(x - st / 2, r * CH + 50).map(v => v * 0.95 + 0.05),
                hi = lift ? 26 : 46;
              X.lineJoin = 'round';
              const a = iso(x, yy),
                b = iso(x, yy, hi),
                c = iso(x - st, yy, hi),
                d = iso(x - st, yy);
              for (const [w, k] of [
                [4.6, 0.35],
                [2.6, 1]
              ]) {
                X.strokeStyle = tint(col, L, k);
                X.lineWidth = w;
                X.beginPath();
                X.moveTo(...a);
                X.lineTo(...b);
                X.lineTo(...c);
                X.lineTo(...d);
                if (!lift) {
                  X.lineTo(...b);
                  X.moveTo(...a);
                  X.lineTo(...c);
                } else {
                  const m = iso(x, yy, 13),
                    q = iso(x - st, yy, 13);
                  X.moveTo(...m);
                  X.lineTo(...q);
                }
                X.stroke();
              }
            }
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
                const L = lit(x + 10, r * CH + 50).map(v => v * 0.95 + 0.06),
                  f = Math.abs(G.x - x) < 90 && Math.abs(G.y - r * CH - 50) < 130 ? 0.35 : 1;
                X.globalAlpha = f;
                prism(x - 3, yy - 3, 26, 14, 0, 8, '#77706a', L);
                for (const e of [0, 14]) prism(x + e, yy, 6, 7, 8, 196, col, L);
                X.strokeStyle = tint(col, L, 0.8);
                X.lineWidth = 2;
                for (let z = 12; z < 190; z += 30) {
                  const a = iso(x + 3, yy + 7, z),
                    b = iso(x + 17, yy + 7, z + 30);
                  X.beginPath();
                  X.moveTo(...a);
                  X.lineTo(...b);
                  X.stroke();
                }
                prism(x - 3, yy - 2, 26, 11, 196, 204, '#4a6455', L);
                const w0 = iso(x + 10, yy + 4, 210);
                X.fillStyle = tint('#3b3f3d', L);
                X.beginPath();
                X.arc(w0[0], w0[1], 8, 0, 7);
                X.fill();
                X.strokeStyle = tint('#8d9a90', L);
                X.lineWidth = 1.5;
                X.beginPath();
                X.arc(w0[0], w0[1], 5, 0, 7);
                X.stroke();
                if (yy > r * CH + 50) {
                  prism(x, r * CH + 8, 20, 84, 176, 188, col, L);
                  prism(x + 2, r * CH + 26, 16, 46, 120, 160, '#8b857a', L);
                }
                X.globalAlpha = 1;
              }
            ]);
      for (const yy of [r * CH + 8, r * CH + 90])
        Q.push([
          (T[0] + T[1]) / 2 + yy + 60,
          7,
          () => {
            const L = AMBN.map(v => v / 255 + 0.05);
            X.globalAlpha = 0.9;
            X.strokeStyle = tint('#4a6455', L);
            X.lineWidth = 3.2;
            const a = iso(T[0] + 10, yy, 200),
              b = iso(T[1] + 10, yy, 200);
            X.beginPath();
            X.moveTo(...a);
            X.lineTo(...b);
            X.stroke();
            X.lineWidth = 1;
            X.strokeStyle = tint('#a5a89c', L);
            for (let i = 0; i < 9; i++) {
              const q = T[0] + 10 + ((T[1] - T[0]) * i) / 9,
                p = iso(q, yy, 200),
                e = iso(q + (T[1] - T[0]) / 9, yy, 200);
              X.beginPath();
              X.moveTo(...p);
              X.quadraticCurveTo((p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + 12, ...e);
              X.stroke();
            }
            X.globalAlpha = 1;
          }
        ]);
    }
  }
}
// the camera trails by the same distance however long a frame took. Moving it a share per frame made you lurch whenever one ran long
const CAMT = { t: 0, x: 0, y: 0 };
function camTo(tx, ty, k) {
  let dt = last > CAMT.t ? PACE.step : 0, // the same step the people took, or the two pull apart whenever a picture runs late
    vx = 0,
    vy = 0;
  if (!(dt > 0) || !running) dt = 1 / 60;
  else if (hyp(tx - CAMT.x, ty - CAMT.y) < 60) {
    vx = (tx - CAMT.x) / dt;
    vy = (ty - CAMT.y) / dt;
  }
  const e = Math.exp(-k * dt),
    px = tx - vx * dt,
    py = ty - vy * dt;
  camx = tx - vx / k + (camx - px + vx / k) * e;
  camy = ty - vy / k + (camy - py + vy / k) * e;
  CAMT.t = last;
  CAMT.x = tx;
  CAMT.y = ty;
}
function draw() {
  if (!G) return;
  if (!lampCam()) {
    const sn = stance && cross,
      k = sn
        ? inp.mouse
          ? 0.55
          : padLive
            ? LAZ.on
              ? 80 / Math.max(80, hyp(cross.x - G.x, cross.y - G.y))
              : Math.max(0.55, 1 - 170 / Math.max(1, hyp(cross.x - G.x, cross.y - G.y)))
            : 0.86
        : 0,
      tx = sn ? G.x + (cross.x - G.x) * k : G.x + Math.cos(G.ang) * 34,
      ty = sn ? G.y + (cross.y - G.y) * k : G.y + Math.sin(G.ang) * 34,
      e = sn ? 7 : 8.36;
    camTo(tx, ty, e);
  }
  if (hyp(camx - G.x, camy - G.y) > (stance ? 1500 : 1300)) {
    camx = G.x;
    camy = G.y;
  }
  camClimb();
  const z = zoom * dpr,
    hw = vw / zoom / 2,
    hh = vh / zoom / 2,
    c0 = camIso(),
    sh = shake * 0.5 * SET.shake,
    sn = performance.now() / 1000,
    cx = c0[0] + (Math.sin(sn * 61) + Math.sin(sn * 37 + 2) * 0.6) * 0.7 * sh + kick[0] * SET.shake,
    cy = c0[1] + (Math.sin(sn * 53 + 1) + Math.sin(sn * 41 + 4) * 0.6) * 0.7 * sh + kick[1] * SET.shake;
  boxF = 0;
  PNT = 0;
  RELIT = 0;
  BKT = 0;
  M0 = [z, Math.round(cv.width / 2 - cx * z), Math.round(cv.height / 2 - cy * z)];
  subPixel(cv.width / 2 - cx * z - M0[1], cv.height / 2 - cy * z - M0[2]);
  drawFloors({ cx, cy, z, hw, hh });
  drawOverlays(cx, cy);
}
// everything that stands up, in the order it is given. nd: how much the windows glow
function drawQueue(Q, nd) {
  upright();
  const SMK = smackPose();
  for (const [, t, o] of Q) {
    if (t === 0) o.z ? drawBox(o, nd) : drawLow(o);
    else if (t === 5) drawFixture(o);
    else if (t === 6) standSnag(o);
    else if (t === 7) o();
    else if (t === 4 && o.plate === undefined) drawHide(o);
    else if (t === 4) {
      const L = lit(o.x, o.y + 10).map(v => v * 1.2 + 0.06),
        pl = o.plate !== undefined;
      prism(o.x - 13, o.y - 8, 26, 16, 0, 12, pl ? '#4d5457' : '#5b4a35', L);
      prism(o.x - 14, o.y - 9, 28, 18, 12, 16, pl ? '#8f7034' : '#7b6547', L);
    } else if (t === 2 && DIE) dieDraw();
    else if (t === 1 || t === 2) {
      const me = t === 2,
        lift = stairLift(o.x, o.y),
        L = lit(o.x, o.y).map(v => v * 1.32 + (me ? 0.13 : 0.06)),
        hot = o.hurt > 0 ? L.map((v, i) => v * 1.25 + [0.35, 0.1, 0.08][i]) : L;
      if (lift < -1) {
        X.save();
        wellClip(o);
      }
      // someone on a flight is the same picture, moved up the screen
      const level = M0;
      if (lift) {
        M0 = [M0[0], M0[1], M0[2] - lift * ZS * M0[0]];
        upright();
      }
      if (!me && !o.man) {
        creature(o, L);
      } else
        (me || o.fl > 0.05 || o.hurt > 0 || o.co || o.emo
          ? (x, y, a) => {
              if (!me) a.who = o;
              person1(x, y, a);
            }
          : (x, y, a) => stamp(o, a))(
          me && SMK ? o.x + Math.cos(mel.a) * smackGo(SMK.go) : o.x,
          me && SMK ? o.y + Math.sin(mel.a) * smackGo(SMK.go) : o.y,
          me
            ? {
                bash: SMK,
                ang: SMK ? smackAng() + SMK.tw : G.ang,
                step: G.step || 0,
                mv: dash ? 1.6 : moving / 110,
                f: G.f,
                suit: G.suit?.k,
                hat: G.head?.k,
                me: 1,
                pk: G.back?.k,
                use: POSE.k,
                ub: POSE.b,
                mel,
                gun: POSE.k || (mel && mel.kind !== 'bash') || HOLS ? 0 : gun()?.k,
                cr: dash ? 0.45 : Math.max(crouch, POSE.d),
                aim: dash ? 0 : RDY,
                rec: mel?.kind === 'bash' ? 0 : clamp(cool * 9, 0, 1) * (gun()?.mag >= 0 && fireT > 0 ? 1 : 0),
                L,
                wound: 1 - soundPc('torso'),
                seed: 3,
                reload: reload > 0,
                flinch: red
              }
            : {
                ang: faceOf(o),
                step: o.step || 0,
                mv: o.go || 0,
                hide_: o.act?.lie,
                cr: o.sit || o.stoop ? 1 : o.cr,
                sit: o.sit,
                warm: o.warm || (o.act?.k === 'wood' && (o.act.s === 2 || o.act.n)),
                use: o.doing || undefined,
                hat: o.hat,
                suit: o.suit,
                band: o.suit && o.suit !== 'coat' ? FACTIONS[o.f].col : 0,
                f: o.f,
                gun: o.role || o.warm || o.act || o.doing ? 0 : o.g.k,
                aim: rdyOf(o),
                rec: o.cd > 0 && o.bst ? 1 : 0,
                L: hot,
                wound: 1 - o.hp / o.max,
                seed: o.lk ?? o.id,
                role: o.role,
                flinch: o.fl || 0,
                ...(o.co ? coArgs(o) : {})
              }
        );
      M0 = level;
      if (lift < -1) X.restore();
      upright();
      if (me) continue;
      const top =
        lift + (o.man ? 72 : { lark: 24, mule: 78, wader: 66, gullet: 44, spindle: 40, crab: 34, boar: 52 }[o.k] || 72);
      if (questFoe(o)) QM.push(o);
      if (o.solo) LBL.push([o.solo[0].toUpperCase() + o.solo.slice(1), o.x, o.y, '#ffb38f', top + 4]);
      if (o.man) {
        const d_ = hyp(o.x - G.x, o.y - G.y),
          bad = !o.crew && !o.role && (hostile(o.f) || o.mad > 0),
          R_ = RANKS[o.rk ?? 0];
        if (o.role) {
          if (d_ < 230)
            LBL.push([
              o.role === 'leader'
                ? o.nm
                : {
                    trader: 'Trader',
                    tech: 'Technician',
                    smith: 'Smith',
                    medic: 'Medic',
                    gate: 'Portal master',
                    engraver: 'Engraver'
                  }[o.role] + (o.role === 'gate' || o.role === 'engraver' ? '' : ', ' + R_),
              o.x,
              o.y,
              '',
              top
            ]);
        } else if (o.co) LBL.push([o.nm, o.x, o.y, '#9fe8ff', top + 4]);
        else if (o.crew) LBL.push([o.nm.split(' ')[0] + ', ' + R_, o.x, o.y, '#8fe0a4', top]);
        else if (bad)
          LBL.push([d_ < 260 && !o.solo ? '\u25BC ' + R_ : '\u25BC', o.x, o.y, '#e8543a', o.solo ? top - 9 : top]);
        else if (d_ < 200) LBL.push([R_, o.x, o.y, RKC[o.rk ?? 0], top]);
      }
      if (o.hp < o.max && !o.fix && !o.co) healthBar(o, top - 6);
    } else if (t === 3) {
      const L = lit(o.x, o.y).map(v => v * 1.2 + 0.05),
        al = Math.min(1, o.l / 8);
      X.globalAlpha = al;
      if (o.bag && !o.hid) drawBag(o, L);
      else if (!o.hid) lieStill(o);
      X.globalAlpha = 1;
      if ((o.inv.length || o.cash || o.skin) && !o.art) {
        const p = iso(o.x, o.y, (o.bag ? 21 : 20) + Math.sin(tick * 3) * 2);
        X.fillStyle = '#efe4cf';
        X.beginPath();
        X.moveTo(p[0] - 4, p[1] - 5);
        X.lineTo(p[0] + 4, p[1] - 5);
        X.lineTo(p[0], p[1]);
        X.fill();
      }
    }
  }
}
// one scene: the street, or one floor of a building (rm)
function drawScene({ cx, cy, z, hw, hh }, rm) {
  setM0({ cx, cy, z });
  if (rm) {
    // a floor ends at its walls: nothing it does to the ground may touch the street below
    X.save();
    upright();
    path4([iso(rm.x, rm.y), iso(rm.x + rm.w, rm.y), iso(rm.x + rm.w, rm.y + rm.h), iso(rm.x, rm.y + rm.h)]);
    X.clip();
  }
  const vis = (x, y, m = 60) => {
    const p = iso(x, y);
    return Math.abs(p[0] - cx) < hw + m && p[1] - cy > -hh - m && p[1] - cy < hh + m + 90;
  };
  // ground plane
  const near = rm ? [rm] : blocks.filter(b => vis(b.x + b.w / 2 - 50, b.y + b.h / 2 - 50, 350));
  rm ? drawFloor(rm) : groundSheet(cx, cy, z, hw, hh);
  flat();
  drawDecals(vis);
  for (const c of corpses)
    if (!c.bag && vis(c.x, c.y)) {
      const g = clamp((c.age - 0.4) / 5, 0, 1),
        s = (c.k === 'mule' ? 1.3 : 0.8) * g;
      if (g > 0) {
        X.save();
        X.translate(c.x, c.y);
        X.globalAlpha = 0.92 * Math.min(1, c.l / 10);
        const q = splat(HUE(c));
        X.drawImage(q[((c.x * 7) % 6) | 0], -40 * s, -40 * s, 80 * s, 80 * s);
        X.rotate(2);
        X.drawImage(q[0], -34 * s, -30 * s, 60 * s, 60 * s);
        X.restore();
      }
    }
  X.globalAlpha = 1;
  for (const f of fx)
    if (f.t === 'bl') {
      X.globalAlpha = Math.min(0.8, f.l / 10);
      X.fillStyle = '#6b1210';
      X.beginPath();
      X.arc(f.x, f.y, f.s, 0, 7);
      X.fill();
    } else if (f.t === 'cs') {
      X.save();
      X.translate(f.x, f.y);
      X.rotate(f.a);
      X.globalAlpha = 1;
      X.fillStyle = '#c29a55';
      X.fillRect(-3, -1, 6, 2.2);
      X.restore();
    } else if (f.t === 'r') {
      X.globalAlpha = f.l * 2;
      X.strokeStyle = f.c;
      X.lineWidth = 5;
      X.beginPath();
      X.arc(f.x, f.y, f.r * (1 - f.l), 0, 7);
      X.stroke();
    }
  X.globalAlpha = 1;
  if (!G.in) waterTop(vis, cx, cy, hw, hh);
  for (const s of nearSnags()) if (vis(s.x, s.y, 130)) groundSnag(s);
  {
    const L = mid(baseOf('lock'));
    if (!G.in && vis(L.x, L.y)) {
      X.fillStyle = '#33474c';
      X.beginPath();
      X.arc(L.x, L.y, 24, 0, 7);
      X.fill();
      X.strokeStyle = '#c79a4c';
      X.lineWidth = 4;
      X.beginPath();
      X.arc(L.x, L.y, 16, 0, 7);
      for (let i = 0; i < 3; i++) {
        X.moveTo(L.x - Math.cos(i * 1.05) * 16, L.y - Math.sin(i * 1.05) * 16);
        X.lineTo(L.x + Math.cos(i * 1.05) * 16, L.y + Math.sin(i * 1.05) * 16);
      }
      X.stroke();
    }
  }
  const see = e => OVER || hyp(e.x - G.x, e.y - G.y) < 90 || los(G.x, G.y, e.x, e.y),
    seen = ents.filter(e => !e.tur && vis(e.x, e.y) && see(e) && !shutAt(e.x, e.y)),
    FL = FIXED.filter(l => vis(l.x, l.y, 90) && !shutAt(l.x, l.y));
  for (const e of seen) e.sn_ = tick;
  // bodies throw shadows away from the nearest light
  castShadows(DIE || OVER ? seen : [...seen, G], FL);
  if (!G.in && !lowQ) fogPass(hw, hh, cx, cy);
  const glows = lightPass(cx, cy, vis),
    nd = NEED;
  if (rm) X.restore();
  // standing things, back to front
  const Q = [];
  for (const f of faders) f.cov = 0;
  for (const h of BIN) h.in = 0;
  BIN.length = 0;
  if (!G.in && !OVER) {
    const h = inBld(blockAt(G.x, G.y), G.x, G.y);
    if (h) {
      h.in = 1;
      h.cov = 1;
      faders.add(h);
      BIN.push(h);
    }
  }
  for (const b of near)
    for (const o of b.segs) {
      const p = iso(o.x + o.w / 2, o.y + o.h / 2);
      if (Math.abs(p[0] - cx) > hw + 120 || p[1] - cy < -hh - 90 || p[1] - cy > hh + (o.s.z > 150 ? 300 : 190))
        continue;
      const H_ = o.ib;
      if (H_ && ((H_.fa ?? 1) > 0.9 || H_ === CUT)) continue;
      if (o.hs && o.hs === CUT) continue;
      if (o.hs) {
        if ((o.hs.fa ?? 1) < 0.03) continue;
      }
      if ((o.z || o.k === 'tree') && !o.hs?.in) {
        if (
          (OVER ? hidesFloor(o) : covers(o, G.x, G.y)) ||
          (target && covers(o, target.x, target.y)) ||
          (stance && cross && covers(o, cross.x, cross.y))
        ) {
          o.s.cov = 1;
          faders.add(o.s);
        }
      }
      Q.push([o.key, 0, o]);
    }
  for (const f of faders) {
    f.fa = (f.fa ?? 1) + ((f.in ? 0 : f.cov ? 0.13 : 1) - (f.fa ?? 1)) * (f.in ? 0.22 : 0.16);
    if (!f.cov && f.fa > 0.985) {
      f.fa = 1;
      faders.delete(f);
    }
  }
  for (const e of seen) Q.push([e.x + e.y, 1, e]);
  if (!OVER && !ABOVE) Q.push([G.x + G.y, 2, G]);
  if (SKIRT && !G.in && SKIRT.a > 0.01) Q.push(...skirtFaces(SKIRT));
  for (const c of corpses) if (vis(c.x, c.y) && !shutAt(c.x, c.y)) Q.push([c.x + c.y - 14, 3, c]);
  for (const c of chests)
    if (!G.used[c.id] && vis(c.x, c.y) && !G.marks.some(m => m.id === c.id) && !shutAt(c.x, c.y))
      Q.push([c.x + c.y, 4, c]);
  drawExtras(Q, vis);
  for (const m of G.marks) if (vis(m.x, m.y)) Q.push([m.x + m.y, 7, () => drawMark(m)]);
  for (const l of FL) Q.push([l.x + l.y + (l.k === 'oil' ? 26 : 0), 5, l]);
  for (const s of nearSnags()) if (vis(s.x, s.y, 130)) Q.push([s.x + s.y + (s.k === 'jar' ? 90 : 0), 6, s]);
  if (!G.in) riverWorks(Q, vis);
  orderScene(Q);
  drawQueue(Q, nd);
  drawAir();
  drawDrops();
  for (const f of fx) {
    const p = iso(f.x, f.y, f.z ?? 28);
    if (f.t === 'p') {
      X.globalAlpha = Math.min(1, f.l * 3);
      X.fillStyle = f.c;
      X.fillRect(p[0], p[1], f.s * 0.6, f.s * 0.6);
    }
    if (f.t === 'sm') {
      X.globalAlpha = f.l * 0.32;
      X.globalAlpha = Math.min(1, f.l * 1.1);
      {
        const r = 30 - f.l * 16,
          y = p[1] - (1 - f.l) * 16;
        X.drawImage(puffC, p[0] - r, y - r, r * 2, r * 2);
      }
    }
    if (f.t === 'mi') {
      // spray hanging for a moment where it went in: a haze and a scatter of specks, no two clouds alike
      const g = 1 - f.l / 0.4,
        c_ = tint(
          f.c,
          lit(f.x, f.y).map(v => v + 0.12)
        ),
        h_ = f.s * (0.7 + g * 1.1);
      X.globalAlpha = (1 - g) * 0.4;
      X.drawImage(hazeOf(f.c), p[0] - h_ * 1.3, p[1] - h_, h_ * 2.6, h_ * 2);
      X.globalAlpha = Math.min(1, (1 - g) * 1.7);
      X.fillStyle = c_;
      const n_ = 7 + LV * 5,
        sd = (f.x * 7.3 + f.y * 3.1) % 6.28;
      for (let i = 0; i < n_; i++) {
        const a_ = sd + i * 2.4,
          q_ = f.s * (0.25 + ((i * 7) % 11) / 9) * (0.35 + g * 1.15),
          w_ = 0.7 + ((i * 5) % 4) * 0.35;
        X.fillRect(p[0] + Math.cos(a_) * q_ * 1.2, p[1] + Math.sin(a_) * q_ * 0.75 + g * g * 9, w_, w_ * (1 + g));
      }
    }
    if (f.t === 'em') {
      X.globalAlpha = Math.min(1, f.l);
      X.fillStyle = '#ffae5c';
      X.fillRect(p[0], p[1], 1.8, 1.8);
    }
    if (f.t === 'fl') {
      X.globalAlpha = 1;
      const fz = f.z ?? 40,
        q = iso(f.x + Math.cos(f.a) * 20, f.y + Math.sin(f.a) * 20, fz),
        o = iso(f.x, f.y, fz),
        a = Math.atan2(q[1] - o[1], q[0] - o[0]),
        k = f.big ? 1.7 : 1;
      X.save();
      X.translate(o[0], o[1]);
      X.rotate(a);
      X.globalCompositeOperation = 'lighter';
      X.rotate(1.5708);
      for (const [c, w, h, a] of [
        [0, 20, 40, 0],
        [1, 13, 34, 0],
        [2, 11, 26, 0],
        [1, 9, 17, 1],
        [1, 9, 17, -1]
      ]) {
        X.save();
        X.rotate(a);
        X.drawImage(TONGUE[c], (-w * k) / 2, -h * k * 0.86, w * k, h * k);
        X.drawImage(TONGUE[c], (-w * k) / 2, -h * k * 0.86, w * k, h * k);
        X.restore();
      }
      {
        const q = X.createRadialGradient(0, -4, 0, 0, -4, 9 * k);
        q.addColorStop(0, 'rgba(255,250,226,1)');
        q.addColorStop(0.4, 'rgba(255,214,140,.7)');
        q.addColorStop(1, 'rgba(255,150,60,0)');
        X.fillStyle = q;
        X.fillRect(-10 * k, -4 - 10 * k, 20 * k, 20 * k);
      }
      X.globalCompositeOperation = 'source-over';
      X.restore();
    }
  }
  X.globalAlpha = 1;
  X.lineCap = 'round';
  LIFTON = false;
  for (const b of bullets) drawShot(b);
  LIFTON = true;
  for (const c of chalks) drawPinch(c);
  drawGlows(glows, cx, cy);
}
// health: what is left, what you have just taken off it in a paler color that drains away behind, and a fade once the fight moves on
function healthBar(o, up) {
  const f = clamp(o.hp / o.max, 0, 1),
    dt = clamp(tick - (o.hq ?? tick), 0, 0.1);
  o.hq = tick;
  if (o.hb === undefined) {
    o.hb = o.hs = 1;
    o.ht = tick;
  }
  if (!(f >= o.hl - 0.001)) o.ht = tick; // hit again: the pale part waits a beat before it goes
  o.hl = f;
  o.hs += (f - o.hs) * (calm ? 1 : 1 - Math.exp(-dt * 20));
  if (o.hb < f) o.hb = f;
  else if (tick - o.ht > 0.32) o.hb += (f - o.hb) * (calm ? 1 : 1 - Math.exp(-dt * 5.5));
  const old = tick - o.ht,
    al = old < 5 ? 1 : Math.max(0.45, 1 - (old - 5) * 0.4),
    big = o.boss || o.solo || o.elite || o.k === 'mule',
    w = big ? 46 : o.r > 14 || o.man ? 34 : 28,
    h = big ? 4.6 : 3.6,
    p = iso(o.x, o.y, up),
    jolt = calm || old > 0.16 ? 0 : Math.sin(old * 90) * 1.4 * (1 - old / 0.16),
    x = p[0] - w / 2 + jolt,
    y = p[1];
  X.globalAlpha = al;
  X.fillStyle = 'rgba(6,5,5,.86)';
  X.fillRect(x - 1.1, y - 1.1, w + 2.2, h + 2.2);
  X.fillStyle = '#2a1a17';
  X.fillRect(x, y, w, h);
  if (o.hb > f + 0.002) {
    X.fillStyle = old < 0.09 ? '#fff6e2' : '#e9bd8d';
    X.fillRect(x + w * f, y, w * (o.hb - f), h);
  }
  X.fillStyle = f < 0.3 ? '#a82a1c' : '#c03a26';
  X.fillRect(x, y, w * f, h);
  X.fillStyle = 'rgba(255,205,180,.34)';
  X.fillRect(x, y, w * f, h * 0.3);
  X.fillStyle = 'rgba(0,0,0,.3)';
  X.fillRect(x, y + h * 0.72, w * f, h * 0.28);
  if (f > 0.02 && f < 0.995) {
    X.fillStyle = '#ffe2cc';
    X.fillRect(x + w * f - 0.7, y, 0.9, h);
  }
  X.fillStyle = 'rgba(6,5,5,.55)';
  for (let i = 1; i < (big ? 6 : 4); i++) X.fillRect(x + (w * i) / (big ? 6 : 4) - 0.3, y, 0.6, h);
  X.globalAlpha = 1;
}
// a shot is a line: hot and thin at the front, gone at the back, with a dark edge so it still reads on snow, fog and fire
function drawShot(b) {
  const bz = b.z ?? 38,
    bolt = b.v < 900,
    sx = (b.sx ??= b.x - b.vx * 0.004),
    sy = (b.sy ??= b.y - b.vy * 0.004),
    back = Math.min(bolt ? 0.03 : 0.05, hyp(b.x - sx, b.y - sy) / b.v), // never longer than the way it has come
    p = iso(b.x, b.y, bz),
    q = iso(b.x - b.vx * back, b.y - b.vy * back, bz - (b.vz || 0) * back),
    line = (a, z, w, c) => {
      X.strokeStyle = c;
      X.lineWidth = w;
      X.beginPath();
      X.moveTo(a[0], a[1]);
      X.lineTo(z[0], z[1]);
      X.stroke();
    },
    at = k => [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k];
  X.lineCap = 'butt';
  if (bolt) {
    const L = lit(b.x, b.y).map(v => v + 0.2);
    line(q, p, 2.4, 'rgba(8,6,5,.5)');
    line(q, p, 1.1, tint('#8d8574', L));
    line(at(0.86), p, 1.5, tint('#c9ccca', L));
    line(q, at(0.2), 2.2, tint('#5a5148', L));
    X.lineCap = 'round';
    return;
  }
  const mine = b.owner === P0,
    heavy = b.dmg > 45 ? 1.35 : 1,
    fade = (c0, c1) => {
      const g = X.createLinearGradient(q[0], q[1], p[0], p[1]);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      return g;
    };
  line(q, p, 3 * heavy, fade('rgba(10,6,4,0)', 'rgba(10,6,4,.55)'));
  line(q, p, 1.6 * heavy, mine ? fade('rgba(255,176,88,0)', '#ffc987') : fade('rgba(255,96,52,0)', '#ff7d4e'));
  line(at(0.55), p, 0.9 * heavy, mine ? '#fff6df' : '#ffe0cc');
  X.lineCap = 'round';
}
// a pinch of twigs, nuts and filings, each going its own way through the air
const PINCH = [
  [3.4, 0.5, '#6d5133'],
  [2.7, 0.4, '#8a6b45'],
  [1, 0.8, '#a3a7a8'],
  [0.8, 0.8, '#7d5a3c'],
  [1.7, 0.4, '#c3c6c4'],
  [2.1, 0.45, '#574029'],
  [0.7, 0.6, '#8f9496']
];
function drawPinch(c) {
  const L = lit(c.x, c.y).map(v => v * 1.15 + 0.12),
    age = 0.55 - c.l,
    v = hyp(c.vx, c.vy) || 1,
    s = (c.sd ??= R(0, 9));
  PINCH.forEach(([l, w, col], i) => {
    const q = Math.sin(s + i * 2.3),
      r = Math.cos(s * 1.7 + i * 1.9),
      back = i * 2.6 + r * 3,
      off = q * (2 + age * 16),
      p = iso(
        c.x - (c.vx / v) * back - (c.vy / v) * off,
        c.y - (c.vy / v) * back + (c.vx / v) * off,
        20 + 60 * c.l * age * 6 + r * (1.5 + age * 9)
      );
    X.save();
    X.translate(p[0], p[1]);
    X.rotate(s + i + age * (17 + i * 5) * (i % 2 ? 1 : -1));
    X.fillStyle = tint(col, L);
    X.fillRect(-l / 2, -w / 2, l, w);
    X.restore();
  });
}
function drawOverlays(cx, cy) {
  X.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (G.turn) turnSky();
  if (red > 0) {
    X.fillStyle = `rgba(150,16,12,${red * 0.3})`;
    X.fillRect(0, 0, vw, vh);
  }
  for (const s of scr) {
    X.globalAlpha = Math.min(0.8, s.l * 0.5);
    X.drawImage(splat('#6d0f0c')[s.n], s.x * vw - s.s / 2, s.y * vh - s.s / 2, s.s, s.s);
  }
  X.globalAlpha = 1;
  if (air < 3.9) {
    X.fillStyle = `rgba(230,238,242,${(4 - air) * 0.12})`;
    X.fillRect(0, 0, vw, vh);
  }
  if (typeof goreDraw === 'function') goreDraw();
  finish(cx, cy);
  labels(cx, cy);
  drawEdges();
  drawCross();
  lockCross();
  warmAhead();
  if (BKT < 4) warmUp();
  if (running && !LOADING) boardTick();
  worldArrow();
  drawMarkers();
  if (!padLive && coarse && running) {
    const s = L_ || {
      ox: SET.lefty ? vw - 88 : 88,
      oy: vh < 560 ? vh - 76 : vh - 150,
      x: SET.lefty ? vw - 88 : 88,
      y: vh < 560 ? vh - 76 : vh - 150,
      idle: 1
    };
    X.globalAlpha = s.idle ? 0.35 : 0.7;
    X.strokeStyle = runOn ? '#d9754f' : '#efe6d6';
    X.lineWidth = 2;
    X.beginPath();
    X.arc(s.ox, s.oy, 50, 0, 7);
    X.stroke();
    X.fillStyle = runOn ? '#d9754f' : '#efe6d6';
    X.beginPath();
    X.arc(s.x, s.y, 23, 0, 7);
    X.fill();
    X.globalAlpha = 1;
  }
}
let L_ = null,
  coarse = matchMedia('(pointer:coarse)').matches,
  fireT = 0,
  lockT = 0;
function aimAt() {
  // touch: face the most sensible enemy in view
  const g = gun();
  if (!g) return null;
  const rg = Math.min(GUNS[g.k].range * 0.95, 440);
  let best = null,
    bs = 1e9;
  for (const e of ents)
    if (e.hp > 0 && !e.fix && !e.crew && (e.man ? hostile(e.f) || e.mad > 0 : true)) {
      const d = hyp(e.x - G.x, e.y - G.y);
      if (d > rg) continue;
      let q = Math.atan2(e.y - G.y, e.x - G.x) - G.ang;
      q = Math.abs(Math.atan2(Math.sin(q), Math.cos(q)));
      const s = d * (1 + q * 0.35) * (e === target ? 0.65 : 1) * (e === tapped ? 0.2 : 1);
      if (s < bs && los(G.x, G.y, e.x, e.y)) {
        bs = s;
        best = e;
      }
    }
  return best;
}
let tapped = null;
