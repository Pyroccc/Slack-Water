// Slack Water: five kinds of rain, from a drizzle you barely hear to a thunderstorm that hides you, and something to listen to when it is gentle.
const WETS = [
  // name, rain, how severe, how electric, wind, fog, seconds, what you are told
  ['Dry', 0, 0, 0, 0.1],
  ['Drizzle', 0.2, 0, 0, 0.1, 0.5, [100, 220]],
  ['Rain', 0.48, 0, 0.1, 0.22, 0.5, [100, 200]],
  ['Heavy rain', 0.8, 0.22, 0.35, 0.4, 0.45, [80, 170]],
  [
    'Severe rain',
    1,
    0.75,
    0.55,
    0.85,
    0.7,
    [70, 140],
    'It is coming down in sheets. You can hardly see, and nor can they.'
  ],
  ['Thunderstorm', 1, 1, 1, 1, 0.5, [80, 160], 'Thunderstorm overhead. A shot is hard to hear in this.']
];
const drawWet = () => {
  const q = rnd();
  return q < 0.34 ? 1 : q < 0.62 ? 2 : q < 0.8 ? 3 : q < 0.9 ? 4 : 5;
};
{
  const w0 = weather;
  weather = dt => {
    const was = G.wx?.t;
    w0(dt);
    const w = G.wx;
    if (w.k === undefined) {
      w.k = w.rt > 0.7 ? 3 : w.rt > 0.1 ? 2 : 0;
      w.sev = w.el = 0;
      w.wd = 0.2;
    }
    if (was !== undefined && was - dt <= 0) {
      const p = w.k;
      w.k = w.st ? 0 : w.rt > 0 ? drawWet() : 0;
      if (w.k > 3 && p < 2) {
        w.next = w.k;
        w.k = 2;
      } else if (w.next && p === 2) {
        w.k = w.next;
        w.next = 0;
      } // bad weather is seen coming
      const q = WETS[w.k];
      if (w.k) {
        w.rt = q[1];
        w.ft = q[5];
        w.t = w.next ? R(24, 45) : R(...q[6]);
        if (q[7]) note(q[7], 5);
      }
    }
    const q = WETS[w.k],
      e = (a, b, r) => a + clamp(b - a, -dt * r, dt * r);
    w.sev = e(w.sev || 0, w.rain > 0.7 ? q[2] : 0, 0.09);
    w.el = e(w.el || 0, q[3], 0.06);
    w.wd = e(w.wd ?? 0.2, q[4], 0.05);
    if (w.el > 0.85 && G.thAt > 24) G.thAt = R(5, 20);
  };
}
const RH_ = (() => {
  let n = 4242;
  return Float32Array.from({ length: 1021 }, () => (n = (n * 16807) % 2147483647) / 2147483647);
})();
function rainFall(w, sx, sy) {
  // streaks lean with the wind, thicken with the weather, and break on the ground
  const sev = w.sev || 0,
    gust = calm ? 0.5 : 0.5 + 0.5 * Math.sin(tick * 0.6) * Math.sin(tick * 0.23 + 1),
    wd = (w.wd ?? 0.2) * (0.7 + 0.6 * gust),
    sl = 0.1 + wd * 0.42,
    n = Math.round([30, 62, 100][LV] * w.rain * (1 + sev * 0.9)),
    v = 760 + w.rain * 340 + sev * 260,
    L0 = 8 + w.rain * 7 + sev * 13;
  for (const [far, a] of sev > 0.15 && LV
    ? [
        [1, 0.5],
        [0, 1]
      ]
    : [[0, 1]]) {
    const m = far ? n * 0.8 : n,
      q = far ? 0.62 : 1;
    X.strokeStyle = `rgba(196,211,220,${((0.12 + w.rain * 0.13 + sev * 0.2) * a).toFixed(3)})`;
    X.lineWidth = far ? 0.9 : 1 + sev * 0.5;
    X.beginPath();
    for (let i = 0; i < m; i++) {
      const h1 = RH_[(i * 3 + far * 401) % 1021],
        h2 = RH_[(i * 3 + 1 + far * 401) % 1021],
        h3 = RH_[(i * 3 + 2) % 1021],
        s = 0.92 + h3 * 0.42,
        x = (h1 * (vw + 60) + tick * v * q * s * sl - sx * 0.5 * q) % (vw + 60),
        y = (h2 * (vh + 60) + tick * v * q * s - sy * 0.5 * q) % (vh + 60),
        X0 = ((x + vw + 60) % (vw + 60)) - 30,
        Y0 = ((y + vh + 60) % (vh + 60)) - 30,
        l = (L0 + h3 * h3 * 18) * q;
      X.moveTo(X0, Y0);
      X.lineTo(X0 - l * sl, Y0 - l);
    }
    X.stroke();
  }
  if (w.rain > 0.3) {
    const k = Math.round([8, 20, 34][LV] * w.rain * (1 + sev * 0.6)),
      f = Math.floor(tick * 9);
    X.strokeStyle = `rgba(200,215,220,${(0.16 + w.rain * 0.12 + sev * 0.1).toFixed(3)})`;
    X.lineWidth = 0.9;
    X.beginPath();
    for (let i = 0; i < k; i++) {
      const h = Math.sin((i + 1) * 12.9898 + (f + (i % 3)) * 78.233) * 43758.5453,
        u = h - Math.floor(h),
        g = Math.sin((i + 1) * 39.346 + (f + (i % 3)) * 11.135) * 24634.634,
        z = g - Math.floor(g),
        r = 1.6 + (i % 3) * 0.9 + sev;
      const x = u * vw,
        y = z * vh;
      X.moveTo(x + r, y);
      X.ellipse(x, y, r, r * 0.5, 0, 0, 7);
    }
    X.stroke();
  }
  if (sev > 0.1) {
    X.fillStyle = `rgba(118,134,142,${(sev * 0.15).toFixed(3)})`;
    X.fillRect(0, 0, vw, vh);
    if (LV) {
      for (let i = 0; i < 2; i++) {
        const t = (tick * (0.16 + i * 0.05) + i * 0.5) % 1,
          x = vw * (1.3 - t * 1.6);
        const g = X.createLinearGradient(x - 160, 0, x + 160, 60);
        g.addColorStop(0, 'rgba(190,204,210,0)');
        g.addColorStop(0.5, `rgba(190,204,210,${(sev * 0.13).toFixed(3)})`);
        g.addColorStop(1, 'rgba(190,204,210,0)');
        X.fillStyle = g;
        X.fillRect(0, 0, vw, vh);
      }
    }
  }
}
{
  const a0 = ambient;
  ambient = () => {
    const c = a0(),
      s = G.in ? 0 : G.wx?.sev || 0;
    return s > 0.01 ? c.map((v, i) => v * (1 - s * [0.4, 0.35, 0.27][i])) : c;
  };
}
/* the roar under a downpour, and the wind that carries it */
let ROAR = null;
{
  const a0 = ambience;
  ambience = w => {
    a0(w);
    if (!AC || AC.state !== 'running' || !noise) return;
    const s = w.sev || 0;
    if (!ROAR) {
      if (s < 0.02) return;
      const mk = (type, f, q) => {
        const n = AC.createBufferSource(),
          b = AC.createBiquadFilter(),
          g = AC.createGain();
        n.buffer = noise;
        n.loop = true;
        b.type = type;
        b.frequency.value = f;
        b.Q.value = q;
        g.gain.value = 0;
        n.connect(b);
        b.connect(g);
        g.connect(busTo('amb'));
        n.start(0, rnd());
        return { b, g };
      };
      ROAR = { lo: mk('lowpass', 420, 0.3), wind: mk('bandpass', 300, 1.4) };
    }
    const T = AC.currentTime,
      on = G.vol && running && !inJar(G.x, G.y) && !riding ? 1 : 0,
      ins = roofKind() === 'open' ? 1 : 0.4,
      g = 0.5 + 0.5 * Math.sin(tick * 0.6) * Math.sin(tick * 0.23 + 1);
    ROAR.lo.g.gain.setTargetAtTime(on * s * ins * 0.085, T, 0.5);
    ROAR.wind.g.gain.setTargetAtTime(on * s * ins * (0.02 + g * 0.06), T, 0.6);
    ROAR.wind.b.frequency.setTargetAtTime(230 + g * 330, T, 0.8);
  };
}
{
  const f0 = fire;
  fire = (s, g, a, o) => {
    if (o === P0 && !G.in && (G.wx?.sev || 0) > 0.5) loudT = Math.max(loudT, tick + 0.4);
    f0(s, g, a, o);
  };
} // a gun in a downpour carries as badly as one under thunder

/* ---------- Under the Eaves: felt piano, a held chord, a reed some way off. The bass walks down, the tune never quite lands ---------- */
{
  const BASS = [38, 36, 34, 33, 31, 29, 36, 33],
    ARP = [
      [57, 62, 64],
      [57, 62, 65],
      [53, 57, 62],
      [53, 60, 64],
      [58, 62, 65],
      [57, 60, 64],
      [55, 58, 62],
      [55, 61, 64]
    ],
    BB = [34, 36, 33, 38, 31, 33, 34, 36],
    BA = [
      [57, 60, 62],
      [55, 60, 64],
      [55, 60, 64],
      [57, 60, 65],
      [58, 62, 65],
      [55, 60, 64],
      [57, 62, 65],
      [58, 62, 67]
    ];
  const A = [
      [0, 69, 0],
      [3, 76, 1],
      [5, 74, 1],
      [6, 72, 0],
      [10, 69, 1],
      [12, 74, 0],
      [15, 72, 1],
      [17, 70, 1],
      [18, 69, 0],
      [24, 70, 0],
      [27, 77, 1],
      [29, 76, 1],
      [30, 72, 0],
      [33, 76, 1],
      [36, 74, 0],
      [38, 72, 1],
      [39, 70, 1],
      [41, 67, 1],
      [42, 69, 0]
    ],
    Bm = {
      0: [77, 6],
      6: [76, 3],
      9: [79, 3],
      12: [72, 6],
      18: [74, 4],
      22: [72, 2],
      24: [70, 3],
      27: [74, 3],
      30: [72, 3],
      33: [76, 3],
      36: [74, 6],
      42: [79, 3],
      45: [76, 3]
    },
    Am = Object.fromEntries(A.map(([s, n, k]) => [s, [n, k]]));
  SONGS.push({
    b: 0.4,
    len: 6 * 34,
    step(t, i, B) {
      const bar = (i / 6) | 0,
        k = i % 6,
        sec = bar >> 3,
        m = bar % 8,
        isB = sec === 2,
        end = bar > 31,
        hu = () => (rnd() - 0.5) * 0.022; // A, A, B, A, and one bar to stop on
      if (end) {
        if (i === 192) {
          felt(t, 38, 0.13, 9);
          felt(t + 0.05, 57, 0.07, 8);
          felt(t + 0.1, 64, 0.06, 8);
          bow(t, 50, 8, 0.022, 420);
          bow(t, 57, 8, 0.016, 560);
        }
        if (i === 195) felt(t, 76, 0.075, 7);
        return;
      }
      const c = isB ? BA[m] : ARP[m],
        b = (isB ? BB : BASS)[m],
        soft = sec === 0 ? 0.8 : 1;
      if (k === 0) {
        felt(t + hu(), b, 0.14 * soft, 5.4);
        if (sec) {
          bow(t, c[0] - 12, 6.6 * B, 0.02, 380);
          bow(t + 0.3, c[1] - 12, 6.4 * B, 0.015, 520);
          if (isB) bow(t + 0.5, c[2], 6 * B, 0.009, 900);
        }
      }
      const p = [null, 0, 1, 2, 1, 2][k];
      if (p !== null) {
        const n = c[p] + (k === 5 && m % 2 ? 12 : 0);
        sgVoice(t + hu(), n, 2.6, (k === 3 ? 0.05 : 0.038) * soft, 'sine', 2600, 0.005);
        sgVoice(t + hu(), n, 0.9, 0.012 * soft, 'triangle', 1500, 0.003, 4);
      }
      const s = i % 48;
      if (isB) {
        const q = Bm[s];
        if (q) {
          sgVoice(t, q[0], q[1] * B + 1, 0.036, 'triangle', 1350, 0.3, -4);
          sgVoice(t + 0.02, q[0], q[1] * B + 1, 0.014, 'square', 620, 0.36, 5);
        }
        if (k === 0 && m % 2) felt(t + 0.04, c[2] + 12, 0.035, 4);
      } else {
        const q = Am[s];
        if (q && !(sec === 0 && s > 36)) {
          felt(t + 0.02 + hu(), q[0], (q[1] ? 0.085 : 0.115) * soft, 4.6);
          if (sec === 3 && !q[1]) felt(t + 0.05, q[0] - 9 + ([5, 3].includes(m) ? 1 : 0), 0.04, 4.6);
        }
      }
    }
  });
  SGN.push('Under the Eaves');
  let wetT = 0,
    spell = 0,
    gap = -999;
  setInterval(() => {
    const w = G?.wx;
    if (!w || !running || G.dead || SCH_() || G.turn || SET.music === 0 || !document.body.className.includes('play'))
      return;
    const gentle = (w.k === 1 || w.k === 2) && w.rain > 0.12 && !(w.sev > 0.1);
    if (!gentle) {
      wetT = 0;
      if (!(w.rain > 0.1)) spell = 0;
      if (SG && SG.n === 5 && w.sev > 0.3) songOff(5);
      return;
    }
    wetT++;
    const now = performance.now() / 1000;
    if (spell || wetT < 9 || SG || now - gap < 200) return;
    if (ents.some(e => e.tgt === P0 && e.hp > 0)) return;
    spell = 1;
    gap = now;
    songOn(5);
  }, 1000);
}
