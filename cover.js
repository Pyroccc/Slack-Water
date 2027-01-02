// Slack Water: shooting stance, strafing and cover. Low things (sandbags, barriers, cars, graves) never stop a bullet
// outright: they give whoever is close behind them a chance to be missed, and a better one if crouched.
const LOWS = solids.filter(s => !opaque(s) && s.t !== 'water');
let stance = false,
  strafe = false,
  cross = null,
  snapTo = null,
  crouch = 0,
  coverNow = 0;
const toWorld = (sx, sy, z = 38) => {
  const c = camIso(),
    [a, b] = unvec((sx - vw / 2) / zoom + c[0], (sy - vh / 2) / zoom + c[1] + z * ZS);
  return { x: a, y: b };
};
const toScreen = (x, y, z = 38) => {
  const p = iso(x, y, z),
    c = camIso();
  return [vw / 2 + (p[0] - c[0]) * zoom, vh / 2 + (p[1] - c[1]) * zoom];
};
function coverOf(x, y, fx_, fy, low) {
  // chance that a shot from (fx_, fy) is caught by something low in front of (x, y)
  const d = hyp(fx_ - x, fy - y);
  if (d < 55) return 0;
  const ux = (fx_ - x) / d,
    uy = (fy - y) / d;
  for (let t = 10; t <= 40; t += 5) {
    const px = x + ux * t,
      py = y + uy * t,
      L = grid.get(gk(Math.floor(px / GC), Math.floor(py / GC)));
    if (L)
      for (const s of L)
        if (!opaque(s) && s.t !== 'water' && px > s.x - 3 && px < s.x + s.w + 3 && py > s.y - 3 && py < s.y + s.h + 3)
          return s.t === 'tree' ? 0.3 : low ? 0.8 : 0.4;
  }
  return 0;
}
function findCover(x, y, tx, ty, reach, min = 90, max = 420, who) {
  // the best spot behind something low, away from a threat
  let best = null,
    bs = reach;
  for (const s of LOWS) {
    if (s.t === 'tree') continue;
    const cx = s.x + s.w / 2,
      cy = s.y + s.h / 2;
    if (Math.abs(cx - x) > reach + 60 || Math.abs(cy - y) > reach + 60) continue;
    const dx = cx - tx,
      dy = cy - ty,
      d = hyp(dx, dy) || 1,
      ux = dx / d,
      uy = dy / d,
      t = Math.min(s.w / 2 / (Math.abs(ux) || 1e-6), s.h / 2 / (Math.abs(uy) || 1e-6)) + 15,
      px = cx + ux * t,
      py = cy + uy * t,
      q = hyp(px - x, py - y),
      far = hyp(px - tx, py - ty);
    if (
      q > bs ||
      far < min ||
      far > max ||
      blockedAt(px, py) ||
      nearSnags().some(n => live(n) && hyp(n.x - px, n.y - py) < SNAGS[n.k].r + 14)
    )
      continue;
    if (who && ents.some(e => e !== who && e.cov && hyp(e.cov.x - px, e.cov.y - py) < 26)) continue;
    bs = q;
    best = { x: px, y: py };
  }
  return best;
}
function setStance(on) {
  if (!G || !running) return;
  stance = on ?? !stance;
  document.body.classList.toggle('stance', stance);
  $('#stance').setAttribute('aria-pressed', stance);
  foley('cloth', 0.7);
  buzz(15);
  snapTo = null;
  steady = 0;
  if (stance) {
    const t = target || aimAt(),
      a = t ? Math.atan2(t.y - G.y, t.x - G.x) : G.ang;
    cross = t ? { x: t.x, y: t.y, e: t } : { x: G.x + Math.cos(a) * 190, y: G.y + Math.sin(a) * 190 };
    const c = findCover(G.x, G.y, G.x + Math.cos(a) * 230, G.y + Math.sin(a) * 230, 85, 60, 999);
    if (c && !clawsNear()) snapTo = { ...c, l: 0.7 };
    runOn = false;
  } else cross = null;
}
const clawsNear = () =>
  ents.some(
    e =>
      !e.man &&
      e.hp > 0 &&
      !e.pet &&
      hyp(e.x - G.x, e.y - G.y) < 260 &&
      (e.tgt || e.see || e.mem > 0 || hyp(e.x - G.x, e.y - G.y) < 130)
  ); // cover is no use against teeth: you hold your ground
const setStrafe = hookable(function setStrafe(on) {
  strafe = on ?? !strafe;
  $('#strafe').setAttribute('aria-pressed', strafe);
  buzz(10);
  sfx('click');
});
function aimCross(sx, sy) {
  // a tap puts the cross hair there; tapping someone keeps it on them
  let e = null,
    bd = 34;
  for (const t of ents) {
    if (t.fix || t.hp <= 0) continue;
    const p = toScreen(t.x, t.y, t.k === 'lark' ? 8 : 30),
      d = hyp(p[0] - sx, (p[1] - sy) * 0.75);
    if (d < bd && los(G.x, G.y, t.x, t.y)) {
      bd = d;
      e = t;
    }
  }
  const w = toWorld(sx, sy);
  cross = e ? { x: e.x, y: e.y, e } : w;
}
function nudgeCross(dx, dy) {
  if (!cross) return;
  const p = toScreen(cross.x, cross.y);
  const w = toWorld(clamp(p[0] + dx, 16, vw - 16), clamp(p[1] + dy, 16, vh - 16));
  cross = w;
}
const stanceTick = hookable(function stanceTick(dt) {
  crouch += ((stance ? 1 : 0) - crouch) * Math.min(1, dt * 11);
  if (stance && cross) {
    if (inp.mouse) cross = toWorld(inp.ax, inp.ay);
    else if (cross.e) {
      if (cross.e.hp <= 0) cross.e = null;
      else if (los(G.x, G.y, cross.e.x, cross.e.y)) {
        const k = Math.min(1, dt * 9);
        cross.x += (cross.e.x - cross.x) * k;
        cross.y += (cross.e.y - cross.y) * k;
      } else cross.e = null;
    }
    crossLimit();
  }
  if (snapTo && !Number.isFinite(snapTo.x + snapTo.y)) snapTo = null; // never run toward nowhere
  if (snapTo) {
    snapTo.l -= dt;
    const d = hyp(snapTo.x - G.x, snapTo.y - G.y);
    const n = snapTo.next?.length ? snapTo.next : null,
      to = snapTo.to; // where the run ends, when it was a run to a chosen spot
    if (n && d < (snapTo.l <= 0 ? 9 : 4)) {
      const q = n.shift();
      q.next = n;
      q.to = to;
      snapTo = q;
    } else if (!n && d < (to ? 0.5 : 4)) {
      if (to) [G.x, G.y] = [to.x, to.y]; // exactly on the mark
      snapTo = null;
    } else if (snapTo.l <= 0) {
      // something held you up: look for the way again, twice at most
      snapTo = null;
      if (to?.n > 0 && openAt(to.x, to.y, 11)) slideTo(to.x, to.y, to.n - 1);
    } else {
      const v = Math.min(d, (snapTo.v || 190) * dt);
      G.step = (G.step || 0) + v;
      G.x += ((snapTo.x - G.x) / d) * v;
      G.y += ((snapTo.y - G.y) / d) * v;
    }
  }
  const T = cross || target;
  coverNow = T ? coverOf(G.x, G.y, T.x, T.y, stance) : 0;
});
const drawCross = hookable(function drawCross() {
  // the red cross hair
  if (!stance || !cross || !running || LAZ.on) return;
  const [x, y] = toScreen(cross.x, cross.y),
    g = gun(),
    s = 6 + (g ? GUNS[g.k].spread * 60 : 0) + (1 - clamp(steady, 0, 1)) * 12 + moving / 14 + (fireT > 0 ? 7 : 0),
    on = cross.e;
  X.lineCap = 'butt';
  for (const [c, w] of [
    ['#0009', 5],
    [on ? '#ff3b26' : '#e8402c', 2.4]
  ]) {
    X.strokeStyle = c;
    X.lineWidth = w;
    X.beginPath();
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      X.moveTo(x + a * s, y + b * s);
      X.lineTo(x + a * (s + 13), y + b * (s + 13));
    }
    X.stroke();
  }
  X.fillStyle = '#ff3b26';
  X.beginPath();
  X.arc(x, y, 2.4, 0, 7);
  X.fill();
  if (on) {
    X.strokeStyle = '#ff3b26';
    X.lineWidth = 1.5;
    X.beginPath();
    X.arc(x, y, s + 6, 0, 7);
    X.stroke();
  }
});
function takeCover(e, dt, D) {
  // people in a fight run for something low, duck, and pop up to shoot
  e.cvT = (e.cvT || 0) - dt;
  if (e.cvT <= 0) {
    e.cvT = R(2.8, 5);
    e.cov = findCover(e.x, e.y, e.lx, e.ly, 230, 95, D.range * 0.8, e);
  }
  if (!e.cov) {
    e.low = 0;
    return null;
  }
  const q = hyp(e.cov.x - e.x, e.cov.y - e.y);
  if ((e.stuck || 0) > 0.9) {
    e.cov = null;
    e.cvT = 2;
    e.low = 0;
    return null;
  }
  if (q > 9) {
    e.low = 0;
    return { x: e.cov.x, y: e.cov.y, sp: 112 };
  }
  e.low = !e.bst && e.cd > 0.3 ? 1 : 0;
  return { x: e.x, y: e.y, sp: 0 };
}

/* ---------- drawing the new cover ---------- */
function drawCover(o, L) {
  const { x, y, w, h, s } = o,
    along = w >= h,
    len = along ? w : h,
    dp = along ? h : w,
    at = (a, b, z) => (along ? iso(x + a, y + b, z) : iso(x + b, y + a, z));
  {
    const P = [iso(x - 4, y - 4), iso(x + w + 9, y - 4), iso(x + w + 9, y + h + 9), iso(x - 4, y + h + 9)];
    X.fillStyle = 'rgba(5,4,6,.4)';
    X.beginPath();
    P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    X.fill();
  }
  if (s.cv === 'bags') {
    for (let r = 0; r < 4; r++) {
      const n = Math.round(len / 14) - (r > 2 ? 1 : 0),
        off = (r % 2) * 5;
      for (let q = 0; q < (r < 2 ? 2 : 1); q++)
        for (let i = 0; i < n; i++) {
          const a = along ? i : n - 1 - i,
            p = at(7 + a * 14 + off - (r > 2 ? 0 : 2), dp * (r < 2 ? 0.28 + q * 0.5 : 0.55), 4 + r * 6.4),
            k = 0.8 + ((a * 7 + r * 3 + (x | 0)) % 5) * 0.07;
          X.save();
          X.translate(p[0], p[1]);
          X.rotate(along ? 0.46 : -0.46);
          X.fillStyle = tint('#8a7a58', L, 0.32);
          X.beginPath();
          X.ellipse(0, 0, 8.8, 5, 0, 0, 7);
          X.fill();
          X.fillStyle = tint('#8a7a58', L, k * 0.72);
          X.beginPath();
          X.ellipse(0, 0, 8, 4.3, 0, 0, 7);
          X.fill();
          X.fillStyle = tint('#a39270', L, k);
          X.beginPath();
          X.ellipse(-0.8, -1.3, 6.3, 2.5, 0, 0, 7);
          X.fill();
          X.strokeStyle = tint('#50452f', L);
          X.lineWidth = 0.7;
          X.beginPath();
          X.moveTo(5.5, -3);
          X.lineTo(6.5, 2.5);
          X.stroke();
          X.restore();
        }
    }
    return;
  }
  if (s.cv === 'jersey') {
    if (coverCast('jer', o, L)) return;
    prism(x, y, w, h, 0, 8, '#8b8880', L);
    along
      ? prism(x + 1, y + h * 0.28, w - 2, h * 0.44, 8, 27, '#a09c92', L)
      : prism(x + w * 0.28, y + 1, w * 0.44, h - 2, 8, 27, '#a09c92', L);
    const f = along ? dp * 0.72 : dp * 0.72;
    for (let i = 8; i < len - 8; i += 17) {
      const a = at(i, f + 0.5, 13),
        b = at(i + 6, f + 0.5, 23),
        c = at(i + 13, f + 0.5, 23),
        d = at(i + 7, f + 0.5, 13);
      X.fillStyle = tint('#b1452d', L, 0.85);
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.lineTo(...c);
      X.lineTo(...d);
      X.fill();
    }
    X.strokeStyle = tint('#39352f', L);
    X.lineWidth = 0.9;
    const a = at(len * 0.4, f + 0.5, 26),
      b = at(len * 0.46, f + 0.5, 14),
      c = at(len * 0.42, f + 0.5, 6);
    X.beginPath();
    X.moveTo(...a);
    X.lineTo(...b);
    X.lineTo(...c);
    X.stroke();
    return;
  }
  if (s.cv === 'bin') {
    prism(x, y, w, h, 3, 26, '#3d5a4e', L);
    prism(x - 1, y - 1, w + 2, h + 2, 26, 30, '#2d443b', L);
    X.strokeStyle = tint('#1f3029', L);
    X.lineWidth = 1.2;
    for (let i = 9; i < len; i += 10) {
      const a = at(i, dp, 5),
        b = at(i, dp, 25);
      X.beginPath();
      X.moveTo(...a);
      X.lineTo(...b);
      X.stroke();
    }
    const r = at(len * 0.3, dp + 0.3, 8);
    X.fillStyle = tint('#7a4a2c', L);
    X.beginPath();
    X.ellipse(r[0], r[1], 6, 4, 0.4, 0, 7);
    X.fill();
    return;
  }
  for (let i = 0; i < Math.round(len / 23); i++) {
    const a = i * 23 + 1,
      z = 23 + ((i + (x | 0)) % 2) * 3,
      b = along ? [x + a, y + 1, 20, h - 2] : [x + 1, y + a, w - 2, 20];
    prism(...b, 0, z, '#75563a', L);
    X.strokeStyle = tint('#33231a', L);
    X.lineWidth = 1;
    for (const [f0, f1] of [
      [2, z - 2],
      [z - 2, 2]
    ]) {
      const p = iso(b[0] + 1, b[1] + b[3], f0),
        q = iso(b[0] + b[2] - 1, b[1] + b[3], f1);
      X.beginPath();
      X.moveTo(...p);
      X.lineTo(...q);
      X.stroke();
      if (f0 < 3) break;
    }
    for (const u of [1.5, z - 1.5]) {
      const p = iso(b[0], b[1] + b[3], u),
        q = iso(b[0] + b[2], b[1] + b[3], u);
      X.strokeStyle = tint('#93704d', L);
      X.lineWidth = 2.2;
      X.beginPath();
      X.moveTo(...p);
      X.lineTo(...q);
      X.stroke();
    }
  }
}
