// Slack Water: which way up. The game can be turned sideways or upright by a button, whatever the phone's rotation lock says.
// Everything else asks this file for the screen size and for where a finger is.
const LOOKKEY = 'slackwater-look',
  TOUCH = matchMedia('(pointer:coarse)').matches;
let WANT = null,
  ROT = false,
  LW = innerWidth,
  LH = innerHeight;
WANT = store.getText(LOOKKEY, null);
/* ---------- how big everything is: one scale for the whole page, worked out from the window ---------- */
const SCRKEY = 'slackwater-screen';
let SCR = { ui: 1, res: 0 },
  U = 1,
  UA = 1;
try {
  SCR = { ...SCR, ...JSON.parse(localStorage.getItem(SCRKEY) || '{}') };
} catch (e_) {
  oops(e_, 'turn');
}
if (!(SCR.ui >= 0.5 && SCR.ui <= 2.5)) SCR.ui = 1;
if (![0, 540, 720, 1080, 1440, 2160, 9999].includes(SCR.res)) SCR.res = 0;
function autoU(w, h) {
  // the game is drawn up for 1366 by 768, or 700 across when upright; phones keep their own layout
  const s = Math.min(w, h),
    k = w >= h ? Math.min(w / 1366, h / 768) : Math.min(w / 700, h / 1240);
  if (TOUCH && s < 560) return Math.max(0.8, Math.min(1, w >= h ? Math.min(w / 740, h / 350) : w / 372));
  return Math.max(TOUCH ? 1 : 0.85, Math.min(6, k));
}
function setU(w, h) {
  UA = autoU(w, h);
  const most = w >= h ? Math.min(w / 640, h / 340) : w / 340;
  U = Math.max(0.5, Math.min(UA * SCR.ui, Math.max(UA * 0.7, most)));
}
const DPR = () => (devicePixelRatio || 1) * U;
function saveScr(o) {
  Object.assign(SCR, o);
  store.set(SCRKEY, SCR);
  dispatchEvent(new Event('resize'));
}
const lx = e => (ROT ? e.clientY : e.clientX) / U,
  ly = e => (ROT ? innerWidth - e.clientX : e.clientY) / U; // finger to game
const boxOf = el => {
  const r = el.getBoundingClientRect();
  if (!ROT)
    return U === 1
      ? r
      : {
          left: r.left / U,
          top: r.top / U,
          width: r.width / U,
          height: r.height / U,
          right: r.right / U,
          bottom: r.bottom / U
        };
  const left = r.top / U,
    top = (innerWidth - r.right) / U;
  return { left, top, width: r.height / U, height: r.width / U, right: left + r.height / U, bottom: top + r.width / U };
};
const elsAt = (x, y) =>
  ROT ? document.elementsFromPoint(innerWidth - y * U, x * U) : document.elementsFromPoint(x * U, y * U);
function lay() {
  const pw = innerWidth,
    ph = innerHeight,
    now = pw > ph ? 'wide' : 'tall';
  ROT = TOUCH && !!WANT && WANT !== now;
  setU(ROT ? ph : pw, ROT ? pw : ph);
  LW = (ROT ? ph : pw) / U;
  LH = (ROT ? pw : ph) / U;
  const h = document.documentElement,
    c = (n, v) => h.classList.toggle(n, v);
  h.style.setProperty('--vw', LW / 100 + 'px');
  h.style.setProperty('--vh', LH / 100 + 'px');
  h.style.setProperty('--lw', LW + 'px');
  h.style.setProperty('--lh', LH + 'px');
  h.style.setProperty('--u', U);
  h.style.setProperty('--pw', pw + 'px');
  c('rot', ROT);
  c('scl', !ROT && Math.abs(U - 1) > 0.001);
  c('wide', LW > LH && LH <= 560);
  c('upr', LH > LW);
  c('w640', LW >= 640);
  c('w900', LW >= 900);
  c('n900', LW < 900);
  c('desk', LW >= 1080 && LH > 560 && LW > LH);
  c('xwide', LW >= 1560 && LH > 560 && LW > LH);
  const t = document.getElementById('turnme');
  if (t) t.hidden = !(TOUCH && !WANT && now === 'tall');
}
const looks = () => (LW > LH ? 'wide' : 'tall');
async function look(v) {
  // turn the game itself; if the browser lets us hold the screen that way, use that instead
  WANT = v;
  store.setText(LOOKKEY, v);
  dispatchEvent(new Event('resize'));
  if (document.fullscreenElement)
    try {
      await screen.orientation.lock(v === 'wide' ? 'landscape' : 'portrait');
    } catch (e_) {
      oops(e_, 'turn');
    }
}
lay();
addEventListener('resize', lay);
