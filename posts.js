// Slack Water: who works at a base, and what happens when they die. Traders, medics and portal masters run from trouble
// and come back to their post. The dead are replaced after a while, by people who walk in from somewhere you cannot see.
// A base that loses its leader is finished: whoever did it moves in, one trade at a time.

const GARRISON = 11,
  HALFDAY = 720, // minutes between one new trade and the next at a base that has changed hands
  TRADES = ['trader', 'medic', 'smith', 'tech', 'gate', 'engraver', 'robo', 'leader'],
  TRADEN = {
    trader: 'A trader',
    medic: 'A medic',
    smith: 'A smith',
    tech: 'A technician',
    gate: 'A portal master',
    engraver: 'An engraver',
    robo: 'A tech vendor',
    leader: 'Somebody to run the place'
  },
  HEIRS = [
    'Constance Hale',
    'Dutch Verity',
    'Ambrose Teller',
    'Nell Garrity',
    'Obed Winslow',
    'Ruth Delacroix',
    'Silas Pruyn',
    'Hester Quack',
    'Amos Lansing',
    'Josie Tibbits',
    'Walt Burdett',
    'Ida Schaghticoke'
  ],
  HEIRSAY = [
    'I got this chair because the last one in it died there. Say what you need.',
    'You I know about. Sit. Nobody else who comes up those stairs is good news.'
  ];
const SPEC = {}; // for every base: where each trade stands, and where the guards do
const postOf = p => ((G.post ??= {})[p] ??= { lost: 0, day: G.day, dead: {} }),
  fallen = p => !!G?.post?.[p]?.fell, // no leader, and nobody is coming
  settled_ = p => !fallen(p) && !(G?.post?.[p]?.until > nowMin()),
  heirAt = p => G?.post?.[p]?.nm || '',
  leadOf = f => heirAt(homeOf(f)) || FACTIONS[f].lead,
  postDays = () => nowMin() + R(2, 3) * 1440;
const isGarrison = e => e.guard && !e.role && !e.elite && !e.raid && !e.hunt && !e.esc && !e.room && !e.crew,
  garrison = p => ents.filter(e => atOf(e) === p && isGarrison(e) && e.hp > 0),
  tradeAt = (p, role) => ents.find(e => e.role === role && atOf(e) === p && e.hp > 0);
function seatOf_(f) {
  // for the faction page: where they are, and who runs it
  const L = FK.filter(p => holdOf(p) === f);
  if (!L.length) return 'Wiped out. They have no base left.';
  const at = L.map(p => (L.length === 1 && p === f ? FACTIONS[f].hq : BN[p])).join(' and ');
  return fallen(homeOf(f)) ? `${at}. Their leader is dead.` : `${at}. Led by ${leadOf(f)}.`;
}

/* ---------- putting somebody at a post ---------- */
function mkPost(p, role, i) {
  const h = holdOf(p),
    s = role ? SPEC[p].trades[role] : SPEC[p].guards[i],
    e = mkMan(
      h,
      s.x,
      s.y,
      role
        ? { ...s.o, ...(role === 'leader' && (heirAt(p) || h !== p) ? { nm: leadOf(h), lk: RI(0, 9) } : {}) }
        : { guard: 1 }
    );
  if (role === 'leader' && heirAt(p)) e.nm = heirAt(p);
  return Object.assign(e, { at: p, home: { x: s.x, y: s.y } });
}
{
  spawnStaff.after(() => {
    // a fresh city has everybody in it: take away whoever is dead, and dress the rest for whoever holds the place
    const all = ents,
      was = p => all.filter(e => e.f === p && !e.elite && !e.hunt && (e.role || (e.guard && !e.room)));
    for (const p of FK) {
      const L = was(p);
      SPEC[p] ??= {
        guards: L.filter(e => !e.role).map(e => ({ x: e.home.x, y: e.home.y })),
        trades: Object.fromEntries(
          L.filter(e => e.role).map(e => {
            const { role, hp, max, arm, ang, room, nm, lk, rk } = e;
            return [
              role,
              {
                x: e.x,
                y: e.y,
                o: {
                  ...{ role, hp, max, arm, ang, rk, fix: 1 },
                  ...(room ? { room, nm, lk } : {}),
                  ...(e.suit === 'apron' ? { suit: 'apron' } : {}),
                  ...(role === 'robo' ? { suit: e.suit, hat: e.hat } : {})
                }
              }
            ];
          })
        )
      };
      for (const e of L) {
        e.at = p;
        e.home ??= { x: e.x, y: e.y };
      }
      const P = G.post?.[p];
      if (!P) continue;
      const gone = new Set(L);
      ents = ents.filter(e => !gone.has(e));
      for (const role in SPEC[p].trades) if (!P.dead[role]) ents.push(mkPost(p, role));
      for (let i = P.lost; i < GARRISON; i++) ents.push(mkPost(p, 0, i));
    }
    for (const f of OUT) {
      const L = was(f);
      for (const e of L) e.at = f;
      const n = G.post?.[f]?.day === G.day ? G.post[f].lost : 0,
        gone = new Set(L.slice(0, n));
      if (n) ents = ents.filter(e => !gone.has(e));
    }
  });
  denStaff.after(f => {
    for (const e of ents) if (e.f === f && e.guard && e.at === undefined && !e.raid && !e.hunt) e.at = f;
  });
}

/* ---------- arriving: never where you can see it happen ---------- */
function shown(x, y) {
  const o = here(),
    [u, v] = toScreen(x - o.x + G.x, y - o.y + G.y);
  if (u > -140 && v > -140 && u < vw + 140 && v < vh + 180) return true;
  return ents.some(e => e.co !== undefined && Math.abs(e.x - x) < 700 && Math.abs(e.y - y) < 500);
}
function arrive(p, role, i) {
  const s = role ? SPEC[p].trades[role] : SPEC[p].guards[i],
    r0 = G.in && ROOMS[G.in.r];
  if (s.o?.room) {
    if (r0?.id === s.o.room) return null;
    const e = mkPost(p, role);
    ents.push(e);
    return e;
  }
  if (!shown(s.x, s.y)) {
    const e = mkPost(p, role, i);
    ents.push(e);
    return e;
  }
  // you are standing there: they come down from the bunks upstairs
  const up = HQ[p].rooms[1];
  if (r0?.b === up.b || ents.some(e => e.climb && atOf(e) === p)) return null;
  const e = mkPost(p, role, i);
  e.x = up.down.x;
  e.y = up.down.y;
  e.room = up.id;
  e.come = 1;
  ents.push(e);
  sendAfter(e, up, nextRoom(up, 0), 0);
  if (role) e.duty = { k: 'back', P: null, t: 0 };
  return e;
}

/* ---------- a base without a leader, and who gets it ---------- */
const takerOf = by => (by === P0 || by?.crew ? G.f : by?.man && !isOut(by.f) ? by.f : null);
function leaderDown(e, by) {
  const p = atOf(e),
    P = postOf(p),
    h = holdOf(p);
  P.fell = nowMin();
  P.by = takerOf(by) || h;
  P.until = 0;
  if (P.by === G.f)
    raidSay(
      h,
      `${e.nm || 'Their leader'} is dead`,
      `Nobody will come to replace the people at ${BN[p]}. Clear out the rest, or give it half a day, and your people move in.`,
      1
    );
}
function wipedOut(f) {
  // a faction with no base left: nobody to pay you, nobody to bring things to, and nothing more to ask of you about them
  const L = G.tasks.filter(t => t.f === f || (t.t === 'run' && t.k === f && !t.ok));
  if (L.length) {
    G.tasks = G.tasks.filter(t => !L.includes(t));
    if (L.some(t => t.id === G.track)) G.track = null;
    note(`${L.length > 1 ? L.length + ' jobs went' : 'One job went'} down with ${facN(f)}.`, 6);
  }
  for (const t of G.tasks)
    if (t.t === 'raid' && t.k === f && !t.ok) {
      t.got = t.need;
      t.ok = 1;
    }
  if (G.vow?.f === f) G.vow = null;
  if (G.vow?.foe === f) G.vow.n = VNEED;
}
function claimBase(p) {
  const P = postOf(p),
    old = holdOf(p),
    h = P.by || old,
    now = nowMin();
  P.fell = 0;
  if (h === p) delete P.h;
  else P.h = h;
  let pool = HEIRS.filter(n => !FK.some(o => heirAt(o) === n));
  if (!pool.length) pool = HEIRS;
  P.nm = pick(pool);
  // whoever is left walks away from it, or is gone already
  // the guns at the gates go dark with the people who fed them, and are set up again like any other post
  if (h !== old)
    for (const e of ents)
      if (e.tur && e.at === p) {
        e.gone = 1;
        if (shown(e.x, e.y)) turretSpark(e, 12);
      }
  const left = ents.filter(e => e.at === p && e.f !== h && e.hp > 0 && !e.raid);
  for (const e of left)
    if (e.room || e.climb || !shown(e.x, e.y)) e.gone = 1;
    else
      Object.assign(e, {
        fix: 0,
        role: 0,
        guard: 0,
        elite: 0,
        at: undefined,
        duty: null,
        act: null,
        back: 0,
        to: null
      });
  ents = ents.filter(e => !e.gone);
  let k = 0;
  P.dead = {};
  for (const role of TRADES) if (SPEC[p].trades[role] && !tradeAt(p, role)) P.dead[role] = now + HALFDAY * ++k;
  P.until = now + HALFDAY * k;
  const guns = {};
  let kt = 0;
  TPOST[p].forEach((q, n) => {
    if (!ents.some(e => e.tur && e.at === p && e.slot === n && e.hp > 0)) guns[n] = now + HALFDAY * ++kt;
  });
  P.tur = guns;
  P.lost = Math.max(0, GARRISON - garrison(p).length);
  P.ng = now + 60;
  P.day = G.day;
  const E = ((G.eg ??= {})[p] ??= {});
  for (let n = 0; n < POSTS.length; n++)
    if (!ents.some(e => e.elite && e.at === p && e.slot === n && e.hp > 0)) E[n] = now + 1440;
  repaint(p);
  TF = null; // the warning about whose ground this is would talk over the news
  if (h !== old) {
    const [c, r] = FACTIONS[p].base,
      alive = stands(old);
    for (const b of blocks) {
      const q = b.c + ',' + b.r;
      if (b.f === p) G.own[q] = h;
      else if (G.own[q] === old && (!alive || hyp(b.c - c, b.r - r) < 4)) G.own[q] = hyp(b.c - c, b.r - r) < 5 ? h : '';
    }
    if (!alive) wipedOut(old);
    if (h === G.f) for (const o of FK) if (o !== h && o !== old && relOf(o, old)) rep(o, relOf(o, old) < 0 ? 8 : -8);
  }
  raidSay(
    h,
    h === G.f ? `${BN[p]} is yours` : h === old ? `${BN[p]} has a new leader` : `${BN[p]} has a new flag`,
    h === G.f
      ? 'Your people are moving in. A new trade sets up every half day until the place is full.'
      : `${cap_(theFac(h))} hold it now. It will take them days to fill it.`,
    h === G.f
  );
}
function weakFalls(p, P) {
  // left with next to nobody overnight, a base can be taken by somebody who hates them. Never yours.
  const h = holdOf(p);
  if (h === G.f || P.lost < 8 || rnd() > 0.35) return false;
  const L = FK.filter(o => o !== h && stands(o) && relOf(o, h) < 0);
  if (!L.length) return false;
  P.by = pick(L);
  ents = ents.filter(e => e.at !== p || e.crew);
  claimBase(p);
  return true;
}

/* ---------- fresh paint ---------- */
const PAINT = {}; // who each base is painted for now
function repaint(p) {
  const h = holdOf(p);
  if ((PAINT[p] ?? p) === h) return;
  PAINT[p] = h;
  const own = FACTIONS[p].col,
    col = FACTIONS[h].col,
    // the Collar's fences are cloth and planks, and known by their color: a brick wall does not turn into one
    wall = p === 'coll' ? own : h === 'coll' ? '#e2ddd0' : col;
  for (const s of solids)
    if (s.f === p || s.fw === p || s.b?.f === p) {
      if ((s.c0 ??= s.col || '') !== own) continue;
      s.col = s.t === 'wall' ? wall : col;
      s.n = undefined; // a new number, so its picture is painted again
    }
  for (const b of [...blocks, ...ROOMS])
    for (const o of b.segs || []) {
      if ((o.c0 ??= o.col || '') !== own || (o.s?.f !== p && o.s?.fw !== p && o.s?.b?.f !== p)) continue;
      o.col = o.z ? wall : col;
      if (p !== 'coll' && (o.b0 ??= o.base) === p) o.base = h === 'coll' ? 'x' : h;
      o.wz_ = undefined;
    }
  for (const b of blocks) if (b.f === p) cache.delete(b.c + ',' + b.r);
  LAID.b = null;
  FLOORS.clear();
}

/* ---------- every second or so: who is due back ---------- */
let postT = 0;
function postTick(dt) {
  if ((postT -= dt) > 0 || SCH_() || G.dead) return;
  postT = 0.9;
  const now = nowMin(),
    o = here();
  for (const p of FK) {
    if (!SPEC[p]) continue;
    const P = G.post?.[p],
      m = campOf(p),
      far = hyp(m.x - o.x, m.y - o.y) > 1700;
    if (P?.fell) {
      const n = ents.filter(e => e.at === p && e.hp > 0 && (isGarrison(e) || e.elite)).length;
      if (n <= 2 || (now > P.fell + HALFDAY && far)) claimBase(p);
      continue;
    }
    if (P) {
      if (P.until > now) for (; P.lost > 0 && now >= P.ng; P.ng += 240) P.lost--;
      else if (P.day !== G.day) {
        if (far && !P.until && weakFalls(p, P)) continue;
        P.until = 0;
        P.lost = 0;
      }
      P.day = G.day;
    }
    for (const role in SPEC[p].trades) {
      if (P?.dead[role] > now || tradeAt(p, role) || !arrive(p, role)) continue;
      if (P?.dead[role]) {
        delete P.dead[role];
        if (P.until && holdOf(p) === G.f) note(`${TRADEN[role]} has moved in at ${BN[p]}.`, 4.5);
      }
      if (!far) break;
    }
    let want = GARRISON - (P?.lost || 0) - garrison(p).length;
    for (let i = 0; i < GARRISON && want > 0; i++) {
      const s = SPEC[p].guards[i];
      if (garrison(p).some(e => e.home && hyp(e.home.x - s.x, e.home.y - s.y) < 30)) continue;
      if (!arrive(p, 0, i)) continue;
      want--;
      if (!far) break;
    }
  }
  // a leader can be fought only by people he is fighting
  for (const e of ents)
    if (e.role === 'leader') {
      e.fix = hostile(e.f) ? 0 : 1;
      e.guard = e.fix ? 0 : 1;
    }
}

/* ---------- people with a trade keep out of it ---------- */
const DUTY = { R: 400, calm: 7 };
function dangersTo(e) {
  // everybody near enough to get this one killed
  const L = [];
  if (hostile(e.f) && !G.dead && !G.in && hyp(G.x - e.x, G.y - e.y) < DUTY.R && los(e.x, e.y, G.x, G.y)) L.push(P0);
  for (const o of ents) {
    if (o === e || !(o.hp > 0) || !o.tgt || !o.see || o.fix || o.room) continue;
    if (Math.abs(o.x - e.x) > DUTY.R || Math.abs(o.y - e.y) > DUTY.R) continue;
    if (o.tgt !== P0 && !o.tgt.man) continue; // after its dinner, not after anybody
    if (hyp(o.x - e.x, o.y - e.y) > 170 && !los(e.x, e.y, o.x, o.y)) continue; // a wall between them will do
    if (!o.man || relOf(o.f, e.f) < 0 || o.tgt.f === e.f || (o.tgt === P0 && !hostile(e.f))) L.push(o);
    else if (o.f === e.f && o.tgt !== P0) L.push(o.tgt);
  }
  return L;
}
function wayInside(e, to) {
  if (clear_(e, to)) return [to];
  if (Math.abs(e.x - to.x) < 440 && Math.abs(e.y - to.y) < 440) {
    const P = pathFrom(e, to, 11);
    if (P && (P.near < 30 || hallAt(e) === hallAt(to))) return P; // no use getting close on the wrong side of the hall's wall
  }
  const b = BLD.find(b => e.x > b.x && e.x < b.x + b.w && e.y > b.y && e.y < b.y + b.h),
    d = b && doorsOf(b).sort((p, q) => hyp(p.i.x - to.x, p.i.y - to.y) - hyp(q.i.x - to.x, q.i.y - to.y))[0];
  return d ? [d.i, d.o, ...byStreet(d.o, to)] : byStreet(e, to);
}
const wayHome = e => [...wayInside(e, e.home), { x: e.home.x, y: e.home.y }];
function takeCover_(e, L) {
  // somewhere inside the camp that nobody dangerous can see
  const T = [];
  for (let i = 0; i < 30; i++) {
    const a = R(0, 6.283),
      d = R(50, 400),
      x = e.x + Math.cos(a) * d,
      y = e.y + Math.sin(a) * d;
    if (!inCamp(e.at, x, y, 0) || !freeAt(x, y, 13) || onStair(x, y, 14)) continue;
    const roof = sheltered(x, y);
    if (G.turn && !roof) continue;
    let k = d * 0.5 + (roof ? 0 : 240);
    for (const o of L) k += (los(x, y, o.x, o.y) ? 480 : 0) - Math.min(500, hyp(o.x - x, o.y - y)) * 0.6;
    T.push({ x, y, k });
  }
  T.sort((a, b) => a.k - b.k);
  for (const q of T.slice(0, 3)) {
    const P = clear_(e, q) ? [q] : pathFrom(e, q, 11);
    if (P) return { k: 'go', P, t: 0 };
  }
  return { k: 'hid', t: 0 }; // nowhere better: down, right here
}
function indoors(e) {
  if (sheltered(e.home.x, e.home.y)) return { k: 'go', P: wayHome(e), t: 0 }; // their own counter is under a roof
  goInside(e);
  const P = e.route;
  e.route = null;
  return P ? { k: 'go', P, t: 0, a: e.wallP?.a } : { k: 'hid', t: 0 };
}
let dutyT = 0;
function dutyTick(dt) {
  if ((dutyT -= dt) > 0) return;
  dutyT = 0.3;
  const o = here();
  for (const e of ents) {
    if (!e.role || e.tur || e.role === 'leader' || !e.at || e.room || e.climb || !(e.hp > 0)) continue;
    const D = e.duty;
    if (Math.abs(e.x - o.x) > 1250 || Math.abs(e.y - o.y) > 1250) {
      // out of sight and out of mind: back where they belong
      if (D) [e.x, e.y, e.duty, e.cr] = [e.home.x, e.home.y, null, 0];
      continue;
    }
    const L = dangersTo(e),
      hit = e.hurt > 0 || !!e.hitT;
    e.hitT = 0;
    if (L.length || hit) e.scare = tick;
    else if (e.hp < e.max && tick - (e.scare ?? -99) > DUTY.calm) e.hp = Math.min(e.max, e.hp + e.max * 0.01);
    const exposed = G.turn && !sheltered(e.x, e.y);
    if (D?.k === 'go') {
      if (D.t < 9) continue;
    }
    if (exposed) {
      if (!D || D.k !== 'go') e.duty = indoors(e);
    } else if (
      (L.length || hit) &&
      (!D || D.k === 'back' || (D.k === 'hid' && D.t > 3 && (hit || L.some(q => los(e.x, e.y, q.x, q.y)))))
    )
      e.duty = takeCover_(e, L);
    else if (D && !G.turn && D.k === 'hid' && tick - (e.scare ?? -99) > DUTY.calm) {
      e.wallP = null;
      e.duty = { k: 'back', P: wayHome(e), t: 0 };
    }
  }
}
function dutyStep(e, dt) {
  const D = e.duty;
  D.t += dt;
  for (const k of ['cd', 'hurt', 'mad']) if (e[k] > 0) e[k] -= dt;
  const down = D.k === 'hid' && !(G.turn && sheltered(e.x, e.y) && !e.tgt);
  e.cr = (e.cr || 0) + ((down ? 1 : 0) - (e.cr || 0)) * Math.min(1, dt * 7);
  e.hx_ = e.x;
  e.hy_ = e.y;
  if (D.k === 'hid') {
    e.go = 0;
    if (D.a !== undefined) e.ang += wrapA(D.a - e.ang) * Math.min(1, dt * 5);
    return;
  }
  if (!D.P) D.P = wayHome(e);
  const p = D.P[0];
  if (!p) {
    if (D.k === 'go') {
      D.k = 'hid';
      D.t = 0;
      return;
    }
    e.go = 0;
    e.cr = 0;
    const a = SPEC[e.at].trades[e.role].o.ang,
      d = wrapA(a - e.ang);
    e.ang += d * Math.min(1, dt * 6);
    if (Math.abs(d) < 0.05) e.duty = null;
    return;
  }
  const dx = p.x - e.x,
    dy = p.y - e.y,
    d = hyp(dx, dy),
    v = D.k === 'go' ? 165 : 80,
    s = Math.min(d, v * dt),
    x = e.x,
    y = e.y;
  if (d < (D.P.length > 1 ? 9 : 2.5)) {
    D.P.shift();
    return;
  }
  e.x += (dx / d) * s;
  e.y += (dy / d) * s;
  const last = hyp(p.x - e.home.x, p.y - e.home.y) < 1 && d < 46; // behind the counter is a tight fit
  if (!(D.slip > 0 || last)) collide(e, e.r);
  else D.slip -= dt;
  e.hx_ = e.x;
  e.hy_ = e.y;
  const went = hyp(e.x - x, e.y - y);
  D.held = d - hyp(p.x - e.x, p.y - e.y) < s * 0.3 ? (D.held || 0) + dt : Math.max(0, (D.held || 0) - dt);
  if (D.held > 0.6) {
    // caught on something: find a way round to the next corner, and if there is none, squeeze past
    D.held = 0;
    const P = D.bad !== p && Math.abs(p.x - e.x) < 440 && Math.abs(p.y - e.y) < 440 && pathFrom(e, p, 11);
    D.bad = p;
    if (P) D.P = [...P, ...D.P];
    else D.slip = 1.2;
  }
  if (D.k === 'back' && D.t > 24 && !shown(e.x, e.y) && !shown(e.home.x, e.home.y)) {
    e.x = e.home.x;
    e.y = e.home.y;
    D.P = [];
  }
  e.ang += wrapA(Math.atan2(dy, dx) - e.ang) * Math.min(1, dt * 11);
  e.step = (e.step || 0) + went;
  e.go = Math.min(1.7, went / (dt || 0.016) / 85);
}
{
  const t0 = think;
  think = (e, dt) => {
    if (!e.duty || e.climb) return t0(e, dt);
    // cornered by somebody who means it, a trader still has a gun
    if (e.duty.k === 'hid' && hostile(e.f) && !G.in && hyp(e.x - G.x, e.y - G.y) < 130 && los(e.x, e.y, G.x, G.y))
      return t0(e, dt);
    e.tgt = null;
    dutyStep(e, dt);
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (e.role && e.at) {
      if (!by && e.role !== 'leader') return; // the weather, the river and the snags leave them be: they know where not to stand
      e.hitT = 1;
    }
    return h0(e, d, by, ap);
  };
  const d0 = die;
  die = (e, by) => {
    const p = e.at,
      role = e.role,
      g = p && isGarrison(e);
    d0(e, by);
    if (!p || SCH_()) return;
    if (role) {
      postOf(p).dead[role] = role === 'leader' ? 9e9 : postDays();
      if (role === 'leader') leaderDown(e, by);
    } else if (g) {
      const P = postOf(p);
      P.lost = Math.min(GARRISON, P.lost + 1);
    }
  };
  stepWorld.after(dt => {
    if (!running || G.dead) return;
    dutyTick(dt);
    postTick(dt);
  });
  startWorld.after(() => {
    postT = 0.5;
    for (const p of FK) repaint(p);
    dutyT = 0;
  });
  const t1 = TP.play;
  TP.play = () =>
    t1() +
    `<h3>Bases that fall</h3><p>Guards at a base are replaced every morning. Elite guards and people with a trade take two or three days. Kill the leader, on the third floor, and nobody is replaced at all: clear out the rest, or stay away half a day, and the base goes to your faction. A new trade sets up there every half day until it is full. Other factions can take a badly weakened base from one another overnight. The outcast dens cannot be taken.</p>`;
}
