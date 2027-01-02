// Slack Water: more things to wear, the axe and whetstone, and the technician's upgrade trees.
Object.assign(HATS, {
  oilhood: {
    name: 'Oilskin hood',
    g: 1,
    armor: 6,
    env: 9,
    kg: 0.4,
    val: 260,
    d: 'Tarred canvas. Sheds rain and a little of everything else.'
  },
  hardhat: {
    name: 'Mill hard hat',
    g: 1,
    armor: 19,
    env: 2,
    kg: 0.7,
    val: 520,
    d: 'SAFETY FIRST, it says, under the dents.'
  },
  resp: {
    name: 'Survey respirator',
    g: 3,
    armor: 14,
    env: 32,
    kg: 1.3,
    val: 3400,
    d: 'Full face, two canisters, a cracked calibration sticker.'
  },
  riot: {
    name: 'Riot helmet',
    g: 3,
    armor: 45,
    env: 6,
    kg: 1.9,
    val: 3100,
    d: 'County issue. The clear shield has seen use.'
  },
  sallet: {
    name: 'Horseshoe sallet',
    g: 4,
    armor: 62,
    env: 5,
    kg: 3.6,
    val: 6900,
    d: 'Forged at Burden from two hundred shoes. A slit to see through.'
  },
  bell: {
    name: 'Tidewright hood',
    g: 4,
    armor: 26,
    env: 46,
    kg: 2.2,
    val: 8200,
    d: 'Scaled silk over an iron face. The line on the hem is never quite still.'
  }
});
Object.assign(HATLOOK, {
  oilhood: { gear: 'hood', gc: '#4a4a34' },
  hardhat: { gear: 'pot', gc: '#63665f', face: '' },
  resp: { gear: 'hood', gc: '#5d6350', face: 'full', fc: '#2b2e30' },
  riot: { gear: 'helm', gc: '#2f3338', face: 'shield' },
  sallet: { gear: 'sallet', gc: '#6b6762', face: '' },
  bell: { gear: 'cowl', gc: '#43365f', face: '' }
});
Object.assign(SUITS, {
  apron: { name: 'Foundry leathers', g: 1, armor: 16, env: 10, carry: 2, belt: 1, kg: 5, val: 950 },
  linesman: { name: "Lineman's coat", g: 2, armor: 14, env: 12, carry: 17, belt: 2, kg: 4, val: 2700 },
  riotv: { name: 'County riot gear', g: 2, armor: 29, env: 8, carry: 3, belt: 1, kg: 8, val: 3700 },
  survsuit: { name: 'Survey field suit', g: 3, armor: 13, env: 48, carry: 7, belt: 3, kg: 6, val: 7000 },
  mail: { name: 'Horseshoe mail', g: 3, armor: 51, env: 7, carry: 0, belt: 1, kg: 17, val: 7800 },
  contract: { name: 'Meridian site armor', g: 4, armor: 59, env: 27, carry: 8, belt: 3, kg: 13, val: 16500 }
});
Object.assign(SUITLOOK, {
  apron: { coat: '#4f4038', apron: '#7b4a2c', long: 0 },
  linesman: { coat: '#6a5a36', long: 1, belt: '#c79a4c' },
  riotv: { coat: '#363b42', leg: '#2b2f35', vest: '#23272c', pads: 1, long: 0 },
  survsuit: { coat: '#b0a888', leg: '#9a9276', long: 0, collar: '#6f62a8', vest: '', pads: 1 },
  mail: { coat: '#6d6a66', leg: '#3d3835', vest: '#55514d', pads: 1, long: 1 },
  contract: { coat: '#8a3f33', leg: '#5f2f28', vest: '#2f3034', pads: 1, long: 0, collar: '#d5cdbd' }
});
Object.assign(ART, {
  apron: () =>
    suitArt('#54443a', '#40322b') +
    pa('M26 34h28l6 62H20z', '#7b4a2c') +
    ln('M28 34L22 20M52 34l6-14M24 70h32', '#3a2418', 2),
  linesman: () =>
    suitArt('#6f5f3a', '#54472b', 80, 1) + ln('M18 78h44', '#c79a4c', 5) + ln('M24 40l30 24', '#c79a4c', 4),
  riotv: () => suitArt('#3b4047', '#2a2e34', 80, 2) + pa('M12 28l12-6 2 16-14 4zM68 28l-12-6-2 16 14 4z', '#22262b'),
  survsuit: () =>
    suitArt('#b5ad8d', '#8f876a', 80, 1) + ln('M40 34v74', '#6f62a8', 3) + pa('M46 40h12v9H46z', '#6f62a8'),
  mail: () =>
    suitArt('#6f6b66', '#504c48', 80, 2) +
    [0, 1, 2, 3, 4]
      .map(r => [0, 1, 2, 3].map(c => ln(`M${24 + c * 9} ${44 + r * 12}q4 9 8 0`, '#a39c95', 2.2)).join(''))
      .join(''),
  contract: () =>
    suitArt('#8f4335', '#5f2f28', 80, 2) +
    pa('M22 26h36v8H22z', '#d5cdbd') +
    pa('M24 80h13v24H24zM43 80h13v24H43z', '#33353a'),
  oilhood: () =>
    pa('M12 72C6 34 20 8 42 8S74 34 68 72L56 66C62 44 56 26 42 26S22 44 26 66Z', '#55543c') +
    pa('M27 64C24 44 30 28 42 28S60 44 56 64Q42 74 27 64Z', '#15130f') +
    ln('M20 60C16 34 28 14 42 14', '#ffffff2a', 3),
  hardhat: () =>
    ln('M14 56Q17 73 40 75T68 56', '#3a271a', 2) +
    pa('M13 52C10 26 24 10 41 10S72 26 69 52Z', '#6b6d64') +
    pa('M30 13l7-2-1 41h-8zM52 13l-7-2 1 41h8z', '#c4941c') +
    pa('M13 51h56l7 7q1 4-4 4H10q-5 0-4-4z', '#5c5e56') +
    pa('M28 51h8v11h-9zM54 51h-8v11h9z', '#a87a12') +
    ln('M20 38C22 28 26 21 30 18', '#fff4', 3),
  resp: () =>
    pa('M14 34C14 10 66 10 66 34L62 56Q40 72 18 56Z', '#33373a') +
    pa('M20 24h40q4 14-3 20H23q-7-6-3-20z', GL) +
    ln('M26 40l12-14M36 40l8-10', '#ffffff66', 2) +
    ci(22, 60, 10, '#5f625e') +
    ci(58, 60, 10, '#5f625e') +
    ci(22, 60, 6, '#24282a') +
    ci(58, 60, 6, '#24282a') +
    ci(40, 58, 6, '#4a4e4c'),
  riot: () =>
    pa('M12 46C10 20 26 8 42 8S72 20 70 46L66 54H16Z', '#33383e') +
    pa('M16 40h50l-3 30Q41 78 19 70Z', '#a9c4cc66', 'stroke="#c9dade" stroke-width="1.5"') +
    ln('M24 66l18-24M50 68l8-14', '#ffffff77', 2) +
    ln('M20 32C22 20 30 14 40 14', '#fff5', 3) +
    pa('M14 38h54v5H14z', '#1f2327'),
  sallet: () =>
    pa('M8 58C6 24 24 8 42 8S74 26 70 48L76 66 60 60H18z') +
    pa('M22 38h50v6H22z', '#0d0c0c') +
    ln('M42 9v26', '#ffffff55', 3) +
    [14, 26, 38, 50, 62].map(x => ln(`M${x} 57q4-9 8 0`, '#a39c95', 2.4)).join('') +
    ln('M16 50C18 30 26 18 36 14', '#fff4', 3),
  bell: () =>
    pa('M12 72C8 30 22 6 41 6S74 30 70 72Q41 80 12 72Z', '#4d4560') +
    pa('M20 30h42q3 20-6 28H26q-9-8-6-28z', 'url(#gl)') +
    ln('M27 52l16-20M40 54l12-16', '#ffffff66', 2) +
    ln('M14 66q27 8 54 0', '#b985ea', 2) +
    ci(41, 66, 5, BR_),
  axe: () =>
    pa('M8 33L64 16l2 6L10 39z', WD) +
    pa('M54 4C62 8 72 8 76 5V31C70 27 62 27 57 30z') +
    pa('M72 6l5-1v26l-5-3z', '#cfcac3') +
    ln('M57 8c5 3 10 3 14 2', HI, 1.5),
  whet: () =>
    pa('M4 24L28 10l9 5-24 15z', '#8d9294') +
    pa('M4 24v5l9 6v-5z', '#5a5f61') +
    pa('M13 30L37 15v5L13 35z', '#6d7274') +
    ln('M12 25L28 15.500', '#fff5', 1.5)
});
for (const k of ['oilhood', 'hardhat', 'resp', 'riot', 'sallet', 'bell']) SIZE[k] = [2, 2];
for (const k of ['apron', 'linesman', 'riotv', 'survsuit', 'mail', 'contract']) SIZE[k] = [2, 3];
SIZE.axe = [2, 1];
Object.assign(MATK, {
  axe: 'wood',
  whet: 'sand',
  oilhood: 'oilskin',
  hardhat: 'helmet',
  resp: 'rubber',
  riot: 'helmet',
  sallet: 'helmet',
  bell: 'rubber',
  apron: 'leather',
  linesman: 'oilskin',
  riotv: 'plate',
  survsuit: 'oilskin',
  mail: 'plate',
  contract: 'plate'
});
Object.assign(ITEMS, {
  axe: {
    name: 'Felling axe',
    kg: 1.6,
    val: 260,
    t: 'gear',
    cond: 1,
    d: 'Brings down dead trees for wood. Dulls a little each time.'
  },
  whet: {
    name: 'Whetstone',
    kg: 0.3,
    val: 140,
    t: 'gear',
    cond: 1,
    d: 'Seven uses. Each one puts 15% back on a knife or an axe.'
  }
});
ITEMS.wood.name = 'Wood';
ITEMS.wood.d =
  'From sticks, broken crates and dead trees. For furniture, stoves and stocks. Five pieces fill an empty fire pit.';
ITEMS.knife.d = 'For melee and skinning. At 0% it is useless until you sharpen it.';
for (const [k, b] of [
  ['umech', 'Action'],
  ['ubody', 'Frame'],
  ['uopt', 'Sights'],
  ['uarm', 'Plating'],
  ['ulin', 'Lining'],
  ['uhar', 'Rigging'],
  ['upch', 'Utility']
])
  ITEMS[k].d = `A technician needs these for second and third tier ${b.toLowerCase()} upgrades.`;
RECIPES.push(
  { out: 'whet', n: 1, tool: 0, need: { scrap: 2, chalk: 2 } },
  { out: 'axe', n: 1, tool: 1, need: { scrap: 14, wood: 5 } },
  { out: 'knife', n: 1, tool: 1, need: { scrap: 10, wood: 2 } },
  { out: 'oilhood', n: 1, tool: 1, need: { cloth: 9, oil: 1 } },
  { out: 'apron', n: 1, tool: 1, need: { cloth: 18, scrap: 10 } },
  { out: 'linesman', n: 1, tool: 2, need: { cloth: 30, scrap: 8, uhar: 1 } },
  { out: 'mail', n: 1, tool: 3, need: { scrap: 80, shoe: 2, sk1: 1 } },
  { out: 'survsuit', n: 1, tool: 3, need: { cloth: 40, ulin: 1, roe: 4 } },
  { out: 'sallet', n: 1, tool: 4, need: { scrap: 60, shoe: 3 } },
  { out: 'contract', n: 1, tool: 4, need: { scrap: 90, cloth: 40, sk2: 1, uarm: 2 } }
);
// by how hard-bitten the wearer is
const FWEAR = {
  pick: ['linesman', 'oilhood'],
  lock: ['linesman', 'oilhood'],
  cord: ['riotv', 'riot'],
  surv: ['survsuit', 'resp'],
  whel: ['mail', 'sallet'],
  coll: ['riotv', 'riot'],
  meri: ['contract', 'hardhat'],
  calm: ['survsuit', 'bell']
};

/* ---------- upgrade trees: three branches, three tiers, and past the first tier you choose one of two ---------- */
const TREES_ = {
  gun: [
    [
      'mech',
      'Action',
      'umech',
      [['Polished sear', { mech: 1 }, '+8% fire rate, fewer jams']],
      [
        ['Light bolt', { mech: 1.3 }, '+10% fire rate, fewer jams'],
        ['Matched springs', { rel: 0.045 }, 'Jams much less often']
      ],
      [
        ['Deep magazine', { mag: 0.4 }, 'Holds 40% more rounds'],
        ['Slick feed', { mech: 1, rl: 0.18 }, '+8% fire rate, 18% faster reload']
      ]
    ],
    [
      'body',
      'Frame',
      'ubody',
      [['Lapped seat', { body: 1 }, '+10% damage']],
      [
        ['Heavy chamber', { body: 1.3 }, '+13% damage'],
        ['Baffled muzzle', { qt: 1 }, 'Shots carry less than half as far']
      ],
      [
        ['Proofed frame', { body: 1.6 }, '+16% damage'],
        ['Flared well', { rl: 0.32 }, '32% faster reload']
      ]
    ],
    [
      'opt',
      'Sights',
      'uopt',
      [['Filed sights', { opt: 1 }, '15% tighter, 12% longer']],
      [
        ['Bedded rest', { opt: 1.2 }, '18% tighter, 14% longer'],
        ['Weighted grip', { st: 1 }, 'Moving and hurt arms spoil aim half as much']
      ],
      [
        ['Long glass', { opt: 0.8, rng: 0.25 }, '12% tighter, 35% longer'],
        ['Snap aperture', { crit: 0.07 }, '+7% chance of a head shot']
      ]
    ]
  ],
  suit: [
    [
      'arm',
      'Plating',
      'uarm',
      [['Riveted plates', { arm: 1 }, '+6 armor']],
      [
        ['Lapped plates', { arm: 1.4 }, '+8 armor'],
        ['Quilted backing', { bal: 11 }, '+11% bullet resist']
      ],
      [
        ['Ironworks shell', { arm: 1.8 }, '+11 armor'],
        ['Spiked collar', { cut: 20 }, '+20% creature resist']
      ]
    ],
    [
      'lin',
      'Lining',
      'ulin',
      [['Waxed seams', { lin: 1 }, '+8 snag resist']],
      [
        ['Lead foil', { lin: 1.4 }, '+11 snag resist'],
        ['Cork batting', { silt: 0.12 }, 'Sheds silt as you walk']
      ],
      [
        ['Sealed joints', { lin: 1.8 }, '+14 snag resist'],
        ['Warm lining', { regen: 0.09 }, 'Heals slowly, always']
      ]
    ],
    [
      'har',
      'Rigging',
      'uhar',
      [['Load straps', { har: 1 }, '+5 kg carry']],
      [
        ['Hip frame', { har: 1.4 }, '+7 kg carry'],
        ['Light cut', { speed: 5 }, '+5% speed']
      ],
      [
        ['Drift loop', { slot: 1 }, 'One more belt slot'],
        ['Porter rig', { har: 2 }, '+10 kg carry']
      ]
    ],
    [
      'utl',
      'Utility',
      'upch',
      [['Belt loops', { slot: 1 }, 'One more belt slot']],
      [
        ['Second row', { slot: 1 }, 'One more belt slot'],
        ['Wrapped buckles', { stealth: 9 }, 'Harder to notice']
      ],
      [
        ['Full bandolier', { slot: 2 }, 'Two more belt slots'],
        ['Field pockets', { rows: 2 }, 'Two more rows of pack space']
      ]
    ]
  ],
  hat: [
    [
      'harm',
      'Shell',
      'uarm',
      [['Riveted brow', { harm: 6 }, '+6 head armor']],
      [
        ['Steel skirt', { harm: 9 }, '+9 head armor'],
        ['Cheek plates', { bal: 6 }, '+6% bullet resist']
      ],
      null
    ],
    [
      'henv',
      'Seal',
      'ulin',
      [['Charcoal pads', { henv: 7 }, '+7 snag resist']],
      [
        ['Double filter', { henv: 10 }, '+10 snag resist'],
        ['Hushed fit', { stealth: 8 }, 'Harder to notice']
      ],
      null
    ]
  ]
};
const kindOf = i => (i.gun ? 'gun' : i.suit ? 'suit' : 'hat'),
  UP0 = { gun: ['mech', 'body', 'opt'], suit: ['arm', 'lin', 'har'], hat: [] };
function tally(i) {
  // the numbers every other system reads
  const T = TREES_[kindOf(i)],
    u = Object.fromEntries(UP0[kindOf(i)].map(k => [k, 0]));
  for (const id in i.tree || {}) {
    const [b, t, n] = id.split('.'),
      B = T.find(q => q[0] === b);
    for (const [k, v] of Object.entries(B[2 + +t][n][1])) u[k] = (u[k] || 0) + v;
  }
  i.up = u;
  return i;
}
const treeCost = (i, t) =>
    Math.round(
      (([0, 80, 190, 420][t] + defOf(i).val * [0, 0.06, 0.14, 0.28][t]) *
        (view?.f ? clamp(buyRep(view.f), 0.8, 1.3) : 1)) /
        5
    ) * 5,
  kitsFor = t => t - 1;
function nodeState(i, b, t, n) {
  const own = i.tree || {};
  if (own[`${b}.${t}.${n}`]) return 'own';
  if (t > 1 && own[`${b}.${t}.${1 - n}`]) return 'shut';
  if (t > 1 && !own[`${b}.${t - 1}.0`] && !own[`${b}.${t - 1}.1`]) return 'lock';
  return 'open';
}
function fitNode(i, b, t, n) {
  (i.tree ??= {})[`${b}.${t}.${n}`] = 1;
  tally(i);
}
const magOf = g => Math.round(GUNS[g.k].mag * (1 + (g.up.mag || 0))),
  gunAvg = g => Math.round(PK.reduce((a, p) => a + g.parts[p], 0) / PK.length);
