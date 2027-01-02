// Slack Water: drift crystals and magic. A drift breaker turns drift into dark orange crystals, crystals charge the Psychic
// Relay on your belt, and while it is there it casts for you. Your hands stay free: it all comes out of the relay.
const MAGIC = {
  yield: [6, 14, 30, 64], // crystals from a piece of drift, by how many times it has been tempered
  per: 10, // magic from one crystal, out of 100
  first: 50, // magic in you the first time you put a relay on
  feed: 1.5, // seconds the relay takes to drink crystals when you call on it empty
  hold: 0.38, // how long the D-pad is held before it means magic
  price: 2400
};
const PULSE = {
  cost: 10, // magic
  charge: 0.9, // seconds between asking for it and it leaving
  rest: 0.25, // and after that, before you can ask again
  speed: 135, // slower than you run
  life: 3.1,
  r: 24, // how wide it is
  dmg: 70,
  ap: 0.6, // how much armor it ignores
  stun: 1.1
};
// what there is to cast. A new ability needs a line here and a place in MTREES
const SPELLS = {
  pulse: {
    name: 'Pulse',
    d: `A slow orange pulse of current that rolls straight ahead. It goes through everything it touches, hurts each of them once and leaves them reeling. Walls stop it. Costs ${PULSE.cost} magic and takes ${PULSE.charge} seconds to charge.`,
    cost: PULSE.cost,
    charge: PULSE.charge,
    go: () => castPulse()
  }
};
const MTREES = [
  ['pulse', null, null, null],
  [null, null, null, null],
  [null, null, null, null],
  [null, null, null, null],
  [null, null, null, null]
];
const DPAD = { left: 'Left', down: 'Down', right: 'Right' };

/* ---------- crystals ---------- */
const crystals = () => G?.cry || 0,
  cryOf = i => MAGIC.yield[i.q || 0],
  cryWord = n => `${n} drift crystal${n === 1 ? '' : 's'}`,
  cryIcon = (c = 'cryi') =>
    `<svg class="${c}" viewBox="0 0 16 18" aria-hidden="true"><path d="M8 .6l5 5.200-1.700 9L8 17.400 4.700 14.800 3 5.800z" fill="#b3450c" stroke="#2a0f04" stroke-width="1"/><path d="M8 .6L3 5.800l3.600 1.400z" fill="#f0833a"/><path d="M8 .6l5 5.200-6.400 1.400z" fill="#d9611c"/><path d="M6.600 7.200L8 17.400l3.300-2.600 1.700-9z" fill="#7d2c07"/><path d="M6.600 7.200L4.700 14.800 8 17.400z" fill="#c4500f"/></svg>`,
  said = (name, more) => eventBus.emit('audio:event', { name, distance: 0, position: { x: G.x, y: G.y }, ...more }),
  saidAt = (name, q, more) =>
    eventBus.emit('audio:event', { name, distance: hyp(q.x - G.x, q.y - G.y), position: { x: q.x, y: q.y }, ...more });
let CRYQ = { id: 0, at: 0 }; // the piece you were asked about, and when
const cryAsked = i => CRYQ.id === i.id && performance.now() - CRYQ.at < 8000,
  meltBtn = (i, v) =>
    count('fork')
      ? btn('melt', cryAsked(i) ? `Yes, break it into ${cryWord(cryOf(i))}` : `Break down: ${cryWord(cryOf(i))}`, v)
      : '<small>A drift breaker in your pack would turn it into crystals.</small>';
{
  const m0 = ACT.melt;
  ACT.melt = v => {
    const i = find(v);
    if (!i?.drift || G.belt.includes(i)) return;
    if (!count('fork')) {
      msg = 'That takes a drift breaker.';
      return;
    }
    if (!cryAsked(i)) {
      CRYQ = { id: i.id, at: performance.now() };
      msg = `${nameOf(i)} would be gone for good, for ${cryWord(cryOf(i))}. Press it once more if you mean it.`;
      return;
    }
    CRYQ.id = 0;
    BROKEN.push(i);
    m0(v);
    stats();
    said('loot:drift_break', { item_id: i.k, quality: i.q || 0, crystals: cryOf(i) });
  };
  const c0 = combo;
  combo = (a, b) => (a?.drift && !G?.belt.includes(a) && b?.k === 'fork' ? ['melt', a.id, '', 'Break down'] : c0(a, b));
}

/* ---------- the two things themselves ---------- */
ITEMS.relay = {
  name: 'Psychic Relay',
  kg: 0.1,
  val: MAGIC.price,
  t: 'gear',
  d: 'A shard of black glass with something awake in it. Worn on the belt, it does magic for you while your hands do something else. It runs on drift crystals.'
};
MATK.relay = 'metal';
DOES.relay = ITEMS.relay.d;
ART.relay = () =>
  // a thin slanted wafer: cut corners, a lit seam, a window with a trace in it. No plug on it anywhere
  pa('M15 3.500L31 2l4 4-5.500 29-4 3.500L9 37l-3.500-4.500 2-10 2.800-1.600z', '#05070a') +
  pa('M15.800 5L30.300 3.600l3 3L28 34l-3 2.600-15-1.300L7.300 32l1.800-8.800 2.800-1.600z', '#1a2028') +
  pa('M15.800 5L30.300 3.600l3 3-.5 2.600L14.700 11z', '#39434f') +
  pa('M15 12.500l14.800-1.600-2.300 12-14.800 1z', '#0a0d12') +
  ln('M15.700 20.500l3-.2 1.800-5 1.800 6.800 1.500-3.800 3.400-.3', '#ff8a34', 1.3) +
  ln('M12 27.200l14.600-1M11.500 30.200l9-.6', '#4d5966', 1.1) +
  ci(25.3, 30.3, 1.7, '#ff8a34') +
  ln('M30.600 11.500L26.400 33', '#e2600f', 1.5) +
  ln('M30.600 11.500L26.400 33', '#ffd0a0', 0.5) +
  ln('M16.600 6.300l12.800-1.200', '#ffffff55', 0.9) +
  pa('M9.300 24.600l2-1.200-1.300 7-2-.2z', '#c98a3c');
ART.fork = () =>
  pa('M12 40h16l3 6-2 28q-1 4-5 4h-8q-4 0-5-4L9 46z', '#05070a') +
  pa('M13 41.500h14l2.500 5L27.700 73q-.7 3-4 3h-7.400q-3.300 0-4-3L10.500 46.500z', '#232a30') +
  pa('M13 41.500h14l2.500 5-.3 4H10.800l-.3-4z', '#414c55') +
  pa('M8 5l5-3 1 30 3 8h-7L6 31z', '#5c6770') +
  pa('M32 5l-5-3-1 30-3 8h7l4-9z', '#39424a') +
  ln('M13 4l.8 28', '#ff8a34', 1.1) +
  ln('M27 4l-.8 28', '#ff8a34', 1.1) +
  pa('M20 7l5 6-1.800 13L20 30l-3.200-4L15 13z', '#8f3408') +
  pa('M20 7l-5 6 3.600 2z', '#f0833a') +
  pa('M20 7l5 6-6.400 2z', '#d9611c') +
  pa('M18.600 15L16.800 26l3.200 4z', '#c4500f') +
  pa('M14.500 54h11v8h-11z', '#0a0d12') +
  ln('M16 58.500h2l1.500-2.500 1.700 4 1.200-1.500H24', '#ff8a34', 1.1) +
  ln('M14 66h12M14 69h12', '#4d5966', 1.3) +
  ln('M9.500 7l1 23', '#ffffff44', 1);
{
  // the old baked picture of a tuning fork is still in prints.js
  const a0 = art;
  art = (i, cls = 'art') => {
    if (i.k !== 'fork' || i.gun || i.drift || i.part) return a0(i, cls);
    return `<svg class="${cls}" viewBox="0 0 40 80" aria-hidden="true">${ART.fork()}</svg>`;
  };
  const e0 = ACT.equip;
  ACT.equip = (v, s) => {
    const i = find(v);
    if (i?.k !== 'relay' || i.gun) return e0(v, s);
    if (i === G.relay) return;
    if (!take('relay', 1, G.inv.includes(i) ? G.inv : G.stash)) return;
    if (G.relay) give('relay');
    G.relay = { k: 'relay', id: uid++, n: 1 };
    G.magic ??= MAGIC.first;
    sel = G.relay.id;
    msg = 'The Psychic Relay is on your belt. See the Magic page for what it can do.';
    foley('metal', 0.5);
  };
  const o0 = ACT.off;
  ACT.off = v => {
    if (!G.relay || find(v) !== G.relay) return o0(v);
    G.relay = MCAST = null;
    give('relay');
    sel = 'relay';
  };
  const k0 = kitJobs;
  kitJobs = i => {
    if (i.k === 'fork') {
      const L = G.inv.filter(d => d.drift);
      return (
        L.slice(0, 8)
          .map(d => btn('melt', `${cryAsked(d) ? 'Yes, break' : 'Break'} ${nameOf(d)}: ${cryWord(cryOf(d))}`, d.id))
          .join('') || '<small>You have no drift in your pack to break down.</small>'
      );
    }
    if (i.k !== 'relay') return k0(i);
    return i === G.relay
      ? btn('off', 'Take off belt', i.id) + feedBtn() + btn('tab', 'Magic page', 'magic')
      : btn('equip', 'Put on belt', 'relay');
  };
  const b0 = brief;
  brief = i =>
    i.k === 'relay' ? (i === G.relay ? `Magic ${Math.round(G.magic)} of 100` : 'Goes on your belt') : b0(i);
  const p0 = PAGE.pack;
  PAGE.pack = () => {
    let h = p0().replace('<div class="mini"><small>Belt', '<div class="mini bt"><small>Belt');
    // at the end of the belt row, after the disassembly tool if the game has one
    const at = h.indexOf('<small>Quick slots'),
      end = h.lastIndexOf('</div></div>', at);
    if (at > 0 && end > 0) h = h.slice(0, end) + slot('relay', 'Relay', G.relay, 'sq relay') + h.slice(end);
    return h.replace(
      /(<div class="doll"[\s\S]*?)<small>\$/,
      (_, a) => `${a}<small class="cryn" aria-label="Drift crystals">${cryIcon()}${crystals()}</small><small>$`
    );
  };
  stats.after(() => {
    if (G.relay) S.kg += ITEMS.relay.kg;
  });
  // every trader has one relay each day
  const s0 = stockOf;
  stockOf = f => {
    const L = s0(f);
    if (L === G.stock[f] && (G.rlday ??= {})[f] !== G.stockDay[f]) {
      G.rlday[f] = G.stockDay[f];
      L.push({ k: 'relay', n: 1, lot: 1 });
    }
    return L;
  };
}

/* ---------- charging it ---------- */
const feedN = () => Math.min(crystals(), Math.ceil((100 - (G.magic || 0)) / MAGIC.per)),
  feedBtn = () => {
    const n = feedN();
    return (
      btn(
        'feed',
        n ? `Charge with ${cryWord(n)}` : (G.magic || 0) >= 100 ? 'Fully charged' : 'Charge: no drift crystals',
        '',
        '',
        !n
      ) + vesBtn()
    );
  };
ACT.feed = () => {
  const n = G.relay ? feedN() : 0;
  if (!n) return;
  G.cry -= n;
  G.magic = Math.min(100, (G.magic || 0) + n * MAGIC.per);
  msg = `Magic ${Math.round(G.magic)} of 100. ${cryWord(crystals())} left.`;
  said('magic:recharge', { crystals: n, magic: G.magic });
};

/* ---------- the page ---------- */
{
  // right after the page about your body
  const all = Object.entries(TABS);
  for (const [k] of all) delete TABS[k];
  for (const [k, n] of all) {
    TABS[k] = n;
    if (k === 'body') TABS.magic = 'Magic';
  }
}
const padOf = k => Object.keys(DPAD).find(d => G.mpad?.[d] === k);
let magSel = 'pulse';
ACT.magsel = v => {
  magSel = v;
};
ACT.magpad = (k, d) => {
  const was = padOf(k);
  G.mpad ??= {};
  if (was) delete G.mpad[was];
  if (was !== d) G.mpad[d] = k;
};
PAGE.magic = () => {
  const m = Math.round(G.magic || 0),
    s = SPELLS[magSel];
  return `<div class="mgh"><div><h2>Magic</h2>${
    G.relay
      ? `<div class="mgb"><i style="width:${m}%"></i><b>${m} / 100</b></div>`
      : '<p class="bad">You need a Psychic Relay on your belt. Every trader has one.</p>'
  }</div><div class="mgc">${cryIcon('cryi big')}<b>${crystals()}</b><small>drift crystals</small></div>${G.relay ? `<div class="acts">${feedBtn()}</div>` : ''}</div>
  <p><small>One crystal is ${MAGIC.per} magic. Crystals come from drift: keep a drift breaker in your pack and choose a piece.</small></p>
  <div class="mgw"><div class="mgt">${MTREES.map(
    (t, n) =>
      `<section class="${t.some(Boolean) ? 'has' : ''}"><small>Tree ${n + 1}${t.some(Boolean) ? '' : ', still dark'}</small><div>${t
        .map(k =>
          k
            ? `<button data-a="magsel" data-v="${k}" class="mgn ${magSel === k ? 'on' : ''} ${G.relay ? '' : 'dim'}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="8" fill="#e2600f"/><circle cx="19" cy="18" r="4" fill="#ffd9a8"/><path d="M12 15L5 11l3-5M28 25l7 3-2 6M26 13l5-7 4 2M14 27l-4 7-6-1" fill="none" stroke="#ff8a34" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg><b>${SPELLS[k].name}</b></button>`
            : '<span class="mgn no" aria-hidden="true"></span>'
        )
        .join('<i></i>')}</div></section>`
  ).join('')}</div>${
    s
      ? `<div class="mgd"><h3>${s.name}</h3><p>${s.d}</p><p><small>Keyboard: <b>${kn('magic')}</b>. Phone: the small round button by your knife. Controller: hold a D-pad direction. Pick which:</small></p><div class="acts">${Object.keys(
          DPAD
        )
          .map(d => btn('magpad', DPAD[d], magSel, d, 0, padOf(magSel) === d ? 'on' : ''))
          .join('')}</div></div>`
      : ''
  }</div>`;
};

/* ---------- casting ---------- */
let MCAST = null, // what the relay is doing: { k, t, T }, where k is an ability or 'feed'
  castCd = 0,
  PULSES = [];
function castMagic(k = 'pulse') {
  if (!running || !G || G.dead || !G.relay || MCAST || castCd > 0) return;
  const s = SPELLS[k];
  if (!s) return;
  if ((G.magic || 0) < s.cost) {
    castCd = 0.4;
    if (!crystals() && !count('vesper')) {
      said('magic:denied', { reason: 'no_crystals' });
      return note('The relay is empty, and you have no drift crystals.');
    }
    MCAST = { k: 'feed', t: 0, T: MAGIC.feed };
    return note('The relay is drinking your crystals.', 2);
  }
  MCAST = { k, t: 0, T: s.charge };
  said('magic:charge_start', { ability_id: k, duration_s: s.charge });
}
function addPulse(x, y, a, show) {
  PULSES.push({ x, y, a, l: PULSE.life, hit: new Set(), arcs: [], ph: R(0, 6), say: 0, show, h: hill(x, y) });
  saidAt('magic:pulse', { x, y }, { ability_id: 'pulse' });
}
function castPulse() {
  const x = G.x + Math.cos(G.ang) * 8,
    y = G.y + Math.sin(G.ang) * 8;
  addPulse(x, y, G.ang);
  shake = Math.min(8, shake + 3);
  buzz(28);
  if (netOn()) (NET.F ??= []).push([-1, x | 0, y | 0, Math.round(G.ang * 100), 'pulse']);
}
function pulseEnd(q) {
  q.l = 0;
  for (let i = 0; i < 12 + LV * 4; i++)
    fx.push({ t: 'em', x: q.x, y: q.y, z: R(8, 44), vx: R(-130, 130), vy: R(-130, 130), l: R(0.15, 0.5) });
  ring(q.x, q.y, 46, '#ff8a34');
  saidAt('magic:pulse_end', q);
}
function pulseHit(q, e) {
  q.hit.add(e);
  q.arcs.push({ e, l: 0.3 });
  for (let i = 0; i < 8; i++)
    fx.push({ t: 'em', x: e.x, y: e.y, z: R(12, 48), vx: R(-110, 110), vy: R(-110, 110), l: R(0.15, 0.45) });
  if (q.show) return; // a friend's game decides what this one does
  saidAt('magic:pulse_hit', e, { ability_id: 'pulse', target_type: e.man ? 'person' : e.k });
  hitv = [Math.cos(q.a) * 300, Math.sin(q.a) * 300];
  hurt(e, PULSE.dmg, P0, PULSE.ap);
  hitv = null;
  if (e.hp <= 0 || e.fix) return;
  const t = PULSE.stun * (planted(e) || ['mule', 'stoker'].includes(e.k) ? 0.4 : 1);
  e.stag = Math.max(e.stag || 0, t);
  e.cd = Math.max(e.cd || 0, t);
  e.bite = Math.max(e.bite || 0, t);
  if (!planted(e)) e.wind = e.leap = 0;
}
function pulseTick(dt) {
  for (const q of PULSES) {
    q.l -= dt;
    const n = Math.max(1, Math.ceil((PULSE.speed * dt) / 5));
    for (let i = 0; i < n && q.l > 0; i++) {
      const x = q.x + (Math.cos(q.a) * PULSE.speed * dt) / n,
        y = q.y + (Math.sin(q.a) * PULSE.speed * dt) / n,
        h = hill(x, y);
      // it rolls over the ground, so a slope carries it. Only something solid puts it out
      if (stopsAt(x, y, Math.max(h, q.h) + 26) || Math.abs(h - q.h) > 30) {
        pulseEnd(q);
        break;
      }
      [q.x, q.y, q.h] = [x, y, h];
    }
    for (const a of q.arcs) a.l -= dt;
    q.arcs = q.arcs.filter(a => a.l > 0);
    if (q.l <= 0) continue;
    if ((q.say -= dt) <= 0) {
      q.say = 0.32;
      saidAt('magic:pulse_crackle', q);
    }
    if (rnd() < dt * 22)
      fx.push({
        t: 'em',
        x: q.x + R(-14, 14),
        y: q.y + R(-14, 14),
        z: R(4, 42),
        vx: R(-40, 40),
        vy: R(-40, 40),
        l: R(0.2, 0.5)
      });
    for (const e of ents)
      if (
        e.hp > 0 &&
        !q.hit.has(e) &&
        e.co === undefined &&
        !e.crew &&
        hyp(e.x - q.x, e.y - q.y) < e.r + PULSE.r &&
        los(q.x, q.y, e.x, e.y)
      )
        pulseHit(q, e);
    if (q.l < 0.05) pulseEnd(q);
  }
  PULSES = PULSES.filter(q => q.l > 0);
}
{
  stepWorld.after(dt => {
    if (!running) return;
    castCd = Math.max(0, castCd - dt);
    if (G.dead || !G.relay) MCAST = null;
    if (MCAST) {
      MCAST.t += dt;
      if (rnd() < dt * 30 * (MCAST.t / MCAST.T)) {
        const a = R(0, 6.283);
        fx.push({
          t: 'em',
          x: G.x + Math.cos(a) * 16,
          y: G.y + Math.sin(a) * 16,
          z: R(10, 34),
          vx: -Math.cos(a) * 50,
          vy: -Math.sin(a) * 50,
          l: 0.28
        });
      }
      if (MCAST.t >= MCAST.T) {
        const k = MCAST.k;
        MCAST = null;
        if (k === 'feed') {
          ACT.feed();
          note(msg, 2.5);
          msg = '';
        } else {
          G.magic = Math.max(0, G.magic - SPELLS[k].cost);
          castCd = PULSE.rest;
          SPELLS[k].go();
        }
      }
    }
    if (PULSES.length) pulseTick(dt);
  });
  startWorld.after(() => {
    PULSES = [];
    MCAST = null;
    castCd = 0;
    G.cry = Math.max(0, Math.floor(G.cry || 0));
    G.relay ??= null;
    G.mpad ??= { left: 'pulse' };
    if (G.magic !== undefined) G.magic = clamp(+G.magic || 0, 0, 100);
  });
  // what a friend casts is only for show here
  const g0 = ghostFire;
  ghostFire = (o, m) => {
    if (m[4] !== 'pulse') return g0(o, m);
    if (hyp(m[1] - G.x, m[2] - G.y) < 1500) addPulse(m[1], m[2], m[3] / 100, 1);
  };
}

/* ---------- how it looks ---------- */
function pulseArt(q) {
  const p = iso(q.x, q.y),
    c = [p[0], p[1] - 24],
    k = Math.min(1, q.l * 4, (PULSE.life - q.l) * 7 + 0.35),
    w = 1 + 0.1 * Math.sin(tick * 23 + q.ph),
    N = 5 + LV * 2;
  X.save();
  X.lineCap = X.lineJoin = 'round';
  shineAt(p[0], p[1], 46 * k, '#e2600f', 0.5);
  shineAt(c[0], c[1], 44 * k * w, '#ff7a1e', 0.95);
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = k;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.283 + tick * 5 + R(-0.4, 0.4),
      e =
        i % 3
          ? iso(q.x + Math.cos(a) * 25, q.y + Math.sin(a) * 25, R(6, 46))
          : iso(q.x + Math.cos(a) * 29, q.y + Math.sin(a) * 29, 0);
    bolt_(c, e, 3.2, '#d2500a', 5);
    bolt_(c, e, 1.1, '#ffd9a8', 5);
  }
  for (const a of q.arcs) {
    const e = iso(a.e.x, a.e.y, 28);
    bolt_(c, e, 4.5, '#ff7a1e', 8);
    bolt_(c, e, 1.6, '#fff1dc', 8);
  }
  for (const [r, f] of [
    [11, '#ff8a34'],
    [6.5, '#ffe2bd']
  ]) {
    X.fillStyle = f;
    X.beginPath();
    X.arc(c[0], c[1], r * w * k, 0, 7);
    X.fill();
  }
  X.restore();
}
function castArt() {
  // the relay at your hip, filling up
  const k = MCAST.t / MCAST.T,
    a = G.ang + 1.9,
    p = iso(G.x + Math.cos(a) * 8, G.y + Math.sin(a) * 8, 24),
    c = MCAST.k === 'feed' ? '#4aa0ff' : '#ff8a34';
  shineAt(p[0], p[1], 12 + 22 * k, c, 0.35 + 0.6 * k);
  X.save();
  X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 1 + k * 4; i++) {
    const q = [p[0] + R(-1, 1) * (8 + 16 * k), p[1] + R(-1, 1) * (8 + 16 * k)];
    bolt_(p, q, 1.3, c, 4);
  }
  X.restore();
}
{
  drawExtras.after((Q, vis) => {
    for (const q of PULSES) if (vis(q.x, q.y)) Q.push([q.x + q.y + 12, 7, () => pulseArt(q)]);
    if (MCAST && !G.dead) Q.push([G.x + G.y + 14, 7, castArt]);
  });
  drawLights.after((vis, glows) => {
    for (const q of PULSES)
      if (vis(q.x, q.y, 190)) {
        const k = 0.8 + 0.2 * Math.sin(tick * 23 + q.ph);
        shine(null, q.x, q.y, 175, [255, 130, 50], 0.8 * k);
        glows.push([q.x, q.y, 58, [255, 130, 50], 0.45 * k, 26]);
      }
    if (MCAST)
      shine(null, G.x, G.y, 90, MCAST.k === 'feed' ? [80, 160, 255] : [255, 130, 50], (0.6 * MCAST.t) / MCAST.T);
  });
}

/* ---------- the buttons ---------- */
KACT[1][1].push(['magic', 'Magic, with a Psychic Relay', ['KeyT', '']]);
KDEF.magic = ['KeyT', ''];
{
  const s = store.get(KSTORE, {}).magic,
    free = c => !Object.keys(KB).some(a => a !== 'magic' && KB[a].includes(c));
  KB.magic = Array.isArray(s)
    ? [0, 1].map(i => (typeof s[i] === 'string' ? s[i] : ''))
    : [free('KeyT') ? 'KeyT' : '', ''];
  DO_.magic = () => castMagic();
  // D-pad left, down and right: a tap is still a quick item, a hold is magic. The tap waits for you to let go, as up does
  const p0 = padPlay,
    DN = { right: 1, down: 2, left: 3 },
    T = {};
  padPlay = (p, hit, down, up_) => {
    if (!G.relay) return p0(p, hit, down, up_);
    const now = performance.now(),
      h = { ...hit };
    for (const d in DN) {
      if (!G.mpad?.[d]) {
        T[d] = 0; // nothing there: it works the way it always has
        continue;
      }
      h[d] = 0;
      if (hit[d]) T[d] = now;
      if (T[d] && down[d] && now - T[d] > MAGIC.hold * 1000) {
        T[d] = 0;
        castMagic(G.mpad[d]);
      } else if (T[d] && !down[d]) {
        if (now - T[d] < 1500) useQuick(DN[d]);
        T[d] = 0;
      }
    }
    p0(p, h, down, up_);
  };
  const b = document.createElement('button');
  b.id = 'magb';
  b.className = 'ib';
  b.hidden = true;
  b.setAttribute('aria-label', 'Magic: Pulse');
  b.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2.500l9.500-.8 2 2-3 17-2.200 1.800-10-.8-1.800-2.400 3-14.300z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/><path d="M13.500 6l-4 7h3.200l-1.200 5 4.300-7h-3.200z"/></svg>';
  $('#rt').append(b);
  b.addEventListener('pointerdown', () => {
    audioOn();
    castMagic();
  });
  $('#purse').insertAdjacentHTML('beforebegin', '<div id="cry" aria-label="Your drift crystals" hidden></div>');
  $('#worst').insertAdjacentHTML('afterend', '<i class="bar" id="b-ps" aria-label="Pain and sanity"><b></b></i>');
  updateHud.after(() => {
    const own = crystals() > 0 || !!G.relay || count('fork') > 0,
      c = $('#cry'),
      n = crystals();
    if (c.hidden === own) {
      c.hidden = !own;
      $('#tl').classList.toggle('cryo', own);
    }
    if (c._n !== n) {
      c._n = n;
      c.innerHTML = cryIcon() + n;
    }
    b.hidden = !G.relay;
    const st = `${MCAST ? Math.round((MCAST.t / MCAST.T) * 100) : 0}%`;
    if (b._s !== st) b.style.setProperty('--k', (b._s = st));
    b.classList.toggle('out', (G.magic || 0) < PULSE.cost);
    const v = clamp(psOf(), 0, 100),
      e = $('#b-ps');
    wid(e.firstChild, v);
    e.className = 'bar' + (v < 25 ? ' bad' : v < 50 ? ' mid' : '');
  });
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
.cryi{width:.86em;height:1em;vertical-align:-.13em;margin-right:4px;filter:drop-shadow(0 0 3px #e2600faa)}.cryi.big{width:30px;height:34px;margin:0}
#cry{position:absolute;left:0;top:0;white-space:nowrap;font-weight:700;color:#ff9a52}#cry[hidden]{display:none}#tl.cryo #purse{top:18px}.upr #cry{position:static;grid-column:1/-1}
#b-ps{width:99px;height:5px;margin:2px 0 0}#b-ps b{background:#d9d3ee}#b-ps.mid b{background:#f0c25a}#b-ps.bad b{background:#ff5a40}
.doll small.cryn{color:#ff9a52}
.mini.bt>div{grid-template-columns:repeat(var(--bc,5),minmax(0,1fr))}.mini.bt>div:has(.dtool){--bc:6}.sq.relay{grid-column:5;grid-row:1;border-color:#a8501c}.mini.bt>div:has(.dtool) .sq.relay{grid-column:6}.sq.relay>small{top:-20px;left:6px}
#rt #magb{width:46px;height:46px;right:187px;bottom:72px}#magb[hidden]{display:none}#magb{color:#ff9a52}#magb.out{color:#8a7466}#magb::after{content:"";position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(#ff8a34 var(--k,0%),#0000 0);-webkit-mask:radial-gradient(closest-side,#0000 87%,#000 89%);mask:radial-gradient(closest-side,#0000 87%,#000 89%);pointer-events:none}.lefty #rt #magb{right:auto;left:187px}
@media(pointer:fine){#rt #magb{width:62px!important;height:62px!important;right:280px!important;bottom:0!important}}
.mgh{display:flex;gap:10px 26px;align-items:center;flex-wrap:wrap}.mgh h2{margin:0 0 4px}.mgh .acts{margin:0}.mgb{position:relative;width:min(300px,calc(var(--vw)*60));height:22px;background:#06101c;border:1px solid #2f5f96;border-radius:3px;overflow:hidden}.mgb i{position:absolute;inset:0 auto 0 0;background:linear-gradient(#5aaeff,#1f6fd6)}.mgb b{position:relative;display:block;text-align:center;font:700 14px/20px Barlow,sans-serif;color:#fff;text-shadow:0 1px 2px #000}.mgc{display:flex;gap:7px;align-items:center;color:#ff9a52}.mgc b{font-size:22px}
.mgw{display:grid;gap:4px 22px;align-items:start}.w640 .mgw{grid-template-columns:minmax(0,1.6fr) minmax(250px,1fr)}.mgt{display:grid;gap:7px}.mgt section{background:#0c0a0a;border:1px solid #33291f;border-left:4px solid #3d3431;border-radius:4px;padding:6px 12px 9px}.mgt section.has{border-left-color:#e2600f}.mgt section>div{display:flex;align-items:center;margin-top:4px}.mgt section>div>i{flex:1;max-width:70px;height:2px;background:#3d3431}.mgn{width:62px;height:62px;flex:none;padding:3px!important;display:grid;justify-items:center;align-content:center;border-radius:8px;background:#1a1310;border:2px solid #e2600f}.mgn svg{width:34px;height:34px}.mgn b{font:700 12.5px/1 Barlow,sans-serif}.mgn.on{box-shadow:0 0 0 2px #ffd0a0}.mgn.dim{filter:grayscale(.8);opacity:.7}.mgn.no{width:38px;height:38px;border:2px dashed #3d3431;background:none}.mgd h3{margin-top:2px}.mgd .on{background:var(--ink);color:#17100e}
</style>`
);
