// Slack Water: the playable tutorial. One long lesson in the real city, start to finish, with practice enemies and nothing at stake.
let SCH = null;
const SF = 'pick',
  SCHK = 'slackwater-school',
  K3 = (p, t, k) => (padLive ? p : TOUCH ? t : kx(k)),
  schSaved = () => {
    const v = readJ(SCHK);
    return Array.isArray(v) ? v : [];
  };

/* ---------- places ---------- */
let YARD = null;
function yardOf() {
  // the most open patch of street with something to crouch behind, far from anybody's base
  if (YARD) return YARD;
  let b = null;
  for (const s of LOWS) {
    if (s.t === 'tree' || !s.cv || s.cv === 'crate' || s.x > W - 200) continue;
    const x = s.x + s.w / 2,
      y = s.y + s.h / 2;
    if (nearFolk(x, y)) continue;
    let n = 0;
    for (let i = 0; i < 16; i++) {
      const a = i * 0.3927;
      for (const r of [70, 130, 190, 250, 310])
        if (
          openAt(x + Math.cos(a) * r, y + Math.sin(a) * r, 14) &&
          openLine(
            { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r },
            { x: x + Math.cos(a) * (r - 55), y: y + Math.sin(a) * (r - 55) }
          )
        )
          n++;
        else break;
    }
    if (!b || n > b.n) b = { n, x, y, s };
  }
  let best = 0,
    bd = -1;
  for (let i = 0; i < 16; i++) {
    const a = i * 0.3927;
    let r = 60;
    while (r < 330 && openAt(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, 14)) r += 12;
    let r2 = 60;
    while (r2 < 330 && openAt(b.x - Math.cos(a) * r2, b.y - Math.sin(a) * r2, 14)) r2 += 12;
    if (Math.min(r, r2) > bd) {
      bd = Math.min(r, r2);
      best = a;
    }
  }
  return (YARD = { ...b, a: best });
}
const yp = (r, t = 0) => {
  const Y = yardOf();
  for (let k = 0; k < 30; k++) {
    const a = Y.a + t + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.16,
      q = r * (1 - Math.floor(k / 10) * 0.15),
      x = Y.x + Math.cos(a) * q,
      y = Y.y + Math.sin(a) * q;
    if (openAt(x, y, 16)) return { x, y };
  }
  return { x: Y.x + 40, y: Y.y + 40 };
}; // a spot r from the middle, t round from the long side
const clearMobs = () => {
  ents = ents.filter(e => !e.sch && (e.fix || (e.guard && !e.hunt) || e.role));
  corpses = [];
  globs.length = 0;
  gases = [];
  veils = [];
  bangs = [];
  bullets = [];
};
function goTo_(x, y) {
  G.in = null;
  if (stance) setStance(false);
  G.x = x;
  G.y = y;
  collide(G, 11);
  camx = G.x;
  camy = G.y;
  placeGuide();
  trail = [];
  snapTo = null;
  flung = null;
  if (!$('#panel').hidden) closePanel();
  const f = $('#schf');
  f.classList.remove('on');
  void f.offsetWidth;
  f.classList.add('on');
}
const toYard = (r = 150, t = Math.PI) => {
    const p = yp(r, t);
    clearMobs();
    goTo_(p.x, p.y);
  },
  toBase = k => {
    clearMobs();
    const [x, y] = spotOf(SF, k || 'board');
    let P = null;
    for (const [i, j] of [
      [60, 0],
      [0, 60],
      [60, 60],
      [90, 0],
      [0, 90],
      [-60, 0],
      [0, -60]
    ])
      if (openAt(x + i, y + j, 14)) {
        P = [x + i, y + j];
        break;
      }
    goTo_(...(P || [x + 50, y + 50]));
  };
const mob = (k, r, t, o = {}) => {
    const p = yp(r, t),
      e = mkBeast(k, p.x, p.y);
    Object.assign(e, { sch: 1, guard: 1, home: { ...p } }, o);
    if (o.hp) e.max = o.hp;
    ents.push(e);
    return e;
  },
  mobs = k => ents.filter(e => e.sch && e.hp > 0 && (!k || e.k === k));
const healAll = () => {
    for (const q in LIMB) G.limb[q] = { hp: LMAX(q), tr: 0, w: LMAX(q), y: 0 };
    G.bleed = 0;
    G.silt = 0;
    G.ps = 100;
  },
  seen = q => !!SCH.seen[q],
  used = k => {
    const b = (SCH.mem['n' + k] ??= count(k)),
      n = count(k);
    if (n > b) SCH.mem['n' + k] = n;
    return n < b;
  };
const topUp = () => {
  const L = { bandage: 4, kit: 2, aspirin: 5, bread: 3, water: 3, chalk: 10, knife: 1, a38s: 60, a38h: 12, a12s: 24 };
  for (const k in L) {
    const n = count(k);
    if (n < L[k]) give(k, L[k] - n);
  }
  if (G.guns[0]) for (const p of PK) G.guns[0].parts[p] = Math.max(80, G.guns[0].parts[p]);
  if (G.cash < 4000) G.cash = 4000;
  G.food = Math.max(G.food, 60);
  G.water = Math.max(G.water, 60);
  G.rest = 90;
  stats();
};

/* ---------- a target made of straw ---------- */
BEASTS.dummy = { name: 'Training dummy', hp: 40, sp: 0, r: 15, dmg: 0, cd: 9, pack: 1, col: '#b99a5c' };
{
  const t0 = think;
  think = (e, dt) => {
    if (e.k !== 'dummy') return t0(e, dt);
    if (e.hurt > 0) e.hurt -= dt;
    e.go = 0;
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (e.k !== 'dummy') return h0(e, d, by, ap);
    if (e.hp <= 0) return;
    e.hp -= d;
    e.hurt = 0.15;
    for (let i = 0; i < 5; i++)
      fx.push({
        t: 'p',
        x: e.x + R(-5, 5),
        y: e.y + R(-5, 5),
        z: R(22, 44),
        vx: R(-46, 46),
        vy: R(-46, 46),
        vz: R(10, 70),
        c: pick(['#c9ad6c', '#a88f52', '#7d6a45']),
        s: R(1, 2.4),
        l: R(0.3, 0.8)
      });
    if (by === P0) {
      sfx('tick', 0.7);
      SCH && ((SCH.hits = (SCH.hits || 0) + 1), stance && (SCH.sthits = (SCH.sthits || 0) + 1));
    }
    if (e.hp <= 0) {
      puff(e.x, e.y, '#d8bf80', 22);
      foley('wood', 0.8);
    }
  };
  const c0 = creature;
  creature = (e, L) => {
    if (e.k !== 'dummy') return c0(e, L);
    if (e.fall) return;
    const p = iso(e.x, e.y);
    X.fillStyle = 'rgba(5,4,6,.45)';
    X.beginPath();
    X.ellipse(p[0] + 1, p[1] + 1, 16, 7, 0, 0, 7);
    X.fill();
    const q = e.hurt > 0 ? 1.18 : 1.04;
    if (
      !cast(
        e.hp < e.max * 0.6 ? 'dumo' : 'dum',
        e.x,
        e.y,
        L.map(v => v * q),
        0.88
      )
    )
      prism(e.x - 4, e.y - 4, 8, 8, 0, 50, '#7a6242', L);
  };
}

/* ---------- the pages at the back of the book ---------- */
const ti = (a, n, d, c) =>
    `<div class="ti"><div${c ? ` style="border-color:${c}"` : ''}>${a}</div><div><b>${n}</b><small>${d}</small></div></div>`,
  tl = (L, f) =>
    L.map(k => {
      const D = ITEMS[k];
      return ti(art({ k, n: 1 }), D.name, (f ? f(k) : D.d) || '', D.tier ? TIER[D.tier].c : '');
    }).join(''),
  byT = t => Object.keys(ITEMS).filter(k => ITEMS[k].t === t),
  tc = i => tierCol(tierOf(i));
function itemPages() {
  const listed = new Set(ITG.flatMap(q => q[1])),
    P = ITG.map(([t, L, d]) => {
      const X_ =
        { Healing: ['pills'], Tools: ['amk', 'dtool'], Trophies: byT('trophy').filter(k => !L.includes(k)) }[t] || [];
      X_.forEach(k => listed.add(k));
      return [t, `<p>${d}</p>${tl([...L, ...X_])}`];
    });
  const cal = [...new Set(Object.values(GUNS).map(g => g.cal))];
  P.push([
    'Rounds',
    `<p>There are ${cal.length} calibers: ${cal.map(c => '<b>' + ITEMS['a' + c + 's'].name.replace(/ ball$/, '') + '</b>').join(', ')}. Each comes in five kinds. Better kinds do more, and Hard goes through armor best for its price.</p>${tl(['a38o', 'a38s', 'a38h', 'a38m', 'a38t'], k => ITEMS[k].d || { o: 'You can craft it with no tools. Weak and dirty.', s: 'The everyday round.', h: 'Punches through armor.', m: 'Hits harder and flies straighter. Traders want Regular rank.', t: 'The best there is. Traders want Warden rank.' }[k.at(-1)])}`
  ]);
  P.push([
    'Guns',
    `<p>Tiers run from <b>I</b> to <b>IV</b> in stash colors, and there is one tier <b>VI</b> gun that only power armor can lift. The barrel sets damage, and the other parts set how often it jams. Anything tier III or better that you find is worn out, so save a kit of its tier for it.</p>${Object.keys(
      GUNS
    )
      .sort((a, b) => tierOf({ k: a, gun: 1 }) - tierOf({ k: b, gun: 1 }))
      .map(k => {
        const i = { ...newGun(k, 90, 90) };
        return ti(
          art(i),
          GUNS[k].name + ' ' + ROMAN[tierOf(i)],
          `${ITEMS['a' + GUNS[k].cal + 's'].name.replace(/ ball$/, '')}. ${GUNS[k].mag} rounds. ${GUNS[k].d || ''}`,
          tc(i)
        );
      })
      .join('')}`
  ]);
  P.push([
    'Armor',
    `<p>Armor cuts damage to everything it covers, and wears out as it does. Better suits have more belt slots.</p>${Object.keys(
      SUITS
    )
      .map(k => {
        const i = newSuit(k, 90);
        return ti(
          art(i),
          SUITS[k].name,
          `Armor ${SUITS[k].armor}, ${SUITS[k].belt} belt slot${SUITS[k].belt > 1 ? 's' : ''}. ${SUITS[k].d}`,
          tc(i)
        );
      })
      .join('')}`
  ]);
  P.push([
    'Headgear',
    Object.keys(HATS)
      .map(k =>
        ti(
          art({ k, hat: 1 }),
          HATS[k].name,
          `Head armor ${HATS[k].armor}, snag resist ${HATS[k].env}. ${HATS[k].d}`,
          tc({ k, hat: 1 })
        )
      )
      .join('')
  ]);
  P.push([
    'Backpacks',
    `<p>They add weight and rows.</p>${Object.keys(PACKS)
      .map((k, i) =>
        ti(
          art({ k, pack: 1 }),
          PACKS[k].name,
          `+${PACKS[k].carry} kg, +${PACKS[k].rows} rows. ${PACKS[k].d}`,
          TIER[i + 1].c
        )
      )
      .join('')}`
  ]);
  P.push([
    'Hides',
    `<p>Now and then a creature gives you its hide. Wear it on the belt beside drift.</p>${Object.keys(HIDES)
      .map(k => ti(art({ k, hide: 1 }), HIDES[k].name, fxs({ k, hide: 1, q: 0 })))
      .join('')}`
  ]);
  P.push([
    'Drift',
    `<p>Things the river left behind. Each does something for you on your belt, and leaks silt into you, worn or carried, unless it sits in a lead tin.</p>${Object.keys(
      DRIFT
    )
      .map(k => ti(art({ k, drift: 1, q: 0 }), DRIFT[k].name, fxs({ k, drift: 1, q: 0 })))
      .join('')}`
  ]);
  P.push([
    'Trinkets and rare finds',
    `<p>Good only for selling. Traders have one button that sells them all.</p>${tl(byT('rare'))}`
  ]);
  P.push(['Job goods', `<p>These belong to a job and cannot be sold.</p>${tl(byT('quest'))}`]);
  const rest = Object.keys(ITEMS).filter(
    k => !listed.has(k) && !['ammo', 'rare', 'quest', 'trophy'].includes(ITEMS[k].t)
  );
  if (rest.length) P.push(['Everything else', tl(rest)]);
  return P;
}
const beastPages = () => [
    [
      'Creatures',
      `<p>Parry anything that bites. Skin what you kill for meat, trophies and now and then a hide.</p>${Object.keys(
        BEASTLORE
      )
        .filter(k => k !== 'orb')
        .map(k => `<div class="rec"><b>${BEASTS[k].name}</b><small>${BEASTLORE[k]}</small></div>`)
        .join('')}`
    ]
  ],
  snagPages = () => [
    [
      'Snags',
      `<p>Places where the city does something it should not. Thrown scrap shows them and sets many of them off.</p>${Object.keys(
        SNAGS
      )
        .map(
          k =>
            `<div class="rec" style="border-left:5px solid ${SNAGS[k].col};padding-left:10px"><b>${SNAGS[k].name}</b><small>${kx(SNAGS[k].text)}</small></div>`
        )
        .join(
          ''
        )}<div class="rec" style="border-left:5px solid ${BEASTS.orb.col};padding-left:10px"><b>Stray Charge</b><small>${BEASTLORE.orb}</small></div>`
    ]
  ];
const R_ = L => L.map(([a, b]) => `<div class="rec"><b>${a}</b><small>${b}</small></div>`).join('');
const jobPages = () => [
  [
    'Every kind of job',
    R_([
      [
        'Creature hunting',
        'Kill one pack, or one big loner. Only the marked ones count, and they have green marks around them.'
      ],
      [
        'Supplies for the camp',
        'Bring what the stores are short of. Wherever you find it is fine. One in five asks for something rare and pays more.'
      ],
      ['Bring something back', 'A document or a relic, hidden in a stash. Follow the arrow, and expect company.'],
      [
        'Delivery',
        'Carry a parcel to another base and hand it to their trader. Your pay is waiting where you took the job.'
      ],
      [
        'Patrols and captains',
        'Break up a patrol from a rival faction, or take out a well-armed captain and a bodyguard.'
      ],
      ['Stop so many of them', 'Anyone from that faction counts, anywhere in the city.']
    ]) +
      '<p>You can hold five jobs and four supply jobs. Boards change every two days, and you only get new ones inside a base.</p>'
  ],
  [
    'What jobs give you',
    `<p>Money, rank with that faction, experience, and stashes on your map.</p>${[1, 2, 3, 4].map(n => `<div class="rec" style="border-left:5px solid ${TIER[n].c};padding-left:10px"><b>${TIER[n].n} stash</b><small>One for every ${EVERY[n]} finished jobs.${n > 1 ? ' Somebody is guarding it.' : ''} It can hold ${ITEMS[TIER[n].t].name.toLowerCase()}.</small></div>`).join('')}<p>Tools open up in order. Each set needs the one before it.</p>`
  ]
];
const servPages = () => [
  [
    'Who does what at a base',
    R_([
      [
        'Trader',
        'Buys and sells almost everything. Pays you for finished jobs. New stock 24 hours after the last lot.'
      ],
      ['Medic', 'Treats everything at once, and sells medicine and sleeping pills.'],
      ['Smith', 'Guns and armor of every tier. Tier II takes the rank of Scout, III Veteran, IV Warden.'],
      ['Technician', 'Repairs, crafting at the bench, and the upgrade trees for guns and armor.'],
      ['Portal master', 'Opens a way to another base for five minutes. Longer trips cost more.'],
      [
        'Faction leader',
        'On the third floor. Sells you a building of your own for $9,000, with a bed, a bench, a double-size chest, a fire and a radio.'
      ],
      ['Supply crate', 'Green, in the yard. A little ammo and medicine every morning.'],
      [
        'Bunks and your chest',
        'On the second floor. The chest holds five times what you can carry. Each base has its own.'
      ],
      ['Bonfire', 'Sit by it to calm down and heal, and to save your game.'],
      ['People in the street', 'Barter with them, or hire them for a day or two once your rank matches theirs.']
    ])
  ],
  ['Ranks', TP.crew().split('<h3>Talking')[0].replace('<h3>Ranks</h3>', '')]
];

/* ---------- the lessons, in order ---------- */
const S_ = [];
const CHAP = [];
const chap = (n, init, L) => {
  CHAP.push({ n, init, at: S_.length, len: L.length });
  for (const s of L) S_.push({ c: CHAP.length - 1, ...(s.pages && { at: () => GD }), ...s });
};
const near_ = (p, r = 34) => p && !G.in && hyp(p.x - G.x, p.y - G.y) < r,
  stf = r => ents.find(e => e.f === SF && e.role === r && !e.room),
  spt = k => {
    const [x, y] = spotOf(SF, k);
    return { x, y };
  },
  baseFire = () => PYRES.find(p => p.camp === SF),
  stairs = (r, up) => {
    // first the foot of the flight, and from there the far end of it
    const p = up ? r.up : r.down,
      f = up ? r.fu : r.fd;
    if (!f || (hyp(p.x - G.x, p.y - G.y) > 46 && !onFlight(f, G.x, G.y))) return p;
    return { x: f.x + f.w / 2, y: up ? f.y + 4 : f.y + 34, flight: 1 };
  };
function stroll(d = 150) {
  // an open spot a short walk away, in plain sight and not behind the guide
  const a0 = GD ? Math.atan2(G.y - GD.y, G.x - GD.x) : 0;
  for (const q of [1, 0.75, 0.5])
    for (let i = 0; i < 16; i++) {
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.39,
        p = { x: G.x + Math.cos(a) * d * q, y: G.y + Math.sin(a) * d * q };
      if (openAt(p.x, p.y, 16) && openLine(G, p)) return p;
    }
  return yp(120, 0);
}
// something to read, and somewhere to be walking meanwhile: reaching the ring is what turns the page
const READ = {
  read: 1,
  on() {
    SCH.p = stroll();
  },
  at: () => SCH.p,
  ok: () => near_(SCH.p)
};
chap('Getting around', () => toYard(230), [
  {
    t: 'Walk',
    d: () =>
      `${K3('Move with the <b>left stick</b>', 'Put your <b>left thumb</b> on the left side and slide', 'Move with <b>{up} {left} {down} {right}</b>')}. Go to the ring.`,
    on() {
      SCH.p = yp(120, Math.PI);
    },
    at: () => SCH.p,
    ok: () => near_(SCH.p)
  },
  {
    t: 'Run',
    d: () =>
      `${K3('Push the stick <b>all the way</b>', 'Slide your thumb <b>further out</b>', 'Hold <b>{run}</b>')} to run. It uses stamina, the faint bar under your quick slots that shrinks to the middle, and noise carries. Run to the ring.`,
    on() {
      SCH.p = yp(270, 0);
      SCH.run = 0;
    },
    at: () => SCH.p,
    ok: () => {
      if (moving > 120) SCH.run = 1;
      return near_(SCH.p) && SCH.run;
    }
  },
  {
    t: 'Your body',
    d: () =>
      `<b>H</b>ead, <b>T</b>orso, <b>A</b>rms and <b>L</b>egs each have a number. The ring behind is <b>P/S</b>, pain and sanity: white is fine, yellow and red are not. If your head, torso or P/S runs out, you die. The badges are your helmet and armor.`,
    hl: '#fig',
    ...READ
  },
  {
    t: 'What you need',
    d: () =>
      `These bars are <b>silt</b> and <b>weight</b>. Silt is poison from the river, so you want it empty. When <b>food</b>, <b>water</b> or <b>rest</b> drops to 40%, its icon shows above them and turns red as it runs out. Exact numbers are on the Body page.`,
    hl: '#nb',
    ...READ
  },
  {
    t: 'Your gun and the time',
    d: () =>
      `Top right: rounds loaded and rounds left, your gun and its condition, and the clock. After dark people are harder to see, and so are you.`,
    hl: '#tr',
    ...READ
  },
  {
    t: 'Lamp',
    d: () =>
      `${K3('Click the <b>left stick</b>', 'Tap the <b>lamp</b>', 'Press <b>{lamp}</b>')} to turn your flashlight on or off. It helps you see, and it helps them see you. The icon empties as the battery does: a full one gives 20 hours of light, and a pack of batteries fills it again.`,
    hl: '#lamp',
    on() {
      SCH.l0 = G.lamp;
    },
    ok: () => G.lamp !== SCH.l0
  }
]);
chap(
  'Shooting',
  () => {
    toYard(170);
  },
  [
    {
      t: 'Fire',
      d: () =>
        `Three straw targets. ${K3('Aim with the <b>right stick</b> and hold <b>RT</b>', 'Hold <b>Fire</b>. Your aim finds the nearest one, and you can drag from Fire to aim by hand', 'Aim with the <b>mouse</b> and hold the button')}. Knock all three down.`,
      on() {
        clearMobs();
        for (const t of [-0.35, 0, 0.35]) mob('dummy', 80, t);
      },
      at: () => mobs()[0],
      ok: () => !mobs().length
    },
    {
      t: 'Reload',
      d: () => `${K3('Tap <b>RB</b>', 'Tap <b>Reload</b>', 'Press <b>{reload}</b>')}. Do it whenever it is quiet.`,
      on() {
        const g = gun();
        g.mag = Math.min(g.mag, 2);
      },
      ok: () => {
        if (reload > 0) SCH.mem.r = 1;
        return SCH.mem.r && !(reload > 0) && gun().mag > 2;
      }
    },
    {
      t: 'Kinds of round',
      d: () =>
        `The same caliber comes in five kinds. ${K3('<b>Hold RB</b>', 'Tap the <b>round count</b> at the bottom', 'Press <b>{ammo}</b>')} to load the harder ones. They go through armor.`,
      hl: '#amm',
      on() {
        topUp();
        SCH.am = gun().am;
      },
      ok: () => gun()?.am !== SCH.am
    },
    {
      t: 'Second gun',
      d: () =>
        `You carry two. ${K3('Press <b>Y</b>', 'Tap the <b>swap button</b>', 'Press <b>{swap}</b>')} to change over.`,
      hl: '#swap',
      on() {
        if (!G.guns[1]) {
          const g = newGun('stoop', 80, 85);
          g.mag = GUNS.stoop.mag;
          G.guns[1] = g;
        }
        SCH.cur = G.cur;
      },
      ok: () => G.cur !== SCH.cur
    },
    {
      t: 'Strafe',
      d: () =>
        `${K3('Press <b>LB</b>', 'Tap <b>Strafe</b>', 'Press <b>{strafe}</b>')} and you keep facing one way while you move. Turn it on and walk sideways for a moment.`,
      hl: '#strafe',
      on() {
        SCH.st = 0;
        mob('dummy', 60, 0, { hp: 9999 });
      },
      ok: () => {
        if (strafe && moving > 30) SCH.st += 0.1;
        return SCH.st > 1.2;
      }
    },
    {
      t: 'Knife',
      d: () =>
        `Walk up to the target and ${K3('press <b>X</b>', 'tap the <b>knife</b>', 'press <b>{melee}</b>')}. A knife is quiet and never runs out.`,
      on() {
        if (strafe) setStrafe();
        clearMobs();
        mob('dummy', 60, 0, { hp: 30 });
        SCH.k0 = totalMag();
      },
      at: () => mobs()[0],
      ok: () => !mobs().length,
      each() {
        const e = mobs()[0];
        if (e && totalMag() < SCH.k0) {
          SCH.k0 = totalMag();
          e.hp = e.max;
          note('With the knife this time.', 2);
        }
      }
    }
  ]
);
const totalMag = () => G.guns.reduce((a, g) => a + (g?.mag || 0), 0);
chap(
  'Cover',
  () => {
    if (G.guns[0]) G.cur = 0;
    toYard(160);
  },
  [
    {
      t: 'Take cover',
      d: () => `Walk to the ring, right behind the barrier.`,
      on() {
        clearMobs();
        const Y = yardOf();
        for (const e of [Math.PI, Math.PI + 0.5, Math.PI - 0.5]) {
          for (let r = 14; r < 70; r += 4) {
            const x = Y.x + Math.cos(Y.a + e) * r,
              y = Y.y + Math.sin(Y.a + e) * r;
            if (openAt(x, y, 12)) {
              SCH.p = { x, y };
              return;
            }
          }
        }
        SCH.p = yp(50, Math.PI);
      },
      at: () => SCH.p,
      ok: () => near_(SCH.p, 36)
    },
    {
      t: 'Shooting stance',
      d: () =>
        `${K3('Hold <b>LT</b>', 'Tap the <b>crouched shooter</b>', 'Press <b>{stance}</b>')}. You crouch behind whatever is close, your shots tighten up, and you see much further ahead.`,
      hl: '#stance',
      ok: () => stance
    },
    {
      t: 'Shoot from cover',
      d: () =>
        `Stay in stance. ${K3('Point the <b>left stick</b> to face with the laser, or move the crosshair with the <b>right stick</b>', 'The move stick now steers the <b>crosshair</b>. You can also tap a target', 'Move the <b>mouse</b>')}, and hit the far targets three times.`,
      on() {
        clearMobs();
        SCH.sthits = 0;
        mob('dummy', 250, -0.12, { hp: 9999 });
        mob('dummy', 270, 0.16, { hp: 9999 });
      },
      at: () => mobs()[0],
      ok: () => SCH.sthits >= 3
    },
    {
      t: 'Move between cover',
      d: () =>
        `From stance you can run straight to other cover. ${K3('Turn the laser until cover shows an <b>A</b>, then press it', 'Tap a <b>side of the ring</b> around the stance button. A bright side has cover', 'Press <b>{dash}</b>, or click a <b>pale arrow</b>')}. Run to the marked one.`,
      on() {
        SCH.run = 0;
        SCH.p = findSpots()[0];
        if (SCH.p) return;
        if (stance) setStance(false);
        SCH.p = stroll();
      },
      each() {
        if (snapTo) SCH.run = 1;
      },
      at: () => SCH.p,
      ok: () => near_(SCH.p, 40) || (SCH.run && !snapTo)
    },
    {
      t: 'A real fight',
      d: () =>
        `Two Outcasts, badly armed. Fight from behind something, lean on stance, and shoot when they show themselves. Hits only sting here.`,
      on() {
        clearMobs();
        healAll();
        topUp();
        if (stance) setStance(false);
        for (const t of [-0.2, 0.2]) {
          const p = yp(300, t),
            e = mkMan(OUT[0], p.x, p.y, { rk: 0, mad: 1e9 });
          Object.assign(e, { sch: 1, hp: 55, max: 55, guard: 1, home: p });
          ents.push(e);
        }
      },
      at: () => mobs()[0],
      ok: () => !mobs().length
    },
    {
      t: 'Search a body',
      d: () =>
        `Walk to one of them and ${K3('press <b>A</b>', 'tap <b>the button that appears</b>', 'press <b>{use}</b>')}. <b>Take all</b> grabs everything, <b>Take apart</b> makes materials if you carry a disassembly tool, and <b>Equip</b> puts something on right away.`,
      on() {
        if (!corpses.some(c => c.inv.length)) {
          const p = yp(120, 0);
          corpses.push({
            x: p.x,
            y: p.y,
            ang: 0,
            man: 1,
            f: OUT[0],
            l: 999,
            bag: 1,
            name: 'Dropped bag',
            inv: [newHat('hardhat', 60), { k: 'scrap', n: 4 }]
          });
        }
      },
      at: () => corpses.find(c => c.inv.length),
      ok: () => seen('v:loot') && running,
      msg: 'If somebody else made the kill, the body is theirs until they have looked through it.'
    }
  ]
);
chap(
  'Staying alive',
  () => {
    toYard(150);
  },
  [
    {
      t: 'Sound and injured',
      d: () =>
        `Each body part counts down <b>twice</b>. Grey to black is <b>sound</b>, and losing that costs nothing. Then it is <b>injured</b>, yellow to red: bad arms shake, and bad legs are slow, as yours are now.`,
      hl: '#fig',
      on() {
        healAll();
        for (const q of ['legs', 'arms']) {
          G.limb[q].w = 0;
          G.limb[q].hp = LMAX(q) * 0.6;
        }
        SCH.p = stroll();
      },
      read: 1,
      at: READ.at,
      ok: READ.ok
    },
    {
      t: 'Stop the bleeding',
      d: () =>
        `You are hurt and bleeding. Use a <b>bandage</b> from the quick slots: ${K3('<b>up on the D-pad</b>', '<b>slot 1</b> at the bottom', '<b>{q1}</b>')}. Pick the body part it goes on. It takes a moment, and you can keep moving.`,
      hl: '#quick button:nth-child(1)',
      on() {
        topUp();
        G.quick = ['bandage', 'kit', 'aspirin', 'bread', 'water'];
        G.bleed = 3;
        G.limb.legs.w = 0;
        G.limb.legs.hp = Math.min(G.limb.legs.hp, LMAX('legs') * 0.6);
        SCH.mem = {};
      },
      ok: () => used('bandage') && !using
    },
    {
      t: 'Ibuprofen',
      d: () =>
        `When injured parts are at <b>70 or better</b>, one dose of ibuprofen makes them <b>sound</b> again. It also settles your P/S. It costs a lot, so do not waste it. ${K3('<b>Down on the D-pad</b>', '<b>Slot 3</b>', '<b>{q3}</b>')}.`,
      hl: '#quick button:nth-child(3)',
      on() {
        G.bleed = 0;
        G.limb.legs.w = G.limb.arms.w = 0;
        for (const q in LIMB) G.limb[q].hp = Math.max(G.limb[q].hp, LMAX(q) * 0.8);
        SCH.mem = {};
        topUp();
      },
      ok: () => used('aspirin') && !using
    },
    {
      t: 'Drink',
      d: () =>
        `Your water is low. ${K3('<b>Hold up on the D-pad</b>', '<b>Slot 5</b>', '<b>{q5}</b>')} is a bottle. Food works the same way, and people sell both.`,
      hl: '#quick button:nth-child(5)',
      on() {
        G.water = 22;
        SCH.mem = {};
      },
      ok: () => used('water') && !using
    },
    {
      t: 'Pain and sanity',
      d: () =>
        `Hits, bleeding, silt, hunger, no sleep and being alone in the dark all wear your <b>P/S</b> down. Fires, food, sleep, company and a medic bring it back. A fire is fastest.`,
      hl: '#fig',
      ...READ
    }
  ]
);
chap(
  'Creatures',
  () => {
    toYard(150);
    healAll();
    topUp();
  },
  [
    {
      t: 'Parry',
      d: () =>
        `A Mudlark. It rears up and flashes <b class="gn">green</b> before it bites. ${K3('Press <b>X</b> twice', '<b>Tap the flash</b>', 'Press <b>{melee}</b> twice')} while it is green. Do not shoot it yet.`,
      on() {
        clearMobs();
        mob('lark', 160, 0, { hp: 9999, tgt: P0, mem: 9, lx: G.x, ly: G.y });
      },
      at: () => mobs()[0],
      each() {
        const e = mobs()[0];
        if (e) {
          e.hp = 9999;
          e.mem = 9;
          e.tgt = P0;
        }
        healAll();
      },
      ok: () => mobs().some(e => e.safe > 0 && e.stun > 0)
    },
    {
      t: 'Finish it',
      d: () => `That leaves it wide open. Kill it, any way you like.`,
      on() {
        let e = mobs('lark')[0];
        if (!e) e = mob('lark', 120, 0);
        e.hp = e.max = BEASTS.lark.hp;
      },
      at: () => mobs()[0],
      ok: () => !mobs().length
    },
    {
      t: 'Skin it',
      d: () =>
        `Stand over it and ${K3('press <b>A</b>', 'tap <b>Skin</b>', 'press <b>{use}</b>')}. You get meat to cook at a fire, and sometimes a trophy or a hide. You need a knife for it.`,
      on() {
        if (!count('knife')) give('knife');
        if (!corpses.some(c => c.skin)) {
          const e = mob('lark', 90, 0);
          die(e, P0);
          e.hp = 0;
          ents = ents.filter(o => o !== e);
        }
        SCH.nm = count('meat');
      },
      at: () => corpses.find(c => c.skin),
      ok: () => count('meat') > SCH.nm || (!corpses.some(c => c.skin) && !using)
    },
    {
      t: 'Quillback',
      d: () =>
        `It paws the ground and shows you a <b>red lane</b>. Step out of the lane. When it hits something hard it is <b>dizzy</b>, and that is when you shoot. Kill it.`,
      on() {
        clearMobs();
        healAll();
        topUp();
        mob('boar', 260, 0, { hp: 150, tgt: P0, mem: 9, lx: G.x, ly: G.y });
      },
      each() {
        const e = mobs()[0];
        if (e) {
          e.mem = Math.max(e.mem || 0, 4);
          e.tgt ??= P0;
        }
      },
      at: () => mobs()[0],
      ok: () => !mobs().length
    },
    {
      t: 'Silt crabs',
      d: () =>
        `They spit from a distance. The spit does not hurt, it fills you with <b>silt</b>, so keep changing direction. Get close and they vent gas. Clear all three.`,
      on() {
        clearMobs();
        healAll();
        topUp();
        for (const t of [-0.3, 0, 0.3]) mob('crab', 250, t, { hp: 40, tgt: P0, mem: 9, lx: G.x, ly: G.y });
      },
      each() {
        for (const e of mobs()) {
          e.mem = Math.max(e.mem || 0, 4);
          e.tgt ??= P0;
        }
        if (G.silt > 70) G.silt = 70;
      },
      at: () => mobs()[0],
      ok: () => !mobs().length
    },
    { t: 'The rest of them', d: () => `Every creature in the city, and how to beat it.`, pages: beastPages }
  ]
);
chap(
  'Snags and drift',
  () => {
    toYard(170);
    healAll();
    topUp();
  },
  [
    {
      t: 'Throw scrap',
      d: () =>
        `Those sparks are <b>Live Wires</b>, a small snag that hurts to touch. ${K3('Press <b>B</b>', 'Tap the <b>scrap button</b> above Fire', 'Press <b>{scrap}</b>')} while facing them. Scrap shows a snag, and sets the small ones off.`,
      hl: '#toss',
      on() {
        clearMobs();
        topUp();
        G.snags = [];
        const p = yp(60, 0);
        for (const [i, j] of [
          [0, 0],
          [58, 10],
          [16, 60],
          [-46, 40]
        ])
          if (openAt(p.x + i, p.y + j, 14))
            G.snags.push({ k: 'volt', x: p.x + i, y: p.y + j, ph: R(0, 6), dr: null, show: 5, cl: 1 });
        nsG = null;
      },
      at: () => G.snags.find(live),
      ok: () => G.snags.length && G.snags.some(s => !live(s))
    },
    {
      t: 'Silt Veil',
      d: () =>
        `That tall bank of gas wanders with the wind and fills you with silt. Throw scrap into it. It breaks up, but leaves a wider cloud for 50 seconds, so stay out of that.`,
      on() {
        G.snags = [];
        nsG = null;
        veils = [];
        const p = yp(130, 0);
        veils.push({ x: p.x, y: p.y, a: yardOf().a + 1.57, r: 40, r1: SNAGS.veil.r, l: 170, T: 175, ph: 2 });
        topUp();
      },
      each() {
        const v = veils.find(v => !v.st);
        if (v && hyp(v.x - yardOf().x, v.y - yardOf().y) > 240) v.a = Math.atan2(yardOf().y - v.y, yardOf().x - v.x);
      },
      at: () => veils.find(v => !v.st),
      ok: () => veils.some(v => v.st)
    },
    {
      t: 'Stray Charge',
      d: () =>
        `A loose ball of current that drifts toward people. If it touches you it goes off. Shoot it from a distance. Every hit makes it flicker faster, until it burns out.`,
      on() {
        veils = [];
        G.snags = [];
        nsG = null;
        healAll();
        topUp();
        clearMobs();
        mob('orb', 270, 0, { hp: 110 });
      },
      at: () => mobs()[0],
      ok: () => !mobs().length
    },
    {
      t: 'Arc Field',
      d: () =>
        `This is where they come from. An <b>Arc Field</b> burns anyone inside it and lets go of a Stray Charge every three and a half minutes. Throw scrap into it to short it out for <b>50 seconds</b>.`,
      on() {
        clearMobs();
        healAll();
        topUp();
        toYard(230);
        const p = yp(30, 0);
        G.snags = [{ k: 'arc', x: p.x, y: p.y, ph: 1, dr: null, show: 9, ot: 210 }];
        nsG = null;
      },
      at: () => G.snags.find(live),
      ok: () => G.snags.some(s => s.k === 'arc' && !live(s))
    },
    {
      t: 'Every snag',
      d: () => `The rest of the snags, and how to get past each one.`,
      on() {
        G.snags = [];
        nsG = null;
      },
      pages: snagPages
    },
    {
      t: 'Drift',
      d: () =>
        `The river leaves things behind. That light marks a piece of <b>drift</b>. Go and pick it up. In the city you find it in snags with a <b>sounder</b> in your pack.`,
      on() {
        veils = [];
        G.inv = G.inv.filter(i => !i.drift);
        G.belt = G.belt.filter(i => !i.drift);
        const p = yp(110, 0);
        corpses = [
          {
            x: p.x,
            y: p.y,
            ang: 0,
            man: 1,
            f: SF,
            inv: [newDrift('cork')],
            l: 999,
            name: DRIFT.cork.name,
            bag: 1,
            art: 1
          }
        ];
      },
      at: () => corpses.find(c => c.inv.length),
      ok: () => running && [...G.inv, ...G.belt].some(i => i.drift)
    },
    {
      t: 'Wear it',
      d: () =>
        `Loose drift leaks silt into you. Open your pack with ${K3('<b>Menu</b>', '<b>Pack</b>', '<b>{pack}</b>')}, choose the drift and <b>put it on your belt</b>. The lead tin in your pack closes round it, and a sealed piece still works.`,
      on() {
        G.snags = [];
        nsG = null;
        if (S.slots < 1) {
          G.suit = newSuit('coat', 80);
          stats();
        }
        if (![...G.inv, ...G.belt].some(i => i.drift)) G.inv.push(newDrift('cork'));
      },
      ok: () => G.belt.some(i => i.drift)
    },
    {
      t: 'Wash out silt',
      d: () =>
        `You are full of silt, and at <b>90%</b> it starts to kill you. A medic can clear it. So can a <b>silt flush</b>: open your pack, choose it and use it.`,
      hl: '#b-silt',
      on() {
        G.silt = 70;
        if (!count('flush')) give('flush');
        SCH.mem = {};
      },
      each() {
        if (G.silt > 80) G.silt = 80;
      },
      ok: () => used('flush') && !using
    }
  ]
);
let TURNB = null;
const turnRoom = () =>
  (TURNB ??= BLD.filter(b => !b.f && b.x < W && !b.dead)
    .map(b => b.rooms[0])
    .sort(
      (a, b) =>
        hyp(a.x + a.w / 2 - yardOf().x, a.y + a.h / 2 - yardOf().y) -
        hyp(b.x + b.w / 2 - yardOf().x, b.y + b.h / 2 - yardOf().y)
    )[0]);
chap(
  'The Turn',
  () => {
    healAll();
    topUp();
    toYard(150);
  },
  [
    {
      t: 'What the sirens mean',
      d: () =>
        `Every one to three days the river surges. You get <b>45 seconds</b> of sirens, then a storm that builds for 30 seconds, blows for over a minute and takes 30 more to die away. Be inside four walls for all of it, or it wears every part of you down at once.`,
      ...READ
    },
    {
      t: 'Get inside',
      d: () => `Sirens! Follow the marker into the building. Any dark doorway is open.`,
      on() {
        const q = turnRoom(),
          cx = q.x + q.w / 2,
          cy = q.y + q.h / 2;
        if (hyp(cx - G.x, cy - G.y) > 750) {
          for (let i = 0; i < 60; i++) {
            const a = i * 0.5,
              r = 260 + (i % 4) * 50,
              x = cx + Math.cos(a) * r,
              y = cy + Math.sin(a) * r;
            if (openAt(x, y, 14)) {
              goTo_(x, y);
              break;
            }
          }
        }
        G.turn = 0;
        G.nextTurn = 44.9;
        SCH.turn = 1;
      },
      at: () => {
        const q = turnRoom();
        return G.in ? null : { x: q.x + q.w / 2, y: q.y + q.h / 2 };
      },
      ok: () => sheltered(G.x, G.y) || G.in
    },
    {
      t: 'Buildings',
      d: () =>
        `Safe. You can wait out the Turn in any building, and so does everybody else. Shelves can be searched, and about four in ten have stairs.`,
      on() {
        SCH.turn = 0;
        G.turn = 0;
        G.nextTurn = 900;
        const q = turnRoom(),
          s = (q.keep || []).find(s => s.pr === 'shelf' && SHELVES[s.sid]);
        if (s) {
          if (G.shelf) delete G.shelf[s.sid];
          SCH.p = { x: s.x + s.w / 2, y: s.y + s.h / 2, sid: s.sid };
          return;
        }
        SCH.p = { x: G.x, y: G.y };
        for (let i = 1; i < 8; i++)
          for (let j = 1; j < 8; j++) {
            const p = { x: q.x + (q.w * i) / 8, y: q.y + (q.h * j) / 8 };
            if (openAt(p.x, p.y, 14) && hyp(p.x - G.x, p.y - G.y) > hyp(SCH.p.x - G.x, SCH.p.y - G.y)) SCH.p = p;
          }
      },
      at: () => SCH.p,
      ok: () => (SCH.p.sid === undefined ? near_(SCH.p) : running && !using && G.shelf?.[SCH.p.sid] !== undefined)
    }
  ]
);
chap(
  'Your pack',
  () => {
    G.turn = 0;
    toYard(150);
    healAll();
    topUp();
  },
  [
    {
      t: 'Open your pack',
      d: () =>
        `${K3('Press <b>Menu</b>', 'Tap <b>Pack</b>', 'Press <b>{pack}</b>')}. The game stops while it is open. The bar at the top is weight, and each item also takes up room.`,
      hl: '#menu',
      ok: () => seen('t:pack')
    },
    {
      t: 'Wear better gear',
      d: () =>
        `There is a <b>Waxed canal rig</b> in your pack. Choose it, then <b>Equip</b>. Small green and red numbers compare armor with what you have on.`,
      on() {
        if (G.suit?.k === 'wax') G.suit = newSuit('coat', 60);
        if (!G.inv.some(i => i.suit && i.k === 'wax')) G.inv.push(newSuit('wax', 85));
        stats();
      },
      ok: () => G.suit?.k === 'wax'
    },
    {
      t: 'Quick slots',
      d: () =>
        `Choose something you use, like the bread, and give it one of the five <b>slots</b>. Tapping an empty slot in the street also lets you pick.`,
      on() {
        topUp();
        G.quick = ['bandage', 'kit', 'aspirin', '', ''];
        SCH.q0 = G.quick.join();
      },
      ok: () => G.quick.join() !== SCH.q0
    },
    {
      t: 'Take things apart',
      d: () =>
        `Old gear breaks down into <b>scrap</b> and <b>cloth</b>. It takes a <b>disassembly tool</b> in the Tool slot, and one charge each time. Batteries fill it again. Choose the wool cap and take it apart. ${K3('<b>X</b> does it in one press', 'One-tap mode is at the top of the pack', 'Point at it and press <b>X</b>')}.`,
      on() {
        G.inv = G.inv.filter(i => !(i.hat && i.k === 'cap'));
        G.inv.push(newHat('cap', 40));
      },
      ok: () => !G.inv.some(i => i.hat && i.k === 'cap') && G.head?.k !== 'cap'
    },
    {
      t: 'Spend a level point',
      d: () =>
        `Jobs, kills and finds give you experience. You just got a point. Open <b>Body</b> and improve anything. Each skill goes up to ${PMAX}.`,
      on() {
        G.pts = Math.max(1, G.pts);
        SCH.pt = G.pts;
      },
      ok: () => G.pts < SCH.pt
    },
    {
      t: 'Every item in the game',
      d: () =>
        `A look at everything you can find, group by group. It is also under Tutorial on the main menu, so you do not have to remember it.`,
      pages: itemPages
    }
  ]
);
const mine = (t, k) => G.tasks.find(q => q.sch === 1 && q.t === t && (!k || q.k === k));
function schBoard() {
  G.tasks = [];
  const mk = t => {
    let q;
    for (let i = 0; i < 20; i++) {
      q = genJob(SF, t);
      if (q) return q;
    }
  };
  const Y = yardOf(),
    h = mk('hunt');
  Object.assign(h, {
    sch: 1,
    k: 'lark',
    need: 2,
    solo: false,
    hood: 'the practice yard',
    area: { x: Y.x, y: Y.y, r: 330, c: Math.floor((Y.x - OX) / CW), w: Math.floor(Y.y / CH) },
    name: 'Clear 2 Mudlarks (practice)',
    info: 'A small pack. Only that pack counts.',
    pay: 300
  });
  const f = mk('fetch');
  Object.assign(f, {
    sch: 1,
    k: 'cloth',
    need: 6,
    name: 'Bring 6 lengths of cloth (practice)',
    info: 'The stores are bare.',
    pay: 160
  });
  delete f.hard;
  G.boards[SF] = { cy: cycle(), v: 3, L: [h, f, mk('run'), mk('find'), mk('war'), mk('raid')].filter(Boolean) };
}
const ownJob = (t, ok) => {
  let q = mine(t);
  if (!q) {
    const L = G.boards[SF]?.L || [];
    const i = L.findIndex(o => o.sch === 1 && o.t === t);
    if (i < 0) {
      schBoard();
      return ownJob(t, ok);
    }
    q = L.splice(i, 1)[0];
    G.tasks.push(q);
  }
  if (ok) {
    q.ok = 1;
    q.got = q.need;
  }
  G.track = q.id;
  return q;
};
chap(
  'Jobs',
  () => {
    SET_b = SET.bmap;
    SET.bmap = 0;
    healAll();
    topUp();
    schBoard();
    toBase('board');
  },
  [
    {
      t: 'Your base',
      d: () =>
        `Every faction has a base with a yard, a smithy and a main building. This one belongs to <b>${FACTIONS[SF].name}</b>, and today so do you.`,
      read: 1,
      on() {
        toBase('supply');
      },
      at: () => baseFire(),
      ok: () => near_(baseFire(), 62)
    },
    {
      t: 'The job board',
      d: () =>
        `Go to the board and ${K3('press <b>A</b>', 'tap <b>Job board</b>', 'press <b>{use}</b>')}. It opens as a list or as a map.`,
      on() {
        if (!G.boards[SF]?.L.some(o => o.sch)) schBoard();
      },
      at: () => spt('board'),
      ok: () => seen('v:board')
    },
    { t: 'Every kind of job', d: () => `Here is what each one asks for and what it gives you.`, pages: jobPages },
    {
      t: 'Take a hunt',
      d: () =>
        `Open the board again and take <b>Clear 2 Mudlarks</b> under creature hunting. The white arrow will point the way to it.`,
      on() {
        if (!mine('hunt') && !G.boards[SF]?.L.some(o => o.sch && o.t === 'hunt')) schBoard();
      },
      at: () => (running ? spt('board') : null),
      ok: () => mine('hunt')
    },
    {
      t: 'Read the map',
      d: () =>
        `${K3('Press <b>View</b>', 'Tap <b>Map</b>', 'Press <b>{map}</b>')}. Jobs, stashes and bases are all on it. Choose a job to point the arrow at it, or tap the street to set a green marker. Close it when you have looked around.`,
      hl: '#mapb',
      on() {
        ownJob('hunt');
      },
      ok: () => seen('t:map') && running
    },
    {
      t: 'Do the job',
      d: () =>
        `Someone walked you over. The ones that count have faint green <b class="gn">&gt; &lt;</b> marks. Kill both.`,
      on() {
        const h = ownJob('hunt');
        h.ok = 0;
        h.got = 0;
        toYard(200);
        topUp();
        for (const t of [-0.2, 0.2]) mob('lark', 170, t, { hunt: h.id });
      },
      at: () => ents.find(e => e.hunt && e.hp > 0),
      ok: () => mine('hunt')?.ok
    },
    {
      t: 'Get paid',
      d: () =>
        `Back at base. A <b class="yl">gold arrow</b> hangs over anyone who owes you money. Talk to the trader and collect your pay.`,
      on() {
        ownJob('hunt', 1);
        G.done0 = G.done;
        toBase('board');
      },
      at: () => stf('trader'),
      ok: () => !mine('hunt')
    },
    {
      t: 'Bring supplies',
      d: () =>
        `The <b>supply board</b> lists what the stores are short of. They want 6 lengths of cloth, and you have them: <b>hand them over</b> there. The trader takes supplies too. The arrow over them is <b class="gn">green</b> for supplies, and striped when both kinds are ready.`,
      on() {
        if (!mine('fetch') && !G.boards[SF]?.L.some(o => o.sch && o.t === 'fetch')) {
          schBoard();
          G.boards[SF].L = G.boards[SF].L.filter(o => !(o.sch && o.t === 'hunt'));
        }
        if (count('cloth') < 8) give('cloth', 8);
        SCH.d0 = G.done;
        SCH.took = 0;
      },
      at: () => (mine('fetch') ? stf('trader') : spt('sboard')),
      ok: () => {
        if (mine('fetch')) SCH.took = 1;
        return G.done > SCH.d0 && !mine('fetch') && !G.boards[SF].L.some(o => o.sch && o.t === 'fetch');
      }
    }
  ]
);
let SET_b;
chap(
  'Services',
  () => {
    healAll();
    topUp();
    toBase('board');
  },
  [
    {
      t: 'Sell',
      d: () =>
        `Talk to the trader, open <b>Sell</b> and sell the silver hair comb or anything else. One button sells all your junk and trinkets, and another sells everything except ammo, medicine and food.`,
      on() {
        if (!count('t_comb')) give('t_comb');
        SCH.c0 = G.cash;
      },
      d2: 1,
      at: () => stf('trader'),
      ok: () => G.cash > SCH.c0,
      each() {
        if (G.cash < SCH.c0) SCH.c0 = G.cash;
      }
    },
    {
      t: 'Buy',
      d: () =>
        `Now open <b>Buy</b> and get something. New stock comes 24 hours after the last lot, and better rank means better prices.`,
      on() {
        SCH.c0 = G.cash;
      },
      each() {
        if (G.cash > SCH.c0) SCH.c0 = G.cash;
      },
      at: () => stf('trader'),
      ok: () => G.cash < SCH.c0
    },
    {
      t: 'See the medic',
      d: () =>
        `You are in a bad way again. The <b>medic</b> fixes every part, stops bleeding and washes out silt in one go. Talk to the medic and get treated.`,
      on() {
        if (!$('#panel').hidden) closePanel();
        for (const q in LIMB) {
          G.limb[q].w = 0;
          G.limb[q].hp = LMAX(q) * 0.5;
        }
        G.silt = 50;
        if (G.cash < 4000) G.cash = 4000;
      },
      at: () => stf('medic'),
      ok: () => G.silt < 2 && Object.keys(LIMB).every(q => G.limb[q].w > 0)
    },
    {
      t: 'The smith',
      d: () =>
        `The smithy is its own building in the yard. It has every tier of gun and armor, but the good ones need a higher <b>rank</b> with the faction.`,
      on() {
        SCH.seen['v:smith'] = 0;
      },
      at: () => stf('smith'),
      ok: () => seen('v:smith')
    },
    {
      t: 'The technician',
      d: () =>
        `Next to the smith. The <b>technician</b> repairs gear and lets you use the bench and the upgrade trees. Talk to them.`,
      on() {
        SCH.seen['v:tech'] = 0;
      },
      at: () => stf('tech'),
      ok: () => seen('v:tech')
    },
    {
      t: 'Craft something',
      d: () =>
        `Make <b>anything</b>, bandages for example. Materials in your chest count too, and better tools open better recipes.`,
      on() {
        for (const [k, n] of [
          ['cloth', 20],
          ['scrap', 30],
          ['wood', 12],
          ['powder', 20],
          ['alcohol', 4]
        ])
          if (count(k) < n) give(k, n - count(k));
        if (!count('tool1')) give('tool1');
      },
      at: () => (running ? stf('tech') : null),
      ok: () => /^Made /.test(msg) && !$('#panel').hidden
    },
    {
      t: 'Supply crate',
      d: () =>
        `The supply crate by the campfire fills up <b>every morning</b> with a little ammo and medicine. It is free. Open it.`,
      on() {
        delete G.supply[SF];
        SCH.seen['v:loot'] = 0;
      },
      at: () => spt('supply'),
      ok: () => G.supply[SF] === G.day
    },
    {
      t: 'Portals',
      d: () =>
        `The <b>portal master</b> stands by the stone altar. Pay, and a way to another base burns for five minutes. Talk to them and look at the map. No need to pay today.`,
      on() {
        SCH.seen['v:gate'] = 0;
      },
      at: () => stf('gate'),
      ok: () => seen('v:gate')
    },
    {
      t: 'Upstairs',
      d: () => `Walk up the <b>stairs</b> in the main building to the second floor.`,
      at: () => stairs(HQ[SF].rooms[0], 1),
      ok: () => G.in?.r === HQ[SF].rooms[1].id
    },
    {
      t: 'Your chest',
      d: () =>
        `This chest is yours. It holds five times what you can carry, and dying does not empty it. Open it and <b>put something away</b>.`,
      on() {
        SCH.ch = chestOf(SF).length;
      },
      at: () => {
        const c = HQ[SF].rooms[1].spots.chest;
        return !G.in
          ? stairs(HQ[SF].rooms[0], 1)
          : G.in.r === HQ[SF].rooms[1].id
            ? { x: c[0], y: c[1] }
            : stairs(ROOMS[G.in.r], 0);
      },
      ok: () => chestOf(SF).length > SCH.ch
    },
    {
      t: 'Bunks and the leader',
      d: () =>
        `The bunks are free, and you can sleep once your rest is at <b>15%</b> or less. The faction's <b>leader</b> is one floor up, and sells you a building of your own once you have $9,000. Go up and see.`,
      at: () => stairs(G.in ? ROOMS[G.in.r] : HQ[SF].rooms[0], 1),
      ok: () => G.in?.r === HQ[SF].rooms[2].id
    },
    {
      t: 'Save your game',
      d: () =>
        `Go back out to the <b>bonfire</b> and save. You can only save beside a lit one, and <b>nothing saves by itself.</b> This one is only for practice.`,
      on() {
        SCH.saved = 0;
        G.saveIn = 0;
        const p = baseFire();
        if (p) G.fires[p.id] = Math.max(G.fires[p.id] || 0, 1e6);
      },
      at: () => (G.in ? stairs(ROOMS[G.in.r], 0) : baseFire()),
      ok: () => SCH.saved
    },
    { t: 'Everyone at a base', d: () => `The whole list, with ranks, to look back on.`, pages: servPages }
  ]
);
chap(
  'Out in the city',
  () => {
    healAll();
    topUp();
    toYard(150);
  },
  [
    {
      t: 'Talk to someone',
      d: () =>
        `This one is friendly. Walk up and ${K3('press <b>A</b>', 'tap <b>Talk</b>', 'press <b>{use}</b>')}. You can barter with anyone like this, or <b>hire</b> them if your rank with their faction is as high as theirs.`,
      on() {
        clearMobs();
        const p = yp(90, 0),
          e = mkMan(SF, p.x, p.y, { rk: 1 });
        Object.assign(e, { sch: 1, guard: 1, home: p });
        ents.push(e);
        SCH.seen['v:npc'] = 0;
      },
      at: () => mobs()[0],
      ok: () => seen('v:npc') && running
    },
    {
      t: 'Friends and enemies',
      d: () =>
        `Enemies shoot on sight, and the Outcasts attack everyone. Shoot friendly people for no reason and their whole faction turns on you.`,
      ...READ
    },
    {
      t: 'Open a stash',
      d: () =>
        `Finished jobs mark <b>stashes</b> on your map: white, green, blue, then purple, each rarer and better. Better ones are guarded. This white one is all yours.`,
      on() {
        clearMobs();
        const Y = yardOf();
        let c = chests
          .filter(c => c.plate === undefined && !c.room && !nearFolk(c.x, c.y))
          .sort((a, b) => hyp(a.x - Y.x, a.y - Y.y) - hyp(b.x - Y.x, b.y - Y.y))[0];
        SCH.m = { id: c.id, tier: 1, x: c.x, y: c.y, guard: 0 };
        delete G.used[c.id];
        G.marks = [SCH.m];
        G.smark = c.id;
        if (hyp(c.x - G.x, c.y - G.y) > 420)
          for (let i = 0; i < 80; i++) {
            const a = i * 0.55,
              r = 200 - i,
              x = c.x + Math.cos(a) * r,
              y = c.y + Math.sin(a) * r;
            if (openAt(x, y, 14)) {
              goTo_(x, y);
              break;
            }
          }
      },
      at: () => SCH.m,
      ok: () => !G.marks.includes(SCH.m) && running
    },
    {
      t: 'Getting ahead',
      d: () =>
        `Stashes hold <b>tools</b>. Tools make better rounds, kits and gear. Better gear lets you take harder jobs. That is the whole loop.`,
      ...READ
    }
  ]
);

/* ---------- the card, and the book ---------- */
document.body.insertAdjacentHTML(
  'beforeend',
  `<div id="schf"></div><section id="sch" hidden aria-live="polite"><div id="sct"><span id="smk"></span><b id="sch_"></b><small></small><button id="scn" class="go">Next</button><button id="scm" aria-label="Tutorial options"></button></div><p id="scd"></p><i><b></b></i></section><section id="schp" hidden><div id="spt"><h2></h2><small></small></div><div id="schb"></div><div id="spb"></div></section>`
);
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
#schf{position:fixed;inset:0;background:#070607;opacity:0;pointer-events:none;z-index:9}#schf.on{animation:schf .7s ease-out}@keyframes schf{0%,25%{opacity:1}100%{opacity:0}}
#sch{position:fixed;z-index:11;left:50%;transform:translateX(-50%);top:calc(8px + var(--st));width:min(460px,calc(var(--vw)*100 - 20px));background:#141112d9;border:1px solid #4a3f39;border-left:3px solid #6fe08f;border-radius:5px;padding:5px 7px 5px 8px;font-size:15px;line-height:1.32;box-shadow:0 3px 14px #0008;pointer-events:auto;cursor:pointer}#sch[hidden]{display:none}#sct{display:flex;align-items:center;gap:7px;min-height:30px}#smk{flex:none;display:block;width:21px;height:24px}#smk svg{width:21px;height:24px;display:block}#sch_{flex:1 1 auto;min-width:0;font:700 16px/1.12 Barlow,sans-serif;color:#ffe3a4}#sct small{flex:none;color:#b3a698;font-size:12px}#scm{flex:none;min-height:30px!important;min-width:32px;padding:0 7px!important;font-size:12.5px!important;background:#2b2422;border:1px solid #4a3f39;color:#cfc2ae}#scn{flex:none;min-height:32px!important;padding:3px 13px!important;font-size:14.5px!important;margin:0}#scn[hidden]{display:none}#scd{margin:2px 2px 3px}#sch>i{display:block;height:2px;background:#0008;border-radius:2px;overflow:hidden}#sch>i b{display:block;height:100%;background:#6fe08f;transition:width .3s}
#sch.min #scd{display:none}#sch.min{width:max-content;max-width:min(380px,calc(var(--vw)*100 - 20px));background:#141112b8}#sch.min #sch_{font-size:14.5px;color:#efe4cf}#sch.done{border-color:#6fe08f}#sch.done #scd{opacity:.4}.sgo{font-style:normal;font-weight:700;color:#7ff0a2}.sgo::before{content:'\\25B6';font-size:.72em;margin:0 4px 0 2px;vertical-align:.1em}#sch.min:not(.done) #sch_{color:#9df0b6!important}#schp #spb .go{border-image:none!important;background:linear-gradient(#3f9a5e,#246b3e)!important;color:#f0fff4!important;border-color:#8ff0ab!important}
.wide.play #sch,.wide .play #sch{left:calc(286px + var(--sl));transform:none;width:calc(var(--vw)*100 - 540px - var(--sl) - var(--sr));min-width:min(290px,calc(var(--vw)*100 - 306px));font-size:13px;line-height:1.26}.wide .play #sch.min{width:max-content;min-width:0;max-width:max(200px,calc(var(--vw)*100 - 540px - var(--sl) - var(--sr)))}.wide .play #sch_{font-size:14.5px}.wide .play #sch small{display:none}
.upr .play #sch{top:calc(146px + var(--st));font-size:min(14px,calc(var(--vw)*3.55));line-height:1.27}@media(max-height:380px){.wide .play #sch{left:calc(236px + var(--sl));font-size:12px;line-height:1.22;padding:3px 6px}.wide .play #sch_{font-size:13.5px}.wide .play #sct{min-height:28px}}.schon #goal,.schon #loc{visibility:hidden}.schon #lvup{display:none!important}.schon .hud #turfl{display:none}
.desk .play #sch{left:50%;transform:translateX(-50%);width:min(480px,calc(var(--vw)*100 - 640px));font-size:15.5px;max-width:none}.desk .play #sch.min{width:max-content;max-width:480px}.desk .play #sch_{font-size:17px}.desk .play #sch small{display:block}
.paused #sch,.paused #sch.min{top:auto;bottom:0;left:0;right:0;transform:none;width:auto;max-width:none;min-width:0;border-radius:0;border-width:1px 0 0 0;border-top:2px solid #6fe08f;background:#141112;font-size:14px;padding:2px max(10px,var(--sr)) calc(2px + var(--sb)) max(10px,var(--sl));box-shadow:none}.paused #sch #sch_{font-size:15px}.paused #sch:not(.min){box-shadow:0 -10px 30px #000c}.paused #sch small{display:block}.paused #sch>i,.padon .paused #scm{display:none}.schon.paused{--sts:calc(37px + var(--sb))}.schon.paused #panel{bottom:var(--sts)!important;height:auto!important}.schon.paused #thumbs>*{translate:0 calc(-1*var(--sts))}.schon.paused #padbar{bottom:var(--sts)!important}
.schon.play #notes{top:calc(var(--schb,120px) + 6px)}
.schl{outline:3px solid #6fe08f!important;outline-offset:3px;border-radius:6px;animation:schl 1s infinite alternate}@keyframes schl{to{outline-color:#6fe08f44}}
#schp{position:fixed;inset:0;z-index:13;background:#0f0d0e var(--tex);display:grid;grid-template-rows:auto 1fr auto;padding:calc(10px + var(--st)) max(16px,calc(calc(var(--vw)*50) - 430px),var(--sr)) calc(10px + var(--sb)) max(16px,calc(calc(var(--vw)*50) - 430px),var(--sl))}#schp[hidden]{display:none}#spt{display:flex;justify-content:space-between;align-items:baseline;gap:10px;border-bottom:1px solid #4a3f39;padding-bottom:6px}#spt small{color:#b3a698}#schb{overflow-y:auto;padding:8px 0 14px}#spb{display:flex;gap:8px;padding-top:8px;border-top:1px solid #4a3f39}#spb button{flex:1;min-height:46px}.padon #schp{padding-bottom:52px}#schb .schq{display:block;width:100%;min-height:48px;margin:0 0 10px;text-align:left;border:1px solid #6d5a4c}#schb .chs{display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}#schb .chs button{text-align:left;min-height:48px;padding:8px 12px}#schb .chs .on{outline:2px solid #6fe08f}#schb .ti{break-inside:avoid}
</style>`
);
const cardOf = () => (SCH.hub ? HUBC : S_[SCH.i]),
  schH = () => {
    const r = boxOf($('#sch'));
    document.body.style.setProperty('--schb', Math.round(r.top + r.height) + 'px');
  };
const GOALS = {
  Walk: 'Go to the ring',
  Run: 'Run to the ring',
  Lamp: 'Turn the lamp on or off',
  Fire: 'Knock down all three targets',
  Reload: 'Reload',
  'Kinds of round': 'Load the harder rounds',
  'Second gun': 'Change guns',
  Strafe: 'Strafe sideways',
  Knife: 'Knock it down with the knife',
  'Take cover': 'Get behind the barrier',
  'Shooting stance': 'Go into stance',
  'Shoot from cover': 'Hit the far targets, in stance',
  'A real fight': 'Beat both Outcasts',
  'Search a body': 'Search one of them',
  'Stop the bleeding': 'Use a bandage',
  Ibuprofen: 'Take ibuprofen',
  Drink: 'Drink water',
  'Move between cover': 'Run to the marked cover',
  Parry: 'Parry on the green flash',
  'Finish it': 'Kill it',
  'Skin it': 'Skin it',
  Quillback: 'Dodge the lane, then kill it',
  'Silt crabs': 'Clear all three',
  'Throw scrap': 'Throw scrap at the sparks',
  'Silt Veil': 'Throw scrap into the gas',
  'Stray Charge': 'Shoot it from a distance',
  'Arc Field': 'Throw scrap into the field',
  Drift: 'Pick up the drift',
  'Wear it': 'Put the drift on your belt',
  'Wash out silt': 'Use the silt flush',
  'Get inside': 'Get inside before it hits',
  Buildings: 'Look around inside',
  'Open your pack': 'Open your pack',
  'Wear better gear': 'Equip the Waxed canal rig',
  'Quick slots': 'Put something in a quick slot',
  'Take things apart': 'Take the wool cap apart',
  'Spend a level point': 'Open Body and improve a skill',
  'The job board': 'Open the job board',
  'Take a hunt': 'Take the Clear 2 Mudlarks job',
  'Read the map': 'Open the map, then close it',
  'Do the job': 'Kill both marked Mudlarks',
  'Get paid': 'Collect your pay from the trader',
  'Bring supplies': 'Hand over the cloth at the supply board',
  Sell: 'Sell anything to the trader',
  Buy: 'Buy anything',
  'See the medic': 'Get treated',
  'The smith': 'Talk to the smith',
  'The technician': 'Talk to the technician',
  'Craft something': 'Make anything at the bench',
  'Supply crate': 'Open the green crate',
  Portals: 'Talk to the portal master',
  Upstairs: 'Go up to the second floor',
  'Your chest': 'Put something in your chest',
  'Your base': 'Walk to the bonfire',
  'Bunks and the leader': 'Go up to the third floor',
  'Save your game': 'Save at the bonfire',
  'Talk to someone': 'Talk to the stranger',
  'Open a stash': 'Open the white stash'
};
// what to do right now, in a few words
const goalOf = s =>
  SCH.hub
    ? nextSec() < 0
      ? 'Talk to the guide to finish'
      : 'Walk onto the green slab'
    : s.pages
      ? 'Read the guide\u2019s book'
      : s.read && !GOALS[s.t]
        ? 'When you have read this, walk to the ring'
        : GOALS[s.t] || s.t;
const cardMin = m => {
    const e = $('#sch'),
      s = cardOf(),
      w = !!m && !needsNext() && !(s.read && running);
    if (e.classList.contains('min') !== w) e.classList.toggle('min', w);
    const n = SCH.dn ? 'Done' : w ? goalOf(s) : s.t;
    if ($('#sch_').textContent !== n) $('#sch_').textContent = n;
    schH();
  },
  needsNext = () => {
    const s = cardOf();
    return !SCH.hub && !!s.pages && !GD; // only if the guide found nowhere to stand
  };
function drawCard() {
  const s = cardOf(),
    D = schSaved(),
    n = SCH.hub ? 0 : CHAP[s.c].len;
  $('#sct small').textContent = SCH.hub ? `${D.length} of ${CHAP.length}` : `${SCH.i - CHAP[s.c].at + 1} of ${n}`;
  $('#scd').innerHTML = `${s.d()} <em class="sgo">${goalOf(s)}</em>`;
  $('#sch>i b').style.width = (SCH.hub ? D.length / CHAP.length : (SCH.i - CHAP[s.c].at + 1) / n) * 100 + '%';
  $('#scn').hidden = !needsNext();
  $('#scn').innerHTML = 'Open' + (padLive ? ' <span class="pdk">A</span>' : '');
  $('#scm').innerHTML = padLive ? 'Hold <span class="pdk v">View</span>' : '•••';
  $('#sch').classList.remove('done');
  SCH.big = performance.now();
  SCH.pin = 0;
  SCH.at0 = [G.x, G.y];
  cardMin(!running);
}
$('#sch').addEventListener('click', e => {
  if (!SCH || e.target.closest('button') || needsNext()) return;
  e.stopPropagation();
  const m = !$('#sch').classList.contains('min');
  SCH.pin = m ? 0 : 1;
  SCH.big = m ? -1e9 : performance.now();
  cardMin(m);
  foley('cloth', 0.3);
});
function setStep(i, fresh) {
  document.querySelectorAll('.schl').forEach(e => e.classList.remove('schl'));
  if (!$('#limbs').hidden) closeLimb('');
  SCH.hub = 0;
  SCH.i = clamp(i, 0, S_.length - 1);
  SCH.mem = {};
  SCH.dn = 0;
  SCH.pg = -1;
  const s = cardOf();
  if (fresh) {
    CHAP[s.c].init();
    SCH.seen = {};
  }
  for (const k of ['v:loot', 'v:board', 't:map', 't:pack']) SCH.seen[k] = 0;
  try {
    s.on?.();
    if (s.pages) placeGuide();
  } catch (e) {
    oops(e, 'school');
  }
  stats();
  drawCard();
}
function toHub(at) {
  // back to the hall, beside the slab you came from
  if (!$('#panel').hidden) closePanel();
  if (!$('#limbs').hidden) closeLimb('');
  if (stance) setStance(false);
  if (using) stopUse();
  SET.bmap = SET_b ?? SET.bmap;
  SET_b = undefined;
  document.querySelectorAll('.schl').forEach(e => e.classList.remove('schl'));
  clearMobs();
  G.snags = [];
  nsG = null;
  G.tasks = [];
  G.marks = [];
  G.turn = 0;
  G.nextTurn = 900;
  healAll();
  topUp();
  if (strafe) setStrafe();
  SCH.hub = 1;
  SCH.dn = 0;
  SCH.mem = {};
  SCH.turn = 0;
  const g = at === undefined ? { x: HUB.x + HUB.w / 2 - 58, y: HUB.y + HUB.h / 2 - 58 } : slabAt(at),
    x = at === undefined ? g.x : g.x + (HUB.x + HUB.w / 2 - g.x) * 0.24,
    y = at === undefined ? g.y : g.y + (HUB.y + HUB.h / 2 - g.y) * 0.24;
  goTo_(x, y);
  G.in = { r: HUB.id, gate: { x: yardOf().x, y: yardOf().y } };
  G.x = x;
  G.y = y;
  camx = x;
  camy = y;
  placeGuide();
  drawCard();
}
function goSection(c) {
  gateRoar(0.8);
  shake = Math.max(shake, 5);
  buzz(40);
  $('#schf').style.background = '#5e0d08';
  setStep(CHAP[c].at, 1);
}
function startSchool(c, at) {
  audioOn();
  newGame(SF, yp(230, Math.PI));
  G.name = 'Trainee';
  G.t = 600;
  G.cash = 5000;
  G.snags = [];
  nsG = null;
  G.inv = [];
  G.belt = [];
  G.back = null;
  G.head = null;
  G.suit = newSuit('coat', 85);
  const g = newGun('tender', 90, 92);
  g.mag = GUNS.tender.mag;
  const h = newGun('stoop', 80, 85);
  h.mag = GUNS.stoop.mag;
  G.guns = [g, h];
  G.cur = 0;
  G.dtool = { k: 'dtool', id: uid++, n: 1, cond: 100 };
  SCH = { i: 0, mem: {}, seen: {}, pg: -1 };
  give('sound1');
  give('tin');
  give('matches', 1);
  topUp();
  healAll();
  play();
  document.body.classList.add('schon');
  $('#sch').hidden = false;
  c === undefined ? toHub() : goSection(c);
  if (at > (CHAP[c]?.at ?? 1e9) && at < CHAP[c].at + CHAP[c].len) setStep(at);
}
function endSchool() {
  if (!SCH) return;
  SET.bmap = SET_b ?? SET.bmap;
  SET_b = undefined;
  SCH = null;
  G.in = null;
  clearMobs();
  $('#sch').hidden = true;
  $('#schp').hidden = true;
  document.body.classList.remove('schon');
  document.querySelectorAll('.schl').forEach(e => e.classList.remove('schl'));
}
function nextStep() {
  if (SCH.hub) {
    SCH.dn = 1e15;
    goldBurst(boxOf($('#sch')));
    chime();
    keepSet(SCHK, []);
    setTimeout(() => {
      running = false;
      endSchool();
      showTitle();
    }, 750);
    return;
  }
  const c = cardOf().c;
  if (SCH.i + 1 < CHAP[c].at + CHAP[c].len) return setStep(SCH.i + 1);
  const D = schSaved();
  if (!D.includes(c)) keepSet(SCHK, [...D, c]);
  $('#schf').style.background = '';
  toHub(c);
  goldBurst(boxOf($('#sch')));
  chime();
}

/* ---------- the hall, its slabs, and the one who waits there ---------- */
const slabAt = c => {
    const n = CHAP.length,
      a = -2.36 + (c / n) * 6.2832;
    return { x: HUB.x + HUB.w / 2 + Math.cos(a) * 330, y: HUB.y + HUB.h / 2 + Math.sin(a) * 275 };
  },
  inHub = () => !!(SCH && G.in?.r === HUB.id),
  nextSec = () => CHAP.findIndex((_, i) => !schSaved().includes(i)),
  bookDue = () => !SCH.hub && !!cardOf().pages,
  allDone = () => !!SCH.hub && nextSec() < 0;
const HUBC = {
  t: 'The guide',
  d: () => {
    const D = schSaved().length,
      n = nextSec();
    return D >= CHAP.length
      ? `"That is all I have. Pick your people, pick your corner, and mind the river." You are ready to play. ${K3('Press <b>A</b>', 'Tap <b>the button</b>', 'Press <b>{use}</b>')} beside the guide to finish.`
      : D
        ? `"${['Good. Still breathing.', 'You learn faster than most.', 'Keep going.', 'The river has not had you yet.'][D % 4]}" Step onto any slab. Next up is <b>${CHAP[n].n}</b>.`
        : `"Nothing in here can kill you or touch your saves." Walk onto a slab and ${K3('press <b>A</b>', 'tap <b>the button</b>', 'press <b>{use}</b>')}. Start with <b>${CHAP[n].n}</b>.`;
  },
  at: () => {
    const n = nextSec();
    return n < 0 ? GD : slabAt(n);
  }
};
let GD = null;
function placeGuide() {
  if (!SCH) return;
  if (SCH.hub) {
    GD = { x: HUB.x + HUB.w / 2, y: HUB.y + HUB.h / 2 };
    return;
  }
  GD = null;
  for (let i = 0; i < 16 && !GD; i++) {
    const a = -2.4 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.39;
    for (const r of [70, 52]) {
      const x = G.x + Math.cos(a) * r,
        y = G.y + Math.sin(a) * r;
      if (openAt(x, y, 14)) {
        GD = { x, y };
        for (let q = 0; q < 8; q++) puff(x, y, '#2a2024', 2);
        break;
      }
    }
  }
}
function guideArt(g) {
  // the carving, with its eyes lit over the top; it breathes, and now and then it blinks
  const p = iso(g.x, g.y),
    t = calm ? 0 : tick,
    x = p[0],
    y = p[1],
    k = 1.02,
    sw = Math.sin(t * 0.8) * 0.01,
    br = 1 + Math.sin(t * 1.5) * 0.007,
    L = lit(g.x, g.y).map(v => Math.min(0.82, v * 0.8 + 0.07));
  X.save();
  X.translate(x, y);
  X.transform(1, 0, sw, br, 0, 0);
  X.translate(-x, -y);
  cast('guide', g.x, g.y, L, k);
  const u = 0.8 + 0.2 * Math.sin(t * 2.3),
    bl = calm || Math.sin(t * 0.9) < 0.992 ? 1 : 0.1,
    z = 1.32 * k;
  X.globalCompositeOperation = 'lighter';
  for (const [ex, ey] of [
    [x - 2.7 * z, y - 49.2 * z],
    [x + 2.5 * z, y - 49.2 * z]
  ]) {
    const G_ = X.createRadialGradient(ex, ey, 0, ex, ey, 9);
    G_.addColorStop(0, `rgba(255,64,38,${0.7 * u * bl})`);
    G_.addColorStop(0.3, `rgba(230,26,14,${0.32 * u * bl})`);
    G_.addColorStop(1, 'rgba(180,8,4,0)');
    X.fillStyle = G_;
    X.beginPath();
    X.arc(ex, ey, 9, 0, 7);
    X.fill();
  }
  X.restore();
}
function slabArt(g, c, near) {
  const dn = schSaved().includes(c),
    nx = c === nextSec(),
    L = lit(g.x, g.y).map(v => v * 1.15 + 0.1);
  for (const [r, z0, z1, col] of [
    [48, 0, 4, '#55504c'],
    [39, 4, 8, '#6f6861']
  ]) {
    const A = octa(g, r, z0),
      B = octa(g, r, z1);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      if (A[i][1] + A[j][1] > iso(g.x, g.y)[1] * 2)
        flatQuad([B[i], B[j], A[j], A[i]], col, L, 0.55 + 0.2 * ((i + 1) % 2));
    }
    X.fillStyle = tint(col, L);
    X.beginPath();
    B.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.closePath();
    X.fill();
    X.strokeStyle = tint('#2c2826', L);
    X.lineWidth = 1;
    X.stroke();
  }
  const t = calm ? 0 : tick,
    p = 0.7 + 0.3 * Math.sin(t * 4 + c);
  X.save();
  X.globalAlpha = dn ? 0.75 : p;
  spiral(g, 33, nx ? '#35c46a' : dn ? '#6d655c' : '#ff2d1c', 5.5, t * (near ? 3.4 : 1.4));
  X.globalAlpha = 1;
  spiral(g, 33, nx ? '#d9ffe4' : dn ? '#b8ada0' : '#ffc0a0', 1.6, t * (near ? 3.4 : 1.4));
  X.restore();
  const b = iso(g.x, g.y, 8),
    rx = 33 * K * 1.42,
    ry = rx / 2,
    H_ = (nx ? 120 : near ? 110 : 62) + Math.sin(t * 3 + c) * 6,
    C = nx ? '80,220,130' : dn ? '150,140,128' : '255,64,32';
  X.save();
  X.globalCompositeOperation = 'lighter';
  for (const [m, al] of [
    [1.1, 0.14],
    [0.75, 0.18],
    [0.4, 0.2]
  ]) {
    const gr = X.createLinearGradient(0, b[1] + ry, 0, b[1] - H_);
    gr.addColorStop(0, `rgba(${C},${al * 1.5})`);
    gr.addColorStop(1, `rgba(${C},0)`);
    X.fillStyle = gr;
    X.beginPath();
    X.ellipse(b[0], b[1], rx * m, ry * m, 0, 0, 3.1416);
    X.lineTo(b[0] - rx * m, b[1] - H_);
    X.lineTo(b[0] + rx * m, b[1] - H_);
    X.closePath();
    X.fill();
  }
  X.restore();
  LBL.push([`${dn ? '✓ ' : ''}${CHAP[c].n}`, g.x, g.y, nx ? '#8ff0ab' : dn ? '#a89e92' : '#efe4cf', 70]);
}
{
  drawExtras.after((Q, vis) => {
    if (!SCH) return;
    if (GD && (inHub() || (!G.in && !SCH.hub))) Q.push([GD.x + GD.y, 7, () => guideArt(GD)]);
    if (inHub())
      for (let c = 0; c < CHAP.length; c++) {
        const g = slabAt(c);
        Q.push([g.x + g.y - 66, 7, () => slabArt(g, c, hyp(g.x - G.x, g.y - G.y) < 60)]);
      }
  });
  drawLights.after((vis, glows) => {
    if (!inHub()) return;
    for (let c = 0; c < CHAP.length; c++) {
      const g = slabAt(c),
        col = c === nextSec() ? [90, 220, 130] : schSaved().includes(c) ? [150, 140, 128] : [255, 74, 46];
      glows.push([g.x, g.y, 130, col, 0.5, 30]);
    }
    glows.push([GD.x, GD.y, 150, [255, 190, 130], 0.45, 40]);
  });
  offerActions.after(t => {
    if (!SCH) return;
    if (inHub())
      for (let c = 0; c < CHAP.length; c++) {
        const g = slabAt(c);
        if (hyp(g.x - G.x, g.y - G.y) < 58) t(g.x, g.y, { t: 'slab', c, l: `Learn: ${CHAP[c].n}` }, 20);
      }
    if (GD && (inHub() || !G.in) && hyp(GD.x - G.x, GD.y - G.y) < 50)
      t(
        GD.x,
        GD.y,
        { t: 'guide', l: bookDue() ? 'Read the book' : allDone() ? 'Finish the tutorial' : 'Ask the guide' },
        bookDue() || allDone() ? 44 : 12
      );
  });
  const u0 = doUse;
  doUse = () => {
    const o = SCH && interact();
    if (o?.t === 'slab') return goSection(o.c);
    if (o?.t === 'guide') return SCH.dn ? 0 : bookDue() ? openPages() : allDone() ? nextStep() : schMenu();
    u0();
  };
}
const pageOpen = () => !$('#schp').hidden;
function freeze() {
  if (!$('#panel').hidden) closePanel();
  running = false;
  inp.fire = inp.mx = inp.my = 0;
  document.body.classList.add('paused');
  document.body.classList.remove('play');
  $('#sch').hidden = true;
  $('#schp').hidden = false;
  PF = null;
}
function thaw() {
  $('#schp').hidden = true;
  if (!SCH) return;
  $('#sch').hidden = false;
  running = true;
  document.body.classList.remove('paused');
  document.body.classList.add('play');
  PF = null;
}
function drawPages() {
  const P = SCH.P,
    [t, h] = P[SCH.pg];
  $('#spt h2').textContent = t;
  $('#spt small').textContent = `Page ${SCH.pg + 1} of ${P.length}`;
  $('#schb').innerHTML = h;
  $('#schb').scrollTop = 0;
  $('#spb').innerHTML =
    `${SCH.pg ? '<button data-sp="back">Back</button>' : ''}${SCH.pg < P.length - 1 ? '<button data-sp="done">Done reading</button>' : ''}<button data-sp="next" class="go">${SCH.pg < P.length - 1 ? 'Next page' : 'Done'}</button>`;
  PF = null;
}
function openPages() {
  SCH.P = cardOf().pages();
  SCH.pg = 0;
  freeze();
  drawPages();
  foley('cloth', 0.5);
}
const MASKI = `<span class="mski" aria-hidden="true"></span>`;
$('#smk').innerHTML = MASKI;
function schMenu() {
  const D = schSaved(),
    c = SCH.hub ? nextSec() : cardOf().c;
  freeze();
  $('#spt h2').textContent = 'The guide';
  $('#spt small').textContent = `${D.length} of ${CHAP.length} done`;
  $('#schb').innerHTML =
    `<button data-sp="leave" class="schq">Back to the main menu</button>${SCH.hub ? '' : `<div class="rec"><b>${cardOf().t}</b><small>${cardOf().d()}</small></div>`}<p>"Where to?" Each section runs from start to finish and brings you back to the hall.${padLive ? ' Hold the View button, the one with two squares left of the Xbox logo, to open this page any time.' : ''}</p><div class="chs">${CHAP.map((q, i) => `<button data-sc="${i}" class="${i === c ? 'on' : ''}">${D.includes(i) ? '✓ ' : ''}${q.n}</button>`).join('')}</div>`;
  $('#spb').innerHTML =
    `${SCH.hub ? '' : '<button data-sp="hub">Back to the hall</button><button data-sp="skip">Skip this step</button>'}<button data-sp="go" class="go">Keep going</button>`;
  $('#schb').scrollTop = 0;
}
$('#scn').addEventListener('click', e => {
  e.stopPropagation();
  if (!SCH || SCH.dn) return;
  cardOf().pages ? openPages() : (foley('cloth', 0.4), nextStep());
});
$('#scm').addEventListener('click', e => {
  e.stopPropagation();
  if (SCH) schMenu();
});
$('#schp').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  audioOn();
  foley('cloth', 0.5);
  if (b.dataset.sc !== undefined) {
    const c = +b.dataset.sc;
    $('#schp').hidden = true;
    thaw();
    goSection(c);
    return;
  }
  const k = b.dataset.sp;
  if (k === 'back') {
    SCH.pg--;
    drawPages();
  }
  if (k === 'done') {
    thaw();
    nextStep();
  }
  if (k === 'next') {
    if (SCH.pg < SCH.P.length - 1) {
      SCH.pg++;
      drawPages();
    } else {
      thaw();
      nextStep();
    }
  }
  if (k === 'go') thaw();
  if (k === 'skip') {
    thaw();
    nextStep();
  }
  if (k === 'leave') {
    $('#schp').hidden = true;
    endSchool();
    showTitle();
  }
  if (k === 'hub') {
    thaw();
    $('#schf').style.background = '';
    toHub(cardOf().c);
  }
});
for (const t of ['pointerdown', 'touchstart'])
  for (const q of ['#sch', '#schp']) $(q).addEventListener(t, e => e.stopPropagation(), { passive: true });
$('#tutb').insertAdjacentHTML('afterend', '<button id="schl">Play the tutorial</button>');
$('#schl').addEventListener('click', e => {
  e.stopPropagation();
  startSchool();
});

/* ---------- watching what you do ---------- */
{
  // noted as it opens: a body can be emptied and shut again before the next look
  const o0 = openPanel;
  openPanel = (v, t) => {
    o0(v, t);
    if (SCH && !$('#panel').hidden) SCH.seen[view ? 'v:' + view.t : 't:' + tab] = 1;
  };
}
let schT = 0;
function schLoop() {
  const now = performance.now();
  setTimeout(schLoop, SCH ? 90 : 400);
  if (!SCH) return;
  schT = now;
  const p = !$('#panel').hidden,
    B = document.body.classList;
  if (G.dead) return;
  B.add('schon');
  B.toggle('inloot', p && ['loot', 'chest'].includes(view?.t));
  B.toggle('inmap', p && fullMap());
  if (pageOpen()) return;
  glowHud();
  const over = ['#limbs', '#tut', '#gearm', '#tcard', '#saves', '#cred', '#keep', '#turnme'].some(
    q => $(q) && !$(q).hidden
  );
  if ($('#sch').hidden !== over) $('#sch').hidden = over;
  if (over) return;
  if (!SCH.dn && !SCH.pin && !needsNext()) {
    const age = now - SCH.big,
      gone = hyp(G.x - SCH.at0[0], G.y - SCH.at0[1]),
      read = Math.min(9000, 2200 + $('#scd').textContent.length * 28);
    cardMin(p || age > read || (age > 2200 && (gone > 90 || stance || inp.fire)));
  }
  if (p) {
    SCH.seen[view ? 'v:' + view.t : 't:' + tab] = 1;
  }
  const s = cardOf();
  if (SCH.pad !== padLive) {
    SCH.pad = padLive;
    drawCard();
  }
  if (SCH.pan !== p) {
    SCH.pan = p;
    SCH.pin = 0;
    if (!SCH.dn && !p) {
      SCH.big = performance.now();
      SCH.at0 = [G.x, G.y];
    }
    schH();
  }
  if (SCH.dn) {
    if (now > SCH.dn) nextStep();
    return;
  }
  if (SCH.redo && running) {
    SCH.redo = 0;
    healAll();
    if (SCH.hub) return;
    setStep(SCH.i);
    note('That would have killed you. Try it again.', 4);
    return;
  }
  try {
    if (running) {
      if (!count('chalk') || !(count('a38s') + count('a38h'))) topUp(); // nobody gets stuck for want of a thing to throw or shoot
      s.each?.();
    }
    if (s.ok?.()) {
      SCH.dn = now + 650;
      $('#sch').classList.add('done');
      $('#sch_').textContent = 'Done';
      if (AC?.state === 'running' && G.vol) {
        layerT(AC.currentTime, 784, 0.25, 0.1, 'triangle');
        layerT(AC.currentTime + 0.09, 1175, 0.4, 0.1, 'triangle');
      }
      buzz(15);
    }
  } catch (e) {
    console.warn(e);
  }
}
requestAnimationFrame(schLoop);
{
  stepWorld.before(dt => {
    if (SCH) {
      orbT = veilT = 99;
      if (!SCH.turn) {
        G.turn = 0;
        G.nextTurn = 900;
      }
      G.food = Math.max(G.food, 20);
      G.rest = Math.max(G.rest, 40);
      if (G.t > 1080 || G.t < 420) G.t = 600;
      if (G.ps < 40) G.ps = 60;
    }
  });
  const p0 = populate;
  populate = dt => {
    if (!SCH) p0(dt);
  };
  const w0 = war;
  war = n => {
    if (!SCH) w0(n);
  };
  const t0 = tipDue;
  tipDue = () => (SCH ? null : t0());
  const h0 = hurtMe;
  hurtMe = (d, l, p, w) => h0(SCH ? d * 0.4 : d, l, p, w);
  const d0 = onDeath;
  onDeath = (...a) => {
    if (!SCH) return d0(...a);
    G.dead = 0;
    healAll();
    running = true;
    SCH.redo = 1;
    red = 0;
  };
  const sv = saveTo;
  saveTo = n => {
    if (!SCH) return sv(n);
    SCH.saved = 1;
    msg = 'Saved. This was only practice, so nothing was written down.';
    foley('bell', 0.4);
    return true;
  };
  const vs = VIEW.saves;
  VIEW.saves = () =>
    SCH
      ? `<h2>Bonfire</h2><p>Pick a slot to save in. In the real game there are ten.</p><div class="sls"><div class="sl mt_"><u>1</u><span></span><div><b>Practice slot</b><small>Nothing here yet.</small></div><div class="sb_">${btn('slot', 'Save here', 1, '', 0, 'go')}</div></div></div>`
      : vs();
  const s0 = ACT.slot;
  ACT.slot = v => (SCH ? saveTo(+v) : s0(v));
  const q0 = ACT.title;
  ACT.title = () => {
    if (SCH) {
      closePanel();
      schMenu();
    } else q0();
  };
  const st = showTitle;
  showTitle = () => {
    endSchool();
    st();
    $('#schl').textContent = schSaved().length ? 'Continue the tutorial' : 'Play the tutorial';
  };
  newGame.before((...a) => {
    endSchool();
  });
  const l0 = load;
  load = o => {
    endSchool();
    return l0(o);
  };
  placeSnags.after(() => {
    if (SCH) {
      G.snags = [];
      nsG = null;
    }
  });
}

/* ---------- where to go ---------- */
{
  drawDueArrows.after(() => {
    if (!SCH || !running || SCH.dn) return;
    let p;
    try {
      p = cardOf().at?.();
    } catch (e_) {
      oops(e_, 'school');
    }
    if (!p) return;
    const [x, y] = seenAt(p.x, p.y, 0),
      m = 46,
      off = x < m || x > vw - m || y < 90 || y > vh - 70,
      t = calm ? 0 : tick;
    const away = hyp(p.x - G.x, p.y - G.y) > 60;
    if (!off)
      glideTo('sch', x, y, 0, 1, p, ({ x, y }, al) => {
        X.save();
        X.lineWidth = 3;
        X.strokeStyle = '#6fe08f';
        for (const q of [0, 0.5]) {
          const f = (t * 0.7 + q) % 1,
            r = (18 + f * 26) * zoom * zoomSeen;
          X.globalAlpha = (1 - f) * al;
          X.beginPath();
          X.ellipse(x, y, r, r * 0.6, 0, 0, 7);
          X.stroke();
        }
        const b = y - 92 * zoom * zoomSeen - Math.abs(Math.sin(t * 3)) * 7;
        if (away) {
          X.globalAlpha = al;
          X.fillStyle = '#6fe08f';
          X.strokeStyle = '#0b120c';
          X.lineWidth = 4;
          X.beginPath();
          X.moveTo(x, b + 13);
          X.lineTo(x - 11, b - 3);
          X.lineTo(x + 11, b - 3);
          X.closePath();
          X.stroke();
          X.fill();
        }
        X.restore();
      });
    else {
      const a = Math.atan2(y - vh / 2, x - vw / 2),
        r = Math.min((vw / 2 - m) / Math.abs(Math.cos(a) || 0.01), (vh / 2 - 74) / Math.abs(Math.sin(a) || 0.01));
      glideTo('schoff', vw / 2 + Math.cos(a) * r, vh / 2 + Math.sin(a) * r, a, 0, p, ({ x, y, a }, al) => {
        X.save();
        X.globalAlpha = al;
        X.translate(x, y);
        X.rotate(a);
        X.fillStyle = '#6fe08f';
        X.strokeStyle = '#0b120c';
        X.lineWidth = 5;
        const s = 1 + Math.sin(t * 5) * 0.08;
        X.scale(s, s);
        X.beginPath();
        X.moveTo(20, 0);
        X.lineTo(-10, -14);
        X.lineTo(-4, 0);
        X.lineTo(-10, 14);
        X.closePath();
        X.stroke();
        X.fill();
        X.rotate(-a);
        X.fillStyle = '#d9ffe4';
        X.font = '700 13px Barlow, sans-serif';
        X.textAlign = 'center';
        X.lineWidth = 3;
        const L_m = `${Math.round(hyp(p.x - G.x, p.y - G.y) / 12)} m`;
        X.strokeText(L_m, 0, 32);
        X.fillText(L_m, 0, 32);
        X.restore();
      });
    }
  });
}

{
  const w0 = worldArrow;
  worldArrow = (...a) => {
    if (!SCH || G.tasks.length) w0(...a);
  };
}
/* ---------- with a controller ---------- */
{
  let vh_ = 0;
  const p0 = padPlay;
  padPlay = (p, hit, down, up_) => {
    if (SCH && !SCH.dn) {
      if (!$('#scn').hidden && hit.a) {
        hit.a = 0;
        $('#scn').click();
        return;
      }
      if (hit.view) {
        vh_ = performance.now();
        hit.view = 0;
      }
      if (vh_ && down.view && performance.now() - vh_ > 480) {
        vh_ = 0;
        schMenu();
        return;
      }
      if (vh_ && up_.view) {
        vh_ = 0;
        hit.view = 1;
      }
    }
    p0(p, hit, down, up_);
  };
  const b0 = padBack;
  padBack = root => {
    if (root.id !== 'schp') return b0(root);
    const b = $('#spb [data-sp=back],#spb [data-sp=done],#spb [data-sp=go]') || $('#spb [data-sp=next]');
    b?.click();
  };
}

document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.pdk{display:inline-grid;place-items:center;min-width:19px;height:19px;padding:0 4px;box-sizing:border-box;border-radius:10px;background:#3e8f46;color:#fff;font:800 12px/1 Barlow,sans-serif;margin-left:3px}.pdk.v{background:#efe4cf;color:#17100e;border-radius:5px;font-size:11px}</style>'
);
{
  startWorld.after(() => {
    if (!SCH && G.in?.r === HUB.id) {
      const p = fireSpot(G.f) || campOf(G.f);
      G.in = null;
      G.x = p.x;
      G.y = p.y;
    }
  });
}
