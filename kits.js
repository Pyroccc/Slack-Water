// Slack Water: pick up a kit and it tells you what it can be used on right now. And menus turn like pages, not like light switches.
function kitJobs(i) {
  // buttons for everything this tool or kit could do with what you carry
  const k = i.k,
    t = ITEMS[k]?.t,
    own = [...G.guns, G.suit, G.head, ...G.inv].filter(Boolean),
    seen = new Set(),
    L = own.filter(o => o.id && !seen.has(o.id) && seen.add(o.id)),
    out = [],
    worn = o => (G.guns.includes(o) || G.suit === o || G.head === o ? '' : ', in your pack'),
    nm = o => nameOf(o) + worn(o),
    add = (a, l, v, x) => out.push(btn(a, l, v, x));
  let none = '';
  if (t === 'gk') {
    for (const g of L)
      if (g.gun && ITEMS[k].g >= Math.min(4, GUNS[g.k].g) && PK.some(p => canMend(g, p)))
        add('kitfix', `Repair ${nm(g)}, ${gunAvg(g)}%`, g.id, k);
    none = 'None of your guns needs this kit right now.';
  } else if (t === 'bk') {
    for (const g of L)
      if (g.gun && g.parts.barrel < 80) add('rebar', `Rework the barrel of ${nm(g)}, ${g.parts.barrel}%`, g.id);
    none = 'Every barrel you carry is at 80% or better.';
  } else if (t === 'sk') {
    for (const s of L) {
      if (s.suit && suitFix(s, k))
        add(
          'fix',
          `${{ sk1: 'Sew', sk2: 'Plate', ck: 'Re-tile', tuk: 'Touch up' }[k] || 'Overhaul'} ${nm(s)}, ${Math.round(s.cond)}%`,
          s.id,
          k
        );
      else if (s.hat && s.cond < 99.5 && (k === 'sk2' || (k === 'sk1' && HATS[s.k].g <= 2)))
        add('fix', `${k === 'sk1' ? 'Sew' : 'Plate'} ${nm(s)}, ${Math.round(s.cond)}%`, s.id, k);
    }
    none = 'Nothing you wear or carry needs this right now.';
  } else if (k === 'amk') {
    for (const a of G.inv)
      if (ITEMS[a.k]?.t === 'ammo' && a.n >= 10) add('strip', `Break 10 of ${nameOf(a)}, ${a.n} left`, a.k);
    none = 'You need at least ten rounds of one kind to break down.';
    if (i.cond < 1) return '<small class="bad">This kit is used up.</small>';
  } else if (k === 'batt') {
    if (G.torch < 99.5) add('torch', `Recharge the flashlight, ${Math.ceil(G.torch)}%`, k);
    none = 'Your flashlight is full.';
  } else if (k === 'tin') {
    for (const d of [...G.belt, ...G.inv]) if (d.drift && !d.tin) add('tinin', `Seal ${nameOf(d)}`, d.id);
    none = 'You are not carrying any loose drift.';
  } else return '';
  return out.length ? `<div class="kitj">${out.join('')}</div>` : `<small>${none}</small>`;
}
ACT.kitfix = (v, k) => {
  const g = find(v);
  if (!g?.gun) return;
  const mine = G.inv.filter(i => i.k === k),
    p = PK.filter(p => canMend(g, p)).sort((a, b) => g.parts[a] - g.parts[b])[0];
  if (!p || !mine.length) return;
  ACT.mend(v, p);
  if (!G.inv.some(i => sameId(i.id || i.k, sel))) sel = null;
};
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.kitj{display:flex;flex-direction:column;gap:7px;width:100%}.kitj button{width:100%;text-align:left;white-space:normal}</style>'
);
// ---------- turning the page
{
  const EASE2 = 'cubic-bezier(.22,.7,.25,1)',
    order = () => {
      const v = view?.t;
      if (!view) return ['tab', Object.keys(TABS).indexOf(tab)];
      const s = [...$('#pb').querySelectorAll('.seg button')],
        i = s.findIndex(b => b.classList.contains('on'));
      return [v, i];
    };
  let pk = '',
    pi = 0,
    pf = '',
    pc = new Set();
  const r0 = render;
  render = () => {
    const was = !$('#panel').hidden;
    r0();
    const P = $('#panel');
    if (P.hidden || !P.animate) {
      pk = '';
      return;
    }
    const [k, i] = order(),
      f =
        filt +
        '|' +
        (view?.mode || '') +
        '|' +
        (view?.sec ?? '') +
        '|' +
        (view?.cat ?? '') +
        '|' +
        (typeof mcat !== 'undefined' ? mcat : ''),
      same = was && pk === k,
      cells = [...P.querySelectorAll('.grid .ci')],
      key = c => {
        const r = REG[c.dataset.n];
        return r?.i ? (r.i.id || r.i.k) + '' : '';
      },
      now = new Set(cells.map(key)),
      full = P.classList.contains('fmap');
    if (!calm && same && !full && k !== 'loot') {
      const pb = $('#pb'),
        dir = Math.sign(i - pi),
        seg = pb.querySelector('.seg'),
        on = seg?.querySelector('.on');
      if (dir) {
        // another page of the same book: it comes in from the side you turned to, and what stays put stays put
        const root =
          k === 'tab'
            ? [...pb.children]
            : (() => {
                let e = seg;
                if (!e) return [...pb.children];
                const L = [];
                while (e && e !== pb) {
                  for (let s = e.nextElementSibling; s; s = s.nextElementSibling) L.push(s);
                  e = e.parentElement;
                }
                return L;
              })();
        for (const a of pb.getAnimations?.({ subtree: true }) || [])
          if (!(a instanceof CSSTransition) && !a.effect.target.closest('.flyb,.msg,.seg')) a.cancel();
        root.forEach((e, n) =>
          e.animate(
            [
              { opacity: 0, transform: `translateX(${dir * 34}px)` },
              { opacity: 1, transform: 'none' }
            ],
            { duration: 270, delay: Math.min(90, n * 22), easing: EASE2, fill: 'backwards' }
          )
        );
        on?.animate(
          [
            { opacity: 0.35, transform: 'scale(.97)' },
            { opacity: 1, transform: 'none' }
          ],
          { duration: 220, easing: 'ease-out' }
        );
        if (k === 'tab') $('#tabs .on')?.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200 });
      } else if (f !== pf) {
        let n = 0;
        for (const c of cells)
          if (!pc.has(key(c)))
            c.animate(
              [
                { opacity: 0, transform: 'scale(.82)' },
                { opacity: 1, transform: 'none' }
              ],
              { duration: 210, delay: Math.min(140, n++ * 9), easing: EASE2, fill: 'backwards' }
            );
        if (!cells.length)
          [...pb.querySelectorAll('.rec,.card,.cork>*,.jl')].slice(0, 40).forEach((e, n) =>
            e.animate(
              [
                { opacity: 0, transform: 'translateY(8px)' },
                { opacity: 1, transform: 'none' }
              ],
              { duration: 220, delay: Math.min(160, n * 16), easing: EASE2, fill: 'backwards' }
            )
          );
        P.querySelectorAll('.chips .on').forEach(e => e.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 180 }));
      }
    }
    pk = k;
    pi = i;
    pf = f;
    pc = now;
  };
}
// ---------- a second click on something for sale buys it
{
  let last = null,
    at = 0;
  $('#pb').addEventListener(
    'click',
    e => {
      const c = e.target.closest('.ci');
      if (!c || !view || !['trade', 'medic', 'smith'].includes(view.t) || e._bought) return;
      const r = REG[c.dataset.n];
      if (!r?.i || r.src === 'inv') {
        last = null;
        return;
      }
      const key = r.i.id || r.i.k,
        now = performance.now();
      if (last === key && now - at < 520) {
        last = null;
        const n = stockOf(view.f).indexOf(r.i);
        if (n >= 0 && shopSel !== n) {
          shopSel = n;
          render();
        }
        const b = $('#pb [data-a="buy"]:not(:disabled)');
        if (b) {
          e.stopImmediatePropagation();
          b.click();
        }
        return;
      }
      last = key;
      at = now;
      setTimeout(() => {
        at = Math.max(at, performance.now());
      }, 0);
    },
    true
  );
}
// the supply line: a card you claim is lifted off and carried to the right-hand end, and the others close the gap
{
  let had = new Map(),
    whose = '';
  const r0 = render;
  render = () => {
    r0();
    const line = view?.t === 'board' && $('#pb .cork.line'),
      now = new Map(),
      id = line ? view.f : '';
    if (line)
      for (const e of line.querySelectorAll('[data-sup]'))
        now.set(e.dataset.sup, { e, x: e.offsetLeft, y: e.offsetTop, mine: e.classList.contains('claimed') });
    if (line && !calm && whose === id)
      for (const [k, q] of now) {
        const p = had.get(k);
        if (!p || !q.e.animate) continue;
        const dx = p.x - q.x,
          dy = p.y - q.y;
        if (q.mine && !p.mine) {
          q.e.style.zIndex = 2;
          q.e.style.position = 'relative';
          q.e.animate(
            [
              { transform: `translate(${dx}px,${dy}px)` },
              {
                transform: `translate(${dx}px,${dy - 12}px) scale(1.05)`,
                offset: 0.2,
                easing: 'cubic-bezier(.5,0,.2,1)'
              },
              { transform: 'translate(0,-12px) scale(1.05)', offset: 0.82 },
              { transform: 'none' }
            ],
            { duration: 760, easing: 'ease-out' }
          );
        } else if (dx || dy)
          q.e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
            duration: 460,
            delay: 170,
            easing: 'cubic-bezier(.4,0,.2,1)',
            fill: 'backwards'
          });
      }
    had = now;
    whose = id;
  };
}
