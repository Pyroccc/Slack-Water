// Slack Water: anomalies beside a wall. What one does to the ground does not stop where a building begins: the marks bend up
// the face of the wall, as if the street were a sheet of paper folded there.
const BENDS = new WeakMap(), // the walls each one reaches
  BENDPX = 1.4,
  BENDHZ = [6, 4, 2]; // frames between redraws, by graphics setting
const bendWalls = s => {
  // south and east faces near enough for the marks to reach, as {ax, f, lo, hi, z, h}
  const old = BENDS.get(s);
  if (old && old.x === s.x && old.y === s.y) return old.L;
  const r = SNAGS[s.k].r * 1.12,
    L = [],
    seen = new Set(),
    face = (b, z, hs, key, sF = 1, eF = 1) => {
      const S_ = b.y + b.h,
        E_ = b.x + b.w,
        cut = (d, lo, hi, c) => {
          const q = Math.sqrt(Math.max(0, r * r - d * d));
          return [Math.max(lo, c - q), Math.min(hi, c + q)];
        };
      if (sF && s.y >= S_ - 1 && s.y - S_ < r) {
        const [lo, hi] = cut(s.y - S_, b.x, E_, s.x);
        if (hi - lo > 14) L.push({ ax: 0, f: S_, lo, hi, z: Math.min(z, r - (s.y - S_)), hs, key });
      }
      if (eF && s.x >= E_ - 1 && s.x - E_ < r) {
        const [lo, hi] = cut(s.x - E_, b.y, S_, s.y);
        if (hi - lo > 14) L.push({ ax: 1, f: E_, lo, hi, z: Math.min(z, r - (s.x - E_)), hs, key });
      }
    };
  for (let i = Math.floor((s.x - r) / GC); i <= Math.floor((s.x + r) / GC); i++)
    for (let j = Math.floor((s.y - r) / GC); j <= Math.floor((s.y + r) / GC); j++)
      for (const w of grid.get(gk(i, j)) || []) {
        if (seen.has(w) || w.t !== 'bld') continue;
        seen.add(w);
        face(w, w.s?.z || 60, null, w.x + w.w / 2 + w.y + w.h / 2);
      }
  if (s.x < W)
    for (const b of blocks) {
      if (Math.abs(b.x + b.w / 2 - s.x) > b.w / 2 + r + 20 || Math.abs(b.y + b.h / 2 - s.y) > b.h / 2 + r + 20)
        continue;
      // a building is drawn in pieces, back to front, so each piece carries its own share
      for (const o of b.segs) if (o.hs) face(o, o.z || 60, o.hs, o.key, o.ey, o.ex);
    }
  const keep = L.filter(q => q.z > 8);
  BENDS.set(s, { x: s.x, y: s.y, L: keep });
  return keep;
};
function bendPaint(s, q) {
  // the strip of marked ground that would lie under the building, lit like the wall it lands on
  const len = q.hi - q.lo,
    w = Math.ceil((q.ax ? q.z : len) * BENDPX),
    h = Math.ceil((q.ax ? len : q.z) * BENDPX),
    c = (q.c ??= document.createElement('canvas'));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  const g = c.getContext('2d'),
    oX = X,
    n = LBL.length;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  g.setTransform(BENDPX, 0, 0, BENDPX, -(q.ax ? q.f - q.z : q.lo) * BENDPX, -(q.ax ? q.lo : q.f - q.z) * BENDPX);
  X = g;
  BENDING = 1;
  try {
    groundSnag(s);
  } finally {
    X = oX;
    BENDING = 0;
    LBL.length = n; // its name is written once, not on every wall
  }
  // night and lamps fall on it too, and it thins out toward the top
  const L = lit(q.ax ? q.f + 12 : (q.lo + q.hi) / 2, q.ax ? (q.lo + q.hi) / 2 : q.f + 12),
    dark = 1 - clamp((L[0] + L[1] + L[2]) / 3, 0.12, 1);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(6,6,10,${(dark * 0.85).toFixed(3)})`;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const u = q.ax ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
  u.addColorStop(0, 'rgba(0,0,0,0)');
  u.addColorStop(0.45, 'rgba(0,0,0,.7)');
  u.addColorStop(1, 'rgba(0,0,0,.95)');
  g.fillStyle = u;
  g.fillRect(0, 0, w, h);
}
function bendDraw(s, q) {
  const fade = q.hs ? (q.hs.fa ?? 1) : 1;
  if (fade < 0.05) return;
  if (!q.c || (q.n = (q.n || 0) + 1) % BENDHZ[LV] === 0) bendPaint(s, q);
  // a point (along, d behind the face) on the ground goes to (along, d up) on the wall
  const o = q.ax ? iso(q.f + 0.8, q.lo, q.z) : iso(q.lo, q.f + 0.8, q.z),
    a = q.ax ? iso(q.f + 0.8, q.lo, q.z - 1) : iso(q.lo + 1, q.f + 0.8, q.z),
    b = q.ax ? iso(q.f + 0.8, q.lo + 1, q.z) : iso(q.lo, q.f + 0.8, q.z - 1),
    k = 1 / BENDPX;
  X.save();
  X.globalAlpha = fade;
  X.transform((a[0] - o[0]) * k, (a[1] - o[1]) * k, (b[0] - o[0]) * k, (b[1] - o[1]) * k, o[0], o[1]);
  X.drawImage(q.c, 0, 0);
  X.restore();
}
drawExtras.after((Q, vis) => {
  if (G.in) return;
  for (const s of nearSnags()) {
    if (!SNAGS[s.k] || !vis(s.x, s.y, 130)) continue;
    for (const q of bendWalls(s)) {
      const x = q.ax ? q.f : q.lo,
        y = q.ax ? q.lo : q.f,
        w = q.ax ? 2 : q.hi - q.lo,
        h = q.ax ? q.hi - q.lo : 2;
      Q.push([q.key + 0.5, 7, () => bendDraw(s, q), { x, y, w, h, z: q.z }]);
    }
  }
});
