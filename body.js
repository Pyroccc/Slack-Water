// Slack Water: weight. Nobody jumps from one place to another, nobody stands inside anybody else, guns stay down until there is a reason, and whatever you hit shows it.
/* ---------- a push is something that happens over time ---------- */
function shove(e, dx, dy) {
  if (e?.k === 'dummy' || (e !== G && (planted(e) || staff(e)))) return;
  e.kvx = clamp((e.kvx || 0) + dx, -60, 60);
  e.kvy = clamp((e.kvy || 0) + dy, -60, 60);
}
function shoveTick(e, dt, r) {
  if (!e.kvx && !e.kvy) return;
  const k = 1 - Math.exp(-dt * 10.5),
    x = e.kvx * k,
    y = e.kvy * k;
  e.x += x;
  e.y += y;
  e.kvx -= x;
  e.kvy -= y;
  if (Math.abs(e.kvx) + Math.abs(e.kvy) < 0.4) e.kvx = e.kvy = 0;
  if (collide(e, r) && Math.abs(e.kvx) + Math.abs(e.kvy) < 6) e.kvx = e.kvy = 0;
}
/* ---------- elbow room ---------- */
// power armor stands where it stands. You go round it, and so does everybody else
const planted = e => !!e && (e.elite || e.sx > 5);
// whoever works at a base stands where they work: no shoulder, gun butt or bullet moves them. A leader who has turned on you
// leaves the desk to fight, and is like anybody else
const staff = e => !!e && !!e.role && !!e.fix && !e.tur,
  walks = e => !!e.climb || e.duty?.k === 'back' || e.duty?.k === 'go', // on their way to shelter, or back from it
  rooted = e => staff(e) && !walks(e);
const heft = e =>
    planted(e) || rooted(e)
      ? 0.001
      : e.fix
        ? 0.55
        : e.k === 'mule' || e.sx > 5
          ? 0.3
          : e.k === 'stoker' || e.k === 'gullet' || e.sx
            ? 0.5
            : e.k === 'lark'
              ? 1.5
              : 1,
  ghostly = e => e.k === 'orb' || e.k === 'vacant' || e.k === 'dummy';
const atReach = (e, gx, gy) => {
  const t = e.tgt;
  if (!t || e.man || e.leap > 0 || e.chg > 0 || e.rush > 0 || ghostly(e)) return false;
  const d = hyp(t.x - e.x, t.y - e.y);
  return (
    d < (e.r + (t.r || 11)) * 0.98 &&
    hyp(gx - e.x, gy - e.y) > d - 24 &&
    (gx - e.x) * (t.x - e.x) + (gy - e.y) * (t.y - e.y) > 0
  );
}; // close enough to bite is close enough
const SHUT = { wait: 0.25, cell: 8, half: 30 }; // seconds against somebody before looking for a way round, and how far to look
function shutIn() {
  // is the player in a pocket that only opens through somebody who works here?
  const { cell, half } = SHUT,
    n = half * 2 + 1,
    who = ROOM_.filter(rooted),
    free = new Int8Array(n * n), // 0 not looked at yet, 1 open, -1 not
    isOpen = k => {
      if (!free[k])
        free[k] = openAt(G.x + ((k % n) - half) * cell, G.y + (Math.floor(k / n) - half) * cell, 10.5) ? 1 : -1;
      return free[k] > 0;
    },
    reach = round => {
      const seen = new Uint8Array(n * n),
        L = [half * n + half];
      seen[L[0]] = 1;
      for (let i = 0; i < L.length; i++) {
        const a = L[i] % n,
          b = Math.floor(L[i] / n);
        for (const [u, v] of [
          [a + 1, b],
          [a - 1, b],
          [a, b + 1],
          [a, b - 1]
        ]) {
          const k = v * n + u;
          if (u < 0 || v < 0 || u >= n || v >= n || seen[k] || !isOpen(k)) continue;
          const x = G.x + (u - half) * cell,
            y = G.y + (v - half) * cell;
          if (round && who.some(e => hyp(e.x - x, e.y - y) < elbow(e) - 1)) continue;
          seen[k] = 1;
          L.push(k);
        }
      }
      return L.length;
    };
  return reach(true) < reach(false) / 2;
}
const elbow = e => 9 + (e.r || 12) * 0.8; // how near the player can stand to somebody
function standOff(e, dt, dx, dy, d) {
  // they stay, the player goes round. Nobody can be shut in by it: with no way round, the player may squeeze past
  const gap = elbow(e);
  if (d >= gap) {
    e.pass = 0;
    if (d > gap + 6) e.lean = 0;
    return;
  }
  if (e.pass || walks(e)) return;
  if (moving > 30 || snapTo) e.lean = (e.lean || 0) + dt;
  if (e.lean > SHUT.wait) {
    e.lean = 0;
    if (shutIn()) {
      e.pass = 1;
      return;
    }
  }
  const u = d > 0.5 ? dx / d : Math.cos(e.ang || 0),
    v = d > 0.5 ? dy / d : Math.sin(e.ang || 0),
    o = Math.min(gap - d, (moving > 30 || snapTo ? 420 : 120) * dt), // quick enough to stop a run, gentle if they came to the player
    k = snapTo ? Math.sign(u * (snapTo.y - G.y) - v * (snapTo.x - G.x)) || 1 : 0; // a run to cover bends round them
  G.x += (-u - v * k) * o;
  G.y += (-v + u * k) * o;
  collide(G, 11);
}
let ROOM_ = [];
function roomTick(dt) {
  shoveTick(G, dt, 11);
  for (const e of ents) if (!e.tur && (e.kvx || e.kvy)) shoveTick(e, dt, e.r || 12); // a turret is part of the street: only its footing stops you
  ROOM_.length = 0;
  for (const e of ents)
    if (e.hp > 0 && !e.tur && !e.sub && !ghostly(e) && !e.sit && Math.abs(e.x - G.x) < 900 && Math.abs(e.y - G.y) < 900)
      ROOM_.push(e);
  ROOM_.sort((a, b) => a.x - b.x);
  const n = ROOM_.length;
  for (let i = 0; i < n; i++) {
    const a = ROOM_[i],
      ra = a.r || 12;
    for (let j = i + 1; j < n; j++) {
      const b = ROOM_[j],
        R_ = (ra + (b.r || 12)) * 0.86,
        dx = b.x - a.x;
      if (dx > 44) break;
      const dy = b.y - a.y;
      if (
        dx > R_ ||
        dy > R_ ||
        dy < -R_ ||
        (a.fix && b.fix) ||
        ((planted(a) || rooted(a)) && (planted(b) || rooted(b)))
      )
        continue;
      let d = hyp(dx, dy);
      if (d >= R_) continue;
      let u = dx / d,
        v = dy / d;
      if (d < 0.5) {
        const q = (a.id || i) * 2.4;
        u = Math.cos(q);
        v = Math.sin(q);
      }
      const o = Math.min((R_ - d) * Math.min(1, dt * 7), 95 * dt),
        wa = heft(a),
        wb = heft(b),
        s = wa + wb;
      a.px_ = (a.px_ || 0) - (u * o * wa) / s;
      a.py_ = (a.py_ || 0) - (v * o * wa) / s;
      b.px_ = (b.px_ || 0) + (u * o * wb) / s;
      b.py_ = (b.py_ || 0) + (v * o * wb) / s;
    }
    {
      // you are never held up: they give way, to whichever side is shorter
      const R_ = 9 + ra * 0.8,
        dx = a.x - G.x,
        dy = a.y - G.y,
        d = hyp(dx, dy);
      if (staff(a) && !planted(a)) {
        if (!G.dead) standOff(a, dt, dx, dy, d);
      } else if (d < R_ && !G.dead && planted(a)) {
        const o = Math.min(R_ - d, 420 * dt) / (d || 1);
        G.x -= dx * o;
        G.y -= dy * o;
        collide(G, 11);
      } else if (d < R_ && !G.dead) {
        let u = dx / (d || 1),
          v = dy / (d || 1);
        const o = Math.min((R_ - d) * Math.min(1, dt * 11), 210 * dt);
        if (moving > 30 && !(a.man && hostile(a.f))) {
          const s = Math.cos(G.ang) * v - Math.sin(G.ang) * u >= 0 ? 1 : -1;
          u = u * 0.5 - Math.sin(G.ang) * s;
          v = v * 0.5 + Math.cos(G.ang) * s;
          const l = hyp(u, v) || 1;
          u /= l;
          v /= l;
        }
        a.px_ = (a.px_ || 0) + u * o;
        a.py_ = (a.py_ || 0) + v * o;
      }
    }
  }
  for (const e of ROOM_) {
    if (e.fix) {
      e.hx_ ??= e.x;
      e.hy_ ??= e.y;
      if (!e.px_ && !e.py_ && hyp(e.x - G.x, e.y - G.y) > 46) {
        const dx = e.hx_ - e.x,
          dy = e.hy_ - e.y,
          d = hyp(dx, dy);
        if (d > 60) {
          e.hx_ = e.x;
          e.hy_ = e.y;
        } else if (d > 0.3) {
          const q = Math.min(d, 40 * dt);
          e.x += (dx / d) * q;
          e.y += (dy / d) * q;
        }
      }
    }
    if (rooted(e)) e.px_ = e.py_ = 0;
    if (!e.px_ && !e.py_) continue;
    e.x += e.px_;
    e.y += e.py_;
    if (e.man) e.step = (e.step || 0) + hyp(e.px_, e.py_) * 0.7;
    e.px_ = e.py_ = 0;
    collide(e, e.r || 12);
  }
}
/* ---------- guns stay down until there is a reason ---------- */
let RDY = 0,
  rdy_ = 0,
  rdyHold = 0,
  dangT = 0,
  dang = false;
function rdyTick(dt) {
  dangT -= dt;
  if (dangT <= 0) {
    dangT = 0.18;
    dang = false;
    if (!G.dead)
      for (const e of ents) {
        if (e.hp <= 0 || e.crew || e.fix || (e.man && !hostile(e.f) && !(e.mad > 0))) continue;
        const d = hyp(e.x - G.x, e.y - G.y);
        if (d < (e.tgt === P0 ? 560 : 380) && (d < 90 || los(G.x, G.y, e.x, e.y))) {
          dang = true;
          break;
        }
      }
  }
  if (dang || stance || inp.fire || target || fireT > 0 || cool > 0.25) rdyHold = 1.7;
  else rdyHold -= dt;
  const w = rdyHold > 0 ? 1 : 0,
    v = inp.fire || stance ? 13 : w ? 6.5 : 2.6;
  rdy_ = clamp(rdy_ + Math.sign(w - rdy_) * v * dt, 0, 1);
  if (Math.abs(w - rdy_) < 0.02) rdy_ = w;
  RDY = Math.round(rdy_ * 6) / 6;
}
const EASE_ = new WeakMap(),
  easeOf = e => {
    let o = EASE_.get(e);
    if (!o) EASE_.set(e, (o = { a: e.ang || 0, r: e.tgt ? 1 : 0, t: tick }));
    return o;
  };
const faceOf = e => {
    const o = easeOf(e),
      dt = clamp(tick - o.t, 0, 0.1);
    o.t = tick;
    const d = Math.atan2(Math.sin(e.ang - o.a), Math.cos(e.ang - o.a));
    o.a += d * (1 - Math.exp(-dt * 13));
    const w = e.tgt ? 1 : 0;
    o.r = clamp(o.r + Math.sign(w - o.r) * (w ? 7 : 2.4) * dt, 0, 1);
    return o.a;
  },
  rdyOf = e => Math.round(easeOf(e).r * 3) / 3; // heads and guns turn; they do not flick
/* ---------- a swing starts from where you were facing and never goes through what it hits ---------- */
const smackAng = (t = mel.t) => {
  const m = mel,
    u = clamp(t / m.T, 0, 1),
    d = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)),
    e = u < 0.24 ? u / 0.24 : u > 0.66 ? 1 - (u - 0.66) / 0.34 : 1,
    s = e * e * (3 - 2 * e),
    from = u < 0.5 ? (m.a0 ?? m.a) : G.ang;
  return from + d(from, m.a) * s;
};
function smackGo(go) {
  const m = mel;
  if (m.room === undefined) {
    m.room = 16;
    const f = ahead(G.x, G.y, m.a, 30);
    if (f) m.room = clamp(f.d - 13, 0, 16);
  }
  return go > 0 ? Math.min(go, m.room) : go;
}
/* ---------- whatever you hit shows it ---------- */
const MATS = {
  drum: 'steel',
  bin: 'steel',
  stove: 'steel',
  locker: 'steel',
  cannon: 'steel',
  forge: 'steel',
  bench: 'steel',
  lockg: 'steel',
  anchor: 'steel',
  bellp: 'steel',
  sam: 'stone',
  front: 'stone',
  well: 'stone',
  tent: 'cloth',
  bed: 'cloth',
  pile: 'wood',
  shelf: 'wood',
  table: 'wood',
  seat: 'wood',
  strail: 'wood'
};
const stuffOf = (s, x, y) =>
  s.car !== undefined
    ? 'steel'
    : s.t === 'tree'
      ? 'wood'
      : s.t === 'wall' || s.t === 'bld'
        ? 'wall'
        : s.t === 'mill'
          ? s.sty === 'stone'
            ? 'stone'
            : 'wall'
          : s.g
            ? 'stone'
            : s.pr
              ? MATS[s.pr] || (/drum|barrel|can|pipe|rail|pole|lamp|sign/.test(s.pr) ? 'steel' : 'wood')
              : s.t === 'cv'
                ? isRural(...cellOf(x, y))
                  ? 'stone'
                  : s.w * s.h > 900
                    ? 'steel'
                    : 'stone'
                : 'wood';
function ahead(x, y, a, reach) {
  const c = Math.cos(a),
    s = Math.sin(a);
  for (let d = 6; d <= reach; d += 2.5) {
    const px = x + c * d,
      py = y + s * d,
      L = grid.get(gk(Math.floor(px / GC), Math.floor(py / GC)));
    if (L)
      for (const o of L)
        if (o.t !== 'water' && px > o.x && px < o.x + o.w && py > o.y && py < o.y + o.h)
          return { s: o, x: px - c * 2, y: py - s * 2, d, m: stuffOf(o, px, py) };
    for (const t of closeBy().f)
      if (G.felled[t.id] === undefined && hyp(t.x - px, t.y - py) < 9)
        return { s: t, x: px, y: py, d, m: 'wood', tree: 1 };
  }
  return null;
}
const MARKS_ = [];
function markAt(x, y, z, m, big) {
  if (blockedAt(x + 6, y + 6)) return;
  MARKS_.push({ x, y, z, m, big, a: rnd() * 3, s: rnd(), t: tick });
  if (MARKS_.length > (LV ? 70 : 34)) MARKS_.shift();
}
function hitThing(m) {
  const h = ahead(G.x, G.y, m.a, m.reach * 0.86);
  if (!h) return;
  const z = R(20, 32),
    a = m.a,
    fist = m.kind === 'fist',
    F = fist ? 0.5 : m.kind === 'bash' ? 1.3 : 1;
  struck(h.x, h.y, z, h.m);
  if (!fist || h.m === 'cloth') markAt(h.x, h.y, z, h.m, F);
  if (h.m === 'steel') {
    for (let i = 0; i < 9 * F; i++) {
      const q = a + Math.PI + R(-1.1, 1.1),
        v = R(50, 220);
      fx.push({
        t: 'em',
        x: h.x,
        y: h.y,
        z,
        vx: Math.cos(q) * v,
        vy: Math.sin(q) * v,
        vz: R(20, 190),
        l: R(0.18, 0.5)
      });
    }
    if (!fist) flashes.push({ x: h.x, y: h.y, z, l: 0.12 });
    foley('can', 0.7 * F);
    foley('metal', 0.8 * F);
  } else if (h.m === 'wood') {
    foley('chop', 0.8 * F);
    if (h.tree) h.s.wob = 0.3;
  } else if (h.m === 'cloth') foley('cloth', 1);
  else {
    foley('wood', 0.5 * F);
    foley('scrape' in FOLEY ? 'scrape' : 'wood', 0.5 * F);
    fx.push({ t: 'sm', x: h.x, y: h.y, z, vx: -Math.cos(a) * 24, vy: -Math.sin(a) * 24, l: 0.55 });
  }
  shake = Math.min(9, shake + 3.5 * F);
  buzz(18);
  shove(G, -Math.cos(a) * 2.2 * F, -Math.sin(a) * 2.2 * F);
}
let flashes = [];
{
  struck.after((x, y, z, m) => {
    if (!mel || mel.t > mel.T) markAt(x, y, z, m || 'wall', 0.55);
  });
}
function drawMk(k) {
  const L = lit(k.x, k.y + 6),
    p = iso(k.x, k.y, k.z),
    q = k.big || 1,
    r = i => {
      const v = Math.sin(k.s * 91.7 + i * 47.3) * 43758.5;
      return v - Math.floor(v);
    };
  X.save();
  X.translate(p[0], p[1]);
  X.lineCap = 'round';
  if (k.m === 'steel') {
    X.fillStyle = tint('#17171a', L, 0.8);
    X.globalAlpha = 0.55;
    X.beginPath();
    X.ellipse(0, 0, 4.2 * q, 2.6 * q, k.a, 0, 7);
    X.fill();
    X.globalAlpha = 0.9;
    for (let i = 0; i < 3; i++) {
      const a = -0.5 + r(i) * 0.5,
        l = (3 + r(i + 5) * 6) * q;
      X.strokeStyle = tint(i ? '#a9adb0' : '#d8dbdc', L, 1.1);
      X.lineWidth = 0.5 + r(i + 9) * 0.5;
      X.beginPath();
      X.moveTo(-l * 0.5, (i - 1) * 1.6 * q - a * l * 0.5);
      X.lineTo(l * 0.5, (i - 1) * 1.6 * q + a * l * 0.5);
      X.stroke();
    }
  } else if (k.m === 'wood') {
    for (let i = 0; i < 4; i++) {
      X.strokeStyle = tint(i % 2 ? '#c79f6c' : '#2a1b12', L, 1);
      X.lineWidth = 0.7 + r(i) * 0.8;
      const x = (i - 1.5) * 1.4 * q;
      X.beginPath();
      X.moveTo(x, (-3 - r(i + 3) * 2) * q);
      X.lineTo(x + r(i + 6) - 0.5, (2.5 + r(i + 8) * 2.5) * q);
      X.stroke();
    }
  } else if (k.m === 'cloth') {
    X.strokeStyle = tint('#0f0c0a', L);
    X.lineWidth = 1.3;
    X.beginPath();
    X.moveTo(-4 * q, -2);
    X.lineTo(4 * q, 2);
    X.stroke();
  } else {
    X.fillStyle = tint('#14100e', L, 0.9);
    X.globalAlpha = 0.75;
    X.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785,
        l = (1.8 + r(i) * 2.2) * q;
      i ? X.lineTo(Math.cos(a) * l, Math.sin(a) * l) : X.moveTo(l, 0);
    }
    X.closePath();
    X.fill();
    X.globalAlpha = 0.85;
    X.strokeStyle = tint('#b9aa9a', L, 1);
    X.lineWidth = 0.6;
    X.beginPath();
    X.arc(0, 0.4, 2.6 * q, 0.3, 2.6);
    X.stroke();
    if (q > 0.8) {
      X.strokeStyle = tint('#120e0c', L);
      X.lineWidth = 0.5;
      for (let i = 0; i < 3; i++) {
        const a = r(i + 2) * 6.28,
          l = 5 + r(i + 4) * 5;
        X.beginPath();
        X.moveTo(0, 0);
        X.lineTo(Math.cos(a) * l * 0.5 + 1, Math.sin(a) * l * 0.5);
        X.lineTo(Math.cos(a) * l, Math.sin(a) * l);
        X.stroke();
      }
    }
  }
  X.restore();
}
{
  drawExtras.after((Q, vis) => {
    if (!G.in) for (const k of MARKS_) if (vis(k.x, k.y, 20)) Q.push([k.x + k.y + 15, 7, () => drawMk(k)]);
  });
  drawAir.after(() => {
    for (const f of flashes) {
      const p = iso(f.x, f.y, f.z),
        r = (26 * f.l) / 0.12;
      X.save();
      X.globalCompositeOperation = 'lighter';
      const g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      g.addColorStop(0, 'rgba(255,236,190,.9)');
      g.addColorStop(0.3, 'rgba(255,170,80,.4)');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      X.fillStyle = g;
      X.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
      X.restore();
    }
  });
  stepWorld.after(dt => {
    if (G.dead) return;
    roomTick(dt);
    rdyTick(dt);
    if (flashes.length) {
      for (const f of flashes) f.l -= dt;
      flashes = flashes.filter(f => f.l > 0);
    }
  });
  startWorld.after(() => {
    MARKS_.length = 0;
    flashes = [];
    G.kvx = G.kvy = 0;
    for (const e of ents) e.hx_ = e.hy_ = undefined;
  });
}

/* ---------- somebody friendly in the line of fire ---------- */
const lineOf = e => {
  for (const q of [target, cross?.e, ...ents]) {
    if (!q || q === e || q.hp <= 0 || !isFoe(q)) continue;
    const ax = q.x - G.x,
      ay = q.y - G.y,
      l = hyp(ax, ay);
    if (l < 60 || l > 760) continue;
    const t = ((e.x - G.x) * ax + (e.y - G.y) * ay) / l;
    if (t < l - 8 && t > 0 && Math.abs((e.x - G.x) * ay - (e.y - G.y) * ax) / l < 46) return true;
  }
  return false;
};
function whizzes(b, e) {
  // settled once for each bullet and person: it goes by their ear, or it does not
  if (!e.man || e.crew || isFoe(e)) return false;
  const w = (b.wz ??= new Map());
  let v = w.get(e);
  if (v === undefined) {
    v = rnd() < (lineOf(e) ? 0.92 : inFight(e) ? 0.6 : 0);
    w.set(e, v);
    if (v) {
      e.fl = Math.max(e.fl || 0, 0.55);
      e.duck_ = tick;
      if (hyp(e.x - G.x, e.y - G.y) < 420) foley('whiz', 0.7);
    }
  }
  return v;
}
FOLEY.whiz ??= (t, v) => {
  sweep(t, 3400, 900, 0.11, 0.5 * v, 2.2);
  layerN(t, 5200, 0.05, 0.3 * v, 'bandpass', 2);
};

/* ---------- if it stands there, you walk round it ---------- */
const POSTM = new Map(),
  postK = (x, y) => gk(Math.floor(x / GC), Math.floor(y / GC)),
  addPost = p => {
    const k = postK(p.x, p.y),
      L = POSTM.get(k);
    L ? L.push(p) : POSTM.set(k, [p]);
  };
let postN = -1;
function setPosts() {
  postN = CRATES[0];
  POSTM.clear();
  for (const l of FIXED)
    if (l.k === 'lamp') addPost({ x: l.x, y: l.y, r: 3.5, m: 'steel' });
    else if (l.k === 'fire') addPost({ x: l.x, y: l.y, r: 11, m: 'steel' });
  for (const p of PYRES) addPost({ x: p.x, y: p.y, r: 17, m: 'stone' });
  for (const c of CRATES)
    addPost({ x: c.x, y: c.y, r: 12, m: c.v > 2 ? 'steel' : 'wood', gone: () => G.broken[c.id] !== undefined });
  for (const c of chests)
    if (!SOLIDC(c)) addPost({ x: c.x, y: c.y, r: 10, m: 'wood', gone: () => G.used[c.id] !== undefined });
  for (const f of FK) {
    const q = supSpot(f);
    addPost({ x: q[0], y: q[1], r: 15, m: 'wood' });
  }
}
const SOLIDC = c => blockedAt(c.x, c.y);
function postAt(x, y, pad = 0) {
  const i = Math.floor(x / GC),
    j = Math.floor(y / GC);
  for (let a = i - 1; a <= i + 1; a++)
    for (let b = j - 1; b <= j + 1; b++) {
      const L = POSTM.get(gk(a, b));
      if (L)
        for (const p of L)
          if (Math.abs(p.x - x) < 40 && Math.abs(p.y - y) < 40 && hyp(p.x - x, p.y - y) < p.r + pad && !p.gone?.())
            return p;
    }
  return null;
}
{
  const c0 = collide;
  collide = (e, r) => {
    const hit = c0(e, r);
    if (!G || (CRATES[0] !== postN && !CRATES[0])) return hit;
    if (CRATES[0] !== postN) setPosts();
    const q = Math.min(r, 13),
      p = postAt(e.x, e.y, q);
    if (!p) return hit;
    const dx = e.x - p.x,
      dy = e.y - p.y,
      d = hyp(dx, dy),
      w = p.r + q;
    if (d < 0.1) {
      e.x += w;
      return true;
    }
    const push = Math.min(w - d, 6);
    e.x += (dx / d) * push;
    e.y += (dy / d) * push;
    c0(e, r);
    return true;
  };
}
{
  const a0 = ahead;
  ahead = (x, y, a, reach) => {
    const h = a0(x, y, a, reach);
    for (let d = 6; d <= reach; d += 2.5) {
      if (h && d > h.d) break;
      const px = x + Math.cos(a) * d,
        py = y + Math.sin(a) * d,
        p = postAt(px, py);
      if (p) return { s: p, x: px, y: py, d, m: p.m };
    }
    return h;
  };
}

{
  const d0 = doesWhat;
  doesWhat = i => {
    const L = d0(i);
    if (i?.suit && i.cond < 70)
      L.unshift(
        i.cond < 20
          ? 'Wrecked. It protects almost nothing until it is repaired.'
          : i.cond < 45
            ? 'Badly damaged. Most of its protection is gone.'
            : 'Damaged. Repair it past 70% to get most of its protection back.'
      );
    return L;
  };
}
