// Slack Water: the body. Each part has its own health, the whole body has one too, and when it ends the city keeps you.
const bodyPc = () => {
  let lost = 0,
    all = 0;
  for (const k in LIMB) {
    all += LIMB[k][1];
    lost += LIMB[k][1] - clamp((G.limb[k].hp + (G.limb[k].w || 0)) / 2, 0, LIMB[k][1]);
  }
  return clamp(1 - lost / all, 0, 1);
};
const partPc = k => clamp((G.limb[k].w > 0 ? G.limb[k].w : G.limb[k].hp) / LIMB[k][1], 0, 1),
  pcOf = v => (v <= 0 ? 0 : Math.max(1, Math.round(v * 100)));
const flesh = v => {
  const A = [246, 241, 232],
    B = [196, 62, 44],
    C = [74, 8, 10],
    m = v > 0.5 ? [B, A, (v - 0.5) * 2] : [C, B, v * 2];
  return `rgb(${m[0].map((c, i) => Math.round(c + (m[1][i] - c) * m[2])).join()})`;
};
let figN = 0;
const FIG = {
  head: 'M23 10a7 8.500 0 0114 0c0 5-2 8-4 9.500v3h-6v-3c-2-1.500-4-4.500-4-9.500z',
  torso: 'M19 24q11-3 22 0l2 9-3 24H20l-3-24z',
  arms: 'M17 25l-5 5-6 27 5 2 7-20zM43 25l5 5 6 27-5 2-7-20z',
  legs: 'M20 59h9l-1 21-2 20h-7l1-20zM40 59h-9l1 21 2 20h7l-1-20z'
};
figure = lab => {
  const id = 'fg' + (figN = (figN + 1) % 999),
    b = bodyPc(),
    y = 1 + (1 - b) * 100,
    all = Object.values(FIG).join(''),
    low = v => (v < 0.3 ? '#ff8a72' : '#f4ecdd');
  return `<svg viewBox="0 0 ${lab ? 108 : 60} 104" class="fig${b < 0.25 ? ' low' : ''}" role="img" aria-label="Body ${pcOf(b)}%, ${Object.keys(
    LIMB
  )
    .map(k => LIMB[k][0].toLowerCase() + ' ' + pcOf(partPc(k)) + '%')
    .join(', ')}"><clipPath id="${id}"><path d="${all}"/></clipPath>${Object.keys(FIG)
    .map(k => `<path d="${FIG[k]}" fill="${flesh(partPc(k))}" stroke="#0b0909" stroke-width="1"/>`)
    .join(
      ''
    )}${b < 0.995 ? `<g clip-path="url(#${id})"><rect width="60" height="${y.toFixed(1)}" fill="#1a1819" opacity=".62"/><rect y="${(y - 1.2).toFixed(1)}" width="60" height="2.400" fill="#efe4cf"/></g>` : ''}${lab ? `<g font-family="Barlow,sans-serif" font-weight="700" font-size="19"><text x="58" y="17" fill="${low(partPc('head'))}">${pcOf(partPc('head'))}%</text><text x="58" y="46" fill="${low(partPc('torso'))}">${pcOf(partPc('torso'))}%</text></g>` : ''}</svg>`;
};
{
  const b0 = PAGE.body;
  PAGE.body = () =>
    `<div class="vit">${figure(1)}<div><h3>${esc(G.name || 'You')}, ${pcOf(bodyPc())}%</h3>${bar(bodyPc() * 100, 100, condC(bodyPc() * 100))}<p>White takes the first knocks and costs you nothing. When it runs out, the part turns bright yellow and then red, and it works worse the redder it gets. You die if your head or torso runs out of yellow.</p></div></div>${b0()}`;
}

/* ---------- the end ---------- */
const HAZD = {
  'the void': 'Lost to the Quiet',
  'pain and fear': 'Your mind gave out before your body did',
  'a Live Wire': 'Burned through by a Live Wire',
  'an Updraft': 'Dropped by an Updraft',
  'a Pilot Light': 'Burned by a Pilot Light',
  'the Gyre': 'Crushed in the Gyre',
  'an Undertow': 'Dragged under by an Undertow',
  'a Collar Press': 'Flattened by a Collar Press',
  'a Bell Jar': 'Smothered inside a Bell Jar',
  'the Loom': 'Cut to ribbons by the Loom',
  'your Second Shift': 'Caught up by your own Second Shift',
  'High Water': 'Drowned standing up in High Water',
  'a Lamplighter': 'Burned out by a Lamplighter',
  'the Turn': 'Caught outside when the river turned',
  'silt sickness': 'Filled with silt, a little at a time',
  thirst: 'Dead of thirst beside a river',
  hunger: 'Starved'
};
const BEASTD = {
  Mudlark: 'Pulled down in the gutter by a Mudlark',
  Wader: 'Run through by a Wader',
  Tollman: 'Beaten down by a Tollman',
  Fitter: 'Pinned and cut by a Fitter',
  Towmule: 'Trampled by a Towmule',
  Gullet: 'Choked in silt by a Gullet',
  Spindle: 'Leapt on by a Spindle',
  Stoker: 'Burned by a Stoker'
};
const theF = n => (n === 'Meridian Recovery' ? n : 'the ' + n.replace(/^The /, ''));
const howDied = why => {
  const w = why === 'blood loss' ? 'Bled out' : null;
  if (w) {
    const b = lastHit && lastHit !== 'blood loss' ? (SHOTS.has(lastHit) ? theF(lastHit) : lastHit) : '';
    return b ? `Bled out from wounds left by ${b}` : w;
  }
  if (HAZD[why]) return HAZD[why];
  const n = String(why).replace(/^a /, '');
  if (BEASTD[n]) return BEASTD[n];
  if (SHOTS.has(why)) return `Shot by ${theF(why)}${lastGun ? ', with a ' + GUNS[lastGun].name : ''}`;
  return why ? 'Killed by ' + why : 'Died of wounds';
};
function onDeath(why, part) {
  document.body.className = 'over';
  inp.fire = 0;
  if (using) {
    using = null;
    UE().hidden = true;
  }
  const o = here(),
    h = Math.floor(G.t / 60),
    m = Math.floor(G.t % 60),
    nm = G.name || 'Stranger',
    s = newest();
  $('#why').textContent = howDied(why) + '.';
  $('#dpart').textContent =
    {
      head: 'The head went first.',
      torso: 'The torso gave out.',
      mind: 'Your body still had something left. You did not.',
      body: 'No single wound did it. The whole body gave out.'
    }[part] || '';
  $('#dname').innerHTML = `${emblem(G.f, 'emb')}<b>${esc(nm)}</b><span>${FACTIONS[G.f].name}</span>`;
  $('#dstat').textContent =
    `${streetAt(o.x, o.y)}, ${hoodAt(Math.floor((o.x - OX) / CW), Math.floor(o.y / CH))}. Day ${G.day}, ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}. ${G.kills} kill${G.kills === 1 ? '' : 's'}, ${G.done} job${G.done === 1 ? '' : 's'}, level ${G.lvl}.`;
  $('#again').hidden = $('#other').hidden = !s;
  if (s) $('#again').textContent = `Go back to day ${s.day}`;
  $('#dead').hidden = false;
  $('#dead').classList.remove('fell');
  void $('#dead').offsetWidth;
  $('#dead').classList.add('fell');
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    for (const [d, f, v] of [
      [0.2, 98, 0.5],
      [2.4, 98, 0.4],
      [4.8, 73, 0.5]
    ]) {
      strike(t + d, f, 4.5, v * 0.5, [1, 2, 2.95, 4.1]);
      layerT(t + d, 49, 2.6, v * 0.6, 'sine', 41);
    }
    layerN(t, 220, 5, 0.35, 'lowpass');
  }
}
