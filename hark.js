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
eventBus.on('audio:event', d => {
  const s = audioMap[d?.name];
  if (!s || AC?.state !== 'running' || !G?.vol) return;
  s.play(AC.currentTime + 0.004, clamp(1.1 - (d.distance || 0) / s.reach, 0.04, 1) * (d.hit_player ? 1.5 : 1), d);
});
