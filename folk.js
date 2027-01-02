// Slack Water: how people carry themselves. Patrols that follow their leader, company round the bonfire, running for cover when the sirens sound, and ears that hear your gun.

/* ---------- a list of places to walk to, one after another ---------- */
const doorsOf = b =>
  [...b.doors]
    .map(
      d =>
        ({
          n: [b.x + b.w / 2, b.y, 0, -1],
          s: [b.x + b.w / 2, b.y + b.h, 0, 1],
          w: [b.x, b.y + b.h / 2, -1, 0],
          e: [b.x + b.w, b.y + b.h / 2, 1, 0]
        })[d]
    )
    .filter(Boolean)
    .map(([x, y, a, c]) => ({ o: { x: x + a * 34, y: y + c * 34 }, i: { x: x - a * 42, y: y - c * 42 } }));
const clear_ = (a, b) => {
  const d = hyp(b.x - a.x, b.y - a.y),
    n = Math.ceil(d / 16);
  for (let i = 1; i <= n; i++) if (!freeAt(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, 11)) return false;
  return true;
};
// a base's main hall as a building with one door, and whose hall a spot is in
const HALLS = {},
  hallOf = f => {
    const b = BASES[f];
    return b && (HALLS[f] ??= { x: b.x + 6, y: b.y + 6, w: b.w - 12 + b.ew, h: b.h - 12 + b.eh, doors: HALLDOOR });
  },
  hallAt = p => FK.map(hallOf).find(h => h && p.x > h.x && p.x < h.x + h.w && p.y > h.y && p.y < h.y + h.h) || null;
function byStreet(a, b) {
  // from a to b, straight if there is room, round whatever is in the way if it is close, otherwise along the streets
  if (clear_(a, b)) return [b];
  if (Math.abs(a.x - b.x) < 460 && Math.abs(a.y - b.y) < 460) {
    const P = pathFrom(a, b, 10);
    if (P && P.near < 30) return [...P, b];
  }
  // the street corner nearest a hall can be on the wrong side of its walls, so the way in or out goes by its door
  const A = hallAt(a),
    B = hallAt(b);
  if (A !== B) {
    const d = doorsOf(A || B)[0];
    return A ? [...byStreet(a, d.i), d.o, ...byStreet(d.o, b)] : [...byStreet(a, d.o), d.i, ...byStreet(d.i, b)];
  }
  const p = nearNode(a.x, a.y),
    q = nearNode(b.x, b.y),
    P = node(p.c, p.r),
    R1 = [P];
  if (p.r !== q.r && p.c !== q.c && okN(q.c, p.r)) R1.push(node(q.c, p.r));
  if (p.r !== q.r || p.c !== q.c) R1.push(node(q.c, q.r));
  if (R1.length > 1 && clear_(a, R1[1])) R1.shift();
  return [...R1, b];
}
function shelterFor(e) {
  let best = null,
    bd = 900;
  for (const b of BLD) {
    if (b.f && b === HOUSE[b.f] && !houseOwned(b.f)) continue;
    const own = b.k === 'shel' && b.f === e.f;
    if (Math.abs(b.x - e.x) > 900 || Math.abs(b.y - e.y) > 900) continue;
    for (const d of doorsOf(b)) {
      const q = hyp(d.o.x - e.x, d.o.y - e.y),
        k =
          q > 700
            ? 1e9
            : q * (clear_(e, d.o) ? 1 : 1.9) +
              ((b.crowd || 0) > (own ? 11 : 7) ? 260 : 0) +
              (e.bad?.includes(b.id) ? 2000 : 0);
      const kk = own ? k * 0.4 : k;
      if (kk < bd) {
        bd = kk;
        best = { b, d };
      }
    }
  }
  return best;
}
// somewhere to stand beside whatever they are pressed against: a bench, a fire, a wall
function stepOff(e) {
  for (const r of [14, 24, 36, 50])
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236 + e.id,
        x = e.x + Math.cos(a) * r,
        y = e.y + Math.sin(a) * r;
      if (freeAt(x, y, 11)) return { x, y };
    }
  return null;
}
function goInside(e) {
  // the nearest roof they can actually walk to: a door that is cut off from here is crossed out and the next one tried
  let s, W_;
  for (let i = 0; i < 4; i++) {
    s = shelterFor(e);
    if (!s) return;
    W_ = byStreet(e, s.d.o);
    if (W_.length === 1 || clear_(e, W_[0])) break;
    const o = freeAt(e.x, e.y, 10) ? null : stepOff(e);
    if (o) {
      W_ = [o, ...byStreet(o, s.d.o)];
      break;
    }
    (e.bad ??= []).push(s.b.id);
  }
  const { b, d } = s;
  b.crowd = (b.crowd || 0) + 1;
  let S_ = d.i;
  for (let i = 0; i < 30; i++) {
    const k = (i + e.id) % 4,
      m = 27,
      p =
        i < 26
          ? k === 0
            ? { x: R(b.x + 34, b.x + b.w - 34), y: b.y + m + 4, a: 1.57 }
            : k === 1
              ? { x: b.x + m, y: R(b.y + 34, b.y + b.h - 34), a: 0 }
              : k === 2
                ? { x: b.x + b.w - m, y: R(b.y + 34, b.y + b.h - 34), a: 3.14 }
                : { x: R(b.x + 34, b.x + b.w - 34), y: b.y + b.h - m, a: -1.57 }
          : { x: R(b.x + 30, b.x + b.w - 30), y: R(b.y + 34, b.y + b.h - 30) };
    if (
      freeAt(p.x, p.y, 11) &&
      hyp(p.x - d.i.x, p.y - d.i.y) > 46 &&
      clear_(d.i, p) &&
      !ents.some(
        q =>
          q !== e &&
          q.man &&
          (hyp(q.x - p.x, q.y - p.y) < 22 || (q.wallP && hyp(q.wallP.x - p.x, q.wallP.y - p.y) < 22))
      )
    ) {
      S_ = p;
      break;
    }
  }
  e.wallP = S_.a !== undefined ? S_ : null;
  e.route = [...W_, d.i, S_];
  e.rb = b.id;
  e.rT = 0;
}
function goOutside(e) {
  const b = BLD.find(b => e.x > b.x && e.x < b.x + b.w && e.y > b.y && e.y < b.y + b.h);
  if (!b) return;
  const d = doorsOf(b).sort((p, q) => hyp(p.i.x - e.x, p.i.y - e.y) - hyp(q.i.x - e.x, q.i.y - e.y))[0];
  if (!d) return;
  e.route = [d.i, d.o, ...(e.guard && e.home ? byStreet(d.o, e.home) : [])];
  e.rT = -R(0, 4);
}
function routeGo(e, dt) {
  // returns where to walk this frame
  e.rT = (e.rT || 0) + dt;
  if (e.rT < 0) return null;
  const w = e.route[0],
    d = hyp(w.x - e.x, w.y - e.y);
  if (d < (e.route.length > 1 ? 13 : 10)) {
    e.route.shift();
    e.rT = 0;
    e.stuck = 0;
    if (!e.route.length) e.route = null;
    return null;
  }
  if ((e.stuck || 0) > 1.6 || e.rT > 14) {
    e.stuck = 0;
    e.rT = 0;
    if (G.turn) {
      // caught on something: look for the way round once before giving up on that door
      const to = e.route.length > 2 ? e.route.at(-3) : e.route[0],
        o = e.rw === e.rb ? null : freeAt(e.x, e.y, 10) ? e : stepOff(e),
        P = o && byStreet(o, to);
      if (P && (P.length === 1 || clear_(o, P[0]))) {
        e.rw = e.rb;
        e.route = [...(o === e ? [] : [o]), ...P, ...(e.route.length > 2 ? e.route.slice(-2) : [])];
      } else {
        (e.bad ??= []).push(e.rb);
        e.route = null;
      }
    } else {
      e.route.shift();
      if (!e.route.length) e.route = null;
    }
    return null;
  }
  return { x: w.x, y: w.y, sp: G.turn ? 118 : 60 };
}

/* ---------- round the fire ---------- */
const SEATS = 5,
  seatOf = (p, i) => ({ x: p.x + Math.cos(i * 1.2566 + 0.5) * 47, y: p.y + Math.sin(i * 1.2566 + 0.5) * 47 });
function leaveFire(e) {
  e.hearth = null;
  e.warm = e.sit = 0;
  e.stool = 0;
  e.back = 1;
}
function hearthGo(e, dt) {
  const p = PYRES.find(p => p.id === e.hearth),
    s = p && seatOf(p, e.seat);
  if (!p || !(G.fires[p.id] > 0)) {
    leaveFire(e);
    return null;
  }
  const d = hyp(s.x - e.x, s.y - e.y);
  if (d > (e.warm ? 26 : 7) && !e.stool) {
    e.warm = 0;
    e.hW = (e.hW || 0) + dt;
    if (e.hW > 16) {
      leaveFire(e);
      return null;
    }
    return { x: s.x, y: s.y, sp: 52 };
  }
  e.warm = 1;
  e.ang = Math.atan2(p.y - e.y, p.x - e.x);
  e.hT -= dt;
  if (e.hT > 0) {
    if (e.wants) {
      e.stool = Math.min(1, (e.stool || 0) + dt * 1.3);
      e.sit = e.stool >= 1 ? 1 : 0;
    }
  } else {
    e.sit = 0;
    e.stool = Math.max(0, (e.stool || 0) - dt * 1.3);
    if (!e.stool) leaveFire(e);
  }
  return null;
}
function gather() {
  for (const p of PYRES) {
    if (!p.camp || !(G.fires[p.id] > 0) || Math.abs(p.x - G.x) > 1250 || Math.abs(p.y - G.y) > 1250) continue;
    if (p.want === undefined || tick > p.nextW || tick < p.nextW - 400) {
      p.want = RI(0, 4);
      p.nextW = tick + R(60, 150);
    }
    const L = ents.filter(e => e.hearth === p.id);
    if (L.length > p.want) {
      const e = pick(L);
      e.hT = Math.min(e.hT, 1);
    } else if (L.length < p.want) {
      const e = pick(
          ents.filter(
            e =>
              e.guard &&
              atOf(e) === p.camp &&
              !e.hearth &&
              !e.back &&
              !e.tgt &&
              !e.route &&
              !e.room &&
              !(e.mad > 0) &&
              hyp(e.x - p.x, e.y - p.y) < 620
          )
        ),
        free = [...Array(SEATS).keys()].filter(
          i => !L.some(q => q.seat === i) && freeAt(seatOf(p, i).x, seatOf(p, i).y, 12)
        );
      if (!e || !free.length) continue;
      const i = pick(free);
      if (!clear_(e, seatOf(p, i))) continue;
      e.hearth = p.id;
      e.seat = i;
      e.wants = rnd() < 0.6;
      e.hT = R(45, 130);
      e.hW = 0;
    }
  }
}
function idleGo(e, dt) {
  // for anyone not hired and not fighting; undefined means the old routine decides
  if (e.route) {
    const q = routeGo(e, dt);
    return q;
  }
  if (G.turn && !e.room) {
    if (sheltered(e.x, e.y)) {
      if (e.wallP) {
        let d = (e.wallP.a - e.ang) % 6.2832;
        if (d > 3.1416) d -= 6.2832;
        if (d < -3.1416) d += 6.2832;
        e.ang += d * Math.min(1, dt * 5);
      }
      return null;
    }
    return undefined;
  }
  e.wallP = null;
  if (e.hearth) return hearthGo(e, dt);
  if (e.guard && e.back) {
    const d = hyp(e.home.x - e.x, e.home.y - e.y);
    if (d < 20 || e.stuck > 2.5) {
      e.back = 0;
      e.stuck = 0;
      return null;
    }
    return { x: e.home.x, y: e.home.y, sp: 58 };
  }
  if (e.guard && e.stuck > 3.5) {
    e.stuck = 0;
    e.home = { x: e.x, y: e.y };
  }
  if (e.sq && !e.guard) {
    if (!(e.ldT > tick) || e.ldT > tick + 3) {
      e.ldT = tick + 0.8;
      e.ld = ents.find(q => q.sq === e.sq && q.id < e.id && q.hp > 0 && !q.sqx) || null;
    }
    const l = e.ld;
    if (l && l.hp > 0) {
      // walk beside whoever leads, and stand with them when they stop
      const k = e.id - l.id || 1,
        s = k % 2 ? 1 : -1,
        x = l.x - Math.cos(l.ang) * 26 * Math.ceil(k / 2 + 0.5) - Math.sin(l.ang) * 21 * s,
        y = l.y - Math.sin(l.ang) * 26 * Math.ceil(k / 2 + 0.5) + Math.cos(l.ang) * 21 * s,
        d = hyp(x - e.x, y - e.y);
      e.n = l.n;
      e.to = l.to;
      if (d > (e.fol ? 14 : 48)) {
        e.fol = 1;
        return { x, y, sp: d > 90 ? 92 : d > 34 ? 66 : 48 };
      }
      e.fol = 0;
      e.ang = l.ang;
      return null;
    }
  }
  return undefined;
}

/* ---------- every person, every frame ---------- */
{
  const t0 = think;
  think = (e, dt) => {
    if (!e.man) return t0(e, dt);
    const a = e.ang;
    if (G.turn && e.tgt && e.route && hyp(e.tgt.x - e.x, e.tgt.y - e.y) > 230) {
      e.tgt = null;
      e.mem = 0;
      e.see = 0;
      e.look = 0.7;
    }
    if (e.hearth && (e.tgt || G.turn)) leaveFire(e);
    t0(e, dt);
    if (e.fix) return;
    let d = (e.ang - a) % 6.2832;
    if (d > 3.1416) d -= 6.2832;
    if (d < -3.1416) d += 6.2832;
    const m = dt * (e.tgt ? 15 : 7);
    if (Math.abs(d) > m) e.ang = a + Math.sign(d) * m;
  };
} // nobody spins on the spot
function rainCover(men) {
  // some of the yard goes under a roof while it pours, and comes back when it eases
  const r = G.wx?.rain || 0,
    near = e => Math.abs(e.x - here().x) < 1300 && Math.abs(e.y - here().y) < 1300;
  if (r > 0.4) {
    const e = pick(
      men.filter(
        e =>
          e.guard &&
          !e.dry &&
          e.id % 5 < 3 &&
          !e.crew &&
          !e.route &&
          !e.hearth &&
          !e.tgt &&
          !(e.mad > 0) &&
          SHEL[e.f] &&
          inCamp(e.f, e.x, e.y) &&
          near(e) &&
          !sheltered(e.x, e.y)
      )
    );
    if (e) {
      goInside(e);
      if (e.route) e.dry = 1;
    }
  } else if (r < 0.2)
    for (const e of men)
      if (e.dry && !e.route && !e.tgt) {
        e.dry = 0;
        sheltered(e.x, e.y) ? goOutside(e) : (e.back = 1);
      }
}
// The Turn takes anyone under open sky, except that people who ran for a door and could not reach it get down on
// the ground with their arms over their heads. It leaves them hurt, not dead.
function turnMan(e) {
  const d = (e.max * 0.068 * turnHit()) / (1 - (e.arm || 0) / 100),
    low = e.max * 0.22;
  if (!hostile(e.f) || e.guard || inCamp(e.f, e.x, e.y)) {
    e.low = 1;
    if (e.hp <= low + e.max * 0.07) {
      e.hp = Math.max(e.hp, low);
      return;
    }
  }
  hurt(e, d);
}
let folkT = 0,
  turnWas = 0;
function folkTick(dt) {
  folkT -= dt;
  if (folkT > 0) return;
  folkT = 0.5;
  const men = ents.filter(e => e.man && !e.fix && !e.tur && !e.room);
  if (G.turn) {
    for (const e of men) {
      if (
        e.elite ||
        e.crew ||
        e.route ||
        Math.abs(e.x - here().x) > 1350 ||
        Math.abs(e.y - here().y) > 1350 ||
        sheltered(e.x, e.y)
      )
        continue;
      if (!e.tgt || G.nextTurn < 25 || G.turn === 2) goInside(e);
    }
  } else {
    if (turnWas) {
      for (const b of BLD) b.crowd = 0;
      for (const e of men) {
        e.bad = null;
        e.rw = null;
        e.route = null;
        if (!e.crew && sheltered(e.x, e.y)) goOutside(e);
        else if (e.guard) e.back = 1;
      }
    }
    gather();
    rainCover(men);
  }
  if (G.turn === 2)
    for (const e of ents.filter(e => e.man && !e.fix && !e.tur && !e.elite))
      // elite guards stand through all of it
      if (!sheltered(e.x, e.y) && Math.abs(e.x - here().x) < 1300 && Math.abs(e.y - here().y) < 1300) turnMan(e);
  turnWas = G.turn;
}
{
  stepWorld.after(dt => {
    if (running && !G.dead) folkTick(dt);
  });
  startWorld.after(() => {
    turnWas = G.turn || 0;
    folkT = 0;
    for (const p of PYRES) p.want = undefined;
    for (const b of BLD) b.crowd = 0;
  });
}
{
  drawExtras.after((Q, vis) => {
    if (!G.in)
      for (const e of ents)
        if (e.stool > 0 && vis(e.x, e.y) && e.sn_ === tick)
          Q.push([
            e.x + e.y - 3,
            7,
            () => {
              const L = lit(e.x, e.y).map(v => v * 1.2 + 0.06),
                k = e.stool,
                z = (1 - k) * 22,
                x = e.x - Math.cos(e.ang) * (3 + (1 - k) * 8),
                y = e.y - Math.sin(e.ang) * (3 + (1 - k) * 8);
              X.globalAlpha = Math.min(1, k * 2.5);
              for (const [a, b] of [
                [-6, -6],
                [4, -6],
                [-6, 4],
                [4, 4]
              ])
                prism(x + a, y + b, 2.4, 2.4, z, z + 11, '#4b3324', L);
              prism(x - 7.5, y - 7.5, 15, 15, z + 11, z + 13.5, '#8a6238', L);
              X.globalAlpha = 1;
            }
          ]);
  });
}

/* ---------- the Turn wears on all of you alike ---------- */
function turnHurt(dt) {
  let d = 5.7 * dt * (1 - clamp(S.env, 0, 80) / 100) * (1 + (clamp(G.silt, 0, 100) / 100) * 0.5);
  for (const k in LIMB) wearLimb(k, d);
  lastHit = 'the Turn';
  red = Math.max(red, 0.35 + 0.15 * Math.sin(tick * 9));
  if (rnd() < dt * 2) {
    sfx('hit');
    buzz(45);
  }
  checkDead('the Turn');
}

/* ---------- people and beasts hear your gun ---------- */
let loudT = 0;
{
  const f0 = fire;
  fire = (s, g, a, o) => {
    f0(s, g, a, o);
    if (o !== P0 || g.k === 'xbow') return;
    const D = GUNS[g.k],
      r =
        (g.up?.qt || D.qt ? 0.4 : 1) *
        (D.pel || D.dmg > 45 ? 560 : 400) *
        (loudT > tick && loudT < tick + 5 ? 0.25 : 1);
    for (const e of ents)
      if (
        !e.tgt &&
        !e.fix &&
        !e.crew &&
        !e.route &&
        e.hp > 0 &&
        hyp(e.x - G.x, e.y - G.y) < r &&
        foe(e, P0) &&
        rnd() < 0.3
      ) {
        e.tgt = P0;
        e.mem = 4;
        e.see = 0;
        e.lx = G.x + R(-70, 70);
        e.ly = G.y + R(-70, 70);
      }
  };
}

/* ---------- nobody paces in a corner ---------- */
// Every second, look at how far each walker really got. Someone who keeps walking and gets nowhere picks an open way out, and then goes back to their post by the street.
{
  let wt = 0;
  const free = (e, r) => {
    let best = null,
      bd = -1;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 6.2832 + (e.id % 7) * 0.1;
      for (const d of [r, r * 0.55]) {
        const p = { x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d };
        if (!freeAt(p.x, p.y, 14) || !clear_(e, p)) continue;
        const h = e.guard && e.home ? -hyp(p.x - e.home.x, p.y - e.home.y) * 0.2 : 0,
          q = d + h + R(0, 60);
        if ((bd < 0 && best === null) || q > bd) {
          bd = q;
          best = p;
        }
      }
    }
    return best;
  };
  stepWorld.after(dt => {
    if (!running || G.dead) return;
    wt += dt;
    if (wt < 1) return;
    const T = wt;
    wt = 0;
    for (const e of ents) {
      if (!e.man || e.fix || e.tgt || e.mad > 0 || e.warm || e.sit || e.stool > 0 || e.room || !(e.hp > 0)) {
        e.wd = null;
        continue;
      }
      const w = e.wd;
      if (!w) {
        e.wd = { x: e.x, y: e.y, st: e.step || 0, n: 0, t: 0, k: 0, ok: 0 };
        continue;
      }
      w.t += T;
      if (w.t < 3) continue;
      const got = hyp(e.x - w.x, e.y - w.y),
        walked = Math.abs((e.step || 0) - w.st);
      w.x = e.x;
      w.y = e.y;
      w.st = e.step || 0;
      w.t = 0;
      if (walked > 45 && got < Math.min(24, walked * 0.22)) w.n++;
      else {
        w.n = 0;
        if (++w.ok > 5) w.k = 0;
        continue;
      }
      if (w.n < 1) continue;
      w.n = 0;
      w.ok = 0;
      w.k++;
      e.stuck = 0;
      e.back = 0;
      if (e.hearth) leaveFire(e);
      const away = hyp(e.x - here().x, e.y - here().y) > 420,
        p = w.k > 5 || (w.k > 2 && away) ? null : free(e, 150) || free(e, 60);
      if (p) {
        const h = e.guard && e.home && hyp(e.home.x - p.x, e.home.y - p.y) > 60 && w.k < 3 ? byStreet(p, e.home) : [];
        e.route = [p, ...h];
        e.rT = 0;
        if (e.guard && w.k >= 2) e.home = { ...p };
      } // twice in the same trouble: the post itself is the problem
      else if (away || w.k > 3) {
        const c = nearNode(e.x, e.y);
        Object.assign(e, node(c.c, c.r));
        collide(e, 12);
        e.route = null;
        if (e.guard) e.home = { x: e.x, y: e.y };
      }
    }
  });
}
