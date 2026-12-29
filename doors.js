// Slack Water: doors. Some doorways still have one. It swings on its own weight, it stops rounds and sight, and it slams.
const DOORL = [],
  DOORB = new Map();
{
  const DW = b => (b.k === 'hq' ? 92 : 62);
  for (const b of BLD)
    for (const c of b.doors) {
      const base = b.k !== 'home' && b.f && b !== HOUSE[b.f],
        mine = b.f && b === HOUSE[b.f],
        h = hq_(b.id, c.charCodeAt(0), 601);
      if (b.st === 'glass' || DW(b) > 70 || (!base && !mine && h > 0.52) || b === HUB?.b) continue;
      const s = c === 's' || c === 'n',
        w = 62,
        t = 7,
        o = {
          id: b.id + c,
          b,
          c,
          base,
          mine,
          w,
          cx: s ? b.x + b.w / 2 : c === 'w' ? b.x + 6 : b.x + b.w - 6,
          cy: s ? (c === 'n' ? b.y + 6 : b.y + b.h - 6) : b.y + b.h / 2,
          st: (h * 97) % 1,
          open0: base ? 1 : mine ? 0 : (h * 13) % 1 < 0.4 ? 1 : 0
        };
      o.a = o.open0;
      o.v = 0;
      o.hx = s ? o.cx - w / 2 : o.cx;
      o.hy = s ? o.cy : o.cy - w / 2;
      o.s = {
        x: s ? o.cx - w / 2 : o.cx - t / 2,
        y: s ? o.cy - t / 2 : o.cy - w / 2,
        w: s ? w : t,
        h: s ? t : w,
        t: 'wall',
        b,
        dr: o
      };
      o.s.x0 = o.s.x;
      DOORL.push(o);
      const k = blockAt(o.cx, o.cy);
      if (k) (DOORB.get(k) || DOORB.set(k, []).get(k)).push(o);
      for (let i = Math.floor(o.s.x / GC); i <= Math.floor((o.s.x + o.s.w) / GC); i++)
        for (let j = Math.floor(o.s.y / GC); j <= Math.floor((o.s.y + o.s.h) / GC); j++) {
          const q = gk(i, j);
          (grid.get(q) || grid.set(q, []).get(q)).push(o.s);
        }
    }
}
const doorOn = o => !(o.mine && !houseOwned(o.b.f)) && !o.gone,
  doorOpen = o => (o.base ? 1 : (G.drs?.[o.id] ?? o.open0)),
  doorSet = o => {
    o.s.x = !doorOn(o) || o.want || o.a > 0.3 ? -9999 : o.s.x0;
  };
function doorsNear(x, y) {
  const L = [],
    c = Math.floor((x - OX) / CW),
    r = Math.floor(y / CH);
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const q = DOORB.get(BK[c + i + ',' + (r + j)]);
      if (q) L.push(...q);
    }
  return L;
}
function doorGo(o, open, by) {
  if (o.base || !doorOn(o) || !!o.want === !!open) return;
  o.want = open ? 1 : 0;
  (G.drs ??= {})[o.id] = o.want;
  const d = hyp(o.cx - G.x, o.cy - G.y),
    v = clamp(1.1 - d / 620, 0, 1);
  o.v = open ? 1.2 : -0.6;
  if (v > 0.03) {
    foley('latch', v);
    if (open) foley('creak', v * 0.8, 0.05);
  }
  doorSet(o);
  if (open)
    for (let i = 0; i < 6; i++)
      fx.push({
        t: 'sm',
        x: o.cx + R(-20, 20),
        y: o.cy + R(-6, 6),
        z: R(2, 40),
        vx: R(-10, 10),
        vy: R(-10, 10),
        l: R(0.4, 0.9)
      });
  if (by === P0) padBuzz(18);
}
Object.assign(FOLEY, {
  latch: (t, v) => {
    layerN(t, 1050, 0.025, 0.5 * v, 'bandpass', 1.2);
    layerT(t, 135, 0.05, 0.4 * v, 'triangle', 70);
    layerN(t + 0.05, 620, 0.03, 0.3 * v, 'lowpass');
  },
  creak: (t, v) => {
    for (let i = 0; i < 9; i++) {
      const u = t + i * R(0.028, 0.046);
      layerN(u, 330 + i * 26 + R(-30, 30), 0.034, 0.34 * v, 'bandpass', 5);
      layerT(u, 92 + i * 5, 0.03, 0.1 * v, 'sawtooth', 84 + i * 5);
    }
  },
  slam: (t, v) => {
    layerT(t, 92, 0.17, 0.95 * v, 'sine', 40);
    layerN(t, 520, 0.1, 0.9 * v, 'lowpass');
    layerN(t + 0.004, 1400, 0.03, 0.35 * v, 'bandpass', 1);
    layerT(t + 0.012, 186, 0.07, 0.4 * v, 'triangle', 96);
    for (const d of [0.05, 0.085]) layerN(t + d, 760, 0.03, 0.22 * v, 'bandpass', 1.6);
  }
});
function doorsTick(dt) {
  for (const o of doorsNear(G.x, G.y)) {
    if (!doorOn(o)) {
      doorSet(o);
      continue;
    }
    o.want ??= doorOpen(o);
    const goal = o.want ? 1 : 0;
    if (o.a !== goal || o.v) {
      // open: thrown wide, checks at the stop and comes back a little. Shut: gathers speed and hits the frame
      if (goal) {
        o.v += ((1 - o.a) * 62 - o.v * 9.5) * dt;
        o.a += o.v * dt;
        if (Math.abs(1 - o.a) < 0.004 && Math.abs(o.v) < 0.05) {
          o.a = 1;
          o.v = 0;
        }
      } else {
        o.v -= (9 + (1 - o.a) * 16) * dt;
        o.a += o.v * dt;
        if (o.a <= 0) {
          const hit = -o.v,
            v = clamp(1.15 - hyp(o.cx - G.x, o.cy - G.y) / 620, 0, 1);
          if (hit > 1.4) {
            if (v > 0.03) foley('slam', v * clamp(hit / 5, 0.4, 1));
            if (v > 0.6) {
              shake = Math.min(9, shake + 2.4);
            }
            for (let i = 0; i < 9; i++)
              fx.push({
                t: 'sm',
                x: o.cx + R(-26, 26),
                y: o.cy + R(-8, 8),
                z: R(0, 44),
                vx: R(-22, 22),
                vy: R(-22, 22),
                l: R(0.4, 1)
              });
            o.v = hit * 0.16;
            o.a = 0.001;
          } else {
            o.a = 0;
            o.v = 0;
          }
        }
      }
      doorSet(o);
    }
    if (o.a < 0.3 && !o.want) {
      for (const e of ents)
        if (e.hp > 0 && !e.fix && Math.abs(e.x - o.cx) < 60 && Math.abs(e.y - o.cy) < 60) {
          if (e.man) {
            if ((e.route || e.tgt || e.go > 0.1) && hyp(e.x - o.cx, e.y - o.cy) < 42) {
              doorGo(o, 1, e);
              break;
            }
          } else if (e.tgt === P0 && hyp(e.x - o.cx, e.y - o.cy) < e.r + 22) {
            o.bash = (o.bash || 0) + dt;
            if (o.bash > 0.8) {
              o.bash = 0;
              o.hits = (o.hits || 0) + 1;
              foley('slam', 0.8);
              markAt(o.cx, o.cy, R(12, 34), 'wood', 1);
              for (let i = 0; i < 9; i++) splinter({ x: o.cx, y: o.cy, v: 0 }, Math.atan2(o.cy - e.y, o.cx - e.x), 0.8);
              shake = Math.min(8, shake + 3);
              if (o.hits >= 4) {
                o.hits = 0;
                doorGo(o, 1, e);
                o.v = 9;
                foley('wood', 1.2);
              }
            }
          }
        }
    }
  }
}
// how deep a flat thing stands, judged against whoever is beside it: in front of the board means in front of the board, wherever its middle is
function flatKey(K, ax, ay, bx, by) {
  const ua = ax - ay,
    ub = bx - by,
    lo = Math.min(ua, ub) - 9,
    hi = Math.max(ua, ub) + 9;
  let a = -1e9,
    b = 1e9;
  const test = e => {
    const u = e.x - e.y;
    if (u < lo || u > hi || Math.abs(e.x - ax) > 160 || Math.abs(e.y - ay) > 160) return;
    const t = ub === ua ? 0.5 : clamp((u - ua) / (ub - ua), 0, 1),
      d = ax + ay + (bx + by - ax - ay) * t,
      k = e.x + e.y;
    if (k > d) b = Math.min(b, k);
    else a = Math.max(a, k);
  };
  test(G);
  for (const e of ents) if (e.sn_ === tick) test(e);
  return K >= b ? b - 0.5 : K <= a && a < b ? a + 0.5 : K;
}
/* seven leaves, painted once each: 176 by 224, hinge on the left */
const DTILE = {},
  doorTile = n =>
    (DTILE[n] ??= (() => {
      const c = document.createElement('canvas'),
        W_ = 176,
        H_ = 224;
      c.width = W_;
      c.height = H_;
      const g = c.getContext('2d'),
        r = seeded(7717 + n * 131),
        q = (a, b) => a + r() * (b - a),
        metal = n === 1 || n === 4,
        K = [
          ['#4a3122', '#6b4a33', '#2b1b12'],
          ['#3d4644', '#59635f', '#1f2524'],
          ['#5b2a23', '#7a3d32', '#2d1410'],
          ['#33443c', '#4d6257', '#18211d'],
          ['#595349', '#746d60', '#2c2924'],
          ['#2c3947', '#43566a', '#151c24'],
          ['#7a6a4e', '#978663', '#3f3526']
        ][n];
      const bx = (x, y, w, h, up) => {
        const d = up ? 1 : -1;
        g.fillStyle = K[0];
        g.fillRect(x, y, w, h);
        g.lineWidth = 3;
        g.strokeStyle = d > 0 ? K[1] : K[2];
        g.beginPath();
        g.moveTo(x, y + h);
        g.lineTo(x, y);
        g.lineTo(x + w, y);
        g.stroke();
        g.strokeStyle = d > 0 ? K[2] : K[1];
        g.beginPath();
        g.moveTo(x + w, y);
        g.lineTo(x + w, y + h);
        g.lineTo(x, y + h);
        g.stroke();
      };
      g.fillStyle = K[0];
      g.fillRect(0, 0, W_, H_);
      {
        const m = g.createLinearGradient(0, 0, W_, 0);
        m.addColorStop(0, '#0005');
        m.addColorStop(0.2, '#fff1');
        m.addColorStop(0.8, '#0001');
        m.addColorStop(1, '#0004');
        g.fillStyle = m;
        g.fillRect(0, 0, W_, H_);
      }
      if (n === 6) {
        for (let x = 0; x < W_; x += 29) {
          g.fillStyle = r() < 0.5 ? '#0002' : '#fff1';
          g.fillRect(x, 0, 29, H_);
          g.fillStyle = K[2];
          g.fillRect(x - 1, 0, 3, H_);
        }
        for (const y of [26, 172]) bx(6, y, W_ - 12, 24, 1);
      } else if (metal) {
        bx(9, 9, W_ - 18, H_ - 18, 1);
        for (let y = 22; y < H_; y += 30)
          for (const x of [15, W_ - 15]) {
            g.fillStyle = K[2];
            g.beginPath();
            g.arc(x, y + 1, 3.4, 0, 7);
            g.fill();
            g.fillStyle = K[1];
            g.beginPath();
            g.arc(x - 0.6, y - 0.4, 2.4, 0, 7);
            g.fill();
          }
        bx(W_ / 2 - 26, 40, 52, 22, 0);
        g.fillStyle = '#07080a';
        g.fillRect(W_ / 2 - 21, 45, 42, 12);
      } else if (n === 5) {
        bx(22, 18, W_ - 44, 104, 0);
        g.fillStyle = '#0c1013';
        g.fillRect(26, 22, W_ - 52, 96);
        for (let i = 0; i < 6; i++) {
          g.fillStyle = ['#2b3a40', '#1c272c', '#35474c'][i % 3] + '90';
          g.beginPath();
          const a = q(26, 140);
          g.moveTo(a, 22);
          g.lineTo(a + q(8, 30), 22);
          g.lineTo(a - q(0, 30), 118);
          g.lineTo(a - q(20, 50), 118);
          g.fill();
        }
        g.fillStyle = K[0];
        g.fillRect(W_ / 2 - 4, 20, 8, 100);
        g.fillRect(24, 66, W_ - 48, 7);
        g.strokeStyle = '#cfe0df66';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(98, 78);
        for (const [x, y] of [
          [112, 92],
          [108, 104],
          [122, 116]
        ])
          g.lineTo(x, y);
        g.moveTo(112, 92);
        g.lineTo(136, 84);
        g.stroke();
        bx(22, 138, W_ - 44, 62, 0);
      } else {
        for (const [x, y, w, h] of [
          [20, 16, 60, 82],
          [96, 16, 60, 82],
          [20, 116, 60, 88],
          [96, 116, 60, 88]
        ]) {
          bx(x, y, w, h, 0);
          bx(x + 9, y + 9, w - 18, h - 18, 1);
        }
      }
      if (!metal) {
        g.globalAlpha = 0.3;
        for (let i = 0; i < 90; i++) {
          g.strokeStyle = r() < 0.6 ? K[2] : K[1];
          g.lineWidth = q(0.4, 1.3);
          const x = q(0, W_),
            y = q(0, H_),
            l = q(14, 80);
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + q(-2, 2), y + l / 2, x + q(-1, 1), y + l);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      for (let i = 0; i < (metal ? 26 : 38); i++) {
        const x = r() < 0.5 ? q(0, W_) : pickE(r, W_),
          y = q(0, H_),
          s = q(2, 11);
        g.fillStyle = metal
          ? ['#6e3b1e', '#8a4c25', '#3f2416'][(r() * 3) | 0] + '99'
          : ['#a18a68', '#8b7455', '#2a1d14'][(r() * 3) | 0] + '88';
        g.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * 6.28;
          g.lineTo(x + Math.cos(a) * s * q(0.4, 1), y + Math.sin(a) * s * q(0.5, 1.5));
        }
        g.fill();
        if (metal && r() < 0.5) {
          const v = g.createLinearGradient(0, y, 0, y + 40);
          v.addColorStop(0, '#5a2f1866');
          v.addColorStop(1, '#5a2f1800');
          g.fillStyle = v;
          g.fillRect(x - 2, y, q(2, 5), 40);
        }
      } // paint that let go, rust that ran
      {
        const v = g.createLinearGradient(0, H_ - 70, 0, H_);
        v.addColorStop(0, '#0b080600');
        v.addColorStop(1, '#0b0806cc');
        g.fillStyle = v;
        g.fillRect(0, H_ - 70, W_, 70);
        const t = g.createLinearGradient(0, 0, 0, 34);
        t.addColorStop(0, '#000a');
        t.addColorStop(1, '#0000');
        g.fillStyle = t;
        g.fillRect(0, 0, W_, 34);
      }
      bx(5, H_ - 25, W_ - 10, 19, 1);
      g.fillStyle = '#0000003a';
      for (let i = 0; i < 9; i++) g.fillRect(q(8, 150), q(H_ - 24, H_ - 10), q(6, 24), 1.4); // kicked for years
      if (n === 0 || n === 2 || n === 4) {
        g.save();
        g.translate(q(86, 100), q(56, 74));
        g.rotate(q(-0.09, 0.09));
        g.fillStyle = '#b3a68a';
        g.shadowColor = '#000a';
        g.shadowBlur = 4;
        g.shadowOffsetY = 2;
        g.fillRect(-20, -14, 42, 54);
        g.shadowColor = 'transparent';
        g.fillStyle = '#6d2019';
        g.fillRect(-15, -9, 32, 8);
        g.fillStyle = '#3b322899';
        for (let i = 0; i < 6; i++) g.fillRect(-15, 4 + i * 5, q(16, 31), 2);
        g.fillStyle = K[0];
        g.beginPath();
        g.moveTo(22, 40);
        g.lineTo(6, 41);
        g.lineTo(23, 22);
        g.fill();
        g.restore();
      } else if (n === 3 || n === 6) {
        g.strokeStyle = '#c7b88f99';
        g.lineWidth = 6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(60, 74);
        g.lineTo(112, 126);
        g.moveTo(111, 73);
        g.lineTo(62, 128);
        g.stroke();
      } // a notice, or the mark that means searched
      g.fillStyle = '#15110e';
      g.beginPath();
      g.roundRect ? g.roundRect(W_ - 30, 104, 17, 40, 4) : g.rect(W_ - 30, 104, 17, 40);
      g.fill();
      g.fillStyle = '#8f7443';
      g.beginPath();
      g.roundRect ? g.roundRect(W_ - 28, 106, 13, 35, 3) : g.rect(W_ - 28, 106, 13, 35);
      g.fill();
      g.fillStyle = '#1a120a';
      g.beginPath();
      g.arc(W_ - 21.5, 133, 2.4, 0, 7);
      g.fill();
      for (const y of [26, 176]) {
        g.fillStyle = '#14110f';
        g.fillRect(0, y, 30, 13);
        g.fillStyle = '#57524b';
        g.fillRect(1, y + 1.5, 27, 9);
        g.fillStyle = '#1b1816';
        for (const x of [9, 21]) g.fillRect(x, y + 5, 2.4, 2.4);
      }
      g.strokeStyle = '#0c0907';
      g.lineWidth = 4;
      g.strokeRect(1, 1, W_ - 2, H_ - 2);
      return c;
    })()),
  pickE = (r, W_) => (r() < 0.5 ? r() * 14 : W_ - r() * 14);
const DDIM = new Map();
function doorDim(n, k) {
  const q = Math.round(k * 10),
    key = n * 100 + q;
  let c = DDIM.get(key);
  if (!c) {
    if (DDIM.size > 40) DDIM.clear();
    const t = doorTile(n);
    c = document.createElement('canvas');
    c.width = t.width;
    c.height = t.height;
    const g = c.getContext('2d');
    g.drawImage(t, 0, 0);
    g.fillStyle = `rgba(8,8,14,${q / 10})`;
    g.fillRect(0, 0, c.width, c.height);
    DDIM.set(key, c);
  }
  return c;
}
const doorGeo = o => {
  const s = o.c === 's' || o.c === 'n',
    out = o.c === 's' || o.c === 'e' ? 1 : -1,
    an = clamp(o.a, 0, 1.12) * 1.86,
    w = o.w - 9,
    f = o.c === 's' ? 7.4 : o.c === 'e' ? 7.4 : 0,
    ca = Math.cos(an),
    sa = Math.sin(an) * out,
    hx = o.hx + (s ? 4.5 : f),
    hy = o.hy + (s ? f : 4.5);
  return {
    s,
    out,
    w,
    ca,
    sa,
    hx,
    hy,
    at: (u, d = 0) =>
      s ? [hx + ca * w * u - sa * d, hy + sa * w * u + ca * d] : [hx + sa * w * u + ca * d, hy + ca * w * u - sa * d]
  };
};
function drawDoor(o) {
  const E = doorGeo(o),
    L = lit(o.cx + (o.c === 'e' ? 16 : 0), o.cy + (o.c === 's' ? 16 : 0)).map(v => v * 1.08 + 0.05),
    H_ = 43,
    n = (o.st * 7) | 0,
    P = (u, z, d = 0) => {
      const p = E.at(u, d);
      return iso(p[0], p[1], z);
    },
    k = 0.8 + 0.3 * Math.abs(E.s ? E.ca : E.sa) - (o.a > 0.5 ? 0.06 : 0),
    lum = clamp(((L[0] + L[1] + L[2]) / 3) * k, 0.06, 1.15),
    poly = (A, c, m) => {
      X.fillStyle = tint(c, L, m);
      X.beginPath();
      A.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      X.closePath();
      X.fill();
    };
  {
    const g0 = P(0, 0),
      g1 = P(1, 0);
    X.strokeStyle = '#0000004d';
    X.lineWidth = 6;
    X.lineCap = 'round';
    X.beginPath();
    X.moveTo(g0[0] + 1, g0[1] + 1.5);
    X.lineTo(g1[0] + 1, g1[1] + 1.5);
    X.stroke();
  }
  // which side of the leaf is toward you
  const a0 = P(0, 0),
    b0 = P(0, 0, 3),
    front = b0[1] > a0[1] ? 3 : 0,
    back = 3 - front,
    C = ['#3a281b', '#303836', '#47201a', '#283630', '#443f37', '#232e3a', '#5f523b'][n];
  poly([P(0, 0, back), P(1, 0, back), P(1, H_, back), P(0, H_, back)], C, 0.5);
  poly([P(0, H_, 0), P(1, H_, 0), P(1, H_, 3), P(0, H_, 3)], C, 1.5);
  poly([P(1, 0, 0), P(1, H_, 0), P(1, H_, 3), P(1, 0, 3)], C, 0.95);
  poly([P(0, 0, 0), P(0, H_, 0), P(0, H_, 3), P(0, 0, 3)], C, 0.7);
  const t0 = P(0, H_, front),
    t1 = P(1, H_, front),
    t2 = P(0, 0, front),
    im = doorDim(n, clamp(1 - lum, 0, 0.9));
  X.save();
  X.transform((t1[0] - t0[0]) / 176, (t1[1] - t0[1]) / 176, (t2[0] - t0[0]) / 224, (t2[1] - t0[1]) / 224, t0[0], t0[1]);
  X.imageSmoothingEnabled = true;
  X.drawImage(im, 0, 0);
  X.restore();
  const h = P(0.88, 18, front + (front ? 2.2 : -2.2)),
    h2 = P(0.79, 18, front + (front ? 2.2 : -2.2));
  X.lineCap = 'round';
  X.strokeStyle = tint('#1a130c', L);
  X.lineWidth = 2.6;
  X.beginPath();
  X.moveTo(...h);
  X.lineTo(...h2);
  X.stroke();
  X.strokeStyle = tint('#b3945a', L, 1.15);
  X.lineWidth = 1.5;
  X.beginPath();
  X.moveTo(...h);
  X.lineTo(...h2);
  X.stroke();
}
{
  stepWorld.after(dt => {
    if (running && !G.in) doorsTick(dt);
  });
  startWorld.after(() => {
    for (const o of DOORL) {
      o.want = undefined;
      o.a = doorOpen(o);
      o.v = 0;
      o.want = o.a;
      doorSet(o);
    }
  });
  const h0 = ACT.house;
  ACT.house = f => {
    h0(f);
    for (const o of DOORL) doorSet(o);
  };
  offerActions.after(t => {
    if (G.in) return;
    for (const o of doorsNear(G.x, G.y))
      if (!o.base && doorOn(o)) t(o.cx, o.cy, { t: 'door', o, l: o.want ? 'Close the door' : 'Open the door' }, -6);
  });
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'door') {
      const d = o.o;
      if (d.want && hyp(G.x - d.cx, G.y - d.cy) < 14) {
        const s = d.c === 's' || d.c === 'n',
          k = s ? Math.sign(G.y - d.cy) || 1 : Math.sign(G.x - d.cx) || 1;
        shove(G, s ? 0 : k * 16, s ? k * 16 : 0);
      }
      return doorGo(d, !d.want, P0);
    }
    u0();
  };
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const o of doorsNear(camx, camy)) {
      if (!doorOn(o) || !vis(o.cx, o.cy)) continue;
      const front = o.c === 's' || o.c === 'e',
        near = shutAt(o.b.x + o.b.w / 2, o.b.y + o.b.h / 2);
      if (near && !front) continue;
      const E = doorGeo(o),
        p0 = E.at(0),
        p1 = E.at(1);
      Q.push([
        flatKey(
          front
            ? near
              ? Math.max(o.cx + o.cy + 12, segKey(o) + 0.5)
              : (p0[0] + p1[0] + p0[1] + p1[1]) / 2 + 4
            : o.cx + o.cy + 3,
          p0[0],
          p0[1],
          p1[0],
          p1[1]
        ),
        7,
        () => drawDoor(o)
      ]);
    }
  });
}
const segKey = o => {
  let m = 0;
  const b = blockAt(o.cx - 3, o.cy - 3);
  for (const s of b?.segs || [])
    if (
      s.k === 'hs' &&
      s.hs === o.b &&
      s.x <= o.cx + 1 &&
      s.x + s.w >= o.cx - 1 &&
      s.y <= o.cy + 7 &&
      s.y + s.h >= o.cy - 7
    )
      m = Math.max(m, s.key);
  return m;
};
