// Slack Water: weather you can hear. Rain made of separate drops, tin roofs, and thunder that comes when it likes.
let RB = null,
  RN = null; // buffers, nodes
function rainBuf(len, rate, tin) {
  // a wash of soft drops. No tones anywhere: a drop is only a small, dull puff of noise, so nothing can ring
  const sr = AC.sampleRate,
    n = Math.floor(len * sr),
    B = AC.createBuffer(1, n, sr),
    d = B.getChannelData(0);
  let l1 = 0,
    l2 = 0;
  const k = tin ? 0.02 : 0.24;
  for (let i = 0; i < n; i++) {
    l1 += (rnd() * 2 - 1 - l1) * k;
    l2 += (l1 - l2) * k;
    d[i] = l2 * (tin ? 0.9 : 0.2);
  }
  for (let i = 0, m = Math.floor(sr * 0.2); i < m; i++) {
    const q = i / m;
    d[i] = d[i] * q + d[n - m + i] * (1 - q);
  }
  for (let q = 0; q < len * rate; q++) {
    const at = Math.floor(rnd() * n),
      amp = 0.25 + rnd() ** 2 * 0.75,
      T = tin ? R(0.012, 0.034) : R(0.003, 0.009),
      m = Math.floor(T * 5 * sr),
      c = tin ? R(0.018, 0.05) : R(0.2, 0.5),
      up = Math.floor(sr * (tin ? 0.004 : 0.0012));
    let y = 0,
      z = 0;
    for (let i = 0; i < m; i++) {
      y += (rnd() * 2 - 1 - y) * c;
      z += (y - z) * c;
      d[(at + i) % n] += amp * (tin ? 1.5 : 0.42) * z * Math.min(1, i / up) * Math.exp(-i / (T * sr));
    }
  }
  let s = 0;
  for (let i = 0; i < n; i++) s += d[i] * d[i];
  const g = 0.1 / Math.sqrt(s / n);
  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * g * 1.2) / 1.2;
  return B;
}
const roofKind = () => {
  if (G.in) {
    const r = ROOMS[G.in.r];
    return r.fl === r.b.floors - 1 ? 'roof' : 'mid';
  }
  const h = inBld(blockAt(G.x, G.y), G.x, G.y);
  // a base hall is drawn open so you can see into it, but it has a roof as far as your ears are concerned
  if (!h) return sheltered(G.x, G.y) ? 'hall' : 'open';
  return (h.floors || 1) === 1 ? 'tin' : 'mid';
};
// street, roof, how muffled the street is, and how muffled the roof is
const RMIX = {
  open: [1, 0, 7000, 900],
  hall: [0.26, 0.4, 480, 520],
  tin: [0.3, 0.8, 900, 900],
  roof: [0.2, 0.62, 700, 900],
  mid: [0.32, 0.18, 420, 260]
};
function rainStart() {
  if (RB) return;
  RB = {};
  const jobs = [
    ['lo', 6.1, 170, 0],
    ['hi', 7.7, 420, 0],
    ['tin', 6.7, 150, 1]
  ];
  const go = () => {
    const j = jobs.shift();
    if (j) {
      RB[j[0]] = rainBuf(j[1], j[2], j[3]);
      return setTimeout(go, 60);
    }
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 16000;
    lp.connect(busTo('amb'));
    const roof = AC.createBiquadFilter();
    roof.type = 'lowpass';
    roof.frequency.value = 900;
    roof.connect(busTo('amb'));
    const mk = (b, to) => {
      const g = AC.createGain();
      g.gain.value = 0;
      g.connect(to);
      for (const [pan, off, rt] of [
        [-0.7, 0, 1],
        [0.7, RB[b].duration * 0.47, 1.03]
      ]) {
        const s = AC.createBufferSource(),
          p = AC.createStereoPanner?.();
        s.buffer = RB[b];
        s.loop = true;
        s.playbackRate.value = rt;
        if (p) {
          p.pan.value = pan;
          s.connect(p);
          p.connect(g);
        } else s.connect(g);
        s.start(0, off);
      }
      return g;
    };
    RN = { lp, roof, lo: mk('lo', lp), hi: mk('hi', lp), tin: mk('tin', roof) };
  };
  go();
}
{
  const a0 = ambience;
  ambience = w => {
    a0({ ...w, rain: 0 });
    if (!AC || AC.state !== 'running') return;
    rainStart();
    if (!RN) return;
    const T = AC.currentTime,
      on = G.vol && running && !inJar(G.x, G.y) && !riding,
      r = on ? clamp(w.rain * (1 + 0.22 * Math.sin(tick * 0.21) + 0.1 * Math.sin(tick * 0.73)), 0, 1.2) : 0,
      [s, t, f, rf] = RMIX[roofKind()];
    RN.lp.frequency.setTargetAtTime(f, T, 0.18);
    RN.lo.gain.setTargetAtTime(r * s * 0.32, T, 0.3);
    RN.hi.gain.setTargetAtTime(Math.max(0, r - 0.25) * s * 0.34, T, 0.3);
    RN.tin.gain.setTargetAtTime(r * t * 0.42, T, 0.22);
    RN.roof.frequency.setTargetAtTime(rf, T, 0.2);
  };
}

/* ---------- thunder ---------- */
let thN = 0,
  flashQ = [];
function thunder(near, soon) {
  // near: 1 is overhead, 0 is across the county
  // soon: seconds until you hear it, for whoever has drawn the flash already
  const wait = soon ?? 0.15 + (1 - near) * 4.6;
  if (SET.flash && soon === undefined) {
    const n = near > 0.6 ? RI(2, 4) : RI(1, 2);
    let t = tick;
    for (let i = 0; i < n; i++) {
      flashQ.push([t, (0.3 + near * 0.62) * (i ? R(0.45, 1) : 1)]);
      t += R(0.07, 0.19);
    }
  }
  if (!AC || AC.state !== 'running' || !G.vol) return;
  const T = AC.currentTime + wait,
    dur = R(3.2, 5) + (1 - near) * 2.6,
    ins = roofKind() !== 'open',
    v = (0.24 + near * 0.62) * (ins ? 0.62 : 1),
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noise;
  s.loop = true;
  s.playbackRate.value = 0.5;
  f.type = 'lowpass';
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(ins ? 300 : 260 + near * 900, T);
  f.frequency.exponentialRampToValueAtTime(70, T + dur);
  g.gain.setValueAtTime(0.0001, T);
  let t = T;
  g.gain.linearRampToValueAtTime(v, T + (near > 0.6 ? 0.03 : R(0.3, 0.8)));
  t = T + 0.8;
  while (t < T + dur * 0.82) {
    const k = 1 - (t - T) / dur;
    g.gain.linearRampToValueAtTime(v * k * R(0.25, 1.05), t);
    t += R(0.13, 0.5);
  }
  g.gain.linearRampToValueAtTime(0.0001, T + dur);
  s.connect(f);
  f.connect(g);
  g.connect(busTo('amb'));
  s.start(T, R(0, 1.5));
  s.stop(T + dur + 0.1);
  layerT(T, 58, dur * 0.5, 0.3 * near * (ins ? 0.6 : 1), 'sine', 27);
  if (near > 0.6 && !ins)
    for (let i = 0; i < 7; i++)
      layerN(T + i * R(0.025, 0.05), R(1300, 4200), R(0.04, 0.1), 0.5 * near * (1 - i * 0.1), 'bandpass', 0.7);
  else if (near > 0.6) layerN(T, 900, 0.18, 0.22, 'lowpass');
  thN = near > 0.45 ? wait : 0;
  if (near > 0.45) loudT = tick + wait + 2.4;
  if (near > 0.75)
    setTimeout(() => {
      if (running) {
        shake = Math.max(shake, 4);
        padBuzz(26);
      }
    }, wait * 1000);
}
{
  stepWorld.after(dt => {
    if (!running || G.dead) return;
    const w = G.wx;
    G.thAt ??= R(40, 110);
    G.thAt -= dt * (w?.rain > 0.55 ? 1 : w?.rain > 0.2 ? 0.55 : w?.sun > 0.2 ? 0 : 0.16);
    if (G.thAt <= 0) {
      G.thAt = R(75, 230);
      const n = w?.rain > 0.55 ? rnd() ** 0.8 : rnd() * 0.5;
      thunder(n);
      if (rnd() < 0.3) G.thAt = R(6, 14);
    }
    while (flashQ.length && flashQ[0][0] <= tick) bolt = Math.max(bolt, flashQ.shift()[1]);
  });
}
