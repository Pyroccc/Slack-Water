// Slack Water: silt crabs, boars, quarry you can pick out, turn-ins that lead to the next one, and what good gear looks like once somebody has died in it.

/* ---------- two more things that live here ---------- */
Object.assign(BEASTS, {
  crab: { name: 'Silt crab', hp: 62, sp: 118, dmg: 8, r: 12, col: '#5a5247', drop: 'shellp', pack: 4, cd: 1.4 },
  boar: { name: 'Quillback', hp: 250, sp: 124, dmg: 16, r: 17, col: '#43342b', drop: 'meat', pack: 1, cd: 1.6 }
});
Object.assign(BEASTLORE, {
  crab: 'They come in a cluster and spit in turns. The spit does not hurt you, it fills you with silt, so keep changing direction. Get close and they vent gas, which does both.',
  boar: 'A prospect hog that grew umbrella ribs. It rattles, then throws quills that bend toward you: keep moving and turn late, or put something solid in the way. Then it paws the ground and charges. If it hits a wall it is dizzy for a few seconds, and that is your chance.'
});
CUTS.add('a Silt crab').add('a Quillback');
BSZ.crab = [104, 0.66];
BSZ.boar = [176, 0.7];
CALL.crab = ['#8fd08a', 5, 9];
CALL.boar = ['#c79a74', 6, 10];
LONER.crab = 'the Tollgate Queen';
LONER.boar = 'Old Prospect';
ITEMS.shellp = { name: 'Shell plate', kg: 0.2, val: 75, t: 'trophy', d: 'From a Silt crab.' };
MATK.shellp = 'plate';
ART.shellp = () =>
  pa('M5 26Q7 9 20 7Q33 9 35 26L28 33H12Z', '#6d6252') +
  ln('M20 8v24M12 12l4 20M28 12l-4 20', '#0006', 1.5) +
  ci(14, 19, 1.8, '#9fd08f') +
  ci(26, 19, 1.8, '#9fd08f');
UNIQUE.crab = 'u_crab';
ITEMS.u_crab = {
  name: 'Black claw',
  kg: 0.3,
  val: 420,
  t: 'rare',
  d: 'Still opens and shuts if you leave it in the dark.'
};
MATK.u_crab = 'bell';
ART.u_crab = () =>
  pa('M8 34Q4 18 16 8Q14 18 20 21Q24 12 34 9Q36 24 26 32Q18 38 8 34Z', '#2f2b2a') +
  ln('M12 30Q12 20 16 14M24 28Q30 22 32 14', '#fff4', 1.6);
Object.assign(HIDES, {
  h_crab: {
    name: 'Crab shell',
    kg: 1.1,
    val: 820,
    d: 'Light for what it stops, and silt slides off it.',
    fx: { armor: 6, silt: 0.05 }
  },
  h_boar: { name: 'Quillback hide', kg: 1.6, val: 940, d: 'Thick at the shoulder, where it matters.', fx: { armor: 9 } }
});
HIDEC.h_crab = '#6d6252';
HIDEC.h_boar = '#4a382d';
for (const k of ['h_crab', 'h_boar']) {
  ART[k] = () => hideArt(k);
  const like = SIZE.h_gullet;
  if (like) SIZE[k] = like;
  if (MATK.h_gullet) MATK[k] = MATK.h_gullet;
}

let gases = [];
const GASR = 84;
function ventGas(e) {
  gases.push({ x: e.x, y: e.y, l: 3.4, T: 3.4, e });
  foley('wet', clamp(1.2 - hyp(e.x - G.x, e.y - G.y) / 500, 0.1, 0.8));
  if (AC?.state === 'running' && G.vol)
    layerN(AC.currentTime, 1500, 0.8, clamp(0.3 - hyp(e.x - G.x, e.y - G.y) / 1600, 0.02, 0.3), 'bandpass', 0.7);
}
function laneOf(e) {
  let t = 30;
  const c = Math.cos(e.ca),
    s = Math.sin(e.ca);
  while (t < 560 && !blockedAt(e.x + c * t, e.y + s * t)) t += 10;
  return t;
}
{
  const m0 = beastMove;
  beastMove = (e, dt, d, dx, dy, pd) => {
    const still_ = { x: e.x, y: e.y, sp: 0 };
    if (e.k === 'crab') {
      e.bite = 1;
      e.gas = (e.gas ?? R(0.2, 1)) - dt;
      if (e.vent > 0) {
        e.vent -= dt;
        e.wind = e.vent;
        if (e.vent <= 0) {
          ventGas(e);
          e.gas = R(5, 7.5);
          e.cd = Math.max(e.cd, 1);
        }
        return still_;
      }
      if (e.wind > 0) {
        e.wind -= dt;
        if (e.wind <= 0) {
          const q = clamp(d, 60, 430),
            T_ = 0.38 + q / 480,
            lead = e.tgt === P0 ? clamp(T_ * 0.85, 0, 1) : 0,
            a = Math.atan2(dy + (G.vy_ || 0) * lead, dx + (G.vx_ || 0) * lead) + R(-0.09, 0.09);
          globs.push({
            x0: e.x,
            y0: e.y,
            x1: e.x + Math.cos(a) * q,
            y1: e.y + Math.sin(a) * q,
            t: 0,
            T: T_,
            e,
            r: 36,
            silt: 1
          });
          e.cd = R(1.9, 3.2) - threat() * 0.5;
          foley('wet', clamp(1 - pd / 700, 0.1, 0.7));
        }
        return still_;
      }
      if (e.see && d < 92 && e.gas <= 0) {
        e.vent = 0.55;
        e.wind = 0.55;
        wave(e.x, e.y, '#8fd08a', 0.7);
        return still_;
      }
      if (
        e.see &&
        e.cd <= 0 &&
        d < 420 &&
        ents.filter(o => o.k === 'crab' && o !== e && o.wind > 0 && !(o.vent > 0) && hyp(o.x - e.x, o.y - e.y) < 260)
          .length < 2
      ) {
        e.wind = 0.5;
        return still_;
      }
      if (e.see && d < 130 && e.tgt === P0 && !((e.pin = (e.pin ?? 0.4) - dt) > 0)) {
        if (d > e.r + 22) return { x: e.lx, y: e.ly, sp: 172 };
        pinch(e);
        return still_;
      }
      if (e.see && d < 120) return { x: e.x - dx * 0.6 - dy * e.side, y: e.y - dy * 0.6 + dx * e.side, sp: 96 };
      if (e.see && d < 270) return { x: e.x - dy * e.side, y: e.y + dx * e.side, sp: 84 };
      return null;
    }
    if (e.k === 'boar') {
      e.bite = 0.3;
      if (e.dz > 0) {
        e.dz -= dt;
        e.ang = e.ca + Math.sin(tick * 5) * 0.25;
        if (e.dz <= 0) e.cd = R(0.5, 0.9);
        return still_;
      }
      if (e.run_ > 0) {
        e.run_ -= dt;
        e.ang = e.ca;
        e.mem = Math.max(e.mem || 0, 0.6);
        if (e.run_ > 0.85 && d > 60)
          e.ca += clamp(
            Math.atan2(Math.sin(Math.atan2(dy, dx) - e.ca), Math.cos(Math.atan2(dy, dx) - e.ca)),
            -1.5 * dt,
            1.5 * dt
          );
        const c = Math.cos(e.ca),
          s = Math.sin(e.ca),
          sp = 560;
        if (e.px !== undefined) {
          const went = (e.x - e.px) * c + (e.y - e.py) * s;
          e.jam_ = went < e.pd * 0.42 ? (e.jam_ || 0) + 1 : 0;
          if (e.jam_ > 1) {
            e.jam_ = 0;
            return dizzy(e, 3.2);
          }
        }
        if (hyp(e.x - G.x, e.y - G.y) < e.r + 20 && !G.in) {
          hits.push({ a: Math.atan2(e.y - G.y, e.x - G.x), l: 0.9 });
          shove(G, c * 34, s * 34);
          shake = Math.min(12, shake + 8);
          buzz(60);
          hurtMe(beastDmg(e), pick(['legs', 'legs', 'torso']), 0.4, 'a Quillback');
          return dizzy(e, 1.8);
        }
        for (const o of ents)
          if (o !== e && o.man && !o.fix && o.hp > 0 && !(e.f && o.f === e.f) && hyp(e.x - o.x, e.y - o.y) < e.r + 18) {
            hitv = [c * 700, s * 700];
            hurt(o, 46, e);
            hitv = null;
            shove(o, c * 26, s * 26);
            return dizzy(e, 1.8);
          }
        if (rnd() < dt * 30)
          fx.push({ t: 'sm', x: e.x - c * 16, y: e.y - s * 16, z: 4, vx: R(-20, 20), vy: R(-20, 20), l: R(0.4, 0.8) });
        e.px = e.x;
        e.py = e.y;
        e.pd = sp * dt;
        if (e.run_ <= 0) {
          e.cd = R(1.1, 1.9);
          e.px = undefined;
        }
        return { x: e.x + c * 100, y: e.y + s * 100, sp };
      }
      if (e.wind > 0) {
        const T0 = e.wind;
        e.wind -= dt;
        if (e.wind > 0.24)
          e.ca = Math.atan2(
            dy + (e.tgt === P0 ? (G.vy_ || 0) * 0.22 : 0),
            dx + (e.tgt === P0 ? (G.vx_ || 0) * 0.22 : 0)
          );
        e.ang = e.ca;
        if (Math.floor(T0 / 0.28) !== Math.floor(e.wind / 0.28)) {
          foley('sand', clamp(1 - pd / 500, 0.05, 0.7));
          fx.push({
            t: 'sm',
            x: e.x + Math.cos(e.ca) * 10,
            y: e.y + Math.sin(e.ca) * 10,
            z: 3,
            vx: -Math.cos(e.ca) * 50,
            vy: -Math.sin(e.ca) * 50,
            l: 0.6
          });
        }
        if (e.wind <= 0) {
          e.run_ = 1.25;
          e.px = undefined;
          foley('leather', clamp(1 - pd / 600, 0.05, 0.8));
        }
        return still_;
      }
      {
        const q = quillMove(e, dt, d, dx, dy, pd);
        if (q) return q;
      }
      if (e.see && e.cd <= 0 && d > 70 && d < 400) {
        e.wind = 0.95;
        e.ca = Math.atan2(dy, dx);
        wave(e.x, e.y, '#ff9a6a', 0.9);
        return still_;
      }
      if (e.see && d < 190) return { x: e.x - dx * 0.7 - dy * e.side, y: e.y - dy * 0.7 + dx * e.side, sp: 128 };
      if (e.see && d < 300) return { x: e.x - dy * e.side, y: e.y + dx * e.side, sp: 70 };
      return null;
    }
    return m0(e, dt, d, dx, dy, pd);
  };
}
function dizzy(e, T) {
  e.run_ = 0;
  e.px = undefined;
  e.dz = T;
  const d = hyp(e.x - G.x, e.y - G.y);
  shake = Math.min(12, shake + 5 * clamp(1 - d / 500, 0, 1));
  foley('wood', clamp(1.2 - d / 500, 0.05, 1));
  foley('chop', clamp(1 - d / 500, 0.05, 0.8));
  for (let i = 0; i < 7; i++)
    fx.push({
      t: 'sm',
      x: e.x + Math.cos(e.ca) * 18 + R(-8, 8),
      y: e.y + Math.sin(e.ca) * 18 + R(-8, 8),
      z: R(4, 26),
      vx: R(-40, 40),
      vy: R(-40, 40),
      l: R(0.5, 1)
    });
  return { x: e.x, y: e.y, sp: 0 };
}
{
  const h0 = hurt;
  hurt = (e, d, by, ap) => h0(e, e.k === 'boar' && e.dz > 0 ? d * 1.5 : d, by, ap);
  const t0 = think;
  think = (e, dt) => {
    if (e.k === 'boar' && !e.tgt) {
      e.wind = 0;
      e.run_ = 0;
      e.px = undefined;
      if (e.dz > 0) {
        e.dz -= dt;
        return;
      }
    }
    if (e.k === 'crab' && !e.tgt) {
      e.wind = 0;
      e.vent = 0;
    }
    t0(e, dt);
  };
  const s0 = splash;
  splash = b => {
    if (!b.silt) return s0(b);
    puff(b.x, b.y, '#6d7a4c', 7);
    puff(b.x, b.y, '#a7d07a', 4);
    ring(b.x, b.y, b.r, '#8fd08a');
    const d = hyp(b.x - G.x, b.y - G.y);
    foley('wet', clamp(1 - d / 700, 0, 0.8));
    if (!G.in && d < b.r + 4) {
      const n = 7 * (1 - clamp(S.env, 0, 80) / 100);
      G.silt = Math.min(100, G.silt + n);
      siltHit = 0.9;
      buzz(20);
    }
    for (const e of ents) if (e.man && !e.fix && hyp(e.x - b.x, e.y - b.y) < b.r + 8) hurt(e, 20, b.e);
  };
  stepWorld.after(dt => {
    if (siltHit > 0) siltHit -= dt;
    if (!gases.length) return;
    for (const g of gases) {
      g.l -= dt;
      const k = Math.min(1, (g.T - g.l) * 2.4) * Math.min(1, g.l),
        r = GASR * (0.45 + 0.55 * Math.min(1, (g.T - g.l) * 1.8));
      g.r = r;
      if (!G.in && k > 0.3 && hyp(g.x - G.x, g.y - G.y) < r) {
        G.silt = Math.min(100, G.silt + dt * 7 * (1 - clamp(S.env, 0, 80) / 100));
        g.h = (g.h || 0) + dt;
        if (g.h > 0.5) {
          g.h = 0;
          hurtMe(
            6 * (1 + threat() * 0.8) * (1 - clamp(S.env, 0, 80) / 200),
            pick(['torso', 'head', 'arms']),
            1,
            'a Silt crab'
          );
          if (G.dead) return;
        }
      }
      g.n = (g.n || 0) + dt;
      if (g.n > 0.5) {
        g.n = 0;
        for (const o of ents) if (o.man && !o.fix && o.hp > 0 && hyp(o.x - g.x, o.y - g.y) < r) hurt(o, 6, g.e);
      }
    }
    gases = gases.filter(g => g.l > 0);
  });
  startWorld.after(() => {
    gases = [];
    siltHit = 0;
  });
}
let siltHit = 0;

/* ---------- how they look ---------- */
ART3.crab = (e, L) => crabArt(e, L);
ART3.boar = (e, L) => boarArt(e, L); // kept by pose with the others
function crabArt(e, L) {
  const s = (e.step || 0) / 7,
    fall = e.fall || 0,
    Q = rig(e.x, e.y, e.ang, 0),
    q = (f, r, z) => Q(f, r + fall * 4, Math.max(1.5, z * (1 - fall * 0.75))),
    sw = a => Math.sin(s + a) * (1 - fall),
    LL = L.map(v => v * (e.hurt > 0 ? 1.7 : 1)),
    gas = e.vent > 0 ? 1 - e.vent / 0.55 : 0,
    w = e.wind > 0 && !(e.vent > 0) ? 1 - e.wind / 0.5 : 0,
    br = Math.sin(tick * 2.6 + (e.id || 0)) * 0.6 * (1 - fall),
    up_ = w * 5 + gas * 3 + br,
    C = '#5f574b',
    C2 = '#7d7360';
  for (const r of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const f = 5 - i * 7,
        k = sw(i * 2.1 + (r > 0 ? 0 : 3.1)) * 5;
      tube(
        [q(f, r * 10, 9 + up_ * 0.5), q(f * 1.4 + k * 0.3, r * 19, 15 + up_ * 0.5), q(f * 1.7 + k, r * 25, 1)],
        [2.6, 2.2, 0.7],
        C,
        LL,
        r * 0.5
      );
      ball(q(f * 1.4 + k * 0.3, r * 19, 15 + up_ * 0.5), 2, C2, LL, r * 0.6);
    }
  skin(
    [
      hoop(q, 8, 10, 5 + up_ * 0.6),
      hoop(q, 11.5, 15.5, 9 + up_),
      hoop(q, 11, 14.5, 13.5 + up_, -0.5),
      hoop(q, 7, 9.5, 18 + up_ + gas * 3, -1)
    ],
    C,
    LL,
    1,
    1.08,
    () => {
      for (const r of [-9, -4.5, 0, 4.5, 9])
        crease(q(8.5, r, 15.5 + up_), q(-8.5, r * 0.8, 16.5 + up_), 0, C2, LL, 0.8, 1);
    }
  );
  for (const [f, r, z] of [
    [-3, -5, 19],
    [-3, 5, 19],
    [-7, 0, 18.5],
    [2, 0, 20],
    [-8, 7, 16],
    [-8, -7, 16]
  ])
    ball(q(f, r, z + up_ + gas * 3), 1.5 + gas * 1.8, gas ? '#b8f08a' : '#86a86f', gas ? [1.2, 1.2, 1.2] : LL, 5); // the vents on its back swell before it lets go
  for (const r of [-1, 1]) {
    ball(q(10.5, r * 4, 18 + up_), 1.9, '#d8d28a', [1, 1, 1], 6);
    tube([q(9, r * 3.6, 12 + up_), q(10.5, r * 4, 17 + up_)], [1, 0.9], C2, LL, 4);
    const z = 10 + up_ + w * 9,
      op = 1.6 + w * 2.6 + Math.max(0, Math.sin(tick * 3 + r)) * 0.8;
    tube([q(7, r * 12, 9 + up_), q(15, r * 18, z), q(20, r * 13, z)], [3, 3.2, 3], C, LL, 3);
    ball(q(21, r * 12, z), 4.6, C2, LL, 4);
    tube([q(22, r * 11, z + 1), q(28, r * 9, z + op), q(32, r * 6, z + op * 0.4)], [2.8, 2, 0.5], C2, LL, 5);
    tube([q(22, r * 12, z - 1), q(28, r * 10, z - op), q(31.5, r * 6.5, z - op * 0.3)], [2.4, 1.6, 0.4], C, LL, 4.6);
  }
  beastKit(e, q, LL, sw);
  flushParts();
}
function boarArt(e, L) {
  const s = (e.step || 0) / 11,
    fall = e.fall || 0,
    Q = rig(e.x, e.y, e.ang, 0),
    q = (f, r, z) => Q(f, r + fall * 9, Math.max(2, z * (1 - fall * 0.72))),
    sw = a => Math.sin(s + a) * (1 - fall),
    LL = L.map(v => v * (e.hurt > 0 ? 1.7 : 1)),
    w = e.wind > 0 ? 1 - e.wind / 0.95 : 0,
    run = e.run_ > 0 ? 1 : 0,
    dz = e.dz > 0 ? Math.sin(tick * 6) * 2.4 : 0,
    hd = -w * 5 - run * 6 + (e.dz > 0 ? -3 : 0),
    C = '#4a392e',
    D = '#2f241e',
    paw = w > 0 ? Math.max(0, Math.sin(tick * 14)) * 7 : 0;
  for (const [f, r, a, u] of [
    [-12, 7, 3.1, 0],
    [-12, -7, 0, 0],
    [11, 7, 0, 0],
    [11, -7, 3.1, paw]
  ]) {
    const k = sw(a) * (run ? 10 : 6);
    tube(
      [q(f, r * 0.8, 20), q(f + k * 0.35, r, 11 + u * 0.4), q(f + k + (u ? u * 0.8 : 0), r, 1.6 + u * 0.5)],
      [6, 3.6, 2.4],
      D,
      LL,
      r * 0.2
    );
  }
  skin(
    [
      hoop(q, 13, 6.5, 11, -3),
      hoop(q, 18.5, 10, 17, -2),
      hoop(q, 18.5, 10.5, 25, -0.5),
      hoop(q, 13, 7.5, 32, 2),
      hoop(q, 6, 3.5, 36, 4)
    ],
    C,
    LL,
    1,
    1.05,
    () => {
      for (let i = 0; i < 6; i++) crease(q(-15 + i * 5, 10, 24), q(-17 + i * 5, 9.4, 15), -1.4, D, LL, 0.7, 1);
    }
  );
  {
    const up = Math.min(1, (e.qw > 0 ? 1 - e.qw / 0.6 : 0) + w * 0.7),
      shk = e.qw > 0 ? Math.sin(tick * 70) * 0.9 : 0;
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 6; i++) {
        if (e.rider && i > 1 && i < 5 && j > 0 && j < 4) continue;
        const r = (j - 2) * 4.4,
          f = -17 + i * 5.2 + (j % 2) * 2.4,
          z = 33 + Math.sin(((i + 0.5) / 6) * 3.14) * 6 - Math.abs(j - 2) * 4.2,
          l = 17 + ((i * 7 + j * 5) % 6) - Math.abs(j - 2) * 1.5,
          k = 1 - up * 0.8;
        tube(
          [
            q(f, r, z),
            q(f - l * 0.55 * k + shk, r * (1.25 + up * 0.5), z + l * (0.42 + up * 0.3)),
            q(f - l * k + shk, r * (1.5 + up * 1), z + l * (0.62 + up * 0.62))
          ],
          [1.5, 1.1, 0.25],
          '#cfc0a0',
          LL,
          5 + (j === 2 ? 2 : 0)
        );
        tube(
          [
            q(f - l * 0.7 * k + shk, r * (1.35 + up * 0.7), z + l * (0.5 + up * 0.44)),
            q(f - l * k + shk, r * (1.5 + up), z + l * (0.62 + up * 0.62))
          ],
          [0.95, 0.25],
          '#2a1c16',
          LL,
          5.4 + (j === 2 ? 2 : 0)
        );
      }
  }
  tube([q(-20, 0, 24), q(-25, sw(0) * 2, 19), q(-26, sw(0) * 3, 13)], [1.4, 1, 0.6], D, LL);
  skin(
    [hoop(q, 6, 6.5, 13 + hd, 18, dz), hoop(q, 8.5, 8, 20 + hd, 17, dz), hoop(q, 7, 6.5, 27 + hd, 14.5, dz)],
    '#554235',
    LL,
    4,
    1.05
  );
  tube([q(20, dz, 19 + hd), q(27, dz, 15 + hd), q(32, dz, 13 + hd)], [5.6, 4.4, 3.6], '#554235', LL, 6);
  ball(q(33, dz, 13 + hd), 3.3, '#8a6257', LL, 7);
  for (const r of [-1, 1]) {
    tube(
      [q(27, r * 3.8 + dz, 12.5 + hd), q(31, r * 6.4 + dz, 14 + hd), q(32, r * 6.6 + dz, 20 + hd)],
      [1.5, 1.2, 0.3],
      '#ece2c8',
      LL,
      8
    );
    ball(q(23, r * 5.6 + dz, 22.5 + hd), 1.3, e.wind > 0 || run ? '#ff5a3a' : '#d9b36a', [1.1, 1.1, 1.1], 8);
    quad(
      [
        q(13, r * 5 + dz, 27 + hd),
        q(17, r * 6 + dz, 27 + hd),
        q(13, r * 9.5 + dz, 35 + hd),
        q(12, r * 7 + dz, 31 + hd)
      ],
      D,
      LL,
      1,
      5
    );
  }
  beastKit(e, q, LL, sw);
  if (e.rider) return tackOn(e, q, LL, hd, dz, sw);
  flushParts();
}
function drawWild() {
  // lanes, gas and stars
  for (const e of ents)
    if (e.k === 'boar' && e.hp > 0 && (e.wind > 0 || e.run_ > 0) && hyp(e.x - G.x, e.y - G.y) < 700) {
      const lock = e.wind <= 0.24 || e.run_ > 0,
        w = e.wind > 0 ? 1 - e.wind / 0.95 : 1,
        n = laneOf(e),
        c = Math.cos(e.ca),
        s = Math.sin(e.ca),
        P = (t, r) => iso(e.x + c * t - s * r, e.y + s * t + c * r),
        a = [P(20, -15), P(n, -15), P(n, 15), P(20, 15)];
      X.save();
      X.fillStyle = `rgba(255,${lock ? 84 : 150},60,${(0.08 + 0.16 * w) * (e.run_ > 0 ? 0.5 : 1)})`;
      X.strokeStyle = `rgba(255,${lock ? 96 : 170},70,${0.25 + 0.45 * w})`;
      X.lineWidth = lock ? 2.5 : 1.5;
      X.beginPath();
      a.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      X.closePath();
      X.fill();
      X.stroke();
      X.lineCap = 'round';
      for (let t = 50 + (calm ? 0 : (tick * 160) % 60); t < n - 16; t += 60) {
        X.beginPath();
        X.moveTo(...P(t - 8, -8));
        X.lineTo(...P(t, 0));
        X.lineTo(...P(t - 8, 8));
        X.stroke();
      }
      X.restore();
    }
  for (const g of gases) {
    const r = g.r || 20,
      al = Math.min(1, g.l) * Math.min(1, (g.T - g.l) * 3);
    X.save();
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + (calm ? 0 : tick * 0.35) * (i % 2 ? 1 : -1),
        q = r * (i ? 0.25 + (i % 4) * 0.17 : 0),
        p = iso(g.x + Math.cos(a) * q, g.y + Math.sin(a) * q, 10 + (i % 3) * 9),
        z = r * (0.42 + (i % 3) * 0.08),
        h = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], z);
      h.addColorStop(0, `rgba(150,196,96,${0.3 * al})`);
      h.addColorStop(1, 'rgba(110,150,80,0)');
      X.fillStyle = h;
      X.fillRect(p[0] - z, p[1] - z, z * 2, z * 2);
    }
    const p = iso(g.x, g.y);
    X.strokeStyle = `rgba(170,220,110,${0.5 * al})`;
    X.lineWidth = 1.5;
    X.beginPath();
    X.ellipse(p[0], p[1], r * 0.82 * 1.2, r * 0.5 * 1.2, 0, 0, 7);
    X.stroke();
    X.restore();
  }
  for (const e of ents)
    if (e.dz > 0 && e.hp > 0) {
      const p = iso(e.x + Math.cos(e.ca) * 16, e.y + Math.sin(e.ca) * 16, 46);
      X.save();
      X.fillStyle = '#ffe07a';
      X.strokeStyle = '#17100e';
      X.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const a = tick * 4 + i * 1.571,
          x = p[0] + Math.cos(a) * 15,
          y = p[1] + Math.sin(a) * 5;
        X.beginPath();
        for (let j = 0; j < 10; j++) {
          const b = j * 0.628 - 1.57,
            q = j % 2 ? 1.7 : 4;
          X.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q);
        }
        X.closePath();
        X.stroke();
        X.fill();
      }
      X.restore();
    }
}
{
  drawAir.after(() => {
    drawWild();
  });
}

/* ---------- the ones a job is about ---------- */
let QM = [];
const questFoe = o =>
  !o.role &&
  !o.crew &&
  o.hp > 0 &&
  G.tasks.some(
    t =>
      !t.ok &&
      (t.t === 'hunt' || t.t === 'war' ? o.hunt === t.id : t.t === 'raid' && o.man && !o.fix && !o.tur && o.f === t.k)
  );
{
  drawDueArrows.after(() => {
    if (running)
      for (const o of QM) {
        const top = o.man
            ? 30
            : { lark: 12, mule: 38, wader: 34, gullet: 20, spindle: 20, crab: 12, boar: 22 }[o.k] || 32,
          w = o.man ? 21 : o.r + (o.k === 'crab' ? 26 : 16),
          [x, y] = toScreen(o.x, o.y, top),
          k = (w * zoom) / 1.2,
          b = calm ? 0 : Math.sin(tick * 2.4) * 1.5;
        X.save();
        X.lineCap = X.lineJoin = 'round';
        for (const [c, l] of [
          ['#0b120cb0', 4],
          ['#8fe0a0', 1.8]
        ]) {
          X.strokeStyle = c;
          X.lineWidth = l;
          X.globalAlpha = 0.62;
          X.beginPath();
          for (const s of [-1, 1]) {
            X.moveTo(x + s * (k + 6 + b), y - 7);
            X.lineTo(x + s * (k + b), y);
            X.lineTo(x + s * (k + 6 + b), y + 7);
          }
          X.stroke();
        }
        X.restore();
      }
    QM = [];
    if (siltHit > 0 && running) {
      const [x, y] = toScreen(G.x, G.y, stance ? 66 : 86);
      X.save();
      X.globalAlpha = Math.min(1, siltHit * 2);
      X.font = '800 15px Barlow, sans-serif';
      X.textAlign = 'center';
      X.lineWidth = 4;
      X.strokeStyle = '#0b090a';
      const u = (1 - siltHit) * 12;
      X.strokeText('+ Silt', x + 34, y + 20 - u);
      X.fillStyle = '#b6f07a';
      X.fillText('+ Silt', x + 34, y + 20 - u);
      X.restore();
    }
  });
}

/* ---------- getting paid: a burst of gold, then on to the next one ---------- */
let payBox = null;
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('[data-a="turnin"],[data-a="hand"],[data-a="perk"]');
    if (b) payBox = boxOf(b);
  },
  true
);
function goldBurst(b) {
  if (!b) return;
  const cx = b.left + b.width / 2,
    cy = b.top + b.height / 2,
    h = document.createElement('i');
  h.className = 'ghalo';
  Object.assign(h.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  document.body.append(h);
  const L = [h];
  if (!calm)
    for (let i = 0; i < 30; i++) {
      const s = document.createElement('i'),
        a = R(0, 6.283),
        d = R(46, 150);
      s.className = 'bit';
      s.style.cssText = `left:${cx + R(-0.45, 0.45) * b.width}px;top:${cy + R(-0.3, 0.3) * b.height}px;background:${pick(['#ffcf4a', '#ffe28a', '#e8a92c', '#fff3c4'])};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d * 0.75 + 26}px;--r:${R(-400, 400)}deg;--t:${R(0.55, 1.05)}s;${i % 3 ? '' : 'border-radius:50%;'}`;
      document.body.append(s);
      L.push(s);
    }
  setTimeout(() => L.forEach(s => s.remove()), 1150);
}
const chime = () => {
  if (AC?.state === 'running' && G.vol) {
    const T = AC.currentTime + 0.02;
    [659, 831, 988, 1319].forEach((q, i) => {
      layerT(T + i * 0.055, q, 0.5, 0.09, 'triangle');
      layerT(T + i * 0.055, q * 2, 0.3, 0.03);
    });
  }
};
{
  const p0 = ACT.perk;
  ACT.perk = k => {
    const n = perk(k),
      box = payBox;
    payBox = null;
    p0(k);
    if (perk(k) > n) {
      goldBurst(box);
      chime();
      buzz(25);
    }
  };
}
{
  const t0 = turnIn;
  turnIn = t => {
    const n = G.done,
      f = t?.f,
      box = payBox;
    payBox = null;
    t0(t);
    if (!(G.done > n)) return;
    if (box) goldBurst(box);
    foley('coin', 1);
    chime();
    buzz(25);
    const L = G.tasks.filter(q => canTurn(q, q.f)).sort((a, b) => (b.f === f) - (a.f === f)),
      nx = L[0];
    if (nx) {
      G.track = nx.id;
      G.way = null;
    }
    setTimeout(() => {
      if ($('#panel').hidden) return;
      const same = L.find(q => q.f === f);
      if (same && !view && tab === 'map' && baseHere() === f) {
        ACT.mpick(same.id);
        render();
      }
      const b = $('#pb [data-a="turnin"], #pb .jcard [data-a="hand"], #pb .cork [data-a="hand"]');
      if (b) {
        b.scrollIntoView({ block: 'nearest' });
        b.classList.add('nxt');
        if (padLive) setPF(b, true);
      }
    }, 40);
  };
}

/* ---------- good gear, found the way you would expect to find it ---------- */
const FOUNDRED = i => {
  if (!i || tierOf(i) < 3) return;
  if (i.gun) for (const p of PK) i.parts[p] = Math.min(i.parts[p], RI(6, 36));
  else if (i.suit || i.hat) i.cond = Math.min(i.cond, RI(8, 37));
}; // anything below 40 shows red
{
  const s0 = stashLoot;
  stashLoot = t => {
    const L = s0(t);
    L.forEach(FOUNDRED);
    return L;
  };
  const d0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    d0(e, by);
    const c = corpses.at(-1);
    if (c && c !== last) c.inv.forEach(FOUNDRED);
  };
  const h0 = hitCrate;
  hitCrate = (...a) => {
    const last = corpses.at(-1);
    h0(...a);
    const c = corpses.at(-1);
    if (c && c !== last) c.inv.forEach(FOUNDRED);
  };
}

/* ---------- two snags that come to you ---------- */
Object.assign(BEASTD, { 'Silt crab': "Smothered in a Silt crab's gas", Quillback: 'Run down by a Quillback' });
Object.assign(HAZD, { 'a Stray Charge': 'Caught by a Stray Charge' });
HAZ['a Stray Charge'] = 'r_shift';
BEASTS.orb = { name: 'Stray Charge', hp: 150, sp: 44, r: 15, dmg: 0, cd: 9, pack: 1, col: '#5fb0ff' };
BEASTLORE.orb =
  'A ball of current thrown off by an Arc Field, one every three and a half minutes. It drifts toward people and ignores animals. If it touches anyone it goes off and catches everybody nearby. Shoot it from a distance: it flickers faster with every hit, then burns out.';
SNAGS.veil = {
  name: 'Silt Veil',
  col: '#8f9a62',
  r: 58,
  drift: ['cork'],
  text: 'A bank of river silt three times your height that wanders with the wind. Standing in it fills you with silt. Thrown scrap breaks it up, but what is left hangs there in a wider cloud for 50 seconds.'
};
const ORBR = 125,
  VSTAY = 50;
let veils = [],
  orbT = 40,
  veilT = 25;
const nearFolk = (x, y) =>
  FK.some(f => {
    const m = campOf(f);
    return Math.abs(m.x - x) < 480 && Math.abs(m.y - y) < 490;
  }) ||
  OUT.some(f => {
    const m = denMid(f);
    return Math.abs(m.x - x) < 420 && Math.abs(m.y - y) < 300;
  });
const farSpot = (a, b) => {
  for (let i = 0; i < 24; i++) {
    const q = R(0, 6.283),
      d = R(a, b),
      x = G.x + Math.cos(q) * d,
      y = G.y + Math.sin(q) * d;
    if (x > 60 && y > 60 && x < W - 60 && y < H - 60 && openAt(x, y, 18) && !nearFolk(x, y)) return [x, y];
  }
  return null;
};
function orbBlow(o) {
  if (o.hp <= 0) return;
  o.hp = 0;
  const pd = hyp(o.x - G.x, o.y - G.y),
    far = clamp(1.15 - pd / 800, 0.08, 1);
  bangs.push({ x: o.x, y: o.y, l: 0.6, r: ORBR, ph: R(0, 6) });
  ring(o.x, o.y, ORBR, '#bfe2ff');
  shake = Math.min(14, shake + 11 * far);
  if (pd < 400) buzz(90);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerN(t, 6200, 0.07, 0.6 * far, 'highpass');
    layerN(t + 0.02, 1500, 0.4, 0.5 * far);
    layerT(t, 1700, 0.28, 0.16 * far, 'sawtooth', 70);
    layerT(t + 0.02, 58, 0.7, 0.6 * far, 'sine', 32);
  }
  for (let i = 0; i < 26; i++)
    fx.push({ t: 'em', x: o.x, y: o.y, z: R(8, 70), vx: R(-260, 260), vy: R(-260, 260), l: R(0.2, 0.7) });
  if (!G.in && pd < ORBR && los(o.x, o.y, G.x, G.y)) {
    envHurt(18 + 34 * (1 - pd / ORBR), pick(['torso', 'arms', 'legs']), 'a Stray Charge');
    red = 0.7;
    slowT = Math.max(slowT, 0.1);
  }
  for (const e of ents)
    if (e !== o && e.man && !e.fix && e.hp > 0) {
      const d = hyp(e.x - o.x, e.y - o.y);
      if (d < ORBR && los(o.x, o.y, e.x, e.y)) {
        hurt(e, 35 + 65 * (1 - d / ORBR));
        e.stag = 1;
      }
    }
  for (const s of nearSnags()) if (s.k === 'volt' && live(s) && hyp(s.x - o.x, s.y - o.y) < ORBR) s.fuse = 0.15;
}
let bangs = [];
{
  const t0 = think;
  think = (e, dt) => {
    if (e.k !== 'orb') return t0(e, dt);
    const pd = hyp(e.x - G.x, e.y - G.y);
    if (pd > 1300) return;
    if (e.hurt > 0) e.hurt -= dt;
    e.fl = Math.max(0, (e.fl || 0) - dt * 0.8);
    e.ph = (e.ph || 0) + dt * (3 + 34 * Math.min(1, e.fl));
    e.look = (e.look || 0) - dt;
    e.go = 0;
    if (e.look <= 0) {
      e.look = 0.4;
      let b = null,
        bd = 460;
      if (!G.in && !G.dead && pd < bd && los(e.x, e.y, G.x, G.y)) {
        b = P0;
        bd = pd;
      }
      for (const o of ents)
        if (o.man && !o.fix && o.hp > 0) {
          const d = hyp(o.x - e.x, o.y - e.y);
          if (d < bd && los(e.x, e.y, o.x, o.y)) {
            b = o;
            bd = d;
          }
        }
      e.want = b;
    }
    const w = e.want && e.want.hp > 0 && !(e.want === P0 && G.in) ? e.want : null;
    if (w) {
      const d = hyp(w.x - e.x, w.y - e.y);
      e.wa = Math.atan2(w.y - e.y, w.x - e.x);
      if (d < 27) return orbBlow(e);
    } else {
      e.wa ??= R(0, 6.283);
      e.wa += R(-1, 1) * dt * 1.2;
    }
    const sp = (w ? 50 + threat() * 22 : 24) * (e.stun_ > 0 ? 0.15 : 1),
      a = e.wa + Math.sin(tick * 0.9 + e.id) * 0.35,
      x = e.x + (Math.cos(a) * sp + (e.kx || 0)) * dt,
      y = e.y + (Math.sin(a) * sp + (e.ky || 0)) * dt;
    e.stun_ = Math.max(0, (e.stun_ || 0) - dt);
    e.kx = (e.kx || 0) * (1 - Math.min(1, dt * 5));
    e.ky = (e.ky || 0) * (1 - Math.min(1, dt * 5));
    if (!blockedAt(x, e.y)) e.x = x;
    else if (!w) e.wa = Math.PI - e.wa;
    if (!blockedAt(e.x, y)) e.y = y;
    else if (!w) e.wa = -e.wa;
    if (!w && nearFolk(e.x, e.y)) e.wa += 3.14;
    e.hum = (e.hum || 0) - dt;
    if (e.hum <= 0 && pd < 420 && !G.in) {
      e.hum = 0.55;
      if (AC?.state === 'running' && G.vol) {
        const v = (1 - pd / 420) ** 1.5,
          t = AC.currentTime;
        layerT(t, 118, 0.6, 0.09 * v, 'sawtooth', 122);
        layerT(t, 236, 0.6, 0.05 * v, 'triangle', 230);
        if (rnd() < 0.6) layerN(t + R(0, 0.3), 5200, 0.04, 0.16 * v, 'highpass');
      }
    }
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (e.k !== 'orb') return h0(e, d, by, ap);
    if (e.hp <= 0) return;
    e.hp -= d;
    e.hurt = 0.1;
    e.fl = Math.min(1.5, (e.fl || 0) + 0.85);
    e.stun_ = 0.25;
    if (by && by.x !== undefined) {
      const a = Math.atan2(e.y - by.y, e.x - by.x);
      e.kx = Math.cos(a) * 60;
      e.ky = Math.sin(a) * 60;
    }
    for (let i = 0; i < 5; i++)
      fx.push({ t: 'em', x: e.x, y: e.y, z: R(24, 48), vx: R(-120, 120), vy: R(-120, 120), l: R(0.15, 0.4) });
    const v = clamp(1 - hyp(e.x - G.x, e.y - G.y) / 700, 0.05, 1);
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      for (let i = 0; i < 4; i++) layerN(t + i * 0.045, 4200 + i * 500, 0.03, 0.22 * v, 'highpass');
      layerT(t, 900, 0.14, 0.08 * v, 'square', 300);
    }
    if (by === P0) {
      sfx('tick', 0.7);
      fought = tick;
    }
    if (e.hp <= 0) orbOut(e, by);
  };
  const c0 = throwChalk;
  throwChalk = () => {
    let b = null,
      bs = 0.6;
    for (const v of veils) {
      const d = hyp(v.x - G.x, v.y - G.y);
      if (v.st || d > 330) continue;
      let a = Math.abs(Math.atan2(v.y - G.y, v.x - G.x) - G.ang) % 6.2832;
      if (a > 3.1416) a = 6.2832 - a;
      if (d < v.r) a = 0;
      if (a < bs) {
        bs = a;
        b = v;
      }
    }
    if (!b) return c0();
    const n = chalks.length;
    c0();
    if (chalks.length > n) {
      const c = chalks.at(-1),
        d = hyp(b.x - G.x, b.y - G.y),
        a = Math.atan2(b.y - G.y, b.x - G.x);
      c.vx = Math.cos(a) * 430;
      c.vy = Math.sin(a) * 430;
      c.l = Math.max(0.06, d / 430);
      c.veil = b;
    }
  };
}
const orbOut = hookable(function orbOut(e, by) {
  const pd = hyp(e.x - G.x, e.y - G.y),
    v = clamp(1 - pd / 700, 0.05, 1);
  bangs.push({ x: e.x, y: e.y, l: 0.5, r: 46, out: 1, ph: 0 });
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerT(t, 1100, 0.7, 0.16 * v, 'triangle', 50);
    layerN(t, 3200, 0.3, 0.2 * v, 'bandpass');
  }
  for (let i = 0; i < 14; i++)
    fx.push({ t: 'em', x: e.x, y: e.y, z: R(20, 50), vx: R(-90, 90), vy: R(-90, 90), l: R(0.3, 0.8) });
  if (by === P0) {
    addXp(22);
    if (rnd() < 0.08) {
      const k = pick(SNAGS.volt.drift);
      corpses.push({
        x: e.x,
        y: e.y,
        ang: 0,
        man: 1,
        f: G.f,
        inv: [newDrift(k)],
        l: 900,
        name: DRIFT[k].name,
        bag: 1,
        art: 1
      });
      note(`It left something behind: ${DRIFT[k].name}.`, 5);
    }
  }
});
function breakVeil(v) {
  if (v.st) return;
  v.st = 1;
  v.l = v.T = VSTAY;
  v.r1 = 145;
  v.vx = v.vy = 0;
  const f = clamp(1.1 - hyp(v.x - G.x, v.y - G.y) / 700, 0.1, 1);
  for (let i = 0; i < 16; i++) puff(v.x + R(-40, 40), v.y + R(-40, 40), pick(['#8a8f62', '#6f7450', '#a7a77c']), 2);
  ring(v.x, v.y, 145, '#b9bf86');
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerN(t, 420, 1.1, 0.45 * f, 'bandpass');
    layerN(t + 0.05, 1700, 0.6, 0.16 * f);
  }
  if (f > 0.3) note('The veil breaks up. What is left will hang here for 50 seconds.', 4);
}
function wildTick(dt) {
  const lone = !G.in && !G.dead && !nearFolk(G.x, G.y);
  if (lone) {
    veilT -= dt;
    if (veilT <= 0) {
      veilT = R(35, 70);
      if (veils.filter(v => !v.st).length < 3) {
        const s = farSpot(480, 900);
        if (s) {
          const a = Math.atan2(G.y - s[1], G.x - s[0]) + R(-0.9, 0.9);
          veils.push({ x: s[0], y: s[1], a, r: 20, r1: SNAGS.veil.r, l: 170, T: 170, ph: R(0, 9) });
        }
      }
    }
  }
  for (const v of veils) {
    v.l -= dt;
    v.r += (v.r1 - v.r) * Math.min(1, dt * (v.st ? 1.6 : 0.9));
    if (!v.st) {
      v.a += Math.sin(tick * 0.23 + v.ph) * dt * 0.16;
      if (nearFolk(v.x + Math.cos(v.a) * 90, v.y + Math.sin(v.a) * 90)) v.a += dt * 2.4;
      v.x += Math.cos(v.a) * 30 * dt;
      v.y += Math.sin(v.a) * 30 * dt;
    }
    v.k = Math.min(1, v.l / 4) * Math.min(1, (v.T - v.l) / 1.2 + (v.st ? 0.6 : 0));
    if (!G.in && v.k > 0.3 && hyp(v.x - G.x, v.y - G.y) < v.r) {
      siltUp(dt * (v.st ? 5 : 9));
      if (!(siltHit > 0)) siltHit = 0.9;
      if (!G.vlT) {
        G.vlT = 1;
        note('Silt Veil. It fills you with silt while you stand in it. Thrown scrap breaks it up.', 6);
      }
    }
  }
  veils = veils.filter(v => v.l > 0 && hyp(v.x - G.x, v.y - G.y) < 2200);
  for (const b of bangs) b.l -= dt;
  bangs = bangs.filter(b => b.l > 0);
  for (const o of ents)
    if (o.k === 'orb' && !G.orT && !G.in && hyp(o.x - G.x, o.y - G.y) < 380 && sees(o.x, o.y)) {
      G.orT = 1;
      note('Stray Charge. It drifts toward people and goes off when it touches one. Shoot it from a distance.', 6);
    }
}
{
  stepWorld.after(dt => {
    if (running) wildTick(dt);
  });
  startWorld.after(() => {
    veils = [];
    bangs = [];
    orbT = R(40, 80);
    veilT = R(15, 40);
  });
}
const veilHit = (x, y) => {
  for (const v of veils) if (!v.st && hyp(v.x - x, v.y - y) < v.r + 14) breakVeil(v);
};
{
  const c0 = creature;
  creature = (e, L) => {
    if (e.k !== 'orb') return c0(e, L);
    if (e.fall) return;
    orbArt(e);
  };
  drawAir.after(() => {
    drawVeils();
  });
}
function orbArt(e) {
  const p = iso(e.x, e.y),
    hot = Math.min(1, e.fl || 0),
    pu = 0.5 + 0.5 * Math.sin(e.ph || 0),
    y = p[1] - 38 + Math.sin(tick * 1.6 + e.id) * 5,
    r = 13 + pu * (2 + hot * 8);
  X.save();
  X.globalAlpha = 0.4;
  X.fillStyle = '#06121f';
  X.beginPath();
  X.ellipse(p[0], p[1], 14, 7, 0, 0, 7);
  X.fill();
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = 0.45 + 0.35 * pu;
  let g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], 46);
  g.addColorStop(0, 'rgba(70,150,255,.5)');
  g.addColorStop(1, 'rgba(40,90,220,0)');
  X.fillStyle = g;
  X.save();
  X.translate(p[0], p[1]);
  X.scale(1, 0.55);
  X.translate(-p[0], -p[1]);
  X.beginPath();
  X.arc(p[0], p[1], 46, 0, 7);
  X.fill();
  X.restore();
  X.globalAlpha = 1;
  g = X.createRadialGradient(p[0], y, 1, p[0], y, r * 2.7);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.18, hot > 0.3 && pu > 0.5 ? '#ffffff' : '#cfe8ff');
  g.addColorStop(0.4, `rgba(${(70 + 120 * hot) | 0},150,255,.75)`);
  g.addColorStop(1, 'rgba(40,70,220,0)');
  X.fillStyle = g;
  X.beginPath();
  X.arc(p[0], y, r * 2.7, 0, 7);
  X.fill();
  for (let i = 0; i < 5 + hot * 5; i++) {
    const a = i * 1.257 + (calm ? 0 : Math.floor(tick * 11) * 1.7),
      l = r * (1.3 + ((i * 37) % 10) / 12 + hot * 0.7);
    bolt_([p[0], y], [p[0] + Math.cos(a) * l, y + Math.sin(a) * l], 1.6, i % 2 ? '#8fc8ff' : '#eef7ff', 5);
  }
  if (!calm && Math.sin(tick * 7 + e.id) > 0.55)
    bolt_([p[0], y + r * 0.6], [p[0] + R(-20, 20), p[1] + R(-5, 5)], 1.5, '#9fd4ff', 6);
  X.globalCompositeOperation = 'source-over';
  X.strokeStyle = `rgba(230,244,255,${0.5 + hot * 0.5})`;
  X.lineWidth = 1.5;
  X.beginPath();
  X.arc(p[0], y, r * 1.05, 0, 7);
  X.stroke();
  X.restore();
}
function drawVeils() {
  // tall banks, thinner where you are standing so you can still see
  for (const v of veils) {
    const tall = v.st ? 70 : 150,
      n = v.st ? 20 : 17,
      inn = hyp(v.x - G.x, v.y - G.y) < v.r + 20 ? 0.6 : 1;
    X.save();
    const b = iso(v.x, v.y);
    X.globalAlpha = 0.55 * v.k;
    X.strokeStyle = '#c3c98f';
    X.lineWidth = 1.4;
    X.setLineDash([5, 8]);
    X.beginPath();
    X.ellipse(b[0], b[1], v.r * 0.984, v.r * 0.6, 0, 0, 7);
    X.stroke();
    X.setLineDash([]);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + (calm ? 0 : tick * 0.22 * (i % 2 ? 1 : -1)),
        f = i / n,
        q = v.r * (0.15 + 0.7 * (((i * 7) % n) / n)) * (v.st ? 1 : 1 - f * 0.3),
        p = iso(v.x + Math.cos(a) * q, v.y + Math.sin(a) * q, 8 + f * tall + (calm ? 0 : Math.sin(tick * 0.8 + i) * 5)),
        z = v.r * (v.st ? 0.5 : 0.62) * (0.8 + (i % 3) * 0.16),
        g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], z),
        c = i % 3 === 0 ? '176,178,128' : i % 3 === 1 ? '128,134,92' : '96,104,78';
      g.addColorStop(0, `rgba(${c},${0.27 * v.k * inn})`);
      g.addColorStop(1, `rgba(${c},0)`);
      X.globalAlpha = 1;
      X.fillStyle = g;
      X.fillRect(p[0] - z, p[1] - z, z * 2, z * 2);
    }
    X.fillStyle = '#ded9a6';
    for (let i = 0; i < 16; i++) {
      const u = ((calm ? 0 : tick * 0.09) + i * 0.0625) % 1,
        a = i * 2.1 + tick * 0.3,
        q = v.r * (0.2 + ((i * 3) % 7) / 9),
        p = iso(v.x + Math.cos(a) * q, v.y + Math.sin(a) * q, u * tall * 1.1);
      X.globalAlpha = Math.sin(u * 3.14) * 0.7 * v.k;
      X.fillRect(p[0], p[1], 2.4, 2.4);
    }
    X.restore();
    if (v.st) LBL.push([`${Math.ceil(v.l)} s`, v.x, v.y, '#c9ce96', 40]);
  }
  for (const b of bangs) {
    const T = b.out ? 0.5 : 0.6,
      f = 1 - b.l / T,
      p = iso(b.x, b.y),
      y = p[1] - 34;
    X.save();
    X.globalCompositeOperation = 'lighter';
    X.globalAlpha = 1 - f;
    if (b.out) {
      X.strokeStyle = '#bfe2ff';
      X.lineWidth = 3 * (1 - f) + 0.5;
      X.beginPath();
      X.arc(p[0], y, 34 * (1 - f) + 3, 0, 7);
      X.stroke();
    } else {
      const z = b.r * (0.5 + f * 0.8),
        g = X.createRadialGradient(p[0], p[1] - 16, 0, p[0], p[1] - 16, z);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.3, 'rgba(120,190,255,.8)');
      g.addColorStop(1, 'rgba(40,80,220,0)');
      X.fillStyle = g;
      X.beginPath();
      X.arc(p[0], p[1] - 16, z, 0, 7);
      X.fill();
      for (let i = 0; i < 11; i++) {
        const a = i * 0.571 + b.ph,
          q = iso(b.x + Math.cos(a) * b.r * R(0.7, 1.05), b.y + Math.sin(a) * b.r * R(0.7, 1.05), R(0, 46));
        bolt_([p[0], y], q, 5, '#3f8fe0', 14);
        bolt_([p[0], y], q, 2, '#f0f8ff', 14);
      }
    }
    X.restore();
  }
}

/* ---------- in the written tutorial ---------- */
{
  const p0 = TP.fight;
  TP.fight = () =>
    p0()
      .replace(
        '<h3>The void</h3>',
        '<h3>Snags that move</h3><p>A <b>Stray Charge</b> is a ball of current that drifts toward people and ignores animals. It comes out of an <b>Arc Field</b>, a big patch of lightning that lets one go every three and a half minutes. Thrown scrap shuts the field down for 50 seconds. If it touches anyone it goes off and hurts everybody close by. Shoot it from a distance. Every hit makes it flicker faster until it burns out. A <b>Silt Veil</b> is a tall bank of gas that wanders with the wind and fills you with silt. Throw scrap into it to break it up, then stay out of the wider cloud it leaves for 50 seconds.</p><h3>Crabs and Quillbacks</h3><p><b>Silt crabs</b> come in clusters and spit from a distance. The spit adds silt instead of hurting you, so keep changing direction. Stand too close and they pinch, which slows you, or vent gas. A <b>Quillback</b> rattles and throws quills that bend toward you. Keep moving, turn sharply when they are close, or put a wall or low cover in the way. It also paws the ground and draws a red lane before it charges. Step out of the lane. When it hits a wall it is dizzy for a few seconds and takes half again as much damage.</p><h3>The void</h3>'
      )
      .replace(
        '</p><h3>Snags that move',
        '</p><p>Creatures and people your jobs are about have a faint green &gt; &lt; around them.</p><h3>Snags that move'
      );
}

/* ---------- put it on without leaving the body ---------- */
let LEQ = 0;
const canWear = i => !!(i && (i.gun || i.suit || i.hat || i.pack || i.hide || i.drift));
function wearNow(i) {
  // from the body or from your pack, and what it replaces goes in the pack
  if (!canWear(i)) {
    msg = 'That is not something you wear or hold.';
    return;
  }
  const L = view?.c?.inv,
    n = L ? L.indexOf(i) : -1;
  if ((i.hide || i.drift) && G.belt.length >= S.slots) {
    msg = S.slots ? 'No free belt slot. Take something off first.' : 'What you are wearing has no belt slots.';
    return;
  }
  if (n >= 0) {
    L.splice(n, 1);
    delete i.gx;
    G.inv.push(i);
  }
  const slot = i.gun ? (!G.guns[0] ? 0 : !G.guns[1] ? 1 : G.cur) : 0,
    old = i.gun ? G.guns[slot] : i.suit ? G.suit : i.hat ? G.head : i.pack ? G.back : null;
  ACT.equip(i.id, slot);
  for (const o of G.inv) if (o === old) delete o.gx;
  stats();
  msg = `${i.gun ? 'Holding' : 'Wearing'} ${nameOf(i)}.${old ? ` ${nameOf(old)} went in your pack.` : ''}`;
  if (L && !L.length) {
    closePanel();
    note(msg, 3);
  }
}
ACT.lequip = () => {
  LEQ = LEQ ? 0 : 1;
  LSTRIP = 0;
};
{
  const o0 = openPanel;
  openPanel = (v, t) => {
    LEQ = 0;
    o0(v, t);
  };
  const s0 = ACT.lstrip;
  ACT.lstrip = () => {
    LEQ = 0;
    s0();
  };
  const l0 = ACT.loot1;
  ACT.loot1 = n => {
    const i = view?.c?.inv[n];
    if (!LEQ || !i) return l0(n);
    wearNow(i);
  };
  const e0 = ACT.sel;
  ACT.sel = (v, x) => {
    if (LEQ && view?.t === 'loot') {
      const i = find(v);
      if (i) wearNow(i);
      return;
    }
    e0(v, x);
  };
  const c0 = cell;
  cell = (i, src, o) => {
    const h = c0(i, src, o);
    return LEQ && view?.t === 'loot' && !canWear(i) ? h.replace('class="ci ', 'class="ci off ') : h;
  };
  const v0 = VIEW.loot;
  VIEW.loot = () => {
    let h = v0();
    if (!(view.c.inv.some(canWear) || G.inv.some(canWear))) return h;
    if (LEQ)
      h = h.replace(
        /(<div class="ph"><h2[^>]*>[^<]*<\/h2>)(<small>.*?<\/small>)?/,
        '$1<small>Tap to put one on</small>'
      );
    return h.replace(
      /<\/div>(<div class="grid|<div class="gs)/,
      btn('lequip', LEQ ? 'Done' : 'Equip', '', '', 0, LEQ ? 'on' : '') + '</div>$1'
    );
  };
}

/* ---------- where the loose current comes from ---------- */
SNAGS.arc = {
  name: 'Arc Field',
  col: '#5fb0ff',
  r: 82,
  drift: ['gauge', 'rivet'],
  text: 'A wide patch of street with lightning standing in it. It burns anyone inside, and every three and a half minutes it lets go of a Stray Charge. Thrown scrap shorts it out for 50 seconds.'
};
HAZ['an Arc Field'] = 'r_shift';
HAZD['an Arc Field'] = 'Burned up in an Arc Field';
const ARCT = 210,
  ARCOFF = 50;
function addArcs(n = 46) {
  for (let i = 0, c = 0; i < 2600 && c < n; i++) {
    const q = node(RI(0, COLS), RI(0, ROWS)),
      x = q.x + R(-150, 150),
      y = q.y + R(-150, 150);
    if (
      !landAt(Math.floor((x - OX) / CW), Math.floor(y / CH)) ||
      !freeAt(x, y, 26) ||
      nearFolk(x, y) ||
      !snagOk(x, y, SNAGS.arc.r) ||
      G.snags.some(s => hyp(s.x - x, s.y - y) < SNAGS[s.k].r + SNAGS.arc.r + 30)
    )
      continue;
    G.snags.push({
      k: 'arc',
      x: Math.round(x),
      y: Math.round(y),
      ph: R(0, 6),
      dr: driftHere(x, y, 'arc'),
      dq: driftQ(x, y, 'arc'),
      show: 0,
      ot: R(25, ARCT)
    });
    c++;
  }
  nsG = null;
}
{
  placeSnags.after(() => {
    addArcs();
  });
  startWorld.after(() => {
    if (G.snags?.length && !G.snags.some(s => s.k === 'arc')) {
      addArcs();
      G.snags = G.snags.filter(s => s.k !== 'arc' || hyp(s.x - here().x, s.y - here().y) > 420);
      nsG = null;
    }
  });
  const q0 = popSnag;
  popSnag = (s, by) => {
    if (s.k !== 'arc') return q0(s, by);
    if (!live(s)) return;
    const f = clamp(1.1 - hyp(s.x - G.x, s.y - G.y) / 700, 0.1, 1);
    s.off = ARCOFF;
    s.boom = 0.55;
    s.show = Math.max(s.show, ARCOFF);
    shake = Math.max(shake, 6 * f);
    ring(s.x, s.y, SNAGS.arc.r, '#bfe2ff');
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerN(t, 5600, 0.08, 0.5 * f, 'highpass');
      layerT(t, 900, 0.9, 0.2 * f, 'sawtooth', 40);
      layerT(t + 0.05, 120, 1, 0.3 * f, 'sine', 30);
    }
    for (let i = 0; i < 18; i++)
      fx.push({
        t: 'em',
        x: s.x + R(-60, 60),
        y: s.y + R(-60, 60),
        z: R(4, 40),
        vx: R(-160, 160),
        vy: R(-160, 160),
        l: R(0.2, 0.7)
      });
    note('The Arc Field shorts out. Fifty seconds.', 3);
  };
  const t0 = snagTick;
  snagTick = dt => {
    t0(dt);
    for (const s of nearSnags()) {
      if (s.k !== 'arc') continue;
      if (s.zap > 0) s.zap -= dt;
      if (!live(s)) continue;
      const d = G.in ? 1e9 : hyp(s.x - G.x, s.y - G.y);
      if (d < 460) s.show = Math.max(s.show, 0.3);
      s.ot = (s.ot ?? R(25, ARCT)) - dt;
      if (s.ot <= 0) {
        s.ot = ARCT;
        if (!SCH_() && ents.filter(e => e.k === 'orb').length < 3) {
          const e = mkBeast('orb', s.x, s.y);
          e.wa = R(0, 6.283);
          ents.push(e);
          ring(s.x, s.y, 70, '#bfe2ff');
          if (d < 700 && AC?.state === 'running' && G.vol) {
            const v = 1 - d / 700,
              t = AC.currentTime;
            layerT(t, 180, 0.8, 0.2 * v, 'sawtooth', 700);
            layerN(t + 0.6, 4200, 0.12, 0.4 * v, 'highpass');
          }
        }
      }
      if (d < 620 && (s.hum = (s.hum || 0) - dt) <= 0) {
        s.hum = 0.5;
        if (AC?.state === 'running' && G.vol) {
          const v = (1 - d / 620) ** 1.3,
            t = AC.currentTime;
          layerT(t, 100, 0.62, 0.2 * v, 'sawtooth', 101);
          layerT(t, 200, 0.62, 0.1 * v, 'triangle', 199);
          if (rnd() < 0.6) layerN(t + R(0, 0.3), 4800, 0.05, 0.3 * v, 'highpass');
        }
      }
      if (d < SNAGS.arc.r && !G.dead && !(s.zap > 0)) {
        s.zap = 0.75;
        s.at_ = [G.x, G.y];
        envHurt(13, pick(['legs', 'arms', 'torso']), 'an Arc Field');
        siltUp(2);
        red = 0.5;
        shake = Math.max(shake, 4);
        if (AC?.state === 'running' && G.vol) {
          layerN(AC.currentTime, 6000, 0.05, 0.5, 'highpass');
          layerT(AC.currentTime, 1300, 0.14, 0.12, 'sawtooth', 90);
        }
      }
    }
  };
}
const SCH_ = () => !!DEVR || (typeof SCH !== 'undefined' && !!SCH); // the tutorial and the test room: the city leaves you alone
{
  const g0 = groundSnag,
    s0 = standSnag;
  groundSnag = s => {
    if (s.k !== 'arc') return g0(s);
    const r = SNAGS.arc.r,
      on = live(s),
      t = calm ? 0 : tick + s.ph,
      hot = on && s.ot < 6 ? 1 - s.ot / 6 : 0;
    X.save();
    X.translate(s.x, s.y);
    X.globalAlpha = on ? 0.55 + hot * 0.3 : 0.2;
    const g = X.createRadialGradient(0, 0, 6, 0, 0, r);
    g.addColorStop(0, '#3f8fe0');
    g.addColorStop(0.35, 'rgba(44,96,170,.6)');
    g.addColorStop(1, 'rgba(20,40,90,0)');
    X.fillStyle = g;
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.fill();
    X.globalAlpha = on ? 0.8 : 0.25;
    X.strokeStyle = '#9fd4ff';
    X.lineWidth = 1.6;
    for (let i = 0; i < (on ? 7 : 2); i++) {
      const a = i * 0.9 + Math.floor(t * 7 + i) * 1.9;
      X.beginPath();
      X.moveTo(0, 0);
      for (let j = 1; j < 6; j++) {
        const q = (j / 5) * r * (0.6 + ((i * 3) % 4) * 0.12),
          b = a + Math.sin(j * 4.7 + Math.floor(t * 9)) * 0.28;
        X.lineTo(Math.cos(b) * q, Math.sin(b) * q);
      }
      X.stroke();
    }
    X.globalAlpha = on ? 0.75 : 0.35;
    X.setLineDash([10, 9]);
    X.lineDashOffset = -t * 30;
    X.lineWidth = 2;
    X.strokeStyle = on ? '#8fc8ff' : '#6d7f92';
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.stroke();
    X.setLineDash([]);
    X.restore();
    if (s.show > 0)
      LBL.push([on ? SNAGS.arc.name : `Shorted out: ${Math.ceil(s.off)}`, s.x, s.y, on ? '' : '#8fe0a4', 74]);
  };
  standSnag = s => {
    if (s.k !== 'arc') return s0(s);
    const r = SNAGS.arc.r,
      on = live(s),
      t = calm ? 0 : tick + s.ph,
      hot = on && s.ot < 6 ? 1 - s.ot / 6 : 0;
    X.save();
    X.globalCompositeOperation = 'lighter';
    if (on) {
      for (let i = 0; i < 6; i++) {
        const k = Math.floor(t * 5 + i * 0.37),
          a = i * 1.047 + k * 0.7,
          q = r * (0.35 + ((k + i) % 4) * 0.16),
          b = iso(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q),
          h = 46 + ((k * 7 + i * 13) % 5) * 13;
        X.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 13 + i));
        bolt_(b, [b[0] + Math.sin(k + i) * 16, b[1] - h], 4, '#3f8fe0', 8);
        bolt_(b, [b[0] + Math.sin(k + i) * 16, b[1] - h], 1.5, '#eaf6ff', 8);
      }
      const c = iso(s.x, s.y, 30),
        z = 26 + Math.sin(t * 6) * 4 + hot * 26,
        g = X.createRadialGradient(c[0], c[1], 0, c[0], c[1], z);
      g.addColorStop(0, `rgba(235,247,255,${0.5 + hot * 0.5})`);
      g.addColorStop(0.35, 'rgba(110,180,255,.5)');
      g.addColorStop(1, 'rgba(50,90,230,0)');
      X.globalAlpha = 1;
      X.fillStyle = g;
      X.beginPath();
      X.arc(c[0], c[1], z, 0, 7);
      X.fill();
      if (s.zap > 0.5 && s.at_) {
        const p = iso(...s.at_, 34);
        bolt_(c, p, 5, '#3f8fe0', 14);
        bolt_(c, p, 2, '#fff', 14);
      }
    } else if (s.boom > 0) {
      const f = 1 - s.boom / 0.55,
        p = iso(s.x, s.y, 20);
      X.globalAlpha = 1 - f;
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7,
          q = iso(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 6);
        bolt_(p, q, 4, '#3f8fe0', 14);
        bolt_(p, q, 1.6, '#f0f8ff', 14);
      }
    } else if (Math.sin(t * 9) > 0.93) {
      const p = iso(s.x + R(-60, 60), s.y + R(-60, 60));
      bolt_(p, [p[0] + R(-9, 9), p[1] - 16], 1.4, '#9fd4ff', 4);
    }
    X.restore();
    if (s.dr && on && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound) {
      const p = iso(s.x, s.y),
        y = p[1] - 24 - Math.sin(tick * 2.4) * 4;
      X.fillStyle = SNAGS.arc.col;
      X.strokeStyle = '#fff';
      X.lineWidth = 1.6;
      X.beginPath();
      X.moveTo(p[0], y - 9);
      X.lineTo(p[0] + 7, y);
      X.lineTo(p[0], y + 9);
      X.lineTo(p[0] - 7, y);
      X.closePath();
      X.fill();
      X.stroke();
    }
  };
}
SNAGC.arc = [110, 185, 255];
{
  drawLights.after((vis, glows) => {
    if (G.in) return;
    for (const e of ents)
      if (e.k === 'orb' && e.hp > 0 && vis(e.x, e.y, 190)) {
        const k = 0.7 + 0.3 * Math.sin(e.ph || 0);
        shine(null, e.x, e.y, 170, [120, 190, 255], 0.7 * k);
        glows.push([e.x, e.y, 60, [140, 200, 255], 0.5 * k, 34]);
      }
  });
}
