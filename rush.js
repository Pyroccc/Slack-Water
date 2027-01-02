// Slack Water: the rush. A red blink, a beat, and it comes straight down a line. It cannot be turned aside; it can be stepped out of.
const RUSH = {
  // how far off it starts, how long it blinks, how long it runs, how fast, how often
  lark: [90, 185, 0.4, 0.26, 520, 0.3],
  spindle: [115, 230, 0.44, 0.3, 560, 0.34],
  crab: [80, 175, 0.46, 0.3, 430, 0.45],
  toll: [80, 190, 0.42, 0.3, 460, 0.4],
  fitter: [70, 160, 0.5, 0.26, 500, 0.4],
  wader: [100, 240, 0.5, 0.34, 560, 0.4],
  gullet: [70, 150, 0.55, 0.24, 420, 0.35],
  stoker: [80, 170, 0.55, 0.3, 420, 0.3]
};
let rushGap = 0,
  rushTold = 0;
const redNow = e => e.rw > 0 && (calm || Math.sin((e.rw0 - e.rw) * 38) > -0.15);
{
  const b0 = beastMove;
  beastMove = (e, dt, d, dx, dy, pd) => {
    const R_ = RUSH[e.k];
    if (!R_) return b0(e, dt, d, dx, dy, pd);
    if (e.rush > 0) {
      e.rush -= dt;
      e.bite = Math.max(e.bite || 0, 0.35);
      const t = e.tgt,
        tr = t === P0 || !t ? 11 : t.r || 12,
        q = t ? hyp((t === P0 ? G.x : t.x) - e.x, (t === P0 ? G.y : t.y) - e.y) : 99;
      if (rnd() < dt * 40)
        fx.push({
          t: 'sm',
          x: e.x - Math.cos(e.ca) * 10,
          y: e.y - Math.sin(e.ca) * 10,
          z: 3,
          vx: -Math.cos(e.ca) * 30,
          vy: -Math.sin(e.ca) * 30,
          l: 0.4
        });
      if (!e.rhit && q < e.r + tr + 4) {
        e.rhit = 1;
        e.rush = Math.min(e.rush, 0.05);
        if (t === P0) {
          clawMe(e, 1.1);
          shove(G, Math.cos(e.ca) * 17, Math.sin(e.ca) * 17);
          foley('wet', 1);
        } else if (t) {
          hitv = [Math.cos(e.ca) * 500, Math.sin(e.ca) * 500];
          hurt(t, BEASTS[e.k].dmg * 1.15, e);
          hitv = null;
          shove(t, Math.cos(e.ca) * 13, Math.sin(e.ca) * 13);
        }
      }
      if (e.rush <= 0) {
        e.cd = Math.max(e.cd, R(1.5, 2.6));
        e.stag = Math.max(e.stag || 0, e.rhit ? 0.22 : 0.5);
      }
      return { x: e.x + Math.cos(e.ca) * 100, y: e.y + Math.sin(e.ca) * 100, sp: R_[4] };
    }
    if (e.rw > 0) {
      e.rw -= dt;
      if (e.hurt > 0 && e.hp < e.max * 0.25) {
        e.rw = 0;
        return { x: e.x, y: e.y, sp: 0 };
      }
      const a = Math.atan2(dy, dx);
      if (e.rw > 0.13) {
        e.ca = a;
        e.ang = a;
      }
      e.bite = Math.max(e.bite || 0, 0.3);
      if (e.rw <= 0) {
        e.rush = R_[3] * (1 + threat() * 0.12);
        e.rhit = 0;
        if (pd < 600) {
          foley('heave', clamp(1 - pd / 600, 0.1, 0.8));
        }
      }
      return { x: e.x - Math.cos(e.ca) * 20, y: e.y - Math.sin(e.ca) * 20, sp: 14 };
    }
    const free = !(e.leap > 0 || e.wind > 0 || e.par > 0 || e.stag > 0 || e.dz > 0 || e.qw > 0);
    if (free && e.see && e.cd <= 0 && d > R_[0] && d < R_[1] && rushGap <= 0) {
      if ((e.rtry = (e.rtry || 0) - dt) <= 0) {
        e.rtry = 0.5;
        if (rnd() < R_[5] * (0.8 + threat() * 0.5)) {
          e.rw = e.rw0 = R_[2] * (1.15 - threat() * 0.15);
          e.ca = Math.atan2(dy, dx);
          e.cd = 1.2;
          rushGap = 0.85 - threat() * 0.3;
          if (pd < 640) {
            const v = clamp(1.1 - pd / 640, 0.1, 1);
            if (AC?.state === 'running' && G.vol) {
              const t = AC.currentTime;
              layerT(t, 740, 0.09, 0.2 * v, 'square', 520);
              layerT(t + 0.13, 740, 0.09, 0.2 * v, 'square', 520);
              layerT(t, 92, e.rw0, 0.4 * v, 'sawtooth', 150);
            }
          }
          if (e.tgt === P0 && !(G.rushT > 3) && !(rushTold > tick)) {
            G.rushT = (G.rushT || 0) + 1;
            rushTold = tick + 25;
            note('Red flash: you cannot parry this one. Step out of its line.', 4.5);
          }
          return { x: e.x, y: e.y, sp: 0 };
        }
      }
    }
    return b0(e, dt, d, dx, dy, pd);
  };
}
{
  stepWorld.after(dt => {
    if (rushGap > 0) rushGap -= dt;
  });
  const r0 = rearUp;
  rearUp = e => (e.rush > 0 || e.rw > 0 ? 0 : r0(e));
}
{
  const c0 = creature;
  creature = (e, L) => c0(e, redNow(e) ? [L[0] * 1.1 + 1.35, L[1] * 0.4 + 0.1, L[2] * 0.4 + 0.08] : L);
  drawExtras.after((Q, vis) => {
    for (const e of ents)
      if ((e.rw > 0 || e.rush > 0) && vis(e.x, e.y)) {
        const f = e.rw > 0 ? 1 - e.rw / e.rw0 : 1,
          R_ = RUSH[e.k];
        if (e.rw > 0)
          Q.push([
            e.x + e.y - 90,
            7,
            () => {
              const l = (R_[3] * R_[4] + e.r) * (0.35 + 0.65 * Math.min(1, f * 1.6)),
                c = Math.cos(e.ca),
                s = Math.sin(e.ca),
                w = e.r * 0.9,
                A = iso(e.x - s * w, e.y + c * w),
                B = iso(e.x + s * w, e.y - c * w),
                C = iso(e.x + c * l + s * w * 0.55, e.y + s * l - c * w * 0.55),
                D = iso(e.x + c * l - s * w * 0.55, e.y + s * l + c * w * 0.55),
                P0_ = iso(e.x, e.y),
                P1 = iso(e.x + c * l, e.y + s * l),
                g = X.createLinearGradient(...P0_, ...P1);
              g.addColorStop(0, `rgba(170,24,14,${0.36 + 0.2 * f})`);
              g.addColorStop(1, 'rgba(170,24,14,0)');
              X.fillStyle = g;
              X.beginPath();
              X.moveTo(...A);
              X.lineTo(...D);
              X.lineTo(...C);
              X.lineTo(...B);
              X.closePath();
              X.fill();
            }
          ]);
        if (redNow(e))
          Q.push([
            e.x + e.y + 40,
            7,
            () => {
              const z =
                  { lark: 13, spindle: 27, crab: 18, toll: 40, fitter: 50, wader: 53, gullet: 20, stoker: 52 }[e.k] ||
                  26,
                p = iso(e.x + Math.cos(e.ca) * e.r * 0.9, e.y + Math.sin(e.ca) * e.r * 0.9, z);
              shineAt(p[0], p[1], 30 + f * 18, '#ff2a1c', 0.85);
              shineAt(p[0], p[1], 9, '#ffd8cc', 1);
              X.save();
              X.globalCompositeOperation = 'lighter';
              X.globalAlpha = 0.75;
              X.strokeStyle = '#ff5a48';
              X.lineWidth = 1;
              X.beginPath();
              X.moveTo(p[0] - 26 - f * 14, p[1]);
              X.lineTo(p[0] + 26 + f * 14, p[1]);
              X.stroke();
              X.restore();
            }
          ]);
      }
  });
}
/* ---------- what you cannot see shoots small and often ---------- */
function unseenFire(e, dt, pd) {
  if (e.sn > 0) {
    e.st_ = (e.st_ || 0) - dt;
    if (e.st_ <= 0) {
      e.st_ = 0.12;
      e.sn--;
      const lead = Math.atan2(G.y + ((G.vy_ || 0) * pd) / 520 - e.y, G.x + ((G.vx_ || 0) * pd) / 520 - e.x),
        a = lead + R(-0.13, 0.13);
      VB.push({
        x: e.x + Math.cos(a) * 14,
        y: e.y + Math.sin(a) * 14,
        vx: Math.cos(a) * 300,
        vy: Math.sin(a) * 300,
        l: 1.5,
        o: e,
        sm: 1
      });
      fx.push({ t: 'p', x: e.x, y: e.y, z: 34, vx: R(-20, 20), vy: R(-20, 20), c: '#8f7ae0', s: 3, l: 0.22 });
      if (AC?.state === 'running' && G.vol)
        sweep(AC.currentTime, 2100, 760, 0.09, 0.12 * clamp(1 - pd / 600, 0.1, 1), 3);
      if (!e.sn) e.sp_ = R(1.1, 1.8) * (1 - threat() * 0.25);
    }
  } else if ((e.sp_ = (e.sp_ ?? R(0.5, 1)) - dt) <= 0) {
    e.sn = RI(4, 6);
    e.st_ = 0;
  }
}
// and it bleeds what it is made of
{
  const b0 = bleedFx;
  bleedFx = (e, d, dead) => {
    b0(e, d, dead);
    if (e.k !== 'vacant') return;
    for (let i = 0; i < (dead ? 14 : 5); i++)
      fx.push({
        t: 'sm',
        x: e.x + R(-7, 7),
        y: e.y + R(-7, 7),
        z: R(14, 46),
        vx: R(-22, 22),
        vy: R(-22, 22),
        l: R(0.4, 0.9)
      });
    for (let i = 0; i < (dead ? 18 : 7); i++) {
      const a = R(0, 6.28),
        v = R(30, 170);
      fx.push({
        t: 'p',
        x: e.x,
        y: e.y,
        z: R(20, 44),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        vz: R(10, 120),
        c: pick(['#6a45b8', '#4d2f86', '#8f6fe0']),
        s: R(1.6, 3.6),
        l: R(0.3, 0.7)
      });
    }
    if (SET.blood ?? 1) decal(e.x + R(-9, 9), e.y + R(-9, 9), dead ? 0.9 : 0.4, '#3d2470');
  };
}
/* ---------- the first step onto somebody else's ground ---------- */
TIPS.turf = [
  'You are on their ground',
  () => tipArt('turf'),
  () =>
    `<p>These people shoot on sight, and more of them come the longer you stay.</p><p>There is no shame in <b>running</b>. Going round, or coming back with better armor and rounds, is often the smart move. Break their line of sight, keep moving, and they lose you.</p>`
];
{
  const d0 = tipDue;
  tipDue = () => {
    const k = d0();
    if (k) return k;
    if (!G.in && !SCH_() && TF?.f && !G.tips?.turf) {
      G.tips ??= {};
      return 'turf';
    }
    return null;
  };
}
/* ---------- the sirens: old ones, wound by hand, a long way off, and never in step ---------- */
const SIRN = {
  lock: [174, 1.02, 'sawtooth'],
  cord: [220, 1, 'sawtooth'],
  whel: [147, 0.94, 'square'],
  meri: [262, 1.1, 'triangle'],
  surv: [196, 0.97, 'triangle']
}; // the others have nothing to wind
let HORN = [];
function hornsOff() {
  for (const h of HORN)
    try {
      h.g.gain.setTargetAtTime(0, AC.currentTime, 1.4);
      setTimeout(() => h.o.forEach(o => o.stop()), 6500);
    } catch (e_) {
      oops(e_, 'rush');
    }
  HORN = [];
}
function hornsOn() {
  if (HORN.length || !AC || AC.state !== 'running' || !G.vol) return;
  const T = AC.currentTime;
  let n = 0;
  for (const f in SIRN) {
    const [hz, k, ty] = SIRN[f],
      m = campOf(f),
      g = AC.createGain(),
      lp = AC.createBiquadFilter(),
      pan = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(),
      O = [],
      dl = AC.createDelay(3),
      fb = AC.createGain(),
      wet = AC.createGain();
    g.gain.value = 0;
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    lp.Q.value = 0.7;
    for (const [mul, a] of [
      [1, 0.6],
      [1.334, 0.34]
    ]) {
      const o = AC.createOscillator(),
        q = AC.createGain();
      o.type = ty;
      o.frequency.value = 55;
      q.gain.value = a;
      o.connect(q);
      q.connect(lp);
      o.start(T);
      O.push(o);
      const st = T + 1.2 + n * 3.1,
        up = 7.5 * k,
        dn = 9 * k;
      for (let i = 0; i < 14; i++) {
        // enough to outlast the longest warning and the storm after it
        const t0 = st + i * (up + dn + 1.5);
        o.frequency.setTargetAtTime(hz * mul, t0, up * 0.34);
        o.frequency.setTargetAtTime(58 * mul, t0 + up, dn * 0.42);
      }
    }
    dl.delayTime.value = 0.62 + n * 0.13;
    fb.gain.value = 0.46;
    wet.gain.value = 0.55;
    lp.connect(g);
    lp.connect(dl);
    dl.connect(fb);
    fb.connect(dl);
    dl.connect(wet);
    wet.connect(g);
    g.connect(pan);
    pan.connect(busTo('amb'));
    HORN.push({ f, g, lp, pan, o: O, m });
    n++;
  }
}
let hornT = 0;
{
  stepWorld.after(dt => {
    hornT -= dt;
    if (hornT > 0) return;
    hornT = 0.25;
    const on = G.turn > 0 && !SCH_();
    if (!on) {
      if (HORN.length) hornsOff();
      return;
    }
    hornsOn();
    if (!AC) return;
    const T = AC.currentTime,
      h = here(),
      ins = G.in || sheltered(G.x, G.y) ? 0.4 : 1;
    for (const q of HORN) {
      const d = hyp(q.m.x - h.x, q.m.y - h.y),
        v = clamp(1.15 - d / 9000, 0.16, 1) ** 1.6,
        p = iso(q.m.x, q.m.y),
        c = iso(h.x, h.y);
      q.g.gain.setTargetAtTime(
        G.vol ? 0.085 * v * ins * (G.turn === 2 ? 0.75 * (turnPhase() === 'ease' ? turnForce() : 1) : 1) : 0,
        T,
        1.1
      );
      q.lp.frequency.setTargetAtTime((300 + 1500 * v) * (ins < 1 ? 0.4 : 1), T, 0.8);
      q.pan.pan?.setTargetAtTime(clamp((p[0] - c[0]) / 2400, -0.8, 0.8), T, 0.5);
    }
  });
}
{
  const s0 = sfx;
  sfx = (k, v) => {
    if (k === 'siren') return;
    s0(k, v);
  };
  startWorld.after(() => {
    if (HORN.length) hornsOff();
  });
}
/* ---------- the Turn, blowing through ---------- */
let TVEIL = null;
const turnTile = () =>
  (TVEIL ??= (() => {
    const n = 256,
      c = saCv(n * 2, n),
      g = c.getContext('2d'),
      I = g.createImageData(n * 2, n),
      D = I.data;
    for (let y = 0, i = 0; y < n; y++)
      for (let x = 0; x < n * 2; x++, i += 4) {
        const u = x / (n * 2),
          a = saF(u * 5, y / 26 + Math.sin(u * 6.283) * 0.7, 4),
          b = saF((u - 1) * 5, y / 26 + Math.sin(u * 6.283) * 0.7, 4),
          q = a * (1 - u) + b * u,
          f = saN(x * 0.33, y * 0.9),
          k = saS(0.44, 0.74, q) * (0.6 + 0.5 * f) * Math.max(0, Math.sin((y / n) * Math.PI)) ** 0.7;
        D[i] = 150 + f * 60;
        D[i + 1] = 176 + f * 50;
        D[i + 2] = 168 + f * 44;
        D[i + 3] = k * 190;
      }
    g.putImageData(I, 0, 0);
    return c;
  })());
const TWD = Array.from({ length: 64 }, (_, i) => ({
  y: ((i * 71.7) % 1000) / 1000,
  v: 0.7 + ((i * 37) % 60) / 100,
  s: i * 2.399,
  k: i % 5,
  z: 0.55 + ((i * 53) % 100) / 110
}));
function roofHole() {
  // the storm is over the roof, not in the room: leave out the building you are in, floor to wall tops
  const r = G.in ? roomNow() : shelters.find(s => G.x > s.x && G.x < s.x + s.w && G.y > s.y && G.y < s.y + s.h);
  if (!r) return;
  const e = 10,
    h = 58,
    [x, y, a, b] = [r.x - e, r.y - e, r.x + r.w + e, r.y + r.h + e];
  X.beginPath();
  X.rect(0, 0, vw, vh);
  [
    [x, b, 0],
    [x, b, h],
    [x, y, h],
    [a, y, h],
    [a, y, 0],
    [a, b, 0]
  ].forEach((q, i) => {
    const p = iso(...q);
    X[i ? 'lineTo' : 'moveTo']((M0[1] + p[0] * M0[0]) / dpr, (M0[2] + p[1] * M0[0]) / dpr);
  });
  X.closePath();
  X.clip('evenodd');
}
function turnSky() {
  const two = G.turn === 2,
    force = turnForce(),
    red_ = two ? (turnPhase() === 'build' ? 1 - force : 0) : 1,
    t = calm ? tick * 0.3 : tick; // with less motion asked for it drifts; standing still, it looked broken
  if (red_ > 0) {
    const g = X.createRadialGradient(vw / 2, vh / 2, vh * 0.3, vw / 2, vh / 2, vw * 0.7);
    g.addColorStop(0, 'rgba(60,20,18,0)');
    g.addColorStop(1, `rgba(96,22,18,${(0.24 + 0.08 * Math.sin(t * 1.6)) * red_})`);
    X.fillStyle = g;
    X.fillRect(0, 0, vw, vh);
  }
  if (!two) return;
  const gust = 0.5 + 0.5 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1),
    pu = 0.5 + 0.5 * Math.sin(t * 2.1);
  X.save();
  roofHole();
  X.globalCompositeOperation = 'multiply';
  X.fillStyle = `rgba(${(142 + pu * 20) | 0},${(176 + pu * 14) | 0},${(172 + pu * 10) | 0},${0.8 * force})`;
  X.fillRect(0, 0, vw, vh);
  X.globalCompositeOperation = 'source-over';
  X.imageSmoothingEnabled = true;
  const T_ = turnTile(),
    n = [2, 3, 4][LV];
  for (let i = 0; i < n; i++) {
    const sc = (1.5 + i * 0.75) * Math.max(1, vh / 520),
      w = 512 * sc,
      h = 256 * sc,
      sp = (430 + i * 310) * (0.8 + gust * 0.5),
      off = (t * sp + i * 211) % w,
      y = vh * ((i * 0.29) % 0.8) - h * 0.3 + Math.sin(t * 0.7 + i * 2) * 26;
    X.globalAlpha = (0.42 + 0.2 * gust) * (1 - i * 0.13) * force;
    for (let x = -off; x < vw; x += w) X.drawImage(T_, x, y, w, h);
  }
  // what it carries: leaves, paper, grit, tumbling on curling air
  const m = calm ? 0 : Math.round([16, 34, 60][LV] * force);
  for (let i = 0; i < m; i++) {
    const q = TWD[i],
      u = (t * q.v * 0.62 + q.s) % 1.25,
      x = vw * (1.1 - u * 1.0),
      cx = x,
      cy = vh * q.y + Math.sin(u * 7 + q.s) * 46 * q.z + Math.sin(t * 3 + q.s) * 9,
      a = t * (5 + q.k) + q.s,
      sz = (q.k === 0 ? 7 : q.k < 3 ? 4.2 : 2) * q.z;
    X.globalAlpha = 0.85 * q.z;
    X.fillStyle = q.k === 0 ? '#b9b7a8' : q.k === 1 ? '#7a5230' : q.k === 2 ? '#4a4a30' : '#1c2524';
    X.save();
    X.translate(cx, cy);
    X.rotate(a);
    X.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(a * 1.7)));
    X.beginPath();
    if (q.k === 0) X.rect(-sz, -sz * 0.7, sz * 2, sz * 1.4);
    else X.ellipse(0, 0, sz * 1.5, sz * 0.7, 0, 0, 7);
    X.fill();
    X.restore();
  }
  // and now and then the light goes wrong all at once
  const fl = saN(t * 1.9, 7);
  if (SET.flash !== 0 && fl > 0.82 && !calm) {
    X.globalCompositeOperation = 'lighter';
    X.globalAlpha = (fl - 0.82) * 2.2 * force;
    X.fillStyle = '#5a9a94';
    X.fillRect(0, 0, vw, vh);
    X.globalCompositeOperation = 'source-over';
  }
  const g = X.createRadialGradient(vw / 2, vh / 2, vh * 0.25, vw / 2, vh / 2, vw * 0.66);
  g.addColorStop(0, 'rgba(6,18,18,0)');
  g.addColorStop(1, 'rgba(4,14,14,.5)');
  X.globalAlpha = force;
  X.fillStyle = g;
  X.fillRect(0, 0, vw, vh);
  X.restore();
  if (skyFlash > 0) {
    // a strike close by: everything goes white for a moment
    X.globalAlpha = skyFlash;
    X.fillStyle = '#e8fbff';
    X.fillRect(0, 0, vw, vh);
    X.globalAlpha = 1;
  }
}
