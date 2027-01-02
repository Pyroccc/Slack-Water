// Slack Water: menus come and go softly, the pack swings up to you and back, and what you loot flies to your hands.
const MENUS = ['panel', 'gearm', 'saves', 'limbs', 'tut', 'keep', 'tcard', 'tip', 'schp'],
  CLOSE_MS = 130;
let LOOTFLY = 0;
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>[hidden].closing.closing{display:var(--cd)!important;pointer-events:none!important}[hidden].closing.closing *{pointer-events:none!important}.flyb{position:fixed;pointer-events:none!important;z-index:40;will-change:transform,opacity;margin:0!important}.flyb *{pointer-events:none!important}.flyb .art,.flyb svg,.flyb img{width:100%;height:100%;object-fit:contain}.flyb.pk{display:grid;place-items:center;filter:drop-shadow(0 16px 20px #000c)}</style>'
);
for (const id of MENUS) {
  // the code still flips hidden, so everything that asks "is it open" gets the true answer at once
  const e = document.getElementById(id);
  if (!e || !e.animate) continue;
  let open = !e.hidden,
    an = null,
    n = 0,
    mp = 0;
  const POP = id === 'panel' ? () => mp : () => 0;
  if (open) e.style.setProperty('--cd', getComputedStyle(e).display);
  new MutationObserver(() => {
    const now = !e.hidden;
    if (now === open) return;
    open = now;
    if (now && id === 'panel') mp = !calm && G && document.body.className !== 'title' && fullMap() ? 1 : 0;
    const from = an ? +getComputedStyle(e).opacity : null;
    an?.cancel();
    an = null;
    n++;
    e.classList.remove('closing');
    if (calm || document.hidden) return;
    if (now) {
      e.style.setProperty('--cd', getComputedStyle(e).display);
      if (POP()) {
        an = e.animate(
          [
            { opacity: 0, transform: 'scale(.12)', borderRadius: '26px' },
            { opacity: 1, offset: 0.55 },
            { opacity: 1, transform: 'scale(1)', borderRadius: '0px' }
          ],
          { duration: 340, easing: 'cubic-bezier(.2,.75,.25,1)' }
        );
        an.onfinish = () => {
          an = null;
        };
        return;
      }
      an = e.animate([{ opacity: from ?? 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
      an.onfinish = () => {
        an = null;
      };
      return;
    }
    if (document.body.className === 'title' && id === 'panel') return;
    const me = n,
      pop = POP(),
      ms = pop ? 280 : LOOTFLY ? 260 : CLOSE_MS;
    e.classList.add('closing');
    an = e.animate(
      pop
        ? [
            { opacity: from ?? 1, transform: 'scale(1)', borderRadius: '0px' },
            { opacity: 0.85, offset: 0.5 },
            { opacity: 0, transform: 'scale(.12)', borderRadius: '26px' }
          ]
        : [{ opacity: from ?? 1 }, { opacity: 0 }],
      {
        duration: ms,
        easing: pop ? 'cubic-bezier(.5,0,.75,.35)' : LOOTFLY ? 'ease-in-out' : 'ease-in',
        fill: 'forwards'
      }
    );
    const end = () => {
      if (me !== n) return;
      n++;
      an?.cancel();
      an = null;
      e.classList.remove('closing');
    };
    an.onfinish = end;
    setTimeout(end, ms + 80);
  }).observe(e, { attributes: true, attributeFilter: ['hidden'] });
}
{
  // and it is said once when the first menu opens and when the last one closes; going from one to another says nothing
  let L = [],
    open = false;
  const seen = new MutationObserver(() => {
    const e = L.find(m => !m.hidden);
    if (!!e === open) return;
    open = !!e;
    eventBus.emit('audio:event', { name: 'ui:menu_open', menu_id: e?.id || '', open });
  });
  addEventListener('DOMContentLoaded', () => {
    // later scripts bring menus of their own
    L = ['panel', 'gearm', 'saves', 'limbs', 'tut', 'keep', 'news']
      .map(id => document.getElementById(id))
      .filter(Boolean);
    for (const e of L) seen.observe(e, { attributes: true, attributeFilter: ['hidden'] });
  });
}
const bodyAt = () => {
  const p = toScreen(G.x, G.y, 26);
  return [clamp(p[0], 30, vw - 30), clamp(p[1], 30, vh - 30)];
};
function packSwing(up) {
  // the pack you wear, swung round to the front, or thrown back over the shoulder
  if (calm || !G || !document.body.animate) return;
  document.querySelectorAll('.flyb.pk').forEach(e => e.remove());
  const s = Math.min(vw, vh) * 0.62,
    d = document.createElement('div'),
    [x, y] = bodyAt(),
    k = G.back?.k || Object.keys(PACKS)[0];
  d.className = 'flyb pk';
  d.style.cssText = `left:${vw / 2 - s / 2}px;top:${vh / 2 - s / 2}px;width:${s}px;height:${s}px`;
  try {
    d.innerHTML = art(G.back || { k, pack: 1 });
  } catch {
    return;
  }
  document.body.append(d);
  const dx = x - vw / 2,
    dy = y - vh / 2,
    far = `translate(${dx}px,${dy}px) rotate(-24deg) scale(.1)`,
    mid = `translate(${dx * 0.25}px,${dy * 0.25 + vh * 0.03}px) rotate(5deg) scale(.86)`,
    near = 'translate(0,0) rotate(0) scale(1.75)';
  const f = up
    ? [
        { transform: far, opacity: 0 },
        { transform: far, opacity: 1, offset: 0.08, easing: 'cubic-bezier(.3,.1,.3,1)' },
        { transform: mid, opacity: 1, offset: 0.6, easing: 'ease-in' },
        { transform: near, opacity: 0 }
      ]
    : [
        { transform: near, opacity: 0, easing: 'ease-out' },
        { transform: mid, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.5,0,.7,.4)' },
        { transform: far, opacity: 0.9, offset: 0.94 },
        { transform: far, opacity: 0 }
      ];
  const a = d.animate(f, { duration: up ? 330 : 290, fill: 'both' });
  a.onfinish = () => d.remove();
  setTimeout(() => d.remove(), 500);
}
{
  const o0 = openPanel;
  openPanel = (v, t) => {
    const was = $('#panel').hidden;
    o0(v, t);
    if (was && !$('#panel').hidden && !view && tab === 'pack') packSwing(1);
  };
  const c0 = closePanel;
  closePanel = () => {
    const was = !$('#panel').hidden && !view && tab === 'pack';
    c0();
    if (was && $('#panel').hidden && !G.dead) packSwing(0);
  };
}
{
  let PV = null,
    PT_ = '';
  const r0 = render;
  render = () => {
    const P = $('#panel'),
      was = !P.hidden,
      t = view ? view.t : tab;
    r0();
    if (was && !P.hidden && !calm && (t !== PT_ || (view !== PV && t !== PT_)))
      $('#pb').animate?.([{ opacity: 0.15 }, { opacity: 1 }], { duration: 130, easing: 'ease-out' });
    PT_ = t;
    PV = view;
  };
}
// ---------- loot in flight
let flyD = 0;
const flyOne = (g, x, y, k, ms, wait, done) => {
  const { d, at } = g,
    dx = x - at.x - at.w / 2,
    dy = y - at.y - at.h / 2;
  document.body.append(d);
  const lift = Math.min(70, 24 + Math.abs(dx) * 0.12);
  const a = d.animate(
    [
      { transform: 'none', opacity: 1, easing: 'ease-out' },
      {
        transform: `translate(${dx * 0.12}px,${dy * 0.12 - lift * 0.5}px) scale(1.12)`,
        opacity: 1,
        offset: 0.25,
        easing: 'cubic-bezier(.5,.05,.8,.6)'
      },
      {
        transform: `translate(${dx * 0.72}px,${dy * 0.72 - lift * 0.3}px) scale(${0.45 + k * 0.5})`,
        opacity: 1,
        offset: 0.8
      },
      { transform: `translate(${dx}px,${dy}px) scale(${k})`, opacity: k > 0.3 ? 1 : 0.1 }
    ],
    { duration: ms, delay: wait, fill: 'both' }
  );
  const end = () => {
    if (!d.isConnected) return;
    d.remove();
    done?.();
  };
  a.onfinish = end;
  setTimeout(end, ms + wait + 120);
};
for (const n of ['loot', 'loot1', 'lootall', 'lootammo']) {
  const f0 = ACT[n];
  if (!f0) continue;
  ACT[n] = (...q) => {
    const c = view?.c,
      P = $('#panel');
    if (calm || flyD || !c?.inv || view.t !== 'loot' || LSTRIP || P.hidden) return f0(...q);
    const was = [...c.inv],
      got = [];
    for (const e of P.querySelectorAll('.grid[data-g="loot"] .ci')) {
      const r = REG[e.dataset.n];
      if (r?.i) {
        const at = inPanel(e);
        if (at.y > -at.h && at.y < vh) got.push({ e, i: r.i, k: r.i.k, id: r.i.id, at, html: e.innerHTML });
      }
    }
    flyD++;
    LOOTFLY = 1;
    let r;
    try {
      r = f0(...q);
    } finally {
      flyD--;
    }
    setTimeout(() => {
      LOOTFLY = 0;
    }, 0);
    const left = new Set(c.inv),
      took = got.filter(g => was.includes(g.i) && !left.has(g.i)).slice(0, 24);
    for (const g of took) {
      const d = (g.d = document.createElement('div'));
      d.className = 'flyb';
      d.style.cssText = `left:${g.at.x}px;top:${g.at.y}px;width:${g.at.w}px;height:${g.at.h}px`;
      try {
        d.innerHTML = art(g.i);
      } catch {
        d.innerHTML = g.html;
      }
    }
    if (P.hidden) {
      const [x, y] = bodyAt(),
        step = Math.min(28, 260 / Math.max(1, took.length));
      took.forEach((g, n) => {
        g.e.style.visibility = 'hidden';
        flyOne(g, x, y, 0.16, 330, n * step);
      });
      if (took.length) setTimeout(() => foley('cloth', 0.35), 300);
    } // while the bag stays open, belt.js carries them across
    return r;
  };
}

// he gets down to what he searches, then the bag opens; he is back on his feet as the screen clears
{
  stepWorld.after(dt => {
    poseTick(dt);
  });
  const d0 = doUse;
  doUse = () => {
    if (kneel) return;
    if (running && !using && !stance && !calm) {
      const o = interact();
      if (o && KNEELS.has(o.t) && !(o.t === 'loot' && o.c?.skin && bestKnife())) {
        G.ang = Math.atan2((o.y ?? o.c?.y ?? G.y) - G.y, (o.x ?? o.c?.x ?? G.x) - G.x) || G.ang;
        foley('cloth', 0.3);
        kneel = { t: 0, f: d0 };
        return;
      }
    }
    d0();
  };
}
