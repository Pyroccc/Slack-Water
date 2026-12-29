// Slack Water: fog. Real fog, the kind off the river that comes a few times a week and takes the far side of the street with it.
WETS.push(['Fog', 0, 0, 0, 0.03, 1, [110, 210], 'Fog is coming up off the river.']);
{
  const w0 = weather;
  weather = dt => {
    const was = G.wx?.t;
    w0(dt);
    const w = G.wx;
    if (was !== undefined && was - dt <= 0 && !w.k && !w.next) {
      const h = G.t / 60,
        early = h > 3.5 && h < 9;
      if (rnd() < (early ? 0.2 : 0.07)) {
        const q = WETS[6];
        w.k = 6;
        w.st = 0;
        w.rt = 0;
        w.ft = q[5];
        w.t = R(...q[6]);
        note(q[7], 5);
      }
    }
    w.mist ??= 0;
    w.mist += clamp((w.k === 6 && w.rain < 0.15 ? 1 : 0) - w.mist, -dt * 0.045, dt * 0.055);
  };
}
const mistNow = () => (G.in || SCH_() ? 0 : G.wx?.mist || 0),
  MSC = document.createElement('canvas');
let mscK = '';
function mistDraw(sx, sy) {
  const m = mistNow();
  if (m < 0.02) return;
  const A = ambient(),
    l = clamp((A[0] + A[1] + A[2]) / 3 / 255, 0.05, 1),
    c = [96, 104, 108].map((v, i) => Math.round(v * (0.24 + l * 1.25) + (i === 2 ? 5 : 0))),
    k = `${vw >> 4},${vh >> 4},${c.map(v => v >> 2)}`;
  if (mscK !== k) {
    mscK = k;
    MSC.width = 160;
    MSC.height = Math.max(60, Math.round((160 * vh) / vw));
    const g = MSC.getContext('2d'),
      w = 160,
      h = MSC.height,
      z = 160 / vw,
      R0 = Math.max(90, Math.min(vw, vh) * 0.2) * z,
      R1 = Math.max(vw * 0.56, vh * 0.9) * z;
    g.translate(w / 2, h / 2 - 4 * z);
    g.scale(1, 0.8);
    const q = g.createRadialGradient(0, 0, R0, 0, 0, R1);
    q.addColorStop(0, `rgba(${c},.10)`);
    q.addColorStop(0.28, `rgba(${c},.42)`);
    q.addColorStop(0.62, `rgba(${c},.78)`);
    q.addColorStop(1, `rgba(${c},.94)`);
    g.fillStyle = q;
    g.fillRect(-w, -h * 2, w * 2, h * 4);
  }
  X.globalAlpha = m;
  X.imageSmoothingEnabled = true;
  X.drawImage(MSC, 0, 0, vw, vh); // banks of it, fixed to the ground and sliding slowly downwind
  const n = [0, 5, 9][LV];
  for (let i = 0; i < n; i++) {
    const s = 380 + ((i * 71) % 260),
      W_ = vw + s * 2,
      H_ = vh + s,
      x = ((((i * 397.3 + tick * (9 + (i % 4) * 4) - sx * zoom) % W_) + W_) % W_) - s,
      y = ((((i * 251.7 - sy * zoom) % H_) + H_) % H_) - s * 0.5,
      d = hyp(x + s / 2 - vw / 2, y + s * 0.27 - vh / 2) / (vw * 0.5);
    X.globalAlpha = m * clamp(d * 0.55, 0.08, 0.5) * (0.5 + l * 0.5);
    X.drawImage(puffC, x, y, s, s * 0.55);
  }
  X.globalAlpha = 1;
}
{
  finish.before((x, y) => {
    mistDraw(x, y);
  });
  let shotT = -99;
  const s0 = fire;
  fire = (s, g, a, o) => {
    if (o === P0) shotT = tick;
    s0(s, g, a, o);
  };
  const t0 = think;
  think = (e, dt) => {
    const m = mistNow();
    if (m < 0.35 || e.tgt) return t0(e, dt);
    const r = t0(e, dt);
    if (
      e.tgt === P0 &&
      !(e.mad > 0) &&
      !e.hunt &&
      !e.raid &&
      tick - shotT > 1.5 &&
      hyp(e.x - G.x, e.y - G.y) > 330 - m * 130
    ) {
      e.tgt = null;
      e.see = 0;
      e.mem = 0;
      return null;
    }
    return r;
  }; // they cannot see you either
  let hornT = 14;
  stepWorld.after(dt => {
    if (mistNow() < 0.5 || G.turn || (hornT -= dt) > 0) return;
    hornT = R(38, 80);
    if (AC?.state !== 'running' || !G.vol) return;
    const t = AC.currentTime;
    for (const [f, a] of [
      [87, 0.11],
      [110.6, 0.06],
      [174, 0.025]
    ]) {
      const o = AC.createOscillator(),
        b = AC.createBiquadFilter(),
        g = AC.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * 0.97, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.5);
      o.frequency.setValueAtTime(f, t + 2.7);
      o.frequency.linearRampToValueAtTime(f * 0.93, t + 3.6);
      b.type = 'lowpass';
      b.frequency.value = 300;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(a, t + 0.7);
      g.gain.setValueAtTime(a, t + 2.6);
      g.gain.exponentialRampToValueAtTime(0.0003, t + 4.4);
      o.connect(b);
      b.connect(g);
      g.connect(busTo('amb'));
      o.start(t);
      o.stop(t + 4.5);
    }
  });
}
