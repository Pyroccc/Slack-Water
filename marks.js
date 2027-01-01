// Slack Water: three markers at the edge of the screen, the portal map, money you can see, and aiming with a controller in stance.

/* ---------- money, wherever you spend it ---------- */
const purse = () => `<p class="purse">${money(G.cash)}<small>your money</small></p>`,
  short = c =>
    G.cash < c ? `<small class="nem">Not enough money. You need ${money(Math.ceil(c - G.cash))} more.</small>` : '',
  payBtn = (a, l, v, c) => btn(a, l, v, '', G.cash < c) + short(c);

/* ---------- white for the job, green for your own marker, a colored ring for a stash ---------- */
const markOf = () => {
  const m = G.marks.find(q => q.id === G.smark);
  if (!m && G.smark != null) G.smark = null;
  return m;
};
function pickMark(id) {
  const m = G.marks.find(q => q.id === id);
  if (!m) return;
  if (G.smark === id) {
    G.smark = null;
    msg = 'Stash marker cleared.';
  } else {
    G.smark = id;
    msg = `${TIER[m.tier].n} stash marked.`;
  }
  foley('dial', 0.6);
}
const baseAt = (p, k) =>
    FK.map(f => [f, hyp(campOf(f).x - p.x, campOf(f).y - p.y)])
      .filter(q => q[1] * k < 24)
      .sort((a, b) => a[1] - b[1])[0]?.[0],
  stashAt = (p, k) =>
    G.marks
      .map(m => [m, hyp(m.x - p.x, m.y - p.y)])
      .filter(q => q[1] * k < 24)
      .sort((a, b) => a[1] - b[1])[0]?.[0];
// the way to a base is its own arrow, so it never costs you the green one or the job
function homeTo(f, l) {
  const c = campOf(f);
  G.home = { x: c.x, y: c.y, b: f, l: l || (f === G.f ? 'Your base' : BN[f]) };
}
function mapPick(p, k) {
  // a tap on the city map, once jobs have had their chance
  const m = stashAt(p, k),
    f = baseAt(p, k);
  if (m && (!f || hyp(m.x - p.x, m.y - p.y) <= hyp(campOf(f).x - p.x, campOf(f).y - p.y))) return pickMark(m.id);
  if (f) {
    if (G.home?.b === f) {
      G.home = null;
      msg = 'Base arrow cleared.';
    } else {
      homeTo(f);
      msg = `${f === G.f ? 'Your base' : BN[f]} is marked, and an arrow in its color shows the way. Tap the base again to clear it.`;
    }
    foley('dial', 0.7);
    return;
  }
  if (G.pin && hyp(G.pin.x - p.x, G.pin.y - p.y) * k < 20) {
    G.pin = null;
    msg = 'Green marker cleared.';
    return;
  }
  G.pin = { x: clamp(p.x, OX + 40, W - 40), y: clamp(p.y, 40, H - 40) };
  msg = '';
  foley('dial', 0.5);
}
function hotName() {
  const c = $('#mapc');
  if (!c?._k) return '';
  const [k] = c._k,
    p = mapAt(c, MX, MY);
  if (view?.t === 'gate') {
    const f = gateAt(MX, MY, c);
    return f ? BN[f] : '';
  }
  const m = stashAt(p, k),
    f = baseAt(p, k);
  return m ? `${TIER[m.tier].n} stash` : f ? BN[f] : '';
}
let HUDR = [],
  hrT = -9;
function hudRects() {
  if (Math.abs(tick - hrT) < 0.4) return HUDR;
  hrT = tick;
  HUDR = [];
  for (const q of [
    '#tl',
    '#tr',
    '#lt',
    '#amm',
    '#strafe',
    '#notes p',
    '#use',
    '#stico',
    '#rt > *',
    '#quick > *',
    '#using'
  ])
    for (const e of document.querySelectorAll(q)) {
      if (e.hidden) continue;
      const b = boxOf(e);
      if (b.width > 3 && b.height > 3 && getComputedStyle(e).visibility !== 'hidden')
        HUDR.push([b.left - 6, b.top - 6, b.right + 6, b.bottom + 6]);
    }
  if (coarse && !padLive) {
    const x = SET.lefty ? vw - 88 : 88,
      y = vh < 560 ? vh - 76 : vh - 150;
    HUDR.push([x - 52, y - 52, x + 52, y + 52]);
  }
  return HUDR;
}
// every arrow remembers where it was drawn and how fast it was going, so it starts and stops softly. At the edge it eases to its place; over a spot in view it is glued to the spot, and only the jump between the two is spread out
const GLS = {},
  ARRIN = 0.35, // seconds to fade in, and out
  arrEase = v => v * v * (3 - 2 * v);
let arrN = 0;
// where a soft spring is after dt: how far off, and how fast
const spring = (d, v, w, dt) => {
  const q = (v + w * d) * dt,
    e = Math.exp(-w * dt);
  return [(d + q) * e, (v - w * q) * e];
};
// while the street is being zoomed the finished picture is stretched. Arrows belong to the screen and not to the street, so they are placed where you see the spot, and drawn so that the stretch brings them to their proper size and place
const seenAt = (x, y, z) => {
    const p = toScreen(x, y, z);
    return [vw / 2 + (p[0] - vw / 2) * zoomSeen, vh / 2 + (p[1] - vh / 2) * zoomSeen];
  },
  paintArrow = o => {
    X.save();
    X.translate(vw / 2, vh / 2);
    X.scale(1 / zoomSeen, 1 / zoomSeen);
    X.translate(-vw / 2, -vh / 2);
    o.paint(o, arrEase(o.v));
    X.restore();
  };
// w is the spot in the world it points to, paint draws it at any strength, so it can still be drawn once nothing asks for it
function glideTo(key, x, y, a, on, w, paint) {
  let o = GLS[key];
  const dt = o ? tick - o.t : 9;
  if (o && (dt > 0.6 || dt < 0)) o = null;
  if (
    o &&
    (hyp(w.x - o.w.x, w.y - o.w.y) > 240 || (!(on && o.on) && hyp(x - o.x, y - o.y) > Math.min(vw, vh) * 0.45))
  ) {
    // it means somewhere else now: the old one fades where it is, and a new one comes up in the new place
    o.hit = 0;
    GLS[key + '~' + ++arrN] = o;
    o = null;
  }
  if (!o) o = GLS[key] = { x, y, a, on, ox: 0, oy: 0, vx: 0, vy: 0, va: 0, v: 0, t: tick };
  else {
    const x0 = o.x,
      y0 = o.y;
    if (on) {
      if (!o.on) {
        o.ox = x0 - x;
        o.oy = y0 - y;
        o.ux = o.vx;
        o.uy = o.vy;
      }
      [o.ox, o.ux] = spring(o.ox, o.ux || 0, 11, dt);
      [o.oy, o.uy] = spring(o.oy, o.uy || 0, 11, dt);
      o.x = x + o.ox;
      o.y = y + o.oy;
      if (dt) {
        o.vx = (o.x - x0) / dt;
        o.vy = (o.y - y0) / dt;
      }
    } else {
      const p = spring(x0 - x, o.vx, 11, dt),
        q = spring(y0 - y, o.vy, 11, dt);
      o.x = x + p[0];
      o.y = y + q[0];
      o.vx = p[1];
      o.vy = q[1];
    }
    const r = spring(Math.atan2(Math.sin(o.a - a), Math.cos(o.a - a)), o.va, 13, dt);
    o.a = a + r[0];
    o.va = r[1];
    o.v = Math.min(1, o.v + dt / ARRIN);
  }
  o.t = tick;
  o.on = on;
  o.hit = o.want = 1;
  o.w = { x: w.x, y: w.y };
  o.paint = paint;
  if (on) {
    const p = seenAt(w.x, w.y, 0);
    o.px = o.x - p[0];
    o.py = o.y - p[1];
  }
  paintArrow(o);
  return o;
}
const arrShown = key => !!GLS[key]?.want && tick - GLS[key].t < 0.6 && tick >= GLS[key].t;
// whatever nobody asked for this time fades out where it was, over its spot if it was over one
function fadeArrows() {
  for (const key in GLS) {
    const o = GLS[key];
    if (o.hit) {
      o.hit = 0;
      continue;
    }
    const dt = tick - o.t;
    o.want = 0;
    o.v -= Math.max(0, dt) / ARRIN;
    if (!running || dt > 0.6 || dt < 0 || o.v <= 0) {
      delete GLS[key];
      continue;
    }
    o.t = tick;
    o.vx = o.vy = o.va = 0;
    if (o.on && !G.in) {
      const p = seenAt(o.w.x, o.w.y, 0);
      o.x = p[0] + o.px;
      o.y = p[1] + o.py;
    }
    paintArrow(o);
  }
}
const homeCol = f => mixHex(FACTIONS[f]?.col || '#d8b27a', '#ffffff', 0.3);
const mixHex = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
// two chevrons, one behind the other: the way to a base
function homeMark(a, c) {
  X.save();
  X.rotate(a);
  X.lineCap = 'round';
  for (const [w, s] of [
    [8, '#0b090a'],
    [4, c]
  ]) {
    X.strokeStyle = s;
    X.lineWidth = w;
    X.beginPath();
    for (const d of [2, 13]) {
      X.moveTo(d - 8, -10);
      X.lineTo(d, 0);
      X.lineTo(d - 8, 10);
    }
    X.stroke();
  }
  X.restore();
}
function drawMarkers() {
  drawDueArrows();
  if (running && !G.in) edgeMarks();
  fadeArrows();
}
function edgeMarks() {
  const L = [],
    add = (p, k, c, l) => {
      const d = hyp(p.x - G.x, p.y - G.y);
      L.push({ x: p.x, y: p.y, k, c, l, d });
    },
    // one that is showing stays a little longer, so it never flickers where it starts
    far = (d, r, key) => d > (arrShown(key) ? r : r * 1.1),
    n = goalPos();
  const due = dueJob();
  if (due) {
    const [x, y] = seenAt(n.x, n.y, 60);
    // the word that the job is done says where to go for a few seconds; this takes over after
    if (tick - DUEAT > DUELONG && (x < 30 || x > vw - 30 || y < 30 || y > vh - 30))
      add(n, 'due', due.t === 'fetch' ? LIMEQ : GOLD, 'Trader');
  } else if (n && far(hyp(n.x - G.x, n.y - G.y), 230, 'arrow#ffffff')) add(n, 'arrow', '#ffffff', '');
  if (G.pin) {
    const d = hyp(G.pin.x - G.x, G.pin.y - G.y);
    if (d < 90) {
      G.pin = null;
      note('You reached your green marker.', 3);
    } else if (far(d, 130, 'arrow#6fe08f')) add(G.pin, 'arrow', '#6fe08f', G.pin.l || '');
  }
  if (G.home && far(hyp(G.home.x - G.x, G.home.y - G.y), 400, 'home' + homeCol(G.home.b)))
    add(G.home, 'home', homeCol(G.home.b), G.home.l);
  const m = markOf();
  if (m && far(hyp(m.x - G.x, m.y - G.y), 130, 'ring' + TIER[m.tier].c)) add(m, 'ring', TIER[m.tier].c, '');
  if (!L.length) return;
  const R_ = hudRects(),
    put = [],
    box = (x, y, w) => {
      const c = clamp(x, w + 2, vw - w - 2),
        u = y > vh - 40;
      return [c - w, y - (u ? 34 : 19), c + w, y + (u ? 19 : 36)];
    },
    over = (p, q) => p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1],
    hit = (x, y, w) => {
      const b = box(x, y, w);
      return R_.some(q => over(b, q)) || put.some(q => over(b, q));
    };
  for (const o of L) {
    // hug the edge, but slide inward past buttons and each other
    const t = (o.l ? o.l + ', ' : '') + Math.round(o.d / 12).toLocaleString('en-US') + ' m';
    X.font = '600 13px Barlow, sans-serif';
    const w = X.measureText(t).width / 2 + 4,
      [sx, sy] = seenAt(o.x, o.y, 40),
      gk = o.k + o.c,
      was = GLS[gk],
      mg = was?.on ? 40 : 56,
      on = sx > mg && sx < vw - mg && sy > mg + 20 && sy < vh - mg;
    let x,
      y,
      a,
      glued = 0;
    if (on && !hit(sx, sy - 30, w)) {
      x = sx;
      y = sy - 30 + (calm ? 0 : Math.sin(tick * 2.6) * 3);
      a = Math.PI / 2;
      glued = 1;
    } else {
      const dx = sx - vw / 2,
        dy = sy - vh / 2,
        D = hyp(dx, dy);
      a = Math.atan2(dy, dx);
      let best = 1e9;
      const at = (b, i) => {
        const cs = Math.cos(b),
          sn = Math.sin(b),
          m =
            Math.min(D, (vw / 2 - 44) / (Math.abs(cs) || 1e-6), (vh / 2 - 44) / (Math.abs(sn) || 1e-6)) *
            (1 - i * 0.035);
        return [vw / 2 + cs * m, vh / 2 + sn * m];
      };
      if (was?.sl && tick - was.t < 0.6) {
        const [j, i] = was.sl,
          [px, py] = at(a + j * 0.11, i);
        if (!hit(px, py, w)) {
          best = Math.max(0, Math.abs(j) * 0.7 + i * 0.3 - 1.1);
          x = px;
          y = py;
          o.sl = was.sl;
        }
      } // stay in the same slot until another is clearly better
      for (let j = 0; j < 31 && best > j * 0.35; j++) {
        const b = a + (j & 1 ? 1 : -1) * Math.ceil(j / 2) * 0.11,
          cs = Math.cos(b),
          sn = Math.sin(b),
          m = Math.min(D, (vw / 2 - 44) / (Math.abs(cs) || 1e-6), (vh / 2 - 44) / (Math.abs(sn) || 1e-6));
        for (let i = 0; i < 16; i++) {
          const f = 1 - i * 0.035,
            c = j * 0.35 + i * 0.3,
            px = vw / 2 + cs * m * f,
            py = vh / 2 + sn * m * f;
          if (c >= best) break;
          if (!hit(px, py, w)) {
            best = c;
            x = px;
            y = py;
            o.sl = [(j & 1 ? 1 : -1) * Math.ceil(j / 2), i];
            break;
          }
        }
      }
      if (best > 1e8) {
        const m = Math.min(D, vh * 0.28);
        x = vw / 2 + Math.cos(a) * m;
        y = vh / 2 + Math.sin(a) * m;
      }
    }
    put.push(box(x, y, w));
    glideTo(gk, x, y, a, glued, o, (q, al) => paintMark(o, q, al, t, w)).sl = o.sl;
  }
}
function paintMark(o, { x, y, a }, al, t, w) {
  X.save();
  X.globalAlpha = al;
  X.translate(x, y);
  X.lineJoin = 'round';
  if (o.k === 'due') {
    X.save();
    X.rotate(a);
    dueMark(o.c, 1.05, al);
    X.restore();
  } else if (o.k === 'home') homeMark(a, o.c);
  else if (o.k === 'arrow') {
    X.save();
    X.rotate(a);
    X.fillStyle = o.c;
    X.strokeStyle = '#0b090a';
    X.lineWidth = 4;
    X.beginPath();
    X.moveTo(16, 0);
    X.lineTo(-10, 12);
    X.lineTo(-4, 0);
    X.lineTo(-10, -12);
    X.closePath();
    X.stroke();
    X.fill();
    X.restore();
  } else {
    X.fillStyle = '#0b090ae0';
    X.strokeStyle = '#0b090a';
    X.lineWidth = 7;
    X.beginPath();
    X.arc(0, 0, 12, 0, 7);
    X.stroke();
    X.fill();
    X.strokeStyle = o.c;
    X.lineWidth = 3.4;
    X.stroke();
    X.fillStyle = o.c;
    X.beginPath();
    X.moveTo(0, -5.5);
    X.lineTo(5, 0);
    X.lineTo(0, 5.5);
    X.lineTo(-5, 0);
    X.closePath();
    X.fill();
    X.save();
    X.rotate(a);
    X.strokeStyle = '#0b090a';
    X.lineWidth = 2;
    X.beginPath();
    X.moveTo(23, 0);
    X.lineTo(15.5, 5.5);
    X.lineTo(15.5, -5.5);
    X.closePath();
    X.stroke();
    X.fill();
    X.restore();
  }
  const tx = clamp(0, w - x, vw - w - x),
    ty = y > vh - 40 ? -20 : 30;
  X.textAlign = 'center';
  X.strokeStyle = '#0b090a';
  X.lineWidth = 3;
  X.strokeText(t, tx, ty);
  X.fillStyle = o.c;
  X.fillText(t, tx, ty);
  X.restore();
}
{
  startWorld.after(() => {
    for (const key in GLS) delete GLS[key];
    if (G.way) {
      if (G.way.mark !== undefined) G.smark = G.way.mark;
      else G.pin = { x: G.way.x, y: G.way.y };
    }
    G.way = null;
    for (const B of [...Object.values(G.boards || {}), ...Object.values(G.extra || {})])
      for (const t of B?.L || []) if (t.t === 'fetch') t.pay = fetchPay(t);
    G.pin ??= null;
    if (G.pin?.b) {
      G.home = G.pin;
      G.pin = null;
    }
    G.home ??= null;
    markOf();
    hrT = -9;
  });
}

/* ---------- the portal master's map ---------- */
const gateList = () => FK.filter(b => b !== view.f && GATE[b]).sort((a, b) => gateM(view.f, a) - gateM(view.f, b));
const gateAt = (x, y, c) => {
  return gateList()
    .map(f => {
      const m = campOf(f),
        q = mapXY(c, m.x, m.y);
      return [f, hyp(q[0] - x, q[1] - y)];
    })
    .filter(q => q[1] < 34)
    .sort((a, b) => a[1] - b[1])[0]?.[0];
};
VIEW.gate = () => {
  const f = view.f,
    o = G.gate?.t > 0 ? G.gate : null,
    b = view.to,
    say = G.turn
      ? 'The Turn is on us. Nobody opens a way until it has passed.'
      : o && o.f === f
        ? `It is already burning, to ${BN[o.to]}, for another ${mmss(o.t)}. Do not make it wait.`
        : 'Pick a base on the map. It stays open five minutes and it only goes one way.';
  let card = `<p class="gsay">"${say}"</p>`;
  if (b) {
    const w = gateShut(b),
      p = gatePrice(f, b),
      shut = w || G.turn || (o && o.f === f);
    card = `<div class="jcard gcard" style="--gc:${FACTIONS[holdOf(b)].col}"><div class="gh">${emblem(holdOf(b), 'emb sm')}<div><b>${BN[b]}</b><small>${FACTIONS[holdOf(b)].name}, ${gateM(f, b).toLocaleString('en-US')} m away</small></div></div>${w ? `<small class="bad">${w}</small>` : `<small>${gateAllied(b) ? 'An ally, so you pay the usual price.' : 'Not an ally, so it costs more.'}${o && o.f !== f ? ` The altar at ${BN[o.f]} is lit now. Paying here puts it out.` : ''}</small>`}${!w && shut ? `<small class="bad">${say}</small>` : ''}${shut ? '' : short(p)}<div class="acts">${w ? '' : btn('gate', `Pay ${money(p)}`, b, '', shut || G.cash < p, 'go')}${btn('gsel', 'Back')}</div></div>`;
  }
  return `<div class="mapw full"><div class="mz"><canvas id="mapc" aria-label="Map of the bases. Tap one to see what the trip costs."></canvas><div class="mtop"><span class="gcash">${money(G.cash)}</span></div>${zoomBtns(0).replace('<div class="zb">', '<div class="zb"><button data-a="close" aria-label="Back to the street">✕</button>')}${card}${padLive ? `<div id="mcur" style="left:${MX}px;top:${MY}px"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="13"/><path d="M24 2v13M24 33v13M2 24h13M33 24h13"/><circle class="d" cx="24" cy="24" r="2.500"/></svg><span></span></div>` : ''}</div></div>`;
};
ACT.gsel = v => {
  view.to = v && view.to !== v ? v : null;
  msg = '';
  foley('dial', 0.6);
};
function gateFit() {
  const c = $('#mapc'),
    w = c?.clientWidth || LW,
    h = c?.clientHeight || LH,
    P = FK.map(campOf).map(p => {
      const q = toM(p.x, p.y);
      return { x: q[0], y: q[1] };
    }),
    x0 = Math.min(...P.map(p => p.x)) - 900,
    x1 = Math.max(...P.map(p => p.x)) + 900,
    y0 = Math.min(...P.map(p => p.y)) - 1300,
    y1 = Math.max(...P.map(p => p.y)) + 900,
    side = w > h ? 336 : 0,
    foot = side ? 0 : 200,
    k = clamp(Math.min((w - side - 60) / (x1 - x0), (h - foot) / (y1 - y0)), kMin(w, h), KMAX);
  MV = { k, x: (x0 + x1) / 2 - (w + side - (side ? 60 : 0)) / k / 2, y: (y0 + y1) / 2 - (h - foot) / k / 2 };
}
function paintGates(c) {
  paintMap(c, { own: G.own, st: myStand(), me: G });
  const g = c.getContext('2d'),
    a = campOf(view.f),
    [ax, ay] = mapXY(c, a.x, a.y);
  g.lineCap = 'round';
  const tag = (t, x, y, col) => {
    g.font = '700 13px Barlow, sans-serif';
    const w = g.measureText(t).width / 2 + 6;
    g.fillStyle = '#0d0a0be8';
    g.strokeStyle = col;
    g.lineWidth = 1.5;
    g.beginPath();
    g.roundRect(x - w, y + 16, w * 2, 19, 4);
    g.fill();
    g.stroke();
    g.fillStyle = col;
    g.textAlign = 'center';
    g.fillText(t, x, y + 30);
  };
  for (const f of gateList()) {
    const m = campOf(f),
      [x, y] = mapXY(c, m.x, m.y),
      w = gateShut(f),
      p = gatePrice(view.f, f),
      on = view.to === f,
      col = w ? '#9a8f84' : G.cash < p ? '#ff9a80' : '#ffd98a';
    if (on) {
      const q = (ax + x) / 2 + (y - ay) * 0.16,
        r = (ay + y) / 2 - (x - ax) * 0.16;
      for (const [c2, l] of [
        ['#0d0a0b', 7],
        [w ? '#9a8f84' : '#ff5a3a', 3]
      ]) {
        g.strokeStyle = c2;
        g.lineWidth = l;
        g.beginPath();
        g.moveTo(ax, ay);
        g.quadraticCurveTo(q, r, x, y);
        g.stroke();
      }
    }
    if (w) {
      g.fillStyle = '#0d0a0b99';
      g.beginPath();
      g.arc(x, y, 15, 0, 7);
      g.fill();
    }
    g.strokeStyle = on ? '#fff' : col;
    g.lineWidth = on ? 4 : 2.5;
    g.beginPath();
    g.arc(x, y, on ? 21 : 18, 0, 7);
    g.stroke();
    tag(w ? 'Closed' : money(p), x, y, col);
  }
  g.fillStyle = '#ff5a3a';
  g.strokeStyle = '#0d0a0b';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(ax, ay, 18, 0, 7);
  g.stroke();
  g.strokeStyle = '#ff5a3a';
  g.stroke();
  tag('You are here', ax, ay, '#ff9a80');
}
{
  const m0 = mapTap;
  mapTap = (c, x, y) => {
    if (view?.t !== 'gate') return m0(c, x, y);
    const f = gateAt(x, y, c);
    if (f) ACT.gsel(f === view.to ? '' : f);
    else view.to = null;
    render();
  };
  const o0 = openPanel;
  openPanel = (v, t) => {
    if (v?.t === 'gate') {
      $('#panel').classList.add('fmap');
      MV = null;
    } else if (view?.t === 'gate') MV = null;
    o0(v, t);
    if (v?.t === 'gate') {
      gateFit();
      const c = campOf(v.f);
      [MX, MY] = mvXY(c);
      render();
    }
  };
  const c0 = closePanel;
  closePanel = () => {
    if (view?.t === 'gate') MV = null;
    c0();
  };
}
function gatePad(hit, c) {
  if (hit.lb || hit.rb) {
    const L = gateList(),
      i = L.indexOf(view.to),
      f = L[i < 0 ? 0 : (i + (hit.rb ? 1 : -1) + L.length) % L.length];
    view.to = f;
    const m = campOf(f);
    [MX, MY] = mvXY(m);
    render();
    return true;
  }
  if (hit.a) {
    const f = gateAt(MX, MY, c),
      go = $('.gcard .go:not(:disabled)');
    if (f && f === view.to && go) go.click();
    else if (f && f === view.to) buzz(30);
    else mapTap(c, MX, MY);
    return true;
  }
  if (hit.b) {
    if (view.to) {
      view.to = null;
      render();
    } else closePanel();
    return true;
  }
  if (hit.menu || hit.view) closePanel();
  return true;
}
BARS.gate = [
  ['A', 'Choose, then pay'],
  ['LB RB', 'Next base'],
  ['LT RT', 'Zoom'],
  ['B', 'Back']
];

/* ---------- an artifact you have taken is gone ---------- */
{
  stepWorld.after(dt => {
    if (corpses.some(c => c.art && !c.inv.length)) corpses = corpses.filter(c => !c.art || c.inv.length);
  });
}

/* ---------- controller stance: hold the left stick for a line of fire, let go for the crosshair, right stick moves it, or picks cover while the line is on ---------- */
const CRG = { x: 0, y: 0, a: 0, t: 0, ok: 0 };
let CSEL = null,
  cselT = 0,
  aimKeep = null,
  aimRest = 0,
  aimBack = null;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
let PA = { lx: 0, ly: 0, lm: 0, rx: 0, ry: 0, rm: 0 },
  rsPick = 0,
  rsBusy = 0;
let LAZ = { on: 0, a: 0, to: 0, r: 0, top: 0, foe: null, v: 0 },
  isFoe = e => e.hp > 0 && !e.fix && !e.crew && !e.hid && (!e.man || hostile(e.f) || e.mad > 0);
function padAim(lx, ly, lm, rx, ry, rm) {
  PA = { lx, ly, lm, rx, ry, rm };
} // only notes the sticks; the aim itself moves with the game's own clock, so it stays even
function polar(a, r) {
  cross = { x: G.x + Math.cos(a) * r, y: G.y + Math.sin(a) * r };
}
function threatAt(x, y) {
  // whoever is the most pressing: someone after you first, then the nearest one you could notice; a crowd pulls the aim toward its middle
  let b = null,
    bs = 1e9;
  const L = [];
  for (const e of ents) {
    if (!isFoe(e)) continue;
    const d = hyp(e.x - x, e.y - y),
      on = e.tgt === P0;
    if (d > (on ? 1100 : senseR())) continue;
    const see = los(x, y, e.x, e.y);
    if (!on && !see) continue;
    const s = d * (on ? 0.6 : 1) * (see ? 1 : 1.5);
    L.push([e, 1 / (s + 60)]);
    if (s < bs) {
      bs = s;
      b = { e, see };
    }
  }
  if (!b) return null;
  if (b.see) return { x: b.e.x, y: b.e.y, e: b.e };
  let u = 0,
    v = 0,
    w = 0;
  for (const [e, k] of L) {
    u += e.x * k;
    v += e.y * k;
    w += k;
  }
  return { x: u / w, y: v / w };
}
function aimHome(c) {
  // where to look from this cover: the threat, else what you were watching, else straight out over the top
  const t = threatAt(c.x, c.y);
  if (t) return t;
  const out = Math.atan2(c.cy - c.y, c.cx - c.x),
    k = aimKeep;
  if (k && !k.e && hyp(k.x - c.x, k.y - c.y) > 80 && Math.abs(wrapA(Math.atan2(k.y - c.y, k.x - c.x) - out)) < 1.2)
    return { x: k.x, y: k.y };
  return { x: c.x + Math.cos(out) * 190, y: c.y + Math.sin(out) * 190 };
}
const stickA = (x, y) => {
  const [u, v] = unvec(x, y);
  return Math.atan2(v, u);
};
const edgeRay = a => {
  const far = (u, p, L) => (u > 1e-6 ? (L + 60 - p) / u : u < -1e-6 ? (-60 - p) / u : 1e9);
  return G.in ? 1e9 : Math.min(far(Math.cos(a), G.x, W), far(Math.sin(a), G.y, H));
};
function laserHit(a) {
  // the same line a bullet takes, and the same things stop it
  const ux = Math.cos(a),
    uy = Math.sin(a);
  const w_ = gun();
  let R_ = Math.min(
      crossMax(),
      edgeRay(a),
      w_ ? 20 + GUNS[w_.k].range * (1 + w_.up.opt * 0.12 + (w_.up.rng || 0)) * 1.85 * (AM[w_.am]?.rg || 1) : 1e9
    ),
    foe = null;
  const past = (o, rad) => {
    const x = o.x - G.x,
      y = o.y - G.y,
      t = x * ux + y * uy,
      off = Math.abs(x * uy - y * ux);
    return t > 14 && off < rad ? Math.max(20, t - Math.sqrt(rad * rad - off * off)) : 1e9;
  };
  for (const e of ents)
    if (e.hp > 0 && !e.crew && !e.hid) {
      const t = past(e, e.r + 3);
      if (t < R_) {
        R_ = t;
        foe = e;
      }
    }
  for (const c of closeBy().c)
    if (!G.broken[c.id] && hyp(c.x - G.x, c.y - G.y) > 44) {
      const t = past(c, 17);
      if (t < R_) {
        R_ = t;
        foe = null;
      }
    } // not the crate you are tucked behind
  for (let t = 20; t < R_; t += 3)
    if (blockedAt(G.x + ux * t, G.y + uy * t)) {
      while (t > 20 && blockedAt(G.x + ux * (t - 1), G.y + uy * (t - 1))) t--;
      return { r: t, foe: null };
    }
  return { r: R_, foe };
}
function laserEnd() {
  // let go: the crosshair takes over where the line broke, or just inside the screen
  LAZ.on = 0;
  let r = Math.max(46, LAZ.r);
  const m = 64,
    inside = q => {
      const [x, y] = toScreen(G.x + Math.cos(LAZ.a) * q, G.y + Math.sin(LAZ.a) * q);
      return x > m && x < vw - m && y > m && y < vh - m;
    };
  if (!inside(r)) {
    let lo = 46,
      hi = r;
    for (let i = 0; i < 14; i++) {
      const q = (lo + hi) / 2;
      inside(q) ? (lo = q) : (hi = q);
    }
    r = lo;
  }
  polar(LAZ.a, r);
  cselT = 0.12;
}
function rsCover(rx, ry) {
  // the right stick points at the cover you want; the best spot that way lights up
  const m = hyp(rx, ry) || 1;
  DIRS.rs = [rx / m, ry / m];
  const L = dirSpots('rs').slice(0, 5);
  for (const c of L) {
    const W_ = wayTo(c.x, c.y, 260);
    if (W_ && wayLen(W_) <= REACH * 1.25) return { ...c, ok: 1 };
  }
  return L[0] ? { ...L[0], ok: 0 } : null;
}
Object.defineProperty(DIRS, 'rs', { value: [1, 0], writable: true, enumerable: false });
function aimStep(dt) {
  const { lx, ly, lm, rx, ry, rm } = PA,
    run = !!snapTo && !!(aimBack || dash);
  let dx = cross.x - G.x,
    dy = cross.y - G.y,
    r = Math.max(46, hyp(dx, dy)),
    at = Math.atan2(dy, dx);
  if (!rm) rsBusy = 0;
  if (rsPick > 0 && !(rm > 0.3 && LAZ.on)) {
    rsPick -= dt;
    if (rsPick <= 0) CSEL = null;
  }
  if (aimBack) {
    if ((lm > 0.3 || rm) && !run) aimBack = null;
    else {
      // turn smoothly, round you rather than through you
      if (!run && !aimBack.done) {
        aimBack.done = 1;
        Object.assign(aimBack, { e: null }, aimHome(aimBack.c));
      }
      const T = aimBack.e?.hp > 0 ? aimBack.e : aimBack,
        held = run && lm > 0.3,
        to = held ? stickA(lx, ly) : Math.atan2(T.y - G.y, T.x - G.x),
        R1 = held ? 190 : Math.max(60, hyp(T.x - G.x, T.y - G.y)),
        k = 1 - Math.exp(-dt * 6.5),
        left = wrapA(to - at);
      polar(at + clamp(left * k, -3.6 * dt, 3.6 * dt), r + (R1 - r) * k);
      LAZ.on = 0;
      CSEL = null;
      rsPick = 0;
      if (!run && Math.abs(left) < 0.03 && Math.abs(R1 - r) < 8) {
        if (aimBack.e?.hp > 0) cross.e = aimBack.e;
        aimKeep = { x: T.x, y: T.y, e: cross.e || null };
        aimBack = null;
      }
      return;
    }
  }
  if (run) {
    LAZ.on = 0;
    CSEL = null;
    rsPick = 0;
    return;
  }
  if (LAZ.on ? lm > 0.15 : lm > 0.32) {
    // left stick held: face that way and show the line of fire
    if (!LAZ.on) {
      LAZ.on = 1;
      LAZ.a = at;
      LAZ.top = 0;
      LAZ.foe = null;
      if (rm) rsBusy = 1;
      CSEL = null;
      rsPick = 0;
      foley('cloth', 0.3);
    }
    LAZ.top = Math.max(lm, LAZ.top - dt * 0.8);
    if (lm > LAZ.top * 0.72) LAZ.to = stickA(lx, ly); // a stick springing back does not drag the aim with it
    const left = wrapA(LAZ.to - LAZ.a),
      soft = LAZ.foe && isFoe(LAZ.foe) && Math.abs(left) < 0.3 ? 9 : 28,
      step = clamp(left * (1 - Math.exp(-dt * soft)), -19 * dt, 19 * dt);
    LAZ.a = wrapA(LAZ.a + step);
    LAZ.v = Math.abs(step) / (dt || 0.016);
    const h = laserHit(LAZ.a);
    LAZ.r = h.r;
    LAZ.foe = h.foe;
    polar(LAZ.a, Math.max(46, h.r));
    G.ang = LAZ.a;
    aimKeep = { x: cross.x, y: cross.y, e: h.foe && isFoe(h.foe) ? h.foe : null };
    if (rm > 0.3 && !rsBusy) {
      if ((cselT -= dt) <= 0 || rsPick <= 0) {
        cselT = 0.09;
        const was = CSEL;
        CSEL = rsCover(rx, ry);
        if (CSEL && (!was || hyp(was.x - CSEL.x, was.y - CSEL.y) > 14)) {
          foley('cloth', 0.25);
          buzz(26);
        }
      }
      rsPick = 1;
    } else if (rsPick <= 0 && (cselT -= dt) <= 0) {
      cselT = 0.09;
      CSEL = coverLine();
    }
    return;
  }
  if (LAZ.on) {
    laserEnd();
    if (rm) rsBusy = 1;
    return;
  }
  if (rm && !rsBusy) {
    const slow = ents.some(e => isFoe(e) && hyp(e.x - cross.x, e.y - cross.y) < 46),
      v = (90 + 640 * rm ** 1.8) * (slow ? 0.42 : 1),
      [a, b] = unvec(rx / rm, ry / rm);
    cross = { x: cross.x + a * K * v * dt, y: cross.y + b * K * v * dt };
    rsPick = 0;
  }
  if (rsPick <= 0 && (cselT -= dt) <= 0) {
    cselT = 0.07;
    CSEL = coverUnder();
  }
  aimRest = rm ? 0 : aimRest + dt;
  if (!CSEL && (inp.fire || aimRest > 0.22 || cross.e)) aimKeep = { x: cross.x, y: cross.y, e: cross.e || foeAt() };
}
{
  const m0 = crossMove;
  crossMove = (x, y, dt) => {
    if (!padLive || x || y) return m0(x, y, dt);
    if (cross) aimStep(dt);
  };
  stanceTick.before(dt => {
    if (padLive && stance && (LAZ.on ? LAZ.v > 0.35 : (PA.rm && !rsBusy) || aimBack)) steady = 0;
    if (!stance || !padLive) {
      CSEL = aimKeep = aimBack = null;
      LAZ.on = 0;
      rsPick = 0;
    }
  });
}
function drawLaser() {
  // thin and faint, fading with distance, with a small dot where it breaks
  const c = Math.cos(LAZ.a),
    s = Math.sin(LAZ.a),
    [x0, y0] = toScreen(G.x + c * 24, G.y + s * 24),
    [x1, y1] = toScreen(G.x + c * LAZ.r, G.y + s * LAZ.r),
    hot = LAZ.foe && isFoe(LAZ.foe);
  if (LAZ.r < 26) return;
  X.save();
  X.lineCap = 'round';
  X.globalCompositeOperation = 'lighter';
  const g = X.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, 'rgba(255,70,46,.62)');
  g.addColorStop(0.5, 'rgba(255,60,40,.4)');
  g.addColorStop(1, 'rgba(255,60,40,.26)');
  for (const [w, a] of [
    [5, 0.22],
    [1.5, 1]
  ]) {
    X.globalAlpha = a;
    X.lineWidth = w;
    X.strokeStyle = g;
    X.beginPath();
    X.moveTo(x0, y0);
    X.lineTo(x1, y1);
    X.stroke();
  }
  X.fillStyle = LAZ.foe && !hot ? '#8fe39f' : '#ff4a30';
  X.globalAlpha = 0.28;
  X.beginPath();
  X.arc(x1, y1, hot ? 10 : 6, 0, 7);
  X.fill();
  X.globalAlpha = 0.95;
  X.beginPath();
  X.arc(x1, y1, hot ? 3.6 : 2.4, 0, 7);
  X.fill();
  X.restore();
}
const foeAt = () =>
  ents.find(
    e =>
      e.hp > 0 &&
      !e.fix &&
      !e.crew &&
      !e.hid &&
      (!e.man || hostile(e.f) || e.mad > 0) &&
      hyp(e.x - cross.x, e.y - cross.y) < 34
  ) || null;
function coverLine() {
  // the nearest cover the laser crosses that you can run to, past whatever you are already behind
  const ux = Math.cos(LAZ.a),
    uy = Math.sin(LAZ.a),
    far = Math.min(LAZ.r + 10, REACH * 1.25),
    L = [];
  for (const s of LOWS) {
    if (
      s.t === 'tree' ||
      s.pr === 'nil' ||
      s.x > G.x + far + 12 ||
      s.y > G.y + far + 12 ||
      s.x + s.w < G.x - far - 12 ||
      s.y + s.h < G.y - far - 12
    )
      continue;
    if (hyp(G.x - clamp(G.x, s.x, s.x + s.w), G.y - clamp(G.y, s.y, s.y + s.h)) < 27) continue;
    for (let t = 24; t <= far; t += 6) {
      const x = G.x + ux * t,
        y = G.y + uy * t;
      if (hyp(x - clamp(x, s.x, s.x + s.w), y - clamp(y, s.y, s.y + s.h)) < 9) {
        L.push([t, s]);
        break;
      }
    }
  }
  for (const [, s] of L.sort((a, b) => a[0] - b[0]).slice(0, 3)) {
    const c = coverUnder(s);
    if (c?.ok) return c;
  }
  return null;
}
function coverUnder(S0 = null) {
  const line = S0 && { x: G.x + Math.cos(LAZ.a) * 420, y: G.y + Math.sin(LAZ.a) * 420 }; // the piece of cover the crosshair is on, or close to, and the side of it to stand on
  if (!S0) {
    if (foeAt()) return null;
    let bd = 34;
    for (const s of LOWS) {
      if (s.t === 'tree' || s.pr === 'nil') continue;
      const d = hyp(cross.x - clamp(cross.x, s.x, s.x + s.w), cross.y - clamp(cross.y, s.y, s.y + s.h));
      if (d < bd) {
        bd = d;
        S0 = s;
      }
    }
  }
  if (!S0) return null;
  const T =
      (line && LAZ.foe && isFoe(LAZ.foe) ? LAZ.foe : null) ||
      threatAt(G.x, G.y) ||
      line ||
      (aimKeep?.e?.hp > 0 ? aimKeep.e : aimKeep),
    cx = S0.x + S0.w / 2,
    cy = S0.y + S0.h / 2,
    L = [];
  for (const [x, y] of [
    [cx, S0.y - 15],
    [cx, S0.y + S0.h + 15],
    [S0.x - 15, cy],
    [S0.x + S0.w + 15, cy]
  ]) {
    if (!openAt(x, y, 11.5) || nearSnags().some(n => live(n) && hyp(n.x - x, n.y - y) < SNAGS[n.k].r + 14)) continue;
    const here_ = hyp(x - G.x, y - G.y);
    if (here_ < 16) continue;
    const safe = !T || hyp(T.x - x, T.y - y) < 60 || coverOf(x, y, T.x, T.y, true) > 0;
    L.push({
      x,
      y,
      cx,
      cy,
      e: line ? here_ + (safe ? 0 : 90) : hyp(cross.x - x, cross.y - y) + here_ * 0.15 + (safe ? 0 : 70)
    });
  }
  L.sort((a, b) => a.e - b.e);
  for (const c of L) {
    const W_ = hyp(c.x - G.x, c.y - G.y) < REACH * 1.25 ? wayTo(c.x, c.y, 260) : null;
    if (W_ && wayLen(W_) <= REACH * 1.25) return { ...c, ok: 1 };
  }
  return L[0] ? { ...L[0], ok: 0 } : null;
}
function aimGo() {
  if (snapTo || !CSEL) return false;
  if (!CSEL.ok) {
    buzz(30);
    note('Too far to run in one go.', 2);
    return true;
  }
  const c = CSEL;
  CSEL = null;
  goCover(c);
  aimBack = { c, e: null, ...aimHome(c) };
  return true;
}
{
  const u = $('#use');
  let was = 0;
  stepWorld.after(dt => {
    const on = !!(padLive && stance && CSEL?.ok && !snapTo);
    if (on !== !!was) {
      was = on;
      u.classList.toggle('cova', on);
    }
  });
}
{
  drawCross.before(() => {
    if (LAZ.on && stance && running) drawLaser();
  });
  drawCross.after(() => {
    const nw = performance.now() / 1000,
      dt_ = Math.min(0.05, nw - CRG.t),
      ez = 1 - Math.exp(-dt_ * 11),
      on_ = CSEL && padLive && stance && running;
    CRG.t = nw;
    if (on_) {
      if (CRG.a < 0.05) {
        CRG.x = CSEL.x;
        CRG.y = CSEL.y;
      }
      CRG.x += (CSEL.x - CRG.x) * ez;
      CRG.y += (CSEL.y - CRG.y) * ez;
      CRG.ok = CSEL.ok;
    }
    CRG.a += ((on_ ? 1 : 0) - CRG.a) * ez;
    if (CRG.a < 0.03 || !stance) {
      CRG.a = on_ ? CRG.a : 0;
      return;
    }
    const c = CRG,
      [x, y] = toScreen(c.x, c.y, 0),
      [ux, uy] = toScreen(G.x, G.y, 0),
      b = Math.sin(tick * 2.2) * 2,
      col = c.ok ? '#8df0a8' : '#a39a8d';
    X.save();
    X.globalAlpha = CRG.a;
    X.lineCap = 'round';
    if (c.ok) {
      X.setLineDash([8, 9]);
      X.strokeStyle = '#17100ecc';
      X.lineWidth = 6;
      X.beginPath();
      X.moveTo(ux, uy);
      X.lineTo(x, y);
      X.stroke();
      X.strokeStyle = col;
      X.lineWidth = 2.6;
      X.stroke();
      X.setLineDash([]);
    }
    X.globalAlpha = CRG.a * (c.ok ? 1 : 0.7);
    X.strokeStyle = '#17100ecc';
    X.lineWidth = 6;
    X.beginPath();
    X.ellipse(x, y, 22, 11, 0, 0, 7);
    X.stroke();
    X.strokeStyle = col;
    X.lineWidth = 3;
    X.stroke();
    X.font = '700 13px Barlow, sans-serif';
    X.textAlign = 'center';
    if (c.ok) {
      X.fillStyle = '#3f8f4a';
      X.strokeStyle = '#17100e';
      X.beginPath();
      X.arc(x, y - 44 + b, 14, 0, 7);
      X.fill();
      X.stroke();
      X.fillStyle = '#fff';
      X.font = '700 17px Barlow, sans-serif';
      X.fillText('A', x, y - 38 + b);
    } else {
      X.strokeStyle = '#17100e';
      X.strokeText('Too far', x, y - 18);
      X.fillStyle = '#c9c0b4';
      X.fillText('Too far', x, y - 18);
    }
    X.restore();
  });
}
// at the edge of the map the aim gets shorter and never bends: sliding along the border turned you off your target
{
  const c0 = crossLimit;
  crossLimit = () => {
    if (!padLive || G.in) return c0();
    const dx = cross.x - G.x,
      dy = cross.y - G.y,
      d = hyp(dx, dy) || 1,
      a = Math.atan2(dy, dx),
      r = clamp(d, 45, Math.max(45, Math.min(crossMax(), edgeRay(a))));
    if (Math.abs(r - d) > 0.01) {
      cross.x = G.x + (dx / d) * r;
      cross.y = G.y + (dy / d) * r;
    }
  };
}
