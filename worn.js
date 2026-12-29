// Slack Water: what you have on, beside what you are taking. Put something on and you see it go: the new piece crosses to its place, and the old one comes off into the pack.
const wornRow = () =>
  `<div class="wrn">${slot('g0', 'Gun 1', G.guns[0], 'wg' + (G.cur === 0 ? ' cur' : ''))}${slot('g1', 'Gun 2', G.guns[1], 'wg' + (G.cur === 1 ? ' cur' : ''))}${slot('head', 'Head', G.head, 'wh')}${slot('suit', 'Suit', G.suit, 'wh')}</div>`;
{
  const v0 = VIEW.loot;
  VIEW.loot = () => {
    const h = v0(),
      i = h.indexOf('<div class="grid" data-g="inv"'),
      j = h.lastIndexOf('<div class="gs', i),
      k = j > 0 && i - j < 80 ? j : i;
    return i < 0 ? h : h.slice(0, k) + wornRow() + h.slice(k);
  };
  const t0 = tapCell;
  tapCell = r => {
    if (view?.t === 'loot' && r?.src === 'eq') {
      if (r.i.gun) {
        const n = G.guns.indexOf(r.i);
        if (n >= 0 && n !== G.cur) {
          G.cur = n;
          reload = 0;
          foley('gun', 0.5);
          stats();
          render();
        }
      }
      return;
    }
    t0(r);
  };
}
let FLYW = 0;
{
  const r0 = render;
  render = () => {
    const P = $('#panel'),
      A = new Map(),
      on = !P.hidden && !calm && P.animate && (view?.t === 'loot' || (!view && tab === 'pack') || view?.t === 'chest');
    if (on)
      for (const e of P.querySelectorAll('.ci')) {
        const r = REG[e.dataset.n];
        if (r?.i?.id && ['loot', 'inv', 'eq'].includes(r.src)) A.set(r.i.id, { src: r.src, b: inPanel(e) });
      }
    const was = view,
      wt = tab;
    r0();
    if (!on || P.hidden || was !== view || wt !== tab || !A.size) return;
    const M = [];
    for (const e of P.querySelectorAll('.ci')) {
      const r = REG[e.dataset.n],
        q = r?.i?.id && A.get(r.i.id);
      if (!q || q.src === r.src || (q.src !== 'eq' && r.src !== 'eq')) continue;
      M.push([e, q, r]);
    }
    if (!M.length || M.length > 6) return;
    for (const [e, q, r] of M) {
      const b = inPanel(e),
        into = r.src === 'eq',
        d = document.createElement('div'),
        pic = e.querySelector('.art');
      if (!pic || !b.w || !q.b.w) continue;
      FLYW++;
      d.className = 'wfly';
      const w0 = q.b.w,
        h0 = q.b.h,
        w1 = b.w,
        h1 = b.h;
      d.style.cssText = `left:${b.x}px;top:${b.y}px;width:${w1}px;height:${h1}px`;
      d.append(pic.cloneNode(true));
      P.append(d);
      pic.style.opacity = 0;
      const dx = q.b.x + w0 / 2 - b.x - w1 / 2,
        dy = q.b.y + h0 / 2 - b.y - h1 / 2,
        k = Math.min(w0 / w1, h0 / h1),
        hop = -14 - Math.min(46, Math.abs(dx) * 0.09),
        T = clamp(300 + hyp(dx, dy) * 0.28, 340, 560),
        wait = into ? 60 : 0;
      const an = d.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: 0, easing: 'cubic-bezier(.3,.1,.5,1)' },
          {
            transform: `translate(${dx * 0.45}px,${dy * 0.45 + hop}px) scale(${((k + 1) / 2) * 1.12}) rotate(${into ? -4 : 4}deg)`,
            offset: 0.5,
            easing: 'cubic-bezier(.5,0,.35,1)'
          },
          { transform: 'none', offset: 1 }
        ],
        { duration: T, delay: wait, fill: 'both' }
      );
      let over = 0;
      const end = () => {
        if (over++) return;
        FLYW--;
        d.remove();
        pic.style.opacity = '';
        const s = into ? e.closest('.slot') : e;
        if (s?.isConnected)
          s.animate(
            [
              {
                boxShadow: into ? 'inset 0 0 0 3px #9fe0b4,0 0 22px #9fe0b488' : 'inset 0 0 0 2px #efe4d3',
                filter: 'brightness(1.5)'
              },
              {}
            ],
            { duration: 420, easing: 'ease-out' }
          );
      };
      an.onfinish = end;
      setTimeout(end, T + wait + 120);
    }
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.wfly{position:absolute;z-index:31;pointer-events:none;padding:3px;filter:drop-shadow(0 6px 8px #000c)}.wrn{display:grid;grid-template-columns:2.1fr 2.1fr 1fr 1fr;gap:5px;margin:0 0 7px;width:100%}.wrn .slot{height:46px;min-width:0}.wrn .slot>small{z-index:1;font-size:10.5px;left:4px;top:2px}.wrn .slot .ci{width:100%!important;height:100%!important;left:0!important;top:0!important}.wrn .cur{border-color:#c99a4b;box-shadow:inset 0 0 0 1px #c99a4b66}
.n900 .lt_:not(.two) .wrn .slot{height:58px}.desk .wrn .slot{height:min(96px,calc(var(--vh)*12))}.desk .wrn .slot>small{font-size:13px}.desk .wrn{gap:8px;margin-bottom:12px}.desk #panel.loot .ph button{zoom:1.18}</style>`
);
