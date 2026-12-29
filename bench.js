// Slack Water: repair kits with charges, barrels, the sorted crafting menu, selling junk, and what gear is worth once it is mended.

/* ---------- gun kits: four charges, one part each ---------- */
const GKS = ['gk1', 'gk2', 'gk3', 'gk4'],
  charges = i => Math.max(1, Math.round((i.cond ?? 100) / 25));
for (const k of GKS)
  Object.assign(ITEMS[k], {
    cond: 1,
    d: 'Four charges. Each one restores 35% to one part you pick, however worn it is. Barrels need a barrel kit.'
  });
ITEMS.sk2.name = 'Plate kit';
ITEMS.bk = {
  name: 'Barrel kit',
  kg: 0.7,
  val: 620,
  t: 'bk',
  d: 'Restores 20% to one barrel, up to 80%. Used up in one go.'
};
SIZE.bk = [2, 1];
MATK.bk = 'metal';
ART.bk = () =>
  `<path d="M4 10h70v20H4z" fill="#4a3a2c" stroke="#17100e" stroke-width="1.5"/><path d="M8 17h52v7H8z" fill="#8d9294" stroke="#17100e"/><path d="M60 15h9v11h-9z" fill="#5c6163" stroke="#17100e"/><path d="M8 19h52" stroke="#cfd4d6" stroke-width="1.4"/><path d="M14 10v20M66 10v20" stroke="#8a6238" stroke-width="3"/>`;
RECIPES.push({ out: 'bk', n: 1, tool: 2, need: { scrap: 20, oil: 2, wire: 4 } });
Object.assign(DOES, {
  gk1: 'Four charges. Each restores 35% to one part of a tier I gun, however worn. Not barrels.',
  gk2: 'Four charges. Each restores 35% to one part of a tier II gun or lower, however worn. Not barrels.',
  gk3: 'Four charges. Each restores 35% to one part of a tier III gun or lower, however worn. Not barrels.',
  gk4: 'Four charges. Each restores 35% to one part of a tier IV gun or lower, however worn. Not barrels.',
  bk: 'Restores 20% to one barrel, up to 80%.',
  sk1: 'Restores 35% of the fabric in any suit up to tier IV. Also mends light hats.',
  sk2: 'Restores 35% of the plates in any suit up to tier IV. Also mends any helmet.'
});
{
  const b0 = brief;
  brief = i => (GKS.includes(i.k) ? `${charges(i)} of 4 charges left` : b0(i));
}
const kitFor = g => {
    const L = G.inv.filter(i => GKS.includes(i.k) && ITEMS[i.k].g >= Math.min(4, GUNS[g.k].g));
    return L.sort((a, b) => ITEMS[a.k].g - ITEMS[b.k].g || charges(a) - charges(b))[0];
  },
  canMend = (g, p) => p !== 'barrel' && g.parts[p] < 100;
ACT.mend = (v, p) => {
  const g = find(v),
    k = g && kitFor(g);
  if (!k || !canMend(g, p)) return;
  k.cond = (k.cond ?? 100) - 25;
  g.parts[p] = Math.min(100, g.parts[p] + 35);
  const left = Math.round(k.cond / 25);
  if (left < 1) rm(k);
  msg = `${PARTS[p]} at ${g.parts[p]}%. ${left < 1 ? 'That was the last of the kit.' : `${left} charge${left > 1 ? 's' : ''} left.`}`;
  foley('tools', 0.7);
  foley('gun', 0.6, 0.2);
};
ACT.rebar = v => {
  const g = find(v);
  if (!g || g.parts.barrel >= 80 || !take('bk')) return;
  g.parts.barrel = Math.min(80, g.parts.barrel + 20);
  msg = `Barrel at ${g.parts.barrel}%.`;
  foley('tools', 0.8);
  foley('metal', 0.8, 0.25);
};
{
  const f0 = ACT.fix;
  ACT.fix = (v, k) => {
    const g = find(v);
    if (!g?.gun) return f0(v, k);
    const p = PK.filter(p => canMend(g, p)).sort((a, b) => g.parts[a] - g.parts[b])[0];
    if (!p) {
      msg = 'Nothing on it that a kit can mend.';
      return;
    }
    ACT.mend(v, p);
  };
}
const splitKits = L => {
  if (!L) return;
  for (let i = L.length - 1; i >= 0; i--) {
    const o = L[i];
    if (!GKS.includes(o.k) || (o.id && o.n <= 1)) {
      if (GKS.includes(o.k)) o.cond ??= 100;
      continue;
    }
    L.splice(i, 1);
    for (let j = 0; j < (o.n || 1); j++) L.push({ k: o.k, id: uid++, n: 1, cond: o.cond ?? 100 });
  }
};
{
  startWorld.after(() => {
    for (const L of [G.inv, G.stash, ...Object.values(G.chest || {})]) splitKits(L);
  });
}

/* ---------- the technician and barrels ---------- */
const boreCost = g => Math.round((60 + GUNS[g.k].val * 0.16) * (1 - homeCut(view?.f)));
ACT.bore = v => {
  const g = find(v),
    p = g && boreCost(g);
  if (!g || g.parts.barrel >= 90) return;
  if (G.cash < p) {
    msg = 'Not enough money.';
    return;
  }
  G.cash -= p;
  g.parts.barrel = Math.min(90, g.parts.barrel + 25);
  msg = `Barrel rebored to ${g.parts.barrel}%.`;
  foley('metal', 1);
};
{
  const t0 = VIEW.tech;
  VIEW.tech = () => {
    const L = G.guns.filter(g => g && g.parts.barrel < 90),
      h = t0(),
      i = h.indexOf('<h3>Your drift</h3>'),
      b = `<h3>Rebore a barrel</h3><p><small>Adds 25% a visit, up to 90%. The barrel sets how hard a gun hits. Above 90% takes a barrel from a matching gun.</small></p>${L.map(g => `<div class="rec"><b>${nameOf(g)}</b><small>Barrel ${g.parts.barrel}% to ${Math.min(90, g.parts.barrel + 25)}%, ${Math.round(dmgOf(g))} to ${Math.round(dmgOf({ ...g, parts: { ...g.parts, barrel: Math.min(90, g.parts.barrel + 25) } }))} damage</small>${payBtn('bore', money(boreCost(g)), g.id, boreCost(g))}</div>`).join('') || '<p>Your barrels are in good order.</p>'}`;
    return h.slice(0, i) + b + h.slice(i);
  };
}

/* ---------- what it is now, and what it would be mended ---------- */
const mended = i =>
    i?.gun
      ? { ...i, parts: Object.fromEntries(PK.map(p => [p, p === 'barrel' ? Math.max(i.parts.barrel, 90) : 100])) }
      : i && (i.suit || i.hat)
        ? { ...i, cond: 100 }
        : i,
  seen_ = i => (SET.rep ? mended(i) : i),
  repBtn = () => btn('rep', SET.rep ? 'Repaired' : 'Current', '', '', 0, 'repb' + (SET.rep ? ' on' : ''));
ACT.rep = () => {
  setS('rep', SET.rep ? 0 : 1);
  foley('dial', 0.5);
};
const armorOf = i => {
    i = seen_(i);
    const u = i.up || {};
    return i.hat
      ? (HATS[i.k].armor + (u.harm || 0)) * holdK(i.cond, HATS[i.k].g || 2)
      : (SUITS[i.k].armor + (u.arm || 0) * 6) * armK(i);
  },
  resistOf = i => {
    i = seen_(i);
    const u = i.up || {};
    return i.hat ? ((HATS[i.k].env + (u.henv || 0)) * i.cond) / 100 : (SUITS[i.k].env + (u.lin || 0) * 8) * fabK(i);
  },
  wornOf = i => (i.hat ? G.head : G.suit);
function mendNote(i) {
  // what it would take
  const s = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  if (i.gun) {
    const W_ = PK.filter(p => p !== 'barrel'),
      c = W_.reduce((a, p) => a + Math.ceil((100 - i.parts[p]) / 35), 0);
    return [
      c
        ? `${s(c, 'charge')} of a gun repair kit ${ROMAN[Math.min(4, GUNS[i.k].g)]}${GUNS[i.k].g < 4 ? ' or better' : ''}`
        : '',
      i.parts.barrel < 90 ? 'barrel work' : ''
    ]
      .filter(Boolean)
      .join(', ');
  }
  if (i.cond >= 99) return '';
  if (i.suit) return suitNeeds(i);
  const g = defOf(i).g,
    sew = g <= 2,
    cash = money(techCost(i));
  return `${s(Math.ceil((100 - i.cond) / 35), sew ? 'sewing kit' : 'plate kit')}, or about ${cash} at a technician`;
}
{
  const s0 = statBars;
  statBars = i => {
    const h = `<div class="reph">${repBtn()}<small>${SET.rep ? (mendNote(i) ? `Needs ${mendNote(i)}.` : 'Already in top shape.') : 'As it is right now.'}</small></div>`;
    if (!SET.rep) return h + s0(i);
    const g = G.guns,
      a = G.head,
      b = G.suit,
      cur = i.gun ? gun() : i.hat ? a : b,
      same_ = cur === i;
    G.guns = g.map(q => (q === i && same_ ? i : mended(q)));
    G.head = mended(a);
    G.suit = mended(b);
    let m = mended(i);
    if (same_) m = i.gun ? (gun() === i ? ((G.guns = g.map(mended)), gun()) : m) : i.hat ? G.head : G.suit;
    const r = s0(m);
    G.guns = g;
    G.head = a;
    G.suit = b;
    return h + r;
  };
}
{
  const d0 = doesWhat;
  doesWhat = i => {
    if (i.gun && SET.rep && G) {
      const L = d0(mended(i));
      return ['<b class="ok">Repaired</b>', ...L, mendNote(i) ? `Needs ${mendNote(i)}.` : ''];
    }
    if (!(i.suit || i.hat) || !G) return d0(i);
    const w = wornOf(i),
      a = Math.round(armorOf(i)),
      e = Math.round(resistOf(i)),
      d = w && w !== i ? a - Math.round(armorOf(w)) : null,
      D = defOf(i);
    return [
      `${SET.rep ? 'Repaired' : `At ${Math.round(i.cond)}%`}: ${i.hat ? 'head armor' : 'armor'} ${a}${d === null ? '' : ` (<span class="${d > 0 ? 'ok' : d < 0 ? 'bad' : ''}">${d > 0 ? '+' : ''}${d}</span> against yours)`}, snag resist ${e}.`,
      i.suit ? `Carry +${D.carry + (i.up?.har || 0) * 5} kg, ${D.belt} belt slot${D.belt > 1 ? 's' : ''}.` : '',
      SET.rep
        ? mendNote(i)
          ? `Needs ${mendNote(i)}.`
          : ''
        : i.cond < 99
          ? `Repaired, it would be ${Math.round(armorOf({ ...i, cond: 100 }))}.`
          : ''
    ];
  };
}
const CUTI = i => `<span class="dl ${i > 0 ? 'ok' : 'bad'}">${i > 0 ? '+' : ''}${i}</span>`;
{
  const c0 = cell;
  cell = (i, src, o) => {
    let h = c0(i, src, o),
      x = '';
    const sell = view?.mode === 'sell' || (!view && tab === 'pack');
    if ((i.suit || i.hat) && src !== 'eq' && G) {
      const w = wornOf(i),
        d = Math.round(armorOf(i)) - (w ? Math.round(armorOf(w)) : 0);
      if (d) x += CUTI(d);
    }
    if (src === 'inv' && sell) {
      if (view?.ask) {
        SLS.has(i) ? (x += '<span class="mk_ j">Sell</span>') : (x += '<span class="mk_ k">Keep</span>');
      } else if (i.keep) x += '<span class="mk_ k">Keep</span>';
      else if (view?.mode === 'sell' ? isJunk(i) : i.junk) {
        x += `<span class="mk_ j">${isTrinket(i) ? 'Trinket' : 'Junk'}</span>`;
      }
    }
    return x ? h.replace(/<\/button>$/, x + '</button>') : h;
  };
}
{
  const l0 = VIEW.loot;
  VIEW.loot = () => {
    const h = l0();
    return [...view.c.inv, ...G.inv].some(i => i.suit || i.hat || i.gun) ? h.replace('</h2>', '</h2>' + repBtn()) : h;
  };
  const c0 = VIEW.chest;
  VIEW.chest = () => c0().replace('<div class="acts chb">', `<div class="acts chb">${repBtn()}`);
  const t0 = VIEW.trade;
  VIEW.trade = () => {
    const h = t0();
    return view.mode === 'sell' || view.mode === 'jobs' || (!view.mode && !view.remote)
      ? h
      : h.replace('<div class="shop"><section>', `<div class="shop"><section><div class="ph">${repBtn()}</div>`);
  };
}
{
  const h0 = hurtMe;
  hurtMe = (...a) => {
    h0(...a);
    if (G.dead) return;
    for (const i of [G.suit, G.head])
      if (i) {
        if (i.cond >= 30) i.w30 = 0;
        else if (!i.w30) {
          i.w30 = 1;
          note(`Your ${nameOf(i).toLowerCase()} is under 30%. It is not stopping much now.`, 5);
        }
      }
  };
}

/* ---------- junk and trinkets ---------- */
let SLS = null; // what the big sell button would take, while it is asking
const usedIn = k => RECIPES.some(r => r.need[k]),
  isTrinket = i => !i.id && (ITEMS[i.k]?.t === 'rare' || (ITEMS[i.k]?.t === 'trophy' && !usedIn(i.k))),
  jobNeeds = k => G.tasks.some(t => t.k === k && t.t === 'fetch');
function isJunk(i) {
  if (i.keep || ITEMS[i.k]?.t === 'quest' || jobNeeds(i.k)) return false;
  if (i.junk) return true;
  if (i.part) return i.cond < 30 && !G.guns.some(g => g?.k === i.k && g.parts[i.part] < i.cond);
  return isTrinket(i);
}
const junkSum = f => {
  const o = { j: 0, jc: 0, t: 0, tc: 0 };
  for (const i of G.inv)
    if (isJunk(i)) {
      const n = i.n || 1,
        c = priceSell(i, f) * n;
      if (isTrinket(i)) {
        o.t += n;
        o.tc += c;
      } else {
        o.j += n;
        o.jc += c;
      }
    }
  return o;
};
ACT.sellj = () => {
  const f = view.f,
    L = G.inv.filter(isJunk);
  if (!L.length) return;
  const und = { inv: G.inv.map(i => [i, { ...i }]), cash: G.cash, rep: { ...G.rep } },
    c0 = G.cash;
  for (const i of L) {
    if (i.id) {
      G.cash += priceSell(i, f);
      rm(i);
    } else {
      G.cash += priceSell(i, f) * i.n;
      rm(i);
    }
  }
  stats();
  view.und = und;
  sel = null;
  msg = `Sold for ${money(G.cash - c0)}.`;
  foley('coin', 1);
  foley('tear', 0.4, 0.15);
};
ACT.unsell = () => {
  const u = view?.und;
  if (!u) return;
  G.inv = u.inv.map(([i, s]) => Object.assign(i, s));
  G.cash = u.cash;
  G.rep = u.rep;
  view.und = null;
  stats();
  msg = 'Put back.';
};
for (const k of ['sell', 'buy', 'strip', 'drop']) {
  const a0 = ACT[k];
  ACT[k] = (...a) => {
    if (view) view.und = null;
    return a0(...a);
  };
}
ACT.mark = (v, k) => {
  const i = find(v);
  if (!i) return;
  const on = !i[k];
  i.junk = i.keep = 0;
  if (on) i[k] = 1;
  msg = on
    ? k === 'junk'
      ? 'Marked as junk. The sell button will take it.'
      : 'Marked to keep. The sell button will leave it alone.'
    : 'Mark removed.';
};
const markBtns = i =>
  i && G.inv.includes(i) && ITEMS[i.k]?.t !== 'quest'
    ? `<div class="acts mks">${btn('mark', 'Junk', i.id || i.k, 'junk', 0, i.junk ? 'on' : '')}${btn('mark', 'Keep', i.id || i.k, 'keep', 0, i.keep ? 'on' : '')}<small>For the trader's one-tap sell button.</small></div>`
    : '';
{
  const s0 = sheet;
  sheet = (i, ex) => {
    const h = s0(i, ex);
    return i && (ex === undefined || view?.mode === 'sell') ? h.replace(/<\/aside>$/, markBtns(i) + '</aside>') : h;
  };
  const p0 = VIEW.trade;
  VIEW.trade = () => {
    SLS = view.ask ? new Set(mostList()) : null;
    const h = p0();
    if (view.mode !== 'sell') return h;
    const o = junkSum(view.f),
      n = o.j + o.t,
      t = [o.j ? `${o.j} junk, ${money(o.jc)}` : '', o.t ? `${o.t} trinket${o.t > 1 ? 's' : ''}, ${money(o.tc)}` : '']
        .filter(Boolean)
        .join(' and ');
    return h.replace(
      '<div class="shop"><section>',
      `<div class="shop"><section><div class="jk">${view.und ? btn('unsell', 'Undo that sale') : btn('sellj', 'Sell junk / trinkets', '', '', !n, n ? 'go' : '') + mostBtn()}<small>${n ? t : view.und ? 'Changes your mind until you leave.' : 'Nothing marked, no worn-out parts and no trinkets.'}</small></div>${view.und ? '' : sellNote()}`
    );
  };
}

/* ---------- the bench, sorted ---------- */
const MCAT = {
  all: 'All',
  med: 'Medicine',
  food: 'Food',
  ammo: 'Ammo',
  rep: 'Repair',
  gear: 'Gear',
  tool: 'Drift and tools',
  mat: 'Materials'
};
let mcat = 'all';
const mcatOf = r => {
  const g = ghostOf(r),
    t = ITEMS[r.out]?.t;
  if (t === 'med' || t === 'food' || t === 'ammo') return t;
  if (['gk', 'sk', 'bk'].includes(t) || r.out === 'whet') return 'rep';
  if (g.gun || g.suit || g.hat || g.pack || g.hide || isBlade(r.out) || r.out === 'axe') return 'gear';
  if (['up', 'sound', 'tool', 'gear'].includes(t) || r.out === 'tin') return 'tool';
  return 'mat';
};
const pinKey = r => r.out + '|' + Object.keys(r.need).join(),
  pinned = () => (G?.pinr ? RECIPES.find(r => pinKey(r) === G.pinr) : null),
  mostOf = r => {
    FULLK = 1;
    const n = Math.min(...Object.entries(r.need).map(([k, v]) => Math.floor(count(k) / v)));
    FULLK = 0;
    return n;
  };
const locks = (r, at) =>
  [
    r.tool && !hasTool(r.tool)
      ? `${noTool(r.tool)
          .map(n => TIER[n].n)
          .join(' and ')} tools`
      : '',
    r.st ? (isHome() ? '' : 'a stove') : r.tool && !at ? 'a workbench' : ''
  ].filter(Boolean);
const mats = r => {
  FULLK = 1;
  const h = Object.entries(r.need)
    .map(
      ([k, v]) =>
        `<span class="mt_ ${count(k) >= v ? 'ok' : 'bad'}">${ITEMS[k].name} ${Math.min(count(k), 999)}/${v}</span>`
    )
    .join('');
  FULLK = 0;
  return h;
};
const myGuns = r =>
  ITEMS[r.out]?.t === 'ammo'
    ? [...new Map(G.guns.filter(g => g && GUNS[g.k].cal === ITEMS[r.out].cal).map(g => [g.k, g])).values()]
    : [];
const recRow = (r, at) => {
  const i = RECIPES.indexOf(r),
    L = locks(r, at),
    n = L.length ? 0 : mostOf(r),
    c = TIER[r.tool]?.c || '#6d5a4c',
    p = G.pinr === pinKey(r),
    one = !!madeOf(r) || ITEMS[r.out]?.cond,
    mine = myGuns(r);
  return `<div class="rc ${mine.length ? 'mine' : ''} ${L.some(x => /tools/.test(x)) ? 'lk' : ''} ${n ? 'can' : ''}" style="border-left-color:${c}">${art(ghostOf(r), 'ric')}<div><b>${defOf(ghostOf(r)).name}${r.n > 1 ? ' ×' + r.n : ''}${tierTag(ghostOf(r))}</b>${mine.length ? `<em class="fitg">Fits your ${mine.map(g => esc(GUNS[g.k].name || nameOf(g))).join(' and ')}</em>` : ''}<div class="mts">${mats(r)}</div>${L.length ? `<small class="bad">Needs ${L.join(' and ')}.</small>` : ''}</div><div class="rb">${btn('craftn', 'Make', i, 1, !n, n ? 'go' : '')}${n >= 5 && !one ? btn('craftn', '×5', i, 5) : ''}${n > 1 && !one ? btn('craftn', 'Max ' + Math.min(n, 50), i, Math.min(n, 50)) : ''}<button data-a="pinr" data-v="${i}" class="pn_ ${p ? 'on' : ''}" aria-label="${p ? 'Stop tracking' : 'Track what this needs'}" aria-pressed="${p}"><svg viewBox="0 0 24 24"><path d="M8 3h8l-1 6 3 4h-5v7l-1 2-1-2v-7H6l3-4z"/></svg></button></div></div>`;
};
ACT.craftn = (v, n) => {
  n = +n || 1;
  const r = RECIPES[v],
    f = G.vol;
  if (!r || locks(r, atBench()).length) return;
  let k = 0;
  for (; k < n && atHand(() => mostOf(r)) > 0; k++) {
    if (k) G.vol = 0;
    ACT.craft(v);
  }
  G.vol = f;
  if (k > 1) msg = `Made ${defOf(ghostOf(r)).name.toLowerCase()} ×${k * r.n}.`;
  if (G.pinr === pinKey(r) && k) {
    G.pinr = null;
    needT = -9;
  }
  stats();
};
ACT.mcat = v => {
  mcat = v;
  foley('cloth', 0.3);
};
ACT.mcan = () => setS('mcan', SET.mcan ? 0 : 1);
ACT.pinr = v => {
  const k = pinKey(RECIPES[v]);
  G.pinr = G.pinr === k ? null : k;
  needT = -9;
  msg = G.pinr ? 'Tracking it. What you still need glows green out in the city.' : '';
};
PAGE.make = () =>
  atHand(() => {
    const at = atBench(),
      base = baseHere(),
      Q = RECIPES.map(r => ({ r, c: mcatOf(r), l: locks(r, at), n: 0 }));
    for (const q of Q) q.n = q.l.length ? 0 : mostOf(q.r);
    const by = c => Q.filter(q => (c === 'all' || q.c === c) && q.n > 0).length,
      L = Q.filter(q => (mcat === 'all' || q.c === mcat) && (!SET.mcan || q.n > 0)).sort(
        (a, b) =>
          (b.n > 0) - (a.n > 0) ||
          !!myGuns(b.r).length - !!myGuns(a.r).length ||
          a.l.length - b.l.length ||
          a.r.tool - b.r.tool ||
          Object.keys(MCAT).indexOf(a.c) - Object.keys(MCAT).indexOf(b.c)
      ),
      P = pinned();
    return `<div class="mkh"><button data-a="mcan" class="sw ${SET.mcan ? 'on' : ''}" aria-pressed="${!!SET.mcan}"><i></i>Can craft now</button><small>${at ? 'At a workbench.' : 'No workbench here. A technician or a building of your own has one.'}${base ? ' Your chest here counts too.' : ''}</small></div><div class="mct">${Object.keys(
      MCAT
    )
      .map(
        c =>
          `<button data-a="mcat" data-v="${c}" class="${mcat === c ? 'on' : ''}">${MCAT[c]}${by(c) ? `<u>${by(c)}</u>` : ''}</button>`
      )
      .join(
        ''
      )}</div>${P ? `<h3>Tracking</h3>${recRow(P, at)}` : ''}<div class="rcs">${L.map(q => recRow(q.r, at)).join('') || `<p>${SET.mcan ? 'Nothing here you can make right now. Turn off "Can craft now" to see the rest.' : 'Nothing here.'}</p>`}</div>`;
  });

/* ---------- controller ---------- */
Object.assign(BARS, {
  make: [
    ['A', 'Choose'],
    ['LT RT', 'Category'],
    ['Y', 'Can craft now'],
    ['LB RB', 'Tabs'],
    ['B', 'Close']
  ],
  loot: [
    ['A', 'Take'],
    ['X', 'Small items'],
    ['Y', 'Take apart'],
    ['LT', 'Take apart all'],
    ['RS', 'Current / repaired'],
    ['B', 'Leave']
  ],
  sell: [
    ['A', 'Choose'],
    ['X', 'Sell the stack'],
    ['LT', 'Sell junk / trinkets'],
    ['Y', 'Sort'],
    ['LB RB', 'Pages'],
    ['B', 'Close']
  ],
  pack: [
    ['A', 'Choose'],
    ['X', 'Take apart'],
    ['Y', 'Sort'],
    ['LT', 'Current / repaired'],
    ['LB RB', 'Tabs'],
    ['B', 'Close']
  ]
});
function padBench(hit, up_) {
  if ($('#panel').hidden) return false;
  const go = (f, ...a) => {
    f(...a);
    PF = null;
    if (!$('#panel').hidden) render();
    return true;
  };
  if (!view && tab === 'make') {
    if (hit.lt || hit.rt) {
      const K_ = Object.keys(MCAT);
      $('#pb').scrollTop = 0;
      PFsig = PFbox = null;
      return go(ACT.mcat, step(K_, mcat, hit.rt ? 1 : -1));
    }
    if (hit.y) return go(ACT.mcan);
  }
  if (!view && tab === 'pack' && hit.lt) return go(ACT.rep);
  if (view && ['loot', 'chest', 'trade', 'medic', 'smith'].includes(view.t)) {
    if (view.mode === 'sell' && hit.lt) return go(view.und ? ACT.unsell : ACT.sellj);
    if (up_.r3 && !both) return go(ACT.rep);
  }
  return false;
}
