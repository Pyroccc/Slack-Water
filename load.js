// Slack Water: the minute before you are standing in it. Everything near you is painted, and every sound made, behind a picture, so the first step is as smooth as the hundredth.
const LTIPS = [
  'Nothing saves by itself. Save beside a lit bonfire.',
  'Throw scrap ahead of you. Dust shows where an anomaly begins.',
  'Hard rounds go through armor. Keep them for people who wear it.',
  'A minigun has to spin up before it fires. Use that second to get behind something.',
  'Power armor carries its battery on the back. Hit it there.',
  'When a Quillback paws the ground, step out of its lane and let it hit a wall.',
  'Portals close during the Turn. Be indoors before it starts.',
  'Raids stay on your map for six hours. A friendly base pays you for helping.',
  'A touch-up kit mends every layer of a suit, but only while it is above 80%.',
  'Crouch behind something low and most shots at you hit that instead.',
  'Animals ignore cover. When they are close, stand your ground and shoot.',
  'Whoever kills it owns the body. Everyone else has to ask.'
];
// how far across each picture its subject stands: an upright phone shows only a quarter of the width
const LPOS = [
    74, 48, 50, 52, 72, 50, 50, 55, 62, 50,
    50, 38, 42, 50, 50, 50, 55, 68, 40, 47,
    42, 52, 49, 45, 50, 55, 24, 30, 50, 50
  ].map(c => (c - 12.6) / 0.748 + '% 50%'),
  LNAME = [
    'The Green Island bridge',
    'River Street, high water',
    'A Lockkeeper on watch',
    'Second Street from the roofs',
    'The landing on First',
    'The Approach',
    'Oakwood Cemetery',
    'The blue water tower, Brunswick',
    'The grain silos',
    'Poestenkill Gorge',
    'The Federal Lock',
    'The old trolley barn',
    'The Ironworks',
    'The gasholder house',
    'Monument Square',
    'The school on the hill',
    'The Drowned Orchard',
    "Haymaker's Sink",
    'The Cinder Flats',
    'The cut under the tracks',
    'The road to Brunswick',
    'Under the Collar City Bridge',
    'The nave',
    'The diner on Hoosick',
    'The marina',
    'Prospect Park, the swings',
    'The Becalmed greenhouse',
    'The Cordon checkpoint',
    'The mast',
    'A yard that came loose'
  ],
  NOLOAD = navigator.webdriver && !window.__load;
let LSC = -1,
  LIMG = null;
var LOADING = 0;
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#load{position:fixed;inset:0;z-index:58;background:#07090b;overflow:hidden;opacity:1;transition:opacity .55s;user-select:none;-webkit-user-select:none;contain:strict}#load.bye{opacity:0;pointer-events:none}#load[hidden]{display:none}#load img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#load::after{content:"";position:absolute;inset:auto 0 0;height:58%;background:linear-gradient(to top,#04070af2,#04070a99 38%,#04070a00)}#load>div{position:absolute;z-index:1;left:calc(26px + var(--sl,0px));right:calc(122px + var(--sr,0px));bottom:calc(30px + var(--sb,0px))}#load b{display:block;font:800 clamp(27px,calc(var(--vw)*3.6),46px)/1 Rokkitt,Georgia,serif;color:#eee4cf;letter-spacing:-.01em}#load p{margin:9px 0 0;max-width:33em;font:500 17px/1.35 Barlow,sans-serif;color:#cbbd9f}#load svg{position:absolute;z-index:1;right:calc(26px + var(--sr,0px));bottom:calc(28px + var(--sb,0px));width:72px;height:72px;will-change:transform;animation:haul 1.35s cubic-bezier(.6,.02,.2,1) infinite}@keyframes haul{0%,8%{transform:rotate(0)}100%{transform:rotate(72deg)}}#load i{position:absolute;z-index:1;left:0;bottom:0;height:3px;width:100%;background:#d8a24a;transform-origin:0 50%;transform:scaleX(0);transition:transform .25s linear}#load small{position:absolute;z-index:1;right:calc(26px + var(--sr,0px));top:calc(20px + env(safe-area-inset-top));font:600 14.5px/1 Barlow,sans-serif;color:#e9dfca;opacity:.72;text-shadow:0 1px 5px #000}#load img{animation:ldz 14s linear both;transform-origin:50% 55%}@keyframes ldz{0%{transform:scale(1)}100%{transform:scale(1.075)}}#load u{position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:hidden}@media(prefers-reduced-motion:reduce){#load svg{animation-timing-function:linear;animation-duration:6s}}
#splash b{margin-top:6px}#splash span{letter-spacing:.16em;margin-top:3px}#splash .bless{margin-top:24px}</style>`
);
// a lock keeper's handwheel, hauled round one spoke at a time
const WHEEL = (() => {
  const S = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 0.4,
      c = Math.cos(a),
      s = Math.sin(a),
      n = (r, t) => `${(50 + c * r - s * t).toFixed(1)} ${(50 + s * r + c * t).toFixed(1)}`;
    S.push(
      `<path d="M${n(9, -5)}Q${n(24, -2.6)} ${n(36, -3.6)}L${n(36, 3.6)}Q${n(24, 2.6)} ${n(9, 5)}Z" fill="url(#lw)"/><circle cx="${(50 + c * 40).toFixed(1)}" cy="${(50 + s * 40).toFixed(1)}" r="5.6" fill="#8a5f22"/><circle cx="${(50 + c * 40 - 0.8).toFixed(1)}" cy="${(50 + s * 40 - 0.8).toFixed(1)}" r="3.4" fill="#e3b563"/>`
    );
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lw" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#efc777"/><stop offset=".5" stop-color="#b9812f"/><stop offset="1" stop-color="#6f4a18"/></linearGradient></defs><circle cx="50" cy="50" r="40" fill="none" stroke="#38250c" stroke-width="11"/><circle cx="50" cy="50" r="40" fill="none" stroke="url(#lw)" stroke-width="8"/><circle cx="50" cy="50" r="37.6" fill="none" stroke="#f3d596" stroke-opacity=".4" stroke-width="1"/>${S.join('')}<circle cx="50" cy="50" r="12" fill="#5a3b12"/><circle cx="50" cy="50" r="10" fill="url(#lw)"/><path d="M50 44.500L54.800 47.200V52.800L50 55.500L45.200 52.800V47.200Z" fill="#3a260b"/></svg>`;
})();
let LBAG = [];
function nextScene() {
  if (!LBAG.length)
    LBAG = SCENES.map((_, i) => i)
      .sort(() => Math.random() - 0.5)
      .sort((a, b) => (a === LSC) - (b === LSC));
  const n = LBAG.shift();
  LSC = n;
  LIMG = new Image();
  LIMG.alt = '';
  LIMG.src = 'data:image/webp;base64,' + SCENES[n];
  LIMG.style.objectPosition = LPOS[n] || '50% 46%';
  LIMG.nm = LNAME[n];
  LIMG.ready = LIMG.decode().catch(() => {});
} // waiting before it is wanted
if (!NOLOAD) setTimeout(nextScene, 1200);

/* ---------- what has to be ready ---------- */
function paintNear(x, y, far) {
  // streets, walls and roofs, nearest first
  const J = [];
  for (const [, b] of blocks
    .map(b => [hyp(b.x + b.w / 2 - x, b.y + b.h / 2 - y), b])
    .filter(q => q[0] < far)
    .sort((a, b) => a[0] - b[0])
    .slice(0, 34)) {
    if (b.wm) continue;
    b.wm = 1;
    J.push(
      () => {
        RAWC = 1;
        try {
          chunk(b);
        } finally {
          RAWC = 0;
        }
      },
      () => chunk(b)
    );
    for (const o of b.segs)
      if (o.z && o.k !== 'gas') {
        if (o.ey) J.push(() => facade(o.k, o.v, o.w, o.z, 0, o.base, o.col, o));
        if (o.ex) J.push(() => facade(o.k, o.v, o.h, o.z, 1, o.base, o.col, o));
        J.push(() => roof(o));
      }
  }
  return J;
}
let lastMe = null;
{
  const p0 = person1;
  person1 = (x, y, a) => {
    if (a.me && !a.co && !a.use && !a.mel) lastMe = a;
    p0(x, y, a);
  };
}
function loadJobs() {
  const J = [...Object.keys(SAK).map(k => () => sa(k)), () => gdSheets(G.own)], // what the anomalies are painted with, and the ground on the map
    o = here(),
    on = () => AC?.state === 'running';
  J.push(() => {
    if (on()) rainStart();
  });
  if (!G.in) J.push(...paintNear(o.x, o.y, 1300));
  J.push(
    () => {
      if (!SCH_()) boardOf(G.f);
    },
    () => rideGL && LV > 0 && !calm && rideGL()
  );
  for (const k of new Set([
    ...G.guns.filter(Boolean).map(g => gunKind(g.k)),
    'pistol',
    'rifle',
    'shot',
    'smg',
    'heavy'
  ]))
    J.push(() => {
      if (on() && !BAKED[k]?.length) keepShot(k, bakeShot(k, AC.sampleRate));
    });
  J.push(() => {
    $('#load u').innerHTML = G.inv
      .concat(G.guns.filter(Boolean), [G.suit, G.head, G.back].filter(Boolean))
      .map(i => art(i))
      .join('');
  });
  for (let i = 0; i < 4; i++)
    J.push(() => {
      if (G.dead) return;
      const r = running;
      running = true;
      try {
        update(1 / 60);
      } finally {
        running = r;
      }
    });
  const wd = vw / zoom,
    look = (dx, dy) => {
      camx = G.x + dx;
      camy = G.y + dy;
      draw();
    };
  for (let i = 0; i < 5; i++) J.push(() => look(0, 0));
  if (!G.in)
    for (const [a, b] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1]
    ]) {
      const [u, v] = unvec(a * wd * 0.45, b * wd * 0.3);
      J.push(
        () => look(u, v),
        () => look(u, v)
      );
    }
  for (let d = 0; d < 8; d++)
    for (let q = 0; q < 8; q++)
      J.push(() => {
        const a = lastMe;
        if (!a || PEC.size > 84) return;
        const oX = X,
          oM = M0;
        M0 = [zoom * dpr, cv.width / 2, cv.height / 2];
        try {
          person1(G.x, G.y, {
            ...a,
            ang: (d / 8) * 6.2832 + 0.785,
            step: (q / 8) * 75.4,
            mv: 154 / 110,
            wound: 0,
            flinch: 0,
            reload: false,
            fall: 0
          });
        } finally {
          X = oX;
          M0 = oM;
        }
      }); // you, walking every way there is
  J.push(
    () => {
      camx = G.x;
      camy = G.y;
      GSK = null;
      LB = null;
      draw();
    },
    () => {
      draw();
      hud();
    }
  );
  return J;
}
function tune(then) {
  // see how fast this device really draws, and settle the picture quality now instead of in front of you
  if (SET.gfx || G.in || document.hidden) return setTimeout(then, 100);
  const goal = SET.half ? 33.4 : 16.7;
  let F = [],
    l = 0,
    rounds = 0,
    k = 0;
  const go = t => {
    if (l) F.push(t - l);
    l = t;
    if (F.length < 16) {
      try {
        G.ang += 0.05;
        draw();
      } catch (e_) {
        oops(e_, 'load');
      }
      return requestAnimationFrame(go);
    }
    const m = F.slice(3).sort((a, b) => a - b)[6];
    if (m > goal * 1.32 && resI < STEPS.length - 1 && ++rounds < 5) {
      step_Q(m > goal * 2.2 && resI < STEPS.length - 2 ? 2 : 1);
      setLevel();
      for (k = 0; k < 2; k++)
        try {
          draw();
        } catch (e_) {
          oops(e_, 'load');
        }
      F = [];
      l = 0;
      return requestAnimationFrame(go);
    }
    if (!rounds) return setTimeout(then, 60);
    let n = 5;
    const again = () => {
      try {
        draw();
      } catch (e_) {
        oops(e_, 'load');
      }
      n-- ? requestAnimationFrame(again) : then();
    };
    again();
  };
  requestAnimationFrame(go);
}
let loadN = 0;
function loadUp() {
  if (NOLOAD || !G) return;
  const me = ++loadN,
    e = $('#load') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'load' }));
  LOADING = 1;
  if (!LIMG) nextScene();
  const img = LIMG,
    o = here();
  e.className = '';
  e.hidden = false;
  e.setAttribute('role', 'status');
  e.innerHTML = `<div><b>${DEVR ? 'Test room' : SCH_() ? 'The training yard' : esc(hoodAt(Math.floor((o.x - OX) / CW), Math.floor(o.y / CH)) || 'Troy')}</b><p>${LTIPS[Math.floor(Math.random() * LTIPS.length)]}</p></div>${WHEEL}<i></i><u></u>`;
  e.prepend(img);
  if (img.nm) {
    const c = document.createElement('small');
    c.textContent = img.nm;
    e.append(c);
  }
  const t0 = performance.now(),
    bar = e.querySelector('i');
  let J = null,
    n = 0,
    all = 1,
    shown = 0;
  const done = () => {
    if (me !== loadN) return;
    LOADING = 0;
    last = performance.now();
    drawn = false;
    slow = 0;
    jn = jank = 0;
    settle = tick + 2;
    keys.up = keys.down = keys.left = keys.right = 0;
    inp.mx = inp.my = inp.fire = 0;
    e.classList.add('bye');
    setTimeout(() => {
      if (!LOADING) {
        e.hidden = true;
        e.innerHTML = '';
      }
    }, 600);
    LIMG = null;
    setTimeout(() => {
      if (!LIMG) nextScene();
    }, 20000);
    wakeUp();
  };
  const go = () => {
    if (me !== loadN) return;
    const s = performance.now();
    if (!J) {
      try {
        J = loadJobs();
      } catch (x) {
        console.warn(x);
        J = [];
      }
      all = J.length || 1;
    }
    while (n < J.length && performance.now() - s < 22) {
      try {
        J[n]();
      } catch (x) {
        console.warn('while loading', x);
      }
      n++;
    }
    const p = Math.round((n / all) * 20) / 20;
    if (p !== shown) {
      shown = p;
      bar.style.transform = `scaleX(${p})`;
    }
    const T = performance.now() - t0;
    if ((n >= J.length && T > 1500 && (RN || AC?.state !== 'running' || T > 4500)) || T > 12000) return tune(done);
    requestAnimationFrame(go);
  };
  Promise.race([img.ready, new Promise(r => setTimeout(r, 700))]).then(() =>
    requestAnimationFrame(() => requestAnimationFrame(go))
  );
}
{
  play.after(() => {
    loadUp();
  });
  for (const t of ['keydown', 'keyup'])
    addEventListener(
      t,
      e => {
        if (LOADING) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      },
      true
    );
}

/* ---------- through a portal ---------- */
{
  ride.after((...a) => {
    if (!riding || NOLOAD) return;
    const g = GATE[riding.o.to],
      J = paintNear(g.x, g.y, 1000);
    const step = () => {
      if (!riding || !J.length) return;
      J.shift()();
      setTimeout(step, 24);
    };
    setTimeout(step, 500);
  });
}

/* ---------- turned sideways ---------- */
/* Android's browser takes over any page that scrolls and fills the window, then keeps the upright width for it after a turn, so half the page was cut off. It leaves a page alone if it isn't fully opaque */
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#title,#mirr,#news,#nwb,#tcard,#tip,#gearm,#where,#dead,#saves,#tut,#cred,#keep,#panel,#pb,#schp,#limbs,#turnme{opacity:.999}</style>'
);
