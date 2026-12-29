// Slack Water: saying things without shouting. A wheel of gestures: people nearby answer some of them, and friends in the same game see all of them.
const EMO = {
  // name, seconds (0 holds until you move), right hand, left hand, extras. Hands are forward, right, up from the hip
  wave: ['Wave', 2.2, t => [3, 12 + Math.sin(t * 11) * 4, 31], 0],
  point: ['Point', 2, t => [21, 2.5, 16.5], 0],
  halt: ['Halt', 2, t => [9, 7, 27], 0, { fist: 1 }],
  come: ['Over here', 2.2, t => [12 - Math.max(0, Math.sin(t * 7)) * 6, 6, 12 + Math.max(0, Math.sin(t * 7)) * 11], 0],
  salute: ['Salute', 1.9, t => [4.5, 5.5, 26.5], 0],
  good: ['All good', 1.8, t => [14, 5, 16 + Math.sin(Math.min(1, t * 4) * 3.14) * 2], 0, { fist: 1, thumb: 1 }],
  shrug: [
    'No idea',
    1.8,
    t => [8, 12.5, 11 + Math.sin(Math.min(1, t * 3) * 1.57) * 3],
    t => [8, -12.5, 11 + Math.sin(Math.min(1, t * 3) * 1.57) * 3]
  ],
  hands: [
    'Do not shoot',
    0,
    t => [2, 11, 30 + Math.sin(t * 1.4) * 0.5],
    t => [2, -11, 30 + Math.sin(t * 1.4 + 1) * 0.5]
  ],
  sit: ['Sit down', 0, t => [10, 4.6, 3], t => [10, -4.6, 3], { sit: 1 }],
  shuffle: [
    'Collar City shuffle',
    0,
    t => [9 + Math.sin(t * 9) * 5, 8, 12 + Math.cos(t * 9) * 5],
    t => [9 - Math.sin(t * 9) * 5, -8, 12 - Math.cos(t * 9) * 5],
    { hop: 1, spin: 0.5 }
  ],
  fiddle: [
    'Air fiddle',
    0,
    t => [9 + Math.sin(t * 13) * 5, 5 + Math.sin(t * 13) * 4, 17],
    t => [13, -9, 20],
    { sway: 1 }
  ],
  flex: [
    'Flex',
    2.6,
    t => [2, 13 - Math.min(1, t * 3) * 3, 18 + Math.min(1, t * 3) * 8],
    t => [2, -13 + Math.min(1, t * 3) * 3, 18 + Math.min(1, t * 3) * 8],
    { fist: 1 }
  ]
};
let EMON = null,
  EWH = null; // what you are doing, and the wheel
const emoLive = e => e && EMO[e.k] && (!EMO[e.k][1] || e.t < EMO[e.k][1]);
function emoHands(e, Q, H, h1, h2, L, skn) {
  const D = EMO[e.k],
    u = Math.min(1, e.t * 6) * (D[1] ? clamp((D[1] - e.t) * 5, 0, 1) : 1),
    hu = 3,
    to = (h, f, q) => {
      if (!f) return h;
      const p = f(e.t),
        S = [hu, q * 8, H + 15.2],
        T = [p[0], p[1], H + p[2]],
        d = Math.hypot(T[0] - S[0], T[1] - S[1], T[2] - S[2]),
        k = Math.min(1, 20 / d),
        g = Q(...T.map((v, i) => S[i] + (v - S[i]) * k));
      return h.map((v, i) => v + (g[i] - v) * u);
    };
  const a = to(h1, D[2], 1),
    b = to(h2, D[3], -1);
  if (D[4]?.thumb && u > 0.6) tube([a, [a[0], a[1] - 3.4, a[2] + 1]], [0.9, 0.7], skn, L, 7);
  return [a, b];
}
function emoGo(k) {
  if (!running || G.dead || using || mel || stance) return;
  if (EMON?.k === k && !EMO[k][1]) {
    EMON = null;
    return;
  }
  EMON = { k, t: 0 };
  foley('cloth', 0.5);
  emoSeen(k, G);
  if (typeof netEmo === 'function') netEmo(k);
}
function emoSeen(k, by) {
  // friendly people answer. Hands up, and somebody aiming at you may think about it
  let n = 0;
  for (const e of ents) {
    if (!e.man || e.gh || e.co || e.hp <= 0 || e.act?.lie) continue;
    const d = hyp(e.x - by.x, e.y - by.y);
    if (d > 210 || !los(e.x, e.y, by.x, by.y)) continue;
    const bad = hostile(e.f) || e.mad > 0;
    if (bad) {
      if (k === 'hands' && !e.gaveUp && by === G) {
        e.gaveUp = 1;
        if (rnd() < 0.55) {
          e.cd = Math.max(e.cd || 0, R(1.6, 2.8));
          e.bst = 0;
        }
      }
      continue;
    }
    if (e.tgt || e.emo || n > 2) continue;
    const a = {
      wave: 'wave',
      salute: 'salute',
      good: 'good',
      shuffle: rnd() < 0.25 ? 'shuffle' : 'shrug',
      fiddle: 'shrug',
      flex: 'shrug',
      point: 0,
      come: 0
    }[k];
    if (!a || rnd() < 0.35) continue;
    n++;
    e.emoIn = { k: a, w: R(0.35, 1.1) };
  }
}
{
  stepWorld.after(dt => {
    if (EMON) {
      EMON.t += dt;
      if (!emoLive(EMON) || moving > 22 || inp.fire || stance || using || mel || G.dead) EMON = null;
    }
    for (const e of ents) {
      if (e.emoIn) {
        if (e.tgt) e.emoIn = null;
        else if ((e.emoIn.w -= dt) < 0) {
          e.emo = { k: e.emoIn.k, t: 0 };
          e.emoIn = null;
          if (!e.co) e.ang = Math.atan2(G.y - e.y, G.x - e.x);
        }
      }
      if (e.emo) {
        e.emo.t += dt;
        if ((!emoLive(e.emo) && !e.co) || (e.tgt && !e.co) || e.emo.t > (e.co ? 60 : 5)) e.emo = null;
      }
    }
  });
}
const emoArgs = (e, a) => {
  const D = EMO[e.k][4] || {};
  a.emo = e;
  a.gun = 0;
  a.reload = false;
  if (D.sit) a.sit = 1;
  if (D.hop) {
    a.up_ = Math.abs(Math.sin(e.t * 9)) * 3.4;
    a.ang += Math.sin(e.t * 2.2) * D.spin;
    a.mv = 0.35;
    a.step = e.t * 110;
  }
  if (D.sway) {
    a.ang += Math.sin(e.t * 3) * 0.12;
  }
  return a;
};
{
  const p0 = person1;
  person1 = (x, y, a) => {
    const e = (a.who && !a.me) || a.co ? a.who?.emo : a.me ? EMON : null;
    if (!e || !emoLive(e)) return p0(x, y, a);
    emoArgs(e, a);
    if (a.up_) {
      X.save();
      X.translate(0, -a.up_);
      try {
        p0(x, y, a);
      } finally {
        X.restore();
      }
    } else p0(x, y, a);
  };
}
/* ---------- the wheel ---------- */
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="emw" hidden role="dialog" aria-label="Gestures"><div class="emr"></div><p></p></div>'
);
const EMK = Object.keys(EMO);
function emoOpen(tap) {
  if (!running || G.dead || EWH) return;
  EWH = { i: -1, x: 0, y: 0, tap };
  const W_ = $('#emw'),
    r = W_.querySelector('.emr');
  W_.hidden = false;
  W_.className = tap ? 'tap' : '';
  r.innerHTML = EMK.map((k, i) => {
    const a = (i / EMK.length) * 6.2832 - 1.5708;
    return `<button data-em="${k}" style="left:${50 + Math.cos(a) * 38.5}%;top:${50 + Math.sin(a) * 38.5}%" aria-label="${EMO[k][0]}"><canvas></canvas></button>`;
  }).join('');
  W_.querySelector('p').textContent = tap ? 'Tap a gesture' : '';
  r.querySelectorAll('canvas').forEach((c, i) => {
    try {
      emoIcon(c, EMK[i]);
    } catch (e) {
      console.warn(e);
    }
  });
  foley('cloth', 0.35);
}
function emoIcon(c, k) {
  const d = Math.min(3, dpr || 2),
    s = c.clientWidth || 58;
  c.width = c.height = s * d;
  const g = c.getContext('2d'),
    oX = X,
    oM = M0;
  X = g;
  const D = EMO[k],
    sit = D[4]?.sit;
  M0 = sit ? [(s * d) / 56, (s * d) / 2, s * d * 0.98] : [(s * d) / 47, (s * d) / 2, s * d * 1.3];
  upright();
  try {
    person(
      0,
      0,
      emoArgs(
        { k, t: 0.9 },
        {
          f: G.f,
          me: 1,
          look: G.look,
          ang: k === 'point' ? 0.25 : 0.785,
          step: 0,
          mv: 0,
          seed: 3,
          wound: 0,
          L: [1.4, 1.3, 1.15],
          suit: G.suit?.k,
          hat: G.head?.k,
          gun: 0
        }
      )
    );
  } finally {
    X = oX;
    M0 = oM;
  }
}
function emoAim(dx, dy) {
  if (!EWH) return;
  if (hyp(dx, dy) < 26) return;
  const n = EMK.length,
    i = Math.round(((Math.atan2(dy, dx) + 1.5708) / 6.2832) * n + n) % n;
  if (i === EWH.i) return;
  EWH.i = i;
  $('#emw')
    .querySelectorAll('button')
    .forEach((b, j) => b.classList.toggle('on', j === i));
  $('#emw p').textContent = EMO[EMK[i]][0];
  foley('cloth', 0.12);
}
function emoClose(go) {
  if (!EWH) return;
  const i = EWH.i;
  EWH = null;
  $('#emw').hidden = true;
  if (go && i >= 0) emoGo(EMK[i]);
}
KACT[2][1].splice(3, 0, ['emote', 'Gestures (hold)', ['KeyG', '']]);
KDEF.emote = ['KeyG', ''];
{
  let s = null;
  try {
    s = JSON.parse(localStorage.getItem(KSTORE))?.emote;
  } catch (e_) {
    oops(e_, 'emote');
  }
  KB.emote = Array.isArray(s) ? s.slice(0, 2) : ['KeyG', ''];
}
addEventListener('keydown', e => {
  if (!running || !G || e.repeat || !KB.emote.includes(e.code) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))
    return;
  e.preventDefault();
  emoOpen();
});
addEventListener('keyup', e => {
  if (EWH && !EWH.tap && KB.emote.includes(e.code)) emoClose(1);
});
addEventListener(
  'pointermove',
  e => {
    if (!EWH || EWH.tap || e.pointerType === 'touch') return;
    EWH.x += e.movementX || 0;
    EWH.y += e.movementY || 0;
    const m = hyp(EWH.x, EWH.y);
    if (m > 90) {
      EWH.x *= 90 / m;
      EWH.y *= 90 / m;
    }
    emoAim(EWH.x, EWH.y);
  },
  true
);
$('#emw').addEventListener('click', e => {
  const b = e.target.closest('[data-em]');
  e.stopPropagation();
  if (b) EWH && (EWH.i = EMK.indexOf(b.dataset.em));
  emoClose(!!b);
});
{
  const b = document.createElement('button');
  b.id = 'emb';
  b.className = 'ib';
  b.setAttribute('aria-label', 'Gestures');
  b.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M8 21l-4.5-6.5 1.4-1.300L8 15.500V6a1.2 1.2 0 0 1 2.4 0v5-7.500a1.2 1.2 0 0 1 2.4 0V11 4.500a1.2 1.2 0 0 1 2.4 0V12 7.500a1.2 1.2 0 0 1 2.4 0V16l-2.3 5z"/><path d="M19.5 4.500l1.5-1.500M20.5 8h2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  b.addEventListener('click', e => {
    e.stopPropagation();
    EWH ? emoClose() : emoOpen(1);
  });
  $('#lamp').after(b);
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#lt{display:flex!important;flex-direction:column-reverse!important;align-items:flex-start;gap:8px}.lefty #lt{align-items:flex-end}#emb{opacity:.82}#emw{position:fixed;inset:0;z-index:26;display:grid;place-items:center;pointer-events:none;background:radial-gradient(circle,#0009,#0000 62%)}#emw[hidden]{display:none}#emw.tap,#emw.tap button{pointer-events:auto}.emr{position:relative;grid-area:1/1;width:min(calc(var(--lh,100vh)*.86),calc(var(--lw,100vw)*.9),470px);aspect-ratio:1}#emw p{grid-area:1/1;margin:0;font:700 19px/1.1 Barlow,sans-serif;color:#f5e7c8;text-shadow:0 2px 6px #000;max-width:150px;text-align:center}#emw button{position:absolute;transform:translate(-50%,-50%);width:19%;aspect-ratio:1;border-radius:50%;padding:0;background:radial-gradient(circle at 50% 35%,#43382e,#191411 76%);border:1.500px solid #5a4a3a;box-shadow:0 4px 12px #000a;transition:transform .12s,border-color .12s;overflow:hidden}#emw button.on{transform:translate(-50%,-50%) scale(1.2);border-color:#ffcf7a;background:radial-gradient(circle at 50% 35%,#75562e,#2a1e13 78%)}#emw canvas{width:100%;height:100%;display:block}</style>`
);
