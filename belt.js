// Slack Water: the one place that moves things between your hands, your body, your belt, the pack and a chest. Each thing
// has one picture in the air at most. Pick it up again halfway and it turns round from where it is.
let DROP = null; // what a hand just let go of, and where
const FLIGHTS = new Map();
const dropAt = i => {
  const d = DROP && performance.now() - DROP.t < 400 ? DROP : null;
  return d && (d.i === i || (!i.id && !d.i.id && d.i.k === i.k)) ? d.at : null;
};
const artBox = (e, i) => {
  // where the picture itself is drawn. The frame round it is another shape in the pack than on the body
  const b = inPanel(e),
    p = e.querySelector('.art'),
    z = b.w / (e.offsetWidth || 1),
    [w, h] = sizeOf(i);
  let { x, y, w: W_, h: H_ } = b;
  for (const q of [e, p]) {
    if (!q) continue;
    const c = getComputedStyle(q),
      [t, r, o, l] = ['Top', 'Right', 'Bottom', 'Left'].map(s => (parseFloat(c['padding' + s]) || 0) * z);
    x += l;
    y += t;
    W_ -= l + r;
    H_ -= t + o;
  }
  const k = Math.max(0.01, Math.min(W_ / w, H_ / h));
  return { x: x + W_ / 2, y: y + H_ / 2, w: w * k, h: h * k, z };
};
{
  addEventListener(
    'pointerup',
    () => {
      if (!drag?.on || !drag.g) return;
      // the ghost is moved by a transform, which its offsets know nothing about
      const w = drag.g.offsetWidth,
        h = drag.g.offsetHeight,
        x = drag.x - drag.ox + w / 2,
        y = drag.y - drag.oy - (drag.touch ? 26 : 0) + h / 2;
      DROP = { i: drag.r.i, at: { x, y, w, h, on: 1 }, t: performance.now() };
    },
    true
  );
  const look = () => {
    // where every thing is, by what it is
    const P = $('#panel'),
      it = new Map(),
      cnt = new Map(),
      Q = [],
      clips = new Map();
    if (P.hidden || !P.querySelector('.eq,.wrn,.grid[data-g]')) return null;
    const put = (e, i, w) => {
        const s = e.closest('.gs') || $('#pb'),
          c = clips.get(s) || inPanel(s),
          at = artBox(e, i);
        clips.set(s, c);
        at.on = at.x > c.x && at.x < c.x + c.w && at.y > c.y && at.y < c.y + c.h;
        at.edge = { x: clamp(at.x, c.x, c.x + c.w), y: clamp(at.y, c.y + 12, Math.max(c.y + 12, c.y + c.h - 12)) };
        return { e, i, w, at };
      },
      took = {};
    for (const e of P.querySelectorAll('.eq .slot[data-slot],.wrn .slot[data-slot]')) {
      const id = e.dataset.slot;
      if (id[0] === 'q') {
        const k = G.quick[+id[1]];
        Q[+id[1]] = put(e, { k: k || 'bandage' }, id);
        continue;
      }
      const n = (took[id] = (took[id] ?? -1) + 1),
        c = e.querySelector('.ci'),
        i = c && REG[c.dataset.n]?.i;
      if (i) it.set(i.id || i, put(c, i, 'eq' + id + n));
    }
    for (const c of P.querySelectorAll('.grid[data-g] .ci')) {
      const i = REG[c.dataset.n]?.i,
        w = c.closest('.grid').dataset.g;
      if (!i || !['inv', 'stash', 'chest', 'loot'].includes(w)) continue;
      const o = put(c, i, w),
        gk = w + '|' + i.k;
      if (!it.has(i.id || i)) it.set(i.id || i, o);
      if (i.id) continue;
      const had = cnt.get(gk);
      if (had) had.n += i.n || 1;
      else cnt.set(gk, { ...o, n: i.n || 1 });
    }
    return { it, cnt, Q };
  };
  const ground = f => {
      if (FLIGHTS.get(f.key) === f) FLIGHTS.delete(f.key);
      f.an.cancel();
      f.d.remove();
      if (f.hide) f.hide.classList.remove('fly1');
    },
    aloft = f => {
      const P = boxOf($('#panel')),
        b = boxOf(f.d);
      return { x: b.left - P.left + b.width / 2, y: b.top - P.top + b.height / 2, w: b.width, h: b.height, on: 1 };
    },
    goOn = (key, u, b) => {
      // the page was written again under it: carry on to the same place, or bend toward where that place is now
      const f = u.f;
      if (f.w === b.w && hyp(f.to.x - b.at.x, f.to.y - b.at.y) < 2) {
        f.hide = b.e;
        b.e.classList.add('fly1');
      } else send(b.i, key, u.at, b, { ms: f.w === b.w ? Math.max(200, f.end - performance.now()) : 0 });
    };
  let loose = 0;
  // one thing, from a to b. hide: nothing else of it may show until it lands
  const send = (i, key, a, b, { hide = 1, wait = 0, ms = 0 } = {}) => {
    if (!a.on) {
      // it was somewhere you could not see: it shows up in place, and never flies in off the edge
      if (b.at.on && hide)
        b.e.querySelector('.art')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      return;
    }
    const old = hide && FLIGHTS.get(key);
    if (old) ground(old);
    const d = document.createElement('div'),
      B = b.at.on ? b.at : { ...b.at, ...b.at.edge }, // bound for a row below the fold: it fades out at the edge
      dx = a.x - B.x,
      dy = a.y - B.y,
      far = hyp(dx, dy);
    d.className = 'swf';
    d.dataset.i = key;
    d.style.cssText = `left:${B.x - B.w / 2}px;top:${B.y - B.h / 2}px;width:${B.w}px;height:${B.h}px`;
    d.innerHTML = art(i);
    $('#panel').append(d);
    if (hide) b.e.classList.add('fly1');
    const T = ms || clamp(240 + far * 0.24, 260, 460),
      an = d.animate([{ transform: `translate(${dx}px,${dy}px) scale(${a.w / B.w})` }, { transform: 'none' }], {
        duration: T,
        delay: wait,
        easing: ms ? 'cubic-bezier(.2,.6,.3,1)' : 'cubic-bezier(.4,0,.2,1)',
        fill: 'both'
      }),
      f = {
        key: hide ? key : 'loose' + loose++,
        d,
        an,
        w: b.w,
        hide: hide && b.e,
        to: b.at,
        end: performance.now() + T + wait
      },
      land = () => {
        if (FLIGHTS.get(f.key) !== f) return;
        ground(f);
        if (f.hide)
          f.hide
            .closest('.slot')
            ?.animate([{ boxShadow: 'inset 0 0 0 2px #9fe0b4,0 0 14px #9fe0b466' }, {}], {
              duration: 320,
              easing: 'ease-out'
            });
      };
    if (!b.at.on)
      d.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], {
        duration: T,
        delay: wait,
        fill: 'both'
      });
    FLIGHTS.set(f.key, f);
    an.onfinish = land;
    setTimeout(land, T + wait + 150);
  };
  let WAS = [],
    SHOWN = new Map(); // how many of each the page last showed. The things themselves have already changed by the time it is written again
  const r0 = render;
  render = () => {
    const was = calm ? null : look(),
      air = new Map(),
      q0 = WAS;
    for (const f of [...FLIGHTS.values()]) {
      if (!was) ground(f);
      else if (f.hide) air.set(f.key, { f, at: aloft(f) });
    }
    r0();
    WAS = [...G.quick];
    const now = calm ? null : look(),
      had_ = gk => SHOWN.get(gk) || 0,
      count_ = gk => now.cnt.get(gk)?.n || 0;
    if (!now || !was) {
      for (const f of [...FLIGHTS.values()]) ground(f);
      DROP = null;
      SHOWN = new Map([...(now?.cnt || [])].map(([gk, o]) => [gk, o.n]));
      return;
    }
    let n = 0;
    const many = [...now.it].filter(([k, b]) => was.it.has(k) && was.it.get(k).w !== b.w).length > 4,
      turn = () => (many ? Math.min(260, n++ * 22) : 0);
    for (const [key, b] of now.it) {
      const up = air.get(key),
        had = was.it.get(key),
        hand = DROP?.i === b.i && dropAt(b.i);
      if (up && !hand) {
        goOn(key, up, b);
        continue;
      }
      if (had && had.w !== b.w) {
        send(b.i, key, hand || had.at, b, { wait: turn() });
        continue;
      }
      if (!had || b.w[0] === 'e' || !hand) continue;
      // let go over another square of the same bag: it settles in from the hand
      const dx = (hand.x - b.at.x) / b.at.z,
        dy = (hand.y - b.at.y) / b.at.z;
      if (!b.at.on || hyp(dx, dy) < 2) continue;
      for (const q of b.e.getAnimations?.() || []) q.cancel();
      b.e.style.zIndex = 5;
      b.e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
        duration: clamp(150 + hyp(dx, dy) * 0.3, 160, 300),
        easing: 'cubic-bezier(.3,.05,.2,1)'
      }).onfinish = () => {
        b.e.style.zIndex = '';
      };
    }
    if (view?.t === 'chest' || view?.t === 'loot') {
      // things that stack have no name of their own: fewer on that side and more on this one means they crossed
      let k = 0;
      for (const [gk, b] of now.cnt) {
        const other = (b.w === 'inv' ? view.t : 'inv') + '|' + b.i.k,
          a = was.cnt.get(other);
        if (was.it.has(b.i) && was.it.get(b.i).w !== b.w) continue;
        if (!a || had_(other) <= count_(other) || b.n <= had_(gk) || k > 30) continue;
        send(b.i, b.i, dropAt(b.i) || a.at, b, { hide: !had_(gk), wait: k++ * 22 });
      }
      if (k && view.t === 'chest') foley('cloth', 0.35);
    }
    now.Q.forEach((q, j) => {
      const k = G.quick[j],
        o = q0[j],
        it = k => ({ k, n: 1 }),
        up = air.get('q' + k);
      if (k && up) return goOn('q' + k, up, q);
      if (!was.Q[j] || !q0.length || o === k) return;
      if (k) {
        const p = q0.indexOf(k),
          a = dropAt(it(k)) || (p >= 0 ? was.Q[p]?.at : was.cnt.get('inv|' + k)?.at);
        if (a) send(it(k), 'q' + k, a, q);
      }
      const t = o && !G.quick.includes(o) && now.cnt.get('inv|' + o);
      if (t) send(it(o), 'q' + o, was.Q[j].at, t, { hide: 0 });
    });
    for (const u of air.values()) if (!u.f.hide?.isConnected) ground(u.f);
    SHOWN = new Map([...now.cnt].map(([gk, o]) => [gk, o.n]));
    DROP = null;
  };
  const p0 = openPanel;
  openPanel = (...a) => {
    for (const f of [...FLIGHTS.values()]) ground(f);
    DROP = null;
    WAS = G ? [...G.quick] : [];
    p0(...a);
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.fly1 .art,.q.fly1 u{visibility:hidden!important}.swf{position:absolute;z-index:31;pointer-events:none;will-change:transform}.swf .art{padding:0!important}</style>'
);
