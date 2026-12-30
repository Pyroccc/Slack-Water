// Slack Water: what comes off things. Litter that falls out of a car, parts that end up in your pack, and the sound of a powered suit.

/* ---------- taking apart what you find: the parts are yours ---------- */
let GOTP = null;
const partsLine = T =>
  [...T]
    .slice(0, 5)
    .map(([k, n]) => `+${n} ${(ITEMS[k]?.name || k).toLowerCase()}`)
    .join(', ') + (T.size > 5 ? ', and more' : '');
apartIn = (c, i) => {
  const keep = G.inv,
    m0 = msg;
  G.inv = [i];
  ACT.strip(i.id);
  if (G.inv.includes(i)) rm(i);
  const L = G.inv;
  G.inv = keep;
  msg = m0;
  let mine = 0;
  for (const o of L) {
    if (o.id) G.inv.push(o);
    else {
      give(o.k, o.n);
      if (GOTP) GOTP.set(o.k, (GOTP.get(o.k) || 0) + o.n);
    }
    mine++;
  }
  return mine;
};
const emptied = c =>
  setTimeout(
    () => {
      if (view?.t === 'loot' && view.c === c && !c.inv.length && !$('#panel').hidden) closePanel();
    },
    calm ? 500 : 1500
  ); // stays open long enough to see them land
{
  const l0 = ACT.loot1;
  ACT.loot1 = n => {
    const c = view.c,
      i = c.inv[n];
    if (!LSTRIP || !i || !canStrip(i)) return l0(n);
    GOTP = new Map();
    c.inv.splice(n, 1);
    apartIn(c, i);
    foley('apart', 0.9);
    stats();
    msg = `Into your pack: ${partsLine(GOTP)}.`;
    GOTP = null;
    if (!c.inv.length) emptied(c);
  };
}
ACT.lootstrip = () => {
  const c = view.c,
    L = c.inv.filter(stripsWell);
  if (!L.length) return;
  GOTP = new Map();
  c.inv = c.inv.filter(i => !stripsWell(i));
  for (const i of L) apartIn(c, i);
  foley('apart', 1);
  foley('apart', 0.6, 0.17);
  stats();
  msg = `Took apart ${L.length} thing${L.length > 1 ? 's' : ''}. Into your pack: ${partsLine(GOTP)}.`;
  GOTP = null;
  if (!c.inv.length) emptied(c);
};
// a count that lifts off the stack once everything has landed on it
{
  toStack.after((gone, e, i, n, fresh) => {
    const wait = 170 + Math.min(n, gone.length > 1 ? 4 : 3) * 75 + 420,
      d = document.createElement('b');
    d.className = 'gotn';
    d.textContent = '+' + n;
    setTimeout(() => {
      if (!e.isConnected || $('#panel').hidden) return;
      const b = inPanel(e);
      d.style.cssText = `left:${clamp(b.x + b.w / 2, 24, vw - 24)}px;top:${clamp(b.y + 4, 30, vh - 60)}px`;
      document.body.append(d);
      setTimeout(() => d.remove(), 1150);
    }, wait);
  });
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.gotn{position:fixed;z-index:41;pointer-events:none;font:800 19px Barlow,sans-serif;color:#ffd98a;text-shadow:0 0 3px #000,0 1px 5px #000,0 0 9px #000;animation:gotn 1.1s ease-out both}@keyframes gotn{0%{opacity:0;transform:translate(-50%,6px) scale(.7)}18%{opacity:1;transform:translate(-50%,-6px) scale(1.12)}65%{opacity:1;transform:translate(-50%,-15px)}100%{opacity:0;transform:translate(-50%,-24px)}}</style>'
);

/* ---------- a car gives up its insides ---------- */
let BITS = [];
const BITMAX = 150,
  BITLIFE = 300;
function carBits(s, n, big) {
  // out of the side you are standing on, whichever way the car faces
  const col = carCol(s),
    c = Math.cos(s.yaw || 0),
    n_ = Math.sin(s.yaw || 0),
    ox = s.x + s.w / 2,
    oy = s.y + s.h / 2,
    sy = (G.y - oy) * c - (G.x - ox) * n_ >= 0 ? 1 : -1,
    u0 = s.L * R(-0.5, 0.6);
  for (let i = 0; i < n; i++) {
    const q = rnd(),
      k = q < 0.3 ? 'glass' : q < 0.52 ? 'foam' : q < 0.7 ? 'flake' : q < 0.84 ? 'paper' : 'bolt',
      v = R(24, big ? 105 : 66),
      u = u0 + R(-9, 9);
    BITS.push({
      x: ox + c * u - n_ * sy * 15,
      y: oy + n_ * u + c * sy * 15,
      z: R(12, 24),
      vx: -n_ * sy * v + R(-40, 40),
      vy: c * sy * v + R(-40, 40),
      vz: R(30, big ? 130 : 84),
      a: R(0, 6.28),
      w: R(-12, 12),
      k,
      s: { glass: R(1.1, 2.3), foam: R(2, 4.2), flake: R(1.8, 3.8), paper: R(3, 5), bolt: R(1.2, 2) }[k],
      c:
        k === 'glass'
          ? pick(['#b9d6d2', '#8fb3b1', '#dcebe6'])
          : k === 'foam'
            ? pick(['#b59a62', '#9c8350', '#c7b07a'])
            : k === 'flake'
              ? pick([col, '#5c3a2a', '#77706a'])
              : k === 'paper'
                ? pick(['#c9c0a8', '#a89f88'])
                : pick(['#2b2829', '#8d8781', '#4a4544']),
      l: BITLIFE * R(0.8, 1.1)
    });
  }
  if (BITS.length > BITMAX) BITS.splice(0, BITS.length - BITMAX);
}
{
  timed.before(o => {
    if (o.label === 'Searching the car' && o.at?.s) {
      const s = o.at.s,
        d0 = o.done,
        k0 = o.tick;
      let at = 0.35;
      Object.assign(o, {
        tick(...a) {
          k0?.(...a);
          const t = using?.t || 0;
          if (t > at) {
            at = t + R(0.28, 0.5);
            carBits(s, RI(2, 4));
            foley('tap', 0.3);
          }
        },
        done() {
          carBits(s, 13, 1);
          d0();
        }
      });
    }
  });
  stepWorld.after(dt => {
    if (!BITS.length) return;
    let dead = 0;
    for (const b of BITS) {
      b.l -= dt;
      if (b.l <= 0) dead = 1;
      if (b.on) continue;
      b.vz -= 330 * dt * (b.k === 'paper' ? 0.3 : 1);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.a += b.w * dt;
      if (b.z <= 0) {
        b.z = 0;
        if (b.vz < -46 && b.k !== 'paper' && b.k !== 'foam') {
          b.vz *= -0.3;
          b.vx *= 0.5;
          b.vy *= 0.5;
          b.w *= 0.5;
        } else {
          b.on = 1;
          if (!freeAt(b.x, b.y, 1)) b.l = 0;
        }
      }
    }
    if (dead) BITS = BITS.filter(b => b.l > 0);
  });
  startWorld.before(() => {
    BITS = [];
  });
  const near = b => Math.abs(b.x - camx) < 900 && Math.abs(b.y - camy) < 900,
    shape = (b, L) => {
      X.fillStyle = tint(b.c, L);
      const s = b.s;
      if (b.k === 'glass') {
        X.beginPath();
        X.moveTo(-s, -s * 0.6);
        X.lineTo(s, -s * 0.2);
        X.lineTo(-s * 0.2, s);
        X.fill();
      } else if (b.k === 'paper') X.fillRect(-s, -s * 0.65, s * 2, s * 1.3);
      else if (b.k === 'foam') {
        X.beginPath();
        X.ellipse(0, 0, s, s * 0.7, 0, 0, 7);
        X.fill();
      } else X.fillRect(-s, -s * 0.4, s * 2, s * 0.8);
    };
  const c0 = castShadows;
  castShadows = (...a) => {
    if (BITS.length && !G.in) {
      X.save();
      flat();
      const M = X.getTransform();
      let L = null,
        n = 0;
      for (const b of BITS)
        if (b.on && near(b)) {
          if (!L || n++ % 6 === 0) L = lit(b.x, b.y).map(v => v * 1.05 + 0.05);
          const co = Math.cos(b.a),
            si = Math.sin(b.a),
            al = Math.min(1, b.l / 12);
          X.setTransform(
            M.a,
            M.b,
            M.c,
            M.d,
            M.e + M.a * (b.x + 0.8) + M.c * (b.y + 0.8),
            M.f + M.b * (b.x + 0.8) + M.d * (b.y + 0.8)
          );
          X.globalAlpha = 0.4 * al;
          X.fillStyle = '#0a0709';
          X.fillRect(-b.s, -b.s * 0.6, b.s * 2, b.s * 1.2);
          X.setTransform(
            M.a * co + M.c * si,
            M.b * co + M.d * si,
            M.c * co - M.a * si,
            M.d * co - M.b * si,
            M.e + M.a * b.x + M.c * b.y,
            M.f + M.b * b.x + M.d * b.y
          );
          X.globalAlpha = al;
          shape(b, L);
        }
      X.restore();
      X.globalAlpha = 1;
    }
    return c0(...a);
  };
  drawAir.before((...a) => {
    for (const b of BITS)
      if (!b.on && near(b)) {
        const p = iso(b.x, b.y, b.z);
        X.save();
        X.translate(p[0], p[1]);
        X.rotate(b.a);
        shape(
          b,
          lit(b.x, b.y).map(v => v * 1.15 + 0.1)
        );
        X.restore();
      }
  });
}

/* ---------- a powered suit: a soft whir up, a padded step, a breath of air ---------- */
let SVN = 0,
  SVAT = -9; // your own suit is clearest when you set off, then settles underneath everything else
servo = (v, big) => {
  if (!AC || AC.state !== 'running' || !G.vol || v < 0.02) return;
  const t = AC.currentTime,
    j = R(0.95, 1.06),
    f = (big ? 92 : 128) * j;
  layerT(t, f, 0.26, 0.11 * v, 'triangle', f * 1.42);
  layerT(t + 0.01, f * 2.02, 0.24, 0.034 * v, 'sine', f * 2.9);
  layerT(t + 0.02, f * 4.1, 0.2, 0.011 * v, 'sine', f * 5.6); // the hip and knee drive forward
  layerT(t + 0.2, f * 1.4, 0.19, 0.06 * v, 'triangle', f * 0.92); // and ease off
  if (big) {
    layerT(t + 0.23, 56 * j, 0.19, 0.26 * v, 'sine', 33);
    layerN(t + 0.23, 170, 0.12, 0.3 * v, 'lowpass');
    layerN(t + 0.34, 780, 0.17, 0.035 * v, 'bandpass', 0.6);
  } else {
    layerN(t + 0.23, 240, 0.09, 0.16 * v, 'lowpass');
    layerN(t + 0.31, 900, 0.11, 0.018 * v, 'bandpass', 0.6);
  }
};
const ownSuit = () => {
  if (tick - SVAT > 3.5) SVN = 0;
  SVAT = tick;
  return 0.62 - 0.34 * Math.min(1, SVN++ / 14);
};
