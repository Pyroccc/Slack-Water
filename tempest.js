// Slack Water: what the Turn does to the sky and to whatever you are hiding in. Lightning comes down in the streets around
// you, the thunder is on top of it, and the walls take the strain and say so.
let STRK = [],
  tmpT = 3,
  crkT = 1,
  CRKB = [],
  skyFlash = 0,
  whiteAt = 0,
  underRoof = 0; // 1 with a roof over you, easing as you cross the door: indoors the storm takes less of the light
// a strike this close lights the whole screen; further off it only lights the street. Never two white-outs close together
const WHITE = { near: 0.75, gap: 4, out: 0.78, ins: 0.42, fade: 1.9 };
const insNow = () => !!G.in || sheltered(G.x, G.y);
/* ---------- walls ---------- */
function creakBuf() {
  // timber under load sticks and slips: a run of small shocks, quickening and slowing, heard through the wood itself
  const sr = AC.sampleRate,
    len = R(0.9, 2.3),
    n = Math.floor(len * sr),
    B = AC.createBuffer(1, n, sr),
    d = B.getChannelData(0),
    res = [
      [R(95, 150), 0.9975, 1],
      [R(210, 300), 0.997, 0.7],
      [R(360, 500), 0.996, 0.34]
    ].map(([f, r, a]) => ({ c: 2 * r * Math.cos((6.2832 * f) / sr), r: r * r, a, y1: 0, y2: 0 })),
    r0 = R(16, 30),
    r1 = R(26, 62),
    r2 = R(9, 20);
  let next = 0,
    hit = 0,
    pk = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (i >= next) {
      const f = u < 0.55 ? r0 + (r1 - r0) * (u / 0.55) : r1 + (r2 - r1) * ((u - 0.55) / 0.45);
      next = i + (sr / f) * R(0.78, 1.24);
      hit = R(0.35, 1);
    }
    let o = 0;
    for (const q of res) {
      const y = hit * q.a + q.c * q.y1 - q.r * q.y2;
      q.y2 = q.y1;
      q.y1 = y;
      o += y * q.a;
    }
    hit *= 0.55;
    d[i] = o * Math.sin(Math.min(1, u * 5) * 1.5708) * Math.min(1, (1 - u) * 3.2);
    pk = Math.max(pk, Math.abs(d[i]));
  }
  for (let i = 0; i < n; i++) d[i] /= pk || 1;
  return B;
}
function creak(v = 1) {
  if (AC?.state !== 'running' || !G.vol) return;
  if (CRKB.length < 6) CRKB.push(creakBuf()); // one new one each time, until there are enough to choose from
  const T = AC.currentTime + 0.01,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain(),
    p = AC.createStereoPanner?.();
  s.buffer = rnd() < 0.4 ? CRKB.at(-1) : pick(CRKB);
  s.playbackRate.value = R(0.72, 1.12);
  f.type = 'lowpass';
  f.frequency.value = insNow() ? 1500 : 620;
  g.gain.value = 0.5 * v;
  s.connect(f);
  f.connect(g);
  if (p) {
    p.pan.value = R(-0.95, 0.95);
    g.connect(p);
    p.connect(busTo('amb'));
  } else g.connect(busTo('amb'));
  s.start(T);
}
function groan(v = 1) {
  // the whole frame leaning
  if (AC?.state !== 'running' || !G.vol) return;
  const T = AC.currentTime + 0.02,
    d = R(2.4, 4),
    o = AC.createOscillator(),
    f = AC.createBiquadFilter(),
    g = AC.createGain(),
    a = R(44, 58);
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(a, T);
  o.frequency.linearRampToValueAtTime(a * R(1.16, 1.4), T + d * 0.45);
  o.frequency.linearRampToValueAtTime(a * 0.8, T + d);
  f.type = 'lowpass';
  f.frequency.value = 210;
  f.Q.value = 3;
  g.gain.setValueAtTime(0, T);
  g.gain.linearRampToValueAtTime(0.2 * v, T + d * 0.4);
  g.gain.linearRampToValueAtTime(0, T + d);
  o.connect(f);
  f.connect(g);
  g.connect(busTo('amb'));
  o.start(T);
  o.stop(T + d + 0.05);
}
function dustFall(n) {
  // plaster and grit shaken off the ceiling
  for (let i = 0; i < n; i++)
    fx.push({
      t: 'p',
      x: G.x + R(-130, 130),
      y: G.y + R(-130, 130),
      z: R(52, 72),
      vx: R(-5, 5),
      vy: R(-5, 5),
      vz: 0,
      c: pick(['#b8ac98', '#8d8170', '#d2c8b4']),
      l: R(0.5, 1.1),
      s: R(0.8, 2)
    });
}
/* ---------- sky ---------- */
function skyTear(t, v, ins) {
  // the crack itself: air ripped open close by, then the floor drops out
  if (AC?.state !== 'running' || !G.vol) return;
  const T = AC.currentTime + t,
    k = v * (ins ? 0.5 : 1);
  for (let i = 0; i < (ins ? 5 : 13); i++)
    layerN(
      T + i * R(0.012, 0.034),
      ins ? R(240, 620) : R(700, 2700) * (1 - i * 0.045),
      R(0.05, 0.13),
      0.62 * k * (1 - i * 0.05),
      'bandpass',
      0.6
    );
  layerN(T + 0.02, ins ? 260 : 520, 0.9, 0.7 * k, 'lowpass');
  layerT(T + 0.03, 74, 1.5, 0.72 * v, 'sine', 25);
  layerT(T + 0.34, 47, 2.3, 0.46 * v, 'sine', 21);
}
function strikeAt(x, y, z = 0) {
  // a path from the cloud to the ground, bent at every scale, with branches that never arrive
  const zig = (a, b, w) => {
      let P = [a, b];
      for (let s = w; s > 2.6; s *= 0.57) {
        const q = [P[0]];
        for (let i = 1; i < P.length; i++)
          q.push([(P[i - 1][0] + P[i][0]) / 2 + R(-s, s), (P[i - 1][1] + P[i][1]) / 2 + R(-s, s) * 0.3], P[i]);
        P = q;
      }
      return P;
    },
    top = [R(-120, 120), -(vh / zoom + 260)],
    M = zig(top, [0, 0], 58),
    L = [[M, 1]];
  for (let i = [3, 6, 9][LV]; i--;) {
    const a = M[Math.floor(M.length * R(0.2, 0.86))],
      l = R(70, 210),
      s = rnd() < 0.5 ? -1 : 1;
    L.push([zig(a, [a[0] + s * l * R(0.5, 1), a[1] + l * R(0.4, 0.9)], 24), R(0.3, 0.55)]);
  }
  STRK.push({ x, y, z, L, t: 0 });
  const o = here(),
    d = hyp(x - o.x, y - o.y),
    ins = insNow(),
    near = clamp(1.12 - d / 900, 0.35, 1),
    wait = clamp((d - 120) / 1500, 0.02, 0.6);
  // two flashes, well apart: hard on the nerves, not on the eyes
  if (SET.flash) flashQ.push([tick, 0.5 + near * 0.46], [tick + 0.36, 0.26 + near * 0.22]);
  flashQ.sort((a, b) => a[0] - b[0]);
  if (SET.flash && near > WHITE.near && tick > whiteAt) {
    skyFlash = near * (ins ? WHITE.ins : WHITE.out);
    whiteAt = tick + WHITE.gap;
  }
  skyTear(wait, near, ins);
  thunder(near, wait);
  setTimeout(() => {
    if (!running || G.dead) return;
    shake = Math.max(shake, 3 + near * 6);
    padBuzz(20 + near * 50);
    if (near > 0.6) buzz([18, 30, 44]);
    if (ins) {
      creak(0.9);
      dustFall([5, 10, 16][LV]);
      for (let i = 0; AC && i < 4; i++)
        layerT(AC.currentTime + 0.05 + i * R(0.05, 0.11), R(80, 120), 0.09, 0.3, 'sine', 52);
    }
  }, wait * 1000);
  if (!z) {
    decal(x, y, R(17, 25), '#0b0a0c', R(0, 6), 0.8);
    for (let i = 0; i < [8, 16, 26][LV]; i++)
      fx.push({
        t: 'p',
        x,
        y,
        z: 3,
        vx: R(-150, 150),
        vy: R(-150, 150),
        vz: R(60, 210),
        c: pick(['#d8fff6', '#8fe8dc', '#ffe2a8']),
        l: R(0.25, 0.8),
        s: R(1, 2.4)
      });
    for (let i = 0; i < 3; i++) fx.push({ t: 'sm', x: x + R(-8, 8), y: y + R(-8, 8), z: 6, l: R(0.8, 1.4) });
  }
}
function skyPick() {
  // the street, or a roof, close enough to flinch at and never where you are standing
  for (let i = 0; i < 24; i++) {
    const a = rnd() * 6.283,
      d = R(150, 520),
      x = here().x + Math.cos(a) * d,
      y = here().y + Math.sin(a) * d;
    if (x < 20 || y < 20 || x > W - 20 || y > H - 20) continue;
    const h = inBld(blockAt(x, y), x, y);
    if (h) return (h.fa ?? 1) > 0.9 ? [x, y, h.z] : null;
    if (!blockedAt(x, y)) return [x, y, 0];
  }
  return null;
}
stepWorld.after(dt => {
  for (const s of STRK) s.t += dt;
  underRoof += clamp((insNow() ? 1 : 0) - underRoof, -dt * 3, dt * 3);
  skyFlash = Math.max(0, skyFlash - dt * WHITE.fade);
  if (whiteAt > tick + WHITE.gap) whiteAt = 0; // the clock started again with a new game
  if (STRK.length && STRK[0].t > 0.62) STRK = STRK.filter(s => s.t < 0.62);
  if (!running || G.dead || !G.turn) {
    tmpT = 2.5;
    return;
  }
  const two = G.turn === 2,
    force = turnForce(),
    ins = insNow();
  if ((tmpT -= dt) <= 0) {
    // before it: far off, then nearer. During it: on top of you, more often the harder it blows
    if (two && rnd() > 0.25 + 0.75 * force) {
      thunder(R(0.45, 0.75));
      tmpT = R(2.5, 5);
    } else if (two) {
      const p = skyPick();
      if (p) strikeAt(...p);
      tmpT = p ? R(1.3, 3.1) * (2.4 - 1.4 * force) : 0.2;
    } else {
      const near = clamp(1 - G.nextTurn / 60, 0.1, 0.8);
      thunder(near * R(0.7, 1));
      tmpT = R(3.5, 7) * (1.3 - near * 0.6);
    }
  }
  if ((crkT -= dt) <= 0) {
    const wall = ins || solids_(G.x, G.y);
    crkT = two ? R(0.8, 2.1) * (2 - force) : R(2.2, 4.6);
    if (wall) {
      creak((ins ? 0.95 : 0.4) * (two ? 0.62 + 0.38 * force : 0.62) * R(0.6, 1));
      if (rnd() < 0.2 + 0.2 * force) groan(ins ? 1 : 0.45);
      if (ins && two && rnd() < 0.5 * force) dustFall(LV + 2);
    }
  }
});
const solids_ = (x, y) => {
  // is there a building close enough to hear?
  for (const [i, j] of [
    [95, 0],
    [-95, 0],
    [0, 95],
    [0, -95]
  ])
    if (blockedAt(x + i, y + j)) return true;
  return false;
};
drawExtras.after((Q, vis) => {
  if (G.in) return;
  for (const s of STRK) if (vis(s.x, s.y, 400)) Q.push([8e6, 7, () => strikeDraw(s)]);
});
function strikeDraw(s) {
  // it lands, dies, comes down the same path once more, and is gone
  const t = s.t,
    a = t < 0.09 ? 1 : t < 0.2 ? 0.18 : t < 0.3 ? 0.8 : clamp(1 - (t - 0.3) / 0.3, 0, 1) * 0.6;
  if (a < 0.02) return;
  const p = iso(s.x, s.y, s.z);
  X.save();
  X.translate(p[0], p[1]);
  X.globalCompositeOperation = 'lighter';
  X.lineJoin = X.lineCap = 'round';
  for (const [w, c, k] of LV
    ? [
        [19, '#1f6f78', 0.36],
        [7.5, '#4fc2bd', 0.55],
        [2.9, '#f2fffb', 1]
      ]
    : [
        [8, '#2f8f92', 0.45],
        [2, '#f2fffb', 1]
      ])
    for (const [P, b] of s.L) {
      X.globalAlpha = a * k * (b < 1 ? b * 1.2 : 1);
      X.strokeStyle = c;
      X.lineWidth = w * (b < 1 ? 0.5 : 1);
      X.beginPath();
      P.forEach((q, i) => (i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])));
      X.stroke();
    }
  X.globalAlpha = 1;
  shineAt(0, 0, 120, '#bffcf2', a * 0.8);
  X.restore();
}
drawLights.after(vis => {
  for (const s of STRK)
    if (!G.in && vis(s.x, s.y, 420)) shine(null, s.x, s.y, 460, [170, 255, 240], clamp(0.95 - s.t * 2.4, 0, 1));
});
