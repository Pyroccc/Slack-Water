// Slack Water: which way up. The game can be turned sideways or upright by a button, whatever the phone's rotation lock says.
// Everything else asks this file for the screen size and for where a finger is.
const LOOKKEY = 'slackwater-look', TOUCH = matchMedia('(pointer:coarse)').matches; let WANT = null, ROT = false, LW = innerWidth, LH = innerHeight; try { WANT = localStorage.getItem(LOOKKEY); } catch { }
const lx = e => ROT ? e.clientY : e.clientX, ly = e => ROT ? innerWidth - e.clientX : e.clientY; // finger to game
const boxOf = el => { const r = el.getBoundingClientRect(); if (!ROT) return r; const left = r.top, top = innerWidth - r.right; return { left, top, width: r.height, height: r.width, right: left + r.height, bottom: top + r.width }; };
const elsAt = (x, y) => ROT ? document.elementsFromPoint(innerWidth - y, x) : document.elementsFromPoint(x, y);
function lay() {
  const pw = innerWidth, ph = innerHeight, now = pw > ph ? 'wide' : 'tall'; ROT = TOUCH && !!WANT && WANT !== now; LW = ROT ? ph : pw; LH = ROT ? pw : ph; const h = document.documentElement, c = (n, v) => h.classList.toggle(n, v);
  h.style.setProperty('--vw', LW / 100 + 'px'); h.style.setProperty('--vh', LH / 100 + 'px'); h.style.setProperty('--lw', LW + 'px'); h.style.setProperty('--lh', LH + 'px'); c('rot', ROT); c('wide', LW > LH && LH <= 560); c('upr', LH > LW); c('w640', LW >= 640); c('w900', LW >= 900); c('n900', LW < 900);
  const t = document.getElementById('turnme'); if (t) t.hidden = !(TOUCH && !WANT && now === 'tall');
}
const looks = () => LW > LH ? 'wide' : 'tall';
async function look(v) { // turn the game itself; if the browser lets us hold the screen that way, use that instead
  WANT = v; try { localStorage.setItem(LOOKKEY, v); } catch { } dispatchEvent(new Event('resize')); if (document.fullscreenElement) try { await screen.orientation.lock(v === 'wide' ? 'landscape' : 'portrait'); } catch { }
}
lay(); addEventListener('resize', lay);
