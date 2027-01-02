// Slack Water: gunfire. Close, dry and hard, with the gun working on top of it: a snappy pistol, a submachine gun that chatters, a shotgun
// that fills the street and then gets pumped. Every shot is worked out here sample by sample; nothing is recorded.

/* ---------- voices ---------- */
// snap: the edge of it [Hz, width, seconds, level]. blast: the gas, closing from bright to dull [Hz from, Hz to, seconds, level]
// thump: [Hz from, Hz to, seconds, level]. tail: the street [Hz, seconds, level, slap off the walls]. act: the gun's own parts [at, Hz, seconds, level]
const VOICE = {
  pistol: {
    snap: [1750, 0.9, 0.016, 1.5],
    blast: [5200, 900, 0.03, 1.5],
    thump: [245, 100, 0.026, 0.6],
    tail: [1100, 0.085, 0.13, 0.1],
    act: [
      [0.046, 2350, 0.005, 0.15],
      [0.082, 1500, 0.007, 0.13]
    ],
    drive: 2.6,
    grit: 0.45,
    len: 0.55
  },
  revolver: {
    snap: [1350, 0.8, 0.02, 1.3],
    blast: [4300, 850, 0.046, 1.6],
    thump: [205, 74, 0.042, 0.75],
    tail: [900, 0.15, 0.16, 0.16],
    act: [],
    drive: 2.8,
    grit: 0.35,
    len: 0.85
  },
  smg: {
    snap: [1250, 1.3, 0.011, 1.5],
    blast: [3600, 1150, 0.021, 1.5],
    thump: [215, 118, 0.022, 0.6],
    tail: [800, 0.05, 0.1, 0.05],
    act: [
      [0.024, 1900, 0.005, 0.24],
      [0.05, 980, 0.008, 0.2]
    ],
    drive: 2.4,
    grit: 0.6,
    len: 0.36
  },
  carbine: {
    snap: [1500, 0.9, 0.016, 1.4],
    blast: [4400, 900, 0.034, 1.5],
    thump: [205, 86, 0.034, 0.65],
    tail: [900, 0.12, 0.14, 0.14],
    act: [
      [0.05, 1750, 0.006, 0.16],
      [0.092, 1150, 0.008, 0.14]
    ],
    drive: 2.6,
    grit: 0.4,
    len: 0.7
  },
  rifle: {
    snap: [2100, 0.7, 0.019, 1.6],
    blast: [5600, 950, 0.046, 1.8],
    thump: [190, 72, 0.042, 0.65],
    tail: [1000, 0.13, 0.16, 0.13],
    act: [
      [0.04, 2050, 0.005, 0.12],
      [0.078, 1250, 0.007, 0.1]
    ],
    drive: 3.1,
    grit: 0.4,
    len: 0.9
  },
  long: {
    snap: [2000, 0.6, 0.024, 1.6],
    blast: [5400, 700, 0.072, 1.9],
    thump: [165, 50, 0.075, 0.85],
    tail: [820, 0.36, 0.24, 0.3],
    act: [],
    drive: 3.6,
    grit: 0.3,
    len: 1.7
  },
  hand: {
    snap: [1500, 0.7, 0.024, 1.5],
    blast: [4700, 700, 0.066, 1.9],
    thump: [175, 54, 0.068, 0.9],
    tail: [800, 0.28, 0.22, 0.26],
    act: [[0.07, 1350, 0.008, 0.1]],
    drive: 3.5,
    grit: 0.35,
    len: 1.35
  },
  belt: {
    snap: [1500, 0.8, 0.016, 1.4],
    blast: [4200, 950, 0.04, 1.7],
    thump: [175, 72, 0.04, 0.75],
    tail: [700, 0.13, 0.16, 0.1],
    act: [
      [0.034, 1500, 0.007, 0.18],
      [0.064, 760, 0.01, 0.16]
    ],
    drive: 3.2,
    grit: 0.5,
    len: 0.75
  },
  shotgun: {
    snap: [1100, 0.6, 0.022, 1.2],
    blast: [4000, 720, 0.066, 2.1],
    thump: [150, 46, 0.075, 0.95],
    tail: [620, 0.24, 0.27, 0.24],
    act: [],
    drive: 3.8,
    grit: 0.5,
    len: 1.25
  },
  drum: {
    snap: [1100, 0.7, 0.018, 1.2],
    blast: [3800, 780, 0.06, 2.0],
    thump: [160, 54, 0.06, 0.85],
    tail: [620, 0.15, 0.2, 0.14],
    act: [
      [0.06, 1150, 0.009, 0.14],
      [0.115, 700, 0.012, 0.13]
    ],
    drive: 3.5,
    grit: 0.5,
    len: 0.85
  }
};
// which voice each gun has, how high it is pitched, how loud, and what has to be worked by hand before the next shot
const GUNVOICE = {
  kestrel: ['pistol', 1, 0.72],
  drayman: ['pistol', 0.86, 0.78],
  pepper: ['revolver', 1.14, 0.7],
  tender: ['revolver', 1, 0.76],
  verdict: ['hand', 1, 0.86],
  shuttle: ['smg', 1, 0.92],
  heddle: ['smg', 1.13, 0.86],
  trolley: ['smg', 1.22, 0.84],
  murmur: ['smg', 0.84, 0.95],
  mender: ['carbine', 1, 0.8],
  ninth: ['rifle', 1, 0.76],
  adair: ['rifle', 1.1, 0.76],
  cadet: ['rifle', 0.93, 0.78],
  laureate: ['rifle', 0.84, 0.82],
  taconic: ['long', 1.14, 0.8, 'lever'],
  rowhouse: ['long', 1.22, 0.78],
  poesten: ['long', 1.05, 0.84],
  ridge: ['long', 0.96, 0.87, 'bolt'],
  slackline: ['long', 0.84, 0.92, 'bolt'],
  flywheel: ['belt', 1, 0.78],
  mill: ['belt', 1.12, 0.84],
  sexton: ['shotgun', 1, 0.9, 'pump'],
  puddler: ['shotgun', 0.92, 0.9, 'pump'],
  stoop: ['shotgun', 1.07, 0.9],
  breaker: ['shotgun', 1.14, 0.86],
  gavel: ['drum', 1, 0.88]
};
const voiceOf = k => GUNVOICE[k] || [GUNS[k].pel ? 'shotgun' : GUNS[k].kg < 1.5 ? 'pistol' : 'rifle', 1, 0.76];

/* ---------- one take of one voice ---------- */
function* shotMaker(V, sr) {
  const n = Math.ceil(sr * V.len),
    out = new Float32Array(n),
    tau = 6.2832 / sr,
    vary = a => a * (0.94 + Math.random() * 0.12),
    low = f => 1 - Math.exp(-tau * f),
    [sf, sq, sd_, sg] = V.snap,
    [b0, b1, bd, bg] = V.blast,
    [t0, t1, td, tg] = V.thump,
    [lf, ld, lg, lw] = V.tail,
    sn = 2 * Math.sin(Math.min(1.2, (tau * vary(sf)) / 2)),
    hold = Math.max(1, Math.round(sr / 15000)),
    kl = low(lf),
    kd = low(28);
  let y = 0,
    z = 0,
    a = 0,
    b = 0,
    c = 0,
    d = 0,
    dc = 0,
    ph = 0,
    held = 0;
  for (let i = 0; i < n; i++) {
    if (i % 4000 === 3999) yield;
    const t = i / sr,
      w = Math.random() * 2 - 1,
      k = low(b1 + (b0 - b1) * Math.exp(-t / (bd * 0.5)));
    // the edge: a narrow slice of noise, over almost before it starts
    z += sn * y;
    y += sn * (w - z - y / sq);
    // the gas
    a += (w - a) * k;
    b += (a - b) * k;
    ph += tau * (t1 + (t0 - t1) * Math.exp(-t / 0.014));
    const hot =
      (y * sg * Math.exp(-t / sd_) + b * 2.4 * bg * Math.exp(-t / bd) + Math.sin(ph) * tg * Math.exp(-t / td)) *
      Math.min(1, t / 0.0004);
    // pushed far too hard, then roughened: this is where the bite comes from
    let x = Math.tanh(hot * V.drive) * 0.8 * (0.42 + 0.58 * Math.exp(-t / (bd * 0.35))); // the front of it stands clear of the rest
    if (i % hold === 0) held = x;
    x += (held - x) * V.grit * Math.exp(-t / 0.06);
    c += (w - c) * kl;
    d += (c - d) * kl;
    x += d * 2.6 * lg * Math.min(1, t / 0.012) * Math.exp(-t / ld);
    dc += (x - dc) * kd;
    out[i] = x - dc;
  }
  yield;
  // two walls of a street answer, dull and close behind
  const src = out.slice(0, Math.round(sr * 0.09));
  for (const [s, g] of [
    [0.058, 1],
    [0.113, 0.6]
  ]) {
    const o = Math.round(sr * vary(s)),
      kq = low(1000);
    let q = 0;
    for (let i = 0; i < src.length && i + o < n; i++) {
      q += (src[i] - q) * kq;
      out[i + o] += q * g * lw;
    }
  }
  // the slide, the bolt: knocks, not bells
  for (const [s, f, e, g] of V.act) {
    const o = Math.round(sr * vary(s)),
      w1 = tau * vary(f);
    let q = 0;
    for (let i = 0; i < e * 7 * sr && i + o < n; i++) {
      q += (Math.random() * 2 - 1 - q) * 0.5;
      out[i + o] += (Math.sin(w1 * i) * 0.55 + Math.sin(w1 * 1.62 * i) * 0.3 + q * 0.9) * g * Math.exp(-i / (e * sr));
    }
  }
  let m = 0;
  for (const v of out) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < n; i++) out[i] *= (0.92 / m) * Math.min(1, (n - i) / (sr * 0.06));
  return out;
}
// slow enough to let the first edge through, quick enough to be ready for the next round. It has to be open a moment before the first
// shot, or that one comes out at a third of its strength, so it is made along with the takes
let SHOTBUS = null;
function shotBus() {
  if (SHOTBUS) return SHOTBUS;
  SHOTBUS = AC.createDynamicsCompressor();
  SHOTBUS.threshold.value = -8;
  SHOTBUS.ratio.value = 4;
  SHOTBUS.attack.value = 0.004;
  SHOTBUS.release.value = 0.09;
  SHOTBUS.connect(busTo('fx'));
  return SHOTBUS;
}
const TAKES = {},
  TAKEN = 4;
function keepShot(k, d) {
  shotBus();
  const b = AC.createBuffer(1, d.length, AC.sampleRate);
  b.copyToChannel(d, 0);
  (TAKES[k] ??= []).push(b);
}
function bakeShot(k) {
  const m = shotMaker(VOICE[k], AC.sampleRate);
  let r = m.next();
  while (!r.done) r = m.next();
  keepShot(k, r.value);
}
let shotJob = null; // four takes of every voice, a sliver at a time between frames, the guns you carry first
setInterval(() => {
  if (!AC || !G || document.body.className === 'title') return;
  if (!shotJob) {
    const mine = G.guns.filter(Boolean).map(g => voiceOf(g.k)[0]),
      k =
        [...mine, ...Object.keys(VOICE)].find(k => !TAKES[k]?.length) ||
        [...mine, ...Object.keys(VOICE)].find(k => TAKES[k].length < TAKEN);
    if (!k) return;
    shotJob = { k, m: shotMaker(VOICE[k], AC.sampleRate) };
  }
  const r = shotJob.m.next();
  if (r.done) {
    keepShot(shotJob.k, r.value);
    shotJob = null;
  }
}, 45);

/* ---------- pulling the trigger ---------- */
// [back, home, pitch]: seconds after the shot, when the gun is worked by hand
const WORKED = { pump: [0.25, 0.39, 0.88], lever: [0.3, 0.46, 1.08], bolt: [0.38, 0.68, 0.98] };
let lastShot = null,
  lastTake = -1;
function gunSound(g, v, far) {
  if (!AC || AC.state !== 'running' || !G.vol) return;
  try {
    const bus = shotBus();
    const [k, pitch, loud, work] = voiceOf(g.k),
      t = AC.currentTime,
      hush = g.up?.qt || GUNS[g.k].qt;
    if (!TAKES[k]?.length) bakeShot(k);
    const L = TAKES[k];
    let i = Math.floor(rnd() * L.length);
    if (i === lastTake && L.length > 1) i = (i + 1) % L.length; // never the same take twice running
    lastTake = i;
    const s = AC.createBufferSource(),
      a = AC.createGain(),
      q = AC.createBiquadFilter();
    s.buffer = L[i];
    s.playbackRate.value = pitch * R(0.97, 1.03);
    q.type = 'lowpass';
    q.frequency.value = hush ? 900 : far ? 500 + v * 5200 : 11000;
    a.gain.value = v * loud * (hush ? 0.46 : 0.91);
    s.connect(q);
    q.connect(a);
    a.connect(bus);
    s.start(t);
    if (far) return;
    // each round cuts off the one before, which is what makes a burst chatter instead of smear
    if (lastShot && GUNS[g.k].auto) lastShot.gain.setTargetAtTime(0, t, 0.012);
    lastShot = a;
    if (hush) layerN(t + 0.03, 1700, 0.018, 0.16 * v, 'bandpass', 1.2); // quiet enough to hear the bolt
    if (work && g.mag > 0) {
      const [back, home, r] = WORKED[work],
        m = 1 - (g.up?.mech || 0) * 0.08; // a quicker gun is worked quicker
      clk('back', back * m, 1.1 * v, r);
      clk('home', home * m, 1.2 * v, r);
    }
  } catch (e_) {
    oops(e_, 'shots');
  }
}
