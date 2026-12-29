// Slack Water: achievements. Every one is a struck medal; each pays old trolley tokens, and the engraver at any base takes nothing else.
const FGL = {
  // the mark on the medal, drawn in a 24 box
  skull:
    'M12 3c-5 0-7.5 3.4-7.5 7.4 0 2.6 1.2 4 2.6 5v3.4h2.2v-2h1.6v2h2.2v-2h1.6v2h2.2v-3.4c1.4-1 2.6-2.4 2.6-5C19.500 6.400 17 3 12 3zM8.800 12.600a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM15.200 12.600a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
  paw: 'M12 11.500c-3 0-5.600 3.200-5.600 5.700 0 2 1.700 2.800 3.200 2.500 1-.2 1.600-.5 2.400-.5s1.400.3 2.400.5c1.500.3 3.200-.5 3.200-2.500 0-2.500-2.600-5.700-5.600-5.700zM5.200 9.200a1.900 2.500 0 1 0 .1 0zM9.300 4.600a1.900 2.700 0 1 0 .1 0zM14.700 4.600a1.900 2.700 0 1 0 .1 0zM18.800 9.200a1.900 2.500 0 1 0 .1 0z',
  blade: 'M4 20l3.200-3.200M6 14.500l3.500 3.500M8.300 15.800L18.500 3.500 20.500 5.500 9.800 17z',
  paper: 'M6 3h9l3 3v15H6zM8.500 9h7M8.500 12.500h7M8.500 16h4.500',
  storm: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 10.500a1.500 1.500 0 1 0 1.500 1.500',
  sun: 'M4 16h16M7 16a5 5 0 0 1 10 0M12 4v3.500M4.500 8l2.500 2.200M19.500 8L17 10.200M7 19.500h10',
  pin: 'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  book: 'M12 6c-2-1.700-5-2-8-1.500v13.500c3-.5 6-.2 8 1.500 2-1.700 5-2 8-1.500V4.500C17 4 14 4.300 12 6zM12 6v13.500',
  coin: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 7v10M9 9.500h4.500a1.700 1.700 0 0 1 0 3.500H10.500a1.700 1.700 0 0 0 0 3.500H15',
  drift:
    'M12 2.500l5.500 6-2 9.500-3.500 3.500L8 18 6.500 8.500zM12 2.500v19M6.500 8.500l5.500 3 5.500-3M8 18l4-6.500 3.500 6.500',
  lungs:
    'M12 3v8M12 11c-1-2-3-3-4.500-2C5 11 4 15.500 4 19c2.500 1.500 6.500.5 7-2.500zM12 11c1-2 3-3 4.500-2C19 11 20 15.500 20 19c-2.500 1.500-6.500.5-7-2.500z',
  tree: 'M12 2.500L6 10h3l-4 6h5.500v5h3v-5H19l-4-6h3z',
  key: 'M8 15.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 11.500h9M18 11.500v3.500M20.500 11.500v2.500',
  suit: 'M9 3h6l1 4 4 2-1 5-2-.5V21H7v-7.500L5 14 4 9l4-2zM9 10h6M9 13h6',
  gear: 'M10.500 3h3l.5 2.500 2 1 2.300-1.200 2 2.200-1.300 2.200.5 2 2.500.8v3l-2.500.5-1 2 1 2.300-2.200 1.700-2-1.500-2.300.5L12 21M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM10.500 3L10 5.500l-2 1L5.700 5.300l-2 2.200L5 9.700l-.5 2-2.500.8M12 21l-1-2.500-2.300-.5-2 1.500-2.200-1.700 1-2.300-1-2-2.500-.5',
  star: 'M12 3l2.600 6 6.400.6-4.900 4.200 1.500 6.400L12 16.800l-5.600 3.400 1.500-6.400L3 9.600 9.400 9z',
  hand: 'M8 21v-4L4.500 12.500 6 11l3 2.500V5a1.200 1.200 0 0 1 2.400 0v5.500-7a1.200 1.200 0 0 1 2.400 0v7-5.500a1.200 1.200 0 0 1 2.400 0v7-4a1.200 1.200 0 0 1 2.400 0V16l-2 5z',
  gate: 'M5 21V11a7 7 0 0 1 14 0v10M8.500 21V11a3.500 3.500 0 0 1 7 0v10M12 3v4.500',
  moon: 'M15.500 3.500a9 9 0 1 0 5 13.500 8 8 0 0 1-5-13.500z',
  note: 'M9 18V5l10-2v13M9 18a2.800 2.300 0 1 1-2.800-2.300A2.800 2.300 0 0 1 9 18zM19 16a2.800 2.300 0 1 1-2.800-2.300A2.800 2.300 0 0 1 19 16z',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',
  shield: 'M12 3l7.500 2.500v6c0 5-3.500 8-7.500 9.500-4-1.500-7.500-4.500-7.500-9.500v-6zM12 7v10M8 11h8',
  bolt: 'M13.500 2.500L5 13.500h5.500L9 21.500l9-11.500h-6z',
  flag: 'M6 21V3M6 4c4-2 7 2 13 0v9c-6 2-9-2-13 0',
  lamp: 'M9 3h6M12 3v2.500M7.500 9a4.500 3.500 0 0 1 9 0v7.500h-9zM6.500 19h11M12 10.500v3.500'
};
const feCnt = k => G.fe.c[k] || 0,
  FEATS = [
    // id, name, what, mark, grade, tokens, [have, need]
    ['blood', 'First of Many', 'Kill something.', 'skull', 1, 2, () => [G.kills, 1]],
    ['k50', 'Steady Work', 'Kill 50.', 'skull', 1, 4, () => [G.kills, 50]],
    ['k250', 'Long Shadow', 'Kill 250.', 'skull', 2, 8, () => [G.kills, 250]],
    ['k1000', 'What the River Knows', 'Kill 1,000.', 'skull', 3, 16, () => [G.kills, 1000]],
    [
      'kinds',
      'Field Guide',
      'Kill 11 different kinds of creature.',
      'paw',
      3,
      14,
      () => [Object.keys(G.fe.k).length, 11]
    ],
    ['toll', 'Paid in Full', 'Kill a Tollman.', 'coin', 2, 6, () => [G.fe.k.toll || 0, 1]],
    ['spin', 'Unspooled', 'Kill 5 Spindles.', 'paw', 2, 6, () => [G.fe.k.spindle || 0, 5]],
    ['orb', 'Grounded', 'Destroy a Stray Charge.', 'bolt', 1, 4, () => [G.fe.k.orb || 0, 1]],
    ['elite', 'Bigger They Are', 'Kill an Elite Guard.', 'suit', 3, 12, () => [feCnt('elite'), 1]],
    ['par1', 'Not Today', 'Parry an attack.', 'shield', 1, 3, () => [G.parN || 0, 1]],
    ['par25', 'Metronome', 'Parry 25 attacks.', 'shield', 2, 8, () => [G.parN || 0, 25]],
    ['mel', 'Close Work', 'Kill 15 with something you are holding.', 'blade', 2, 6, () => [feCnt('mel'), 15]],
    ['night', 'Night Shift', 'Kill 30 after dark.', 'moon', 2, 7, () => [feCnt('night'), 30]],
    ['job1', 'Signed and Dated', 'Finish a job.', 'paper', 1, 2, () => [G.done, 1]],
    ['job25', 'Reliable', 'Finish 25 jobs.', 'paper', 2, 8, () => [G.done, 25]],
    ['job100', 'Load-bearing', 'Finish 100 jobs.', 'paper', 3, 18, () => [G.done, 100]],
    ['vow', 'Nobody Left to Ask', 'Keep a promise to a faction leader.', 'flag', 3, 14, () => [G.vdone?.n || 0, 1]],
    ['turn1', 'Weathered', 'Live through the Turn.', 'storm', 1, 3, () => [feCnt('turn'), 1]],
    ['turn10', 'Barometer', 'Live through ten Turns.', 'storm', 2, 8, () => [feCnt('turn'), 10]],
    [
      'open',
      'No Roof',
      'Live through a whole Turn with nothing over your head.',
      'storm',
      3,
      12,
      () => [feCnt('open'), 1]
    ],
    ['day3', 'Still Here', 'Reach day 3.', 'sun', 1, 3, () => [G.day, 3]],
    ['day15', 'Resident', 'Reach day 15.', 'sun', 2, 8, () => [G.day, 15]],
    ['day40', 'Old Growth', 'Reach day 40.', 'sun', 3, 16, () => [G.day, 40]],
    ['land5', 'Sightseer', 'Find 5 landmarks.', 'pin', 1, 4, () => [Object.keys(G.found).length, 5]],
    [
      'landall',
      'The Long Way Round',
      'Find every landmark.',
      'pin',
      3,
      16,
      () => [Object.keys(G.found).length, LANDMARKS.length]
    ],
    [
      'cdx10',
      'Reader',
      'Read 10 things people left behind.',
      'book',
      1,
      4,
      () => [Object.keys(G.cdx?.got || {}).length, 10]
    ],
    [
      'cdxall',
      'Last Librarian',
      'Read all of it.',
      'book',
      3,
      18,
      () => [Object.keys(G.cdx?.got || {}).length, CODEX.length]
    ],
    ['snag', 'Dropped a Penny', 'Set off 10 snags with thrown scrap.', 'hand', 1, 4, () => [feCnt('snag'), 10]],
    ['dr1', 'Handle with Tongs', 'Pick up a piece of drift.', 'drift', 1, 3, () => [Object.keys(G.fe.d).length, 1]],
    [
      'dr8',
      'Cabinet of Wrong Things',
      'Hold 8 different pieces of drift.',
      'drift',
      3,
      14,
      () => [Object.keys(G.fe.d).length, 8]
    ],
    [
      'silt',
      'Lungs of Lead',
      'Go past 80 silt, then get it back down to nothing.',
      'lungs',
      2,
      7,
      () => [feCnt('silt'), 1]
    ],
    ['tape', 'Mostly Tape', 'Keep going with two limbs at zero.', 'hand', 1, 4, () => [feCnt('tape'), 1]],
    ['wood', 'Something for the Fire', 'Bring down 10 dead trees.', 'tree', 1, 4, () => [feCnt('wood'), 10]],
    ['box', 'Property Damage', 'Break 40 crates.', 'box', 1, 4, () => [feCnt('box'), 40]],
    ['cars', 'Glove Compartments', 'Go through 25 cars.', 'key', 2, 6, () => [feCnt('cars'), 25]],
    ['house', 'Cut Twice', 'Buy a house.', 'key', 2, 8, () => [Object.keys(G.houses || {}).length, 1]],
    ['rich', 'Comfortable', 'Hold 10,000 dollars.', 'coin', 2, 8, () => [G.cash, 10000]],
    [
      'pw',
      'The Weight of It',
      'Wear power armor.',
      'suit',
      3,
      12,
      () => [['pwc', 'pwm'].includes(G.suit?.k) ? 1 : 0, 1]
    ],
    [
      'fit',
      'Fitted',
      'Carry a gun with 8 upgrades on it.',
      'gear',
      2,
      8,
      () => [Math.max(0, ...G.guns.map(g => (g ? tally(g) : 0))), 8]
    ],
    ['l5', 'Known Face', 'Reach level 5.', 'star', 1, 4, () => [G.lvl, 5]],
    ['l15', 'Old Hand', 'Reach level 15.', 'star', 2, 10, () => [G.lvl, 15]],
    ['l30', 'They Tell It Differently', 'Reach level 30.', 'star', 3, 20, () => [G.lvl, 30]],
    [
      'ours',
      'One of Ours',
      'Reach 90 standing with a faction.',
      'flag',
      2,
      8,
      () => [Math.max(0, ...Object.values(G.rep)), 90]
    ],
    [
      'non',
      'Bad Neighbor',
      'Be hated by four factions at once.',
      'flag',
      2,
      6,
      () => [Object.values(G.rep).filter(v => v <= -50).length, 4]
    ],
    ['ride', 'Mind the Gap', 'Step through a portal.', 'gate', 1, 3, () => [feCnt('ride'), 1]],
    [
      'tune',
      'Stopped to Listen',
      'Stand still for a minute while a song plays.',
      'note',
      1,
      4,
      () => [Math.floor(feCnt('tune')), 60]
    ]
  ];
const METAL = [
  null,
  ['#c9c0b4', '#7d746b', '#38322e', 'Iron'],
  ['#ffe2a0', '#b98436', '#4e2f12', 'Brass'],
  ['#eadcff', '#8a6fc0', '#2c1f49', 'Silt-glass']
];
function medal(F, got = 1) {
  const [a, b, c] = got ? METAL[F[4]] : ['#6d655d', '#443e39', '#211d1b'],
    g = FGL[F[3]],
    id = 'md' + F[0] + (got ? 1 : 0),
    N = 28;
  let e = '';
  for (let i = 0; i < N; i++) {
    const t = (i / N) * 6.2832;
    e += `M${(32 + Math.cos(t) * 28.4).toFixed(1)} ${(32 + Math.sin(t) * 28.4).toFixed(1)}L${(32 + Math.cos(t) * 30.6).toFixed(1)} ${(32 + Math.sin(t) * 30.6).toFixed(1)}`;
  }
  return `<svg class="medal" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="${id}r" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient></defs><circle cx="32" cy="32" r="31" fill="${c}"/><circle cx="32" cy="32" r="30.3" fill="url(#${id})"/><path d="${e}" stroke="${c}" stroke-width="1.500" opacity=".7"/><circle cx="32" cy="32" r="25.800" fill="${c}"/><circle cx="32.400" cy="32.600" r="25" fill="url(#${id}r)"/><circle cx="32" cy="32" r="22.500" fill="none" stroke="${a}" stroke-width=".7" opacity=".45"/><g transform="translate(14 14) scale(1.500)" fill="none" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd"><path d="${g}" stroke="${c}" stroke-width="2.100" transform="translate(.7 .8)" opacity=".85"/><path d="${g}" stroke="${a}" fill="${b}" fill-opacity=".35" stroke-width="1.350"/></g><path d="M11 24A23 23 0 0 1 38 9.500" stroke="#fff" stroke-width="1.300" opacity="${got ? 0.38 : 0.08}" fill="none"/></svg>`;
}
const TOKEN = `<svg class="tok" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#5b3a17"/><circle cx="9.700" cy="9.500" r="8.300" fill="#c48f42"/><circle cx="9.700" cy="9.500" r="6.300" fill="none" stroke="#6e4519" stroke-width="1"/><path d="M7 6.500h5.500M9.700 6.500v6.300" stroke="#5b3614" stroke-width="1.900"/><path d="M3.500 7A7 7 0 0 1 9 2.600" stroke="#ffe7b0" stroke-width="1" fill="none"/></svg>`;
let FQ_ = [],
  fqOn = 0,
  feT = 0,
  turnW = 0,
  outW = 0,
  EVER = {};
EVER = store.get('slackwater-feats', {});
const feOf = () => {
    const F = (G.fe ??= {});
    F.c ??= {};
    F.k ??= {};
    F.d ??= {};
    F.got ??= {};
    F.pts ??= 0;
    F.own ??= {};
    return F;
  },
  feBump = (k, n = 1) => {
    if (!G || SCH_()) return;
    const F = feOf();
    F.c[k] = (F.c[k] || 0) + n;
  };
function award(F) {
  const e = feOf();
  if (e.got[F[0]]) return;
  e.got[F[0]] = G.day;
  e.pts += F[5];
  if (!EVER[F[0]]) {
    EVER[F[0]] = 1;
    store.set('slackwater-feats', EVER);
  }
  FQ_.push(F);
}

const featBusy = () => ents.some(e => !e.fix && e.hp > 0 && e.tgt === P0 && hyp(e.x - G.x, e.y - G.y) < 520); // never over a fight
function showFeat() {
  if (fqOn || !FQ_.length || document.hidden || featBusy()) return;
  const F = FQ_.shift(),
    e = document.createElement('div'),
    t = $('#tb')?.getBoundingClientRect(),
    side = t && t.width && !ROT;
  fqOn = 1;
  e.id = 'feat';
  e.className = 'm' + F[4];
  e.setAttribute('role', 'status');
  e.innerHTML = `<div class="fmd">${medal(F)}</div><div class="ftx"><strong>${F[1]}</strong><span>${TOKEN}${F[5]}</span></div>`;
  if (side) {
    e.style.top = Math.round(t.bottom + 8) + 'px';
    e.style.right = Math.max(8, Math.round(innerWidth - t.right)) + 'px';
  }
  document.body.append(e);
  if (AC?.state === 'running' && G.vol) {
    const n = AC.currentTime;
    layerT(n, 98, 0.5, 0.1, 'triangle', 98);
    layerT(n + 0.09, 147, 0.6, 0.07, 'triangle', 147);
  }
  setTimeout(() => e.classList.add('go'), 3000);
  setTimeout(() => {
    e.remove();
    fqOn = 0;
  }, 3500);
}
function featScan() {
  const F = feOf();
  for (const i of G.inv) if (i.drift && !F.d[i.k]) F.d[i.k] = 1;
  if (G.silt >= 80) F.c.hiS = 1;
  else if (F.c.hiS && G.silt < 1) {
    F.c.hiS = 0;
    F.c.silt = 1;
  }
  if (Object.values(G.limb).filter(l => (l.w <= 0 && l.hp <= 0) || l.hp <= 0).length >= 2) F.c.tape = 1;
  for (const [k, o] of [
    ['box', G.broken],
    ['cars', G.cars]
  ]) {
    const n = Object.keys(o || {}).length,
      l = F.c['_' + k] ?? n;
    if (n > l) F.c[k] = (F.c[k] || 0) + n - l;
    F.c['_' + k] = n;
  }
  for (const q of FEATS)
    if (!F.got[q[0]]) {
      const [a, b] = q[6]();
      if (a >= b) award(q);
    }
}
{
  stepWorld.after(dt => {
    if (!G || SCH_()) return;
    const F = feOf();
    if (G.turn === 2) {
      turnW += dt;
      if (!sheltered(G.x, G.y) && !G.in) outW += dt;
    } else if (turnW > 0) {
      if (turnW > 8) {
        feBump('turn');
        if (outW > turnW * 0.94) feBump('open');
      }
      turnW = outW = 0;
    }
    if (SG && hyp(G.vx_ || 0, G.vy_ || 0) < 3) F.c.tune = (F.c.tune || 0) + dt;
    else if ((F.c.tune || 0) < 60) F.c.tune = 0;
    if ((feT -= dt) < 0) {
      feT = 0.6;
      featScan();
    }
  });
  setInterval(() => {
    if (G && running && FQ_.length && $('#cover')?.offsetParent == null) showFeat();
  }, 400);
  const d0 = die;
  die = (e, by) => {
    d0(e, by);
    if (by !== P0 || !G || SCH_()) return;
    const F = feOf();
    if (!e.man && e.k !== 'dummy') F.k[e.k] = (F.k[e.k] || 0) + 1;
    if (e.elite) feBump('elite');
    if (mel) feBump('mel');
    const h = (nowMin() / 60) % 24;
    if (h < 5.5 || h > 20.5) feBump('night');
  };
  const p0 = popSnag;
  popSnag = (s, by) => {
    if (by === 'scrap' && live(s)) feBump('snag');
    return p0(s, by);
  };
  rideEnd.after(() => {
    feBump('ride');
  });
  startWorld.after(() => {
    feOf();
    FQ_ = [];
    turnW = outW = 0;
  });
}
/* ---------- the page they hang on ---------- */
function featPage(live_) {
  const F = live_ ? feOf() : null,
    has = f => (live_ ? F.got[f[0]] : EVER[f[0]]),
    n = FEATS.filter(has).length,
    L = [...FEATS].sort((a, b) => !!has(b) - !!has(a));
  return `<div class="fhd"><p><b>${n}</b> of ${FEATS.length}</p><i><b style="width:${(n / FEATS.length) * 100}%"></b></i>${live_ ? `<p class="fpt">${TOKEN}<b>${F.pts}</b> token${F.pts === 1 ? '' : 's'}</p>` : ''}</div>${live_ ? '<p class="fno">Spend tokens with the engraver, at the bench in any friendly base hall.</p>' : ''}<div class="fgr">${L.map(
    f => {
      const g = has(f),
        [a, b] = live_ && !g ? f[6]() : [0, 1];
      return `<div class="fc ${g ? 'got m' + f[4] : ''}">${medal(f, g ? 1 : 0)}<div><strong>${f[1]}</strong><span>${f[2]}</span>${g ? `<small>${METAL[f[4]][3]}${live_ ? ', day ' + g : ''}</small>` : live_ && b > 1 ? `<i><b style="width:${clamp((a / b) * 100, 0, 100)}%"></b></i><small>${Math.floor(Math.min(a, b)).toLocaleString()} of ${b.toLocaleString()}</small>` : `<small>${TOKEN}${f[5]}</small>`}</div></div>`;
    }
  ).join('')}</div>`;
}
TABS.feats = 'Achievements';
PAGE.feats = () => featPage(1);
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="feats" hidden role="dialog" aria-label="Achievements"><div class="nwh"><h2>Achievements</h2><button id="ftx">Close</button></div><div id="ftb"></div></div>'
);
$('#ftx').addEventListener('click', () => {
  $('#feats').hidden = true;
});
{
  const b = document.createElement('button'),
    t = $('#newsb');
  b.id = 'featsb';
  b.className = t.className;
  b.textContent = 'Achievements';
  b.addEventListener('click', e => {
    e.stopPropagation();
    audioOn();
    $('#ftb').innerHTML = featPage(0);
    $('#feats').hidden = false;
    $('#ftb').scrollTop = 0;
    foley('cloth', 0.6);
  });
  t.after(b);
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.tok{width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:.3em}.medal{display:block;flex:none}#feats{position:fixed;inset:0;z-index:30;background:#141110;display:flex;flex-direction:column}#feats[hidden]{display:none}#ftb{overflow-y:auto;flex:1;padding:14px 18px 40px}
.fhd{display:flex;align-items:center;gap:14px;margin-bottom:8px}.fhd p{margin:0;white-space:nowrap}.fhd>i,.fc i{flex:1;height:7px;border-radius:4px;background:#0d0a09;overflow:hidden;display:block}.fhd i b,.fc i b{display:block;height:100%;background:linear-gradient(90deg,#8a5a22,#e9b75c)}.fpt{font-size:1.15em;color:#f0cf8c}.fno{margin:0 0 10px;color:#c4b69f}.fgr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:9px}.fc{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:7px;background:#1c1816;border:1px solid #2e2722;color:#a2968a}.fc .medal{width:56px;height:56px}.fc.got .medal{filter:drop-shadow(0 3px 5px #000a)}.fc>div{min-width:0;flex:1;display:grid;gap:2px}.fc strong{color:#c4b69f;font-size:1.03em;line-height:1.15}.fc span{font-size:.9em;line-height:1.25}.fc small{color:#a2968a}.fc.got{background:linear-gradient(120deg,#2d241c,#1e1917);border-color:#6b4d28;color:#d9ccb8}.fc.got strong{color:#f5e3bd}.fc.got.m3{border-color:#6a5694;background:linear-gradient(120deg,#292139,#1b1722)}.fc.got.m3 small{color:#c3a9f2}.fc.got.m2 small{color:#e4b562}
#feat{position:fixed;z-index:60;left:50%;top:max(12%,calc(env(safe-area-inset-top) + 56px));transform:translateX(-50%) scale(var(--ui,1));transform-origin:50% 0;display:flex;align-items:center;pointer-events:none;filter:drop-shadow(0 10px 22px #000c)}#feat .fmd{position:relative;width:86px;height:86px;z-index:2;animation:fmd .42s .06s both cubic-bezier(.5,0,.9,.4)}#feat .medal{width:86px;height:86px}#feat .fmd i{position:absolute;inset:-26px;border-radius:50%;border:3px solid #ffe2a0;opacity:0;animation:frg .7s .42s ease-out}#feat .fmd b{position:absolute;inset:2px;border-radius:50%;overflow:hidden}#feat .fmd b::after{content:"";position:absolute;inset:-20%;background:linear-gradient(115deg,transparent 42%,#fff9 50%,transparent 58%);transform:translateX(-110%);animation:fsw 1.1s .95s ease-in-out}#feat .ftx{margin-left:-38px;padding:12px 24px 12px 54px;min-width:216px;max-width:min(62vw,380px);background:linear-gradient(100deg,#33271c,#1a1513);border:1px solid #8a6330;border-left:0;border-radius:0 8px 8px 0;display:grid;gap:1px;font-family:Barlow,sans-serif;color:#d9ccb8;clip-path:inset(-30px 0 -30px 0);animation:ftx .42s .46s both cubic-bezier(.2,.9,.3,1)}#feat small{color:#c9a35a;font-weight:600;font-size:13px}#feat strong{font-size:22px;line-height:1.1;color:#fff0cd}#feat span{font-size:14.500px;line-height:1.25}#feat em{font-style:normal;font-weight:700;color:#f0cf8c;font-size:14.500px;margin-top:3px}#feat.m3 .ftx{background:linear-gradient(100deg,#33294a,#17131f);border-color:#7d68ab}#feat.m3 .fmd i{border-color:#d9c2ff}#feat.go{animation:fgo .5s both ease-in}@keyframes fmd{0%{transform:scale(3.4) rotate(-24deg);opacity:0}35%{opacity:1}78%{transform:scale(.93) rotate(2deg)}100%{transform:none}}@keyframes frg{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.35);opacity:0}}@keyframes fsw{to{transform:translateX(110%)}}@keyframes ftx{0%{clip-path:inset(-30px 100% -30px 0);transform:translateX(-26px)}100%{clip-path:inset(-30px 0 -30px 0);transform:none}}@keyframes fgo{to{opacity:0;transform:translateX(-50%) translateY(-26px) scale(var(--ui,1))}}body.paused #feat{display:none}@media(prefers-reduced-motion:reduce){#feat *{animation-duration:.01s!important;animation-delay:0s!important}}</style>`
);
// the pop-up: a small line under the buttons at the side, gone in three seconds
{
  const st = document.createElement('style');
  st.textContent =
    '#feat#feat{display:flex;align-items:center;gap:7px;left:auto;right:14px;top:128px;transform:none;opacity:.94;filter:none;padding:3px 11px 3px 5px;border-radius:17px;background:#100d0cd9;border:1px solid #5a4a38;max-width:230px;animation:ftIn .32s ease-out;transition:opacity .45s,transform .45s}#feat#feat.go{opacity:0;transform:translateX(16px);animation:none}#feat#feat *{animation:none!important}#feat#feat .fmd{position:static;width:26px;height:26px;margin:0;flex:none}#feat#feat .fmd>*{width:26px;height:26px;display:block}#feat#feat .ftx{display:flex;gap:8px;align-items:baseline;position:static;margin:0;padding:0;background:none;border:0;box-shadow:none;width:auto;min-width:0;clip-path:none;opacity:1;transform:none}#feat#feat strong{font:600 13px/1.2 Barlow,sans-serif;color:#e9dcc0;letter-spacing:0;text-transform:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#feat#feat span{font:600 12px/1.2 Barlow,sans-serif;color:#b8a27a;white-space:nowrap;opacity:1}@keyframes ftIn{from{opacity:0;transform:translateX(16px)}}';
  document.head.append(st);
}
