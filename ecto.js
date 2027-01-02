// Slack Water: what a Vacant leaves. It bursts into a puddle of ectoplasm with an organ in it, a purple sac still beating
// around a Vesper crystal. Taking the sac bursts it, and the Psychic Relay drinks the crystal like a handful of drift crystals.
const ECTO = {
  magic: 40, // what one Vesper crystal puts back, out of 100. A drift crystal is 10
  val: 120,
  lie: 240, // seconds it waits for you
  dry: 40, // seconds the puddle stays once the sac is gone
  r: 33, // how far the puddle spreads
  flop: 0.42 // seconds the sac takes to fall out of the air
};
const ECTOC = ['#9486bd', '#7f6fae', '#6a559e', '#47306f'];
Object.assign(ITEMS, {
  vesper: {
    name: 'Vesper crystal',
    kg: 0.05,
    val: ECTO.val,
    t: 'gear',
    d: `Grown inside a Vacant, in the place where a heart would go. It is always a little colder than your hand. A Psychic Relay can drink it for ${ECTO.magic} magic, or a trader will buy it.`
  }
});
DOES.vesper = ITEMS.vesper.d;
MATK.vesper = 'glass';
ART.vesper = () =>
  pa('M19 2.500l8.500 8-2 20.500-6 6.500-6.500-7L11 11.500z', '#150a2b') +
  pa('M19 4.500l6.500 7-7 3.500-5.500-3.300z', '#cdb4ff') +
  pa('M13 11.700l5.500 3.300 1 20-5-5.500z', '#8a5be0') +
  pa('M18.500 15l7-3.500-1.700 18.500-4.300 5z', '#4f2699') +
  pa('M19 4.500l-.5 10.500-5.500-3.300z', '#eee2ff') +
  pa('M10.500 20.500l-5 4 1.500 8.500 5.500 4 1.500-7z', '#150a2b') +
  pa('M10 22.500l-3 2.700 3.300 2z', '#cdb4ff') +
  pa('M7 25.200l3.300 2 1.400 7.300-3.300-2.600z', '#6a3cc0') +
  pa('M28 23l4.500 4-1.500 7-5 2.500-1.200-4z', '#150a2b') +
  pa('M28.300 25l2.700 2.400-1.300 5.400-2.900 1.500z', '#7b4bd2') +
  ln('M15 14.500l1 13', '#ffffff88', 1) +
  ln('M21.500 17l-.6 9', '#b08cff99', 0.9);

/* ---------- it bursts ---------- */
function ectoBurst(e, c) {
  Object.assign(c, { ecto: 1, bag: 1, skin: 0, l: ECTO.lie, at0: tick, name: 'Ectoplasm' });
  give('vesper', 1, c.inv);
  const a = hitv ? Math.atan2(hitv[1], hitv[0]) : 0;
  for (let i = 0; i < 34 + LV * 8; i++) {
    // most of it follows the shot, the rest goes wherever it likes
    const q = hitv && i % 3 ? a + R(-0.9, 0.9) : R(0, 6.283),
      v = R(20, 190);
    drops.push({
      x: e.x,
      y: e.y,
      z: R(16, 50),
      vx: Math.cos(q) * v,
      vy: Math.sin(q) * v,
      vz: R(10, 150),
      c: pick(ECTOC),
      s: R(1.8, 5.2)
    });
  }
  for (const [z, s] of [
    [40, 30],
    [20, 22]
  ])
    fx.push({ t: 'mi', x: e.x, y: e.y, z, l: 0.4, c: '#8a7ab8', s });
  for (let i = 0; i < 6; i++) {
    const q = R(0, 6.283),
      d = R(34, 74);
    decal(e.x + Math.cos(q) * d, e.y + Math.sin(q) * d, R(0.12, 0.34), '#5f4a92', q, 0.7);
  }
  saidAt('creature:vacant_defeat', e, { creature_id: e.id });
}

/* ---------- picking it up: one press, and no window to go through ---------- */
function takeSac(c) {
  if (!c.inv.length) return;
  const names = c.inv.filter(i => i.k !== 'vesper').map(i => nameOf(i)),
    had = c.inv.some(i => i.k === 'vesper');
  for (const i of c.inv) i.id ? G.inv.push(i) : give(i.k, i.n);
  c.inv = [];
  c.burst = tick;
  c.l = Math.min(c.l, ECTO.dry);
  note(
    (had ? 'The sac bursts. You have a Vesper crystal.' : 'The sac bursts.') +
      (names.length ? ` Also in there: ${names.join(', ')}.` : ''),
    5
  );
  for (let i = 0; i < 14; i++)
    drops.push({ x: c.x, y: c.y, z: 8, vx: R(-70, 70), vy: R(-70, 70), vz: R(20, 90), c: pick(ECTOC), s: R(1.2, 3) });
  buzz(25);
  said('loot:sac_burst', { item_id: 'vesper' });
  stats();
}
{
  const p0 = openPanel;
  openPanel = (v, ...q) => (v?.t === 'loot' && v.c?.ecto ? takeSac(v.c) : p0(v, ...q));
  const i0 = interact;
  interact = () => {
    const o = i0();
    return o?.t === 'loot' && o.c.ecto && !o.by ? { ...o, l: 'Take the sac' } : o;
  };
}

/* ---------- feeding it to the relay ---------- */
const vesBtn = () =>
  count('vesper')
    ? btn(
        'vesper',
        (G.magic || 0) >= 100 ? 'Vesper crystal: fully charged' : `Feed it a Vesper crystal: ${ECTO.magic} magic`,
        '',
        '',
        (G.magic || 0) >= 100
      )
    : '';
ACT.vesper = () => {
  if (!G.relay || (G.magic || 0) >= 100 || !take('vesper', 1)) return;
  G.magic = Math.min(100, (G.magic || 0) + ECTO.magic);
  const n = count('vesper');
  msg = `Magic ${Math.round(G.magic)} of 100. ${n ? `${n} Vesper crystal${n === 1 ? '' : 's'} left.` : 'That was your last Vesper crystal.'}`;
  if (!n && sel === 'vesper') sel = null;
  said('magic:recharge', { item_id: 'vesper', magic: G.magic });
  stats();
};
{
  const k0 = kitJobs;
  kitJobs = i =>
    i.k !== 'vesper'
      ? k0(i)
      : G.relay
        ? vesBtn()
        : '<small>With a Psychic Relay on your belt, you could feed it this.</small>';
  // called on empty, the relay drinks your drift crystals first and these after
  const f0 = ACT.feed;
  ACT.feed = (...q) => (G.relay && !crystals() && count('vesper') ? ACT.vesper() : f0(...q));
}

/* ---------- how it looks ---------- */
const ectoAge = c => tick - (c.at0 ?? -99),
  ectoOut = c => 1 - (1 - clamp((ectoAge(c) - 0.08) / 0.9, 0, 1)) ** 3; // it runs out quickly, then creeps
// Row by row, so that it can be made in slices between frames. A wet lump, worked out once from a field of heights: h(x, y) gives the height there, or 0 for nothing. Light comes from
// the upper left, as it does on everything else, and skin(x, y, h, edge) says what color it is before the light falls on it
function* ectoCast(w, h_, hf, skin, gloss) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    D = g.createImageData(w, h_),
    H = new Float32Array(w * h_);
  c.width = w;
  c.height = h_;
  for (let y = 0; y < h_; y++) {
    for (let x = 0; x < w; x++) H[y * w + x] = hf(x, y);
    yield;
  }
  for (let y = 1; y < h_ - 1; y++) {
    yield;
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        h = H[i];
      if (h <= 0) continue;
      const nx = H[i - 1] - H[i + 1],
        ny = H[i - w] - H[i + w],
        n = 1 / Math.sqrt(nx * nx + ny * ny + 1),
        df = Math.max(0, (-0.5 * nx - 0.62 * ny + 0.6) * n),
        sp = Math.max(0, (-0.3 * nx - 0.4 * ny + 0.866) * n) ** 46 * gloss,
        rim = (1 - n) ** 2,
        [r, v, b, a] = skin(x, y, h, n),
        k = 0.3 + 0.85 * df,
        j = i * 4;
      D.data[j] = Math.min(255, r * k + sp * 235 + rim * 40);
      D.data[j + 1] = Math.min(255, v * k + sp * 225 + rim * 24);
      D.data[j + 2] = Math.min(255, b * k + sp * 250 + rim * 70);
      D.data[j + 3] = Math.min(255, 255 * a + sp * 255);
    }
  }
  g.putImageData(D, 0, 0);
  // the same shape in black, laid over it to darken it
  const s = document.createElement('canvas'),
    q = s.getContext('2d');
  s.width = w;
  s.height = h_;
  q.drawImage(c, 0, 0);
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = '#07040f';
  q.fillRect(0, 0, w, h_);
  return [c, s];
}
const ectoNoise = (x, y) =>
    Math.sin(x * 1.3 + Math.sin(y * 1.9 + 1.7) * 1.4) * 0.5 +
    Math.sin(y * 2.1 - x * 0.7 + Math.sin(x * 2.3) * 1.1) * 0.5,
  ECTOIM = {};
function ectoPool(n) {
  // drops of different sizes run together; where the sum is high enough, there is ectoplasm
  const N = 256,
    sd = seeded(77 + n * 31),
    B = [[0, 0, 15]];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + sd() * 0.6,
      d = 10 + sd() * 17;
    B.push([Math.cos(a) * d, Math.sin(a) * d, 6 + sd() * 6]);
  }
  for (let i = 0; i < 11; i++) {
    const a = sd() * 6.283,
      d = 35 + sd() * 20;
    B.push([Math.cos(a) * d, Math.sin(a) * d, 1 + sd() * 2.4]);
  }
  return ectoCast(
    N,
    N,
    (px, py) => {
      const x = (px / N - 0.5) * 120,
        y = (py / N - 0.5) * 120;
      let f = 0;
      for (const [u, v, r] of B) {
        const d = ((x - u) ** 2 + (y - v) ** 2) / (r * r);
        if (d < 9) f += Math.exp(-d * 1.15);
      }
      f -= 0.34;
      // steep at the lip and nearly flat across, with slow folds in it
      return f <= 0 ? 0 : 5.5 * (1 - Math.exp(-f * 5)) + Math.min(1, f * 3) * ectoNoise(x * 0.16, y * 0.16) * 1.5;
    },
    (px, py, h) => {
      const x = (px / N - 0.5) * 120,
        y = (py / N - 0.5) * 120,
        v = Math.abs(ectoNoise(x * 0.1 + 3, y * 0.1 + n)), // darker strings where two folds meet
        m = 0.55 + 0.45 * Math.min(1, v * 2.4),
        t = clamp(h / 5.5, 0, 1);
      return [118 * m + 20, 98 * m + 16, 168 * m + 26, 0.34 + 0.46 * t];
    },
    0.9
  );
}
function ectoOrgan(full) {
  // full: two lobes, a stump of tube and a cord. Empty: the skin of it, lying flat
  const w = 120,
    h_ = 112,
    B = full
      ? [
          [-5, -9, 9.5, 8.6, 9],
          [5.5, -7, 7.6, 7, 7.4],
          [-1, -14.5, 6, 6, 6.4],
          [4.5, -18, 3, 3.6, 3.6],
          [6.8, -21.5, 2.1, 2.3, 2.5],
          [-13, -2.6, 3, 1.9, 2.2],
          [-17, -1.4, 2.6, 1.3, 1.5],
          [13, -2, 2.8, 1.5, 1.8],
          [1, -2.4, 9, 3.2, 4.6]
        ]
      : [
          [-5, -2.4, 7.5, 2.8, 2],
          [4, -2.8, 7, 2.6, 2.2],
          [11, -1.6, 4, 1.5, 1.3],
          [-12, -1.4, 4, 1.4, 1.2],
          [1, -4.6, 3.4, 1.8, 2.1]
        ],
    at = (px, py) => [(px - w / 2) / 2.5, (py - h_ + 12) / 2.5];
  return ectoCast(
    w,
    h_,
    (px, py) => {
      const [x, y] = at(px, py);
      let s = 0;
      for (const [u, v, a, b, z] of B) {
        const d = 1 - ((x - u) / a) ** 2 - ((y - v) / b) ** 2;
        if (d > 0) s += (Math.sqrt(d) * z) ** 3; // a soft meeting of the lumps
      }
      if (!s) return 0;
      const ridge = Math.max(0, 1 - Math.abs(ectoNoise(x * 0.34, y * 0.3 + 2)) * 7); // vessels standing out of it
      return Math.cbrt(s) * 2.3 + ridge * 0.9 + ectoNoise(x * 1.5, y * 1.4) * 0.22;
    },
    (px, py) => {
      const [x, y] = at(px, py),
        ridge = Math.max(0, 1 - Math.abs(ectoNoise(x * 0.34, y * 0.3 + 2)) * 5),
        m = 0.5 + 0.5 * ectoNoise(x * 0.5 + 1, y * 0.55),
        g = full ? Math.exp(-((x - 1.5) ** 2 / 20 + (y + 8.5) ** 2 / 34)) : 0; // the crystal in it, through the skin
      return [
        66 + 26 * m - 30 * ridge + 116 * g,
        38 + 20 * m - 20 * ridge + 92 * g,
        104 + 30 * m - 28 * ridge + 120 * g,
        0.97
      ];
    },
    0.75
  );
}
// all five pictures are made once, a little at a time, long before the first Vacant dies
let ectoMade = 0;
function ectoMake() {
  if (ectoMade) return;
  ectoMade = 1;
  const jobs = [
    ['sac', () => ectoOrgan(true)],
    ['p0', () => ectoPool(0)],
    ['p1', () => ectoPool(1)],
    ['p2', () => ectoPool(2)],
    ['skin', () => ectoOrgan(false)]
  ];
  let now = null;
  const slice = () => {
    const t = performance.now();
    while (performance.now() - t < 2) {
      if (!now) {
        if (!jobs.length) return;
        now = jobs[0][1]();
      }
      const q = now.next();
      if (!q.done) continue;
      ECTOIM[jobs.shift()[0]] = q.value;
      now = null;
    }
    setTimeout(slice, 16);
  };
  setTimeout(slice, 400);
}
startWorld.after(ectoMake);
function ectoDraw(pic, L, x, y, w, h, low) {
  if (!pic) return;
  const [im, dark] = pic;
  const a = X.globalAlpha;
  X.drawImage(im, x, y, w, h);
  X.globalAlpha = a * clamp(1 - Math.max(low, (L[0] + L[1] + L[2]) / 3), 0, 0.8);
  X.drawImage(dark, x, y, w, h);
  X.globalAlpha = a;
}
function ectoPuddle(c) {
  const k = ectoOut(c),
    al = Math.min(1, c.l / 10),
    n = Math.abs(Math.round(c.x + c.y * 3)) % 3,
    s = (ECTO.r / 33) * 120 * (0.2 + 0.8 * k) * (1 + 0.008 * Math.sin(tick * 1.3)) * (c.burst ? 0.82 + 0.18 * al : 1);
  X.save();
  X.translate(c.x, c.y);
  X.rotate(((n * 1.57) | 0) * 0.25);
  X.globalAlpha = al;
  ectoDraw(ECTOIM['p' + n], lit(c.x, c.y), -s / 2, -s / 2, s, s, 0.4);
  // bubbles that come up and go
  X.strokeStyle = '#ddd2f5';
  X.lineWidth = 0.6;
  if (!c.burst || c.l > 12)
    for (let i = 0; i < 4; i++) {
      const q = tick * 0.35 + i * 0.37 + c.x,
        t = q % 1,
        a = Math.floor(q) * 2.4 + i * 1.7,
        d = 15 + 7 * Math.sin(Math.floor(q) + i * 4);
      X.globalAlpha = al * 0.4 * (1 - t) * k;
      X.beginPath();
      X.arc(Math.cos(a) * d, Math.sin(a) * d, 0.5 + t * 1.7, 0, 7);
      X.stroke();
    }
  X.restore();
}
function ectoSac(c, L) {
  const p = iso(c.x, c.y),
    f = clamp(ectoAge(c) / ECTO.flop, 0, 1),
    z = 34 * (1 - f * f),
    land = f < 1 ? 0 : Math.exp(-(ectoAge(c) - ECTO.flop) * 5) * Math.cos((ectoAge(c) - ECTO.flop) * 17),
    b = c.burst ? 0 : Math.max(0, Math.sin(tick * 3.1 + c.x)) ** 5; // one slow beat at a time
  X.save();
  X.translate(p[0], p[1] + 3 - z);
  if (!c.burst) {
    const a = X.globalAlpha;
    X.globalAlpha = a * 0.5;
    X.fillStyle = '#0e061e';
    X.beginPath();
    X.ellipse(0, z - 1, 14, 5.5, 0, 0, 7);
    X.fill();
    X.globalAlpha = a;
  }
  X.scale(1 + 0.22 * land + 0.05 * b, 1 - 0.26 * land + 0.06 * b);
  const n = c.burst ? 'skin' : 'sac';
  ectoDraw(ECTOIM[n], L, -24, -40, 48, 44.8, 0.5);
  X.restore();
  if (!c.burst) shineAt(p[0] + 1, p[1] - 6 - z, 13 + 6 * b, '#8a4cf0', (0.16 + 0.3 * b) * Math.min(1, c.l / 8));
}
{
  const d0 = drawDecals;
  drawDecals = vis => {
    d0(vis);
    X.globalAlpha = 1;
    for (const c of corpses) if (c.ecto && vis(c.x, c.y)) ectoPuddle(c);
  };
  const b0 = drawBag;
  drawBag = (o, L) => (o.ecto ? ectoSac(o, L) : b0(o, L));
  drawLights.after((vis, glows) => {
    for (const c of corpses)
      if (c.ecto && vis(c.x, c.y, 80)) {
        const k = Math.min(1, c.l / 10) * (c.burst ? 0.4 : 1);
        shine(null, c.x, c.y, 74, [150, 105, 255], 0.3 * k);
        if (!c.burst) glows.push([c.x, c.y, 24, [165, 110, 255], 0.2 * k, 9]);
      }
  });
}
