// Slack Water: your first look at the work. Long arrows drawn across the map by somebody who knows the way: gold to the nearest jobs, green to the things people want brought.
let ldSig = '',
  ldT0 = 0;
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
function leadPicks() {
  const c = $('#mapc'),
    J = c?._jobs || [],
    k = c?._k;
  if (!k || !J.length) return [];
  const me = mapXY(c, G.x, G.y),
    by = id => jobBy(id)?.t,
    L = J.map(q => ({ ...q, t: by(q.id) })).filter(q => q.t && !q.t.ok),
    d = q => hyp(q.x - me[0], q.y - me[1]),
    far = L.filter(q => q.t.t !== 'fetch' && d(q) > 46)
      .sort((a, b) => d(a) - d(b))
      .slice(0, 2),
    fe = L.filter(q => q.t.t === 'fetch').sort((a, b) => d(a) - d(b))[0],
    O = far.map((q, i) => ({ a: me, b: [q.x, q.y], c: 0, s: i ? '' : 'Closest work. Tap one to read it' }));
  const w = c.clientWidth,
    h = c.clientHeight;
  if (fe && d(fe) > 34)
    O.push({ a: me, b: [fe.x, fe.y], c: 1, s: 'Things to bring. You will come across them as you go' });
  else if (boardOf(baseHere() || G.f)?.some(t => t.t === 'fetch') || G.tasks.some(t => t.t === 'fetch')) {
    const s = me[0] > w / 2 ? -1 : 1;
    O.push({
      a: me,
      b: [me[0] + s * Math.min(170, w * 0.24), me[1] + (me[1] > h / 2 ? -1 : 1) * Math.min(110, h * 0.26)],
      c: 1,
      s: 'Things to bring turn up as you search. They light up green when you find them',
      free: 1
    });
  }
  return O.filter(q => q.b[0] > 8 && q.b[0] < w - 8 && q.b[1] > 8 && q.b[1] < h - 8);
}
function leadDraw() {
  const c = $('#mapc'),
    P = c.parentElement,
    O = leadPicks();
  let e = $('#leads');
  if (!O.length) {
    e?.remove();
    return;
  }
  if (!e) {
    e = document.createElement('div');
    e.id = 'leads';
    ldT0 = performance.now();
    if (getComputedStyle(P).position === 'static') P.style.position = 'relative';
  }
  if (e.parentElement !== P) P.append(e);
  e.style.left = c.offsetLeft + 'px';
  e.style.top = c.offsetTop + 'px';
  e.style.width = c.clientWidth + 'px';
  e.style.height = c.clientHeight + 'px';
  const W_ = c.clientWidth,
    H_ = c.clientHeight;
  const C = [
      ['#fff1c4', '#eab04a', '#8a4a14'],
      ['#e4ffd9', '#6fd08a', '#1f6a3a']
    ],
    out = O.map((q, i) => {
      const dx = q.b[0] - q.a[0],
        dy = q.b[1] - q.a[1],
        l = Math.hypot(dx, dy),
        ux = dx / l,
        uy = dy / l,
        bow = (i % 2 ? -1 : 1) * Math.min(70, l * 0.22),
        m = [q.a[0] + dx * 0.5 - uy * bow, q.a[1] + dy * 0.5 + ux * bow],
        end = q.free ? 0 : 17,
        N = 22,
        S_ = [],
        E_ = [];
      let tip = null,
        ta = 0;
      const at = t => [
          (1 - t) ** 2 * q.a[0] + 2 * (1 - t) * t * m[0] + t * t * q.b[0],
          (1 - t) ** 2 * q.a[1] + 2 * (1 - t) * t * m[1] + t * t * q.b[1]
        ],
        t1 = Math.max(0.5, 1 - (end + 15) / l),
        t0 = Math.min(0.3, 24 / l);
      for (let j = 0; j <= N; j++) {
        const t = t0 + ((t1 - t0) * j) / N,
          p = at(t),
          n = at(t + 0.01),
          a = Math.atan2(n[1] - p[1], n[0] - p[0]),
          w = 0.4 + 5.2 * (j / N) ** 1.35;
        S_.push([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]);
        E_.unshift([p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w]);
        tip = p;
        ta = a;
      }
      const f = (d, r) =>
          `${(tip[0] + Math.cos(ta) * d - Math.sin(ta) * r).toFixed(1)} ${(tip[1] + Math.sin(ta) * d + Math.cos(ta) * r).toFixed(1)}`,
        pts = L => L.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'),
        body = `M${pts(S_)}L${f(-3, 12)}Q${f(6, 4)} ${f(17, 0)}Q${f(6, -4)} ${f(-3, -12)}L${pts(E_)}Z`,
        mid = `M${q.a[0]} ${q.a[1]}Q${m[0]} ${m[1]} ${q.b[0]} ${q.b[1]}`,
        K = C[q.c];
      return {
        h: `<defs><linearGradient id="ldg${i}" gradientUnits="userSpaceOnUse" x1="${q.a[0]}" y1="${q.a[1]}" x2="${tip[0]}" y2="${tip[1]}"><stop offset="0" stop-color="${K[1]}" stop-opacity="0"/><stop offset=".35" stop-color="${K[1]}" stop-opacity=".75"/><stop offset="1" stop-color="${K[0]}"/></linearGradient><mask id="ldm${i}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="${W_ + 120}" height="${H_ + 120}"><path class="ldm" style="--i:${i}" d="${mid}" fill="none" stroke="#fff" stroke-width="64" pathLength="1"/></mask></defs><g mask="url(#ldm${i})"><path d="${body}" fill="#0b0705" stroke="#0b0705" stroke-width="5" stroke-linejoin="round" opacity=".55"/><path d="${body}" fill="url(#ldg${i})" stroke="${K[2]}" stroke-width=".9" stroke-linejoin="round"/><path class="ldf" d="${mid}" fill="none" stroke="#fffdf2" stroke-width="2.4" stroke-linecap="round" pathLength="1" style="--i:${i}"/></g>`,
        pt: Array.from({ length: 9 }, (_, j) =>
          j === 8 ? f(17, 0).split(' ').map(Number) : at(t0 + ((t1 - t0) * j) / 8)
        ),
        s: q.s ? { t: q.s, c: q.c, i } : null
      };
    });
  const pins = (c._jobs || []).map(q => [q.x, q.y, 26]).concat([[O[0].a[0], O[0].a[1], 26]]),
    L = [];
  for (const o of out)
    for (let t = 0; t <= 8; t++) {
      const q = o.pt[t];
      pins.push([q[0], q[1], t > 6 ? 24 : 9]);
    }
  for (const o of out) {
    if (!o.s) continue;
    const bw = 98,
      bh = o.s.t.length > 44 ? 38 : 26;
    let best = null;
    for (let t = 2; t <= 8; t++)
      for (const d of [34, 52, 74, 100])
        for (let k = 0; k < 8; k++) {
          const q = o.pt[t],
            x = q[0] + Math.cos(k * 0.785) * d * 1.9,
            y = q[1] + Math.sin(k * 0.785) * d;
          if (x < bw + 6 || x > W_ - bw - 60 || y < bh + 54 || y > H_ - bh - 8) continue;
          let v = d * 0.5 + Math.abs(t - 6) * 3;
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
          if (!best || v < best.v) best = { v, x, y };
        }
    if (best) L.push({ ...o.s, ...best, bh });
  }
  e.innerHTML =
    `<svg viewBox="0 0 ${W_} ${H_}" width="${W_}" height="${H_}">${out.map(o => o.h).join('')}</svg>` +
    L.map(s => `<p class="g${s.c}" style="left:${s.x}px;top:${s.y}px;--i:${s.i}">${s.t}</p>`).join('');
  if (performance.now() - ldT0 > 1300) e.classList.add('set');
}
setInterval(() => {
  if (!G) return;
  if (!leadOn()) {
    if (ldSig) {
      ldSig = '';
      $('#leads')?.remove();
    }
    return;
  }
  const c = $('#mapc'),
    s = [
      c._k?.map(v => v.toFixed(3)),
      c.clientWidth,
      c.clientHeight,
      (c._jobs || []).map(q => [q.id, q.x | 0, q.y | 0])
    ].join();
  if (s === ldSig && $('#leads')) return;
  if (!ldSig) {
    setS('leadn', (SET.leadn || 0) + 1);
    ldT0 = performance.now();
  }
  ldSig = s;
  leadDraw();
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
  `<style>#leads{position:absolute;z-index:4;pointer-events:none;overflow:hidden}#leads svg{position:absolute;inset:0;filter:drop-shadow(0 3px 5px #000b)}#leads p{position:absolute;margin:0;transform:translate(-50%,-50%);width:max-content;max-width:180px;padding:5px 10px;border-radius:4px;font:600 13px/1.25 Barlow,sans-serif;text-align:center;color:#1a100a;background:#efdcae;box-shadow:0 2px 10px #000c,inset 0 0 0 1px #fff6;animation:ldp .4s calc(.5s + var(--i)*.22s) both cubic-bezier(.2,1.3,.4,1)}#leads p.g1{background:#c8ecca}.ldm{stroke-dasharray:1;stroke-dashoffset:1;animation:ldd .8s calc(var(--i)*.22s) forwards cubic-bezier(.5,0,.2,1)}.ldf{stroke-dasharray:.14 .86;stroke-dashoffset:1.1;opacity:.85;filter:blur(.5px);animation:ldl 2.3s calc(1s + var(--i)*.4s) infinite cubic-bezier(.4,0,.5,1)}#leads.set .ldm{animation:none;stroke-dashoffset:0}#leads.set p{animation:none}@keyframes ldd{to{stroke-dashoffset:0}}@keyframes ldl{0%{stroke-dashoffset:1.1}60%,100%{stroke-dashoffset:.02}}@keyframes ldp{0%{opacity:0;transform:translate(-50%,-30%) scale(.9)}}</style>`
);
