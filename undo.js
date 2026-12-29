// Slack Water: taking a thing apart the way you would by hand. The slot stays put; only the thing comes to pieces, each along its own seams.
const SEAMS = {
  // clip shapes in percent of the picture, and where each piece goes: [shape, dx, dy, turn, when]
  gun: [
    ['0 0,31% 0,29% 100%,0 100%', -0.2, 0.02, -5, 0.3],
    ['31% 0,58% 0,58% 52%,30% 52%', 0, -0.07, 0, 0.46],
    ['30% 52%,58% 52%,58% 100%,29% 100%', -0.02, 0.26, 7, 0],
    ['58% 0,100% 0,100% 100%,58% 100%', 0.2, -0.02, 2, 0.16]
  ],
  tall: [
    ['0 0,100% 0,100% 40%,0 40%', 0.02, -0.2, 2, 0.16],
    ['0 40%,55% 40%,55% 70%,0 70%', -0.02, 0, 0, 0.46],
    ['55% 40%,100% 40%,100% 70%,55% 70%', 0.22, 0.06, 8, 0],
    ['0 70%,100% 70%,100% 100%,0 100%', -0.02, 0.2, -4, 0.3]
  ],
  coat: [
    ['0 0,40% 0,36% 42%,0 48%', -0.2, -0.08, -9, 0],
    ['60% 0,100% 0,100% 48%,64% 42%', 0.2, -0.08, 9, 0.1],
    ['40% 0,60% 0,64% 42%,68% 62%,32% 62%,36% 42%', 0, -0.16, 0, 0.26],
    ['0 48%,36% 42%,32% 62%,50% 62%,50% 100%,0 100%', -0.1, 0.13, -4, 0.38],
    ['50% 62%,68% 62%,64% 42%,100% 48%,100% 100%,50% 100%', 0.1, 0.13, 4, 0.44]
  ],
  hat: [
    ['0 0,100% 0,100% 46%,70% 52%,30% 52%,0 46%', 0, -0.2, -3, 0],
    ['0 46%,30% 52%,70% 52%,100% 46%,100% 100%,0 100%', 0, 0.14, 2, 0.2]
  ],
  ammo: [
    ['0 0,100% 0,100% 44%,0 44%', 0, -0.2, 3, 0.05],
    ['0 44%,100% 44%,100% 100%,0 100%', 0, 0.1, -2, 0.2]
  ],
  soft: [
    ['0 0,56% 0,47% 30%,57% 58%,45% 100%,0 100%', -0.13, 0.03, -6, 0],
    ['56% 0,100% 0,100% 100%,45% 100%,57% 58%,47% 30%', 0.13, 0.03, 6, 0.08]
  ]
};
const seamOf = (i, w, h) =>
  i.gun
    ? w >= h
      ? 'gun'
      : 'tall'
    : i.suit || i.pack
      ? 'coat'
      : i.hat
        ? 'hat'
        : ITEMS[i.k]?.t === 'ammo'
          ? 'ammo'
          : 'soft';
shatter = function (c, wait, slide = 0) {
  const { x, y, w, h } = c.at,
    P = $('#panel'),
    pic = c.e.querySelector('svg.art,.art,svg,img'),
    k = seamOf(c.i, w, h),
    L = SEAMS[k],
    hard = k === 'gun' || k === 'tall',
    T = k === 'soft' ? 640 : 900;
  if (!pic) return;
  const a = c.e.getBoundingClientRect(),
    b = pic.getBoundingClientRect(),
    box = document.createElement('div');
  box.className = 'apb';
  box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const flat = !(a.width > a.height !== w > h && Math.abs(w - h) > 2),
    kx = a.width ? w / a.width : 1,
    R0 =
      flat && a.width
        ? { l: (b.left - a.left) * kx, t: (b.top - a.top) * kx, w: b.width * kx, h: b.height * kx }
        : { l: 0, t: 0, w, h },
    S_ = Math.min(Math.max(w, h), 130);
  for (const [shape, dx, dy, tn, at] of L) {
    const d = pic.cloneNode(true);
    d.style.cssText = `position:absolute;left:${R0.l}px;top:${R0.t}px;width:${R0.w}px;height:${R0.h}px;margin:0;overflow:hidden;clip-path:polygon(${shape});filter:drop-shadow(0 2px 2px #0009)`;
    box.append(d);
    const s = 0.06 + at * 0.42,
      mid = `translate(${dx * S_}px,${dy * S_}px) rotate(${tn}deg)`;
    d.animate(
      [
        { transform: 'none', opacity: 1, offset: 0 },
        { transform: 'none', opacity: 1, offset: s, easing: 'cubic-bezier(.25,.9,.3,1)' },
        {
          transform: `translate(${dx * S_ * 0.22}px,${dy * S_ * 0.22}px)`,
          opacity: 1,
          offset: s + 0.07,
          easing: 'cubic-bezier(.3,.7,.25,1)'
        },
        { transform: mid, opacity: 1, offset: Math.min(0.7, s + 0.3) },
        { transform: mid, opacity: 1, offset: 0.76, easing: 'ease-in' },
        {
          transform: `translate(${dx * S_ * 1.1}px,${dy * S_ * 1.1 + 5}px) rotate(${tn * 1.2}deg) scale(.9)`,
          opacity: 0,
          offset: 1
        }
      ],
      { duration: T, delay: wait, fill: 'both' }
    );
  }
  const bit = (px, py, vx, vy, st, dl) => {
    const d = document.createElement('i');
    d.style.cssText = `position:absolute;left:${px}px;top:${py}px;${st}`;
    box.append(d);
    d.animate(
      [
        { transform: 'none', opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.08 },
        { transform: `translate(${vx * 0.55}px,${vy}px) rotate(200deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
        { transform: `translate(${vx}px,${18 + Math.abs(vy)}px) rotate(420deg)`, opacity: 0, offset: 1 }
      ],
      { duration: 560, delay: wait + dl, fill: 'both' }
    );
  };
  if (hard)
    for (let j = 0; j < 4; j++)
      bit(
        w * (0.3 + j * 0.12),
        h * 0.5,
        R(-22, 22),
        R(-20, -9),
        'width:4px;height:4px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8d2c4,#6b655c 60%,#2a2724)',
        60 + j * 95
      ); // the pins come out first
  else if (k === 'ammo')
    for (let j = 0; j < 12; j++)
      bit(
        w * R(0.4, 0.6),
        h * 0.46,
        R(-9, 9),
        R(-3, 2),
        `width:${R(1.5, 2.6)}px;height:${R(1.5, 2.6)}px;background:${j % 3 ? '#2b2a28' : '#6d675c'}`,
        140 + j * 16
      );
  else if (k === 'coat')
    for (let j = 0; j < 3; j++)
      bit(
        w * (0.32 + j * 0.18),
        h * 0.38,
        R(-14, 14),
        R(-9, -3),
        'width:7px;height:4px;border:1px solid #a59c88;border-radius:1px',
        40 + j * 90
      );
  else
    for (let j = 0; j < 5; j++)
      bit(
        w * R(0.4, 0.6),
        h * R(0.3, 0.7),
        R(-10, 10),
        R(-5, 0),
        'width:5px;height:1px;background:#a89f8c',
        60 + j * 40
      );
  P.append(box);
  if (Math.abs(slide) > 1)
    box.animate([{ transform: 'none' }, { transform: `translateY(${slide}px)` }], {
      duration: 300,
      delay: 120,
      easing: EASE,
      fill: 'forwards'
    });
  setTimeout(() => box.remove(), T + wait + 80);
};
/* ---------- drift you have not sealed: it feels its way out of the pack ---------- */
const FILA = Array.from({ length: 13 }, (_, i) => ({
  a: i * 2.399,
  s: 0.7 + ((i * 37) % 10) / 14,
  p: i * 1.93,
  l: 0.75 + ((i * 53) % 10) / 18
}));
function leakFx(back) {
  const k = Math.min(1, 0.62 + leakN * 0.13),
    t = calm ? 3 : tick,
    c = iso(G.x, G.y, stance ? 24 : 34),
    n = [6, 9, 13][LV];
  X.save();
  if (back) {
    X.globalCompositeOperation = 'multiply';
    const q = iso(G.x, G.y),
      g = X.createRadialGradient(q[0], q[1], 2, q[0], q[1], 46);
    g.addColorStop(0, `rgba(22,34,58,${0.5 * k})`);
    g.addColorStop(1, 'rgba(22,34,58,0)');
    X.fillStyle = g;
    X.beginPath();
    X.ellipse(q[0], q[1], 46, 23, 0, 0, 7);
    X.fill();
    X.globalCompositeOperation = 'source-over';
    shineAt(c[0], c[1], 40 + Math.sin(t * 1.7) * 4, '#5aa4d8', 0.34 * k);
  }
  X.lineCap = 'round';
  for (let i = back ? 0 : 1; i < n; i += 2) {
    const f = FILA[i],
      u = (t * 0.34 * f.s + f.p) % 1,
      a = f.a + Math.sin(t * 0.5 + f.p) * 0.35,
      reach = (16 + 34 * u) * f.l,
      env = Math.sin(u * 3.1416),
      P = [];
    for (let j = 0; j <= 7; j++) {
      const v = j / 7,
        r = 7 + reach * v,
        w = a + Math.sin(v * 4.2 - t * 2.1 * f.s + f.p) * 0.5 * v;
      P.push([c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r * 0.92 - v * v * 13 * u]);
    }
    for (let j = 0; j < 7; j++) {
      const v = j / 7,
        fade = env * (1 - v) * k;
      X.globalCompositeOperation = 'source-over';
      X.strokeStyle = `rgba(9,14,26,${fade * 0.75})`;
      X.lineWidth = 5.5 * (1 - v) + 0.8;
      X.beginPath();
      X.moveTo(...P[j]);
      X.lineTo(...P[j + 1]);
      X.stroke();
      X.globalCompositeOperation = 'lighter';
      X.strokeStyle = `rgba(${(120 + v * 80) | 0},${(196 + v * 30) | 0},255,${fade * 0.8})`;
      X.lineWidth = 1.5 * (1 - v) + 0.35;
      X.beginPath();
      X.moveTo(...P[j]);
      X.lineTo(...P[j + 1]);
      X.stroke();
    }
    if (env > 0.3) shineAt(P[7][0], P[7][1], 3.4, '#bfe6ff', env * k * 0.8);
  }
  X.restore();
}
/* ---------- leaders who want something ended ---------- */
const VNEED = 10,
  VDAYS = 3,
  vNow = () => G.day * 1440 + nowMin(),
  purged = f => (G.purge?.[f] || []).filter(t => t > vNow() - VDAYS * 1440).length;
const vowFoes = f => [
    ...OUT,
    ...FK.filter(o => o !== f && o !== G.f && relOf(f, o) < 0 && relOf(G.f, o) <= 0 && stands(o))
  ],
  vowName = f => theFac(f),
  vowPay = () => 700 + Math.min(1700, Math.round(((G.lvl || 1) * 55) / 50) * 50);
const VSAY = {
  raw: 'They ride hogs through our gardens and hang what they catch.',
  under: 'They took two of ours below. Neither of them came up asking for help.'
};
function vowBox(f) {
  if (hostile(f)) return '';
  if ((G.lvl || 1) < 10) return `<h3>Bigger work</h3><p>"Come back when people have heard of you." ${F_LV(10)}</p>`;
  const V = G.vow,
    D = (G.vdone ??= {}),
    h = '<h3>Bigger work</h3>';
  if (V && V.f === f)
    return (
      h +
      (V.n >= VNEED
        ? `<p class="say">"Word got here before you did. ${cap_(vowName(V.foe))} will be a long time putting that place back together. This is yours, and so is a chair at this table."</p>${btn('vowpay', `Take ${money(vowPay())}`, f, '', 0, 'go')}`
        : `<p>Break ${vowName(V.foe)}: <b>${V.n} of ${VNEED}</b> put down at their ${isOut(V.foe) ? 'den' : 'base'}. ${VNEED - V.n} to go.</p>${btn('vowpin', 'Point the way', V.foe)}${btn('vowoff', 'Give it up', f)}`)
    );
  const did = vowFoes(f).find(o => purged(o) >= VNEED && !(D[f + o] > vNow() - 7 * 1440));
  if (did)
    return (
      h +
      `<p class="say">"You walked into ${vowName(did)}'s place and walked out again. I was going to ask somebody to do that. Seems I owe you instead."</p>${btn('vowgift', `Take ${money(vowPay())}`, f, did, 0, 'go')}`
    );
  if (V) return h + `<p>"You already promised ${leadOf(V.f)} something. Finish one war before you start mine."</p>`;
  if (D['w' + f] > vNow() - 1440 * 2) return h + '<p>"Let the dust settle. Ask me again in a day or two."</p>';
  const L = vowFoes(f),
    foe = L[(G.day + f.length * 3 + (D.n || 0)) % L.length];
  return (
    h +
    `<p class="say">"${VSAY[foe] || `${cap_(vowName(foe))} have been taking ground from us one street at a time.`} I want them gone from that place. Go in and put down ${VNEED} of them where they live. How long you take is your business."</p><p>Pays ${money(vowPay())} and a great deal of standing here. They will not forget your face.</p>${btn('vow', 'I will do it', f, foe, 0, 'go')}`
  );
}
const F_LV = n => `Leaders ask this only of people at level ${n} or higher.`,
  cap_ = s => s[0].toUpperCase() + s.slice(1);
const vowPin = o => {
  const m = campOf(homeOf(o));
  G.pin = { x: m.x, y: m.y, b: homeOf(o), l: isOut(o) ? FACTIONS[o].name : BN[homeOf(o)] };
};
Object.assign(ACT, {
  vow: (f, o) => {
    if (G.vow || hostile(f) || G.lvl < 10) return;
    G.vow = { f, foe: o, n: Math.min(VNEED - 1, purged(o)) };
    vowPin(o);
    msg = 'Agreed. The green arrow points to them.';
    foley('gun', 0.8);
  },
  vowpin: o => {
    vowPin(o);
    msg = 'The green arrow points to them.';
    foley('dial', 0.7);
  },
  vowoff: f => {
    G.vow = null;
    (G.vdone ??= {})['w' + f] = vNow();
    rep(f, -6);
    msg = 'You hand it back. Nobody says anything, which is worse.';
    foley('cloth', 0.6);
  },
  vowpay: f => {
    const V = G.vow;
    if (!V || V.f !== f || V.n < VNEED) return;
    G.vow = null;
    vowGive(f, V.foe);
  },
  vowgift: (f, o) => {
    if (purged(o) < VNEED || G.vdone?.[f + o] > vNow() - 7 * 1440) return;
    vowGive(f, o);
  }
});
function vowGive(f, o) {
  const D = (G.vdone ??= {}),
    p = vowPay();
  D[f + o] = D['w' + f] = vNow();
  D.n = (D.n || 0) + 1;
  if (G.purge) G.purge[o] = [];
  G.cash += p;
  G.rep[f] = clamp(G.rep[f] + 18, -100, 100);
  (G.rk ??= {})[f] = (G.rk[f] || 0) + 25;
  if (f !== G.f) G.rep[G.f] = clamp(G.rep[G.f] + 5, -100, 100);
  if (!isOut(o)) G.rep[o] = clamp(G.rep[o] - 14, -100, 100);
  addXp(240 + G.lvl * 12);
  msg = `${money(p)}, and ${cap_(theFac(f))} will remember it.`;
  foley('bell', 0.8);
  foley('cash', 0.8, 0.25);
}
{
  const v0 = VIEW.leader;
  VIEW.leader = () => {
    const h = v0(),
      i = h.indexOf('<h3>A place of your own</h3>'),
      b = vowBox(view.f);
    return i < 0 ? h + b : h.slice(0, i) + b + h.slice(i);
  };
  const d0 = die;
  die = (e, by) => {
    const mine = by === P0 || by?.crew;
    d0(e, by);
    if (!mine || !e.man || !e.f || SCH_()) return;
    const m = campOf(atOf(e));
    if (!m || (hyp(e.x - m.x, e.y - m.y) > 760 && !e.room)) return;
    const L = ((G.purge ??= {})[e.f] = (G.purge[e.f] || []).filter(t => t > vNow() - VDAYS * 1440));
    L.push(vNow());
    const V = G.vow;
    if (V && V.foe === e.f && V.n < VNEED) {
      V.n++;
      if (V.n >= VNEED) {
        note(`${cap_(theFac(e.f))} are broken. Go and tell ${leadOf(V.f)}.`, 7);
        foley('bell', 1);
        const c = campOf(homeOf(V.f));
        G.pin = { x: c.x, y: c.y, b: homeOf(V.f), l: V.f === G.f ? 'Your base' : BN[homeOf(V.f)] };
      } else note(`${V.n} of ${VNEED}`, 1.6);
    } else if (L.length === VNEED && G.lvl >= 10)
      note('Their leaders will hear about this. So will the people who hate them.', 5);
  };
  const j0 = PAGE.jobs;
  PAGE.jobs = () => {
    const V = G.vow;
    return (
      (V
        ? `<div class="rec vw"><b>Break ${theFac(V.foe)}</b><small>${V.n >= VNEED ? `Done. ${leadOf(V.f)} is waiting on the third floor at ${BN[homeOf(V.f)]}.` : `${V.n} of ${VNEED} put down where they live. For ${leadOf(V.f)}.`}</small>${V.n >= VNEED ? '' : btn('vowpin', 'Point the way', V.foe)}</div>`
        : '') + j0()
    );
  };
}
