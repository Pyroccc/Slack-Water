// Slack Water: what people do when nobody is shooting. They eat, drink, mend things, sit down, and now and then somebody goes out for firewood.
const DOING = ['bread', 'water', 'work', 'bread', 'work', 'water', 0],
  quiet = e =>
    e.man &&
    e.guard &&
    !e.fix &&
    !e.role &&
    !e.room &&
    !e.tgt &&
    !e.crew &&
    !e.elite &&
    !e.hunt &&
    !e.raid &&
    !e.ldr &&
    !(e.mad > 0) &&
    e.hp > 0;
const dropAct = e => {
  if (e.act?.k === 'bed') {
    const m = ents.find(q => q.role === 'medic' && atOf(q) === atOf(e) && !q.room);
    if (m) m.doing = 0;
  }
  e.act = null;
  e.doing = 0;
  if (!e.hearth) {
    e.sit = 0;
    e.stool = 0;
  }
};
{
  const i0 = idleGo;
  idleGo = (e, dt) => {
    if (e.act && (G.turn || e.tgt)) dropAct(e);
    if (e.hearth && e.warm) {
      e.dT = (e.dT ?? R(1, 5)) - dt;
      if (e.dT <= 0) {
        e.doing = e.doing ? 0 : pick(DOING);
        e.dT = e.doing ? R(7, 15) : R(4, 12);
      }
    } else if (!e.act && e.doing) e.doing = 0;
    const A = e.act;
    if (!A) return i0(e, dt);
    if (e.route) return i0(e, dt);
    if (A.k === 'rest') {
      A.t -= dt;
      if (A.t > 0) {
        e.stool = Math.min(1, (e.stool || 0) + dt * 1.6);
        e.sit = e.stool >= 1 ? 1 : 0;
        e.doing = e.sit && A.t > 1 ? A.d : 0;
      } else {
        e.sit = 0;
        e.doing = 0;
        e.stool = Math.max(0, (e.stool || 0) - dt * 1.6);
        if (!e.stool) e.act = null;
      }
      return null;
    }
    if (A.k === 'visit') {
      A.t -= dt;
      e.ang = A.a;
      e.doing = A.t > 1 && ((A.t * 0.13) | 0) % 2 ? A.d : 0;
      if (A.t <= 0) {
        e.act = null;
        e.doing = 0;
        e.back = 1;
      }
      return null;
    }
    if (A.k === 'bed') {
      if (hyp(e.x - A.x0, e.y - A.y0) > 40) {
        e.act = null;
        e.back = 1;
        return null;
      }
      A.t -= dt;
      A.lie = 1;
      e.hp = Math.min(e.max, e.hp + dt * e.max * 0.012);
      const m = ents.find(q => q.role === 'medic' && atOf(q) === atOf(e) && !q.room);
      if (m) {
        m.doing = ((A.t * 0.1) | 0) % 3 ? 'work' : 0;
        m.ang = Math.atan2(A.cy - m.y, A.cx - m.x);
      }
      if (A.t <= 0) {
        e.act = null;
        e.back = 1;
        if (m) m.doing = 0;
      }
      return null;
    }
    if (A.k === 'wood') {
      A.t += dt;
      if (A.s === 0) {
        A.s = 1;
        A.t = 0;
        A.n = 0;
        return null;
      } // got there: bend down for one piece after another
      if (A.s === 1) {
        e.stoop = A.t % 1.7 < 1.1 ? 1 : 0;
        if (A.t > (A.n + 1) * 1.7) {
          A.n++;
          if (hyp(e.x - G.x, e.y - G.y) < 420) foley('wood', 0.35);
        }
        if (A.n >= 4) {
          e.stoop = 0;
          const p = PYRES.find(p => p.id === A.p);
          if (!p) {
            e.act = null;
            e.back = 1;
            return null;
          }
          A.s = 2;
          const d = Math.atan2(e.y - p.y, e.x - p.x);
          let q = null;
          for (let i = 0; i < 12 && !q; i++) {
            const a = d + (i % 2 ? 1 : -1) * i * 0.3,
              x = p.x + Math.cos(a) * 40,
              y = p.y + Math.sin(a) * 40;
            if (freeAt(x, y, 12)) q = { x, y };
          }
          if (!q) {
            e.act = null;
            e.back = 1;
            return null;
          }
          e.route = byStreet(e, q);
          e.rT = 0;
        }
        return null;
      }
      if (A.s === 2) {
        const p = PYRES.find(p => p.id === A.p);
        if (p && hyp(p.x - e.x, p.y - e.y) < 80) {
          e.ang = Math.atan2(p.y - e.y, p.x - e.x);
          A.s = 3;
          A.t = 0;
          e.stoop = 1;
          if (hyp(e.x - G.x, e.y - G.y) < 480) foley('wood', 0.8);
          for (let i = 0; i < 26; i++)
            fx.push({
              t: 'em',
              x: p.x + R(-10, 10),
              y: p.y + R(-10, 10),
              z: R(8, 30),
              vx: R(-24, 24),
              vy: R(-24, 24),
              l: R(0.5, 1.5)
            });
          p.fed = tick;
        } else {
          e.act = null;
          e.back = 1;
        }
        return null;
      }
      if (A.t > 0.9) {
        e.stoop = 0;
        e.act = null;
        e.back = 1;
      }
      return null;
    }
    e.act = null;
    return i0(e, dt);
  };
}
let restT = 6,
  woodT = 25;
{
  stepWorld.after(dt => {
    if (!running || G.dead || G.turn || G.in || SCH_()) return;
    restT -= dt;
    woodT -= dt;
    if (restT <= 0) {
      restT = R(4, 9);
      const L = ents.filter(
          e =>
            quiet(e) &&
            !e.act &&
            !e.route &&
            !e.hearth &&
            !e.back &&
            Math.abs(e.x - G.x) < 1100 &&
            Math.abs(e.y - G.y) < 1100 &&
            hyp(e.x - (e.home?.x ?? 9e9), e.y - (e.home?.y ?? 9e9)) < 160
        ),
        busy = ents.filter(e => e.act?.k === 'rest').length;
      if (L.length > 3 && busy < 4 && (G.wx?.rain || 0) < 0.3) {
        const e = pick(L);
        e.act = { k: 'rest', t: R(22, 60), d: pick(DOING) };
      }
    }
    if (woodT <= 0) {
      woodT = R(70, 170);
      const p = pick(
        PYRES.filter(p => p.camp && !isOut(p.camp) && G.fires[p.id] > 0 && hyp(p.x - G.x, p.y - G.y) < 1300)
      );
      if (p && (G.wx?.rain || 0) < 0.4) {
        const e = pick(ents.filter(e => quiet(e) && !e.act && !e.route && !e.hearth && !e.back && atOf(e) === p.camp));
        if (e) {
          const m = campOf(p.camp);
          for (let i = 0; i < 40; i++) {
            const a = R(0, 6.28),
              d = R(360, 640),
              x = m.x + Math.cos(a) * d,
              y = m.y + Math.sin(a) * d;
            if (
              !freeAt(x, y, 16) ||
              sheltered(x, y) ||
              nearSnags().some(s => hyp(s.x - x, s.y - y) < SNAGS[s.k].r + 40)
            )
              continue;
            e.act = { k: 'wood', s: 0, t: 0, p: p.id };
            e.route = byStreet(e, { x, y });
            e.rT = 0;
            break;
          }
        }
      }
    }
  });
  startWorld.after(() => {
    restT = 6;
    woodT = 20;
  });
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const e of ents)
      if (e.act?.k === 'wood' && (e.act.s === 2 || e.act.n) && e.act.s < 3 && vis(e.x, e.y) && e.sn_ === tick)
        Q.push([
          e.x + e.y + 6,
          7,
          () => {
            const L = lit(e.x, e.y).map(v => v * 1.2 + 0.06),
              n = e.act.s === 2 ? 6 : e.act.n,
              c = Math.cos(e.ang),
              s = Math.sin(e.ang),
              z = 31 + Math.sin((e.step || 0) / 7) * 0.8 - (e.stoop ? 12 : 0);
            for (let i = 0; i < n; i++) {
              const o = ((i % 3) - 1) * 2.1,
                u = z + ((i / 3) | 0) * 2.3,
                k = 13 + ((i * 5) % 4),
                w = (((i * 7) % 5) - 2) * 0.9,
                A = iso(e.x + c * (11 + o) - s * -k, e.y + s * (11 + o) + c * -k, u + w),
                B = iso(e.x + c * (11 + o) - s * k, e.y + s * (11 + o) + c * k, u - w);
              X.lineCap = 'round';
              X.strokeStyle = '#120c08';
              X.lineWidth = 3.4;
              X.beginPath();
              X.moveTo(...A);
              X.lineTo(...B);
              X.stroke();
              X.strokeStyle = tint(i % 2 ? '#7a5a3c' : '#5e4630', L);
              X.lineWidth = 2.1;
              X.beginPath();
              X.moveTo(...A);
              X.lineTo(...B);
              X.stroke();
            }
          }
        ]);
  });
}

/* ---------- errands: the counters get customers, and the sick bay gets patients ---------- */
const COTS = [
  [352, 263, 326, 300],
  [312, 263, 286, 300]
];
let errT = 5,
  bedT = 9;
function errand(f) {
  const L = ents.filter(e => quiet(e) && !e.act && !e.route && !e.hearth && !e.back && atOf(e) === f);
  if (L.length < 4) return;
  const e = pick(L),
    S = ents.filter(
      q => atOf(q) === f && !q.duty && !q.room && ['trader', 'smith', 'tech', 'medic', 'gate', 'robo'].includes(q.role)
    ),
    o = rnd() < 0.22 ? null : pick(S),
    at = o ? [o.x, o.y] : spotOf(f, rnd() < 0.6 ? 'board' : 'sboard');
  if (ents.some(q => q.act?.k === 'visit' && hyp(q.act.x - at[0], q.act.y - at[1]) < 20)) return;
  let best = null;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.283,
      d = 30 + (i % 3) * 13,
      x = at[0] + Math.cos(a) * d,
      y = at[1] + Math.sin(a) * d;
    if (!freeAt(x, y, 11) || !los(x, y, at[0] + Math.cos(a) * 14, at[1] + Math.sin(a) * 14)) continue;
    const c = d + hyp(x - e.x, y - e.y) * 0.05 + (o && y < at[1] ? 30 : 0);
    if (!best || c < best.c) best = { x, y, c };
  }
  if (!best) return;
  e.act = {
    k: 'visit',
    x: at[0],
    y: at[1],
    a: Math.atan2(at[1] - best.y, at[0] - best.x),
    t: R(12, 30),
    d: o ? 'work' : 0
  };
  e.route = byStreet(e, best);
  e.rT = 0;
}
function toBed(f, now) {
  const b = baseOf(f),
    i = COTS.findIndex(c => !ents.some(q => q.act?.k === 'bed' && q.act.cx === b.x + c[0] && atOf(q) === f));
  if (i < 0) return;
  const L = ents.filter(e => quiet(e) && !e.act && !e.route && !e.hearth && !e.sx && atOf(e) === f),
    e = L.sort((a, q) => a.hp / a.max - q.hp / q.max)[0];
  if (!e || L.length < 5) return;
  const c = COTS[i],
    x = b.x + c[2],
    y = b.y + c[3];
  let p = { x, y };
  for (let k = 0; k < 16 && !freeAt(p.x, p.y, 10); k++)
    p = { x: x + Math.cos(k) * k * 2.4, y: y + Math.sin(k) * k * 2.4 };
  if (e.hp > e.max * 0.7) e.hp = e.max * R(0.35, 0.6);
  e.act = { k: 'bed', cx: b.x + c[0], cy: b.y + c[1], x0: p.x, y0: p.y, t: R(50, 130) };
  if (now) {
    e.x = p.x;
    e.y = p.y;
  } else {
    e.route = byStreet(e, p);
    e.rT = 0;
  }
}
{
  stepWorld.after(dt => {
    if (!running || G.dead || G.turn || G.in || SCH_()) return;
    errT -= dt;
    bedT -= dt;
    if (errT > 0 && bedT > 0) return;
    const f = FK.find(f => {
      const m = campOf(f);
      return Math.abs(m.x - G.x) < 1000 && Math.abs(m.y - G.y) < 900;
    });
    if (errT <= 0) {
      errT = R(9, 22);
      if (f) errand(f);
    }
    if (bedT <= 0) {
      bedT = R(60, 150);
      if (f) toBed(f);
    }
  });
  startWorld.after(() => {
    errT = 4;
    bedT = R(30, 80);
    for (const f of FK) if (rnd() < 0.55) toBed(f, 1);
  });
  const p0 = person1;
  person1 = (x, y, a) => {
    if (a.hide_) return;
    p0(x, y, a);
  };
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const e of ents)
      if (e.act?.lie && vis(e.act.cx, e.act.cy) && e.sn_ === tick) {
        const A = e.act;
        Q.push([
          A.cx + A.cy + 1,
          7,
          () => {
            const L = lit(A.cx, A.cy + 14).map(v => v * 1.1 + 0.05),
              br = Math.sin(tick * 1.5 + e.id) * 0.5;
            X.save();
            X.beginPath();
            [
              [-60, -90],
              [60, -90],
              [60, 24],
              [-60, 24]
            ].forEach(([a, b], i) => {
              const q = iso(A.cx + a, A.cy + b, 15);
              i ? X.lineTo(...q) : X.moveTo(...q);
            });
            X.closePath();
            X.clip();
            X.translate(0, -15 * ZS);
            person(A.cx + 9, A.cy + 36, {
              ang: 1.57,
              arms: [
                [6, 4.5, 3],
                [6, -4.5, 5]
              ],
              step: 0,
              mv: 0,
              f: e.f,
              suit: 'coat',
              hat: 0,
              fall: 1,
              back: 1,
              L,
              wound: 0,
              seed: e.lk ?? e.id,
              gun: 0
            });
            X.restore();
            const p = (dx, dy, z) => iso(A.cx + dx, A.cy + dy, z + 15),
              bl = '#6f7f7a';
            X.fillStyle = tint(bl, L, 0.9);
            X.beginPath();
            X.moveTo(...p(-12, 2, 1));
            X.quadraticCurveTo(...p(0, 0, 10 + br), ...p(12, 2, 1));
            X.lineTo(...p(12, 27, 0));
            X.quadraticCurveTo(...p(0, 29, 4), ...p(-12, 27, 0));
            X.closePath();
            X.fill();
            X.strokeStyle = tint('#46534f', L);
            X.lineWidth = 1;
            for (const d of [8, 15, 22]) {
              X.beginPath();
              X.moveTo(...p(-12, d, 1));
              X.quadraticCurveTo(...p(0, d - 1, 8 - d * 0.15 + br), ...p(12, d, 1));
              X.stroke();
            }
            X.fillStyle = tint('#8f2f26', L);
            X.globalAlpha = 0.55;
            const w = p(3, 7, 6);
            X.beginPath();
            X.ellipse(w[0], w[1], 5, 2.6, 0.3, 0, 7);
            X.fill();
            X.globalAlpha = 1;
          }
        ]);
      }
  });
}
