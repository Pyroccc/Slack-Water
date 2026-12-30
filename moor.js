// Slack Water: the moorings. In the quiet corner of every yard stands a machine that holds a crystal in the air, and as long as
// it hangs there the ground stays ordinary: no snag has ever formed inside a base that has one. It takes the color of
// whoever holds the place. Every few seconds the crystal lets a little of it go.

// the emptiest piece of each yard: away from the doors, the crate, the fire and the ways people walk between them
const MOORAT = {
  pick: [190, 310],
  lock: [160, 260],
  cord: [170, 280],
  surv: [190, 310],
  whel: [200, 330],
  coll: [210, 290],
  meri: [170, 290],
  calm: [150, 345]
};
const MOOR = {},
  MOORR = 17, // half as wide as it is tall
  MOORZ = 37; // the middle of the crystal
TALLP.moor = [4, 60];
for (const f of FK) {
  const m = campOf(f),
    F = campFire(f),
    g = GATE[f],
    s = supSpot(f),
    keep = [
      ...[
        [45, -225],
        [20, 70],
        [185, 45],
        [-30, -30],
        [330, 0],
        [0, 340],
        [150, 150],
        [130, 90],
        [30, 300],
        [300, 40],
        [30, -4]
      ].map(([x, y]) => [m.x + x, m.y + y, 38]),
      [F.x, F.y, 116],
      [s[0], s[1], 130],
      ...(g
        ? [
            [g.x, g.y, 104],
            [g.mx, g.my, 60]
          ]
        : []),
      ...PYRES.filter(p => Math.abs(p.x - m.x) < 500 && Math.abs(p.y - m.y) < 500).map(p => [p.x, p.y, 90])
    ];
  const [ax, ay] = MOORAT[f];
  let at = null;
  for (const room of [40, 34]) {
    for (let r = 0; r < (room > 34 ? 26 : 330) && !at; r += 12)
      for (let i = 0; i < (r ? 20 : 1) && !at; i++) {
        const x = Math.round(m.x + ax + Math.cos(i * 0.31416 + 0.4) * r),
          y = Math.round(m.y + ay + Math.sin(i * 0.31416 + 0.4) * r);
        if (freeAt(x, y, room) && !sheltered(x, y) && !keep.some(([a, b, d]) => hyp(a - x, b - y) < d)) at = { x, y };
      }
    if (at) break;
  }
  if (!at) continue;
  MOOR[f] = { ...at, ph: FK.indexOf(f) * 1.7, arc: 0, wait: R(2, 5), L: [] };
  const b = { x: at.x - 13, y: at.y - 13, w: 26, h: 26, t: 'low', pr: 'moor' };
  for (let i = Math.floor(b.x / GC); i <= Math.floor((b.x + b.w) / GC); i++)
    for (let j = Math.floor(b.y / GC); j <= Math.floor((b.y + b.h) / GC); j++) {
      const k = gk(i, j);
      (grid.get(k) || grid.set(k, []).get(k)).push(b);
    }
}

/* ---------- its color: the holder's, pushed until it glows ---------- */
const MOORC = {};
function moorHue(f) {
  if (MOORC[f]) return MOORC[f];
  const n = parseInt(FACTIONS[f].col.slice(1), 16),
    c = [n >> 16, (n >> 8) & 255, n & 255],
    hi = Math.max(...c),
    lo = Math.min(...c),
    pale = hi - lo < 40, // the Collar and Meridian whites stay white
    v = c.map(q => Math.round(pale ? 200 + (55 * q) / hi : 40 + (215 * (q - lo * 0.72)) / (hi - lo * 0.72))),
    hex = L => '#' + L.map(q => clamp(Math.round(q), 0, 255).toString(16).padStart(2, '0')).join('');
  return (MOORC[f] = { v, c: hex(v), hot: hex(v.map(q => q + (255 - q) * 0.62)), deep: hex(v.map(q => q * 0.34)) });
}

/* ---------- the machine ---------- */
const MARM = [6.0214, 1.8326, 3.927]; // three arms, evenly round, with the gap toward you
const moorArm = (g, a, L, C) => {
  // one arm: up from the foot, out, and over, ending in a coil and a point aimed at the crystal
  const at = (r, z) => {
      const p = iso(g.x + Math.cos(a) * r, g.y + Math.sin(a) * r, z);
      return [p[0], p[1]];
    },
    P = [
      [13, 9],
      [18.5, 20],
      [19.5, 34],
      [17, 47],
      [10.5, 55]
    ].map(q => at(...q)),
    line = (w, c, k = P.length) => {
      X.strokeStyle = c;
      X.lineWidth = w;
      X.beginPath();
      P.slice(0, k).forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      X.stroke();
    };
  X.lineJoin = 'round';
  X.lineCap = 'round';
  line(6.4, tint('#14171a', L));
  line(4.4, tint('#4c5257', L));
  X.save();
  X.translate(-0.9, -0.6);
  line(1.1, tint('#a3abb0', L));
  X.restore();
  // hydraulic at the back of the knee, and bands of coil
  X.strokeStyle = tint('#9a8248', L);
  X.lineWidth = 1.5;
  X.beginPath();
  X.moveTo(...at(18, 9));
  X.lineTo(...at(22, 27));
  X.stroke();
  for (const q of [0.25, 0.5, 0.75]) {
    const x = P[2][0] + (P[3][0] - P[2][0]) * q,
      y = P[2][1] + (P[3][1] - P[2][1]) * q;
    X.strokeStyle = tint('#b06d38', L);
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(x - 3.2, y + 0.5);
    X.lineTo(x + 3.2, y - 0.5);
    X.stroke();
  }
  X.fillStyle = tint('#23272a', L);
  X.beginPath();
  X.arc(...P[4], 3.1, 0, 7);
  X.fill();
  X.fillStyle = C.hot;
  X.beginPath();
  X.arc(...at(8.6, 54), 1.5, 0, 7);
  X.fill();
};
const moorTip = (g, i) => iso(g.x + Math.cos(MARM[i]) * 8.6, g.y + Math.sin(MARM[i]) * 8.6, 54);
function moorBase(g, L, C) {
  X.fillStyle = '#0006';
  X.beginPath();
  X.ellipse(...iso(g.x + 2, g.y + 2, 0), 28, 14, 0, 0, 7);
  X.fill();
  const disc = (r, z0, z1, side, top) => {
    const A = octa(g, r, z0),
      B = octa(g, r, z1),
      mid_ = iso(g.x, g.y, z0)[1] * 2;
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      if (A[i][1] + A[j][1] > mid_) flatQuad([B[i], B[j], A[j], A[i]], side, L, 0.5 + (0.42 * (i % 4)) / 3);
    }
    X.fillStyle = tint(top, L);
    X.beginPath();
    B.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.closePath();
    X.fill();
    X.strokeStyle = tint('#1b1e20', L);
    X.lineWidth = 0.8;
    X.stroke();
  };
  disc(21, 0, 4, '#4a4e50', '#565b5d');
  disc(16.5, 4, 10, '#33383b', '#454b4e');
  // a seam of light round the drum
  X.lineWidth = 1.5;
  X.strokeStyle = C.c;
  const A = octa(g, 16.7, 7),
    y0 = iso(g.x, g.y, 7)[1] * 2;
  X.beginPath();
  for (let i = 0; i < 8; i++) {
    const p = A[i],
      q = A[(i + 1) % 8];
    if (p[1] + q[1] <= y0) continue;
    X.moveTo(p[0] + (q[0] - p[0]) * 0.18, p[1] + (q[1] - p[1]) * 0.18);
    X.lineTo(p[0] + (q[0] - p[0]) * 0.82, p[1] + (q[1] - p[1]) * 0.82);
  }
  X.stroke();
  disc(10, 10, 13, '#5d6467', '#24282a');
  const e = iso(g.x, g.y, 13.4);
  X.fillStyle = C.deep;
  X.beginPath();
  X.ellipse(e[0], e[1], 9, 4.5, 0, 0, 7);
  X.fill();
  X.strokeStyle = C.c;
  X.lineWidth = 1.3;
  X.beginPath();
  X.ellipse(e[0], e[1], 6.4, 3.2, 0, 0, 7);
  X.stroke();
}

// what light it lets out: a slot round the drum, and the bowl under the crystal
function moorSeam(g, C) {
  const e = iso(g.x, g.y, 13.2);
  shineAt(e[0], e[1], 12, C.c, 0.5);
  X.strokeStyle = C.c;
  X.lineWidth = 0.8;
  X.globalAlpha = 0.85;
  X.beginPath();
  X.ellipse(e[0], e[1], 5.4, 2.6, 0, 0, 7);
  X.stroke();
  const A = octa(g, 17.9, 9.2);
  X.beginPath();
  for (let i = 0; i < 8; i++) {
    const p = A[i],
      q = A[(i + 1) % 8];
    if (p[1] + q[1] <= iso(g.x, g.y, 9.2)[1] * 2) continue;
    X.moveTo(p[0] + (q[0] - p[0]) * 0.3, p[1] + (q[1] - p[1]) * 0.3);
    X.lineTo(p[0] + (q[0] - p[0]) * 0.7, p[1] + (q[1] - p[1]) * 0.7);
  }
  X.stroke();
  X.globalAlpha = 1;
}

/* ---------- the crystal ---------- */
const CRYF = 32, // sides it was carved from
  CRYW = 90,
  CRYH = 132,
  CRYT = new Map();
function crysTint(C) {
  // the quartz is kept grey: here it takes the holder's color, dark where it is thick and white where it splits the light
  let c = CRYT.get(C.c);
  if (c || !REELS.crys) return c;
  c = document.createElement('canvas');
  c.width = REELS.crys.width;
  c.height = REELS.crys.height;
  const g = c.getContext('2d', { willReadFrequently: true }),
    hexed = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    lo = hexed(C.deep).map(v => v * 0.55),
    mid_ = hexed(C.c).map(v => v * 0.8 + 8),
    hi = hexed(C.hot).map(v => v * 0.55 + 112);
  g.drawImage(REELS.crys, 0, 0);
  const D = g.getImageData(0, 0, c.width, c.height),
    d = D.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = clamp((d[i] / 255 - 0.16) / 0.72, 0, 1),
      a = l < 0.55 ? lo : mid_,
      b = l < 0.55 ? mid_ : hi,
      k = l < 0.55 ? l / 0.55 : (l - 0.55) / 0.45;
    for (let j = 0; j < 3; j++) d[i + j] = a[j] + (b[j] - a[j]) * k;
    d[i + 3] *= 0.7 + 0.3 * l;
  }
  g.putImageData(D, 0, 0);
  CRYT.set(C.c, c);
  return c;
}
function moorCrystal(g, C, dim) {
  const z0 = MOORZ + Math.sin(tick * 1.1 + g.ph) * 1.7,
    c = iso(g.x, g.y, z0),
    lit_ = g.arc > 0 ? 1 : 0,
    m = crysTint(C),
    one = (a, x, y, s) => {
      const f = ((Math.round((a / 6.2832) * CRYF) % CRYF) + CRYF) % CRYF;
      X.drawImage(m, f * CRYW, 0, CRYW, CRYH, x - 15 * s, y - 19.4 * s, 30 * s, 44 * s);
    };
  shineAt(c[0], c[1], 25 + Math.sin(tick * 2.3 + g.ph) * 2 + lit_ * 9, C.c, (0.24 + lit_ * 0.34) * dim);
  if (!m) return;
  const chips = back => {
    // what has come off it, still going round
    for (let i = 0; i < 5; i++) {
      const a = -tick * (0.55 + i * 0.07) + i * 1.257 + g.ph;
      if (Math.cos(a) + Math.sin(a) < 0 !== back) continue;
      const p = iso(
        g.x + Math.cos(a) * 9.6,
        g.y + Math.sin(a) * 9.6,
        z0 - 4 + i * 2.6 + Math.sin(tick * 1.3 + i * 2) * 2.5
      );
      X.save();
      X.translate(p[0], p[1]);
      X.rotate(a * 0.8 + i);
      one(a * 2 + i, 0, 0, 0.09 + (i % 3) * 0.03);
      X.restore();
    }
  };
  chips(true);
  // two neighbouring sides, one fading into the next, so it turns without a tick
  const a = (((tick * 0.42 + g.ph) / 6.2832) * CRYF) % CRYF,
    f = Math.floor(a),
    ga = X.globalAlpha;
  one((f / CRYF) * 6.2832, c[0], c[1], 1);
  X.globalAlpha = ga * (a - f);
  one(((f + 1) / CRYF) * 6.2832, c[0], c[1], 1);
  X.globalAlpha = ga;
  shineAt(c[0], c[1] + 1, 6.5 + Math.sin(tick * 3.1 + g.ph), C.hot, (0.2 + lit_ * 0.5) * dim);
  chips(false);
}
function moorRing(g, C, front, L) {
  // the hoop that turns about it, near half and far half
  const w = Math.sin(tick * 0.31 + g.ph) * 0.35,
    n = LV ? 12 : 7,
    P = [];
  for (let i = 0; i <= n; i++) {
    const a = (front ? -0.785 : 2.356) + (i / n) * 3.1416;
    P.push(
      iso(g.x + Math.cos(a) * 14, g.y + Math.sin(a) * 14, MOORZ - 1 + Math.sin(a * 1 + 0.8 + tick * 0.6) * 14 * w)
    );
  }
  const go = (lw, c) => {
    X.strokeStyle = c;
    X.lineWidth = lw;
    X.beginPath();
    P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.stroke();
  };
  X.lineCap = 'butt';
  go(2.5, tint('#0f1113', L));
  go(1.7, tint('#5d6163', L));
  X.save();
  X.translate(0, -0.45);
  go(0.5, tint('#b5b2a8', L));
  X.restore();
  const q = P[Math.floor(((tick * 0.35 + (front ? 0 : 0.5)) % 1) * n)];
  if (q) shineAt(q[0], q[1], 3.4, C.c, 0.55);
}
function moorArc(g, C) {
  // a fork of it, thrown from the crystal to whichever arm is nearest, never the same shape twice
  const k = clamp(g.arc / 0.42, 0, 1),
    fl = 0.55 + 0.45 * Math.sin(g.arc * 95);
  X.save();
  X.globalCompositeOperation = 'lighter';
  X.lineJoin = 'round';
  X.lineCap = 'round';
  for (const P of g.L) {
    for (const [w, c, a] of [
      [5, C.c, 0.28],
      [2.2, C.c, 0.85],
      [0.9, '#ffffff', 1]
    ]) {
      X.globalAlpha = a * k * fl;
      X.strokeStyle = c;
      X.lineWidth = w;
      X.beginPath();
      P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      X.stroke();
    }
    const e = P.at(-1);
    shineAt(e[0], e[1], 9, C.hot, k * fl);
  }
  X.restore();
}
function moorBolts(g) {
  g.L = [];
  const z = MOORZ + Math.sin(tick * 1.1 + g.ph) * 1.7,
    bolt = (a, b, n, wob) => {
      const P = [a];
      for (let i = 1; i < n; i++)
        P.push([
          a[0] + ((b[0] - a[0]) * i) / n + R(-wob, wob),
          a[1] + ((b[1] - a[1]) * i) / n + R(-wob, wob) - Math.sin((i / n) * 3.14) * 3
        ]);
      P.push(b);
      return P;
    };
  for (const i of g.to) {
    const e = moorTip(g, i),
      s = iso(g.x + R(-3, 3), g.y + R(-3, 3), z + R(-7, 9)),
      P = bolt(s, e, 6, 4.2);
    g.L.push(P);
    if (LV && rnd() < 0.7) {
      const p = pick(P.slice(2, 5));
      g.L.push(bolt(p, [p[0] + R(-13, 13), p[1] + R(-9, 9)], 3, 2.4));
    }
  }
  if (g.low) g.L.push(bolt(iso(g.x, g.y, z - 13), iso(g.x + R(-5, 5), g.y + R(-5, 5), 13), 4, 2.6));
}

/* ---------- running it ---------- */
const moorNear = () => {
  if (G.in) return null;
  for (const f of FK) {
    const g = MOOR[f];
    if (g && Math.abs(g.x - G.x) < 420 && Math.abs(g.y - G.y) < 420) return g;
  }
  return null;
};
let HUMM = null;
function moorHum(v) {
  // one steady laboratory note: mains hum, a slow beat against it, a ventilator, and a little glass on top
  if (!HUMM) {
    if (v <= 0 || AC?.state !== 'running') return;
    const out = AC.createGain(),
      soft = AC.createBiquadFilter(),
      N = [];
    out.gain.value = 0;
    soft.type = 'lowpass';
    soft.frequency.value = 620;
    soft.connect(out);
    out.connect(busTo('amb'));
    for (const [hz, ty, a] of [
      [58, 'sine', 0.34],
      [58.45, 'sine', 0.24],
      [116.2, 'triangle', 0.26],
      [174.4, 'sine', 0.2],
      [232.6, 'sine', 0.13],
      [349.6, 'sine', 0.06],
      [350.3, 'sine', 0.06]
    ]) {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = ty;
      o.frequency.value = hz;
      g.gain.value = a;
      o.connect(g);
      g.connect(soft);
      o.start();
      N.push(o);
    }
    const buf = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate),
      d = buf.getChannelData(0),
      air = AC.createBufferSource(),
      band = AC.createBiquadFilter(),
      ag = AC.createGain();
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    air.buffer = buf;
    air.loop = true;
    band.type = 'bandpass';
    band.frequency.value = 410;
    band.Q.value = 0.9;
    ag.gain.value = 0.085;
    air.connect(band);
    band.connect(ag);
    ag.connect(out);
    air.start();
    N.push(air);
    const lfo = AC.createOscillator(),
      lg = AC.createGain();
    lfo.frequency.value = 0.13;
    lg.gain.value = 130;
    lfo.connect(lg);
    lg.connect(soft.frequency);
    lfo.start();
    N.push(lfo);
    HUMM = { out, N, v: 0, off: 0 };
  }
  const h = HUMM;
  if (Math.abs(v - h.v) > 0.004) {
    h.v = v;
    h.out.gain.setTargetAtTime(v, AC.currentTime, 0.25);
  }
  if (v > 0) h.off = 0;
  else if (++h.off > 12) {
    // a few seconds after you walk away the whole thing is taken down
    for (const n of h.N) n.stop();
    h.out.disconnect();
    HUMM = null;
  }
}
function moorSnap(d) {
  if (AC?.state !== 'running' || !G.vol) return;
  const v = clamp(1 - d / 330, 0, 1) ** 1.5,
    t = AC.currentTime;
  if (v < 0.03) return;
  for (let i = 0; i < 5; i++) layerN(t + i * 0.055 + R(0, 0.02), 700 + R(0, 500), 0.05, 0.16 * v, 'bandpass', 1.4);
  layerT(t, 92, 0.34, 0.12 * v, 'sawtooth', 70);
  layerN(t, 260, 0.4, 0.16 * v, 'lowpass');
}
{
  let ht = 0;
  stepWorld.after(dt => {
    const g = moorNear();
    if ((ht -= dt) <= 0) {
      ht = 0.25;
      const d = g ? hyp(g.x - G.x, g.y - G.y) : 999;
      moorHum(!running || G.dead || !G.vol || d > 270 ? 0 : 0.3 * (1 - d / 270) ** 1.6);
    }
    if (!g) return;
    if (g.arc > 0) {
      g.arc -= dt;
      if ((g.re -= dt) <= 0) {
        g.re = 0.05;
        moorBolts(g);
      }
    } else if ((g.wait -= dt * (G.turn ? 2.6 : 1)) <= 0) {
      // more often while the river is turning: it is working for a living then
      g.wait = R(2.6, 7);
      g.arc = R(0.28, 0.46);
      g.re = 0;
      g.to = [RI(0, 2)];
      if (rnd() < 0.4) g.to.push((g.to[0] + 1) % 3);
      g.low = rnd() < 0.35;
      moorBolts(g);
      moorSnap(hyp(g.x - G.x, g.y - G.y));
    }
  });
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const p of FK) {
      const g = MOOR[p];
      if (!g || !vis(g.x, g.y, 90)) continue;
      const f = holdOf(p),
        C = moorHue(f),
        off = fallen(p) ? 0.45 : 1; // nobody is minding it
      Q.push([
        g.x + g.y + 14,
        7,
        () => {
          const back = MARM.filter(a => Math.cos(a) + Math.sin(a) < 0),
            fore = MARM.filter(a => Math.cos(a) + Math.sin(a) >= 0),
            lift = L => L.map(v => v * 1.12 + 0.04),
            L = lift(lit(g.x, g.y));
          still('mra' + p + f, g.x, g.y, 34, 66, 24, () => {
            const l = lift(lit(g.x, g.y));
            if (CAST.moora.im) {
              underIt(g.x, g.y, 30, 15);
              cast('moora', g.x, g.y, l);
              return moorSeam(g, C);
            }
            moorBase(g, l, C);
            for (const a of back) moorArm(g, a, l, C);
          });
          moorRing(g, C, 0, L);
          moorCrystal(g, C, off);
          moorRing(g, C, 1, L);
          if (g.arc > 0 && g.L.length) moorArc(g, C);
          still('mrb' + p + f, g.x, g.y, 34, 66, 24, () => {
            const l = lift(lit(g.x, g.y));
            if (CAST.moorb.im) return cast('moorb', g.x, g.y, l);
            for (const a of fore) moorArm(g, a, l, C);
          });
        },
        { x: g.x - 17, y: g.y - 17, w: 34, h: 34, z: 60 }
      ]);
    }
  });
  drawLights.after((vis, glows) => {
    if (G.in) return;
    for (const p of FK) {
      const g = MOOR[p];
      if (!g || !vis(g.x, g.y, 230)) continue;
      const v = moorHue(holdOf(p)).v,
        k =
          (0.42 + 0.05 * Math.sin(tick * 2.3 + g.ph) + (g.arc > 0 ? 0.5 * Math.abs(Math.sin(g.arc * 60)) : 0)) *
          (fallen(p) ? 0.4 : 1);
      g.poly ??= castPoly(g.x, g.y, 210);
      shine(g.poly, g.x, g.y, 210, v, k);
    }
  });
  offerActions.after(tryIt => {
    const g = moorNear();
    if (g && hyp(g.x - G.x, g.y - G.y) < 60) tryIt(g.x, g.y, { t: 'moor', l: 'Read the plate' }, -10);
  });
  const PLATE = [
      'MOORING. Holds the ground still. No snag forms inside the yard while the crystal hangs. Do not touch the crystal.',
      'Somebody has scratched under the plate: "Eleven years of river in there. It wants to go home."',
      'A card is wired to the foot of it. The same reading, twice a day, in nine different hands. Nobody has ever written down what it means.'
    ],
    u0 = doUse;
  let pn = 0;
  doUse = () => {
    if (interact()?.t !== 'moor') return u0();
    note(PLATE[pn++ % PLATE.length], 7);
  };
}
