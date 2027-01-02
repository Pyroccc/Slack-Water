// Slack Water: the crosshairs. One set of marks, cut the same way, for the mouse, the stance, whoever you are about to shoot and the laser.
// They only draw. How wide they open is worked out where they are called from, out of the gun, your feet and your hands.
// The shape says what you hold. Marks on the slant always mean there is somebody under it, and a cross in the middle means a jam.
const RETC = {
  bone: ['#fff8e8', '#d9c9a8'],
  red: ['#ff6a4a', '#e0341f'],
  green: ['#c4ffd2', '#5fc87d'],
  dark: '#0c0807'
};
const RETQ = Math.PI / 2;
function retKind(g) {
  const D = g && GUNS[g.k];
  if (!D) return 'none';
  if (D.pel) return 'shot';
  if (g.k === 'xbow') return 'bow';
  if (D.auto) return D.kg > 5 ? 'heavy' : 'auto';
  return D.kg >= 2 && D.range >= 500 ? 'long' : 'hand';
}
// a tapered mark pointing at the middle, from r0 out to r1, w0 wide at the near end and w1 at the far one
function retBlade(P, a, r0, r1, w0, w1) {
  const c = Math.cos(a),
    s = Math.sin(a),
    at = (r, w) => [c * r - s * w, s * r + c * w];
  P.moveTo(...at(r0, -w0 / 2));
  P.lineTo(...at(r1, -w1 / 2));
  P.lineTo(...at(r1, w1 / 2));
  P.lineTo(...at(r0, w0 / 2));
  P.closePath();
}
// a curved mark, thick in the middle and thin at both ends
function retArc(P, a, r, half, w) {
  P.moveTo(Math.cos(a - half) * r, Math.sin(a - half) * r);
  P.arc(0, 0, r, a - half, a + half);
  for (let i = 1; i <= 8; i++) {
    const q = half - (half * i) / 4,
      e = r + w * (1 - (q / half) ** 2);
    P.lineTo(Math.cos(a + q) * e, Math.sin(a + q) * e);
  }
  P.closePath();
}
// a small arrowhead pointing in
function retPip(P, a, r, z) {
  const c = Math.cos(a),
    s = Math.sin(a),
    at = (u, v) => [c * u - s * v, s * u + c * v];
  P.moveTo(...at(r, 0));
  P.lineTo(...at(r + z, -z * 0.62));
  P.lineTo(...at(r + z * 0.62, 0));
  P.lineTo(...at(r + z, z * 0.62));
  P.closePath();
}
function retDot(P, r) {
  P.moveTo(r, 0);
  P.arc(0, 0, r, 0, 7);
}
// k makes the marks themselves bigger in stance, where they are all you look at; s, the opening, is never touched
const RETS = {
  hand(P, s, k) {
    for (let i = 0; i < 4; i++) retBlade(P, i * RETQ, s, s + 9 * k, 1.5, 3.1 * k);
  },
  auto(P, s, k) {
    // open at the top, where the barrel climbs
    for (const i of [0, 1, 2]) retBlade(P, i * RETQ, s, s + 10 * k, 1.6, 3.2 * k);
  },
  heavy(P, s, k) {
    for (const i of [0, 2]) {
      retBlade(P, i * RETQ, s, s + 9 * k, 2.4, 4.4 * k);
      retArc(P, i * RETQ, s + 13 * k, 0.5, 2.4);
    }
    retBlade(P, RETQ, s, s + 9 * k, 2.2, 3.8 * k);
  },
  shot(P, s, k) {
    for (let i = 0; i < 4; i++) retArc(P, i * RETQ, s + 1, 0.56, 2.5 * k);
    for (const i of [0, 2]) retBlade(P, i * RETQ, s + 6 * k, s + 12 * k, 1.5, 2.8 * k);
  },
  long(P, s, k) {
    for (let i = 0; i < 4; i++) {
      retBlade(P, i * RETQ, s, s + 8 * k, 1.1, 1.5);
      retBlade(P, i * RETQ, s + 8 * k, s + 14 * k, 2.8, 3.4 * k);
    }
  },
  bow(P, s, k) {
    for (const i of [0, 2]) retBlade(P, i * RETQ, s, s + 9 * k, 1.4, 2.8 * k);
    for (const [o, w] of [
      [0, 5.5],
      [6, 4],
      [11.5, 2.6]
    ]) {
      const y = s + o * k,
        u = w * k,
        t = 2.1;
      P.moveTo(0, y);
      P.lineTo(u, y + u * 0.7);
      P.lineTo(u, y + u * 0.7 + t);
      P.lineTo(0, y + t);
      P.lineTo(-u, y + u * 0.7 + t);
      P.lineTo(-u, y + u * 0.7);
      P.closePath();
    }
  },
  none(P, s, k) {
    for (let i = 0; i < 4; i++) retArc(P, i * RETQ, s + 1, 0.5, 1.9 * k);
  }
};
function retPaint(P, far, [hi, lo], edge = 2) {
  // a soft dark rim keeps it readable on snow-pale concrete and in firelight alike
  X.lineJoin = 'round';
  X.strokeStyle = RETC.dark;
  const a = X.globalAlpha;
  X.globalAlpha = a * 0.25;
  X.lineWidth = edge + 2.6;
  X.stroke(P);
  X.globalAlpha = a * 0.8;
  X.lineWidth = edge;
  X.stroke(P);
  X.globalAlpha = a;
  const g = X.createRadialGradient(0, 0, 0, 0, 0, far);
  g.addColorStop(0.45, hi);
  g.addColorStop(1, lo);
  X.fillStyle = g;
  X.fill(P);
}
// it opens at once and settles a little slower, so a shot reads as a kick and not a flicker
const RETG = { s: 0, t: 0 };
function retOpen(s) {
  const now = performance.now() / 1000,
    dt = now - RETG.t;
  RETG.t = now;
  if (calm || dt > 0.25) return (RETG.s = s);
  return (RETG.s += (s - RETG.s) * (1 - Math.exp(-dt * (s > RETG.s ? 45 : 16))));
}
const retSnap = v => Math.round(v * dpr) / dpr;
function drawReticle(x, y, want, col, on) {
  const s = retOpen(want),
    k = stance ? 1.25 : 1,
    P = new Path2D();
  X.save();
  X.translate(retSnap(x), retSnap(y));
  RETS[retKind(gun())](P, s, k);
  if (on) for (let i = 0; i < 4; i++) retPip(P, (i + 0.5) * RETQ, s + 8, 7);
  if (jammed) for (let i = 0; i < 4; i++) retBlade(P, (i + 0.5) * RETQ, 0, 5.5, 1.8, 1.8);
  else retDot(P, stance ? 2 : 1.6);
  retPaint(P, s + 18 * k, RETC[col]);
  X.restore();
}
function drawLock(x, y, t, hot) {
  // the marks turn and close in as your aim settles on them
  const s = 8 + (1 - t) * 9,
    P = new Path2D();
  X.save();
  X.translate(retSnap(x), retSnap(y));
  X.globalAlpha = (hot ? 0.95 : 0.75) * (0.35 + 0.65 * t);
  const turn = calm ? 0 : (1 - t) * 0.7;
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * RETQ + turn;
    retPip(P, a, s, 8);
  }
  retDot(P, 1.5);
  retPaint(P, s + 12, RETC[hot ? 'red' : 'bone']);
  X.restore();
}
function drawLaserEnd(x, y, kind) {
  // on an enemy: slanted marks. On someone you should not shoot: a barred ring. On a wall: a plain dot
  const P = new Path2D();
  X.save();
  X.translate(x, y);
  if (kind === 'foe') {
    for (let i = 0; i < 4; i++) retPip(P, (i + 0.5) * RETQ, 7, 6.5);
    retDot(P, 2.6);
  } else if (kind === 'friend') {
    for (const a of [0, Math.PI]) retArc(P, a + 0.78, 8, 1.3, 2.2);
    retBlade(P, -0.78, -6, 6, 1.9, 1.9);
  } else retDot(P, 2.2);
  retPaint(P, 13, RETC[kind === 'friend' ? 'green' : 'red'], 2.2);
  X.restore();
}
function drawReload(x, y, f) {
  // a thin dial round you, twelve notches, with a bright tip where it has got to
  const r = 36,
    a0 = -RETQ,
    a1 = a0 + Math.PI * 2 * f;
  X.save();
  X.translate(x, y);
  X.lineCap = 'butt';
  X.strokeStyle = '#0c0807b0';
  X.lineWidth = 6;
  X.beginPath();
  X.arc(0, 0, r, 0, 7);
  X.stroke();
  X.strokeStyle = '#efe0c038';
  X.lineWidth = 2;
  X.beginPath();
  X.arc(0, 0, r, 0, 7);
  X.stroke();
  if (f > 0) {
    X.strokeStyle = '#e9d6ae';
    X.lineWidth = 3;
    X.beginPath();
    X.arc(0, 0, r, a0, a1);
    X.stroke();
  }
  X.strokeStyle = '#0c0807';
  X.lineWidth = 1.4;
  X.beginPath();
  for (let i = 0; i < 12; i++) {
    const c = Math.cos((i * Math.PI) / 6),
      s = Math.sin((i * Math.PI) / 6);
    X.moveTo(c * (r - 3), s * (r - 3));
    X.lineTo(c * (r + 3), s * (r + 3));
  }
  X.stroke();
  const P = new Path2D();
  retBlade(P, a1, r - 4.5, r + 4.5, 2.4, 2.4);
  retPaint(P, r + 5, RETC.bone, 2);
  X.restore();
}
