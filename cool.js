// Slack Water: the things that make you look twice. Long guns with a real profile, what each faction hangs off itself, light coming out of creatures where it should not, and walls people have been at.
// All of it is painted into pictures that are kept, so it costs nothing while you play.
const LGUN = {
  // b: furniture, m: metal, st: stock, mg: magazine, sc: scope, br: muzzle, hg: how much of the barrel the hand guard covers
  stoop: { b: '#7a4a2a', two: 1, hg: 0.3 },
  sexton: { b: '#7a4a2a', tubeM: 1, pump: 1, hg: 0.3 },
  taconic: { b: '#7d4b29', tubeM: 1, lever: 1, m: '#8a6a3a', hg: 0.5 },
  rowhouse: { b: '#6b452a', hg: 0.45 },
  mender: { b: '#6b452a', mg: 1, hg: 0.4 },
  puddler: { b: '#5a3a26', tubeM: 1, pump: 1, m: '#5a4338', hg: 0.32 },
  cadet: { b: '#8a5530', mg: 1, hg: 0.85 },
  laureate: { b: '#74492b', mg: 1, hg: 0.6, br: 1 },
  ridge: { b: '#5a4a34', sc: 1, bolt: 1, hg: 0.5 },
  poesten: { b: '#4b4f42', sc: 1, mg: 1, hg: 0.5, br: 1, pod: 1 },
  slackline: { b: '#3c4038', sc: 2, bolt: 1, hg: 0.35, br: 2, pod: 1, glow: '#8ff0ff' },
  ninth: { b: '#3f4335', st: 1, mg: 2, rail: 1, hg: 0.5, br: 1 },
  adair: { b: '#7a3b30', st: 1, mg: 2, rail: 1, sc: 1, hg: 0.5, br: 1, glow: '#ff9a5a' },
  shuttle: { b: '#3a3c3a', st: 2, mg: 3, hg: 0.3 },
  murmur: { b: '#33383b', st: 1, mg: 2, rail: 1, hg: 0.2, br: 3 },
  breaker: { b: '#3c3f36', st: 1, mg: 4, rail: 1, hg: 0.5, br: 1 },
  gavel: { b: '#6a3530', st: 1, drum: 1, rail: 1, hg: 0.5, br: 1, glow: '#ff6a52' },
  flywheel: { b: '#45413b', drum: 1, belt: 1, hg: 0.3, br: 2, pod: 1, carry: 1 }
};
function longGun(k, len, p, dn, L) {
  const g = LGUN[k] || LGUN.ninth,
    M = g.m || '#4d4a48',
    D = '#2b2a29',
    hi = '#8b8780',
    end = 14 + len,
    hg = 14 + len * g.hg,
    up = (d, h) => dn(d, -h),
    back = RLP.rack * 4.5,
    lift = Math.min(1, RLP.rack * 4);
  if (g.st === 2) {
    tube([dn(-6, 1.6), p(2)], [0.8, 0.8], hi, L, 1.5);
    tube([dn(-6, 1.6), dn(-6.4, 5)], [0.9, 0.9], hi, L, 1.5);
  } else if (g.st) {
    tube([dn(-7, 1), p(1)], [1.7, 1.5], g.b, L, 1.5);
    tube([dn(-7.2, -0.6), dn(-7.6, 4.4)], [1.3, 1.1], g.b, L, 1.6);
    tube([dn(-6.8, 4.2), dn(1.4, 1.8)], [0.8, 0.8], g.b, L, 1.4);
  } else {
    tube([dn(-8, 2.6), dn(-3, 1.6), p(3)], [2.5, 1.9, 1.7], g.b, L, 1.5);
    tube([dn(-8.2, 0.4), dn(-8.5, 4.8)], [0.9, 0.9], '#26211d', L, 1.7);
  }
  tube([p(1), p(14.4)], [2.35, 2.2], M, L, 2);
  tube([up(2, 1.7), up(13, 1.7)], [0.65, 0.65], hi, L, 2.5);
  tube([dn(3.2, 1.6), dn(1.6, 6.4)], [1.35, 1.2], g.st ? D : g.b, L, 1.6);
  tube([dn(4.6, 2), dn(5.6, 4), dn(7.4, 2)], [0.45, 0.45, 0.45], hi, L, 1.5);
  if (g.lever)
    tube(
      [
        dn(3.6 + back * 0.5, 2.4 + back * 0.4),
        dn(3 + back * 0.9, 5.6 + back * 0.8),
        dn(7.4 + back * 0.5, 5.4 + back),
        dn(8.2, 2.2)
      ],
      [0.6, 0.6, 0.6, 0.6],
      '#c79a4c',
      L,
      2.1
    );
  tube([p(13.6), p(hg)], [2, 1.75], g.b, L, 1.8);
  if (g.rail)
    for (let i = 0; i < 3; i++) tube([up(16 + i * 2.6, 0.3), up(17.2 + i * 2.6, 0.3)], [0.55, 0.55], '#15161a', L, 3);
  if (g.pump) tube([dn(17 - back, 1.8), dn(23 - back, 1.8)], [2.1, 2], g.b, L, 2.2);
  if (g.two) for (const a of [-1.1, 1.1]) tube([up(13, a), up(end, a)], [1.15, 1.1], '#5a5652', L, 1.7);
  else tube([p(hg - 1), p(end)], [1.15, 1], '#5a5652', L, 1.6);
  if (g.tubeM) tube([dn(14, 2.1), dn(14 + len * 0.8, 2.1)], [0.95, 0.9], M, L, 1.5);
  if (g.br === 3) tube([p(end - len * 0.55), p(end + 1)], [2.1, 2.05], '#1f2225', L, 2);
  else if (g.br) {
    tube([p(end - 1), p(end + (g.br > 1 ? 3 : 2))], [1.75, 1.6], D, L, 1.9);
    if (g.br > 1) tube([p(end + 1), p(end + 1.8)], [2.1, 2.1], hi, L, 2);
  }
  tube([up(end - 2, 0.6), up(end - 2, 2.6)], [0.45, 0.4], D, L, 2);
  const mn = (d, h) => rlMv(dn(d, h));
  if (RLP.mag) {
    if (g.mg === 2) {
      tube([mn(9.4, 1.4), mn(10.4, 6), mn(12.4, 10)], [1.55, 1.5, 1.4], '#34363a', L, 1.4);
      tube([mn(12, 9.4), mn(12.6, 10.4)], [1.6, 1.5], hi, L, 1.5);
    } else if (g.mg === 3) tube([mn(9, 1.4), mn(9.4, 11.4)], [1.3, 1.25], '#3a3a3a', L, 1.4);
    else if (g.mg === 4) tube([mn(8.6, 1.6), mn(9.6, 8)], [2, 1.9], '#8a2f26', L, 1.4);
    else if (g.mg) tube([mn(8.8, 1.4), mn(9.4, 5.6)], [1.6, 1.5], '#34363a', L, 1.4);
    if (g.drum) {
      ball(mn(9.6, 6), 5.2, '#474440', L, 1.5);
      ball(mn(9.6, 6), 2, g.glow || '#b08a4c', L, 6.4);
    }
  }
  if (g.belt && RLP.mag && !RLP.md)
    for (let i = 0; i < 5; i++) ball(dn(7 - i * 1.8, 1.4 + i * i * 0.55), 0.95, '#d0a44e', L, 3.2);
  if (g.carry) tube([up(6, 2), up(6.4, 5), up(12, 5), up(12.6, 2)], [0.6, 0.6, 0.6, 0.6], hi, L, 2.6);
  if (g.sc) {
    const a = g.sc > 1 ? 1 : 3.4,
      b = g.sc > 1 ? 15 : 12;
    for (const d of [5, 10.6]) tube([up(d, 1.8), up(d, 4)], [0.8, 0.8], D, L, 2.4);
    tube([up(a, 4.5), up(b, 4.5)], [1.5, 1.6], '#1d1f22', L, 2.8);
    tube([up(b - 0.6, 4.5), up(b + 1.6, 4.5)], [2.05, 2.15], '#1d1f22', L, 3);
    ball(up(b + 1.9, 4.5), 1.35, g.glow || '#79a7b8', [1.15, 1.15, 1.15], 3.4);
  } else if (g.glow && !g.drum) ball(up(8, 1.4), 0.9, g.glow, [1.2, 1.2, 1.2], 3.4);
  if (g.bolt) {
    tube([dn(6 - back, -0.4), dn(5 - back, 1.8 - lift * 3)], [0.6, 0.6], hi, L, 3.4);
    ball(dn(4.8 - back, 2.2 - lift * 3.4), 1, hi, L, 3.6);
  }
  if (g.pod) for (const s of [0, 1]) tube([dn(hg - 1, 1.4), dn(hg - 9 - s, 3.2 + s * 1.2)], [0.6, 0.55], hi, L, 2.1);
}

/* ---------- what they hang off themselves ---------- */
const BRIGHT = [1.3, 1.25, 1.2],
  SHOULDER = {
    vest: '#2f342e',
    riotv: '#2b2e32',
    brig: '#5c4a36',
    kilnv: '#d9cfba',
    warden: '#ddd3bd',
    driftw: '#c2b9d6',
    mail: '#6b6a68',
    dive: '#a87e3c'
  },
  SEAM = { driftw: '#b98aff', warden: '#7fd0ff', dive: '#8fe0d0' };
// a scarf remembers how fast you were going: it lifts as you run and settles after you stop
let SCL = 0,
  scT = 0;
const scarfLag = mv => {
  const d = Math.max(0, Math.min(0.1, tick - scT));
  scT = tick;
  SCL += (mv - SCL) * (1 - Math.exp(-d * (mv > SCL ? 3.2 : 1.9)));
  return SCL;
};
// a shoulder guard: three curved plates that lap over each other like slates, with rolled edges, rivets and a strap
const LAMES = [
  [-0.62, 0.66, 5, 4.5],
  [0.52, 1.24, 5.45, 4.2],
  [1.1, 1.86, 5.9, 3.7]
];
function pauldron(Q, q, hu, H, c, L, k, trim) {
  const at = (a, R, f) => Q(hu + f * k, q * (8 + R * k * Math.sin(a)), H + 13.2 + R * k * Math.cos(a)),
    W = LAMES.map(([a0, a1, R, w]) => {
      const n = LV > 1 ? 4 : 3,
        F = [],
        B = [],
        M = [];
      for (let i = 0; i <= n; i++) {
        const s = i / n,
          a = a0 + (a1 - a0) * s,
          r = R + s * s * 0.55;
        F.push(at(a, r, w * (0.9 + 0.1 * Math.sin(s * 3.14))));
        B.push(at(a, r, -w * (0.9 + 0.1 * Math.sin(s * 3.14))));
        M.push(at(a, r + 0.55, 0));
      }
      return { F, B, M, a0, a1 };
    }),
    mid = W[1].M[2],
    o = Q(hu, 0, H + 13),
    side = mid[0] < o[0] ? 1 : -1;
  PT.push([
    mid[2] + 3.2,
    () => {
      X.lineJoin = 'round';
      X.lineCap = 'round';
      {
        const s0 = W[0].M[0],
          s1 = Q(hu + 4.6, q * 4.4, H + 12);
        X.strokeStyle = tint('#2b2119', L);
        X.lineWidth = 1.7;
        X.beginPath();
        X.moveTo(s0[0], s0[1]);
        X.lineTo(s1[0], s1[1]);
        X.stroke();
      }
      for (let j = 2; j >= 0; j--) {
        const { F, B, M, a0, a1 } = W[j],
          n = F.length - 1;
        X.beginPath();
        F.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
        X.quadraticCurveTo(
          M[n][0] * 2 - (F[n][0] + B[n][0]) / 2,
          M[n][1] * 2 - (F[n][1] + B[n][1]) / 2,
          B[n][0],
          B[n][1]
        );
        for (let i = n - 1; i >= 0; i--) X.lineTo(B[i][0], B[i][1]);
        X.closePath();
        X.strokeStyle = tint('#0e0b09', L);
        X.lineWidth = 0.6;
        X.stroke();
        X.fillStyle = tint(c, L, 0.6);
        X.fill();
        for (let i = 0; i < n; i++) {
          const a = a0 + ((a1 - a0) * (i + 0.5)) / n,
            v = clamp(0.56 + 0.56 * Math.max(0, Math.cos(a - 0.25)) + side * 0.15 * Math.sin(a), 0.34, 1.22);
          for (const [P, R_, d] of [
            [F, M, 0.05],
            [M, B, -0.09]
          ]) {
            X.fillStyle = tint(c, L, v + d);
            X.beginPath();
            X.moveTo(P[i][0], P[i][1]);
            for (const Z of [R_, P])
              for (let z = 0; z <= n - i; z++) {
                const u = Z === R_ ? i + z : n - z;
                X.lineTo(Z[u][0], Z[u][1]);
              }
            X.closePath();
            X.fill();
          }
        }
        const edge = (col, w, u) => {
          X.strokeStyle = col;
          X.lineWidth = w;
          X.beginPath();
          X.moveTo(F[n][0], F[n][1] - u);
          X.lineTo(M[n][0], M[n][1] - u);
          X.lineTo(B[n][0], B[n][1] - u);
          X.stroke();
        };
        if (j === 2 && trim) edge(tint(trim, L), 1.5, 0.5);
        edge(tint(c, L, 1.42), 0.55, j === 2 && trim ? 1.5 : 0.3);
        X.fillStyle = tint('#b9b0a0', L, 0.95);
        if (LV)
          for (const P of [F, B]) {
            const e = P[n - 1],
              m = M[n - 1],
              x = e[0] + (m[0] - e[0]) * 0.22,
              y = e[1] + (m[1] - e[1]) * 0.22;
            X.beginPath();
            X.arc(x, y, 0.52, 0, 7);
            X.fill();
          }
      }
      X.strokeStyle = tint(c, L, 1.35);
      X.lineWidth = 0.5;
      X.globalAlpha *= 0.7;
      X.beginPath();
      W[0].M.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
      X.stroke();
      X.globalAlpha /= 0.7;
    }
  ]);
}
function kitOut(o, l, Q, H, hu, sw, L, dead) {
  const Qb = (a, r, u) => Q(a + 3.4 + hu * Math.max(0, Math.min(1.25, (u - H) / 16)) * 0.92, r, u),
    f = o.f,
    s = o.suit,
    plate = (q, c, r = 4.6, trim) => pauldron(Q, q, hu, H, c, L, (r / 4.6) * (l.exo > 5 ? 1.2 : 1), trim);
  if (!l.robe && !dead) {
    for (const q of [-1, 1]) tube([Q(1.6, q * 7.2, H + 0.6), Q(1.8, q * 7.6, H - 4)], [2.1, 1.9], '#3b2e22', L, 3);
    tube([Q(1 + sw * 0.4, 6.6, H - 6), Q(-0.4 + sw * 0.8, 6.8, H - 13)], [1.5, 1], '#241d18', L, 3);
    tube([Q(1.3 + sw * 0.36, 6.8, H - 3.6), Q(1 + sw * 0.4, 6.6, H - 6)], [0.8, 0.9], '#b08a4c', L, 3.2);
  }
  if (SHOULDER[s]) for (const q of [-1, 1]) plate(q, SHOULDER[s], 4.6, SEAM[s]);
  if (SEAM[s] && !dead) {
    tube([Q(7.6, 0, H + 13), Q(8, 0, H + 5)], [0.55, 0.55], SEAM[s], BRIGHT, 7);
    for (const q of [-1, 1]) tube([Q(7, q * 1, H + 12.6), Q(6, q * 5.4, H + 9.6)], [0.45, 0.45], SEAM[s], BRIGHT, 7);
  }
  if (o.me) {
    const c = typeof scarfCol === 'function' ? scarfCol(FACTIONS[f]?.col || '#a4501f') : FACTIONS[f]?.col || '#a4501f';
    if (!o.look || o.co) {
      const mv_ = Math.min(1, o.mv || 0),
        wd = (G?.wx?.wd || 0.1) * 7,
        run_ = scarfLag(mv_);
      for (const [r0, n, ln, pz] of [
        [-2.6, 9, 1, 0],
        [-0.6, 7, 0.78, 1.3]
      ]) {
        const T_ = [],
          W_ = [];
        for (let i = 0; i < n; i++) {
          const k = i / (n - 1),
            lift = Math.min(1, run_ * 1.05 + wd * 0.04),
            wv = Math.sin(tick * (2.6 + run_ * 5.5) - i * 0.95 + pz) * k * (1.1 + run_ * 2.6 + wd * 0.35);
          T_.push(
            Q(
              hu - 3.4 - (o.pk ? 11.5 * Math.min(1, k * 2.7) : 0) - k * (2.6 + lift * 17) * ln,
              r0 - k * 1.6 + wv,
              H +
                18.6 +
                (o.pk ? Math.sin(Math.min(1, k * 2.4) * 3.1416) * 1.6 : 0) -
                k * k * (4 + (1 - lift) * 17) * ln -
                k * (1 - lift) * 3 +
                Math.sin(tick * 3.4 - i * 1.1 + pz) * k * run_ * 1.6
            )
          );
          W_.push(2.05 - k * 0.35);
        }
        tube(T_, W_, c, L, 3.4 - pz * 0.1);
        const e = T_.at(-1),
          q = T_.at(-2);
        PT.push([
          e[2] + 3.6,
          () => {
            X.strokeStyle = tint(c, L, 0.7);
            X.lineWidth = 0.8;
            for (const d of [-1.4, 0, 1.4]) {
              X.beginPath();
              X.moveTo(e[0] + d, e[1]);
              X.lineTo(e[0] + d + (e[0] - q[0]) * 0.5, e[1] + (e[1] - q[1]) * 0.5 + 1.6);
              X.stroke();
            }
          }
        ]);
      }
    }
    tube([Q(hu + 1.6, -4, H + 18), Q(hu + 3.4, 0, H + 17.4), Q(hu + 1.6, 4, H + 18)], [1.7, 1.9, 1.7], c, L, 3);
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      tube(
        [Q(6.4 + k * 0.8, 5 - k * 9, H + 15 - k * 12), Q(7.6 + k * 0.8, 5 - k * 9, H + 14 - k * 12)],
        [0.62, 0.5],
        '#d3a650',
        L,
        6.4
      );
    }
    return;
  }
  if (dead) return;
  if (f === 'pick') {
    ball(Q(4.6, -7.4, H - 3.4), 2, '#ffb55a', BRIGHT, 4);
    tube([Q(4.6, -7.4, H - 0.4), Q(4.6, -7.4, H - 5.8)], [1, 1], '#3a3029', L, 3.4);
    for (const a of [0, 1.6])
      tube([Q(-6, 7.6, H + 3 - a), Q(-2, 9, H - 1 - a), Q(2, 8, H + 2.6 - a)], [0.9, 0.9, 0.9], '#a68a5a', L, 3);
  } else if (f === 'lock') {
    tube([Qb(-9.6, -7, H - 2), Qb(-10, 5, H + 19)], [1.3, 1.3], '#8a8d8e', L, -3);
    tube([Qb(-10, 4, H + 18), Qb(-10.4, 8.6, H + 21.6), Qb(-10.4, 6.6, H + 25)], [1.7, 1.9, 1.2], '#8a8d8e', L, -3);
    for (const q of [-1, 1]) plate(q, '#a87e3c', 4.2);
    ball(Q(5.6, 7.4, H - 3.6), 1.4, '#ffe08a', BRIGHT, 5);
  } else if (f === 'cord') {
    for (const q of [-1, 1]) plate(q, '#3a4030', 4.8, '#c9c2a4');
    if (!o.hat || o.hat === 'pot') {
      tube([Q(hu + 6, -1.6, H + 30.4), Q(hu + 9.4, -1.6, H + 30)], [1.1, 1.2], '#1d201c', L, 8);
      tube([Q(hu + 6, 1.6, H + 30.4), Q(hu + 9.4, 1.6, H + 30)], [1.1, 1.2], '#1d201c', L, 8);
      for (const q of [-1.6, 1.6]) ball(Q(hu + 9.8, q, H + 30), 0.9, '#8dff7a', BRIGHT, 9);
    }
    tube([Qb(-9.6, 3.4, H + 11), Qb(-10.4, 4, H + 33)], [0.6, 0.4], '#1f211d', L, -2);
  } else if (f === 'surv') {
    tube([Qb(-10, -3, H + 12), Qb(-10.4, -3.4, H + 24)], [0.8, 0.7], '#8d8781', L, -2);
    skin([hoop(Qb, 1, 4.2, H + 26.4, -10, -3.4), hoop(Qb, 0.6, 1.6, H + 24, -10.4, -3.4)], '#c9c4b8', L, -1.6);
    ball(Qb(-9.4, -3.4, H + 26.8), 1, '#b98aff', BRIGHT, 1);
    tube([Q(5, 7, H + 2), Q(6, 7.4, H - 3)], [2, 1.9], '#5b4f86', L, 4);
    ball(Q(7.2, 7.6, H - 0.6), 0.9, '#c9a8ff', BRIGHT, 6);
  } else if (f === 'whel') {
    plate(1, '#6a625a', 5.4, '#b5653c');
    for (let i = 0; i < 5; i++) {
      const a = -0.6 + i * 0.55;
      tube(
        [
          Q(hu, 10 + Math.sin(a) * 3, H + 17 + Math.cos(a) * 3),
          Q(hu, 10 + Math.sin(a) * 5.6, H + 17 + Math.cos(a) * 5.6)
        ],
        [1, 0.8],
        '#6a625a',
        L,
        3.8
      );
    }
    for (let i = 0; i < 6; i++)
      ball(Q(6.8, -5.6 + i * 2.2, H + 14.6 - i * 1.9), 1.25, i % 2 ? '#a09a92' : '#6d6862', L, 7);
    tube([Qb(-8.6, 7, H), Qb(-10, -4, H + 19)], [1, 1], '#7a5434', L, -3);
    tube([Qb(-10, -7.6, H + 18.4), Qb(-10, -1, H + 21.6)], [2.5, 2.5], '#77736e', L, -2.6);
  } else if (f === 'coll') {
    for (const q of [-1, 1])
      quad(
        [
          Q(hu + 1.4, q * 2.4, H + 18),
          Q(hu - 1, q * 5.4, H + 17),
          Q(hu - 1.4, q * 6, H + 24.6),
          Q(hu + 0.8, q * 3.4, H + 23)
        ],
        '#f0eadc',
        L,
        1,
        1.4
      );
    for (const q of [-1, 1])
      quad(
        [
          Q(-3, q * 1.4, H + 1),
          Q(0, q * 6.6, H + 1),
          Q(-3 - sw * q * 0.4, q * 7.4, H - 15),
          Q(-7 - sw * q * 0.4, q * 2.2, H - 16)
        ],
        '#242126',
        L,
        1,
        -1.4
      );
    tube([Q(-1, -8, H + 1), Q(-6, -9, H - 15)], [0.8, 0.5], '#17151a', L, 2.6);
    ball(Q(-0.4, -8, H + 2.6), 1.3, '#e9e4d8', L, 3.4);
    ball(Q(hu + 5.2, 0, H + 17.4), 1.1, '#c8302a', L, 6);
  } else if (f === 'meri') {
    for (const q of [-1, 1]) {
      plate(q, '#d5cdbd', 4.8, '#e2a32c');
      tube(
        [Q(hu + 5, q * 2.6, H + 20.4), Q(hu + 2, q * 7.6, H + 19.4), Q(-7, q * 5.6, H + 13)],
        [0.9, 0.9, 0.9],
        '#1f2124',
        L,
        4.6
      );
    }
    tube([Qb(-13, 0, H + 3), Qb(-13, 0, H + 14)], [2.6, 2.6], '#c9c2b4', L, -4);
    ball(Qb(-13, 0, H + 15.6), 1, '#c9583a', L, -2);
  } else if (f === 'calm') {
    const n = 14,
      P = Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * 6.2832;
        return Q(hu - 5, Math.cos(a) * 9.4, H + 28 + Math.sin(a) * 9.4);
      });
    for (let i = 0; i < n; i++) tube([P[i], P[i + 1]], [0.62, 0.62], '#c9b06a', L, -5);
    for (const a of [0.5, 1.57, 2.64])
      ball(Q(hu - 5, Math.cos(a) * 9.4, H + 28 + Math.sin(a) * 9.4), 1.5, '#e8cf7a', L, -4);
    ball(Q(6.4, -6.4, H - 1), 1.9, '#8ff5dc', BRIGHT, 5);
    tube([Q(5, -6, H + 6), Q(6.4, -6.4, H + 1)], [0.4, 0.4], '#8d8781', L, 4);
  } else if (f === 'under') {
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.62,
        y = Math.sin(a) * 5.4,
        x = hu + Math.cos(a) * 3.4 - 1;
      tube(
        [Q(x, y, H + 32 - Math.abs(i - 2)), Q(x, y, H + 36.4 - Math.abs(i - 2) * 1.4)],
        [0.95, 0.85],
        '#e6dac0',
        L,
        6
      );
      ball(Q(x, y, H + 37.6 - Math.abs(i - 2) * 1.4), 0.95, '#ffb04a', BRIGHT, 7);
    }
    for (const q of [-1, 1]) ball(Q(hu + 5.4, q * 1.6, H + 26.9), 0.75, '#ff4a34', BRIGHT, 6.4);
    for (let i = 0; i < 5; i++) ball(Q(6.6 + i * 0.2, 4.4 - i * 1.4, H + 12 - i * 2), 1, '#77716c', L, 6.4);
  } else if (f === 'raw') {
    for (let i = 0; i < 7; i++)
      tube(
        [Q(hu - 3 + (i % 2) * 2, -9 + i * 3, H + 18.6), Q(hu - 6 + (i % 3), -10.6 + i * 3.5, H + 13.4 - (i % 2) * 2)],
        [2.3, 0.8],
        i % 2 ? '#6d5236' : '#4a3724',
        L,
        i % 2 ? 2.2 : 1.6
      );
    for (const q of [-1, 1]) {
      tube(
        [Q(hu, q * 9.6, H + 18), Q(hu - 1, q * 13.6, H + 22.4), Q(hu + 1.4, q * 15, H + 27)],
        [1.3, 1.05, 0.35],
        '#d8cba8',
        L,
        3.4
      );
      tube([Q(hu - 0.6, q * 12.4, H + 21), Q(hu + 3.4, q * 14.6, H + 23)], [0.85, 0.3], '#d8cba8', L, 3.4);
    }
    for (let i = 0; i < 5; i++)
      tube(
        [
          Q(hu + 5, -3.4 + i * 1.7, H + 16.6 - Math.abs(2 - i) * -0.7),
          Q(hu + 5.4, -3.4 + i * 1.7, H + 13.6 + Math.abs(2 - i) * 0.7)
        ],
        [0.7, 0.3],
        '#efe4c8',
        L,
        6.6
      );
  }
}

/* ---------- light where there should be none ---------- */
function beastKit(e, q, L, sw) {
  const dead = (e.fall || 0) > 0.3,
    G_ = dead ? L.map(v => v * 0.8) : BRIGHT,
    p = Math.sin(tick * 2.4 + (e.id || 0)) * 0.3;
  if (e.k === 'lark') {
    for (const r of [-1, 1])
      for (let i = 0; i < 3; i++)
        tube(
          [
            q(12 - i * 1.6, r * 4.6, 9),
            q(9 - i * 2.6, r * (9 + i), 13 + i * 1.6),
            q(5 - i * 2.8, r * (11 + i * 1.4), 13 + i)
          ],
          [1, 0.8, 0.3],
          '#c2452f',
          L,
          4
        );
    for (let i = 0; i < 5; i++)
      ball(q(6 - i * 5.4, sw(-i * 0.75 - 0.7) * (1 + i * 0.8) + 3.4, 9.6 - i * 1), 0.8, '#b6ff8a', G_, 5);
  } else if (e.k === 'wader') {
    for (const r of [-1, 1]) {
      for (const [f, w, z] of [
        [-1, 19, 25],
        [-11, 22, 28],
        [-21, 19, 32]
      ])
        tube([q(f, r * w, z), q(f - 1, r * w, z - 6 + p)], [0.35, 0.9], '#c9c4b4', L, 4.4);
    }
    for (let i = 0; i < 4; i++)
      tube([q(9 - i * 1.4, 0, 50 - i * 3), q(4 - i * 2, 0, 51 - i * 3.4)], [0.9, 0.2], '#1f2127', L, 1.4);
    ball(q(13, 0, 53.4), 1.5, '#ff8a3c', G_, 3.4);
  } else if (e.k === 'toll') {
    for (let i = 0; i < 4; i++)
      tube(
        [q(8.4 - i * 0.3, -3.6 + i * 2.4, 33), q(9.6, -3.8 + i * 2.5, 20 + (i % 2) * 4)],
        [0.7, 0.5],
        '#8d8781',
        L,
        6
      );
    ball(q(8.8, 0, 27), 2.6, '#7fffc8', G_, 6.4);
    for (const r of [-2.6, 0, 2.6]) tube([q(10.6, r, 24), q(10.4, r, 30.4)], [0.5, 0.5], '#3a2c1c', L, 8);
    for (const r of [-1, 1]) ball(q(9.6, r * 3, 40.4), 1, '#7fffc8', G_, 10);
  } else if (e.k === 'fitter') {
    for (const r of [-1, 1]) {
      tube([q(20, r * 7, 41), q(30, r * 3.4, 46), q(37, r * 0.8, 45)], [1.4, 1.5, 0.2], '#c9ced2', L, 4);
      ball(q(20.4, r * 7, 41), 2, '#8a2f26', L, 4.6);
    }
    ball(q(5, 0, 44), 1.6, '#ff5a4a', G_, 7);
    for (let i = 0; i < 5; i++) {
      const a = (i / 4) * 3.14;
      tube(
        [q(-0.4, Math.cos(a) * 3, 58.6), q(-1, Math.cos(a) * 5.4, 60 + Math.sin(a) * 4.4)],
        [0.4, 0.25],
        '#d5d9da',
        L,
        2
      );
    }
  } else if (e.k === 'mule') {
    for (const r of [-1, 1])
      for (let i = 0; i < 4; i++)
        tube(
          [q(4 - i * 4.2, r * 9.8, 40), q(3 - i * 4.2, r * 11, 33), q(4 - i * 4.2, r * 9.4, 27)],
          [0.4, 0.62, 0.35],
          '#4fc9b4',
          G_,
          r > 0 ? 13 : 5
        );
    for (let i = 0; i < 6; i++)
      ball(q(-18 + i * 5.6, i % 2 ? 5 : -4, 45 + (i % 3)), 1.5 + (i % 2) * 0.5, '#b9b4a0', L, 9);
    tube([q(16, 0, 26), q(14, 0, 15), q(16, 2, 10)], [0.9, 0.9, 1.4], '#77716c', L, 6);
  } else if (e.k === 'gullet') {
    const w = e.wind > 0 ? 1 - e.wind / 0.6 : 0;
    for (const r of [-4.6, 0, 4.6]) ball(q(20.6, r, 11 + Math.abs(r) * 0.3 + w * 9), 1.6 + w * 1.5, '#d8ff6a', G_, 7);
    for (let i = 0; i < 5; i++)
      tube([q(-14 + i * 4, 0, 23), q(-17 + i * 4, 0, 30 - Math.abs(i - 2))], [1.5, 0.25], '#7a4a30', L, 5);
  } else if (e.k === 'spindle') {
    const h = 19 - (e.wind > 0 ? 7 : 0) + (e.leap > 0 ? Math.sin((1 - e.leap / 0.4) * 3.14) * 34 : 0);
    ball(q(-8, 0, h + 7.4), 2.6, '#ff4a3a', G_, 6);
    for (const r of [-1, 1]) for (let i = 0; i < 3; i++) ball(q(-13 + i * 4.4, r * 6.4, h + 5), 1, '#ff7a5a', G_, 5);
    for (const r of [-1, 1])
      tube([q(12, r * 3.4, h + 2), q(19, r * 5, h + 5), q(23, r * 2.4, h - 1)], [1.2, 1, 0.2], '#1f1b1c', L, 5);
  } else if (e.k === 'stoker') {
    for (const r of [-1, 1]) {
      tube([q(-7, r * 7, 46), q(-9, r * 8, 63)], [2.6, 2.1], '#2b2523', L, -1);
      ball(q(-9, r * 8, 64), 1.9, '#ff8a3c', G_, 0);
      for (const z of [30, 37]) tube([q(9.4, r * 11.6, z), q(3, r * 14.4, z)], [0.75, 0.75], '#ff6a2a', G_, 6);
    }
  } else if (e.k === 'crab') {
    for (const r of [-1, 1]) {
      tube([q(3, r * 5, 19), q(1, r * 7, 26), q(3, r * 8.6, 30)], [1.4, 1, 0.25], '#8a5a3c', L, 5);
      tube([q(-5, r * 6, 18.6), q(-8, r * 8, 25)], [1.3, 0.25], '#8a5a3c', L, 5);
    }
    for (const r of [-5, 0, 5]) tube([q(10.8, r - 1.2, 10.6), q(10.8, r + 1.2, 10.6)], [0.7, 0.7], '#b8ff8a', G_, 6);
  } else if (e.k === 'boar') {
    const up = e.wind > 0 || e.run_ > 0;
    for (const r of [-1, 1]) {
      tube([q(8, r * 10.4, 28), q(2, r * 11, 22)], [0.7, 0.4], up ? '#ff6a3a' : '#a0553f', up ? G_ : L, 4);
      tube([q(3, r * 10.8, 29), q(-3, r * 11, 23)], [0.7, 0.4], up ? '#ff6a3a' : '#a0553f', up ? G_ : L, 4);
    }
  }
}

/* ---------- walls people have been at ---------- */

function dressWall(F, k, v, w, h, face, base, o) {
  if (!F?.c || w < 46 || (k === 'wall' && (base === 'pl' || base === 'win')) || o?.hs?.st === 'glass') return;
  const g = F.c.getContext('2d'),
    r = seeded(
      (((v + 3) * 7919 + Math.round(w) * 131 + Math.round(h) * 17 + face * 977 + k.length * 53) % 2147483) + 5
    );
  for (let i = 0; i < 5; i++) r();
  const free = !base && !o?.hs?.f && !o?.sty,
    tall = h > 60;
  g.save();
  g.lineCap = g.lineJoin = 'round';
  if (tall && r() < 0.55) {
    const n = 1 + ((r() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const y = 14 + r() * 14,
        d = 9 + r() * 14,
        x0 = r() * w * 0.3,
        x1 = w * (0.7 + r() * 0.3);
      for (const [c, lw, dy] of [
        ['#00000066', 2, 2.4],
        ['#1a1716', 1.5, 0]
      ]) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x0, y + dy);
        g.quadraticCurveTo((x0 + x1) / 2, y + d * 2 + dy, x1, y - 2 + dy);
        g.stroke();
      }
    }
  } // cables nobody took down
  if (tall && free && r() < 0.34) {
    const x = 14 + r() * (w - 28),
      y = h * (0.22 + r() * 0.3),
      q = g.createLinearGradient(0, y - 34, 0, y + 6);
    q.addColorStop(0, 'rgba(8,6,6,0)');
    q.addColorStop(1, 'rgba(8,6,6,.72)');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(x - 9, y + 6);
    g.quadraticCurveTo(x - 15, y - 16, x - 6, y - 36);
    g.lineTo(x + 7, y - 32);
    g.quadraticCurveTo(x + 15, y - 14, x + 10, y + 6);
    g.fill();
  } // something burned behind that window

  g.restore();
}

/* ---------- small steel on the screens ---------- */
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#quick button{--k:#b9a06a;background-image:linear-gradient(var(--k),var(--k)),linear-gradient(var(--k),var(--k)),linear-gradient(var(--k),var(--k)),linear-gradient(var(--k),var(--k))!important;background-size:9px 1.5px,1.5px 9px,9px 1.5px,1.5px 9px!important;background-position:0 0,0 0,100% 100%,100% 100%!important;background-repeat:no-repeat!important}.bar{background-image:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),#ffffff1c calc(10% - 1px) 10%)}.bar b{background-image:linear-gradient(180deg,#ffffff4d,#ffffff00 45%,#00000040)}.ci.tierd{background-image:linear-gradient(135deg,color-mix(in srgb,var(--t) 26%,transparent),transparent 46%)}</style>`
);
