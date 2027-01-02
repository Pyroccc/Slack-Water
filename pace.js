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
// The most pictures a second, as chosen in Settings: 30, 60, 120 or 200. A computer starts at 120; a phone keeps to 60 to 82 until told otherwise
const FPSMAX = [60, 120, 200],
  fpsMax = () => (SET.half ? 30 : FPSMAX.includes(SET.fps) ? SET.fps : COARSE ? 60 : 120);
// How many of the screen's beats go by for each picture. A limit that does not divide the screen evenly, such as 120 on a screen of 144,
// gives a number in between: most beats are drawn on and one is let go now and then, so the limit is met and never passed
const paceMin = () => {
    if (SET.half) return Math.max(1, Math.ceil(30 / PACE.ref - 0.12));
    if (COARSE && !FPSMAX.includes(SET.fps)) return Math.max(1, Math.ceil(11.5 / PACE.ref - 0.12));
    const n = 1000 / fpsMax() / PACE.ref,
      whole = Math.round(n);
    return n < 1 ? 1 : Math.abs(n - whole) < 0.06 * whole ? whole : n;
  },
  beatNow = () => PACE.n * PACE.ref;
function setFps(v) {
  SET.half = v === 30 ? 1 : 0;
  if (v !== 30) SET.fps = v;
  saveSettings();
  Object.assign(PACE, { n: paceMin(), late: [], work: [], owe: 0, hold: 0, slow: 0, due: 0 });
}
function paceTick(t) {
  // is this one of the beats we draw on?
  const P = PACE;
  paceSeen(t);
  const m = paceMin();
  if (P.n < m || (P.n !== m && Math.abs(P.n - m) < 0.1)) P.n = m;
  if (Number.isInteger(P.n)) return t - last >= (P.n - 0.5) * P.ref;
  // between two beats: keep a clock of when the next picture is due, and draw on the beat nearest to it
  const gap = P.n * P.ref;
  if (!(Math.abs(t - P.due) < gap * 2)) P.due = t;
  if (t < P.due - P.ref / 2) return false;
  P.due += gap;
  return true;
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
  P.late.push(gap > (Math.ceil(P.n) + 0.5) * P.ref ? 1 : 0);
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
    const next = Math.floor(P.n + 0.3) + 1;
    if (P.n < top && next * P.ref < 45) {
      if (t - P.up < 6000) P.hold = Math.min(600000, (P.hold || 12000) * 2);
      P.n = next;
      P.slow = t;
    }
  } else if (P.n > m && bad < 0.03 && w < Math.max(m, P.n - 1) * P.ref * 0.62 && t - (P.slow || 0) > (P.hold || 9000)) {
    P.n = Math.max(m, P.n - 1);
    P.up = t;
  }
}
function paceDt(raw) {
  // an even step, with whatever is owed paid back a little at a time
  const P = PACE,
    // on a limit between two beats some pictures stay up for one beat more, and time has to go by the same way
    beats = Number.isInteger(P.n) ? P.n : Math.max(1, Math.round((raw * 1000) / P.ref)),
    beat = (beats * P.ref) / 1000;
  if (raw > 0.12 || !running) {
    P.owe = 0;
    return Math.min(0.05, raw);
  }
  P.owe = clamp(P.owe + raw - beat, -0.05, 0.05);
  const pay = clamp(P.owe * 0.12, -beat * 0.1, beat * 0.16);
  P.owe -= pay;
  return Math.min(0.05, beat + pay);
}
/* ---------- the counter: pictures a second, and the slowest one in a hundred ---------- */
// The second number is the one that shows stutter: the average of the longest 1% of waits, as a rate, over the last few seconds.
const FPSC = { L: [], at: 0, el: null, fresh: 1 };
function fpsSeen(gap, t) {
  const C = FPSC;
  if (!SET.showfps) return;
  if (C.fresh) {
    // the wait behind a menu or a loading screen is not a slow frame
    C.fresh = 0;
    C.L = [];
    return;
  }
  if (gap > 0 && gap < 1000) C.L.push(gap);
  if (C.L.length > 600) C.L.shift();
  if (t - C.at < 500) return;
  C.at = t;
  C.el ??= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fpsc' }));
  const { fps, low } = fpsNow();
  C.el.textContent = fps ? `${fps} FPS, 1% low ${low}` : '';
}
function fpsNow() {
  let n = 0,
    ms = 0;
  const L = FPSC.L;
  for (let i = L.length - 1; i >= 0 && ms < 1000; i--, n++) ms += L[i]; // the rate over the last second
  if (ms < 200) return { fps: 0, low: 0 };
  const S = [...L].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(L.length / 100)));
  return { fps: Math.round((n * 1000) / ms), low: Math.round((S.length * 1000) / S.reduce((a, b) => a + b, 0)) };
}
function showFps(on) {
  setS('showfps', on ? 1 : 0);
  Object.assign(FPSC, { L: [], at: 0 });
  if (!on && FPSC.el) {
    FPSC.el.remove();
    FPSC.el = null;
  }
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
  '<style>#fpsc{position:fixed;left:calc(6px + var(--sl));bottom:calc(4px + var(--sb));z-index:3;pointer-events:none;font:600 13px/1.2 Barlow,sans-serif;font-variant-numeric:tabular-nums;color:#eee4d3;text-shadow:0 1px 2px #000,0 0 5px #000}body:not(.play) #fpsc{display:none}.hud>#tl,.hud>#tr,.hud>#stico,.hud>#quick,.hud>#lt,.hud>#rt,.hud>#amm,.hud>#cov,.hud>#comp,.hud>#using,.hud>#use,.hud>#notes{zoom:var(--hz,1)}.desk #panel.loot #thumbs button,.desk #thumbs button{zoom:calc(1 + (var(--hz,1) - 1)*.9)}#cv{will-change:transform}</style>'
);
