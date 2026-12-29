// Slack Water: loot and chest screens that use the whole screen. Sizes are worked out once per thing you open, so nothing shifts under your thumb.
const FITS = new WeakMap();
let gsTop = {};
{
  const g0 = gridOf;
  gridOf = (L, src, min, f) => {
    const lt = view?.t === 'loot',
      h = g0(L, src, lt && src === 'loot' ? 1 : min, f);
    return lt ? `<div class="gs" data-gs="${src}">${h}</div>` : h;
  };
  const l0 = VIEW.loot;
  VIEW.loot = () => {
    const c = view.c;
    if (!c.hinted) {
      c.hinted = 1;
      if ((SET.lootn || 0) < 5) {
        setS('lootn', (SET.lootn || 0) + 1);
        c.hint = 1;
      }
    }
    const h = l0();
    return c.hint || LSTRIP ? h : h.replace('<small>Tap to take one</small>', '');
  };
  const r0 = render;
  render = () => {
    document.querySelectorAll('.gs').forEach(e => (gsTop[e.dataset.gs] = e.scrollTop));
    r0();
    fitLoot();
  };
  const o0 = openPanel;
  openPanel = (v, t) => {
    gsTop = {};
    document.querySelectorAll('.gs').forEach(e => e.remove());
    o0(v, t);
  };
  addEventListener('resize', () =>
    setTimeout(() => {
      if (!$('#panel').hidden) fitLoot();
    }, 60)
  );
}
// the buttons can move after this was measured: going full screen, picking up a controller, key hints coming on. Then it is measured again
const TGAP = () => (document.documentElement.classList.contains('kbm') ? 24 : 12);
let fitSig = '';
setInterval(() => {
  if (!G || $('#panel').hidden || view?.t !== 'loot') {
    fitSig = '';
    return;
  }
  const T = [...document.querySelectorAll('#thumbs button')];
  if (!T.length) return;
  const s = [
    LW,
    LH,
    TGAP(),
    Math.min(...T.map(e => e.offsetTop)),
    Math.min(...T.map(e => e.offsetLeft)),
    $('#pb').clientWidth,
    document.querySelector('.gs[data-gs="inv"]')?.offsetTop
  ].join();
  if (s === fitSig) return;
  if (fitSig) FITS.delete(view.c);
  fitSig = s;
  fitLoot();
}, 120);
function fitLoot() {
  const box = $('.lt_');
  if (!box || !view) return;
  const pb = $('#pb'),
    cs = getComputedStyle(pb),
    W_ = pb.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    two = LW > LH || LW >= 900,
    [A, B] = box.children,
    ga = A.querySelector('.grid'),
    gb = B.querySelector('.grid'),
    GAP = 18,
    big = LH > 560;
  box.classList.toggle('two', two);
  const put = (g, c, cols) => {
    g.style.setProperty('--c', c + 'px');
    g.style.width = c * cols + 2 + 'px';
  };
  if (view.t === 'chest') {
    const c = Math.floor(Math.min(two ? (W_ - GAP - 4) / 16 : (W_ - 2) / 8, Math.max(72, LH / 11)));
    put(ga, c, 8);
    put(gb, c, 8);
    return;
  }
  const inv = view.c.inv,
    used = Math.max(4, ...inv.map(i => i.gx + sizeOf(i)[0])),
    rows = Math.max(1, ...inv.map(i => i.gy + sizeOf(i)[1])),
    pr = +gb.style.getPropertyValue('--r');
  let F = FITS.get(view.c);
  if (!F || F.W !== LW || F.H !== LH || used > F.cols || rows > F.rows) F = { W: LW, H: LH, cols: used, rows, new: 1 };
  const put2 = () => {
    put(ga, F.a, F.cols);
    ga.style.setProperty('--r', F.rows);
    put(gb, F.b, 8);
    if (two) {
      A.style.width = F.aw + 'px';
      B.style.width = F.b * 8 + 2 + 'px';
    } else A.style.width = B.style.width = '';
  };
  if (!two) {
    A.classList.toggle('tight', LW < 480);
    if (F.new) {
      F.a = Math.floor(Math.min((W_ - 2) / F.cols, 75));
      F.b = Math.floor((W_ - 2) / 8);
    }
    put2();
  } else {
    const top = g => {
        let y = 0,
          e = g;
        while (e && e !== $('#panel')) {
          y += e.offsetTop;
          e = e.offsetParent;
        }
        return y;
      },
      T = [...document.querySelectorAll('#thumbs button')],
      ty = Math.min(...T.map(e => e.offsetTop)),
      tl = Math.min(...T.map(e => e.offsetLeft)),
      tr = Math.max(...T.map(e => e.offsetLeft + e.offsetWidth)),
      lefty = document.documentElement.classList.contains('lefty') || document.body.classList.contains('lefty');
    if (F.new) {
      const pk = big ? W_ * 0.47 : $('#tz') ? 326 : 292,
        room = W_ - GAP - pk,
        yy = top(ga.parentNode),
        H_ = LH - yy - 12,
        min = big ? 56 : 50;
      let a = Math.min((room - 2) / F.cols, (H_ - 2) / F.rows, big ? Math.max(80, LH / 9) : 75);
      if (a < min) a = Math.min((room - 12) / F.cols, min);
      F.a = Math.floor(a);
      F.aw = Math.max(F.a * F.cols + 12, Math.min(340, room));
      const hb = ty - top(gb.parentNode) - TGAP() - 2;
      F.b = Math.floor(clamp(Math.min((W_ - GAP - F.aw - 2) / 8, hb / clamp(pr, 4, 5), F.a), 30, 120));
    }
    A.classList.toggle('tight', F.aw < 420);
    put2();
    const yb = top(gb.parentNode);
    gb.parentNode.style.maxHeight = ty - yb - TGAP() + 'px';
    const x0 = parseFloat(cs.paddingLeft),
      hit = lefty ? x0 + W_ - F.aw < tr + 6 : x0 + F.a * F.cols + 2 > tl - 6;
    ga.parentNode.style.maxHeight = (hit ? ty - TGAP() : LH - 10) - top(ga.parentNode) + 'px';
  }
  F.new = 0;
  FITS.set(view.c, F);
  for (const e of document.querySelectorAll('.gs')) e.scrollTop = gsTop[e.dataset.gs] || 0;
}
