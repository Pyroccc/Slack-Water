// Slack Water: your first look at the work. Long arrows drawn across the map by somebody who knows the way: gold to the nearest jobs, green to the things people want brought.
let ldT0 = 0;
const leadOn = () =>
  G &&
  !SCH_() &&
  !calmOff.ld &&
  $('#mapc')?.offsetParent &&
  !JOBSEL &&
  ((tab === 'map' && !view) || view?.t === 'board') &&
  (((G.done || 0) < 3 && (SET.leadn || 0) < 6) || LDS_force > performance.now());
const calmOff = {};
let LDS_force = 0;
// The arrows belong to the map, not to the picture of it: each is drawn from its two spots again on every frame the view moves, so it grows, shrinks and slides with the zoom.
let LDA = [], // the arrows now showing, and any still fading out
  ldJobs = null,
  ldView = '',
  ldLast = 0,
  ldRaf = 0;
const smooth01 = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t)),
  // 0.45 for a stub, 1 from 170 pixels up, and nothing sudden in between
  ldSize = l => 0.45 + 0.55 * smooth01((l - 30) / 140),
  ldScreen = (V, u, v) => [(u - V.x) * V.k, (v - V.y) * V.k];
// what to point at. The same two jobs for as long as they are there, however the map is zoomed
function leadPicks(c) {
  const J = (c._jobs || []).map(q => ({ ...q, t: jobBy(q.id)?.t })).filter(q => q.t && !q.t.ok),
    [k, x0, y0] = c._k,
    me = mapXY(c, G.x, G.y),
    d = q => hyp(q.x - me[0], q.y - me[1]),
    spot = q => [x0 + q.x / k, y0 + q.y / k],
    near = J.filter(q => q.t.t !== 'fetch' && d(q) > 46).sort((a, b) => d(a) - d(b)),
    O = [];
  for (let i = 0; i < 2; i++) {
    const was = LDA.find(o => o.slot === i && !o.gone),
      t = was && jobBy(was.id)?.t,
      held = t && !t.ok && !O.some(o => o.id === was.id) && (mapJobs() || []).some(q => q.t.id === was.id),
      now = held && J.find(q => q.id === was.id),
      q = held
        ? now
        : near.find(q => !O.some(o => o.id === q.id) && !LDA.some(o => !o.gone && o.slot > i && o.id === q.id));
    if (!held && !q) continue;
    O.push({
      slot: i,
      id: held ? was.id : q.id,
      to: q ? spot(q) : was.to,
      c: 0,
      s: i ? '' : 'Closest work. Tap one to read it'
    });
  }
  const g = LDA.find(o => o.slot === 2 && !o.gone),
    F = J.filter(q => q.t.t === 'fetch').sort((a, b) => d(a) - d(b)),
    fe = F.find(q => q.id === g?.id) || F[0],
    w = c.clientWidth,
    h = c.clientHeight;
  if (fe && d(fe) > (g?.id === fe.id ? 24 : 34))
    O.push({ slot: 2, id: fe.id, to: spot(fe), c: 1, s: 'Things to bring. You will come across them as you go' });
  else if (boardOf(baseHere() || G.f)?.some(t => t.t === 'fetch') || G.tasks.some(t => t.t === 'fetch')) {
    O.push({
      slot: 2,
      id: 0,
      free: g?.free || [
        (me[0] > w / 2 ? -1 : 1) * Math.min(170, w * 0.24),
        (me[1] > h / 2 ? -1 : 1) * Math.min(110, h * 0.26)
      ],
      c: 1,
      s: 'Things to bring turn up as you search. They light up green when you find them'
    });
  }
  return O;
}
const ldEnd = (o, V, me) => (o.to ? ldScreen(V, ...o.to) : [me[0] + o.free[0], me[1] + o.free[1]]);
function leadSync(c, V) {
  // the map has been painted afresh: a job whose mark has moved a little, or an arrow with something new to point at, is led there and not put there
  const me = ldScreen(V, ...toM(G.x, G.y)),
    L = leadPicks(c);
  for (const o of LDA) if (!o.gone && !L.some(q => q.slot === o.slot && (q.id === o.id || o.slot === 2))) o.gone = 1;
  for (const q of L) {
    const o = LDA.find(o => !o.gone && o.slot === q.slot);
    if (!o) {
      LDA.push({ ...q, off: [0, 0], v: 0 });
      continue;
    }
    const a = ldEnd(o, V, me),
      b = ldEnd(q, V, me);
    o.off = [o.off[0] + a[0] - b[0], o.off[1] + a[1] - b[1]];
    if (o.el && o.s !== q.s && o.p) o.p.textContent = q.s;
    Object.assign(o, { to: null, free: o.free }, q);
  }
}
let ldN = 0;
function leadMake(o, e) {
  const n = ++ldN,
    K = [
      ['#fff1c4', '#eab04a', '#8a4a14'],
      ['#e4ffd9', '#6fd08a', '#1f6a3a']
    ][o.c];
  const svg = e.querySelector('svg');
  svg.insertAdjacentHTML(
    'beforeend',
    `<g><defs><linearGradient id="ldg${n}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${K[1]}" stop-opacity="0"/><stop offset=".35" stop-color="${K[1]}" stop-opacity=".75"/><stop offset="1" stop-color="${K[0]}"/></linearGradient><mask id="ldm${n}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="6000" height="6000"><path class="ldm" style="--i:${o.slot}" fill="none" stroke="#fff" stroke-width="64" pathLength="1"/></mask></defs><g mask="url(#ldm${n})"><path fill="#0b0705" stroke="#0b0705" stroke-width="5" stroke-linejoin="round" opacity=".55"/><path fill="url(#ldg${n})" stroke="${K[2]}" stroke-width=".9" stroke-linejoin="round"/><path class="ldf" fill="none" stroke="#fffdf2" stroke-linecap="round" pathLength="1" style="--i:${o.slot}"/></g></g>`
  );
  o.el = svg.lastElementChild;
  o.parts = [...o.el.querySelectorAll('path')]; // mask, edge, body, shine
  o.grad = o.el.querySelector('linearGradient');
  if (o.s) {
    o.p = document.createElement('p');
    o.p.className = 'g' + o.c;
    o.p.style.setProperty('--i', o.slot);
    o.p.textContent = o.s;
    e.append(o.p);
  }
}
function leadShape(o, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy) || 0.01,
    z = (o.z = ldSize(l)),
    bow = (o.slot % 2 ? -1 : 1) * Math.min(70, l * 0.22),
    m = [a[0] + dx * 0.5 - (dy / l) * bow, a[1] + dy * 0.5 + (dx / l) * bow],
    N = 22,
    S_ = [],
    E_ = [],
    at = t => [
      (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * m[0] + t * t * b[0],
      (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * m[1] + t * t * b[1]
    ],
    t1 = Math.max(0.5, 1 - ((o.free && !o.to ? 0 : 17) + 15) * (z / l)),
    t0 = Math.min(0.3, 24 / l);
  let tip = null,
    ta = 0;
  for (let j = 0; j <= N; j++) {
    const t = t0 + ((t1 - t0) * j) / N,
      p = at(t),
      n = at(t + 0.01),
      r = Math.atan2(n[1] - p[1], n[0] - p[0]),
      w = (0.4 + 5.2 * (j / N) ** 1.35) * z;
    S_.push([p[0] - Math.sin(r) * w, p[1] + Math.cos(r) * w]);
    E_.unshift([p[0] + Math.sin(r) * w, p[1] - Math.cos(r) * w]);
    tip = p;
    ta = r;
  }
  const head = (d, r) => [
      tip[0] + (Math.cos(ta) * d - Math.sin(ta) * r) * z,
      tip[1] + (Math.sin(ta) * d + Math.cos(ta) * r) * z
    ],
    f = (d, r) =>
      head(d, r)
        .map(v => v.toFixed(2))
        .join(' '),
    pts = L => L.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L'),
    body = `M${pts(S_)}L${f(-3, 12)}Q${f(6, 4)} ${f(17, 0)}Q${f(6, -4)} ${f(-3, -12)}L${pts(E_)}Z`,
    mid = `M${a.join(' ')}Q${m.join(' ')} ${b.join(' ')}`,
    [mask, edge, fill, shine] = o.parts;
  mask.setAttribute('d', mid);
  edge.setAttribute('d', body);
  edge.setAttribute('stroke-width', 5 * z);
  fill.setAttribute('d', body);
  shine.setAttribute('d', mid);
  shine.setAttribute('stroke-width', 2.4 * z);
  for (const [n, v] of [
    ['x1', a[0]],
    ['y1', a[1]],
    ['x2', tip[0]],
    ['y2', tip[1]]
  ])
    o.grad.setAttribute(n, v);
  o.l = l;
  o.pt = Array.from({ length: 9 }, (_, j) => (j === 8 ? head(17, 0) : at(t0 + ((t1 - t0) * j) / 8)));
}
// the clearest place for each label beside its arrow; it keeps the one it has unless another is a good deal better
function leadLabels(c, me) {
  const W_ = c.clientWidth,
    H_ = c.clientHeight,
    L = [],
    pins = (c._jobs || []).map(q => [q.x, q.y, 26]).concat([[me[0], me[1], 26]]),
    on = LDA.filter(o => !o.gone);
  for (const o of on) for (let t = 0; t <= 8; t++) pins.push([...o.pt[t], t > 6 ? 24 : 9]);
  for (const o of on) {
    if (!o.p) continue;
    const bw = 98,
      bh = o.s.length > 44 ? 38 : 26;
    let best = null;
    for (let t = 2; t <= 8; t++)
      for (const d of [34, 52, 74, 100])
        for (let k = 0; k < 8; k++) {
          const q = o.pt[t],
            dx = Math.cos(k * 0.785) * d * 1.9,
            dy = Math.sin(k * 0.785) * d,
            x = q[0] + dx,
            y = q[1] + dy,
            mine = o.at && o.at.t === t && o.at.dx === dx && o.at.dy === dy;
          if (x < bw + 6 || x > W_ - bw - 60 || y < bh + 54 || y > H_ - bh - 8) continue;
          let v = d * 0.5 + Math.abs(t - 6) * 3 - (mine ? 90 : 0);
          for (const z of pins) {
            const ox = bw + z[2] - Math.abs(z[0] - x),
              oy = bh + z[2] - Math.abs(z[1] - y);
            if (ox > 0 && oy > 0) v += 60 + Math.min(ox, oy) * 4;
          }
          for (const z of L) {
            const ox = bw * 2 + 8 - Math.abs(z.x - x),
              oy = bh + z.bh + 8 - Math.abs(z.y - y);
            if (ox > 0 && oy > 0) v += 900;
          }
          if (!best || v < best.v) best = { v, x, y, t, dx, dy };
        }
    o.at = best;
    if (best) L.push({ ...best, bh });
  }
}
function leadDraw(c, now) {
  const V = c._v,
    P = c.parentElement,
    dt = Math.min(0.05, (now - ldLast) / 1000);
  ldLast = now;
  let e = $('#leads');
  if (!e || e.parentElement !== P) {
    // a page drawn again has a new map in it; the arrows pick up where they were
    e?.remove();
    e = document.createElement('div');
    e.id = 'leads';
    e.innerHTML = '<svg></svg>';
    for (const o of LDA) o.el = o.p = null;
    if (now - ldT0 > 1300) e.classList.add('set');
    if (getComputedStyle(P).position === 'static') P.style.position = 'relative';
    P.append(e);
    ldView = '';
  }
  // the marks on the map are only where they say they are once it has been painted for this view
  const fresh = c._jobs !== ldJobs && c._k && c._k[0] === V.k && c._k[1] === V.x && c._k[2] === V.y;
  if (fresh) {
    ldJobs = c._jobs;
    leadSync(c, V);
  }
  const me = ldScreen(V, ...toM(G.x, G.y)),
    view = [V.k, V.x, V.y, c.clientWidth, c.clientHeight, c.offsetLeft, c.offsetTop].join(),
    busy = LDA.some(o => o.gone || o.v < 1 || o.off[0] || o.off[1] || o.moving || !o.el);
  if (!fresh && !busy && view === ldView) return;
  ldView = view;
  e.style.cssText = `left:${c.offsetLeft}px;top:${c.offsetTop}px;width:${c.clientWidth}px;height:${c.clientHeight}px`;
  const keep = calm ? 0 : Math.exp(-dt * 9);
  LDA = LDA.filter(o => {
    o.v = clamp(o.v + (o.gone ? -dt : dt) / 0.25, 0, 1);
    if (!o.gone || o.v > 0) return true;
    o.el?.remove();
    o.p?.remove();
    return false;
  });
  for (const o of LDA) {
    if (!o.el) leadMake(o, e);
    o.off = o.off.map(v => (Math.abs(v * keep) < 0.05 ? 0 : v * keep));
    const b = ldEnd(o, V, me);
    leadShape(o, me, [b[0] + o.off[0], b[1] + o.off[1]]);
    o.al = smooth01(o.v) * smooth01((o.l - 18) / 22);
    o.el.style.opacity = o.al;
  }
  if (fresh) leadLabels(c, me);
  for (const o of LDA) {
    if (!o.p) continue;
    const q = o.at && o.pt[o.at.t],
      w = Math.min(104, c.clientWidth / 2),
      to = q && [
        clamp(q[0] + o.at.dx, w, Math.max(w, c.clientWidth - w - 54)),
        clamp(q[1] + o.at.dy, 80, Math.max(80, c.clientHeight - 46))
      ],
      // off the edge of the map it has nothing left to say
      off = q && Math.hypot(q[0] + o.at.dx - to[0], q[1] + o.at.dy - to[1]);
    o.moving = 0;
    if (to) {
      o.pos = o.pos ? o.pos.map((v, i) => to[i] + (v - to[i]) * (calm ? 0 : Math.exp(-dt * 12))) : to;
      o.moving = Math.hypot(o.pos[0] - to[0], o.pos[1] - to[1]) > 0.1;
    }
    const want = to ? 1 - smooth01((off - 30) / 90) : 0;
    o.pv = clamp((o.pv ?? want) + clamp(want - (o.pv ?? want), -dt * 5, dt * 5), 0, 1);
    if (Math.abs(o.pv - want) > 0.001) o.moving = 1;
    o.p.style.opacity = o.al * o.pv * smooth01((o.l - 34) / 30); // a stub too small to follow needs no label
    if (o.pos) o.p.style.translate = `${o.pos[0].toFixed(2)}px ${o.pos[1].toFixed(2)}px`;
  }
  if (now - ldT0 > 1300) e.classList.add('set');
}
function leadOff() {
  cancelAnimationFrame(ldRaf);
  ldRaf = 0;
  LDA = [];
  ldJobs = null;
  ldView = '';
  $('#leads')?.remove();
}
function leadLoop(now) {
  ldRaf = 0;
  if (!leadOn()) return leadOff();
  const c = $('#mapc');
  if (c._v && c._k) leadDraw(c, now);
  ldRaf = requestAnimationFrame(leadLoop);
}
setInterval(() => {
  if (!G || ldRaf || !leadOn()) return;
  setS('leadn', (SET.leadn || 0) + 1);
  ldT0 = ldLast = performance.now();
  ldRaf = requestAnimationFrame(leadLoop);
}, 60);
{
  const a = ACT.mtake;
  ACT.mtake = v => {
    const n = G.tasks.length;
    a(v);
    if (G.tasks.length > n && (G.done || 0) < 3) LDS_force = performance.now() + 9000;
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#leads{position:absolute;z-index:4;pointer-events:none;overflow:hidden}#leads svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 3px 5px #000b)}#leads p{position:absolute;left:0;top:0;margin:0;transform:translate(-50%,-50%);width:max-content;max-width:180px;padding:5px 10px;border-radius:4px;font:600 13px/1.25 Barlow,sans-serif;text-align:center;color:#1a100a;background:#efdcae;box-shadow:0 2px 10px #000c,inset 0 0 0 1px #fff6;animation:ldp .4s calc(.5s + var(--i)*.22s) both cubic-bezier(.2,1.3,.4,1)}#leads p.g1{background:#c8ecca}.ldm{stroke-dasharray:1;stroke-dashoffset:1;animation:ldd .8s calc(var(--i)*.22s) forwards cubic-bezier(.5,0,.2,1)}.ldf{stroke-dasharray:.14 .86;stroke-dashoffset:1.1;opacity:.85;filter:blur(.5px);animation:ldl 2.3s calc(1s + var(--i)*.4s) infinite cubic-bezier(.4,0,.5,1)}#leads.set .ldm{animation:none;stroke-dashoffset:0}#leads.set p{animation:none}@keyframes ldd{to{stroke-dashoffset:0}}@keyframes ldl{0%{stroke-dashoffset:1.1}60%,100%{stroke-dashoffset:.02}}@keyframes ldp{0%{opacity:0;transform:translate(-50%,-30%) scale(.9)}}</style>`
);
