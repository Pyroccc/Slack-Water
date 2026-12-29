// Slack Water: whose street this is. A warning the moment you step onto ground held by people who will shoot you.
let TF = null,
  tfT = 0,
  tfOut = {};
const turfAt = (x, y) => {
  const c = Math.floor((x - OX) / CW),
    r = Math.floor(y / CH),
    den = OUT.find(f => {
      const m = denMid(f);
      return hyp(m.x - x, m.y - y) < 640;
    });
  if (den) return { f: den, den: 1 };
  const o = G.own[c + ',' + r];
  return o && hostile(o)
    ? {
        f: o,
        deep: ![
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ].some(([i, j]) => {
          const q = G.own[c + i + ',' + (r + j)];
          return !(q && hostile(q));
        })
      }
    : null;
};
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="turfb" hidden role="status"><span></span><div><b></b><small></small></div></div><div id="turfe"></div>'
);
$('#loc').insertAdjacentHTML('afterend', '<div id="turfl" hidden></div>');
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
#turfb{position:fixed;width:max-content;left:50%;top:calc(var(--vh)*24);transform:translateX(-50%);z-index:3;pointer-events:none;display:flex;align-items:center;gap:12px;padding:9px 20px 9px 14px;background:linear-gradient(90deg,#1c0705f2,#1c0705d9 70%,#1c070500);border-left:5px solid #ff4a34;color:#ffe9e2;max-width:min(560px,calc(var(--vw)*92));animation:tfb 4.6s ease-out forwards}#turfb[hidden]{display:none}#turfb svg{width:46px;height:46px;display:block}#turfb b{display:block;font:800 21px/1.12 Rokkitt,serif;color:#ff8a74;text-shadow:0 1px 4px #000}#turfb small{font-size:14.5px;color:#f3d6cd}@keyframes tfb{0%{opacity:0;transform:translateX(calc(-50% - 40px))}8%{opacity:1;transform:translateX(-50%)}86%{opacity:1}100%{opacity:0}}
#turfb.ok_{background:linear-gradient(90deg,#0b1710f2,#0b1710d0 70%,#0b171000);border-color:#6fe08f}#turfb.ok_ b{color:#a5e6b8}
#turfe{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity 1.1s;box-shadow:inset 0 0 90px 12px #c4281a66}.foet #turfe{opacity:.55}.foet.deep_ #turfe{opacity:1}.foet .title #turfe,.title #turfe,.paused #turfe{opacity:0}
#turfl{grid-column:1/-1;font:700 13px/1.25 Barlow,sans-serif;color:#ff7a62}#turfl[hidden]{display:none}.title #turfb,.paused #turfb,.schon #turfb{display:none}
</style>`
);
function turfSay(f, ok, deep) {
  const e = $('#turfb'),
    n = FACTIONS[f].name.replace(/^The /, '');
  e.className = ok ? 'ok_' : '';
  e.querySelector('span').innerHTML = emblem(f, 'emb');
  e.querySelector('b').textContent = ok ? `Leaving ${n} ground` : `${n} territory`;
  e.querySelector('small').textContent = ok
    ? 'You are out of it.'
    : isOut(f)
      ? 'Their camp is close. They attack everyone.'
      : deep
        ? 'You are deep in it now. They shoot on sight.'
        : 'Enemy ground. They shoot on sight.';
  e.hidden = true;
  void e.offsetWidth;
  e.hidden = false;
  clearTimeout(turfSay.t);
  turfSay.t = setTimeout(() => {
    e.hidden = true;
  }, 4600);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    if (ok) {
      layerT(t, 330, 0.5, 0.08, 'triangle');
      layerT(t + 0.12, 440, 0.6, 0.08, 'triangle');
    } else
      for (const d of [0, 0.34]) {
        layerT(t + d, 74, 0.55, 0.5, 'sine', 46);
        layerN(t + d, 170, 0.3, 0.3, 'lowpass');
        layerT(t + d, 147, 0.5, 0.06, 'sawtooth', 139);
      }
  }
  if (!ok) {
    buzz([40, 90, 60]);
    padBuzz(60);
  }
}
{
  stepWorld.after(dt => {
    tfT -= dt;
    if (tfT > 0) return;
    tfT = 0.35;
    const T_ = SCH ? null : G.in ? TF : turfAt(G.x, G.y),
      f = T_?.f || null,
      was = TF?.f || null;
    if (f !== was) {
      if (f) {
        if (!(tick - (tfOut[f] ?? -99) < 14)) turfSay(f, 0, T_.deep);
      } else if (was && !G.dead) {
        tfOut[was] = tick;
        if (!SCH && FK.concat(OUT).includes(was)) turfSay(was, 1);
      }
    } else if (f && T_.deep && !TF.deep && !TF.said) {
      turfSay(f, 0, 1);
      T_.said = 1;
    }
    if (T_ && TF?.said && f === was) T_.said = 1;
    TF = T_;
    const h = document.documentElement.classList;
    h.toggle('foet', !!f);
    h.toggle('deep_', !!(T_ && (T_.deep || T_.den)));
    const e = $('#turfl');
    if (e.hidden !== !f) e.hidden = !f;
    if (f) {
      const s = `${FACTIONS[f].name.replace(/^The /, '')} territory`;
      if (e.textContent !== s) e.textContent = s;
    }
  });
  startWorld.after(() => {
    TF = null;
    tfT = 0.6;
    tfOut = {};
    $('#turfb').hidden = true;
    $('#turfl').hidden = true;
    document.documentElement.classList.remove('foet', 'deep_');
  });
}

{
  startWorld.after(() => {
    const L = [...(G.tasks || []), ...Object.values(G.boards || {}).flatMap(b => b.L || [])];
    for (const t of L) if (t.area && !dryAt(t.area.x, t.area.y) && dryAt(t.area.x + 210, t.area.y)) t.area.x += 210;
  });
} // jobs handed out before, right at the water's edge

{
  const p0 = TP.play;
  TP.play = () =>
    p0().replace(
      '<h3>Buildings</h3>',
      '<h3>Enemy ground</h3><p>A red warning tells you when you step into territory held by people who shoot on sight, and your street name stays marked in red until you leave. Jobs are always a short trip from the board. They keep clear of every base, and never go further in than the edge of enemy ground.</p><h3>Buildings</h3>'
    );
  const f0 = TP.fight;
  TP.fight = () =>
    f0().replace(
      '<h3>Throwing scrap</h3>',
      '<h3>Searching bodies</h3><p><b>Equip</b> in the loot window puts something on right away, and what you had goes in your pack. On a controller, point at it and press <b>RT</b>.</p><h3>Throwing scrap</h3>'
    );
}

/* ---------- bases are lived in: nothing lying about to loot or break, only two or three dead trees to cut ---------- */
const AWAY = -9999,
  sweepBase = L => {
    for (const c of L) if (c.x !== AWAY && atBase(c.x, c.y)) c.x = c.y = AWAY;
  }; // moved off the map rather than removed, so saved numbering still fits
{
  scatter.after(seed => {
    for (const L of [CRATES, STICKS, RAGS, SCRAPS]) sweepBase(L);
  });
  scatterScrap.after(seed => {
    sweepBase(SCRAPS);
  });
  sweepBase(FELL);
  const r = seeded(40417);
  r();
  for (const f of FK) {
    const c = campOf(f),
      F = campFire(f),
      n = 2 + Math.floor(r() * 2),
      at = [];
    for (let i = 0; i < 400 && at.length < n; i++) {
      const x = Math.round(c.x + (r() - 0.5) * 780),
        y = Math.round(c.y + (r() - 0.5) * 780),
        g = GATE[f];
      if (
        atBase(x, y, 0) !== f ||
        !freeAt(x, y, 22) ||
        sheltered(x, y) ||
        hyp(x - F.x, y - F.y) < 105 ||
        (g && (hyp(x - g.x, y - g.y) < 85 || hyp(x - g.mx, y - g.my) < 50)) ||
        at.some(q => hyp(q[0] - x, q[1] - y) < 130) ||
        FK.some(o =>
          ['board', 'sboard', 'supply'].some(k => {
            const [a, b] = spotOf(o, k);
            return hyp(a - x, b - y) < 60;
          })
        )
      )
        continue;
      const b = blockAt(x, y);
      if (b && inBld(b, x, y)) continue;
      at.push([x, y]);
      FELL.push({ id: FELL.length, x, y, v: Math.floor(r() * 4), k: 0.85 + r() * 0.3 });
    }
  }
}
{
  startWorld.after(() => {
    for (const t of G.tasks)
      if (t.t === 'find' && t.spot && !t.ok && !t.spot.room && !chests.some(c => c.id === t.spot.id)) {
        const c = chests
          .filter(c => !c.room && c.plate === undefined)
          .sort((a, b) => hyp(a.x - t.spot.x, a.y - t.spot.y) - hyp(b.x - t.spot.x, b.y - t.spot.y))[0];
        t.spot = { x: c.x, y: c.y, id: c.id };
      }
  });
}
