// Slack Water: things come to pieces where they lie, the parts turn up where the thing was, and the page settles to its new size.
const EASE = 'cubic-bezier(.22,.8,.26,1)';
let BROKEN = [],
  APN = 0;
{
  const s0 = ACT.strip;
  ACT.strip = v => {
    const i = find(v),
      n = i?.n;
    s0(v);
    if (i && (i.id ? !G.inv.includes(i) : (i.n ?? 0) !== n || !G.inv.includes(i))) BROKEN.push(i);
  };
}
const inPanel = e => {
  let x = 0,
    y = 0;
  const P = $('#panel'),
    u = P.currentCSSZoom || 1,
    z = q => (q.currentCSSZoom || u) / u; // a page scaled to fill a big monitor counts its own pixels, not the panel's
  for (let q = e; q && q !== P; q = q.offsetParent) {
    x += (q.offsetLeft + (q === e ? 0 : q.clientLeft)) * z(q);
    y += (q.offsetTop + (q === e ? 0 : q.clientTop)) * z(q);
  }
  for (let q = e.parentNode; q && q !== P; q = q.parentNode) {
    x -= (q.scrollLeft || 0) * z(q);
    y -= (q.scrollTop || 0) * z(q);
  }
  return { x, y, w: e.offsetWidth * z(e), h: e.offsetHeight * z(e) };
}; // measured in the page's own space, so a turned screen does not matter
const cellKey = r => r.src + '|' + (r.i.id || r.i.k + (['loot', 'inv', 'chest', 'shop'].includes(r.src) ? '' : r.idx));
function layNow() {
  // where everything is before the page is written again
  const P = $('#panel'),
    S = { view, tab, cells: new Map(), grids: {}, secs: [], msg: 0 };
  if (!P || P.hidden) return null;
  for (const e of P.querySelectorAll('.grid .ci')) {
    const r = REG[e.dataset.n];
    if (r?.i)
      S.cells.set(cellKey(r), {
        e,
        i: r.i,
        src: r.src,
        n: r.i.n,
        l: e.offsetLeft,
        t: e.offsetTop,
        w: e.offsetWidth,
        h: e.offsetHeight
      });
  }
  for (const g of P.querySelectorAll('.grid')) S.grids[g.dataset.g] = [g.offsetWidth, g.offsetHeight, inPanel(g)];
  S.secs = [...P.querySelectorAll('.lt_>section')].map(e => e.offsetWidth);
  const m = P.querySelector('.msg');
  if (m) {
    const c = getComputedStyle(m);
    S.msg = m.offsetHeight + parseFloat(c.marginTop) + parseFloat(c.marginBottom);
  }
  if (BROKEN.length)
    for (const c of S.cells.values())
      if (BROKEN.some(b => b === c.i || (b.id && b.id === c.i.id) || (!b.id && b.k === c.i.k))) c.at = inPanel(c.e);
  return S;
}
function shatter(c, wait, slide = 0) {
  // the picture is cut into uneven pieces that crack, part and drop
  const { x, y, w, h } = c.at,
    P = $('#panel'),
    nx = clamp(Math.round(w / 24), 2, 5),
    ny = clamp(Math.round(h / 24), 2, 5),
    J = (a, n) => (a === 0 || a === n ? 0 : R(-0.3, 0.3)),
    pt = [],
    box = document.createElement('div');
  box.className = 'apb';
  box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const T = 620;
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) pt.push([((i + J(i, nx)) * w) / nx, ((j + J(j, ny)) * h) / ny]);
  const at = (i, j) => pt[j * (nx + 1) + i],
    src = c.e.cloneNode(true);
  src.removeAttribute('data-n');
  src.className = 'aps ' + src.className.replace(/\b(sel|pf|on|mt)\b/g, '');
  src.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;margin:0;transform:none`;
  const tris = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (nx * ny < 13 && rnd() < 0.55)
        rnd() < 0.5
          ? tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]])
          : tris.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]);
      else tris.push(q);
    }
  for (const t of tris) {
    if (APN > 150) break;
    APN++;
    const d = document.createElement('div'),
      mx = t.reduce((a, p) => a + p[0], 0) / t.length,
      my = t.reduce((a, p) => a + p[1], 0) / t.length,
      dx = (mx - w / 2) / w,
      dy = (my - h / 2) / h,
      o = `${mx}px ${my}px`;
    d.style.cssText = `position:absolute;inset:0;clip-path:polygon(${t.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')});transform-origin:${o}`;
    d.append(src.cloneNode(true));
    box.append(d);
    const s = R(0.8, 1.25),
      a = R(-50, 50);
    d.animate(
      [
        { transform: 'none', opacity: 1, offset: 0 },
        { transform: `translate(${dx * 3}px,${dy * 3}px) rotate(${a * 0.04}deg)`, opacity: 1, offset: 0.16 },
        {
          transform: `translate(${dx * 5}px,${dy * 5}px) rotate(${a * 0.07}deg)`,
          opacity: 1,
          offset: 0.3,
          easing: 'cubic-bezier(.2,.6,.5,1)'
        },
        {
          transform: `translate(${dx * w * 0.62 * s + R(-5, 5)}px,${dy * h * 0.5 * s - 4}px) rotate(${a * 0.6}deg)`,
          opacity: 0.95,
          offset: 0.62,
          easing: 'ease-in'
        },
        {
          transform: `translate(${dx * w * 0.8 * s}px,${dy * h * 0.6 * s + 22}px) rotate(${a}deg) scale(.72)`,
          opacity: 0,
          offset: 1
        }
      ],
      { duration: T, delay: wait, fill: 'both' }
    );
  }
  P.append(box);
  if (Math.abs(slide) > 1)
    box.animate([{ transform: 'none' }, { transform: `translateY(${slide}px)` }], {
      duration: 300,
      delay: 120,
      easing: EASE,
      fill: 'forwards'
    });
  setTimeout(
    () => {
      box.remove();
      APN = Math.max(0, APN - tris.length);
    },
    T + wait + 60
  );
}
// each part you get out of it leaves the wreck and drops on its own stack; the stack counts up as they land
const toStack = hookable(function toStack(gone, e, i, n, fresh) {
  const b = inPanel(e),
    u = e.querySelector('u'),
    full = u?.textContent,
    c = Math.min(n, gone.length > 1 ? 4 : 3),
    S_ = Math.min(b.w, b.h, 46);
  let left = c;
  if (fresh) e.style.opacity = 0;
  else if (u && i.n > n) u.textContent = i.n - n;
  for (let k = 0; k < c; k++) {
    const g = gone[k % Math.min(gone.length, 8)],
      d = document.createElement('div'),
      tx = clamp(b.x + b.w / 2, 10, vw - 10),
      ty = clamp(b.y + b.h / 2, 24, vh - 24),
      sx = g.at.x + g.at.w / 2 + R(-0.25, 0.25) * g.at.w,
      sy = clamp(g.at.y + g.at.h / 2, 0, vh) + R(-0.2, 0.2) * g.at.h,
      dx = sx - tx,
      dy = sy - ty,
      a = R(-60, 60),
      hop = 18 + Math.min(44, Math.abs(dx) * 0.1);
    d.className = 'flyb blt';
    d.style.cssText = `left:${tx - S_ / 2}px;top:${ty - S_ / 2}px;width:${S_}px;height:${S_}px`;
    d.innerHTML = art({ ...i, n: 1 });
    document.body.append(d);
    const wait = 170 + k * 75 + R(0, 50),
      ms = clamp(330 + hyp(dx, dy) * 0.3, 360, 560),
      an = d.animate(
        [
          { transform: `translate(${dx}px,${dy}px) rotate(${a}deg) scale(.3)`, opacity: 0, easing: 'ease-out' },
          {
            transform: `translate(${dx + R(-12, 12)}px,${dy - hop}px) rotate(${a * 0.6}deg) scale(.95)`,
            opacity: 1,
            offset: 0.32,
            easing: 'cubic-bezier(.45,0,.4,1)'
          },
          { transform: 'rotate(0deg) scale(.8)', opacity: 1 }
        ],
        { duration: ms, delay: wait, fill: 'both' }
      );
    let over = 0;
    const end = () => {
      if (over++) return;
      d.remove();
      left--;
      e.style.opacity = '';
      if (u) u.textContent = left ? i.n - Math.floor((n * left) / c) : full;
      if (e.isConnected)
        e.animate?.(
          [
            { transform: 'scale(1.13)', filter: 'brightness(1.5)' },
            { transform: 'none', filter: 'none' }
          ],
          { duration: 170, easing: 'ease-out' }
        );
      if (k === 0 || k === c - 1) foley('tap', 0.5);
    };
    an.onfinish = end;
    setTimeout(end, ms + wait + 150);
  }
});
{
  const r0 = render;
  render = () => {
    const A = layNow(),
      broke = BROKEN;
    BROKEN = [];
    r0();
    const P = $('#panel');
    if (!A || calm || P.hidden || A.view !== view || A.tab !== tab || !P.animate) return;
    const srt = typeof SORTED !== 'undefined' && SORTED;
    SORTED = 0;
    let sn = 0;
    const opt = { duration: srt ? 430 : 300, easing: srt ? 'cubic-bezier(.45,.05,.2,1)' : EASE },
      gone = [...A.cells.values()].filter(c => c.at && broke.length);

    gone.slice(0, 8).forEach((c, k) => {
      const g = P.querySelector(`.grid[data-g="${c.src}"]`),
        o = A.grids[c.src];
      shatter(c, k * 45, g && o ? inPanel(g).y - o[2].y : 0);
    });
    if (gone.length) opt.delay = 120;
    opt.fill = 'backwards';
    {
      const m = P.querySelector('.msg');
      if (m && !A.msg)
        m.animate(
          [
            {
              height: 0,
              marginTop: 0,
              marginBottom: 0,
              paddingTop: 0,
              paddingBottom: 0,
              opacity: 0,
              overflow: 'hidden'
            },
            { height: m.offsetHeight + 'px', opacity: 1, overflow: 'hidden' }
          ],
          opt
        );
      else if (!m && A.msg) $('#pb').firstElementChild?.animate([{ marginTop: A.msg + 'px' }, {}], opt);
    }
    const secs = [...P.querySelectorAll('.lt_>section')];
    secs.forEach((e, k) => {
      const o = A.secs[k],
        n = e.offsetWidth;
      if (o && Math.abs(o - n) > 2) e.animate([{ width: o + 'px' }, { width: n + 'px' }], opt);
    });
    for (const g of P.querySelectorAll('.grid')) {
      const o = A.grids[g.dataset.g];
      if (!o) continue;
      const w = g.offsetWidth,
        h = g.offsetHeight;
      if (Math.abs(o[0] - w) > 2 || Math.abs(o[1] - h) > 2)
        g.animate(
          [
            { width: o[0] + 'px', height: o[1] + 'px' },
            { width: w + 'px', height: h + 'px' }
          ],
          opt
        );

      for (const e of g.querySelectorAll('.ci')) {
        const r = REG[e.dataset.n];
        if (!r?.i) continue;
        const q = A.cells.get(cellKey(r)),
          l = e.offsetLeft,
          t = e.offsetTop,
          cw = e.offsetWidth;
        if (q) {
          const dx = q.l - l,
            dy = q.t - t,
            k = q.w / cw;
          if (Math.abs(dx) + Math.abs(dy) > 2 || Math.abs(k - 1) > 0.03)
            e.animate(
              [
                { transform: `translate(${dx}px,${dy}px) scale(${k})`, transformOrigin: '0 0' },
                { transform: 'none', transformOrigin: '0 0' }
              ],
              srt ? { ...opt, delay: Math.min(170, sn++ * 9) } : opt
            );
          if (gone.length && (r.i.n || 1) > (q.n ?? 1)) toStack(gone, e, r.i, (r.i.n || 1) - (q.n ?? 1), 0);
        } else if (gone.length) toStack(gone, e, r.i, r.i.n || 1, 1);
      }
    }
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.apb{position:absolute;z-index:30;pointer-events:none}.apb .aps{pointer-events:none;box-shadow:none!important;animation:none!important}</style>'
);
