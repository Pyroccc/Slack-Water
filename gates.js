// Slack Water: the altars. Pay the portal master, the spiral burns for five minutes, and you ride it to another base.
const GATE = {};
let riding = null,
  gT = 0;
for (const f of FK) {
  const c = campOf(f),
    F = campFire(f),
    hs = HOUSE[f];
  let s = null;
  for (const m of [54, 44, 36]) {
    for (let r = 70; r < 390 && !s; r += 14)
      for (let i = 0; i < 20 && !s; i++) {
        const a = i * 0.31416 + 0.6,
          x = Math.round(c.x + Math.cos(a) * r),
          y = Math.round(c.y + Math.sin(a) * r);
        if (
          !freeAt(x, y, m) ||
          hyp(x - F.x, y - F.y) < 135 ||
          (Math.abs(x - hs.x - 60) < 90 && Math.abs(y - hs.y - hs.h - 20) < 75) ||
          sheltered(x, y) ||
          !clear_({ x: F.x + (x - F.x) * 0.3, y: F.y + (y - F.y) * 0.3 }, { x, y })
        )
          continue;
        const b = blockAt(x, y);
        if (
          b &&
          [
            [60, 0],
            [-60, 0],
            [0, 60],
            [0, -60]
          ].some(([p, q]) => inBld(b, x + p, y + q))
        )
          continue;
        const M = [
          [62, -8],
          [-62, -8],
          [0, -62],
          [0, 62],
          [50, 44],
          [-50, 44]
        ].find(([p, q]) => freeAt(x + p, y + q, 14));
        if (M) s = { x, y, mx: x + M[0], my: y + M[1] };
      }
    if (s) break;
  }
  GATE[f] = s;
}
const gateOpen = f => G?.gate && G.gate.f === f && G.gate.t > 0 && G.turn !== 2,
  GRANK = 3;
const gateAllied = p => holdOf(p) === G.f || G.rep[holdOf(p)] > 25,
  gateM = (a, b) => Math.round(hyp(GATE[a].x - GATE[b].x, GATE[a].y - GATE[b].y) / 12),
  gatePrice = (a, b) => Math.round(((90 + gateM(a, b) * 0.8) * (gateAllied(b) ? 1 : 2.5)) / 10) * 10;
const gateShut = f =>
  hostileAt(f) || G.rep[holdOf(f)] < -30
    ? 'Closed. They would shoot you on the slab.'
    : !gateAllied(f) && rankOf(G.f) < GRANK
      ? `Opens when you are a ${RANKS[GRANK]} with your own people.`
      : '';
VIEW.gate = () => {
  const f = view.f,
    o = G.gate?.t > 0 ? G.gate : null,
    L = FK.filter(b => b !== f && GATE[b]).sort((a, b) => !!gateShut(a) - !!gateShut(b) || gateM(f, a) - gateM(f, b));
  return `<div class="ph"><h2>Portal master</h2><span class="held">${money(G.cash)}</span></div><p class="say">"${o ? 'It is already burning. Do not make it wait.' : 'Pay, step on, keep your elbows in. It stays open five minutes and it only goes one way.'}"</p>${o ? `<p class="ok">Open to ${BN[o.to]} for another ${mmss(o.t)}.${o.f !== f ? ` The altar at ${BN[o.f]} is the one that is lit. Paying here puts it out.` : ''}</p>` : ''}${G.turn ? '<p class="bad">The Turn is on us. Nobody opens a way until it has passed.</p>' : ''}<div class="gl">${L.map(
    b => {
      const w = gateShut(b),
        p = gatePrice(f, b),
        lock = w || G.turn || (o && o.f === f) || G.cash < p;
      return `<div class="gt ${w ? 'shut' : ''}">${emblem(b, 'emb sm')}<div><b>${BN[b]}</b><small>${FACTIONS[b].name}, ${gateM(f, b).toLocaleString('en-US')} m. ${w || (gateAllied(b) ? '' : 'Not an ally, so it costs more.')}</small></div>${w ? '' : btn('gate', money(p), b, '', lock, 'go')}</div>`;
    }
  ).join('')}</div>`;
};
ACT.gate = to => {
  const f = view.f,
    p = gatePrice(f, to);
  if (gateShut(to) || G.cash < p || G.turn || gateOpen(f)) return;
  G.cash -= p;
  G.gate = { f, to, t: 300, b: 1.6 };
  closePanel();
  G.ang = Math.atan2(GATE[f].y - G.y, GATE[f].x - G.x);
  note(`The way to ${BN[to]} is open. Step onto the slab within five minutes.`, 6);
  gateRoar(1);
  shake = Math.max(shake, 5);
  padBuzz(40);
};
function gateRoar(v) {
  if (AC?.state !== 'running' || !G.vol) return;
  const t = AC.currentTime;
  sweep(t, 90, 1300, 0.9, 0.4 * v, 1.2);
  layerN(t + 0.5, 420, 1.3, 0.55 * v, 'lowpass');
  layerT(t, 46, 1.7, 0.5 * v, 'sine', 92);
  for (let i = 0; i < 5; i++)
    layerT(t + 0.55 + i * 0.07, 196 * (1 + i * 0.5), 1.1, 0.07 * v, 'triangle', 98 * (1 + i * 0.5));
}
{
  spawnStaff.after(() => {
    for (const f of FK)
      if (GATE[f]) {
        const g = GATE[f];
        ents.push(
          mkMan(f, g.mx, g.my, {
            role: 'gate',
            rk: 5,
            hp: 500,
            max: 500,
            arm: 40,
            fix: 1,
            ang: Math.atan2(g.y - g.my, g.x - g.mx)
          })
        );
      }
  });
}
{
  offerActions.after(t => {
    if (G.in) return;
    for (const f of FK)
      if (gateOpen(f)) {
        const g = GATE[f];
        if (hyp(g.x - G.x, g.y - G.y) < 60) t(g.x, g.y, { t: 'ride', f, l: 'Step through to ' + BN[G.gate.to] }, 30);
      }
  });
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'ride') return ride();
    if (o?.t === 'talk' && o.e.role === 'gate') return openPanel({ t: 'gate', f: atOf(o.e) });
    u0();
  };
}
{
  stepWorld.after(dt => {
    const o = G.gate;
    if (!o || !running || G.turn === 2) return;
    o.t -= dt;
    if (o.b > 0) o.b -= dt;
    if (o.t <= 0) {
      G.gate = null;
      if (hyp(GATE[o.f].x - G.x, GATE[o.f].y - G.y) < 900) note('The altar goes dark.');
      return;
    }
    const g = GATE[o.f],
      d = hyp(g.x - G.x, g.y - G.y);
    if (d < 700 && rnd() < dt * 26)
      fx.push({
        t: 'em',
        x: g.x + R(-26, 26),
        y: g.y + R(-26, 26),
        z: R(4, 20),
        vz: R(70, 170),
        vx: R(-8, 8),
        vy: R(-8, 8),
        l: R(0.5, 1.2)
      });
    gT -= dt;
    if (gT <= 0 && d < 420 && AC?.state === 'running' && G.vol) {
      gT = 1.1;
      layerT(AC.currentTime, 55, 1.2, 0.13 * (1 - d / 420), 'sine', 61);
      layerN(AC.currentTime, 240, 1.1, 0.05 * (1 - d / 420), 'bandpass', 3);
    }
  });
}

/* ---------- the slab and its fire ---------- */
let spiral = (g, k, col, w, off = 0, z = 9) => {
  X.strokeStyle = col;
  X.lineWidth = w;
  X.lineCap = 'round';
  for (const h of [0, 3.1416]) {
    X.beginPath();
    for (let i = 0; i <= 40; i++) {
      const q = i / 40,
        a = q * 10.5 + off + h,
        r = 2 + q * k,
        p = iso(g.x + Math.cos(a) * r, g.y + Math.sin(a) * r, z);
      i ? X.lineTo(...p) : X.moveTo(...p);
    }
    X.stroke();
  }
};
const octa = (g, r, z, a = 0.3927) =>
  Array.from({ length: 8 }, (_, i) => iso(g.x + Math.cos(a + i * 0.7854) * r, g.y + Math.sin(a + i * 0.7854) * r, z));
function drawGate(Q, vis) {
  if (G.in) return;
  for (const f of FK) {
    const g = GATE[f];
    if (!g || !vis(g.x, g.y, 190)) continue;
    const on = gateOpen(f),
      o = G.gate;
    Q.push([
      g.x + g.y - 66,
      7,
      () => {
        const post = () => {
          const L = lit(g.x, g.y).map(v => v * 1.15 + 0.05);
          for (let i = 0; i < 4; i++) {
            const a = i * 1.5708 + 0.785,
              x = g.x + Math.cos(a) * 42,
              y = g.y + Math.sin(a) * 42;
            prism(x - 3, y - 3, 6, 6, 4, 15, '#3a3432', L);
            const c = iso(x, y, 17);
            X.fillStyle = on ? '#ff7a50' : tint('#8a2a20', L);
            X.beginPath();
            X.arc(c[0], c[1], 2.4, 0, 7);
            X.fill();
          }
        };
        still('gt' + f + (on ? 'o' : 'c'), g.x, g.y, 66, 46, 44, () => {
          const L = lit(g.x, g.y).map(v => v * 1.15 + 0.05);
          for (const [r, z0, z1, c] of [
            [48, 0, 4, '#55504c'],
            [39, 4, 8, '#6f6861']
          ]) {
            const A = octa(g, r, z0),
              B = octa(g, r, z1);
            for (let i = 0; i < 8; i++) {
              const j = (i + 1) % 8;
              if (A[i][1] + A[j][1] > iso(g.x, g.y)[1] * 2)
                flatQuad([B[i], B[j], A[j], A[i]], c, L, 0.55 + 0.2 * ((i + 1) % 2));
            }
            X.fillStyle = tint(c, L);
            X.beginPath();
            B.forEach((p, i) => (i ? X.lineTo(...p) : X.moveTo(...p)));
            X.closePath();
            X.fill();
            X.strokeStyle = tint('#2c2826', L);
            X.lineWidth = 1;
            X.stroke();
          }
          if (!on) {
            spiral(
              g,
              31,
              tint(
                '#6d1712',
                L.map(v => v + 0.18)
              ),
              3.4
            );
            post();
          }
        });
        if (on) {
          const p = 0.75 + 0.25 * Math.sin(tick * 5);
          X.globalAlpha = p;
          spiral(g, 33, '#ff2d1c', 6, tick * 2.4);
          X.globalAlpha = 1;
          spiral(g, 33, '#ffc0a0', 1.8, tick * 2.4);
        }
        if (on) post();
      }
    ]);
    if (on) {
      Q.push([
        g.x + g.y + 34,
        7,
        () => {
          const b = clamp(1.6 - o.b, 0, 1.6),
            up = o.b > 0 ? Math.min(1, b * 2.2) : 1,
            over = o.b > 0 ? 1 + 0.9 * Math.exp(-((b - 0.5) ** 2) * 14) : 1,
            H_ = 150 * up * over,
            dim = o.t < 20 ? 0.55 + 0.45 * Math.sin(tick * 9) : 1,
            c = iso(g.x, g.y, 8),
            rx = 33 * K * 1.42 * over,
            ry = rx / 2;
          X.save();
          X.globalCompositeOperation = 'lighter';
          for (const [m, al] of [
            [1.18, 0.2],
            [0.92, 0.22],
            [0.62, 0.26],
            [0.3, 0.3]
          ]) {
            const gr = X.createLinearGradient(0, c[1] + ry, 0, c[1] - H_ * (1.12 - m * 0.2));
            gr.addColorStop(0, `rgba(255,64,32,${al * dim * 1.5})`);
            gr.addColorStop(0.3, `rgba(225,34,20,${al * dim})`);
            gr.addColorStop(1, 'rgba(120,8,6,0)');
            X.fillStyle = gr;
            X.beginPath();
            X.ellipse(c[0], c[1], rx * m, ry * m, 0, 0, 3.1416);
            X.lineTo(c[0] - rx * m * 1.1, c[1] - H_ * 1.12);
            X.lineTo(c[0] + rx * m * 1.1, c[1] - H_ * 1.12);
            X.closePath();
            X.fill();
          }
          for (let i = 0; i < 3; i++) {
            X.beginPath();
            for (let j = 0; j <= 22; j++) {
              const q = j / 22,
                a = q * 7 - tick * 4 + i * 2.094,
                x = c[0] + Math.cos(a) * rx * (0.94 - q * 0.34),
                y = c[1] + Math.sin(a) * ry * (0.94 - q * 0.34) - q * H_ * 0.92;
              j ? X.lineTo(x, y) : X.moveTo(x, y);
            }
            X.strokeStyle = `rgba(255,${120 + i * 40},80,${0.55 * dim})`;
            X.lineWidth = 2.4 - i * 0.5;
            X.stroke();
          }
          X.restore();
        }
      ]);
      LBL.push([`${BN[o.to]}, ${mmss(o.t)}`, g.x, g.y, '#ff9a80', 128]);
    }
  }
}
{
  drawExtras.after((Q, vis) => {
    drawGate(Q, vis);
  });
  drawLights.after((vis, glows) => {
    const o = G.gate;
    if (o && o.t > 0 && G.turn !== 2 && !G.in) {
      const g = GATE[o.f];
      if (vis(g.x, g.y, 320)) {
        g.poly ??= castPoly(g.x, g.y, 330);
        const k = (o.b > 0 ? 1.25 : 0.95) + Math.sin(tick * 7) * 0.06;
        shine(g.poly, g.x, g.y, 330, [255, 64, 40], k);
        glows.push([g.x, g.y, 120, [255, 64, 40], 0.5 * k, 30]);
      }
    }
  });
}

/* ---------- seven seconds ---------- */
const RIDE = 7;
const ride = hookable(function ride() {
  const o = G.gate;
  if (!o || riding || G.dead) return;
  if (G.turn === 2) return note('Nothing burns while the river is turning.');
  if (stance) setStance(false);
  if (using) stopUse();
  running = false;
  inp.fire = inp.mx = inp.my = 0;
  L_ = null;
  runOn = false;
  const e = $('#ride'),
    c = e.querySelector('canvas'),
    w = (c.width = Math.max(320, Math.round(LW * 0.6))),
    h = (c.height = Math.max(200, Math.round(LH * 0.6)));
  e.hidden = false;
  $('#ridet').textContent = `${BN[o.f]} to ${BN[o.to]}`;
  riding = {
    o,
    t0: performance.now(),
    g: c.getContext('2d'),
    w,
    h,
    mates: crew().filter(q => q.crew.order !== 'wait' && hyp(q.x - G.x, q.y - G.y) < 420)
  };
  rideSound();
  requestAnimationFrame(rideFrame);
});
function rideSound() {
  if (AC?.state !== 'running' || !G.vol) return;
  const t = AC.currentTime;
  sweep(t, 120, 2600, 6.6, 0.34, 0.8);
  layerN(t, 260, 7, 0.4, 'lowpass');
  layerT(t, 41, 7, 0.42, 'sine', 96);
  layerT(t + 0.3, 82, 6.4, 0.1, 'sawtooth', 330);
  for (let i = 0; i < 11; i++) layerN(t + 0.5 + i * i * 0.052, 1800 + i * 120, 0.16, 0.2, 'bandpass', 2);
  layerN(t + 6.5, 3200, 0.6, 0.5, 'highpass');
  layerT(t + 6.55, 130, 0.8, 0.5, 'triangle', 40);
}
const cellHash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function rideFrame(now) {
  const r = riding;
  if (!r) return;
  if (!G || G.dead) {
    riding = null;
    $('#ride').hidden = true;
    return;
  }
  const t = (now - r.t0) / 1000,
    { g, w, h } = r;
  if (t >= RIDE) return rideEnd();
  const q = t / RIDE,
    go = t * 7 + t * t * 1.5,
    N = 30,
    S_ = 16,
    cx = z => w / 2 + Math.sin(go * 0.11 + z * 0.13) * z * w * 0.0052,
    cy = z => h / 2 + Math.cos(go * 0.09 + z * 0.1) * z * h * 0.0062,
    F = Math.min(w, h) * 0.92,
    tw = z => (go + z) * 0.06 + Math.sin(t * 0.8) * 0.5;
  g.fillStyle = '#0b0304';
  g.fillRect(0, 0, w, h);
  const f0 = go % 1,
    P = [];
  for (let i = 0; i <= N; i++) {
    const z = i - f0 + 0.35,
      R_ = F / Math.max(0.18, z),
      x = cx(z),
      y = cy(z),
      a0 = tw(z),
      L = [];
    for (let j = 0; j < S_; j++) {
      const a = a0 + (j / S_) * 6.2832;
      L.push([x + Math.cos(a) * R_ * 1.15, y + Math.sin(a) * R_]);
    }
    P.push([z, L]);
  }
  {
    const x = cx(N),
      y = cy(N),
      s = h * (0.16 + q * q * 0.5),
      gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(255,214,180,${0.75 + q * 0.25})`);
    gr.addColorStop(0.3, 'rgba(255,82,44,.55)');
    gr.addColorStop(1, 'rgba(160,10,6,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }
  for (let i = N - 1; i >= 0; i--) {
    const [z, A] = P[i],
      B = P[i + 1][1],
      id = Math.floor(go) + i,
      fog = Math.exp(-z * 0.105),
      pul = 0.8 + 0.2 * Math.sin(t * 9 - z * 0.7);
    for (let j = 0; j < S_; j++) {
      const k = (j + 1) % S_,
        sp = (((j + id) % 8) + 8) % 8,
        hv = cellHash(id, j);
      let c;
      if (sp === 0) c = [255 * pul, 54 * pul, 30 * pul];
      else if (sp === 1 || sp === 7) c = [128 * pul, 24, 18];
      else if (hv > 0.955) c = [255, 190, 100];
      else if (hv > 0.9) c = [16, 24, 28];
      else {
        const b = 0.55 + hv * 0.55;
        c = [96 * b, 40 * b, 33 * b];
      }
      g.fillStyle = `rgb(${c.map(v => Math.round(v * fog + 14 * (1 - fog))).join()})`;
      g.beginPath();
      g.moveTo(...A[j]);
      g.lineTo(...A[k]);
      g.lineTo(...B[k]);
      g.lineTo(...B[j]);
      g.fill();
      if (z < 9) {
        g.strokeStyle = `rgba(8,2,2,${0.5 * fog})`;
        g.lineWidth = 1;
        g.stroke();
      }
    }
  }
  {
    const x = cx(N),
      y = cy(N),
      s = h * (0.05 + q ** 3 * 1.1),
      gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(255,190,150,${0.12 + q * q * 0.75})`);
    gr.addColorStop(1, 'rgba(255,60,30,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }
  for (let i = 0; i < 15; i++) {
    const z = ((((i * 3.7 - go * 1.15) % 26) + 26) % 26) + 0.3,
      a = i * 2.4 + tw(z),
      d = 0.45 + cellHash(i, 3) * 0.3,
      k = F / z,
      x = cx(z) + Math.cos(a) * k * d,
      y = cy(z) + Math.sin(a) * k * d,
      s = k * 0.07;
    if (z < 0.5) continue;
    g.save();
    g.globalAlpha = Math.min(1, Math.exp(-z * 0.08) + 0.1);
    g.translate(x, y);
    g.rotate(t * (1 + (i % 3)) + i);
    if (i % 5 === 0) {
      g.fillStyle = '#d8cdb4';
      g.beginPath();
      g.arc(0, 0, s, 0, 7);
      g.fill();
      g.strokeStyle = '#1a1210';
      g.lineWidth = Math.max(1, s * 0.13);
      g.stroke();
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(s * 0.42, s * 0.42);
      g.moveTo(0, 0);
      g.lineTo(s * 0.74, s * 0.24);
      g.stroke();
    } else if (i % 5 === 1) {
      g.fillStyle = '#7a3a2a';
      g.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
    } else if (i % 5 === 2) {
      g.fillStyle = '#5a4230';
      g.fillRect(-s * 1.8, -s * 0.22, s * 3.6, s * 0.44);
    } else if (i % 5 === 3) {
      g.fillStyle = '#1f3f3a';
      g.fillRect(-s * 1.7, -s * 0.42, s * 3.4, s * 0.84);
      g.fillStyle = '#d9e2d4';
      g.fillRect(-s * 1.2, -s * 0.1, s * 2.4, s * 0.2);
    } else {
      g.fillStyle = '#c0742e';
      g.beginPath();
      g.ellipse(0, 0, s * 0.8, s * 0.35, 0, 0, 7);
      g.fill();
    }
    g.restore();
  } // clocks stopped at 4:10, brick, planks, street signs, leaves
  g.strokeStyle = 'rgba(255,170,130,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39,
      d = ((i * 0.137 + t * (0.6 + q)) % 1) ** 2,
      x = w / 2 + Math.cos(a) * w * 0.72 * d,
      y = h / 2 + Math.sin(a) * h * 0.72 * d;
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * w * 0.06 * d, y + Math.sin(a) * h * 0.06 * d);
  }
  g.stroke();
  const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.66);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(5,0,0,.72)');
  g.fillStyle = vg;
  g.fillRect(0, 0, w, h);
  if (t < 0.5) {
    g.fillStyle = `rgba(255,70,40,${1 - t * 2})`;
    g.fillRect(0, 0, w, h);
  }
  if (t > 6.35) {
    g.fillStyle = `rgba(255,${SET.flash ? 224 : 90},${SET.flash ? 200 : 60},${Math.min(1, (t - 6.35) / 0.6)})`;
    g.fillRect(0, 0, w, h);
  }
  if ((r.bz || 0) < t) {
    r.bz = t + 0.9;
    padBuzz(30);
  }
  requestAnimationFrame(rideFrame);
}
const rideEnd = hookable(function rideEnd() {
  const { o, mates } = riding,
    g = GATE[o.to];
  riding = null;
  G.gate = null;
  G.in = null;
  let P = { x: g.x, y: g.y + 6 };
  G.x = P.x;
  G.y = P.y;
  collide(G, 11);
  camx = G.x;
  camy = G.y;
  LB = null;
  GSK = null;
  trail = [];
  target = null;
  bullets = [];
  mates.forEach((e, i) => {
    const a = i * 2.1 + 1;
    e.x = G.x + Math.cos(a) * 40;
    e.y = G.y + Math.sin(a) * 40;
    e.tgt = null;
    e.route = null;
    collide(e, e.r);
  });
  $('#ride').hidden = true;
  running = !G.dead;
  last = performance.now();
  red = 0;
  shake = 7;
  ring(G.x, G.y, 90, '#ff5a3a');
  for (let i = 0; i < 26; i++)
    fx.push({
      t: 'em',
      x: G.x + R(-30, 30),
      y: G.y + R(-30, 30),
      z: R(4, 60),
      vz: R(40, 150),
      vx: R(-50, 50),
      vy: R(-50, 50),
      l: R(0.4, 1.1)
    });
  note(`${BN[o.to]}. The altar closes behind you.`, 4);
  spawnT = 0;
  buzz(40);
});
addEventListener(
  'keydown',
  e => {
    if (!riding) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
