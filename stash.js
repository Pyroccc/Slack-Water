// Slack Water: marked stashes. Finished jobs mark one on the map. Four tiers, each holding that tier's tools,
// and each tier of tools opens the next set of recipes.
const TIER = [
  null,
  { n: 'White', c: '#ece6d8', t: 'tool1' },
  { n: 'Green', c: '#74c27a', t: 'tool2' },
  { n: 'Blue', c: '#62a8ea', t: 'tool3' },
  { n: 'Purple', c: '#b985ea', t: 'tool4' }
];
const KITP = 0.05; // how often a suited body or a purple stash also holds an exosuit or power armor kit
const bestTool = () => [4, 3, 2, 1].find(n => count('tool' + n) || count('tool' + n, G.stash)) || 0;
function markStash(tier) {
  G.marks ??= [];
  const far = stashSpots(tier).filter(c => !G.marks.some(m => m.id === c.id) && hyp(c.x - G.x, c.y - G.y) > 500),
    near = far.filter(c => hyp(c.x - G.x, c.y - G.y) < (tier === 1 ? 2300 : tier === 2 ? 4600 : 99999)),
    c = pick(near.length ? near : far);
  if (!c) return null;
  const m = { id: c.id, tier, x: c.x, y: c.y, guard: tier > 1 ? 1 : 0 };
  G.marks.push(m);
  return m;
}
function stashLoot(t) {
  const L = [],
    add = (k, n) => give(k, n, L),
    g = (list, lo, hi) => L.push(newGun(pick(list), lo, hi));
  G.pity ||= 0;
  const tool = TIER[t].t,
    lack = bestTool() < t;
  if (lack && (rnd() < 0.45 || ++G.pity >= 3)) {
    add(tool, 1);
    G.pity = 0;
  }
  if (t === 1) {
    add('scrap', RI(10, 18));
    add('cloth', RI(8, 14));
    add('oil', RI(1, 2));
    add('gk1', 1);
    add(pick(['a38s', 'a9s', 'a12s']), RI(18, 34));
    add(pick(['kit', 'bandage']), 2);
    if (rnd() < 0.5) L.push(newHat(pick(['cap', 'mask']), R(60, 90)));
    else if (rnd() < 0.5)
      g(['pepper', 'mender', 'rowhouse', 'kestrel', 'tender', 'stoop', 'heddle', 'puddler', 'cadet'], 50, 78);
  }
  if (t === 2) {
    add('scrap', RI(16, 26));
    add('wire', RI(6, 12));
    add('gk2', 1);
    add(pick(['umech', 'ubody', 'uopt', 'uhar', 'upch']), 1);
    add(pick(['a30s', 'a12h', 'a9h']), RI(16, 28));
    add('kit', 2);
    add('antib', 6);
    if (rnd() < 0.3) add(pick(['a38m', 'a9m', 'a12m', 'a30m']), RI(4, 8));
    if (rnd() < 0.3) add(rareBlade(), 1);
    add(pick(['rib', 'roe', 'pin']), 3);
    if (rnd() < 0.6) g(['taconic', 'shuttle', 'sexton', 'drayman', 'trolley', 'laureate'], 55, 80);
    else L.push(newHat('pot', R(65, 95)));
  }
  if (t === 3) {
    add('scrap', RI(24, 36));
    add('wire', RI(10, 18));
    add('gk3', 1);
    add(pick(['uarm', 'ulin', 'umech', 'ubody']), 2);
    add(pick(['a556h', 'a308s', 'a30h']), RI(24, 44));
    add(pick(['a9m', 'a12m', 'a30m', 'a556m']), RI(8, 16));
    add('trauma', 1);
    add(pick(['clapper', 'shoe', 'pin']), 2);
    if (rnd() < 0.6) g(['ninth', 'ridge', 'murmur', 'breaker', 'poesten'], 60, 85);
    else L.push(newSuit('vest', R(60, 85)));
    L.push(newDrift(pick(Object.keys(DRIFT)), 1));
  }
  if (t === 4) {
    add('scrap', RI(30, 44));
    add('gk4', 1);
    add('sk2', 1);
    add(pick(['uarm', 'ulin']), 3);
    add(pick(['a556h', 'a308h']), RI(40, 70));
    add(pick(['a30t', 'a12t', 'a556t', 'a308t']), RI(8, 16));
    add('trauma', 2);
    add('shoe', 2);
    add('clapper', 2);
    if (rnd() < 0.5) g(['adair', 'flywheel', 'verdict', 'gavel', 'slackline'], 70, 90);
    L.push(newDrift(pick(Object.keys(DRIFT)), 2));
    if (rnd() < KITP) add(pick(['xk', 'wk']), 1);
  }
  if (rnd() < [0, 0.34, 0.28, 0.24, 0.2][t]) L.push(newPack(['', 'satchel', 'ruck', 'frame', 'hauler'][t]));
  return L;
}
function openMark(m) {
  G.marks = G.marks.filter(q => q !== m);
  const c = {
    x: m.x,
    y: m.y,
    ang: 0,
    man: 1,
    f: 'pick',
    l: 400,
    bag: 1,
    name: TIER[m.tier].n + ' stash',
    tier: m.tier,
    inv: stashLoot(m.tier)
  };
  if (G.smark === m.id) G.smark = null;
  corpses.push(c);
  foley('can', 1);
  foley('drift', 0.5 + m.tier * 0.15, 0.15);
  openPanel({ t: 'loot', c });
}
function guardStashes() {
  // better stashes are watched
  for (const m of G.marks || [])
    if (m.guard) {
      const d = hyp(m.x - G.x, m.y - G.y);
      if (d < 560 && d > 260) {
        m.guard = 0;
        const foes = siltAt(m.x, m.y) ? OUT : FK.filter(hostile),
          n = m.tier;
        if (foes.length && rnd() < 0.65) {
          const f = pick(foes),
            sq = uid++;
          for (let i = 0; i < n; i++) {
            const e = mkMan(f, m.x + R(-45, 45), m.y + R(-45, 45), {
              sq,
              guard: 1,
              home: { x: m.x, y: m.y },
              ...(siltAt(m.x, m.y) ? { rk: RI(4, 6) } : {})
            });
            if (blockedAt(e.x, e.y)) {
              e.x = m.x;
              e.y = m.y;
            }
            collide(e, 12);
            ents.push(e);
          }
        } else
          for (let i = 0; i < n; i++)
            ents.push(
              mkBeast(
                pick(
                  [
                    ['lark'],
                    ['lark', 'wader', 'spindle'],
                    ['wader', 'toll', 'gullet'],
                    ['fitter', 'toll', 'mule', 'stoker']
                  ][m.tier - 1]
                ),
                m.x + R(-45, 45),
                m.y + R(-45, 45)
              )
            );
      }
    }
}
function drawMark(m) {
  const c = TIER[m.tier].c,
    p = iso(m.x, m.y),
    b = Math.sin(tick * 2) * 0.1;
  X.globalCompositeOperation = 'lighter';
  const g = X.createLinearGradient(0, p[1] - 130, 0, p[1]);
  g.addColorStop(0, c + '00');
  g.addColorStop(1, c + '88');
  X.globalAlpha = 0.55 + b;
  X.fillStyle = g;
  X.fillRect(p[0] - 11, p[1] - 130, 22, 128);
  X.globalAlpha = 1;
  X.globalCompositeOperation = 'source-over';
  drawHide(m, c);
}
// crafting: whole guns and suits come off the bench too
Object.assign(ITEMS.tool1, { tier: 1 });
Object.assign(ITEMS.tool2, { tier: 2 });
Object.assign(ITEMS.tool3, { tier: 3 });
ITEMS.tool4 = {
  name: "Tidewright's instruments",
  kg: 2.4,
  val: 22000,
  t: 'tool',
  tier: 4,
  d: 'Opens every recipe, purple ones included. Nobody admits to making them.'
};
ITEMS.tool1.d = 'White tools. Opens white recipes.';
ITEMS.tool2.d = 'Green tools. Opens green and white recipes.';
ITEMS.tool3.d = 'Blue tools. Opens blue recipes and below.';
SIZE.tool4 = [3, 2];
MATK.tool4 = 'tools';
ART.tool4 = () =>
  pa('M6 16h108v56H6z', '#2b2433') +
  pa('M6 16h108v11H6z', '#4b3a5e') +
  pa('M12 32h96v34H12z', '#17131d') +
  ci(32, 49, 12, BR_) +
  ci(32, 49, 9, '#1c1624') +
  ln('M32 49l6-6', '#b985ea', 2) +
  ln('M54 38v22M62 36v26M70 40v20', '#b7b1aa', 4) +
  ln('M80 38l18 20M98 38L80 58', '#b98a4a', 3) +
  pa('M52 12h16v8H52z', BR_);
for (const r of RECIPES) {
  if (r.out === 'gk4' || r.out === 'sound3') r.tool = 4;
  if (r.out === 'uarm' || r.out === 'ulin' || r.out === 'gk3') r.tool = 3;
}
RECIPES.push(
  { out: 'pot', n: 1, tool: 1, need: { scrap: 16, cloth: 4 } },
  { out: 'coat', n: 1, tool: 1, need: { cloth: 22 } },
  { out: 'mask', n: 1, tool: 2, need: { cloth: 10, wire: 4, roe: 2 } },
  { out: 'wax', n: 1, tool: 2, need: { cloth: 30, oil: 4, rib: 2 } },
  { out: 'taconic', n: 1, tool: 2, need: { scrap: 34, wood: 10, gk1: 1 } },
  { out: 'sexton', n: 1, tool: 2, need: { scrap: 40, wood: 8, gk2: 1 } },
  { out: 'visor', n: 1, tool: 3, need: { scrap: 40, roe: 3, shoe: 1 } },
  { out: 'vest', n: 1, tool: 3, need: { scrap: 60, cloth: 24, sk1: 1, shoe: 1 } },
  { out: 'ninth', n: 1, tool: 3, need: { scrap: 64, wire: 12, gk3: 1, pin: 3 } },
  { out: 'ridge', n: 1, tool: 3, need: { scrap: 60, wood: 14, gk3: 1, uopt: 1 } },
  { out: 'trauma', n: 1, tool: 3, need: { kit: 2, antib: 3, cloth: 6 } },
  { out: 'dive', n: 1, tool: 4, need: { scrap: 80, cloth: 40, sk2: 1, clapper: 3, ulin: 1 } },
  { out: 'adair', n: 1, tool: 4, need: { scrap: 90, wire: 20, gk4: 1, clapper: 2 } },
  { out: 'flywheel', n: 1, tool: 4, need: { scrap: 120, oil: 6, gk4: 1, shoe: 3 } }
);
for (const r of RECIPES) if (r.out === 'sk2') r.tool = 3;
RECIPES.push(
  { out: 'satchel', n: 1, tool: 1, need: { cloth: 14 } },
  { out: 'ruck', n: 1, tool: 2, need: { cloth: 34, scrap: 6, rib: 2 } },
  { out: 'frame', n: 1, tool: 3, need: { cloth: 44, wood: 14, uhar: 1 } },
  { out: 'hauler', n: 1, tool: 4, need: { cloth: 50, scrap: 60, uhar: 2, clapper: 2 } },
  { out: 'brass', n: 1, tool: 4, need: { scrap: 60, roe: 4, clapper: 2 } }
);
const madeOf = r =>
    PACKS[r.out]
      ? newPack(r.out)
      : GUNS[r.out]
        ? newGun(r.out, 88, 98)
        : SUITS[r.out]
          ? newSuit(r.out, 95)
          : HATS[r.out]
            ? newHat(r.out, 95)
            : null,
  ghostOf = r =>
    PACKS[r.out]
      ? { k: r.out, pack: 1 }
      : GUNS[r.out]
        ? { k: r.out, gun: 1 }
        : SUITS[r.out]
          ? { k: r.out, suit: 1 }
          : HATS[r.out]
            ? { k: r.out, hat: 1 }
            : { k: r.out, n: 1 };
