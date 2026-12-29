// Slack Water: pain and sanity. One number for how much more of this you can take. At nothing, you stop.
const psOf = () => clamp(G.ps ?? 100, 0, 100),
  psLoss = n => {
    G.ps = clamp(psOf() - n * mk(), 0, 100);
    G.psH = tick;
  },
  psGain = n => {
    G.ps = clamp(psOf() + n, 0, 100);
  };
const company = () =>
    ents.some(
      e =>
        e.man &&
        !e.tur &&
        e.hp > 0 &&
        (e.crew || !hostile(e.f)) &&
        !(e.mad > 0) &&
        !e.tgt &&
        hyp(e.x - G.x, e.y - G.y) < 330
    ),
  inSnag = () =>
    !G.in &&
    nearSnags().some(
      s => live(s) && s.k !== 'lamp' && s.k !== 'hollow' && s.k !== 'quiet' && hyp(s.x - G.x, s.y - G.y) < SNAGS[s.k].r
    );
function psWhy() {
  // everything wearing on you right now, as [words, points a second]
  const O = [],
    add = (t, v) => v > 0 && O.push([t, v]);
  add('Bleeding', G.bleed > 0.1 ? 0.05 + G.bleed * 0.05 : 0);
  const hurt_ = Object.keys(LIMB).filter(k => !isWhite(k) && partPc(k) < 0.5).length;
  add('Bad injuries', hurt_ * 0.035);
  add('Standing in a snag', inSnag() ? 1.8 : 0);
  add('Silt', G.silt > 50 ? ((G.silt - 50) / 50) * 0.12 : 0);
  add('The void', voidPull());
  add('The Turn', G.turn === 2 ? (sheltered(G.x, G.y) || G.in ? 0.15 : 4) : 0);
  if (isNight() && !G.lamp && !nearPyre() && !company()) add('Alone in the dark', 0.15);
  for (const [k, a, b] of [
    ['food', 'Hungry', 'Starving'],
    ['water', 'Thirsty', 'Parched'],
    ['rest', 'Tired', 'Exhausted']
  ])
    add(G[k] < 6 ? b : a, G[k] < 6 ? 0.13 : G[k] < 25 ? 0.045 : 0);
  return O;
}
let psT = 0,
  psL = [],
  psB = 0;
function psTick(dt) {
  psT -= dt;
  if (psT <= 0) {
    psT = 0.4;
    psL = psWhy();
    psTick.co = company();
    psTick.fire = !!nearPyre();
    psTick.base = !!baseHere();
  }
  let n = 0;
  for (const [, v] of psL) n += v;
  if (n) psLoss(n * dt);
  if (psTick.fire) psGain(0.9 * dt);
  else if (!n && !(tick - (G.psH ?? -99) < 7 && tick >= (G.psH ?? 0)))
    psGain(((psTick.base ? 0.32 : psTick.co ? 0.15 : 0.08) + (S.calm || 0)) * dt);
  const v = psOf();
  if (v < 50 && !G.psW) {
    G.psW = 1;
    note('The pain and the strain are getting to you. Rest, eat, or sit by a fire.', 5);
  } else if (v < 25 && G.psW === 1) {
    G.psW = 2;
    note('You cannot take much more of this.', 5);
  } else if (v > 60) G.psW = 0;
  const lo = clamp((35 - v) / 35, 0, 1);
  if (lo > 0) {
    psB -= dt;
    if (psB <= 0) {
      psB = 1.15 - lo * 0.5;
      if (AC?.state === 'running' && G.vol) {
        const t = AC.currentTime;
        layerT(t, 62, 0.13, 0.1 + lo * 0.24, 'sine', 38);
        layerT(t + 0.19, 54, 0.13, 0.07 + lo * 0.17, 'sine', 34);
      }
      psTick.p = 1;
    }
    psTick.p = Math.max(0, (psTick.p || 0) - dt * 2.2);
  }
  const vo = voidPull() > 0 ? Math.min(0.85, 0.4 + voidIn * 0.14 + 0.1 * Math.sin(tick * 7)) : 0,
    o = Math.max(vo, lo > 0 ? lo * (0.5 + 0.4 * (psTick.p || 0)) : 0).toFixed(2);
  if (PSV._o !== o) {
    PSV._o = o;
    PSV.style.opacity = o;
  }
  if (v <= 0) checkDead('pain and fear');
}
const PSV = document.createElement('div');
PSV.id = 'psv';
document.body.append(PSV);
{
  stepWorld.after(dt => {
    if (running && !G.dead) psTick(dt);
  });
  startWorld.after(() => {
    G.ps ??= 100;
    G.psH = tick - 60;
    psT = 0;
    psL = [];
    PSV.style.opacity = 0;
    PSV._o = '0';
  });
  const c0 = checkDead;
  checkDead = why => {
    c0(why);
    if (!G.dead && psOf() <= 0) {
      if (DEVR) return labFell();
      G.dead = 1;
      running = false;
      onDeath('pain and fear', 'mind');
    }
  };
  const sum = () => Object.values(G.limb).reduce((a, l) => a + Math.max(0, l.w || 0) + Math.max(0, l.hp), 0),
    h0 = hurtMe;
  hurtMe = (d, l, p, w) => {
    const a = sum(),
      s = isWhite(l);
    h0(d, l, p, w);
    const q = a - sum();
    if (q > 0 && !G.dead) {
      psLoss(Math.min(16, q * (s ? 0.17 : 0.3)));
      if (psOf() <= 0) checkDead('pain and fear');
    }
  };
  const u0 = useMed;
  useMed = (d, k) => {
    const calm = { aspirin: 8, antib: 4, trauma: 8, kit: 5, coffee: 8, roast: 8 }[k] ?? (d.food >= 20 ? 5 : 0),
      r = u0(d, k);
    if (r && calm) psGain(calm);
    return r;
  };
  restLimbs.after(h => {
    psGain(h * 13);
  });
  const m0 = ACT.medic;
  ACT.medic = () => {
    const c = G.cash;
    m0();
    if (G.cash < c) G.ps = 100;
  };
}
{
  updateHud.after(() => {
    const v = psOf();
    $('#worst').className = v < 25 ? 'bad' : v < 50 ? 'mid' : '';
  });
}
TIPS.mind = [
  'Pain and sanity',
  () =>
    TS(
      '<path d="M50 8a9 10 0 0 1 20 0c0 6-3 9-6 11v3h-8v-3c-3-2-6-5-6-11z"/><path d="M44 58V34q16-8 32 0v24"/><path d="M46 42h28" stroke="#fff" stroke-width="6" stroke-linecap="butt"/>'
    ),
  () =>
    `<p><b>P/S</b> is how much more you can take. The white line inside your body figure drops from head to feet as it falls, and at <b>0%</b> you die.</p><p>Hits, bleeding, snags, silt, the Turn, hunger, thirst, no sleep and being alone in the dark all wear it down. Fires, sleep, food, company and ibuprofen bring it back.</p>`
];
{
  const d0 = tipDue;
  tipDue = () => d0() || (!G.tips.mind && psOf() < 78 ? 'mind' : null);
}
PAGE.body = (b0 => () => {
  const v = psOf();
  return b0().replace(
    /<div class="vit">[\s\S]*?<\/div><\/div>/,
    `<div class="vit">${figure(1)}<div><h3>${esc(G.name || 'You')}, P/S ${pcOf(v / 100)}%</h3>${bar(v, 100, condC(v))}<p>P/S is pain and sanity: how much more you can take. ${(L => (L.length ? `Wearing on you now: <b class="bad">${L.map(q => q[0].toLowerCase()).join(', ')}</b>.` : nearPyre() ? '<b class="ok">The fire is helping.</b>' : 'Nothing is wearing on you right now.'))(psWhy())}</p><p>Each part is ${SND} first and costs you nothing. When that runs out it is ${INJ}, and works worse the redder it gets. You die if your head, your torso or your P/S reaches 0.</p></div></div>`
  );
})(PAGE.body);
