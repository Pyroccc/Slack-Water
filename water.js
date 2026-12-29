// Slack Water: the surface of it. The river does not flow, but it is not dead: light crawls over it, and the rain writes on it.
const WTL = (() => {
  const M = new Map();
  for (const s of solids)
    if (s.t === 'water')
      for (let i = Math.floor(s.x / 512); i <= Math.floor((s.x + s.w) / 512); i++)
        for (let j = Math.floor(s.y / 512); j <= Math.floor((s.y + s.h) / 512); j++) {
          const k = i * 4096 + j;
          M.has(k) || M.set(k, []);
          M.get(k).push(s);
        }
  return M;
})();
const riverAt = r => [OX + westAt(r) * CW + ST + 4, OX + bankAt(r) * CW - 40];
function wetAt(x, y) {
  const r = Math.floor(y / CH);
  if (r >= 0 && r < ROWS) {
    const [a, b] = riverAt(r);
    if (x > a && x < b)
      return !BRIDGES.some(k => y > k[1] * CH + 4 && y < k[1] * CH + 96) && !(Math.abs(y - DAMROW * CH - 168) < 40);
  }
  const L = WTL.get(Math.floor(x / 512) * 4096 + Math.floor(y / 512));
  return !!L && L.some(s => x > s.x + 6 && x < s.x + s.w - 6 && y > s.y + 6 && y < s.y + s.h - 6);
}
// one tile of moving light, brighter where two ripples cross
let CAUT = null;
const cauTile = () =>
  (CAUT ??= (() => {
    const n = 256,
      c = saCv(n),
      g = c.getContext('2d'),
      I = g.createImageData(n, n),
      D = I.data,
      T = 6.2832;
    for (let y = 0, i = 0; y < n; y++)
      for (let x = 0; x < n; x++, i += 4) {
        const u = (x / n) * T,
          v = (y / n) * T,
          w = Math.sin(u * 2 + Math.sin(v * 3) * 1.1) + Math.sin(v * 3 + Math.sin(u * 2 + 1) * 1.3),
          q = Math.sin(u * 5 + w * 1.5 + v) + Math.sin(v * 6 - w * 1.7 + u * 2),
          l = Math.max(0, 1 - Math.abs(q) * 1.55),
          s = l * l * l;
        D[i] = 176;
        D[i + 1] = 206;
        D[i + 2] = 200;
        D[i + 3] = s * 150;
      }
    g.putImageData(I, 0, 0);
    return c;
  })());
const WRG_ = [];
let ringC = null;
const ringTile = () =>
  (ringC ??= (() => {
    const c = saCv(64 * 6, 64),
      g = c.getContext('2d');
    for (let f = 0; f < 6; f++) {
      const t = (f + 0.5) / 6;
      g.save();
      g.translate(f * 64 + 32, 32);
      for (const [k, a] of [
        [1, 0.9],
        [0.58, 0.55]
      ]) {
        const r = 28 * t * k + 2;
        g.strokeStyle = `rgba(4,10,12,${0.55 * a * (1 - t)})`;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 2.6, r, 0, 7);
        g.stroke();
        g.strokeStyle = `rgba(206,226,226,${a * (1 - t) ** 0.8})`;
        g.lineWidth = 4.2 - t * 1.6;
        g.beginPath();
        g.arc(0, 0, r, 0, 7);
        g.stroke();
      }
      if (f < 2) {
        g.fillStyle = 'rgba(226,240,240,.8)';
        g.beginPath();
        g.arc(0, 0, 4 - f * 1.5, 0, 7);
        g.fill();
      }
      g.restore();
    }
    return c;
  })());
let ringT = 0,
  patW = null;
const patFor = () => (patW ??= X.createPattern(cauTile(), 'repeat'));
function waterTop(vis, cx, cy, hw, hh) {
  // drawn in the plane of the ground
  const R0 = Math.max(0, Math.floor((camy - 1100) / CH)),
    R1 = Math.min(ROWS - 1, Math.floor((camy + 1100) / CH)),
    P = [];
  const ext = (hw / K + (hh * 2) / K) / 2 + 40,
    x0 = camx - ext,
    x1 = camx + ext,
    y0 = camy - ext,
    y1 = camy + ext;
  for (let r = R0; r <= R1; r++) {
    const [a, b] = riverAt(r),
      u = Math.max(a, x0),
      v = Math.min(b, x1),
      p = Math.max(r * CH, y0),
      q = Math.min(r * CH + CH, y1);
    if (v > u && q > p) {
      const br = BRIDGES.some(k => k[1] === r);
      if (br) {
        if (q > r * CH + 100) P.push([u, Math.max(p, r * CH + 100), v, q]);
      } else P.push([u, p, v, q]);
    }
  }
  const seen = new Set();
  for (let i = Math.floor(x0 / 512); i <= Math.floor(x1 / 512); i++)
    for (let j = Math.floor(y0 / 512); j <= Math.floor(y1 / 512); j++)
      for (const s of WTL.get(i * 4096 + j) || [])
        if (!seen.has(s)) {
          seen.add(s);
          if (vis(s.x + s.w / 2, s.y + s.h / 2, Math.max(s.w, s.h)))
            P.push([s.x + 7, s.y + 7, s.x + s.w - 7, s.y + s.h - 7, 1]);
        }
  if (!P.length) {
    WRG_.length = 0;
    return;
  }
  const t = calm ? 3 : tick,
    day = clamp((AMBN[0] + AMBN[1] + AMBN[2]) / 420, 0.16, 1),
    rn = G.wx?.rain || 0,
    sev = G.wx?.sev || 0;
  X.save();
  X.beginPath();
  for (const [a, b, c, d, soft] of P)
    if (soft) {
      const m = Math.min(20, (c - a) / 4, (d - b) / 4);
      X.moveTo(a + m, b);
      X.lineTo(c - m, b);
      X.quadraticCurveTo(c, b, c, b + m);
      X.lineTo(c, d - m);
      X.quadraticCurveTo(c, d, c - m, d);
      X.lineTo(a + m, d);
      X.quadraticCurveTo(a, d, a, d - m);
      X.lineTo(a, b + m);
      X.quadraticCurveTo(a, b, a + m, b);
    } else X.rect(a, b, c - a, d - b);
  const lay = (sc, dx, dy, a) => {
    const p = patFor();
    p.setTransform(new DOMMatrix([sc, 0, 0, sc * 0.8, dx, dy]));
    X.globalAlpha = a;
    X.fillStyle = p;
    X.fill();
  };
  X.globalCompositeOperation = LV ? 'lighter' : 'source-over';
  const calmK = 1 - Math.min(0.55, rn * 0.5);
  lay(1.15, t * 5.5 + Math.sin(t * 0.23) * 26, t * 2.1, 0.2 * day * calmK);
  if (LV) lay(0.74, -t * 4.2, t * 5 + Math.cos(t * 0.31) * 20, 0.16 * day * calmK);
  X.restore();
  if (rn > 0.02) {
    // the rain, drop by drop: a patter, then a boil
    const cap = [26, 54, 96][LV],
      want = Math.min(cap, cap * (rn * 0.75 + sev * 0.5)),
      dt = clamp(t - ringT, 0, 0.1);
    ringT = t;
    let n = (want / 0.55) * dt;
    n = Math.floor(n) + (rnd() < n % 1 ? 1 : 0);
    for (let i = 0; i < n * 2 && WRG_.length < cap; i++) {
      const q = P[RI(0, P.length - 1)],
        x = R(q[0], q[2]),
        y = R(q[1], q[3]);
      if (wetAt(x, y) && vis(x, y, 10)) WRG_.push({ x, y, t, s: R(8, 17) * (1 + sev * 0.35) });
    }
    const c = ringTile();
    X.globalAlpha = Math.min(1, 0.5 + 0.6 * day);
    for (let i = WRG_.length - 1; i >= 0; i--) {
      const q = WRG_[i],
        f = (t - q.t) / 0.55;
      if (f >= 1 || f < 0) {
        WRG_[i] = WRG_[WRG_.length - 1];
        WRG_.pop();
        continue;
      }
      X.drawImage(c, ((f * 6) | 0) * 64, 0, 64, 64, q.x - q.s, q.y - q.s, q.s * 2, q.s * 2);
    }
    X.globalAlpha = 1;
  } else ringT = t;
}
