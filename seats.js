// Slack Water: somewhere to sit. People in a base use its chairs, stools and benches, and bring a book, a meal or a cigarette.
const SITK = { stool: 11, chair: 13, seat: 13 },
  SITS = {},
  MASKD = ['mask', 'full', 'cloth', 'scarf', 'veil'],
  bareFaced = e => {
    const h = e.hat && HATLOOK[e.hat],
      g = h?.gear || LOOK[e.f]?.gear,
      f = h?.face ?? LOOK[e.f]?.face;
    return !MASKD.includes(f) && g !== 'breach' && g !== 'cowl' && !(e.sx > 4);
  };
function seatsOf(f) {
  if (SITS[f]) return SITS[f];
  const b = baseOf(f),
    L = [],
    S = solids.filter(
      s => SITK[s.pr] && s.f === f && s.x > b.x - 60 && s.x < b.x + 560 && s.y > b.y - 60 && s.y < b.y + 560
    ),
    T = solids.filter(s => s.pr === 'mess' && s.f === f),
    fires = [[b.x + HALLAT.fire[0], b.y + HALLAT.fire[1]], ...PYRES.filter(p => p.camp === f).map(p => [p.x, p.y])];
  for (const s of S) {
    const w = s.w,
      h = s.h,
      P =
        s.pr !== 'seat'
          ? [[0.5, 0.5]]
          : w > h
            ? [
                [0.25, 0.5],
                [0.75, 0.5]
              ]
            : [
                [0.5, 0.25],
                [0.5, 0.75]
              ];
    for (const [u, v] of P) {
      const x = s.x + w * u,
        y = s.y + h * v,
        near = [...T.map(t => [t.x + t.w / 2, t.y + t.h / 2, 46]), ...fires.map(q => [...q, 110])]
          .map(q => [...q, hyp(q[0] - x, q[1] - y)])
          .filter(q => q[3] < q[2])
          .sort((a, c) => a[3] - c[3])[0];
      let best = null;
      for (let i = 0; i < 4; i++) {
        if (s.pr === 'seat' && (w > h ? i % 2 === 0 : i % 2)) continue;
        const a = (i * Math.PI) / 2,
          dx = Math.cos(a),
          dy = Math.sin(a),
          d = 17 + (dx ? w : h) / 2,
          fr = freeAt(x + dx * d, y + dy * d, 9),
          k =
            (fr ? 0 : near ? 1 : 3) +
            (near ? 1 - (dx * (near[0] - x) + dy * (near[1] - y)) / (near[3] || 1) : i === 1 ? 0 : 0.5) +
            (s.pr === 'chair' && i === 1 ? 5 : 0);
        if (!best || k < best.k) best = { a, k };
      }
      let g = null;
      for (let i = 0; i < 12; i++) {
        const a = best.a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5236,
          q = { x: x + Math.cos(a) * (15 + Math.max(w, h) / 2), y: y + Math.sin(a) * (15 + Math.max(w, h) / 2) };
        if (freeAt(q.x, q.y, 9)) {
          g = q;
          break;
        }
      }
      if (g) L.push({ s, x, y, a: best.a, g, z: SITK[s.pr], n: 0 });
    }
  }
  return (SITS[f] = L);
}
const sitWhat = e => {
  const r = rnd();
  return r < 0.3
    ? 'read'
    : r < 0.58
      ? pick(['bread', 'water', 'bread'])
      : r < 0.85 && bareFaced(e)
        ? 'smoke'
        : r < 0.93
          ? 'read'
          : 0;
};
function takeSeat(f, now) {
  const L = seatsOf(f),
    used = ents.filter(e => e.act?.k === 'seat' && e.act.f === f);
  if (used.length >= Math.min(6, L.length)) return;
  const free = L.filter(s => !solidGone(s.s) && !used.some(e => e.act.q === s));
  if (!free.length) return;
  const P = ents.filter(e => quiet(e) && !e.act && !e.route && !e.hearth && !e.back && e.f === f);
  if (P.length < 3) return;
  const e = pick(P),
    q = pick(free);
  e.act = { k: 'seat', f, q, s: 0, t: R(45, 130), d: sitWhat(e), k_: 0 };
  if (now) {
    e.x = q.g.x;
    e.y = q.g.y;
  } else {
    e.route = byStreet(e, q.g);
    e.rT = 0;
  }
}
const solidGone = s => !!s.gone || (s.hp !== undefined && s.hp <= 0) || !solids.includes(s);
const offSeat = e => {
  const A = e.act;
  if (A?.k !== 'seat') return;
  if (A.s) {
    e.x = A.q.g.x;
    e.y = A.q.g.y;
  }
  e.sit = 0;
  e.doing = 0;
  e.sz_ = 0;
  e.act = null;
};
{
  const i0 = idleGo;
  idleGo = (e, dt) => {
    const A = e.act;
    if (A?.k !== 'seat') return i0(e, dt);
    if (G.turn || e.tgt || ((A.ck = (A.ck || 0) + dt) > 1.5 && ((A.ck = 0), solidGone(A.q.s)))) {
      offSeat(e);
      return i0(e, dt);
    }
    if (e.route) return i0(e, dt);
    const q = A.q;
    if (A.s === 0) {
      if (hyp(e.x - q.g.x, e.y - q.g.y) > 26) {
        e.act = null;
        e.back = 1;
        return null;
      }
      A.s = 1;
      A.k_ = 0;
      A.x = e.x;
      A.y = e.y;
    }
    if (A.s === 1 || A.s === 3) {
      A.k_ = clamp(A.k_ + (A.s === 1 ? dt : -dt) * 1.5, 0, 1);
      const k = A.k_ * A.k_ * (3 - 2 * A.k_),
        w = Math.atan2(Math.sin(q.a - e.ang), Math.cos(q.a - e.ang));
      e.ang += w * Math.min(1, dt * 7);
      e.x = A.x + (q.x - A.x) * k;
      e.y = A.y + (q.y - A.y) * k;
      e.sit = k > 0.55 ? 1 : 0;
      e.sz_ = k;
      if (A.s === 1 && A.k_ >= 1) A.s = 2;
      if (A.s === 3 && A.k_ <= 0) {
        e.sit = 0;
        e.sz_ = 0;
        e.act = null;
        e.back = 1;
      }
      return null;
    }
    A.t -= dt;
    e.ang = q.a;
    e.x = q.x;
    e.y = q.y;
    A.w = (A.w ?? R(1, 3)) - dt;
    if (A.w <= 0) {
      if (e.doing) {
        e.doing = 0;
        A.w = R(3, 9);
        if (rnd() < 0.3) A.d = sitWhat(e);
      } else {
        e.doing = A.d;
        A.w = A.d === 'read' ? R(24, 60) : A.d === 'smoke' ? R(18, 34) : R(8, 15);
      }
    }
    if (A.t <= 0) {
      e.doing = 0;
      A.s = 3;
    }
    return null;
  };
  let sT = 3;
  stepWorld.after(dt => {
    if (!running || G.dead || G.turn || SCH_()) return;
    sT -= dt;
    if (sT > 0) return;
    sT = R(4, 9);
    if (G.in || (G.wx?.rain || 0) > 0.5) return;
    const f = FK.find(f => {
      const m = campOf(f);
      return !isOut(f) && Math.abs(m.x - G.x) < 1100 && Math.abs(m.y - G.y) < 1000;
    });
    if (f) takeSeat(f);
  });
  startWorld.after(() => {
    for (const k in SITS) delete SITS[k];
    sT = 2;
    for (const f of FK) if (!isOut(f)) for (let i = 0; i < 3; i++) takeSeat(f, 1);
  });
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (e.act?.k === 'seat' && d > 0) offSeat(e);
    return h0(e, d, by, ap);
  };
}
