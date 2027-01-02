// Slack Water: the stance button and its compass, walking round cover instead of into it, breaking things with bullets, and volume.

/* ---------- two soldiers, one scale: the button shows what you will switch to ---------- */
const SOLD = b =>
    `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${b}</g></svg>`,
  RIFLE = (x, y) =>
    `<g stroke="var(--sbg,#100e0e)" stroke-width="7"><path d="M${x} ${y}h27"/></g><path d="M${x - 1} ${y + 2.6}l5-2" stroke-width="5.4"/><path d="M${x + 4} ${y}h16" stroke-width="4.6" stroke-linecap="butt"/><path d="M${x + 20} ${y - 0.4}h10" stroke-width="2.2" stroke-linecap="butt"/><path d="M${x + 11} ${y + 1}l1.6 7" stroke-width="3.8" stroke-linecap="butt"/><path d="M${x + 8} ${y - 3.6}h7" stroke-width="2.6" stroke-linecap="butt"/>`;
const STICO = {
  up: SOLD(
    `<path d="M24.500 35l-3.600 11.500-3 11" stroke-width="6.400"/><path d="M17.600 59.200h4.600" stroke-width="4.400"/><path d="M26 35l5 11 .6 11.500" stroke-width="6.800"/><path d="M31.600 59.200h5" stroke-width="4.400"/><path d="M26 32.500L27.500 20" stroke-width="11.500"/><path d="M18.600 21.500l-.6 8" stroke-width="5.500"/>${RIFLE(29, 18.6)}<path d="M28.500 20.500l5.500 6 5.800-5.300M41 22.500l5.500-2.600" stroke-width="4.400"/><path d="M30.400 11.500v3" stroke-width="7"/><path d="M23.799999999999997 11.2c-.3-5.400 2.800-9 7-9s6.900 3.200 7 7.200l2 1.400v1.400H23.799999999999997z" fill="currentColor" stroke-width="1"/><path d="M25.4 13.4l-1 4" stroke-width="2.6"/>`
  ),
  down: SOLD(
    `<path d="M23.500 46.500l1 9.500-12.500 2.500" stroke-width="6.600"/><path d="M11.600 58.600l-2 .6" stroke-width="4.600"/><path d="M24.500 45.500l12.500 1.500-1.500 10.500" stroke-width="6.800"/><path d="M35.600 59.200h5.200" stroke-width="4.400"/><path d="M23.800 44L28 32" stroke-width="11.500"/><path d="M18.600 31.500l-2.200 8" stroke-width="5.500"/>${RIFLE(30, 29.4)}<path d="M29.500 31.500l5.600 6.400 5.600-5.600M42 33.500l5.400-2.800" stroke-width="4.400"/><path d="M32 22.500v3" stroke-width="7"/><path d="M25.4 22.2c-.3-5.400 2.800-9 7-9s6.900 3.200 7 7.200l2 1.400v1.400H25.4z" fill="currentColor" stroke-width="1"/><path d="M27 24.4l-1 4" stroke-width="2.6"/>`
  )
};
const stanceIcon = hookable(function stanceIcon() {
  const b = $('#stance');
  b.innerHTML = STICO[stance ? 'up' : 'down'];
  b.setAttribute('aria-label', stance ? 'Stand up' : 'Drop into shooting stance');
});

/* ---------- finding a way round ---------- */
const openAt = (x, y, r) => {
  if (!Number.isFinite(x + y)) return false; // nowhere is never open, and looking for it would never end
  for (let i = Math.floor((x - r) / GC); i <= Math.floor((x + r) / GC); i++)
    for (let j = Math.floor((y - r) / GC); j <= Math.floor((y + r) / GC); j++)
      for (const s of grid.get(gk(i, j)) || []) {
        const px = clamp(x, s.x, s.x + s.w),
          py = clamp(y, s.y, s.y + s.h);
        if (hyp(x - px, y - py) < r) return false;
      }
  return true;
};
const openLine = (a, b) => {
  const d = hyp(b.x - a.x, b.y - a.y),
    n = Math.ceil(d / 6);
  for (let i = 1; i < n; i++) if (!openAt(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, 10.5)) return false;
  return true;
};
function wayTo(tx, ty, most = 420) {
  // a short search over the ground nearby: returns corner points, or null
  const A = { x: G.x, y: G.y },
    B = { x: tx, y: ty };
  if (openLine(A, B)) return [B];
  const T = 10,
    N = 71,
    H_ = 35,
    O = [],
    cost = new Float32Array(N * N).fill(1e9),
    from = new Int32Array(N * N).fill(-1),
    id = (a, b) => (b + H_) * N + a + H_,
    h = (a, b) => hyp(A.x + a * T - tx, A.y + b * T - ty),
    s0 = id(0, 0);
  cost[s0] = 0;
  O.push([h(0, 0), 0, 0]);
  let end = -1;
  for (let guard = 0; O.length && guard < 3200; guard++) {
    let m = 0;
    for (let i = 1; i < O.length; i++) if (O[i][0] < O[m][0]) m = i;
    const [, a, b] = O[m];
    O[m] = O.at(-1);
    O.pop();
    const c = cost[id(a, b)];
    if (h(a, b) < 13) {
      end = id(a, b);
      break;
    }
    if (c > most) continue;
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        if (!i && !j) continue;
        const u = a + i,
          v = b + j;
        if (Math.abs(u) > H_ || Math.abs(v) > H_) continue;
        const k = id(u, v),
          n = c + (i && j ? 14.2 : 10);
        if (n >= cost[k] || n + h(u, v) > most + 15 || !openAt(A.x + u * T, A.y + v * T, 11.2)) continue;
        cost[k] = n;
        from[k] = id(a, b);
        O.push([n + h(u, v), u, v]);
      }
  }
  if (end < 0) return null;
  const P = [B];
  for (let k = end; k !== s0 && k >= 0; k = from[k])
    P.unshift({ x: A.x + ((k % N) - H_) * T, y: A.y + (Math.floor(k / N) - H_) * T });
  const R_ = [];
  let at = A,
    i = 0;
  while (i < P.length) {
    let j = P.length - 1;
    while (j > i && !openLine(at, P[j])) j--;
    R_.push(P[j]);
    at = P[j];
    i = j + 1;
  }
  return R_;
}
const wayLen = W_ => {
  let d = 0,
    a = G;
  for (const p of W_) {
    d += hyp(p.x - a.x, p.y - a.y);
    a = p;
  }
  return d;
};
function slideTo(x, y, n = 2) {
  const W_ = wayTo(x, y);
  if (!W_) return false;
  const L = W_.map((p, i) => {
    const a = i ? W_[i - 1] : G;
    return { x: p.x, y: p.y, v: 235, l: hyp(p.x - a.x, p.y - a.y) / 235 + 0.45 };
  });
  snapTo = L.shift();
  snapTo.next = L;
  snapTo.to = { x, y, n };
  return true;
}
goCover = c => {
  if (!c) return;
  if (!slideTo(c.x, c.y)) return note('No way through to there.');
  COVS = [];
  covSel = -1;
  steady = 0;
  foley('cloth', 1);
  buzz(18);
};
{
  const s0 = setStance;
  setStance = on => {
    const was = stance;
    s0(on);
    if (stance && !was && snapTo) {
      const c = snapTo;
      snapTo = null;
      slideTo(c.x, c.y);
    }
    stanceIcon();
    if (stance) {
      dirT = 0;
      if (TOUCH && !padLive && !G.compT) {
        G.compT = 1;
        hint('Hold the crosshair on an arrow, or tap the ring, to move between cover.', 5);
      }
    }
  };
}

/* ---------- the compass ---------- */
const DIRS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
let dirT = 0;
function dirSpots(d) {
  const [ux, uy] = DIRS[d],
    o = iso(G.x, G.y),
    T = cross || target,
    L = [];
  for (const s of LOWS) {
    if (s.t === 'tree' || s.pr === 'nil') continue;
    const cx = s.x + s.w / 2,
      cy = s.y + s.h / 2;
    if (Math.abs(cx - G.x) > 330 || Math.abs(cy - G.y) > 330) continue;
    for (const [x, y] of [
      [cx, s.y - 15],
      [cx, s.y + s.h + 15],
      [s.x - 15, cy],
      [s.x + s.w + 15, cy]
    ]) {
      const q = hyp(x - G.x, y - G.y);
      if (q < 24 || q > 310) continue;
      const p = iso(x, y),
        a = p[0] - o[0],
        b = p[1] - o[1],
        m = hyp(a, b) || 1,
        c = (a * ux + b * uy) / m;
      if (c < 0.66 || !openAt(x, y, 11.5) || (shutAt(x, y) !== shutAt(G.x, G.y) && !G.in)) continue;
      if (nearSnags().some(n => live(n) && hyp(n.x - x, n.y - y) < SNAGS[n.k].r + 14)) continue;
      const safe = !T || coverOf(x, y, T.x, T.y, true) > 0;
      const mark = COVS.some(m => hyp(m.x - x, m.y - y) < 1); // a marked spot wins over the other sides
      L.push({ x, y, q, cx, cy, e: q + (1 - c) * 190 + (safe ? 0 : 75) - (mark ? 60 : 0) });
    }
  }
  return L.sort((a, b) => a.e - b.e);
}
function goDir(d) {
  if (!stance || !running) return;
  for (const c of dirSpots(d).slice(0, 5)) {
    const W_ = wayTo(c.x, c.y);
    if (!W_ || wayLen(W_) > c.q * 2.4 + 90) continue;
    goCover(c);
    dirT = 0;
    return true;
  }
  const [ux, uy] = DIRS[d],
    [a, b] = unvec(ux, uy),
    m = hyp(a, b);
  for (const s of [48, 34, 22]) {
    const p = { x: G.x + (a / m) * s, y: G.y + (b / m) * s };
    if (openAt(p.x, p.y, 11) && openLine(G, p)) {
      snapTo = { ...p, v: 150, l: s / 150 + 0.3 };
      steady = 0;
      foley('cloth', 0.6);
      buzz(10);
      dirT = 0;
      return true;
    }
  }
  buzz(30);
  foley('cloth', 0.2);
  return false;
}
{
  const pt = (r, a) => {
    const q = (a * Math.PI) / 180;
    return (Math.cos(q) * r).toFixed(1) + ' ' + (Math.sin(q) * r).toFixed(1);
  };
  $('#comp').innerHTML = `<svg viewBox="-72 -72 144 144">${Object.keys(DIRS)
    .map(d => {
      const a = { right: 0, down: 90, left: 180, up: 270 }[d];
      return `<g data-dir="${d}" role="button" aria-label="Move ${d} to cover"><path class="hz" d="M${pt(28, a - 44)}L${pt(72, a - 44)}A72 72 0 0 1 ${pt(72, a + 44)}L${pt(28, a + 44)}A28 28 0 0 0 ${pt(28, a - 44)}Z"/><path class="cr" d="M${pt(64, a - 38)}A64 64 0 0 1 ${pt(64, a + 38)}Q${pt(31, a)} ${pt(64, a - 38)}Z"/><path class="ch" d="M${pt(49, a - 8)}L${pt(56.5, a)}L${pt(49, a + 8)}"/></g>`;
    })
    .join('')}</svg>`;
}
$('#comp').addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-dir]');
  if (!g) return;
  e.preventDefault();
  e.stopPropagation();
  audioOn();
  g.classList.add('hit');
  setTimeout(() => g.classList.remove('hit'), 160);
  goDir(g.dataset.dir);
});
{
  stepWorld.after(dt => {
    if (!stance || !TOUCH || padLive) return;
    dirT -= dt;
    if (dirT > 0) return;
    dirT = 0.35;
    for (const g of $('#comp').querySelectorAll('[data-dir]'))
      g.classList.toggle('lit', !snapTo && dirSpots(g.dataset.dir).length > 0);
  });
}
stanceIcon();

/* ---------- bullets break crates, bins and boxes ---------- */
function crateShot(b) {
  if (b.owner !== P0 || (G.in && !CRATES.length)) return false;
  const aim = stance && cross ? !cross.e : !target;
  if (!aim) return false;
  for (const c of closeBy().c) {
    if (G.broken[c.id] || Math.abs(c.x - b.x) > 17 || Math.abs(c.y - b.y) > 17) continue;
    if (stance && cross && hyp(cross.x - c.x, cross.y - c.y) > 46) continue;
    puff(b.x, b.y, '#c9a36a', 4);
    hitCrate(c, clamp(b.dmg / 16, 0.7, 4));
    return true;
  }
  return false;
}

/* ---------- volume ---------- */
const VOLS = { fx: ['Effects', 1], amb: ['Rain and weather', 0.7], mus: ['Music', 1] },
  volOf = k => SET['v_' + k] ?? VOLS[k][1];
let BUS = null,
  menuUp = false,
  musLow = null; // all music passes through this after its volume slider, so a menu can lower it without touching the setting
const MENULOW = 0.7; // how loud music stays behind a menu, next to 1 while you play
function busOn() {
  if (!AC || BUS) return BUS;
  BUS = {};
  for (const k in VOLS) {
    const g = (BUS[k] = AC.createGain());
    g.gain.value = volOf(k) ** 1.6;
    g.connect(AC.destination);
  }
  musLow = AC.createGain();
  musLow.gain.value = menuUp ? MENULOW : 1;
  BUS.mus.disconnect();
  BUS.mus.connect(musLow);
  musLow.connect(AC.destination);
  return BUS;
}
eventBus.on('audio:event', d => {
  if (d?.name !== 'ui:menu_open') return;
  menuUp = d.open;
  musLow?.gain.setTargetAtTime(menuUp ? MENULOW : 1, AC.currentTime, 0.25);
});
const busTo = k => busOn()[k];
const setVol = (k, v) => {
  setS('v_' + k, v);
  if (BUS) BUS[k].gain.setTargetAtTime(v ** 1.6, AC.currentTime, 0.03);
};
{
  const d0 = drawGear;
  drawGear = () => {
    d0();
    const e = document.createElement('div');
    e.className = 'vols';
    e.innerHTML = `<h3>Volume</h3>${Object.keys(VOLS)
      .map(
        k =>
          `<label><span>${VOLS[k][0]}</span><input type="range" min="0" max="100" step="5" value="${Math.round(volOf(k) * 100)}" data-vol="${k}"><b>${Math.round(volOf(k) * 100)}</b></label>`
      )
      .join('')}`;
    $('#gbox .g3').before(e);
  };
  $('#gearm').addEventListener('input', e => {
    const k = e.target.dataset?.vol;
    if (!k) return;
    audioOn();
    setVol(k, e.target.value / 100);
    e.target.nextElementSibling.textContent = e.target.value;
    if (k === 'fx') foley('dial', 0.8);
  });
}
