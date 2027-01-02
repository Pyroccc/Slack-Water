// Slack Water: doorways are kept clear. Every door has ground in front of it, as deep as the leaf swings and a body wide on
// either side, and nothing stands there: no crate, barrier, bin, tree, stash or fire. Nothing here draws on the city's random
// numbers, so everything that was not in a doorway stays where it was.

const DOORD = 64, // how far out the ground in front of a door reaches
  doorHalf = b => (b.k === 'hq' ? 56 : 44);
// the ground in front of one door
function apronOf(b, d) {
  const x = b.x + b.w / 2,
    y = b.y + b.h / 2,
    q = doorHalf(b);
  return {
    n: { x: x - q, y: b.y - DOORD, w: q * 2, h: DOORD },
    s: { x: x - q, y: b.y + b.h, w: q * 2, h: DOORD },
    w: { x: b.x - DOORD, y: y - q, w: DOORD, h: q * 2 },
    e: { x: b.x + b.w, y: y - q, w: DOORD, h: q * 2 }
  }[d];
}
const overlaps = (a, b, m = 0) =>
    a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y,
  outdoors = BLD.filter(b => !b.dead && b.x < W),
  heavy = s => opaque0(s) || s.t === 'water';
let HEAVY = null; // everything out there that will not be moved
// how much room there is between a door and whatever wall, house or water faces it
function doorRoom(b, d) {
  const A = apronOf(b, d),
    side = d === 'n' || d === 's',
    O = side ? { ...A, x: b.x + b.w / 2 - 31, w: 62 } : { ...A, y: b.y + b.h / 2 - 31, h: 62 };
  let room = DOORD;
  HEAVY ??= solids.filter(s => s.x < W && heavy(s));
  for (const s of HEAVY)
    if (s.b !== b && overlaps(s, O))
      room = Math.min(
        room,
        Math.max(0, { n: b.y - s.y - s.h, s: s.y - b.y - b.h, w: b.x - s.x - s.w, e: s.x - b.x - b.w }[d])
      );
  return room;
}
// Dead trees and the like are put down later, from their own numbers, wherever there is room. So the collision grid keeps what stood
// here before until they are down, and they land where they always have: old pieces out, new pieces in
const OLDP = [],
  NEWP = [];
{
  const T = 13,
    D = 62;
  const swap = (L, N) => {
      solids.splice(solids.indexOf(L[0]), 0, ...N);
      for (const s of L) solids.splice(solids.indexOf(s), 1);
      OLDP.push(...L);
      NEWP.push(...N);
    },
    // put a door into a wall, or brick one up
    setDoor = (b, d, open) => {
      const side = d === 'n' || d === 's',
        full = {
          n: { x: b.x, y: b.y, w: b.w, h: T },
          s: { x: b.x, y: b.y + b.h - T, w: b.w, h: T },
          w: { x: b.x, y: b.y, w: T, h: b.h },
          e: { x: b.x + b.w - T, y: b.y, w: T, h: b.h }
        }[d],
        L = solids.filter(
          s =>
            s.b === b &&
            s.t === 'wall' &&
            (side ? s.y === full.y && s.h === T && s.w > T : s.x === full.x && s.w === T && s.h > T)
        ),
        r = b.rooms[0];
      if (!L.length) return;
      if (open) {
        const n = side ? (b.w - D) / 2 : (b.h - D) / 2,
          half = { ...L[0], ...(side ? { w: n } : { h: n }) };
        swap(L, [half, { ...half, ...(side ? { x: b.x + n + D } : { y: b.y + n + D }) }]);
        b.doors += d;
        const mat = side
            ? { x: b.x + b.w / 2 - 34, y: d === 'n' ? b.y : b.y + b.h - 53, w: 68, h: 53 }
            : { x: d === 'w' ? b.x : b.x + b.w - 53, y: b.y + b.h / 2 - 34, w: 53, h: 68 },
          cut = new Set(r.keep.filter(s => s.t === 'low' && !/^st/.test(s.pr || '') && overlaps(s, mat)));
        for (let i = solids.length - 1; i >= 0; i--) if (cut.has(solids[i])) OLDP.push(...solids.splice(i, 1));
        r.keep = r.keep.filter(s => !cut.has(s));
        r.keep.push(mat);
      } else {
        swap(L, [{ ...L[0], ...full }]);
        b.doors = b.doors.replace(d, '');
      }
    };
  // a house next door that reaches across the doorway is built shorter
  const houses = solids.filter(s => s.t === 'bld');
  for (const b of outdoors)
    for (const d of b.doors)
      if (d === 'e' || d === 'w') {
        const A = apronOf(b, d);
        for (const s of houses.filter(s => overlaps(s, A)))
          if (s.y + s.h < A.y + A.h && A.y - s.y >= 60) swap([s], [{ ...s, h: A.y - s.y }]);
      }
  for (const b of outdoors) {
    // the works stand back to back with the mill beside them, and both their doors gave onto its wall: theirs is on the street
    if (b.st === 'works' && [...b.doors].every(d => doorRoom(b, d) < 12)) setDoor(b, 's', 1);
    // a door with no room to step out of it is bricked up, so long as there is another
    for (const d of [...b.doors]) if (b.doors.length > 1 && doorRoom(b, d) < 36) setDoor(b, d, 0);
  }
}
// where somebody stands who has just stepped out: halfway across, if there is a wall over the way
for (const b of outdoors) {
  b.step = {};
  for (const d of b.doors) b.step[d] = Math.min(34, Math.round(doorRoom(b, d) / 2));
}
const APRONS = new Map(); // by square, like the collision grid
for (const b of outdoors)
  for (const d of b.doors) {
    const A = Object.assign(apronOf(b, d), { b, d });
    for (let i = Math.floor(A.x / GC); i <= Math.floor((A.x + A.w) / GC); i++)
      for (let j = Math.floor(A.y / GC); j <= Math.floor((A.y + A.h) / GC); j++)
        (APRONS.get(gk(i, j)) || APRONS.set(gk(i, j), []).get(gk(i, j))).push(A);
  }
// the doorway something would stand in, if any. Ask this before putting anything down in the street
function doorwayAt(x, y, w = 0, h = 0) {
  const o = { x, y, w, h };
  for (let i = Math.floor(x / GC); i <= Math.floor((x + w) / GC); i++)
    for (let j = Math.floor(y / GC); j <= Math.floor((y + h) / GC); j++)
      for (const A of APRONS.get(gk(i, j)) || []) if (overlaps(o, A)) return A;
  return null;
}
// the granite stairs of the Approach, the only ones out of doors: stone from wall to wall, so nothing grows or lies there
const onStairs = (o, m = 14) =>
  !!APPR.on && o.x > APPR.x - m && o.x < APPR.x + APPR.w + 16 + m && o.y > APPR.y - m && o.y < APPR.y + APPR.h + m;
// once everything is down (timber.js calls it): whatever stands in a doorway goes along the wall to the nearest clear spot
function clearDoorways() {
  const near = (o, m) => {
      const L = new Set();
      for (let i = Math.floor((o.x - m) / GC); i <= Math.floor((o.x + o.w + m) / GC); i++)
        for (let j = Math.floor((o.y - m) / GC); j <= Math.floor((o.y + o.h + m) / GC); j++)
          for (const s of grid.get(gk(i, j)) || []) L.add(s);
      return [...L];
    },
    mid = o => [o.x + o.w / 2, o.y + o.h / 2],
    clear = (o, me, m) => {
      const [x, y] = mid(o),
        off = (q, d) => q === me || Math.abs(q.x - x) > o.w / 2 + d || Math.abs(q.y - y) > o.h / 2 + d;
      return (
        o.x > OX + 40 &&
        o.y > 40 &&
        o.x + o.w < W - 40 &&
        o.y + o.h < H - 40 &&
        !doorwayAt(o.x, o.y, o.w, o.h) &&
        !near(o, m).some(s => s !== me && overlaps(o, s, m)) &&
        !outdoors.some(b => overlaps(o, b, 6)) &&
        chests.every(c => c.room || off(c, 24)) &&
        PYRES.every(p => off(p, 44)) &&
        FIXED.every(l => off(l, 14)) &&
        FELL.every(f => off(f, 30)) &&
        // and not on a street corner, where people walk and games begin
        !(
          Math.abs(((((x - OX - 50) % CW) + CW * 1.5) % CW) - CW / 2) < o.w / 2 + 30 &&
          Math.abs(((((y - 50) % CH) + CH * 1.5) % CH) - CH / 2) < o.h / 2 + 30
        )
      );
    },
    // a place for a box of this size, as near as it can be and along the wall before anywhere else
    place = (o, me) => {
      const A = doorwayAt(o.x, o.y, o.w, o.h),
        t = A.d === 'n' || A.d === 's' ? 0 : Math.PI / 2;
      for (const turn of [
        [0, 8],
        [1, 7, 9, 15, 2, 6, 10, 14, 3, 5, 11, 13, 4, 12]
      ])
        for (let r = 2; r <= (turn.length > 2 ? 260 : 130); r += 2)
          for (const i of turn) {
            const q = {
              ...o,
              x: Math.round(o.x + Math.cos(t + i * 0.3927) * r),
              y: Math.round(o.y + Math.sin(t + i * 0.3927) * r)
            };
            if (clear(q, me, 9) && (me.r === undefined || !near(q, 50).some(s => s.t === 'tree' && overlaps(q, s, 50))))
              return q; // no tree over a fire
          }
      return null;
    },
    lift = s => {
      for (let i = Math.floor(s.x / GC); i <= Math.floor((s.x + s.w) / GC); i++)
        for (let j = Math.floor(s.y / GC); j <= Math.floor((s.y + s.h) / GC); j++) {
          const L = grid.get(gk(i, j)),
            n = L ? L.indexOf(s) : -1;
          if (n >= 0) L.splice(n, 1);
        }
    },
    drop = s => {
      for (let i = Math.floor(s.x / GC); i <= Math.floor((s.x + s.w) / GC); i++)
        for (let j = Math.floor(s.y / GC); j <= Math.floor((s.y + s.h) / GC); j++) {
          const k = gk(i, j);
          (grid.get(k) || grid.set(k, []).get(k)).push(s);
        }
    };
  OLDP.forEach(lift);
  for (const s of NEWP) if (solids.includes(s)) drop(s);
  for (const s of [...solids]) {
    if (s.x < 0 || s.x > W || heavy(s) || s.b) continue;
    const P = s.parts || [s];
    if (!P.some(p => doorwayAt(p.x, p.y, p.w, p.h)) || outdoors.some(b => overlaps(s, b, -4))) continue; // not the furniture
    const q = place({ x: s.x, y: s.y, w: s.w, h: s.h }, s) || { x: -9999, y: -9999 },
      dx = q.x - s.x,
      dy = q.y - s.y,
      b = blockAt(s.x + 1, s.y + 1);
    P.forEach(lift);
    for (const p of new Set([s, ...P])) {
      const x = p.x + dx,
        y = p.y + dy;
      p.x = x;
      p.y = y;
    }
    if (q.x > 0) P.forEach(drop);
    // the drawing keeps its own list, block by block
    const to = blockAt(s.x + 1, s.y + 1),
      G_ = b?.segs.filter(g => g.s === s) || [];
    for (const g of G_) {
      g.x += dx;
      g.y += dy;
      g.key += dx + dy;
    }
    if (b && to !== b) {
      b.segs = b.segs.filter(g => g.s !== s);
      b.sol = b.sol.filter(o => o !== s);
      to?.segs.push(...G_);
      to?.sol.push(s);
    }
    if (s.x0 !== undefined) {
      s.x0 = s.x;
      s.rid = Math.round(s.x) + ',' + Math.round(s.y);
    }
    const c = CARS.find(c => c.s === s);
    if (c) {
      c.x = s.x + s.w / 2;
      c.y = s.y + s.h / 2;
    }
  }
  // stashes and fire pits keep their numbers, so a save still knows which is which
  for (const [L, r] of [
    [chests.filter(c => !c.room && c.plate === undefined && c.x < W), 12],
    [PYRES.filter(p => p.camp === undefined), 20]
  ])
    for (const c of L) {
      const o = { x: c.x - r, y: c.y - r, w: r * 2, h: r * 2 };
      if (outdoors.some(b => overlaps(o, b, -r)) || !doorwayAt(o.x, o.y, o.w, o.h)) continue;
      const q = place(o, c);
      if (q) {
        c.x = q.x + r;
        c.y = q.y + r;
      }
    }
  CHN = -1; // the list of stashes by square is made again
  // a dead tree cannot be moved along
  for (const f of FELL) if (f.x > 0 && (onStairs(f) || doorwayAt(f.x - 16, f.y - 16, 32, 32))) f.x = f.y = -9999;
}
