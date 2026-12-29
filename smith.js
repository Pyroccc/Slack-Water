// Slack Water: the smith. Every tier of gun and armor on show, the rank each one takes, a repair you can hear, and selling the lot.
const SMRANK = [0, 0, 2, 4, 5, 6, 6],
  gradeOf = i =>
    i.gun
      ? GUNS[i.k].g
      : i.suit
        ? SUITS[i.k].g
        : i.hat
          ? HATS[i.k].g
          : { gk1: 1, gk2: 2, gk3: 3, gk4: 4, sk1: 1, sk2: 3, tuk: 1, ck: 4, cell: 4, xk: 5 }[i.k] || 0;
Object.assign(ITEMS.upch, { d: 'A technician needs these for second and third tier utility upgrades.' });
MATK.upch = 'leather';

/* ---------- what they have, for 24 hours at a time ---------- */
function smithStock(f) {
  G.smith ??= {};
  const s = G.smith[f];
  if (s && clockMin() - s.at < 1440) return s.L;
  const L = [],
    g = n => [...new Set([...FGUNS[f], ...ARMS[f].flat(), ...TOPS[f]])].filter(k => GUNS[k].g === n),
    any = n => Object.keys(GUNS).filter(k => GUNS[k].g === n && !GUNS[k].nodrop),
    some = (A, n) => [...A].sort(() => rnd() - 0.5).slice(0, n),
    top = (A, B, n) => {
      const a = some(A, n);
      return a.concat(
        some(
          B.filter(k => !a.includes(k)),
          n - a.length
        )
      );
    };
  for (const [n, c] of [
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 1]
  ])
    for (const k of top(g(n), any(n), c)) L.push(newGun(k, 70, 92));
  const [fs, fh] = FWEAR[f];
  for (const [T, F_, mk] of [
    [SUITS, fs, newSuit],
    [HATS, fh, newHat]
  ])
    for (const n of [1, 2, 3, 4]) {
      const K = Object.keys(T).filter(k => T[k].g === n);
      if (K.length) L.push(mk(T[F_].g === n ? F_ : pick(K), R(70, 92)));
    }
  for (const [k, n] of [
    ['gk1', 2],
    ['gk2', 2],
    ['gk3', 1],
    ['gk4', 1],
    ['sk1', 2],
    ['sk2', 1],
    ['tuk', 3],
    ['ck', 1],
    ['cell', 2],
    ['bk', 1]
  ])
    L.push({ k, n, lot: 1 });
  for (const k of some(['umech', 'ubody', 'uopt', 'uarm', 'ulin', 'uhar', 'upch'], 3)) L.push({ k, n: 1, lot: 1 });
  G.smith[f] = { at: clockMin(), L };
  return L;
}
{
  const s0 = stockOf;
  stockOf = f => (view?.smith ? smithStock(f) : s0(f));
}
const restIn = f => {
  stockOf(f);
  const m = Math.max(1, 1440 - (clockMin() - (view?.smith ? G.smith[f].at : stockAt(f))));
  return m >= 1440
    ? '24 h'
    : m >= 60
      ? `${Math.floor(m / 60)} h${Math.floor(m % 60) ? ` ${Math.floor(m % 60)} min` : ''}`
      : `${Math.ceil(m)} min`;
};

/* ---------- their counter ---------- */
const COVERED = {
  5: [
    'Exosuits',
    'Tier V',
    '#ff9a4a',
    'A driven frame under armor plate. Heavy, loud, and very hard to stop.',
    'An exosuit kit. Hold one to buy, and it is used up fitting the suit to you'
  ],
  6: [
    'Power armor',
    'Tier VI',
    '#ff5a5a',
    'Sealed plate, and a motor in every joint. The people inside do not hurry.',
    'A power armor kit, and nobody sells those. It is used up fitting the suit to you'
  ]
};
const shroudArt = n =>
  `<svg viewBox="0 0 80 104" class="art" aria-hidden="true"><path d="${n > 5 ? 'M20 100L15 44Q17 28 30 24Q31 8 40 8Q49 8 50 24Q63 28 65 44L60 100Z' : 'M24 100L20 46Q22 30 32 26Q33 11 40 11Q47 11 48 26Q58 30 60 46L56 100Z'}" fill="#5d5648" stroke="#17100e" stroke-width="2"/><path d="M31 28Q28 60 31 98M41 14Q43 60 40 99M51 28Q54 62 50 98M23 48Q30 54 26 96" fill="none" stroke="#3a352b" stroke-width="2.500"/><path d="M35 14Q31 50 35 96M46 24Q49 60 45 97" fill="none" stroke="#8b8270" stroke-width="1.500"/><path d="M17 60Q40 70 63 60" fill="none" stroke="#b99b62" stroke-width="3"/></svg>`;
VIEW.smith = () => {
  const m = (view.mode ??= 'buy'),
    f = view.f;
  view.smith = 1;
  return (
    `<div class="ph">${emblem(f, 'emb side')}<h2>Smith</h2></div><p class="sum">${money(G.cash)}<span>${RANKS[rankOf(f)]} with ${FACTIONS[f].name}</span></p><div class="seg">${[
      ['buy', 'Guns and armor'],
      ['exo', 'Covered stands'],
      ['sell', 'Sell']
    ]
      .map(([k, n]) => btn('mode', n, k, '', 0, m === k ? 'on' : ''))
      .join('')}</div>` +
    (m === 'exo'
      ? `<div class="exos">${[5, 6]
          .map(n => {
            const [a, t, c, d, k] = COVERED[n];
            return `<div class="exo" style="--t:${c}">${shroudArt(n)}<div><h3>${a} <span class="tg" style="--t:${c}">${t}</span></h3><p>${d}</p><p><b>Rank:</b> <span class="${rankOf(f) > 5 ? 'ok' : 'bad'}">Master with them</span><br><b>Needs:</b> ${k}.</p>${standRows(f, n)}</div></div>`;
          })
          .join('')}</div>${chargeRow()}`
      : VIEW.trade())
  );
};
{
  offerActions.after(tryIt => {
    if (G.in) return;
    for (const f of FK) {
      const b = SMITH[f];
      if (Math.abs(b.x + b.w / 2 - G.x) > 200 || Math.abs(b.y + b.h / 2 - G.y) > 200 || hostileAt(f)) continue;
      tryIt(b.x + b.at.exo[0], b.y + b.at.exo[1], { t: 'shroud', f: holdOf(f), l: 'Covered stands' }, 14);
    }
  });
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'shroud') {
      openPanel({ t: 'smith', f: o.f, role: 'smith', mode: 'exo', smith: 1 });
      foley('cloth', 0.6);
      return;
    }
    u0();
  };
}

/* ---------- sell everything but the things that keep you alive ---------- */
const gunCals = () => new Set(G.guns.filter(Boolean).map(g => GUNS[g.k].cal)),
  offCal = i => {
    const c = ITEMS[i.k]?.t === 'ammo' && ITEMS[i.k].cal,
      L = gunCals();
    return !!c && L.size > 0 && !L.has(c);
  },
  bestSound = () =>
    G.inv.filter(i => ITEMS[i.k]?.t === 'sound').sort((a, b) => (ITEMS[b.k].val || 0) - (ITEMS[a.k].val || 0))[0];
const mostList = () => {
    const jobs = new Set(G.tasks.filter(t => t.t === 'fetch').map(t => t.k)),
      blade = bestKnife()?.id;
    return G.inv.filter(
      i =>
        !i.keep &&
        i.k !== 'plate' &&
        !['quest', 'tool', 'gk', 'sk', 'bk', 'gear'].includes(ITEMS[i.k]?.t) &&
        !(ITEMS[i.k]?.t === 'sound' && (i === bestSound() || G.belt?.includes(i))) &&
        KIND(i) !== 'med' &&
        (KIND(i) !== 'ammo' || offCal(i)) &&
        i.id !== blade &&
        !(jobs.has(i.k) && !i.id)
    );
  },
  mostSum = L => L.reduce((a, i) => a + priceSell(i, view.f) * (i.id ? 1 : i.n), 0);
const mostBtn = () => {
  const L = mostList();
  return view.ask
    ? `<span class="ask">Sell ${L.length} thing${L.length > 1 ? 's' : ''} for ${money(mostSum(L))}?</span>${btn('sellm', 'Yes, sell', '', '', 0, 'go')}${btn('sellno', 'No')}`
    : btn('sellm', L.length ? 'Sell all but essentials' : 'Only essentials left', '', '', !L.length);
};
const SGRP = i => {
  const t = ITEMS[i.k]?.t,
    k = KIND(i);
  return i.keep
    ? 'marked Keep'
    : k === 'ammo'
      ? offCal(i)
        ? 'ammo for other guns'
        : 'ammo'
      : t === 'food'
        ? 'food'
        : k === 'med'
          ? 'meds'
          : i.id && i.id === bestKnife()?.id
            ? 'best knife'
            : isBlade(i.k)
              ? 'spare knives'
              : ['gk', 'sk', 'bk'].includes(t)
                ? 'repair kits'
                : t === 'quest' || (jobNeeds(i.k) && !i.id) || i.k === 'plate'
                  ? 'job items'
                  : t === 'sound'
                    ? 'sounder'
                    : t === 'tool' || t === 'gear'
                      ? 'tools and gear'
                      : i.gun
                        ? 'guns'
                        : i.part || t === 'up'
                          ? 'gun parts'
                          : i.suit || i.hat
                            ? 'armor'
                            : i.pack
                              ? 'packs'
                              : i.hide
                                ? 'hides'
                                : i.drift
                                  ? 'drift'
                                  : t === 'trophy' || t === 'rare'
                                    ? 'trophies and trinkets'
                                    : 'materials';
};
const sellNote = () => {
  const L = new Set(mostList()),
    sum = f => {
      const o = {};
      for (const i of G.inv)
        if (L.has(i) === f) {
          const g = SGRP(i);
          o[g] = (o[g] || 0) + (i.id ? 1 : i.n || 1);
        }
      return (
        Object.entries(o)
          .map(([g, n]) => (g === 'best knife' || g === 'sounder' ? g : `${g} <i>${n}</i>`))
          .join(', ') || 'nothing'
      );
    };
  return `<div class="sln"><p><b class="kp">Keeps</b> ${sum(false)}</p><p><b class="slx">Sells</b> ${sum(true)}${L.size ? ` <em>${money(mostSum([...L]))}</em>` : ''}</p></div>`;
}; // counted from what is in the pack right now
ACT.sellno = () => {
  view.ask = 0;
};
ACT.sellm = () => {
  const f = view.f,
    L = mostList();
  if (!L.length) return;
  if (!view.ask) {
    view.ask = 1;
    msg = '';
    return;
  }
  const und = { inv: G.inv.map(i => [i, { ...i }]), cash: G.cash, rep: { ...G.rep } },
    c0 = G.cash;
  G.cash += mostSum(L);
  for (const i of L) {
    if (i.drift) {
      rep(f, 2);
      if (!G.sold && f === G.f) {
        G.sold = 1;
        msg2 = ' ' + leadOf(f) + ' wants to talk: see Tasks.';
      }
    }
    rm(i);
    if (i.tin) give('tin');
  }
  stats();
  view.und = und;
  view.ask = 0;
  sel = null;
  msg = `Sold ${L.length} things for ${money(G.cash - c0)}.${msg2}`;
  msg2 = '';
  foley('coin', 1);
  foley('tear', 0.4, 0.15);
  foley('coin', 0.7, 0.3);
};
for (const k of ['mode', 'sell', 'sellj', 'sel', 'drop', 'strip']) {
  const a0 = ACT[k];
  ACT[k] = (...a) => {
    if (view) view.ask = 0;
    return a0(...a);
  };
}

/* ---------- a repair you can hear: ratchet, hammer, then the piece closing up ---------- */
Object.assign(FOLEY, {
  coin: (t, v) => {
    for (let i = 0; i < 5; i++) strike(t + i * R(0.035, 0.06), R(3100, 4600), 0.16, 0.06 * v, [1, 1.52, 2.6]);
    layerN(t, 4200, 0.03, 0.16 * v);
  },
  ratchet: (t, v) => {
    let d = 0;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 6; i++) {
        layerN(t + d, 3300 + i * 90, 0.014, 0.34 * v, 'bandpass', 5);
        strike(t + d, 1900 + i * 45, 0.035, 0.035 * v, [1, 2.7]);
        d += 0.034 - i * 0.0016;
      }
      d += 0.07;
    }
  },
  hammer: (t, v) => {
    strike(t, R(840, 870), 0.5, 0.15 * v, [1, 2.71, 5.15]);
    layerN(t, 2300, 0.022, 0.4 * v);
    layerT(t, 165, 0.07, 0.34 * v, 'triangle', 88);
    layerN(t, 420, 0.06, 0.22 * v, 'lowpass');
  },
  seat: (t, v) => {
    layerN(t, 1300, 0.035, 0.5 * v, 'bandpass', 1.3);
    layerT(t, 190, 0.06, 0.3 * v, 'triangle', 96);
    layerN(t + 0.11, 1700, 0.03, 0.55 * v, 'bandpass', 1.4);
    layerT(t + 0.11, 118, 0.13, 0.6 * v, 'triangle', 52);
    layerN(t + 0.115, 480, 0.1, 0.45 * v, 'lowpass');
    strike(t + 0.115, 1240, 0.55, 0.05 * v, [1, 2.4]);
  }, // home, with a little ring left over
  buckle: (t, v) => {
    layerN(t, 900, 0.17, 0.34 * v, 'bandpass', 1.1);
    layerT(t + 0.05, 140, 0.1, 0.07 * v, 'sawtooth', 112);
    strike(t + 0.2, 1650, 0.12, 0.09 * v, [1, 2.5]);
    layerN(t + 0.2, 2600, 0.025, 0.34 * v);
    layerT(t + 0.29, 130, 0.11, 0.5 * v, 'triangle', 60);
    layerN(t + 0.29, 460, 0.09, 0.42 * v, 'lowpass');
  }
});
function repairSound(i) {
  foley('ratchet', 0.9);
  for (const [d, v] of [
    [0.56, 0.75],
    [0.76, 0.85],
    [0.98, 1]
  ])
    foley('hammer', v, d);
  foley(i.gun ? 'seat' : i.hat ? 'helmet' : 'buckle', i.hat ? 0.9 : 1, 1.26);
}
{
  const t0 = ACT.techfix;
  ACT.techfix = v => {
    const i = find(v),
      c = G.cash;
    t0(v);
    if (i && G.cash < c) {
      repairSound(i);
      buzz(25);
    }
  };
}

/* ---------- what stands in the shop ---------- */
{
  const F = (x, y, w, h, L) => ({
    b: (a, b, p, q, z0, z1, c) => prism(x + a, y + b, p, q, z0, z1, c, L),
    s: (a0, a1, z0, z1, c, k = 1) =>
      flatQuad(
        [
          iso(x + a0, y + h + 0.4, z0),
          iso(x + a1, y + h + 0.4, z0),
          iso(x + a1, y + h + 0.4, z1),
          iso(x + a0, y + h + 0.4, z1)
        ],
        c,
        L,
        k
      ),
    l: (c, lw, P, k = 1) => {
      X.strokeStyle = tint(c, L, k);
      X.lineWidth = lw;
      X.lineCap = X.lineJoin = 'round';
      X.beginPath();
      P.forEach((p, i) => {
        const q = iso(x + p[0], y + p[1], p[2]);
        i && !p[3] ? X.lineTo(...q) : X.moveTo(...q);
      });
      X.stroke();
    }
  });
  Object.assign(PROPS, {
    grack(x, y, w, h, s, L) {
      const q = F(x, y, w, h, L),
        e = h + 1.2;
      q.b(0, 0, w, h, 6, 52, '#4a3626');
      q.b(-1, -1, w + 2, h + 2, 52, 54, '#7d5a3c');
      for (const [r, z] of [12, 26, 40].entries()) {
        q.s(2, w - 2, z - 5, z - 3.5, '#7d5a3c', 1.2);
        const c = tierCol(r + 1),
          a = 7 + r * 3,
          b = w - 8 - r * 2;
        q.l('#17100e', 5, [
          [a, e, z + 2],
          [b, e, z + 2]
        ]);
        q.l(
          '#8d9294',
          2,
          [
            [a, e, z + 2.5],
            [a + (b - a) * 0.62, e, z + 2.5]
          ],
          1.1
        );
        q.l(
          '#7a4f31',
          3.6,
          [
            [a + (b - a) * 0.62, e, z + 2],
            [b, e, z]
          ],
          1.1
        );
        q.l('#5a6164', 2.6, [
          [a + (b - a) * 0.55, e, z + 1],
          [a + (b - a) * 0.55 - 1, e, z - 3]
        ]);
        q.s(w - 7, w - 4, z - 5.4, z - 3, c, 1.3);
      }
    },
    astand(x, y, w, h, s, L) {
      const q = F(x, y, w, h, L),
        m = w / 2,
        c = [
          ['#6b5a3e', '#8a7550'],
          ['#4f5a4a', '#6f7c66'],
          ['#4c5a68', '#70808f']
        ][s.v];
      q.b(2, 2, w - 4, h - 4, 0, 3, '#4b3324');
      q.l('#4b3324', 3, [
        [m, m, 3],
        [m, m, 20]
      ]);
      q.l(c[0], 15, [
        [m, m, 25],
        [m, m, 35]
      ]);
      q.l(c[1], 6, [
        [m - 5, m + 5, 37],
        [m + 5, m - 5, 37]
      ]);
      q.l('#23201e', 1.2, [
        [m, m + 2, 22],
        [m, m + 2, 37]
      ]);
      q.l('#23201e', 2, [
        [m - 5, m + 5, 26],
        [m + 5, m - 4, 26]
      ]);
      q.l('#8d9294', 9, [
        [m, m, 45],
        [m, m, 46]
      ]);
      q.l('#c4c9c6', 2, [
        [m - 1, m, 48],
        [m, m - 1, 49]
      ]);
      q.b(m - 3, h - 2, 6, 1, 1, 3, tierCol(s.v + 1));
    },
    shroud(x, y, w, h, s, L) {
      const q = F(x, y, w, h, L),
        big = s.v > 5,
        H_ = big ? 66 : 58,
        k = big ? 1 : 0.86,
        p = iso(x + w / 2, y + h / 2),
        Y = z => p[1] - (iso(0, 0, 0)[1] - iso(0, 0, z)[1]),
        P = (a, z) => [p[0] + a * k, Y(z)];
      q.b(0, 0, w, h, 0, 5, '#3a3633');
      q.b(1, 1, w - 2, h - 2, 5, 6, COVERED[s.v][2]);
      const O = [
          [-15, 4],
          [-17, 24],
          [-16, 40],
          [-8, 47],
          [-6, H_ - 5],
          [0, H_],
          [6, H_ - 5],
          [8, 47],
          [16, 40],
          [17, 24],
          [15, 4]
        ],
        g = X.createLinearGradient(p[0] - 17, 0, p[0] + 17, 0);
      g.addColorStop(0, tint('#8b8270', L, 1.1));
      g.addColorStop(0.45, tint('#6d6554', L));
      g.addColorStop(1, tint('#3d382e', L));
      X.fillStyle = g;
      X.beginPath();
      O.forEach(([a, z], i) => (i ? X.lineTo(...P(a, z)) : X.moveTo(...P(a, z))));
      X.quadraticCurveTo(...P(0, -3), ...P(-15, 4));
      X.fill();
      X.strokeStyle = tint('#2a261f', L);
      X.lineWidth = 1;
      X.stroke();
      X.lineWidth = 1.5;
      X.strokeStyle = tint('#474134', L);
      for (const a of [-10, -3, 4, 11]) {
        X.beginPath();
        X.moveTo(...P(a * 0.55, 46));
        X.quadraticCurveTo(...P(a * 1.35, 26), ...P(a, 3));
        X.stroke();
      }
      X.strokeStyle = tint('#b99b62', L);
      X.lineWidth = 2;
      X.beginPath();
      X.moveTo(...P(-17, 26));
      X.quadraticCurveTo(...P(0, 19), ...P(17, 26));
      X.stroke();
    }
  });
}
