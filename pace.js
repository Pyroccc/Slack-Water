// Slack Water: an even heartbeat. The eye forgives a slow picture far sooner than an uneven one, so frames are dealt out at a steady beat of the screen, and time inside the game is smoothed the same way.
const PACE = { cb: [], ref: 16.67, n: 1, late: [], work: [], up: 0, hold: 0, dt: 0, step: 1 / 60, owe: 0, lastCb: 0 };
function paceSeen(t) {
  // how far apart the screen's own beats are, measured rather than guessed, so 100, 165, 180 or 500 a second all come out right
  const P = PACE,
    d = t - P.lastCb;
  P.lastCb = t;
  if (d > 1.2 && d < 60) {
    P.cb.push(d);
    if (P.cb.length > 90) P.cb.shift();
    if (P.cb.length > 30 && P.cb.length % 6 === 0) {
      const s = [...P.cb].sort((a, b) => a - b),
        q = s[(s.length * 0.3) | 0],
        near = s.filter(v => Math.abs(v - q) < q * 0.2),
        m = near.reduce((a, b) => a + b, 0) / near.length;
      P.ref = Math.abs(m - 1000 / 60) < 0.6 ? 1000 / 60 : m;
    }
  }
}
// a computer draws on every beat the screen has, up to about 180 a second; a phone keeps to 60 to 82, or 30 when asked
const paceMin = () => Math.max(1, Math.ceil((SET.half ? 30 : COARSE ? 11.5 : 5.5) / PACE.ref - 0.12)),
  beatNow = () => PACE.n * PACE.ref;
function paceTick(t) {
  // is this one of the beats we draw on?
  const P = PACE;
  paceSeen(t);
  const m = paceMin();
  if (P.n < m) P.n = m;
  return t - last >= (P.n - 0.5) * P.ref;
}
function paceDone(ms, gap, t) {
  // after each picture: did it keep up? If not, settle on the next slower beat instead of stumbling between two
  const P = PACE;
  if (gap > 200 || !running || tick < settle) {
    P.late = [];
    P.work = [];
    return;
  }
  P.work.push(ms);
  P.late.push(gap > (P.n + 0.5) * P.ref ? 1 : 0);
  if (P.late.length < 45) return;
  const bad = P.late.reduce((a, b) => a + b, 0) / P.late.length,
    w = P.work.sort((a, b) => a - b)[(P.work.length * 0.85) | 0],
    m = paceMin(),
    top = Math.ceil(50 / P.ref);
  P.late = [];
  P.work = [];
  if (bad > 0.12) {
    // a slightly softer picture that moves evenly beats a sharp one that stumbles
    if (w < beatNow() * 0.7 && softer()) return;
    if (P.n < top && (P.n + 1) * P.ref < 45) {
      if (t - P.up < 6000) P.hold = Math.min(600000, (P.hold || 12000) * 2);
      P.n++;
      P.slow = t;
    }
  } else if (P.n > m && bad < 0.03 && w < (P.n - 1) * P.ref * 0.62 && t - (P.slow || 0) > (P.hold || 9000)) {
    P.n--;
    P.up = t;
  }
}
function paceDt(raw) {
  // an even step, with whatever is owed paid back a little at a time
  const P = PACE,
    beat = (P.n * P.ref) / 1000;
  if (raw > 0.12 || !running) {
    P.owe = 0;
    return Math.min(0.05, raw);
  }
  P.owe = clamp(P.owe + raw - beat, -0.05, 0.05);
  const pay = clamp(P.owe * 0.12, -beat * 0.1, beat * 0.16);
  P.owe -= pay;
  return Math.min(0.05, beat + pay);
}
/* the camera between pixels: the picture is laid down whole, then nudged by the fraction that was rounded away */
function subPixel(fx, fy) {
  const k = dpr / DPR() > 0.99 ? 1 / dpr : 1 / dpr;
  if (calm) {
    if (subPixel.on || zoomSeen !== 1) cv.style.transform = zoomSeen === 1 ? '' : `scale(${zoomSeen.toFixed(4)})`;
    subPixel.on = zoomSeen === 1 ? 0 : 1;
    return;
  }
  cv.style.transform = `translate3d(${(fx * k * zoomSeen).toFixed(3)}px,${(fy * k * zoomSeen).toFixed(3)}px,0) scale(${(1.0016 * zoomSeen).toFixed(4)})`;
  subPixel.on = 1;
}
/* ---------- how big the readouts are ---------- */
const HUDS = [0.8, 0.9, 1, 1.15, 1.3, 1.45, 1.6, 1.8, 2.1],
  hudAuto = () => (!document.documentElement.classList.contains('desk') ? 1 : LH > 640 ? 1.32 : 1.15),
  hudK = () => clamp(SCR.hud || hudAuto(), 0.7, Math.max(1, Math.min(LW / 760, LH / 430)));
let hudWas = 0;
function setHud() {
  const k = hudK();
  if (k !== hudWas) document.documentElement.style.setProperty('--hz', (hudWas = k));
}
addEventListener('resize', () => setTimeout(setHud, 20));
setTimeout(setHud, 0);
setInterval(setHud, 1500);
{
  const s0 = scrBox;
  scrBox = () =>
    s0().replace(
      '<h3>Resolution</h3>',
      `<h3>Readout size</h3><div class="uis"><button data-gr="hudn" aria-label="Smaller">−</button><b>${Math.round(hudK() * 100)}%</b><button data-gr="huup" aria-label="Bigger">+</button><button data-gr="huau" class="${SCR.hud ? '' : 'on'}">Auto</button></div><small>Health, ammo, quick slots and buttons while you play.</small><h3>Resolution</h3>`
    );
}
$('#gearm').addEventListener(
  'click',
  e => {
    const v = e.target.closest('[data-gr]')?.dataset.gr;
    if (!/^hu(dn|up|au)$/.test(v || '')) return;
    e.stopImmediatePropagation();
    foley('dial', 0.5);
    const c = hudK(),
      i = HUDS.reduce((b, x, j) => (Math.abs(x - c) < Math.abs(HUDS[b] - c) ? j : b), 0);
    saveScr({ hud: v === 'huau' ? 0 : HUDS[clamp(i + (v === 'huup' ? 1 : -1), 0, HUDS.length - 1)] });
    setHud();
    drawGear();
  },
  true
);
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.hud>#tl,.hud>#tr,.hud>#stico,.hud>#quick,.hud>#lt,.hud>#rt,.hud>#amm,.hud>#cov,.hud>#comp,.hud>#using,.hud>#use,.hud>#notes{zoom:var(--hz,1)}.desk #panel.loot #thumbs button,.desk #thumbs button{zoom:calc(1 + (var(--hz,1) - 1)*.9)}#cv{will-change:transform}</style>'
);
