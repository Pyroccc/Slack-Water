// Slack Water: scrap-built chests, a proper bag, the altar from the notebook, running to cover, lead tins, a blessing, and the credits.

/* ---------- chests somebody welded ---------- */
kist = (x, y, L, w = 40, d = 24, h = 13, c = '#6b4a34', m = '#7d7a74') => {
  const x0 = x - w / 2,
    y0 = y - d / 2,
    H = h + 5,
    P = (a, b, z) => iso(x0 + a, y0 + b, z),
    F = (a0, a1, z0, z1, col, k = 1) =>
      flatQuad([P(a0, d + 0.3, z0), P(a1, d + 0.3, z0), P(a1, d + 0.3, z1), P(a0, d + 0.3, z1)], col, L, k),
    E = (b0, b1, z0, z1, col, k = 0.72) =>
      flatQuad([P(w + 0.3, b0, z0), P(w + 0.3, b1, z0), P(w + 0.3, b1, z1), P(w + 0.3, b0, z1)], col, L, k),
    dot_ = (p, r = 0.9, col = '#1a1412') => {
      X.fillStyle = tint(col, L);
      X.beginPath();
      X.arc(p[0], p[1], r, 0, 7);
      X.fill();
    };
  prism(x0, y0, w, d, 1.5, H, '#5e4334', L);
  F(0, w * 0.42, 1.5, H, '#8a4a2c', 0.95);
  F(w * 0.42, w * 0.8, 1.5, H, '#5f6a66', 0.95);
  F(w * 0.8, w, 1.5, H, '#a06a2c', 0.9);
  E(0, d * 0.55, 1.5, H, '#5a6b52');
  E(d * 0.55, d, 1.5, H, '#7a4028');
  for (let i = 0; i < 6; i++) {
    const a = (i * 7.3 + 2) % (w - 5);
    F(a, a + 2.4, 1.5, 1.5 + H * (0.25 + ((i * 0.37) % 0.5)), '#3f2418', 0.8);
  } // panels from three different cars, and rust
  {
    const s = Math.min(9, h * 0.62),
      r = (a, b) => {
        const o = P(w * 0.22 + a, d + 0.6, H * 0.55 + b);
        return o;
      };
    X.fillStyle = tint('#c9a227', L);
    X.strokeStyle = tint('#1a1412', L);
    X.lineWidth = 1;
    X.beginPath();
    X.moveTo(...r(0, s));
    X.lineTo(...r(s, 0));
    X.lineTo(...r(0, -s));
    X.lineTo(...r(-s, 0));
    X.closePath();
    X.fill();
    X.stroke();
    X.lineWidth = 1.5;
    X.beginPath();
    X.moveTo(...r(-1.5, -s * 0.45));
    X.lineTo(...r(-1.5, s * 0.15));
    X.lineTo(...r(2, s * 0.5));
    X.stroke();
  }
  const T = 4;
  flatQuad([P(-1.5, -1, H), P(w + 1.5, -1, H), P(w + 1.5, d + 1.5, H), P(-1.5, d + 1.5, H)], '#2a211c', L, 0.8);
  flatQuad(
    [P(-1.5, -1, H + T + 2), P(w + 1.5, -1, H + T + 2), P(w + 1.5, d + 1.5, H + T - 1), P(-1.5, d + 1.5, H + T - 1)],
    '#6f7773',
    L,
    1.02
  );
  flatQuad(
    [P(-1.5, d + 1.5, H), P(w + 1.5, d + 1.5, H), P(w + 1.5, d + 1.5, H + T - 1), P(-1.5, d + 1.5, H + T - 1)],
    '#4c5350',
    L,
    0.95
  );
  flatQuad(
    [P(w + 1.5, -1, H), P(w + 1.5, d + 1.5, H), P(w + 1.5, d + 1.5, H + T - 1), P(w + 1.5, -1, H + T + 2)],
    '#3e4442',
    L,
    0.85
  );
  flatQuad(
    [
      P(w * 0.55, 1, H + T + 2.3),
      P(w - 2, 1, H + T + 2.3),
      P(w - 2, d - 3, H + T + 0.4),
      P(w * 0.55, d - 3, H + T + 0.4)
    ],
    '#8a4a2c',
    L,
    1
  );
  for (const a of [2, w * 0.52, w - 3]) for (const b of [2, d - 2]) dot_(P(a, b, H + T + 1.6 - (b / d) * 2), 0.9);
  X.strokeStyle = tint('#15100e', L);
  X.lineCap = 'round';
  X.lineWidth = 2.6;
  for (const [a, b] of [
    [4, w - 4],
    [w - 4, 4]
  ]) {
    const p = P(a, d + 2, H + T - 2),
      q = P(b, d + 1.4, 3);
    X.beginPath();
    X.moveTo(...p);
    X.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 3, ...q);
    X.stroke();
    X.save();
    X.setLineDash([2.4, 2.2]);
    X.lineWidth = 1.7;
    X.strokeStyle = tint('#a8a49c', L);
    X.stroke();
    X.restore();
    X.strokeStyle = tint('#15100e', L);
    X.lineWidth = 2.6;
  } // chain
  {
    const p = P(w * 0.5 - 8, d + 2.6, H + 1),
      q = P(w * 0.5 + 9, d + 2.6, H - 1.5);
    X.lineWidth = 3.4;
    X.beginPath();
    X.moveTo(...p);
    X.lineTo(...q);
    X.stroke();
    X.strokeStyle = tint('#8d9294', L);
    X.lineWidth = 2;
    X.stroke();
    dot_(q, 2.4, '#8d9294');
    dot_(q, 1.1);
    X.fillStyle = tint('#b08a34', L);
    const k = P(w * 0.5, d + 3, H - 4.5);
    X.fillRect(k[0] - 3, k[1] - 2, 6, 5.5);
    X.strokeStyle = tint('#4a3a18', L);
    X.lineWidth = 1;
    X.strokeRect(k[0] - 3, k[1] - 2, 6, 5.5);
  } // a tire iron through the hasp, and a padlock
  for (const [a, b] of [
    [0, 0],
    [w, 0],
    [0, d],
    [w, d]
  ]) {
    const p = P(a, b, 0);
    X.fillStyle = tint('#17120f', L);
    X.beginPath();
    X.ellipse(p[0], p[1], 2.4, 1.5, 0, 0, 7);
    X.fill();
  }
};
{
  const d0 = drawHide;
  drawHide = (o, band) => {
    if (!band || !LITO) return d0(o, band);
    d0(o, band);
    const L = lit(o.x, o.y + 10).map(v => v + 0.4),
      p = iso(o.x, o.y + 12, 11);
    X.save();
    X.globalAlpha = 0.92;
    X.strokeStyle = tint(band, L);
    X.lineCap = 'round';
    X.lineWidth = 3.4;
    X.beginPath();
    X.moveTo(p[0] - 9, p[1] - 4);
    X.quadraticCurveTo(p[0] - 2, p[1] - 9, p[0] + 6, p[1] - 2);
    X.moveTo(p[0] + 6, p[1] - 9);
    X.lineTo(p[0] - 5, p[1] + 3);
    X.stroke();
    X.fillStyle = tint(band, L);
    for (const [a, b, r] of [
      [-7, 5, 1.2],
      [-5, 7, 0.8],
      [6, 2, 1],
      [9, -4, 0.8]
    ]) {
      X.beginPath();
      X.arc(p[0] + a, p[1] + b, r, 0, 7);
      X.fill();
    }
    X.restore();
  };
} // the tier, in spray paint

/* ---------- a bag you would actually wear ---------- */
Object.assign(PACKS.satchel, {
  name: 'Canvas sling pack',
  d: 'Waxed canvas, a rolled top and one strap that used to be a seat belt.'
});
ART.satchel = () =>
  `<path d="M58 10C74 26 74 56 60 74" fill="none" stroke="#2b2a28" stroke-width="6"/><path d="M58 10C74 26 74 56 60 74" fill="none" stroke="#6d6a60" stroke-width="3"/><path d="M14 24q26-9 48 0l3 40q0 10-10 10H22q-10 0-10-10z" fill="#565c45" stroke="#17100e" stroke-width="2"/><path d="M13 12h50q4 0 4 5v5q0 4-4 4H13q-4 0-4-4v-5q0-5 4-5z" fill="#6f7559" stroke="#17100e" stroke-width="2"/><path d="M13 17h50M13 21h50" stroke="#474d38" stroke-width="1.6"/><path d="M24 11v28M52 11v28" stroke="#26231d" stroke-width="4.5"/><path d="M21 34h6v7h-6zM49 34h6v7h-6z" fill="#a9a59a" stroke="#17100e"/><path d="M20 48h36v20H20z" fill="#474d38" stroke="#17100e" stroke-width="1.6"/><path d="M20 54h36" stroke="#26231d" stroke-width="2"/><path d="M41 57h11v8H41z" fill="#8a4a2c" stroke="#d9cdb2" stroke-width="1" stroke-dasharray="2 1.5"/><path d="M17 44l5 2M58 60l3-4" stroke="#7d8468" stroke-width="1.5"/>`;
{
  const p0 = packBody;
  packBody = (k, Q, H, hu, L) => {
    if (k !== 'satchel') return p0(k, Q, H, hu, L);
    seg(Q(6.6, -6, H + 17), Q(6.6, 5, H + 3), 2.4, '#3a3a36', L, 5);
    seg(Q(-10, 0, H + 3), Q(-9 + hu * 0.5, 0, H + 12), 10.5, '#474c39', L, -3);
    seg(Q(-10.5, -5.4, H + 13.5), Q(-10.5, 5.4, H + 13.5), 5, '#50543f', L, -2.5);
    seg(Q(-15, -2.5, H + 4), Q(-15, 2.5, H + 4), 5, '#474d38', L, -5);
    for (const r of [-3.5, 3.5]) seg(Q(-14.5, r, H + 9), Q(-13, r, H + 17), 1.6, '#26231d', L, -5.5);
  };
}

/* ---------- the altar, as drawn: one coil, a ring, and hooked spikes ---------- */
const HOOKS = 9;
function sigil(g, col, w, lit_ = HOOKS, off = 0, glow = 0) {
  const at = (a, r) => iso(g.x + Math.cos(a) * r, g.y + Math.sin(a) * r, 9),
    line = (P, close) => {
      X.beginPath();
      P.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
      if (close) X.closePath();
    };
  X.lineCap = 'round';
  X.lineJoin = 'round';
  X.strokeStyle = col;
  X.lineWidth = w;
  line(
    Array.from({ length: 34 }, (_, i) => {
      const q = i / 33;
      return at(off - 1.2 + q * 11.2, 2 + q ** 0.9 * 13);
    })
  );
  X.stroke();
  X.lineWidth = w * 1.15;
  line(
    Array.from({ length: 40 }, (_, i) => at((i / 40) * 6.2832, 21)),
    1
  );
  X.stroke();
  for (let i = 0; i < HOOKS; i++) {
    const on = i < lit_,
      a = off * 0.35 + (i / HOOKS) * 6.2832,
      P = [];
    for (let j = 0; j <= 7; j++) {
      const q = j / 7;
      P.push(at(a + q * 0.5 + 0.06, 22 + Math.sin(q * 1.57) * 16));
    }
    for (let j = 7; j >= 0; j--) {
      const q = j / 7;
      P.push(at(a + 0.3 + q * 0.26, 22 + Math.sin(q * 1.57) * 15.6));
    }
    X.fillStyle = on ? col : tint('#2a0c0a', [0.5, 0.5, 0.5]);
    X.strokeStyle = on && glow ? glow : col;
    X.lineWidth = on && glow ? 1.4 : 0.9;
    line(P, 1);
    X.globalAlpha = on ? 1 : 0.85;
    X.fill();
    X.stroke();
  }
  X.globalAlpha = 1;
}
spiral = (g, k, col, w, off = 0) => {
  const f = FK.find(f => GATE[f] === g),
    o = gateOpen(f) ? G.gate : null;
  if (!o) {
    if (w < 2) return;
    const L = lit(g.x, g.y).map(v => Math.min(1, v * 0.9 + 0.1));
    return sigil(g, tint('#4e130f', L), 2.4);
  }
  if (w < 3) return;
  const n = o.b > 0 ? Math.min(HOOKS, Math.floor(((1.6 - o.b) / 0.75) * HOOKS)) : HOOKS,
    full = n >= HOOKS;
  X.save();
  if (full) {
    X.globalCompositeOperation = 'lighter';
    X.globalAlpha = 0.55;
    sigil(g, 'rgba(255,50,24,.6)', 8, HOOKS, full ? tick * 1.6 : 0);
    X.globalCompositeOperation = 'source-over';
    X.globalAlpha = 1;
  }
  sigil(g, full ? '#ff3a22' : '#8a1f16', 3.4, n, full ? tick * 1.6 : 0, '#ffb48f');
  if (full) {
    X.globalAlpha = 0.9;
    sigil(g, '#ffd2b8', 1, 0, tick * 1.6);
  }
  X.restore();
};

/* ---------- running to cover ---------- */
const REACH = 145;
let dash = 0,
  dashA = 0,
  fireWas = 0; // twelve metres, measured along the way you would walk
{
  const s0 = slideTo;
  slideTo = (x, y, n) => {
    const W_ = wayTo(x, y, 260);
    if (!W_ || wayLen(W_) > REACH * 1.25) return false;
    return s0(x, y, n);
  };
  const d0 = dirSpots;
  dirSpots = d => d0(d).filter(c => c.q <= REACH);
  const f0 = findSpots,
    ways = new Map(); // finding a way round is slow: one a frame, and each answer stands until you have moved
  let fx = 0,
    fy = 0;
  findSpots = () => {
    if (hyp(G.x - fx, G.y - fy) > 8) {
      ways.clear();
      [fx, fy] = [G.x, G.y];
    }
    let looked = 0;
    return f0().filter(c => {
      if (c.q > REACH) return false;
      const k = covKey(c);
      if (!ways.has(k)) {
        if (openLine(G, c)) return true;
        if (looked++) {
          covT = 0; // the rest wait for the next frame
          return false;
        }
        const W_ = wayTo(c.x, c.y, 200); // no mark on a spot you cannot run to
        ways.set(k, !!W_ && wayLen(W_) <= REACH * 1.25);
      }
      return ways.get(k);
    });
  };
}
{
  const u0 = update;
  update = dt => {
    dash = stance && snapTo && (snapTo.v || 0) >= 200 && hyp(snapTo.x - G.x, snapTo.y - G.y) > 3 ? 1 : 0;
    const f = inp.fire;
    if (dash && f && !fireWas) {
      snapTo = null;
      dash = 0;
    }
    fireWas = f;
    if (!dash) return u0(dt);
    const ox = G.x,
      oy = G.y;
    inp.fire = 0;
    u0(dt);
    inp.fire = f;
    if (G.dead) return;
    const a = hyp(G.x - ox, G.y - oy) > 0.4 ? Math.atan2(G.y - oy, G.x - ox) : dashA;
    let d = (a - dashA) % 6.2832;
    if (d > 3.1416) d -= 6.2832;
    if (d < -3.1416) d += 6.2832;
    dashA += d * Math.min(1, dt * 22);
    G.ang = dashA;
    if ((stepT_ -= dt) <= 0) {
      stepT_ = 0.16;
      foley('cloth', 0.35);
      sfx('step', 0.7);
    }
  };
}
let stepT_ = 0;
{
  const s0 = slideTo;
  slideTo = (x, y, n) => {
    const r = s0(x, y, n);
    if (r) dashA = G.ang;
    return r;
  };
}

/* ---------- lead tins ---------- */
ACT.tinin = v => {
  const i = find(v);
  if (!i?.drift || i.tin || !take('tin')) return;
  i.tin = 1;
  msg = `${nameOf(i)} is sealed in lead.`;
  foley('metal', 0.8);
  foley('can', 0.7, 0.12);
};
ACT.tinout = v => {
  const i = find(v);
  if (!i?.tin) return;
  i.tin = 0;
  give('tin');
  msg = 'Out of the tin. It leaks silt until you put it back, even on your belt.';
  foley('can', 0.8);
};
ACT.tinall = () => {
  let n = 0;
  for (const i of [...G.belt, ...G.inv])
    if (i.drift && !i.tin && take('tin')) {
      i.tin = 1;
      n++;
    }
  msg = `${n} sealed in lead.`;
  foley('metal', 0.8);
};
for (const k of ['sell', 'temper', 'melt']) {
  const a0 = ACT[k];
  ACT[k] = (v, ...a) => {
    const i = find(v);
    if (k === 'temper' && i) {
      const o = G.inv.find(q => q.drift && q !== i && q.k === i.k && q.q === i.q);
      if (o?.tin && count('fork')) {
        o.tin = 0;
        give('tin');
      }
    }
    if (i?.tin) {
      i.tin = 0;
      give('tin');
    }
    return a0(v, ...a);
  };
}
{
  startWorld.after(() => {
    if (!G.tinb) {
      // belts from before the rule changed: what you already wore comes with its tin
      G.tinb = 1;
      for (const i of G.belt) if (i.drift) i.tin = 1;
      stats();
    }
    if (!G.tinv) {
      G.tinv = 1;
      for (const L of [G.inv, ...Object.values(G.chest || {})])
        for (const i of L)
          if (i.drift && !i.tin && L === G.inv && count('tin')) {
            take('tin');
            i.tin = 1;
          }
    }
    if (G.wv === 2) {
      G.wv = 3;
      const o = G.in ? null : G;
      if (!o || !openAt(o.x, o.y, 11)) {
        const at = G.in ? G.in.gate : G,
          f = FK.map(f => [hyp(campOf(f).x - at.x, campOf(f).y - at.y), f]).sort((a, b) => a[0] - b[0])[0][1];
        if (G.in || hyp(campOf(f).x - at.x, campOf(f).y - at.y) < 700) {
          const p = campOf(f);
          G.in = null;
          G.x = p.x;
          G.y = p.y;
        } else {
          const n = nearNode(G.x, G.y);
          Object.assign(G, node(n.c, n.r));
        }
      }
    }
  });
  const c0 = cell;
  cell = (i, src, o) => {
    const h = c0(i, src, o);
    return i.tin ? h.replace('class="ci ', 'class="ci tinned ') : h;
  };
}

/* ---------- the blessing ---------- */
function holy() {
  if (!AC || AC.state !== 'running') return 0;
  const T = AC.currentTime + 0.05,
    out = AC.createGain(),
    dry = AC.createGain(),
    rev = AC.createConvolver(),
    n = AC.sampleRate * 2.8,
    ir = AC.createBuffer(2, n, AC.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * (1 - i / n) ** 2.6;
  }
  rev.buffer = ir;
  const wet = AC.createGain();
  wet.gain.value = 0.3;
  out.gain.value = 0.55;
  dry.connect(out);
  dry.connect(rev);
  rev.connect(wet);
  wet.connect(out);
  out.connect(busTo('fx'));
  const voice = (f, t, d, a) => {
      for (const [ff, q, g_] of [
        [620, 7, 1],
        [1120, 9, 0.5],
        [2500, 9, 0.16]
      ]) {
        const b = AC.createBiquadFilter(),
          g = AC.createGain();
        b.type = 'bandpass';
        b.frequency.value = ff;
        b.Q.value = q;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(a * g_, t + 0.55);
        g.gain.setValueAtTime(a * g_, t + d - 0.7);
        g.gain.linearRampToValueAtTime(0, t + d);
        b.connect(g);
        g.connect(dry);
        for (const c of [-7, 0, 6]) {
          const o = AC.createOscillator(),
            v = AC.createOscillator(),
            vg = AC.createGain();
          o.type = 'sawtooth';
          o.frequency.value = f;
          o.detune.value = c;
          v.frequency.value = 4.8 + c * 0.05;
          vg.gain.value = f * 0.006;
          v.connect(vg);
          vg.connect(o.frequency);
          o.connect(b);
          o.start(t);
          v.start(t);
          o.stop(t + d + 0.1);
          v.stop(t + d + 0.1);
        }
      }
    },
    organ = (f, t, d, a) => {
      for (const [m, g_] of [
        [1, 1],
        [2, 0.5],
        [3, 0.22],
        [4, 0.16],
        [0.5, 0.5]
      ]) {
        const o = AC.createOscillator(),
          g = AC.createGain();
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(a * g_, t + 0.06);
        g.gain.setValueAtTime(a * g_, t + d - 0.12);
        g.gain.linearRampToValueAtTime(0, t + d);
        o.connect(g);
        g.connect(dry);
        o.start(t);
        o.stop(t + d + 0.05);
      }
    },
    bell = (f, t, a) => {
      for (const [m, g_, d] of [
        [0.5, 0.6, 4],
        [1, 1, 3],
        [1.19, 0.7, 2.4],
        [1.5, 0.4, 2],
        [2, 0.6, 1.6],
        [2.74, 0.3, 1],
        [3.76, 0.16, 0.7]
      ]) {
        const o = AC.createOscillator(),
          g = AC.createGain();
        o.frequency.value = f * m;
        g.gain.setValueAtTime(a * g_, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g);
        g.connect(dry);
        o.start(t);
        o.stop(t + d);
      }
    };
  bell(262, T, 0.16);
  [
    [196, 262, 330, 392],
    [220, 262, 349, 440],
    [196, 294, 392, 494],
    [262, 330, 392, 523]
  ].forEach((C, i) => {
    const t = T + 0.35 + i * 0.62,
      d = i === 3 ? 1.9 : 0.95;
    C.forEach(f => {
      voice(f, t, d + 0.5, 0.05);
      organ(f / 2, t, d, 0.022);
    });
  });
  bell(392, T + 2.3, 0.14);
  bell(523, T + 2.55, 0.12);
  {
    const t = T + 4.1;
    for (let i = 0; i < 9; i++) {
      const s = AC.createBufferSource(),
        b = AC.createBiquadFilter(),
        g = AC.createGain();
      s.buffer = noise;
      b.type = 'bandpass';
      b.Q.value = 5;
      b.frequency.setValueAtTime(420 + i * 90 + (i % 2) * 260, t + i * 0.062);
      b.frequency.exponentialRampToValueAtTime(900 + i * 120, t + i * 0.062 + 0.06);
      g.gain.setValueAtTime(0.0001, t + i * 0.062);
      g.gain.linearRampToValueAtTime(0.42, t + i * 0.062 + 0.02);
      g.gain.linearRampToValueAtTime(0.0001, t + i * 0.062 + 0.075);
      s.connect(b);
      b.connect(g);
      g.connect(out);
      s.start(t + i * 0.062, i * 0.1);
      s.stop(t + i * 0.062 + 0.09);
    }
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.setValueAtTime(190, t + 0.64);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.78);
    g.gain.setValueAtTime(0.0001, t + 0.64);
    g.gain.linearRampToValueAtTime(0.4, t + 0.68);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.82);
    o.connect(g);
    g.connect(out);
    o.start(t + 0.64);
    o.stop(t + 0.85);
  }
  return 5.2;
} // choir, bell, organ, and a long wet sip of eggnog
{
  const s = $('#splash');
  if (s) {
    const p = document.createElement('p');
    p.className = 'bless';
    const say_ = () => {
      if (!done && s.isConnected) {
        p.textContent = document.hasFocus()
          ? TOUCH
            ? 'Tap or press A to be blessed'
            : 'Click or press any button to be blessed'
          : TOUCH
            ? 'Tap to be blessed'
            : 'Click to be blessed';
        setTimeout(say_, 250);
      }
    };
    s.append(p);
    let done = 0;
    say_();
    endCover.then(() => {
      clearTimeout(splT);
      splT = setTimeout(endSplash, 9000);
    });
    const bless = e => {
      if (s.dataset.end || done) return;
      done = 1;
      e.preventDefault();
      e.stopImmediatePropagation();
      audioOn();
      p.textContent = 'You are blessed';
      s.classList.add('blessed');
      clearTimeout(splT);
      const go = () => {
        const d = SET.v_fx === 0 ? 1.2 : holy() || 1.2;
        splT = setTimeout(endSplash, d * 1000 + 250);
      };
      AC && AC.state !== 'running' && AC.resume
        ? Promise.race([AC.resume(), new Promise(r => setTimeout(r, 300))]).then(go)
        : go();
    };
    s.addEventListener('click', bless, true);
    window.addEventListener('keydown', bless, true);
    const e0 = endSplash;
    endSplash = () => {
      window.removeEventListener('keydown', bless, true);
      done = 1;
      e0();
    };
    holyTap = bless;
  }
}
var holyTap;

/* ---------- credits ---------- */
const WHO = 'Darrel + Claude',
  ROLES = [
    ['Direction'],
    'Directed by',
    'Game Director',
    'Creative Director',
    'Art Director',
    'Audio Director',
    'Technical Director',
    'Director of Directors',
    'Assistant to the Director',
    'Assistant to the Assistant to the Director',
    ['Design'],
    'Lead Designer',
    'Senior Designer',
    'Junior Designer',
    'Systems Design',
    'Level Design',
    'Combat Design',
    'Economy Design',
    'Narrative Design',
    'Encounter Design',
    'Quest Design',
    'Side Quest Design',
    'Quest Design That Was Really Just Fetching Cloth',
    'User Interface',
    'User Experience',
    'User Bad Experience',
    'Ergonomics',
    'Thumb Reach',
    'Crescent Design',
    ['Programming'],
    'Lead Programmer',
    'Gameplay Programming',
    'Engine Programming',
    'AI Programming',
    'AI',
    'Physics',
    'Physics Removal',
    'Networking (None)',
    'Save System',
    'Save System Apologies',
    'Tools',
    'White Tools',
    'Green Tools',
    'Blue Tools',
    'Purple Tools',
    'Performance',
    'Performance Anxiety',
    'Bug Creation',
    'Bug Discovery',
    'Bug Denial',
    'Bug Fixing',
    'Bug Reintroduction',
    ['Art'],
    'Concept Art',
    'Notebook',
    'Environment Art',
    'Character Art',
    'Creature Art',
    'Creature Therapy',
    'Lighting',
    'Darkness',
    'Isometric Angle',
    'The Other Isometric Angle',
    'Brick',
    'Additional Brick',
    'Brick Supervisor',
    'Rust',
    'Puddles',
    'Puddle Continuity',
    'Trees',
    'Dead Trees',
    'Tree Morale',
    'Approach Stairs, First Attempt',
    'Approach Stairs, Correct',
    ['Troy, New York'],
    'Location Scout',
    'Location Manager',
    'City of Troy Liaison to Itself',
    'Uncle Sam Wrangler',
    'Hudson River',
    'Hudson River Stunt Double',
    'Bridge Operator',
    'Parking',
    ['Audio'],
    'Sound Design',
    'Music',
    'Foley',
    'Footsteps, Left',
    'Footsteps, Right',
    'Gun Sounds',
    'Gun Sounds, Less Clinky',
    'Rain',
    'Additional Rain',
    'Rain, Less Clinky',
    'Rain Removal',
    'Thunder',
    'Silence',
    ['Combat'],
    'Firearms Consultant',
    'Barrel Rebore Consultant',
    'Knife Sharpening',
    'Whetstone Supply',
    'Cover Placement',
    'Getting Stuck on Cover',
    'Getting Unstuck From Cover',
    'Parry Timing',
    'Blood',
    'Reduced Blood',
    ['Medical'],
    'On-Set Medic',
    'Bandages',
    'Ibuprofen Procurement',
    'Pain',
    'Sanity',
    'Pain and Sanity',
    'Silt Removal',
    ['Factions'],
    'Emblem Design',
    'Diplomacy',
    'Failed Diplomacy',
    'Portal Master',
    'Portal Apprentice',
    'Portal Janitor',
    'Crossbow Strings',
    'Cult Recruitment',
    'Cult Retention',
    'Campfire Stools',
    ['Quality Assurance'],
    'Lead Tester',
    'Tester',
    'Tester Who Said "All Seem Good"',
    'Playtesting on a Phone',
    'Playtesting on a Controller',
    'Playtesting While Lying Down',
    'Balance',
    'Imbalance',
    ['Production'],
    'Executive Producer',
    'Producer',
    'Associate Producer',
    'Producer Who Only Asks for Dates',
    'Scheduling',
    'Overtime',
    'Snacks',
    'Marketing',
    'Telegram Distribution',
    'Community Manager',
    'Community',
    'Human Resources',
    'Non-Human Resources',
    'Legal',
    'Catering',
    'Night Catering',
    ['Eggnog Pope Productions'],
    'Pope',
    'Lizard',
    'Eggnog',
    'Eggnog Continuity',
    'Nutmeg',
    'Hat',
    'Bigger Hat',
    'Vatican Relations',
    'Blessings',
    'Holy Slurp',
    ['Special Thanks'],
    'Darrel Would Like to Thank',
    'Claude Would Like to Thank',
    'Moral Support',
    'Immoral Support',
    'The Voices',
    'Everyone Who Believed in Us',
    'Everyone Who Did Not',
    ['No river was harmed'],
    'Credits Design',
    'Credits Typing',
    'Credits Proofreeding',
    'Reading the Credits'
  ];
let crT = 0,
  crRun = 0,
  crFast = 0;
function openCred() {
  audioOn();
  const e = $('#cred');
  e.innerHTML = `<div id="crin"><h1>Slack Water</h1><p class="cq">A meditation on water that has stopped.</p>${ROLES.map(r => (Array.isArray(r) ? `<h2>${r[0]}</h2>` : `<p><span>${r}</span><b>${r === 'Darrel Would Like to Thank' ? 'Claude' : r === 'Claude Would Like to Thank' ? 'Darrel' : r === 'Silence' ? '' : r === 'Reading the Credits' ? 'You' : WHO}</b></p>`)).join('')}<p class="cq">Any resemblance to a finished game is coincidental.</p><h2>Who should we talk to about all this?</h2><p class="bigw">${WHO}</p><p class="cq end">Still here? The river appreciates it.<br>There is no scene after the credits. We checked with Darrel + Claude.</p></div><div class="crb"><button id="crf">Faster</button><button id="crx">Close</button></div>`;
  e.hidden = false;
  crT = 0;
  crFast = 0;
  musicOff?.();
  crMus();
  if (!crRun) {
    crRun = performance.now();
    requestAnimationFrame(crStep);
  }
  $('#crx').onclick = closeCred;
  $('#crf').onclick = () => {
    crFast = crFast ? 0 : 1;
    $('#crf').textContent = crFast ? 'Slower' : 'Faster';
  };
}
function crStep(now) {
  const e = $('#cred');
  if (e.hidden) {
    crRun = 0;
    return;
  }
  const dt = Math.min(0.05, (now - crRun) / 1000);
  crRun = now;
  const q = $('#crin'),
    end = q.offsetHeight - LH * 0.42;
  if (crT < end) crT += dt * (crFast ? 260 : 46);
  q.style.transform = `translateY(${(LH - Math.min(crT, end + 1)).toFixed(1)}px)`;
  requestAnimationFrame(crStep);
}
let crBus = null;
function crMus() {
  if (!AC || AC.state !== 'running') {
    setTimeout(() => {
      if (!$('#cred').hidden && !crBus && AC?.state === 'running') crMus();
    }, 400);
    return;
  }
  const g = (crBus = AC.createGain());
  g.gain.value = 0.5;
  g.connect(busTo('mus'));
  const C = [
    [131, 196, 262, 311],
    [104, 208, 262, 311],
    [117, 175, 233, 294],
    [98, 196, 247, 294]
  ];
  let t = AC.currentTime + 0.1,
    i = 0;
  const go = () => {
    if (crBus !== g) return;
    while (t < AC.currentTime + 4) {
      for (const f of C[i % 4])
        for (const [m, a] of [
          [1, 0.05],
          [2, 0.022],
          [0.5, 0.045]
        ]) {
          const o = AC.createOscillator(),
            v = AC.createGain();
          o.type = m === 2 ? 'triangle' : 'sine';
          o.frequency.value = f * m;
          v.gain.setValueAtTime(0, t);
          v.gain.linearRampToValueAtTime(a, t + 0.8);
          v.gain.linearRampToValueAtTime(0, t + 4.3);
          o.connect(v);
          v.connect(g);
          o.start(t);
          o.stop(t + 4.4);
        }
      t += 3.6;
      i++;
    }
    setTimeout(go, 1500);
  };
  go();
}
function closeCred() {
  $('#cred').hidden = true;
  if (crBus) {
    crBus.gain.setTargetAtTime(0, AC.currentTime, 0.15);
    const b = crBus;
    crBus = null;
    setTimeout(() => b.disconnect(), 900);
  }
  if (SET.music !== 0) setTimeout(musicOn, 700);
}
{
  const m0 = musicOn;
  musicOn = (...a) => {
    const sp = $('#splash');
    if ((sp && !sp.dataset.end) || !$('#cred').hidden) return;
    return m0(...a);
  };
  const e1 = endSplash;
  endSplash = () => {
    e1();
    if (AC?.state === 'running' && SET.music !== 0) setTimeout(musicOn, 500);
  };
} // the hymn and the credits get the room to themselves
{
  drawLights.after((vis, glows) => {
    if (G.in) return;
    for (const c of corpses) {
      if (!vis(c.x, c.y, 60)) continue;
      let t = 0;
      for (const i of c.inv) t = Math.max(t, (ITEMS[i.k]?.t === 'ammo' && ITEMS[i.k].tier) || 0);
      if (t && !masked(c, 40)) {
        const q = rgbOf(TIER[t].c);
        shine(null, c.x, c.y, 60, q, 0.5);
        glows.push([c.x, c.y, 30, q, 0.5, 8]);
      }
    }
  });
} // good rounds show their color where they fell
$('#credb').addEventListener('click', e => {
  e.stopPropagation();
  openCred();
});
addEventListener(
  'keydown',
  e => {
    if ($('#cred').hidden) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') closeCred();
    else if (e.key === ' ') {
      e.preventDefault();
      $('#crf').click();
    }
  },
  true
);
