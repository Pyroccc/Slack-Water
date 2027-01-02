// Slack Water: two layers of health. A sound part takes the first knocks and costs you nothing (black to light grey). After that it is injured (black, red, yellow), and that is what you live on.
const SND = '<span class="spw">sound <i class="spc snd" role="img" aria-label="black to light grey"></i></span>',
  INJ = '<span class="spw">injured <i class="spc inj" role="img" aria-label="black, red and yellow"></i></span>';
const LMAX = k => LIMB[k][1],
  isWhite = k => G.limb[k].w > 0,
  soundPc = k => (isWhite(k) ? 1 : clamp(G.limb[k].hp / LMAX(k), 0, 1)); // soundPc: how well a part works
const YHOLD = 60,
  YFADE = 240,
  YFLOOR = 0.5,
  SECOND = 0.7; // yellow holds a minute, then takes four more to fade to half
// how often a hit opens a bleed: seldom on a part that is sound, or injured but showing 90% or better
const BLEED = { odds: 0.5, well: 0.1, from: 90 },
  bleedOdds = k => (isWhite(k) || pcOf(partPc(k)) >= BLEED.from ? BLEED.well : BLEED.odds);
function wearLimb(k, d) {
  const L = G.limb[k],
    m = LMAX(k);
  if (!(d > 0)) return;
  if (L.w > 0) {
    L.w -= d;
    if (L.w < 0.05) {
      L.w = 0;
      L.hp = m;
      L.y = YHOLD;
      turnedYellow(k);
    }
    return;
  } // the blow that empties white stops there
  L.hp = Math.max(0, L.hp - d);
  if (L.hp <= 0 && (k === 'arms' || k === 'legs')) wearLimb('torso', d * 0.35);
}
function turnedYellow(k) {
  if (!running) return;
  foley('tear', 0.5);
  if (!G.yelT) {
    G.yelT = 1;
    note(
      `Your ${LIMB[k][0].toLowerCase()} ${k === 'arms' || k === 'legs' ? 'are' : 'is'} injured. Injuries slow you down: bandage to 70%, then take ibuprofen or antibiotics.`,
      7
    );
  }
}
function mendLimb(k, n) {
  const L = G.limb[k],
    m = LMAX(k);
  if (L.w > 0) L.w = Math.min(m, L.w + n);
  else L.hp = Math.min(m, L.hp + n);
}
const whiten = (k, f) => {
  const L = G.limb[k],
    m = LMAX(k);
  L.w = Math.max(L.w, m * f);
  L.hp = m;
};
function limbTick(dt, heal) {
  const fire = nearPyre();
  for (const k in LIMB) {
    const L = G.limb[k],
      m = LMAX(k);
    if (heal > 0) mendLimb(k, heal * 0.7 * dt);
    if (L.w > 0) continue;
    if (fire) L.y = Math.max(L.y || 0, 5);
    if (L.y > 0) L.y -= dt;
    else if (L.hp > m * YFLOOR) L.hp = Math.max(m * YFLOOR, L.hp - ((m * YFLOOR) / YFADE) * dt);
  }
}
const restLimbs = hookable(function restLimbs(h) {
  for (const k in LIMB) {
    const L = G.limb[k],
      m = LMAX(k);
    mendLimb(k, m * 0.055 * h);
    if (!(L.w > 0)) {
      L.y = YHOLD;
      if (h >= 6 && L.hp >= m * SECOND) whiten(k, 0.5);
    }
  }
}); // a proper night turns a well-dressed wound around
const canFix = (d, q) => {
  const L = G.limb[q],
    m = LMAX(q);
  return d.white ? (L.w > 0 ? L.w < m * d.white - 0.5 : L.hp >= m * SECOND) : !(L.w > 0) && L.hp < m - 0.5;
};
const whyNot = k =>
  ITEMS[k].white
    ? Object.keys(LIMB).some(q => !isWhite(q))
      ? 'Bandage the injury to 70% first. Then this can make it sound.'
      : 'You do not need it.'
    : 'Nothing to patch.';
canUse = k => {
  const d = ITEMS[k];
  if (d.patch || d.patchAll) return G.bleed > 0.1 || Object.keys(LIMB).some(q => canFix(d, q));
  if (d.white) return Object.keys(LIMB).some(q => canFix(d, q));
  return true;
};
{
  const u0 = useMed;
  useMed = (d, k) => {
    if (!(d.patch || d.patchAll || d.white)) return u0(d, k);
    const ks = Object.keys(LIMB)
      .filter(q => canFix(d, q))
      .sort((a, b) => partPc(a) - partPc(b))
      .sort((a, b) => (b === healLimb) - (a === healLimb));
    if (!ks.length && !(G.bleed > 0.1 && !d.white)) {
      msg = whyNot(k);
      return false;
    }
    if (d.white) for (const q of ks) whiten(q, d.white);
    else
      for (const q of d.patchAll ? ks : ks.slice(0, 1)) {
        mendLimb(q, d.patchAll || d.patch);
        G.limb[q].y = YHOLD;
      }
    if (!d.white) G.bleed = Math.max(0, G.bleed - (d.stop || 2.2));
    return true;
  };
}
{
  startWorld.after(() => {
    for (const k in LIMB) {
      const L = G.limb[k],
        m = LMAX(k),
        o = { head: 35, torso: 95, arms: 60, legs: 65 }[k] * (1 + 0.02 * perk('vit'));
      if (!Number.isFinite(L.w)) {
        const v = clamp((L.hp + (L.tr || 0)) / o, 0, 1);
        L.w = v > 0.75 ? m * v : 0;
        L.hp = v > 0.75 ? m : m * v;
      }
      L.tr = 0;
      L.y ??= YHOLD;
      L.w = clamp(L.w, 0, m);
      L.hp = clamp(L.hp || 0, 0, m);
    }
    if (!G.dose) {
      G.dose = 1;
      if (!G.fresh)
        for (const L of [G.inv, G.stash, ...Object.values(G.chest || {})])
          for (const i of L)
            if (i.k === 'aspirin') i.n *= 5;
            else if (i.k === 'antib') i.n *= 4;
    }
    delete G.fresh;
  });
} // packets from older saves become bottles

/* ---------- the figure ---------- */
const mixC = (A, v) => {
  let i = 0;
  while (i < A.length - 2 && v > A[i + 1][0]) i++;
  const [p, a] = A[i],
    [q, b] = A[i + 1],
    t = clamp((v - p) / (q - p), 0, 1);
  return `rgb(${a.map((c, n) => Math.round(c + (b[n] - c) * t)).join()})`;
};
const whiteC = v =>
    mixC(
      [
        [0, [14, 13, 14]],
        [1, [206, 205, 201]]
      ],
      v
    ),
  yellowC = v =>
    mixC(
      [
        [0, [70, 6, 8]],
        [0.3, [190, 34, 26]],
        [0.65, [238, 128, 30]],
        [1, [255, 224, 26]]
      ],
      v
    ),
  partC = k => (isWhite(k) ? whiteC(partPc(k)) : yellowC(partPc(k)));
figure = lab => {
  const id = 'fg' + (figN = (figN + 1) % 999),
    v = G ? clamp((G.ps ?? 100) / 100, 0, 1) : 1,
    y = 1.5 + (1 - v) * 98,
    low = v < 0.25 || ['head', 'torso'].some(k => !isWhite(k) && partPc(k) < 0.3),
    tx = k => (isWhite(k) ? (partPc(k) < 0.35 ? '#a5a39f' : '#dcdad5') : partPc(k) < 0.4 ? '#ff7a62' : '#ffe01a'),
    num = (k, y) => `<text x="57" y="${y}" fill="${tx(k)}">${LIMB[k][0][0]}${pcOf(partPc(k))}</text>`,
    B = Object.keys(FIG)
      .map(
        k =>
          `<path d="${FIG[k]}" fill="${partC(k)}" stroke="${isWhite(k) && partPc(k) < 0.45 ? '#8d867c' : '#0b0909'}" stroke-width="1"/>`
      )
      .join('');
  return `<svg viewBox="0 0 ${lab ? 108 : 60} 104" class="fig${low ? ' low' : ''}" role="img" aria-label="Pain and sanity ${pcOf(v)}%. ${Object.keys(
    LIMB
  )
    .map(k => `${LIMB[k][0]} ${isWhite(k) ? 'sound' : 'injured'} ${pcOf(partPc(k))}`)
    .join(
      ', '
    )}">${v < 0.995 ? `<g opacity=".28">${B}</g><clipPath id="${id}"><rect y="${y.toFixed(1)}" width="60" height="104"/></clipPath><g clip-path="url(#${id})">${B}</g>` : B}${v < 0.995 ? `<clipPath id="${id}b"><path d="${Object.values(FIG).join('')}"/></clipPath><g clip-path="url(#${id}b)"><rect y="${(y - 2.3).toFixed(1)}" width="60" height="4.6" fill="#0b0909"/><rect y="${(y - 1.5).toFixed(1)}" width="60" height="3" fill="#fff"/></g>` : ''}${lab ? `<g font-family="Barlow,sans-serif" font-weight="700" font-size="17.5" stroke="#0b0909" stroke-width="2.4" paint-order="stroke">${num('head', 18)}${num('torso', 44)}${num('arms', 70)}${num('legs', 96)}</g>` : ''}</svg>`;
};
const limbRow = k => {
  const L = G.limb[k],
    m = LMAX(k),
    y = clamp((L.hp / m) * 100, 0, 100),
    w = clamp((L.w / m) * 100, 0, 100);
  return `<div><span>${LIMB[k][0]}</span><i class="lb2"><i class="bar"><b style="width:${w}%;background:${whiteC(Math.max(0.35, w / 100))}"></b></i><i class="bar"><b style="width:${y}%;background:${yellowC(y / 100)}"></b></i></i><small>${isWhite(k) ? 'Sound' : 'Injured'} ${pcOf(partPc(k))}%</small></div>`;
};

/* ---------- a bad knock on the head ---------- */
let concT = 0,
  concV = 0;
const CONC = document.createElement('div');
CONC.id = 'conc';
document.body.append(CONC);
function concTick(dt) {
  const bad = G && !G.dead && !isWhite('head') && partPc('head') <= 0.15;
  if (!bad) {
    concT = 1.5;
    concV = Math.max(0, concV - dt * 1.5);
  } else {
    concT -= dt;
    if (concT <= 0) {
      concT = R(7, 11);
      if (AC?.state === 'running' && G.vol) {
        const t = AC.currentTime;
        layerT(t, 5200, 4.2, 0.05, 'sine', 5100);
        layerT(t, 6830, 3.4, 0.025, 'sine', 6800);
        layerN(t, 260, 1.6, 0.16, 'lowpass');
      }
      concTick.p = 0;
    }
    concTick.p = (concTick.p ?? 9) + dt;
    const p = concTick.p;
    concV = (p < 0.7 ? p / 0.7 : p < 1.1 ? 1 : p < 3.2 ? 1 - (p - 1.1) / 2.1 : 0) * (SET.flash ? 0.82 : 0.4) + 0.06;
  }
  const o = concV > 0.01 ? concV.toFixed(2) : '0';
  if (CONC._o !== o) {
    CONC._o = o;
    CONC.style.opacity = o;
  }
}
