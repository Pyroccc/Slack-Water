// Slack Water: how badly it is going, seen from inside. Blood runs down the glass while you bleed, closes in from the edges as you fail, and your own pulse gets loud.
const GV_ = { s: 0, w: 0, b: 0, hit: 0, t: 0, beat: 0, bt: 0, n: 0, drips: [], wet: null, lay: null, made: 0 };
const lifeOf = () =>
  Math.min(
    ...['head', 'torso'].map(k => {
      const L = G.limb[k];
      return clamp(L.w > 0 ? 0.5 + (0.5 * L.w) / LMAX(k) : (0.5 * L.hp) / LMAX(k), 0, 1);
    })
  ); // 1 whole, .5 the grey is gone, 0 dead
// What starts the heartbeat, and the dark edges that go with it: a head or torso that is injured and low, or food, water or rest about to run out.
// A sound part never does, however little is left of it, and nor do arms and legs.
const PULSE = { part: 0.4, full: 0.1, need: 15, least: 0.35, needMost: 0.55 }; // shares of an injured part; percent of a need; how hard it beats, 0 to 1
const woundPulse = () =>
    Math.max(
      ...['head', 'torso'].map(k => {
        const f = G.limb[k].hp / LMAX(k);
        if (isWhite(k) || f >= PULSE.part) return 0;
        return PULSE.least + (1 - PULSE.least) * clamp((PULSE.part - f) / (PULSE.part - PULSE.full), 0, 1);
      })
    ),
  needPulse = () => {
    const n = Math.min(G.food, G.water, G.rest);
    return n > PULSE.need ? 0 : PULSE.least + (PULSE.needMost - PULSE.least) * clamp(1 - n / PULSE.need, 0, 1);
  };
function goreLayers() {
  // three frames of blood, each thicker than the last, painted once in small slices while nothing else is going on
  if (GV_.made) return;
  GV_.made = 1;
  const W_ = 480,
    H_ = 270,
    val = new Float32Array(W_ * H_),
    sd = seeded(515),
    G1 = new Float32Array(65 * 65).map(() => sd()),
    nz = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = x - i,
        v = y - j,
        a = u * u * (3 - 2 * u),
        b = v * v * (3 - 2 * v),
        q = (p, r) => G1[(p & 63) + (r & 63) * 65];
      return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
    };
  let y = 0;
  const field = () => {
    const t0 = performance.now();
    while (y < H_ && performance.now() - t0 < 7) {
      for (let x = 0; x < W_; x++) {
        const u = (x / W_) * 2 - 1,
          v = (y / H_) * 2 - 1,
          ex = Math.max(Math.abs(u) ** 2.1, Math.abs(v) ** 2.5 * (v < 0 ? 1.03 : 0.88)),
          px = x / 30,
          py = y / 30;
        let f =
          nz(px * 1.1, py * 1.1) * 0.5 +
          nz(px * 2.4 + 9, py * 2.1) * 0.27 +
          nz(px * 5.3, py * 4.6 + 5) * 0.15 +
          nz(px * 12, py * 11) * 0.08;
        const run = nz(px * 3.6 + 20, py * 0.32) ** 2 * (v < 0.35 ? 0.34 : 0.12);
        val[y * W_ + x] = ex * 0.86 + (f - 0.5) * 0.72 + run * Math.min(1, Math.max(0, 1.1 - Math.abs(v + 0.55)));
      }
      y++;
    }
    if (y < H_) return setTimeout(field, 20);
    y = 0;
    lays.push(mk());
    setTimeout(paint_, 20);
  };
  const lays = [],
    mk = () => {
      const c = document.createElement('canvas');
      c.width = W_;
      c.height = H_;
      const g = c.getContext('2d');
      return { c, g, d: g.createImageData(W_, H_) };
    },
    TH = [1, 0.79, 0.57];
  const paint_ = () => {
    const L = lays.at(-1),
      th = TH[lays.length - 1],
      D = L.d.data,
      t0 = performance.now();
    while (y < H_ && performance.now() - t0 < 7) {
      for (let x = 0; x < W_; x++) {
        const i = y * W_ + x,
          h = val[i] - th,
          k = i * 4;
        if (h <= -0.05) {
          D[k + 3] = 0;
          continue;
        }
        const e = clamp((h + 0.05) / 0.06, 0, 1),
          th_ = clamp(h / 0.34, 0, 1),
          dx = (val[y * W_ + Math.min(W_ - 1, x + 1)] - val[y * W_ + Math.max(0, x - 1)]) * 9,
          dy = (val[Math.min(H_ - 1, y + 1) * W_ + x] - val[Math.max(0, y - 1) * W_ + x]) * 9,
          sp = Math.max(0, (dx * 0.45 + dy * 0.8) / Math.sqrt(1 + dx * dx + dy * dy)) ** 5 * (1 - th_ * 0.6),
          rim = Math.max(0, 1 - Math.abs(h) / 0.035);
        D[k] = Math.min(255, 128 - th_ * 82 - rim * 34 + sp * 190);
        D[k + 1] = Math.min(255, 9 - th_ * 5 + sp * 120);
        D[k + 2] = Math.min(255, 7 - th_ * 4 + sp * 112);
        D[k + 3] = 255 * e * (0.55 + 0.4 * th_);
      }
      y++;
    }
    if (y < H_) return setTimeout(paint_, 20);
    L.g.putImageData(L.d, 0, 0);
    if (lays.length < 3) {
      y = 0;
      lays.push(mk());
      return setTimeout(paint_, 30);
    }
    GV_.lay = lays.map(l => l.c);
  };
  setTimeout(field, 30);
}
const newDrip = (x, y, big = 1) => {
  if (GV_.drips.length > [14, 26, 40][LV]) return;
  GV_.drips.push({
    x,
    y,
    r: R(1.6, 4.2) * big,
    v: R(20, 60),
    hold: R(0, 0.5),
    life: R(2.4, 5.5),
    wob: R(0, 6),
    len: R(0.18, 0.75)
  });
};
{
  stepWorld.after(dt => {
    if (!G || (SCH_() && !G.limb)) return;
    const wound = woundPulse(),
      want = Math.max(wound, needPulse()),
      V = GV_,
      ease = (v, to) => v + (to - v) * Math.min(1, dt * (to > v ? 5 : 1.2));
    V.s = ease(V.s, want);
    V.w = ease(V.w, wound); // blood on the glass is for wounds, not for thirst
    V.b = clamp((G.bleed || 0) / 4, 0, 1);
    V.hit = Math.max(0, V.hit - dt * 0.7);
    V.bt = Math.max(0, V.bt - dt * 3.4);
    if ((V.w > 0.02 || V.b > 0 || V.hit > 0) && !V.made) goreLayers();
    if (want > 0 && V.s > 0.16 && !G.dead) {
      V.beat -= dt;
      if (V.beat <= 0) {
        V.beat = 60 / (58 + V.s * 74);
        V.bt = 1;
        eventBus.emit('audio:event', { name: 'player:heartbeat', severity: V.s });
        if (V.s > 0.6) padBuzz(22);
      }
    } else V.beat = 0;
    if (V.b > 0 && (V.n -= dt * (1.2 + V.b * 5.5)) < 0) {
      V.n = 1;
      const e = rnd();
      newDrip(
        e < 0.72 ? rnd() : rnd() < 0.5 ? R(0, 0.1) : R(0.9, 1),
        e < 0.72 ? R(-0.02, 0.05) : R(0.05, 0.5),
        0.75 + V.b * 0.7
      );
    }
    for (const d of V.drips) {
      d.life -= dt;
      if (d.hold > 0) {
        d.hold -= dt;
        continue;
      }
      if (rnd() < dt * 1.7) d.hold = R(0.08, 0.5);
      d.v = clamp(d.v + R(-90, 100) * dt, 14, 130);
      d.y += (((d.v * d.r) / 3) * dt) / 620;
      d.wob += dt * 2;
      d.x += Math.sin(d.wob) * dt * 0.0035;
      d.r *= 1 - dt * 0.11;
    }
    V.drips = V.drips.filter(d => d.life > 0 && d.y < 1.05 && d.r > 0.7);
  });
}
{
  const h0 = hurtMe;
  hurtMe = (d, l, p, w) => {
    const a = G.dead ? 0 : lifeOf(),
      b0 = G.bleed;
    h0(d, l, p, w);
    if (G.dead) return;
    const q = (a - lifeOf()) * 3 + (d > 6 ? 0.25 : 0) + (G.bleed > b0 ? 0.2 : 0);
    if (q > 0.02) {
      GV_.hit = Math.min(1, GV_.hit + q);
      if (SET.blood ?? 1)
        for (let i = 0; i < 2 + q * 7; i++) newDrip(rnd() < 0.5 ? R(0, 0.24) : R(0.76, 1), R(0, 0.45), 1 + q * 0.5);
    }
  };
  startWorld.after(() => {
    Object.assign(GV_, { s: 0, w: 0, beat: 0, b: 0, hit: 0, bt: 0, drips: [] });
    GV_.wet = null;
  });
}
function goreDraw() {
  const V = GV_;
  if (!G || G.dead || (!(SET.blood ?? 1) && V.s < 0.02)) return;
  const s = V.s,
    beat = calm ? 0.4 : V.bt ** 1.6,
    a = Math.max(s, V.hit * 0.7, V.b * 0.42),
    blood = Math.max(V.w, V.hit * 0.7, V.b * 0.42);
  if (a > 0.01) {
    // the edges close in
    const r = Math.hypot(vw, vh) / 2,
      k = 1 - s * 0.3 - beat * s * 0.06,
      g = X.createRadialGradient(vw / 2, vh / 2, r * (0.52 * k), vw / 2, vh / 2, r * 1.02);
    g.addColorStop(0, 'rgba(40,2,2,0)');
    g.addColorStop(0.6, `rgba(52,3,2,${(0.2 * a + 0.16 * s * beat).toFixed(3)})`);
    g.addColorStop(1, `rgba(22,1,1,${Math.min(0.94, 0.62 * a + 0.3 * s * beat).toFixed(3)})`);
    X.fillStyle = g;
    X.fillRect(0, 0, vw, vh);
    if (s > 0.55) {
      X.fillStyle = `rgba(6,2,2,${((s - 0.55) * 0.42).toFixed(3)})`;
      X.fillRect(0, 0, vw, vh);
    }
  }
  if ((SET.blood ?? 1) && V.lay && blood > 0.03) {
    X.imageSmoothingEnabled = true;
    const z = 1 + (calm ? 0 : beat * 0.012 * s),
      w = vw * z,
      h = vh * z;
    for (let i = 0; i < 3; i++) {
      const o = clamp(blood * 3.3 - i * 0.95, 0, 1) * (0.78 + 0.22 * beat * s);
      if (o < 0.02) continue;
      X.globalAlpha = o;
      X.drawImage(V.lay[i], (vw - w) / 2, (vh - h) / 2, w, h);
    }
    X.globalAlpha = 1;
  }
  if (!(SET.blood ?? 1)) return;
  const D = V.drips;
  if (!D.length && !V.wet) return;
  if (!V.wet) {
    V.wet = document.createElement('canvas');
    V.wet.width = 480;
    V.wet.height = Math.max(120, Math.round((480 * vh) / vw));
    V.wn = 0;
    V.wt = tick;
  }
  const c = V.wet,
    g = c.getContext('2d'),
    W_ = c.width,
    H_ = c.height,
    dt = clamp(tick - V.wt, 0, 0.1);
  V.wt = tick;
  const K = W_ / 640;
  V.fd = (V.fd || 0) + dt;
  if (V.fd > 0.12) {
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = `rgba(0,0,0,${Math.min(0.2, V.fd * 0.34)})`;
    g.fillRect(0, 0, W_, H_);
    g.globalCompositeOperation = 'source-over';
    V.fd = 0;
  }
  for (const d of D) {
    const x = d.x * W_,
      y = d.y * H_;
    g.lineCap = 'round';
    if (d.px !== undefined) {
      g.strokeStyle = 'rgba(74,5,4,.82)';
      g.lineWidth = d.r * K * 1.5;
      g.beginPath();
      g.moveTo(d.px, d.py);
      g.lineTo(x, y);
      g.stroke();
      g.strokeStyle = 'rgba(128,14,10,.5)';
      g.lineWidth = d.r * K * 0.5;
      g.beginPath();
      g.moveTo(d.px - d.r * K * 0.3, d.py);
      g.lineTo(x - d.r * K * 0.3, y);
      g.stroke();
    } else {
      g.fillStyle = 'rgba(88,7,5,.85)';
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const q = (i / 9) * 6.283,
          r = d.r * K * R(1.2, 2.9);
        g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.9);
      }
      g.fill();
    }
    d.px = x;
    d.py = y;
  }
  X.globalAlpha = 0.92;
  X.drawImage(c, 0, 0, vw, vh);
  X.globalAlpha = 1;
  const S_ = vw / 640;
  for (const d of D) {
    const x = d.x * vw,
      y = d.y * vh,
      r = d.r * S_ * 1.12;
    X.fillStyle = '#5a0605';
    X.beginPath();
    X.ellipse(x, y, r, r * 1.45, 0, 0, 7);
    X.fill();
    X.fillStyle = '#8f140e';
    X.beginPath();
    X.ellipse(x - r * 0.2, y - r * 0.1, r * 0.55, r * 0.95, 0, 0, 7);
    X.fill();
    X.fillStyle = 'rgba(255,214,200,.62)';
    X.beginPath();
    X.ellipse(x - r * 0.34, y - r * 0.45, r * 0.17, r * 0.3, 0.3, 0, 7);
    X.fill();
  }
  if (!D.length) {
    V.wn += dt;
    if (V.wn > 9) V.wet = null;
  } else V.wn = 0;
}
