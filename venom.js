// Slack Water: Spindle venom. In a pack, one or two hang back and let go seven needles of pea-soup venom at a time while the rest close in, a turn each.
const VENOM = {
  needles: 7,
  gap: 0.085, // seconds between needles
  windup: 0.55,
  speed: 440,
  life: 0.95,
  dmg: 0.1, // each needle, as a share of a bite
  silt: 0.9, // each needle, before hazard resist
  slow: 34, // how fast it creeps while it winds up and fires
  from: 110, // how near and how far it will start a volley
  to: 345,
  keep: [205, 300], // where one that hangs back likes to stand
  rest: [2.8, 3.8],
  aloneRest: [4.5, 6.5],
  between: 0.75 // quiet between one spider's volley and the next
};
let NL = [],
  venT = 0, // nobody else starts a volley until this runs out
  venPack = 0,
  SPT = []; // whose turn it is to come in
const spindleAt = e => e.k === 'spindle' && e.hp > 0 && e.gh === undefined,
  isPlayer = t => t === P0 || t?.co !== undefined,
  heard = (name, e, more) =>
    eventBus.emit('audio:event', {
      name,
      creature_id: 'spindle',
      distance: hyp(e.x - G.x, e.y - G.y),
      position: { x: e.x, y: e.y },
      ...more
    });
function venomStop(e, rest) {
  e.vw = e.vn = e.wind = 0;
  e.vcd = Math.max(e.vcd || 0, rest);
}
// who hangs back: nobody when it is alone, one of two or three, two of four or more. It keeps the job until it dies
function venomRoles() {
  const packs = new Map();
  for (const e of ents) {
    if (!spindleAt(e)) continue;
    if (!isPlayer(e.tgt)) {
      if (e.vw > 0 || e.vn > 0) venomStop(e, 1);
      e.spit = e.mates = 0;
      continue;
    }
    if (!packs.has(e.tgt)) packs.set(e.tgt, []);
    packs.get(e.tgt).push(e);
  }
  for (const [t, L] of packs) {
    const far = e => hyp(e.x - t.x, e.y - t.y),
      want = L.length < 2 ? 0 : L.length < 4 ? 1 : 2;
    let n = 0;
    for (const e of L) {
      e.mates = L.length - 1;
      if (e.spit && ++n > want) e.spit = 0;
    }
    L.sort((a, b) => far(b) - far(a));
    for (const e of L) if (n < want && !e.spit) n += e.spit = 1;
  }
}
function venomNeedle(x, y, a, e, show) {
  NL.push({ x, y, a, l: VENOM.life, e, show, n: rnd() });
  heard('creature:venom_needle', { x, y });
}
// the volley itself. It can walk while it does this, only very slowly
function venomVolley(e, dt, d, dx, dy) {
  const a = Math.atan2(dy, dx);
  e.ang = a;
  e.bite = Math.max(e.bite || 0, 0.2);
  if (e.vw > 0) {
    e.vw -= dt;
    e.wind = Math.max(0.01, e.vw); // it rears up
    if (rnd() < dt * 26)
      fx.push({
        t: 'p',
        x: e.x + Math.cos(a) * 15,
        y: e.y + Math.sin(a) * 15,
        z: 22,
        vx: R(-14, 14),
        vy: R(-14, 14),
        vz: 0,
        c: pick(['#6f7528', '#8d9238']),
        s: R(1.4, 2.6),
        l: 0.45
      });
    if (e.vw <= 0) {
      e.vn = VENOM.needles;
      e.vt = 0;
    }
  } else {
    e.vt -= dt;
    while (e.vt <= 0 && e.vn > 0) {
      e.vt += VENOM.gap;
      e.vn--;
      const you = e.tgt === P0,
        ahead = you ? (d / VENOM.speed) * 0.45 : 0, // leads you by less than half, so changing direction works
        b = Math.atan2(dy + (G.vy_ || 0) * ahead, dx + (G.vx_ || 0) * ahead) + R(-0.075, 0.075),
        x = e.x + Math.cos(b) * 15,
        y = e.y + Math.sin(b) * 15;
      venomNeedle(x, y, b, e);
      if (netOn() && NET.seen?.has(e.id)) (NET.F ??= []).push([e.id, x | 0, y | 0, Math.round(b * 100), 'venom']);
    }
    e.wind = 0.05;
    if (e.vn <= 0) {
      e.wind = 0;
      e.vcd = R(...(e.mates ? VENOM.rest : VENOM.aloneRest)) - threat() * 0.5;
      e.cd = Math.max(e.cd, e.mates ? 0.6 : 1.5);
    }
  }
  const back = d < VENOM.keep[0] ? -1 : 0;
  return { x: e.x + dx * back - dy * e.side * 0.6, y: e.y + dy * back + dx * e.side * 0.6, sp: VENOM.slow };
}
{
  const b0 = beastMove;
  beastMove = (e, dt, d, dx, dy, pd) => {
    if (e.k !== 'spindle') return b0(e, dt, d, dx, dy, pd);
    if (!isPlayer(e.tgt)) {
      if (e.vw > 0 || e.vn > 0) venomStop(e, 1);
      return b0(e, dt, d, dx, dy, pd);
    }
    const t = e.tgt,
      sp = BEASTS.spindle.sp,
      mid = e.leap > 0 || e.rush > 0 || e.rw > 0 || e.par > 0;
    e.vcd = (e.vcd ?? (e.spit ? R(0.1, 0.7) : R(1.4, 2.6))) - dt;
    if (e.vw > 0 || e.vn > 0) {
      // a parry or a good knock puts a stop to it
      if (e.par > 0 || e.stun > 0 || e.stag > 0.3) venomStop(e, 1.3);
      else return venomVolley(e, dt, d, dx, dy);
    }
    if (mid || e.wind > 0) return b0(e, dt, d, dx, dy, pd);
    const ready =
      e.see && e.vcd <= 0 && venT <= 0 && d > VENOM.from && d < VENOM.to && !(e.stag > 0) && (e.spit || !e.mates);
    if (ready) {
      e.vw = VENOM.windup;
      venT = VENOM.windup + VENOM.needles * VENOM.gap + VENOM.between;
      wave(e.x, e.y, '#8d9238', 0.8);
      heard('creature:venom_windup', e, { duration_s: VENOM.windup });
      if (t === P0 && !G.venT) {
        G.venT = 1;
        note('That one is hanging back to spit needles. Keep moving, get behind something, or go for it first.', 5);
      }
      return venomVolley(e, dt, d, dx, dy);
    }
    if (e.spit) {
      const [near, far] = VENOM.keep;
      if (!e.see || d > far) return { x: e.lx, y: e.ly, sp };
      if (rnd() < dt * 0.3) e.side *= -1;
      if (d < near) return { x: e.x - dx - dy * e.side * 0.5, y: e.y - dy + dx * e.side * 0.5, sp: sp * 0.72 };
      return { x: e.x - dy * e.side, y: e.y + dx * e.side, sp: 46 };
    }
    if (e.mates > 1 && e.see) {
      // the front ones close in, but only one comes at you at a time; two once you are well known here
      if (!SPT.some(q => q.e === e)) {
        if (SPT.length < (threat() > 0.55 ? 2 : 1) && !(e.rst > tick) && d < 300) {
          SPT.push({ e, t: tick + 2.1 });
          e.rst = tick + 2.1 + R(0.7, 1.4);
        } else if (d < 210) {
          e.bite = Math.max(e.bite || 0, 0.3);
          const a = Math.atan2(-dy, -dx) + e.side * 0.5,
            r = 112 + (e.id % 3) * 15;
          if (rnd() < dt * 0.3) e.side *= -1;
          return { x: t.x + Math.cos(a) * r, y: t.y + Math.sin(a) * r, sp: sp * 0.95 };
        } else return { x: e.lx, y: e.ly, sp };
      }
    }
    return b0(e, dt, d, dx, dy, pd);
  };
}
function breakNeedle(q, you) {
  q.l = 0;
  const z = (q.h0 ?? 0) + 24 - hill(q.x, q.y);
  for (let i = 0; i < 5 + LV * 2; i++) {
    const a = q.a + Math.PI + R(-1.3, 1.3),
      v = R(30, 130);
    fx.push({
      t: 'p',
      x: q.x,
      y: q.y,
      z,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      vz: R(10, 90),
      c: pick(['#6f7528', '#8d9238', '#565c20', '#b9b766']),
      s: R(0.9, 2.2),
      l: R(0.18, 0.42)
    });
  }
  if (rnd() < 0.5) decal(q.x, q.y, 0.22, '#3b3f18');
  heard('creature:venom_shatter', q, { hit_player: !!you });
}
function venomTick(dt) {
  for (const q of NL) {
    q.l -= dt;
    for (let i = 0; i < 4 && q.l > 0; i++) {
      q.x += (Math.cos(q.a) * VENOM.speed * dt) / 4;
      q.y += (Math.sin(q.a) * VENOM.speed * dt) / 4;
      if (stopsAt(q.x, q.y, (q.h0 ??= hill(q.x, q.y)) + 24)) {
        breakNeedle(q);
        break;
      }
      const d = hyp(q.x - G.x, q.y - G.y);
      if (inReach() && d < 34 && !q.cv && !G.dead) {
        q.cv = 1;
        if (rnd() < coverOf(G.x, G.y, q.x - Math.cos(q.a) * 60, q.y - Math.sin(q.a) * 60, stance)) {
          breakNeedle(q);
          break;
        }
      }
      if (inReach() && d < 13 && !G.dead) {
        breakNeedle(q, 1);
        if (q.show) break; // a friend's game decides what this one does
        hits.push({ a: Math.atan2(-Math.sin(q.a), -Math.cos(q.a)), l: 0.5 });
        G.silt = Math.min(100, G.silt + VENOM.silt * (1 - clamp(S.env, 0, 80) / 100));
        siltHit = 0.5;
        hurtMe(beastDmg(q.e) * VENOM.dmg, pick(['legs', 'torso', 'torso', 'arms']), 0.3, 'Spindle venom');
        if (G.dead) return;
        break;
      }
      // it goes past the other spiders, and everything else on more than two legs. People it does hit
      const m = ents.find(o => o !== q.e && o.man && !o.fix && o.hp > 0 && hyp(o.x - q.x, o.y - q.y) < o.r + 3);
      if (m) {
        breakNeedle(q);
        if (!q.show) hurt(m, BEASTS.spindle.dmg * 0.2, q.e);
        break;
      }
    }
  }
  if (NL.length) NL = NL.filter(q => q.l > 0);
}
// a thin spine of pea-soup venom: a hard point with two barbs, a wet see-through body, and a string of drops coming off the back
function needleArt(q) {
  const z = (q.h0 ?? hill(q.x, q.y)) + 24 - hill(q.x, q.y),
    p = iso(q.x, q.y, z),
    o = iso(q.x - Math.cos(q.a) * 10, q.y - Math.sin(q.a) * 10, z),
    age = VENOM.life - q.l,
    wob = Math.sin(tick * 34 + q.n * 40);
  X.save();
  X.translate(p[0], p[1]);
  X.rotate(Math.atan2(p[1] - o[1], p[0] - o[0]));
  const tail = Math.min(14, 5 + age * 90),
    g = X.createLinearGradient(0, 0, -tail, 0);
  g.addColorStop(0, 'rgba(150,148,72,.8)');
  g.addColorStop(0.45, 'rgba(122,124,56,.55)');
  g.addColorStop(1, 'rgba(100,104,44,0)');
  X.fillStyle = g;
  X.beginPath();
  X.moveTo(3.5, 0);
  X.quadraticCurveTo(-1, -1.5, -5, -1.1 - wob * 0.3);
  X.quadraticCurveTo(-10, -0.3 + wob * 0.9, -tail, wob * 0.9);
  X.quadraticCurveTo(-10, 0.7 + wob * 0.9, -5, 1.1 - wob * 0.3);
  X.quadraticCurveTo(-1, 1.5, 3.5, 0);
  X.fill();
  X.strokeStyle = 'rgba(84,86,34,.9)';
  X.lineWidth = 0.7;
  X.beginPath();
  X.moveTo(4.5, 0);
  X.lineTo(-4, 0);
  for (const [x, y] of [
    [1.5, -2.3],
    [-1, 2.5],
    [-4, -2]
  ]) {
    X.moveTo(x, 0);
    X.lineTo(x - 3.2, y);
  }
  X.stroke();
  X.fillStyle = 'rgba(232,230,160,.75)';
  X.fillRect(-1.5, -0.8, 2.6, 0.6);
  X.fillStyle = 'rgba(130,132,60,.5)';
  for (let i = 0; i < 1 + LV; i++) {
    const back = tail + 3 + i * 5;
    if (age * VENOM.speed < back + 12) break;
    X.beginPath();
    X.arc(-back, Math.sin(tick * 15 + i * 2.1 + q.n * 9) * 1.3, 1 - i * 0.22, 0, 7);
    X.fill();
  }
  X.restore();
}
CUTS.add('Spindle venom');
BEASTD['Spindle venom'] = 'Stitched full of venom by a Spindle';
BEASTLORE.spindle =
  'Loom steel on eight legs. In a pack, one or two hang back, slow right down and spit seven venom needles that hurt and fill you with silt, while the rest close in. Keep moving, or put something solid in the way. It crouches before it leaps, so step sideways when it goes still.';
{
  stepWorld.after(dt => {
    if (!running || G.dead) return;
    venT = Math.max(0, venT - dt);
    if (SPT.length) SPT = SPT.filter(q => q.t > tick && q.t < tick + 3 && q.e.hp > 0 && !q.e.spit);
    if ((venPack -= dt) <= 0) {
      venPack = 0.25;
      venomRoles();
    }
    if (NL.length) venomTick(dt);
  });
  startWorld.after(() => {
    NL = [];
    SPT = [];
    venT = venPack = 0;
  });
  // in a friend's game the needles are only for show
  const g0 = ghostFire;
  ghostFire = (o, m) => {
    if (m[4] !== 'venom') return g0(o, m);
    if (hyp(m[1] - G.x, m[2] - G.y) < 1500)
      venomNeedle(
        m[1],
        m[2],
        m[3] / 100,
        ents.find(e => e.gh === o && e.rid === m[0]),
        1
      );
  };
  drawExtras.after((Q, vis) => {
    for (const q of NL) if (vis(q.x, q.y)) Q.push([q.x + q.y + 10, 7, () => needleArt(q)]);
  });
}
