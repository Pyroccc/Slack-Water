// Slack Water: two things worth screwing onto a gun. A silencer that takes the edge off the report, gives the round a little more, and eats the gun from the inside. A scope for the long street.
Object.assign(ITEMS, {
  sup: {
    name: 'Threaded silencer',
    kg: 0.4,
    val: 1650,
    t: 'att',
    d: 'A can full of baffles. Few will hear you, and a round leaves with 8% more behind it. The hot gas goes back into the action, so the gun wears twice as fast.'
  },
  scope: {
    name: 'Rifle scope',
    kg: 0.6,
    val: 1450,
    t: 'att',
    d: 'Old glass, still true. At a distance your shots land much closer to where you point. Up close it does nothing.'
  }
});
SIZE.sup = SIZE.scope = [1, 1];
MATK.sup = 'gun';
MATK.scope = 'gun';
for (const k of ['sup', 'scope'])
  ART[k] ??= () => '<rect x="6" y="16" width="28" height="9" rx="3" fill="#2b2b2c" stroke="#0f0d0d"/>';
const canAtt = (g, k) =>
    !!g?.gun &&
    !['xbow', 'mill'].includes(g.k) &&
    !(k === 'sup' && (GUNS[g.k].pel || GUNS[g.k].qt || (g.up?.qt && !g.att?.sup))) &&
    !(k === 'scope' && (GUNS[g.k].kg < 1.2 || GUNS[g.k].pel)),
  attLine = g => (g.att?.sup ? ' <b>Silenced.</b>' : '') + (g.att?.scope ? ' <b>Scoped.</b>' : '');
const attBtns = g =>
  ['sup', 'scope']
    .map(k =>
      g.att?.[k]
        ? btn('attoff', 'Take off ' + (k === 'sup' ? 'silencer' : 'scope'), g.id, k)
        : count(k) && canAtt(g, k)
          ? btn('atton', 'Fit ' + (k === 'sup' ? 'silencer' : 'scope'), g.id, k)
          : ''
    )
    .join('');
Object.assign(ACT, {
  atton: (v, k) => {
    const g = find(v);
    if (!g || !canAtt(g, k) || g.att?.[k] || !take(k)) return;
    (g.att ??= {})[k] = 1;
    if (k === 'sup') {
      g.att.q0 = g.up.qt || 0;
      g.up.qt = 1;
    }
    stats();
    msg = k === 'sup' ? 'Silencer on. It will wear the gun faster.' : 'Scope on.';
    clk('rel', 0, 0.8);
    clk('seat', 0.12, 0.9, 1.1);
    clk('lift', 0.34, 0.7);
  },
  attoff: (v, k) => {
    const g = find(v);
    if (!g?.att?.[k]) return;
    g.att[k] = 0;
    if (k === 'sup') g.up.qt = g.att.q0 || 0;
    give(k);
    stats();
    msg = 'Off, and back in your pack.';
    clk('lift', 0, 0.8);
    clk('drag', 0.08, 0.6);
  }
});
{
  const c0 = combo;
  combo = (a, b) =>
    a && b && ['sup', 'scope'].includes(a.k) && b.gun && canAtt(b, a.k) && !b.att?.[a.k]
      ? ['atton', b.id, a.k, a.k === 'sup' ? 'Fit silencer' : 'Fit scope']
      : c0(a, b);
  const d0 = dmgOf;
  dmgOf = g => d0(g) * (g.att?.sup ? 1.08 : 1);
  const f0 = tryFire;
  tryFire = () => {
    const g = gun(),
      n = g?.mag;
    f0();
    if (g?.att?.sup && g.mag < n)
      for (const p of PK) if (rnd() < (GUNS[g.k].auto ? 0.06 : 0.13)) g.parts[p] = Math.max(1, g.parts[p] - 1);
  };
  const s0 = gunSound;
  gunSound = (g, v, far) => {
    if (!g.att?.sup) return s0(g, v, far);
    if (!AC || AC.state !== 'running' || !G.vol) return;
    const t = AC.currentTime,
      h = GUNS[g.k].dmg > 40 ? 1.15 : 1,
      k = v * (far ? 0.5 : 1) * h; // no whistle and no spring: a breath knocked out of something heavy, then the action working
    layerT(t, 128 * R(0.94, 1.06), 0.075, 1 * k, 'sine', 42);
    layerN(t, 480, 0.05, 1.25 * k, 'lowpass');
    layerN(t + 0.002, 1250, 0.028, 0.6 * k, 'bandpass', 0.7);
    layerN(t + 0.012, 300, 0.17, 0.5 * k, 'lowpass');
    layerN(t + 0.03, 760, 0.1, 0.16 * k, 'bandpass', 0.6);
    if (!far) {
      clk('home', 0.045, 0.34 * v, 1.12);
      if (rnd() < 0.5) layerN(t + 0.22, 900, 0.02, 0.08 * v, 'bandpass', 1.4);
    }
  };
}
const scopeK = g => {
  if (!g?.att?.scope) return 1;
  const p = target || (cross && stance ? cross : null),
    d = p ? hyp(p.x - G.x, p.y - G.y) : 260;
  return 1 - 0.55 * clamp((d - 110) / 240, 0, 1);
};
/* on the gun in your hands */
let ATTME = null;
{
  const p0 = person1;
  person1 = (x, y, a) => {
    ATTME = a.co ? a.who?.cos?.att || null : a.me ? gun()?.att || null : a.att || null;
    try {
      p0(x, y, a);
    } finally {
      ATTME = null;
    }
  };
  const g0 = gunShape;
  gunShape = (Q, k, L, aim, rec, bob) => {
    const r = g0(Q, k, L, aim, rec, bob),
      A = ATTME;
    if (!A || !(A.sup || A.scope)) return r;
    const D = GUNS[k],
      pistol = D.kg < 1.2,
      len = D.len * 1.15,
      am = +aim || 0,
      w = am * am * (3 - 2 * am),
      m = (a, b) => a + (b - a) * w,
      u = m(30.5 + bob, 41),
      f0 = (pistol ? 14 : 5) - rec * 3.5,
      dz = m(-0.74, 0),
      r0 = m(2, 3),
      p = (d, h = 0) => Q(f0 + d * m(0.62, 1), r0 - m(d * 0.34, 0), u + d * dz + rec * d * 0.12 + h);
    if (A.sup) {
      tube([p(len - 0.5), p(len + 9.5)], [2.35, 2.35], '#232425', L, 3);
      seg(p(len + 1), p(len + 1.8), 5, '#3b3c3d', L, 3.2);
    }
    if (A.scope) {
      tube([p(len * 0.2, 3.4), p(len * 0.52, 3.4)], [1.25, 1.25], '#1f2022', L, 4);
      tube([p(len * 0.5, 3.4), p(len * 0.6, 3.4)], [1.7, 2], '#28292b', L, 4.2);
      ball(p(len * 0.61, 3.4), 1.3, '#5b6fa8', L, 4.6);
    }
    return r;
  };
}
/* where they turn up */
{
  const s0 = stashLoot;
  stashLoot = t => {
    const L = s0(t);
    if (rnd() < [0, 0.015, 0.05, 0.1, 0.16][t] || 0) L.push({ k: pick(['sup', 'scope']), n: 1 });
    return L;
  };
  const d0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    d0(e, by);
    const c = corpses.at(-1);
    if (e.man && c && c !== last && !SCH_() && rnd() < (e.elite ? 0.14 : (e.rk || 0) >= 4 ? 0.022 : 0.004))
      c.inv.push({ k: pick(['sup', 'scope']), n: 1 });
  };
  const k0 = stockOf;
  stockOf = f => {
    const L = k0(f);
    if (view?.e || view?.med || !L || L._att === G.stockDay?.[f]) return L;
    L._att = G.stockDay?.[f];
    if (!L._a1) {
      L._a1 = 1;
      const h = i =>
        Math.abs(Math.sin((G.day * 7 + f.charCodeAt(0) * 13 + f.charCodeAt(1)) * (12.9 + i)) * 43758.5) % 1;
      for (const [i, k] of [
        [1, 'sup'],
        [2, 'scope']
      ])
        if (h(i) < 0.3 && !L.some(q => q.k === k)) L.push({ k, n: 1 });
    }
    return L;
  };
}
