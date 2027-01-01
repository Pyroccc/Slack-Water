// Slack Water: long-range stance aiming, threat glow and sound ripples at the screen edge, timed item use, backpacks on the body.
const PACKS = {
  satchel: {
    name: 'Mail satchel',
    g: 1,
    carry: 11,
    rows: 2,
    kg: 0.6,
    val: 260,
    d: "Canvas, one strap, somebody else's name."
  },
  ruck: {
    name: 'Canvas rucksack',
    g: 2,
    carry: 18,
    rows: 4,
    kg: 1.3,
    val: 1300,
    d: 'Two straps, side pockets and a bedroll.'
  },
  frame: {
    name: 'Frame pack',
    g: 3,
    carry: 26,
    rows: 6,
    kg: 2.4,
    val: 4600,
    d: 'Ash frame and hip belt. Made for lock crews.'
  },
  hauler: {
    name: 'Tidewright hauler',
    g: 4,
    carry: 37,
    rows: 9,
    kg: 3.6,
    val: 13500,
    d: 'Sealed drums on a sprung frame. It feels lighter than it is.'
  }
};
const newPack = k => ({ k, pack: 1, id: uid++ }),
  BASEROWS = 5,
  packRows = () => BASEROWS + (G?.back ? PACKS[G.back.k].rows : 0) + (G?.suit?.up?.rows || 0);
HATS.brass = {
  name: 'Breacher gas mask',
  g: 4,
  armor: 60,
  env: 30,
  kg: 5.5,
  val: 8800,
  d: 'A hard face, amber glass and one fat filter. You hear yourself breathe, and very little else.'
};
HATLOOK.brass = { gear: 'breach', gc: '#8d9080', face: '' };
MATK.brass = 'rubber';
SIZE.brass = [2, 2];
ART.brass = () =>
  pa('M12 62C10 66 70 66 68 62L64 54H16Z', BR_) +
  ci(40, 34, 25, BR_) +
  ci(40, 35, 13, '#5e4a26') +
  ci(40, 35, 10, GL) +
  ln('M30 35h20M40 25v20', '#5e4a26', 2.5) +
  ci(14, 34, 5.5, '#5e4a26') +
  ci(14, 34, 3.5, GL) +
  ci(66, 34, 5.5, '#5e4a26') +
  ci(66, 34, 3.5, GL) +
  ln('M24 18C30 12 38 11 44 12', '#ffffff66', 3) +
  [22, 34, 46, 58].map(x => ci(x, 60, 1.7, '#3a2c14')).join('');
Object.assign(SIZE, { satchel: [2, 2], ruck: [2, 3], frame: [3, 3], hauler: [3, 3] });
Object.assign(MATK, { satchel: 'leather', ruck: 'cloth', frame: 'wood', hauler: 'metal' });
ART.satchel = () =>
  ln('M14 30C18 4 62 4 66 30', '#5d4128', 5) +
  pa('M10 28H70V68Q70 72 66 72H14Q10 72 10 68Z', '#7a6a4c') +
  pa('M10 28H70V48C60 57 20 57 10 48Z', '#93815e') +
  pa('M35 46h10v13H35z', BR_) +
  ln('M14 32h52', '#c8b58c', 1);
ART.ruck = () =>
  pa('M14 12h52v14H14z', '#8b7a58') +
  ln('M24 12v14M56 12v14', '#3a2c1c', 4) +
  pa('M12 28Q40 18 68 28V104Q68 112 60 112H20Q12 112 12 104Z', '#5b6146') +
  pa('M12 28Q40 18 68 28V52Q40 62 12 52Z', '#6f7657') +
  pa('M20 72h40v30H20z', '#4b513a') +
  ln('M27 30v44M53 30v44', '#3a2c1c', 5) +
  pa('M24 60h6v7h-6zM50 60h6v7h-6z', BR_) +
  pa('M4 66h9v32H4zM67 66h9v32h-9z', '#4b513a');
ART.frame = () =>
  ln('M28 6V114M92 6V114M28 16h64M28 104h64', '#8a5a38', 7) +
  pa('M34 24h52q6 0 6 6v48q0 6-6 6H34q-6 0-6-6V30q0-6 6-6z', '#5d5a4e') +
  pa('M28 30q32-12 64 0v16q-32 12-64 0z', '#75715f') +
  pa('M30 88h60v13H30z', '#8b7a58') +
  ln('M44 22v64M76 22v64', '#2f241a', 5) +
  ln('M96 30l12 20v34', '#a59a88', 3) +
  ci(108, 88, 6, BR_);
ART.hauler = () =>
  ln('M20 8V112M100 8V112M20 14h80M20 108h80', '#6b6470', 6) +
  pa('M28 18h64v42H28z', '#4a3d5c') +
  pa('M28 66h64v38H28z', '#3c3150') +
  pa('M28 18h64v8H28zM28 66h64v8H28z', '#6a5785') +
  ci(60, 43, 11, BR_) +
  ci(60, 43, 8, '#16101e') +
  ln('M60 43l5-6', '#b985ea', 2) +
  ln('M40 60v8M80 60v8', BR_, 5) +
  ln('M104 12V-2', '#a59a88', 3) +
  pa('M100 40h14v24h-14z', '#7fb0a4');

function packBody(k, Q, H, hu, L) {
  // each pack has its own shape on your back
  if (k === 'satchel') {
    seg(Q(6, -5, H + 17), Q(6, 6, H + 3), 2, '#5d4128', L, 5);
    seg(Q(-6, -5, H + 17), Q(-6, 6, H + 3), 2, '#5d4128', L, -3);
    quad([Q(6, 9, H + 4), Q(-6, 9, H + 4), Q(-6, 10, H - 8), Q(6, 10, H - 8)], '#7a6a4c', L, 1, 5);
    quad([Q(6, 9.5, H + 4), Q(-6, 9.5, H + 4), Q(-4, 10.5, H - 2), Q(4, 10.5, H - 2)], '#93815e', L, 1, 5.5);
    return;
  }
  for (const r of [-4, 4]) seg(Q(6.5, r, H + 17), Q(5, r * 1.3, H + 4), 2.2, '#33291f', L, 5);
  if (k === 'ruck') {
    seg(Q(-7.6 + hu * 0.15, 0, H + 2), Q(-7.4 + hu * 0.92, 0, H + 14), 13, '#5b6146', L, -3);
    seg(Q(-12.4 + hu * 0.15, -3, H + 3), Q(-12.4 + hu * 0.15, 3, H + 3), 6.5, '#4b513a', L, -5);
    seg(Q(-8.4 + hu * 0.92, -5.6, H + 16.6), Q(-8.4 + hu * 0.92, 5.6, H + 16.6), 5.6, '#6b5d43', L, -2.5);
    return;
  }
  const c = k === 'frame' ? ['#5d5a4e', '#8a5a38', '#8b7a58'] : ['#4a3d5c', '#8d8596', '#6a5785'];
  for (const r of [-9, 9]) seg(Q(-6.6 + hu * 0.1, r, H - 4), Q(-6 + hu * 0.95, r, H + 31), 2.4, c[1], L, -2);
  seg(Q(-6 + hu * 0.95, -9, H + 31), Q(-6 + hu * 0.95, 9, H + 31), 2.4, c[1], L, -2);
  for (const r of [-3.5, 3.5]) {
    seg(Q(-13, r, H + 1), Q(-11 + hu * 0.5, r, H + 24), 11.5, c[0], L, -4);
  }
  seg(Q(-18, -5, H + 8), Q(-18, 5, H + 8), 6.5, c[2], L, -7);
  seg(Q(-13, -9, H - 4), Q(-13, 9, H - 4), 6, c[2], L, -4);
  if (k === 'hauler') {
    for (const r of [-6, 6]) ball(Q(-19, r, H + 21), 3.2, '#c9a35a', L, -6);
    ball(
      Q(-20, 0, H + 21),
      3,
      '#b985ea',
      L.map(v => Math.max(v, 0.8)),
      -6
    );
    seg(Q(-8, 8, H + 32), Q(-10, 9, H + 52), 1, '#a59a88', L, -3);
    ball(Q(-10, 9, H + 52), 1.5, '#b985ea', [1, 1, 1], -2);
  } else {
    ball(
      Q(-10, 11, H + 6),
      2.6,
      '#e0b15a',
      L.map(v => Math.max(v, 0.8)),
      -1
    );
  }
}

/* ---------- stance: the stick moves the cross hair ---------- */
let steady = 0;
const reachOf = g => (g ? GUNS[g.k].range * (1 + g.up.opt * 0.12 + (g.up.rng || 0)) * 1.75 : 420),
  crossMax = () => Math.min(1250, reachOf(gun()));
function crossMove(mx, my, dt) {
  const q = hyp(mx, my);
  if (!cross || q < 0.05) {
    if (cross && !cross.e && steady > 0.2) {
      let b = null,
        bd = 58;
      for (const e of ents)
        if (!e.fix && e.hp > 0 && (!e.man || hostile(e.f) || e.mad > 0)) {
          const d = hyp(e.x - cross.x, e.y - cross.y);
          if (d < bd && los(G.x, G.y, e.x, e.y)) {
            bd = d;
            b = e;
          }
        }
      if (b) cross.e = b;
    }
    return;
  }
  let v = 90 + 640 * q ** 1.8;
  for (const e of ents)
    if (e.hp > 0 && !e.fix && hyp(e.x - cross.x, e.y - cross.y) < 46) {
      v *= 0.42;
      break;
    } // eases off over a target
  if (cross.e && q > 0.25) cross = { x: cross.x, y: cross.y };
  const [a, b] = unvec(mx / q, my / q);
  cross.x += a * K * v * dt;
  cross.y += b * K * v * dt;
}
function crossLimit() {
  const m = crossMax(),
    d = hyp(cross.x - G.x, cross.y - G.y);
  if (d > m) {
    cross.x = G.x + ((cross.x - G.x) / d) * m;
    cross.y = G.y + ((cross.y - G.y) / d) * m;
  }
  if (d < 45) {
    const a = d > 1 ? Math.atan2(cross.y - G.y, cross.x - G.x) : G.ang;
    cross.x = G.x + Math.cos(a) * 45;
    cross.y = G.y + Math.sin(a) * 45;
  }
  if (!G.in) {
    cross.x = clamp(cross.x, 0, W);
    cross.y = clamp(cross.y, 0, H);
  }
}

/* ---------- what you cannot see: heat and sound at the edge ---------- */
let waves = [];
const CALL = {
  lark: ['#8fbf9c', 5, 9],
  wader: ['#9fb4c4', 6, 11],
  toll: ['#d8b45e', 6, 9],
  fitter: ['#d9cbb6', 7, 12],
  mule: ['#b58a74', 6, 10],
  gullet: ['#8fb07a', 6, 10],
  spindle: ['#b8b4ac', 5, 9],
  stoker: ['#e08a4a', 6, 10]
};
const wave = (x, y, c, p) => {
  if (hyp(x - G.x, y - G.y) > shotR() * 1.2) return;
  const o = waves.find(w => w.l > w.T * 0.75 && hyp(w.x - x, w.y - y) < 160 && w.c === c);
  if (o) {
    o.l = o.T;
    return;
  }
  waves.push({ x, y, c, p, l: 1.5, T: 1.5 });
  if (waves.length > 9) waves.shift();
};
function beastCall(e, dt) {
  e.call = (e.call ?? R(1, 6)) - dt;
  if (e.call > 0) return;
  const [c, a, b] = CALL[e.k];
  e.call = e.tgt ? R(a, b) * 0.45 : R(a, b);
  const d = hyp(e.x - G.x, e.y - G.y);
  if (d > hearR()) return;
  wave(e.x, e.y, c, 0.8);
  const v = clamp(1 - d / (hearR() + 50), 0.06, 1) * 0.8;
  if (!AC || AC.state !== 'running' || !G.vol) return;
  const t = AC.currentTime;
  try {
    if (e.k === 'lark') for (let i = 0; i < 3; i++) layerT(t + i * 0.09, R(420, 560), 0.1, 0.13 * v, 'sawtooth', 260);
    if (e.k === 'wader') {
      layerT(t, 760, 0.5, 0.1 * v, 'sawtooth', 380);
      layerN(t, 1500, 0.45, 0.16 * v, 'bandpass', 4);
    }
    if (e.k === 'toll') strike(t, 208, 1.8, 0.16 * v, [1, 2, 2.95, 4.1]);
    if (e.k === 'fitter') for (let i = 0; i < 6; i++) layerN(t + i * 0.07, 2600, 0.03, 0.2 * v, 'bandpass', 6);
    if (e.k === 'gullet') {
      layerT(t, 150, 0.5, 0.2 * v, 'sawtooth', 62);
      layerN(t + 0.1, 380, 0.4, 0.2 * v, 'lowpass');
    }
    if (e.k === 'spindle')
      for (let i = 0; i < 9; i++) layerT(t + i * 0.045, R(1500, 2300), 0.03, 0.07 * v, 'square', 1100);
    if (e.k === 'stoker') {
      layerN(t, 260, 1.1, 0.3 * v, 'lowpass');
      layerN(t + 0.5, 3200, 0.7, 0.1 * v, 'highpass');
      layerT(t, 62, 0.8, 0.2 * v, 'sawtooth', 48);
    }
    if (e.k === 'mule') {
      layerT(t, 170, 0.5, 0.2 * v, 'sawtooth', 300);
      layerT(t + 0.5, 260, 0.7, 0.18 * v, 'sawtooth', 90);
      layerN(t, 500, 1, 0.14 * v, 'lowpass');
    }
  } catch (e_) {
    oops(e_, 'sense');
  }
}
function edgePoint(x, y, pad = 0) {
  // where a line from the middle of the screen to that spot leaves the screen
  const [sx, sy] = toScreen(x, y, 24),
    off = sx < 0 || sx > vw || sy < 0 || sy > vh,
    dx = sx - vw / 2,
    dy = sy - vh / 2,
    k = Math.min((vw / 2 - pad) / (Math.abs(dx) || 1e-6), (vh / 2 - pad) / (Math.abs(dy) || 1e-6));
  return { off, x: vw / 2 + dx * k, y: vh / 2 + dy * k, a: Math.atan2(dy, dx) };
}
function drawEdges() {
  if (!running) return;
  X.save();
  X.globalCompositeOperation = 'lighter';
  if (stance)
    for (const e of ents) {
      if (e.fix || e.hp <= 0 || e.crew || (e.man && !hostile(e.f) && !(e.mad > 0))) continue;
      const d = hyp(e.x - G.x, e.y - G.y);
      if (d > senseR()) continue;
      const p = edgePoint(e.x, e.y);
      if (!p.off) continue;
      const k = 1 - d / (senseR() * 1.08),
        r = 40 + 50 * k,
        al = (0.08 + 0.2 * k) * (calm ? 1 : 0.8 + 0.2 * Math.sin(tick * 4 + e.id)),
        g = X.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(255,74,32,${al})`);
      g.addColorStop(0.35, `rgba(214,34,16,${al * 0.55})`);
      g.addColorStop(1, 'rgba(140,10,6,0)');
      X.fillStyle = g;
      X.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    }
  X.globalCompositeOperation = 'source-over';
  X.lineCap = 'round';
  for (const w of waves) {
    const p = edgePoint(w.x, w.y);
    if (!p.off) continue;
    const t = 1 - w.l / w.T,
      near = clamp(1 - hyp(w.x - G.x, w.y - G.y) / 1800, 0.25, 1);
    for (let i = 0; i < 4; i++) {
      const q = t * 1.35 - i * 0.15;
      if (q <= 0 || q > 1) continue;
      const r = 12 + q * 74 * w.p;
      X.globalAlpha = (1 - q) * 0.62 * near;
      X.strokeStyle = w.c;
      X.lineWidth = 2.6 - q * 1.5;
      X.beginPath();
      for (let a = -1.15; a <= 1.16; a += 0.1) {
        const j = r + Math.sin(a * 13 + tick * 14 + i) * 2.2 * (1 - q),
          X0 = p.x + Math.cos(p.a + 3.1416 + a) * j,
          Y0 = p.y + Math.sin(p.a + 3.1416 + a) * j;
        a <= -1.15 ? X.moveTo(X0, Y0) : X.lineTo(X0, Y0);
      }
      X.stroke();
    }
  }
  X.globalAlpha = 1;
  if (stance) {
    const p = edgePoint(G.x, G.y, 26);
    if (p.off) {
      X.translate(p.x, p.y);
      X.rotate(p.a);
      X.fillStyle = '#efe6d6';
      X.strokeStyle = '#0b090a';
      X.lineWidth = 3;
      X.beginPath();
      X.moveTo(13, 0);
      X.lineTo(-7, 9);
      X.lineTo(-3, 0);
      X.lineTo(-7, -9);
      X.closePath();
      X.stroke();
      X.fill();
      X.rotate(-p.a);
      X.font = '600 13px Barlow, sans-serif';
      X.textAlign = 'center';
      const [a, b] = [clamp(-Math.cos(p.a) * 30, -30, 30), -Math.sin(p.a) * 24 + 4];
      X.strokeText('You', a, b);
      X.fillText('You', a, b);
    }
  }
  X.restore();
}

/* ---------- using things takes time ---------- */
const USET = {
    bandage: 2.2,
    kit: 3.4,
    trauma: 5.4,
    aspirin: 1.4,
    antib: 1.4,
    herb: 1.8,
    dband: 2.4,
    flush: 2,
    bread: 2.6,
    stew: 3.2,
    water: 2,
    coffee: 2.2,
    meat: 2.8,
    roast: 3
  },
  VERB = {
    bandage: 'Bandaging',
    kit: 'Patching up',
    trauma: 'Treating wounds',
    aspirin: 'Taking ibuprofen',
    herb: 'Pressing herbs on',
    dband: 'Dressing the wound',
    antib: 'Taking antibiotics',
    flush: 'Flushing silt',
    bread: 'Eating',
    stew: 'Eating',
    water: 'Drinking',
    coffee: 'Drinking',
    meat: 'Eating',
    roast: 'Eating'
  };
let using = null;
const UE = () => $('#using');
function canUse(k) {
  const d = ITEMS[k];
  if (d.patch || d.patchAll)
    return G.bleed > 0.1 || Object.keys(LIMB).some(q => LIMB[q][1] - G.limb[q].hp - G.limb[q].tr >= 1);
  return true;
}
function startUse(k) {
  if (!G || !k) return;
  if (using) return stopUse('Stopped.');
  if (!count(k)) return note('Out of ' + ITEMS[k].name.toLowerCase() + '.');
  if (!canUse(k)) return note(whyNot(k));
  using = { k, t: 0, T: USET[k] || 2, n: 0 };
  const u = UE();
  u.className = '';
  u.hidden = false;
  $('#uart').innerHTML = art({ k, n: 1 });
  $('#uname').textContent = VERB[k] || 'Using';
  eat(k);
  buzz(10);
}
function stopUse(m) {
  using = null;
  UE().hidden = true;
  if (m) note(m);
}
function useTick(dt) {
  if (!using) return;
  if (inp.fire) return stopUse('Stopped to shoot.');
  using.t += dt;
  const f = clamp(using.t / using.T, 0, 1);
  $('#uring').style.strokeDashoffset = 283 * (1 - f);
  $('#uleft').textContent = Math.max(0, using.T - using.t).toFixed(1);
  const n = Math.floor(using.t / 0.85);
  if (n > using.n && f < 0.9) {
    using.n = n;
    eat(using.k);
  }
  if (f >= 1) {
    const k = using.k;
    using = null;
    msg = '';
    if (useMed(ITEMS[k], k)) take(k);
    stats();
    foley('drift', 0.35);
    buzz(30);
    note(ITEMS[k].name + ' used.');
    UE().className = 'done';
    setTimeout(() => {
      if (!using) UE().hidden = true;
    }, 340);
  }
}
