// Slack Water: a door is a thing you can walk into. An open one swings away from whoever leans on it, any of them can be shot or beaten to pieces.
const LEAFHP = 170,
  LEAFW = []; // planks on the ground where one came apart
const segNear = (x, y, a, b) => {
  // how far a point is from a line, and how far along it
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1),
    px = a[0] + dx * u,
    py = a[1] + dy * u;
  return { u, d: hyp(x - px, y - py), px, py };
};
// the leaf turns away from whatever is touching it. What it cannot give, the body has to
function leafPress(o, e, r, solid) {
  const E = doorGeo(o),
    a = E.at(0),
    b = E.at(1),
    q = segNear(e.x, e.y, a, b),
    gap = r + 2.5 - q.d;
  if (gap <= 0) return 0;
  const side = (b[0] - a[0]) * (e.y - a[1]) - (b[1] - a[1]) * (e.x - a[0]) > 0 ? 1 : -1,
    // which way the angle has to go to move the leaf off that side
    c1 = { ...o, a: o.a + 0.02 },
    n1 = segNear(e.x, e.y, doorGeo(c1).at(0), doorGeo(c1).at(1)),
    dir = n1.d > q.d ? 1 : -1,
    arm = Math.max(12, q.u * E.w),
    turn = Math.min(0.09, gap / arm / (o.sw || 1.86)),
    was = o.a;
  o.a = clamp(o.a + dir * turn, 0, 1.12);
  o.v = dir * Math.min(3, turn * 40);
  const gave = Math.abs(o.a - was) / (turn || 1);
  if (solid) {
    // it is heavy: you feel it even when it moves, and at the end of its swing it is a wall
    const k = (gave > 0.9 ? 0.4 : 1) * gap,
      nx = q.d > 0.4 ? (e.x - q.px) / q.d : (-(b[1] - a[1]) / E.w) * side,
      ny = q.d > 0.4 ? (e.y - q.py) / q.d : ((b[0] - a[0]) / E.w) * side;
    e.x += nx * k;
    e.y += ny * k;
    collide(e, r);
  }
  return dir;
}
function leafTick(dt) {
  for (const o of doorsNear(G.x, G.y)) {
    if (!doorOn(o) || (o.a < 0.06 && !o.want)) continue;
    if (Math.abs(o.cx - G.x) < 90 && Math.abs(o.cy - G.y) < 90 && !G.dead) {
      const d = leafPress(o, G, 10, 1);
      if (d) {
        if (!(o.crk > tick)) {
          o.crk = tick + 0.7;
          foley('creak', 0.35);
        }
        if (d < 0 && o.want && !o.base && o.a < 0.6) {
          doorGo(o, 0, P0);
          o.v = -1.6;
        }
      }
    }
    for (const e of ents)
      if (e.hp > 0 && !e.fix && !e.tur && Math.abs(e.x - o.cx) < 80 && Math.abs(e.y - o.cy) < 80) leafPress(o, e, 7, 0);
  }
}
function leafHurt(o, n, a, x, y, z) {
  o.hp = (o.hp ?? LEAFHP) - n;
  const E = doorGeo(o),
    q = segNear(x, y, E.at(0), E.at(1));
  (o.holes ??= []).push([clamp(q.u, 0.06, 0.94), clamp(z, 5, 39), rnd(), Math.min(1.3, 0.45 + n / 75)]);
  if (o.holes.length > 16) o.holes.shift();
  for (let i = 0; i < 3 + n / 12; i++) splinter({ x, y, v: 0 }, a + (i % 3 ? 0 : Math.PI), 0.6);
  foley('wood', 0.7);
  if (o.hp > 0) {
    // a knock moves it, if it is standing open
    if (o.a > 0.08) o.v += (rnd() < 0.5 ? -1 : 1) * Math.min(2.4, n / 24);
    return;
  }
  o.gone = 1;
  (G.drb ??= {})[o.id] = 1;
  for (let i = 0; i < 6; i++) {
    const v = E.at((i + 0.5) / 6);
    LEAFW.push({
      x: v[0] + Math.cos(a) * R(6, 34) + R(-10, 10),
      y: v[1] + Math.sin(a) * R(6, 34) + R(-10, 10),
      a: R(0, 3.1),
      l: R(11, 27),
      w: R(3, 6.5),
      n: (o.st * 7) | 0,
      s: rnd()
    });
  }
  if (LEAFW.length > 60) LEAFW.splice(0, LEAFW.length - 60);
  for (let i = 0; i < 16; i++) splinter({ x: o.cx + R(-18, 18), y: o.cy + R(-6, 6), v: 0 }, a + R(-0.8, 0.8), 1);
  for (let i = 0; i < 8; i++)
    fx.push({
      t: 'sm',
      x: o.cx + R(-24, 24),
      y: o.cy + R(-8, 8),
      z: R(4, 44),
      vx: Math.cos(a) * 26,
      vy: Math.sin(a) * 26,
      l: R(0.5, 1.1)
    });
  foley('apart', 1.1);
  foley('slam', 0.7);
  foley('wood', 0.9, 0.09);
  shake = Math.min(10, shake + 5);
  doorSet(o);
}
const leafAt = (x, y, r) => {
  for (const o of doorsNear(x, y)) {
    if (!doorOn(o) || Math.abs(o.cx - x) > 75 || Math.abs(o.cy - y) > 75) continue;
    const E = doorGeo(o);
    if (segNear(x, y, E.at(0), E.at(1)).d < r) return o;
  }
  return null;
};
{
  const c0 = crateShot;
  crateShot = b => {
    if (!G.in && DOORL.length) {
      const o = leafAt(b.x, b.y, 4.2);
      // guards do not shoot their own gate to bits by missing
      if (o && !(o.base && b.owner !== P0) && !(b.sx !== undefined && hyp(b.x - b.sx, b.y - b.sy) < 6)) {
        leafHurt(
          o,
          b.dmg * (b.owner === P0 ? 1 : 0.5),
          Math.atan2(b.vy, b.vx),
          b.x,
          b.y,
          (b.z ?? 38) - hill(b.x, b.y) - 8
        );
        return true;
      }
    }
    return c0(b);
  };
  const h0 = hitThing;
  hitThing = m => {
    if (!G.in)
      for (let d = 8; d <= m.reach * 0.8; d += 4) {
        const x = G.x + Math.cos(m.a) * d,
          y = G.y + Math.sin(m.a) * d,
          o = leafAt(x, y, 4);
        if (!o) continue;
        leafHurt(o, m.kind === 'fist' ? 14 : m.kind === 'bash' ? 58 : 34, m.a, x, y, R(16, 32));
        shake = Math.min(9, shake + 3);
        buzz(18);
        return;
      }
    h0(m);
  };
  doorSet.after(o => {
    // it never becomes a wall with you standing in it
    if (
      o.s.x > 0 &&
      G &&
      G.x > o.s.x - 10 &&
      G.x < o.s.x + o.s.w + 10 &&
      G.y > o.s.y - 10 &&
      G.y < o.s.y + o.s.h + 10 &&
      o.a > 0.02
    )
      o.s.x = -9999;
  });
  stepWorld.after(dt => {
    if (running && !G.in) leafTick(dt);
  });
  startWorld.before(() => {
    LEAFW.length = 0;
    for (const o of DOORL) {
      o.gone = G.drb?.[o.id] ? 1 : 0;
      o.hp = LEAFHP;
      o.holes = null;
    }
  });
  // people mend their own gate once the sirens stop
  afterTurn.after(() => {
    for (const o of DOORL)
      if (o.gone && (o.base || o.mine)) {
        o.gone = 0;
        o.hp = LEAFHP;
        o.holes = null;
        delete G.drb[o.id];
        doorSet(o);
      }
  });
}
const DLEAF = ['#3a281b', '#303836', '#47201a', '#283630', '#443f37', '#232e3a', '#5f523b'];
function leafHoles(o, P, L) {
  for (const [u, z, s, k] of o.holes) {
    const p = P(u, z, 3.4),
      e = P(u + 0.03 * k, z, 3.4),
      w = Math.max(0.5, Math.hypot(e[0] - p[0], e[1] - p[1])),
      h = 1.5 * k;
    X.fillStyle = tint('#a98a5f', L);
    X.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698 + s,
        q = i % 2 ? 1.9 : 1.15 + ((s * 7 + i) % 1) * 0.5;
      X.lineTo(p[0] + Math.cos(a) * w * q, p[1] + Math.sin(a) * h * q * 1.25);
    }
    X.fill();
    X.fillStyle = '#080605';
    X.beginPath();
    X.ellipse(p[0], p[1], w, h, 0, 0, 7);
    X.fill();
  }
}
{
  const d0 = drawDoor;
  drawDoor = o => {
    d0(o);
    if (!o.holes?.length) return;
    const E = doorGeo(o);
    leafHoles(
      o,
      (u, z, d) => iso(...E.at(u, d), z),
      lit(o.cx, o.cy).map(v => v + 0.1)
    );
  };
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const w of LEAFW)
      if (vis(w.x, w.y))
        Q.push([
          w.x + w.y - 14,
          7,
          () => {
            const c = Math.cos(w.a),
              s = Math.sin(w.a),
              at = (f, r, z) => iso(w.x + c * f - s * r, w.y + s * f + c * r, z),
              L = lit(w.x, w.y).map(v => v + 0.06),
              fill = (A, col) => {
                X.fillStyle = tint(col, L);
                X.beginPath();
                A.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
                X.fill();
              },
              l = w.l / 2,
              r = w.w / 2;
            X.fillStyle = '#0005';
            X.beginPath();
            X.ellipse(...at(1, 2, 0), l * 0.9, r + 1.4, Math.atan2(s + c, (c - s) * 2), 0, 7);
            X.fill();
            fill(
              [
                at(-l, -r, 1.6),
                at(l - 2, -r, 1.6),
                at(l + 2, 0, 1.6),
                at(l - 3, r, 1.6),
                at(-l + 2, r, 1.6),
                at(-l - 2, r * 0.3, 1.6)
              ],
              DLEAF[w.n]
            );
            fill([at(l - 2, -r, 1.7), at(l + 2, 0, 1.7), at(l - 3, r, 1.7), at(l - 5, 0, 1.7)], '#8d7350');
            X.strokeStyle = '#0007';
            X.lineWidth = 0.6;
            X.beginPath();
            X.moveTo(...at(-l, r * 0.2, 1.7));
            X.lineTo(...at(l * 0.7, -r * 0.2, 1.7));
            X.stroke();
          }
        ]);
    // what is left on the hinges
    for (const o of doorsNear(camx, camy)) {
      if (!o.gone || !vis(o.cx, o.cy)) continue;
      const E = doorGeo(o);
      Q.push([
        E.hx + E.hy + 4,
        7,
        () => {
          const P = (u, z) => iso(...E.at(u, 1), z),
            L = lit(o.cx, o.cy).map(v => v + 0.05);
          for (const [c, k] of [
            ['#8d7350', 1],
            [DLEAF[(o.st * 7) | 0], 0.74]
          ]) {
            X.fillStyle = tint(c, L);
            X.beginPath();
            [
              [0, 0],
              [0.2, 0],
              [0.12, 6],
              [0.17, 13],
              [0.08, 19],
              [0.15, 27],
              [0.09, 34],
              [0.13, 43],
              [0, 43]
            ].forEach(([u, z], i) => (i ? X.lineTo(...P(u * k, z)) : X.moveTo(...P(u, z))));
            X.fill();
          }
        }
      ]);
    }
  });
}
