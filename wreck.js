// Slack Water: things come apart when you shoot them. Trees throw splinters, bins dent before they burst, and a row of old crates is only wood.
{
  const s0 = stopsAt;
  stopsAt = (x, y, z) => {
    const r = s0(x, y, z);
    if (r || !(z < 92)) return r;
    const L = grid.get(gk(Math.floor(x / GC), Math.floor(y / GC)));
    if (L)
      for (const s of L)
        if (s.t === 'tree') {
          const u = x - s.x - 8,
            v = y - s.y - 8;
          if (u * u + v * v < 46) {
            stopsAt.tree = s;
            return 'wood';
          }
        }
    return '';
  };
  struck.after((x, y, z, m) => {
    if (m !== 'wood') return;
    const t = stopsAt.tree;
    stopsAt.tree = null;
    for (let i = 0; i < (t ? 13 : 6); i++) {
      const a = R(0, 6.28),
        v = R(30, 170);
      fx.push({
        t: 'p',
        x,
        y,
        z: z + R(-3, 3),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        vz: R(20, 150),
        c: pick(['#c9a87a', '#e0c79b', '#7a5a3c', '#4a3626']),
        s: R(1.4, 4.6),
        l: R(0.35, 0.95)
      });
    }
    fx.push({ t: 'sm', x, y, z, vx: R(-10, 10), vy: R(-10, 10), l: 0.5 });
    if (t) {
      t.wob = 0.28;
      if (!blockedAt(x + 6, y + 6)) markAt(x, y, z, 'wood', 0.8);
      if (rnd() < 0.4)
        for (let i = 0; i < 4; i++)
          fx.push({
            t: 'p',
            x: x + R(-22, 22),
            y: y + R(-22, 22),
            z: R(80, 120),
            vx: R(-14, 14),
            vy: R(-14, 14),
            vz: R(-50, -14),
            c: pick(['#5a4a30', '#6d5a34', '#3f3626']),
            s: R(1.6, 3.2),
            l: R(1, 2)
          });
      if (hyp(x - G.x, y - G.y) < 520) {
        foley('chop', 0.55);
        foley('bread', 0.5, 0.03);
      }
    }
  });
}
/* ---------- rows of long boxes ---------- */
const ROWB = solids.filter(s => (s.cv && !['bags', 'jersey', 'bin'].includes(s.cv)) || (s.pr === 'pile' && !s.b));
ROWB.forEach(s => {
  s.x0 = s.x;
  s.rid = Math.round(s.x) + ',' + Math.round(s.y);
});
const rowsBack = () => {
  const D = G?.rowb || {};
  for (const s of ROWB) {
    const gone = D[s.rid] > G.day - 3;
    s.x = gone ? -9999 : s.x0;
    s.gone = gone ? 1 : 0;
    s.hp = undefined;
  }
};
function hitRow(s, pow, a, hx, hy) {
  s.hp = (s.hp ?? Math.max(s.w, s.h) / 14) - pow;
  s.wob = 0.25;
  foley('wood', 1.1);
  foley('chop', 0.5, 0.02);
  for (let i = 0; i < 6; i++) splinter({ x: hx, y: hy, v: 0 }, a, 0.7);
  if (s.hp > 0) return;
  const cx = s.x + s.w / 2,
    cy = s.y + s.h / 2;
  (G.rowb ??= {})[s.rid] = G.day;
  for (let i = 0; i < 30; i++) splinter({ x: s.x + rnd() * s.w, y: s.y + rnd() * s.h, v: 0 }, a, 1.1);
  for (let i = 0; i < 8; i++)
    fx.push({
      t: 'sm',
      x: s.x + rnd() * s.w,
      y: s.y + rnd() * s.h,
      z: R(4, 22),
      vx: R(-25, 25),
      vy: R(-25, 25),
      l: R(0.6, 1.1)
    });
  s.x = -9999;
  s.gone = 1;
  shake = Math.min(12, shake + 6);
  slowT = Math.max(slowT, 0.08);
  foley('apart', 1.2);
  foley('wood', 1, 0.06);
  foley('wood', 0.8, 0.14);
  addXp(3);
  const inv = [];
  if (rnd() < 0.35) give('wood', 1, inv);
  if (rnd() < 0.035) {
    const [k, n0, n1] = pick(BLOOT[0]);
    give(k, ITEMS[k].cond ? 1 : RI(n0, n1), inv);
    if (rnd() < 0.05)
      inv.push(newGun(pick(['kestrel', 'stoop', 'pepper', 'mender', 'heddle', 'cadet', 'sexton']), 20, 80));
  }
  if (inv.length) corpses.push({ x: cx, y: cy, ang: 0, man: 1, f: G.f, inv, l: 240, name: 'Broken boxes', bag: 1 });
}
{
  const h0 = hitThing;
  hitThing = m => {
    const h = ahead(G.x, G.y, m.a, m.reach * 0.86);
    if (h?.s && ROWB.includes(h.s) && !h.s.gone) return hitRow(h.s, m.kind === 'fist' ? 0.7 : 1.4, m.a, h.x, h.y);
    h0(m);
  };
  startWorld.after(() => {
    rowsBack();
  });
  afterTurn.after(() => {
    rowsBack();
  });
  const d0 = drawCover;
  drawCover = (o, L) => {
    if (o.s.gone) return;
    d0(o, L);
  };
  const w0 = drawLow;
  drawLow = o => {
    if (o.s?.gone) return;
    w0(o);
  };
  // your own rounds find boxes and bins without your having to line up on them; the one you are leaning on is spared
  const c0 = crateShot;
  crateShot = b => {
    if (b.owner !== P0) return false;
    const from = Math.max(0, hyp(b.x - G.x, b.y - G.y));
    if (from > (stance || crouch > 0.4 ? 40 : 15)) {
      for (const c of closeBy().c) {
        if (G.broken[c.id] || Math.abs(c.x - b.x) > 12 || Math.abs(c.y - b.y) > 12) continue;
        if (target && !inp.mouse && hyp(target.x - G.x, target.y - G.y) > from + 26) continue;
        if (c.v === 3) binHit(c, b);
        hitCrate(c, clamp(b.dmg / (c.v === 3 ? 58 : 16), c.v === 3 ? 0.35 : 0.5, c.v === 3 ? 1.7 : 4));
        return true;
      }
      const L = grid.get(gk(Math.floor(b.x / GC), Math.floor(b.y / GC)));
      if (L && !(target && !inp.mouse))
        for (const s of L)
          if (s.rid && !s.gone && b.x > s.x && b.x < s.x + s.w && b.y > s.y && b.y < s.y + s.h) {
            hitRow(s, clamp(b.dmg / 18, 0.6, 3), Math.atan2(b.vy, b.vx), b.x, b.y);
            return true;
          }
    }
    return c0(b);
  };
}
function binHit(c, b) {
  const a = Math.atan2(b.vy, b.vx);
  for (let i = 0; i < 7; i++) {
    const q = a + Math.PI + R(-1, 1),
      v = R(40, 190);
    fx.push({
      t: 'em',
      x: b.x,
      y: b.y,
      z: R(12, 30),
      vx: Math.cos(q) * v,
      vy: Math.sin(q) * v,
      vz: R(20, 150),
      l: R(0.15, 0.4)
    });
  }
  markAt(c.x + R(-4, 4), c.y + 9, R(10, 24), 'steel', 0.7);
  c.dents = (c.dents || 0) + 1;
  if (c.dents % 2 === 0)
    for (let i = 0; i < 4; i++)
      fx.push({
        t: 'p',
        x: c.x,
        y: c.y,
        z: 32,
        vx: R(-60, 60),
        vy: R(-60, 60),
        vz: R(60, 160),
        c: pick(['#c9c0a8', '#8a7a5c', '#5a6a4a', '#a34a34']),
        s: R(2, 5),
        l: R(0.5, 1.1)
      });
}
/* ---------- one crate a day, from your own people ---------- */
{
  const o0 = openSupply;
  openSupply = f =>
    holdOf(f) !== G.f && !SCH_()
      ? note(`This one is for ${FACTIONS[holdOf(f)].name.replace(/^The /, 'the ')}. Yours is at ${BN[homeOf(G.f)]}.`, 4)
      : o0(f);
}
/* ---------- the Turn ---------- */
{
  const t0 = turnHurt;
  turnHurt = dt => {
    const p = inPower() ? 0.12 : inExo_() ? 0.55 : 1;
    if (p === 1) return t0(dt);
    const r = red;
    t0(dt * p);
    red = Math.max(r, p * 0.4);
    if (inPower() && !(turnHurt.t > tick)) {
      turnHurt.t = tick + 30;
      note('The armor takes most of it. It will not hold for ever.', 4);
    }
  };
  const h0 = hurt;
  hurt = (e, d, ...a) => {
    if (e?.elite && G.turn === 2 && !a.length) return;
    h0(e, d, ...a);
  };
}
function inExo_() {
  return !!G.suit && SUITS[G.suit.k].g === 5 && (G.suit.bat || 0) > 0;
}
