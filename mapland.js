// Slack Water: the map under your hand. The land is painted in small pieces and kept as pictures, so zooming and sliding only ever
// stretch what is already there, and the names and marks are drawn over it on every frame.
//   small, whole   the entire map, quickly and then properly: there is always something to show, however fast you pull back
//   now, was       what was last in view, at full sharpness, and the one before it while the two change places
//   job, back      the next "now" and the "whole", while they are being painted
const MLAND = {
    sig: '',
    small: null,
    whole: null,
    now: null,
    was: null,
    job: null,
    back: null,
    shown: '',
    last: 0,
    raf: 0
  },
  LTILE = 512, // pixels to a piece
  LREST = 130, // a hand that has been still this long has stopped
  LFADE = 170,
  LBUDGET = 4; // milliseconds of painting in one frame, or one piece if a piece takes longer
let landPiece = null;
const mlandOn = () => (MLAND.shown && document.getElementById(MLAND.shown)) || null,
  landSig = (own, st, d) =>
    [d, blocks.map(b => own[b.c + ',' + b.r] || '').join(), FK.map(st).join(), BLD.length, solids.length].join('|');
function landDrop() {
  MLAND.small = MLAND.whole = MLAND.now = MLAND.was = MLAND.job = MLAND.back = landPiece = null;
}
function landSheet(o, c = document.createElement('canvas')) {
  // w, h and m in the picture's own pixels; m of them on every side are spare, and thin out to nothing
  c.width = o.w;
  c.height = o.h;
  const at = [];
  for (let y = 0; y < o.h; y += LTILE) for (let x = 0; x < o.w; x += LTILE) at.push([x, y]);
  return { m: 0, t: 0, ...o, c, at };
}
function landWhole(n) {
  const e = 220, // past the ruled edge of the paper
    k = (n * LTILE) / (RW + e * 2);
  return landSheet({ k, d: 1, x: -H * MS - e, y: -e, w: n * LTILE, h: n * LTILE });
}
function landView({ w, h, d, k, x0, y0 }, c) {
  const m = Math.round(48 * d);
  return landSheet(
    {
      k,
      d,
      x: x0 - m / d / k,
      y: y0 - m / d / k,
      w: Math.ceil(w * d) + m * 2,
      h: Math.ceil(h * d) + m * 2,
      m,
      of: [x0, y0, w, h]
    },
    c
  );
}
const landIs = (L, { w, h, d, k, x0, y0 }) =>
  L?.of && L.k === k && L.d === d && [x0, y0, w, h].every((v, i) => v === L.of[i]);
function landPaint(L) {
  // one more piece. True once it is whole
  const [x, y] = L.at.shift(),
    n = LTILE / L.d;
  landPiece ??= document.createElement('canvas');
  landPiece.width = landPiece.height = LTILE;
  const g = landPiece.getContext('2d'),
    { own, st } = MLAND;
  g.fillStyle = '#161314';
  g.fillRect(0, 0, LTILE, LTILE);
  paintLand(g, mapFrame(n, n, L.d, L.k, L.x + x / L.d / L.k, L.y + y / L.d / L.k), L.k, own, st);
  const o = L.c.getContext('2d');
  o.drawImage(landPiece, x, y);
  if (L.at.length) return false;
  if (L.m) {
    o.globalCompositeOperation = 'destination-out';
    for (const [x0, y0, x1, y1] of [
      [0, 0, L.m, 0],
      [L.w, 0, L.w - L.m, 0],
      [0, 0, 0, L.m],
      [0, L.h, 0, L.h - L.m]
    ]) {
      const q = o.createLinearGradient(x0, y0, x1, y1);
      q.addColorStop(0, '#000');
      q.addColorStop(1, '#0000');
      o.fillStyle = q;
      o.fillRect(0, 0, L.w, L.h);
    }
    o.globalCompositeOperation = 'source-over';
  }
  return true;
}
function landShow(c, g, P) {
  const { d, k, x0, y0, F, own, st } = P,
    w = c.width,
    h = c.height;
  F.flat(g);
  g.fillStyle = '#161314';
  g.fillRect(0, 0, P.w, P.h);
  if (!c.id) return paintLand(g, F, k, own, st); // a map that is only looked at once
  MLAND.own = own;
  MLAND.st = st;
  MLAND.P = P;
  if (!c._soft) {
    const s = landSig(own, st, d);
    if (s !== MLAND.sig) landDrop();
    MLAND.sig = s;
  }
  if (!MLAND.small) for (MLAND.small = landWhole(1); !landPaint(MLAND.small););
  if (!landIs(MLAND.now, P)) {
    if (c._soft || MLAND.shown === c.id) landRest();
    else {
      // just opened: all of it at once
      const L = landView(P);
      while (!landPaint(L));
      MLAND.now = L;
      MLAND.was = MLAND.job = null;
    }
  }
  MLAND.shown = c.id;
  if (!MLAND.whole) landRest();
  const now = performance.now(),
    draw = (L, a = 1) => {
      const s = (k * d) / (L.k * L.d),
        x = (L.x - x0) * k * d,
        y = (L.y - y0) * k * d;
      if (x > w || y > h || x + L.w * s < 0 || y + L.h * s < 0) return;
      g.globalAlpha = a;
      if (Math.abs(s - 1) < 1e-5) g.drawImage(L.c, Math.round(x), Math.round(y));
      else g.drawImage(L.c, x, y, L.w * s, L.h * s);
    },
    fills = L => {
      const s = (k * d) / (L.k * L.d),
        x = (L.x - x0) * k * d + L.m * s,
        y = (L.y - y0) * k * d + L.m * s;
      return x < 1 && y < 1 && x + (L.w - L.m * 2) * s > w - 1 && y + (L.h - L.m * 2) * s > h - 1;
    },
    { whole, small, was, now: top } = MLAND,
    a = top ? clamp((now - top.t) / LFADE, 0, 1) : 0;
  if (!(top && a === 1 && fills(top))) {
    F.turned(g);
    inkSheet(g, F, k);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'medium';
    draw(whole || small);
    if (was) draw(was);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (top) draw(top, a);
  g.globalAlpha = 1;
}
/* ---------- getting it sharp again, a little in each frame ---------- */
function landRest() {
  MLAND.last = performance.now();
  MLAND.raf ||= requestAnimationFrame(landWork);
}
function landWork() {
  MLAND.raf = 0;
  const c = mlandOn(),
    t0 = performance.now(),
    still = t0 - MLAND.last > LREST;
  if (!c?.clientWidth || !c._paint) {
    MLAND.job = null;
    return;
  }
  // what you are looking at comes before the rest of the map
  if (still && !landIs(MLAND.now, MLAND.P)) {
    if (!landIs(MLAND.job, MLAND.P)) MLAND.job = landView(MLAND.P, MLAND.was?.c || MLAND.job?.c);
    MLAND.was = null;
  } else if (still) MLAND.job = null;
  if (!MLAND.whole) MLAND.back ||= landWhole(Math.min(c.width, c.height) < 1000 ? 3 : 4);
  const L = (still && MLAND.job) || MLAND.back;
  const fading = MLAND.now && t0 - MLAND.now.t < LFADE + 40;
  if (L) {
    let done = false;
    while (!done && performance.now() - t0 < LBUDGET) done = landPaint(L);
    if (done) {
      if (L.of) {
        MLAND.job = null;
        MLAND.was = MLAND.now;
        MLAND.now = L;
        L.t = calm ? 0 : performance.now();
      } else {
        MLAND.whole = L;
        MLAND.back = null;
      }
      if (!fading) mapSoft(c);
    }
  }
  if (fading) mapSoft(c);
  if (
    MLAND.job ||
    fading ||
    !MLAND.whole ||
    !landIs(MLAND.now, MLAND.P) ||
    performance.now() - MLAND.now.t < LFADE + 40
  )
    MLAND.raf ||= requestAnimationFrame(landWork);
}
// paint from the pictures there are. Anything that moves the map calls mapMove, and it comes up sharp once it rests
function mapSoft(c) {
  c._soft = 1;
  try {
    c._paint();
  } finally {
    c._soft = 0;
  }
}
function mapMove(c) {
  MLAND.last = performance.now();
  mapSoft(c);
  if (netOn()) coopPins();
}
{
  const c0 = closePanel;
  closePanel = () => {
    MLAND.shown = '';
    MLAND.was = MLAND.job = MLAND.back = null;
    c0();
  };
}

/* ---------- what it sounds like ---------- */
// One breath when the map starts to move, and another for every good stretch it goes on, never closer together than ZGAP
const ZGAP = 0.17,
  ZSAY = { way: 0, gone: 0, at: -9, n: 0, seen: -9 };
function zoomSay(from, to, lo) {
  const d = Math.log(to / from),
    now = performance.now() / 1000,
    Z = ZSAY,
    way = Math.sign(d);
  if (!way) return;
  if (way !== Z.way || now - Z.seen > 0.25) Object.assign(Z, { way, gone: 0, n: 0 });
  Z.seen = now;
  Z.gone += Math.abs(d);
  if (Z.gone < (Z.n ? 0.5 : 0.025) || now - Z.at < ZGAP) return;
  Z.gone = 0;
  Z.at = now;
  eventBus.emit('audio:event', {
    name: way > 0 ? 'ui:map_zoom_in' : 'ui:map_zoom_out',
    level: clamp(Math.log(to / lo) / Math.log(KMAX / lo), 0, 1),
    step: Z.n++
  });
}
