// Slack Water: close work. Parrying, knives worth choosing between, and picking your next piece of cover.

/* ---------- knives ---------- */
// dmg is the swing, pelt and rare are added to the odds when you skin something
const BLADES = {
  knife: { dmg: 44, pelt: 0.03, rare: 0.002 },
  shiv: { dmg: 34, pelt: 0, rare: 0 },
  hookk: { dmg: 40, pelt: 0.08, rare: 0.01 },
  skinner: { dmg: 38, pelt: 0.16, rare: 0.03 },
  hoofk: { dmg: 52, pelt: 0.06, rare: 0.02 },
  trench: { dmg: 64, pelt: 0, rare: 0 },
  machete: { dmg: 74, pelt: 0.02, rare: 0 }
};
Object.assign(ITEMS, {
  shiv: {
    name: 'Lath nail shiv',
    kg: 0.15,
    val: 60,
    t: 'gear',
    cond: 1,
    d: 'A flattened nail in a rag grip. Better than hands.'
  },
  hookk: {
    name: "Carpet-layer's hook",
    kg: 0.25,
    val: 340,
    t: 'gear',
    cond: 1,
    d: 'Curved to lift an edge without cutting what is under it.'
  },
  skinner: {
    name: "Furrier's skinner",
    kg: 0.3,
    val: 980,
    t: 'gear',
    cond: 1,
    d: 'Made for one job and very good at it.'
  },
  hoofk: {
    name: "Farrier's hoof knife",
    kg: 0.35,
    val: 720,
    t: 'gear',
    cond: 1,
    d: 'Wheelwright steel. Cuts horn, so it cuts anything.'
  },
  trench: {
    name: 'Cordon trench knife',
    kg: 0.55,
    val: 860,
    t: 'gear',
    cond: 1,
    d: 'Brass knuckles on a long blade. No use on a pelt.'
  },
  machete: { name: 'Towpath machete', kg: 0.8, val: 1500, t: 'gear', cond: 1, d: 'For canal reeds, once.' }
});
const isBlade = k => !!BLADES[k],
  bladeNote = k =>
    `${BLADES[k].dmg} damage. +${Math.round(BLADES[k].pelt * 100)}% pelts, +${+(BLADES[k].rare * 100).toFixed(1)}% rare parts.`;
const MKB =
  (blade, grip, d, extra = '') =>
  () =>
    pa(d, blade) +
    pa(d.replace(/^M(\S+) (\S+)/, 'M$1 $2'), '#ffffff10') +
    pa('M7 13h20v9H7z', grip) +
    ln('M11 13v9M16 13v9M21 13v9', '#0006', 1.4) +
    extra;
Object.assign(ART, {
  shiv: MKB('#9a9690', '#8b7f6a', 'M27 15l34 1-34 5z'),
  hookk: MKB('#b9b6ae', '#6b4a32', 'M27 14h14q20 1 24 17q-9-8-24-9H27z'),
  skinner: MKB('#c9c6bd', '#a77a48', 'M27 12h10q24-8 32 8q-6 12-24 9q-8-1-18-7z', ln('M40 24q14 4 24-3', '#fff6', 1.5)),
  hoofk: MKB('#a9aeb0', '#4a3324', 'M27 14l30-1q12 0 10 9-7-5-14-1l-26 1z', ln('M57 13q9 1 8 7', '#5a5f61', 2)),
  trench: MKB(
    '#8f9496',
    '#b08a3a',
    'M27 13l38 3 6 2-6 2-38 3z',
    pa('M7 22h20v6H7z', '#8a6a2a') + [10, 15, 20, 25].map(x => ci(x, 26, 1.8, '#17120c')).join('')
  ),
  machete: MKB('#b3b2aa', '#3b2c22', 'M27 12l40-3q8 8 4 15l-44-2z', ln('M29 20l40 2', '#fff7', 1.5))
});
for (const k in BLADES)
  if (k !== 'knife') {
    SIZE[k] = [2, 1];
    MATK[k] = 'blade';
  }
ITEMS.knife.d = 'The one most people carry. For melee and skinning.';
RECIPES.push(
  { out: 'shiv', n: 1, tool: 0, need: { scrap: 3, cloth: 1 } },
  { out: 'hookk', n: 1, tool: 1, need: { scrap: 14, wood: 2, wire: 1 } },
  { out: 'hoofk', n: 1, tool: 2, need: { scrap: 24, wood: 3, shoe: 1 } },
  { out: 'skinner', n: 1, tool: 2, need: { knife: 1, scrap: 14, rib: 2 } }
);
const sharps = () => G.inv.filter(i => isBlade(i.k) && i.cond >= 1),
  bestSkinner = () =>
    sharps().sort(
      (a, b) => BLADES[b.k].pelt * 3 + BLADES[b.k].rare - BLADES[a.k].pelt * 3 - BLADES[a.k].rare || b.cond - a.cond
    )[0]; // the hardest hitter fights, the finest edge skins
const rareBlade = () => pick(['hookk', 'hookk', 'hoofk', 'trench', 'trench', 'skinner', 'machete']);

/* ---------- parry ---------- */
const PARW = 0.64,
  PARSTUN = 0.85,
  PARX = { lark: 1.05, spindle: 1.08, wader: 1.1, toll: 1.13, fitter: 1.15, stoker: 1.18, mule: 1.2, crab: 0.9 };
let parCd = 0,
  meT = -9,
  parPose = 0;
const clawMe = hookable(function clawMe(e, m = 1) {
  if (e.safe > 0) return;
  const part = pick(['legs', 'legs', 'torso', 'arms']);
  hits.push({ a: Math.atan2(e.y - G.y, e.x - G.x), l: 0.9 });
  hurtMe(beastDmg(e) * m * (e.k === 'lark' ? 0.8 : 1), part, 0.55, 'a ' + BEASTS[e.k].name);
});
function rearUp(e) {
  // the first bite, then every third, comes with a green flash you can turn aside
  if (!PARX[e.k]) return 0;
  e.nb = (e.nb || 0) + 1;
  if ((e.nb - 1) % 3) return 0;
  e.par = PARW;
  e.parAt = performance.now() / 1000;
  e.leap = e.wind = e.chg = 0;
  e.bite = PARW + BEASTS[e.k].cd * 0.8;
  biteT = PARW + 0.08;
  if (AC?.state === 'running' && G.vol) {
    layerT(AC.currentTime, 1560, 0.22, 0.16, 'triangle', 2350);
    layerT(AC.currentTime + 0.05, 3120, 0.16, 0.06, 'sine');
  }
  if (!(G.parT > 2) && !(rearUp.t > tick)) {
    G.parT = (G.parT || 0) + 1;
    rearUp.t = tick + 20;
    note(
      padLive
        ? 'Green flash: tap X twice to parry.'
        : coarse
          ? 'Green flash: tap the knife button once, or the flash itself, to parry.'
          : `Green flash: press ${kn('melee') + ' twice'} to parry.`,
      5
    );
  }
  return 1;
}
let taps = [],
  mashT = -9;
const mashed = e => taps.filter(t => t < e.parAt && t > e.parAt - 0.5).length > 1; // hammering the button before the flash does not count
function tryParry(only) {
  if (parCd > 0 || !G || G.dead || !running) return;
  let T = ents.filter(e => e.par > 0 && (!only || e === only) && hyp(e.x - G.x, e.y - G.y) < e.r + 95);
  if (!T.length) {
    parCd = 0.35;
    return;
  }
  if (T.some(mashed)) {
    T = T.filter(e => !mashed(e));
    if (!T.length) {
      parCd = 0.3;
      if (tick - mashT > 9) {
        mashT = tick;
        note('Wait for the green, then parry. Hammering it does not work.', 4);
      }
      return;
    }
  }
  parPose = 0.25;
  parCd = 0.15;
  for (const e of T) {
    const a = Math.atan2(e.y - G.y, e.x - G.x);
    G.ang = a;
    e.par = 0;
    e.safe = 0.3;
    e.stag = e.stun = PARSTUN;
    e.bite = Math.max(PARSTUN + 0.25, e.bite || 0);
    e.cd = Math.max(e.cd, PARSTUN + 0.4);
    e.leap = e.wind = e.chg = 0;
    const back = planted(e) ? 0 : e.k === 'mule' ? 9 : 24;
    e.x += Math.cos(a) * back;
    e.y += Math.sin(a) * back;
    collide(e, e.r);
    parHit(e, a);
  }
  slowT = Math.max(slowT, 0.2);
  shake = Math.min(11, shake + 7);
  buzz([26, 24, 60]);
  padBuzz(95);
  parSound();
  G.parN = (G.parN || 0) + 1;
  G.parT = 9;
}
{
  const m0 = melee;
  melee = () => {
    const now = performance.now() / 1000,
      dbl = now - meT < 0.44;
    meT = now;
    tapLog(now);
    if (TOUCH && !padLive) {
      // one tap of the knife turns aside whatever is flashing green within reach
      if (ents.some(e => e.par > 0 && hyp(e.x - G.x, e.y - G.y) < e.r + 95)) {
        tryParry();
        if (parPose > 0) return;
      }
    } else if (dbl) {
      meT = -9;
      tryParry();
      if (parPose > 0) return;
    }
    m0();
  };
}
const tapLog = now => {
    taps.push(now);
    if (taps.length > 12) taps.shift();
  },
  flashAt = e => toScreen(e.x, e.y, { lark: 26, mule: 66, wader: 62, toll: 62, stoker: 66, fitter: 58 }[e.k] || 34);
// on a phone, you tap the flash itself
addEventListener(
  'pointerdown',
  e => {
    if (
      !running ||
      !G ||
      G.dead ||
      e.pointerType === 'mouse' ||
      padLive ||
      (e.target !== cv && !e.target.closest?.('#use'))
    )
      return;
    const x = lx(e),
      y = ly(e);
    let b = null,
      bd = e.target === cv ? 62 : 44;
    for (const o of ents)
      if (o.par > 0) {
        const p = flashAt(o),
          q = toScreen(o.x, o.y, 8),
          d = Math.min(hyp(p[0] - x, p[1] - y), hyp(q[0] - x, q[1] - y));
        if (d < bd) {
          bd = d;
          b = o;
        }
      }
    if (b) {
      e.stopImmediatePropagation();
      e.preventDefault();
      tryParry(b);
      if (parPose <= 0) taps.push(performance.now() / 1000);
    } else if (x > LW * 0.3 || SET.lefty) tapLog(performance.now() / 1000);
  },
  true
);
{
  stepWorld.after(dt => {
    parCd = Math.max(0, parCd - dt);
    parPose = Math.max(0, parPose - dt);
    for (const e of ents) {
      if (e.safe > 0) e.safe -= dt;
      if (e.stun > 0) e.stun -= dt;
      if (e.par > 0) {
        e.stag = Math.max(e.stag || 0, 0.08);
        if (hyp(e.x - G.x, e.y - G.y) > e.r + 14) {
          const v = 125 * dt;
          e.x += Math.cos(e.ang) * v;
          e.y += Math.sin(e.ang) * v;
          collide(e, e.r);
        }
        if (hyp(e.x - G.x, e.y - G.y) > 1) e.ang = Math.atan2(G.y - e.y, G.x - e.x);
        e.par -= dt;
        if (e.par <= 0) {
          e.par = 0;
          if (e.hp > 0 && hyp(e.x - G.x, e.y - G.y) < e.r + 78) {
            const q = Math.min(40, Math.max(0, hyp(e.x - G.x, e.y - G.y) - e.r - 12));
            e.x += Math.cos(e.ang) * q;
            e.y += Math.sin(e.ang) * q;
            collide(e, e.r);
            clawMe(e, PARX[e.k]);
            if (e.k === 'crab') nipped();
          }
        }
      }
    }
    coverTick(dt);
  });
}
{
  const c0 = creature;
  creature = (e, L) =>
    c0(
      e,
      e.par > 0 && (!SET.flash || Math.sin((PARW - e.par) * 24) > -0.3)
        ? [L[0] * 0.8 + 0.12, L[1] * 1.05 + 0.5, L[2] * 0.85 + 0.2]
        : L
    );
}
let PARF = null;
function parHit(e, a) {
  const x = G.x + Math.cos(a) * 20,
    y = G.y + Math.sin(a) * 20;
  PARF = { x, y, z: 36, a, t: 0 };
  const s = iso(Math.cos(a), Math.sin(a));
  kick[0] += s[0] * 9;
  kick[1] += s[1] * 9;
  wave(x, y, '#eafff0', 1.15);
  for (let i = 0; i < [12, 20, 30][LV]; i++) {
    const b = a + R(-1, 1) * 1.15 + (rnd() < 0.3 ? 1.57 * (rnd() < 0.5 ? 1 : -1) : 0),
      v = R(120, 420);
    fx.push({ t: 'em', x, y, z: 34, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vz: R(-20, 170), l: R(0.16, 0.6) });
  }
  for (let i = 0; i < 7; i++)
    fx.push({
      t: 'sm',
      x: e.x + R(-10, 10),
      y: e.y + R(-10, 10),
      z: 2,
      vx: Math.cos(a) * R(20, 80),
      vy: Math.sin(a) * R(20, 80),
      l: R(0.4, 0.8)
    });
}
function parSound() {
  if (AC?.state !== 'running' || !G.vol) return;
  const t = AC.currentTime;
  layerT(t, 118, 0.26, 1, 'sine', 38);
  layerN(t, 1700, 0.022, 0.9, 'bandpass', 1.1);
  layerN(t + 0.004, 640, 0.09, 0.95, 'bandpass', 0.8);
  layerT(t + 0.004, 246, 0.1, 0.5, 'triangle', 122);
  layerN(t + 0.03, 900, 0.16, 0.3, 'bandpass', 2.2);
  layerN(t + 0.02, 190, 0.42, 0.55, 'lowpass');
}
{
  stepWorld.after(dt => {
    if (PARF && (PARF.t += dt) > 0.3) PARF = null;
  });
  drawLights.after((vis, glows) => {
    if (PARF) shine(null, PARF.x, PARF.y, 210, [220, 255, 214], (1 - PARF.t / 0.3) * 0.9);
  });
  drawExtras.after((Q, vis) => {
    if (!PARF) return;
    Q.push([
      PARF.x + PARF.y + 60,
      7,
      () => {
        const u = PARF.t / 0.3,
          k = (1 - u) ** 2,
          p = iso(PARF.x, PARF.y, PARF.z),
          q = iso(PARF.x - Math.sin(PARF.a) * 10, PARF.y + Math.cos(PARF.a) * 10, PARF.z),
          r = Math.atan2(q[1] - p[1], q[0] - p[0]) - 0.3;
        X.save();
        X.globalCompositeOperation = 'lighter';
        X.translate(p[0], p[1]);
        X.rotate(r);
        for (const [L_, w, c] of [
          [96, 9 * k + 0.6, 'rgba(130,255,176,.55)'],
          [66, 5 * k + 0.4, 'rgba(255,255,246,.95)']
        ]) {
          const l = L_ * (0.45 + u * 0.8);
          X.fillStyle = c;
          X.globalAlpha = k;
          X.beginPath();
          X.moveTo(-l, 0);
          X.quadraticCurveTo(0, -w, l, 0);
          X.quadraticCurveTo(0, w, -l, 0);
          X.fill();
        }
        const g = X.createRadialGradient(0, 0, 0, 0, 0, 34);
        g.addColorStop(0, 'rgba(255,255,248,1)');
        g.addColorStop(0.3, 'rgba(190,255,206,.5)');
        g.addColorStop(1, 'rgba(80,200,120,0)');
        X.globalAlpha = k;
        X.fillStyle = g;
        X.beginPath();
        X.arc(0, 0, 34, 0, 7);
        X.fill();
        X.restore();
      }
    ]);
  });
}
const PARZ = { lark: 26, mule: 66, wader: 62, toll: 62, stoker: 66, fitter: 58 };
function drawParry(e) {
  // steel catching the light: one hard glint, and the gap closing on the ground
  const f = clamp(1 - e.par / PARW, 0, 1),
    p = iso(e.x, e.y, PARZ[e.k] || 34),
    k = Math.max(0, Math.sin(Math.min(1, f * 1.35) * 3.1416)) ** 0.7,
    s = (0.55 + k * 0.75) * (TOUCH && !padLive ? 1.25 : 1);
  X.save();
  X.globalCompositeOperation = 'lighter';
  const bar = (L_, w, a, rot, c) => {
    X.save();
    X.translate(p[0], p[1]);
    X.rotate(rot);
    const g = X.createLinearGradient(-L_, 0, L_, 0);
    g.addColorStop(0, `rgba(${c},0)`);
    g.addColorStop(0.42, `rgba(${c},${a * 0.5})`);
    g.addColorStop(0.5, `rgba(235,255,240,${a})`);
    g.addColorStop(0.58, `rgba(${c},${a * 0.5})`);
    g.addColorStop(1, `rgba(${c},0)`);
    X.fillStyle = g;
    X.beginPath();
    X.moveTo(-L_, 0);
    X.quadraticCurveTo(0, -w, L_, 0);
    X.quadraticCurveTo(0, w, -L_, 0);
    X.fill();
    X.restore();
  };
  bar(62 * s, 3.4, 0.95, -0.32, '110,255,160');
  bar(25 * s, 2.6, 0.8, 1.25, '110,255,160');
  const g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], 24 * s);
  g.addColorStop(0, 'rgba(240,255,244,.95)');
  g.addColorStop(0.16, 'rgba(150,255,186,.6)');
  g.addColorStop(0.5, 'rgba(60,200,110,.16)');
  g.addColorStop(1, 'rgba(40,160,90,0)');
  X.fillStyle = g;
  X.beginPath();
  X.arc(p[0], p[1], 24 * s, 0, 7);
  X.fill();
  X.globalCompositeOperation = 'source-over';
  const q = iso(e.x, e.y, 2),
    R0 = e.r + 13,
    r = R0 + 34 * (1 - f) ** 1.6;
  for (const [w, c, a] of [
    [3.6, '#06140b', 0.5],
    [1.7, '#a9ffc6', 0.5 + f * 0.5]
  ]) {
    X.strokeStyle = c;
    X.globalAlpha = a;
    X.lineWidth = w;
    X.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const o = i * 1.5708 + 0.785,
        h = 0.34 + f * 0.4;
      X.beginPath();
      X.ellipse(q[0], q[1], r, r * 0.55, 0, o - h, o + h);
      X.stroke();
    }
  }
  X.globalAlpha = 0.28;
  X.strokeStyle = '#a9ffc6';
  X.lineWidth = 1;
  X.beginPath();
  X.ellipse(q[0], q[1], R0, R0 * 0.55, 0, 0, 7);
  X.stroke();
  if (TOUCH && !padLive) {
    X.globalAlpha = 0.55;
    X.lineWidth = 1.6;
    X.beginPath();
    X.arc(p[0], p[1], (46 / zoom) * (1.25 - f * 0.45), 0, 7);
    X.stroke();
  }
  X.restore();
}
function drawStun(e) {
  // how long it stays open: a line running out round its feet
  const u = clamp(e.stun / PARSTUN, 0, 1),
    q = iso(e.x, e.y, 2),
    r = e.r + 13;
  X.save();
  X.lineCap = 'round';
  for (const [w, c, a] of [
    [4, '#120d06', 0.5],
    [2, '#ffe2a0', 0.85]
  ]) {
    X.strokeStyle = c;
    X.globalAlpha = a * Math.min(1, u * 5);
    X.lineWidth = w;
    X.beginPath();
    X.ellipse(q[0], q[1], r, r * 0.55, 0, -1.5708 - 3.1416 * u, -1.5708 + 3.1416 * u);
    X.stroke();
  }
  X.restore();
}

/* ---------- arrows over the next piece of cover ---------- */
// Each low thing has four places to stand, one to a side, and they never move. A mark is one of those places.
let COVS = [],
  covT = 0,
  covSel = -1,
  covA = null, // the way the danger lies. The marks keep to it while you look around
  covTurn = 0;
const COVR = 290,
  COVOUT = 15, // how far from the thing you stand
  COVTURN = 0.9, // radians the danger has to swing before the marks are chosen again
  COVHOLD = 0.5, // and for how many seconds
  COVNEAR = 110; // never while the pointer is this close to a mark, in screen pixels
const SIDES = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0]
];
const covClose = r => {
  if (!cross || !COVS.length) return false;
  const p = toScreen(cross.x, cross.y);
  return COVS.some(c => covGap(c, ...p) < r);
};
let covView = null; // where the view stood when the crosshair came up to a mark, measured from you
function covHold() {
  // the view swings with the aim, which slid the marks about under the pointer: it waits while you are at one
  const on = stance && !snapTo && !padLive && covClose(covView ? COVNEAR : COVNEAR - 20);
  covView = on ? covView || { x: camx - G.x, y: camy - G.y } : null;
  return covView;
}
function covFacing(dt) {
  const T = threatAt(G.x, G.y) || cross || target;
  if (!T) return;
  const a = Math.atan2(T.y - G.y, T.x - G.x);
  if (covA === null) covA = a;
  covTurn = covClose(COVNEAR) || Math.abs(wrapA(a - covA)) < COVTURN ? 0 : covTurn + dt;
  if (covTurn < COVHOLD) return;
  covTurn = 0;
  covA = a;
}
function findSpots() {
  if (covA === null) return [];
  const ux = Math.cos(covA),
    uy = Math.sin(covA),
    tx = G.x + ux * 330,
    ty = G.y + uy * 330,
    O = [],
    was = new Map(COVS.map(c => [c.s, c])),
    fits = (x, y, old) => {
      const q = hyp(x - G.x, y - G.y);
      if (q > COVR || q < 34 || !openAt(x, y, 11.5) || postAt(x, y, 11.5)) return false;
      if (nearSnags().some(n => live(n) && hyp(n.x - x, n.y - y) < SNAGS[n.k].r + 14)) return false;
      if (!coverOf(x, y, tx, ty, true)) return false;
      for (let k = 14; k < q - 6; k += 9)
        if (blockedAt(G.x + ((x - G.x) / q) * k, G.y + ((y - G.y) / q) * k)) return false;
      const [sx, sy] = toScreen(x, y, 0);
      if (old) return sx > 0 && sy > 0 && sx < vw && sy < vh;
      return !(sx < 20 || sy < 20 || sx > vw - 20 || sy > vh - 20 || (sy < 135 && (sx < 260 || sx > vw - 270)));
    };
  for (const s of LOWS) {
    if (s.t === 'tree' || s.pr === 'nil') continue;
    const cx = s.x + s.w / 2,
      cy = s.y + s.h / 2;
    if (Math.abs(cx - G.x) > COVR + 40 || Math.abs(cy - G.y) > COVR + 40) continue;
    const old = was.get(s);
    let best = old && fits(old.x, old.y, 1) ? old : null,
      bs = 0.2; // a side that faces the danger is no use
    if (!best)
      for (const [a, b] of SIDES) {
        const x = cx + a * (s.w / 2 + COVOUT),
          y = cy + b * (s.h / 2 + COVOUT),
          e = a * ux + b * uy;
        if (e >= bs || !fits(x, y)) continue;
        bs = e;
        best = { x, y };
      }
    if (!best) continue;
    const q = hyp(best.x - G.x, best.y - G.y);
    O.push({ x: best.x, y: best.y, q, s, w: q - (best === old ? 70 : 0) });
  }
  const L = [];
  for (const c of O.sort((a, b) => a.w - b.w)) if (!L.some(o => hyp(o.x - c.x, o.y - c.y) < 48)) L.push(c);
  return L.slice(0, 5).sort((a, b) => a.q - b.q);
}
function coverTick(dt) {
  if (!stance || snapTo) {
    if (COVS.length) COVS = [];
    covSel = -1;
    covT = 0;
    covA = null;
    covTurn = 0;
    return;
  }
  covFacing(dt);
  covT -= dt;
  if (covT <= 0) {
    covT = 0.3;
    const s = COVS[covSel];
    COVS = findSpots();
    covSel = s ? COVS.findIndex(c => c.s === s.s) : -1;
    if (COVS.length && !G.covT) {
      G.covT = 1;
      note(
        padLive
          ? 'Arrows mark cover nearby. Put the crosshair on one and press A.'
          : TOUCH
            ? 'Arrows mark cover nearby. Hold the crosshair on one, or tap it, to run there.'
            : `Arrows mark cover nearby. Press ${kn('melee') + ' twice'} or click one to run there.`,
        6
      );
    }
  }
}
function goCover(c) {
  if (!c) return;
  snapTo = { x: c.x, y: c.y, l: c.q / 235 + 0.5, v: 250 };
  COVS = [];
  covSel = -1;
  steady = 0;
  foley('cloth', 1);
  buzz(18);
}
const covTop = c => {
    // the arrows stand straight over the ring on the ground
    const [x, y] = toScreen(c.x, c.y, 0);
    return [x, y - 24];
  },
  covGap = (c, sx, sy) => {
    const [x, y] = toScreen(c.x, c.y, 0);
    return hyp(x - sx, clamp(sy, y - 24, y) - sy);
  },
  covAt = (sx, sy) => {
    let b = null,
      bd = 32;
    for (const c of COVS) {
      const d = covGap(c, sx, sy);
      if (d < bd) {
        bd = d;
        b = c;
      }
    }
    return b;
  };
addEventListener(
  'pointerdown',
  e => {
    if (e.pointerType === 'mouse' || e.target !== cv || !stance || !running || !COVS.length) return;
    const c = covAt(lx(e), ly(e));
    if (!c) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    goCover(c);
  },
  true
);

// each mark sits on the exact spot you will stand on and never slides. It fades in, fades out, and brightens under the pointer
const CMK = new Map();
let cmkT = 0;
const covKey = c => Math.round(c.x) + ',' + Math.round(c.y),
  covHot = () => {
    if (TOUCH && !padLive && lastPt !== 'mouse') return crossCov();
    if (padLive) return CSEL?.ok ? COVS.find(c => hyp(c.x - CSEL.x, c.y - CSEL.y) < 1) : null;
    return covAt(inp.ax, inp.ay) || COVS[covSel] || null;
  };
function drawMarks() {
  const now = performance.now() / 1000,
    dt = Math.min(0.05, now - cmkT);
  cmkT = now;
  const on = stance && running && !snapTo,
    hot = on ? covHot() : null,
    ez = r => 1 - Math.exp(-dt * r);
  if (on)
    for (const c of COVS) {
      const k = covKey(c),
        m = CMK.get(k);
      if (m) {
        m.c = c;
        m.t = now;
      } else CMK.set(k, { c, t: now, a: 0, h: 0 });
    }
  for (const [k, m] of CMK) {
    const live_ = on && now - m.t < 0.12,
      c = m.c;
    m.a += ((live_ ? 1 : 0) - m.a) * ez(live_ ? 7 : 6);
    if (!live_ && m.a < 0.02) {
      CMK.delete(k);
      continue;
    }
    m.h += ((hot && covKey(hot) === k ? 1 : 0) - m.h) * ez(13);
    markDraw(m);
  }
}
const mixH = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
function markDraw(m) {
  const [sx, sy] = covTop(m.c),
    [gx, gy] = toScreen(m.c.x, m.c.y, 0),
    h = m.h,
    e = m.a * m.a * (3 - 2 * m.a),
    see = 0.5 + 0.15 * h, // you can always see through the arrows
    s = 1.15 + h * 0.15,
    hi = mixH([238, 226, 200], [150, 246, 172], h),
    lo = mixH([168, 146, 108], [58, 168, 92], h);
  X.save();
  X.lineJoin = X.lineCap = 'round';
  X.globalAlpha = e * (0.34 + 0.5 * h);
  X.strokeStyle = '#120c0a';
  X.lineWidth = 4;
  X.beginPath();
  X.ellipse(gx, gy, 17 + h * 3, 8.5 + h * 1.5, 0, 0, 7);
  X.stroke();
  X.strokeStyle = hi;
  X.lineWidth = 1.7;
  X.stroke();
  if (h > 0.03) {
    X.globalAlpha = e * h * 0.22;
    X.fillStyle = hi;
    X.fill();
  } // where you will end up
  X.translate(sx, sy);
  X.scale(s, s);
  const v = (o, w, d, t) => {
    X.beginPath();
    X.moveTo(-w, o);
    X.lineTo(0, o + d);
    X.lineTo(w, o);
    X.lineTo(w, o + t);
    X.lineTo(0, o + d + t);
    X.lineTo(-w, o + t);
    X.closePath();
  };
  if (h > 0.03) {
    X.shadowColor = '#6fe08f';
    X.shadowBlur = 16 * h;
  }
  const g = X.createLinearGradient(0, -14, 0, 12);
  g.addColorStop(0, hi);
  g.addColorStop(1, lo);
  for (const [o, w, d, t, al] of [
    [-15, 8.5, 5.5, 3.6, 0.55 + 0.45 * h],
    [-6.5, 12, 8, 5, 1]
  ]) {
    X.globalAlpha = e * al * see;
    v(o, w, d, t);
    X.strokeStyle = '#120c0a';
    X.lineWidth = 4;
    X.stroke();
    X.shadowBlur = 0;
    X.fillStyle = g;
    X.fill();
    X.strokeStyle = '#ffffff55';
    X.lineWidth = 0.9;
    X.beginPath();
    X.moveTo(-w + 0.8, o + 0.6);
    X.lineTo(0, o + d + 0.6);
    X.lineTo(w - 0.8, o + 0.6);
    X.stroke();
  }
  X.restore();
}
{
  drawCross.before(() => {
    drawMarks();
  });
}
{
  drawExtras.after((Q, vis) => {
    for (const e of ents)
      if ((e.par > 0 || e.stun > 0) && vis(e.x, e.y))
        Q.push([e.x + e.y + 40, 7, () => (e.par > 0 ? drawParry(e) : drawStun(e))]);
  });
}

/* ---------- a sharp eye ---------- */
PERKS.per[1] =
  '1% more damage with guns. In shooting stance, sense enemies 7 m further off. Hear creatures and gunfire from further away.';
