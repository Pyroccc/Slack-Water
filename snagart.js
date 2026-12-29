// Slack Water: what the anomalies look like. Nothing here is a clean circle or a bright line: they are stains, cuts, scorches and wrong weather. Each texture is painted once and only turned, stretched or faded after that.
const SA = {},
  saN = (() => {
    const P = new Float32Array(4096);
    let s = 90210;
    for (let i = 0; i < 4096; i++) {
      s = (s * 16807) % 2147483647;
      P[i] = s / 2147483647;
    }
    const v = (x, y) => P[(x & 63) + ((y & 63) << 6)],
      sm = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const a = Math.floor(x),
        b = Math.floor(y),
        u = sm(x - a),
        w = sm(y - b);
      return (v(a, b) * (1 - u) + v(a + 1, b) * u) * (1 - w) + (v(a, b + 1) * (1 - u) + v(a + 1, b + 1) * u) * w;
    };
  })();
const saF = (x, y, o = 4) => {
  let a = 0,
    k = 0.5,
    f = 1;
  for (let i = 0; i < o; i++) {
    a += saN(x * f + i * 17.3, y * f + i * 9.1) * k;
    k *= 0.5;
    f *= 2.03;
  }
  return a / (1 - 0.5 ** o);
};
const saCv = (w, h = w) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
function saPix(n, f) {
  const c = saCv(n),
    g = c.getContext('2d'),
    I = g.createImageData(n, n),
    D = I.data;
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i += 4) {
      const u = (x / n) * 2 - 1,
        v = (y / n) * 2 - 1,
        r = Math.sqrt(u * u + v * v),
        q = f(u, v, r, Math.atan2(v, u));
      D[i] = q[0];
      D[i + 1] = q[1];
      D[i + 2] = q[2];
      D[i + 3] = Math.max(0, Math.min(255, q[3]));
    }
  g.putImageData(I, 0, 0);
  return c;
}
const saS = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  },
  saR = k => {
    let n = k * 7919 + 13;
    return () => (n = (n * 16807) % 2147483647) / 2147483647;
  };
const SAK = {
  // an edge that wanders: soot, wet or dust, depending on the tint it is given
  stain: () =>
    saPix(150, (u, v, r, a) => {
      const e = saF(u * 3 + 9, v * 3 + 4),
        w = saF(u * 9, v * 9, 3),
        m = 1 - saS(0.5 + e * 0.34, 0.74 + e * 0.34, r);
      return [9 + w * 14, 8 + w * 12, 8 + w * 10, m * (110 + w * 120)];
    }),
  mud: () =>
    saPix(150, (u, v, r) => {
      const e = saF(u * 3 + 3, v * 3 + 8),
        w = saF(u * 8 + 5, v * 8, 3),
        m = 1 - saS(0.48 + e * 0.36, 0.8 + e * 0.3, r);
      return [70 + w * 50, 62 + w * 44, 48 + w * 34, m * (40 + w * 150)];
    }),
  // water that has a pull in it: sheared noise wound into a spiral, foam where it folds
  swirl: () =>
    saPix(200, (u, v, r, a) => {
      const s = a + 3.4 * Math.log(r + 0.06),
        x = Math.cos(s) * (1 + r * 2),
        y = Math.sin(s) * (1 + r * 2),
        n = saF(x * 1.7 + 20, y * 1.7 + 20, 4),
        f = saF(x * 5 + 3, y * 5 + 7, 3),
        foam = saS(0.56, 0.74, n * 0.6 + f * 0.4),
        m = 1 - saS(0.72, 1, r + (n - 0.5) * 0.3),
        d = 1 - saS(0, 0.5, r);
      return [
        14 + foam * 120 + n * 26,
        26 + foam * 128 + n * 34,
        28 + foam * 122 + n * 36,
        m * (90 + d * 120 + foam * 60)
      ];
    }),
  // the same winding, dry: grit, leaf and dust
  dust: () =>
    saPix(200, (u, v, r, a) => {
      const s = a + 2.6 * Math.log(r + 0.05),
        x = Math.cos(s) * (1 + r * 3),
        y = Math.sin(s) * (1 + r * 3),
        n = saF(x * 1.5 + 40, y * 1.5 + 11, 4),
        f = saF(x * 7 + 3, y * 7 + 7, 2),
        k = saS(0.46, 0.72, n * 0.65 + f * 0.35),
        m = (1 - saS(0.6, 1, r)) * saS(0.02, 0.2, r);
      return [132 + f * 44, 118 + f * 40, 98 + f * 34, m * k * 215];
    }),
  puff: () =>
    saPix(96, (u, v, r) => {
      const n = saF(u * 2.4 + 6, v * 2.4 + 2, 4),
        m = 1 - saS(0.15 + n * 0.4, 0.62 + n * 0.4, r);
      return [150, 142, 130, m * (30 + n * 150)];
    }),
  glow: () =>
    saPix(64, (u, v, r) => {
      const m = Math.max(0, 1 - r);
      return [255, 255, 255, m * m * m * 255];
    }),
  // caustics: light through moving water
  caus: () =>
    saPix(180, (u, v, r) => {
      const x = u * 4.2,
        y = v * 4.2,
        w = saF(x + 9, y + 3, 3) * 2.4,
        n =
          Math.abs(Math.sin((x + w) * 2.1 + saF(x * 1.4, y * 1.4, 2) * 4)) *
          Math.abs(Math.sin((y - w) * 2.3 + saF(x * 1.3 + 9, y * 1.3, 2) * 4)),
        l = 1 - saS(0, 0.24, n),
        m = 1 - saS(0.7, 1, r);
      return [168, 200, 190, m * l * 150];
    }),
  // broken paving: cracks run out from the middle, and everything small is flat
  crush: () => {
    const c = saCv(240),
      g = c.getContext('2d'),
      r = saR(5);
    g.translate(120, 120);
    g.lineCap = 'round';
    for (let i = 0; i < 17; i++) {
      let a = (i / 17) * 6.283 + r() * 0.3,
        d = 6 + r() * 14,
        w = 2.6;
      const E_ = 66 + r() * 46;
      g.beginPath();
      let x = Math.cos(a) * d,
        y = Math.sin(a) * d;
      for (; d < E_; d += 7 + r() * 7) {
        const q = a + (r() - 0.5) * 0.34,
          X2 = Math.cos(q) * d,
          Y2 = Math.sin(q) * d;
        for (const [c_, k, o] of [
          ['rgba(200,186,170,.22)', w + 1.4, 0.9],
          ['rgba(8,6,6,.85)', w, 0]
        ]) {
          g.strokeStyle = c_;
          g.lineWidth = k;
          g.beginPath();
          g.moveTo(x + o, y + o);
          g.lineTo(X2 + o, Y2 + o);
          g.stroke();
        }
        if (r() < 0.4) {
          const b = q + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.7),
            l = 8 + r() * 18;
          g.strokeStyle = 'rgba(8,6,6,.6)';
          g.lineWidth = w * 0.5;
          g.beginPath();
          g.moveTo(X2, Y2);
          g.lineTo(X2 + Math.cos(b) * l, Y2 + Math.sin(b) * l);
          g.stroke();
        }
        x = X2;
        y = Y2;
        w *= 0.84;
      }
    }
    for (let i = 0; i < 90; i++) {
      const a = r() * 6.283,
        d = Math.sqrt(r()) * 104,
        s = 1 + r() * 4;
      g.save();
      g.translate(Math.cos(a) * d, Math.sin(a) * d);
      g.rotate(r() * 6);
      g.fillStyle = ['rgba(120,108,98,.6)', 'rgba(60,52,47,.75)', 'rgba(150,132,112,.45)', 'rgba(96,58,40,.6)'][i % 4];
      g.beginPath();
      g.moveTo(-s, -s * 0.4);
      g.lineTo(s * 0.7, -s * 0.6);
      g.lineTo(s, s * 0.5);
      g.lineTo(-s * 0.5, s * 0.6);
      g.fill();
      g.restore();
    }
    return c;
  },
  // where lightning keeps coming down: a burned fern
  fern: () => {
    const c = saCv(240),
      g = c.getContext('2d'),
      r = saR(11);
    g.translate(120, 120);
    g.lineCap = 'round';
    const go = (x, y, a, l, w, n) => {
      if (n < 0 || w < 0.25) return;
      for (let i = 0; i < 4; i++) {
        const b = a + (r() - 0.5) * 0.55,
          X2 = x + (Math.cos(b) * l) / 4,
          Y2 = y + (Math.sin(b) * l) / 4;
        g.strokeStyle = `rgba(10,8,9,${0.35 + w * 0.16})`;
        g.lineWidth = w * 2.2;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X2, Y2);
        g.stroke();
        g.strokeStyle = `rgba(150,170,190,${0.1 + w * 0.07})`;
        g.lineWidth = w * 0.5;
        g.stroke();
        x = X2;
        y = Y2;
        a = b;
        if (r() < 0.75) go(x, y, a + (r() < 0.5 ? 1 : -1) * (0.45 + r() * 0.6), l * 0.52, w * 0.56, n - 1);
      }
    };
    for (let i = 0; i < 8; i++) go(0, 0, (i / 8) * 6.283 + r() * 0.5, 62 + r() * 44, 2.2, 4);
    return c;
  },
  // scored paving under the Loom: cuts as fine as hair, and what was cut
  cuts: () => {
    const c = saCv(240),
      g = c.getContext('2d'),
      r = saR(23);
    g.translate(120, 120);
    for (let i = 0; i < 64; i++) {
      const a = (i % 2 ? 0.35 : 1.9) + (r() - 0.5) * 0.5,
        d = (r() - 0.5) * 180,
        l = 20 + r() * 80,
        x = -Math.sin(a) * d,
        y = Math.cos(a) * d,
        o = (r() - 0.5) * 80;
      if (Math.hypot(x, y) > 104) continue;
      g.strokeStyle = `rgba(6,5,5,${0.25 + r() * 0.45})`;
      g.lineWidth = 0.5 + r() * 0.7;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * (o - l / 2), y + Math.sin(a) * (o - l / 2));
      g.lineTo(x + Math.cos(a) * (o + l / 2), y + Math.sin(a) * (o + l / 2));
      g.stroke();
      g.strokeStyle = 'rgba(190,178,160,.14)';
      g.lineWidth = 0.5;
      g.translate(0.8, 0.8);
      g.stroke();
      g.translate(-0.8, -0.8);
    }
    for (let i = 0; i < 34; i++) {
      const a = r() * 6.283,
        d = Math.sqrt(r()) * 92,
        s = 2 + r() * 4;
      g.save();
      g.translate(Math.cos(a) * d, Math.sin(a) * d);
      g.rotate(r() * 6);
      g.fillStyle = ['rgba(122,78,40,.75)', 'rgba(92,66,40,.7)', 'rgba(104,96,86,.6)', 'rgba(92,20,16,.6)'][i % 4];
      g.beginPath();
      g.arc(0, 0, s, 0, 3.1416);
      g.fill();
      g.restore();
    }
    return c;
  },
  // chalk: how somebody marked the edge once you know about it
  chalk: () => {
    const c = saCv(320),
      g = c.getContext('2d'),
      r = saR(31);
    g.translate(160, 160);
    g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * 6.283,
        w = 0.055 + r() * 0.045,
        d = 150 + (r() - 0.5) * 4;
      if (r() < 0.16) continue;
      for (let j = 0; j < 9; j++) {
        const b = a + (j / 9 - 0.5) * w * 2,
          e = d + (r() - 0.5) * 3.4;
        g.fillStyle = `rgba(236,230,216,${0.18 + r() * 0.5})`;
        g.fillRect(Math.cos(b) * e - 1, Math.sin(b) * e - 1, 1 + r() * 2.2, 1 + r() * 1.6);
      }
    }
    return c;
  },
  // boots, going round and round, and always the same pair
  prints: () => {
    const c = saCv(280),
      g = c.getContext('2d'),
      r = saR(41);
    g.translate(140, 140);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 17; i++) {
        const a = (i / 17) * 6.283 + k * 0.12,
          d = 118 - k * 30 + (i % 2 ? 7 : -7) + r() * 3;
        g.save();
        g.translate(Math.cos(a) * d, Math.sin(a) * d);
        g.rotate(a + 1.5708 + 0.1);
        g.fillStyle = `rgba(${k ? '16,13,20' : '10,8,14'},${0.62 - k * 0.16})`;
        g.beginPath();
        g.ellipse(0, -4, 3.4, 5.4, 0, 0, 7);
        g.fill();
        g.beginPath();
        g.ellipse(0, 5, 2.7, 3, 0, 0, 7);
        g.fill();
        g.fillStyle = 'rgba(150,140,190,.16)';
        for (let j = -7; j < 1; j += 2.4) g.fillRect(-2.4, j, 4.8, 0.8);
        g.restore();
      }
    return c;
  },
  // tide marks
  tide: () =>
    saPix(200, (u, v, r, a) => {
      const e = saF(u * 2.4 + 2, v * 2.4 + 6, 4),
        q = r + (e - 0.5) * 0.34,
        b = Math.abs(Math.sin(q * 21)) ** 14,
        w = saF(u * 12, v * 12, 2),
        m = 1 - saS(0.86, 0.98, q);
      return [92 + w * 40, 86 + w * 34, 66 + w * 28, m * (b * 170 + 34 * w + (1 - q) * 30)];
    }),
  // the Pilot Light: a gas flame, six moments of it
  flame: () => {
    const W0 = 44,
      H0 = 96,
      c = saCv(W0 * 6, H0),
      g = c.getContext('2d');
    for (let f = 0; f < 6; f++) {
      const I = g.createImageData(W0, H0),
        D = I.data;
      for (let y = 0, i = 0; y < H0; y++)
        for (let x = 0; x < W0; x++, i += 4) {
          const h = 1 - y / H0,
            u = (x / W0) * 2 - 1,
            n = saF(u * 1.3 + f * 7.7, h * 2.4 - f * 0.9 + 5, 3) - 0.5,
            m = saF(u * 3 + 2, h * 6 - f * 1.7, 2) - 0.5,
            w = Math.sin(Math.min(1, h * 1.75 + 0.08) * 1.7) * (1 - h) ** 0.62 * 0.86,
            k = Math.abs(u + n * h * 1.5) / (w + 0.001) + m * 0.5 * h,
            a = (1 - saS(0.42, 1, k)) * saS(0, 0.06, h) * (1 - saS(0.62, 0.98, h + n * 0.5)),
            core = 1 - saS(0, 0.5, k),
            low = 1 - saS(0.04, 0.4, h);
          D[i] = 40 * low + (1 - low) * (214 + 41 * core);
          D[i + 1] = 96 * low + (1 - low) * (104 + 112 * core - h * 40);
          D[i + 2] = 225 * low + (1 - low) * (30 + 96 * core);
          D[i + 3] = clamp(a * (110 + core * 145 - low * 40), 0, 255);
        }
      g.putImageData(I, f * W0, 0);
    }
    return c;
  },
  // cracks in the ground with something lit under them
  cinder: () => {
    const c = saCv(160),
      g = c.getContext('2d'),
      r = saR(77);
    g.drawImage(sa('stain'), 0, 0, 160, 160);
    g.translate(80, 80);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 11; i++) {
      let a = (i / 11) * 6.283 + r() * 0.4,
        x = Math.cos(a) * 5,
        y = Math.sin(a) * 5;
      for (let j = 0; j < 6; j++) {
        a += (r() - 0.5) * 0.9;
        const l = 5 + r() * 5,
          X2 = x + Math.cos(a) * l,
          Y2 = y + Math.sin(a) * l,
          f = 1 - j / 6;
        for (const [w, q] of [
          [5, 0.1],
          [2, 0.34],
          [0.8, 0.9]
        ]) {
          g.strokeStyle = `rgba(${240},${70 + 90 * f * q},${20},${q * f})`;
          g.lineWidth = w * f;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(X2, Y2);
          g.stroke();
        }
        x = X2;
        y = Y2;
      }
    }
    return c;
  },
  // a dome you can only see by what is wrong with the light on it
  dome: () => {
    const c = saCv(300, 260),
      g = c.getContext('2d'),
      r = saR(3),
      cx = 150,
      cy = 176,
      R_ = 140;
    g.save();
    g.beginPath();
    g.arc(cx, cy, R_, Math.PI, 0);
    g.ellipse(cx, cy, R_, R_ * 0.5, 0, 0, Math.PI);
    g.clip();
    let q = g.createRadialGradient(cx - 30, cy - 70, 30, cx, cy - 20, R_ * 1.02);
    q.addColorStop(0, 'rgba(190,205,210,.02)');
    q.addColorStop(0.72, 'rgba(190,205,212,.05)');
    q.addColorStop(0.93, 'rgba(200,214,220,.2)');
    q.addColorStop(1, 'rgba(228,238,242,.4)');
    g.fillStyle = q;
    g.fillRect(0, 0, 300, 260);
    q = g.createLinearGradient(40, 30, 130, 170);
    q.addColorStop(0, 'rgba(240,247,250,.3)');
    q.addColorStop(0.4, 'rgba(240,247,250,.05)');
    q.addColorStop(1, 'rgba(240,247,250,0)');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(34, 130);
    g.quadraticCurveTo(48, 60, 118, 40);
    g.quadraticCurveTo(78, 74, 66, 146);
    g.fill();
    for (let i = 0; i < 26; i++) {
      const x = 30 + r() * 240,
        y = 60 + r() * 150,
        l = 6 + r() * 22;
      g.strokeStyle = `rgba(226,234,238,${0.05 + r() * 0.12})`;
      g.lineWidth = 0.6 + r() * 0.8;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (x - 150) * 0.04, y + l * 0.5, x + (x - 150) * 0.02, y + l);
      g.stroke();
      g.beginPath();
      g.arc(x + (x - 150) * 0.02, y + l, 0.9, 0, 7);
      g.fillStyle = 'rgba(235,242,246,.3)';
      g.fill();
    }
    g.restore();
    g.strokeStyle = 'rgba(214,226,232,.35)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, cy, R_, Math.PI * 1.04, Math.PI * 1.96);
    g.stroke();
    return c;
  }
};
const sa = k => (SA[k] ??= SAK[k]());
const saG = (k, r, a, rot = 0) => {
  if (a <= 0.01) return;
  X.globalAlpha = Math.min(1, a);
  if (rot) {
    X.save();
    X.rotate(rot);
  }
  X.drawImage(sa(k), -r, -r, r * 2, r * 2);
  if (rot) X.restore();
};
const SGLT = {};
const tintGlow = c =>
  (SGLT[c] ??= (() => {
    const o = saCv(64),
      g = o.getContext('2d');
    g.drawImage(sa('glow'), 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = c;
    g.fillRect(0, 0, 64, 64);
    return o;
  })());
const shineAt = (x, y, r, c, a) => {
  if (a <= 0.01) return;
  const o = X.globalCompositeOperation;
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = Math.min(1, a);
  X.drawImage(tintGlow(c), x - r, y - r, r * 2, r * 2);
  X.globalCompositeOperation = o;
  X.globalAlpha = 1;
};
const strike_ = (a, b, w, c, seed, br = 1) => {
  // lightning: thin, forked, and gone
  const r = saR(seed | 0),
    n = 9;
  let x = a[0],
    y = a[1];
  const P = [[x, y]];
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      j = (1 - Math.abs(t - 0.5)) * Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.11;
    P.push([
      a[0] + (b[0] - a[0]) * t + (i < n ? (r() - 0.5) * j : 0),
      a[1] + (b[1] - a[1]) * t + (i < n ? (r() - 0.5) * j : 0)
    ]);
  }
  const ln = (L, wd, col, al) => {
    X.globalAlpha = al;
    X.strokeStyle = col;
    X.lineWidth = wd;
    X.lineJoin = 'miter';
    X.beginPath();
    L.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
    X.stroke();
  };
  ln(P, w * 3.4, c, 0.16);
  ln(P, w * 1.4, c, 0.5);
  ln(P, w * 0.5, '#f3f8ff', 0.95);
  if (br)
    for (let k = 0; k < 2; k++) {
      const p = P[2 + ((r() * 5) | 0)],
        l = 8 + r() * 18,
        q = r() * 6.283;
      strike_(p, [p[0] + Math.cos(q) * l, p[1] + Math.sin(q) * l * 0.7], w * 0.5, c, seed * 3 + k + 7, 0);
    }
  X.globalAlpha = 1;
};
/* ---------- the Loom: strung once for each place, then only the light on it moves ---------- */
const LOOMS = new Map();
function loomOf(s) {
  const z = clamp(Math.round(M0[0] * 2) / 2, 1, 3),
    k = s.x + ',' + s.y + ',' + z;
  let o = LOOMS.get(k);
  if (o) return o;
  if (LOOMS.size > 10) LOOMS.delete(LOOMS.keys().next().value);
  const R_ = SNAGS.loom.r,
    w = R_ * K * 2.95,
    h = R_ * K * 1.5 + 74,
    r = saR(Math.abs((s.x * 3 + s.y) | 0) + 1),
    T = [],
    c = saCv(Math.ceil(w * z), Math.ceil(h * z)),
    g = c.getContext('2d'),
    at = (x, y, u) => [(x - y) * K + w / 2, ((x + y) * K) / 2 - u * ZS + h - R_ * K * 0.75 - 4];
  for (let i = 0; i < 58; i++) {
    const A = (i % 3 === 0 ? 0.4 : i % 3 === 1 ? 1.95 : r() * 3.14) + (r() - 0.5) * 0.22,
      d = (r() - 0.5) * 1.75 * R_,
      l = Math.sqrt(Math.max(0, R_ * R_ * 0.96 - d * d)),
      cx = -Math.sin(A) * d,
      cy = Math.cos(A) * d,
      e = l * (0.7 + r() * 0.3),
      u = 9 + r() * 13,
      v = u + (r() - 0.5) * 16;
    if (l < 14) continue;
    T.push({
      a: at(cx - Math.cos(A) * e, cy - Math.sin(A) * e, Math.max(2, u)),
      b: at(cx + Math.cos(A) * e, cy + Math.sin(A) * e, Math.max(2, v)),
      sag: 1 + r() * 4,
      br: r()
    });
  }
  g.scale(z, z);
  g.lineCap = 'round';
  const mid = t => [(t.a[0] + t.b[0]) / 2, (t.a[1] + t.b[1]) / 2 + t.sag * 2];
  for (const t of T) {
    const m = mid(t),
      q = g.createLinearGradient(...t.a, ...t.b),
      c0 = t.br > 0.82 ? '226,226,214' : '168,170,164',
      a = 0.1 + t.br * 0.4;
    q.addColorStop(0, `rgba(${c0},0)`);
    q.addColorStop(0.14, `rgba(${c0},${a * 0.5})`);
    q.addColorStop(0.3 + t.br * 0.4, `rgba(${c0},${a})`);
    q.addColorStop(0.9, `rgba(${c0},${a * 0.4})`);
    q.addColorStop(1, `rgba(${c0},0)`);
    g.strokeStyle = 'rgba(0,0,0,.2)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(t.a[0], t.a[1] + 1.2);
    g.quadraticCurveTo(m[0], m[1] + 1.2, t.b[0], t.b[1] + 1.2);
    g.stroke();
    g.strokeStyle = q;
    g.lineWidth = t.br > 0.82 ? 0.5 : 0.3;
    g.beginPath();
    g.moveTo(...t.a);
    g.quadraticCurveTo(...m, ...t.b);
    g.stroke();
    if (t.br > 0.5)
      for (let i = 0; i < 5; i++) {
        const u = 0.15 + r() * 0.7,
          x = (1 - u) ** 2 * t.a[0] + 2 * u * (1 - u) * m[0] + u * u * t.b[0],
          y = (1 - u) ** 2 * t.a[1] + 2 * u * (1 - u) * m[1] + u * u * t.b[1];
        g.fillStyle = r() < 0.25 ? 'rgba(120,18,14,.85)' : 'rgba(222,230,228,.7)';
        g.beginPath();
        g.ellipse(x, y + 0.5, 0.45 + r() * 0.4, 0.6 + r() * 0.5, 0, 0, 7);
        g.fill();
      }
  }
  for (let i = 0; i < 6; i++) {
    const t = T[(r() * T.length) | 0],
      m = mid(t),
      u = 0.3 + r() * 0.4,
      x = (1 - u) ** 2 * t.a[0] + 2 * u * (1 - u) * m[0] + u * u * t.b[0],
      y = (1 - u) ** 2 * t.a[1] + 2 * u * (1 - u) * m[1] + u * u * t.b[1],
      l = 6 + r() * 10;
    g.fillStyle = ['rgba(92,74,58,.92)', 'rgba(70,72,66,.92)', 'rgba(86,28,24,.92)'][i % 3];
    g.beginPath();
    g.moveTo(x - 2.4, y);
    g.lineTo(x + 2.2, y + 0.4);
    g.lineTo(x + 1.6 + r() * 2, y + l * 0.6);
    g.lineTo(x + 0.4, y + l);
    g.lineTo(x - 0.6, y + l * 0.7);
    g.lineTo(x - 2.2, y + l * 0.85);
    g.fill();
  } // what it caught
  o = { c, w, h, T, mid, R_ };
  LOOMS.set(k, o);
  return o;
}
let BENDING = 0; // 1 while the marks are being drawn for a wall (bend.js)
/* ---------- on the ground ---------- */
{
  const g0 = groundSnag;
  const MINE = new Set([
    'under',
    'press',
    'jar',
    'loom',
    'shift',
    'high',
    'lamp',
    'volt',
    'gust',
    'ember',
    'gyre',
    'arc',
    'hollow',
    'quiet'
  ]);
  groundSnag = s => {
    if (!MINE.has(s.k)) return g0(s);
    const D = SNAGS[s.k],
      r = D.r,
      on = live(s),
      t = calm ? s.ph : tick + s.ph,
      known = s.show > 0,
      v = on ? 1 : 0.35;
    X.save();
    X.translate(s.x, s.y);
    X.imageSmoothingEnabled = true;
    const turn = s.ph * 2.1;
    if (s.k === 'under') {
      saG('stain', r * 1.12, 0.7, turn);
      saG('swirl', r, 0.8 * v, -t * 0.55);
      saG('swirl', r * 0.66, 0.7 * v, -t * 1.05 + 2);
    } else if (s.k === 'press') {
      const c = ((tick + s.ph) % 2.6) / 2.6;
      saG('stain', r * 1.1, 0.8, turn);
      saG('crush', r * 1.12, 1, turn);
      saG('crush', r * 0.8, 0.7, turn + 1.3);
      X.globalAlpha = 0.1 + c * c * 0.62;
      const q = X.createRadialGradient(0, 0, r * 0.3 * c, 0, 0, r * (0.72 + 0.3 * c));
      q.addColorStop(0, '#050304');
      q.addColorStop(0.7, 'rgba(5,3,4,.75)');
      q.addColorStop(1, 'rgba(5,3,4,0)');
      X.fillStyle = q;
      X.beginPath();
      X.arc(0, 0, r * 1.05, 0, 7);
      X.fill();
      if (c < 0.3) {
        const f = c / 0.3;
        saG('puff', r * (0.7 + f * 0.75), (1 - f) * 0.8, turn);
      }
    } else if (s.k === 'jar') {
      saG('mud', r * 1.04, 0.55, turn);
      X.globalAlpha = 0.5;
      X.strokeStyle = '#1b1d1f';
      X.lineWidth = 2.4;
      X.beginPath();
      X.arc(0, 0, r * 0.985, 0, 7);
      X.stroke();
      X.globalAlpha = 0.34;
      X.strokeStyle = '#c9d4d8';
      X.lineWidth = 0.8;
      X.beginPath();
      X.arc(0, 0, r * 0.97, 2.2, 5.4);
      X.stroke();
    } else if (s.k === 'loom') {
      saG('stain', r * 1.05, 0.34, turn);
      saG('cuts', r * 1.1, 0.95, turn);
    } else if (s.k === 'shift') {
      saG('stain', r * 1.1, 0.45, turn);
      saG('prints', r * 1.02, 1, t * 0.035);
      saG('prints', r * 0.97, 0.8, t * 0.035 + 0.02);
      X.globalCompositeOperation = 'saturation';
      X.globalAlpha = BENDING ? 0 : 0.5; // there is no color under it to drain on a wall
      X.fillStyle = '#55555e';
      X.beginPath();
      X.arc(0, 0, r * 0.96, 0, 7);
      X.fill();
      X.globalCompositeOperation = 'source-over';
    } else if (s.k === 'high') {
      const l = Math.max(0, Math.sin(tick * 0.8 + s.ph)),
        q = r * (0.5 + 0.52 * l);
      saG('tide', r * 1.08, 0.8, turn);
      if (l > 0.02) {
        saG('stain', q * 1.12, 0.3 + l * 0.5, turn + 1);
        X.globalAlpha = 0.28 + l * 0.34;
        X.save();
        X.rotate(turn);
        X.beginPath();
        for (let i = 0; i <= 22; i++) {
          const a = (i / 22) * 6.283,
            d = q * (0.88 + 0.12 * saN((i % 22) * 0.7 + s.ph * 9, t * 0.5));
          i ? X.lineTo(Math.cos(a) * d, Math.sin(a) * d) : X.moveTo(d, 0);
        }
        X.closePath();
        X.fillStyle = '#16302f';
        X.fill();
        X.strokeStyle = '#a9bcb2';
        X.lineWidth = 1.4;
        X.globalAlpha = 0.35 * l + 0.1;
        X.stroke();
        X.clip();
        saG('caus', r * 1.1, 0.3 * l, t * 0.06);
        saG('caus', r * 0.62, 0.3 * l, -t * 0.09 + 1);
        X.restore();
      }
    } else if (s.k === 'lamp') {
      const d = G.in ? 999 : hyp(s.x - G.x, s.y - G.y),
        near = clamp(1 - (d - LR) / 170, 0, 1),
        k = LMP && !LMP.go && LMP.s === s ? clamp(LMP.p, 0, 1) : 0,
        fl = calm ? 1 : 0.86 + 0.14 * saN(t * 7, 3);
      saG('cinder', LR * 0.7, 0);
      saG('stain', LR * 1.1, 0.6, turn);
      if (on) {
        X.globalCompositeOperation = 'lighter';
        X.globalAlpha = (0.42 + 0.26 * near + k * 0.3) * fl;
        X.drawImage(tintGlow('#3d74d8'), -LR * 1.5, -LR * 1.5, LR * 3, LR * 3);
        X.globalAlpha = (0.3 + 0.3 * near) * fl;
        X.drawImage(tintGlow('#bfdcff'), -LR * 0.55, -LR * 0.55, LR * 1.1, LR * 1.1);
        X.globalCompositeOperation = 'source-over';
        saG('caus', LR * 1.02, 0.3 + 0.4 * near, t * 0.2);
        X.globalAlpha = 0.28 + 0.5 * near;
        X.strokeStyle = '#8fb9ee';
        X.lineWidth = 1.1;
        X.beginPath();
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * 6.283,
            q = LR * (0.985 + 0.03 * (saN((i % 40) * 0.9, t * 1.6) - 0.5));
          i ? X.lineTo(Math.cos(a) * q, Math.sin(a) * q) : X.moveTo(q, 0);
        }
        X.stroke();
        if (k > 0) {
          X.globalAlpha = 1;
          X.lineWidth = 5;
          X.strokeStyle = '#eaf3ff';
          X.beginPath();
          X.arc(0, 0, LR + 5, -2.36, -2.36 + 6.283 * k);
          X.stroke();
        }
      }
      X.restore();
      if (on) {
        if (known || near > 0.3) LBL.push([k > 0 ? 'Step out' : D.name, s.x, s.y, k > 0 ? '#bfe6ff' : '', 96]);
      } else if (s.off > 0) LBL.push([`Out: ${s.off.toFixed(1)}`, s.x, s.y, '#8fe0a4', 96]);
      return;
    } else if (s.k === 'volt' || s.k === 'arc') {
      const hot = s.k === 'arc' && on && s.ot < 6 ? 1 - s.ot / 6 : 0;
      saG('stain', r * 1.1, 0.6, turn);
      saG('fern', r * 1.12, 0.95, turn);
      if (on) {
        const f = Math.max(0, saN(t * 6, s.ph * 9) - 0.45) * 1.8 + hot * 0.3;
        X.globalCompositeOperation = 'lighter';
        X.globalAlpha = Math.min(0.7, 0.1 + f * 0.55);
        X.drawImage(tintGlow('#3e78c4'), -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
        const n = s.k === 'arc' ? (LV ? 4 : 2) : 1;
        for (let i = 0; i < n; i++) {
          const q = Math.floor(t * 8 + i * 1.7),
            a = q * 2.399 + i * 1.9;
          if (saN(q * 0.77, i * 3.1) < 0.4) continue;
          strike_(
            [Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12],
            [Math.cos(a + 0.3) * r * 0.9, Math.sin(a + 0.3) * r * 0.9],
            1.5,
            '#5f97de',
            q * 13 + i,
            LV > 0
          );
        }
        X.globalCompositeOperation = 'source-over';
      }
      if (s.k === 'arc') {
        X.restore();
        if (known) LBL.push([on ? D.name : `Shorted out: ${Math.ceil(s.off)}`, s.x, s.y, on ? '' : '#8fe0a4', 74]);
        X.save();
        X.translate(s.x, s.y);
      }
    } else if (s.k === 'gust') {
      saG('mud', r * 1.1, 0.4 * v, turn);
      if (on) {
        saG('dust', r * 1.05, 0.75, t * 2.6);
        saG('dust', r * 0.7, 0.6, t * 4.1 + 2);
      }
    } else if (s.k === 'ember') {
      saG('cinder', r * 1.18, on ? 1 : 0.3, turn);
      if (on) {
        X.globalCompositeOperation = 'lighter';
        X.globalAlpha = 0.2 + 0.16 * saN(t * 5, 8);
        X.drawImage(tintGlow('#c4561c'), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
        X.globalCompositeOperation = 'source-over';
      }
    } else if (s.k === 'gyre') {
      saG('stain', r * 1.12, 0.75 * (on ? 1 : 0.5), turn);
      saG('dust', r, on ? 0.85 : 0.2, t * (on ? 1.5 : 0.1));
      saG('dust', r * 0.72, on ? 0.9 : 0.15, t * (on ? 2.5 : 0.12) + 1);
      X.globalCompositeOperation = 'multiply';
      saG('swirl', r * 0.6, on ? 0.9 : 0.3, t * (on ? 3.2 : 0.2));
      X.globalCompositeOperation = 'source-over';
      const q = X.createRadialGradient(0, 0, 3, 0, 0, r * 0.34);
      q.addColorStop(0, 'rgba(6,5,9,.95)');
      q.addColorStop(1, 'rgba(6,5,9,0)');
      X.globalAlpha = on ? 1 : 0.4;
      X.fillStyle = q;
      X.beginPath();
      X.arc(0, 0, r * 0.34, 0, 7);
      X.fill();
    } else if (s.k === 'hollow') {
      X.globalAlpha = on ? 0.9 : 0.3;
      const q = X.createRadialGradient(0, 0, 2, 0, 0, r);
      q.addColorStop(0, '#040307');
      q.addColorStop(0.6, 'rgba(12,10,18,.75)');
      q.addColorStop(1, 'rgba(12,10,18,0)');
      X.fillStyle = q;
      X.beginPath();
      X.arc(0, 0, r, 0, 7);
      X.fill();
    } else {
      const k = on ? 1 : 0.18;
      X.globalCompositeOperation = 'saturation';
      X.globalAlpha = BENDING ? 0 : k;
      const g = X.createRadialGradient(0, 0, r * 0.4, 0, 0, r);
      g.addColorStop(0, '#808080');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      X.fillStyle = g;
      X.beginPath();
      X.arc(0, 0, r, 0, 7);
      X.fill();
      X.globalCompositeOperation = 'source-over';
      const h = X.createRadialGradient(0, 0, 4, 0, 0, r);
      h.addColorStop(0, '#020104');
      h.addColorStop(0.35, 'rgba(6,5,11,.86)');
      h.addColorStop(1, 'rgba(18,16,28,0)');
      X.globalAlpha = k * 0.85;
      X.fillStyle = h;
      X.beginPath();
      X.arc(0, 0, r, 0, 7);
      X.fill();
      for (let i = 0; i < 3; i++) {
        const q = 1 - ((t * 0.12 + i / 3) % 1);
        saG('dust', r * (0.2 + q * 0.9), k * 0.5 * (1 - q) * Math.min(1, q * 5), i * 2 - t * 0.16);
      }
    }
    if (known && s.k !== 'hollow') {
      X.globalAlpha = 0.62;
      X.drawImage(sa('chalk'), -r * 1.07, -r * 1.07, r * 2.14, r * 2.14);
    }
    X.restore();
    if (known && s.k !== 'arc') {
      const tiny = TINY[s.k];
      if (!tiny || s.show > 1)
        LBL.push([
          s.k === 'quiet' && !on ? `Open: ${s.off.toFixed(0)}` : D.name + (s.k === 'gyre' && !on ? ', slack' : ''),
          s.x,
          s.y,
          s.k === 'quiet' && !on ? '#8fe0a4' : '',
          tiny ? 58 : 62
        ]);
    }
  };
  /* ---------- standing up out of it ---------- */
  const s0 = standSnag;
  standSnag = s => {
    if (!MINE.has(s.k)) return s0(s);
    const D = SNAGS[s.k],
      p = iso(s.x, s.y),
      r = D.r * K,
      on = live(s),
      t = calm ? s.ph : tick + s.ph,
      W3 = (a, d, u) => iso(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, u),
      L = lit(s.x, s.y + 8);
    X.save();
    X.imageSmoothingEnabled = true;
    if (s.boom > 0) {
      const f = 1 - s.boom / 0.55;
      if (s.k === 'volt') {
        X.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const a = i * 1.26 + s.ph;
          strike_(
            [p[0], p[1] - 20],
            W3(a, 62, (i * 17) % 44),
            3 * (1 - f) + 0.6,
            '#5f97de',
            i * 71 + ((tick * 20) | 0)
          );
        }
        shineAt(p[0], p[1] - 22, 74 * (1 - f * 0.5), '#a9cdf5', (1 - f) * 0.9);
      } else if (s.k === 'gust')
        for (let i = 0; i < 4; i++) {
          X.globalAlpha = (1 - f) * 0.7;
          const q = 26 + i * 12 + f * 34;
          X.drawImage(sa('puff'), p[0] - q + (i % 2 ? 9 : -9), p[1] - q * 0.7 - i * 15 - f * 34, q * 2, q * 1.5);
        }
      else if (s.k === 'ember') {
        X.globalCompositeOperation = 'lighter';
        const n = ((tick * 14) | 0) % 6,
          h = 104 * (1 - f * 0.4);
        X.globalAlpha = 1 - f * 0.8;
        for (const [dx, k] of [
          [-13, 0.72],
          [12, 0.8],
          [0, 1]
        ])
          X.drawImage(sa('flame'), ((n + dx) & 5) * 44, 0, 44, 96, p[0] + dx - 24 * k, p[1] + 6 - h * k, 48 * k, h * k);
        shineAt(p[0], p[1] - 26, 92, '#e07a30', (1 - f) * 0.7);
      } else if (s.k === 'hollow')
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698,
            d = 10 + f * 52;
          X.globalAlpha = (1 - f) * 0.8;
          X.fillStyle = i % 3 ? '#0b0911' : '#6d6788';
          X.save();
          X.translate(p[0] + Math.cos(a) * d, p[1] - 27 + Math.sin(a) * d * 0.8);
          X.rotate(a * 2 + f * 5);
          X.beginPath();
          X.moveTo(0, -8);
          X.lineTo(3, 4);
          X.lineTo(-3, 5);
          X.fill();
          X.restore();
        }
    }
    if (s.k === 'loom' && on) {
      const o = loomOf(s),
        X0 = p[0] - o.w / 2,
        Y0 = p[1] - o.h + o.R_ * K * 0.75 + 4,
        b = s.show > 0 ? 1 : 0.82;
      X.globalAlpha = b;
      X.drawImage(o.c, X0, Y0, o.w, o.h);
      X.globalCompositeOperation = 'lighter';
      X.lineCap = 'round';
      const n = LV > 1 ? 7 : LV ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const q = t * 0.23 + i * 0.619,
          j = Math.floor(q),
          f = q - j,
          T = o.T[(j * 7 + i * 13) % o.T.length];
        if (!T) continue;
        const m = o.mid(T),
          at = u => [
            (1 - u) ** 2 * T.a[0] + 2 * u * (1 - u) * m[0] + u * u * T.b[0] + X0,
            (1 - u) ** 2 * T.a[1] + 2 * u * (1 - u) * m[1] + u * u * T.b[1] + Y0
          ],
          u = 0.08 + f * 0.84,
          a = at(Math.max(0, u - 0.1)),
          c = at(Math.min(1, u + 0.1)),
          e = at(u),
          k = Math.sin(f * 3.1416);
        const g = X.createLinearGradient(...a, ...c);
        g.addColorStop(0, 'rgba(255,248,226,0)');
        g.addColorStop(0.5, `rgba(255,248,226,${0.75 * k * b})`);
        g.addColorStop(1, 'rgba(255,248,226,0)');
        X.globalAlpha = 1;
        X.strokeStyle = g;
        X.lineWidth = 0.75;
        X.beginPath();
        X.moveTo(...a);
        X.quadraticCurveTo(...e, ...c);
        X.stroke();
      }
    } else if (s.k === 'jar') {
      const w = r * 2.46;
      X.globalAlpha = s.show > 0 ? 1 : 0.8;
      X.drawImage(sa('dome'), p[0] - w / 2, p[1] - w * 0.587, w, w * 0.867);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + s.ph,
          q = W3(a, D.r * (0.2 + ((i * 0.31) % 0.6)), 8 + ((i * 13) % 34));
        X.globalAlpha = 0.7;
        X.fillStyle = tint(['#8a5a30', '#6d5236', '#8f8a7c'][i % 3], L);
        X.save();
        X.translate(q[0], q[1]);
        X.rotate(i * 1.3);
        X.beginPath();
        X.ellipse(0, 0, 2.3, 1.1, 0, 0, 7);
        X.fill();
        X.restore();
      }
    } // leaves that were falling when it closed
    else if (s.k === 'under')
      for (let i = 0; i < 10; i++) {
        const q = (t * 0.16 + i * 0.1) % 1,
          d = D.r * (1 - q) * 0.92,
          a = i * 0.63 - t * (0.5 + q * 1.6),
          w = W3(a, d, 2 + (1 - q) * 3);
        X.globalAlpha = Math.min(1, q * 6) * (1 - q * 0.7);
        X.fillStyle = tint(['#7a4f28', '#5d6a44', '#8d8676', '#4b3a2a'][i % 4], L, 1.1);
        X.save();
        X.translate(w[0], w[1]);
        X.scale(1, 0.6);
        X.rotate(a * 2);
        X.beginPath();
        X.ellipse(0, 0, 3 + (i % 3), 1.3 + (i % 2) * 0.6, 0, 0, 7);
        X.fill();
        X.restore();
      }
    else if (s.k === 'press') {
      const c = ((tick + s.ph) % 2.6) / 2.6;
      for (let i = 0; i < 12; i++) {
        const a = i * 0.55 + s.ph,
          w = W3(
            a,
            D.r * (0.18 + ((i * 0.31) % 0.72)),
            c > 0.45 ? (c - 0.45) * (10 + (i % 4) * 7) * (0.8 + 0.2 * Math.sin(tick * 30 + i)) : 0
          );
        X.globalAlpha = 0.9;
        X.fillStyle = tint(['#8d8276', '#5d544c', '#a39788'][i % 3], L);
        X.fillRect(w[0], w[1], 1.6 + (i % 3) * 0.7, 1.3 + (i % 2) * 0.6);
      }
      if (c > 0.55) {
        const f = (c - 0.55) / 0.45,
          g = X.createLinearGradient(0, p[1] - 150, 0, p[1]);
        g.addColorStop(0, 'rgba(8,6,7,0)');
        g.addColorStop(1, `rgba(8,6,7,${0.3 * f})`);
        X.globalAlpha = 1;
        X.fillStyle = g;
        X.beginPath();
        X.moveTo(p[0] - r * 0.95, p[1]);
        X.lineTo(p[0] - r * 0.8, p[1] - 150);
        X.lineTo(p[0] + r * 0.8, p[1] - 150);
        X.lineTo(p[0] + r * 0.95, p[1]);
        X.ellipse(p[0], p[1], r * 1.1, r * 0.55, 0, 0, 3.1416);
        X.fill();
      }
    } else if (s.k === 'lamp') {
      const off = !on,
        B_ = '#2b2927',
        a = iso(s.x, s.y, 70);
      X.fillStyle = 'rgba(4,3,4,.5)';
      X.beginPath();
      X.ellipse(p[0], p[1] + 1, 9, 4.5, 0, 0, 7);
      X.fill();
      const g = X.createLinearGradient(p[0] - 3, 0, p[0] + 3, 0);
      g.addColorStop(0, tint('#55514c', L, 1.1));
      g.addColorStop(0.45, tint(B_, L, 1.2));
      g.addColorStop(1, tint('#0e0d0d', L));
      X.fillStyle = g;
      X.beginPath();
      X.moveTo(p[0] - 5, p[1]);
      X.lineTo(p[0] - 4, p[1] - 8);
      X.lineTo(p[0] - 2, p[1] - 11);
      X.lineTo(a[0] - 1.4, a[1]);
      X.lineTo(a[0] + 1.4, a[1]);
      X.lineTo(p[0] + 2, p[1] - 11);
      X.lineTo(p[0] + 4, p[1] - 8);
      X.lineTo(p[0] + 5, p[1]);
      X.fill();
      X.fillRect(a[0] - 8, a[1] + 8, 16, 1.5); // iron, taken up a century ago
      const f = off ? 0 : calm ? 0.9 : 0.72 + 0.28 * saN(t * 9, 1);
      X.fillStyle = off ? tint('#23211f', L) : `rgba(120,170,235,${0.34 + 0.3 * f})`;
      X.beginPath();
      X.moveTo(a[0] - 4, a[1] - 1);
      X.lineTo(a[0] + 4, a[1] - 1);
      X.lineTo(a[0] + 6.5, a[1] - 15);
      X.lineTo(a[0] - 6.5, a[1] - 15);
      X.fill();
      X.strokeStyle = tint('#1a1817', L, 1.5);
      X.lineWidth = 1;
      X.stroke();
      X.beginPath();
      X.moveTo(a[0], a[1] - 1);
      X.lineTo(a[0], a[1] - 15);
      X.stroke();
      X.fillStyle = tint('#23201e', L, 1.4);
      X.beginPath();
      X.moveTo(a[0] - 8, a[1] - 15);
      X.lineTo(a[0] + 8, a[1] - 15);
      X.lineTo(a[0] + 2.5, a[1] - 21);
      X.lineTo(a[0] + 1, a[1] - 25);
      X.lineTo(a[0] - 1, a[1] - 25);
      X.lineTo(a[0] - 2.5, a[1] - 21);
      X.fill();
      if (!off) {
        shineAt(a[0], a[1] - 8, 40, '#4f86de', 0.75 * f);
        shineAt(a[0], a[1] - 7, 13, '#e6f1ff', 0.95 * f);
        for (let i = 0; i < 3; i++) {
          const q = t * (1.7 + i * 0.4) + i * 2.1,
            x = a[0] + Math.cos(q) * (9 + i * 4) + Math.sin(q * 2.7) * 3,
            y = a[1] - 8 + Math.sin(q * 1.3) * (6 + i * 2);
          X.globalAlpha = 0.85;
          X.fillStyle = '#cfd6de';
          X.fillRect(x, y, 1.3, 0.9);
        }
      }
    } else if (s.k === 'volt' || s.k === 'arc') {
      if (on) {
        X.globalCompositeOperation = 'lighter';
        const big = s.k === 'arc',
          n = big ? (LV ? 4 : 2) : 1,
          hot = big && s.ot < 6 ? 1 - s.ot / 6 : 0;
        for (let i = 0; i < n; i++) {
          const q = Math.floor(t * (7 + hot * 6) + i * 0.41),
            z = saN(q * 1.31, i * 5.7);
          if (z < (big ? 0.42 : 0.3)) continue;
          const a = q * 2.4 + i * 1.6,
            d = big ? D.r * (0.15 + z * 0.6) : 3,
            w = W3(a, d, 0),
            u = W3(a + 1.1, d * 0.5, big ? 60 + z * 60 : 40 + z * 16);
          strike_(w, u, big ? 1.9 : 1.3, '#5f97de', q * 31 + i, LV > 0);
          shineAt(w[0], w[1], big ? 26 : 15, '#7fb0ee', 0.7);
        }
        if (!big) shineAt(p[0], p[1] - 46, 13, '#a9cdf5', 0.3 + 0.4 * saN(t * 11, 2));
        if (hot) shineAt(p[0], p[1] - 40, 80, '#3e78c4', hot * 0.5);
      }
    } else if (s.k === 'gust') {
      if (on)
        for (let i = 0; i < (LV ? 7 : 5); i++) {
          const h = i * 9,
            w = 9 + i * 3.6,
            sw = Math.sin(t * 2.2 + i * 0.7) * (1.5 + i * 0.8);
          X.globalAlpha = 0.62 - i * 0.055;
          X.save();
          X.translate(p[0] + sw, p[1] - 4 - h);
          X.scale(1, 0.46);
          X.rotate(t * (6 - i * 0.4) + i * 1.4);
          X.drawImage(sa('dust'), -w, -w, w * 2, w * 2);
          X.restore();
        }
      if (on)
        for (let i = 0; i < 5; i++) {
          const q = (t * 0.6 + i / 5) % 1,
            a = t * 5 + i * 1.9,
            w = 6 + q * 15;
          X.globalAlpha = Math.sin(q * 3.14);
          X.fillStyle = tint(['#7a4f28', '#8d8676', '#5d4a34'][i % 3], L, 1.1);
          X.save();
          X.translate(p[0] + Math.cos(a) * w, p[1] - q * 58 + Math.sin(a) * w * 0.4);
          X.rotate(a);
          X.beginPath();
          X.ellipse(0, 0, 2.6, 1.1, 0, 0, 7);
          X.fill();
          X.restore();
        }
    } else if (s.k === 'ember') {
      if (on) {
        X.globalCompositeOperation = 'lighter';
        const q = t * 9,
          n = Math.floor(q),
          f = q - n,
          h = 40 + 5 * saN(t * 3, 4),
          w = 19,
          dr = (j, a) => {
            X.globalAlpha = a;
            X.drawImage(sa('flame'), (((j % 6) + 6) % 6) * 44, 0, 44, 96, p[0] - w / 2, p[1] + 3 - h, w, h);
          };
        if (calm) dr(2, 0.95);
        else {
          dr(n, 1 - f * 0.8);
          dr(n + 1, 0.2 + f * 0.8);
        }
        shineAt(p[0], p[1] - 3, 9, '#3f74e0', 0.8);
        shineAt(p[0], p[1] - 14, 34, '#d2702a', 0.28 + 0.14 * saN(t * 8, 6));
        if (LV)
          for (let i = 0; i < 3; i++) {
            const u = (t * 0.45 + i / 3) % 1;
            X.globalAlpha = (1 - u) * 0.9;
            X.fillStyle = '#ffb066';
            X.fillRect(p[0] + Math.sin(t * 2 + i * 2.2) * (3 + u * 8), p[1] - 26 - u * 34, 0.9, 0.9);
          }
      } else {
        X.globalAlpha = 0.35;
        X.drawImage(sa('puff'), p[0] - 9, p[1] - 26, 18, 26);
      }
    } else if (s.k === 'gyre') {
      if (on)
        for (let i = 0; i < (LV ? 26 : 14); i++) {
          const q = (t * 0.42 + i * 0.137) % 1,
            w = W3(i * 2.4 + q * 6 + t * 1.3, D.r * (1 - q) * 0.95, 4 + q * q * 78);
          X.globalAlpha = Math.min(1, q * 5) * (1 - saS(0.86, 1, q));
          X.fillStyle = tint(['#6a5a48', '#4b423a', '#8d8272', '#574636'][i % 4], L, 1.1);
          X.save();
          X.translate(w[0], w[1]);
          X.rotate(i + t * 4);
          const z = 1.4 + (i % 4);
          X.beginPath();
          X.moveTo(-z, -z * 0.5);
          X.lineTo(z * 0.8, -z * 0.7);
          X.lineTo(z, z * 0.5);
          X.lineTo(-z * 0.6, z * 0.6);
          X.fill();
          X.restore();
        }
    } else if (s.k === 'high') {
      const l = Math.max(0, Math.sin(tick * 0.8 + s.ph));
      if (l > 0.3)
        for (let i = 0; i < 4; i++) {
          const w = W3(i * 1.7 + t * 0.1, D.r * (0.3 + i * 0.13), 2 + l * 4);
          X.globalAlpha = (l - 0.3) * 0.8;
          X.fillStyle = tint(['#5d4a34', '#7a6a4b'][i % 2], L);
          X.beginPath();
          X.ellipse(w[0], w[1], 4, 1.5, Math.sin(t + i) * 0.3, 0, 7);
          X.fill();
        }
    } else if (s.k === 'shift') {
      if (s.on > 2.2 && s.gx) {
        X.globalAlpha = 0.5;
        person(s.gx, s.gy, {
          ang: G.ang,
          step: tick * 90,
          mv: 1,
          f: G.f,
          suit: G.suit?.k,
          gun: gun()?.k,
          L: [0.5, 0.44, 0.72]
        });
      }
    } else if (s.k === 'hollow') {
      if (on) {
        const y = p[1] - 27 + Math.sin(t * 1.7) * 3;
        for (const [k, c, a] of [
          [1.5, 'rgba(26,21,38,.5)', 0.7],
          [1.18, 'rgba(12,10,18,.8)', 0.9],
          [1, '#030205', 1]
        ]) {
          X.globalAlpha = a;
          X.fillStyle = c;
          X.beginPath();
          for (let i = 0; i <= 18; i++) {
            const q = (i / 18) * 6.2832,
              n = 0.82 + 0.4 * saN((i % 18) * 0.8 + k * 9, t * 1.4);
            const x_ = p[0] + Math.cos(q) * 11 * k * n,
              y_ = y + Math.sin(q) * 22 * k * n;
            i ? X.lineTo(x_, y_) : X.moveTo(x_, y_);
          }
          X.closePath();
          X.fill();
        }
        X.globalAlpha = 0.35;
        X.strokeStyle = '#8f88ad';
        X.lineWidth = 0.7;
        X.beginPath();
        X.ellipse(p[0], y, 10, 21, 0, 3.6, 5.2);
        X.stroke();
      }
    } else if (s.k === 'quiet') {
      if (on)
        for (let i = 0; i < 18; i++) {
          const q = (t * 0.11 + i * 0.0555) % 1,
            w = W3(i * 2.4 + q * 2, D.r * (1 - q) * 0.92, 4 + q * 44);
          X.globalAlpha = Math.sin(q * 3.14) * 0.7;
          X.fillStyle = i % 4 ? '#77738f' : '#c9c5dc';
          X.fillRect(w[0], w[1], 1.7, 1.7);
        }
    }
    if (s.dr && on && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound) driftMote(p[0], p[1] - 20, D.col, s.ph);
    X.restore();
    X.globalAlpha = 1;
  };
}
// drift, lying where it formed: a thing you see by the light it bends
function driftMote(x, y, c, ph) {
  const t = calm ? ph : tick + ph,
    b = y - Math.sin(t * 1.9) * 2.5;
  X.save();
  shineAt(x, b, 30 + Math.sin(t * 2.6) * 3, c, 0.75);
  shineAt(x, b, 11, '#fff6e2', 0.75);
  X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + t * 0.22,
      l = 9 + 7 * saN(i * 3.1, t * 1.1),
      g = X.createLinearGradient(x, b, x + Math.cos(a) * l, b + Math.sin(a) * l * 0.8);
    g.addColorStop(0, 'rgba(255,246,226,.7)');
    g.addColorStop(1, 'rgba(255,246,226,0)');
    X.strokeStyle = g;
    X.lineWidth = 0.7;
    X.beginPath();
    X.moveTo(x, b);
    X.lineTo(x + Math.cos(a) * l, b + Math.sin(a) * l * 0.8);
    X.stroke();
  }
  X.globalCompositeOperation = 'source-over';
  X.fillStyle = '#15110f';
  X.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + t * 0.3,
      q = 3.4 + 1.5 * saN(i * 2.7, 4);
    i
      ? X.lineTo(x + Math.cos(a) * q, b + Math.sin(a) * q * 0.85)
      : X.moveTo(x + Math.cos(a) * q, b + Math.sin(a) * q * 0.85);
  }
  X.closePath();
  X.fill();
  X.strokeStyle = c;
  X.lineWidth = 0.8;
  X.globalAlpha = 0.9;
  X.stroke();
  X.restore();
}
if (typeof loadJobs === 'function') {
  const l0 = loadJobs;
  loadJobs = () => {
    const J = l0();
    J.unshift(...Object.keys(SAK).map(k => () => sa(k)));
    return J;
  };
}
