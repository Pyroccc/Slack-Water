// Slack Water: the single new-game menu. Faction, starting block and a points loadout on one page.
const POOL = [
  // key, points, how many you get, most you can take, category
  ['tender', 12, 1, 1, 'gun'],
  ['kestrel', 16, 1, 1, 'gun'],
  ['pepper', 10, 1, 1, 'gun'],
  ['stoop', 18, 1, 1, 'gun'],
  ['rowhouse', 17, 1, 1, 'gun'],
  ['mender', 21, 1, 1, 'gun'],
  ['drayman', 30, 1, 1, 'gun'],
  ['taconic', 34, 1, 1, 'gun'],
  ['trolley', 36, 1, 1, 'gun', 'meri'],
  ['shuttle', 40, 1, 1, 'gun', 'coll'],
  ['laureate', 46, 1, 1, 'gun', 'lock'],
  ['sexton', 42, 1, 1, 'gun', 'whel'],
  ['ninth', 62, 1, 1, 'gun', 'cord'],
  ['a38s', 3, 12, 6, 'ammo'],
  ['a9s', 4, 15, 6, 'ammo'],
  ['a12s', 5, 8, 6, 'ammo'],
  ['a30s', 6, 10, 6, 'ammo'],
  ['a556s', 8, 15, 6, 'ammo', 'cord'],
  ['a38h', 8, 12, 3, 'ammo'],
  ['a9h', 9, 15, 3, 'ammo'],
  ['a12h', 10, 8, 3, 'ammo'],
  ['bandage', 2, 1, 8, 'med'],
  ['kit', 6, 1, 4, 'med'],
  ['aspirin', 2, 2, 5, 'med'],
  ['antib', 6, 3, 3, 'med'],
  ['alcohol', 2, 5, 2, 'med'],
  ['dband', 3, 1, 6, 'med'],
  ['flush', 5, 1, 3, 'med'],
  ['trauma', 14, 1, 2, 'med', 'meri'],
  ['bread', 2, 1, 6, 'food'],
  ['stew', 3, 1, 5, 'food'],
  ['water', 2, 1, 6, 'food'],
  ['coffee', 3, 1, 4, 'food'],
  ['satchel', 5, 1, 1, 'wear'],
  ['coat', 8, 1, 1, 'wear'],
  ['wax', 28, 1, 1, 'wear'],
  ['vest', 50, 1, 1, 'wear'],
  ['cap', 2, 1, 1, 'wear'],
  ['mask', 12, 1, 1, 'wear'],
  ['pot', 16, 1, 1, 'wear'],
  ['visor', 26, 1, 1, 'wear', 'whel'],
  ['oilhood', 5, 1, 1, 'wear'],
  ['hardhat', 9, 1, 1, 'wear'],
  ['apron', 14, 1, 1, 'wear'],
  ['linesman', 30, 1, 1, 'wear'],
  ['riotv', 38, 1, 1, 'wear', 'cord'],
  ['survsuit', 48, 1, 1, 'wear', 'surv'],
  ['umech', 14, 1, 2, 'mod'],
  ['ubody', 14, 1, 2, 'mod'],
  ['uopt', 14, 1, 2, 'mod'],
  ['gk1', 8, 1, 3, 'mod'],
  ['sk1', 7, 1, 2, 'mod'],
  ['uarm', 14, 1, 1, 'mod'],
  ['ulin', 14, 1, 1, 'mod', 'lock'],
  ['sound1', 8, 1, 1, 'gear'],
  ['sound2', 30, 1, 1, 'gear', 'surv'],
  ['tin', 5, 1, 4, 'gear'],
  ['chalk', 1, 5, 4, 'gear'],
  ['matches', 2, 1, 4, 'gear'],
  ['knife', 7, 1, 1, 'gear'],
  ['whet', 4, 1, 2, 'gear'],
  ['amk', 5, 1, 1, 'gear'],
  ['axe', 7, 1, 1, 'gear'],
  ['tool1', 26, 1, 1, 'gear', 'pick'],
  ['fork', 24, 1, 1, 'gear', 'calm']
].map(([k, p, lot, max, cat, only]) => ({ k, p, lot, max, cat, only }));
const CATS = {
  gun: 'Guns',
  wear: 'Armor',
  ammo: 'Ammo',
  med: 'Medicine',
  food: 'Food',
  mod: 'Mods and kits',
  gear: 'Gear'
};
const PERK = {
  pick: ['gear', 'Gear costs 30% less.'],
  lock: ['wear', 'Armor costs 30% less.'],
  cord: ['ammo', 'Ammo costs 30% less.'],
  surv: ['med', 'Medicine costs 30% less.'],
  whel: ['mod', 'Mods and kits cost 30% less.'],
  coll: [
    'gun',
    'Hated, and used to it. Guns cost 30% less, 12 extra points, twice the cash off bodies, 10% less damage from people, and hired hands cost half.'
  ],
  meri: [
    '',
    'Hated, and well funded. 20 extra points, everything costs 10% less and sells for 10% more, 10% less damage from people, and armor wears a third slower.'
  ],
  calm: ['food', 'Food costs 30% less, and tuning forks are for sale.']
};
const ONLYT = {
  pick: 'Hand tools',
  lock: 'Lead lining',
  cord: 'Ninth-issue carbine and 5.56',
  surv: 'Survey sounder',
  whel: 'Sexton pump gun and welding visor',
  coll: 'Shuttle submachine gun',
  meri: 'Trauma pack',
  calm: 'Tuning fork'
};
const PLANS = {
  Balanced: [
    'tender',
    'a38s*3',
    'coat',
    'satchel',
    'matches',
    'knife',
    'bandage*3',
    'kit',
    'aspirin',
    'bread',
    'water*2',
    'sound1',
    'tin',
    'whet',
    'cap',
    'chalk',
    'bread',
    'a38s'
  ],
  Fighter: [
    'stoop',
    'a12s*4',
    'coat',
    'satchel',
    'matches',
    'knife',
    'pot',
    'bandage*3',
    'kit',
    'water',
    'bread',
    'sound1',
    'a12s',
    'aspirin'
  ],
  Scavenger: [
    'kestrel',
    'a9s*2',
    'coat',
    'satchel',
    'matches',
    'sound1',
    'tin*3',
    'chalk*4',
    'knife',
    'bandage*2',
    'hardhat',
    'flush',
    'water',
    'bread',
    'aspirin'
  ],
  Marksman: [
    'taconic',
    'a30s*3',
    'coat',
    'matches',
    'knife',
    'bandage*2',
    'water',
    'bread',
    'sound1',
    'satchel',
    'cap',
    'chalk'
  ]
};
let bag = {},
  cat = 'gun',
  startB = null;
const OWN0 = firstOwn(),
  poolOf = k => POOL.find(q => q.k === k);
const costOf = q => Math.max(1, Math.round(q.p * (PERK[chosen][0] === q.cat ? 0.7 : 1))),
  stS = () => stand(f => startRep(chosen, f), chosen);
const CATIC = {
  gun: '<path d="M2 8h15l2-2h3v5h-7l-1 2h-3l-2 6H5l2-7H2z"/>',
  ammo: '<path d="M5 21V10q0-5 2.500-7Q10 5 10 10v11zM14 21V10q0-5 2.500-7Q19 5 19 10v11z"/>',
  med: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  food: '<path d="M4 10q0-5 8-5t8 5q0 2-1.500 2.500V20h-13v-7.500Q4 12 4 10z"/>',
  wear: '<path d="M12 2l8 3v7q0 7-8 10-8-3-8-10V5z"/>',
  mod: '<path d="M21 6.500a5.500 5.500 0 01-7.300 5.200L7 18.500A2.500 2.500 0 113.500 15l6.800-6.700A5.500 5.500 0 0117.500 1.200L14.300 4.500l1 3.200 3.200 1z"/>',
  gear: '<path d="M8 6q0-4 4-4t4 4h2q2 0 2 2v12q0 2-2 2H6q-2 0-2-2V8q0-2 2-2zm2 0h4q0-2-2-2t-2 2zM8 12h8v5H8z"/>'
};
const FARB = 25,
  turf = () => stS()(OWN0[startB.c + ',' + startB.r]),
  farOf = (f, b) => {
    const c = campOf(f),
      m = mid(b);
    return b.f === f || b.an === f ? 0 : hyp(m.x - c.x, m.y - c.y);
  },
  FAR = {},
  farMax = f => (FAR[f] ??= Math.max(...blocks.filter(b => !b.silt).map(b => farOf(f, b)))),
  risk = () => {
    const d = farOf(chosen, startB);
    return d ? Math.max(1, Math.round((FARB * d) / farMax(chosen))) : 0;
  }; // the further from home you start, the more you carry
const total = () => 88 + (chosen === 'meri' ? 20 : chosen === 'coll' ? 12 : 0) + risk(),
  spent = () => Object.entries(bag).reduce((a, [k, n]) => a + costOf(poolOf(k)) * n, 0),
  left = () => total() - spent();
const asItem = q =>
  GUNS[q.k]
    ? { k: q.k, gun: 1, mag: 0 }
    : SUITS[q.k]
      ? { k: q.k, suit: 1 }
      : PACKS[q.k]
        ? { k: q.k, pack: 1 }
        : HATS[q.k]
          ? { k: q.k, hat: 1 }
          : { k: q.k, n: q.lot };
const same = q => (GUNS[q.k] ? 2 : SUITS[q.k] || HATS[q.k] || PACKS[q.k] ? 1 : 0); // two guns, one suit, one hat
const group = q =>
  Object.keys(bag).filter(k => (GUNS[q.k] ? GUNS[k] : SUITS[q.k] ? SUITS[k] : PACKS[q.k] ? PACKS[k] : HATS[k]));
function addTo(k, quiet) {
  const q = poolOf(k);
  if (!q || (q.only && q.only !== chosen)) return 'locked';
  if ((bag[k] || 0) >= q.max) return 'max';
  if (same(q)) {
    const g = group(q);
    if (g.length >= same(q)) {
      if (quiet || same(q) === 2) return 'full';
      const back = costOf(poolOf(g[0]));
      if (left() + back < costOf(q)) return 'poor';
      delete bag[g[0]];
    }
  }
  if (left() < costOf(q)) return 'poor';
  bag[k] = (bag[k] || 0) + 1;
  if (!quiet) foley(asItem(q));
  return '';
}
function randomKit(full) {
  // spend the points on whatever comes up; the second kind makes sure of a gun with rounds, armor and a helmet first
  bag = {};
  const can = f => POOL.filter(q => (!q.only || q.only === chosen) && f(q)),
    some = L => (L.length ? L[Math.floor(Math.random() * L.length)] : null),
    T = total();
  if (full) {
    const suit0 = Math.min(...can(q => SUITS[q.k]).map(costOf)),
      hat0 = Math.min(...can(q => HATS[q.k]).map(costOf)),
      gun = some(can(q => GUNS[q.k] && costOf(q) <= T * 0.5));
    addTo(gun.k, true);
    const am =
      can(q => ITEMS[q.k]?.cal === GUNS[gun.k].cal && /s$/.test(q.k))[0] ||
      some(can(q => ITEMS[q.k]?.cal === GUNS[gun.k].cal));
    for (let i = 0; i < 2; i++) addTo(am.k, true);
    addTo(some(can(q => SUITS[q.k] && costOf(q) <= Math.max(suit0, (left() - hat0) * 0.7))).k, true);
    addTo(some(can(q => HATS[q.k] && costOf(q) <= Math.max(hat0, left() * 0.6))).k, true);
  }
  for (let i = 0; i < 400 && left() > 0; i++) {
    const q = some(can(q => costOf(q) <= left()));
    if (!q) break;
    if (
      (GUNS[q.k] && Math.random() < 0.6) ||
      (ITEMS[q.k]?.cal && !group({ k: 'tender' }).some(g => GUNS[g].cal === ITEMS[q.k].cal))
    )
      continue;
    if (same(q) === 1 && group(q).length) continue;
    addTo(q.k, true);
    if (GUNS[q.k] && bag[q.k] && !Object.keys(bag).some(a => ITEMS[a]?.cal === GUNS[q.k].cal)) {
      const am = can(a => ITEMS[a.k]?.cal === GUNS[q.k].cal && costOf(a) <= left())[0];
      if (am) addTo(am.k, true);
      else {
        delete bag[q.k];
        if (i > 390) break;
      }
    }
  }
}
function plan(n) {
  bag = {};
  for (const e of PLANS[n]) {
    const [k, c] = e.split('*');
    for (let i = 0; i < (+c || 1); i++) addTo(k, true);
  }
}
const kitKg = () =>
    Object.entries(bag).reduce(
      (a, [k, n]) => a + (defOf(asItem(poolOf(k))).kg ?? 0.4) * n * (same(poolOf(k)) ? 1 : poolOf(k).lot),
      0
    ),
  kitCarry = () => 20 + (SUITS[group({ k: 'coat' })[0]]?.carry || 0) + (PACKS[group({ k: 'ruck' })[0]]?.carry || 0);

/* ---------- drawing the menu ---------- */
let say = '',
  SMV = null;
drawPick = () => {
  startB ??= baseOf(chosen);
  if (!Object.keys(bag).length && !drawPick.done) {
    plan('Balanced');
    drawPick.done = 1;
  }
  fcFit();
  drawFac();
  drawPlace();
  drawKit();
};
/* the menu is patched in place, so what did not change stays put and what did can ease into it */
const moKey = n => {
  if (n.nodeType !== 1) return '#' + n.nodeType;
  const D = n.dataset,
    q = D.f ?? D.c ?? D.b ?? D.p ?? D.add ?? D.sub ?? D.s;
  return (
    n.nodeName +
    (q !== undefined
      ? ':' + q
      : n.className?.startsWith?.('pc')
        ? ':' + n.querySelector('[data-add]')?.dataset.add
        : '')
  );
};
function moSync(a, b) {
  for (const { name, value } of [...b.attributes])
    if (a.getAttribute(name) !== value)
      a.setAttribute(name, name === 'class' && a.classList.contains('pf') ? value + ' pf' : value);
  for (const { name } of [...a.attributes])
    if (!b.hasAttribute(name) && !(name === 'class' && a.classList.contains('pf'))) a.removeAttribute(name);
  moKids(a, b);
}
function moKids(el, t, top) {
  const pool = {};
  for (const n of el.childNodes) (pool[moKey(n)] ??= []).push(n);
  let at = el.firstChild;
  for (const b of [...t.childNodes]) {
    const a = pool[moKey(b)]?.shift();
    if (!a) {
      if (top && b.classList) b.classList.add('ent');
      el.insertBefore(b, at);
      continue;
    }
    if (a === at) at = at.nextSibling;
    else el.insertBefore(a, at);
    if (a.nodeType !== 1) {
      if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    } else if (a.namespaceURI !== 'http://www.w3.org/1999/xhtml' || a.nodeName === 'svg') {
      if (a.outerHTML !== b.outerHTML) a.replaceWith(b);
    } else moSync(a, b);
  }
  for (const k in pool) for (const n of pool[k]) n.remove();
}
function mo(el, html) {
  if (el._mo === html) return;
  el._mo = html;
  const t = document.createElement('div');
  t.innerHTML = html;
  moKids(el, t, 1);
}
let fcW = 0;
function fcFit() {
  if (fcW === LW || !$('#fcard').offsetWidth) return;
  fcW = LW;
  const c0 = chosen,
    e = $('#fcard');
  e.style.minHeight = '';
  let h = 0;
  for (const f of FK) {
    chosen = f;
    drawFac(1);
    h = Math.max(h, e.offsetHeight);
  }
  chosen = c0;
  e.style.minHeight = Math.min(h, 460) + 'px';
}
function drawFac(quick) {
  const F = FACTIONS[chosen],
    E = EMB[chosen];
  mo(
    $('#facs'),
    FK.map(
      f =>
        `<button data-f="${f}" aria-pressed="${chosen === f}">${emblem(f)}<b>${FACTIONS[f].name.replace('The ', '')}</b></button>`
    ).join('')
  );
  const fh = `${emblem(chosen, 'emb lg')}<div><h3>${F.name}</h3><small>${F.hq}. Led by ${F.lead}.</small><p><b>${E.beast}.</b> ${E.why}</p></div><p class="lore">${F.lore}</p><p class="perk"><b>${PERK[chosen][1]}</b> Only they sell: ${ONLYT[chosen].toLowerCase().replace('ninth', 'Ninth')}.</p>`;
  if ($('#fcard')._mo !== fh) {
    const e = $('#fcard');
    e._mo = fh;
    e.innerHTML = fh;
    if (!quick) {
      e.classList.remove('sw');
      void e.offsetWidth;
      e.classList.add('sw');
    }
  }
  mo($('#ssides'), sides(stS()));
}
function drawPlace() {
  const st = stS(),
    sm = $('#smap');
  if ($('#splace').hidden) {
    drawWhere(st);
    return;
  }
  if (!sm._glide) {
    zoomable(sm, () => paintMap(sm, { own: OWN0, st: stS(), sel: startB }));
    sm.parentNode.insertAdjacentHTML('beforeend', zoomBtns(0));
  }
  if (!SMV) {
    const w = sm.clientWidth || 340,
      h = sm.clientHeight || 300,
      k = (Math.max(w, h) / RW) * 1.5;
    sm._v = SMV = viewOn(startB.x + 160, startB.y + 160, w, h, k);
  }
  paintMap(sm, { own: OWN0, st, sel: startB });

  drawWhere(st);
  mo(
    $('#sfast'),
    FK.filter(o => st(o) !== 'enemy')
      .map(o => `<button data-b="${o}" class="${startB.f === o ? 'on' : ''}">${BN[o]}</button>`)
      .join('')
  );
}
function drawWhere(st) {
  const f = OWN0[startB.c + ',' + startB.r],
    s = turf(),
    bad = startB.f && s === 'enemy';
  $('#sinfo').innerHTML =
    `<small>You start at</small> <b>${startB.f || startB.an ? FACTIONS[startB.f || startB.an].hq : { grave: 'Oakwood graves', square: 'Monument Square', gas: 'Old gasholder house', campus: 'RPI campus', tene: 'Tenements', store: 'Shop fronts', woods: 'Overgrown lot', approach: 'The Approach', hall: 'Music Hall', chapel: 'Oakwood Chapel', pond: 'Pond', park: 'Parkland', creek: 'Poesten Kill bank', factory: 'Old mill', shell: 'Gutted building', lot: 'Parking lot', green: 'Vacant green', row: 'Rowhouses', field: 'Open field', farm: 'Farmhouse', barn: 'Old barn', orchard: 'Orchard', mire: 'Mire', mall: 'Strip mall' }[startB.k] || 'City block'}</b>, ${hoodAt(startB.c, startB.r)}. ${f ? `Held by ${FACTIONS[f].name} (<span class="${{ you: 'ok', ally: 'ok', wary: 'mid', enemy: 'bad' }[s]}">${{ you: 'your people', ally: 'allies', wary: 'neutral', enemy: 'enemies' }[s]}</span>).` : 'Nobody holds it.'} ${bad ? '<span class="bad">You cannot start inside an enemy base.</span>' : risk() ? `${Math.round(farOf(chosen, startB) / 12).toLocaleString('en-US')} m from your base. <b class="ok">+${risk()} points for the distance.</b>` : startB.f === chosen ? 'You start by the fire. Starting further away gives you more points.' : ''}`;
}
$('#seemap').addEventListener('click', () => {
  const p = $('#splace');
  p.hidden = !p.hidden;
  $('#seemap').setAttribute('aria-expanded', !p.hidden);
  $('#seemap span').textContent = p.hidden ? 'See map and select starting location' : 'Hide the map';
  foley('wood', 0.6);
  if (!p.hidden) {
    SMV = null;
    drawPlace();
  }
});
function drawKit() {
  const L = left(),
    T = total(),
    kg = kitKg(),
    cy = kitCarry(),
    bad = startB.f && turf() === 'enemy';
  mo(
    $('#plans'),
    Object.keys(PLANS)
      .map(p => `<button data-p="${p}">${p}</button>`)
      .join('') +
      '<button data-p="?" class="rnd">Random</button><button data-p="??" class="rnd">Random with gun and armor</button><button data-p="">Clear</button>'
  );
  $('#catn').textContent = CATS[cat];
  mo(
    $('#cats'),
    Object.keys(CATS)
      .map(c => {
        const n = POOL.filter(q => q.cat === c).reduce((a, q) => a + (bag[q.k] || 0), 0);
        return `<button data-c="${c}" class="${cat === c ? 'on' : ''}" aria-label="${CATS[c]}${n ? ', ' + n + ' chosen' : ''}"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${CATIC[c]}</svg>${n ? `<u>${n}</u>` : ''}</button>`;
      })
      .join('')
  );
  mo(
    $('#pool'),
    POOL.filter(q => q.cat === cat && (!q.only || q.only === chosen))
      .map(q => {
        const i = asItem(q),
          D = defOf(i),
          n = bag[q.k] || 0,
          c = costOf(q),
          swap = same(q) === 1 && !n && group(q).length,
          can =
            n < q.max &&
            (swap ? L + costOf(poolOf(group(q)[0])) >= c : L >= c && !(same(q) && group(q).length >= same(q)));
        return `<div class="pc ${n ? 'has' : ''} ${!can && !n ? 'no' : ''}"><button class="pa" data-add="${q.k}" aria-label="Add ${D.name}, ${c} points">${art(i)}${tierNum(i)}</button><div><b>${D.name}${q.lot > 1 ? ' ×' + q.lot : ''}</b><small>${i.gun ? `${CAL[D.cal]}, ${D.dmg}${D.pel ? '×' + D.pel : ''} damage, holds ${D.mag}` : i.suit ? `Armor ${D.armor}, snag resist ${D.env}, +${D.carry} kg` : i.pack ? `+${D.carry} kg and ${D.rows} more pack rows. ${D.d}` : i.hat ? `Head armor ${D.armor}. ${D.d}` : D.d}${q.only ? ' <span class="ok">Only yours.</span>' : ''}</small></div><div class="st"><span class="${L < c && !n ? 'bad' : ''}">${c} pt${c > 1 ? 's' : ''}</span><div><button data-sub="${q.k}" ${n ? '' : 'disabled'} aria-label="Remove ${D.name}">−</button><u>${n}</u><button data-add="${q.k}" ${can ? '' : 'disabled'} aria-label="Add ${D.name}">+</button></div></div></div>`;
      })
      .join('')
  );
  const its = Object.entries(bag).map(([k, n]) => {
      const q = poolOf(k),
        i = asItem(q);
      if (i.n) i.n = q.lot * n;
      return i;
    }),
    rows = layout(its, 3);
  $('#kitgrid').style.setProperty('--r', rows);
  mo(
    $('#kitgrid'),
    its
      .map(i => {
        const [w, h] = sizeOf(i);
        return `<button class="ci ${KIND(i)}" data-sub="${i.k}" aria-label="Remove ${defOf(i).name}" style="left:calc(var(--c)*${i.gx});top:calc(var(--c)*${i.gy});width:calc(var(--c)*${w});height:calc(var(--c)*${h})">${art(i)}${i.n > 1 ? `<u>${i.n}</u>` : ''}</button>`;
      })
      .join('')
  );
  const g = group({ k: 'tender' }),
    warn = !g.length
      ? 'No gun chosen.'
      : g.find(k => !Object.keys(bag).some(a => ITEMS[a]?.cal === GUNS[k].cal))
        ? 'One of your guns has only the rounds already in it.'
        : !bag.knife
          ? 'No knife: you cannot skin creatures without one.'
          : !bag.sound1 && !bag.sound2
            ? 'Without a sounder you cannot find drift.'
            : kg > cy
              ? 'Overloaded: you will move slowly.'
              : 'Tap anything in your kit to put it back.';
  $('#kwarn').textContent = say || warn;
  say = '';
  $('#kkg').textContent = `${kg.toFixed(1)} / ${cy} kg`;
  $('#kkg').className = kg > cy ? 'bad' : '';
  $('#pts').textContent = L;
  $('#ptl').textContent = L < 0 ? 'points over' : `of ${T} points left`;
  $('#pbar').style.width = clamp((L / T) * 100, 0, 100) + '%';
  $('#wb').className = L < 0 ? 'over' : '';
  $('#start').disabled = L < 0 || !!bad;
  $('#start').textContent = bad ? 'Enemy base' : L < 0 ? 'Too many points' : L > 0 ? `Start, keep $${L * 3}` : 'Start';
}
const bump = () => {
  const p = $('#pts');
  p.classList.remove('bump');
  void p.offsetWidth;
  p.classList.add('bump');
};
$('#title').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  audioOn();
  const D = b.dataset.rf ? { f: pick(FK.filter(f => f !== chosen)) } : b.dataset;
  if (D.f) {
    const own = startB?.f === chosen;
    chosen = D.f;
    if (own) startB = baseOf(chosen);
    for (const k in bag) if (poolOf(k).only && poolOf(k).only !== chosen) delete bag[k];
    foley('leather', 0.8);
    drawPick();
  } else if (D.b) {
    startB = baseOf(D.b);
    SMV = null;
    foley('wood', 0.6);
    drawPlace();
    drawKit();
  } else if (D.p !== undefined) {
    bag = {};
    if (D.p === '?' || D.p === '??') randomKit(D.p === '??');
    else if (D.p) plan(D.p);
    foley('leather');
    bump();
    drawKit();
  } else if (D.c) {
    cat = D.c;
    foley('cloth', 0.4);
    drawKit();
  } else if (D.add) {
    const r = addTo(D.add);
    say =
      {
        poor: 'Not enough points for that.',
        full: 'Two guns is the limit. Put one back first.',
        max: 'That is the most you can take.'
      }[r] || '';
    if (r) {
      sfx2('no');
    } else bump();
    drawKit();
  } else if (D.sub) {
    if (!bag[D.sub]) return;
    if (--bag[D.sub] < 1) delete bag[D.sub];
    foley(asItem(poolOf(D.sub)), 0.55);
    bump();
    drawKit();
  }
});
const sfx2 = () => {
  if (AC?.state === 'running') {
    layerT(AC.currentTime, 150, 0.12, 0.2, 'triangle', 105);
  }
};
$('#smap').addEventListener('click', e => {
  if (e.target._moved) return;
  const p = mapHit(e.target, e),
    b = blockAt(clamp(p.x, OX + 1, W - ST - 1), clamp(p.y, 1, H - ST - 1));
  if (b?.silt) {
    sfx2();
    $('#sinfo').innerHTML = `<b>${hoodAt(b.c, b.r)}</b>. Nobody starts in the Siltlands.`;
    return;
  }
  if (b && !b.dn) {
    audioOn();
    startB = b.an ? baseOf(b.an) : b;
    foley('wood', 0.6);
    drawPlace();
    drawKit();
  }
});
addEventListener('resize', () => {
  if (!$('#title').hidden) drawPlace();
});
function applyKit() {
  // turn the points kit into real items
  G.guns = [null, null];
  G.suit = null;
  G.head = null;
  G.back = null;
  G.inv = [];
  let gi = 0;
  for (const [k] of Object.entries(bag)) {
    if (GUNS[k]) {
      const g = newGun(k, 54, 72);
      g.mag = GUNS[k].mag;
      G.guns[gi++] = g;
    } else if (SUITS[k]) G.suit = newSuit(k, 68);
    else if (PACKS[k]) G.back = newPack(k);
    else if (HATS[k]) G.head = newHat(k, 72);
  }
  for (const [k, n] of Object.entries(bag)) {
    const q = poolOf(k);
    if (same(q)) continue;
    const u = ITEMS[k];
    for (let i = 0; i < n; i++) {
      const t = u.t === 'up' ? (u.on === 'gun' ? G.guns[0] : G.suit) : null;
      if (t && !t.tree[u.up + '.1.0']) fitNode(t, u.up, 1, 0);
      else give(k, q.lot);
    }
  } // first mod of each kind comes fitted
  G.matched = 1;
  G.cash = left() * 3 + 35;
  G.quick = [
    ['bandage', 'dband'],
    ['kit', 'trauma'],
    ['aspirin', 'antib'],
    ['bread', 'stew', 'roast'],
    ['water', 'coffee']
  ].map(L => L.find(k => count(k)) || ''); // bandages, meds, ibuprofen, food, water
}
const fireSpot = f => {
  const p = campFire(f);
  for (const r of [62, 78, 96])
    for (let i = 0; i < 12; i++) {
      const a = 0.9 + i * 0.5236,
        x = p.x + Math.cos(a) * r,
        y = p.y + Math.sin(a) * r;
      if (openAt(x, y, 13)) return { x, y };
    }
  return null;
}; // beside the fire in the yard
$('#start').addEventListener('click', () => {
  jammed = false;
  reload = 0;
  trail = [];
  air = 4;
  const m = mid(startB),
    n = node(startB.c, startB.r);
  newGame(chosen, startB.f ? fireSpot(startB.f) || { x: m.x, y: m.y + 40 } : n);
  G.hint = G.hintC = 1;
  play();
  foley(G.guns[0] || 'leather', 1.1);
  hint(
    padLive
      ? 'LS move, RS aim, RT fire'
      : coarse
        ? 'Left thumb moves. Hold Fire to shoot.'
        : `${kn('up')} ${kn('left')} ${kn('down')} ${kn('right')} to move, mouse to aim and fire. ${kn('melee')} to hit, twice to parry. ${kn('stance')} for shooting stance.`,
    6
  );
});

/* ---------- item sounds in play ---------- */
{
  const peek = (n, v) =>
      n === 'loot' ? view?.c?.inv[v] : n === 'buy' ? stockOf(view.f)[v] : n === 'quick' ? { k: v } : find(v),
    vol = { sel: 0.45, quick: 0.5, off: 0.8, drop: 0.9, stash: 0.8, sell: 0.8 };
  for (const n of ['sel', 'equip', 'off', 'drop', 'strip', 'stash', 'buy', 'sell', 'use', 'quick', 'loot']) {
    const f = ACT[n];
    ACT[n] = (v, x) => {
      const i = peek(n, v),
        had = G.inv.length + G.cash,
        s0 = sel;
      f(v, x);
      if (!i || (n === 'buy' && had === G.inv.length + G.cash) || (n === 'sel' && sameId(s0, v))) return;
      if (n === 'use') eat(i.k);
      else if (n === 'strip') {
        foley('apart', 0.9);
        if (['cloth', 'leather', 'tear', 'wood', 'oilskin', 'rubber'].includes(matOf(i))) foley(i, 0.5, 0.07);
      } else foley(i, vol[n] ?? 1);
    };
  }
  const la = ACT.lootall;
  ACT.lootall = () => {
    const L = view.c.inv.slice(0, 5);
    la();
    L.forEach((i, n) => foley(i, 0.6, n * 0.09));
  };
  const ls = ACT.lootammo;
  ACT.lootammo = () => {
    const L = view.c.inv.filter(i => !i.gun && !i.suit && !i.hat && !i.pack).slice(0, 5);
    ls();
    L.forEach((i, n) => foley(i, 0.6, n * 0.09));
  };
  const sw = ACT.swap;
  ACT.swap = (...a) => {
    sw(...a);
    foley('gun');
  };
  const fx_ = ACT.fix;
  ACT.fix = (v, k) => {
    fx_(v, k);
    foley({ k }, 1);
    foley(find(v), 0.7, 0.25);
  };
  const cr = ACT.craft;
  ACT.craft = v => {
    cr(v);
    foley('tools', 0.7);
    foley(ghostOf(RECIPES[v]), 0.9, 0.25);
  };
}
function eat(k) {
  const t = ITEMS[k];
  if (['aspirin', 'antib'].includes(k)) {
    foley('pills');
    foley('glass', 0.5, 0.25);
  } else if (k === 'bandage') {
    foley('tear');
    foley('cloth', 1, 0.18);
  } else if (t.water) {
    foley({ k }, 0.7);
    foley('glass', 0.8, 0.2);
    foley('wet', 0.4, 0.45);
  } else if (t.food) {
    foley({ k }, 0.7);
    foley('bread', 1, 0.18);
    foley('bread', 0.8, 0.42);
  } else {
    foley({ k }, 1);
    foley('cloth', 0.8, 0.22);
  }
}

ACT.use = v => {
  const i = find(v);
  if (!i) return;
  if (!canUse(i.k)) {
    msg = whyNot(i.k);
    return;
  }
  if (!count(i.k)) ACT.stash(v);
  const k = i.k;
  closePanel();
  startUse(k);
};
useQuick = n => {
  const k = G.quick[n];
  if (k === 'chalk' && count(k)) return throwChalk();
  if (!k || !count(k)) return pickSlot(n);
  startUse(k);
};
quickHeal = () => {
  const k = (G.bleed > 1 ? ['bandage', 'kit', 'trauma'] : ['kit', 'bandage', 'trauma']).find(q => count(q));
  k ? startUse(k) : note('No bandages or first-aid tins.');
};
