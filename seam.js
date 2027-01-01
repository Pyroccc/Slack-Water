// Slack Water: the disassembly tool. It has a slot of its own, takes guns, armor and gun parts to pieces one charge at a time, and runs on batteries.
const DTOOL = {
  max: 50, // things it takes apart on a full charge
  power: 'batt', // the item that charges it, and how many it takes
  cells: 1,
  ask: 1000 // anything worth this much has to be confirmed
};
ITEMS.dtool = {
  name: 'Disassembly tool',
  kg: 0.8,
  val: 380,
  t: 'gear',
  cond: 1,
  d: `Finds the joins in a thing and lets them go. Carried in the Tool slot, it takes guns, armor and gun parts to pieces. ${DTOOL.max} charges, one for each thing. A pack of batteries fills it.`
};
SIZE.dtool = [1, 2];
MATK.dtool = 'metal';
DOES.dtool = ITEMS.dtool.d;
ART.dtool = () =>
  pa('M14 34h13l2 37q0 5-5 5h-7q-5 0-5-5z', '#23292c') +
  pa('M15 48h11l1 20H14z', '#171b1d') +
  ln('M15 53h11M15 58h11M15 63h11', '#3a4347', 1.6) +
  pa('M7 17l5-4h17l5 5v15l-4 4H11l-4-4z', '#2f373b') +
  pa('M7 17l5-4h17l5 5v3H7z', '#48545a') +
  pa('M11 22h15v10H11z', '#0b1517') +
  ln('M13 28.500h3l2-4 3 6 1.500-2H25', '#62e6f2', 1.5) +
  ci(30, 24, 1.7, '#62e6f2') +
  ln('M30 28v4', '#62e6f2', 1.6) +
  pa('M11 13V6l4-3v10zM30 13V6l-4-3v10z', '#8d979b') +
  ln('M15.500 7q5-4 10 0', '#62e6f2', 2.2) +
  ln('M15.500 7q5-4 10 0', '#e4feff', 0.9) +
  ln('M13 37h15', '#62e6f2', 1.2) +
  ln('M9 18l4-3h10', '#ffffff3d', 1.4);

/* ---------- its charge ---------- */
const toolCharge = i => clamp(Math.round(((i.cond ?? 100) * DTOOL.max) / 100), 0, DTOOL.max),
  // what is left in the one you carry in the slot: 0 when it is flat, -1 when there is none
  toolLeft = () => (G?.dtool ? toolCharge(G.dtool) : -1),
  toolUse = () => {
    if (toolLeft() > 0) G.dtool.cond = ((toolLeft() - 1) * 100) / DTOOL.max;
  },
  toolWord = n => `${n} charge${n === 1 ? '' : 's'}`,
  wantsTool = i => !!(i && (i.gun || i.suit || i.hat || i.part)); // packs and hides are only cut up
const toolWhy = () =>
  toolLeft() > 0
    ? ''
    : toolLeft() === 0
      ? `The disassembly tool is flat. It needs a ${(ITEMS[DTOOL.power]?.name || 'Pack of batteries').toLowerCase()}.`
      : G.inv.some(i => i.k === 'dtool')
        ? 'Put the disassembly tool in its slot first.'
        : 'That takes a disassembly tool. Traders sell them.';
ACT.toolcharge = v => {
  const i = find(v) || G.dtool || G.inv.find(q => q.k === 'dtool'),
    had = i?.k === 'dtool' ? toolCharge(i) : DTOOL.max;
  if (had >= DTOOL.max) {
    msg = i?.k === 'dtool' ? 'It is fully charged.' : 'You have no disassembly tool to charge.';
    return;
  }
  if (count(DTOOL.power) < DTOOL.cells) {
    msg = 'You are out of batteries.';
    return;
  }
  take(DTOOL.power, DTOOL.cells);
  i.cond = 100;
  if (!find(sel)) sel = null;
  stats();
  msg = `Charged: ${toolWord(DTOOL.max)}.`;
  eventBus.emit('audio:event', { name: 'inventory:tool_recharge', item_id: 'dtool', charges_before: had });
};
{
  const b0 = brief;
  brief = i => (i.k === 'dtool' ? `${toolCharge(i)} of ${DTOOL.max} charges left` : b0(i));
  const c0 = cell;
  cell = (i, src, o) =>
    i.k === 'dtool' ? c0(i, src, o).replace('</button>', `<u>${toolCharge(i)}</u></button>`) : c0(i, src, o);
  const k0 = kitJobs;
  kitJobs = i => {
    if (i.k === 'dtool') {
      const on = G.dtool === i,
        n = toolCharge(i),
        have = count(DTOOL.power);
      return (
        (on ? btn('off', 'Take out of the slot', i.id) : btn('equip', 'Equip', i.id)) +
        btn(
          'toolcharge',
          have ? `Charge it, ${have} in your pack` : 'Charge: no batteries',
          i.id,
          '',
          !have || n >= DTOOL.max
        ) +
        `<small>${toolWord(n)} of ${DTOOL.max} left.</small>`
      );
    }
    if (i.k !== DTOOL.power) return k0(i);
    const t = G.dtool || G.inv.find(q => q.k === 'dtool');
    return (
      k0(i) +
      (t
        ? btn(
            'toolcharge',
            `Charge the disassembly tool, ${toolCharge(t)} of ${DTOOL.max}`,
            t.id,
            '',
            toolCharge(t) >= DTOOL.max
          )
        : '')
    );
  };
  const m0 = combo;
  combo = (a, b) =>
    a?.k === DTOOL.power && b?.k === 'dtool'
      ? toolCharge(b) < DTOOL.max
        ? ['toolcharge', b.id, '', 'Charge']
        : null
      : m0(a, b);
}

/* ---------- taking things apart with it ---------- */
let SEAMQ = { id: 0, at: 0 }, // what was asked about, and when
  seamOk = false; // the container has already answered for what it hands over
const dear = i => i.keep || valOf(i) >= DTOOL.ask,
  seamAsked = i => SEAMQ.id === i.id && performance.now() - SEAMQ.at < 8000;
function mayStrip(i) {
  const why = toolWhy();
  if (why) {
    msg = why;
    eventBus.emit('audio:event', { name: 'inventory:tool_denied', reason: toolLeft() ? 'no_tool' : 'no_charge' });
    return false;
  }
  if (dear(i) && !seamAsked(i)) {
    SEAMQ = { id: i.id, at: performance.now() };
    msg = `${i.keep ? 'You marked that to keep' : `${nameOf(i)} is worth ${money(valOf(i))}`}. Take it apart once more if you mean it.`;
    return false;
  }
  SEAMQ.id = 0;
  return true;
}
const stripBtn = (i, v) =>
  btn(
    'strip',
    !wantsTool(i)
      ? 'Take apart'
      : toolLeft() < 0
        ? 'Take apart: needs a disassembly tool'
        : !toolLeft()
          ? 'Take apart: the tool is flat'
          : seamAsked(i)
            ? 'Yes, take it apart'
            : `Take apart, ${toolWord(toolLeft())} left`,
    v
  );
{
  const s0 = ACT.strip;
  ACT.strip = v => {
    const i = find(v);
    if (!wantsTool(i)) return s0(v);
    if (!seamOk && !mayStrip(i)) return;
    s0(v);
    toolUse();
    msg = `${msg} ${toolWord(toolLeft())} left.`;
    eventBus.emit('audio:event', { name: 'loot:dismantle', item_id: i.k, charges_left: toolLeft() });
  };
  const q0 = ACT.qt;
  ACT.qt = () => {
    q0();
    if (QT) msg = `${msg} ${toolWhy() || `${toolWord(toolLeft())} left.`}`;
  };
  // one thing out of a container
  const l0 = ACT.loot1;
  ACT.loot1 = n => {
    const i = view.c.inv[n];
    if (!LSTRIP || !wantsTool(i)) return l0(n);
    if (!mayStrip(i)) return;
    seamOk = true;
    try {
      l0(n);
    } finally {
      seamOk = false;
    }
    msg = `${msg} ${toolWord(toolLeft())} left.`;
  };
  // the lot: as far as the charge goes, cheapest first, and never anything valuable
  const a0 = ACT.lootstrip;
  ACT.lootstrip = () => {
    const c = view.c,
      gear = c.inv.filter(i => wantsTool(i) && stripsWell(i)),
      fine = gear.filter(i => !dear(i)).sort((a, b) => valOf(a) - valOf(b)),
      go = new Set(fine.slice(0, Math.max(0, toolLeft()))),
      held = gear.filter(i => !go.has(i)),
      kept = gear.length - fine.length,
      why = toolWhy();
    if (held.length && !c.inv.some(i => stripsWell(i) && !held.includes(i))) {
      msg = why || 'All of that is valuable. Take it apart one thing at a time.';
      return;
    }
    c.inv = c.inv.filter(i => !held.includes(i));
    seamOk = true;
    try {
      a0();
    } finally {
      seamOk = false;
      c.inv.unshift(...held);
    }
    if (go.size) msg += ` ${toolWord(toolLeft())} left.`;
    if (kept) msg += ` Left ${kept === 1 ? 'one valuable thing' : `${kept} valuable things`} alone.`;
    else if (held.length) msg += ` ${toolWhy()}`;
  };
}

/* ---------- where it comes from: every trader has one each day ---------- */
{
  const s0 = stockOf;
  stockOf = f => {
    const L = s0(f);
    if (L === G.stock[f] && (G.dtday ??= {})[f] !== G.stockDay[f]) {
      G.dtday[f] = G.stockDay[f];
      L.push({ k: 'dtool', n: 1, lot: 1 });
    }
    return L;
  };
}
