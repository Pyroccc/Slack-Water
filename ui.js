// Slack Water: panels, trading, crafting, tasks, saving, touch controls.
const $ = s => document.querySelector(s),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const JCAP = [5, 4],
  jkind = t => (t.t === 'fetch' ? 1 : 0),
  heldN = k => G.tasks.filter(t => jkind(t) === k).length,
  jfull = t => heldN(jkind(t)) >= JCAP[jkind(t)],
  fullMsg = t =>
    jkind(t)
      ? 'Four supply jobs at once is the limit.'
      : 'Five jobs at once is the limit. Supply jobs count separately.',
  heldOf = v =>
    v?.sup
      ? `You hold ${heldN(1)} of ${JCAP[1]}`
      : v?.all
        ? `Jobs ${heldN(0)} of ${JCAP[0]}, supply ${heldN(1)} of ${JCAP[1]}`
        : `You hold ${heldN(0)} of ${JCAP[0]}`;
let tab = 'pack',
  view = null,
  sel = null,
  msg = '',
  notes = [];
const hint = (t, s = 5) => {
  note(t, s);
  const n = notes.find(n => n.t === t);
  if (n) n.q = 1;
}; // small grey words, no box
function note(t, s = 3) {
  if (!running) {
    msg = t;
    if (view) render();
    return;
  }
  if (notes.at(-1)?.t === t) {
    notes.at(-1).e = performance.now() + s * 1000;
    return;
  }
  notes.push({ t, e: performance.now() + s * 1000 });
  if (notes.length > 2) notes.shift();
}

/* ---------- saving ---------- */
const packState = () => {
  G.crew = crewPack();
  return { G, uid, staffless: 1 };
};
function load(o) {
  try {
    if (!o?.G?.limb) return false;
    G = o.G;
    G.quick ??= ['bandage', 'kit', 'chalk', 'aspirin'];
    while (G.quick.length < 5) G.quick.push('');
    G.lamp ??= 1;
    G.head ??= null;
    startWorld();
    G.marks ??= [];
    G.back ??= null;
    G.dtool ??= null;
    using = null;
    stance = strafe = false;
    cross = null;
    crouch = 0;
    document.body.classList.remove('stance');
    uid = Math.max(uid, o.uid || 1);
    ents = [];
    bullets = [];
    fx = [];
    corpses = [];
    jammed = false;
    reload = 0;
    spawnStaff();
    stats();
    camx = G.x;
    camy = G.y;
    return true;
  } catch {
    return false;
  }
}

/* ---------- tasks and story ---------- */
function offers(f) {
  // three offers a day per base
  G.offers ??= {};
  const k = f + G.day;
  if (G.offers.key?.[f] === k) return G.offers[f];
  (G.offers.key ??= {})[f] = k;
  const foes = FK.filter(o => relOf(f, o) < 0),
    hard = G.day + G.done * 0.4,
    L = [];
  const bk = pick(
      hard > 4 ? ['wader', 'toll', 'fitter', 'mule'] : hard > 2 ? ['lark', 'wader', 'toll'] : ['lark', 'wader']
    ),
    bn = bk === 'mule' ? 1 : bk === 'lark' ? 6 : bk === 'wader' ? 4 : 2;
  L.push({
    t: 'hunt',
    k: bk,
    need: bn,
    got: 0,
    name: `Put down ${bn} ${BEASTS[bk].name}${bn > 1 ? 's' : ''}`,
    pay: 300 + bn * BEASTS[bk].hp * 0.9
  });
  if (foes.length) {
    const o = pick(foes),
      n = RI(3, 5);
    L.push({ t: 'raid', k: o, need: n, got: 0, name: `Stop ${n} of ${FACTIONS[o].name}`, pay: 380 + n * 130 });
  }
  if (rnd() < 0.5) {
    const [k, n] = pick([
      ['scrap', 15],
      ['cloth', 12],
      ['roe', 3],
      ['rib', 3],
      ['wire', 8],
      ['stew', 3]
    ]);
    L.push({
      t: 'fetch',
      k,
      need: n,
      got: 0,
      name: `Bring ${n} ${ITEMS[k].name.toLowerCase()}`,
      pay: 220 + n * ITEMS[k].val * 1.8
    });
  } else {
    const o = pick(FK.filter(o => o !== f && relOf(f, o) >= 0));
    L.push({ t: 'run', k: o, need: 1, got: 0, name: `Carry a sealed letter to ${FACTIONS[o].name}`, pay: 420 });
  }
  L.forEach(t => {
    t.f = f;
    t.id = uid++;
    t.pay = Math.round(t.pay / 10) * 10;
  });
  return (G.offers[f] = L);
}
function turnIn(t) {
  if (t.t === 'fetch') {
    if (!take(t.k, t.need)) return;
  }
  G.tasks = G.tasks.filter(o => o !== t);
  G.cash += t.pay;
  rep(t.f, 9);
  for (const o of FK) if (relOf(o, t.f) > 0 && o !== t.f) rep(o, 2);
  G.done++;
  msg = `Paid ${money(t.pay)}.`;
  if (rnd() < 0.4) {
    const k = pick(['kit', 'antib', 'gk1', 'sk1', 'flush', 'tin']);
    give(k, k === 'antib' ? 5 : 1);
    msg += ` Bonus: ${ITEMS[k].name}.`;
  }
  msg += payStash();
  stats();
  sfx('get');
}
const canTurn = (t, f) => t.f === f && (t.ok || (t.t === 'fetch' && count(t.k) >= t.need));
const haveP = i => (G.plates >> i) & 1;
function storyNow() {
  if (G.end) return 5;
  if (!G.sold) return 0;
  for (let i = 0; i < 3; i++) if (!haveP(i)) return i + 1;
  return 4;
}
function goalPos() {
  if (G.in) return null;
  if (G.way) {
    if (hyp(G.way.x - G.x, G.way.y - G.y) < 90 && G.way.mark === undefined) G.way = null;
    else return G.way;
  }
  const t = G.tasks.find(t => t.id === G.track);
  if (t) {
    if (canTurn(t, t.f)) return mid(baseOf(homeOf(t.f)));
    if (t.t === 'run') return mid(baseOf(homeOf(t.k)));
    if (t.t === 'raid') return mid(baseOf(homeOf(t.k)));
    if (t.t === 'hunt') {
      const e = ents.find(e => e.k === t.k);
      return e || null;
    }
    return null;
  }
  const s = storyNow();
  if (s === 0) {
    return G.inv.some(i => i.drift) ? mid(baseOf(homeOf(G.f))) : null;
  }
  if (s < 4) {
    const c = chests.find(c => c.plate === s - 1);
    return c;
  }
  return s === 4 ? mid(baseOf('lock')) : null;
}
const oneTool = t => count('tool' + t) || count('tool' + t, G.stash),
  noTool = n => [1, 2, 3, 4].filter(t => t <= n && !oneTool(t)),
  hasTool = n => !noTool(n).length; // each set builds on the one before it

/* ---------- item actions ---------- */
const find = id =>
  G.inv.find(i => sameId(i.id || i.k, id)) ||
  G.stash.find(i => sameId(i.id || i.k, id)) ||
  G.guns.find(g => sameId(g?.id, id)) ||
  G.belt.find(b => sameId(b.id, id)) ||
  (sameId(G.suit?.id, id) ? G.suit : null) ||
  (sameId(G.head?.id, id) ? G.head : null) ||
  (sameId(G.back?.id, id) ? G.back : null) ||
  (sameId(G.dtool?.id, id) ? G.dtool : null);
const rm = i => {
  G.inv = G.inv.filter(o => o !== i);
  G.stash = G.stash.filter(o => o !== i);
};
const nameOf = i => (i.drift && i.q ? ['', 'Tempered ', 'Twice-tempered ', 'Perfect '][i.q] : '') + defOf(i).name;
const valOf = i =>
  i.hide
    ? HIDES[i.k].val
    : i.pack
      ? PACKS[i.k].val
      : i.hat
        ? HATS[i.k].val * (0.15 + (0.85 * i.cond) / 100)
        : i.gun
          ? GUNS[i.k].val *
            (0.05 + 0.95 * ((mechAvg(i) * 4 + i.parts.barrel) / 500) ** 2.4) *
            (1 + (i.up.mech + i.up.body + i.up.opt) * 0.12)
          : i.suit
            ? SUITS[i.k].val *
              (SUITS[i.k].g > 4 ? 0.003 + 0.997 * (i.cond / 100) ** 3.2 : 0.1 + 0.9 * (i.cond / 100) ** 1.5)
            : i.drift
              ? [420, 1500, 4200, 9800][i.q] * (0.8 + (i.k.length % 4) * 0.15)
              : i.part
                ? (115 * GUNS[i.k].g * i.cond) / 100
                : i.k === 'dtool'
                  ? ITEMS.dtool.val * (0.85 + (0.15 * i.cond) / 100) // flat, it only wants batteries
                  : ITEMS[i.k].cond
                    ? (ITEMS[i.k].val * (i.cond ?? 100)) / 100
                    : ITEMS[i.k].val;
const isHome = () => !!houseHere();
const atBench = () => isHome() || view?.role === 'tech';
let healLimb = null;
function useMed(d, k) {
  if (d.patch || d.patchAll) {
    const ks = Object.keys(LIMB),
      room = q => LIMB[q][1] - G.limb[q].hp - G.limb[q].tr;
    const go = (q, n) => {
      G.limb[q].tr += Math.min(n, room(q));
    };
    if (d.patchAll) ks.forEach(q => go(q, d.patchAll));
    else {
      const q = ks
        .sort((a, b) => (G.limb[a].hp + G.limb[a].tr) / LIMB[a][1] - (G.limb[b].hp + G.limb[b].tr) / LIMB[b][1])
        .sort((a, b) => (b === healLimb) - (a === healLimb))[0];
      if (room(q) < 1 && !G.bleed) {
        msg = 'Nothing to patch.';
        return false;
      }
      go(q, d.patch);
    }
    G.bleed = k === 'bandage' ? Math.max(0, G.bleed - 3) : Math.max(0, G.bleed - 2.2);
  }
  if (d.after) {
    G.after = Math.min(160, G.after + d.after);
  }
  if (d.silt) G.silt = Math.max(0, G.silt - d.silt);
  if (d.food) G.food = Math.min(100, G.food + d.food);
  if (d.water) G.water = Math.min(100, G.water + d.water);
  if (d.rest) G.rest = Math.min(100, G.rest + d.rest);
  if (d.silty) G.silt = Math.min(100, G.silt + d.silty);
  return true;
}
function quickHeal() {
  const k = G.bleed > 1 ? ['bandage', 'kit', 'trauma'] : ['kit', 'bandage', 'trauma'],
    q = k.find(q => count(q));
  if (!q) return note('No bandages or first-aid tins.');
  msg = '';
  if (useMed(ITEMS[q], q)) {
    take(q);
    note('Used ' + ITEMS[q].name.toLowerCase() + '. Aftercare makes it last.');
    stats();
  } else note('Nothing to patch.');
}
const ACT = {
  tab(v) {
    tab = v;
    view = null;
    sel = null;
    msg = '';
  },
  close() {
    closePanel();
  },
  sel(v) {
    sel = sameId(sel, v) ? null : v;
    msg = '';
  },
  use(v) {
    const i = find(v),
      d = ITEMS[i.k];
    if (useMed(d, i.k)) {
      take(i.k, 1, G.inv.includes(i) ? G.inv : G.stash);
      msg = 'Used ' + d.name.toLowerCase() + '.';
    }
  },
  equip(v, slot) {
    const i = find(v);
    if (i.drift && !i.tin && G.belt.length < S.slots && take('tin')) {
      i.tin = 1;
      msg = `${nameOf(i)} is on your belt, sealed in lead.`;
    }
    if (i.gun) {
      const s = +slot;
      rm(i);
      if (G.guns[s]) G.inv.push(G.guns[s]);
      G.guns[s] = i;
      G.cur = s;
      jammed = false;
    }
    if (i.suit) {
      rm(i);
      if (G.suit) G.inv.push(G.suit);
      G.suit = i;
      stats();
      while (G.belt.length > S.slots) G.inv.push(G.belt.pop());
    }
    if (i.pack) {
      rm(i);
      if (G.back) G.inv.push(G.back);
      G.back = i;
    }
    if (i.hat) {
      rm(i);
      if (G.head) G.inv.push(G.head);
      G.head = i;
    }
    if (i.k === 'dtool') {
      rm(i);
      if (G.dtool) G.inv.push(G.dtool);
      G.dtool = i;
    }
    if (i.drift || i.hide) {
      if (G.belt.length >= S.slots) {
        msg = 'No free belt slot. Better suits have more.';
        return;
      }
      rm(i);
      G.belt.push(i);
    }
  },
  off(v) {
    const i = find(v);
    if (i.gun) {
      G.guns = G.guns.map(g => (g === i ? null : g));
      if (!G.guns[G.cur]) G.cur = G.guns[1 - G.cur] ? 1 - G.cur : G.cur;
    } else if (i.pack) G.back = null;
    else if (i.hat) G.head = null;
    else if (i.k === 'dtool') G.dtool = null;
    else if (i.suit) {
      G.inv.push(...G.belt);
      G.belt = [];
      G.suit = null;
    } else G.belt = G.belt.filter(b => b !== i);
    G.inv.push(i);
  },
  ammo(v, t) {
    const g = find(v),
      c = GUNS[g.k].cal;
    if (g.mag) give('a' + c + g.am, g.mag);
    g.mag = 0;
    g.am = t;
    msg = 'Loaded type changed. Reload to fill it.';
  },
  drop(v) {
    const i = find(v);
    if (i.t === 'quest') return;
    rm(i);
    let c = corpses.find(c => c.bag && hyp(c.x - G.x, c.y - G.y) < 40);
    if (!c)
      corpses.push((c = { x: G.x, y: G.y, ang: 0, man: 1, f: G.f, inv: [], l: 400, name: 'Dropped bag', bag: 1 }));
    c.inv.push(i);
    sel = null;
  },
  strip(v) {
    const i = find(v);
    if (i.gun) {
      if (i.mag) give('a' + GUNS[i.k].cal + i.am, i.mag);
      let n = 0;
      for (const p of PK)
        if (i.parts[p] > 20 && rnd() < 0.8) {
          G.inv.push({ k: i.k, part: p, id: uid++, cond: i.parts[p] });
          n++;
        }
      give('scrap', RI(2, 5));
      if (rnd() < 0.5) give('wood', RI(1, 2));
      if (rnd() < 0.3) give('wire', 1);
      msg = `Stripped it: ${n} usable parts.`;
    } else if (i.hide) {
      give('cloth', 5);
      msg = 'Cut into strips.';
    } else if (i.pack) {
      give('cloth', PACKS[i.k].g * 5);
      give('scrap', PACKS[i.k].g * 2);
      msg = 'Cut up for cloth.';
    } else if (i.hat) {
      give('scrap', HATS[i.k].g * 2);
      give('cloth', 2);
      msg = 'Broken down for scrap.';
    } else if (i.suit) {
      give('cloth', RI(4, 8));
      give('scrap', SUITS[i.k].g * 2);
      msg = 'Cut it up for cloth.';
    } else if (i.part) {
      give('scrap', 1);
    } else if (ITEMS[i.k].t === 'ammo') {
      const n = Math.min(10, i.n),
        h = i.n - n;
      give('powder', Math.ceil(n * 0.25));
      if (rnd() < 0.7) give('scrap', 1);
      i.n = h;
      if (h > 0) {
        stats();
        return;
      }
    }
    rm(i);
    sel = null;
  },
  swap(v, pid) {
    const g = find(v),
      p = find(pid),
      old = g.parts[p.part];
    g.parts[p.part] = p.cond;
    rm(p);
    if (old > 15) G.inv.push({ k: p.k, part: p.part, id: uid++, cond: old });
    else give('scrap', 1);
    msg = `${PARTS[p.part]} fitted.`;
    sfx('click');
  },
  fix(v, k) {
    const i = find(v);
    if (!take(k)) return;
    if (i.gun) {
      for (const p of PK) if (p !== 'barrel' && i.parts[p] >= 30) i.parts[p] = Math.min(100, i.parts[p] + 35);
      msg = 'Working parts restored. Parts under 30 must be swapped, and barrels never take a kit.';
    } else {
      i.cond = Math.min(100, i.cond + 35);
      msg = 'Suit patched.';
    }
  },
  temper(v) {
    const i = find(v),
      o = G.inv.find(q => q.drift && q !== i && q.k === i.k && q.q === i.q),
      t = Object.keys(ITEMS).find(k => ITEMS[k].t === 'trophy' && count(k) >= i.q + 1);
    if (!count('fork') || !o || !t || i.q >= 3) {
      msg = 'Tempering needs a tuning fork, two matching pieces of drift and trophies.';
      return;
    }
    take(t, i.q + 1);
    rm(o);
    i.q++;
    msg = `It rings true: ${nameOf(i)}.`;
    sfx('bell');
  },
  melt(v) {
    const i = find(v);
    rm(i);
    give('wire', 6 + i.q * 8);
    {
      const k = pick(['oil', 'umech', 'ubody', 'uopt', 'antib', 'gk2']);
      give(k, k === 'antib' ? 5 : 1);
    }
    msg = 'The drift came apart into useful things.';
    sel = null;
  },
  craft(v) {
    const r = RECIPES[v];
    FULLK = 1;
    const no = Object.keys(r.need).some(k => count(k) < r.need[k]);
    if (!no) for (const k in r.need) take(k, r.need[k]);
    FULLK = 0;
    if (no) return;
    const it = madeOf(r);
    it ? G.inv.push(it) : give(r.out, r.n);
    msg = `Made ${defOf(ghostOf(r)).name.toLowerCase()}${r.n > 1 ? ' ×' + r.n : ''}.`;
    sfx('get');
  },
  stash(v) {
    const i = find(v);
    if (G.stash.includes(i)) {
      rm(i);
      i.id ? G.inv.push(i) : give(i.k, i.n);
    } else {
      rm(i);
      i.id ? G.stash.push(i) : give(i.k, i.n, G.stash);
    }
    sel = null;
  },
  sleep() {
    G.t += 480;
    if (G.t >= 1440) {
      G.t -= 1440;
      G.day++;
    }
    G.rest = 100;
    G.food = Math.max(5, G.food - 18);
    G.water = Math.max(5, G.water - 22);
    restLimbs(8);
    G.bleed = 0;
    war(14);
    msg = 'Eight hours.';
  },
  ledger() {
    view = { t: 'trade', f: G.f, role: 'trader', remote: 1 };
    sel = null;
  },
  loot(v) {
    const c = view.c,
      i = c.inv[v];
    if (!i) return;
    i.id ? G.inv.push(i) : give(i.k, i.n);
    c.inv.splice(v, 1);
    if (!c.inv.length) closePanel();
  },
  lootall() {
    const c = view.c;
    for (const i of c.inv) i.id ? G.inv.push(i) : give(i.k, i.n);
    c.inv = [];
    closePanel();
  },
  lootammo() {
    const c = view.c;
    c.inv = c.inv.filter(i => {
      if (i.gun || i.suit || i.hat || i.pack) return true;
      i.id ? G.inv.push(i) : give(i.k, i.n);
      return false;
    });
    sfx('get');
    if (!c.inv.length) closePanel();
  },
  buy(v) {
    const f = view.f,
      L = stockOf(f),
      i = L[v];
    if (!i) return;
    if (lockedAt(i, f)) {
      msg = `They keep those for people they trust. Reach ${RANKS[needOf(i)]} with ${FACTIONS[f].name}.`;
      return;
    }
    const p = priceBuy(i, f);
    if (G.cash < p) {
      msg = 'Not enough money.';
      return;
    }
    G.cash -= p;
    if (i.id) {
      G.inv.push(i);
      L.splice(v, 1);
    } else {
      const n = i.lot || 1;
      give(i.k, n);
      i.n -= n;
      if (i.n <= 0) L.splice(v, 1);
    }
    msg = 'Bought.';
  },
  sell(v, all) {
    const i = find(v),
      f = view.f;
    if (!i || ITEMS[i.k]?.t === 'quest') return;
    if (i.drift) {
      if (!G.sold && f === G.f) {
        G.sold = 1;
        msg2 = ' ' + leadOf(f) + ' wants to talk: see Tasks.';
      }
      rep(f, 2);
    }
    const p = priceSell(i, f);
    if (i.id) {
      G.cash += p;
      rm(i);
    } else {
      const n = all ? i.n : 1;
      G.cash += p * n;
      take(i.k, n);
    }
    msg = 'Sold.' + msg2;
    msg2 = '';
  },
  mode(v) {
    view.mode = v;
    sel = null;
    msg = '';
  },
  techfix(v) {
    const i = find(v),
      p = techCost(i);
    if (G.cash < p) {
      msg = 'Not enough money.';
      return;
    }
    G.cash -= p;
    if (i.gun)
      for (const q of PK) i.parts[q] = Math.max(i.parts[q], q === 'barrel' ? Math.min(90, i.parts[q] + 12) : 80);
    else techSuit(i);
    msg = 'Repaired.';
  },
  medic() {
    if (allWell()) return;
    const p = medCost();
    if (G.cash < p) {
      msg = 'Not enough money.';
      return;
    }
    G.cash -= p;
    for (const k in LIMB) G.limb[k] = { hp: LIMB[k][1], tr: 0, w: LIMB[k][1], y: 0 };
    G.bleed = 0;
    G.silt = 0;
    msg = 'Patched, flushed and lectured.';
  },
  accept(v) {
    const L = offers(view.f),
      i = L.findIndex(t => sameId(t.id, v));
    if (G.tasks.length >= 5) {
      msg = 'Five tasks at once is the limit.';
      return;
    }
    const t = L.splice(i, 1)[0];
    G.tasks.push(t);
    G.track = t.id;
    msg = 'Accepted. The arrow now points to it.';
  },
  turnin(v) {
    turnIn(G.tasks.find(t => sameId(t.id, v)));
  },
  track(v) {
    G.track = sameId(G.track, v) && !G.way ? null : +v;
    G.way = null;
  },
  quit(v) {
    G.tasks = G.tasks.filter(t => !sameId(t.id, v));
  },
  end(v) {
    G.end = v;
    G.plates = 7;
    G.inv = G.inv.filter(i => i.k !== 'plate');
    if (v === 'open') {
      for (const f of ['whel', 'surv']) rep(f, 40);
      rep('calm', -90);
    } else {
      for (const f of ['lock', 'calm']) rep(f, 40);
      rep('whel', -30);
    }
    view = { t: 'ending' };
    sfx('bell');
  },
  vol() {
    G.vol = G.vol ? 0 : 1;
  },
  title() {
    if (!view?.quit) {
      view = { t: 'quit', quit: 1 };
      return;
    }
    view = null;
    running = false;
    showTitle();
  }
};
let msg2 = '';
const needOf = i => (ITEMS[i.k]?.t === 'ammo' ? AM[i.k.at(-1)].need || 0 : view?.smith ? SMRANK[gradeOf(i)] || 0 : 0),
  lockedAt = (i, f) => !view?.e && needOf(i) > rankOf(f);
const buyRep = f => mk() * (1.25 - (G.rep[f] / 100) * 0.3) * (1 - perk('bart') * 0.03),
  priceBuy = (i, f) => Math.max(1, Math.round(valOf(i) * (i.lot || 1) * tradeM(f)[0])),
  priceSell = (i, f) =>
    ITEMS[i.k]?.fix ||
    Math.max(
      1,
      Math.floor(
        valOf(i) *
          Math.max(tradeM(f)[1], cheapS(i, f)) *
          (i.drift && ['meri', 'surv'].includes(f) ? 1.35 : 1) *
          (view?.remote ? 0.8 : 1)
      )
    );
const cheapS = (i, f) => {
  const v = ITEMS[i.k]?.val;
  return i.id || !(v < 220) || ITEMS[i.k].t === 'ammo' ? 0 : Math.min(0.86 - (0.5 * v) / 220, tradeM(f)[0] * 0.8);
}; // small things sell for most of what they are worth
const techCost = i =>
    Math.round(
      (1 - homeCut(view?.f)) * 40 +
        (i.gun ? (GUNS[i.k].val * (100 - mechAvg(i))) / 100 : (defOf(i).val * techLoss(i)) / 100) *
          0.55 *
          (1 - homeCut(view?.f))
    ),
  medCost = () =>
    Math.round(
      (1 - homeCut(view?.f)) *
        medNew(view?.f) *
        mk() *
        (30 +
          Object.keys(LIMB).reduce((a, k) => a + LIMB[k][1] * 2 - G.limb[k].hp - (G.limb[k].w || 0), 0) * 1.6 +
          G.silt * 2)
    );
const clockMin = () => G.day * 1440 + G.t,
  stockAt = f => {
    const v = G.stockDay[f];
    return v === undefined ? -1e9 : v < 1440 ? v * 1440 : v;
  },
  staleAt = f => !G.stock[f] || clockMin() - stockAt(f) >= 1440; // new goods 24 hours after the last lot; old saves kept the day instead
const allWell = () =>
  !(G.bleed > 0) &&
  G.silt < 1 &&
  !(G.ps < 90) &&
  Object.keys(LIMB).every(k => {
    const l = G.limb[k],
      m = LIMB[k][1];
    return l.hp >= m - 0.5 && (l.w ?? m) >= m - 0.5;
  }); // nothing left to charge you for
function stockOf(f) {
  if (!staleAt(f)) return G.stock[f];
  G.stockDay[f] = clockMin();
  const L = (G.stock[f] = []),
    hi = G.rep[f] > 25 ? 1 : 0,
    add = (k, n, lot = 1) => L.push({ k, n: n * lot, lot });
  add('bandage', RI(4, 8));
  add('kit', RI(1, 4));
  add('water', 6);
  add('bread', 5);
  add('stew', RI(1, 4));
  add('coffee', 2);
  add('chalk', 6, 5);
  add('flush', 2);
  if (hi) add('trauma', 1);
  const cal = new Set([...FGUNS[f], ...(ARMS[f] || []).flat()].map(g => GUNS[g].cal).concat('38', '9'));
  for (const c of cal) {
    const big = ['30', '556', '308'].includes(c);
    add('a' + c + 's', big ? RI(1, 3) : RI(5, 8), 10);
    add('a' + c + 'o', big ? 2 : 5, 10);
    if (!big || rnd() < 0.5) add('a' + c + 'h', 1, 10);
  }
  {
    const L_ = [...cal].sort(() => rnd() - 0.5).slice(0, 2);
    for (const c of L_)
      for (const [t, n] of [
        ['m', RI(1, 2)],
        ['t', 1]
      ])
        L.push({ k: 'a' + c + t, n: n * 5, lot: 5 });
  }
  add('tin', 2);
  add('knife', 1);
  add('whet', 1);
  if (rnd() < 0.6) add('amk', 1);
  if (rnd() < 0.7) add('axe', 1);
  add('matches', 2);
  add('batt', RI(2, 4));
  add('sound1', 1);
  add('scrap', 3, 5);
  add('cloth', 3, 5);
  add('wood', 3, 5);
  add('oil', 3);
  add('wire', 2, 5);
  add('gk1', 2);
  add('sk1', 1);
  if (f === 'surv') {
    add('fork', 1);
    add('sound2', 1);
  }
  if (f === 'whel') {
    add('umech', 1);
    add('ubody', 1);
    add('uarm', 1);
  }
  if (f === 'meri' && hi) {
    add('uopt', 1);
  }
  {
    const T1 = [...new Set([...FGUNS[f], ...ARMS[f][0], 'tender'])].filter(k => GUNS[k].g === 1);
    for (let i = 0; i < 2; i++) L.push(newGun(T1.splice(RI(0, T1.length - 1), 1)[0] || 'tender', 50, 72));
  }
  L.push(newPack('satchel'));
  if (hi && rnd() < 0.4) L.push(newPack('ruck'));
  L.push(
    newHat(pick(['cap', 'oilhood', 'hardhat']), R(50, 85)),
    newSuit(pick(['coat', 'coat', 'apron', 'quilt', 'turnout', 'steve', 'slick']), R(45, 75))
  ); // the good things are at the smith's
  return L;
}

/* ---------- drawing the panels ---------- */
const btn = (a, l, v = '', x = '', dis = 0, c = '') =>
  `<button data-a="${a}" data-v="${v}" data-x="${x}" ${dis ? 'disabled' : ''} class="${c}">${l}</button>`;
const bar = (v, m = 100, c = '') => `<i class="bar ${c}"><b style="width:${clamp((v / m) * 100, 0, 100)}%"></b></i>`;
const ICON = {
  gun: 'M2 9h15l2-2h3v4h-6l-1 2h-3l-2 5H6l2-5H2z',
  suit: 'M8 3l4 2 4-2 5 4-2 4-2-1v11H7V10l-2 1-2-4z',
  drift: 'M12 2l7 9-7 11-7-11z',
  part: 'M12 4l2 3 4-1 1 4 3 2-3 2-1 4-4-1-2 3-2-3-4 1-1-4-3-2 3-2 1-4 4 1zM12 9a3 3 0 100 6 3 3 0 000-6z',
  med: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  food: 'M6 6h12v14H6zM8 3h8v2H8z',
  ammo: 'M6 21V9l2-5 2 5v12zM14 21V9l2-5 2 5v12z',
  mat: 'M4 8l8-5 8 5v9l-8 5-8-5z',
  trophy: 'M4 20C5 9 11 4 20 4c-3 3-3 9-7 12-3 3-6 2-9 4z',
  tool: 'M15 3a6 6 0 00-5 8L3 18l3 3 7-7a6 6 0 008-7l-4 4-3-3 4-4z',
  gear: 'M7 7V4h10v3h3v13H4V7zM9 7h6V6H9z'
};
let icon = i => {
  const t = i.gun ? 'gun' : i.suit ? 'suit' : i.drift ? 'drift' : i.part ? 'part' : ITEMS[i.k].t;
  return `<svg viewBox="0 0 24 24" class="ic ${t}"${i.drift ? ` style="color:${['#8fd4c6', '#e8c063', '#e58a6c', '#d9a6ff'][i.q]}"` : ''}><path d="${ICON[t] || (t === 'sound' ? ICON.gear : ['gk', 'sk', 'bk', 'up'].includes(t) ? ICON.tool : ICON.gear)}"/></svg>`;
};
const condC = v => (v >= 70 ? 'ok' : v >= 40 ? 'mid' : 'bad');
const fxs = i =>
  Object.entries(defOf(i).fx)
    .map(([k, v]) => {
      const good = v > 0 !== ['thirst', 'hunger'].includes(k),
        n = good ? v * (1 + i.q * 0.6) : v;
      return `<span class="${good ? 'ok' : 'bad'}">${FXN[k]} ${n > 0 ? '+' : ''}${+n.toFixed(2)}</span>`;
    })
    .join(', ');
let brief = i =>
  i.hide
    ? fxs(i)
    : i.k === 'whet'
      ? `${Math.max(1, Math.round((i.cond ?? 100) / 14.28))} of 7 uses left`
      : i.k === 'matches'
        ? `${Math.max(1, Math.round((i.cond ?? 100) / 12.5))} of 8 left`
        : i.pack
          ? `+${PACKS[i.k].carry} kg, +${PACKS[i.k].rows} rows`
          : i.hat
            ? `${Math.round(i.cond)}%`
            : i.gun
              ? `${Math.round(mechAvg(i))}% action, ${i.parts.barrel}% barrel`
              : i.suit
                ? `${Math.round(i.cond)}%`
                : i.part
                  ? `<span class="${condC(i.cond)}">${i.cond}%</span>`
                  : i.drift
                    ? fxs(i)
                    : ITEMS[i.k].cond
                      ? Math.round(i.cond ?? 100) + '%'
                      : '';
function row(i, act = 'sel', right = '') {
  const v = i.id || i.k;
  return `<button class="it ${sameId(sel, v) ? 'on' : ''}" data-a="${act}" data-v="${v}">${icon(i)}<span><b>${nameOf(i)}${i.n > 1 ? ' ×' + i.n : ''}</b><small>${brief(i)}</small></span><em>${right || kgOf(i).toFixed(1) + ' kg'}</em></button>`;
}
function detail(i) {
  const v = i.id || i.k,
    D = defOf(i),
    on = G.guns.includes(i) || G.suit === i || G.head === i || G.back === i || G.dtool === i || G.belt.includes(i),
    inStash = G.stash.includes(i);
  let h = '';
  if (isBlade(i.k)) h += `<p><b>${bladeNote(i.k)}</b></p>`;
  if (i.gun) {
    h +=
      `<p>${CAL[D.cal]}, ${Math.round(dmgOf(i))}${D.pel ? ' ×' + D.pel : ''} damage, magazine ${magOf(i)}, takes gun repair kit ${ROMAN[D.g]}${D.g < 4 ? ' or better' : ''}.${D.qt ? ' Quiet: few will hear it.' : ''}${attLine(i)} Jam chance ${(jamOf(i) * 100).toFixed(1)}% a shot. Average condition ${gunAvg(i)}%.</p>${upLine(i)}<div class="parts">` +
      PK.map(p => {
        const best = G.inv
          .filter(q => q.part === p && q.k === i.k && q.cond > i.parts[p])
          .sort((a, b) => b.cond - a.cond)[0];
        return `<div><span>${PARTS[p]}</span>${bar(i.parts[p], 100, condC(i.parts[p]))}<small>${i.parts[p]}%</small>${best ? btn('swap', 'Fit ' + best.cond + '%', v, best.id) : ''}${canMend(i, p) && kitFor(i) ? btn('mend', 'Repair to ' + Math.min(100, i.parts[p] + 35) + '%', v, p) : p === 'barrel' && i.parts[p] < 80 && count('bk') ? btn('rebar', 'Barrel kit, to ' + Math.min(80, i.parts[p] + 20) + '%', v) : ''}</div>`;
      }).join('') +
      '</div><div class="acts">';
    h += on ? btn('off', 'Unequip', v) : btn('equip', 'Slot 1', v, 0) + btn('equip', 'Slot 2', v, 1);
    h += attBtns(i);
    for (const t of AMK)
      if (t !== i.am && count('a' + D.cal + t)) h += btn('ammo', 'Load ' + AM[t].n.toLowerCase(), v, t);
    if (kitFor(i)) h += `<small>${nameOf(kitFor(i))}: ${charges(kitFor(i))} of 4 charges.</small>`;
  } else if (i.suit) {
    h +=
      `<p>Condition ${Math.round(i.cond)}%. Carry +${Math.round(D.carry + i.up.har * 5)} kg, ${D.belt} belt slot${D.belt > 1 ? 's' : ''}.</p>${upLine(i)}${poolBars(i)}<div class="acts">` +
      (on ? btn('off', 'Take off', v) : btn('equip', 'Equip', v)) +
      suitBtns(i);
  } else if (i.hide) {
    h +=
      `<p>${D.d}</p><p>${fxs(i)}</p><div class="acts">` +
      (on ? btn('off', 'Take off belt', v) : btn('equip', 'Put on belt', v));
  } else if (i.pack) {
    h +=
      `<p>${D.d} Carries ${D.carry} kg more and adds ${D.rows} rows to your pack.</p><div class="acts">` +
      (on ? btn('off', 'Take off', v) : btn('equip', 'Equip', v));
  } else if (i.hat) {
    h +=
      `<p>${D.d} Condition ${Math.round(i.cond)}%.</p>${upLine(i)}${bar(i.cond, 100, condC(i.cond))}<div class="acts">` +
      (on ? btn('off', 'Take off', v) : btn('equip', 'Equip', v));
    if (D.g <= 2 && count('sk1')) h += btn('fix', 'Sewing kit', v, 'sk1', i.cond >= 100);
    if (count('sk2')) h += btn('fix', 'Plate kit', v, 'sk2', i.cond >= 100);
  } else if (i.drift) {
    h +=
      `<p>${D.d}</p><p>${fxs(i)}</p>${i.tin ? `<p>Sealed in lead: it leaks nothing.${on ? '' : ' It works once it is on your belt.'}</p>` : '<p class="bad">Not in a lead tin: it leaks silt into you, in your pack or on your belt.</p>'}<div class="acts">${i.tin ? btn('tinout', 'Take out of tin', v) : btn('tinin', 'Put in tin', v, '', !count('tin'))}` +
      (on ? btn('off', 'Take off belt', v) : btn('equip', 'Put on belt', v));
    if (!on && atBench()) h += btn('temper', 'Temper', v) + btn('melt', 'Break down', v);
    else if (!on) h += '<small>Temper drift at a bench or with a technician.</small>';
  } else if (i.part) h += `<p>Fits the ${GUNS[i.k].name}. Select that gun to fit it.</p><div class="acts">`;
  else
    h +=
      `<p>${D.d}</p><div class="acts">` +
      (['med', 'food'].includes(D.t) ? btn('use', 'Use', v) : '') +
      kitJobs(i) +
      (i.k === 'cell' ? btn('cell', 'Fit to your suit', v, '', !(G.suit?.bat < 99)) : '') +
      sharpen(i);
  if (!on) {
    if (i.gun || i.suit || i.hat || i.pack || i.hide || i.part || ITEMS[i.k]?.t === 'ammo')
      h +=
        ITEMS[i.k]?.t === 'ammo'
          ? btn(
              'strip',
              smithKit()
                ? `Break 10 for powder (kit: ${Math.round(smithKit().cond)} left)`
                : 'Break down: needs an ammo smithing kit',
              v,
              '',
              !smithKit()
            )
          : stripBtn(i, v);
    if (isHome()) h += btn('stash', inStash ? 'Take out' : 'Put in crate', v);
    if (!inStash && i.k !== 'plate') h += btn('drop', 'Drop', v, '', 0, 'bad');
  }
  return `<div class="det">${h}</div></div>`;
}
const list = (L, f = i => row(i)) => L.map(i => f(i) + (sameId(sel, i.id || i.k) ? detail(i) : '')).join('');
// rounds go by caliber, lightest first, and from the weakest load to the best inside each one
const CALUP = ['38', '9', '12', '30', '556', '308'],
  ammoRank = i => CALUP.indexOf(String(ITEMS[i.k].cal)) * AMK.length + AMK.indexOf(i.k.at(-1));
const ORDER = i =>
  i.gun
    ? 0
    : i.suit || i.hat || i.pack
      ? 1
      : i.drift
        ? 2
        : [
            'ammo',
            'med',
            'food',
            'gear',
            'sound',
            'gk',
            'sk',
            'bk',
            'up',
            'tool',
            'rare',
            'trophy',
            'mat',
            'quest'
          ].indexOf(ITEMS[i.k]?.t) +
          3 +
          (i.part ? 9.5 : 0) +
          (ITEMS[i.k]?.t === 'ammo' ? ammoRank(i) / 100 : 0);
const sorted = L => [...L].sort((a, b) => ORDER(a) - ORDER(b) || nameOf(a).localeCompare(nameOf(b)));
const need = n =>
  Object.entries(n)
    .map(([k, v]) => `<span class="${count(k) >= v ? 'ok' : 'bad'}">${ITEMS[k].name} ${count(k)}/${v}</span>`)
    .join(', ');
const TABS = { pack: 'Pack', body: 'Body', make: 'Make', map: 'Map', jobs: 'Tasks', folk: 'Factions', help: 'Guide' };
const PAGE = {
  pack() {
    return `<p class="sum">${money(G.cash)}<span class="${S.kg > S.carry ? 'bad' : ''}">${S.kg.toFixed(1)} of ${S.carry.toFixed(0)} kg</span></p>${S.loose ? `<p class="bad">${S.loose} loose drift is leaking silt into you. Carry a lead tin for each.</p>` : ''}<h3>On you</h3>${list([...G.guns.filter(Boolean), G.suit, ...G.belt].filter(Boolean))}<h3>In the pack</h3>${list(sorted(G.inv)) || '<p>Empty.</p>'}`;
  },
  body() {
    return `<h3>Limbs</h3><div class="parts">${Object.keys(LIMB).map(limbRow).join('')}</div><p>Bandages heal the ${INJ} layer. Above 50 it slowly fades back to 50, so while a part is at 70 or more, take ibuprofen or antibiotics. One dose makes every part at 70 or more ${SND} again.</p><h3>Condition</h3><div class="parts">${[
      ['Food', G.food],
      ['Water', G.water],
      ['Rest', G.rest]
    ]
      .map(([l, v]) => `<div><span>${l}</span>${bar(v, 100, condC(v))}<small>${Math.round(v)}</small></div>`)
      .join(
        ''
      )}<div><span>Silt</span>${bar(G.silt, 100, 'bad')}<small>${Math.round(G.silt)}</small></div><div><span>Bleeding</span>${bar(G.bleed, 6, 'bad')}<small>${G.bleed > 0.1 ? 'yes' : 'no'}</small></div></div><h3>Protection</h3><p>Armor ${S.armor.toFixed(0)}, snag resist ${S.env.toFixed(0)}, speed ${S.speed >= 0 ? '+' : ''}${S.speed.toFixed(0)}%, quiet ${S.stealth.toFixed(0)}.</p><h3>Medicine and food</h3>${list(sorted(G.inv.filter(i => ['med', 'food'].includes(ITEMS[i.k]?.t)))) || '<p>None.</p>'}`;
  },
  make() {
    const at = atBench();
    return `<p>${at ? 'You can use this bench.' : 'Simple things can be made anywhere. The rest needs a technician or the workbench in a building of your own. Faction leaders sell those.'}</p><h3>Recipes</h3>${RECIPES.map(
      (r, i) => {
        const t = r.tool && !hasTool(r.tool),
          st = r.st ? !isHome() : r.tool && !at,
          no = Object.keys(r.need).some(k => count(k) < r.need[k]);
        const tr = TIER[r.tool];
        return {
          h: `<div class="rec ra"${tr ? ` style="border-left:4px solid ${tr.c}"` : ''}><b>${art(ghostOf(r), 'ric')}${defOf(ghostOf(r)).name}${r.n > 1 ? ' ×' + r.n : ''}</b><small>${need(r.need)}${t ? `, <span class="bad">${tr.n} tools</span>` : ''}${st ? `, <span class="bad">${r.st ? 'stove' : 'bench'}</span>` : ''}</small>${btn('craft', 'Make', i, '', t || st || no)}</div>`,
          o: r.tool * 4 + (t || st) * 2 + no
        };
      }
    )
      .sort((a, b) => a.o - b.o)
      .map(q => q.h)
      .join('')}`;
  },
  map() {
    return `<canvas id="mapc"></canvas><p class="key">${FK.map(f => `<span><i style="background:${FACTIONS[f].col}"></i>${FACTIONS[f].name}</span>`).join('')}</p><p>Colors show who holds each block. Territory changes on its own as factions fight.</p>`;
  },
  jobs() {
    const s = storyNow();
    return `<h3>${STORY[s][0]}</h3><p>${STORY[s][1]}</p>${G.track && G.tasks.some(t => t.id === G.track) ? btn('track', 'Point the arrow at this', G.track) : ''}<h3>Jobs taken</h3>${G.tasks.map(t => `<div class="rec${t.t === 'fetch' ? ' claimed' : ''}"><b>${t.name}</b><small>${t.info ? t.info + ' ' : ''}For ${FACTIONS[t.f].name}. Pays ${money(t.pay)}. ${t.ok || canTurn(t, t.f) ? '<span class="ok">Return to their trader or job board.</span>' : t.t === 'fetch' ? `<b>You have ${haveOf(t)}</b>` : t.got + ' of ' + t.need}</small><div class="acts">${t.t === 'fetch' ? '' : btn('track', G.track === t.id ? 'Tracking' : 'Track', t.id)}${btn('quit', 'Abandon', t.id, '', 0, 'bad')}</div></div>`).join('') || '<p>None. Every base that will let you in has a job board.</p>'}`;
  },
  folk() {
    return (
      FK.map(f => {
        const F = FACTIONS[f],
          r = Math.round(G.rep[f]);
        return `<div class="fac">${emblem(f, 'emb side')}<h3>${F.name}</h3><small>${seatOf_(f)} <b class="${r < -30 || G.feud?.[f] > 0 ? 'bad' : r > 25 ? 'ok' : ''}">${G.feud?.[f] > 0 ? 'Out for your blood' : f === G.f ? 'Yours' : r < -30 ? 'Hostile' : r > 25 ? 'Friendly' : 'Wary'} (${r})</b></small><p>${F.lore}</p></div>`;
      }).join('') +
      '<h3>Outcasts</h3>' +
      OUT.map(f => {
        const F = FACTIONS[f];
        return `<div class="fac">${emblem(f, 'emb side')}<h3>${F.name}</h3><small>${F.hq}. Led by ${F.lead}. <b class="bad">Hostile to everyone</b></small><p>${F.lore}</p></div>`;
      }).join('')
    );
  },
  help() {
    return `<h3>Controls</h3><p>One thumb moves, anywhere on that side of the screen; push further to run. Your other hand taps <b>Fire</b> and <b>Reload</b>. Aim locks to the nearest enemy in view. Tap an enemy to prefer them, or drag from Fire to aim by hand. Mouse, keyboard and controller controls are in Settings, under Controls.</p><h3>Light</h3><p>After dark, enemies spot you from twice as far while your lamp is on. Walls block light, so a glow around a corner means a fire, a lamp or a patrol.</p><h3>Staying alive</h3><p>Every eight to ten minutes the river surges. Sirens give you 45 seconds to get inside any walled building. After each Turn the snags move, new drift appears and stashes refill.</p><p>Found guns are worn out. Take spares apart, fit the best parts, then use a kit on what is left, one charge for each part. The barrel sets damage and the other four parts set jams.</p><p>Drift hides until a sounder is close enough. Carry one lead tin per piece. Two matching pieces, a tuning fork and trophies temper it into something stronger.</p><h3>Snags</h3>${Object.values(
      SNAGS
    )
      .map(s => `<p><b>${s.name}.</b> ${kx(s.text)}</p>`)
      .join('')}<h3>Things that live here</h3>${Object.keys(BEASTS)
      .map(k => `<p><b>${BEASTS[k].name}.</b> ${BEASTLORE[k]}</p>`)
      .join(
        ''
      )}<div class="acts">${btn('tut', 'Open the tutorial')}</div><div class="acts">${btn('vol', G.vol ? 'Sound is on' : 'Sound is off')}${btn('title', 'Quit to title')}</div>`;
  }
};
const VIEW = {
  loot() {
    return `<h2>${view.c.name}</h2><div class="acts">${btn('lootall', 'Take all')}${view.c.inv.some(i => i.gun || i.suit) ? btn('lootammo', 'Leave guns and suits') : ''}</div>${view.c.inv.map((i, n) => `<button class="it" data-a="loot" data-v="${n}">${icon(i)}<span><b>${nameOf(i)}${i.n > 1 ? ' ×' + i.n : ''}</b><small>${brief(i)}</small></span><em>${kgOf(i).toFixed(1)} kg</em></button>`).join('')}`;
  },
  trade() {
    const f = view.f,
      m = view.mode || 'jobs',
      F = FACTIONS[f],
      M = view.remote ? { buy: 'Buy', sell: 'Sell' } : { jobs: 'Jobs', buy: 'Buy', sell: 'Sell' };
    const mm = M[m] ? m : 'buy';
    return (
      `<h2>${F.name}</h2><p class="sum">${money(G.cash)}<span>Standing ${Math.round(G.rep[f])}</span></p><div class="seg">${Object.keys(
        M
      )
        .map(k => btn('mode', M[k], k, '', 0, mm === k ? 'on' : ''))
        .join('')}</div>` +
      (mm === 'jobs'
        ? jobsTab(f) + ''
        : mm === 'buy'
          ? stockOf(f)
              .map(
                (i, n) =>
                  `<button class="it" data-a="buy" data-v="${n}">${icon(i)}<span><b>${nameOf(i)}${i.lot > 1 ? ' ×' + i.lot : ''}</b><small>${brief(i) || defOf(i).d}</small></span><em>${money(priceBuy(i, f))}</em></button>`
              )
              .join('')
          : sorted(G.inv)
              .filter(i => ITEMS[i.k]?.t !== 'quest')
              .map(
                i =>
                  `<div class="two">${row(i, 'sell', money(priceSell(i, f)))}${i.n > 1 ? `<button data-a="sell" data-v="${i.k}" data-x="1">All</button>` : ''}</div>`
              )
              .join('') || '<p>Nothing to sell.</p>')
    );
  },
  tech() {
    const L = [...G.guns, G.suit, G.head].filter(Boolean).filter(i => (i.gun ? mechAvg(i) < 79 : techLoss(i) > 1)),
      U = [...G.guns, G.suit, G.head].filter(Boolean);
    return `<h2>${FACTIONS[view.f].name}: technician</h2>${purse()}<p>You can use the bench here for recipes and drift.</p><div class="acts">${btn('tab', 'Use the bench', 'make')}</div><h3>Upgrades</h3><div class="ups">${U.map(i => `<button data-a="tree" data-v="${i.id}"><span class="ua">${art(i)}</span><b>${nameOf(i)}</b><small>${Object.keys(i.tree || {}).length} of ${i.hat ? 4 : 9} fitted</small></button>`).join('') || '<p>Wear or carry something first.</p>'}</div><h3>Pay for repairs</h3>${L.map(i => `<div class="rec"><b>${nameOf(i)}</b><small>${brief(i)}</small>${payBtn('techfix', money(techCost(i)), i.id, techCost(i))}</div>`).join('') || '<p>What you are carrying is in good order.</p>'}<h3>Your drift</h3>${list(G.inv.filter(i => i.drift)) || '<p>None in the pack.</p>'}`;
  },
  medic() {
    return `<h2>${FACTIONS[view.f].name}: medic</h2><p>Full treatment covers wounds, bleeding and silt.${medNew(view.f) < 1 ? ' <span class="ok">New people pay 40% less, until they make Regular.</span>' : ''}</p><div class="acts">${allWell() ? btn('medic', 'You are in perfect health', '', '', 1) : btn('medic', 'Treat everything, ' + money(medCost()), '', '', G.cash < medCost())}</div>${allWell() ? '' : short(medCost())}`;
  },
  wheel() {
    return `<h2>The wheelhouse</h2>${G.end ? '<p>The door is open. The needle on the big gauge has stopped where you left it.</p>' : G.plates === 7 ? `<p>The three plates seat with a click, and the old gear train wakes. Two levers. The night operator has kept them polished.</p><p>If you open the gates, the river moves again. The snags drain out with it, and so does whatever has been answering the Becalmed.</p><p>If you lock them, the Stand holds: no worse, no better, contained for good.</p><div class="acts">${btn('end', 'Open the gates', 'open')}${btn('end', 'Lock them', 'hold')}</div>` : `<p>Three empty slots, each the shape of a brass plate. You have ${[0, 1, 2].filter(haveP).length} of 3.</p>`}`;
  },
  ending() {
    return `<h2>${G.end === 'open' ? 'The river goes out' : 'The river stays'}</h2><p>${G.end === 'open' ? 'It takes a full minute for the sound to reach you: water, moving. On River Street every clock starts at once. In South Troy a wheel sixty feet across shivers and turns a quarter inch. At Oakwood, nobody speaks for a long time.' : 'The gate locks drop, one after another, and the needle settles. The Lockkeepers write down the time. Up at Oakwood someone laughs at something only they can hear. The sirens will sound again tomorrow, and somebody will be here to answer them.'}</p><p>You finished with ${G.kills} kills and ${G.done} jobs in ${G.day} days. The city stays open if you want to keep going.</p><div class="acts">${btn('close', 'Keep going')}</div>`;
  }
};
function render() {
  const p = $('#panel'),
    b = $('#pb'),
    top = b.scrollTop,
    stop = $('.sheet')?.scrollTop || 0;
  stats();
  REG = [];
  $('#tabs').innerHTML = Object.keys(TABS)
    .map(k => btn('tab', TABS[k], k, '', 0, !view && tab === k ? 'on' : ''))
    .join('');
  b.innerHTML = (msg ? `<p class="msg" role="status">${msg}</p>` : '') + (view ? VIEW[view.t]() : PAGE[tab]());
  p.classList.toggle('loot', view?.t === 'loot');
  p.hidden = false;
  fillRoom(); // the page takes its real size here, before anything measures where things are
  b.scrollTop = top;
  const sh = $('.sheet');
  if (sh) sh.scrollTop = stop;
  if (!view && tab === 'map') drawMap();
  $('#tabs .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function openPanel(v, t) {
  if (!G || G.dead) return;
  running = false;
  if (using) stopUse();
  inp.fire = 0;
  inp.mx = inp.my = 0;
  L_ = null;
  runOn = false;
  view = v || null;
  if (t) tab = t;
  sel = null;
  shopSel = null;
  filt = 'all';
  msg = '';
  render();
  $('#pb').scrollTop = 0;
  document.body.className = 'paused';
}
function closePanel() {
  $('#panel').hidden = true;
  view = null;
  if (!G.dead) {
    running = true;
    document.body.className = 'play' + (stance ? ' stance' : '');
  }
  stats();
}
let drawMap = () => {};
function doUse() {
  const o = interact();
  if (!o) return;
  if (o.t === 'talk') {
    if (o.e.role === 'trader')
      for (const t of G.tasks)
        if (t.t === 'run' && t.k === o.e.f) {
          t.got = 1;
          t.ok = 1;
        }
    openPanel({
      t: { trader: 'trade', tech: 'tech', medic: 'medic', smith: 'smith' }[o.e.role],
      f: o.e.f,
      role: o.e.role
    });
    if (o.e.role === 'trader') {
      const n = G.tasks.filter(t => t.t === 'run' && t.k === o.e.f && t.ok).length;
      if (n) {
        msg = 'Letter delivered. Collect your pay where you took the job.';
        render();
      }
    }
  }
  if (o.t === 'loot') {
    const c = o.c;
    if (c.cash) {
      G.cash += Math.round(c.cash);
      note('Found ' + money(c.cash) + '.');
      c.cash = 0;
    }
    if (c.skin) {
      const k = G.inv.filter(i => i.k === 'knife').sort((a, b) => b.cond - a.cond)[0],
        q = k ? 0.45 + k.cond / 200 : 0.3;
      if (k) {
        k.cond -= 5;
        if (k.cond <= 0) {
          rm(k);
          note('Your knife finally snapped.');
        }
      }
      const got = [];
      if (rnd() < q) {
        give(c.skin);
        got.push(ITEMS[c.skin].name);
      }
      if (c.k !== 'fitter') {
        const n = c.k === 'mule' ? 4 : 1;
        give('meat', n);
        got.push('river meat');
      } else {
        give('cloth', 4);
        got.push('cloth');
      }
      note('Took ' + got.join(' and ') + '.');
      c.skin = null;
      sfx('get');
    }
    if (c.inv.length) openPanel({ t: 'loot', c });
  }
  if (o.t === 'chest') {
    const c = o.c;
    if (c.plate !== undefined) {
      G.used[c.id] = 1;
      if (!haveP(c.plate)) {
        G.plates |= 1 << c.plate;
        give('plate');
        note('Gauge plate recovered.', 5);
        if (c.own !== G.f) {
          rep(c.own, -22);
          for (const e of ents) if (e.f === c.own && G.rep[c.own] < 10) e.mad = 40;
        }
      }
    } else {
      G.used[c.id] = 1;
      const inv = [],
        n = RI(3, 5) + lucky(0.1);
      for (let i = 0; i < n; i++) {
        const [k, a, b] = pick([
          ['scrap', 2, 8],
          ['cloth', 3, 8],
          ['wood', 2, 6],
          ['powder', 3, 10],
          ['wire', 1, 5],
          ['oil', 1, 1],
          ['bandage', 1, 3],
          ['kit', 1, 1],
          ['aspirin', 1, 4],
          ['alcohol', 2, 5],
          ['perox', 2, 6],
          ['stew', 1, 2],
          ['water', 1, 2],
          ['a38s', 6, 18],
          ['a9s', 8, 24],
          ['a12s', 4, 10],
          ['a30s', 4, 10],
          ['a556s', 6, 18],
          ['a308s', 3, 8],
          ['tin', 1, 1],
          ['coffee', 1, 1],
          ['flush', 1, 1],
          ['gk1', 1, 1],
          ['sk1', 1, 1]
        ]);
        give(k, scavN(RI(a, b)), inv);
      }
      if (rnd() < 0.2) give('matches', 1, inv);
      if (rnd() < 0.15) give('batt', 1, inv);
      if (rnd() < 0.22)
        inv.push(
          newGun(
            pick([
              'tender',
              'kestrel',
              'stoop',
              'pepper',
              'mender',
              'rowhouse',
              'heddle',
              'puddler',
              'cadet',
              'taconic',
              'shuttle',
              'sexton',
              'drayman',
              'trolley',
              'laureate'
            ]),
            25 + perk('scav') * 2,
            70 + perk('scav') * 2
          )
        );
      if (rnd() < 0.06) give('oil', 2, inv);
      luckBag(inv);
      openPanel({ t: 'loot', c: { name: 'Stash', inv } });
      const ch = view.c;
      corpses.push(Object.assign(ch, { x: c.x, y: c.y, ang: 0, man: 1, f: 'pick', l: 300, bag: 1 }));
    }
  }
  if (o.t === 'drift') {
    const k = o.s.dr;
    o.s.dr = null;
    const nd = newDrift(k, o.s.dq || 0);
    G.inv.push(nd);
    stats();
    note(`Picked up ${nameOf(nd)}.${S.loose ? ' Put it in a lead tin, or it leaks silt.' : ''}`, 4);
    sfx('bell');
  }
  if (o.t === 'mark') {
    openMark(o.m);
    return;
  }
  if (o.t === 'wheel') openPanel({ t: 'wheel' });
  stats();
}
/* onDeath lives in vital.js */

/* ---------- heads-up display ---------- */
let hudT = 0,
  pingT = 0;
const PUT = {},
  put = (q, v) => {
    if (PUT[q] !== v) {
      PUT[q] = v;
      $(q).textContent = v;
    }
  }; // only touch the page when something changed
const cls = (s, v) => {
    const e = $(s);
    if (e.className !== v) e.className = v;
  },
  wid = (e, v) => {
    v = Math.round(v * 2) / 2;
    if (e.w_ !== v) {
      e.w_ = v;
      e.style.width = v + '%';
    }
  }; // the page is only touched when something changed
function hud() {
  const now = performance.now();
  if (now - hudT < 110) return;
  hudT = now;
  notes = notes.filter(n => n.e > now);
  {
    const nh = notes.map(n => `<p${n.q ? ' class="q"' : ''}>${esc(n.t)}</p>`).join('');
    if (nh !== hud.n) {
      hud.n = nh;
      $('#notes').innerHTML = nh;
    }
  }
  const sig =
    Object.keys(LIMB)
      .map(k => (isWhite(k) ? 'w' : 'y') + pcOf(partPc(k)))
      .join() +
    Math.round(psOf()) +
    (G.look?.fem ? 'f' : 'm');
  if (sig !== hud.s) {
    hud.s = sig;
    $('#fig').innerHTML = figure(1);
  }
  put('#purse', money(G.cash));
  put('#worst', `P/S ${pcOf(psOf() / 100)}%`);
  const qs = G.quick.map(k => k + count(k)).join();
  if (qs !== hud.q) {
    hud.q = qs;
    $('#quick').innerHTML = G.quick
      .map(
        (k, n) =>
          `<button data-q="${n}" aria-label="${k ? ITEMS[k].name + ', ' + count(k) : 'Empty quick slot'}" class="${k && !count(k) ? 'out' : ''}">${k ? art({ k }) + `<u>${count(k)}</u>` : '<em class="plus">+</em>'}</button>`
      )
      .join('');
  }
  cls('#lamp', 'ib' + (G.lamp ? ' on' : '') + (G.torch <= 10 ? ' bad' : G.torch <= 25 ? ' low' : ''));
  const sup = G.tasks.filter(t => t.t === 'fetch'),
    tk = G.tasks.find(t => t.id === G.track && t.t !== 'fetch');
  put(
    '#goal',
    G.hint && !tk && !sup.length
      ? 'Take a job: board or map'
      : !tk && sup.length
        ? sup.map(haveOf).join(', ')
        : tk
          ? tk.name +
            (tk.ok
              ? ': collect pay'
              : tk.need > 1
                ? tk.t === 'fetch'
                  ? ': ' + haveOf(tk)
                  : ` (${tk.got}/${tk.need})`
                : '')
          : STORY[storyNow()][0]
  );
  wid($('#h-st').firstChild, clamp(G.stam, 0, 100));
  const g = gun();
  put(
    '#ammo',
    g
      ? reload > 0 && !RL?.one
        ? 'Reloading'
        : jammed
          ? 'Jammed'
          : g.mag + ' / ' + count('a' + GUNS[g.k].cal + g.am)
      : 'No gun'
  );
  put('#gun', g ? GUNS[g.k].name + ' ' + ROMAN[GUNS[g.k].g] + ', ' + gunAvg(g) + '%' : '');
  if (hud.gt !== g?.k) {
    hud.gt = g?.k;
    $('#gun').style.color = g ? tierCol(GUNS[g.k].g) : '';
  }
  cls('#ammo', g && (jammed || g.mag <= magOf(g) * 0.25) ? 'bad' : '');
  const st = [];
  if (G.bleed > 0.2) st.push('Bleeding');
  if (G.food < 25) st.push('Hungry');
  if (G.water < 25) st.push('Thirsty');
  if (G.rest < 20) st.push('Tired');
  if (S.kg > S.carry) st.push('Overloaded');
  else if (S.crowd) st.push('Out of pack space');
  put('#hst', st.join(', '));
  const h = Math.floor(G.t / 60),
    mi = Math.floor(G.t % 60);
  put('#clock', `Day ${G.day}, ${h % 12 || 12}:${String(mi).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`);
  put(
    '#turn',
    G.turn === 2
      ? 'The Turn'
      : G.turn === 1
        ? `Turn in ${Math.ceil(G.nextTurn)}s${sheltered(G.x, G.y) ? ', sheltered' : ', find walls'}`
        : ''
  );
  cls('#turn', G.turn ? 'hot' : '');
  {
    const O = here();
    put(
      '#loc',
      G.in
        ? 'Floor ' +
            (ROOMS[G.in.r].fl + 1) +
            ' of ' +
            ROOMS[G.in.r].b.floors +
            ', ' +
            streetAt(O.x, O.y).split(' at ')[0]
        : streetAt(O.x, O.y) + ', ' + hoodAt(Math.floor((O.x - OX) / CW), Math.floor(O.y / CH))
    );
  }
  updateHud();
  const cn = $('#cov'),
    pct = Math.round(coverNow * 100);
  cn.hidden = !pct;
  if (pct) cn.textContent = 'In cover: ' + pct + '%';
  const o = interact(),
    u = $('#use');
  u.hidden = !o;
  if (o) u.textContent = o.l;
  if (S.sound) {
    let b = 1e9;
    for (const s of nearSnags()) if (s.dr) b = Math.min(b, hyp(s.x - G.x, s.y - G.y));
    if (b < S.sound * 1.8 && now - pingT > clamp(b * 4.5, 160, 1400)) {
      pingT = now;
      sfx('ping');
    }
  }
}

/* ---------- input ---------- */
const stick = (id, ox, oy) => ({ id, ox, oy, x: ox, y: oy });
// Touch: one side of the screen only moves. Nothing on the canvas can ever fire a shot.
cv.addEventListener('pointerdown', e => {
  if (!running) return;
  audioOn();
  if (e.pointerType === 'mouse') {
    mouseTo(e);
    return;
  }
  coarse = true;
  if (inp.mouse) {
    inp.mouse = 0;
    inp.ax = inp.ay = 0;
  }
  e.preventDefault();
  const mine = SET.lefty ? lx(e) > vw * 0.42 : lx(e) < vw * 0.58;
  if (mine && !L_ && ly(e) > vh * 0.3) {
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (e_) {
      oops(e_, 'ui');
    }
    L_ = stick(e.pointerId, lx(e), ly(e));
    return;
  }
  if (stance) {
    aimCross(lx(e), ly(e));
    CP = e.pointerId;
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (e_) {
      oops(e_, 'ui');
    }
    return;
  }
  let bd = 60;
  for (const t of ents) {
    const p = iso(t.x, t.y, 28),
      c = camIso(),
      d = hyp(vw / 2 + (p[0] - c[0]) * zoom - lx(e), vh / 2 + (p[1] - c[1]) * zoom - ly(e));
    if (d < bd) {
      bd = d;
      tapped = t;
    }
  }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') {
    mouseTo(e);
    return;
  }
  if (CP === e.pointerId && stance) {
    cross = toWorld(lx(e), ly(e));
    return;
  }
  const s = L_?.id === e.pointerId ? L_ : null;
  if (!s) return;
  let dx = lx(e) - s.ox,
    dy = ly(e) - s.oy,
    d = hyp(dx, dy);
  runOn = d > 66 && !stance;
  if (d > 92) {
    s.ox += (dx / d) * (d - 92);
    s.oy += (dy / d) * (d - 92);
    dx = lx(e) - s.ox;
    dy = ly(e) - s.oy;
    d = hyp(dx, dy);
  }
  if (d > 50) {
    dx *= 50 / d;
    dy *= 50 / d;
  }
  s.x = s.ox + dx;
  s.y = s.oy + dy;
  const q = hyp(dx, dy) < 7 ? 0 : 1 / 50;
  inp.mx = dx * q;
  inp.my = dy * q;
});
const up = e => {
  if (e.pointerType === 'mouse') return;
  if (CP === e.pointerId) CP = null;
  if (L_?.id === e.pointerId) {
    L_ = null;
    inp.mx = inp.my = 0;
    runOn = false;
  }
};
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
{
  const F = $('#fire');
  let id = null,
    ox = 0,
    oy = 0,
    px = 0,
    py = 0;
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    inp.fire = 0;
    inp.ax = inp.ay = 0;
    F.classList.remove('on');
    F.style.transform = '';
  };
  F.addEventListener('pointerdown', e => {
    if (!running) return;
    e.preventDefault();
    audioOn();
    id = e.pointerId;
    ox = px = lx(e);
    oy = py = ly(e);
    if (inp.mouse) {
      inp.mouse = 0;
    }
    inp.ax = inp.ay = 0;
    inp.fire = 1;
    F.classList.add('on');
    try {
      F.setPointerCapture(id);
    } catch (e_) {
      oops(e_, 'ui');
    }
  });
  F.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    if (stance) {
      nudgeCross((lx(e) - px) * 1.5, (ly(e) - py) * 1.5);
      px = lx(e);
      py = ly(e);
      return;
    }
    const dx = lx(e) - ox,
      dy = ly(e) - oy,
      d = hyp(dx, dy);
    if (d > 24) {
      inp.ax = dx / d;
      inp.ay = dy / d;
      F.style.transform = `translate(${(dx / d) * 12}px,${(dy / d) * 12}px)`;
    } else {
      inp.ax = inp.ay = 0;
      F.style.transform = '';
    }
  });
  F.addEventListener('pointerup', end);
  F.addEventListener('pointercancel', end);
  F.addEventListener('lostpointercapture', end);
}
cv.addEventListener('contextmenu', e => e.preventDefault());
let swapGun = () => {
  if (G.guns[1 - G.cur]) {
    G.cur = 1 - G.cur;
    reload = 0;
    jammed = false;
    cool = 0.35;
    sfx('click');
  }
};
let CP = null;
const HB = {
  lv: () => openPanel(null, 'body'),
  melee: () => melee(),
  stance: () => setStance(),
  strafe: () => setStrafe(),
  reload: () => startReload(),
  lamp: () => torchToggle(),
  swap: swapGun,
  use: () => doUse(),
  menu: () => openPanel(null, 'pack'),
  mapb: () => openPanel(null, 'map'),
  makeb: () => openPanel(null, 'make')
};
for (const k in HB)
  $('#' + k).addEventListener(
    ['reload', 'swap', 'stance', 'strafe', 'melee', 'lamp'].includes(k) ? 'pointerdown' : 'click',
    () => {
      audioOn();
      if (running) HB[k]();
    }
  );
$('#quick').addEventListener('click', e => {
  const b = e.target.closest('[data-q]');
  audioOn();
  if (b && running) useQuick(+b.dataset.q);
});
// the keyboard and mouse buttons live in keys.js and desk.js

$('#panel').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const sc = $('#pb').scrollTop,
    a = b.dataset.a;
  ACT[a](b.dataset.v, b.dataset.x);
  if ($('#panel').hidden || document.body.className === 'title') return;
  render();
  $('#pb').scrollTop = ['tab', 'mode', 'jobmap', 'mpick', 'tree', 'backtech'].includes(a) ? 0 : sc;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (running) openPanel(null);
  }
});

/* ---------- title and start ---------- */
let chosen = 'pick';
function showTitle() {
  document.body.className = 'title';
  $('#title').hidden = false;
  $('#panel').hidden = true;
  $('#dead').hidden = true;
  $('#cont').hidden = !newest();
  drawPick();
}
let drawPick = () => {};
const play = hookable(function play() {
  $('#title').hidden = true;
  $('#dead').hidden = true;
  $('#saves').hidden = true;
  $('#panel').hidden = true;
  document.body.className = 'play';
  running = true;
  camx = G.x;
  camy = G.y;
  size();
});
document.documentElement.classList.toggle('lefty', !!SET.lefty);
$('#cont').addEventListener('click', () => {
  audioOn();
  openSaves();
});
$('#again').addEventListener('click', () => {
  const s = newest();
  s && loadSlot(s.n);
});
$('#other').addEventListener('click', () => openSaves());
$('#new').addEventListener('click', showTitle);
let last = 0,
  sv = 0,
  hudAt_ = 0;
function frame(t) {
  if (running || !drawn) requestAnimationFrame(frame);
  else waitId = setTimeout(waitFrame, 25);
  if (!paceTick(t)) return;
  const gap_ = t - last,
    w0_ = performance.now();
  let dt = (PACE.step = paceDt(gap_ / 1000 || 0));
  const real = Math.min(0.05, gap_ / 1000 || 0);
  if (slowT > 0) {
    slowT -= dt;
    dt *= 0.22;
  }
  last = t;
  if (running && !LOADING) watchSpeed(real * 1000);
  if (!G || document.body.className === 'title' || LOADING) return;
  if (running) {
    update(dt);
    if (running && t - hudAt_ > 62) {
      hudAt_ = t;
      hud();
    }
  }
  if (running || !drawn) {
    draw();
  }
  drawn = !running;
  paceDone(performance.now() - w0_, gap_, t);
}
let drawn = false;
let waitId = 0;
const waitFrame = () => {
    waitId = 0;
    if (running || !drawn) requestAnimationFrame(frame);
    else waitId = setTimeout(waitFrame, 25);
  },
  wakeUp = () => {
    if (waitId && running) {
      clearTimeout(waitId);
      waitFrame();
    }
  }; // a paused game does not need sixty looks a second
