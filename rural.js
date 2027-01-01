// Slack Water: past the last streetlight. The land under the outskirts is laid out as it always was, but the grid of roads over it has gone back to grass. What is left are the lanes that go somewhere.
// weeds: a few dozen blades to a clump, painted once, leaning a little when the wind does
const TUFTC = new Map(),
  TOK = new Map();
function tuftOK(c, r, i, x, y) {
  const k = c * 4096 + r * 16 + i;
  let v = TOK.get(k);
  if (v === undefined) {
    v = freeAt(x, y, 13);
    if (v)
      for (const f of FK) {
        const g = GATE[f];
        if ((g && hyp(g.x - x, g.y - y) < 92) || inCamp(f, x, y, 0)) {
          v = false;
          break;
        }
      }
    if (v)
      for (const p of PYRES)
        if (hyp(p.x - x, p.y - y) < 48) {
          v = false;
          break;
        }
    if (v)
      for (const f of OUT) {
        const m = denMid(f);
        if (hyp(m.x - x, m.y - y) < 420) {
          v = false;
          break;
        }
      }
    TOK.set(k, v);
  }
  return v;
}
const tuftIm = (n, l) => {
  const key = n * 40 + l;
  let o = TUFTC.get(key);
  if (o) return o;
  if (TUFTC.size > 90) TUFTC.clear();
  const c = document.createElement('canvas'),
    W_ = 150,
    H_ = 105;
  c.width = W_;
  c.height = H_;
  const g = c.getContext('2d'),
    rr = seeded(3301 + n * 77),
    q = (a, b) => a + rr() * (b - a),
    m = l / 10,
    dry = [0.25, 0.7, 0.5, 0.9, 0.1][n];
  {
    const s = g.createRadialGradient(75, 92, 2, 75, 92, 40);
    s.addColorStop(0, 'rgba(10,9,6,.55)');
    s.addColorStop(1, 'rgba(10,9,6,0)');
    g.save();
    g.translate(0, 62);
    g.scale(1, 0.33);
    g.fillStyle = s;
    g.fillRect(0, 0, W_, H_ * 2);
    g.restore();
  }
  const N = 46;
  for (let i = 0; i < N; i++) {
    const k = i / N,
      x0 = 75 + q(-1, 1) * (17 - k * 5),
      y0 = 90 + q(-3, 3) + k * 3,
      h = q(20, 62) * (1 - Math.abs(x0 - 75) / 60) * (n === 3 ? 1.2 : 1),
      ln = (x0 - 75) * q(0.6, 1.7) + q(-13, 13),
      dp = q(0.05, 0.5) * Math.abs(ln),
      w = q(0.9, 2),
      C =
        rr() < dry
          ? [
              [112, 99, 62],
              [134, 119, 76],
              [90, 77, 50],
              [121, 104, 70]
            ][(rr() * 4) | 0]
          : [
              [58, 66, 38],
              [72, 80, 44],
              [48, 55, 34],
              [84, 86, 50]
            ][(rr() * 4) | 0],
      b = m * (0.55 + k * 0.6);
    const tx = x0 + ln,
      ty = y0 - h + dp,
      cx = x0 + ln * 0.22,
      cy = y0 - h * 0.68;
    const G_ = g.createLinearGradient(0, y0, 0, ty);
    G_.addColorStop(0, `rgb(${C.map(v => (v * b * 0.42) | 0)})`);
    G_.addColorStop(1, `rgb(${C.map(v => Math.min(255, v * b * 1.12) | 0)})`);
    g.fillStyle = G_;
    g.beginPath();
    g.moveTo(x0 - w, y0);
    g.quadraticCurveTo(cx - w * 0.7, cy, tx, ty);
    g.quadraticCurveTo(cx + w * 0.7, cy, x0 + w, y0);
    g.fill();
    if (n === 3 && i % 6 === 0) {
      g.strokeStyle = `rgb(${[128, 108, 72].map(v => (v * b) | 0)})`;
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(tx + ln * 0.1, ty - 8);
      g.stroke();
    }
  }
  TUFTC.set(key, c);
  return c;
};
function drawTuft(x, y, s) {
  const L = lit(x, y),
    l = clamp(Math.round(((L[0] + L[1] + L[2]) / 3) * 11), 1, 16),
    p = iso(x, y),
    sw = calm
      ? 0
      : (Math.sin(tick * 0.9 + x * 0.013) + 0.4 * Math.sin(tick * 2.3 + y * 0.02)) *
        (0.012 + Math.min(0.6, G.wx?.wd || 0.1) * 0.075),
    k = 0.3 + ((s * 7) % 5) * 0.035;
  X.save();
  X.translate(p[0], p[1] + 1);
  X.transform(1, 0, sw, 1, 0, 0);
  X.drawImage(tuftIm(s % 5, l), -75 * k, -91 * k, 150 * k, 105 * k);
  X.restore();
}
const isRural = (c, r) => c >= OLDC || (c >= 18 && r <= 8) || (c >= 17 && r >= 31);
const KV = {},
  KH = {}; // lanes that are still there: 2 paved, 1 dirt. V runs down the west side of a block, H along its north side
{
  const go = (t, ...P) => {
    for (let i = 1; i < P.length; i++) {
      let [c, r] = P[i - 1];
      const [d, e] = P[i];
      while (c !== d) {
        const k = Math.min(c, c + Math.sign(d - c));
        KH[k + ',' + r] = t;
        c += Math.sign(d - c);
      }
      while (r !== e) {
        const k = Math.min(r, r + Math.sign(e - r));
        KV[c + ',' + k] = t;
        r += Math.sign(e - r);
      }
    }
  };
  go(2, [22, 19], [25, 19], [25, 18], [28, 18]);
  go(2, [22, 25], [24, 25], [24, 26], [27, 26], [27, 27], [28, 27]);
  go(2, [22, 9], [22, 31]); // Hoosick Road, Route 2, and the town road between them
  go(1, [18, 3], [20, 3], [20, 5], [22, 5], [22, 9]);
  go(1, [22, 5], [24, 5], [24, 7], [25, 7], [25, 12], [24, 12], [24, 16], [23, 16], [23, 19]);
  go(1, [25, 9], [27, 9], [27, 14], [26, 14], [26, 18]);
  go(1, [24, 26], [24, 30], [25, 30], [25, 35]);
  go(1, [26, 18], [26, 22], [27, 22], [27, 26]);
  go(1, [17, 32], [19, 32], [19, 34], [22, 34], [22, 31], [25, 31]);
  go(1, [20, 5], [20, 9]);
  go(1, [24, 5], [24, 1], [26, 1]);
}
const hq_ = (a, b, k) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const laneOff = (c, r, v, t, amp = 1) => {
  const a = (hq_(c, r, v ? 1 : 2) - 0.5) * 44,
    b = (hq_(c, r, v ? 3 : 4) - 0.5) * 34;
  return (a * Math.sin(Math.PI * t) + b * Math.sin(2 * Math.PI * t)) * amp;
};
function lanePts(c, r, v, amp = 1, n = 14) {
  const x0 = OX + c * CW + 50,
    y0 = r * CH + 50,
    P = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      o = laneOff(c, r, v, t, amp);
    P.push(v ? [x0 + o, y0 + t * CH] : [x0 + t * CW, y0 + o]);
  }
  return P;
}
const TMEAD = () =>
  rtile('meadow', 512, 512, (g, r, w, h) => {
    g.fillStyle = '#4a4c33';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++)
      softB(
        g,
        r() * w,
        r() * h,
        30 + r() * 90,
        24 + r() * 60,
        ['#2f331f5c', '#6e6a4350', '#5a5a3a50', '#3a3d2660'][(r() * 4) | 0],
        w,
        h
      );
    for (let i = 0; i < 2600; i++) {
      const x = r() * w,
        y = r() * h,
        l = 3 + r() * 6;
      g.strokeStyle = ['#6d7348', '#7f7b4c', '#39412a', '#59623c', '#8a8054'][(r() * 5) | 0] + 'a0';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - l * 0.8 + r() * 2, y - l * 0.8 + r() * 2);
      g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = ['#8c6a34', '#7a3f22', '#a39a88'][(r() * 3) | 0] + '90';
      g.beginPath();
      g.ellipse(r() * w, r() * h, 1.6 + r() * 1.6, 1 + r(), r() * 3, 0, 7);
      g.fill();
    }
  });
const patOf = (g, t) => {
  const p = g.createPattern(t, 'repeat');
  p.setTransform?.(new DOMMatrix().scale(t.sx, t.sy));
  return p;
};
function layLane(g, P, t, r) {
  g.lineCap = g.lineJoin = 'round';
  const run = (w, c, a = 1) => {
      g.globalAlpha = a;
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    },
    side = (d, w, c, a) => {
      g.globalAlpha = a;
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      P.forEach((p, i) => {
        const q = P[Math.min(P.length - 1, i + 1)],
          o = P[Math.max(0, i - 1)],
          l = hyp(q[0] - o[0], q[1] - o[1]) || 1,
          x = p[0] - ((q[1] - o[1]) / l) * d,
          y = p[1] + ((q[0] - o[0]) / l) * d;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.stroke();
    };
  if (t === 2) {
    run(74, '#5b5340', 0.35);
    run(64, '#6b6149', 0.55);
    run(54, patOf(g, TROAD()));
    side(-26, 1.6, '#b9ae9266', 0.8);
    side(26, 1.6, '#b9ae9266', 0.8);
    g.setLineDash([24, 22]);
    run(2.6, '#c9a94e', 0.5);
    g.setLineDash([]);
  } else if (t === 1) {
    run(50, '#5d5238', 0.3);
    run(41, '#6a5c42', 0.6);
    run(35, patOf(g, TDIRT()));
    run(33, '#7a6a4b', 0.34);
    side(-8.5, 6, '#3b3021', 0.5);
    side(8.5, 6, '#3b3021', 0.5);
    run(5, '#5c6038', 0.42);
  } else {
    run(13, '#5f5238', 0.28);
    run(7, '#75664a', 0.4);
  }
  g.globalAlpha = 1;
}
// Bare silt creeping into a green tile: solid at the shared edge, scattered patches further in.
function siltBleed(g, x0, y0, dc, dr, rnd_) {
  const reach = 150,
    along = dc ? CH : CW,
    at = (a, d) => (dc ? [x0 + (dc < 0 ? d : CW - d), y0 + a] : [x0 + a, y0 + (dr < 0 ? d : CH - d)]);
  g.fillStyle = patOf(g, TDIRT());
  g.beginPath();
  for (let i = 0; i < 190; i++) {
    const near = i < 80,
      d = near ? rnd_() * 16 - 4 : rnd_() ** 1.9 * reach,
      p = at(rnd_() * along, d),
      s = near ? 14 + rnd_() * 16 : (5 + rnd_() * 20) * (1.1 - d / reach);
    g.moveTo(p[0] + s, p[1]);
    g.ellipse(p[0], p[1], s, s * (0.55 + rnd_() * 0.4), rnd_() * 3, 0, 7);
  }
  g.fill();
}
function greenOver(o, b) {
  const { c, r } = b,
    g = o.getContext('2d');
  g.save();
  const x0 = b.x - ST,
    y0 = b.y - ST;
  g.setTransform(CS, 0, 0, CS, -x0 * CS, -y0 * CS);
  let n = c * 131 + r * 977 + 5;
  const R_ = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) R_();
  const soil = b.silt ? TDIRT() : TMEAD(),
    pat = patOf(g, soil),
    paved = ['mall', 'lot', 'store'].includes(b.k),
    e = paved ? -10 : 8;
  g.fillStyle = pat;
  g.fillRect(x0 - 2, y0 - 2, ST + e, CH + 6);
  g.fillRect(x0 - 2, y0 - 2, CW + 6, ST + e);
  if (!paved) {
    g.beginPath();
    for (let i = 0; i < 74; i++) {
      const v = i % 2,
        a = ST + R_() * (v ? b.h : b.w),
        d = ST + 2 + R_() * 20,
        s = 7 + R_() * 17,
        x = x0 + (v ? d : a),
        y = y0 + (v ? a : d);
      g.moveTo(x + s, y);
      g.ellipse(x, y, s, s * (0.6 + R_() * 0.4), R_() * 3, 0, 7);
    }
    g.fill();
  }
  // the far edges of the block are grass too, so two fields meet as one
  if (!paved)
    for (const [far, v] of [
      [isRural(c + 1, r), 1],
      [isRural(c, r + 1), 0]
    ])
      if (far) {
        g.beginPath();
        for (let i = 0; i < 26; i++) {
          const a = ST + R_() * (v ? b.h : b.w),
            s = 6 + R_() * 14,
            d = (v ? CW : CH) - R_() * 16,
            x = x0 + (v ? d : a),
            y = y0 + (v ? a : d);
          g.moveTo(x + s, y);
          g.ellipse(x, y, s, s * 0.7, 0, 0, 7);
        }
        g.fill();
      }
  if (!b.silt)
    for (const [dc, dr] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ])
      if (BK[c + dc + ',' + (r + dr)]?.silt) siltBleed(g, x0, y0, dc, dr, R_);
  // a town street that comes this far and gives up
  const road = patOf(g, TROAD());
  for (const v of [0, 1]) {
    const urb = v
      ? r > 0 && !isRural(c, r - 1) && !KV[c + ',' + r]
      : !isRural(c - 1, r) && landAt(c - 1, Math.min(r, ROWS - 1)) && !KH[c + ',' + r];
    if (!urb) continue;
    g.fillStyle = road;
    g.beginPath();
    const L = 90 + R_() * 90,
      P = [[0, 8]];
    for (let i = 0; i <= 8; i++) P.push([L * (0.55 + R_() * 0.45), 8 + i * 10.5]);
    P.push([0, 92]);
    P.forEach(([d, q], i) => {
      const x = x0 + (v ? q : d),
        y = y0 + (v ? d : q);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.fill();
  }
  const seg = [
    [c, r, 1],
    [c, r - 1, 1],
    [c, r, 0],
    [c - 1, r, 0]
  ];
  for (const T of [0, 1, 2])
    for (const [a, z, v] of seg) {
      if (a < 0 || z < 0 || !isRural(a, z)) continue;
      const t = (v ? KV : KH)[a + ',' + z] || (hq_(a, z, v + 8) < 0.3 ? -1 : 0);
      if (t === (T || -1)) layLane(g, lanePts(a, z, v), t < 0 ? 0 : t, R_);
    }
  for (let i = 0; i < 240; i++) {
    const v = i % 2,
      a = R_() * (v ? CH : CW),
      d = R_() * 104,
      x = x0 + (v ? d : a),
      y = y0 + (v ? a : d),
      l = 4 + R_() * 6;
    g.strokeStyle = ['#7d8152', '#93895a', '#454d30'][(R_() * 3) | 0];
    g.globalAlpha = 0.55;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - l * 0.7 + R_() * 2, y - l * 0.7 + R_() * 2);
    g.stroke();
  }
  g.globalAlpha = 1;
  for (const s of b.sol || [])
    if (!s.b && s.t !== 'water' && (s.x < b.x || s.y < b.y))
      for (const [m, a] of [
        [9, '26'],
        [5, '30'],
        [1, '38']
      ]) {
        g.fillStyle = '#0a070a' + a;
        g.fillRect(s.x - m, s.y - m, s.w + m * 2.6, s.h + m * 2.6);
      }
  g.restore();
}
{
  const c0 = chunk;
  chunk = b => {
    const o = c0(b);
    if (o && !o.ru && isRural(b.c, b.r) && !b.f && !b.an) {
      o.ru = 1;
      greenOver(o, b);
    }
    return o;
  };
}

/* ---------- what stands beside a lane ---------- */
{
  for (let i = FIXED.length - 1; i >= 0; i--) {
    const l = FIXED[i],
      c = Math.floor((l.x - OX) / CW),
      r = Math.floor(l.y / CH);
    if (l.k === 'lamp' && isRural(c, r) && !['mall', 'store'].includes(BK[c + ',' + r]?.k)) FIXED.splice(i, 1);
  }
  const d0 = drawCover;
  drawCover = (o, L) => {
    const { x, y, w, h } = o;
    if (!isRural(Math.floor((x - OX) / CW), Math.floor(y / CH))) return d0(o, L);
    const along = w >= h,
      len = along ? w : h,
      dp = along ? h : w,
      k = hq_(Math.round(x), Math.round(y), 5),
      box = (a, b, l, d, z0, z1, c) =>
        along ? prism(x + a, y + b, l, d, z0, z1, c, L) : prism(x + b, y + a, d, l, z0, z1, c, L),
      p0 = iso(x + w / 2, y + h / 2);
    X.fillStyle = 'rgba(5,4,6,.34)';
    X.beginPath();
    const tl = !(len > 34 && k < 0.55) && CAST.log1?.im ? 0.5 : 1; // carved timber brings the ground it lies on
    X.ellipse(p0[0], p0[1], len * 0.72 * tl, len * 0.38 * tl, 0, 0, 7);
    X.fill();
    if (len > 34 && k < 0.55) {
      const n = Math.round(len / 9);
      for (let t = 0; t < 3; t++)
        for (let i = 0; i < n - (t === 2 ? 1 + (((k * 10) | 0) % 2) : 0); i++) {
          const q = hq_(i, t, k * 50),
            l = len / n;
          box(
            i * l + (t % 2 ? l * 0.3 : 0) * (i < n - 1),
            dp * 0.5 - 6 + q * 1.6,
            l - 0.8,
            11 - q * 2,
            t * 7,
            t * 7 + 6.4 + q,
            ['#7f7a6c', '#8d8674', '#6d6a5e', '#75705f'][(i * 3 + t) % 4]
          );
        }
    } else if (coverCast(k < 0.82 ? 'log' : 'pil', o, L, ((k * 40) | 0) % 2)) return;
    else if (k < 0.82) {
      const r = Math.min(13, dp * 0.5 + 5),
        a = along ? [x + 3, y + h / 2] : [x + w / 2, y + 3],
        b = along ? [x + w - 3, y + h / 2] : [x + w / 2, y + h - 3],
        A = iso(...a, r),
        B = iso(...b, r);
      X.lineCap = 'butt';
      X.strokeStyle = tint('#3d3017', L);
      X.lineWidth = r * 2.1;
      X.beginPath();
      X.moveTo(...A);
      X.lineTo(...B);
      X.stroke();
      X.strokeStyle = tint('#a88f4e', L);
      X.lineWidth = r * 1.96;
      X.beginPath();
      X.moveTo(...A);
      X.lineTo(...B);
      X.stroke();
      X.strokeStyle = tint('#d0b468', L, 0.8);
      X.lineWidth = r * 0.5;
      X.beginPath();
      X.moveTo(A[0], A[1] - r * 0.55);
      X.lineTo(B[0], B[1] - r * 0.55);
      X.stroke();
      X.strokeStyle = tint('#5e4b22', L);
      X.lineWidth = 0.8;
      X.beginPath();
      for (let i = 0; i < 16; i++) {
        const t = hq_(i, 1, k * 9),
          u = hq_(i, 2, k * 9) * 1.7 - 0.85;
        const px = A[0] + (B[0] - A[0]) * t,
          py = A[1] + (B[1] - A[1]) * t + u * r;
        X.moveTo(px, py);
        X.lineTo(px + 5, py + 1.6 * (B[1] > A[1] ? 1 : -1));
      }
      X.stroke();
      const E = B[1] > A[1] ? B : A;
      X.fillStyle = tint('#b79d58', L, 0.82);
      X.beginPath();
      X.ellipse(E[0], E[1], r * 0.62, r * 0.98, 0, 0, 7);
      X.fill();
      X.strokeStyle = tint('#6b5628', L);
      X.beginPath();
      for (let q = 0.25; q < 1; q += 0.25) {
        X.moveTo(E[0] + r * 0.6 * q, E[1]);
        X.ellipse(E[0], E[1], r * 0.6 * q, r * 0.95 * q, 0, 0, 7);
      }
      X.stroke();
    } else
      for (const [o_, z, c] of [
        [dp * 0.5 - 9, 0, '#5a4532'],
        [dp * 0.5 + 1, 0, '#644d38'],
        [dp * 0.5 - 4, 8, '#6d543d']
      ]) {
        const a = along ? iso(x, y + o_ + 4, z + 5) : iso(x + o_ + 4, y, z + 5),
          b = along ? iso(x + w, y + o_ + 4, z + 5) : iso(x + o_ + 4, y + h, z + 5);
        X.lineCap = 'round';
        X.strokeStyle = tint('#1d1510', L);
        X.lineWidth = 11.4;
        X.beginPath();
        X.moveTo(...a);
        X.lineTo(...b);
        X.stroke();
        X.strokeStyle = tint(c, L);
        X.lineWidth = 9.6;
        X.beginPath();
        X.moveTo(...a);
        X.lineTo(...b);
        X.stroke();
        X.strokeStyle = tint(c, L, 1.4);
        X.lineWidth = 2;
        X.beginPath();
        X.moveTo(a[0], a[1] - 3);
        X.lineTo(b[0], b[1] - 3);
        X.stroke();
        const E = b[1] > a[1] ? b : a;
        X.fillStyle = tint('#a58a63', L);
        X.beginPath();
        X.arc(E[0], E[1], 4.4, 0, 7);
        X.fill();
      }
  };
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    const c1 = Math.floor((camx - OX) / CW),
      r1 = Math.floor(camy / CH);
    if (c1 < 16) return;
    for (let r = r1 - 2; r <= r1 + 2; r++)
      for (let c = c1 - 2; c <= c1 + 2; c++) {
        if (r < 0 || r >= ROWS || c >= COLS || !isRural(c, r)) continue;
        for (const v of [0, 1])
          if ((v ? KV : KH)[c + ',' + r] && hq_(c, r, v + 20) < 0.55) {
            const P = lanePts(c, r, v, 1, 9),
              s = hq_(c, r, v + 30) < 0.5 ? -1 : 1,
              D = 34;
            for (let i = 1; i < 8; i++) {
              if (hq_(c * 9 + i, r, v + 40) < 0.16) continue;
              const a = P[i],
                b = P[i + 1],
                A = v ? [a[0] + s * D, a[1]] : [a[0], a[1] + s * D],
                B = v ? [b[0] + s * D, b[1]] : [b[0], b[1] + s * D];
              if (!vis(A[0], A[1])) continue;
              Q.push([
                A[0] + A[1],
                7,
                () =>
                  still('fc' + c + '.' + r + '.' + v + '.' + i, A[0], A[1], 76, 62, 48, () => {
                    const L = lit(A[0], A[1]),
                      p = iso(A[0], A[1]),
                      q = iso(A[0], A[1], 23),
                      n = iso(B[0], B[1], 23),
                      t = (hq_(i, c, r) - 0.5) * 4;
                    X.lineCap = 'round';
                    for (const [z, w] of [
                      [-3, 0.7],
                      [6, 0.7]
                    ]) {
                      X.strokeStyle = tint('#8f8a7c', L, 0.8);
                      X.lineWidth = w;
                      X.beginPath();
                      X.moveTo(q[0] + t, q[1] - z + 6);
                      X.quadraticCurveTo((q[0] + n[0]) / 2, (q[1] + n[1]) / 2 - z + 10, n[0], n[1] - z + 6);
                      X.stroke();
                    }
                    X.strokeStyle = tint('#1d1510', L);
                    X.lineWidth = 4;
                    X.beginPath();
                    X.moveTo(...p);
                    X.lineTo(q[0] + t, q[1]);
                    X.stroke();
                    X.strokeStyle = tint('#7b6248', L);
                    X.lineWidth = 2.6;
                    X.stroke();
                  }),
                {
                  x: Math.min(A[0], B[0]),
                  y: Math.min(A[1], B[1]),
                  w: Math.abs(A[0] - B[0]),
                  h: Math.abs(A[1] - B[1]),
                  z: 26
                }
              ]);
            }
          }
        if (LV)
          for (let i = 0; i < 9; i++) {
            const v = i % 2,
              a = hq_(c, r, 50 + i) * (v ? CH : CW),
              d = 6 + hq_(c, r, 60 + i) * 88,
              x = OX + c * CW + (v ? d : a),
              y = r * CH + (v ? a : d);
            if (((v ? KV : KH)[c + ',' + r] && Math.abs(d - 50) < 34) || !vis(x, y) || !tuftOK(c, r, i, x, y)) continue;
            Q.push([x + y, 7, () => drawTuft(x, y, i + c * 3 + r)]);
          }
      }
  });
}
{
  const s0 = streetAt;
  streetAt = (x, y) => {
    const c = Math.floor((x - OX) / CW),
      r = Math.floor(y / CH);
    if (!isRural(c, r) || r >= ROWS) return s0(x, y);
    const v = KV[c + ',' + r],
      h = KH[c + ',' + r],
      fx = x - OX - c * CW,
      fy = y - r * CH;
    if (v && fx < 230 && (!h || fx < fy)) return nsAt(c, r) || 'Town road';
    if (h && fy < 230)
      return h === 2
        ? c >= OLDC
          ? r < 22
            ? 'Hoosick Road'
            : 'Route 2'
          : EW[r]
        : EW[r].replace(/Street|Avenue/, 'Road');
    return (
      {
        woods: 'The woods',
        orchard: 'Old orchard',
        field: 'Open field',
        mire: 'The mire',
        farm: 'Farmland',
        barn: 'Farmland',
        pond: 'By the pond'
      }[blockAt(x, y)?.k] || 'Open country'
    );
  };
}

/* ---------- on the map ---------- */
const LAND = {
  woods: '#2f3c27',
  orchard: '#424b2f',
  field: '#565033',
  mire: '#33413c',
  barn: '#4d4732',
  farm: '#524d34',
  pond: '#3a4731',
  green: '#3f4830',
  park: '#38452e'
};
function ruralBlock(g, b, X1, Y1, k) {
  const x = X1(OX + b.c * CW),
    y = Y1(b.r * CH),
    w = CW * k,
    h = CH * k;
  g.fillStyle = '#3b422c';
  g.fillRect(x - 0.6, y - 0.6, w + 1.2, h + 1.2);
}
function ruralLand(g, B, X1, Y1, k) {
  // open ground first, then whatever grows or lies on it, each with its own hand
  if (!B.length) return;
  const all = new Path2D(),
    by = {};
  for (const b of B) all.rect(X1(OX + b.c * CW) - 0.6, Y1(b.r * CH) - 0.6, CW * k + 1.2, CH * k + 1.2);
  g.fillStyle = svInk(g, 'grass', X1, Y1, k);
  g.fill(all);
  for (const b of B) {
    const c = LAND[b.k];
    if (!c) continue;
    const x = X1(b.x + b.w * (0.35 + hq_(b.c, b.r, 1) * 0.3)),
      y = Y1(b.y + b.h * (0.35 + hq_(b.c, b.r, 2) * 0.3)),
      R1 = CW * k * (0.6 + hq_(b.c, b.r, 3) * 0.3),
      n = 20,
      P = [],
      p = new Path2D(),
      tame = b.k === 'field' || b.k === 'farm' || b.k === 'orchard';
    if (tame) {
      // worked land has corners
      const a0 = (hq_(b.c, b.r, 5) - 0.5) * 0.34;
      for (const [u, v] of [
        [-1, -1],
        [0.1, -1.08],
        [1, -0.9],
        [1.06, 0.2],
        [0.94, 1],
        [-0.3, 1.05],
        [-1.03, 0.9]
      ]) {
        const q = R1 * (0.74 + hq_(b.c * 5 + u * 9, b.r + v * 7, 4) * 0.12);
        P.push([x + (u * Math.cos(a0) - v * Math.sin(a0)) * q, y + (u * Math.sin(a0) + v * Math.cos(a0)) * q]);
      }
      P.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q)));
    } else {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832,
          q = R1 * (0.8 + hq_(b.c * 11 + i, b.r, 4) * 0.24 + Math.sin(a * 3 + b.c) * 0.09);
        P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
      }
      P.forEach((q, i) => {
        const o = P[(i + 1) % n],
          m = [(q[0] + o[0]) / 2, (q[1] + o[1]) / 2];
        i ? p.quadraticCurveTo(...q, ...m) : p.moveTo(...m);
      });
      p.quadraticCurveTo(...P[0], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
    }
    p.closePath();
    (by[b.k] ??= []).push([p, b]);
  }
  for (const [kind, L] of Object.entries(by)) {
    const ink = SVKIND[kind] || 'grass';
    for (const [p, b] of L) {
      g.fillStyle = LAND[kind];
      g.globalAlpha = 0.86;
      g.fill(p);
      g.globalAlpha = 1;
      g.fillStyle = svInk(
        g,
        ink,
        X1,
        Y1,
        k,
        ink === 'field' ? Math.round(hq_(b.c, b.r, 6) * 3) * 45 + (hq_(b.c, b.r, 5) - 0.5) * 19 : 0
      );
      g.fill(p);
      if (ink === 'field' || ink === 'orchard') {
        // a hedge or a wall round it
        g.strokeStyle = '#15170fb0';
        g.lineWidth = Math.max(0.8, 9 * k);
        g.stroke(p);
      }
    }
  }
  const run = new Path2D(),
    wet = new Path2D();
  for (const b of B)
    if (b.k === 'pond') {
      wet.moveTo(X1(b.x + b.w * 0.8), Y1(b.y + b.h / 2));
      wet.ellipse(X1(b.x + b.w / 2), Y1(b.y + b.h / 2), b.w * 0.3 * k, b.h * 0.26 * k, 0, 0, 6.2832);
    } else if (b.k === 'creek') {
      run.moveTo(X1(b.x - ST), Y1(b.y + 165));
      run.bezierCurveTo(X1(b.x + 80), Y1(b.y + 100), X1(b.x + 190), Y1(b.y + 230), X1(b.x + b.w + 6), Y1(b.y + 165));
    }
  svWater(g, wet, X1, Y1, k);
  g.lineCap = g.lineJoin = 'round';
  for (const [w, c] of [
    [150, '#1a1f17'],
    [124, '#54665d'],
    [110, '#1d3a3e'],
    [54, '#15292d'],
    [110, svInk(g, 'water', X1, Y1, k)]
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w * k;
    g.stroke(run);
  }
}
// still water: a muddy rim, the deep part, and ripples
function svWater(g, p, X1, Y1, k) {
  g.strokeStyle = '#1a1f17';
  g.lineWidth = Math.max(1.5, 36 * k);
  g.stroke(p);
  g.strokeStyle = '#54665d';
  g.lineWidth = Math.max(0.8, 13 * k);
  g.stroke(p);
  g.fillStyle = '#1d3a3e';
  g.fill(p);
  g.fillStyle = svInk(g, 'water', X1, Y1, k);
  g.fill(p);
}
function ruralRoads(g, X1, Y1, k) {
  g.lineCap = g.lineJoin = 'round';
  for (const [pass, S] of [
    [0, 1],
    [1, 1],
    [0, 2],
    [1, 2]
  ])
    for (const v of [0, 1])
      for (const [q, t] of Object.entries(v ? KV : KH)) {
        if (t !== S) continue;
        const [c, r] = q.split(',').map(Number),
          P = lanePts(c, r, v, 2.9, 12);
        g.strokeStyle = pass ? (t === 2 ? '#a3998a' : '#8d7c5c') : '#15130f';
        g.lineWidth = (t === 2 ? 62 : 40) * k + (pass ? 0.4 : 2);
        if (pass && t === 1 && k > 0.06) g.setLineDash([9, 3]);
        g.beginPath();
        P.forEach((p, i) => (i ? g.lineTo(X1(p[0]), Y1(p[1])) : g.moveTo(X1(p[0]), Y1(p[1]))));
        g.stroke();
        g.setLineDash([]);
      }
}
