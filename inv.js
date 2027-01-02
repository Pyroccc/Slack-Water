// Slack Water: the kit roll. A grid pack with real item sizes, a gear layout, drag and drop, and a detail sheet.
const COLSN = 8;
let REG = [],
  filt = 'all',
  drag = null,
  shopSel = null;
icon = i => art(i, 'ic');
function layout(L, minRows = 4) {
  // keep saved spots, then first fit for the rest
  const occ = new Set(),
    free = (x, y, w, h) => {
      if (x < 0 || y < 0 || x + w > COLSN) return false;
      for (let a = x; a < x + w; a++) for (let b = y; b < y + h; b++) if (occ.has(a + b * 99)) return false;
      return true;
    },
    put = (i, x, y, w, h) => {
      for (let a = x; a < x + w; a++) for (let b = y; b < y + h; b++) occ.add(a + b * 99);
      i.gx = x;
      i.gy = y;
    };
  const late = [];
  let rows = minRows;
  for (const i of L) {
    const [w, h] = sizeOf(i);
    if (Number.isInteger(i.gx) && free(i.gx, i.gy, w, h)) put(i, i.gx, i.gy, w, h);
    else late.push(i);
  }
  const rounds = late.filter(i => ITEMS[i.k]?.t === 'ammo').sort((a, b) => ammoRank(a) - ammoRank(b));
  if (rounds.length > 1) late.forEach((i, n) => ITEMS[i.k]?.t === 'ammo' && (late[n] = rounds.shift()));
  late.sort((a, b) => sizeOf(b)[0] * sizeOf(b)[1] - sizeOf(a)[0] * sizeOf(a)[1]);
  for (const i of late) {
    const [w, h] = sizeOf(i);
    out: for (let y = 0; y < 98; y++)
      for (let x = 0; x + w <= COLSN; x++)
        if (free(x, y, w, h)) {
          put(i, x, y, w, h);
          break out;
        }
  }
  for (const i of L) rows = Math.max(rows, i.gy + sizeOf(i)[1]);
  return rows;
}
const condOf = i => (i.gun ? mechAvg(i) : i.suit || i.hat || i.part || ITEMS[i.k]?.cond ? i.cond : null);
const KIND = i =>
  i.gun || isBlade(i.k) || ['axe', 'whet'].includes(i.k)
    ? 'gun'
    : i.part || ['gk', 'sk', 'up', 'bk', 'att'].includes(ITEMS[i.k]?.t)
      ? 'mod'
      : ITEMS[i.k]?.t === 'ammo'
        ? 'ammo'
        : i.suit || i.hat || i.pack || i.hide
          ? 'wear'
          : ['med', 'food'].includes(ITEMS[i.k]?.t) || ['alcohol', 'perox'].includes(i.k)
            ? 'med'
            : i.drift || ['tin', 'fork'].includes(i.k) || ITEMS[i.k]?.t === 'sound'
              ? 'drift'
              : 'mat';
const CHIPS = {
  all: 'All',
  gun: 'Weapons',
  wear: 'Armor and clothes',
  ammo: 'Ammo',
  mod: 'Parts and mods',
  med: 'Medicine and food',
  drift: 'Drift',
  mat: 'Materials'
};
const CHIPI = {
  all: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  gun: 'M2 8h15l1-1.500h3.500V13H16l-1 1.500h-3.500L10 20H6l1.500-6.500H3L2 12z',
  wear: 'M8 3l4 2 4-2 6 4-2.500 4.500L17 10v11H7V10l-2.500 1.500L2 7z',
  ammo: 'M4 21V11q0-5 2-7 2 2 2 7v10zM10 21V11q0-5 2-7 2 2 2 7v10zM16 21V11q0-5 2-7 2 2 2 7v10z',
  mod: 'M14.500 3a6 6 0 00-5.700 7.800L3 16.600 7.400 21l5.800-5.800A6 6 0 0021 9.500l-.4-2.200-3.600 3.500-3-.8-.8-3 3.500-3.600z',
  med: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  drift: 'M12 2l7 8-7 12-7-12zM12 6l-3.500 4.300L12 16z',
  mat: 'M12 2l9 5v10l-9 5-9-5V7zM12 4.800L6.500 7.900 12 11l5.500-3.100z'
};
const theSel = () => (sel === null ? null : find(sel));
function combo(a, b) {
  // what dropping a on b would do
  if (!a || !b || a === b) return null;
  const A = ITEMS[a.k],
    own = !b.k ? 0 : 1;
  if (!own) return null;
  if (a.part && b.gun && a.k === b.k) return ['swap', b.id, a.id, 'Fit part'];
  if (a.drift && b.drift && a.k === b.k && a.q === b.q && a.q < 3) return ['temper', b.id, '', 'Temper'];
  if (a.drift && !a.tin && b.k === 'tin') return ['tinin', a.id, '', 'Put in tin'];
  if (a.gun || a.suit || a.hat || a.drift || a.part || !A) return null;
  if (A.t === 'gk' && b.gun && A.g >= Math.min(4, GUNS[b.k].g)) return ['fix', b.id, a.k, 'Repair'];
  if (b.suit && suitFix(b, a.k)) return ['fix', b.id, a.k, 'Repair'];
  if (A.t === 'sk' && b.hat && A.g >= HATS[b.k].g && b.cond < 100) return ['fix', b.id, a.k, 'Repair'];
  if (a.k === 'tin' && b.drift && !b.tin) return ['tinin', b.id, '', 'Put in tin'];
  if (a.k === 'whet' && (isBlade(b.k) || b.k === 'axe')) return ['whet', b.id, '', 'Sharpen'];
  if (A.t === 'ammo' && b.gun && GUNS[b.k].cal === A.cal) return ['ammo', b.id, a.k.at(-1), 'Load'];
  return null;
}
function cell(i, src, o = {}) {
  const n = REG.push({ i, src, idx: o.idx }) - 1,
    [w, h] = sizeOf(i),
    c = condOf(i),
    s = theSel(),
    on = src === 'shop' ? shopSel === o.idx : src !== 'loot' && s === i,
    fit = src === 'inv' && s && (combo(s, i) || combo(i, s)),
    mt =
      src !== 'eq' &&
      G &&
      G.guns.some(g => g && (i.part ? i.k === g.k : ITEMS[i.k]?.t === 'ammo' && ITEMS[i.k].cal === GUNS[g.k].cal)),
    need = src === 'loot' && needed(i.k),
    off =
      src === 'loot'
        ? LSTRIP && !canStrip(i)
        : src === 'inv' && (QT ? !canStrip(i) : filt !== 'all' && KIND(i) !== filt),
    pos = o.free ? '' : `left:calc(var(--c)*${i.gx});top:calc(var(--c)*${i.gy});`;
  const tn_ = tierOf(i),
    tc = ITEMS[i.k]?.tier ? `--t:${TIER[ITEMS[i.k].tier].c};` : tn_ && !i.part ? `--t:${tierCol(tn_)};` : '';
  return `<button class="ci ${tc ? 'tierd' : ''} ${KIND(i)} ${on ? 'on' : ''} ${mt ? 'mt' : ''} ${fit ? 'fit' : ''} ${off ? 'off' : ''} ${need ? 'need' : ''} ${o.lock ? 'lockd' : o.poor ? 'poor' : ''}" data-n="${n}" aria-label="${esc(nameOf(i))}${i.n > 1 ? ', ' + i.n : ''}" style="${tc}${pos}${o.free ? '' : `width:calc(var(--c)*${w});height:calc(var(--c)*${h})`}">${art(i)}${i.part ? '' : tierNum(i)}${i.n > 1 || o.lot > 1 ? `<u>${o.lot > 1 ? o.lot : i.n}</u>` : ''}${o.price ? `<s>${o.price}</s>` : ''}${c !== null && c !== undefined ? `<i class="${condC(c)}"><b style="height:${clamp(c, 4, 100)}%"></b></i>` : ''}</button>`;
}
function gridOf(L, src, min, f = () => ({})) {
  const r = layout(L, min);
  return `<div class="grid" data-g="${src}" style="--r:${r}">${src === 'inv' && r > S.rows ? `<div class="ovr" style="top:calc(var(--c)*${S.rows})"></div>` : ''}${L.map((i, idx) => cell(i, src, { idx, ...f(i) })).join('')}</div>`;
}
const slot = (id, l, i, cls = '') =>
  `<div class="slot ${cls}" data-slot="${id}"><small>${l}</small>${i ? cell(i, 'eq', { free: 1 }) : ''}</div>`;
function figure(big) {
  const L = G.limb,
    c = k => {
      const v = (L[k].hp + L[k].tr) / LIMB[k][1];
      return v > 0.75 ? '#a9a08c' : v > 0.45 ? '#c99a4b' : v > 0.02 ? '#c4452c' : '#2a1412';
    };
  return `<svg viewBox="0 0 60 104" class="fig" role="img" aria-label="${Object.keys(LIMB)
    .map(k => LIMB[k][0] + ' ' + Math.round(((L[k].hp + L[k].tr) / LIMB[k][1]) * 100) + '%')
    .join(
      ', '
    )}"><path fill="${c('head')}" d="M23 10a7 8.500 0 0114 0c0 5-2 8-4 9.500v3h-6v-3c-2-1.500-4-4.500-4-9.500z"/><path fill="${c('torso')}" d="M19 24q11-3 22 0l2 9-3 24H20l-3-24z"/><path fill="${c('arms')}" d="M17 25l-5 5-6 27 5 2 7-20zM43 25l5 5 6 27-5 2-7-20z"/><path fill="${c('legs')}" d="M20 59h9l-1 21-2 20h-7l1-20zM40 59h-9l1 21 2 20h7l-1-20z"/></svg>`;
}
function statBars(i) {
  // against what you have equipped
  const cur = i.gun ? gun() : i.hat ? G.head : G.suit,
    cmp = cur && cur !== i,
    rows = i.gun
      ? [
          ['Damage', g => dmgOf(g) * (GUNS[g.k].pel || 1), 130],
          ['Fire rate', g => 60 / (GUNS[g.k].rate * (1 - g.up.mech * 0.08)), 720],
          ['Accuracy', g => 100 - GUNS[g.k].spread * Math.max(0.25, 1 - g.up.opt * 0.15) * 480, 100],
          ['Range', g => (GUNS[g.k].range * (1 + g.up.opt * 0.12 + (g.up.rng || 0))) / 12, 90],
          ['Reliability', g => 100 - jamOf(g) * 250, 100]
        ]
      : i.hat
        ? [
            ['Head armor', h => (HATS[h.k].armor + (h.up?.harm || 0)) * holdK(h.cond, HATS[h.k].g || 2), 75],
            ['Snag resist', h => ((HATS[h.k].env + (h.up?.henv || 0)) * h.cond) / 100, 50],
            ['Weight', h => HATS[h.k].kg * 10, 60, 1]
          ]
        : [
            ['Armor', s => (SUITS[s.k].armor + s.up.arm * 6) * armK(s), 100],
            ['Snag resist', s => (SUITS[s.k].env + s.up.lin * 8) * fabK(s), 75],
            ['Carry', s => SUITS[s.k].carry + s.up.har * 5, 70]
          ];
  return `<div class="stats">${rows
    .map(([l, f, m, low]) => {
      const a = f(i),
        b = cmp ? f(cur) : a,
        d = Math.round(a - b);
      return `<div><span>${l}</span><i class="bar"><b style="width:${clamp((Math.min(a, b) / m) * 100, 1, 100)}%"></b>${d ? `<b class="${d > 0 === !low ? 'up' : 'dn'}" style="width:${clamp((Math.abs(a - b) / m) * 100, 0, 100 - (Math.min(a, b) / m) * 100)}%"></b>` : ''}</i><small>${low ? (a / 10).toFixed(1) + ' kg' : Math.round(a)}${d ? ` <span class="${d > 0 === !low ? 'ok' : 'bad'}">${d > 0 ? '+' : ''}${low ? (d / 10).toFixed(1) : d}</span>` : ''}</small></div>`;
    })
    .join('')}</div>${cmp ? `<small>Compared with your ${nameOf(cur).toLowerCase()}.</small>` : ''}`;
}
function sheet(i, extra) {
  if (!i)
    return '<aside class="sheet none"><p>Select anything to inspect it. Items it can combine with light up. Hold and drag to move, equip or combine.</p></aside>';
  const D = ITEMS[i.k],
    q = !i.id && ['med', 'food', 'gear'].includes(D?.t);
  return `<aside class="sheet"><header><div class="big">${art(i)}</div><div><h2>${nameOf(i)}${tierTag(i)}</h2><small>${kgOf(i).toFixed(1)} kg, worth ${money(valOf(i) * (i.lot || i.n || 1))}</small></div><button class="x" data-a="sel" data-v="${sel}" aria-label="Close details">Close</button></header>${extra ?? (i.gun || i.suit || i.hat ? statBars(i) : '')}${extra !== undefined ? '' : detail(i)}${extra === undefined && q ? `<div class="acts"><small>Quick slot</small>${[0, 1, 2, 3, 4].map(n => btn('quick', n + 1, i.k, n, 0, G.quick[n] === i.k ? 'on' : '')).join('')}</div>` : ''}</aside>`;
}
const weightBar = () =>
  `<div class="kg"><i class="bar ${S.kg > S.carry ? 'bad' : S.kg > S.carry * 0.8 ? 'mid' : ''}"><b style="width:${clamp((S.kg / S.carry) * 100, 0, 100)}%"></b></i><span class="${S.kg > S.carry ? 'bad' : ''}">${S.kg.toFixed(1)} / ${S.carry.toFixed(0)} kg</span><span class="${S.crowd ? 'bad' : ''}">${S.used} / ${S.rows} rows</span></div>`;
let packHead = () =>
  `<div class="ph"><h3>${filt === 'all' ? 'Pack' : CHIPS[filt]}</h3>${weightBar()}${btn('sort', 'Sort')}${view?.mode === 'sell' ? btn('qs', 'One-tap sell ' + (SET.qs ? 'on' : 'off'), '', '', 0, SET.qs ? 'on' : '') : view ? '' : btn('qt', QT ? 'Done' : 'Take apart', '', '', 0, QT ? 'on' : '')}</div><div class="ichips">${Object.keys(
    CHIPS
  )
    .map(
      k =>
        `<button data-a="filt" data-v="${k}" class="${filt === k ? 'on' : ''}" aria-label="${CHIPS[k]}" title="${CHIPS[k]}" aria-pressed="${filt === k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${CHIPI[k]}"/></svg></button>`
    )
    .join('')}</div>`;
PAGE.pack = () => {
  const s = theSel(),
    belts = Math.max(1, S.slots);
  return `<div class="inv"><section class="eq">${slot('g0', 'Gun 1', G.guns[0], 'gunslot' + (G.cur === 0 ? ' cur' : ''))}${slot('g1', 'Gun 2', G.guns[1], 'gunslot' + (G.cur === 1 ? ' cur' : ''))}${slot('head', 'Head', G.head, 'headslot')}${slot('back', 'Back', G.back, 'backslot')}${slot('suit', 'Suit', G.suit, 'suitslot')}<div class="doll" data-slot="body">${figure(1)}<small>${money(G.cash)}</small></div>
  <div class="mini bt"><small>Belt: drift and hides</small><div>${Array.from({ length: Math.max(4, belts) }, (_, n) => (n < belts ? slot('belt', '', G.belt[n], 'sq') : '<div class="slot sq shut"></div>')).join('')}${slot('dtool', 'Tool', G.dtool, 'sq dtool')}</div></div><div class="mini"><small>Quick slots</small><div>${G.quick
    .map((k, n) => {
      const it = { k, n: count(k) };
      return `<div class="slot sq q" data-slot="q${n}">${k ? art(it) + `<u>${it.n}</u>` : ''}</div>`;
    })
    .join('')}</div></div></section>
  <section class="pk">${S.loose ? `<p class="bad">${S.loose} loose drift ${S.loose > 1 ? 'are' : 'is'} leaking silt into you. ${count('tin') ? btn('tinall', 'Put in tins') : 'Carry lead tins and put it in them.'}</p>` : ''}${packHead()}${gridOf(G.inv, 'inv', S.rows)}${S.crowd ? '<p class="bad">Out of pack space: the striped rows slow you down like extra weight. Wear a bigger pack or drop something.</p>' : ''}<div class="slot ground" data-slot="ground"><small>Drag here to drop on the ground</small></div></section>${sheet(s)}</div>`;
};
VIEW.loot = () => {
  const few =
    view.c.inv.some(i => i.gun || i.suit || i.hat || i.pack) &&
    view.c.inv.some(i => !(i.gun || i.suit || i.hat || i.pack));
  return `<div class="lt_"><section><div class="ph"><h2${view.c.tier ? ` style="color:${TIER[view.c.tier].c}"` : ''}>${view.c.name}</h2><small>${LSTRIP ? 'Tap to take one apart' : 'Tap to take one'}</small>${view.c.inv.some(canStrip) ? btn('lstrip', LSTRIP ? 'Done' : 'Take apart', '', '', 0, LSTRIP ? 'on' : '') : ''}</div>${gridOf(view.c.inv, 'loot', 4)}</section><section><div class="ph"><h3>Pack</h3>${weightBar()}</div>${gridOf(G.inv, 'inv', 4)}</section></div><div id="thumbs"><button id="ta" data-a="lootall">Take all</button>${few ? '<button id="ts" data-a="lootammo">Small items</button>' : ''}${view.c.inv.some(stripsWell) ? '<button id="tz" data-a="lootstrip">Take apart all</button>' : ''}<button id="tx" data-a="close">Leave</button></div>`;
}; // Take all sits exactly where Fire does
let SORTED = 0;
const CHESTOFF = 0;
const oldTrade = VIEW.trade;
VIEW.trade = () => {
  const f = view.f,
    m = view.mode || (view.remote ? 'buy' : 'jobs'),
    F = FACTIONS[f];
  if (m === 'jobs') return oldTrade();
  const M = view.remote ? ['buy', 'sell'] : ['jobs', 'buy', 'sell'],
    L = stockOf(f),
    it = m === 'buy' ? L[shopSel] : theSel() && G.inv.includes(theSel()) ? theSel() : null;
  let ex;
  if (it && m === 'buy') {
    const p = priceBuy(it, f);
    ex =
      (it.gun || it.suit || it.hat ? statBars(it) : `<p>${it.part ? '' : defOf(it).d || ''}</p>`) +
      `<div class="acts">${btn('buy', `Buy${it.lot > 1 ? ' ' + it.lot : ''} for ${money(p)}`, shopSel, '', G.cash < p || lockedAt(it, f), 'go')}</div>${lockedAt(it, f) ? '' : short(p)}${lockedAt(it, f) ? `<small class="bad">Reach ${RANKS[needOf(it)]} with them to buy ${view.smith ? 'this' : 'these'}.</small>` : ''}`;
  }
  if (it && m === 'sell') {
    const p = priceSell(it, f),
      v = it.id || it.k;
    ex =
      (it.gun || it.suit || it.hat ? statBars(it) : it.drift ? `<p>${fxs(it)}</p>` : `<p>${defOf(it).d || ''}</p>`) +
      (it.k === 'plate'
        ? '<p>Not for sale.</p>'
        : `<div class="acts">${btn('sell', 'Sell for ' + money(p), v, '', 0, 'go')}${it.n > 1 ? btn('sell', `Sell all ${it.n} for ${money(p * it.n)}`, v, 1) : ''}</div>`);
  }
  return `${view.med || view.smith ? '' : `<div class="ph">${emblem(f, 'emb side')}<h2>${view.e ? view.e.nm : F.name}</h2></div><p class="sum">${money(G.cash)}<span>${view.e ? RANKS[view.e.rk] : 'Standing ' + Math.round(G.rep[f]) + (homeCut(f) ? `, ${RANKS[rankOf(f)]} ${rankOf(f) * 5}% better` : '')}</span></p>`}${view.med || view.smith ? '' : `<div class="seg">${M.map(k => btn('mode', { jobs: 'Jobs', buy: 'Buy', sell: 'Sell' }[k], k, '', 0, m === k ? 'on' : '')).join('')}</div>`}<div class="shop"><section>${m === 'buy' && !view.med && !view.e ? `<p class="rst">New stock in ${restIn(f)}</p>` : ''}${m === 'buy' ? `<div class="acts srt">${btn('sort', 'Sort')}</div>` + gridOf(L, 'shop', 5, i => (lockedAt(i, f) ? { lot: i.lot, price: RANKS[needOf(i)], lock: 1 } : { lot: i.lot, price: money(priceBuy(i, f)), poor: G.cash < priceBuy(i, f) })) : packHead() + gridOf(G.inv, 'inv', 5, i => ({ price: i.k === 'plate' ? '' : money(priceSell(i, f)) }))}</section>${it ? sheet(it, ex) : '<aside class="sheet none"><p>Select an item to see its details and price.</p></aside>'}</div>`;
};
Object.assign(ACT, {
  filt(v) {
    filt = v;
  },
  sort() {
    SORTED = 1;
    const o = Object.keys(CHIPS),
      sz = i => sizeOf(i)[0] * sizeOf(i)[1],
      by = (a, b) => o.indexOf(KIND(a)) - o.indexOf(KIND(b)) || sz(b) - sz(a) || ORDER(a) - ORDER(b);
    if (view?.mode === 'buy' || (view?.remote && !view.mode) || (view?.t === 'chest' && !CHESTOFF)) {
      const Z = view.t === 'chest' ? chestOf(view.f) : stockOf(view.f),
        was = view.t !== 'chest' && shopSel !== null ? Z[shopSel] : null;
      for (const i of Z) delete i.gx;
      const q = [...Z].sort(by),
        P = [];
      for (const i of q) {
        P.push(i);
        layout(P, 1);
      }
      Z.splice(0, Z.length, ...P);
      if (was) shopSel = Z.indexOf(was);
      if (view.t !== 'chest') {
        msg = '';
        return;
      }
    }
    const L = [...G.inv].sort(by);
    for (const i of L) delete i.gx;
    const P = [];
    for (const i of L) {
      P.push(i);
      layout(P, 1);
    }
    G.inv = P;
    msg = '';
  },
  quick(v, n) {
    G.quick = G.quick.map(k => (k === v ? '' : k));
    G.quick[n] = v;
  },
  set(k, v) {
    SET[k] = k === 'bright' || k === 'gfx' ? +v : SET[k] ? 0 : 1;
    if (k === 'flash' || k === 'shake') SET.own = 1;
    saveSettings();
    document.body.classList.toggle('lefty', !!SET.lefty);
    document.documentElement.classList.toggle('lefty', !!SET.lefty);
    document.documentElement.classList.toggle('nograin', !SET.grain);
    if (k === 'gfx') {
      climbed = 0;
      setLevel();
      size();
    }
  },
  take(n) {
    ACT.loot(n);
  }
});
{
  const m0 = ACT.mode;
  ACT.mode = v => {
    m0(v);
    shopSel = null;
  };
  const b0 = ACT.buy;
  ACT.buy = v => {
    const n = stockOf(view.f).length;
    b0(v);
    if (stockOf(view.f).length < n) shopSel = null;
  };
  const s0 = ACT.sell;
  ACT.sell = (v, a) => {
    s0(v, a);
    if (!find(v)) sel = null;
  };
  const h0 = PAGE.help;
  PAGE.help = () =>
    `<h3>Display</h3><div class="acts">${[
      [0.8, 'Darker'],
      [1, 'Normal'],
      [1.45, 'Brighter']
    ]
      .map(([v, l]) => btn('set', l, 'bright', v, 0, SET.bright === v ? 'on' : ''))
      .join('')}</div><div class="acts">${[
      [0, 'Graphics: auto'],
      [1, 'Low'],
      [3, 'Medium'],
      [2, 'High']
    ]
      .map(([v, l]) => btn('set', l, 'gfx', v, 0, (SET.gfx || 0) === v ? 'on' : ''))
      .join(
        ''
      )}</div><div class="acts">${btn('set', 'Film grain ' + (SET.grain ? 'on' : 'off'), 'grain')}${btn('set', 'Screen shake ' + (SET.shake ? 'on' : 'off'), 'shake')}${btn('set', 'Lightning ' + (SET.flash ? 'on' : 'off'), 'flash')}${btn('set', 'Blood: ' + (SET.blood ? 'full' : 'reduced'), 'blood')}${btn('set', 'Move with ' + (SET.lefty ? 'right' : 'left') + ' thumb', 'lefty')}</div>${h0()}`;
}
function useQuick(n) {
  const k = G.quick[n];
  if (!k) return note('Empty slot. Assign one in your pack.');
  if (k === 'chalk') return throwChalk();
  if (!count(k)) return note('Out of ' + ITEMS[k].name.toLowerCase() + '.');
  msg = '';
  if (useMed(ITEMS[k], k)) {
    take(k);
    stats();
    eat(k);
    note('Used ' + ITEMS[k].name.toLowerCase() + '.');
  } else note(msg || 'Not needed.');
}

/* ---------- drag and drop ---------- */
const PB = $('#pb');
let QPICK = -1;
let tapCell = r => {
  if (QPICK >= 0) return fillSlot(r);
  if (r.src === 'loot') {
    ACT.loot1(r.idx);
  } else if (r.src === 'chest') ACT.unlock(r.idx);
  else if (view?.t === 'chest') ACT.lock(r.i.id || r.i.k);
  else if (QT && r.src === 'inv') {
    if (canStrip(r.i)) ACT.strip(r.i.id);
  } else if (SET.qs && view?.mode === 'sell' && r.src === 'inv') ACT.sell(r.i.id || r.i.k, 1);
  else if (r.src === 'shop') {
    shopSel = shopSel === r.idx ? null : r.idx;
    msg = '';
  } else {
    ACT.sel(r.i.id || r.i.k);
  }
  if (!$('#panel').hidden) render();
};
PB.addEventListener('click', e => {
  const c = e.target.closest('.ci');
  if (!c) {
    const q = e.target.closest('.q');
    if (q) {
      const k = G.quick[+q.dataset.slot[1]];
      if (k && count(k)) {
        sel = k;
        render();
      }
    }
    return;
  }
  if (c.dataset.moved) return;
  tapCell(REG[c.dataset.n]);
});
PB.addEventListener('pointerdown', e => {
  const c = e.target.closest('.ci');
  if (!c || e.button > 0) return;
  const r = REG[c.dataset.n];
  if (r.src === 'shop' || r.src === 'chest' || view?.t === 'chest' || QT) return;
  const b = boxOf(c);
  drag = {
    c,
    r,
    x: lx(e),
    y: ly(e),
    ox: lx(e) - b.left,
    oy: ly(e) - b.top,
    on: false,
    id: e.pointerId,
    w: b.width,
    h: b.height,
    touch: e.pointerType !== 'mouse'
  };
  if (drag.touch) drag.t = setTimeout(() => drag && begin(), 230);
});
function begin() {
  if (drag.on) return;
  drag.on = true;
  buzz(12);
  const g = (drag.g = document.createElement('div'));
  g.className = 'ghost';
  const [w, h] = sizeOf(drag.r.i),
    k = cellPx();
  g.style.width = w * k + 'px';
  g.style.height = h * k + 'px';
  if (drag.r.src === 'eq') {
    drag.ox = (w * k) / 2;
    drag.oy = (h * k) / 2;
  }
  g.innerHTML = art(drag.r.i);
  document.body.append(g);
  drag.c.classList.add('lift');
  drag.c.dataset.moved = 1;
  move(drag.x, drag.y);
}
const cellPx = () => {
  const g = $('#pb .grid') || $('.grid');
  return g ? boxOf(g).width / COLSN : 40;
}; // as it is on the screen, whatever the menu has been scaled to
function targetAt(x, y) {
  const els = elsAt(x, y);
  for (const el of els) {
    const c = el.closest?.('.ci');
    if (c && c !== drag.c) {
      const o = REG[c.dataset.n];
      if (o && ['inv', 'eq', 'stash'].includes(o.src) && combo(drag.r.i, o.i)) return { c, o };
    }
  }
  for (const el of els) {
    const s = el.closest?.('.slot[data-slot]'); // a slot your suit does not have is not a slot
    if (s) return { s };
    const g = el.closest?.('.grid');
    if (g) return { g };
  }
  return null;
}
const slotOk = (id, i) =>
  id === 'relay'
    ? i.k === 'relay'
    : id[0] === 'g' && id !== 'ground'
      ? i.gun
      : id === 'suit'
        ? i.suit
        : id === 'head'
          ? i.hat
          : id === 'back'
            ? i.pack
            : id === 'belt'
              ? i.drift || i.hide
              : id === 'dtool'
                ? i.k === 'dtool'
                : id[0] === 'q'
                  ? !i.id && ['med', 'food', 'gear'].includes(ITEMS[i.k]?.t)
                  : id === 'ground';
function move(x, y) {
  drag.x = x;
  drag.y = y;
  drag.g.style.transform = `translate(${x - drag.ox}px,${y - drag.oy - (drag.touch ? 26 : 0)}px)`;
  document.querySelectorAll('.hov').forEach(e => e.classList.remove('hov'));
  const t = targetAt(x, y);
  if (t?.c) t.c.classList.add('hov');
  if (t?.s && slotOk(t.s.dataset.slot, drag.r.i)) t.s.classList.add('hov');
  const r = boxOf(PB);
  if (y > r.bottom - 40) PB.scrollTop += 9;
  if (y < r.top + 40) PB.scrollTop -= 9;
}
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.on) {
    const d = hyp(lx(e) - drag.x, ly(e) - drag.y);
    if (drag.touch) {
      if (d > 9) {
        clearTimeout(drag.t);
        drag = null;
      }
      return;
    }
    if (d < 6) return;
    begin();
  }
  move(lx(e), ly(e));
});
PB.addEventListener(
  'touchmove',
  e => {
    if (drag?.on) e.preventDefault();
  },
  { passive: false }
);
PB.addEventListener('contextmenu', e => {
  if (e.target.closest('.ci')) e.preventDefault();
});
const cancel = () => {
  if (!drag) return;
  clearTimeout(drag.t);
  drag.g?.remove();
  drag = null;
};
addEventListener('pointercancel', cancel);
addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  clearTimeout(drag.t);
  if (!drag.on) {
    drag = null;
    return;
  }
  const d = drag,
    t = targetAt(lx(e), ly(e));
  cancel();
  if (t) drop(d, t, lx(e), ly(e));
  if (!$('#panel').hidden) render();
});
function drop(d, t, x, y) {
  const { i, src } = d.r,
    v = i.id || i.k;
  msg = '';
  if (src === 'loot') {
    if (t.g?.dataset.g === 'inv' || t.o) ACT.loot(view.c.inv.indexOf(i));
    return;
  }
  if (t.o) {
    const c = combo(i, t.o.i);
    if (c[0] === 'temper' && !atBench()) {
      msg = 'Temper drift at a bench or with a technician.';
      return;
    }
    ACT[c[0]](c[1], c[2]);
    return;
  }
  if (t.s) {
    const id = t.s.dataset.slot;
    if (!slotOk(id, i)) return;
    if (id === 'ground') {
      if (src === 'eq') ACT.off(v);
      const q = find(v);
      if (q) ACT.drop(v);
    } else if (id[0] === 'q') ACT.quick(i.k, +id[1]);
    else if (id[0] === 'g') {
      const n = +id[1];
      if (src === 'eq') {
        if (G.guns[n] !== i) G.guns.reverse();
      } else ACT.equip(v, n);
    } else if (src !== 'eq') ACT.equip(v);
    return;
  }
  if (t.g) {
    const to = t.g.dataset.g;
    if (src === 'eq') ACT.off(v);
    else if (to !== src && ['inv', 'stash'].includes(to) && ['inv', 'stash'].includes(src)) {
      rm(i);
      if (i.id) (to === 'inv' ? G.inv : G.stash).push(i);
      else give(i.k, i.n, to === 'inv' ? G.inv : G.stash);
    }
    const b = boxOf(t.g),
      k = cellPx(),
      [w] = sizeOf(i),
      L = to === 'stash' ? G.stash : G.inv,
      q = L.find(o => o === i) || L.find(o => o.k === i.k && !o.id);
    if (q) {
      q.gx = clamp(Math.round((x - d.ox - b.left) / k), 0, COLSN - w);
      q.gy = Math.max(0, Math.round((y - d.oy - (d.touch ? 26 : 0) - b.top) / k));
      const n = L.indexOf(q);
      L.splice(n, 1);
      L.unshift(q);
    }
  }
}
