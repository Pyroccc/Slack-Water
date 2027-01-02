// Slack Water: messages keep to the top edge and stay small, and the game remembers what it was doing if it is ever cut off.
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
body:not(.schon) .hud>#notes{top:calc(8px + var(--st))}.upr body:not(.schon) .hud>#notes,body.upr:not(.schon) .hud>#notes,.upr body:not(.schon) #notes{top:calc(150px + var(--st))}
#notes p,.wide #notes p{font-size:13px!important;line-height:1.25;padding:3px 10px!important;margin:0 0 3px;max-width:min(380px,100%);box-sizing:border-box;background:#0f0d0e99;animation:ntin .18s ease-out}
#notes p:not(:last-child){opacity:.62}#notes p.q,.wide #notes p.q{font-size:12.5px!important;text-shadow:0 1px 3px #000,0 0 6px #000;color:#d3c8b6}
@keyframes ntin{0%{opacity:0;transform:translateY(-6px)}}
#turfb{top:calc(78px + var(--st))!important;padding:5px 14px 5px 9px!important;gap:9px!important;border-left-width:3px!important;max-width:min(400px,calc(var(--vw)*88))!important}.upr #turfb{top:calc(214px + var(--st))!important}#turfb svg{width:28px!important;height:28px!important}#turfb b{font-size:16px!important}#turfb small{font-size:12.5px!important;line-height:1.25;display:block}
#tcard,#tip{place-items:start center!important;padding-top:calc(10px + var(--st))!important;background:#07060766!important}.upr #tcard,.upr #tip{padding-top:calc(64px + var(--st))!important}
#tcard h2,#tip h2{font-size:21px!important;margin:0}#tcard p,#tip p{font-size:14.5px!important;line-height:1.32}#tcard .lnk{min-height:30px;font-size:13px}#tcard .go{min-height:38px;margin-top:2px}
#tcard.wd>div{width:min(700px,100%)}#tcard.wd>div:has(.tpic){width:min(700px,100%);grid-template-columns:40% 1fr;gap:5px 16px;padding:0 16px 4px 0}#tcard.wd>div:has(.thurt){grid-template-columns:auto 1fr;gap:5px 18px;padding:8px 16px 4px}#tcard.wd>div:has(.thurt)>:not(.thurt){grid-column:2}#tcard.wd .thurt{grid-column:1;grid-row:1/span 9;align-self:center;flex-direction:column;gap:8px}
#tip>div{width:min(440px,100%)!important;padding:10px 18px 12px!important;gap:5px!important}#tip svg{width:34px!important;height:34px!important}#tip .go,#tipok{min-height:38px}
</style>`
);

// the word about whose ground you are on sits under whatever else is up there
{
  const h0 = hud;
  hud = () => {
    h0();
    const now = performance.now();
    if (now - noticeT < 100) return;
    noticeT = now;
    const t = $('#turfb'),
      last_ = $('#notes').lastElementChild;
    NOTEB = last_ ? boxOf(last_).bottom : 0;
    if (t.hidden) return;
    const top = Math.round(Math.max(NOTEB + 5, LH > LW ? 150 : 9)) + 'px';
    if (t.style.top !== top) t.style.setProperty('top', top, 'important');
    NOTEB = Math.max(NOTEB, boxOf(t).bottom);
  };
}

/* ---------- a drawing chip that restarts itself takes every picture with it: paint them again ---------- */
// Phones do this when memory runs short or you have been in another app. Anything painted once and kept has to be listed here.
function repaintAll() {
  GSK = patW = CAUT = ringC = TVEIL = SALE_ = null;
  for (const m of LRUS) m.clear();
  for (const m of [
    FIGS,
    PEC,
    BST,
    STILL,
    STLAST,
    SHC,
    LF_,
    LIT_,
    BOXES,
    LAMPS,
    FLC,
    FLOORS,
    DDIM,
    GDY,
    TUFTC,
    LOOMS,
    cache
  ])
    m.clear();
  for (const m of [RTILE, DTILE, SPLAT, SA, SGLT, SDIM, BATLAS, GLOWS, GDTREE, EARTH, ECTOIM])
    for (const k in m) delete m[k];
  for (const L of [RATLAS, GRAF, SMK, SPOOL, LPOOL, LFP, BPOOL, FP, BSP, SHP, TORN, TUFTS]) L.length = 0;
  ectoMade = 0;
  LAID.b = null;
  if (G) ectoMake();
  size();
}
const LOSTC = document.createElement('canvas'); // a sheet of white that is only there to be lost
const LOSTT = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const lostFill = () => {
  const g = LOSTC.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 256, 256);
};
function lostCheck() {
  // not every browser says so when it happens: look whether the white is still white
  LOSTT.clearRect(0, 0, 1, 1);
  LOSTT.drawImage(LOSTC, 0, 0, 1, 1, 0, 0, 1, 1);
  if (LOSTT.getImageData(0, 0, 1, 1).data[3] > 200) return false;
  lostFill();
  repaintAll();
  return true;
}
LOSTC.width = LOSTC.height = 256;
lostFill();
for (const c of [cv, LOSTC])
  c.addEventListener('contextrestored', () => {
    lostFill();
    repaintAll();
  });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) for (const t of [60, 1500]) setTimeout(lostCheck, t); // the chip may come back a moment after you do
});
setInterval(() => {
  if (running && !document.hidden) lostCheck();
}, 15000);

/* ---------- the last thing it was doing ---------- */
let noticeT = 0;
const RUNKEY = 'slackwater-trail',
  LASTRUN = store.get(RUNKEY, null);
let markRunT = 0,
  ctrlDown = 0;
function markRun(end) {
  if (!G) return;
  const doing = G.dead
    ? 'dead'
    : !running
      ? 'in a menu'
      : snapTo
        ? 'running to cover'
        : stance
          ? 'in stance'
          : 'walking';
  store.set(RUNKEY, {
    end: end ? 1 : 0,
    at: Date.now(),
    doing,
    ctrl: ctrlDown,
    pix: cv.width + ' by ' + cv.height,
    mem: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576),
    err: [...OOPS.keys()].slice(-2),
    patch: PATCH
  });
}
stepWorld.after(dt => {
  if ((markRunT -= dt) > 0) return;
  markRunT = 4;
  markRun();
});
addEventListener('keydown', e => (ctrlDown = e.ctrlKey ? 1 : 0), true);
addEventListener('keyup', e => (ctrlDown = e.ctrlKey ? 1 : 0), true);
addEventListener('pagehide', () => markRun(1));
{
  const g0 = goCover;
  goCover = c => {
    g0(c);
    if (snapTo) markRun();
  };
}
if (LASTRUN && (!LASTRUN.end || LASTRUN.ctrl)) {
  const d0 = drawGear;
  drawGear = () => {
    d0();
    const s = document.createElement('small');
    s.className = 'ver';
    s.textContent = `Last time the game was cut off while ${LASTRUN.doing}${LASTRUN.ctrl ? ', with Ctrl held' : ''}. ${LASTRUN.patch}, ${LASTRUN.pix}, ${LASTRUN.mem} MB${LASTRUN.err?.length ? ', ' + LASTRUN.err.join('; ') : ''}`;
    $('#gbox').append(s);
  };
}
