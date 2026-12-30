// Slack Water: the void. Two snags that only take your P/S, and the Vacants that live beside them.
BEASTS.vacant = { name: 'Vacant', hp: 95, sp: 70, r: 15, dmg: 0, cd: 9, pack: 1, col: '#c9c6e6' };
UNIQUE.vacant = 'u_vacant';
Object.assign(ITEMS, {
  u_vacant: {
    name: "Vacant's name tag",
    kg: 0.02,
    val: 440,
    t: 'rare',
    fix: 440,
    d: 'The space for the name is worn right through.'
  }
});
MATK.u_vacant = 'metal';
BEASTLORE.vacant =
  'Drifts beside the Quiet, and is only really there about half the time. It cannot hurt your body. It throws something at your mind, in a straight line, so stand behind anything solid. Shoot it while you can see it.';
BEASTD.Vacant = 'Emptied by a Vacant';
ART.u_vacant = () =>
  `<path d="M10 14h60v24H10z" fill="#8d8aa8" stroke="#17100e" stroke-width="2"/><path d="M15 22h50v11H15z" fill="#d9d6ea"/><path d="M24 27q8-6 14 0t16-1" stroke="#15121e" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="40" cy="18" r="2" fill="#17100e"/>`;
SIZE.u_vacant = [2, 1];

DA.breath = () =>
  `<g transform="translate(20 20) scale(.6)"><path d="M-20 2C-22-14-8-24 4-20 18-17 24-4 17 7 11 18-3 21-10 15-16 10-12 0-4 1 2 2 2 9-3 9" fill="#17131f" stroke="#c9c6e6" stroke-width="3.4" stroke-linecap="round"/><path d="M-12-6C-8-14 4-16 10-8" fill="none" stroke="#8f8cb8" stroke-width="2.4" stroke-linecap="round"/><circle cx="21" cy="-14" r="2.4" fill="#e6e4f5"/><circle cx="-22" cy="14" r="1.8" fill="#8f8cb8"/></g>`;

/* ---------- what it does to you ---------- */
let voidIn = 0,
  voidT = 0;
const voidNear = () =>
  G.in
    ? []
    : nearSnags().filter(
        s => (s.k === 'hollow' || s.k === 'quiet') && live(s) && hyp(s.x - G.x, s.y - G.y) < SNAGS[s.k].r
      );
const voidPull = () => {
  let v = 0;
  for (const s of voidNear())
    v += s.k === 'hollow' ? 6 : 1.4 + 8 * (1 - hyp(s.x - G.x, s.y - G.y) / SNAGS.quiet.r) ** 1.3;
  return v * clamp(voidT / 1.3, 0, 1);
}; // it starts gently, so there is always time to back out
function hushQuiet(s, far) {
  s.off = 12;
  s.boom = 0.6;
  s.show = Math.max(s.show, 12);
  shake = Math.max(shake, 4 * far);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    sweep(t, 2400, 160, 0.9, 0.34 * far, 1);
    layerT(t, 330, 1, 0.16 * far, 'sine', 82);
  }
  ring(s.x, s.y, SNAGS.quiet.r, '#d9d6f0');
  note('The Quiet opens. Twelve seconds.', 3);
}
{
  const p0 = popSnag;
  popSnag = (s, by) => {
    if (s.k !== 'hollow') return p0(s, by);
    if (!live(s)) return;
    const far = clamp(1.1 - hyp(s.x - G.x, s.y - G.y) / 700, 0.1, 1);
    p0(s, by);
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      for (let i = 0; i < 7; i++) layerT(t + i * 0.028, R(900, 2600), 0.16, 0.07 * far, 'triangle', R(300, 700));
      layerN(t, 2600, 0.18, 0.3 * far, 'bandpass', 1.5);
      layerT(t, 140, 0.5, 0.3 * far, 'sine', 48);
    }
    for (let i = 0; i < 20; i++) {
      const a = i * 0.314,
        v = R(70, 210);
      fx.push({
        t: 'p',
        x: s.x,
        y: s.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        l: R(0.3, 0.8),
        c: pick(['#0c0a14', '#2a2540', '#d9d6f0']),
        s: R(2, 6)
      });
    }
  };
}
let hushed = 0;
function voidTick(dt) {
  const inn = voidNear();
  voidT = inn.length ? voidT + dt : Math.max(0, voidT - dt * 2);
  voidIn = voidPull();
  if (BUS && AC) {
    const want = inn.some(s => s.k === 'quiet') ? 1 : 0;
    if (want !== hushed) {
      hushed = want;
      for (const k of ['fx', 'amb'])
        BUS[k].gain.setTargetAtTime(volOf(k) ** 1.6 * (want ? (k === 'amb' ? 0.06 : 0.4) : 1), AC.currentTime, 0.35);
    }
  }
  if (inn.length && !G.vdT) {
    G.vdT = 1;
    if (!SET.tips) note('This place takes your P/S and nothing else. Back out.', 5);
  }
  for (const s of nearSnags())
    if (s.k === 'quiet') {
      const d = hyp(s.x - G.x, s.y - G.y);
      if (d > 1350) continue;
      const L = ents.filter(e => e.k === 'vacant' && e.qx === s.x && e.qy === s.y);
      s.vn ??= RI(1, 2);
      if (L.length < s.vn && d > 560 && !G.in) {
        for (let i = 0; i < 20; i++) {
          const a = R(0, 6.3),
            r = R(90, 210),
            x = s.x + Math.cos(a) * r,
            y = s.y + Math.sin(a) * r;
          if (!blockedAt(x, y)) {
            const e = mkBeast('vacant', x, y);
            Object.assign(e, { qx: s.x, qy: s.y, vis: 0.12, ph: R(0, 4), mode: 'hide', hid: 1 });
            ents.push(e);
            break;
          }
        }
      }
    }
  for (const b of VB) {
    const n = 5;
    for (let i = 0; i < n && b.l > 0; i++) {
      b.x += (b.vx * dt) / n;
      b.y += (b.vy * dt) / n;
      b.l -= dt / n;
      if (!openAt(b.x, b.y, 3) || stopsAt(b.x, b.y, (b.h0 ??= hill(b.x, b.y)) + 34)) {
        b.l = 0;
        voidPuff(b.x, b.y);
        break;
      }
      if (inReach() && hyp(b.x - G.x, b.y - G.y) < 15) {
        b.l = 0;
        voidPuff(b.x, b.y);
        hits.push({ a: Math.atan2(-b.vy, -b.vx), l: 0.9 });
        psLoss(b.sm ? 2.4 + threat() * 1.3 : 11 + threat() * 5);
        lastHit = 'a Vacant';
        shake = Math.max(shake, 5);
        foley('glass', 0.6);
        buzz(40);
        psFlash = 0.8;
        if (psOf() <= 0) checkDead('a Vacant');
        break;
      }
      const e = ents.find(e => e !== b.o && e.man && !e.fix && e.hp > 0 && hyp(e.x - b.x, e.y - b.y) < e.r + 3);
      if (e) {
        b.l = 0;
        voidPuff(b.x, b.y);
        hurt(e, b.sm ? 4 : 14);
        break;
      }
    }
  }
  VB = VB.filter(b => b.l > 0);
  psFlash = Math.max(0, psFlash - dt);
}
let VB = [],
  psFlash = 0;
const voidPuff = (x, y) => {
  for (let i = 0; i < 9; i++)
    fx.push({
      t: 'p',
      x,
      y,
      vx: R(-90, 90),
      vy: R(-90, 90),
      l: R(0.2, 0.5),
      c: pick(['#d9d6f0', '#6d68a0', '#17131f']),
      s: R(2, 4)
    });
};
{
  stepWorld.after(dt => {
    if (running && !G.dead) voidTick(dt);
  });
  startWorld.after(() => {
    VB = [];
    voidT = voidIn = 0;
  });
  updateHud.after(() => {
    $('#worst').classList.toggle('pulse', voidIn > 0 || psFlash > 0);
  });
  const c0 = checkDead;
  checkDead = why => c0(voidIn > 1.5 && psOf() <= 0 ? 'the void' : why);
}
{
  const o0 = onDeath;
  onDeath = (why, part) =>
    o0(
      (part === 'mind' && (voidIn > 1.5 ? 'the void' : lastHit === 'a Vacant' && psFlash > 0 ? 'a Vacant' : 0)) || why,
      part
    );
}

/* ---------- a Vacant: there, not there ---------- */
{
  const t0 = think;
  think = (e, dt) => {
    if (e.k !== 'vacant') return t0(e, dt);
    if (e.hurt > 0) e.hurt -= dt;
    const pd = hyp(e.x - G.x, e.y - G.y);
    if (pd > 1300) return;
    // one that was put here rather than drawn to a Quiet: this spot is its own
    if (e.qx === undefined)
      Object.assign(e, {
        qx: e.x,
        qy: e.y,
        vis: e.vis ?? 1,
        ph: e.ph || 1.2,
        mode: e.mode || 'hide',
        side: e.side || 1
      });
    e.ph -= dt;
    const see = inReach() && pd < 430 && los(e.x, e.y, G.x, G.y),
      home = hyp(e.x - e.qx, e.y - e.qy),
      T_ = 1 - threat() * 0.3;
    const go = (a, s) => {
      const x = e.x + Math.cos(a) * s * dt,
        y = e.y + Math.sin(a) * s * dt;
      if (!blockedAt(x, y)) {
        e.x = x;
        e.y = y;
      } else e.side *= -1;
    };
    e.step = (e.step || 0) + dt * 40;
    if (e.mode === 'hide') {
      e.vis += (0.1 - e.vis) * Math.min(1, dt * 6);
      const a =
        home > 240
          ? Math.atan2(e.qy - e.y, e.qx - e.x)
          : see
            ? Math.atan2(G.y - e.y, G.x - e.x) + (pd > 230 ? 0.7 : pd < 150 ? 2.7 : 1.57) * e.side
            : (e.wa ??= R(0, 6.3));
      if (!see && rnd() < dt * 0.6) e.wa = R(0, 6.3);
      go(a, see ? 118 : 46);
      if (see && pd > 85) unseenFire(e, dt, pd);
      if (e.ph <= 0) {
        if (see) {
          e.mode = 'charge';
          e.ph = e.ph0 = 1.55 * T_;
          if (AC?.state === 'running' && G.vol) {
            const v = clamp(1 - pd / 600, 0.1, 1);
            layerT(AC.currentTime, 190, 1.45 * T_, 0.24 * v, 'sine', 760);
            layerT(AC.currentTime + 0.1, 380, 1.3 * T_, 0.08 * v, 'triangle', 1520);
            layerN(AC.currentTime, 1800, 1.3 * T_, 0.1 * v, 'bandpass', 5);
          }
        } else e.ph = R(0.6, 1.4);
      }
    } else if (e.mode === 'charge') {
      e.vis += (1 - e.vis) * Math.min(1, dt * 9);
      if (e.ph > 0.16) {
        e.ang = Math.atan2(G.y - e.y, G.x - e.x);
        e.aim = e.ang;
      }
      if (e.ph <= 0) {
        VB.push({
          x: e.x + Math.cos(e.aim) * 16,
          y: e.y + Math.sin(e.aim) * 16,
          vx: Math.cos(e.aim) * 345,
          vy: Math.sin(e.aim) * 345,
          l: 1.6,
          o: e
        });
        if (AC?.state === 'running' && G.vol) {
          const v = clamp(1 - pd / 600, 0.1, 1);
          sweep(AC.currentTime, 1500, 240, 0.35, 0.3 * v, 2);
        }
        e.mode = 'fade';
        e.ph = 0.85;
      }
    } else {
      if (e.ph <= 0) {
        e.mode = 'hide';
        e.ph = R(1.3, 2.3) * T_;
        if (rnd() < 0.5) e.side *= -1;
      } else e.vis += ((e.ph < 0.3 ? 0.4 : 1) - e.vis) * Math.min(1, dt * 6);
    }
    e.hid = e.vis < 0.45;
  };
}
{
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (e.k === 'vacant' && e.hid) {
      if (by === P0) voidPuff(e.x, e.y);
      return;
    }
    h0(e, d, by, ap);
  };
  const a0 = aimAt;
  aimAt = () => {
    const H = ents.filter(e => e.hid && e.k === 'vacant');
    if (!H.length) return a0();
    for (const e of H) e.fix = 1;
    const r = a0();
    for (const e of H) e.fix = 0;
    return r;
  };
  const b0 = beastDied;
  beastDied = (e, c, by) => {
    if (e.k !== 'vacant') return b0(e, c, by);
    c.skin = 0;
    c.bag = 1;
    c.l = 240;
    if (rnd() < 0.4) give('u_vacant', 1, c.inv);
    if (rnd() < 0.12) c.inv.push(newDrift('breath'));
    for (let i = 0; i < 3; i++) voidPuff(e.x, e.y);
    if (!c.inv.length) c.l = 0.01;
    if (AC?.state === 'running' && G.vol) layerT(AC.currentTime, 520, 1.2, 0.2, 'sine', 60);
  };
}
{
  const c0 = creature;
  creature = (e, L) => {
    if (e.k !== 'vacant') return c0(e, L);
    if (e.fall) return;
    const v = clamp(e.vis ?? 1, 0, 1),
      p = iso(e.x, e.y),
      b = Math.sin(tick * 2 + e.id) * 4,
      top = p[1] - 62 - b,
      ch = e.mode === 'charge' ? 1 - clamp(e.ph / (e.ph0 || 1.5), 0, 1) : 0;
    X.save();
    X.globalAlpha = v * 0.35;
    X.fillStyle = '#08060e';
    X.beginPath();
    X.ellipse(p[0], p[1], 15, 7, 0, 0, 7);
    X.fill();
    X.globalAlpha = v;
    const g = X.createLinearGradient(0, top, 0, p[1]);
    g.addColorStop(0, '#15121e');
    g.addColorStop(0.55, '#2b2740');
    g.addColorStop(1, 'rgba(60,55,90,0)');
    X.fillStyle = g;
    X.strokeStyle = `rgba(217,214,240,${0.35 + ch * 0.5})`;
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(p[0] - 5, top + 2);
    X.bezierCurveTo(p[0] - 17, top + 16, p[0] - 13, top + 34, p[0] - 17, p[1] - 8);
    for (let i = 0; i < 6; i++)
      X.quadraticCurveTo(
        p[0] - 14 + i * 5.6,
        p[1] - 2 + Math.sin(tick * 5 + i * 1.7) * 6,
        p[0] - 11 + i * 5.6,
        p[1] - 11
      );
    X.bezierCurveTo(p[0] + 13, top + 34, p[0] + 17, top + 16, p[0] + 5, top + 2);
    X.closePath();
    X.fill();
    X.stroke(); // a coat with nobody in it
    X.fillStyle = '#d9d6f0';
    X.beginPath();
    X.ellipse(p[0], top + 1, 8.5, 10, 0, 0, 7);
    X.fill();
    X.fillStyle = '#0a0810';
    X.beginPath();
    X.ellipse(p[0], top + 2, 5.6 + ch, 7.4 + ch, 0, 0, 7);
    X.fill();
    for (const s of [-1, 1]) {
      X.strokeStyle = '#2b2740';
      X.lineWidth = 4.5;
      X.lineCap = 'round';
      X.beginPath();
      X.moveTo(p[0] + s * 9, top + 18);
      X.quadraticCurveTo(p[0] + s * 20, top + 22 - ch * 10, p[0] + s * (15 - ch * 9), top + 33 - ch * 18);
      X.stroke();
    }
    if (ch > 0) {
      X.globalCompositeOperation = 'lighter';
      const r = 5 + ch * 13,
        q = X.createRadialGradient(p[0], top + 14, 0, p[0], top + 14, r * 1.7);
      q.addColorStop(0, '#f4f2ff');
      q.addColorStop(0.35, 'rgba(170,160,255,.75)');
      q.addColorStop(1, 'rgba(90,80,200,0)');
      X.fillStyle = q;
      X.beginPath();
      X.arc(p[0], top + 14, r * 1.7, 0, 7);
      X.fill();
    }
    if (e.hurt > 0) {
      X.globalCompositeOperation = 'lighter';
      X.globalAlpha = 0.6;
      X.fillStyle = '#fff';
      X.beginPath();
      X.ellipse(p[0], top + 28, 14, 30, 0, 0, 7);
      X.fill();
    }
    X.restore();
  };
}

/* ---------- looks ---------- */
{
  const g0 = groundSnag,
    s0 = standSnag;
  groundSnag = s => {
    if (s.k !== 'hollow' && s.k !== 'quiet') return g0(s);
    const D = SNAGS[s.k],
      t = tick + s.ph;
    X.save();
    X.translate(s.x, s.y);
    if (s.k === 'hollow') {
      X.globalAlpha = live(s) ? 0.75 : 0.25;
      const g = X.createRadialGradient(0, 0, 2, 0, 0, D.r);
      g.addColorStop(0, '#07050c');
      g.addColorStop(0.75, '#17131f');
      g.addColorStop(1, 'rgba(23,19,31,0)');
      X.fillStyle = g;
      X.beginPath();
      X.arc(0, 0, D.r, 0, 7);
      X.fill();
      X.restore();
      if (live(s) && s.show > 1) LBL.push([D.name, s.x, s.y, '', 64]);
      return;
    }
    const on = live(s),
      k = on ? 1 : 0.18,
      r = D.r * (1 + 0.02 * Math.sin(t * 1.3));
    X.globalCompositeOperation = 'saturation';
    X.globalAlpha = k;
    const g = X.createRadialGradient(0, 0, r * 0.4, 0, 0, r);
    g.addColorStop(0, '#808080');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    X.fillStyle = g;
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.fill();
    X.globalCompositeOperation = 'source-over';
    X.globalAlpha = k * 0.75;
    const h = X.createRadialGradient(0, 0, 4, 0, 0, r);
    h.addColorStop(0, '#05040a');
    h.addColorStop(0.35, 'rgba(12,10,20,.7)');
    h.addColorStop(1, 'rgba(20,18,32,0)');
    X.fillStyle = h;
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.fill();
    X.strokeStyle = '#d9d6f0';
    X.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const q = 1 - ((t * 0.16 + i / 4) % 1);
      X.globalAlpha = k * 1.1 * (1 - q) * Math.min(1, q * 5);
      X.beginPath();
      X.arc(0, 0, r * q, i, i + 4.6);
      X.stroke();
    }
    if (s.show > 0) {
      X.globalAlpha = 0.8;
      X.setLineDash([4, 7]);
      X.lineWidth = 2;
      X.strokeStyle = '#fff';
      X.beginPath();
      X.arc(0, 0, D.r, 0, 7);
      X.stroke();
      X.setLineDash([]);
    }
    X.restore();
    if (s.show > 0) LBL.push([on ? D.name : `Open: ${s.off.toFixed(0)}`, s.x, s.y, on ? '' : '#8fe0a4', 60]);
  };
  standSnag = s => {
    if (s.k !== 'hollow' && s.k !== 'quiet') return s0(s);
    const t = tick + s.ph,
      p = iso(s.x, s.y);
    if (s.k === 'hollow') {
      if (live(s)) {
        const y = p[1] - 27 + Math.sin(t * 1.7) * 3;
        X.save();
        X.fillStyle = '#07050c';
        X.strokeStyle = 'rgba(217,214,240,.8)';
        X.lineWidth = 1.5;
        X.beginPath();
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * 6.2832,
            r = 1 + 0.13 * Math.sin(a * 5 + t * 2.4) + 0.07 * Math.sin(a * 3 - t * 3);
          const x_ = p[0] + Math.cos(a) * 13 * r,
            y_ = y + Math.sin(a) * 23 * r;
          i ? X.lineTo(x_, y_) : X.moveTo(x_, y_);
        }
        X.closePath();
        X.fill();
        X.stroke();
        for (let i = 0; i < 5; i++) {
          const a = i * 1.257 + t * 0.8,
            d = 19 + Math.sin(t * 2 + i) * 4;
          X.fillStyle = i % 2 ? '#d9d6f0' : '#17131f';
          X.save();
          X.translate(p[0] + Math.cos(a) * d, y + Math.sin(a) * d * 1.05);
          X.rotate(a + t);
          X.fillRect(-1.8, -3.5, 3.6, 7);
          X.restore();
        }
        X.restore();
      } else if (s.boom > 0) {
        const f = 1 - s.boom / 0.55;
        X.globalAlpha = 1 - f;
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698,
            d = 10 + f * 52;
          X.fillStyle = i % 2 ? '#d9d6f0' : '#0c0a14';
          X.save();
          X.translate(p[0] + Math.cos(a) * d, p[1] - 27 + Math.sin(a) * d * 0.8);
          X.rotate(a * 2 + f * 5);
          X.beginPath();
          X.moveTo(0, -8);
          X.lineTo(4, 5);
          X.lineTo(-4, 5);
          X.fill();
          X.restore();
        }
        X.globalAlpha = 1;
      }
    } else if (live(s))
      for (let i = 0; i < 22; i++) {
        const q = (t * 0.13 + i * 0.0455) % 1,
          a = i * 2.4 + q * 2,
          r = SNAGS.quiet.r * (1 - q) * 0.92,
          w = iso(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 6 + q * 40);
        X.globalAlpha = Math.sin(q * 3.14) * 0.95;
        X.fillStyle = i % 3 ? '#8f8cb8' : '#e6e4f5';
        X.fillRect(w[0], w[1], 3.4, 3.4);
      }
    X.globalAlpha = 1;
    if (s.dr && live(s) && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound) {
      const y = p[1] - 24 - Math.sin(tick * 2.4) * 4;
      X.fillStyle = SNAGS[s.k].col;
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
{
  drawExtras.after((Q, vis) => {
    for (const b of VB)
      if (vis(b.x, b.y))
        Q.push([
          b.x + b.y + 12,
          7,
          () => {
            X.save();
            X.globalCompositeOperation = 'lighter';
            for (let i = 5; i >= 0; i--) {
              const p = iso(b.x - b.vx * i * 0.02, b.y - b.vy * i * 0.02, 34),
                r = (9 - i * 1.2) * (b.sm ? 0.5 : 1);
              X.globalAlpha = 0.9 - i * 0.14;
              X.fillStyle = i ? 'rgba(140,130,240,.6)' : '#f4f2ff';
              X.beginPath();
              X.arc(p[0], p[1], r, 0, 7);
              X.fill();
            }
            X.restore();
          }
        ]);
  });
}

/* ---------- three in a hundred ---------- */
function dropArt(s, by) {
  if (by === 'me' || s.mine || rnd() >= 0.03) return;
  const k = pick(SNAGS[s.k].drift);
  corpses.push({
    x: s.x,
    y: s.y,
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
  foley('drift', 1);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerT(t, 74, 1.6, 0.5, 'sine', 98);
    layerT(t + 0.1, 147, 1.4, 0.16, 'triangle', 148);
    layerN(t, 230, 1.2, 0.2, 'lowpass');
  }
}

/* ---------- pop-up ---------- */
TIPS.void = [
  'Something is missing here',
  () =>
    TS(
      '<circle cx="60" cy="32" r="24" stroke="#8f8cb8"/><circle cx="60" cy="32" r="13" fill="#0a0810" stroke="#d9d6f0"/><path d="M22 32h9M89 32h9" stroke="#d9d6f0"/>'
    ),
  () =>
    `<p>The void only takes your <b>P/S</b>. Your body is safe, but at <b>0%</b> you die all the same, so back out. Scrap breaks the small ones, and opens the big ones for twelve seconds.</p><p><b>Vacants</b> drift nearby. One glows before it throws, and the throw goes in a straight line. Stand behind something, and shoot it while you can see it.</p>`
];
{
  const d0 = tipDue;
  tipDue = () => {
    if (
      !G.in &&
      !G.tips?.void &&
      nearSnags().some(
        s => (s.k === 'hollow' || s.k === 'quiet') && live(s) && hyp(s.x - G.x, s.y - G.y) < SNAGS[s.k].r + 70
      )
    ) {
      G.tips ??= {};
      return 'void';
    }
    return d0();
  };
}
