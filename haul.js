// Slack Water: three more creatures, what they leave behind, cloth and trinkets, the base chest, and one-tap sorting out of your pack.

/* ---------- trophies only one creature carries, and small lucky finds ---------- */
const UNIQUE = {
  lark: 'u_lark',
  wader: 'u_wader',
  toll: 'u_toll',
  fitter: 'u_fitter',
  mule: 'u_mule',
  gullet: 'u_gullet',
  spindle: 'u_spindle',
  stoker: 'u_stoker'
};
const rare = (name, kg, val, d) => ({ name, kg, val, t: 'rare', d }),
  trink = (name, fix, d) => ({ name, kg: 0.1, val: fix, fix, t: 'rare', d });
Object.assign(ITEMS, {
  u_lark: rare('Mudlark eye', 0.05, 190, 'It still follows the light.'),
  u_wader: rare('Wader beak', 0.3, 290, 'Brass at the tip. It clicks shut by itself at night.'),
  u_toll: rare('Tollman ear', 0.2, 430, 'Bronze, and warm. Hold it up and you hear a bell far away.'),
  u_fitter: rare('Fitter thimble', 0.05, 520, 'Grown, not made. It fits you exactly.'),
  u_mule: rare('Towmule tooth', 0.6, 980, 'Worn flat by a hundred years of the same bit.'),
  u_gullet: rare('Gullet pearl', 0.2, 480, 'River silt, swallowed until it shone.'),
  u_spindle: rare('Spindle fang', 0.1, 350, 'Hollow, threaded, and very sharp.'),
  u_stoker: rare('Stoker heart', 0.8, 760, 'A coal that will not go out. Keep it off the cloth.'),
  t_locket: trink('Gold locket', 300, 'Two portraits, both scratched out.'),
  t_comb: trink('Silver hair comb', 360, 'Engraved Troy, 1871.'),
  t_stud: trink('Ruby collar stud', 420, 'The Collar City looked after its own.'),
  t_dial: trink('Pocket sundial', 480, 'The only clock here that never stopped.'),
  t_cameo: trink('Shell cameo', 540, 'Somebody will recognise that profile, and pay.'),
  t_medal: trink("Ironmaster's medal", 600, 'Struck for ten thousand tons.')
});
const TRINKETS = Object.keys(ITEMS).filter(k => ITEMS[k].fix),
  WH_ = '#e8dfca';
Object.assign(ART, {
  u_lark: () =>
    ci(20, 20, 14, '#5f6d4c') +
    ci(20, 20, 11, WH_) +
    ci(20, 20, 6.5, '#9fc46a') +
    pa('M20 14q3 6 0 12q-3-6 0-12z', '#10130c') +
    ci(16, 15, 2.2, '#ffffffcc') +
    ln('M7 27q4 7 11 7', '#8e2f28', 2),
  u_wader: () =>
    pa('M4 14Q14 6 24 12L38 26 22 22Q12 26 4 22Z', '#b08a4e') +
    ln('M5 18Q20 16 36 25', '#4a3720', 1.6) +
    pa('M31 20l7 6-8-2z', '#e8c67c') +
    ci(11, 14, 1.8, '#2b2018'),
  u_toll: () =>
    pa('M12 34C6 24 8 6 22 5s17 17 6 22c-5 2-4 9-10 9z', BR_) + ln('M16 28C12 18 16 10 22 11s8 9 2 12', '#5e4a26', 2.4),
  u_fitter: () =>
    pa('M10 34L13 11Q20 4 27 11L30 34Q20 38 10 34Z', '#d2c3a8') +
    ln('M11 29q9 4 18 0', '#8d7a5c', 2) +
    [13, 17, 21, 25].map(y => [15, 20, 25].map(x => ci(x, y, 1, '#8d7a5c')).join('')).join('') +
    ln('M14 14q2-4 6-4', '#fff8', 1.6),
  u_mule: () =>
    pa('M12 5h16q4 8 0 16l-3 15q-3 1-4-1l-1-8-1 8q-1 2-4 1l-3-15q-4-8 0-16z', WH_) +
    ln('M13 8h14M13 12h14', '#8f7c58', 2) +
    ln('M15 20l2 13M25 20l-2 13', '#b8a681', 1.4),
  u_gullet: () =>
    ci(20, 21, 13, '#8fa58a') +
    ci(20, 21, 13, '#0000', 'stroke="#4c5f47" stroke-width="1.6"') +
    pa('M11 25q9 9 18 0q-3 9-9 9t-9-9z', '#5f7a5c') +
    ci(15, 16, 4, '#ffffffaa') +
    ci(26, 27, 1.8, '#ffffff66'),
  u_spindle: () =>
    pa('M30 4Q36 18 20 37Q22 20 14 10Z', '#b7b1aa') +
    ln('M17 11Q26 20 21 33', '#5d5752', 1.6) +
    pa('M12 5l20-2 1 6-20 4z', '#6d4a33') +
    ln('M13 9l19-3', BR_, 1.6),
  u_stoker: () =>
    pa('M20 34C6 26 5 12 13 9q5-1 7 4 3-6 9-4c8 4 5 18-9 25z', '#2b1a14') +
    pa('M20 29C11 23 11 15 15 13q3 0 5 5 3-6 7-4c4 3 1 11-7 15z', '#d9480f') +
    pa('M20 25c-4-3-4-6-2-8l3 3 3-3c2 3 0 6-4 8z', '#ffd27a'),
  valve: () =>
    ci(20, 20, 13, '#5b6a4a') + ci(20, 20, 8, '#23281c') + ln('M20 12v16M12 20h16', '#8a9a72', 3) + ci(20, 20, 3, BR_),
  needle: () =>
    pa('M7 34L30 5l4 3L10 36z', '#b7b1aa') +
    ci(30, 9, 1.8, '#2b2422') +
    ln('M10 33L27 12', '#fff8', 1.2) +
    ln('M31 8q6 8-3 14t2 12', '#a3372b', 1.4),
  clinker: () =>
    pa('M6 28l5-14 9-6 11 5 4 13-8 8-13 1z', '#3b3230') +
    pa('M14 20l6-6 7 5-2 8-8 1z', '#7e2a1c') +
    pa('M18 20l4-2 2 5-4 2z', '#f58a2c') +
    ln('M11 15l6 3M30 14l-3 6', '#0006', 1.6),
  t_locket: () =>
    ln('M8 4q12 14 24 0', BR_, 1.6) +
    pa('M20 14c-14-6-14 12 0 21 14-9 14-27 0-21z', '#d8a94a') +
    ln('M20 15v19', '#7d5a1c', 1.2) +
    ln('M12 19q2-3 5-2', '#fff9', 1.8),
  t_comb: () =>
    pa('M5 8Q20 1 35 8V17H5Z', '#c9d0d4') +
    [7, 12, 17, 22, 27, 32].map(x => ln(`M${x} 17V35`, '#aeb6bb', 2.4)).join('') +
    ci(20, 11, 2.6, '#6f8fa8'),
  t_stud: () =>
    pa('M17 22h6v11h-6zM11 32h18v4H11z', '#d8a94a') +
    ci(20, 14, 10, '#d8a94a') +
    ci(20, 14, 7.5, '#a3182b') +
    pa('M14 13l6-6 3 5z', '#ffffff66'),
  t_dial: () =>
    ci(20, 21, 14, BR_) +
    ci(20, 21, 11, '#e2d6b4') +
    ln('M20 11v3M20 28v3M10 21h3M27 21h3', '#5b4326', 1.8) +
    pa('M20 21l0-9 7 9z', '#7d5a2c') +
    ci(20, 5, 3, '#0000', `stroke="${BR_}" stroke-width="2"`),
  t_cameo: () =>
    pa('M20 4c10 0 13 8 13 16s-3 16-13 16S7 28 7 20 10 4 20 4z', '#d8a94a') +
    pa('M20 7c8 0 10 6 10 13s-2 13-10 13-10-6-10-13S12 7 20 7z', '#a8573f') +
    pa('M17 29c0-4-3-5-3-10s4-8 8-7c3 1 4 3 3 5l2 4-2 1c0 3-1 4-3 4l1 3z', '#f0e2cf'),
  t_medal: () =>
    pa('M12 3h16l-4 14h-8z', '#7e2a1c') +
    pa('M18 3h4l-1 14h-2z', WH_) +
    ci(20, 25, 11, '#c9ccd0') +
    ci(20, 25, 8, '#9ea3a9') +
    pa('M14 28l3-6 3 3 3-5 3 8z', '#4a4e54')
});
for (const k in UNIQUE) MATK[UNIQUE[k]] = 'bell';
for (const k of TRINKETS) MATK[k] = 'bell';
Object.assign(MATK, { valve: 'rubber', needle: 'metal', clinker: 'metal' });
const LUCK = 0.005; // one find in two hundred, wherever you look
function luckBag(L) {
  if (rnd() < LUCK) {
    const k = pick(TRINKETS);
    give(k, 1, L);
    if (running) {
      note('Something shines in there.', 4);
    }
    foley('bell', 0.7);
  }
  return L;
}
{
  const s0 = stashLoot;
  stashLoot = t => luckBag(s0(t));
}

/* ---------- three more creatures ---------- */
let globs = [],
  booms = [];
const CUT_ = k => 'a ' + BEASTS[k].name;
function beastMove(e, dt, d, dx, dy, pd) {
  // extra habits; nothing returned means "just run at them"
  if (e.k === 'gullet') {
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.wind <= 0) {
        const q = clamp(d, 70, 470),
          T_ = 0.35 + q / 520,
          lead = e.tgt === P0 ? clamp(T_ * 0.8, 0, 1) : 0,
          ax = dx + (G.vx_ || 0) * lead,
          ay = dy + (G.vy_ || 0) * lead,
          a = Math.atan2(ay, ax) + R(-0.05, 0.05);
        globs.push({ x0: e.x, y0: e.y, x1: e.x + Math.cos(a) * q, y1: e.y + Math.sin(a) * q, t: 0, T: T_, e });
        e.cd = R(1.7, 2.6) - threat() * 0.6;
        foley('wet', clamp(1.3 - pd / 700, 0.1, 1.2));
      }
      return { x: e.x, y: e.y, sp: 0 };
    }
    if (e.see && e.cd <= 0 && d < 460) {
      e.wind = 0.6;
      wave(e.x, e.y, '#8fb07a', 0.8);
      return { x: e.x, y: e.y, sp: 0 };
    }
    if (e.see && d < 170 && d > 40) return { x: e.x - dx, y: e.y - dy, sp: BEASTS.gullet.sp * 1.25 };
    if (e.see && d < 330 && d > 40) return { x: e.x - dy * e.side, y: e.y + dx * e.side, sp: 52 };
  }
  if (e.k === 'spindle') {
    if (e.see && !e.woke) {
      e.woke = 1;
      e.cd = Math.min(e.cd, 0.25);
    }
    if (e.leap > 0) {
      e.leap -= dt;
      return { x: e.x + Math.cos(e.ca) * 100, y: e.y + Math.sin(e.ca) * 100, sp: 520 };
    }
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.wind <= 0) {
        e.leap = 0.45;
        foley('metal', clamp(1 - pd / 500, 0.1, 0.9));
      }
      return { x: e.x, y: e.y, sp: 0 };
    }
    if (e.see && e.cd <= 0 && d > 80 && d < 290) {
      e.wind = 0.45;
      e.ca = Math.atan2(dy, dx);
      e.cd = R(2.2, 3.2);
      return { x: e.x, y: e.y, sp: 0 };
    }
  }
  return null;
}
function beastDied(e, c, by) {
  if (UNIQUE[e.k] && rnd() < 0.15) c.tro = 1;
  /* only a knife gets it out */ if (e.k === 'stoker') booms.push({ x: e.x, y: e.y, t: 1.2 });
}
function credit(e, by) {
  // a job's quarry counts whoever or whatever puts it down, so it is never replaced for ever
  for (const t of G.tasks)
    if (
      !t.ok &&
      t.need > t.got &&
      (((t.t === 'hunt' || t.t === 'war') && e.hunt === t.id) ||
        ((by === P0 || by?.crew) && t.t === 'raid' && e.man && t.k === e.f))
    ) {
      t.got++;
      if (by !== P0 && !by?.crew) note('Something else got to it first. It still counts.', 4);
      if (t.got >= t.need) {
        t.ok = 1;
        note('Task ready to turn in: ' + t.name);
      }
    }
}
function splash(b) {
  const o = b.e;
  puff(b.x, b.y, '#6d7a4c', 12);
  puff(b.x, b.y, '#a7b07a', 5);
  ring(b.x, b.y, 44, '#8fb07a');
  foley('wet', clamp(1 - hyp(b.x - G.x, b.y - G.y) / 700, 0, 1));
  if (hyp(b.x - G.x, b.y - G.y) < 44) {
    G.silt = Math.min(100, G.silt + 7 * (1 - clamp(S.env, 0, 80) / 100));
    hits.push({ a: Math.atan2(b.y0 - G.y, b.x0 - G.x), l: 0.9 });
    hurtMe(30 * (1 + threat() * 0.9), pick(['torso', 'torso', 'arms', 'arms', 'legs', 'head']), 0.2, CUT_('gullet'));
  }
  for (const e of ents) if (e.man && !e.fix && hyp(e.x - b.x, e.y - b.y) < 44) hurt(e, 20, o);
}
function blast(b) {
  const r = 108,
    d = hyp(b.x - G.x, b.y - G.y);
  shake = Math.min(12, shake + 11 * clamp(1 - d / 700, 0, 1));
  ring(b.x, b.y, r, '#ffb35c');
  for (let i = 0; i < 26; i++)
    fx.push({
      t: 'em',
      x: b.x + R(-30, 30),
      y: b.y + R(-30, 30),
      z: R(6, 60),
      vx: R(-120, 120),
      vy: R(-120, 120),
      l: R(0.5, 1.4)
    });
  for (let i = 0; i < 9; i++)
    fx.push({
      t: 'sm',
      x: b.x + R(-34, 34),
      y: b.y + R(-34, 34),
      z: R(6, 40),
      vx: R(-30, 30),
      vy: R(-30, 30),
      l: R(0.7, 1.2)
    });
  decal(b.x, b.y, 0.5, '#17100c');
  if (AC?.state === 'running' && G.vol) {
    const v = clamp(1.1 - d / 900, 0.05, 1),
      t = AC.currentTime;
    layerT(t, 96, 0.5, 0.9 * v, 'triangle', 26);
    layerN(t, 900, 0.5, 0.9 * v, 'lowpass');
    layerN(t + 0.1, 300, 1.2, 0.4 * v, 'lowpass');
  }
  if (d < r && los(b.x, b.y, G.x, G.y)) {
    const k = 1 - (d / r) * 0.7;
    hurtMe(40 * k, 'legs', 0.4, CUT_('stoker'));
    if (!G.dead) hurtMe(34 * k, 'torso', 0.4, CUT_('stoker'));
  }
  for (const e of ents)
    if (!e.fix && hyp(e.x - b.x, e.y - b.y) < r) hurt(e, 80 * (1 - (hyp(e.x - b.x, e.y - b.y) / r) * 0.7));
}
function haulTick(dt) {
  for (const b of globs) {
    b.t += dt;
    const q = Math.min(1, b.t / b.T);
    b.x = b.x0 + (b.x1 - b.x0) * q;
    b.y = b.y0 + (b.y1 - b.y0) * q;
    {
      const h0 = (b.h0 ??= hill(b.x0, b.y0)),
        h1 = (b.h1 ??= hill(b.x1, b.y1)),
        hh = hill(b.x, b.y);
      b.z = 30 * (1 - q) + 4 * q * (1 - q) * 58;
      b.up = h0 + (h1 - h0) * q;
      b.gz = b.up + b.z - hh;
    }
    if (q >= 1 || (q > 0.1 && (b.gz < 0 || (b.z < 52 && blockedAt(b.x, b.y))))) {
      b.done = 1;
      splash(b);
      if (G.dead) return;
    }
  }
  if (globs.length) globs = globs.filter(b => !b.done);
  for (const b of booms) {
    b.t -= dt;
    if (rnd() < dt * 40)
      fx.push({
        t: 'em',
        x: b.x + R(-12, 12),
        y: b.y + R(-12, 12),
        z: R(4, 20),
        vx: R(-20, 20),
        vy: R(-20, 20),
        l: R(0.4, 0.9)
      });
    if (b.t <= 0) {
      b.done = 1;
      blast(b);
      if (G.dead) return;
    }
  }
  if (booms.length) booms = booms.filter(b => !b.done);
}
// where it is going to land: the ground there goes dark, more and more of it
function spitMark(e, r, q) {
  X.save();
  X.translate(e[0], e[1]);
  X.scale(1, 0.6);
  const g = X.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(6,8,5,${0.2 + q * 0.4})`);
  g.addColorStop(0.72, `rgba(10,13,8,${0.14 + q * 0.38})`);
  g.addColorStop(0.9, `rgba(128,122,78,${0.08 + q * 0.26})`);
  g.addColorStop(1, 'rgba(10,12,8,0)');
  X.fillStyle = g;
  X.fillRect(-r, -r, r * 2, r * 2);
  X.restore();
}
// a clot of it, stretched by the throw, with strings and beads coming off the back
function spitArt(b, p) {
  const L = lit(b.x, b.y).map(v => v + 0.1),
    o = b.p0 || p,
    dx = p[0] - o[0],
    dy = p[1] - o[1],
    v = Math.hypot(dx, dy) || 1,
    a = (b.a_ = v > 0.4 ? Math.atan2(dy, dx) : b.a_ || 0),
    wob = Math.sin(tick * 23 + b.T * 40);
  b.p0 = p;
  X.save();
  X.translate(p[0], p[1]);
  X.rotate(a);
  X.fillStyle = tint('#20241a', L);
  X.beginPath();
  X.moveTo(8, 0.6);
  X.bezierCurveTo(8.4, -5 - wob, 0, -6.4, -6, -3.4);
  X.bezierCurveTo(-11, -1.6, -15, -1.2 + wob, -22, 0.6 * wob);
  X.bezierCurveTo(-15, 1.2, -11, 2.8, -6, 4.2 + wob * 0.6);
  X.bezierCurveTo(1, 6.4, 7.6, 5, 8, 0.6);
  X.fill();
  X.fillStyle = tint('#4b4a35', L);
  X.beginPath();
  X.ellipse(0.5, -2.2, 4.6, 1.7, -0.12, 0, 7);
  X.ellipse(-7, -0.2, 2.4, 0.8, 0.1, 0, 7);
  X.fill();
  X.fillStyle = tint(
    '#b9b594',
    L.map(q => q + 0.15)
  );
  X.fillRect(2, -3.6, 2.2, 0.9);
  X.fillStyle = tint('#20241a', L);
  for (let i = 0; i < 2 + LV; i++) {
    const r = 1.7 - i * 0.3;
    X.beginPath();
    X.arc(-26 - i * 7 + wob, Math.sin(tick * 9 + i * 2) * 2.4 + i, r, 0, 7);
    X.fill();
  }
  X.restore();
}
function haulAir() {
  for (const b of globs)
    if (b.x !== undefined) {
      const p = iso(b.x, b.y, b.gz ?? b.z),
        g = iso(b.x, b.y),
        e = iso(b.x1, b.y1),
        q = b.t / b.T;
      spitMark(e, (b.r || 44) * 0.9, q);
      X.fillStyle = '#0006';
      X.beginPath();
      X.ellipse(g[0], g[1], 7, 4, 0, 0, 7);
      X.fill();
      spitArt(b, p);
    }
  for (const b of booms) {
    const e = iso(b.x, b.y),
      k = 1 - b.t / 1.2,
      f = calm ? 0.7 : 0.5 + 0.5 * Math.sin(tick * (10 + k * 30));
    X.strokeStyle = `rgba(255,140,60,${0.35 + 0.5 * f})`;
    X.lineWidth = 2.5;
    X.beginPath();
    X.ellipse(e[0], e[1], 108 * 0.82, 108 * 0.5, 0, 0, 7);
    X.stroke();
    X.fillStyle = `rgba(255,120,40,${0.1 + 0.16 * f})`;
    X.fill();
  }
}
{
  drawAir.after(() => {
    haulAir();
  });
  const c0 = creature;
  creature = (e, L) => (['gullet', 'spindle', 'stoker'].includes(e.k) ? creature3(e, L) : c0(e, L));
}
function creature3(e, L) {
  const s = (e.step || 0) / 9,
    fall = e.fall || 0,
    Q = rig(e.x, e.y, e.ang, 0),
    q = (f, r, z) => Q(f, r + fall * 5, Math.max(2, z * (1 - fall * 0.8))),
    sw = a => Math.sin(s + a) * (1 - fall),
    LL = L.map(v => v * (e.hurt > 0 ? 1.7 : 1));
  if (e.k === 'gullet') {
    const w = e.wind > 0 ? 1 - e.wind / 0.6 : 0,
      br = Math.sin(tick * 2.4 + e.id) * 1.2 * (1 - fall),
      up_ = w * 9,
      C = '#5b6a4a';
    for (const [f, r, a] of [
      [-10, 10, 3.1],
      [-10, -10, 0]
    ]) {
      const k = sw(a) * 6;
      tube(
        [
          q(f + 4, r * 0.8, 13),
          q(f - 2 + k * 0.3, r * 1.75, 13),
          q(f - 5 + k * 0.6, r * 1.6, 5),
          q(f + 3 + k, r * 1.75, 1.4)
        ],
        [6, 4.8, 3.2, 2],
        '#4b573a',
        LL
      );
      for (const d of [-3, 0, 3])
        tube([q(f + 2 + k, r * 1.75, 1.2), q(f + 9 + k, r * 1.75 + d, 0.8)], [1, 0.6], '#6d7c56', LL);
    }
    for (const [f, r, a] of [
      [8, 9, 0],
      [8, -9, 3.1]
    ]) {
      const k = sw(a) * 6;
      tube(
        [q(f, r * 0.8, 15 + up_ * 0.6), q(f + 1 + k * 0.4, r * 1.75, 10 + up_ * 0.3), q(f + 4 + k, r * 1.6, 1.4)],
        [4.6, 3.6, 2.3],
        '#4b573a',
        LL
      );
      for (const d of [-3, 0, 3])
        tube([q(f + 4 + k, r * 1.6, 1.2), q(f + 10 + k, r * 1.6 + d, 0.8)], [1, 0.6], '#6d7c56', LL);
    }
    skin(
      [
        hoop(q, 7, 8, 5, -8),
        hoop(q, 13, 13.5 + br * 0.4, 12, -5),
        hoop(q, 11, 11.5, 20 + up_ * 0.4, -3),
        hoop(q, 6, 7, 25 + up_ * 0.6, 0)
      ],
      C,
      LL,
      0,
      1,
      () => {
        for (let i = 0; i < 5; i++) crease(q(-15 + i * 5, 10, 18), q(-15 + i * 5, 12, 8), -1.6, C, LL, 0.62, 1);
      }
    );
    skin(
      [
        hoop(q, 7 + w * 3, 9 + w * 3, 5 + up_ * 0.5, 12),
        hoop(q, 9 + w * 4 + br * 0.3, 11 + br * 0.5 + w * 4, 11 + up_, 12),
        hoop(q, 7.5, 9.5, 18 + up_, 12)
      ],
      '#a2a87c',
      LL,
      3,
      1.02,
      () => {
        for (const r of [-6, -2, 2, 6])
          crease(q(20, r, 17 + up_), q(19, r * 0.8, 5 + up_ * 0.5), r * 0.2, '#767d52', LL, 0.85, 1);
      }
    ); // the throat fills before it spits
    skin(
      [hoop(q, 7, 9.6, 18 + up_, 12), hoop(q, 7.5, 9.2, 21.5 + up_, 11), hoop(q, 4.5, 6, 25 + up_, 8)],
      '#64744f',
      LL,
      5
    );
    quad(
      [q(20, -8, 19 + up_), q(20, 8, 19 + up_), q(19.4, 6.4, 17.4 - w * 7 + up_), q(19.4, -6.4, 17.4 - w * 7 + up_)],
      '#2a120e',
      LL,
      1,
      8
    );
    for (const r of [-1, 1]) {
      ball(q(12, r * 6.4, 26.5 + up_), 3.5, '#6d7c56', LL, 6);
      ball(q(14.2, r * 7, 27.4 + up_), 2, '#e6d27a', [1.1, 1.1, 1.1], 8);
      const a = q(15.6, r * 7.3, 27.6 + up_);
      PT.push([
        a[2] + 10,
        () => {
          X.fillStyle = '#15100a';
          X.beginPath();
          X.ellipse(a[0], a[1], 1.3, 0.5, 0, 0, 7);
          X.fill();
        }
      ]);
    }
    for (let i = 0; i < 11; i++)
      ball(
        q(-15 + i * 2, Math.sin(i * 2.3) * 7, 22.5 - Math.abs(i - 6) * 0.7 + up_ * 0.4),
        1 + (i % 3) * 0.45,
        i % 2 ? '#8a5a38' : '#77865c',
        LL,
        5
      );
  }
  if (e.k === 'spindle') {
    const low = e.wind > 0 ? 7 : 0,
      air_ = e.leap > 0 ? Math.sin((1 - e.leap / 0.4) * 3.14) * 34 : 0,
      h = 19 - low + air_,
      P = (f, r, z) => q(f, r, z);
    for (const r of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const f = 11 - i * 7,
          k = sw(i * 1.6 + (r > 0 ? 0 : 3.1)) * 6,
          kn = P(f * 1.3, r * 15, h + 15 - i),
          mid = P(f * 1.65 + k * 0.5, r * 21, h * 0.5 + 5),
          ft = P(f * 1.9 + k, r * 25, air_ ? h - 10 : 1);
        tube([P(f * 0.5, r * 4, h), P(f * 0.9, r * 9, h + 10), kn], [2, 1.7, 1.3], '#7d766f', LL, r);
        tube([kn, mid, ft], [1.35, 1, 0.35], '#aca59d', LL, r);
        ball(kn, 1.55, '#5a3f2b', LL, r + 0.5);
      }
    skin(
      [hoop(P, 7, 5.6, h - 2, -8), hoop(P, 9.5, 7.6, h + 3, -8.5), hoop(P, 6.6, 5.2, h + 9, -9.5)],
      '#6d4a33',
      LL,
      1
    );
    for (let i = 0; i < 6; i++) {
      const f = -15 + i * 2.6,
        r = 6.8 - Math.abs(i - 2.6) * 0.8;
      tube(
        [P(f, -r, h + 4), P(f - 0.6, 0, h + 10.4 - Math.abs(i - 2.6) * 0.7), P(f, r, h + 4)],
        [0.8, 0.95, 0.8],
        i % 2 ? '#3a2a22' : '#241b19',
        LL,
        3 + i * 0.1
      );
    } // ridged plates
    tube([P(-3, 0, h + 2), P(4, 0, h + 2.4), P(10, 0, h + 1)], [3.4, 4.6, 3.4], '#57514b', LL, 2);
    tube([P(-16, 0, h + 3), P(-22, sw(0) * 2, h - 2), P(-29, sw(0) * 5, h - 9)], [0.6, 0.5, 0.3], '#c9c2b8', LL);
    for (const r of [-1, 1]) {
      tube([P(11, r * 2.4, h), P(16.6, r * 3.4, h - 2), P(17.4, r * 1.2, h - 8)], [1.3, 1, 0.25], '#d9d3ca', LL, 4);
      for (const g of [0, 1]) ball(P(11.6, r * (1.3 + g * 1.8), h + 3.6 - g), 0.95, '#ff7450', [1.1, 1.1, 1.1], 6);
    }
  }
  if (e.k === 'stoker') {
    const f0 = 0.7 + 0.3 * Math.sin(tick * 7 + e.id),
      hot = fall ? Math.max(0.2, 1 - fall * 0.4) : 1,
      hz = [1.1 * hot, 0.6 * hot * f0 + 0.25, 0.25],
      C = '#3f3735',
      ln = e.wind > 0 ? 4 : 0,
      B = (f, r, z) => q(f + ((z - 22) / 30) * ln, r, z);
    for (const r of [-1, 1]) {
      const k = sw(r * 1.57) * 7;
      tube([q(0, r * 7, 25), q(k * 0.5 + 1, r * 8.4, 13), q(k - 0.4, r * 8.4, 3)], [5.6, 4.4, 3.2], '#322c2a', LL);
      tube([q(k - 3, r * 8.4, 2.4), q(k + 8, r * 8.8, 2)], [3.2, 2.7], '#1c1817', LL, 0.5);
    }
    const R_ = [
      hoop(B, 10, 11, 20),
      hoop(B, 13.5, 14.5, 28),
      hoop(B, 14, 15, 38),
      hoop(B, 11, 13, 47),
      hoop(B, 6, 8, 53)
    ];
    skin(R_, C, LL, 1, 1.05, () => {
      for (const i of [1, 2, 3]) {
        crease(R_[i][2], R_[i][10], 0, '#6f5d4c', LL, 1, 2);
        crease([R_[i][2][0], R_[i][2][1] + 1.6], [R_[i][10][0], R_[i][10][1] + 1.6], 0, '#1b1615', LL, 1, 0.8);
      }
      for (let i = 0; i < 12; i += 2) {
        const p = R_[2][i];
        X.fillStyle = tint('#a08a70', LL);
        X.beginPath();
        X.arc(p[0], p[1] - 3, 0.8, 0, 7);
        X.fill();
      }
    });
    quad([B(14, -7.6, 27), B(14, 7.6, 27), B(13.4, 7, 42), B(13.4, -7, 42)], '#5a4c42', LL, 1, 6);
    quad([B(14.6, -6, 28.6), B(14.6, 6, 28.6), B(14, 5.6, 40.4), B(14, -5.6, 40.4)], '#1a0d08', LL, 1, 7);
    for (let i = 0; i < 5; i++) {
      const y0 = -4.6 + i * 2.3,
        t = 34 + Math.sin(tick * 9 + i * 2) * 2.6 * (1 - fall) + (i % 2) * 2;
      tube(
        [B(15, y0, 29.6), B(15, y0 + Math.sin(tick * 6 + i) * 0.6, (29.6 + t) / 2), B(15, y0, t)],
        [1.5, 1.2, 0.3],
        i % 2 ? '#ffb04a' : '#e2561c',
        hz,
        9
      );
    }
    for (const r of [-3.6, -1.2, 1.2, 3.6]) tube([B(15.6, r, 28.6), B(15, r, 40.4)], [0.5, 0.5], '#2a211d', LL, 11);
    for (const r of [-1, 1]) {
      const h_ = B(20, r * 12, 26 + sw(r) * 3);
      tube([B(0, r * 12, 46), B(7 + sw(r) * 3, r * 18, 35), h_], [5, 4, 3], '#38312f', LL, 1);
      ball(B(0, r * 12, 46), 5.4, '#4a413d', LL, 1.4);
      ball(h_, 3.2, '#5b4a40', LL, 3.6);
    }
    tube([B(12, 12, 14), B(20, 12, 26), B(29, 11.4, 48)], [1.2, 1.2, 1.1], '#7a5a3c', LL, 4);
    quad(
      [B(27, 7, 46), B(28, 11.4, 44), B(27, 15.6, 46), B(31, 15, 56), B(33, 11.4, 59), B(31, 7.6, 56)],
      '#77736e',
      LL,
      1,
      5
    );
    const T = B;
    tube([T(2, 0, 50), T(3.4, 0, 57), T(5, 0, 54)], [4.4, 5, 3.6], '#b9a98f', LL, 3);
    skin([hoop(T, 6.4, 6.2, 59, 2), hoop(T, 5.6, 5.4, 63, 1.6), hoop(T, 3, 3, 65.6, 1)], '#2b2725', LL, 5);
    quad([T(6, -5, 60), T(6, 5, 60), T(12, 3, 58.6), T(12, -3, 58.6)], '#2b2725', LL, 0.9, 6);
    for (const r of [-1, 1]) ball(T(8, r * 2.4, 56.8), 1.25, '#ffb35c', [1.1, 1.1, 1.1], 8);
    tube([B(-11, 6, 40), B(-14, 6, 52), B(-14.4, 6, 68)], [3, 2.8, 2.6], '#4a4341', LL, -1);
    tube([B(-14.4, 6, 66.6), B(-14.4, 6, 69.4)], [3.3, 3.3], '#5d524c', LL, 0);
  }
  beastKit(e, q, LL, sw);
  flushParts();
}

/* ---------- the chest in every base ---------- */
const chestOf = f => (G.chest[f] ??= []),
  chestCap = f => S.carry * 5 * (houseOwned(f ?? view?.f) ? 2 : 1),
  chestKg = f => chestOf(f).reduce((a, i) => a + kgOf(i), 0);
function stow(i) {
  // returns how much went in
  const L = chestOf(view.f),
    one = kgOf(i) / (i.n || 1),
    room = chestCap() - chestKg(view.f);
  if (i.t === 'quest' || ITEMS[i.k]?.t === 'quest') return 0;
  const n = i.id ? (kgOf(i) <= room ? 1 : 0) : Math.min(i.n, Math.floor(room / one + 1e-6));
  if (n < 1) return 0;
  if (i.id) {
    G.inv = G.inv.filter(o => o !== i);
    delete i.gx;
    L.push(i);
  } else {
    take(i.k, n);
    give(i.k, n, L);
  }
  return n;
}
const BASIC = i =>
  ['med', 'food'].includes(ITEMS[i.k]?.t) ||
  isBlade(i.k) ||
  ['matches', 'batt', 'whet', 'chalk', 'tin', 'alcohol', 'perox'].includes(i.k) ||
  ITEMS[i.k]?.t === 'sound' ||
  (ITEMS[i.k]?.t === 'ammo' && G.guns.some(g => g && GUNS[g.k].cal === ITEMS[i.k].cal));
function stowAll(keep) {
  let n = 0,
    left = 0;
  for (const i of [...G.inv]) {
    if (ITEMS[i.k]?.t === 'quest' || (keep && BASIC(i))) continue;
    const had = i.n || 1,
      q = stow(i);
    if (q) n++;
    if (q < had) left++;
  }
  msg = left ? 'The chest is full. Some of it stayed in your pack.' : n ? 'All stowed.' : 'Nothing to stow.';
  if (n) foley('wood', 1);
}
Object.assign(ACT, {
  stowall() {
    stowAll(0);
  },
  stowkeep() {
    stowAll(1);
  },
  lock(v) {
    const i = find(v);
    if (!i) return;
    const s = stow(i);
    msg = s ? '' : ITEMS[i.k]?.t === 'quest' ? 'Better keep that on you.' : 'The chest is full.';
    if (s) foley(i, 0.7);
    sel = null;
  },
  unlock(n) {
    const L = chestOf(view.f),
      i = L[n];
    if (!i) return;
    L.splice(n, 1);
    delete i.gx;
    i.id ? G.inv.push(i) : give(i.k, i.n);
    foley(i, 0.7);
    msg = '';
  },
  unlockall() {
    const L = chestOf(view.f);
    for (const i of L) {
      delete i.gx;
      i.id ? G.inv.push(i) : give(i.k, i.n);
    }
    L.length = 0;
    foley('wood', 0.9);
    msg = 'Emptied into your pack.';
  }
});
VIEW.chest = () => {
  const f = view.f,
    L = chestOf(f),
    kg = chestKg(f),
    cap = chestCap();
  return `<div class="ph"><span class="trk" aria-hidden="true"></span><h2>Your chest</h2><div class="kg"><i class="bar ${kg > cap * 0.9 ? 'bad' : ''}"><b style="width:${clamp((kg / cap) * 100, 0, 100)}%"></b></i><span>${kg.toFixed(1)} / ${cap.toFixed(0)} kg</span></div></div><div class="acts chb">${btn('stowall', 'Deposit all', '', '', !G.inv.length, 'go')}${btn('stowkeep', 'Deposit, keep supplies')}${btn('unlockall', 'Take all', '', '', !L.length)}${btn('sort', 'Sort')}</div><p><small>Tap anything to move it across. What you wear and the guns in your hands stay on you. Each base keeps its own chest.</small></p><div class="lt_ ch_"><section><h3>Chest</h3>${gridOf(L, 'chest', 5)}</section><section><div class="ph"><h3>Pack</h3>${weightBar()}</div>${gridOf(G.inv, 'inv', 5)}</section></div>`;
};

/* ---------- one tap: take apart, or sell the lot ---------- */
let QT = 0;
const stripsWell = i => i.gun || i.suit || i.hat || i.pack || i.hide;
const canStrip = i => i.gun || i.suit || i.hat || i.pack || i.hide || i.part;
ACT.qt = () => {
  QT = QT ? 0 : 1;
  sel = null;
  filt = 'all';
  msg = QT ? 'Tap anything lit up to take it apart. What you are wearing is safe.' : '';
};
ACT.qs = () => {
  ACT.set('qs');
  sel = null;
  msg = SET.qs ? 'Tap anything to sell the whole stack.' : '';
};
{
  const o0 = openPanel;
  openPanel = (v, t) => {
    QT = 0;
    o0(v, t);
  };
  const t0 = ACT.tab;
  ACT.tab = v => {
    QT = 0;
    t0(v);
  };
  const s0 = ACT.strip;
  ACT.strip = v => {
    const i = find(v);
    if (!i) return;
    const nm = nameOf(i).toLowerCase();
    s0(v);
    if (i.part) msg = `Broke up the ${nm} for scrap.`;
  };
}
