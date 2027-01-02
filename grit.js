// Slack Water: grit. How hard the zone pushes back, the rules that keep it fair, and creatures painted once and reused.

/* ---------- creatures and the dead are painted once per pose ---------- */
const ART3 = {};
const BST = new Map(),
  BSP = []; // pose cache for living creatures
const BSZ = {
  crab: [104, 0.66],
  boar: [124, 0.7],
  lark: [96, 0.66],
  wader: [140, 0.7],
  toll: [120, 0.76],
  fitter: [120, 0.74],
  mule: [168, 0.7],
  gullet: [120, 0.66],
  spindle: [130, 0.66],
  stoker: [140, 0.76]
};
{
  const c0 = creature;
  creature = (e, L) => {
    e.id ??= 0; // the dead carry no number
    if (e.fall || e.hurt > 0 || e.wind > 0 || e.leap > 0 || e.vent > 0 || e.run_ > 0 || e.dz > 0 || e.qw > 0)
      return LITO
        ? (ART3[e.k] || c0)(e, L)
        : worn(e.x, e.y, e.k === 'mule' || e.k === 'wader' ? 200 : 170, () => (ART3[e.k] || c0)(e, L), e);
    const [S_, dn] = BSZ[e.k],
      z = M0[0],
      big = e.k === 'stoker' || e.k === 'gullet',
      q = calmL(e, L, 7, 9),
      go = (e.go || 0) > 0.06,
      ph = go ? ((Math.round(((e.step || 0) / 9 / 6.2832) * 8) % 8) + 8) % 8 : 0,
      an = ((Math.round((e.ang / 6.2832) * 16) % 16) + 16) % 16,
      id = e.k === 'stoker' ? ((tick * 8) | 0) % 4 : ((tick * 2.1 + e.id * 0.37) | 0) % 4,
      k = `${e.k},${go | 0},${ph},${an},${id},${q.join('.')},${z.toFixed(2)}`;
    let c = BST.get(k);
    const was = e._f && e._f[1] === z && BST.get(e._f[0]);
    if (!c && !LITO && !mayPaint(e, was ? undefined : UNSEEN)) {
      if (!was) return;
      c = was;
    } else Object.defineProperty(e, '_f', { value: [k, z], writable: true, configurable: true });
    if (!c) {
      PNT++;
      if (BST.size >= (lowQ ? 90 : 130)) {
        const f = BST.keys().next().value;
        BSP.push(BST.get(f));
        BST.delete(f);
      }
      c = BSP.pop() || document.createElement('canvas');
      const oT = tick,
        n_ = Math.ceil(S_ * z);
      bake(
        c,
        n_,
        n_,
        { e: 0.62, n: 0.55, d: Math.max(1, (z * 0.8) | 0), s: z * 0.42, t: 'cloth', shade: 0.3, rim: 1 },
        () => {
          X.setTransform(z, 0, 0, z, (S_ / 2) * z, S_ * dn * z);
          tick = big ? id * 0.8 : id * 0.714;
          try {
            (ART3[e.k] || c0)(
              { k: e.k, id: 0, x: 0, y: 0, ang: (an / 16) * 6.2832, step: go ? (ph / 8) * 6.2832 * 9 : 0 },
              q.map(v => v / 7)
            );
          } finally {
            tick = oT;
          }
        }
      );
      BST.set(k, c);
    }
    const p = iso(e.x, e.y);
    X.drawImage(c, p[0] - S_ / 2, p[1] - S_ * dn, S_, S_);
  };
}
function lieStill(o) {
  // someone who has finished falling
  const f = () => {
    const L = lit(o.x, o.y).map(v => v * 1.2 + 0.05);
    o.man
      ? (LITO ? person : person1)(o.x, o.y, {
          ang: o.ang,
          step: 0,
          f: o.f,
          suit: o.suit,
          hat: o.hat,
          fall: o.fall ?? 1,
          back: o.back ?? 1,
          L,
          wound: 1,
          seed: o.seed || 1
        })
      : creature({ ...o, fall: o.fall ?? 1, step: 0, hurt: 0 }, L);
  };
  if ((o.fall ?? 1) < 1 || (o.age ?? 9) < 1.5) return f();
  o.cn ??= ++stN;
  still('dead' + o.cn, o.x, o.y, 78, 66, 52, f);
}

/* ---------- how hard the zone pushes back ---------- */
// 0 on the first morning, 1 for a well-worked survivor about three weeks in. It never locks a door; it only sharpens teeth.
const threat = () =>
  clamp((G.day - 1) * 0.034 + Math.min(0.3, G.done * 0.011) + Math.min(0.14, (G.lvl || 0) * 0.007), 0, 1); // full by about day 20, however you got there
Object.assign(BEASTS.lark, { hp: 52, sp: 182, dmg: 13 });
Object.assign(BEASTS.wader, { hp: 145, sp: 140, dmg: 23 });
Object.assign(BEASTS.toll, { hp: 260, sp: 96, dmg: 28 });
Object.assign(BEASTS.fitter, { hp: 175, sp: 235, dmg: 34 });
Object.assign(BEASTS.mule, { hp: 560, sp: 104, dmg: 42 });
Object.assign(BEASTS.gullet, { hp: 190, sp: 104, dmg: 15 });
Object.assign(BEASTS.spindle, { hp: 100, sp: 150, dmg: 18 });
Object.assign(BEASTS.stoker, { hp: 380, sp: 96, dmg: 32 });
const beastHp = k => Math.round(BEASTS[k].hp * (1 + threat() * 1.9) * mkH()),
  beastDmg = e => BEASTS[e.k].dmg * 2.15 * (1 + threat() * 1.35);
const manGrit = e => {
  if (e.fix) return e;
  const t = threat();
  e.hp = Math.round(e.hp * (1 + t * 0.4) * mkH());
  e.max = Math.round(e.max * (1 + t * 0.4) * mkH());
  e.arm = Math.min(66, e.arm + Math.round(t * 10));
  return e;
};

/* ---------- the rules that keep it fair ---------- */
// 1. Nobody shoots the instant they see you. 2. Only a few shoot at once; the rest move. 3. Teeth take turns.
// 4. From good health, no single hit kills. 5. Someone you cannot see shoots worse.
let biteT = 0;
const shooters = new Map();
const spotted = e => {
  if (e.man) {
    e.cd = Math.max(e.cd, 0.75 - e.rk * 0.06);
    e.bst = 0;
  }
};
function mayShoot(e) {
  if (e.crew || e.tgt !== P0) return 1;
  for (const [q, t] of shooters) if (tick - t > 1.1 || tick < t || q.hp <= 0) shooters.delete(q);
  if (shooters.has(e) || shooters.size < 2 + Math.floor(threat() * 2)) {
    shooters.set(e, tick);
    return 1;
  }
  e.cd = R(0.25, 0.5);
  return 0;
}
const shaky = e => {
  if (e.tgt !== P0) return 1;
  const p = toScreen(e.x, e.y, 30),
    off = p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh;
  return (
    ((off ? 1.7 : 1) *
      (1 + 0.7 * clamp((7 - G.day) / 6, 0, 1)) *
      (moving > 170 ? 1.12 : 1) *
      (1 - threat() * 0.4) *
      (e.brk > 0 ? 2 : 1)) /
    mkA()
  );
};
const fairHit = (limb, d) => {
  const L = G.limb[limb],
    m = LIMB[limb][1],
    have = L.hp;
  if (L.w > 0) return d;
  return have > m * 0.6 ? Math.min(d, have - m * 0.15) : d;
};
const mayBite = () => {
  if (biteT > 0) return 0;
  biteT =
    0.6 -
    threat() * 0.22 -
    (ents.reduce((n, e) => n + (!e.man && e.hp > 0 && hyp(e.x - G.x, e.y - G.y) < 170 ? 1 : 0), 0) > 2 ? 0.15 : 0);
  return 1;
};

/* ---------- habits ---------- */
{
  const b0 = beastMove;
  beastMove = (e, dt, d, dx, dy, pd) => {
    const t = threat();
    if (e.k === 'lark') {
      // a pack spreads out, then lunges one after another
      if (e.leap > 0) {
        e.leap -= dt;
        return { x: e.x + Math.cos(e.ca) * 100, y: e.y + Math.sin(e.ca) * 100, sp: 430 };
      }
      if (e.wind > 0) {
        e.wind -= dt;
        if (e.wind <= 0) {
          e.leap = 0.34;
          e.ca = Math.atan2(dy, dx);
          foley('wet', clamp(0.8 - pd / 500, 0.05, 0.7));
        }
        return { x: e.x, y: e.y, sp: 0 };
      }
      if (e.see && e.cd <= 0 && d > 60 && d < 135) {
        e.wind = 0.28;
        e.cd = R(1.6, 2.6);
        return { x: e.x, y: e.y, sp: 0 };
      }
      if (e.see && d > 110) {
        const w = ((e.id % 3) - 1) * 0.75 + Math.sin(tick * 3 + e.id) * 0.35,
          a = Math.atan2(dy, dx) + w;
        return { x: e.x + Math.cos(a) * 100, y: e.y + Math.sin(a) * 100, sp: BEASTS.lark.sp * (1 + t * 0.15) };
      }
    }
    if (e.k === 'wader') {
      // opens its wings, then comes all at once in a straight line
      if (e.leap > 0) {
        e.leap -= dt;
        return { x: e.x + Math.cos(e.ca) * 100, y: e.y + Math.sin(e.ca) * 100, sp: 430 };
      }
      if (e.wind > 0) {
        e.wind -= dt;
        if (e.wind <= 0) {
          e.leap = 0.6;
          e.ca = Math.atan2(dy, dx);
        }
        return { x: e.x, y: e.y, sp: 0 };
      }
      if (e.see && e.cd <= 0 && d > 90 && d < 260) {
        e.wind = 0.5;
        e.ca = Math.atan2(dy, dx);
        e.cd = R(2.6, 3.8);
        wave(e.x, e.y, '#8d9aa8', 0.9);
        foley('cloth', clamp(1 - pd / 500, 0.1, 0.9));
        return { x: e.x, y: e.y, sp: 0 };
      }
      if (e.see && d > 70 && e.cd > 0) {
        const a = Math.atan2(dy, dx) + e.side * 0.8;
        return { x: e.x + Math.cos(a) * 100, y: e.y + Math.sin(a) * 100, sp: BEASTS.wader.sp };
      }
    }
    if (e.k === 'stoker') {
      // slow, until it opens the damper
      if (e.leap > 0) {
        e.leap -= dt;
        if (rnd() < dt * 30)
          fx.push({
            t: 'em',
            x: e.x + R(-9, 9),
            y: e.y + R(-9, 9),
            z: R(20, 60),
            vx: R(-40, 40),
            vy: R(-40, 40),
            l: R(0.4, 0.9)
          });
        return { x: e.lx, y: e.ly, sp: 285 };
      }
      if (e.wind > 0) {
        e.wind -= dt;
        if (e.wind <= 0) e.leap = 1.5;
        return { x: e.x, y: e.y, sp: 0 };
      }
      if (e.see && e.cd <= 0 && d > 80 && d < 420) {
        e.wind = 0.6;
        e.cd = R(4.2, 5.8);
        wave(e.x, e.y, '#ff9a4c', 1.2);
        foley('metal', clamp(1.1 - pd / 600, 0.1, 1));
        return { x: e.x, y: e.y, sp: 0 };
      }
    }
    if (e.k === 'toll' && e.see && d < 240 && d > 60 && e.cd > 0)
      return { x: e.lx, y: e.ly, sp: BEASTS.toll.sp * (1.5 + t * 0.3) }; // hurries between bells
    if (e.k === 'fitter') {
      e.stare = Math.max(0, (e.stare || 0) + dt * (e.still ? 1 : -2));
      if (e.still && e.stare > 3) return { x: e.lx, y: e.ly, sp: 120 };
    } // you cannot hold it for ever
    return b0(e, dt, d, dx, dy, pd);
  };
}
const stiff = (e, by) => e.k === 'fitter' && e.still && by === P0; // rounds skip off it while it holds still
function regroup(e, dt) {
  // anyone past their first week who breaks away gets one bandage. Hit them again and it starts over
  if (!fallsBack(e)) {
    e.hide = 0;
    return;
  }
  e.mem = Math.max(e.mem || 0, 2);
  if (e.see || e.hurt > 0) {
    e.hide = 0;
    return;
  }
  e.hide = (e.hide || 0) + dt;
  if (e.hide > 3) {
    e.mended = 1;
    e.hide = 0;
    e.hp = Math.min(e.max, e.hp + e.max * 0.4);
    puff(e.x, e.y, '#d8cfba', 5);
    if (hyp(e.x - G.x, e.y - G.y) < 520) foley('tear', 0.5);
  }
}
let lx_ = 0,
  ly_ = 0;
const stepWorld = hookable(function stepWorld(dt) {
  if (dt > 0) {
    const k = Math.min(1, dt * 6),
      a = clamp((G.x - lx_) / dt, -300, 300),
      b = clamp((G.y - ly_) / dt, -300, 300);
    G.vx_ = (G.vx_ || 0) + (a - (G.vx_ || 0)) * k;
    G.vy_ = (G.vy_ || 0) + (b - (G.vy_ || 0)) * k;
    lx_ = G.x;
    ly_ = G.y;
  }
  biteT = Math.max(0, biteT - dt);
  for (const e of ents)
    if (e.k === 'stoker' && running && rnd() < dt * 7 && Math.abs(e.x - G.x) < 700 && Math.abs(e.y - G.y) < 700)
      fx.push({
        t: 'sm',
        x: e.x - Math.cos(e.ang) * 14,
        y: e.y - Math.sin(e.ang) * 14,
        z: 72,
        vx: R(-6, 6),
        vy: R(-6, 6),
        l: R(0.5, 0.9)
      });
});
