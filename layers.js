// Slack Water: what stands in front of what. Things are drawn back to front by the depth of their middle, which is
// right for small things and wrong beside long ones: at the near end of a bench you are in front of it, though its
// middle is nearer the camera than you are. So people, bodies and loot are checked against every box beside them.

const HIGH = { tree: 150, mon: 190, car: 46, low: 48 };
// where a box sits on the screen: left, right, top, bottom. Boxes do not move, so it is worked out once
function boxOnScreen(b, tall) {
  if (b.scr_) return b.scr_;
  const top = iso(b.x, b.y, tall)[1];
  return (b.scr_ = [iso(b.x, b.y + b.h)[0], iso(b.x + b.w, b.y)[0], top, iso(b.x + b.w, b.y + b.h)[1]]);
}
// a small thing with no footprint of its own, sorted by the spot it stands on
const standing = (o, z) => ({ x: o.x - 5, y: o.y - 5, w: 10, h: 10, z, loose: o });
// 1: the point is in front of the box, -1: behind it, 0: beside it or in it, where either will do
function sideOf(b, x, y) {
  const slack = 3,
    front = x >= b.x + b.w - slack || y >= b.y + b.h - slack,
    behind = x <= b.x + slack || y <= b.y + slack;
  return front === behind ? 0 : front ? 1 : -1;
}
function orderScene(Q) {
  const boxes = [],
    movers = [],
    moved = [];
  for (const q of Q) {
    const [, t, o, at] = q,
      b = t === 0 ? o : at?.w !== undefined ? at : null;
    if (b) {
      const s = boxOnScreen(b, b.z || (b.s?.pr ? Math.max(48, b.s.z + 10) : HIGH[b.k] || 48));
      boxes.push([q, b, s]);
      if (b.loose) movers.push([q, b.loose, ...s]);
    } else if (t >= 1 && t <= 4) {
      const p = iso(o.x, o.y),
        r = t < 3 ? 13 : 16;
      movers.push([q, o, p[0] - r, p[0] + r, p[1] - (t < 3 ? 78 + stairLift(o.x, o.y) : 26), p[1] + 6]);
    }
  }
  movers.sort((a, b) => a[0][0] - b[0][0]);
  for (const [q, o, l, r, top, foot] of movers) {
    let lo = -1e9,
      hi = 1e9,
      over = null;
    for (const [e, b, s] of boxes) {
      if (e === q || s[0] > r || s[1] < l || s[2] > foot || s[3] < top) continue;
      const d = sideOf(b, o.x, o.y);
      if (d > 0) lo = Math.max(lo, e[0]);
      else if (d < 0) {
        hi = Math.min(hi, e[0]);
        (over ??= []).push(e);
      }
    }
    const was = q[0];
    if (was <= lo) q[0] = lo + 0.01;
    else if (was >= hi) q[0] = Math.max(hi - 0.01, lo + 0.01);
    if (over) for (const e of over) if (e[0] <= q[0]) e[0] = q[0] + 0.01;
    // two people close together keep their own order
    for (const m of moved)
      if (m[2] > l && m[1] < r && q[0] <= m[0][0] && Math.abs(m[3].x - o.x) < 40 && Math.abs(m[3].y - o.y) < 40)
        q[0] = m[0][0] + 0.01;
    moved.push([q, l, r, o, was]);
  }
  // muzzle smoke, a cigarette, a book: whatever was drawn against someone goes with them
  for (const [q, , , , was] of moved)
    if (Math.abs(q[0] - was) > 0.5)
      for (const e of Q) if (e[1] === 7 && !e[3] && e !== q && Math.abs(e[0] - was) <= 6.01) e[0] += q[0] - was;
  Q.sort((a, b) => a[0] - b[0]);
}

// the ground a flight and its landing cover, as one box
const flightBox = r => {
  const f = r.fu,
    y = r.y + STAIR.wall;
  return (f.box ??= { x: f.x, y, w: f.w, h: f.y + f.h - y, z: STAIR.rise, k: 'low', key: f.x + f.y - 4 });
};
// furniture against furniture, once, when the world is built: each long piece takes its place among its neighbors
function settleBoxes(L) {
  const low = L.filter(o => !o.hs && o.k !== 'tree');
  for (let pass = 0; pass < 6; pass++) {
    let done = true;
    for (const a of low)
      for (const b of low) {
        if (a === b || a.key > b.key + 0.001) continue;
        // a is drawn first, though it stands wholly in front of b
        const past = a.x >= b.x + b.w - 2 || a.y >= b.y + b.h - 2,
          short = a.x + a.w <= b.x + 2 || a.y + a.h <= b.y + 2;
        if (!past || short) continue;
        const p = boxOnScreen(a, a.z || a.s?.z || 48),
          q = boxOnScreen(b, b.z || b.s?.z || 48);
        if (p[0] >= q[1] || p[1] <= q[0] || p[2] >= q[3] || p[3] <= q[2]) continue;
        a.key = b.key + 0.02;
        done = false;
      }
    if (done) return;
  }
}

/* ---------- what is inside, seen through a roof that is fading ---------- */
// A big building is drawn as several pieces, and the furniture is sorted in among them. So a shelf lands on top of the
// far piece of roof and under the near one. That is fine once the roof is nearly gone, but while it is still solid the
// shelf looks as if it sticks out through it. Nothing inside shows until the roof is half gone, and then it fades in.
const ROOFSEEN = [0.5, 0.15]; // how solid the roof is when the inside starts to show, and when it shows in full
const throughRoof = h => clamp((ROOFSEEN[0] - (h.fa ?? 1)) / (ROOFSEEN[0] - ROOFSEEN[1]), 0, 1);
// the building a queued thing stands in, for everything that belongs under a roof. Doors and birds are on the outside
function roofOver([, t, o, box]) {
  if (t === 0) return o.ib;
  if (t === 7) return box?.ib;
  if (t === 2 || t === 6 || o.x > W) return null;
  return inBld(blockAt(o.x, o.y), o.x, o.y);
}
const veilC = document.createElement('canvas'),
  veilX = veilC.getContext('2d');
let veiling = false;
// true if the thing was drawn faint here, or not at all. It is painted on its own first, so that all of it fades as one
const drawPlain = drawQueue;
function drawVeiled(q, nd) {
  if (veiling || G.in) return false;
  const h = roofOver(q);
  if (!h || h === CUT) return false;
  const a = throughRoof(h);
  if (a >= 1) return false;
  if (a <= 0) return true;
  const [, t, o, box] = q,
    b = t === 0 ? o : t === 7 ? box : { x: o.x - 8, y: o.y - 8, w: 16, h: 16, z: 100 },
    m = M0[0],
    pad = 40,
    l = Math.floor(iso(b.x, b.y + b.h)[0] - pad),
    top = Math.floor(iso(b.x, b.y, Math.max(b.z || 0, 90))[1] - pad),
    w = Math.ceil((iso(b.x + b.w, b.y)[0] + pad - l) * m),
    d = Math.ceil((iso(b.x + b.w, b.y + b.h)[1] + pad - top) * m),
    oX = X,
    oM = M0;
  // whole pixels from the real frame, so nothing shifts as it turns solid
  const ox = Math.round(M0[1] + l * m),
    oy = Math.round(M0[2] + top * m);
  if (ox > cv.width || oy > cv.height || ox + w < 0 || oy + d < 0) return true;
  veiling = true;
  // only ever made larger, because a new size costs more than the drawing does
  if (veilC.width < w || veilC.height < d) {
    veilC.width = Math.max(veilC.width, w);
    veilC.height = Math.max(veilC.height, d);
  }
  X = veilX;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.clearRect(0, 0, w, d);
  M0 = [m, oM[1] - ox, oM[2] - oy];
  try {
    drawPlain([q], nd);
  } finally {
    X = oX;
    M0 = oM;
    veiling = false;
  }
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalAlpha = a;
  X.drawImage(veilC, 0, 0, w, d, ox, oy, w, d);
  X.globalAlpha = 1;
  upright();
  return true;
}
