// Slack Water: the engraver. Paint, cloth and small hanging things for people who have earned them. Nothing here makes a number go up.
const FINS = {
  // id: name, metal, wood, icon filter, price, achievement it waits for
  soot: ['Soot', '#2a2827', '#241d19', 'brightness(.62) contrast(1.15)', 4],
  bone: ['Bone', '#cfc3a6', '#8d7a5a', 'sepia(.55) brightness(1.5) saturate(.6)', 6],
  river: ['River green', '#3f5a4c', '#5a4630', 'sepia(1) hue-rotate(75deg) saturate(.9) brightness(.85)', 6],
  oxblood: ['Oxblood', '#6d2622', '#3b2018', 'sepia(1) hue-rotate(-38deg) saturate(2.1) brightness(.72)', 8],
  transit: ['Transit yellow', '#c2922c', '#2d2723', 'sepia(1) saturate(2.6) hue-rotate(4deg) brightness(.95)', 8],
  slate: ['Harbor blue', '#3f5670', '#463a30', 'sepia(1) hue-rotate(168deg) saturate(1.1) brightness(.8)', 8],
  copper: ['Old copper', '#5f9080', '#6b4526', 'sepia(.9) hue-rotate(110deg) saturate(.9) brightness(1.02)', 12],
  hazard: ['Hazard orange', '#c45a1f', '#26221f', 'sepia(1) hue-rotate(-18deg) saturate(3.2) brightness(.86)', 12],
  brassy: [
    'Trolley brass',
    '#c79a45',
    '#5a2f1c',
    'sepia(1) saturate(1.9) hue-rotate(-2deg) brightness(1.18)',
    18,
    'job25'
  ],
  silt: ['Silt-glass', '#8a70c8', '#2b2438', 'sepia(1) hue-rotate(215deg) saturate(1.7) brightness(.95)', 26, 'dr8'],
  white: ['Bleached', '#e6e0d2', '#c9bda4', 'grayscale(.7) brightness(1.85) contrast(.9)', 22, 'day15']
};
const CHARMS = {
  tooth: ['Mudlark tooth', 5],
  tokenc: ['Trolley token', 5],
  dice: ['One die', 6],
  bellc: ['Quiet bell', 6],
  ribbon: ['Red ribbon', 4],
  bolt_: ['Lucky bolt', 4],
  spool: ['Spindle thread', 9],
  drop: ['Silt drop', 14, 'silt'],
  skullc: ['Tiny skull', 12, 'k250']
};
const DYES = {
  // coat, trousers, vest, trim
  ash: ['Ash', '#6a6661', '#4a4744', '#393633', '#8f8a83', 5],
  moss: ['Moss', '#4c5736', '#3a4029', '#2f3524', '#8a8f5c', 5],
  rust: ['Rust', '#83492c', '#4e3325', '#3a2a22', '#c07a44', 7],
  navy: ['Night watch', '#2c3850', '#232a39', '#1c212c', '#7f93b5', 7],
  wine: ['Wine', '#5b2530', '#38222a', '#2a1b20', '#a8646c', 8],
  mustard: ['Mustard', '#a27a2c', '#5a4826', '#40341f', '#dcb258', 8],
  snow: ['Whitewash', '#cdc6b8', '#a59d8f', '#8b8478', '#efe8d8', 12],
  blackout: ['Blackout', '#1f1d1d', '#1a1818', '#141313', '#4a4542', 12],
  teal: ['Drowned teal', '#2d5c5b', '#25413f', '#1d3130', '#79b3a8', 10],
  parade: ['Parade red', '#a3321f', '#2a2624', '#e0d2ae', '#e6bd62', 20, 'vow'],
  violet: ['Drift violet', '#574583', '#352c50', '#2a2340', '#b89af0', 24, 'silt']
};
const SCARVES = {
  own: ['Faction colors', '', 0],
  cream: ['Cream', '#d8cba8', 4],
  coal: ['Coal', '#2b2725', 4],
  blood: ['Bright red', '#b3261c', 6],
  ocean: ['Deep blue', '#28527a', 6],
  signal: ['Signal orange', '#dd6a1c', 8],
  fern: ['Fern', '#4f7a3c', 6],
  gold: ['Gold thread', '#d6a53a', 16, 'rich'],
  dusk: ['Dusk violet', '#8262bf', 16, 'open']
};
const lumH = c => {
    const v = i => parseInt(c.slice(i, i + 2), 16);
    return [v(1), v(3), v(5)];
  },
  hexOf = a =>
    '#' +
    a
      .map(v =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, '0')
      )
      .join(''),
  FMAP = new Map();
const finOf = (c, F) => {
  if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c;
  const key = F[0] + c;
  let r = FMAP.get(key);
  if (r) return r;
  const [a, b, d] = lumH(c),
    L = a * 0.3 + b * 0.59 + d * 0.11,
    wood = a > d * 1.45 && a - d > 28,
    B = lumH(wood ? F[2] : F[1]),
    k = wood ? 0.55 + (L / 82) * 0.5 : 0.42 + (L / 76) * 0.62;
  r = hexOf(B.map(v => v * Math.min(1.5, k)));
  FMAP.set(key, r);
  return r;
};
/* the same shapes, painted: while a finished gun is being drawn every piece of it goes through the pot */
let FINME = null,
  CHME = null;
{
  const p0 = person1;
  person1 = (x, y, a) => {
    const g = a.co ? a.who?.cos : a.me ? a.gi || gun() : a.gi;
    FINME = a.gun && g?.fin ? FINS[g.fin] : null;
    CHME = (a.gun && g?.charm) || null;
    if (a.me) {
      const C = a.co ? a.who?.cos : 0;
      DYME = DYES[C ? C.dye : G?.suit?.dye] || null;
      SCO = C ? C.sc || 'own' : null;
    }
    try {
      p0(x, y, a);
    } finally {
      FINME = CHME = DYME = SCO = null;
    }
  };
  const g0 = gunShape;
  gunShape = (Q, k, L, aim, rec, bob) => {
    const F = FINME;
    let r;
    if (!F) r = g0(Q, k, L, aim, rec, bob);
    else {
      const t0 = tube,
        b0 = ball;
      tube = (p, w, c, ...z) => t0(p, w, finOf(c, F), ...z);
      ball = (p, w, c, ...z) => b0(p, w, finOf(c, F), ...z);
      try {
        r = g0(Q, k, L, aim, rec, bob);
      } finally {
        tube = t0;
        ball = b0;
      }
    }
    if (CHME && r) hangCharm(r[1], CHME, L);
    return r;
  };
}
const charmSw = () => {
  const v = Math.min(1, hyp(G?.vx_ || 0, G?.vy_ || 0) / 160);
  return Math.sin(tick * (3 + v * 5)) * (0.12 + v * 0.5);
};
function hangCharm(p, k, L) {
  const a = charmSw(),
    x0 = p[0],
    y0 = p[1] + 1.4,
    at = d => [x0 + Math.sin(a) * d, y0 + Math.cos(a) * d],
    e = at(7.5),
    C = c => tint(c, L);
  PT.push([
    p[2] + 6,
    () => {
      X.strokeStyle = C('#8f7a58');
      X.lineWidth = 0.55;
      X.beginPath();
      X.moveTo(x0, y0);
      X.lineTo(...e);
      X.stroke();
      X.save();
      X.translate(...e);
      X.rotate(-a);
      charmArt(X, k, C);
      X.restore();
    },
    { z: deep(p)[2] + 3 }
  ]);
}
function charmArt(g, k, C) {
  const f = (c, d) => {
      g.fillStyle = C(c);
      g.fill(new Path2D(d));
    },
    o = (c, w, d) => {
      g.strokeStyle = C(c);
      g.lineWidth = w;
      g.stroke(new Path2D(d));
    };
  if (k === 'tooth') f('#e6dcc0', 'M-1.200 0Q-1.500 3 .6 5Q1.500 2.500 1.200 0z');
  else if (k === 'tokenc') {
    f('#6a4218', 'M0-.2a2.500 2.500 0 1 0 .1 0z');
    f('#d29a48', 'M-.2-.2a2.100 2.100 0 1 0 .1 0z');
    o('#6a4218', 0.6, 'M-1.200 1.200h2M-.2 1.200v2');
  } else if (k === 'dice') {
    f('#e9e2d2', 'M-1.900 0h3.800v3.800h-3.800z');
    f('#2a1c18', 'M-.9.8a.45.45 0 1 0 .1 0zM.9 2.300a.45.45 0 1 0 .1 0zM0 1.500a.45.45 0 1 0 .1 0z');
  } else if (k === 'bellc') {
    f('#c9973f', 'M0 0C-1.800.4-1.500 2.600-2.300 3.700h4.600C1.500 2.600 1.800.4 0 0z');
    f('#5b3a17', 'M0 3.500a.7.7 0 1 0 .1 0z');
  } else if (k === 'ribbon') {
    o('#b32a22', 1.2, 'M0 0Q-2 2.500-1 5.500M0 0Q1.800 2.200 1.700 4.800');
  } else if (k === 'bolt_') {
    f('#8f8d88', 'M-1.700 0h3.400v1.600h-3.400z');
    f('#6d6b67', 'M-.7 1.600h1.400v3.400h-1.400z');
  } else if (k === 'spool') {
    f('#7b5a36', 'M-1.900 0h3.800v.8h-3.800zM-1.900 3.500h3.800v.8h-3.800z');
    f('#d8d2c4', 'M-1.300.8h2.600v2.700h-2.600z');
    o('#d8d2c4', 0.4, 'M1.200 2.500Q3 4 2 6.500');
  } else if (k === 'drop') {
    f('#5f479b', 'M0 0Q2.400 2.800 0 5.200Q-2.400 2.800 0 0z');
    f('#cdb4ff', 'M-.3 1.500Q.5 2.700-.3 3.600Q-1 2.700-.3 1.500z');
  } else {
    f('#e2d9c4', 'M0 0a2.100 2 0 0 0-1.200 3.500v1.200h2.400v-1.200A2.100 2 0 0 0 0 0z');
    f('#251a16', 'M-.8 1.500a.55.55 0 1 0 .1 0zM.8 1.500a.55.55 0 1 0 .1 0z');
  }
}
var DYME = null,
  SCO = null;
function dyeLook(l) {
  const D = DYME;
  if (!D) return {};
  const r = { coat: D[1], leg: D[2], collar: D[4], belt: D[4] };
  if (l.vest) r.vest = D[3];
  if (l.apron) r.apron = D[3];
  if (l.xc) r.xc = l.exo > 5 ? D[1] : D[4];
  return r;
}
function scarfCol(f) {
  return SCARVES[SCO || G?.fe?.sc]?.[1] || f;
}
/* the picture in the pack takes the paint too */
{
  const c0 = cell;
  cell = (i, src, o) => {
    const h = c0(i, src, o);
    if ((i?.fin && FINS[i.fin]) || (i?.dye && DYES[i.dye]))
      return h.replace('class="ci ', `data-fin="${i.fin || 'dy' + i.dye}" class="ci `);
    return h;
  };
  const D = Object.entries(DYES)
    .map(([k, d]) => {
      const [r, g, b] = lumH(d[1]),
        mx = Math.max(r, g, b),
        mn = Math.min(r, g, b),
        s = (mx - mn) / (mx || 1),
        h =
          mx === mn
            ? 0
            : (mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) *
              60;
      return `.ci[data-fin=dy${k}]>:first-child{filter:sepia(${s < 0.12 ? 0.15 : 1}) hue-rotate(${Math.round(h - 38)}deg) saturate(${(0.4 + s * 2.2).toFixed(2)}) brightness(${(0.6 + (mx / 255) * 0.9).toFixed(2)})}`;
    })
    .join('');
  document.head.insertAdjacentHTML(
    'beforeend',
    `<style>${Object.entries(FINS)
      .map(([k, f]) => `.ci[data-fin=${k}]>:first-child{filter:${f[3]}}`)
      .join('')}${D}</style>`
  );
}
/* ---------- the bench ---------- */
const ENG = [246, 104],
  ENGL = {
    pick: '"I do names, mostly. Some weeks I do a lot of names."',
    lock: '"Hold still. No, the gun. You can move."',
    cord: '"Paint keeps the rust off. That is what I tell the captain."',
    surv: '"Every color I have came off something that sank."',
    whel: '"Brass first, then everybody wants brass."',
    coll: '"Bring tokens. Money is just paper that lost an argument."',
    meri: '"A thing looked after looks after you. Also it looks good."',
    calm: '"I ran a bakery. It is the same job, with worse smells."'
  };
{
  spawnStaff.after(() => {
    for (const f of FK) {
      const b = baseOf(f);
      ents.push(
        mkMan(f, b.x + ENG[0], b.y + ENG[1], {
          role: 'engraver',
          hp: 400,
          max: 400,
          arm: 30,
          fix: 1,
          ang: 1.57,
          suit: 'apron'
        })
      );
    }
  });
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'talk' && o.e.role === 'engraver') {
      ENK = 'g0';
      if (!G.guns[0]) ENK = G.guns[1] ? 'g1' : 'suit';
      openPanel({ t: 'engrave', f: o.e.f });
      return;
    }
    u0();
  };
}
{
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const f of FK) {
      const b = baseOf(f),
        x = b.x + 247,
        y = b.y + 131;
      if (!vis(x, y)) continue;
      Q.push([
        x + y + 2,
        7,
        () => {
          const L = lit(x, y + 10),
            Z = 19,
            C = [
              ['#8a2f24', -15, -2],
              ['#c2922c', -10.5, 2.5],
              ['#3f6a5c', -15.5, 4]
            ];
          flatQuad(
            [
              iso(x - 5, y - 5.5, Z + 0.2),
              iso(x + 18, y - 5.5, Z + 0.2),
              iso(x + 18, y + 5.5, Z + 0.2),
              iso(x - 5, y + 5.5, Z + 0.2)
            ],
            '#5a4c40',
            L
          );
          for (const [c, dx, dy] of C) {
            prism(x + dx - 1.6, y + dy - 1.6, 3.2, 3.2, Z, Z + 4.8, '#77736c', L);
            const p = iso(x + dx, y + dy, Z + 5);
            X.fillStyle = tint(c, L);
            X.beginPath();
            X.ellipse(p[0], p[1], 1.9, 1, 0, 0, 7);
            X.fill();
          }
          const g = iso(x - 2, y, Z + 1),
            h = iso(x + 14, y, Z + 1);
          X.lineCap = 'round';
          X.strokeStyle = tint('#514d4a', L);
          X.lineWidth = 2.4;
          X.beginPath();
          X.moveTo(...g);
          X.lineTo(...h);
          X.stroke();
          X.strokeStyle = tint('#6f4527', L);
          X.lineWidth = 3;
          X.beginPath();
          X.moveTo(...g);
          X.lineTo(...iso(x + 3, y, Z + 1));
          X.stroke();
          X.strokeStyle = tint('#b9b0a2', L, 0.5);
          X.lineWidth = 0.7;
          X.beginPath();
          X.moveTo(g[0], g[1] - 0.8);
          X.lineTo(h[0], h[1] - 0.8);
          X.stroke();
        }
      ]);
    }
  });
}
let ENK = 'g0',
  EAN = 0.785;
const enTar = () => (ENK === 'suit' ? G.suit : ENK === 'sc' ? null : G.guns[+ENK[1]]),
  enLists = () =>
    ENK === 'suit'
      ? [['dye', 'Dye', DYES]]
      : ENK === 'sc'
        ? [['sc', 'Scarf', SCARVES]]
        : [
            ['fin', 'Finish', FINS],
            ['charm', 'Hanging from it', CHARMS]
          ],
  enPr = (T, k) => (T === SCARVES ? T[k][2] : T === DYES ? T[k][5] : T === CHARMS ? T[k][1] : T[k][4]),
  enNeed = (T, k) => {
    const v = T[k];
    return T === SCARVES ? v[3] : T === DYES ? v[6] : T === CHARMS ? v[2] : v[5];
  },
  enCur = w => (w === 'sc' ? G.fe.sc || 'own' : enTar()?.[w]);
const enSw = (T, k) =>
  T === FINS
    ? `<i class="ens" style="background:linear-gradient(135deg,${T[k][1]} 58%,${T[k][2]} 58%)"></i>`
    : T === DYES
      ? `<i class="ens" style="background:linear-gradient(135deg,${T[k][1]} 45%,${T[k][3]} 45% 72%,${T[k][4]} 72%)"></i>`
      : T === SCARVES
        ? `<i class="ens" style="background:${T[k][1] || FACTIONS[G.f].col}"></i>`
        : `<canvas class="ens enc" data-c="${k}" width="80" height="80"></canvas>`;
VIEW.engrave = () => {
  const F = feOf(),
    tb = [
      ['g0', G.guns[0] && nameOf(G.guns[0])],
      ['g1', G.guns[1] && nameOf(G.guns[1])],
      ['suit', G.suit && nameOf(G.suit)],
      ['sc', 'Scarf']
    ].filter(q => q[1]);
  if (!tb.some(q => q[0] === ENK)) ENK = tb[0][0];

  return `<div class="enh"><h2>The engraver</h2><p class="fpt">${TOKEN}<b>${F.pts}</b> token${F.pts === 1 ? '' : 's'}</p></div><p class="say">${ENGL[view.f] || ''}</p><div class="enw"><div class="enp"><canvas id="enc" aria-label="How it looks on you. Drag to turn."></canvas><div class="acts enl">${btn('feats', 'Achievements')}</div></div><div class="eno"><div class="entb">${tb.map(([k, n]) => btn('enk', n, k, '', 0, ENK === k ? 'on' : '')).join('')}</div>${enLists()
    .map(
      ([w, t, L]) =>
        `<h3>${t}</h3><div class="eng">${w !== 'sc' ? `<button data-a="ens" data-v="${w}.0" class="${enCur(w) ? '' : 'on'}"><i class="ens enn"></i><b>${w === 'charm' ? 'Nothing' : 'As it came'}</b><small>&nbsp;</small></button>` : ''}${Object.keys(
          L
        )
          .map(k => {
            const own = F.own[w + k] || !enPr(L, k),
              nd = enNeed(L, k),
              lk = !own && nd && !F.got[nd],
              on = enCur(w) === k;
            return `<button data-a="ens" data-v="${w}.${k}" class="${on ? 'on' : ''} ${own ? 'own' : ''}"${lk || (!own && F.pts < enPr(L, k)) ? ' disabled' : ''}>${enSw(L, k)}<b>${L[k][0]}</b><small>${on ? 'Wearing it' : own ? 'Yours' : lk ? `Needs: ${FEATS.find(q => q[0] === nd)[1]}` : TOKEN + enPr(L, k)}</small></button>`;
          })
          .join('')}</div>`
    )
    .join('')}</div></div>`;
};
Object.assign(ACT, {
  enk: v => {
    ENK = v;
    foley('dial', 0.5);
    msg = '';
  },
  feats: () => {
    view = null;
    tab = 'feats';
    msg = '';
  },
  ens: v => {
    const F = feOf(),
      [w, k0] = v.split('.'),
      k = k0 === '0' ? '' : k0,
      L = w === 'fin' ? FINS : w === 'charm' ? CHARMS : w === 'dye' ? DYES : SCARVES,
      T = enTar();
    if (w !== 'sc' && !T) return;
    if (k && !F.own[w + k] && enPr(L, k)) {
      const nd = enNeed(L, k);
      if ((nd && !F.got[nd]) || F.pts < enPr(L, k)) return;
      F.pts -= enPr(L, k);
      F.own[w + k] = 1;
    }
    if (w === 'sc') F.sc = k;
    else if (k) T[w] = k;
    else delete T[w];
    msg = '';
    foley(w === 'fin' ? ('spray' in FOLEY ? 'spray' : 'cloth') : w === 'charm' ? 'metal' : 'cloth', 0.9);
    if (AC?.state === 'running' && G.vol && w === 'fin') {
      const t = AC.currentTime;
      layerN(t, 3400, 0.34, 0.16, 'bandpass', 0.7);
      layerN(t + 0.4, 3100, 0.2, 0.12, 'bandpass', 0.7);
    }
  }
});
function enPaint() {
  const c = $('#enc');
  if (!c?.offsetParent) return;
  const W_ = c.clientWidth,
    H_ = c.clientHeight,
    d = Math.min(3, dpr || 2),
    n = Math.round(W_ * d),
    m = Math.round(H_ * d);
  if (c.width !== n || c.height !== m) {
    c.width = n;
    c.height = m;
  }
  const g = c.getContext('2d'),
    oX = X,
    oM = M0,
    z = Math.min(H_ / 74, W_ / 52) * d;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, n, m);
  X = g;
  M0 = [z, n / 2, m * 0.87];
  upright();
  const gi = ENK === 'g1' ? G.guns[1] : G.guns[0] || G.guns[1];
  try {
    const s = X.createRadialGradient(0, 0, 0, 0, 0, 19);
    s.addColorStop(0, 'rgba(0,0,0,.6)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    X.save();
    X.scale(1, 0.5);
    X.fillStyle = s;
    X.beginPath();
    X.arc(0, 0, 19, 0, 7);
    X.fill();
    X.restore();
    ATTME = gi?.att || null;
    FINME = gi?.fin ? FINS[gi.fin] : null;
    CHME = gi?.charm || null;
    DYME = DYES[G.suit?.dye] || null;
    person(0, 0, {
      f: G.f,
      me: 1,
      look: null,
      ang: EAN,
      step: 0,
      mv: 0,
      seed: 3,
      wound: 0,
      L: [1.32, 1.22, 1.08],
      suit: G.suit?.k,
      hat: G.head?.k,
      gun: gi ? gi.k : 0,
      aim: 0,
      pk: 0
    });
  } finally {
    ATTME = FINME = CHME = DYME = null;
    X = oX;
    M0 = oM;
  }
  for (const q of document.querySelectorAll('.enc'))
    if (!q.dn) {
      q.dn = 1;
      const h = q.getContext('2d');
      h.setTransform(9, 0, 0, 9, 40, 16);
      charmArt(h, q.dataset.c, c => c);
    }
}
{
  let dr = null;
  setInterval(() => {
    if (view?.t === 'engrave' && !$('#panel').hidden) {
      const j = tick;
      tick = performance.now() / 1000;
      try {
        enPaint();
      } catch (e) {
        console.warn(e);
      }
      tick = j;
    }
  }, 50);
  const P = $('#pb');
  P.addEventListener('pointerdown', e => {
    if (e.target.id === 'enc') {
      dr = [e.clientX, e.clientY, EAN];
      e.target.setPointerCapture?.(e.pointerId);
    }
  });
  P.addEventListener('pointermove', e => {
    if (dr) EAN = dr[2] - (typeof ROT !== 'undefined' && ROT ? e.clientY - dr[1] : e.clientX - dr[0]) / 55;
  });
  for (const q of ['pointerup', 'pointercancel'])
    P.addEventListener(q, () => {
      dr = null;
    });
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.enh{display:flex;align-items:center;justify-content:space-between;gap:12px}.enh h2,.enh p{margin:0}.enw{display:flex;gap:16px;align-items:flex-start}.enp{flex:none;width:min(30%,250px);position:sticky;top:0}#enc{display:block;width:100%;aspect-ratio:3/4;max-height:52vh;border-radius:7px;background:radial-gradient(ellipse at 50% 40%,#54483c,#1f1916 74%);touch-action:pan-y;cursor:grab}.eno{flex:1;min-width:0}.eno h3{margin:12px 0 6px}.entb{display:flex;flex-wrap:wrap;gap:6px}.eng{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:7px}.eng button{display:grid;grid-template-columns:34px 1fr;column-gap:8px;align-items:center;text-align:left;padding:7px 8px!important;min-height:52px;border-radius:6px;background:#1f1a17;border:1px solid #3a312b;color:#e6dac5}.eng button b{font-size:14px;line-height:1.1;font-weight:600}.eng button small{grid-column:2;font-size:12.500px;line-height:1.15;color:#bfae93}.eng button.own small{color:#a8c79a}.eng button.on{border-color:#e9b75c;background:#3a2c1b!important;color:#f7e6c4!important;box-shadow:0 0 0 1px #e9b75c}.eng button:disabled{opacity:.55}.ens{grid-row:1/3;width:34px;height:34px;border-radius:50%;box-shadow:inset 0 2px 4px #fff4,inset 0 -4px 6px #0007,0 1px 3px #000a}.enc{border-radius:6px;background:#0f0c0b;box-shadow:none}.enn{background:repeating-linear-gradient(135deg,#6b6259 0 4px,#4c453f 4px 8px)}@media(max-width:560px){.enw{gap:11px}.enp{width:118px}.eng{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}}</style>`
);
