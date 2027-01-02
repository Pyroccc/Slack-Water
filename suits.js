// Slack Water: armor in layers, frames that walk for you, and what it costs to keep any of it running.
Object.assign(PROPS, SITEP);

/* ---------- layers: fabric, plate, ceramic. The outermost goes first ---------- */
const LAY = ['Fabric', 'Plate', 'Ceramic'],
  LAYC = ['#b39a72', '#9aa7ad', '#e6ddc8'],
  LAYW = [1, 2.2, 3];
Object.assign(SUITS, {
  quilt: { name: 'Mill quilt jacket', g: 1, armor: 11, env: 4, carry: 6, belt: 1, kg: 3.4, val: 720 },
  turnout: { name: 'Engine house turnout coat', g: 1, armor: 12, env: 13, carry: 3, belt: 1, kg: 4.6, val: 820 },
  steve: { name: "Stevedore's harness", g: 1, armor: 7, env: 3, carry: 12, belt: 2, kg: 3.2, val: 780 },
  slick: { name: "Lock hand's slicker", g: 1, armor: 6, env: 17, carry: 5, belt: 1, kg: 2.8, val: 680 },
  brig: { name: "Boilermaker's brigandine", g: 2, armor: 25, env: 12, carry: 5, belt: 2, kg: 7, val: 3300 },
  ferry: { name: "Ferryman's long oilskin", g: 3, armor: 21, env: 38, carry: 13, belt: 3, kg: 6, val: 6900 },
  kilnv: { name: 'Kiln-tile carrier', g: 3, armor: 47, env: 12, carry: 4, belt: 2, kg: 11, val: 9200 },
  warden: { name: "Warden's ceramic shell", g: 4, armor: 67, env: 18, carry: 5, belt: 2, kg: 17, val: 18800 },
  driftw: { name: 'Driftwalker shell', g: 4, armor: 42, env: 60, carry: 10, belt: 5, kg: 12, val: 17800 },
  exoh: { name: 'Burden hauler frame', g: 5, armor: 74, env: 26, carry: 48, belt: 3, kg: 38, val: 42000 },
  exos: { name: 'Survey strider frame', g: 5, armor: 64, env: 52, carry: 36, belt: 5, kg: 34, val: 46000 },
  pwc: { name: 'Cordon siege armor', g: 6, armor: 94, env: 44, carry: 60, belt: 3, kg: 74, val: 88000 },
  pwm: { name: 'Meridian foundry armor', g: 6, armor: 88, env: 68, carry: 72, belt: 4, kg: 78, val: 96000 }
});
for (const [k, p] of Object.entries({
  coat: [100],
  quilt: [100],
  turnout: [100],
  steve: [100],
  slick: [100],
  apron: [70, 30],
  wax: [100],
  linesman: [100],
  riotv: [45, 55],
  brig: [40, 60],
  survsuit: [100],
  ferry: [100],
  vest: [35, 65],
  mail: [20, 80],
  kilnv: [25, 35, 40],
  dive: [65, 35],
  contract: [25, 40, 35],
  warden: [20, 35, 45],
  driftw: [45, 20, 35],
  exoh: [20, 80],
  exos: [35, 65],
  pwc: [10, 50, 40],
  pwm: [15, 45, 40]
}))
  SUITS[k].p = p;
const layP = i => SUITS[i.k].p || [100],
  overall = i => {
    const P = layP(i);
    return P.reduce((a, v, n) => a + v * i.pl[n], 0) / P.reduce((a, v) => a + v, 0);
  };
function lays(i) {
  if (!i.pl || i.pl.length !== layP(i).length || Math.abs(overall(i) - i.cond) > 0.8)
    i.pl = layP(i).map(() => clamp(i.cond, 0, 100));
  return i.pl;
} // anything that only knows the one number still works
// how much of its armor a suit still gives. Good down to 70%, then it falls away; a wreck is dead weight, and the better the suit the less a wreck of it is worth
function holdK(v, g = 1) {
  const lo = [0.16, 0.16, 0.14, 0.1, 0.07, 0.05, 0.04][g] ?? 0.1;
  return v >= 70
    ? 0.86 + (0.14 * (v - 70)) / 30
    : v >= 35
      ? 0.4 + (0.46 * (v - 35)) / 35
      : lo + (0.4 - lo) * (v / 35) ** 1.6;
}
const armK = i => {
    const L = lays(i),
      P = layP(i);
    let a = 0,
      b = 0;
    L.forEach((v, n) => {
      const w = LAYW[n] * P[n];
      a += w * holdK(v, SUITS[i.k].g);
      b += w;
    });
    return a / b;
  },
  fabK = i => 0.15 + 0.85 * holdK(lays(i)[0], SUITS[i.k].g);
function wearSuit(i, d) {
  const L = [...lays(i)],
    P = layP(i);
  let n = d * 0.085 * (G.f === 'meri' ? 0.67 : 1);
  for (let q = L.length - 1; q >= 0 && n > 0; q--) {
    const rate = q === 2 ? 1.5 : 1,
      can = (L[q] * P[q]) / 100,
      t = Math.min(can, n * rate);
    L[q] = Math.max(0, L[q] - (t / P[q]) * 100);
    n -= t / rate;
    if (L[q] < 0.5 && t > 0 && q && !i['b' + q]) {
      i['b' + q] = 1;
      note(
        `The ${LAY[q].toLowerCase()} in your ${nameOf(i).toLowerCase()} is gone. The ${LAY[q - 1].toLowerCase()} takes it from here.`,
        5
      );
    }
  }
  i.pl = L;
  i.cond = overall(i);
  if (i === G.suit && i.bat > 0) i.bat = Math.max(0, i.bat - d * 0.05);
}
const layBar = (n, v) =>
  `<div><span><i class="lyd" style="background:${LAYC[n]}"></i>${LAY[n]}</span>${bar(v, 100, condC(v))}<small>${Math.round(v)}%</small></div>`;
const poolBars = i => {
  const L = lays(i);
  return `<div class="parts">${L.map((v, n) => layBar(n, v))
    .reverse()
    .join(
      ''
    )}${i.bat !== undefined ? `<div><span><i class="lyd" style="background:#7fd0ff"></i>Battery</span>${bar(i.bat, 100, condC(i.bat))}<small>${Math.round(i.bat)}%</small></div>` : ''}</div>`;
};

/* ---------- kits ---------- */
Object.assign(ITEMS.sk1, { d: 'Mends fabric. Restores 35% of it in any suit up to tier IV.' });
Object.assign(ITEMS.sk2, { d: 'Mends plates. Restores 35% of them in any suit up to tier IV.' });
Object.assign(ITEMS, {
  tuk: {
    name: 'Touch-up kit',
    kg: 0.3,
    val: 140,
    t: 'sk',
    g: 0,
    d: 'Tape, rivets and glue. Brings every layer of a suit back up, but only while it is still 80% or better.'
  },
  ck: {
    name: 'Kiln kit',
    kg: 1.6,
    val: 4800,
    t: 'sk',
    g: 0,
    tier: 4,
    d: 'Fresh tile and a slow glue. Restores half of the ceramic in a suit. Nothing else mends ceramic.'
  },
  xk: {
    name: 'Exosuit kit',
    kg: 3,
    val: 12500,
    t: 'sk',
    g: 0,
    d: 'Bearings, straps and a fitting key. Fits one exosuit to you, or restores half of every layer of one.'
  },
  wk: {
    name: 'Power armor kit',
    kg: 4.5,
    val: 34000,
    t: 'sk',
    g: 0,
    d: 'Seals, servos, and a key nobody will admit to cutting. Fits one suit of power armor to you, or restores half of every layer of one. Nobody sells them: make one with purple tools, or find one on somebody in a suit or in a purple stash.'
  },
  cell: {
    name: 'Frame battery',
    kg: 3,
    val: 950,
    t: 'gear',
    cond: 1,
    d: 'Runs an exosuit or power armor. A smith can charge it again.'
  }
});
Object.assign(DOES, { tuk: ITEMS.tuk.d, ck: ITEMS.ck.d, xk: ITEMS.xk.d, wk: ITEMS.wk.d, cell: ITEMS.cell.d });
Object.assign(SIZE, {
  tuk: [1, 1],
  ck: [2, 1],
  xk: [2, 2],
  wk: [2, 2],
  cell: [1, 2],
  quilt: [2, 3],
  turnout: [2, 3],
  steve: [2, 3],
  slick: [2, 3],
  brig: [2, 3],
  ferry: [2, 3],
  kilnv: [2, 3],
  warden: [2, 3],
  driftw: [2, 3],
  exoh: [3, 4],
  exos: [3, 4],
  pwc: [4, 4],
  pwm: [4, 4]
});
Object.assign(MATK, {
  tuk: 'can',
  ck: 'plate',
  xk: 'tools',
  wk: 'tools',
  cell: 'metal',
  quilt: 'cloth',
  turnout: 'cloth',
  steve: 'leather',
  slick: 'oilskin',
  brig: 'plate',
  ferry: 'oilskin',
  kilnv: 'plate',
  warden: 'plate',
  driftw: 'rubber',
  exoh: 'plate',
  exos: 'plate',
  pwc: 'plate',
  pwm: 'plate'
});
const kbox = (c, t, x) => () =>
  pa('M6 14h68v60H6z', c) +
  pa('M6 14h68v13H6z', '#ffffff22') +
  pa('M30 7h20v8H30z', '#2b2622') +
  ln('M12 34h56', '#0006', 2) +
  x +
  ci(66, 20, 3.5, t);
Object.assign(ART, {
  tuk: () =>
    pa('M5 12h30v22H5z', '#5b6146') +
    pa('M14 7h12v6H14z', '#2b2622') +
    ci(14, 23, 6, '#c9b48a') +
    ci(14, 23, 2.5, '#3a322a') +
    ln('M24 19h8M24 24h8M24 29h6', '#ddd2b8', 1.8),
  ck: () =>
    pa('M4 8h72v26H4z', '#5a463c') +
    [0, 1, 2, 3].map(i => pa(`M${9 + i * 16} 13l7-3 7 3v9l-7 6-7-6z`, i % 2 ? '#efe7d4' : '#d6ccb6')).join('') +
    ln('M4 31h72', '#b985ea', 2),
  xk: kbox(
    '#4a4440',
    '#ff9a4a',
    ci(26, 52, 13, '#7d8488') +
      ci(26, 52, 6, '#26292b') +
      ln('M42 62l22-24', '#b9b4aa', 4) +
      ln('M44 44l16 18', '#ff9a4a', 3)
  ),
  wk: kbox(
    '#3a2a2c',
    '#ff5a5a',
    pa('M16 40h22v26H16z', '#7d8488') +
      ln('M20 46h14M20 53h14M20 60h14', '#26292b', 2) +
      ci(54, 52, 12, '#8f3528') +
      ci(54, 52, 5, '#17100e') +
      ln('M54 40v-6M66 52h5M54 64v5', '#ff5a5a', 3)
  ),
  cell: () =>
    pa('M8 14h24v58H8z', '#33393d') +
    pa('M8 14h24v10H8z', '#4d5559') +
    pa('M13 6h5v8h-5zM22 6h5v8h-5z', BR_) +
    pa('M22 32l-9 17h6l-3 14 11-18h-7l4-13z', '#7fd0ff')
});
const frameArt = (c, c2, big) =>
  `<g transform="translate(${big ? 38 : 20} ${big ? 22 : 18}) scale(${big ? 1.06 : 1})">${suitArt(c, c2, 80, 2)}${big ? pa('M4 16l22-10 4 24-24 10zM76 16L54 6l-4 24 24 10z', c) + pa('M22 36h36v26H22z', c2) + ci(40, 48, 7, '#ff5a5a') + pa('M16 96h20v18H16zM44 96h20v18H44z', c) + pa('M28-14h24v20H28z', c) + pa('M31-6h18v6H31z', '#ffb35c') : ln('M8 26L2 60M72 26l6 34M24 74L18 110M56 74l6 36', '#ff9a4a', 4) + ci(8, 26, 5, '#b9b4aa') + ci(72, 26, 5, '#b9b4aa') + ci(24, 76, 4, '#b9b4aa') + ci(56, 76, 4, '#b9b4aa') + pa('M30 34h20v18H30z', '#2b2f33') + ci(40, 43, 4, '#7fd0ff')}</g>`;
Object.assign(ART, {
  quilt: () => suitArt('#7a5c48', '#5d4536') + [46, 60, 74, 88].map(y => ln(`M20 ${y}h40`, '#0004', 1.6)).join(''),
  turnout: () => suitArt('#3f372a', '#2c261e', 80, 1) + ln('M20 62h40M18 92h44', '#c2a544', 5),
  steve: () => suitArt('#5a4c3a', '#3d3429') + ln('M26 20L54 60M54 20L26 60', '#3a2414', 5) + ci(40, 40, 4, BR_),
  slick: () => suitArt('#8f7836', '#6d5b28', 80, 1) + ln('M40 34v66', '#4a3e1c', 2),
  brig: () =>
    suitArt('#4d4a44', '#38352f', 80, 1) +
    [40, 54, 68].map(y => [26, 38, 50].map(x => ci(x, y, 2.4, BR_)).join('')).join(''),
  ferry: () => suitArt('#33474c', '#26363a', 80, 1) + pa('M20 84h40l4 26H16z', '#33474c'),
  kilnv: () =>
    suitArt('#4a4238', '#36302a', 80, 2) +
    [0, 1, 2, 3]
      .map(i => pa(`M${23 + (i % 2) * 18} ${38 + (i >> 1) * 19}h15v16H${23 + (i % 2) * 18}z`, '#e6ddc8'))
      .join(''),
  warden: () =>
    suitArt('#3b4350', '#2a303a', 80, 2) +
    pa('M22 34h36v14H22zM24 51h32v14H24z', '#ece4d2') +
    pa('M10 26l13-6 2 17-14 4zM70 26l-13-6-2 17 14 4z', '#d6ccb6'),
  driftw: () =>
    suitArt('#4d4560', '#352f45', 80, 1) + pa('M26 36h28v20H26z', '#ddd6ea') + ln('M40 60v48', '#b985ea', 3),
  exoh: () => frameArt('#6d5a3c', '#4b3d29'),
  exos: () => frameArt('#5d6f78', '#3f4c53'),
  pwc: () => frameArt('#5c6150', '#3c4035', 1),
  pwm: () => frameArt('#8a3f33', '#55271f', 1)
});
Object.assign(SUITLOOK, {
  quilt: { coat: '#75583f', leg: '#4d3b30', long: 0 },
  turnout: { coat: '#3f372a', leg: '#2c261e', long: 1, belt: '#c2a544', collar: '#c2a544' },
  steve: { coat: '#6a5a44', leg: '#3a332a', vest: '#4a3422', pads: 1, long: 0 },
  slick: { coat: '#8f7836', leg: '#3a3424', long: 1, collar: '#6d5b28' },
  brig: { coat: '#4a4238', vest: '#3f3b35', long: 0, belt: '#b08a4c' },
  ferry: { coat: '#33474c', long: 1 },
  kilnv: { coat: '#4a4238', vest: '#cfc5b0', pads: 1, long: 0 },
  warden: { coat: '#39414e', leg: '#2b313b', vest: '#dcd3bf', pads: 1, long: 0, collar: '#c9bfa8' },
  driftw: { coat: '#4d4560', leg: '#3a344a', vest: '#b9b0cc', pads: 1, long: 0 },
  exoh: { coat: '#5d4d36', leg: '#3f3529', vest: '#6d5a3c', pads: 1, long: 0, exo: 5, xc: '#c98a3c' },
  exos: { coat: '#4f6068', leg: '#38444a', vest: '#6f828c', pads: 1, long: 0, exo: 5, scope: 1, xc: '#a9b6bc' },
  pwc: { coat: '#565b4a', leg: '#4a4f40', vest: '', long: 0, pack: '', roll: 0, exo: 6, xc: '#656b57', xg: '#ffb35c' },
  pwm: {
    coat: '#84392c',
    leg: '#6d3024',
    vest: '',
    long: 0,
    pack: '',
    roll: 0,
    exo: 6,
    helm: 1,
    xc: '#833c31',
    xg: '#ff6a4a'
  }
});
const GLO = [1.35, 1.25, 1.15],
  STEEL_ = '#a5a39a',
  mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function exoBody(l, Q, H, hu, sw, cr, L) {
  // an open frame worn over clothes, or a shell all the way round
  const A = l.xc,
    D = l.leg,
    T = l.tc;
  if (l.exo < 6) return exoFrame(l, Q, H, hu, sw, cr, L);
  for (const q of [-1, 1]) {
    const s = q * sw * 0.9,
      kf = s * 0.55 + 2 + cr * 5,
      kz = 15 - cr * 4,
      hip = Q(0, q * 5.8, H),
      kn = Q(kf, q * 7.4, kz),
      an = Q(s, q * 7.4, 5);
    tube([hip, kn], [6, 4.8], D, L, 2);
    tube([kn, an], [4.4, 5], D, L, 2.1);
    tube([Q(3.6 + s * 0.2, q * 6.8, H - 3), Q(kf + 2.6, q * 7.4, kz + 4.4)], [4.6, 3.5], A, L, 3.1);
    tube([Q(kf + 2.2, q * 7.5, kz - 2), Q(s + 2.4, q * 7.5, 8), Q(s + 2, q * 7.5, 5.5)], [4, 4.8, 5.5], A, L, 3);
    tube([Q(kf - 5.6, q * 7.6, kz + 5), Q(s - 5.2, q * 7.6, 6)], [1.2, 1.2], STEEL_, L, 1);
    ball(Q(kf + 4.6, q * 7.5, kz + 0.4), 3.9, A, L, 4.2);
    ball(Q(kf + 7.4, q * 7.6, kz + 0.5), 1.7, STEEL_, L, 5);
    tube([Q(s - 4.6, q * 7.4, 3.2), Q(s + 8, q * 8, 2.8)], [4.9, 4.2], '#3a3835', L, 2.4);
    tube([Q(s + 6.6, q * 7.9, 3.1), Q(s + 10, q * 8.1, 2.6)], [3.9, 3.1], A, L, 4);
    tube([Q(1, q * 9.8, H + 3), Q(1.4 + s * 0.25, q * 11, H - 6)], [4.6, 3.6], A, L, 3.6);
    tube([Q(1.8 + s * 0.25, q * 11.8, H - 4.6), Q(1.9 + s * 0.27, q * 11.9, H - 6)], [2.2, 2], T, L, 4.6);
  }
  skin(
    [hoop(Q, 7, 8.8, H - 3), hoop(Q, 7.6, 9.4, H + 3), hoop(Q, 7.8, 9.6, H + 8, hu * 0.5)],
    '#3d3e3b',
    L,
    2,
    1,
    () => {
      for (const u of [0, 3, 6]) crease(Q(8, -9, H + u), Q(8, 9, H + u), 0, '#3d3e3b', L, 0.4, 1.1);
    }
  );
  tube([Q(8.4, 0, H + 1), Q(8.8, 0, H - 6)], [3.6, 2.4], A, L, 4.6);
  skin(
    [
      hoop(Q, 8.4, 10.4, H + 6.5, hu * 0.5),
      hoop(Q, 10.4, 12.8, H + 11, hu * 0.7),
      hoop(Q, 9.8, 13, H + 16.5, hu * 0.95),
      hoop(Q, 6.4, 8.6, H + 21.5, hu)
    ],
    A,
    L,
    3,
    1.05,
    () => {
      crease(Q(10 + hu, 0, H + 20), Q(10 + hu, 0, H + 14.5), 0, A, L, 0.42, 1);
      crease(Q(11, -11, H + 13.4), Q(11, 11, H + 13.4), 3, A, L, 0.4, 1.2);
      crease(Q(11, -11, H + 14.4), Q(11, 11, H + 14.4), 3, A, L, 1.25, 0.6);
      crease(Q(-10, -10, H + 9), Q(-10, 10, H + 9), 2, A, L, 0.45, 1);
    }
  );
  tube([Q(hu * 0.6 + 10.2, -3.8, H + 9.6), Q(hu * 0.6 + 10.2, 3.8, H + 9.6)], [3.2, 3.2], '#1c1d1c', L, 4.8);
  for (const r of [-3.2, 0, 3.2])
    tube([Q(hu * 0.6 + 11.6, r, H + 8.2), Q(hu * 0.6 + 11.6, r, H + 11)], [1, 1], l.xg, GLO, 6);
  /* the pack: a boiler of a thing, two stacks, and the battery you want to hit */
  skin(
    [hoop(Q, 4.6, 8, H + 2, -11.5), hoop(Q, 5.4, 8.8, H + 11, -12), hoop(Q, 3.8, 7.2, H + 20, -11)],
    '#46453f',
    L,
    -2,
    1,
    () => {
      for (const u of [6, 14]) crease(Q(-17, -8, H + u), Q(-17, 8, H + u), 1, '#46453f', L, 0.42, 1.2);
    }
  );
  for (const q of [-1, 1]) {
    tube([Q(-12, q * 5.8, H + 16), Q(-13, q * 6.6, H + 27)], [2.4, 2.1], '#58544c', L, -1.4);
    ball(Q(-13, q * 6.6, H + 27.6), 1.3, '#ff8a3c', GLO, -0.6);
  }
  tube([Q(-17.6, 0, H + 6), Q(-17.6, 0, H + 12.5)], [3.1, 3.1], '#1c1f21', L, -1);
  tube([Q(-19, 0, H + 6.4), Q(-19, 0, H + 12)], [1.7, 1.7], '#7fd0ff', [1.15, 1.25, 1.35], 0);
  for (const q of [-1, 1]) {
    const P = [
      hoop(Q, 5.4, 4.4, H + 22.6, hu, q * 12),
      hoop(Q, 7.8, 6, H + 18.2, hu, q * 14),
      hoop(Q, 7.2, 5, H + 12.2, hu, q * 15.6)
    ];
    skin([hoop(Q, 5.8, 4, H + 14, hu, q * 15.4), hoop(Q, 5.2, 3.6, H + 8.4, hu, q * 16)], D, L, 4.4);
    skin(
      P,
      A,
      L,
      5.2,
      1.08,
      () => {
        const m = P[2].reduce((a, p) => a + p[1], 0) / 12,
          c = P[2].filter(p => p[1] >= m - 0.4).sort((a, b) => a[0] - b[0]);
        for (const [w, k, dz, col] of [
          [2.4, 1, 3.2, T],
          [0.7, 0.4, 5, A],
          [0.7, 0.4, 1.6, A]
        ]) {
          X.strokeStyle = tint(col, L, k);
          X.lineWidth = w;
          X.beginPath();
          c.forEach((p, i) => (i ? X.lineTo(p[0], p[1] - dz) : X.moveTo(p[0], p[1] - dz)));
          X.stroke();
        }
      },
      1
    );
    ball(Q(hu + 6.4, q * 14.6, H + 19), 0.9, STEEL_, L, 7.4);
  }
  skin([hoop(Q, 7, 8.6, H + 19.4, hu), hoop(Q, 6.8, 8, H + 24, hu + 0.4)], D, L, 6);
  if (l.helm) {
    /* foundry helm: round, three lenses, two flues */
    skin(
      [
        hoop(Q, 6.6, 6.4, H + 21.5, hu + 2),
        hoop(Q, 7.9, 7.6, H + 26.4, hu + 1.8),
        hoop(Q, 6.4, 6.2, H + 31.6, hu + 1.4),
        hoop(Q, 2.8, 2.8, H + 34.4, hu + 1.2)
      ],
      A,
      L,
      7,
      1.08,
      () => {
        crease(Q(hu - 5, 0, H + 34), Q(hu + 9, 0, H + 31), 0, A, L, 1.25, 0.7);
      }
    );
    for (const q of [-1, 1]) {
      ball(Q(hu + 8.8, q * 3.3, H + 28.2), 2.7, '#1b1716', L, 10.2);
      ball(Q(hu + 10, q * 3.4, H + 28.2), 1.8, l.xg, GLO, 11.2);
      tube([Q(hu - 1.6, q * 5.6, H + 30), Q(hu - 4, q * 7, H + 36.5)], [2, 1.6], '#58544c', L, 6.6);
      tube(
        [Q(hu + 7, q * 3.4, H + 22), Q(hu + 8, q * 6.6, H + 18.6), Q(hu + 3, q * 8.4, H + 15)],
        [1.5, 1.5, 1.5],
        '#26282a',
        L,
        9
      );
    }
    ball(Q(hu + 9.8, 0, H + 31), 1.2, l.xg, GLO, 11);
    tube([Q(hu + 9.2, 0, H + 24.8), Q(hu + 9, 0, H + 21.8)], [2.6, 2.2], '#8c8578', L, 10.4);
    return;
  }
  skin(
    [
      hoop(Q, 6.4, 5.6, H + 21, hu + 2.6),
      hoop(Q, 7.6, 6.8, H + 25.6, hu + 2),
      hoop(Q, 7, 6.4, H + 30.4, hu + 1.3),
      hoop(Q, 3.6, 3.2, H + 33.6, hu + 0.6)
    ],
    A,
    L,
    7,
    1.08
  ); /* siege helm: a slit, a breather, a painted ridge */
  tube(
    [Q(hu + 7.6, -5.6, H + 27.2), Q(hu + 9.6, 0, H + 27.6), Q(hu + 7.6, 5.6, H + 27.2)],
    [2.3, 2.6, 2.3],
    '#191a18',
    L,
    10
  );
  tube(
    [Q(hu + 8.6, -4.6, H + 27.3), Q(hu + 10.4, 0, H + 27.7), Q(hu + 8.6, 4.6, H + 27.3)],
    [1.05, 1.25, 1.05],
    l.xg,
    GLO,
    11.4
  );
  tube([Q(hu + 9.4, 0, H + 25), Q(hu + 8.8, 0, H + 21)], [2.1, 2.7], '#2b2c2a', L, 10.8);
  tube([Q(hu + 6, 0, H + 32.4), Q(hu + 0.6, 0, H + 34.4), Q(hu - 5, 0, H + 32)], [1.3, 1.6, 1.2], T, L, 9);
  for (const q of [-1, 1]) {
    ball(Q(hu + 6.6, q * 5.4, H + 22.8), 2.1, '#6d6a62', L, 9.4);
    tube([Q(hu + 6, q * 6, H + 22), Q(hu + 5, q * 8.2, H + 18)], [1.3, 1.3], '#26282a', L, 9);
  }
  ball(Q(hu + 3.4, 7.2, H + 30.4), 1.9, '#fff0c0', GLO, 9.6);
  tube([Q(hu - 3.6, -6, H + 29), Q(hu - 5, -6.6, H + 42)], [0.7, 0.5], '#8d8781', L, 6.5);
}
function exoFrame(l, Q, H, hu, sw, cr, L) {
  const A = l.xc,
    S1 = STEEL_,
    haul = !l.scope;
  for (const q of [-1, 1]) {
    const s = q * sw,
      kf = s * 0.55 + 2 + cr * 5,
      kz = 15 - cr * 6,
      hip = Q(-1, q * 7.6, H + 1),
      kn = Q(kf, q * 8.8, kz),
      ft = Q(s - 1, q * 8.4, 3.4);
    tube([hip, kn], [2.1, 1.7], A, L, 2.6);
    tube([kn, ft], [1.7, 2.1], A, L, 2.6);
    tube([Q(-4.6, q * 7.8, H - 2), Q(kf - 3.4, q * 8.8, kz + 2)], [1.05, 1.05], S1, L, 1.6);
    tube([Q(kf - 3.2, q * 8.8, kz - 3), Q(s - 4.2, q * 8.4, 5)], [1.05, 1.05], S1, L, 1.6);
    tube([Q(kf + 2.8, q * 6.2, kz + 3.4), Q(kf + 3.4, q * 6.4, kz - 2.4)], [2.9, 2.3], A, L, 3.4);
    ball(kn, 2.9, '#3a3b3a', L, 3);
    ball(Q(kf, q * 10.4, kz), 1.6, S1, L, 4);
    ball(hip, 3.1, '#3a3b3a', L, 3);
    ball(Q(-1, q * 9.6, H + 1), 1.7, S1, L, 4);
    tube([Q(s - 3, q * 7.4, 1.8), Q(s + 6.6, q * 7.8, 1.7)], [2.9, 2.5], '#3f403d', L, 1.2);
    tube([Q(s + 5, q * 5, 2.2), Q(s + 6, q * 9.6, 2.2)], [1.6, 1.6], A, L, 2.4);
    tube(
      [
        Q(-6, q * 8.8, H + 5),
        Q(-7 + hu * 0.4, q * 9.6, H + 14),
        Q(hu - 3, q * 9.8, H + 21),
        Q(hu + 3, q * 8.6, H + 18.6)
      ],
      [2, 1.9, 2.1, 1.7],
      A,
      L,
      3.2
    );
    ball(Q(hu - 1, q * 11.6, H + 18.4), 3.3, '#3a3b3a', L, 2.8);
    ball(Q(hu - 1, q * 13.6, H + 18.4), 1.8, S1, L, 3.8);
    tube([Q(hu + 4.4, q * 6, H + 18), Q(7.4, q * 3, H + 10)], [1.5, 1.5], '#2c2a27', L, 5.2);
    tube([Q(7.4, q * 3, H + 10), Q(5, q * 7, H + 3)], [1.4, 1.4], '#2c2a27', L, 5.2);
  }
  tube(
    [Q(-6, -7.6, H + 2), Q(5.6, -6.6, H + 1.6), Q(7.4, 0, H + 1.4), Q(5.6, 6.6, H + 1.6), Q(-6, 7.6, H + 2)],
    [1.7, 1.7, 1.7, 1.7, 1.7],
    A,
    L,
    4
  );
  ball(Q(8.4, 0, H + 10), 2.4, '#26292b', L, 5.8);
  ball(Q(9.4, 0, H + 10), 1.4, haul ? '#ffb35c' : '#b9a0ff', GLO, 6.6);
  for (let n = 0; n < 5; n++)
    tube(
      [Q(-8.6 + hu * n * 0.12, -1.7, H + 2 + n * 4.2), Q(-8.6 + hu * n * 0.12, 1.7, H + 2 + n * 4.2)],
      [2.2, 2.2],
      n % 2 ? S1 : '#3a3b3a',
      L,
      -2
    );
  tube([Q(-12.4, -5.6, H + 7.4), Q(-12.4, 5.6, H + 7.4)], [4, 4], '#33373a', L, -3);
  tube([Q(-12.2, -5, H + 14), Q(-12.2, 5, H + 14)], [3, 3], A, L, -3);
  tube([Q(-16, -2.6, H + 7.4), Q(-16, 2.6, H + 7.4)], [1.4, 1.4], '#7fd0ff', [1.1, 1.2, 1.3], -1.6);
  for (const q of [-1, 1])
    tube([Q(-13, q * 5, H + 9), Q(-9, q * 10, H + 5), Q(-3, q * 9.6, H + 1)], [0.9, 0.9, 0.9], '#1f2021', L, 1);
  if (haul) {
    tube([Q(-10, 6, H + 16), Q(-9, 7, H + 34), Q(-1, 7.6, H + 39), Q(8, 7.6, H + 38)], [2, 1.8, 1.6, 1.3], A, L, 1);
    tube([Q(8, 7.6, H + 38), Q(8, 7.6, H + 32)], [0.6, 0.6], '#1f2021', L, 3);
    ball(Q(8, 7.6, H + 31), 1.7, S1, L, 3.4);
    tube([Q(-9, 6.4, H + 20), Q(-3, 7.4, H + 36.4)], [0.9, 0.9], S1, L, 1.4);
    tube([Q(-13, -3.4, H + 18), Q(-13, 3.4, H + 18)], [3, 3], '#5a4a30', L, -2.6);
  } else {
    tube([Q(-10, -5, H + 14), Q(-12, -6, H + 44)], [0.9, 0.6], '#b9b4aa', L, -1);
    tube([Q(-11.6, -8.6, H + 38), Q(-11.6, -3.2, H + 38)], [0.7, 0.7], '#b9b4aa', L, -1);
    tube([Q(-11.4, -7.8, H + 33), Q(-11.4, -4, H + 33)], [0.7, 0.7], '#b9b4aa', L, -1);
    ball(Q(-12, -6, H + 44.6), 1.2, '#ff5a4a', GLO, 0);
    tube([Q(hu - 1, 11, H + 21), Q(hu - 1, 11.4, H + 25)], [1.2, 1.2], S1, L, 4);
    tube([Q(hu - 3.6, 11.4, H + 26.4), Q(hu + 5, 11.4, H + 26.4)], [2.4, 2.6], '#30343a', L, 5);
    ball(Q(hu + 6.4, 11.4, H + 26.4), 1.9, '#b9a0ff', GLO, 6.2);
  }
}
function exoArms(l, Ar, L) {
  // rods along the sleeves, or a gauntlet you could stop a door with
  for (const [s, e, h] of Ar) {
    if (l.exo < 6) {
      tube([s, e, mix3(e, h, 0.8)], [1.7, 1.5, 1.3], l.xc, L, 3.4);
      tube([mix3(s, e, 0.3), mix3(e, h, 0.3)], [0.8, 0.8], STEEL_, L, 4.4);
      ball(e, 2.5, '#3a3b3a', L, 4.2);
      ball(e, 1.3, STEEL_, L, 5.2);
      tube([mix3(e, h, 0.72), mix3(e, h, 0.88)], [2.8, 2.7], '#3a3b3a', L, 4);
      continue;
    }
    tube([mix3(s, e, 0.5), e], [4.2, 3.8], l.leg, L, 2);
    ball(e, 3.9, l.leg, L, 3);
    tube([mix3(e, h, 0.14), mix3(e, h, 0.6), mix3(e, h, 0.86)], [3.9, 4.5, 4], l.xc, L, 4);
    tube([mix3(e, h, 0.3), mix3(e, h, 0.38)], [4.5, 4.6], l.tc, L, 4.6);
    ball(mix3(e, h, 0.98), 3.1, '#2f302e', L, 5);
  }
}
const topSuit = i => (i?.suit && SUITS[i.k].g > 4 ? SUITS[i.k].g : 0),
  ownKit = i => (topSuit(i) > 5 ? 'wk' : 'xk');
function suitFix(i, k) {
  const L = lays(i),
    P = layP(i),
    g = SUITS[i.k].g;
  if (g > 4) return k === ownKit(i) && i.cond < 99.5;
  return k === 'sk1'
    ? L[0] < 99.5
    : k === 'sk2'
      ? P[1] && L[1] < 99.5
      : k === 'ck'
        ? P[2] && L[2] < 99.5
        : k === 'tuk'
          ? i.cond >= 80 && i.cond < 99.5
          : 0;
}
const KITN = {
  sk1: 'Sew the fabric',
  sk2: 'Mend the plates',
  ck: 'Set new ceramic',
  tuk: 'Touch up everything',
  xk: 'Overhaul it',
  wk: 'Overhaul it'
};
const suitBtns = i =>
  ['tuk', 'sk1', 'sk2', 'ck', 'xk', 'wk']
    .filter(k => count(k) && suitFix(i, k))
    .map(k => btn('fix', `${KITN[k]} (${ITEMS[k].name.toLowerCase()})`, i.id, k))
    .join('') +
  (topSuit(i) && !i.fit && G.suit !== i
    ? `<small class="${count(ownKit(i)) ? '' : 'bad'}">Wearing it uses up one ${ITEMS[ownKit(i)].name.toLowerCase()} the first time.</small>`
    : '') +
  (i.bat !== undefined && i.bat < 99 && G.inv.some(q => q.k === 'cell')
    ? btn('cell', 'Swap the battery', '', '', G.suit !== i)
    : '');
{
  const f0 = ACT.fix;
  ACT.fix = (v, k) => {
    const i = find(v);
    if (!i?.suit) return f0(v, k);
    if (!suitFix(i, k) || !take(k)) return;
    const L = [...lays(i)],
      up = (n, a) => {
        L[n] = Math.min(100, L[n] + a);
        i['b' + n] = 0;
      };
    k === 'sk1'
      ? up(0, 35)
      : k === 'sk2'
        ? up(1, 35)
        : k === 'ck'
          ? up(2, 50)
          : L.forEach((_, n) => up(n, k === 'tuk' ? 25 : 50));
    i.pl = L;
    i.cond = overall(i);
    if (i.cond > 99.4) i.cond = 100;
    msg =
      {
        sk1: `Fabric at ${Math.round(L[0])}%.`,
        sk2: `Plates at ${Math.round(L[1])}%.`,
        ck: `Ceramic at ${Math.round(L[2])}%.`
      }[k] || `${nameOf(i)} at ${Math.round(i.cond)}%.`;
    stats();
    foley('tools', 0.8);
    foley('plate', 0.6, 0.25);
  };
}
const techLoss = i => {
  if (i.gun) return 0;
  if (!i.suit) return 100 - i.cond;
  if (topSuit(i)) return 0;
  const L = lays(i),
    P = layP(i),
    T_ = P.reduce((a, b) => a + b, 0);
  return [0, 1].reduce((a, n) => a + (P[n] ? ((100 - L[n]) * P[n]) / T_ : 0), 0);
};
function techSuit(i) {
  if (!i.suit) {
    i.cond = 100;
    return;
  }
  const L = [...lays(i)];
  for (const n of [0, 1])
    if (n < L.length) {
      L[n] = 100;
      i['b' + n] = 0;
    }
  i.pl = L;
  i.cond = overall(i);
  if (L.length < 3) i.cond = 100;
  stats();
}
function suitNeeds(i) {
  const L = lays(i),
    g = topSuit(i),
    s = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  if (g) return s(Math.ceil((100 - Math.min(...L)) / 50), ITEMS[ownKit(i)].name.toLowerCase());
  if (i.cond >= 80) return 'a touch-up kit';
  const c =
    techLoss(i) > 1
      ? `, or about ${money(techCost(i))} at a technician${L[2] < 99 ? ' for all but the ceramic' : ''}`
      : '';
  return (
    [
      L[0] < 99 ? s(Math.ceil((100 - L[0]) / 35), 'sewing kit') : '',
      L[1] < 99 ? s(Math.ceil((100 - L[1]) / 35), 'plate kit') : '',
      L[2] < 99 ? s(Math.ceil((100 - L[2]) / 50), 'kiln kit') : ''
    ]
      .filter(Boolean)
      .join(', ') + c
  );
}
RECIPES.push(
  { out: 'xk', n: 1, tool: 3, need: { scrap: 70, wire: 20, oil: 6, gk3: 1, clapper: 2 } },
  { out: 'wk', n: 1, tool: 4, need: { scrap: 140, wire: 34, oil: 12, gk4: 1, uarm: 1, shoe: 3 } },
  { out: 'tuk', n: 1, tool: 1, need: { cloth: 4, scrap: 4 } },
  { out: 'ck', n: 1, tool: 4, need: { scrap: 44, sk2: 1, clapper: 2, shoe: 2 } },
  { out: 'quilt', n: 1, tool: 1, need: { cloth: 26 } },
  { out: 'steve', n: 1, tool: 1, need: { cloth: 20, scrap: 6 } },
  { out: 'slick', n: 1, tool: 1, need: { cloth: 20, oil: 2 } },
  { out: 'turnout', n: 1, tool: 1, need: { cloth: 28, scrap: 4 } },
  { out: 'brig', n: 1, tool: 2, need: { cloth: 20, scrap: 26, sk1: 1 } },
  { out: 'ferry', n: 1, tool: 3, need: { cloth: 44, oil: 6, ulin: 1 } },
  { out: 'kilnv', n: 1, tool: 3, need: { scrap: 56, cloth: 20, sk2: 1, clapper: 2 } },
  { out: 'warden', n: 1, tool: 4, need: { scrap: 80, cloth: 30, ck: 1, uarm: 2 } },
  { out: 'driftw', n: 1, tool: 4, need: { cloth: 60, ck: 1, ulin: 2, roe: 4 } }
);

/* ---------- buying one, fitting one ---------- */
const STANDS = { 5: ['exoh', 'exos'], 6: ['pwc', 'pwm'] };
const standRows = (f, n) => {
  const kit = n > 5 ? 'wk' : 'xk',
    ok = rankOf(f) > 5,
    has = count(kit);
  return (
    STANDS[n]
      .map(k => {
        const D = SUITS[k],
          p = priceBuy(newSuit(k, 100), f);
        return `<div class="rec" style="border-left:3px solid ${tierCol(n)}"><div class="xart">${art({ k, suit: 1 })}</div><b>${D.name}</b><small>Armor ${D.armor}, snag resist ${D.env}, +${D.carry} kg, ${D.belt} belt slots.</small>${btn('buystand', ok ? (has ? `Buy, ${money(p)}` : `Needs ${n > 5 ? 'a power armor' : 'an exosuit'} kit`) : 'Masters only', k, '', !ok || !has || G.cash < p, 'go')}</div>`;
      })
      .join('') +
    (ok && has && G.cash < priceBuy(newSuit(STANDS[n][0], 100), f)
      ? `<small class="nem">Not enough money.</small>`
      : '')
  );
};
ACT.buystand = k => {
  const f = view.f,
    n = SUITS[k].g,
    i = newSuit(k, 100),
    p = priceBuy(i, f);
  if (rankOf(f) < 6 || !count(n > 5 ? 'wk' : 'xk') || G.cash < p) return;
  G.cash -= p;
  G.inv.push(i);
  stats();
  msg = `${SUITS[k].name} is yours. Wear it from your pack. The first time uses up your kit.`;
  foley('plate', 1);
  foley('coin', 0.8, 0.2);
  buzz(50);
};
{
  const e0 = ACT.equip;
  ACT.equip = (v, s) => {
    const i = find(v),
      g = topSuit(i);
    if (g && !(i.bat > 0)) {
      const c = cells().find(q => q.cond > 1);
      if (!c) {
        msg = 'Its battery is dead. Find or buy a charged one, or have a smith charge this, before you put it on.';
        foley('metal', 0.5);
        return;
      }
      if (!i.fit && !count(ownKit(i))) {
        msg = `It needs ${g > 5 ? 'a power armor' : 'an exosuit'} kit fitted before anyone can wear it.`;
        return;
      }
      const b = i.bat || 0;
      i.bat = c.cond;
      c.cond = Math.round(b);
      foley('seat', 0.8);
    }
    if (g && !i.fit) {
      const k = ownKit(i);
      if (!take(k)) {
        msg = `You need ${g > 5 ? 'a power armor' : 'an exosuit'} kit to fit this to you. Nobody sells them. Make one at a bench with ${g > 5 ? 'tier IV' : 'tier III'} tools, or find one on somebody in a suit or in a purple stash.`;
        return;
      }
      i.fit = 1;
      foley('ratchet', 1);
      foley('seat', 1, 0.5);
      note(`Fitted. The ${ITEMS[k].name.toLowerCase()} is used up.`, 4);
    }
    e0(v, s);
    if (g && G.suit === i && !G.exT) {
      G.exT = 1;
      note(
        'It runs on a battery. Everyone can hear it coming, and when it runs dry you cannot take a step. Carry a spare.',
        8
      );
    }
  };
  const w0 = wearNow;
  wearNow = i => {
    if (topSuit(i) && !i.fit && !count(ownKit(i))) {
      msg = `You need ${topSuit(i) > 5 ? 'a power armor' : 'an exosuit'} kit to fit this to you.`;
      return;
    }
    w0(i);
  };
}
const cells = () => G.inv.filter(i => i.k === 'cell').sort((a, b) => b.cond - a.cond),
  chargeCost = () =>
    Math.round(
      [...cells(), ...(G.suit?.bat !== undefined ? [{ cond: G.suit.bat }] : [])].reduce((a, i) => a + 100 - i.cond, 0) *
        2.6 *
        mk()
    );
const chargeRow = () =>
  cells().length || G.suit?.bat !== undefined
    ? `<div class="rec"><b>Charge everything</b><small>${G.suit?.bat !== undefined ? `Your suit is at ${Math.round(G.suit.bat)}%. ` : ''}${
        cells().length
          ? `Spare batteries: ${cells()
              .map(i => Math.round(i.cond) + '%')
              .join(', ')}.`
          : ''
      }</small>${btn('charge', chargeCost() ? money(chargeCost()) : 'All full', '', '', !chargeCost() || G.cash < chargeCost(), 'go')}</div>`
    : '';
ACT.charge = () => {
  const c = chargeCost();
  if (!c || G.cash < c) return;
  G.cash -= c;
  for (const i of cells()) i.cond = 100;
  if (G.suit?.bat !== undefined) G.suit.bat = 100;
  msg = 'Everything is charged.';
  foley('drift', 0.6);
};
function swapCell() {
  const c = cells().find(i => i.cond > (G.suit?.bat ?? 0) + 1);
  if (!c || G.suit?.bat === undefined)
    return note(
      G.suit?.bat === undefined ? 'You are not wearing anything that takes a battery.' : 'No battery with more in it.'
    );
  timed({
    T: 2.6,
    label: 'Swapping the battery',
    art: { k: 'cell', id: 1, cond: 100 },
    snd: 'metal',
    done() {
      const b = G.suit.bat;
      G.suit.bat = c.cond;
      c.cond = Math.round(b);
      foley('seat', 1);
      if (AC?.state === 'running' && G.vol) layerT(AC.currentTime + 0.1, 90, 0.8, 0.2, 'triangle', 180);
      stats();
    }
  });
}
ACT.cell = () => {
  closePanel();
  swapCell();
};
{
  offerActions.after(t => {
    if (G.suit?.bat < 12 && cells().some(i => i.cond > G.suit.bat + 1))
      t(G.x, G.y, { t: 'cell', l: 'Swap battery' }, G.suit.bat <= 0 ? 60 : -34);
  });
  const u0 = doUse;
  doUse = () => {
    if (interact()?.t === 'cell') return swapCell();
    u0();
  };
}

/* ---------- wearing one ---------- */
const suitMove = () => {
  const g = topSuit(G.suit);
  return !g ? 1 : !(G.suit.bat > 0) ? 0 : g > 5 ? 0.84 : 1.04;
};
function servo(v, big) {
  // motors under oil: low and round, nothing that scrapes
  if (!AC || AC.state !== 'running' || !G.vol || v < 0.02) return;
  const t = AC.currentTime,
    f = big ? 78 : 104;
  layerT(t, f, 0.24, 0.17 * v, 'triangle', f * 1.3);
  layerT(t + 0.02, f * 2, 0.2, 0.045 * v, 'sine', f * 2.4);
  layerT(t + 0.2, f * 1.25, 0.16, 0.1 * v, 'triangle', f * 0.9);
  layerN(t + 0.24, 260, 0.12, (big ? 0.5 : 0.26) * v, 'lowpass');
  if (big) layerT(t + 0.24, 58, 0.2, 0.5 * v, 'sine', 36);
  layerN(t + 0.3, 620, 0.18, 0.05 * v, 'lowpass');
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.lyd{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px}#bat{color:#9fdcff}#bat.mid{color:#f0c25a}#bat.bad{color:#ff7a62;animation:crit .5s infinite alternate}.exo .rec{margin-top:8px;display:grid;grid-template-columns:54px minmax(0,1fr);gap:2px 12px;align-items:center}.exo .rec b{grid-area:1/2;align-self:end}.exo .rec small{grid-area:2/2;align-self:start}.exo .rec button{grid-area:3/1/4/3;margin:6px 0 0;float:none;position:static}.xart{grid-area:1/1/3/2;width:54px;height:64px}.exo .rec .xart svg{width:54px!important;height:64px!important;margin:0!important;position:static!important;transform:none!important}</style>`
);
let svD = 0;
const suitTick = hookable(function suitTick(dt) {
  const i = G.suit,
    g = topSuit(i);
  if (g && !G.in | g) {
    const b = i.bat;
    if (moving > 5) {
      svD += moving * dt;
      if (svD > (g > 5 ? 58 : 66)) {
        svD = 0;
        servo(ownSuit() * (g > 5 ? 1 : 0.85), g > 5);
        if (g > 5) shake = Math.max(shake, 1);
      }
    }
    i.bat = Math.max(
      0,
      b - dt * (moving > 5 ? (g > 5 ? 0.15 : 0.085) : 0.012) * (runOn && moving > 180 ? 1.5 : 1) * mk()
    );
    for (const q of [25, 10])
      if (b > q && i.bat <= q) {
        note(`Battery at ${q}%.${cells().length ? '' : ' You have no spare.'}`, 4);
        if (AC?.state === 'running' && G.vol) layerT(AC.currentTime, 320, 0.5, 0.12, 'triangle', 210);
      }
    if (b > 0 && i.bat <= 0) {
      note(
        cells().some(c => c.cond > 1)
          ? 'The battery is flat. You cannot move until you swap it.'
          : 'The battery is flat. You cannot move. Open your pack and take the suit off.',
        8
      );
      if (AC?.state === 'running' && G.vol) layerT(AC.currentTime, 170, 1.6, 0.24, 'triangle', 34);
      buzz(90);
    }
  }
  for (const e of ents)
    if (e.sx && e.hp > 0) {
      const d = hyp(e.x - G.x, e.y - G.y);
      if (d > 620) continue;
      e.sv = (e.sv || 0) + (e.step - (e.sv0 ?? e.step));
      e.sv0 = e.step;
      if (e.sv > 62) {
        e.sv = 0;
        servo((1 - d / 620) ** 1.4 * 0.75, e.sx > 5);
        if (d > 330) wave(e.x, e.y, '#ffb07a', 0.7);
      }
      if (e.sx > 5 && !G.pwT && d < 520 && isFoe(e) && sees(e.x, e.y)) {
        G.pwT = 1;
        note('Power armor. Ordinary rounds barely mark it. Use hard rounds, hit the battery on its back, or leave.', 7);
      }
    }
});
{
  stepWorld.after(dt => {
    if (running && !G.dead) suitTick(dt);
  });
  updateHud.after(() => {
    const e = $('#bat'),
      b = G.suit?.bat,
      on = b !== undefined;
    if (e.hidden === on) e.hidden = !on;
    if (on) {
      put('#bat', `Battery ${Math.ceil(b)}%`);
      const c = b <= 10 ? 'bad' : b <= 25 ? 'mid' : '';
      if (e.className !== c) e.className = c;
    }
  });
}

/* ---------- people who wear them ---------- */
function suitUp(e) {
  // never early, never near home
  if (
    e.elite ||
    e.rk < 5 ||
    e.role ||
    e.fix ||
    G.day < 7 ||
    G.done < 6 ||
    SCH_() ||
    rnd() > 0.4 ||
    ents.some(o => o.sx && o.hp > 0 && o.f === e.f && hyp(o.x - e.x, o.y - e.y) < 650)
  )
    return e;
  const c = campOf(G.f);
  if (e.f !== G.f && hyp(c.x - e.x, c.y - e.y) < 2100) return e;
  const p = e.rk > 5 && rnd() < 0.42;
  return wearFrame(e, p ? 6 : 5);
}
function wearFrame(e, n) {
  e.sx = n;
  e.suit = n > 5 ? (e.f === 'meri' || rnd() < 0.4 ? 'pwm' : 'pwc') : rnd() < 0.5 ? 'exoh' : 'exos';
  if (n > 5) e.hat = null;
  e.hp = e.max = Math.round(e.max * (n > 5 ? 2.7 : 1.8));
  e.arm = n > 5 ? 84 : Math.max(e.arm, 66);
  e.r = n > 5 ? 15 : 13;
  return e;
}
{
  const m0 = mkMan;
  mkMan = (f, x, y, o = {}) => suitUp(m0(f, x, y, o));
  const c0 = takeCover;
  takeCover = (e, dt, D) => {
    if (e.sx > 5) {
      e.low = 0;
      return null;
    }
    return c0(e, dt, D);
  };
  const b0 = bleedFx;
  bleedFx = (e, d, dead) => {
    if (!e.sx || e.hp < e.max * 0.3) return b0(e, d, dead);
    const a = hitv ? Math.atan2(hitv[1], hitv[0]) + 3.14 : R(0, 6);
    sparks(e.x, e.y, a, 5 + Math.min(9, d * 0.2));
    e.fl = 1;
    if (hyp(e.x - G.x, e.y - G.y) < 600) {
      foley('metal', 0.5);
      sfx('tick', 0.7);
    }
  };
  const h0 = hurt;
  hurt = (e, d, by, ap = 0) => {
    if (e.sx > 5 && by?.x !== undefined && by !== e) {
      const w = Math.atan2(by.y - e.y, by.x - e.x) - e.ang;
      if (Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) > 2) {
        d *= 1.6;
        ap = Math.max(ap, 0.5);
      }
    }
    h0(e, d, by, ap);
  };
  const d0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    d0(e, by);
    const c = corpses.at(-1);
    if (!e.sx || !c || c === last) return;
    c.inv = c.inv.filter(i => !topSuit(i));
    if (rnd() < 0.6) {
      const s = newSuit(e.suit, R(3, 13));
      s.bat = RI(0, 14);
      c.inv.push(s);
    }
    if (rnd() < 0.3) c.inv.push({ k: 'cell', id: uid++, n: 1, cond: RI(10, 70) });
    if (rnd() < KITP) give(e.sx > 5 ? 'wk' : 'xk', 1, c.inv);
    sparks(e.x, e.y, 0, 26, 6.3);
    if (AC?.state === 'running' && G.vol) layerT(AC.currentTime + 0.1, 150, 1.4, 0.22, 'triangle', 30);
  };
  huntTick.after(() => {
    if (G.day < 12) return;
    for (const t of G.tasks)
      if (t.duel && !t.sxd) {
        const e = ents.find(q => q.hunt === t.id && q.solo && q.hp > 0);
        if (e) {
          t.sxd = 1;
          if (rnd() < 0.5) {
            const s = e.solo;
            wearFrame(e, 5);
            e.solo = s;
          }
        }
      }
  });
}
function sparks(x, y, a, n, sp = 1.6) {
  for (let i = 0; i < n; i++) {
    const q = a + R(-sp / 2, sp / 2),
      v = R(50, 230);
    fx.push({ t: 'em', x, y, z: R(22, 46), vx: Math.cos(q) * v, vy: Math.sin(q) * v, l: R(0.12, 0.42) });
  }
}
{
  const h0 = hurtMe;
  hurtMe = (d, l, p, w) => {
    const g = topSuit(G.suit),
      hold = g && G.suit.cond > 22,
      n = drops.length,
      m = scr.length;
    h0(d, l, p, w);
    if (hold && !G.dead) {
      if (drops.length > n) drops.length = n;
      if (scr.length > m) scr.length = m;
      if (d > 2) {
        sparks(G.x, G.y, R(0, 6.3), 7);
        foley('metal', 0.6);
      }
    }
  };
}

/* ---------- places keep their bearings when the map changes ---------- */
{
  startWorld.after(() => {
    const at = id => chests.find(c => c.id === id);
    for (const m of G.marks || []) {
      const c = at(m.id);
      if (c) {
        m.x = c.x;
        m.y = c.y;
      }
    }
    for (const t of G.tasks || [])
      if (t.spot && !t.spot.room) {
        const c = at(t.spot.id);
        if (c) {
          t.spot.x = c.x;
          t.spot.y = c.y;
        }
      }
    if (!G.in) {
      const p = { x: G.x, y: G.y };
      collide(p, 12);
      if (blockedAt(p.x, p.y)) {
        const n = nearNode(p.x, p.y);
        Object.assign(p, node(n.c, n.r));
      }
      G.x = p.x;
      G.y = p.y;
    }
  });
}

/* ---------- in the written tutorial ---------- */
{
  const p0 = TP.play;
  TP.play = () =>
    p0() +
    `<h3>Armor in layers</h3><p>Suits are made of up to three layers. <b>Ceramic</b> takes the hits first and stops the most, then <b>plate</b>, then <b>fabric</b>, which also keeps snags out. Each has its own kit: sewing kits for fabric, plate kits for plate, and <b>Kiln kits</b> for ceramic, which are dear. While a suit is at 80% or better, a cheap <b>touch-up kit</b> brings back every layer at once. Only the better suits have ceramic. Helmets are simpler and have one number.</p><h3>Exosuits and power armor</h3><p>Look under the sheets at the smith. Both take a Master to buy. Suits you take off the dead are wrecks: they protect almost nothing until you repair them. <b>Nobody can wear one without a fitting kit and a charged battery.</b> Nobody sells the kits. An exosuit kit takes tier III tools to make, and a power armor kit takes tier IV.</p><p>They run on <b>batteries</b>. When one is flat you cannot move until you swap it, or take the suit off. A smith charges them. Everyone hears you coming. Later on, some Wardens and Masters wear them too. They throw sparks when you hit them, and bleed once the armor has given out.</p><h3>Elite guards</h3><p>Three in power armor hold every faction base, and five in exosuits hold each outcast camp. They walk the walls, and now and then one goes inside for a while. Nobody is promoted to it and they never go further than that. <b>Until about level 30 most of what you fire glances off</b> and what they fire hits harder. Shoot the battery on the back. They mend when left alone, and a day after one falls the post is filled again.</p><p>Some carry a <b>Millrace minigun</b>, which takes a moment to spin up. Get behind something when you hear it. Now and then one can be taken off a body, but only power armor can lift it.</p>`;
}
