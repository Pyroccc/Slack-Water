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
function mapShot(id) {
  shotSound();
  buzz(20);
  setTimeout(() => {
    const c = $('#mapc'),
      q = c?._jobs?.find(q => q.id === id);
    if (!c || !q || c.offsetParent === null) return;
    const P = c.parentElement,
      d = document.createElement('div');
    if (getComputedStyle(P).position === 'static') P.style.position = 'relative';
    document.querySelectorAll('.mhole').forEach(e => e.remove());
    const r = seeded((Number(id) * 31 + 7) | 0),
      cr = Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 6.283 + r() * 0.5,
          l = 14 + r() * 20,
          b = a + (r() - 0.5) * 0.7;
        return `M${(Math.cos(a) * 7).toFixed(1)} ${(Math.sin(a) * 7).toFixed(1)}L${(Math.cos(a) * l * 0.6).toFixed(1)} ${(Math.sin(a) * l * 0.6).toFixed(1)}L${(Math.cos(b) * l).toFixed(1)} ${(Math.sin(b) * l).toFixed(1)}`;
      }).join(''),
      rim = Array.from({ length: 15 }, (_, i) => {
        const a = (i / 15) * 6.283,
          l = 8.5 + r() * 4.5;
        return `${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)}`;
      }).join(' ');
    d.className = 'mhole';
    d.style.left = c.offsetLeft + q.x + 'px';
    d.style.top = c.offsetTop + q.y + 'px';
    d.innerHTML = `<svg viewBox="-40 -40 80 80"><circle class="fl" r="30"/><path d="${cr}" fill="none" stroke="#0b0807" stroke-width="1.5" stroke-linejoin="round" opacity=".85"/><path d="${cr}" fill="none" stroke="#e8dcc4" stroke-width=".5" transform="translate(.8 .9)" opacity=".5"/><polygon points="${rim}" fill="#cdbb98" stroke="#3a2c20" stroke-width=".8"/><circle r="6.4" fill="#1b1310"/><circle r="4.6" cx=".5" cy=".6" fill="#030202"/></svg>${calm ? '' : '<i></i><i></i><i></i>'}`;
    P.append(d);
    if (!calm)
      c.animate?.(
        [
          { transform: 'translate(0,0)' },
          { transform: 'translate(2px,3px)' },
          { transform: 'translate(-2px,-1px)' },
          { transform: 'none' }
        ],
        { duration: 130 }
      );
    setTimeout(() => d.classList.add('out'), 1100);
    setTimeout(() => d.remove(), 1700);
  }, 20);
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
const goldArrow = (s, a = 1) => {
  X.scale(s, s);
  X.globalAlpha = a;
  const g = X.createLinearGradient(0, -34, 0, 22);
  g.addColorStop(0, '#fff0be');
  g.addColorStop(0.45, '#f0bd4c');
  g.addColorStop(1, '#a8641c');
  X.lineJoin = 'round';
  X.beginPath();
  X.moveTo(0, 22);
  X.quadraticCurveTo(5, 6, 23, -5);
  X.quadraticCurveTo(13, -5, 8, -7);
  X.lineTo(9.5, -32);
  X.lineTo(0, -27);
  X.lineTo(-9.5, -32);
  X.lineTo(-8, -7);
  X.quadraticCurveTo(-13, -5, -23, -5);
  X.quadraticCurveTo(-5, 6, 0, 22);
  X.closePath();
  X.strokeStyle = '#120b06';
  X.lineWidth = 5;
  X.stroke();
  X.fillStyle = g;
  X.fill();
  X.strokeStyle = '#fff6d8aa';
  X.lineWidth = 1.2;
  X.beginPath();
  X.moveTo(-7.4, -28);
  X.lineTo(-6, -7);
  X.stroke();
};
{
  drawDueArrows.after(() => {
    const age = tick - DUEAT;
    if (!running || age > 6 || age < 0 || G.dead) return;
    const p = traderAt(DUEF || G.f);
    if (!p) return;
    const a = Math.min(1, age * 5, (6 - age) * 1.4),
      pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * 3.1416) * 0.55 : 1,
      home = hyp(p.x - G.x, p.y - G.y),
      gx = iso(p.x, p.y),
      me = iso(G.x, G.y),
      an = Math.atan2(gx[1] - me[1], gx[0] - me[0]),
      R0 = Math.min(vw, vh) * 0.26,
      bob = calm ? 0 : Math.sin(tick * 2.6) * 4,
      [sx, sy] = toScreen(G.x, G.y, 34),
      x = sx + Math.cos(an) * (R0 + bob),
      y = sy + Math.sin(an) * (R0 + bob) * 0.8,
      S0 = clamp(Math.min(vw, vh) / 430, 0.9, 1.7);
    X.save();
    X.globalAlpha = a * 0.5;
    X.globalCompositeOperation = 'lighter';
    shineAt(x, y, 74 * S0 * pop, '#f0a93c', 0.55 * a);
    X.restore();
    if (!calm)
      for (let i = 1; i < 4; i++) {
        const u = (tick * 1.5 + i / 3) % 1;
        X.save();
        X.translate(sx + Math.cos(an) * R0 * (0.3 + u * 0.55), sy + Math.sin(an) * R0 * 0.8 * (0.3 + u * 0.55));
        X.rotate(an - Math.PI / 2);
        goldArrow(0.5 * S0, Math.sin(u * 3.1416) * 0.55 * a);
        X.restore();
      }
    X.save();
    X.translate(x, y);
    X.rotate(an - Math.PI / 2);
    goldArrow(1.55 * S0 * pop, a);
    X.restore();
    X.save();
    X.globalAlpha = a;
    X.textAlign = 'center';
    X.lineJoin = 'round';
    X.strokeStyle = '#0b090a';
    const ty = sy + Math.sin(an) * R0 * 0.8 > sy ? y + 56 * S0 : y - 52 * S0;
    X.font = `700 ${22 * S0}px Rokkitt, Georgia, serif`;
    X.lineWidth = 5;
    X.strokeText('Job done', x, ty);
    X.fillStyle = '#ffe3a0';
    X.fillText('Job done', x, ty);
    X.font = `600 ${14 * S0}px Barlow, sans-serif`;
    X.lineWidth = 4;
    const s = `Collect at ${BN[DUEF || G.f]}, ${Math.round(home / 12)} m`;
    X.strokeText(s, x, ty + 18 * S0);
    X.fillStyle = '#efe4cf';
    X.fillText(s, x, ty + 18 * S0);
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
  `<style>#gun.hols{opacity:.45}#gun.hols::after{content:' (holstered)'}.mhole{position:absolute;width:0;height:0;z-index:5;pointer-events:none}.mhole svg{position:absolute;left:-46px;top:-46px;width:92px;height:92px;overflow:visible;animation:mho .16s cubic-bezier(.1,1.6,.4,1)}.mhole .fl{fill:#fff3cf;animation:mfl .16s ease-out forwards}.mhole i{position:absolute;width:26px;height:26px;border-radius:50%;background:radial-gradient(#cfc4b0aa,#cfc4b000 70%);animation:msm 1s ease-out forwards;left:-13px;top:-13px}.mhole i:nth-of-type(2){animation-delay:.08s;--x:16px}.mhole i:nth-of-type(3){animation-delay:.16s;--x:-14px}.mhole.out{opacity:0;transition:opacity .5s}@keyframes mho{0%{transform:scale(2.2)}}@keyframes mfl{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(1.7)}}@keyframes msm{0%{opacity:.8;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(var(--x,4px),-38px) scale(2)}}</style>`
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
