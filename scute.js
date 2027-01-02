// Slack Water: the Scute. It lives under the street, it is blind, and it comes to whatever is loud. Hurt it and it goes off to mend.
const SCUTE = {
  // how far each kind of noise carries to one that is under the street
  gun: 950,
  bigGun: 1150,
  quietGun: 240,
  blast: 1200,
  scrap: 460,
  smash: 340,
  bell: 700,
  run: 380,
  walk: 130,
  still: 80, // moving slower than this makes no sound at all
  runs: 178, // moving faster than this is running
  seek: 205, // speed under the street while it follows a noise
  roam: 62,
  flee: 300,
  up: 168, // speed on the surface
  rise: 0.85, // from the first crack to coming through: the time there is to move
  riseR: 50,
  rest: [1.3, 2.4], // between going under and being ready to come up again
  stay: 7.5, // how long it stays up
  wind: 0.55, // head down before the tusks come up
  thrust: 0.26,
  goreV: 430,
  dive: 0.6,
  flees: 0.38, // share of its health at which it gives up and goes
  tries: 3, // after going off to mend this often it stays and fights
  alone: 270, // nobody this close, or it cannot mend
  mend: 0.05, // of its health a second
  well: 0.85
};
let WAKES = [], // where the paving has been lifted
  scuteT = 0;
const isScute = e => e.k === 'mule' && e.hp > 0 && e.gh === undefined && !(e.dev && !labFight),
  scuteSay = (name, e, more) =>
    eventBus.emit('audio:event', {
      name,
      creature_id: 'scute',
      distance: hyp(e.x - G.x, e.y - G.y),
      position: { x: e.x, y: e.y },
      ...more
    }),
  scuteIn = e => (e.room === undefined ? !!labFight : true),
  // is it in the same place as you: the street, one room, or the pit (where they keep the number of the room they came from)
  scuteWith = e => !!labFight || e.room === G.in?.r;
// something made a noise. Every Scute in earshot turns to the one that is loudest from where it is
function loud(x, y, reach, by = null) {
  const room = by && by !== P0 ? by.room : G.in?.r;
  for (const e of ents) {
    if (e.k !== 'mule' || !isScute(e) || (!labFight && e.room !== room) || e === by) continue;
    const d = hyp(x - e.x, y - e.y),
      v = reach - d;
    if (v <= 0 || e.st_ === 'flee' || e.st_ === 'mend') continue;
    if (e.ht > tick - 2.5 && v < e.hv * 0.55) continue;
    Object.assign(e, { hx: x, hy: y, ht: tick, hs: tick, hv: v, hby: by });
  }
}
function scuteGo(e, s, t = 0) {
  e.st_ = s;
  e.sT = t;
  e.wind = e.leap = 0;
  e.pose = 0;
  e.hid = e.sub = s === 'under' || s === 'flee' ? 1 : 0;
  if (e.hid) {
    e.tgt = null;
    e.mem = e.see = e.par = e.wdd = 0;
    e.ox_ = e.oy_ = undefined;
    e.pth = e.dw = null;
    e.sunk = 1;
    if (target === e) target = null;
  }
}
// the nearest place it can come through: open ground, and never inside a base
function scuteDoor(e, x, y) {
  const ok = (a, b) =>
    (scuteIn(e) ? openAt(a, b, e.r) : freeAt(a, b, e.r) && !blockedAt(a, b)) &&
    !(!scuteIn(e) && FK.some(f => hyp(campOf(f).x - a, campOf(f).y - b) < 330));
  if (ok(x, y)) return { x, y };
  for (let r = 24; r < 170; r += 24)
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628 + r,
        u = x + Math.cos(a) * r,
        v = y + Math.sin(a) * r;
      if (ok(u, v)) return { x: u, y: v };
    }
  return null;
}
// somewhere a street or two off that nobody can see from where you are
function scuteDen(e) {
  let best = null,
    bs = -1e9;
  for (let i = 0; i < 40; i++) {
    const a = R(0, 6.283),
      r = R(480, 860),
      p = scuteDoor(e, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r);
    if (!p) continue;
    const d = hyp(p.x - G.x, p.y - G.y),
      s = (los(p.x, p.y, G.x, G.y) ? -600 : 0) + (inSight(p.x, p.y) ? -500 : 0) - Math.abs(d - 680) - r * 0.2;
    if (d > 380 && d < 1150 && s > bs) {
      bs = s;
      best = p;
    }
  }
  return best;
}
function scuteFlees(e) {
  if (scuteIn(e) || (e.fled || 0) >= SCUTE.tries || e.hp > e.max * SCUTE.flees) return false;
  const p = scuteDen(e);
  if (!p) return false;
  e.fled = (e.fled || 0) + 1;
  e.den = p;
  return true;
}
function scuteHit(e, reach, m, push) {
  // whatever is in front of the tusks, or over its head as it comes through
  for (const t of [...(G.dead || !scuteWith(e) ? [] : [P0]), ...ents]) {
    if (t === e || (t !== P0 && (!(t.hp > 0) || t.fix || t.hid || (!t.man && t.co === undefined)))) continue;
    const d = hyp(t.x - e.x, t.y - e.y),
      a = Math.atan2(t.y - e.y, t.x - e.x);
    if (d > reach || e.hitL?.includes(t)) continue;
    if (!push && Math.cos(a - e.ca) < 0.35 && d > e.r + 8) continue;
    (e.hitL ??= []).push(t);
    if (t === P0) {
      if (e.safe > 0) continue;
      clawMe(e, m);
      shove(G, Math.cos(a) * 22, Math.sin(a) * 22);
    } else {
      hitv = [Math.cos(a) * 600, Math.sin(a) * 600];
      hurt(t, BEASTS.mule.dmg * 1.3 * m, e);
      hitv = null;
      if (t.hp > 0) shove(t, Math.cos(a) * 18, Math.sin(a) * 18);
    }
    scuteSay('creature:scute_gore', e, { hit_player: t === P0 });
  }
}
const scuteNear = e => {
  // what it can feel through the ground when it is right on top of it
  let b = null,
    bd = 130;
  if (!G.dead && scuteWith(e)) {
    bd = Math.min(bd, hyp(G.x - e.x, G.y - e.y));
    if (bd < 130) b = P0;
  }
  for (const o of ents)
    if (o !== e && o.hp > 0 && !o.hid && !o.fix && (o.man || o.co !== undefined)) {
      const d = hyp(o.x - e.x, o.y - e.y);
      if (d < bd) {
        bd = d;
        b = o;
      }
    }
  return b;
};
function scuteUnder(e, dt) {
  const fleeing = e.st_ === 'flee',
    hot = e.ht > tick - 9;
  let x, y, sp;
  if (fleeing) {
    ({ x, y } = e.den);
    sp = SCUTE.flee;
  } else if (hot) {
    x = e.hx;
    y = e.hy;
    sp = SCUTE.seek * (1 + threat() * 0.2);
  } else {
    // nothing to hear: it drifts about the block it came from
    e.hm ??= e.home ? { ...e.home } : { x: e.x, y: e.y };
    if (!e.ro || hyp(e.ro.x - e.x, e.ro.y - e.y) < 20 || (e.roT -= dt) < 0) {
      const a = R(0, 6.283),
        r = R(60, 300);
      e.ro = { x: clamp(e.hm.x + Math.cos(a) * r, 40, W - 40), y: clamp(e.hm.y + Math.sin(a) * r, 40, H - 40) };
      e.roT = 9;
    }
    ({ x, y } = e.ro);
    sp = SCUTE.roam;
  }
  const d = hyp(x - e.x, y - e.y),
    go = Math.min(d, sp * dt),
    a = Math.atan2(y - e.y, x - e.x);
  if (d > 1) {
    e.x += Math.cos(a) * go;
    e.y += Math.sin(a) * go;
    e.ang += Math.atan2(Math.sin(a - e.ang), Math.cos(a - e.ang)) * Math.min(1, dt * 8);
    if (scuteIn(e)) collide(e, e.r);
  }
  // the street gives it away
  e.wk = (e.wk || 0) + go;
  if (e.wk > 15) {
    e.wk = 0;
    wakeAt(e.x, e.y, fleeing || hot ? 1 : 0.6);
    if (fleeing && rnd() < 0.5) decal(e.x + R(-9, 9), e.y + R(-9, 9), R(0.18, 0.34), '#4a1512');
    if (netOn()) (NET.F ??= []).push([e.id, e.x | 0, e.y | 0, hot ? 100 : 60, 'wake']);
  }
  if ((e.rum = (e.rum || 0) - dt) <= 0) {
    e.rum = hot || fleeing ? 0.42 : 1.1;
    scuteSay('creature:scute_burrow', e, { intensity: hot || fleeing ? 1 : 0.45 });
  }
  if (hot && !fleeing && !G.scT && hyp(e.x - G.x, e.y - G.y) < 420) {
    G.scT = 1;
    note(
      'Something is coming under the street. It cannot see you, it hunts by sound. Stand still or creep, and throw scrap to send it somewhere else.',
      8
    );
  }
  if (fleeing) {
    if (d < 12) scuteGo(e, 'mend');
    return;
  }
  e.sT -= dt;
  if (!hot || d > 26 || e.sT > 0) return;
  const p = scuteDoor(e, e.x, e.y);
  if (!p) {
    e.ht = -99;
    return;
  }
  e.x = p.x;
  e.y = p.y;
  scuteGo(e, 'rise', SCUTE.rise);
  e.sunk = 1;
  scuteSay('creature:scute_rise', e, { duration_s: SCUTE.rise });
}
function scuteThink(e, dt, t0) {
  if (!e.st_) scuteGo(e, 'under');
  const pd = hyp(e.x - G.x, e.y - G.y),
    eye = e.room === undefined ? here() : G;
  e.look = 1; // it has eyes and they have not worked for a long time
  if (hyp(e.x - eye.x, e.y - eye.y) > 1500) {
    e.go = 0;
    return;
  }
  const s = e.st_;
  if (s === 'under' || s === 'flee') {
    e.hurt = 0;
    return scuteUnder(e, dt);
  }
  e.sT -= dt;
  const plain = () => {
    if (e.hurt > 0) e.hurt -= dt;
    if (e.stag > 0) e.stag -= dt;
    e.go = 0;
  };
  if (s === 'rise') {
    plain();
    if (pd < 500) shake = Math.max(shake, 2.2 * (1 - pd / 500));
    if (rnd() < dt * 26)
      fx.push({ t: 'sm', x: e.x + R(-34, 34), y: e.y + R(-34, 34), z: 3, vx: R(-20, 20), vy: R(-20, 20), l: 0.5 });
    if (e.sT > 0) return;
    const t = scuteNear(e);
    if (t) e.ang = Math.atan2(t.y - e.y, t.x - e.x);
    e.ca = e.ang;
    e.hitL = null;
    scuteGo(e, 'up', SCUTE.stay * (1 + threat() * 0.25));
    e.leap = 0.3;
    e.cd = 0.9;
    e.gores = 0;
    if (t) Object.assign(e, { hx: t.x, hy: t.y, ht: tick, hv: 300, hby: t });
    scuteBurst(e);
    scuteHit(e, SCUTE.riseR, 0.6, 1);
    return;
  }
  if (s === 'dive') {
    plain();
    e.sunk = clamp(1 - e.sT / SCUTE.dive, 0, 1);
    if (e.sT > 0) return;
    if (e.den) scuteGo(e, 'flee');
    else {
      if (!(e.hs > tick - 2)) e.ht = -99; // you went quiet, and it has no idea where you are any more
      scuteGo(e, 'under', R(...SCUTE.rest) * (1 - threat() * 0.35));
    }
    return;
  }
  e.sunk = Math.max(0, (e.sunk || 0) - dt * 5.5);
  if (s === 'mend') {
    plain();
    e.den = null;
    e.calm_ = (e.calm_ || 0) + dt;
    const close =
      (!G.in && !G.dead && pd < SCUTE.alone) ||
      ents.some(o => o.man && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) < SCUTE.alone * 0.6);
    if (close) e.calm_ = Math.min(e.calm_, 1.5);
    if (e.calm_ > 2.5) {
      e.hp = Math.min(e.max, e.hp + e.max * SCUTE.mend * dt);
      if (rnd() < dt * 5)
        fx.push({ t: 'em', x: e.x + R(-26, 26), y: e.y + R(-26, 26), z: R(10, 46), vx: 0, vy: 0, l: 0.5 });
    }
    // footsteps right beside it are enough, however badly it is hurt
    if (close && pd < 150 && moving > SCUTE.still && !G.in) {
      Object.assign(e, { hx: G.x, hy: G.y, ht: tick, hv: 200, hby: P0 });
      if (scuteFlees(e)) return scuteGo(e, 'dive', SCUTE.dive);
      e.cd = 0.5;
      return scuteGo(e, 'up', SCUTE.stay);
    }
    if (e.hp >= e.max * SCUTE.well) {
      e.hm = null;
      scuteGo(e, 'dive', SCUTE.dive);
    }
    return;
  }
  // up in the street
  if (e.leap > 0) {
    // the tusks are coming up
    e.leap -= dt;
    plain();
    const v = SCUTE.goreV * dt * (e.stun > 0 ? 0 : 1);
    if (e.gores) {
      e.x += Math.cos(e.ca) * v;
      e.y += Math.sin(e.ca) * v;
      collide(e, e.r);
      scuteHit(e, e.r + 30, 1);
    }
    if (e.leap <= 0) e.cd = R(1.1, 1.8) - threat() * 0.4;
    return;
  }
  if (e.wind > 0) {
    plain();
    if (e.stun > 0 || e.par > 0) {
      e.wind = e.pose = 0;
      return;
    }
    e.cd = 1;
    e.wind -= dt;
    e.pose = 9;
    if (e.wind > 0.16) {
      const q = Math.atan2(e.hy - e.y, e.hx - e.x) - e.ang,
        k = Math.atan2(Math.sin(q), Math.cos(q));
      e.ang += clamp(k, -2.6 * dt, 2.6 * dt);
      e.ca = e.ang;
    }
    if (e.wind <= 0) {
      e.pose = 0;
      e.leap = SCUTE.thrust;
      e.hitL = null;
      e.gores = (e.gores || 0) + 1;
      foley('heave', clamp(1 - pd / 600, 0.1, 0.9));
    }
    return;
  }
  const t = e.hby?.hp > 0 && !(e.hby === P0 && !scuteWith(e)) ? e.hby : null,
    felt = scuteNear(e);
  if (felt && hyp(felt.x - e.x, felt.y - e.y) < e.r + 30)
    Object.assign(e, { hx: felt.x, hy: felt.y, ht: tick, hby: felt, hv: 200 });
  const lost = e.ht < tick - 2.6;
  if (e.stun > 0 || e.par > 0) return plain();
  if (e.sT <= 0 || (lost && e.ht < tick - 4.2)) return scuteGo(e, 'dive', SCUTE.dive);
  const d = hyp(e.hx - e.x, e.hy - e.y);
  if (d < 24 || lost) {
    // it got to where the noise was, and there is nothing there: it casts about
    e.cd -= dt;
    plain();
    e.tgt = null;
    e.ang += Math.sin(tick * 2.1 + e.id) * dt * 1.5;
    return;
  }
  e.tgt = t || (e.dec ??= { hp: 1, r: 1 });
  if (!t) Object.assign(e.dec, { x: e.hx, y: e.hy });
  e.mem = 5;
  e.see = 0;
  e.lx = e.hx;
  e.ly = e.hy;
  e.bite = 1; // only the tusks
  t0(e, dt);
  if (e.cd <= 0 && d < 125 && t && !(e.stag > 0)) {
    e.ang = Math.atan2(e.hy - e.y, e.hx - e.x);
    if (t === P0 && d < e.r + 40 && rearUp(e)) {
      e.cd = PARW + 0.9;
    } else {
      e.wind = SCUTE.wind * (1.1 - threat() * 0.2);
      scuteSay('creature:scute_windup', e, { duration_s: e.wind });
    }
  }
}
function wakeAt(x, y, k) {
  if (hyp(x - G.x, y - G.y) > 1100) return;
  WAKES.push({ x: x + R(-3, 3), y: y + R(-3, 3), k, l: 1.7, s: rnd() * 99 });
  if (WAKES.length > 150) WAKES.shift();
  if (rnd() < 0.4 * k)
    fx.push({ t: 'sm', x: x + R(-10, 10), y: y + R(-10, 10), z: 3, vx: R(-14, 14), vy: R(-14, 14), l: 0.45 });
}
function scuteBurst(e) {
  const pd = hyp(e.x - G.x, e.y - G.y);
  shake = Math.min(13, shake + 11 * clamp(1 - pd / 600, 0, 1));
  ring(e.x, e.y, 62, '#b9b0a0');
  decal(e.x, e.y, 0.9, '#1a1714');
  for (let i = 0; i < 14 + LV * 8; i++) {
    const a = R(0, 6.283),
      v = R(40, 210);
    fx.push({
      t: 'p',
      x: e.x + Math.cos(a) * 18,
      y: e.y + Math.sin(a) * 18,
      z: R(2, 16),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      vz: R(60, 220),
      c: pick(['#4b4a50', '#37363c', '#6a645c', '#2a241f']),
      s: R(3, 8),
      l: R(0.4, 0.8)
    });
  }
  for (let i = 0; i < 8; i++)
    fx.push({
      t: 'sm',
      x: e.x + R(-30, 30),
      y: e.y + R(-30, 30),
      z: R(2, 24),
      vx: R(-40, 40),
      vy: R(-40, 40),
      l: R(0.6, 1.1)
    });
  scuteSay('creature:scute_breach', e);
  if (pd < 360) buzz(45);
}
{
  const t0 = think;
  think = (e, dt) => {
    if (e.k !== 'mule') return t0(e, dt);
    if (isScute(e)) return scuteThink(e, dt, t0);
    if (e.gh !== undefined) ghostScute(e, dt);
    t0(e, dt);
  };
  // it runs straight at the noise; the rest of what think does (walls, snags, staggering) still holds
  const b0 = beastMove;
  beastMove = (e, dt, d, dx, dy, pd) =>
    e.k === 'mule'
      ? { x: e.lx, y: e.ly, sp: d < e.r + 34 && e.hby?.hp > 0 ? 0 : SCUTE.up * (1 + threat() * 0.2) }
      : b0(e, dt, d, dx, dy, pd);
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (e.k !== 'mule' || !isScute(e)) return h0(e, d, by, ap);
    if (e.hid) return; // there is a street in the way
    const was = e.st_;
    h0(e, was === 'rise' ? d * 0.4 : d, by, ap);
    if (e.hp <= 0) return;
    e.calm_ = 0;
    if (by && by.x !== undefined && was !== 'dive')
      Object.assign(e, { hx: by.x, hy: by.y, ht: tick, hv: 500, hby: by });
    if (was !== 'dive' && was !== 'rise' && scuteFlees(e)) {
      scuteGo(e, 'dive', SCUTE.dive);
      scuteSay('creature:scute_flee', e);
      if (!G.scF) {
        G.scF = 1;
        note(
          'It has had enough and gone to mend. Follow the broken paving and the blood, and do not leave it alone for long.',
          7
        );
      }
    } else if (was === 'mend') {
      e.cd = 0.4;
      scuteGo(e, 'up', SCUTE.stay);
    }
  };
  const f0 = foe;
  foe = (a, b) => (b?.hid && b.k === 'mule' ? false : f0(a, b));
}
/* ---------- what counts as loud ---------- */
{
  const f0 = fire;
  fire = (s, g, a, o) => {
    f0(s, g, a, o);
    const D = GUNS[g.k],
      q = g.up?.qt || D.qt;
    loud(s.x, s.y, q ? SCUTE.quietGun : D.pel || D.dmg > 45 ? SCUTE.bigGun : SCUTE.gun, o);
  };
  const b0 = blast;
  blast = b => {
    b0(b);
    loud(b.x, b.y, SCUTE.blast);
  };
  scrapLands.after((x, y) => loud(x, y, SCUTE.scrap));
  const m0 = burst;
  burst = n => {
    m0(n);
    loud(n.x1, n.y1, SCUTE.blast);
  };
  const k0 = hitCrate;
  hitCrate = (...a) => {
    k0(...a);
    loud(G.x, G.y, SCUTE.smash, P0);
  };
  const h0 = meleeHit;
  meleeHit = () => {
    const bash = mel?.kind === 'bash';
    h0();
    if (bash) loud(G.x, G.y, SCUTE.smash, P0);
  };
}
{
  stepWorld.after(dt => {
    if (!running || G.dead) return;
    if (WAKES.length) {
      for (const w of WAKES) w.l -= dt;
      WAKES = WAKES.filter(w => w.l > 0);
    }
    if ((scuteT -= dt) > 0) return;
    scuteT = 0.3;
    if (!ents.some(e => e.k === 'mule')) return;
    const step = v => (v > SCUTE.runs ? SCUTE.run : v > SCUTE.still ? SCUTE.walk : 0),
      n = step(moving) * (1 - S.stealth / 200);
    if (n) loud(G.x, G.y, n, P0);
    for (const o of ents)
      if (o.co !== undefined && o.hp > 0 && !o.down) {
        const v = step((o.mv || 0) * 1.1);
        if (v) loud(o.x, o.y, v, o);
      } else if (o.k === 'toll' && o.hp > 0 && o.calls > (o.rang || 0)) {
        o.rang = o.calls;
        loud(o.x, o.y, SCUTE.bell, o);
      } else if (o.man && !o.fix && o.hp > 0 && o.rl > 120) loud(o.x, o.y, SCUTE.walk, o);
  });
  startWorld.after(() => {
    WAKES = [];
    scuteT = 0;
  });
  // a friend sees the paving move too
  const g0 = ghostFire;
  ghostFire = (o, m) => (m[4] === 'wake' ? wakeAt(m[1], m[2], m[3] / 100) : g0(o, m));
}
function ghostScute(e, dt) {
  // somebody else's game runs this one; here it only has to come up out of the ground when it arrives
  if (e.born_) {
    e.sunk = Math.max(0, (e.sunk || 0) - dt * 5.5);
    return;
  }
  if (e.st_ === 'rise' && (e.sT -= dt) > 0) return;
  if (e.st_ === 'rise') scuteBurst(e);
  e.born_ = 1;
}
/* ---------- how it looks ---------- */
BFB.mule = 1; // until its pictures are unpacked there is nothing to see, rather than something else
{
  const c0 = creature;
  creature = (e, L) => {
    if (e.k !== 'mule' || !(e.sunk > 0)) return c0(e, L);
    // coming up or going down: cut off at the edge of the hole
    const p = iso(e.x, e.y);
    if (e.sunk < 1) {
      X.save();
      X.beginPath();
      X.rect(p[0] - 160, p[1] - 300, 320, 300);
      X.ellipse(p[0], p[1], 66, 27, 0, 0, 6.2832);
      X.clip('nonzero');
      X.translate(p[0], e.sunk * 118);
      X.scale(1 - e.sunk * 0.4, 1);
      X.translate(-p[0], 0);
      c0(e, L);
      X.restore();
    }
  };
  const slab = (x, y, r, a, c, up, L) => {
    // one lifted paving stone, tipped back
    const q = iso(x, y),
      w = r * (1 + 0.3 * Math.sin(a * 7)),
      P = [0, 1, 2, 3].map(i => {
        const b = a + i * 1.571;
        return [q[0] + Math.cos(b) * w, q[1] + Math.sin(b) * w * 0.5 - up * (i < 2 ? 1 : 0.35)];
      });
    X.fillStyle = 'rgba(8,7,8,.62)';
    X.beginPath();
    X.ellipse(q[0], q[1] + 1.5, w * 1.15, w * 0.56, 0, 0, 7);
    X.fill();
    // its broken edge, then its face
    X.fillStyle = tint('#29272b', L);
    X.beginPath();
    P.forEach((v, i) => (i ? X.lineTo(v[0], v[1] + 3.2) : X.moveTo(v[0], v[1] + 3.2)));
    X.closePath();
    X.fill();
    X.fillStyle = tint(c, L);
    X.beginPath();
    P.forEach((v, i) => (i ? X.lineTo(...v) : X.moveTo(...v)));
    X.closePath();
    X.fill();
    X.strokeStyle = tint('#8d8a8c', L);
    X.lineWidth = 0.8;
    X.beginPath();
    X.moveTo(...P[0]);
    X.lineTo(...P[1]);
    X.stroke();
  };
  drawExtras.after((Q, vis) => {
    for (const w of WAKES)
      if (vis(w.x, w.y))
        Q.push([
          w.x + w.y - 60,
          7,
          () => {
            const t = 1.7 - w.l,
              up = Math.min(1, t * 9) * Math.min(1, w.l / 1.1),
              L = lit(w.x, w.y).map(v => v * 1.15 + 0.05);
            X.globalAlpha = Math.min(1, w.l * 1.6);
            for (let i = 0; i < 3; i++) {
              const a = w.s + i * 2.1;
              slab(
                w.x + Math.cos(a) * 11 * w.k,
                w.y + Math.sin(a) * 11 * w.k,
                7.5 * w.k,
                a,
                ['#56535a', '#47444b', '#625c55'][i],
                up * 5.5 * w.k,
                L
              );
            }
            X.globalAlpha = 1;
          }
        ]);
    for (const e of ents)
      if (e.k === 'mule' && (e.st_ === 'rise' || e.st_ === 'dive' || e.sunk > 0) && !e.hid && vis(e.x, e.y)) {
        const rise = e.st_ === 'rise',
          f = rise ? clamp(1 - e.sT / SCUTE.rise, 0, 1) : 1,
          L = lit(e.x, e.y).map(v => v * 1.15 + 0.05),
          j = rise && !calm ? 2.2 : 0;
        Q.push([
          e.x + e.y - 90,
          7,
          () => {
            const p = iso(e.x, e.y);
            X.fillStyle = `rgba(6,5,6,${0.25 + 0.6 * f})`;
            X.beginPath();
            X.ellipse(p[0], p[1], 62 * f, 29 * f, 0, 0, 7);
            X.fill();
            if (rise) {
              // where not to be standing
              X.strokeStyle = `rgba(214,70,44,${0.35 + 0.45 * f})`;
              X.lineWidth = 2;
              X.beginPath();
              X.ellipse(p[0], p[1], SCUTE.riseR * 1.16, SCUTE.riseR * 0.58, 0, 0, 7);
              X.stroke();
            }
          }
        ]);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236 + (e.id % 7),
            r = 40 * (0.55 + 0.45 * f) + (i % 3) * 5,
            x = e.x + Math.cos(a) * r + R(-j, j),
            y = e.y + Math.sin(a) * r + R(-j, j);
          Q.push([
            x + y,
            7,
            () =>
              slab(
                x,
                y,
                9 + (i % 3) * 2.5,
                a * 1.7,
                ['#56535a', '#47444b', '#625c55'][i % 3],
                (4 + (i % 4) * 2.2) * f,
                L
              )
          ]);
        }
      }
  });
}
/* ---------- what it is called ---------- */
Object.assign(BEASTS.mule, { col: '#565a4e', sp: SCUTE.up });
