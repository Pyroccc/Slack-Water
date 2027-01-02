// Slack Water: the cars themselves, turned any way they were left. Sedans, wagons, pickups and vans, in the colors people
// bought them in, with eleven years of river on them. And the tents and watchtowers in the yards, which come out of the same box.

const CPAINT = ['#6d7a7b', '#84473a', '#97907f', '#46535a', '#5b6b52', '#a08a55', '#3d4a66', '#7c7f82'];
const carCol = s => CPAINT[Math.floor(s.car * 997) % CPAINT.length];
// a pane that has been hit. at(r, q): r runs -1 to 1 across it, q 0 to 1 up it. Laminated glass holds together: it goes white
// around the blow, cracks run out from it and rings run round it. gone: most of it has dropped out and teeth are left in the frame
function brokenPane(at, seed, L, gone) {
  const rn = seeded(seed * 97 + 11);
  for (let i = 0; i < 3; i++) rn();
  const cx = (rn() - 0.5) * 0.7,
    cy = 0.34 + rn() * 0.3,
    n = 13 + ((rn() * 4) | 0),
    A = Array.from({ length: n }, (_, i) => ((i + 0.15 + rn() * 0.7) / n) * 6.2832),
    path_ = pts => {
      X.beginPath();
      pts.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
    },
    pt = (a, d) => at(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.62),
    col = (c, k) => tint(c, L, k);
  X.save();
  path_([at(-1, 0), at(1, 0), at(1, 1), at(-1, 1)]);
  X.closePath();
  X.clip();
  X.lineJoin = 'miter';
  X.lineCap = 'butt';
  if (gone) {
    // the dark inside, and a ring of teeth
    X.fillStyle = col('#07080a');
    const T = [];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.2832,
        far = Math.min(1 / Math.max(0.01, Math.abs(Math.cos(a))), 1 / Math.max(0.01, Math.abs(Math.sin(a)))),
        d = far * (i % 2 ? 0.93 : 0.62 + rn() * 0.26);
      T.push(at(Math.cos(a) * d, 0.5 + Math.sin(a) * d * 0.5));
    }
    path_(T);
    X.closePath();
    X.fill();
    X.strokeStyle = col('#93a9ab');
    X.lineWidth = 0.35;
    X.stroke();
    X.globalAlpha = 0.35;
    X.fillStyle = col('#8fa5a8');
    for (let i = 0; i < 9; i++) {
      const t = T[(i * 2 * 3) % 30],
        q = T[((i * 2 * 3) % 30) + 1];
      path_([t, q, [(t[0] + q[0]) / 2 + 1.4, (t[1] + q[1]) / 2 - 0.8]]);
      X.fill();
    }
    X.restore();
    return;
  }
  // crazed white near the blow, a cell at a time
  const rings = [0.13, 0.26, 0.42, 0.62, 0.9];
  for (let k = 0; k < rings.length; k++)
    for (let i = 0; i < n; i++) {
      const a = A[i],
        b = A[(i + 1) % n] + (i === n - 1 ? 6.2832 : 0),
        d0 = k ? rings[k - 1] : 0.05,
        d1 = rings[k] * (0.92 + rn() * 0.16);
      X.globalAlpha = [0.62, 0.44, 0.27, 0.14, 0.06][k] * (0.45 + rn() * 0.9);
      X.fillStyle = col(rn() < 0.3 ? '#dfe8e6' : '#7f9496');
      path_([pt(a, d0), pt(b, d0), pt(b, d1), pt(a, d1)]);
      X.fill();
    }
  // cracks out to the frame, each with a kink or two and sometimes a fork
  for (let i = 0; i < n; i++) {
    let a = A[i];
    const P_ = [pt(a, 0.05)];
    for (let d = 0.2; d < 2.2; d += 0.24 + rn() * 0.2) {
      a += (rn() - 0.5) * 0.13;
      P_.push(pt(a, d));
      if (rn() < 0.2 && d > 0.3) {
        const f = a + (rn() < 0.5 ? -1 : 1) * (0.3 + rn() * 0.3);
        X.globalAlpha = 0.5;
        X.strokeStyle = col('#a9bdbd');
        X.lineWidth = 0.22;
        path_([pt(a, d), pt(f, d + 0.2), pt(f + 0.1, d + 0.45)]);
        X.stroke();
      }
      if (rn() < 0.12 && d > 0.6) break;
    }
    X.globalAlpha = 0.55;
    X.strokeStyle = '#05070a';
    X.lineWidth = 0.55;
    path_(P_.map(p => [p[0] + 0.3, p[1] + 0.3]));
    X.stroke();
    X.globalAlpha = 0.9;
    X.strokeStyle = col('#c9d8d6');
    X.lineWidth = 0.3;
    path_(P_);
    X.stroke();
  }
  // rings, broken here and there
  X.lineWidth = 0.26;
  X.strokeStyle = col('#b4c6c6');
  rings.forEach((r, k) => {
    for (let i = 0; i < n; i++) {
      if (rn() < 0.12 + k * 0.15) continue;
      const b = A[(i + 1) % n] + (i === n - 1 ? 6.2832 : 0);
      X.globalAlpha = 0.85 - k * 0.13;
      path_([pt(A[i], r * (0.95 + rn() * 0.1)), pt((A[i] + b) / 2, r * 0.93), pt(b, r * (0.95 + rn() * 0.1))]);
      X.stroke();
    }
  });
  // the hole itself
  X.globalAlpha = 1;
  X.fillStyle = '#040405';
  path_(A.filter((_, i) => i % 2 === 0).map(a => pt(a, 0.045 + rn() * 0.055)));
  X.closePath();
  X.fill();
  X.restore();
}
/* ---------- the pictures, carved by tools/art/sculpt/camp.c ---------- */
// A car has one for every way it can stand (CARTURN in lots.js), shut and searched. Paint and faction cloth are green in the file and
// take their color here. Only what is near is unpacked, one at a time, and the oldest is let go.
const DYED = new Map(), // picture and color, the oldest first
  DYEQ = [],
  DYEMAX = COARSE ? 70 : 110,
  turnOf = s => (s.turn ??= nearTurn(s.yaw || 0)),
  campKey = s =>
    s.car !== undefined
      ? s.ck + turnOf(s) + (carOpen(s) ? 'o' : '') + carCol(s)
      : (s.pr === 'tent' ? 'tent' + (Math.floor(s.y / 176) % 2) : s.pr) + s.col;
function campPic(s) {
  // the picture to lay down. One that has just been searched stays shut until the open one is here
  const k = campKey(s);
  if (CAST[k]) return k;
  wantCamp(s);
  const shut = k.replace('o#', '#');
  return CAST[shut] ? shut : k;
}
function campLost() {
  // see repaintAll() in notice.js
  for (const k of DYED.keys()) delete CAST[k];
  DYED.clear();
  DYEQ.length = 0;
}
function wantCamp(s, seen = 1) {
  // seen: it is on the screen and missing, so it goes before whatever is only near
  const k = campKey(s),
    at = seen ? DYEQ.indexOf(k) : -1;
  if (at > 0) DYEQ.splice(at, 1);
  else if (DYED.has(k)) return;
  DYED.set(k, 1);
  seen ? DYEQ.unshift(k) : DYEQ.push(k);
  if (!unpacking) unpackCamp();
}
let unpacking = 0;
async function unpackCamp() {
  unpacking = 1;
  let t = performance.now();
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  while (DYEQ.length) {
    const L = DYEQ.splice(0, 4).map(k => {
      const im = new Image();
      im.src = 'data:image/webp;base64,' + CAMPART[k.split('#')[0]][4];
      return [k, im, im.decode().catch(e => oops(e, 'picture ' + k))]; // the browser does this beside the game
    });
    for (const [k, im, ready] of L) {
      const t0 = performance.now();
      await ready;
      t += performance.now() - t0; // waiting is not work
      if (!im.width || !DYED.has(k)) continue;
      const [n, col] = k.split('#'),
        o = document.createElement('canvas'),
        w = (o.width = im.width),
        h = (o.height = im.height);
      g.canvas.width = w;
      g.canvas.height = h;
      g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, w, h);
      dyeCast(d.data, parseInt(col, 16));
      o.getContext('2d').putImageData(d, 0, 0);
      CAST[k] = Object.assign(CAMPART[n].slice(0, 4), { im: o });
      if (DYED.size > DYEMAX) {
        const old = [...DYED.keys()].find(q => CAST[q] && q !== k);
        DYED.delete(old);
        delete CAST[old];
      }
      if (performance.now() - t > 3) {
        await new Promise(r => setTimeout(r)); // a few thousandths of a second, then the game has its turn
        t = performance.now();
      }
    }
  }
  unpacking = 0;
}
function dyeCast(d, c) {
  // as much as the green stands over red and blue, that much is in the owner's color
  const r = (c >> 16) / 255,
    g = ((c >> 8) & 255) / 255,
    b = (c & 255) / 255;
  for (let i = 0; i < d.length; i += 4) {
    const t = Math.max(d[i], d[i + 2]),
      e = d[i + 1] - t;
    if (e <= 0) continue;
    const q = Math.min(1, e / 24);
    d[i + 1] = t * (1 - q) + ((d[i] + d[i + 2]) / 2) * q + e * g;
    d[i] += e * r;
    d[i + 2] += e * b;
  }
}
{
  // ahead of you, so that they are there before you can see them
  const CAMPS = solids.filter(s => s.car !== undefined || s.pr === 'tent' || s.pr === 'tower');
  let next = 0;
  const near = () => {
    for (const s of CAMPS)
      if (Math.abs(s.x - G.x) + Math.abs(s.y - G.y) < 1900) {
        const k = campKey(s),
          v = DYED.get(k);
        if (v && CAST[k]) {
          DYED.delete(k);
          DYED.set(k, v);
        } else wantCamp(s, 0);
      }
  };
  startWorld.after(near);
  stepWorld.after(dt => {
    if ((next -= dt) > 0) return;
    next = 0.5;
    near();
  });
}

/* ---------- glass that has been hit ---------- */
// where the panes are: along the car, up and half across, at the foot and at the head. side: the front door, from and to at the foot and at the head
const PANES = {
  sedan: {
    front: [13, 15.3, 9.7, 6, 20.5, 8.5],
    back: [-19.4, 15.9, 9.5, -12.3, 20.4, 8.3],
    side: [0.2, 11, 0.2, 5.4, 15.9, 20.5, 11.4, 9.5]
  },
  wagon: {
    front: [13.5, 15.5, 9.7, 5.4, 21.1, 8.3],
    back: [-28.8, 16.3, 9.2, -26.7, 21, 7.5],
    side: [0.3, 11.4, 0.3, 5.5, 16, 21.2, 11.4, 9.4]
  },
  pickup: {
    front: [13.3, 16.8, 10.1, 6.7, 22.9, 8.4],
    back: [-6.5, 17.6, 10.3, -5.4, 22.8, 8.3],
    side: [-4.6, 11, -3.8, 5.8, 17.3, 22.9, 11.7, 9.5]
  },
  van: { front: [18.7, 18.5, 9.6, 10.2, 28, 9.6], side: [6.2, 15.2, 6.2, 9.6, 19.1, 28.2, 12.4, 11] }
};
function drawCar(s, L) {
  const x = s.x + s.w / 2,
    y = s.y + s.h / 2;
  if (!cast(campPic(s), x, y, L)) return;
  const v = Math.floor(s.car * 9973),
    end = v % 4 === 1,
    side = v % 5 === 3 && !carOpen(s); // the door has swung away from it
  if (!end && !side) return;
  const a = (CARTURN[turnOf(s)] * Math.PI) / 180,
    c = Math.cos(a),
    n = Math.sin(a),
    m = c - n >= 0 ? 1 : -1, // so that positive r is always the side we see
    P = (f, r, u) => iso(x + c * f - n * r * m, y + n * f + c * r * m, u),
    mix = (p, q, t) => p + (q - p) * t,
    W_ = PANES[s.ck],
    E = end && (c + n >= 0 ? W_.front : carOpen(s) && s.ck !== 'pickup' ? 0 : W_.back);
  if (E) brokenPane((r, q) => P(mix(E[0], E[3], q), r * mix(E[2], E[5], q), mix(E[1], E[4], q)), v, L, v % 8 === 5);
  if (side) {
    const [a0, a1, b0, b1, u0, u1, w0, w1] = W_.side;
    brokenPane(
      (r, q) => P(mix(mix(a0, b0, q), mix(a1, b1, q), (r + 1) / 2), mix(w0, w1, q), mix(u0, u1, q)),
      v + 7,
      L,
      v % 2
    );
  }
}
{
  const d0 = drawLow0;
  drawLow0 = o => {
    if (o.k !== 'car') return d0(o);
    drawCar(
      o.s,
      lit(o.x + o.w / 2, o.y + o.h + 8).map(v => v * 1.1 + 0.03)
    );
  };
}

/* ---------- painted spaces ---------- */
{
  const c0 = chunk;
  chunk = b => {
    const o = c0(b),
      S = o && !o.spaces && STALLS.get(b.c + ',' + b.r);
    if (!S) return o;
    o.spaces = 1;
    const g = o.getContext('2d'),
      r = seeded(b.c * 131 + b.r * 17 + 5);
    g.save();
    g.setTransform(CS, 0, 0, CS, (ST - b.x) * CS, (ST - b.y) * CS);
    g.lineCap = 'round';
    for (const q of S) {
      const w = 20,
        l = 34,
        side = (n, e) => (q.a ? [q.x + n * w, q.y + e * l] : [q.x + e * l, q.y + n * w]);
      for (const n of q.n ? [1] : [-1, 1]) {
        // worn paint: a few strokes with gaps, never one clean line
        let t = -1;
        while (t < 1) {
          const u = Math.min(1, t + 0.2 + r() * 0.5);
          g.globalAlpha = 0.16 + r() * 0.3;
          g.strokeStyle = '#d8d2bd';
          g.lineWidth = 2 + r();
          g.beginPath();
          g.moveTo(...side(n, t));
          g.lineTo(...side(n, u));
          g.stroke();
          t = u + r() * 0.16;
        }
      }
    }
    g.restore();
    return o;
  };
}
