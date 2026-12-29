// Slack Water: the outcasts come out of their holes. None to three times a day they march on somebody's base, in numbers that keep pace with you.
const rl = () => clamp((G.lvl || 1) / 36, 0, 1),
  RAIDWIN = 6 * 60,
  SHORT = { under: 'The Undertow', raw: 'The Rawbone' },
  facN = f => FACTIONS[f].name.replace(/^The /, 'the ');
const raidSize = l => clamp(5 + Math.round(l / 4), 5, 14),
  raidRank = l => clamp(Math.floor(l / 5.5) + RI(-1, 1), 0, 6),
  raidFrames = l => (l >= 34 ? 3 : l >= 26 ? 2 : l >= 18 ? 1 : 0);
function planRaids() {
  const now = nowMin(),
    end = (G.day + 1) * 1440,
    from = Math.max(now + 20, G.day * 1440 + 6 * 60),
    n = from > end - 60 ? 0 : RI(0, 3),
    keep = (G.raids?.L || []).filter(r => r.st === 'on' || r.st === 'due'),
    T = Array.from({ length: n }, () => R(from, end - 40)).sort((a, b) => a - b);
  const P = FK.filter(f => settled_(f)),
    F = T.map(() => P.splice(RI(0, P.length - 1), 1)[0]).filter(Boolean);
  T.length = F.length;
  G.raids = {
    d: G.day,
    L: [...keep, ...T.map((at, i) => ({ id: uid++, at, f: F[i], by: pick(OUT), st: 'due', me: 0 }))]
  };
}
function raidSay(by, title, line, ok) {
  const e = $('#turfb');
  e.className = ok ? 'ok_' : '';
  e.querySelector('span').innerHTML = emblem(by, 'emb');
  e.querySelector('b').textContent = title;
  e.querySelector('small').textContent = line;
  e.hidden = true;
  void e.offsetWidth;
  e.hidden = false;
  clearTimeout(turfSay.t);
  turfSay.t = setTimeout(() => {
    e.hidden = true;
  }, 6200);
  foley(ok ? 'bell' : 'wood', 0.6);
}
const raidMen = r => ents.filter(e => e.raid === r.id && e.hp > 0),
  holders = f => ents.filter(e => atOf(e) === f && e.guard && !e.room && !e.hunt && !e.raid && e.hp > 0);
function raidSpawn(r) {
  // they form up out of sight and walk in
  const m = campOf(r.f),
    l = G.lvl || 1;
  let at = null;
  for (let i = 0; i < 260 && !at; i++) {
    const a = R(0, 6.283),
      d = R(560, 760),
      x = m.x + Math.cos(a) * d,
      y = m.y + Math.sin(a) * d;
    if (
      hyp(x - G.x, y - G.y) > 640 &&
      freeAt(x, y, 14) &&
      dryAt(x, y, 50) &&
      !siltAt(x, y) &&
      !G.snags.some(s => hyp(s.x - x, s.y - y) < SNAGS[s.k].r + 90) &&
      pathFrom({ x, y, r: 12 }, m, 12)
    )
      at = { x, y };
  }
  if (!at) return 0;
  const n = raidSize(l),
    fr = raidFrames(l),
    sq = uid++,
    spots = POSTS.concat([
      [120, 120],
      [-10, 0],
      [60, 200]
    ]);
  for (let i = 0; i < n; i++) {
    let x = at.x,
      y = at.y;
    for (let q = 0; q < 12; q++) {
      const u = at.x + R(-60, 60),
        v = at.y + R(-60, 60);
      if (freeAt(u, v, 13)) {
        x = u;
        y = v;
        break;
      }
    }
    const s = spots[i % spots.length],
      e = mkMan(r.by, x, y, {
        rk: raidRank(l),
        sq,
        raid: r.id,
        elite: 0,
        guard: 1,
        back: 1,
        home: { x: m.x + s[0], y: m.y + s[1] }
      });
    if (i < fr && !e.sx) wearFrame(e, 5);
    e.nerve = 0;
    ents.push(e);
    if (r.by === 'raw' && i >= n - ridersIn(l)) {
      ents.pop();
      ents.push(mkRider(x, y, e.rk, { sq, raid: r.id, guard: 1, home: e.home }));
    }
  }
  r.n = n;
  return n;
}
let raidT = 0;
function raidTick(dt) {
  raidT -= dt;
  if (raidT > 0) return;
  raidT = 1;
  if (SCH_() || G.day < 2 || G.dead) return;
  if (G.raids?.d !== G.day) planRaids();
  const now = nowMin();
  for (const r of G.raids.L) {
    if (r.st === 'due' && !settled_(r.f)) r.st = 'done'; // nobody marches on an empty yard
    const m = campOf(r.f),
      d = hyp(m.x - here().x, m.y - here().y),
      own = holdOf(r.f),
      mine = own === G.f,
      nm = SHORT[r.by] || FACTIONS[r.by].name;
    if (r.st === 'due' && now >= r.at) {
      if (G.turn || G.raids.L.some(o => o.st === 'on')) {
        r.at = now + 30;
        continue;
      }
      r.st = 'on';
      r.til = now + RAIDWIN;
      r.out = 0;
      raidSay(
        r.by,
        mine ? 'Your base is under attack' : `${nm} are raiding`,
        mine ? `${nm} are marching on ${FACTIONS[r.f].hq}.` : `They are marching on ${facN(own)}. It is on your map.`
      );
    }
    if (r.st !== 'on') continue;
    if (!r.out) {
      if (d < 1150 && !G.in) {
        if (raidSpawn(r)) {
          r.out = tick;
          r.hot = 0;
        }
      } else if (now > r.til) {
        r.st = 'done';
        const held = rnd() < 0.72;
        if (!held) {
          const D = ((G.eg ??= {})[r.f] ??= {});
          for (let n = 0; n < POSTS.length; n++)
            if (rnd() < 0.6) {
              D[n] = now;
              ents = ents.filter(e => !(e.elite && atOf(e) === r.f && e.slot === n));
            }
        }
        if (mine || !held)
          raidSay(
            r.by,
            held ? 'Your base held' : `${BN[r.f]} was overrun`,
            held
              ? `${nm} went home with fewer people.`
              : 'Some of its elite guards are dead. Their posts stay empty for two or three days.',
            held
          );
      }
      continue;
    }
    const L = raidMen(r),
      H_ = holders(r.f);
    if (d > 1700) {
      r.out = 0;
      for (const e of L) e.gone = 1;
      ents = ents.filter(e => !e.gone);
      continue;
    }
    for (const e of L) if (!e.tgt && hyp(e.home.x - e.x, e.home.y - e.y) > 60) e.back = 1;
    if (L.some(e => e.tgt)) r.hot = tick;
    if (r.hot && tick - r.hot > 45)
      for (const e of L.splice(0)) {
        e.guard = 0;
        e.back = 0;
        e.raid = 0;
        e.to = null;
      } /* the last few think better of it */
    if (!L.length) {
      r.st = 'done';
      const friend = !hostile(own),
        ok = r.me > 0 && friend;
      let line = `${nm} are dead or running.`;
      if (ok) {
        const pay = Math.round((160 + r.n * 22 + (G.lvl || 1) * 14) / 10) * 10;
        G.cash += pay;
        rep(own, 8);
        G.rk[own] = rkPts(own) + 10;
        addXp(60 + (G.lvl || 1) * 8);
        foley('coin', 0.8, 0.2);
        line = `${FACTIONS[own].name} paid you ${money(pay)}, and think better of you.`;
      }
      raidSay(own, `${mine ? 'Your base' : BN[r.f]} held`, line, 1);
    } else if (!H_.length || tick - r.out > 420) {
      r.st = 'done';
      for (const e of L) {
        e.guard = 0;
        e.back = 0;
        e.raid = 0;
        e.to = null;
      }
      if (!H_.length)
        raidSay(
          r.by,
          `${mine ? 'Your base' : BN[r.f]} has fallen`,
          'Nobody is left standing guard. New people come in the morning.'
        );
    }
  }
}
{
  const p0 = populate;
  populate = dt => {
    p0(dt);
    raidTick(dt);
  };
  startWorld.after(() => {
    raidT = 2;
    for (const r of G.raids?.L || []) if (r.st === 'on') r.out = 0;
  });
  const d0 = die;
  die = (e, by) => {
    const q = e.raid;
    d0(e, by);
    if (q && (by === P0 || by?.crew)) {
      const r = G.raids?.L.find(r => r.id === q);
      if (r) r.me++;
    }
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) =>
    h0(
      e,
      e.raid && by?.man && by !== P0 && !by.crew
        ? d * (by.elite ? 0.1 + 0.1 * rl() : 0.34 + 0.26 * rl())
        : by?.raid && e.guard
          ? d * (e.elite ? 1.9 : 1.5) * (1 - 0.43 * rl())
          : d,
      by,
      ap
    );
  const m0 = paintMap;
  paintMap = (...a) => {
    const c = a[0];
    m0(...a);
    if (!c._k || !G?.raids) return;
    const dd = Math.min(2, DPR()),
      g = c.getContext('2d');
    g.save();
    g.setTransform(dd, 0, 0, dd, 0, 0);
    for (const r of G.raids.L)
      if (r.st === 'on') {
        const m = campOf(r.f),
          [x, y] = mapXY(c, m.x, m.y);
        g.strokeStyle = '#0d0a0b';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(x, y, 27, 0, 7);
        g.stroke();
        g.strokeStyle = '#ff5a3a';
        g.lineWidth = 3;
        g.setLineDash([7, 5]);
        g.beginPath();
        g.arc(x, y, 27, 0, 7);
        g.stroke();
        g.setLineDash([]);
        g.font = '700 14px Barlow, sans-serif';
        g.textAlign = 'center';
        g.lineWidth = 4;
        g.strokeStyle = '#0d0a0b';
        g.strokeText('RAID', x, y - 34);
        g.fillStyle = '#ff7a5a';
        g.fillText('RAID', x, y - 34);
      }
    g.restore();
  };
  const t0 = TP.play;
  TP.play = () =>
    t0() +
    `<h3>Raids</h3><p>The Undertow and the Rawbone raid somebody's base up to three times a day. You hear about it when it starts, and the map marks it. How many come, and how well armed, depends on your level. Get there within six hours to fight. If you help hold a base that is not hostile to you, they pay you and think better of you. A base that is overrun loses some of its elite guards for two or three days.</p>`;
}
