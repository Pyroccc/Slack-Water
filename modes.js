// Slack Water: four ways to play. Hard is the normal one.
const MASK = (x = '') =>
  `<path d="M32 8c-13 0-20 9-20 21v9c0 5 3 8 7 9l3 7c1 3 4 5 10 5s9-2 10-5l3-7c4-1 7-4 7-9v-9c0-12-7-21-20-21z" fill="var(--mk1,#5d6148)" stroke="#0f0d0c" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 8c-13 0-20 9-20 21h40c0-12-7-21-20-21z" fill="#fff" opacity=".1"/><circle cx="22.500" cy="29" r="7.500" fill="#17120f"/><circle cx="41.500" cy="29" r="7.500" fill="#17120f"/><circle cx="22.500" cy="29" r="5.400" fill="var(--mk2,#c9a35a)"/><circle cx="41.500" cy="29" r="5.400" fill="var(--mk2,#c9a35a)"/><path d="M19.500 26.500q2-2.500 5-2M38.500 26.500q2-2.500 5-2" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="32" cy="46" r="8" fill="#2f2b28" stroke="#0f0d0c" stroke-width="2.400"/><path d="M27.500 43.500h9M27 46.500h10M28 49.500h8" stroke="#8d867a" stroke-width="1.700" stroke-linecap="round"/><path d="M13 45q-6 1-6 7v3q0 3 3 3h5q3 0 3-3v-7zM51 45q6 1 6 7v3q0 3-3 3h-5q-3 0-3-3v-7z" fill="#3b3733" stroke="#0f0d0c" stroke-width="2.200" stroke-linejoin="round"/>${x}`;
const HORNS =
  '<path d="M17 15Q6 12 5 0q8 1 14 9zM47 15Q58 12 59 0q-8 1-14 9z" fill="#b3271b" stroke="#0f0d0c" stroke-width="2.400" stroke-linejoin="round"/><path d="M8 3q2 7 9 9M56 3q-2 7-9 9" stroke="#ff8a6b" stroke-width="1.400" fill="none" stroke-linecap="round"/>';
const FLAMES =
  '<g class="flm"><path d="M4 50C-3 36 6 31 3 18c7 4 8 10 8 14 1-13 6-17 6-29 8 6 8 13 8 19 3-7 4-14 8-24 5 9 5 17 7 23 1-6 2-12 8-18 0 12 5 16 6 28 1-5 3-10 9-13-4 12 5 19-3 32z" fill="#d8451a"/><path d="M9 50c-3-9 3-14 2-21 5 4 5 8 6 11 1-9 5-13 6-21 5 6 5 12 6 16 1-5 3-11 5-16 3 6 4 12 5 17 1-4 2-9 6-13 0 9 4 12 4 20 1-3 3-6 6-8-2 7 3 10-1 15z" fill="#ffab3a"/></g>';
const PACI =
  '<path d="M32 6c-9 0-15 5-15 12 0 5 3 9 8 11h14c5-2 8-6 8-11 0-7-6-12-15-12z" fill="#f6d9a8" stroke="#0f0d0c" stroke-width="2.600" stroke-linejoin="round"/><path d="M22 14q3-4 8-4" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M8 30q24-8 48 0 4 2 2 6-3 7-13 8-13 2-26 0-10-1-13-8-2-4 2-6z" fill="#8fc4e0" stroke="#0f0d0c" stroke-width="2.600" stroke-linejoin="round"/><circle cx="17" cy="35" r="2.200" fill="#17324a"/><circle cx="47" cy="35" r="2.200" fill="#17324a"/><circle cx="32" cy="48" r="11" fill="none" stroke="#0f0d0c" stroke-width="8"/><circle cx="32" cy="48" r="11" fill="none" stroke="#e58aa0" stroke-width="4"/><circle cx="32" cy="36" r="5" fill="#5f9cc0" stroke="#0f0d0c" stroke-width="2"/>';
const MODES = {
  baby: {
    n: 'Baby',
    k: 0.6,
    h: 0.77,
    dm: 0.78,
    am: 0.83,
    i: PACI,
    d: 'Everything is 40% easier, and you can save as often as you like. No judgment. Some judgment.'
  },
  hard: { n: 'Hard', k: 1, i: MASK(), d: 'The way it is meant to be played.' },
  hell: { n: 'Nightmare', k: 1.2, i: MASK(HORNS), c: '--mk1:#4a2a26;--mk2:#ff5a3a', d: 'Everything is 20% harder.' },
  core: {
    n: 'Hardcore',
    k: 1.2,
    i: FLAMES + MASK(HORNS),
    c: '--mk1:#2b1512;--mk2:#ffd23a',
    d: 'As hard as Nightmare, with one life and one save. Die and the save is gone.'
  }
};
let MODE0 = (() => {
  try {
    const m = localStorage.getItem('slackwater-mode');
    return MODES[m] ? m : 'hard';
  } catch {
    return 'hard';
  }
})();
const mk = () => (MODES[G?.mode] || MODES.hard).k,
  mode_ = q => {
    const M = MODES[G?.mode] || MODES.hard;
    return M[q] ?? M.k;
  },
  mkH = () => mode_('h'),
  mkD = () => mode_('dm'),
  mkA = () => mode_('am');
let modeArt = m => {
  const M = MODES[m] || MODES.hard;
  return `<svg viewBox="-2 -6 68 74" class="mdi ${m}" aria-hidden="true" style="${M.c || ''}">${M.i}</svg>`;
};
const modeIc = m =>
  m && m !== 'hard'
    ? modeArt(m).replace('class="mdi', 'role="img" aria-label="' + MODES[m].n + '" class="mdi sm_')
    : '';
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
#modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:14px 0 4px}#modes button{display:grid;justify-items:center;align-content:start;gap:3px;padding:9px 6px 8px;background:#0f0d0e;border:2px solid #3d3431;min-height:104px}#modes b{font:800 18px/1 Rokkitt,serif}#modes .on{color:var(--ink);border-color:#e3c17e;background:#241d1a;box-shadow:0 0 0 1px #e3c17e}#modes .on.hell_,#modes .on.core_{border-color:#ff5a3a;box-shadow:0 0 16px #ff3a1e66}#modes .on.baby_{border-color:#8fc4e0;box-shadow:0 0 0 1px #8fc4e0}#modes .mdi{width:58px;height:63px}#modem{margin:4px 0 12px;min-height:24px;color:#d9cdb8}.mdi{overflow:visible}.mdi.sm_{width:20px;height:22px;display:inline-block;vertical-align:-5px;margin-right:6px}
.desk #mbox{display:grid;grid-template-columns:auto minmax(420px,1.5fr) minmax(200px,1fr);align-items:center;gap:4px 18px;margin:0 0 8px}.desk #modes{margin:0}.desk #modes button{grid-template-columns:auto auto;justify-content:center;align-items:center;align-content:center;gap:8px;min-height:46px;padding:3px 8px}.desk #modes .mdi{width:34px;height:37px}.desk #fcard{min-height:0!important;max-height:calc(var(--vh)*21);overflow-y:auto}.desk #modem{margin:0;font-size:15px;line-height:1.3}
.flm{transform-origin:32px 50px;animation:flm .5s ease-in-out infinite alternate}@keyframes flm{from{transform:scale(1,.94) skewX(-2deg)}to{transform:scale(1.03,1.07) skewX(3deg)}}
@media(max-width:480px){#modes{gap:5px}#modes b{font-size:15px}#modes button{padding:8px 2px;min-height:92px}#modes .mdi{width:46px;height:50px}}
#dead.bb_{background:linear-gradient(#16303f,#0d1a24)}#dead .bbi{display:block;margin:0 auto 2px;width:min(180px,calc(var(--vh)*26));animation:suck 1.1s ease-in-out infinite}@keyframes suck{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(5px) scale(1.04,.95)}}#dead .bbl{font:700 clamp(20px,calc(var(--vw)*3),27px)/1.2 Rokkitt,serif;color:#ffe3a4;margin:2px auto 8px;max-width:22em}#dead .gone_{color:#ff8a6b;font-weight:700}
</style>`
);
function cry(v = 0.5, n = 4) {
  // a baby, made out of nothing but a buzz and two throats
  if (!AC || AC.state !== 'running' || (G && !G.vol)) return;
  let t = AC.currentTime + 0.05;
  const out = AC.createGain();
  out.gain.value = v;
  out.connect(busTo('fx'));
  let end = t;
  for (let i = 0; i < n; i++) {
    const d = R(0.62, 0.95) * (i === n - 1 ? 1.25 : 1),
      f = R(430, 500),
      o = AC.createOscillator(),
      a = AC.createGain(),
      l = AC.createOscillator(),
      lg = AC.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.72, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.14, t + d * 0.22);
    o.frequency.setValueAtTime(f * 1.12, t + d * 0.5);
    o.frequency.exponentialRampToValueAtTime(f * 0.66, t + d);
    l.frequency.value = R(6, 8);
    lg.gain.value = 15;
    l.connect(lg);
    lg.connect(o.frequency);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.5, t + 0.07);
    a.gain.setValueAtTime(0.5, t + d * 0.62);
    a.gain.exponentialRampToValueAtTime(0.001, t + d);
    for (const [q, g, w0, w1] of [
      [7, 0.9, 700, 1080],
      [9, 0.55, 1500, 1750],
      [10, 0.3, 2900, 3150]
    ]) {
      const b = AC.createBiquadFilter(),
        bg = AC.createGain();
      b.type = 'bandpass';
      b.Q.value = q;
      b.frequency.setValueAtTime(w0, t);
      b.frequency.linearRampToValueAtTime(w1, t + d * 0.3);
      b.frequency.linearRampToValueAtTime(w0 * 0.86, t + d);
      bg.gain.value = g;
      o.connect(b);
      b.connect(bg);
      bg.connect(a);
    }
    a.connect(out);
    o.start(t);
    o.stop(t + d + 0.05);
    l.start(t);
    l.stop(t + d + 0.05);
    layerN(t + d + 0.03, 1900, 0.17, 0.07 * v, 'bandpass', 1.5);
    end = t + d;
    t += d + R(0.2, 0.3);
  }
  setTimeout(
    () => {
      try {
        out.disconnect();
      } catch (e_) {
        oops(e_, 'modes');
      }
    },
    (end - AC.currentTime + 1.5) * 1000
  );
}
