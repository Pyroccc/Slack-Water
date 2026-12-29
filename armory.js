// Slack Water: twelve more guns, the four grades everything is sorted by, and who carries what.
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
Object.assign(GUNS, {
  pepper: {
    name: 'Ferryman pepperbox',
    cal: '38',
    g: 1,
    dmg: 24,
    rate: 0.2,
    mag: 5,
    spread: 0.075,
    range: 330,
    kg: 0.8,
    val: 340,
    len: 8
  },
  mender: {
    name: 'Mender carbine',
    cal: '9',
    g: 1,
    dmg: 23,
    rate: 0.26,
    mag: 10,
    spread: 0.04,
    range: 520,
    kg: 2.4,
    val: 740,
    len: 20
  },
  rowhouse: {
    name: 'Rowhouse single-shot',
    cal: '30',
    g: 1,
    dmg: 56,
    rate: 0.5,
    mag: 1,
    spread: 0.016,
    range: 640,
    kg: 2.6,
    val: 580,
    len: 25
  },
  heddle: {
    name: 'Heddle machine pistol',
    cal: '9',
    g: 1,
    dmg: 11,
    rate: 0.1,
    mag: 16,
    spread: 0.13,
    range: 290,
    kg: 1.7,
    val: 690,
    auto: 1,
    len: 12
  },
  puddler: {
    name: 'Puddler pump gun',
    cal: '12',
    g: 1,
    dmg: 11,
    pel: 7,
    rate: 1,
    mag: 4,
    spread: 0.16,
    range: 290,
    kg: 3.3,
    val: 720,
    len: 20
  },
  cadet: {
    name: 'Cadet drill rifle',
    cal: '556',
    g: 1,
    dmg: 25,
    rate: 0.3,
    mag: 8,
    spread: 0.03,
    range: 600,
    kg: 3.3,
    val: 780,
    len: 25
  },
  drayman: {
    name: 'Drayman service pistol',
    cal: '38',
    g: 2,
    dmg: 34,
    rate: 0.23,
    mag: 9,
    spread: 0.034,
    range: 480,
    kg: 1.1,
    val: 1350,
    len: 12
  },
  trolley: {
    name: 'Trolley machine pistol',
    cal: '9',
    g: 2,
    dmg: 15,
    rate: 0.066,
    mag: 22,
    spread: 0.11,
    range: 340,
    kg: 1.15,
    val: 1450,
    auto: 1,
    len: 11
  },
  laureate: {
    name: 'Laureate self-loader',
    cal: '30',
    g: 2,
    dmg: 40,
    rate: 0.36,
    mag: 9,
    spread: 0.026,
    range: 610,
    kg: 3.9,
    val: 2100,
    len: 25
  },
  murmur: {
    name: 'Murmur carbine',
    cal: '9',
    g: 3,
    dmg: 24,
    rate: 0.1,
    mag: 28,
    spread: 0.04,
    range: 460,
    kg: 3,
    val: 4300,
    auto: 1,
    len: 23,
    qt: 1
  },
  breaker: {
    name: 'Icebreaker autoloader',
    cal: '12',
    g: 3,
    dmg: 13,
    pel: 9,
    rate: 0.36,
    mag: 8,
    spread: 0.12,
    range: 360,
    kg: 4.1,
    val: 4700,
    len: 23
  },
  poesten: {
    name: 'Poesten marksman rifle',
    cal: '308',
    g: 3,
    dmg: 64,
    rate: 0.5,
    mag: 10,
    spread: 0.013,
    range: 780,
    kg: 4.6,
    val: 5600,
    len: 28
  },
  verdict: {
    name: 'Verdict hand cannon',
    cal: '30',
    g: 4,
    dmg: 82,
    rate: 0.48,
    mag: 7,
    spread: 0.022,
    range: 560,
    kg: 1.19,
    val: 8800,
    len: 15
  },
  gavel: {
    name: 'Gavel drum gun',
    cal: '12',
    g: 4,
    dmg: 13,
    pel: 9,
    rate: 0.23,
    mag: 20,
    spread: 0.14,
    range: 360,
    kg: 6,
    val: 10800,
    auto: 1,
    len: 24
  },
  slackline: {
    name: 'Slackline long rifle',
    cal: '308',
    g: 4,
    dmg: 155,
    rate: 1.4,
    mag: 5,
    spread: 0.004,
    range: 980,
    kg: 6.4,
    val: 11800,
    len: 34
  }
});
Object.assign(SIZE, {
  pepper: [2, 1],
  mender: [4, 1],
  rowhouse: [4, 1],
  heddle: [2, 2],
  puddler: [4, 1],
  cadet: [4, 1],
  drayman: [2, 1],
  trolley: [2, 2],
  laureate: [5, 1],
  murmur: [4, 2],
  breaker: [4, 2],
  poesten: [5, 2],
  verdict: [3, 1],
  gavel: [4, 2],
  slackline: [6, 1]
});
{
  const S2 = 'url(#st2)',
    OL = '#33342d';
  Object.assign(ART, {
    pepper: () =>
      pa('M8 10h30v14H8z', S2) +
      ln('M9 14h28M9 19h28', '#0009', 1.6) +
      ci(8, 12.5, 2, DK) +
      ci(8, 17, 2, DK) +
      ci(8, 21.5, 2, DK) +
      pa('M36 8h16l6 7-1 10H40l-4-3z', BR_) +
      pa('M53 17l9 3c1 7 4 11 3 16H55c0-7-4-10-5-14z', WD) +
      ln('M42 25q1 7 8 5', '#77716c', 2) +
      pa('M52 8l6-3 1 5z') +
      ln('M9 11h28', HI, 1) +
      ln('M41 12h9M42 17h11', '#0006', 1),
    mender: () =>
      pa('M4 15h70v4H4z') +
      pa('M14 20h44v6H14z', WD) +
      pa('M66 12h46l3 5v8H66z') +
      pa('M88 25h9l2 13h-9z', DK) +
      pa('M113 15c14 0 22 5 43 6v13c-18 0-30-7-44-9z', WD) +
      ln('M100 26q3 7 9 1', '#6b6562', 2) +
      ln('M72 16h22', '#0009', 3) +
      ln('M5 16h60', HI, 1) +
      pa('M8 11h3v4H8z') +
      ln('M20 20v6M28 20v6M36 20v6', '#0004', 1),
    rowhouse: () =>
      pa('M4 14h100v5H4z') +
      pa('M40 19h54v6H44z', WD) +
      pa('M98 11h22l5 6-3 9H98z', BR_) +
      pa('M120 14c12 1 20 6 37 6v14c-17 0-28-8-40-9z', WD) +
      ln('M108 26q2 8 10 3', '#6f6863', 2) +
      pa('M114 10l6-4 2 6z') +
      ln('M5 15h92', HI, 1) +
      ln('M52 14v11M84 14v11', '#c9973f', 2) +
      pa('M9 10h3v4H9z'),
    heddle: () =>
      pa('M4 24h18v5H4z') +
      pa('M18 20h50v11H18z', S2) +
      pa('M27 32h22v4H27zM27 58h22v4H27z', BR_) +
      pa('M31 36h14v22H31z', DK) +
      pa('M54 31h12l4 20H58z', WD) +
      ln('M68 22q8 1 8 22', '#77716c', 2.4),
    puddler: () =>
      pa('M4 11h78v5H4z') +
      pa('M8 17h50v5H8z', S2) +
      pa('M36 15h28v11H38z', WD) +
      pa('M80 9h30l4 5v12H82z', '#5a3d30') +
      pa('M114 14c14 1 24 5 42 6v13c-18 0-30-6-43-8z', WD),
    cadet: () =>
      pa('M4 13h76v4H4z') +
      pa('M14 17h84v8H16z', WD) +
      pa('M84 10h30l4 6v9H86z') +
      pa('M116 14c14 0 24 5 40 6v14c-18 0-28-8-42-9z', WD) +
      ln('M24 14v11M56 14v11', BR_, 3),
    drayman: () =>
      pa('M6 10h58l4 3v8H6z') +
      pa('M12 21h46l3 3H14z', S2) +
      pa('M46 22h17l4 15H52z', WD) +
      ln('M50 26l13 1M52 31l13 1', '#0005', 1) +
      ln('M35 24q2 8 11 4', '#5f5a58', 2) +
      ln('M52 11v8M55 11v8M58 11v8M61 11v8') +
      pa('M20 11h16v4H20z', '#c9973f') +
      pa('M64 9l6-2v6z') +
      ln('M7 11h56', HI, 1) +
      ci(57, 32, 2, BR_),
    trolley: () =>
      pa('M4 26h16v5H4z') +
      pa('M16 21h50l5 5v9H18z') +
      ln('M23 25h3M29 25h3M35 25h3', '#0009', 3) +
      pa('M30 35h9l-1 31H28z', S2) +
      ln('M30 43h8M30 51h8M29 59h8') +
      pa('M52 34h12l4 19H56z', DK) +
      ln('M42 36q2 8 10 4', '#5f5a58', 2) +
      ln('M68 24q9 3 8 26', '#77716c', 2.6) +
      ln('M18 22h46', HI, 1) +
      pa('M8 22h3v4H8z'),
    laureate: () =>
      pa('M4 15h90v4H4z') +
      pa('M44 18h58v7H48z', WD) +
      pa('M98 11h40l4 6v9H98z', S2) +
      pa('M112 26h14l1 8h-14z', DK) +
      pa('M140 14c16 1 26 6 56 7v13c-26 0-40-7-58-9z', WD) +
      ln('M128 27q3 8 10 1', '#6b6562', 2) +
      ln('M104 15h20', '#0009', 3) +
      pa('M12 10h3v5h-3zM92 9h5v4h-5z') +
      ln('M5 16h88M100 12h36', HI, 1) +
      ln('M60 18v7M74 18v7', '#c9973f', 1.6),
    murmur: () =>
      pa('M4 27h62v12H4z', '#24272b') +
      ln('M10 28v10M18 28v10M26 28v10M34 28v10M42 28v10M50 28v10M58 28v10', '#0008', 2) +
      pa('M62 24h52l4 6v12H64z', '#363b40') +
      pa('M76 42h11l3 30H77z', S2) +
      ln('M77 50h11M78 58h11') +
      pa('M98 41h12l5 20h-12z', DK) +
      ln('M88 43q3 8 11 4', '#5f5a58', 2) +
      ln('M118 28h30M118 39h22M148 26v28', '#6a6f74', 3.4) +
      pa('M72 18h30v6H72z', DK) +
      ci(76, 21, 2.4, '#7f6fc0') +
      ln('M64 25h48', HI, 1),
    breaker: () =>
      pa('M4 28h74v6H4zM10 35h56v5H10z') +
      pa('M34 33h36v11H36z', OL) +
      ln('M40 35v8M46 35v8M52 35v8M58 35v8M64 35v8', '#0007', 1.5) +
      pa('M74 23h44l4 6v13H76z', '#4a5257') +
      pa('M84 42h16l2 15H87z', S2) +
      pa('M106 41h11l5 18h-11z', DK) +
      pa('M120 26h35v7l-7 12h-9l-19-7z', OL) +
      ln('M88 28h16', '#0009', 3) +
      ln('M5 29h72M76 24h40', HI, 1) +
      pa('M9 23h4v5H9zM78 18h34v4H78z', DK),
    poesten: () =>
      pa('M4 31h78v5H4zM4 29h10v9H4z') +
      pa('M58 28h42v11H58z', WD) +
      ln('M64 32h30', '#0006', 3) +
      pa('M96 25h48l4 6v11H98z') +
      pa('M106 42h15l2 17h-15z', S2) +
      pa('M130 41h11l5 18h-12z', DK) +
      pa('M146 28c14 0 22 3 50 5v18c-24-1-36-8-52-11z', WD) +
      pa('M92 10h56v9H92zM88 8h10v13H88zM142 8h9v13h-9z', DK) +
      pa('M104 19h5v6h-5zM132 19h5v6h-5z') +
      ci(92, 14.5, 4, '#4f7c80') +
      ln('M70 38l-14 26M74 38l6 27', '#77716c', 2.6) +
      ln('M5 32h76M98 26h44', HI, 1),
    verdict: () =>
      pa('M4 9h82v13H4z', '#6b6f73') +
      pa('M10 22h66l3 4H14z', S2) +
      ln('M12 12h44', '#0007', 2) +
      pa('M66 23h22l5 15H73z', '#5c342b') +
      ln('M72 27l16 1M74 31l16 1M75 35l16 1', '#0006', 1.2) +
      ln('M52 26q3 8 14 4', '#4d4a48', 2.4) +
      ln('M72 10v11M76 10v11M80 10v11M84 10v11') +
      pa('M86 8l8-3v8z') +
      pa('M20 10h22v4H20z', '#b985ea') +
      pa('M6 5h4v4H6z') +
      ln('M5 10h80', HI, 1) +
      ci(81, 33, 2.5, BR_),
    gavel: () =>
      pa('M4 27h62v7H4z') +
      ln('M10 27v7M18 27v7M26 27v7M34 27v7', '#0009', 3) +
      pa('M40 25h28v13H40z', '#5c342b') +
      pa('M64 21h54l5 7v14H66z', '#3b3f43') +
      ci(84, 56, 20, S2) +
      ci(84, 56, 13, 'none', 'stroke="#0008" stroke-width="2"') +
      ci(84, 56, 4, '#b985ea') +
      pa('M108 41h11l5 19h-12z', DK) +
      pa('M122 26h34v18l-9 5h-9l-16-10z', '#5c342b') +
      ln('M68 16h36v5M74 16v5', '#8b8580', 3) +
      ln('M66 22h50', HI, 1),
    slackline: () =>
      pa('M4 16h136v4H4zM4 13h15v10H4z') +
      ln('M8 14v8M12 14v8', '#0009', 2) +
      pa('M78 19h72l16-2c18 0 28 5 70 6v12c-30 0-46-7-66-9H84z', '#3b3f3a') +
      pa('M124 12h42v9h-42z', S2) +
      ln('M156 16l7 11', '#8d8781', 3) +
      ci(164, 28, 3) +
      pa('M104 1h58v7h-58zM98-1h11v11H98zM156-1h10v11h-10z', DK) +
      pa('M118 8h5v5h-5zM146 8h5v5h-5z') +
      ci(102, 4.5, 3.5, '#b985ea') +
      ln('M70 21l-18 17M74 21l4 17', '#77716c', 2.5) +
      pa('M128 21h14v10h-14z', DK) +
      ln('M20 17h100', HI, 1)
  });
}

/* ---------- grades, shown the same way everywhere ---------- */
const tierOf = i =>
    !i
      ? 0
      : i.gun || i.part
        ? GUNS[i.k].g
        : i.suit
          ? SUITS[i.k].g
          : i.hat
            ? HATS[i.k].g
            : ITEMS[i.k]?.t === 'gk'
              ? ITEMS[i.k].g
              : 0,
  tierCol = n => (n > 5 ? '#ff5a5a' : n > 4 ? '#ff9a4a' : TIER[n]?.c) || '#ece6d8',
  tierNum = i => {
    const n = tierOf(i);
    return n ? `<em class="tn" style="--t:${tierCol(n)}">${ROMAN[n]}</em>` : '';
  },
  tierTag = i => {
    const n = tierOf(i);
    return n ? `<span class="tg" style="--t:${tierCol(n)}">Tier ${ROMAN[n]}</span>` : '';
  };
['gk1', 'gk2', 'gk3', 'gk4'].forEach((k, n) => {
  ITEMS[k].name = `Gun repair kit ${ROMAN[n + 1]}`;
});

/* ---------- who carries what ---------- */
const ARMS = {
    // light, seasoned, veteran
    pick: [
      ['pepper', 'mender', 'puddler'],
      ['drayman', 'laureate'],
      ['murmur', 'laureate']
    ],
    lock: [['rowhouse', 'mender', 'puddler'], ['laureate'], ['poesten', 'breaker']],
    cord: [
      ['mender', 'kestrel', 'cadet'],
      ['drayman', 'shuttle'],
      ['poesten', 'breaker']
    ],
    surv: [['mender', 'rowhouse', 'cadet'], ['laureate'], ['murmur', 'poesten']],
    whel: [['rowhouse', 'pepper', 'puddler'], ['laureate', 'sexton'], ['breaker']],
    coll: [['pepper', 'kestrel', 'heddle'], ['trolley', 'drayman'], ['murmur']],
    meri: [
      ['mender', 'kestrel', 'cadet'],
      ['trolley', 'shuttle'],
      ['murmur', 'poesten']
    ],
    calm: [['rowhouse', 'pepper', 'heddle'], ['laureate'], ['poesten', 'murmur']],
    under: [['pepper'], ['rowhouse'], ['trolley']]
  },
  TOPS = {
    pick: ['verdict'],
    lock: ['slackline'],
    cord: ['adair', 'gavel'],
    surv: ['slackline'],
    whel: ['flywheel', 'gavel'],
    coll: ['verdict'],
    meri: ['adair', 'verdict'],
    calm: ['slackline']
  };
const armFor = (f, tier) => {
  const L = ARMS[f]?.[tier];
  return L && rnd() < 0.5 ? pick(L) : null;
};
for (const [out, tool, need] of [
  ['laureate', 2, { scrap: 34, wood: 12, gk2: 1, pin: 1 }],
  ['murmur', 3, { scrap: 58, cloth: 10, gk3: 1, pin: 3 }],
  ['breaker', 3, { scrap: 66, wire: 10, gk3: 1, shoe: 1 }],
  ['poesten', 3, { scrap: 64, wood: 12, gk3: 1, uopt: 1 }],
  ['verdict', 4, { scrap: 70, oil: 4, gk4: 1, clapper: 2 }],
  ['gavel', 4, { scrap: 110, oil: 5, gk4: 1, shoe: 3 }],
  ['slackline', 4, { scrap: 100, wood: 16, gk4: 1, clapper: 3 }]
])
  RECIPES.push({ out, n: 1, tool, need });
