// Slack Water: the crosshair as a way to move, on a phone. Hold it over an arrow and you run to that piece of cover.
const HOVT = 0.36; // seconds the crosshair has to rest there
let hovC_ = null,
  hovT_ = 0,
  hovShut = '', // the one you just used or failed to reach: move off it first
  hovBack = null,
  hovWatch = null; // what you were aiming at before you went looking for cover
const crossCov = () => {
  if (!cross || cross.e || inp.fire) return null;
  const [x, y] = toScreen(cross.x, cross.y);
  return covAt(x, y);
};
stanceTick.after(dt => {
  if (!TOUCH || padLive || lastPt === 'mouse' || !stance || !cross) {
    hovC_ = hovBack = hovWatch = null;
    hovT_ = 0;
    hovShut = '';
    return;
  }
  if (hovBack) {
    // once you are moving, the aim swings round to what matters from there, unless you take it back
    hovBack.t -= dt;
    const T = hovBack.e?.hp > 0 ? hovBack.e : hovBack,
      k = 1 - Math.exp(-dt * 7);
    if (CP !== null || (!snapTo && hyp(inp.mx, inp.my) > 0.3)) hovBack = null;
    else {
      const x = cross.x + (T.x - cross.x) * k,
        y = cross.y + (T.y - cross.y) * k;
      cross = { x, y };
      if (!snapTo && (hovBack.t <= 0 || hyp(T.x - x, T.y - y) < 14)) {
        if (hovBack.e?.hp > 0) cross.e = hovBack.e;
        hovBack = null;
      }
    }
  }
  if (snapTo) {
    hovC_ = null;
    hovT_ = 0;
    return;
  }
  const c = crossCov(),
    k = c ? covKey(c) : '';
  if (!c) {
    hovC_ = null;
    hovT_ = 0;
    hovShut = '';
    if (cross.e || foeAt()) hovWatch = cross.e || foeAt();
    return;
  }
  if (k === hovShut || foeAt()) return;
  if (!hovC_ || covKey(hovC_) !== k) {
    hovC_ = c;
    hovT_ = 0;
    buzz(8);
  }
  if ((hovT_ += dt) < HOVT) return;
  hovShut = k;
  hovC_ = null;
  hovT_ = 0;
  goCover(c);
  if (snapTo) {
    const s = c.s,
      home = aimHome({ x: c.x, y: c.y, cx: s.x + s.w / 2, cy: s.y + s.h / 2 });
    hovBack = { t: 1.4, x: home.x, y: home.y, e: home.e || (hovWatch?.hp > 0 ? hovWatch : null) };
  }
});
drawCross.before(() => {
  // a ring that fills while you hold it there
  if (!hovC_ || !(hovT_ > 0) || !stance) return;
  const [x, y] = covTop(hovC_),
    f = clamp(hovT_ / HOVT, 0, 1);
  X.save();
  X.lineCap = 'round';
  for (const [c, w] of [
    ['#120c0aaa', 6],
    ['#96f6ac', 3]
  ]) {
    X.strokeStyle = c;
    X.lineWidth = w;
    X.beginPath();
    X.arc(x, y - 4, 27, -1.5708, -1.5708 + 6.2832 * f);
    X.stroke();
  }
  X.restore();
});
