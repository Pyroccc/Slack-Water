// Slack Water: the look of the map. What is on the ground is drawn the way a surveyor would put it on paper: tree crowns for
// woods, furrows for fields, reeds for wet ground, ripples on the river, and light falling across the hills.
const SVTILE = {},
  SVU = 4, // world pixels to one unit of a tile, at every zoom: a tree stays the same tree, it only gets nearer
  SVTOP = 2; // the sharpest copy is 256 << 2 across
// one 256 unit square that repeats, in black and white with holes, so it takes the color of whatever it is laid over.
// lv: how sharp. The same drawing at 256 * 2 ** lv pixels; small copies are averaged down from bigger ones, so they never shimmer
function svTile(kind, lv) {
  const id = kind + lv;
  if (SVTILE[id]) return SVTILE[id];
  if (lv < 1) {
    const a = svTile(kind, lv + 1),
      b = document.createElement('canvas');
    b.width = b.height = a.width / 2;
    b.getContext('2d').drawImage(a, 0, 0, b.width, b.height);
    return (SVTILE[id] = b);
  }
  const n = 256,
    c = document.createElement('canvas'),
    r = seeded(kind.length * 131 + kind.charCodeAt(0) * 7 + kind.charCodeAt(2));
  c.width = c.height = n << lv;
  const g = c.getContext('2d'),
    wrap = (x, y, m, f) => {
      // anything over an edge comes back on the other side
      for (const dx of [0, n, -n])
        for (const dy of [0, n, -n])
          if (x + dx > -m && x + dx < n + m && y + dy > -m && y + dy < n + m) f(x + dx, y + dy);
    },
    ink = (v, a) => (v ? `rgba(255,248,226,${a})` : `rgba(8,7,6,${a})`),
    blot = (x, y, m, v, a) =>
      wrap(x, y, m, (u, w) => {
        const q = g.createRadialGradient(u, w, 0, u, w, m);
        q.addColorStop(0, ink(v, a));
        q.addColorStop(1, ink(v, 0));
        g.fillStyle = q;
        g.fillRect(u - m, w - m, m * 2, m * 2);
      }),
    tick_ = (x, y, a, l, v, al, wd = 1) =>
      wrap(x, y, l + 2, (u, w) => {
        g.strokeStyle = ink(v, al);
        g.lineWidth = wd;
        g.beginPath();
        g.moveTo(u, w);
        g.lineTo(u + Math.cos(a) * l, w + Math.sin(a) * l);
        g.stroke();
      }),
    crown = (x, y, m) =>
      wrap(x, y, m * 2, (u, w) => {
        g.fillStyle = ink(0, 0.34);
        g.beginPath();
        g.ellipse(u + m * 0.75, w + m * 0.15, m, m * 0.86, 0, 0, 7);
        g.fill();
        g.fillStyle = ink(0, 0.3);
        g.beginPath();
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698,
            q = m * (0.84 + ((x * 13 + i * 37) % 10) * 0.03);
          g.lineTo(u + Math.cos(a) * q, w + Math.sin(a) * q);
        }
        g.fill();
        // lit from the top left of the finished map, which is straight left here
        g.fillStyle = ink(1, 0.15);
        g.beginPath();
        g.ellipse(u - m * 0.3, w, m * 0.5, m * 0.55, 0, 0, 7);
        g.fill();
        g.fillStyle = ink(1, 0.16);
        g.beginPath();
        g.ellipse(u - m * 0.45, w, m * 0.2, m * 0.26, 0, 0, 7);
        g.fill();
      });
  g.scale(1 << lv, 1 << lv);
  if (kind !== 'water' && kind !== 'sheet')
    for (let i = 0; i < 26; i++) blot(r() * n, r() * n, 20 + r() * 46, r() < 0.5, 0.05 + r() * 0.06);
  if (kind === 'grass' || kind === 'grave')
    for (let i = 0; i < 520; i++)
      tick_(r() * n, r() * n, -0.785 + (r() - 0.5) * 0.7, 2 + r() * 3, r() < 0.5, 0.1 + r() * 0.1, 0.8);
  if (kind === 'grass') for (let i = 0; i < 9; i++) crown(r() * n, r() * n, 3.5 + r() * 3);
  if (kind === 'grave')
    for (let y = 12; y < n; y += 21)
      for (let x = 10; x < n; x += 16)
        if (r() < 0.72) {
          tick_(x, y, 0, 5, 1, 0.34, 1.6);
          tick_(x + 1, y + 2, 0, 5, 0, 0.4, 1.2);
        }
  if (kind === 'woods') {
    const L = [];
    for (let i = 0; i < 900 && L.length < 150; i++) {
      const p = [r() * n, r() * n, 6 + r() * 6];
      const near = (a, b) => Math.min(Math.abs(a - b), n - Math.abs(a - b));
      if (L.every(q => Math.hypot(near(p[0], q[0]), near(p[1], q[1])) > (p[2] + q[2]) * 0.72)) L.push(p);
    }
    for (const p of L) crown(...p);
  }
  if (kind === 'orchard')
    for (let y = 16; y < n; y += 32)
      for (let x = 16; x < n; x += 32) if (r() < 0.9) crown(x + r() * 2, y + r() * 2, 7.5 + r() * 1.5);
  if (kind === 'field')
    for (let y = 0; y < n; y += 8) {
      for (let x = 0; x < n; x += 16) tick_(x, y + Math.sin((x / n) * 6.2832) * 1.2, 0, 16, 0, 0.16 + r() * 0.14, 1.5);
      for (let x = 0; x < n; x += 16)
        if (r() < 0.75) tick_(x, y + 3 + Math.sin((x / n) * 6.2832) * 1.2, 0, 12, 1, 0.07 + r() * 0.1, 1);
    }
  if (kind === 'mire') {
    for (let i = 0; i < 34; i++) {
      const x = r() * n,
        y = r() * n,
        m = 5 + r() * 13;
      wrap(x, y, m, (u, w) => {
        g.fillStyle = 'rgba(14,38,42,.6)';
        g.beginPath();
        g.ellipse(u, w, m, m * 0.55, -0.785, 0, 7);
        g.fill();
        g.strokeStyle = ink(1, 0.16);
        g.lineWidth = 0.8;
        g.stroke();
      });
    }
    for (let i = 0; i < 90; i++) {
      const x = r() * n,
        y = r() * n;
      for (const a of [-1.1, -0.785, -0.45]) tick_(x, y, a, 5 + r() * 2, 1, 0.22, 0.9);
    }
  }
  if (kind === 'pave') {
    for (let i = 0; i < 700; i++) {
      g.fillStyle = ink(r() < 0.5, 0.06 + r() * 0.1);
      g.fillRect((r() * n) | 0, (r() * n) | 0, 1 + r() * 2, 1 + r() * 2);
    }
    for (let i = 0; i < 12; i++) {
      let x = r() * n,
        y = r() * n,
        a = r() * 6.28;
      for (let k = 0; k < 6; k++) {
        const l = 6 + r() * 9;
        tick_(x, y, a, l, 0, 0.2, 0.9);
        x += Math.cos(a) * l;
        y += Math.sin(a) * l;
        a += (r() - 0.5) * 1.1;
      }
    }
  }
  if (kind === 'water') {
    for (let i = 0; i < 20; i++) blot(r() * n, r() * n, 26 + r() * 50, r() < 0.45, 0.04);
    for (let i = 0; i < 130; i++) {
      // ripples lie across the finished map
      const x = r() * n,
        y = r() * n,
        l = 6 + r() * 15;
      tick_(x, y, -0.785 + (r() - 0.5) * 0.2, l, 1, 0.06 + r() * 0.12, 0.9);
      tick_(x + 1.5, y + 1.5, -0.785, l * 0.8, 0, 0.14, 0.9);
    }
  }
  if (kind === 'sheet') {
    for (let i = 0; i < 500; i++) tick_(r() * n, r() * n, r() * 6.28, 1 + r() * 4, r() < 0.5, 0.05, 0.6);
    g.strokeStyle = ink(1, 0.035);
    g.lineWidth = 1;
    for (const q of [0.5, 128.5]) {
      g.beginPath();
      g.moveTo(q, 0);
      g.lineTo(q, n);
      g.moveTo(0, q);
      g.lineTo(n, q);
      g.stroke();
    }
  }
  return (SVTILE[id] = c);
}
// laid on the world, not on the glass: it pans and zooms with the land, and only the sharpness of the copy follows the zoom
function svInk(g, kind, X1, Y1, k, turn = 0) {
  const m = g.getTransform(),
    lv = clamp(Math.ceil(Math.log2(k * SVU * Math.hypot(m.a, m.b)) - 0.01), -4, SVTOP),
    p = g.createPattern(svTile(kind, lv), 'repeat');
  p.setTransform(
    new DOMMatrix()
      .translate(X1(0), Y1(0))
      .scale((k * SVU) / 2 ** lv)
      .rotate(turn)
  );
  return p;
}
const svPath = () => Object.assign(new Path2D(), { beginPath() {} });
const SVKIND = {
  park: 'grass',
  green: 'grass',
  campus: 'grass',
  square: 'pave',
  approach: 'grass',
  grave: 'grave',
  chapel: 'grave',
  woods: 'woods',
  pond: 'grass',
  creek: 'grass',
  orchard: 'orchard',
  field: 'field',
  farm: 'field',
  barn: 'field',
  mire: 'mire'
};
/* ---------- the lie of the land ---------- */
// Troy climbs east from the river to a long shelf of hills, cut by its two kills. Drawn for the eye: the streets are walked as level ground
function svRise(x, y) {
  const r = clamp(y / CH, 0, ROWS - 1),
    i = Math.floor(r),
    f = r - i,
    bank = bankAt(i) * (1 - f) + bankAt(Math.min(ROWS - 1, i + 1)) * f,
    d = (x - OX) / CW - bank,
    s = clamp((d - 0.6) / 5.5, 0, 1),
    w =
      Math.sin(x * 0.00151 + 1.3) * Math.sin(y * 0.00117 + 0.4) +
      0.6 * Math.sin(x * 0.0031 + y * 0.0023) +
      0.35 * Math.sin(y * 0.0047 - x * 0.0019),
    cut = R_ => Math.exp(-(((r - R_ - 0.4) / 0.8) ** 2));
  return 4 + s * s * (3 - 2 * s) * 40 + w * 9 * clamp(Math.abs(d) * 0.5, 0, 1) - (cut(29) + cut(33)) * 13 * s;
}
let SVHILL = null;
function svHill() {
  if (SVHILL) return SVHILL;
  const q = 70,
    w = Math.ceil(W / q) + 1,
    h = Math.ceil(H / q) + 1,
    z = new Float32Array(w * h),
    c = document.createElement('canvas');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z[j * w + i] = svRise(i * q, j * q);
  const at = (i, j) => z[clamp(j, 0, h - 1) * w + clamp(i, 0, w - 1)];
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    D = g.createImageData(w, h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      // the light comes from the top of the finished map
      const s = (at(i + 1, j) - at(i - 1, j) + (at(i, j + 1) - at(i, j - 1))) * 0.085 * -1,
        v = clamp(-s, -1, 1),
        o = (j * w + i) * 4;
      D.data[o] = D.data[o + 1] = v > 0 ? 255 : 0;
      D.data[o + 2] = v > 0 ? 226 : 0;
      D.data[o + 3] = Math.abs(v) * (v > 0 ? 64 : 120);
    }
  g.putImageData(D, 0, 0);
  // lines of equal height, every fifth one heavier
  // cut into squares, so only what is in view gets drawn
  const P = new Map();
  for (let n = 1, v = 5; v < 60; v += 5, n++) {
    for (let j = 0; j < h - 1; j++)
      for (let i = 0; i < w - 1; i++) {
        const a = at(i, j) - v,
          b = at(i + 1, j) - v,
          d = at(i + 1, j + 1) - v,
          e = at(i, j + 1) - v,
          L = [];
        if (a > 0 !== b > 0) L.push([i + a / (a - b), j]);
        if (b > 0 !== d > 0) L.push([i + 1, j + b / (b - d)]);
        if (e > 0 !== d > 0) L.push([i + e / (e - d), j + 1]);
        if (a > 0 !== e > 0) L.push([i, j + a / (a - e)]);
        if (!L.length) continue;
        const id = [Math.floor(i / 24), Math.floor(j / 24), n % 5 ? 0 : 1].join();
        let p = P.get(id);
        if (!p) P.set(id, (p = new Path2D()));
        for (let m = 0; m + 1 < L.length; m += 2) {
          p.moveTo(L[m][0] * q, L[m][1] * q);
          p.lineTo(L[m + 1][0] * q, L[m + 1][1] * q);
        }
      }
  }
  return (SVHILL = { c, q, P });
}
function svRelief(g, X1, Y1, k, lw, lh) {
  const h = svHill();
  g.save();
  g.beginPath();
  g.rect(X1(0), Y1(0), W * k, H * k);
  g.clip();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(h.c, X1(-h.q / 2), Y1(-h.q / 2), h.c.width * h.q * k, h.c.height * h.q * k);
  g.translate(X1(0), Y1(0));
  g.scale(k, k);
  g.strokeStyle = '#d9c9a6';
  const T = 24 * h.q;
  for (const [id, p] of h.P) {
    const [i, j, big] = id.split(',').map(Number);
    if (X1(i * T) > lw || X1((i + 1) * T) < 0 || Y1(j * T) > lh || Y1((j + 1) * T) < 0) continue;
    g.globalAlpha = big ? 0.3 : 0.18;
    g.lineWidth = big ? 8 : 6;
    g.stroke(p);
  }
  g.restore();
}
/* ---------- buildings ---------- */
const SVROOF = ['#4a4340', '#5a463c', '#3e4144', '#52493c', '#443a38'];
function svRoofs(g, R_, k) {
  // R_: [x, y, w, h, n] in map pixels. A shadow, a roof, its lit edge, and a ridge if the building is big enough for one.
  // Every size here is a size on the ground, so a roof is the same roof at every zoom
  const s = 22 * k,
    in_ = 3 * k,
    sh = new Path2D(),
    lit_ = new Path2D(),
    dk = new Path2D(),
    by = SVROOF.map(() => new Path2D());
  for (const [x, y, w, h, n] of R_) {
    sh.moveTo(x + w, y);
    sh.lineTo(x + w + s, y + s);
    sh.lineTo(x + w + s, y + h + s);
    sh.lineTo(x + s, y + h + s);
    sh.lineTo(x, y + h);
    sh.lineTo(x + w, y + h);
    sh.closePath();
    by[n % SVROOF.length].rect(x, y, w, h);
    if (w < 44 * k || h < 44 * k) continue;
    lit_.moveTo(x + in_, y + h);
    lit_.lineTo(x + in_, y + in_);
    lit_.lineTo(x + w, y + in_);
    const m = Math.min(w, h) * (n % 3 === 0 ? 0.5 : 0.16);
    if (m < 9 * k) continue;
    if (n % 3 === 0) {
      // hipped
      const a = w > h ? [x + m, y + h / 2, x + w - m, y + h / 2] : [x + w / 2, y + m, x + w / 2, y + h - m];
      dk.moveTo(x, y);
      dk.lineTo(a[0], a[1]);
      dk.lineTo(a[2], a[3]);
      dk.lineTo(x + w, y + h);
      if (w > h) {
        dk.moveTo(x, y + h);
        dk.lineTo(a[0], a[1]);
        dk.moveTo(x + w, y);
        dk.lineTo(a[2], a[3]);
      } else {
        dk.moveTo(x + w, y);
        dk.lineTo(a[0], a[1]);
        dk.moveTo(x, y + h);
        dk.lineTo(a[2], a[3]);
      }
    } else {
      // flat, with a parapet and whatever stands on it
      dk.rect(x + m * 0.6, y + m * 0.6, w - m * 1.2, h - m * 1.2);
      dk.rect(x + w * (0.3 + (n % 5) * 0.08), y + h * (0.34 + (n % 4) * 0.08), m, m);
    }
  }
  g.fillStyle = '#0907076e';
  g.fill(sh);
  g.globalAlpha = 0.86;
  by.forEach((p, i) => {
    g.fillStyle = SVROOF[i];
    g.fill(p);
  });
  g.globalAlpha = 1;
  g.lineWidth = 6 * k;
  g.strokeStyle = '#0d0a0b7a';
  g.stroke(dk);
  g.strokeStyle = '#e7d8bd52';
  g.stroke(lit_);
}
