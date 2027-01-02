// Slack Water: stranger weather. Small snags that come in clusters, the Gyre, setting things off with thrown scrap, and silt that shows on your HUD.

/* ---------- where they are: only what is near gets looked at ---------- */
let NSN = [],
  nsT = -9,
  nsX = 0,
  nsY = 0,
  nsG = null;
const nearSnags = () => {
  if (nsG !== G.snags || tick - nsT > 0.6 || tick < nsT || hyp(G.x - nsX, G.y - nsY) > 90) {
    nsT = tick;
    nsX = G.x;
    nsY = G.y;
    nsG = G.snags;
    NSN = G.snags.filter(s => Math.abs(s.x - G.x) < 1500 && Math.abs(s.y - G.y) < 1500);
  }
  return NSN;
};
const TINY = { volt: 1, gust: 1, ember: 1, hollow: 1 },
  live = s => !(s.off > 0);
{
  placeSnags.after(() => {
    const C0 = FK.map(campOf),
      D0 = OUT.map(denMid),
      BIG_ = G.snags.filter(s => !TINY[s.k]).map(s => [s.x, s.y, SNAGS[s.k].r + 40]),
      okAt = (x, y) => {
        for (const m of C0) if (Math.abs(m.x - x) < 480 && Math.abs(m.y - y) < 490) return false;
        for (const m of D0) if (Math.abs(m.x - x) < 480 && Math.abs(m.y - y) < 300) return false;
        for (const [sx, sy, r] of BIG_) {
          const dx = sx - x;
          if (dx < r && dx > -r && hyp(dx, sy - y) < r) return false;
        }
        return freeAt(x, y, 24);
      };
    for (let i = 0, c = 0; i < 3200 && c < 190; i++) {
      const k = ['volt', 'volt', 'gust', 'ember', 'hollow'][i % 5],
        n = node(RI(0, COLS), RI(0, ROWS)),
        hor = rnd() < 0.5,
        park = rnd() < 0.3 ? pick(OPEN) : null,
        x0 = park ? park.x + R(60, park.w - 60) : n.x + (hor ? R(100, 320) : R(-20, 20)),
        y0 = park ? park.y + R(60, park.h - 60) : n.y + (hor ? R(-20, 20) : R(100, 320));
      if (!landAt(Math.floor((x0 - OX) / CW), Math.floor(y0 / CH)) || !okAt(x0, y0) || !snagOk(x0, y0, 40)) continue;
      const P = [[x0, y0]],
        want = RI(4, 7);
      for (let t = 0; t < 40 && P.length < want; t++) {
        const q = pick(P),
          a = R(0, 6.3),
          x = q[0] + Math.cos(a) * R(56, 78),
          y = q[1] + Math.sin(a) * R(56, 78);
        if (okAt(x, y) && !onMain(x, y, 26) && !P.some(p => hyp(p[0] - x, p[1] - y) < 52)) P.push([x, y]);
      }
      if (P.length < 3) continue;
      const d = rnd() < 0.6 ? RI(0, P.length - 1) : -1;
      P.forEach(([x, y], j) =>
        G.snags.push({
          k,
          x: Math.round(x),
          y: Math.round(y),
          ph: R(0, 6),
          dr: j === d ? pick(SNAGS[k].drift) : null,
          dq: driftQ(x, y, k),
          show: 0,
          cl: c
        })
      );
      c++;
    }
    nsG = null;
  });
}

/* ---------- setting one off ---------- */
function popSnag(s, by) {
  // thrown scrap, or your own foot
  if (!live(s)) return;
  const far = clamp(1.1 - hyp(s.x - G.x, s.y - G.y) / 700, 0.1, 1);
  if (s.k === 'lamp') {
    s.off = 3;
    s.show = Math.max(s.show, 6);
    ring(s.x, s.y, 60, '#ffcd7c');
    foley('glass', far);
    note('The lamp gutters. You have three seconds to walk through.', 3);
    return;
  }
  if (s.k === 'press') {
    ring(s.x, s.y, SNAGS.press.r, '#ff8a6b');
    sfx('press', far);
    s.ph -= (tick + s.ph) % 2.6;
    s.last = 0;
    s.off = 2.4;
    return;
  }
  if (s.k === 'gyre') {
    s.off = 14;
    s.pull = 0;
    s.boom = 0.5;
    s.show = Math.max(s.show, 14);
    shake = Math.max(shake, 6 * far);
    sfx('press', far);
    foley('metal', far);
    ring(s.x, s.y, SNAGS.gyre.r, '#c9b8ff');
    for (let i = 0; i < 26; i++) {
      const a = i * 0.24,
        v = R(120, 300);
      fx.push({
        t: 'p',
        x: s.x,
        y: s.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        l: R(0.3, 0.7),
        c: pick(['#8f86a8', '#5d5670', '#cfc4ea']),
        s: R(2, 5)
      });
    }
    for (const e of ents) if (!e.fix && hyp(e.x - s.x, e.y - s.y) < 70) hurt(e, 80);
    note('The Gyre throws up its catch and goes slack for a few seconds.', 3);
    return;
  }
  if (s.k === 'quiet') return hushQuiet(s, far);
  if (!TINY[s.k]) return;
  s.off = 1e9;
  s.boom = 0.55;
  s.show = 0;
  s.at = tick;
  dropArt(s, by);
  if (s.k === 'volt') {
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerN(t, 5200, 0.05, 0.5 * far, 'highpass');
      layerN(t + 0.02, 1800, 0.22, 0.4 * far);
      layerT(t, 1400, 0.2, 0.16 * far, 'sawtooth', 90);
      layerT(t + 0.03, 62, 0.4, 0.4 * far, 'sine', 40);
    }
    shake = Math.max(shake, 5 * far);
    for (let i = 0; i < 12; i++)
      fx.push({ t: 'em', x: s.x, y: s.y, z: R(8, 60), vx: R(-150, 150), vy: R(-150, 150), l: R(0.2, 0.6) });
  }
  if (s.k === 'gust') {
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerN(t, 500, 0.7, 0.5 * far, 'bandpass');
      layerN(t + 0.05, 1500, 0.5, 0.2 * far);
      layerT(t, 90, 0.4, 0.25 * far, 'sine', 210);
    }
    puff(s.x, s.y, '#cfd6d4', 14);
    ring(s.x, s.y, 70, '#dfe8e6');
  }
  if (s.k === 'ember') {
    if (AC?.state === 'running' && G.vol) {
      const t = AC.currentTime;
      layerN(t, 320, 0.7, 0.6 * far, 'lowpass');
      layerN(t + 0.04, 2400, 0.35, 0.16 * far);
    }
    for (let i = 0; i < 22; i++)
      fx.push({
        t: 'em',
        x: s.x + R(-12, 12),
        y: s.y + R(-12, 12),
        z: R(6, 30),
        vz: R(60, 150),
        vx: R(-40, 40),
        vy: R(-40, 40),
        l: R(0.4, 1)
      });
    ring(s.x, s.y, 60, '#ff9a4c');
  }
  for (const e of ents)
    if (!e.fix && hyp(e.x - s.x, e.y - s.y) < 46) {
      hurt(e, by === 'chain' ? 25 : 45);
      if (s.k === 'volt') e.stag = 1;
    }
  if (s.k === 'volt')
    for (const o of NSN)
      if (o !== s && o.k === 'volt' && live(o) && !(o.fuse > 0) && hyp(o.x - s.x, o.y - s.y) < 92) {
        o.fuse = 0.13;
        o.mine = by === 'me' || s.mine;
      } // one goes, they all go
}
{
  const t0 = throwChalk;
  throwChalk = () => {
    if (count('chalk')) {
      let b = null,
        bs = 0.5;
      for (const s of nearSnags()) {
        if (!live(s)) continue;
        const d = hyp(s.x - G.x, s.y - G.y);
        if (
          d < SNAGS[s.k].r * 0.5 ||
          d > 290 ||
          !(s.show > 0 || TINY[s.k] || s.k === 'lamp' || s.k === 'gyre' || s.k === 'quiet')
        )
          continue;
        let a = Math.abs(Math.atan2(s.y - G.y, s.x - G.x) - G.ang) % 6.2832;
        if (a > 3.1416) a = 6.2832 - a;
        const v = a + d / 2400;
        if (a < 0.5 && v < bs) {
          bs = v;
          b = s;
        }
      }
      if (b) {
        const n = chalks.length,
          a0 = G.ang;
        G.ang = Math.atan2(b.y - G.y, b.x - G.x);
        t0();
        G.ang = a0;
        if (chalks.length > n) chalks.at(-1).l = Math.max(0.08, hyp(b.x - G.x, b.y - G.y) / 430);
        return;
      }
    }
    t0();
  };
}
const scrapLands = hookable(function scrapLands(x, y) {
  for (const s of nearSnags())
    if (hyp(s.x - x, s.y - y) < (TINY[s.k] ? SNAGS[s.k].r + 16 : s.k === 'lamp' ? 44 : SNAGS[s.k].r))
      popSnag(s, 'scrap');
});

/* ---------- walking into one ---------- */
const siltUp = n => {
  G.silt = Math.min(100, G.silt + n * mk() * (1 - clamp(S.env, 0, 80) / 100));
};
let flung = null;
{
  const s0 = snagTick;
  snagTick = dt => {
    const all = G.snags,
      N = nearSnags();
    for (const s of N) {
      if (s.off > 0) s.off -= dt;
      if (s.boom > 0) s.boom -= dt;
      if (s.fuse > 0) {
        s.fuse -= dt;
        if (s.fuse <= 0) {
          s.fuse = 0;
          popSnag(s, 'chain');
        }
      }
    }
    G.snags = N.filter(s => live(s) && !TINY[s.k] && s.k !== 'lamp' && s.k !== 'gyre' && s.k !== 'quiet');
    try {
      s0(dt);
    } finally {
      G.snags = all;
    }
    if (G.in) return;
    let inZone = 0;
    for (const s of N) {
      if (!live(s)) continue;
      const D = SNAGS[s.k],
        dx = s.x - G.x,
        dy = s.y - G.y,
        d = hyp(dx, dy);
      if (TINY[s.k] && d < 210) s.show = Math.max(s.show, 0.3);
      if (d > D.r) {
        if (s.k === 'gyre') s.pull = Math.max(0, (s.pull || 0) - dt);
        continue;
      }
      if (s.k === 'hollow' || s.k === 'quiet') continue;
      if (s.k !== 'lamp') inZone = 1;
      if (s.k === 'volt') {
        popSnag(s, 'me');
        envHurt(30, pick(['arms', 'legs', 'torso']), 'a Live Wire');
        siltUp(4);
        red = 0.6;
        slowT = Math.max(slowT, 0.08);
      } else if (s.k === 'gust') {
        popSnag(s, 'me');
        envHurt(16, 'legs', 'an Updraft');
        siltUp(3);
        const a = Math.atan2(-dy, -dx) + R(-0.5, 0.5);
        flung = { vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, t: 0.42 };
      } else if (s.k === 'ember') {
        popSnag(s, 'me');
        envHurt(26, pick(['legs', 'arms']), 'a Pilot Light');
        siltUp(3);
        burnT = 2.2;
      } else if (s.k === 'gyre') {
        s.show = Math.max(s.show, 6);
        s.pull = (s.pull || 0) + dt;
        const f = (70 + 95 * Math.min(1.4, s.pull)) * (1 - (d / D.r) * 0.35);
        G.x += (dx / (d || 1)) * f * dt;
        G.y += (dy / (d || 1)) * f * dt;
        collide(G, 11);
        shake = Math.max(shake, 2.5);
        if (d < 30) {
          envHurt(64, 'torso', 'the Gyre');
          siltUp(8);
          const a = R(0, 6.3);
          flung = { vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, t: 0.45 };
          popSnag(s, 'me');
        }
      }
    }
    if (inZone) siltUp(dt * 1.7);
    if (flung) {
      flung.t -= dt;
      const k = 4;
      for (let i = 0; i < k; i++) {
        G.x += (flung.vx * dt) / k;
        G.y += (flung.vy * dt) / k;
        collide(G, 11);
      }
      if (flung.t <= 0) flung = null;
    }
    if (burnT > 0) {
      burnT -= dt;
      envHurt(dt * 6, 'legs', 'a Pilot Light');
      if (rnd() < dt * 22)
        fx.push({
          t: 'em',
          x: G.x + R(-8, 8),
          y: G.y + R(-8, 8),
          z: R(6, 40),
          vz: 60,
          vx: R(-14, 14),
          vy: R(-14, 14),
          l: R(0.3, 0.7)
        });
    }
  };
}
let burnT = 0;

/* ---------- silt ---------- */
{
  const h0 = hurtMe;
  hurtMe = (d, l, p, w) => h0(d * (1 + (clamp(G.silt, 0, 100) / 100) * 0.5), l, p, w);
  clawMe.after((e, m) => {
    if (!(e.safe > 0) && !G.dead && rnd() < 0.2) siltUp(R(3, 6));
  });
}

/* ---------- looks ---------- */
const bolt_ = (a, b, w, c, j = 5) => {
  X.strokeStyle = c;
  X.lineWidth = w;
  X.beginPath();
  X.moveTo(...a);
  for (let i = 1; i < 5; i++)
    X.lineTo(a[0] + ((b[0] - a[0]) * i) / 5 + R(-j, j), a[1] + ((b[1] - a[1]) * i) / 5 + R(-j, j));
  X.lineTo(...b);
  X.stroke();
};
{
  const g0 = groundSnag,
    s0 = standSnag;
  groundSnag = s => {
    if (TINY[s.k] || s.k === 'gyre') {
      if (!live(s) && !(s.k === 'gyre')) {
        X.save();
        X.translate(s.x, s.y);
        X.globalAlpha = 0.4;
        X.fillStyle = s.k === 'gust' ? '#8a8f8c' : '#0d0a0a';
        X.beginPath();
        X.ellipse(0, 0, 20, 17, s.ph, 0, 7);
        X.fill();
        X.restore();
        return;
      }
      const D = SNAGS[s.k],
        t = tick + s.ph;
      X.save();
      X.translate(s.x, s.y);
      if (s.k === 'volt') {
        X.globalAlpha = 0.35 + 0.15 * Math.sin(t * 9);
        X.fillStyle = '#2a4a6a';
        X.beginPath();
        X.arc(0, 0, D.r, 0, 7);
        X.fill();
        X.strokeStyle = '#9fd4ff';
        X.lineWidth = 1.5;
        X.globalAlpha = 0.8;
        for (let i = 0; i < 3; i++) {
          const a = R(0, 6.3);
          X.beginPath();
          X.moveTo(0, 0);
          X.lineTo(Math.cos(a) * D.r * 0.5 + R(-4, 4), Math.sin(a) * D.r * 0.5 + R(-4, 4));
          X.lineTo(Math.cos(a) * D.r, Math.sin(a) * D.r);
          X.stroke();
        }
      }
      if (s.k === 'gust') {
        X.strokeStyle = '#d5dedb';
        X.lineWidth = 1.6;
        for (let i = 0; i < 3; i++) {
          X.globalAlpha = 0.55;
          X.beginPath();
          X.arc(0, 0, D.r * (0.35 + i * 0.28), t * (3 - i * 0.6) + i, t * (3 - i * 0.6) + i + 3.6);
          X.stroke();
        }
      }
      if (s.k === 'ember') {
        X.globalAlpha = 0.55;
        X.fillStyle = '#2a0f08';
        X.beginPath();
        X.arc(0, 0, D.r, 0, 7);
        X.fill();
        X.globalAlpha = 0.5 + 0.25 * Math.sin(t * 5);
        X.fillStyle = '#e2511a';
        X.beginPath();
        X.arc(0, 0, D.r * 0.55, 0, 7);
        X.fill();
      }
      if (s.k === 'gyre') {
        const on = live(s);
        X.lineWidth = on ? 6 : 3;
        for (let i = 0; i < 5; i++) {
          X.globalAlpha = (on ? 0.85 : 0.15) * (1 - i * 0.12);
          X.strokeStyle = i % 2 ? '#6b6388' : '#b0a3dc';
          X.beginPath();
          for (let j = 0; j < 26; j++) {
            const q = j / 25,
              r = D.r * (1 - q) + 6,
              a = i * 1.2566 + q * 4.4 + t * (on ? 2.6 : 0.3);
            j ? X.lineTo(Math.cos(a) * r, Math.sin(a) * r) : X.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          X.stroke();
        }
        X.globalAlpha = on ? 0.8 : 0.3;
        X.fillStyle = '#120f1a';
        X.beginPath();
        X.arc(0, 0, 17, 0, 7);
        X.fill();
        if (s.show > 0) {
          X.globalAlpha = 0.9;
          X.setLineDash([4, 6]);
          X.lineWidth = 2;
          X.strokeStyle = '#fff';
          X.beginPath();
          X.arc(0, 0, D.r, 0, 7);
          X.stroke();
          X.setLineDash([]);
          LBL.push([D.name + (on ? '' : ', slack'), s.x, s.y, '', 62]);
        }
      } else if (s.show > 1) LBL.push([D.name, s.x, s.y, '', 58]);
      X.restore();
      return;
    }
    if (!live(s)) X.globalAlpha = 0.3;
    g0(s);
    X.globalAlpha = 1;
    if (s.k === 'lamp' && s.off > 0) LBL.push([`Out: ${s.off.toFixed(1)}`, s.x, s.y, '#8fe0a4', 96]);
  };
  standSnag = s => {
    const t = tick + s.ph;
    if (!(TINY[s.k] || s.k === 'gyre')) {
      if (s.k === 'lamp' && !live(s)) {
        const p = iso(s.x, s.y),
          a = iso(s.x, s.y, 74);
        X.globalAlpha = 0.7;
        X.strokeStyle = '#2c2522';
        X.lineWidth = 4;
        X.beginPath();
        X.moveTo(...p);
        X.lineTo(...a);
        X.stroke();
        X.globalAlpha = 1;
        X.fillStyle = '#3a3531';
        X.fillRect(a[0] - 6, a[1] - 13, 12, 13);
        X.fillStyle = '#2c2522';
        X.fillRect(a[0] - 8, a[1] - 16, 16, 4);
        return;
      }
      return s0(s);
    }
    const p = iso(s.x, s.y);
    if (s.boom > 0) {
      const f = 1 - s.boom / 0.55;
      X.globalAlpha = 1 - f;
      if (s.k === 'volt') {
        for (let i = 0; i < 5; i++) {
          const a = i * 1.26 + s.ph,
            q = iso(s.x + Math.cos(a) * 62, s.y + Math.sin(a) * 62, R(0, 50));
          bolt_([p[0], p[1] - 26], q, 5, '#3f8fe0', 9);
          bolt_([p[0], p[1] - 26], q, 2, '#eaf6ff', 9);
        }
        X.globalAlpha *= 0.5;
        for (const q of [1, 0.55]) {
          X.fillStyle = q === 1 ? '#6fb4f0' : '#f2faff';
          X.beginPath();
          X.arc(p[0], p[1] - 26, (24 * (1 - f) + 5) * q, 0, 7);
          X.fill();
        }
      }
      if (s.k === 'gust')
        for (let i = 0; i < 6; i++) {
          X.strokeStyle = '#e6eeec';
          X.lineWidth = 3;
          X.beginPath();
          X.ellipse(p[0], p[1] - i * 13 - f * 40, 13 + i * 5 + f * 18, 6 + i * 2, 0, t * 8 + i, t * 8 + i + 4);
          X.stroke();
        }
      if (s.k === 'ember') flames(p[0], p[1] + 5, 44, 58 * (1 - f * 0.5), s.ph);
      X.globalAlpha = 1;
    }
    if (live(s)) {
      if (s.k === 'volt') {
        const h = 50 + Math.sin(t * 3) * 5,
          a = [p[0], p[1]],
          b = [p[0] + Math.sin(t * 2) * 4, p[1] - h];
        X.globalAlpha = 0.85;
        bolt_(a, b, 3.4, '#3f8fe0');
        bolt_(a, b, 1.3, '#e4f3ff');
        X.fillStyle = '#d9efff';
        X.beginPath();
        X.arc(b[0], b[1], 3.4 + Math.sin(t * 14) * 1.2, 0, 7);
        X.fill();
      }
      if (s.k === 'gust') {
        X.lineWidth = 2;
        X.strokeStyle = '#dfe7e5';
        for (let i = 0; i < 6; i++) {
          X.globalAlpha = 0.55 - i * 0.06;
          X.beginPath();
          X.ellipse(
            p[0] + Math.sin(t * 3 + i) * 3,
            p[1] - 5 - i * 9,
            7 + i * 2.6,
            3 + i * 0.9,
            0,
            t * 6 + i,
            t * 6 + i + 4.4
          );
          X.stroke();
        }
        X.fillStyle = '#b9a98c';
        for (let i = 0; i < 5; i++) {
          const q = (t * 0.7 + i / 5) % 1;
          X.globalAlpha = 1 - q;
          X.fillRect(p[0] + Math.cos(t * 5 + i * 2) * (6 + q * 13), p[1] - q * 56, 3, 2);
        }
      }
      if (s.k === 'ember') {
        X.globalAlpha = 0.95;
        for (let i = 0; i < 3; i++) {
          const k = Math.sin(t * 8 + i * 2),
            hh = 19 + k * 4 - i * 5;
          X.fillStyle = ['#3f7fe0', '#f58a2c', '#ffe0a0'][i];
          X.beginPath();
          X.moveTo(p[0] - 7 + i * 2, p[1] - 2);
          X.quadraticCurveTo(p[0] - 7 + i, p[1] - hh * 0.7, p[0] + k * 2, p[1] - 4 - hh);
          X.quadraticCurveTo(p[0] + 7 - i, p[1] - hh * 0.7, p[0] + 7 - i * 2, p[1] - 2);
          X.fill();
        }
      }
      if (s.k === 'gyre') {
        for (let i = 0; i < 40; i++) {
          const q = (t * 0.5 + i * 0.137) % 1,
            r = SNAGS.gyre.r * (1 - q),
            a = i * 2.4 + q * 5 + t * 1.4,
            w = iso(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 4 + q * q * 74);
          X.globalAlpha = 0.3 + q * 0.6;
          X.fillStyle = ['#8f86a8', '#5d5670', '#b9a98c', '#6a5238'][i % 4];
          X.fillRect(w[0], w[1], 3 + (i % 5), 3 + (i % 4));
        }
      }
      X.globalAlpha = 1;
    }
    if (s.dr && live(s) && S.sound && hyp(s.x - G.x, s.y - G.y) < S.sound) {
      const y = p[1] - 24 - Math.sin(tick * 2.4) * 4;
      X.fillStyle = SNAGS[s.k].col;
      X.strokeStyle = '#fff';
      X.lineWidth = 1.6;
      X.beginPath();
      X.moveTo(p[0], y - 9);
      X.lineTo(p[0] + 7, y);
      X.lineTo(p[0], y + 9);
      X.lineTo(p[0] - 7, y);
      X.closePath();
      X.fill();
      X.stroke();
    }
  };
}
