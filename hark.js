// Slack Water: what things sound like when play only says that they happened. Nothing here changes the game; a name with no sound is silent.
let vacHum = new Map(), // the voice of each Vacant that is coming through, so that it stops when the Vacant does
  CRYPT = null;
// a big stone room for the dead to be heard in: dark, and slow to go quiet. Made once
function crypt() {
  if (CRYPT?.context === AC) return CRYPT;
  const n = Math.floor(AC.sampleRate * 1.7),
    b = AC.createBuffer(1, n, AC.sampleRate),
    d = b.getChannelData(0);
  let low = 0;
  for (let i = 0; i < n; i++) {
    const q = i / n;
    low += (Math.random() * 2 - 1 - low) * (0.34 - 0.27 * q); // the longer it rings, the duller it gets
    d[i] = low * (1 - q) ** 2.6 * Math.min(1, i / 900);
  }
  const c = AC.createConvolver();
  c.buffer = b;
  c.connect(busTo('fx'));
  return (CRYPT = c);
}
// made soon after sound is first allowed, so that the first ghost does not cost a frame
{
  const early = setInterval(() => {
    if (AC?.state !== 'running') return;
    clearInterval(early);
    crypt();
  }, 2500);
}
function inCrypt(wet, dry = 0.6) {
  const g = AC.createGain(),
    w = AC.createGain(),
    d = AC.createGain();
  w.gain.value = wet;
  d.gain.value = dry;
  g.connect(w);
  w.connect(crypt());
  g.connect(d);
  d.connect(busTo('fx'));
  return g;
}
// level over time, as [seconds, level] pairs
function shape(p, t, L) {
  p.setValueAtTime(L[0][1], t + L[0][0]);
  for (const [at, v] of L.slice(1)) p.linearRampToValueAtTime(v, t + at);
}
// a throat with nobody in it: rough low notes, never quite in tune with each other, through the shape of an open mouth
function moan(out, t, T, f0, f1, L, mouth) {
  const g = AC.createGain();
  shape(g.gain, t, L);
  g.connect(out);
  const M = mouth.map(([f, to, a, q]) => {
    const b = AC.createBiquadFilter(),
      k = AC.createGain();
    b.type = 'bandpass';
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    b.frequency.linearRampToValueAtTime(to, t + T);
    k.gain.value = a;
    b.connect(k);
    k.connect(g);
    return b;
  });
  const sway = AC.createOscillator(),
    by = AC.createGain();
  sway.frequency.value = 4.1 + rnd();
  by.gain.value = 26; // cents
  sway.connect(by);
  for (const m of [1, 1.013, 1.189, 0.5]) {
    const o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0 * m, t);
    o.frequency.linearRampToValueAtTime(f1 * m, t + T);
    by.connect(o.detune);
    for (const b of M) o.connect(b);
    o.start(t);
    o.stop(t + T + 0.05);
  }
  sway.start(t);
  sway.stop(t + T + 0.05);
}
// air through the same mouth
function breath(out, t, T, f, to, q, L) {
  const s = AC.createBufferSource(),
    b = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noise;
  s.loop = true;
  b.type = 'bandpass';
  b.Q.value = q;
  b.frequency.setValueAtTime(f, t);
  b.frequency.linearRampToValueAtTime(to, t + T);
  shape(g.gain, t, L);
  s.connect(b);
  b.connect(g);
  g.connect(out);
  s.start(t, rnd());
  s.stop(t + T + 0.05);
}
const audioMap = {
  'creature:vacant_warp': {
    reach: 640,
    play: (t, v, d) => {
      const out = inCrypt(d.state === 'in' ? 1.5 : 2);
      if (d.state !== 'in') {
        // let go: a groan sinking away, its breath going out after it, and a door shutting a long way down
        moan(
          out,
          t,
          1,
          92,
          58,
          [
            [0, 0],
            [0.07, 0.42 * v],
            [0.4, 0.2 * v],
            [1, 0]
          ],
          [
            [520, 300, 1, 5],
            [900, 640, 0.5, 7],
            [2300, 1900, 0.1, 8]
          ]
        );
        breath(out, t, 0.9, 1100, 330, 1.6, [
          [0, 0],
          [0.1, 0.3 * v],
          [0.9, 0]
        ]);
        breath(out, t, 0.35, 90, 60, 0.8, [
          [0, 0],
          [0.015, 1.1 * v],
          [0.35, 0]
        ]);
        return;
      }
      // drawn in: everything swells toward the moment it throws, like a breath played backward, then stops dead
      const T = d.duration_s || 1.5;
      moan(
        out,
        t,
        T,
        61,
        73,
        [
          [0, 0],
          [0.06, 0.15 * v],
          [T * 0.35, 0.18 * v],
          [T * 0.9, 0.5 * v],
          [T * 0.97, 0]
        ],
        [
          [310, 620, 1, 5],
          [780, 1050, 0.55, 7],
          [2250, 2500, 0.12, 8]
        ]
      );
      breath(out, t, T, 380, 1500, 1.3, [
        [0, 0],
        [T * 0.5, 0.08 * v],
        [T * 0.92, 0.36 * v],
        [T * 0.97, 0]
      ]);
      // whispers under it: no words, only the shape of them
      for (let i = 0, at = 0.12; at < T * 0.8; i++, at += 0.09 + rnd() * 0.13)
        breath(out, t + at, 0.1, 2000 + rnd() * 1700, 1700 + rnd() * 1500, 4, [
          [0, 0],
          [0.03, (0.1 + 0.02 * i) * v],
          [0.1, 0]
        ]);
      if (vacHum.size > 12) vacHum = new Map();
      vacHum.set(d.creature_id, out);
    }
  },
  'creature:vacant_shot': {
    reach: 640,
    play: (t, v, d) => {
      if (d.stage === 'unseen') {
        // spat from the dark, dry and close
        const o = inCrypt(0.5, 0.7);
        breath(o, t, 0.11, 950 + rnd() * 300, 420, 1.8, [
          [0, 0],
          [0.012, 0.3 * v],
          [0.11, 0]
        ]);
        return;
      }
      const out = inCrypt(1.3, 0.8);
      moan(
        out,
        t,
        0.42,
        118,
        66,
        [
          [0, 0],
          [0.02, 0.6 * v],
          [0.42, 0]
        ],
        [
          [760, 380, 1, 3],
          [1250, 800, 0.6, 5]
        ]
      );
      breath(out, t, 0.5, 1300, 260, 0.9, [
        [0, 0],
        [0.03, 0.6 * v],
        [0.5, 0]
      ]);
    }
  },
  // a bucket of something thick hitting the floor: the slap, the body of it, then it slides and drips. No note in it anywhere
  'creature:vacant_defeat': {
    reach: 760,
    play: (t, v, d) => {
      vacHum.get(d.creature_id)?.gain.setTargetAtTime(0, t, 0.02);
      vacHum.delete(d.creature_id);
      layerN(t, 1500, 0.05, 0.75 * v, 'lowpass');
      layerN(t, 260, 0.2, 1.1 * v, 'lowpass');
      layerT(t, 105, 0.13, 0.4 * v, 'sine', 48);
      for (let i = 0; i < 9; i++)
        layerN(
          t + 0.03 + i * 0.03 + rnd() * 0.025,
          420 + rnd() * 1300,
          0.035 + rnd() * 0.05,
          (0.6 - i * 0.045) * v,
          'bandpass',
          2.5
        );
      sweep(t + 0.09, 1150, 260, 0.34, 0.5 * v, 2.2);
      sweep(t + 0.36, 340, 780, 0.15, 0.24 * v, 4);
      for (let i = 0; i < 5; i++)
        layerN(t + 0.5 + i * 0.12 + rnd() * 0.08, 700 + rnd() * 900, 0.03, (0.2 - i * 0.03) * v, 'bandpass', 6);
    }
  },
  'loot:sac_burst': {
    reach: 300,
    play: (t, v) => {
      layerN(t, 900, 0.05, 0.5 * v, 'lowpass');
      sweep(t + 0.02, 420, 1250, 0.16, 0.4 * v, 3);
      for (let i = 0; i < 4; i++) layerN(t + 0.12 + i * 0.05, 600 + rnd() * 900, 0.04, 0.25 * v, 'bandpass', 4);
      layerT(t + 0.22, 1480, 0.5, 0.07 * v, 'triangle');
      layerT(t + 0.27, 2217, 0.5, 0.05 * v, 'sine');
    }
  },
  'loot:drift_break': {
    reach: 300,
    play: (t, v) => {
      layerT(t, 660, 0.5, 0.12 * v, 'sine', 990);
      for (let i = 0; i < 7; i++) layerT(t + 0.28 + i * 0.045, 1700 + rnd() * 2200, 0.12, 0.05 * v, 'triangle');
      layerN(t + 0.26, 5200, 0.06, 0.25 * v, 'highpass');
    }
  },
  'magic:recharge': {
    reach: 300,
    play: (t, v) => {
      for (let i = 0; i < 4; i++) layerT(t + i * 0.07, 330 * 1.26 ** i, 0.16, 0.08 * v, 'triangle');
    }
  },
  'magic:charge_start': {
    reach: 620,
    play: (t, v) => {
      layerT(t, 90, 0.85, 0.13 * v, 'sawtooth', 420);
      layerN(t + 0.1, 2600, 0.7, 0.07 * v, 'bandpass', 5);
    }
  },
  'magic:pulse': {
    reach: 760,
    play: (t, v) => {
      layerN(t, 3800, 0.08, 0.45 * v, 'highpass');
      layerT(t, 820, 0.3, 0.16 * v, 'sawtooth', 95);
      layerT(t, 64, 0.45, 0.4 * v, 'sine', 40);
    }
  },
  'magic:pulse_crackle': {
    reach: 520,
    play: (t, v) => {
      layerN(t, 4600, 0.03, 0.16 * v, 'highpass');
      layerT(t, 112, 0.3, 0.06 * v, 'sawtooth', 128);
    }
  },
  'magic:pulse_hit': {
    reach: 620,
    play: (t, v) => {
      for (let i = 0; i < 3; i++) layerN(t + i * 0.04, 4200 + i * 600, 0.03, 0.26 * v, 'highpass');
      layerT(t, 950, 0.18, 0.1 * v, 'square', 240);
    }
  },
  'magic:pulse_end': {
    reach: 520,
    play: (t, v) => {
      layerN(t, 2400, 0.16, 0.2 * v);
      layerT(t, 300, 0.2, 0.06 * v, 'sine', 80);
    }
  },
  'magic:denied': { reach: 300, play: (t, v) => layerT(t, 170, 0.12, 0.1 * v, 'square', 120) },
  'creature:venom_windup': {
    reach: 620,
    play: (t, v) => {
      for (let i = 0; i < 8; i++) layerN(t + i * 0.055, 2100 + i * 190, 0.03, 0.2 * v, 'bandpass', 7);
      layerT(t, 120, 0.46, 0.12 * v, 'sawtooth', 210);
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
  },
  'ui:task_glow': { reach: 1, play: (t, v) => layerT(t, 620, 0.07, 0.035 * v, 'sine', 540) },
  'world:fire_stick': { reach: 480, play: (t, v) => FOLEY.wood(t, 0.75 * v) },
  'world:fire_laid': {
    reach: 480,
    play: (t, v) => {
      FOLEY.wood(t, 0.6 * v);
      layerN(t + 0.05, 700, 0.22, 0.14 * v, 'lowpass');
    }
  },
  'player:flashlight_low': { reach: 1, play: (t, v) => layerT(t, 360, 0.3, 0.09 * v, 'triangle', 250) },
  'player:flashlight_empty': { reach: 1, play: (t, v) => layerT(t, 240, 0.7, 0.13 * v, 'triangle', 60) },
  'player:flashlight_dead_click': { reach: 1, play: (t, v) => layerN(t, 1900, 0.03, 0.22 * v, 'bandpass', 3) },
  'player:flashlight_recharge': {
    reach: 1,
    play: (t, v) => {
      layerN(t, 1500, 0.05, 0.3 * v, 'bandpass', 3);
      layerT(t + 0.08, 300, 0.22, 0.1 * v, 'triangle', 520);
    }
  },
  'inventory:tool_recharge': {
    reach: 480,
    play: (t, v) => {
      layerN(t, 1700, 0.03, 0.4 * v, 'bandpass', 1.4);
      layerT(t + 0.09, 220, 0.34, 0.12 * v, 'triangle', 660);
      layerT(t + 0.4, 1320, 0.09, 0.07 * v, 'sine');
    }
  },
  'robot:fire': {
    reach: 560,
    play: (t, v) => {
      layerN(t, 1500, 0.035, 0.5 * v, 'bandpass', 0.9);
      layerN(t, 420, 0.07, 0.34 * v, 'lowpass');
      layerT(t, 190, 0.05, 0.26 * v, 'triangle', 84);
    }
  },
  'robot:alert': {
    reach: 340,
    play: (t, v) => {
      layerT(t, 150, 0.14, 0.13 * v, 'sawtooth', 240);
      layerN(t, 620, 0.1, 0.1 * v, 'bandpass', 1.2);
    }
  },
  'robot:hit': {
    reach: 420,
    play: (t, v) => {
      layerN(t, 760, 0.05, 0.4 * v, 'bandpass', 1);
      layerT(t, 140, 0.07, 0.24 * v, 'triangle', 88);
    }
  },
  'robot:break': {
    reach: 620,
    play: (t, v) => {
      layerN(t, 480, 0.3, 0.6 * v, 'lowpass');
      layerT(t, 210, 0.7, 0.26 * v, 'sawtooth', 38);
      layerN(t + 0.16, 620, 0.1, 0.34 * v, 'bandpass', 0.8);
      layerN(t + 0.34, 360, 0.12, 0.28 * v, 'lowpass');
    }
  },
  'robot:start': {
    reach: 340,
    play: (t, v) => {
      layerT(t, 62, 0.7, 0.2 * v, 'sawtooth', 168);
      layerN(t + 0.62, 540, 0.06, 0.34 * v, 'bandpass', 0.9);
    }
  },
  'robot:repair': {
    reach: 340,
    play: (t, v) => {
      for (let i = 0; i < 4; i++) layerN(t + i * 0.15, 560, 0.04, 0.3 * v, 'bandpass', 1);
      layerT(t + 0.62, 96, 0.3, 0.2 * v, 'triangle', 168);
    }
  },
  'creature:scute_burrow': {
    reach: 620,
    play: (t, v, d) => {
      const k = v * (d.intensity || 1);
      layerN(t, 170, 0.46, 0.5 * k, 'lowpass');
      layerT(t, 46, 0.4, 0.3 * k, 'triangle', 34);
      for (let i = 0; i < 4; i++) strikeStone(t + 0.05 + i * 0.09 + rnd() * 0.05, 0.16 * k);
    }
  },
  'creature:scute_rise': {
    reach: 760,
    play: (t, v, d) => {
      const T = d.duration_s || 0.85;
      layerT(t, 38, T, 0.55 * v, 'sawtooth', 92);
      layerN(t, 240, T, 0.45 * v, 'lowpass');
      for (let i = 0; i < 11; i++) strikeStone(t + T * (i / 11) ** 0.7, (0.1 + i * 0.022) * v);
    }
  },
  'creature:scute_breach': {
    reach: 900,
    play: (t, v) => {
      layerT(t, 104, 0.5, 0.9 * v, 'triangle', 30);
      layerN(t, 1100, 0.3, 0.8 * v, 'lowpass');
      for (let i = 0; i < 9; i++) strikeStone(t + 0.12 + i * 0.05 + rnd() * 0.05, 0.22 * v);
      for (let i = 0; i < 6; i++) layerT(t + 0.1 + i * 0.07, 96 - i * 6, 0.1, 0.34 * v, 'sawtooth', 50);
    }
  },
  'creature:scute_windup': {
    reach: 520,
    play: (t, v, d) => {
      layerN(t, 700, d.duration_s || 0.5, 0.3 * v, 'bandpass', 2);
      layerT(t, 88, d.duration_s || 0.5, 0.3 * v, 'sawtooth', 150);
    }
  },
  'creature:scute_gore': {
    reach: 520,
    play: (t, v) => {
      layerT(t, 150, 0.16, 0.8 * v, 'triangle', 44);
      layerN(t, 1400, 0.07, 0.6 * v, 'bandpass', 1.2);
      layerN(t + 0.03, 420, 0.2, 0.5 * v, 'lowpass');
    }
  },
  'creature:scute_flee': {
    reach: 760,
    play: (t, v) => {
      layerT(t, 210, 0.9, 0.3 * v, 'sawtooth', 58);
      layerN(t + 0.1, 380, 0.8, 0.4 * v, 'lowpass');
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
// one paving stone knocking on the next
function strikeStone(t, v) {
  layerN(t, 1500 + rnd() * 1300, 0.022, v, 'bandpass', 3);
  layerT(t, 260 + rnd() * 160, 0.04, v * 0.5, 'triangle', 150);
}
// The map drawing nearer or away: air moving over paper, with a low warm note leaning up or down under it. How far in you are sets
// the pitch, so a long zoom climbs. The breath before it always gives way, so there is never more than one.
let mapAir = null;
function mapBreath(t, v, { level = 0.5, step = 0 }, way) {
  const len = 0.34,
    f = 1.7 ** level,
    out = AC.createGain(),
    air = AC.createBufferSource(),
    band = AC.createBiquadFilter(),
    hush = AC.createGain(),
    from = (way > 0 ? 420 : 900) * f,
    to = (way > 0 ? 1150 : 340) * f;
  mapAir?.gain.cancelScheduledValues(t);
  mapAir?.gain.setTargetAtTime(0, t, 0.045);
  mapAir = out;
  out.gain.setValueAtTime((v * 0.9) / (1 + step * 0.16), t);
  out.connect(busTo('fx'));
  const swell = (g, top, up) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(top, t + up);
    g.gain.setTargetAtTime(0, t + up, (len - up) / 4);
  };
  air.buffer = noise;
  band.type = 'bandpass';
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(from, t);
  band.frequency.exponentialRampToValueAtTime(to, t + len * 0.8);
  swell(hush, 0.16, 0.07);
  air.connect(band).connect(hush).connect(out);
  air.start(t, rnd());
  air.stop(t + len + 0.1);
  for (const [n, a] of [
    [1, 0.075],
    [1.5, 0.03]
  ]) {
    const o = AC.createOscillator(),
      g = AC.createGain(),
      h = 165 * n * f;
    o.frequency.setValueAtTime(way > 0 ? h : h * 1.19, t);
    o.frequency.exponentialRampToValueAtTime(way > 0 ? h * 1.19 : h * 0.94, t + len * 0.7);
    swell(g, a, 0.05);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.1);
  }
}
Object.assign(audioMap, {
  'ui:map_zoom_in': { reach: 1, title: 1, play: (t, v, d) => mapBreath(t, v, d, 1) },
  'ui:map_zoom_out': { reach: 1, title: 1, play: (t, v, d) => mapBreath(t, v, d, -1) }
});
eventBus.on('audio:event', d => {
  const s = audioMap[d?.name];
  // title: heard before there is a game, too
  if (!s || AC?.state !== 'running' || !(G ? G.vol : s.title)) return;
  s.play(AC.currentTime + 0.004, clamp(1.1 - (d.distance || 0) / s.reach, 0.04, 1) * (d.hit_player ? 1.5 : 1), d);
});
