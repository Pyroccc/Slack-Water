// Slack Water: the Lamplighter. A cold light on the ground shows its reach. Stay in it a second and you come out beside another snag.
const LR = 50,
  LCH = 1.15;
let LMP = null,
  BFL = [];
function lampDest(s) {
  for (const o of G.snags
    .filter(q => q.k !== 'lamp' && live(q) && hyp(q.x - s.x, q.y - s.y) > SNAGS[q.k].r + 60)
    .sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y))
    .slice(0, 5))
    for (let i = 0; i < 24; i++) {
      const a = Math.atan2(s.y - o.y, s.x - o.x) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.27,
        r = SNAGS[o.k].r + 24,
        x = o.x + Math.cos(a) * r,
        y = o.y + Math.sin(a) * r;
      if (
        freeAt(x, y, 12) &&
        !G.snags.some(q => live(q) && hyp(q.x - x, q.y - y) < (q.k === 'lamp' ? LR : SNAGS[q.k].r) + 6)
      )
        return { x, y, o };
    }
  return null;
}
const lampCam = () => {
  if (!LMP?.go) return false;
  const f = clamp(LMP.t / LMP.T, 0, 1),
    q = f * f * (3 - 2 * f);
  camx = LMP.cx + (LMP.to.x - LMP.cx) * q;
  camy = LMP.cy + (LMP.to.y - LMP.cy) * q;
  return true;
};
{
  const t0 = snagTick;
  snagTick = dt => {
    t0(dt);
    for (const b of BFL) b.l -= dt;
    BFL = BFL.filter(b => b.l > 0);
    if (LMP?.go) {
      const L = LMP;
      L.t += dt;
      G.x = L.to.x;
      G.y = L.to.y;
      flung = null;
      trail = [];
      if (L.t >= L.T) {
        LMP = null;
        camx = G.x;
        camy = G.y;
        const o = L.to.o;
        L.s.off = 4;
        o.show = 10;
        G.ang = Math.atan2(o.y - G.y, o.x - G.x);
        BFL.push({ x: G.x, y: G.y, l: 0.85, T: 0.85, ph: R(0, 6) });
        ring(G.x, G.y, 84, '#8fd2ff');
        shake = Math.max(shake, 7);
        buzz(60);
        for (let i = 0; i < 26; i++) {
          const a = R(0, 6.283),
            v = R(50, 190);
          fx.push({
            t: 'p',
            x: G.x,
            y: G.y,
            z: R(4, 50),
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            l: R(0.3, 0.8),
            c: pick(['#cfeeff', '#6fbfff', '#2f7fe8']),
            s: R(2, 5)
          });
        }
        if (AC?.state === 'running' && G.vol) {
          const t = AC.currentTime;
          layerN(t, 700, 0.7, 0.6, 'bandpass');
          layerN(t + 0.02, 2600, 0.35, 0.3);
          layerT(t, 120, 0.6, 0.4, 'sine', 48);
          layerT(t + 0.02, 660, 0.6, 0.1, 'triangle', 330);
        }
        foley('glass', 0.7);
        envHurt(12, 'arms', 'a Lamplighter');
        siltUp(3);
        red = Math.min(red, 0.15);
        note(`The lamp sets you down beside another snag: ${SNAGS[o.k].name}.`, 5);
      }
      return;
    }
    let s = null;
    if (!G.in && !G.dead && !flung && !riding)
      s = nearSnags().find(q => q.k === 'lamp' && live(q) && hyp(q.x - G.x, q.y - G.y) < LR);
    if (s) {
      if (!LMP || LMP.s !== s) {
        const to = lampDest(s);
        if (!to) return;
        LMP = { s, to, p: 0, n: 0 };
        buzz(20);
      }
      LMP.p += dt / LCH;
      const n = Math.floor(LMP.p * 6);
      if (n > LMP.n) {
        LMP.n = n;
        if (AC?.state === 'running' && G.vol) {
          layerT(AC.currentTime, 220 + n * 70, 0.22, 0.1 + n * 0.02, 'sine', 330 + n * 90);
          layerN(AC.currentTime, 1500 + n * 300, 0.1, 0.06, 'bandpass', 3);
        }
      }
      if (LMP.p >= 1) {
        const L = LMP;
        if (stance) setStance(false);
        if (using) stopUse();
        target = null;
        snapTo = null;
        Object.assign(L, {
          go: 1,
          t: 0,
          cx: camx,
          cy: camy,
          T: clamp(hyp(L.to.x - G.x, L.to.y - G.y) / 900, 0.55, 1.15)
        });
        BFL.push({ x: G.x, y: G.y, l: 0.45, T: 0.45, ph: 1, out: 1 });
        if (AC?.state === 'running' && G.vol) sweep(AC.currentTime, 1800, 180, L.T, 0.3, 1.5);
        G.x = L.to.x;
        G.y = L.to.y;
      }
    } else if (LMP) {
      LMP.p -= dt * 2.4;
      if (LMP.p <= 0) LMP = null;
    }
  };
  startWorld.after(() => {
    LMP = null;
    BFL = [];
  });
  const h0 = hurtMe;
  hurtMe = (...a) => {
    if (LMP?.go) return;
    h0(...a);
  };
  const f0 = fire;
  fire = (s, g, a, o) => {
    if (o === P0 && LMP?.go) return;
    f0(s, g, a, o);
  };
  const p0 = person;
  person = (x, y, o) => {
    if (!o?.me || !LMP) return p0(x, y, o);
    if (LMP.go) return;
    const k = clamp(LMP.p, 0, 1),
      a = iso(G.x, G.y),
      b = iso(LMP.to.x, LMP.to.y),
      d = hyp(b[0] - a[0], b[1] - a[1]) || 1,
      ux = (b[0] - a[0]) / d,
      uy = (b[1] - a[1]) / d,
      t = calm ? 0 : tick;
    for (let i = 5; i > 0; i--) {
      const q = calm ? 0.5 : (t * 1.7 + i / 5) % 1,
        r = q * (26 + k * 84);
      X.save();
      X.translate(ux * r, uy * r);
      X.globalAlpha = (1 - q) * (0.14 + k * 0.5);
      p0(x, y, o);
      X.restore();
    }
    X.save();
    X.translate(calm ? 0 : Math.sin(t * 47) * k * 2.4, 0);
    X.globalAlpha = calm ? 1 - k * 0.5 : 1 - k * (0.35 + 0.35 * Math.abs(Math.sin(t * 23)));
    p0(x, y, o);
    X.restore();
    X.globalAlpha = 1;
  };
}

/* ---------- the light on the ground, and the blue fire ---------- */
{
  const g0 = groundSnag;
  groundSnag = s => {
    if (s.k !== 'lamp') return g0(s);
    if (!live(s)) {
      g0(s);
      return;
    }
    const t = calm ? 0 : tick + s.ph,
      d = G.in ? 999 : hyp(s.x - G.x, s.y - G.y),
      near = clamp(1 - (d - LR) / 170, 0, 1),
      k = LMP && !LMP.go && LMP.s === s ? clamp(LMP.p, 0, 1) : 0,
      pu = 0.5 + 0.5 * Math.sin(t * (2 + k * 9));
    X.save();
    X.translate(s.x, s.y);
    const g = X.createRadialGradient(0, 0, 3, 0, 0, LR * 1.22);
    g.addColorStop(0, `rgba(226,244,255,${0.5 + 0.3 * near})`);
    g.addColorStop(0.3, `rgba(96,176,255,${0.4 + 0.22 * near + 0.12 * pu})`);
    g.addColorStop(0.8, `rgba(48,104,240,${0.3 + 0.2 * near + 0.1 * pu})`);
    g.addColorStop(1, 'rgba(40,70,220,0)');
    X.fillStyle = g;
    X.beginPath();
    X.arc(0, 0, LR * 1.22, 0, 7);
    X.fill();
    X.lineCap = 'round';
    X.strokeStyle = '#8fd2ff';
    X.lineWidth = 1.6;
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698 + t * 0.35,
        r1 = LR * (0.25 + (i % 3) * 0.1),
        r2 = LR * 0.88;
      X.globalAlpha = 0.25 + 0.3 * near;
      X.beginPath();
      for (let j = 0; j < 7; j++) {
        const q = j / 6,
          b = a + q * 1.1 + Math.sin(t * 1.4 + i) * 0.1,
          r = r1 + (r2 - r1) * q;
        j ? X.lineTo(Math.cos(b) * r, Math.sin(b) * r) : X.moveTo(Math.cos(b) * r, Math.sin(b) * r);
      }
      X.stroke();
    }
    X.globalAlpha = 0.6 + 0.4 * near;
    X.lineWidth = 2.6;
    X.strokeStyle = '#bfe6ff';
    X.beginPath();
    X.arc(0, 0, LR, 0, 7);
    X.stroke();
    for (const o of [0, 0.5]) {
      const q = (t * 0.5 + o) % 1;
      X.globalAlpha = (1 - q) * 0.5;
      X.lineWidth = 1.6;
      X.beginPath();
      X.arc(0, 0, LR * (1 - q * 0.85), 0, 7);
      X.stroke();
    }
    if (k > 0) {
      X.globalAlpha = 1;
      X.lineWidth = 7;
      X.strokeStyle = '#fff';
      X.beginPath();
      X.arc(0, 0, LR + 5, -2.36, -2.36 + 6.283 * k);
      X.stroke();
      X.lineWidth = 3.4;
      X.strokeStyle = '#4fa4ff';
      X.stroke();
    }
    X.restore();
    if (s.show > 0 || near > 0.3)
      LBL.push([k > 0 ? 'Step out' : SNAGS.lamp.name, s.x, s.y, k > 0 ? '#bfe6ff' : '', 96]);
  };
  const tongue = (b, a, r, h, w, f, i) => {
    const x = b.x + Math.cos(a) * r,
      y = b.y + Math.sin(a) * r;
    return [
      x + y,
      7,
      () => {
        const p = iso(x, y),
          t = calm ? 0 : tick * 14 + i,
          hh = h * (0.8 + 0.2 * Math.sin(t)),
          al = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
        X.save();
        X.globalCompositeOperation = 'lighter';
        for (const [m, c] of [
          [1, `rgba(40,110,255,${0.6 * al})`],
          [0.66, `rgba(110,195,255,${0.75 * al})`],
          [0.32, `rgba(240,250,255,${0.9 * al})`]
        ]) {
          X.fillStyle = c;
          X.beginPath();
          X.moveTo(p[0] - w * m, p[1]);
          X.quadraticCurveTo(p[0] - w * m, p[1] - hh * m * 0.5, p[0] + Math.sin(t * 0.7) * 5, p[1] - hh * m);
          X.quadraticCurveTo(p[0] + w * m, p[1] - hh * m * 0.5, p[0] + w * m, p[1]);
          X.quadraticCurveTo(p[0], p[1] + 5 * m, p[0] - w * m, p[1]);
          X.fill();
        }
        X.restore();
      }
    ];
  };
  drawExtras.after((Q, vis) => {
    for (const b of BFL) {
      const f = 1 - b.l / b.T,
        n = 13;
      for (let i = 0; i < n; i++) {
        const up = Math.sin(Math.min(1, f * 1.6) * 3.1416 * 0.5) * (1 - Math.max(0, f - 0.4) / 0.6);
        Q.push(
          tongue(
            b,
            (i / n) * 6.283 + b.ph,
            b.out ? 26 * (1 - f) + 4 : 10 + 34 * f ** 0.6,
            (b.out ? 58 : 60 + ((i * 17) % 36)) * up + 4,
            8 + (i % 3) * 2,
            f,
            i
          )
        );
      }
      if (!b.out)
        Q.push([
          b.x + b.y - 3,
          7,
          () => {
            const p = iso(b.x, b.y, 30),
              z = 40 + f * 70,
              g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], z);
            g.addColorStop(0, `rgba(230,247,255,${0.9 * (1 - f)})`);
            g.addColorStop(0.35, `rgba(90,170,255,${0.6 * (1 - f)})`);
            g.addColorStop(1, 'rgba(40,90,240,0)');
            X.save();
            X.globalCompositeOperation = 'lighter';
            X.fillStyle = g;
            X.beginPath();
            X.arc(p[0], p[1], z, 0, 7);
            X.fill();
            X.restore();
          }
        ]);
    }
  });
  drawLights.after((vis, glows) => {
    if (G.in) return;
    for (const s of nearSnags())
      if (s.k === 'lamp' && live(s) && vis(s.x, s.y, 200))
        shine(null, s.x, s.y, LR * 2, [70, 140, 255], 0.55 + 0.12 * Math.sin(tick * 2 + s.ph));
    for (const b of BFL) shine(null, b.x, b.y, 260, [110, 185, 255], (1.1 * b.l) / b.T);
  });
}
SNAGS.lamp.text =
  'A street lamp with cold blue light pooled under it. The pool is its reach. Stand in it for a second and you come out beside the nearest other snag, a little burned. Step back out in time and nothing happens. Scrap puts it out for three seconds.';
