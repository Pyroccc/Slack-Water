// Slack Water: what you wear, hang on your belt or put in a quick slot travels there from the pack, and travels back when you take it off. What you move about in the pack or a chest slides to its new place.
{
  let DROP = null;
  const EASE3 = 'cubic-bezier(.3,.05,.2,1)';
  addEventListener(
    'pointerup',
    () => {
      if (typeof drag !== 'undefined' && drag?.on && drag.g) {
        // where the hand let go: the ghost is moved by a transform, which its offsets know nothing about
        const at = {
          x: drag.x - drag.ox,
          y: drag.y - drag.oy - (drag.touch ? 26 : 0),
          w: drag.g.offsetWidth,
          h: drag.g.offsetHeight
        };
        DROP = { i: drag.r.i, at, t: performance.now() };
      }
    },
    true
  );
  const look = () => {
    const P = $('#panel');
    if (P.hidden || !P.querySelector('.eq,.grid[data-g]')) return null;
    const it = new Map(),
      kinds = new Map(),
      cnt = new Map(),
      Q = [];
    let n = 0;
    for (const e of P.querySelectorAll('.eq .slot[data-slot]')) {
      const id = e.dataset.slot;
      if (id[0] === 'q') {
        Q[+id[1]] = { e, at: inPanel(e), in: [...e.children] };
        continue;
      }
      const c = e.querySelector('.ci'),
        i = c && REG[c.dataset.n]?.i;
      if (i) it.set(i.id || i, { e: c, i, at: inPanel(c), w: 'eq' + id + n++ });
      else n++;
    }
    for (const c of P.querySelectorAll('.grid[data-g] .ci')) {
      const i = REG[c.dataset.n]?.i,
        w = c.closest('.grid').dataset.g;
      if (!i || !['inv', 'stash', 'chest'].includes(w)) continue;
      const o = { e: c, i, at: inPanel(c), w },
        gk = w + '|' + (i.id || i.k),
        had = cnt.get(gk);
      if (had) had.n += i.n || 1;
      else cnt.set(gk, { ...o, n: i.n || 1 });
      it.has(i.id || i) || it.set(i.id || i, o);
      if (!i.id && w === 'inv') kinds.has(i.k) || kinds.set(i.k, o);
    }
    return { it, kinds, Q, cnt };
  };
  const seen = r => r && r.y > -r.h && r.y < vh,
    send = (i, a, b, els, wait = 0, bump = null) => {
      // one thing, from a to b
      const A = { x: a.x + a.w / 2, y: a.y + a.h / 2 },
        B = { x: b.x + b.w / 2, y: b.y + b.h / 2 },
        d = document.createElement('div'),
        dx = A.x - B.x,
        dy = A.y - B.y,
        k = clamp(Math.max(a.w, a.h) / Math.max(b.w, b.h), 0.4, 2.6),
        lift = Math.min(46, 12 + hyp(dx, dy) * 0.1);
      d.className = 'flyb blt';
      d.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;
      d.innerHTML = art(i);
      document.body.append(d);
      els.forEach(e => e.classList.add('fly1'));
      const an = d.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(${k})` },
          { transform: `translate(${dx * 0.5}px,${dy * 0.5 - lift}px) scale(${((1 + k) / 2) * 1.12})`, offset: 0.48 },
          { transform: 'none' }
        ],
        { duration: clamp(260 + hyp(dx, dy) * 0.28, 300, 460), delay: wait, easing: EASE3, fill: 'both' }
      );
      let over = 0;
      const end = () => {
        if (over++) return;
        d.remove();
        for (const e of bump ? [bump] : els) {
          e.classList.remove('fly1');
          e.animate?.(
            [
              { transform: 'scale(1.1)', filter: 'brightness(1.45)' },
              { transform: 'none', filter: 'none' }
            ],
            { duration: 190, easing: 'ease-out' }
          );
        }
      };
      an.onfinish = end;
      setTimeout(end, 700 + wait);
    };
  const r0 = render;
  render = () => {
    const was = calm || flyD ? null : look(),
      dr = DROP && performance.now() - DROP.t < 400 ? DROP : null;
    DROP = null;
    r0();
    if (!was) return;
    const now = look();
    if (!now) return;
    let n = 0,
      m = 0;
    if (view?.t === 'chest') {
      const lid = q => (q === 'inv' ? 'chest' : 'inv');
      let k = 0;
      for (const [gk, b] of now.cnt) {
        const w = gk.slice(0, gk.indexOf('|')),
          id = gk.slice(gk.indexOf('|') + 1),
          o = was.cnt.get(gk),
          a = was.cnt.get(lid(w) + '|' + id),
          left = now.cnt.get(lid(w) + '|' + id)?.n || 0;
        if (!a || a.n <= left || b.n <= (o?.n || 0) || k > 30) continue;
        const fit = q => ({ ...q, y: clamp(q.y, -q.h * 0.5, vh - q.h * 0.5) });
        send(b.i, fit(a.at), fit(b.at), o ? [] : [b.e], k++ * 26, o ? b.e : null);
      }
      if (k) foley('cloth', 0.35);
      return;
    }
    for (const [key, b] of now.it) {
      const mine = dr && (dr.i === b.i || (!b.i.id && dr.i.k === b.i.k && !dr.i.id)),
        a = was.it.get(key) || (mine ? { at: dr.at, w: '' } : null);
      if (!a || (a.w !== b.w && n > 7)) continue;
      if (a.w === b.w && b.w[0] !== 'e') {
        const f = mine ? dr.at : a.at,
          dx = f.x + f.w / 2 - b.at.x - b.at.w / 2,
          dy = f.y + f.h / 2 - b.at.y - b.at.h / 2;
        if (
          hyp(dx, dy) < 3 ||
          m > 70 ||
          !seen(b.at) ||
          (!mine && b.e.getAnimations?.().some(q => !(q instanceof CSSTransition)))
        )
          continue;
        if (mine) for (const q of b.e.getAnimations?.() || []) q.cancel();
        m++;
        if (mine) b.e.style.zIndex = 5;
        const an = b.e.animate(
          [{ transform: `translate(${dx}px,${dy}px)${mine ? ' scale(1.08)' : ''}` }, { transform: 'none' }],
          { duration: clamp(170 + hyp(dx, dy) * 0.35, 190, 330), easing: EASE3 }
        );
        if (mine)
          an.onfinish = () => {
            b.e.style.zIndex = '';
          };
        continue;
      }
      if (a.w === b.w) continue;
      if (!seen(a.at) || !seen(b.at)) continue;
      send(b.i, mine ? dr.at : a.at, b.at, [b.e], n++ * 40);
    }
    now.Q.forEach((q, j) => {
      const o = WAS[j];
      if (!q || !was.Q[j] || o === q.k) return;
      const it = k => ({ k, n: 1 });
      if (q.k) {
        const p = WAS.indexOf(q.k),
          a = dr && dr.i.k === q.k ? dr.at : p >= 0 ? was.Q[p].at : was.kinds.get(q.k)?.at;
        if (seen(a)) send(it(q.k), a, q.at, q.in, n++ * 40);
      }
      if (o && !G.quick.includes(o)) {
        const t = now.kinds.get(o);
        if (t && seen(t.at)) send(it(o), was.Q[j].at, t.at, [t.e], n++ * 40);
      }
    });
    WAS = [...G.quick];
  };
  let WAS = [];
  const p0 = openPanel;
  openPanel = (...a) => {
    WAS = G ? [...G.quick] : [];
    p0(...a);
    WAS = G ? [...G.quick] : [];
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.fly1{visibility:hidden!important;transition:none!important}.blt{z-index:60;filter:drop-shadow(0 8px 7px #000a)}.blt>*{width:100%;height:100%}</style>'
);
