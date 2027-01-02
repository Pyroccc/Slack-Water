// Slack Water: the tech vendor, and what they build. A steel ball on four spiked legs, about as high as your knee, with a
// gun on top. It walks with you, fires three rounds at a time at whatever wants you dead, and has to be paid for when it breaks.

const BOTS = {
    mk1: {
      name: 'QS Mark I',
      price: 1000,
      hp: 90,
      arm: 10,
      dmg: 8,
      ap: 0,
      range: 270,
      wait: 1.5, // seconds between bursts
      off: 0.075, // how far a round can stray, in radians
      r: 8,
      guns: 1,
      lead: 0.3, // how well it aims ahead of a moving target: 0 to 1
      col: '#62534a',
      band: '#94805a',
      eye: '#ffb24a',
      d: 'Quad sentry, first pattern. One barrel and boiler plate. It will not win a fight, but it will start helping before you ask.'
    },
    mk2: {
      name: 'QS Mark II',
      price: 2000,
      hp: 160,
      arm: 22,
      dmg: 12,
      ap: 0.15,
      range: 310,
      wait: 1.3,
      off: 0.06,
      r: 8.8,
      guns: 2,
      lead: 0.65, // how well it aims ahead of a moving target: 0 to 1
      col: '#535a47',
      band: '#a3853c',
      eye: '#8fe0a4',
      d: 'Quad sentry, second pattern. Twin barrels and a second skin of plate. Steady on stairs, steady under fire.'
    },
    mk3: {
      name: 'QS Mark III',
      price: 3000,
      hp: 240,
      arm: 34,
      dmg: 16,
      ap: 0.3,
      range: 350,
      wait: 1.1,
      off: 0.045,
      r: 9.6,
      guns: 3,
      lead: 1, // how well it aims ahead of a moving target: 0 to 1
      col: '#454c53',
      band: '#853a2a',
      eye: '#7fd4ff',
      d: 'Quad sentry, third pattern. Three barrels, heavy plate, and a targeting core that leads a moving target. The best one on the bench.'
    }
  },
  BOT = {
    max: 2, // how many can be out with you
    shots: 3,
    gap: 0.085, // seconds between the rounds of a burst
    near: 46, // how close they walk
    top: 330, // and how fast, flat out
    fix: 0.3, // mending one from nothing costs this much of its price
    back: 0.4, // and the vendor gives this much of it for one in good order
    lost: 620, // further off than this, it finds its own way round
    late: 4, // and it does the same after this many seconds stuck
    body: 9 // how wide a gap it needs
  };
const ROBOAT = { x: 235, y: 116, bench: { x: 212, y: 132, w: 46, h: 20 } }, // behind a bench on the first floor of every three-floor headquarters
  ROBOL = {
    pick: '"Everything in it was thrown away by somebody. Same as me."',
    lock: '"It never gets bored. That is the whole trick to standing guard."',
    cord: '"They asked me to put a bell on it. I said no."',
    surv: '"It reads the ground with its feet. I only taught it to shoot."',
    whel: '"Good legs, good bearings. The gun was an afterthought."',
    coll: '"No, it does not feel anything. Yes, I have asked."',
    meri: '"Warranty? It has a warranty until you walk out of that door."',
    calm: '"It follows, it does not complain, and it does not pray at me. I like it."'
  };

/* ---------- yours ---------- */
// G.bots holds what you own: { k, hp, off, order, x, y, room }. The one walking about is built from that, and writes back to it.
const botMan = e => !!e.bot && e.gh === undefined && !e.dev, // one of your own, out in the world
  botOf = b => ents.find(e => e.bot && e.own === b),
  botsOut = () => G.bots.filter(b => !b.off && b.hp > 0),
  botFix = b => Math.ceil((BOTS[b.k].price * BOT.fix * (1 - clamp(b.hp / BOTS[b.k].hp, 0, 1))) / 5) * 5,
  botBack = b => Math.max(0, Math.round((BOTS[b.k].price * BOT.back - botFix(b)) / 5) * 5),
  botSay = (name, e, more = {}) =>
    eventBus.emit('audio:event', {
      name,
      robot_type: e.bot,
      x: Math.round(e.x),
      y: Math.round(e.y),
      distance: Math.round(hyp(e.x - G.x, e.y - G.y)),
      ...more
    });
// what you call it, or its model if you have not named it. Names can come in with a pasted save, so they are cleaned on the way out too
const NAMELONG = 18,
  botClean = s =>
    String(s ?? '')
      .replace(/'/g, '\u2019')
      .replace(/[<>&"`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, NAMELONG),
  botName = b => botClean(b.nm) || BOTS[b.k].name,
  botThe = b => botClean(b.nm) || 'The ' + BOTS[b.k].name;
function mkBot(k, x, y, more = {}) {
  const D = BOTS[k];
  return {
    id: uid++,
    man: 1, // enemies size it up the way they would a person
    bot: k,
    nm: D.name,
    f: G.f,
    x,
    y,
    hp: D.hp,
    max: D.hp,
    arm: D.arm,
    r: BOT.body,
    rk: 0,
    tier: 0,
    ang: G.ang || 0,
    aim: G.ang || 0,
    g: newGun('kestrel', 80, 80),
    cd: 0.6,
    left: 0,
    kick: 0,
    step: 0,
    side: rnd() < 0.5 ? 1 : -1,
    crew: { order: 'near', until: Infinity },
    ...more
  };
}
function botSpot(r) {
  // beside you, on open ground you could walk to
  for (const d of [40, 58, 28])
    for (let i = 0; i < 8; i++) {
      const a = (G.ang || 0) + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.785,
        x = G.x + Math.cos(a) * d,
        y = G.y + Math.sin(a) * d;
      if (openAt(x, y, r) && los(G.x, G.y, x, y) && !ents.some(e => e.bot && hyp(e.x - x, e.y - y) < 20))
        return { x, y };
    }
  return { x: G.x, y: G.y };
}
function botCome(e) {
  Object.assign(e, botSpot(e.r), { room: G.in?.r, climb: null, pth: null, late: 0, tgt: null, left: 0 });
}
function botSync() {
  for (const e of ents) if (botMan(e) && !(G.bots.includes(e.own) && !e.own.off)) e.hp = 0;
  ents = ents.filter(e => !(botMan(e) && e.hp <= 0));
  for (const b of botsOut()) {
    if (botOf(b)) continue;
    const e = mkBot(b.k, G.x, G.y, { own: b, nm: botName(b), hp: Math.min(b.hp, BOTS[b.k].hp) });
    if (b.order === 'wait') Object.assign(e, { x: b.x, y: b.y, room: b.room ?? undefined });
    else botCome(e);
    ents.push(e);
  }
}
function botOrder(b, k) {
  const e = botOf(b);
  b.order = k;
  if (!e) return;
  [b.x, b.y, b.room] = [Math.round(e.x), Math.round(e.y), e.room ?? null];
  e.late = 0;
}

/* ---------- walking and shooting ---------- */
function botLook(e) {
  // the nearest thing that means you harm, and sooner whatever you are aiming at yourself
  const D = BOTS[e.bot],
    mine = stance && cross ? cross.e : target,
    quiet_ = stance && tick - fought > 5; // you are creeping: it does not give you away
  let best = null,
    bd = D.range;
  for (const o of ents) {
    if (o.hp <= 0 || o.hid || o.k === 'dummy' || Math.abs(o.x - e.x) > bd + 40 || Math.abs(o.y - e.y) > bd + 40)
      continue;
    if (!foe(e, o) || (quiet_ && !(o.tgt && (o.tgt === P0 || o.tgt.crew)))) continue;
    const far = hyp(o.x - e.x, o.y - e.y);
    if (far > D.range) continue;
    const d = far * (o === mine ? 0.5 : 1);
    if (d < bd && los(e.x, e.y, o.x, o.y)) {
      bd = d;
      best = o;
    }
  }
  return best;
}
function botAim(e, dt) {
  // where the gun points: ahead of anything on the move, as far as the model can work that out
  const T = e.tgt,
    q = e.seen_;
  if (q?.t === T && dt > 0) {
    const k = Math.min(1, dt * 6);
    q.u += (clamp((T.x - q.x) / dt, -400, 400) - q.u) * k;
    q.v += (clamp((T.y - q.y) / dt, -400, 400) - q.v) * k;
    [q.x, q.y] = [T.x, T.y];
  } else if (q?.t !== T) e.seen_ = { t: T, x: T.x, y: T.y, u: 0, v: 0 };
  const s = e.seen_,
    t = (hyp(T.x - e.x, T.y - e.y) / 1000) * BOTS[e.bot].lead;
  return Math.atan2(T.y + s.v * t - e.y, T.x + s.u * t - e.x);
}
function botShot(e) {
  const D = BOTS[e.bot],
    T = e.tgt,
    a = e.aim + R(-1, 1) * D.off,
    z = hill(e.x, e.y) + D.r * 2.4,
    far = T ? Math.max(40, hyp(T.x - e.x, T.y - e.y)) : 200,
    up = T ? clamp((hill(T.x, T.y) + 32 - z) / far, -0.7, 0.7) : 0,
    c = Math.cos(a),
    s = Math.sin(a),
    V = 1000;
  bullets.push({
    x: e.x + c * 10,
    y: e.y + s * 10,
    z: z + up * 10,
    vx: c * V,
    vy: s * V,
    vz: up * V,
    v: V,
    cr: 0,
    left: D.range * 1.25,
    dmg: D.dmg,
    ap: D.ap,
    owner: e
  });
  e.kick = 1;
  e.roll = ((e.roll || 0) + 1) % D.guns;
  fx.push({ t: 'fl', x: e.x + c * 17, y: e.y + s * 17, z: D.r * 2.6, a, l: 0.05 });
  botSay('robot:fire', e, { shot: BOT.shots - e.left + 1 });
  if (netOn() && NET.seen?.has(e.id)) (NET.F ??= []).push([e.id, e.x | 0, e.y | 0, Math.round(a * 100), e.g.k]);
}
function botWay(e, pd) {
  // where it wants to be: at your heel, or where you left it
  const b = e.own;
  if (b.order === 'wait') return hyp(b.x - e.x, b.y - e.y) > 14 ? { x: b.x, y: b.y, sp: 110 } : null;
  const want = BOT.near + Math.max(0, botsOut().indexOf(b)) * 18,
    sees = los(e.x, e.y, G.x, G.y);
  if (sees && pd < want * (e.go > 0 ? 1 : 1.35)) return null;
  let to = { x: G.x, y: G.y };
  if (!sees)
    for (let n = crumbs.length - 1; n >= 0; n--)
      if (los(e.x, e.y, crumbs[n].x, crumbs[n].y) && hyp(crumbs[n].x - e.x, crumbs[n].y - e.y) > 12) {
        to = crumbs[n];
        break;
      }
  return { ...to, sp: clamp(75 + (pd - want) * 2.6, 75, BOT.top) };
}
function botThink(e, dt) {
  const D = BOTS[e.bot],
    b = e.own;
  if (e.hurt > 0) e.hurt -= dt;
  e.cd -= dt;
  e.kick = Math.max(0, e.kick - dt * 11);
  e.mad = 0;
  const here_ = (e.room ?? undefined) === G.in?.r,
    pd = here_ ? hyp(e.x - G.x, e.y - G.y) : 1e4;
  if (b.order !== 'wait') {
    // another floor, a portal, or a fence it cannot get past: it turns up beside you
    e.late = !here_ || (pd > 230 && !los(e.x, e.y, G.x, G.y)) ? (e.late || 0) + dt : 0;
    if (e.late > (here_ ? BOT.late : 1.2) || (here_ && pd > BOT.lost)) botCome(e);
  }
  e.look = (e.look || 0) - dt;
  if (e.look <= 0) {
    e.look = 0.2;
    const t = botLook(e);
    if (t && !e.tgt) {
      e.cd = Math.max(e.cd, 0.35);
      botSay('robot:alert', e);
    }
    e.tgt = t;
    e.see = t ? 1 : 0;
  }
  if (e.tgt && !(e.tgt.hp > 0)) e.tgt = null;
  // the gun turns by itself, whichever way the legs are going
  const want = e.tgt ? botAim(e, dt) : e.ang,
    off = wrapA(want - e.aim);
  e.aim = wrapA(e.aim + clamp(off, -dt * 9, dt * 9));
  if (e.left > 0) {
    if (e.cd <= 0) {
      botShot(e);
      e.cd = --e.left ? BOT.gap : D.wait * R(0.9, 1.1);
    }
  } else if (e.tgt && e.cd <= 0 && Math.abs(off) < 0.14 && !inJar(e.x, e.y)) e.left = BOT.shots;
  const w = botWay(e, Math.min(pd, 1e3));
  let went = 0;
  if (w) {
    const q = detour(e, dt, w.x, w.y, w.sp) || w,
      sp = q.sp ?? w.sp,
      dx = q.x - e.x,
      dy = q.y - e.y,
      d = hyp(dx, dy) || 1,
      go = Math.min(d, sp * dt),
      x = e.x,
      y = e.y;
    e.x += (dx / d) * go;
    e.y += (dy / d) * go;
    collide(e, e.r);
    went = hyp(e.x - x, e.y - y);
    if (went < go * 0.4) {
      // caught on a corner: along it, one way and then the other
      const a = Math.atan2(dy, dx) + 1.5 * e.side;
      e.x += Math.cos(a) * sp * dt;
      e.y += Math.sin(a) * sp * dt;
      collide(e, e.r);
      if (rnd() < dt * 2) e.side *= -1;
    }
    e.ang = wrapA(e.ang + clamp(wrapA(Math.atan2(dy, dx) - e.ang), -dt * 9, dt * 9));
  }
  e.step += went;
  e.go = dt > 0 ? went / dt / 85 : 0;
  b.hp = e.hp;
}

/* ---------- being shot at ---------- */
function botHurt(e, d, by, ap) {
  if (!by || by === P0 || by.crew || e.hp <= 0) return; // the weather, the river and the snags want nothing with it
  e.hp -= d * (1 - ((e.arm || 0) * (1 - (ap || 0))) / 100);
  e.hurt = 0.12;
  const a = Math.atan2(by.y - e.y, by.x - e.x);
  sparks(e.x + Math.cos(a) * 7, e.y + Math.sin(a) * 7, a, e.hp > 0 ? 4 : 14);
  if (!e.own) return;
  e.own.hp = Math.max(0, e.hp);
  if (e.hp > 0) return botSay('robot:hit', e, { damage: Math.round(d) });
  e.hp = 0;
  for (let i = 0; i < 5; i++) fx.push({ t: 'sm', x: e.x + R(-8, 8), y: e.y + R(-8, 8), z: R(6, 22), l: R(0.6, 1.1) });
  botSay('robot:break', e);
  note(
    `${botClean(e.own.nm) || 'Your ' + e.nm} is broken. You pack up the pieces. The tech vendor at any base can repair it.`,
    6
  );
}
{
  const t0 = think;
  think = (e, dt) => (botMan(e) && e.own && !e.climb ? botThink(e, dt) : t0(e, dt));
  const h0 = hurt;
  hurt = (e, d, by, ap = 0) => (e.bot && e.gh === undefined ? botHurt(e, d, by, ap) : h0(e, d, by, ap));
  const d0 = die;
  die = (e, by) => {
    if (!e.bot) return d0(e, by);
    sparks(e.x, e.y, 0, 12);
  };
  const g0 = ghostAdd;
  ghostAdd = (o, d) => {
    // somebody else's, when you play together: nobody here may take it for an enemy
    g0(o, d);
    const e = ents.at(-1);
    if (e?.bot && e.gh === o) e.crew = { order: 'wait', until: Infinity };
  };
  startWorld.after(() => {
    G.bots ??= [];
  });
  stepWorld.after(() => {
    if (!running || G.dead || SCH_()) return;
    botSync();
  });
  offerActions.after(t => {
    for (const e of ents)
      if (botMan(e) && e.own && e.hp > 0 && Math.abs(e.x - G.x) < 60 && Math.abs(e.y - G.y) < 60)
        t(e.x, e.y, { t: 'bot', e, l: 'Robot: ' + e.nm }, -24);
  });
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'bot') return openPanel({ t: 'bot', b: o.e.own });
    if (o?.t === 'talk' && o.e.role === 'robo') return openPanel({ t: 'robo', f: o.e.f });
    u0();
  };
}

/* ---------- the vendor ---------- */
for (const f of FK) {
  // the bench is solid: it goes where everything else you can walk into is kept
  const m = HQ[f],
    q = ROBOAT.bench,
    s = { x: m.x + q.x, y: m.y + q.y, w: q.w, h: q.h, t: 'low' };
  for (let i = Math.floor(s.x / GC); i <= Math.floor((s.x + s.w) / GC); i++)
    for (let j = Math.floor(s.y / GC); j <= Math.floor((s.y + s.h) / GC); j++) {
      const k = gk(i, j);
      (grid.get(k) || grid.set(k, []).get(k)).push(s);
    }
}
// before posts.js counts who works where, so that a dead one is replaced and a base that changes hands gets a new one
spawnStaff.before(() => {
  for (const f of FK) {
    const m = HQ[f];
    ents.push(
      mkMan(f, m.x + ROBOAT.x, m.y + ROBOAT.y, {
        role: 'robo',
        hp: 400,
        max: 400,
        arm: 30,
        fix: 1,
        ang: 1.57,
        suit: 'linesman',
        hat: 'hardhat'
      })
    );
  }
});

const BOTPIC = {};
function botPic(k) {
  // its portrait, painted once with the same hands that draw it in the street
  if (BOTPIC[k]) return BOTPIC[k];
  const n = 260,
    z = 5.1,
    c = document.createElement('canvas'),
    oX = X,
    oM = M0;
  c.width = c.height = n;
  X = c.getContext('2d');
  const p = iso(0, 0);
  M0 = [z, n / 2 - p[0] * z, n * 0.8 - p[1] * z];
  try {
    upright();
    botArt({ bot: k, x: 0, y: 0, ang: 0.95, aim: 0.55, step: 9, go: 0, kick: 0 }, [1.6, 1.54, 1.46]);
  } finally {
    X = oX;
    M0 = oM;
  }
  patina(c, { ...BOTWEAR(z), rim: 0 });
  return (BOTPIC[k] = c.toDataURL());
}
const botCard = (k, top, foot, b) =>
    `<div class="rbc"><img src="${botPic(k)}" alt="${BOTS[k].name}"><div><b>${b ? botName(b) : BOTS[k].name}</b>${b && botClean(b.nm) ? `<small>${BOTS[k].name}</small>` : ''}${top}${foot}</div></div>`,
  botNums = (k, mine) => {
    const D = BOTS[k];
    return `<small>${mine ? '' : `Health ${D.hp}, `}${mine ? 'Armor' : 'armor'} ${D.arm}. ${BOT.shots} rounds of ${D.dmg} damage, every ${(D.wait + BOT.gap * (BOT.shots - 1)).toFixed(1)} seconds, out to ${Math.round(D.range / 12)}&nbsp;m.</small>`;
  },
  botState = b =>
    `<small>${b.hp <= 0 ? 'Broken' : `Health ${Math.ceil(b.hp)} of ${BOTS[b.k].hp}`}${b.hp <= 0 ? '' : b.off ? ', packed away' : b.order === 'wait' ? ', waiting where you left it' : ', walking with you'}</small>${bar(b.hp, BOTS[b.k].hp)}`;
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.rbs{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin:8px 0 14px}.rbc{display:grid;grid-template-columns:104px 1fr;gap:10px;background:#1b1716;border-radius:5px;padding:8px 10px;align-items:center}.rbc img{width:104px;height:104px;object-fit:contain}.rbc b{font-size:18px}.rbc small{display:block;margin:3px 0 5px;line-height:1.3}.rbc .acts{margin-top:7px}#botin{display:block;box-sizing:border-box;width:100%;max-width:420px;margin:6px 0 12px;padding:11px 12px;font:600 18px/1.2 Barlow,sans-serif;color:#f1e7d6;background:#1b1716;border:1px solid #6b5d50;border-radius:5px}.rbk{display:none}.padon .rbk{display:grid;grid-template-columns:repeat(10,minmax(30px,46px));gap:5px;margin:0 0 12px}.rbk button{padding:9px 0;min-width:0}.rbk [data-v=' '],.rbk [data-v=del]{grid-column:span 5}</style>`
);
// what is on the bench, by heading. Anything else the vendor comes to sell goes in here as another shelf
const ROBOSHELF = [
  [
    'Robots for sale',
    () =>
      Object.keys(BOTS)
        .map(k =>
          botCard(
            k,
            `<small>${BOTS[k].d}</small>${botNums(k)}`,
            `<div class="acts">${btn('botbuy', `Buy, ${money(BOTS[k].price)}`, k, '', G.cash < BOTS[k].price || G.bots.length >= BOT.max, 'go')}</div>${G.bots.length < BOT.max ? short(BOTS[k].price) : ''}`
          )
        )
        .join('')
  ]
];
VIEW.robo = () =>
  `<div class="enh"><h2>The tech vendor</h2>${purse()}</div><p class="say">${ROBOL[view.f] || ''}</p>${
    G.bots.length
      ? `<h3>Your robots, ${G.bots.length} of ${BOT.max}</h3><div class="rbs">${G.bots
          .map((b, i) =>
            botCard(
              b.k,
              botState(b),
              `<div class="acts">${botFix(b) ? btn('botfix', `Repair, ${money(botFix(b))}`, i, '', G.cash < botFix(b), 'go') : ''}${btn('botback', view.sure === i ? `Really sell it for ${money(botBack(b))}?` : `Sell back, ${money(botBack(b))}`, i, '', 0, 'bad')}${btn('botnm', botClean(b.nm) ? 'Rename' : 'Name it', i)}</div>`,
              b
            )
          )
          .join('')}</div>`
      : ''
  }${ROBOSHELF.map(([t, f]) => `<h3>${t}</h3><div class="rbs">${f()}</div>`).join('')}<p><small>${G.bots.length >= BOT.max ? `You can keep ${BOT.max} robots. Sell one back to make room for another. ` : ''}Robots carry their own rounds and never run out. They do not mend by themselves.</small></p>`;
VIEW.bot = () => {
  const b = view.b,
    i = G.bots.indexOf(b);
  if (i < 0) return '<p>It is gone.</p>';
  return `<h2>${botName(b)}</h2><div class="rbs">${botCard(b.k, botState(b), botNums(b.k, 1), b)}</div><h3>Orders</h3><div class="acts">${[
    ['near', 'Follow me'],
    ['wait', 'Wait here']
  ]
    .map(([k, l]) => btn('botgo', l, k, '', 0, !b.off && (b.order || 'near') === k ? 'on' : ''))
    .join(
      ''
    )}${btn('botpack', b.off ? 'Unpack it' : 'Pack it away')}</div><p><small>It holds its fire while you are in the shooting stance, until a fight starts. Repairs are done by the tech vendor on the first floor of the headquarters, the three-floor building at a base.</small></p>`;
};
// naming one: typed on a keyboard or a phone, or picked out letter by letter with a controller
VIEW.botname = () => {
  const b = view.b;
  return `<h2>Name your ${BOTS[b.k].name}</h2><label>Its name<input id="botin" maxlength="${NAMELONG}" value="${esc(view.nm)}" placeholder="${BOTS[b.k].name}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><div class="rbk">${[
    ...'1234567890QWERTYUIOPASDFGHJKL-ZXCVBNM.!?'
  ]
    .map(c => btn('botkey', c, c))
    .join(
      ''
    )}${btn('botkey', 'Space', ' ')}${btn('botkey', 'Delete', 'del')}</div><div class="acts">${btn('botnmok', 'Save name', '', '', 0, 'go')}${btn('botnmno', 'Back')}</div><p><small>Up to ${NAMELONG} characters. Leave it empty to use the model name.</small></p>`;
};
{
  // the field keeps the keyboard when the page is drawn again under it
  const r0 = render;
  render = (...a) => {
    const o = $('#botin'),
      at = o && o === document.activeElement ? [o.selectionStart, o.selectionEnd] : null;
    r0(...a);
    const n = $('#botin');
    if (!n || view?.t !== 'botname' || !(at || view.start)) return;
    view.start = false;
    n.focus();
    at ? n.setSelectionRange(...at) : n.select();
  };
}
$('#pb').addEventListener('input', e => {
  if (e.target.id === 'botin' && view?.t === 'botname') view.nm = e.target.value;
});
$('#pb').addEventListener('keydown', e => {
  if (e.target.id !== 'botin' || e.isComposing) return;
  e.stopPropagation();
  if (e.key !== 'Enter' && e.key !== 'Escape') return;
  e.preventDefault();
  ACT[e.key === 'Enter' ? 'botnmok' : 'botnmno']();
  render();
});
Object.assign(ACT, {
  botnm(i) {
    const b = G.bots[i];
    if (!b) return;
    view = { t: 'botname', b, nm: botClean(b.nm), from: view, start: !padLive };
    view.from.sure = null;
  },
  botkey(c) {
    const s = view.nm;
    if (c === 'del') view.nm = s.slice(0, -1);
    else if (s.length < NAMELONG && !(c === ' ' && (!s || s.endsWith(' '))))
      view.nm = s + (s && !/[\s-]$/.test(s) ? c.toLowerCase() : c);
  },
  botnmok() {
    const b = view.b,
      e = botOf(b);
    b.nm = botClean(view.nm);
    if (e) e.nm = botName(b);
    view = view.from;
    msg = b.nm ? `The tech vendor stencils ${b.nm} on the plate.` : `It goes by ${BOTS[b.k].name} again.`;
  },
  botnmno() {
    view = view.from;
  },
  botbuy(k) {
    const D = BOTS[k];
    if (!D || G.cash < D.price || G.bots.length >= BOT.max) return;
    G.cash -= D.price;
    G.bots.push({ k, hp: D.hp, order: 'near' });
    botSync();
    botSay('robot:start', { bot: k, x: G.x, y: G.y });
    msg = `The ${D.name} stands up, looks at you and falls in behind.`;
  },
  botfix(i) {
    const b = G.bots[i],
      p = b && botFix(b);
    if (!p || G.cash < p) return;
    G.cash -= p;
    b.hp = BOTS[b.k].hp;
    const e = botOf(b);
    if (e) e.hp = b.hp;
    else if (!b.off) b.order = 'near'; // it was in pieces in your pack, not where you last left it
    botSync();
    botSay('robot:repair', { bot: b.k, x: G.x, y: G.y });
    msg = `${botThe(b)} is as good as new.`;
  },
  botback(i) {
    const b = G.bots[i];
    if (!b) return;
    if (view.sure !== +i) {
      view.sure = +i;
      return;
    }
    view.sure = null;
    G.cash += botBack(b);
    G.bots = G.bots.filter(q => q !== b);
    botSync();
    msg = `${botThe(b)} goes back on the bench.`;
  },
  botgo(k) {
    const b = view.b;
    b.off = 0;
    botOrder(b, k === 'wait' ? 'wait' : 'near');
    botSync();
    msg = k === 'wait' ? 'It folds its legs and waits.' : 'It falls in behind you.';
  },
  botpack() {
    const b = view.b;
    b.off = b.off ? 0 : 1;
    b.order = 'near';
    botSync();
    msg = b.off
      ? 'It tucks in its legs and goes in your pack. The Factions page brings it out again.'
      : 'Out it comes.';
  }
});
{
  const f0 = PAGE.folk;
  PAGE.folk = () =>
    (G.bots.length
      ? `<h3>Your robots, ${G.bots.length} of ${BOT.max}</h3>${G.bots.map((b, i) => `<div class="rec"><b>${botName(b)}</b>${botClean(b.nm) ? `<small>${BOTS[b.k].name}</small>` : ''}${botState(b)}${b.hp > 0 ? btn('botsee', 'Orders', i) : ''}</div>`).join('')}`
      : '') + f0();
  ACT.botsee = i => {
    view = { t: 'bot', b: G.bots[i] };
  };
  const t0 = TP.play;
  TP.play = () =>
    t0() +
    `<h3>Robots</h3><p>The tech vendor is on the first floor of the headquarters, the three-floor building at every base, and sells walking robots, and you can keep ${BOT.max}. They follow you, upstairs and through portals too, and fire bursts of ${BOT.shots} at anyone who means you harm. Their rounds pass your friends by. Snags and weather do not hurt them, but bullets, claws and blades do. A broken one is not lost: take it to any tech vendor and pay for the repair. The tech vendor can also put a name on any robot you own.</p>`;
}

/* ---------- the machine ---------- */
const BOTWEAR = z => ({ e: 0.5, n: 0.62, d: Math.max(1, (z * 0.5) | 0), s: z * 0.3, t: 'wall', shade: 0.36, rim: 1 }),
  // where the plating has been knocked about: how far round, how far up, how long, and how it lies
  BOTSCARS = [
    [0.55, 0.2, 0.3, 0.1],
    [-0.9, 0.05, 0.22, -0.12],
    [1.9, 0.35, 0.34, 0.06],
    [2.8, -0.1, 0.26, 0.14],
    [-2.1, 0.25, 0.3, -0.08],
    [-0.35, 0.62, 0.3, 0.1],
    [1.25, -0.2, 0.2, 0.1]
  ],
  botLine = (A, col, w) => {
    X.strokeStyle = col;
    X.lineWidth = w;
    X.beginPath();
    A.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
    X.stroke();
  },
  botPlate = (A, col) => {
    X.fillStyle = col;
    X.beginPath();
    A.forEach((p, i) => (i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])));
    X.closePath();
    X.fill();
  },
  // a round bar or a tapering one, lit along its upper left side
  botBar = (a, b, w0, w1, col, L, k = 1) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = hyp(dx, dy) || 1;
    let u = dy / l,
      v = -dx / l;
    if (u * 0.6 + v * 0.8 > 0) {
      u = -u;
      v = -v;
    }
    const at = (p, w, q) => [p[0] + u * w * q, p[1] + v * w * q],
      strip = (q0, q1, kk) =>
        botPlate([at(a, w0, q0), at(b, w1, q0), at(b, w1, q1), at(a, w0, q1)], tint(col, L, k * kk));
    strip(1, -1, 0.34);
    strip(0.94, -0.45, 0.72);
    strip(0.82, 0.12, 1.05);
    strip(0.68, 0.4, 1.5);
  };
function botArt(e, L) {
  const D = BOTS[e.bot],
    r = D.r,
    fold = e.fold || 0,
    Z = r * 1.22 * (1 - fold * 0.35) + Math.abs(Math.sin(e.step / 5)) * 0.9 * Math.min(1, e.go || 0),
    c = Math.cos(e.ang),
    s = Math.sin(e.ang),
    P = (f, q, z) => iso(e.x + c * f - s * q, e.y + s * f + c * q, z),
    mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
    STEEL = '#4c4f4e',
    fine = LV > 0 || M0[0] > 4, // on Low, the small wear is left off in the street
    LEG = [0, 1, 2, 3].map(i => {
      const a = 0.7854 + i * 1.5708,
        on = Math.min(1, (e.go || 0) * 3),
        q = (((e.step / (r * 3.4) + (i % 2 ? 0.5 : 0)) % 1) + 1) % 1, // opposite corners step together
        air = q > 0.5 ? Math.sin((q - 0.5) * 6.2832) : 0,
        slide = (q < 0.5 ? 1 - q * 4 : -1 + (q - 0.5) * 4) * r * 0.55 * on,
        reach = r * (1.95 - fold * 0.25),
        f = Math.cos(a),
        g = Math.sin(a),
        up = Z + r * (0.42 - fold * 0.1) + air * on * 2;
      return {
        hip: P(f * r * 0.8, g * r * 0.8, Z + r * 0.16),
        low: P(f * r * 0.86, g * r * 0.86, Z - r * 0.3), // where the ram is pinned
        knee: P(f * r * 1.5 + slide * 0.5, g * r * 1.5, up),
        toe: P(f * reach + slide, g * reach, air * on * r * 0.55),
        deep: (c * f - s * g + s * f + c * g) * r
      };
    }),
    leg = q => {
      const { hip, low, knee, toe } = q,
        ram = mix(low, knee, 0.55);
      // the ram underneath: a sleeve and a bright rod
      botBar(low, ram, r * 0.1, r * 0.1, '#2b2d2d', L);
      botBar(ram, mix(low, knee, 0.92), r * 0.045, r * 0.045, '#a3a8a4', L);
      botBar(hip, knee, r * 0.15, r * 0.12, '#343736', L);
      botBar(mix(hip, knee, 0.16), mix(hip, knee, 0.78), r * 0.24, r * 0.19, D.col, L, 0.82); // plate over the thigh
      // the shin: a dark spike, its point ground bright by the pavement
      botBar(knee, toe, r * 0.15, r * 0.02, STEEL, L);
      botBar(mix(knee, toe, 0.8), toe, r * 0.045, r * 0.02, '#a9aca4', L);
      botBar(mix(knee, toe, 0.05), mix(knee, toe, 0.5), r * 0.215, r * 0.13, D.col, L, 0.74);
      botBar(mix(knee, toe, 0.5), mix(knee, toe, 0.545), r * 0.16, r * 0.15, '#242727', L);
      // the knee: a hub with one bolt through it
      for (const [w, col, k, o] of [
        [0.215, '#1a1c1c', 1, 0],
        [0.17, '#585c5a', 0.95, -0.02],
        [0.085, '#202323', 1, 0],
        [0.045, '#a2a6a0', 1, -0.015]
      ]) {
        X.fillStyle = tint(col, L, k);
        X.beginPath();
        X.arc(knee[0] + o * r, knee[1] + o * r, r * w, 0, 7);
        X.fill();
      }
    },
    o = P(0, 0, Z + r * 0.25),
    // a point on the ball: how far round from the front, how far up. The third number is how squarely it faces you
    B = (lon, lat, k = 1) => {
      const a = e.ang + lon,
        h = Math.cos(lat),
        x = Math.cos(a) * h,
        y = Math.sin(a) * h,
        z = Math.sin(lat),
        d = (x + y) * 0.7071;
      return [o[0] + (x - y) * 0.7071 * r * k, o[1] + (d * 0.5 - z * 0.866) * r * k, d * 0.866 + z * 0.5];
    },
    arc = (l0, t0, l1, t1, col, w, k = 1) => {
      let on = 0;
      const n = Math.max(2, Math.ceil(hyp(l1 - l0, t1 - t0) / 0.22));
      X.strokeStyle = col;
      X.lineWidth = w;
      X.beginPath();
      for (let i = 0; i <= n; i++) {
        const p = B(l0 + ((l1 - l0) * i) / n, t0 + ((t1 - t0) * i) / n, k);
        if (p[2] < 0.02) on = 0;
        else if (on) X.lineTo(p[0], p[1]);
        else {
          X.moveTo(p[0], p[1]);
          on = 1;
        }
      }
      X.stroke();
    },
    // a cut in the plate: the dark of it, and the lower lip catching light
    seam = (l0, t0, l1, t1, w = 0.055) => {
      arc(l0, t0 - 0.045, l1, t1 - 0.045, tint(D.col, L, 1.35), r * w * 0.55);
      arc(l0, t0, l1, t1, tint('#0c0e0e', L), r * w);
    },
    patch = (l0, t0, l1, t1, col) => {
      const A = [];
      for (const [a, b, u, v] of [
        [l0, t0, l1, t0],
        [l1, t0, l1, t1],
        [l1, t1, l0, t1],
        [l0, t1, l0, t0]
      ])
        for (let i = 0; i < 4; i++) A.push(B(a + ((u - a) * i) / 4, b + ((v - b) * i) / 4));
      if (A.every(p => p[2] > 0)) botPlate(A, col);
    };
  X.lineJoin = 'round';
  X.lineCap = 'butt';
  for (const q of LEG) if (q.deep < 0) leg(q);
  // the ball: dull plate, lit from the upper left, with a little of the sky along its lower right
  const g = X.createRadialGradient(
    o[0] - r * 0.42,
    o[1] - r * 0.52,
    r * 0.05,
    o[0] - r * 0.1,
    o[1] - r * 0.12,
    r * 1.12
  );
  g.addColorStop(0, tint(D.col, L, 1.5));
  g.addColorStop(0.22, tint(D.col, L, 1.12));
  g.addColorStop(0.55, tint(D.col, L, 0.72));
  g.addColorStop(0.86, tint(D.col, L, 0.3));
  g.addColorStop(1, tint('#39424a', L, 0.62));
  X.save();
  X.beginPath();
  X.arc(o[0], o[1], r, 0, 7);
  X.fillStyle = g;
  X.fill();
  X.clip();
  X.globalAlpha = 0.3; // no two plates took the paint alike
  for (let i = 0; fine && i < 6; i++) {
    const a = i * 1.0472;
    patch(a, 0.02, a + 1.0472, 0.72, tint(['#15181a', '#8c8a80', '#2c2823', '#6f7472', '#101214', '#80776a'][i], L));
  }
  X.globalAlpha = 0.55;
  for (let i = 0; fine && i < 12; i++) patch(i * 0.5236, -0.3, (i + 1) * 0.5236, -0.05, tint('#1b1e1e', L)); // the belt the legs hang from
  X.globalAlpha = 1;
  for (const t of [0, -0.34]) for (let i = 0; i < 4; i++) seam(i * 1.5708, t, (i + 1) * 1.5708, t, 0.07);
  for (let i = 0; i < 4; i++) seam(i * 1.5708, 0.74, (i + 1) * 1.5708, 0.74);
  for (let i = 0; i < 6; i++) seam(i * 1.0472, 0.02, i * 1.0472, 0.74);
  for (let i = 0; i < 4; i++) seam(0.7854 + i * 1.5708, -0.36, 0.7854 + i * 1.5708, -1.2);
  for (const a of [-1, 1]) for (let i = 0; i < 4; i++) seam(a * 2.35 + i * 0.13, 0.22, a * 2.35 + i * 0.13, 0.5, 0.06); // vents
  // a worn flash of paint, and its mark stencilled beside it: one bar, two or three
  X.globalAlpha = 0.62;
  for (const a of [-1, 1]) {
    patch(a * 1.13, 0.56, a * 1.98, 0.68, tint(D.band, L, 0.8));
    for (let i = 0; i < D.guns; i++) {
      const l = a * 1.55 + (i - (D.guns - 1) / 2) * 0.17;
      arc(l, 0.17, l, 0.46, tint('#c9c5b4', L, 0.85), r * 0.085);
    }
  }
  X.globalAlpha = 1;
  for (let i = 0; fine && i < 18; i++) {
    const p = B(i * 0.349 + 0.17, i % 3 ? -0.17 : 0.09);
    if (p[2] < 0.15) continue;
    X.fillStyle = tint('#0d0f0f', L);
    X.fillRect(p[0] - r * 0.035, p[1] - r * 0.02, r * 0.09, r * 0.09);
    X.fillStyle = tint('#9a9d96', L, 0.85);
    X.fillRect(p[0] - r * 0.035, p[1] - r * 0.035, r * 0.055, r * 0.055);
  }
  // rust run down from the seams, soot toward the top, and paint gone to bare metal
  X.globalAlpha = 0.4;
  for (const [a, l] of [
    [0.9, 0.3],
    [-1.3, 0.24],
    [2.2, 0.34],
    [-2.6, 0.26],
    [3.4, 0.2]
  ])
    if (fine) arc(a, 0, a + 0.03, -l, tint('#6b3a20', L), r * 0.1);
  X.globalAlpha = 0.7;
  for (const [a, t, l, v] of BOTSCARS) {
    if (!fine) break;
    arc(a, t, a + l, t + v, tint('#16181a', L), r * 0.07);
    arc(a, t - 0.03, a + l * 0.85, t + v - 0.03, tint('#b4b3aa', L, 0.9), r * 0.035);
  }
  X.globalAlpha = 1;
  const k = X.createLinearGradient(o[0], o[1] + r * 0.1, o[0] + r * 0.2, o[1] + r);
  k.addColorStop(0, '#0000');
  k.addColorStop(1, '#000b');
  X.fillStyle = k;
  X.fillRect(o[0] - r, o[1] - r, r * 2, r * 2);
  X.restore();
  // the sight: a slot cut in the front plate, one lens in it, and two small ones that do not glow
  const y = B(0, 0.2, 0.99);
  if (y[2] > 0.12) {
    X.lineCap = 'round';
    arc(-0.52, 0.2, 0.52, 0.2, tint('#747874', L, 0.9), r * 0.42);
    arc(-0.5, 0.2, 0.5, 0.2, tint('#08090a', L), r * 0.33);
    X.lineCap = 'butt';
    for (const a of [-0.42, 0.42]) {
      const p = B(a, 0.2);
      if (p[2] < 0.1) continue;
      X.fillStyle = tint('#3d4547', L);
      X.beginPath();
      X.arc(p[0], p[1], r * 0.075, 0, 7);
      X.fill();
    }
    const col = e.tgt ? '#e2452a' : D.eye,
      w = clamp(y[2] * 1.15, 0.35, 1);
    for (const [q, f] of [
      [0.15, tint('#2d3234', L)],
      [0.1, col]
    ]) {
      X.fillStyle = f;
      X.beginPath();
      X.ellipse(y[0], y[1], r * q * w, r * q, 0, 0, 7);
      X.fill();
    }
    X.fillStyle = '#fff9';
    X.fillRect(y[0] - r * 0.05 * w, y[1] - r * 0.06, r * 0.045, r * 0.045);
    if (!LITO) shineAt(y[0], y[1], r * 0.42, col, 0.32);
  }
  for (const q of LEG) if (q.deep >= 0) leg(q);
  botGun(e, L, D, Z + r * 0.95);
}
function botGun(e, L, D, z) {
  // a cradle on a short post, turning on its own
  const r = D.r,
    k = r / 11,
    c = Math.cos(e.aim),
    s = Math.sin(e.aim),
    back = (e.kick || 0) * 2.2,
    slip = back * 0.4,
    P = (f, q, u) => iso(e.x + c * f - s * q, e.y + s * f + c * q, z + u),
    // a block of it: sides facing you, then the lid, with worn edges in place of an outline
    block = (f0, f1, q0, q1, u0, u1, col, top = 0) => {
      const m = (q0 + q1) / 2,
        t = q => m + (q - m) * (1 - top),
        F = f => f - (f - (f0 + f1) / 2) * top,
        S = [
          [c, s, [f1, q0], [f1, q1]],
          [-c, -s, [f0, q1], [f0, q0]],
          [-s, c, [f1, q1], [f0, q1]],
          [s, -c, [f0, q0], [f1, q0]]
        ],
        up = ([f, q]) => P((F(f) - slip) * k, t(q) * k, u1 * k);
      for (const [nx, ny, a, b] of S) {
        if (nx + ny <= 0.01) continue;
        botPlate(
          [up(a), up(b), P((b[0] - slip) * k, b[1] * k, u0 * k), P((a[0] - slip) * k, a[1] * k, u0 * k)],
          tint(col, L, 0.34 + 0.42 * clamp(ny, 0, 1))
        );
      }
      const T = [up([f0, q0]), up([f1, q0]), up([f1, q1]), up([f0, q1])];
      botPlate(T, tint(col, L, 1.05));
      botLine([...T, T[0]], tint(col, L, 1.6), 0.28 * k);
    };
  // the ring it turns on, and the post
  const n = iso(e.x, e.y, z - 0.6 * k);
  for (const [w, u, col, q] of [
    [5.6, 0, '#0f1111', 1],
    [5, -0.7, '#4a4d4b', 0.9],
    [3.4, -1.1, '#1b1d1d', 1]
  ]) {
    X.fillStyle = tint(col, L, q);
    X.beginPath();
    X.ellipse(n[0], n[1] + u * k, w * k, w * 0.5 * k, 0, 0, 7);
    X.fill();
  }
  botBar(iso(e.x, e.y, z - 0.4 * k), iso(e.x, e.y, z + 3 * k), 2.1 * k, 2.1 * k, '#3b3e3d', L);
  const w = 1.9 + D.guns * 0.8,
    barrels = () => {
      const A = { 1: [0], 2: [-1.6, 1.6], 3: [-2.5, 0, 2.5] }[D.guns].map((q, i) => [q * k, i]);
      A.sort((p, q) => (c - s) * (p[0] - q[0]));
      for (const [q, i] of A) {
        const d = i === (e.roll || 0) ? back : back * 0.3,
          at = f => P(f * k - d, q, 5 * k),
          end = 14 + D.guns;
        botBar(at(3), at(end), 0.78 * k, 0.72 * k, '#3a3d3d', L);
        botBar(at(4), at(9.4), 1.3 * k, 1.3 * k, '#2c2f2f', L, 1.1); // the jacket, drilled to let the heat out
        for (let j = 0; j < 4; j++) {
          const a = at(5 + j * 1.15);
          X.fillStyle = tint('#060707', L);
          X.fillRect(a[0] - 0.3 * k, a[1] - 0.45 * k, 0.6 * k, 0.75 * k);
        }
        botBar(at(end - 2.3), at(end), 1.2 * k, 1.2 * k, '#232626', L);
        botLine([at(end - 1.5), at(end - 1)], tint('#050606', L), 1.5 * k);
      }
    },
    // rounds in a can on one side, and a sight on the other
    can = () => block(-4.6, 0.6, w, w + 2.9, 1.6, 6, D.col, 0.04),
    sight = () => {
      block(-1.5, 2.6, -w - 1.5, -w, 4, 6.2, '#2a2d2d', 0.1);
      if (c + s > 0.1) {
        const p = P((2.6 - slip) * k, (-w - 0.75) * k, 5.1 * k);
        X.fillStyle = tint('#5d7476', L);
        X.beginPath();
        X.arc(p[0], p[1], 0.55 * k, 0, 7);
        X.fill();
      }
    },
    tail = () => D.guns > 1 && block(-7.6, -6, -w * 0.7, w * 0.7, 2.8, 5.6, '#292c2c'),
    near = c - s > 0; // which side is nearer you
  if (c + s < 0) barrels();
  near ? sight() : can();
  if (c + s >= 0) tail();
  block(-6, 4.5, -w, w, 2.2, 6.4, '#414544', 0.12);
  block(-4.2, 1.6, -w * 0.62, w * 0.62, 6.4, 7.5, D.col, 0.12); // the feed cover
  if (c + s < 0) tail();
  near ? can() : sight();
  if (c + s >= 0) barrels();
  if (D.guns > 2) {
    // the best of them keeps its ear up
    const a = P((-5 - slip) * k, -w * 0.5 * k, 6.4 * k),
      b = P((-6.2 - slip) * k, -w * 0.5 * k, 15 * k);
    botLine([a, b], tint('#151717', L), 0.75 * k);
    botLine([a, [a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3]], tint('#3a3e3c', L), 1.1 * k);
  }
}
function botShade(e) {
  const p = iso(e.x, e.y),
    r = BOTS[e.bot].r;
  X.fillStyle = '#0006';
  X.beginPath();
  X.ellipse(p[0], p[1], r * 1.9, r * 0.95, 0, 0, 7);
  X.fill();
}
function botDraw(e, L) {
  e.fold = clamp((e.fold || 0) + (e.own?.order === 'wait' && !(e.go > 0) && !e.tgt ? 0.06 : -0.1), 0, 1);
  botShade(e);
  const dim = L.map(v => v * 0.88); // it takes the light worse than the people do
  worn(e.x, e.y, 84, () => botArt(e, dim), e, BOTWEAR);
  if (e.hp < e.max * 0.35 && rnd() < 0.05) fx.push({ t: 'sm', x: e.x + R(-4, 4), y: e.y + R(-4, 4), z: 22, l: 0.7 });
}
drawExtras.after((Q, vis) => {
  if (G.in) return;
  for (const f of FK) {
    const m = HQ[f],
      q = ROBOAT.bench,
      x = m.x + q.x,
      y = m.y + q.y;
    if (!vis(x, y) || (m !== CUT && (m.fa ?? 1) > 0.9)) continue; // the roof is on
    Q.push([
      x + y + 33,
      7,
      () =>
        still('robob' + f, x + 23, y + 10, 50, 62, 30, () => {
          const L = lit(x + 23, y + 30);
          for (const [i, j] of [
            [1, 1],
            [q.w - 4, 1],
            [1, q.h - 4],
            [q.w - 4, q.h - 4]
          ])
            prism(x + i, y + j, 3, 3, 0, 17, '#3c3129', L);
          prism(x, y, q.w, q.h, 17, 20, '#6b5744', L);
          prism(x + 3, y + 4, 7, 8, 20, 25, '#7a3b30', L); // a box of parts
          prism(x + 5, y + 14, 3, 3, 20, 27, '#8b8f8a', L);
          X.save();
          const up = iso(0, 0, 20),
            no = iso(0, 0, 0);
          X.translate(up[0] - no[0], up[1] - no[1]);
          botArt({ bot: 'mk1', x: x + 31, y: y + 10, ang: 0.9, aim: 0.5, step: 0, go: 0, kick: 0, fold: 1 }, L);
          X.restore();
        }),
      { x, y, w: q.w, h: q.h, z: 44, ib: m }
    ]);
  }
});
