// Slack Water: medicine by the dose, herbs and bushes, the scrap bag, building from your base chest, and jobs you can only take indoors.

/* ---------- medicine ---------- */
// a stack counts doses, so a full bottle is this many
Object.assign(ITEMS.aspirin, {
  name: 'Ibuprofen',
  kg: 0.004,
  val: 34,
  after: undefined,
  white: 0.4,
  d: 'One dose makes every injured part at 70 or better sound again, at 40. Eases pain. 10 doses to a bottle.'
});
Object.assign(ITEMS.antib, {
  kg: 0.005,
  val: 40,
  after: undefined,
  white: 1,
  d: 'One dose makes every injured part at 70 or better fully sound. 10 doses to a packet.'
});
Object.assign(ITEMS.bandage, { stop: 3, d: 'Stops bleeding. Heals 15 on one injured part.' });
ITEMS.kit.d = 'Heals 45 on one injured part and slows bleeding.';
ITEMS.trauma.d = 'Heals 40 on every injured part.';
Object.assign(ITEMS, {
  dband: {
    name: 'Disinfecting bandage',
    kg: 0.06,
    val: 68,
    t: 'med',
    bleed: 1,
    patch: 18,
    stop: 4,
    d: 'Heals 20% more than a plain bandage, and stops more bleeding.'
  },
  herb: {
    name: 'Healing herbs',
    kg: 0.02,
    val: 12,
    t: 'med',
    patch: 3,
    stop: 0.3,
    d: 'Yarrow, mostly. Does almost nothing alone. Press some into a bandage.'
  },
  alcohol: {
    name: 'Rubbing alcohol',
    kg: 0.03,
    val: 10,
    t: 'mat',
    d: 'Turns bandages into disinfecting bandages. 10 uses to a bottle.'
  },
  perox: {
    name: 'Hydrogen peroxide',
    kg: 0.025,
    val: 9,
    t: 'mat',
    d: 'Turns bandages into disinfecting bandages. 15 uses to a bottle.'
  }
});
const bottle = (c, l, m) => () =>
  pa('M12 14q-3 2-3 6v13q0 3 3 3h16q3 0 3-3V20q0-4-3-6z', c) +
  pa('M15 5h10v9H15z', l) +
  pa('M9 21h22v10H9z', '#e8dfca') +
  m +
  pa('M12 16h3v18h-3z', '#fff3');
Object.assign(ART, {
  aspirin: bottle('#b5622e', '#e8e2d4', ln('M13 24h14M13 28h9', '#7e2a1c', 1.6)),
  alcohol: bottle('#7fa9b8', '#2f5d6e', pa('M20 22q5 5 0 8q-5-3 0-8z', '#3f86a3')),
  perox: bottle(
    '#5a3a22',
    '#1d1512',
    `<text x="20" y="29.500" text-anchor="middle" font-family="Barlow,sans-serif" font-weight="700" font-size="7.500" fill="#33231a">H₂O₂</text>`
  ),
  herb: () =>
    [
      [-34, 13, 16],
      [0, 20, 12],
      [34, 27, 16]
    ]
      .map(
        ([a, x, y]) =>
          `<g transform="rotate(${a} 20 34)">${ln('M20 36V12', '#5a7a3c', 2)}${[16, 21, 26].map(v => pa(`M20 ${v + 4}q-7-1-8-6 7 0 8 6zM20 ${v + 4}q7-1 8-6-7 0-8 6z`, '#7fa650')).join('')}${[
            [16, 9],
            [20, 7],
            [24, 9]
          ]
            .map(q => ci(q[0], q[1], 2.4, '#efe9d8'))
            .join('')}</g>`
      )
      .join('') + pa('M15 32h10v4H15z', '#b98a4a'),
  dband: () =>
    ART.bandage() +
    ci(29, 29, 8, '#3f7f5a') +
    pa('M27.500 24h3v3.500H34v3h-3.500V34h-3v-3.500H24v-3h3.500z', '#f4f1e6'),
  chalk: () =>
    pa('M10 15c-5 8-5 18 0 19h20c5-1 5-11 0-19z', '#6a5a45') +
    pa('M10 15h20l-4-6H14z', '#836f54') +
    pa('M12 5l7-2 2 7-6 2z', '#9da2a3') +
    pa('M22 6l6-3 3 6-6 3z', '#8a6a55') +
    ln('M10 15h20', '#2f261c', 2) +
    ci(20, 25, 5.5, '#a5a9a8') +
    ci(20, 25, 2.4, '#3a3126')
});
Object.assign(MATK, { dband: 'tear', herb: 'cloth', alcohol: 'glass', perox: 'glass', chalk: 'metal' });
for (const k of ['herb', 'alcohol', 'perox'])
  RECIPES.splice(1, 0, { out: 'dband', n: 1, tool: 0, need: { bandage: 1, [k]: 1 } });
Object.assign(ITEMS.chalk, {
  name: 'Scrap bag',
  d: 'Odd bits of metal for throwing. Shows any snag it lands near. Gathering sticks or scrap adds one.'
});
{
  const r = RECIPES.find(r => r.out === 'chalk');
  r.need = { scrap: 1 };
  const w = RECIPES.find(r => r.out === 'whet');
  w.need = { scrap: 4 };
}
{
  const e0 = eat;
  eat = k =>
    k === 'herb'
      ? (foley('cloth'), foley('wet', 0.4, 0.2))
      : k === 'dband'
        ? (foley('glass', 0.5), foley('tear', 1, 0.15), foley('cloth', 1, 0.35))
        : e0(k);
}
const looseMed = inv => {
  for (const [k, p, a, b] of [
    ['aspirin', 0.12, 1, 3],
    ['antib', 0.05, 1, 3],
    ['alcohol', 0.06, 1, 4],
    ['perox', 0.06, 2, 5]
  ])
    if (rnd() < p) give(k, RI(a, b), inv);
};
{
  const s0 = stockOf;
  stockOf = f => {
    const fresh = !view?.e && !view?.med && staleAt(f),
      L = s0(f);
    if (fresh && !L._x) {
      L.push({ k: 'aspirin', n: 10, lot: 10 });
      if (rnd() < 0.4) L.push({ k: 'antib', n: 10, lot: 10 });
      if (rnd() < 0.5) L.push({ k: 'alcohol', n: 10, lot: 10 });
      if (rnd() < 0.45) {
        const k = rareBlade();
        L.push({ k, id: uid++, n: 1, cond: RI(60, 95) });
      }
      L.sort((a, b) => (a.gun || a.suit || a.hat || a.pack ? 1 : 0) - (b.gun || b.suit || b.hat || b.pack ? 1 : 0));
    }
    return L;
  };
}

/* ---------- bushes ---------- */
{
  scatter.after(seed => {
    const q = seeded((seed % 2147483000) + 311);
    q();
    q();
    for (const s of STICKS) s.b = q() < 0.4 ? 1 : 0;
  });
}
function searchBush(t) {
  timed({
    T: 2,
    label: 'Searching the bush',
    art: { k: 'herb', n: 1 },
    low: 1,
    at: t,
    snd: 'cloth',
    snd2: 'wood',
    done() {
      G.sticks[t.id] = G.day;
      const r = rnd();
      if (r < 0.5) {
        const n = scavN(RI(1, 2));
        give('wood', n);
        give('chalk', 1);
        note(`Found ${n} wood. +1 to the scrap bag.`);
      } else if (r < 0.65) {
        const n = RI(1, 2);
        give('herb', n);
        note(`Found ${n > 1 ? n + ' ' : ''}healing herbs.`);
      } else note(pick(['Just leaves.', 'Nothing but wet twigs.', 'Something ran out the other side.']));
      buzz(10);
      stats();
    }
  });
}
function drawBush(t) {
  const got = G.sticks[t.id] !== undefined;
  if (!LITO) return still('bu' + t.id + (got ? 'x' : ''), t.x, t.y, 34, 38, 14, () => drawBush(t));
  const L = lit(t.x, t.y).map(v => v * 1.15 + 0.06),
    r = seeded(t.id * 71 + 5);
  r();
  const h = got ? 0.5 : 1,
    C = [
      ['#33452a', '#46603a', '#5f7d48'],
      ['#3f4426', '#5d6233', '#7f8045'],
      ['#4a3a24', '#6d5230', '#8f6d3c']
    ][t.id % 3];
  const g = iso(t.x, t.y);
  X.fillStyle = 'rgba(6,6,5,.42)';
  X.beginPath();
  X.ellipse(g[0] + 3, g[1] + 2, 23, 10, 0, 0, 7);
  X.fill();
  X.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.3,
      p = iso(t.x, t.y, 0),
      q = iso(t.x + Math.cos(a) * 12, t.y + Math.sin(a) * 12, (14 + r() * 14) * h);
    X.strokeStyle = tint('#3a2a1e', L);
    X.lineWidth = 1.8;
    X.beginPath();
    X.moveTo(...p);
    X.quadraticCurveTo(p[0], (p[1] + q[1]) / 2 - 4, ...q);
    X.stroke();
  }
  for (let l = 0; l < 4; l++)
    for (let i = 0; i < (got ? 16 : 46); i++) {
      const a = r() * 6.3,
        d = Math.sqrt(r()) * (16 - l * 2.4) * (got ? 1.15 : 1),
        z = (3 + l * 6.6 + r() * 7) * h * (1 - (d * d) / 900),
        p = iso(t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, z),
        w = r() * 6.3,
        n = 2 + r() * 1.7,
        c = Math.cos(w) * n,
        s = Math.sin(w) * n * 0.7;
      X.fillStyle = tint(C[Math.min(2, l)], L, 0.38 + l * 0.2 + r() * 0.32);
      X.beginPath();
      X.moveTo(p[0] - c, p[1] - s);
      X.quadraticCurveTo(p[0] + s * 0.8, p[1] - c * 0.55, p[0] + c, p[1] + s);
      X.quadraticCurveTo(p[0] - s * 0.8, p[1] + c * 0.55, p[0] - c, p[1] - s);
      X.fill();
    } // leaf by leaf, dark inside
  if (!got)
    for (let i = 0; i < 4; i++) {
      const a = r() * 6.3,
        p = iso(t.x + Math.cos(a) * 9, t.y + Math.sin(a) * 9, 14 + r() * 10);
      X.fillStyle = tint('#b8452f', L, 1.1);
      X.beginPath();
      X.arc(p[0], p[1], 1.2, 0, 7);
      X.fill();
      X.fillStyle = tint('#e8a890', L);
      X.fillRect(p[0] - 0.7, p[1] - 0.8, 0.6, 0.6);
    }
}

/* ---------- the throw button ---------- */
$('#toss').addEventListener('pointerdown', () => {
  audioOn();
  if (running) throwChalk();
});

/* ---------- at a base ---------- */
const baseHere = () => {
  if (G.in) {
    const f = ROOMS[G.in.r].b.f;
    if (f && FK.includes(f) && !hostileAt(f)) return f;
  }
  const hf = houseHere();
  if (hf) return hf;
  const o = here();
  return FK.find(f => !hostileAt(f) && inCamp(f, o.x, o.y)) || null;
};
function atHand(f) {
  const b = baseHere();
  CR = b ? [chestOf(b)] : null;
  try {
    return f();
  } finally {
    CR = null;
  }
} // crafting reaches into your chest
{
  const m0 = PAGE.make;
  PAGE.make = () =>
    atHand(
      () => (baseHere() ? '<p class="ok">You are at a base, so recipes also use what is in your chest.</p>' : '') + m0()
    );
  const c0 = ACT.craft;
  ACT.craft = v => atHand(() => c0(v));
}

/* ---------- taking things apart straight out of a container ---------- */
let LSTRIP = 0;
ACT.lstrip = () => {
  LSTRIP = LSTRIP ? 0 : 1;
};
ACT.loot1 = n => {
  const c = view.c,
    i = c.inv[n];
  if (!i) return;
  if (!LSTRIP || !canStrip(i)) return LSTRIP ? (msg = 'That one does not come apart.') : ACT.loot(n);
  c.inv.splice(n, 1);
  apartIn(c, i);
  foley('apart', 0.9);
  stats();
  if (!c.inv.length) closePanel();
};
{
  const o0 = openPanel;
  openPanel = (v, t) => {
    LSTRIP = 0;
    o0(v, t);
  };
}

/* ---------- supply jobs know what you have ---------- */
const haveOf = t => `${Math.min(count(t.k), t.need)}/${t.need} ${ITEMS[t.k].name.toLowerCase()}`;
let NEEDS = new Set(),
  needT = -9;
const needed = k => {
  if (!running || tick - needT > 0.5 || tick < needT) {
    // with the pack open the clock stands still, and what you take still counts
    needT = tick;
    NEEDS = new Set((G?.tasks || []).filter(t => t.t === 'fetch' && count(t.k) < t.need).map(t => t.k));
    const P = typeof pinned === 'function' && pinned();
    if (P) for (const k in P.need) if (count(k) < P.need[k]) NEEDS.add(k);
  }
  return NEEDS.has(k);
};
function needRing(x, y) {
  const p = iso(x, y, 1),
    k = 1 + Math.sin(tick * 2) * 0.05,
    g = X.createRadialGradient(p[0], p[1], 3, p[0], p[1], 30);
  g.addColorStop(0, 'rgba(111,224,143,.5)');
  g.addColorStop(1, 'rgba(111,224,143,0)');
  X.fillStyle = g;
  X.beginPath();
  X.ellipse(p[0], p[1], 30, 17, 0, 0, 7);
  X.fill();
  X.strokeStyle = '#6fe08f';
  X.lineWidth = 2;
  X.beginPath();
  X.ellipse(p[0], p[1], 21 * k, 11.5 * k, 0, 0, 7);
  X.stroke();
}
{
  yardDraw.after((Q, vis) => {
    if (G.in || !G.tasks.length) return;
    const N = closeBy();
    for (const [k, L, M] of [
      ['cloth', N.g, G.rags],
      ['scrap', N.m, G.metal],
      ['wood', N.s, G.sticks]
    ])
      if (needed(k))
        for (const t of L)
          if (M[t.id] === undefined && vis(t.x, t.y)) Q.push([t.x + t.y - 30, 7, () => needRing(t.x, t.y)]);
  });
}

/* ---------- jobs: only inside a base, from the board or the map ---------- */
const jobSeg = on =>
  `<div class="seg jseg">${btn('jlist', 'List', '', '', 0, on === 'list' ? 'on' : '')}${btn('jmap', 'Map', '', '', 0, on === 'map' ? 'on' : '')}</div>`;
const jset = v => {
  SET.bmap = v;
  saveSettings();
};
ACT.jlist = () => {
  const f = baseHere();
  if (!f) return;
  jset(0);
  JOBSEL = null;
  view = { t: 'board', f, all: 1 };
};
ACT.jmap = () => {
  const f = view?.f || baseHere();
  jset(1);
  view = null;
  tab = 'map';
  MV = null;
  JOBSEL = null;
  JOBF = f;
};
{
  const b0 = VIEW.board;
  VIEW.board = () => jobSeg('list') + b0();
  const m0 = PAGE.map;
  PAGE.map = () => (baseHere() ? jobSeg('map') : '') + m0();
  const o0 = openPanel;
  openPanel = (v, t) => {
    if (v?.t === 'board' && SET.bmap) {
      hintSeen(v.sup ? 2 : 1);
      o0(null, 'map');
      JOBF = v.f;
      return render();
    }
    if (t === 'map' && baseHere()) hintSeen(1);
    o0(v, t);
  };
  const a0 = ACT.accept;
  ACT.accept = v => {
    if (!baseHere()) {
      msg = 'New jobs are only handed out inside a base.';
      return;
    }
    a0(v);
  };
  const k0 = ACT.mtake;
  ACT.mtake = v => {
    const q = jobBy(v);
    if (q && baseHere() !== q.t.f) {
      msg = 'New jobs are only handed out inside a base.';
      return;
    }
    k0(v);
  };
}
{
  updateHud.after(() => {
    $('#mapb').classList.toggle('hinted', !!(G.hint && running && baseHere()));
    const n = count('chalk'),
      b = $('#toss');
    if (b._n !== n) {
      b._n = n;
      b.querySelector('b').textContent = n;
      b.classList.toggle('out', !n);
    }
  });
}
