// Slack Water: hitting something with a gun. Wind up, drive the butt through it, and feel it land.
let smackN = 0;
FOLEY.heave = (t, v) => {
  sweep(t, 260, 900, 0.1, 0.7 * v, 0.8);
  sweep(t + 0.09, 900, 180, 0.14, 0.5 * v, 0.8);
}; // a heavy thing through air
FOLEY.smack = (t, v) => {
  layerT(t, 120, 0.17, 1 * v, 'triangle', 38);
  layerN(t, 520, 0.09, 1 * v, 'lowpass');
  layerN(t + 0.004, 1900, 0.03, 0.75 * v, 'bandpass', 1.1);
  layerT(t + 0.006, 340, 0.06, 0.4 * v, 'triangle', 180);
  for (let i = 0; i < 3; i++) layerN(t + 0.016 + i * 0.013, 2900 - i * 600, 0.012, 0.4 * v, 'bandpass', 3);
  strike(t + 0.02, R(620, 720), 0.16, 0.07 * v, [1, 2.4, 4.1]);
  layerN(t + 0.1, 300, 0.16, 0.3 * v, 'lowpass');
}; // wood and steel on bone, then the rattle
const eo = u => 1 - (1 - u) ** 3,
  mixK = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// yaw, pitch, forward, right, up, lean, step, twist
const SWING = {
  long: [
    [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [-0.75, 0.5, -9, 5, 6, -2.5, -4, 0.5],
      [-2.95, -0.12, 5, -1, -4, 7, 13, -0.42],
      [-3.35, -0.2, 3, -5, -6, 6, 11, -0.6]
    ],
    [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [-0.15, 1.35, -9, 1, 13, -3.5, -4, 0.12],
      [-0.1, 3.05, 5, -2, -3, 8, 13, -0.1],
      [-0.05, 3.55, 3, -2, -11, 7.5, 11, -0.12]
    ]
  ],
  short: [
    [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0.9, 1.05, -12, 9, 13, -2.5, -4, 0.5],
      [-0.5, -0.55, 5, -3, -3, 7, 13, -0.45],
      [-1.1, -0.95, 1, -9, -11, 6, 11, -0.65]
    ],
    [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0.1, 1.5, -12, 2, 16, -3, -4, 0.1],
      [0, -0.45, 6, -2, -1, 8, 13, -0.1],
      [0, -1, 3, -3, -12, 7, 11, -0.15]
    ]
  ]
};
function smackPose(t = mel?.t) {
  const m = mel;
  if (!m || m.kind !== 'bash' || !GUNS[m.gk]) return null;
  const K_ = SWING[GUNS[m.gk].kg < 1.2 ? 'short' : 'long'][m.v || 0],
    u = clamp(t / m.T, 0, 1);
  let q;
  if (u < 0.27) q = mixK(K_[0], K_[1], eo(u / 0.27));
  else if (u < 0.42) q = mixK(K_[1], K_[2], ((u - 0.27) / 0.15) ** 1.7);
  else if (u < 0.6) q = mixK(K_[2], K_[3], eo((u - 0.42) / 0.18));
  else {
    const e = (u - 0.6) / 0.4,
      s = e * e * (3 - 2 * e);
    q = mixK(K_[3], K_[0], s);
  }
  return { y: q[0], p: q[1], f: q[2], r: q[3], u: q[4], l: q[5], go: q[6], tw: q[7] };
}
// where a point on a held gun goes in a pose
const swung = (B, f, r, u) => {
  const a = f - 13,
    b = r - 3,
    c = u - 41,
    x = a * Math.cos(B.p) - c * Math.sin(B.p),
    z = a * Math.sin(B.p) + c * Math.cos(B.p);
  return [
    13 + B.f + x * Math.cos(B.y) - b * Math.sin(B.y),
    3 + B.r + x * Math.sin(B.y) + b * Math.cos(B.y),
    41 + B.u + z
  ];
};
// a knife or a fist: drawn back a little, whipped across, and let settle. u is how far through it is
const slashAt = u => {
  if (u < 0.22) return 1.5 + 0.2 * eo(u / 0.22);
  const k = clamp((u - 0.22) / 0.4, 0, 1);
  return 1.7 - 3.2 * k * k * (3 - 2 * k) - 0.15 * clamp((u - 0.62) / 0.38, 0, 1);
};
/* ---------- what moves fast smears ----------
   Each strand follows one point of the weapon or the arm back along the way it really came, so the smear is as long as
   the thing is quick, and there is none when it is still. SMEAR.t is how far back it reaches, in seconds. lo and hi are
   the speeds, in world pixels a second, where it starts to show and where it is at its strongest. haze is the soft
   smear between the strands, as a share of their strength. */
const SMEAR = { t: 0.1, n: 22, lo: 180, hi: 720, haze: 0.2 };
// from, to along the thing, how many strands, color, strength
const STRANDS = {
  long: len => [[-8, 15 + len, 20, '#bdb5a9', 0.55]],
  short: len => [
    [-1, len, 9, '#bdb5a9', 0.65],
    [-9, -2, 5, '#94826f', 0.5]
  ],
  knife: () => [
    [1, 13, 10, '#ccd1d1', 0.65],
    [-8, 0, 5, '#94826f', 0.5]
  ],
  fist: () => [[-9, 2, 12, '#b39c86', 0.8]]
};
function swingBlur(x, y, L) {
  const m = mel,
    g = m.kind === 'bash' ? GUNS[m.gk] : null,
    sort = g ? (g.kg < 1.2 ? 'short' : 'long') : m.kind;
  if (!STRANDS[sort] || (m.kind === 'bash' && !g)) return null;
  const exo = SUITLOOK[G.suit?.k]?.exo,
    fem = lookFor({ me: 1, f: G.f, seed: 3 }).fem,
    mv = clamp(dash ? 1.6 : moving / 110, 0, 1),
    cr = dash ? 0.45 : Math.max(crouch, POSE.d),
    H = 27 + Math.abs(Math.cos((G.step || 0) / 12)) * 1.6 * mv - cr * 12,
    n = SMEAR.n,
    // the thing as it was at a moment: a point on it in, the same point in the world out
    was = t => {
      const B = g && smackPose(t),
        ang = g ? smackAng(t) + B.tw : G.ang,
        go = g ? smackGo(B.go) : 0,
        c = Math.cos(ang),
        s = Math.sin(ang),
        Q = build(
          (f, r, u) => [x + Math.cos(m.a) * go + c * f - s * r, y + Math.sin(m.a) * go + s * f + c * r, u],
          exo,
          fem
        );
      if (g) {
        const f0 = sort === 'short' ? 14 : 5,
          hunch = 1.9 + mv * 2.6 + cr * 2.5 + B.l;
        return d => {
          const q = swung(B, f0 + d, 3, 41);
          return Q(q[0] + hunch * 0.6, q[1], q[2] + H - 27 + cr * 3);
        };
      }
      const a = slashAt(clamp(t / m.T, 0, 1)),
        f = 9 + Math.cos(a) * 15,
        r = Math.sin(a) * 17,
        // the blade leads the hand; the arm runs back to the shoulder
        k = Math.hypot(f, r - 9);
      return d =>
        d > 0
          ? Q(f + Math.cos(a - 0.5) * d, r + Math.sin(a - 0.5) * d, H + 12 + Math.cos(a) * 3)
          : Q(f + (f / k) * d, r + ((r - 9) / k) * d, H + 12 + Math.cos(a) * 3);
    },
    T = Array.from({ length: n + 1 }, (_, i) => Math.max(0, m.t - (SMEAR.t * i) / n)),
    W = T.map(was),
    fade = clamp((1 - m.t / m.T) / 0.15, 0, 1),
    S_ = []; // front, width, strength, color, from, to
  for (const [d0, d1, many, col, str] of STRANDS[sort](g ? g.len * 1.15 : 0)) {
    const c = tint(col, L),
      num = LV ? many : Math.ceil(many / 2);
    for (let i = 0; i < num; i++) {
      // uneven, but the same for the whole swing, or it would flicker
      const h = k => {
          const v = Math.sin((i + 1) * 12.9898 + smackN * 4.1 + k * 78.233 + d0) * 43758.5453;
          return v - Math.floor(v);
        },
        d = d0 + ((i + 0.15 + h(1) * 0.7) / num) * (d1 - d0),
        reach = 0.5 + h(2) * 0.5,
        wide = 0.45 + h(3) * 0.75,
        P_ = W.map(w => w(d));
      for (let j = 0; j < n; j++) {
        const k = 1 - j / (n * reach);
        if (k <= 0 || T[j] === T[j + 1]) break;
        const a = P_[j],
          b = P_[j + 1],
          v = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (T[j] - T[j + 1]),
          al = clamp((v - SMEAR.lo) / (SMEAR.hi - SMEAR.lo), 0, 1) * k * str * (0.45 + h(4) * 0.55) * fade;
        if (al > 0.015) S_.push([a[0] + a[1] > x + y ? 1 : 0, wide * (0.4 + 0.6 * k), al, c, iso(...a), iso(...b)]);
      }
    }
  }
  return front => {
    if (!S_.length) return;
    X.save();
    X.lineCap = 'butt';
    for (const [f, w, al, c, a, b] of S_)
      if (f === front) {
        X.globalAlpha = al;
        X.strokeStyle = c;
        X.lineWidth = w;
        X.beginPath();
        X.moveTo(a[0], a[1]);
        X.lineTo(b[0], b[1]);
        X.stroke();
        X.globalAlpha = al * SMEAR.haze;
        X.lineWidth = w * 4;
        X.stroke();
      }
    X.restore();
  };
}
function smackHit(e, a) {
  foley('smack', 1);
  const c = Math.cos(a),
    s = Math.sin(a),
    x = e.x - c * e.r * 0.7,
    y = e.y - s * e.r * 0.7,
    z = e.man ? 42 : 24;
  e.fl = 1;
  fx.push({ t: 'hit', x, y, z, a, l: 0.16 });
  for (let i = 0; i < 16; i++) {
    const q = a + R(-0.9, 0.9),
      v = R(60, 260);
    fx.push({
      t: 'p',
      x,
      y,
      z: z + R(-6, 6),
      vx: Math.cos(q) * v,
      vy: Math.sin(q) * v,
      vz: R(-10, 130),
      c:
        i % 3
          ? SET.blood && !e.dry
            ? e.man || !BEASTS[e.k]
              ? '#7a1712'
              : blend(HUE(e), '#8a4a3a', 0.3)
            : '#8d7f6c'
          : '#cfc3ac',
      s: R(1.6, 4),
      l: R(0.2, 0.5)
    });
  }
  for (let i = 0; i < 5; i++)
    fx.push({
      t: 'sm',
      x: e.x - c * 4 + R(-8, 8),
      y: e.y - s * 4 + R(-8, 8),
      z: 4,
      vx: c * R(20, 70),
      vy: s * R(20, 70),
      l: R(0.4, 0.8)
    }); // feet dragged through the dust
  {
    const k = e.k === 'mule' ? 6 : 20;
    shove(e, c * k, s * k);
  }
}
{
  drawAir.after(() => {
    for (const f of fx)
      if (f.t === 'hit') {
        const p = iso(f.x, f.y, f.z),
          u = 1 - f.l / 0.16;
        X.save();
        X.globalAlpha = (1 - u) * 0.95;
        X.strokeStyle = '#fff3da';
        X.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const q = (i / 9) * 6.283 + f.a,
            r0 = 5 + u * 13,
            r1 = r0 + (i % 2 ? 6 : 12) * (1 - u * 0.6);
          X.lineWidth = i % 2 ? 1.2 : 2.2;
          X.beginPath();
          X.moveTo(p[0] + Math.cos(q) * r0, p[1] + Math.sin(q) * r0 * 0.75);
          X.lineTo(p[0] + Math.cos(q) * r1, p[1] + Math.sin(q) * r1 * 0.75);
          X.stroke();
        }
        X.globalAlpha *= 0.6;
        X.fillStyle = '#ffe9c0';
        X.beginPath();
        X.arc(p[0], p[1], 9 * (1 - u), 0, 7);
        X.fill();
        X.restore();
      }
  });
}
