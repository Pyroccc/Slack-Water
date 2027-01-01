// Slack Water: small things that make it feel right: leaves off a bush, the knife on the HUD, menus that slide to their new shape, and a second tap on the map.
// ---------- leaves
const LEAFC = [
  ['#5f7d48', '#46603a', '#7d9a5a'],
  ['#7f8045', '#5d6233', '#a39a52'],
  ['#8f6d3c', '#6d5230', '#b08a4a']
];
function leafy(t, n, v = 1) {
  const C = LEAFC[t.id % 3];
  for (let i = 0; i < n; i++) {
    const a = R(0, 6.283),
      s = R(20, 120) * v;
    fx.push({
      t: 'lf',
      x: t.x + R(-11, 11),
      y: t.y + R(-11, 11),
      z: R(8, 30),
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      vz: R(50, 170) * v,
      c: C[i % 3],
      s: R(2.4, 5),
      a: R(0, 6.3),
      w: R(-9, 9),
      f: R(0, 6),
      l: R(0.8, 1.7),
      l0: 1
    });
  }
}
{
  timed.before(o => {
    if (/bush/i.test(o.label || '') && o.at) {
      const b = o.at,
        d0 = o.done,
        k0 = o.tick;
      Object.assign(o, {
        tick() {
          k0?.();
          leafy(b, 4, 0.55);
        },
        done() {
          leafy(b, 34);
          for (let i = 0; i < 3; i++) foley('cloth', 0.5, i * 0.05);
          foley('wood', 0.5);
          shake = Math.min(6, shake + 2);
          d0();
        }
      });
    }
  });
  stepWorld.after(dt => {
    for (const f of fx)
      if (f.t === 'lf') {
        f.vz -= 260 * dt;
        if (f.vz < -34) f.vz = -34;
        f.z += f.vz * dt;
        const k = Math.exp(-dt * 2.6);
        f.vx *= k;
        f.vy *= k;
        f.a += f.w * dt;
        if (f.z > 1) {
          f.x += Math.sin(tick * 5 + f.f) * 14 * dt;
        } else {
          f.z = 1;
          f.vx = f.vy = 0;
          f.w = 0;
        }
      }
  });
  drawAir.after(() => {
    for (const f of fx)
      if (f.t === 'lf') {
        const p = iso(f.x, f.y, f.z),
          L = lit(f.x, f.y).map(v => v * 1.25 + 0.1),
          q = f.z > 1 ? Math.cos(tick * 7 + f.f) : 0.7;
        X.save();
        X.globalAlpha = Math.min(1, f.l * 2.2);
        X.translate(p[0], p[1]);
        X.rotate(f.a);
        X.scale(1, 0.3 + 0.7 * Math.abs(q));
        X.fillStyle = tint(f.c, L, q > 0 ? 1.1 : 0.75);
        X.beginPath();
        X.moveTo(-f.s, 0);
        X.quadraticCurveTo(0, -f.s * 0.8, f.s, 0);
        X.quadraticCurveTo(0, f.s * 0.8, -f.s, 0);
        X.fill();
        X.strokeStyle = tint('#2a2a16', L);
        X.lineWidth = 0.5;
        X.beginPath();
        X.moveTo(-f.s, 0);
        X.lineTo(f.s, 0);
        X.stroke();
        X.restore();
      }
  });
}
// ---------- the knife, by the flashlight
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#kcond{display:none;position:absolute;left:calc(74px + var(--sl));bottom:98px;align-items:center;gap:5px;pointer-events:none;color:#d9cdb8;opacity:.72;font:700 12.5px/1 Barlow,sans-serif;text-shadow:0 1px 2px #000,0 0 3px #000}#kcond svg{width:19px;height:19px;fill:currentColor;filter:drop-shadow(0 1px 2px #000)}#kcond.low{opacity:1;color:#e9a24a}#kcond.bad{opacity:1;color:#e8604a}.kbm #kcond,.padon #kcond{display:flex}.padon #kcond{left:calc(16px + var(--sl))}.lefty #kcond{left:auto;right:calc(74px + var(--sr));flex-direction:row-reverse}.stance #kcond{display:none}</style>'
);
{
  const e = document.createElement('div');
  e.id = 'kcond';
  e.setAttribute('role', 'img');
  e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"></svg><span></span>';
  $('#lt').after(e);
  let was = '';
  updateHud.after(() => {
    const k = bestKnife(),
      g = gun(),
      kind = k ? 'knife' : g ? 'bash' : 'fist',
      c = k ? Math.round(k.cond) : null,
      key = kind + c;
    if (key === was) return;
    was = key;
    e.firstChild.innerHTML = MICO[kind];
    e.lastChild.textContent = c === null ? '' : c + '%';
    e.className = c === null ? '' : c < 15 ? 'bad' : c < 35 ? 'low' : '';
    e.setAttribute(
      'aria-label',
      c === null ? (g ? 'No knife. You will hit with your gun.' : 'No knife. Fists only.') : `Knife ${c}%`
    );
  });
}
// ---------- menus settle into their new shape
const GLT =
  'h2,h3,h4,p,small,label,button,li,.seg,.acts,.vols,.gset,.kr,.kt,.sls>*,.rec,.card,.det,.sum,.ph,.jcard,.jl,.mk,.cork,.pmap>*,.parts>*,.msg,.tl,.sln,summary,details,input';
function glideOf(root) {
  // where everything sits, measured without transforms so a turned phone reads the same
  const M = new Map(),
    n = {},
    PO = new Map(),
    base = q => {
      if (!q || q === root) return q ? [0, 0] : [-root.offsetLeft, -root.offsetTop];
      let r = PO.get(q);
      if (!r) {
        const u = base(q.offsetParent);
        PO.set(q, (r = [u[0] + q.offsetLeft, u[1] + q.offsetTop]));
      }
      return r;
    },
    at = e => {
      const u = base(e.offsetParent);
      return [u[0] + e.offsetLeft, u[1] + e.offsetTop];
    };
  let c = 0;
  for (const e of root.querySelectorAll(GLT)) {
    if (c++ > 240) break;
    if (e.closest('.grid,.slot,.mz,.lt_,svg') || (!e.offsetParent && !e.offsetWidth)) continue;
    const d = e.dataset,
      t =
        d.a || d.gr || d.gt || d.tt || d.ks || d.md
          ? 'd' + [d.a, d.v, d.x, d.gr, d.gt, d.tt, d.ks, d.md].join()
          : e.children.length > 3
            ? 'c' + e.className.replace(/\bon\b|\bpf\b|\bsel\b/g, '').trim()
            : 't' + e.textContent.slice(0, 26),
      b = e.tagName + t,
      k = b + '#' + (n[b] = (n[b] || 0) + 1);
    M.set(k, { e, p: at(e), w: e.offsetWidth, h: e.offsetHeight });
  }
  return M;
}
function glide(root, draw, box = root) {
  if (!root?.animate || calm || !root.offsetWidth) return draw();
  const h0 = box.offsetHeight,
    A = glideOf(root);
  draw();
  const B = glideOf(root),
    h1 = box.offsetHeight,
    o = { duration: 230, easing: EASE };
  if (box !== root || (h0 && Math.abs(h1 - h0) > 2))
    if (Math.abs(h1 - h0) > 2)
      box.animate(
        [
          { height: h0 + 'px', overflow: 'hidden' },
          { height: h1 + 'px', overflow: 'hidden' }
        ],
        o
      );
  const off = new Map();
  let any = 0;
  for (const [k, b] of B) {
    const a = A.get(k);
    if (a) {
      const dx = a.p[0] - b.p[0],
        dy = a.p[1] - b.p[1];
      if (Math.abs(dx) + Math.abs(dy) > 1) any = 1;
      off.set(b.e, [dx, dy]);
    } else {
      off.set(b.e, null);
      any = 1;
    }
  }
  if (!any) return;
  const over = (e, up) => {
    for (let q = e.parentElement; q && q !== root; q = q.parentElement) if (off.has(q)) return off.get(q);
    return up;
  };
  for (const [e, d] of off) {
    const P = over(e, [0, 0]);
    if (P === null) continue;
    /* its parent is arriving, and it comes along */ if (!d) {
      e.animate(
        [
          { opacity: 0, transform: 'translateY(-7px)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 210, easing: 'ease-out' }
      );
      continue;
    }
    const x = d[0] - P[0],
      y = d[1] - P[1];
    if (Math.abs(x) + Math.abs(y) > 1 && Math.abs(y) < 900)
      e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], o);
  }
}
const across = (root, draw, box = root) => {
  const h0 = box?.offsetHeight;
  draw();
  if (!root?.animate || calm || !h0) return;
  const h1 = box.offsetHeight;
  if (Math.abs(h1 - h0) > 2)
    box.animate(
      [
        { height: h0 + 'px', overflow: 'hidden' },
        { height: h1 + 'px', overflow: 'hidden' }
      ],
      { duration: 230, easing: EASE }
    );
  root.animate(
    [
      { opacity: 0.1, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'none' }
    ],
    { duration: 190, easing: 'ease-out' }
  );
};
{
  const d0 = drawGear;
  drawGear = () => {
    const b = $('#gbox'),
      open = !$('#gearm').hidden;
    if (!open || !b.offsetWidth) return d0();
    if (b._t === gtab) return glide(b, d0);
    const h0 = b.offsetHeight;
    d0();
    if (calm) return;
    const h1 = b.offsetHeight;
    if (Math.abs(h1 - h0) > 2)
      b.animate(
        [
          { height: h0 + 'px', overflow: 'hidden' },
          { height: h1 + 'px', overflow: 'hidden' }
        ],
        { duration: 240, easing: EASE }
      );
    b.querySelector('.gw')?.animate(
      [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 200, easing: 'ease-out' }
    );
  };
  const s0 = drawSaves;
  drawSaves = () => ($('#saves').hidden ? s0() : glide($('#sbody'), s0));
  const k0 = drawKeep;
  drawKeep = (...a) => ($('#keep').hidden ? k0(...a) : glide($('#kbody'), () => k0(...a)));
  let tw = null;
  const t0 = drawTut;
  drawTut = (...a) => {
    const same = tw === tt;
    tw = tt;
    if ($('#tut').hidden) return t0(...a);
    same ? glide($('#tb_'), () => t0(...a)) : across($('#tb_'), () => t0(...a), $('#tb_'));
  };
  const r0 = render;
  let rv;
  render = () => {
    const P = $('#panel'),
      t = view ? view.t : tab,
      same = !P.hidden && rv === t && t !== 'loot' && !(t === 'map' && !view) && t !== 'gate';
    rv = t;
    same ? glide($('#pb'), r0) : r0();
  };
}
// ---------- a second tap on a job takes it
{
  let id = 0,
    at = 0,
    px = 0,
    py = 0;
  const go = () => {
    const b = $(
      '.jcard [data-a="hand"]:not(:disabled),.jcard [data-a="mtake"]:not(:disabled),.jcard [data-a="mtrack"]'
    );
    if (!b) return false;
    const take = b.dataset.a === 'mtake';
    b.click();
    if (take && jobBy(id)?.has) {
      foley('metal', 0.4, 0.1);
      $('.jcard')?.animate?.(
        [
          { transform: 'scale(1.05)', filter: 'brightness(1.5)' },
          { transform: 'none', filter: 'none' }
        ],
        { duration: 260 }
      );
    }
    return true;
  };
  const m0 = mapTap;
  mapTap = (c, x, y) => {
    const now = performance.now();
    if (view?.t !== 'gate' && id && id === JOBSEL && now - at < 480 && hyp(x - px, y - py) < 36) {
      at = 0;
      if (go()) return;
    }
    m0(c, x, y);
    id = JOBSEL;
    at = performance.now();
    px = x;
    py = y;
  };
  const p0 = ACT.mpick;
  ACT.mpick = v => {
    const now = performance.now();
    if (+v === JOBSEL && id === JOBSEL && now - at < 480) {
      at = 0;
      if (go()) return;
    }
    p0(v);
    id = JOBSEL;
    at = performance.now();
    px = py = -999;
  };
}
