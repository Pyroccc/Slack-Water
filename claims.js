// Slack Water: who a body belongs to, the gold arrow to the trader who pays you, and the ammo smithing kit.

/* ---------- somebody else's kill ---------- */
const CLAIMT = 75,
  CLAIMD = 620; // seconds, and how far they can wander before it is anybody's
{
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    const b = e.hp;
    h0(e, d, by, ap);
    if (by?.man && by !== P0 && !by.crew && e.hp < b) {
      e.lastBy = by;
      e.lastAt = tick;
    }
    if (by === P0 || by?.crew) e.mine = (e.mine || 0) + Math.max(0, b - Math.max(0, e.hp));
  };
  const d0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    if (!by && e.lastBy && tick - e.lastAt < 15) by = e.lastBy;
    d0(e, by);
    const c = corpses.at(-1);
    if (c && c !== last && by?.man && by !== P0 && !by.crew && !e.hunt && (e.mine || 0) < e.max * 0.5)
      c.claim = { id: by.id, t: CLAIMT };
  };
  stepWorld.after(dt => {
    for (const c of corpses) if (c.claim && (c.claim.t -= dt) <= 0) c.claim = null;
  });
}
// whoever made the kill walks over, goes through the pockets and leaves the rest
function pickOver(c, e) {
  const keep = [];
  for (const i of c.inv) {
    if (i.gun || i.drift || i.pack || i.part ? 0 : rnd() < (i.suit || i.hat ? 0.3 : 0.25)) {
      if (!i.id && i.n > 3) i.n = Math.ceil(i.n * 0.4);
      keep.push(i);
    } else if ((e.took ??= []).length < 6) e.took.push(i);
  }
  c.inv = keep;
  c.cash = 0;
  if (c.skin) c.skin = 0;
  c.claim = null;
  e.lootT = null;
  e.rest_ = 0;
  if (!G.in && hyp(c.x - G.x, c.y - G.y) < 420) {
    foley('cloth', 0.5);
    foley('leather', 0.4, 0.25);
  }
}
{
  stepWorld.after(dt => {
    if (G.turn) return;
    for (const c of corpses) {
      const q = c.claim;
      if (!q) continue;
      const e = claimer(c);
      if (!e || e.tgt || e.fix || e.tur || e.room) continue;
      const d = hyp(e.x - c.x, e.y - c.y);
      if (d < 30) {
        e.ang = Math.atan2(c.y - e.y, c.x - e.x);
        if ((q.at = (q.at || 0) + dt) > 1.6) {
          pickOver(c, e);
          if (e.guard && e.home) e.back = 1;
        } else ((e.route = [{ x: e.x, y: e.y }]), (e.rT = -0.3));
        continue;
      }
      if ((q.wait ??= R(1, 3)) > 0) {
        q.wait -= dt;
        continue;
      }
      if (!e.route && (q.go = (q.go || 0) - dt) <= 0) {
        q.go = 3;
        if (e.hearth) leaveFire(e);
        const a = Math.atan2(e.y - c.y, e.x - c.x),
          p = { x: c.x + Math.cos(a) * 20, y: c.y + Math.sin(a) * 20 };
        e.route = byStreet(e, freeAt(p.x, p.y, 11) ? p : { x: c.x, y: c.y });
        e.rT = 0;
      }
    }
  });
  const d0 = die;
  die = (e, by) => {
    const n = corpses.at(-1);
    d0(e, by);
    const c = corpses.at(-1);
    if (e.took?.length && c && c !== n) {
      c.inv.push(...e.took);
      e.took = null;
    }
  };
}
const claimer = c => {
  if (!c?.claim) return null;
  let e = ents.find(e => e.id === c.claim.id);
  const f = (c.claim.f ??= e?.f);
  if (!e || e.hp <= 0 || e.crew || hyp(e.x - c.x, e.y - c.y) > CLAIMD) {
    e = ents.find(o => o.man && o.hp > 0 && o.f === f && !o.role && !o.crew && hyp(o.x - c.x, o.y - c.y) < 320);
    if (!e) {
      c.claim = null;
      return null;
    }
    c.claim.id = e.id;
  }
  /* a friend of theirs minds it instead */ return hostile(e.f) || e.mad > 0 ? null : e;
};
const HANDSOFF = [
  'Hands off. That one is mine.',
  'I dropped it, I keep it.',
  'Find your own.',
  'Touch that and we have a problem.',
  'You did not see me shoot it? Walk on.'
];
{
  const i0 = interact;
  interact = () => {
    const o = i0();
    if (o?.t !== 'loot') return o;
    const e = claimer(o.c);
    return e ? { ...o, l: 'Claimed', by: e } : o;
  };
  const u0 = doUse;
  let said = -9;
  doUse = () => {
    const o = interact();
    if (o?.t !== 'loot' || !o.by) return u0();
    if (Math.abs(tick - said) < 1.2) return;
    said = tick;
    const e = o.by;
    if (!e.tgt) e.ang = Math.atan2(G.y - e.y, G.x - e.x);
    note(`${RANKS[e.rk ?? 0]}, ${FACTIONS[e.f].name}: "${pick(HANDSOFF)}"`, 4);
    foley('cloth', 0.5);
    buzz(30);
  };
  drawExtras.after((Q, vis) => {
    for (const c of corpses)
      if (c.claim && Math.abs(c.x - G.x) < 150 && Math.abs(c.y - G.y) < 150 && vis(c.x, c.y) && claimer(c))
        LBL.push(['Claimed', c.x, c.y, '#c9a35a', 26]);
  });
}

/* ---------- where to get paid ---------- */
const GOLD = '#cdb478',
  LIMEQ = '#8fbf9b', // the same green, said quietly
  LIME = '#6fe08f',
  traderOf = p =>
    ents.find(e => e.role === 'trader' && atOf(e) === p && e.hp > 0 && !e.room) || {
      x: baseOf(p).x + HALLAT.trader[0],
      y: baseOf(p).y + HALLAT.trader[1]
    },
  traderAt = f => traderOf(homeOf(f)),
  dueAt = f => G.tasks.some(t => canTurn(t, f)),
  dueKind = f => {
    let k = 0;
    for (const t of G.tasks) if (canTurn(t, f)) k |= t.t === 'fetch' ? 2 : 1;
    return k;
  }, // 1 gold, 2 green, 3 both
  dueJob = () => {
    const t = !G.way && G.tasks.find(t => t.id === G.track);
    return t && canTurn(t, t.f) && !hostile(t.f) ? t : null;
  };
{
  const g0 = goalPos;
  goalPos = () => {
    const t = dueJob();
    return t ? traderAt(t.f) : g0();
  };
}
// a thin open chevron, pointing right: all three signs that you are owed something use it
const dueMark = (c, s = 1, a = 1) => {
  X.lineCap = X.lineJoin = 'round';
  X.beginPath();
  X.moveTo(-4 * s, -9 * s);
  X.lineTo(5 * s, 0);
  X.lineTo(-4 * s, 9 * s);
  X.globalAlpha = a * 0.6;
  X.strokeStyle = '#0b090a';
  X.lineWidth = 4.6 * s;
  X.stroke();
  X.globalAlpha = a;
  X.strokeStyle = c;
  X.lineWidth = 2.1 * s;
  X.stroke();
};
const drawDueArrows = hookable(function drawDueArrows() {
  // a small mark over any trader who owes you
  if (!running || G.in) return;
  for (const at of FK) {
    const b = baseOf(at),
      f = holdOf(at);
    if (Math.abs(b.x - G.x) > 1500 || Math.abs(b.y - G.y) > 1500 || hostile(f) || !dueAt(f)) continue;
    const p = traderOf(at),
      [x, y0] = toScreen(p.x, p.y, 92),
      y = y0 + (calm ? 0 : Math.sin(tick * 2) * 1.6),
      dk_ = dueKind(f);
    if (x < 30 || x > vw - 30 || y < 30 || y > vh - 30) continue;
    X.save();
    X.translate(x, y);
    X.rotate(Math.PI / 2);
    // it fades toward the edge of the screen, where the arrow takes over
    const al = clamp((Math.min(x, vw - x, y, vh - y) - 30) / 40, 0, 1);
    // one mark for each kind of pay waiting
    if (dk_ & 1) dueMark(GOLD, 0.95, al);
    if (dk_ & 2) {
      if (dk_ & 1) X.translate(-9, 0);
      dueMark(LIMEQ, 0.95, al);
    }
    X.restore();
  }
});

/* ---------- breaking down rounds ---------- */
ITEMS.amk = {
  name: 'Ammo smithing kit',
  kg: 0.6,
  val: 160,
  t: 'gear',
  cond: 1,
  d: 'A hundred charges. One charge breaks ten rounds down for their powder.'
};
SIZE.amk = [2, 1];
MATK.amk = 'metal';
DOES.amk = 'Lets you break rounds down for powder. A hundred charges, one for every ten rounds.';
ART.amk = () =>
  `<path d="M4 9h72v23H4z" fill="#3d4a4c" stroke="#17100e" stroke-width="1.5"/><path d="M8 13h40v15H8z" fill="#22282a" stroke="#17100e"/><path d="M13 27V17q0-3 2.500-4 2.500 1 2.500 4v10zM22 27V17q0-3 2.500-4 2.500 1 2.500 4v10zM31 27V17q0-3 2.500-4 2.500 1 2.500 4v10z" fill="#c9973f" stroke="#17100e"/><path d="M54 14h17v5H60v9h-6z" fill="#a8a49c" stroke="#17100e"/><circle cx="67" cy="25" r="3.500" fill="#a3322a" stroke="#17100e"/><path d="M5 10h70" stroke="#ffffff33"/>`;
const smithKit = () => G.inv.filter(i => i.k === 'amk' && i.cond >= 1).sort((a, b) => a.cond - b.cond)[0];
{
  const s0 = ACT.strip;
  ACT.strip = v => {
    const i = find(v);
    if (i && ITEMS[i.k]?.t === 'ammo' && !i.gun) {
      const k = smithKit();
      if (!k) {
        msg = 'You need an ammo smithing kit to break rounds down.';
        return;
      }
      k.cond = Math.round(k.cond) - 1;
      s0(v);
      if (k.cond < 1) {
        rm(k);
        msg = 'That was the last of the kit.';
      } else msg = `Broken down. ${k.cond} charges left in the kit.`;
      return;
    }
    return s0(v);
  };
  const b0 = brief;
  brief = i => (i.k === 'amk' ? `${Math.max(1, Math.round(i.cond ?? 100))} of 100 charges left` : b0(i));
}
RECIPES.splice(
  RECIPES.findIndex(r => r.out === 'whet'),
  1
); // whetstones are found or bought
