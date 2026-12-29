// Slack Water: finding a way round. Anyone, man or beast, who is walking and getting nowhere looks for a real route instead of pushing at a wall.
const PCELL = 19,
  PWIN = 25;
let pathT = 0;
function pathFrom(a, b, r = 11) {
  // a search over the open ground nearby. Returns corners to walk to, or null
  const N = PWIN * 2 + 1,
    id = (c, d) => (d + PWIN) * N + c + PWIN,
    at = (c, d) => ({ x: a.x + c * PCELL, y: a.y + d * PCELL }),
    gc = clamp((b.x - a.x) / PCELL, -PWIN, PWIN),
    gd = clamp((b.y - a.y) / PCELL, -PWIN, PWIN),
    G_ = new Float32Array(N * N).fill(1e9),
    from = new Int16Array(N * N).fill(-1),
    shut = new Uint8Array(N * N),
    okC = new Int8Array(N * N),
    open = [[0, id(0, 0), 0, 0]];
  G_[id(0, 0)] = 0;
  okC[id(0, 0)] = 1;
  let best = id(0, 0),
    bh = Math.hypot(gc, gd),
    n = 0;
  const SN = nearSnags()
      .filter(s => s.k !== 'lamp' && live(s) && Math.abs(s.x - a.x) < 560 && Math.abs(s.y - a.y) < 560)
      .map(s => [s.x, s.y, SNAGS[s.k].r + 22])
      .filter(s => Math.hypot(s[0] - a.x, s[1] - a.y) > s[2] - 6),
    safe = p => !SN.some(s => (p.x - s[0]) ** 2 + (p.y - s[1]) ** 2 < s[2] * s[2]),
    seg = (p, q) =>
      clear_(p, q) &&
      SN.every(s => {
        const dx = q.x - p.x,
          dy = q.y - p.y,
          u = clamp(((s[0] - p.x) * dx + (s[1] - p.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        return Math.hypot(p.x + dx * u - s[0], p.y + dy * u - s[1]) > s[2] - 4;
      }); // anomalies are walls to anyone with sense
  const push = v => {
      let i = open.length;
      open.push(v);
      while (i) {
        const p = (i - 1) >> 1;
        if (open[p][0] <= v[0]) break;
        open[i] = open[p];
        i = p;
      }
      open[i] = v;
    },
    pull = () => {
      const t = open[0],
        v = open.pop(),
        L = open.length;
      if (L) {
        let i = 0;
        for (;;) {
          let c = i * 2 + 1;
          if (c >= L) break;
          if (c + 1 < L && open[c + 1][0] < open[c][0]) c++;
          if (open[c][0] >= v[0]) break;
          open[i] = open[c];
          i = c;
        }
        open[i] = v;
      }
      return t;
    }; // nearest first, without looking through the whole list each time
  const pass = (c, d) => {
    const i = id(c, d);
    if (!okC[i]) {
      const p = at(c, d);
      okC[i] = freeAt(p.x, p.y, r) && safe(p) ? 1 : -1;
    }
    return okC[i] > 0;
  };
  while (open.length && n++ < 1500) {
    const [, i, c, d] = pull();
    if (shut[i]) continue;
    shut[i] = 1;
    const h = Math.hypot(gc - c, gd - d);
    if (h < bh) {
      bh = h;
      best = i;
    }
    if (h < 1.3) break;
    for (let q = 0; q < 8; q++) {
      const u = [1, -1, 0, 0, 1, 1, -1, -1][q],
        v = [0, 0, 1, -1, 1, -1, 1, -1][q],
        e = c + u,
        f = d + v;
      if (
        Math.abs(e) > PWIN ||
        Math.abs(f) > PWIN ||
        shut[id(e, f)] ||
        !pass(e, f) ||
        (q > 3 && (!pass(c + u, d) || !pass(c, d + v)))
      )
        continue;
      const g = G_[i] + (q > 3 ? 1.414 : 1),
        j = id(e, f);
      if (g < G_[j] - 1e-4) {
        G_[j] = g;
        from[j] = i;
        push([g + Math.hypot(gc - e, gd - f) * 1.05, j, e, f]);
      }
    }
  }
  const P = [];
  for (let i = best; i >= 0 && P.length < 200; i = from[i]) P.push(at((i % N) - PWIN, Math.floor(i / N) - PWIN));
  P.reverse();
  if (P.length < 3 || (bh > 4 && P.length < 6)) return null;
  const R_ = [];
  let k = 0;
  while (k < P.length - 1) {
    let j = P.length - 1;
    while (j > k + 1 && !seg(P[k], P[j])) j--;
    R_.push(P[j]);
    k = j;
  }
  R_.near = bh * PCELL;
  return R_;
}
function detour(e, dt, gx, gy, sp) {
  // called for everyone who means to move; answers only when they need another way
  if (e.chg > 0 || e.run_ > 0 || e.leap > 0 || e.wind > 0 || e.dz > 0 || e.stag > 0 || e.warm || e.stool > 0) {
    e.dw = null;
    return null;
  }
  const goal = { x: gx, y: gy },
    dist = Math.hypot(gx - e.x, gy - e.y);
  if (e.pth) {
    e.pT += dt;
    e.pC = (e.pC || 0) - dt;
    const w = e.pth[0];
    if (e.pC <= 0) {
      e.pC = 0.35;
      if (e.pT > 0.5 && dist < 420 && !e.pA && clear_(e, goal)) {
        e.pth = null;
        e.dw = null;
        return null;
      }
    }
    if (Math.hypot(w.x - e.x, w.y - e.y) < 13) {
      e.pth.shift();
      e.pN = 0;
      if (!e.pth.length) {
        e.pth = null;
        e.dw = null;
        return null;
      }
    }
    e.pN = (e.pN || 0) + dt;
    if (e.pT > 9 || e.pN > 2.6) {
      e.pth = null;
      e.pX = tick + 0.4;
      e.dw = null;
      return null;
    }
    return e.pth && e.pth[0];
  }
  const w = e.dw;
  if (!w) {
    e.dw = { x: e.x, y: e.y, t: 0, s: 0 };
    return e.pS > tick ? { x: gx, y: gy, sp: 0 } : null;
  }
  if (e.pS > tick) return { x: gx, y: gy, sp: 0 };
  w.t += dt;
  w.s += sp * dt;
  if (w.t < 0.6) return null;
  const got = Math.hypot(e.x - w.x, e.y - w.y),
    want = w.s;
  e.dw = { x: e.x, y: e.y, t: 0, s: 0 };
  if (dist < 34 || got > want * 0.42) {
    e.pF = 0;
    return null;
  }
  if (e.pX > tick || tick - pathT < 0.05) return null;
  pathT = tick;
  const P = pathFrom(e, goal, Math.min(13, Math.max(9, (e.r || 11) * 0.85)));
  if (P && P.length) {
    e.pth = P;
    e.pA = nearSnags().some(s => live(s) && Math.hypot(s.x - e.x, s.y - e.y) < SNAGS[s.k].r + 90);
    e.pT = 0;
    e.pN = 0;
    e.pC = 0.35;
    e.pF = 0;
    e.stuck = 0;
    return P[0];
  }
  e.pX = tick + 1;
  if ((e.pF = (e.pF || 0) + 1) >= 2) {
    e.pF = 0;
    if (e.tgt && !e.see) {
      e.tgt = null;
      e.mem = 0;
    } else {
      if (!e.tgt) {
        e.stuck = 3;
        if (e.route) e.route = null;
      }
      e.pS = tick + R(1, 2.2);
    }
  }
  return null;
} // no way at all: stand and watch, rather than march on the spot
{
  startWorld.before(() => {
    pathT = 0;
  });
  startWorld.after(() => {
    for (const e of ents) {
      e.pth = e.dw = null;
      e.pX = e.pS = 0;
    }
  });
}
