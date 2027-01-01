// Slack Water: start-up, after every other file.
const TUNABLE = { GUNS, SUITS, HATS, PACKS, ITEMS, DRIFT, BEASTS, MODES, FACTIONS };
for (const [path, value] of Object.entries(TUNING)) {
  const steps = path.split('.'),
    last = steps.pop(),
    table = steps.reduce((o, k) => o?.[k], TUNABLE);
  if (steps.length && table && last in table) table[last] = value;
  else console.warn('[slack water] tuning.js: nothing is called', path);
}
document.documentElement.style.setProperty('--grain', `url(${GR.toDataURL()})`);
document.documentElement.classList.toggle('nograin', !SET.grain);
size();
drawPick();
showTitle();
requestAnimationFrame(frame);
window.claude?.hot?.snapshot?.(() =>
  SCH ? { school: SCH.hub ? { hub: 1 } : { i: SCH.i } } : G && !G.dead && !DEVR ? packState() : null
);
const boot = d => {
  if (d?.school || (d?.G && (d.G.in?.r === HUB.id || d.G.name === 'Trainee'))) {
    endSplash();
    return startSchool(d.school?.i !== undefined ? S_[clamp(d.school.i, 0, S_.length - 1)].c : undefined, d.school?.i);
  }
  if (d?.G && load(d)) {
    endSplash();
    play();
    openPanel(null);
  }
};
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

// turning the game, and trying for the whole screen once play starts
const relook = () => {
  size();
  LB = null;
  GSK = null;
  L_ = null;
  inp.mx = inp.my = 0;
  drawn = false;
  if (!$('#title').hidden) {
    SMV = null;
    drawPlace();
  } else if (!$('#panel').hidden) render();
};
addEventListener('resize', () => setTimeout(relook, 0));
$('#sideways').addEventListener('click', () => look('wide'));
$('#upright').addEventListener('click', () => look('tall'));
$('#start').addEventListener('click', () => {
  openTip();
  if (!coarse) return;
  const v = looks() === 'wide' ? 'landscape' : 'portrait';
  try {
    document.documentElement
      .requestFullscreen?.()
      .then(() => screen.orientation?.lock?.(v))
      .catch(() => {});
  } catch (e_) {
    oops(e_, 'boot');
  }
});
lay();
