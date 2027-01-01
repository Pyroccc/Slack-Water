// Slack Water: the moments. A job marked with a round through the map, a charge going to ground, a level, a job done, and what happens when you will not stop shooting in somebody's yard.
let HOLS = 0;
function holster(on = !HOLS) {
  if (on === !!HOLS || (!gun() && on)) return;
  HOLS = on ? 1 : 0;
  reload = 0;
  clk(on ? 'drag' : 'rel', 0, 0.8, 0.8);
  foley('leather', 0.9, 0.06);
  if (!on) {
    clk('lift', 0.1, 0.7);
    cool = Math.max(cool, 0.28);
  }
  if (on && stance) setStance(false);
  if (!(holster.t > tick)) {
    holster.t = tick + 90;
    note(on ? 'Holstered. You move a touch faster. Fire, or hold reload again, to draw.' : 'Drawn.', 3);
  }
  padBuzz(14);
}
{
  const f0 = tryFire;
  tryFire = () => {
    if (HOLS) {
      if (!(tryFire.t > performance.now())) {
        tryFire.t = performance.now() + 260;
        holster(false);
      }
      return;
    }
    f0();
  };
  const s0 = setStance;
  setStance = (...a) => {
    s0(...a);
    if (stance && HOLS) holster(false);
  };
  const g0 = swapGun;
  swapGun = (...a) => {
    if (HOLS) return holster(false);
    g0(...a);
  };
  startWorld.after(() => {
    HOLS = 0;
  });
  let rh = 0,
    did = 0;
  const arm = () => {
      rh = performance.now();
      did = 0;
    },
    off = () => {
      rh = 0;
    };
  const r = $('#reload');
  r.addEventListener('pointerdown', arm);
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) r.addEventListener(e, off);
  setInterval(() => {
    if (!G || !running) {
      rh = 0;
      return;
    }
    if (KBU && keys.reload) {
      if (!rh) arm();
    } else if (rh && !r.matches(':active')) off();
    if (rh && !did && performance.now() - rh > 430) {
      did = 1;
      holster();
    }
  }, 40);
  const p0 = padPlay;
  let yT = 0,
    yD = 0;
  padPlay = (p, hit, down, up_) => {
    if (hit.y) {
      hit.y = 0;
      yT = performance.now();
      yD = 0;
    }
    if (yT && down.y && !yD && performance.now() - yT > 420) {
      yD = 1;
      holster();
    }
    if (up_.y && yT) {
      if (!yD) hit.y = 1;
      yT = 0;
    }
    p0(p, hit, down, up_);
  };
  updateHud.after(() => {
    $('#gun').classList.toggle('hols', !!HOLS);
  });
}
/* ---------- the map: pick a job and it takes a round ---------- */
function shotSound(k = 1) {
  if (AC?.state !== 'running' || !G.vol) return;
  const g = gun() || { k: 'kestrel', up: {}, parts: {} };
  try {
    gunSound({ ...g, k: ['xbow', 'mill'].includes(g.k) ? 'kestrel' : g.k, att: null, up: {} }, 0.5 * k);
  } catch (e_) {
    oops(e_, 'moments');
  }
  const t = AC.currentTime;
  layerN(t + 0.012, 900, 0.05, 0.3 * k, 'bandpass', 0.8);
  layerN(t + 0.05, 420, 0.16, 0.22 * k, 'lowpass');
}
/* A mark on a pin: the round through it, or a soft glow. It is held to the job and not to the glass, so it stays put while the map flies, drags or zooms. */
const PINFX = [];
let pinRaf = 0;
function pinAt(id) {
  const c = $('#mapc'),
    q = c?._jobs?.find(q => q.id === id);
  if (!q || !c._k || c.offsetParent === null) return null;
  // _jobs is from the last full painting; the view may have moved since
  const [k, x, y] = c._k,
    V = c._v;
  return { c, x: (q.x / k + x - V.x) * V.k, y: (q.y / k + y - V.y) * V.k };
}
function pinFx(kind, id, life, make) {
  for (const p of PINFX) if (p.kind === kind) p.end = 0;
  PINFX.push({ kind, id, life, make, born: performance.now(), end: Infinity, d: null });
  pinRaf ||= requestAnimationFrame(pinStep);
}
function pinPlace(p, at) {
  p.d.hidden = !at;
  if (!at) return;
  if (p.d.parentElement !== at.c.parentElement) {
    // the page was drawn again: carry on from where it was
    p.d.style.setProperty('--d', `${Math.round(p.born - performance.now())}ms`);
    at.c.after(p.d);
  }
  p.d.style.left = at.c.offsetLeft + at.x + 'px';
  p.d.style.top = at.c.offsetTop + at.y + 'px';
}
// the map calls this each time it moves, so a mark never trails a frame behind
function pinsPlace() {
  for (const p of PINFX) if (p.d) pinPlace(p, pinAt(p.id));
}
function pinStep() {
  const now = performance.now();
  for (const p of [...PINFX]) {
    const at = $('#panel').hidden ? null : pinAt(p.id);
    if (!p.d && at && at.x > 4 && at.y > 4 && at.x < at.c.clientWidth - 4 && at.y < at.c.clientHeight - 4 && p.end) {
      p.born = now;
      p.end = now + p.life;
      p.d = p.make(at.c);
    }
    // a pick from the list waits for its pin to come into view, but not forever
    if (now > p.end || $('#panel').hidden || (!p.d && !FLY.id && now - p.born > 1500)) {
      p.d?.remove();
      PINFX.splice(PINFX.indexOf(p), 1);
      continue;
    }
    if (!p.d) continue;
    if (p.kind === 'hole' && !p.claimed && G.tasks.some(t => t.id === p.id)) {
      // claimed: the stamp has the place now
      p.claimed = 1;
      p.d.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: 'forwards' });
      p.end = Math.min(p.end, now + 160);
    }
    pinPlace(p, at);
  }
  pinRaf = PINFX.length ? requestAnimationFrame(pinStep) : 0;
}
// the first pick of a job on the board puts a round through it. After that, and for anything already yours, it only glows
function jobMark({ t, has }) {
  if (has || t.shot) return jobGlow(t.id);
  if (!PINFX.some(p => p.kind === 'hole' && p.id === t.id && p.end)) mapShot(t);
}
function jobGlow(id) {
  const q = jobBy(id);
  if (!q) return;
  const col = !q.has ? '239,230,214' : q.t.t === 'fetch' ? '111,224,143' : '240,196,101';
  eventBus.emit('audio:event', { name: 'ui:task_glow', task_id: id, claimed: !!q.has });
  pinFx('glow', id, 640, () => {
    const d = document.createElement('div');
    d.className = 'mglow';
    d.style.setProperty('--c', col);
    return d;
  });
  requestAnimationFrame(() => {
    const row = $(`#pb .jl[data-v="${id}"],#pb .jl[data-job="${id}"]`);
    row?.animate?.([{ boxShadow: `0 0 12px rgba(${col},.55)` }, { boxShadow: `0 0 12px rgba(${col},0)` }], {
      duration: 560,
      easing: 'ease-out'
    });
  });
}
function holeArt(id) {
  const r = seeded((Number(id) * 31 + 7) | 0),
    n1 = v => v.toFixed(1),
    at = (a, l) => `${n1(Math.cos(a) * l)} ${n1(Math.sin(a) * l)}`;
  let cracks = '',
    flaps = '',
    chips = '';
  // cracks: wide at the hole, nothing at the tip, some of them forked
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + r() * 0.5,
      l = 17 + r() * 19,
      b = a + (r() - 0.5) * 0.5,
      w = 0.1 + r() * 0.05;
    cracks += `M${at(a - w, 7)}L${at((a + b) / 2 + 0.05, l * 0.55)}L${at(b, l)}L${at((a + b) / 2 - 0.02, l * 0.55)}L${at(a + w, 7)}Z`;
    if (r() > 0.45) {
      const f = b + (r() > 0.5 ? 0.5 : -0.5);
      cracks += `M${at((a + b) / 2 - 0.04, l * 0.5)}L${at(f, l * 0.82)}L${at((a + b) / 2 + 0.05, l * 0.56)}Z`;
    }
  }
  // torn paper, bent outward, each flap lit from the upper left
  const N = 11;
  for (let i = 0; i < N; i++) {
    const a = ((i + r() * 0.7) / N) * 6.283,
      w = (3.1416 / N) * (0.9 + r() * 0.7),
      l = 8.6 + r() * r() * 8.5,
      lit = 0.5 - 0.5 * Math.cos(a - 0.785),
      c = [
        [96, 134],
        [74, 136],
        [52, 124]
      ].map(([lo, up]) => Math.round(lo + up * lit));
    flaps += `<path d="M${at(a - w, 6.2)}L${at(a - w * 0.5, l * 0.86)}L${at(a + w * 0.15, l)}L${at(a + w * 0.7, l * 0.8)}L${at(a + w, 6.2)}Z" fill="rgb(${c})"/>`;
  }
  if (!calm)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + r() * 0.7,
        l = 24 + r() * 26,
        s = 1.2 + r() * 1.5;
      chips += `<path class="chp" style="--x:${n1(Math.cos(a) * l)}px;--y:${n1(Math.sin(a) * l)}px;--r:${Math.round(r() * 500 - 250)}deg" d="M${n1(-s)} ${n1(-s * 0.6)}L${n1(s)} ${n1(-s)}L${n1(s * 0.5)} ${n1(s)}Z" fill="${i % 2 ? '#d9c9a6' : '#a8946f'}"/>`;
    }
  return `<svg viewBox="-40 -40 80 80"><defs><radialGradient id="mhs"><stop offset=".25" stop-color="#120a06" stop-opacity=".8"/><stop offset=".6" stop-color="#2a170c" stop-opacity=".32"/><stop offset="1" stop-color="#2a170c" stop-opacity="0"/></radialGradient><radialGradient id="mhd" cx=".6" cy=".62" r=".62"><stop offset=".55" stop-color="#020101"/><stop offset=".86" stop-color="#1d120c"/><stop offset="1" stop-color="#4c3625"/></radialGradient><radialGradient id="mhf"><stop offset="0" stop-color="#fffdf2"/><stop offset=".4" stop-color="#ffe2a0" stop-opacity=".85"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs><circle r="24" fill="url(#mhs)"/><path d="${cracks}" fill="#f0e4cb" opacity=".38" transform="translate(.7 .8)"/><path d="${cracks}" fill="#0b0807" opacity=".92"/><g opacity=".5" transform="translate(1.1 1.5)" style="filter:brightness(0)">${flaps}</g><g stroke="#33251a" stroke-width=".55" stroke-linejoin="round">${flaps}</g><circle r="6.9" fill="url(#mhd)"/><path d="M-4.7 4.9A6.800 6.800 0 0 0 4.900 4.700" fill="none" stroke="#a98d68" stroke-width=".8" stroke-linecap="round" opacity=".75"/>${calm ? '' : `<circle class="rng" r="16" fill="none" stroke="#f3e6c8" stroke-width="1.2"/><circle class="fl" r="30" fill="url(#mhf)"/>`}${chips}</svg>${calm ? '' : '<i></i><i></i><i></i>'}`;
}
function mapShot(t) {
  const id = t.id;
  pinFx('hole', id, 2000, c => {
    t.shot = 1;
    shotSound();
    buzz(20);
    const d = document.createElement('div');
    d.className = 'mhole';
    d.innerHTML = holeArt(id);
    if (!calm)
      for (const e of [c, d])
        e.animate?.(
          [
            { transform: 'translate(0,0)' },
            { transform: 'translate(2px,3px)' },
            { transform: 'translate(-2px,-1px)' },
            { transform: 'none' }
          ],
          { duration: 130 }
        );
    return d;
  });
}
/* ---------- a Stray Charge lets go ---------- */
let ARCS = [];
{
  orbOut.after((e, by) => {
    const pd = hyp(e.x - G.x, e.y - G.y),
      v = clamp(1.15 - pd / 760, 0.05, 1),
      n = [7, 11, 16][LV];
    ARCS.push({ x: e.x, y: e.y, l: 0.9, s: e.id || 1, n, T: [] });
    const A = ARCS.at(-1);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + R(-0.25, 0.25),
        d = R(46, 130),
        gx = e.x + Math.cos(a) * d,
        gy = e.y + Math.sin(a) * d;
      A.T.push({ gx, gy, t0: R(0, 0.16), l: R(0.14, 0.34) });
      if (i % 2 === 0) {
        decal(gx, gy, R(0.16, 0.3), '#0a0a0e', R(0, 6), 0.7);
      }
      for (let k = 0; k < 3; k++)
        fx.push({ t: 'em', x: gx, y: gy, z: 3, vx: R(-70, 70), vy: R(-70, 70), vz: R(50, 210), l: R(0.25, 0.7) });
    }
    decal(e.x, e.y, 0.8, '#0a0a0e', R(0, 6), 0.8);
    for (let i = 0; i < 30; i++) {
      const a = R(0, 6.28),
        q = R(60, 330);
      fx.push({
        t: 'em',
        x: e.x,
        y: e.y,
        z: R(28, 46),
        vx: Math.cos(a) * q,
        vy: Math.sin(a) * q,
        vz: R(-40, 190),
        l: R(0.25, 0.9)
      });
    }
    for (let i = 0; i < 9; i++)
      fx.push({
        t: 'sm',
        x: e.x + R(-14, 14),
        y: e.y + R(-14, 14),
        z: R(20, 48),
        vx: R(-20, 20),
        vy: R(-20, 20),
        l: R(0.7, 1.5)
      });
    ring(e.x, e.y, 120, '#a9d4ff');
    ring(e.x, e.y, 60, '#ffffff');
    flashes.push({ x: e.x, y: e.y, z: 38, l: 0.26 });
    shake = Math.min(12, shake + 8 * v);
    slowT = Math.max(slowT, 0.07);
    padBuzz(70);
    buzz(45);
    for (const o of ents)
      if (o !== e && o.hp > 0 && o.k !== 'orb' && hyp(o.x - e.x, o.y - e.y) < 92 && (by !== P0 || foe(o, P0))) {
        hurt(o, 26, by);
        o.stun_ = 0.5;
        o.stag = Math.max(o.stag || 0, 0.6);
      }
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerT(t, 82, 0.5, 1 * v, 'sine', 30);
      layerN(t, 700, 0.12, 1.1 * v, 'lowpass');
      layerN(t, 2600, 0.05, 0.55 * v, 'bandpass', 0.6);
      for (let i = 0; i < 9; i++)
        layerN(t + 0.03 + i * R(0.03, 0.055), R(1300, 2800), R(0.012, 0.035), 0.5 * v * (1 - i / 11), 'bandpass', 0.8);
      layerT(t + 0.05, 100, 0.55, 0.2 * v, 'sawtooth', 58);
      layerN(t + 0.2, 190, 0.8, 0.4 * v, 'lowpass');
    }
  });
}
{
  stepWorld.after(dt => {
    if (ARCS.length) {
      for (const a of ARCS) a.l -= dt;
      ARCS = ARCS.filter(a => a.l > 0);
    }
  });
  drawExtras.after((Q, vis) => {
    for (const A of ARCS)
      if (vis(A.x, A.y, 140))
        Q.push([
          A.x + A.y + 60,
          7,
          () => {
            const el = 0.9 - A.l,
              c = iso(A.x, A.y, 38);
            X.save();
            X.globalCompositeOperation = 'lighter';
            if (el < 0.3) {
              const k = 1 - el / 0.3;
              shineAt(c[0], c[1], 150 * (1 - k * 0.4), '#4f9cff', k * 0.9);
              shineAt(c[0], c[1], 46 * k + 8, '#ffffff', k);
            }
            X.lineCap = X.lineJoin = 'round';
            for (let i = 0; i < A.T.length; i++) {
              const q = A.T[i],
                u = (el - q.t0) / q.l;
              if (u < 0 || u > 1) continue;
              const g = iso(q.gx, q.gy, 2),
                jig = calm ? 0 : Math.floor(el * 30),
                P = [c];
              for (let k = 1; k < 8; k++) {
                const f = k / 8,
                  w = 15 * Math.sin(f * 3.1416);
                P.push([
                  c[0] + (g[0] - c[0]) * f + (hq_(i * 9 + k, jig, 1) - 0.5) * w * 2,
                  c[1] + (g[1] - c[1]) * f - Math.sin(f * 3.1416) * 26 + (hq_(i * 9 + k, jig, 2) - 0.5) * w
                ]);
              }
              P.push(g);
              const al = 1 - u;
              for (const [w, col] of [
                [7, `rgba(60,130,255,${al * 0.3})`],
                [2.6, `rgba(150,205,255,${al * 0.9})`],
                [1, `rgba(255,255,255,${al})`]
              ]) {
                X.strokeStyle = col;
                X.lineWidth = w;
                X.beginPath();
                P.forEach((p, k) => (k ? X.lineTo(...p) : X.moveTo(...p)));
                X.stroke();
              }
              if (i % 3 === 0) {
                X.beginPath();
                X.moveTo(...P[4]);
                X.lineTo(P[4][0] + (hq_(i, jig, 3) - 0.5) * 40, P[4][1] + (hq_(i, jig, 4) - 0.5) * 34);
                X.strokeStyle = `rgba(170,215,255,${al * 0.7})`;
                X.lineWidth = 1;
                X.stroke();
              }
              shineAt(g[0], g[1], 12, '#9fd0ff', al * 0.8);
            }
            X.restore();
          }
        ]);
  });
  drawLights.after((vis, glows) => {
    for (const A of ARCS)
      if (vis(A.x, A.y, 260))
        shine(null, A.x, A.y, 330, [130, 190, 255], clamp(A.l * 1.6 - 0.5, 0, 1) * (calm ? 0.8 : 0.7 + rnd() * 0.4));
  });
}
/* ---------- a job is done: hear it, and see where to go ---------- */
let DUEAT = -99,
  DUEF = null;
{
  const c0 = credit;
  credit = (e, by) => {
    const w = G.tasks.filter(t => t.ok).length;
    c0(e, by);
    const L = G.tasks.filter(t => t.ok);
    if (L.length > w) {
      const t = L.at(-1);
      jobDone(t);
    }
  };
}
function jobDone(t) {
  DUEAT = tick;
  DUEF = t.f;
  G.track = t.id;
  G.way = null;
  if (AC?.state === 'running' && G.vol) {
    const q = AC.currentTime;
    for (const [d, f, a] of [
      [0, 98, 0.8],
      [0.19, 98, 0.5],
      [0.38, 147, 0.9]
    ]) {
      layerT(q + d, f, 0.34, a * 0.7, 'triangle', f * 0.72);
      layerN(q + d, 340, 0.1, a * 0.8, 'lowpass');
      layerT(q + d, f * 2, 0.22, a * 0.16, 'sawtooth', f * 1.9);
    }
    layerN(q + 0.4, 240, 0.7, 0.3, 'lowpass');
  }
  buzz([30, 60, 60]);
  padBuzz(60);
}
const DUELONG = 4.5;
{
  // said once, quietly: which way, what, and how far
  drawDueArrows.after(() => {
    const age = tick - DUEAT;
    if (!running || age > DUELONG || age < 0 || G.dead) return;
    const p = traderAt(DUEF || G.f);
    if (!p) return;
    const u = clamp(age / 0.5, 0, 1),
      a = u * u * (3 - 2 * u) * clamp((DUELONG - age) / 0.9, 0, 1),
      gx = iso(p.x, p.y),
      me = iso(G.x, G.y),
      an = Math.atan2(gx[1] - me[1], gx[0] - me[0]),
      R0 = Math.min(vw, vh) * 0.23,
      [sx, sy] = toScreen(G.x, G.y, 34),
      x = sx + Math.cos(an) * R0,
      y = sy + Math.sin(an) * R0 * 0.8,
      S0 = clamp(Math.min(vw, vh) / 430, 0.95, 1.5),
      ty = Math.sin(an) > -0.1 ? y + 27 * S0 : y - 29 * S0;
    X.save();
    X.translate(x - Math.cos(an) * (1 - u) * 7, y - Math.sin(an) * (1 - u) * 7);
    X.rotate(an);
    dueMark(GOLD, 1.15 * S0, a);
    X.restore();
    X.save();
    X.globalAlpha = a * 0.92;
    X.textAlign = 'center';
    X.lineJoin = 'round';
    X.strokeStyle = '#0b090acc';
    X.lineWidth = 3;
    for (const [t, dy, w, c] of [
      ['Job done', 0, `600 ${14 * S0}px`, '#e4d6b4'],
      [`${BN[DUEF || G.f]}, ${Math.round(hyp(p.x - G.x, p.y - G.y) / 12)} m`, 16 * S0, `400 ${12.5 * S0}px`, '#c3b79f']
    ]) {
      X.font = w + ' Barlow, sans-serif';
      X.strokeText(t, x, ty + dy);
      X.fillStyle = c;
      X.fillText(t, x, ty + dy);
    }
    X.restore();
  });
}
/* ---------- somebody else's yard ---------- */
const YSAY = [
  'Hey! What are you doing? Stop shooting.',
  'I said stop. There are people here.',
  'Last time. Put it away or we put you down.'
];
let YH = {};
{
  const f0 = fire;
  fire = (s, g, a, o) => {
    f0(s, g, a, o);
    if (o !== P0 || G.in || G.turn || SCH_()) return;
    const f = holdOf(FK.find(f => inCamp(f, G.x, G.y)));
    if (!f || hostile(f)) return;
    const M = ents.filter(e => e.man && !e.tur && e.f === f && e.hp > 0 && !e.crew && hyp(e.x - G.x, e.y - G.y) < 520);
    if (
      !M.length ||
      ents.some(
        e =>
          e.hp > 0 &&
          e.tgt &&
          foe(e, P0) &&
          (!e.man || e.tgt === P0 || e.tgt.f === f) &&
          hyp(e.x - G.x, e.y - G.y) < 620
      )
    )
      return;
    const h = (YH[f] ??= { n: 0, t: tick, s: 0 });
    h.n += g.att?.sup || g.up?.qt ? 0.5 : 1;
    h.t = tick;
    for (const e of M) if (!e.fix && !e.act && !e.route && rnd() < 0.5) e.look = 0.4;
    const st = h.n > 17 ? 3 : h.n > 10 ? 2 : h.n > 4 ? 1 : 0;
    if (st <= h.s) return;
    h.s = st;
    const e = M.sort((a, b) => hyp(a.x - G.x, a.y - G.y) - hyp(b.x - G.x, b.y - G.y))[0];
    e.ang = Math.atan2(G.y - e.y, G.x - e.x);
    YELL.push({ e, s: YSAY[st - 1], l: 4 });
    foley('heave', 0.9);
    if (st > 1) rep(f, -4);
    if (st === 3)
      setTimeout(() => {
        h.armed = 1;
      }, 900);
  };
  const d0 = fire;
  fire = (s, g, a, o) => {
    d0(s, g, a, o);
    if (o !== P0) return;
    const f = holdOf(FK.find(f => inCamp(f, G.x, G.y))),
      h = f && YH[f];
    if (!h?.armed || hostile(f)) return;
    h.armed = 0;
    h.s = 0;
    h.n = 0;
    rep(f, -18);
    for (const e of ents)
      if (e.man && e.f === f && !e.crew && !e.fix && hyp(e.x - G.x, e.y - G.y) < 900) {
        e.mad = 45;
        e.tgt = P0;
        e.mem = 8;
        e.act = null;
        e.lx = G.x;
        e.ly = G.y;
      }
    note(`${FACTIONS[f].name} have had enough of you.`, 5);
  };
  stepWorld.after(dt => {
    for (const y of YELL) y.l -= dt;
    YELL = YELL.filter(y => y.l > 0 && y.e.hp > 0);
    for (const f in YH) {
      const h = YH[f];
      if (tick - h.t > 12) {
        h.n = Math.max(0, h.n - dt * 0.6);
        if (!h.n) {
          h.s = 0;
          h.armed = 0;
        }
      }
    }
  });
  startWorld.after(() => {
    YH = {};
    YELL = [];
    DUEAT = -99;
    ARCS = [];
  });
}
let YELL = [];
{
  drawDueArrows.after(() => {
    if (!running) return;
    for (const y of YELL) {
      const [x, y0] = toScreen(y.e.x, y.e.y, 84),
        a = Math.min(1, y.l * 2, (4 - y.l) * 6);
      X.save();
      X.globalAlpha = a;
      X.font = '700 15px Barlow, sans-serif';
      X.textAlign = 'center';
      const w = X.measureText(y.s).width / 2 + 11,
        cx = clamp(x, w + 6, vw - w - 6),
        cy = Math.max(34, y0 - 12);
      X.fillStyle = '#efe4cfee';
      X.strokeStyle = '#120b08';
      X.lineWidth = 2;
      X.beginPath();
      X.roundRect(cx - w, cy - 17, w * 2, 25, 5);
      X.stroke();
      X.fill();
      X.beginPath();
      X.moveTo(x - 6, cy + 7);
      X.lineTo(x + 6, cy + 7);
      X.lineTo(x, cy + 15);
      X.fill();
      X.fillStyle = '#8e1d14';
      X.fillText(y.s, cx, cy + 1);
      X.restore();
    }
  });
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#gun.hols{opacity:.45}#gun.hols::after{content:' (holstered)'}.mhole,.mglow{position:absolute;width:0;height:0;pointer-events:none;--d:0ms}.mhole{animation:mhx .5s calc(var(--d) + 1.5s) ease-in both}.mhole svg{position:absolute;left:-46px;top:-46px;width:92px;height:92px;overflow:visible;animation:mho .18s var(--d) cubic-bezier(.1,1.6,.4,1) both}.mhole .fl{animation:mfl .18s var(--d) ease-out both}.mhole .rng{animation:mrg .34s var(--d) ease-out both}.mhole .chp{animation:mch .62s var(--d) cubic-bezier(.1,.7,.4,1) both}.mhole i{position:absolute;width:26px;height:26px;border-radius:50%;background:radial-gradient(#cfc4b0aa,#cfc4b000 70%);animation:msm 1.1s var(--d) ease-out both;left:-13px;top:-13px}.mhole i:nth-of-type(2){animation-delay:calc(var(--d) + .08s);--x:16px}.mhole i:nth-of-type(3){animation-delay:calc(var(--d) + .16s);--x:-14px}.mglow::before{content:'';position:absolute;left:-36px;top:-36px;width:72px;height:72px;border-radius:50%;background:radial-gradient(closest-side,rgba(var(--c),.3) 0,rgba(var(--c),.62) 42%,rgba(var(--c),.2) 64%,rgba(var(--c),0) 100%);animation:mgl .62s var(--d) ease-out both}@keyframes mhx{to{opacity:0}}@keyframes mho{0%{transform:scale(2.2)}}@keyframes mfl{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(1.7)}}@keyframes mrg{0%{opacity:.8;transform:scale(.5)}100%{opacity:0;transform:scale(2.1)}}@keyframes mch{0%{opacity:1;transform:none}60%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}@keyframes msm{0%{opacity:.8;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(var(--x,4px),-38px) scale(2)}}@keyframes mgl{0%{opacity:.35;transform:scale(.8)}25%{opacity:.85}100%{opacity:0;transform:scale(1.12)}}</style>`
);
/* ---------- getting better at this ---------- */
let LVF = 0;
{
  levelMoment.after(n => {
    LVF = 1.9;
    slowT = Math.max(slowT, 0.16);
    shake = Math.min(9, shake + 4);
    ring(G.x, G.y, 210, '#ffcf7a');
    setTimeout(() => ring(G.x, G.y, 130, '#fff1cf'), 90);
    for (let i = 0; i < [16, 34, 60][LV]; i++) {
      const a = R(0, 6.28),
        d = R(8, 46);
      fx.push({
        t: 'em',
        x: G.x + Math.cos(a) * d,
        y: G.y + Math.sin(a) * d,
        z: R(0, 12),
        vx: Math.cos(a) * R(4, 40),
        vy: Math.sin(a) * R(4, 40),
        vz: R(90, 270),
        l: R(0.6, 1.7)
      });
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.28;
      fx.push({
        t: 'sm',
        x: G.x + Math.cos(a) * 22,
        y: G.y + Math.sin(a) * 22,
        z: 3,
        vx: Math.cos(a) * 90,
        vy: Math.sin(a) * 90,
        l: 0.7
      });
    }
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerT(t, 62, 0.9, 1, 'sine', 31);
      layerN(t, 260, 0.35, 0.8, 'lowpass');
      layerN(t + 0.02, 1100, 0.06, 0.5, 'bandpass', 0.7);
      for (const [f, d] of [
        [98, 0.12],
        [147, 0.12],
        [196, 0.16],
        [247, 0.2]
      ]) {
        layerT(t + d, f, 1.9, 0.13, 'sawtooth', f);
        layerT(t + d, f * 1.004, 1.9, 0.16, 'triangle', f);
      }
      layerN(t + 0.1, 420, 1.6, 0.12, 'lowpass');
    }
    padBuzz(110);
  });
  stepWorld.after(dt => {
    if (LVF > 0) LVF -= dt;
  });
  drawLights.after((vis, glows) => {
    if (LVF > 0) shine(null, G.x, G.y, 330, [255, 196, 110], Math.min(1, LVF * 1.1));
  });
  drawExtras.after((Q, vis) => {
    if (!(LVF > 0)) return;
    const u = 1 - LVF / 1.9;
    Q.push([
      G.x + G.y - 3,
      7,
      () => {
        const p = iso(G.x, G.y),
          h = 210 * Math.min(1, u * 4),
          a = Math.max(0, Math.sin(Math.min(1, u * 1.15) * Math.PI)) ** 0.7;
        /* sin(pi) lands a hair below zero, and a root of that is NaN */ X.save();
        X.globalCompositeOperation = 'lighter';
        const g = X.createLinearGradient(0, p[1], 0, p[1] - h);
        g.addColorStop(0, `rgba(255,190,96,${0.5 * a})`);
        g.addColorStop(0.5, `rgba(240,140,60,${0.2 * a})`);
        g.addColorStop(1, 'rgba(240,140,60,0)');
        X.fillStyle = g;
        const w = 30 * (1 - u * 0.45);
        X.beginPath();
        X.moveTo(p[0] - w, p[1]);
        X.quadraticCurveTo(p[0], p[1] + w * 0.7, p[0] + w, p[1]);
        X.lineTo(p[0] + w * 0.72, p[1] - h);
        X.lineTo(p[0] - w * 0.72, p[1] - h);
        X.fill();
        for (const k of [0, 0.33, 0.66]) {
          const q = (u * 1.6 + k) % 1,
            r = 18 + q * 20;
          X.strokeStyle = `rgba(255,214,140,${(1 - q) * a * 0.8})`;
          X.lineWidth = 1.6;
          X.beginPath();
          X.ellipse(p[0], p[1] - q * 120, r * (1 - q * 0.4), r * 0.5 * (1 - q * 0.4), 0, 0, 7);
          X.stroke();
        }
        X.restore();
      }
    ]);
  });
}
