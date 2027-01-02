// Slack Water: hands on a gun. A catch lets go, a magazine drags out, another knocks home, the bolt runs. Dry, short, and nothing in it rings.
const CLK = {},
  clkP = {
    // each piece is a handful of knocks and scrapes: [time, kind, ...]
    rel: [
      [0, 'k', 2600, 0.004, 0.5],
      [0.001, 'b', 420, 0.012, 0.5],
      [0.012, 'k', 1500, 0.006, 0.28]
    ],
    drag: [
      [0, 's', 0.13, 700, 1900, 0.3],
      [0.12, 'b', 260, 0.02, 0.35],
      [0.122, 'k', 1200, 0.007, 0.25]
    ],
    seat: [
      [0, 's', 0.07, 900, 1500, 0.22],
      [0.066, 'k', 1700, 0.005, 0.5],
      [0.07, 'b', 168, 0.036, 1],
      [0.07, 'b', 410, 0.016, 0.7],
      [0.072, 'k', 2900, 0.003, 0.55],
      [0.096, 'k', 3400, 0.003, 0.34],
      [0.097, 'b', 620, 0.008, 0.3]
    ],
    slap: [
      [0, 'b', 120, 0.03, 0.7],
      [0.001, 'k', 700, 0.012, 0.5]
    ],
    back: [
      [0, 's', 0.085, 1100, 2600, 0.34],
      [0.082, 'k', 2100, 0.006, 0.6],
      [0.083, 'b', 310, 0.018, 0.7]
    ],
    home: [
      [0, 's', 0.032, 1900, 1300, 0.3],
      [0.03, 'k', 2300, 0.006, 1],
      [0.031, 'b', 205, 0.03, 1],
      [0.031, 'b', 530, 0.014, 0.75],
      [0.05, 'k', 1500, 0.005, 0.25]
    ],
    shell: [
      [0, 's', 0.05, 600, 1000, 0.2],
      [0.046, 'b', 330, 0.014, 0.55],
      [0.048, 'k', 1300, 0.006, 0.4],
      [0.09, 'k', 2300, 0.003, 0.3],
      [0.091, 'b', 480, 0.008, 0.25]
    ],
    round: [
      [0, 's', 0.024, 1300, 1700, 0.14],
      [0.022, 'b', 560, 0.008, 0.36],
      [0.023, 'k', 2200, 0.003, 0.3]
    ],
    shut: [
      [0, 's', 0.03, 900, 900, 0.16],
      [0.03, 'k', 1800, 0.006, 0.8],
      [0.031, 'b', 280, 0.02, 0.9],
      [0.052, 'k', 3000, 0.002, 0.3]
    ],
    lift: [
      [0, 'k', 1900, 0.005, 0.5],
      [0.002, 'b', 440, 0.012, 0.5],
      [0.03, 's', 0.05, 1500, 1800, 0.14]
    ],
    cover: [
      [0, 'k', 1200, 0.009, 0.7],
      [0.002, 'b', 190, 0.04, 0.9],
      [0.03, 'k', 2400, 0.004, 0.3]
    ],
    belt: [
      [0, 's', 0.16, 1500, 2300, 0.16],
      [0.02, 'k', 2600, 0.002, 0.2],
      [0.05, 'k', 2300, 0.002, 0.2],
      [0.08, 'k', 2700, 0.002, 0.2],
      [0.11, 'k', 2400, 0.002, 0.2],
      [0.15, 'b', 300, 0.016, 0.5]
    ]
  };
function clkMake(k) {
  const sr = AC.sampleRate,
    n = (sr * 0.34) | 0,
    B = AC.createBuffer(1, n, sr),
    D = B.getChannelData(0),
    W2 = 6.2832 / sr;
  let sd = 7;
  const N = () => ((sd = (sd * 16807) % 2147483647), sd / 1073741823.5 - 1);
  for (const [t, ty, ...a] of clkP[k]) {
    const s = (t * sr) | 0;
    if (ty === 'b') {
      const [f, d, g] = a;
      let l = 0;
      for (let i = 0; s + i < n && i < d * 9 * sr; i++) {
        const e = Math.exp(-i / (d * sr)) * Math.min(1, i / 14);
        l += (N() - l) * 0.16;
        D[s + i] += (Math.sin(W2 * f * (1 + 0.5 * Math.exp(-i / (sr * 0.006))) * i) * 0.62 + l * 0.9) * e * g * 0.62;
      }
    } else {
      const sc = ty === 's',
        [f0, d, g] = sc ? [a[1], a[0], a[3]] : a,
        f1 = sc ? a[2] : f0;
      let y = 0,
        z = 0,
        grip = 1,
        gc = 0;
      const len = ((sc ? d : d * 9) * sr) | 0;
      for (let i = 0; s + i < n && i < len; i++) {
        const u = i / len,
          w = 2 * Math.sin(Math.min(1.2, (3.1416 * (f0 + (f1 - f0) * u)) / sr)),
          q = sc ? 0.95 : 0.62;
        if (sc && --gc <= 0) {
          gc = sr * (0.002 + (N() + 1) * 0.0035);
          grip = 0.25 + (N() + 1) * 0.5;
        }
        const x = N(),
          h = x - y - q * z;
        z += w * h;
        y += w * z;
        const e = sc ? Math.max(0, Math.sin(u * Math.PI)) ** 0.6 * grip : Math.exp(-i / (d * sr));
        D[s + i] += z * e * g * (sc ? 0.75 : 1.5);
      }
    }
  }
  let q0 = 0,
    q1 = 0;
  for (let i = 0; i < n; i++) {
    q0 += (D[i] - q0) * 0.3;
    q1 += (q0 - q1) * 0.5;
    D[i] = q1 + (D[i] - q0) * 0.12;
  } // steel in a hand, not in the air
  let p = 0;
  for (const v of D) p = Math.max(p, Math.abs(v));
  for (let i = 0; i < n; i++) D[i] = Math.tanh((D[i] / p) * 1.5) * 0.8 * Math.min(1, (n - i) / 400);
  return B;
}
let CLKON = [];
function clk(k, at, v = 1, r = 1) {
  if (AC?.state !== 'running' || !G.vol) return;
  const s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = CLK[k] ??= clkMake(k);
  s.playbackRate.value = r * R(0.95, 1.05);
  g.gain.value = v * R(0.85, 1) * 0.62;
  s.connect(g);
  g.connect(busTo('fx'));
  s.start(AC.currentTime + 0.004 + at);
  CLKON.push(s);
  s.onended = () => {
    CLKON = CLKON.filter(q => q !== s);
  };
}
// which piece of a reload makes which sound. reload.js says when
const RLCLK = {
  mag_release: 'rel',
  mag_out: 'drag',
  mag_in: 'seat',
  slap: 'slap',
  rack_back: 'back',
  rack_home: 'home',
  round_in: 'round',
  open: 'lift',
  close: 'shut',
  cover: 'cover',
  belt: 'belt'
};
eventBus.on('audio:event', d => {
  if (d?.name !== 'weapon:reload_step' || !RLCLK[d.step]) return;
  const shell = d.step === 'round_in' && GUNS[d.weapon_id]?.pel;
  clk(shell ? 'shell' : RLCLK[d.step], 0, d.force ?? 1, d.pace ?? 1);
});
{
  let was = 0;
  stepWorld.after(dt => {
    if (was > 0.12 && reload <= 0) {
      for (const s of CLKON)
        try {
          s.stop();
        } catch (e_) {
          oops(e_, 'clack');
        }
      CLKON = [];
    }
    was = reload;
  });
}
