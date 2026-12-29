// Slack Water: sun, now and then, and the birds that come with it.
{
  const w0 = weather;
  weather = dt => {
    const w = G.wx,
      was = w?.t;
    w0(dt);
    const v = G.wx;
    v.sun ??= 0;
    v.st ??= 0;
    if (was !== undefined && was - dt <= 0) {
      v.st = rnd() < 2 / 7 ? 1 : 0;
      if (v.st) {
        v.rt = 0;
        v.ft = 0.02;
      }
    } /* two draws in seven are a clear sky */
    v.sun += clamp((v.rain > 0.12 ? 0 : v.st) - v.sun, -dt * 0.09, dt * 0.05);
    birdTick(dt);
  };
  const a0 = ambient;
  ambient = () => {
    const c = a0(),
      s = sunUp();
    return s > 0.01 && G.turn !== 2 && !G.in
      ? mix(c, [Math.min(255, c[0] * 1.24 + 8), Math.min(255, c[1] * 1.15 + 5), c[2] * 0.96], s)
      : c;
  };
  finish.before((x, y) => {
    const s = G.in || LV < 1 ? 0 : sunUp();
    if (s > 0.03) {
      const k = `${vw},${vh}`;
      if (SUNG.k !== k) {
        SUNG.k = k;
        const g = (SUNG.g = X.createLinearGradient(0, 0, vw * 0.7, vh));
        g.addColorStop(0, 'rgba(255,206,122,.27)');
        g.addColorStop(0.45, 'rgba(255,196,120,.12)');
        g.addColorStop(1, 'rgba(255,190,120,.04)');
      }
      const a = X.globalAlpha;
      X.globalCompositeOperation = 'lighter';
      X.globalAlpha = s;
      X.fillStyle = SUNG.g;
      X.fillRect(0, 0, vw, vh);
      X.globalCompositeOperation = 'source-over';
      X.globalAlpha = a;
    }
  });
}
const SUNG = {},
  dayPart = () => {
    const h = G.t / 60;
    return clamp((h - 6.2) / 1.6, 0, 1) * clamp((19.4 - h) / 1.6, 0, 1);
  },
  sunUp = () => (G.wx?.sun || 0) * dayPart() * (G.turn ? 0.2 : 1);

/* ---------- birds ---------- */
function birdOut(pan, far) {
  // every bird sits somewhere: to one side, and some way off
  const g = AC.createGain(),
    f = AC.createBiquadFilter(),
    p = AC.createStereoPanner?.();
  f.type = 'lowpass';
  f.frequency.value = roofKind() === 'open' ? 9000 - far * 5200 : 900;
  g.gain.value = (1 - far * 0.62) * (roofKind() === 'open' ? 1 : 0.5);
  f.connect(g);
  if (p) {
    p.pan.value = pan;
    g.connect(p);
    p.connect(busTo('amb'));
  } else g.connect(busTo('amb'));
  return f;
}
function pipe(to, t, f0, f1, d, a, bend = 1) {
  // one whistled note, eased in and out so it never clicks
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, t);
  o.frequency.linearRampToValueAtTime(((f0 + f1) / 2) * bend, t + d * 0.5);
  o.frequency.linearRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(a, t + d * 0.28);
  g.gain.linearRampToValueAtTime(a * 0.7, t + d * 0.6);
  g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(g);
  g.connect(to);
  o.start(t);
  o.stop(t + d + 0.02);
}
const SONGS_ = {
  robin(o, t, a) {
    for (let p = RI(2, 4); p--; t += R(0.28, 0.5))
      for (let n = RI(2, 4); n--;) {
        const f = R(1950, 2950),
          d = R(0.1, 0.17);
        pipe(o, t, f, f * R(0.82, 1.2), d, a, R(0.94, 1.12));
        t += d + R(0.02, 0.05);
      }
  },
  chickadee(o, t, a) {
    const f = R(3500, 3900);
    pipe(o, t, f * 1.02, f, 0.36, a * 0.8);
    pipe(o, t + 0.42, f * 0.87, f * 0.86, 0.2, a * 0.7);
    pipe(o, t + 0.64, f * 0.87, f * 0.85, 0.26, a * 0.7);
  },
  sparrow(o, t, a) {
    const f = R(2900, 3500);
    for (let i = 0; i < 3; i++) {
      pipe(o, t, f, f * 0.96, 0.11, a * 0.8);
      t += 0.2;
    }
    const n = RI(7, 12),
      q = f * R(1.05, 1.25);
    for (let i = 0; i < n; i++) {
      pipe(o, t, q, q * 0.86, 0.05, a * 0.55);
      t += 0.062;
    }
    pipe(o, t + 0.04, f * 0.8, f * 0.72, 0.16, a * 0.6);
  },
  chirps(o, t, a) {
    for (let n = RI(3, 7); n--; t += R(0.16, 0.42)) {
      const f = R(3000, 3900);
      pipe(o, t, f * 0.86, f * 0.92, R(0.06, 0.1), a * 0.7, 1.16);
    }
  }
};
function caw(to, t, f, d, a) {
  // a rough throat: a buzzing tone through two formants, with breath in it
  const o = AC.createOscillator(),
    r = AC.createOscillator(),
    rg = AC.createGain(),
    s = AC.createBufferSource(),
    sg = AC.createGain(),
    m = AC.createGain(),
    g = AC.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f * 0.9, t);
  o.frequency.linearRampToValueAtTime(f * 1.06, t + d * 0.25);
  o.frequency.linearRampToValueAtTime(f * 0.8, t + d);
  r.type = 'sine';
  r.frequency.value = R(62, 82);
  rg.gain.value = 0.42;
  m.gain.value = 0.58;
  r.connect(rg);
  rg.connect(m.gain);
  s.buffer = noise;
  sg.gain.value = 0.5;
  o.connect(m);
  s.connect(sg);
  sg.connect(m);
  for (const [q, v, w] of [
    [1120, 1, 3.2],
    [1780, 0.55, 4]
  ]) {
    const b = AC.createBiquadFilter(),
      k = AC.createGain();
    b.type = 'bandpass';
    b.frequency.value = q * R(0.95, 1.06);
    b.Q.value = w;
    k.gain.value = v;
    m.connect(b);
    b.connect(k);
    k.connect(g);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(a, t + 0.045);
  g.gain.linearRampToValueAtTime(a * 0.8, t + d * 0.62);
  g.gain.linearRampToValueAtTime(0, t + d);
  g.connect(to);
  for (const x of [o, r]) {
    x.start(t);
    x.stop(t + d + 0.02);
  }
  s.start(t, rnd());
  s.stop(t + d + 0.02);
}
let birdT = 6,
  crowT = 14;
const birdLog = { song: 0, crow: 0 };
function birdTick(dt) {
  const w = G.wx,
    h = G.t / 60,
    light = h > 5.3 && h < 20.2,
    dry = w.rain < 0.1 && !(w.rt > 0),
    quiet = !running || G.turn || SCH_() || inJar(G.x, G.y);
  if (quiet || !light) return;
  const on = AC?.state === 'running' && G.vol;
  if (w.sun > 0.45) {
    birdT -= dt;
    if (birdT <= 0) {
      birdT = R(5, 15);
      birdLog.song++;
      if (on) {
        const far = R(0.1, 0.9),
          pan = R(-0.85, 0.85),
          k = pick(['robin', 'robin', 'chickadee', 'sparrow', 'chirps', 'chirps']),
          a = 0.085;
        SONGS_[k](birdOut(pan, far), AC.currentTime + 0.05, a);
        if (rnd() < 0.3)
          SONGS_[pick([k, 'chirps'])](birdOut(-pan, Math.min(1, far + 0.3)), AC.currentTime + R(1.2, 2.6), a * 0.8);
      }
    }
  }
  if (dry) {
    crowT -= dt;
    if (crowT <= 0) {
      crowT = R(24, 75);
      birdLog.crow++;
      if (on) {
        const far = R(0.25, 1),
          o = birdOut(R(-0.9, 0.9), far),
          f = R(430, 540);
        let t = AC.currentTime + 0.05;
        for (let n = RI(2, 4); n--;) {
          const d = R(0.24, 0.36);
          caw(o, t, f * R(0.96, 1.05), d, 0.2);
          t += d + R(0.16, 0.34);
        }
      }
    }
  }
}
