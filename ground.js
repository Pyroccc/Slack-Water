// Slack Water: the ground on the map. Where no street parts them, one kind of land runs into the next with no line between,
// and every tree is a whole tree, standing clear of streets, roofs, water and plowed land.
const GDQ = 25, // world pixels to one point of the sheets below
  GDSOFT = 62, // how far either side of a border two kinds of land mix
  GDINK = ['grass', 'pave', 'woods', 'mire', 'grave', 'field'],
  GDCOL = {
    park: '#3f4a34',
    grave: '#3f4a40',
    chapel: '#3f4a40',
    green: '#3b4232',
    woods: '#37442d',
    pond: '#3f4a34',
    campus: '#4a4340',
    square: '#4d4640',
    approach: '#4a4a3a',
    orchard: '#3f4730',
    field: '#4a4530',
    mire: '#3a4236',
    barn: '#463d31',
    farm: '#454231'
  };
const gdOpen = (c, r, v) => !segIn(c, r, v) || segT(c, r, v) === 1, // no street along this side
  gdInk = k => (SVKIND[k] === 'orchard' ? 'grass' : SVKIND[k] || 'pave'),
  gdHedged = k => SVKIND[k] === 'field' || k === 'orchard',
  gdEase = t => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  },
  // borders wander a little, so none of them is ruled
  gdWander = (x, y) =>
    11 *
    (Math.sin(x * 0.031 + 2 * Math.sin(y * 0.021)) +
      Math.sin(y * 0.037 + 2 * Math.sin(x * 0.019 + 1)) +
      0.6 * Math.sin((x + y) * 0.071));
/* ---------- one patch of country: a wood, a field, a marsh, in world pixels ---------- */
const GDSHAPE = new Map();
function gdShape(b) {
  const id = b.r * 100 + b.c;
  if (GDSHAPE.has(id)) return GDSHAPE.get(id);
  const x = b.x + b.w * (0.35 + hq_(b.c, b.r, 1) * 0.3),
    y = b.y + b.h * (0.35 + hq_(b.c, b.r, 2) * 0.3),
    R1 = CW * (0.6 + hq_(b.c, b.r, 3) * 0.3),
    P = [];
  if (b.k === 'field' || b.k === 'farm' || b.k === 'orchard') {
    // worked land has corners
    const a = (hq_(b.c, b.r, 5) - 0.5) * 0.34;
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
      P.push([x + (u * Math.cos(a) - v * Math.sin(a)) * q, y + (u * Math.sin(a) + v * Math.cos(a)) * q]);
    }
  } else {
    const n = 20,
      O = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832,
        q = R1 * (0.8 + hq_(b.c * 11 + i, b.r, 4) * 0.24 + Math.sin(a * 3 + b.c) * 0.09);
      O.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    // rounded off: two points for every corner
    O.forEach((p, i) => {
      const q = O[(i + 1) % n];
      P.push(
        [p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25],
        [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]
      );
    });
  }
  GDSHAPE.set(id, P);
  return P;
}
const gdTrace = (p, P, X1, Y1) => {
  P.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](X1(q[0]), Y1(q[1])));
  p.closePath();
};
function gdEdge(P, x, y) {
  // how far inside the outline, below nothing when outside
  let d = 1e9,
    inn = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j],
      [bx, by] = P[i];
    if (ay > y !== by > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) inn = !inn;
    d = Math.min(d, gdSeg(x, y, ax, ay, bx, by));
  }
  return inn ? d : -d;
}
function gdSeg(x, y, ax, ay, bx, by) {
  const u = bx - ax,
    v = by - ay,
    t = clamp(((x - ax) * u + (y - ay) * v) / (u * u + v * v || 1), 0, 1);
  return hyp(x - ax - u * t, y - ay - v * t);
}
/* ---------- the sheets: what color the ground is, and how much of each texture lies on it ---------- */
let GDNOW = null;
function gdSheets(own) {
  const wild = b => isRural(b.c, b.r) && !own[b.c + ',' + b.r],
    key = blocks.map(b => (own[b.c + ',' + b.r] ? 1 : 0)).join('');
  if (GDNOW?.key === key) return GDNOW;
  const w = Math.ceil(W / GDQ),
    h = Math.ceil(H / GDQ),
    cell = new Map(blocks.map(b => [b.r * 100 + b.c, b])),
    at = (c, r) => (c < 0 || r < 0 ? undefined : cell.get(r * 100 + c)),
    hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
    // what a whole block lays down: its texture, its color, and whether it is open country
    lay = new Map(
      blocks.map(b => [
        b,
        wild(b)
          ? [0, hex('#3b422c'), 1]
          : [
              GDINK.indexOf(gdInk(b.k)),
              hex(own[b.c + ',' + b.r] && !SVKIND[b.k] ? '#4a4038' : GDCOL[b.k] || '#3b3635'),
              0
            ]
      ])
    ),
    sh = new Map(
      blocks.map(({ c, r }) => [
        r * 100 + c,
        [
          gdOpen(c, r, 1) && !!at(c - 1, r),
          gdOpen(c + 1, r, 1) && !!at(c + 1, r),
          gdOpen(c, r, 0) && !!at(c, r - 1),
          gdOpen(c, r + 1, 0) && !!at(c, r + 1)
        ]
      ])
    ),
    col = new Float32Array(w * h * 3),
    ink = GDINK.map(() => new Float32Array(w * h)),
    far = new Float32Array(w * h); // how much of it is open country
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5) * GDQ,
        y = (j + 0.5) * GDQ,
        c = Math.floor((x - OX - 50) / CW),
        r = Math.floor((y - 50) / CH),
        o = j * w + i,
        b = at(c, r) || at(c - 1, r) || at(c + 1, r) || at(c, r + 1) || at(c, r - 1) || at(c + 1, r + 1);
      if (!b) continue;
      let L = null;
      if (b.c === c && b.r === r) {
        const [we, ea, no, so] = sh.get(r * 100 + c),
          u = x - OX - 50 - c * CW,
          v = y - 50 - r * CH,
          n = (we && u < 130) || (ea && CW - u < 130) || (no && v < 130) || (so && CH - v < 130) ? gdWander(x, y) : 0,
          mix = d => gdEase((GDSOFT - d) / (2 * GDSOFT)),
          a = we && u < 130 ? mix(u + n) : 0,
          e = ea && CW - u < 130 ? mix(CW - u - n) : 0,
          m = no && v < 130 ? mix(v + n) : 0,
          s = so && CH - v < 130 ? mix(CH - v - n) : 0;
        if (a + e + m + s > 0) {
          L = [];
          for (const [dc, p] of [
            [-1, a],
            [0, 1 - a - e],
            [1, e]
          ])
            for (const [dr, q] of [
              [-1, m],
              [0, 1 - m - s],
              [1, s]
            ]) {
              if (p * q <= 0) continue;
              // round a corner only if one of the two ways there is open
              if (dc && dr) {
                const A = sh.get(r * 100 + c + dc),
                  B = sh.get((r + dr) * 100 + c);
                if (!at(c + dc, r + dr) || !(A?.[dr < 0 ? 2 : 3] || B?.[dc < 0 ? 0 : 1])) continue;
              }
              L.push([at(c + dc, r + dr), p * q]);
            }
        }
      }
      if (!L) {
        const [n, rgb, z] = lay.get(b);
        ink[n][o] = 1;
        far[o] = z;
        for (let p = 0; p < 3; p++) col[o * 3 + p] = rgb[p];
        continue;
      }
      const all = L.reduce((t, q) => t + q[1], 0);
      for (const [q, t] of L) {
        const [n, rgb, z] = lay.get(q),
          f = t / all;
        ink[n][o] += f;
        far[o] += f * z;
        for (let p = 0; p < 3; p++) col[o * 3 + p] += rgb[p] * f;
      }
    }
  // woods, marsh and meadow in open country have soft outlines of their own
  const c = document.createElement('canvas'),
    g = c.getContext('2d', { willReadFrequently: true });
  c.width = w;
  c.height = h;
  for (const kind of Object.keys(LAND)) {
    if (gdHedged(kind)) continue;
    const B = blocks.filter(b => b.k === kind && wild(b));
    if (!B.length) continue;
    g.clearRect(0, 0, w, h);
    g.beginPath();
    for (const b of B) {
      g.beginPath();
      gdTrace(
        g,
        gdShape(b),
        x => x / GDQ,
        y => y / GDQ
      );
      g.fill();
    }
    const D = g.getImageData(0, 0, w, h).data;
    let A = new Float32Array(w * h);
    for (let i = 0; i < A.length; i++) A[i] = D[i * 4 + 3] / 255;
    for (let n = 0; n < 2; n++) A = gdBlur(A, w, h, 2);
    const n = GDINK.indexOf(gdInk(kind)),
      rgb = hex(LAND[kind]);
    for (let i = 0; i < A.length; i++) {
      const a = A[i] * far[i];
      if (a < 0.004) continue;
      for (const q of ink) q[i] *= 1 - a;
      ink[n][i] += a;
      for (let p = 0; p < 3; p++) col[i * 3 + p] += (rgb[p] - col[i * 3 + p]) * a * 0.86;
    }
  }
  // for every block, which textures it holds: all of one, or some of several
  const hold = new Map(
    blocks.map(b => {
      const L = [],
        x0 = clamp(Math.floor((OX + b.c * CW) / GDQ), 0, w - 1),
        x1 = clamp(Math.ceil((OX + (b.c + 1) * CW + 50) / GDQ), 0, w - 1),
        y0 = Math.floor((b.r * CH) / GDQ),
        y1 = Math.min(h - 1, Math.ceil(((b.r + 1) * CH + 50) / GDQ));
      ink.forEach((A, n) => {
        let lo = 1,
          hi = 0;
        for (let j = y0; j <= y1; j++)
          for (let i = x0; i <= x1; i++) {
            const v = A[j * w + i];
            if (v < lo) lo = v;
            if (v > hi) hi = v;
          }
        if (hi > 0.02) L.push([n, lo > 0.98]);
      });
      return [b, L];
    })
  );
  const sheet = f => {
    const s = document.createElement('canvas'),
      q = s.getContext('2d'),
      D = q.createImageData(w, h);
    s.width = w;
    s.height = h;
    for (let i = 0; i < w * h; i++) f(D.data, i * 4, i);
    q.putImageData(D, 0, 0);
    return s;
  };
  GDNOW = {
    key,
    w,
    wild,
    ink,
    hold,
    col: sheet((D, o, i) => {
      for (let p = 0; p < 3; p++) D[o + p] = col[i * 3 + p];
      D[o + 3] = 255;
    }),
    by: GDINK.map((_, n) =>
      ink[n].some(v => v > 0.01) ? sheet((D, o, i) => (D[o + 3] = Math.round(ink[n][i] * 255))) : null
    )
  };
  GDNOW.trees = gdPlant(GDNOW);
  return GDNOW;
}
function gdBlur(A, w, h, r) {
  for (const [n, m, a, b] of [
    [h, w, w, 1],
    [w, h, 1, w]
  ]) {
    const B = new Float32Array(A.length);
    for (let j = 0; j < n; j++) {
      let s = 0;
      const o = j * a;
      for (let i = -r; i < m + r; i++) {
        if (i + r < m) s += A[o + (i + r) * b];
        if (i - r - 1 >= 0) s -= A[o + (i - r - 1) * b];
        if (i >= 0 && i < m) B[o + i * b] = s / (2 * r + 1);
      }
    }
    A = B;
  }
  return A;
}
/* ---------- trees: [x, y, radius, which], in world pixels ---------- */
function gdPlant({ w, ink, wild }) {
  const out = [],
    cells = new Map(),
    Z = 110,
    id = (x, y) => Math.floor(x / Z) * 1000 + Math.floor(y / Z),
    boxes = new Map(),
    BZ = 200,
    box = (x, y, a, b) => {
      for (let i = Math.floor(x / BZ); i <= Math.floor((x + a) / BZ); i++)
        for (let j = Math.floor(y / BZ); j <= Math.floor((y + b) / BZ); j++) {
          const k = i * 1000 + j;
          boxes.get(k)?.push([x, y, a, b]) || boxes.set(k, [[x, y, a, b]]);
        }
    },
    cell = new Map(blocks.map(b => [b.r * 100 + b.c, b])),
    lanes = new Map();
  for (const s of solids) if (opaque(s) && s.x > OX && s.x < W && !s.b) box(s.x, s.y, s.w, s.h);
  for (const q of BLD) box(q.x, q.y, q.w, q.h);
  for (const [v, K] of [
    [0, KH],
    [1, KV]
  ])
    for (const q in K) {
      const [c, r] = q.split(',').map(Number),
        k = r * 100 + c;
      if (!lanes.has(k)) lanes.set(k, []);
      lanes.get(k).push([lanePts(c, r, v, 2.9, 12), K[q] === 2 ? 39 : 28]);
    }
  const clear = (x, y, m, own) => {
    // the crown and its shadow both, off everything that would cut them
    const c = Math.floor((x - OX - 50) / CW),
      r = Math.floor((y - 50) / CH);
    if (!cell.has(r * 100 + c)) return false;
    if (x - m < 20 || y - m < 20 || x + m * 1.8 > W - 10 || y + m * 1.1 > H - 10) return false;
    for (let i = Math.floor((x - m - 30) / BZ); i <= Math.floor((x + m * 1.8) / BZ); i++)
      for (let j = Math.floor((y - m - 30) / BZ); j <= Math.floor((y + m * 1.1) / BZ); j++)
        for (const [a, b, d, e] of boxes.get(i * 1000 + j) || [])
          if (x + m * 1.8 > a && x - m < a + d + 24 && y + m * 1.05 > b && y - m < b + e + 24) return false;
    for (let j = r - 1; j <= r + 1; j++)
      for (let i = c - 1; i <= c + 1; i++) {
        const X0 = OX + i * CW + 50,
          Y0 = j * CH + 50,
          b = cell.get(j * 100 + i);
        for (const v of [0, 1])
          if (!gdOpen(i, j, v)) {
            const T = segT(i, j, v),
              q = T === 3 ? 41 : T === 2 ? 16 : 28;
            if (gdSeg(x, y, X0, Y0, v ? X0 : X0 + CW, v ? Y0 + CH : Y0) < q + m) return false;
          }
        for (const [P, q] of lanes.get(j * 100 + i) || [])
          for (let n = 1; n < P.length; n++) if (gdSeg(x, y, ...P[n - 1], ...P[n]) < q + m) return false;
        if (!b) {
          // the river, or the end of the land
          if (x + m * 1.8 > X0 && x - m < X0 + CW && y + m > Y0 && y - m < Y0 + CH) return false;
          continue;
        }
        if (b !== own && gdHedged(b.k) && wild(b) && gdEdge(gdShape(b), x, y) > -m - 8) return false;
        if (
          b.k === 'pond' &&
          hyp((x - b.x - b.w / 2) / (b.w * 0.3 + 20 + m), (y - b.y - b.h / 2) / (b.h * 0.26 + 20 + m)) < 1
        )
          return false;
        if (b.k === 'creek' && x + m * 1.8 > b.x - ST && x - m < b.x + b.w + ST && Math.abs(y - b.y - 165) < 105 + m)
          return false;
      }
    return true;
  };
  const put = (x, y, m, n, own) => {
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const q of cells.get(id(x + i * Z, y + j * Z)) || [])
          if (hyp(q[0] - x, q[1] - y) < (q[2] + m) * 0.98) return;
    if (!clear(x, y, m, own)) return;
    const t = [x, y, m, n],
      k = id(x, y);
    out.push(t);
    cells.get(k)?.push(t) || cells.set(k, [t]);
  };
  // rows in the orchards first: they were planted on purpose
  for (const b of blocks)
    if (b.k === 'orchard') {
      const P = wild(b) ? gdShape(b) : null;
      for (let j = Math.floor((b.y - 300) / 128); j < (b.y + b.h + 300) / 128; j++)
        for (let i = Math.floor((b.x - 300) / 128); i < (b.x + b.w + 300) / 128; i++) {
          const x = i * 128 + hq_(i, j, 41) * 8,
            y = j * 128 + hq_(i, j, 42) * 8,
            m = 30 + hq_(i, j, 43) * 6;
          if (hq_(i, j, 44) > 0.93) continue;
          if (P ? gdEdge(P, x, y) > m + 8 : x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)
            put(x, y, m, Math.floor(hq_(i, j, 45) * 6), b);
        }
    }
  // then the woods, thinning out toward their edges, with low growth between, and a few trees alone on the grass
  for (const pass of [0, 1, 2]) {
    const s = [66, 44, 84][pass];
    for (let j = 0; j < H / s; j++)
      for (let i = 0; i < W / s; i++) {
        const k = pass * 10 + 50,
          x = (i + hq_(i, j, k)) * s,
          y = (j + hq_(i, j, k + 1)) * s,
          o = Math.min(Math.floor(y / GDQ), ink[0].length / w - 1) * w + Math.min(Math.floor(x / GDQ), w - 1),
          q = hq_(i, j, k + 2),
          m = pass === 0 ? 25 + q * 21 : pass === 1 ? 14 + q * 9 : 15 + q * 13;
        if (pass < 2 ? ink[2][o] > 0.45 + hq_(i, j, k + 3) * 0.4 : ink[0][o] > 0.6 && hq_(i, j, k + 3) < 0.085)
          put(x, y, m, Math.floor(hq_(i, j, k + 4) * 6), null);
      }
  }
  return out.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
}
const GDTREE = {};
function gdCrown(n, lv) {
  // one of six crowns, 32 << lv pixels across for a radius of 1, averaged down from the sharpest like the ground is
  const id = n * 10 + lv;
  if (GDTREE[id]) return GDTREE[id];
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = c.height = 4 << lv;
  if (lv < 5) g.drawImage(gdCrown(n, lv + 1), 0, 0, c.width, c.height);
  else {
    const r = seeded(n * 977 + 31),
      s = c.width / 2.3,
      lump = (x, y, q, f) => {
        g.fillStyle = f;
        g.beginPath();
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * 6.2832 + n,
            d = q * (0.88 + r() * 0.16);
          g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        }
        g.closePath();
        g.fill();
      };
    g.translate(c.width / 2, c.height / 2);
    g.scale(s, s);
    lump(0, 0, 1, 'rgba(8,10,7,.42)');
    // lit from the top left of the finished map, which is straight left here
    lump(-0.16, 0, 0.76, 'rgba(120,138,92,.16)');
    lump(-0.28, 0, 0.5, 'rgba(226,228,190,.15)');
    lump(-0.42, 0, 0.22, 'rgba(255,248,226,.2)');
  }
  return (GDTREE[id] = c);
}
function gdTrees(g, T, X1, Y1, k, lw, lh) {
  const m_ = g.getTransform(),
    d = Math.hypot(m_.a, m_.b),
    L = T.filter(([x, y, m]) => X1(x + m * 2) > 0 && X1(x - m) < lw && Y1(y + m * 2) > 0 && Y1(y - m) < lh),
    p = new Path2D();
  // every shadow in one go, so that two of them never make a darker one
  for (const [x, y, m] of L) {
    p.moveTo(X1(x + m * 1.7), Y1(y + m * 0.15));
    p.ellipse(X1(x + m * 0.7), Y1(y + m * 0.15), m * k, m * 0.86 * k, 0, 0, 6.2832);
  }
  g.fillStyle = 'rgba(8,7,6,.32)';
  g.fill(p);
  for (const [x, y, m, n] of L) {
    const s = m * 2.3 * k;
    g.drawImage(gdCrown(n, clamp(Math.ceil(Math.log2((s * d) / 4)), 0, 5)), X1(x) - s / 2, Y1(y) - s / 2, s, s);
  }
}
/* ---------- laying it down ---------- */
let GDTMP = null;
function gdLay(g, own, X1, Y1, k, lw, lh) {
  const G_ = gdSheets(own),
    seen = (b, m) => X1(b.x - m) < lw && Y1(b.y - m) < lh && X1(b.x + b.w + m) > 0 && Y1(b.y + b.h + m) > 0,
    B = blocks.filter(b => seen(b, 90)),
    land = svPath(),
    c = g.canvas,
    size = [X1(0), Y1(0), G_.col.width * GDQ * k, G_.col.height * GDQ * k];
  for (const b of B) {
    cellPath(land, b, X1, Y1, k);
    if (G_.wild(b)) land.rect(X1(OX + b.c * CW), Y1(b.r * CH), CW * k, CH * k);
  }
  g.save();
  g.clip(land);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'medium';
  g.drawImage(G_.col, ...size);
  GDTMP ??= document.createElement('canvas');
  if (GDTMP.width !== c.width || GDTMP.height !== c.height) {
    GDTMP.width = c.width;
    GDTMP.height = c.height;
  }
  const t = GDTMP.getContext('2d'),
    some = GDINK.map(() => []),
    full = GDINK.map(() => []),
    squares = L => {
      const p = new Path2D();
      for (const b of L) p.rect(X1(OX + b.c * CW), Y1(b.r * CH), (CW + 50) * k, (CH + 50) * k);
      return p;
    };
  for (const b of B) for (const [n, all] of G_.hold.get(b)) (all ? full : some)[n].push(b);
  GDINK.forEach((kind, n) => {
    // a texture that only part of a block holds is cut out on a sheet of its own first. Whole blocks go straight down
    const L = some[n].concat(full[n]);
    if (!L.length) return;
    if (!some[n].length) {
      g.fillStyle = svInk(g, kind, X1, Y1, k);
      g.fill(squares(L));
      return;
    }
    // only the part of the screen those blocks cover
    const M = g.getTransform(),
      U = [],
      V = [];
    for (const b of L)
      for (const [x, y] of [
        [0, 0],
        [CW + 50, 0],
        [0, CH + 50],
        [CW + 50, CH + 50]
      ]) {
        const u = X1(OX + b.c * CW + x),
          v = Y1(b.r * CH + y);
        U.push(M.a * u + M.c * v + M.e);
        V.push(M.b * u + M.d * v + M.f);
      }
    const x0 = clamp(Math.floor(Math.min(...U)), 0, c.width),
      y0 = clamp(Math.floor(Math.min(...V)), 0, c.height),
      w = clamp(Math.ceil(Math.max(...U)), 0, c.width) - x0,
      h = clamp(Math.ceil(Math.max(...V)), 0, c.height) - y0;
    if (w < 1 || h < 1) return;
    t.save();
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.beginPath();
    t.rect(x0, y0, w, h);
    t.clip();
    t.clearRect(x0, y0, w, h);
    t.setTransform(M);
    t.imageSmoothingEnabled = true;
    t.imageSmoothingQuality = 'medium';
    t.drawImage(G_.by[n], ...size);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = svInk(t, kind, X1, Y1, k);
    t.fillRect(0, 0, lw, lh);
    t.restore();
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(GDTMP, x0, y0, w, h, x0, y0, w, h);
    g.restore();
  });
  g.restore();
  return G_;
}
