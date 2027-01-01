// Slack Water: the Siltlands and the road out to Brunswick. Where the worst of it settles, what is worth walking in for,
// and a quieter way through for people on their first few jobs.

/* ---------- how wild a block is: 0 beside a base, 1 a long way from anyone ---------- */
const WILDK = {},
  wildAt = (c, r) => (WILDK[c + ',' + r] ??= clamp((baseGap(c, r, '')[1] - 2) / 5, 0, 1)),
  cellOf = (x, y) => [Math.floor((x - OX) / CW), Math.floor(y / CH)];
const MAINR = [1, 8, 14, 19, 22, 25, 30, 34],
  MAINC = [1, 10, 16, 22];
function onMain(x, y, rad = 0) {
  // main streets keep a clear lane, except inside the Siltlands
  if (siltAt(x, y)) return false;
  const c = Math.round((x - OX - 50) / CW),
    r = Math.round((y - 50) / CH),
    m = rad + 34;
  return (
    (MAINR.includes(r) && Math.abs(y - r * CH - 50) < m) || (MAINC.includes(c) && Math.abs(x - OX - c * CW - 50) < m)
  );
}
const snagOk = (x, y, rad) =>
  !onMain(x, y, rad) && rnd() < (siltAt(x, y) ? 0.73 : 0.24 + 0.5 * wildAt(...cellOf(x, y)));
const HARSH = { press: 1, gyre: 1, quiet: 1, arc: 1, jar: 1 };
const driftHere = (x, y, k) =>
  rnd() < (siltAt(x, y) ? 0.8 : 0.36 + 0.26 * wildAt(...cellOf(x, y))) ? pick(SNAGS[k].drift) : null;
const driftQ = (x, y, k) => {
  const z = siltAt(x, y),
    q = rnd();
  return z
    ? HARSH[k]
      ? q < 0.14
        ? 2
        : q < 0.6
          ? 1
          : 0
      : q < 0.2
        ? 1
        : 0
    : HARSH[k] && wildAt(...cellOf(x, y)) > 0.7 && q < 0.12
      ? 1
      : 0;
};

/* ---------- fires: one on the way in to each, none inside ---------- */
for (const p of PYRES) if (!p.camp && siltAt(p.x, p.y)) p.x = p.y = -9999;
const EDGEF = {};
for (const z of SILTS) {
  const west = z.c0 > 5,
    out = [];
  for (let r = z.r0; r <= z.r1; r++) out.push([west ? z.c0 - 1 : z.c1 + 1, r]);
  const m = (z.r0 + z.r1) / 2;
  out.sort((a, b) => Math.abs(a[1] - m) - Math.abs(b[1] - m));
  let s = null;
  for (const [c, r] of out) {
    const b = BK[c + ',' + r];
    if (!b || b.f || b.an || b.dn) continue;
    const n = node(c + (west ? 1 : 0), r);
    for (let d = 40; d < 190 && !s; d += 12)
      for (let i = 0; i < 16 && !s; i++) {
        const a = i * 0.3927,
          x = n.x + Math.cos(a) * d - (west ? 60 : -60),
          y = n.y + Math.sin(a) * d;
        if (
          !siltAt(x, y) &&
          freeAt(x, y, 34) &&
          !inBld(blockAt(x, y), x, y) &&
          !PYRES.some(p => hyp(p.x - x, p.y - y) < 260)
        )
          s = [x, y];
      }
    if (s) break;
  }
  if (s) {
    const p = { id: PYRES.length, x: Math.round(s[0]), y: Math.round(s[1]), r: 240, edge: z.id };
    PYRES.push(p);
    EDGEF[z.id] = p;
  }
}

/* ---------- where marked stashes turn up ---------- */
const streetStash = chests.filter(c => c.plate === undefined && !c.room),
  SPOTS_ = {};
function stashSpots(tier) {
  // white anywhere near, green far from every base or on the edge of enemy ground, blue and purple only in the Siltlands
  if (tier > 2) return (SPOTS_.s ??= streetStash.filter(c => siltAt(c.x, c.y)));
  const open = (SPOTS_.o ??= streetStash.filter(c => !siltAt(c.x, c.y)));
  if (tier < 2) return open;
  const L = open.filter(c => {
    const [a, b] = cellOf(c.x, c.y),
      g = baseGap(a, b, '')[1];
    return g >= 4.6 || (g >= 2.2 && jobDepth(G.f, a, b) === 1);
  });
  return L.length > 5 ? L : open;
}

/* ---------- who lives there ---------- */
const SILTK = ['fitter', 'fitter', 'toll', 'mule', 'stoker', 'stoker', 'gullet', 'boar', 'boar', 'spindle'];
function siltSpawn(n, night) {
  if (rnd() < 0.2) {
    const f = siltAt(n.x, n.y).id === 'sink' ? 'raw' : 'under',
      sq = uid++;
    for (let i = 0, m = RI(2, 3); i < m; i++)
      ents.push(mkMan(f, n.x + R(-35, 35), n.y + R(-35, 35), { sq, rk: RI(4, 6) }));
    return;
  }
  if (rnd() > (night ? 0.95 : 0.75)) return;
  const k = pick(SILTK),
    m = BEASTS[k].pack + (k !== 'toll' && k !== 'mule' && rnd() < 0.4 ? 1 : 0);
  for (let i = 0; i < m; i++) {
    const e = mkBeast(k, n.x + R(-35, 35), n.y + R(-35, 35));
    e.hp = e.max = Math.round(e.max * 1.2);
    ents.push(e);
  }
}

/* ---------- after the Turn: three minutes when more is out, of both kinds ---------- */
const turnWarn = () => 60 - 20 * clamp((G.day - 1) / 9, 0, 1),
  FLOOD = 180;
const afterTurn = hookable(function afterTurn() {
  G.flood = FLOOD;
  for (const s of G.snags)
    if (!s.dr && rnd() < 0.4) {
      s.dr = pick(SNAGS[s.k].drift);
      s.fl = 1;
    }
  nsG = null;
  note(
    'The river settles. Snags have moved. For three minutes there is more drift out, and more creatures looking for it.',
    7
  );
});
function floodTick(dt) {
  if (!(G.flood > 0)) return;
  G.flood -= dt;
  spawnT -= dt * 1.1;
  if (G.flood <= 0) {
    G.flood = 0;
    for (const s of G.snags)
      if (s.fl) {
        s.dr = null;
        s.fl = 0;
      }
    note('The extra drift has sunk back into the snags.', 4);
  }
}

/* ---------- walking in ---------- */
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="siltb" hidden role="status"><small>The Siltlands</small><b></b></div><div id="silte"></div>'
);
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
#siltb{position:fixed;left:0;right:0;top:calc(var(--vh)*25);z-index:3;pointer-events:none;text-align:center;text-shadow:0 2px 14px #000,0 0 3px #000;animation:sib 5.2s ease-out forwards}#siltb[hidden]{display:none}#siltb small{display:block;font:600 14px/1.2 Barlow,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#c3c5ac;text-indent:.3em}#siltb b{display:block;font:800 clamp(28px,calc(var(--vw)*6),50px)/1.1 Rokkitt,serif;color:#e4e2cd}@keyframes sib{0%{opacity:0;letter-spacing:.22em}22%{opacity:1;letter-spacing:.03em}76%{opacity:1}100%{opacity:0;letter-spacing:0}}
#silte{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;transition:opacity 2.4s;background:radial-gradient(ellipse at 50% 46%,rgba(150,154,126,.1) 25%,rgba(116,120,98,.26) 70%,rgba(56,58,46,.52) 100%)}.insilt #silte{opacity:1}.title #silte,.paused #silte,.title #siltb,.paused #siltb{opacity:0;display:none}
.sku{display:inline-flex;gap:2px;vertical-align:-3px;margin-right:7px}.sku svg{width:15px;height:15px;fill:#e9dcc6}.sku svg.no{fill:#4a413b}.sku.h svg{fill:#ff8a5c}.sku.h svg.no{fill:#4a413b}.cork .sku svg{fill:#3f2d20}.cork .sku svg.no{fill:#cdbf9f}.cork .sku.h svg{fill:#b3271b}.cork .sku.h svg.no{fill:#cdbf9f}.sku.demon svg{width:24px;height:24px;fill:#ff4a34;filter:drop-shadow(0 0 5px #ff3a1e99)}.cork .sku.demon svg{fill:#c4201a}.rec.claimed{background:#17261b;border:1px solid #6fe08f}.cork.line .rec.claimed{background:#234a30;color:#eafbee;border:2px solid #6fe08f;box-shadow:0 0 12px #6fe08f40;box-sizing:border-box}.cork.line .rec.claimed small,.cork.line .rec.claimed .dist{color:#c9f3d4}.cork.line .rec.claimed em{color:#f0dfae}.cork.line .rec.claimed button{background:#6fe08f!important;color:#0f2115!important}.clm{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:6px;min-height:40px;font:700 15px/1 Barlow,sans-serif;color:#8ff0aa}.clm svg{width:14px;height:12px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.jl i.sup{background:#6fe08f;border-color:#6fe08f}.jsup{cursor:default;border-color:#6fe08f!important;color:#c8f7d5}
</style>`
);
let SZ = null,
  szT = 0,
  SDR = null;
function siltDrone(on) {
  // the city goes quiet and something low takes over
  if (SDR) {
    const d = SDR;
    SDR = null;
    try {
      d.g.gain.setTargetAtTime(0, AC.currentTime, 0.7);
      setTimeout(() => {
        try {
          d.o.forEach(o => o.stop());
          d.g.disconnect();
        } catch (e_) {
          oops(e_, 'silt');
        }
      }, 4000);
    } catch (e_) {
      oops(e_, 'silt');
    }
  }
  if (!on || !AC || AC.state !== 'running' || !G.vol) return;
  const t = AC.currentTime,
    g = AC.createGain(),
    f = AC.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 240;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.2, t + 4.5);
  f.connect(g);
  g.connect(busTo('amb'));
  const o = [36.7, 55, 55.35, 82.6].map((q, i) => {
      const s = AC.createOscillator(),
        v = AC.createGain();
      s.type = i > 2 ? 'sawtooth' : 'triangle';
      s.frequency.value = q;
      v.gain.value = [0.9, 0.5, 0.5, 0.08][i];
      s.connect(v);
      v.connect(f);
      s.start(t);
      return s;
    }),
    l = AC.createOscillator(),
    lg = AC.createGain();
  l.frequency.value = 0.07;
  lg.gain.value = 90;
  l.connect(lg);
  lg.connect(f.frequency);
  l.start(t);
  o.push(l);
  SDR = { g, o };
}
function siltTick(dt) {
  floodTick(dt);
  routeTick(dt);
  szT -= dt;
  if (szT > 0) return;
  szT = 0.4;
  const z = G.in ? SZ : siltAt(G.x, G.y);
  if (z === SZ) {
    if (z && !SDR && AC?.state === 'running' && G.vol) siltDrone(1);
    return;
  }
  SZ = z;
  document.documentElement.classList.toggle('insilt', !!z);
  siltDrone(!!z);
  if (z) {
    const e = $('#siltb');
    e.querySelector('b').textContent = z.n;
    e.hidden = true;
    void e.offsetWidth;
    e.hidden = false;
    clearTimeout(siltTick.t);
    siltTick.t = setTimeout(() => {
      e.hidden = true;
    }, 5300);
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerT(t, 196, 2.6, 0.22, 'triangle', 48);
      layerT(t + 0.1, 98, 3, 0.3, 'sine', 32);
      sweep(t, 1800, 120, 2.4, 0.2, 0.8);
    }
    buzz(70);
    if (!G.siT) {
      G.siT = 1;
      setTimeout(() => {
        if (G && !G.dead)
          note(
            'Nobody holds this ground. The worst creatures are here, and so are every blue and purple stash. You cannot save inside.',
            9
          );
      }, 5000);
    }
  }
}
{
  stepWorld.after(dt => {
    if (running && !G.dead) siltTick(dt);
  });
  startWorld.before(() => {
    siltFix();
  });
  startWorld.after(() => {
    SZ = null;
    szT = 0.3;
    siltDrone(0);
    document.documentElement.classList.remove('insilt');
    $('#siltb').hidden = true;
    routeRef = null;
  });
  const d0 = onDeath;
  onDeath = (...a) => {
    siltDrone(0);
    SZ = null;
    document.documentElement.classList.remove('insilt');
    d0(...a);
  };
}
setInterval(() => {
  if (SDR && document.body.classList.contains('title')) {
    siltDrone(0);
    SZ = null;
  }
}, 700);
{
  drawAir.after(() => {
    if (!SZ || G.in) return;
    X.save();
    X.fillStyle = '#d5d4ba';
    for (let i = 0; i < 34; i++) {
      const s = calm ? 0 : tick,
        u = (i * 0.618 + s * (0.012 + (i % 5) * 0.004)) % 1,
        x = camx + ((i * 197.3 + s * (16 + (i % 7) * 5)) % 1300) - 650,
        y = camy + ((((i * 311.7 - s * (9 + (i % 5) * 6)) % 1300) + 1300) % 1300) - 650,
        p = iso(x, y, 10 + u * 130);
      X.globalAlpha = 0.34 * Math.sin(u * 3.14);
      X.fillRect(p[0], p[1], 1.6 + (i % 3) * 0.7, 1.6 + (i % 3) * 0.7);
    }
    X.restore();
  });
}
function siltGround(g, b, r2, blot) {
  // grey silt laid over everything, dried and cracked
  g.save();
  g.setTransform(CS, 0, 0, CS, 0, 0);
  g.fillStyle = 'rgba(134,134,108,.26)';
  g.fillRect(0, 0, CW + 2, CH + 2);
  for (let i = 0; i < 12; i++)
    blot(r2(0, CW), r2(0, CH), r2(40, 120), r2(26, 80), i % 3 ? '#96957a' : '#2d2d22', i % 3 ? '48' : '55');
  g.strokeStyle = '#2b2b2166';
  g.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    let x = r2(0, CW),
      y = r2(0, CH),
      a = r2(0, 6.3);
    g.beginPath();
    g.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      a += r2(-0.9, 0.9);
      g.lineTo((x += Math.cos(a) * r2(7, 20)), (y += Math.sin(a) * r2(6, 15)));
    }
    g.stroke();
  }
  g.restore();
}

/* ---------- on the map: a haze and a name, no more ---------- */
function siltNames(g, XY, k) {
  if (k <= 0.036) return;
  for (const z of SILTS) {
    const [x, y] = XY(((z.c0 + z.c1 + 1) / 2) * CW + 40, ((z.r0 + z.r1 + 1) / 2) * CH + 30);
    g.save();
    g.font = `italic 600 ${k > 0.08 ? 14 : 12}px Barlow, sans-serif`;
    g.textAlign = 'center';
    g.lineWidth = 3;
    g.strokeStyle = '#0d0a0bb0';
    g.fillStyle = '#c3c4aa';
    const L =
      k > 0.06
        ? [z.n]
        : z.n.split(' ').reduce((a, s) => {
            a.length && (a.at(-1) + s).length < 12 ? (a[a.length - 1] += ' ' + s) : a.push(s);
            return a;
          }, []);
    L.forEach((s, i) => {
      const Y = y + (i - (L.length - 1) / 2) * 14;
      g.strokeText(s, x, Y);
      g.fillText(s, x, Y);
    });
    g.restore();
  }
}
const SILTSHEET = new Map();
function siltSheet(z) {
  // painted once at a twentieth of its size. It lies thick in the middle and thins out to nothing, so it has no edge
  if (SILTSHEET.has(z)) return SILTSHEET.get(z);
  const w = Math.ceil(((z.c1 - z.c0 + 1) * CW) / 20),
    h = Math.ceil(((z.r1 - z.r0 + 1) * CH) / 20),
    c = document.createElement('canvas'),
    g = c.getContext('2d', { willReadFrequently: true });
  c.width = w;
  c.height = h;
  g.fillStyle = 'rgba(150,152,122,.2)';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const cx = w * ((i * 0.37 + 0.12) % 1),
      cy = h * ((i * 0.61 + 0.08) % 1),
      R1 = Math.max(w, h) * (0.2 + (i % 3) * 0.06),
      a = g.createRadialGradient(cx, cy, 0, cx, cy, R1);
    a.addColorStop(0, 'rgba(188,190,158,.15)');
    a.addColorStop(1, 'rgba(188,190,158,0)');
    g.fillStyle = a;
    g.fillRect(0, 0, w, h);
  }
  const D = g.getImageData(0, 0, w, h),
    q = Math.min(w, h) * 0.3;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = Math.max(0, q - Math.min(i, w - 1 - i)),
        v = Math.max(0, q - Math.min(j, h - 1 - j)),
        d = (q - hyp(u, v)) * 20 - 45 + gdWander(i * 9, j * 9) * 2;
      D.data[(j * w + i) * 4 + 3] *= gdEase(d / 340);
    }
  g.putImageData(D, 0, 0);
  SILTSHEET.set(z, c);
  return c;
}
function siltMap(g, X1, Y1, k) {
  for (const z of SILTS) {
    const c = siltSheet(z);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, X1(z.c0 * CW + 40), Y1(z.r0 * CH + 30), c.width * 20 * k, c.height * 20 * k);
  }
}

/* ---------- a quieter way there, for your first three jobs: fewer snags and no ambushes along it, and nothing drawn ---------- */
let routeRef = null,
  rtT = 0;
const nodeId = (c, r) => c + r * 64;
const segD = (p, a, b) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      q = clamp(((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hyp(p.x - a[0] - dx * q, p.y - a[1] - dy * q);
  },
  routeD = (x, y) => {
    const P = G.route?.P;
    if (!P) return 1e9;
    let d = 1e9;
    for (let i = 1; i < P.length; i++) d = Math.min(d, segD({ x, y }, P[i - 1], P[i]));
    return d;
  },
  onRoute = (x, y) => G.route && routeD(x, y) < 210;
function safeWay(f, to) {
  // along the streets, round enemy ground and other people's walls
  const m = campOf(f),
    a = nearNode(m.x, m.y),
    z = nearNode(to.x, to.y),
    D = new Map([[nodeId(a.c, a.r), 0]]),
    from = new Map(),
    open = [[0, a.c, a.r]],
    done = new Set();
  const cost = (c, r) => {
    let k = 1;
    for (const [i, j] of [
      [0, 0],
      [-1, 0],
      [0, -1],
      [-1, -1]
    ])
      if (foeHeld(f, c + i, r + j)) k += 3;
    const n = node(c, r);
    for (const o of FK) if (o !== f && inCamp(o, n.x, n.y, 60)) k += 25;
    for (const o of OUT) {
      const q = denMid(o);
      if (hyp(q.x - n.x, q.y - n.y) < 900) k += 25;
    }
    if (siltAt(n.x, n.y)) k += 25;
    return MAINR.includes(r) || MAINC.includes(c) ? k * 0.8 : k;
  };
  while (open.length) {
    open.sort((p, q) => p[0] - q[0]);
    const [d, c, r] = open.shift(),
      id = nodeId(c, r);
    if (done.has(id)) continue;
    done.add(id);
    if (c === z.c && r === z.r) break;
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      const p = c + i,
        q = r + j;
      if (!okN(p, q)) continue;
      const e = d + cost(p, q),
        n = nodeId(p, q);
      if (e < (D.get(n) ?? 1e9)) {
        D.set(n, e);
        from.set(n, id);
        open.push([e, p, q]);
      }
    }
  }
  let id = nodeId(z.c, z.r);
  if (!D.has(id)) return null;
  const P = [[to.x, to.y]];
  while (id !== undefined) {
    const n = node(id % 64, Math.floor(id / 64));
    P.unshift([n.x, n.y]);
    id = from.get(id);
  }
  return P;
}
function routeTick(dt) {
  rtT -= dt;
  if (rtT > 0 || G.in) return;
  rtT = 0.6;
  if (typeof SCH !== 'undefined' && SCH) {
    G.route = null;
    return;
  }
  const t = G.done < 3 && G.tasks.find(t => t.id === G.track),
    p = t && t.f === G.f && (t.area || t.spot);
  if (!p) {
    G.route = null;
    return;
  }
  if (G.route?.id === t.id && routeRef === G.snags) return;
  const P = safeWay(t.f, p);
  if (!P) {
    G.route = null;
    return;
  }
  G.route = { id: t.id, P };
  G.snags = G.snags.filter(s => routeD(s.x, s.y) > SNAGS[s.k].r + (s.k === 'quiet' ? 170 : 52));
  routeRef = G.snags;
  nsG = null;
}

/* ---------- how bad a job is, and what that is worth ---------- */
const BADK = {
  lark: 1,
  wader: 2,
  toll: 3,
  gullet: 2,
  spindle: 2.2,
  fitter: 2.8,
  stoker: 3.2,
  mule: 3.2,
  crab: 1.6,
  boar: 2.8
};
function dangerOf(t) {
  if (t.silt) return 6;
  const p = t.area || t.spot,
    dp = p ? jobDepth(t.f, ...cellOf(p.x, p.y)) : 0;
  let v =
    t.t === 'hunt'
      ? BADK[t.k] + (t.solo ? 0.4 : 0)
      : t.duel
        ? 4.2
        : t.t === 'war'
          ? 1.4 + t.need * 0.5
          : t.t === 'raid'
            ? 1.6 + t.need * 0.4
            : t.t === 'find'
              ? 1.6 + (t.spot?.room ? 0.5 : 0)
              : t.t === 'fetch'
                ? t.hard
                  ? 2
                  : 1
                : 1.4;
  return clamp(Math.round(v + (dp ? 0.7 : 0) + (t.t === 'fetch' ? 0 : threat() * 0.9)), 1, 5);
}
const lateM = dg => 1 + clamp((G.day - 1) / 14, 0, 1) * (0.65 + 0.12 * dg),
  SKULL =
    'M12 2C6.500 2 3 5.800 3 10.500c0 3 1.500 5 3.500 6.200V20c0 .9.600 1.500 1.500 1.500h1.200V19h1.600v2.500h2.400V19h1.600v2.500H16c.9 0 1.500-.6 1.500-1.500v-3.300c2-1.200 3.500-3.200 3.500-6.200C21 5.800 17.500 2 12 2zM8.300 9a2.300 2.300 0 110 4.600 2.300 2.300 0 010-4.600zm7.400 0a2.300 2.300 0 110 4.600 2.300 2.300 0 010-4.600zM12 14l1.200 2.500h-2.400z',
  DSKULL =
    'M4.200 1.200C3 4 3.200 6.600 5 8.200 4.600 9 4.400 9.900 4.400 10.900c0 2.700 1.400 4.600 3.200 5.700v3.200c0 .8.500 1.300 1.300 1.300h.9v-2.200h1.400V21h1.600v-2.100h1.400V21h.9c.8 0 1.300-.5 1.300-1.300v-3.100c1.800-1.100 3.200-3 3.200-5.700 0-1-.2-1.900-.6-2.700 1.800-1.600 2-4.200.8-7-.8 2-2 3.200-3.600 3.700A8.700 8.700 0 0012 4c-1.500 0-2.900.3-4.200.9C6.200 4.400 5 3.200 4.200 1.200zM7 9.400l4 2.300c-.2 1.300-1.100 2-2.200 1.900C7.500 13.500 6.700 11.800 7 9.400zm10 0c.3 2.400-.5 4.100-1.800 4.200-1.100.1-2-.6-2.200-1.900zM12 13.600l1 2.200h-2z';
const skulls = t => {
  const n = (t.dg ??= dangerOf(t));
  return n > 5
    ? `<span class="sku demon" role="img" aria-label="Siltlands job"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${DSKULL}"/></svg></span>`
    : `<span class="sku${n > 3 ? ' h' : ''}" role="img" aria-label="Danger ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" class="${i > n ? 'no' : ''}"><path fill-rule="evenodd" d="${SKULL}"/></svg>`).join('')}</span>`;
};
{
  const g0 = genJob;
  genJob = (f, type, not) => {
    const t = g0(f, type, not);
    if (!t) return t;
    t.dg = dangerOf(t);
    if (t.t !== 'fetch') t.pay = Math.round((t.pay * lateM(t.dg) * (0.88 + 0.08 * t.dg)) / 10) * 10;
    return t;
  };
}
function siltJob(f) {
  // only offered to people who have earned it
  const z = [...SILTS].sort(
    (a, b) =>
      hyp((a.c0 + a.c1) / 2 - FACTIONS[f].base[0], (a.r0 + a.r1) / 2 - FACTIONS[f].base[1]) -
      hyp((b.c0 + b.c1) / 2 - FACTIONS[f].base[0], (b.r0 + b.r1) / 2 - FACTIONS[f].base[1])
  )[rnd() < 0.6 ? 0 : 1];
  let t;
  if (rnd() < 0.6) {
    const k = pick(['mule', 'stoker', 'fitter', 'boar', 'toll']);
    let c,
      r,
      n,
      i = 0;
    do {
      c = RI(z.c0 + 1, z.c1);
      r = RI(z.r0 + 1, z.r1);
      n = node(c, r);
    } while (++i < 40 && !dryAt(n.x, n.y, 60));
    t = {
      t: 'hunt',
      k,
      need: 1,
      solo: true,
      area: { x: n.x, y: n.y, r: 330, c, w: r },
      hood: z.n,
      name: `Hunt ${LONER[k]} in ${z.n}`,
      info: `One ${BEASTS[k].name}, fat on whatever lives out there.`,
      pay: 2100 + BEASTS[k].hp * 2
    };
  } else {
    const c = pick(
      stashSpots(3).filter(
        c =>
          siltAt(c.x, c.y) === z && !G.tasks.some(o => o.spot?.id === c.id) && !(G.marks || []).some(m => m.id === c.id)
      )
    );
    if (!c) return null;
    const doc = rnd() < 0.55;
    t = {
      t: 'find',
      k: doc ? 'docs' : 'relic',
      need: 1,
      spot: { x: c.x, y: c.y, id: c.id },
      watch: true,
      name: `Bring back ${pick(doc ? DOCS : RELICS)} from ${z.n}`,
      info: 'The last two people sent for it are still out there.',
      pay: 2300
    };
  }
  t.silt = 1;
  t.dg = 6;
  t.got = 0;
  t.f = f;
  t.id = uid++;
  t.jt = 'silt';
  t.pay = Math.round((t.pay * (1 + clamp((G.day - 1) / 14, 0, 1) * 0.6)) / 10) * 10;
  return t;
}
{
  const b0 = boardOf;
  boardOf = f => {
    const was = G.boards[f],
      L = b0(f),
      B = G.boards[f];
    if (B !== was && rankOf(f) >= 4 && rnd() < 0.55) {
      const t = siltJob(f);
      if (t) L.push(t);
    }
    for (const t of L) t.dg ??= dangerOf(t);
    return L;
  };
}
{
  huntTick.after(() => {
    for (const t of G.tasks)
      if (t.t === 'find' && t.silt && !t.sw && !t.ok) {
        const d = hyp(t.spot.x - G.x, t.spot.y - G.y);
        if (d < 640 && d > 240) {
          t.sw = 1;
          t.watch = 0;
          const f = siltAt(t.spot.x, t.spot.y)?.id === 'sink' ? 'raw' : 'under',
            sq = uid++;
          for (let i = 0; i < 4; i++) {
            const e = mkMan(f, t.spot.x + R(-50, 50), t.spot.y + R(-50, 50), {
              sq,
              rk: RI(4, 6),
              guard: 1,
              home: { x: t.spot.x, y: t.spot.y }
            });
            collide(e, 12);
            ents.push(e);
          }
        }
      }
  });
}

/* ---------- saves from before the road east ---------- */
function siltFix() {
  if (G.sv === 1) return;
  G.sv = 1;
  if (G.fresh) return;
  G.fires = {};
  G.broken = {};
  G.felled = {};
  G.sticks = {};
  G.rags = {};
  G.cars = {};
  G.metal = {};
  const no = new Set((G.marks || []).map(m => m.id));
  let moved = 0;
  for (const m of G.marks || [])
    if (m.tier > 2 && !siltAt(m.x, m.y)) {
      const c = pick(stashSpots(3).filter(c => !no.has(c.id)));
      if (!c) continue;
      no.add(c.id);
      if (G.smark === m.id) G.smark = c.id;
      m.id = c.id;
      m.x = c.x;
      m.y = c.y;
      m.guard = 1;
      moved++;
    }
  placeSnags();
  const o = here();
  G.snags = G.snags.filter(s => hyp(s.x - o.x, s.y - o.y) > 320);
  setTimeout(
    () =>
      note(
        `The map now runs further east.${moved ? ` Your ${moved} blue and purple stash${moved > 1 ? 'es have' : ' has'} moved to the Siltlands.` : ''}`,
        9
      ),
    1600
  );
}

/* ---------- something to find on the west side too ---------- */
{
  const r = seeded(88123);
  r();
  for (const b of blocks.filter(b => b.silt === 'flat'))
    for (let i = 0, n = 0; i < 24 && n < 1; i++) {
      const x = b.x + 30 + r() * (b.w - 60),
        y = b.y + 30 + r() * (b.h - 60);
      if (!freeAt(x, y, 24) || inBld(b, x, y) || chests.some(c => hyp(c.x - x, c.y - y) < 150)) continue;
      const c = { x: Math.round(x), y: Math.round(y), id: cid() };
      chests.push(c);
      streetStash.push(c);
      n++;
    }
}
