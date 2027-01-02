// Slack Water: melee, skinning, hides, belt bonuses, breakable crates, bonfires, beds, supply crates, job boards, levels.

/* ---------- new things to carry ---------- */
Object.assign(ITEMS, {
  matches: {
    name: 'Box of matches',
    kg: 0.02,
    val: 45,
    t: 'gear',
    cond: 1,
    d: 'Lights bonfires. Eight matches to a box.'
  },
  docs: { name: 'Sealed documents', kg: 0.2, val: 0, t: 'quest', d: 'Somebody is paying to have these back.' },
  relic: {
    name: 'Wrapped relic',
    kg: 0.4,
    val: 0,
    t: 'quest',
    d: 'Wrapped in collar cotton. The client asked you not to look.'
  }
});
Object.assign(MATK, { matches: 'pills', docs: 'tear', relic: 'bell' });
ART.matches = () =>
  pa('M5 12h30v18H5z', '#8a3527') +
  pa('M5 12h30v5H5z', '#c9b892') +
  pa('M5 26h30v4H5z', '#2b2220') +
  ln('M12 12L9 4M20 12V3M28 12l4-7', '#d8c08c', 2) +
  ci(9, 4, 2.2, '#b23a24') +
  ci(20, 3, 2.2, '#b23a24') +
  ci(32, 5, 2.2, '#b23a24');
ART.docs = () =>
  pa('M8 6h24v29H8z', '#cbbd98') +
  pa('M12 3h24v29H12z', '#e2d6b4') +
  ln('M16 10h15M16 15h15M16 20h10', '#5b4c36', 1.3) +
  ci(30, 26, 4.5, '#9c3a2c');
ART.relic = () =>
  pa('M9 14Q20 4 31 14L33 32Q20 38 7 32Z', '#8f8673') +
  ln('M8 22Q20 27 32 22M20 8v28', '#5a4a34', 2.5) +
  ci(20, 23, 3.5, BR_);
for (const k of ['rib', 'roe', 'clapper', 'pin', 'shoe']) ITEMS[k].val = Math.round(ITEMS[k].val * 2.3); // skinning takes time now, so it pays

const HIDES = {
  h_lark: {
    name: 'Mudlark pelt',
    kg: 0.5,
    val: 480,
    d: 'Slick, scaled, and it never dries.',
    fx: { armor: 4, r_high: 15 }
  },
  h_wader: {
    name: 'Wader membrane',
    kg: 0.4,
    val: 720,
    d: 'Black umbrella silk with a pulse.',
    fx: { armor: 5, speed: 2 }
  },
  h_toll: {
    name: 'Tollman mantle',
    kg: 1.2,
    val: 1150,
    d: 'Hums when somebody lies nearby.',
    fx: { armor: 8, cut: 6 }
  },
  h_fitter: {
    name: 'Fitter canvas',
    kg: 0.7,
    val: 980,
    d: "Pinned to somebody else's measurements.",
    fx: { armor: 6, bal: 6 }
  },
  h_gullet: {
    name: 'Gullet skin',
    kg: 1,
    val: 860,
    d: 'Rubbery, and it seals itself when cut.',
    fx: { armor: 5, r_under: 20, r_high: 10 }
  },
  h_spindle: {
    name: 'Spindle silk',
    kg: 0.3,
    val: 900,
    d: 'Finer than anything the mills made.',
    fx: { armor: 3, speed: 3, r_loom: 20 }
  },
  h_stoker: {
    name: 'Stoker lagging',
    kg: 1.8,
    val: 1500,
    d: 'Boiler wool and burnt canvas.',
    fx: { armor: 10, r_lamp: 25, speed: -1 }
  },
  h_mule: {
    name: 'Towmule hide',
    kg: 2.2,
    val: 2300,
    d: 'A hundred years of harness did this.',
    fx: { armor: 13, speed: -3 }
  }
};
const HIDEC = {
    h_lark: '#5d6b4a',
    h_wader: '#3d4049',
    h_toll: '#6b5638',
    h_fitter: '#c3b294',
    h_mule: '#59453a',
    h_gullet: '#5f6b4c',
    h_spindle: '#a39c90',
    h_stoker: '#4a3a34'
  },
  newHide = b => ({ k: 'h_' + b, hide: 1, q: 0, id: uid++ });
const hideArt = k =>
  pa('M12 5L16 9H24L28 5L33 11L30 17L32 27L36 32L29 36L24 32H16L11 36L4 32L8 27L10 17L7 11Z', HIDEC[k]) +
  pa('M16 12h8l2 8-2 9h-8l-2-9z', '#ffffff18') +
  ln('M20 10v21M14 18l-4 2M26 18l4 2M14 25l-4 3M26 25l4 3', '#0006', 1.3);
// belt bonuses: drift now also sharpens a weapon class, or turns aside one hazard or kind of damage
for (const [k, fx_] of Object.entries({
  plumb: { dRif: 8 },
  cork: { r_under: 35, r_high: 35 },
  starch: { bal: 8 },
  rivet: { dSho: 10 },
  hush: { dPis: 10 },
  pane: { r_jar: 45 },
  bobbin: { cut: 10 },
  selvage: { r_loom: 45 },
  punch: { dSmg: 10 },
  whistle: { r_shift: 45 },
  gauge: { r_press: 35 },
  wick: { mel: 20, r_lamp: 50 }
}))
  Object.assign(DRIFT[k].fx, fx_);
Object.assign(FXN, {
  mel: 'Melee damage %',
  dPis: 'Pistol damage %',
  dSmg: 'Automatic damage %',
  dSho: 'Shotgun damage %',
  dRif: 'Rifle damage %',
  bal: 'Bullet resist %',
  cut: 'Creature resist %',
  r_under: 'Undertow resist %',
  r_high: 'High Water resist %',
  r_jar: 'Bell Jar resist %',
  r_loom: 'Loom resist %',
  r_shift: 'Second Shift resist %',
  r_press: 'Collar Press resist %',
  r_lamp: 'Lamplighter resist %'
});
const classOf = k => (GUNS[k].pel ? 'dSho' : GUNS[k].kg < 1.2 ? 'dPis' : GUNS[k].auto ? 'dSmg' : 'dRif'),
  gunBoost = k => 1 + (S[classOf(k)] || 0) / 100;
const HAZ = {
  'an Undertow': 'r_under',
  'a Collar Press': 'r_press',
  'a Bell Jar': 'r_jar',
  'the Loom': 'r_loom',
  'your Second Shift': 'r_shift',
  'High Water': 'r_high',
  'a Lamplighter': 'r_lamp',
  'a Live Wire': 'r_shift',
  'an Updraft': 'r_press',
  'a Pilot Light': 'r_loom',
  'the Gyre': 'r_under'
};
const CUTS = new Set(Object.values(BEASTS).map(b => 'a ' + b.name)),
  SHOTS = new Set([...FK, ...OUT].map(f => FACTIONS[f].name));
function woundMul(why) {
  const q = soundPc('torso');
  return (1 + (1 - q) * 0.5) * (1 - clamp(CUTS.has(why) ? S.cut || 0 : SHOTS.has(why) ? S.bal || 0 : 0, 0, 60) / 100);
}
const hazMul = why => 1 - clamp(S[HAZ[why]] || 0, 0, 85) / 100;
const aimWound = () => {
  const h = soundPc('head');
  return (1 - h) * 0.07 + (G.rest < 15 ? 0.025 : 0) + (G.silt >= 50 ? 0.035 : 0);
};

/* ---------- levels ---------- */
const LIMB0 = Object.fromEntries(Object.keys(LIMB).map(k => [k, LIMB[k][1]])),
  PERKS = {
    scav: ['Scavenging', 'More and better loot from stashes, crates, bodies and skins.'],
    bart: ['Bartering', 'Buy for 3% less and sell for 3% more.'],
    vit: ['Strength', '2% more health in every limb and 2% more melee damage.'],
    hunt: ['Hunting', 'Skin 2% faster, 3% better odds of a pelt, 1% more damage to creatures.']
  },
  PMAX = 12;
const xpNeed = l => Math.round(135 * l ** 1.33 * (1 - 0.42 * clamp((l - 5) / 6, 0, 1))),
  perk = k => G?.perk?.[k] || 0,
  applyVit = () => {
    for (const k in LIMB) LIMB[k][1] = Math.round(LIMB0[k] * (1 + 0.02 * perk('vit')));
  };
function addXp(n) {
  G.xp += Math.round(n);
  let up = 0;
  while (G.xp >= xpNeed(G.lvl)) {
    G.xp -= xpNeed(G.lvl);
    G.lvl++;
    G.pts++;
    up = 1;
  }
  if (up) {
    const m = `Level ${G.lvl}. Tap the arrow to spend your point.`;
    running && typeof levelMoment !== 'function' ? note(m, 5) : 0;
    if (AC?.state === 'running' && G.vol)
      [392, 494, 587, 784].forEach((f, i) => layerT(AC.currentTime + i * 0.1, f, 0.7, 0.09, 'triangle'));
    buzz(60);
  }
}
const lucky = (p = 0.08) => rnd() < perk('scav') * p,
  scavN = n => Math.max(1, Math.round(n * (1 + perk('scav') * 0.05 * rnd() * 2)));
ACT.perk = k => {
  if (G.pts < 1 || perk(k) >= PMAX) return;
  G.pts--;
  G.perk[k]++;
  if (k === 'vit') {
    const o = { ...Object.fromEntries(Object.keys(LIMB).map(q => [q, LIMB[q][1]])) };
    applyVit();
    for (const q in LIMB) {
      const L = G.limb[q],
        u = LIMB[q][1] - o[q];
      L.hp += u;
      if (L.w > 0) L.w += u;
    }
  }
  foley('bell', 0.4);
  msg = PERKS[k][0] + ' improved.';
};
const body0 = PAGE.body;
PAGE.body = () =>
  `<div class="ph" id="lvpts"><h3>Level ${G.lvl}</h3><span class="lvx">${G.xp} of ${xpNeed(G.lvl)} XP</span></div><i class="bar xp"><b style="width:${(G.xp / xpNeed(G.lvl)) * 100}%"></b></i>${G.pts ? `<p class="ok"><b>${G.pts} point${G.pts > 1 ? 's' : ''} to spend.</b></p>` : ''}${Object.keys(
    PERKS
  )
    .map(
      k =>
        `<div class="rec"><b>${PERKS[k][0]} ${perk(k)}/${PMAX}</b><small>${PERKS[k][1]}</small>${btn('perk', 'Improve', k, '', !G.pts || perk(k) >= PMAX, G.pts ? 'go' : '')}</div>`
    )
    .join(
      ''
    )}<p><small>Hurt legs slow you. Hurt arms and head spoil your aim. A hurt torso makes every hit worse.</small></p>${body0()}`;

/* ---------- where things stand ---------- */
let CHN = -1;
const CHM = new Map(),
  chestsBy = (i, j) => {
    if (CHN !== chests.length) {
      CHN = chests.length;
      CHM.clear();
      for (const c of chests) {
        const k = gk(Math.floor(c.x / GC), Math.floor(c.y / GC)),
          L = CHM.get(k);
        L ? L.push(c) : CHM.set(k, [c]);
      }
    }
    return CHM.get(gk(i, j));
  }; // hiding places by square
const freeAt = (x, y, r) => {
  for (let i = Math.floor((x - r) / GC); i <= Math.floor((x + r) / GC); i++)
    for (let j = Math.floor((y - r) / GC); j <= Math.floor((y + r) / GC); j++) {
      const L = grid.get(gk(i, j));
      if (L) for (const s of L) if (x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.h + r) return false;
    }
  const m = r + 26;
  for (let i = Math.floor((x - m) / GC); i <= Math.floor((x + m) / GC); i++)
    for (let j = Math.floor((y - m) / GC); j <= Math.floor((y + m) / GC); j++) {
      const L = chestsBy(i, j);
      if (L) for (const c of L) if (hyp(c.x - x, c.y - y) < m) return false;
    }
  return true;
};
const CRATES = [],
  PYRES = [];
{
  const r = seeded(5150);
  r();
  const at = (b, m) => [b.x + m + r() * (b.w - m * 2), b.y + m + r() * (b.h - m * 2)];
  for (const b of blocks)
    if (!b.f && !b.an && b.k !== 'home' && b.k !== 'creek' && r() < 0.3)
      for (let t = 0; t < 12; t++) {
        const [x, y] = at(b, 40);
        if (
          freeAt(x, y, 30) &&
          !inBld(b, x - 24, y - 24) &&
          !inBld(b, x + 24, y + 24) &&
          !inBld(b, x - 24, y + 24) &&
          !inBld(b, x + 24, y - 24) &&
          !PYRES.some(p => hyp(p.x - x, p.y - y) < 700) &&
          !CRATES.some(c => hyp(c.x - x, c.y - y) < 46)
        ) {
          PYRES.push({ id: PYRES.length, x: Math.round(x), y: Math.round(y), r: 240 });
          break;
        }
      }
}
const spotOf = (f, k) => {
  const b = baseOf(f);
  return {
    board: [b.x + HALLAT.board[0], b.y + HALLAT.board[1]],
    supply: supSpot(f),
    sboard: [b.x + HALLAT.sboard[0], b.y + HALLAT.sboard[1]],
    chest: HQ[f].rooms[1].spots.chest
  }[k];
};
function sysReset() {
  for (const k in LIMB) LIMB[k][1] = LIMB0[k];
}
const startWorld = hookable(function startWorld() {
  G.xp ??= 0;
  G.lvl ??= 1;
  G.pts ??= 0;
  G.perk ??= {};
  for (const k in PERKS) G.perk[k] ??= 0;
  G.boards ??= {};
  G.extra ??= {};
  G.supply ??= {};
  G.broken ??= {};
  G.fires ??= {};
  for (const t of G.tasks) if (t.t === 'hunt' && !t.area) Object.assign(t, huntArea(t.f));
  applyVit();
  mel = null;
  shards = [];
  workInit();
  if (!G.matched) {
    G.matched = 1;
    give('matches');
  }
});

/* ---------- melee ---------- */
let mel = null,
  melCd = 0,
  shards = [];
const bestKnife = () =>
  sharps().sort(
    (a, b) => BLADES[b.k].dmg * (0.55 + (0.45 * b.cond) / 100) - BLADES[a.k].dmg * (0.55 + (0.45 * a.cond) / 100)
  )[0];
// what a swing would land on when nobody is there to hit: only things in front of you, and what you are facing beats what is closer
function thingToHit(reach) {
  let best = null,
    bs = 1e9;
  const look = (x, y, gap, more) => {
    const q = Math.atan2(y - G.y, x - G.x) - G.ang,
      off = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))),
      s = gap + off * 46;
    if (gap > reach + 20 || off > 1.15 || s >= bs) return;
    bs = s;
    best = { x, y, gap, ...more };
  };
  for (const c of CRATES) if (!G.broken[c.id]) look(c.x, c.y, hyp(c.x - G.x, c.y - G.y) - 10, { c });
  if (!G.in)
    for (const s of ROWB) {
      if (s.gone) continue;
      const x = clamp(G.x, s.x + 3, s.x + s.w - 3),
        y = clamp(G.y, s.y + 3, s.y + s.h - 3),
        d = hyp(x - G.x, y - G.y);
      if (d < reach * 0.8) look(x, y, d, { s });
    }
  return best;
}
function melee() {
  if (mel || melCd > 0 || !G || G.dead) return;
  if (using) stopUse();
  if (reload > 0) reload = 0;
  const kn = bestKnife(),
    g = gun(),
    kind = kn ? 'knife' : g ? 'bash' : 'fist',
    reach = kind === 'knife' ? 58 : kind === 'bash' ? 62 : 46;
  let t = null,
    bd = reach + 42;
  for (const e of ents)
    if (!e.fix && e.hp > 0 && (!e.man || hostile(e.f) || e.mad > 0)) {
      const d = hyp(e.x - G.x, e.y - G.y) - e.r;
      if (d < bd) {
        bd = d;
        t = e;
      }
    }
  if (!t && (t = thingToHit(reach))) bd = t.gap;
  const a0 = G.ang;
  if (t) {
    G.ang = Math.atan2(t.y - G.y, t.x - G.x);
    const q = t.s ? 0 : clamp(bd - 26, 0, 26);
    if (q > 1) shove(G, Math.cos(G.ang) * q, Math.sin(G.ang) * q);
  }
  mel = {
    a0,
    at: t?.c || t?.s,
    kind,
    t: 0,
    T: kind === 'knife' ? 0.3 : kind === 'bash' ? 0.5 : 0.46,
    hit: 0,
    reach,
    kn,
    v: smackN++ % 3 === 2 ? 1 : 0,
    gk: g?.k
  };
  melCd = mel.T + (kind === 'knife' ? 0.12 : 0.3);
  cool = Math.max(cool, mel.T);
  G.stam = Math.max(0, G.stam - (kind === 'knife' ? 5 : 9));
  mel.a = G.ang;
  foley(kind === 'knife' ? 'slash' : 'cloth', 1);
  if (kind === 'bash') foley('heave', 1, mel.T * 0.2);
  buzz(12);
}
function meleeHit() {
  const m = mel,
    g = gun(),
    boost = 0.35 * (1 + (S.mel || 0) / 100) * (1 + perk('vit') * 0.02),
    dmg =
      (m.kind === 'knife'
        ? BLADES[m.kn.k].dmg * (0.55 + (0.45 * m.kn.cond) / 100)
        : m.kind === 'bash'
          ? 24 + GUNS[g.k].kg * 5
          : 13) * boost;
  let any = 0;
  if (!m.v) fx.push({ t: 'sl', x: G.x, y: G.y, a: m.a, l: 0.16, r: m.reach, knife: m.kind === 'knife' });
  for (const e of ents) {
    if (e.fix || e.hp <= 0 || (e.man && !hostile(e.f) && !(e.mad > 0))) continue;
    const D0 = hyp(e.x - G.x, e.y - G.y),
      d = D0 - e.r,
      away = D0 > 1 ? Math.atan2(e.y - G.y, e.x - G.x) : m.a,
      a = away - m.a,
      latched = !e.man && (d < 24 || e.near > 0);
    if (d > m.reach || (!latched && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 1.25)) continue;
    const sneak = !e.tgt;
    hitv = [Math.cos(away) * 850, Math.sin(away) * 850];
    hurt(e, dmg * (sneak ? 2.4 : 1), P0, m.kind === 'knife' ? 0.4 : 0);
    hitv = null;
    if (e.hp > 0) {
      const kb = (latched ? 24 : m.kind === 'bash' ? 22 : 6) * (e.k === 'mule' ? 0.3 : 1);
      e.stag = m.kind === 'bash' ? 0.7 : latched ? 0.55 : 0.32;
      shove(e, Math.cos(away) * kb, Math.sin(away) * kb);
      if (latched) e.bite = Math.max(e.bite || 0, 0.75);
      e.cd = Math.max(e.cd, 0.5);
    }
    any = 1;
    foley(m.kind === 'knife' ? 'stab' : 'wet', 1.1);
    if (m.kind === 'bash') smackHit(e, away);
  }
  // the thing the swing was thrown at, or the nearest box in front of it
  if (!any && !(m.at && !CRATES.includes(m.at))) {
    let c = null,
      bd = m.reach;
    for (const q of m.at ? [m.at] : CRATES) {
      if (G.broken[q.id]) continue;
      const d = hyp(q.x - G.x, q.y - G.y) - 12,
        a = Math.atan2(q.y - G.y, q.x - G.x) - m.a;
      if (d < bd && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 1.2) {
        bd = d;
        c = q;
      }
    }
    if (c) {
      hitCrate(c, m.kind === 'fist' ? 1 : m.kind === 'knife' && c.v === 4 ? 1.2 : 2);
      any = 1;
    }
  }
  if (!any) hitThing(m);
  if (any) {
    shake = Math.min(11, shake + (m.kind === 'bash' ? 10 : 4));
    slowT = Math.max(slowT, m.kind === 'bash' ? 0.11 : 0.055);
    buzz(30);
    if (m.kind === 'knife') {
      m.kn.cond = Math.max(0, m.kn.cond - 0.8);
      if (m.kn.cond < 1) {
        m.kn.cond = 0;
        note('Your knife is ruined. Sharpen it with a whetstone.', 4);
      }
    } else if (m.kind === 'bash') {
      const p = pick(['bolt', 'spring', 'trigger', 'feed']);
      if (rnd() < 0.6) g.parts[p] = Math.max(1, g.parts[p] - 1);
    }
  }
}

/* ---------- breakable crates ---------- */
function splinter(c, a, p) {
  const q = a + R(-1.3, 1.3),
    v = R(30, 190) * p;
  shards.push({
    x: c.x + R(-8, 8),
    y: c.y + R(-8, 8),
    z: R(4, 24),
    vx: Math.cos(q) * v,
    vy: Math.sin(q) * v,
    vz: R(50, 210) * p,
    a: R(0, 6),
    va: R(-14, 14),
    w: R(5, 17),
    h: R(2, 4.5),
    c: pick(c.v > 2 ? ['#5d6a66', '#3d4a47', '#7a7f7c', '#5b3a2c'] : ['#8a6643', '#75563a', '#5d4230', '#9c7750']),
    l: R(4, 7),
    b: 0
  });
  if (shards.length > 150) shards.splice(0, 20);
}

/* ---------- bonfires ---------- */
const nearPyre = () => PYRES.find(p => G.fires[p.id] > 0 && hyp(p.x - G.x, p.y - G.y) < 105) || houseFire();
function lightPyre(p) {
  const m = G.inv.find(i => i.k === 'matches');
  if (!m) return note('You need matches to light this.');
  timed({
    T: 1.8,
    label: 'Lighting the fire',
    art: { k: 'matches', n: 1 },
    low: 1,
    at: p,
    snd: 'tear',
    done() {
      m.cond -= 12.5;
      if (m.cond < 1) {
        rm(m);
        note('That was the last match in the box.');
      }
      G.fires[p.id] = 260;
      stats();
      if (AC?.state === 'running' && G.vol) {
        layerN(AC.currentTime, 700, 1.2, 0.4, 'lowpass');
        layerN(AC.currentTime + 0.2, 2400, 0.5, 0.14);
      }
      ring(p.x, p.y, 70, '#ffb35c');
      note('The fire takes. Stay close to heal slowly.');
    }
  });
}

/* ---------- timed actions share the item ring ---------- */
const timed = hookable(function timed(o) {
  if (using) return stopUse('Stopped.');
  using = { k: 'act', t: 0, n: 0, ...o };
  const u = UE();
  u.className = '';
  u.hidden = false;
  $('#uart').innerHTML = art(o.art);
  $('#uname').textContent = o.label;
  foley(o.snd, 0.8);
  buzz(10);
});
const useTick0 = useTick;
useTick = dt => {
  if (!using || using.k !== 'act') return useTick0(dt);
  const o = using;
  if (inp.fire) return stopUse('Stopped to shoot.');
  if (o.at && hyp(o.at.x - G.x, o.at.y - G.y) > 72) return stopUse('You moved away.');
  o.t += dt;
  const f = clamp(o.t / o.T, 0, 1);
  $('#uring').style.strokeDashoffset = 283 * (1 - f);
  $('#uleft').textContent = Math.max(0, o.T - o.t).toFixed(1);
  const n = Math.floor(o.t / 0.62);
  if (n > o.n && f < 0.95) {
    o.n = n;
    foley(o.snd2 && n % 2 ? o.snd2 : o.snd, 0.55);
    o.tick?.();
  }
  if (f >= 1) {
    using = null;
    UE().className = 'done';
    setTimeout(() => {
      if (!using) UE().hidden = true;
    }, 340);
    buzz(35);
    o.done();
  }
};
function skinIt(c) {
  const kn = bestSkinner();
  if (!kn)
    return note(
      G.inv.some(i => isBlade(i.k))
        ? 'Your knife is at 0%. Sharpen it with a whetstone first.'
        : 'You need a knife to skin this.'
    );
  timed({
    T: 4.5 * (1 - 0.02 * perk('hunt')),
    label: 'Skinning',
    art: { k: kn.k, n: 1 },
    low: 1,
    skin: 1,
    at: c,
    snd: 'flay',
    snd2: 'wet',
    tick() {
      if (SET.blood) decal(c.x + R(-14, 14), c.y + R(-14, 14), R(0.08, 0.2), HUE(c));
    },
    done() {
      const got = [],
        q = 0.7 + kn.cond / 333;
      kn.cond = Math.max(0, kn.cond - 2);
      if (kn.cond < 1) {
        kn.cond = 0;
        note('That was the last of the edge. Sharpen the knife.', 4);
      }
      if (c.skin !== 'meat' && rnd() < q) {
        const n = 1 + (lucky() ? 1 : 0);
        give(c.skin, n);
        got.push(ITEMS[c.skin].name.toLowerCase() + (n > 1 ? ' ×2' : ''));
      }
      if (UNIQUE[c.k] && (c.tro || rnd() < BLADES[kn.k].rare)) {
        give(UNIQUE[c.k], 1);
        got.push('a ' + ITEMS[UNIQUE[c.k]].name.toLowerCase());
        foley('bell', 0.8);
      }
      if (rnd() < 0.1 + perk('hunt') * 0.03 + BLADES[kn.k].pelt) {
        const h = newHide(c.k);
        G.inv.push(h);
        got.push(HIDES[h.k].name.toLowerCase());
        foley('bell', 0.6);
      }
      if (!['fitter', 'spindle', 'stoker'].includes(c.k)) {
        give('meat', c.k === 'mule' ? 4 : c.k === 'boar' ? 3 : 1);
        got.push('river meat');
      } else if (c.k === 'fitter') {
        give('cloth', 4);
        got.push('cloth');
      } else got.push(c.k === 'stoker' ? 'scrap' : 'copper wire');
      if (c.k === 'spindle') give('wire', 2);
      if (c.k === 'stoker') give('scrap', 5);
      for (const i of c.inv) {
        i.id ? G.inv.push(i) : give(i.k, i.n);
        got.push('a ' + nameOf(i).toLowerCase());
        if (ITEMS[i.k]?.t === 'rare') foley('bell', 0.6);
      }
      c.inv = [];
      c.skin = null;
      addXp(15);
      stats();
      note('Took ' + got.join(', ') + '.', 4);
    }
  });
}

/* ---------- sleep ---------- */
function sleepFor(h) {
  const f = document.createElement('div');
  f.id = 'fade';
  f.innerHTML = `<b>${h} hours later</b>`;
  document.body.append(f);
  setTimeout(() => f.remove(), 2300);
  G.t += h * 60;
  while (G.t >= 1440) {
    G.t -= 1440;
    G.day++;
  }
  G.rest = Math.min(100, G.rest + h * 13);
  G.food = Math.max(5, G.food - h * 2.3);
  G.water = Math.max(5, G.water - h * 2.8);
  restLimbs(h);
  G.bleed = 0;
  war(h * 2);
  msg = 'Rested.';
  foley('cloth', 1);
}
ACT.sleep = h => sleepFor(+h || 8);
VIEW.bed = () =>
  `<h2>${view.f ? FACTIONS[view.f].name + ': bunks' : 'Your cot'}</h2><p>Sleeping restores rest, sets patches and heals you a little. You wake hungry and thirsty.</p><div class="parts"><div><span>Rest</span>${bar(G.rest, 100, condC(G.rest))}<small>${Math.round(G.rest)}</small></div></div><div class="acts">${[2, 4, 8].map(h => btn('sleep', `Sleep ${h} hours`, h, '', 0, h === 8 ? 'go' : '')).join('')}</div>`;

/* ---------- supply crate ---------- */
function openSupply(f) {
  if (G.supply[f] === G.day) return note('Empty. They refill it every morning.');
  G.supply[f] = G.day;
  G.hintC = 0;
  const c = G.guns.find(Boolean),
    AMT = { 38: 18, 9: 23, 12: 8, 30: 6, 556: 8, 308: 3 },
    inv = [];
  if (c) give('a' + GUNS[c.k].cal + 's', Math.round(AMT[GUNS[c.k].cal] * 1.15), inv);
  for (const q in AMT) give('a' + q + 's', Math.round(AMT[q] * 1.15 * 1.1), inv);
  give('bandage', 1, inv);
  give(pick(['water', 'bread']), 1, inv);
  if (rnd() < 0.4) give('aspirin', 2, inv);
  const o = { name: 'Supply crate', inv, x: G.x, y: G.y + 6, ang: 0, man: 1, f, l: 200, bag: 1 };
  corpses.push(o);
  foley('can');
  openPanel({ t: 'loot', c: o });
}

/* ---------- jobs ---------- */
const DOCS = [
    'the Survey field notes',
    'a Cordon duty roster',
    'the Meridian shipping ledger',
    'a deed to the Ironworks',
    'the 1887 pattern book',
    'a box of unsent letters'
  ],
  RELICS = [
    'a stopped pocket watch',
    'a brass church key',
    'a glass negative of River Street',
    'a drowned hymn board',
    "the lockmaster's whistle"
  ];
const LONER = {
  lark: 'Old Gutter',
  wader: 'the Lame Heron',
  toll: 'the Ferry Bell',
  fitter: 'Number Nine',
  mule: "Dutch Harry's mule",
  gullet: 'the Sluice Mother',
  spindle: 'Widow Bobbin',
  stoker: 'Night Shift'
};
const landNear = (b, f) => {
  const [c, r] = FACTIONS[f].base;
  return b.c < bankAt(b.r) === c < bankAt(r);
}; // hunts stay on your side of the river
// jobs sit in a ring around the board: clear of every base, not a long walk, and never deeper into enemy ground than its edge
const foeHeld = (f, c, r) => {
    const o = (G?.own || OWN0)[c + ',' + r];
    return !!o && o !== f && (relOf(f, o) < 0 || (!!G?.rep && f === G.f && hostile(o)));
  },
  DEPM = new Map(),
  jobDepth = (f, c, r) => {
    if (!gapOn) return depthOf(f, c, r);
    const k = c * 4096 + r * 16 + FK.indexOf(f);
    let q = DEPM.get(k);
    if (q === undefined) DEPM.set(k, (q = depthOf(f, c, r)));
    return q;
  },
  depthOf = (f, c, r) => {
    if (!foeHeld(f, c, r)) return 0;
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ])
      if (!foeHeld(f, c + i, r + j)) return 1;
    return 2;
  };
const GAPM = new Map();
let gapOn = 0;
const baseGap = (c, r, f) => {
  if (!gapOn) return gapOf(c, r, f);
  const k = c * 4096 + r * 16 + FK.indexOf(f);
  let q = GAPM.get(k);
  if (!q) GAPM.set(k, (q = gapOf(c, r, f)));
  return q;
};
const gapOf = (c, r, f) => {
  let own = 99,
    oth = 99;
  for (const o of FK) {
    const [a, b] = FACTIONS[o].base,
      d = Math.min(hyp(a - c, b - r), hyp(a + 1 - c, b - r));
    if (o === f) own = d;
    else oth = Math.min(oth, relOf(f, o) < 0 || (!!G?.rep && f === G.f && hostile(o)) ? d - 1.1 : d);
  }
  for (const o of OUT) {
    const m = denMid(o);
    oth = Math.min(oth, hyp((m.x - OX) / CW - c - 0.5, m.y / CH - r - 0.5));
  }
  return [own, oth];
};
const RINGS = [
  [3.4, 6.7, 2.5, 1],
  [3, 7.7, 2.2, 1],
  [2.6, 9, 2, 1],
  [2.2, 12, 1.7, 2]
];
// a new job takes the closest free ground, a couple of blocks from every other job on the board and every one you already hold
let BOARDED = [];
const jobCell = p => [(p.x - OX) / CW, p.y / CH],
  jobPin = t => t.area || t.spot;
const SPREAD = [
  [-1, 1.9],
  [0, 2.2],
  [1, 2.2],
  [0, 1.7],
  [1, 1.7],
  [2, 1.9],
  [2, 1.4],
  [3, 1.7],
  [3, 1.2]
];
function spreadOf(L, at, f) {
  L = L.filter(q => !siltId(...at(q)));
  const T = [...BOARDED, ...(G.tasks || [])].map(jobPin).filter(Boolean).map(jobCell),
    I = L.map(q => {
      const [c, r] = at(q),
        [own, oth] = baseGap(c, r, f);
      let m = 99;
      for (const [a, b] of T) m = Math.min(m, hyp(a - c - 0.5, b - r - 0.5));
      return { q, own, oth, m, d: jobDepth(f, c, r) };
    });
  for (const [n, gap] of SPREAD) {
    let N;
    if (n < 0) {
      if (G.done > 2 || f !== G.f) continue;
      N = I.filter(i => i.own >= 2.5 && i.own <= 4.7 && i.oth >= 2 && i.d < 1 && i.m >= gap);
    } else {
      const [lo, hi, g, deep] = RINGS[n];
      N = I.filter(i => i.own >= lo && i.own <= hi && i.oth >= g && i.d <= deep && i.m >= gap);
    }
    if (N.length) return N.map(i => i.q);
  }
  const R_ = new Set(ringOf(L, at, f)),
    W = I.filter(i => R_.has(i.q)).sort((a, b) => b.m - a.m);
  return W.slice(0, 3).map(i => i.q);
}
function ringOf(L, at, f) {
  L = L.filter(q => !siltId(...at(q)));
  if (G.done < 3 && f === G.f) {
    const N = L.filter(q => {
      const [c, r] = at(q),
        [own, oth] = baseGap(c, r, f);
      return own >= 2.5 && own <= 4.7 && oth >= 2 && jobDepth(f, c, r) < 1;
    });
    if (N.length >= 3) return N;
  }
  for (const [lo, hi, gap, deep] of RINGS) {
    const N = L.filter(q => {
      const [c, r] = at(q),
        [own, oth] = baseGap(c, r, f);
      return own >= lo && own <= hi && oth >= gap && jobDepth(f, c, r) <= deep;
    });
    if (N.length >= 4) return N;
  }
  return L;
}
const WATERS = solids.filter(s => s.t === 'water'),
  dryAt = (x, y, m = 150) =>
    landAt(Math.floor((x - OX) / CW), Math.floor(y / CH)) &&
    !WATERS.some(s => x > s.x - m && x < s.x + s.w + m && y > s.y - m && y < s.y + s.h + m); // on land, and far enough from the water that the marker is too
const ringPick = (L, at, f) => pick(spreadOf(L, at, f));
function huntArea(f) {
  const [] = FACTIONS[f].base,
    L = blocks.filter(b => !b.f && !b.an && landNear(b, f) && b.k !== 'home' && b.k !== 'creek' && okN(b.c, b.r)),
    b = ringPick(L, b => [b.c, b.r], f),
    n = { ...node(b.c, b.r) };
  for (const [i, j] of [
    [0, 0],
    [170, 0],
    [0, 170],
    [-170, 0],
    [0, -170]
  ])
    if (dryAt(n.x + i, n.y + j) && !G.snags.some(s => hyp(s.x - n.x - i, s.y - n.y - j) < SNAGS[s.k].r + 110)) {
      n.x += i;
      n.y += j;
      break;
    }
  if (!dryAt(n.x, n.y)) n.x += 210;
  return { area: { x: n.x, y: n.y, r: 330, c: b.c, w: b.r }, hood: hoodAt(b.c, b.r) };
}
// some of what they want back is upstairs: the job's street position is the foot of the stairs
const findUp = f => {
  const [] = FACTIONS[f].base,
    fl = rnd() < 0.5 ? 1 : 2,
    ok = q => q.room && !G.tasks.some(o => o.spot?.id === q.id),
    L = chests.filter(ok),
    g = q => ROOMS[q.room].b.rooms[0].up,
    P = spreadOf(L, q => [Math.floor((g(q).x - OX) / CW), Math.floor(g(q).y / CH)], f),
    q = pick(P.filter(q => ROOMS[q.room].fl === fl)) || pick(P);
  if (!q) return null;
  const doc = rnd() < 0.55,
    R_ = ROOMS[q.room],
    s = g(q);
  return {
    t: 'find',
    k: doc ? 'docs' : 'relic',
    need: 1,
    spot: { x: s.x, y: s.y, id: q.id, room: q.room, rx: q.x, ry: q.y },
    watch: rnd() < 0.6,
    name: `Bring back ${pick(doc ? DOCS : RELICS)}`,
    info: `Hidden on the ${['', 'second', 'third'][R_.fl]} floor of a building off ${streetAt(s.x, s.y).split(' at ')[0] || 'the street'}, ${hoodAt(Math.floor((s.x - OX) / CW), Math.floor(s.y / CH))}.`,
    pay: 640 + R_.fl * 60 + hyp(s.x - mid(baseOf(f)).x, s.y - mid(baseOf(f)).y) * 0.16
  };
};
const spotAt = s => (s.room ? (G.in?.r === s.room ? { x: s.rx, y: s.ry } : null) : G.in ? null : s); // where to search, if you are on that floor
const spotDoor = s => {
  if (!s.room) return null;
  const b = ROOMS[s.room].b,
    h = G.in ? ROOMS[G.in.r] : null;
  if (!h) return { x: s.x, y: s.y, door: 1 };
  const p = h.b === b && h.fl < ROOMS[s.room].fl ? h.up : null;
  return p ? { ...p, door: 1 } : null;
};
const spotGoal = s => spotAt(s) || spotDoor(s) || (G.in ? ROOMS[G.in.r].down : s);
const packN = (n, k) => (k === 'toll' || k === 'mule' ? n : n + Math.round(n * 0.85 * threat()));
function genJob(f, type, not = []) {
  const foes = [...FK.filter(o => relOf(f, o) < 0 && stands(o)), ...OUT],
    hard = G.day * 0.7 + G.done * 0.4 + G.lvl * 0.3;
  let t;
  if (type === 'hunt') {
    const K_ =
        hard > 5
          ? ['wader', 'toll', 'fitter', 'mule', 'gullet', 'spindle', 'stoker', 'lark', 'crab', 'boar']
          : hard > 2.5
            ? ['lark', 'wader', 'toll', 'fitter', 'gullet', 'spindle', 'stoker', 'crab', 'boar']
            : ['lark', 'wader', 'toll', 'gullet', 'spindle'],
      k = pick(K_.filter(q => !not.includes(q))) || pick(K_),
      solo = rnd() < 0.4 || k === 'mule',
      n = solo
        ? 1
        : packN({ lark: 5, wader: 3, toll: 1, fitter: 2, gullet: 2, spindle: 4, stoker: 2, crab: 5, boar: 2 }[k], k),
      A = huntArea(f),
      at = streetAt(A.area.x, A.area.y).split(' at ')[0];
    t = {
      t: 'hunt',
      k,
      need: n,
      solo,
      ...A,
      name: solo
        ? `Hunt ${LONER[k]} near ${at}`
        : k === 'toll'
          ? `Silence a Tollman near ${at}`
          : `Clear ${n} ${BEASTS[k].name}s near ${at}`,
      info: solo
        ? `One ${BEASTS[k].name}, bigger and meaner than the rest, in ${A.hood}.`
        : k === 'toll'
          ? `It walks with Mudlarks and rings for more, twice at most. Somewhere in ${A.hood}.`
          : `A single pack in ${A.hood}. Only that pack counts.`,
      pay: 320 + n * BEASTS[k].hp * (solo ? 2.6 : 1.15)
    };
  }
  if (type === 'war') {
    const o = pick(foes.filter(q => !not.includes(q))) || pick(foes),
      n = EASY ? 2 : G.day < 4 ? 3 : RI(3, 5),
      A = huntArea(f),
      at = streetAt(A.area.x, A.area.y).split(' at ')[0],
      N_ = FACTIONS[o].name.replace('The ', 'the ');
    t = {
      t: 'war',
      k: o,
      need: n,
      ...A,
      name: `Break up a patrol of ${N_} near ${at}`,
      info: `${n} of them, dug in, in ${A.hood}. Only that patrol counts.`,
      pay: 520 + n * 150
    };
  }
  if (type === 'duel') {
    const o = pick(foes),
      A = huntArea(f),
      at = streetAt(A.area.x, A.area.y).split(' at ')[0],
      N_ = FACTIONS[o].name.replace('The ', 'the ');
    t = {
      t: 'war',
      duel: 1,
      k: o,
      need: 1,
      ...A,
      name: `Take out a captain of ${N_} near ${at}`,
      info: `One well-armed officer and a bodyguard, in ${A.hood}.`,
      pay: 1050 + hard * 40
    };
  }
  if (type === 'raid') {
    const o = pick(foes.filter(q => !not.includes(q))) || pick(foes),
      n = EASY ? 2 : RI(3, 5);
    t = {
      t: 'raid',
      k: o,
      need: n,
      name: `Stop ${n} of ${FACTIONS[o].name.replace('The ', 'the ')}`,
      info: 'Anywhere in the city.',
      pay: 400 + n * 135
    };
  }
  if (type === 'find' && rnd() < 0.2) t = findUp(f);
  if (type === 'find' && !t) {
    const [] = FACTIONS[f].base,
      doc = rnd() < 0.55,
      L = chests.filter(
        q => q.plate === undefined && !q.room && dryAt(q.x, q.y, 90) && !G.tasks.some(o => o.spot?.id === q.id)
      ),
      q = ringPick(L, q => [Math.floor((q.x - OX) / CW), Math.floor(q.y / CH)], f),
      what = pick(doc ? DOCS : RELICS);
    t = {
      t: 'find',
      k: doc ? 'docs' : 'relic',
      need: 1,
      spot: { x: q.x, y: q.y, id: q.id },
      watch: rnd() < 0.6,
      name: `Bring back ${what}`,
      info: `Hidden in a stash off ${streetAt(q.x, q.y).split(' at ')[0] || 'the street'}, ${hoodAt(Math.floor((q.x - OX) / CW), Math.floor(q.y / CH))}.`,
      pay: 520 + hyp(q.x - mid(baseOf(f)).x, q.y - mid(baseOf(f)).y) * 0.16
    };
  }
  if (type === 'fetch') {
    const hd = rnd() < 0.2,
      W_ = hd ? RAREWANT : CAMPWANT,
      [k, n, nm] = pick(W_.filter(q => !not.includes(q[0])));
    t = {
      t: 'fetch',
      k,
      need: n,
      ...(hd ? { hard: 1 } : {}),
      name: `Bring ${n} ${nm}`,
      info: hd
        ? 'Hard to find, and they pay for it.'
        : pick([
            'The stores are bare.',
            'Asked for twice this week.',
            'For the night watch.',
            'We ran out on Tuesday.'
          ]) + ' Wherever you find them.',
      pay: 0
    };
  }
  if (type === 'run') {
    const O = FK.filter(o => o !== f && relOf(f, o) >= 0 && stands(o)),
      o = pick(O.filter(q => !not.includes(q))) || pick(O) || pick(FK.filter(o => o !== f && stands(o))) || f;
    t = {
      t: 'run',
      k: o,
      need: 1,
      name: `Carry ${pick(PARCEL)} to ${FACTIONS[o].name.replace('The ', 'the ')}`,
      info: `Hand it to their trader at ${FACTIONS[o].hq}.`,
      pay: 380 + hyp(FACTIONS[o].base[0] - FACTIONS[f].base[0], FACTIONS[o].base[1] - FACTIONS[f].base[1]) * 38
    };
  }
  t.got = 0;
  t.f = f;
  t.id = uid++;
  t.pay = t.t === 'fetch' ? fetchPay(t) : Math.round((t.pay * 0.72) / 10) * 10;
  return t;
}
const fetchPay = t => Math.round((ITEMS[t.k].val * t.need * 1.45) / 5) * 5,
  gotAll = t => t.t === 'fetch' && count(t.k) >= t.need; // what it is worth, and a bit under half again
const CAMPWANT = [
    ['scrap', 22, 'pieces of scrap metal'],
    ['cloth', 18, 'lengths of cloth'],
    ['wood', 18, 'pieces of wood'],
    ['wire', 12, 'coils of copper wire'],
    ['powder', 20, 'measures of powder'],
    ['stew', 5, 'cans of stew'],
    ['bread', 8, 'loaves of bread'],
    ['water', 7, 'bottles of boiled water'],
    ['coffee', 5, 'thermoses of coffee'],
    ['bandage', 7, 'bandages'],
    ['aspirin', 8, 'doses of ibuprofen'],
    ['herb', 6, 'bunches of healing herbs'],
    ['dband', 5, 'disinfecting bandages'],
    ['oil', 5, 'cans of gun oil'],
    ['meat', 7, 'cuts of river meat'],
    ['kit', 3, 'first-aid tins']
  ],
  RAREWANT = [
    ['roe', 4, 'glass roe'],
    ['rib', 4, 'umbrella ribs'],
    ['needle', 4, 'loom needles'],
    ['pin', 3, 'dress pins'],
    ['clapper', 2, 'bell clappers'],
    ['shoe', 2, 'drowned horseshoes'],
    ['antib', 8, 'doses of antibiotics'],
    ['flush', 3, 'silt flushes'],
    ['trauma', 1, 'trauma pack'],
    ['tin', 3, 'lead tins']
  ],
  PARCEL = [
    'a letter',
    'a sealed letter',
    'a parcel',
    'a crate of medicine',
    'spare fuses',
    'a payroll envelope',
    'a jar of seed'
  ];
const cycle = () => Math.floor((G.day - 1) / 2);
const JOBMIX = [
  ...Array(8).fill('hunt'),
  ...Array(5).fill('fetch'),
  ...Array(4).fill('find'),
  ...Array(4).fill('run'),
  'war',
  'war',
  'duel',
  'raid',
  'raid'
];
const JSEC = [
  ['Creature hunting', ['hunt'], 'M4 20C5 9 11 4 20 4c-3 3-3 9-7 12-3 3-6 2-9 4zM8 8L5 3M12 6l-1-5'],
  ['Supplies for the camp', ['fetch'], 'M4 8l8-5 8 5v9l-8 5-8-5zM4 8l8 5 8-5M12 13v9'],
  ['Fetch and delivery', ['find', 'run'], 'M7 7V4h10v3h3v13H4V7zM9 7h6V6H9z'],
  [
    'Faction wars',
    ['war', 'raid'],
    'M3 3l3 .5L20 17.500 17.500 20 3.500 6zM21 3l-3 .5L4 17.500 6.500 20 20.500 6zM3 19l2 2M19 21l2-2'
  ]
];
// somebody new gets work they can live through: one or two skulls, and now and then a single job at three
let EASY = 0;
const isNew = () => G.done < 4 && G.day < 4 && !(typeof SCH !== 'undefined' && SCH);
function easyJob(f, k, not, want) {
  let b = null,
    n = 0;
  for (; n < 40; n++) {
    const q = genJob(f, k === 'duel' || (want && n > 20) ? 'hunt' : k, n > 25 ? [] : not);
    q.dg ??= dangerOf(q);
    if (want ? q.dg === 3 : q.dg <= 2) return q;
    if (!b || q.dg < b.dg) b = q;
  }
  return b;
}
function* boardJobs(f) {
  const L = [],
    ez = isNew(),
    three = ez && rnd() < 0.2 ? RI(0, 7) : -1;
  let at_ = -1;
  GAPM.clear();
  DEPM.clear();
  for (const k of JOBMIX) {
    at_++;
    BOARDED = L;
    EASY = ez ? 1 : 0;
    gapOn = 1;
    try {
      let t,
        n = 0;
      const not = L.filter(t => t.jt === k).map(t => t.k);
      do t = ez ? easyJob(f, k, not, at_ === three) : genJob(f, k, not);
      while (n++ < 12 && L.some(o => o.name === t.name || (t.spot && o.spot?.id === t.spot.id)));
      t.jt = k;
      L.push(t);
    } finally {
      BOARDED = [];
      EASY = 0;
      gapOn = 0;
    }
    yield 0;
  }
  return { cy: cycle(), v: 3, L, ...(ez ? { ez: 1 } : {}) };
}
const DRAFT = {}; // boards written ahead of time, waiting to be put up
function boardOf(f) {
  const B = G.boards[f];
  if (B && B.cy === cycle() && B.v === 3 && (B.ez || !isNew())) {
    const F_ = B.L.filter(t => t.t === 'fetch');
    if (F_.length > 5) B.L = B.L.filter(t => !F_.slice(5).includes(t));
    return B.L;
  }
  let D = DRAFT[f];
  delete DRAFT[f];
  if (!D || D.g !== G || D.b.cy !== cycle() || !D.b.ez !== !isNew()) {
    const it = boardJobs(f);
    let r;
    while (!(r = it.next()).done);
    D = { b: r.value };
  }
  G.boards[f] = D.b;
  return D.b.L;
}
const BDL = {},
  boardNow = f => {
    const B = G.boards[f];
    return B && B.cy === cycle() && B.v === 3 && (B.ez || !isNew());
  };
let bdN = 0,
  bdW = null;
function boardTick() {
  if (G.in || target || ++bdN % 3 || BKT > 2) return;
  if (bdW) {
    if (bdW.g !== G || (!bdW.n && (GAPM.clear(), DEPM.clear(), 0))) {
      bdW = null;
      return;
    }
    const r = bdW.it.next();
    if (r.done) {
      DRAFT[bdW.f] = { g: G, b: r.value };
      const f = bdW.f;
      bdW = null;
      boardOf(f);
    }
    return;
  }
  if (bdN % 45) return;
  for (const f of FK)
    if (!boardNow(f)) {
      const m = mid(baseOf(homeOf(f)));
      if (stands(f) && hyp(m.x - G.x, m.y - G.y) < 2600) {
        bdW = { g: G, f, it: boardJobs(f), n: 1 };
        return;
      }
    }
}
offers = f => {
  if (boardOf(f).length) return [];
  const E = G.extra[f];
  if (E && E.day === G.day) return E.L;
  const L = [genJob(f, pick(['hunt', 'find'])), genJob(f, pick(['raid', 'fetch', 'run']))];
  G.extra[f] = { day: G.day, L };
  return L;
};
ACT.accept = v => {
  const f = view.f,
    L = view.t === 'board' ? boardOf(f) : offers(f),
    i = L.findIndex(t => sameId(t.id, v));
  if (i < 0) return;
  if (jfull(L[i])) {
    msg = fullMsg(L[i]);
    return;
  }
  const t = L.splice(i, 1)[0];
  G.tasks.push(t);
  foley('tear', 0.9);
  if (t.t === 'fetch') {
    // nowhere to point an arrow: every claimed supply is marked in green wherever you come across it
    needT = -9;
    msg = `Claimed. ${ITEMS[t.k].name} now shows in green when you come across it.`;
    return;
  }
  G.track = t.id;
  if (G.way && G.way.mark === undefined) G.way = null;
  msg = 'Taken. The arrow now points to it.';
};
// where a job is, and how far
const jobPos = t =>
    canTurn(t, t.f)
      ? mid(baseOf(homeOf(t.f)))
      : t.area && (t.t === 'hunt' || t.t === 'war')
        ? t.area
        : t.spot ||
          (t.t === 'raid' || t.t === 'run'
            ? mid(baseOf(homeOf(t.k)))
            : t.t === 'fetch'
              ? mid(baseOf(homeOf(t.f)))
              : null),
  jobM = t => {
    const p = t.t === 'fetch' && !canTurn(t, t.f) ? null : jobPos(t),
      o = here();
    return p ? Math.round(hyp(p.x - o.x, p.y - o.y) / 12) : null;
  },
  distOf = t => {
    const m = jobM(t);
    return m === null ? 'Anywhere' : m.toLocaleString('en-US') + ' m away';
  };
const jobRow = t =>
    `<div class="rec"><b>${skulls(t)}${t.name}</b><small>${t.info || ''} Pays ${money(t.pay)}.</small>${t.t === 'fetch' ? `<small class="${count(t.k) >= t.need ? 'ok' : ''}"><b>You have ${haveOf(t)}</b></small>` : ''}<span class="dist">${distOf(t)}</span><div class="jb">${gotAll(t) ? btn('hand', `Hand over, ${money(t.pay)}`, t.id, '', 0, 'go') : btn('accept', 'Take', t.id)}${jobPos(t) ? btn('jobmap', 'Map', t.id) : ''}</div></div>`,
  doneRows = (f, line) =>
    G.tasks
      .filter(t => canTurn(t, f) && !(line && t.t === 'fetch')) // on the supply line each card hands itself over
      .map(
        t =>
          `<div class="rec"><b>${t.name}</b><small class="ok">Done. Pays ${money(t.pay)}.</small>${btn('turnin', 'Collect pay', t.id, '', 0, 'go')}</div>`
      )
      .join('');
const claimedOf = f => G.tasks.filter(t => t.t === 'fetch' && t.f === f),
  supRow = t => {
    const mine = G.tasks.includes(t);
    return `<div class="rec sup_${t.hard ? ' hard' : ''}${mine ? ' claimed' : ''}" data-sup="${t.id}"><span class="si">${art({ k: t.k, n: 1 })}<u>${t.need}</u></span><b>${ITEMS[t.k].name}</b>${t.hard ? '<em>Hard to find</em>' : ''}<small class="${count(t.k) >= t.need ? 'ok' : ''}">You have ${Math.min(count(t.k), t.need)}/${t.need}</small><span class="dist">${money(t.pay)}</span>${gotAll(t) ? btn('hand', 'Hand over', t.id, '', 0, 'go') : mine ? '<span class="clm"><svg viewBox="0 0 14 12" aria-hidden="true"><path d="M1.500 6.500l3.500 3.500 7.500-8.500"/></svg>Claimed</span>' : btn('accept', 'Take', t.id)}</div>`;
  };
const secsOf = v => (v.sup ? [1] : v.all ? [0, 1, 2, 3] : [0, 2, 3]); // supplies hang on a board of their own
VIEW.board = () => {
  const f = view.f,
    L = boardOf(f),
    d = 2 - ((G.day - 1) % 2),
    s = (view.sec ??= 0),
    of = q => L.filter(t => q[1].includes(t.t)),
    Q = of(JSEC[s]).sort((a, b) => (jobM(a) ?? 1e9) - (jobM(b) ?? 1e9));
  if (s === 1) Q.push(...claimedOf(f)); // what you have claimed stays on the line, at the right-hand end
  return `<div class="ph">${emblem(f, 'emb side')}<h2>${view.sup ? 'Supply board' : view.all ? 'All jobs' : 'Job board'}</h2><span class="held">${heldOf(view)}</span></div><p>${L.filter(t => secsOf(view).some(n => JSEC[n][1].includes(t.t))).length} left. New jobs in ${d} day${d > 1 ? 's' : ''}.${L.length ? '' : ' The trader may still have a couple.'}${view.sup ? ' Bring what they need and hand it over here.' : view.all ? '' : ' Supply jobs are on the green board beside this one.'}</p>${view.sup ? '' : stashBar()}${doneRows(f, s === 1)}${view.sup ? '' : `<div class="jtabs">${JSEC.map((q, n) => (!secsOf(view).includes(n) ? '' : `<button data-a="jsec" data-v="${n}" class="${n === s ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${q[2]}"/></svg><span>${q[0]}</span><u>${of(q).length}</u></button>`)).join('')}</div>`}<div class="cork${s === 1 ? ' line' : ''}">${Q.map(s === 1 ? supRow : jobRow).join('') || '<p>Bare cork and pin holes.</p>'}</div>${view.sup ? stashBar() : ''}`;
};
ACT.hand = v => {
  // you already have what they asked for, or the job is done: settle it on the spot
  const f = baseHere();
  let t = G.tasks.find(t => t.id === +v);
  if (!f || (t && t.f !== f)) {
    msg = 'Hand it over at the base that asked for it.';
    return;
  }
  if (!t)
    for (const L of [boardOf(f), G.extra[f]?.day === G.day ? G.extra[f].L : []]) {
      const i = L.findIndex(q => q.id === +v);
      if (i >= 0 && gotAll(L[i])) {
        t = L.splice(i, 1)[0];
        G.tasks.push(t);
        break;
      }
    }
  if (!t || !canTurn(t, f)) return;
  JOBSEL = null;
  if (G.track === t.id) G.track = null;
  G.hint = 0;
  turnIn(t);
  foley('tear', 0.9);
};
ACT.jsec = v => {
  view.sec = +v;
  msg = '';
  foley('tear', 0.4);
};
const jobsTab = f => {
  const n = boardOf(f).length;
  return (
    doneRows(f) +
    (n
      ? `<p>"Board first." The boards by the mess still has ${n} job${n > 1 ? 's' : ''}. When it is bare, the trader has two more.</p>`
      : offers(f).map(jobRow).join('') || '<p>Nothing left today. Come back in the morning.</p>') +
    stashBar()
  );
};
const turn0 = turnIn;
turnIn = t => {
  if (t.t === 'find' && !take(t.k)) return;
  const n = G.tasks.length;
  turn0(t);
  if (G.tasks.length < n) addXp(90 + t.pay * 0.13);
};
ACT.turnin = v => turnIn(G.tasks.find(t => sameId(t.id, v)));
ACT.quit = v => {
  const t = G.tasks.find(t => sameId(t.id, v));
  if (t && !t.sch) {
    const n = t.t === 'fetch' ? 2 : 4;
    rep(t.f, -n);
    msg = `Dropped. ${FACTIONS[t.f].name} think a little less of you (-${n} standing).`;
  }
  if (t?.t === 'find' && t.ok) take(t.k);
  G.tasks = G.tasks.filter(o => o !== t);
  ents = ents.filter(e => !t || (e.hunt !== t.id && e.esc !== t.id));
};
const huntTick = hookable(function huntTick() {
  // the quarry waits in its own patch of the city, and only it counts
  for (const t of G.tasks) {
    if (t.ok) continue;
    if ((t.t === 'hunt' || t.t === 'war') && t.area) {
      const d = hyp(t.area.x - G.x, t.area.y - G.y);
      if (d < 1250 && d > 420 && !ents.some(e => e.hunt === t.id && e.hp > 0))
        for (let i = t.got; i < t.need; i++) {
          const a = R(0, 6.3),
            ex_ = t.area.x + Math.cos(a) * R(0, 34),
            ey_ = t.area.y + Math.sin(a) * R(0, 34),
            e = t.t === 'war' ? mkMan(t.k, ex_, ey_, { mad: 1e9 }) : mkBeast(t.k, ex_, ey_);
          Object.assign(e, { hunt: t.id, guard: 1, home: { x: t.area.x, y: t.area.y } });
          if (t.duel) {
            Object.assign(e, mkMan(t.k, e.x, e.y, { mad: 1e9, tier: 2, arm: 40 }), {
              hunt: t.id,
              guard: 1,
              home: { x: t.area.x, y: t.area.y }
            });
            e.hp = e.max = Math.round((165 + 240 * threat()) * mkH());
            e.arm = 28 + 26 * threat();
            e.solo = 'the captain';
            e.hat = 'riot';
            if (!ents.some(q => q.esc === t.id && q.hp > 0)) {
              const m = mkMan(t.k, e.x + 34, e.y + 20, {
                esc: t.id,
                mad: 1e9,
                guard: 1,
                home: { x: t.area.x, y: t.area.y }
              });
              collide(m, 12);
              ents.push(m);
            }
          }
          if (t.t === 'hunt' && t.k === 'toll' && !ents.some(q => q.esc === t.id)) {
            e.hp = e.max = Math.round(e.max * 1.3);
            for (let j = 0, m = 2 + Math.round(threat() * 2); j < m; j++) {
              const o = mkBeast('lark', e.x + R(-46, 46), e.y + R(-46, 46));
              Object.assign(o, { esc: t.id, guard: 1, home: { x: t.area.x, y: t.area.y } });
              collide(o, o.r);
              ents.push(o);
            }
          }
          if (t.solo) {
            e.hp = e.max = Math.round(e.max * (2.1 + 1.1 * threat()));
            e.solo = LONER[t.k];
          }
          collide(e, e.r);
          ents.push(e);
        }
    }
    if (t.t === 'find' && t.watch && !t.spot.room) {
      const d = hyp(t.spot.x - G.x, t.spot.y - G.y);
      if (d < 640 && d > 260) {
        t.watch = 0;
        const F = FK.filter(hostile);
        for (let i = 0; i < 2; i++) {
          const x = t.spot.x + R(-55, 55),
            y = t.spot.y + R(-55, 55),
            e = F.length
              ? mkMan(pick(F), x, y, { guard: 1, home: { x: t.spot.x, y: t.spot.y } })
              : mkBeast('lark', x, y);
          collide(e, 12);
          ents.push(e);
        }
      }
    }
  }
});
const goal0 = goalPos;
goalPos = () => {
  if (!G.way) {
    const t = G.tasks.find(t => t.id === G.track);
    if (t && !canTurn(t, t.f)) {
      if ((t.t === 'hunt' || t.t === 'war') && t.area) {
        if (hyp(t.area.x - G.x, t.area.y - G.y) > t.area.r) return t.area;
        const e = ents.find(e => e.hunt === t.id && e.hp > 0);
        return e || t.area;
      }
      if (t.t === 'find') return spotGoal(t.spot);
    }
  }
  return goal0();
};

/* ---------- reaching for things ---------- */
const offerActions = hookable(function offerActions(tryIt) {
  workInteract(tryIt);
  for (const t of G.tasks)
    if (t.t === 'find' && !t.ok) {
      const s = spotAt(t.spot);
      if (s) tryIt(s.x, s.y, { t: 'quest', q: t, l: 'Search for it' }, 16);
    }
  if (G.in) return;
  for (const p of PYRES)
    if (G.fires[p.id] > 0) {
      if (Math.abs(p.x - G.x) < 90)
        tryIt(
          p.x,
          p.y,
          { t: 'save', p, l: saveWait(p) > 0 ? 'Save again in ' + mmss(saveWait(p)) : 'Save your game' },
          8
        );
    } else tryIt(p.x, p.y, { t: 'pyre', p, l: count('matches') ? 'Light bonfire' : 'Bonfire: needs matches' });
  for (const f of FK) {
    const b = baseOf(f);
    if (Math.abs(b.x + 160 - G.x) > 260 || Math.abs(b.y + 165 - G.y) > 260 || hostileAt(f)) continue;
    tryIt(...spotOf(f, 'board'), { t: 'board', f: holdOf(f), l: 'Job board' }, 10);
    tryIt(...spotOf(f, 'sboard'), { t: 'board', f: holdOf(f), sup: 1, l: 'Supply board' }, 10);
  }
  for (const f of FK) {
    const [x, y] = supSpot(f);
    if (Math.abs(x - G.x) < 90 && Math.abs(y - G.y) < 90 && !hostileAt(f))
      tryIt(x, y, { t: 'supply', f, l: G.supply[f] === G.day ? 'Supply crate (empty)' : 'Supply crate' }, 16);
  }
});
const use0 = doUse;
doUse = () => {
  const o = interact();
  if (!o) return;
  if (o.t === 'loot' && o.c.skin)
    return !bestKnife() && o.c.inv.length ? openPanel({ t: 'loot', c: o.c }) : skinIt(o.c);
  if (['shelf', 'tree', 'stick', 'rag'].includes(o.t)) return workUse(o);
  if (o.t === 'chest5') return openPanel({ t: 'chest', f: o.f });
  if (o.t === 'save') return openPanel({ t: 'saves' });
  if (o.t === 'board') return openPanel({ t: 'board', f: o.f, sup: o.sup, sec: o.sup ? 1 : 0 });
  if (o.t === 'supply') return openSupply(o.f);
  if (o.t === 'bed') return openPanel({ t: 'bed', f: o.f });
  if (o.t === 'pyre') return lightPyre(o.p);
  if (o.t === 'quest')
    return timed({
      T: 2.4,
      label: 'Searching',
      art: { k: o.q.k, n: 1 },
      low: 1,
      at: spotAt(o.q.spot) || o.q.spot,
      snd: 'tear',
      snd2: 'wood',
      done() {
        give(o.q.k);
        o.q.ok = o.q.got = 1;
        note('Found it. Take it back for your pay.', 5);
        foley('bell', 0.5);
        stats();
      }
    });
  if (o.t === 'chest' || o.t === 'mark') addXp(o.t === 'mark' ? 25 * o.m.tier : 14);
  if (o.t === 'drift') addXp(30);
  use0();
};
const stash0 = stashLoot;
stashLoot = t => {
  const L = stash0(t);
  for (const i of L) if (!i.id && !ITEMS[i.k].cond && ITEMS[i.k].t !== 'tool') i.n = scavN(i.n);
  if (lucky()) L.push(newDrift(pick(Object.keys(DRIFT))));
  return L;
};

/* ---------- every frame ---------- */
function sysTick(dt) {
  workTick(dt);
  yardTick(dt);
  stepWorld(dt);
  haulTick(dt);
  campTick(dt);
  if (G.dead) return;
  for (const e of ents) if (e.near > 0) e.near -= dt;
  if (melCd > 0) melCd -= dt;
  if (mel) {
    mel.t += dt;
    if (!mel.hit && mel.t > mel.T * 0.42) {
      mel.hit = 1;
      meleeHit();
    }
    if (mel.t >= mel.T) mel = null;
  }
  for (const s of shards) {
    s.l -= dt;
    if (s.rest) continue;
    s.vz -= 520 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    s.a += s.va * dt;
    if (s.z <= 0) {
      s.z = 0;
      if (s.b++ > 2 || Math.abs(s.vz) < 45) s.rest = 1;
      else {
        s.vz *= -0.38;
        s.vx *= 0.55;
        s.vy *= 0.55;
        s.va *= 0.5;
      }
    }
  }
  shards = shards.filter(s => s.l > 0);
  for (const id in G.fires) {
    G.fires[id] -= dt * (1 + (G.wx?.rain || 0) * 0.4);
    if (G.fires[id] <= 0) delete G.fires[id];
  }
  const p = nearPyre();
  if (p) {
    for (const k in LIMB) mendLimb(k, 0.3 * dt);
    G.bleed = Math.max(0, G.bleed - dt * 0.06);
  }
  for (const c of closeBy().c) {
    if (G.broken[c.id] || Math.abs(c.x - G.x) > 60 || Math.abs(c.y - G.y) > 60) continue;
    if (c.wob > 0) c.wob -= dt;
  }
  sysTick.t = (sysTick.t || 0) - dt;
  if (sysTick.t < 0) {
    sysTick.t = 0.7;
    if (!G.in) {
      huntTick();
      landTick();
    }
    for (const id in G.broken)
      if (G.day - G.broken[id] >= 3) {
        const c = CRATES[id];
        if (!c || hyp(c.x - G.x, c.y - G.y) > 900) delete G.broken[id];
      }
  }
}

/* ---------- drawing ---------- */
function drawCrate(c) {
  const L = lit(c.x, c.y + 12).map(v => v * 1.15 + 0.04),
    w = c.wob > 0 ? Math.sin(c.wob * 60) * 2.5 : 0,
    x = c.x - 12 + w,
    y = c.y - 12 - w,
    col = ['#84603f', '#6f5138', '#947049'][c.v % 3];
  prism(x, y, 24, 24, 0, 23, col, L);
  const F = (a, b, d, e_, k) => {
    const p = iso(...a),
      q = iso(...b),
      r = iso(...d),
      s = iso(...e_);
    X.fillStyle = tint(col, L, k);
    X.beginPath();
    X.moveTo(...p);
    X.lineTo(...q);
    X.lineTo(...r);
    X.lineTo(...s);
    X.fill();
    X.strokeStyle = tint('#2b1d14', L);
    X.lineWidth = 0.7;
    X.stroke();
  };
  for (const [z0, z1] of [
    [0, 4.5],
    [18.5, 23]
  ]) {
    F([x, y + 24.5, z0], [x + 24, y + 24.5, z0], [x + 24, y + 24.5, z1], [x, y + 24.5, z1], 1.08);
    F([x + 24.5, y, z0], [x + 24.5, y + 24, z0], [x + 24.5, y + 24, z1], [x + 24.5, y, z1], 0.72);
  }
  F([x + 1, y + 24.6, 4.5], [x + 5, y + 24.6, 4.5], [x + 23, y + 24.6, 18.5], [x + 19, y + 24.6, 18.5], 1.18);
  F([x + 24.6, y + 23, 4.5], [x + 24.6, y + 19, 4.5], [x + 24.6, y + 1, 18.5], [x + 24.6, y + 5, 18.5], 0.8);
  X.strokeStyle = tint('#2b1d14', L);
  X.lineWidth = 0.8;
  for (const t of [8, 16]) {
    const a = iso(x + t, y, 23),
      b = iso(x + t, y + 24, 23);
    X.beginPath();
    X.moveTo(...a);
    X.lineTo(...b);
    X.stroke();
  }
}
function drawPyre(p) {
  const on = G.fires[p.id] > 0,
    q = iso(p.x, p.y),
    L = lit(p.x, p.y + 10).map(v => v * 1.1 + 0.04);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698,
      s = iso(p.x + Math.cos(a) * 21, p.y + Math.sin(a) * 21, 3);
    X.fillStyle = tint('#6d6862', L, 0.5);
    X.beginPath();
    X.ellipse(s[0], s[1] + 1.5, 6, 4.4, 0, 0, 7);
    X.fill();
    X.fillStyle = tint('#827c74', L);
    X.beginPath();
    X.ellipse(s[0] - 0.7, s[1] - 0.6, 5, 3.3, 0, 0, 7);
    X.fill();
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.4,
      s = iso(p.x + Math.cos(a) * 13, p.y + Math.sin(a) * 13, 1),
      t = iso(p.x, p.y, 17);
    X.lineCap = 'round';
    X.strokeStyle = tint('#2b1c14', L);
    X.lineWidth = 6;
    X.beginPath();
    X.moveTo(...s);
    X.lineTo(...t);
    X.stroke();
    X.strokeStyle = tint(on ? '#7a3a1c' : '#6d4a30', L);
    X.lineWidth = 4;
    X.stroke();
  }
  if (on) {
    const k = clamp(G.fires[p.id] / 30, 0.35, 1);
    flames(q[0], q[1] - 3, 30 * (0.6 + 0.4 * k), 52 * k, p.x);
    X.globalAlpha = 1;
    if (running && rnd() < 0.3 && !masked(p))
      fx.push({ t: 'em', x: p.x + R(-8, 8), y: p.y + R(-8, 8), z: 26, vx: R(-12, 12), vy: R(-12, 12), l: R(0.7, 1.5) });
  }
}
function drawBase(f, Q) {
  const put = (x, y, fn, box) => Q.push([x + y, 7, fn, box]);
  {
    const [x, y] = supSpot(f),
      full = G.supply[f] !== G.day,
      n = full ? 'sup1' : 'sup0';
    put(x, y, () => {
      if (CAST[n].im)
        still(
          'sup' + f + n,
          x,
          y,
          42,
          48,
          24,
          () =>
            cast(
              n,
              x,
              y,
              lit(x, y + 14).map(v => v * 1.15 + 0.08)
            ),
          1
        );
      if (full) {
        const p = iso(x, y, 46 + (calm ? 0 : Math.sin(tick * 2) * 1.5));
        X.fillStyle = SUPC;
        X.strokeStyle = '#140d0a';
        X.lineWidth = 2;
        X.lineJoin = 'round';
        X.beginPath();
        X.moveTo(p[0] - 5, p[1] - 6);
        X.lineTo(p[0] + 5, p[1] - 6);
        X.lineTo(p[0], p[1]);
        X.closePath();
        X.stroke();
        X.fill();
      }
    });
  }
  for (const sb of [0, 1]) {
    const [x, y] = spotOf(f, sb ? 'sboard' : 'board');
    const nb = Math.min(
      12,
      (running && !boardNow(f) ? BDL[f] || [] : (BDL[f] = boardOf(f))).filter(t => (t.t === 'fetch') === !!sb).length
    );
    put(
      x,
      y,
      () =>
        still('bd' + f + sb + nb, x, y, 44, 78, 34, () => {
          const L = lit(x + 18, y).map(v => v * 1.1 + 0.08);
          for (const d of [-20, 18]) prism(x - 1, y + d, 3, 3, 0, 48, '#4b3526', L);
          const P = (a, z) => iso(x + 2.5, y - a, z),
            box = (a0, z0, a1, z1, c, k = 1) => {
              X.fillStyle = tint(c, L, k);
              X.beginPath();
              X.moveTo(...P(a0, z0));
              X.lineTo(...P(a1, z0));
              X.lineTo(...P(a1, z1));
              X.lineTo(...P(a0, z1));
              X.fill();
            };
          box(-25, 20, 25, 52, sb ? '#33463a' : '#5a3f2b');
          box(-22, 23, 22, 49, sb ? '#5f7a62' : '#9a7450');
          const n = nb;
          for (let i = 0; i < n; i++) {
            const a = -20.5 + (i % 6) * 6.95,
              z = i < 6 ? 37 : 25;
            box(a, z, a + 5.4, z + 9.5, ['#e6dcc2', '#d6c9a6', '#efe8d6'][i % 3], 0.95);
            box(a + 2, z + 8, a + 3.4, z + 9.2, '#a83a28');
          }
        }),
      { x: x - 1, y: y - 25, w: 4, h: 50, z: 54 }
    );
  }
}
// only what is near you gets looked at each frame
let NEAR = { t: -9, c: [], f: [], s: [], g: [], m: [], v: [] };
function closeBy() {
  if (
    Math.abs(tick - NEAR.t) > 1.5 ||
    hyp(NEAR.x - G.x, NEAR.y - G.y) > 120 ||
    hyp(NEAR.u - camx, NEAR.v - camy) > 160 ||
    NEAR.L !== CRATES[0]
  ) {
    NEAR.t = tick;
    NEAR.x = G.x;
    NEAR.y = G.y;
    NEAR.u = camx;
    NEAR.v = camy;
    NEAR.L = CRATES[0];
    const q = o =>
      (Math.abs(o.x - camx) < 1050 && Math.abs(o.y - camy) < 1050) ||
      (Math.abs(o.x - G.x) < 260 && Math.abs(o.y - G.y) < 260);
    NEAR.c = CRATES.filter(q);
    NEAR.f = FELL.filter(q);
    NEAR.s = STICKS.filter(q);
    NEAR.g = RAGS.filter(q);
    NEAR.m = SCRAPS.filter(q);
    NEAR.v = CARS.filter(q);
  }
  return NEAR;
}
const drawExtras = hookable(function drawExtras(Q, vis) {
  workDraw(Q, vis);
  yardDraw(Q, vis);
  for (const c of closeBy().c)
    if (!G.broken[c.id] && vis(c.x, c.y))
      !shutAt(c.x, c.y) &&
        Q.push([c.x + c.y, 7, () => drawBreak(c), { x: c.x - 12, y: c.y - 10, w: 24, h: 20, z: 34, loose: c }]);
  for (const p of PYRES)
    if (Math.abs(p.x - camx) < 1300 && vis(p.x, p.y))
      Q.push([p.x + p.y, 7, () => drawPyre(p), { x: p.x - 16, y: p.y - 16, w: 32, h: 32, z: 50 }]);
  for (const f of FK) {
    const m = mid(baseOf(f));
    if (vis(m.x, m.y, 280)) drawBase(f, Q);
  }
  for (const t of G.tasks)
    if (t.t === 'find' && !t.ok) {
      const s = spotAt(t.spot) || spotDoor(t.spot);
      if (!s || !vis(s.x, s.y)) continue;
      Q.push([
        s.x + s.y + 6,
        7,
        () => {
          const p = iso(s.x, s.y, 34 + Math.sin(tick * 3) * 3);
          X.fillStyle = '#ffd98a';
          X.strokeStyle = '#17100e';
          X.lineWidth = 2;
          X.beginPath();
          if (s.door) {
            X.moveTo(p[0], p[1] - 10);
            X.lineTo(p[0] + 8, p[1]);
            X.lineTo(p[0] + 3, p[1]);
            X.lineTo(p[0] + 3, p[1] + 9);
            X.lineTo(p[0] - 3, p[1] + 9);
            X.lineTo(p[0] - 3, p[1]);
            X.lineTo(p[0] - 8, p[1]);
          } else {
            X.moveTo(p[0], p[1] - 9);
            X.lineTo(p[0] + 7, p[1]);
            X.lineTo(p[0], p[1] + 9);
            X.lineTo(p[0] - 7, p[1]);
          }
          X.closePath();
          X.stroke();
          X.fill();
        }
      ]);
    }
});
const drawLights = hookable(function drawLights(vis, glows) {
  for (const p of PYRES)
    if (G.fires[p.id] > 0 && vis(p.x, p.y, 260)) {
      p.poly ??= castPoly(p.x, p.y, 270);
      const k = 0.92 + Math.sin(tick * 10 + p.id) * 0.05 + Math.sin(tick * 21) * 0.03;
      shine(p.poly, p.x, p.y, 270, FIRE, k);
      if (!masked(p)) glows.push([p.x, p.y, 88, FIRE, 0.55 * k, 22]);
    }
});
const drawAir = hookable(function drawAir() {
  for (const s of shards) {
    const p = iso(s.x, s.y, s.z),
      L = lit(s.x, s.y);
    X.save();
    X.translate(p[0], p[1]);
    X.rotate(s.a);
    if (s.rest) X.scale(1, 0.55);
    X.globalAlpha = Math.min(1, s.l);
    X.fillStyle = tint(s.c, L, 0.5);
    X.fillRect(-s.w / 2, -s.h / 2 + 1.2, s.w, s.h);
    X.fillStyle = tint(
      s.c,
      L.map(v => v + 0.08)
    );
    X.fillRect(-s.w / 2, -s.h / 2, s.w, s.h * 0.7);
    X.restore();
  }
  X.globalAlpha = 1;
  for (const f of fx)
    if (f.t === 'sl') {
      const q = 1 - f.l / 0.16;
      X.lineCap = 'round';
      for (const [w, a, c] of [
        [f.knife ? 9 : 13, 0.22, '#dfe9ee'],
        [f.knife ? 3 : 5, 0.8, '#ffffff']
      ]) {
        X.globalAlpha = a * (1 - q * 0.7);
        X.strokeStyle = c;
        X.lineWidth = w * (1 - q * 0.4);
        X.beginPath();
        for (let i = 0; i <= 10; i++) {
          const g = f.a + 1.15 - (i / 10) * 2.3 * Math.min(1, q * 1.7 + 0.25),
            p = iso(f.x + Math.cos(g) * f.r * 0.82, f.y + Math.sin(g) * f.r * 0.82, 34 - i * 1.2);
          i ? X.lineTo(...p) : X.moveTo(...p);
        }
        X.stroke();
      }
      X.globalAlpha = 1;
    }
});
/* ---------- head-up extras ---------- */
// Food, water and rest stay off the screen until one is at NEEDAT or less. Then its icon shows, white at first and red by
// nothing. They stand in a row in the order they came, and when one goes the rest slide up into its place.
const NEEDAT = 40,
  NEEDI = {
    food: [
      'Food',
      'M3 1v5a2 2 0 001.300 1.900V15h1.700V7.900A2 2 0 007.300 6V1H6.200v4.500h-.6V1h-1v4.500H4V1zM10 1c2 1 3 3 3 6h-1.300v8H10z'
    ],
    water: ['Water', 'M8 1c3 4 4.500 6.500 4.500 9a4.500 4.500 0 01-9 0C3.500 7.500 5 5 8 1z'],
    rest: ['Rest', 'M10.500 1.500A6.500 6.500 0 1014.500 11 6 6 0 0110.500 1.500z']
  },
  needCol = v => {
    const t = clamp(1 - v / NEEDAT, 0, 1);
    return `rgb(${[255, 38, 26].map(n => Math.round(255 + (n - 255) * t))})`;
  };
let needRow = [];
function showNeeds() {
  const box = $('#needs');
  if (!box.firstChild)
    box.innerHTML = Object.keys(NEEDI)
      .map(k => `<i data-n="${k}" role="img"><svg viewBox="0 0 16 16"><path d="${NEEDI[k][1]}"/></svg></i>`)
      .join('');
  const due = k => G[k] <= NEEDAT;
  needRow = needRow.filter(due);
  for (const k in NEEDI) if (due(k) && !needRow.includes(k)) needRow.push(k);
  for (const e of box.children) {
    const k = e.dataset.n,
      n = needRow.indexOf(k),
      on = n >= 0,
      s = on ? `${n} ${Math.round(G[k])}` : '';
    if (e._s === s) continue;
    e._s = s;
    if (on) {
      if (!e.classList.contains('on')) {
        // a new one fades in where it belongs, it does not slide there
        e.style.transition = 'opacity .35s';
        e.style.setProperty('--n', n);
        void e.offsetWidth;
        e.style.transition = '';
      }
      e.style.setProperty('--n', n);
      e.style.color = needCol(G[k]);
      e.setAttribute('aria-label', `${NEEDI[k][0]} ${Math.round(G[k])}%`);
    }
    e.classList.toggle('on', on);
    e.setAttribute('aria-hidden', String(!on));
  }
}
const updateHud = hookable(function updateHud() {
  showNeeds();
  wid($('#b-xp').firstChild, (G.xp / xpNeed(G.lvl)) * 100);
  put('#lv', 'Lv ' + G.lvl + (G.pts ? ' +' : ''));
  cls('#lv', G.pts ? 'up' : '');
  const g = gun(),
    a = $('#amm');
  if (g) {
    const c = GUNS[g.k].cal;
    const t = `<b>${count('a' + c + g.am) + g.mag}</b><span>${CAL[c]}</span><span>${AM[g.am].n}</span>`;
    if (a._t !== t) a.innerHTML = a._t = t;
  } else if (a._t) a.innerHTML = a._t = '';
});

/* ---------- choosing which limb to treat ---------- */
const startUse0 = startUse;
startUse = (k, limb) => {
  if (using) return stopUse('Stopped.');
  const d = ITEMS[k];
  if (!d || !d.patch || limb) {
    healLimb = limb || null;
    startUse0(k);
    if (using && limb) {
      using.limb = limb;
      using.low = limb === 'legs' ? 1 : 0;
      $('#uname').textContent = (VERB[k] || 'Patching up') + ': ' + LIMB[limb][0].toLowerCase();
    }
    return;
  }
  if (!count(k)) return note('Out of ' + d.name.toLowerCase() + '.');
  if (!canUse(k)) return note(whyNot(k));
  openLimb(k);
};
const limbPc = q => partPc(q);
let limbK = null;
function openLimb(k) {
  limbK = k;
  running = false;
  inp.fire = 0;
  inp.mx = inp.my = 0;
  L_ = null;
  runOn = false;
  const d = ITEMS[k],
    ord = ['head', 'torso', 'arms', 'legs'],
    ok = ord.filter(q => canFix(d, q)),
    best = [...ok].sort((a, b) => limbPc(a) - limbPc(b))[0];
  $('#limbs').innerHTML =
    `<div id="lbox"><h2>Where?</h2><p>${d.white ? 'Makes injured parts at 70 or more sound again.' : `${d.name} heals ${d.patch} on an injured part.${G.bleed > 0.1 ? ' It slows the bleeding wherever it goes.' : ''}`}</p><div id="lgrid">${figure()}<div>${ord
      .map(q => {
        const v = limbPc(q),
          can = ok.includes(q);
        return `<button data-l="${q}" class="${q === best ? 'w' : ''}" ${!can && (d.white || G.bleed <= 0.1) ? 'disabled' : ''}><b>${LIMB[q][0]}</b><small>${isWhite(q) ? 'Sound' : 'Injured'} ${pcOf(v)}</small><i class="bar"><b style="width:${v * 100}%;background:${isWhite(q) ? whiteC(Math.max(0.35, v)) : yellowC(v)}"></b></i></button>`;
      })
      .join('')}</div></div><button data-l="">Cancel</button></div>`;
  $('#limbs').hidden = false;
}
function closeLimb(q) {
  $('#limbs').hidden = true;
  const k = limbK;
  limbK = null;
  running = true;
  last = performance.now();
  if (q) startUse(k, q);
}
$('#limbs').addEventListener('click', e => {
  const b = e.target.closest('[data-l]');
  if (b && !b.disabled) closeLimb(b.dataset.l);
  else if (e.target.id === 'limbs') closeLimb('');
});
addEventListener(
  'keydown',
  e => {
    if ($('#limbs').hidden) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const q = { 1: 'head', 2: 'torso', 3: 'arms', 4: 'legs', escape: '', tab: '' }[e.key.toLowerCase()];
    if (q !== undefined) closeLimb(q);
  },
  true
);
