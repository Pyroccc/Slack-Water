// Slack Water: the test room. Name your character 31563156 and the game opens here instead: everybody and everything in
// it, turning slowly on the spot, harmless, and back on their feet a moment after you drop them. Crates hold every item.
const LABKEY = '31563156',
  LABBACK = 1.6, // seconds before a target stands up again
  LABTURN = 0.62;
let labWant = 0,
  labDown = [],
  labRep = null, // standing does not change in here
  labT = 0,
  LSW = null; // what is being swapped: 0 or 1 for a gun, or suit, or head
const labName = () => $('#pname').value.replace(/[^0-9a-z]/gi, '') === LABKEY;
$('#start').addEventListener('click', () => (labWant = labName() ? 1 : 0), true);

/* ---------- who stands where ---------- */
const LABSHOW = { f: 0, k: 0, a: -1 }, // which faction, which creatures, and what they are made to wear (-1: their own)
  labGroups = () => {
    // creatures by how much it takes to put one down. A new one finds its own group
    const L = [[], [], []];
    for (const k in BEASTS) if (k !== 'dummy') L[BEASTS[k].hp <= 110 ? 0 : BEASTS[k].hp <= 200 ? 1 : 2].push({ k });
    L[2].push({ k: 'boar', ride: 1 });
    return L;
  },
  labSuits = () => Object.keys(SUITS).sort((a, b) => SUITS[a].g - SUITS[b].g);
function labFolk(f, n, x, y) {
  const o = isOut(f),
    man = (rk, more = {}) => mkMan(f, x, y, { rk, ...more });
  if (n < 3) return man([0, 3, 6][n]);
  if (n === 3) return mkElite(f, 0);
  if (n === 4)
    return man(6, {
      role: 'leader',
      nm: FACTIONS[f].lead,
      lk: { pick: 2, cord: 8, surv: 5, whel: 2, calm: 8, lock: 3, coll: 1, meri: 7 }[f] ?? 0
    });
  if (n < 9) {
    const role = ['trader', 'medic', 'smith', 'tech'][n - 5];
    return man(3, { role, ...(role === 'smith' ? { suit: 'apron' } : {}) });
  }
  if (n === 9) return o ? null : mkTurret(f, 0);
  if (n === 11) return o ? null : man(3, { role: 'robo', suit: 'linesman', hat: 'hardhat' });
  return o ? null : man(n === 10 ? 5 : 3, n === 10 ? { role: 'gate' } : { role: 'engraver', suit: 'apron' });
}
function labDress(e, k) {
  // the same person in something else, and as hard to hurt as it makes them
  const g = SUITS[k].g;
  e.suit = k;
  e.arm = Math.max(6, SUITS[k].armor);
  e.sx = g > 4 ? g : 0;
  if (g > 5) e.hat = null;
}
function labPut(s) {
  // s: {f, n} for people, {k} for creatures, and the spot
  // Anyone new to the game belongs in labFolk, LABCOLS and labSpots; creatures added to BEASTS turn up by themselves
  const e = s.ride
    ? mkRider(s.x, s.y, 4)
    : s.bot
      ? mkBot(s.bot, s.x, s.y)
      : s.k
        ? mkBeast(s.k, s.x, s.y)
        : labFolk(s.f, s.n, s.x, s.y);
  if (!e) return null;
  Object.assign(e, { x: s.x, y: s.y, dev: s, ang: s.a, home: { x: s.x, y: s.y }, mad: 99, fix: 0, room: LAB.id });
  for (const k of ['guard', 'at', 'hunt', 'plan', 'bi']) delete e[k];
  if (e.tur)
    e.fix = 1; // bolted down
  else if (s.suit && e.man) labDress(e, s.suit);
  ents.push(e);
  return e;
}
const labSpots = () => {
  // one faction on the left, one group of creatures on the right, with room to walk round every one of them
  const f = [...FK, ...OUT][LABSHOW.f],
    suit = labSuits()[LABSHOW.a],
    L = [];
  for (let n = 0, i = 0; n < LABCOLS.length; n++) {
    if (n > 8 && isOut(f)) continue; // no turrets or gates in the dens
    L.push({ f, n, suit, x: LAB.x + 270 + (i % 6) * 96, y: LAB.y + 330 + Math.floor(i / 6) * 112, a: 0 });
    i++;
  }
  Object.keys(BOTS).forEach((bot, i) => L.push({ bot, x: LAB.x + 480 + i * 96, y: LAB.y + 600, a: 0 }));
  labGroups()[LABSHOW.k].forEach((q, i) =>
    L.push({ ...q, x: LAB.x + 1060 + (i % 2) * 140, y: LAB.y + 330 + (i >> 1) * 128, a: 0 })
  );
  return L;
};
/* ---------- three switches: who, in what, and which creatures ---------- */
const LABSW = [
  {
    n: 'Faction',
    x: LAB.x + 420,
    y: LAB.y + 540,
    all: () => [...FK, ...OUT],
    at: 'f',
    v: () => FACTIONS[[...FK, ...OUT][LABSHOW.f]].name
  },
  {
    n: 'Armor',
    x: LAB.x + 620,
    y: LAB.y + 540,
    all: () => [0, ...labSuits()],
    at: 'a',
    from: -1,
    v: () =>
      LABSHOW.a < 0 ? 'Their own' : `${SUITS[labSuits()[LABSHOW.a]].name}, tier ${SUITS[labSuits()[LABSHOW.a]].g}`
  },
  {
    n: 'Creatures',
    x: LAB.x + 1130,
    y: LAB.y + 700,
    all: labGroups,
    at: 'k',
    v: () => ['Tier 1, small', 'Tier 2, dangerous', 'Tier 3, heavy'][LABSHOW.k]
  }
];
for (const w of LABSW) {
  const k = gk(Math.floor(w.x / GC), Math.floor(w.y / GC));
  (grid.get(k) || grid.set(k, []).get(k)).push({ x: w.x - 6, y: w.y - 6, w: 12, h: 12, t: 'low' });
}
function labFill() {
  ents = ents.filter(e => !e.dev);
  labDown = [];
  for (const q of labSpots()) labPut(q);
}
function labThrow(w) {
  const lo = w.from || 0,
    n = w.all().length;
  LABSHOW[w.at] = ((LABSHOW[w.at] - lo + 1) % n) + lo;
  w.t = 1;
  labFill();
  for (const e of ents) if (e.dev && (w.at === 'k') === !e.man) ring(e.x, e.y, 26, '#cfc3a4');
  foley('latch', 0.9);
  foley('metal', 0.5, 0.08);
  buzz(18);
}
function labSwitch(w) {
  // a post with a throw lever: it goes over with a clunk and settles back
  const L = lit(w.x, w.y + 8),
    P = (z, dx = 0) => {
      const p = iso(w.x, w.y, z);
      return [p[0] + dx, p[1]];
    },
    k = (w.t = Math.max(0, (w.t || 0) - 0.045)),
    a = -0.75 + Math.sin(Math.min(1, k * 1.6) * 3.1416) * 1.5,
    q = P(33);
  prism(w.x - 6, w.y - 6, 12, 12, 0, 4, '#2c2f31', L);
  prism(w.x - 3, w.y - 3, 6, 6, 4, 26, '#565b5e', L);
  prism(w.x - 6, w.y - 6, 12, 12, 26, 38, '#7a3b30', L);
  X.save();
  X.lineCap = 'round';
  const tip = [q[0] + Math.sin(a) * 19, q[1] - Math.cos(a) * 19];
  for (const [c, lw] of [
    ['#0b0908', 5.4],
    ['#a9aeb0', 3]
  ]) {
    X.strokeStyle = c;
    X.lineWidth = lw;
    X.beginPath();
    X.moveTo(...q);
    X.lineTo(...tip);
    X.stroke();
  }
  X.fillStyle = '#c8432f';
  X.strokeStyle = '#0b0908';
  X.lineWidth = 1.4;
  X.beginPath();
  X.arc(tip[0], tip[1], 4.4, 0, 7);
  X.fill();
  X.stroke();
  X.textAlign = 'center';
  X.lineJoin = 'round';
  X.lineWidth = 3;
  for (const [t, dy, f, c] of [
    [w.n, -41, '700 10px Barlow, sans-serif', '#c7b48c'],
    [w.v(), -28, '700 13px Barlow, sans-serif', '#efe4cf']
  ]) {
    X.font = f;
    X.strokeText(t, q[0], q[1] + dy);
    X.fillStyle = c;
    X.fillText(t, q[0], q[1] + dy);
  }
  X.restore();
}
{
  const t0 = think;
  think = (e, dt) => {
    if (!e.dev || labFight) return t0(e, dt);
    e.x = e.dev.x;
    e.y = e.dev.y;
    e.dev.a = e.ang = wrapA(e.dev.a + dt * LABTURN);
    e.vx = e.vy = e.kvx = e.kvy = 0;
    e.tgt = null;
    e.see = e.mem = e.par = e.wind = e.leap = e.chg = e.bst = 0;
    e.cd = 9;
    e.mad = 99;
    if (e.hurt > 0) e.hurt -= dt;
  };
  const d0 = die;
  die = (e, by) => {
    if (!e.dev || labFight) return d0(e, by);
    labDown.push({ t: LABBACK, s: e.dev });
    const n = corpses.length;
    d0(e, by);
    for (const c of corpses.slice(Math.min(n, corpses.length - 1))) c.l = Math.min(c.l, LABBACK + 2.5);
  };
  const h0 = hurtMe;
  hurtMe = (...a) => (DEVR && !(labFight?.on > 0) ? undefined : h0(...a));
  const x0 = addXp;
  addXp = n => (DEVR ? undefined : x0(n));
}

/* ---------- crates of everything ---------- */
const labTier = D => Object.keys(D).sort((a, b) => (D[a].g || 0) - (D[b].g || 0)), // plainest first
  labAll = (t, n = 1) =>
    Object.keys(ITEMS)
      .filter(k => t.includes(ITEMS[k].t))
      .sort((a, b) => (ITEMS[a].t === 'ammo' && ITEMS[b].t === 'ammo' ? ammoRank({ k: a }) - ammoRank({ k: b }) : 0))
      .map(k => [k, n]),
  labInv = L => {
    const inv = [];
    for (const [k, n] of L) give(k, n, inv);
    return inv;
  },
  labGun = k => {
    const g = newGun(k, 100, 100);
    g.mag = GUNS[k].mag;
    return g;
  };
const LABCRATES = [
  ['Weapons', '#7a3b30', () => labTier(GUNS).map(labGun)],
  ['Armor', '#4c5f73', () => labTier(SUITS).map(k => newSuit(k, 100))],
  [
    'Helmets and packs',
    '#5d6b4a',
    () => [...labTier(HATS).map(k => newHat(k, 100)), ...Object.keys(PACKS).map(newPack)]
  ],
  ['Ammo', '#8a6a2e', () => labInv(labAll(['ammo'], 60))],
  ['Blades and gear', '#5b5552', () => labInv(labAll(['gear', 'bk', 'sound']))],
  ['Medicine and food', '#a34a3c', () => labInv(labAll(['med', 'food'], 5))],
  ['Repair kits and tools', '#58616a', () => labInv(labAll(['tool', 'gk', 'sk'], 2))],
  ['Upgrades', '#4b6a68', () => labInv(labAll(['up', 'att'], 2))],
  ['Drift', '#5d4a78', () => Object.keys(DRIFT).map(k => newDrift(k, 0))],
  ['Materials', '#6e5b41', () => labInv(labAll(['mat'], 40))],
  ['Trophies and rare finds', '#8a7440', () => labInv(labAll(['trophy', 'rare', 'quest', 'lore']))]
].map(([n, c, f], i) => ({ n, c, f, w: 40, h: 34, x: LAB.x + 34, y: LAB.y + 70 + i * 90 }));
for (const b of LABCRATES)
  for (let i = Math.floor(b.x / GC); i <= Math.floor((b.x + b.w) / GC); i++)
    for (let j = Math.floor(b.y / GC); j <= Math.floor((b.y + b.h) / GC); j++) {
      const k = gk(i, j);
      (grid.get(k) || grid.set(k, []).get(k)).push({ x: b.x, y: b.y, w: b.w, h: b.h, t: 'low' });
    }
function labCrate(b) {
  const L = lit(b.x + b.w / 2, b.y + b.h + 8),
    side = (z0, z1, c, k = 1) =>
      flatQuad(
        [
          iso(b.x + b.w + 0.4, b.y + 3, z0),
          iso(b.x + b.w + 0.4, b.y + b.h - 3, z0),
          iso(b.x + b.w + 0.4, b.y + b.h - 3, z1),
          iso(b.x + b.w + 0.4, b.y + 3, z1)
        ],
        c,
        L,
        k
      );
  prism(b.x, b.y, b.w, b.h, 0, 19, '#4a4e50', L);
  prism(b.x - 1.5, b.y - 1.5, b.w + 3, b.h + 3, 19, 25, b.c, L);
  side(4, 14, b.c, 1.1);
  const p = iso(b.x + b.w / 2, b.y + b.h / 2, 44);
  X.save();
  X.font = '700 11px Barlow, sans-serif';
  X.textAlign = 'center';
  X.lineJoin = 'round';
  X.lineWidth = 3;
  X.strokeStyle = '#0b0908';
  X.strokeText(b.n, p[0], p[1]);
  X.fillStyle = '#efe4cf';
  X.fillText(b.n, p[0], p[1]);
  X.restore();
}
drawExtras.after((Q, vis) => {
  if (!DEVR || labFight) return;
  for (const w of LABSW)
    if (vis(w.x, w.y)) Q.push([w.x + w.y, 7, () => labSwitch(w), { x: w.x - 6, y: w.y - 6, w: 12, h: 12, z: 60 }]);
  for (const b of LABCRATES)
    if (vis(b.x, b.y))
      Q.push([b.x + b.w / 2 + b.y + b.h / 2, 7, () => labCrate(b), { x: b.x, y: b.y, w: b.w, h: b.h, z: 25 }]);
});
offerActions.after(tryIt => {
  if (!DEVR) return;
  if (labFight) {
    const g = labFight.gate;
    if (hyp(g.x - G.x, g.y - G.y) < 60 || labFight.won)
      tryIt(G.x, G.y, { t: 'labq', l: labFight.won ? 'Fight again or leave' : 'Leave the pit' }, 30);
    return;
  }
  for (const w of LABSW)
    if (hyp(w.x - G.x, w.y - G.y) < 60) tryIt(w.x, w.y, { t: 'labw', w, l: 'Next: ' + w.n.toLowerCase() }, 24);
  const near = ents
    .filter(e => e.dev && !e.bot && e.hp > 0 && hyp(e.x - G.x, e.y - G.y) < 62)
    .sort((a, b) => hyp(a.x - G.x, a.y - G.y) - hyp(b.x - G.x, b.y - G.y))[0];
  if (near) tryIt(near.x, near.y, { t: 'labf', e: near, l: 'Fight: ' + labTitle(near.dev) }, 10);
  for (const b of LABCRATES)
    tryIt(clamp(G.x, b.x, b.x + b.w), clamp(G.y, b.y, b.y + b.h), { t: 'labc', b, l: 'Open: ' + b.n }, 12);
});
{
  const u0 = doUse;
  doUse = () => {
    const o = DEVR && interact();
    if (o?.t === 'labw') return labThrow(o.w);
    if (o?.t === 'labf') return openPanel({ t: 'labfight', s: o.e.dev });
    if (o?.t === 'labq') return openPanel({ t: 'labfight', s: labFight.s, n: labFight.n });
    if (o?.t === 'labc') {
      foley('wood', 0.9);
      return openPanel({ t: 'loot', c: { name: o.b.n, inv: o.b.f(), x: G.x, y: G.y } }); // full again every time
    }
    u0();
  };
}

/* ---------- swapping what you have on ---------- */
{
  const s0 = sheet;
  sheet = (i, extra) => {
    const h = s0(i, extra),
      at =
        !DEVR || !i || view
          ? ''
          : i === G.suit
            ? 'suit'
            : i === G.head
              ? 'head'
              : G.guns.indexOf(i) >= 0
                ? 'g' + G.guns.indexOf(i)
                : '';
    return at ? h.replace('</header>', `</header><div class="acts">${btn('labswap', 'Swap', at)}</div>`) : h;
  };
}
ACT.labswap = v => {
  LSW = v;
  openPanel({ t: 'labswap' });
};
ACT.labput = k => {
  if (GUNS[k]) {
    const n = LSW === 'g1' ? 1 : 0;
    G.guns[n] = labGun(k);
    G.cur = n;
    reload = 0;
    jammed = false;
  } else if (SUITS[k]) {
    G.suit = newSuit(k, 100);
    stats();
    while (G.belt.length > S.slots) G.inv.push(G.belt.pop());
  } else G.head = G.head?.k === k ? null : newHat(k, 100);
  foley(GUNS[k] ? 'gun' : 'cloth', 0.9);
  stats();
};
ACT.labback = () => openPanel(null, 'pack');
VIEW.labswap = () => {
  const arms = LSW[0] === 'g',
    on = arms ? [G.guns[LSW === 'g1' ? 1 : 0]?.k] : [G.suit?.k, G.head?.k],
    list = (D, kind) =>
      Object.keys(D)
        .sort((a, b) => (D[a].g || 0) - (D[b].g || 0))
        .map(
          k =>
            `<button class="lbi${on.includes(k) ? ' on' : ''}" data-a="labput" data-v="${k}">${art({ k, [kind]: 1, up: {}, parts: {}, tree: {} })}<span>${D[k].name}</span></button>`
        )
        .join('');
  return `<div class="lbs"><aside><canvas id="lbfig" aria-label="You, wearing it"></canvas>${btn('labback', 'Back to pack')}</aside><section><div class="seg">${btn('labswap', 'Weapon crate', arms ? LSW : 'g' + G.cur, '', 0, arms ? 'on' : '')}${btn('labswap', 'Armor crate', 'suit', '', 0, arms ? '' : 'on')}</div><div class="lbg${arms ? ' guns' : ''}">${arms ? list(GUNS, 'gun') : list(SUITS, 'suit') + list(HATS, 'hat')}</div></section></div>`;
};
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.lblv .acts{margin:6px 0}.lblv .acts button{min-width:58px}.devr #cv{filter:brightness(1.6)}.devr #goal,.devr #mapb::after{display:none}.lbs{display:grid;grid-template-columns:minmax(96px,24%) 1fr;gap:14px;align-items:start}.lbs aside{position:sticky;top:0;display:grid;gap:8px}#lbfig{width:100%;height:min(calc(var(--vh)*48),330px);background:#120e0d;border-radius:6px}.lbg{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:7px;margin-top:10px}.lbg.guns{grid-template-columns:repeat(auto-fill,minmax(132px,1fr))}.lbi{display:grid;gap:4px;padding:6px;min-height:0;background:#1a1513;border:1px solid #3d3431;border-radius:6px;color:#e9dfca;font:500 13px/1.15 Barlow,sans-serif;text-align:center}.lbi .art{width:100%;height:84px;object-fit:contain}.guns .lbi .art{height:44px}.lbi.on{border-color:#e3c17e;background:#2b211a}</style>'
);
let labA = 0.8;
setInterval(() => {
  const c = DEVR && $('#lbfig');
  if (!c || document.hidden) return;
  labA += 0.11;
  const w0 = G.guns;
  try {
    if (LSW[0] === 'g') G.guns = [w0[LSW === 'g1' ? 1 : 0]]; // hold the one being swapped
    drawLook(c, LOOK0, labA, 0);
  } catch (e_) {
    oops(e_, 'lab');
  } finally {
    G.guns = w0;
  }
}, 80);

/* ---------- any level you like ---------- */
const LABLV = 60;
function labLevel(l) {
  // the level, the points that come with it, and everyone built again to suit it
  G.lvl = clamp(Math.round(l), 1, LABLV);
  G.xp = 0;
  const spent = Object.keys(PERKS).reduce((a, k) => a + perk(k), 0);
  if (spent > G.lvl - 1) {
    for (const k in PERKS) G.perk[k] = 0;
    applyVit();
    G.pts = G.lvl - 1;
  } else G.pts = G.lvl - 1 - spent;
  stats();
  if (labFight) return; // the next bout is fought at the new level
  healAll();
  labFill();
}
const labLvBox = () =>
  `<div class="lblv"><h3>Your level: ${G.lvl}</h3><div class="acts">${[-10, -1, 1, 10]
    .map(n => btn('lablv', (n > 0 ? '+' : '\u2212') + Math.abs(n), G.lvl + n, '', n < 0 ? G.lvl <= 1 : G.lvl >= LABLV))
    .join('')}</div><div class="acts">${[1, 5, 10, 20, 30, 45, LABLV]
    .map(n => btn('lablv', 'Lv ' + n, n, '', 0, G.lvl === n ? 'on' : ''))
    .join('')}</div></div>`;
ACT.lablv = v => {
  labLevel(+v);
  foley('ratchet', 0.5);
};
{
  const b0 = PAGE.body;
  PAGE.body = () =>
    (DEVR ? labLvBox() + '<p>Enemies in here are rebuilt to match. Your points to spend are just below.</p>' : '') +
    b0();
}

/* ---------- the pit ---------- */
const LABCOLS = [
    'Rookie',
    'Regular',
    'Veteran',
    'Elite Guard',
    'Leader',
    'Trader',
    'Medic',
    'Smith',
    'Technician',
    'Turret',
    'Portal master',
    'Engraver',
    'Tech vendor'
  ],
  labTitle = s => (s.ride ? 'Boar rider' : s.bot ? BOTS[s.bot].name : s.k ? BEASTS[s.k].name : LABCOLS[s.n]),
  LABSET = 1.6; // seconds to get your bearings before they move
VIEW.labfight = () => {
  const s = view.s,
    F = labFight;
  return `<h2>${F?.won ? 'Cleared in ' + F.took.toFixed(1) + ' seconds' : F?.fell ? 'You went down' : 'Fight: ' + labTitle(s)}</h2><p>${s.f ? FACTIONS[s.f].name + '. ' : ''}A hall with plenty of cover. They fight for real here, and so does what hits you. Nothing is lost if you go down.</p><h3>How many</h3><div class="acts">${[1, 2, 3, 5, 8].map(n => btn('labgo', `${n}`, n, '', 0, F?.n === n ? 'on' : '')).join('')}</div>${F ? `<div class="acts">${btn('labgo', 'Again', F.n)}${btn('lableave', 'Back to the test room')}</div>` : ''}${labLvBox()}`;
};
function labClear() {
  ents = [];
  corpses = [];
  bullets = [];
  labDown = [];
  globs.length = 0;
  gases = [];
  veils = [];
  bangs = [];
  target = null;
  snapTo = null;
  reload = 0;
  jammed = false;
  hits = [];
  if (stance) setStance(false);
  healAll();
}
function labMove(r, x, y) {
  G.in = { r: r.id, gate: G.in.gate };
  G.x = camx = x;
  G.y = camy = y;
  collide(G, 11);
}
ACT.labgo = v => {
  const s = view.s,
    n = +v;
  labClear();
  labFight ??= { from: { x: G.x, y: G.y } };
  const gate = { x: PIT.x + 90, y: PIT.y + PIT.h / 2 };
  labMove(PIT, gate.x, gate.y);
  G.ang = 0;
  Object.assign(labFight, { s, n, gate, on: 0, t: 0, won: 0, fell: 0 });
  for (let i = 0; i < n; i++) {
    let P = null;
    for (let q = 0; q < 90 && !P; q++) {
      const x = PIT.x + PIT.w * R(0.32, 0.6),
        y = PIT.y + PIT.h * R(0.14, 0.86);
      if (openAt(x, y, 26) && !ents.some(e => hyp(e.x - x, e.y - y) < 60)) P = { x, y };
    }
    const e = P && labPut({ ...s, ...P, a: Math.PI });
    if (!e) continue;
    delete e.dev;
    e.fix = 0;
    if (e.role && !e.tur) delete e.role;
    if (e.tur) e.out = Math.PI;
    e.cd = LABSET + R(0, 0.6);
  }
  closePanel();
  note(`${n} ${labTitle(s)}${n > 1 ? ', all of them after you' : ''}.`, 2.5);
};
ACT.lableave = () => {
  const b = labFight?.from;
  labFight = null;
  labClear();
  labMove(LAB, b?.x ?? LAB.x + 128, b?.y ?? LAB.y + LAB.h / 2);
  for (const s of labSpots()) labPut(s);
  closePanel();
};
function labFell() {
  // you do not die in here
  healAll();
  if (!labFight || labFight.fell) return;
  labFight.fell = 1;
  labFight.on = 0;
  setTimeout(() => labFight?.fell && running && openPanel({ t: 'labfight', s: labFight.s }), 350);
}
function labBout(dt) {
  const F = labFight;
  if (F.fell) return;
  F.t += dt;
  if (!F.on && F.t > LABSET) F.on = 1;
  for (const e of ents) {
    e.mad = 99;
    if (F.t > LABSET && !e.tgt && e.hp > 0) Object.assign(e, { tgt: P0, mem: 5, lx: G.x, ly: G.y }); // they know why they are here
  }
  if (!F.won && F.on && !ents.some(e => e.hp > 0 && !e.crew)) {
    F.won = 1;
    F.on = 0;
    F.took = F.t - LABSET;
    note(`Cleared in ${F.took.toFixed(1)} seconds.`, 4);
  }
}

/* ---------- opening the door ---------- */
function labOpen() {
  G.in = { r: LAB.id, gate: { x: G.x, y: G.y } };
  G.x = LAB.x + 520;
  G.y = LAB.y + 525;
  G.ang = -Math.PI / 2;
  camx = G.x;
  camy = G.y;
  ents = [];
  corpses = [];
  labDown = [];
  G.snags = [];
  nsG = null;
  G.tasks = [];
  G.marks = [];
  G.lvl = 30;
  G.guns = [labGun('drayman'), labGun('cadet')];
  G.cur = 0;
  G.suit ??= newSuit('coat', 100);
  G.back = newPack('satchel');
  labRep = { ...G.rep };
  const L = labSpots();
  for (const s of L) labPut(s);
  G.hint = G.hintC = 1;
  stats();
  note(
    'Test room. Nothing here can hurt you. Throw the switches to change who is here. Walk up to anyone to fight them in the pit. Select a gun or armor you have on in your pack to swap it, and set your level on the Body tab.',
    8
  );
}
startWorld.before(() => {
  labFight = null;
  DEVR = labWant;
  document.documentElement.classList.toggle('devr', !!DEVR);
  labWant = 0;
});
newGame.after(() => {
  if (DEVR) labOpen();
});
stepWorld.after(dt => {
  if (!DEVR || !G?.in) return;
  G.t = 720;
  G.turn = 0;
  G.nextTurn = 900;
  document.documentElement.classList.add('devr');
  G.food = G.water = G.rest = 100;
  G.silt = G.bleed = 0;
  if (G.tasks.length) G.tasks = [];
  if (labFight) labBout(dt);
  else if (ents.some(e => !e.dev && !e.crew)) ents = ents.filter(e => e.dev || e.crew);
  for (const d of labDown)
    if ((d.t -= dt) <= 0) {
      const e = labPut(d.s);
      if (e) ring(e.x, e.y, 34, '#a9ffc6');
    }
  labDown = labDown.filter(d => d.t > 0);
  if ((labT -= dt) > 0) return;
  labT = 1;
  if (labRep) G.rep = { ...labRep };
  if (!labFight?.on) healAll();
  for (const g of G.guns)
    if (g) {
      const k = 'a' + GUNS[g.k].cal + g.am;
      if (count(k) < 60) give(k, 120 - count(k));
      for (const p of PK) g.parts[p] = 100;
      if (g.cond !== undefined) g.cond = 100;
    }
});
