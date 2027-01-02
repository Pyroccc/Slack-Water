// Slack Water: in the lessons, whatever you should do next is green: the button, the key, the place and the way there. The words sit under the menu instead of on top of it.
const inP = q => [...document.querySelectorAll('#panel ' + q)].filter(e => e.getClientRects().length && !e.disabled),
  byWord = (r, q = 'button') => inP(q).find(e => r.test(e.textContent)),
  cellBy = f =>
    inP('.ci').find(e => {
      const r = REG[e.dataset.n];
      return r?.i && f(r.i, r.src);
    }),
  pickBtn = (f, a) => {
    const s = theSel();
    return s && f(s, 'inv') ? inP(a)[0] : cellBy(f);
  };
const jobBtn = r => {
  const b = inP('button').filter(e => /take|accept|claim/i.test(e.textContent));
  return (
    b.find(e => {
      let p = e.parentElement;
      for (let i = 0; i < 3 && p; i++, p = p.parentElement)
        if (r.test(p.textContent)) return p.textContent.length < 420;
      return 0;
    }) || inP('button,.job,.rec').find(e => r.test(e.textContent) && e.textContent.length < 420)
  );
};
const NEXTP = {
  'Wear better gear': () =>
    pickBtn((i, s) => i.suit && i.k === 'wax' && s === 'inv', '[data-a=equip]') || byWord(/^Pack$/),
  'Quick slots': () => pickBtn((i, s) => i.k === 'bread' && s === 'inv', '[data-a=quick]') || byWord(/^Pack$/),
  'Take things apart': () =>
    pickBtn((i, s) => i.hat && i.k === 'cap' && s === 'inv', '[data-a=strip]') || byWord(/^Pack$/),
  'Spend a level point': () =>
    tab === 'body' && !view ? inP('[data-a=perk]')[0] : inP('[data-a=tab][data-v=body]')[0],
  'Take a hunt': () =>
    jobBtn(/Clear 2 Mudlarks/) || inP('[data-a=jlist]:not(.on)')[0] || inP('[data-a=jsec][data-v="0"]:not(.on)')[0],
  'Bring supplies': () =>
    inP('[data-a=turnin],[data-a=hand]')[0] || (mine('fetch') ? null : inP('[data-a=jlist]:not(.on)')[0]),
  'Get paid': () => inP('[data-a=turnin],[data-a=hand]')[0],
  Sell: () =>
    view?.t === 'trade' && view.mode !== 'sell'
      ? byWord(/^Sell$/)
      : inP('[data-a=sellj],[data-a=sell]')[0] || cellBy((i, s) => s === 'inv' && i.k === 't_comb'),
  Buy: () =>
    view?.t === 'trade' && view.mode === 'sell'
      ? byWord(/^Buy$/)
      : inP('[data-a=buy]')[0] || cellBy((i, s) => s === 'shop'),
  'See the medic': () => inP('[data-a=medic]')[0],
  'Craft something': () => inP('[data-a=craft],[data-a=craftn]')[0] || byWord(/bench|make/i),
  'Your chest': () => inP('[data-a=stow],[data-a=put]')[0] || cellBy((i, s) => s === 'inv'),
  'Search a body': () => inP('[data-a=lootall]')[0],
  'Open a stash': () => inP('[data-a=lootall]')[0],
  'Supply crate': () => inP('[data-a=lootall]')[0],
  'Stop the bleeding': () => pickBtn((i, s) => i.k === 'bandage' && s === 'inv', '[data-a=use]'),
  Ibuprofen: () => pickBtn((i, s) => i.k === 'aspirin' && s === 'inv', '[data-a=use]'),
  Drink: () => pickBtn((i, s) => i.k === 'water' && s === 'inv', '[data-a=use]'),
  'Wear it': () => pickBtn((i, s) => i.drift && s === 'inv', '[data-a=equip]'),
  'Save your game': () => inP('[data-a=slot]')[0],
  'Wash out silt': () => pickBtn((i, s) => i.k === 'flush' && s === 'inv', '[data-a=use]')
};
let NXE = null,
  nxT = 0,
  NXS = 0;
const nxSee = () => {
  if (!NXS || performance.now() < NXS || !NXE?.isConnected) return;
  NXS = 0;
  const r = boxOf(NXE),
    v = boxOf($('#panel')),
    b = boxOf($('#sch')),
    end = b.height ? Math.min(b.top, v.top + v.height) : v.top + v.height;
  if (r.top < v.top + 50 || r.top + r.height > end - 4)
    NXE.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
};
function nextGlow() {
  if (!SCH || SCH.dn || $('#panel').hidden) {
    if (NXE) {
      NXE.classList.remove('schg');
      NXE = null;
    }
    return;
  }
  let e = null;
  try {
    e = NEXTP[cardOf().t]?.() || null;
    if (!e && cardOf().hl) e = document.querySelector('#panel ' + cardOf().hl);
    if (!e && view?.t === 'loot' && view.c.inv.length) e = inP('[data-a=lootall]')[0];
    e ||= inP('[data-a=close]')[0]; // nothing left to do in here, so the way out
  } catch (e_) {
    oops(e_, 'guide');
  }
  if (e === NXE) return;
  NXE?.classList.remove('schg');
  NXE = e;
  if (!e) return;
  e.classList.add('schg');
  NXS = performance.now() + 90;
}
{
  const r0 = render;
  render = () => {
    NXE = null;
    r0();
    if (SCH) nextGlow();
  };
  const l = () => {
    setTimeout(l, SCH ? 110 : 600);
    nextGlow();
    nxSee();
    if (SCH && document.body.classList.contains('paused')) {
      const h = $('#sch').hidden ? 0 : $('#sch').offsetHeight;
      if (h !== nxT) {
        nxT = h;
        document.body.style.setProperty('--sts', h + 'px');
      }
    } else if (nxT) {
      nxT = 0;
      document.body.style.removeProperty('--sts');
    }
  };
  l();
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>button.schg,.schg.ci{outline:3px solid #6fe08f!important;outline-offset:1px;box-shadow:0 0 0 1px #0b1a10,0 0 18px #6fe08faa!important;z-index:6;animation:schg 1s infinite alternate ease-in-out}#panel button.schg.schg:not(.ci){border-image:none!important;background:linear-gradient(#3f9a5e,#246b3e)!important;color:#f0fff4!important;border-color:#8ff0ab!important;text-shadow:0 1px 1px #0008}.schg.ci{background-color:#2a7a45cc!important}@keyframes schg{to{outline-color:#6fe08f66;box-shadow:0 0 0 1px #0b1a10,0 0 5px #6fe08f55}}
.schon.paused #sch{max-height:34vh;overflow:auto}.schon.paused.paused #sch,.schon.paused #sch.min{position:fixed}.schon.paused #panel{bottom:var(--sts)!important}</style>`
);

/* ---------- in the street: the key, the button, the thing in reach, and the way there ---------- */
const PACKCUE = ['pack', 'Menu', 'Open your pack', '#menu'],
  snagNear = () => {
    const p = cardOf().at?.();
    return p && hyp(p.x - G.x, p.y - G.y) < 210;
  };
// step: [the action, its controller button, what to call it, its button on screen, and when it applies]
const CUES = {
  Lamp: ['lamp', 'L3', 'Flashlight', '#lamp'],
  Fire: ['fire', 'RT', 'Shoot the targets', '#fire'],
  Reload: ['reload', 'RB', 'Reload', '#reload'],
  'Kinds of round': ['ammo', 'Hold RB', 'Change rounds', '#amm'],
  'Second gun': ['swap', 'Y', 'Change guns', '#swap'],
  Strafe: ['strafe', 'LB', 'Strafe', '#strafe', () => !strafe],
  Knife: ['melee', 'X', 'Knife', '#melee', () => mobs()[0] && hyp(mobs()[0].x - G.x, mobs()[0].y - G.y) < 64],
  'Shooting stance': ['stance', 'LT', 'Stance', '#stance'],
  'Move between cover': ['dash', 'A', 'Run to cover', '#comp', () => stance && !snapTo],
  'Stop the bleeding': ['q1', 'D-pad up', 'Bandage', '#quick button:nth-child(1)'],
  Ibuprofen: ['q3', 'D-pad down', 'Ibuprofen', '#quick button:nth-child(3)'],
  Drink: ['q5', 'Hold D-pad up', 'Drink', '#quick button:nth-child(5)'],
  'Throw scrap': ['scrap', 'B', 'Throw scrap', '#toss', snagNear],
  'Silt Veil': ['scrap', 'B', 'Throw scrap', '#toss', snagNear],
  'Arc Field': ['scrap', 'B', 'Throw scrap', '#toss', snagNear],
  'Open your pack': PACKCUE,
  'Wear better gear': PACKCUE,
  'Quick slots': PACKCUE,
  'Take things apart': PACKCUE,
  'Spend a level point': PACKCUE,
  'Wear it': PACKCUE,
  'Wash out silt': PACKCUE,
  'Read the map': ['map', 'View', 'Open the map', '#mapb']
};
const USES = {
  'The job board': 'board',
  'Take a hunt': 'board',
  'Supply crate': 'supply',
  'Your chest': 'chest5',
  'Save your game': 'save',
  Buildings: 'shelf',
  'Search a body': 'loot',
  'Skin it': 'loot'
};
function schCue() {
  // what to press this very moment, if it is a matter of pressing something
  if (!SCH || SCH.dn || !running || using) return null;
  const s = cardOf(),
    p = s.at?.(),
    o = interact();
  if (
    o &&
    p &&
    (o.e === p ||
      o.c === p ||
      o.m === p ||
      (o.t === 'guide' && p === GD) ||
      (SCH.hub
        ? o.t === 'slab' && o.c === nextSec()
        : s.t === 'Bring supplies'
          ? o.sup && !mine('fetch')
          : o.t === USES[s.t] && !o.sup))
  )
    return ['use', 'A', o.l, '#use'];
  if (SCH.hub) return null;
  if (mobs().length && s.t !== 'Knife' && gun() && !gun().mag && !(reload > 0)) return CUES.Reload;
  if (s.t === 'Strafe' && strafe) return [null, null, 'Now walk sideways'];
  const c = CUES[s.t];
  return c && (!c[4] || c[4]()) ? c : null;
}
let GLOW = [];
function glowHud() {
  let L = [];
  try {
    if (!$('#limbs').hidden) L = [$('#lgrid .w') ? '#lgrid .w' : '#lgrid button:not(:disabled)'];
    else if (!SCH.dn) L = [schCue()?.[3], cardOf().hl];
  } catch (e_) {
    oops(e_, 'guide');
  }
  L = L.map(q => q && $(q)).filter(Boolean);
  for (const e of GLOW) if (!L.includes(e)) e.classList.remove('schl');
  for (const e of L) e.classList.add('schl');
  GLOW = L;
}
let WAY = null,
  wayT = 0,
  wayP = null;
function wayOn(p) {
  // the first corner on the way there, looked up now and then
  const now = performance.now(),
    far = hyp(p.x - G.x, p.y - G.y);
  if (now > wayT || !wayP || hyp(wayP.x - p.x, wayP.y - p.y) > 20) {
    wayT = now + 500;
    wayP = { x: p.x, y: p.y };
    WAY = far < 340 ? wayTo(p.x, p.y) : null;
  }
  return WAY?.find(q => hyp(q.x - G.x, q.y - G.y) > 24) || p;
}
drawDueArrows.after(() => {
  if (!SCH || SCH.dn || !running) return;
  let p, c;
  try {
    p = cardOf().at?.();
    c = schCue();
  } catch (e_) {
    oops(e_, 'guide');
  }
  const t = calm ? 0.5 : tick;
  X.save();
  X.lineJoin = 'round';
  if (p && !stance && hyp(p.x - G.x, p.y - G.y) > 56) {
    const [sx, sy] = toScreen(p.x, p.y, 0),
      card = boxOf($('#sch')),
      hid =
        sx < 46 ||
        sx > vw - 46 ||
        sy > vh - 70 ||
        sy < 90 ||
        (sy < card.bottom + 10 && sx > card.left && sx < card.right);
    // in a fight the arrows on the ground only help while the enemy is out of sight
    if (p.hp === undefined || hid) {
      const w = wayOn(p),
        a = Math.atan2(w.y - G.y, w.x - G.x),
        ca = Math.cos(a),
        sa = Math.sin(a),
        end = hyp(w.x - G.x, w.y - G.y) - 8;
      for (let i = 0; i < 3 && 36 + i * 17 < end; i++) {
        const r = 36 + i * 17,
          at = (f, s) => toScreen(G.x + ca * (r + f) - sa * s, G.y + sa * (r + f) + ca * s, 0);
        X.globalAlpha = 0.45 + 0.55 * Math.max(0, Math.sin(t * 5 - i * 1.1));
        X.beginPath();
        [at(7, 0), at(-4, 8), at(-1, 0), at(-4, -8)].forEach((q, j) => (j ? X.lineTo(...q) : X.moveTo(...q)));
        X.closePath();
        X.strokeStyle = '#0b120c';
        X.lineWidth = 4;
        X.stroke();
        X.fillStyle = '#6fe08f';
        X.fill();
      }
    }
  }
  if (c && (!TOUCH || padLive || !c[3])) {
    // the key itself, under your feet
    const k = c[0] ? (padLive ? c[1] : kn(c[0])) : '',
      [x, y0] = toScreen(G.x, G.y, 0),
      y = y0 + 40 * zoom + (calm ? 0 : Math.sin(t * 5) * 2);
    X.font = '700 15px Barlow, sans-serif';
    X.textBaseline = 'middle';
    X.textAlign = 'left';
    const kw = k ? Math.max(26, X.measureText(k).width + 14) : 0,
      w = kw + (k ? 7 : 0) + X.measureText(c[2]).width;
    X.globalAlpha = 1;
    if (k) {
      X.beginPath();
      X.roundRect(x - w / 2, y - 13, kw, 26, 6);
      X.strokeStyle = '#0b120c';
      X.lineWidth = 4;
      X.stroke();
      X.fillStyle = '#6fe08f';
      X.fill();
      X.fillStyle = '#0b1a10';
      X.textAlign = 'center';
      X.fillText(k, x - w / 2 + kw / 2, y + 1);
      X.textAlign = 'left';
    }
    X.strokeStyle = '#0b120c';
    X.lineWidth = 4;
    X.strokeText(c[2], x - w / 2 + kw + (k ? 7 : 0), y + 1);
    X.fillStyle = '#d9ffe4';
    X.fillText(c[2], x - w / 2 + kw + (k ? 7 : 0), y + 1);
  }
  X.restore();
});

// sticks and scrap underfoot do not get between you and the thing the lesson is about
{
  const w0 = workInteract;
  workInteract = t => {
    const p = SCH && !G.in && cardOf().at?.();
    if (!p || p.sid !== undefined || hyp(p.x - G.x, p.y - G.y) > 90) w0(t);
  };
}
