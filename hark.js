// Slack Water: what things sound like when play only says that they happened. Nothing here changes the game; a name with no sound is silent.
const audioMap = {
  'creature:venom_windup': {
    reach: 620,
    play: (t, v) => {
      for (let i = 0; i < 8; i++) layerN(t + i * 0.055, 2100 + i * 190, 0.03, 0.2 * v, 'bandpass', 7);
      layerT(t, 120, 0.46, 0.12 * v, 'sawtooth', 210);
    }
  },
  // a weight set down on a wooden floor, its small settle, and a breath let out
  'player:level_up': {
    reach: 1,
    play: (t, v) => {
      layerT(t, 148, 0.22, 0.2 * v, 'sine', 96);
      layerT(t, 318, 0.11, 0.24 * v, 'triangle', 236);
      layerN(t, 620, 0.09, 1.1 * v, 'bandpass', 0.8);
      layerN(t, 2400, 0.016, 0.2 * v, 'bandpass', 1.5);
      layerT(t + 0.13, 262, 0.06, 0.08 * v, 'triangle', 210);
      layerN(t + 0.13, 900, 0.035, 0.24 * v, 'bandpass', 0.9);
      for (let i = 0; i < 6; i++)
        layerN(t + 0.16 + i * 0.07, 760 - i * 70, 0.3, 0.14 * v * Math.sin(((i + 1) / 7) * 3.1416), 'bandpass', 0.6);
    }
  },
  'progress:skill_up': { reach: 1, play: (t, v) => punchSteel(t, v) },
  'creature:venom_needle': {
    reach: 620,
    play: (t, v) => {
      layerN(t, 4200, 0.035, 0.22 * v, 'bandpass', 3);
      layerT(t, 980 + rnd() * 160, 0.06, 0.1 * v, 'triangle', 340);
    }
  },
  'creature:venom_shatter': {
    reach: 480,
    play: (t, v) => {
      layerN(t, 5200, 0.03, 0.13 * v, 'highpass');
      for (let i = 0; i < 3; i++) layerT(t + i * 0.012, 2600 + rnd() * 1700, 0.05, 0.035 * v, 'sine');
    }
  }
};
// A steel punch driven into a tag that lies on a wooden bench: the tip finds its place, the blow, the hammer's small
// second touch, and the filings coming down. The modes of the steel are out of tune with each other and die at once, so nothing in it is a note.
const PUNCH = {
    blow: 0.055, // seconds from the press to the blow; the picture in handy.js lands on the same moment
    gain: 0.8,
    wood: [
      [82, 0.045, 0.34],
      [176, 0.034, 0.8],
      [287, 0.026, 0.85],
      [463, 0.016, 0.6]
    ], // pitch, decay, loudness
    steel: [
      [947, 0.02, 0.2],
      [1613, 0.015, 0.17],
      [2741, 0.011, 0.13],
      [4127, 0.007, 0.08]
    ]
  },
  punchBuf = [];
let punchN = 0;
function punchMake(n) {
  const sr = AC.sampleRate,
    B = AC.createBuffer(1, (sr * 0.5) | 0, sr),
    D = B.getChannelData(0);
  let sd = 11 + n * 97;
  const N = () => ((sd = (sd * 16807) % 2147483647), sd / 1073741823.5 - 1),
    off = 1 + (n - 1) * 0.035, // three blows, no two alike
    at = (t, d, f) => {
      const s = (t * sr) | 0;
      for (let i = 0; i < d * sr && s + i < D.length; i++) D[s + i] += f(i / sr);
    },
    knock = (t, g, k) => {
      for (const [f, d, a] of PUNCH.wood)
        at(
          t,
          d * 8,
          u =>
            Math.sin(6.2832 * f * off * (u + 0.004 * (1 - Math.exp(-u / 0.012)))) *
            Math.exp(-u / (d * k)) *
            Math.min(1, u * 1500) *
            a *
            g
        );
      for (const [f, d, a] of PUNCH.steel)
        at(t, d * 8, u => Math.sin(6.2832 * f * off * u) * Math.exp(-u / (d * k)) * a * g);
      let l = 0;
      at(t, 0.05, u => ((l += (N() - l) * 0.3), l * Math.exp(-u / 0.009) * 2.4 * g));
      at(t, 0.008, u => N() * Math.exp(-u / 0.0012) * 0.55 * g);
    };
  let y = 0,
    grip = 1;
  at(0.004, 0.044, u => {
    if (N() > 0.985) grip = 0.3 + (N() + 1) * 0.4;
    const x = N(),
      h = x - y;
    y = x;
    return h * grip * 0.035 * Math.sin((u / 0.044) * 3.1416);
  });
  knock(PUNCH.blow, 1, 1);
  knock(PUNCH.blow + 0.088 + n * 0.007, 0.13, 0.6);
  for (let i = 0; i < 13; i++) {
    const f = 2300 + (N() + 1) * 1500,
      g = 0.016 + (N() + 1) * 0.014;
    at(
      PUNCH.blow + 0.13 + i * 0.018 + N() * 0.012,
      0.012,
      u => (N() * 0.6 + Math.sin(6.2832 * f * u)) * Math.exp(-u / 0.002) * g * (1 - i / 16)
    );
  }
  let p = 0;
  for (let i = 0; i < D.length; i++) D[i] = Math.tanh(D[i] * 1.3) * Math.min(1, (D.length - i) / 500);
  for (const q of D) p = Math.max(p, Math.abs(q));
  for (let i = 0; i < D.length; i++) D[i] *= 0.95 / p;
  return B;
}
function punchSteel(t, v) {
  const n = punchN++ % 3,
    s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = punchBuf[n] ??= punchMake(n);
  g.gain.value = PUNCH.gain * v;
  s.connect(g);
  g.connect(busTo('fx'));
  s.start(t);
}
// the three blows are worked out soon after the first touch, one at a time, so that the first point is not late on a slow phone
addEventListener('pointerup', function warm() {
  if (!AC) return;
  removeEventListener('pointerup', warm);
  for (let n = 0; n < 3; n++) setTimeout(() => (punchBuf[n] ??= punchMake(n)), 1500 + n * 500);
});
eventBus.on('audio:event', d => {
  const s = audioMap[d?.name];
  if (!s || AC?.state !== 'running' || !G?.vol) return;
  s.play(AC.currentTime + 0.004, clamp(1.1 - (d.distance || 0) / s.reach, 0.04, 1) * (d.hit_player ? 1.5 : 1));
});
