// Slack Water: elite guards. They stand inside the bases and nowhere else, in the best armor there is, and some of them carry a gun nobody else can lift.
Object.assign(GUNS, {
  mill: {
    name: 'Millrace minigun',
    cal: '308',
    g: 6,
    dmg: 31,
    rate: 0.052,
    mag: 180,
    spread: 0.085,
    range: 620,
    kg: 40,
    val: 46000,
    auto: 1,
    len: 17,
    bur: 34,
    npc: 0.34,
    nodrop: 1,
    wind: 0.6,
    d: 'Six barrels off a lock motor. It takes a moment to come up to speed. Only power armor can lift it.'
  }
});
Object.assign(SIZE, { mill: [6, 2] });
Object.assign(ART, {
  mill: () => {
    const S2 = 'url(#st2)';
    return (
      pa('M6 24h96v5H6zM6 33h96v5H6zM6 42h96v5H6z') +
      ln('M7 25h94M7 34h94M7 43h94', HI, 1) +
      pa('M14 20h8v31h-8zM56 20h8v31h-8zM96 18h10v35H96z', DK) +
      pa('M106 14h58l8 8v28l-8 8h-58z', S2) +
      ln('M112 22h46M112 30h46', '#0008', 2.4) +
      ci(150, 46, 7, BR_) +
      ci(150, 46, 3, DK) +
      pa('M170 20h34l8 6v18l-8 6h-34z', '#4a4d42') +
      ln('M178 20v30M188 20v30', '#0007', 2) +
      pa('M116 4h40v5h-6v6h-7V9h-14v6h-7V9h-6z', DK) +
      pa('M182 50h11l5 20h-13z', WD) +
      pa('M112 58h30v16h-30z', '#5c5a3c') +
      ln('M116 58v16M121 58v16M126 58v16M131 58v16M136 58v16', '#c9973f', 2.4) +
      ln('M142 66q22 4 30-10', '#c9973f', 4) +
      pa('M210 28h20v5h-20z', '#77716c') +
      pa('M108 14h54v3h-54z', '#ff6a52')
    );
  }
});
Object.assign(MATK, { mill: 'metal' });
const isMill = i => !!i?.gun && !!GUNS[i.k].wind,
  inPower = () => topSuit(G.suit) > 5,
  NOLIFT = 'It does not move an inch. Only power armor can lift that.';

/* ---------- picking it up ---------- */
{
  const barred = i => isMill(i) && !inPower() && ((msg = NOLIFT), note(NOLIFT, 4), 1);
  const e0 = ACT.equip;
  ACT.equip = (v, s) => {
    if (barred(find(v))) return;
    const was = G.suit;
    e0(v, s);
    shedMill(was);
  };
  const o0 = ACT.off;
  ACT.off = v => {
    const was = G.suit;
    o0(v);
    shedMill(was);
  };
  const w0 = wearNow;
  wearNow = i => {
    if (!barred(i)) w0(i);
  };
  const l0 = ACT.loot;
  ACT.loot = v => {
    if (!barred(view.c?.inv[v])) l0(v);
  };
  const k1 = ACT.loot1;
  ACT.loot1 = n => {
    if (!(LSTRIP ? 0 : barred(view.c?.inv[n]))) k1(n);
  };
  const u0 = ACT.unlock;
  ACT.unlock = n => {
    if (!barred(chestOf(view.f)[n])) u0(n);
  };
  const a0 = ACT.lootall;
  ACT.lootall = () => {
    const c = view.c,
      M = inPower() ? [] : c.inv.filter(isMill);
    if (!M.length) return a0();
    c.inv = c.inv.filter(i => !M.includes(i));
    if (c.inv.length) a0();
    else closePanel();
    c.inv.push(...M);
    note('You left the minigun. Only power armor can lift that.', 4);
  };
}
function shedMill(was) {
  // take the armor off and the gun goes with it: too heavy to hold up, and it drags at you in the pack
  if (inPower()) return;
  let n = 0;
  G.guns = G.guns.map(g => (isMill(g) ? (G.inv.push(g), (n = 1), null) : g));
  if (n) {
    if (!G.guns[G.cur] && G.guns[1 - G.cur]) G.cur = 1 - G.cur;
    jammed = false;
    reload = 0;
    stats();
    msg = 'The minigun is too heavy to hold without power armor. It went in your pack, and it drags.';
  }
}

/* ---------- six barrels ---------- */
const millHum = (v, k) => {
  if (AC?.state !== 'running' || !G.vol || v < 0.03) return;
  const t = AC.currentTime;
  layerT(t, 64 + k * 120, 0.17, 0.15 * v, 'triangle', 68 + k * 124);
  layerT(t, 130 + k * 250, 0.15, 0.05 * v, 'sine', 134 + k * 254);
  layerN(t, 340 + k * 700, 0.14, 0.1 * v, 'lowpass');
};
let millS = 0,
  millN = 0,
  millT = 0;
{
  const f0 = tryFire;
  tryFire = () => {
    if (isMill(gun()) && gun().mag > 0 && !jammed && reload <= 0 && millS < 1) return;
    f0();
  };
  const s0 = gunSound;
  gunSound = (g, v, far) => {
    if (!GUNS[g.k].wind) return s0(g, v, far);
    if (millN++ % 2) return;
    s0(g, v * 0.8, far);
  };
  const g0 = gunShape;
  gunShape = (Q, k, L, aim, rec, bob) => {
    if (k !== 'mill') return g0(Q, k, L, aim, rec, bob);
    const u = 25 + bob,
      f = 7 - rec * 1.6,
      r = 6,
      sp = Math.floor(rec * 3) * 0.5,
      p = (d, a = 0, h = 0) => Q(f + d, r + a, u + h);
    tube([p(-10), p(4)], [5, 5.2], '#4a4d42', L, 5);
    tube([p(3), p(9)], [5.4, 4.6], '#6a6862', L, 5.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + sp,
        y = Math.cos(a) * 2.7,
        z = Math.sin(a) * 2.7;
      tube([p(8, y, z), p(27, y, z)], [1, 1], '#7b7872', L, 5.8 + z * 0.2 + y * 0.1);
    }
    for (const d of [15, 25]) tube([p(d), p(d + 1.8)], [4.1, 4.1], '#37383a', L, 6.4);
    tube([p(-3, 0, 4), p(-3, 0, 9), p(5, 0, 9), p(5, 0, 4)], [1.1, 1.1, 1.1, 1.1], '#2c2c2a', L, 6.8);
    tube([Q(-13, 9, 38), Q(-7, 15, 29), p(-4, 3.4, -2)], [2.1, 2.1, 2.1], '#a8843c', L, 4.6);
    ball(p(-1, -5, -1), 3.6, '#5c5a3c', L, 5.4);
    return [p(-6, 1, 5), p(3, -2, 8)];
  };
  suitTick.after(dt => {
    const g = gun(),
      on = isMill(g) && inp.fire && reload <= 0 && !jammed && g.mag > 0 && !using;
    millS = clamp(millS + (on ? dt / GUNS[g.k].wind : -dt / 1.1), 0, 1);
    millT -= dt;
    if (millT <= 0) {
      millT = 0.115;
      if (millS > 0.02) millHum(1, millS);
      for (const e of ents)
        if (e.spin > 0.08 && e.hp > 0) millHum(clamp(1 - hyp(e.x - G.x, e.y - G.y) / 640, 0, 1) * 0.9, e.spin);
    }
    if (G.guns.some(isMill) && !inPower()) shedMill();
  });
}

/* ---------- where they stand ---------- */
const ELH = t => (2 + (Math.abs(Math.sin(t * 12.9898) * 43758.5453) % 1)) * 1440, // two to three days, the same every time you ask
  POSTS = [
    [45, -225],
    [20, 70],
    [185, 45]
  ],
  DPOSTS = [
    [-30, 60],
    [70, -95],
    [40, 105],
    [265, 15],
    [-70, -115]
  ];
const eliteMid = f => (isOut(f) ? denMid(f) : campOf(f)),
  eliteBox = f => (isOut(f) ? [425, 225] : [462, 452]),
  eliteSkill = () => clamp(((G.lvl || 1) - 17) / 14, 0, 1); // how well you know where the gaps are: nothing at 17, everything at 31
function mkElite(f, n) {
  const o = isOut(f),
    m = eliteMid(f),
    P = (o ? DPOSTS : POSTS)[n];
  let x = m.x + P[0],
    y = m.y + P[1];
  for (let r = 0; r < 110 && !freeAt(x, y, 17); r += 9)
    for (let a = 0; a < 8; a++) {
      const u = m.x + P[0] + Math.cos(a * 0.785) * r,
        v = m.y + P[1] + Math.sin(a * 0.785) * r;
      if (freeAt(u, v, 17)) {
        x = u;
        y = v;
        break;
      }
    }
  {
    const L = beat(f),
      i = (n * 3) % L.length,
      p = L[i];
    if (p && (o || n < 2)) {
      x = p.x;
      y = p.y;
    }
  }
  const e = mkMan(holdOf(f), x, y, { rk: 6, elite: 1, slot: n, guard: 1, at: f, home: { x, y } });
  wearFrame(e, o ? 5 : 6);
  e.rk = 7;
  e.hat = o ? 'riot' : null;
  const k = o ? ['breaker', 'poesten', 'murmur', 'gavel', 'poesten'][n] : n < 2 ? 'mill' : pick(TOPS[holdOf(f)]);
  e.g = newGun(k, 40, 60);
  e.g.am = k === 'mill' ? 's' : 'h';
  e.g.mag = GUNS[k].mag;
  const h = Math.round((o ? 320 : 430) * mkH());
  e.hp = e.max = h;
  e.arm = o ? 68 : 82;
  e.ang = Math.atan2(y - m.y, x - m.x);
  e.bi = (n * 3) % beat(f).length;
  e.bd = n % 2 ? -1 : 1;
  e.rest = R(0, 4);
  e.plan = [];
  return e;
}
/* ---------- the rounds they walk ---------- */
const RING = [
    [45, -420, 1],
    [402, -420],
    [402, 0, 1],
    [402, 420],
    [10, 420, 1],
    [-432, 420],
    [-432, -8, 1],
    [-432, -420]
  ],
  DRING = [
    [0, -205, 1],
    [402, -205],
    [402, 205],
    [0, 205, 1],
    [-402, 205],
    [-402, -205]
  ],
  BEATS = {};
const clearNear = (x, y, far = 90) => {
  if (freeAt(x, y, 16)) return { x, y };
  for (let r = 10; r <= far; r += 10)
    for (let a = 0; a < 12; a++) {
      const u = x + Math.cos(a * 0.5236) * r,
        v = y + Math.sin(a * 0.5236) * r;
      if (freeAt(u, v, 16)) return { x: u, y: v };
    }
  return null;
};
function beat(f) {
  return (BEATS[f] ??= (() => {
    const m = eliteMid(f);
    return (isOut(f) ? DRING : RING)
      .map(([x, y, g]) => {
        const p = clearNear(m.x + x, m.y + y);
        return p && { ...p, g };
      })
      .filter(Boolean);
  })());
}
function wayIn(f) {
  const m = eliteMid(f),
    o = isOut(f),
    b = baseOf(f);
  const L = o
    ? [
        [m.x, m.y],
        [m.x - 80, m.y - 22],
        [m.x - 205, m.y - 30]
      ]
    : (() => {
        const h = HALLAT.guards[RI(1, 3)];
        return [
          [m.x + 30, m.y - 4],
          [m.x - 182, m.y - 6],
          [b.x + h[0] + R(-20, 20), b.y + h[1] + R(-14, 14)]
        ];
      })();
  return L.map(([x, y]) => clearNear(x, y, 60)).filter(Boolean);
}
function patrol(e, dt) {
  // one leg at a time: out along the wall, and every so often in through a gate to stand about where it is warm
  if (e.rest > 0) {
    e.rest -= dt;
    if (e.rest <= 0) e.back = 0;
    return;
  }
  if (e.back) return;
  e.plan ??= [];
  const L = beat(atOf(e));
  if (!L.length) return;
  let p = e.plan.shift();
  if (p === 'rest') {
    e.rest = R(25, 60);
    return;
  }
  if (p === 'out') {
    e.in_ = 0;
    p = null;
  }
  if (!p) {
    const at = L[e.bi];
    if (at?.g && rnd() < 0.2 && !ents.some(o => o !== e && o.elite && atOf(o) === atOf(e) && o.in_ && o.hp > 0)) {
      const W_ = wayIn(atOf(e));
      if (W_.length) {
        e.in_ = 1;
        e.plan = [...W_, 'rest', ...W_.slice(0, -1).reverse(), at, 'out'];
        return;
      }
    }
    if (rnd() < 0.25 && !e.paused) {
      e.paused = 1;
      e.rest = R(2, 6);
      const m = eliteMid(atOf(e));
      e.ang = Math.atan2(e.y - m.y, e.x - m.x);
      return;
    }
    e.paused = 0;
    e.bi = (e.bi + e.bd + L.length) % L.length;
    p = L[e.bi];
  }
  e.home = { x: p.x, y: p.y };
  e.back = 1;
  e.stuck = 0;
}
let eliteT = 0,
  eliteNew = 1;
function eliteTick(dt) {
  // each post fills again two or three days after whoever held it went down, and never while you are looking
  eliteT -= dt;
  if (eliteT > 0 || G.in || SCH_()) return;
  eliteT = 1.5;
  const now = nowMin();
  G.eg ??= {};
  for (const f of [...FK, ...OUT]) {
    const m = eliteMid(f),
      d = hyp(m.x - here().x, m.y - here().y),
      D = (G.eg[f] ??= {}),
      N = (isOut(f) ? DPOSTS : POSTS).length;
    for (let n = 0; n < N; n++) {
      if (fallen(f) || ents.some(e => e.elite && atOf(e) === f && e.slot === n && e.hp > 0)) continue;
      if (D[n] !== undefined) {
        if (now - D[n] < ELH(D[n]) || d < 900) continue;
        delete D[n];
      } else if (!eliteNew && d < 900) continue;
      ents.push(mkElite(f, n));
    }
  }
  eliteNew = 0;
}
{
  const p0 = populate;
  populate = dt => {
    p0(dt);
    eliteTick(dt);
  };
  startWorld.after(() => {
    eliteNew = 1;
    eliteT = 0;
    millS = 0;
  });
  const t0 = think;
  think = (e, dt) => {
    if (!e.elite) return t0(e, dt);
    const ox = e.x,
      oy = e.y,
      m = labFight ? G : eliteMid(atOf(e)),
      B = labFight ? [9999, 9999] : eliteBox(atOf(e)),
      w = !!GUNS[e.g.k].wind,
      d = hyp(e.x - G.x, e.y - G.y);
    if (e.tgt === P0 && !G.dead && (!G.in || labFight) && d < 600 && e.mem > 0 && los(e.x, e.y, G.x, G.y)) {
      e.see = 1;
      e.mem = Math.max(e.mem, 3);
    }
    if (w) {
      const hot = e.see && e.tgt && !(e.stag > 0) && e.cd < 0.75;
      e.spin = clamp((e.spin || 0) + (hot ? dt / 0.95 : -dt / 1.5), 0, 1);
      if (e.spin < 1 && !(e.bst > 0 && e.spin > 0.6)) e.cd = Math.max(e.cd, 0.05);
    }
    t0(e, dt);
    if (!e.tgt && !e.route && !e.hearth && !G.turn && d < 1300 && !labFight) patrol(e, dt);
    e.calm_ = (e.calm_ || 0) + dt;
    if (e.calm_ > 6 && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * 0.035 * dt);
    if (e.tgt && e.tgt !== P0 && e.calm_ > 12 && !e.see) e.tgt = null;
    if (Math.abs(e.x - m.x) > B[0] || Math.abs(e.y - m.y) > B[1]) {
      if (Math.abs(ox - m.x) <= B[0] && Math.abs(oy - m.y) <= B[1]) {
        e.x = ox;
        e.y = oy;
      } else {
        e.x = clamp(e.x, m.x - B[0], m.x + B[0]);
        e.y = clamp(e.y, m.y - B[1], m.y + B[1]);
      }
      e.stuck = 0;
      e.pth = null;
      e.go = 0;
      if (e.tgt && !e.see) {
        e.tgt = null;
        e.mem = 0;
        e.back = 1;
      }
    }
    if (d < 560 && !G.elT && isFoe(e) && sees(e.x, e.y)) {
      G.elT = G.pwT = 1;
      note(
        G.lvl < 30
          ? 'An elite guard. Most of what you fire will glance off until you know the armor better, somewhere past level 30. Leave.'
          : 'An elite guard. Get behind cover when the barrels start to turn. The battery on its back is the soft spot.',
        8
      );
    }
  };
  const h0 = hurt;
  hurt = (e, d, by, ap = 0) => {
    if (!e.elite) return h0(e, d, by, ap);
    e.calm_ = 0;
    if (by === P0 || by?.crew) {
      d *= 0.25 + 0.9 * eliteSkill();
      if (hyp(e.x - by.x, e.y - by.y) > 640) d *= 0.35;
    }
    h0(e, d, by, ap);
  };
  const m0 = hurtMe;
  hurtMe = (d, l, p, w) => {
    const b = eliteShot;
    eliteShot = null;
    m0(b ? d * (1.5 - 0.88 * eliteSkill()) : d, l, p, w);
  };
  const x0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    x0(e, by);
    if (!e.elite) return;
    (G.eg ??= {})[atOf(e)] ??= {};
    G.eg[atOf(e)][e.slot] = nowMin();
    if (by === P0) addXp(150);
    const c = corpses.at(-1);
    if (!c || c === last) return;
    c.name = 'Elite guard';
    if (rnd() > 0.4) c.inv = c.inv.filter(i => !isMill(i));
    else for (const i of c.inv) if (isMill(i)) for (const p of PK) i.parts[p] = RI(14, 38);
  };
}
let eliteShot = null;
