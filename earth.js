// Slack Water: what the ground is made of. Every surface is worked out once as a height and a color, lit from the same
// side as everything else, and repeats without a seam: asphalt, packed earth, grass, leaf litter, mud, plowed land,
// gravel, cobbles, brick, concrete and dried silt. The blocks are painted out of these.
const EARTH_U = 320, // street units across one sheet, before it repeats
  EARTH = {},
  EARTHB = {}; // scratch memory, shared by every sheet
function earth(name, seed, make) {
  if (EARTH[name]) return EARTH[name];
  const n = Math.round(EARTH_U * CS),
    s = n / EARTH_U,
    H = (EARTHB.H ??= new Float32Array(n * n)).fill(0),
    C = (EARTHB.C ??= new Float32Array(n * n * 3)),
    r = seeded(seed),
    wrap = v => ((v % n) + n) % n;
  for (let i = 0; i < 4; i++) r();
  const T = {
    n,
    s,
    H,
    C,
    r,
    pick: a => a[(r() * a.length) | 0],
    // soft random hills: pairs of how many fit across the sheet, and how tall they are
    noise(oct) {
      const out = new Float32Array(n * n);
      for (const [per, amp] of oct) {
        const L = Float32Array.from({ length: per * per }, () => (r() - 0.5) * amp),
          at = new Int32Array(n),
          to = new Int32Array(n),
          mix = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const v = (i * per) / n,
            q = v - (at[i] = v | 0);
          to[i] = (at[i] + 1) % per;
          mix[i] = q * q * (3 - 2 * q);
        }
        for (let y = 0, i = 0; y < n; y++) {
          const a = at[y] * per,
            b = to[y] * per,
            m = mix[y];
          for (let x = 0; x < n; x++, i++) {
            const p = at[x],
              q = to[x],
              w = mix[x],
              u = L[a + p] + (L[a + q] - L[a + p]) * w;
            out[i] += u + (L[b + p] + (L[b + q] - L[b + p]) * w - u) * m;
          }
        }
      }
      return out;
    },
    // every point of the sheet: f gives back a height and sets the color
    each(f) {
      for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) f(i, x / s, y / s);
    },
    ink(i, c, k = 1) {
      C[i * 3] = c[0] * k;
      C[i * 3 + 1] = c[1] * k;
      C[i * 3 + 2] = c[2] * k;
    },
    mix(i, c, a) {
      for (let j = 0; j < 3; j++) C[i * 3 + j] += (c[j] - C[i * 3 + j]) * a;
    },
    // a stone, a clod or a leaf: a rounded lump of one color, x y and sizes in street units
    lump(x, y, a, b, turn, h, c, { flat = 0, rib = 0 } = {}) {
      x *= s;
      y *= s;
      a *= s;
      b *= s;
      const m = Math.ceil(Math.max(a, b)),
        cs = Math.cos(turn),
        sn = Math.sin(turn),
        x0 = Math.round(x),
        y0 = Math.round(y),
        base = H[wrap(y0) * n + wrap(x0)];
      for (let j = -m; j <= m; j++)
        for (let i = -m; i <= m; i++) {
          const dx = x0 + i - x,
            dy = y0 + j - y,
            u = (dx * cs + dy * sn) / a,
            v = (dy * cs - dx * sn) / b,
            q = u * u + v * v;
          if (q > 1) continue;
          const o = wrap(y0 + j) * n + wrap(x0 + i),
            up = Math.sqrt(1 - q),
            k = (flat ? 0.92 : 0.72 + 0.28 * up) * (rib && Math.abs(v) < 0.2 ? 0.8 : 1);
          H[o] = base + h * (flat ? 0.6 + 0.4 * up : up);
          const e = Math.min(1, (1 - q) * m * 0.9); // a soft rim, a pixel wide
          for (let z = 0; z < 3; z++) C[o * 3 + z] += (c[z] * k - C[o * 3 + z]) * e;
        }
    },
    // one blade: dark where it is rooted, light at the tip, leaning the way things stand on the screen
    blade(x, y, len, lean, c0, c1, w = 0.9) {
      const k = Math.ceil(len * s * 1.1);
      for (let i = 0; i <= k; i++) {
        const t = i / k,
          px = (x + (-0.72 - lean * 0.5 * t) * len * t) * s,
          py = (y + (-0.72 + lean * 0.5 * t) * len * t) * s,
          ix = Math.floor(px),
          iy = Math.floor(py),
          fx = px - ix,
          fy = py - iy;
        for (const [a, b, q] of [
          [0, 0, (1 - fx) * (1 - fy)],
          [1, 0, fx * (1 - fy)],
          [0, 1, (1 - fx) * fy],
          [1, 1, fx * fy]
        ]) {
          const o = (wrap(iy + b) * n + wrap(ix + a)) * 3,
            e = q * w;
          for (let z = 0; z < 3; z++) C[o + z] += (c0[z] + (c1[z] - c0[z]) * t - C[o + z]) * e;
        }
      }
    },
    // a shadow that lies beside something, so it sits on the ground
    dim(x, y, a, k) {
      const m = Math.ceil(a * s),
        x0 = Math.round(x * s),
        y0 = Math.round(y * s);
      for (let j = -m; j <= m; j++)
        for (let i = -m; i <= m; i++) {
          const q = (i * i + j * j) / (m * m);
          if (q >= 1) continue;
          const o = (wrap(y0 + j) * n + wrap(x0 + i)) * 3,
            f = 1 - k * (1 - q);
          C[o] *= f;
          C[o + 1] *= f;
          C[o + 2] *= f;
        }
    }
  };
  const relief = make(T) ?? 0.5,
    c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d'),
    I = g.createImageData(n, n),
    D = I.data;
  for (let y = 0, i = 0; y < n; y++) {
    const u1 = ((y + n - 1) % n) * n,
      u2 = ((y + 1) % n) * n;
    for (let x = 0; x < n; x++, i++) {
      // the light comes from the upper left of the screen
      const l = x ? x - 1 : n - 1,
        d = x < n - 1 ? x + 1 : 0,
        v = clamp(
          ((H[i] - H[u1 + l]) * 0.7 + (H[y * n + l] - H[y * n + d]) * -0.35 + (H[i] - H[u2 + x]) * 0.15) * relief,
          -0.42,
          0.42
        ),
        k = 1 + v,
        w = v > 0 ? v * 20 : 0;
      D[i * 4] = C[i * 3] * k + w;
      D[i * 4 + 1] = C[i * 3 + 1] * k + w * 0.95;
      D[i * 4 + 2] = C[i * 3 + 2] * k + w * 0.8 - (v < 0 ? v * 6 : 0);
      D[i * 4 + 3] = 255;
    }
  }
  g.putImageData(I, 0, 0);
  c.sx = c.sy = EARTH_U / n;
  return (EARTH[name] = c);
}

/* ---------- hard ground ---------- */
// old asphalt: stones showing through the tar, hairline cracks where it has given way
const tarmac = (T, [dark, mid, pale], broken) => {
  const big = T.noise([
      [3, 1],
      [7, 0.7],
      [17, 0.4]
    ]),
    fine = T.noise([
      [60, 0.5],
      [150, 0.6]
    ]),
    a = T.noise([
      [9, 1],
      [21, 0.45],
      [60, 0.14]
    ]),
    b = T.noise([
      [13, 1],
      [34, 0.4],
      [80, 0.12]
    ]),
    where = T.noise([
      [4, 1],
      [9, 0.5]
    ]);
  T.each(i => {
    const q = clamp(big[i] * 0.62 + 0.5, 0, 1);
    T.ink(i, q < 0.5 ? dark : mid, 1);
    T.mix(i, q < 0.5 ? mid : pale, q < 0.5 ? q * 2 : q * 2 - 1);
    T.H[i] = big[i] * 0.6 + fine[i] * 0.55;
    const f = 1 + fine[i] * 0.16;
    for (let j = 0; j < 3; j++) T.C[i * 3 + j] *= f;
  });
  for (let i = 0; i < 15000; i++) {
    const k = 0.72 + T.r() * 0.62,
      c = T.pick([mid, pale, mid, [104, 99, 97]]);
    T.lump(T.r() * EARTH_U, T.r() * EARTH_U, 0.45 + T.r() * 0.6, 0.4 + T.r() * 0.4, T.r() * 3, 0.35, [
      c[0] * k,
      c[1] * k,
      c[2] * k
    ]);
  }
  T.each(i => {
    const w = where[i] + broken;
    for (const [f, t] of [
      [a, 0.011],
      [b, 0.008]
    ]) {
      const d = Math.abs(f[i]),
        m = t * clamp(w * 3, 0, 1.6);
      if (d < m) {
        const e = 1 - d / m;
        T.H[i] -= e * 0.8;
        T.mix(i, [19, 18, 20], e * 0.75);
      }
    }
  });
  return 0.34;
};
const TROAD = () => earth('road', 4211, T => tarmac(T, ['#3b3a41', '#4b4a50', '#5c5a5e'].map(rgbOf), 0.12)),
  TYARD = () => earth('yard', 977, T => tarmac(T, ['#454040', '#565150', '#686260'].map(rgbOf), 0.34)),
  TSLAB = () =>
    earth('slab', 6007, T => {
      // poured concrete: fine sand, stains, a few pits
      const big = T.noise([
          [4, 1],
          [11, 0.7],
          [29, 0.4]
        ]),
        fine = T.noise([
          [80, 0.5],
          [160, 0.8]
        ]),
        c = rgbOf('#79736d');
      T.each(i => {
        T.ink(i, c, 1 + big[i] * 0.15 + fine[i] * 0.13);
        T.H[i] = fine[i] * 0.5 + big[i] * 0.2;
      });
      for (let i = 0; i < 2600; i++)
        T.lump(
          T.r() * 320,
          T.r() * 320,
          0.4 + T.r() * 0.5,
          0.4 + T.r() * 0.3,
          0,
          -0.4,
          T.pick([
            [78, 73, 69],
            [98, 93, 88],
            [131, 125, 117]
          ])
        );
      return 0.3;
    });
// set stones: rows of them, each a little different, earth and moss between
const setts = (T, w, h, cols, { round = 0.3, moss = 0, gap = 0.9 } = {}) => {
  const nx = Math.round(EARTH_U / w),
    ny = Math.round(EARTH_U / h),
    grain = T.noise([
      [40, 0.6],
      [110, 0.6],
      [160, 0.4]
    ]),
    grow = T.noise([
      [5, 1],
      [12, 0.6],
      [40, 0.3]
    ]),
    wob = T.noise([
      [36, 1],
      [70, 0.5]
    ]),
    S = Array.from({ length: nx * ny }, () => [
      T.pick(cols),
      0.84 + T.r() * 0.32,
      (T.r() - 0.5) * 1.3,
      (T.r() - 0.5) * 1.3,
      T.r() < 0.05 ? 0.55 : 1,
      T.r()
    ]),
    joint = rgbOf('#25221f'),
    green = rgbOf('#3f4a2b');
  T.each((i, x, y) => {
    x += wob[i] * 1.5;
    y += wob[(i + 7919) % (T.n * T.n)] * 1.5;
    const row = Math.floor(y / h),
      u = x - (((row % 2) + 2) % 2) * w * 0.5,
      col = Math.floor(u / w),
      [c, k, tx, ty, sunk] = S[(((row % ny) + ny) % ny) * nx + (((col % nx) + nx) % nx)],
      a = Math.min(u - col * w, w - u + col * w) - gap * 0.5,
      b = Math.min(y - row * h, h - y + row * h) - gap * 0.5,
      R_ = Math.min(w, h) * round,
      e = a < R_ && b < R_ ? R_ - hyp(R_ - a, R_ - b) : Math.min(a, b);
    if (e <= 0) {
      T.ink(i, joint, 1 + grain[i] * 0.5);
      if (moss) T.mix(i, green, clamp(grow[i] * 1.6 + moss, 0, 0.95));
      T.H[i] = grain[i] * 0.5;
      return;
    }
    const up = Math.min(1, e / (R_ * 1.15)),
      top = Math.sqrt(1 - (1 - up) ** 2);
    T.ink(
      i,
      c,
      k * sunk * (0.68 + 0.32 * top) * (1 + grain[i] * 0.3) +
        ((u - col * w - w / 2) * tx + (y - row * h - h / 2) * ty) * 0.008
    );
    if (moss) T.mix(i, green, clamp(grow[i] * 1.2 + moss - 0.45, 0, 0.5) * (1.2 - top));
    T.H[i] = top * 2.2 * sunk + grain[i] * 0.55;
  });
  return 0.36;
};
const TCOB = () =>
    earth('cobbles', 313, T =>
      setts(T, 16, 320 / 22, ['#5d564f', '#6b645b', '#514b46', '#736a5e', '#5a5a58'].map(rgbOf), {
        round: 0.42,
        moss: 0.34,
        gap: 1.5
      })
    ),
  TBRICK = () =>
    earth('brick', 727, T =>
      setts(T, 20, 10, ['#6e5a50', '#7b6457', '#64544d', '#70605a', '#5b4f4b', '#80695a'].map(rgbOf), {
        round: 0.14,
        moss: 0.1,
        gap: 1
      })
    );

/* ---------- soft ground ---------- */
const soilOn = (T, [dark, mid, pale], k = 1) => {
  const big = T.noise([
      [3, 0.8],
      [8, 0.8],
      [19, 0.6]
    ]),
    fine = T.noise([
      [46, 0.8],
      [100, 0.7],
      [160, 0.5]
    ]);
  T.each(i => {
    const q = clamp(big[i] * 0.6 + fine[i] * 0.22 + 0.5, 0, 1);
    T.ink(i, q < 0.5 ? dark : mid);
    T.mix(i, q < 0.5 ? mid : pale, q < 0.5 ? q * 2 : q * 2 - 1);
    T.H[i] = (big[i] * 1.4 + fine[i] * 1.5) * k;
  });
  return big;
};
const stones = (T, n, a, b, cols) => {
  for (let i = 0; i < n; i++) {
    const s = a + T.r() ** 3 * (b - a),
      x = T.r() * EARTH_U,
      y = T.r() * EARTH_U,
      k = 0.8 + T.r() * 0.4,
      c = T.pick(cols);
    if (s > 1) T.dim(x + s * 0.5, y + s * 0.3, s * 1.7, 0.45);
    T.lump(x, y, s, s * (0.6 + T.r() * 0.35), T.r() * 3, s * 0.8, [c[0] * k, c[1] * k, c[2] * k]);
  }
};
const LEAFC_ = ['#7d5a30', '#6b3b22', '#87582c', '#4d3d2f', '#5f4a31', '#8d7448'].map(rgbOf),
  leaves = (T, n, a = 1.5, b = 3) => {
    for (let i = 0; i < n; i++) {
      const x = T.r() * EARTH_U,
        y = T.r() * EARTH_U,
        s = a + T.r() * (b - a),
        k = 0.66 + T.r() * 0.42,
        c = T.pick(LEAFC_);
      T.dim(x + 0.8, y + 0.6, s * 1.25, 0.3);
      T.lump(x, y, s, s * (0.42 + T.r() * 0.2), T.r() * 6.3, 0.9, [c[0] * k, c[1] * k, c[2] * k], { flat: 1, rib: 1 });
    }
  };
// grass in clumps: thick where the field f is high, earth showing where it is low
const grass = (T, n, f, { bare = -0.55, len = [3, 7], dry = 0.2 } = {}) => {
  const roots = ['#2b3119', '#323820', '#383a22'].map(rgbOf),
    tips = ['#66703f', '#737a46', '#586338', '#7f8350'].map(rgbOf),
    straw = ['#8d8350', '#9a8c5c', '#7a6d43'].map(rgbOf),
    hue = T.noise([
      [5, 1],
      [13, 0.7]
    ]),
    B = [];
  for (let i = 0; i < n; i++) {
    const x = T.r() * EARTH_U,
      y = T.r() * EARTH_U,
      o = Math.floor(y * T.s) * T.n + Math.floor(x * T.s),
      d = f[o] - bare;
    if (d < T.r() * 0.5) continue;
    B.push([x, y, hue[o], clamp(d, 0.3, 1)]);
  }
  B.sort((p, q) => p[0] + p[1] - q[0] - q[1]); // the nearer ones lie over the ones behind
  for (const [x, y, h, d] of B) {
    const t = T.r() < dry + h * 0.25 ? T.pick(straw) : T.pick(tips),
      k = 0.72 + T.r() * 0.34 + h * 0.13;
    T.blade(x, y, (len[0] + T.r() * (len[1] - len[0])) * (0.6 + d * 0.5), (T.r() - 0.5) * 1.5, T.pick(roots), [
      t[0] * k,
      t[1] * k,
      t[2] * k
    ]);
  }
};
const TDIRT = () =>
    earth('dirt', 1553, T => {
      soilOn(T, ['#3a3228', '#4e4436', '#635744'].map(rgbOf));
      stones(T, 2300, 0.3, 1.7, ['#6f6656', '#5b5347', '#83796a', '#4a4239'].map(rgbOf));
      leaves(T, 24);
      return 0.3;
    }),
  TMEAD = () =>
    earth('meadow', 2081, T => {
      const f = soilOn(T, ['#2f301f', '#3b3a26', '#4c4430'].map(rgbOf));
      stones(T, 260, 0.5, 1.5, ['#6f6656', '#5b5347'].map(rgbOf));
      grass(T, 21000, f);
      leaves(T, 90, 1.2, 2.3);
      return 0.2;
    }),
  TWOOD = () =>
    earth('forest', 3119, T => {
      const f = soilOn(T, ['#2a2519', '#37301f', '#443a28'].map(rgbOf));
      leaves(T, 5200, 1.5, 3.1);
      for (let i = 0; i < 60; i++) {
        // twigs
        const x = T.r() * 320,
          y = T.r() * 320,
          a = T.r() * 6.3,
          l = 4 + T.r() * 9;
        for (let t = 0; t < l; t += 0.5) {
          T.dim(x + Math.cos(a) * t + 0.7, y + Math.sin(a) * t + 0.6, 1, 0.3);
          T.lump(x + Math.cos(a) * t, y + Math.sin(a + Math.sin(t * 0.4) * 0.2) * t, 0.6, 0.6, 0, 0.5, [92, 76, 58]);
        }
      }
      grass(T, 7000, f, { bare: 0.12, len: [3, 6.5], dry: 0.1 });
      return 0.28;
    }),
  TMIRE = () =>
    earth('mire', 5309, T => {
      const f = soilOn(T, ['#211f18', '#302c20', '#413a2a'].map(rgbOf), 1.2);
      stones(T, 300, 0.5, 1.6, ['#5b5347', '#4a4239'].map(rgbOf));
      const wet = T.noise([
        [30, 0.05],
        [70, 0.04]
      ]);
      T.each(i => {
        // water stands in the low places, the sky lying flat in it
        const d = -0.3 - f[i] + wet[i];
        if (d > 0) {
          const e = clamp(d * 9, 0, 1);
          T.mix(i, [24, 32, 33], e * 0.85);
          T.mix(i, [88, 104, 106], e * clamp(d * 0.8 + wet[i] * 2, 0, 0.3));
          T.H[i] *= 1 - e;
        } else if (d > -0.09) T.mix(i, [20, 18, 14], (1 + d / 0.09) * 0.6);
      });
      grass(T, 15000, f, { bare: 0.02, len: [4, 9], dry: 0.34 });
      leaves(T, 40);
      return 0.3;
    }),
  TPLOW = () =>
    earth('plowed', 8123, T => {
      // furrows, sixteen units apart, sagging a little, with last year's stubble on the ridges
      const f = soilOn(T, ['#382f22', '#4b4030', '#5e523d'].map(rgbOf)),
        sag = T.noise([
          [6, 2.6],
          [15, 1.4]
        ]);
      T.each((i, x, y) => {
        const w = Math.cos(((y + sag[i]) / 16) * 6.2832),
          k = 0.86 + w * 0.2;
        for (let j = 0; j < 3; j++) T.C[i * 3 + j] *= k;
        T.H[i] += w * 2.4;
      });
      stones(T, 1500, 0.5, 2, ['#5e5340', '#4b4030', '#6f6656'].map(rgbOf));
      for (let i = 0; i < 2600; i++) {
        const y = Math.round(T.r() * 20) * 16 + (T.r() + T.r() - 1) * 5,
          k = 0.7 + T.r() * 0.4;
        T.blade(T.r() * 320, y, 2 + T.r() * 4, (T.r() - 0.5) * 2.4, [58, 48, 32], [146 * k, 128 * k, 84 * k]);
      }
      grass(T, 2600, f, { bare: 0.1, len: [2, 5], dry: 0.3 });
      return 0.3;
    }),
  TLOTG = () =>
    earth('gravel', 6451, T => {
      const f = soilOn(T, ['#332f2a', '#46413a', '#544d44'].map(rgbOf));
      stones(T, 15000, 0.6, 2.5, ['#6f695f', '#5a544c', '#837b6e', '#4d4844', '#77706a'].map(rgbOf));
      grass(T, 2600, f, { bare: 0.2, len: [3, 6], dry: 0.35 });
      return 0.34;
    }),
  TSILT = () =>
    earth('silt', 7211, T => {
      // what settled, dried and split into plates
      const big = soilOn(T, ['#5e5d4b', '#716f5a', '#858369'].map(rgbOf), 0.5),
        N = 15,
        cell = EARTH_U / N,
        P = Array.from({ length: N * N }, () => [T.r(), T.r(), 0.9 + T.r() * 0.2]),
        bendy = T.noise([
          [24, 5],
          [60, 2]
        ]);
      T.each((i, x, y) => {
        x += bendy[i];
        y += bendy[(i + 4001) % (T.n * T.n)];
        const a = Math.floor(x / cell),
          b = Math.floor(y / cell);
        let d1 = 1e9,
          d2 = 1e9,
          k = 1;
        for (let q = b - 1; q <= b + 1; q++)
          for (let p = a - 1; p <= a + 1; p++) {
            const c = P[((q + N) % N) * N + ((p + N) % N)],
              d = hyp((p + 0.15 + c[0] * 0.7) * cell - x, (q + 0.15 + c[1] * 0.7) * cell - y);
            if (d < d1) {
              d2 = d1;
              d1 = d;
              k = c[2];
            } else if (d < d2) d2 = d;
          }
        const e = d2 - d1,
          w = 1.5 + big[i] * 0.9;
        for (let j = 0; j < 3; j++) T.C[i * 3 + j] *= k;
        if (e < w) T.mix(i, [42, 41, 33], (1 - e / w) * 0.85);
        T.H[i] += Math.min(e, 4) * 0.5; // the plates curl up at their rims
      });
      stones(T, 700, 0.4, 1.3, ['#8f8d76', '#55543f'].map(rgbOf));
      return 0.3;
    });
const EARTHS = [TROAD, TYARD, TSLAB, TCOB, TBRICK, TDIRT, TMEAD, TWOOD, TMIRE, TPLOW, TLOTG, TSILT];

/* ---------- one kind of ground running into another ---------- */
const SEEPC = document.createElement('canvas'),
  TORN = []; // torn-edged patches: solid in the middle, in crumbs at the rim
const ragOf = i =>
  (TORN[i] ??= (() => {
    const n = 96,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'),
      I = g.createImageData(n, n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const d = hyp(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2),
          q = saF(x * 0.1 + i * 31, y * 0.1 + i * 17, 4) - 0.5;
        I.data[(y * n + x) * 4 + 3] = 255 * clamp((0.8 - d + q * 1.1) * 4.5, 0, 1) * clamp((1 - d) * 9, 0, 1);
      }
    g.putImageData(I, 0, 0);
    return c;
  })());
// one torn patch on g, r street units across its half
const SEEPB = [0, 0, 0, 0]; // how far the patches reach, so only that much of the sheet is touched
const dab = (g, x, y, r, k) => {
  SEEPB[0] = Math.min(SEEPB[0], x - r);
  SEEPB[1] = Math.min(SEEPB[1], y - r);
  SEEPB[2] = Math.max(SEEPB[2], x + r);
  SEEPB[3] = Math.max(SEEPB[3], y + r);
  g.drawImage(ragOf((k * 6) | 0), x - r, y - r, r * 2, r * 2);
};
// f paints a shape on a spare sheet out of dabs, and strokes that run between them; what comes back down on g is that
// shape cut out of pat
function seep(g, pat, f, al = 1) {
  const c = g.canvas,
    m = g.getTransform(),
    s = SEEPC.width === c.width && SEEPC.height === c.height ? SEEPC.getContext('2d') : fresh(SEEPC, c.width, c.height);
  s.setTransform(m);
  s.globalAlpha = 1;
  s.globalCompositeOperation = 'source-over';
  s.fillStyle = s.strokeStyle = '#000';
  SEEPB[0] = SEEPB[1] = 1e9;
  SEEPB[2] = SEEPB[3] = -1e9;
  f(s);
  const x0 = clamp(Math.floor(SEEPB[0] * m.a + m.e) - 4, 0, c.width),
    y0 = clamp(Math.floor(SEEPB[1] * m.d + m.f) - 4, 0, c.height),
    w = clamp(Math.ceil(SEEPB[2] * m.a + m.e) + 4, 0, c.width) - x0,
    h = clamp(Math.ceil(SEEPB[3] * m.d + m.f) + 4, 0, c.height) - y0;
  if (w > 0 && h > 0) {
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = pat;
    s.fillRect((x0 - m.e) / m.a, (y0 - m.f) / m.d, w / m.a, h / m.d);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = al;
    g.drawImage(SEEPC, x0, y0, w, h, x0, y0, w, h);
    g.restore();
  }
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.clearRect(0, 0, c.width, c.height);
}

/* ---------- tufts ---------- */
const TUFTS = [];
const tuftOf = i =>
  (TUFTS[i] ??= (() => {
    const c = document.createElement('canvas'),
      r = seeded(503 + i * 97),
      s = CS * 1.3;
    c.width = c.height = Math.ceil(26 * s);
    const g = c.getContext('2d');
    g.scale(s, s);
    for (let j = 0; j < 4; j++) r();
    const q = g.createRadialGradient(18, 18, 0, 18, 18, 7);
    q.addColorStop(0, '#14170c80');
    q.addColorStop(1, '#14170c00');
    g.fillStyle = q;
    g.fillRect(8, 8, 18, 18);
    g.lineCap = 'round';
    const dry = i % 3 === 2;
    for (let j = 0; j < 17; j++) {
      const a = (r() - 0.5) * 1.9,
        l = 5 + r() * 9,
        x = 18 + (r() - 0.5) * 5,
        y = 18 + (r() - 0.5) * 5,
        ex = x - l * 0.72 - a * l * 0.55,
        ey = y - l * 0.72 + a * l * 0.55,
        t = g.createLinearGradient(x, y, ex, ey);
      t.addColorStop(0, '#2b311b');
      t.addColorStop(1, (dry ? ['#9a8c5c', '#8a7c4d', '#a89a6a'] : ['#6d7743', '#7c814c', '#5c683a'])[(r() * 3) | 0]);
      g.strokeStyle = t;
      g.lineWidth = 0.7 + r() * 0.35;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x - l * 0.5 - a, y - l * 0.5 + a, ex, ey);
      g.stroke();
    }
    return c;
  })());
const tuft = (g, x, y, k, size = 1) =>
  g.drawImage(tuftOf((k * 9) | 0), x - 18 * size, y - 18 * size, 26 * size, 26 * size);
