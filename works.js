// Slack Water: stairs and upper floors, shelves, dead trees and sticks, breakables, sharpening, the technician's
// tree, gunfire, and the arrows that point new players the right way.

/* ---------- what can be broken: placed afresh every new game ---------- */
const BREAK = [
  // name, blows, loot chance, gear chance
  ['Pine crate', 3, 0.35, 0.1],
  ['Shipping crate', 4, 0.4, 0.12],
  ['Ammo crate', 3, 0.38, 0.08],
  ['Trash bin', 2, 0.35, 0.03],
  ['Metal locker box', 5, 0.5, 0.16]
];
const BLOOT = [
  [
    ['scrap', 2, 6],
    ['cloth', 2, 6],
    ['wood', 2, 5],
    ['wire', 1, 4],
    ['bandage', 1, 1],
    ['bread', 1, 1],
    ['water', 1, 1],
    ['matches', 1, 1],
    ['chalk', 2, 4]
  ],
  [
    ['cloth', 4, 9],
    ['scrap', 4, 9],
    ['oil', 1, 1],
    ['stew', 1, 2],
    ['wire', 2, 5],
    ['coffee', 1, 1],
    ['whet', 1, 1],
    ['tin', 1, 1],
    ['amk', 1, 1]
  ],
  [
    ['a38s', 5, 12],
    ['a9s', 6, 14],
    ['a12s', 3, 7],
    ['a30s', 3, 7],
    ['powder', 4, 9],
    ['a556s', 4, 9]
  ],
  [
    ['cloth', 1, 4],
    ['bread', 1, 1],
    ['scrap', 1, 4],
    ['meat', 1, 1],
    ['chalk', 1, 2],
    ['matches', 1, 1],
    ['water', 1, 1]
  ],
  [
    ['scrap', 5, 11],
    ['oil', 1, 2],
    ['kit', 1, 1],
    ['wire', 3, 7],
    ['gk1', 1, 1],
    ['amk', 1, 1],
    ['aspirin', 1, 4],
    ['a9s', 8, 16],
    ['tin', 1, 1]
  ]
];
const STICKS = [],
  RAGS = [],
  FELL = []; // sticks move every new game; dead trees always stand in the same places
{
  const r = seeded(7741);
  r();
  for (const b of blocks) {
    if (b.f || b.an || b.k === 'home') continue;
    const n =
      { woods: 4, park: 3, green: 2, pond: 2, grave: 2, creek: 2, campus: 1, chapel: 2 }[b.k] ?? (r() < 0.3 ? 1 : 0);
    for (let i = 0, t = 0; i < n && t < 16; t++) {
      const x = b.x + 24 + r() * (b.w - 48),
        y = b.y + 24 + r() * (b.h - 48);
      if (!freeAt(x, y, 17) || FELL.some(q => hyp(q.x - x, q.y - y) < 44)) continue;
      FELL.push({ id: FELL.length, x: Math.round(x), y: Math.round(y), v: Math.floor(r() * 4), k: 0.85 + r() * 0.35 });
      i++;
    }
  }
}
const scatter = hookable(function scatter(seed) {
  CRATES.length = STICKS.length = RAGS.length = 0;
  const r = seeded((seed % 2147483000) + 7);
  r();
  r();
  const kinds = k => {
    const q = r();
    return k === 'in'
      ? q < 0.3
        ? 0
        : q < 0.48
          ? 1
          : q < 0.64
            ? 2
            : q < 0.74
              ? 3
              : 4
      : q < 0.28
        ? 0
        : q < 0.42
          ? 1
          : q < 0.52
            ? 2
            : q < 0.86
              ? 3
              : 4;
  };
  const near_ = (x, y) => {
    for (let i = CRATES.length - 1, n = 0; i >= 0 && n < 14; i--, n++)
      if (hyp(CRATES[i].x - x, CRATES[i].y - y) < 40) return true;
    return false;
  };
  for (const b of blocks) {
    if (b.f || b.k === 'home') continue;
    const n = b.k === 'creek' || b.an ? 1 : 2 + Math.floor(r() * 2);
    for (let i = 0, t = 0; i < n && t < 14; t++) {
      const st = r() < 0.45,
        x = st ? b.x - ST + 116 + r() * 290 : b.x + 26 + r() * (b.w - 52),
        y = st ? b.y - (r() < 0.5 ? 18 : 84) : b.y + 26 + r() * (b.h - 52);
      if (
        !freeAt(x, y, 15) ||
        near_(x, y) ||
        inBld(b, x, y) ||
        FELL.some(q => Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 34)
      )
        continue;
      CRATES.push({ id: CRATES.length, x: Math.round(x), y: Math.round(y), v: kinds() });
      i++;
    }
    const m = { woods: 5, park: 3, green: 3, grave: 2, pond: 3, campus: 2 }[b.k] ?? (r() < 0.25 ? 1 : 0);
    for (let i = 0; i < m; i++) {
      const x = b.x + 20 + r() * (b.w - 40),
        y = b.y + 20 + r() * (b.h - 40);
      if (freeAt(x, y, 8) && !inBld(b, x, y)) STICKS.push({ id: STICKS.length, x, y, a: r() * 3 });
    }
  }
  for (const q of ROOMS) {
    if (q.b.k === 'none' || ['smith', 'shel', 'hub'].includes(q.b.k) || (q.fl && FK.includes(q.b.f))) continue;
    const n = q.b.f ? 1 : 1 + Math.floor(r() * 3);
    for (let i = 0, t = 0; i < n && t < 14; t++) {
      const x = q.x + 34 + r() * (q.w - 68),
        y = q.y + 34 + r() * (q.h - 68);
      if (!inRoom(q.keep, x - 13, y - 13, 26, 26, 4) || !freeAt(x, y, 15) || near_(x, y)) continue;
      CRATES.push({ id: CRATES.length, x: Math.round(x), y: Math.round(y), v: kinds('in') });
      i++;
    }
  }
  const want = Math.round(STICKS.length * 0.7),
    q2 = seeded((seed % 2147483000) + 91);
  q2();
  q2();
  for (let t = 0; RAGS.length < want && t < want * 14; t++) {
    const b = blocks[Math.floor(q2() * blocks.length)];
    if (b.f || b.k === 'home' || b.k === 'none') continue;
    const st = q2() < 0.5,
      x = st ? b.x - 84 + q2() * (b.w + 60) : b.x + 20 + q2() * (b.w - 40),
      y = st ? b.y - 22 - q2() * 14 : b.y + 20 + q2() * (b.h - 40);
    if (freeAt(x, y, 9) && !inBld(b, x, y) && !STICKS.some(s => Math.abs(s.x - x) < 40 && Math.abs(s.y - y) < 40))
      RAGS.push({ id: RAGS.length, x, y, a: q2() * 3, v: Math.floor(q2() * 4) });
  } // cloth: three for every ten bundles of sticks fewer
});
function hitCrate(c, pow) {
  const [name, hp, pl, pg] = BREAK[c.v],
    metal = c.v > 2;
  c.hp = (c.hp ?? hp) - pow;
  c.wob = 0.25;
  const a = G.ang;
  foley(metal ? 'can' : 'wood', 1.3);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerN(t, metal ? 700 : 1300, 0.07, 0.5, 'lowpass');
    layerT(t, metal ? 95 : 140, 0.12, 0.45, 'triangle', 56);
  }
  for (let i = 0; i < 5; i++) splinter(c, a, 0.6);
  if (c.hp > 0) return;
  G.broken[c.id] = G.day;
  c.hp = undefined;
  for (let i = 0; i < (metal ? 14 : 24); i++) splinter(c, a, 1.15);
  for (let i = 0; i < 5; i++)
    fx.push({
      t: 'sm',
      x: c.x + R(-10, 10),
      y: c.y + R(-10, 10),
      z: R(4, 22),
      vx: Math.cos(a) * 30 + R(-25, 25),
      vy: Math.sin(a) * 30 + R(-25, 25),
      l: R(0.6, 1.1)
    });
  shake = Math.min(12, shake + 6);
  slowT = Math.max(slowT, 0.1);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    for (let i = 0; i < 6; i++)
      layerN(t + i * R(0.012, 0.05), R(500, metal ? 1300 : 2100), R(0.05, 0.13), 0.42, 'bandpass', 1.4);
    layerT(t, 105, 0.22, 0.65, 'triangle', 40);
  }
  addXp(4);
  const inv = [],
    n = perk('scav'),
    box = c.v === 4;
  if (box) {
    if (rnd() < 0.05) {
      if (rnd() < 0.01) {
        inv.push(
          rnd() < 0.5 ? newGun(pick(['laureate', 'sexton', 'ninth']), 88, 100) : newSuit(pick(['linesman', 'vest']), 95)
        );
        give('trauma', 1, inv);
        give('gk1', 2, inv);
      } else {
        const [k, a0, b0] = pick(BLOOT[4]);
        give(k, ITEMS[k].cond ? 1 : scavN(RI(a0, b0)), inv);
      }
    }
  }
  if (!box && rnd() < pg + n * 0.008) {
    const q = rnd();
    inv.push(
      q < 0.5
        ? newGun(
            pick([
              'tender',
              'kestrel',
              'stoop',
              'pepper',
              'mender',
              'rowhouse',
              'taconic',
              'shuttle',
              'sexton',
              'drayman',
              'trolley',
              'laureate'
            ]),
            8,
            80
          )
        : q < 0.78
          ? newSuit(pick(['coat', 'apron', 'wax', 'linesman', 'vest']), R(10, 85))
          : newHat(pick(['cap', 'oilhood', 'hardhat', 'mask', 'pot']), R(10, 85))
    );
  }
  if (!box && rnd() < pl + n * 0.02)
    for (let i = 0; i < 1 + (rnd() < 0.4) + lucky(); i++) {
      const [k, a0, b0] = pick(BLOOT[c.v]);
      give(k, ITEMS[k].cond ? 1 : scavN(RI(a0, b0)), inv);
    }
  if (!metal && rnd() < 0.5) give('wood', 1, inv);
  if (!box) luckBag(inv);
  if (!inv.length && rnd() < 0.34) give(pick(['scrap', 'cloth', 'wood', 'scrap', 'cloth']), 1, inv);
  if (inv.length) {
    corpses.push({ x: c.x, y: c.y, ang: 0, man: 1, f: G.f, inv, l: 240, name, bag: 1 });
    if (inv.some(i => i.id && !ITEMS[i.k])) note('Something good was in there.');
  }
}

/* ---------- stairs ---------- */
let trailing = [];
const roomNow = () => (G.in ? ROOMS[G.in.r] : inBld(blockAt(G.x, G.y), G.x, G.y)?.rooms[0]);
function goStairs(to, up) {
  if (using) stopUse();
  const P = up ? to.down : to.up;
  trailing = ents
    .filter(e => !e.fix && e.tgt === P0 && e.see && hyp(e.x - G.x, e.y - G.y) < 200)
    .slice(0, 4)
    .map((e, i) => ({ e, t: 1.1 + i * 0.5, x: P.x, y: P.y, r: to.id }));
  G.in = to.fl ? { r: to.id, gate: { x: to.b.rooms[0].up.x, y: to.b.rooms[0].up.y } } : null;
  G.x = P.x;
  G.y = P.y;
  camx = G.x;
  camy = G.y;
  zoom = zoomFor();
  target = null;
  trail = [];
  LB = null;
  GSK = null;
  if (stance) setStance(false);
  for (let i = 0; i < 4; i++) foley('wood', 0.55, i * 0.15);
  const f = document.createElement('div');
  f.className = 'stf';
  f.textContent = `Floor ${to.fl + 1}`;
  document.body.append(f);
  setTimeout(() => f.remove(), 620);
  const want = G.tasks.find(t => t.t === 'find' && !t.ok && t.watch && t.spot.room === to.id);
  if (want) {
    want.watch = 0;
    G.rooms[to.id] = -9;
  }
  if (to.fl && !ents.some(e => e.room === to.id)) {
    const spot = () => {
        for (let i = 0; i < 20; i++) {
          const x = to.x + R(50, to.w - 50),
            y = to.y + R(70, to.h - 40);
          if (hyp(x - P.x, y - P.y) > 90 && freeAt(x, y, 13)) return [x, y];
        }
        return [to.x + to.w / 2, to.y + to.h - 50];
      },
      add = e => {
        e.guard = 1;
        e.room = to.id;
        e.home = { x: e.x, y: e.y };
        ents.push(e);
      };
    if (to.b.f) {
      if (!hostile(to.b.f) || G.rooms[to.id] !== G.day) for (let i = 0; i < 2; i++) add(mkMan(to.b.f, ...spot()));
    } else if (!(G.day - G.rooms[to.id] < 2) && (want || rnd() < 0.46)) {
      const F = FK.filter(hostile);
      if (F.length && rnd() < 0.5) for (let i = 0, f_ = pick(F); i < RI(1, 2); i++) add(mkMan(f_, ...spot()));
      else for (let i = 0; i < 2; i++) add(mkBeast(G.day > 3 && rnd() < 0.3 ? 'fitter' : 'lark', ...spot()));
    }
    G.rooms[to.id] = G.day;
  }
}

/* ---------- shelves, trees, sticks ---------- */
const SHLOOT = [
  ['amk', 1, 1],
  ['bread', 1, 1],
  ['stew', 1, 1],
  ['water', 1, 1],
  ['coffee', 1, 1],
  ['cloth', 2, 6],
  ['scrap', 2, 6],
  ['wire', 1, 4],
  ['oil', 1, 1],
  ['bandage', 1, 2],
  ['aspirin', 1, 4],
  ['kit', 1, 1],
  ['matches', 1, 1],
  ['a38s', 4, 10],
  ['a9s', 5, 12],
  ['a12s', 2, 6],
  ['a30s', 2, 6],
  ['chalk', 2, 5],
  ['alcohol', 1, 5],
  ['perox', 2, 6],
  ['antib', 1, 3],
  ['whet', 1, 1],
  ['tin', 1, 1],
  ['flush', 1, 1]
];
function searchShelf(h) {
  timed({
    T: 1.4,
    label: 'Searching the shelf',
    art: { k: 'tin', n: 1 },
    at: h,
    snd: 'can',
    snd2: 'cloth',
    done() {
      G.shelf[h.id] = G.day;
      addXp(3);
      const inv = luckBag([]),
        bare = rnd() >= 0.4 + perk('scav') * 0.015;
      if (bare && !inv.length) return note('Dust and empty tins.');
      if (!bare)
        for (let i = 0; i < 1 + (rnd() < 0.45); i++) {
          const [k, a, b] = pick(SHLOOT);
          give(k, ITEMS[k].cond ? 1 : scavN(RI(a, b)), inv);
        }
      const c = {
        x: h.x + (h.s.w > h.s.h ? 0 : 20),
        y: h.y + (h.s.w > h.s.h ? 20 : 0),
        ang: 0,
        man: 1,
        f: G.f,
        inv,
        l: 240,
        name: 'On the shelf',
        bag: 1
      };
      corpses.push(c);
      openPanel({ t: 'loot', c });
    }
  });
}
const bestAxe = () => G.inv.filter(i => i.k === 'axe' && i.cond >= 1).sort((a, b) => b.cond - a.cond)[0];
function chopTree(t) {
  const ax = bestAxe();
  if (!ax)
    return note(
      count('axe') ? 'The axe is blunt. Sharpen it with a whetstone.' : 'You need an axe to bring this down.'
    );
  G.ang = Math.atan2(t.y - G.y, t.x - G.x);
  timed({
    T: 4.5,
    label: 'Chopping',
    art: { k: 'axe', n: 1 },
    chop: 1,
    at: t,
    snd: 'chop',
    tick() {
      t.wob = 0.3;
      shake = Math.min(6, shake + 2);
      for (let i = 0; i < 5; i++) splinter({ x: t.x, y: t.y, v: 0 }, G.ang + 3.14, 0.5);
    },
    done() {
      G.felled[t.id] = G.day;
      t.fall = 0.001;
      t.dir = G.ang;
      foley('wood', 1.4);
      foley('chop', 1.2, 0.55);
      if (AC?.state === 'running' && G.vol) {
        const s = AC.currentTime;
        for (let i = 0; i < 9; i++) layerN(s + i * 0.055, R(500, 1700), 0.05, 0.3, 'bandpass', 1.5);
        layerT(s + 0.62, 78, 0.3, 0.8, 'triangle', 30);
        layerN(s + 0.6, 420, 0.4, 0.5, 'lowpass');
      }
      ax.cond = Math.max(0, ax.cond - 4);
      if (ax.cond < 1) {
        ax.cond = 0;
        note('The axe has lost its edge. Sharpen it with a whetstone.', 4);
      }
      const n = scavN(RI(5, 8));
      give('wood', n);
      addXp(8);
      stats();
      note(`Took ${n} wood.`);
    }
  });
}
function workInteract(tryIt) {
  const q = roomNow();
  if (q) {
    if (q.up) tryIt(q.up.x, q.up.y, { t: 'stair', to: q.b.rooms[q.fl + 1], up: 1, l: `Go up to floor ${q.fl + 2}` }, 6);
    if (q.down)
      tryIt(q.down.x, q.down.y, { t: 'stair', to: q.b.rooms[q.fl - 1], up: 0, l: `Go down to floor ${q.fl}` }, 6);
    if (!FK.includes(q.b.f))
      for (const s of q.keep)
        if (s.pr === 'shelf' && G.shelf[s.sid] === undefined)
          tryIt(s.x + s.w / 2, s.y + s.h / 2, { t: 'shelf', h: SHELVES[s.sid], l: 'Search shelf' }, 6);
  }
  if (G.in) return;
  for (const t of closeBy().f)
    if (Math.abs(t.x - G.x) < 90 && Math.abs(t.y - G.y) < 90 && G.felled[t.id] === undefined)
      tryIt(
        t.x,
        t.y,
        {
          t: 'tree',
          q: t,
          l: bestAxe() ? 'Chop dead tree' : count('axe') ? 'Dead tree: axe is blunt' : 'Dead tree: needs an axe'
        },
        bestAxe() ? 6 : -14
      );
  for (const t of closeBy().s)
    if (Math.abs(t.x - G.x) < 70 && Math.abs(t.y - G.y) < 70 && G.sticks[t.id] === undefined)
      tryIt(t.x, t.y, { t: 'stick', q: t, l: t.b ? 'Search the bush' : 'Pick up sticks' });
  for (const t of closeBy().g)
    if (Math.abs(t.x - G.x) < 70 && Math.abs(t.y - G.y) < 70 && G.rags[t.id] === undefined)
      tryIt(t.x, t.y, { t: 'rag', q: t, l: 'Gather cloth' });
}
function workUse(o) {
  if (o.t === 'stair') return goStairs(o.to, o.up);
  if (o.t === 'shelf') return searchShelf(o.h);
  if (o.t === 'tree') return chopTree(o.q);
  const cl = o.t === 'rag';
  if (o.t === 'stick' && o.q.b) return searchBush(o.q);
  timed({
    T: 2,
    label: cl ? 'Gathering cloth' : 'Gathering sticks',
    art: { k: cl ? 'cloth' : 'wood', n: 1 },
    low: 1,
    at: o.q,
    snd: cl ? 'cloth' : 'wood',
    done() {
      (cl ? G.rags : G.sticks)[o.q.id] = G.day;
      const n = cl ? scavN(RI(2, 4)) : scavN(RI(1, 2));
      give(cl ? 'cloth' : 'wood', n);
      if (!cl) give('chalk', 1);
      const L = luckBag([]);
      for (const i of L) {
        give(i.k, i.n);
        note(`And a ${nameOf(i).toLowerCase()}!`, 5);
      }
      buzz(10);
      note(`Picked up ${n} ${cl ? 'cloth' : 'wood. +1 to the scrap bag'}.`);
      stats();
    }
  });
}
function workInit() {
  STILL.clear();
  BOXES.clear();
  NEAR.t = -9;
  G.cs ??= RI(1, 2e9);
  G.shelf ??= {};
  G.felled ??= {};
  G.sticks ??= {};
  G.rags ??= {};
  G.rooms ??= {};
  G.found ??= {};
  G.in ??= null;
  trailing = [];
  scatter(G.cs);
  for (const h of BLD) h.fa = 1;
  faders.clear();
  GSK = null;
  for (const i of [...G.inv, ...G.stash, ...G.guns, G.suit, G.head]) if (i && (i.gun || i.suit || i.hat)) tally(i);
}
function workTick(dt) {
  for (const q of trailing) {
    q.t -= dt;
    if (q.t < 0 && !q.done) {
      q.done = 1;
      if ((G.in?.r ?? -1) === (ROOMS[q.r].fl ? q.r : -1) && q.e.hp > 0) {
        q.e.x = q.x + R(-6, 6);
        q.e.y = q.y + R(-6, 6);
        q.e.room = ROOMS[q.r].fl ? q.r : undefined;
        q.e.lx = G.x;
        q.e.ly = G.y;
        q.e.to = null;
        foley('wood', 0.7);
      }
    }
  }
  if (trailing.length) trailing = trailing.filter(q => !q.done);
  if (!G.in)
    for (const t of closeBy().f) {
      if (t.wob > 0) t.wob -= dt;
      if (t.fall && t.fall < 1) {
        t.fall = Math.min(1, t.fall + dt * (0.35 + t.fall * 3.4));
        if (t.fall >= 1) {
          shake = Math.min(12, shake + 7);
          buzz(45);
          const d = t.dir;
          for (let i = 0; i < 12; i++)
            fx.push({
              t: 'sm',
              x: t.x + Math.cos(d) * R(20, 120),
              y: t.y + Math.sin(d) * R(20, 120),
              z: 6,
              vx: R(-30, 30),
              vy: R(-30, 30),
              l: R(0.6, 1.2)
            });
          t.gone = tick;
        }
      }
      if (G.felled[t.id] === undefined) {
        const d = hyp(t.x - G.x, t.y - G.y);
        if (d < 19 && d > 0.1) {
          G.x = t.x + ((G.x - t.x) / d) * 19;
          G.y = t.y + ((G.y - t.y) / d) * 19;
        }
      }
    }
  workTick.t = (workTick.t || 0) - dt;
  if (workTick.t < 0) {
    workTick.t = 5;
    for (const [M, d] of [
      [G.shelf, 3],
      [G.sticks, 2],
      [G.rags, 2],
      [G.felled, 6]
    ])
      for (const k in M)
        if (G.day - M[k] >= d) {
          delete M[k];
          if (M === G.felled) FELL[k].fall = 0;
        }
  }
  if (!G.in && (G.wx?.rain || 0) < 0.6 && rnd() < dt * 5)
    fx.push({
      t: 'lf',
      x: G.x + R(-420, 420),
      y: G.y + R(-420, 420),
      z: R(60, 130),
      vx: R(24, 60),
      vy: R(-10, 26),
      l: R(2, 3.4),
      c: pick(['#b0742e', '#8a4a24', '#c0953c']),
      s: R(0, 6)
    });
}
function landTick() {
  for (const [n, c, r] of LANDMARKS)
    if (!G.found[n]) {
      const b = BK[c + ',' + r];
      if (hyp(b.x + b.w / 2 - G.x, b.y + b.h / 2 - G.y) < 330) {
        G.found[n] = 1;
        addXp(20);
        note(`Found: ${n}`, 4);
        foley('bell', 0.4);
      }
    }
}

/* ---------- drawing them ---------- */
const DEADT = [1, 2, 3, 4].map(n =>
  patina(
    paint(130, 170, 1.6, g => {
      const r = seeded(n * 5077);
      r();
      growTree(g, r, 65, 164, 54, 14, ['#2b2623', '#5f564d', '#8a7f71', '#ada18f'], 5);
      {
        const w = Math.ceil(130 * 1.6),
          d = g.getImageData(0, Math.round(136 * 1.6), w, 1).data;
        let b = [0, 0],
          q = -1;
        for (let i = 0; i <= w; i++) {
          const on = i < w && d[i * 4 + 3] > 200;
          if (on && q < 0) q = i;
          if (!on && q >= 0) {
            if (i - q > b[1] - b[0]) b = [q, i];
            q = -1;
          }
        }
        const m = (b[0] + b[1]) / 3.2,
          k = (b[1] - b[0]) / 1.6;
        if (k > 5) {
          g.fillStyle = '#4b4038';
          g.beginPath();
          g.ellipse(m - 0.3, 136, k * 0.27, k * 0.46, 0.1, 0, 7);
          g.fill();
          g.fillStyle = '#0d0908';
          g.beginPath();
          g.ellipse(m, 136.3, k * 0.19, k * 0.36, 0.1, 0, 7);
          g.fill();
        }
      }
    }),
    { e: 0.7, n: 0.9, d: 1, s: 0.6 }
  )
);
function drawDead(t) {
  const L = lit(t.x, t.y + 10).map(v => v * 1.15 + 0.04),
    p = iso(t.x, t.y),
    q = clamp(Math.round((L[0] + L[1] + L[2]) * 2.3), 1, 6),
    cut = G.felled[t.id] !== undefined,
    W0 = 130 * t.k,
    H0 = 170 * t.k;
  if (cut) {
    X.fillStyle = tint('#6a5c4c', L, 0.7);
    X.beginPath();
    X.ellipse(p[0], p[1], 8, 4.5, 0, 0, 7);
    X.lineTo(p[0] + 8, p[1] - 9);
    X.lineTo(p[0] - 8, p[1] - 9);
    X.fill();
    X.fillStyle = tint('#c9b48c', L);
    X.beginPath();
    X.ellipse(p[0], p[1] - 9, 7.6, 4.2, 0, 0, 7);
    X.fill();
    X.strokeStyle = tint('#8a7048', L);
    X.lineWidth = 0.8;
    X.beginPath();
    X.ellipse(p[0], p[1] - 9, 4, 2.2, 0, 0, 7);
    X.stroke();
    if (!t.fall || (t.gone && tick - t.gone > 2.4)) return;
  }
  if (!cut && !(t.wob > 0)) return treeAt(DEADT[t.v], 'd' + t.v + '|', q, p[0], p[1], W0, H0, 0.97);
  X.save();
  X.translate(p[0], p[1] - (cut ? 8 : 0));
  if (cut) {
    const s = iso(Math.cos(t.dir), Math.sin(t.dir));
    X.globalAlpha = t.gone ? clamp(1 - (tick - t.gone - 1) / 1.4, 0, 1) : 1;
    X.rotate((s[0] >= 0 ? 1 : -1) * t.fall * 1.45);
  } else if (t.wob > 0) X.rotate(Math.sin(t.wob * 50) * 0.02);
  X.drawImage(DEADT[t.v], -W0 / 2, -H0 * 0.97, W0, H0);
  X.globalCompositeOperation = 'source-over';
  X.restore();
}
function drawBreak(c) {
  if (!(c.wob > 0) && !LITO) return still('c' + c.id, c.x, c.y, 30, 48, 22, () => drawBreak(c));
  if (c.v < 2) return drawCrate(c);
  const L = lit(c.x, c.y + 12).map(v => v * 1.15 + 0.04),
    w = c.wob > 0 ? Math.sin(c.wob * 60) * 2.5 : 0,
    x = c.x + w,
    y = c.y - w;
  if (c.v === 2) {
    prism(x - 15, y - 9, 30, 18, 0, 13, '#5a6146', L);
    prism(x - 16, y - 10, 32, 20, 13, 17, '#69714f', L);
    for (const e of [-9, 7]) prism(x + e, y + 9.2, 3, 0.8, 2, 14, '#2f3226', L);
    flatQuad(
      [iso(x - 5, y + 9.8, 4), iso(x + 6, y + 9.8, 4), iso(x + 6, y + 9.8, 9), iso(x - 5, y + 9.8, 9)],
      '#d8cfa8',
      L
    );
    return;
  }
  if (c.v === 3) {
    const p = iso(x, y),
      g = X.createLinearGradient(p[0] - 11, 0, p[0] + 11, 0);
    g.addColorStop(0, tint('#8b908d', L, 1.1));
    g.addColorStop(0.4, tint('#6d7370', L));
    g.addColorStop(1, tint('#3b403e', L));
    X.fillStyle = 'rgba(5,4,6,.4)';
    X.beginPath();
    X.ellipse(p[0] + 4, p[1] + 2, 14, 7, 0, 0, 7);
    X.fill();
    X.fillStyle = g;
    X.beginPath();
    X.moveTo(p[0] - 11, p[1] - 25);
    X.lineTo(p[0] - 9, p[1]);
    X.ellipse(p[0], p[1], 9, 5, 0, 3.14, 0, true);
    X.lineTo(p[0] + 11, p[1] - 25);
    X.fill();
    X.strokeStyle = tint('#2d3230', L);
    X.lineWidth = 1;
    for (let i = -3; i < 4; i++) {
      X.beginPath();
      X.moveTo(p[0] + i * 3.1, p[1] - 23 + Math.sqrt(16 - i * i));
      X.lineTo(p[0] + i * 2.6, p[1] + Math.sqrt(16 - i * i));
      X.stroke();
    }
    const o = c.id % 2;
    X.fillStyle = tint('#141615', L);
    X.beginPath();
    X.ellipse(p[0], p[1] - 25, 11, 6, 0, 0, 7);
    X.fill();
    if (o) {
      X.fillStyle = tint('#23211e', L, 1.3);
      X.beginPath();
      X.ellipse(p[0] - 2, p[1] - 29, 7, 6, 0.3, 0, 7);
      X.fill();
      X.fillStyle = tint('#cbbf9f', L);
      X.fillRect(p[0] + 3, p[1] - 32, 4, 6);
    } else {
      X.fillStyle = tint('#7d8380', L, 1.15);
      X.beginPath();
      X.ellipse(p[0], p[1] - 27, 12, 6.5, -0.08, 0, 7);
      X.fill();
      X.strokeStyle = tint('#3b403e', L);
      X.stroke();
      X.beginPath();
      X.arc(p[0], p[1] - 31, 3, 3.14, 0);
      X.lineWidth = 2;
      X.stroke();
    }
    return;
  }
  prism(x - 13, y - 9, 26, 18, 0, 21, '#4f6266', L);
  prism(x - 14, y - 10, 28, 20, 21, 25, '#5d7377', L);
  flatQuad(
    [iso(x - 3, y + 10.3, 14), iso(x + 3, y + 10.3, 14), iso(x + 3, y + 10.3, 22), iso(x - 3, y + 10.3, 22)],
    '#c29a55',
    L
  );
  flatQuad(
    [iso(x + 13.4, y + 6, 2), iso(x + 13.4, y - 2, 2), iso(x + 13.4, y - 1, 9), iso(x + 13.4, y + 5, 7)],
    '#7a4a2c',
    L,
    0.8
  );
}
function drawSticks(t) {
  if (!LITO) return still('k' + t.id, t.x, t.y, 24, 18, 16, () => drawSticks(t));
  const L = lit(t.x, t.y).map(v => v * 1.2 + 0.08);
  X.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = t.a + i * 0.55 - 0.8,
      l = 13 - i,
      p = iso(t.x - Math.cos(a) * l + i * 2, t.y - Math.sin(a) * l, 2 + i),
      q = iso(t.x + Math.cos(a) * l, t.y + Math.sin(a) * l + i * 2, 2 + i);
    X.strokeStyle = tint('#1f1713', L);
    X.lineWidth = 4;
    X.beginPath();
    X.moveTo(...p);
    X.lineTo(...q);
    X.stroke();
    X.strokeStyle = tint(['#a58a63', '#8a6f4c', '#b89c72'][i % 3], L);
    X.lineWidth = 2.4;
    X.stroke();
  }
}
function drawRag(t) {
  if (!LITO) return still('g' + t.id, t.x, t.y, 24, 18, 14, () => drawRag(t));
  const L = lit(t.x, t.y).map(v => v * 1.2 + 0.08),
    c = ['#b9ad95', '#7d5a52', '#6f7f86', '#a8925e'][t.v],
    P = (a, r, z) => iso(t.x + Math.cos(a + t.a) * r, t.y + Math.sin(a + t.a) * r, z);
  const r = seeded(t.id * 37 + 9),
    ring = (R_, z, k) =>
      Array.from({ length: 13 }, (_, i) =>
        P(i * 0.4833, R_ * (0.82 + 0.3 * Math.sin(i * 1.9 + t.id) * k + r() * 0.12), z)
      );
  r();
  {
    const p = iso(t.x, t.y);
    X.fillStyle = 'rgba(6,5,6,.4)';
    X.beginPath();
    X.ellipse(p[0] + 2, p[1] + 1.5, 15, 7.5, 0, 0, 7);
    X.fill();
  } // a rag, dropped and rained on
  for (const [R_, z, k] of [
    [12.5, 0, 0.5],
    [10.5, 2, 0.72],
    [8, 4, 0.92],
    [5, 6, 1.06]
  ]) {
    const A = ring(R_, z, 1);
    path(A);
    X.fillStyle = shadeFill(A, c, L, k);
    X.fill();
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.93 + r() * 0.5,
      p = P(a, 2 + r() * 3, 6),
      q = P(a + (r() - 0.5) * 0.7, 9 + r() * 3, 1);
    crease(p, q, (r() - 0.5) * 5, c, L, i % 2 ? 0.4 : 1.2, 0.9);
  }
}
function workDraw(Q, vis) {
  if (G.in) return;
  for (const t of closeBy().g)
    if (G.rags[t.id] === undefined && vis(t.x, t.y)) Q.push([t.x + t.y - 8, 7, () => drawRag(t)]);
  for (const t of closeBy().f) if (vis(t.x, t.y, 130)) Q.push([t.x + t.y, 7, () => drawDead(t)]);
  for (const t of closeBy().s)
    if ((t.b || G.sticks[t.id] === undefined) && vis(t.x, t.y))
      Q.push([t.x + t.y - (t.b ? 0 : 8), 7, () => (t.b ? drawBush(t) : drawSticks(t))]);
  for (const f of fx)
    if (f.t === 'lf' && vis(f.x, f.y, 60))
      Q.push([
        f.x + f.y + 30,
        7,
        () => {
          f.z = Math.max(1, f.z - 0.42);
          if (f.z <= 1) f.vx = f.vy = 0;
          const p = iso(f.x, f.y, f.z),
            L = lit(f.x, f.y).map(v => v + 0.1);
          X.globalAlpha = Math.min(1, f.l);
          X.fillStyle = tint(f.c, L);
          X.beginPath();
          X.ellipse(
            p[0],
            p[1],
            3,
            1.3 + Math.abs(Math.sin(tick * 5 + f.s)) * 1.3,
            f.s + (f.z > 1 ? tick * 3 : 0),
            0,
            7
          );
          X.fill();
          X.globalAlpha = 1;
        }
      ]);
}

/* ---------- arrows for new players ---------- */
let hintB = null,
  hintAt = -9;
const hintBase = () => {
    if (hintB && Math.abs(tick - hintAt) < 1 && !hostile(hintB)) return hintB;
    hintAt = tick;
    return (hintB = hintBase0());
  },
  hintBase0 = () =>
    FK.filter(f => !hostile(f)).sort(
      (a, b) =>
        hyp(mid(baseOf(a)).x - G.x, mid(baseOf(a)).y - G.y) - hyp(mid(baseOf(b)).x - G.x, mid(baseOf(b)).y - G.y)
    )[0];
function worldArrow() {
  if (!running || G.in) return;
  crateArrow();
  if (!G.hint) return;
  const L = boardsDue();
  if (!L.length) {
    G.hint = 0;
    return;
  }
  const f = hintBase(),
    at = L.map(k => spotOf(f, k)),
    far = L.length > 1 && hyp(at[0][0] - G.x, at[0][1] - G.y) > 900;
  for (const [i, k] of (far ? L.slice(0, 1) : L).entries())
    boardArrow(at[i], far ? 'Job boards' : k === 'board' ? 'Job board' : 'Supply board', i);
}
// both boards and the map button: use any one of them and all three arrows go together. The crate keeps its own, in orange, until it is opened
const SUPC = '#ff9a3d',
  crateArrow = () => {
    if (!G.hintC) return;
    const f = hintBase(),
      [x, y] = supSpot(f);
    if (G.supply[f] === G.day || hyp(x - G.x, y - G.y) > 1100) {
      G.hintC = 0;
      return;
    }
    boardArrow([x, y], 'Supply crate', 2, SUPC);
  };
const boardsDue = () => (G.hintS || 0 || G.tasks.length ? [] : ['board', 'sboard']),
  hintSeen = b => {
    G.hintS = (G.hintS || 0) | b;
    if (!boardsDue().length) G.hint = 0;
  };
function boardArrow([bx, by], name, n, col = '#ffffff') {
  const [sx, sy] = toScreen(bx, by, 62),
    m = 54,
    off = sx < m || sx > vw - m || sy < m || sy > vh - m,
    b = off || calm ? 0 : Math.sin(tick * 2.6) * 4;
  X.save();
  X.lineJoin = 'round';
  let x = sx,
    y = sy - 16 + b,
    a = Math.PI / 2;
  if (off) {
    const p = edgePoint(bx, by, 62);
    x = p.x + Math.cos(p.a) * b;
    y = p.y + Math.sin(p.a) * b;
    a = p.a;
  }
  if (y < 150 && x < 270) {
    off ? (x = 270) : 0;
    y = Math.max(y, off ? 70 : y);
  }
  if (y < 140 && x > vw - 190 && off) y = 140;
  if (off && n) {
    if (Math.abs(Math.sin(a)) > 0.7) x += x < vw / 2 ? 175 : -175;
    else y += y < vh / 2 ? 66 : -66;
  }
  if (off && y > vh - 150) {
    y = vh - 150;
    if (Math.abs(x - vw / 2) < 110) x = vw / 2 + (x < vw / 2 ? -110 : 110);
  }
  {
    const q = glideTo('b' + n, x, y, a, off ? 0 : 1);
    x = q.x;
    y = q.y;
    a = q.a;
  }
  X.translate(x, y);
  X.save();
  X.rotate(a);
  X.shadowColor = col;
  X.shadowBlur = 14;
  X.fillStyle = col;
  X.strokeStyle = '#0b090a';
  X.lineWidth = 3;
  X.beginPath();
  X.moveTo(20, 0);
  X.lineTo(0, -16);
  X.lineTo(0, -7);
  X.lineTo(-20, -7);
  X.lineTo(-20, 7);
  X.lineTo(0, 7);
  X.lineTo(0, 16);
  X.closePath();
  X.stroke();
  X.fill();
  X.restore();
  const t = off ? `${name}, ${Math.round(hyp(bx - G.x, by - G.y) / 12)} m` : name;
  X.font = '700 15px Barlow, sans-serif';
  X.textAlign = 'center';
  X.lineWidth = 4;
  X.strokeStyle = '#0a1a10';
  const ty = off ? (y > vh / 2 ? -26 : 34) : n ? -30 : -48,
    tx = clamp(x, 60, vw - 60) - x;
  X.strokeText(t, tx, ty);
  X.fillStyle = col;
  X.fillText(t, tx, ty);
  X.restore();
}
{
  const o0 = openPanel;
  openPanel = (v, t) => {
    if (v?.t === 'board' && G) hintSeen(v.sup ? 2 : 1);
    if (t === 'map') {
      MV = null;
      JOBSEL = null;
      JOBF = null;
    }
    o0(v, t);
  };
  const t0 = ACT.tab;
  ACT.tab = v => {
    if (v === 'map') {
      MV = null;
      JOBSEL = null;
      JOBF = null;
    }
    t0(v);
  };
}

/* ---------- edges ---------- */
const edged = () => G.inv.filter(i => isBlade(i.k) || i.k === 'axe');
function sharpen(i) {
  if (isBlade(i.k) || i.k === 'axe')
    return (
      `<p>${bar(i.cond, 100, condC(i.cond))}<small>${Math.round(i.cond)}% edge${i.cond < 1 ? '. Useless until sharpened.' : ''}</small></p>` +
      (count('whet')
        ? btn('whet', 'Sharpen, +15%', i.id, '', i.cond >= 100, 'go')
        : '<small>A whetstone puts 15% back at a time.</small>')
    );
  if (i.k === 'whet')
    return (
      edged()
        .map(q =>
          btn('whet', `Sharpen ${ITEMS[q.k].name.toLowerCase()} (${Math.round(q.cond)}%)`, q.id, '', q.cond >= 100)
        )
        .join('') || '<small>Nothing here needs an edge.</small>'
    );
  return '';
}
ACT.whet = v => {
  const i = find(v),
    w = G.inv.filter(q => q.k === 'whet').sort((a, b) => a.cond - b.cond)[0];
  if (!i || !w) return;
  if (i.cond >= 100) {
    msg = 'It is as sharp as it gets.';
    return;
  }
  i.cond = Math.min(100, i.cond + 15);
  w.cond -= 100 / 7;
  foley('flay', 0.8);
  foley('sand', 1, 0.16);
  foley('flay', 0.7, 0.32);
  msg = `${ITEMS[i.k].name}: ${Math.round(i.cond)}%.`;
  if (w.cond < 1) {
    rm(w);
    msg += ' The whetstone is worn through.';
    if (sameId(sel, w.id)) sel = null;
  }
};

/* ---------- the technician's tree ---------- */
const upLine = i => {
  const n = Object.keys(i.tree || {}).length;
  return `<p><small>${
    n
      ? 'Fitted: ' +
        Object.keys(i.tree)
          .map(id => {
            const [b, t, k] = id.split('.');
            return TREES_[kindOf(i)].find(q => q[0] === b)[2 + +t][k][0].toLowerCase();
          })
          .join(', ') +
        '.'
      : 'No upgrades fitted. See a technician.'
  }</small></p>`;
};
ACT.tree = v => {
  view = { t: 'tree', id: v, f: view.f, role: 'tech', node: null };
  msg = '';
};
ACT.backtech = () => {
  view = { t: 'tech', f: view.f, role: 'tech' };
  msg = '';
};
ACT.node = v => {
  view.node = view.node === v ? null : v;
  msg = '';
  foley('dial', 0.5);
};
ACT.fitup = v => {
  const i = find(view.id),
    [b, t, n] = v.split('.'),
    B = TREES_[kindOf(i)].find(q => q[0] === b),
    c = treeCost(i, +t),
    k = kitsFor(+t);
  if (nodeState(i, b, +t, +n) !== 'open') return;
  if (G.cash < c) {
    msg = 'Not enough money.';
    return;
  }
  if (k && count(B[2]) < k) {
    msg = `That needs ${k} ${ITEMS[B[2]].name.toLowerCase()}${k > 1 ? 's' : ''}.`;
    return;
  }
  G.cash -= c;
  if (k) take(B[2], k);
  fitNode(i, b, +t, +n);
  stats();
  foley('tools', 1);
  foley('gun', 0.9, 0.4);
  msg = `${B[2 + +t][n][0]} fitted.`;
};
VIEW.tree = () => {
  const i = find(view.id);
  if (!i) return '<p>That is gone.</p>' + btn('backtech', 'Back');
  const T = TREES_[kindOf(i)],
    two = !T[0][5],
    node = (B, t, n) => {
      const D = B[2 + t][n],
        s = nodeState(i, B[0], t, n),
        id = `${B[0]}.${t}.${n}`;
      return `<button data-a="node" data-v="${id}" class="nd ${s} ${view.node === id ? 'sel' : ''}" aria-label="${D[0]}, ${{ own: 'fitted', open: 'available', lock: 'locked', shut: 'ruled out' }[s]}"><b>${D[0]}</b><small>${{ own: 'Fitted', open: money(treeCost(i, t)), lock: 'Locked', shut: 'Ruled out' }[s]}</small></button>`;
    };
  const J1 =
      '<svg class="jn" viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M0 50H10M10 25V75M10 25H20M10 75H20"/></svg>',
    J2 = '<svg class="jn" viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M0 25H20M0 75H20M10 25V75"/></svg>';
  let det =
    '<p>Pick an upgrade to see what it does. Past the first tier, choosing one rules out the other for good.</p>';
  if (view.node) {
    const [b, t, n] = view.node.split('.'),
      B = T.find(q => q[0] === b),
      D = B[2 + +t][n],
      s = nodeState(i, b, +t, +n),
      k = kitsFor(+t),
      c = treeCost(i, +t),
      have = count(B[2]);
    det =
      `<h3>${D[0]}</h3><p class="ok">${D[2]}</p>` +
      (s === 'own'
        ? '<p>Already fitted.</p>'
        : s === 'shut'
          ? '<p>You chose the other one.</p>'
          : `<p>${money(c)} <small>of your ${money(G.cash)}</small>${k ? `<br><span class="${have >= k ? 'ok' : 'bad'}">${ITEMS[B[2]].name} ${have}/${k}</span>` : ''}</p>${s === 'lock' ? '<p>Fit something from the tier before it first.</p>' : btn('fitup', 'Fit it', view.node, '', G.cash < c || have < k, 'go') + short(c)}`);
  }
  return `<div class="ph"><div class="big tb_">${art(i)}</div><h2>${nameOf(i)}</h2>${btn('backtech', 'Back')}</div><div class="tw"><div class="tree${two ? ' two2' : ''}">${T.map(B => `<div class="bl">${B[1]}</div><div class="c1">${node(B, 1, 0)}</div>${J1}<div class="c2">${node(B, 2, 0)}${node(B, 2, 1)}</div>${two ? '' : J2 + `<div class="c2">${node(B, 3, 0)}${node(B, 3, 1)}</div>`}`).join('')}</div><aside class="td">${det}</aside></div>`;
};

/* ---------- gunfire: each shot is built from a blast, a chest thump and the street answering back ---------- */
const BOOM = {
  // blast length, thump from/to Hz, thump length, drive, tail, brightness
  pistol: [0.05, 170, 52, 0.085, 2.6, 0.22, 3000],
  smg: [0.042, 185, 58, 0.07, 2.8, 0.17, 3200],
  rifle: [0.075, 150, 42, 0.13, 3.6, 0.42, 3900],
  heavy: [0.1, 128, 34, 0.19, 4.6, 0.6, 3400],
  shot: [0.115, 118, 31, 0.21, 5, 0.5, 2500]
};
const BAKED = {},
  gunKind = k =>
    GUNS[k].pel
      ? 'shot'
      : GUNS[k].cal === '308'
        ? 'heavy'
        : ['shuttle', 'murmur', 'trolley'].includes(k)
          ? 'smg'
          : k === 'verdict'
            ? 'heavy'
            : GUNS[k].kg < 1.2
              ? 'pistol'
              : 'rifle';
let GBUS = null;
function* shotMaker(kind, sr) {
  const [bl, f0, f1, tl, dr, tail, br] = BOOM[kind],
    n = Math.ceil(sr * (tail * 2.4 + 0.3)),
    out = new Float32Array(n);
  let a = 0,
    b = 0,
    c = 0,
    d = 0,
    e = 0,
    ph = 0;
  for (let i = 0; i < n; i++) {
    if (i % 5000 === 4999) yield;
    const t = i / sr,
      w = Math.random() * 2 - 1,
      fc = 260 + br * Math.exp(-t / (bl * 0.55)),
      k = 1 - Math.exp((-6.283 * fc) / sr),
      k2 = 1 - Math.exp((-6.283 * 170) / sr),
      k3 = 1 - Math.exp((-6.283 * (240 + 620 * Math.exp(-t * 5))) / sr);
    a += (w - a) * k;
    b += (a - b) * k;
    c += (w - c) * k2;
    d += (w - d) * k3;
    e += (d - e) * k3;
    ph += (6.283 * (f1 + (f0 - f1) * Math.exp(-t / 0.028))) / sr;
    const x = b * 2.6 * Math.exp(-t / bl) + Math.sin(ph) * 1.25 * Math.exp(-t / tl) + c * 6 * Math.exp(-t / (tl * 1.5)),
      at = Math.min(1, t / 0.0008);
    out[i] = Math.tanh(x * dr * at) * 0.8 + e * 1.5 * Math.min(1, t / 0.03) * Math.exp(-t / tail);
  }
  for (const [s, g] of [
    [0.083, 0.26],
    [0.151, 0.17],
    [0.247, 0.11]
  ]) {
    const o = Math.round(s * sr);
    let q = 0;
    const src = out.slice(0, Math.round(sr * 0.16)),
      k = 1 - Math.exp((-6.283 * 900) / sr);
    for (let i = 0; i < src.length && i + o < n; i++) {
      q += (src[i] - q) * k;
      out[i + o] += q * g;
    }
  }
  let m = 0;
  for (const v of out) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < n; i++) out[i] *= (0.92 / m) * Math.min(1, (n - i) / (sr * 0.05));
  return out;
}
function bakeShot(kind, sr) {
  const m = shotMaker(kind, sr);
  let r = m.next();
  while (!r.done) r = m.next();
  return r.value;
}
const keepShot = (k, d) => {
  const b = AC.createBuffer(1, d.length, AC.sampleRate);
  b.copyToChannel(d, 0);
  (BAKED[k] ??= []).push(b);
};
let maker = null; // three takes of every gun, a sliver at a time between frames
setInterval(() => {
  if (!AC || !G || document.body.className === 'title') return;
  if (!maker) {
    const mine = G.guns.filter(Boolean).map(g => gunKind(g.k)),
      k =
        [...mine, ...Object.keys(BOOM)].find(k => !BAKED[k]?.length) ||
        Object.keys(BOOM).find(k => BAKED[k].length < 3);
    if (!k) return;
    maker = { k, m: shotMaker(k, AC.sampleRate) };
  }
  const r = maker.m.next();
  if (r.done) {
    keepShot(maker.k, r.value);
    maker = null;
  }
}, 45);
function gunSound(g, v, far) {
  if (!AC || AC.state !== 'running' || !G.vol) return;
  try {
    if (!GBUS) {
      GBUS = AC.createDynamicsCompressor();
      GBUS.threshold.value = -13;
      GBUS.ratio.value = 7;
      GBUS.attack.value = 0.002;
      GBUS.release.value = 0.16;
      GBUS.connect(busTo('fx'));
    }
    const k = gunKind(g.k);
    if (!BAKED[k]?.length) keepShot(k, bakeShot(k, AC.sampleRate));
    const L = BAKED[k],
      i = Math.floor(rnd() * L.length);
    const s = AC.createBufferSource(),
      a = AC.createGain(),
      q = AC.createBiquadFilter(),
      hush = g.up?.qt || GUNS[g.k].qt;
    s.buffer = L[i];
    s.playbackRate.value = R(0.94, 1.05) * (g.k === 'tender' ? 0.9 : 1);
    q.type = 'lowpass';
    q.frequency.value = hush ? 620 : far ? 500 + v * 5200 : 9000;
    a.gain.value = v * (hush ? 0.3 : 0.74);
    s.connect(q);
    q.connect(a);
    a.connect(GBUS);
    s.start();
    if (!far) {
      const t = AC.currentTime;
      layerN(t + 0.035, 620, 0.05, 0.11, 'lowpass');
      layerT(t + 0.04, 115, 0.05, 0.08, 'triangle', 70);
    }
  } catch (e_) {
    oops(e_, 'works');
  }
}

/* ---------- head-up: armor, melee, level arrow ---------- */
const MICO = {
  knife:
    '<path d="M22 2C22 9 18 14.500 12.300 17L8 12.700z"/><path d="M7 13.700l4.300 4.300-4.600 4.400a2.900 2.900 0 01-4.100-4.100z"/>',
  bash: '<path d="M1.500 13.500L4 9h7l2.500-2H23v3h-8l-2 2.500h-2.500L9 16H6l-3.500 1z"/><path d="M3 5.500L1 3M7 4.500V1.500M1.500 8L0 7.500" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>',
  fist: '<path d="M5 9.500V7a1.800 1.800 0 013.600 0V5.700a1.800 1.800 0 013.600 0V6a1.800 1.800 0 013.600 0v1a1.700 1.700 0 013.400 0v6.500c0 3.500-2 5.500-3 6.500v2.500H8V20c-2.500-1.800-4-4.500-4-7.500 0-1.800 0-3 1-3z"/>'
};
let micoNow = '';
{
  updateHud.after(() => {
    const kn = bestKnife(),
      g = gun(),
      k = kn ? 'knife' : g ? 'bash' : 'fist',
      c = kn ? kn.cond : g ? gunAvg(g) : null;
    if (k !== micoNow) {
      micoNow = k;
      $('#melee svg').innerHTML = MICO[k];
      $('#melee').setAttribute(
        'aria-label',
        { knife: 'Slash with your knife', bash: 'Hit with your gun', fist: 'Punch' }[k]
      );
    }
    put('#mcon', c === null ? 'Fists' : Math.round(c) + '%');
    const e = $('#mcon'),
      cc = c === null ? '' : condC(c);
    if (e.className !== cc) e.className = cc;
    put('#av-h', String(Math.round(S.hat || 0)));
    put('#av-s', String(Math.round(S.armor)));
    for (const [id, i] of [
      ['#av-h', G.head],
      ['#av-s', G.suit]
    ]) {
      const q = i ? condC(i.cond) : 'none';
      if ($(id).className !== q) $(id).className = q;
    }
    $('#lvup').hidden = !G.pts;
  });
}
$('#lvup').addEventListener('click', () => {
  if (running) {
    openPanel(null, 'body');
  }
});
