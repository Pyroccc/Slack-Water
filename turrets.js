// Slack Water: the guns at the gates. Three barrels on a post sunk into the ground beside every way into a base, looking
// outward, sweeping slowly from side to side behind a red beam. They fire until the drum is dry, then have to change it.

const TURR = 430, // how far they see
  TARC = 1.45, // how far either side of straight ahead the head can turn
  TSWEEP = 0.95, // and how far it does when nothing is happening
  TDRUM = 34,
  TRATE = 0.078,
  TNEAR = 220, // inside this the motor works harder, and is at its hardest by TNEAR - 120
  TTURN = 1.7, // how fast the head follows somebody far off, in radians a second
  TTURNN = 4.4, // and somebody at its foot: enough for a Mudlark running round it, not for you at a run
  TGRUDGE = 4, // seconds it remembers who hit it
  TLOAD = 2.9, // seconds to change the drum
  TBACK = 1.5 * 1440; // minutes until a wreck is replaced
const TPOST = {}; // for every base: where they stand, and which way is out
for (const f of FK) {
  const m = campOf(f),
    L = (TPOST[f] = []);
  // the four street mouths of a camp: middle, the way out, and which side to try first
  for (const [mx, my, nx, ny, side] of [
    [40, -412, 0, -1, 1],
    [402, 10, 1, 0, 1],
    [5, 412, 0, 1, -1],
    [-440, -5, -1, 0, 1]
  ]) {
    let best = null;
    for (const s of [side, -side])
      for (let t = 62; t <= 170; t += 8)
        for (let o = 0; o <= 56; o += 8) {
          const x = Math.round(m.x + mx + nx * o + (nx ? 0 : t * s)),
            y = Math.round(m.y + my + ny * o + (nx ? t * s : 0));
          if (!freeAt(x, y, 19) || sheltered(x, y) || !dryAt(x, y, 10)) continue;
          // walls to the south and east hide whatever stands close behind them, so there it stands further out
          const k = Math.abs(t - 74) + Math.abs(o - (nx + ny < 0 ? 44 : 12)) * 1.2 + (s === side ? 0 : 30);
          if (!best || k < best.k) best = { x, y, k };
        }
    if (!best) continue;
    L.push({ x: best.x, y: best.y, a: Math.atan2(ny, nx) });
    const b = { x: best.x - 9, y: best.y - 9, w: 18, h: 18, t: 'low' };
    for (let i = Math.floor(b.x / GC); i <= Math.floor((b.x + b.w) / GC); i++)
      for (let j = Math.floor(b.y / GC); j <= Math.floor((b.y + b.h) / GC); j++) {
        const k = gk(i, j);
        (grid.get(k) || grid.set(k, []).get(k)).push(b);
      }
  }
}
const tHurt = () => clamp(1.25 * ((G.lvl || 1) / 10) ** 1.6, 0.1, 1.7), // what you do to one: next to nothing at first, a third at level 5, all of it at 10
  tKey = (p, i) => p + i;
function mkTurret(p, i) {
  const s = TPOST[p][i],
    e = mkMan(holdOf(p), s.x, s.y, { role: 'turret', tur: 1, rk: 4, hp: 560, max: 560, arm: 42, r: 15 });
  e.g = newGun('flywheel', 60, 60);
  e.g.am = 's';
  e.hp = e.max = Math.round(560 * mkH()); // the same steel on day one and day fifty
  e.arm = 42;
  return Object.assign(e, {
    at: p,
    slot: i,
    home: { x: s.x, y: s.y },
    out: s.a,
    ang: s.a,
    av: 0,
    ph: R(0, 6.28),
    drum: TDRUM,
    load: 0,
    spin: 0,
    roll: 0,
    kick: 0,
    hot: 0,
    lock: 0,
    tier: 0,
    hat: null
  });
}

/* ---------- looking, turning, firing ---------- */
const offOut = (e, x, y) => wrapA(Math.atan2(y - e.y, x - e.x) - e.out);
// whoever is at its foot and has hit it, or is already its target, it will follow all the way round
const turnsTo = (e, o) =>
  (o === e.tgt || (o === e.atk && e.atkT > tick)) && hyp(o.x - e.x, o.y - e.y) < (o === e.tgt ? TNEAR : TNEAR - 40);
function turretLook(e) {
  const reach = e.hitT > tick ? TURR + 220 : TURR;
  let best = null,
    bd = 1e9;
  const can = (o, far) => {
    const d = hyp(o.x - e.x, o.y - e.y),
      k = (d / far) * (o === e.tgt ? 0.7 : 1); // it finishes with one before it swings to another just as near
    if (d > reach * far || k > bd || (Math.abs(offOut(e, o.x, o.y)) > TARC && !turnsTo(e, o))) return;
    // it notices what the beam comes near, and does not forget it while it can still see it
    if (e.tgt !== o && !(e.hitT > tick) && Math.abs(wrapA(Math.atan2(o.y - e.y, o.x - e.x) - e.ang)) > 0.55) return;
    if (!los(e.x, e.y, o.x, o.y)) return;
    bd = k;
    best = o;
  };
  if ((!G.in || labFight) && foe(e, P0)) can(P0, e.tgt === P0 ? 1 : (1 - S.stealth / 100) * (stance ? 0.7 : 1));
  for (const o of ents)
    if (Math.abs(o.x - e.x) < 660 && Math.abs(o.y - e.y) < 660 && !o.room && foe(e, o)) can(o, 0.85);
  return best;
}
function turretThink(e, dt) {
  [e.x, e.y] = [e.home.x, e.home.y];
  e.kvx = e.kvy = e.px_ = e.py_ = 0;
  if (e.hurt > 0) e.hurt -= dt;
  if (e.mad > 0) e.mad -= dt;
  e.kick = Math.max(0, e.kick - dt * 9);
  e.hot = Math.max(0, e.hot - dt * 0.35);
  const o = here(),
    near = hyp(e.x - o.x, e.y - o.y);
  if (near > 1300 || (SCH_() && !labFight)) {
    e.tgt = null;
    return;
  }
  if (tick - (e.calm ?? -99) > 9 && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * 0.05 * dt);
  if ((e.look = (e.look || 0) - dt) <= 0) {
    e.look = 0.14;
    const t = turretLook(e);
    if (t) {
      if (t !== e.tgt) {
        e.lock = e.tgt ? 0.25 : 0.65;
        if (!e.tgt) turretSound('wake', e, near);
        e.way = null;
      }
      e.tgt = t;
      e.see = 1;
      e.mem = 1.6;
    } else e.see = 0;
  }
  if (e.tgt && (e.tgt.hp <= 0 || (!e.see && (e.mem -= dt) <= 0) || !foe(e, e.tgt))) {
    e.tgt = e.way = null;
    e.mem = e.see = 0;
    // pick the sweep up from wherever the head happens to be
    e.ph = Math.asin(clamp(wrapA(e.ang - e.out) / TSWEEP, -1, 1));
  }
  // where the head wants to be, and an easy hand on the motor
  let want,
    close = 0, // 1 for a target at its foot, 0 for one a street away
    td = 1e9;
  if (e.tgt) {
    // how fast the target goes round it: the nearer, the more that matters
    const way = Math.atan2(e.tgt.y - e.y, e.tgt.x - e.x),
      w = e.way == null || !(dt > 0) ? 0 : clamp(wrapA(way - e.way) / dt, -TTURNN, TTURNN);
    e.wayV = e.way == null ? 0 : e.wayV + (w - e.wayV) * Math.min(1, dt * 12);
    e.way = way;
    td = hyp(e.tgt.x - e.x, e.tgt.y - e.y);
    close = clamp((TNEAR - td) / 120, 0, 1);
  }
  if (e.tgt && !e.load) {
    const off = offOut(e, e.tgt.x, e.tgt.y) + leadA(e) * 0.8;
    want = e.out + (turnsTo(e, e.tgt) ? off : clamp(off, -TARC, TARC));
  } else if (e.load) want = e.ang;
  else {
    e.ph += dt * 0.62;
    want = e.out + Math.sin(e.ph) * TSWEEP;
  }
  const gap = wrapA(want - e.ang),
    top = e.tgt ? TTURN + (TTURNN - TTURN) * close : 0.75;
  e.av +=
    (clamp(gap * (5.5 + 3 * close) + (e.load ? 0 : (e.wayV || 0) * close), -top, top) - e.av) *
    Math.min(1, dt * (7 + 9 * close));
  e.ang += e.av * dt;
  if (e.load > 0) {
    const was = e.load;
    e.load = Math.max(0, e.load - dt);
    for (const [at, k] of [
      [TLOAD - 0.05, 'open'],
      [TLOAD - 0.55, 'drop'],
      [TLOAD - 1.05, 'servo'],
      [0.85, 'seat'],
      [0.3, 'bolt']
    ])
      if (was > at && e.load <= at) turretSound(k, e, near);
    if (was > TLOAD - 0.55 && e.load <= TLOAD - 0.55) dropDrum(e);
    if (!e.load) e.drum = TDRUM;
  }
  const ready = e.tgt && e.see && !e.load && (e.lock -= dt) <= 0;
  e.spin = clamp(e.spin + (ready ? dt * 3.4 : -dt * 1.1), 0, 1);
  e.roll += e.spin * dt * 21;
  if (e.spin > 0.05 && near < 640 && (e.hum = (e.hum || 0) - dt) <= 0) {
    e.hum = 0.12;
    millHum(clamp(1 - near / 640, 0, 1) * 0.55, e.spin * 0.8);
  }
  e.cd -= dt;
  if (
    !ready ||
    e.spin < 0.95 ||
    Math.abs(gap) > Math.max(0.16, close * Math.atan((e.tgt.r * 0.6) / td)) ||
    e.cd > 0 ||
    inJar(e.x, e.y)
  )
    return;
  e.cd = TRATE;
  e.bst = 1;
  fire(e, e.g, e.ang + R(-1, 1) * 0.058 * shaky(e), e);
  const b = bullets.at(-1);
  if (b?.owner === e) {
    b.dmg = e.tgt === P0 ? 9 + threat() * 6 : 13;
    b.left = TURR + 120;
    const m = Math.min(12, td - 24); // never let go of beyond somebody standing against the barrels
    b.x += Math.cos(e.ang) * m;
    b.y += Math.sin(e.ang) * m;
  }
  e.kick = 1;
  e.hot = Math.min(1, e.hot + 0.05);
  if (LV && near < 700)
    fx.push({
      t: 'p',
      x: e.x - Math.sin(e.ang) * 9,
      y: e.y + Math.cos(e.ang) * 9,
      z: 36,
      vx: -Math.sin(e.ang) * 60 + R(-14, 14),
      vy: Math.cos(e.ang) * 60 + R(-14, 14),
      vz: R(40, 80),
      c: '#c9a04a',
      s: 2.6,
      l: 0.55
    });
  if (--e.drum <= 0) e.load = TLOAD;
}
function dropDrum(e) {
  const a = e.ang + 1.5708;
  for (let i = 0; i < 5; i++)
    fx.push({
      t: 'p',
      x: e.x + Math.cos(a) * 12,
      y: e.y + Math.sin(a) * 12,
      z: 30,
      vx: Math.cos(a) * 40 + R(-10, 10),
      vy: Math.sin(a) * 40 + R(-10, 10),
      vz: R(0, 20),
      c: i % 2 ? '#3a3f3c' : '#5a605a',
      s: 6,
      l: 0.6
    });
}
function turretSound(k, e, d) {
  if (AC?.state !== 'running' || !G.vol) return;
  const v = clamp(1 - d / 620, 0, 1) ** 1.4,
    t = AC.currentTime;
  if (v < 0.03) return;
  if (k === 'wake') {
    // the motor taking up its load
    layerT(t, 74, 0.34, 0.2 * v, 'triangle', 118);
    layerN(t, 420, 0.3, 0.1 * v, 'lowpass');
  } else if (k === 'open') {
    layerN(t, 640, 0.05, 0.42 * v, 'bandpass', 0.9);
    layerT(t, 132, 0.09, 0.34 * v, 'triangle', 74);
    layerN(t + 0.16, 380, 0.22, 0.2 * v, 'lowpass');
  } else if (k === 'drop') {
    // the empty drum on stone
    layerT(t + 0.12, 96, 0.16, 0.5 * v, 'sine', 48);
    layerN(t + 0.12, 520, 0.09, 0.4 * v, 'lowpass');
    layerN(t + 0.3, 460, 0.06, 0.18 * v, 'lowpass');
  } else if (k === 'servo') {
    layerT(t, 88, 0.85, 0.15 * v, 'sawtooth', 126);
    layerN(t, 330, 0.85, 0.16 * v, 'bandpass', 1.1);
    for (let i = 0; i < 6; i++) layerN(t + i * 0.13, 560, 0.03, 0.12 * v, 'bandpass', 1);
  } else if (k === 'seat') {
    layerT(t, 84, 0.15, 0.6 * v, 'sine', 44);
    layerN(t, 700, 0.05, 0.42 * v, 'bandpass', 0.8);
  } else if (k === 'bolt') {
    layerN(t, 820, 0.035, 0.36 * v, 'bandpass', 0.9);
    layerN(t + 0.11, 600, 0.05, 0.5 * v, 'bandpass', 0.8);
    layerT(t + 0.11, 118, 0.08, 0.36 * v, 'triangle', 70);
  }
}

/* ---------- being shot, and going down ---------- */
function turretSpark(e, n) {
  const a = hitv ? Math.atan2(hitv[1], hitv[0]) + 3.14 : R(0, 6.28);
  sparks(e.x + Math.cos(a) * 7, e.y + Math.sin(a) * 7, a, n);
  for (let i = 0; i < Math.min(5, n / 2); i++)
    fx.push({
      t: 'em',
      x: e.x + Math.cos(a) * 9,
      y: e.y + Math.sin(a) * 9,
      z: R(26, 46),
      vx: Math.cos(a) * R(30, 130) + R(-50, 50),
      vy: Math.sin(a) * R(30, 130) + R(-50, 50),
      vz: R(20, 140),
      l: R(0.2, 0.5)
    });
}
function turretDown(e, by) {
  const P = postOf(e.at);
  (P.tur ??= {})[e.slot] = nowMin() + TBACK; // when the new one goes up
  turretSpark(e, 16);
  for (let i = 0; i < 6; i++)
    fx.push({ t: 'sm', x: e.x + R(-12, 12), y: e.y + R(-12, 12), z: R(16, 46), l: R(0.7, 1.3) });
  ring(e.x, e.y, 70, '#ffb070');
  const d = hyp(e.x - here().x, e.y - here().y);
  if (d < 600) {
    shake = Math.max(shake, 5 * (1 - d / 600));
    sfx('press', clamp(1 - d / 600, 0.1, 0.8));
  }
  if (by !== P0 && !by?.crew) return;
  addXp(120);
  if (!hostile(e.f)) rep(e.f, -6);
  const inv = [];
  give('scrap', RI(4, 8), inv);
  give('wire', RI(2, 4), inv);
  give('a308s', RI(8, 18), inv);
  if (rnd() < 0.4) give('gk2', 1, inv);
  corpses.push({
    name: 'What is left of the turret',
    inv,
    x: e.x + Math.cos(e.out) * 24,
    y: e.y + Math.sin(e.out) * 24,
    ang: 0,
    man: 1,
    f: e.f,
    l: 240,
    bag: 1
  });
}
{
  const t0 = think;
  think = (e, dt) => (e.tur ? turretThink(e, dt) : t0(e, dt));
  const h0 = hurt;
  hurt = (e, d, by, ap = 0) => {
    if (!e.tur) return h0(e, d, by, ap);
    if (!by) return; // the river, the weather and the snags mean nothing to it
    e.calm = tick;
    e.hitT = tick + 3;
    // the housing stands open while the drum is out
    d *= by === P0 || by.crew ? tHurt() * (e.load ? 1.5 : 1) : 0.35;
    h0(e, d, by, ap);
    if (foe(e, by)) {
      e.atk = by;
      e.atkT = tick + TGRUDGE;
    }
    if (by === P0 && !G.trT && isFoe(e)) {
      G.trT = 1;
      note(
        (G.lvl || 1) < 10
          ? 'Most of that glances off. Around level 10 you will know where to hit them. When the drum runs dry it has to stop and change it.'
          : 'When the drum runs dry it has to stop and change it, and the housing stands open. That is your chance.',
        8
      );
    }
  };
  const b0 = bleedFx;
  bleedFx = (e, d, dead) => {
    if (!e.tur) return b0(e, d, dead);
    turretSpark(e, 4 + Math.min(8, d * 0.3));
    if (hyp(e.x - G.x, e.y - G.y) < 600) foley('metal', 0.5);
  };
  const d0 = die;
  die = (e, by) => (e.tur ? turretDown(e, by) : d0(e, by));
  let tt = 0,
    fresh = 1;
  stepWorld.after(dt => {
    if (!running || G.dead || (tt -= dt) > 0 || SCH_()) return;
    tt = 1.1;
    const now = nowMin();
    for (const p of FK) {
      if (fallen(p)) continue;
      const D = G.post?.[p]?.tur;
      TPOST[p].forEach((s, i) => {
        if (
          D?.[i] > now ||
          ents.some(e => e.tur && e.at === p && e.slot === i && e.hp > 0) ||
          (!fresh && shown(s.x, s.y))
        )
          return;
        if (D) delete D[i];
        ents.push(mkTurret(p, i));
      });
    }
    fresh = 0;
  });
  startWorld.after(() => {
    tt = 0;
    fresh = 1;
  });
  const p0 = TP.play;
  TP.play = () =>
    p0() +
    '<h3>Turrets</h3><p>Every way into a base is watched by a turret with three barrels. It looks outward and sweeps from side to side, and the red beam shows where. Come at it from the side, or wait until the drum runs dry and it has to stop to change it. Hit it from close by and it will turn right round to find you, though you can outrun the motor. Below level 10 most of what you fire will glance off. A wreck is replaced after a day and a half.</p>';
}

/* ---------- the machine ---------- */
// a box turned to any angle, with only the faces you can see
function turnBox(x, y, z, a, f0, f1, half, h, col, L, k = 1, o = 0) {
  // o.lid: 0 for the sides alone. o.top: how much narrower it is at the top. o.vent: slots down the flanks
  const c = Math.cos(a),
    s = Math.sin(a),
    P = (f, r, u) => iso(x + c * f - s * r, y + s * f + c * r, z + u),
    n = o.top || 0,
    mid_ = (f0 + f1) / 2,
    up = ([f, r]) => P(mid_ + (f - mid_) * (1 - n), r * (1 - n), h),
    edge = (A, w, kk) => {
      X.strokeStyle = tint(kk ? '#c6cec8' : '#0e1112', L, kk || 1);
      X.lineWidth = w;
      X.beginPath();
      A.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      X.stroke();
    },
    faces = [
      [c, s, [f1, -half], [f1, half], 0],
      [-c, -s, [f0, half], [f0, -half], 0],
      [-s, c, [f1, half], [f0, half], 1],
      [s, -c, [f0, -half], [f1, -half], 1]
    ];
  X.lineJoin = 'round';
  for (const [nx, ny, p, q, flank] of faces) {
    if (nx + ny <= 0.01) continue;
    const A = [up(p), up(q), P(...q, 0), P(...p, 0)];
    flatQuad(A, col, L, k * (0.5 + 0.34 * clamp(ny * 0.9 + 0.15, 0, 1)));
    if (o.lid === 0) continue;
    edge([...A, A[0]], 0.9);
    if (flank && o.vent)
      for (let i = 0; i < 4; i++) {
        const f = f0 + 3 + i * 2.6;
        edge([P(f, p[1], h * 0.42), P(f + 1.2, p[1], h * 0.8)], 1.1);
      }
  }
  if (o.lid === 0) return;
  const T = [up([f0, -half]), up([f1, -half]), up([f1, half]), up([f0, half])];
  flatQuad(T, col, L, k);
  edge([...T, T[0]], 0.9);
  edge([T[0], T[1]], 0.7, 0.8);
}
function turretFoot(s, L, wreck) {
  // a steel collar set into the pavement, and the post it all turns on
  const at = { x: s.x, y: s.y };
  X.fillStyle = '#0007';
  X.beginPath();
  X.ellipse(...iso(s.x + 1, s.y + 1), 21, 10.5, 0, 0, 7);
  X.fill();
  for (const [r, z, c] of [
    [16, 1.4, '#4b4f4d'],
    [12.5, 1.6, '#1b1e1d']
  ]) {
    X.fillStyle = tint(c, L);
    X.beginPath();
    octa(at, r, z).forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.closePath();
    X.fill();
  }
  const B = octa(at, 14.3, 1.6);
  for (const p of B) {
    X.fillStyle = tint('#8f958f', L);
    X.fillRect(p[0] - 0.8, p[1] - 0.8, 1.6, 1.6);
  }
  const h = wreck ? 15 : 25,
    a = iso(s.x, s.y, 0),
    b = iso(s.x, s.y, h),
    g = (w, c) => {
      X.strokeStyle = tint(c, L);
      X.lineWidth = w;
      X.lineCap = 'butt';
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.stroke();
    };
  g(13, '#24282a');
  g(10.5, '#565d5c');
  X.save();
  X.translate(-2.2, 0);
  g(2, '#8b938f');
  X.restore();
  X.fillStyle = tint('#6b726f', L);
  X.beginPath();
  X.ellipse(b[0], b[1], 7.4, 3.7, 0, 0, 7);
  X.fill();
}
function turretHead(e, L) {
  const a = e.ang,
    c = Math.cos(a),
    s = Math.sin(a),
    away = c + s < 0,
    side = c - s, // which flank faces us
    op = e.load ? clamp(Math.min(TLOAD - e.load, e.load) / 0.4, 0, 1) : 0,
    Z = 27,
    P = (f, r, u) => iso(e.x + c * f - s * r, e.y + s * f + c * r, Z + u),
    band = FACTIONS[e.f].col,
    barrels = () => {
      const r0 = 8 - e.kick * 2.4;
      X.lineCap = 'butt';
      const B = [0, 1, 2]
        .map(i => {
          const q = e.roll + (i * 6.2832) / 3;
          return [Math.cos(q) * 3.4, Math.sin(q) * 3.4];
        })
        .sort((p, q) => p[0] * side + p[1] - q[0] * side - q[1]);
      for (const [r, u] of B) {
        const p = P(r0, r, 8.5 + u - op * 1.5),
          q = P(r0 + 25, r, 8.5 + u - op * 6);
        for (const [w, k] of [
          [4.4, '#101315'],
          [3, '#59605f'],
          [1, '#a7afac']
        ]) {
          X.strokeStyle = tint(k, L);
          X.lineWidth = w;
          X.beginPath();
          X.moveTo(...p);
          X.lineTo(...q);
          X.stroke();
        }
        const z = P(r0 + 22.5, r, 8.5 + u - op * 5.4);
        X.strokeStyle = tint('#1d2122', L);
        X.lineWidth = 4.8;
        X.beginPath();
        X.moveTo(...z);
        X.lineTo(...q);
        X.stroke();
        if (e.hot > 0.15) {
          X.strokeStyle = `rgba(255,${(90 + e.hot * 60) | 0},40,${(e.hot * 0.75).toFixed(2)})`;
          X.lineWidth = 2;
          X.beginPath();
          X.moveTo(p[0] + (q[0] - p[0]) * 0.55, p[1] + (q[1] - p[1]) * 0.55);
          X.lineTo(...q);
          X.stroke();
        }
      }
      // the clamp that holds the three together
      const m = P(r0 + 15, 0, 8.5 - op * 3.6);
      X.fillStyle = tint('#33393a', L);
      X.beginPath();
      X.ellipse(m[0], m[1], 3.6, 5.6, 0, 0, 7);
      X.fill();
    },
    drum = () => {
      // the ammunition drum on the right-hand side: gone while it is being changed
      const t = TLOAD - e.load,
        gone = e.load && t > 0.55 && e.load > 0.85,
        out = e.load ? (t < 0.55 ? clamp((t - 0.2) / 0.35, 0, 1) : clamp((e.load - 0.85) / 0.5 + 1 - 1, 0, 1)) : 0;
      if (gone) return;
      turnBox(
        e.x - s * (11 + out * 7),
        e.y + c * (11 + out * 7),
        Z + 0.5 - out * 5,
        a,
        -8,
        5,
        4.4,
        11.5,
        '#4a5138',
        L,
        0.95,
        { top: 0.06 }
      );
    };
  if (away) barrels();
  if (c < 0.0001 && c < s) drum();
  else if (-s + c < 0) drum();
  // body, collar and hood
  turnBox(e.x, e.y, Z - 2.5, a, -9, 9, 6.4, 3, '#2b3031', L);
  turnBox(e.x, e.y, Z + 0.5, a, -14, 9, 7.6, 13, '#5f6765', L, 1, { top: 0.12, vent: 1 });
  turnBox(e.x, e.y, Z + 1.8, a, -14, 9, 7.6, 2.6, band, L, 1.05, { lid: 0 });
  if (op > 0) {
    // the lid stands up on its hinge, and the works are lit inside
    flatQuad([P(-9, -5, 13.6), P(6, -5, 13.6), P(6, 5, 13.6), P(-9, 5, 13.6)], '#120d0a', L, 1);
    const g0 = P(-1, 0, 13.6);
    shineAt(g0[0], g0[1], 9, '#ffa040', 0.5 * op);
    flatQuad(
      [
        P(-9, -6, 13.6),
        P(6, -6, 13.6),
        P(6, -6 + 5 * (1 - op), 13.6 + 11 * op),
        P(-9, -6 + 5 * (1 - op), 13.6 + 11 * op)
      ],
      '#7c8582',
      L,
      0.9
    );
  } else turnBox(e.x, e.y, Z + 13.5, a, -11, 4, 4.8, 2.4, '#737c79', L, 1, { top: 0.2 });
  if (!(c < 0.0001 && c < s) && !(-s + c < 0)) drum();
  if (!away) barrels();
  // the eye
  const y = P(9.4, -4.6, 11.4);
  if (!away || side > 0) {
    X.fillStyle = '#180606';
    X.beginPath();
    X.arc(y[0], y[1], 2.4, 0, 7);
    X.fill();
  }
  const col = e.load ? '#ffb040' : '#ff3524';
  if (!away) {
    X.fillStyle = col;
    X.beginPath();
    X.arc(y[0], y[1], 1.4, 0, 7);
    X.fill();
  }
  shineAt(y[0], y[1], e.tgt ? 9 : 6, col, away ? 0.25 : 0.7);
}
function turretBeam(e) {
  // a short red beam: bright at the eye, gone within a few steps
  if (e.load) return;
  const c = Math.cos(e.ang),
    s = Math.sin(e.ang),
    far = e.tgt ? 215 : 165,
    P = f => iso(e.x + c * f + s * 4.6, e.y + s * f - c * 4.6, 38 - f * 0.05);
  let n = 12;
  while (n < far && !stopsAt(e.x + c * n, e.y + s * n, 36)) n += LV ? 11 : 18;
  const a = P(10),
    b = P(Math.min(n, far)),
    z = P(far),
    g = X.createLinearGradient(a[0], a[1], z[0], z[1]),
    k = e.tgt ? 1 : 0.72;
  g.addColorStop(0, `rgba(255,70,50,${0.95 * k})`);
  g.addColorStop(0.25, `rgba(255,50,36,${0.42 * k})`);
  g.addColorStop(0.6, `rgba(255,40,30,${0.12 * k})`);
  g.addColorStop(1, 'rgba(255,40,30,0)');
  X.save();
  X.globalCompositeOperation = 'lighter';
  X.strokeStyle = g;
  X.lineCap = 'round';
  for (const w of [4.2, 1.3]) {
    X.globalAlpha = w > 2 ? 0.35 : 1;
    X.lineWidth = w;
    X.beginPath();
    X.moveTo(...a);
    X.lineTo(...b);
    X.stroke();
  }
  X.restore();
}
function turretWreck(s, L) {
  turretFoot(s, L, 1);
  turnBox(s.x + 2, s.y + 3, 11, s.a + 0.7, -11, 7, 7, 9, '#45403c', L, 1, { top: 0.15, vent: 1 });
  const p = iso(s.x + 6, s.y + 8, 12);
  X.strokeStyle = tint('#1d1c1b', L);
  X.lineWidth = 3;
  for (const [x, y] of [
    [13, 5],
    [10, 9],
    [4, 10]
  ]) {
    X.beginPath();
    X.moveTo(...p);
    X.lineTo(p[0] + x, p[1] + y);
    X.stroke();
  }
}
{
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const p of FK) {
      const D = G.post?.[p]?.tur;
      if (D)
        TPOST[p].forEach((s, i) => {
          if (D[i] === undefined || !vis(s.x, s.y, 60)) return;
          Q.push([
            s.x + s.y + 6,
            7,
            () => {
              still('trw' + p + i, s.x, s.y, 34, 40, 22, () => turretWreck(s, lit(s.x, s.y)));
              if (rnd() < 0.05) fx.push({ t: 'sm', x: s.x + R(-4, 4), y: s.y + R(-4, 4), z: 24, l: 0.9 });
            },
            { x: s.x - 12, y: s.y - 12, w: 24, h: 24, z: 24 }
          ]);
        });
    }
    for (const e of ents) {
      if (!e.tur || !(e.hp > 0) || !vis(e.x, e.y, 90)) continue;
      const d = hyp(e.x - G.x, e.y - G.y),
        bad = hostile(e.f) || e.mad > 0;
      Q.push([
        e.x + e.y + 6,
        7,
        () => {
          still('trf' + e.at + e.slot, e.x, e.y, 28, 34, 16, () => turretFoot(e, lit(e.x, e.y)));
          let L = lit(e.x, e.y).map(v => v * 1.15 + 0.05);
          if (e.hurt > 0) L = L.map(v => v + 0.7);
          turretHead(e, L);
          turretBeam(e);
          if (e.hp < e.max * 0.4 && rnd() < 0.06)
            fx.push({ t: 'sm', x: e.x + R(-5, 5), y: e.y + R(-5, 5), z: 42, l: 0.8 });
          if (e.hp < e.max) {
            const q = iso(e.x, e.y, 62);
            X.fillStyle = '#000a';
            X.fillRect(q[0] - 14, q[1], 28, 3.5);
            X.fillStyle = '#c4452c';
            X.fillRect(q[0] - 14, q[1], (28 * e.hp) / e.max, 3.5);
          }
        },
        { x: e.x - 12, y: e.y - 12, w: 24, h: 24, z: 56 }
      ]);
      if (d < 300) LBL.push([bad ? '\u25BC Turret' : 'Turret', e.x, e.y, bad ? '#e8543a' : '#c9beac', 68]);
    }
  });
}
