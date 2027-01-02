// Slack Water: seamless floors. Every storey is its own room far off the edge of the map, so walls, loot and people on
// different floors never mix. This file makes that invisible: stairs you walk up, the storey above fading in as you climb,
// the street still going on below, and people who follow you on foot.

const STOREY = STAIR.rise; // from one floor to the next
const nextRoom = (r, up) => r.b.rooms[r.fl + (up ? 1 : -1)];
const onFlight = (f, x, y) => f && x > f.x && x < f.x + f.w && y > f.r.y + STAIR.wall && y < f.y + f.h;
const flightZ = (f, y) => STOREY * clamp((f.y + f.h - y) / (f.h - 14), 0, 1);
const roomOver = (x, y) => (x > W + 900 ? roomAt(x, y) : inBld(blockAt(x, y), x, y)?.rooms[0]);
// how far off its own floor a point is: up a flight, or down inside the stairwell
function stairLift(x, y) {
  const r = roomOver(x, y);
  if (!r) return 0;
  if (onFlight(r.fu, x, y)) return flightZ(r.fu, y);
  if (r.fd && x > r.fd.x && x < r.fd.x + r.fd.w && y > r.fd.y && y < r.fd.y + r.fd.h) return flightZ(r.fd, y) - STOREY;
  return 0;
}

/* ---------- the camera rides the stairs with you ---------- */
let CZ = 0;
const CZL = { x: 0, y: 0, t: 0 };
const floorOf_ = () => (G.in ? ROOMS[G.in.r].fl : 0);
const camIso = () => {
  const p = iso(camx, camy, 12);
  p[1] -= (CZ - floorOf_() * STOREY) * ZS;
  return p;
};
function camClimb() {
  const to = floorOf_() * STOREY + stairLift(G.x, G.y),
    dt = clamp((last - CZL.t) / 1000, 0, 0.05),
    jumped = hyp(G.x - CZL.x, G.y - CZL.y) > 160;
  CZ = jumped ? to : CZ + (to - CZ) * (1 - Math.exp(-9 * dt));
  CZL.x = G.x;
  CZL.y = G.y;
  CZL.t = last;
}

/* ---------- one frame can hold several scenes: the street, your floor, the floor above ---------- */
// each scene keeps its own light map, fading walls and short lists, so switching between them costs nothing
const newLight = () => {
  const c = document.createElement('canvas');
  return [c, c.getContext('2d', { willReadFrequently: true })];
};
const VIEWS = [{ id: '' }, { id: -1 }, { id: -1 }];
let viewNow = 0;
function keepView(v) {
  v.s = [LC, LX, LB, LZ, LG, lightN, AMBN, NEED, VC, faders, NEAR, nsX, nsY, nsT, nsG, NSN];
}
function useView(i, id = '') {
  if (i === viewNow && VIEWS[i].id === id) return;
  keepView(VIEWS[viewNow]);
  const v = VIEWS[(viewNow = i)];
  v.s ??= [
    ...newLight(),
    null,
    [1, 0, 0, 1e9, 1e9],
    [],
    0,
    AMBN,
    NEED,
    {},
    new Set(),
    { t: -9, c: [], f: [], s: [], g: [], m: [], v: [] },
    0,
    0,
    -9,
    null,
    []
  ];
  [LC, LX, LB, LZ, LG, lightN, AMBN, NEED, VC, faders, NEAR, nsX, nsY, nsT, nsG, NSN] = v.s;
  if (v.id !== id) {
    v.id = id;
    LB = null;
    VC = {};
  }
}
let CLIMBING = false, // two storeys on screen at once: both light maps are refreshed half as often
  ABOVE = false, // drawing the storey you are climbing to
  OVER = 0, // drawing the street from a window: how high up you are
  CUT = null, // the building you are upstairs in, sliced open at your floor
  OVERP = [];
const RC = document.createElement('canvas');
const originOf = r => (r.fl ? r : r.b);
// run something as if you stood at the same spot on another floor (or on the street below it)
function asOn(from, to, fn) {
  const a = originOf(from),
    b = to ? originOf(to) : from.b,
    dx = b.x - a.x,
    dy = b.y - a.y,
    was = [G.x, G.y, G.in, camx, camy, G.lamp];
  G.x += dx;
  G.y += dy;
  camx += dx;
  camy += dy;
  G.in = to?.fl ? { r: to.id, gate: was[2]?.gate || { x: from.b.rooms[0].up.x, y: from.b.rooms[0].up.y } } : null;
  if (!to) G.lamp = 0;
  try {
    fn();
  } finally {
    [G.x, G.y, G.in, camx, camy, G.lamp] = was;
  }
}
// the same view, measured from another floor. Whole pixels, or the two layers would shiver against each other
function sameView(v, from, to) {
  const a = originOf(from),
    b = to ? originOf(to) : from.b,
    s = iso(b.x - a.x, b.y - a.y),
    k = v.z;
  return {
    ...v,
    cx: v.cx + Math.round(s[0] * k) / k,
    cy: v.cy + Math.round((s[1] - (from.fl - (to ? to.fl : 0)) * STOREY * ZS) * k) / k,
    m0: undefined
  };
}
const setM0 = v => (M0 = [v.z, Math.round(cv.width / 2 - v.cx * v.z), Math.round(cv.height / 2 - v.cy * v.z)]);
const climbFade = z => {
  const t = clamp((z / STOREY - 0.12) / 0.6, 0, 1);
  return t * t * (3 - 2 * t);
};
const viewOf = r => (r.fl ? 1 + (r.fl & 1) : 1);
const flushLabels = v => {
  X.setTransform(dpr, 0, 0, dpr, 0, 0);
  labels(v.cx, v.cy);
};
// draws everything and says where the camera sits in the last scene drawn, for the labels on top
function drawFloors(v) {
  const r = roomNow(),
    f = r?.fu,
    z = f && onFlight(f, G.x, G.y) ? flightZ(f, G.y) : 0,
    up = z > 0 ? nextRoom(r, 1) : null,
    a = up ? climbFade(z) : 0;
  let top = v;
  CLIMBING = !!up;
  OVER = 0;
  CUT = null;
  SKIRT = null;
  if (G.in && !r.fl) {
    hallBack();
    useView(1, r.id);
    drawScene(v, r);
    return v;
  }
  if (r?.fl) {
    const s = sameView(v, r, null);
    asOn(r, null, () => {
      OVER = r.fl * STOREY;
      CUT = r.b;
      SKIRT = { b: r.b, z0: 0, z1: OVER, a: 1 };
      OVERP = [];
      for (const i of [0.03, 0.35, 0.68, 0.97])
        for (const j of [0.03, 0.35, 0.68, 0.97]) OVERP.push([r.b.x + r.b.w * i, r.b.y + r.b.h * j]);
      useView(0);
      try {
        drawScene(s, null);
        if (G.wx?.rain > 0.04) {
          X.setTransform(dpr, 0, 0, dpr, 0, 0);
          rainFall(G.wx, s.cx, s.cy);
        }
        flushLabels(s);
        QM = [];
      } finally {
        OVER = 0;
        CUT = null;
        SKIRT = null;
      }
    });
    if (up) SKIRT = { b: r.b, z0: r.fl * STOREY, z1: (r.fl + 1) * STOREY, a, s };
    useView(viewOf(r), r.id);
    setM0(v);
    drawScene(v, r);
  } else {
    if (up) SKIRT = { b: r.b, z0: 0, z1: STOREY, a };
    useView(0);
    drawScene(v, null);
  }
  if (up && a > 0.01) {
    flushLabels(v);
    top = sameView(v, r, up);
    const oX = X;
    if (a < 0.995) X = fresh(RC, cv.width, cv.height);
    try {
      if (r.fl) {
        // the outside of the storey you are leaving closes up beneath the one you are reaching
        useView(0);
        setM0(SKIRT.s);
        for (const o of skirtFaces({ ...SKIRT, a: 1 })) o[2]();
      }
      SKIRT = null;
      asOn(r, up, () => {
        useView(viewOf(up), up.id);
        setM0(top);
        ABOVE = true;
        try {
          drawScene(top, up);
        } finally {
          ABOVE = false;
        }
      });
    } finally {
      X = oX;
    }
    if (a < 0.995) {
      X.setTransform(1, 0, 0, 1, 0, 0);
      X.globalAlpha = a;
      X.drawImage(RC, 0, 0);
      X.globalAlpha = 1;
    }
    flushLabels(top);
    r.fl ? useView(viewOf(r), r.id) : useView(0);
    setM0(v);
    climberOnTop(r, up, v, top, a);
  }
  SKIRT = null;
  return v;
}
// You are never hidden by the floor you are coming up through: once it is in place you are drawn again over it, whole,
// and then whichever banisters really are between you and the camera
function climberOnTop(r, up, v, top, a) {
  const rails = (room, alpha) => {
    const Q = [];
    queueStairs(room, Q);
    for (const [, , draw, box] of Q)
      if (box.z !== STOREY && Math.abs(box.x - G.x) < 40 && sideOf(box, G.x, G.y) < 0) {
        X.globalAlpha = alpha;
        draw();
      }
    X.globalAlpha = 1;
  };
  upright();
  drawQueue([[0, 2, G]], NEED);
  upright();
  if (a < 0.995) rails(r, 1 - a);
  asOn(r, up, () => {
    useView(viewOf(up), up.id);
    setM0(top);
    upright();
    rails(up, a);
  });
  r.fl ? useView(viewOf(r), r.id) : useView(0);
  setM0(v);
}
function hallBack() {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = '#121418';
  X.fillRect(0, 0, cv.width, cv.height);
}
// does something across the street stand in front of the floor you are on?
const hidesFloor = o =>
  (o.k === 'tree' || o.z > OVER) &&
  OVERP.some(([x, y]) => {
    if (x + y > o.key + 6) return false;
    const p = iso(x, y, OVER),
      l = iso(o.x, o.y + o.h)[0] - 12,
      r = iso(o.x + o.w, o.y)[0] + 12;
    return p[0] > l && p[0] < r && p[1] > iso(o.x, o.y, o.z || 120)[1] - 4;
  });

/* ---------- the outside of the storeys below you ---------- */
let SKIRT = null;
function skirtFaces(k) {
  const Q = [],
    nd = NEED;
  for (const o of blockAt(k.b.x + 1, k.b.y + 1).segs) {
    if (o.hs !== k.b || o.ib) continue;
    if (o.ey) Q.push([o.x + o.w / 2 + o.y + o.h + 8, 7, () => skirtFace(o, 0, k, nd)]);
    if (o.ex) Q.push([o.x + o.w + o.y + o.h / 2 + 8, 7, () => skirtFace(o, 1, k, nd)]);
  }
  return Q;
}
function skirtFace(o, side, k, nd) {
  const { x, y, w, h, z } = o,
    len = side ? h : w,
    p = side ? iso(x + w, y + h, z) : iso(x, y + h, z),
    m = M0[0],
    c = facade(o.k, o.v, len, z, side, o.base, o.col, o),
    lr = side ? lightRow(x + w + 15, y + h, 0, -1, len) : lightRow(x, y + h + 15, 1, 0, len),
    gf = grafOn(o, side, len, z),
    z1 = Math.min(z, k.z1);
  X.save();
  X.setTransform(m * K, ((m * K) / 2) * (side ? -1 : 1), 0, m * ZS, M0[1] + p[0] * m, M0[2] + p[1] * m);
  X.globalAlpha = k.a;
  X.beginPath();
  X.rect(0, z - z1, len + 0.6, z1 - k.z0 + 0.5);
  X.clip();
  if (lr.length) X.drawImage(dyed(c.c, ...lr), 0, 0, len + 0.6, z);
  else {
    X.drawImage(c.c, 0, 0, len + 0.6, z);
    if (k.a > 0.99) {
      X.globalCompositeOperation = 'multiply';
      X.fillStyle = lr;
      X.fillRect(0, 0, len + 0.6, z);
      X.globalCompositeOperation = 'source-over';
    } else {
      X.fillStyle = `rgba(8,7,8,${0.75 * (1 - NEED * 0.2)})`;
      X.globalAlpha = k.a * 0.5;
      X.fillRect(0, 0, len + 0.6, z);
      X.globalAlpha = k.a;
    }
  }
  if (gf) X.drawImage(lr.length ? grafDyed(gf.i, ...lr) : grafTile(gf.i), gf.x, gf.y, gf.w, gf.h);
  if (nd > 0.3) {
    X.globalAlpha = nd * 0.85 * k.a;
    for (const q of c.glow) X.drawImage(PANE, q[0], q[1], q[2], q[3]);
  }
  X.restore();
}

/* ---------- a floor, and the hole the stairs come up through ---------- */
const FLOORS = new Map();
function floorPic(q) {
  let c = FLOORS.get(q.id);
  if (c) return c;
  if (FLOORS.size > 2) {
    const k = FLOORS.keys().next().value;
    c = FLOORS.get(k);
    FLOORS.delete(k);
  }
  c ??= document.createElement('canvas');
  const s = 1.6,
    g = fresh(c, Math.ceil(q.w * s), Math.ceil(q.h * s)),
    rr = seeded(q.id * 131 + 17);
  g.scale(s, s);
  if (q.b.f && HOMELOOK[q.b.f] && ['hq', 'smith'].includes(q.b.k))
    floorLook(g, { x: 0, y: 0, w: q.w, h: q.h, rug: q.rug }, q.b.f, rr);
  else
    floorOf(
      g,
      { x: 0, y: 0, w: q.w, h: q.h, v: q.b.v },
      q.b.st === 'glass' ? '#7a5a3e' : q.b.st === 'works' ? '#5a5048' : '#67513f',
      rr
    );
  patina(c, { e: 0.55, n: 0.5, d: 1, s: s * 0.8, t: 'soil', solid: 1, ox: (q.id * 31) % 256 });
  g.setTransform(s, 0, 0, s, 0, 0);
  g.globalCompositeOperation = 'source-over';
  if (q.b.f) {
    g.globalAlpha = 0.4;
    stampEmblem(g, holdOf(q.b.f), q.w / 2, q.h / 2, 90, 1);
    g.globalAlpha = 1;
  }
  g.fillStyle = '#0a070a40';
  for (const o of q.keep) if (o.pr) g.fillRect(o.x - q.x - 4, o.y - q.y - 4, o.w + 12, o.h + 12);
  if (q.fd) {
    const f = q.fd;
    g.clearRect(f.x - q.x, f.y - q.y, f.w, f.h);
    g.strokeStyle = '#2a1d13';
    g.lineWidth = 3;
    g.strokeRect(f.x - q.x - 1.5, f.y - q.y - 1.5, f.w + 3, f.h + 3);
  }
  FLOORS.set(q.id, c);
  return c;
}
const path4 = P => {
  X.beginPath();
  P.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
  X.closePath();
};
function drawFloor(q) {
  if (q.fd) {
    const f = q.fd;
    upright();
    X.save();
    path4([iso(f.x, f.y), iso(f.x + f.w, f.y), iso(f.x + f.w, f.y + f.h), iso(f.x, f.y + f.h)]);
    X.clip();
    X.fillStyle = '#0d0a0a';
    X.fill();
    flightPic(f, -STOREY, [0.62, 0.6, 0.58]);
    X.restore();
  }
  flat();
  X.drawImage(floorPic(q), q.x, q.y, q.w, q.h);
}
const TREADS = 12;
function flightPic(f, base, L) {
  const s = f.h / TREADS;
  // the picture stops just short of the ceiling, or the top of the flight would hide the walls it stands against
  const top = STOREY - 8;
  prism(f.x, f.r.y + 13, f.w, STAIR.land + 4, base, base + top, '#5d4531', L);
  for (let i = 0; i < TREADS; i++) {
    const y = f.y + i * s,
      z = clamp(flightZ(f, y + s * 0.4), 4, top);
    prism(f.x, y, f.w, s + 0.3, base, base + z, i & 1 ? '#7a5a3c' : '#735438', L);
  }
}
// spindles and a handrail, between two points that may be at different heights
function railing(x0, y0, z0, x1, y1, z1, L) {
  const n = Math.max(2, Math.round((Math.abs(x1 - x0) + Math.abs(y1 - y0)) / 6)),
    at = (t, z) => iso(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + z),
    line = (a, b, w, c, k) => {
      X.strokeStyle = tint(c, L, k);
      X.lineWidth = w;
      X.beginPath();
      X.moveTo(a[0], a[1]);
      X.lineTo(b[0], b[1]);
      X.stroke();
    };
  X.lineCap = 'butt';
  for (let i = 0; i <= n; i++) line(at(i / n, 0), at(i / n, 23), 1.7, '#4a3524', 0.95);
  X.lineCap = 'round';
  line(at(0, 24), at(1, 24), 4, '#3b281a', 0.8);
  line(at(0, 25), at(1, 25), 1.5, '#9a7347', 1.15);
}
const lampAt = (x, y) => lit(x, y).map(v => v * 1.15 + 0.05);
function queueStairs(r, Q) {
  const f = r.fu,
    d = r.fd,
    side = q => (q.east ? q.x - 2 : q.x + q.w + 2),
    N = 4;
  if (f) {
    const ox = f.x + f.w / 2,
      oy = f.y + f.h / 2;
    Q.push([
      flightBox(r).key,
      7,
      () => still('fl' + r.id, ox, oy, 110, 150, 90, () => flightPic(f, 0, lit(ox, oy))),
      { x: f.x, y: f.r.y + STAIR.wall, w: f.w, h: f.y + f.h - f.r.y - STAIR.wall, z: STOREY, ib: r.b }
    ]);
    for (let i = 0; i < N; i++) {
      const y = f.y + (f.h * i) / N,
        y2 = y + f.h / N,
        x = side(f);
      Q.push([
        Math.max(x + y + 11, flightBox(r).key + 0.01),
        7,
        () => railing(x, y, flightZ(f, y), x, y2, flightZ(f, y2), lampAt(x, y + 20)),
        { x: x - 2, y, w: 4, h: y2 - y, z: 80, ib: r.b }
      ]);
    }
  }
  if (d) {
    const x = side(d),
      y1 = d.y + d.h + 2;
    for (let i = 0; i < N; i++) {
      const y = d.y + (d.h * i) / N,
        y2 = y + d.h / N + (i === N - 1 ? 2 : 0);
      Q.push([
        x + y + 11,
        7,
        () => railing(x, y, 0, x, y2, 0, lampAt(x, y + 20)),
        { x: x - 2, y, w: 4, h: y2 - y, z: 80, ib: r.b }
      ]);
    }
    Q.push([
      d.x + d.w / 2 + y1 + 2,
      7,
      () => railing(d.x, y1, 0, d.x + d.w, y1, 0, lampAt(d.x + 17, y1 + 14)),
      { x: d.x, y: y1 - 2, w: d.w, h: 4, z: 30, ib: r.b }
    ]);
  }
}
drawExtras.after(Q => {
  if (G.in) return queueStairs(ROOMS[G.in.r], Q);
  for (const h of faders) if (h.rooms?.[0].fu && h !== CUT && throughRoof(h)) queueStairs(h.rooms[0], Q);
});
// someone coming up through the floor shows only as much as has cleared it
function wellClip(e) {
  const f = roomOver(e.x, e.y)?.fd;
  if (!f) return;
  const a = iso(f.x - 40, f.y + f.h),
    b = iso(f.x + f.w, f.y + f.h),
    c = iso(f.x + f.w, f.y - 40);
  path4([a, b, c, [c[0], c[1] - 300], [a[0], a[1] - 300]]);
  X.clip();
}

/* ---------- walking from one floor to the next ---------- */
function shiftFloor(to, up) {
  const from = nextRoom(to, !up),
    a = originOf(from),
    b = originOf(to),
    dx = b.x - a.x,
    dy = b.y - a.y,
    move = o => {
      if (!o) return;
      o.x += dx;
      o.y += dy;
    };
  const near = ents.filter(
    e => !e.fix && e.gh === undefined && e.co === undefined && e.hp > 0 && roomOver(e.x, e.y) === from
  );
  const street = from.fl ? [] : ents.filter(e => e.room === undefined && e.gh === undefined && e.co === undefined);
  G.in = to.fl ? { r: to.id, gate: { x: to.b.rooms[0].up.x, y: to.b.rooms[0].up.y } } : null;
  for (const o of [G, CAMT, CZL, cross, ...trail]) move(o);
  camx += dx;
  camy += dy;
  target = null;
  crumbs = [];
  stockRoom(to);
  let n = 0;
  for (const e of new Set([...near, ...street])) {
    if (e.fix || e.climb || !(e.hp > 0)) continue;
    const d = hyp(e.x + dx - G.x, e.y + dy - G.y);
    if (e.crew ? e.crew.order !== 'wait' && d < 420 : e.tgt === P0 && e.see && d < 240 && n++ < 4)
      sendAfter(e, from, to, up);
  }
}
function floorTick() {
  if (G.dead || SCH_HALL()) return;
  const r = roomNow();
  if (!r) return;
  if (r.fu && onFlight(r.fu, G.x, G.y)) {
    const up = nextRoom(r, 1);
    stockRoom(up);
    if (G.y < r.fu.y + 13) return shiftFloor(up, 1);
  }
  const f = r.fd;
  if (f && G.x > f.x && G.x < f.x + f.w && G.y > f.y + 16 && G.y < f.y + f.h) shiftFloor(nextRoom(r, 0), 0);
}
const SCH_HALL = () => G.in && [HUB, LAB, PIT].includes(ROOMS[G.in.r]);
// people on foot: to the bottom (or top) of the flight, along it, and off the other end
function sendAfter(e, from, to, up) {
  const f = up ? from.fu : from.fd,
    g = up ? to.fd : to.fu,
    mid_ = q => q.x + q.w / 2,
    P = up
      ? [[mid_(f), f.y + f.h + 14], [mid_(f), f.y + 13], 0, [mid_(g), g.y - 17], [to.down.x, to.down.y]]
      : [[from.down.x, from.down.y], [mid_(f), f.y - 17], [mid_(f), f.y + 17], 0, [mid_(g), g.y + g.h + 20]];
  e.climb = {
    P,
    i: 0,
    to,
    dx: originOf(to).x - originOf(from).x,
    dy: originOf(to).y - originOf(from).y,
    v: e.crew ? 185 : 150,
    t: hyp(P[0][0] - e.x, P[0][1] - e.y) / 150 + 0.8
  };
  e.to = e.route = null;
}
function climbStep(e, dt) {
  const c = e.climb,
    p = c.P[c.i];
  if (!p) {
    if (c.i < c.P.length) {
      e.x += c.dx;
      e.y += c.dy;
      e.room = c.to.fl ? c.to.id : undefined;
      c.i++;
      return;
    }
    e.climb = null;
    if (e.come) {
      // on the way down to start work, not after anybody
      e.come = 0;
      e.back = 1;
      return;
    }
    if (!e.crew) {
      e.home = { x: e.x, y: e.y };
      if (roomOver(e.x, e.y) === roomNow()) Object.assign(e, { tgt: P0, mem: 5, lx: G.x, ly: G.y, look: 0 });
    }
    const at = roomOver(e.x, e.y),
      me = roomNow();
    if (at && me && at !== me && at.b === me.b && (e.crew || rnd() < 0.7))
      sendAfter(e, at, nextRoom(at, me.fl > at.fl), me.fl > at.fl);
    else if (at?.fl && !me && (e.crew || rnd() < 0.7)) sendAfter(e, at, nextRoom(at, 0), 0);
    return;
  }
  const dx = p[0] - e.x,
    dy = p[1] - e.y,
    d = hyp(dx, dy),
    s = c.v * dt;
  if (d <= Math.max(2, s)) {
    e.x = p[0];
    e.y = p[1];
    c.i++;
    if (c.i < 3 && !e.come) foley('wood', 0.5);
  } else {
    e.x += (dx / d) * s;
    e.y += (dy / d) * s;
    if (!c.i) {
      collide(e, e.r);
      if ((c.t -= dt) < 0) [e.x, e.y] = p; // held up by furniture on a floor you can no longer see
    }
  }
  const a = Math.atan2(dy, dx);
  e.ang += Math.atan2(Math.sin(a - e.ang), Math.cos(a - e.ang)) * Math.min(1, dt * 12);
  e.go = Math.min(1.7, c.v / 110);
  e.step = (e.step || 0) + s;
  if (e.cd > 0) e.cd -= dt;
  if (e.hurt > 0) e.hurt -= dt;
}
{
  const t0 = think;
  think = (e, dt) => (e.climb && e.co === undefined && e.gh === undefined ? climbStep(e, dt) : t0(e, dt));
  stepWorld.after(floorTick);
}
// who is up there: settled as you start to climb, before you can see the floor
function stockRoom(to) {
  if (!to.fl || STOCKED.r === to.id) return;
  STOCKED.r = to.id;
  const want = G.tasks.find(t => t.t === 'find' && !t.ok && t.watch && t.spot.room === to.id);
  if (want) {
    want.watch = 0;
    G.rooms[to.id] = -9;
  }
  if (ents.some(e => e.room === to.id && !e.climb && !e.crew && e.co === undefined)) return;
  const spot = () => {
      for (let i = 0; i < 20; i++) {
        const x = to.x + R(50, to.w - 50),
          y = to.y + R(70, to.h - 40);
        if (hyp(x - to.down.x, y - to.down.y) > 90 && freeAt(x, y, 13) && !onStair(x, y, 14)) return [x, y];
      }
      return [to.x + to.w / 2, to.y + to.h - 50];
    },
    add = e => {
      e.guard = 1;
      e.room = to.id;
      e.home = { x: e.x, y: e.y };
      ents.push(e);
    };
  if (to.b.f) {
    const f = holdOf(to.b.f);
    if (!fallen(to.b.f) && (!hostile(f) || G.rooms[to.id] !== G.day))
      for (let i = 0; i < 2; i++) add(mkMan(f, ...spot()));
  } else if (!(G.day - G.rooms[to.id] < 2) && (want || rnd() < 0.46)) {
    const F = FK.filter(hostile);
    if (F.length && rnd() < 0.5) for (let i = 0, f_ = pick(F), n = RI(1, 2); i < n; i++) add(mkMan(f_, ...spot()));
    else for (let i = 0; i < 2; i++) add(mkBeast(G.day > 3 && rnd() < 0.3 ? 'fitter' : 'lark', ...spot()));
  }
  G.rooms[to.id] = G.day;
}
const STOCKED = { r: -1 };
// the floor above is painted while you cross the one below, so the first step up is never a stumble
let aheadT = 0;
stepWorld.after(dt => {
  if ((aheadT -= dt) > 0) return;
  aheadT = 0.12;
  const r = roomNow();
  if (!r) return;
  for (const q of [r.fu && nextRoom(r, 1), r.fd && r.fl > 1 && nextRoom(r, 0)])
    if (q) {
      if (!FLOORS.has(q.id)) return floorPic(q);
      const stale = o => o.wz_ !== M0[0] || tick - o.wt_ > 25,
        wall = q.segs.find(o => o.z && !o.wz_);
      if (wall) {
        wall.wz_ = 1;
        const { w, h, z } = wall;
        if (wall.ey) facade(wall.k, wall.v, w, z, 0, wall.base, wall.col, wall);
        if (wall.ex) facade(wall.k, wall.v, h, z, 1, wall.base, wall.col, wall);
        return;
      }
      if (!AHEAD.length) AHEAD.push(...q.segs.filter(o => !o.z && stale(o)));
    }
});
stepWorld.after(() => {
  if (!G.in && STOCKED.r >= 0 && !roomNow()) STOCKED.r = -1;
});
startWorld.after(() => {
  STOCKED.r = -1;
  CZL.x = 1e9;
  FLOORS.clear();
});
