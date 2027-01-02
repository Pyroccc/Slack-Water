// Slack Water: lighting engine, weather and film finish.
// A low-resolution light map is built each frame. Every light is a colored gradient clipped to the area it can really
// reach (rays cast to wall corners), added together, then multiplied over the painted world.
const SET = {
  stamup: 0, // the stamina bar: 0 under the quick slots, 1 over them
  gfx: 0,
  bright: 1,
  grain: 1,
  shake: 1,
  flash: 1,
  blood: 1,
  lefty: 0,
  ...(() => {
    try {
      return JSON.parse(localStorage.getItem('slackwater-set')) || {};
    } catch {
      return {};
    }
  })()
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (calm && !SET.own) {
  // the device asks for less motion; a choice made by hand in Settings outranks it
  SET.flash = 0;
  SET.shake = 0;
}
let LC = document.createElement('canvas');
let LX = LC.getContext('2d', { willReadFrequently: true });
const LS = 4; // one light pixel per 4 screen pixels

const LBL = [];
let slow = 0,
  lowQ = false,
  bolt = 0,
  hits = [];

/* ---------- ray casting ---------- */
function nearRects(x, y, r) {
  const S_ = new Set();
  for (let i = Math.floor((x - r) / GC); i <= Math.floor((x + r) / GC); i++)
    for (let j = Math.floor((y - r) / GC); j <= Math.floor((y + r) / GC); j++) {
      const L = grid.get(gk(i, j));
      if (L)
        for (const s of L)
          if (
            opaque(s) &&
            s.x < x + r &&
            s.x + s.w > x - r &&
            s.y < y + r &&
            s.y + s.h > y - r &&
            !(x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h)
          )
            S_.add(s);
    }
  return [...S_];
}
const near2 = (s, x, y) => {
  const a = x < s.x ? s.x - x : x > s.x + s.w ? x - s.x - s.w : 0,
    b = y < s.y ? s.y - y : y > s.y + s.h ? y - s.y - s.h : 0;
  return a * a + b * b;
};
function castPoly(x, y, r, a0, a1, edges) {
  // returns [angle, x, y] points in order
  const rs = nearRects(x, y, r),
    full = a0 === undefined,
    A = [],
    m = full ? 0 : (a0 + a1) / 2,
    hw = full ? Math.PI : (a1 - a0) / 2,
    push = a => {
      let d = a - m;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) <= hw + 1e-6) A.push(d);
    };
  const n = full ? 28 : 12;
  for (let i = 0; i <= n; i++) A.push(-hw + (2 * hw * i) / n);
  if (edges) A.push(...edges);
  for (const s of rs)
    for (const [cx, cy] of [
      [s.x, s.y],
      [s.x + s.w, s.y],
      [s.x, s.y + s.h],
      [s.x + s.w, s.y + s.h]
    ]) {
      const dx = cx - x,
        dy = cy - y;
      if (dx * dx + dy * dy > r * r * 1.1) continue;
      const a = Math.atan2(dy, dx);
      push(a - 0.0007);
      push(a + 0.0007);
    }
  A.sort((a, b) => a - b);
  const P = [];
  const N = rs.length,
    X0 = new Float64Array(N),
    X1 = new Float64Array(N),
    Y0 = new Float64Array(N),
    Y1 = new Float64Array(N),
    Z = new Float64Array(N);
  rs.sort((p, q) => near2(p, x, y) - near2(q, x, y));
  for (let i = 0; i < N; i++) {
    const q = rs[i];
    X0[i] = q.x - x;
    X1[i] = q.x + q.w - x;
    Y0[i] = q.y - y;
    Y1[i] = q.y + q.h - y;
    Z[i] = Math.sqrt(near2(q, x, y));
  } // nearest first, so a ray can stop at its first wall
  for (const d of A) {
    const a = d + m,
      ux = Math.cos(a) || 1e-9,
      uy = Math.sin(a) || 1e-9;
    let t = r,
      hit = 0;
    const iu = 1 / ux,
      iv = 1 / uy;
    for (let i = 0; i < N; i++) {
      if (Z[i] >= t) break;
      let ax = X0[i] * iu,
        bx = X1[i] * iu,
        ay = Y0[i] * iv,
        by = Y1[i] * iv,
        q;
      if (ax > bx) {
        q = ax;
        ax = bx;
        bx = q;
      }
      if (ay > by) {
        q = ay;
        ay = by;
        by = q;
      }
      const lo = ax > ay ? ax : ay,
        hi = bx < by ? bx : by;
      if (hi >= lo && lo > 0 && lo < t) {
        t = lo;
        hit = 1;
      }
    }
    if (hit) t = Math.min(r, t + 11);
    P.push([d, x + ux * t, y + uy * t]);
  }
  return P;
}
function trace(c, P, x, y, cone) {
  c.beginPath();
  if (cone) c.moveTo(x, y);
  for (const p of P) if (!cone || Math.abs(p[0]) <= cone + 1e-6) c.lineTo(p[1], p[2]);
  c.closePath();
}
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function shine(P, x, y, r, c, a, cone) {
  const g = LX.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(0.35, rgba(c, a * 0.52));
  g.addColorStop(0.7, rgba(c, a * 0.14));
  g.addColorStop(1, rgba(c, 0));
  LX.fillStyle = g;
  if (P) trace(LX, P, x, y, cone);
  else {
    LX.beginPath();
    LX.arc(x, y, r, 0, 7);
  }
  LX.fill();
}

/* ---------- fixed lamps and fires ---------- */
const FIXED = [];
const FIRE = [255, 138, 62],
  OILC = [255, 196, 122],
  SODIUM = [255, 176, 108],
  COLD = [168, 206, 214];
for (const b of blocks) {
  const q = Math.abs(Math.sin(b.c * 12.9 + b.r * 78.2) * 43758.5) % 1;
  if (b.an) {
    if (b.ad === 'Y') FIXED.push({ x: b.x + 150, y: b.y + 150, r: 250, c: FIRE, a: 0.95, k: 'fire' });
    FIXED.push({
      x: b.ad === 'E' ? b.x + b.w - 26 : b.x - 14,
      y: b.ad === 'E' ? b.y + b.h - 26 : b.y + 60,
      r: 200,
      c: SODIUM,
      a: 0.7,
      k: 'lamp'
    });
  } else if (b.f) {
    FIXED.push(
      ...HALLAT.lamps.map(([x, y]) => ({ x: b.x + x, y: b.y + y, r: 185, c: HOMELOOK[b.f].light, a: 0.85, k: 'oil' })),
      { x: b.x + HALLAT.fire[0], y: b.y + HALLAT.fire[1], r: 215, c: FIRE, a: 0.8, k: 'fire' },
      { x: b.x - 14, y: b.y + b.h / 2 - 50, r: 190, c: b.f === 'surv' ? COLD : SODIUM, a: 0.7, k: 'lamp' }
    );
  }
  if (b.dn && b.dd) FIXED.push({ x: b.x + 90, y: b.y + 236, r: 270, c: [255, 92, 48], a: 0.95, k: 'fire' });

  if (!b.f && q > 0.5)
    FIXED.push({
      x: b.x - 14,
      y: b.y - 14,
      r: 235,
      c: q > 0.8 ? COLD : SODIUM,
      a: 0.8,
      k: 'lamp',
      bad: q > 0.72 && q < 0.86
    });
}
for (const q of ROOMS) {
  const n = Math.abs(Math.sin(q.id * 7.13 + 2) * 43758.5) % 1;
  if (q.b.k === 'hq' && HOMELOOK[q.b.f]) {
    if (!q.fl) FIXED.push({ x: q.x + q.w / 2, y: q.y + q.h * 0.4, r: 260, c: HOMELOOK[q.b.f].light, a: 0.9, k: 'oil' });
    continue;
  }
  if (q.b.k === 'smith') {
    FIXED.push(
      { x: q.x + q.b.at.smith[0] + 26, y: q.y + 80, r: 240, c: HOMELOOK[q.b.f].light, a: 0.85, k: 'oil' },
      { x: q.x + q.b.at.forge[0], y: q.y + q.b.at.forge[1] + 24, r: 190, c: FIRE, a: 0.8, k: 'glow' },
      { x: q.x + q.b.at.exo[0], y: q.y + q.b.at.exo[1] - 26, r: 130, c: COLD, a: 0.55, k: 'glow' }
    );
    continue;
  }
  if (q.fl || q.b.f || (q.b.k !== 'none' && n < 0.45)) {
    const s = q.keep.find(s => s.pr === 'table' || s.pr === 'bench');
    FIXED.push(
      s
        ? { x: s.x + s.w / 2, y: s.y + s.h / 2 + 2, r: 210, c: OILC, a: q.fl ? 0.95 : 0.8, k: 'oil' }
        : { x: q.x + q.w * 0.6, y: q.y + q.h * 0.62, r: 215, c: FIRE, a: 0.85, k: 'fire' }
    );
  }
}
for (const f of FK)
  for (const q of HQ[f].rooms)
    if (q.fl)
      for (const [a, b] of [
        [0.2, 0.42],
        [0.62, 0.2],
        [0.78, 0.62],
        [0.36, 0.84]
      ])
        FIXED.push({ x: q.x + q.w * a, y: q.y + q.h * b, r: 250, c: HOMELOOK[f].light, a: 0.85, k: 'oil' });
FIXED.forEach((l, i) => {
  l.s = i * 1.7;
});
function power(l) {
  // flicker
  if (l.k === 'fire') return 0.86 + Math.sin(tick * 11 + l.s) * 0.06 + Math.sin(tick * 23 + l.s * 3) * 0.05;
  if (l.k === 'oil') return 0.95 + Math.sin(tick * 6 + l.s) * 0.04;
  if (G.turn === 2) return 1 - turnForce() * (calm ? 0.6 : Math.sin(tick * 31 + l.s) > 0.2 ? 0.3 : 0.88);
  if (l.bad && !calm) return Math.sin(tick * 2.1 + l.s) + Math.sin(tick * 17 + l.s) * 0.5 > 0.1 ? 1 : 0.1;
  return 1;
}
/* ---------- time, weather ---------- */
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function ambient() {
  const h = G.t / 60,
    day = [218, 222, 226],
    dusk = [168, 112, 98],
    night = [37, 49, 76];
  let c;
  c =
    h < 5 || h > 21
      ? night
      : h < 6.5
        ? mix(night, dusk, (h - 5) / 1.5)
        : h < 8.5
          ? mix(dusk, day, (h - 6.5) / 2)
          : h < 17
            ? day
            : h < 19
              ? mix(day, dusk, (h - 17) / 2)
              : mix(dusk, night, (h - 19) / 2);
  if (DEVR) return [340, 338, 330]; // the test room is lit so you can see everything
  const w = G.wx;
  if (w)
    c = mix(
      c,
      c.map(v => v * 0.8),
      w.rain
    );
  if (G.turn === 1 || turnPhase() === 'build') c = mix(c, [120, 52, 46], 0.22 + 0.1 * Math.sin(tick * 2));
  if (G.turn === 2) c = mix(c, [30, 92 + 18 * Math.sin(tick * 3), 96], turnForce() * (1 - 0.6 * underRoof));
  if (bolt > 0) c = mix(c, [210, 220, 235], bolt);
  return c.map(v => Math.min(255, v * SET.bright));
}
function weather(dt) {
  const w = (G.wx ??= { rain: 0.7, fog: 0.5, rt: 0.7, ft: 0.5, t: 90 });
  w.t -= dt;
  if (w.t <= 0) {
    w.t = R(70, 160);
    [w.rt, w.ft] = pick([
      [0, 0.25],
      [0, 0.9],
      [0.5, 0.5],
      [1, 0.4],
      [0.8, 0.7]
    ]);
  }
  w.rain += clamp(w.rt - w.rain, -dt * 0.08, dt * 0.08);
  w.fog += clamp(w.ft - w.fog, -dt * 0.06, dt * 0.06);
  bolt = Math.max(0, bolt - dt * 3.2);
  for (const h of hits) h.l -= dt;
  hits = hits.filter(h => h.l > 0);
  ambience(w);
}
const puffC = document.createElement('canvas');
{
  puffC.width = puffC.height = 128;
  const g = puffC.getContext('2d', { willReadFrequently: true }),
    q = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  q.addColorStop(0, 'rgba(176,184,188,.5)');
  q.addColorStop(0.5, 'rgba(160,168,174,.2)');
  q.addColorStop(1, 'rgba(160,168,174,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 128, 128);
}
const FC = document.createElement('canvas'),
  FX_ = FC.getContext('2d');
let fogN = 0;
function fogPass(hw, hh, cx, cy) {
  const f = G.wx?.fog || 0;
  if (f < 0.1) return;
  const m = 60,
    w = hw * 2 + m * 2,
    h = hh * 2 + m * 2,
    W0 = w + 640,
    H0 = h + 640;
  const F0 = Math.ceil(w / 8),
    F1 = Math.ceil(h / 8);
  if (fogN++ % (LV > 1 ? 3 : 5) === 0 || FC.width !== F0 || FC.height !== F1) {
    if (FC.width !== F0 || FC.height !== F1) {
      FC.width = F0;
      FC.height = F1;
    } else {
      FX_.globalAlpha = 1;
      FX_.clearRect(0, 0, F0, F1);
    }
    FC.cx = cx;
    FC.cy = cy;
    for (let i = 0; i < 13; i++) {
      const s = 330 + ((i * 97) % 300),
        x = ((((i * 397.3 + tick * (7 + (i % 5) * 3) - cx * 0.94) % W0) + W0) % W0) - s / 2,
        y = ((((i * 211.7 + tick * ((i % 3) - 1) * 3 - cy * 0.94) % H0) + H0) % H0) - s / 2;
      FX_.globalAlpha = f * (0.45 + (i % 4) * 0.12);
      FX_.drawImage(puffC, (x - 160) / 8, (y - 160) / 8, s / 8, s * 0.07);
    }
  }
  upright();
  X.drawImage(FC, FC.cx - w / 2, FC.cy - h / 2, w, h);
}

/* ---------- the light pass ---------- */
let VC = {};
let LB = null,
  LZ = [1, 0, 0, 1e9, 1e9],
  LG = [],
  lightN = 0,
  AMBN = [128, 128, 128],
  NEED = 0;
function lit(x, y) {
  // light reaching a point on the ground, from the finished light map
  if (LITO) return LITO;
  const p = iso(x, y),
    i = clamp((p[0] * LZ[0] + LZ[1]) | 0, 0, LC.width - 1),
    j = clamp((p[1] * LZ[0] + LZ[2]) | 0, 0, LC.height - 1),
    k = (j * LC.width + i) * 4;
  return LB ? [LB[k] / 255, LB[k + 1] / 255, LB[k + 2] / 255] : [0.6, 0.6, 0.6];
}
const LAMPS = new Map();
function lampOn(l, a, z) {
  // a lamp's pool of light, cut by the walls around it: worked out once per zoom
  const k = z.toFixed(4);
  let o = LAMPS.get(l);
  if (!o || o.k !== k) {
    const w = Math.ceil(l.r * K * 2.84 * z) + 4,
      h = Math.ceil(l.r * K * 1.42 * z) + 4,
      c = o?.c || document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }),
      p = iso(l.x, l.y);
    g.setTransform(z * K, (z * K) / 2, -z * K, (z * K) / 2, w / 2 - p[0] * z, h / 2 - p[1] * z);
    const oX = LX;
    LX = g;
    shine(l.poly, l.x, l.y, l.r, l.c, 1);
    LX = oX;
    o = { k, c, w, h };
    if (LAMPS.size > 60) LAMPS.delete(LAMPS.keys().next().value);
    LAMPS.set(l, o);
  }
  const p = iso(l.x, l.y);
  LX.save();
  LX.setTransform(1, 0, 0, 1, 0, 0);
  LX.globalAlpha = Math.min(1, a);
  LX.drawImage(o.c, p[0] * z + LZ[1] - o.w / 2, p[1] * z + LZ[2] - o.h / 2);
  LX.restore();
}
const GLOWS = {};
const glowOf = c =>
  (GLOWS[c] ??= (() => {
    const o = document.createElement('canvas');
    o.width = o.height = 96;
    const g = o.getContext('2d'),
      q = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    q.addColorStop(0, rgba(c, 0.75));
    q.addColorStop(0.3, rgba(c, 0.2));
    q.addColorStop(1, rgba(c, 0));
    g.fillStyle = q;
    g.fillRect(0, 0, 96, 96);
    return o;
  })());
function lightPass(sx, sy, vis) {
  const flash = fx.some(f => f.t === 'fl'),
    moved = Math.abs(sx - LZ[3]) + Math.abs(sy - LZ[4]) > 14;
  if (
    LB &&
    !flash &&
    !moved &&
    LZ[0] === zoom / LS &&
    lightN++ % ([4, 3, 2][LV] * (CLIMBING ? 2 : 1) * Math.max(1, Math.round(1 / 60 / PACE.step)))
  ) {
    blitLight(sx, sy);
    return LG;
  }
  const w = Math.ceil(vw / LS) + 10,
    h = Math.ceil(vh / LS) + 10;
  if (LC.width !== w || LC.height !== h) {
    LC.width = w;
    LC.height = h;
  }
  const z = zoom / LS,
    hw = vw / zoom / 2,
    hh = vh / zoom / 2,
    A = ambient(),
    base = [A[0] * 0.505, A[1] * 0.55, A[2] * 0.625],
    add = [A[0] * 0.5, A[1] * 0.455, A[2] * 0.4],
    dim = (A[0] + A[1] + A[2]) / 765,
    need_ = clamp(1 - dim * 1.15, 0, 1);
  AMBN = A.map(v => v * 0.92 + 5);
  NEED = need_;
  LZ = [z, w / 2 - sx * z, h / 2 - sy * z, sx, sy];
  LX.setTransform(1, 0, 0, 1, 0, 0);
  LX.globalCompositeOperation = 'source-over';
  LX.fillStyle = rgba(base, 1);
  LX.fillRect(0, 0, w, h);
  LX.setTransform(z * K, (z * K) / 2, -z * K, (z * K) / 2, LZ[1], LZ[2]);
  // what you can see gets the sky's light; what walls hide from you stays murky
  LX.globalCompositeOperation = 'lighter';
  const R0 = Math.min(1600, Math.min(1250, hyp(hw / K, (2 * hh) / K) / 1.41 + 50) + hyp(camx - G.x, camy - G.y)),
    vk = `${Math.round(G.x / 3)},${Math.round(G.y / 3)},${Math.ceil(R0 / 120)}`;
  if (!OVER && VC.k !== vk) {
    VC.k = vk;
    VC.p = castPoly(G.x, G.y, Math.ceil(R0 / 120) * 120);
  }
  const V = VC.p;
  LX.fillStyle = rgba(add, 1);
  if (OVER) {
    // from a window there is nothing between you and the street
    LX.setTransform(1, 0, 0, 1, 0, 0);
    LX.fillRect(0, 0, w, h);
    LX.setTransform(z * K, (z * K) / 2, -z * K, (z * K) / 2, LZ[1], LZ[2]);
  } else {
    trace(LX, V, G.x, G.y);
    LX.fill();
  }
  LX.globalCompositeOperation = 'multiply';
  LX.fillStyle = 'rgb(128,122,124)';
  for (const s of shelters)
    if (vis(s.x + s.w / 2, s.y + s.h / 2, 200) && !shutAt(s.x + s.w / 2, s.y + s.h / 2))
      LX.fillRect(s.x + 12, s.y + 12, s.w - 24, s.h - 24);
  LX.globalCompositeOperation = 'lighter';
  if (!OVER) shine(null, G.x, G.y, 110, [150, 140, 128], 0.2 + need_ * 0.16);
  const glows = [];
  for (const l of FIXED)
    if (vis(l.x, l.y, l.r) && !shutAt(l.x, l.y)) {
      const street = l.k === 'lamp';
      if (street && dim > 0.6) {
        l.on = 0;
        continue;
      }
      l.on = power(l);
      const p = l.on * l.a * (0.45 + need_ * 0.6);
      l.poly ??= castPoly(l.x, l.y, l.r);
      lampOn(l, p, z);
      if (!masked(l, l.k === 'lamp' ? 80 : 20))
        glows.push([l.x, l.y, l.k === 'fire' ? 62 : 44, l.c, p * 0.5, l.k === 'fire' ? 34 : street ? 88 : 24]);
    }
  if (G.lamp) {
    const e = [-0.46, 0.46, -0.32, 0.32, -0.19, 0.19],
      r = 470,
      P = castPoly(G.x, G.y, r, G.ang - 0.46, G.ang + 0.46, e),
      c = [255, 238, 206],
      k = (0.25 + need_ * 0.3) * torchBeam();
    for (const q of [0.46, 0.32, 0.19]) shine(P, G.x, G.y, r, c, k, q);
  }
  if (!lowQ && dim < 0.3) {
    let n = 0;
    for (const e of ents)
      if (e.man && !e.fix && vis(e.x, e.y, 120) && n++ < [0, 1, 3][LV]) {
        const P = castPoly(e.x, e.y, 240, e.ang - 0.36, e.ang + 0.36, [-0.2, 0.2]);
        shine(P, e.x, e.y, 240, [255, 224, 180], 0.34, 0.36);
        shine(P, e.x, e.y, 240, [255, 224, 180], 0.3, 0.2);
      }
  }
  for (const s of nearSnags())
    if (live(s) && vis(s.x, s.y, 170)) {
      const c = SNAGC[s.k],
        lampy = s.k === 'lamp',
        r = SNAGS[s.k].r * 1.6;
      shine(null, s.x, s.y, lampy ? 230 : r, c, lampy ? 0.9 : 0.2 + 0.1 * Math.sin(tick * 2 + s.ph));
      if (lampy && !masked(s, 70)) glows.push([s.x, s.y, 70, c, 0.6, 80]);
      if (s.dr && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound) {
        shine(null, s.x, s.y, 95, [190, 255, 236], 0.75);
        if (!masked(s, 70)) glows.push([s.x, s.y, 46, [170, 255, 230], 0.5, 18]);
      }
    }
  drawLights(vis, glows);
  for (const m of G.marks)
    if (vis(m.x, m.y, 170)) {
      const c = rgbOf(TIER[m.tier].c);
      shine(null, m.x, m.y, 130, c, 0.55);
      if (!masked(m)) glows.push([m.x, m.y, 50, c, 0.35, 16]);
    }
  for (const f of fx)
    if (f.t === 'fl') {
      shine(castPoly(f.x - Math.cos(f.a) * 12, f.y - Math.sin(f.a) * 12, 300), f.x, f.y, 300, [255, 206, 138], 0.95);
      glows.push([f.x, f.y, 70, [255, 210, 150], 0.9, 40]);
    }
  for (const b of bullets) shine(null, b.x, b.y, 46, [255, 214, 150], 0.35);
  LB = LX.getImageData(0, 0, w, h).data;
  LG = glows;
  blitLight(sx, sy);
  return glows;
}
function blitLight(sx, sy) {
  const k = LS * dpr;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalCompositeOperation = 'multiply';
  X.imageSmoothingEnabled = true;
  X.drawImage(
    LC,
    cv.width / 2 - (LC.width * k) / 2 + (LZ[3] - sx) * zoom * dpr,
    cv.height / 2 - (LC.height * k) / 2 + (LZ[4] - sy) * zoom * dpr,
    LC.width * k,
    LC.height * k
  );
  X.globalCompositeOperation = 'source-over';
}
function drawGlows(glows, sx, sy) {
  X.setTransform(1, 0, 0, 1, 0, 0);
  // bloom around sources, wider in fog
  X.globalCompositeOperation = 'lighter';
  const q = zoom * dpr,
    ff = 1 + (G.wx?.fog || 0) * 0.9;
  for (const [x, y, r, c, a, up] of glows) {
    const p = iso(x, y, up),
      px = cv.width / 2 + (p[0] - sx) * q,
      py = cv.height / 2 + (p[1] - sy) * q,
      pr = r * q * ff;
    X.globalAlpha = clamp(a, 0, 1);
    X.drawImage(glowOf(c), px - pr, py - pr, pr * 2, pr * 2);
  }
  X.globalAlpha = 1;
  X.globalCompositeOperation = 'source-over';
}
const SNAGC = {
  under: [60, 150, 160],
  press: [190, 70, 50],
  jar: [190, 210, 225],
  loom: [220, 196, 130],
  shift: [150, 120, 220],
  high: [60, 170, 160],
  lamp: [255, 178, 92],
  gyre: [150, 135, 215],
  volt: [120, 190, 255],
  gust: [190, 205, 200],
  ember: [255, 140, 60],
  hollow: [150, 150, 190],
  quiet: [90, 90, 120]
};

/* ---------- film finish ---------- */
const GR = document.createElement('canvas');
{
  GR.width = GR.height = 160;
  const g = GR.getContext('2d', { willReadFrequently: true }),
    d = g.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = rnd() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 26;
  }
  g.putImageData(d, 0, 0);
}

const finish = hookable(function finish(sx, sy) {
  // screen space, css pixels
  const w = G.in ? null : G.wx;
  if (w?.rain > 0.04) {
    rainFall(w, sx, sy);
  }
  for (const h of hits) {
    X.save();
    X.translate(vw / 2, vh / 2);
    {
      const q = iso(Math.cos(h.a), Math.sin(h.a));
      X.rotate(Math.atan2(q[1], q[0]));
    }
    X.globalAlpha = h.l;
    X.strokeStyle = '#e2563a';
    X.lineWidth = 6;
    X.beginPath();
    X.arc(0, 0, Math.min(vw, vh) * 0.24, -0.3, 0.3);
    X.stroke();
    X.restore();
  }
  if (reload > 0 && running) {
    const g = gun(),
      full = RL?.T || reloadT(g),
      o = iso(G.x, G.y, 28 + stairLift(G.x, G.y)),
      px = vw / 2 + (o[0] - sx) * zoom,
      py = vh / 2 + (o[1] - sy) * zoom;
    drawReload(px, py, clamp(1 - reload / full, 0, 1));
  }
  if (inp.mouse && running && !stance) {
    const g = gun(),
      s = g ? 7 + (GUNS[g.k].spread + moving / 5000) * 130 : 7;
    drawReticle(inp.ax, inp.ay, s, jammed ? 'red' : 'bone');
  }
});
function labels(sx, sy) {
  X.textAlign = 'center';
  X.font = '600 13px Barlow, sans-serif';
  X.lineWidth = 3;
  X.strokeStyle = '#0b090ac0';
  for (const [t, x, y, c, up, al = 1] of LBL) {
    const p = iso(x, y, up || 0),
      px = vw / 2 + (p[0] - sx) * zoom,
      py = vh / 2 + (p[1] - sy) * zoom;
    X.globalAlpha = al;
    X.strokeText(t, px, py);
    X.fillStyle = c || '#efe6d6';
    X.fillText(t, px, py);
  }
  X.globalAlpha = 1;
  LBL.length = 0;
}
// Three levels of drawing: 0 low, 1 medium, 2 high. On Auto it starts from what suited this device last time, steps down when frames run long or stutter, and climbs back if there is room.
// phone (or tablet) or computer? Asked of the browser first, then the touch screen; a Windows laptop with a touch screen is still a computer
const COARSE = (() => {
  const n = navigator,
    u = n.userAgent || '';
  return (
    !/Windows/.test(u) &&
    !!(
      n.userAgentData?.mobile ||
      /Android|iPhone|iPad|iPod|Mobile/.test(u) ||
      (/Mac/.test(u) && n.maxTouchPoints > 1) ||
      matchMedia('(pointer:coarse)').matches
    )
  );
})();
const castOn = () => LV > (COARSE ? 1 : 0); // body-shaped shadows: on a phone only if you ask for High
const STEPS = COARSE
    ? [
        [2, 1.6],
        [2, 1.3],
        [1, 1.3],
        [1, 1.1],
        [0, 1.1],
        [0, 0.9]
      ]
    : [
        [2, 2],
        [2, 1.5],
        [1, 1.4],
        [1, 1.15],
        [0, 1.05],
        [0, 0.85]
      ],
  GFXL = { 1: [0, 1.05], 3: [1, 1.3], 2: [2, 1.6] };
let LV = 2,
  resI = clamp(SET.sq ?? (COARSE ? 2 : 0), 0, STEPS.length - 1),
  fastT = 0,
  climbed = 0,
  jank = 0,
  jn = 0,
  settle = 0,
  upAt = -99;
const qPB = () => (slow > (SET.half ? 36 : 19) ? 0 : LV); // how many sprites may be painted afresh in a frame before last frame's will do
function resOf() {
  return SCR.res ? SCR.res / Math.min(vw, vh) : (GFXL[SET.gfx] || STEPS[resI])[1] * (SET.gfx ? resK : 1);
}
let resK = 1; // on a chosen level the detail stays put, and only the sharpness gives way
function softer() {
  // the drawing chip is behind, not the sums: fewer pixels first. A resolution picked by hand is left alone
  if (SCR.res || COARSE) return false;
  if (SET.gfx) {
    if (resK < 0.62) return false;
    resK *= 0.85;
    slow = 16;
    settle = tick + 1.5;
    size();
    return true;
  }
  if (resI > 0) return false;
  climbed = 5;
  step_Q(1);
  return true;
}
function setLevel() {
  const n = (GFXL[SET.gfx] || STEPS[resI])[0];
  lowQ = n === 0;
  document.documentElement.classList.toggle('lowq', n === 0);
  if (n === LV) return;
  LV = n;
  resK = 1;
  for (const m of [FIGS, PEC, BST, STILL, STLAST, SHC, LF_]) m.clear();
}
function step_Q(d) {
  resI = clamp(resI + d, 0, STEPS.length - 1);
  slow = goalMs(resI) * 0.96;
  fastT = jank = jn = 0;
  settle = tick + 1.5;
  SET.sq = resI;
  saveSettings();
  setLevel();
  size();
}
// How long a picture may take at each step of the quality. Down to Medium the goal is the limit in Settings, up to 120 a second,
// wherever the screen can show that many; past Medium the look is worth more, and 60 will do
const MEDIUM = 2,
  goalMs = i => (SET.half ? 33.4 : i < MEDIUM ? clamp(paceMin() * PACE.ref, 8.33, 16.7) : 16.7);
function watchSpeed(ms) {
  setLevel();
  if (SET.gfx && ms < 120) slow = slow ? slow * 0.92 + ms * 0.08 : ms;
  if (SET.gfx || ms > 120 || tick < 2 || (tick < settle && tick > settle - 3)) return;
  const T = goalMs(resI);
  slow = slow ? slow * 0.96 + ms * 0.04 : ms;
  jn++;
  if (ms > T * 1.7) jank++; // long frames count even when the average looks fine
  if (slow > T * 1.12 || (jn >= 150 && jank > jn * 0.1)) {
    if (resI < STEPS.length - 1) {
      if (tick - upAt < 40) climbed++;
      step_Q(1);
      // the beat may have been halved to get by: with less to paint, try the full one again
      if (T < 16) Object.assign(PACE, { n: paceMin(), late: [], work: [], hold: 0, slow: 0 });
    } else {
      slow = T;
      jank = jn = 0;
    }
  } else if (jn >= 150) {
    fastT = jank < 3 && slow < goalMs(resI - 1) * 1.05 ? fastT + 1 : 0;
    jank = jn = 0;
    if (fastT >= 9 * 2 ** Math.min(climbed, 5) && resI > (COARSE ? 2 : 0)) {
      upAt = tick;
      step_Q(-1);
    } /* each climb that did not last makes the next one wait twice as long */
  }
}

/* ---------- ambience ---------- */
let AMB = null;
function ambience(w) {
  if (!AC || AC.state !== 'running') return;
  if (!AMB) {
    const mk = (f, ty) => {
      const s = AC.createBufferSource(),
        q = AC.createBiquadFilter(),
        g = AC.createGain();
      s.buffer = noise;
      s.loop = true;
      q.type = ty;
      q.frequency.value = f;
      g.gain.value = 0;
      s.connect(q);
      q.connect(g);
      g.connect(busTo('amb'));
      s.start();
      return g;
    };
    AMB = { wind: mk(190, 'lowpass'), rain: mk(3200, 'highpass'), air: mk(700, 'bandpass') };
  }
  const v = G.vol && running ? 1 : 0,
    j = v && !inJar(G.x, G.y),
    T = AC.currentTime;
  AMB.wind.gain.setTargetAtTime(j ? 0.13 + 0.06 * Math.sin(tick * 0.3) : 0, T, 0.4);
  AMB.rain.gain.setTargetAtTime(j ? w.rain * (G.in ? 0.012 : 0.035) : 0, T, 0.5);
  AMB.air.gain.setTargetAtTime(j ? 0.2 * turnForce() : 0, T, 0.6);
}
