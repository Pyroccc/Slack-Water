// Slack Water: choosing how hard it is, what each choice does to saving, and what it says when you die.
function drawModes() {
  $('#modes').innerHTML = Object.keys(MODES)
    .map(
      m =>
        `<button data-md="${m}" class="${m === MODE0 ? 'on ' + m + '_' : ''}" aria-pressed="${m === MODE0}">${modeArt(m)}<b>${MODES[m].n}</b></button>`
    )
    .join('');
  $('#modem').textContent = MODES[MODE0].d;
}
$('#modes').addEventListener('click', e => {
  const b = e.target.closest('[data-md]');
  if (!b) return;
  audioOn();
  const m = b.dataset.md;
  MODE0 = m;
  store.setText('slackwater-mode', m);
  drawModes();
  if (padLive) {
    const n = $(`#modes [data-md="${m}"]`);
    if (n) setPF(n, true);
  }
  if (AC?.state !== 'running') {
    AC?.resume?.().then(() => modeSound(m));
  } else modeSound(m);
});
function modeSound(m) {
  if (AC?.state !== 'running') return;
  const t = AC.currentTime;
  if (m === 'baby') return cry(0.55, 2);
  if (m === 'hard') {
    layerN(t, 900, 0.5, 0.3, 'bandpass', 2);
    layerN(t + 0.65, 620, 0.7, 0.26, 'bandpass', 2);
    return;
  }
  strike(t, m === 'core' ? 55 : 73, 3, 0.4, [1, 2, 2.95, 4.1]);
  layerT(t, 110, 1.4, 0.24, 'sawtooth', 38);
  if (m === 'core') {
    layerN(t + 0.1, 420, 1.8, 0.5, 'lowpass');
    layerN(t + 0.1, 2600, 1.3, 0.14, 'bandpass');
  }
}
drawModes();

/* ---------- one life, one save ---------- */
const mySlot = () => metas().find(m => m && m.run && m.run === G?.run);
{
  const s0 = ACT.slot;
  ACT.slot = v => {
    if (G.mode === 'core') {
      const m = mySlot();
      if (m && m.n !== +v) {
        msg = `A Hardcore run keeps one save. Yours is in slot ${m.n}.`;
        return;
      }
    }
    s0(v);
  };
  const v0 = VIEW.saves;
  VIEW.saves = () => {
    let h = v0();
    if (G.mode === 'core')
      h = h.replace(
        '<div class="sls">',
        '<p class="bad"><b>Hardcore.</b> One save for this run. If you die, it is deleted.</p><div class="sls">'
      );
    if (G.mode === 'baby')
      h = h.replace(
        '<div class="sls">',
        '<p class="ok">No waiting between saves. Save after every sneeze if you like.</p><div class="sls">'
      );
    return h;
  };
  const t0 = saveTo;
  saveTo = n => {
    const ok = t0(n);
    if (ok && G.mode === 'baby') msg = `Saved in slot ${n}. You can save again right away.`;
    return ok;
  };
}

/* ---------- what it says at the end ---------- */
const TAUNT = [
  'Somebody get the baby a blanket.',
  'Nap time came early today.',
  'It was already 40% easier, sweetheart.',
  'There, there. The bad crab is gone now.',
  'You dropped your bottle on River Street.',
  'Even the Mudlarks felt a little guilty.',
  'Would you like the airplane spoon?',
  'Tears are 60% of your water meter now.',
  'Your sippy cup has been returned to the trader.',
  'Time for a diaper change and another try.',
  'The Lockkeepers are knitting you a hat.',
  'Shh. Troy is sorry. Troy will use its indoor voice.'
];
{
  const h = $('#dead h2'),
    h0 = h.textContent;
  const d0 = onDeath;
  onDeath = (why, part) => {
    const m = G.mode,
      core = m === 'core' && !SCH_();
    if (core) for (const s of metas()) if (s && s.run && s.run === G.run) dropSlot(s.n);
    d0(why, part);
    if (SCH_()) return;
    const D = $('#dead');
    D.classList.toggle('bb_', m === 'baby');
    D.querySelectorAll('.bbl,.gone_').forEach(e => e.remove());
    if (m === 'baby') {
      h.innerHTML = modeArt('baby').replace('class="mdi', 'role="img" aria-label="A pacifier" class="bbi mdi');
      h.insertAdjacentHTML('afterend', `<p class="bbl">${pick(TAUNT)}</p>`);
      setTimeout(() => {
        if (G?.dead) cry(0.75, 5);
      }, 700);
    } else h.textContent = h0;
    if (core) {
      $('#again').hidden = true;
      $('#other').hidden = !newest();
      $('#dstat').insertAdjacentHTML('afterend', '<p class="gone_">That was your one life. The save is gone.</p>');
    }
  };
}

/* ---------- in the written tutorial ---------- */
{
  const p0 = TP.play;
  TP.play = () =>
    `<h3>How hard it is</h3><p><b>Hard</b> is the normal game. <b>Baby</b> makes everything 40% easier and lets you save whenever you are beside a fire. <b>Nightmare</b> makes everything 20% harder. <b>Hardcore</b> is Nightmare with one save, which is deleted when you die. You choose before you start, and it stays that way for the whole run.</p><p>Troy gets harder as days pass, jobs get done and you level up, until about day 20. After that it stays as bad as it gets.</p>${p0()}<h3>The Siltlands</h3><p>Three stretches of the map have a grey haze over them: <b>The Drowned Orchard</b> and <b>Haymaker's Sink</b> out east toward Brunswick, and <b>The Cinder Flats</b> across the river. Every blue and purple stash is in one of them, and so is the best drift. So are the worst creatures, the thickest snags and high-ranking outcasts. There is a bonfire on the way in to each and none inside.</p><p>Green stashes turn up far from any base, or on the edge of enemy ground. Main streets never have a snag blocking them.</p><h3>Danger on the job board</h3><p>One to five skulls show how bad a job is, and worse ones pay more. A red skull with horns is a Siltlands job. Those are rare, and only offered once you are a Veteran. Dropping a job costs you a little standing.</p><p>Your first three jobs are close by. Green chalk arrows on the ground show a way there that keeps clear of enemy ground.</p>`;
  const f0 = TP.fight;
  TP.fight = () =>
    f0().replace(
      '<h3>Searching bodies</h3>',
      '<h3>How people fight</h3><p>The better they are, the more they aim where you are <b>going</b>, so change direction often. Crouching behind something low stops four shots in five. Stay there and one of them goes round the side while the rest shoot. From Regular up they throw <b>grenades</b>, <b>Molotovs</b> and <b>silt grenades</b>. Somebody shouts first, and a ring shows where it lands.</p><p>A gold star marks a <b>squad leader</b>. When the leader dies the others break for a few seconds. Badly hurt people run and patch themselves up once, so finish it or lose the kill. Gunfire brings the nearest squad to look, and deep in enemy ground somebody sounds an alarm.</p><p>Hold still in stance to steady your aim. Steady shots hit the head more often. Being hit stops a first-aid tin or a trauma pack, but not a bandage.</p><h3>Big creatures</h3><p>Towmules, Stokers and Fitters grow a hard front as the days pass. Hard rounds go through it. They turn slowly and need a moment after a charge, so get behind them and shoot the glowing spot.</p><h3>Searching bodies</h3>'
    );
}
TIPS.silt[2] = () =>
  `<p>Silt gets into you inside snags and from some creatures. It gets worse in steps.</p><p><b>25%</b>: your stamina comes back slower. <b>50%</b>: your aim shakes. <b>75%</b>: it wears your health away, faster at <b>90%</b>. The more you carry, the more every hit hurts. A flush or a medic clears it.</p>`;
