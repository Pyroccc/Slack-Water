// Slack Water: how close the camera is. The mouse wheel, two keys, or two fingers on a phone.
//
// Every wall, tree and person is kept as a picture painted for one zoom, so repainting them on every step of a zoom would stumble.
// Instead the scene is painted at zoomBy, no nearer than what you see, and the finished picture is stretched by zoomSeen to make up
// the difference. Once you stop, it is painted again at exactly the size you stopped at.
const ZMIN = 0.7, // furthest out: a person by the edge of the screen can still see you, and nothing walks in from nowhere
  ZMAX = 1.6,
  ZSTEP = 1.12; // one press, or one click of the wheel
const CAMZ = { want: 1, seen: 1, at: -1e9, baked: -1e9, t: 0, pinch: 0, held: 0 };
function zoomTo(k) {
  CAMZ.want = clamp(k, ZMIN, ZMAX);
  if (Math.abs(CAMZ.want - 1) < 0.02) CAMZ.want = 1;
  CAMZ.at = performance.now();
}
const zoomMore = f => zoomTo(CAMZ.want * f);
function zoomPaint(k, now) {
  // the size the street is painted at
  if (k === zoomBy) return;
  zoomBy = k;
  zoom = zoomFor();
  CAMZ.baked = now;
  settle = Math.max(settle, tick + 0.6); // the repaint is no reason to lower the graphics
}
function zoomTick(now) {
  const Z = CAMZ,
    dt = clamp((now - Z.t) / 1000, 0, 0.05);
  Z.t = now;
  const k = (keys.zin ? 1 : 0) - (keys.zout ? 1 : 0);
  Z.held = k ? Z.held + dt : 0;
  if (Z.held > 0.3) zoomMore(Math.exp(k * dt * 1.3)); // a tap is one step, holding the key keeps going
  Z.seen = calm ? Z.want : Z.seen * (Z.want / Z.seen) ** (1 - Math.exp(-dt * (Z.pinch ? 30 : 16)));
  if (Math.abs(Z.seen / Z.want - 1) < 0.002) Z.seen = Z.want;
  const busy = Z.pinch || now - Z.at < 130;
  if (Z.seen === Z.want && !busy) {
    zoomPaint(Z.want, now);
    if (SET.zoom !== Z.want) setS('zoom', Z.want);
  } else if (Z.seen < zoomBy) {
    // going out, the picture must already reach past the edges; a long pull paints a little further than it needs to
    const far = Math.min(Z.want, Z.seen);
    const to = Z.pinch || now - Z.baked < 300 ? far * 0.86 : far;
    zoomPaint(to < ZMIN * 1.06 ? ZMIN : to, now);
  } else if (Z.seen > zoomBy * 1.45) zoomPaint(Z.seen, now);
  zoomSeen = Z.seen / zoomBy;
}
CAMZ.want = CAMZ.seen = zoomBy = clamp(+SET.zoom || 1, ZMIN, ZMAX);
{
  const f0 = frame;
  frame = t => {
    if (!running) return f0(t);
    zoomTick(performance.now());
    if (!inp.mouse || zoomSeen === 1) return f0(t);
    // the crosshair is part of the stretched picture, so it is drawn where the stretch will put it back under the pointer
    const { ax, ay } = inp,
      x = (inp.ax = vw / 2 + (ax - vw / 2) / zoomSeen),
      y = (inp.ay = vh / 2 + (ay - vh / 2) / zoomSeen);
    f0(t);
    if (inp.ax === x && inp.ay === y) {
      inp.ax = ax;
      inp.ay = ay;
    }
  };
}
DO_.zin = () => zoomMore(ZSTEP);
DO_.zout = () => zoomMore(1 / ZSTEP);

/* ---------- the wheel ---------- */
function zoomWheel(e, way) {
  // a mouse sends one big number a click, a trackpad many small ones, and a trackpad pinch arrives as a wheel with Ctrl held
  const px = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 : 1);
  zoomMore(Math.exp(way * (e.ctrlKey ? Math.min(px, 30) * 0.01 : Math.min(px, 100) * 0.00113)));
}

/* ---------- two fingers ---------- */
// The left thumb also walks and the right one also aims, so two fingers down are a pinch only if they landed almost together and then
// moved apart or together. A thumb already walking is never taken for one.
const TWO = new Map();
let pinchAt = null;
const pinchGap = () => {
  const [a, b] = [...TWO.values()];
  return Math.max(20, hyp(a.x - b.x, a.y - b.y));
};
function pinchStart() {
  const P = [...TWO.entries()],
    gone = ([, p]) => hyp(p.x - p.x0, p.y - p.y0);
  if (Math.abs(pinchGap() - pinchAt.gap) < 18) return;
  // one finger may rest while the other moves, but not if the moving one is steering you or your aim
  if (P.some(p => gone(p) < 6) && P.some(p => gone(p) >= 6 && (p[0] === L_?.id || (stance && p[0] === CP)))) return;
  CAMZ.pinch = 1;
  pinchAt = { gap: pinchGap(), k: CAMZ.seen };
  L_ = CP = tapped = null;
  inp.mx = inp.my = 0;
  runOn = false;
}
addEventListener(
  'pointerdown',
  e => {
    if (e.pointerType !== 'touch' || e.target !== cv || !running) return;
    const p = { x: lx(e), y: ly(e), x0: lx(e), y0: ly(e), t: e.timeStamp },
      first = [...TWO.values()][0];
    if (TWO.size > 1) return;
    TWO.set(e.pointerId, p);
    if (first && p.t - first.t < 350) pinchAt = { gap: pinchGap(), k: CAMZ.seen };
  },
  true
);
addEventListener(
  'pointermove',
  e => {
    const p = TWO.get(e.pointerId);
    if (!p) return;
    p.x = lx(e);
    p.y = ly(e);
    if (!pinchAt || !running) return;
    if (!CAMZ.pinch) pinchStart();
    if (!CAMZ.pinch) return;
    e.stopImmediatePropagation();
    if (TWO.size > 1) zoomTo((pinchAt.k * pinchGap()) / pinchAt.gap);
  },
  true
);
for (const t of ['pointerup', 'pointercancel'])
  addEventListener(
    t,
    e => {
      if (!TWO.delete(e.pointerId)) return;
      pinchAt = null;
      CAMZ.pinch = 0;
    },
    true
  );
// Safari has its own pinch for the whole page. On a Mac trackpad it is the only word we get of one
let gest = 1;
for (const t of ['gesturestart', 'gesturechange'])
  cv.addEventListener(t, e => {
    e.preventDefault();
    if (TOUCH || !running) return;
    if (t === 'gesturestart') gest = CAMZ.want;
    else zoomTo(gest * e.scale);
  });

/* ---------- settings ---------- */
{
  const s0 = scrBox;
  scrBox = () =>
    s0().replace(
      '<h3>Resolution</h3>',
      `<h3>Camera zoom</h3><div class="uis"><button data-gr="zmdn" aria-label="Further out" ${CAMZ.want <= ZMIN ? 'disabled' : ''}>−</button><b>${Math.round(CAMZ.want * 100)}%</b><button data-gr="zmup" aria-label="Closer in" ${CAMZ.want >= ZMAX ? 'disabled' : ''}>+</button><button data-gr="zmau" class="${CAMZ.want === 1 ? 'on' : ''}">Normal</button></div><small>${TOUCH ? 'Or pinch with two fingers while you play.' : `Or ${kn('zin').toLowerCase()} and ${kn('zout').toLowerCase()} while you play.`}</small><h3>Resolution</h3>`
    );
}
$('#gearm').addEventListener(
  'click',
  e => {
    const v = e.target.closest('[data-gr]')?.dataset.gr;
    if (!/^zm(dn|up|au)$/.test(v || '')) return;
    e.stopImmediatePropagation();
    zoomTo(v === 'zmau' ? 1 : CAMZ.want * (v === 'zmup' ? ZSTEP : 1 / ZSTEP));
    setS('zoom', CAMZ.want);
    drawGear();
  },
  true
);
