// Slack Water: the flashlight's battery. It runs down only while the light is on, the icon empties from the top the way the body chart does, and a pack of batteries fills it again.
const TORCH = {
  hours: 20, // game hours of light in a full charge
  low: 20, // below this percent the beam starts to fade
  flicker: 8, // and below this it stutters
  faint: 0.45, // how much of the beam is left just before it dies
  warn: [25, 10],
  swapT: 1.6, // seconds to change them
  clock: 1.5 // game minutes in a second of play, as in update()
};
Object.assign(ITEMS, {
  batt: {
    name: 'Pack of batteries',
    kg: 0.2,
    val: 60,
    t: 'gear',
    d: 'D cells, taped in a pair. One pack fills a flashlight for 20 hours of light, or a disassembly tool. Too small to run a suit.'
  }
});
DOES.batt =
  'Recharges your flashlight. One pack is a full charge. Fills a disassembly tool too. It does not fit exosuits or power armor.';
SIZE.batt = [1, 1];
MATK.batt = 'metal';
ART.batt = () =>
  pa('M9 3h4v4H9zM27 3h4v4h-4z', BR_) +
  pa('M3 7h16v30H3zM21 7h16v30H21z', '#2a3136') +
  pa('M3 7h16v8H3zM21 7h16v8H21z', '#a5682c') +
  pa('M2 21h36v8H2z', '#8a8674');

/* ---------- running down ---------- */
const torchSay = (name, more) => eventBus.emit('audio:event', { name, ...more }),
  torchHow = () => K3('Click the left stick', 'Tap the flashlight', `Press ${kn('lamp')}`),
  // how strong the beam is, 0 to 1
  torchBeam = () => {
    const c = G.torch ?? 100,
      k = c >= TORCH.low ? 1 : TORCH.faint + ((1 - TORCH.faint) * c) / TORCH.low;
    if (c >= TORCH.flicker || calm || !SET.flash) return k;
    return k * (Math.sin(tick * 23) + Math.sin(tick * 7.3) + Math.sin(tick * 3.1) > 1.5 ? 0.3 : 1);
  };
startWorld.after(() => {
  G.torch = Number.isFinite(G.torch) ? clamp(G.torch, 0, 100) : 100; // saves from before batteries start with a full one
});
stepWorld.after(dt => {
  if (!G.lamp) return;
  const was = G.torch;
  G.torch = Math.max(0, was - (dt * TORCH.clock * 100) / (TORCH.hours * 60));
  if (G.torch <= 0) {
    G.lamp = 0;
    torchSay('player:flashlight_empty');
    note(
      count('batt')
        ? `The flashlight is dead. ${torchHow()} to put in fresh batteries.`
        : 'The flashlight is dead. Traders sell batteries, and they turn up in cars, crates and on shelves.',
      6
    );
    return;
  }
  for (const q of TORCH.warn)
    if (was > q && G.torch <= q) {
      torchSay('player:flashlight_low', { percent: q });
      note(`Flashlight at ${q}%.${count('batt') ? '' : ' You have no spare batteries.'}`, 4);
    }
});

/* ---------- filling it again ---------- */
function torchFill() {
  if (!count('batt')) return note('You have no batteries. Traders sell them.');
  if (G.torch >= 99.5) return note('The flashlight is already full.');
  const on = G.lamp || G.torch <= 0; // a dead one comes back on by itself
  timed({
    T: TORCH.swapT,
    label: 'Changing the batteries',
    art: { k: 'batt', n: 1 },
    snd: 'metal',
    done() {
      if (!take('batt')) return;
      G.torch = 100;
      if (on) G.lamp = 1;
      torchSay('player:flashlight_recharge');
      stats();
    }
  });
}
function torchToggle() {
  if (!G.lamp && G.torch <= 0) {
    if (count('batt')) return torchFill();
    torchSay('player:flashlight_dead_click');
    return note('The flashlight is dead, and you have no batteries. Traders sell them.');
  }
  G.lamp = G.lamp ? 0 : 1;
  sfx('click');
}
ACT.torch = () => {
  closePanel();
  torchFill();
};

{
  const q0 = useQuick;
  useQuick = n => (G.quick[n] === 'batt' && count('batt') ? torchFill() : q0(n));
}

/* ---------- the icon: a flashlight stood on end, as full as its battery ---------- */
const TORSH = {
    head: 'M9 9Q9 7 11 7H29Q31 7 31 9V15Q31 18 28.500 20.500L26 23H14L11.500 20.500Q9 18 9 15z',
    body: 'M14 24.500H26V55Q26 58 23 58H17Q14 58 14 55z'
  },
  TORTOP = 7,
  TORBOT = 58,
  torchCol = c => (c > 50 ? 'rgb(226,178,84)' : c > 25 ? 'rgb(232,140,52)' : 'rgb(222,70,48)');
const torchIcon = (c, on) => {
  const y = TORBOT - ((TORBOT - TORTOP) * c) / 100,
    col = torchCol(c),
    part = d =>
      `<path d="${d}" fill="${chMix(col, CHLT, 0.16)}"/><g clip-path="url(#torc)" fill="none"><path d="${d}" stroke="${chMix(col, CHDK, 0.26)}" stroke-width="9"/><path d="${d}" stroke="${chMix(col, CHDK, 0.5)}" stroke-width="4.500"/></g>`,
    full = part(TORSH.head) + part(TORSH.body),
    line = d => `<path d="${d}" stroke="#15110e" stroke-width="4"/>`,
    rim = d => `<path d="${d}" stroke="${c > 0 ? chMix(col, CHLT, 0.45) : '#e0503c'}" stroke-width="1.500"/>`;
  return `<clipPath id="torc"><path d="${TORSH.head}${TORSH.body}"/></clipPath><clipPath id="torl"><rect x="0" y="${y.toFixed(1)}" width="40" height="60"/></clipPath>${
    on ? '<path d="M10 5L3-9H37L30 5z" fill="url(#torb)"/>' : ''
  }<g fill="none" stroke-linejoin="round">${line(TORSH.head)}${line(TORSH.body)}</g><path d="${TORSH.head}${TORSH.body}" fill="#2b2422"/><g clip-path="url(#torl)">${full}</g><g fill="none" stroke-linejoin="round">${rim(TORSH.head)}${rim(TORSH.body)}</g><path d="M15.500 46.500h9M15.500 50h9M15.500 53.500h9" stroke="#15110e" stroke-opacity=".55" stroke-width="1.400"/><rect x="17.500" y="29" width="5" height="9" rx="2.500" fill="#15110e"/><circle cx="20" cy="${on ? 31.5 : 35.5}" r="1.700" fill="${on ? '#fff3cf' : '#8d8276'}"/><path d="M11 7H29" stroke="${on ? '#fffbe8' : '#6d645c'}" stroke-width="3" stroke-linecap="round"/>${
    c > 0 && c < 99.5
      ? `<path d="M7 ${y.toFixed(1)}H33" stroke="#0b0909" stroke-width="4"/><path d="M8 ${y.toFixed(1)}H32" stroke="#fff" stroke-width="2"/>`
      : ''
  }`;
};
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#lamp{position:relative;overflow:visible}#lt #lamp.on{background:#3d2e16;border-color:#e2b254;box-shadow:0 0 12px #e2b25466}#lamp svg{position:absolute;left:50%;top:50%;width:36px;height:54px;margin:0;transform:translate(-50%,-50%);overflow:visible;pointer-events:none}#lamp u,#lamp b{position:absolute;pointer-events:none;font:700 12.5px/1 Barlow,sans-serif;text-decoration:none}#lamp u{left:calc(100% + 7px);top:50%;transform:translateY(-50%);color:#d9cdb8;text-shadow:0 1px 2px #000,0 0 3px #000}.lefty #lamp u{left:auto;right:calc(100% + 7px)}#lamp b{right:-5px;bottom:-4px;min-width:17px;padding:0 3px;border-radius:9px;background:#17100e;border:1px solid #6d5a4c;color:#efe4cf;font-size:12px;line-height:15px;text-align:center}#lamp b:empty{display:none}#lamp.low u{color:#f0a050}#lamp.bad u{color:#ff7a62}#lamp.bad{border-color:#e0503c}#lamp.bad.on svg,#lamp.bad.on u{animation:crit .6s infinite alternate}@media(prefers-reduced-motion:reduce){#lamp.bad.on svg,#lamp.bad.on u{animation:none}}</style>`
);
{
  const e = $('#lamp');
  let was = '';
  e.innerHTML =
    '<svg viewBox="0 0 40 60" aria-hidden="true"><defs><linearGradient id="torb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0c0" stop-opacity=".95"/><stop offset="1" stop-color="#ffdf90" stop-opacity="0"/></linearGradient></defs><g></g></svg><u></u><b></b>';
  updateHud.after(() => {
    const c = Math.ceil(G.torch ?? 100),
      n = count('batt'),
      key = [c, G.lamp, n].join();
    if (key === was) return;
    was = key;
    e.querySelector('g').innerHTML = torchIcon(c, G.lamp);
    e.querySelector('u').textContent = c + '%';
    e.querySelector('b').textContent = n ? '×' + n : '';
    e.setAttribute(
      'aria-label',
      `Flashlight ${G.lamp ? 'on' : 'off'}, battery ${c}%, ${n ? n + ' spare' : 'no spares'}`
    );
  });
}
