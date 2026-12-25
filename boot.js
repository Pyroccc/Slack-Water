// Slack Water: start-up, after every other file.
document.documentElement.style.setProperty('--grain', `url(${GR.toDataURL()})`); document.documentElement.classList.toggle('nograin', !SET.grain); size(); drawPick(); showTitle(); requestAnimationFrame(frame);
window.claude?.hot?.snapshot?.(() => G && !G.dead ? packState() : null);
const boot = d => { if (d?.G && load(d)) { play(); openPanel(null); } }; window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

// turning the game, and trying for the whole screen once play starts
const relook = () => { size(); LB = null; GSK = null; L_ = null; inp.mx = inp.my = 0; drawn = false; if (!$('#title').hidden) { SMV = null; drawPlace(); } else if (!$('#panel').hidden) render(); }; addEventListener('resize', () => setTimeout(relook, 0));
document.addEventListener('click', e => { if (!e.target.closest('[data-turn]')) return; e.stopPropagation(); audioOn(); look(looks() === 'wide' ? 'tall' : 'wide'); }, true); $('#sideways').addEventListener('click', () => look('wide')); $('#upright').addEventListener('click', () => look('tall'));
$('#start').addEventListener('click', () => { if (!coarse) return; const v = looks() === 'wide' ? 'landscape' : 'portrait'; try { document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.(v)).catch(() => {}); } catch { } }); lay();
