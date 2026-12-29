// Slack Water: a sale. The thing bursts into bills and coins, they hang a moment, then rush into your money.
FOLEY.cash = (t, v, n = 1) => {
  layerT(t, 150, 0.11, 0.34 * v, 'triangle', 58);
  layerN(t, 700, 0.06, 0.3 * v, 'lowpass');
  for (let i = 0; i < 7; i++) layerN(t + 0.02 + i * 0.019, 2300 + i * 330, 0.022, 0.17 * v, 'bandpass', 1.6); // a thump, and a thumb down a stack of bills
  const c = Math.round(5 + n * 11);
  for (let i = 0; i < c; i++) {
    const u = i / c,
      d = 0.07 + u * 0.42 + R(0, 0.02);
    strike(t + d, 2050 * Math.pow(1.75, u) * R(0.97, 1.03), 0.13 + u * 0.08, (0.028 + 0.03 * u) * v, [1, 2.41, 3.9]);
  } // coins, climbing
  const e = t + 0.56;
  layerN(e - 0.05, 1500, 0.035, 0.26 * v, 'bandpass', 1.4);
  layerT(e - 0.05, 210, 0.05, 0.16 * v, 'triangle', 120);
  strike(e, 2093, 0.55, 0.085 * v, [1, 2.76]);
  strike(e + 0.085, 2637, 0.85, 0.1 * v, [1, 2.76, 5.4]);
}; // the drawer, and its bell
FOLEY.pay = (t, v) => {
  for (let i = 0; i < 6; i++) {
    layerN(t + i * 0.03, 2600 + i * 210, 0.02, 0.15 * v, 'bandpass', 1.6);
    strike(t + 0.02 + i * 0.045, R(2500, 3300) * (1 - i * 0.035), 0.11, 0.045 * v, [1, 2.41]);
  }
  const e = t + 0.36;
  layerN(e - 0.06, 1300, 0.04, 0.3 * v, 'bandpass', 1.3);
  layerT(e - 0.06, 190, 0.06, 0.2 * v, 'triangle', 95);
  strike(e, 2093, 0.5, 0.085 * v, [1, 2.76]);
  strike(e + 0.09, 2793, 0.9, 0.1 * v, [1, 2.76, 5.4]);
}; // counted out, then cha-ching
const TILL = { c: null, g: null, P: [], T: [], run: 0, last: 0 };
function tillLoop(now) {
  const { g, c, P, T } = TILL,
    dt = Math.min(0.034, (now - TILL.last) / 1000 || 0.016);
  TILL.last = now;
  const s = c.width / vw;
  g.setTransform(s, 0, 0, s, 0, 0);
  g.clearRect(0, 0, vw, vh);
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.t += dt;
    if (p.t < 0) continue;
    if (p.t < p.hold) {
      p.vy += (p.bill ? 260 : 620) * dt;
      const f = Math.exp(-dt * (p.bill ? 4.6 : 2.4));
      p.vx *= f;
      p.vy *= f;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.hx = p.x;
      p.hy = p.y;
    } else {
      const u = Math.min(1, (p.t - p.hold) / p.fly),
        e = u * u * (2.4 * u - 1.4),
        k = clamp(e, -0.12, 1);
      p.x = p.hx + (p.to[0] - p.hx) * k + Math.sin(u * 3.14) * p.bow;
      p.y = p.hy + (p.to[1] - p.hy) * k;
      p.z = 1 - 0.5 * u;
      if (u >= 1) {
        P.splice(i, 1);
        p.hit?.();
        continue;
      }
    }
    p.a += p.w * dt;
    p.f += p.fw * dt;
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    g.scale(p.z, p.z);
    if (p.spark) {
      g.globalAlpha = Math.max(0, 1 - p.t / p.hold);
      g.fillStyle = '#ffe2a0';
      g.fillRect(-p.r, -0.6, p.r * 2, 1.2);
      g.fillRect(-0.6, -p.r, 1.2, p.r * 2);
    } else if (p.bill) {
      const q = Math.cos(p.f),
        w = p.r * 2.1,
        h = p.r;
      g.scale(1, 0.28 + 0.72 * Math.abs(q));
      g.fillStyle = q > 0 ? '#6f7d5c' : '#59664b';
      g.strokeStyle = '#1b2016';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(-w / 2, -h / 2);
      g.quadraticCurveTo(0, -h / 2 - 1.6 * q, w / 2, -h / 2);
      g.lineTo(w / 2, h / 2);
      g.quadraticCurveTo(0, h / 2 - 1.6 * q, -w / 2, h / 2);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = '#c4c9a4aa';
      g.lineWidth = 0.7;
      g.strokeRect(-w / 2 + 1.7, -h / 2 + 1.6, w - 3.4, h - 3.2);
      g.fillStyle = '#c4c9a4aa';
      g.beginPath();
      g.ellipse(0, 0, h * 0.24, h * 0.28, 0, 0, 7);
      g.fill();
      g.fillStyle = '#2a1d1033';
      g.fillRect(-w / 2, 0, w * 0.4, h / 2);
    } else {
      const q = Math.cos(p.f),
        k = Math.max(0.16, Math.abs(q));
      g.fillStyle = '#4a3213';
      g.beginPath();
      g.ellipse(0, 1, p.r * k + 0.5, p.r + 0.3, 0, 0, 7);
      g.fill();
      g.fillStyle = p.sil ? '#a5a096' : '#b98a3c';
      g.beginPath();
      g.ellipse(0, 0, p.r * k, p.r, 0, 0, 7);
      g.fill();
      g.strokeStyle = p.sil ? '#dedad0' : '#efcf82';
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(-0.3, -0.3, p.r * k * 0.72, p.r * 0.72, 0, 2.6, 5.2);
      g.stroke();
      if (q > 0.93) {
        g.fillStyle = '#fff3cf';
        g.beginPath();
        g.arc(-p.r * 0.3, -p.r * 0.35, p.r * 0.3, 0, 7);
        g.fill();
      }
    }
    g.restore();
  }
  for (let i = T.length - 1; i >= 0; i--) {
    const q = T[i];
    q.t += dt;
    if (q.t < 0) continue;
    if (q.t > 1.15) {
      T.splice(i, 1);
      continue;
    }
    const u = q.t / 1.15,
      k = q.t < 0.12 ? 0.5 + (q.t / 0.12) * 0.65 : 1 + 0.15 * Math.max(0, 1 - (q.t - 0.12) / 0.12);
    g.save();
    g.translate(q.x, q.y - 34 * (1 - Math.pow(1 - u, 3)));
    g.scale(k, k);
    g.globalAlpha = Math.min(1, (1 - u) * 2.6);
    g.font = '700 ' + q.s + 'px Rokkitt,Georgia,serif';
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.lineWidth = 5;
    g.strokeStyle = '#0d0a09';
    g.strokeText(q.v, 0, 0);
    g.fillStyle = q.c || '#f0cf86';
    g.fillText(q.v, 0, 0);
    g.restore();
  }
  if (P.length || T.length) requestAnimationFrame(tillLoop);
  else {
    TILL.run = 0;
    c.remove();
    TILL.c = null;
  }
}
function tillOpen() {
  if (TILL.c) return;
  const c = (TILL.c = document.createElement('canvas')),
    s = Math.min(2, window.devicePixelRatio || 1);
  c.className = 'flyb';
  c.style.cssText = `left:0;top:0;width:${vw}px;height:${vh}px;z-index:42`;
  c.width = Math.round(vw * s);
  c.height = Math.round(vh * s);
  TILL.g = c.getContext('2d');
  document.body.append(c);
}
const tillGo = () => {
  if (!TILL.run) {
    TILL.run = 1;
    TILL.last = performance.now();
    requestAnimationFrame(tillLoop);
  }
};
function rollCash(from, wait) {
  const sum = $('#pb .sum, #pb .purse');
  if (sum && sum.firstChild?.nodeType === 3) {
    const b = document.createElement('b'),
      end = sum.firstChild.textContent;
    b.className = 'tl';
    b.style.cssText = 'display:inline-block;font:inherit;transform-origin:0 50%';
    sum.firstChild.replaceWith(b);
    const t0 = performance.now(),
      goal = G.cash;
    b.textContent = money(from);
    const tick_ = now => {
      if (!b.isConnected) return;
      const u = clamp((now - t0 - wait) / 420, 0, 1);
      b.textContent = u >= 1 ? end : money(Math.round(from + (goal - from) * u));
      if (u < 1) requestAnimationFrame(tick_);
    };
    requestAnimationFrame(tick_);
  }
}
function cashOut(spots, gain, from) {
  // spots: where the sold things lay
  if (calm || !spots.length) return;
  tillOpen();
  const sum = $('#pb .sum, #pb .purse'),
    at = TILL.to || (sum && inPanel(sum)),
    to = at ? [clamp(at.x + 24, 12, vw - 12), clamp(at.y + 12, -10, vh)] : [vw / 2, 0],
    total = Math.round(clamp(12 + Math.sqrt(gain) * 1.5, 12, 84)),
    each = Math.max(4, Math.round(total / spots.length));
  let n = 0,
    bumped = 0;
  const bump = () => {
    const e = $('#pb .sum, #pb .purse');
    if (!e || performance.now() - bumped < 90) return;
    bumped = performance.now();
    e.firstElementChild === e.querySelector('.tl') &&
      e
        .querySelector('.tl')
        ?.animate?.([{ transform: 'scale(1.22)', color: '#ffe6a8' }, { transform: 'none' }], { duration: 160 });
  };
  spots.forEach((q, k) => {
    const cx = q.x + q.w / 2,
      cy = q.y + q.h / 2,
      wait = Math.min(0.24, k * 0.035);
    for (let i = 0; i < each && TILL.P.length < 170; i++, n++) {
      const a = R(0, 6.283),
        v = R(90, 330) * (0.75 + Math.min(0.5, gain / 900)),
        bill = rnd() < 0.42;
      TILL.P.push({
        x: cx + R(-0.25, 0.25) * q.w,
        y: cy + R(-0.25, 0.25) * q.h,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 120,
        t: -wait,
        hold: R(0.3, 0.46),
        fly: R(0.24, 0.36),
        bow: R(-34, 34),
        to: [to[0] + R(-8, 8), to[1] + R(-4, 4)],
        bill,
        sil: rnd() < 0.3,
        r: bill ? R(8, 11) : R(3.4, 5.4),
        a: R(0, 6.3),
        w: R(-7, 7),
        f: R(0, 6),
        fw: R(9, 20),
        z: 1,
        hit: bump
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = R(0, 6.283),
        v = R(160, 380);
      TILL.P.push({
        spark: 1,
        x: cx,
        y: cy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        t: -wait,
        hold: 0.3,
        fly: 0.001,
        bow: 0,
        to: [cx, cy],
        r: R(2, 5),
        a: R(0, 3),
        w: 0,
        f: 0,
        fw: 0,
        z: 1
      });
    }
  });
  const mx = spots.reduce((a, q) => a + q.x + q.w / 2, 0) / spots.length,
    my = spots.reduce((a, q) => a + q.y + q.h / 2, 0) / spots.length;
  TILL.T.push({
    x: clamp(mx, 60, vw - 60),
    y: clamp(my, 60, vh - 20),
    t: 0,
    v: '+' + money(gain),
    s: Math.round(clamp(22 + Math.sqrt(gain) * 0.35, 22, 38))
  });
  rollCash(from, 420);
  tillGo();
}
let tillD = 0;
for (const n of Object.keys(ACT).filter(k => /^sell/.test(k))) {
  const f0 = ACT[n];
  ACT[n] = (...q) => {
    if (tillD || !G) return f0(...q);
    const c0 = G.cash,
      was = new Map(G.inv.map(i => [i, i.n || 1])),
      got = [];
    for (const e of document.querySelectorAll('#panel .grid .ci')) {
      const i = REG[e.dataset.n]?.i;
      if (i && was.has(i)) {
        const a = inPanel(e);
        if (a.y > -a.h && a.y < vh) got.push({ i, ...a, h: e.offsetHeight });
      }
    }
    const fo = foley;
    tillD++;
    foley = (i, ...r) => (i === 'coin' || i === 'tear' ? 0 : fo(i, ...r));
    let r;
    try {
      r = f0(...q);
    } finally {
      tillD--;
      foley = fo;
    }
    const gain = G.cash - c0;
    if (gain <= 0) return r;
    const spots = got.filter(g => !G.inv.includes(g.i) || (g.i.n || 1) < was.get(g.i)).slice(0, 14);
    if (!spots.length) spots.push({ x: vw / 2 - 20, y: vh / 2 - 20, w: 40, h: 40 });
    if (AC && AC.state === 'running' && G.vol)
      try {
        FOLEY.cash(AC.currentTime + 0.004, 0.9, clamp(Math.sqrt(gain) / 30, 0, 1));
      } catch (e_) {
        oops(e_, 'till');
      }
    buzz?.(gain > 300 ? 30 : 14);
    queueMicrotask(() => cashOut(spots, gain, c0));
    return r;
  };
}

// paying: coins and bills run from your money to the thing, the register rings, and it drops into your pack
function cashIn(spot, cost, from, item) {
  if (calm) return;
  tillOpen();
  const sum = $('#pb .sum, #pb .purse'),
    at = sum && inPanel(sum),
    o = at && at.y > -20 ? [at.x + 26, at.y + 12] : [vw / 2, 0],
    cx = spot.x + spot.w / 2,
    cy = spot.y + spot.h / 2,
    n = Math.round(clamp(7 + Math.sqrt(cost) * 0.5, 7, 30));
  for (let i = 0; i < n; i++) {
    const bill = rnd() < 0.45,
      a = R(-0.6, 2.2),
      v = R(20, 110);
    TILL.P.push({
      x: o[0] + R(-14, 14),
      y: o[1] + R(-5, 5),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      t: -i * 0.011,
      hold: 0.07,
      fly: R(0.2, 0.28),
      bow: R(-26, 26),
      to: [cx + R(-0.2, 0.2) * spot.w, cy + R(-0.2, 0.2) * spot.h],
      bill,
      sil: rnd() < 0.3,
      r: bill ? R(8, 10.5) : R(3.4, 5.2),
      a: R(0, 6.3),
      w: R(-6, 6),
      f: R(0, 6),
      fw: R(9, 20),
      z: 1
    });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + R(-0.2, 0.2),
      v = R(150, 300);
    TILL.P.push({
      spark: 1,
      x: cx,
      y: cy,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      t: -0.36,
      hold: 0.3,
      fly: 0.001,
      bow: 0,
      to: [cx, cy],
      r: R(2, 5),
      a: R(0, 3),
      w: 0,
      f: 0,
      fw: 0,
      z: 1
    });
  }
  TILL.T.push({
    x: clamp(cx, 60, vw - 60),
    y: clamp(cy - 8, 60, vh - 20),
    t: -0.3,
    v: '-' + money(cost),
    s: Math.round(clamp(20 + Math.sqrt(cost) * 0.3, 20, 32)),
    c: '#e9a184'
  });
  rollCash(from, 60);
  tillGo();
  if (!item) return;
  const d = document.createElement('div'),
    s = clamp(Math.max(spot.w, spot.h), 44, 96),
    g = { d, at: { x: cx - s / 2, y: cy - s / 2, w: s, h: s } };
  d.className = 'flyb';
  d.style.cssText = `left:${g.at.x}px;top:${g.at.y}px;width:${s}px;height:${s}px;filter:drop-shadow(0 6px 8px #000c)`;
  try {
    d.innerHTML = art(item);
  } catch {
    return;
  }
  const t = [...document.querySelectorAll('#panel .grid[data-g="inv"] .ci')].find(e => {
      const i = REG[e.dataset.n]?.i;
      return i && (item.id ? i.id === item.id : i.k === item.k && !i.id);
    }),
    p = t && inPanel(t),
    ok = p && p.w && p.y < vh && p.y > -p.h,
    tab_ = $('#tabs [data-v="pack"]') || $('#tabs button'),
    q = ok
      ? [p.x + p.w / 2, p.y + p.h / 2]
      : tab_
        ? [tab_.offsetLeft + tab_.offsetWidth / 2, tab_.offsetTop + tab_.offsetHeight / 2]
        : [vw / 2, vh];
  d.animate([{ scale: 0.6 }, { scale: 1.25, offset: 0.6 }, { scale: 1 }], { duration: 300, easing: 'ease-out' });
  flyOne(g, q[0], q[1], ok ? Math.min(1, p.w / s) : 0.3, 380, 330, () =>
    (ok ? t : tab_)?.animate?.(
      [
        { transform: 'scale(1.14)', filter: 'brightness(1.5)' },
        { transform: 'none', filter: 'none' }
      ],
      { duration: 180 }
    )
  );
}
for (const n of Object.keys(ACT)) {
  if (/^sell|^und|^unsell$|^loot|^sel$|^tab$|^close$/.test(n)) continue;
  const f0 = ACT[n];
  if (typeof f0 !== 'function') continue;
  ACT[n] = (...q) => {
    if (tillD || !G || $('#panel').hidden) return f0(...q);
    const c0 = G.cash,
      was = new Map(G.inv.map(i => [i, i.n || 1])),
      P = $('#panel'),
      B = [...P.querySelectorAll(`[data-a="${n}"]`)],
      e =
        B.find(b => b.dataset.v === String(q[0] ?? '') && b.dataset.x === String(q[1] ?? '')) ||
        B.find(b => b.dataset.v === String(q[0] ?? '')) ||
        B[0],
      cells = [...P.querySelectorAll('.grid:not([data-g="inv"]) .ci')].map(c => ({
        i: REG[c.dataset.n]?.i,
        on: c.classList.contains('sel'),
        c
      })),
      eb = e && inPanel(e);
    for (const c of cells) if (c.i) c.at = inPanel(c.c);
    const fo = foley;
    tillD++;
    foley = (i, ...r) => (i === 'coin' ? 0 : fo(i, ...r));
    let r;
    try {
      r = f0(...q);
    } finally {
      tillD--;
      foley = fo;
    }
    const cost = c0 - G.cash;
    if (!(cost > 0)) {
      return r;
    }
    if (AC && AC.state === 'running' && G.vol)
      try {
        FOLEY.pay(AC.currentTime + 0.004, 0.9);
      } catch (e_) {
        oops(e_, 'till');
      }
    buzz?.(16);
    if (P.hidden) return r;
    const item = G.inv.find(i => !was.has(i)) || G.inv.find(i => (i.n || 1) > was.get(i)),
      c = cells.find(c => c.on && c.at) || (item && cells.find(c => c.i?.k === item.k)),
      at =
        c?.at && c.at.y > -c.at.h && c.at.y < vh
          ? c.at
          : eb && eb.w
            ? eb
            : { x: vw / 2 - 20, y: vh / 2 - 20, w: 40, h: 40 };
    queueMicrotask(() => cashIn(at, cost, c0, item));
    return r;
  };
}
// being paid for a job: the same rush of money, out of the button and into what you have
{
  const cashEl = () =>
    $('#pb .sum, #pb .purse') ||
    [...$('#pb').querySelectorAll('b,small,span,p')].find(
      e => !e.children.length && e.textContent.includes(money(G.cash)) && e.offsetWidth
    );
  let paying = 0;
  for (const n of ['turnin', 'hand']) {
    const f0 = ACT[n];
    if (!f0) continue;
    ACT[n] = (...q) => {
      if (paying || !G || $('#panel').hidden) return f0(...q);
      const c0 = G.cash,
        B = [...$('#pb').querySelectorAll(`[data-a="${n}"]`)],
        b = B.find(b => b.dataset.v === String(q[0] ?? '')) || B[0],
        at = b && b.offsetWidth ? inPanel(b) : null,
        fo = foley;
      paying = 1;
      foley = (i, ...r) => (i === 'coin' ? 0 : fo(i, ...r));
      let r;
      try {
        r = f0(...q);
      } finally {
        paying = 0;
        foley = fo;
      }
      const gain = G.cash - c0;
      if (gain <= 0) return r;
      if (AC && AC.state === 'running' && G.vol)
        try {
          FOLEY.cash(AC.currentTime + 0.004, 0.9, clamp(Math.sqrt(gain) / 30, 0.2, 1));
        } catch (e_) {
          oops(e_, 'till');
        }
      buzz?.(25);
      queueMicrotask(() => {
        if ($('#panel').hidden) return;
        const e = cashEl();
        TILL.to = e && !e.matches('.sum,.purse') ? inPanel(e) : null;
        cashOut([at ? { ...at, h: b.offsetHeight || 40 } : { x: vw / 2 - 30, y: vh / 2 - 20, w: 60, h: 40 }], gain, c0);
        TILL.to = null;
      });
      return r;
    };
  }
}
