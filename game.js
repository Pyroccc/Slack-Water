// Slack Water: world, simulation, drawing. The panels live in ui.js.
const OX = 0,
  CW = 420,
  CH = 430,
  COLS = 28,
  OLDC = 22,
  ROWS = 36,
  ST = 100;
const W = OX + COLS * CW + ST,
  H = ROWS * CH + ST;
const rnd = Math.random,
  R = (a, b) => a + rnd() * (b - a),
  RI = (a, b) => Math.floor(R(a, b + 1)),
  pick = a => a[Math.floor(rnd() * a.length)];
const sameId = (a, b) => String(a) === String(b); // ids come back from the page as text
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  hyp = (x, y) => Math.sqrt(x * x + y * y);
let sd = 1823;
const srnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
  SR = (a, b) => a + srnd() * (b - a);
const node = (c, r) => ({ x: OX + c * CW + 50, y: r * CH + 50 });

/* ---------- static world (always the same city) ---------- */
const solids = [],
  shelters = [],
  chests = [],
  blocks = [],
  BLD = [],
  ROOMS = [],
  SHELVES = [];
const PX0 = OX + OLDC * CW + ST + 4000,
  PGAP = 2000; // upper floors are real rooms, kept well away from the streets
function shell(x, y, w, h, doors, col, D = 62) {
  const t = 13,
    add = (a, b, c, d) => solids.push({ x: a, y: b, w: c, h: d, t: 'wall', col });
  const hor = (yy, open) =>
    open ? (add(x, yy, (w - D) / 2, t), add(x + (w + D) / 2, yy, (w - D) / 2, t)) : add(x, yy, w, t);
  const ver = (xx, open) =>
    open ? (add(xx, y, t, (h - D) / 2), add(xx, y + (h + D) / 2, t, (h - D) / 2)) : add(xx, y, t, h);
  hor(y, doors.includes('n'));
  hor(y + h - t, doors.includes('s'));
  ver(x, doors.includes('w'));
  ver(x + w - t, doors.includes('e'));
  shelters.push({ x, y, w, h });
}
// a building you can walk into: ground floor on the street, one or two more above it, joined by stairs
const opaque0 = s => s.t === 'wall' || s.t === 'bld' || s.t === 'mill';
const inRoom = (L, x, y, w, h, m = 6) =>
  !L.some(s => x < s.x + s.w + m && x + w > s.x - m && y < s.y + s.h + m && y + h > s.y - m);
function furnish(R_, n, kind) {
  // shelves and furniture along the two walls you can see
  const { x, y, w, h } = R_,
    t = 13,
    L = R_.keep;
  const put = (px, py, pw, ph, pr, z) => {
    if (!inRoom(L, px, py, pw, ph)) return 0;
    const s = { x: Math.round(px), y: Math.round(py), w: pw, h: ph, t: 'low', pr, z };
    solids.push(s);
    L.push(s);
    if (pr === 'shelf') {
      s.sid = SHELVES.length;
      SHELVES.push({ id: s.sid, x: s.x + pw / 2, y: s.y + ph / 2, s, room: R_.id });
    }
    return s;
  };
  for (let i = 0, k = 0; i < 26 && k < n; i++) {
    const v = srnd() < 0.5,
      pr = 'shelf';
    if (
      v ? put(x + t + 2, y + SR(t + 8, h - 74), 15, 46, pr, 42) : put(x + SR(t + 8, w - 74), y + t + 2, 46, 15, pr, 42)
    )
      k++;
  }
  for (const [pr, pw, ph, z] of kind)
    for (let i = 0; i < 8; i++) if (put(x + SR(t + 18, w - pw - 30), y + SR(t + 18, h - ph - 30), pw, ph, pr, z)) break;
}
// Stairs are ground you walk on. A flight stands in a back corner: the foot to the south, then the run, then a landing
// against the north wall. The floor above has the same footprint, so the hole it needs is in the same place.
const STAIR = { w: 34, run: 72, land: 34, rise: 52, wall: 17 };
function stairwell(r, east, up) {
  const { w, run, land, wall } = STAIR,
    x = east ? r.x + r.w - wall - w : r.x + wall,
    y = r.y + wall + land,
    inner = east ? x - 4 : x + w,
    rail = (rx, ry, rw, rh) => solids.push({ x: rx, y: ry, w: rw, h: rh, t: 'low', pr: 'strail', z: 26 }),
    f = { x, y, w, h: run, east, r };
  if (up) {
    rail(inner, r.y + wall, 4, land + run);
    rail(x, r.y + wall, w, land - 14); // the cupboard under the landing
    r.keep.push({ stair: 1, x: x - 8, y: r.y, w: w + 16, h: wall + land + run + 46 });
    r.fu = f;
    r.up = { x: x + w / 2, y: y + run + 15 };
  } else {
    rail(inner, y + 2, 4, run);
    rail(x, y + run, w, 4);
    r.keep.push({ stair: 1, x: x - 8, y: r.y, w: w + 16, h: wall + land + run + 10 });
    r.keep.push({ stair: 1, x: east ? x - 44 : x, y: r.y, w: w + 44, h: wall + land + 8 });
    r.fd = f;
    r.down = { x: x + w / 2 + (east ? -34 : 34), y: r.y + wall + land / 2 };
  }
}
function roomOf(x, y, w, h, doors, col, fl, b, dw) {
  shell(x, y, w, h, doors, col, dw);
  const r = { id: ROOMS.length, x, y, w, h, fl, b, segs: [], keep: [], up: null, down: null };
  ROOMS.push(r);
  const D = 40; // keep doorways clear
  if (doors.includes('n')) r.keep.push({ x: x + w / 2 - 32, y, w: 64, h: D });
  if (doors.includes('s')) r.keep.push({ x: x + w / 2 - 32, y: y + h - D, w: 64, h: D });
  if (doors.includes('w')) r.keep.push({ x, y: y + h / 2 - 32, w: D, h: 64 });
  if (doors.includes('e')) r.keep.push({ x: x + w - D, y: y + h / 2 - 32, w: D, h: 64 });
  return r;
}
const cid = () => chests.reduce((a, c) => Math.max(a, c.id), -1) + 1,
  bid = () => BLD.reduce((a, b) => Math.max(a, b.id), -1) + 1; // numbering never runs back over itself, so saves still fit
const FURNS = {
  home: [
    ['table', 44, 26, 17],
    ['bed', 30, 56, 13]
  ],
  work: [
    ['bench', 66, 24, 19],
    ['drum', 20, 20, 24]
  ],
  shop: [
    ['bench', 70, 20, 21],
    ['table', 40, 26, 17]
  ],
  hq: [
    ['table', 50, 30, 17],
    ['bed', 30, 56, 13],
    ['lock', 40, 16, 38]
  ],
  study: [
    ['bench', 66, 24, 19],
    ['table', 44, 26, 17]
  ]
};
function building(x, y, w, h, doors, col, o = {}) {
  x = Math.round(x);
  y = Math.round(y);
  w = Math.round(w);
  h = Math.round(h);
  const q = srnd(),
    floors = o.floors || (q < 0.6 ? 1 : q < 0.88 ? 2 : 3),
    b = {
      id: bid(),
      x,
      y,
      w,
      h,
      doors,
      col,
      floors,
      st: o.st || 'brick',
      f: o.f,
      k: o.k || 'home',
      v: Math.floor(srnd() * 5),
      rooms: []
    };
  BLD.push(b);
  const first = solids.length,
    side = doors.includes('w') ? 1 : 0; // never across a door
  for (let i = 0; i < floors; i++) {
    const n = ROOMS.length,
      px = i ? PX0 + (n % 24) * PGAP : x,
      py = i ? 1000 + Math.floor(n / 24) * PGAP : y,
      rw = w,
      rh = h,
      r = roomOf(px, py, rw, rh, i ? '' : doors, col, i, b, o.dw);
    b.rooms.push(r);
    if (i) stairwell(r, (i - 1 + side) % 2, false);
    if (i < floors - 1) stairwell(r, (i + side) % 2, true);
    if (o.fit) o.fit(r, i);
    furnish(
      r,
      o.sh ? o.sh[i] : (o.shelves ?? 1 + Math.floor(srnd() * 3) + (i ? 1 : 0)),
      o.kit ? o.kit[i] : FURNS[b.k] || FURNS.home
    );
    if (i && !o.f && srnd() < 0.75) {
      for (let t = 0; t < 14; t++) {
        const cx = px + SR(50, w - 50),
          cy = py + SR(70, h - 40);
        if (inRoom(r.keep, cx - 15, cy - 12, 30, 24, 14)) {
          chests.push({ x: Math.round(cx), y: Math.round(cy), id: cid(), room: r.id });
          r.keep.push({ x: cx - 16, y: cy - 12, w: 32, h: 24 });
          break;
        }
      }
    }
  }
  for (let i = first; i < solids.length; i++) if (solids[i].t === 'wall') solids[i].b = b;
  return b;
}
const SPECIAL = PLAN,
  BK = {},
  ANNEX = {},
  HQ = {},
  HOUSE = {},
  DEN = {},
  APPR = { x: 0, y: 0, w: 0, h: 0 };
const hqFit = hqLayout; // decor.js
function landmark(k, x, y, w, h, chest, tree, car, b) {
  const M = (a, e, p, q, sty, s = 0.5) => solids.push({ x: x + a, y: y + e, w: p, h: q, t: 'mill', s, sty }),
    P = (a, e, p, q, pr, z, o) => solids.push({ x: x + a, y: y + e, w: p, h: q, t: 'low', pr, z, ...o }),
    T = (...L) => {
      for (const [a, e] of L) tree(x + a, y + e);
    },
    seat = (a, e) => P(a, e, 46, 14, 'seat', 13),
    water = (a, e, p, q) => solids.push({ x: x + a, y: y + e, w: p, h: q, t: 'water' }),
    grave = (a, e) => solids.push({ x: x + a, y: y + e, w: 24, h: 10, t: 'low', g: 1 });
  ({
    sam() {
      P(145, 140, 32, 32, 'sam', 96);
      T([30, 30], [270, 30], [30, 270], [270, 270]);
      seat(70, 90);
      seat(200, 90);
      seat(70, 230);
      seat(200, 230);
      chest(x + 160, y + h - 36);
    },
    library() {
      M(30, 14, 260, 180, 'stone', 0.2);
      P(44, 195, 232, 16, 'front', 96, { v: 'loggia', tx: 'LIBRARY' });
      T([24, 262], [276, 262]);
      seat(130, 262);
      chest(x + 60, y + h - 34);
    },
    theatre() {
      M(14, 10, 292, 190, undefined, 0.3);
      P(70, 201, 180, 24, 'front', 100, { v: 'marquee', tx: 'PROCTORS' });
      car(x + 40, y + 268);
      chest(x + 250, y + h - 40);
    },
    court() {
      M(30, 14, 260, 170, 'stone', 0.6);
      P(60, 185, 200, 26, 'front', 104, { v: 'columns', tx: 'COURT' });
      T([30, 262], [274, 262]);
      chest(x + 160, y + h - 36);
    },
    sage() {
      M(10, 8, 300, 84, undefined, 0.2);
      M(10, 92, 84, 190, undefined, 0.7);
      P(196, 176, 28, 28, 'willard', 84);
      T([130, 120], [270, 120], [130, 270], [270, 270]);
      seat(180, 240);
      chest(x + 250, y + 210);
    },
    wash() {
      P(144, 146, 38, 38, 'fount', 34);
      T([24, 24], [90, 40], [214, 40], [276, 24], [24, 150], [276, 150], [24, 276], [90, 260], [214, 260], [276, 276]);
      seat(130, 90);
      seat(130, 232);
      chest(x + 230, y + 160);
    },
    falls() {
      water(0, 90, 150, 150);
      water(190, 90, 130, 150);
      P(150, 84, 40, 162, 'fall', 74);
      T([30, 30], [250, 40], [40, 270], [230, 276]);
      chest(x + 100, y + h - 40);
    },
    burden() {
      water(40, 60, 240, 210);
      T([10, 14], [150, 10], [290, 20], [8, 150], [296, 170], [20, 294], [150, 300], [280, 296]);
      chest(x + 60, y + h - 26);
    },
    samgrave() {
      P(140, 130, 54, 34, 'samrock', 44);
      for (const [a, e] of [
        [30, 50],
        [100, 50],
        [220, 50],
        [30, 240],
        [100, 240],
        [220, 240],
        [270, 140]
      ])
        grave(a, e);
      T([40, 140], [260, 280]);
      chest(x + 90, y + 170);
    },
    willard() {
      M(18, 14, 284, 104, 'stone', 0.4);
      M(130, 118, 60, 46, 'spire', 0.4);
      T([40, 190], [260, 190], [40, 280], [260, 280]);
      seat(90, 230);
      seat(190, 230);
      chest(x + 160, y + h - 40);
    },
    cluett() {
      M(0, 0, w, 120, undefined, 0.8);
      building(x + 28, y + 130, 262, 196, 'nw', '#8c4a3e', { st: 'works', k: 'work', floors: 3 });
    },
    melville() {
      building(x + 58, y + 34, 226, 226, 'se', '#8a7a5a', { st: 'brick', k: 'home', floors: 2 });
      P(26, 270, 44, 30, 'anchor', 34);
      T([20, 30], [290, 280]);
      chest(x + 34, y + 140);
    },
    arsenal() {
      M(10, 8, 300, 96, undefined, 0.6);
      building(x + 14, y + 114, 206, 206, 'es', '#6f6a5c', { st: 'works', k: 'work' });
      for (const e of [130, 190, 250]) P(236, e, 60, 26, 'cannon', 28);
      chest(x + 190, y + h - 44);
    },
    flight() {
      water(120, 0, 84, h);
      P(112, 60, 100, 16, 'lockg', 34);
      P(112, 240, 100, 16, 'lockg', 34);
      T([30, 40], [270, 60], [30, 280], [270, 270]);
      chest(x + 60, y + 160);
    },
    peebles() {
      water(0, 0, w, 70);
      water(250, 70, 70, 200);
      M(20, 110, 110, 90, 'stone', 0.9);
      T([150, 90], [200, 120], [160, 230], [40, 240], [100, 280], [220, 290], [180, 180]);
      chest(x + 160, y + 150);
    }
  })[k]();
}
for (const f of FK) {
  const [c, r] = FACTIONS[f].base;
  SPECIAL[c + ',' + r] = 'base:' + f;
  for (const [d, i, j] of [
    ['E', 1, 0],
    ['S', 0, 1],
    ['Y', 1, 1]
  ])
    SPECIAL[c + i + ',' + (r + j)] = 'annex:' + f + ':' + d;
}
function mkBlock(c, r) {
  if (!landAt(c, r)) return;
  const x = OX + c * CW + ST,
    y = r * CH + ST,
    w = CW - ST,
    h = CH - ST;
  let k = SPECIAL[c + ',' + r];
  sd = 7001 + ((c * 7919 + r * 104729) % 2000003);
  srnd();
  srnd(); // each block has its own seed, so changing one leaves the rest alone
  if (!k) k = planAt(c, r);
  const b = { c, r, x, y, w, h, k, dec: [], silt: siltId(c, r) };
  blocks.push(b);
  BK[c + ',' + r] = b;
  const chest = (cx, cy, extra) => chests.push({ x: cx, y: cy, id: cid(), ...extra }),
    tree = (tx, ty) => solids.push({ x: tx, y: ty, w: 16, h: 16, t: 'tree', s: srnd() }),
    car = (cx, cy) => solids.push({ x: cx, y: cy, w: 58, h: 28, t: 'low', car: srnd() }),
    P_ = (a, e, p, q, pr, z) => solids.push({ x: x + a, y: y + e, w: p, h: q, t: 'low', pr, z });
  if (k.startsWith('base')) {
    b.f = k.slice(5);
    b.ew = HALLX;
    b.eh = HALLY;
    {
      const n0 = solids.length;
      shell(x + 6, y + 6, w - 12 + b.ew, h - 12 + b.eh, HALLDOOR, FACTIONS[b.f].col, 92);
      for (const q of solids.slice(n0)) if ((q.x < x + 7 && q.w < 14) || (q.y < y + 7 && q.h < 14)) q.hin = b.f;
    }
    for (const [pr, px, py, pw, ph, z] of HALL(b.f))
      solids.push({ x: x + px, y: y + py, w: pw, h: ph, t: 'low', pr, z, f: b.f, col: FACTIONS[b.f].col });
    const plate = { coll: 0, calm: 1, meri: 2 }[b.f];
    if (plate !== undefined) chest(x + HALLAT.plate[0], y + HALLAT.plate[1], { plate, own: b.f });
  } else if (k.startsWith('annex')) {
    const [, f, d] = k.split(':'),
      col = FACTIONS[f].col,
      T = 12;
    b.an = f;
    b.ad = d;
    (ANNEX[f] ??= {})[d] = b;
    const wl = (a, e, p, q) => solids.push({ x: a, y: e, w: p, h: q, t: 'wall', col, fw: f });
    if (d !== 'S') wl(x + w - T, y, T, h);
    if (d === 'E') wl(x, y, w - T, T);
    if (d !== 'E') d === 'S' ? wl(x - 10, y + h - T, w + 10, T) : wl(x, y + h - T, w - T, T);
    if (d === 'S') wl(x - 22, y, T, h); // the outer wall; streets run through as gates
    if (d === 'E')
      HOUSE[f] = building(x + 34, y + 40, 226, 214, 'sw', col, {
        floors: 2,
        st: f === 'coll' ? 'shack' : 'hq',
        f,
        k: 'none',
        shelves: 0,
        kit: [[], []]
      });
    if (d === 'S')
      HQ[f] = building(x - 9, y - 28, 328, 345, 'n', col, {
        floors: 3,
        st: f === 'surv' ? 'glass' : f === 'coll' ? 'shack' : f === 'whel' || f === 'meri' ? 'works' : 'hq',
        f,
        k: 'hq',
        sh: [2, 1, 2],
        kit: [[], [], []],
        dw: 92,
        fit: hqFit
      });
    if (d === 'Y') {
      const P = (px, py, pw, ph, pr, z) => solids.push({ x: x + px, y: y + py, w: pw, h: ph, t: 'low', pr, z, col });
      P(196, 30, 74, 58, 'tent', 44);
      P(196, 206, 74, 58, 'tent', 44);
      P(236, 118, 40, 40, 'tower', 120);
      if (f === 'calm')
        for (let i = 0; i < 6; i++)
          solids.push({ x: x + 34 + (i % 3) * 46, y: y + 190 + Math.floor(i / 3) * 50, w: 24, h: 10, t: 'low', g: 1 });
      else if (f === 'coll') {
        P(28, 112, 126, 10, 'line', 58);
        P(40, 156, 126, 10, 'line', 58);
        P(34, 206, 34, 34, 'vat', 28);
        P(84, 212, 34, 34, 'vat', 28);
        P(36, 262, 66, 24, 'bench', 19);
      } else {
        car(x + 40, y + 200);
        if (['cord', 'meri', 'whel'].includes(f)) car(x + 40, y + 250);
        else P(36, 244, 66, 24, 'bench', 19);
      }
      P(36, 40, 46, 30, 'pile', 26);
      P(110, 40, 20, 20, 'drum', 24);
      P(136, 40, 20, 20, 'drum', 24);
    }
  } else if (k.startsWith('den')) {
    const [, f, d] = k.split(':'),
      col = FACTIONS[f].col,
      T = 12,
      wl = (a, e, p, q) => solids.push({ x: a, y: e, w: p, h: q, t: 'wall', col, fw: f }),
      P = (px, py, pw, ph, pr, z) => solids.push({ x: x + px, y: y + py, w: pw, h: ph, t: 'low', pr, z, col, f });
    b.dn = b.an = f;
    b.dd = +d;
    wl(x, y, w, T);
    if (d === '0') {
      wl(x, y + T, T, h - T);
      wl(x + T, y + h - T, w - T, T);
      DEN[f] = b;
      building(x + 34, y + 36, 244, 226, 'es', col, {
        floors: 2,
        st: f === 'under' ? 'brick' : 'works',
        f,
        k: 'hq',
        shelves: 3
      });
      chest(x + 36, y + h - 40);
      P(290, 40, 22, 22, f === 'under' ? 'candle' : 'totem', f === 'under' ? 20 : 74);
      P(286, 250, 22, 22, f === 'under' ? 'candle' : 'totem', f === 'under' ? 20 : 74);
    } else {
      wl(x + w - T, y + T, T, h - T);
      wl(x, y + h - T, w - T, T);
      P(200, 40, 74, 58, 'tent', 44);
      P(200, 220, 74, 58, 'tent', 44);
      P(110, 130, 60, 60, f === 'under' ? 'well' : 'hoard', f === 'under' ? 26 : 40);
      P(40, 40, 22, 22, f === 'under' ? 'candle' : 'totem', f === 'under' ? 20 : 74);
      P(50, 250, 46, 30, 'pile', 26);
      chest(x + w - 44, y + 140);
      chest(x + 60, y + 130);
    }
  } else if (k.startsWith('lm:')) {
    b.lm = k.slice(3);
    landmark(b.lm, x, y, w, h, chest, tree, car, b);
  } else if (k === 'row') {
    let xx = x;
    const n = 4,
      bw = w / n;
    for (let i = 0; i < n; i++, xx += bw)
      if (srnd() > 0.12) solids.push({ x: xx + 1, y, w: bw - 2, h: SR(120, 145), t: 'bld', s: srnd() });
    xx = x;
    for (let i = 0; i < n; i++, xx += bw)
      if (srnd() > 0.2) {
        const hh = SR(105, 130);
        solids.push({ x: xx + 1, y: y + h - hh, w: bw - 2, h: hh, t: 'bld', s: srnd() });
      }
    if (srnd() > 0.3) chest(x + SR(40, w - 40), y + h / 2 + 10);
  } else if (k === 'tene') {
    const v = srnd() < 0.5,
      d = srnd() < 0.5 ? 'sw' : 'es';
    if (v) {
      building(x + 8, y + 14, 194, 244, d, '#8a5a48');
      solids.push({ x: x + 206, y: y + 8, w: 104, h: 120, t: 'bld', s: srnd() });
      tree(x + 250, y + 240);
      chest(x + 70, y + h - 44);
    } else {
      building(x + w - 208, y + 76, 200, 240, d, '#8a5a48');
      solids.push({ x: x + 8, y: y + 8, w: 100, h: 130, t: 'bld', s: srnd() });
      tree(x + 40, y + 250);
      car(x + 180, y + 40);
      if (srnd() < 0.5) chest(x + 90, y + h - 60);
    }
  } else if (k === 'store') {
    building(x + 8, y + 100, 222, 222, 'se', '#7a4a3c', { st: 'store', k: 'shop', shelves: 4 });
    for (let i = 0; i < 3; i++)
      if (srnd() > 0.2) solids.push({ x: x + 1 + i * 76, y, w: 74, h: SR(76, 88), t: 'bld', s: srnd() });
    solids.push({ x: x + 236, y, w: 82, h: 150, t: 'bld', s: srnd() });
    car(x + 240, y + 260);
  } else if (k === 'factory') {
    solids.push({ x, y, w, h: 105, t: 'mill', s: srnd() }, { x, y: y + 105, w: 95, h: h - 105, t: 'mill', s: srnd() });
    building(x + 102, y + 112, w - 102, h - 112, 'nw', '#8c4a3e', { st: 'works', k: 'work' });
  } else if (k === 'shell') {
    building(x + 20, y + 20, w - 40, h - 40, srnd() > 0.5 ? 'ne' : 'sw', '#8c4a3e', {
      st: srnd() < 0.5 ? 'works' : 'brick',
      k: 'work'
    });
    {
      const r = BLD.at(-1).rooms[0];
      for (let t = 0; t < 12; t++) {
        const cx = r.x + SR(50, r.w - 50),
          cy = r.y + SR(80, r.h - 50);
        if (inRoom(r.keep, cx - 15, cy - 12, 30, 24, 14)) {
          chest(Math.round(cx), Math.round(cy));
          break;
        }
      }
    }
  } else if (k === 'creek') {
    solids.push({ x: x - 0, y: y + 90, w, h: 150, t: 'water' });
  } else if (k === 'pond') {
    solids.push({ x: x + 60, y: y + 70, w: w - 120, h: h - 140, t: 'water' });
    for (let i = 0; i < 6; i++) tree(x + 14 + i * 50, y + (i % 2 ? 24 : h - 36));
  } else if (k === 'square') {
    solids.push({ x: x + w / 2 - 14, y: y + h / 2 - 14, w: 28, h: 28, t: 'low', mon: 1 });
    for (const [a, d] of [
      [40, 40],
      [w - 56, 40],
      [40, h - 56],
      [w - 56, h - 56]
    ])
      tree(x + a, y + d);
    for (const [a, d, p, q] of [
      [96, 70, 46, 14],
      [178, 70, 46, 14],
      [96, h - 84, 46, 14],
      [178, h - 84, 46, 14]
    ])
      solids.push({ x: x + a, y: y + d, w: p, h: q, t: 'low', pr: 'seat', z: 13 });
    chest(x + w / 2, y + h - 40);
  } else if (k === 'approach') {
    Object.assign(APPR, { x, y: y + 70, w, h: 170, on: 1 });
    solids.push(
      { x: x + 14, y: y + 62, w: w - 30, h: 11, t: 'low', pr: 'nil', z: 30 },
      { x: x + 14, y: y + 237, w: w - 30, h: 11, t: 'low', pr: 'nil', z: 30 }
    );
    for (const [a, d] of [
      [26, 20],
      [110, 14],
      [196, 22],
      [276, 16],
      [26, h - 50],
      [110, h - 44],
      [276, h - 50]
    ])
      tree(x + a, y + d);
    chest(x + 196, y + h - 40);
  } else if (k === 'hall') {
    solids.push({ x: x + 10, y: y + 8, w: 300, h: 200, t: 'mill', s: 0.5, sty: 'stone' });
    for (const a of [40, 150, 250]) solids.push({ x: x + a, y: y + 262, w: 46, h: 14, t: 'low', pr: 'seat', z: 13 });
    chest(x + w - 50, y + h - 30);
  } else if (k === 'chapel') {
    solids.push(
      { x: x + 90, y: y + 50, w: 130, h: 180, t: 'mill', s: 0.7, sty: 'stone' },
      { x: x + 126, y: y + 230, w: 58, h: 34, t: 'mill', s: 0.7, sty: 'spire' }
    );
    for (let i = 0; i < 6; i++)
      solids.push({ x: x + (i % 2 ? 262 : 24), y: y + 60 + i * 38, w: 24, h: 10, t: 'low', g: 1 });
    chest(x + 40, y + h - 30);
  } else if (k === 'gas') {
    solids.push({ x: x + w / 2 - 80, y: y + 40, w: 160, h: 160, t: 'mill', s: 0.4, rd: 1 });
    chest(x + 50, y + h - 50);
    chest(x + w - 50, y + h - 50);
  } else if (k === 'campus') {
    solids.push({ x: x + 10, y: y + 10, w: w - 20, h: 100, t: 'mill', s: 0.1, sty: 'rpi' });
    if (srnd() < 0.55) building(x + 72, y + 118, 234, 204, 'ws', '#8a5a48', { st: 'rpi', k: 'study', shelves: 3 });
    else for (let i = 0; i < 4; i++) tree(x + 40 + i * 66, y + h - 70 + (i % 2) * 20);
    chest(x + 40, y + h / 2 + 30);
  } else if (k === 'grave') {
    for (let i = 0; i < 12; i++)
      if (srnd() > 0.1)
        solids.push({ x: x + 24 + (i % 4) * 78, y: y + 40 + Math.floor(i / 4) * 100, w: 24, h: 10, t: 'low', g: 1 });
    if (srnd() < 0.4) tree(x + 60 + SR(0, 200), y + 88);
    chest(x + w / 2, y + h - 30);
  } else if (k === 'lot') {
    for (let i = 0; i < 4; i++) car(x + SR(10, w - 80), y + SR(10, h - 50));
    chest(x + SR(30, w - 30), y + SR(30, h - 30));
  } else if (k === 'barn') {
    building(x + 46, y + 32, 236, 230, srnd() < 0.5 ? 'se' : 'es', '#7a2f26', {
      st: 'works',
      k: 'work',
      floors: srnd() < 0.5 ? 2 : 1,
      shelves: 3
    });
    P_(24, 268, 46, 30, 'pile', 26);
    P_(88, 276, 46, 30, 'pile', 26);
    P_(286, 60, 20, 20, 'drum', 24);
    tree(x + 290, y + 280);
    tree(x + 14, y + 20);
    if (srnd() < 0.6) car(x + 170, y + 280);
    chest(x + 20, y + 180);
  } else if (k === 'farm') {
    building(x + 18, y + 24, 212, 232, srnd() < 0.5 ? 'es' : 'se', '#8a7a5a', { st: 'brick', k: 'home' });
    solids.push({ x: x + 238, y: y + 20, w: 74, h: 88, t: 'bld', s: srnd() });
    tree(x + 250, y + 170);
    tree(x + 20, y + 290);
    car(x + 246, y + 262);
    P_(120, 278, 46, 30, 'pile', 26);
    chest(x + 286, y + 150);
  } else if (k === 'orchard') {
    for (let i = 0; i < 20; i++)
      if (srnd() < 0.84) tree(x + 20 + (i % 5) * 66 + SR(0, 9), y + 20 + Math.floor(i / 5) * 84 + SR(0, 9));
    if (srnd() < 0.7) chest(x + 60, y + 66);
  } else if (k === 'field') {
    for (let i = 0; i < 5; i++) {
      const a = 24 + (i % 3) * 104 + SR(0, 30),
        e = 30 + Math.floor(i / 3) * 170 + SR(0, 60);
      if (srnd() < 0.8) P_(Math.round(a), Math.round(e), 46, 30, 'pile', 26);
    }
    tree(x + w - 22, y + 14);
    tree(x + 8, y + h - 24);
    if (srnd() < 0.5) chest(x + w / 2, y + h / 2);
  } else if (k === 'mall') {
    building(x + 6, y + 10, 306, 168, 's', '#6a6458', { st: 'store', k: 'shop', shelves: 6, floors: 1 });
    for (let i = 0; i < 4; i++) if (srnd() < 0.8) car(x + 14 + i * 76, y + 232 + (i % 2) * 40);
    chest(x + 290, y + 214);
    chest(x + 40, y + 306);
  } else if (k === 'mire') {
    solids.push({ x: x + 90, y: y + 100, w: 130, h: 110, t: 'water' });
    for (const [a, e] of [
      [20, 24],
      [270, 40],
      [40, 270],
      [250, 262],
      [150, 20]
    ])
      if (srnd() < 0.8) tree(x + a, y + e);
    chest(x + 280, y + 180);
    if (srnd() < 0.5) P_(30, 150, 46, 30, 'pile', 26);
  } else if (k === 'woods') {
    for (let i = 0; i < 15; i++) {
      const tx = x + 14 + (i % 4) * 76 + SR(0, 46),
        ty = y + 14 + Math.floor(i / 4) * 78 + SR(0, 46);
      tree(Math.min(tx, x + w - 20), Math.min(ty, y + h - 20));
    }
  } else {
    for (let i = 0; i < 7; i++) tree(x + SR(20, w - 40), y + SR(20, h - 40));
  }
}
for (let r = 0; r < ROWS; r++) for (let c = 0; c < OLDC; c++) mkBlock(c, r);
function pickS(a) {
  return a[Math.floor(srnd() * a.length)];
}
for (let r = 0; r < ROWS; r++) {
  // the river, with a gap under every bridge deck
  const x0 = OX + westAt(r) * CW + ST - 4,
    x1 = OX + bankAt(r) * CW - 6,
    y0 = r * CH + (isBridge(r) ? 90 : 0),
    y1 = (r + 1) * CH + (r === ROWS - 1 ? ST : 0) + (isBridge(r + 1) ? 10 : 0);
  solids.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, t: 'water', river: 1 });
  if (isBridge(r))
    for (let i = 0; i < 3; i++)
      solids.push(
        srnd() < 0.5
          ? { x: x0 + 90 + i * 220 + SR(0, 60), y: r * CH + (i % 2 ? 14 : 56), w: 58, h: 28, t: 'low', car: srnd() }
          : { x: x0 + 90 + i * 220 + SR(0, 60), y: r * CH + (i % 2 ? 24 : 62), w: 15, h: 24, t: 'low', cv: 'jersey' }
      );
}
solids.push(
  { x: -60, y: -60, w: 60, h: H + 120, t: 'wall' },
  { x: -50, y: -60, w: W + 100, h: 60, t: 'wall' },
  { x: -50, y: H, w: W + 100, h: 60, t: 'wall' },
  { x: W, y: 0, w: 60, h: H, t: 'wall' }
);
const clutter = (BL, q0) => {
  let q = q0;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647,
    S2 = (a, b) => a + r() * (b - a);
  const cells = {};
  const each = (s, m, f) => {
    for (let c = Math.floor((s.x - m) / CW); c <= Math.floor((s.x + s.w + m) / CW); c++)
      for (let r = Math.floor((s.y - m) / CH); r <= Math.floor((s.y + s.h + m) / CH); r++)
        f((cells[c + ',' + r] ??= []));
  };
  for (const s of solids) if (s.x < W && s.t !== 'water') each(s, 9, L => L.push(s));
  for (const q of ROOMS) if (!q.fl) for (const s of q.keep) each(s, 9, L => L.push(s));
  for (const b of blocks)
    if (b.k === 'factory')
      for (const e of [
        { x: b.x + 95, y: b.y + b.h - 12, w: 40, h: 70 },
        { x: b.x + b.w - 12, y: b.y + 105, w: 70, h: 40 }
      ])
        each(e, 9, L => L.push(e));
  for (const c of chests)
    if (!c.room)
      each({ x: c.x - 24, y: c.y - 24, w: 48, h: 48 }, 9, L => L.push({ x: c.x - 24, y: c.y - 24, w: 48, h: 48 }));
  const WAT = solids.filter(s => s.t === 'water' && s.w < 700),
    put = (x, y, w, h, cv) => {
      if (
        (x < APPR.x + APPR.w + 40 && x + w > APPR.x - 40 && y < APPR.y + APPR.h + 14 && y + h > APPR.y - 14) ||
        WAT.some(s => x < s.x + s.w + 6 && x + w > s.x - 6 && y < s.y + s.h + 6 && y + h > s.y - 6)
      )
        return;
      if (
        (cells[Math.floor((x + w / 2) / CW) + ',' + Math.floor((y + h / 2) / CH)] || []).some(
          s => x < s.x + s.w + 9 && x + w > s.x - 9 && y < s.y + s.h + 9 && y + h > s.y - 9
        )
      )
        return;
      const o = { x: Math.round(x), y: Math.round(y), w, h, t: 'low', cv };
      solids.push(o);
      each(o, 9, L => L.push(o));
    },
    KS = ['bags', 'bags', 'jersey', 'jersey', 'crate', 'bin'];
  for (const b of BL) {
    const X0 = b.x - ST,
      Y0 = b.y - ST;
    if (b.dn) continue;
    if (b.f) {
      for (const d of [-1, 1]) {
        put(b.x + b.w / 2 + d * 74 - 24, b.y - 26, 48, 15, 'bags');
        put(b.x - 26, b.y + b.h / 2 + d * 74 - 24, 15, 48, 'bags');
      }
      put(X0 + 150, Y0 + 14, 58, 15, 'jersey');
      continue;
    }
    if (b.an) continue;
    if (r() < 0.72)
      put(X0 + S2(125, 330), Y0 + (r() < 0.5 ? 12 : 72), r() < 0.5 ? 44 : 58, 15, KS[Math.floor(r() * 6)]);
    if (r() < 0.72)
      put(X0 + (r() < 0.5 ? 12 : 72), Y0 + S2(125, 340), 15, r() < 0.5 ? 44 : 58, KS[Math.floor(r() * 6)]);
    if (b.k === 'creek') continue;
    const n = ['row', 'store', 'tene'].includes(b.k) ? 1 : ['home', 'factory', 'shell'].includes(b.k) ? 0 : 3;
    for (let i = 0; i < n; i++) {
      const v = r() < 0.5;
      put(
        b.x + S2(45, b.w - 90),
        b.k === 'row' ? b.y + b.h / 2 - 8 : b.y + S2(45, b.h - 90),
        v ? 46 : 15,
        v ? 15 : 46,
        KS[Math.floor(r() * 5)]
      );
    }
  }
};
clutter(blocks, 90210);
const BASES = {};
for (const b of blocks) if (b.f) BASES[b.f] ??= b;
const baseOf = f => BASES[f] || DEN[f]; // an outcast camp counts as their base
// who holds a base now. A base keeps its key for good; whoever wiped it out holds it (posts.js)
const holdOf = p => G?.post?.[p]?.h || p,
  atOf = e => e.at ?? e.f, // the base somebody is posted to, which may once have been another faction's
  homeOf = f => (holdOf(f) === f ? f : FK.find(p => holdOf(p) === f) || f), // where to find a faction's people
  stands = f => isOut(f) || FK.some(p => holdOf(p) === f), // still has a base of its own
  hostileAt = p => hostile(holdOf(p));
const mid = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 }),
  campOf = f => {
    const b = baseOf(f);
    return { x: b.x + b.w + 50, y: b.y + b.h + 50 };
  }; // middle of the whole compound
const SHEL = {};
{
  const keep = sd;
  for (const f of FK) {
    // one more block for every base: a bunkhouse where people wait out the rain and the Turn
    const [c0, r0] = FACTIONS[f].base,
      down = !BK[c0 + 2 + ',' + r0],
      b = down ? BK[c0 + ',' + (r0 + 2)] : BK[c0 + 2 + ',' + r0],
      { x, y, w, h } = b,
      T = 12,
      col = FACTIONS[f].col,
      inside = s => {
        const u = s.x + s.w / 2,
          v = s.y + s.h / 2;
        return u > x - 4 && u < x + w + 4 && v > y - 4 && v < y + h + 4;
      },
      gone = new Set(BLD.filter(inside));
    for (let i = solids.length - 1; i >= 0; i--) if (inside(solids[i])) solids.splice(i, 1);
    for (let i = shelters.length - 1; i >= 0; i--) if (inside(shelters[i])) shelters.splice(i, 1);
    for (let i = chests.length - 1; i >= 0; i--) {
      const q = chests[i];
      if (q.room ? gone.has(ROOMS[q.room].b) : inside({ x: q.x, y: q.y, w: 0, h: 0 })) chests.splice(i, 1);
    }
    for (const o of gone) {
      BLD.splice(BLD.indexOf(o), 1);
      o.k = 'none';
      o.dead = 1;
      o.rooms[0].keep = [];
    }
    const E = ANNEX[f][down ? 'S' : 'E'],
      i = solids.findIndex(
        s =>
          s.fw === f &&
          (down
            ? s.w > 100 && s.y === E.y + E.h - T && s.x < E.x + E.w && s.x >= E.x - 30
            : s.h > 100 && s.x === E.x + E.w - T && s.y === E.y)
      );
    solids.splice(i, 1);
    const wl = (a, e, p, q) => solids.push({ x: a, y: e, w: p, h: q, t: 'wall', col, fw: f });
    wl(x + w - T, y, T, h);
    wl(x, y + h - T, w - T, T);
    down ? wl(x, y, T, h - T) : wl(x, y, w - T, T);
    if (down) {
      /* the street above it is the way in */
    }
    b.k = 'annex:' + f + ':H';
    b.an = f;
    b.ad = 'H';
    ANNEX[f].H = b;
    sd = 4001 + ((b.c * 7919 + b.r * 104729) % 2000003);
    srnd();
    srnd();
    const id = Math.max(...BLD.map(q => q.id)) + 1,
      bunks = [
        ['bed', 30, 56, 13],
        ['bed', 30, 56, 13],
        ['bed', 30, 56, 13],
        ['table', 44, 26, 17],
        ['lock', 40, 16, 38]
      ];
    const s = (SHEL[f] = building(x + 44, y + (down ? 62 : 44), 236, 226, down ? 'ne' : 'sw', col, {
      floors: 2,
      st: f === 'coll' ? 'shack' : 'hq',
      f,
      k: 'shel',
      shelves: 1,
      kit: [bunks.filter(q => q[0] !== 'table'), bunks]
    }));
    s.id = id;
    for (const [a, e, p, q, pr, z] of down
      ? [[24, 24, 20, 20, 'drum', 24]]
      : [
          [24, 280, 46, 30, 'pile', 26],
          [288, 24, 20, 20, 'drum', 24]
        ])
      solids.push({ x: x + a, y: y + e, w: p, h: q, t: 'low', pr, z, col });
  }
  sd = keep;
}
const SMITH = {};
{
  const keep = sd;
  for (const f of FK) {
    // and one for the smith: guns and armor on the walls, a forge, and the technician's bench
    const [c0, r0] = FACTIONS[f].base,
      H_ = ANNEX[f].H,
      south = H_.c === c0 || (BK[c0 + 2 + ',' + (r0 + 1)]?.k !== 'annex' && PLAN[c0 + 2 + ',' + (r0 + 1)] === 'chapel'),
      b = BK[south ? c0 + 1 + ',' + (r0 + 2) : c0 + 2 + ',' + (r0 + 1)],
      { x, y, w, h } = b,
      T = 12,
      col = FACTIONS[f].col,
      inside = s => {
        const u = s.x + s.w / 2,
          v = s.y + s.h / 2;
        return u > x - 4 && u < x + w + 4 && v > y - 4 && v < y + h + 4;
      },
      gone = new Set(BLD.filter(inside));
    for (let i = solids.length - 1; i >= 0; i--) if (inside(solids[i])) solids.splice(i, 1);
    for (let i = shelters.length - 1; i >= 0; i--) if (inside(shelters[i])) shelters.splice(i, 1);
    for (let i = chests.length - 1; i >= 0; i--) {
      const q = chests[i];
      if (q.room ? gone.has(ROOMS[q.room].b) : inside({ x: q.x, y: q.y, w: 0, h: 0 })) chests.splice(i, 1);
    }
    for (const o of gone) {
      BLD.splice(BLD.indexOf(o), 1);
      o.k = 'none';
      o.dead = 1;
      o.rooms[0].keep = [];
    }
    const Y = ANNEX[f].Y,
      i = solids.findIndex(
        s =>
          s.fw === f &&
          (south
            ? s.w > 100 && s.y === Y.y + Y.h - T && s.x === Y.x
            : s.h > 100 && s.x === Y.x + Y.w - T && s.y === Y.y)
      );
    solids.splice(i, 1);
    const wl = (a, e, p, q) => solids.push({ x: a, y: e, w: p, h: q, t: 'wall', col, fw: f });
    wl(x + w - T, y, T, h);
    wl(x, y + h - T, w - T, T);
    if (south && H_.c !== c0) wl(x, y, T, h - T);
    b.k = 'annex:' + f + ':M';
    b.an = f;
    b.ad = 'M';
    ANNEX[f].M = b;
    sd = 5003 + ((b.c * 7919 + b.r * 104729) % 2000003);
    srnd();
    srnd();
    const id = Math.max(...BLD.map(q => q.id)) + 1;
    const s = (SMITH[f] = building(x + (south ? 26 : 34), y + 42, 270, 236, south ? 'ne' : 'sw', col, {
      floors: 1,
      st: f === 'surv' ? 'glass' : f === 'coll' ? 'shack' : f === 'whel' || f === 'meri' ? 'works' : 'hq',
      f,
      k: 'smith',
      shelves: 0,
      kit: [[]],
      fit: smithFit
    }));
    s.id = id;
  }
  sd = keep;
}
{
  const keep = sd,
    n = blocks.length;
  for (let r = 0; r < ROWS; r++) for (let c = OLDC; c < COLS; c++) mkBlock(c, r);
  clutter(blocks.slice(n), 60607);
  sd = keep;
  placeSites();
} // the road east to Brunswick, added last so everything older keeps its number
{
  // no two cars on the same spot, and none half inside something else: the later one is moved to the nearest clear stretch
  const near = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y,
    cars = solids.filter(s => s.car !== undefined);
  // everything that stands still, sorted into squares, so a car is only measured against its own neighbourhood
  const SQ = 300,
    cells = new Map(),
    put = (o, m) => {
      for (let i = Math.floor((o.x - m) / SQ); i <= Math.floor((o.x + o.w + m) / SQ); i++)
        for (let j = Math.floor((o.y - m) / SQ); j <= Math.floor((o.y + o.h + m) / SQ); j++) {
          const k = i * 9999 + j,
            L = cells.get(k);
          L ? L.push([o, m]) : cells.set(k, [[o, m]]);
        }
    },
    hits = (c, still0) => {
      for (let i = Math.floor(c.x / SQ); i <= Math.floor((c.x + c.w) / SQ); i++)
        for (let j = Math.floor(c.y / SQ); j <= Math.floor((c.y + c.h) / SQ); j++)
          for (const [o, m] of cells.get(i * 9999 + j) || [])
            if (still0 ? m === 5 && near(c, o, 0) : near(c, o, m)) return true;
      return false;
    };
  for (const s of solids) if (s.car === undefined) put(s, 5);
  for (const h of BLD) if (!h.dead) put(h, 8);
  for (const q of chests) if (!q.room) put({ x: q.x - 12, y: q.y - 12, w: 24, h: 24 }, 6);
  const ok = c => !cars.some(o => o !== c && near(c, o, 14)) && !hits(c);
  for (const c of cars) {
    if (!cars.some(o => o !== c && near(c, o, 12)) && !hits(c, 1)) continue;
    const x = c.x,
      y = c.y;
    let hit = 0;
    for (let r = 16; r <= 300 && !hit; r += 14)
      for (let i = 0; i < 16 && !hit; i++) {
        const a = i * 0.3927;
        c.x = Math.round(x + Math.cos(a) * r);
        c.y = Math.round(y + Math.sin(a) * r);
        if (c.x > 40 && c.y > 40 && c.x < W - 100 && c.y < H - 80 && ok(c)) hit = 1;
      }
    if (!hit) {
      c.x = x;
      c.y = y;
    }
  }
}
const inCamp = (f, x, y, m = 60) => {
  const b = baseOf(f),
    H_ = ANNEX[f]?.H,
    M_ = ANNEX[f]?.M;
  if (M_ && x > M_.x - ST - m && x < M_.x + M_.w + m && y > M_.y - ST - m && y < M_.y + M_.h + m) return true;
  return (
    (x > b.x - m && x < b.x + CW + b.w + m && y > b.y - m && y < b.y + CH + b.h + m) ||
    (!!H_ && x > H_.x - ST - m && x < H_.x + H_.w + m && y > H_.y - ST - m && y < H_.y + H_.h + m)
  );
};
const denMid = f => ({ x: DEN[f].x + DEN[f].w + 50, y: DEN[f].y + DEN[f].h / 2 });
const here = () => (G.in ? G.in.gate : G); // where you are on the street map, even upstairs
// someone on an upper floor, as a point on the street map
const streetX = e => (e.room ? e.x - ROOMS[e.room].x + ROOMS[e.room].b.x : e.x),
  streetY = e => (e.room ? e.y - ROOMS[e.room].y + ROOMS[e.room].b.y : e.y);
// housekeeping: no staircase or shelf may end up walled in by furniture, and no doorway by street clutter
{
  const cut = new Set(),
    byCell = {};
  for (const s of solids)
    if (s.x < W && s.t !== 'water' && s.t !== 'wall')
      for (let c = Math.floor(s.x / CW); c <= Math.floor((s.x + s.w) / CW); c++)
        for (let r = Math.floor(s.y / CH); r <= Math.floor((s.y + s.h) / CH); r++) (byCell[c + ',' + r] ??= []).push(s);
  const upper = {};
  for (const s of solids)
    if (s.x > W + 900 && s.t === 'low') {
      const n = Math.floor((s.y - 900) / PGAP) * 24 + Math.floor((s.x - PX0 + 100) / PGAP);
      (upper[n] ??= []).push(s);
    }
  for (const q of ROOMS) {
    if (q.b.dead) continue;
    const T = 13,
      S_ = 8,
      rad = 12,
      nx = Math.ceil(q.w / S_),
      ny = Math.ceil(q.h / S_),
      D = q.b.doors,
      own = q.fl
        ? upper[q.id] || []
        : (byCell[Math.floor((q.x + q.w / 2) / CW) + ',' + Math.floor((q.y + q.h / 2) / CH)] || []).filter(
            s => s.x > q.x - 60 && s.x < q.x + q.w + 60 && s.y > q.y - 60 && s.y < q.y + q.h + 60
          );
    if (!q.fl)
      for (const s of own) {
        const door = (x, y, w, h) => s.x < x + w && s.x + s.w > x && s.y < y + h && s.y + s.h > y,
          mx = q.x + q.w / 2,
          my = q.y + q.h / 2;
        if (
          (D.includes('n') && door(mx - 34, q.y - 40, 68, 80)) ||
          (D.includes('s') && door(mx - 34, q.y + q.h - 40, 68, 80)) ||
          (D.includes('w') && door(q.x - 40, my - 34, 80, 68)) ||
          (D.includes('e') && door(q.x + q.w - 40, my - 34, 80, 68))
        )
          if (!/^st/.test(s.pr || '') && !opaque0(s)) cut.add(s);
      }
    const reach = () => {
      const L = own.filter(s => !cut.has(s)),
        bad = (x, y) =>
          x < q.x + T + rad ||
          y < q.y + T + rad ||
          x > q.x + q.w - T - rad ||
          y > q.y + q.h - T - rad ||
          L.some(s => hyp(x - clamp(x, s.x, s.x + s.w), y - clamp(y, s.y, s.y + s.h)) < rad),
        seen = new Uint8Array(nx * ny),
        st = [],
        go = (i, j) => {
          if (i < 0 || j < 0 || i >= nx || j >= ny || seen[i + j * nx]) return;
          seen[i + j * nx] = 2;
          if (!bad(q.x + i * S_, q.y + j * S_)) {
            seen[i + j * nx] = 1;
            st.push([i, j]);
          }
        };
      const from = q.fl
        ? [[q.down.x - q.x, q.down.y - q.y]]
        : [
            [q.w / 2, T + 18, 'n'],
            [q.w / 2, q.h - T - 18, 's'],
            [T + 18, q.h / 2, 'w'],
            [q.w - T - 18, q.h / 2, 'e']
          ]
            .filter(e => D.includes(e[2]))
            .slice(0, 1);
      for (const [x, y] of from)
        for (const i of [0, 1]) for (const j of [0, 1]) go(Math.floor(x / S_) + i, Math.floor(y / S_) + j);
      while (st.length) {
        const [i, j] = st.pop();
        go(i + 1, j);
        go(i - 1, j);
        go(i, j + 1);
        go(i, j - 1);
      }
      return (x, y, r) => {
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < ny; j++)
            if (seen[i + j * nx] === 1 && hyp(q.x + i * S_ - x, q.y + j * S_ - y) < r) return true;
        return false;
      };
    };
    let f = reach();
    const bulky = own
      .filter(
        s =>
          !cut.has(s) &&
          !/^st/.test(s.pr || '') &&
          !opaque0(s) &&
          s.x > q.x &&
          s.x < q.x + q.w &&
          s.y > q.y &&
          s.y < q.y + q.h
      )
      .sort((a, b) => (b.pr === 'shelf') - (a.pr === 'shelf'));
    const C = chests.filter(c => c.room === q.id);
    while (
      bulky.length &&
      ((q.up && !f(q.up.x, q.up.y, 16)) || !f(q.x + q.w / 2, q.y + q.h / 2, 60) || C.some(c => !f(c.x, c.y, 30)))
    ) {
      cut.add(bulky.pop());
      f = reach();
    }
    for (const s of q.keep) if (s.pr === 'shelf' && !f(s.x + s.w / 2, s.y + s.h / 2, 50)) cut.add(s);
    q.keep = q.keep.filter(s => !cut.has(s));
  }
  for (let i = solids.length - 1; i >= 0; i--) if (cut.has(solids[i])) solids.splice(i, 1);
}
// spatial grid
for (const q of ROOMS)
  if (q.fl && q.w < 190 && q.h < 200 && chests.some(c => c.room === q.id)) {
    const d = q.keep.find(s => s.pr === 'drum');
    if (d) {
      q.keep.splice(q.keep.indexOf(d), 1);
      solids.splice(solids.indexOf(d), 1);
    }
  } // small rooms with a chest need the floor
// a yard wall built right along the side of a building is that building's wall twice over, and the two showed through each other
{
  const beside = (s, b) =>
    s.x >= b.x - 18 && s.y >= b.y - 18 && s.x + s.w <= b.x + b.w + 18 && s.y + s.h <= b.y + b.h + 18;
  for (let i = solids.length - 1; i >= 0; i--) {
    const s = solids[i];
    if (s.t === 'wall' && !s.b && BLD.some(b => beside(s, b))) solids.splice(i, 1);
  }
}
// nothing to loot or break inside a base: no cars, no street stashes
const atBase = (x, y, m = 30) => FK.find(f => inCamp(f, x, y, m)) || null;
for (let i = solids.length - 1; i >= 0; i--)
  if (solids[i].car !== undefined && atBase(solids[i].x + solids[i].w / 2, solids[i].y + solids[i].h / 2))
    solids.splice(i, 1);
for (let i = chests.length - 1; i >= 0; i--)
  if (chests[i].plate === undefined && !chests[i].room && atBase(chests[i].x, chests[i].y)) chests.splice(i, 1);
const HUB = (() => {
  const n = ROOMS.length,
    w = 900,
    h = 760,
    x = PX0 + (n % 24) * PGAP,
    y = 1000 + Math.floor(n / 24) * PGAP,
    b = { id: -7, x, y, w, h, doors: '', col: '#7a5a50', floors: 1, st: 'works', v: 3, k: 'hub', rooms: [] },
    first = solids.length,
    r = roomOf(x, y, w, h, '', b.col, 0, b);
  b.rooms.push(r);
  for (let i = first; i < solids.length; i++) solids[i].b = b;
  return r;
})(); // the tutorial's hall, off the edge of the map
const LAB = (() => {
  const n = ROOMS.length,
    w = 1460,
    h = 1090,
    x = PX0 + (n % 24) * PGAP,
    y = 1000 + Math.floor(n / 24) * PGAP,
    b = { id: -8, x, y, w, h, doors: '', col: '#56605e', floors: 1, st: 'works', v: 2, k: 'lab', rooms: [] },
    first = solids.length,
    r = roomOf(x, y, w, h, '', b.col, 0, b);
  b.rooms.push(r);
  for (let i = first; i < solids.length; i++) solids[i].b = b;
  return r;
})(); // the test room, beside it (lab.js)
// what lives outside can only get at you outside, or in the pit, where it is let in to fight
const inReach = () => !G.in || !!labFight;
let DEVR = 0, // 1 while you are in the test room
  labFight = null; // and the bout you are in, in the pit next door
const PIT = (() => {
  // a hall full of things to hide behind: low cover everywhere, and a few walls that stop everything
  const n = ROOMS.length,
    w = 1360,
    h = 1080,
    x = PX0 + (n % 24) * PGAP,
    y = 1000 + Math.floor(n / 24) * PGAP,
    b = { id: -9, x, y, w, h, doors: '', col: '#5a5148', floors: 1, st: 'works', v: 1, k: 'lab', rooms: [] },
    first = solids.length,
    r = roomOf(x, y, w, h, '', b.col, 0, b);
  b.rooms.push(r);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) {
      const u = x + 140 + i * 146 + (j % 2) * 58,
        v = y + 104 + j * 136 + ((i * 37) % 3) * 16,
        q = (i * 5 + j * 3) % 7;
      if (i === 0 && j > 1 && j < 5) continue; // where you come in
      if (q === 0) solids.push({ x: u, y: v, w: 74, h: 14, t: 'wall', col: b.col });
      else if (q === 4) solids.push({ x: u, y: v, w: 14, h: 74, t: 'wall', col: b.col });
      else
        solids.push(
          q % 3 === 1
            ? { x: u, y: v, w: 15, h: 46, t: 'low', cv: 'bags' }
            : q % 3 === 2
              ? { x: u, y: v, w: 58, h: 15, t: 'low', cv: 'crate' }
              : { x: u, y: v, w: 15, h: 24, t: 'low', cv: 'jersey' }
        );
    }
  for (let i = first; i < solids.length; i++) solids[i].b = b;
  return r;
})();
const GC = 160,
  grid = new Map(),
  gk = (a, b) => a * 4000 + b;
for (const s of solids)
  for (let i = Math.floor(s.x / GC); i <= Math.floor((s.x + s.w) / GC); i++)
    for (let j = Math.floor(s.y / GC); j <= Math.floor((s.y + s.h) / GC); j++) {
      const k = gk(i, j);
      (grid.get(k) || grid.set(k, []).get(k)).push(s);
    }
function collide(e, r) {
  let hit = false;
  for (let i = Math.floor((e.x - r) / GC); i <= Math.floor((e.x + r) / GC); i++)
    for (let j = Math.floor((e.y - r) / GC); j <= Math.floor((e.y + r) / GC); j++) {
      const L = grid.get(gk(i, j));
      if (!L) continue;
      for (const s of L) {
        const px = clamp(e.x, s.x, s.x + s.w),
          py = clamp(e.y, s.y, s.y + s.h),
          dx = e.x - px,
          dy = e.y - py,
          d = hyp(dx, dy);
        if (d >= r) continue;
        hit = true;
        if (d > 0.01) {
          e.x = px + (dx / d) * r;
          e.y = py + (dy / d) * r;
        } else {
          const a = [e.x - s.x, s.x + s.w - e.x, e.y - s.y, s.y + s.h - e.y],
            m = Math.min(...a),
            q = a.indexOf(m);
          if (q === 0) e.x = s.x - r;
          else if (q === 1) e.x = s.x + s.w + r;
          else if (q === 2) e.y = s.y - r;
          else e.y = s.y + s.h + r;
        }
      }
    }
  return hit;
}
const opaque = s => s.t === 'wall' || s.t === 'bld' || s.t === 'mill';
function blockedAt(x, y) {
  const L = grid.get(gk(Math.floor(x / GC), Math.floor(y / GC)));
  if (L) for (const s of L) if (opaque(s) && x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return true;
  return false;
}
// things a bullet cannot pass at chest height: how far in from the edge they are solid, and how tall
const TALLP = {
    stack: [6, 214],
    silo: [7, 150],
    sam: [7, 88],
    angel: [7, 64],
    willard: [5, 84],
    totem: [7, 74],
    trolly: [1, 46],
    samrock: [4, 44],
    goods: [1, 46],
    wboard: [2, 52],
    hutch: [2, 34],
    shroud: [5, 66],
    clock: [3, 60]
  },
  tallIn = (s, x, y, z) => {
    const T = s.mon ? [0, 170] : TALLP[s.pr];
    return !!T && z < T[1] && x > s.x + T[0] && x < s.x + s.w - T[0] && y > s.y + T[0] && y < s.y + s.h - T[0];
  };
const hill = (x, y) =>
  typeof APPR === 'undefined' || x < APPR.x || x > APPR.x + APPR.w || y < APPR.y || y > APPR.y + APPR.h
    ? stairLift(x, y)
    : LIFT(x, y); // the granite stairs are real ground
function stopsAt(x, y, z) {
  // what is in the way of something flying at height z: '' for nothing
  if (hill(x, y) > z) return 'stone';
  const L = grid.get(gk(Math.floor(x / GC), Math.floor(y / GC)));
  if (L)
    for (const s of L) {
      if (opaque(s)) {
        if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return 'wall';
      } else if (s.t === 'tree') {
        const u = x - s.x - 8,
          v = y - s.y - 8;
        if (u * u + v * v < 13) return 'wood';
      } else if ((s.pr || s.mon) && tallIn(s, x, y, z))
        return s.pr === 'trolly' || s.pr === 'silo' || s.pr === 'moor'
          ? 'steel'
          : s.pr === 'totem' || s.pr === 'goods' || s.pr === 'wboard' || s.pr === 'hutch'
            ? 'wood'
            : 'stone';
    }
  return '';
}
function los(ax, ay, bx, by) {
  const d = hyp(bx - ax, by - ay),
    n = Math.ceil(d / 11),
    up =
      !G?.in &&
      Math.max(ax, bx) > APPR.x &&
      Math.min(ax, bx) < APPR.x + APPR.w &&
      Math.max(ay, by) > APPR.y &&
      Math.min(ay, by) < APPR.y + APPR.h,
    za = up ? hill(ax, ay) + 46 : 0,
    zb = up ? hill(bx, by) + 40 : 0;
  for (let i = 1; i < n; i++) {
    const x = ax + ((bx - ax) * i) / n,
      y = ay + ((by - ay) * i) / n;
    if (up && hill(x, y) > za + ((zb - za) * i) / n) return false;
    const L = grid.get(gk(Math.floor(x / GC), Math.floor(y / GC)));
    if (L)
      for (const s of L)
        if (opaque(s) ? x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h : (s.pr || s.mon) && tallIn(s, x, y, 40))
          return false;
  }
  return true;
}
const sheltered = (x, y) => shelters.some(s => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h);
const blockAt = (x, y) => BK[Math.floor((x - OX) / CW) + ',' + Math.floor(y / CH)];

/* ---------- state ---------- */
let G = null,
  ents = [],
  bullets = [],
  fx = [],
  corpses = [],
  running = false,
  uid = 1;
const LIMB = { head: ['Head', 22], torso: ['Torso', 54], arms: ['Arms', 35], legs: ['Legs', 37] };
const newGun = (k, lo, hi) => ({
  k,
  gun: 1,
  id: uid++,
  parts: Object.fromEntries(PK.map(p => [p, Math.round(R(lo, hi))])),
  mag: 0,
  am: 's',
  tree: {},
  up: { mech: 0, body: 0, opt: 0 }
});
const newSuit = (k, c) => ({
  k,
  suit: 1,
  id: uid++,
  cond: Math.round(c),
  ...(SUITS[k].g > 4 ? { bat: 100 } : {}),
  tree: {},
  up: { arm: 0, lin: 0, har: 0 }
});
const newDrift = (k, q = 0) => ({ k, drift: 1, id: uid++, q });
const defOf = i =>
  i.hide
    ? HIDES[i.k]
    : i.pack
      ? PACKS[i.k]
      : i.hat
        ? HATS[i.k]
        : i.gun
          ? GUNS[i.k]
          : i.suit
            ? SUITS[i.k]
            : i.drift
              ? DRIFT[i.k]
              : i.part
                ? { name: CALN(i.k) + ' ' + PARTS[i.part].toLowerCase(), kg: 0.25, val: 90 * GUNS[i.k].g }
                : ITEMS[i.k];
const CALN = k => GUNS[k].name.split(' ')[0];
function give(k, n = 1, inv = G.inv) {
  if (typeof k === 'object') {
    inv.push(k);
    return;
  }
  if (n <= 0) return;
  const e = inv.find(i => i.k === k && !i.id);
  if (e && !ITEMS[k].cond) e.n += n;
  else if (ITEMS[k].cond) for (let i = 0; i < n; i++) inv.push({ k, id: uid++, n: 1, cond: 100 });
  else inv.push({ k, n });
}
let FULLK = 0,
  CR = null; // extra places to count and take from while crafting at a base
const count = (k, inv = G.inv) =>
  inv.reduce(
    (a, i) =>
      i.k === k && !i.gun && !i.suit && !i.drift && !i.part && !(FULLK && i.cond < 100 && ITEMS[k].t === 'gk')
        ? a + i.n
        : a,
    0
  ) + (CR && inv === G.inv ? CR.reduce((a, L) => a + count(k, L), 0) : 0);
function take(k, n = 1, inv = G.inv) {
  if (count(k, inv) < n) return false;
  for (let i = inv.length - 1; i >= 0 && n > 0; i--) {
    const e = inv[i];
    if (e.k !== k || e.gun || e.suit || e.drift || e.part || (FULLK && e.cond < 100 && ITEMS[k].t === 'gk')) continue;
    const m = Math.min(n, e.n);
    e.n -= m;
    n -= m;
    if (e.n <= 0) inv.splice(i, 1);
  }
  if (n > 0 && CR && inv === G.inv)
    for (const L of CR) {
      const q = Math.min(n, count(k, L));
      if (q > 0) {
        take(k, q, L);
        n -= q;
      }
    }
  return true;
}
const kgOf = i => (defOf(i).kg ?? 0.4) * (i.n || 1) + (i.gun ? i.mag * 0.012 : 0) + (i.tin ? 0.5 : 0);
const newGame = hookable(function newGame(f, at) {
  sysReset();
  const [gk_, sk, am, n] = KITS[f],
    p = at || { x: mid(baseOf(f)).x, y: mid(baseOf(f)).y + 40 },
    g = newGun(gk_, 62, 78);
  g.mag = GUNS[gk_].mag;
  const s = newSuit(sk, 80);
  G = {
    v: 1,
    mode: MODE0,
    run: Date.now().toString(36) + RI(100, 999),
    f,
    t: 8 * 60,
    day: 1,
    x: p.x,
    y: p.y,
    ang: 0.8,
    way: null,
    cash: 450,
    inv: [],
    marks: [],
    lamp: 0, // it is morning, and the battery runs down while it is on
    quick: ['bandage', 'kit', 'aspirin', 'bread', 'water'],
    stash: [],
    furn: {},
    guns: [g, null],
    cur: 0,
    suit: s,
    belt: [],
    rep: {},
    limb: Object.fromEntries(Object.keys(LIMB).map(k => [k, { hp: LIMB[k][1], tr: 0, w: LIMB[k][1], y: 0 }])),
    fresh: 1,
    neu: 1,
    after: 0,
    bleed: 0,
    silt: 0,
    food: 80,
    water: 80,
    rest: 90,
    stam: 100,
    snags: [],
    used: {},
    own: {},
    tasks: [],
    done: 0,
    story: 0,
    plates: 0,
    nextTurn: turnGap(),
    turn: 0,
    kills: 0,
    stock: {},
    stockDay: {},
    pity: 0,
    seen: 0,
    end: '',
    vol: 1
  };
  for (const o of FK) G.rep[o] = startRep(f, o);
  if (typeof applyKit === 'function') applyKit();
  else give(am, n);
  G.own = { ...OWN0 };
  ents = [];
  bullets = [];
  corpses = [];
  fx = [];
  placeSnags();
  G.snags = G.snags.filter(s => hyp(s.x - p.x, s.y - p.y) > 260);
  startWorld();
  decals = [];
  drops = [];
  target = null;
  stance = strafe = false;
  cross = null;
  document.body.classList.remove('stance');
  spawnStaff();
  stats();
});
const OPEN = blocks.filter(b => ['park', 'grave', 'green', 'woods', 'orchard', 'field', 'mire'].includes(b.k));
const placeSnags = hookable(function placeSnags() {
  G.snags = [];
  const keys = ['under', 'press', 'jar', 'loom', 'shift', 'high', 'lamp', 'gyre', 'quiet'];
  for (let tries = 0; G.snags.length < 640 && tries < 9000; tries++) {
    const park = tries < 100 ? pick(OPEN) : null,
      sr = RI(0, ROWS),
      sc = RI(0, COLS),
      n = node(sc, sr),
      hor = rnd() > 0.5;
    if (!park && !(okN(sc, sr) && okN(sc + (hor ? 1 : 0), sr + (hor ? 0 : 1)))) continue;
    const p = park
      ? { x: park.x + R(60, park.w - 60), y: park.y + R(60, park.h - 60) }
      : { x: n.x + (hor ? R(100, 320) : 0), y: n.y + (hor ? 0 : R(100, 320)) };
    if (p.x > W - 60 || p.y > H - 60) continue;
    if (
      FK.some(f => {
        const m = campOf(f);
        return Math.abs(m.x - p.x) < 520 && Math.abs(m.y - p.y) < 530;
      }) ||
      OUT.some(f => {
        const m = denMid(f);
        return Math.abs(m.x - p.x) < 520 && Math.abs(m.y - p.y) < 330;
      }) ||
      (Math.abs(APPR.x + 160 - p.x) < 260 && Math.abs(APPR.y + 85 - p.y) < 200)
    )
      continue;
    if (G.snags.some(s => hyp(s.x - p.x, s.y - p.y) < 230)) continue;
    const k = pick(keys);
    if (!snagOk(p.x, p.y, SNAGS[k].r)) continue;
    if (k === 'quiet' && rnd() < 0.45) continue;
    G.snags.push({
      k,
      x: Math.round(p.x),
      y: Math.round(p.y),
      ph: R(0, 6),
      dr: driftHere(p.x, p.y, k),
      dq: driftQ(p.x, p.y, k),
      show: 0
    });
  }
});
let S = {}; // derived player stats
const stats = hookable(function stats() {
  const s = {
    armor: 0,
    env: 0,
    carry: 20,
    speed: 0,
    stam: 0,
    regen: 0,
    thirst: 0,
    hunger: 0,
    stealth: 0,
    silt: 0,
    bleed: 0,
    slots: 0
  };
  if (G.suit) {
    const d = SUITS[G.suit.k],
      u = G.suit.up,
      hk = holdK(G.suit.cond, d.g);
    s.armor += (d.armor + u.arm * 6) * armK(G.suit);
    s.env += (d.env + u.lin * 8) * fabK(G.suit);
    s.tough = 1 - (1 - [1, 1, 1, 0.88, 0.78, 0.66, 0.5][d.g]) * hk;
    if (d.g > 4) {
      s.big = hk > 0.7;
      s.stealth -= d.g > 5 ? 55 : 32;
    }
    s.carry += d.carry * (d.g > 4 ? 0.2 + 0.8 * hk : 1) + u.har * 5;
    s.slots = Math.min(6, d.belt + (u.slot || 0));
    for (const k of ['bal', 'cut', 'silt', 'regen', 'speed', 'stealth']) s[k] = (s[k] || 0) + (u[k] || 0);
  }
  if (G.head) {
    const u = G.head.up || {};
    s.env += ((HATS[G.head.k].env + (u.henv || 0)) * G.head.cond) / 100;
    s.hat = (HATS[G.head.k].armor + (u.harm || 0)) * holdK(G.head.cond, HATS[G.head.k].g || 2);
    s.bal = (s.bal || 0) + (u.bal || 0);
    s.stealth += u.stealth || 0;
  }
  s.kgw = [G.suit, G.head].reduce((a, i) => a + (i ? defOf(i).kg * 0.4 : 0), 0);
  for (const b of G.belt)
    for (const [k, v] of Object.entries(defOf(b).fx))
      s[k] = (s[k] || 0) + (v > 0 !== ['thirst', 'hunger'].includes(k) ? v * (1 + b.q * 0.6) : v);
  s.kg = G.inv.reduce((a, i) => a + kgOf(i), 0) + G.guns.reduce((a, g) => a + (g ? kgOf(g) : 0), 0);
  if (G.back) s.carry += PACKS[G.back.k].carry;
  s.rows = packRows();
  s.used = layout(G.inv, 1);
  s.crowd = Math.max(0, s.used - s.rows);
  s.kg += G.back ? PACKS[G.back.k].kg : 0;
  s.kg += G.dtool ? kgOf(G.dtool) : 0;
  s.loose = [...G.inv, ...G.belt].filter(i => i.drift && !i.tin).length; // worn or carried, it leaks until it is in lead
  s.sound = Math.max(0, ...G.inv.map(i => ITEMS[i.k]?.reach || 0));
  S = s;
});
const mechAvg = g => (g.parts.bolt + g.parts.spring + g.parts.trigger + g.parts.feed) / 4;
const jamOf = g => {
  const m = mechAvg(g),
    lo = Math.min(g.parts.bolt, g.parts.spring, g.parts.trigger, g.parts.feed);
  return (
    clamp(
      (Math.max(0, 72 - m) / 72) ** 2 * 0.3 +
        (lo < 25 ? 0.06 : 0) +
        (Math.max(0, 40 - m) / 40) * 0.14 +
        AM[g.am].jam -
        g.up.mech * 0.012 -
        (g.up.rel || 0),
      0,
      0.45
    ) * mk()
  );
};
let dmgOf = g => GUNS[g.k].dmg * (0.45 + (0.55 * g.parts.barrel) / 100) * (1 + g.up.body * 0.1) * AM[g.am || 's'].d;
const gun = () => G.guns[G.cur];
const hostile = f => isOut(f) || G.rep[f] < -30 || G.feud?.[f] > 0;

/* ---------- people and beasts ---------- */
function mkMan(f, x, y, o = {}) {
  // rank decides nerve, aim, gun and clothes
  const rk = o.rk ?? (o.role ? RI(3, 6) : o.tier === 2 ? 6 : o.tier === 1 ? 3 : npcRank()),
    tier = rk < 2 ? 0 : rk < 5 ? 1 : 2,
    g = newGun(
      topGun(f, rk) || (f === 'under' && tier === 1 && rnd() < 0.35 ? 'stoop' : armFor(f, tier) || FGUNS[f][tier]),
      15 + rk * 5,
      46 + rk * 6
    );
  {
    const q = rnd();
    g.am =
      rk < 2
        ? q < 0.6
          ? 'o'
          : 's'
        : rk < 4
          ? q < 0.2
            ? 'o'
            : q < 0.92
              ? 's'
              : 'h'
          : rk < 6
            ? q < 0.64
              ? 's'
              : q < 0.97
                ? 'h'
                : 'm'
            : q < 0.55
              ? 'h'
              : q < 0.95
                ? 'm'
                : 't';
  }
  g.mag = GUNS[g.k].mag;
  return manGrit({
    id: uid++,
    man: 1,
    f,
    x,
    y,
    hp: 74 + rk * 6,
    max: 74 + rk * 6,
    arm: 7 + rk * 8,
    tier,
    rk,
    ang: R(0, 6),
    g,
    cd: 1,
    r: 12,
    vx: 0,
    vy: 0,
    nerve: 0,
    st: 0,
    ...(isOut(f) ? outWear(f, rk) : wearOf(f, rk)),
    side: rnd() < 0.5 ? 1 : -1,
    ...o
  });
}
const mkBeast = (k, x, y) => ({
  id: uid++,
  k,
  x,
  y,
  hp: beastHp(k),
  max: beastHp(k),
  ang: R(0, 6),
  r: BEASTS[k].r,
  cd: 1,
  st: 0,
  side: rnd() < 0.5 ? 1 : -1
});
const spawnStaff = hookable(function spawnStaff() {
  for (const f of FK) {
    const b = baseOf(f),
      A_ = SMITH[f],
      P = {
        trader: HALLAT.trader,
        tech: [A_.x + A_.at.tech[0] - b.x, A_.y + A_.at.tech[1] - b.y],
        smith: [A_.x + A_.at.smith[0] - b.x, A_.y + A_.at.smith[1] - b.y],
        medic: HALLAT.medic
      };
    for (const role in P)
      ents.push(
        mkMan(f, b.x + P[role][0], b.y + P[role][1], {
          role,
          hp: 400,
          max: 400,
          arm: 30,
          fix: 1,
          ang: role === 'medic' ? 3.4 : 1.5,
          ...(role === 'smith' ? { suit: 'apron' } : {})
        })
      );
    for (let i = 0; i < 4; i++) {
      const h = HALLAT.guards[i];
      ents.push(mkMan(f, b.x + h[0], b.y + h[1], { guard: 1, home: { x: b.x + h[0], y: b.y + h[1] } }));
    }
    const m = campOf(f);
    for (const [i, j] of [
      [-30, -30],
      [330, 0],
      [0, 340],
      [150, 150],
      [130, 74],
      [30, 300],
      [300, 40]
    ]) {
      const x = m.x + i,
        y = m.y + j;
      ents.push(mkMan(f, x, y, { guard: 1, home: { x, y } }));
    } // gates and yard
  }
});
function nearNode(x, y) {
  const r = clamp(Math.round((y - 50) / CH), 0, ROWS),
    q = Math.min(r, ROWS - 1);
  let c = clamp(Math.round((x - OX - 50) / CW), 0, COLS);
  if (!okN(c, r)) c = c - westAt(q) < bankAt(q) - c ? westAt(q) : bankAt(q);
  return { c, r };
}
let spawnT = 0;
// on the screen, or close enough to its edge that a group standing there would show
const inSight = (x, y) =>
  Math.abs(x - G.x - (y - G.y)) * K < vw / 2 / zoom + 90 && (Math.abs(x - G.x + y - G.y) * K) / 2 < vh / 2 / zoom + 90;
function populate(dt) {
  spawnT -= dt;
  if (spawnT > 0) return;
  spawnT = 1.6;
  const O = here();
  ents = ents.filter(
    e =>
      e.fix ||
      e.role ||
      (e.guard && !e.room) ||
      e.crew ||
      e.boss ||
      hyp(e.x - G.x, e.y - G.y) < 1750 ||
      hyp(streetX(e) - O.x, streetY(e) - O.y) < 1750
  );
  const near = ents.filter(e => !e.fix && !e.guard && hyp(e.x - O.x, e.y - O.y) < 1750).length;
  if (near > (G.done < 3 && G.day < 3 ? 8 : isNight() ? 17 : 13)) return;
  if (G.in && !ROOMS[G.in.r].fl) return;
  const nq = nearNode(O.x, O.y),
    nc = nq.c + RI(-4, 4),
    nr = nq.r + RI(-4, 4);
  if (!okN(nc, nr)) return;
  const n = node(nc, nr),
    d = hyp(n.x - O.x, n.y - O.y);
  if (d < 700 || d > 1500 || inSight(n.x, n.y)) return;
  const night = isNight();
  if (siltAt(n.x, n.y)) return siltSpawn(n, night);
  if (onRoute(n.x, n.y)) return;
  const held = G.own[clamp(nc, 0, COLS - 1) + ',' + clamp(nr, 0, ROWS - 1)];
  if (rnd() < (night ? 0.82 : 0.42) + (held ? -0.08 : 0.2)) {
    const hard = G.day + G.done * 0.4,
      k = pick(
        hard > 4
          ? ['lark', 'wader', 'toll', 'fitter', 'mule', 'gullet', 'spindle', 'stoker', 'crab', 'crab', 'boar', 'boar']
          : hard > 2
            ? ['lark', 'lark', 'wader', 'toll', 'fitter', 'gullet', 'spindle', 'stoker', 'crab', 'boar']
            : ['lark', 'lark', 'lark', 'lark', 'wader', 'wader', 'wader', 'gullet', 'spindle', 'boar']
      );
    for (
      let i = 0,
        m = BEASTS[k].pack + (BEASTS[k].pack > 1 ? Math.round(threat() * 2) : threat() > 0.6 && rnd() < 0.3 ? 1 : 0);
      i < m;
      i++
    )
      ents.push(mkBeast(k, n.x + R(-1, 1) * (k === 'crab' ? 60 : 30), n.y + R(-1, 1) * (k === 'crab' ? 60 : 30)));
  } else {
    const nn = nearNode(n.x, n.y),
      f =
        G.own[clamp(nn.c, 0, COLS - 1) + ',' + clamp(nn.r, 0, ROWS - 1)] ||
        holdOf(pick(FK.filter(o => hyp(FACTIONS[o].base[0] - nc, FACTIONS[o].base[1] - nr) < 9)) || pick(FK)),
      sq = uid++;
    for (let i = 0, m = squadSize(); i < m; i++) ents.push(mkMan(f, n.x + R(-35, 35), n.y + R(-35, 35), { sq }));
    lead1(sq);
  }
}
const isNight = () => {
  const h = G.t / 60;
  return h < 6 || h > 19.5;
};
function foe(a, b) {
  if (a === b || b.hp <= 0) return false;
  if (a.crew) return b === P0 ? false : b.man ? !b.crew && !b.fix && (hostile(b.f) || b.mad > 0) : true;
  if (b.crew && a.man) return hostile(a.f) || a.mad > 0;
  if (b === P0) return a.man ? hostile(a.f) || a.mad > 0 : true;
  if (!a.man && !b.man) return false;
  if (!a.man || !b.man) return !(b.fix || a.fix);
  return relOf(a.f, b.f) < 0 && !a.fix && !b.fix;
}
const P0 = {
  me: 1,
  get x() {
    return G.x;
  },
  get y() {
    return G.y;
  },
  get hp() {
    return G.dead ? 0 : 1;
  },
  r: 12
};
function think(e, dt) {
  e.cr = (e.cr || 0) + ((e.low && e.tgt ? 1 : 0) - (e.cr || 0)) * Math.min(1, dt * 9);
  e.cd -= dt;
  if (e.mad > 0) e.mad -= dt;
  if (e.hurt > 0) e.hurt -= dt;
  const pd = hyp(e.x - G.x, e.y - G.y),
    eye = e.room === undefined ? here() : G; // the street stays awake while you look down on it
  if (hyp(e.x - eye.x, e.y - eye.y) > 1300) {
    e.go = 0;
    return;
  }
  if (e.crew) crewLeash(e, pd);
  if (!e.man) beastCall(e, dt);
  e.look = (e.look || 0) - dt;
  if (e.look <= 0) {
    e.look = R(0.25, 0.5);
    let best = null,
      bd = e.man ? 430 : 360;
    const sight =
      (isNight() ? (e.man ? (G.lamp ? 1.1 : 0.55) : 1.25) : 1) *
      (1 - S.stealth / 100) *
      (e.tgt === P0 ? 0.92 : stance ? 0.5 : moving < 80 ? 0.62 : 1) *
      eyes(); // hard to notice when you creep, but once they have you, crouching does not hide you
    if (foe(e, P0) && pd < bd * sight && los(e.x, e.y, G.x, G.y)) {
      best = P0;
      bd = pd;
    }
    for (const o of ents)
      if (foe(e, o)) {
        const d = hyp(e.x - o.x, e.y - o.y);
        if (d < bd && los(e.x, e.y, o.x, o.y)) {
          bd = d;
          best = o;
        }
      }
    if (best) {
      if (best === P0 && e.tgt !== P0) spotted(e);
      e.tgt = best;
      e.mem = 5;
      e.see = 1;
      e.lx = best.x;
      e.ly = best.y;
    } else e.see = 0;
  }
  if (e.mem > 0) {
    e.mem -= dt;
    if (e.mem <= 0 || e.tgt?.hp <= 0) {
      e.tgt = null;
      e.mem = 0;
    }
  }
  let gx = e.x,
    gy = e.y,
    sp = 0;
  const B = !e.man && BEASTS[e.k];
  if (e.tgt) {
    if (e.see) {
      e.lx = e.tgt.x;
      e.ly = e.tgt.y;
    }
    const dx = e.lx - e.x,
      dy = e.ly - e.y,
      d = hyp(dx, dy) || 1;
    e.ang = Math.atan2(dy, dx);
    if (e.man) {
      const D = GUNS[e.g.k],
        want = Math.min(D.range * 0.5, 230);
      if (!e.fix) {
        sp = 85;
        if (fallsBack(e)) {
          if (d < 520 || e.see) {
            gx = e.x - dx + dy * e.side * 0.5;
            gy = e.y - dy - dx * e.side * 0.5;
            sp = 150;
          } else sp = 0;
        } else if (!e.see) {
          gx = e.lx;
          gy = e.ly;
          if (d < 25) e.mem = 0;
        } else if (e.brk > 0) {
          gx = e.x - dx;
          gy = e.y - dy;
          sp = 130;
        } else if (e.hp < e.max * 0.3) {
          gx = e.x - dx;
          gy = e.y - dy;
          sp = 110;
        } else if (d > want + 40) {
          gx = e.lx;
          gy = e.ly;
        } else {
          gx = e.x - dy * e.side - (d < want - 60 ? dx : 0);
          gy = e.y + dx * e.side - (d < want - 60 ? dy : 0);
          sp = 55;
          if (rnd() < dt * 0.5) e.side *= -1;
        }
      }
      if (!e.fix && e.see && !fallsBack(e) && !(e.brk > 0)) {
        const c = takeCover(e, dt, D);
        if (c) {
          gx = c.x;
          gy = c.y;
          sp = c.sp;
        }
      } else if (!e.see) e.low = 0;
      if (e.see && e.cd <= 0 && d < 40 && e.tgt !== P0) {
        e.cd = 0.75;
        if (hyp(e.x - G.x, e.y - G.y) < 500) foley('wet', 0.6);
        hitv = [(dx / d) * 700, (dy / d) * 700];
        const q = e.tgt;
        hurt(q, 13 + e.rk * 4, e);
        hitv = null;
        if (q.hp > 0 && !q.man) {
          q.stag = 0.4;
          q.bite = Math.max(q.bite || 0, 0.6);
          shove(q, (dx / d) * 14, (dy / d) * 14);
        }
      }
      if (e.see && e.cd <= 0 && d < D.range * 0.9 && !inJar(e.x, e.y) && mayShoot(e)) {
        e.bst = (e.bst || 0) + 1;
        fire(
          e,
          e.g,
          e.ang +
            leadA(e) +
            R(-1, 1) *
              ([0.132, 0.12, 0.104, 0.08, 0.08, 0.077, 0.066, 0.056][e.rk] ?? 0.066) *
              (D.bur ? 1.5 : 1) *
              shaky(e),
          e
        );
        e.cd = D.rate * 1.3;
        if (e.bst >= (D.bur || (D.auto ? 5 : 2))) {
          e.bst = 0;
          e.cd = R(0.9, 1.7) * (D.bur ? 1.5 : 1);
        }
      }
    } else {
      gx = e.lx;
      gy = e.ly;
      sp = B.sp * (1.08 + threat() * 0.4);
      e.still = 0;
      if (e.k === 'fitter' && pd < 420) {
        const a = Math.atan2(e.y - G.y, e.x - G.x);
        let da = Math.abs(a - G.ang) % 6.283;
        if (da > 3.1416) da = 6.283 - da;
        if (da < 0.85 && los(e.x, e.y, G.x, G.y)) {
          sp = 0;
          e.still = 1;
        }
      }
      if (e.k === 'toll' && e.cd <= 0 && d < 330 && (e.calls || 0) < 2) {
        e.calls = (e.calls || 0) + 1;
        e.cd = 7;
        sfx('bell');
        ring(e.x, e.y, 200, '#d8b45e');
        if (ents.filter(o => o.k === 'lark').length < 7)
          for (let i = 0; i < 2; i++) ents.push(mkBeast('lark', e.x + R(-50, 50), e.y + R(-50, 50)));
      }
      {
        const q = beastMove(e, dt, d, dx, dy, pd);
        if (q) {
          gx = q.x;
          gy = q.y;
          sp = q.sp * (1 + threat() * 0.2);
        }
        if (e.cd > 0) e.cd -= dt * threat() * 0.7;
      }
      if (d < e.r + 20) e.near = 0.35;
      if (d < e.r + 20 && !(e.par > 0) && (e.bite || 0) <= 0 && (sp !== 0 || e.still) && (e.tgt !== P0 || mayBite())) {
        e.bite = B.cd;
        if (e.tgt !== P0) hurt(e.tgt, B.dmg, e);
        else if (!rearUp(e)) clawMe(e);
      }
      e.bite = (e.bite || 0) - dt;
    }
  } else if (!e.fix) {
    const idle = e.crew ? crewGo(e, dt, pd) : e.man || e.prey || e.eat > 0 ? idleGo(e, dt) : undefined;
    if (idle || e.crew || idle === null) {
      if (idle) {
        gx = idle.x;
        gy = idle.y;
        sp = idle.sp;
        e.ang = Math.atan2(gy - e.y, gx - e.x);
      }
    } else if (e.guard) {
      if (hyp(e.x - e.home.x, e.y - e.home.y) > 120) {
        gx = e.home.x;
        gy = e.home.y;
        sp = 60;
      }
    } else {
      if (!e.to) {
        const n = nearNode(e.x, e.y);
        e.to = node(n.c, n.r);
        e.n = n;
      }
      const d = hyp(e.to.x - e.x, e.to.y - e.y);
      if (d < 45 || (e.stuck || 0) > 2) {
        e.stuck = 0;
        const o = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]
          .map(q => ({ c: e.n.c + q[0], r: e.n.r + q[1] }))
          .filter(q => okN(q.c, q.r) && !(e.man && !isOut(e.f) && siltId(q.c, q.r)));
        e.n = pick(o) || e.n;
        const t = node(e.n.c, e.n.r);
        e.to = { x: t.x + R(-28, 28), y: t.y + R(-28, 28) };
        e.wait = R(0, 2.5);
      }
      if (e.wait > 0) e.wait -= dt;
      else {
        gx = e.to.x;
        gy = e.to.y;
        sp = e.man ? 62 : 50;
        e.ang = Math.atan2(gy - e.y, gx - e.x);
      }
    }
  }
  if (sp > 20) {
    const w = detour(e, dt, gx, gy, sp);
    if (w) {
      gx = w.x;
      gy = w.y;
      if (w.sp !== undefined) sp = w.sp;
      if (!e.see) e.ang = Math.atan2(gy - e.y, gx - e.x);
    }
  }
  if (e.stag > 0) {
    e.stag -= dt;
    sp *= 0.2;
  }
  if (e.sx) sp *= e.sx > 5 ? 0.6 : 0.95;
  if (e.man && e.hp < e.max * 0.35) sp *= 0.75;
  if (e.man) regroup(e, dt);
  e.go = sp / 85;
  if (sp) {
    if (!e.pth)
      for (const s of nearSnags())
        if (s.k !== 'lamp' && live(s)) {
          if (Math.abs(s.x - e.x) > 160 || Math.abs(s.y - e.y) > 160) continue;
          const d = hyp(s.x - gx, s.y - gy),
            q = hyp(s.x - e.x, s.y - e.y);
          if (q < SNAGS[s.k].r + 26 && d < q + 400) {
            const a = Math.atan2(e.y - s.y, e.x - s.x) + e.side * 0.9;
            gx = e.x + Math.cos(a) * 60;
            gy = e.y + Math.sin(a) * 60;
          }
        }
    if (atReach(e, gx, gy)) sp = 0;
    const d = hyp(gx - e.x, gy - e.y) || 1,
      ox = e.x,
      oy = e.y,
      go = Math.min(d, sp * dt);
    e.x += ((gx - e.x) / d) * go;
    e.y += ((gy - e.y) / d) * go;
    collide(e, e.r);
    if (hyp(e.x - ox, e.y - oy) < go * 0.4) {
      e.stuck = (e.stuck || 0) + dt;
      const a = Math.atan2(gy - e.y, gx - e.x) + 1.5 * e.side;
      e.x += Math.cos(a) * sp * dt;
      e.y += Math.sin(a) * sp * dt;
      collide(e, e.r);
      if (e.stuck > 0.8 && rnd() < dt * 2) e.side *= -1;
    } else e.stuck = Math.max(0, (e.stuck || 0) - dt);
    const went = Math.min(sp * dt * 1.2, hyp(e.x - ox, e.y - oy));
    e.step = (e.step || 0) + went;
    e.rl = (e.rl || 0) + (went / (dt || 0.016) - (e.rl || 0)) * Math.min(1, dt * 7);
    e.go = Math.min(e.go, e.rl / 70); // legs move only as fast as the ground does
  } else e.rl = 0;
}
const inJar = (x, y) => nearSnags().some(s => s.k === 'jar' && hyp(s.x - x, s.y - y) < SNAGS.jar.r);

/* ---------- shooting and harm ---------- */
const struck = hookable(function struck(x, y, z, m) {
  // stone powders, wood splinters, steel sparks: at the height it was hit
  const C = {
      stone: ['#a39c8f', '#7d776c'],
      wall: ['#a08474', '#7b5a4c'],
      wood: ['#a5825a', '#5e4530'],
      steel: ['#8d8a84', '#ffd98a']
    }[m] || ['#a08474', '#7b5a4c'],
    up = hill(x, y);
  for (let i = 0; i < 8; i++)
    fx.push({
      t: 'p',
      x,
      y,
      z: z - up,
      vx: R(-70, 70),
      vy: R(-70, 70),
      vz: R(20, 110),
      c: C[i % 2],
      s: R(2, 5),
      l: R(0.25, 0.55)
    });
  if (m === 'steel' || m === 'stone')
    for (let i = 0; i < 4; i++)
      fx.push({ t: 'em', x, y, z: z - up, vx: R(-90, 90), vy: R(-90, 90), vz: R(10, 120), l: R(0.15, 0.35) });
  fx.push({ t: 'sm', x, y, z: z - up, l: 0.7 });
  if (m !== 'wall' && hyp(x - G.x, y - G.y) < 520) foley(m === 'wood' ? 'wood' : 'metal', 0.28);
});
function fire(src, g, a, owner) {
  const D = GUNS[g.k],
    n = D.pel || 1,
    me = owner === P0,
    big = D.pel || D.dmg > 45;
  if (me) {
    const k = big ? 10 : 3.6,
      s = iso(Math.cos(a), Math.sin(a));
    kick[0] -= s[0] * k;
    kick[1] -= s[1] * k;
    fireT = 0.12;
    buzz(big ? 28 : 10);
  }
  const z0 = hill(src.x, src.y) + 38,
    at_ = me ? (stance && cross ? cross.e || cross : target) : owner.tgt === P0 ? G : owner.tgt,
    dz_ =
      at_ && at_.x !== undefined ? (hill(at_.x, at_.y) + 36 - z0) / Math.max(60, hyp(at_.x - src.x, at_.y - src.y)) : 0,
    slope = Math.abs(dz_) < 0.02 ? 0 : clamp(dz_, -0.7, 0.7); // uphill and downhill shots really go up and down
  for (let i = 0; i < n; i++) {
    const q = a + (n > 1 ? R(-1, 1) * D.spread : 0);
    bullets.push({
      z: z0 + slope * 20 - (D.wind ? 9 : 0),
      vz: slope * (D.vel || 1050),
      x: src.x + Math.cos(a) * 20 - (D.wind ? Math.sin(a) * 7 : 0),
      y: src.y + Math.sin(a) * 20 + (D.wind ? Math.cos(a) * 7 : 0),
      vx: Math.cos(q) * (D.vel || 1050),
      vy: Math.sin(q) * (D.vel || 1050),
      v: D.vel || 1050,
      cr: (g.up.crit || 0) + (me && stance ? 0.24 * clamp(steady / 1.2, 0, 1) : 0),
      left: D.range * (1 + g.up.opt * 0.12 + (g.up.rng || 0)) * (me && stance ? 1.85 : 1) * (AM[g.am]?.rg || 1),
      dmg:
        dmgOf(g) *
        (me
          ? gunBoost(g.k) * (1 + perk('per') * 0.01)
          : (owner.crew ? 0.75 : 0.56 + threat() * 0.5) * (g.k === 'taconic' ? 0.74 : D.npc || 1)),
      ap: me && D.ap ? 1 - (1 - (AM[g.am]?.ap || 0)) * (1 - D.ap) : AM[g.am]?.ap || 0,
      owner
    });
  }
  if (!me) wave(src.x, src.y, '#efe4cf', big ? 1.25 : 1);
  if (hyp(src.x - G.x, src.y - G.y) < shotR()) {
    gunSound(g, me ? 1 : clamp(0.62 - hyp(src.x - G.x, src.y - G.y) / (shotR() * 1.77), 0.07, 0.5), !me);
    const wm = D.wind ? 7 : 0,
      fw = D.wind ? 37 : 12 + D.len;
    fx.push({
      t: 'fl',
      x: src.x + Math.cos(a) * fw - Math.sin(a) * wm,
      y: src.y + Math.sin(a) * fw + Math.cos(a) * wm,
      z: D.wind ? 28 : undefined,
      a,
      l: 0.06,
      big
    });
    drops.push({
      brass: 1,
      b: 0,
      x: src.x + Math.cos(a) * 10,
      y: src.y + Math.sin(a) * 10,
      z: 40,
      vx: Math.cos(a + 1.7) * R(40, 90),
      vy: Math.sin(a + 1.7) * R(40, 90),
      vz: R(50, 110)
    });
    for (let i = 0; i < (big ? 6 : 2); i++)
      fx.push({
        t: 'sm',
        z: 40,
        x: src.x + Math.cos(a) * 26,
        y: src.y + Math.sin(a) * 26,
        vx: Math.cos(a) * 30 + R(-12, 12),
        vy: Math.sin(a) * 30 + R(-12, 12),
        l: R(0.5, 0.9)
      });
  }
}
function hurt(e, dmg, by, ap = 0) {
  if (e.hp <= 0) return;
  if (by === P0 && !e.man) dmg *= 1 + perk('hunt') * 0.01;
  if (stiff(e, by)) {
    dmg *= 0.45;
    foley('metal', 0.5);
    if (!G.stiffT) {
      G.stiffT = 1;
      note('While you stare at it, it stands stiff and rounds skip off. Look away and it comes, soft.', 7);
    }
  }
  e.hp -= dmg * (1 - ((e.arm || 0) * (1 - ap)) / 100);
  e.hurt = 0.12;
  bleedFx(e, dmg, e.hp <= 0);
  if (e.hp > 0 && by === P0) sfx('tick', 0.7);
  if (by === P0) {
    let let_go = false;
    if (e.man && !e.crew) let_go = wronged(e, dmg);
    if (!e.man || (!let_go && isFoe({ ...e, hp: 1 }))) fought = tick;
    if (let_go) e.stray = tick;
    else {
      e.tgt = P0;
      e.mem = 6;
      e.lx = G.x;
      e.ly = G.y;
    }
  } else if (by?.hp > 0 && !e.tgt) {
    e.tgt = by;
    e.mem = 4;
    e.lx = by.x;
    e.ly = by.y;
  }
  if (e.hp <= 0) die(e, by);
}
function die(e, by) {
  const face = hitv && Math.cos(e.ang) * hitv[0] + Math.sin(e.ang) * hitv[1] > 0 ? -1 : 1;
  if (by === P0) {
    slowT = 0.1;
    shake = Math.min(11, shake + 4);
    buzz(35);
  }
  const c = {
    suit: e.suit,
    hat: e.hat,
    back: face,
    seed: e.lk ?? e.id,
    push: hitv ? [hitv[0] * 0.16, hitv[1] * 0.16] : null,
    age: 0,
    fall: 0,
    x: e.x,
    y: e.y,
    ang: e.ang,
    man: e.man,
    f: e.f,
    k: e.k,
    inv: [],
    l: 200,
    name: e.man ? FACTIONS[e.f].name : e.solo || BEASTS[e.k].name
  };
  if (e.man) {
    const g = e.g,
      wreck = by === P0 ? 1 : 0.7;
    for (const p of PK) g.parts[p] = Math.round(g.parts[p] * wreck);
    g.mag = RI(0, g.mag);
    if (g.k === 'xbow') {
      give('wood', RI(1, 3), c.inv);
      give('wire', 1, c.inv);
    } else {
      c.inv.push(g);
      give('a' + GUNS[g.k].cal + g.am, AM[g.am].tier ? RI(2, 6) : RI(3, 14), c.inv);
      if (rnd() < (isOut(e.f) ? 0.08 : 0.012)) give('a' + GUNS[g.k].cal + (rnd() < 0.2 ? 't' : 'm'), RI(2, 5), c.inv);
    }
    if (e.crew) note(`${e.nm} is dead.`, 6);
    if (e.hat && rnd() < 0.26) c.inv.push(newHat(e.hat, R(20, 50 + e.rk * 4)));
    if (rnd() < 0.045) c.inv.push(newPack(e.tier > 1 ? 'ruck' : 'satchel'));
    if (rnd() < (e.rk > 4 ? 0.16 : 0.28)) c.inv.push(newSuit(e.suit || 'coat', R(12, 40 + e.rk * 4)));
    for (const [k, p] of [
      ['bandage', 0.4],
      ['bread', 0.25],
      ['water', 0.3],
      ['kit', 0.1],
      ['chalk', 0.3],
      ['oil', 0.15],
      ['coffee', 0.1]
    ])
      if (rnd() < p) give(k, RI(1, 2), c.inv);
    looseMed(c.inv);
    if (rnd() < 0.025) give(rareBlade(), 1, c.inv);
    c.cash = RI(5, 40) * (1 + e.rk * 0.4) * (by === P0 && G.f === 'coll' ? 2 : 1);
    if (e.boss) {
      give('tool1', 1, c.inv);
    }
  } else {
    c.skin = BEASTS[e.k].drop;
    beastDied(e, c, by);
  }
  corpses.push(c);
  if (corpses.length > 30) corpses.shift();
  credit(e, by);
  if (by === P0) {
    G.kills++;
    addXp(e.man ? 18 + e.rk * 14 + (e.ldr ? 20 : 0) : Math.min(170, 6 + e.max * 0.25));
    if (e.man && lucky()) give(pick(['bandage', 'water', 'aspirin', 'oil']), 2, c.inv);
    if (e.man && e.stray === tick) rep(e.f, -3);
    else if (e.man) {
      rep(e.f, -7);
      for (const o of FK) if (relOf(o, e.f) < 0) rep(o, 2);
    }
    luckBag(c.inv);
  }
}
const rep = (f, n) => {
  if (isOut(f)) return;
  if (n > 0) {
    const O = (G.rowe ??= {}),
      v = n * (G.rep[f] > 40 ? 0.62 : 0.75) + (O[f] || 0);
    n = Math.floor(v);
    O[f] = v - n;
  }
  G.rep[f] = clamp(G.rep[f] + n, -100, 100);
}; // trust comes slowly, and slower the more of it there is
let lastHit = '',
  lastGun = null;
function hurtMe(d, limb, pen = 0, why = '') {
  if (G.dead) return;
  if (limb === 'head' && S.hat && G.head) {
    if (pen < 1 && S.hat > 20 && d > 4) foley('helmet', 1.2);
    G.head.cond = Math.max(0, G.head.cond - d * 0.12);
  }
  d *=
    1 -
    clamp(
      (S.armor * (limb === 'head' ? 0.22 : 1) + (limb === 'head' ? S.hat || 0 : 0)) * (1 - pen * (S.tough ?? 1)),
      0,
      S.big ? 90 : 85
    ) /
      100;
  d *= woundMul(why);
  d = fairHit(limb, d);
  lastHit = why;
  const cut = bleedOdds(limb); // judged on the part as it was before this hit
  wearLimb(limb, d);
  if (d > 6 && rnd() < cut) G.bleed = Math.min(6, G.bleed + d / 22);
  if (G.suit) wearSuit(G.suit, d);
  shake = Math.min(12, shake + d * 0.3);
  red = 0.5;
  sfx('hit');
  buzz(45);
  if (d > 5 && (SET.blood ?? 1))
    for (let i = 0; i < 2; i++)
      scr.push({ x: rnd() < 0.5 ? R(0, 0.22) : R(0.78, 1), y: R(0, 1), s: R(60, 150), n: RI(0, 5), l: 2.4 });
  if (d > 5)
    for (let i = 0; i < 7; i++)
      drops.push({
        x: G.x,
        y: G.y,
        z: 34,
        vx: R(-110, 110),
        vy: R(-110, 110),
        vz: R(10, 80),
        c: '#5e0d0b',
        s: R(1, 2.6)
      });
  if (scr.length > 8) scr.splice(0, scr.length - 8);
  checkDead(why);
}
function envHurt(d, limb, why) {
  hurtMe(d * hazMul(why) * (1 - clamp(S.env, 0, 80) / 100), limb, 1, why);
}
function checkDead(why) {
  if (G.dead) return;
  const k = ['head', 'torso'].find(k => !(G.limb[k].w > 0) && G.limb[k].hp <= 0);
  if (k) {
    if (DEVR) return labFell();
    G.dead = 1;
    running = false;
    onDeath(why, k);
  }
}

/* ---------- controls ---------- */
const inp = { mx: 0, my: 0, ax: 0, ay: 0, fire: 0, mouse: 0, walk: 0 },
  keys = {};
let moving = 0,
  cool = 0,
  reload = 0,
  jammed = false,
  shake = 0,
  red = 0,
  trail = [],
  air = 4,
  chalks = [],
  camx = 0,
  camy = 0,
  runOn = false,
  tick = 0;
function tryFire() {
  if (using || mel) return;
  const g = gun();
  if (!g || cool > 0) return;
  if (reload > 0) return rlStop(g);
  if (inJar(G.x, G.y)) {
    note('Nothing fires inside a Bell Jar.');
    cool = 0.8;
    return;
  }
  if (jammed) {
    cool = 0.4;
    sfx('click');
    note('Jammed. Tap Reload to clear it.');
    return;
  }
  if (g.mag <= 0) {
    cool = 0.3;
    sfx('click');
    startReload();
    return;
  }
  const D = GUNS[g.k];
  g.mag--;
  cool = D.rate * (1 - g.up.mech * 0.08);
  const arm = soundPc('arms'),
    sd2 = g.up.st ? 0.5 : 1,
    sp =
      (D.spread * AM[g.am].sp * (D.pel ? 0.35 : 1) * Math.max(0.25, 1 - g.up.opt * 0.15) +
        (1 - arm) * 0.19 * sd2 +
        aimWound() * sd2) *
        (stance ? 0.34 - 0.2 * clamp(steady, 0, 1) : 1) +
      (moving / 5000) * sd2 +
      ((100 - g.parts.barrel) / 2200) * (stance ? 0.4 : 1);
  fire(G, g, G.ang + R(-1, 1) * sp * scopeK(g), P0);
  shake = Math.min(8, shake + (D.dmg > 40 || D.pel ? 5 : 1.6));
  for (const p of PK) if (rnd() < (D.auto ? 0.06 : 0.13)) g.parts[p] = Math.max(1, g.parts[p] - 1);
  if (rnd() < jamOf(g)) {
    jammed = true;
    sfx('click');
  }
  for (const e of ents)
    if (!e.tgt && hyp(e.x - G.x, e.y - G.y) < (g.up.qt || GUNS[g.k].qt ? 210 : 520) && foe(e, P0)) {
      e.tgt = P0;
      e.mem = 5;
      e.lx = G.x;
      e.ly = G.y;
    }
}
const reloadT = g => (1.2 + GUNS[g.k].mag * 0.018 + (GUNS[g.k].kg > 5 ? 1.5 : 0)) * (1 - (g.up.rl || 0));
function startReload() {
  const g = gun();
  if (!g || reload > 0) return;
  if (jammed) return rlBegin(g, 1);
  const D = GUNS[g.k];
  if (g.mag >= magOf(g)) return;
  const c = D.cal;
  if (!count('a' + c + g.am)) {
    const o = ['s', 'h', 'o', 'm', 't'].find(q => count('a' + c + q));
    if (!o) return note('No ' + CAL[c] + ' rounds left.');
    if (g.mag > 0) {
      give('a' + c + g.am, g.mag);
      g.mag = 0;
    }
    g.am = o;
  }
  rlBegin(g);
}
function endReload() {
  if (jammed) {
    jammed = false;
    return;
  }
  const g = gun();
  if (!g) return;
  if (RL?.one) {
    // the shells went in one by one on the way here
    while (!RL.cut && RL.got < RL.n) rlPut(g);
    const shot = RL.cut;
    RL = null;
    if (shot) tryFire();
    return;
  }
  const D = GUNS[g.k],
    k = 'a' + D.cal + g.am,
    n = Math.min(magOf(g) - g.mag, count(k));
  take(k, n);
  g.mag += n;
  stats();
}
function throwChalk() {
  if (!take('chalk')) return note('Your scrap bag is empty. Gather sticks or scrap to fill it.');
  stats();
  chalks.push({ x: G.x, y: G.y, vx: Math.cos(G.ang) * 430, vy: Math.sin(G.ang) * 430, l: 0.55 });
}
function interact() {
  // nearest useful thing
  let best = null,
    bd = 58;
  const tryIt = (x, y, o, b = 0) => {
    const d = hyp(x - G.x, y - G.y) - b;
    if (d < bd) {
      bd = d;
      best = o;
    }
  };
  for (const e of ents)
    if (e.role && !e.tur && !hostile(e.f) && !(e.mad > 0))
      tryIt(
        e.x,
        e.y,
        {
          t: 'talk',
          e,
          l:
            e.role === 'gate'
              ? 'Talk to the portal master'
              : e.role === 'robo'
                ? 'Talk to the tech vendor'
                : e.role === 'leader'
                  ? 'Talk to ' + e.nm
                  : 'Talk: ' + e.role
        },
        e.role === 'leader' ? 34 : 8
      );
  for (const c of corpses)
    if (c.inv.length || c.cash || c.skin)
      tryIt(c.x, c.y, {
        t: 'loot',
        c,
        l: c.skin
          ? (!bestKnife() && c.inv.length
              ? 'Search '
              : bestKnife()
                ? 'Skin '
                : count('knife')
                  ? 'Knife is blunt: '
                  : 'Needs a knife: ') + c.name
          : 'Search'
      });
  for (const c of chests)
    if (!G.used[c.id] && !(G.marks || []).some(m => m.id === c.id))
      tryIt(c.x, c.y, { t: 'chest', c, l: c.plate !== undefined ? 'Open strongbox' : HIDE_[hideOf(c)][1] });
  for (const s of nearSnags())
    if (s.dr && live(s) && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound)
      tryIt(s.x, s.y, { t: 'drift', s, l: 'Take drift' });
  for (const m of G.marks || [])
    tryIt(m.x, m.y, { t: 'mark', m, l: TIER[m.tier].n + ' stash: ' + HIDE_[hideOf(m)][1].toLowerCase() }, 12);
  offerActions(tryIt);
  const L = mid(baseOf('lock'));
  tryIt(L.x, L.y, { t: 'wheel', l: 'Wheelhouse door' });
  return best;
}

/* ---------- the loop ---------- */
function update(dt) {
  tick += dt;
  weather(dt);
  G.t += dt * 1.5;
  if (G.t >= 1440) {
    G.t -= 1440;
    G.day++;
    war(6);
  }
  // needs
  G.food = Math.max(0, G.food - dt * 0.055 * mk() * (1 + S.hunger));
  G.water = Math.max(0, G.water - dt * 0.08 * mk() * (1 + S.thirst));
  G.rest = Math.max(0, G.rest - dt * 0.045 * mk());
  G.silt = clamp(G.silt + dt * (S.loose * 0.35 - S.silt), 0, 100);
  if (G.bleed > 0) {
    wearLimb('torso', G.bleed * 0.28 * dt);
    G.bleed = Math.max(0, G.bleed - dt * (0.03 + Math.max(0, S.bleed) * 0.15));
    if (rnd() < dt * G.bleed) fx.push({ t: 'bl', x: G.x + R(-5, 5), y: G.y + R(-5, 5), l: 20, s: R(1.5, 3.5) });
  }
  if (G.food <= 0 || G.water <= 0) wearLimb('torso', dt * 0.6 * mk());
  if (G.silt >= 75 && G.silt < 90) {
    lastHit = 'silt sickness';
    wearLimb('torso', dt * 0.16 * mk());
  }
  if (G.silt >= 90) {
    lastHit = 'silt sickness';
    wearLimb('torso', dt * 0.55 * mk());
  }
  let heal = S.regen + (G.food > 60 && G.water > 60 && !G.bleed ? 0.05 : 0);
  limbTick(dt, heal);
  concTick(dt);
  checkDead(G.silt > 80 ? 'silt sickness' : G.water <= 0 ? 'thirst' : G.food <= 0 ? 'hunger' : 'blood loss');
  if (G.dead) return;
  // move
  let mx = inp.mx,
    my = inp.my;
  if (keys.up) my -= 1;
  if (keys.down) my += 1;
  if (keys.left) mx -= 1;
  if (keys.right) mx += 1;
  let m = hyp(mx, my);
  if (m > 1) {
    mx /= m;
    my /= m;
    m = 1;
  }
  if (stance && !inp.mouse) {
    crossMove(mx, my, dt);
    steady = m > 0.06 ? 0 : steady + dt;
    mx = my = m = 0;
  } else if (stance) steady += moving < 5 ? dt : -steady;
  else steady = 0;
  if (keys.walk) {
    mx *= 0.4;
    my *= 0.4;
    m *= 0.4;
  }
  {
    const q = hyp(mx, my);
    if (q > 0.01) {
      const [a, b] = unvec(mx, my),
        d = hyp(a, b);
      mx = (a / d) * q;
      my = (b / d) * q;
    }
  }
  const legs = soundPc('legs'),
    over = Math.max(0, S.kg - S.carry) + S.crowd * 3,
    run = (runOn || (keys.run && !winded)) && G.stam > 1 && m > 0.7 && over < 12;
  let v =
    154 *
    (1 + S.speed / 100) *
    (HOLS ? 1.05 : 1) *
    (0.32 + 0.68 * legs) *
    (G.snare > 0 ? 0.5 : 1) *
    suitMove() *
    (G.rest < 10 ? 0.9 : 1) *
    (over > 0 ? Math.max(0.3, 0.8 - over * 0.03) : 1) *
    (run ? 1.6 : 1) *
    (stance ? 0.46 : strafe && !run ? 0.86 : 1) *
    (using ? (using.low ? 0.12 : 0.5) : 1) *
    (mel ? 0.45 : 1);
  if (G.stam <= 1) runOn = false;
  G.stam = clamp(
    G.stam +
      dt *
        (run
          ? -15 - over
          : (8 + S.stam * 0.25) *
            (G.rest < 15 ? 0.4 : 1) *
            (G.silt >= 25 ? 0.65 : 1) *
            (G.food <= 0 || G.water <= 0 ? 0.5 : 1) *
            (inJar(G.x, G.y) ? 0 : 1)),
    0,
    100 + S.stam
  );
  G.x += mx * v * dt;
  G.y += my * v * dt;
  moving = m * v;
  G.step = (G.step || 0) + moving * dt;
  // aim
  lockT -= dt;
  if (lockT <= 0) {
    lockT = 0.1;
    const o = target;
    target = inp.mouse || stance ? null : aimAt();
    if (target !== o && target) target.lockT = 0;
  }
  if (target) {
    if (target.hp <= 0) target = null;
    else target.lockT = (target.lockT || 0) + dt * 6;
  }
  const turnTo = a => {
    const d = Math.atan2(Math.sin(a - G.ang), Math.cos(a - G.ang));
    G.ang += d * Math.min(1, dt * 16);
  };
  stanceTick(dt);
  if (stance && cross) turnTo(Math.atan2(cross.y - G.y, cross.x - G.x));
  else if (inp.mouse) {
    const p = iso(G.x, G.y, 36 + stairLift(G.x, G.y)),
      c = camIso(),
      [a, b] = unvec((inp.ax - vw / 2) / zoom + c[0] - p[0], (inp.ay - vh / 2) / zoom + c[1] - p[1]);
    G.ang = Math.atan2(b, a);
  } else if (hyp(inp.ax, inp.ay) > 0.15) {
    const [a, b] = unvec(inp.ax, inp.ay);
    G.ang = Math.atan2(b, a);
    if (target) {
      const q = Math.atan2(target.y - G.y, target.x - G.x) - G.ang,
        d = Math.atan2(Math.sin(q), Math.cos(q));
      if (Math.abs(d) < 0.3) G.ang += d;
    }
  } else if (target) turnTo(Math.atan2(target.y - G.y, target.x - G.x));
  else if (m > 0.1 && !strafe) turnTo(Math.atan2(my, mx));
  fireT -= dt;
  goreTick(dt);
  cool -= dt;
  if (reload > 0) {
    reload -= dt;
    rlTick();
    if (reload <= 0 && RL) endReload();
  }
  if (inp.fire) tryFire();
  snagTick(dt);
  collide(G, 11);
  if (!G.in) {
    G.x = clamp(G.x, 0, W);
    G.y = clamp(G.y, 0, H);
  }
  for (const e of ents) think(e, dt);
  ents = ents.filter(e => e.hp > 0);
  for (const c of corpses) c.l -= dt;
  corpses = corpses.filter(c => c.l > 0);
  // bullets
  for (const b of bullets) {
    const n = 4;
    for (let i = 0; i < n && b.left > 0; i++) {
      const px = b.x,
        py = b.y;
      b.x += (b.vx * dt) / n;
      b.y += (b.vy * dt) / n;
      b.z += ((b.vz || 0) * dt) / n;
      b.left -= (b.v * dt) / n;
      if (crateShot(b)) {
        b.left = 0;
        break;
      }
      {
        let hit = '',
          hx = b.x,
          hy = b.y;
        for (const q of [0.34, 0.67, 1]) {
          const x = px + (b.x - px) * q,
            y = py + (b.y - py) * q;
          hit = stopsAt(x, y, b.z);
          if (hit) {
            hx = px + (b.x - px) * (q - 0.34);
            hy = py + (b.y - py) * (q - 0.34);
            break;
          }
        }
        if (hit) {
          b.left = 0;
          struck(hx, hy, b.z, hit);
          break;
        }
      }
      if (inJar(b.x, b.y)) {
        b.left -= 60;
      }
      if (b.owner !== P0 && hyp(b.x - G.x, b.y - G.y) < 12 && Math.abs(b.z - hill(G.x, G.y) - 34) < 30) {
        if (b.owner.man && !b.owner.bot && (hostile(b.owner.f) || b.owner.mad > 0)) {
          if (rnd() < coverOf(G.x, G.y, b.owner.x, b.owner.y, stance)) {
            caught(b);
            break;
          }
          const q = rnd();
          hits.push({ a: Math.atan2(-b.vy, -b.vx), l: 0.9 });
          lastGun = b.owner.g?.k;
          if (b.owner.elite) eliteShot = b.owner;
          hurtMe(
            b.dmg * (G.f === 'coll' || G.f === 'meri' ? 0.9 : 1),
            q < 0.1 ? 'head' : q < 0.55 ? 'torso' : q < 0.78 ? 'arms' : 'legs',
            b.ap,
            FACTIONS[b.owner.f].name
          );
          b.left = 0;
          break;
        }
      }
      for (const e of ents)
        if (
          e !== b.owner &&
          e.hp > 0 &&
          !e.sub &&
          hyp(b.x - e.x, b.y - e.y) < e.r + 3 &&
          Math.abs(b.z - hill(e.x, e.y) - 30) < 36 &&
          !(b.owner.man && e.f === b.owner.f && !e.crew && !b.owner.crew) &&
          !(e.crew && b.owner === P0) &&
          !(b.owner.crew && !foe(b.owner, e))
        ) {
          if (b.owner === P0 && whizzes(b, e)) continue;
          if (
            e.man &&
            rnd() < coverOf(e.x, e.y, b.owner === P0 ? G.x : b.owner.x, b.owner === P0 ? G.y : b.owner.y, e.low)
          ) {
            caught(b);
            break;
          }
          hitv = [b.vx, b.vy];
          const head = rnd() < 0.1 + (b.cr || 0);
          if (head && b.owner === P0) sfx('tick', 1.6);
          hurt(e, b.dmg * (head ? 2.2 : 1), b.owner, b.ap);
          hitv = null;
          b.left = 0;
          break;
        }
    }
  }
  bullets = bullets.filter(b => b.left > 0);
  for (const c of chalks) {
    c.l -= dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    if (stopsAt(c.x, c.y, (c.z0 ??= hill(G.x, G.y)) + 30)) c.l = 0;
    if (c.l <= 0) {
      puff(c.x, c.y, '#b9b4aa', 8);
      foley('thump', 0.42);
      let n = 0;
      for (const s of nearSnags())
        if (live(s) && hyp(s.x - c.x, s.y - c.y) < SNAGS[s.k].r + 75) {
          s.show = 30;
          if (!TINY[s.k] && !n++) note(SNAGS[s.k].name);
        }
      scrapLands(c.x, c.y);
      if (c.veil) breakVeil(c.veil);
      veilHit(c.x, c.y);
    }
  }
  chalks = chalks.filter(c => c.l > 0);
  for (const f of fx) {
    f.l -= dt;
    if (f.vx) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }
  fx = fx.filter(f => f.l > 0);
  if (fx.length > 260) fx.splice(0, fx.length - 260);
  useTick(dt);
  sysTick(dt);
  for (const w of waves) w.l -= dt;
  waves = waves.filter(w => w.l > 0);
  populate(dt);
  guardStashes();
  turnTick(dt);
  warT -= dt;
  if (warT < 0) {
    warT = 40;
    war(1);
  }
  shake *= 0.86 ** (PACE.step * 60);
  red = Math.max(0, red - dt);
  trail.push([G.x, G.y, tick]);
  while (trail.length && tick - trail[0][2] > 2.2) trail.shift();
}
const caught = b => {
  b.left = 0;
  const x = b.x - b.vx * 0.018,
    y = b.y - b.vy * 0.018;
  puff(x, y, '#b9a98c', 7);
  puff(x, y, '#ffd98a', 2);
  fx.push({ t: 'sm', x, y, z: 22, l: 0.6 });
  if (hyp(b.x - G.x, b.y - G.y) < 520) foley('wood', 0.5);
};
let warT = 40;
function war(n) {
  if (!war.L) war.L = blocks.filter(b => !b.silt);
  const held = {};
  for (const k in G.own) if (G.own[k]) held[G.own[k]] = (held[G.own[k]] || 0) + 1;
  while (n--) {
    const b = pick(war.L),
      k = b.c + ',' + b.r,
      me = G.own[k],
      q = pick([
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]),
      o = G.own[b.c + q[0] + ',' + (b.r + q[1])];
    if (!b.f && me && rnd() < 0.05 && held[me] > 5) {
      G.own[k] = '';
      continue;
    }
    if (!b.f && o && !me) {
      if (held[o] < 26 && rnd() < 0.3) {
        G.own[k] = o;
        held[o]++;
      }
      continue;
    }
    if (!b.f && o && o !== me && relOf(o, me) < 1 && rnd() < 0.7) G.own[k] = o;
  }
}
function snagTick(dt) {
  let inside = false;
  for (const s of G.snags) {
    if (s.show > 0) s.show -= dt;
    const D = SNAGS[s.k],
      dx = s.x - G.x,
      dy = s.y - G.y,
      d = hyp(dx, dy);
    if (d > 400) continue;
    if (s.k === 'press') {
      const c = (tick + s.ph) % 2.6;
      if (c < (s.last ?? 0)) {
        ring(s.x, s.y, D.r, '#ff8a6b');
        sfx('press', clamp(1 - d / 500, 0.1, 1));
        if (d < 500) shake = Math.max(shake, 7 * (1 - d / 500));
        if (d < D.r) envHurt(58, pick(['torso', 'legs', 'arms']), 'a Collar Press');
        for (const e of ents) if (hyp(e.x - s.x, e.y - s.y) < D.r) hurt(e, 90);
      }
      s.last = c;
    }
    if (d > D.r) {
      if (s.k === 'shift') s.on = 0;
      continue;
    }
    if (d < D.r && !s.hot) {
      s.show = Math.max(s.show, 6);
    }
    if (s.k === 'under') {
      const f = 78 * (1 - (d / D.r) * 0.45);
      G.x += (dx / (d || 1)) * f * dt;
      G.y += (dy / (d || 1)) * f * dt;
      if (d < 45) envHurt(dt * 18, 'torso', 'an Undertow');
    }
    if (s.k === 'jar') {
      inside = true;
      if (air <= 0) envHurt(dt * 22, 'head', 'a Bell Jar');
    }
    if (s.k === 'loom' && moving > 72) {
      envHurt(dt * 38, 'legs', 'the Loom');
      G.bleed = Math.min(5, G.bleed + dt * 1.2);
    }
    if (s.k === 'shift') {
      s.on = (s.on || 0) + dt;
      if (s.on > 2.2 && trail.length) {
        const q = trail[0];
        s.gx = q[0];
        s.gy = q[1];
        if (hyp(q[0] - G.x, q[1] - G.y) < 20) envHurt(dt * 60, 'torso', 'your Second Shift');
      }
    }
    if (s.k === 'high') {
      const lvl = Math.sin(tick * 0.8 + s.ph);
      if (lvl > 0) {
        G.silt = Math.min(100, G.silt + dt * 9 * lvl * (1 - clamp(S.env, 0, 80) / 100));
        G.x -= dx * 0.2 * dt;
        envHurt(dt * 7 * lvl, 'legs', 'High Water');
      }
    }
    if (s.k === 'lamp' && d < 26 && !(s.cd > tick)) {
      const o = pick(G.snags.filter(q => q.k === 'lamp' && q !== s));
      if (o) {
        s.cd = o.cd = tick + 4;
        G.x = o.x + 34;
        G.y = o.y;
        camx = G.x;
        camy = G.y;
        envHurt(16, 'arms', 'a Lamplighter');
        red = 0;
        note('You step out from under a different lamp.');
        sfx('chalk');
      }
    }
  }
  air = inside ? air - dt : Math.min(4, air + dt * 2);
}
/* ---------- the Turn: sirens, then it builds, blows and dies away ---------- */
const DAYSEC = 960, // one day on the clock, in seconds of play
  TURN = {
    len: 140, // seconds from the first wind to the last
    up: 30, // of those, how long it builds
    down: 30, // and how long it dies away
    soft: 0.5, // how hard it hits while it does either
    days: [1, 3], // from the start of one to the start of the next
    nerve: [0.03, 0.73], // P/S a second under a roof and in the open: 3 and 80 over the whole of it
    beasts: 0.0055 // chance a second that it takes an animal caught outside: a little under half of them each time
  };
const turnGap = () => R(TURN.days[0], TURN.days[1]) * DAYSEC - TURN.len;
const turnPhase = () =>
  G.turn !== 2 ? '' : G.nextTurn > TURN.len - TURN.up ? 'build' : G.nextTurn > TURN.down ? 'peak' : 'ease';
function turnForce() {
  // how much of the storm there is to see and hear: 0 to 1, up over the build and down again at the end
  if (G.turn !== 2) return 0;
  return clamp(Math.min((TURN.len - G.nextTurn) / TURN.up, G.nextTurn / TURN.down), 0, 1);
}
const turnHit = () => ({ build: TURN.soft, peak: 1, ease: TURN.soft })[turnPhase()] || 0;
const turnSay = (name, o) => eventBus.emit('audio:event', { name: 'world:' + name, ...o });
function turnTick(dt) {
  const was = turnPhase();
  G.nextTurn -= dt;
  if (G.turn === 0 && G.nextTurn < turnWarn()) {
    G.turn = 1;
    note(`Sirens. The Turn is ${Math.round(G.nextTurn)} seconds away: get inside four walls.`, 6);
    sfx('siren');
    turnSay('turn_warning', { seconds_left: Math.round(G.nextTurn) });
  }
  if (G.turn === 1 && G.nextTurn <= 0) {
    G.turn = 2;
    G.nextTurn = TURN.len;
    sfx('siren');
    turnSay('turn_start', { build_s: TURN.up });
  }
  if (G.turn === 2) {
    const now = turnPhase(),
      hit = turnHit();
    if (was === 'build' && now === 'peak') turnSay('turn_peak');
    if (was === 'peak' && now === 'ease') turnSay('turn_ease', { ease_s: TURN.down });
    shake = Math.max(shake, 2.5 * turnForce());
    if (!sheltered(G.x, G.y)) {
      turnHurt(dt * hit);
      if (G.dead) return;
      if (!inPower()) G.silt = Math.min(100, G.silt + dt * 4 * hit);
    }
    for (const e of ents) if (!e.man && !e.boss && !sheltered(e.x, e.y) && rnd() < dt * TURN.beasts * hit) hurt(e, 999);
    if (G.nextTurn <= 0) {
      G.turn = 0;
      G.nextTurn = turnGap();
      turnSay('turn_end');
      placeSnags();
      trail = [];
      const n = {};
      for (const c of chests) if (G.used[c.id] && (c.plate !== undefined || rnd() < 0.55)) n[c.id] = 1;
      G.used = n;
      war(8);
      afterTurn();
    }
  }
}

/* ---------- effects ---------- */
const puff = (x, y, c, n) => {
  while (n--) fx.push({ t: 'p', x, y, vx: R(-70, 70), vy: R(-70, 70), l: R(0.15, 0.5), c, s: R(1.5, 4) });
};
const ring = (x, y, r, c) => fx.push({ t: 'r', x, y, r, l: 0.4, c });
let AC = null,
  noise = null;
function sfx(k, v = 1) {
  if (!AC || !G.vol || AC.state !== 'running') return;
  const t = AC.currentTime,
    g = AC.createGain();
  g.connect(busTo('fx'));
  const nz = (f, d, a, ty = 'lowpass') => {
    const s = AC.createBufferSource(),
      q = AC.createBiquadFilter();
    s.buffer = noise;
    q.type = ty;
    q.frequency.value = f;
    s.connect(q);
    const h = AC.createGain();
    q.connect(h);
    h.connect(g);
    h.gain.setValueAtTime(a * v, t);
    h.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.start(t, rnd());
    s.stop(t + d);
  };
  const tn = (f, f2, d, a, ty = 'sine') => {
    const o = AC.createOscillator();
    o.type = ty;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + d);
    const h = AC.createGain();
    o.connect(h);
    h.connect(g);
    h.gain.setValueAtTime(a * v, t);
    h.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.start(t);
    o.stop(t + d);
  };
  ({
    shot: () => {
      nz(3800, 0.05, 0.5, 'highpass');
      nz(1500, 0.15, 0.7);
      tn(170, 48, 0.1, 0.6, 'triangle');
      nz(420, 0.55, 0.16);
    },
    crack: () => {
      nz(4500, 0.07, 0.6, 'highpass');
      nz(1900, 0.24, 0.85);
      tn(130, 36, 0.18, 0.8, 'triangle');
      nz(320, 1.1, 0.26);
    },
    boom: () => {
      nz(2600, 0.08, 0.7);
      nz(700, 0.32, 1.1);
      tn(105, 28, 0.26, 1, 'triangle');
      nz(240, 1, 0.3);
    },
    thud: () => {
      nz(420, 0.1, 0.5);
      tn(120, 52, 0.09, 0.35);
    },
    meat: () => {
      nz(520, 0.2, 0.75);
      nz(1300, 0.1, 0.3);
      tn(85, 34, 0.24, 0.55);
    },
    tick: () => {
      nz(900, 0.045, 0.3);
      tn(210, 90, 0.05, 0.22, 'triangle');
    },
    brass: () => nz(R(2300, 3000), 0.03, 0.05, 'bandpass'),
    step: () => nz(260, 0.07, 0.2),
    hit: () => tn(160, 60, 0.15, 0.4, 'triangle'),
    click: () => {
      nz(1500, 0.035, 0.3);
      tn(190, 95, 0.04, 0.16, 'triangle');
    },
    chalk: () => nz(3000, 0.12, 0.12, 'highpass'),
    press: () => tn(75, 28, 0.4, 0.7),
    bell: () => tn(620, 590, 1.4, 0.25),
    siren: () => tn(300, 520, 3, 0.16, 'sawtooth'),
    thunder: () => nz(140, 2.6, 0.9),
    ping: () => {
      nz(900, 0.03, 0.3);
      tn(190, 120, 0.06, 0.22, 'triangle');
    },
    get: () => {
      nz(520, 0.06, 0.34);
      tn(150, 90, 0.07, 0.26, 'triangle');
    }
  })[k]?.();
}
function audioOn() {
  if (AC) {
    AC.resume?.();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    noise = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  } catch {
    AC = null;
  }
}
const buzz = n => {
  try {
    padBuzz(n);
    navigator.vibrate?.(n);
  } catch (e_) {
    oops(e_, 'game');
  }
};

/* ---------- drawing ---------- */
const cv = document.getElementById('cv');
let X = cv.getContext('2d', { alpha: false });
let vw = 0,
  vh = 0,
  dpr = 1,
  zoom = 1,
  zoomBy = 1, // how close the player has chosen to be, and how far the finished picture is stretched on the way there: zoom.js
  zoomSeen = 1;
function size() {
  vw = LW;
  vh = LH;
  dpr = Math.min(typeof resOf === 'function' ? resOf() : 1.3, DPR());
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  zoom = zoomFor();
}
const zoomFor = () => {
  const s = U / UA,
    w = vw * s,
    h = vh * s;
  return (
    ((h < 560 && w > h ? clamp(w / 800, 0.98, 1.3) : clamp(Math.max(w, h) / 640, 1.22, 1.85)) / s) *
    (G?.in && !ROOMS[G.in.r].fl ? 1.28 : 1) *
    zoomBy
  );
}; // the city stays the same size whatever the interface does; closer in for the tutorial hall
addEventListener('resize', () => size());
const cache = new Map(),
  CS = matchMedia('(pointer:coarse)').matches ? 1.45 : 2; // pixels of ground to one street unit

const LOTSHEET = {
  woods: () => TWOOD(),
  orchard: () => TMEAD(),
  field: () => TPLOW(),
  mire: () => TMIRE(),
  barn: () => TDIRT(),
  farm: () => TDIRT()
}; // what a lot is made of, where its kind alone does not say
const GROUND = {
  park: ['#4a5138', 1],
  green: ['#53553d', 1],
  woods: ['#41482f', 1],
  grave: ['#4a5140', 1],
  chapel: ['#4c5342', 1],
  creek: ['#4d5139', 1],
  pond: ['#4a5138', 1],
  approach: ['#565a45', 1],
  square: ['#6b625b', 2],
  hall: ['#6b645e', 2],
  campus: ['#515a40', 3],
  lot: ['#4d4a4c', 0],
  orchard: ['#474a34', 1],
  field: ['#5b5538', 1],
  barn: ['#544a38', 1],
  farm: ['#50503a', 1],
  mire: ['#46483a', 1],
  mall: ['#4d4a4c', 0]
};
// A block takes 10 to 50 ms to paint, so what lies ahead of you is painted in small pieces, one or two a frame. blockSteps
// stops for breath at every yield; LAID.over holds what other files lay on top of it. One block is in hand at a time,
// because they all share the same spare sheets
const LAID = { b: null, o: null, it: null, over: [] };
function* wholeBlock(b, o) {
  yield* blockSteps(b, o);
  for (const f of LAID.over) yield* f(o, b);
}
function blockBegin(b) {
  const o = document.createElement('canvas');
  o.width = (CW + 2) * CS;
  o.height = (CH + 2) * CS;
  Object.assign(LAID, { b, o, it: wholeBlock(b, o) });
}
// one piece more; true once the block is finished
function blockStep() {
  let end = true;
  try {
    end = LAID.it.next().done;
  } finally {
    // finished, or it failed: either way it is not tried over and over
    if (end) {
      if (cache.size > 40) {
        const f = cache.keys().next().value;
        cache.delete(f);
        const [c, r] = f.split(',').map(Number),
          z = blocks.find(b => b.c === c && b.r === r);
        if (z) z.wm = 0;
      } /* the one not looked at for longest, and it may be painted ahead again */
      cache.set(LAID.b.c + ',' + LAID.b.r, LAID.o);
      LAID.b = LAID.o = LAID.it = null;
    }
  }
  return end;
}
function chunk(b) {
  // one city block with the streets on its north and west sides, painted once
  const k = b.c + ',' + b.r,
    o = cache.get(k);
  if (o) {
    if (cache.size > 24) {
      cache.delete(k);
      cache.set(k, o);
    }
    return o;
  }
  // wanted this very moment: finish what is in hand, then this one
  if (LAID.b) while (!blockStep());
  if (!cache.has(k)) {
    blockBegin(b);
    while (!blockStep());
  }
  return cache.get(k);
}
// the same, a piece at a time: true while there is more to do
function blockAhead(b) {
  if (cache.has(b.c + ',' + b.r)) {
    chunk(b); // whatever is laid on a finished block
    return false;
  }
  if (LAID.b) blockStep();
  else blockBegin(b);
  return true;
}
function* blockSteps(b, o) {
  const g = o.getContext('2d');
  g.scale(CS, CS);
  let q = b.c * 97 + b.r * 31 + 7;
  const rr = () => (q = (q * 16807) % 2147483647) / 2147483647,
    r2 = (a, z) => a + rr() * (z - a),
    camp = b.f || b.an;
  for (let i = 0; i < 5; i++) rr();
  const blot = (x, y, w, h, c, a) => {
    const p = g.createRadialGradient(0, 0, 0, 0, 0, 40);
    p.addColorStop(0, c + a);
    p.addColorStop(1, c + '00');
    g.save();
    g.translate(x, y);
    g.scale(w / 40, h / 40);
    g.fillStyle = p;
    g.fillRect(-40, -40, 80, 80);
    g.restore();
  };
  // wet asphalt: cool, blotched, patched
  const rur = b.c > OLDC;
  const from = (t, x, y, w, h) => {
    // the sheets lie fixed to the city, so they carry on from one block to the next
    g.save();
    g.translate(ST - b.x, ST - b.y);
    g.fillStyle = patOf(g, t);
    g.fillRect(x + b.x - ST, y + b.y - ST, w, h);
    g.restore();
  };
  from(rur ? TDIRT() : TROAD(), 0, 0, CW + 2, CH + 2);
  for (let i = 0; i < 16; i++) {
    const x = r2(0, CW),
      y = r2(0, CH),
      w = r2(40, 130),
      h = r2(30, 90);
    blot(
      clamp(x, w, CW - w),
      clamp(y, h, CH - h),
      w,
      h,
      /* whole blots only: one cut off at the edge of a tile shows as a line down the street */ rr() < 0.5
        ? rur
          ? '#2e281f'
          : '#2c2d35'
        : rur
          ? '#6d6350'
          : '#66636a',
      '3c'
    );
  }
  yield;
  if (rur) {
    g.strokeStyle = '#2f291f88';
    g.lineWidth = 9;
    for (const e of [34, 66]) {
      g.beginPath();
      g.moveTo(e, 0);
      g.bezierCurveTo(e + 7, CH * 0.3, e - 7, CH * 0.7, e, CH + 2);
      g.moveTo(0, e);
      g.bezierCurveTo(CW * 0.3, e + 7, CW * 0.7, e - 7, CW + 2, e);
      g.stroke();
    }
  }
  for (let i = 0; i < 4; i++) {
    const v = rr() < 0.5;
    const w = r2(20, 58),
      h = r2(14, 36);
    g.fillStyle = rr() < 0.5 ? '#26252a9c' : '#6a676a5c';
    g.save();
    g.translate(v ? r2(12, 74) : r2(110, CW - 70), v ? r2(110, CH - 70) : r2(12, 74));
    g.beginPath(); // a repair: cut square by hand, sealed round the edge with tar
    g.moveTo(r2(-1.5, 1.5), r2(-1.5, 1.5));
    g.lineTo(w * 0.5, r2(-1.5, 1.5));
    g.lineTo(w + r2(-1.5, 1.5), r2(-1.5, 1.5));
    g.lineTo(w + r2(-1.5, 1.5), h * 0.5);
    g.lineTo(w + r2(-1.5, 1.5), h + r2(-1.5, 1.5));
    g.lineTo(r2(-1.5, 1.5), h + r2(-1.5, 1.5));
    g.closePath();
    g.fill();
    g.lineJoin = 'round';
    g.strokeStyle = '#151417a8';
    g.lineWidth = r2(1.4, 2.4);
    g.stroke();
    g.restore();
  }
  yield;
  const crackle = (x, y, n) => {
    g.beginPath();
    g.moveTo(x, y);
    let a = rr() * 6;
    for (let j = 0; j < n; j++) {
      a += r2(-0.8, 0.8);
      g.lineTo((x += Math.cos(a) * r2(6, 17)), (y += Math.sin(a) * r2(6, 17)));
    }
    g.stroke();
  };
  g.strokeStyle = '#232226aa';
  g.lineWidth = 1;
  for (let i = 0; i < 4; i++) rr() < 0.5 ? crackle(r2(8, 92), r2(0, CH), 6) : crackle(r2(0, CW), r2(8, 92), 6);
  if (b.c - bankAt(b.r) === 0 || (b.r === 24 && b.c > 4)) {
    const v = b.c - bankAt(b.r) === 0;
    for (const e of [36, 60]) {
      g.fillStyle = '#2b2a2d';
      v ? g.fillRect(e - 2, 0, 6, CH + 2) : g.fillRect(0, e - 2, CW + 2, 6);
      g.fillStyle = '#8f8a86';
      v ? g.fillRect(e, 0, 1.6, CH + 2) : g.fillRect(0, e, CW + 2, 1.6);
    }
  } // old trolley rails
  else if (!rur) {
    g.fillStyle = '#c9b06a66';
    for (let i = 112; i < CW; i += 46) if (rr() < 0.82) g.fillRect(i, 49, 22, 2.6);
    for (let i = 112; i < CH; i += 46) if (rr() < 0.82) g.fillRect(49, i, 2.6, 22);
  }
  if (!rur) g.fillStyle = '#d9d0c844';
  else g.fillStyle = '#0000';
  for (let i = 0; i < 6; i++) {
    if (rr() < 0.85) g.fillRect(16 + i * 12, 102 - 9, 6, 16);
    if (rr() < 0.85) g.fillRect(102 - 9, 16 + i * 12, 16, 6);
  }
  yield;
  // kerb and slabs
  const [lot, kind] = GROUND[b.k] || ((b.f || b.an) === 'coll' && ['#4b4735', 1]) || [camp ? '#544d48' : '#55504e', 0];
  g.fillStyle = '#26242699';
  g.fillRect(ST - 15, ST - 15, b.w + 18, b.h + 18);
  const over = kind === 1 || kind === 3 ? 2 : 0; // grass runs right up to the next street, with no sliver of stone left showing
  from(TSLAB(), ST - 12, ST - 12, b.w + 14, b.h + 14);
  g.fillStyle = '#a19a92';
  g.fillRect(ST - 12, ST - 12, b.w + 14, 1.6);
  g.fillRect(ST - 12, ST - 12, 1.6, b.h + 14);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = rr() < 0.5 ? '#00000018' : '#ffffff10';
    const e = Math.floor(rr() * 13) * 25;
    rr() < 0.5 ? g.fillRect(ST + e, ST - 11, 24, 11) : g.fillRect(ST - 11, ST + e, 11, 24);
  }
  g.strokeStyle = '#3a3634';
  g.lineWidth = 0.8;
  for (let i = 0; i < 14; i++) {
    g.beginPath();
    g.moveTo(ST + i * 25, ST - 12);
    g.lineTo(ST + i * 25, ST);
    g.moveTo(ST - 12, ST + i * 25);
    g.lineTo(ST, ST + i * 25);
    g.stroke();
  }
  g.save();
  g.beginPath();
  g.rect(ST, ST, b.w + over, b.h + over);
  g.clip();
  from((LOTSHEET[b.k] || [TYARD, TMEAD, TBRICK, TMEAD][kind])(), ST, ST, b.w + over, b.h + over);
  g.globalAlpha = 0.2; // each kind of place keeps its own cast
  g.fillStyle = lot;
  g.fillRect(ST, ST, b.w + over, b.h + over);
  g.globalAlpha = 1;
  yield;
  for (let i = 0; i < 9; i++)
    blot(
      ST + r2(0, b.w),
      ST + r2(0, b.h),
      r2(40, 120),
      r2(30, 90),
      rr() < 0.55 ? '#191613' : kind === 1 ? '#8a7a48' : '#8a8078',
      '30'
    );
  yield;
  if (kind === 1 || kind === 3) {
    // trodden paths with crumbling edges, and tufts where nobody walks
    const a = ST + b.w * 0.5,
      e = ST + b.h * 0.5,
      cub = (p, q, s, z, u) => {
        const v = 1 - u;
        return v * v * v * p + 3 * v * v * u * q + 3 * v * u * u * s + u * u * u * z;
      },
      way = u => [
        [cub(a, a + 40, a - 60, a, u), cub(ST - 5, ST + 90, e + 40, ST + b.h, u)],
        [cub(ST - 5, ST + 90, ST + 200, ST + b.w, u), cub(e, e - 40, e + 50, e, u)]
      ];
    if (b.k !== 'field' && b.k !== 'mire') {
      g.save();
      g.translate(ST - b.x, ST - b.y);
      seep(
        g,
        patOf(g, TDIRT()),
        s => {
          for (let i = 0; i <= 46; i++)
            for (const [x, y] of way(i / 46))
              dab(s, x + b.x - ST + r2(-3, 3), y + b.y - ST + r2(-3, 3), r2(8, 15), rr());
        },
        0.85
      );
      g.restore();
    }
    for (let i = 0; i < 90; i++) {
      if (i % 30 === 0) yield;
      const x = ST + r2(6, b.w - 2),
        y = ST + r2(6, b.h - 2),
        k = rr(),
        z = r2(0.5, 1.05);
      if (hyp(x - a, y - e) > 30) tuft(g, x, y, k, z);
    }
  } else if (kind === 2) {
    if (b.k === 'square')
      for (const e of [96, 70]) {
        g.strokeStyle = e > 80 ? '#a39a8b88' : '#8a4a3a88';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(ST + b.w / 2, ST + b.h / 2, e, 0, 7);
        g.stroke();
      }
  } else {
    if (b.k === 'lot') {
      g.fillStyle = '#d9d0c844';
      for (let i = 20; i < b.w; i += 42) {
        g.fillRect(ST + i, ST + 8, 2, 58);
        g.fillRect(ST + i, ST + b.h - 66, 2, 58);
      }
    }
    if (camp) {
      g.strokeStyle = '#2f2a2766';
      g.lineWidth = 9;
      for (const e of [120, 142]) {
        g.beginPath();
        g.moveTo(ST + e, ST);
        g.quadraticCurveTo(ST + e + 40, ST + 170, ST + e - 50, ST + b.h);
        g.stroke();
      }
    }
    for (let i = 0; i < 60; i++) {
      if (i % 30 === 0) yield;
      const x = ST + (rr() < 0.5 ? r2(0, 12) : r2(0, b.w)),
        y = ST + (rr() < 0.5 ? r2(0, 12) : r2(0, b.h));
      tuft(g, x, y, rr(), r2(0.35, 0.75)); // weeds, mostly where the lot meets the kerb
    }
  }
  g.restore();
  yield;
  for (let i = 0; i < 7; i++) {
    const px = rr() > 0.5 ? r2(10, 90) : r2(90, CW - 30),
      py = px < 95 ? r2(10, CH - 30) : r2(12, 84),
      pr = r2(10, 30),
      a = rr() * 3;
    puddle(g, px, py, pr, a, rr);
  }
  yield;
  for (let i = 0; i < (kind === 1 || kind === 3 ? 130 : 46); i++) {
    g.save();
    const near_ = rr() < 0.5;
    g.translate(near_ ? r2(80, 100) : r2(0, CW), r2(0, CH));
    g.rotate(rr() * 6);
    g.fillStyle = ['#8c6a34', '#7a3f22', '#9c5a26', '#4a3a30', '#a39a88'][Math.floor(rr() * 5)] + 'b0';
    g.beginPath();
    g.ellipse(0, 0, r2(1.5, 3.4), r2(1, 1.9), 0, 0, 7);
    g.fill();
    g.restore();
  }
  yield;
  for (let i = 0; i < 5; i++) blot(r2(0, CW), r2(0, CH), r2(24, 70), r2(16, 44), '#0d0a0b', '66');
  g.fillStyle = '#2a2829';
  g.beginPath();
  g.arc(72, 210, 10, 0, 7);
  g.fill();
  g.strokeStyle = '#6a6462';
  g.lineWidth = 1;
  for (let i = -6; i < 8; i += 4) {
    g.beginPath();
    g.moveTo(65, 210 + i);
    g.lineTo(79, 210 + i);
    g.stroke();
  }
  g.fillStyle = '#1b1a1c';
  g.fillRect(200, 84, 26, 5);
  g.fillRect(84, 300, 5, 26);
  g.translate(-(b.x - ST), -(b.y - ST));
  yield;
  if (b.f)
    floorLook(
      g,
      { x: b.x + 6, y: b.y + 6, w: b.w - 12 + b.ew, h: b.h - 12 + b.eh, rug: HALLRUG },
      b.f,
      seeded(b.x + 7)
    );
  yield;
  if (b.ad === 'E' || b.ad === 'S' || b.ad === 'Y') {
    const m = baseOf(b.an);
    floorLook(
      g,
      { x: m.x + 6, y: m.y + 6, w: m.w - 12 + m.ew, h: m.h - 12 + m.eh, rug: HALLRUG },
      b.an,
      seeded(m.x + 7)
    );
  }
  for (const h of b.blds || []) {
    yield;
    h.f && HOMELOOK[h.f] && ['hq', 'smith'].includes(h.k)
      ? floorLook(g, { x: h.x, y: h.y, w: h.w, h: h.h, rug: h.rooms[0].rug }, h.f, seeded(h.x + 5))
      : floorOf(g, h, h.st === 'works' ? '#55504d' : h.st === 'glass' || h.st === 'store' ? '#67625c' : '#64503f', rr);
  }
  yield;
  // floors are painted plain; this is the grit trodden into them
  g.save();
  g.beginPath();
  for (const h of b.blds || []) g.rect(h.x, h.y, h.w, h.h);
  if (b.f) g.rect(b.x + 6, b.y + 6, b.w - 12 + b.ew, b.h - 12 + b.eh);
  if (['E', 'S', 'Y'].includes(b.ad)) {
    const m = baseOf(b.an);
    g.rect(m.x + 6, m.y + 6, m.w - 12 + m.ew, m.h - 12 + m.eh);
  }
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = 0.5;
  const grit = g.createPattern(GRAINS.soil, 'repeat');
  grit.setTransform?.(new DOMMatrix().scale(0.8, 0.8));
  g.fillStyle = grit;
  g.fill();
  g.restore();
  if (b.f) {
    g.save();
    g.globalAlpha = 0.5;
    stampEmblem(g, holdOf(b.f), b.x + b.w / 2, b.y + b.h / 2 + 8, 118, 1);
    g.globalAlpha = 0.5;
    g.fillStyle = '#5b4740';
    for (let i = 0; i < 60; i++)
      g.fillRect(b.x + b.w / 2 + r2(-62, 58), b.y + b.h / 2 + r2(-54, 66), r2(2, 13), r2(1, 5));
    g.restore();
  }
  yield;
  for (const s of b.sol || []) {
    const { x, y, w, h } = s;
    if (s.t === 'water') pondIn(g, x, y, w, h, r2);
    else if (!s.b)
      for (const [m, a] of [
        [9, '26'],
        [5, '30'],
        [1, '38']
      ]) {
        g.fillStyle = '#0a070a' + a;
        g.fillRect(x - m, y - m, w + m * 2.6, h + m * 2.6);
      }
  }
  for (const h of b.blds || [])
    for (const [m, a] of [
      [14, '20'],
      [8, '2c'],
      [3, '38']
    ]) {
      g.strokeStyle = '#0a070a' + a;
      g.lineWidth = m;
      g.strokeRect(h.x - m / 2, h.y - m / 2, h.w + m, h.h + m);
    }
  yield;
  if (b.silt) siltGround(g, b, r2, blot);
}
function puddle(g, x, y, R_, a, rr) {
  // standing water: a wandering edge, dark at the rim, the sky lying in it
  const P = [],
    n = 14,
    p0 = rr() * 6,
    c = Math.cos(a),
    s = Math.sin(a);
  for (let i = 0; i < n; i++) {
    const q = (i / n) * 6.2832,
      d = R_ * (0.72 + 0.2 * Math.sin(q * 2 + p0) + 0.16 * Math.sin(q * 3 + p0 * 2) + rr() * 0.1),
      u = Math.cos(q) * d,
      v = Math.sin(q) * d * 0.58;
    P.push([x + u * c - v * s, y + u * s + v * c]);
  }
  const sh = k => {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const A = P[i % n],
        B = P[(i + 1) % n],
        m = e => [x + (e[0] - x) * k, y + (e[1] - y) * k],
        p = m(A),
        q = m(B);
      i
        ? g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        : g.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
  };
  // damp ground round it first, so the water has somewhere to end
  for (const [k, f] of [
    [1.34, '#0b0b0e1c'],
    [1.2, '#0b0b0e2c'],
    [1.09, '#0b0b0e48'],
    [1, '#161b1ee0']
  ]) {
    sh(k);
    g.fillStyle = f;
    g.fill();
  }
  g.save();
  sh(0.97);
  g.clip();
  const q = g.createLinearGradient(x - R_ * 0.8, y - R_ * 0.5, x + R_ * 0.8, y + R_ * 0.5);
  q.addColorStop(0, '#8b9da2c0');
  q.addColorStop(0.3, '#5f6f75a0');
  q.addColorStop(0.55, '#37444aa0');
  q.addColorStop(0.72, '#54646a80');
  q.addColorStop(1, '#1a212400');
  g.fillStyle = q;
  g.fillRect(x - R_ * 1.3, y - R_ * 1.3, R_ * 2.6, R_ * 2.6);
  g.restore();
  sh(0.95);
  g.strokeStyle = '#c5d2d326';
  g.lineWidth = 0.8;
  g.stroke();
}
function floorOf(g, h, col, rr) {
  // boards or slabs, scuffed and stained
  g.fillStyle = col;
  g.fillRect(h.x, h.y, h.w, h.h);
  for (let y = 0; y < h.h; y += 12)
    for (let x = -((y * 7) % 60); x < h.w; x += 60) {
      g.fillStyle = ['#00000022', '#ffffff0c', '#3a1c1018', '#0000'][Math.floor(rr() * 4)];
      const a = Math.max(0, x);
      g.fillRect(h.x + a, h.y + y, Math.min(59 + Math.min(0, x), h.w - a), Math.min(11, h.h - y));
    }
  g.strokeStyle = '#120c0a66';
  g.lineWidth = 0.9;
  for (let y = 12; y < h.h; y += 12) {
    g.beginPath();
    g.moveTo(h.x, h.y + y);
    g.lineTo(h.x + h.w, h.y + y);
    g.stroke();
  }
  for (let i = 0; i < 6; i++) {
    g.fillStyle = '#0d090833';
    g.beginPath();
    g.ellipse(
      h.x + 30 + rr() * (h.w - 60),
      h.y + 30 + rr() * (h.h - 60),
      10 + rr() * 26,
      7 + rr() * 16,
      rr() * 3,
      0,
      7
    );
    g.fill();
  }
  if (h.w > 150) {
    g.fillStyle = ['#5a2d2a', '#2f4146', '#4b4a30'][h.v % 3 || 0] + '88';
    g.fillRect(h.x + h.w / 2 - 44, h.y + h.h / 2 - 28, 88, 56);
    g.strokeStyle = '#c9b08055';
    g.lineWidth = 2;
    g.strokeRect(h.x + h.w / 2 - 39, h.y + h.h / 2 - 23, 78, 46);
  }
}
