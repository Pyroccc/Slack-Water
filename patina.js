// Slack Water: patina. Everything painted for the street goes through here once: raised where it is raised, worn where
// it is worn, and lit from the upper left like the pictures of the gear.

/* ---------- a surface, as height ---------- */
const GRAINS = (() => {
  const S = 256,
    mk_ = (seed, oct, lit_, flat_) => {
      // a tile that repeats without a seam
      let n = seed;
      const rr = () => (n = (n * 16807) % 2147483647) / 2147483647,
        H = new Float32Array(S * S);
      for (const [per, amp] of oct) {
        const L = new Float32Array(per * per);
        for (let i = 0; i < L.length; i++) L[i] = rr() - 0.5;
        const k = per / S;
        for (let y = 0; y < S; y++) {
          const v = y * k,
            j = v | 0,
            b0 = v - j,
            b = b0 * b0 * (3 - 2 * b0),
            r0 = j * per,
            r1 = ((j + 1) % per) * per;
          for (let x = 0; x < S; x++) {
            const u = x * k,
              i = u | 0,
              a0 = u - i,
              a = a0 * a0 * (3 - 2 * a0),
              i1 = (i + 1) % per;
            H[y * S + x] +=
              amp * ((L[r0 + i] * (1 - a) + L[r0 + i1] * a) * (1 - b) + (L[r1 + i] * (1 - a) + L[r1 + i1] * a) * b);
          }
        }
      }
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const g = c.getContext('2d', { willReadFrequently: true }),
        d = g.createImageData(S, S);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const i = y * S + x,
            h = H[i],
            s = h - H[((y + S - 1) % S) * S + ((x + S - 1) % S)],
            v = 128 + s * lit_ + h * flat_,
            q = i * 4;
          d.data[q] = v + h * 7;
          d.data[q + 1] = v;
          d.data[q + 2] = v - h * 9;
          d.data[q + 3] = 255;
        }
      g.putImageData(d, 0, 0);
      c.px = d.data;
      return c;
    };
  return {
    wall: mk_(
      4001,
      [
        [3, 0.8],
        [8, 0.55],
        [23, 0.32],
        [64, 0.34],
        [128, 0.35]
      ],
      150,
      74
    ),
    soil: mk_(
      7717,
      [
        [3, 0.8],
        [8, 0.5],
        [22, 0.28],
        [64, 0.34],
        [128, 0.5]
      ],
      170,
      78
    ),
    cloth: mk_(
      911,
      [
        [6, 0.7],
        [16, 0.7],
        [40, 0.5],
        [128, 0.3]
      ],
      120,
      70
    )
  };
})();
const PTA = document.createElement('canvas'),
  PTB = document.createElement('canvas'),
  PGA = PTA.getContext('2d'),
  PGB = PTB.getContext('2d');
// e: how much stands out, n: how worn, d: size of the edge in pixels, s: scale of the wear, solid: no see-through parts, shade: darker toward the feet
function patina(c, { e = 0.5, n = 0.5, d = 1, s = 1, t = 'wall', solid = 0, shade = 0, ox = 0, oy = 0 } = {}) {
  const w = c.width,
    h = c.height;
  if (!w || !h) return c;
  for (const q of [PTA, PTB])
    if (q.width < w || q.height < h || q.width > w * 6 + 900) {
      q.width = Math.max(w, q.width > w * 6 + 900 ? 0 : q.width);
      q.height = Math.max(h, q.height);
    }
  const box = g => g.fillRect(0, 0, w, h);
  for (const g of [PGA, PGB]) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000';
    box(g);
    g.drawImage(c, 0, 0);
  }
  PGB.globalCompositeOperation = 'difference';
  PGB.fillStyle = '#fff';
  box(PGB);
  PGA.globalAlpha = 0.5;
  PGA.drawImage(PTB, 0, 0, w, h, d, d, w, h);
  PGA.globalAlpha = 1; // what is brighter than its upper left neighbour faces the light
  PGA.fillStyle = `rgba(128,128,128,${1 - e})`;
  box(PGA);
  if (d > 0) {
    PGA.fillStyle = '#808080';
    if (solid) {
      PGA.fillRect(0, 0, w, d);
      PGA.fillRect(0, 0, d, h);
    }
  }
  PGA.globalCompositeOperation = 'overlay';
  PGA.globalAlpha = n;
  {
    const p = PGA.createPattern(GRAINS[t], 'repeat');
    PGA.setTransform(s, 0, 0, s, ox, oy);
    PGA.fillStyle = p;
    PGA.fillRect(-ox / s, -oy / s, w / s, h / s);
    PGA.setTransform(1, 0, 0, 1, 0, 0);
  }
  PGA.globalAlpha = 1;
  if (shade) {
    const q = PGA.createLinearGradient(w * 0.3, 0, w * 0.62, h);
    q.addColorStop(0, `rgba(255,246,228,${shade * 0.5})`);
    q.addColorStop(0.45, 'rgba(128,128,128,0)');
    q.addColorStop(1, `rgba(0,2,10,${shade})`);
    PGA.fillStyle = q;
    box(PGA);
  }
  if (!solid) {
    PGA.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < 2; i++) PGA.drawImage(c, 0, 0);
    /* so soft shadows stay soft and dark */ if (c.width < PTA.width) PGA.clearRect(w, 0, 4, h);
  }
  const g = c.getContext('2d');
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'hard-light';
  g.drawImage(PTA, 0, 0, w, h, 0, 0, w, h);
  g.restore();
  PGA.globalCompositeOperation = 'source-over';
  return c;
}

// The same wear, worked out on the pixels in one pass. For anything painted during play: fifteen blended layers a sprite is what phones choke on.
function wearPx(d, { e = 0.5, n = 0.5, d: D = 1, s = 1, t = 'wall', shade = 0, ox = 0, oy = 0, rim = 0 }) {
  const w = d.width,
    h = d.height,
    P = d.data,
    G_ = GRAINS[t].px,
    up = wearPx.up?.length >= P.length ? wearPx.up : (wearPx.up = new Uint8ClampedArray(P.length)),
    k = 1 / s,
    gl = (w * 0.32) ** 2 + h * h;
  up.set(P);
  const w4 = w * 4;
  for (let y = 0; y < h; y++) {
    const gy = (((Math.floor((y - oy) * k) % 256) + 256) % 256) * 256;
    for (let x = 0, i = y * w4; x < w; x++, i += 4) {
      const A = up[i + 3];
      if (!A) continue;
      const a = A / 255,
        m = a * a,
        j = x >= D && y >= D ? i - (w + 1) * 4 * D : -1,
        b = j < 0 ? 0 : up[j + 3] / 255,
        gi = (gy + (((x - ox) * k) & 255)) * 4;
      let sa = 0,
        hi = 0;
      if (shade) {
        const u = ((x - w * 0.3) * w * 0.32 + y * h) / gl;
        if (u < 0.45) {
          sa = shade * 0.5 * (u < 0 ? 1 : 1 - u / 0.45);
          hi = 1;
        } else sa = shade * (u > 1 ? 1 : (u - 0.45) / 0.55);
      }
      for (let c = 0; c < 3; c++) {
        const q = up[i + c] / 255;
        let p = j < 0 ? 0.5 : 0.5 + 0.5 * e * (q * a - (up[j + c] / 255) * b);
        const g = G_[gi + c] / 255;
        p += ((p <= 0.5 ? 2 * p * g : 1 - 2 * (1 - p) * (1 - g)) - p) * n;
        if (sa) {
          const S = hi ? (c ? (c > 1 ? 0.894 : 0.965) : 1) : c ? (c > 1 ? 0.04 : 0.008) : 0;
          p += ((p <= 0.5 ? 2 * p * S : 1 - 2 * (1 - p) * (1 - S)) - p) * sa;
        }
        P[i + c] = (q + ((p <= 0.5 ? 2 * q * p : 1 - 2 * (1 - q) * (1 - p)) - q) * m) * 255;
      }
      if (rim && A > 190 && x + D < w && y > D) {
        const r = up[i + 4 * D - w4 * D + 3];
        if (r < 60) {
          P[i] += 15;
          P[i + 1] += 25;
          P[i + 2] += 36;
        }
      }
    }
  }
  return d;
}
// paint into plain memory, wear it, and hand the finished picture over once
let BKT = 0;
const lateOn = () => BKT > Math.min(2, beatNow() * 0.13) && running && !LOADING; // enough painting for one frame: the rest waits for the next
// Who is painted next: whoever has waited longest, and you before anyone. Without a line, the people who happen to be drawn first would
// take every turn, and the rest would stand frozen in an old pose
const LINE = { n: 0, turn: 0, first: Infinity, next: Infinity, at: new WeakMap() };
const UNSEEN = -1.5; // the rank of what has no picture at all yet
function mayPaint(o, rank) {
  const w = rank ?? LINE.at.get(o) ?? Infinity,
    wait =
      rank === UNSEEN
        ? BKT > beatNow() * 0.35 && moving > 5 // a gap where something should be is worse than a slow picture
        : PNT > qPB() || lateOn() || w > LINE.first;
  if (running && !LOADING && wait) {
    const q = w < Infinity ? w : ++LINE.n;
    if (rank === undefined) LINE.at.set(o, q);
    LINE.next = Math.min(LINE.next, q);
    return false;
  }
  LINE.at.delete(o);
  LINE.first = Infinity; // served: what is left of this frame is anyone's
  return true;
}
const lineUp = () => {
  // the streets ahead get every third picture to themselves, or a crowd would hold them up until you stood in them
  LINE.first = WARM.length && ++LINE.turn % 3 === 0 && running ? -Infinity : LINE.next;
  LINE.next = Infinity;
};
const BENCH_ = [];
let benchD = 0;
function cropOf(d, w, h) {
  // the part of a picture that has anything in it, in steps of 24 so finished canvases can be used again
  const P = new Uint32Array(d.data.buffer, d.data.byteOffset, w * h);
  let t = 0,
    b = h - 1,
    l = w,
    r = 0;
  const row = y => {
    for (let i = y * w, e = i + w; i < e; i++) if (P[i]) return true;
    return false;
  };
  while (t < b && !row(t)) t++;
  while (b > t && !row(b)) b--;
  for (let y = t; y <= b; y++) {
    const o = y * w;
    for (let x = 0; x < l; x++)
      if (P[o + x]) {
        l = x;
        break;
      }
    for (let x = w - 1; x > r; x--)
      if (P[o + x]) {
        r = x;
        break;
      }
  }
  if (l > r) return [0, 0, Math.min(24, w), Math.min(24, h)];
  const W_ = Math.min(w, Math.ceil((r - l + 1) / 24) * 24),
    H_ = Math.min(h, Math.ceil((b - t + 1) / 24) * 24);
  return [Math.min(l, w - W_), Math.min(t, h - H_), W_, H_];
}
function bake(c, w, h, opt, fn, crop) {
  const q = (BENCH_[benchD] ??= document.createElement('canvas')),
    g = (q.g_ ??= q.getContext('2d', { willReadFrequently: true }));
  if (q.width < w || q.height < h) {
    q.width = Math.max(q.width, w);
    q.height = Math.max(q.height, h);
  }
  g.save();
  g.clearRect(0, 0, w, h);
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  const oX = X;
  X = g;
  const t0 = benchD ? 0 : performance.now();
  benchD++;
  try {
    fn(g);
  } finally {
    X = oX;
    benchD--;
    g.restore();
  }
  const d = g.getImageData(0, 0, w, h);
  if (opt) wearPx(d, opt);
  if (crop) {
    const B = (c.box = crop === 1 ? cropOf(d, w, h) : crop);
    if (c.width !== B[2] || c.height !== B[3]) {
      c.width = B[2];
      c.height = B[3];
    } else if (crop !== 1) c.getContext('2d').clearRect(0, 0, B[2], B[3]);
    c.getContext('2d').putImageData(d, -B[0], -B[1], ...B);
  } else {
    if (c.box) c.box = null;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    c.getContext('2d').putImageData(d, 0, 0);
  }
  if (t0) BKT += performance.now() - t0;
  return c;
}

/* ---------- wood that grew ---------- */
function growTree(g, r, x0, y0, len, wid, pal, deep) {
  // bends a little at every step, thins as it goes
  const limb = (x, y, a, l, w, d) => {
    const P = [[x, y, w]];
    let q = a;
    const n = d ? 4 : 6;
    for (let i = 1; i <= n; i++) {
      q += (r() - 0.5) * (d ? 0.42 : 0.2) + (d > 2 ? -0.03 * Math.cos(q) : 0);
      x += (Math.cos(q) * l) / n;
      y += (Math.sin(q) * l) / n;
      P.push([x, y, w * (1 - (0.42 * i) / n)]);
    }
    g.lineCap = 'round';
    for (const [c, k, o] of w > 1.6
      ? [
          [pal[0], 1, 0],
          [pal[1], 0.8, -0.1],
          [pal[2], 0.5, -0.22],
          [pal[3], 0.16, -0.33]
        ]
      : [
          [pal[0], 1.1, 0],
          [pal[2], 0.5, -0.2]
        ]) {
      g.strokeStyle = c;
      for (let i = 1; i < P.length; i++) {
        const [ax, ay, aw] = P[i - 1],
          [bx, by, bw] = P[i];
        g.lineWidth = Math.max(0.45, ((aw + bw) / 2) * k);
        g.beginPath();
        g.moveTo(ax + aw * o, ay + aw * o * 0.3);
        g.lineTo(bx + bw * o, by + bw * o * 0.3);
        g.stroke();
      }
    }
    if (d < deep) {
      const m = d < 1 ? 2 + (r() > 0.4) : 2;
      for (let i = 0; i < m; i++)
        limb(
          x,
          y,
          q + (i - (m - 1) / 2) * (0.62 + r() * 0.4) + (r() - 0.5) * 0.3,
          l * (0.6 + r() * 0.2),
          P[n][2] * (0.86 - i * 0.1),
          d + 1
        );
      if (d > 0) {
        const p = P[2];
        limb(p[0], p[1], q + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.5), l * 0.5, p[2] * 0.5, d + 2);
      }
    }
  };
  for (const a of [2.75, 2.2, 0.9, 0.35]) {
    g.lineCap = 'round';
    for (const [c, k, o] of [
      [pal[0], 1, 0],
      [pal[1], 0.6, -0.8]
    ]) {
      g.strokeStyle = c;
      g.lineWidth = wid * 0.42 * k;
      g.beginPath();
      g.moveTo(x0 + Math.cos(a) * wid * 0.2, y0 - wid * 0.7 + o);
      g.quadraticCurveTo(
        x0 + Math.cos(a) * wid * 0.5,
        y0 - 1 + o,
        x0 + Math.cos(a) * wid * (0.95 + r() * 0.3),
        y0 + Math.sin(a) * 2.2 + o
      );
      g.stroke();
    }
  }
  limb(x0, y0, -1.57 + (r() - 0.5) * 0.22, len, wid, 0);
  g.strokeStyle = pal[0];
  for (let i = 0; i < 16; i++) {
    const y = y0 - 4 - r() * len * 0.8,
      x = x0 + (r() - 0.5) * wid * 0.6;
    g.globalAlpha = 0.35 + r() * 0.4;
    g.lineWidth = 0.5 + r() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (r() - 0.5) * 2, y - 4, x + (r() - 0.5) * 1.6, y - 6 - r() * 7);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/* ---------- fire that glows instead of being cut out of paper ---------- */
const TONGUE = ['#ff4a12', '#ff8a2a', '#ffd48a'].map((c, k) => {
  const o = document.createElement('canvas');
  o.width = 48;
  o.height = 96;
  const g = o.getContext('2d', { willReadFrequently: true }),
    [r, gg, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  for (let i = 0; i < 26; i++) {
    const t = i / 25,
      y = 80 - t * 66,
      w = (15 + 3 * k) * Math.pow(1 - t, 0.62) * (0.72 + 0.5 * Math.sin(Math.min(1, t * 2.4 + 0.25) * 3.1)) + 2,
      q = g.createRadialGradient(24, y, 0, 24, y, w + 3),
      a = 0.2 * (1 - t * 0.75);
    q.addColorStop(0, `rgba(${r},${gg},${b},${a})`);
    q.addColorStop(0.5, `rgba(${r},${gg},${b},${a * 0.55})`);
    q.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = q;
    g.fillRect(0, y - w - 3, 48, w * 2 + 6);
  }
  return o;
});
const FLC = new Map();
function flames(x, y, w, h, s = 0, al = 1) {
  // x, y at the root on screen. Sixteen frames are painted once and played back
  w = Math.max(6, Math.round(w / 2) * 2);
  h = Math.max(10, Math.round(h / 6) * 6);
  const z = M0[0],
    f = calm ? 3 : ((Math.floor(tick * 13 + s * 1.7) % 16) + 16) % 16,
    k = `${w},${h},${f},${z.toFixed(2)}`,
    W0 = w * 1.9 + 8,
    H0 = h * 1.45 + 10;
  let c = FLC.get(k);
  if (!c) {
    if (FLC.size > 220) FLC.clear();
    c = document.createElement('canvas');
    c.width = Math.ceil(W0 * z);
    c.height = Math.ceil(H0 * z);
    const g = c.getContext('2d'),
      t = (f / 16) * 6.2832,
      n = Math.max(3, Math.round(w / 4.2));
    g.globalCompositeOperation = 'lighter';
    for (let q = 0; q < 3; q++)
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0,
          fl = 0.72 + 0.28 * Math.sin(t * (2 + (i % 3)) + i * 2.1) * Math.sin(t + i * 1.3 + q),
          hh = h * [1.12, 0.82, 0.5][q] * fl * (1 - 0.5 * u * u) * (0.8 + ((i * 7) % 5) * 0.08),
          ww = w * [0.62, 0.46, 0.3][q] * (1 - 0.12 * Math.abs(u)),
          sk = Math.sin(t * (1 + (i % 2)) + i * 1.9 + q) * 0.16 + u * 0.1;
        g.globalAlpha = [0.62, 0.6, 0.7][q] * (0.75 + 0.25 * fl);
        g.setTransform(z, 0, -z * sk, z, (W0 / 2 + u * w * [0.36, 0.28, 0.18][q]) * z, (H0 - 8) * z);
        g.drawImage(TONGUE[q], -ww / 2, -hh * 0.84, ww, hh);
      }
    FLC.set(k, c);
  }
  const op = X.globalCompositeOperation,
    ga = X.globalAlpha;
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = ga * al;
  X.drawImage(c, x - W0 / 2, y - H0 + 8, W0, H0);
  X.globalCompositeOperation = op;
  X.globalAlpha = ga;
}
