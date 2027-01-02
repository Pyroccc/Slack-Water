// Slack Water: birds you can see. Pigeons and crows sit on roofs, lamps, walls and open ground, look about, and go up all
// at once when a gun goes off, when you walk into them, or when the sirens start. They come and go where you cannot see.
let FLOCKS = [],
  flockT = 0,
  flockTurn = 0;
const BRDMAX = [4, 6, 9], // flocks about, by graphics setting
  BRDEAR = 820, // how far off a shot still scares them
  BIRDK = { pigeon: { n: [3, 7], sz: 1, sp: 210, gap: 13 }, crow: { n: [1, 4], sz: 1.32, sp: 180, gap: 22 } };
const BATLAS = {};
function birdArt(k, lum) {
  // one strip: three ways of sitting, then six of flying, seen from above and behind
  const id = k + lum;
  if (BATLAS[id]) return BATLAS[id];
  const S_ = 48,
    c = document.createElement('canvas');
  c.width = S_ * 9;
  c.height = S_;
  const g = c.getContext('2d'),
    q = [0.3, 0.52, 0.76, 1][lum],
    col = (r, gg, b) => `rgb(${Math.round(r * q)},${Math.round(gg * q)},${Math.round(b * (q * 0.94 + 0.06))})`,
    P =
      k === 'crow'
        ? {
            b: col(34, 34, 40),
            d: col(17, 17, 21),
            l: col(62, 64, 76),
            h: col(28, 28, 34),
            t: col(14, 14, 17),
            bk: col(58, 56, 56),
            n: null
          }
        : {
            b: col(122, 126, 134),
            d: col(74, 78, 88),
            l: col(166, 170, 176),
            h: col(78, 84, 98),
            t: col(54, 58, 68),
            bk: col(150, 128, 112),
            n: col(84, 116, 104)
          },
    shape = (f, d) => {
      g.fillStyle = f;
      g.fill(new Path2D(d));
    };
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    // facing right; 0 upright, 1 looking back, 2 pecking or cawing low
    g.save();
    g.translate(i * S_ + 24, 40);
    g.strokeStyle = k === 'crow' ? col(30, 28, 28) : col(168, 84, 76);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-1, -6);
    g.lineTo(-1.5, 0);
    g.moveTo(2.5, -6);
    g.lineTo(3, 0);
    g.stroke();
    if (i === 2) g.rotate(0.5);
    shape(P.t, 'M-7 -11L-20 -5.500L-19 -3L-6 -6z');
    shape(P.b, 'M-11 -9Q-6 -19 4 -19Q12 -17 10 -10Q6 -4 -3 -4Q-9 -5 -11 -9z');
    shape(P.d, 'M-15 -6.500Q-6 -17 3 -15Q5 -9 -4 -6.500z');
    shape(P.l, 'M-9 -9.500Q-3 -15 2 -14.200Q-2 -11.500 -8 -8.800z');
    if (P.n) shape(P.n, 'M3 -19Q10 -19 10.500 -13L5 -14z');
    const f = i === 1 ? -1 : 1,
      hx = i === 1 ? 5 : 8;
    g.save();
    g.translate(hx, -21);
    g.scale(f, 1);
    shape(P.h, 'M-5 4Q-6 -5 1 -5.500Q6 -5 5.500 0Q5 5 0 7z');
    shape(P.bk, k === 'crow' ? 'M4.500 -3.200L12 -.4L4.800 1.600z' : 'M4.800 -2L9 .4L4.800 1.400z');
    g.fillStyle = k === 'crow' ? col(150, 150, 150) : col(214, 120, 60);
    g.fillRect(1.7, -2.6, 1.5, 1.5);
    g.restore();
    g.restore();
  }
  for (let i = 0; i < 6; i++) {
    // flying to the right; the wings shorten toward the top and bottom of the beat
    const u = Math.cos((i / 6) * 6.2832),
      w = 8 + 14 * Math.abs(u) ** 0.8,
      up = u < 0 ? 2.5 : -1.5; // on the upstroke the tips lead less
    g.save();
    g.translate((i + 3) * S_ + 24, 24);
    shape(P.t, 'M-7 -1.600L-18 -3.600Q-19 0 -18 3.600L-7 1.600z');
    for (const s of [-1, 1]) {
      // a wrist pushed forward, a tip swept well back, and a broad trailing edge
      g.save();
      g.scale(1, s);
      shape(
        P.d,
        `M7 1.500Q${10 + up} ${w * 0.3} ${6 + up} ${w * 0.52}Q${1 + up} ${w * 0.86} ${-9 + up} ${w}Q${-9 + up} ${w * 0.7} ${-9} ${w * 0.42}Q-10 ${w * 0.2} -7 1.500z`
      );
      shape(P.l, `M6 1.500Q${8 + up} ${w * 0.28} ${4.5 + up} ${w * 0.46}Q${-1} ${w * 0.5} -4 ${w * 0.36}L-5 1.500z`);
      if (k === 'pigeon') shape(P.t, `M-3 1.500L${-4} ${w * 0.4}L-6 ${w * 0.36}L-5.500 1.500z`);
      g.restore();
    }
    shape(P.b, 'M-9 0Q-4 -4 5 -3.200Q9 -2 9 0Q9 2 5 3.200Q-4 4 -9 0z');
    shape(P.h, 'M6 -3Q12 -3 12.500 0Q12 3 6 3z');
    shape(P.bk, 'M12 -1.200L16 0L12 1.200z');
    g.restore();
  }
  return (BATLAS[id] = c);
}
const flockSeen = (x, y, m = 60) => {
  const [a, b] = toScreen(x, y, 30);
  return a > -m && b > -m - 60 && a < vw + m && b < vh + m + 80;
};
function flockPerch() {
  // somewhere to sit near enough to walk to, and out of sight just now. Returns {k, S: spots, h: building}
  const a = rnd() * 6.283,
    d = R(300, 1050),
    x = G.x + Math.cos(a) * d,
    y = G.y + Math.sin(a) * d;
  if (x < 60 || y < 60 || x > W - 60 || y > H - 60 || flockSeen(x, y)) return null;
  const b = blockAt(x, y),
    q = rnd();
  if (!b) return null;
  if (q < 0.5) {
    const L = (b.segs || []).filter(
      o => o.hs && o.z > 40 && (o.ey || o.ex) && !flockSeen(o.x + o.w / 2, o.y + o.h / 2)
    );
    if (!L.length) return null;
    const o = pick(L),
      S_ = o.ey && (!o.ex || rnd() < 0.5),
      k = rnd() < 0.62 ? 'pigeon' : 'crow',
      n = RI(...BIRDK[k].n),
      len = S_ ? o.w : o.h,
      gap = BIRDK[k].gap,
      from = R(10, Math.max(11, len - n * gap - 6)),
      P = [];
    for (let i = 0; i < n; i++) {
      const t = from + i * gap + R(-3, 3);
      if (t > len - 7) break;
      P.push({ x: S_ ? o.x + t : o.x + o.w - 3, y: S_ ? o.y + o.h - 3 : o.y + t, z: o.z + 2 });
    }
    return { k, P, h: o.hs, key: o.key + 0.6 };
  }
  if (q < 0.66) {
    const l = FIXED.filter(
      l => l.k === 'lamp' && Math.abs(l.x - x) < 320 && Math.abs(l.y - y) < 320 && !flockSeen(l.x, l.y)
    );
    if (!l.length) return null;
    const p = pick(l);
    return { k: 'crow', P: [{ x: p.x, y: p.y, z: LAMPZ }], key: p.x + p.y + 1 };
  }
  if (q < 0.82) {
    const L = (b.segs || []).filter(
      o => ['mon', 'cv', 'low', 'jersey', 'car'].includes(o.k) || o.s?.cv === 'jersey' || o.s?.mon
    );
    const o = L.length && pick(L);
    if (!o || flockSeen(o.x, o.y)) return null;
    const zz = o.s?.mon ? 26 : o.k === 'car' ? { van: 31, pickup: 25 }[o.s.ck] || 23 : 17;
    return { k: 'crow', P: [{ x: o.x + o.w / 2, y: o.y + o.h / 2, z: zz }], key: o.key + 0.6 };
  }
  if (!openAt(x, y, 34) || sheltered(x, y) || !dryAt(x, y, 30) || atBase(x, y, 0)) return null;
  const k = rnd() < 0.8 ? 'pigeon' : 'crow',
    P = [];
  for (let i = RI(...BIRDK[k].n) + 1; i--;) {
    const t = rnd() * 6.283,
      r = R(6, 34);
    P.push({ x: x + Math.cos(t) * r, y: y + Math.sin(t) * r, z: 0 });
  }
  return { k, P, low: 1 };
}
const LAMPZ = 74;
function flockAdd() {
  const p = flockPerch();
  if (!p || !p.P.length) return;
  FLOCKS.push({
    ...p,
    x: p.P.reduce((a, b) => a + b.x, 0) / p.P.length,
    y: p.P.reduce((a, b) => a + b.y, 0) / p.P.length,
    B: p.P.map(q => ({
      ...q,
      f: rnd() < 0.5 ? 1 : -1,
      pose: 0,
      t: R(0.4, 4),
      up: 0,
      wait: 0,
      ph: rnd() * 6,
      v: R(0.86, 1.18)
    }))
  });
}
function flockUp(F, x, y, hard = 1) {
  // away from whatever it was, the nearest first
  if (F.gone) return;
  F.gone = 1;
  F.a = Math.atan2(F.y - y, F.x - x) + R(-0.5, 0.5);
  const d = hyp(F.x - x, F.y - y);
  F.wing = 0;
  for (const b of F.B) b.wait = clamp(d / 2600, 0, 0.35) + R(0, 0.34) / hard;
}
function flockHear(x, y, r) {
  for (const F of FLOCKS) if (!F.gone && hyp(F.x - x, F.y - y) < r) flockUp(F, x, y);
}
function wingSound(F, n) {
  // feathers, not flutes: soft, dull beats that thin out as they go
  if (AC?.state !== 'running' || !G.vol) return;
  const o = here(),
    d = hyp(F.x - o.x, F.y - o.y);
  if (d > 720 || G.in) return;
  const v = (1 - d / 720) ** 1.4 * Math.min(1, 0.4 + n * 0.14),
    t = AC.currentTime;
  for (let i = 0; i < 9; i++)
    layerN(t + i * R(0.055, 0.085) + rnd() * 0.02, R(480, 1050), 0.05, v * 0.24 * (1 - i / 12), 'bandpass', 0.8);
  if (F.k === 'crow' && d < 620) {
    const p = iso(F.x, F.y),
      c = iso(o.x, o.y),
      to = birdOut(clamp((p[0] - c[0]) / 420, -0.9, 0.9), clamp(d / 800, 0.1, 0.9));
    let q = t + 0.12;
    for (let i = RI(1, 3); i--; q += R(0.26, 0.42)) caw(to, q, R(440, 560), R(0.18, 0.28), 0.24);
  }
}
function flockTick(dt) {
  if (G.in || SCH_()) {
    if (FLOCKS.length) FLOCKS = [];
    return;
  }
  // the sirens: every bird in the city leaves at once, and more pass over than you knew were there
  if (G.turn && !flockTurn) {
    for (const F of FLOCKS) flockUp(F, G.x + R(-300, 300), G.y + R(-300, 300), 0.35);
    flockOver();
  }
  flockTurn = G.turn;
  if ((flockT -= dt) <= 0) {
    flockT = 0.8;
    const night = isNight(),
      most = Math.round(BRDMAX[LV] * (night ? 0.5 : 1) * ((G.wx?.rain || 0) > 0.5 ? 0.5 : 1));
    FLOCKS = FLOCKS.filter(F => F.over || (F.B.length && hyp(F.x - G.x, F.y - G.y) < (F.gone ? 1900 : 1350)));
    if (!G.turn && !inJar(G.x, G.y)) for (let i = 0; i < 5 && FLOCKS.length < most; i++) flockAdd();
  }
  for (const F of FLOCKS) {
    if (!F.gone) {
      const d = hyp(F.x - G.x, F.y - G.y);
      if (
        F.low &&
        (d < (stance ? 120 : 185) + moving * 0.55 + (F.shy ??= R(-25, 45)) ||
          ents.some(e => e.go > 0.2 && Math.abs(e.x - F.x) < 115 && Math.abs(e.y - F.y) < 115))
      )
        flockUp(F, G.x, G.y, 1.6);
      for (const b of F.B) {
        if ((b.t -= dt) > 0) continue;
        // a glance back, a peck, a step along
        const q = rnd();
        b.pose = b.pose ? 0 : q < 0.42 ? 1 : q < 0.72 ? 2 : 0;
        b.t = b.pose === 2 ? R(0.18, 0.5) : R(0.5, 3.2);
        if (q > 0.86) b.f *= -1;
        if (F.low && q > 0.7) {
          b.hx = b.x + b.f * R(2, 6);
          b.hop = 0.18;
        }
      }
    }
    for (const b of F.B) {
      if (b.hop > 0) {
        b.hop -= dt;
        b.x += (b.hx - b.x) * Math.min(1, dt * 14);
      }
      if (!F.gone) continue;
      if (b.wait > 0) {
        if ((b.wait -= dt) > 0) continue;
        if (!F.wing) {
          F.wing = 1;
          wingSound(F, F.B.length);
        }
      }
      // up hard, then away, each a little to its own side
      b.up += dt;
      const k = Math.min(1, b.up / 0.7),
        a = F.a + Math.sin(b.up * 1.7 + b.ph) * 0.3 + (b.ph - 3) * 0.05,
        v = BIRDK[F.k].sp * b.v * (0.35 + 0.65 * k);
      b.x += Math.cos(a) * v * dt;
      b.y += Math.sin(a) * v * dt;
      b.z += (F.over ? 4 : b.up < 1.1 ? 118 : 46) * b.v * dt;
      b.a = a;
    }
    if (F.gone) F.B = F.B.filter(b => b.up < (F.over ? 9 : 5.5));
  }
}
function flockOver() {
  // a long ragged line of them, all going the same way
  if (calm) return;
  const [ux, uy] = unvec(1, -0.28),
    m = hyp(ux, uy),
    a = Math.atan2(uy, ux),
    n = [12, 22, 34][LV],
    [ox, oy] = unvec(-(vw / 2 / zoom + 90), 40),
    B = [];
  for (let i = 0; i < n; i++) {
    const back = i * R(7, 17),
      side = R(-120, 120);
    B.push({
      x: G.x + ox - (ux / m) * back - (uy / m) * side,
      y: G.y + oy - (uy / m) * back + (ux / m) * side,
      z: R(150, 230),
      f: 1,
      pose: 0,
      t: 9,
      up: 0.8,
      wait: 0,
      ph: rnd() * 6,
      v: R(1.25, 1.6),
      a
    });
  }
  FLOCKS.push({ k: 'crow', x: G.x, y: G.y, B, gone: 1, over: 1, a, wing: 1 });
}
function birdDraw(F, b) {
  const p = iso(b.x, b.y, b.z),
    L = AMBN[0] + AMBN[1] + AMBN[2],
    c = birdArt(F.k, L > 520 ? 3 : L > 360 ? 2 : L > 210 ? 1 : 0),
    s = BIRDK[F.k].sz * 0.46,
    fl = F.gone && b.up > 0,
    fade = F.h && !fl ? (F.h.fa ?? 1) : F.over ? Math.min(1, (9 - b.up) * 2) : fl ? clamp((5.5 - b.up) * 1.2, 0, 1) : 1;
  if (fade < 0.03) return;
  X.save();
  X.globalAlpha = fade;
  X.translate(p[0], p[1]);
  if (fl) {
    const d = iso(Math.cos(b.a), Math.sin(b.a)),
      // fast beats going up, longer glides once it has some height
      w =
        b.up < 1.6 || Math.sin(b.up * 1.3 + b.ph) > 0.1
          ? Math.floor((b.up * (F.k === 'crow' ? 5.2 : 8) + b.ph) * 6) % 6
          : 0;
    X.rotate(Math.atan2(d[1], d[0]));
    X.scale(s * 1.12, s * 1.12);
    X.drawImage(c, (3 + w) * 48, 0, 48, 48, -24, -24, 48, 48);
  } else {
    X.scale(s * b.f, s);
    const y = b.hop > 0 ? -Math.sin((b.hop / 0.18) * 3.14) * 5 : 0;
    X.drawImage(c, b.pose * 48, 0, 48, 48, -24, -40 + y, 48, 48);
  }
  X.restore();
}
drawExtras.after((Q, vis) => {
  if (G.in) return;
  for (const F of FLOCKS)
    for (const b of F.B)
      if (vis(b.x, b.y, 120 + b.z)) {
        const fl = F.gone && b.up > 0;
        Q.push([fl ? 9e6 : F.low ? b.x + b.y : F.key, 7, () => birdDraw(F, b)]);
      }
});
stepWorld.after(dt => {
  if (running && !G.dead) flockTick(dt);
});
startWorld.after(() => {
  FLOCKS = [];
  flockT = 0;
  flockTurn = G.turn;
});
{
  const f0 = fire;
  fire = (s, g, a, o) => {
    f0(s, g, a, o);
    if (!G.in) flockHear(s.x, s.y, g.att?.sup || g.k === 'xbow' ? 170 : BRDEAR);
  };
}
