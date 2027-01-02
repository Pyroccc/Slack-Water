// Slack Water: where people left their cars. In the painted spaces of a lot, two and three together. Along the curb, nose to
// tail. And here and there across the road, where somebody opened the door and ran. Runs once, before anything is drawn.

const CARK = [
  // what it is: half its length, half its width, how common
  ['sedan', 29, 13.5, 0.42],
  ['wagon', 30, 13.5, 0.2],
  ['pickup', 31, 14, 0.2],
  ['van', 30, 14.5, 0.18]
];
const CARTURN = [0, 90, 180, 270].flatMap(q => [-3, 3, 22, 45, 68].map(a => q + a)), // the ways a car can stand, in degrees: there is a picture of each
  nearTurn = yaw => {
    const off = t => Math.abs(Math.atan2(Math.sin(yaw - (t * Math.PI) / 180), Math.cos(yaw - (t * Math.PI) / 180)));
    return CARTURN.reduce((b, t, i) => (off(t) < off(CARTURN[b]) ? i : b), 0);
  };
const STALLS = new Map(); // painted spaces by block, for the ground: [x, y, half width, half length, turned]
{
  let q = 77123;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647,
    span = (a, b) => a + r() * (b - a),
    kindOf = v => {
      let u = v;
      for (const k of CARK) if ((u -= k[3]) < 0) return k;
      return CARK[0];
    },
    near = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
  const cars = solids.filter(s => s.car !== undefined && s.x < W),
    SQ = 300,
    cells = new Map(),
    each = (o, m, fn) => {
      for (let i = Math.floor((o.x - m) / SQ); i <= Math.floor((o.x + o.w + m) / SQ); i++)
        for (let j = Math.floor((o.y - m) / SQ); j <= Math.floor((o.y + o.h + m) / SQ); j++) fn(i * 9999 + j);
    },
    put = (o, m) => each(o, m, k => (cells.get(k) || cells.set(k, []).get(k)).push([o, m]));
  for (const s of solids) if (s.car === undefined && s.x < W) put(s, s.t === 'water' ? 12 : 6);
  for (const h of BLD) {
    if (h.dead) continue;
    put(h, 6);
    // nobody parks across a doorway
    const x = h.x + h.w / 2,
      y = h.y + h.h / 2;
    for (const d of h.doors)
      put(
        {
          n: { x: x - 34, y: h.y - 66, w: 68, h: 66 },
          s: { x: x - 34, y: h.y + h.h, w: 68, h: 66 },
          w: { x: h.x - 66, y: y - 34, w: 66, h: 68 },
          e: { x: h.x + h.w, y: y - 34, w: 66, h: 68 }
        }[d],
        0
      );
  }
  for (const c of chests) if (!c.room) put({ x: c.x - 14, y: c.y - 14, w: 28, h: 28 }, 6);
  // the ground a car really covers, turned any way: one box if it stands square, a chain of small ones if not
  const cover = (x, y, a, L, B) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    if (Math.min(Math.abs(c), Math.abs(s)) < 0.12) {
      const w = Math.abs(c) > 0.5 ? L : B,
        h = Math.abs(c) > 0.5 ? B : L;
      return [{ x: x - w, y: y - h, w: w * 2, h: h * 2 }];
    }
    return [-0.7, -0.24, 0.24, 0.7].map(k => ({ x: x + c * L * k - 10.5, y: y + s * L * k - 10.5, w: 21, h: 21 }));
  };
  const free = (P, gap) =>
    P.every(p => {
      if (p.x < OX + 20 || p.y < 20 || p.x + p.w > W - 20 || p.y + p.h > H - 20) return false;
      let ok = true;
      each(p, 0, k => {
        if (ok)
          for (const [o, m] of cells.get(k) || []) if (near(p, o, o.car === undefined ? m : gap)) return (ok = false);
      });
      return ok;
    });
  const settle = (s, x, y, a, gap = 9) => {
    const k = kindOf((s.car * 7.31) % 1);
    let P = cover(x, y, a, k[1], k[2]);
    if (!free(P, gap)) return false;
    // stand it just as its picture does, if there is room
    const t = (CARTURN[nearTurn(a)] * Math.PI) / 180,
      Q = cover(x, y, t, k[1], k[2]);
    if (free(Q, Math.min(gap, 4))) [a, P] = [t, Q];
    const c = Math.abs(Math.cos(a)),
      n = Math.abs(Math.sin(a)),
      w = c * k[1] + n * k[2],
      h = n * k[1] + c * k[2];
    Object.assign(s, { x: x - w, y: y - h, w: w * 2, h: h * 2, yaw: a, ck: k[0], L: k[1], B: k[2] });
    s.parts = P.map(p => Object.assign(Object.create(s), p));
    for (const p of s.parts) put(p, 0);
    return true;
  };
  const crooked = () => (r() < 0.2 ? span(-0.42, 0.42) : span(-0.05, 0.05)) + (r() < 0.5 ? Math.PI : 0),
    lost = []; // no room where it stood
  const byBlock = new Map(),
    cell = o => Math.floor((o.x + o.w / 2 - OX) / CW) + ',' + Math.floor((o.y + o.h / 2) / CH);
  for (const s of cars) (byBlock.get(cell(s)) || byBlock.set(cell(s), []).get(cell(s))).push(s);
  // lots first: rows of spaces, and the cars in them stand together
  for (const [id, L] of byBlock) {
    const b = BK[id];
    if (!b || !['lot', 'mall'].includes(b.k)) continue;
    const S = [],
      down = r() < 0.5, // which way the spaces run
      y0 = b.k === 'mall' ? b.y + 216 : b.y + 44,
      rows = b.k === 'mall' ? [y0 + 34] : [y0 + 14, y0 + 172];
    for (const [i, at] of rows.entries())
      for (let n = 0; n < 7; n++) {
        const u = 40 + n * 40;
        S.push(
          down || b.k === 'mall'
            ? { x: b.x + u, y: at, a: Math.PI / 2, i, n }
            : { x: at - b.y + b.x, y: b.y + u, a: 0, i, n }
        );
      }
    STALLS.set(id, S);
    let row = Math.floor(r() * rows.length),
      n = Math.floor(r() * 5);
    const want = L.concat(r() < 0.5 ? [] : []);
    for (const s of want) {
      if (r() < 0.16) {
        // left at an angle in the middle of the lot
        let ok = 0;
        for (let t = 0; t < 14 && !ok; t++)
          ok = settle(s, b.x + span(60, b.w - 60), b.y + span(90, b.h - 60), span(0, 6.28), 16);
        if (ok) continue;
      }
      let ok = 0;
      for (let t = 0; t < 14 && !ok; t++) {
        const q = S.find(q => q.i === row && q.n === n);
        ok = q && settle(s, q.x + span(-2, 2), q.y + span(-4, 4), q.a + crooked(), 4);
        n++;
        if (n > 6 || (ok && r() < 0.18)) {
          n = Math.floor(r() * 4);
          row = (row + 1) % rows.length;
        }
      }
      if (!ok) lost.push(s);
    }
  }
  // yards, bridges and landmarks: near where they were, facing wherever they stopped
  for (const s of cars) {
    if (s.yaw !== undefined || lost.includes(s)) continue;
    const x = s.x + s.w / 2,
      y = s.y + s.h / 2,
      river = !BK[cell(s)];
    let ok = 0;
    for (let t = 0; t < 26 && !ok; t++) {
      const a = river ? (r() < 0.5 ? Math.PI : 0) + span(-0.8, 0.8) : span(0, 6.28);
      ok = settle(s, x + span(-t, t), y + span(-t, t), a, 12);
    }
    if (!ok) ok = settle(s, x, y, 0, 0);
    if (!ok) lost.push(s);
  }
  // the curb: along the front of a block, one to four in a line, and sometimes one that never finished the turn
  const fresh = [],
    curb = [];
  for (const b of blocks) {
    if (b.c >= OLDC || b.f || b.an || b.silt || /^(woods|field|pond|creek|mire|orchard|den|base|annex)/.test(b.k))
      continue;
    for (const v of [0, 1])
      if (r() < 0.2 && !FK.some(f => inCamp(f, b.x + (v ? -50 : b.w / 2), b.y + (v ? b.h / 2 : -50), 60)))
        curb.push([b, v]);
  }
  for (let i = curb.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [curb[i], curb[j]] = [curb[j], curb[i]];
  }
  const next = () => {
    if (lost.length) return lost.pop();
    if (fresh.length >= 95) return null;
    const s = { x: 0, y: 0, w: 58, h: 28, t: 'low', car: Math.floor(r() * 1e6) / 1e6 };
    fresh.push(s);
    return s;
  };
  let hand = null;
  for (const [b, v] of curb) {
    const len = v ? b.h : b.w,
      line = r() < 0.72,
      n = line ? 1 + Math.floor(r() ** 1.4 * 4) : 1,
      far = r() < 0.4; // the other side of the street
    let u = span(40, Math.max(50, len - 40 - n * 68));
    for (let i = 0; i < n; i++, u += span(66, 80)) {
      if (u > len - 34) break;
      hand ??= next();
      if (!hand) break;
      const off = line ? (far ? -79 : -21) + span(-2, 2) : span(-66, -34),
        a = (line ? crooked() * (r() < 0.9 ? 1 : 1) : span(0, 6.28)) + (v ? Math.PI / 2 : 0);
      if (settle(hand, v ? b.x + off : b.x + u, v ? b.y + u : b.y + off, a, 6)) hand = null;
    }
  }
  if (hand) lost.push(hand);
  for (const s of fresh) if (s.yaw !== undefined) solids.push(s);
  // whatever still has nowhere to go stays square, right where it was
  for (const s of lost)
    if (s.yaw === undefined && !fresh.includes(s)) {
      const k = CARK[0];
      Object.assign(s, { yaw: 0, ck: k[0], L: k[1], B: k[2], w: 58, h: 27 });
    }
  // the collision grid knew them all as squares: put down what they cover now
  for (const L of grid.values()) for (let i = L.length - 1; i >= 0; i--) if (L[i].car !== undefined) L.splice(i, 1);
  for (const s of solids)
    if (s.car !== undefined)
      for (const p of s.parts || [s])
        for (let i = Math.floor(p.x / GC); i <= Math.floor((p.x + p.w) / GC); i++)
          for (let j = Math.floor(p.y / GC); j <= Math.floor((p.y + p.h) / GC); j++) {
            const k = gk(i, j);
            (grid.get(k) || grid.set(k, []).get(k)).push(p);
          }
}
