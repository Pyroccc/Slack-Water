// Slack Water: how hard it pushes. Four ways to play, people who aim where you are going, throw things to move you,
// follow a leader and patch themselves up, and creatures that hunt better than they did.

/* ---------- four ways to play ---------- */
// (the four modes themselves are in modes.js, because the first new game needs them)

/* ---------- gunfights ---------- */
const LEADR = [0.08, 0.16, 0.3, 0.45, 0.6, 0.74, 0.86];
function leadA(e) {
  // they aim where you will be, better the longer they have been at it. Changing direction beats all of them
  if (e.tgt !== P0 || G.in) return 0;
  const d = hyp(G.x - e.x, G.y - e.y),
    t =
      (d / (GUNS[e.g.k].vel || 1050)) *
      (LEADR[e.rk] ?? 0.8) *
      Math.min(1.1, mkA()) *
      (1 - 0.35 * clamp((5 - G.day) / 4, 0, 1)),
    a = Math.atan2(G.y + (G.vy_ || 0) * t - e.y, G.x + (G.vx_ || 0) * t - e.x) - Math.atan2(G.y - e.y, G.x - e.x);
  return Math.atan2(Math.sin(a), Math.cos(a));
}
const fallsBack = e => e.man && !e.fix && !e.solo && !e.mended && !e.crew && e.rk > 0 && e.hp < e.max * 0.36,
  eyes = () =>
    (G.mode === 'baby' ? 0.75 : G.mode === 'hell' || G.mode === 'core' ? 1.1 : 1) *
    (G.in ? 1 : 1 - 0.34 * (G.wx?.sev || 0));
const squadSize = () => {
  const t = threat();
  return Math.min(5, RI(2, 3) + (rnd() < t * 1.1 ? 1 : 0) + (t > 0.45 && rnd() < t * 0.7 ? 1 : 0));
};
const mates = e =>
  ents.filter(o => o !== e && o.man && o.hp > 0 && ((e.sq && o.sq === e.sq) || (e.hunt && o.hunt === e.hunt)));
function lead1(sq) {
  const L = ents.filter(e => e.sq === sq && e.man);
  if (L.length < 3) return;
  const b = L.sort((a, c) => c.rk - a.rk)[0];
  b.ldr = 1;
}
{
  const d0 = die;
  die = (e, by) => {
    if (e.ldr && e.man) {
      const M = mates(e);
      for (const o of M) {
        o.brk = R(3.6, 5.2);
        o.flk = null;
        o.cov = null;
      }
      if (M.length && hyp(e.x - G.x, e.y - G.y) < 700) note('Their leader is down. The rest are breaking.', 3);
    }
    d0(e, by);
  };
}
{
  huntTick.after(() => {
    for (const t of G.tasks)
      if (t.t === 'war' && !t.ok && !t.duel) {
        const L = ents.filter(e => e.hunt === t.id && e.hp > 0);
        if (L.length > 2 && !t.ld) {
          t.ld = 1;
          L.sort((a, b) => b.rk - a.rk)[0].ldr = 1;
        }
      }
  });
}
let still_ = 0,
  stX = 0,
  stY = 0,
  flkT = 0; // someone goes round while the others keep your head down
function flankTick(dt) {
  if (hyp(G.x - stX, G.y - stY) > 46) {
    stX = G.x;
    stY = G.y;
    still_ = 0;
  } else still_ += dt;
  for (const e of ents) {
    if (e.brk > 0) e.brk -= dt;
    if (e.flk && ((e.flk.t -= dt) <= 0 || e.tgt !== P0)) e.flk = null;
  }
  flkT -= dt;
  if (flkT > 0 || still_ < 2.2 || G.in) return;
  flkT = 1;
  const L = ents.filter(
    e => e.man && !e.fix && !e.tur && !e.crew && e.tgt === P0 && e.hp > 0 && hyp(e.x - G.x, e.y - G.y) < 520
  );
  if (L.length < 2 || L.some(e => e.flk)) return;
  const c = L.filter(e => e.rk > 1 && !fallsBack(e) && !(e.brk > 0) && !(e.fkT > tick)).sort((a, b) => b.rk - a.rk)[0];
  if (!c) return;
  c.flk = { t: 9, s: rnd() < 0.5 ? 1 : -1, a0: Math.atan2(c.y - G.y, c.x - G.x), hold: 0 };
  c.fkT = tick + 13;
  c.cov = null;
  flkT = 5;
}
{
  const c0 = takeCover;
  takeCover = (e, dt, D) => {
    const f = e.flk;
    if (!f) return c0(e, dt, D);
    e.low = 0;
    const a = Math.atan2(e.y - G.y, e.x - G.x),
      went = Math.abs(Math.atan2(Math.sin(a - f.a0), Math.cos(a - f.a0))),
      open = went > 0.8 && !coverOf(G.x, G.y, e.x, e.y, true) && los(e.x, e.y, G.x, G.y);
    if (open || f.hold > 0) {
      f.hold = (f.hold || 0) + dt;
      if (f.hold > 4.5) e.flk = null;
      return { x: e.x - Math.sin(a) * f.s * 40, y: e.y + Math.cos(a) * f.s * 40, sp: 34 };
    }
    if ((e.stuck || 0) > 0.7) {
      f.s *= -1;
      e.stuck = 0;
    }
    const r = clamp(hyp(e.x - G.x, e.y - G.y), 150, 240),
      b = a + f.s * 0.5;
    return { x: G.x + Math.cos(b) * r, y: G.y + Math.sin(b) * r, sp: 126 };
  };
}

/* ---------- things that get thrown at you ---------- */
let NADES = [],
  FIELDS_ = [],
  nadeT = 4;
const NK = {
  frag: ['Grenade!', '#ff8a5c', 98],
  fire: ['Molotov!', '#ffb35c', 66],
  silt: ['Silt grenade!', '#a7d07a', 92]
};
function nadeTick(dt) {
  nadeT -= dt;
  if (nadeT <= 0 && (labFight || (!G.in && G.day > 1 && !SCH_()))) {
    nadeT = 0.5;
    const pin = still_ > 1.8 || (stance && still_ > 0.9);
    if (pin) {
      const c = pick(
        ents.filter(
          e =>
            e.man &&
            !e.fix &&
            !e.tur &&
            !e.crew &&
            e.rk >= 3 &&
            e.tgt === P0 &&
            e.hp > 0 &&
            !(e.wn > 0) &&
            !(e.nT > tick) &&
            !fallsBack(e) &&
            !(e.brk > 0) &&
            hyp(e.x - G.x, e.y - G.y) > 120 &&
            hyp(e.x - G.x, e.y - G.y) < 390
        )
      );
      if (c) {
        c.wn = 0.75;
        c.nT = tick + 16;
        c.nk =
          c.f === 'raw'
            ? pick(['silt', 'silt', 'fire'])
            : c.f === 'under'
              ? pick(['fire', 'fire', 'silt'])
              : pick(['frag', 'frag', 'frag', 'fire', 'silt']);
        nadeT = R(6.5, 9.5) / mk();
        shoutAt(c);
      }
    }
  }
  for (const e of ents)
    if (e.wn > 0) {
      e.wn -= dt;
      e.cd = Math.max(e.cd, 0.4);
      e.stag = Math.max(e.stag || 0, 0.05);
      if (e.wn <= 0 && e.hp > 0) {
        const d = hyp(G.x - e.x, G.y - e.y),
          x = G.x + R(-22, 22) + (G.vx_ || 0) * 0.3,
          y = G.y + R(-22, 22) + (G.vy_ || 0) * 0.3;
        NADES.push({
          k: e.nk,
          x0: e.x,
          y0: e.y,
          x1: x,
          y1: y,
          t: 0,
          T: 0.55 + d / 520,
          fuse: e.nk === 'frag' ? 1.25 : 0,
          e
        });
        foley('cloth', 0.6);
      }
    }
  for (const n of NADES) {
    n.t += dt;
    if (n.t >= n.T) {
      if (!n.dn) {
        n.dn = 1;
        foley('metal', clamp(1.1 - hyp(n.x1 - G.x, n.y1 - G.y) / 500, 0.1, 0.8));
      }
      n.fuse -= dt;
      if (n.fuse <= 0) {
        n.x = 1;
        burst(n);
      }
    }
  }
  NADES = NADES.filter(n => !n.x);
  for (const p of FIELDS_) {
    p.l -= dt;
    const inn = inReach() && hyp(p.x - G.x, p.y - G.y) < p.r;
    if (p.k === 'fire') {
      if (rnd() < dt * 26)
        fx.push({
          t: 'em',
          x: p.x + R(-p.r, p.r) * 0.7,
          y: p.y + R(-p.r, p.r) * 0.7,
          z: R(2, 16),
          vz: R(50, 110),
          vx: R(-14, 14),
          vy: R(-14, 14),
          l: R(0.4, 0.9)
        });
      p.h = (p.h || 0) - dt;
      if (inn && p.h <= 0) {
        p.h = 0.4;
        hurtMe(5.5 * (1 - clamp(S.env, 0, 80) / 130), pick(['legs', 'legs', 'arms']), 1, 'a Molotov');
        if (G.dead) return;
      }
    } else if (inn) {
      siltUp(dt * 9);
      if (!(siltHit > 0)) siltHit = 0.9;
    }
    p.n = (p.n || 0) - dt;
    if (p.n <= 0) {
      p.n = 0.5;
      for (const o of ents)
        if (!o.fix && o.hp > 0 && hyp(o.x - p.x, o.y - p.y) < p.r) hurt(o, p.k === 'fire' ? 9 : 3, p.e);
    }
  }
  FIELDS_ = FIELDS_.filter(p => p.l > 0);
}
function shoutAt(e) {
  wave(e.x, e.y, '#ff9a6a', 1.2);
  if (AC?.state === 'running' && G.vol) {
    const v = clamp(1.15 - hyp(e.x - G.x, e.y - G.y) / 700, 0.15, 1),
      t = AC.currentTime;
    for (const [d, f] of [
      [0, 300],
      [0.13, 380]
    ]) {
      layerT(t + d, f, 0.14, 0.2 * v, 'sawtooth', f * 0.72);
      layerN(t + d, f * 4, 0.12, 0.14 * v, 'bandpass', 3);
    }
  }
  if (!G.nadT) {
    G.nadT = 1;
    note('They throw things to get you out of cover. The ring shows where it will land, so move.', 6);
  }
}
function burst(n) {
  const x = n.x1,
    y = n.y1,
    r = NK[n.k][2],
    pd = hyp(x - G.x, y - G.y),
    v = clamp(1.2 - pd / 800, 0.1, 1);
  if (blockedAt(x, y)) return;
  if (n.k === 'frag') {
    ring(x, y, r, '#ffd9a0');
    sfx('boom', v);
    if (AC?.state === 'running' && G.vol) {
      layerN(AC.currentTime, 300, 0.8, 0.6 * v, 'lowpass');
      layerT(AC.currentTime, 74, 0.6, 0.6 * v, 'sine', 28);
    }
    shake = Math.min(15, shake + 12 * v);
    if (pd < 420) buzz(90);
    for (let i = 0; i < 30; i++)
      fx.push({ t: 'em', x, y, z: R(4, 30), vx: R(-300, 300), vy: R(-300, 300), l: R(0.2, 0.7) });
    for (let i = 0; i < 14; i++)
      fx.push({
        t: 'sm',
        x: x + R(-26, 26),
        y: y + R(-26, 26),
        z: R(4, 40),
        vx: R(-40, 40),
        vy: R(-40, 40),
        l: R(0.8, 1.6)
      });
    if (inReach() && pd < r && los(x, y, G.x, G.y)) {
      hurtMe(
        (14 + 46 * (1 - pd / r)) * (coverOf(G.x, G.y, x, y, stance) ? 0.6 : 1),
        pick(['legs', 'legs', 'torso', 'arms']),
        0.35,
        'a Grenade'
      );
      slowT = Math.max(slowT, 0.12);
      red = 0.6;
    }
    for (const e of ents)
      if (!e.fix && e.hp > 0) {
        const d = hyp(e.x - x, e.y - y);
        if (d < r && los(x, y, e.x, e.y)) {
          hurt(e, 24 + 60 * (1 - d / r), n.e);
          e.stag = 0.6;
        }
      }
    return;
  }
  if (n.k === 'fire') {
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerN(t, 5200, 0.12, 0.3 * v, 'highpass');
      layerN(t + 0.04, 380, 1, 0.5 * v, 'lowpass');
    }
    ring(x, y, r, '#ff9a4c');
    FIELDS_.push({ k: 'fire', x, y, r, l: 6.5, T: 6.5, ph: R(0, 9), e: n.e });
    return;
  }
  if (AC?.state === 'running' && G.vol) layerN(AC.currentTime, 1500, 1.6, 0.3 * v, 'bandpass', 0.7);
  ring(x, y, r, '#a7d07a');
  FIELDS_.push({ k: 'silt', x, y, r, l: 8.5, T: 8.5, ph: R(0, 9), e: n.e });
}
Object.assign(HAZD, { 'a Grenade': 'Blown apart by a Grenade', 'a Molotov': 'Burned by a Molotov' });
{
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const n of NADES) {
      if (vis(n.x1, n.y1, 120))
        Q.push([
          n.x1 + n.y1 - 160,
          7,
          () => {
            const [, c, r] = NK[n.k],
              f = clamp(n.t / n.T, 0, 1),
              p = iso(n.x1, n.y1),
              hot = n.dn ? 1 - n.fuse / 1.25 : 0;
            X.save();
            X.lineWidth = 2.5;
            X.strokeStyle = c;
            X.globalAlpha = 0.85;
            X.setLineDash([9, 6]);
            X.beginPath();
            X.ellipse(p[0], p[1], r * K * 1.414, r * K * 0.707, 0, 0, 7);
            X.stroke();
            X.setLineDash([]);
            X.globalAlpha = 0.16 + 0.2 * hot;
            X.fillStyle = c;
            X.fill();
            X.globalAlpha = 0.8;
            X.beginPath();
            const q = n.dn ? 1 - hot : f;
            X.ellipse(p[0], p[1], r * K * 1.414 * q, r * K * 0.707 * q, 0, 0, 7);
            X.stroke();
            X.restore();
          }
        ]);
      const f = Math.min(1, n.t / n.T),
        x = n.x0 + (n.x1 - n.x0) * f,
        y = n.y0 + (n.y1 - n.y0) * f,
        z = n.dn ? 4 : 34 * (1 - f) + Math.sin(f * 3.14) * 78;
      if (vis(x, y, 100))
        Q.push([
          x + y + 20,
          7,
          () => {
            const p = iso(x, y, z),
              g = iso(x, y);
            X.save();
            X.fillStyle = '#0006';
            X.beginPath();
            X.ellipse(g[0], g[1], 5, 2.5, 0, 0, 7);
            X.fill();
            X.translate(p[0], p[1]);
            X.rotate(n.dn ? 0.6 : n.t * 13);
            X.strokeStyle = '#0b0a09';
            X.lineWidth = 1;
            if (n.k === 'frag') {
              X.fillStyle = '#5b6146';
              X.fillRect(-3.5, -4.5, 7, 9);
              X.strokeRect(-3.5, -4.5, 7, 9);
              X.fillStyle = '#b9ad93';
              X.fillRect(-1.5, -7, 3, 3);
            } else {
              X.fillStyle = n.k === 'fire' ? '#7a4a26' : '#6d7a4c';
              X.fillRect(-3, -4, 6, 9);
              X.strokeRect(-3, -4, 6, 9);
              X.fillStyle = n.k === 'fire' ? '#ffb35c' : '#c9e29a';
              X.beginPath();
              X.arc(0, -7, n.k === 'fire' ? 4 + Math.sin(tick * 40) : 2.5, 0, 7);
              X.fill();
            }
            X.restore();
          }
        ]);
    }
    for (const p of FIELDS_)
      if (vis(p.x, p.y, 140)) Q.push([p.x + p.y - (p.k === 'fire' ? 10 : -40), 7, () => patchArt(p)]);
    for (const q of QL)
      if (vis(q.x, q.y, 40))
        Q.push([
          q.x + q.y + 14,
          7,
          () => {
            const a = iso(q.x + Math.cos(q.a) * 13, q.y + Math.sin(q.a) * 13, 24),
              b = iso(q.x - Math.cos(q.a) * 13, q.y - Math.sin(q.a) * 13, 24),
              g = iso(q.x, q.y);
            X.save();
            X.lineCap = 'round';
            X.globalAlpha = 0.4;
            X.fillStyle = '#000';
            X.beginPath();
            X.ellipse(g[0], g[1], 7, 3, 0, 0, 7);
            X.fill();
            X.globalAlpha = 0.5;
            X.strokeStyle = q.hom > 0 ? '#ff7a4a' : '#8f7a5a';
            X.lineWidth = 7;
            X.beginPath();
            X.moveTo(...a);
            X.lineTo(...b);
            X.stroke();
            X.globalAlpha = 1;
            X.strokeStyle = '#17100e';
            X.lineWidth = 4.4;
            X.stroke();
            X.strokeStyle = '#ecdfc0';
            X.lineWidth = 2.4;
            X.stroke();
            X.restore();
          }
        ]);
    for (const e of ents) {
      if (!vis(e.x, e.y) || e.hp <= 0) continue;
      if (e.wn > 0) LBL.push([NK[e.nk][0], e.x, e.y, '#ffb08a', 92]);
      else if (e.hide > 0.2 && los(G.x, G.y, e.x, e.y)) nameTag(e, 'Patching up', '#e8d8b8', 88);
      if (e.ldr && e.man)
        Q.push([
          e.x + e.y + 30,
          7,
          () => {
            const p = iso(e.x, e.y, 82),
              b = Math.sin(tick * 2.4) * 1.5;
            X.save();
            X.globalAlpha *= tagFade(e);
            X.fillStyle = '#ffcf6a';
            X.strokeStyle = '#17100e';
            X.lineWidth = 2.5;
            X.beginPath();
            for (let i = 0; i < 10; i++) {
              const a = i * 0.6283 - 1.5708,
                r = i % 2 ? 3 : 7;
              X.lineTo(p[0] + Math.cos(a) * r, p[1] + b + Math.sin(a) * r);
            }
            X.closePath();
            X.stroke();
            X.fill();
            X.restore();
          }
        ]);
      if (ARMK[e.k] && !(e.sunk > 0) && plated(e) > 0.12 && hyp(e.x - G.x, e.y - G.y) < 640)
        Q.push([e.x + e.y - 6, 7, () => softSpot(e)]);
    }
  });
}
function patchArt(p) {
  const al = Math.min(1, p.l) * Math.min(1, (p.T - p.l) * 4),
    g0 = iso(p.x, p.y);
  X.save();
  if (p.k === 'fire') {
    X.globalAlpha = 0.55 * al;
    const g = X.createRadialGradient(g0[0], g0[1], 4, g0[0], g0[1], p.r * 1.1);
    g.addColorStop(0, '#ffb35c');
    g.addColorStop(0.6, 'rgba(214,74,20,.6)');
    g.addColorStop(1, 'rgba(60,14,4,0)');
    X.fillStyle = g;
    X.beginPath();
    X.ellipse(g0[0], g0[1], p.r * K * 1.414, p.r * K * 0.707, 0, 0, 7);
    X.fill();
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + p.ph,
        q = p.r * (0.18 + ((i * 5) % 13) / 15),
        b = iso(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q),
        h = (17 + ((i * 7) % 13)) * (0.8 + 0.3 * Math.sin((calm ? 0 : tick * 11) + i * 1.7));
      flames(b[0], b[1] + 2, 15, h * 1.5, i * 3, al);
    }
  } else
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4 + (calm ? 0 : tick * 0.3) * (i % 2 ? 1 : -1),
        q = p.r * (i ? 0.2 + ((i * 5) % 12) / 18 : 0),
        b = iso(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q, 8 + (i % 4) * 11),
        z = p.r * 0.55,
        g = X.createRadialGradient(b[0], b[1], 0, b[0], b[1], z);
      g.addColorStop(0, `rgba(158,164,104,${0.3 * al})`);
      g.addColorStop(1, 'rgba(120,124,84,0)');
      X.fillStyle = g;
      X.fillRect(b[0] - z, b[1] - z, z * 2, z * 2);
    }
  X.restore();
}
{
  drawLights.after((vis, glows) => {
    if (!G.in)
      for (const p of FIELDS_)
        if (p.k === 'fire' && vis(p.x, p.y, 200)) {
          shine(null, p.x, p.y, 210, [255, 150, 70], 0.85 * Math.min(1, p.l));
        }
  });
}

/* ---------- noise carries, and the middle of enemy ground has alarms ---------- */
{
  const f0 = tryFire;
  tryFire = () => {
    const g = gun(),
      n = g?.mag;
    f0();
    if (!g || G.in || g.mag >= n) return;
    const q = g.up.qt || GUNS[g.k].qt,
      far = q ? 260 : 980;
    if (isNight() && !q)
      for (const e of ents)
        if (!e.man && !e.tgt && !e.hid && hyp(e.x - G.x, e.y - G.y) < 780 && foe(e, P0)) {
          e.tgt = P0;
          e.mem = 5;
          e.lx = G.x;
          e.ly = G.y;
        }
    if (hearT > tick) return;
    const L = ents.filter(
        e =>
          e.man &&
          !e.fix &&
          !e.tur &&
          !e.crew &&
          !e.tgt &&
          !e.inv_ &&
          !e.room &&
          (!e.guard || hyp(e.x - G.x, e.y - G.y) < 560) &&
          hostile(e.f)
      ),
      c = L.map(e => [hyp(e.x - G.x, e.y - G.y), e])
        .filter(p => p[0] < far && p[0] > 300)
        .sort((a, b) => a[0] - b[0])[0];
    if (!c) return;
    hearT = tick + 11;
    for (const e of [c[1], ...mates(c[1])]) e.inv_ = { x: G.x + R(-70, 70), y: G.y + R(-70, 70), t: 15 };
  };
}
let hearT = 0;
{
  const i0 = idleGo;
  idleGo = (e, dt) => {
    const v = e.inv_;
    if (v) {
      v.t -= dt;
      if (v.t <= 0 || e.tgt || hyp(v.x - e.x, v.y - e.y) < 46 || (e.stuck || 0) > 2) {
        e.inv_ = null;
        if (e.guard) e.back = 1;
      } else return { x: v.x, y: v.y, sp: 96 };
    }
    return i0(e, dt);
  };
}
let alT = 0;
function alarmTick(dt) {
  alT -= dt;
  if (alT > 0 || G.in || !TF?.deep || TF.den || SCH_()) return;
  alT = 0.5;
  const f = TF.f,
    A = (G.alarm ??= {});
  if (A[f] > tickAll()) return;
  const s = ents.find(e => e.man && e.f === f && !e.fix && !e.tur && e.tgt === P0 && e.see && e.hp > 0);
  if (!s) {
    alarmTick.n = 0;
    return;
  }
  alarmTick.n = (alarmTick.n || 0) + 1;
  if (alarmTick.n < 5) return;
  alarmTick.n = 0;
  A[f] = tickAll() + 150;
  note(`${FACTIONS[f].name.replace(/^The /, '')} alarm. More of them are coming.`, 5);
  if (AC?.state === 'running' && G.vol)
    for (let i = 0; i < 5; i++) {
      layerT(AC.currentTime + i * 0.42, 520, 0.36, 0.16, 'square', 760);
      layerT(AC.currentTime + i * 0.42, 262, 0.36, 0.1, 'sawtooth', 380);
    }
  const sq = uid++,
    a0 = R(0, 6.3);
  for (let k = 0; k < 24; k++) {
    const a = a0 + k * 0.7,
      d = R(640, 860),
      n = nearNode(G.x + Math.cos(a) * d, G.y + Math.sin(a) * d),
      p = node(n.c, n.r),
      q = hyp(p.x - G.x, p.y - G.y);
    if (q < 560 || q > 1100 || !openAt(p.x, p.y, 12)) continue;
    for (let i = 0, m = Math.max(2, squadSize() - 1); i < m; i++) {
      const e = mkMan(f, p.x + R(-30, 30), p.y + R(-30, 30), { sq });
      e.inv_ = { x: G.x, y: G.y, t: 30 };
      ents.push(e);
    }
    lead1(sq);
    break;
  }
}
const tickAll = () => G.day * 960 + G.t / 1.5;

/* ---------- getting hit ---------- */
{
  const h0 = hurtMe;
  hurtMe = (d, l, p, w) => {
    d *= SHOTS.has(w) ? 1.15 * mkD() : CUTS.has(w) || w === 'a Grenade' || w === 'a Molotov' ? mkD() : mk();
    h0(d, l, p, w);
    if (!G.dead && d > 3 && using && ['kit', 'trauma'].includes(using.k)) {
      stopUse();
      note('You were hit. Start that again behind something.', 3);
    }
  };
  const t0 = turnHurt;
  turnHurt = dt => t0(dt * mk());
}

/* ---------- creatures ---------- */
let QL = [];
{
  const b0 = beastMove;
  beastMove = (e, dt, d, dx, dy, pd) => {
    if (e.k === 'lark' && e.tgt === P0 && e.see && !(e.leap > 0) && !(e.wind > 0)) {
      // they ring you, and take turns
      const n = 1 + (threat() > 0.16 ? 1 : 0) + (threat() > 0.55 ? 1 : 0),
        on = LTS.some(q => q.e === e && q.t > tick);
      if (!on) {
        LTS = LTS.filter(q => q.t > tick && q.e.hp > 0);
        if (LTS.length < n && !(e.rst > tick) && d < 330) {
          LTS.push({ e, t: tick + 1.7 });
          e.rst = tick + 1.7 + R(1, 1.8);
        } else if (
          ents.some(o => o !== e && o.k === 'lark' && o.tgt === P0 && o.hp > 0 && hyp(o.x - G.x, o.y - G.y) < 420) &&
          d < 235
        ) {
          e.bite = Math.max(e.bite || 0, 0.3);
          const a = Math.atan2(-dy, -dx) + e.side * 0.55,
            r = 168 + (e.id % 3) * 16;
          if (rnd() < dt * 0.35) e.side *= -1;
          return { x: G.x + Math.cos(a) * r, y: G.y + Math.sin(a) * r, sp: 176 };
        }
      }
    }
    return b0(e, dt, d, dx, dy, pd);
  };
}
let LTS = [];
function pinch(e) {
  // both claws go up, it flashes green, and then they come together. Every one of these can be turned aside
  e.pin = PARW + R(1.5, 2.4);
  e.ang = Math.atan2(G.y - e.y, G.x - e.x);
  if (e.safe > 0 || G.in) return;
  e.nb = 0;
  rearUp(e);
  foley('chop', 0.4);
}
function nipped() {
  // it holds on for a moment
  G.snare = 1.2;
  foley('chop', 0.8);
  buzz(40);
  if (G.pinT) return;
  G.pinT = 1;
  note('Caught in the claw. It slows you for a moment, so do not let the others close in.', 5);
}
function quillMove(e, dt, d, dx, dy, pd) {
  // rattles, raises them, and lets three or four go
  if (e.qw > 0) {
    e.qw -= dt;
    e.ang = Math.atan2(dy, dx);
    if (e.qw <= 0) {
      const n = threat() > 0.5 ? 4 : 3;
      for (let i = 0; i < n; i++)
        QL.push({
          x: e.x + Math.cos(e.ang) * 14,
          y: e.y + Math.sin(e.ang) * 14,
          a: e.ang + (i - (n - 1) / 2) * 0.42,
          v: 262,
          l: 2.6,
          hom: 1.5,
          e,
          q: beastDmg(e) * 0.34
        });
      if (AC?.state === 'running' && G.vol) {
        const v = clamp(1.1 - pd / 600, 0.1, 1),
          t = AC.currentTime;
        for (let i = 0; i < n; i++) {
          layerN(t + i * 0.03, 3200, 0.09, 0.3 * v, 'bandpass', 3);
          layerT(t + i * 0.03, 420, 0.12, 0.1 * v, 'triangle', 180);
        }
      }
      e.cd = Math.max(e.cd, 0.9);
    }
    return { x: e.x, y: e.y, sp: 0 };
  }
  e.qcd = (e.qcd ?? R(0.8, 2)) - dt;
  if (e.see && e.qcd <= 0 && d > 120 && d < 480 && e.tgt === P0) {
    e.qcd = R(4.2, 5.8);
    e.qw = 0.6;
    wave(e.x, e.y, '#ffcf9a', 0.8);
    if (AC?.state === 'running' && G.vol) {
      const v = clamp(1.1 - pd / 600, 0.1, 1);
      for (let i = 0; i < 11; i++)
        layerN(AC.currentTime + i * 0.05, 2700 + (i % 2) * 700, 0.035, 0.26 * v, 'bandpass', 5);
    }
    return { x: e.x, y: e.y, sp: 0 };
  }
  return null;
}
function quillTick(dt) {
  for (const q of QL) {
    q.l -= dt;
    q.hom -= dt;
    if (q.hom > 0 && inReach()) {
      const w = Math.atan2(G.y - q.y, G.x - q.x) - q.a,
        k = Math.atan2(Math.sin(w), Math.cos(w));
      q.a += clamp(k, -2.1 * dt, 2.1 * dt);
    }
    for (let i = 0; i < 3 && q.l > 0; i++) {
      q.x += (Math.cos(q.a) * q.v * dt) / 3;
      q.y += (Math.sin(q.a) * q.v * dt) / 3;
      if (stopsAt(q.x, q.y, (q.h0 ??= hill(q.x, q.y)) + 24)) {
        q.l = 0;
        puff(q.x, q.y, '#cfc0a0', 4);
        break;
      }
      const d = hyp(q.x - G.x, q.y - G.y);
      if (inReach() && d < 34 && !q.cv && !G.dead) {
        q.cv = 1;
        if (rnd() < coverOf(G.x, G.y, q.x - Math.cos(q.a) * 60, q.y - Math.sin(q.a) * 60, stance)) {
          q.l = 0;
          puff(q.x, q.y, '#b9a98c', 6);
          foley('wood', 0.6);
          break;
        }
      }
      if (inReach() && d < 13 && !G.dead) {
        q.l = 0;
        hits.push({ a: Math.atan2(-Math.sin(q.a), -Math.cos(q.a)), l: 0.9 });
        hurtMe(q.q, pick(['legs', 'torso', 'arms']), 0.35, 'a Quillback');
        break;
      }
      const m = ents.find(o => o !== q.e && o.man && !o.fix && o.hp > 0 && hyp(o.x - q.x, o.y - q.y) < o.r + 4);
      if (m) {
        q.l = 0;
        hurt(m, 16, q.e);
        break;
      }
    }
  }
  QL = QL.filter(q => q.l > 0);
}
// big ones grow a hard front as the days go by, and stay soft behind
const ARMK = { mule: 1, stoker: 0.95, fitter: 1.35 },
  plated = e => clamp((threat() - 0.2) / 0.4 + (e.solo ? 0.15 : 0) + (siltAt(e.x, e.y) ? 0.4 : 0), 0, 1);
{
  const h0 = hurt;
  hurt = (e, d, by, ap = 0) => {
    if (ARMK[e.k] && by?.x !== undefined && by !== e) {
      const k = plated(e);
      if (k > 0.12) {
        const w = Math.atan2(by.y - e.y, by.x - e.x) - e.ang,
          a = Math.abs(Math.atan2(Math.sin(w), Math.cos(w)));
        if (a < 1.15) {
          d *= 1 - 0.72 * k * (1 - ap * 0.85);
          if (by === P0 && !(e.clk > tick)) {
            e.clk = tick + 0.12;
            foley('metal', 0.55);
            for (let i = 0; i < 4; i++)
              fx.push({
                t: 'em',
                x: e.x + Math.cos(e.ang) * e.r,
                y: e.y + Math.sin(e.ang) * e.r,
                z: R(20, 44),
                vx: R(-120, 120),
                vy: R(-120, 120),
                l: R(0.12, 0.3)
              });
            if (!G.plT) {
              G.plT = 1;
              note('Its front has gone hard. Use hard rounds, or get behind it: the glowing spot is soft.', 7);
            }
          }
        } else if (a > 2.1) {
          d *= 1 + 0.5 * k;
          if (by === P0) puff(e.x - Math.cos(e.ang) * e.r, e.y - Math.sin(e.ang) * e.r, '#ff9a4c', 3);
        }
      }
    }
    h0(e, d, by, ap);
  };
  const t0 = think;
  think = (e, dt) => {
    const w = ARMK[e.k];
    if (!w || !e.tgt) return t0(e, dt);
    const a = e.ang;
    t0(e, dt);
    if (plated(e) <= 0.12) return;
    const q = e.ang - a,
      k = Math.atan2(Math.sin(q), Math.cos(q)),
      rush = e.chg > 0 || e.leap > 0;
    if (e.rsh && !rush) e.wdd = 1.3;
    e.rsh = rush;
    if (e.wdd > 0) {
      e.wdd -= dt;
      e.x += ((e.ox_ ?? e.x) - e.x) * 0.7;
      e.y += ((e.oy_ ?? e.y) - e.y) * 0.7;
    }
    e.ox_ = e.x;
    e.oy_ = e.y;
    const m = w * dt * (e.wdd > 0 ? 0.3 : 1);
    if (Math.abs(k) > m) e.ang = a + Math.sign(k) * m;
  };
}
function softSpot(e) {
  const z = { mule: 40, stoker: 40, fitter: 40 }[e.k],
    bx = e.x - Math.cos(e.ang) * (e.r + 1),
    by = e.y - Math.sin(e.ang) * (e.r + 1),
    front = Math.cos(e.ang) + Math.sin(e.ang) > 0.35,
    p = iso(bx, by, z),
    r = 9 + Math.sin(tick * 5) * 2;
  X.save();
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = front ? 0.3 : 0.9;
  const g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 1.8);
  g.addColorStop(0, '#fff0c0');
  g.addColorStop(0.3, 'rgba(255,150,60,.85)');
  g.addColorStop(1, 'rgba(220,70,20,0)');
  X.fillStyle = g;
  X.beginPath();
  X.arc(p[0], p[1], r * 1.8, 0, 7);
  X.fill();
  X.restore();
}

/* ---------- silt in steps, hazards you can hear ---------- */
const SSTEP = [
  [25, 'Silt 25%: your breath comes back slower.'],
  [50, 'Silt 50%: your hands shake when you aim.'],
  [75, 'Silt 75%: it is wearing you away. Take a flush.']
];
let sStep = 0,
  hzT = 0;
function dreadTick(dt) {
  const n = SSTEP.filter(s => G.silt >= s[0]).length;
  if (n > sStep && !SCH_()) {
    note(SSTEP[n - 1][1], 4);
    foley('wet', 0.5);
  }
  if (n > sStep || G.silt < (SSTEP[sStep - 1]?.[0] ?? 0) - 6) sStep = n;
  if (G.snare > 0) G.snare -= dt;
  if (G.in || G.dead) return;
  let q = 1e9;
  for (const s of nearSnags()) {
    if (!live(s)) continue;
    const e = hyp(s.x - G.x, s.y - G.y) - SNAGS[s.k].r;
    if (e < 130) s.show = Math.max(s.show, 0.4);
    if (e < q) q = e;
  }
  hzT -= dt;
  if (q < 95 && hzT <= 0) {
    hzT = clamp(0.07 + (Math.max(0, q) / 95) * 0.62, 0.07, 0.7);
    if (AC?.state === 'running' && G.vol) {
      const v = q < 0 ? 0.24 : 0.11 + 0.12 * (1 - q / 95);
      layerN(AC.currentTime, 3400, 0.016, v, 'bandpass', 5);
      layerT(AC.currentTime, 1250, 0.014, v * 0.5, 'square', 700);
    }
  }
}
{
  stepWorld.after(dt => {
    if (!running || G.dead) return;
    flankTick(dt);
    nadeTick(dt);
    if (G.dead) return;
    quillTick(dt);
    alarmTick(dt);
    dreadTick(dt);
  });
  startWorld.before(() => {
    G.mode ??= 'hard';
    G.run ??= Date.now().toString(36) + RI(100, 999);
  });
  startWorld.after(() => {
    NADES = [];
    FIELDS_ = [];
    QL = [];
    LTS = [];
    nadeT = 5;
    still_ = 0;
    hearT = 0;
    alT = 1;
    sStep = SSTEP.filter(s => G.silt >= s[0]).length;
    G.snare = 0;
    G.alarm = {};
  });
}

/* ---------- money: rifle rounds are precious, tired guns are scrap ---------- */
const medNew = f => (f && rankOf(f) < 3 ? 0.6 : 1);
{
  const d0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    d0(e, by);
    const c = corpses.at(-1);
    if (!e.man || !c || c === last) return;
    for (const i of c.inv) {
      const m = /^a(38|9|12|30|556|308)([oshmt])$/.exec(i.k);
      if (!m) continue;
      i.n = Math.max(
        1,
        Math.round(i.n * (['38', '9'].includes(m[1]) ? 1.3 : m[1] === '12' ? 1 : 0.55) * (m[2] === 'h' ? 0.55 : 1))
      );
    }
  };
}
