// Slack Water: seven ranks for you and everyone else, talking to people, bartering with them, and hiring them to walk beside you.

/* ---------- ranks ---------- */
const RANKS = ['Rookie', 'Runner', 'Scout', 'Regular', 'Veteran', 'Warden', 'Master', 'Elite Guard'],
  RKPT = [0, 20, 60, 120, 200, 300, 420];
const RKC = ['#b9ada0', '#d8c7a6', '#9fcf9a', '#8fc4e0', '#e3c17e', '#e59a62', '#d9a6ff', '#f6efdc'],
  rkPts = f => G.rk?.[f] || 0;
const rankOf = f => {
    let r = 0;
    while (r < 6 && rkPts(f) >= RKPT[r + 1]) r++;
    return r;
  },
  kin = () => FK.filter(f => f !== G.f && relOf(G.f, f) > 0);
const theFac = f => theF(FACTIONS[f].name);
function rankGain(t) {
  // where you took the job decides who thinks more of you
  const base = ['war', 'raid'].includes(t.t) ? 15 : 10,
    add = { [t.f]: base };
  if (t.f === G.f) for (const f of kin()) add[f] = 4;
  else if (relOf(G.f, t.f) > 0) add[G.f] = 5;
  for (const f in add) {
    const was = rankOf(f);
    G.rk[f] = rkPts(f) + add[f];
    const now = rankOf(f);
    if (now > was) {
      msg += ` <b>You are now a ${RANKS[now]} with ${theFac(f)}.</b>`;
      foley('bell', 0.6);
      buzz(60);
    }
  }
  msg += ` Rank: +${base} with ${theFac(t.f)}.`;
}
const rkBadge = r => `<span class="rk" style="--k:${RKC[r]}">${RANKS[r]}</span>`;
const rkLine = f => {
  const r = rankOf(f),
    p = rkPts(f),
    a = RKPT[r],
    b = RKPT[r + 1];
  return `<div class="rkl">${emblem(f, 'emb sm')}<div><b>${FACTIONS[f].name}</b> ${rkBadge(r)}${bar(b ? ((p - a) / (b - a)) * 100 : 100)}<small>${b ? `${b - p} points to ${RANKS[r + 1]}` : 'As high as it goes'}${f === G.f && r ? `. Prices ${r * 5}% better` : ''}</small></div></div>`;
};
const rkBlock = f => {
  const L = [...new Set([f, G.f, ...kin()])];
  return `<h3>Your rank</h3><div class="rks">${L.map(rkLine).join('')}</div>`;
};
const rkBrief = f => {
  const L = [G.f, ...kin()].filter(o => o !== f);
  return `<div class="rkb">${rkLine(f)}<div class="rkc">${L.map(o => `<span>${emblem(o, 'emb sm')}${rkBadge(rankOf(o))}</span>`).join('')}</div></div>`;
};
{
  const b0 = VIEW.board;
  VIEW.board = () => b0().replace('<div class="jtabs">', () => rkBrief(view.f) + '<div class="jtabs">');
  const t0 = turnIn;
  turnIn = t => {
    const n = G.tasks.length;
    t0(t);
    if (G.tasks.length < n) rankGain(t);
  };
}

/* ---------- prices: 5% better for each rank at home, and never better than buying back ---------- */
const homeCut = f => (f === G.f ? rankOf(f) * 0.05 : 0);
function tradeM(f) {
  let b = (G.f === 'meri' ? 0.9 : 1) * buyRep(f) * (f === G.f ? 0.92 : 1) * 1.15 * (1 - homeCut(f)),
    s = (G.f === 'meri' ? 1.1 : 1) * (0.32 + (G.rep[f] / 100) * 0.12) * (1 + perk('bart') * 0.03) * (1 + homeCut(f));
  if (s > b * 0.95) {
    const m = Math.sqrt(b * s);
    b = m / 0.975;
    s = m * 0.975;
  }
  return [b, s];
}

/* ---------- who is who ---------- */
const npcRank = () => {
  if (rnd() < 0.08 && G.day > 2) return pick([4, 4, 4, 5, 5, 6]);
  const r = Math.min(6, Math.floor(rnd() * clamp(3.2 + G.day * 0.3 + G.done * 0.06, 3.2, 7)));
  return r < 2 && rnd() < clamp((G.day - 4) / 8, 0, 1) * 0.8 ? RI(2, 4) : r;
}; // the green ones thin out by day 12, but never quite stop coming
const SUITR = [
    ['coat'],
    ['coat', 'apron'],
    ['apron', 'linesman'],
    ['wax', 'linesman'],
    ['wax', 'riotv', '*'],
    ['vest', '*'],
    ['*', 'vest', 'mail']
  ],
  HATR = [
    [null, null, 'cap'],
    ['cap', 'oilhood', null],
    ['cap', 'oilhood', 'hardhat'],
    ['mask', 'hardhat', 'pot'],
    ['pot', 'mask', 'riot'],
    ['riot', 'visor', '*'],
    ['*', 'visor', 'sallet']
  ];
const wearOf = (f, rk) => {
  const a = pick(SUITR[rk]),
    h = pick(HATR[rk]);
  return { suit: a === '*' ? FWEAR[f][0] : a, hat: h === '*' ? FWEAR[f][1] : h };
};
const topGun = (f, rk) => (rk === 6 && rnd() < 0.3 && TOPS[f] ? pick(TOPS[f]) : null);
const N2 = [
  'Ashgrove',
  'Bakker',
  'Corliss',
  'Delaney',
  'Dunmore',
  'Easton',
  'Fitch',
  'Garnet',
  'Hale',
  'Hoyt',
  'Kerrigan',
  'Lansing',
  'Marr',
  'Mowbray',
  'Oakes',
  'Pruyn',
  'Quackenbush',
  'Rooney',
  'Sage',
  'Tibbits',
  'Vane',
  'Vrooman',
  'Waite',
  'Yates'
];
const NF = [
    'Ada',
    'Agnes',
    'Amara',
    'Bettina',
    'Cora',
    'Dorcas',
    'Edie',
    'Faye',
    'Fatima',
    'Hattie',
    'Imani',
    'Inez',
    'June',
    'Keisha',
    'Lottie',
    'Mabel',
    'Marisol',
    'Mei',
    'Nell',
    'Pearl',
    'Priya',
    'Rosa',
    'Tess',
    'Una',
    'Willa',
    'Yuki'
  ],
  NM = [
    'Abel',
    'Andre',
    'Cal',
    'Clem',
    'Dell',
    'Diego',
    'Eben',
    'Ezra',
    'Gil',
    'Hiro',
    'Ike',
    'Joss',
    'Kwame',
    'Lem',
    'Mateo',
    'Milo',
    'Noor',
    'Omar',
    'Orrin',
    'Quinn',
    'Rufus',
    'Sal',
    'Silas',
    'Tobias',
    'Vernon',
    'Wes'
  ];
const nameNpc = e => (e.nm ??= `${pick(isFem(e) ? NF : NM)} ${pick(N2)}`);
const TALK = [
  ['"First week. Does it always smell like this?"', '"They gave me a gun and pointed at the river."'],
  ['"I know the alleys. Mostly."', '"Fast legs, that is all it takes. So far."'],
  ['"Saw lights on the hill last night. Nobody lives up there."', '"Walk where the pigeons walk."'],
  ['"You get used to the sirens. That should worry you."', '"I still count the bridges every morning."'],
  ['"I have buried better shots than you. No offense."', '"Keep your barrel clean and your mouth shut."'],
  ['"There is always one more job. I stopped asking who pays."', '"I remember the river moving. Do you?"'],
  ['"Troy keeps what it likes. It has not liked me yet."', '"Stay close and do exactly what I do."']
];

/* ---------- talking, bartering, hiring ---------- */
const crew = () => ents.filter(e => e.crew && e.hp > 0),
  crewMax = () => (rankOf(G.f) === 6 ? 3 : 2),
  nowMin = () => G.day * 1440 + G.t;
const hireCost = (e, h) =>
  Math.round(((G.f === 'coll' ? 0.5 : 1) * (150 + e.rk * 130) * (h === 48 ? 1.75 : 1) * (1 - 0.07 * rankOf(e.f))) / 5) *
  5;
const hoursLeft = e => Math.max(0, Math.ceil((e.crew.until - nowMin()) / 60));
function npcStock(e) {
  if (e.stock) return e.stock;
  const L = [],
    add = (k, n, lot = 1) => L.push({ k, n: n * lot, lot }),
    g = GUNS[e.g.k];
  add('a' + g.cal + (e.rk > 3 ? 's' : pick(['s', 'o'])), RI(1, 3), 10);
  const P = [
    ['bandage', 2],
    ['bread', 2],
    ['water', 2],
    ['herb', 3],
    ['chalk', 5],
    ['matches', 1],
    ['coffee', 1],
    ['oil', 1],
    ['kit', 1],
    ['whet', 1],
    ['stew', 1],
    ['scrap', 8],
    ['cloth', 8]
  ].sort(() => rnd() - 0.5);
  for (const [k, n] of P.slice(0, 3 + Math.floor(e.rk / 2))) add(k, RI(1, n));
  if (rnd() < 0.3 + e.rk * 0.06) {
    const w = wearOf(e.f, Math.max(0, e.rk - 1));
    L.push(rnd() < 0.5 && w.hat ? newHat(w.hat, R(35, 70)) : newSuit(w.suit, R(30, 65)));
  }
  if (rnd() < 0.25) L.push(newGun(FGUNS[e.f][e.tier], 30 + e.rk * 5, 50 + e.rk * 5));
  return (e.stock = L);
}
{
  const s0 = stockOf;
  stockOf = f => (view?.e ? npcStock(view.e) : view?.med ? medStock(f) : s0(f));
}
const npcCard = e =>
  `<div class="ph">${emblem(e.f, 'emb side')}<div><h2>${nameNpc(e)}</h2><p class="npr">${rkBadge(e.rk)} ${FACTIONS[e.f].name}</p></div></div><div class="npg">${[
    { ...e.g },
    { k: e.suit, suit: 1, cond: 60 },
    e.hat ? { k: e.hat, hat: 1, cond: 60 } : null
  ]
    .filter(Boolean)
    .map(i => `<div>${art(i)}<small>${defOf(i).name}</small></div>`)
    .join('')}</div>`;
VIEW.npc = () => {
  const e = view.e,
    r = rankOf(e.f),
    hi = e.rk > r,
    full = crew().length >= crewMax();
  return `<div class="npv"><div>${npcCard(e)}<p>${pick_(e)}</p></div><div><div class="acts">${btn('barter', 'Barter', '', '', 0, 'go')}</div><h3>Hire</h3>${e.elite ? `<p>"I have a post. I don't leave it." Elite guards are not for hire, and nobody works their way up to one.</p>` : hi ? `<p>"I don't take orders from a ${RANKS[r]}." You need to be a <b>${RANKS[e.rk]}</b> with ${theFac(e.f)}. You are a ${RANKS[r]}.</p>` : full ? `<p>You already have ${crewMax()} people with you.${crewMax() < 3 ? ' A Master can lead three.' : ''}</p>` : `<p>${nameNpc(e)} will walk with you and fight for you. You have ${money(G.cash)}.</p>`}<div class="acts">${(e.elite ? [] : [24, 48]).map(h => btn('hire', `${h} hours, ${money(hireCost(e, h))}`, h, '', hi || full || G.cash < hireCost(e, h))).join('')}</div>${hi || full ? '' : short(hireCost(e, 24))}${!hi && !full && G.cash >= hireCost(e, 24) && G.cash < hireCost(e, 48) ? '<small class="nem">Not enough money for 48 hours.</small>' : ''}</div></div>`;
};
const pick_ = e =>
  (TALK[e.rk] || ['"Move along. The barrels are warm."', '"I have not taken this off since Tuesday."'])[e.id % 2];
const ORD = {
  near: ['Stay close', 'right behind you'],
  far: ['Stay far', 'hanging back, a street away'],
  wait: ['Wait here', 'holding this spot']
};
VIEW.crew = () => {
  const e = view.e,
    c = e.crew;
  return `<div class="npv"><div>${npcCard(e)}<p>${hoursLeft(e)} hour${hoursLeft(e) === 1 ? '' : 's'} left, ${ORD[c.order][1]}. Health ${Math.round((e.hp / e.max) * 100)}%.</p></div><div><h3>Orders</h3><div class="acts">${Object.keys(
    ORD
  )
    .map(k => btn('order', ORD[k][0], k, '', 0, c.order === k ? 'on' : ''))
    .join(
      ''
    )}</div><h3>More</h3>${purse()}${short(hireCost(e, 24))}<div class="acts">${btn('barter', 'Barter')}${btn('hire', `24 more hours, ${money(hireCost(e, 24))}`, 24, '', G.cash < hireCost(e, 24))}${e.hp < e.max - 5 ? btn('patchup', count('bandage') ? 'Bandage them' : 'No bandages', '', '', !count('bandage')) : ''}${btn('disband', view.sure ? 'Really send them off?' : 'Disband', '', '', 0, 'bad')}</div></div></div>`;
};
Object.assign(ACT, {
  barter() {
    const e = view.e;
    view = { t: 'trade', f: e.f, e, remote: 1, mode: 'buy' };
    shopSel = null;
  },
  hire(h) {
    const e = view.e,
      p = hireCost(e, +h);
    if (G.cash < p || (!e.crew && (e.rk > rankOf(e.f) || crew().length >= crewMax()))) return;
    G.cash -= p;
    foley('tear', 0.6);
    if (e.crew) {
      e.crew.until += h * 60;
      msg = `${e.nm} stays another ${h} hours.`;
      return;
    }
    e.crew = { order: 'near', until: nowMin() + h * 60 };
    e.guard = 0;
    e.sq = 0;
    e.to = null;
    e.tgt = null;
    e.mad = 0;
    view = { t: 'crew', e };
    PF = null;
    PFsig = PFbox = null;
    msg = `${nameNpc(e)} is with you for ${h} hours.`;
    foley('leather', 0.8);
  },
  order(k) {
    const e = view.e;
    e.crew.order = k;
    e.crew.x = e.x;
    e.crew.y = e.y;
    msg = `"${{ near: 'Right behind you.', far: 'I will hang back.', wait: 'I will be here.' }[k]}"`;
    foley('leather', 0.5);
  },
  disband() {
    if (!view.sure) {
      view.sure = 1;
      return;
    }
    const e = view.e;
    e.crew = null;
    e.to = null;
    view = null;
    closePanel();
    note(`${e.nm} heads off.`);
  },
  patchup() {
    const e = view.e;
    if (!take('bandage')) return;
    e.hp = Math.min(e.max, e.hp + 45);
    foley('cloth', 1);
    msg = `${e.nm} nods.`;
  },
  findcrew(v) {
    const e = ents.find(e => sameId(e.id, v));
    if (e) {
      G.pin = { x: e.x, y: e.y, l: e.nm };
      msg = 'The green arrow points to them.';
    }
  }
});
{
  const f0 = PAGE.folk;
  PAGE.folk = () => {
    const C = crew();
    return `<h3>Your people, ${C.length} of ${crewMax()}</h3>${C.map(e => `<div class="rec"><b>${e.nm} ${rkBadge(e.rk)}</b><small>${ORD[e.crew.order][1]}, ${hoursLeft(e)} hours left, health ${Math.round((e.hp / e.max) * 100)}%</small>${btn('findcrew', 'Find', e.id)}</div>`).join('') || '<p>Nobody. Walk up to someone who is not hostile and talk to them.</p>'}${rkBlock(G.f)}${f0()}`;
  };
  const d0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'npc') {
      nameNpc(o.e);
      if (!o.e.crew) o.e.ang = Math.atan2(G.y - o.e.y, G.x - o.e.x);
      foley('leather', 0.4);
      return openPanel({ t: o.e.crew ? 'crew' : 'npc', e: o.e, f: o.e.f });
    }
    if (o?.t === 'car') return searchCar(o.q);
    if (o?.t === 'metal') return grabScrap(o.q);
    d0();
  };
  offerActions.after(t => {
    for (const e of ents)
      if (
        e.man &&
        !e.role &&
        !e.fix &&
        Math.abs(e.x - G.x) < 60 &&
        Math.abs(e.y - G.y) < 60 &&
        (e.crew || (!hostile(e.f) && !(e.mad > 0) && !e.hunt))
      )
        t(
          e.x,
          e.y,
          { t: 'npc', e, l: e.crew ? 'Orders: ' + e.nm.split(' ')[0] : 'Talk: ' + RANKS[e.rk] },
          e.crew ? -2 : -6
        );
    yardInteract(t);
  });
}

/* ---------- walking with you ---------- */
let crumbs = [];
function crewGo(e, dt, pd) {
  // where a hired hand wants to be when nobody is shooting
  if (e.hp < e.max) e.hp = Math.min(e.max, e.hp + dt * 0.7);
  const c = e.crew;
  if (c.order === 'wait') return hyp(e.x - c.x, e.y - c.y) > 24 ? { x: c.x, y: c.y, sp: 80 } : null;
  const i = crew().indexOf(e),
    want = c.order === 'near' ? 70 + i * 16 : 250 + i * 20;
  if (pd < want && (pd < want * 0.8 || los(e.x, e.y, G.x, G.y))) return null;
  let to = null;
  if (los(e.x, e.y, G.x, G.y)) to = { x: G.x, y: G.y };
  else
    for (let n = crumbs.length - 1; n >= 0; n--)
      if (los(e.x, e.y, crumbs[n].x, crumbs[n].y)) {
        to = crumbs[n];
        break;
      }
  to ??= crumbs.length
    ? crumbs.reduce((a, b) => (hyp(a.x - e.x, a.y - e.y) < hyp(b.x - e.x, b.y - e.y) ? a : b))
    : { x: G.x, y: G.y };
  if (hyp(to.x - e.x, to.y - e.y) < 14) to = { x: G.x, y: G.y };
  return { x: to.x, y: to.y, sp: clamp(70 + (pd - want) * 1.1, 70, 215) };
}
function crewLeash(e, pd) {
  const c = e.crew,
    far = c.order === 'near' ? 440 : c.order === 'far' ? 640 : 0;
  if (far ? pd > far : hyp(e.x - c.x, e.y - c.y) > 260) {
    e.tgt = null;
    e.mem = 0;
    e.see = 0;
    e.look = 0.8;
    e.low = 0;
  }
}
function crewTick(dt) {
  const l = crumbs.at(-1);
  if (!l || hyp(l.x - G.x, l.y - G.y) > 42) {
    if (l && hyp(l.x - G.x, l.y - G.y) > 400) crumbs = [];
    crumbs.push({ x: G.x, y: G.y });
    if (crumbs.length > 60) crumbs.shift();
  }
  for (const e of crew()) {
    const c = e.crew;
    if (nowMin() >= c.until) {
      e.crew = null;
      e.to = null;
      note(`${e.nm}'s time is up. They head home.`, 5);
      continue;
    }
    if (hostile(e.f)) {
      e.crew = null;
      e.to = null;
      note(`${e.nm} walks away. Their people want you dead.`, 5);
      continue;
    }
    if (c.order === 'wait') continue;
    const d = hyp(e.x - G.x, e.y - G.y);
    c.lost = d > (c.order === 'near' ? 380 : 620) && !(e.tgt && e.see) ? (c.lost || 0) + dt : 0;
    if (c.lost > 7 || d > 1100) {
      c.lost = 0;
      const q = [...crumbs].reverse().find(q => hyp(q.x - G.x, q.y - G.y) > 170) || crumbs[0];
      if (q) {
        e.x = q.x + R(-8, 8);
        e.y = q.y + R(-8, 8);
        e.room = G.in?.r;
        e.to = null;
        collide(e, e.r);
      }
    }
  }
}
{
  const s0 = goStairs;
  goStairs = (to, up) => {
    const C = crew().filter(e => e.crew.order !== 'wait' && hyp(e.x - G.x, e.y - G.y) < 420);
    s0(to, up);
    trailing = trailing.filter(q => !C.includes(q.e));
    crumbs = [{ x: G.x, y: G.y }];
    C.forEach((e, i) => {
      e.x = G.x + (i % 2 ? 22 : -22);
      e.y = G.y + 26 + i * 8;
      e.room = to.fl ? to.id : undefined;
      e.tgt = null;
      e.mem = 0;
      collide(e, e.r);
    });
  };
  newGame.before((f, at) => {
    crumbs = [];
  });
  startWorld.after(() => {
    G.rk ??= { [G.f]: G.done * 8 };
    G.crew ??= [];
    crumbs = [];
    yardInit();
  });
  const l0 = load;
  load = o => {
    const r = l0(o);
    if (r)
      for (const c of G.crew) {
        const e = mkMan(c.f, c.x, c.y, { rk: c.rk });
        Object.assign(e, c, { id: uid++ });
        ents.push(e);
      }
    return r;
  };
}
const crewPack = () =>
  crew().map(e => ({
    f: e.f,
    x: Math.round(e.x),
    y: Math.round(e.y),
    rk: e.rk,
    tier: e.tier,
    hp: e.hp,
    max: e.max,
    arm: e.arm,
    suit: e.suit,
    hat: e.hat,
    nm: e.nm,
    lk: lookIx(e.lk ?? e.id),
    g: e.g,
    room: e.room,
    crew: { ...e.crew }
  }));
