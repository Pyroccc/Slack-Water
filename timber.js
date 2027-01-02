// Slack Water: fallen timber, road barriers and the old bridges over the creeks, and what an anomaly does to whatever is
// standing in it.

/* ---------- cover, carved ---------- */
function coverCast(kind, o, L, k = 0) {
  // false until the picture is there. kind is log, pil or jer; k picks between two of a kind
  const { x, y, w, h } = o,
    along = w >= h,
    len = along ? w : h,
    small = kind === 'jer' && len < 36,
    n = kind + (small ? (along ? 4 : 3) : k * 2 + (along ? 1 : 2)),
    cx = x + w / 2,
    cy = y + h / 2;
  if (!CAST[n]?.im) return false;
  const s = small ? len / 25 : len / 50;
  underIt(cx, cy, len * 0.5, len * 0.24);
  return cast(
    n,
    cx,
    cy,
    L.map(v => v * 1.08),
    s
  );
}

/* ---------- bridges: wherever a lane crosses a creek ---------- */
const SPANS = [];
for (const b of blocks) {
  if (b.k !== 'creek') continue;
  const w = BK[b.c - 1 + ',' + b.r],
    e = BK[b.c + 1 + ',' + b.r];
  b.spw = w?.k === 'creek' || /falls/.test(w?.k || '') || b.c === bankAt(b.r);
  b.spe = e?.k === 'creek';
  if (b.spw) SPANS.push({ x: b.x - ST, y: b.y + 90, wood: isRural(b.c, b.r), id: SPANS.length });
}
const onSpan = (x, y) => SPANS.some(s => x > s.x && x < s.x + 100 && y > s.y - 14 && y < s.y + 166);
{
  const strip = (g, x, w, fadeL, fadeR) => {
    // creek water laid over the gap, melting into what is already there
    const c = document.createElement('canvas'),
      k = CS;
    c.width = Math.ceil(w * k);
    c.height = Math.ceil(158 * k);
    const q = c.getContext('2d'),
      oX = X;
    q.scale(k, k);
    X = q;
    try {
      layTile(TWATER(), 0, 0, w, 158);
    } finally {
      X = oX;
    }
    q.setTransform(k, 0, 0, k, 0, 0);
    q.globalCompositeOperation = 'source-over';
    let u = q.createLinearGradient(0, 0, 0, 158);
    u.addColorStop(0, '#0a1214b0');
    u.addColorStop(0.22, '#0a121420');
    u.addColorStop(0.78, '#0a121420');
    u.addColorStop(1, '#0a1214b0');
    q.fillStyle = u;
    q.fillRect(0, 0, w, 158);
    q.globalCompositeOperation = 'destination-in';
    u = q.createLinearGradient(0, 0, w, 0);
    u.addColorStop(0, fadeL ? '#0000' : '#000');
    if (fadeL) u.addColorStop(Math.min(0.9, 14 / w), '#000');
    if (fadeR) u.addColorStop(Math.max(0.1, 1 - 20 / w), '#000');
    u.addColorStop(1, fadeR ? '#0000' : '#000');
    q.fillStyle = u;
    q.fillRect(0, 0, w, 158);
    g.drawImage(c, x, ST + 86, w, 158);
  };
  const c0 = chunk;
  chunk = b => {
    const o = c0(b);
    if (!o || o.br || !(b.spw || b.spe) || !REELS.deck1 || !REELS.deck2) return o;
    o.br = 1;
    const g = o.getContext('2d');
    g.save();
    g.setTransform(CS, 0, 0, CS, 0, 0);
    if (b.spe) strip(g, CW - 24, 26, 1, 0);
    if (b.spw) {
      strip(g, 0, 128, b.c === bankAt(b.r) ? 1 : 0, 1);
      const u = g.createLinearGradient(94, 0, 128, 0);
      u.addColorStop(0, 'rgba(2,5,7,.72)');
      u.addColorStop(1, 'rgba(2,5,7,0)');
      g.fillStyle = u;
      g.fillRect(94, ST + 92, 34, 150);
      g.imageSmoothingQuality = 'high';
      g.drawImage(isRural(b.c, b.r) ? REELS.deck1 : REELS.deck2, 0, ST + 75, 118, 190);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#b9b2ab';
      g.fillRect(0, ST + 75, 100, 180);
    }
    g.restore();
    return o;
  };
  // the rail, what is left of it
  drawExtras.after((Q, vis) => {
    if (G.in || !CAST.rail1.im) return;
    for (const s of SPANS) {
      if (!s.wood || !vis(s.x + 50, s.y + 75, 190)) continue;
      for (let i = 0; i < 8; i++) {
        const q = hq_(s.id, i, 3);
        if (q > 0.88) continue;
        const x = s.x + (i < 4 ? 5 : 95),
          y = s.y + 18.75 + (i % 4) * 37.5;
        Q.push([
          x + y,
          7,
          () =>
            still('br' + s.id + '_' + i, x, y, 26, 44, 20, () =>
              cast(
                q < 0.24 ? 'rail2' : 'rail1',
                x,
                y,
                lit(x, y).map(v => v * 1.12 + 0.03)
              )
            ),
          { x: x - 2, y: y - 18, w: 4, h: 36, z: 26 }
        ]);
      }
    }
  });
}

/* ---------- things that stand in an anomaly ---------- */
// The ground was already moving under them. Now they go with it: dragged round and half swallowed, pressed flat, set
// rocking, or torn between two places. Where you can hide behind them does not change.
const HOLDS = { under: 1, gyre: 1, press: 1, high: 1, shift: 1, loom: 1, hollow: 1, gust: 1, volt: 1, arc: 1 };
function gripOn(x, y, half = 0) {
  let best = null;
  for (const s of nearSnags()) {
    if (!HOLDS[s.k] || !live(s)) continue;
    const r = SNAGS[s.k].r * (TINY[s.k] ? 1.5 : 1.02),
      d = Math.max(0, hyp(s.x - x, s.y - y) - half * 0.8);
    if (d < r && (!best || d / r < best.f)) best = { s, d, f: d / r };
  }
  return best;
}
// anything standing in one is drawn through here: w, h are its footprint, kind is 'tree' for things held at the root
function heldIn(x, y, w, h, kind, draw) {
  const cx = x + w / 2,
    cy = y + h / 2,
    A = gripOn(cx, cy, Math.max(w, h) / 2);
  if (!A) return draw();
  const { s, f } = A,
    p = iso(cx, cy),
    c = iso(s.x, s.y),
    k = Math.min(1, (1 - f) * 1.7),
    t = calm ? 0 : tick,
    ph = (cx * 0.37 + cy * 0.21) % 6.28,
    side = clamp((c[0] - p[0]) / 60, -1, 1),
    tree = kind === 'tree',
    spin = s.k === 'under' || s.k === 'gyre';
  let twice = 0;
  X.save();
  X.translate(p[0], p[1]);
  if (tree) {
    // rooted, so it bends: every branch pulled the way the air is going
    const h = spin ? 0.3 : s.k === 'hollow' ? 0.26 : s.k === 'gust' ? 0.14 : 0.08;
    X.transform(1, 0, -(side * h * k + Math.sin(t * 2.1 + ph) * 0.05 * k), 1 - (s.k === 'press' ? 0.25 * k : 0), 0, 0);
  } else if (kind === 'loose' && spin) {
    // light enough to be carried: round its own spot, and round itself
    const a = t * 0.9 + ph;
    X.translate(Math.cos(a) * 9 * k, Math.sin(a) * 4.5 * k - 3 * k);
    X.scale(1, 0.62);
    X.rotate(t * 0.55 * (0.4 + k) + ph);
    X.scale(1, 1.6);
  } else if (spin) {
    const half = (w + h) * 0.45 + 8,
      sink = 3 + 9 * k;
    X.beginPath(); // what is under the turning ground is not there to be seen
    X.rect(-half * 2, -120, half * 4, 120 - sink * 0.2);
    X.ellipse(0, -sink * 0.2, half * 1.15, half * 0.42 - sink * 0.5, 0, 0, 3.1416);
    X.clip();
    X.translate(Math.cos(t * 1.4 + ph) * 3 * k, sink + Math.sin(t * 1.4 + ph) * 1.6 * k);
    X.rotate((side || 0.4) * 0.27 * k + Math.sin(t * 1.9 + ph) * 0.045);
    X.transform(1, 0, -side * 0.16 * k + Math.sin(t * 1.1 + ph) * 0.05, 1, 0, 0);
  } else if (s.k === 'press') X.scale(1 + 0.12 * k, 1 - (0.4 + 0.05 * Math.sin(t * 5)) * k);
  else if (s.k === 'high') {
    X.translate(0, 2 + Math.sin(t * 1.3 + ph) * 3 * k);
    X.rotate(Math.sin(t * 0.9 + ph) * 0.07 * k);
  } else if (s.k === 'hollow') {
    X.transform(1 - 0.14 * k, 0, -side * 0.5 * k, 1 + 0.1 * k, side * 5 * k, 0);
    X.translate(Math.sin(t * 31 + ph) * 0.5 * k, 0);
  } else if (s.k === 'shift') twice = 1;
  else if (s.k === 'loom') X.transform(1, 0, Math.sin(t * 17 + ph) * 0.02 * k - side * 0.07 * k, 1, 0, 0);
  else X.translate(Math.sin(t * 47 + ph) * 0.6 * k, Math.abs(Math.sin(t * 23 + ph)) * -0.9 * k);
  X.translate(-p[0], -p[1]);
  draw();
  if (twice) {
    // where it was, or where it will be
    X.globalAlpha *= 0.34 + 0.16 * Math.sin(t * 2.3 + ph);
    X.translate(9 + Math.sin(t * 0.8 + ph) * 5, -5 + Math.cos(t * 0.7) * 3);
    draw();
  }
  X.restore();
  if (tree) return;
  if (spin && LV && kind !== 'loose') {
    // the ground closing over its foot
    const foot = (w + h) * 0.5 + 12;
    X.save();
    X.translate(p[0], p[1] + 5);
    X.beginPath();
    X.rect(-foot, -1, foot * 2, foot);
    X.clip();
    X.globalAlpha = 0.45 + 0.4 * k;
    X.scale(1, 0.5);
    X.rotate(t * -1.5 + ph);
    X.drawImage(sa(s.k === 'gyre' ? 'dust' : 'swirl'), -foot, -foot, foot * 2, foot * 2);
    X.restore();
  }
  if ((s.k === 'volt' || s.k === 'arc') && !calm && Math.sin(t * 9 + ph) > 0.55) {
    X.save();
    X.globalCompositeOperation = 'lighter';
    const q = (w + h) * 0.3;
    bolt_([p[0] + R(-q, q), p[1] - R(4, 24)], [p[0] + R(-q, q), p[1] - R(4, 24)], 0.8, '#9cc8ff', 4);
    X.restore();
  }
}
{
  const d0 = drawLow,
    SOLIDK = { cv: 1, low: 1, car: 1, tree: 1, grave: 1 };
  drawLow = o => {
    const big = Math.max(o.w, o.h);
    if (G.in || o.z || !gripOn(o.x + o.w / 2, o.y + o.h / 2, big / 2)) return d0(o);
    // a long run of wall or rail is held at its foot, like a tree
    heldIn(o.x, o.y, o.w, o.h, big > 120 && o.k !== 'car' ? 'tree' : o.k, () => (SOLIDK[o.k] ? drawLow0(o) : d0(o)));
  };
  // and the rest of what is lying about: crates, piles, bodies, lamps, posts, signs
  const q0 = drawQueue;
  drawQueue = (Q, nd) => {
    if (!G.in && nearSnags().length)
      for (const q of Q) {
        const [key, t, o, b] = q;
        let x, y, w, h, kind;
        if (t === 3 || t === 4) [x, y, w, h] = [o.x - 14, o.y - 11, 28, 22];
        else if (t === 5) [x, y, w, h, kind] = [o.x - 6, o.y - 6, 12, 12, 'tree'];
        else if (t === 7 && q[4]) [x, y, w, h, kind] = [q[4].x - 9, q[4].y - 9, 18, 18, 'loose'];
        else if (t === 7 && b && b.w <= 60 && b.h <= 60 && b.z <= 160) {
          ({ x, y, w, h } = b);
          kind = b.z > 60 ? 'tree' : b.z <= 30 ? 'loose' : '';
        } else continue;
        if (!gripOn(x + w / 2, y + h / 2, Math.max(w, h) / 2)) continue;
        q[1] = 7;
        q[2] = () => heldIn(x, y, w, h, kind, () => q0([[key, t, o, b]], nd));
      }
    q0(Q, nd);
  };
}

/* ---------- silt that wanders ---------- */
const SMK = [];
const smokeOf = lum => {
  // the bank, as dark as the street it is on
  const i = clamp(Math.round(lum * 6 + 0.6), 2, 6);
  if (SMK[i] || !REELS.smoke) return SMK[i];
  const c = document.createElement('canvas'),
    m = REELS.smoke;
  c.width = m.width;
  c.height = m.height;
  const g = c.getContext('2d');
  g.drawImage(m, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(9,11,12,${(1 - i / 6) * 0.62})`;
  g.fillRect(0, 0, c.width, c.height);
  return (SMK[i] = c);
};
// what the crabs let go of: it does not rise, it pours out along the ground and lies there
function ventArt(g, r, al) {
  const L = lit(g.x, g.y),
    m = smokeOf(((L[0] + L[1] + L[2]) / 3) * 0.75),
    b = iso(g.x, g.y),
    t = calm ? 0 : tick;
  X.save();
  X.save();
  X.translate(b[0], b[1]);
  X.scale(1, 0.58);
  const q = X.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.05);
  q.addColorStop(0, `rgba(30,33,18,${0.5 * al})`);
  q.addColorStop(0.8, `rgba(44,44,24,${0.38 * al})`);
  q.addColorStop(1, 'rgba(30,32,18,0)');
  X.fillStyle = q;
  X.fillRect(-r * 1.05, -r * 1.05, r * 2.1, r * 2.1);
  X.restore();
  if (m)
    for (let i = 0; i < [6, 9, 13][LV]; i++) {
      const a = i * 2.4 + t * 0.22 * (i % 2 ? 1 : -1),
        d = r * (0.2 + ((i * 5) % 7) * 0.105),
        p = iso(g.x + Math.cos(a) * d, g.y + Math.sin(a) * d, 5 + (i % 3) * 5),
        w = r * (0.95 + 0.25 * Math.sin(i * 3.1));
      X.globalAlpha = 0.5 * al;
      X.translate(p[0], p[1]);
      X.rotate(Math.sin(t * 0.3 + i) * 0.2);
      X.drawImage(m, (i % 4) * 128, 0, 128, 128, -w / 2, -w * 0.24, w, w * 0.48);
      X.rotate(-Math.sin(t * 0.3 + i) * 0.2);
      X.translate(-p[0], -p[1]);
    }
  X.restore();
}
// The Silt Veil: a standing bank of round heads of silt (carve.js, made by tools/art/sculpt/veil.py). Each head keeps its
// place. Some slowly rise and thin out while others form under them, so it rolls without swaying.
const VPUFF = 176,
  VSHADE = [];
function veilShade(x, y, drop) {
  // the heads in the light that reaches this spot: seven steps of brightness, plain or by firelight
  const L = lit(x, y),
    lum = (L[0] + L[1] + L[2]) / 3,
    warm = L[0] - L[2] > 0.16 ? 1 : 0,
    n = clamp(Math.round(lum * 7.4 - drop), 0, 6),
    i = n * 2 + warm;
  if (VSHADE[i] || !REELS.veil) return VSHADE[i];
  const c = document.createElement('canvas'),
    m = REELS.veil,
    f = 0.34 + 0.11 * n,
    g = c.getContext('2d');
  c.width = m.width;
  c.height = m.height;
  g.drawImage(m, 0, 0);
  g.globalCompositeOperation = 'source-atop'; // over the silt only, so its soft edges stay clean
  g.fillStyle = `rgba(4,6,9,${1 - f})`;
  g.fillRect(0, 0, c.width, c.height);
  if (warm) {
    g.fillStyle = 'rgba(112,58,22,.22)';
    g.fillRect(0, 0, c.width, c.height);
  }
  return (VSHADE[i] = c);
}
const VHEADS = {};
const veilHeads = n =>
  // each head, back to front: [which picture, whether it rolls and when, then x, y, height and size standing, then broken up].
  // Standing, three even rings of like-sized heads make a low round dome
  (VHEADS[n] ??= Array.from({ length: n }, (_, i) => {
    const low = Math.round(n * 0.48),
      mid = Math.round(n * 0.36),
      [k, m, out, up] =
        i < low
          ? [i, low, 0.55, 0]
          : i < low + mid
            ? [i - low, mid, 0.42, 0.5]
            : [i - low - mid, n - low - mid, 0.17, 1],
      a = 0.785 + ((k + up) / m) * 6.2832,
      u = i / (n - 1),
      b = i * 2.4,
      q = (0.2 + 0.46 * (((i * 7) % n) / n)) * (1 - u * u * 0.4);
    return [
      i % 6,
      i % 2 && up < 1 ? i * 0.255 : 0,
      [Math.cos(a) * out, Math.sin(a) * out, up, 1.12 + (i % 3) * 0.04],
      [Math.cos(b) * q, Math.sin(b) * q, u, (1.45 - u * 0.5) * (0.82 + (i % 4) * 0.12)]
    ];
  }).sort((a, b) => a[2][0] + a[2][1] + a[2][2] * 0.2 - b[2][0] - b[2][1] - b[2][2] * 0.2));
function veilArt(v) {
  if (!REELS.veil) return;
  const b = iso(v.x, v.y),
    M = X.getTransform(),
    sx = M.a * b[0] + M.c * b[1] + M.e,
    sy = M.b * b[0] + M.d * b[1] + M.f,
    far = (v.r * 2 + 40) * M.a;
  if (sx < -far || sy < -far || sx > X.canvas.width + far || sy > X.canvas.height + far + 150 * M.a) return; // off the screen
  const t = calm ? 0 : tick,
    ph = v.ph || 0,
    s = v.st ? smooth(0, 1.6, v.T - v.l) : 0, // how far it has come apart
    tall = 46 - 8 * s,
    wide = 1 + 0.32 * s,
    near = smooth(v.r - 12, v.r + 46, hyp(v.x - G.x, v.y - G.y)),
    al = v.k * (0.42 + 0.58 * near), // thinner round you, so you can still see
    head = (i, x, y, z, w, h, a, drop) => {
      const m = veilShade(x, y, drop);
      if (!m || a < 0.01) return;
      const p = iso(x, y, z);
      X.globalAlpha = a;
      X.drawImage(m, i * VPUFF, 0, VPUFF, VPUFF, p[0] - w / 2, p[1] - h / 2, w, h);
    };
  X.save();
  head(0, v.x, v.y, 0, v.r * 2.7, v.r * 1.4, 0.6 * al, 9); // the dark under it
  // what spills off the foot, out to where it starts to hurt
  for (let i = 0; i < 9; i++) {
    const c = (t * 0.045 + i * 0.382) % 1,
      a = i * 0.698 + ph,
      q = v.r * (0.5 + 0.34 * c);
    head(
      (i * 5) % 6,
      v.x + Math.cos(a) * q,
      v.y + Math.sin(a) * q,
      5,
      v.r * (0.95 + 0.4 * c),
      v.r * (0.52 + 0.14 * c),
      Math.sin(c * 3.1416) * 0.34 * al,
      0.2
    );
  }
  for (const [i, roll, one, two] of veilHeads([11, 16, 21][LV])) {
    const [dx, dy, u, size] = one.map((q, j) => q + (two[j] - q) * s),
      c = roll ? (t * 0.055 + roll + ph) % 1 : 0.5, // neighbours take turns, so the bank as a whole stays put
      w = v.r * size * (roll ? 0.86 + 0.28 * c : 1) * (1 - 0.14 * s);
    head(
      i,
      v.x + dx * v.r * wide,
      v.y + dy * v.r * wide,
      20 + u * tall + (c - 0.5) * (12 + 12 * s),
      w,
      w * (0.92 - 0.2 * s),
      (roll ? Math.sin(c * 3.1416) : 1) * (0.6 - 0.14 * u - 0.17 * s) * al,
      1 - u * 1.3 + (dx - dy) * 1.13
    ); // paler toward the top left, where the light is
  }
  // grit turning over in it, seen only where the light catches
  if (LV) {
    X.fillStyle = tint(
      '#d6d0a0',
      lit(v.x, v.y).map(q => Math.max(q, 0.45)),
      1.1
    );
    for (let i = 0; i < 16; i++) {
      const u = (t * 0.05 + i * 0.0625) % 1,
        a = i * 2.1 + t * 0.12,
        q = v.r * (0.25 + ((i * 3) % 7) / 10),
        p = iso(v.x + Math.cos(a) * q, v.y + Math.sin(a) * q, 4 + u * tall);
      X.globalAlpha = Math.sin(u * 3.1416) * 0.75 * al;
      X.fillRect(p[0], p[1], 1.2, 1.2);
    }
  }
  X.restore();
}

/* ---------- a Stray Charge: a knot of current, and the iron it has picked up ---------- */
const PLN = 24,
  PLS = 112;
const ORBIRON = [
  [
    [-3, -0.7],
    [3.4, -0.4],
    [3, 0.6],
    [-3, 0.7]
  ],
  [
    [-1.6, -1.4],
    [1.2, -1.8],
    [2, 0.6],
    [-0.4, 1.7]
  ],
  [
    [-2.2, 0.2],
    [0, -1.6],
    [2.4, -0.2],
    [0.4, 0.5]
  ],
  [
    [-1, -1],
    [1, -1],
    [1.2, 1],
    [-1.1, 1]
  ]
];
function orbArt(e) {
  const p = iso(e.x, e.y),
    hot = Math.min(1, e.fl || 0),
    pu = 0.5 + 0.5 * Math.sin(e.ph || 0),
    t = calm ? 0 : tick,
    x = p[0],
    y = p[1] - 40 + Math.sin(tick * 1.6 + e.id) * 4,
    r = 16 + pu * (0.8 + hot * 5) + hot * 3,
    m = REELS.plas;
  X.save();
  // it lights the ground it hangs over, and burns a mark there
  X.globalAlpha = 0.5;
  X.fillStyle = '#04060a';
  X.beginPath();
  X.ellipse(x, p[1], 12, 5.6, 0, 0, 7);
  X.fill();
  X.globalAlpha = 1;
  const n = [4, 7, 9][LV],
    iron = back => {
      for (let i = 0; i < n; i++) {
        const w = 1.1 + (i % 3) * 0.55 + hot * 2.2,
          a = t * w * (i % 2 ? 1 : -1) + i * 2.4 + e.id,
          tilt = 0.5 + Math.sin(i * 1.9) * 0.8,
          R_ = r * (1.22 + (i % 4) * 0.13),
          z = Math.sin(a);
        if (z < 0 !== back) continue;
        const u = Math.cos(a) * R_,
          v = z * R_ * 0.34 + Math.cos(a) * R_ * tilt * 0.45;
        X.save();
        X.translate(x + u, y + v);
        X.rotate(a * 2.3 + i);
        X.scale(0.85 + z * 0.2, 0.85 + z * 0.2);
        X.beginPath();
        ORBIRON[i % 4].forEach((q, j) => (j ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])));
        X.closePath();
        X.fillStyle = back ? '#1c2836' : '#0c0f14';
        X.fill();
        X.strokeStyle = `rgba(150,196,255,${back ? 0.35 : 0.8})`;
        X.lineWidth = 0.45;
        X.stroke();
        X.restore();
        if (!back && LV && !calm && Math.sin(t * 13 + i * 5) > 0.86) {
          X.globalCompositeOperation = 'lighter';
          bolt_([x + u * 0.55, y + v * 0.55], [x + u, y + v], 0.6, '#cfe3ff', 2);
          X.globalCompositeOperation = 'source-over';
        }
      }
    };
  iron(true);
  X.globalCompositeOperation = 'lighter';
  shineAt(x, y, r * 3.1, hot > 0.3 ? '#7f8cff' : '#3f6fd8', 0.3 + 0.16 * pu + hot * 0.25);
  X.save();
  X.translate(x, p[1]);
  X.scale(1, 0.5);
  X.translate(-x, -p[1]);
  shineAt(x, p[1], 44, '#4a7de0', 0.4 + 0.2 * pu);
  X.restore();
  if (m) {
    // where it has just been hangs a moment behind it
    const T = (e.tr ??= []);
    if (!T.length || hyp(T[0][0] - e.x, T[0][1] - e.y) > 5) {
      T.unshift([e.x, e.y]);
      if (T.length > 4) T.length = 4;
    }
    const f = t * (15 + hot * 26) + e.id * 5,
      F = Math.floor(f),
      d = (j, a, X_, Y_, R_) => {
        X.globalAlpha = a;
        const w = R_ * 1.18;
        X.drawImage(m, (((j % PLN) + PLN) % PLN) * PLS, 0, PLS, PLS, X_ - w, Y_ - w, w * 2, w * 2);
      };
    if (LV)
      for (let i = 1; i < T.length; i++) {
        const q = iso(T[i][0], T[i][1]);
        d(F - i * 2, 0.2 - i * 0.045, q[0], y + (q[1] - p[1]), r * (1 - i * 0.09));
      }
    d(F, 1 - (f - F) * 0.75, x, y, r);
    d(F + 1, 0.25 + (f - F) * 0.75, x, y, r);
    if (hot > 0.15) d(F + 9, hot * (0.3 + 0.6 * pu), x, y, r * 1.12);
  }
  X.globalAlpha = 1;
  if (!calm && Math.sin(t * 5.3 + e.id) + Math.sin(t * 8.7) > 0.7 - hot) {
    // it feels about for the ground
    const q = [x + Math.sin(Math.floor(t * 9) * 2.7) * 24, p[1] + Math.cos(Math.floor(t * 9) * 1.9) * 9];
    X.globalAlpha = 0.5;
    bolt_([x, y + r * 0.8], q, 2.4, '#2f5fc8', 4);
    X.globalAlpha = 0.9;
    bolt_([x, y + r * 0.8], q, 0.8, '#dceaff', 4);
    shineAt(q[0], q[1], 9, '#8fb6ff', 0.7);
  }
  X.globalCompositeOperation = 'source-over';
  iron(false);
  X.restore();
}

/* ---------- the Carousel's stream: river water, going up ---------- */
function riseArt(s, t) {
  const p = iso(s.x, s.y),
    m = REELS.rise,
    L = lit(s.x, s.y),
    b = clamp(((L[0] + L[1] + L[2]) / 3) * 1.15 + 0.16, 0.22, 1),
    H = 316;
  if (!m) return;
  X.save();
  X.translate(p[0], p[1]);
  // the pool it leaves by: dark, dished, and drawn in toward the middle
  let g = X.createRadialGradient(0, 0, 2, 0, 0, 34);
  g.addColorStop(0, `rgba(${(30 * b) | 0},${(46 * b) | 0},${(48 * b) | 0},.95)`);
  g.addColorStop(0.55, `rgba(${(12 * b) | 0},${(20 * b) | 0},${(22 * b) | 0},.9)`);
  g.addColorStop(1, 'rgba(8,10,10,0)');
  X.save();
  X.scale(1, 0.48);
  X.fillStyle = g;
  X.beginPath();
  X.arc(0, 0, 34, 0, 7);
  X.fill();
  X.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) {
    const k = 1 - ((t * 0.34 + i / 4) % 1);
    X.strokeStyle = `rgba(${(170 * b) | 0},${(192 * b) | 0},${(188 * b) | 0},${0.32 * Math.sin(k * 3.14)})`;
    X.beginPath();
    X.arc(0, 0, 7 + k * 25, i + k * 2, i + k * 2 + 4.4);
    X.stroke();
  }
  X.restore();
  const w = y => {
      // a wide foot, a rope of it, then it comes apart
      const u = y / H;
      return (
        (4.6 + 9 * Math.exp(-y / 9) + 1.3 * Math.sin(y * 0.05 - t * 1.6) + 0.8 * Math.sin(y * 0.13 - t * 3.1)) *
        (1 - u * 0.55)
      );
    },
    mx = y => (Math.sin(y * 0.017 - t * 0.7) * 6 + Math.sin(y * 0.041 - t * 1.3) * 2) * Math.min(1, y / 80);
  for (let y = 0, st = 1.5; y < H; y += st) {
    st = y < 36 ? 1.5 : LV ? 4 : 7;
    const u = y / H,
      q = w(y),
      sy = (((y * 1.5 - t * 118) % 256) + 256) % 256,
      gap =
        u > 0.52
          ? clamp((Math.sin(y * 0.21 - t * 4.2) + Math.sin(y * 0.087 - t * 2.3) + 1.5 - (u - 0.52) * 5.6) * 1.3, 0, 1)
          : 1;
    X.globalAlpha = gap * (1 - u * u * 0.7) * 0.94;
    if (X.globalAlpha < 0.03) continue;
    X.drawImage(m, 0, Math.min(sy, 256 - st * 1.5), 48, st * 1.5, mx(y) - q, -y - st, q * 2, st + 0.6);
  }
  // night takes the light out of it, as it does everything
  X.globalAlpha = 1;
  // beads, long at first and round by the top
  for (let i = 0; i < [14, 26, 38][LV]; i++) {
    const u = (t * (0.13 + (i % 5) * 0.022) + i * 0.137) % 1,
      y = H * (0.2 + u * 0.98),
      o = Math.sin(i * 7.3) * (3 + u * 15) + mx(Math.min(y, H)),
      z = 0.6 + ((i * 13) % 7) * 0.17,
      a = Math.sin(u * 3.14) * 0.85;
    X.fillStyle = `rgba(${(120 * b) | 0},${(146 * b) | 0},${(146 * b) | 0},${a})`;
    X.beginPath();
    X.ellipse(o, -y, z, z * (2.6 - u * 1.4), 0, 0, 7);
    X.fill();
    X.fillStyle = `rgba(${(236 * b) | 0},${(244 * b) | 0},${(240 * b) | 0},${a * 0.8})`;
    X.fillRect(o - z * 0.4, -y - z * 0.8, z * 0.45, z * 0.7);
  }
  if (LV) {
    // spray round the foot
    X.globalCompositeOperation = 'lighter';
    shineAt(0, -6, 26, '#8fa5a2', 0.16 * b);
    shineAt(0, -2, 13, '#a9bdb9', 0.2 * b);
  }
  X.restore();
}

/* ---------- walking up to the tree you are about to cut (works.js) ---------- */
stepWorld.before(dt => {
  const w = WALKUP;
  if (!w) return;
  const d = hyp(w.x - G.x, w.y - G.y);
  if (d < 4) {
    WALKUP = null;
    G.x = w.x;
    G.y = w.y;
    return w.then();
  }
  // your own feet, a shot, or something in the way ends it
  if (G.dead || G.in || using || inp.fire || hyp(inp.mx || 0, inp.my || 0) > 0.25 || (w.t += dt) > 1.6 || d > w.b + 6) {
    WALKUP = null;
    return;
  }
  w.b = Math.min(w.b, d);
  const v = Math.min(d, 118 * dt),
    x = G.x + ((w.x - G.x) / d) * v,
    y = G.y + ((w.y - G.y) / d) * v;
  if (!openAt(x, y, 7)) {
    WALKUP = null;
    return;
  }
  G.ang = Math.atan2(w.y - G.y, w.x - G.x);
  G.step = (G.step || 0) + v;
  G.x = x;
  G.y = y;
});
startWorld.before(() => {
  WALKUP = null;
});

/* ---------- nothing stands in the middle of anything else ---------- */
{
  const gone = o => {
      o.x = o.y = -9999;
    },
    trees = [...new Set([...grid.values()].flat())].filter(s => s.t === 'tree' && s.x < W && s.x > 0);
  const nearTree = (x, y, r) => trees.filter(s => s.x > 0 && hyp(s.x + 8 - x, s.y + 8 - y) < r);
  for (const p of PYRES) {
    for (const s of nearTree(p.x, p.y, 58)) gone(s);
    for (const f of FELL) if (hyp(f.x - p.x, f.y - p.y) < 56) gone(f);
  }
  for (const s of trees) if (s.x > 0) for (const o of nearTree(s.x + 8, s.y + 8, 20)) if (o !== s) gone(o);
  for (const f of FELL) if (f.x > 0 && !openAt(f.x, f.y, 8)) gone(f);
  // crates and sticks are dealt out afresh for every game
  startWorld.after(() => {
    for (const p of PYRES)
      for (const L of [CRATES, STICKS])
        for (const o of L) if (o.x > 0 && Math.abs(o.x - p.x) < 46 && Math.abs(o.y - p.y) < 46) gone(o);
  });
}
