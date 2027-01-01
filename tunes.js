// Slack Water: the title music. Three pieces take turns: the slow one in D minor from menu.js, and the two below. One is
// drawn at random when you arrive, and another when it ends. Everything is played live; the guitars are plucked strings,
// worked out sample by sample.

/* ---------- a plucked string: a burst of noise going round a loop that wears it down ---------- */
const STRRATE = 30000,
  STRUNG = new Map(),
  GUITARS = {
    // bright: how much edge the pick leaves. ring: seconds to die away. pick: where along the string it is plucked
    nylon: { bright: 0.22, ring: 3.6, pick: 0.27, dull: 0.5, len: 3.2, body: 2.6 },
    felt: { bright: 0.07, ring: 5, pick: 0.42, dull: 0.5, len: 4.4, body: 1.5 }, // the side of a thumb, through a cloth
    twang: { bright: 0.92, ring: 5, pick: 0.12, dull: 0.26, len: 4, body: 0.9 },
    upright: { bright: 0.16, ring: 1.6, pick: 0.3, dull: 0.5, len: 1.8, body: 2.5 }
  };
function strung(kind, n) {
  const id = kind + n,
    had = STRUNG.get(id);
  if (had) return had;
  const { bright, ring, pick, dull, len, body } = GUITARS[kind],
    f = NOTE(n),
    N = (STRRATE * len) | 0,
    out = new Float32Array(N),
    period = STRRATE / f - dull,
    M = Math.floor(period - 0.2),
    frac = period - M,
    C = (1 - frac) / (1 + frac),
    loss = 10 ** (-3 / (f * ring)),
    line = new Float32Array(M),
    raw = new Float32Array(M),
    off = Math.max(1, Math.round(M * pick));
  let lp = 0;
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < M; i++) {
      if (!k) raw[i] = Math.random() * 2 - 1;
      lp += (raw[i] - lp) * bright;
      line[i] = lp;
    }
  raw.set(line);
  let mean = 0;
  for (let i = 0; i < M; i++) {
    line[i] = raw[i] - raw[(i + off) % M];
    mean += line[i] / M;
  }
  for (let i = 0; i < M; i++) line[i] -= mean;
  let p = 0,
    box = 0,
    was = 0,
    ax = 0,
    ay = 0,
    peak = 0;
  for (let i = 0; i < N; i++) {
    const x = line[p],
      y = (x * (1 - dull) + was * dull) * loss,
      z = C * y + ax - C * ay; // the part of a sample the loop cannot be cut to
    was = x;
    ax = y;
    ay = z;
    line[p] = z;
    p = p + 1 === M ? 0 : p + 1;
    box += (x - box) * 0.045; // what the wood adds: everything under about 200 Hz
    out[i] = x + box * body;
    if (Math.abs(out[i]) > peak) peak = Math.abs(out[i]);
  }
  for (let i = 0; i < N; i++) out[i] *= Math.min(1, i / 40) * Math.min(1, (N - i) / 3000) * (0.8 / peak);
  const b = AC.createBuffer(1, N, STRRATE);
  b.copyToChannel(out, 0);
  STRUNG.set(id, b);
  return b;
}

/* ---------- the players ---------- */
const fading = (t, atk, hold, d, a) => {
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + atk);
  g.gain.setValueAtTime(a, t + Math.max(atk, hold));
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  return g;
};
const seat = (node, pan, wet) => {
  // a chair on the stage: left or right, near or far
  const s = AC.createStereoPanner(),
    w = AC.createGain();
  s.pan.value = pan;
  w.gain.value = wet;
  node.connect(s);
  s.connect(MU.out);
  s.connect(w);
  w.connect(MU.rev);
};
function strum(kind, t, n, a, { d = 3, pan = 0, wet = 0.5, slide = 0, shake = 0, soft = 0 } = {}) {
  const s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = strung(kind, n);
  if (slide) {
    s.detune.setValueAtTime(slide * 100, t);
    s.detune.linearRampToValueAtTime(0, t + 0.11);
  }
  if (shake) {
    // the bar on the bridge, once the note is ringing
    const o = AC.createOscillator(),
      w = AC.createGain();
    o.frequency.value = 5.1;
    w.gain.setValueAtTime(0, t + 0.3);
    w.gain.linearRampToValueAtTime(shake, t + 0.9);
    o.connect(w);
    w.connect(s.detune);
    o.start(t);
    o.stop(t + d + 0.2);
  }
  MU.wow?.connect(s.detune);
  if (soft) {
    // no click at the front of the note, and no scrape on top of it
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(a, t + soft);
  } else g.gain.setValueAtTime(a, t);
  g.gain.setValueAtTime(a, t + Math.max(0.05, d - 0.35));
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  if (soft) {
    const q = AC.createBiquadFilter();
    q.type = 'lowpass';
    q.Q.value = 0.3;
    q.frequency.value = 1300;
    s.connect(q);
    q.connect(g);
  } else s.connect(g);
  if (kind === 'twang') g.connect(MU.amp);
  else seat(g, pan, wet);
  s.start(t);
  s.stop(t + d + 0.05);
}
function bowed(t, n, d, a, { cut = 900, atk = 0.5, pan = 0, wet = 0.8, shake = 5, from = 0 } = {}) {
  const q = AC.createBiquadFilter(),
    g = fading(t, atk, d - 0.5, d + 0.5, a),
    v = AC.createOscillator(),
    vg = AC.createGain();
  q.type = 'lowpass';
  q.Q.value = 0.4;
  q.frequency.setValueAtTime(cut * 0.6, t);
  q.frequency.linearRampToValueAtTime(cut, t + atk * 1.4);
  v.frequency.value = 4.9 + rnd() * 0.5;
  vg.gain.setValueAtTime(0, t);
  vg.gain.linearRampToValueAtTime(shake, t + Math.min(d * 0.6, 1.1));
  v.connect(vg);
  for (const k of [-6, 5]) {
    const o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(NOTE(n + from), t);
    if (from) o.frequency.exponentialRampToValueAtTime(NOTE(n), t + 0.34);
    o.detune.value = k;
    vg.connect(o.detune);
    o.connect(q);
    o.start(t);
    o.stop(t + d + 0.6);
  }
  q.connect(g);
  seat(g, pan, wet);
  v.start(t);
  v.stop(t + d + 0.6);
}
function hum(t, n, d, a, { pan = 0, wet = 1, atk = 0.22 } = {}) {
  // somebody humming a room away: nearly a plain tone, with a breath in front and a slow waver
  const g = fading(t, atk, d - 0.2, d + 0.9, a),
    v = AC.createOscillator(),
    vg = AC.createGain();
  v.frequency.value = 4.3;
  vg.gain.setValueAtTime(0, t);
  vg.gain.linearRampToValueAtTime(5, t + Math.min(d * 0.7, 1.4));
  v.connect(vg);
  for (const [k, w] of [
    [1, 1],
    [2, 0.13],
    [3, 0.04]
  ]) {
    const o = AC.createOscillator(),
      m = AC.createGain();
    o.frequency.value = NOTE(n) * k;
    m.gain.value = w;
    vg.connect(o.detune);
    MU.wow?.connect(o.detune);
    o.connect(m);
    m.connect(g);
    o.start(t);
    o.stop(t + d + 1);
  }
  seat(g, pan, wet);
  v.start(t);
  v.stop(t + d + 1);
}
function haze(t, n, d, a, pan = 0) {
  // a chord with no beginning: two slow tones a hair apart that swell in and leak into the next
  const q = AC.createBiquadFilter(),
    g = fading(t, d * 0.4, d * 0.65, d * 1.35, a);
  q.type = 'lowpass';
  q.Q.value = 0.3;
  q.frequency.value = 520;
  for (const k of [-5, 4]) {
    const o = AC.createOscillator();
    o.type = 'triangle';
    o.frequency.value = NOTE(n);
    o.detune.value = k;
    MU.wow?.connect(o.detune);
    o.connect(q);
    o.start(t);
    o.stop(t + d * 1.35 + 0.1);
  }
  q.connect(g);
  seat(g, pan, 1);
}
function lapping(t, d, a, pan = 0) {
  // water coming up a shore and going back
  const s = AC.createBufferSource(),
    q = AC.createBiquadFilter(),
    g = fading(t, d * 0.45, d * 0.5, d, a);
  s.buffer = noise;
  s.loop = true;
  q.type = 'lowpass';
  q.Q.value = 0.2;
  q.frequency.setValueAtTime(240, t);
  q.frequency.linearRampToValueAtTime(620, t + d * 0.45);
  q.frequency.linearRampToValueAtTime(220, t + d);
  s.connect(q);
  q.connect(g);
  seat(g, pan, 0.3);
  s.start(t, rnd() * 0.5);
  s.stop(t + d + 0.05);
}
function thump(t, a, f0 = 84, f1 = 42) {
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + 0.12);
  g.gain.setValueAtTime(a, t);
  g.gain.exponentialRampToValueAtTime(0.0004, t + 0.36);
  o.connect(g);
  seat(g, 0, 0.18);
  o.start(t);
  o.stop(t + 0.4);
}
function swish(t, a, d, f = 1900, pan = 0.15) {
  const s = AC.createBufferSource(),
    q = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noise;
  q.type = 'bandpass';
  q.frequency.value = f;
  q.Q.value = 0.55;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0004, t + d);
  s.connect(q);
  q.connect(g);
  seat(g, pan, 0.25);
  s.start(t, rnd() * 0.5);
  s.stop(t + d + 0.05);
}

/* ---------- the pieces. A step is an eighth note, eight to the bar ---------- */
// a tune is written bar by bar: [step, note, steps held]
const sung = (T, bar, k) => T[bar]?.filter(q => q[0] === k) || [];
const PORCH = {
    // bass, its answer, then the four strings the fingers find
    A: [
      [38, 45, 57, 62, 64, 66],
      [37, 45, 57, 61, 64, 69],
      [35, 42, 57, 62, 66, 69],
      [31, 43, 59, 62, 66, 69],
      [38, 45, 57, 62, 66, 69],
      [37, 45, 57, 61, 64, 69],
      [31, 43, 59, 62, 66, 71],
      [31, 43, 58, 62, 64, 67]
    ],
    B: [
      [40, 47, 55, 59, 62, 67],
      [33, 45, 57, 62, 64, 67],
      [42, 49, 57, 61, 64, 69],
      [35, 42, 57, 62, 66, 69],
      [31, 43, 59, 62, 67, 71],
      [42, 45, 57, 62, 66, 69],
      [40, 47, 55, 59, 64, 67],
      [33, 45, 57, 61, 64, 67]
    ],
    tuneA: [
      [
        [2, 66, 3],
        [5, 64, 1],
        [6, 62, 2]
      ],
      [
        [0, 61, 5],
        [6, 57, 2]
      ],
      [
        [0, 59, 3],
        [3, 62, 1],
        [4, 66, 4]
      ],
      [
        [0, 64, 2],
        [2, 62, 6]
      ],
      [
        [2, 66, 3],
        [5, 69, 3]
      ],
      [
        [0, 64, 5],
        [6, 61, 2]
      ],
      [
        [0, 62, 3],
        [3, 59, 1],
        [4, 57, 4]
      ],
      [
        [0, 58, 4],
        [4, 57, 4]
      ]
    ],
    tuneB: [
      [
        [0, 71, 4],
        [4, 67, 4]
      ],
      [
        [0, 69, 3],
        [3, 67, 1],
        [4, 64, 4]
      ],
      [
        [0, 69, 4],
        [4, 64, 4]
      ],
      [[0, 66, 7]],
      [
        [0, 67, 3],
        [3, 66, 1],
        [4, 62, 4]
      ],
      [
        [0, 69, 4],
        [4, 66, 4]
      ],
      [
        [0, 67, 2],
        [2, 66, 2],
        [4, 64, 4]
      ],
      [[0, 61, 7]]
    ]
  },
  MILE = {
    A: [
      [28, 52, 59, 64, 67],
      [28, 52, 59, 64, 67],
      [36, 52, 60, 64, 67],
      [35, 51, 57, 63, 66],
      [28, 52, 59, 64, 67],
      [33, 52, 57, 60, 64],
      [29, 53, 57, 60, 65],
      [35, 51, 57, 63, 66]
    ],
    B: [
      [36, 52, 60, 64, 67],
      [31, 50, 59, 62, 67],
      [33, 52, 57, 60, 64],
      [28, 52, 59, 64, 67],
      [36, 52, 60, 64, 67],
      [38, 54, 57, 62, 66],
      [28, 52, 59, 64, 67],
      [28, 52, 59, 64, 67]
    ],
    tuneA: [
      [
        [0, 52, 3],
        [3, 55, 1],
        [4, 59, 4]
      ],
      [
        [0, 58, 1],
        [1, 57, 1],
        [2, 55, 2],
        [4, 52, 4]
      ],
      [
        [0, 55, 3],
        [3, 52, 1],
        [4, 48, 4]
      ],
      [
        [0, 51, 2],
        [2, 54, 2],
        [4, 47, 4]
      ],
      [
        [0, 52, 3],
        [3, 59, 1],
        [4, 64, 4]
      ],
      [
        [0, 62, 1],
        [1, 60, 1],
        [2, 57, 6]
      ],
      [
        [0, 57, 2],
        [2, 53, 2],
        [4, 60, 4]
      ],
      [
        [0, 59, 3],
        [3, 57, 1],
        [4, 54, 2],
        [6, 51, 2]
      ]
    ],
    tuneB: [
      [
        [0, 64, 6],
        [6, 62, 2]
      ],
      [[0, 59, 8]],
      [
        [0, 60, 4],
        [4, 64, 4]
      ],
      [[0, 59, 8]],
      [
        [0, 67, 4],
        [4, 64, 4]
      ],
      [
        [0, 66, 6],
        [6, 62, 2]
      ],
      [[0, 64, 8]],
      []
    ]
  };
const TITLES = [
  { name: 'Slack Water', beat: 60 / 66, len: 192, wind: 0.12, level: 0.5, step: titleSlow },
  {
    // Last Warm Night: a muffled guitar, somebody humming and water below the porch, in D, remembering a warmer summer.
    // Nothing in it starts hard, and only a few far lights sit above the voice
    name: 'Last Warm Night',
    beat: 60 / 118,
    len: 320,
    wind: 0.1,
    wow: 3,
    level: 0.8,
    step(t, i, B) {
      const bar = i >> 3,
        k = i & 7,
        part = bar < 4 ? 0 : bar < 12 ? 1 : bar < 20 ? 2 : bar < 28 ? 3 : bar < 36 ? 4 : 5,
        at = part === 0 ? bar : part === 5 ? bar - 36 : (bar - 4) % 8,
        c = (part === 3 ? PORCH.B : PORCH.A)[at],
        long = 8 * B,
        late = () => rnd() * 0.03; // nobody plays exactly on it
      if (k === 0 && bar % 2 === 0) lapping(t + rnd() * B, long * 1.9, 0.05, bar & 2 ? 0.45 : -0.45);
      if (bar === 39) {
        if (k === 0) {
          [38, 45, 57, 62, 66].forEach((n, j) =>
            strum('felt', t + j * 0.11, n, 0.24, { d: 4.3, soft: 0.02, wet: 0.9 })
          );
          for (const [j, n] of [50, 57, 66].entries()) haze(t, n, 4, 0.065, j * 0.4 - 0.4);
        }
        return;
      }
      // the chord underneath, from the first bar to the last
      if (k === 0) {
        haze(t, c[0] + 12, long, 0.085);
        haze(t, c[2], long, 0.062, -0.5);
        haze(t, c[3], long, 0.056, 0.5);
        if (part > 1) haze(t, c[4], long, 0.042, 0.15);
      }
      // the guitar leaves room: a low string, its answer, and two or three others
      if (k === 0) strum('felt', t, c[0], 0.34, { d: 4, pan: -0.12, soft: 0.014, wet: 0.5 });
      if (k === 4) strum('felt', t + late(), c[1], 0.2, { d: 2.6, pan: -0.12, soft: 0.014, wet: 0.6 });
      const pick = [0, 0, 3, 0, 0, 4, 0, part > 1 ? 2 : 0][k];
      if (pick) strum('felt', t + late(), c[pick], 0.19, { d: 3, pan: 0.2, soft: 0.016, wet: 0.9 });
      if (part > 0 && part < 5)
        for (const [, n, d] of sung(part === 3 ? PORCH.tuneB : PORCH.tuneA, at, k)) {
          // the guitar has the tune first, then it is hummed, then they share it with a cello under both
          const hold = d * B;
          if (part === 1 || part === 4) {
            strum('felt', t, n, 0.34, { d: Math.min(4.2, hold + 1.6), pan: 0.05, soft: 0.014, wet: 0.9 });
            if (d > 2) strum('felt', t + 3 * B, n, 0.09, { d: 2.4, pan: -0.5, soft: 0.03, wet: 1.2 }); // back off the far bank
          }
          if (part > 1) hum(t, n, hold, part === 4 ? 0.06 : 0.085, { pan: 0.08 });
          if (part === 4 && d > 2) bowed(t, n - 12, hold, 0.03, { cut: 420, atk: 0.5, pan: -0.2, shake: 4, wet: 1 });
        }
      // far lights, one at a time, and never on the beat
      if ((part === 0 || part === 2 || part === 5) && k === 3 && bar & 1)
        hum(t + rnd() * B, c[5] + 12, 0.5, 0.011, { pan: rnd() * 1.4 - 0.7, wet: 1.6, atk: 0.3 });
      // a slow pulse, felt more than heard
      if (part > 2 && part < 5 && k === 0) thump(t, 0.13, 58, 42);
    }
  },
  {
    // Mile Marker Zero: a baritone guitar through a shivering amplifier, somewhere the road signs stopped being true
    name: 'Mile Marker Zero',
    beat: 60 / 176,
    len: 320,
    wind: 0.2,
    level: 0.5,
    step(t, i, B) {
      const bar = i >> 3,
        k = i & 7,
        part = bar < 4 ? 0 : bar < 12 ? 1 : bar < 20 ? 2 : bar < 28 ? 3 : bar < 36 ? 4 : 5,
        at = part === 0 || part === 5 ? 0 : (bar - 4) % 8,
        c = (part === 3 ? MILE.B : MILE.A)[at],
        off = k & 1 ? B * 0.16 : 0, // a lazy eighth
        T = t + off;
      if (part === 0 || part === 5) {
        // open country: a low string, a chord let go one note at a time, and something bowed that never settles
        if (bar === 39) {
          if (k === 0)
            [40, 47, 52, 59, 64].forEach((n, j) => strum('twang', t + j * 0.07, n, 0.3, { d: 3.8, shake: 14 }));
          return;
        }
        if (k === 0) strum('twang', t, 40, 0.5, { d: 3.4, shake: 10 });
        if (k === 3) strum('twang', T, bar & 1 ? 53 : 52, 0.24, { d: 3, shake: 16, slide: bar & 1 ? -1 : 0 });
        if (k === 5) strum('twang', T, bar & 1 ? 59 : 55, 0.2, { d: 3, shake: 16 });
        if (k === 0 && !(bar & 1)) {
          bowed(t, 40, 16 * B, 0.045, { cut: 300, atk: 2 });
          bowed(t + 1, bar & 2 ? 65 : 64, 13 * B, 0.014, { cut: 1500, atk: 2.2, pan: 0.45, shake: 12 });
        }
        return;
      }
      if (k === 0) strum('upright', t, c[0] < 33 ? c[0] + 12 : c[0], 0.62, { d: 1.5, wet: 0.12 });
      if (k === 4) strum('upright', t, c[0] + 7 > 42 ? c[0] - 5 : c[0] + 7, 0.44, { d: 1.2, wet: 0.12 });
      if (k === 6 && at % 4 === 3) strum('upright', t, c[0] + 4, 0.4, { d: 0.8, wet: 0.12 });
      if (k === 0 || (k === 5 && bar & 1)) thump(T, k ? 0.26 : 0.5);
      if (k === 4) swish(t, 0.1, 0.24, 1700);
      swish(T, k % 2 ? 0.02 : 0.03, 0.07, 5200, -0.3);
      // the back beat, choked short
      if (k === 2 || k === 6)
        c.slice(1).forEach((n, j) => strum('nylon', t + j * 0.011, n, 0.085, { d: 0.34, pan: -0.4, wet: 0.3 }));
      if (part > 1 && k === 0) {
        const up = part === 4 ? 1.35 : 1;
        bowed(t, c[2], 8 * B, 0.022 * up, { cut: 900, atk: 0.8, pan: -0.35 });
        bowed(t, c[3], 8 * B, 0.018 * up, { cut: 1000, atk: 0.9, pan: 0.35 });
        if (part > 2) bowed(t, c[0] + 12, 8 * B, 0.05, { cut: 360, atk: 0.5 });
      }
      for (const [, n, d] of sung(part === 3 ? MILE.tuneB : MILE.tuneA, at, k)) {
        const hold = Math.min(3.9, d * B + 0.7);
        if (part !== 3) strum('twang', T, n, 0.62, { d: hold, shake: d > 3 ? 15 : 0, slide: d > 3 && n > 52 ? -1 : 0 });
        else bowed(T, n, d * B, 0.075, { cut: 1700, atk: 0.12, shake: 13, from: d > 3 ? -2 : 0, pan: 0.1 }); // steel, bar sliding up to it
        if (part === 4) bowed(T, n + 12, d * B, 0.03, { cut: 1500, atk: 0.2, pan: -0.15, shake: 10 });
      }
    }
  }
];

/* ---------- whose turn it is ---------- */
let titleLast = -1;
const nextTitle = () => {
  const L = TITLES.map((_, i) => i).filter(i => i !== titleLast);
  return TITLES[(titleLast = pick(L))];
};
function seatTitle(S) {
  // what this piece plays through: its own loudness, a tired tape, a trembling amplifier
  MU.S = S;
  MU.b = 0;
  MU.wg.gain.setTargetAtTime(S.wind, MU.t, 1.5);
  if (MU.amp) MU.out.gain.setTargetAtTime(S.level, MU.t - 1, 0.3);
  else MU.out.gain.linearRampToValueAtTime(S.level, AC.currentTime + 2);
  MU.wowO?.stop(MU.t);
  MU.wow = MU.wowO = null;
  if (S.wow) {
    MU.wowO = AC.createOscillator();
    MU.wow = AC.createGain();
    MU.wowO.frequency.value = 0.42;
    MU.wow.gain.value = S.wow;
    MU.wowO.connect(MU.wow);
    MU.wowO.start(MU.t);
  }
  if (!MU.amp) {
    const drive = AC.createWaveShaper(),
      tone = AC.createBiquadFilter(),
      box = AC.createBiquadFilter(),
      shiver = AC.createGain(),
      o = AC.createOscillator(),
      og = AC.createGain(),
      curve = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 1.7) / 1.25;
    drive.curve = curve;
    tone.type = 'peaking';
    tone.frequency.value = 2100;
    tone.gain.value = 5;
    tone.Q.value = 0.8;
    box.type = 'lowpass';
    box.frequency.value = 4300;
    shiver.gain.value = 0.7;
    o.frequency.value = 5.4;
    og.gain.value = 0.26;
    o.connect(og);
    og.connect(shiver.gain);
    drive.connect(tone);
    tone.connect(box);
    box.connect(shiver);
    seat(shiver, 0.08, 0.75);
    o.start(MU.t);
    MU.ampO = o;
    MU.amp = drive;
  }
}
